import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { describe, expect, it, beforeEach, vi } from 'vitest'
import { AuthContext, type AuthContextValue } from '../auth/context'
import { AppRoutes } from '../App'
import { CoachingTransparencyPage } from './CoachingTransparencyPage'
import { DashboardPage } from './DashboardPage'
import { GoalPlannerPage } from './GoalPlannerPage'
import { OnboardingPage } from './OnboardingPage'
import { PrivacySettingsPage } from './PrivacySettingsPage'
import { canUseBodyweightFeatures } from '../lib/age'
import { readBodyweightLog, saveBodyweightLog } from '../lib/bodyweightStorage'
import { readOnboardingData, saveOnboardingData } from '../lib/onboardingStorage'
import { getTargetDateAfterDuration } from '../lib/goalDates'
import {
  adultUser,
  bodyweightMeasurements,
  performanceFocusedAdult,
  TEST_EMAIL,
  youthUser,
} from '../test/fixtures/users'

const profileServiceMocks = vi.hoisted(() => ({
  profileExists: vi.fn(),
  saveProfile: vi.fn(),
}))

vi.mock('../lib/profileService', () => ({
  profileExists: profileServiceMocks.profileExists,
  saveProfile: profileServiceMocks.saveProfile,
}))

const authValue = {
  user: {
    id: 'test-user',
    app_metadata: {},
    user_metadata: {},
    aud: 'authenticated',
    created_at: '2026-01-01T00:00:00.000Z',
    email: TEST_EMAIL,
  },
  session: null,
  email: TEST_EMAIL,
  isLoading: false,
  initializationError: null,
  signInWithPassword: async () => ({ user: null, session: null, error: null }),
  signUpWithPassword: async () => ({ user: null, session: null, error: null }),
  sendMagicLink: async () => null,
  sendPasswordResetEmail: async () => null,
  updatePassword: async () => null,
  retrySessionInitialization: async () => undefined,
  isPasswordRecovery: false,
  signInWithGoogle: async () => null,
  signOut: async () => null,
} satisfies AuthContextValue

function renderWithAuth(ui: ReactNode, initialEntry = '/') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AuthContext.Provider value={authValue}>{ui}</AuthContext.Provider>
    </MemoryRouter>,
  )
}

function dateOfBirthForAge(age: number) {
  const today = new Date()
  const year = today.getFullYear() - age
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

async function reachKeyExercises(user: ReturnType<typeof userEvent.setup>) {
  const hasSavedProfile = Boolean(readOnboardingData(TEST_EMAIL))
  if (!hasSavedProfile) {
    await user.type(screen.getByLabelText('Full name'), 'Alex Morgan')
    fireEvent.change(screen.getByLabelText(/Date of birth/), {
      target: { value: dateOfBirthForAge(18) },
    })
  }
  await user.click(screen.getByRole('button', { name: /^Continue/ }))
  if (!hasSavedProfile) {
    await user.type(screen.getByLabelText(/Current bodyweight/), '80')
    await user.type(screen.getByLabelText(/Target bodyweight/), '75')
  }
  await user.click(screen.getByRole('button', { name: /^Continue/ }))
}

function LocationProbe() {
  const location = useLocation()
  return <output aria-label="Current route">{location.pathname}</output>
}

describe('performance-focused experience', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    profileServiceMocks.profileExists.mockResolvedValue(false)
    profileServiceMocks.saveProfile.mockResolvedValue(undefined)
  })

  it('offers adult onboarding choices and removes bodyweight prompts in performance-focused mode', async () => {
    const user = userEvent.setup()
    renderWithAuth(<OnboardingPage />)

    await user.type(screen.getByLabelText('Full name'), 'Alex Morgan')
    fireEvent.change(screen.getByLabelText(/Date of birth/), {
      target: { value: adultUser.dateOfBirth },
    })
    await user.click(screen.getByRole('button', { name: /Continue/ }))

    expect(screen.queryByText('Intended audience')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Step 2 of 3')).toHaveTextContent('Training focus')
    expect(screen.getByLabelText(/Full Coaching Experience/)).toBeChecked()
    expect(canUseBodyweightFeatures(readOnboardingData(TEST_EMAIL))).toBe(true)
    expect(screen.queryByText('Track bodyweight')).not.toBeInTheDocument()
    expect(screen.getByLabelText(/Current bodyweight/)).toBeInTheDocument()
    await user.click(screen.getByLabelText(/Performance Focused Experience/))
    expect(screen.queryByText('Track bodyweight')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Current bodyweight')).not.toBeInTheDocument()

    await user.click(screen.getByLabelText(/Full Coaching Experience/))
    expect(screen.getByLabelText(/Current bodyweight/)).toBeInTheDocument()
    await user.type(screen.getByLabelText(/Current bodyweight/), '80')
    await user.type(screen.getByLabelText(/Target bodyweight/), '75')
    fireEvent.change(screen.getByLabelText('Target duration'), { target: { value: '4' } })
    await user.selectOptions(screen.getByLabelText('Target duration unit'), 'months')

    const expectedTargetDate = getTargetDateAfterDuration(4, 'months')
    expect(screen.getByText(/Estimated target:/)).toHaveTextContent(
      new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric', timeZone: 'UTC' })
        .format(new Date(`${expectedTargetDate}T00:00:00Z`)),
    )
    await user.click(screen.getByRole('button', { name: /Continue/ }))
    expect(readOnboardingData(TEST_EMAIL)?.bodyweightTargetDate).toBe(expectedTargetDate)
    expect(readOnboardingData(TEST_EMAIL)).toMatchObject({
      enableBodyweightFeatures: true,
      trackBodyweight: true,
    })
  })

  it('disables bodyweight coaching and tracking from the performance-focused choice', async () => {
    const user = userEvent.setup()
    renderWithAuth(<OnboardingPage />)

    await user.type(screen.getByLabelText('Full name'), 'Alex Morgan')
    fireEvent.change(screen.getByLabelText(/Date of birth/), {
      target: { value: dateOfBirthForAge(18) },
    })
    await user.click(screen.getByRole('button', { name: /^Continue/ }))
    await user.click(screen.getByLabelText(/Performance Focused Experience/))

    expect(screen.queryByText('Track bodyweight')).not.toBeInTheDocument()
    expect(screen.queryByLabelText(/Current bodyweight|Target bodyweight/)).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /^Continue/ }))

    expect(readOnboardingData(TEST_EMAIL)).toMatchObject({
      enableBodyweightFeatures: false,
      trackBodyweight: false,
    })
    expect(canUseBodyweightFeatures(readOnboardingData(TEST_EMAIL))).toBe(false)
  })

  it.each([13, 17])('allows age %i to continue without an age warning', async (age) => {
    const user = userEvent.setup()
    renderWithAuth(<OnboardingPage />)

    await user.type(screen.getByLabelText('Full name'), 'Jamie Morgan')
    fireEvent.change(screen.getByLabelText(/Date of birth/), {
      target: { value: dateOfBirthForAge(age) },
    })
    await user.click(screen.getByRole('button', { name: /^Continue/ }))

    expect(screen.getByText('Build performance habits')).toBeInTheDocument()
    expect(screen.getByText(
      'Profile protections and coaching settings have been configured automatically for your age group.',
    )).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByText(/intended for adults|under 18/i)).not.toBeInTheDocument()
    expect(screen.queryByLabelText(/Track bodyweight|Current bodyweight|Target bodyweight/))
      .not.toBeInTheDocument()
    expect(readOnboardingData(TEST_EMAIL)?.age).toBe(age)
    expect(readOnboardingData(TEST_EMAIL)?.enableBodyweightFeatures).toBe(false)
    expect(readOnboardingData(TEST_EMAIL)?.trackBodyweight).toBe(false)
  })

  it('blocks age 12 before saving a profile and offers only date review', async () => {
    const user = userEvent.setup()
    renderWithAuth(<OnboardingPage />)

    await user.type(screen.getByLabelText('Full name'), 'Jamie Morgan')
    fireEvent.change(screen.getByLabelText(/Date of birth/), {
      target: { value: dateOfBirthForAge(12) },
    })
    await user.click(screen.getByRole('button', { name: /^Continue/ }))

    const ageRequirement = screen.getByRole('dialog')
    expect(within(ageRequirement).getByRole('heading', { name: 'Minimum Age Requirement' }))
      .toBeInTheDocument()
    expect(ageRequirement).toHaveTextContent(
      'This application is available only to users aged 13 years and older.',
    )
    expect(within(ageRequirement).getByRole('button', { name: 'Review Date of Birth' }))
      .toBeInTheDocument()
    expect(within(ageRequirement).queryByRole('button', { name: /Continue/i }))
      .not.toBeInTheDocument()
    expect(readOnboardingData(TEST_EMAIL)).toBeNull()
    expect(screen.getByLabelText('Step 1 of 3')).toBeInTheDocument()

    await user.click(within(ageRequirement).getByRole('button', { name: 'Review Date of Birth' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByLabelText(/Date of birth/)).toHaveFocus()
    expect(readOnboardingData(TEST_EMAIL)).toBeNull()
  })

  it('allows age 18 to continue with full coaching and no age warning', async () => {
    const user = userEvent.setup()
    renderWithAuth(<OnboardingPage />)

    await user.type(screen.getByLabelText('Full name'), 'Alex Morgan')
    fireEvent.change(screen.getByLabelText(/Date of birth/), {
      target: { value: dateOfBirthForAge(18) },
    })
    await user.click(screen.getByRole('button', { name: /^Continue/ }))

    expect(screen.getByLabelText(/Full Coaching Experience/)).toBeChecked()
    expect(screen.queryByText('Track bodyweight')).not.toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Training focus' })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByText(/intended for adults|under 18/i)).not.toBeInTheDocument()
    expect(screen.queryByText(
      'Profile protections and coaching settings have been configured automatically for your age group.',
    )).not.toBeInTheDocument()
    expect(readOnboardingData(TEST_EMAIL)).toMatchObject({
      age: 18,
      isAdultUser: true,
      enableBodyweightFeatures: true,
      trackBodyweight: true,
    })
    expect(canUseBodyweightFeatures(readOnboardingData(TEST_EMAIL))).toBe(true)
  })

  it('searches and quick-adds primary lifts, and supports custom lifts', async () => {
    const randomUuidDescriptor = Object.getOwnPropertyDescriptor(globalThis.crypto, 'randomUUID')
    Object.defineProperty(globalThis.crypto, 'randomUUID', {
      configurable: true,
      value: undefined,
    })
    const user = userEvent.setup()
    try {
      renderWithAuth(<OnboardingPage />)
      await reachKeyExercises(user)

      expect(screen.getByRole('heading', { name: 'Key Exercises' })).toBeInTheDocument()
      expect(screen.getByText('Choose up to 4 primary lifts you want the app to track closely.'))
        .toBeInTheDocument()
      expect(screen.getByText('These should be the exercises most important to your current training goals. You can still log and track other exercises later.'))
        .toBeInTheDocument()
      expect(screen.getByText('0 of 4 selected')).toBeInTheDocument()
      expect(screen.getByRole('heading', { name: 'Popular Strength Lifts' })).toBeInTheDocument()

      const searchResults = () => within(screen.getByRole('list', { name: 'Exercise search results' }))
      await user.type(screen.getByRole('searchbox', { name: 'Search exercises' }), 'dead')
      expect(searchResults().getByRole('button', { name: 'Add Deadlift' })).toBeEnabled()
      await user.click(searchResults().getByRole('button', { name: 'Add Deadlift' }))
      expect(screen.getByText('1 of 4 selected')).toBeInTheDocument()
      expect(within(screen.getByRole('list', { name: 'Selected primary lifts' })).getByText(/Deadlift/))
        .toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: 'Popular Strength Lifts' })).not.toBeInTheDocument()

      await user.type(screen.getByRole('textbox', { name: 'Custom exercise' }), 'Power Clean')
      await user.click(screen.getByRole('button', { name: 'Add custom' }))
      expect(screen.getByText('2 of 4 selected')).toBeInTheDocument()
      expect(within(screen.getByRole('list', { name: 'Selected primary lifts' })).getByText(/Power Clean/))
        .toBeInTheDocument()
    } finally {
      if (randomUuidDescriptor) {
        Object.defineProperty(globalThis.crypto, 'randomUUID', randomUuidDescriptor)
      } else {
        Reflect.deleteProperty(globalThis.crypto, 'randomUUID')
      }
    }
  })

  it('requires at least one primary lift before completing onboarding', async () => {
    const user = userEvent.setup()
    renderWithAuth(<OnboardingPage />)
    await reachKeyExercises(user)

    await user.click(screen.getByRole('button', { name: /Complete profile/ }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Select at least one primary lift to complete your profile.',
    )
    expect(readOnboardingData(TEST_EMAIL)).toMatchObject({ completed: false, lifts: [] })
  })

  it('shows a friendly error if the profile row cannot be saved', async () => {
    const user = userEvent.setup()
    saveOnboardingData(TEST_EMAIL, adultUser)
    profileServiceMocks.saveProfile.mockRejectedValueOnce(
      new Error('We could not save your profile. Check your internet connection and try again.'),
    )
    renderWithAuth(<OnboardingPage />)

    await reachKeyExercises(user)
    await user.click(screen.getByRole('button', { name: /Complete profile/ }))

    expect(profileServiceMocks.saveProfile).toHaveBeenCalledWith('test-user', 'Alex Morgan', true)
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'We could not save your profile. Check your internet connection and try again.',
    )
    expect(readOnboardingData(TEST_EMAIL)).toMatchObject({ completed: true })
  })

  it('disables new selections at four and immediately opens a slot after removal', async () => {
    const user = userEvent.setup()
    renderWithAuth(<OnboardingPage />)
    await reachKeyExercises(user)
    const searchResults = () => within(screen.getByRole('list', { name: 'Exercise search results' }))

    for (const lift of ['Bench Press', 'Back Squat', 'Deadlift', 'Overhead Press']) {
      await user.click(searchResults().getByRole('button', { name: `Add ${lift}` }))
    }

    expect(screen.getByText('4 of 4 selected')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Maximum of 4 primary lifts selected.')
    await user.type(screen.getByRole('searchbox', { name: 'Search exercises' }), 'barbell')
    expect(searchResults().getByRole('button', { name: 'Add Barbell Row' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Add custom' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Remove Bench Press' }))
    expect(screen.getByText('3 of 4 selected')).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(searchResults().getByRole('button', { name: 'Add Barbell Row' })).toBeEnabled()
  })

  it('preserves a removed lift and its goal history in the archive', async () => {
    const user = userEvent.setup()
    const history = [{
      achievedDate: '2026-10-15',
      goalType: 'oneRepMax' as const,
      targetValue: 100,
    }]
    saveOnboardingData(TEST_EMAIL, {
      ...adultUser,
      lifts: [{ ...adultUser.lifts[0], history }],
    })
    const { unmount } = renderWithAuth(<OnboardingPage />)
    await reachKeyExercises(user)

    await user.click(screen.getByRole('button', { name: 'Remove Bench Press' }))
    await user.click(
      within(screen.getByRole('list', { name: 'Exercise search results' }))
        .getByRole('button', { name: 'Add Back Squat' }),
    )
    await user.type(screen.getByRole('spinbutton', { name: /Target estimated 1RM/ }), '110')
    await user.click(screen.getByRole('button', { name: /Complete profile/ }))

    expect(readOnboardingData(TEST_EMAIL)?.lifts.map((lift) => lift.name)).toEqual(['Back Squat'])
    expect(readOnboardingData(TEST_EMAIL)?.archivedLifts?.[0]).toMatchObject({
      name: 'Bench Press',
      history,
    })

    unmount()
    renderWithAuth(<DashboardPage />)
    expect(screen.getByText('Back Squat')).toBeInTheDocument()
    expect(screen.queryByText('Bench Press')).not.toBeInTheDocument()
  })

  it('hides weight widgets but keeps strength goals and readiness for youth and performance-focused adults', () => {
    for (const profile of [youthUser, performanceFocusedAdult]) {
      saveOnboardingData(TEST_EMAIL, profile)
      const { unmount } = renderWithAuth(<DashboardPage />)

      expect(screen.getByText(profile === youthUser ? 'STRENGTH GOALS' : 'TRACKED LIFT GOALS'))
        .toBeInTheDocument()
      expect(screen.getByText(profile.lifts[0].name)).toBeInTheDocument()
      expect(screen.queryByText(/BODYWEIGHT GOAL|BODYWEIGHT TREND|BODYWEIGHT INSIGHTS/i))
        .not.toBeInTheDocument()
      expect(screen.queryByText(/Weight loss rate|Weight gain rate|Target weight/i))
        .not.toBeInTheDocument()
      if (profile === youthUser) {
        expect(screen.getByText('TRAINING CONSISTENCY')).toBeInTheDocument()
        expect(screen.getByText('READINESS TREND')).toBeInTheDocument()
        expect(screen.getByText(/Best 1RM/)).toBeInTheDocument()
      }

      unmount()
    }
  })

  it('retains bodyweight widgets for adults who select the full coaching experience', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    renderWithAuth(<DashboardPage />)

    expect(screen.getByText('BODYWEIGHT GOAL')).toBeInTheDocument()
    expect(screen.getByText('TRACKED LIFT GOALS')).toBeInTheDocument()
  })

  it('keeps strength goals in the planner while hiding bodyweight goals when disabled', () => {
    saveOnboardingData(TEST_EMAIL, performanceFocusedAdult)
    renderWithAuth(<GoalPlannerPage />)

    expect(screen.getByText('Make your next goal actionable')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Bench Press' })).toBeInTheDocument()
    expect(screen.queryByText(/bodyweight/i)).not.toBeInTheDocument()
    expect(screen.getByText('Milestones')).toBeInTheDocument()
  })

  it('includes bodyweight goals in the planner for adults using full coaching', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    renderWithAuth(<GoalPlannerPage />)

    expect(screen.getByRole('option', { name: /^Bodyweight$/i })).toBeInTheDocument()
  })

  it('explains why bodyweight coaching is disabled in transparency', () => {
    saveOnboardingData(TEST_EMAIL, performanceFocusedAdult)
    renderWithAuth(<CoachingTransparencyPage />)

    const notice = screen.getByText(/Bodyweight-Based Coaching/)
    expect(notice).toHaveTextContent('Disabled')
    expect(notice).toHaveTextContent(
      'This profile has elected to use a performance-focused coaching experience.',
    )
    expect(screen.queryByText(/Bodyweight Ratio/i)).not.toBeInTheDocument()
  })

  it('marks youth bodyweight coaching as unavailable in transparency', () => {
    saveOnboardingData(TEST_EMAIL, youthUser)
    renderWithAuth(<CoachingTransparencyPage />)

    const notice = screen.getAllByText(/Bodyweight-Based Coaching/)
      .find((element) => element.closest('li') !== null)
    expect(notice?.closest('li')).toHaveTextContent('Not Available')
    expect(notice?.closest('li')).toHaveTextContent(
      'Profile protections prioritize training performance, consistency, recovery, and strength development.',
    )
  })

  it('allows adult users to toggle the setting without deleting saved data', async () => {
    const user = userEvent.setup()
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveBodyweightLog(TEST_EMAIL, adultUser, bodyweightMeasurements)
    renderWithAuth(<PrivacySettingsPage />)

    const preference = screen.getByRole('checkbox', {
      name: 'Enable Bodyweight Tracking & Coaching',
    })
    expect(screen.getByRole('heading', { name: 'Training focus' })).toBeInTheDocument()
    expect(preference).toBeChecked()
    await user.click(preference)

    expect(screen.getByText('Weight-related features will be hidden from the application experience.'))
      .toBeInTheDocument()
    expect(readOnboardingData(TEST_EMAIL)?.enableBodyweightFeatures).toBe(false)
    expect(readOnboardingData(TEST_EMAIL)?.trackBodyweight).toBe(false)
    expect(canUseBodyweightFeatures({
      ...adultUser,
      enableBodyweightFeatures: false,
    })).toBe(false)
    expect(readBodyweightLog(TEST_EMAIL)).toHaveLength(2)

    await user.click(preference)
    expect(screen.getByRole('checkbox', {
      name: 'Enable Bodyweight Tracking & Coaching',
    })).toBeChecked()
    expect(readOnboardingData(TEST_EMAIL)?.enableBodyweightFeatures).toBe(true)
    expect(readOnboardingData(TEST_EMAIL)?.trackBodyweight).toBe(true)
    expect(canUseBodyweightFeatures(adultUser)).toBe(true)
    expect(readBodyweightLog(TEST_EMAIL)).toHaveLength(2)
  })

  it('locks the bodyweight preference for youth profiles', () => {
    saveOnboardingData(TEST_EMAIL, youthUser)
    renderWithAuth(<PrivacySettingsPage />)

    const preference = screen.getByRole('checkbox', {
      name: 'Enable Bodyweight Tracking & Coaching',
    })
    expect(preference).toBeDisabled()
    expect(preference).not.toBeChecked()
    expect(screen.getByRole('navigation', { name: 'Member navigation' }))
      .not.toHaveTextContent(/weight/i)
  })

  it.each(['/weight-goals', '/weight-history', '/weight-projections'])(
    'redirects direct bodyweight route %s to the dashboard',
    async (path) => {
      saveOnboardingData(TEST_EMAIL, youthUser)
      profileServiceMocks.profileExists.mockResolvedValue(true)
      renderWithAuth(
        <>
          <AppRoutes />
          <LocationProbe />
        </>,
        path,
      )

      await expect(screen.findByLabelText('Current route')).resolves.toHaveTextContent('/dashboard')
      expect(await screen.findByText('Welcome, Jamie.')).toBeInTheDocument()
    },
  )
})
