import type { TrackedLiftGoal, TrackedLiftGoalType } from '../types/Exercise'
import type { WeightUnit } from '../types/Goals'

export function formatGoalValue(
  goal: Pick<TrackedLiftGoal, 'goalType' | 'targetReps'>,
  value: number,
  weightUnit: WeightUnit,
) {
  const formattedValue = Number.isInteger(value) ? String(value) : Number(value.toFixed(1)).toString()
  if (goal.goalType === 'reps') return `${formattedValue} reps`
  const weight = `${formattedValue} ${weightUnit}`
  return goal.goalType === 'workingWeight' && goal.targetReps !== undefined
    ? `${weight} × ${goal.targetReps}`
    : weight
}

export function goalTypeLabel(goalType: TrackedLiftGoalType) {
  if (goalType === 'oneRepMax') return 'Estimated 1RM'
  if (goalType === 'workingWeight') return 'Working Weight'
  return 'Repetition Goal'
}
