import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { BodyweightTrendChart } from '../components/BodyweightTrendChart'
import { AgeAppropriateGuidanceNotice } from '../components/AgeAppropriateGuidanceNotice'
import { BodyweightLogTracker } from '../components/BodyweightLogTracker'
import { BodyweightGoalProjectionSummary } from '../components/BodyweightGoalProjectionSummary'
import { CoachRecommendations } from '../components/CoachRecommendations'
import { EffortIndicator } from '../components/EffortIndicator'
import { GoalAchievementCard } from '../components/GoalAchievementCard'
import { GoalTimelineSummary } from '../components/GoalTimelineSummary'
import { MemberHeader } from '../components/MemberHeader'
import { formatGoalDate, localDateString } from '../lib/goalDates'
import {
  getBodyweightGoalProjection,
  getBodyweightGoalSafety,
  getStrengthGoalProjection,
} from '../lib/goalProjections'
import { readOnboardingData, saveOnboardingData } from '../lib/onboardingStorage'
import { formatGoalValue, goalTypeLabel } from '../lib/goalFormatting'
import {
  getTrackedLiftProgress,
  replaceTrackedLiftGoal,
  type TrackedLiftGoalUpdate,
} from '../lib/liftProgress'
import { getBodyweightMeasurements, getCoachRecommendations } from '../lib/recommendations'
import { readBodyweightLog, saveBodyweightLog } from '../lib/bodyweightStorage'
import { formatWorkoutDate, readWorkoutHistory } from '../lib/workoutStorage'
import { canUseBodyweightFeatures, isYouthAthlete } from '../lib/age'
import type { Profile } from '../types/Profile'
import type { WorkoutSession } from '../types/Workout'

function weekStart(date: string) {
  const parsedDate = new Date(`${date}T00:00:00Z`)
  parsedDate.setUTCDate(parsedDate.getUTCDate() - (parsedDate.getUTCDay() + 6) % 7)
  return parsedDate.toISOString().slice(0, 10)
}

function getWelcomeFirstName(fullName: string) {
  const [firstName] = fullName.trim().split(/\s+/)
  return firstName || null
}

function getWeeklyTrainingStreak(workouts: WorkoutSession[], today = new Date()) {
  const activeWeeks = new Set(workouts.map((workout) => weekStart(workout.date)))
  let currentWeek = weekStart(localDateString(today))
  if (!activeWeeks.has(currentWeek)) {
    const previousWeek = new Date(`${currentWeek}T00:00:00Z`)
    previousWeek.setUTCDate(previousWeek.getUTCDate() - 7)
    currentWeek = previousWeek.toISOString().slice(0, 10)
  }
  let streak = 0
  while (activeWeeks.has(currentWeek)) {
    streak += 1
    const previousWeek = new Date(`${currentWeek}T00:00:00Z`)
    previousWeek.setUTCDate(previousWeek.getUTCDate() - 7)
    currentWeek = previousWeek.toISOString().slice(0, 10)
  }
  return streak
}

export function DashboardPage() {
  const { email } = useAuth()
  const [initialState] = useState(() => {
    if (!email) {
      return {
        profile: null,
        workouts: [] as WorkoutSession[],
        bodyweightLog: [],
        error: '',
      }
    }
    try {
      const workouts = readWorkoutHistory(email)
      const savedProfile = readOnboardingData(email, workouts)
      let profile = savedProfile
      if (savedProfile) {
        const progress = getTrackedLiftProgress(workouts, savedProfile)
        const lifts = savedProfile.lifts.map((lift, index) => {
          const achievementDate = progress[index]?.achievementDate
          return !lift.completedAt && progress[index]?.isGoalAchieved && achievementDate
            ? { ...lift, completedAt: achievementDate }
            : lift
        })
        if (lifts.some((lift, index) => lift !== savedProfile.lifts[index])) {
          profile = { ...savedProfile, lifts }
          saveOnboardingData(email, profile)
        }
      }
      return {
        profile,
        workouts,
        bodyweightLog: profile && canUseBodyweightFeatures(profile) ? readBodyweightLog(email) : [],
        error: '',
      }
    } catch (caughtError) {
      return {
        profile: null,
        workouts: [] as WorkoutSession[],
        bodyweightLog: [],
        error: caughtError instanceof Error ? caughtError.message : 'Unable to load your profile.',
      }
    }
  })
  const [profile, setProfile] = useState<Profile | null>(initialState.profile)
  const [bodyweightLog, setBodyweightLog] = useState(initialState.bodyweightLog)
  const [bodyweightLogError, setBodyweightLogError] = useState('')
  const [bodyweightLogSuccess, setBodyweightLogSuccess] = useState('')
  const [goalActionError, setGoalActionError] = useState('')
  const workouts = initialState.workouts
  const error = initialState.error
  if (error) {
    return (
      <main className="flow-page">
        <section className="dashboard-error" role="alert">
          <h1>We couldn’t load your training data</h1>
          <p>{error}</p>
          <Link className="button button--primary" to="/workouts">Review workouts</Link>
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
  const bodyweightMeasurements = getBodyweightMeasurements(workouts, profile, bodyweightLog)
  const recommendations = getCoachRecommendations(
    workouts,
    profile,
    new Date(),
    bodyweightMeasurements,
  )
  const bodyweightSafety = bodyweightFeaturesAvailable
    ? getBodyweightGoalSafety(profile, bodyweightMeasurements)
    : null
  const bodyweightProjection = bodyweightFeaturesAvailable
    ? getBodyweightGoalProjection(profile, bodyweightMeasurements)
    : null
  const liftProgress = getTrackedLiftProgress(workouts, profile)
  const achievedGoals = liftProgress.filter((lift) => lift.isGoalAchieved)
  const recentEffortEntries = workouts
    .flatMap((session) => session.entries.map((entry) => ({ session, entry })))
    .slice(0, 8)
  const youthMode = isYouthAthlete(profile)
  const currentMonth = localDateString().slice(0, 7)
  const workoutsThisMonth = workouts.filter((workout) => workout.date.slice(0, 7) === currentMonth).length
  const weeklyTrainingStreak = getWeeklyTrainingStreak(workouts)
  const welcomeFirstName = getWelcomeFirstName(profile.fullName)

  function persistProfile(updatedProfile: Profile) {
    if (!email) return
    try {
      saveOnboardingData(email, updatedProfile)
      setProfile(updatedProfile)
      setGoalActionError('')
    } catch (caughtError) {
      setGoalActionError(
        caughtError instanceof Error
          ? `Your goal update could not be saved: ${caughtError.message}`
          : 'Your goal update could not be saved.',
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
    } catch (caughtError) {
      setBodyweightLogError(
        caughtError instanceof Error
          ? `Your check-in could not be saved: ${caughtError.message}`
          : 'Your check-in could not be saved.',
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

      <section className="dashboard-welcome">
        <p className="flow-eyebrow">YOUR TRAINING SPACE</p>
        <h1>{welcomeFirstName ? `Welcome, ${welcomeFirstName}.` : 'Welcome.'}</h1>
        <p>Your training profile is ready.</p>
      </section>
      <AgeAppropriateGuidanceNotice age={profile.age} />

      <section className="dashboard-next-action" aria-labelledby="dashboard-next-action-heading">
        <div>
          <p className="dashboard-label">TODAY’S TRAINING</p>
          <h2 id="dashboard-next-action-heading">Today’s training</h2>
          <p>No planned training session yet.</p>
        </div>
        <Link
          className="button button--primary"
          to="/workouts"
        >
          Start training
        </Link>
      </section>

      <section className="dashboard-primary-region" aria-labelledby="dashboard-primary-heading">
        <h2 id="dashboard-primary-heading" className="dashboard-region-heading">Primary summary</h2>
        <div className="dashboard-primary-grid">
          <article className="dashboard-card dashboard-card--lifts">
            <p className="dashboard-label">{youthMode ? 'STRENGTH GOALS' : 'TRACKED LIFT GOALS'}</p>
            {liftProgress.length === 0 ? (
              <p className="dashboard-empty">No lifts tracked yet. Add one when you’re ready.</p>
            ) : (
              <ul className="tracked-lift-goals">
                {liftProgress.map((lift) => {
                  const hasTarget = Number.isFinite(lift.targetValue) && lift.targetValue > 0
                  const projection = getStrengthGoalProjection(workouts, profile, lift)
                  const percent = lift.currentValue !== null && hasTarget
                    ? lift.currentValue / lift.targetValue * 100
                    : null
                  return (
                    <li className="tracked-lift-goal" key={lift.id}>
                      <div className="tracked-lift-heading">
                        <Link to={`/exercises/${encodeURIComponent(lift.id)}`}>{lift.name}</Link>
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
                      {percent === null ? (
                        <p className="tracked-lift-hint">Log this exercise to see progress.</p>
                      ) : (
                        <>
                          <div
                            className="tracked-lift-progress-track"
                            role="progressbar"
                            aria-label={`${lift.name} goal progress`}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={Math.min(percent, 100)}
                          >
                            <span style={{ width: `${Math.min(percent, 100)}%` }} />
                          </div>
                          <p className="tracked-lift-hint">{Math.round(percent)}% of target</p>
                        </>
                      )}
                      <GoalTimelineSummary
                        exerciseId={lift.id}
                        goalType={lift.goalType}
                        projection={projection}
                        profile={profile}
                        weightUnit={profile.weightUnit}
                      />
                      <p className="tracked-lift-bests">
                        Best 1RM {lift.best1RM === null ? '—' : formatGoalValue({ goalType: 'oneRepMax' }, lift.best1RM, profile.weightUnit)}
                        {' · '}3RM {lift.best3RM === null ? '—' : formatGoalValue({ goalType: 'oneRepMax' }, lift.best3RM, profile.weightUnit)}
                        {' · '}5RM {lift.best5RM === null ? '—' : formatGoalValue({ goalType: 'oneRepMax' }, lift.best5RM, profile.weightUnit)}
                      </p>
                      <Link className="tracked-lift-detail-link" to={`/exercises/${encodeURIComponent(lift.id)}`}>
                        View exercise details and edit goal
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </article>
          <article className="dashboard-card dashboard-card--latest">
            <p className="dashboard-label">LATEST WORKOUT</p>
            {workouts.length > 0 ? (
              <>
                <h2>{formatWorkoutDate(workouts[0].date)}</h2>
                <p className="latest-workout-summary">
                  {workouts[0].entries.length} {workouts[0].entries.length === 1 ? 'exercise' : 'exercises'}
                  {' · '}
                  {workouts[0].entries.map((entry) => entry.exerciseName).join(', ')}
                </p>
              </>
            ) : (
                <p className="dashboard-empty">No training sessions recorded yet.</p>
            )}
            <Link className="button button--secondary latest-workout-link" to="/workouts">
                {workouts.length > 0 ? 'View workout history' : 'Start training'}
            </Link>
          </article>
        </div>
      </section>

      <section className="dashboard-secondary-region" aria-labelledby="dashboard-secondary-heading">
        <h2 id="dashboard-secondary-heading" className="dashboard-region-heading">Supporting summary</h2>
        <div className="dashboard-secondary-grid">
        {bodyweightFeaturesAvailable && profile.trackBodyweight && bodyweightSafety && bodyweightProjection && (
          <article className="dashboard-card">
            <p className="dashboard-label">BODYWEIGHT GOAL</p>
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
                <span className="bodyweight-safety-heading">Safety status</span>
                <span className={`bodyweight-safety-badge bodyweight-safety-badge--${bodyweightSafety.level}`}>
                  {bodyweightSafety.level === 'safe'
                    ? 'Safe'
                    : bodyweightSafety.level === 'moderate'
                      ? 'Moderate'
                      : bodyweightSafety.level === 'high'
                        ? 'High risk'
                        : 'Needs date'}
                </span>
                <p>{bodyweightSafety.message}</p>
              </div>
            </div>
            <BodyweightGoalProjectionSummary profile={profile} projection={bodyweightProjection} />
          </article>
        )}
        {youthMode && (
          <article className="dashboard-card youth-consistency-card">
            <p className="dashboard-label">TRAINING CONSISTENCY</p>
            <h2>This month</h2>
            <strong>{workoutsThisMonth} {workoutsThisMonth === 1 ? 'workout' : 'workouts'}</strong>
            <p>
              Weekly training streak
              <strong>{weeklyTrainingStreak} {weeklyTrainingStreak === 1 ? 'week' : 'weeks'}</strong>
            </p>
          </article>
        )}
        {workouts.length >= 2 && (
          <section
            className="dashboard-card dashboard-card--recent"
            aria-labelledby="recent-activity-heading"
          >
            <p className="dashboard-label">RECENT ACTIVITY</p>
            <h2 id="recent-activity-heading">Recent activity</h2>
            <ul className="recent-activity-list">
              {workouts.slice(1, 4).map((session) => (
                <li key={session.id}>
                  <time dateTime={session.date}>{formatWorkoutDate(session.date)}</time>
                  <span>
                    {session.entries.length} {session.entries.length === 1 ? 'exercise' : 'exercises'}
                  </span>
                </li>
              ))}
            </ul>
            <Link className="button button--secondary recent-activity-link" to="/workouts">
              View training history
            </Link>
          </section>
        )}
        <article className="dashboard-card dashboard-card--effort-history">
          <p className="dashboard-label">{youthMode ? 'READINESS TREND' : 'EFFORT HISTORY'}</p>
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
        </div>
      </section>

      {bodyweightFeaturesAvailable && profile.trackBodyweight && (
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
          <Link className="button button--primary" to="/onboarding">Edit profile</Link>
          <Link className="button button--secondary" to="/goal-planner">Goal action planner</Link>
          <Link className="button button--secondary" to="/workouts">Log workout</Link>
          <Link className="button button--secondary" to="/coaching-transparency">Why coaching?</Link>
        </div>
      </section>
    </main>
  )
}
