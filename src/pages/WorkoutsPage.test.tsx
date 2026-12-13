import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthContext, type AuthContextValue } from '../auth/context'
import { readWorkoutHistory, saveWorkoutHistory } from '../lib/workoutStorage'
import { saveOnboardingData } from '../lib/onboardingStorage'
import { adultUser, TEST_EMAIL } from '../test/fixtures/users'
import { WorkoutsPage } from './WorkoutsPage'

const authValue = {
  user: {
    id: 'workout-test-user',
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
  signInWithPassword: vi.fn(async () => ({ user: null, session: null, error: null })),
  signUpWithPassword: vi.fn(async () => ({ user: null, session: null, error: null })),
  sendMagicLink: vi.fn(async () => null),
  sendPasswordResetEmail: vi.fn(async () => null),
  updatePassword: vi.fn(async () => null),
  retrySessionInitialization: vi.fn(async () => undefined),
  isPasswordRecovery: false,
  signInWithGoogle: vi.fn(async () => null),
  signOut: vi.fn(async () => null),
} satisfies AuthContextValue

function renderPage(email = TEST_EMAIL) {
  return render(
    <MemoryRouter>
      <AuthContext.Provider value={{ ...authValue, email, user: { ...authValue.user, email } }}>
        <WorkoutsPage />
      </AuthContext.Provider>
    </MemoryRouter>,
  )
}

describe('WorkoutsPage', () => {
  beforeEach(() => {
    localStorage.clear()
    saveOnboardingData(TEST_EMAIL, adultUser)
  })

  it('creates, saves and retrieves a single exercise workout', async () => {
    const user = userEvent.setup()
    renderPage()

    const exercise = screen.getByLabelText('Exercise')
    await user.clear(exercise)
    await user.type(exercise, 'Bench Press')
    fireEvent.change(screen.getByLabelText('Date'), {
      target: { value: '2026-12-10' },
    })
    await user.clear(screen.getByLabelText('Weight (kg)'))
    await user.type(screen.getByLabelText('Weight (kg)'), '82.5')
    await user.clear(screen.getByLabelText('Reps'))
    await user.type(screen.getByLabelText('Reps'), '8')
    await user.clear(screen.getByLabelText('Sets'))
    await user.type(screen.getByLabelText('Sets'), '3')
    await user.click(screen.getByRole('radio', { name: /Amber/ }))
    await user.type(screen.getByLabelText('Notes'), 'Controlled tempo')
    await user.click(screen.getByRole('button', { name: /Save workout session/ }))

    expect(screen.getByRole('status')).toHaveTextContent('Workout saved to your history.')
    expect(screen.getByText('Bench Press')).toBeInTheDocument()
    expect(screen.getByText('82.5 kg')).toBeInTheDocument()
    expect(screen.getByText('Controlled tempo')).toBeInTheDocument()

    const saved = readWorkoutHistory(TEST_EMAIL)
    expect(saved).toHaveLength(1)
    expect(saved[0].date).toBe('2026-12-10')
    expect(saved[0].entries[0]).toMatchObject({
      exerciseName: 'Bench Press',
      weight: '82.5',
      reps: '8',
      sets: '3',
      effort: 'amber',
      notes: 'Controlled tempo',
    })
  })

  it('adds and removes multiple exercise entries', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.click(screen.getByRole('button', { name: 'Add exercise' }))
    expect(screen.getAllByText(/Exercise [12]/)).toHaveLength(2)

    await user.click(screen.getByRole('button', { name: 'Remove exercise 2' }))
    expect(screen.queryByText('Exercise 2')).not.toBeInTheDocument()
  })

  it('rejects a future session date', () => {
    renderPage()

    fireEvent.change(screen.getByLabelText('Date'), {
      target: { value: '2099-12-14' },
    })
    const saveButton = screen.getByRole('button', { name: /Save workout session/ })
    fireEvent.submit(saveButton.closest('form') as HTMLFormElement)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Choose a workout date that is not in the future.',
    )
  })

  it('requires every entry to have exercise, weight, reps, sets and effort', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.clear(screen.getByLabelText('Exercise'))
    await user.clear(screen.getByLabelText('Weight (kg)'))
    await user.clear(screen.getByLabelText('Reps'))
    await user.clear(screen.getByLabelText('Sets'))
    const saveButton = screen.getByRole('button', { name: /Save workout session/ })
    fireEvent.submit(saveButton.closest('form') as HTMLFormElement)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Complete the exercise, weight, reps, sets, and effort rating for every entry.',
    )
  })

  it('shows account-isolated workout history', () => {
    saveWorkoutHistory(TEST_EMAIL, [{
      id: 'own',
      date: '2026-12-10',
      weightUnit: 'kg',
      entries: [{
        id: 'own-entry',
        exerciseName: 'Own Lift',
        weight: '90',
        reps: '5',
        sets: '3',
        effort: 'green',
        notes: 'Own note',
      }],
      createdAt: '2026-12-10T12:00:00.000Z',
    }])
    saveWorkoutHistory('other@example.com', [{
      id: 'foreign',
      date: '2026-12-11',
      weightUnit: 'kg',
      entries: [{
        id: 'foreign-entry',
        exerciseName: 'Foreign Lift',
        weight: '120',
        reps: '1',
        sets: '1',
        effort: 'red',
        notes: 'Foreign note',
      }],
      createdAt: '2026-12-11T12:00:00.000Z',
    }])

    renderPage()

    expect(screen.getByText('Own Lift')).toBeInTheDocument()
    expect(screen.queryByText('Foreign Lift')).not.toBeInTheDocument()
  })

  it('groups multiple exercises into a session and shows the exercise count', () => {
    saveWorkoutHistory(TEST_EMAIL, [{
      id: 'grouped-session',
      date: '2026-12-10',
      weightUnit: 'kg',
      entries: [
        {
          id: 'entry-1',
          exerciseName: 'Bench Press',
          weight: '82.5',
          reps: '8',
          sets: '3',
          effort: 'amber',
          notes: 'Controlled tempo',
        },
        {
          id: 'entry-2',
          exerciseName: 'Dumbbell Row',
          weight: '30',
          reps: '10',
          sets: '3',
          effort: 'green',
          notes: '',
        },
      ],
      createdAt: '2026-12-10T12:00:00.000Z',
    }])

    renderPage()

    const session = screen.getByRole('article')
    expect(within(session).getByRole('heading', { name: '10 Dec 2026' })).toBeInTheDocument()
    expect(within(session).getByText('2 exercises')).toBeInTheDocument()
    expect(within(session).getByRole('heading', { name: 'Bench Press' })).toBeInTheDocument()
    expect(within(session).getByRole('heading', { name: 'Dumbbell Row' })).toBeInTheDocument()
    expect(within(session).getByText('82.5 kg')).toBeInTheDocument()
    expect(within(session).getByText('Controlled tempo')).toBeInTheDocument()
  })

  it('keeps separate sessions distinct and ordered newest first', () => {
    saveWorkoutHistory(TEST_EMAIL, [
      {
        id: 'older-session',
        date: '2026-12-09',
        weightUnit: 'kg',
        entries: [{
          id: 'older-entry',
          exerciseName: 'Older Lift',
          weight: '70',
          reps: '6',
          sets: '3',
          effort: 'green',
          notes: '',
        }],
        createdAt: '2026-12-09T12:00:00.000Z',
      },
      {
        id: 'newer-session',
        date: '2026-12-10',
        weightUnit: 'kg',
        entries: [{
          id: 'newer-entry',
          exerciseName: 'Newer Lift',
          weight: '95',
          reps: '5',
          sets: '3',
          effort: 'red',
          notes: 'Challenging',
        }],
        createdAt: '2026-12-10T12:00:00.000Z',
      },
    ])

    renderPage()

    const sessions = screen.getAllByRole('article')
    expect(sessions).toHaveLength(2)
    expect(within(sessions[0]).getByText('Newer Lift')).toBeInTheDocument()
    expect(within(sessions[0]).getByText('1 exercise')).toBeInTheDocument()
    expect(within(sessions[1]).getByText('Older Lift')).toBeInTheDocument()
  })

  it('shows a storage read error without exposing it as account data', () => {
    localStorage.setItem(
      'strength-coach:workouts:v1:athlete%40example.com',
      '{invalid',
    )

    renderPage()

    expect(screen.getByRole('heading', {
      name: 'We couldn’t load your workout data',
    })).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Your saved workout history could not be read.',
    )
  })

  it('shows a storage write error after a valid workout submission', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Workout storage unavailable')
    })
    const user = userEvent.setup()
    renderPage()

    await user.clear(screen.getByLabelText('Exercise'))
    await user.type(screen.getByLabelText('Exercise'), 'Back Squat')
    await user.clear(screen.getByLabelText('Weight (kg)'))
    await user.type(screen.getByLabelText('Weight (kg)'), '100')
    await user.clear(screen.getByLabelText('Reps'))
    await user.type(screen.getByLabelText('Reps'), '5')
    await user.clear(screen.getByLabelText('Sets'))
    await user.type(screen.getByLabelText('Sets'), '3')
    await user.click(screen.getByRole('radio', { name: /Red/ }))
    await user.click(screen.getByRole('button', { name: /Save workout session/ }))

    expect(screen.getByRole('alert')).toHaveTextContent('Workout storage unavailable')
  })
})
