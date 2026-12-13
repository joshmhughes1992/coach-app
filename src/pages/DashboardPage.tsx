import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { BodyweightTrendChart } from '../components/BodyweightTrendChart'
import { AgeAppropriateGuidanceNotice } from '../components/AgeAppropriateGuidanceNotice'
import { BodyweightLogTracker } from '../components/BodyweightLogTracker'
import { BodyweightGoalProjectionSummary } from '../components/BodyweightGoalProjectionSummary'
import { CoachRecommendations } from '../components/CoachRecommendations'
import { EffortIndicator } from '../components/EffortIndicator'
import { GoalAchievementCard } from '../components/GoalAchievementCard'
import { MemberHeader } from '../components/MemberHeader'
import { formatGoalDate, isISODate, localDateString } from '../lib/goalDates'
import {
  getBodyweightGoalProjection,
  getBodyweightGoalSafety,
} from '../lib/goalProjections'
import {
  getOnboardingStorageKey,
  readOnboardingData,
  saveOnboardingData,
} from '../lib/onboardingStorage'
import { formatGoalValue, goalTypeLabel } from '../lib/goalFormatting'
import {
  getTrackedLiftProgress,
  replaceTrackedLiftGoal,
  type TrackedLiftGoalUpdate,
} from '../lib/liftProgress'
import { getBodyweightMeasurements, getCoachRecommendations } from '../lib/recommendations'
import {
  getBodyweightStorageKey,
  readBodyweightLog,
  saveBodyweightLog,
} from '../lib/bodyweightStorage'
import {
  formatWorkoutDate,
  getWorkoutStorageKey,
  readWorkoutHistory,
} from '../lib/workoutStorage'
import {
  formatHistoricalDate,
  getHistoricalPerformanceStorageKey,
  readHistoricalPerformances,
} from '../lib/historicalPerformanceStorage'
import { canUseBodyweightFeatures, isYouthAthlete } from '../lib/age'
import type { BodyweightMeasurement } from '../types/Analytics'
import type { Profile } from '../types/Profile'
import type { WorkoutSession } from '../types/Workout'
import type { HistoricalPerformance } from '../types/HistoricalPerformance'

function getWelcomeFirstName(fullName: string) {
  const [firstName] = fullName.trim().split(/\s+/)
  return firstName || null
}

function getRecentCompletedWorkoutCount(workouts: WorkoutSession[], today = new Date()) {
  const todayKey = localDateString(today)
  const startDate = new Date(`${todayKey}T00:00:00Z`)
  startDate.setUTCDate(startDate.getUTCDate() - 29)
  const startKey = startDate.toISOString().slice(0, 10)

  return workouts.filter((workout) => (
    isISODate(workout.date) &&
    workout.date >= startKey &&
    workout.date <= todayKey
  )).length
}

export function DashboardPage() {
  const { email } = useAuth()
  return <DashboardAccountPage key={email ?? 'signed-out'} email={email} />
}

function DashboardAccountPage({ email }: { email: string | null }) {
  const [initialState] = useState(() => {
    if (!email) {
      return {
        profile: null,
        workouts: [] as WorkoutSession[],
        bodyweightLog: [],
        profileError: '',
        workoutError: false,
        bodyweightLogReadError: false,
      }
    }

    let savedProfile: Profile | null
    try {
      savedProfile = readOnboardingData(email)
    } catch (caughtError) {
      return {
        profile: null,
        workouts: [] as WorkoutSession[],
        bodyweightLog: [],
        profileError: caughtError instanceof Error
          ? caughtError.message
          : 'Your saved profile data could not be read.',
        workoutError: false,
        bodyweightLogReadError: false,
      }
    }

    if (!savedProfile) {
      return {
        profile: null,
        workouts: [] as WorkoutSession[],
        bodyweightLog: [],
        profileError: '',
        workoutError: false,
        bodyweightLogReadError: false,
      }
    }

    let workouts: WorkoutSession[] = []
    let workoutError = false
    try {
      workouts = readWorkoutHistory(email)
    } catch {
      workoutError = true
    }

    let bodyweightLog: BodyweightMeasurement[] = []
    let bodyweightLogReadError = false
    if (canUseBodyweightFeatures(savedProfile)) {
      try {
        bodyweightLog = readBodyweightLog(email)
      } catch {
        bodyweightLogReadError = true
        bodyweightLog = []
      }
    }

    let profile = savedProfile
    if (!workoutError) {
      const progress = getTrackedLiftProgress(workouts, savedProfile)
      const lifts = savedProfile.lifts.map((lift, index) => {
        const achievementDate = progress[index]?.achievementDate
        return !lift.completedAt && progress[index]?.isGoalAchieved && achievementDate
          ? { ...lift, completedAt: achievementDate }
          : lift
      })
      if (lifts.some((lift, index) => lift !== savedProfile.lifts[index])) {
        profile = { ...savedProfile, lifts }
        try {
          saveOnboardingData(email, profile)
        } catch {
          // Keep the successfully read profile shell visible if the migration save fails.
        }
      }
    }

    return {
      profile,
      workouts,
      bodyweightLog,
      profileError: '',
      workoutError,
      bodyweightLogReadError,
    }
  })
  const [profile, setProfile] = useState<Profile | null>(initialState.profile)
  const [workouts, setWorkouts] = useState<WorkoutSession[]>(initialState.workouts)
  const [historicalPerformances, setHistoricalPerformances] = useState<HistoricalPerformance[]>(() => {
    if (!email) return []
    try {
      return readHistoricalPerformances(email)
    } catch {
      return []
    }
  })
  const [historicalError, setHistoricalError] = useState(false)
  const [workoutError, setWorkoutError] = useState(initialState.workoutError)
  const [bodyweightLog, setBodyweightLog] = useState<BodyweightMeasurement[]>(initialState.bodyweightLog)
  const [bodyweightLogReadError, setBodyweightLogReadError] = useState(
    initialState.bodyweightLogReadError,
  )
  const [profileError, setProfileError] = useState(initialState.profileError)
  const [bodyweightLogError, setBodyweightLogError] = useState('')
  const [bodyweightLogSuccess, setBodyweightLogSuccess] = useState('')
  const [goalActionError, setGoalActionError] = useState('')

  useEffect(() => {
    if (!email) return
    const accountEmail = email
    const onboardingKey = getOnboardingStorageKey(accountEmail)
    const workoutKey = getWorkoutStorageKey(accountEmail)
    const historicalKey = getHistoricalPerformanceStorageKey(accountEmail)
    const bodyweightKey = getBodyweightStorageKey(accountEmail)

    function handleStorage(event: StorageEvent) {
      if (event.key === historicalKey) {
        try {
          setHistoricalPerformances(readHistoricalPerformances(accountEmail))
          setHistoricalError(false)
        } catch {
          setHistoricalPerformances([])
          setHistoricalError(true)
        }
        return
      }
      if (event.key === workoutKey) {
        try {
          setWorkouts(readWorkoutHistory(accountEmail))
          setWorkoutError(false)
        } catch {
          setWorkoutError(true)
        }
        return
      }

      if (event.key === bodyweightKey) {
        try {
          setBodyweightLog(readBodyweightLog(accountEmail))
          setBodyweightLogReadError(false)
          setBodyweightLogError('')
          setBodyweightLogSuccess('')
        } catch {
          setBodyweightLogReadError(true)
        }
        return
      }

      if (event.key === onboardingKey) {
        try {
          const nextProfile = readOnboardingData(accountEmail)
          setProfile(nextProfile)
          setProfileError('')
          setGoalActionError('')
          if (!nextProfile) {
            setWorkouts([])
            setWorkoutError(false)
            setBodyweightLog([])
            setBodyweightLogReadError(false)
          }
        } catch (caughtError) {
          setProfile(null)
          setProfileError(caughtError instanceof Error
            ? caughtError.message
            : 'Your saved profile data could not be read.')
          setWorkouts([])
          setWorkoutError(false)
          setBodyweightLog([])
          setBodyweightLogReadError(false)
        }
      }
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [email])

  if (profileError) {
    return (
      <main className="flow-page">
        <section className="dashboard-error" role="alert">
          <h1>Training details are unavailable in this browser</h1>
          <p>
            Your account profile is required for the dashboard. Set up your training details again
            before this dashboard can be interpreted safely.
          </p>
          <Link className="button button--primary" to="/onboarding">
            Set up training details again
          </Link>
        </section>
      </main>
    )
  }
  if (!profile) {
    return (
      <main className="flow-page">
        <section className="dashboard-error" role="alert">
          <h1>Training details are unavailable in this browser</h1>
          <p>
            Your account profile is saved, but this browser does not have the additional training details
            needed for the dashboard. Those details are still stored locally and are not part of the profiles table.
          </p>
          <Link className="button button--primary" to="/onboarding">
            Set up training details again
          </Link>
        </section>
      </main>
    )
  }

  const bodyweightFeaturesAvailable = canUseBodyweightFeatures(profile)
  const bodyweightMeasurements = bodyweightLogReadError
    ? []
    : getBodyweightMeasurements(workouts, profile, bodyweightLog)
  const availableRecommendations = getCoachRecommendations(
    workouts,
    profile,
    new Date(),
    bodyweightMeasurements,
  )
  const recommendations = workoutError && bodyweightLogReadError
    ? []
    : workoutError
      ? availableRecommendations.filter((recommendation) => recommendation.kind === 'bodyweight')
      : bodyweightLogReadError
        ? availableRecommendations.filter((recommendation) => recommendation.kind !== 'bodyweight')
        : availableRecommendations
  const bodyweightSafety = bodyweightFeaturesAvailable
    ? bodyweightLogReadError ? null : getBodyweightGoalSafety(profile, bodyweightMeasurements)
    : null
  const bodyweightProjection = bodyweightFeaturesAvailable
    ? bodyweightLogReadError ? null : getBodyweightGoalProjection(profile, bodyweightMeasurements)
    : null
  const calculatedLiftProgress = getTrackedLiftProgress(workouts, profile)
  const liftProgress = workoutError
    ? calculatedLiftProgress.map((lift) => ({
      ...lift,
      currentValue: null,
      isGoalAchieved: false,
    }))
    : calculatedLiftProgress
  const achievedGoals = liftProgress.filter((lift) => lift.isGoalAchieved)
  const recentEffortEntries = workoutError
    ? []
    : workouts
    .flatMap((session) => session.entries.map((entry) => ({ session, entry })))
    .slice(0, 8)
  const youthMode = isYouthAthlete(profile)
  const recentCompletedWorkoutCount = workoutError ? 0 : getRecentCompletedWorkoutCount(workouts)
  const welcomeFirstName = getWelcomeFirstName(profile.fullName)

  function persistProfile(updatedProfile: Profile) {
    if (!email) return
    try {
      saveOnboardingData(email, updatedProfile)
      setProfile(updatedProfile)
      setGoalActionError('')
    } catch {
      setGoalActionError(
        'Your goal update could not be saved. Your previous goal settings are unchanged. Please try again.',
      )
    }
  }

  function saveBodyweightEntry(date: string, weight: number) {
    if (!email || !profile || !bodyweightFeaturesAvailable) return false
    const measurement = {
      date,
      weight,
      weightUnit: profile.weightUnit,
      createdAt: new Date().toISOString(),
    }
    const updatedLog = [
      ...bodyweightLog.filter((entry) => entry.date !== date),
      measurement,
    ]
    try {
      saveBodyweightLog(email, profile, updatedLog)
      setBodyweightLog(updatedLog)
      setBodyweightLogError('')
      setBodyweightLogSuccess('Bodyweight check-in saved.')
      return true
    } catch {
      setBodyweightLogError(
        'Your check-in could not be saved. Your previous bodyweight records are unchanged. Please try again.',
      )
      setBodyweightLogSuccess('')
      return false
    }
  }

  function clearBodyweightLogFeedback() {
    setBodyweightLogError('')
    setBodyweightLogSuccess('')
  }

  function updateGoal(progressIndex: number, update: TrackedLiftGoalUpdate) {
    if (!profile) return
    const progress = liftProgress[progressIndex]
    const lift = profile.lifts.find((candidate) => candidate.id === progress?.id)
    if (!lift || !progress) return
    const updatedLift = replaceTrackedLiftGoal(lift, update, progress.achievementDate)
    persistProfile({
      ...profile,
      lifts: profile.lifts.map((candidate) => (
        candidate.id === lift.id ? updatedLift : candidate
      )),
    })
  }

  function keepGoal(progressIndex: number) {
    if (!profile) return
    const progress = liftProgress[progressIndex]
    const lift = profile.lifts.find((candidate) => candidate.id === progress?.id)
    if (!lift || !progress) return
    persistProfile({
      ...profile,
      lifts: profile.lifts.map((candidate) => (
        candidate.id === lift.id
          ? {
            ...candidate,
            completedAt: candidate.completedAt ?? progress.achievementDate ?? new Date().toISOString(),
            goalPromptDismissed: true,
          }
          : candidate
      )),
    })
  }

  return (
    <main className="dashboard-page">
      <MemberHeader />

      <section className="dashboard-welcome">
        <p className="flow-eyebrow">YOUR TRAINING SPACE</p>
        <h1>{welcomeFirstName ? `Welcome, ${welcomeFirstName}.` : 'Welcome.'}</h1>
        <p>Your training profile is ready.</p>
      </section>
      <AgeAppropriateGuidanceNotice age={profile.age} />

      {achievedGoals.length > 0 && (
        <section className="goal-achievements" aria-label="Completed exercise goals">
          {achievedGoals.map((progress) => {
            const progressIndex = liftProgress.findIndex((lift) => lift.id === progress.id)
            return (
              <GoalAchievementCard
                key={progress.id}
                progress={progress}
                weightUnit={profile.weightUnit}
                onAcceptSuggested={(update) => updateGoal(progressIndex, update)}
                onKeepGoal={() => keepGoal(progressIndex)}
                onCreateCustom={(update) => updateGoal(progressIndex, update)}
              />
            )
          })}
        </section>
      )}

      {goalActionError && <p className="flow-error goal-action-error" role="alert">{goalActionError}</p>}

      <section className="dashboard-next-action" aria-labelledby="dashboard-next-action-heading">
        <div>
          <p className="dashboard-label">NEXT STEP</p>
          <h2 id="dashboard-next-action-heading">Ready to train</h2>
          <p>Record the activity you completed.</p>
        </div>
        <Link
          className="button button--primary"
          to="/workouts"
        >
          Log activity
        </Link>
      </section>

      <section className="dashboard-primary-region" aria-labelledby="dashboard-primary-heading">
        <h2 id="dashboard-primary-heading" className="dashboard-region-heading">Primary summary</h2>
        <div className="dashboard-primary-grid">
          <article className="dashboard-card dashboard-card--lifts" aria-labelledby="strength-goals-heading">
            <p className="dashboard-label">GOALS</p>
            <h2 id="strength-goals-heading" className="strength-goals-heading">Strength goals</h2>
            {liftProgress.length === 0 ? (
              <p className="dashboard-empty">No strength goals tracked yet. Add one when you’re ready.</p>
            ) : (
              <ul className="tracked-lift-goals">
                {liftProgress.map((lift) => {
                  const hasTarget = Number.isFinite(lift.targetValue) && lift.targetValue > 0
                  const percent = lift.currentValue !== null && hasTarget
                    ? lift.currentValue / lift.targetValue * 100
                    : null
                  return (
                    <li className="tracked-lift-goal" key={lift.id}>
                      <div className="tracked-lift-heading">
                        <strong>{lift.name}</strong>
                        {lift.isGoalAchieved && <span className="goal-complete-badge">✓ Goal Complete</span>}
                      </div>
                      <p className="tracked-lift-type">{goalTypeLabel(lift.goalType)}</p>
                      <strong className="tracked-lift-values">
                        {lift.currentValue === null
                          ? '—'
                          : formatGoalValue(lift, lift.currentValue, profile.weightUnit)}
                        {' / '}
                        {formatGoalValue(lift, lift.targetValue, profile.weightUnit)}
                      </strong>
                      <p className="tracked-lift-target-date">
                        {lift.targetDate ? `Target date: ${formatGoalDate(lift.targetDate)}` : 'No target date'}
                      </p>
                      {lift.isGoalAchieved ? (
                        <p className="tracked-lift-hint">Goal complete</p>
                      ) : workoutError ? (
                        <p className="tracked-lift-hint">Current workout progress is unavailable.</p>
                      ) : percent === null ? (
                        <p className="tracked-lift-hint">Log this exercise to see progress toward the goal.</p>
                      ) : (
                        <p className="tracked-lift-hint">{Math.round(percent)}% of target</p>
                      )}
                      <Link className="tracked-lift-detail-link" to={`/exercises/${encodeURIComponent(lift.id)}`}>
                        View goal details
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </article>
          <section
            className="dashboard-card dashboard-card--historical-performance"
            aria-labelledby="historical-performance-heading"
          >
            <h2 id="historical-performance-heading" className="dashboard-card-title">Past performances</h2>
            {historicalError ? (
              <p className="dashboard-empty" role="alert">Historical performance data is unavailable.</p>
            ) : historicalPerformances.length > 0 ? (
              <>
                <ul className="recent-training-list" aria-label="Recent past performances">
                  {historicalPerformances.slice(0, 3).map((performance) => (
                    <li key={performance.id}>
                      <time>
                        {formatHistoricalDate(performance.date)}
                      </time>
                      <strong>{performance.name}</strong>
                      <span>{performance.confidence}</span>
                    </li>
                  ))}
                </ul>
                <Link className="button button--secondary recent-training-link" to="/historical-performance">
                  View past activity
                </Link>
              </>
            ) : (
              <>
                <p className="dashboard-empty">No past activity recorded yet.</p>
                <Link className="button button--secondary recent-training-link" to="/historical-performance">
                  Add past activity
                </Link>
              </>
            )}
          </section>
          <section
            className="dashboard-card dashboard-card--recent-training"
            aria-labelledby="recent-training-heading"
          >
            <h2 id="recent-training-heading" className="dashboard-card-title">Recent training</h2>
            {workoutError ? (
              <div role="alert" aria-labelledby="workout-history-error-heading">
                <h3 id="workout-history-error-heading">Training history unavailable</h3>
                <p>We couldn’t load your completed activity. Your profile and other available dashboard information can still be used.</p>
              </div>
            ) : workouts.length > 0 ? (
              <>
                <div className="recent-training-latest">
                  <p className="recent-training-label">Latest session</p>
                  <time dateTime={workouts[0].date}>
                    {formatWorkoutDate(workouts[0].date)}
                  </time>
                  <span>
                    {workouts[0].entries.length} {workouts[0].entries.length === 1 ? 'exercise' : 'exercises'}
                  </span>
                </div>
                {workouts.length >= 2 && (
                  <div className="recent-training-earlier">
                    <h3>Earlier sessions</h3>
                    <ul className="recent-training-list" aria-label="Earlier training sessions">
                      {workouts.slice(1, 4).map((session) => (
                        <li key={session.id}>
                          <time dateTime={session.date}>{formatWorkoutDate(session.date)}</time>
                          <span>
                            {session.entries.length} {session.entries.length === 1 ? 'exercise' : 'exercises'}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            ) : (
              <p className="dashboard-empty">No completed sessions recorded yet.</p>
            )}
            {workouts.length > 0 && (
              <Link className="button button--secondary recent-training-link" to="/workouts">
                View training history
              </Link>
            )}
          </section>
        </div>
      </section>

      <section className="dashboard-secondary-region" aria-labelledby="dashboard-secondary-heading">
        <h2 id="dashboard-secondary-heading" className="dashboard-region-heading">Supporting summary</h2>
        <div className="dashboard-secondary-grid">
        {bodyweightFeaturesAvailable && profile.trackBodyweight && bodyweightSafety && bodyweightProjection && (
          <article className="dashboard-card" aria-labelledby="bodyweight-goal-heading">
            <h2 id="bodyweight-goal-heading" className="dashboard-card-title">Bodyweight goal</h2>
            <div className="dashboard-weight">
              <strong>
                {bodyweightSafety.currentWeight === null
                  ? profile.currentBodyweight || '—'
                  : Number(bodyweightSafety.currentWeight.toFixed(1)).toString()}
              </strong>
              <span>→</span>
              <strong>
                {bodyweightSafety.targetWeight === null
                  ? profile.targetBodyweight || '—'
                  : Number(bodyweightSafety.targetWeight.toFixed(1)).toString()}
              </strong>
              <small>{profile.weightUnit}</small>
            </div>
            <p>Current <span>Goal weight</span></p>
            <div className="bodyweight-goal-details">
              <p>
                Remaining
                <strong>
                  {bodyweightSafety.currentWeight === null || bodyweightSafety.targetWeight === null
                    ? '—'
                    : `${Number(Math.max(
                      bodyweightSafety.direction === 'loss'
                        ? bodyweightSafety.currentWeight - bodyweightSafety.targetWeight
                        : bodyweightSafety.direction === 'gain'
                          ? bodyweightSafety.targetWeight - bodyweightSafety.currentWeight
                          : 0,
                      0,
                    ).toFixed(1))} ${profile.weightUnit}`}
                </strong>
              </p>
              <p>
                Target date
                <strong>
                  {bodyweightSafety.targetDate
                    ? formatGoalDate(bodyweightSafety.targetDate)
                    : 'Not set'}
                </strong>
              </p>
              <p>
                {bodyweightSafety.direction === 'loss'
                  ? 'Weight loss rate'
                  : bodyweightSafety.direction === 'gain'
                    ? 'Weight gain rate'
                    : 'Required rate'}
                <strong>
                  {bodyweightSafety.weeklyChangeRequired === null
                    ? 'Not available'
                    : `${Number(bodyweightSafety.weeklyChangeRequired.toFixed(2))} ${profile.weightUnit}/week${profile.weightUnit === 'lbs' && bodyweightSafety.weeklyChangeRequiredKg !== null
                      ? ` (${Number(bodyweightSafety.weeklyChangeRequiredKg.toFixed(2))} kg/week)`
                      : ''}`}
                </strong>
              </p>
              <div className="bodyweight-safety">
                <span className="bodyweight-safety-heading">Target-rate check</span>
                <span className={`bodyweight-safety-badge bodyweight-safety-badge--${bodyweightSafety.level}`}>
                  {bodyweightSafety.level === 'safe'
                    ? 'Within coaching guidance'
                    : bodyweightSafety.level === 'moderate'
                      ? 'Review target rate'
                      : bodyweightSafety.level === 'high'
                        ? 'Above coaching guidance'
                        : 'Needs target date'}
                </span>
                <p>
                  {bodyweightSafety.level === 'high'
                    ? "Your target requires a faster weekly change than the app's general coaching guidance. Consider extending the timeline."
                    : bodyweightSafety.level === 'moderate'
                      ? 'Your target is more demanding than the app’s general coaching guidance. Review or extend the timeline.'
                      : bodyweightSafety.message}
                </p>
              </div>
            </div>
            <BodyweightGoalProjectionSummary profile={profile} projection={bodyweightProjection} />
          </article>
        )}
        {youthMode && !workoutError && (
          <article
            className="dashboard-card youth-consistency-card"
            aria-labelledby="training-consistency-heading"
          >
            <p className="dashboard-label">TRAINING CONSISTENCY</p>
            <h2 id="training-consistency-heading">Training consistency</h2>
            <strong>
              {recentCompletedWorkoutCount === 0
                ? 'No completed workouts in the last 30 days'
                : recentCompletedWorkoutCount === 1
                  ? '1 completed workout in the last 30 days'
                  : `${recentCompletedWorkoutCount} completed workouts in the last 30 days`}
            </strong>
          </article>
        )}
        {!workoutError && (
          <article
            className="dashboard-card dashboard-card--effort-history"
            aria-labelledby="effort-history-heading"
          >
            <h2 id="effort-history-heading" className="dashboard-card-title">
              {youthMode ? 'Effort trend' : 'Effort History'}
            </h2>
            {recentEffortEntries.length === 0 ? (
              <p className="dashboard-empty">Log a workout to start building your effort history.</p>
            ) : (
              <ul className="effort-history-list">
                {recentEffortEntries.map(({ session, entry }) => (
                  <li key={`${session.id}-${entry.id}`}>
                    <time dateTime={session.date}>{formatWorkoutDate(session.date)}</time>
                    <strong>{entry.exerciseName}</strong>
                    <EffortIndicator effort={entry.effort} />
                  </li>
                ))}
              </ul>
            )}
          </article>
        )}
        </div>
      </section>

      {bodyweightFeaturesAvailable && profile.trackBodyweight && bodyweightLogReadError ? (
        <section
          className="dashboard-card bodyweight-data-error"
          aria-labelledby="bodyweight-data-error-heading"
          role="alert"
        >
          <p className="dashboard-label">BODYWEIGHT LOG</p>
          <h2 id="bodyweight-data-error-heading">Bodyweight data unavailable</h2>
          <p>We couldn’t load your bodyweight history. Your profile and other available dashboard information can still be used.</p>
        </section>
      ) : bodyweightFeaturesAvailable && profile.trackBodyweight && (
        <BodyweightLogTracker
          profile={profile}
          measurements={bodyweightMeasurements}
          weightUnit={profile.weightUnit}
          error={bodyweightLogError}
          success={bodyweightLogSuccess}
          onSave={saveBodyweightEntry}
          onEdit={clearBodyweightLogFeedback}
        />
      )}

      {bodyweightFeaturesAvailable && profile.trackBodyweight && bodyweightSafety && (
        <BodyweightTrendChart
          profile={profile}
          measurements={bodyweightMeasurements}
          targetWeight={bodyweightSafety.targetWeight ?? Number.NaN}
          weightUnit={profile.weightUnit}
        />
      )}

      <section className="dashboard-recommendations" aria-label="Coaching recommendations">
        <CoachRecommendations profile={profile} recommendations={recommendations} />
      </section>

      <section className="dashboard-actions-region" aria-labelledby="dashboard-actions-heading">
        <h2 id="dashboard-actions-heading" className="dashboard-region-heading">Quick actions</h2>
        <div className="dashboard-actions">
          <Link className="button button--secondary" to="/workouts">Log workout</Link>
          <Link className="button button--secondary" to="/historical-performance">Add past activity</Link>
          <Link className="button button--secondary" to="/goal-planner">Plan goal actions</Link>
          <Link className="button button--secondary" to="/coaching-transparency">How coaching works</Link>
        </div>
      </section>
    </main>
  )
}
