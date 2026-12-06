import { useState } from 'react'
import type { ReactNode } from 'react'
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
import { getSessionGoalResults, getTrackedLiftProgress } from '../lib/liftProgress'
import {
  getBodyweightMeasurements,
  getCoachRecommendations,
} from '../lib/recommendations'
import { readBodyweightLog } from '../lib/bodyweightStorage'
import { readOnboardingData } from '../lib/onboardingStorage'
import { formatGoalDate, localDateString } from '../lib/goalDates'
import { formatGoalValue } from '../lib/goalFormatting'
import { readWorkoutHistory, sortWorkoutSessions } from '../lib/workoutStorage'
import { canUseBodyweightFeatures, isYouthAthlete } from '../lib/age'
import type {
  BodyweightGoalProjection,
  BodyweightMeasurement,
  CoachRecommendation,
  StrengthGoalProjection,
} from '../types/Analytics'
import type { TrackedLiftGoal } from '../types/Exercise'
import type { TrainingExperience } from '../types/Goals'
import type { Profile } from '../types/Profile'
import type { WorkoutSession } from '../types/Workout'

const MAX_TIMELINE_DAYS = 1095

type InitialState = {
  profile: Profile | null
  workouts: WorkoutSession[]
  bodyweightLog: BodyweightMeasurement[]
  error: string
}

type FactorCardProps = {
  title: string
  value: string
  impact: 'Low' | 'Moderate' | 'High'
  barValue: number
  barLabel?: string
  children: ReactNode
}

type ScenarioState = {
  targetDateOffset: number
  simulatedBodyweightTarget: number
  simulatedPace: number | null
  simulatedExperience: TrainingExperience | null
  simulatedGoalTarget: number | null
  excludeGoalHistory: boolean
  simulateConsistency: boolean
  simulateRecovery: boolean
  simulateNeutralBenchmark: boolean
}

function FactorCard({
  title,
  value,
  impact,
  barValue,
  barLabel = 'model input scale',
  children,
}: FactorCardProps) {
  const clampedValue = Math.max(0, Math.min(barValue, 100))
  return (
    <details className="transparency-factor">
      <summary>
        <span className="transparency-factor-heading">
          <strong>{title}</strong>
          <small>{value}</small>
        </span>
        <span className={`transparency-impact transparency-impact--${impact.toLowerCase()}`}>
          {impact} impact
        </span>
        <span
          className="transparency-factor-track"
          role="progressbar"
          aria-label={`${title} ${barLabel}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(clampedValue)}
          aria-valuetext={`${Math.round(clampedValue)} percent ${barLabel}`}
        >
          <span style={{ width: `${clampedValue}%` }} />
        </span>
      </summary>
      <div className="transparency-factor-detail">{children}</div>
    </details>
  )
}

function addDays(date: string, days: number) {
  const [year, month, day] = date.split('-').map(Number)
  const result = new Date(year, month - 1, day)
  result.setDate(result.getDate() + days)
  return localDateString(result)
}

function dayDifference(from: string, to: string) {
  const fromDate = new Date(`${from}T00:00:00`)
  const toDate = new Date(`${to}T00:00:00`)
  return Math.round((toDate.getTime() - fromDate.getTime()) / (24 * 60 * 60 * 1000))
}

function formatProjectionDate(date: string | null) {
  return date ? formatGoalDate(date) : 'Unavailable'
}

function formatConfidence(percent: number | null, label: string) {
  return percent === null ? label : `${percent}% (${label})`
}

function formatRate(value: number | null, lift: TrackedLiftGoal, unit: Profile['weightUnit']) {
  if (value === null) return 'Not enough data'
  const rate = Number(Math.abs(value).toFixed(2)).toString()
  const sign = value > 0 ? '+' : value < 0 ? '−' : ''
  return `${sign}${rate} ${lift.goalType === 'reps' ? 'reps' : unit}/month`
}

function readinessName(readiness: StrengthGoalProjection['readiness']) {
  if (readiness === 'ready') return 'Green effort pattern'
  if (readiness === 'caution') return 'Red effort pattern'
  if (readiness === 'steady') return 'Mixed effort pattern'
  return 'Not enough effort history'
}

function reliability(sessionCount: number, singularLabel: string, pluralLabel: string) {
  const dataLabel = sessionCount === 1 ? singularLabel : pluralLabel
  if (sessionCount >= 60) {
    return { level: 'High', reason: `${sessionCount} ${dataLabel} recorded.` }
  }
  if (sessionCount >= 20) {
    return { level: 'Moderate', reason: `${sessionCount} ${dataLabel} recorded; more history can improve the estimate.` }
  }
  return {
    level: 'Low',
    reason: sessionCount === 0
      ? `No ${pluralLabel} recorded. Add training data to improve the estimate.`
      : `Only ${sessionCount} ${dataLabel} recorded. More history is needed to improve accuracy.`,
  }
}

function impactFor(percent: number) {
  if (percent >= 60) return 'High' as const
  if (percent >= 25) return 'Moderate' as const
  return 'Low' as const
}

function isTrainingExperience(value: string): value is TrainingExperience {
  return value === 'beginner' || value === 'intermediate' || value === 'advanced'
}

function findRecommendationLift(
  recommendation: CoachRecommendation | undefined,
  profile: Profile,
) {
  if (!recommendation) return undefined
  if (recommendation.id.startsWith('goal-timeline-')) {
    const liftId = recommendation.id.slice('goal-timeline-'.length)
    return profile.lifts.find((lift) => lift.id === liftId)
  }
  const exerciseKey = recommendation.id.replace(/^(progress|maintain)-/, '')
  return profile.lifts.find((lift) => lift.name.trim().toLocaleLowerCase() === exerciseKey)
}

function recommendationReasons(
  recommendation: CoachRecommendation,
  profile: Profile,
  workouts: WorkoutSession[],
  today: Date,
  bodyweightMeasurements: BodyweightMeasurement[],
): string[] {
  const lift = findRecommendationLift(recommendation, profile)
  if (recommendation.kind === 'progress' && lift) {
    const sessions = getSessionGoalResults(workouts, lift, profile.weightUnit)
    const recentThree = sessions.slice(0, 3)
    return [
      `Two consecutive Green ${lift.name} sessions were recorded.`,
      recentThree.every((session) => session.effort !== 'red')
        ? 'No Red efforts appear in the latest three logged sessions.'
        : 'A Red effort was recorded recently; review effort before increasing load.',
      'The progression rule suggests a small load increase after two Green sessions.',
    ]
  }
  if (recommendation.kind === 'maintain' && lift) {
    const latest = getSessionGoalResults(workouts, lift, profile.weightUnit)[0]
    return [
      `The latest ${lift.name} effort was ${latest?.effort ?? 'not recorded'}.`,
      latest?.effort === 'red'
        ? 'Red effort indicates holding load or reducing volume until effort improves.'
        : 'Amber effort keeps the current progression plan in place.',
    ]
  }
  if (recommendation.kind === 'reminder') {
    const latestSession = sortWorkoutSessions(workouts)[0]
    if (!latestSession) return ['No workout sessions have been logged yet.']
    const daysSince = Math.max(0, dayDifference(latestSession.date, localDateString(today)))
    return [
      `The latest logged workout was ${daysSince} day${daysSince === 1 ? '' : 's'} ago.`,
      'The reminder appears after seven days without a logged workout.',
    ]
  }
  if (recommendation.kind === 'bodyweight') {
    const projection = getBodyweightGoalProjection(profile, bodyweightMeasurements, today)
    if (!projection) {
      return ['Bodyweight-based coaching is unavailable for this profile.']
    }
    if (recommendation.id === 'bodyweight-stalled') {
      const recentMeasurements = bodyweightMeasurements.filter((measurement) => (
        dayDifference(measurement.date, localDateString(today)) >= 0 &&
        dayDifference(measurement.date, localDateString(today)) <= 14
      ))
      return [
        `${recentMeasurements.length} bodyweight check-in${recentMeasurements.length === 1 ? '' : 's'} were recorded in the recent 14-day window.`,
        'The reminder is triggered when recent check-ins do not move toward the configured target.',
        'Nutrition and recovery data are not collected and are not used to generate this signal.',
      ]
    }
    return [
      `The current target requires ${projection.weeklyChangeRequired === null
        ? 'an unavailable'
        : `${projection.weeklyChangeRequired.toFixed(2)} ${profile.weightUnit}`} per week.`,
      projection.safetyMessage,
      'The suggested timeline is guidance only; the app does not block the goal.',
    ]
  }
  if (recommendation.kind === 'goal' && lift) {
    const projection = getStrengthGoalProjection(workouts, profile, lift, today)
    return [
      `The selected target date has ${formatConfidence(projection.confidencePercent, projection.confidenceLabel)} confidence.`,
      `Current measured pace: ${formatRate(projection.currentRatePerMonth, lift, profile.weightUnit)}; likely modeled pace: ${formatRate(projection.likelyRatePerMonth, lift, profile.weightUnit)}.`,
      projection.insight,
    ]
  }
  return ['The recommendation is based on the training data currently available for this account.']
}

function effortSummary(sessions: ReturnType<typeof getSessionGoalResults>) {
  return sessions.slice(0, 3).map((session) => ({
    date: session.date,
    effort: session.effort,
  }))
}

function scenarioRates(
  projection: StrengthGoalProjection,
  remainingValue: number,
  today: string,
  multiplier: number,
) {
  return getProjectionDatesFromRates(today, remainingValue, {
    best: projection.bestRatePerMonth === null
      ? null
      : projection.bestRatePerMonth * multiplier,
    likely: projection.likelyRatePerMonth === null
      ? null
      : projection.likelyRatePerMonth * multiplier,
    conservative: projection.conservativeRatePerMonth === null
      ? null
      : projection.conservativeRatePerMonth * multiplier,
  })
}

function confidenceAtRateMultiplier(
  projection: StrengthGoalProjection,
  remainingValue: number,
  today: string,
  targetDate: string,
  multiplier: number,
) {
  const dates = scenarioRates(projection, remainingValue, today, multiplier)
  return getGoalDateConfidence(
    targetDate,
    dates.bestCaseDate,
    dates.likelyDate,
    dates.conservativeDate,
  ).confidencePercent
}

export function CoachingTransparencyPage() {
  const { email } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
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
        error: caughtError instanceof Error ? caughtError.message : 'Unable to load coaching data.',
      }
    }
  })
  const profile = initialState.profile
  const workouts = initialState.workouts
  const today = new Date()
  const todayKey = localDateString(today)
  const youthMode = isYouthAthlete(profile)
  const bodyweightFeaturesAvailable = canUseBodyweightFeatures(profile)
  const bodyweightMeasurements = getBodyweightMeasurements(
    workouts,
    profile,
    initialState.bodyweightLog,
  )
  const recommendations = profile
    ? getCoachRecommendations(workouts, profile, today, bodyweightMeasurements)
    : []
  const recommendationId = searchParams.get('recommendationId')
  const selectedRecommendation = recommendations.find((item) => item.id === recommendationId)
  const recommendationLift = profile
    ? findRecommendationLift(selectedRecommendation, profile)
    : undefined
  const requestedLiftId = searchParams.get('exerciseId') ?? recommendationLift?.id
  const selectedLift = profile?.lifts.find((lift) => lift.id === requestedLiftId) ??
    profile?.lifts[0]
  const bodyweightQuery = searchParams.get('goal') === 'bodyweight' ||
    Boolean(recommendationId?.startsWith('bodyweight-'))
  const bodyweightSelected = Boolean(
    bodyweightFeaturesAvailable &&
    profile?.trackBodyweight &&
    (bodyweightQuery || (!requestedLiftId && !profile.lifts.length)),
  )
  const activeLift = bodyweightSelected ? undefined : selectedLift
  const liftProjection = profile && activeLift
    ? getStrengthGoalProjection(workouts, profile, activeLift, today)
    : null
  const liftProgress = profile && activeLift
    ? getTrackedLiftProgress(workouts, profile).find((item) => item.id === activeLift.id)
    : undefined
  const bodyweightProjection = profile && canUseBodyweightFeatures(profile) && profile.trackBodyweight
    ? getBodyweightGoalProjection(profile, bodyweightMeasurements, today)
    : null
  const selectedSessions = profile && activeLift
    ? getSessionGoalResults(workouts, activeLift, profile.weightUnit)
    : []
  const recentEfforts = effortSummary(selectedSessions)
  const relevantBodyweightMeasurements = bodyweightMeasurements.filter((measurement) => (
    measurement.date <= todayKey
  ))
  const relevantHistoryCount = bodyweightSelected
    ? relevantBodyweightMeasurements.length
    : selectedSessions.length
  const relevantSessionsIn90Days = bodyweightSelected
    ? relevantBodyweightMeasurements.filter((measurement) => (
      dayDifference(measurement.date, todayKey) >= 0 &&
      dayDifference(measurement.date, todayKey) <= 90
    )).length
    : liftProjection?.sessionsIn90Days ?? 0
  const recentHistoryLabel = bodyweightSelected
    ? relevantSessionsIn90Days === 1 ? 'bodyweight check-in' : 'bodyweight check-ins'
    : relevantSessionsIn90Days === 1 ? 'lift session' : 'lift sessions'
  const reliabilityStatus = reliability(
    relevantHistoryCount,
    bodyweightSelected ? 'bodyweight check-in' : 'lift session',
    bodyweightSelected ? 'bodyweight check-ins' : 'lift sessions',
  )
  const timelineReferenceDates = [
    activeLift?.targetDate,
    liftProjection?.conservativeDate,
    ...(bodyweightFeaturesAvailable ? [profile?.bodyweightTargetDate] : []),
    ...(bodyweightFeaturesAvailable ? [bodyweightProjection?.conservativeDate] : []),
  ].filter((date): date is string => Boolean(date))
  const latestTimelineReference = timelineReferenceDates.sort().at(-1)
  const maxTimelineDays = Math.max(
    MAX_TIMELINE_DAYS,
    latestTimelineReference
      ? dayDifference(todayKey, latestTimelineReference) + 112
      : MAX_TIMELINE_DAYS,
  )
  const scenarioKey = bodyweightSelected ? 'bodyweight' : activeLift?.id ?? 'overview'
  const defaultScenarioDate = bodyweightSelected
    ? profile?.bodyweightTargetDate || bodyweightProjection?.likelyDate
    : activeLift?.targetDate || liftProjection?.likelyDate
  const defaultScenario: ScenarioState = {
    targetDateOffset: Math.max(
      0,
      Math.min(
        maxTimelineDays,
        dayDifference(todayKey, defaultScenarioDate || addDays(todayKey, 180)),
      ),
    ),
    simulatedBodyweightTarget: bodyweightFeaturesAvailable
      ? Number(profile?.targetBodyweight) || 1
      : 1,
    simulatedPace: null,
    simulatedExperience: null,
    simulatedGoalTarget: null,
    excludeGoalHistory: false,
    simulateConsistency: false,
    simulateRecovery: false,
    simulateNeutralBenchmark: false,
  }
  const [scenarioStates, setScenarioStates] = useState<Record<string, ScenarioState>>({})
  const scenario = scenarioStates[scenarioKey] ?? defaultScenario
  const {
    targetDateOffset,
    simulatedBodyweightTarget,
    simulatedPace,
    simulatedExperience,
    simulatedGoalTarget,
    excludeGoalHistory,
    simulateConsistency,
    simulateRecovery,
    simulateNeutralBenchmark,
  } = scenario
  function updateScenario(update: Partial<ScenarioState>) {
    setScenarioStates((previous) => ({
      ...previous,
      [scenarioKey]: { ...scenario, ...update },
    }))
  }

  const scenarioTargetDate = addDays(todayKey, targetDateOffset)
  const bodyweightScenario = profile && canUseBodyweightFeatures(profile) &&
    profile.trackBodyweight && bodyweightProjection
    ? getBodyweightGoalProjection({
      ...profile,
      targetBodyweight: String(simulatedBodyweightTarget),
      bodyweightTargetDate: scenarioTargetDate,
    }, bodyweightMeasurements, today)
    : null
  const selectedConfidence = bodyweightSelected
    ? bodyweightScenario?.confidencePercent ?? null
    : liftProjection
      ? getGoalDateConfidence(
        scenarioTargetDate,
        liftProjection.bestCaseDate,
        liftProjection.likelyDate,
        liftProjection.conservativeDate,
      ).confidencePercent
      : null
  const selectedConfidenceLabel = bodyweightSelected
    ? bodyweightScenario?.confidenceLabel ?? 'Unavailable'
    : liftProjection
      ? getGoalDateConfidence(
        scenarioTargetDate,
        liftProjection.bestCaseDate,
        liftProjection.likelyDate,
        liftProjection.conservativeDate,
      ).confidenceLabel
      : 'Unavailable'

  const scenarioLift = activeLift
    ? {
      ...activeLift,
      targetValue: simulatedGoalTarget ?? activeLift.targetValue,
      history: excludeGoalHistory ? [] : activeLift.history,
    }
    : undefined
  const scenarioProfile = profile
    ? {
      ...profile,
      trainingExperience: simulatedExperience ?? profile.trainingExperience,
      privacySettings: {
        ...profile.privacySettings,
        ...(simulateNeutralBenchmark
          ? { useBenchmarkProfileForProjections: false }
          : {}),
      },
    }
    : null
  const hasProjectionScenario = simulateNeutralBenchmark ||
    simulatedExperience !== null ||
    simulatedGoalTarget !== null ||
    excludeGoalHistory
  const scenarioBasis = profile && scenarioLift && scenarioProfile && hasProjectionScenario
    ? getStrengthGoalProjection(workouts, scenarioProfile, scenarioLift, today)
    : liftProjection
  const baselineLikelyRate = scenarioBasis?.likelyRatePerMonth ?? null
  const paceMultiplier = baselineLikelyRate !== null && baselineLikelyRate > 0 && simulatedPace !== null
    ? simulatedPace / baselineLikelyRate
    : 1
  const consistencyMultiplier = scenarioBasis && simulateConsistency
    ? 1.05 / scenarioBasis.consistencyFactor
    : 1
  const recoveryMultiplier = scenarioBasis && simulateRecovery
    ? 1.05 / scenarioBasis.readinessFactor
    : 1
  const whatIfMultiplier = paceMultiplier * consistencyMultiplier * recoveryMultiplier
  const remainingLiftValue = scenarioLift && liftProgress?.currentValue !== null &&
    liftProgress?.currentValue !== undefined
    ? Math.max(scenarioLift.targetValue - liftProgress.currentValue, 0)
    : 0
  const whatIfDates = scenarioBasis
    ? scenarioRates(scenarioBasis, remainingLiftValue, todayKey, whatIfMultiplier)
    : null
  const whatIfConfidence = scenarioBasis && whatIfDates
    ? getGoalDateConfidence(
      scenarioTargetDate,
      whatIfDates.bestCaseDate,
      whatIfDates.likelyDate,
      whatIfDates.conservativeDate,
    )
    : null
  const baseConfidenceForScenarioDate = liftProjection
    ? getGoalDateConfidence(
      scenarioTargetDate,
      liftProjection.bestCaseDate,
      liftProjection.likelyDate,
      liftProjection.conservativeDate,
    )
    : null
  const baselineConfidencePercent = baseConfidenceForScenarioDate?.confidencePercent ?? null
  const consistencyOpportunity = liftProjection
    ? confidenceAtRateMultiplier(
      liftProjection,
      remainingLiftValue,
      todayKey,
      scenarioTargetDate,
      1.05 / liftProjection.consistencyFactor,
    )
    : null
  const recoveryOpportunity = liftProjection
    ? confidenceAtRateMultiplier(
      liftProjection,
      remainingLiftValue,
      todayKey,
      scenarioTargetDate,
      1.05 / liftProjection.readinessFactor,
    )
    : null
  const extendedTimelineDate = addDays(scenarioTargetDate, 56)
  const extendedTimelineConfidence = liftProjection
    ? confidenceAtRateMultiplier(liftProjection, remainingLiftValue, todayKey, extendedTimelineDate, 1)
    : null
  const improvementOpportunities = liftProjection && baselineConfidencePercent !== null
    ? [
      {
        title: 'Improve training consistency',
        description: 'Preview the model’s highest consistency tier.',
        delta: consistencyOpportunity === null ? null : consistencyOpportunity - baselineConfidencePercent,
      },
      {
        title: 'Support Green effort patterns',
        description: 'Preview the model’s improved effort-based projection factor.',
        delta: recoveryOpportunity === null ? null : recoveryOpportunity - baselineConfidencePercent,
      },
      {
        title: 'Extend the timeline by 8 weeks',
        description: 'Compare confidence with a later goal date.',
        delta: extendedTimelineConfidence === null ? null : extendedTimelineConfidence - baselineConfidencePercent,
      },
    ]
      .filter((opportunity) => opportunity.delta !== null && opportunity.delta > 0)
      .sort((left, right) => (right.delta ?? 0) - (left.delta ?? 0))
      .slice(0, 3)
    : []

  const benchmarkUsed = liftProjection?.benchmarkProfileApplied ?? false
  const benchmarkDisabledReason = bodyweightSelected
    ? 'Bodyweight projections use safe change rates and goal dates, not strength benchmarks.'
    : isYouthAthlete(profile)
      ? 'Age-appropriate projections emphasize personal training history over population strength standards.'
      : !canUseBodyweightFeatures(profile)
        ? 'Age eligibility is not confirmed, so population strength standards are unavailable.'
    : !profile?.privacySettings.useBenchmarkProfileForProjections
      ? 'User disabled benchmark comparisons.'
      : !profile?.privacySettings.storeBenchmarkProfile
        ? 'Benchmark profile storage is disabled.'
        : !profile?.benchmarkProfile ||
            profile.benchmarkProfile === 'nonBinary' ||
            profile.benchmarkProfile === 'preferNotToSay'
          ? 'No demographic benchmark profile is being used; neutral comparisons apply.'
          : 'No supported lift and bodyweight measurement are available for this comparison.'

  if (initialState.error) {
    return (
      <main className="dashboard-page">
        <MemberHeader />
        <section className="dashboard-error" role="alert">
          <h1>We couldn’t load coaching transparency</h1>
          <p>{initialState.error}</p>
          <Link className="button button--primary" to="/dashboard">Back to dashboard</Link>
        </section>
      </main>
    )
  }
  if (!profile?.completed) return <Navigate to="/onboarding" replace />

  function chooseGoal(value: string) {
    if (value === 'bodyweight') {
      setSearchParams({ goal: 'bodyweight' })
      return
    }
    setSearchParams({ exerciseId: value })
  }

  function chooseTimeline(date: string | null) {
    if (!date) return
    updateScenario({
      targetDateOffset: Math.max(0, Math.min(maxTimelineDays, dayDifference(todayKey, date))),
    })
  }

  const currentBodyweight = bodyweightProjection?.currentWeight
  const bodyweightRatioScenarioProjection = profile &&
    canUseBodyweightFeatures(profile) && activeLift && profile.trackBodyweight
    ? getStrengthGoalProjection(
      workouts.map((session) => {
        const scenarioSession = { ...session }
        delete scenarioSession.bodyweight
        return scenarioSession
      }),
      { ...profile, currentBodyweight: String(simulatedBodyweightTarget) },
      activeLift,
      today,
    )
    : null
  const bodyweightRatioScenarioConfidence = bodyweightRatioScenarioProjection
    ? getGoalDateConfidence(
      scenarioTargetDate,
      bodyweightRatioScenarioProjection.bestCaseDate,
      bodyweightRatioScenarioProjection.likelyDate,
      bodyweightRatioScenarioProjection.conservativeDate,
    )
    : null
  return (
    <main className="dashboard-page transparency-page">
      <MemberHeader />
      <section className="workouts-heading transparency-heading">
        <p className="flow-eyebrow">HOW COACHING WORKS</p>
        <h1>Coaching Transparency</h1>
        <p>
          Recommendations use your training history, recent effort trends, goal timelines, and enabled settings.
          No recommendation is guaranteed; guidance is educational coaching support.
        </p>
        {profile.lifts.length > 0 || (bodyweightFeaturesAvailable && profile.trackBodyweight) ? (
          <label className="flow-field transparency-goal-picker">
            <span>Explore a goal</span>
            <select
              value={bodyweightSelected ? 'bodyweight' : activeLift?.id ?? ''}
              onChange={(event) => chooseGoal(event.target.value)}
            >
              {profile.lifts.map((lift) => (
                <option key={lift.id} value={lift.id}>{lift.name}</option>
              ))}
              {bodyweightFeaturesAvailable && profile.trackBodyweight && <option value="bodyweight">Bodyweight</option>}
            </select>
          </label>
        ) : null}
      </section>
      <AgeAppropriateGuidanceNotice age={profile.age} />

      {youthMode && (
        <section className="transparency-section" aria-labelledby="bodyweight-unavailable-heading">
          <p className="dashboard-label">AGE-APPROPRIATE COACHING</p>
          <h2 id="bodyweight-unavailable-heading">Bodyweight-Based Coaching</h2>
          <strong>Not Available</strong>
          <p>
            Profile protections prioritize training performance, consistency, and strength development.
          </p>
        </section>
      )}

      {selectedRecommendation && (
        <section className="transparency-section" aria-labelledby="recommendation-reason-heading">
          <p className="dashboard-label">RECOMMENDATION EXPLANATION</p>
          <h2 id="recommendation-reason-heading">{selectedRecommendation.title}</h2>
          <p className="transparency-lead">{selectedRecommendation.message}</p>
          <h3>Why was this recommendation generated?</h3>
          <ul className="transparency-reason-list">
            {recommendationReasons(
              selectedRecommendation,
              profile,
              workouts,
              today,
              bodyweightMeasurements,
            ).map((reason) => (
              <li key={reason}><span aria-hidden="true">✓</span>{reason}</li>
            ))}
          </ul>
        </section>
      )}

      {bodyweightSelected && bodyweightScenario && (
        <BodyweightTransparency
          profile={profile}
          projection={bodyweightProjection}
          scenario={bodyweightScenario}
          currentWeight={currentBodyweight}
          hasBodyweightCheckIns={bodyweightMeasurements.some((measurement) => measurement.date <= todayKey)}
          targetValue={simulatedBodyweightTarget}
          targetDate={scenarioTargetDate}
          targetDateOffset={targetDateOffset}
          maxTimelineDays={maxTimelineDays}
          setTargetValue={(value) => updateScenario({ simulatedBodyweightTarget: value })}
          setTargetDateOffset={(value) => updateScenario({ targetDateOffset: value })}
        />
      )}

      {!bodyweightSelected && activeLift && liftProjection && liftProgress && (
        <section className="transparency-section" aria-labelledby="goal-confidence-heading">
          <div className="transparency-goal-header">
            <div>
              <p className="dashboard-label">GOAL CONFIDENCE</p>
              <h2 id="goal-confidence-heading">{activeLift.name}</h2>
              <p>
                {liftProgress.currentValue === null
                  ? 'Current value unavailable'
                  : formatGoalValue(activeLift, liftProgress.currentValue, profile.weightUnit)}
                {' / '}
                {formatGoalValue(activeLift, activeLift.targetValue, profile.weightUnit)}
              </p>
            </div>
            <div className="transparency-confidence-card">
              <span>Saved Goal Confidence</span>
              <strong>{formatConfidence(liftProjection.confidencePercent, liftProjection.confidenceLabel)}</strong>
              <small>
                Preview: {formatConfidence(selectedConfidence, selectedConfidenceLabel)}
              </small>
            </div>
          </div>

          <div className="transparency-projection-grid">
            <p>Goal date <strong>{formatProjectionDate(activeLift.targetDate ?? null)}</strong></p>
            <p>Best case <strong>{formatProjectionDate(liftProjection.bestCaseDate)}</strong></p>
            <p>Likely <strong>{formatProjectionDate(liftProjection.likelyDate)}</strong></p>
            <p>Conservative <strong>{formatProjectionDate(liftProjection.conservativeDate)}</strong></p>
            <p>Recent pace <strong>{formatRate(liftProjection.currentRatePerMonth, activeLift, profile.weightUnit)}</strong></p>
            <p>Likely model pace <strong>{formatRate(liftProjection.likelyRatePerMonth, activeLift, profile.weightUnit)}</strong></p>
          </div>
          <p className="transparency-explanation">
            {liftProjection.insight}
            {liftProjection.currentRatePerMonth !== null &&
              ` Recent progression has averaged ${formatRate(liftProjection.currentRatePerMonth, activeLift, profile.weightUnit)}.`}
          </p>
          <p className="transparency-model-note">
            Factor bars show the model inputs and relative influence; they are not additive confidence points.
          </p>

          <h3>Contributing factors</h3>
          <div className="transparency-factor-list">
            <FactorCard
              title="Historical Progression"
              value={`${Math.round(liftProjection.historicalDataWeight * 100)}% of pace model`}
              impact={impactFor(liftProjection.historicalDataWeight * 100)}
              barValue={liftProjection.historicalDataWeight * 100}
            >
              <p>
                Observed training progression contributes {Math.round(liftProjection.historicalDataWeight * 100)}%
                {' '}of the modeled pace. The remainder uses the experience estimate.
              </p>
              <p>Recent measured pace: {formatRate(liftProjection.currentRatePerMonth, activeLift, profile.weightUnit)}.</p>
              {liftProjection.goalHistoryEntriesUsed > 0 && (
                <p>{liftProjection.goalHistoryEntriesUsed} achieved goal{liftProjection.goalHistoryEntriesUsed === 1 ? '' : 's'} also contribute historical samples.</p>
              )}
              <label className="transparency-range-field">
                <span>Test monthly progression pace</span>
                <input
                  type="range"
                  min={0}
                  max={Math.max(1, (liftProjection.likelyRatePerMonth ?? 1) * 2)}
                  step={0.05}
                  value={simulatedPace ?? liftProjection.likelyRatePerMonth ?? 0}
                  onChange={(event) => updateScenario({ simulatedPace: Number(event.target.value) })}
                  aria-label="Simulated monthly progression pace"
                  disabled={liftProjection.likelyRatePerMonth === null}
                />
                <small>
                  {simulatedPace === null
                    ? `Current model pace: ${formatRate(liftProjection.likelyRatePerMonth, activeLift, profile.weightUnit)}`
                    : `Scenario pace: ${formatRate(simulatedPace, activeLift, profile.weightUnit)}`}
                </small>
              </label>
            </FactorCard>
            <FactorCard
              title="Training Experience"
              value={`${liftProjection.experienceLevel} · ${Math.round((1 - liftProjection.historicalDataWeight) * 100)}% of pace model`}
              impact={impactFor((1 - liftProjection.historicalDataWeight) * 100)}
              barValue={(1 - liftProjection.historicalDataWeight) * 100}
            >
              <p>
                The {liftProjection.experienceLevel} experience estimate supplies the portion of the pace model
                not covered by observed progression. More historical data shifts more weight to your own training.
              </p>
              <label className="transparency-range-field">
                <span>Preview experience level</span>
                <select
                  value={simulatedExperience ?? 'current'}
                  onChange={(event) => {
                    const value = event.currentTarget.value
                    updateScenario({
                      simulatedExperience: isTrainingExperience(value) ? value : null,
                    })
                  }}
                  aria-label="Preview training experience level"
                >
                  <option value="current">Current ({liftProjection.experienceLevel})</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </label>
            </FactorCard>
            <FactorCard
              title="Workout Consistency"
              value={`${liftProjection.sessionsIn90Days} lift sessions · ×${liftProjection.consistencyFactor.toFixed(2)}`}
              impact={impactFor(Math.abs(1.05 - liftProjection.consistencyFactor) / 0.15 * 100)}
              barValue={(liftProjection.consistencyFactor / 1.05) * 100}
            >
              <p>
                {liftProjection.sessionsIn90Days} sessions for this lift were logged in the last 90 days.
                {' '}The model currently applies a ×{liftProjection.consistencyFactor.toFixed(2)} pace factor.
              </p>
              <label className="transparency-simulator-toggle">
                <input
                  type="checkbox"
                  checked={simulateConsistency}
                  onChange={(event) => updateScenario({ simulateConsistency: event.target.checked })}
                />
                <span>What if consistency reached the model’s highest tier?</span>
              </label>
            </FactorCard>
            <FactorCard
              title="Effort-based Projection Factor"
              value={`${readinessName(liftProjection.readiness)} · ×${liftProjection.readinessFactor.toFixed(2)}`}
              impact={impactFor(Math.abs(1.05 - liftProjection.readinessFactor) / 0.2 * 100)}
              barValue={(liftProjection.readinessFactor / 1.05) * 100}
            >
              <p>
                This projection factor uses recent Green, Amber, and Red workout effort ratings only.
                {' '}Coach App does not collect a dedicated readiness check-in and does not measure recovery,
                sleep, soreness, energy, stress, injury risk, or medical readiness.
              </p>
              <ul className="transparency-effort-list">
                {recentEfforts.length === 0
                  ? <li>No effort check-ins recorded.</li>
                  : recentEfforts.map((item) => (
                    <li key={`${item.date}-${item.effort}`}>
                      {formatGoalDate(item.date)}: {item.effort}
                    </li>
                  ))}
              </ul>
              <label className="transparency-simulator-toggle">
                <input
                  type="checkbox"
                  checked={simulateRecovery}
                  onChange={(event) => updateScenario({ simulateRecovery: event.target.checked })}
                />
                <span>What if recent effort patterns were all Green?</span>
              </label>
            </FactorCard>
            <FactorCard
              title="Timeline Realism"
              value={formatConfidence(liftProjection.confidencePercent, liftProjection.confidenceLabel)}
              barLabel="confidence"
              impact={impactFor(
                liftProjection.confidencePercent === null
                  ? 0
                  : 100 - liftProjection.confidencePercent,
              )}
              barValue={liftProjection.confidencePercent ?? 0}
            >
              <p>
                Confidence reflects where the selected date falls between the best-case, likely, and conservative
                projection dates. It is an estimate, not a probability guarantee.
              </p>
              <p>
                Saved-goal confidence is {formatConfidence(liftProjection.confidencePercent, liftProjection.confidenceLabel)}.
                {' '}The current preview for {formatGoalDate(scenarioTargetDate)} is{' '}
                {formatConfidence(selectedConfidence, selectedConfidenceLabel)}.
              </p>
            </FactorCard>
            <FactorCard
              title="Goal Size"
              value={`×${liftProjection.goalSizeFactor.toFixed(2)} pace adjustment`}
              impact={impactFor(Math.abs(1 - liftProjection.goalSizeFactor) * 300)}
              barValue={(liftProjection.goalSizeFactor / 1) * 100}
            >
              <p>
                The model scales pace for the size of the remaining gap. Current adjustment:
                {' '}×{liftProjection.goalSizeFactor.toFixed(2)}.
              </p>
              <label className="transparency-range-field">
                <span>
                  Preview target:{' '}
                  <strong>
                    {formatGoalValue(
                      activeLift,
                      simulatedGoalTarget ?? activeLift.targetValue,
                      profile.weightUnit,
                    )}
                  </strong>
                </span>
                <input
                  type="range"
                  min={activeLift.goalType === 'reps'
                    ? Math.max(1, Math.floor(activeLift.targetValue * 0.5))
                    : Math.max(0, activeLift.targetValue * 0.5)}
                  max={Math.max(
                    activeLift.targetValue * 1.5,
                    (liftProgress.currentValue ?? 0) + 1,
                  )}
                  step={activeLift.goalType === 'reps' ? 1 : 0.5}
                  value={simulatedGoalTarget ?? activeLift.targetValue}
                  onChange={(event) => updateScenario({
                    simulatedGoalTarget: Number(event.target.value),
                  })}
                  aria-label="Preview goal target value"
                />
              </label>
            </FactorCard>
            {liftProjection.benchmarkRatio !== null && (
              <FactorCard
                title="Target Bodyweight Ratio"
                value={bodyweightRatioScenarioProjection?.benchmarkRatio === null ||
                  bodyweightRatioScenarioProjection?.benchmarkRatio === undefined
                  ? `${liftProjection.benchmarkRatio.toFixed(2)}× bodyweight`
                  : `${bodyweightRatioScenarioProjection.benchmarkRatio.toFixed(2)}× at target`}
                barLabel="ratio scaled to 2 times bodyweight"
                impact={liftProjection.benchmarkProfileApplied ? 'Moderate' : 'Low'}
                barValue={Math.min(100, liftProjection.benchmarkRatio / 2 * 100)}
              >
                <p>
                  Current estimated 1RM is compared with bodyweight using broad in-app standards for supported lifts.
                  The bar is scaled to a 2.0× ratio and is not a confidence-point contribution.
                </p>
                {profile.trackBodyweight && bodyweightRatioScenarioProjection && (
                  <>
                    <label className="transparency-range-field">
                      <span>
                        Preview ratio at bodyweight: <strong>{simulatedBodyweightTarget.toFixed(1)} {profile.weightUnit}</strong>
                      </span>
                      <input
                        type="range"
                        min={Math.max(
                          0.1,
                          Math.min(Number(profile.currentBodyweight), simulatedBodyweightTarget) - 10,
                        )}
                        max={Math.max(Number(profile.currentBodyweight), simulatedBodyweightTarget) + 10}
                        step="0.1"
                        value={simulatedBodyweightTarget}
                        onChange={(event) => updateScenario({
                          simulatedBodyweightTarget: Number(event.target.value),
                        })}
                        aria-label="Preview bodyweight ratio"
                      />
                    </label>
                    <p>
                      At this weight, the model estimates a{' '}
                      {bodyweightRatioScenarioProjection.benchmarkRatio?.toFixed(2) ?? '—'}× bodyweight ratio
                      {' '}and{' '}
                      {formatConfidence(
                        bodyweightRatioScenarioConfidence?.confidencePercent ?? null,
                        bodyweightRatioScenarioConfidence?.confidenceLabel ?? 'Unavailable',
                      )} confidence.
                    </p>
                  </>
                )}
              </FactorCard>
            )}
            {liftProjection.benchmarkLevel && (
              <FactorCard
                title="Benchmark Standards"
                value={liftProjection.benchmarkProfileApplied
                  ? `${liftProjection.benchmarkLevel} · ×${liftProjection.benchmarkRateFactor.toFixed(2)} pace`
                  : `${liftProjection.benchmarkLevel} · neutral`}
                barLabel="relative pace adjustment"
                impact="Low"
                barValue={liftProjection.benchmarkProfileApplied
                  ? Math.min(100, Math.abs(1 - liftProjection.benchmarkRateFactor) * 1000)
                  : 0}
              >
                {liftProjection.benchmarkProfileApplied ? (
                  <>
                    <p>
                      {profile.benchmarkProfile === 'male' ? 'Male' : 'Female'} profile data selected the corresponding
                      {' '}bodyweight-ratio comparison. It adjusts the experience-based part of the pace estimate;
                      observed progression still receives its own historical weighting.
                    </p>
                    <details className="benchmark-learn-more">
                      <summary>Learn More</summary>
                      <p>
                        Benchmark comparisons use the optional profile information you have provided to compare your goals against commonly used strength standards. These are broad coaching estimates, not formal assessments.
                      </p>
                    </details>
                    <label className="transparency-simulator-toggle">
                      <input
                        type="checkbox"
                        checked={simulateNeutralBenchmark}
                        onChange={(event) => updateScenario({ simulateNeutralBenchmark: event.target.checked })}
                      />
                      <span>What if this used neutral comparisons?</span>
                    </label>
                  </>
                ) : (
                  <p>
                    Personalized benchmark data is not used. This level uses neutral bodyweight-ratio bands only.
                  </p>
                )}
              </FactorCard>
            )}
            <FactorCard
              title="Goal History"
              value={`${liftProjection.goalHistoryEntriesUsed} achieved target${liftProjection.goalHistoryEntriesUsed === 1 ? '' : 's'}`}
              impact={liftProjection.goalHistoryEntriesUsed > 0 ? 'Moderate' : 'Low'}
              barValue={Math.min(100, liftProjection.goalHistoryEntriesUsed * 20)}
            >
              <p>
                Prior achieved goals of the same type provide historical milestones for the progression estimate.
              </p>
              <label className="transparency-simulator-toggle">
                <input
                  type="checkbox"
                  checked={excludeGoalHistory}
                  disabled={liftProjection.goalHistoryEntriesUsed === 0}
                  onChange={(event) => updateScenario({ excludeGoalHistory: event.target.checked })}
                />
                <span>What if prior achieved goals were not available?</span>
              </label>
            </FactorCard>
          </div>

          <section className="transparency-simulator" aria-labelledby="timeline-simulator-heading">
            <p className="dashboard-label">WHAT-IF SIMULATOR</p>
            <h3 id="timeline-simulator-heading">What would improve this timeline?</h3>
            <label className="transparency-range-field">
              <span>Preview goal date: <strong>{formatGoalDate(scenarioTargetDate)}</strong></span>
              <input
                type="range"
                min={0}
                max={maxTimelineDays}
                step={7}
                value={targetDateOffset}
                onChange={(event) => updateScenario({ targetDateOffset: Number(event.target.value) })}
                aria-label="Preview goal date"
              />
            </label>
            <p>
              Preview confidence: <strong>{formatConfidence(selectedConfidence, selectedConfidenceLabel)}</strong>
              {' '}· Projection status: <strong>{selectedConfidenceLabel}</strong>
            </p>
            <div className="transparency-simulator-row">
              <p className="transparency-simulator-result">
                What-if confidence:
                <strong>
                  {formatConfidence(whatIfConfidence?.confidencePercent ?? null, whatIfConfidence?.confidenceLabel ?? 'Unavailable')}
                </strong>
                {whatIfConfidence !== null &&
                  whatIfConfidence.confidencePercent !== null &&
                  baseConfidenceForScenarioDate !== null &&
                  baseConfidenceForScenarioDate.confidencePercent !== null &&
                  ` (${whatIfConfidence.confidencePercent - baseConfidenceForScenarioDate.confidencePercent >= 0 ? '+' : ''}${whatIfConfidence.confidencePercent - baseConfidenceForScenarioDate.confidencePercent} points)`}
              </p>
              <p className="transparency-preview-note">
                This result combines the selected pace, experience, target-size, consistency, effort evidence, history, and benchmark scenarios.
              </p>
            </div>
            <p className="transparency-preview-note">Scenario changes are previews only; your saved goal and privacy settings are not changed.</p>
            <div className="transparency-scenario-plans">
              {[
                { label: 'Aggressive plan', date: liftProjection.bestCaseDate },
                { label: 'Likely plan', date: liftProjection.likelyDate },
                { label: 'Conservative plan', date: liftProjection.conservativeDate },
              ].map((plan) => {
                const confidence = getGoalDateConfidence(
                  plan.date ?? undefined,
                  liftProjection.bestCaseDate,
                  liftProjection.likelyDate,
                  liftProjection.conservativeDate,
                )
                return (
                  <button
                    className="transparency-plan"
                    key={plan.label}
                    type="button"
                    disabled={!plan.date}
                    onClick={() => chooseTimeline(plan.date)}
                  >
                    <span>{plan.label}</span>
                    <strong>{formatProjectionDate(plan.date)}</strong>
                    <small>{formatConfidence(confidence.confidencePercent, confidence.confidenceLabel)}</small>
                  </button>
                )
              })}
            </div>
            {improvementOpportunities.length > 0 ? (
              <div className="transparency-opportunities">
                <h3>Biggest opportunities</h3>
                {improvementOpportunities.map((opportunity, index) => (
                  <article className="transparency-opportunity" key={opportunity.title}>
                    <span>{index + 1}</span>
                    <div>
                      <strong>{opportunity.title}</strong>
                      <p>{opportunity.description}</p>
                      <small>
                        Preview impact: {(opportunity.delta ?? 0) >= 0 ? '+' : ''}
                        {opportunity.delta ?? 0} confidence points
                      </small>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="transparency-preview-note">
                No tested factor currently improves confidence for this selected date.
              </p>
            )}
          </section>

        </section>
      )}

      <section className="transparency-section" aria-labelledby="reliability-heading">
        <p className="dashboard-label">PREDICTION RELIABILITY</p>
        <h2 id="reliability-heading">{reliabilityStatus.level}</h2>
        <p>{reliabilityStatus.reason}</p>
        <p>
          {relevantSessionsIn90Days} {recentHistoryLabel}
          {relevantSessionsIn90Days === 1 ? ' was' : ' were'} recorded in the last 90 days.
        </p>
      </section>

      <section className="transparency-section" aria-labelledby="effort-factor-heading">
        <p className="dashboard-label">EFFORT EVIDENCE</p>
        <h2 id="effort-factor-heading">Effort-based projection factor</h2>
        <p className="transparency-readiness-status">
          {liftProjection ? readinessName(liftProjection.readiness) : 'Effort evidence unavailable'}
        </p>
        <p>
          This factor uses recorded workout effort ratings only. Coach App does not collect a dedicated
          readiness check-in and does not measure recovery, sleep, soreness, energy, stress, injury risk,
          or medical readiness.
        </p>
      </section>

      <section className="transparency-section" aria-labelledby="signals-heading">
        <p className="dashboard-label">CURRENT AUDIT TRAIL</p>
        <h2 id="signals-heading">Recent Coaching Signals</h2>
        <ul className="transparency-reason-list">
          {liftProjection && liftProgress && liftProgress.currentValue !== null && (
            <li>
              <span aria-hidden="true">+</span>
              {recentEfforts.length >= 2 && recentEfforts.slice(0, 2).every((item) => item.effort === 'green')
                ? `Two Green ${activeLift?.name ?? ''} sessions recorded.`
                : `${readinessName(liftProjection.readiness)} based on recent effort history.`}
            </li>
          )}
          {liftProjection?.currentRatePerMonth !== null && liftProjection?.currentRatePerMonth !== undefined && (
            <li><span aria-hidden="true">+</span>Recent progression: {formatRate(liftProjection.currentRatePerMonth, activeLift!, profile?.weightUnit ?? 'kg')}.</li>
          )}
          {profile?.trackBodyweight && bodyweightProjection?.exceedsRecommendedRate && (
            <li><span aria-hidden="true">!</span>Bodyweight timeline exceeds the recommended rate threshold.</li>
          )}
          {relevantSessionsIn90Days > 0 && (
            <li><span aria-hidden="true">+</span>{relevantSessionsIn90Days} {recentHistoryLabel} in the last 90 days.</li>
          )}
          {recentEfforts.length === 0 && relevantSessionsIn90Days === 0 && (
            <li><span aria-hidden="true">–</span>No recent coaching signals are available yet.</li>
          )}
          <li><span aria-hidden="true">–</span>No sleep, energy, or stress scores are recorded.</li>
        </ul>
        <p className="transparency-preview-note">
          Signals are derived from current records; this local app does not yet retain a separate historical audit log.
        </p>
      </section>

      <section className="transparency-section" aria-labelledby="data-sources-heading">
        <p className="dashboard-label">DATA SOURCES</p>
        <h2 id="data-sources-heading">Data Used</h2>
        <ul className="transparency-data-list">
          <li className={relevantHistoryCount ? 'is-used' : ''}>
            <span>{relevantHistoryCount ? '✓' : '–'}</span>Workout History
          </li>
          <li className={liftProgress && liftProgress.currentValue !== null ? 'is-used' : ''}>
            <span>{liftProgress && liftProgress.currentValue !== null ? '✓' : '–'}</span>Goal Progress
          </li>
          <li className={activeLift && selectedSessions.length ? 'is-used' : ''}>
            <span>{activeLift && selectedSessions.length ? '✓' : '–'}</span>Effort-based Projection Factor
          </li>
          <li className={activeLift && liftProjection ? 'is-used' : ''}>
            <span>{activeLift && liftProjection ? '✓' : '–'}</span>Training Consistency
          </li>
          {bodyweightFeaturesAvailable && (
            <li className={profile.trackBodyweight ? 'is-used' : ''}>
              <span>{profile.trackBodyweight ? '✓' : '–'}</span>Bodyweight Targets
            </li>
          )}
          <li className={benchmarkUsed ? 'is-used' : ''}>
            <span>{benchmarkUsed ? '✓' : '–'}</span>Personalized Benchmark Standards
          </li>
          <li className={activeLift && profile.trainingExperience ? 'is-used' : ''}>
            <span>{activeLift && profile.trainingExperience ? '✓' : '–'}</span>Training Experience
          </li>
        </ul>
        <h3>Not Used</h3>
        <ul className="transparency-reason-list transparency-not-used">
          {!benchmarkUsed && (
            <li><span aria-hidden="true">×</span>Benchmark Profile — {benchmarkDisabledReason}</li>
          )}
          {!bodyweightFeaturesAvailable && (
            <li>
              <span aria-hidden="true">×</span>
              Bodyweight-Based Coaching{' '}
              <strong>{youthMode ? 'Not Available' : 'Disabled'}</strong> —{' '}
              {youthMode
                ? 'Profile protections prioritize training performance, consistency, and strength development.'
                : 'This profile has elected to use a performance-focused coaching experience.'}
            </li>
          )}
          <li><span aria-hidden="true">×</span>Sleep, energy, stress, and soreness — not collected.</li>
          <li><span aria-hidden="true">×</span>Nutrition and activity tracking — not collected.</li>
          <li><span aria-hidden="true">×</span>Exact date of birth — not displayed or used as a direct coaching metric.</li>
        </ul>
        <p className="transparency-privacy">
          <strong>Your Privacy</strong>
          <span>The coaching system only uses data sources that you have enabled.</span>
          <Link className="outline-action" to="/settings/privacy">Manage Privacy Settings</Link>
        </p>
        <div className="transparency-optional-data">
          <h3>Optional data status</h3>
          <p>
            Benchmark profile:{' '}
            <strong>
              {profile.benchmarkProfile
                ? profile.benchmarkProfile === 'nonBinary'
                  ? 'Non-binary'
                  : profile.benchmarkProfile === 'preferNotToSay'
                    ? 'Prefer not to say'
                    : profile.benchmarkProfile === 'male'
                      ? 'Male'
                      : 'Female'
                : 'Not provided'}
            </strong>
            {' '}· Stored: <strong>{profile.privacySettings.storeBenchmarkProfile ? 'Yes' : 'No'}</strong>
            {' '}· Used for projections: <strong>{benchmarkUsed ? 'Yes' : 'No'}</strong>
          </p>
          {bodyweightFeaturesAvailable && (
            <p>
              Bodyweight goal tracking: <strong>{profile.trackBodyweight ? 'Enabled' : 'Disabled'}</strong>
              {profile.trackBodyweight &&
                ` · Saved profile target ${profile.targetBodyweight} ${profile.weightUnit}`}
            </p>
          )}
        </div>
      </section>

      <section className="transparency-disclaimer" aria-label="Coaching disclaimer">
        <h2>⚠ Coaching Guidance Only</h2>
        <p>
          Confidence scores, projections, timelines, classifications, and recommendations are estimates based on
          available training data. They are educational coaching tools and should not be interpreted as medical,
          nutritional, or professional training advice. Individual results will vary.
        </p>
      </section>
    </main>
  )
}

type BodyweightTransparencyProps = {
  profile: Profile
  projection: BodyweightGoalProjection | null
  scenario: BodyweightGoalProjection
  currentWeight: number | null | undefined
  hasBodyweightCheckIns: boolean
  targetValue: number
  targetDate: string
  targetDateOffset: number
  maxTimelineDays: number
  setTargetValue: (value: number) => void
  setTargetDateOffset: (value: number) => void
}

function BodyweightTransparency({
  profile,
  projection,
  scenario,
  currentWeight,
  hasBodyweightCheckIns,
  targetValue,
  targetDate,
  targetDateOffset,
  maxTimelineDays,
  setTargetValue,
  setTargetDateOffset,
}: BodyweightTransparencyProps) {
  const configuredCurrent = Number(profile.currentBodyweight)
  const current = currentWeight ?? (
    Number.isFinite(configuredCurrent) && configuredCurrent > 0
      ? configuredCurrent
      : targetValue
  )
  const lower = Math.max(0.1, Math.min(current, targetValue) - 10)
  const upper = Math.max(current, targetValue) + 10
  const remaining = currentWeight !== null && currentWeight !== undefined
    ? Math.abs(currentWeight - targetValue)
    : null

  return (
    <section className="transparency-section" aria-labelledby="bodyweight-transparency-heading">
      <p className="dashboard-label">BODYWEIGHT GOAL SAFETY</p>
      <h2 id="bodyweight-transparency-heading">Bodyweight Goal</h2>
      <div className="transparency-projection-grid">
        <p>Current <strong>{currentWeight === null || currentWeight === undefined ? '—' : `${currentWeight} ${profile.weightUnit}`}</strong></p>
        <p>Goal <strong>{targetValue} {profile.weightUnit}</strong></p>
        <p>Remaining <strong>{remaining === null ? '—' : `${remaining.toFixed(1)} ${profile.weightUnit}`}</strong></p>
        <p>Required change <strong>{scenario.weeklyChangeRequired === null ? 'Not available' : `${scenario.weeklyChangeRequired.toFixed(2)} ${profile.weightUnit}/week`}</strong></p>
        <p>Preview date <strong>{formatGoalDate(targetDate)}</strong></p>
        <p>Saved goal date <strong>{projection?.targetDate ? formatGoalDate(projection.targetDate) : 'Not set'}</strong></p>
        <p>Safety status <strong>{scenario.safetyLevel.charAt(0).toUpperCase() + scenario.safetyLevel.slice(1)}</strong></p>
      </div>
      <p className="transparency-explanation">{scenario.insight} {scenario.safetyMessage}</p>
      <div className="transparency-projection-grid">
        <p>Best case <strong>{formatProjectionDate(scenario.bestCaseDate)}</strong></p>
        <p>Likely <strong>{formatProjectionDate(scenario.likelyDate)}</strong></p>
        <p>Conservative <strong>{formatProjectionDate(scenario.conservativeDate)}</strong></p>
        <p>Preview confidence <strong>{formatConfidence(scenario.confidencePercent, scenario.confidenceLabel)}</strong></p>
      </div>
      <p className="transparency-model-note">
        Projection factors show the safe-rate and selected-date inputs used by the model; they are not additive confidence points.
      </p>
      <div className="transparency-factor-list">
        <FactorCard
          title="Required Weekly Change"
          value={scenario.weeklyChangeRequired === null
            ? 'Unavailable'
            : `${scenario.weeklyChangeRequired.toFixed(2)} ${profile.weightUnit}/week`}
          barLabel="relative to upper recommended rate"
          impact={scenario.safetyLevel === 'high'
            ? 'High'
            : scenario.safetyLevel === 'moderate'
              ? 'Moderate'
              : 'Low'}
          barValue={Math.min(
            100,
            (scenario.weeklyChangeRequiredKg ?? 0) /
              (scenario.direction === 'loss' ? 1 : 0.5) * 100,
          )}
        >
          <p>{scenario.safetyMessage}</p>
          <p>
            Safe-rate projection ranges use 0.25–1.0 kg/week for weight loss and 0.1–0.5 kg/week for weight gain.
            The app flags rates above those upper limits for review, but never blocks a goal.
          </p>
        </FactorCard>
        <FactorCard
          title="Timeline Realism"
          value={formatConfidence(scenario.confidencePercent, scenario.confidenceLabel)}
          barLabel="confidence"
          impact={impactFor(scenario.confidencePercent === null ? 0 : 100 - scenario.confidencePercent)}
          barValue={scenario.confidencePercent ?? 0}
        >
          <p>
            Confidence compares the selected date with safe-rate best-case, likely, and conservative dates.
            The projected dates assume the same safe weekly change over time.
          </p>
        </FactorCard>
        <FactorCard
          title="Bodyweight Data"
          value={hasBodyweightCheckIns ? 'Workout check-ins available' : 'Profile value only'}
          barLabel="data availability"
          impact="Low"
          barValue={hasBodyweightCheckIns ? 100 : 35}
        >
          <p>
            {hasBodyweightCheckIns
              ? 'The current value uses the latest recorded workout bodyweight check-in.'
              : 'No workout bodyweight check-ins are available; the configured profile bodyweight is used.'}
          </p>
        </FactorCard>
      </div>

      <div className="transparency-simulator">
        <p className="dashboard-label">BODYWEIGHT WHAT-IF</p>
        <h3>Preview a different target</h3>
        <label className="transparency-range-field">
          <span>Target bodyweight: <strong>{targetValue.toFixed(1)} {profile.weightUnit}</strong></span>
          <input
            type="range"
            min={lower}
            max={Math.max(upper, lower + 0.1)}
            step="0.1"
            value={targetValue}
            onChange={(event) => setTargetValue(Number(event.target.value))}
            aria-label="Preview target bodyweight"
          />
        </label>
        <label className="transparency-range-field">
          <span>Preview goal date: <strong>{formatGoalDate(targetDate)}</strong></span>
          <input
            type="range"
            min={0}
            max={maxTimelineDays}
            step={7}
            value={targetDateOffset}
            onChange={(event) => setTargetDateOffset(Number(event.target.value))}
            aria-label="Preview bodyweight goal date"
          />
        </label>
        <p>
          Preview confidence: <strong>{formatConfidence(scenario.confidencePercent, scenario.confidenceLabel)}</strong>
          {' '}· Safe-rate likely date: <strong>{formatProjectionDate(scenario.likelyDate)}</strong>
        </p>
        {scenario.exceedsRecommendedRate && (
          <p className="transparency-warning">
            This preview exceeds commonly recommended rates. Suggested target date:
            {' '}<strong>{formatProjectionDate(scenario.suggestedTargetDate)}</strong>.
          </p>
        )}
        {projection && <p className="transparency-preview-note">Saved goal: {projection.targetWeight ?? '—'} {profile.weightUnit}. This scenario does not change it.</p>}
      </div>
    </section>
  )
}
