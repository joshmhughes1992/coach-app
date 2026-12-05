import { beforeEach, describe, expect, it, vi } from 'vitest'
import { profileExists, saveProfile } from './profileService'

const supabaseMocks = vi.hoisted(() => ({
  from: vi.fn(),
  select: vi.fn(),
  eq: vi.fn(),
  maybeSingle: vi.fn(),
  upsert: vi.fn(),
}))

vi.mock('./supabase', () => ({
  supabase: { from: supabaseMocks.from },
}))

describe('profileService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    supabaseMocks.from.mockReturnValue({
      select: supabaseMocks.select,
      eq: supabaseMocks.eq,
      maybeSingle: supabaseMocks.maybeSingle,
      upsert: supabaseMocks.upsert,
    })
    supabaseMocks.select.mockReturnValue({ eq: supabaseMocks.eq })
    supabaseMocks.eq.mockReturnValue({ maybeSingle: supabaseMocks.maybeSingle })
    supabaseMocks.maybeSingle.mockResolvedValue({ data: null, error: null })
    supabaseMocks.upsert.mockResolvedValue({ error: null })
  })

  it('reports a completed profile by authenticated user id', async () => {
    supabaseMocks.maybeSingle.mockResolvedValue({
      data: { user_id: 'user-123', onboarding_completed: true },
      error: null,
    })

    await expect(profileExists('user-123')).resolves.toBe(true)
    expect(supabaseMocks.from).toHaveBeenCalledWith('profiles')
    expect(supabaseMocks.select).toHaveBeenCalledWith('user_id, onboarding_completed')
    expect(supabaseMocks.eq).toHaveBeenCalledWith('user_id', 'user-123')
  })

  it('reports an incomplete profile as not completed', async () => {
    supabaseMocks.maybeSingle.mockResolvedValue({
      data: { user_id: 'user-123', onboarding_completed: false },
      error: null,
    })

    await expect(profileExists('user-123')).resolves.toBe(false)
  })

  it('reports a profile with missing onboarding completion as not completed', async () => {
    supabaseMocks.maybeSingle.mockResolvedValue({
      data: { user_id: 'user-123', onboarding_completed: null },
      error: null,
    })

    await expect(profileExists('user-123')).resolves.toBe(false)
  })

  it('reports a missing profile row without treating it as an error', async () => {
    await expect(profileExists('user-123')).resolves.toBe(false)
  })

  it('upserts a completed profile with display name and onboarding completion', async () => {
    await saveProfile('user-123', '  Jordan Lee  ', true)

    expect(supabaseMocks.from).toHaveBeenCalledWith('profiles')
    expect(supabaseMocks.upsert).toHaveBeenCalledWith(
      {
        user_id: 'user-123',
        display_name: 'Jordan Lee',
        onboarding_completed: true,
      },
      { onConflict: 'user_id' },
    )
  })

  it('shows a friendly message when profile access is denied', async () => {
    supabaseMocks.maybeSingle.mockResolvedValue({
      data: null,
      error: { code: '42501' },
    })

    await expect(profileExists('user-123')).rejects.toThrow(
      'We could not access your profile. Please check your account permissions and try again.',
    )
  })

  it('shows a friendly message when saving fails', async () => {
    supabaseMocks.upsert.mockResolvedValue({
      error: { code: '42501' },
    })

    await expect(saveProfile('user-123', 'Jordan Lee', true)).rejects.toThrow(
      'We could not save your profile. Please check your account permissions and try again.',
    )
  })

  it('shows a friendly message when the profile check has no network connection', async () => {
    supabaseMocks.maybeSingle.mockRejectedValue(new TypeError('Failed to fetch'))

    await expect(profileExists('user-123')).rejects.toThrow(
      'We could not check your profile. Check your internet connection and try again.',
    )
  })

  it('shows a friendly message when profile creation has no network connection', async () => {
    supabaseMocks.upsert.mockRejectedValue(new TypeError('Failed to fetch'))

    await expect(saveProfile('user-123', 'Jordan Lee', true)).rejects.toThrow(
      'We could not save your profile. Check your internet connection and try again.',
    )
  })
})
