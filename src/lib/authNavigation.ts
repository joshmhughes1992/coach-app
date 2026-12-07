import { profileExists } from './profileService'
import { readOnboardingData } from './onboardingStorage'
import { readWorkoutHistory } from './workoutStorage'
import { isValidTrackedLiftGoal } from './liftProgress'
import type { WorkoutSession } from '../types/Workout'

export async function getAuthenticatedPath(userId: string, email: string | null) {
  const supabaseProfileCompleted = await profileExists(userId)
  if (!supabaseProfileCompleted || !email) return '/onboarding'

  let workouts: WorkoutSession[] = []
  try {
    workouts = readWorkoutHistory(email)
  } catch {
    // Workout history is optional evidence and cannot invalidate a valid profile.
  }

  try {
    const localProfile = readOnboardingData(email, workouts)
    const hasValidLocalProfile =
      localProfile?.completed === true &&
      localProfile.lifts.length > 0 &&
      localProfile.lifts.every(isValidTrackedLiftGoal)
    return hasValidLocalProfile ? '/dashboard' : '/onboarding'
  } catch {
    return '/onboarding'
  }
}
