import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthError } from '@supabase/supabase-js'
import type { ReactNode } from 'react'
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthContext, type AuthContextValue } from '../auth/context'
import { AppRoutes } from '../App'
import { MemberHeader } from '../components/MemberHeader'
import { LoginPage } from './LoginPage'
import { SignupPage } from './SignupPage'
import { TEST_EMAIL } from '../test/fixtures/users'

const profileMocks = vi.hoisted(() => ({
  profileExists: vi.fn(),
}))

vi.mock('../lib/profileService', () => ({
  profileExists: profileMocks.profileExists,
}))

const authenticatedUser = {
  id: 'supabase-user',
  app_metadata: {},
  user_metadata: {},
  aud: 'authenticated',
  created_at: '2026-01-01T00:00:00.000Z',
  email: TEST_EMAIL,
} satisfies NonNullable<AuthContextValue['user']>

function createAuthValue(overrides: Partial<AuthContextValue> = {}): AuthContextValue {
  return {
    user: null,
    session: null,
    email: null,
    isLoading: false,
    initializationError: null,
    signInWithPassword: vi.fn(async () => ({
      user: authenticatedUser,
      session: null,
      error: null,
    })),
    signUpWithPassword: vi.fn(async () => ({
      user: null,
      session: null,
      error: null,
    })),
    sendMagicLink: vi.fn(async () => null),
    signInWithGoogle: vi.fn(async () => null),
    signOut: vi.fn(async () => null),
    ...overrides,
  }
}

function LocationProbe() {
  const location = useLocation()
  return <output aria-label="Current route">{location.pathname}</output>
}

function NavigationControl() {
  const navigate = useNavigate()
  return (
    <button type="button" onClick={() => navigate('/dashboard')}>
      Open dashboard
    </button>
  )
}

function renderWithAuth(ui: ReactNode, auth: AuthContextValue, initialEntry = '/') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AuthContext.Provider value={auth}>{ui}</AuthContext.Provider>
    </MemoryRouter>,
  )
}

describe('Supabase authentication flows', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    profileMocks.profileExists.mockReset().mockResolvedValue(false)
  })

  it('authenticates with email and password, then routes new users to onboarding', async () => {
    const user = userEvent.setup()
    const auth = createAuthValue({ user: authenticatedUser, email: TEST_EMAIL })
    renderWithAuth(
      <>
        <AppRoutes />
        <LocationProbe />
      </>,
      auth,
      '/login',
    )

    await user.type(screen.getByLabelText('Email'), TEST_EMAIL)
    await user.type(screen.getByLabelText('Password'), 'a-secure-password')
    await user.click(screen.getByRole('button', { name: 'Log in with password' }))

    expect(auth.signInWithPassword).toHaveBeenCalledWith(TEST_EMAIL, 'a-secure-password')
    expect(await screen.findByText('Build your profile')).toBeInTheDocument()
    expect(screen.getByLabelText('Current route')).toHaveTextContent('/onboarding')
    expect(profileMocks.profileExists).toHaveBeenCalledWith(authenticatedUser.id)
  })

  it('sends email magic links and starts Google OAuth from login', async () => {
    const user = userEvent.setup()
    const auth = createAuthValue()
    renderWithAuth(<LoginPage />, auth)

    await user.type(screen.getByLabelText('Email'), TEST_EMAIL)
    await user.click(screen.getByRole('button', { name: 'Email me a magic link' }))
    expect(auth.sendMagicLink).toHaveBeenCalledWith(TEST_EMAIL)
    expect(await screen.findByRole('status')).toHaveTextContent('Check your email')

    await user.click(screen.getByRole('button', { name: 'Continue with Google' }))
    expect(auth.signInWithGoogle).toHaveBeenCalledOnce()
  })

  it('does not create accounts when passwords do not match', async () => {
    const user = userEvent.setup()
    const auth = createAuthValue()
    renderWithAuth(<SignupPage />, auth)

    await user.type(screen.getByLabelText('Email'), TEST_EMAIL)
    await user.type(screen.getByLabelText('Password'), 'a-secure-password')
    await user.type(screen.getByLabelText('Confirm password'), 'a-different-password')
    await user.click(screen.getByRole('button', { name: 'Create account with email' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Passwords do not match.')
    expect(auth.signUpWithPassword).not.toHaveBeenCalled()
  })

  it('creates email/password accounts and explains the email-confirmation step', async () => {
    const user = userEvent.setup()
    const auth = createAuthValue()
    renderWithAuth(<SignupPage />, auth)

    await user.type(screen.getByLabelText('Email'), TEST_EMAIL)
    await user.type(screen.getByLabelText('Password'), 'a-secure-password')
    await user.type(screen.getByLabelText('Confirm password'), 'a-secure-password')
    await user.click(screen.getByRole('button', { name: 'Create account with email' }))

    expect(auth.signUpWithPassword).toHaveBeenCalledWith(TEST_EMAIL, 'a-secure-password')
    expect(await screen.findByRole('status')).toHaveTextContent('Check your email to confirm your account')
  })

  it('finishes OAuth callbacks by routing authenticated users to onboarding', async () => {
    renderWithAuth(
      <AppRoutes />,
      createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
      '/auth/callback',
    )

    expect(await screen.findByText('Build your profile')).toBeInTheDocument()
  })

  it('skips onboarding when the authenticated user already has a profile row', async () => {
    profileMocks.profileExists.mockResolvedValue(true)

    renderWithAuth(
      <>
        <AppRoutes />
        <LocationProbe />
      </>,
      createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
      '/auth/callback',
    )

    await waitFor(() => {
      expect(screen.getByLabelText('Current route')).toHaveTextContent('/dashboard')
    })
    expect(screen.queryByText('Build your profile')).not.toBeInTheDocument()
  })

  it('reruns the profile check when onboarding completion changes the destination', async () => {
    const user = userEvent.setup()
    profileMocks.profileExists.mockResolvedValue(false)

    renderWithAuth(
      <>
        <AppRoutes />
        <NavigationControl />
        <LocationProbe />
      </>,
      createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
      '/onboarding',
    )

    expect(await screen.findByText('Build your profile')).toBeInTheDocument()
    expect(screen.getByLabelText('Current route')).toHaveTextContent('/onboarding')
    expect(profileMocks.profileExists).toHaveBeenCalledTimes(1)

    profileMocks.profileExists.mockResolvedValue(true)
    await user.click(screen.getByRole('button', { name: 'Open dashboard' }))

    await waitFor(() => {
      expect(screen.getByLabelText('Current route')).toHaveTextContent('/dashboard')
    })
    expect(profileMocks.profileExists).toHaveBeenCalledTimes(2)
  })

  it('shows profile loading while the Supabase existence check is pending', async () => {
    let resolveProfileCheck!: (exists: boolean) => void
    profileMocks.profileExists.mockReturnValue(new Promise<boolean>((resolve) => {
      resolveProfileCheck = resolve
    }))

    renderWithAuth(
      <AppRoutes />,
      createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
      '/dashboard',
    )

    expect(await screen.findByRole('status')).toHaveTextContent('Loading profile...')
    resolveProfileCheck(true)
    await waitFor(() => expect(screen.queryByText('Loading profile...')).not.toBeInTheDocument())
  })

  it('blocks onboarding until a Supabase user is present', () => {
    renderWithAuth(<AppRoutes />, createAuthValue(), '/onboarding')

    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument()
    expect(screen.queryByText('Build your profile')).not.toBeInTheDocument()
  })

  it('logs out after Supabase confirms sign-out', async () => {
    const user = userEvent.setup()
    const auth = createAuthValue({
      user: authenticatedUser,
      email: TEST_EMAIL,
    })
    renderWithAuth(
      <>
        <Routes>
          <Route path="/member" element={<MemberHeader />} />
          <Route path="/" element={<p>Signed out</p>} />
        </Routes>
        <LocationProbe />
      </>,
      auth,
      '/member',
    )

    await user.click(screen.getByRole('button', { name: 'Log out' }))
    expect(auth.signOut).toHaveBeenCalledOnce()
    expect(await screen.findByText('Signed out')).toBeInTheDocument()
    expect(screen.getByLabelText('Current route')).toHaveTextContent('/')
  })

  it('surfaces Supabase sign-out failures without silently redirecting', async () => {
    const user = userEvent.setup()
    const auth = createAuthValue({
      user: authenticatedUser,
      email: TEST_EMAIL,
      signOut: vi.fn(async () => new AuthError('Logout unavailable')),
    })
    renderWithAuth(<MemberHeader />, auth)

    await user.click(screen.getByRole('button', { name: 'Log out' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Logout unavailable')
  })
})
