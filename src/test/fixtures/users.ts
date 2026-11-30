import type { BodyweightMeasurement } from '../../types/Analytics'
import type { Profile } from '../../types/Profile'
import type { WorkoutSession } from '../../types/Workout'
import { DEFAULT_PRIVACY_SETTINGS } from '../../types/Privacy'

export const TEST_TODAY = new Date('2026-11-30T12:00:00')
export const TEST_EMAIL = 'athlete@example.com'

const benchGoal = {
  id: 'bench-press',
  name: 'Bench Press',
  goalType: 'oneRepMax' as const,
  targetValue: 100,
  targetDate: '2027-07-01',
  history: [],
}

export const adultUser: Profile = {
  fullName: 'Alex Morgan',
  dateOfBirth: '1995-06-01',
  age: 31,
  isAdultUser: true,
  enableBodyweightFeatures: true,
  trainingExperience: 'intermediate',
  benchmarkProfile: null,
  privacySettings: { ...DEFAULT_PRIVACY_SETTINGS },
  trackBodyweight: true,
  currentBodyweight: '80',
  targetBodyweight: '75',
  bodyweightTargetDate: '2027-07-01',
  weightUnit: 'kg',
  lifts: [{ ...benchGoal, history: [] }],
  completed: true,
}

export const performanceFocusedAdult: Profile = {
  ...adultUser,
  enableBodyweightFeatures: false,
}

export const youthUser: Profile = {
  ...adultUser,
  fullName: 'Jamie Morgan',
  dateOfBirth: '2012-06-01',
  age: 14,
  isAdultUser: false,
  enableBodyweightFeatures: false,
}

export const boundaryAge17: Profile = {
  ...youthUser,
  dateOfBirth: '2009-06-01',
  age: 17,
}

export const boundaryAge12: Profile = {
  ...youthUser,
  dateOfBirth: '2014-11-30',
  age: 12,
}

export const boundaryAge13: Profile = {
  ...youthUser,
  dateOfBirth: '2013-11-30',
  age: 13,
}

export const boundaryAge18: Profile = {
  ...adultUser,
  dateOfBirth: '2008-06-01',
  age: 18,
}

export const boundaryAge19: Profile = {
  ...adultUser,
  dateOfBirth: '2007-06-01',
  age: 19,
}

export const bodyweightMeasurements: BodyweightMeasurement[] = [
  {
    date: '2026-11-20',
    weight: 80,
    weightUnit: 'kg',
    createdAt: '2026-11-20T12:00:00.000Z',
  },
  {
    date: '2026-11-28',
    weight: 80,
    weightUnit: 'kg',
    createdAt: '2026-11-28T12:00:00.000Z',
  },
]

export const workoutHistory: WorkoutSession[] = [
  {
    id: 'workout-bench',
    date: '2026-11-28',
    weightUnit: 'kg',
    entries: [{
      id: 'bench-entry',
      exerciseName: 'Bench Press',
      weight: '85',
      reps: '1',
      sets: '1',
      effort: 'green',
      notes: '',
    }],
    createdAt: '2026-11-28T12:00:00.000Z',
  },
]
