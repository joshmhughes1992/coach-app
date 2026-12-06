import type {
  BodyweightGoalProjection,
  BodyweightGoalSafety,
  BodyweightMeasurement,
  GoalProjectionRange,
  ProjectionFactor,
  StrengthGoalProjection,
} from '../types/Analytics'
import type { TrackedLiftGoal } from '../types/Exercise'
import type { TrainingExperience } from '../types/Goals'
import type { Profile } from '../types/Profile'
import type { WorkoutSession } from '../types/Workout'
import { getSessionGoalResults } from './liftProgress'
import { getStrengthBenchmarkAssessment } from './strengthBenchmarks'
import { canUseBodyweightFeatures, isYouthAthlete } from './age'
import { convertWeight } from './weightConversion'
import { isISODate, localDateString } from './goalDates'

const DAY_IN_MS = 24 * 60 * 60 * 1000
const DAYS_PER_MONTH = 30.4375

function dayTimestamp(date: string) {
  if (!isISODate(date)) return null
  const [year, month, day] = date.split('-').map(Number)
  return Date.UTC(year, month - 1, day)
}

function dateAfterDays(date: string, days: number) {
  const timestamp = dayTimestamp(date)
  if (timestamp === null) return null
  return new Date(timestamp + Math.ceil(days) * DAY_IN_MS).toISOString().slice(0, 10)
}

function rateInWindow(
  samples: Array<{ date: string; value: number }>,
  today: string,
  windowDays: number,
) {
  const todayTimestamp = dayTimestamp(today)
  if (todayTimestamp === null) return null
  const inWindow = samples.filter((sample) => {
    const timestamp = dayTimestamp(sample.date)
    return timestamp !== null &&
      timestamp >= todayTimestamp - windowDays * DAY_IN_MS &&
      timestamp <= todayTimestamp
  })
  if (inWindow.length < 2) return null

  const first = inWindow[0]
  const last = inWindow[inWindow.length - 1]
  const firstTimestamp = dayTimestamp(first.date)
  const lastTimestamp = dayTimestamp(last.date)
  if (firstTimestamp === null || lastTimestamp === null || firstTimestamp === lastTimestamp) return null
  return (last.value - first.value) / ((lastTimestamp - firstTimestamp) / DAY_IN_MS) * DAYS_PER_MONTH
}

function getReadiness(sessions: ReturnType<typeof getSessionGoalResults>): StrengthGoalProjection['readiness'] {
  const latest = sessions.slice(0, 2)
  if (latest.length === 0) return 'unknown'
  if (latest.some((session) => session.effort === 'red')) return 'caution'
  if (latest.length === 2 && latest.every((session) => session.effort === 'green')) return 'ready'
  return 'steady'
}

function confidenceLabel(confidence: number): GoalProjectionRange['confidenceLabel'] {
  if (confidence >= 90) return 'Very Likely'
  if (confidence >= 75) return 'Likely'
  if (confidence >= 50) return 'Challenging'
  if (confidence >= 25) return 'Aggressive'
  return 'Very Unlikely'
}

export function getGoalDateConfidence(
  targetDate: string | undefined,
  bestCaseDate: string | null,
  likelyDate: string | null,
  conservativeDate: string | null,
): Pick<GoalProjectionRange, 'confidencePercent' | 'confidenceLabel'> {
  if (!targetDate) return { confidencePercent: null, confidenceLabel: 'No target date' }
  const target = dayTimestamp(targetDate)
  const best = bestCaseDate ? dayTimestamp(bestCaseDate) : null
  const likely = likelyDate ? dayTimestamp(likelyDate) : null
  const conservative = conservativeDate ? dayTimestamp(conservativeDate) : null
  if (
    target === null ||
    best === null ||
    likely === null ||
    conservative === null
  ) {
    return { confidencePercent: null, confidenceLabel: 'Unavailable' }
  }

  // Interpolate confidence across the projected range and taper dates outside it.
  let score: number
  if (target < best) {
    const monthsEarly = (best - target) / DAY_IN_MS / DAYS_PER_MONTH
    score = 50 - monthsEarly * 17.5
  } else if (target <= likely) {
    const range = Math.max(likely - best, 1)
    score = 50 + ((target - best) / range) * 40
  } else if (target <= conservative) {
    const range = Math.max(conservative - likely, 1)
    score = 90 + ((target - likely) / range) * 8
  } else {
    const monthsLate = (target - conservative) / DAY_IN_MS / DAYS_PER_MONTH
    score = 98 + Math.min(monthsLate * 0.25, 1)
  }

  const confidencePercent = Math.round(Math.max(0, Math.min(100, score)))
  return {
    confidencePercent,
    confidenceLabel: confidenceLabel(confidencePercent),
  }
}

function modelMonthlyRate(
  experience: TrainingExperience,
  goalType: TrackedLiftGoal['goalType'],
  currentValue: number,
) {
  // Experience rates are starting estimates; measured progression increasingly replaces them.
  if (goalType === 'reps') {
    return experience === 'beginner' ? 1.5 : experience === 'advanced' ? 0.4 : 0.8
  }
  const monthlyPercentage = experience === 'beginner'
    ? goalType === 'oneRepMax' ? 0.04 : 0.03
    : experience === 'advanced'
      ? goalType === 'oneRepMax' ? 0.01 : 0.0075
      : goalType === 'oneRepMax' ? 0.02 : 0.015
  return Math.max(currentValue, 0) * monthlyPercentage
}

function dateAtRate(today: string, remainingValue: number, ratePerMonth: number) {
  if (remainingValue <= 0) return today
  if (!Number.isFinite(ratePerMonth) || ratePerMonth <= 0) return null
  return dateAfterDays(today, remainingValue / ratePerMonth * DAYS_PER_MONTH)
}

export function getProjectionDatesFromRates(
  today: string,
  remainingValue: number,
  rates: {
    best: number | null
    likely: number | null
    conservative: number | null
  },
) {
  return {
    bestCaseDate: rates.best === null ? null : dateAtRate(today, remainingValue, rates.best),
    likelyDate: rates.likely === null ? null : dateAtRate(today, remainingValue, rates.likely),
    conservativeDate: rates.conservative === null
      ? null
      : dateAtRate(today, remainingValue, rates.conservative),
  }
}

function projectionInsight(
  confidencePercent: number | null,
  hasTargetDate: boolean,
  hasProjection: boolean,
  benchmarkProfileApplied: boolean,
) {
  if (!hasProjection) return 'Log more training to build a useful goal projection.'
  if (!hasTargetDate) return 'Choose a goal date to compare it with your projected achievement range.'
  if (confidencePercent === null) return 'Your selected date could not be compared with the current projection.'
  if (confidencePercent >= 90) {
    return benchmarkProfileApplied
      ? 'Your target date falls within the expected range based on your training history, experience, and optional benchmark comparison.'
      : 'Your target date falls within the expected achievement range based on your training history and experience.'
  }
  if (confidencePercent >= 75) {
    return 'Your goal appears achievable if your current training consistency is maintained.'
  }
  return benchmarkProfileApplied
    ? 'Your target date requires faster progress than your recent training history, experience, and benchmark comparison suggest.'
    : 'Your target date requires faster progress than your recent training history and experience suggest.'
}

function getCurrentBodyweightKg(
  sessions: WorkoutSession[],
  profile: Profile,
  today: string,
) {
  if (!canUseBodyweightFeatures(profile) || !profile.trackBodyweight) return null
  const latestMeasurement = [...sessions]
    .filter((session) => (
      session.date <= today &&
      session.bodyweight !== undefined &&
      Number.isFinite(Number(session.bodyweight)) &&
      Number(session.bodyweight) > 0
    ))
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))[0]
  const weight = latestMeasurement
    ? convertWeight(Number(latestMeasurement.bodyweight), latestMeasurement.weightUnit, 'kg')
    : convertWeight(Number(profile.currentBodyweight), profile.weightUnit, 'kg')
  return Number.isFinite(weight) && weight > 0 ? weight : null
}

export function getStrengthGoalProjection(
  sessions: Parameters<typeof getSessionGoalResults>[0],
  profile: Profile,
  lift: TrackedLiftGoal,
  today = new Date(),
): StrengthGoalProjection {
  const todayKey = localDateString(today)
  const goalSessions = getSessionGoalResults(sessions, lift, profile.weightUnit)
  const historicalGoalSessions = goalSessions.filter((session) => session.date <= todayKey)
  const currentValue = historicalGoalSessions.find((session) => session.value !== null)?.value ?? null
  const currentBodyweightKg = getCurrentBodyweightKg(sessions, profile, todayKey)
  const estimatedOneRepMax = currentValue === null
    ? null
    : lift.goalType === 'oneRepMax'
      ? currentValue
      : lift.goalType === 'workingWeight' && lift.targetReps !== undefined
        ? currentValue * (1 + lift.targetReps / 30)
        : null
  const estimatedOneRepMaxKg = estimatedOneRepMax === null
    ? null
    : convertWeight(estimatedOneRepMax, profile.weightUnit, 'kg')
  const useBenchmarkProfile = canUseBodyweightFeatures(profile) &&
    profile.privacySettings.useBenchmarkProfileForProjections &&
    profile.privacySettings.storeBenchmarkProfile
  const benchmark = canUseBodyweightFeatures(profile) &&
    estimatedOneRepMaxKg !== null && currentBodyweightKg !== null
    ? getStrengthBenchmarkAssessment(
      lift.name,
      estimatedOneRepMaxKg,
      currentBodyweightKg,
      profile.benchmarkProfile,
      useBenchmarkProfile,
      profile,
    )
    : null
  const benchmarkRateFactor = benchmark?.profileApplied ? benchmark.rateFactor : 1
  const samplesByDate = new Map<string, number>()

  for (const session of historicalGoalSessions) {
    if (session.value === null || !isISODate(session.date)) continue
    const existing = samplesByDate.get(session.date)
    if (existing === undefined || session.value > existing) {
      samplesByDate.set(session.date, session.value)
    }
  }

  const goalHistoryEntries = lift.history.filter((entry) => (
    entry.goalType === lift.goalType &&
    entry.targetReps === lift.targetReps &&
    isISODate(entry.achievedDate) &&
    entry.achievedDate <= todayKey
  ))
  for (const entry of goalHistoryEntries) {
    const existing = samplesByDate.get(entry.achievedDate)
    if (existing === undefined || entry.targetValue > existing) {
      samplesByDate.set(entry.achievedDate, entry.targetValue)
    }
  }

  const samples = [...samplesByDate.entries()]
    .map(([date, value]) => ({ date, value }))
    .sort((a, b) => a.date.localeCompare(b.date))
  const rates = {
    days30: rateInWindow(samples, todayKey, 30),
    days60: rateInWindow(samples, todayKey, 60),
    days90: rateInWindow(samples, todayKey, 90),
  }
  const weightedRates = [
    { rate: rates.days30, weight: 0.5 },
    { rate: rates.days60, weight: 0.3 },
    { rate: rates.days90, weight: 0.2 },
  ].filter((entry): entry is { rate: number; weight: number } => entry.rate !== null)
  const currentRatePerMonth = weightedRates.length > 0
    ? weightedRates.reduce((total, entry) => total + entry.rate * entry.weight, 0) /
      weightedRates.reduce((total, entry) => total + entry.weight, 0)
    : null
  const remainingValue = currentValue === null ? null : Math.max(lift.targetValue - currentValue, 0)
  const ninetyDayTimestamp = (dayTimestamp(todayKey) ?? 0) - 90 * DAY_IN_MS
  const sessionsIn90Days = historicalGoalSessions.filter((session) => {
    const timestamp = dayTimestamp(session.date)
    return timestamp !== null && timestamp >= ninetyDayTimestamp
  }).length
  const historySpanDays = samples.length > 1
    ? ((dayTimestamp(samples[samples.length - 1].date) ?? 0) -
      (dayTimestamp(samples[0].date) ?? 0)) / DAY_IN_MS
    : 0
  // Weight distinct observations more when they cover a longer training period.
  const historicalDataWeight = Math.min(
    isYouthAthlete(profile) ? 0.95 : 0.85,
    Math.max(0, (samples.length - 1) / 5) * Math.min(1, historySpanDays / 60),
  )
  const experience = profile.trainingExperience ?? 'intermediate'
  const experienceRate = currentValue === null
    ? null
    : modelMonthlyRate(experience, lift.goalType, currentValue) *
      benchmarkRateFactor
  const observedRate = Math.max(currentRatePerMonth ?? 0, 0)
  const goalSizeRatio = currentValue && remainingValue !== null
    ? remainingValue / Math.max(Math.abs(currentValue), 1)
    : 0
  const goalSizeFactor = Math.max(0.7, 1 - Math.max(0, goalSizeRatio - 0.15) * 0.25)
  const consistencyFactor = sessionsIn90Days >= 8 ? 1.05 : sessionsIn90Days >= 4 ? 1 : 0.9
  const readiness = getReadiness(historicalGoalSessions)
  const readinessFactor = readiness === 'ready'
    ? 1.05
    : readiness === 'caution'
      ? 0.85
      : readiness === 'unknown'
        ? 0.9
        : 1
  const projectionSpread = experience === 'advanced'
    ? historicalDataWeight >= 0.6
      ? { best: 1.3, conservative: 0.65 }
      : { best: 1.5, conservative: 0.55 }
    : experience === 'beginner'
      ? historicalDataWeight >= 0.6
        ? { best: 1.2, conservative: 0.75 }
        : { best: 1.3, conservative: 0.7 }
      : historicalDataWeight >= 0.6
        ? { best: 1.25, conservative: 0.7 }
        : { best: 1.35, conservative: 0.65 }
  const likelyRatePerMonth = experienceRate === null
    ? null
    : (
      experienceRate * (1 - historicalDataWeight) +
      observedRate * historicalDataWeight
    ) * consistencyFactor * readinessFactor * goalSizeFactor
  const bestRate = likelyRatePerMonth === null
    ? null
    : likelyRatePerMonth * projectionSpread.best
  const conservativeRate = likelyRatePerMonth === null
    ? null
    : likelyRatePerMonth * projectionSpread.conservative
  const bestCaseDate = remainingValue === null || bestRate === null
    ? null
    : dateAtRate(todayKey, remainingValue, bestRate)
  const likelyDate = remainingValue === null || likelyRatePerMonth === null
    ? null
    : dateAtRate(todayKey, remainingValue, likelyRatePerMonth)
  const conservativeDate = remainingValue === null || conservativeRate === null
    ? null
    : dateAtRate(todayKey, remainingValue, conservativeRate)
  const completionDate = likelyDate
  const confidence = getGoalDateConfidence(
    lift.targetDate,
    bestCaseDate,
    likelyDate,
    conservativeDate,
  )
  const targetTimestamp = lift.targetDate ? dayTimestamp(lift.targetDate) : null
  const todayTimestamp = dayTimestamp(todayKey)
  const requiredRatePerMonth = lift.targetDate && remainingValue !== null
    ? remainingValue <= 0
      ? 0
      : targetTimestamp !== null && todayTimestamp !== null && targetTimestamp > todayTimestamp
        ? remainingValue / ((targetTimestamp - todayTimestamp) / DAY_IN_MS) * DAYS_PER_MONTH
        : null
    : null
  const daysAheadOfSchedule = completionDate && targetTimestamp !== null
    ? (targetTimestamp - (dayTimestamp(completionDate) ?? 0)) /
      DAY_IN_MS
    : null
  const likelyTimestamp = completionDate ? dayTimestamp(completionDate) : null
  const monthsRemaining = likelyTimestamp === null || todayTimestamp === null
    ? null
    : Math.ceil(Math.max(0, likelyTimestamp - todayTimestamp) / DAY_IN_MS / DAYS_PER_MONTH)
  const hasProjection = bestCaseDate !== null && likelyDate !== null && conservativeDate !== null
  const factorsUsed: ProjectionFactor[] = [
    'Training Experience',
    ...(historicalDataWeight > 0 ? ['Historical Progression' as const] : []),
    ...(goalHistoryEntries.length > 0 ? ['Goal History' as const] : []),
    'Training Consistency',
    'Effort-based Projection Factor',
    ...(lift.targetDate ? ['Goal Timeline' as const] : []),
    ...(benchmark ? ['Bodyweight Ratio' as const] : []),
    ...(benchmark?.profileApplied ? ['Benchmark Comparison' as const] : []),
  ]

  return {
    bestCaseDate,
    likelyDate,
    conservativeDate,
    projectedCompletionDate: completionDate,
    ...confidence,
    ...(lift.targetDate ? { targetDate: lift.targetDate } : {}),
    rates,
    currentRatePerMonth,
    likelyRatePerMonth,
    bestRatePerMonth: bestRate,
    conservativeRatePerMonth: conservativeRate,
    requiredRatePerMonth,
    consistencyFactor,
    readinessFactor,
    goalSizeFactor,
    benchmarkRateFactor,
    monthsRemaining,
    daysAheadOfSchedule,
    readiness,
    experienceLevel: experience,
    historicalDataWeight,
    sessionsIn90Days,
    goalHistoryEntriesUsed: goalHistoryEntries.length,
    benchmarkLevel: benchmark?.level ?? null,
    benchmarkRatio: benchmark?.ratio ?? null,
    benchmarkStandard: benchmark?.standard ?? null,
    benchmarkProfileApplied: benchmark?.profileApplied ?? false,
    factorsUsed,
    insight: projectionInsight(
      confidence.confidencePercent,
      Boolean(lift.targetDate),
      hasProjection,
      benchmark?.profileApplied ?? false,
    ),
  }
}

function safetyMessage(
  direction: BodyweightGoalSafety['direction'],
  level: BodyweightGoalSafety['level'],
  weeklyChangeKg: number,
  minimumSafeRateKg: number,
) {
  if (level === 'high') {
    return direction === 'loss'
      ? 'Your target rate exceeds commonly recommended weight loss rates. Consider extending your timeline.'
      : 'Your target rate exceeds commonly recommended weight gain rates. Consider extending your timeline.'
  }
  if (level === 'moderate') {
    return direction === 'loss'
      ? 'Your target rate is aggressive and may be harder to sustain.'
      : 'Your target rate may result in increased body fat gain.'
  }
  if (weeklyChangeKg > 0 && weeklyChangeKg < minimumSafeRateKg) {
    return 'Your target rate is gradual and may take longer than commonly recommended ranges.'
  }
  return direction === 'loss'
    ? 'Your target rate falls within commonly recommended weight loss ranges.'
    : 'Your target rate falls within commonly recommended weight gain ranges.'
}

export function getBodyweightGoalSafety(
  profile: Profile,
  measurements: BodyweightMeasurement[],
  today = new Date(),
): BodyweightGoalSafety | null {
  if (!canUseBodyweightFeatures(profile)) return null
  const targetWeight = Number(profile.targetBodyweight)
  const validTarget = Number.isFinite(targetWeight) && targetWeight > 0
  const latestMeasurement = [...measurements]
    .filter((measurement) => measurement.date <= localDateString(today))
    .sort((a, b) => b.date.localeCompare(a.date))[0]
  const recordedWeight = latestMeasurement
    ? convertWeight(latestMeasurement.weight, latestMeasurement.weightUnit, profile.weightUnit)
    : Number(profile.currentBodyweight)
  const validCurrent = Number.isFinite(recordedWeight) && recordedWeight > 0
  const currentWeight = validCurrent ? recordedWeight : null
  const targetDate = profile.bodyweightTargetDate || undefined

  if (!currentWeight || !validTarget) {
    return {
      currentWeight,
      targetWeight: validTarget ? targetWeight : null,
      weeklyChangeRequired: null,
      weeklyChangeRequiredKg: null,
      direction: 'maintain',
      level: 'unavailable',
      message: 'Enter valid current and target bodyweights to review goal safety.',
      ...(targetDate ? { targetDate } : {}),
    }
  }

  const configuredCurrent = Number(profile.currentBodyweight)
  const goalDirection = validTarget && Number.isFinite(configuredCurrent) && configuredCurrent > 0
    ? targetWeight < configuredCurrent
      ? 'loss'
      : targetWeight > configuredCurrent
        ? 'gain'
        : 'maintain'
    : targetWeight < currentWeight
      ? 'loss'
      : targetWeight > currentWeight
        ? 'gain'
        : 'maintain'
  const remaining = goalDirection === 'loss'
    ? Math.max(currentWeight - targetWeight, 0)
    : goalDirection === 'gain'
      ? Math.max(targetWeight - currentWeight, 0)
      : 0
  const todayKey = localDateString(today)
  const todayTimestamp = dayTimestamp(todayKey)
  const targetTimestamp = targetDate ? dayTimestamp(targetDate) : null
  const daysRemaining = todayTimestamp !== null && targetTimestamp !== null
    ? Math.round((targetTimestamp - todayTimestamp) / DAY_IN_MS)
    : null
  const weeklyChangeRequired = remaining === 0
    ? 0
    : daysRemaining !== null && daysRemaining > 0
      ? remaining / daysRemaining * 7
      : null
  const weeklyChangeKg = weeklyChangeRequired === null
    ? null
    : convertWeight(weeklyChangeRequired, profile.weightUnit, 'kg')

  if (!targetDate) {
    return {
      currentWeight,
      targetWeight,
      weeklyChangeRequired,
      weeklyChangeRequiredKg: weeklyChangeKg,
      direction: remaining === 0 ? 'maintain' : goalDirection,
      level: 'unavailable',
      message: 'Set a target date to estimate your weekly bodyweight rate.',
    }
  }

  if (remaining === 0) {
    return {
      currentWeight,
      targetWeight,
      weeklyChangeRequired: 0,
      weeklyChangeRequiredKg: 0,
      direction: 'maintain',
      level: 'safe',
      message: 'Your latest check-in has reached or passed this bodyweight target.',
      targetDate,
    }
  }

  if (weeklyChangeRequired === null || weeklyChangeKg === null) {
    return {
      currentWeight,
      targetWeight,
      weeklyChangeRequired: null,
      weeklyChangeRequiredKg: null,
      direction: goalDirection,
      level: 'unavailable',
      message: daysRemaining === 0
        ? 'This target date is today. Choose a later date to estimate the required rate.'
        : 'This target date has passed. Choose a future date to review the required rate.',
      targetDate,
    }
  }

  const lossGoal = goalDirection === 'loss'
  const maximumSafeRateKg = lossGoal ? 1 : 0.5
  const minimumSafeRateKg = lossGoal ? 0.25 : 0.1
  const moderateRateKg = lossGoal ? 1.25 : 0.75
  const level: BodyweightGoalSafety['level'] = weeklyChangeKg > moderateRateKg
    ? 'high'
    : weeklyChangeKg > maximumSafeRateKg
      ? 'moderate'
      : 'safe'
  const suggestedDays = weeklyChangeKg > maximumSafeRateKg
    ? convertWeight(Math.abs(targetWeight - currentWeight), profile.weightUnit, 'kg') /
      maximumSafeRateKg * 7
    : null
  const suggestedTargetDate = suggestedDays === null
    ? undefined
    : dateAfterDays(todayKey, suggestedDays) ?? undefined

  return {
    currentWeight,
    targetWeight,
    weeklyChangeRequired,
    weeklyChangeRequiredKg: weeklyChangeKg,
    direction: goalDirection,
    level,
    message: safetyMessage(goalDirection, level, weeklyChangeKg, minimumSafeRateKg),
    targetDate,
    ...(suggestedTargetDate ? { suggestedTargetDate } : {}),
  }
}

export function getBodyweightGoalProjection(
  profile: Profile,
  measurements: BodyweightMeasurement[],
  today = new Date(),
): BodyweightGoalProjection | null {
  if (!canUseBodyweightFeatures(profile)) return null
  const safety = getBodyweightGoalSafety(profile, measurements, today)
  if (!safety) return null
  const todayKey = localDateString(today)
  const targetDate = safety.targetDate
  const remainingKg = safety.currentWeight !== null && safety.targetWeight !== null
    ? convertWeight(
      Math.abs(safety.targetWeight - safety.currentWeight),
      profile.weightUnit,
      'kg',
    )
    : null
  const hasWeights = remainingKg !== null
  const direction = safety.direction
  const safeRates = direction === 'loss'
    ? { best: 1, likely: 0.5, conservative: 0.25 }
    : { best: 0.5, likely: 0.3, conservative: 0.1 }
  const projectAtRate = (rate: number) => {
    if (remainingKg === null) return null
    return remainingKg <= 0 ? todayKey : dateAfterDays(todayKey, remainingKg / rate * 7)
  }
  const bestCaseDate = projectAtRate(safeRates.best)
  const likelyDate = projectAtRate(safeRates.likely)
  const conservativeDate = projectAtRate(safeRates.conservative)
  const confidence = getGoalDateConfidence(
    targetDate,
    bestCaseDate,
    likelyDate,
    conservativeDate,
  )
  const maximumRecommendedRate = direction === 'loss' ? 1 : 0.5
  const exceedsRecommendedRate = (
    safety.weeklyChangeRequiredKg !== null &&
    direction !== 'maintain' &&
    safety.weeklyChangeRequiredKg > maximumRecommendedRate
  )
  const hasProjection = bestCaseDate !== null && likelyDate !== null && conservativeDate !== null
  const insight = !hasWeights
    ? 'Enter valid current and target bodyweights to build a safe-rate projection.'
    : !targetDate
      ? 'Choose a goal date to compare it with a projection based on commonly recommended rates.'
      : exceedsRecommendedRate
        ? 'Your weight-change timeline may require a rate faster than commonly recommended. Consider a later target date.'
        : confidence.confidencePercent !== null && confidence.confidencePercent >= 90
          ? 'Your target date falls within the expected achievement range based on commonly recommended rates.'
          : confidence.confidencePercent !== null && confidence.confidencePercent >= 75
            ? 'Your goal appears achievable if your current nutrition and activity consistency are maintained.'
            : 'Your selected date may require faster progress than the projected safe rates.'

  return {
    bestCaseDate,
    likelyDate,
    conservativeDate,
    projectedCompletionDate: likelyDate,
    ...confidence,
    ...(targetDate ? { targetDate } : {}),
    currentWeight: safety.currentWeight,
    targetWeight: safety.targetWeight,
    weeklyChangeRequired: safety.weeklyChangeRequired,
    weeklyChangeRequiredKg: safety.weeklyChangeRequiredKg,
    direction,
    safetyLevel: safety.level,
    safetyMessage: safety.message,
    suggestedTargetDate: exceedsRecommendedRate
      ? likelyDate
      : safety.suggestedTargetDate ?? null,
    exceedsRecommendedRate,
    insight: hasProjection ? insight : 'Enter a goal and target date to view a projection.',
  }
}
