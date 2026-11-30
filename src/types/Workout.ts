import type { WeightUnit } from './Goals'

export type EffortRating = 'green' | 'amber' | 'red'

export type WorkoutEntry = {
  id: string
  exerciseName: string
  weight: string
  reps: string
  sets: string
  effort: EffortRating
  notes: string
}

export type WorkoutSession = {
  id: string
  date: string
  weightUnit: WeightUnit
  bodyweight?: string
  entries: WorkoutEntry[]
  createdAt: string
}
