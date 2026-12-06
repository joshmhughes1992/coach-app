import { useMemo, useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { MemberHeader } from '../components/MemberHeader'
import { AgeAppropriateGuidanceNotice } from '../components/AgeAppropriateGuidanceNotice'
import {
  getBodyweightGoalProjection,
  getGoalDateConfidence,
  getProjectionDatesFromRates,
  getStrengthGoalProjection,
} from '../lib/goalProjections'
import { formatGoalDate, localDateString } from '../lib/goalDates'
import { getSessionGoalResults, getTrackedLiftProgress } from '../lib/liftProgress'
import {
  getBodyweightMeasurements,
  getCoachRecommendations,
} from '../lib/recommendations'
import { readBodyweightLog } from '../lib/bodyweightStorage'
import { readOnboardingData } from '../lib/onboardingStorage'
import { convertWeight } from '../lib/weightConversion'
import { readWorkoutHistory } from '../lib/workoutStorage'
import { canUseBodyweightFeatures, isYouthAthlete } from '../lib/age'
import type {
  GoalActionRecommendation,
  GoalHealthAssessment,
  GoalHealthFactor,
  GoalMilestone,
  GoalPlannerGoal,
  GoalPlannerMetric,
  GoalPlannerStrategy,
  MonthlyGoalReview,
  PlannerConfidence,
} from '../types/GoalPlanner'
import type {
  BodyweightGoalProjection,
  BodyweightMeasurement,
  StrengthGoalProjection,
} from '../types/Analytics'
import type { TrackedLiftGoal } from '../types/Exercise'
import type { Profile } from '../types/Profile'
import type { WorkoutSession } from '../types/Workout'

const DAY_IN_MS = 24 * 60 * 60 * 1000

type InitialState = {
  profile: Profile | null
  workouts: WorkoutSession[]
  bodyweightLog: BodyweightMeasurement[]
  error: string
}

function addDays(date: string, days: number) {
  const timestamp = new Date(`${date}T00:00:00Z`).getTime()
  return new Date(timestamp + Math.round(days) * DAY_IN_MS).toISOString().slice(0, 10)
}

function dayDifference(from: string, to: string) {
  return Math.round(
    (new Date(`${to}T00:00:00Z`).getTime() - new Date(`${from}T00:00:00Z`).getTime()) /
      DAY_IN_MS,
  )
}

function formatPlannerMetric(metric: GoalPlannerMetric, value: number | null) {
  if (value === null || !Number.isFinite(value)) return 'Not logged'
  const formatted = Number(value.toFixed(metric.precision)).toString()
  const amount = `${formatted} ${metric.unit}`
  return metric.repetitionTarget ? `${amount} × ${metric.repetitionTarget}` : amount
}

function getMetricGap(metric: GoalPlannerMetric) {
  if (metric.currentValue === null) return null
  return metric.direction === 'increase'
    ? Math.max(0, metric.targetValue - metric.currentValue)
    : Math.max(0, metric.currentValue - metric.targetValue)
}

function isMetricComplete(metric: GoalPlannerMetric) {
  if (metric.currentValue === null) return false
  return metric.direction === 'increase'
    ? metric.currentValue >= metric.targetValue
    : metric.currentValue <= metric.targetValue
}

function goalProgressPercent(goal: GoalPlannerGoal) {
  const { currentValue, targetValue, direction } = goal.metric
  if (currentValue === null || targetValue <= 0) return null
  if (goal.category !== 'bodyweight') {
    return Math.max(0, Math.min(100, currentValue / targetValue * 100))
  }
  const baseline = goal.metric.baselineValue ?? currentValue
  const totalChange = Math.abs(targetValue - baseline)
  if (totalChange === 0) return 100
  const completedChange = direction === 'increase'
    ? currentValue - baseline
    : baseline - currentValue
  return Math.max(0, Math.min(100, completedChange / totalChange * 100))
}

function getGoalProjection(
  workouts: WorkoutSession[],
  profile: Profile,
  today: Date,
  bodyweightMeasurements = getBodyweightMeasurements(workouts, profile),
) {
  const progress = getTrackedLiftProgress(workouts, profile)
  const goals: GoalPlannerGoal[] = profile.lifts.map((lift) => {
    const current = progress.find((item) => item.id === lift.id)?.currentValue ?? null
    const recordedResults = getSessionGoalResults(workouts, lift, profile.weightUnit)
      .filter((result) => result.value !== null)
    const baseline = [...recordedResults].reverse().find((result) => result.value !== null)?.value ?? current
    const projection = getStrengthGoalProjection(workouts, profile, lift, today)
    const metric: GoalPlannerMetric = {
      currentValue: current,
      targetValue: lift.targetValue,
      baselineValue: baseline,
      unit: lift.goalType === 'reps' ? 'reps' : profile.weightUnit,
      direction: 'increase',
      precision: lift.goalType === 'reps' ? 0 : 1,
      ...(lift.goalType === 'workingWeight' && lift.targetReps !== undefined
        ? { repetitionTarget: lift.targetReps }
        : {}),
    }
    return {
      id: lift.id,
      name: lift.name,
      category: 'strength',
      metric,
      ...(lift.targetDate ? { targetDate: lift.targetDate } : {}),
      projection,
    }
  })

  if (profile.trackBodyweight && canUseBodyweightFeatures(profile)) {
    const projection = getBodyweightGoalProjection(profile, bodyweightMeasurements, today)
    if (projection?.targetWeight !== null && projection?.targetWeight !== undefined) {
      goals.push({
        id: 'bodyweight',
        name: 'Bodyweight',
        category: 'bodyweight',
        metric: {
          currentValue: projection.currentWeight,
          targetValue: projection.targetWeight,
          baselineValue: Number(profile.currentBodyweight),
          unit: profile.weightUnit,
          direction: projection.direction === 'loss' ? 'decrease' : 'increase',
          precision: 1,
        },
        ...(projection.targetDate ? { targetDate: projection.targetDate } : {}),
        projection,
      })
    }
  }
  return goals
}

function isStrengthProjection(
  projection: GoalPlannerGoal['projection'],
): projection is StrengthGoalProjection {
  return 'likelyRatePerMonth' in projection
}

function isBodyweightProjection(
  projection: GoalPlannerGoal['projection'],
): projection is BodyweightGoalProjection {
  return 'weeklyChangeRequired' in projection
}

function getConfidenceAtDate(goal: GoalPlannerGoal, targetDate: string | undefined) {
  return getGoalDateConfidence(
    targetDate,
    goal.projection.bestCaseDate,
    goal.projection.likelyDate,
    goal.projection.conservativeDate,
  ).confidencePercent
}

function getScenarioConfidence(
  targetDate: string,
  dates: ReturnType<typeof getProjectionDatesFromRates>,
) {
  return getGoalDateConfidence(
    targetDate,
    dates.bestCaseDate,
    dates.likelyDate,
    dates.conservativeDate,
  ).confidencePercent
}

function getEvidenceConfidence(
  evidenceCount: number,
  evidenceLabel: 'goal-specific session' | 'bodyweight check-in',
): {
  level: PlannerConfidence
  reason: string
} {
  const evidenceDescription = `${evidenceCount} ${evidenceLabel}${evidenceCount === 1 ? '' : 's'}`
  if (evidenceCount >= 20) {
    return { level: 'High', reason: `${evidenceDescription} support this estimate.` }
  }
  if (evidenceCount >= 8) {
    return { level: 'Moderate', reason: `${evidenceDescription} support this estimate.` }
  }
  return {
    level: 'Low',
    reason: evidenceCount === 0
      ? 'There is not enough recent goal-specific history to personalize this suggestion.'
      : `Only ${evidenceDescription} ${evidenceCount === 1 ? 'is' : 'are'} available.`,
  }
}

function createAction(
  goal: GoalPlannerGoal,
  id: string,
  title: string,
  whyThisMatters: string,
  nextConfidence: number | null,
  baselineConfidence: number | null,
  reliability: ReturnType<typeof getEvidenceConfidence>,
  noModeledImpact?: string,
): GoalActionRecommendation | null {
  const impactPoints = nextConfidence !== null && baselineConfidence !== null
    ? Math.max(0, nextConfidence - baselineConfidence)
    : null
  if (impactPoints === 0 && !noModeledImpact) return null
  const comparison = goal.targetDate ? 'the selected target date' : 'the likely projection date'
  return {
    id,
    title,
    whyThisMatters,
    expectedImpact: impactPoints !== null && impactPoints > 0
      ? `+${impactPoints} model confidence point${impactPoints === 1 ? '' : 's'} versus ${comparison}`
      : noModeledImpact ?? 'No separate confidence change is modeled; this supports a more realistic plan.',
    impactPoints,
    recommendationConfidence: reliability.level,
    confidenceReason: reliability.reason,
  }
}

function getStrengthStallDate(
  workouts: WorkoutSession[],
  lift: TrackedLiftGoal,
  profile: Profile,
  today: string,
) {
  const results = getSessionGoalResults(workouts, lift, profile.weightUnit)
    .filter((result) => result.value !== null && result.date <= today)
    .reverse()
  let bestValue = Number.NEGATIVE_INFINITY
  let lastImprovement: string | null = null
  for (const result of results) {
    if (result.value !== null && result.value > bestValue) {
      bestValue = result.value
      lastImprovement = result.date
    }
  }
  return lastImprovement && dayDifference(lastImprovement, today) >= 42
    ? lastImprovement
    : null
}

function getActionRecommendations(
  goal: GoalPlannerGoal,
  profile: Profile,
  workouts: WorkoutSession[],
  bodyweightMeasurements: BodyweightMeasurement[],
  today: Date,
) {
  const todayKey = localDateString(today)
  const goalLift = profile.lifts.find((lift) => lift.id === goal.id)
  const goalSessions = goalLift
    ? getSessionGoalResults(workouts, goalLift, profile.weightUnit)
      .filter((session) => session.date <= todayKey)
    : []
  const recentSessions = goalSessions.filter((session) => (
    dayDifference(session.date, todayKey) >= 0 &&
    dayDifference(session.date, todayKey) <= 90
  ))
  const measurements = goal.category === 'bodyweight'
    ? bodyweightMeasurements.filter((measurement) => (
      dayDifference(measurement.date, todayKey) >= 0 &&
      dayDifference(measurement.date, todayKey) <= 90
    ))
    : []
  const reliability = getEvidenceConfidence(
    goal.category === 'bodyweight' ? measurements.length : recentSessions.length,
    goal.category === 'bodyweight' ? 'bodyweight check-in' : 'goal-specific session',
  )
  const referenceDate = goal.targetDate ?? goal.projection.likelyDate ?? undefined
  const baselineConfidence = goal.projection.confidencePercent ??
    (referenceDate ? getConfidenceAtDate(goal, referenceDate) : null)
  const actions: GoalActionRecommendation[] = []

  const hasProjectionRange = Boolean(
    goal.projection.bestCaseDate &&
    goal.projection.likelyDate &&
    goal.projection.conservativeDate,
  )
  if (referenceDate && hasProjectionRange && !isMetricComplete(goal.metric)) {
    const extendedDate = addDays(referenceDate, 56)
    const extension = createAction(
      goal,
      'extend-timeline',
      'Extend the target timeline by 8 weeks',
      'A little more time lowers the required pace and gives normal training interruptions room without changing your goal.',
      getConfidenceAtDate(goal, extendedDate),
      baselineConfidence,
      reliability,
    )
    if (extension) actions.push(extension)
  }

  if (
    goal.category === 'strength' &&
    goalLift &&
    isStrengthProjection(goal.projection) &&
    goal.metric.currentValue !== null
  ) {
    const projection = goal.projection
    const remaining = getMetricGap(goal.metric) ?? 0
    const multipliers = [
      {
        id: 'consistency',
        title: 'Build a repeatable training rhythm',
        why: `The projection currently applies a ${projection.consistencyFactor.toFixed(2)} consistency factor from ${projection.sessionsIn90Days} goal-specific session${projection.sessionsIn90Days === 1 ? '' : 's'} in the last 90 days. More regular sessions create more chances to practice and progress.`,
        multiplier: projection.consistencyFactor < 1
          ? 1 / projection.consistencyFactor
          : projection.consistencyFactor < 1.05
            ? 1.05 / projection.consistencyFactor
            : null,
      },
      {
        id: 'readiness',
        title: 'Keep effort ratings manageable',
        why: `Logged Green/Amber/Red effort applies a ${projection.readinessFactor.toFixed(2)} effort-based projection factor. This describes recent workout effort only; it does not measure recovery or readiness to train.`,
        multiplier: projection.readinessFactor < 1
          ? 1 / projection.readinessFactor
          : projection.readinessFactor < 1.05
            ? 1.05 / projection.readinessFactor
            : null,
      },
    ]

    for (const item of multipliers) {
      if (item.multiplier === null) continue
      if (!referenceDate) continue
      const dates = getProjectionDatesFromRates(todayKey, remaining, {
        best: projection.bestRatePerMonth === null
          ? null
          : projection.bestRatePerMonth * item.multiplier,
        likely: projection.likelyRatePerMonth === null
          ? null
          : projection.likelyRatePerMonth * item.multiplier,
        conservative: projection.conservativeRatePerMonth === null
          ? null
          : projection.conservativeRatePerMonth * item.multiplier,
      })
      const scenarioDate = referenceDate
      const recommendation = createAction(
        goal,
        item.id,
        item.title,
        item.why,
        getScenarioConfidence(scenarioDate, dates),
        baselineConfidence,
        reliability,
      )
      if (recommendation) actions.push(recommendation)
    }

    const lastImprovement = getStrengthStallDate(workouts, goalLift, profile, todayKey)
    if (lastImprovement) {
      actions.push({
        id: 'review-stall',
        title: 'Review the recent training plateau',
        whyThisMatters: `No new goal-specific best has been logged for at least 6 weeks (last improvement: ${formatGoalDate(lastImprovement)}). A planned deload, exercise variation, or volume review may help, but should be chosen with your coach and training context.`,
        expectedImpact: 'No confidence increase is modeled; this is a cautious review prompt.',
        impactPoints: null,
        recommendationConfidence: reliability.level,
        confidenceReason: reliability.reason,
      })
    }
  }

  if (
    goal.category === 'bodyweight' &&
    isBodyweightProjection(goal.projection) &&
    goal.projection.targetDate &&
    goal.projection.suggestedTargetDate
  ) {
    const suggestedDate = goal.projection.suggestedTargetDate
    const saferTimeline = createAction(
      goal,
      'safe-bodyweight-timeline',
      'Use a timeline aligned with recommended change rates',
      `The selected date requires about ${goal.projection.weeklyChangeRequired?.toFixed(2) ?? '—'} ${profile.weightUnit} per week; extending the date can bring the rate into commonly recommended ranges.`,
      getConfidenceAtDate(goal, suggestedDate),
      baselineConfidence,
      reliability,
      'No confidence increase is modeled; the suggested date reduces the required rate to a commonly recommended range.',
    )
    if (saferTimeline) actions.push(saferTimeline)
  }

  if (actions.length === 0 && !isMetricComplete(goal.metric)) {
    actions.push({
      id: 'keep-logging',
      title: 'Keep logging goal-specific progress',
      whyThisMatters: 'Consistent records help distinguish a real trend from normal day-to-day variation and improve future estimates.',
      expectedImpact: 'No confidence increase is modeled until more goal-specific history is available.',
      impactPoints: null,
      recommendationConfidence: reliability.level,
      confidenceReason: reliability.reason,
    })
  }

  return actions.sort((a, b) => (
    (b.impactPoints ?? -1) - (a.impactPoints ?? -1)
  ))
}

function createMilestones(goal: GoalPlannerGoal, today: string): GoalMilestone[] {
  const current = goal.metric.currentValue
  const target = goal.metric.targetValue
  if (current === null || current === target) return []
  const baseline = goal.metric.baselineValue ?? current
  const start = goal.metric.direction === 'increase'
    ? Math.min(baseline, current)
    : Math.max(baseline, current)
  const values = [1 / 3, 2 / 3, 1].map((fraction, index) => {
    if (index === 2) return target
    const raw = start + (target - start) * fraction
    const increment = goal.metric.precision === 0
      ? 1
      : goal.category === 'bodyweight'
        ? 0.1
        : goal.metric.unit === 'kg'
          ? 2.5
          : 5
    return Number((Math.round(raw / increment) * increment).toFixed(goal.metric.precision))
  })
  const uniqueValues = values.filter((value, index) => (
    value !== current && values.indexOf(value) === index
  ))
  const currentGap = getMetricGap(goal.metric) ?? 0
  const totalDays = goal.projection.likelyDate
    ? Math.max(0, dayDifference(today, goal.projection.likelyDate))
    : null
  const milestones: GoalMilestone[] = uniqueValues.map((value, index) => {
    const reached = goal.metric.direction === 'increase'
      ? current >= value
      : current <= value
    const previousReached = uniqueValues.slice(0, index).every((previous) => (
      goal.metric.direction === 'increase'
        ? current >= previous
        : current <= previous
    ))
    const remaining = goal.metric.direction === 'increase'
      ? Math.max(0, value - current)
      : Math.max(0, current - value)
    const fraction = currentGap > 0 ? Math.min(1, remaining / currentGap) : 0
    return {
      id: `${goal.id}-milestone-${index}`,
      value,
      projectedDate: reached || totalDays === null ? null : addDays(today, totalDays * fraction),
      status: reached ? 'reached' : previousReached ? 'next' : 'upcoming',
    }
  })
  if (milestones.length > 0 && !milestones.some((milestone) => milestone.status === 'next')) {
    const firstUnreached = milestones.findIndex((milestone) => milestone.status === 'upcoming')
    if (firstUnreached >= 0) milestones[firstUnreached].status = 'next'
  }
  return milestones
}

function getGoalHealth(
  goal: GoalPlannerGoal,
  profile: Profile,
  bodyweightMeasurements: BodyweightMeasurement[],
  today: Date,
): GoalHealthAssessment {
  const todayKey = localDateString(today)
  const factors: GoalHealthFactor[] = []
  const complete = isMetricComplete(goal.metric)

  if (goal.category === 'strength') {
    const projection = goal.projection as StrengthGoalProjection
    const consistencyScore = projection.sessionsIn90Days >= 8
      ? 100
      : projection.sessionsIn90Days >= 4 ? 70 : 40
    factors.push({
      name: 'Consistency',
      score: consistencyScore,
      explanation: `${projection.sessionsIn90Days} goal-specific sessions in the last 90 days.`,
    })
    factors.push({
      name: 'Progression',
      score: projection.currentRatePerMonth === null
        ? null
        : projection.currentRatePerMonth > 0 ? 85 : 35,
      explanation: projection.currentRatePerMonth === null
        ? 'Not enough historical observations to estimate a progression rate.'
        : `Recent estimated pace: ${projection.currentRatePerMonth.toFixed(2)} ${goal.metric.unit}/month.`,
    })
    factors.push({
      name: 'Timeline realism',
      score: projection.confidencePercent,
      explanation: projection.confidencePercent === null
        ? 'Set a goal date to compare it with the projected range.'
        : `${projection.confidencePercent}% model confidence for the selected date (${projection.confidenceLabel}).`,
    })
    factors.push({
      name: 'Effort-based Projection Factor',
      score: projection.readiness === 'ready'
        ? 90
        : projection.readiness === 'steady'
          ? 70
          : projection.readiness === 'caution'
            ? 40
            : null,
      explanation: projection.readiness === 'unknown'
        ? 'Effort ratings are not available yet.'
        : `Recent workout effort pattern is ${projection.readiness}.`,
    })
    const gap = getMetricGap(goal.metric)
    const ratio = gap === null || goal.metric.currentValue === null
      ? null
      : gap / Math.max(Math.abs(goal.metric.currentValue), 1)
    factors.push({
      name: 'Goal size',
      score: ratio === null ? null : Math.max(35, Math.round(100 - ratio * 100)),
      explanation: ratio === null
        ? 'Log this lift to compare the remaining gap with your current performance.'
        : `${Math.round(ratio * 100)}% of current performance remains.`,
    })
  } else {
    const measurements = bodyweightMeasurements.filter((measurement) => (
      dayDifference(measurement.date, todayKey) >= 0 &&
      dayDifference(measurement.date, todayKey) <= 90
    ))
    factors.push({
      name: 'Consistency',
      score: measurements.length >= 8 ? 100 : measurements.length >= 4 ? 70 : 40,
      explanation: `${measurements.length} bodyweight check-in${measurements.length === 1 ? '' : 's'} in the last 90 days.`,
    })
    const bodyweightProjection = goal.projection as BodyweightGoalProjection
    const priorMeasurements = bodyweightMeasurements.filter((measurement) => (
      dayDifference(measurement.date, todayKey) > 30 &&
      dayDifference(measurement.date, todayKey) <= 60
    ))
    const currentWeight = bodyweightProjection.currentWeight
    const priorWeight = priorMeasurements.length > 0
      ? convertWeight(
        priorMeasurements[priorMeasurements.length - 1].weight,
        priorMeasurements[priorMeasurements.length - 1].weightUnit,
        profile.weightUnit,
      )
      : null
    const movedTowardTarget = currentWeight !== null && priorWeight !== null &&
      (goal.metric.direction === 'decrease'
        ? currentWeight < priorWeight
        : currentWeight > priorWeight)
    factors.push({
      name: 'Progression',
      score: currentWeight === null || priorWeight === null
        ? null
        : currentWeight === priorWeight ? 55 : movedTowardTarget ? 85 : 35,
      explanation: currentWeight === null || priorWeight === null
        ? 'Not enough separate check-ins to compare recent change.'
        : movedTowardTarget
          ? 'Recent check-ins have moved toward the selected target.'
          : currentWeight === priorWeight
            ? 'Recent check-ins are unchanged.'
            : 'Recent check-ins have moved away from the selected target.',
    })
    factors.push({
      name: 'Timeline realism',
      score: bodyweightProjection.confidencePercent,
      explanation: bodyweightProjection.exceedsRecommendedRate
        ? 'The selected timeline requires a rate faster than commonly recommended.'
        : bodyweightProjection.confidencePercent === null
          ? 'Set a goal date to compare it with the safe-rate projection.'
          : `${bodyweightProjection.confidencePercent}% model confidence for the selected date.`,
    })
    factors.push({
      name: 'Effort-based Projection Factor',
      score: null,
      explanation: 'Sleep, stress, energy, and soreness check-ins are not collected or used for bodyweight projections.',
    })
    factors.push({
      name: 'Goal size',
      score: bodyweightProjection.safetyLevel === 'safe'
        ? 90
        : bodyweightProjection.safetyLevel === 'moderate'
          ? 55
          : bodyweightProjection.safetyLevel === 'high'
            ? 25
            : null,
      explanation: bodyweightProjection.safetyMessage,
    })
  }

  const knownScores = factors.flatMap((factor) => factor.score === null ? [] : [factor.score])
  const score = knownScores.length > 0
    ? Math.round(knownScores.reduce((total, item) => total + item, 0) / knownScores.length)
    : null
  const status = complete
    ? 'Excellent'
    : score === null
      ? 'Needs Attention'
      : score >= 85
        ? 'Excellent'
        : score >= 70
          ? 'Good'
          : score >= 50
            ? 'Needs Attention'
            : 'At Risk'
  const explanation = complete
    ? 'Your latest recorded result has reached the goal. Celebrate the milestone and choose a new target when you are ready.'
    : score === null
      ? 'More goal-specific history is needed before a useful health summary can be made.'
      : status === 'Excellent' || status === 'Good'
        ? 'The available signals support the current plan; keep reviewing progress as new data is logged.'
        : 'Review the factors below and consider a more sustainable timeline or a discussion with your coach.'
  return { status, score, factors, explanation }
}

function getMonthlyReview(
  goal: GoalPlannerGoal,
  profile: Profile,
  workouts: WorkoutSession[],
  bodyweightMeasurements: BodyweightMeasurement[],
  today: Date,
): MonthlyGoalReview {
  const todayKey = localDateString(today)
  const thirtyDaysAgo = addDays(todayKey, -30)
  const sixtyDaysAgo = addDays(todayKey, -60)
  const previousWorkouts = workouts.filter((session) => session.date < thirtyDaysAgo)
  const previousMeasurements = bodyweightMeasurements.filter((measurement) => (
    measurement.date < thirtyDaysAgo
  ))
  const previousGoals = getGoalProjection(
    previousWorkouts,
    profile,
    today,
    previousMeasurements,
  )
  const previousGoal = previousGoals.find((candidate) => candidate.id === goal.id)
  const previousConfidence = previousGoal
    ? getConfidenceAtDate(previousGoal, goal.targetDate)
    : null
  const currentConfidence = getConfidenceAtDate(goal, goal.targetDate)
  let confidenceChange: string
  if (!goal.targetDate) {
    confidenceChange = 'Set a target date to compare confidence over time.'
  } else if (currentConfidence === null || previousConfidence === null) {
    confidenceChange = 'Not enough comparable history to assess confidence change.'
  } else {
    confidenceChange = `${previousConfidence}% → ${currentConfidence}% (${currentConfidence >= previousConfidence ? '+' : ''}${currentConfidence - previousConfidence} model points).`
  }

  let progressChange = 'Not enough comparable progress data for this rolling review.'
  if (goal.category === 'strength') {
    const lift = profile.lifts.find((candidate) => candidate.id === goal.id)
    if (lift) {
      const results = getSessionGoalResults(workouts, lift, profile.weightUnit)
        .filter((result) => result.value !== null)
      const latestValue = results.find((result) => result.date >= thirtyDaysAgo)?.value
      const previousValue = results.find((result) => (
        result.date >= sixtyDaysAgo && result.date < thirtyDaysAgo
      ))?.value
      if (latestValue !== undefined && latestValue !== null &&
        previousValue !== undefined && previousValue !== null) {
        const change = latestValue - previousValue
        const unit = lift.goalType === 'reps' ? 'reps' : profile.weightUnit
        progressChange = `${change >= 0 ? '+' : ''}${Number(change.toFixed(1))} ${unit} between the latest logged result in each 30-day window.`
      }
    }
  } else {
    const recent = bodyweightMeasurements
      .filter((measurement) => measurement.date >= thirtyDaysAgo && measurement.date <= todayKey)
      .slice(-1)[0]
    const prior = bodyweightMeasurements
      .filter((measurement) => measurement.date >= sixtyDaysAgo && measurement.date < thirtyDaysAgo)
      .slice(-1)[0]
    if (recent && prior) {
      const recentWeight = convertWeight(recent.weight, recent.weightUnit, profile.weightUnit)
      const priorWeight = convertWeight(prior.weight, prior.weightUnit, profile.weightUnit)
      const change = recentWeight - priorWeight
      progressChange = `${change > 0 ? '+' : ''}${Number(change.toFixed(1))} ${profile.weightUnit} between the latest check-in in each 30-day window.`
    }
  }

  const currentRecommendations = getCoachRecommendations(
    workouts,
    profile,
    today,
    bodyweightMeasurements,
  )
  const previousRecommendations = getCoachRecommendations(
    previousWorkouts,
    profile,
    today,
    previousMeasurements,
  )
  const currentIds = new Set(currentRecommendations.map((item) => item.id))
  const previousIds = new Set(previousRecommendations.map((item) => item.id))
  const recommendationChanges = [
    ...currentRecommendations
      .filter((item) => !previousIds.has(item.id))
      .map((item) => `Added: ${item.title}`),
    ...previousRecommendations
      .filter((item) => !currentIds.has(item.id))
      .map((item) => `No longer active: ${item.title}`),
  ]
  if (recommendationChanges.length === 0) recommendationChanges.push('No recommendation changes in this comparison.')

  const previousTimeline = previousGoal?.projection.likelyDate ?? null
  const currentTimeline = goal.projection.likelyDate
  let timelineChange = 'Not enough comparable data to assess timeline change.'
  if (previousTimeline && currentTimeline) {
    const days = dayDifference(currentTimeline, previousTimeline)
    if (Math.abs(days) < 14) {
      timelineChange = 'Likely completion estimate is broadly unchanged.'
    } else {
      const weeks = Math.max(1, Math.round(Math.abs(days) / 7))
      timelineChange = `Likely completion estimate moved ${weeks} week${weeks === 1 ? '' : 's'} ${days > 0 ? 'later' : 'earlier'}.`
    }
  }

  return {
    progressChange,
    confidenceChange,
    timelineChange,
    recommendationChanges,
    periodDescription: 'Generated from the latest 30 days compared with the preceding 30 days. This is not a stored monthly snapshot.',
  }
}

function strategyDate(goal: GoalPlannerGoal, strategy: GoalPlannerStrategy) {
  if (strategy === 'aggressive') return goal.projection.bestCaseDate
  if (strategy === 'conservative') return goal.projection.conservativeDate
  return goal.projection.likelyDate
}

function strategyConfidence(goal: GoalPlannerGoal, strategy: GoalPlannerStrategy) {
  const date = strategyDate(goal, strategy)
  return date ? getConfidenceAtDate(goal, date) : null
}

function GoalPlannerError({ message }: { message: string }) {
  return (
    <main className="dashboard-page goal-planner-page">
      <MemberHeader />
      <section className="dashboard-error" role="alert">
        <h1>We couldn’t load your goal plan</h1>
        <p>{message}</p>
        <Link className="button button--primary" to="/dashboard">Back to dashboard</Link>
      </section>
    </main>
  )
}

function YouthConsistencySummary({ workoutsInLast30Days }: { workoutsInLast30Days: number }) {
  return (
    <section className="goal-planner-card youth-consistency-summary" aria-labelledby="youth-consistency-title">
      <p className="dashboard-label">WORKOUT CONSISTENCY</p>
      <h2 id="youth-consistency-title">Training rhythm</h2>
      <strong>{workoutsInLast30Days} {workoutsInLast30Days === 1 ? 'workout' : 'workouts'} in the last 30 days</strong>
      <p>Choose a manageable routine and build consistency through regular training.</p>
      <Link className="outline-action" to="/workouts">View workout history</Link>
    </section>
  )
}

export function GoalPlannerPage() {
  const { email } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [strategy, setStrategy] = useState<GoalPlannerStrategy>('balanced')
  const [initialState] = useState<InitialState>(() => {
    if (!email) return { profile: null, workouts: [], bodyweightLog: [], error: '' }
    try {
      const workouts = readWorkoutHistory(email)
      const profile = readOnboardingData(email, workouts)
      return {
        profile,
        workouts,
        bodyweightLog: profile && canUseBodyweightFeatures(profile) ? readBodyweightLog(email) : [],
        error: '',
      }
    } catch (caughtError) {
      return {
        profile: null,
        workouts: [],
        bodyweightLog: [],
        error: caughtError instanceof Error ? caughtError.message : 'Unable to load goal data.',
      }
    }
  })
  const profile = initialState.profile
  const workouts = initialState.workouts
  const today = useMemo(() => new Date(), [])
  const todayKey = localDateString(today)
  const youthWorkoutsInLast30Days = workouts.filter((workout) => {
    const daysAgo = dayDifference(workout.date, todayKey)
    return daysAgo >= 0 && daysAgo <= 30
  }).length
  const bodyweightMeasurements = useMemo(
    () => getBodyweightMeasurements(workouts, profile, initialState.bodyweightLog),
    [initialState.bodyweightLog, profile, workouts],
  )
  const goals = useMemo(
    () => profile ? getGoalProjection(workouts, profile, today, bodyweightMeasurements) : [],
    [bodyweightMeasurements, profile, today, workouts],
  )
  const selectedGoal = goals.find((goal) => goal.id === searchParams.get('goalId')) ?? goals[0]

  if (initialState.error) return <GoalPlannerError message={initialState.error} />
  if (!profile?.completed) return <Navigate to="/onboarding" replace />
  if (!selectedGoal) {
    return (
      <main className="dashboard-page goal-planner-page">
        <MemberHeader />
        <section className="workouts-heading">
          <p className="flow-eyebrow">GOAL ACTION PLANNER</p>
          <h1>Turn a goal into a plan</h1>
          <p>{!canUseBodyweightFeatures(profile)
            ? 'Add a strength goal to build a personalized performance roadmap.'
            : 'Add a strength goal or enable bodyweight tracking to build a personalized roadmap.'}</p>
          <Link className="button button--primary" to="/onboarding">Set up goals</Link>
        </section>
        <AgeAppropriateGuidanceNotice age={profile.age} />
        {isYouthAthlete(profile) && (
          <YouthConsistencySummary workoutsInLast30Days={youthWorkoutsInLast30Days} />
        )}
      </main>
    )
  }

  const isComplete = isMetricComplete(selectedGoal.metric)
  const progressPercent = goalProgressPercent(selectedGoal)
  const gap = getMetricGap(selectedGoal.metric)
  const health = getGoalHealth(selectedGoal, profile, bodyweightMeasurements, today)
  const actions = getActionRecommendations(
    selectedGoal,
    profile,
    workouts,
    bodyweightMeasurements,
    today,
  )
  const milestones = createMilestones(selectedGoal, localDateString(today))
  const review = getMonthlyReview(
    selectedGoal,
    profile,
    workouts,
    bodyweightMeasurements,
    today,
  )
  const selectedStrategyDate = strategyDate(selectedGoal, strategy)
  const selectedStrategyConfidence = strategyConfidence(selectedGoal, strategy)

  function chooseGoal(goalId: string) {
    setSearchParams({ goalId }, { replace: true })
  }

  return (
    <main className="dashboard-page goal-planner-page">
      <MemberHeader />
      <section className="workouts-heading goal-planner-heading">
        <p className="flow-eyebrow">GOAL ACTION PLANNER</p>
        <h1>Make your next goal actionable</h1>
        <p>Explore practical opportunities and realistic timelines. Scenario previews never change your saved goal.</p>
        <label className="goal-planner-select">
          <span>Choose a goal</span>
          <select
            value={selectedGoal.id}
            onChange={(event) => chooseGoal(event.target.value)}
          >
            {goals.map((goal) => (
              <option key={goal.id} value={goal.id}>{goal.name}</option>
            ))}
          </select>
        </label>
      </section>
      <AgeAppropriateGuidanceNotice age={profile.age} />
      {isYouthAthlete(profile) && (
        <YouthConsistencySummary workoutsInLast30Days={youthWorkoutsInLast30Days} />
      )}

      <section className="goal-planner-overview" aria-label={`${selectedGoal.name} goal summary`}>
        <article className="goal-planner-card goal-planner-gap-card">
          <p className="dashboard-label">GOAL GAP ANALYSIS</p>
          <h2>{selectedGoal.name}</h2>
          <div className="goal-planner-values">
            <p>Current <strong>{formatPlannerMetric(selectedGoal.metric, selectedGoal.metric.currentValue)}</strong></p>
            <p>Target <strong>{formatPlannerMetric(selectedGoal.metric, selectedGoal.metric.targetValue)}</strong></p>
            <p>Gap remaining <strong>{isComplete ? 'Goal reached' : gap === null ? 'Log a starting result' : formatPlannerMetric(selectedGoal.metric, gap)}</strong></p>
            <p>Goal date <strong>{selectedGoal.targetDate ? formatGoalDate(selectedGoal.targetDate) : 'Not set'}</strong></p>
            <p>Projected completion <strong>{selectedGoal.projection.projectedCompletionDate ? formatGoalDate(selectedGoal.projection.projectedCompletionDate) : 'Unavailable'}</strong></p>
            <p>Confidence <strong>{selectedGoal.projection.confidencePercent === null
              ? selectedGoal.projection.confidenceLabel
              : `${selectedGoal.projection.confidencePercent}% (${selectedGoal.projection.confidenceLabel})`}</strong></p>
          </div>
          {progressPercent !== null && (
            <div className="goal-planner-progress">
              <div
                className="goal-planner-progress-track"
                role="progressbar"
                aria-label={`${selectedGoal.name} roadmap progress`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progressPercent)}
              >
                <span style={{ width: `${progressPercent}%` }} />
              </div>
              <span>{Math.round(progressPercent)}% toward target</span>
            </div>
          )}
          {selectedGoal.category === 'bodyweight' && (() => {
            const projection = selectedGoal.projection as BodyweightGoalProjection
            return projection.weeklyChangeRequired !== null ? (
              <p className={`goal-planner-safety goal-planner-safety--${projection.safetyLevel}`}>
                Required rate: {projection.weeklyChangeRequired.toFixed(2)} {profile.weightUnit}/week.
                {' '}{projection.safetyMessage}
              </p>
            ) : null
          })()}
        </article>

        <article className="goal-planner-card goal-planner-health-card">
          <div className="goal-planner-section-heading">
            <div>
              <p className="dashboard-label">GOAL HEALTH</p>
              <h2>{health.status}</h2>
            </div>
            <span className="goal-planner-health-score">
              {health.score === null ? '—' : `${health.score}/100`}
            </span>
          </div>
          <p>{health.explanation}</p>
          <ul className="goal-planner-factor-list">
            {health.factors.map((factor) => (
              <li key={factor.name}>
                <span>
                  <strong>{factor.name}</strong>
                  <small>{factor.explanation}</small>
                </span>
                <b>{factor.score === null ? 'Not available' : `${factor.score}/100`}</b>
              </li>
            ))}
          </ul>
          <Link
            className="transparency-why-link"
            to={selectedGoal.category === 'bodyweight'
              ? '/coaching-transparency?goal=bodyweight'
              : `/coaching-transparency?exerciseId=${encodeURIComponent(selectedGoal.id)}`}
          >
            Why this assessment?
          </Link>
        </article>
      </section>

      <section className="goal-planner-card goal-planner-actions" aria-labelledby="planner-actions-title">
        <div className="goal-planner-section-heading">
          <div>
            <p className="dashboard-label">ACTION PLAN</p>
            <h2 id="planner-actions-title">Top opportunities to improve success</h2>
          </div>
          {selectedGoal.targetDate && (
            <Link
              className="transparency-why-link"
              to={selectedGoal.category === 'bodyweight'
                ? '/coaching-transparency?goal=bodyweight'
                : `/coaching-transparency?exerciseId=${encodeURIComponent(selectedGoal.id)}`}
            >
              How projections work
            </Link>
          )}
        </div>
        {isComplete ? (
          <p className="goal-planner-complete-note">This goal is reached. Celebrate your progress and set a new goal when you’re ready.</p>
        ) : actions.length === 0 ? (
          <p className="goal-planner-empty">More goal-specific history is needed to suggest personalized actions.</p>
        ) : (
          <ol className="goal-planner-action-list">
            {actions.map((action, index) => (
              <li key={action.id}>
                <span className="goal-planner-rank">{index + 1}</span>
                <div>
                  <h3>{action.title}</h3>
                  <p><strong>Why this matters:</strong> {action.whyThisMatters}</p>
                  <p><strong>Expected impact:</strong> {action.expectedImpact}</p>
                  <p className="goal-planner-reliability">
                    Recommendation confidence: {action.recommendationConfidence}.
                    {' '}{action.confidenceReason}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
        <p className="goal-planner-disclaimer">
          Confidence changes are points on the app’s projection model, not guaranteed probabilities or promised outcomes.
        </p>
      </section>

      <section className="goal-planner-roadmap-grid">
        <article className="goal-planner-card">
          <div className="goal-planner-section-heading">
            <div>
              <p className="dashboard-label">GOAL ROADMAP</p>
              <h2>Milestones</h2>
            </div>
            {isComplete && <span className="goal-planner-celebration" role="status">✓ Goal reached</span>}
          </div>
          <p className="goal-planner-roadmap-summary">
            {formatPlannerMetric(selectedGoal.metric, selectedGoal.metric.currentValue)}
            {' '}→ {formatPlannerMetric(selectedGoal.metric, selectedGoal.metric.targetValue)}
          </p>
          {milestones.length === 0 ? (
            <p className="goal-planner-empty">
              {selectedGoal.metric.currentValue === null
                ? 'Log this goal to create milestone predictions.'
                : 'Your current result already matches the target.'}
            </p>
          ) : (
            <ol className="goal-planner-milestones">
              {milestones.map((milestone) => (
                <li className={`goal-planner-milestone goal-planner-milestone--${milestone.status}`} key={milestone.id}>
                  <span className="goal-planner-milestone-marker" aria-hidden="true">
                    {milestone.status === 'reached' ? '✓' : milestone.status === 'next' ? '→' : '·'}
                  </span>
                  <strong>{formatPlannerMetric(selectedGoal.metric, milestone.value)}</strong>
                  <span>{milestone.status === 'reached'
                    ? 'Complete'
                    : milestone.projectedDate ? formatGoalDate(milestone.projectedDate) : 'Date unavailable'}</span>
                  <small>{milestone.status === 'reached' ? 'Reached — nice work!' : milestone.status === 'next' ? 'Next milestone' : 'Upcoming'}</small>
                </li>
              ))}
            </ol>
          )}
        </article>

        <article className="goal-planner-card">
          <p className="dashboard-label">COACHING STRATEGY</p>
          <h2>Choose a planning style</h2>
          <div className="goal-planner-strategies" role="group" aria-label="Projection strategy">
            {(['conservative', 'balanced', 'aggressive'] as const).map((option) => (
              <button
                aria-pressed={strategy === option}
                className={strategy === option ? 'is-selected' : ''}
                key={option}
                onClick={() => setStrategy(option)}
                type="button"
              >
                <strong>{option[0].toUpperCase() + option.slice(1)}</strong>
                <small>{option === 'conservative'
                  ? 'More time, higher model confidence'
                  : option === 'balanced'
                    ? 'Use the likely projection'
                    : 'Shorter time, more demanding pace'}</small>
              </button>
            ))}
          </div>
          <div className="goal-planner-strategy-result" aria-live="polite">
            <span>Scenario date <strong>{selectedStrategyDate ? formatGoalDate(selectedStrategyDate) : 'Unavailable'}</strong></span>
            <span>Model confidence <strong>{selectedStrategyConfidence === null ? 'Unavailable' : `${selectedStrategyConfidence}%`}</strong></span>
          </div>
          <p className="goal-planner-disclaimer">Scenario only. Selecting a style does not modify your saved goal or target date.</p>
        </article>
      </section>

      <section className="goal-planner-card goal-planner-review" aria-labelledby="monthly-review-title">
        <p className="dashboard-label">ROLLING CHECK-IN</p>
        <h2 id="monthly-review-title">Monthly goal review</h2>
        <p className="goal-planner-period">{review.periodDescription}</p>
        <div className="goal-planner-review-grid">
          <p>Progress since prior period <strong>{review.progressChange}</strong></p>
          <p>Confidence change <strong>{review.confidenceChange}</strong></p>
          <p>Timeline change <strong>{review.timelineChange}</strong></p>
        </div>
        <div className="goal-planner-review-recommendations">
          <h3>Recommendation changes</h3>
          <ul>
            {review.recommendationChanges.map((change) => <li key={change}>{change}</li>)}
          </ul>
        </div>
        <p className="goal-planner-disclaimer">
          Reviews are generated from saved training and goal data when you open this page; they are not archived snapshots.
        </p>
      </section>

      <div className="dashboard-actions goal-planner-footer">
        <Link className="button button--secondary" to="/dashboard">Back to dashboard</Link>
        {selectedGoal.category === 'strength' && (
          <Link className="button button--secondary" to={`/exercises/${encodeURIComponent(selectedGoal.id)}`}>
            Edit this goal
          </Link>
        )}
        <Link className="button button--secondary" to="/coaching-transparency">Why coaching?</Link>
      </div>
    </main>
  )
}
