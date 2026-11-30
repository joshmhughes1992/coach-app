import type { TrackedLiftGoal } from './Exercise'
import type { BodyweightGoal, TrainingExperience } from './Goals'
import type { BenchmarkProfile, PrivacySettings } from './Privacy'

export type Profile = {
  fullName: string
  dateOfBirth: string
  age: number | null
  isAdultUser: boolean
  enableBodyweightFeatures: boolean
  trainingExperience: TrainingExperience
  benchmarkProfile: BenchmarkProfile | null
  privacySettings: PrivacySettings
  lifts: TrackedLiftGoal[]
  archivedLifts?: TrackedLiftGoal[]
  completed: boolean
} & BodyweightGoal
