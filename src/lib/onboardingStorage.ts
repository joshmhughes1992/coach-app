import type { GoalHistoryEntry, TrackedLiftGoal, TrackedLiftGoalType } from '../types/Exercise'
import type { TrainingExperience } from '../types/Goals'
import type { Profile } from '../types/Profile'
import type { WorkoutSession } from '../types/Workout'
import {
  DEFAULT_PRIVACY_SETTINGS,
  isBenchmarkProfile,
  isPrivacySettings,
} from '../types/Privacy'
import { isISODate } from './goalDates'
import { getTrackedLiftProgress } from './liftProgress'
import { getAgeProfileFields, normalizeDateOfBirth } from './age'

export const LIFT_PRESETS = [
  'Bench Press',
  'Back Squat',
  'Deadlift',
  'Overhead Press',
  'Barbell Row',
] as const

export const MAX_TRACKED_LIFTS = 4

type LegacyLift = {
  id: string
  exerciseName: string
  currentWeight: string
  targetWeight: string
}

type StoredLift = TrackedLiftGoal | LegacyLift
type StoredProfile = Omit<
  Profile,
  'lifts' | 'archivedLifts' | 'age' | 'isAdultUser' | 'enableBodyweightFeatures'
> & {
  age?: number | null
  isAdultUser?: boolean
  enableBodyweightFeatures?: boolean
  lifts: StoredLift[]
  archivedLifts?: StoredLift[]
}

export function getOnboardingStorageKey(email: string) {
  return `strength-coach:onboarding:v1:${encodeURIComponent(email.trim().toLowerCase())}`
}

function storageKey(email: string) {
  return getOnboardingStorageKey(email)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isGoalType(value: unknown): value is TrackedLiftGoalType {
  return value === 'oneRepMax' || value === 'workingWeight' || value === 'reps'
}

function isTrainingExperience(value: unknown): value is TrainingExperience {
  return value === 'beginner' || value === 'intermediate' || value === 'advanced'
}

function isGoalHistoryEntry(value: unknown): value is GoalHistoryEntry {
  if (!isRecord(value)) return false
  return (
    typeof value.achievedDate === 'string' &&
    isGoalType(value.goalType) &&
    typeof value.targetValue === 'number' &&
    Number.isFinite(value.targetValue) &&
    value.targetValue >= 0 &&
    (value.targetReps === undefined ||
      (typeof value.targetReps === 'number' &&
        Number.isInteger(value.targetReps) &&
        value.targetReps > 0)) &&
    (value.targetDate === undefined ||
      (typeof value.targetDate === 'string' && isISODate(value.targetDate)))
  )
}

function isTrackedLiftGoal(value: unknown): value is TrackedLiftGoal {
  if (!isRecord(value)) return false
  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    isGoalType(value.goalType) &&
    typeof value.targetValue === 'number' &&
    Number.isFinite(value.targetValue) &&
    value.targetValue >= 0 &&
    (value.targetReps === undefined ||
      (typeof value.targetReps === 'number' &&
        Number.isInteger(value.targetReps) &&
        value.targetReps > 0)) &&
    (value.targetDate === undefined ||
      (typeof value.targetDate === 'string' && isISODate(value.targetDate))) &&
    (value.goalType === 'workingWeight' || value.targetReps === undefined) &&
    (value.completedAt === undefined || typeof value.completedAt === 'string') &&
    (value.goalPromptDismissed === undefined || typeof value.goalPromptDismissed === 'boolean') &&
    Array.isArray(value.history) &&
    value.history.every(isGoalHistoryEntry)
  )
}

function isLegacyLift(value: unknown): value is LegacyLift {
  if (!isRecord(value)) return false
  return (
    typeof value.id === 'string' &&
    typeof value.exerciseName === 'string' &&
    typeof value.currentWeight === 'string' &&
    Number.isFinite(Number(value.currentWeight)) &&
    Number(value.currentWeight) >= 0 &&
    typeof value.targetWeight === 'string' &&
    Number.isFinite(Number(value.targetWeight)) &&
    Number(value.targetWeight) >= 0
  )
}

function isStoredLift(value: unknown): value is StoredLift {
  return isTrackedLiftGoal(value) || isLegacyLift(value)
}

function isOnboardingData(value: unknown): value is StoredProfile {
  if (!isRecord(value)) return false
  return (
    typeof value.fullName === 'string' &&
    typeof value.dateOfBirth === 'string' &&
    (value.age === undefined || value.age === null ||
      (typeof value.age === 'number' && Number.isInteger(value.age) && value.age >= 0)) &&
    (value.isAdultUser === undefined || typeof value.isAdultUser === 'boolean') &&
    (value.enableBodyweightFeatures === undefined || typeof value.enableBodyweightFeatures === 'boolean') &&
    (value.trainingExperience === undefined || isTrainingExperience(value.trainingExperience)) &&
    (value.benchmarkProfile === undefined ||
      value.benchmarkProfile === null ||
      isBenchmarkProfile(value.benchmarkProfile)) &&
    (value.privacySettings === undefined || isPrivacySettings(value.privacySettings)) &&
    typeof value.trackBodyweight === 'boolean' &&
    typeof value.currentBodyweight === 'string' &&
    typeof value.targetBodyweight === 'string' &&
    (value.bodyweightTargetDate === undefined ||
      (typeof value.bodyweightTargetDate === 'string' &&
        (value.bodyweightTargetDate === '' || isISODate(value.bodyweightTargetDate)))) &&
    (value.weightUnit === 'kg' || value.weightUnit === 'lbs') &&
    Array.isArray(value.lifts) &&
    value.lifts.length <= MAX_TRACKED_LIFTS &&
    value.lifts.every(isStoredLift) &&
    typeof value.completed === 'boolean' &&
    (value.archivedLifts === undefined ||
      (Array.isArray(value.archivedLifts) && value.archivedLifts.every(isStoredLift)))
  )
}

function migrateLegacyLift(lift: LegacyLift): TrackedLiftGoal {
  return {
    id: lift.id,
    name: lift.exerciseName,
    goalType: 'oneRepMax',
    targetValue: Number(lift.currentWeight),
    history: [],
  }
}

export function readOnboardingData(
  email: string,
  sessions: WorkoutSession[] = [],
): Profile | null {
  const serialized = localStorage.getItem(storageKey(email))
  if (!serialized) return null

  let value: unknown
  try {
    value = JSON.parse(serialized)
  } catch {
    throw new Error('Your saved profile data could not be read. Please clear it and try again.')
  }

  if (!isOnboardingData(value)) {
    throw new Error('Your saved profile data is invalid. Please clear it and start again.')
  }

  const legacyLifts = value.lifts.map(isLegacyLift)
  const privacySettings = value.privacySettings ?? DEFAULT_PRIVACY_SETTINGS
  const benchmarkProfile = privacySettings.storeBenchmarkProfile
    ? value.benchmarkProfile ?? null
    : null
  const dateOfBirth = normalizeDateOfBirth(value.dateOfBirth)
  const ageProfileFields = getAgeProfileFields(dateOfBirth)
  const enableBodyweightFeatures = ageProfileFields.isAdultUser
    ? value.enableBodyweightFeatures ?? true
    : false
  let profile: Profile = {
    fullName: value.fullName,
    dateOfBirth,
    ...ageProfileFields,
    enableBodyweightFeatures,
    trainingExperience: value.trainingExperience ?? 'intermediate',
    benchmarkProfile,
    privacySettings,
    trackBodyweight: ageProfileFields.isAdultUser && enableBodyweightFeatures,
    currentBodyweight: value.currentBodyweight,
    targetBodyweight: value.targetBodyweight,
    bodyweightTargetDate: value.bodyweightTargetDate ?? '',
    weightUnit: value.weightUnit,
    completed: value.completed,
    lifts: value.lifts.map((lift) => (
      isLegacyLift(lift) ? migrateLegacyLift(lift) : lift
    )),
    archivedLifts: (value.archivedLifts ?? []).map((lift) => (
      isLegacyLift(lift) ? migrateLegacyLift(lift) : lift
    )),
  }

  if (legacyLifts.some(Boolean) && sessions.length > 0) {
    const progress = getTrackedLiftProgress(sessions, profile)
    profile = {
      ...profile,
      lifts: profile.lifts.map((lift, index) => {
        const currentValue = progress[index]?.currentValue
        return legacyLifts[index] && currentValue !== null && currentValue !== undefined
          ? { ...lift, targetValue: currentValue }
          : lift
      }),
    }
  }

  if (
    legacyLifts.some(Boolean) ||
    value.trainingExperience === undefined ||
    value.benchmarkProfile === undefined ||
    value.privacySettings === undefined ||
    (value.benchmarkProfile !== null && !privacySettings.storeBenchmarkProfile) ||
    value.dateOfBirth !== dateOfBirth ||
    value.age !== profile.age ||
    value.isAdultUser !== profile.isAdultUser ||
    value.enableBodyweightFeatures !== profile.enableBodyweightFeatures ||
    value.trackBodyweight !== profile.trackBodyweight ||
    'goalMetric' in value
  ) {
    saveOnboardingData(email, profile)
  }
  return profile
}

export function saveOnboardingData(email: string, data: Profile) {
  if (data.lifts.length > MAX_TRACKED_LIFTS) {
    throw new Error(`A profile can track no more than ${MAX_TRACKED_LIFTS} primary lifts.`)
  }
  const dateOfBirth = normalizeDateOfBirth(data.dateOfBirth)
  const ageProfileFields = getAgeProfileFields(dateOfBirth)
  const enableBodyweightFeatures = ageProfileFields.isAdultUser && data.enableBodyweightFeatures
  const profile = {
    ...data,
    archivedLifts: data.archivedLifts ?? [],
    dateOfBirth,
    ...ageProfileFields,
    enableBodyweightFeatures,
    trackBodyweight: enableBodyweightFeatures,
    ...(!data.privacySettings.storeBenchmarkProfile ? { benchmarkProfile: null } : {}),
  }
  localStorage.setItem(storageKey(email), JSON.stringify(profile))
}

export function deleteOnboardingData(email: string) {
  localStorage.removeItem(storageKey(email))
}
