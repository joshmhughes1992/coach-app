export type WeightUnit = 'kg' | 'lbs'
export type TrainingExperience = 'beginner' | 'intermediate' | 'advanced'

export type BodyweightGoal = {
  trackBodyweight: boolean
  currentBodyweight: string
  targetBodyweight: string
  bodyweightTargetDate: string
  weightUnit: WeightUnit
}
