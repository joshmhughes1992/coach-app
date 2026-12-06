import type { TrainingExperience, WeightUnit } from './Goals'
import type { TrackedLiftGoal } from './Exercise'
import type { EffortRating } from './Workout'

export type RecommendationKind = 'progress' | 'maintain' | 'reminder' | 'bodyweight' | 'goal'

export type CoachRecommendation = {
  id: string
  kind: RecommendationKind
  title: string
  message: string
}

export type BodyweightMeasurement = {
  date: string
  weight: number
  weightUnit: WeightUnit
  createdAt: string
}

export type ExercisePerformance = {
  date: string
  createdAt: string
  exerciseName: string
  effort: EffortRating
  weight: number
  weightUnit: WeightUnit
}

export type RepMaxPerformance = {
  exerciseId: string
  exerciseName: string
  best1RM: number | null
  best3RM: number | null
  best5RM: number | null
}

export type TrackedLiftProgress = TrackedLiftGoal & {
  currentValue: number | null
  isGoalAchieved: boolean
  achievementDate?: string
  best1RM: number | null
  best3RM: number | null
  best5RM: number | null
}

export type GoalConfidenceLabel =
  | 'Very Likely'
  | 'Likely'
  | 'Challenging'
  | 'Aggressive'
  | 'Very Unlikely'

export type GoalProjectionRange = {
  bestCaseDate: string | null
  likelyDate: string | null
  conservativeDate: string | null
  projectedCompletionDate: string | null
  confidencePercent: number | null
  confidenceLabel: GoalConfidenceLabel | 'No target date' | 'Unavailable'
  targetDate?: string
}

export type StrengthGoalProjection = GoalProjectionRange & {
  rates: {
    days30: number | null
    days60: number | null
    days90: number | null
  }
  currentRatePerMonth: number | null
  likelyRatePerMonth: number | null
  bestRatePerMonth: number | null
  conservativeRatePerMonth: number | null
  requiredRatePerMonth: number | null
  consistencyFactor: number
  readinessFactor: number
  goalSizeFactor: number
  benchmarkRateFactor: number
  monthsRemaining: number | null
  daysAheadOfSchedule: number | null
  readiness: 'ready' | 'steady' | 'caution' | 'unknown'
  experienceLevel: TrainingExperience
  historicalDataWeight: number
  sessionsIn90Days: number
  goalHistoryEntriesUsed: number
  benchmarkLevel: StrengthBenchmarkLevel | null
  benchmarkRatio: number | null
  benchmarkStandard: 'male' | 'female' | 'neutral' | null
  benchmarkProfileApplied: boolean
  factorsUsed: ProjectionFactor[]
  insight: string
}

export type StrengthBenchmarkLevel = 'Developing' | 'Intermediate' | 'Advanced' | 'High strength'

export type ProjectionFactor =
  | 'Training Experience'
  | 'Historical Progression'
  | 'Goal History'
  | 'Training Consistency'
  | 'Effort-based Projection Factor'
  | 'Goal Timeline'
  | 'Bodyweight Ratio'
  | 'Benchmark Comparison'

export type BodyweightGoalProjection = GoalProjectionRange & {
  currentWeight: number | null
  targetWeight: number | null
  weeklyChangeRequired: number | null
  weeklyChangeRequiredKg: number | null
  direction: 'loss' | 'gain' | 'maintain'
  safetyLevel: BodyweightSafetyLevel
  safetyMessage: string
  suggestedTargetDate: string | null
  exceedsRecommendedRate: boolean
  insight: string
}

export type BodyweightSafetyLevel = 'safe' | 'moderate' | 'high' | 'unavailable'

export type BodyweightGoalSafety = {
  currentWeight: number | null
  targetWeight: number | null
  weeklyChangeRequired: number | null
  weeklyChangeRequiredKg: number | null
  direction: 'loss' | 'gain' | 'maintain'
  level: BodyweightSafetyLevel
  message: string
  targetDate?: string
  suggestedTargetDate?: string
}
