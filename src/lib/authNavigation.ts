import { readOnboardingData } from './onboardingStorage'
import { readWorkoutHistory } from './workoutStorage'

export function getAuthenticatedPath(email: string) {
  const workouts = readWorkoutHistory(email)
  const profile = readOnboardingData(email, workouts)
  return profile?.completed ? '/dashboard' : '/onboarding'
}
