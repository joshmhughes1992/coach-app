import type {
  BodyweightGoalProjection,
  GoalProjectionRange,
  StrengthGoalProjection,
} from './Analytics'

export type GoalMetricDirection = 'increase' | 'decrease'
export type GoalPlannerStrategy = 'conservative' | 'balanced' | 'aggressive'
export type PlannerConfidence = 'High' | 'Moderate' | 'Low'
export type GoalHealthStatus = 'Excellent' | 'Good' | 'Needs Attention' | 'At Risk'
export type GoalMilestoneStatus = 'reached' | 'next' | 'upcoming'

export type GoalPlannerMetric = {
  currentValue: number | null
  targetValue: number
  baselineValue?: number | null
  unit: string
  direction: GoalMetricDirection
  precision: number
  repetitionTarget?: number
}

export type GoalPlannerGoal = {
  id: string
  name: string
  category: string
  metric: GoalPlannerMetric
  targetDate?: string
  projection: StrengthGoalProjection | BodyweightGoalProjection | GoalProjectionRange
}

export type GoalMilestone = {
  id: string
  value: number
  projectedDate: string | null
  status: GoalMilestoneStatus
}

export type GoalActionRecommendation = {
  id: string
  title: string
  whyThisMatters: string
  expectedImpact: string
  impactPoints: number | null
  recommendationConfidence: PlannerConfidence
  confidenceReason: string
}

export type GoalHealthFactor = {
  name: string
  score: number | null
  explanation: string
}

export type GoalHealthAssessment = {
  status: GoalHealthStatus
  score: number | null
  factors: GoalHealthFactor[]
  explanation: string
}

export type MonthlyGoalReview = {
  progressChange: string
  confidenceChange: string
  timelineChange: string
  recommendationChanges: string[]
  periodDescription: string
}
