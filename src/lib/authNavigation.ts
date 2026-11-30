import { profileExists } from './profileService'

export async function getAuthenticatedPath(userId: string) {
  return await profileExists(userId) ? '/dashboard' : '/onboarding'
}
