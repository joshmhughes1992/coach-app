import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { AuthError } from '@supabase/supabase-js'
import type { ReactNode } from 'react'
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { describe, expect, it, beforeEach, vi } from 'vitest'
import { AuthContext, type AuthContextValue } from '../auth/context'
import { AppRoutes } from '../App'
import { CoachingTransparencyPage } from './CoachingTransparencyPage'
import { DashboardPage } from './DashboardPage'
import { ExerciseDetailsPage } from './ExerciseDetailsPage'
import { GoalPlannerPage } from './GoalPlannerPage'
import { OnboardingPage } from './OnboardingPage'
import { PrivacySettingsPage } from './PrivacySettingsPage'
import { WorkoutsPage } from './WorkoutsPage'
import { canUseBodyweightFeatures } from '../lib/age'
import { getBodyweightStorageKey, readBodyweightLog, saveBodyweightLog } from '../lib/bodyweightStorage'
import { getOnboardingStorageKey, readOnboardingData, saveOnboardingData } from '../lib/onboardingStorage'
import { getWorkoutStorageKey, readWorkoutHistory, saveWorkoutHistory } from '../lib/workoutStorage'
import { getTargetDateAfterDuration } from '../lib/goalDates'
import {
  adultUser,
  bodyweightMeasurements,
  performanceFocusedAdult,
  TEST_EMAIL,
  workoutHistory,
  youthUser,
} from '../test/fixtures/users'
import type { WorkoutSession } from '../types/Workout'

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

function renderWithAuth(
  ui: ReactNode,
  initialEntry = '/',
  authOverrides: Partial<AuthContextValue> = {},
) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AuthContext.Provider value={{ ...authValue, ...authOverrides }}>{ui}</AuthContext.Provider>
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

function BrowserBackButton() {
  const navigate = useNavigate()
  return (
    <button type="button" onClick={() => navigate(-1)}>
      Browser back
    </button>
  )
}

function createWorkoutSession(
  id: string,
  date: string,
  entryCount: number,
  exercisePrefix = 'Exercise',
): WorkoutSession {
  return {
    id,
    date,
    weightUnit: 'kg',
    entries: Array.from({ length: entryCount }, (_, index) => ({
      id: `${id}-entry-${index}`,
      exerciseName: `${exercisePrefix} ${index + 1}`,
      weight: '80',
      reps: '8',
      sets: '3',
      effort: 'red',
      notes: `${id}-private-note`,
    })),
    createdAt: `${date}T12:00:00.000Z`,
  }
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

  it('hides weight widgets but keeps strength goals and effort history for youth and performance-focused adults', () => {
    for (const profile of [youthUser, performanceFocusedAdult]) {
      saveOnboardingData(TEST_EMAIL, profile)
      const { unmount } = renderWithAuth(<DashboardPage />)

      expect(screen.getByRole('heading', { name: 'Strength goals' })).toBeInTheDocument()
      expect(screen.queryByText(/Tracked Lift Goals/i)).not.toBeInTheDocument()
      expect(screen.getByText(profile.lifts[0].name)).toBeInTheDocument()
      expect(screen.queryByText(/BODYWEIGHT GOAL|BODYWEIGHT TREND|BODYWEIGHT INSIGHTS/i))
        .not.toBeInTheDocument()
      expect(screen.queryByText(/Weight loss rate|Weight gain rate|Target weight/i))
        .not.toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: 'Bodyweight check-in' })).not.toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: 'Progress over time' })).not.toBeInTheDocument()
      expect(screen.queryByText(/bodyweight goal date|bodyweight progress may be stalled/i))
        .not.toBeInTheDocument()
      if (profile === youthUser) {
        expect(screen.getByText('TRAINING CONSISTENCY')).toBeInTheDocument()
        expect(screen.getByRole('heading', { name: 'Training consistency' })).toBeInTheDocument()
        expect(screen.queryByText(/weekly training streak|streak/i)).not.toBeInTheDocument()
        expect(screen.getByRole('heading', { name: 'Effort trend' })).toBeInTheDocument()
        expect(screen.queryByText('READINESS TREND')).not.toBeInTheDocument()
      }

      unmount()
    }
  })

  it('shows the bounded recent-session consistency card only for youth profiles', () => {
    for (const profile of [adultUser, performanceFocusedAdult]) {
      saveOnboardingData(TEST_EMAIL, profile)
      const { unmount } = renderWithAuth(<DashboardPage />)
      expect(screen.queryByRole('heading', { name: 'Training consistency' })).not.toBeInTheDocument()
      expect(screen.queryByText('TRAINING CONSISTENCY')).not.toBeInTheDocument()
      unmount()
    }

    saveOnboardingData(TEST_EMAIL, youthUser)
    renderWithAuth(<DashboardPage />)
    const consistencyHeading = screen.getByRole('heading', { name: 'Training consistency' })
    const consistencyRegion = consistencyHeading.closest('article')
    expect(consistencyRegion).not.toBeNull()
    const summary = within(consistencyRegion as HTMLElement)
    expect(summary.getByText('No completed workouts in the last 30 days')).toBeInTheDocument()
    expect(summary.queryByText(/weekly training streak|streak|fitness|readiness|recovery|progress|keep showing|on track/i))
      .not.toBeInTheDocument()
  })

  it('uses singular and plural recent-session wording for youth consistency', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 6, 12))
    try {
      saveOnboardingData(TEST_EMAIL, youthUser)
      saveWorkoutHistory(TEST_EMAIL, [
        createWorkoutSession('single-workout', '2026-12-06', 1),
      ])
      const { unmount } = renderWithAuth(<DashboardPage />)
      const consistencyHeading = screen.getByRole('heading', { name: 'Training consistency' })
      const consistencyRegion = consistencyHeading.closest('article')
      expect(within(consistencyRegion as HTMLElement)
        .getByText('1 completed workout in the last 30 days')).toBeInTheDocument()
      unmount()

      saveWorkoutHistory(TEST_EMAIL, [
        createWorkoutSession('plural-one', '2026-12-06', 1),
        createWorkoutSession('plural-two', '2026-12-06', 1),
      ])
      renderWithAuth(<DashboardPage />)
      const pluralHeading = screen.getByRole('heading', { name: 'Training consistency' })
      const pluralRegion = pluralHeading.closest('article')
      expect(within(pluralRegion as HTMLElement)
        .getByText('2 completed workouts in the last 30 days')).toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('counts only the inclusive 30-calendar-day window and counts same-date sessions twice', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 6, 12))
    try {
      saveOnboardingData(TEST_EMAIL, youthUser)
      saveWorkoutHistory(TEST_EMAIL, [
        createWorkoutSession('today-one', '2026-12-06', 1),
        createWorkoutSession('today-two', '2026-12-06', 1),
        createWorkoutSession('day-29', '2026-11-07', 1),
        createWorkoutSession('day-30', '2026-11-06', 1),
        createWorkoutSession('future', '2026-12-07', 1),
        createWorkoutSession('older-backfill', '2026-10-01', 1),
      ])

      renderWithAuth(<DashboardPage />)
      const consistencyHeading = screen.getByRole('heading', { name: 'Training consistency' })
      const consistencyRegion = consistencyHeading.closest('article')
      expect(within(consistencyRegion as HTMLElement)
        .getByText('3 completed workouts in the last 30 days')).toBeInTheDocument()
      expect(within(consistencyRegion as HTMLElement).queryByText(/11 Nov|6 Nov|7 Dec|1 Oct/))
        .not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('uses account-keyed youth consistency and leaves Recent training unchanged', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 6, 12))
    try {
      const accountAEmail = 'youth-a@example.com'
      const accountBEmail = 'youth-b@example.com'
      saveOnboardingData(accountAEmail, youthUser)
      saveOnboardingData(accountBEmail, youthUser)
      saveWorkoutHistory(accountAEmail, [
        createWorkoutSession('a-today', '2026-12-06', 1, 'Account A Exercise'),
        createWorkoutSession('a-old', '2026-11-07', 1, 'Account A Old Exercise'),
      ])
      saveWorkoutHistory(accountBEmail, [
        createWorkoutSession('b-one', '2026-12-06', 1, 'Account B Exercise'),
        createWorkoutSession('b-two', '2026-12-05', 1, 'Account B Exercise'),
        createWorkoutSession('b-three', '2026-12-04', 1, 'Account B Exercise'),
      ])

      renderWithAuth(
        <DashboardPage />,
        '/dashboard',
        {
          email: accountAEmail,
          user: { ...authValue.user, email: accountAEmail },
        },
      )

      const consistencyHeading = screen.getByRole('heading', { name: 'Training consistency' })
      const consistencyRegion = consistencyHeading.closest('article')
      expect(within(consistencyRegion as HTMLElement)
        .getByText('2 completed workouts in the last 30 days')).toBeInTheDocument()
      expect(screen.queryByText(/Account B/)).not.toBeInTheDocument()

      const recentTraining = screen.getByRole('region', { name: 'Recent training' })
      expect(within(recentTraining).getByText('Latest workout')).toBeInTheDocument()
      expect(within(recentTraining).getByText('6 Dec 2026')).toBeInTheDocument()
      const latestBlock = within(recentTraining).getByText('Latest workout').closest('.recent-training-latest')
      expect(within(latestBlock as HTMLElement).getByText('1 exercise')).toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('renders a compact Strength goals summary with honest incomplete and target-date states', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    renderWithAuth(<DashboardPage />)

    const goalsRegion = screen.getByRole('region', { name: 'Primary summary' })
    const goalsHeading = within(goalsRegion).getByRole('heading', { name: 'Strength goals' })
    const goalsCard = goalsHeading.closest('article')
    expect(goalsCard).not.toBeNull()
    const summary = within(goalsCard as HTMLElement)
    expect(summary.getByRole('list')).toBeInTheDocument()
    expect(summary.getAllByRole('listitem')).toHaveLength(1)
    expect(summary.getByText('Bench Press')).toBeInTheDocument()
    expect(summary.getByText('Estimated 1RM')).toBeInTheDocument()
    expect(summary.getByText('— / 100 kg')).toBeInTheDocument()
    expect(summary.getByText('Target date: July 2027')).toBeInTheDocument()
    expect(summary.getByText('Log this exercise to see progress toward the goal.')).toBeInTheDocument()
    expect(summary.queryByText(/Best 1RM|30 days|Confidence|Factors used|Likely|Conservative/i))
      .not.toBeInTheDocument()
    expect(summary.getByRole('link', { name: 'View goal details' }))
      .toHaveAttribute('href', '/exercises/bench-press')
    expect(screen.queryByRole('heading', { name: 'Strength progress' })).not.toBeInTheDocument()
  })

  it('labels calculated rep-max records as estimates and preserves their numerical values', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveWorkoutHistory(TEST_EMAIL, workoutHistory)

    renderWithAuth(
      <Routes>
        <Route path="/exercises/:exerciseId" element={<ExerciseDetailsPage />} />
      </Routes>,
      '/exercises/bench-press',
    )

    const records = screen
      .getByText('Estimated 1RM', { selector: 'span' })
      .closest('.exercise-rep-maxes')
    expect(records).not.toBeNull()
    const recordSection = within(records as HTMLElement)
    expect(recordSection.getByText(/^Estimated 1RM/)).toHaveTextContent('85 kg')
    expect(recordSection.getByText(/^Estimated 3RM/)).toHaveTextContent('79.8 kg')
    expect(recordSection.getByText(/^Estimated 5RM/)).toHaveTextContent('75.3 kg')
    expect(recordSection.queryByText(/^Best 1RM\b/)).not.toBeInTheDocument()
    expect(recordSection.queryByText(/^Best 3RM\b/)).not.toBeInTheDocument()
    expect(recordSection.queryByText(/^Best 5RM\b/)).not.toBeInTheDocument()

    expect(screen.getByText(
      'Estimated from recorded load and repetitions. These are not confirmed lifts at those repetition counts.',
    ).closest('p')).not.toBeNull()

    const progressCard = screen.getByRole('progressbar', { name: 'Bench Press goal progress' })
    expect(progressCard).toHaveAttribute('aria-valuemin', '0')
    expect(progressCard).toHaveAttribute('aria-valuemax', '100')
    expect(progressCard).toHaveAttribute('aria-valuenow', '85')
    expect(screen.getByText('85% of target')).toBeInTheDocument()
  })

  it('omits Exercise Details progress indication when current performance is unavailable', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveWorkoutHistory(TEST_EMAIL, [])

    renderWithAuth(
      <Routes>
        <Route path="/exercises/:exerciseId" element={<ExerciseDetailsPage />} />
      </Routes>,
      '/exercises/bench-press',
    )

    expect(screen.queryByRole('progressbar', { name: 'Bench Press goal progress' })).not.toBeInTheDocument()
    expect(screen.getByText('Log this exercise to see progress toward the goal.')).toBeInTheDocument()
  })

  it('renders one compact row per supported goal and supports no-target-date and complete states', () => {
    const secondGoal = {
      id: 'back-squat',
      name: 'Back Squat',
      goalType: 'workingWeight' as const,
      targetValue: 120,
      targetReps: 5,
      history: [],
    }
    saveOnboardingData(TEST_EMAIL, {
      ...adultUser,
      lifts: [
        adultUser.lifts[0],
        secondGoal,
      ],
    })
    saveWorkoutHistory(TEST_EMAIL, [
      createWorkoutSession('bench-older', '2026-11-26', 1, 'Bench Press'),
      createWorkoutSession('squat-complete', '2026-11-27', 1, 'Back Squat'),
      createWorkoutSession('bench-latest', '2026-11-28', 1, 'Bench Press'),
    ])

    renderWithAuth(<DashboardPage />)

    const goalsHeading = screen.getByRole('heading', { name: 'Strength goals' })
    const goalsCard = goalsHeading.closest('article')
    const summary = within(goalsCard as HTMLElement)
    expect(summary.getAllByRole('listitem')).toHaveLength(2)
    expect(summary.getByText('Bench Press')).toBeInTheDocument()
    expect(summary.getByText('Back Squat')).toBeInTheDocument()
    expect(summary.getByText('No target date')).toBeInTheDocument()
  })

  it('uses existing achievement evidence for Goal complete and does not calculate a progress chart', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveWorkoutHistory(TEST_EMAIL, [
      {
        ...createWorkoutSession('bench-complete-one', '2026-11-27', 1, 'Bench Press'),
        entries: [{
          ...createWorkoutSession('bench-complete-one', '2026-11-27', 1, 'Bench Press').entries[0],
          exerciseName: 'Bench Press',
          weight: '100',
          reps: '1',
          effort: 'green',
        }],
      },
      {
        ...createWorkoutSession('bench-complete-two', '2026-11-28', 1, 'Bench Press'),
        entries: [{
          ...createWorkoutSession('bench-complete-two', '2026-11-28', 1, 'Bench Press').entries[0],
          exerciseName: 'Bench Press',
          weight: '100',
          reps: '1',
          effort: 'green',
        }],
      },
    ])
    renderWithAuth(<DashboardPage />)

    const goalsHeading = screen.getByRole('heading', { name: 'Strength goals' })
    const goalsCard = goalsHeading.closest('article')
    const summary = within(goalsCard as HTMLElement)
    expect(summary.getAllByText('Goal complete').length).toBeGreaterThan(0)
    expect(summary.getAllByText('✓ Goal Complete').length).toBeGreaterThan(0)
    expect(summary.queryByRole('progressbar')).not.toBeInTheDocument()
  })

  it('renders at most the current supported maximum of four strength goals', () => {
    const goals = Array.from({ length: 5 }, (_, index) => ({
      id: `lift-${index + 1}`,
      name: `Lift ${index + 1}`,
      goalType: 'oneRepMax' as const,
      targetValue: 100 + index,
      history: [],
    }))
    saveOnboardingData(TEST_EMAIL, {
      ...adultUser,
      lifts: goals.slice(0, 4),
    })

    renderWithAuth(<DashboardPage />)

    const goalsHeading = screen.getByRole('heading', { name: 'Strength goals' })
    const goalsCard = goalsHeading.closest('article')
    expect(within(goalsCard as HTMLElement).getAllByRole('listitem')).toHaveLength(4)
  })

  it('keeps adult Effort History intact without a Readiness card or action', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveWorkoutHistory(TEST_EMAIL, workoutHistory)
    renderWithAuth(<DashboardPage />)

    expect(screen.getByRole('heading', { name: 'Effort History' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Effort trend' })).not.toBeInTheDocument()
    expect(screen.queryByText('READINESS TREND')).not.toBeInTheDocument()
    expect(screen.queryByText(/Readiness:\s|Recovery caution|Effort-based Readiness/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: /readiness summary/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /readiness check-in/i })).not.toBeInTheDocument()
  })

  it('describes effort-derived projection evidence without genuine readiness or recovery claims', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveWorkoutHistory(TEST_EMAIL, workoutHistory)
    renderWithAuth(<CoachingTransparencyPage />)

    expect(screen.getAllByText(/does not collect a dedicated readiness check-in/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/does not measure recovery/i).length).toBeGreaterThan(0)
    expect(screen.queryByRole('heading', { name: 'Readiness Status' })).not.toBeInTheDocument()
    expect(screen.queryByText('Recovery Readiness')).not.toBeInTheDocument()
    expect(screen.queryByText('Recovery caution')).not.toBeInTheDocument()
  })

  it('retains bodyweight widgets for adults who select the full coaching experience', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    renderWithAuth(<DashboardPage />)

    expect(screen.getByRole('heading', { name: 'Bodyweight goal' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Strength goals' })).toBeInTheDocument()
  })

  it('uses non-clinical bodyweight target-rate wording for the highest coaching-alert state', () => {
    saveOnboardingData(TEST_EMAIL, {
      ...adultUser,
      currentBodyweight: '80',
      targetBodyweight: '50',
      bodyweightTargetDate: getTargetDateAfterDuration(1, 'weeks') ?? '',
    })
    renderWithAuth(<DashboardPage />)

    const goalHeading = screen.getByRole('heading', { name: 'Bodyweight goal' })
    const goalCard = goalHeading.closest('article')
    expect(goalCard).not.toBeNull()
    const bodyweightRegion = within(goalCard as HTMLElement)

    expect(bodyweightRegion.getByText('Target-rate check')).toBeInTheDocument()
    expect(bodyweightRegion.getByText('Above coaching guidance')).toBeInTheDocument()
    expect(bodyweightRegion.getByText(
      "Your target requires a faster weekly change than the app's general coaching guidance. Consider extending the timeline.",
    )).toBeInTheDocument()
    expect(bodyweightRegion.queryByText('Safety status')).not.toBeInTheDocument()
    expect(bodyweightRegion.queryByText('High risk')).not.toBeInTheDocument()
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
      'Profile protections prioritize training performance, consistency, and strength development.',
    )
  })

  it('offers a setup recovery action for missing local training details', async () => {
    const user = userEvent.setup()
    renderWithAuth(
      <>
        <DashboardPage />
        <Routes>
          <Route path="/onboarding" element={<h1>Build your profile</h1>} />
        </Routes>
      </>,
      '/dashboard',
    )

    expect(screen.getByRole('heading', {
      name: 'Training details are unavailable in this browser',
    })).toBeInTheDocument()
    await user.click(screen.getByRole('link', {
      name: 'Set up training details again',
    }))
    expect(screen.getByRole('heading', { name: 'Build your profile' })).toBeInTheDocument()
  })

  it('renders the V1.031 dashboard hierarchy and preserves welcome-name capitalization', () => {
    saveOnboardingData(TEST_EMAIL, {
      ...adultUser,
      fullName: 'mAcKenzie Morgan',
    })
    renderWithAuth(<DashboardPage />)

    expect(screen.getByRole('heading', { name: 'Welcome, mAcKenzie.' })).toBeInTheDocument()
    expect(screen.getByText('Your training profile is ready.')).toBeInTheDocument()
    expect(screen.queryByText('Your profile is ready. Keep showing up, and the strength will follow.')).not.toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Primary summary' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Supporting summary' })).toBeInTheDocument()
    const recentTrainingRegion = screen.getByRole('region', { name: 'Recent training' })
    expect(within(recentTrainingRegion).getAllByRole('heading', { name: 'Recent training' })).toHaveLength(1)
    expect(within(recentTrainingRegion).queryByText('TRAINING HISTORY')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Quick actions' })).toBeInTheDocument()
    const quickActionsRegion = screen.getByRole('heading', { name: 'Quick actions' }).closest('section')
    expect(quickActionsRegion).not.toBeNull()
    const quickActions = within(quickActionsRegion as HTMLElement).getAllByRole('link')
    expect(quickActions).toHaveLength(3)
    expect(quickActions.map((link) => link.textContent)).toEqual([
      'Log workout',
      'Plan goal actions',
      'How coaching works',
    ])
    expect(quickActions[0]).toHaveAttribute('href', '/workouts')
    expect(quickActions[1]).toHaveAttribute('href', '/goal-planner')
    expect(quickActions[2]).toHaveAttribute('href', '/coaching-transparency')
    expect(within(quickActionsRegion as HTMLElement).queryByRole('link', { name: 'Edit profile' }))
      .not.toBeInTheDocument()
    expect(within(quickActionsRegion as HTMLElement).queryByRole('link', { name: 'Goal action planner' }))
      .not.toBeInTheDocument()
    expect(within(quickActionsRegion as HTMLElement).queryByRole('link', { name: 'Why coaching?' }))
      .not.toBeInTheDocument()
    expect(within(quickActionsRegion as HTMLElement).queryByRole('link', { name: 'Start training' }))
      .not.toBeInTheDocument()
    expect(within(quickActionsRegion as HTMLElement).queryByRole('link', { name: 'Add past activity' }))
      .not.toBeInTheDocument()
    expect(within(quickActionsRegion as HTMLElement).queryByRole('link', { name: 'Plan future activity' }))
      .not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Today’s training' })).toBeInTheDocument()
    expect(screen.getByText('No planned training session yet.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Test Supabase Lift Insert' })).not.toBeInTheDocument()
    screen.getAllByRole('link', { name: 'Start training' })
      .forEach((link) => expect(link).toHaveAttribute('href', '/workouts'))
  })

  it('places one page h1 before all Dashboard card headings and keeps effort titles at h2', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveWorkoutHistory(TEST_EMAIL, workoutHistory)
    renderWithAuth(<DashboardPage />)

    const headings = screen.getAllByRole('heading')
    expect(headings.filter((heading) => heading.tagName === 'H1')).toHaveLength(1)
    const pageHeading = screen.getByRole('heading', { name: 'Welcome, Alex.' })
    expect(pageHeading.tagName).toBe('H1')
    expect(headings[0]).toBe(pageHeading)

    const effortHeading = screen.getByRole('heading', { name: 'Effort History' })
    expect(effortHeading.tagName).toBe('H2')
    expect(pageHeading.compareDocumentPosition(effortHeading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

    headings.forEach((heading) => {
      expect(Number(heading.tagName.slice(1))).toBeLessThanOrEqual(3)
    })
  })

  it('renders achieved goal cards as h2 headings below the page h1', () => {
    saveOnboardingData(TEST_EMAIL, {
      ...adultUser,
      lifts: [{
        ...adultUser.lifts[0],
        targetValue: 90,
      }],
    })
    saveWorkoutHistory(TEST_EMAIL, [
      {
        ...workoutHistory[0],
        id: 'workout-bench-two',
        date: '2026-11-29',
        entries: [{
          ...workoutHistory[0].entries[0],
          id: 'bench-entry-two',
          weight: '100',
          reps: '1',
        }],
      },
      {
        ...workoutHistory[0],
        entries: [{
          ...workoutHistory[0].entries[0],
          weight: '100',
          reps: '1',
        }],
      },
    ])
    renderWithAuth(<DashboardPage />)

    const pageHeading = screen.getByRole('heading', { name: 'Welcome, Alex.' })
    const goalHeading = screen.getByRole('heading', { name: 'Bench Press target reached' })
    expect(goalHeading.tagName).toBe('H2')
    expect(pageHeading.compareDocumentPosition(goalHeading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('uses a subordinate visible h2 for the youth Effort trend heading', () => {
    saveOnboardingData(TEST_EMAIL, youthUser)
    saveWorkoutHistory(TEST_EMAIL, workoutHistory)
    renderWithAuth(<DashboardPage />)

    const pageHeading = screen.getByRole('heading', { name: 'Welcome, Jamie.' })
    const effortHeading = screen.getByRole('heading', { name: 'Effort trend' })
    expect(pageHeading.tagName).toBe('H1')
    expect(effortHeading.tagName).toBe('H2')
  })

  it.each([
    ['Josh Hughes', 'Welcome, Josh.'],
    ['mAcKenzie Morgan', 'Welcome, mAcKenzie.'],
    ['  Josh   Hughes  ', 'Welcome, Josh.'],
    ['   Morgan   ', 'Welcome, Morgan.'],
    ['Jean-Luc Picard', 'Welcome, Jean-Luc.'],
    ["D'Arcy Morgan", "Welcome, D'Arcy."],
    ['MacLeod Morgan', 'Welcome, MacLeod.'],
  ])('preserves display capitalization and whitespace for %s', (fullName, heading) => {
    saveOnboardingData(TEST_EMAIL, {
      ...adultUser,
      fullName,
    })
    renderWithAuth(<DashboardPage />)

    expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument()
  })

  it.each(['', '   ', '\t\n'])(
    'renders a neutral welcome fallback for blank fullName %j',
    (fullName) => {
      saveOnboardingData(TEST_EMAIL, {
        ...adultUser,
        fullName,
      })
      renderWithAuth(<DashboardPage />)

      expect(screen.getByRole('heading', { name: 'Welcome.' })).toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: 'Welcome, athlete.' })).not.toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: 'Welcome, athlete@example.com.' })).not.toBeInTheDocument()
      expect(screen.getByText('Your training profile is ready.')).toBeInTheDocument()
    },
  )

  it.each([
    ['Full Coaching adult', adultUser],
    ['Performance Focused adult', performanceFocusedAdult],
    ['Youth', youthUser],
  ])('uses the neutral welcome sentence for %s profiles', (_label, profile) => {
    saveOnboardingData(TEST_EMAIL, profile)
    renderWithAuth(<DashboardPage />)

    expect(screen.getByText('Your training profile is ready.')).toBeInTheDocument()
    expect(screen.queryByText('Your profile is ready. Keep showing up, and the strength will follow.'))
      .not.toBeInTheDocument()
  })

  it('shows honest no-lift and no-workout states with a real next action', () => {
    saveOnboardingData(TEST_EMAIL, {
      ...adultUser,
      lifts: [],
    })
    renderWithAuth(<DashboardPage />)

    expect(screen.getByRole('heading', { name: 'Today’s training' })).toBeInTheDocument()
    expect(screen.getByText('No planned training session yet.')).toBeInTheDocument()
    expect(screen.getByText('No strength goals tracked yet. Add one when you’re ready.')).toBeInTheDocument()
    expect(screen.getByText('No training sessions recorded yet.')).toBeInTheDocument()
    const recentTraining = screen.getByRole('heading', { name: 'Recent training' }).closest('section')
    expect(recentTraining).not.toBeNull()
    expect(within(recentTraining as HTMLElement).getByRole('link', { name: 'Start training' }))
      .toHaveAttribute('href', '/workouts')
    expect(within(recentTraining as HTMLElement).queryByText('Latest workout')).not.toBeInTheDocument()
    expect(within(recentTraining as HTMLElement).queryByRole('list')).not.toBeInTheDocument()
    expect(screen.queryByText('View workout history')).not.toBeInTheDocument()
    expect(screen.queryByText('View training history')).not.toBeInTheDocument()
    const todaySection = screen.getByRole('heading', { name: 'Today’s training' }).closest('section')
    expect(within(todaySection as HTMLElement).getByRole('link', { name: 'Start training' }))
      .toHaveAttribute('href', '/workouts')
  })

  it('keeps Dashboard navigation on genuine native destinations', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveWorkoutHistory(TEST_EMAIL, workoutHistory)
    renderWithAuth(<DashboardPage />)

    const dashboardLinks = screen.getAllByRole('link')
    const hrefs = dashboardLinks.map((link) => link.getAttribute('href'))
    expect(hrefs).not.toContain('/weight-goals')
    expect(hrefs).not.toContain('/weight-history')
    expect(hrefs).not.toContain('/weight-projections')
    dashboardLinks.forEach((link) => {
      expect(link.tagName).toBe('A')
      expect(link).not.toHaveAttribute('href', '#')
    })

    expect(screen.getByRole('link', { name: 'View goal details' }))
      .toHaveAttribute('href', '/exercises/bench-press')
    expect(screen.getByRole('link', { name: 'View training history' }))
      .toHaveAttribute('href', '/workouts')

    const quickActions = screen.getByRole('heading', { name: 'Quick actions' }).closest('section')
    expect(within(quickActions as HTMLElement).getByRole('link', { name: 'Plan goal actions' }))
      .toHaveAttribute('href', '/goal-planner')
    expect(within(quickActions as HTMLElement).getByRole('link', { name: 'How coaching works' }))
      .toHaveAttribute('href', '/coaching-transparency')
  })

  it('scopes the no-effort-history state to the supporting Dashboard summary', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveWorkoutHistory(TEST_EMAIL, [])
    renderWithAuth(<DashboardPage />)

    const supportingSummary = screen.getByRole('region', { name: 'Supporting summary' })
    expect(within(supportingSummary).getByRole('heading', { name: 'Effort History' })).toBeInTheDocument()
    expect(within(supportingSummary)
      .getByText('Log a workout to start building your effort history.')).toBeInTheDocument()
    expect(within(supportingSummary).queryByText(/readiness|recovery|fatigue/i)).not.toBeInTheDocument()
  })

  it('preserves honest bodyweight no-check-in content for eligible adults', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveWorkoutHistory(TEST_EMAIL, [])
    saveBodyweightLog(TEST_EMAIL, adultUser, [])
    renderWithAuth(<DashboardPage />)

    const logRegion = screen.getByRole('region', { name: 'Bodyweight check-in' })
    expect(within(logRegion).getByRole('heading', { name: 'Bodyweight check-in' })).toBeInTheDocument()
    expect(within(logRegion).getByLabelText('Date')).toBeInTheDocument()
    const bodyweightInput = within(logRegion).getByLabelText(/Bodyweight \(kg\)/)
    expect(bodyweightInput).toBeInTheDocument()
    expect(bodyweightInput).toHaveAttribute('type', 'number')
    expect(bodyweightInput).toHaveAttribute('inputmode', 'decimal')
    expect(bodyweightInput).not.toHaveAttribute('placeholder')
    expect(within(logRegion).getByRole('button', { name: 'Save check-in' })).toBeEnabled()
    expect(within(logRegion).getByText('Recent check-ins')).toBeInTheDocument()
    expect(within(logRegion).getByText('Your bodyweight check-ins will appear here.')).toBeInTheDocument()

    const trendCard = screen.getByRole('heading', { name: 'Progress over time' }).closest('article')
    expect(trendCard).not.toBeNull()
    expect(within(trendCard as HTMLElement)
      .getByText('Add a check-in in the bodyweight log above to start your trend.')).toBeInTheDocument()
    expect(within(trendCard as HTMLElement).queryByRole('img')).not.toBeInTheDocument()
  })

  it('associates Bodyweight Log labels and useful instructions, and clears weight validation correctly', async () => {
    const user = userEvent.setup()
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveWorkoutHistory(TEST_EMAIL, [])
    saveBodyweightLog(TEST_EMAIL, adultUser, [])
    renderWithAuth(<DashboardPage />)

    const logRegion = screen.getByRole('region', { name: 'Bodyweight check-in' })
    const dateInput = within(logRegion).getByLabelText('Date')
    const weightInput = within(logRegion).getByLabelText('Bodyweight (kg)')
    expect(dateInput).toHaveAttribute('type', 'date')
    expect(weightInput).toHaveAttribute('type', 'number')
    expect(weightInput).toHaveAttribute('inputmode', 'decimal')
    expect(weightInput).not.toHaveAttribute('placeholder')
    expect(weightInput).toHaveAttribute('aria-describedby', 'bodyweight-log-instructions')

    fireEvent.submit(weightInput.closest('form') as HTMLFormElement)
    expect(weightInput).toHaveAttribute('aria-invalid', 'true')
    expect(weightInput).toHaveAttribute('aria-describedby')
    expect(within(logRegion).getByRole('alert'))
      .toHaveTextContent('Enter a bodyweight greater than zero.')
    expect(weightInput).toHaveAccessibleDescription(
      'Log your bodyweight separately from workout sessions. Enter a bodyweight greater than zero.',
    )

    await user.type(weightInput, '81')
    expect(weightInput).not.toHaveAttribute('aria-invalid')
    expect(weightInput).toHaveAttribute('aria-describedby', 'bodyweight-log-instructions')
    expect(within(logRegion).queryByRole('alert')).not.toBeInTheDocument()
  })

  it('announces a successful bodyweight save as status without moving focus', async () => {
    const user = userEvent.setup()
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveWorkoutHistory(TEST_EMAIL, [])
    saveBodyweightLog(TEST_EMAIL, adultUser, [])
    renderWithAuth(<DashboardPage />)

    const weightInput = screen.getByLabelText('Bodyweight (kg)')
    await user.type(weightInput, '81')
    const saveButton = screen.getByRole('button', { name: 'Save check-in' })
    await user.click(saveButton)

    expect(screen.getByRole('status')).toHaveTextContent('Bodyweight check-in saved.')
    expect(screen.queryByRole('alert', { name: 'Bodyweight check-in saved.' })).not.toBeInTheDocument()
    expect(saveButton).toHaveFocus()
  })

  it('programmatically describes the bodyweight chart with latest, unit, target, and insufficient-data context', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveWorkoutHistory(TEST_EMAIL, [])
    saveBodyweightLog(TEST_EMAIL, adultUser, [bodyweightMeasurements[0]])
    renderWithAuth(<DashboardPage />)

    const chartHeading = screen.getByRole('heading', { name: 'Progress over time' })
    expect(chartHeading.tagName).toBe('H2')
    const chart = screen.getByRole('img', { name: 'Progress over time' })
    expect(chart).toHaveAttribute('aria-labelledby', 'bodyweight-chart-title')
    expect(chart).toHaveAttribute('aria-describedby')
    expect(screen.getByText(/Latest: 80 kg/)).toBeInTheDocument()
    expect(screen.getByText('Target: 75 kg')).toBeInTheDocument()
    expect(screen.getByText(/Add another check-in on a different day/)).toBeInTheDocument()
  })

  it('keeps insufficient strength-projection evidence honest and non-readiness-based', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveWorkoutHistory(TEST_EMAIL, [])
    renderWithAuth(
      <Routes>
        <Route path="/exercises/:exerciseId" element={<ExerciseDetailsPage />} />
      </Routes>,
      '/exercises/bench-press',
    )

    const projection = screen.getByLabelText('Goal timeline projection')
    expect(within(projection).getAllByText('Not enough training history').length).toBeGreaterThan(0)
    expect(within(projection).getByText('Log more training to build a useful goal projection.'))
      .toBeInTheDocument()
    expect(within(projection).queryByRole('progressbar')).not.toBeInTheDocument()
    expect(within(projection).queryByText(/recovery|readiness status|fatigue|overall session effort/i))
      .not.toBeInTheDocument()
  })

  it('uses native keyboard-operable links for Dashboard empty-state actions', async () => {
    const user = userEvent.setup()
    saveOnboardingData(TEST_EMAIL, {
      ...adultUser,
      lifts: [],
    })
    renderWithAuth(
      <>
        <DashboardPage />
        <Routes>
          <Route path="/workouts" element={<h1>Workout sessions</h1>} />
        </Routes>
      </>,
      '/dashboard',
    )

    const todaySection = screen.getByRole('heading', { name: 'Today’s training' }).closest('section')
    const startLink = within(todaySection as HTMLElement).getByRole('link', { name: 'Start training' })
    expect(startLink.tagName).toBe('A')
    expect(startLink).toHaveAttribute('href', '/workouts')
    startLink.focus()
    expect(startLink).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('heading', { name: 'Workout sessions' })).toBeInTheDocument()
  })

  it('keeps historical workouts out of Today’s training', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveWorkoutHistory(TEST_EMAIL, workoutHistory)
    renderWithAuth(<DashboardPage />)

    const todayHeading = screen.getByRole('heading', { name: 'Today’s training' })
    const todaySection = todayHeading.closest('section')
    expect(todaySection).not.toBeNull()
    expect(within(todaySection as HTMLElement).getByText('No planned training session yet.')).toBeInTheDocument()
    expect(within(todaySection as HTMLElement).queryByText(/Bench Press/)).not.toBeInTheDocument()
    const recentTraining = screen.getByRole('region', { name: 'Recent training' })
    expect(within(recentTraining).getByText('Latest workout')).toBeInTheDocument()
    expect(within(recentTraining).getByText('28 Nov 2026')).toBeInTheDocument()
    expect(within(recentTraining).getByText('1 exercise')).toBeInTheDocument()
    expect(within(recentTraining).queryByText('Bench Press')).not.toBeInTheDocument()
    expect(within(recentTraining).queryByText(/Red|Amber|Green|private-note|kg/i)).not.toBeInTheDocument()
    expect(within(recentTraining).queryByText('Earlier activity')).not.toBeInTheDocument()
    expect(within(recentTraining).getAllByRole('link', { name: 'View training history' })).toHaveLength(1)
    expect(within(recentTraining).getByRole('link', { name: 'View training history' }))
      .toHaveAttribute('href', '/workouts')
    expect(screen.queryByText('View workout history')).not.toBeInTheDocument()
    const supportingSummary = screen.getByRole('region', { name: 'Supporting summary' })
    expect(within(supportingSummary).getByRole('heading', { name: 'Effort History' })).toBeInTheDocument()
    expect(within(supportingSummary).getByRole('heading', { name: 'Bodyweight goal' })).toBeInTheDocument()
  })

  it('shows latest and one earlier workout for two completed sessions', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    const newest = createWorkoutSession('latest', '2026-12-01', 2, 'Latest Lift')
    const previous = createWorkoutSession('previous', '2026-11-27', 1, 'Previous Lift')
    saveWorkoutHistory(TEST_EMAIL, [previous, newest])

    renderWithAuth(<DashboardPage />)

    const recentTraining = screen.getByRole('region', { name: 'Recent training' })
    expect(within(recentTraining).getByText('Latest workout')).toBeInTheDocument()
    expect(within(recentTraining).getByText('1 Dec 2026')).toBeInTheDocument()
    expect(within(recentTraining).getByText('2 exercises')).toBeInTheDocument()
    expect(within(recentTraining).getByText('Earlier activity')).toBeInTheDocument()
    const earlierList = within(recentTraining).getByRole('list', { name: 'Earlier workout activity' })
    expect(within(earlierList).getAllByRole('listitem')).toHaveLength(1)
    expect(within(earlierList).getByText('27 Nov 2026')).toBeInTheDocument()
    expect(within(earlierList).getByText('1 exercise')).toBeInTheDocument()
    expect(within(recentTraining).queryByText(/Latest Lift|Previous Lift/)).not.toBeInTheDocument()
    expect(within(recentTraining).queryByText(/Red|Amber|Green|private-note|kg/i)).not.toBeInTheDocument()
  })

  it('shows the newest workout once and at most three newer-first earlier sessions', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    const sessions = [
      createWorkoutSession('oldest', '2026-11-10', 2, 'Oldest Exercise'),
      createWorkoutSession('second-oldest', '2026-11-17', 1, 'Second Exercise'),
      createWorkoutSession('third', '2026-11-20', 3, 'Third Exercise'),
      createWorkoutSession('previous', '2026-11-24', 2, 'Previous Exercise'),
      createWorkoutSession('latest', '2026-12-02', 1, 'Latest Exercise'),
    ]
    saveWorkoutHistory(TEST_EMAIL, sessions)

    renderWithAuth(<DashboardPage />)

    expect(screen.getAllByRole('heading', { name: 'Recent training' })).toHaveLength(1)
    expect(screen.queryByRole('heading', { name: 'Recent activity' })).not.toBeInTheDocument()
    expect(screen.queryByText('Recent activity')).not.toBeInTheDocument()
    const recentTraining = screen.getByRole('region', { name: 'Recent training' })
    expect(within(recentTraining).getAllByText('2 Dec 2026')).toHaveLength(1)
    expect(within(recentTraining).getAllByText('24 Nov 2026')).toHaveLength(1)
    expect(screen.getAllByRole('link', { name: 'View training history' })).toHaveLength(1)
    const latestLabel = within(recentTraining).getByText('Latest workout')
    expect(latestLabel).toBeInTheDocument()
    const latestBlock = latestLabel.closest('.recent-training-latest')
    expect(within(latestBlock as HTMLElement).getByText('1 exercise')).toBeInTheDocument()
    const earlierList = within(recentTraining).getByRole('list', { name: 'Earlier workout activity' })
    const items = within(earlierList).getAllByRole('listitem')
    expect(items).toHaveLength(3)
    expect(within(items[0]).getByText('24 Nov 2026')).toBeInTheDocument()
    expect(within(items[0]).getByText('2 exercises')).toBeInTheDocument()
    expect(within(items[1]).getByText('20 Nov 2026')).toBeInTheDocument()
    expect(within(items[1]).getByText('3 exercises')).toBeInTheDocument()
    expect(within(items[2]).getByText('17 Nov 2026')).toBeInTheDocument()
    expect(within(items[2]).getByText('1 exercise')).toBeInTheDocument()
    expect(within(recentTraining).queryByText('10 Nov 2026')).not.toBeInTheDocument()
    expect(within(recentTraining).queryByText(
      /Oldest Exercise|Second Exercise|Third Exercise|Previous Exercise|Latest Exercise/i,
    )).not.toBeInTheDocument()
    expect(within(recentTraining).queryByText(/private-note|red/i)).not.toBeInTheDocument()
    expect(within(recentTraining).getAllByRole('link', { name: 'View training history' })).toHaveLength(1)
    expect(within(recentTraining).getByRole('link', { name: 'View training history' }))
      .toHaveAttribute('href', '/workouts')
    expect(screen.queryByText('View workout history')).not.toBeInTheDocument()
  })

  it('isolates recent training workout history between account emails', () => {
    const accountAEmail = 'recent-a@example.com'
    const accountBEmail = 'recent-b@example.com'
    saveOnboardingData(accountAEmail, adultUser)
    saveOnboardingData(accountBEmail, adultUser)
    saveWorkoutHistory(accountAEmail, [
      createWorkoutSession('a-old', '2026-11-20', 1, 'Account A Old'),
      createWorkoutSession('a-new', '2026-12-01', 2, 'Account A New'),
    ])
    saveWorkoutHistory(accountBEmail, [
      createWorkoutSession('b-old', '2026-10-20', 1, 'Account B Old'),
      createWorkoutSession('b-new', '2026-11-01', 1, 'Account B New'),
    ])

    renderWithAuth(
      <DashboardPage />,
      '/dashboard',
      {
        email: accountAEmail,
        user: { ...authValue.user, email: accountAEmail },
      },
    )

    const recentTraining = screen.getByRole('region', { name: 'Recent training' })
    expect(within(recentTraining).getByText('1 Dec 2026')).toBeInTheDocument()
    expect(within(recentTraining).getByText('20 Nov 2026')).toBeInTheDocument()
    expect(within(recentTraining).queryByText('1 Nov 2026')).not.toBeInTheDocument()
    expect(screen.queryByText(/Account B/)).not.toBeInTheDocument()
  })

  it('isolates bodyweight check-ins between account emails', () => {
    const accountAEmail = 'bodyweight-a@example.com'
    const accountBEmail = 'bodyweight-b@example.com'
    saveOnboardingData(accountAEmail, adultUser)
    saveOnboardingData(accountBEmail, adultUser)
    saveBodyweightLog(accountAEmail, adultUser, bodyweightMeasurements)
    saveBodyweightLog(accountBEmail, adultUser, [{
      date: '2026-12-01',
      weight: 99.5,
      weightUnit: 'kg',
      createdAt: '2026-12-01T12:00:00.000Z',
    }])

    renderWithAuth(
      <DashboardPage />,
      '/dashboard',
      {
        email: accountAEmail,
        user: { ...authValue.user, email: accountAEmail },
      },
    )

    const logRegion = screen.getByRole('region', { name: 'Bodyweight check-in' })
    expect(within(logRegion).getAllByText('80 kg').length).toBeGreaterThan(0)
    expect(within(logRegion).queryByText('99.5 kg')).not.toBeInTheDocument()
  })

  it('isolates malformed workout history while preserving profile and bodyweight siblings', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveBodyweightLog(TEST_EMAIL, adultUser, bodyweightMeasurements)
    localStorage.setItem(
      'strength-coach:workouts:v1:athlete%40example.com',
      '{invalid',
    )
    renderWithAuth(<DashboardPage />)

    expect(screen.getByText('Your training profile is ready.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Bodyweight goal' })).toBeInTheDocument()
    expect(screen.getByText('Bench Press')).toBeInTheDocument()
    expect(screen.getByText('Current workout progress is unavailable.')).toBeInTheDocument()
    expect(screen.queryByText(/% of target|Goal complete|✓ Goal Complete/)).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Effort History' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Training consistency' })).not.toBeInTheDocument()

    const recentTraining = screen.getByRole('region', { name: 'Recent training' })
    expect(within(recentTraining).getAllByRole('alert')).toHaveLength(1)
    expect(within(recentTraining).getByText(/We couldn’t load your workout history\./))
      .toBeInTheDocument()
    expect(within(recentTraining).getByRole('link', { name: 'Start training' }))
      .toHaveAttribute('href', '/workouts')
  })

  it('refreshes Recent Training and Effort History from a matching account workout storage event', async () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    const originalWorkouts = [
      createWorkoutSession('dec6', '2026-12-06', 1, 'December Exercise'),
      createWorkoutSession('nov30', '2026-11-30', 1, 'November Exercise'),
    ]
    saveWorkoutHistory(TEST_EMAIL, originalWorkouts)
    renderWithAuth(<DashboardPage />)

    const updatedWorkouts = [
      createWorkoutSession('dec6', '2026-12-06', 1, 'December Exercise'),
      createWorkoutSession('nov30', '2026-11-30', 1, 'November Exercise'),
      createWorkoutSession('dec5', '2026-12-05', 1, 'Earlier Exercise'),
    ]
    saveWorkoutHistory(TEST_EMAIL, updatedWorkouts)
    fireEvent(window, new StorageEvent('storage', {
      key: 'strength-coach:workouts:v1:athlete%40example.com',
      newValue: JSON.stringify(updatedWorkouts),
    }))

    const recentTraining = screen.getByRole('region', { name: 'Recent training' })
    await waitFor(() => {
      expect(within(recentTraining).getByText('5 Dec 2026')).toBeInTheDocument()
      expect(screen.getByText('Earlier Exercise 1')).toBeInTheDocument()
    })

    saveWorkoutHistory(TEST_EMAIL, originalWorkouts)
    fireEvent(window, new StorageEvent('storage', {
      key: 'strength-coach:workouts:v1:athlete%40example.com',
      newValue: JSON.stringify(originalWorkouts),
    }))

    await waitFor(() => {
      expect(within(recentTraining).queryByText('5 Dec 2026')).not.toBeInTheDocument()
      expect(within(recentTraining).getByText('6 Dec 2026')).toBeInTheDocument()
      expect(within(recentTraining).getByText('30 Nov 2026')).toBeInTheDocument()
      expect(screen.queryByText('Earlier Exercise 1')).not.toBeInTheDocument()
    })
  })

  it('refreshes matching account bodyweight summary, log, and trend', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    renderWithAuth(<DashboardPage />)

    const updatedMeasurements = [{
      date: '2026-12-06',
      weight: 77,
      weightUnit: 'kg' as const,
      createdAt: '2026-12-06T12:00:00.000Z',
    }]
    saveBodyweightLog(TEST_EMAIL, adultUser, updatedMeasurements)
    fireEvent(window, new StorageEvent('storage', {
      key: 'strength-coach:bodyweight:v1:athlete%40example.com',
      newValue: JSON.stringify(updatedMeasurements),
    }))

    expect(screen.getByText('77')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Bodyweight check-in' }))
      .toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Progress over time' }))
      .toBeInTheDocument()
  })

  it('refreshes profile-derived Dashboard content from a matching account profile event', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    renderWithAuth(<DashboardPage />)

    saveOnboardingData(TEST_EMAIL, { ...adultUser, fullName: 'Cross Tab Name' })
    fireEvent(window, new StorageEvent('storage', {
      key: 'strength-coach:onboarding:v1:athlete%40example.com',
      newValue: JSON.stringify(readOnboardingData(TEST_EMAIL)),
    }))

    expect(screen.getByRole('heading', { name: 'Welcome, Cross.' })).toBeInTheDocument()
  })

  it('ignores unrelated and other-account storage events', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveWorkoutHistory(TEST_EMAIL, [createWorkoutSession('own', '2026-12-06', 1, 'Own Exercise')])
    saveBodyweightLog(TEST_EMAIL, adultUser, bodyweightMeasurements)
    renderWithAuth(<DashboardPage />)

    for (const key of [
      'strength-coach:other:v1:athlete%40example.com',
      'strength-coach:workouts:v1:other%40example.com',
      'strength-coach:bodyweight:v1:other%40example.com',
      'strength-coach:onboarding:v1:other%40example.com',
    ]) {
      fireEvent(window, new StorageEvent('storage', { key, newValue: '{}' }))
    }

    expect(screen.getByText('Own Exercise 1')).toBeInTheDocument()
    expect(screen.getAllByText('80 kg').length).toBeGreaterThan(0)
  })

  it('preserves sibling data and scoped workout errors across malformed and recovery events', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveWorkoutHistory(TEST_EMAIL, workoutHistory)
    saveBodyweightLog(TEST_EMAIL, adultUser, bodyweightMeasurements)
    renderWithAuth(<DashboardPage />)

    localStorage.setItem(
      'strength-coach:workouts:v1:athlete%40example.com',
      '{invalid',
    )
    fireEvent(window, new StorageEvent('storage', {
      key: 'strength-coach:workouts:v1:athlete%40example.com',
      newValue: '{invalid',
    }))
    expect(screen.getByRole('heading', { name: 'Bodyweight goal' })).toBeInTheDocument()
    expect(screen.getByText('Current workout progress is unavailable.')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Recent training' }))
      .toHaveTextContent('Workout history unavailable')

    saveWorkoutHistory(TEST_EMAIL, workoutHistory)
    fireEvent(window, new StorageEvent('storage', {
      key: 'strength-coach:workouts:v1:athlete%40example.com',
      newValue: JSON.stringify(readWorkoutHistory(TEST_EMAIL)),
    }))
    expect(screen.queryByText('Current workout progress is unavailable.')).not.toBeInTheDocument()
  })

  it('preserves sibling data and scoped bodyweight errors across malformed and recovery events', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveWorkoutHistory(TEST_EMAIL, workoutHistory)
    saveBodyweightLog(TEST_EMAIL, adultUser, bodyweightMeasurements)
    renderWithAuth(<DashboardPage />)

    localStorage.setItem(
      'strength-coach:bodyweight:v1:athlete%40example.com',
      '{invalid',
    )
    fireEvent(window, new StorageEvent('storage', {
      key: 'strength-coach:bodyweight:v1:athlete%40example.com',
      newValue: '{invalid',
    }))
    expect(screen.getByText('Strength goals')).toBeInTheDocument()
    expect(screen.getByText('Recent training')).toBeInTheDocument()
    expect(screen.getByRole('alert', { name: 'Bodyweight data unavailable' })).toBeInTheDocument()

    saveBodyweightLog(TEST_EMAIL, adultUser, bodyweightMeasurements)
    fireEvent(window, new StorageEvent('storage', {
      key: 'strength-coach:bodyweight:v1:athlete%40example.com',
      newValue: JSON.stringify(readBodyweightLog(TEST_EMAIL)),
    }))
    expect(screen.queryByRole('alert', { name: 'Bodyweight data unavailable' })).not.toBeInTheDocument()
  })

  it('retains blocking profile handling for a malformed matching profile event', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    renderWithAuth(<DashboardPage />)

    localStorage.setItem(
      'strength-coach:onboarding:v1:athlete%40example.com',
      '{invalid',
    )
    fireEvent(window, new StorageEvent('storage', {
      key: 'strength-coach:onboarding:v1:athlete%40example.com',
      newValue: '{invalid',
    }))

    expect(screen.getByRole('heading', {
      name: 'Training details are unavailable in this browser',
    })).toBeInTheDocument()
    expect(screen.queryByText('Strength goals')).not.toBeInTheDocument()
  })

  it('does not write storage or add manual refresh controls for a cross-tab event', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveWorkoutHistory(TEST_EMAIL, workoutHistory)
    renderWithAuth(<DashboardPage />)
    const setItem = vi.spyOn(Storage.prototype, 'setItem')

    fireEvent(window, new StorageEvent('storage', {
      key: 'strength-coach:workouts:v1:athlete%40example.com',
      newValue: JSON.stringify(workoutHistory),
    }))

    expect(setItem).not.toHaveBeenCalled()
    expect(screen.queryByRole('button', { name: /refresh/i })).not.toBeInTheDocument()
    expect(screen.queryByText(/loading dashboard/i)).not.toBeInTheDocument()
  })

  it('removes the storage listener on unmount', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    const addStorageListener = vi.spyOn(window, 'addEventListener')
    const removeStorageListener = vi.spyOn(window, 'removeEventListener')
    const { unmount } = renderWithAuth(<DashboardPage />)

    expect(addStorageListener).toHaveBeenCalledWith('storage', expect.any(Function))
    unmount()
    expect(removeStorageListener).toHaveBeenCalledWith('storage', expect.any(Function))
  })

  it('clears prior-account Dashboard content during an account change', async () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveOnboardingData('other-account@example.com', {
      ...adultUser,
      fullName: 'Other Account',
    })
    saveWorkoutHistory(TEST_EMAIL, [createWorkoutSession('own', '2026-12-06', 1, 'Own Exercise')])
    saveWorkoutHistory('other-account@example.com', [
      createWorkoutSession('other', '2026-12-05', 1, 'Other Exercise'),
    ])

    const view = renderWithAuth(
      <DashboardPage />,
      '/dashboard',
      { email: TEST_EMAIL, user: { ...authValue.user, email: TEST_EMAIL } },
    )
    expect(screen.getByText('Own Exercise 1')).toBeInTheDocument()

    view.rerender(
      <MemoryRouter initialEntries={['/dashboard']}>
        <AuthContext.Provider value={{
          ...authValue,
          email: 'other-account@example.com',
          user: { ...authValue.user, email: 'other-account@example.com' },
        }}>
          <DashboardPage />
        </AuthContext.Provider>
      </MemoryRouter>,
    )

    expect(screen.queryByText('Own Exercise 1')).not.toBeInTheDocument()
    await waitFor(() => {
      expect(screen.getByText('Other Exercise 1')).toBeInTheDocument()
    })
  })

  it('isolates malformed bodyweight storage for eligible adults', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveWorkoutHistory(TEST_EMAIL, workoutHistory)
    localStorage.setItem(
      'strength-coach:bodyweight:v1:athlete%40example.com',
      '{invalid',
    )
    renderWithAuth(<DashboardPage />)

    expect(screen.getByText('Strength goals')).toBeInTheDocument()
    expect(screen.getByText('Recent training')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Effort History' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Bodyweight goal' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Progress over time' })).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Bodyweight check-in' })).not.toBeInTheDocument()

    const bodyweightError = screen.getByRole('alert', { name: 'Bodyweight data unavailable' })
    expect(within(bodyweightError).getByText(/couldn’t load your bodyweight history/i))
      .toBeInTheDocument()
  })

  it('shows distinct scoped errors when both optional sources are malformed', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    localStorage.setItem('strength-coach:workouts:v1:athlete%40example.com', '{invalid')
    localStorage.setItem('strength-coach:bodyweight:v1:athlete%40example.com', '{invalid')
    renderWithAuth(<DashboardPage />)

    expect(screen.getByText('Your training profile is ready.')).toBeInTheDocument()
    expect(screen.getAllByRole('alert')).toHaveLength(2)
    expect(screen.getByText(/We couldn’t load your workout history\./)).toBeInTheDocument()
    expect(screen.getByText(/couldn’t load your bodyweight history/i)).toBeInTheDocument()
    expect(screen.queryByText(/Your bodyweight goal date looks realistic|Review your bodyweight timeline/i))
      .not.toBeInTheDocument()
  })

  it('keeps malformed profile data in the blocking profile state', () => {
    localStorage.setItem(
      'strength-coach:onboarding:v1:athlete%40example.com',
      '{invalid',
    )
    renderWithAuth(<DashboardPage />)

    expect(screen.getByRole('heading', {
      name: 'Training details are unavailable in this browser',
    })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Set up training details again' }))
      .toHaveAttribute('href', '/onboarding')
    expect(screen.queryByRole('heading', { name: 'Strength goals' })).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Recent training' })).not.toBeInTheDocument()
  })

  it.each([
    ['youth', youthUser],
    ['performance-focused', performanceFocusedAdult],
  ])('does not expose a hidden bodyweight source error for %s profiles', (_label, profile) => {
    saveOnboardingData(TEST_EMAIL, profile)
    localStorage.setItem(
      'strength-coach:bodyweight:v1:athlete%40example.com',
      '{invalid',
    )
    renderWithAuth(<DashboardPage />)

    expect(screen.queryByText(/couldn’t load your bodyweight history/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('alert', { name: 'Bodyweight data unavailable' })).not.toBeInTheDocument()
  })

  it('uses plain mutation wording and preserves prior bodyweight records after failure', async () => {
    const user = userEvent.setup()
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveBodyweightLog(TEST_EMAIL, adultUser, bodyweightMeasurements)
    renderWithAuth(<DashboardPage />)

    const weightInput = screen.getByLabelText(/Bodyweight \(kg\)/)
    await user.type(weightInput, '81')
    const setItem = vi.spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('sensitive raw storage failure')
      })
    try {
      await user.click(screen.getByRole('button', { name: 'Save check-in' }))
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Your check-in could not be saved. Your previous bodyweight records are unchanged. Please try again.',
      )
      expect(screen.queryByText(/sensitive raw storage failure/i)).not.toBeInTheDocument()
      expect(screen.getByText('Recent check-ins')).toBeInTheDocument()
      expect(weightInput).not.toHaveAttribute('aria-invalid')
      expect(weightInput).toHaveAttribute('aria-describedby', 'bodyweight-log-instructions')
      expect(setItem).toHaveBeenCalledTimes(1)
    } finally {
      setItem.mockRestore()
    }
  })

  it('uses plain mutation wording and preserves prior goal settings after failure', async () => {
    const user = userEvent.setup()
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveWorkoutHistory(TEST_EMAIL, [
      {
        ...createWorkoutSession('goal-failure', '2026-12-01', 1, 'Bench Press'),
        entries: [{
          ...createWorkoutSession('goal-failure', '2026-12-01', 1, 'Bench Press').entries[0],
          exerciseName: 'Bench Press',
          weight: '100',
          reps: '1',
          effort: 'green',
        }],
      },
      {
        ...createWorkoutSession('goal-failure-two', '2026-12-02', 1, 'Bench Press'),
        entries: [{
          ...createWorkoutSession('goal-failure-two', '2026-12-02', 1, 'Bench Press').entries[0],
          exerciseName: 'Bench Press',
          weight: '100',
          reps: '1',
          effort: 'green',
        }],
      },
    ])
    renderWithAuth(<DashboardPage />)

    const setItem = vi.spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('sensitive raw goal failure')
      })
    try {
      await user.click(screen.getByRole('button', { name: 'Increase goal' }))
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Your goal update could not be saved. Your previous goal settings are unchanged. Please try again.',
      )
      expect(screen.queryByText(/sensitive raw goal failure/i)).not.toBeInTheDocument()
      expect(screen.getAllByText('Bench Press').length).toBeGreaterThan(0)
      expect(screen.getAllByText('100 kg / 100 kg').length).toBeGreaterThan(0)
      expect(setItem).toHaveBeenCalledTimes(1)
    } finally {
      setItem.mockRestore()
    }
  })

  it('renders Workouts and Dashboard navigation when crypto.randomUUID is unavailable', async () => {
    const user = userEvent.setup()
    const randomUuidDescriptor = Object.getOwnPropertyDescriptor(globalThis.crypto, 'randomUUID')
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveWorkoutHistory(TEST_EMAIL, [])
    Object.defineProperty(globalThis.crypto, 'randomUUID', {
      configurable: true,
      value: undefined,
    })

    try {
      render(
        <MemoryRouter initialEntries={['/dashboard']}>
          <AuthContext.Provider value={authValue}>
            <Routes>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route
                path="/workouts"
                element={
                  <>
                    <WorkoutsPage />
                    <BrowserBackButton />
                  </>
                }
              />
            </Routes>
            <LocationProbe />
          </AuthContext.Provider>
        </MemoryRouter>,
      )

      const todayHeading = screen.getByRole('heading', { name: 'Today’s training' })
      const todaySection = todayHeading.closest('section')
      await user.click(within(todaySection as HTMLElement).getByRole('link', { name: 'Start training' }))

      expect(screen.getByRole('heading', { name: 'Workout sessions' })).toBeInTheDocument()
      expect(screen.getByLabelText('Current route')).toHaveTextContent('/workouts')

      await user.click(screen.getByRole('button', { name: 'Browser back' }))

      expect(screen.getByRole('heading', { name: 'Welcome, Alex.' })).toBeInTheDocument()
      expect(screen.getByLabelText('Current route')).toHaveTextContent('/dashboard')
    } finally {
      if (randomUuidDescriptor) {
        Object.defineProperty(globalThis.crypto, 'randomUUID', randomUuidDescriptor)
      } else {
        Reflect.deleteProperty(globalThis.crypto, 'randomUUID')
      }
    }
  })

  it('isolates completed local profile data between two account emails', () => {
    const accountAEmail = 'account-a@example.com'
    const accountBEmail = 'account-b@example.com'
    saveOnboardingData(accountAEmail, {
      ...adultUser,
      fullName: 'Account A',
      lifts: [{
        ...adultUser.lifts[0],
        id: 'account-a-lift',
        name: 'Bench Press',
      }],
    })
    saveOnboardingData(accountBEmail, {
      ...adultUser,
      fullName: 'Account B',
      lifts: [{
        ...adultUser.lifts[0],
        id: 'account-b-lift',
        name: 'Back Squat',
      }],
    })

    expect(readOnboardingData(accountAEmail)?.fullName).toBe('Account A')
    expect(readOnboardingData(accountAEmail)?.lifts.map((lift) => lift.name)).toEqual(['Bench Press'])
    expect(readOnboardingData(accountBEmail)?.fullName).toBe('Account B')
    expect(readOnboardingData(accountBEmail)?.lifts.map((lift) => lift.name)).toEqual(['Back Squat'])

    localStorage.removeItem(`strength-coach:onboarding:v1:${encodeURIComponent(accountBEmail)}`)
    expect(readOnboardingData(accountBEmail)).toBeNull()
    expect(readOnboardingData(accountAEmail)?.fullName).toBe('Account A')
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

  it('changes benchmark privacy preferences and restores them after remount', async () => {
    const user = userEvent.setup()
    saveOnboardingData(TEST_EMAIL, {
      ...adultUser,
      benchmarkProfile: 'male',
    })
    const { unmount } = renderWithAuth(<PrivacySettingsPage />)

    const projectionPreference = screen.getByRole('checkbox', {
      name: 'Use benchmark profile to improve strength standards and projections',
    })
    expect(projectionPreference).toBeChecked()
    await user.click(projectionPreference)
    expect(readOnboardingData(TEST_EMAIL)?.privacySettings.useBenchmarkProfileForProjections).toBe(false)

    unmount()
    renderWithAuth(<PrivacySettingsPage />)
    expect(screen.getByRole('checkbox', {
      name: 'Use benchmark profile to improve strength standards and projections',
    })).not.toBeChecked()
  })

  it('disabling benchmark storage removes the saved benchmark profile', async () => {
    const user = userEvent.setup()
    saveOnboardingData(TEST_EMAIL, {
      ...adultUser,
      benchmarkProfile: 'female',
    })
    renderWithAuth(<PrivacySettingsPage />)

    await user.click(screen.getByRole('checkbox', {
      name: 'Store benchmark profile',
    }))

    expect(readOnboardingData(TEST_EMAIL)?.privacySettings.storeBenchmarkProfile).toBe(false)
    expect(readOnboardingData(TEST_EMAIL)?.benchmarkProfile).toBeNull()
    expect(document.querySelector('select')).toBeDisabled()
  })

  it('exports existing local privacy and supported data', async () => {
    saveOnboardingData(TEST_EMAIL, {
      ...adultUser,
      benchmarkProfile: 'nonBinary',
    })
    saveBodyweightLog(TEST_EMAIL, adultUser, bodyweightMeasurements)

    const originalCreateObjectURLDescriptor = Object.getOwnPropertyDescriptor(URL, 'createObjectURL')
    const originalRevokeObjectURLDescriptor = Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL')
    const createObjectURL = vi.fn((blob: Blob) => {
      void blob
      return 'blob:privacy-export'
    })
    const revokeObjectURL = vi.fn()
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: createObjectURL,
    })
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: revokeObjectURL,
    })
    const anchorClick = vi.spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined)
    try {
      const user = userEvent.setup()
      renderWithAuth(<PrivacySettingsPage />)

      await user.click(screen.getByRole('button', { name: 'Export my data' }))

      expect(createObjectURL).toHaveBeenCalledOnce()
      const blob = createObjectURL.mock.calls[0][0] as Blob
      const text = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = () => reject(reader.error)
        reader.readAsText(blob)
      })
      const exported = JSON.parse(text) as {
        benchmarkProfile: string
        privacyPreferences: { storeBenchmarkProfile: boolean }
        profile: { benchmarkProfile: string }
        bodyweightLog: unknown[]
      }
      expect(exported.benchmarkProfile).toBe('nonBinary')
      expect(exported.privacyPreferences.storeBenchmarkProfile).toBe(true)
      expect(exported.profile.benchmarkProfile).toBe('nonBinary')
      expect(exported.bodyweightLog).toHaveLength(2)
      expect(anchorClick).toHaveBeenCalledOnce()
      expect(screen.getByRole('status')).toHaveTextContent('Your data export is ready.')
    } finally {
      anchorClick.mockRestore()
      if (originalCreateObjectURLDescriptor) {
        Object.defineProperty(URL, 'createObjectURL', originalCreateObjectURLDescriptor)
      } else {
        Reflect.deleteProperty(URL, 'createObjectURL')
      }
      if (originalRevokeObjectURLDescriptor) {
        Object.defineProperty(URL, 'revokeObjectURL', originalRevokeObjectURLDescriptor)
      } else {
        Reflect.deleteProperty(URL, 'revokeObjectURL')
      }
    }
  })

  it('shows pending deletion and prevents duplicate confirmation requests', async () => {
    const user = userEvent.setup()
    let resolveSignOut!: (value: AuthError | null) => void
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveWorkoutHistory(TEST_EMAIL, [])
    saveBodyweightLog(TEST_EMAIL, adultUser, bodyweightMeasurements)

    const signOut = vi.fn(() => new Promise<AuthError | null>((resolve) => {
      resolveSignOut = resolve
    }))
    renderWithAuth(
      <PrivacySettingsPage />,
      '/',
      { signOut },
    )

    await user.click(screen.getByRole('button', { name: 'Delete all local data' }))
    await user.click(screen.getByRole('button', { name: 'Confirm delete' }))
    await user.click(screen.getByRole('button', { name: 'Deleting data…' }))

    expect(screen.getByRole('button', { name: 'Deleting data…' })).toBeDisabled()
    expect(signOut).toHaveBeenCalledTimes(1)

    resolveSignOut(null)
    await waitFor(() => {
      expect(readOnboardingData(TEST_EMAIL)).toBeNull()
      expect(readWorkoutHistory(TEST_EMAIL)).toEqual([])
      expect(readBodyweightLog(TEST_EMAIL)).toEqual([])
    })
  })

  it('restores deletion after sign-out failure and shows safe wording', async () => {
    const user = userEvent.setup()
    saveOnboardingData(TEST_EMAIL, adultUser)
    const signOut = vi.fn(async () => ({
      code: 'unexpected',
      status: 500,
      message: 'Raw Supabase sign-out detail',
    } as unknown as AuthError))
    renderWithAuth(
      <PrivacySettingsPage />,
      '/',
      { signOut },
    )

    await user.click(screen.getByRole('button', { name: 'Delete all local data' }))
    await user.click(screen.getByRole('button', { name: 'Confirm delete' }))

    expect(await screen.findByText(
      'We could not delete your local data. Please try again.',
    )).toBeInTheDocument()
    expect(screen.queryByText(/Raw Supabase sign-out detail/)).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Confirm delete' })).toBeEnabled()
    expect(readOnboardingData(TEST_EMAIL)).not.toBeNull()
  })

  describe('Dashboard privacy review', () => {
    const ownEmail = 'privacy-own@example.com'
    const foreignEmail = 'privacy-other@example.com'
    const ownMeasurement = {
      date: '2026-11-28',
      weight: 81.3,
      weightUnit: 'kg' as const,
      createdAt: '2026-11-28T12:00:00.000Z',
    }
    const foreignMeasurement = {
      ...ownMeasurement,
      weight: 143.7,
    }

    function account(email: string) {
      return { email, user: { ...authValue.user, id: email, email } }
    }

    function expectNoBodyweightContent() {
      expect(screen.queryByRole('heading', { name: /bodyweight|progress over time/i })).not.toBeInTheDocument()
      expect(screen.queryByRole('region', { name: /bodyweight/i })).not.toBeInTheDocument()
      expect(screen.queryByRole('alert', { name: /bodyweight/i })).not.toBeInTheDocument()
      expect(screen.queryByRole('img', { name: /bodyweight|progress over time/i })).not.toBeInTheDocument()
      expect(screen.queryByLabelText(/bodyweight/i)).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /bodyweight|check-in/i })).not.toBeInTheDocument()
      expect(screen.queryByRole('link', { name: /bodyweight/i })).not.toBeInTheDocument()
      expect(screen.queryByText(/bodyweight|recent check-ins|weight loss rate|weight gain rate/i))
        .not.toBeInTheDocument()
      expect(document.querySelector('[id^="bodyweight-"], .recommendation-card--bodyweight'))
        .not.toBeInTheDocument()
      expect(document.querySelector('a[href*="recommendationId=bodyweight"]')).not.toBeInTheDocument()
    }

    it('uses only normalized current-account profile, workouts, goals, and bodyweight', () => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date(2026, 11, 6, 12))
      saveOnboardingData(ownEmail, { ...adultUser, fullName: 'Own Athlete' })
      saveOnboardingData(foreignEmail, {
        ...adultUser,
        fullName: 'Foreign Athlete',
        currentBodyweight: '143.7',
        targetBodyweight: '132.6',
        lifts: [{ ...adultUser.lifts[0], name: 'Foreign Lift', targetValue: 234, completedAt: '2026-11-20' }],
      })
      saveWorkoutHistory(ownEmail, [createWorkoutSession('own', '2026-12-06', 1, 'Own Lift')])
      saveWorkoutHistory(foreignEmail, [createWorkoutSession('foreign', '2026-10-12', 1, 'Foreign Lift')])
      saveBodyweightLog(ownEmail, adultUser, [ownMeasurement])
      saveBodyweightLog(foreignEmail, adultUser, [foreignMeasurement])
      localStorage.setItem('unrelated-private-data', 'Foreign Marker 9876')

      renderWithAuth(<DashboardPage />, '/dashboard', account('PRIVACY-OWN@EXAMPLE.COM'))

      expect(screen.getByRole('heading', { name: 'Welcome, Own.' })).toBeInTheDocument()
      expect(screen.getByText('Own Lift 1')).toBeInTheDocument()
      expect(screen.getByRole('region', { name: 'Bodyweight check-in' })).toHaveTextContent('81.3 kg')
      expect(screen.getByRole('region', { name: 'Recent training' })).toHaveTextContent('6 Dec 2026')
      expect(document.body).not.toHaveTextContent(/Foreign|143\.7|132\.6|234|12 Oct 2026|9876/i)
      expect(screen.queryByRole('heading', { name: /Foreign Lift|target reached/i })).not.toBeInTheDocument()
      expect(screen.getByRole('region', { name: 'Coaching recommendations' }))
        .not.toHaveTextContent(/Foreign|143\.7|132\.6|234/i)
    })

    it.each([
      ['youth', youthUser],
      ['performance-focused adult', performanceFocusedAdult],
    ])('omits sensitive bodyweight content from %s semantic and DOM output', (_label, profile) => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date(2026, 11, 6, 12))
      saveOnboardingData(ownEmail, {
        ...profile,
        currentBodyweight: '143.7',
        targetBodyweight: '132.6',
        bodyweightTargetDate: '2027-03-19',
        lifts: [{ ...profile.lifts[0], completedAt: '2026-11-20' }],
      })
      saveBodyweightLog(ownEmail, adultUser, [
        { ...foreignMeasurement, date: '2026-11-20' },
        foreignMeasurement,
      ])
      saveWorkoutHistory(ownEmail, [{
        ...createWorkoutSession('own', '2026-12-06', 1, 'Permitted Lift'),
        bodyweight: '143.7',
      }])
      renderWithAuth(<DashboardPage />, '/dashboard', account(ownEmail))

      expectNoBodyweightContent()
      expect(document.body).not.toHaveTextContent(/143\.7|132\.6|19 Mar 2027/i)
      expect(screen.getByRole('heading', { name: 'Strength goals' })).toBeInTheDocument()
      expect(screen.getByRole('region', { name: 'Recent training' })).toHaveTextContent('6 Dec 2026')
      expect(screen.getByRole('heading', { name: /Effort trend|Effort History/ })).toBeInTheDocument()
      expect(screen.getByRole('heading', { name: 'Bench Press target reached' })).toBeInTheDocument()
      const achievement = screen.getByRole('region', { name: 'Completed exercise goals' })
      expect(within(achievement).getByRole('button', { name: 'Keep current goal' })).toBeInTheDocument()
      expect(achievement).not.toHaveTextContent(/143\.7|132\.6|bodyweight/i)
      const recommendations = screen.getByRole('region', { name: 'Coaching recommendations' })
      expect(recommendations).toHaveTextContent('Hold Permitted Lift 1')
      expect(recommendations).not.toHaveTextContent(/bodyweight|143\.7|132\.6/i)
      if (profile === youthUser) {
        expect(screen.getByRole('heading', { name: 'Training consistency' })).toBeInTheDocument()
      }
    })

    it('gates bodyweight records and recommendations as the current profile changes', () => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date(2026, 11, 6, 12))
      saveOnboardingData(ownEmail, adultUser)
      saveBodyweightLog(ownEmail, adultUser, [
        { ...ownMeasurement, date: '2026-11-24' },
        ownMeasurement,
      ])
      saveBodyweightLog(foreignEmail, adultUser, [foreignMeasurement])
      renderWithAuth(<DashboardPage />, '/dashboard', account(ownEmail))

      expect(screen.getByRole('heading', { name: 'Bodyweight progress may be stalled' })).toBeInTheDocument()
      expect(document.querySelector('a[href*="recommendationId=bodyweight-stalled"]')).toBeInTheDocument()
      expect(screen.getByRole('region', { name: 'Bodyweight check-in' })).toHaveTextContent('81.3 kg')
      expect(document.body).not.toHaveTextContent('143.7')

      saveOnboardingData(ownEmail, { ...adultUser, enableBodyweightFeatures: false })
      fireEvent(window, new StorageEvent('storage', { key: getOnboardingStorageKey(ownEmail) }))
      expectNoBodyweightContent()
      expect(document.body).not.toHaveTextContent(/81\.3|143\.7/)

      saveOnboardingData(ownEmail, adultUser)
      fireEvent(window, new StorageEvent('storage', { key: getOnboardingStorageKey(ownEmail) }))
      expect(screen.getByRole('region', { name: 'Bodyweight check-in' })).toHaveTextContent('81.3 kg')
      expect(document.body).not.toHaveTextContent('143.7')
    })

    it('does not use foreign check-ins or workouts as evidence for current-account goals', () => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date(2026, 11, 6, 12))
      saveOnboardingData(ownEmail, adultUser)
      saveBodyweightLog(foreignEmail, adultUser, [
        { ...foreignMeasurement, date: '2026-11-24' },
        foreignMeasurement,
      ])
      saveWorkoutHistory(foreignEmail, [
        { ...workoutHistory[0], id: 'foreign-one', date: '2026-12-05', entries: [{ ...workoutHistory[0].entries[0], weight: '120' }] },
        { ...workoutHistory[0], id: 'foreign-two', date: '2026-12-06', entries: [{ ...workoutHistory[0].entries[0], weight: '120' }] },
      ])
      renderWithAuth(<DashboardPage />, '/dashboard', account(ownEmail))

      expect(screen.getByRole('region', { name: 'Recent training' }))
        .toHaveTextContent('No training sessions recorded yet.')
      expect(screen.queryByRole('region', { name: 'Completed exercise goals' })).not.toBeInTheDocument()
      expect(screen.getByRole('region', { name: 'Bodyweight check-in' }))
        .toHaveTextContent('Your bodyweight check-ins will appear here.')
      expect(screen.getByText('Add a check-in in the bodyweight log above to start your trend.'))
        .toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: 'Bodyweight progress may be stalled' })).not.toBeInTheDocument()
      expect(document.body).not.toHaveTextContent(/143\.7|120 kg|5 Dec 2026|6 Dec 2026/)
    })

    it.each([
      ['youth', youthUser],
      ['performance-focused adult', performanceFocusedAdult],
    ])('does not disclose a hidden bodyweight source failure for %s', (_label, profile) => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date(2026, 11, 6, 12))
      saveOnboardingData(ownEmail, profile)
      const view = renderWithAuth(<DashboardPage />, '/dashboard', account(ownEmail))
      const baseline = screen.getByRole('region', { name: 'Coaching recommendations' }).textContent
      expectNoBodyweightContent()
      view.unmount()

      localStorage.setItem(getBodyweightStorageKey(ownEmail), '{HiddenSource143.7')
      renderWithAuth(<DashboardPage />, '/dashboard', account(ownEmail))
      fireEvent(window, new StorageEvent('storage', { key: getBodyweightStorageKey(ownEmail) }))
      expectNoBodyweightContent()
      expect(screen.getByRole('region', { name: 'Coaching recommendations' })).toHaveTextContent(baseline ?? '')
      expect(document.body).not.toHaveTextContent(/HiddenSource|143\.7|bodyweight data unavailable/i)
    })

    it('does not expose foreign data or malformed foreign sources through storage events', () => {
      saveOnboardingData(ownEmail, adultUser)
      saveWorkoutHistory(ownEmail, [createWorkoutSession('own', '2026-12-06', 1, 'Own Lift')])
      saveBodyweightLog(ownEmail, adultUser, [ownMeasurement])
      renderWithAuth(<DashboardPage />, '/dashboard', account(ownEmail))

      for (const key of [
        getOnboardingStorageKey(foreignEmail),
        getWorkoutStorageKey(foreignEmail),
        getBodyweightStorageKey(foreignEmail),
        'unrelated-private-data',
      ]) {
        localStorage.setItem(key, '{ForeignSecret143.7')
        fireEvent(window, new StorageEvent('storage', { key, newValue: '{ForeignSecret143.7' }))
      }
      expect(screen.getByText('Own Lift 1')).toBeInTheDocument()
      expect(screen.getByRole('region', { name: 'Bodyweight check-in' })).toHaveTextContent('81.3 kg')
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      expect(document.body).not.toHaveTextContent(/ForeignSecret|143\.7|privacy-other/i)
    })

    it('clears previous account data and errors when switching to another or missing profile', () => {
      saveOnboardingData(ownEmail, {
        ...adultUser, fullName: 'First Athlete',
        lifts: [{ ...adultUser.lifts[0], name: 'First Goal', targetValue: 234 }],
      })
      saveWorkoutHistory(ownEmail, [createWorkoutSession('first', '2026-10-12', 1, 'First Lift')])
      localStorage.setItem(getBodyweightStorageKey(ownEmail), '{FirstSecret')
      saveOnboardingData(foreignEmail, { ...adultUser, fullName: 'Second Athlete' })
      saveWorkoutHistory(foreignEmail, [createWorkoutSession('second', '2026-12-06', 1, 'Second Lift')])
      saveBodyweightLog(foreignEmail, adultUser, [foreignMeasurement])

      const view = renderWithAuth(<DashboardPage />, '/dashboard', account(ownEmail))
      expect(screen.getByRole('alert', { name: 'Bodyweight data unavailable' })).toBeInTheDocument()
      expect(screen.getByText('First Lift 1')).toBeInTheDocument()
      view.rerender(
        <MemoryRouter><AuthContext.Provider value={{ ...authValue, ...account(foreignEmail) }}>
          <DashboardPage />
        </AuthContext.Provider></MemoryRouter>,
      )
      expect(screen.getByRole('heading', { name: 'Welcome, Second.' })).toBeInTheDocument()
      expect(screen.getByText('Second Lift 1')).toBeInTheDocument()
      expect(screen.getByRole('region', { name: 'Bodyweight check-in' })).toHaveTextContent('143.7 kg')
      expect(document.body).not.toHaveTextContent(/First|234|12 Oct 2026|bodyweight data unavailable/i)
      view.rerender(
        <MemoryRouter><AuthContext.Provider value={{ ...authValue, ...account('privacy-missing@example.com') }}>
          <DashboardPage />
        </AuthContext.Provider></MemoryRouter>,
      )
      expect(screen.getByRole('heading', { name: 'Training details are unavailable in this browser' }))
        .toBeInTheDocument()
      expect(document.body).not.toHaveTextContent(/First|Second|143\.7|234|6 Dec 2026/i)
      expect(screen.queryByRole('region', { name: 'Coaching recommendations' })).not.toBeInTheDocument()
    })

    it('removes previous-account records and recommendations when switching accounts', () => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date(2026, 11, 6, 12))
      saveOnboardingData(ownEmail, { ...adultUser, fullName: 'First Athlete' })
      saveWorkoutHistory(ownEmail, [createWorkoutSession('first', '2026-12-05', 1, 'First Lift')])
      saveBodyweightLog(ownEmail, adultUser, [
        { ...ownMeasurement, date: '2026-11-24' },
        ownMeasurement,
      ])
      saveOnboardingData(foreignEmail, { ...performanceFocusedAdult, fullName: 'Second Athlete' })
      saveWorkoutHistory(foreignEmail, [createWorkoutSession('second', '2026-12-06', 1, 'Second Lift')])
      const view = renderWithAuth(<DashboardPage />, '/dashboard', account(ownEmail))
      expect(screen.getByRole('heading', { name: 'Bodyweight progress may be stalled' })).toBeInTheDocument()
      expect(screen.getByText('First Lift 1')).toBeInTheDocument()

      view.rerender(
        <MemoryRouter><AuthContext.Provider value={{ ...authValue, ...account(foreignEmail) }}>
          <DashboardPage />
        </AuthContext.Provider></MemoryRouter>,
      )
      expect(screen.getByRole('heading', { name: 'Welcome, Second.' })).toBeInTheDocument()
      expect(screen.getByText('Second Lift 1')).toBeInTheDocument()
      expectNoBodyweightContent()
      expect(document.body).not.toHaveTextContent(/First|81\.3|5 Dec 2026/i)
    })

    it('keeps strength-goal dismissal scoped to its account', () => {
      const achievedProfile = {
        ...performanceFocusedAdult,
        lifts: [{ ...adultUser.lifts[0], completedAt: '2026-11-20' }],
      }
      saveOnboardingData(ownEmail, achievedProfile)
      saveOnboardingData(foreignEmail, achievedProfile)
      const view = renderWithAuth(<DashboardPage />, '/dashboard', account(ownEmail))
      fireEvent.click(screen.getByRole('button', { name: 'Keep current goal' }))
      expect(screen.getByText('Your current goal is marked complete.')).toBeInTheDocument()

      view.rerender(
        <MemoryRouter><AuthContext.Provider value={{ ...authValue, ...account(foreignEmail) }}>
          <DashboardPage />
        </AuthContext.Provider></MemoryRouter>,
      )
      expect(screen.getByRole('button', { name: 'Keep current goal' })).toBeInTheDocument()
      expect(screen.queryByText('Your current goal is marked complete.')).not.toBeInTheDocument()
      view.rerender(
        <MemoryRouter><AuthContext.Provider value={{ ...authValue, ...account(ownEmail) }}>
          <DashboardPage />
        </AuthContext.Provider></MemoryRouter>,
      )
      expect(screen.getByText('Your current goal is marked complete.')).toBeInTheDocument()
    })

    it.each([
      ['profile', getOnboardingStorageKey],
      ['workout', getWorkoutStorageKey],
      ['bodyweight', getBodyweightStorageKey],
    ])('does not reveal raw %s source errors or identifiers', (_source, getKey) => {
      saveOnboardingData(ownEmail, adultUser)
      saveWorkoutHistory(ownEmail, [createWorkoutSession('own', '2026-12-06', 1, 'Own Lift')])
      saveBodyweightLog(ownEmail, adultUser, [ownMeasurement])
      const key = getKey(ownEmail)
      localStorage.setItem(key, '{RawPrivateMarker143.7')
      renderWithAuth(<DashboardPage />, '/dashboard', account(ownEmail))

      const alerts = screen.getAllByRole('alert')
      expect(alerts.length).toBeGreaterThan(0)
      for (const alert of alerts) {
        expect(alert).not.toHaveTextContent(/RawPrivateMarker|143\.7|privacy-own|privacy%2Down|strength-coach:/i)
      }
      expect(document.body).not.toHaveTextContent(/RawPrivateMarker|143\.7|privacy%2Down|strength-coach:/i)
      expect(document.body).not.toHaveTextContent(key)
      if (getKey !== getOnboardingStorageKey) {
        expect(screen.getByRole('heading', { name: 'Strength goals' })).toBeInTheDocument()
      }
    })

    it.each([
      ['profile', getOnboardingStorageKey],
      ['workout', getWorkoutStorageKey],
      ['bodyweight', getBodyweightStorageKey],
    ])('sanitizes an unexpected %s storage failure', (_source, getKey) => {
      saveOnboardingData(ownEmail, adultUser)
      saveWorkoutHistory(ownEmail, [createWorkoutSession('own', '2026-12-06', 1, 'Own Lift')])
      saveBodyweightLog(ownEmail, adultUser, [ownMeasurement])
      const key = getKey(ownEmail)
      const originalGetItem = Storage.prototype.getItem
      const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(function (storageKey) {
        if (storageKey === key) throw new Error(`RawStorageSecret ${key} 143.7`)
        return originalGetItem.call(localStorage, storageKey)
      })
      try {
        renderWithAuth(<DashboardPage />, '/dashboard', account(ownEmail))
        expect(screen.getAllByRole('alert').length).toBeGreaterThan(0)
        expect(document.body).not.toHaveTextContent(/RawStorageSecret|143\.7|strength-coach:/i)
        expect(document.body).not.toHaveTextContent(key)
      } finally {
        getItem.mockRestore()
      }
    })

    it('does not reveal a raw profile-service failure on the protected Dashboard route', async () => {
      profileServiceMocks.profileExists.mockRejectedValueOnce(
        new Error('RawServiceSecret privacy-own%40example.com 143.7'),
      )
      renderWithAuth(<AppRoutes />, '/dashboard', account(ownEmail))
      expect(await screen.findByRole('alert')).toHaveTextContent('We could not check your profile.')
      expect(document.body).not.toHaveTextContent(/RawServiceSecret|privacy-own|143\.7/i)
      expect(screen.queryByRole('heading', { name: 'Strength goals' })).not.toBeInTheDocument()
    })

    it('unmounts protected Dashboard content after sign-out', async () => {
      saveOnboardingData(ownEmail, adultUser)
      saveWorkoutHistory(ownEmail, [createWorkoutSession('own', '2026-12-06', 1, 'Own Lift')])
      profileServiceMocks.profileExists.mockResolvedValue(true)
      const view = renderWithAuth(<AppRoutes />, '/dashboard', account(ownEmail))
      expect(await screen.findByText('Own Lift 1')).toBeInTheDocument()
      view.rerender(
        <MemoryRouter initialEntries={['/dashboard']}>
          <AuthContext.Provider value={{ ...authValue, user: null, email: null }}>
            <AppRoutes />
          </AuthContext.Provider>
        </MemoryRouter>,
      )
      expect(screen.queryByText('Own Lift 1')).not.toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: 'Strength goals' })).not.toBeInTheDocument()
      expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument()
    })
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
