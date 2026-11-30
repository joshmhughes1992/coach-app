import type { BodyweightMeasurement, CoachRecommendation, ExercisePerformance } from '../types/Analytics'
import type { TrackedLiftGoalType } from '../types/Exercise'
import type { Profile } from '../types/Profile'
import type { WeightUnit } from '../types/Goals'
import { sortWorkoutSessions } from './workoutStorage'
import type { WorkoutEntry, WorkoutSession } from '../types/Workout'
import { convertWeight } from './weightConversion'
import {
  getBodyweightGoalProjection,
  getBodyweightGoalSafety,
  getStrengthGoalProjection,
} from './goalProjections'
import { formatGoalDate } from './goalDates'
import { canUseBodyweightFeatures } from './age'

export { convertWeight } from './weightConversion'

const DAY_IN_MS = 24 * 60 * 60 * 1000
const COACHING_WINDOW_DAYS = 14

function utcDay(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  return Date.UTC(year, month - 1, day)
}

function localDateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatNumber(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

export function getBodyweightMeasurements(
  sessions: WorkoutSession[],
  profile: Profile | null | undefined,
  additionalMeasurements: BodyweightMeasurement[] = [],
) {
  if (!canUseBodyweightFeatures(profile)) return []
  const measurementsByDate = new Map<string, BodyweightMeasurement>()
  for (const session of sessions) {
    if (session.bodyweight === undefined || session.bodyweight.trim() === '') continue
    const weight = Number(session.bodyweight)
    if (!Number.isFinite(weight) || weight < 0) continue

    const currentMeasurement = measurementsByDate.get(session.date)
    if (!currentMeasurement || session.createdAt > currentMeasurement.createdAt) {
      measurementsByDate.set(session.date, {
        date: session.date,
        weight,
        weightUnit: session.weightUnit,
        createdAt: session.createdAt,
      })
    }
  }
  for (const measurement of additionalMeasurements) {
    const currentMeasurement = measurementsByDate.get(measurement.date)
    if (!currentMeasurement || measurement.createdAt > currentMeasurement.createdAt) {
      measurementsByDate.set(measurement.date, measurement)
    }
  }
  return [...measurementsByDate.values()].sort((a, b) => (
    a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt)
  ))
}

function getMeasurementsInWindow(
  measurements: BodyweightMeasurement[],
  today: Date,
) {
  const todayKey = localDateKey(today)
  const start = utcDay(todayKey) - COACHING_WINDOW_DAYS * DAY_IN_MS
  const end = utcDay(todayKey)
  return measurements.filter((measurement) => {
    const date = utcDay(measurement.date)
    return date >= start && date <= end
  })
}

function getDaysSince(date: string, today: Date) {
  return Math.floor((utcDay(localDateKey(today)) - utcDay(date)) / DAY_IN_MS)
}

function buildExerciseLogs(sessions: WorkoutSession[]) {
  const logsByExercise = new Map<string, ExercisePerformance[]>()

  for (const session of sortWorkoutSessions(sessions)) {
    const entriesByExercise = new Map<string, { name: string; entries: WorkoutEntry[] }>()
    for (const entry of session.entries) {
      const key = entry.exerciseName.trim().toLocaleLowerCase()
      if (!key) continue
      const group = entriesByExercise.get(key) ?? { name: entry.exerciseName.trim(), entries: [] }
      group.entries.push(entry)
      entriesByExercise.set(key, group)
    }

    for (const [key, group] of entriesByExercise) {
      const validEntries = group.entries.filter((entry) => (
        Number.isFinite(Number(entry.weight)) &&
        Number(entry.weight) >= 0
      ))
      if (validEntries.length === 0) continue

      const lastEntry = validEntries[validEntries.length - 1]
      const effort = validEntries.some((entry) => entry.effort === 'red')
        ? 'red'
        : validEntries.some((entry) => entry.effort === 'amber')
          ? 'amber'
          : 'green'
      const logs = logsByExercise.get(key) ?? []
      logs.push({
        date: session.date,
        createdAt: session.createdAt,
        exerciseName: group.name,
        effort,
        weight: Number(lastEntry.weight),
        weightUnit: session.weightUnit,
      })
      logsByExercise.set(key, logs)
    }
  }

  return logsByExercise
}

function progressionMessage(log: ExercisePerformance) {
  const increment = log.weightUnit === 'kg' ? 2.5 : 5.5
  const nextWeight = log.weight + increment
  const incrementLabel = log.weightUnit === 'kg' ? '+2.5 kg' : '+5.5 lbs (about +2.5 kg)'
  return {
    message: `Try ${formatNumber(nextWeight)} ${log.weightUnit} next time (${incrementLabel}).`,
  }
}

function getExerciseRecommendations(sessions: WorkoutSession[]): CoachRecommendation[] {
  const recommendations: CoachRecommendation[] = []
  for (const [key, logs] of buildExerciseLogs(sessions)) {
    const latest = logs[0]
    const previousTwo = logs.slice(0, 2)
    const exerciseName = key
      .split(' ')
      .map((word) => word.charAt(0).toLocaleUpperCase() + word.slice(1))
      .join(' ')

    if (latest.effort === 'red') {
      recommendations.push({
        id: `maintain-${key}`,
        kind: 'maintain',
        title: `Hold ${exerciseName}`,
        message: `Your latest effort was Red. Hold at ${formatNumber(latest.weight)} ${latest.weightUnit} or reduce sets next time; wait for effort to improve before increasing load.`,
      })
      continue
    }

    if (latest.effort === 'amber') {
      recommendations.push({
        id: `maintain-${key}`,
        kind: 'maintain',
        title: `Maintain ${exerciseName} plan`,
        message: `Your latest effort was Amber. Keep the current progression plan and load at ${formatNumber(latest.weight)} ${latest.weightUnit}; wait for two Green sessions in a row before adding weight.`,
      })
      continue
    }

    if (previousTwo.length === 2 && previousTwo.every((log) => log.effort === 'green')) {
      recommendations.push({
        id: `progress-${key}`,
        kind: 'progress',
        title: `Progress ${exerciseName}`,
        message: `You logged Green effort in two consecutive sessions. ${progressionMessage(latest).message}`,
      })
    }
  }
  return recommendations
}

function getBodyweightRecommendation(
  profile: Profile,
  today: Date,
  bodyweightMeasurements: BodyweightMeasurement[],
): CoachRecommendation | null {
  if (!canUseBodyweightFeatures(profile) || !profile.trackBodyweight) return null

  const initialWeight = Number(profile.currentBodyweight)
  const targetWeight = Number(profile.targetBodyweight)
  if (
    !Number.isFinite(initialWeight) ||
    !Number.isFinite(targetWeight) ||
    initialWeight === targetWeight
  ) {
    return null
  }

  const measurements = getMeasurementsInWindow(bodyweightMeasurements, today)
  if (measurements.length < 2) return null

  const oldest = convertWeight(
    measurements[0].weight,
    measurements[0].weightUnit,
    profile.weightUnit,
  )
  const newestMeasurement = measurements[measurements.length - 1]
  const newest = convertWeight(newestMeasurement.weight, newestMeasurement.weightUnit, profile.weightUnit)
  if (targetWeight < initialWeight && newest > targetWeight && newest >= oldest) {
    return {
      id: 'bodyweight-stalled',
      kind: 'bodyweight',
      title: 'Bodyweight progress may be stalled',
      message: `Your weight has not decreased across the latest ${COACHING_WINDOW_DAYS}-day check-in window. Review your recent bodyweight check-ins and goal timeline; this app does not record nutrition or recovery check-ins.`,
    }
  }
  if (targetWeight > initialWeight && newest < targetWeight && newest <= oldest) {
    return {
      id: 'bodyweight-stalled',
      kind: 'bodyweight',
      title: 'Bodyweight progress may be stalled',
      message: `Your weight has not increased across the latest ${COACHING_WINDOW_DAYS}-day check-in window. Review your recent bodyweight check-ins and goal timeline; this app does not record nutrition or recovery check-ins.`,
    }
  }
  return null
}

function formatPace(value: number, goalType: TrackedLiftGoalType, unit: WeightUnit) {
  const formatted = Number(Math.abs(value).toFixed(2)).toString()
  const sign = value > 0 ? '+' : value < 0 ? '−' : ''
  const paceUnit = goalType === 'reps' ? 'reps' : unit
  return `${sign}${formatted} ${paceUnit}/month`
}

function getGoalBasedRecommendations(
  sessions: WorkoutSession[],
  profile: Profile,
  today: Date,
  bodyweightMeasurements: BodyweightMeasurement[],
): CoachRecommendation[] {
  const recommendations: CoachRecommendation[] = []

  for (const lift of profile.lifts) {
    const projection = getStrengthGoalProjection(sessions, profile, lift, today)
    if (projection.confidencePercent !== null && projection.confidencePercent < 75) {
      const currentPace = projection.currentRatePerMonth === null
        ? `an experience-based projection pace of ${formatPace(projection.likelyRatePerMonth ?? 0, lift.goalType, profile.weightUnit)}`
        : `a recent pace of ${formatPace(projection.currentRatePerMonth, lift.goalType, profile.weightUnit)}`
      recommendations.push({
        id: `goal-timeline-${lift.id}`,
        kind: 'goal',
        title: `Review ${lift.name} timeline`,
        message: `Your target date requires faster progress than your recent training history suggests. Required pace is ${projection.requiredRatePerMonth === null ? 'unavailable because the target date has passed or is not set' : formatPace(projection.requiredRatePerMonth, lift.goalType, profile.weightUnit)}; ${currentPace}.${projection.projectedCompletionDate ? ` Likely projected completion is ${formatGoalDate(projection.projectedCompletionDate)}.` : ' Keep logging to refine the projection.'}`,
      })
      continue
    }

    if (
      projection.confidencePercent !== null &&
      projection.confidencePercent >= 90 &&
      projection.currentRatePerMonth !== null &&
      projection.currentRatePerMonth > 0 &&
      projection.requiredRatePerMonth !== null &&
      projection.currentRatePerMonth > projection.requiredRatePerMonth &&
      projection.daysAheadOfSchedule !== null &&
      projection.daysAheadOfSchedule >= 30
    ) {
      const monthsAhead = Math.round(projection.daysAheadOfSchedule / 30.4375)
      recommendations.push({
        id: `goal-timeline-${lift.id}`,
        kind: 'goal',
        title: `${lift.name} is ahead of schedule`,
        message: `Your ${lift.name} is progressing faster than required to reach your goal. Likely estimated completion is about ${monthsAhead} month${monthsAhead === 1 ? '' : 's'} ahead of schedule, around ${formatGoalDate(projection.projectedCompletionDate ?? '')}.`,
      })
    } else if (projection.confidencePercent !== null && projection.confidencePercent >= 75) {
      recommendations.push({
        id: `goal-timeline-${lift.id}`,
        kind: 'goal',
        title: `${lift.name} timeline looks achievable`,
        message: `Your target date falls within the expected achievement range based on your training experience and progression. Keep your current training consistency to support the goal.`,
      })
    }
  }

  if (profile.trackBodyweight && canUseBodyweightFeatures(profile)) {
    const safety = getBodyweightGoalSafety(profile, bodyweightMeasurements, today)
    const projection = getBodyweightGoalProjection(profile, bodyweightMeasurements, today)
    if (!safety || !projection) return recommendations
    if (projection.exceedsRecommendedRate) {
      const direction = safety.direction === 'loss' ? 'loss' : 'gain'
      const weeklyRate = safety.weeklyChangeRequired === null
        ? 'an unavailable'
        : `${Number(safety.weeklyChangeRequired.toFixed(2))} ${profile.weightUnit}${profile.weightUnit === 'lbs' && safety.weeklyChangeRequiredKg !== null
          ? ` (${Number(safety.weeklyChangeRequiredKg.toFixed(2))} kg)`
          : ''}`
      const suggestedDate = safety.suggestedTargetDate
        ? ` Suggested goal date: ${formatGoalDate(projection.suggestedTargetDate ?? safety.suggestedTargetDate)}; your selected date is ${safety.targetDate ? formatGoalDate(safety.targetDate) : 'not set'}.`
        : ''
      recommendations.push({
        id: 'bodyweight-goal-safety',
        kind: 'bodyweight',
        title: 'Review your bodyweight timeline',
        message: `Your goal requires a weekly ${direction} of ${weeklyRate}. ${projection.insight}${suggestedDate}`,
      })
    } else if (projection.confidencePercent !== null && projection.confidencePercent >= 90) {
      recommendations.push({
        id: 'bodyweight-goal-projection',
        kind: 'bodyweight',
        title: 'Your bodyweight goal date looks realistic',
        message: `Your target date falls within the expected achievement range based on commonly recommended rates. Likely projected completion is ${formatGoalDate(projection.projectedCompletionDate ?? '')}.`,
      })
    }
  }

  return recommendations
}

export function getCoachRecommendations(
  sessions: WorkoutSession[],
  profile: Profile,
  today = new Date(),
  bodyweightMeasurements = getBodyweightMeasurements(sessions, profile),
) {
  const sortedSessions = sortWorkoutSessions(sessions)
  const recommendations: CoachRecommendation[] = []
  const latestSession = sortedSessions[0]

  if (!latestSession) {
    recommendations.push({
      id: 'workout-reminder',
      kind: 'reminder',
      title: 'Start your training rhythm',
      message: 'No workouts logged yet. Add your first session to start getting tailored training recommendations.',
    })
  } else {
    const daysSinceWorkout = getDaysSince(latestSession.date, today)
    if (daysSinceWorkout >= 7) {
      recommendations.push({
        id: 'workout-reminder',
        kind: 'reminder',
        title: 'Time to get back to training',
        message: `It has been ${daysSinceWorkout} days since your last logged workout. A short, manageable session can help you restart your routine.`,
      })
    }
  }

  const bodyweightRecommendation = getBodyweightRecommendation(
    profile,
    today,
    bodyweightMeasurements,
  )
  if (bodyweightRecommendation) recommendations.push(bodyweightRecommendation)

  recommendations.push(...getGoalBasedRecommendations(
    sortedSessions,
    profile,
    today,
    bodyweightMeasurements,
  ))
  recommendations.push(...getExerciseRecommendations(sortedSessions))
  return recommendations
}
