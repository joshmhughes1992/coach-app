import { useState } from 'react'
import type { TrackedLiftGoal, TrackedLiftGoalType } from '../types/Exercise'
import type { WeightUnit } from '../types/Goals'
import type { TrackedLiftGoalUpdate } from '../lib/liftProgress'
import { localDateString } from '../lib/goalDates'

type TrackedLiftGoalFieldsProps = {
  lift: TrackedLiftGoal
  weightUnit: WeightUnit
  onChange: (update: Partial<TrackedLiftGoalUpdate>) => void
}

function targetLabel(goalType: TrackedLiftGoalType) {
  if (goalType === 'oneRepMax') return 'Target estimated 1RM'
  if (goalType === 'workingWeight') return 'Target working weight'
  return 'Target reps'
}

export function TrackedLiftGoalFields({
  lift,
  weightUnit,
  onChange,
}: TrackedLiftGoalFieldsProps) {
  const [targetValue, setTargetValue] = useState(
    lift.targetValue > 0 ? String(lift.targetValue) : '',
  )

  function updateGoalType(goalType: TrackedLiftGoalType) {
    onChange({
      goalType,
      ...(goalType === 'workingWeight' ? {} : { targetReps: undefined }),
    })
  }

  function updateTargetValue(value: string) {
    setTargetValue(value)
    if (value.trim() === '') return
    const numericValue = Number(value)
    if (Number.isFinite(numericValue)) onChange({ targetValue: numericValue })
  }

  return (
    <>
      <label className="flow-field">
        <span>Goal type</span>
        <select
          value={lift.goalType}
          onChange={(event) => updateGoalType(event.target.value as TrackedLiftGoalType)}
        >
          <option value="oneRepMax">Estimated 1RM</option>
          <option value="workingWeight">Working Weight</option>
          <option value="reps">Repetition Goal</option>
        </select>
      </label>

      <div className="onboarding-fields onboarding-fields--two">
        <label className="flow-field">
          <span>{targetLabel(lift.goalType)}</span>
          <div className="number-with-unit">
            <input
              inputMode={lift.goalType === 'reps' ? 'numeric' : 'decimal'}
              type="number"
              min={lift.goalType === 'reps' ? '1' : '0.1'}
              step={lift.goalType === 'reps' ? '1' : '0.1'}
              value={targetValue}
              onChange={(event) => updateTargetValue(event.target.value)}
              placeholder={lift.goalType === 'reps' ? '15' : '100'}
              required
            />
            <span>{lift.goalType === 'reps' ? 'reps' : weightUnit}</span>
          </div>
        </label>

        {lift.goalType === 'workingWeight' && (
          <label className="flow-field">
            <span>Target reps (optional)</span>
            <input
              inputMode="numeric"
              type="number"
              min="1"
              step="1"
              value={lift.targetReps ?? ''}
              onChange={(event) => {
                const value = event.target.value
                onChange({ targetReps: value === '' ? undefined : Number(value) })
              }}
              placeholder="5"
            />
          </label>
        )}
      </div>
      <label className="flow-field">
        <span>Target date (optional)</span>
        <input
          type="date"
          min={localDateString()}
          value={lift.targetDate ?? ''}
          onChange={(event) => onChange({
            targetDate: event.target.value || undefined,
          })}
        />
      </label>
    </>
  )
}
