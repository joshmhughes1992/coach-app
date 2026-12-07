import { useState, type FormEvent } from 'react'
import { formatWorkoutDate } from '../lib/workoutStorage'
import type { BodyweightMeasurement } from '../types/Analytics'
import type { WeightUnit } from '../types/Goals'
import type { Profile } from '../types/Profile'
import { canUseBodyweightFeatures } from '../lib/age'

type BodyweightLogTrackerProps = {
  profile: Profile
  measurements: BodyweightMeasurement[]
  weightUnit: WeightUnit
  error: string
  success: string
  onSave: (date: string, weight: number) => boolean
  onEdit: () => void
}

function todayAsInputDate() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function BodyweightLogTracker({
  profile,
  measurements,
  weightUnit,
  error,
  success,
  onSave,
  onEdit,
}: BodyweightLogTrackerProps) {
  const today = todayAsInputDate()
  const [date, setDate] = useState(today)
  const [weight, setWeight] = useState('')
  const [validationError, setValidationError] = useState('')
  const [validationField, setValidationField] = useState<'date' | 'weight' | ''>('')
  if (!canUseBodyweightFeatures(profile)) return null
  const recentMeasurements = [...measurements]
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 8)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setValidationError('')
    setValidationField('')
    const parsedWeight = Number(weight)
    if (!date || date > today) {
      setValidationError('Choose a bodyweight log date that is not in the future.')
      setValidationField('date')
      return
    }
    if (!weight.trim() || !Number.isFinite(parsedWeight) || parsedWeight <= 0) {
      setValidationError('Enter a bodyweight greater than zero.')
      setValidationField('weight')
      return
    }
    if (onSave(date, parsedWeight)) {
      setDate(todayAsInputDate())
      setWeight('')
      setValidationError('')
      setValidationField('')
    }
  }

  return (
    <section className="bodyweight-log-tracker dashboard-card" aria-labelledby="bodyweight-log-title">
      <div className="bodyweight-log-heading">
        <div>
          <p className="dashboard-label">BODYWEIGHT LOG</p>
          <h2 id="bodyweight-log-title">Bodyweight check-in</h2>
          <p id="bodyweight-log-instructions">Log your bodyweight separately from workout sessions.</p>
        </div>
      </div>
      <form className="bodyweight-log-form" onSubmit={handleSubmit}>
        <label className="flow-field">
          <span>Date</span>
          <input
            id="bodyweight-log-date"
            type="date"
            max={today}
            value={date}
            aria-invalid={validationField === 'date' ? 'true' : undefined}
            aria-describedby={validationField === 'date' ? 'bodyweight-date-error' : undefined}
            onChange={(event) => {
              setDate(event.target.value)
              setValidationError('')
              setValidationField((current) => current === 'date' ? '' : current)
              onEdit()
            }}
            required
          />
          {validationField === 'date' && validationError && (
            <p id="bodyweight-date-error" className="flow-error" role="alert">{validationError}</p>
          )}
        </label>
        <label className="flow-field">
          <span>Bodyweight ({weightUnit})</span>
          <input
            id="bodyweight-log-weight"
            type="number"
            inputMode="decimal"
            min="0.1"
            step="0.1"
            value={weight}
            aria-invalid={validationField === 'weight' ? 'true' : undefined}
            aria-describedby={[
              'bodyweight-log-instructions',
              validationField === 'weight' ? 'bodyweight-weight-error' : '',
            ].filter(Boolean).join(' ')}
            onChange={(event) => {
              setWeight(event.target.value)
              setValidationError('')
              setValidationField((current) => current === 'weight' ? '' : current)
              onEdit()
            }}
            required
          />
          {validationField === 'weight' && validationError && (
            <p id="bodyweight-weight-error" className="flow-error" role="alert">{validationError}</p>
          )}
        </label>
        <button className="flow-submit" type="submit">Save check-in</button>
      </form>
      {error && <p className="flow-error bodyweight-log-message" role="alert">{error}</p>}
      {success && !validationError && !error && (
        <p className="flow-success bodyweight-log-message" role="status">{success}</p>
      )}
      <div className="bodyweight-log-history">
        <h3>Recent check-ins</h3>
        {recentMeasurements.length === 0 ? (
          <p className="dashboard-empty">Your bodyweight check-ins will appear here.</p>
        ) : (
          <ul>
            {recentMeasurements.map((measurement) => (
              <li key={`${measurement.date}-${measurement.createdAt}`}>
                <time dateTime={measurement.date}>{formatWorkoutDate(measurement.date)}</time>
                <strong>
                  {Number(measurement.weight.toFixed(1)).toString()} {measurement.weightUnit}
                </strong>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
