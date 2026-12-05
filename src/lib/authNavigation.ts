import { profileExists } from './profileService'
import { readOnboardingData } from './onboardingStorage'
import { readWorkoutHistory } from './workoutStorage'
import { isValidTrackedLiftGoal } from './liftProgress'

export async function getAuthenticatedPath(userId: string, email: string | null) {
  const supabaseProfileCompleted = await profileExists(userId)
  if (!supabaseProfileCompleted || !email) return '/onboarding'

  try {
    const workouts = readWorkoutHistory(email)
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
