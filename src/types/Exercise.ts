export type TrackedLiftGoalType = 'oneRepMax' | 'workingWeight' | 'reps'

export type GoalHistoryEntry = {
  achievedDate: string
  goalType: TrackedLiftGoalType
  targetValue: number
  targetReps?: number
  targetDate?: string
}

export type TrackedLiftGoal = {
  id: string
  name: string
  goalType: TrackedLiftGoalType
  targetValue: number
  targetReps?: number
  targetDate?: string
  completedAt?: string
  goalPromptDismissed?: boolean
  history: GoalHistoryEntry[]
}
