import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { EffortIndicator } from '../components/EffortIndicator'
import { MemberHeader } from '../components/MemberHeader'
import {
  readOnboardingData,
} from '../lib/onboardingStorage'
import { createRecordId } from '../lib/recordId'
import {
  formatWorkoutDate,
  readWorkoutHistory,
  saveWorkoutHistory,
  sortWorkoutSessions,
} from '../lib/workoutStorage'
import type { TrackedLiftGoal } from '../types/Exercise'
import type { Profile } from '../types/Profile'
import type { WeightUnit } from '../types/Goals'
import type { EffortRating, WorkoutEntry, WorkoutSession } from '../types/Workout'

type WorkoutEntryDraft = Omit<WorkoutEntry, 'effort'> & {
  effort: EffortRating | ''
}

const EFFORT_OPTIONS: { value: EffortRating; label: string; description: string }[] = [
  { value: 'green', label: 'Green', description: 'Easy, several reps left in reserve.' },
  { value: 'amber', label: 'Amber', description: 'Challenging but completed.' },
  { value: 'red', label: 'Red', description: 'Maximum effort, failed reps, or grinder.' },
]

function todayAsInputDate() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function createEntry(exerciseName = ''): WorkoutEntryDraft {
  return {
    id: createRecordId(),
    exerciseName,
    weight: '',
    reps: '',
    sets: '',
    effort: '',
    notes: '',
  }
}

function isValidEntry(
  entry: WorkoutEntryDraft,
): entry is WorkoutEntryDraft & { effort: EffortRating } {
  const weight = Number(entry.weight)
  const reps = Number(entry.reps)
  const sets = Number(entry.sets)
  return (
    entry.exerciseName.trim().length > 0 &&
    entry.weight.trim() !== '' &&
    Number.isFinite(weight) &&
    weight >= 0 &&
    Number.isInteger(reps) &&
    reps > 0 &&
    Number.isInteger(sets) &&
    sets > 0 &&
    (entry.effort === 'green' || entry.effort === 'amber' || entry.effort === 'red')
  )
}

type InitialState = {
  profile: Profile | null
  sessions: WorkoutSession[]
  error: string
}

export function WorkoutsPage() {
  const { email } = useAuth()
  const [initialState] = useState<InitialState>(() => {
    if (!email) return { profile: null, sessions: [], error: '' }
    try {
      const sessions = readWorkoutHistory(email)
      return {
        profile: readOnboardingData(email, sessions),
        sessions,
        error: '',
      }
    } catch (caughtError) {
      return {
        profile: null,
        sessions: [],
        error: caughtError instanceof Error ? caughtError.message : 'Unable to load workout data.',
      }
    }
  })
  const profile = initialState.profile
  const [sessions, setSessions] = useState(initialState.sessions)
  const [date, setDate] = useState(todayAsInputDate)
  const [entries, setEntries] = useState<WorkoutEntryDraft[]>(() => [
    createEntry(profile?.lifts[0]?.name ?? ''),
  ])
  const [error, setError] = useState(initialState.error)
  const [success, setSuccess] = useState('')

  const trackedLifts: TrackedLiftGoal[] = profile?.lifts ?? []
  const weightUnit: WeightUnit = profile?.weightUnit ?? 'kg'
  const maxDate = todayAsInputDate()

  function updateEntry(id: string, field: keyof Omit<WorkoutEntryDraft, 'id'>, value: string) {
    setEntries((current) => current.map((entry) => (
      entry.id === id ? { ...entry, [field]: value } : entry
    )))
    setError('')
    setSuccess('')
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!email) {
      setError('Sign in before saving a workout.')
      return
    }
    if (!date || date > maxDate) {
      setError('Choose a workout date that is not in the future.')
      return
    }
    const validEntries = entries.filter(isValidEntry)
    if (entries.length === 0 || validEntries.length !== entries.length) {
      setError('Complete the exercise, weight, reps, sets, and effort rating for every entry.')
      return
    }

    const newSession: WorkoutSession = {
      id: createRecordId(),
      date,
      weightUnit,
      entries: validEntries.map((entry) => ({
        ...entry,
        exerciseName: entry.exerciseName.trim(),
        notes: entry.notes.trim(),
      })),
      createdAt: new Date().toISOString(),
    }

    try {
      const updatedSessions = sortWorkoutSessions([newSession, ...sessions])
      saveWorkoutHistory(email, updatedSessions)
      setSessions(updatedSessions)
      setDate(todayAsInputDate())
      setEntries([createEntry(trackedLifts[0]?.name ?? '')])
      setSuccess('Workout saved to your history.')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to save this workout.')
    }
  }

  if (initialState.error) {
    return (
      <main className="dashboard-page">
        <MemberHeader />
        <section className="dashboard-error" role="alert">
          <h1>We couldn’t load your workout data</h1>
          <p>{initialState.error}</p>
          <Link className="button button--primary" to="/dashboard">Back to dashboard</Link>
        </section>
      </main>
    )
  }

  return (
    <main className="dashboard-page workouts-page">
      <MemberHeader />
      <section className="workouts-heading">
        <p className="flow-eyebrow">YOUR TRAINING LOG</p>
        <h1>Workout sessions</h1>
        <p>Capture the work. Track the progress.</p>
      </section>

      <section className="workout-panel" aria-labelledby="new-workout-title">
        <div className="workout-panel-heading">
          <div>
            <p className="dashboard-label">NEW SESSION</p>
            <h2 id="new-workout-title">Log a workout</h2>
          </div>
          <span className="workout-unit">Weights in {weightUnit}</span>
        </div>

        <form className="workout-form" onSubmit={handleSave}>
          <label className="flow-field workout-date-field">
            <span>Date</span>
            <input
              type="date"
              max={maxDate}
              value={date}
              onChange={(event) => {
                setDate(event.target.value)
                setError('')
                setSuccess('')
              }}
              required
            />
          </label>

          <datalist id="tracked-exercises">
            {trackedLifts.map((lift) => (
              <option key={lift.id} value={lift.name} />
            ))}
          </datalist>

          <div className="workout-entry-list">
            {entries.map((entry, index) => (
              <fieldset className="workout-entry" key={entry.id}>
                <legend>Exercise {index + 1}</legend>
                {entries.length > 1 && (
                  <button
                    className="remove-lift"
                    type="button"
                    aria-label={`Remove exercise ${index + 1}`}
                    onClick={() => setEntries((current) => current.filter((item) => item.id !== entry.id))}
                  >
                    Remove
                  </button>
                )}
                <label className="flow-field workout-exercise-field">
                  <span>Exercise</span>
                  <input
                    type="text"
                    list="tracked-exercises"
                    value={entry.exerciseName}
                    onChange={(event) => updateEntry(entry.id, 'exerciseName', event.target.value)}
                    placeholder={trackedLifts.length ? 'Choose a tracked lift or type a custom exercise' : 'Enter an exercise'}
                    required
                  />
                </label>
                <div className="workout-fields-grid">
                  <label className="flow-field">
                    <span>Weight ({weightUnit})</span>
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.5"
                      value={entry.weight}
                      onChange={(event) => updateEntry(entry.id, 'weight', event.target.value)}
                      placeholder="60"
                      required
                    />
                  </label>
                  <label className="flow-field">
                    <span>Reps</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min="1"
                      step="1"
                      value={entry.reps}
                      onChange={(event) => updateEntry(entry.id, 'reps', event.target.value)}
                      placeholder="8"
                      required
                    />
                  </label>
                  <label className="flow-field">
                    <span>Sets</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min="1"
                      step="1"
                      value={entry.sets}
                      onChange={(event) => updateEntry(entry.id, 'sets', event.target.value)}
                      placeholder="3"
                      required
                    />
                  </label>
                </div>
                <fieldset className="effort-fieldset">
                  <legend>Effort</legend>
                  <div className="effort-options">
                    {EFFORT_OPTIONS.map((option) => (
                      <label
                        className={`effort-option effort-option--${option.value}${entry.effort === option.value ? ' is-selected' : ''}`}
                        key={option.value}
                      >
                        <input
                          type="radio"
                          name={`effort-${entry.id}`}
                          value={option.value}
                          checked={entry.effort === option.value}
                          onChange={() => updateEntry(entry.id, 'effort', option.value)}
                          required
                        />
                        <span className="effort-indicator-dot" aria-hidden="true" />
                        <span className="effort-option-content">
                          <strong>{option.label}</strong>
                          <small>{option.description}</small>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <label className="flow-field">
                  <span>Notes</span>
                  <textarea
                    rows={2}
                    value={entry.notes}
                    onChange={(event) => updateEntry(entry.id, 'notes', event.target.value)}
                    placeholder="How did it feel? Anything to remember?"
                  />
                </label>
              </fieldset>
            ))}
          </div>

          <button
            className="add-workout-exercise"
            type="button"
            onClick={() => setEntries((current) => [...current, createEntry()])}
          >
            <span aria-hidden="true">+</span> Add exercise
          </button>

          {error && <p className="flow-error" role="alert">{error}</p>}
          {success && <p className="flow-success" role="status">{success}</p>}

          <button className="flow-submit workout-save" type="submit">
            Save workout session <span aria-hidden="true">→</span>
          </button>
        </form>
      </section>

      <section className="workout-history" aria-labelledby="workout-history-title">
        <div className="workout-history-heading">
          <div>
            <p className="dashboard-label">YOUR PROGRESS</p>
            <h2 id="workout-history-title">Workout history</h2>
          </div>
          <span>{sessions.length} {sessions.length === 1 ? 'session' : 'sessions'}</span>
        </div>

        {sessions.length === 0 ? (
          <div className="workout-empty">Your saved workout sessions will appear here.</div>
        ) : (
          <div className="workout-session-list">
            {sessions.map((session) => (
              <article className="workout-session" key={session.id} aria-labelledby={`session-${session.id}`}>
                <header className="workout-session-heading">
                  <div>
                    <p className="workout-session-label">WORKOUT SESSION</p>
                    <h3 id={`session-${session.id}`}>
                      <time dateTime={session.date}>{formatWorkoutDate(session.date)}</time>
                    </h3>
                  </div>
                  <span>
                    {session.entries.length} {session.entries.length === 1 ? 'exercise' : 'exercises'}
                  </span>
                </header>

                <ul className="workout-session-exercises" aria-label={`Exercises for ${formatWorkoutDate(session.date)}`}>
                  {session.entries.map((entry) => (
                    <li className="workout-history-entry" key={entry.id}>
                      <div className="workout-history-entry-heading">
                        <h4>{entry.exerciseName}</h4>
                        <EffortIndicator effort={entry.effort} />
                      </div>
                      <dl className="workout-history-metrics">
                        <div>
                          <dt>Weight</dt>
                          <dd>{entry.weight} {session.weightUnit}</dd>
                        </div>
                        <div>
                          <dt>Reps</dt>
                          <dd>{entry.reps}</dd>
                        </div>
                        <div>
                          <dt>Sets</dt>
                          <dd>{entry.sets}</dd>
                        </div>
                      </dl>
                      {entry.notes && (
                        <p className="workout-history-notes">
                          <span>Notes</span>
                          {entry.notes}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
