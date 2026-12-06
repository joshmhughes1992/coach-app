import { useState, type FormEvent } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { MemberHeader } from '../components/MemberHeader'
import { GoalTimelineSummary } from '../components/GoalTimelineSummary'
import { TrackedLiftGoalFields } from '../components/TrackedLiftGoalFields'
import { formatGoalDate, isTodayOrFutureISODate } from '../lib/goalDates'
import { formatGoalValue, goalTypeLabel } from '../lib/goalFormatting'
import { getStrengthGoalProjection } from '../lib/goalProjections'
import {
  getTrackedLiftProgress,
  isValidTrackedLiftGoal,
  replaceTrackedLiftGoal,
} from '../lib/liftProgress'
import { readOnboardingData, saveOnboardingData } from '../lib/onboardingStorage'
import { readWorkoutHistory } from '../lib/workoutStorage'
import type { TrackedLiftGoal } from '../types/Exercise'
import type { Profile } from '../types/Profile'
import type { WorkoutSession } from '../types/Workout'

type InitialState = {
  profile: Profile | null
  workouts: WorkoutSession[]
  error: string
}

function formatWeight(value: number | null, unit: Profile['weightUnit']) {
  if (value === null) return '—'
  return `${Number(value.toFixed(1))} ${unit}`
}

export function ExerciseDetailsPage() {
  const { exerciseId } = useParams()
  const { email } = useAuth()
  const [initialState] = useState<InitialState>(() => {
    if (!email) return { profile: null, workouts: [], error: '' }
    try {
      const workouts = readWorkoutHistory(email)
      return {
        profile: readOnboardingData(email, workouts),
        workouts,
        error: '',
      }
    } catch (caughtError) {
      return {
        profile: null,
        workouts: [],
        error: caughtError instanceof Error ? caughtError.message : 'Unable to load exercise details.',
      }
    }
  })
  const [profile, setProfile] = useState<Profile | null>(initialState.profile)
  const [goalDraft, setGoalDraft] = useState<TrackedLiftGoal | null>(() => (
    initialState.profile?.lifts.find((lift) => lift.id === exerciseId) ?? null
  ))
  const [error, setError] = useState(initialState.error)
  const [success, setSuccess] = useState('')
  const workouts = initialState.workouts
  const lift = profile?.lifts.find((candidate) => candidate.id === exerciseId)
  const progress = profile && lift
    ? getTrackedLiftProgress(workouts, profile).find((candidate) => candidate.id === lift.id)
    : undefined

  if (error) {
    return (
      <main className="dashboard-page">
        <MemberHeader />
        <section className="dashboard-error" role="alert">
          <h1>We couldn’t load this exercise</h1>
          <p>{error}</p>
          <Link className="button button--primary" to="/dashboard">Back to dashboard</Link>
        </section>
      </main>
    )
  }
  if (!profile?.completed) return <Navigate to="/onboarding" replace />
  if (!lift || !goalDraft || !progress) {
    return (
      <main className="dashboard-page">
        <MemberHeader />
        <section className="dashboard-error">
          <h1>Exercise not found</h1>
          <p>This lift may have been removed from your profile.</p>
          <Link className="button button--primary" to="/dashboard">Back to dashboard</Link>
        </section>
      </main>
    )
  }

  const targetProgress = progress.currentValue !== null && progress.targetValue > 0
    ? progress.currentValue / progress.targetValue * 100
    : null
  const projection = getStrengthGoalProjection(workouts, profile, lift)

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')
    if (!email || !profile || !lift || !goalDraft || !progress) return
    if (!isValidTrackedLiftGoal(goalDraft)) {
      setError('Enter a valid target value before saving.')
      return
    }
    if (goalDraft.targetDate && !isTodayOrFutureISODate(goalDraft.targetDate)) {
      setError('Choose today or a future date for this goal.')
      return
    }

    const updatedLift = replaceTrackedLiftGoal(
      lift,
      {
        goalType: goalDraft.goalType,
        targetValue: goalDraft.targetValue,
        targetReps: goalDraft.targetReps,
        targetDate: goalDraft.targetDate,
      },
      progress.achievementDate,
    )
    const updatedProfile = {
      ...profile,
      lifts: profile.lifts.map((candidate) => (
        candidate.id === lift.id ? updatedLift : candidate
      )),
    }

    try {
      saveOnboardingData(email, updatedProfile)
      setProfile(updatedProfile)
      setGoalDraft(updatedLift)
      setSuccess('Exercise goal saved.')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to save this goal.')
    }
  }

  return (
    <main className="dashboard-page exercise-details-page">
      <MemberHeader />
      <section className="workouts-heading">
        <p className="flow-eyebrow">EXERCISE DETAILS</p>
        <h1>{lift.name}</h1>
        <p>Review your progress and adjust this exercise’s target whenever your goal changes.</p>
      </section>

      <section className="dashboard-card exercise-progress-card">
        <div className="exercise-progress-heading">
          <div>
            <p className="dashboard-label">{goalTypeLabel(lift.goalType).toUpperCase()} GOAL</p>
            <h2>
              {progress.isGoalAchieved
                ? <span className="goal-complete-badge">✓ Goal Complete</span>
                : 'Current progress'}
            </h2>
          </div>
          <Link className="outline-action" to="/dashboard">Back to dashboard</Link>
        </div>
        <Link
          className="transparency-why-link"
          to={`/goal-planner?goalId=${encodeURIComponent(lift.id)}`}
        >
          Open goal action planner
        </Link>
        <strong className="exercise-progress-values">
          {progress.currentValue === null
            ? '—'
            : formatGoalValue(progress, progress.currentValue, profile.weightUnit)}
          {' / '}
          {formatGoalValue(progress, progress.targetValue, profile.weightUnit)}
        </strong>
        {targetProgress === null ? (
          <p className="tracked-lift-hint">Log this exercise to see progress toward the goal.</p>
        ) : (
          <>
            <div
              className="tracked-lift-progress-track"
              role="progressbar"
              aria-label={`${lift.name} goal progress`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.min(targetProgress, 100)}
            >
              <span style={{ width: `${Math.min(targetProgress, 100)}%` }} />
            </div>
            <p className="tracked-lift-hint">{Math.round(targetProgress)}% of target</p>
          </>
        )}
        <GoalTimelineSummary
          exerciseId={lift.id}
          goalType={lift.goalType}
          projection={projection}
          profile={profile}
          weightUnit={profile.weightUnit}
        />
        <div className="exercise-rep-maxes">
          <span>Estimated 1RM <strong>{formatWeight(progress.best1RM, profile.weightUnit)}</strong></span>
          <span>Estimated 3RM <strong>{formatWeight(progress.best3RM, profile.weightUnit)}</strong></span>
          <span>Estimated 5RM <strong>{formatWeight(progress.best5RM, profile.weightUnit)}</strong></span>
        </div>
        <p className="exercise-rep-max-explanation">
          Estimated from recorded load and repetitions. These are not confirmed lifts at those repetition counts.
        </p>
      </section>

      <section className="workout-panel exercise-goal-panel" aria-labelledby="exercise-goal-title">
        <div className="workout-panel-heading">
          <div>
            <p className="dashboard-label">GOAL SETTINGS</p>
            <h2 id="exercise-goal-title">Edit exercise goal</h2>
          </div>
        </div>
        <form className="exercise-goal-form" onSubmit={handleSave}>
          <TrackedLiftGoalFields
            lift={goalDraft}
            weightUnit={profile.weightUnit}
            onChange={(update) => setGoalDraft((current) => (
              current ? { ...current, ...update } : current
            ))}
          />
          {error && <p className="flow-error" role="alert">{error}</p>}
          {success && <p className="flow-success" role="status">{success}</p>}
          <button className="flow-submit workout-save" type="submit">Save exercise goal</button>
        </form>
      </section>

      <section className="workout-history exercise-goal-history" aria-labelledby="goal-history-title">
        <div className="workout-history-heading">
          <div>
            <p className="dashboard-label">PAST TARGETS</p>
            <h2 id="goal-history-title">Goal history</h2>
          </div>
        </div>
        {lift.history.length === 0 ? (
          <div className="workout-empty">Achieved goals will appear here when you choose a new target.</div>
        ) : (
          <ul className="goal-history-list">
            {[...lift.history].reverse().map((entry, index) => (
              <li key={`${entry.achievedDate}-${index}`}>
                <time dateTime={entry.achievedDate}>{entry.achievedDate}</time>
                <span>{formatGoalValue(entry, entry.targetValue, profile.weightUnit)}</span>
                <span>{goalTypeLabel(entry.goalType)}</span>
                <span>
                  {entry.targetDate ? `Target date: ${formatGoalDate(entry.targetDate)}` : 'No target date'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
