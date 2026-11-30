import { useState, type FormEvent } from 'react'
import type { TrackedLiftProgress } from '../types/Analytics'
import type { WeightUnit } from '../types/Goals'
import {
  getSuggestedGoalTarget,
  type TrackedLiftGoalUpdate,
} from '../lib/liftProgress'
import { formatGoalValue, goalTypeLabel } from '../lib/goalFormatting'

type GoalAchievementCardProps = {
  progress: TrackedLiftProgress
  weightUnit: WeightUnit
  onAcceptSuggested: (update: TrackedLiftGoalUpdate) => void
  onKeepGoal: () => void
  onCreateCustom: (update: TrackedLiftGoalUpdate) => void
}

export function GoalAchievementCard({
  progress,
  weightUnit,
  onAcceptSuggested,
  onKeepGoal,
  onCreateCustom,
}: GoalAchievementCardProps) {
  const [isCustomizing, setIsCustomizing] = useState(false)
  const [customTargetValue, setCustomTargetValue] = useState('')
  const [customTargetReps, setCustomTargetReps] = useState('')
  const [customError, setCustomError] = useState('')
  const suggestedGoal = getSuggestedGoalTarget(progress, weightUnit)

  function handleCreateCustom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setCustomError('')
    const targetValue = Number(customTargetValue)
    const targetReps = customTargetReps === '' ? undefined : Number(customTargetReps)
    if (
      !Number.isFinite(targetValue) ||
      targetValue <= 0 ||
      (targetReps !== undefined && (!Number.isInteger(targetReps) || targetReps <= 0))
    ) {
      setCustomError('Enter a valid target before saving.')
      return
    }

    if (
      targetValue === progress.targetValue &&
      (progress.goalType !== 'workingWeight' || targetReps === progress.targetReps)
    ) {
      setCustomError('Choose a target that differs from the completed goal.')
      return
    }

    onCreateCustom({
      goalType: progress.goalType,
      targetValue,
      ...(progress.goalType === 'workingWeight' && targetReps !== undefined ? { targetReps } : {}),
    })
    setIsCustomizing(false)
  }

  return (
    <article className="goal-achievement-card">
      <div className="goal-achievement-heading">
        <span className="goal-complete-badge">✓ Goal Achieved</span>
        <span className="goal-achievement-type">{goalTypeLabel(progress.goalType)}</span>
      </div>
      <h2>{progress.name} target reached</h2>
      <p className="goal-achievement-values">
        {progress.currentValue === null
          ? '—'
          : formatGoalValue(progress, progress.currentValue, weightUnit)}
        {' / '}
        {formatGoalValue(progress, progress.targetValue, weightUnit)}
      </p>

      {progress.goalPromptDismissed ? (
        <p className="goal-achievement-kept">Your current goal is marked complete.</p>
      ) : (
        <>
          <div className="goal-achievement-next">
            <div>
              <p>What would you like to do next?</p>
              <span>
                Suggested goal: {formatGoalValue(
                  progress,
                  suggestedGoal.targetValue,
                  weightUnit,
                )}
              </span>
            </div>
            <div className="goal-achievement-actions">
              <button
                className="button button--primary"
                type="button"
                onClick={() => onAcceptSuggested(suggestedGoal)}
              >
                Increase goal
              </button>
              <button className="outline-action" type="button" onClick={onKeepGoal}>
                Keep current goal
              </button>
              <button
                className="outline-action"
                type="button"
                onClick={() => {
                  setCustomTargetValue('')
                  setCustomTargetReps(progress.targetReps?.toString() ?? '')
                  setCustomError('')
                  setIsCustomizing(true)
                }}
              >
                Create custom target
              </button>
            </div>
          </div>
          {isCustomizing && (
            <form className="goal-custom-form" onSubmit={handleCreateCustom}>
              <label className="flow-field">
                <span>New target {progress.goalType === 'reps' ? '(reps)' : `(${weightUnit})`}</span>
                <input
                  type="number"
                  inputMode={progress.goalType === 'reps' ? 'numeric' : 'decimal'}
                  min={progress.goalType === 'reps' ? '1' : '0.1'}
                  step={progress.goalType === 'reps' ? '1' : '0.1'}
                  value={customTargetValue}
                  onChange={(event) => setCustomTargetValue(event.target.value)}
                  required
                />
              </label>
              {progress.goalType === 'workingWeight' && (
                <label className="flow-field">
                  <span>Target reps (optional)</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="1"
                    step="1"
                    value={customTargetReps}
                    onChange={(event) => setCustomTargetReps(event.target.value)}
                    placeholder="5"
                  />
                </label>
              )}
              {customError && <p className="flow-error" role="alert">{customError}</p>}
              <div className="goal-custom-actions">
                <button className="button button--primary" type="submit">Save new goal</button>
                <button
                  className="outline-action"
                  type="button"
                  onClick={() => {
                    setIsCustomizing(false)
                    setCustomError('')
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </article>
  )
}
