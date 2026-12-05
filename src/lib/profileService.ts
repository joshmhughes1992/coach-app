import { supabase } from './supabase'

function getProfileErrorMessage(error: { code?: string }, operation: 'load' | 'save') {
  if (error.code === '42501') {
    return operation === 'load'
      ? 'We could not access your profile. Please check your account permissions and try again.'
      : 'We could not save your profile. Please check your account permissions and try again.'
  }
  if (error.code === '23505') {
    return 'A profile for this account already exists. Please try signing in again.'
  }
  return operation === 'load'
    ? 'We could not check your profile. Check your internet connection and try again.'
    : 'We could not save your profile. Check your internet connection and try again.'
}

export async function profileExists(userId: string) {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('user_id, onboarding_completed')
      .eq('user_id', userId)
      .maybeSingle()

    if (error) {
      throw new Error(getProfileErrorMessage(error, 'load'))
    }

    return data?.onboarding_completed === true
  } catch (caughtError) {
    if (caughtError instanceof TypeError) {
      throw new Error(
        'We could not check your profile. Check your internet connection and try again.',
        { cause: caughtError },
      )
    }
    throw caughtError
  }
}

export async function saveProfile(
  userId: string,
  displayName: string,
  onboardingCompleted: boolean,
) {
  const normalizedDisplayName = displayName.trim()
  if (!normalizedDisplayName) {
    throw new Error('Enter your display name before saving your profile.')
  }

  try {
    const { error } = await supabase
      .from('profiles')
      .upsert(
        {
          user_id: userId,
          display_name: normalizedDisplayName,
          onboarding_completed: onboardingCompleted,
        },
        { onConflict: 'user_id' },
      )

    if (error) {
      throw new Error(getProfileErrorMessage(error, 'save'))
    }
  } catch (caughtError) {
    if (caughtError instanceof TypeError) {
      throw new Error(
        'We could not save your profile. Check your internet connection and try again.',
        { cause: caughtError },
      )
    }
    throw caughtError
  }
}
