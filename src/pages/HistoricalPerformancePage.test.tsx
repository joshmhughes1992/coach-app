import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthContext, type AuthContextValue } from '../auth/context'
import { TEST_EMAIL } from '../test/fixtures/users'
import { readHistoricalPerformances } from '../lib/historicalPerformanceStorage'
import { HistoricalPerformancePage } from './HistoricalPerformancePage'

const authValue = {
  user: {
    id: 'historical-test-user',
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

function renderPage() {
  return render(
    <MemoryRouter>
      <AuthContext.Provider value={authValue}>
        <HistoricalPerformancePage />
      </AuthContext.Provider>
    </MemoryRouter>,
  )
}

describe('HistoricalPerformancePage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('creates and retrieves an exact-date historical result', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.type(screen.getByLabelText('Activity name'), 'Back Squat')
    await user.selectOptions(screen.getByLabelText('Result type'), 'weight')
    await user.clear(screen.getByLabelText('Result'))
    await user.type(screen.getByLabelText('Result'), '140')
    await user.type(screen.getByLabelText('Unit'), 'kg')
    await user.type(screen.getByLabelText('Measured subject'), 'Back Squat')
    await user.click(screen.getByRole('button', { name: /Add past activity/ }))

    expect(screen.getByRole('status')).toHaveTextContent('Past activity saved.')
    expect(screen.getAllByText('Back Squat').length).toBeGreaterThan(0)
    expect(readHistoricalPerformances(TEST_EMAIL)).toHaveLength(1)
  })

  it('supports edit and delete', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.type(screen.getByLabelText('Activity name'), '5K Run')
    await user.selectOptions(screen.getByLabelText('Result type'), 'time')
    await user.clear(screen.getByLabelText('Result'))
    await user.type(screen.getByLabelText('Result'), '1500')
    await user.type(screen.getByLabelText('Unit'), 'seconds')
    await user.type(screen.getByLabelText('Measured subject'), '5K run')
    await user.selectOptions(screen.getByLabelText('Record comparison'), 'lower')
    await user.click(screen.getByRole('button', { name: /Add past activity/ }))

    await user.click(screen.getByRole('button', { name: 'Edit' }))
    await user.clear(screen.getByLabelText('Result'))
    await user.type(screen.getByLabelText('Result'), '1480')
    await user.click(screen.getByRole('button', { name: /Save changes/ }))
    expect(screen.getAllByText(/1480 seconds/).length).toBeGreaterThan(0)

    await user.click(screen.getByRole('button', { name: 'Delete' }))
    expect(readHistoricalPerformances(TEST_EMAIL)).toEqual([])
  })

  it('rejects future dates', async () => {
    const user = userEvent.setup()
    renderPage()
    await user.type(screen.getByLabelText('Activity name'), 'Test')
    await user.type(screen.getByLabelText('Result'), '10')
    await user.type(screen.getByLabelText('Measured subject'), 'Test')
    const exactDateInputs = screen.getAllByLabelText('Exact date')
    fireEvent.change(exactDateInputs[exactDateInputs.length - 1], {
      target: { value: '2099-12-31' },
    })
    await user.click(screen.getByRole('button', { name: /Add past activity/ }))
    expect(screen.getByRole('alert')).toHaveTextContent(/not in the future/)
  })

  it('allows an athlete to mark a saved result as a manual record', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.type(screen.getByLabelText('Activity name'), 'Bench Press')
    await user.clear(screen.getByLabelText('Result'))
    await user.type(screen.getByLabelText('Result'), '100')
    await user.type(screen.getByLabelText('Measured subject'), 'Bench Press')
    await user.click(screen.getByRole('button', { name: /Add past activity/ }))
    await user.click(screen.getByRole('button', { name: 'Mark as record' }))

    expect(screen.getByText('Manual record')).toBeInTheDocument()
  })

  it('supports month-only and year-only precision while preserving editing', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.click(screen.getByRole('radio', { name: /Month only/ }))
    await user.type(screen.getByLabelText('Activity name'), 'Monthly Test')
    await user.clear(screen.getByLabelText('Result'))
    await user.type(screen.getByLabelText('Result'), '25')
    await user.type(screen.getByLabelText('Measured subject'), 'Monthly Test')
    fireEvent.change(screen.getByLabelText('Month'), {
      target: { value: '2024-05' },
    })
    await user.click(screen.getByRole('button', { name: /Add past activity/ }))
    expect(screen.getAllByText(/May 2024/).length).toBeGreaterThan(0)

    await user.click(screen.getByRole('button', { name: 'Edit' }))
    await user.click(screen.getByRole('radio', { name: /Year only/ }))
    await user.clear(screen.getByLabelText('Year'))
    await user.type(screen.getByLabelText('Year'), '2023')
    await user.click(screen.getByRole('button', { name: /Save changes/ }))
    expect(screen.getAllByText('2023').length).toBeGreaterThan(0)
  })

  it('requires evidence for verified results and supports estimated editing', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.type(screen.getByLabelText('Activity name'), 'Fitness Test')
    await user.clear(screen.getByLabelText('Result'))
    await user.type(screen.getByLabelText('Result'), '42')
    await user.type(screen.getByLabelText('Measured subject'), 'Fitness score')
    await user.click(screen.getByRole('radio', { name: /Verified/ }))
    await user.click(screen.getByRole('button', { name: /Add past activity/ }))
    expect(screen.getByRole('alert')).toHaveTextContent(/evidence source/)

    await user.type(screen.getByLabelText(/Evidence source/), 'Old training log')
    await user.type(screen.getByLabelText(/Evidence note/), 'Copied from a dated notebook')
    await user.click(screen.getByRole('button', { name: /Add past activity/ }))
    expect(screen.getByText(/Old training log/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Edit' }))
    await user.click(screen.getByRole('radio', { name: /Estimated/ }))
    await user.click(screen.getByLabelText(/Evidence source/))
    await user.click(screen.getByRole('button', { name: /Save changes/ }))
    expect(screen.getByText(/Estimated/)).toBeInTheDocument()
  })
})
