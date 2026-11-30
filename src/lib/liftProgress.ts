import type { TrackedLiftProgress } from '../types/Analytics'
import type { TrackedLiftGoal, TrackedLiftGoalType } from '../types/Exercise'
import type { Profile } from '../types/Profile'
import type { WeightUnit } from '../types/Goals'
import type { EffortRating, WorkoutSession } from '../types/Workout'
import { isISODate } from './goalDates'
import { convertWeight } from './weightConversion'
import { getRepMaxPerformance } from './repMax'
import { sortWorkoutSessions } from './workoutStorage'

export type TrackedLiftGoalUpdate = {
  goalType: TrackedLiftGoalType
  targetValue: number
  targetReps?: number
  targetDate?: string
}

export type SessionGoalResult = {
  date: string
  effort: EffortRating
  value: number | null
}

function matchesExercise(entryName: string, liftName: string) {
  return entryName.trim().toLocaleLowerCase() === liftName.trim().toLocaleLowerCase()
}

function getSessionEffort(entries: WorkoutSession['entries']): EffortRating {
  if (entries.some((entry) => entry.effort === 'red')) return 'red'
  if (entries.some((entry) => entry.effort === 'amber')) return 'amber'
  return 'green'
}

function getSessionGoalValue(
  entries: WorkoutSession['entries'],
  lift: TrackedLiftGoal,
  weightUnit: WeightUnit,
  sessionUnit: WeightUnit,
) {
  if (lift.goalType === 'oneRepMax') {
    const estimates = entries.flatMap((entry) => {
      const weight = Number(entry.weight)
      const reps = Number(entry.reps)
      if (!Number.isFinite(weight) || weight <= 0 || !Number.isInteger(reps) || reps < 1 || reps > 30) {
        return []
      }
      const convertedWeight = convertWeight(weight, sessionUnit, weightUnit)
      return [convertedWeight * (1 + reps / 30) / (1 + 1 / 30)]
    })
    return estimates.length > 0 ? Math.max(...estimates) : null
  }

  if (lift.goalType === 'workingWeight') {
    const weights = entries.flatMap((entry) => {
      const weight = Number(entry.weight)
      const reps = Number(entry.reps)
      if (
        !Number.isFinite(weight) ||
        weight < 0 ||
        !Number.isInteger(reps) ||
        reps < 1 ||
        (lift.targetReps !== undefined && reps < lift.targetReps)
      ) {
        return []
      }
      return [convertWeight(weight, sessionUnit, weightUnit)]
    })
    return weights.length > 0 ? Math.max(...weights) : null
  }

  const repCounts = entries
    .map((entry) => Number(entry.reps))
    .filter((reps) => Number.isInteger(reps) && reps > 0)
  return repCounts.length > 0 ? Math.max(...repCounts) : null
}

export function getSessionGoalResults(
  sessions: WorkoutSession[],
  lift: TrackedLiftGoal,
  weightUnit: WeightUnit,
): SessionGoalResult[] {
  return sortWorkoutSessions(sessions).flatMap((session) => {
    const entries = session.entries.filter((entry) => matchesExercise(entry.exerciseName, lift.name))
    if (entries.length === 0) return []
    return [{
      date: session.date,
      effort: getSessionEffort(entries),
      value: getSessionGoalValue(entries, lift, weightUnit, session.weightUnit),
    }]
  })
}

export function getTrackedLiftProgress(
  sessions: WorkoutSession[],
  profile: Profile,
): TrackedLiftProgress[] {
  const repMaxes = getRepMaxPerformance(sessions, profile)

  return profile.lifts.map((lift, index) => {
    const goalSessions = getSessionGoalResults(sessions, lift, profile.weightUnit)
    const currentValue = goalSessions.find((session) => session.value !== null)?.value ?? null
    const latestTwo = goalSessions.slice(0, 2)
    const achievedInRecentSessions = latestTwo.length === 2 && latestTwo.every((session) => (
      session.effort === 'green' &&
      session.value !== null &&
      session.value >= lift.targetValue
    ))
    const repMax = repMaxes[index]

    return {
      ...lift,
      currentValue,
      isGoalAchieved: Boolean(lift.completedAt) || achievedInRecentSessions,
      ...(lift.completedAt
        ? { achievementDate: lift.completedAt }
        : achievedInRecentSessions
          ? { achievementDate: latestTwo[0].date }
          : {}),
      best1RM: repMax.best1RM,
      best3RM: repMax.best3RM,
      best5RM: repMax.best5RM,
    }
  })
}

export function getSuggestedGoalTarget(lift: TrackedLiftGoal, weightUnit: WeightUnit): TrackedLiftGoalUpdate {
  if (lift.goalType === 'oneRepMax') {
    return {
      goalType: lift.goalType,
      targetValue: Number((lift.targetValue * 1.05).toFixed(2)),
    }
  }
  if (lift.goalType === 'workingWeight') {
    return {
      goalType: lift.goalType,
      targetValue: Number((lift.targetValue + (weightUnit === 'kg' ? 2.5 : 5.5)).toFixed(1)),
      ...(lift.targetReps !== undefined ? { targetReps: lift.targetReps } : {}),
    }
  }
  return {
    goalType: lift.goalType,
    targetValue: lift.targetValue + 5,
  }
}

export function replaceTrackedLiftGoal(
  lift: TrackedLiftGoal,
  update: TrackedLiftGoalUpdate,
  achievedDate?: string,
): TrackedLiftGoal {
  const goalValuesChanged = lift.goalType !== update.goalType ||
    lift.targetValue !== update.targetValue ||
    lift.targetReps !== update.targetReps
  const targetDateChanged = lift.targetDate !== update.targetDate
  if (!goalValuesChanged && !targetDateChanged) return lift

  if (!goalValuesChanged) {
    return { ...lift, targetDate: update.targetDate }
  }

  const achievedAt = lift.completedAt ?? achievedDate
  const history = achievedAt
    ? [
      ...lift.history,
      {
        achievedDate: achievedAt,
        goalType: lift.goalType,
        targetValue: lift.targetValue,
        ...(lift.targetReps !== undefined ? { targetReps: lift.targetReps } : {}),
        ...(lift.targetDate ? { targetDate: lift.targetDate } : {}),
      },
    ]
    : lift.history
  return {
    ...lift,
    ...update,
    targetDate: update.targetDate,
    history,
    completedAt: undefined,
    goalPromptDismissed: false,
  }
}

export function isValidTrackedLiftGoal(lift: TrackedLiftGoal) {
  return (
    lift.name.trim().length > 0 &&
    Number.isFinite(lift.targetValue) &&
    lift.targetValue > 0 &&
    (lift.goalType === 'oneRepMax' || lift.goalType === 'workingWeight' || lift.goalType === 'reps') &&
    (lift.goalType === 'workingWeight'
      ? lift.targetReps === undefined ||
        (Number.isInteger(lift.targetReps) && lift.targetReps > 0)
      : lift.targetReps === undefined) &&
    (lift.targetDate === undefined || isISODate(lift.targetDate))
  )
}
