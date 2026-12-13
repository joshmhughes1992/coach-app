import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthError } from '@supabase/supabase-js'
import { useState, type ReactNode } from 'react'
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthContext, type AuthContextValue } from '../auth/context'
import { AppRoutes } from '../App'
import { MemberHeader } from '../components/MemberHeader'
import { LoginPage } from './LoginPage'
import { SignupPage } from './SignupPage'
import PasswordResetPage from './PasswordResetPage'
import { adultUser, TEST_EMAIL } from '../test/fixtures/users'
import { saveOnboardingData } from '../lib/onboardingStorage'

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
    sendPasswordResetEmail: vi.fn(async () => null),
    updatePassword: vi.fn(async () => null),
    retrySessionInitialization: vi.fn(async () => undefined),
    isPasswordRecovery: false,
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

function BrowserBackControl() {
  const navigate = useNavigate()
  return (
    <button type="button" onClick={() => navigate(-1)}>
      Browser back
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

function expectNoProtectedDashboardContent() {
  expect(screen.queryByText('YOUR TRAINING SPACE')).not.toBeInTheDocument()
  expect(screen.queryByText('Ready to train')).not.toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Primary summary' })).not.toBeInTheDocument()
  expect(screen.queryByText('Strength goals')).not.toBeInTheDocument()
}

function expectLoadingStatus(text: string) {
  expect(screen.getByText(text, { exact: true })).toHaveAttribute('role', 'status')
}

describe('Supabase authentication flows', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    profileMocks.profileExists.mockReset().mockResolvedValue(false)
  })

  it('submits email and password login', async () => {
    const user = userEvent.setup()
    profileMocks.profileExists.mockResolvedValue(true)
    saveOnboardingData(TEST_EMAIL, adultUser)

    function StatefulLoginHarness() {
      const [auth, setAuth] = useState<AuthContextValue>(() => createAuthValue())
      const [signInWithPasswordAction] = useState(() => vi.fn(async () => {
        setAuth((current) => ({
          ...current,
          user: authenticatedUser,
          session: null,
          email: TEST_EMAIL,
          isLoading: false,
          initializationError: null,
        }))
        return {
          user: authenticatedUser,
          session: null,
          error: null,
        }
      }))
      return (
        <AuthContext.Provider value={{ ...auth, signInWithPassword: signInWithPasswordAction }}>
          <AppRoutes />
          <LocationProbe />
        </AuthContext.Provider>
      )
    }

    render(
      <MemoryRouter initialEntries={['/login']}>
        <StatefulLoginHarness />
      </MemoryRouter>,
    )

    await user.type(screen.getByLabelText('Email'), TEST_EMAIL)
    await user.type(screen.getByLabelText('Password'), 'a-secure-password')
    await user.click(screen.getByRole('button', { name: 'Log in with password' }))

    await waitFor(() => {
      expect(screen.getByLabelText('Current route')).toHaveTextContent('/dashboard')
    })
  })

  it('clears a login failure and succeeds on retry using the same form', async () => {
    const user = userEvent.setup()
    saveOnboardingData(TEST_EMAIL, adultUser)
    profileMocks.profileExists.mockResolvedValue(true)

    function StatefulLoginHarness() {
      const [auth, setAuth] = useState<AuthContextValue>(() => createAuthValue())
      const [attempt, setAttempt] = useState(0)
      const signInWithPassword = vi.fn(async () => {
        if (attempt === 0) {
          setAttempt(1)
          return {
            user: null,
            session: null,
            error: {
              code: 'invalid_credentials',
              status: 400,
              message: 'Raw invalid credential detail',
            } as AuthError,
          }
        }
        setAuth((current) => ({
          ...current,
          user: authenticatedUser,
          session: null,
          email: TEST_EMAIL,
          isLoading: false,
          initializationError: null,
        }))
        return {
          user: authenticatedUser,
          session: null,
          error: null,
        }
      })
      return (
        <AuthContext.Provider value={{ ...auth, signInWithPassword }}>
          <AppRoutes />
          <LocationProbe />
        </AuthContext.Provider>
      )
    }

    render(
      <MemoryRouter initialEntries={['/login']}>
        <StatefulLoginHarness />
      </MemoryRouter>,
    )

    await user.type(screen.getByLabelText('Email'), TEST_EMAIL)
    await user.type(screen.getByLabelText('Password'), 'wrong-password')
    await user.click(screen.getByRole('button', { name: 'Log in with password' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Email or password is incorrect.',
    )
    expect(screen.getByLabelText('Email')).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Log in with password' })).toBeEnabled()

    await user.clear(screen.getByLabelText('Password'))
    await user.type(screen.getByLabelText('Password'), 'correct-password')
    await user.click(screen.getByRole('button', { name: 'Log in with password' }))

    await waitFor(() => {
      expect(screen.getByLabelText('Current route')).toHaveTextContent('/dashboard')
    })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Current route')).toHaveTextContent('/dashboard')
  })

  it.each(['/', '/login', '/signup'])(
    'routes an authenticated completed profile away from %s',
    async (path) => {
      profileMocks.profileExists.mockResolvedValue(true)
      saveOnboardingData(TEST_EMAIL, adultUser)
      renderWithAuth(
        <>
          <AppRoutes />
          <LocationProbe />
        </>,
        createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
        path,
      )

      await waitFor(() => {
        expect(screen.getByLabelText('Current route')).toHaveTextContent('/dashboard')
      })
    },
  )

  it.each(['/', '/login', '/signup'])(
    'routes an incomplete Supabase profile from %s to onboarding',
    async (path) => {
      profileMocks.profileExists.mockResolvedValue(false)
      renderWithAuth(
        <>
          <AppRoutes />
          <LocationProbe />
        </>,
        createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
        path,
      )

      expect(await screen.findByRole('heading', { name: 'Build your profile' })).toBeInTheDocument()
      expect(screen.getByLabelText('Current route')).toHaveTextContent('/onboarding')
    },
  )

  it.each(['/', '/login', '/signup'])(
    'routes a missing local profile from %s to onboarding',
    async (path) => {
      profileMocks.profileExists.mockResolvedValue(true)
      renderWithAuth(
        <>
          <AppRoutes />
          <LocationProbe />
        </>,
        createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
        path,
      )

      expect(await screen.findByRole('heading', { name: 'Build your profile' })).toBeInTheDocument()
      expect(screen.getByLabelText('Current route')).toHaveTextContent('/onboarding')
    },
  )

  it.each(['/', '/login', '/signup'])(
    'shows signed-out public content on %s',
    (path) => {
      renderWithAuth(
        <>
          <AppRoutes />
          <LocationProbe />
        </>,
        createAuthValue(),
        path,
      )

      if (path === '/') {
        expect(screen.getByRole('heading', { name: /EVERY REP/i })).toBeInTheDocument()
      } else if (path === '/login') {
        expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument()
      } else {
        expect(screen.getByRole('heading', { name: 'Create your account' })).toBeInTheDocument()
      }
      expect(screen.getByLabelText('Current route')).toHaveTextContent(path)
    },
  )

  it.each(['/', '/login', '/signup'])(
    'waits for authentication initialization before routing public entry route %s',
    (path) => {
    renderWithAuth(
      <AppRoutes />,
      createAuthValue({ isLoading: true }),
      path,
    )
    expectLoadingStatus('Restoring your session…')
    },
  )

  it('keeps protected Dashboard content hidden during unauthenticated session restoration', async () => {
    const view = renderWithAuth(
      <>
        <AppRoutes />
        <LocationProbe />
      </>,
      createAuthValue({ isLoading: true }),
      '/dashboard',
    )

    expectLoadingStatus('Restoring your session…')
    expect(screen.queryByText(/Raw|Session restoration failed/i)).not.toBeInTheDocument()
    expectNoProtectedDashboardContent()

    view.rerender(
      <MemoryRouter initialEntries={['/dashboard']}>
        <AuthContext.Provider value={createAuthValue()}>
          <AppRoutes />
          <LocationProbe />
        </AuthContext.Provider>
      </MemoryRouter>,
    )

    expect(await screen.findByLabelText('Current route')).toHaveTextContent('/login')
    expectNoProtectedDashboardContent()
  })

  it.each(['/', '/login', '/signup'])(
    'keeps authenticated public entry route %s hidden while profile lookup is pending',
    async (path) => {
      let resolveProfileCheck!: (exists: boolean) => void
      profileMocks.profileExists.mockReturnValue(new Promise<boolean>((resolve) => {
        resolveProfileCheck = resolve
      }))

      renderWithAuth(
        <>
          <AppRoutes />
          <LocationProbe />
        </>,
        createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
        path,
      )

      expectLoadingStatus('Loading profile...')
      if (path === '/') {
        expect(screen.queryByRole('heading', { name: /EVERY REP/i })).not.toBeInTheDocument()
        expect(screen.queryByText('Welcome, Alex.')).not.toBeInTheDocument()
        expect(screen.queryByText('YOUR TRAINING SPACE')).not.toBeInTheDocument()
      }
      expect(screen.queryByRole('heading', { name: 'Welcome back' })).not.toBeInTheDocument()
      expect(screen.queryByRole('heading', { name: 'Create your account' })).not.toBeInTheDocument()
      expect(screen.queryByText(/Raw .+ detail|Failed to fetch/i)).not.toBeInTheDocument()
      expectNoProtectedDashboardContent()

      resolveProfileCheck(false)

      expect(await screen.findByRole('heading', { name: 'Build your profile' })).toBeInTheDocument()
      expect(screen.getByLabelText('Current route')).toHaveTextContent('/onboarding')
      expectNoProtectedDashboardContent()
    },
  )

  it('uses replacement routing for an authenticated completed profile opening the root', async () => {
    const user = userEvent.setup()
    profileMocks.profileExists.mockResolvedValue(true)
    saveOnboardingData(TEST_EMAIL, adultUser)
    render(
      <MemoryRouter initialEntries={['/login', '/']}>
        <AuthContext.Provider value={createAuthValue({
          user: authenticatedUser,
          email: TEST_EMAIL,
        })}>
          <>
            <AppRoutes />
            <LocationProbe />
            <BrowserBackControl />
          </>
        </AuthContext.Provider>
      </MemoryRouter>,
    )

    expect(screen.queryByRole('heading', { name: /EVERY REP/i })).not.toBeInTheDocument()
    await waitFor(() => {
      expect(screen.getByLabelText('Current route')).toHaveTextContent('/dashboard')
    })

    await user.click(screen.getByRole('button', { name: 'Browser back' }))
    await waitFor(() => {
      expect(screen.getByLabelText('Current route')).toHaveTextContent('/dashboard')
    })
  })

  it('shows no landing or Dashboard flash while root session restoration is pending', () => {
    renderWithAuth(
      <>
        <AppRoutes />
        <LocationProbe />
      </>,
      createAuthValue({ isLoading: true }),
      '/',
    )

    expectLoadingStatus('Restoring your session…')
    expect(screen.queryByRole('heading', { name: /EVERY REP/i })).not.toBeInTheDocument()
    expect(screen.queryByText('YOUR TRAINING SPACE')).not.toBeInTheDocument()
  })

  it('keeps root lookup failure safe and retries to the completed destination', async () => {
    const user = userEvent.setup()
    saveOnboardingData(TEST_EMAIL, adultUser)
    let resolveRetryProfileCheck!: (exists: boolean) => void
    profileMocks.profileExists
      .mockRejectedValueOnce(new Error('Raw profile service detail'))
      .mockReturnValueOnce(new Promise<boolean>((resolve) => {
        resolveRetryProfileCheck = resolve
      }))

    renderWithAuth(
      <>
        <AppRoutes />
        <LocationProbe />
      </>,
      createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
      '/',
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'We could not check your profile. Check your internet connection and try again.',
    )
    expect(screen.queryByRole('heading', { name: /EVERY REP/i })).not.toBeInTheDocument()
    expect(screen.queryByText('YOUR TRAINING SPACE')).not.toBeInTheDocument()
    expect(screen.queryByText(/Raw profile service detail/i)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expectLoadingStatus('Loading profile...')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()

    act(() => resolveRetryProfileCheck(true))
    await waitFor(() => {
      expect(screen.getByLabelText('Current route')).toHaveTextContent('/dashboard')
    })
  })

  it('shows safe invalid-credential and login-network errors', async () => {
    const user = userEvent.setup()
    const auth = createAuthValue({
      signInWithPassword: vi.fn(async () => ({
        user: null,
        session: null,
        error: {
          code: 'invalid_credentials',
          status: 400,
          message: 'Raw invalid credential provider detail',
        } as AuthError,
      })),
    })
    const { unmount } = renderWithAuth(<LoginPage />, auth)
    await user.type(screen.getByLabelText('Email'), TEST_EMAIL)
    await user.type(screen.getByLabelText('Password'), 'wrong-password')
    await user.click(screen.getByRole('button', { name: 'Log in with password' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Email or password is incorrect.',
    )
    expect(screen.queryByText(/Raw invalid credential provider detail/)).not.toBeInTheDocument()

    unmount()
    const networkAuth = createAuthValue({
      signInWithPassword: vi.fn(async () => ({
        user: null,
        session: null,
        error: {
          code: 'network_error',
          status: 503,
          message: 'Raw network detail',
        } as AuthError,
      })),
    })
    renderWithAuth(<LoginPage />, networkAuth)
    await user.type(screen.getByLabelText('Email'), TEST_EMAIL)
    await user.type(screen.getByLabelText('Password'), 'a-secure-password')
    await user.click(screen.getByRole('button', { name: 'Log in with password' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'We could not sign you in. Check your connection and try again.',
    )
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

  it('shows pending Google and magic-link states and prevents duplicate requests', async () => {
    const user = userEvent.setup()
    let resolveMagicLink!: (value: AuthError | null) => void
    let resolveGoogle!: (value: AuthError | null) => void
    const auth = createAuthValue({
      sendMagicLink: vi.fn(() => new Promise<AuthError | null>((resolve) => {
        resolveMagicLink = resolve
      })),
      signInWithGoogle: vi.fn(() => new Promise<AuthError | null>((resolve) => {
        resolveGoogle = resolve
      })),
    })
    renderWithAuth(<LoginPage />, auth)

    await user.type(screen.getByLabelText('Email'), TEST_EMAIL)
    await user.click(screen.getByRole('button', { name: 'Email me a magic link' }))
    await user.click(screen.getByRole('button', { name: 'Sending sign-in link…' }))
    expect(screen.getByRole('button', { name: 'Sending sign-in link…' })).toBeDisabled()
    expect(auth.sendMagicLink).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'Continue with Google' }))
    await user.click(screen.getByRole('button', { name: 'Connecting to Google…' }))
    expect(screen.getByRole('button', { name: 'Connecting to Google…' })).toBeDisabled()
    expect(auth.signInWithGoogle).toHaveBeenCalledTimes(1)

    resolveMagicLink(null)
    resolveGoogle(null)
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Email me a magic link' })).toBeEnabled()
      expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeEnabled()
    })
  })

  it('shows pending Google state and prevents duplicate signup requests', async () => {
    const user = userEvent.setup()
    let resolveGoogle!: (value: AuthError | null) => void
    const auth = createAuthValue({
      signInWithGoogle: vi.fn(() => new Promise<AuthError | null>((resolve) => {
        resolveGoogle = resolve
      })),
    })
    renderWithAuth(<SignupPage />, auth)

    await user.click(screen.getByRole('button', { name: 'Continue with Google' }))
    await user.click(screen.getByRole('button', { name: 'Connecting to Google…' }))
    expect(screen.getByRole('button', { name: 'Connecting to Google…' })).toBeDisabled()
    expect(auth.signInWithGoogle).toHaveBeenCalledTimes(1)

    resolveGoogle(null)
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeEnabled()
    })
  })

  it('navigates from login to forgot password with the entered email', async () => {
    const user = userEvent.setup()
    const auth = createAuthValue()
    renderWithAuth(
      <>
        <AppRoutes />
        <LocationProbe />
      </>,
      auth,
      '/login',
    )

    await user.type(screen.getByLabelText('Email'), TEST_EMAIL)
    expect(screen.queryByRole('button', { name: 'Send reset link' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Forgot password?' }))

    expect(screen.getByLabelText('Current route')).toHaveTextContent('/auth/forgot-password')
    expect(screen.getByRole('heading', { name: 'Forgot your password?' })).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveValue(TEST_EMAIL)

    await user.clear(screen.getByLabelText('Email'))
    await user.type(screen.getByLabelText('Email'), 'edited@example.com')
    expect(screen.getByLabelText('Email')).toHaveValue('edited@example.com')
  })

  it('directly opens forgot password with an empty editable email field', () => {
    renderWithAuth(
      <AppRoutes />,
      createAuthValue(),
      '/auth/forgot-password',
    )

    expect(screen.getByRole('heading', { name: 'Forgot your password?' })).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveValue('')

    const emailField = screen.getByLabelText('Email')
    expect(emailField).not.toBeDisabled()
  })

  it('rejects empty and invalid forgot-password emails', async () => {
    const user = userEvent.setup()
    const auth = createAuthValue({
      sendPasswordResetEmail: vi.fn(async () => null),
    })
    renderWithAuth(<AppRoutes />, auth, '/auth/forgot-password')

    await user.click(screen.getByRole('button', { name: 'Send reset link' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Enter your email address.')
    expect(auth.sendPasswordResetEmail).not.toHaveBeenCalled()

    await user.type(screen.getByLabelText('Email'), 'not-an-email')
    await user.click(screen.getByRole('button', { name: 'Send reset link' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Enter a valid email address.')
    expect(auth.sendPasswordResetEmail).not.toHaveBeenCalled()
  })

  it('requests a forgot-password reset with neutral success wording', async () => {
    const user = userEvent.setup()
    const auth = createAuthValue({
      sendPasswordResetEmail: vi.fn(async () => null),
    })
    renderWithAuth(<AppRoutes />, auth, '/auth/forgot-password')

    await user.type(screen.getByLabelText('Email'), TEST_EMAIL)
    await user.click(screen.getByRole('button', { name: 'Send reset link' }))

    expect(auth.sendPasswordResetEmail).toHaveBeenCalledWith(TEST_EMAIL)
    expect(await screen.findByRole('status')).toHaveTextContent(
      'If an account exists for this email, a password reset link will be sent.',
    )
  })

  it('shows a safe forgot-password request failure and links back to login', async () => {
    const user = userEvent.setup()
    const auth = createAuthValue({
      sendPasswordResetEmail: vi.fn(async () => new AuthError('Reset unavailable')),
    })
    renderWithAuth(
      <>
        <AppRoutes />
        <LocationProbe />
      </>,
      auth,
      '/auth/forgot-password',
    )

    await user.type(screen.getByLabelText('Email'), TEST_EMAIL)
    await user.click(screen.getByRole('button', { name: 'Send reset link' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'We could not send a password reset email. Please try again.',
    )

    await user.click(screen.getByRole('link', { name: 'Back to login' }))
    expect(screen.getByLabelText('Current route')).toHaveTextContent('/login')
  })

  it('shows neutral forgot-password rate-limit wording', async () => {
    const user = userEvent.setup()
    const auth = createAuthValue({
      sendPasswordResetEmail: vi.fn(async () => ({
        code: 'over_email_send_rate_limit',
        status: 429,
        message: 'Raw reset rate-limit detail',
      } as AuthError)),
    })
    renderWithAuth(<AppRoutes />, auth, '/auth/forgot-password')

    await user.type(screen.getByLabelText('Email'), TEST_EMAIL)
    await user.click(screen.getByRole('button', { name: 'Send reset link' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Too many email requests have been made. Please wait before trying again.',
    )
    expect(screen.queryByText(/Raw reset rate-limit detail/)).not.toBeInTheDocument()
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

  it('shows safe signup failures and neutral existing-account guidance', async () => {
    const user = userEvent.setup()
    const auth = createAuthValue({
      signUpWithPassword: vi.fn(async () => ({
        user: null,
        session: null,
        error: {
          code: 'user_already_exists',
          status: 422,
          message: 'Raw user already registered detail',
        } as AuthError,
      })),
    })
    const { unmount } = renderWithAuth(<SignupPage />, auth)
    await user.type(screen.getByLabelText('Email'), TEST_EMAIL)
    await user.type(screen.getByLabelText('Password'), 'a-secure-password')
    await user.type(screen.getByLabelText('Confirm password'), 'a-secure-password')
    await user.click(screen.getByRole('button', { name: 'Create account with email' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'We could not create an account with these details. Try signing in or reset your password.',
    )
    expect(screen.queryByText(/Raw user already registered detail/)).not.toBeInTheDocument()

    unmount()
    const weakPasswordAuth = createAuthValue({
      signUpWithPassword: vi.fn(async () => ({
        user: null,
        session: null,
        error: {
          code: 'weak_password',
          status: 422,
          message: 'Raw weak password detail',
        } as AuthError,
      })),
    })
    renderWithAuth(<SignupPage />, weakPasswordAuth)
    await user.type(screen.getByLabelText('Email'), TEST_EMAIL)
    await user.type(screen.getByLabelText('Password'), 'a-secure-password')
    await user.type(screen.getByLabelText('Confirm password'), 'a-secure-password')
    await user.click(screen.getByRole('button', { name: 'Create account with email' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Use a stronger password with at least 8 characters.',
    )
  })

  it('shows safe Google initiation failures on login and signup', async () => {
    const user = userEvent.setup()
    const loginAuth = createAuthValue({
      signInWithGoogle: vi.fn(async () => ({
        code: 'oauth_error',
        status: 400,
        message: 'Raw OAuth provider detail',
      } as AuthError)),
    })
    const { unmount } = renderWithAuth(<LoginPage />, loginAuth)
    await user.click(screen.getByRole('button', { name: 'Continue with Google' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to continue with Google. Please try again.',
    )
    expect(screen.queryByText(/Raw OAuth provider detail/)).not.toBeInTheDocument()

    unmount()
    const signupAuth = createAuthValue({
      signInWithGoogle: vi.fn(async () => ({
        code: 'oauth_error',
        status: 400,
        message: 'Raw OAuth provider detail',
      } as AuthError)),
    })
    renderWithAuth(<SignupPage />, signupAuth)
    await user.click(screen.getByRole('button', { name: 'Continue with Google' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to continue with Google. Please try again.',
    )
  })

  it('shows safe magic-link failure and rate-limit wording', async () => {
    const user = userEvent.setup()
    const auth = createAuthValue({
      sendMagicLink: vi.fn(async () => ({
        code: 'email_send_failed',
        status: 500,
        message: 'Raw magic-link delivery detail',
      } as AuthError)),
    })
    const { unmount } = renderWithAuth(<LoginPage />, auth)
    await user.type(screen.getByLabelText('Email'), TEST_EMAIL)
    await user.click(screen.getByRole('button', { name: 'Email me a magic link' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'We could not send a sign-in link. Please try again.',
    )
    expect(screen.queryByText(/Raw magic-link delivery detail/)).not.toBeInTheDocument()

    unmount()
    const rateLimitedAuth = createAuthValue({
      sendMagicLink: vi.fn(async () => ({
        code: 'over_email_send_rate_limit',
        status: 429,
        message: 'Raw rate-limit detail',
      } as AuthError)),
    })
    renderWithAuth(<LoginPage />, rateLimitedAuth)
    await user.type(screen.getByLabelText('Email'), TEST_EMAIL)
    await user.click(screen.getByRole('button', { name: 'Email me a magic link' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Too many email requests have been made. Please wait before trying again.',
    )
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

  it('treats an ordinary verification callback as normal profile routing', async () => {
    profileMocks.profileExists.mockResolvedValue(true)
    saveOnboardingData(TEST_EMAIL, adultUser)
    renderWithAuth(
      <>
        <AppRoutes />
        <LocationProbe />
      </>,
      createAuthValue({
        user: authenticatedUser,
        email: TEST_EMAIL,
        isPasswordRecovery: false,
      }),
      '/auth/callback',
    )

    await waitFor(() => {
      expect(screen.getByLabelText('Current route')).toHaveTextContent('/dashboard')
    })
  })

  it('routes a valid password recovery session to the reset-password page', () => {
    renderWithAuth(
      <AppRoutes />,
      createAuthValue({
        user: authenticatedUser,
        email: TEST_EMAIL,
        isPasswordRecovery: true,
      }),
      '/auth/callback',
    )

    expect(screen.getByRole('heading', { name: 'Choose a new password' })).toBeInTheDocument()
  })

  it('shows a safe error for invalid recovery callbacks', () => {
    renderWithAuth(
      <AppRoutes />,
      createAuthValue(),
      '/auth/callback?error=access_denied&error_code=otp_expired',
    )

    expect(screen.getByRole('heading', { name: 'Password reset link unavailable' })).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Request a new password reset link and try again.',
    )
  })

  it('skips onboarding when the authenticated user already has a profile row', async () => {
    profileMocks.profileExists.mockResolvedValue(true)
    saveOnboardingData(TEST_EMAIL, adultUser)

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
    saveOnboardingData(TEST_EMAIL, adultUser)
    await user.click(screen.getByRole('button', { name: 'Open dashboard' }))

    await waitFor(() => {
      expect(screen.getByLabelText('Current route')).toHaveTextContent('/dashboard')
    })
    expect(profileMocks.profileExists).toHaveBeenCalledTimes(2)
  })

  it('routes a completed Supabase profile with missing local profile to onboarding', async () => {
    profileMocks.profileExists.mockResolvedValue(true)
    renderWithAuth(
      <>
        <AppRoutes />
        <LocationProbe />
      </>,
      createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
      '/dashboard',
    )

    expect(await screen.findByRole('heading', { name: 'Build your profile' })).toBeInTheDocument()
    expect(screen.getByLabelText('Current route')).toHaveTextContent('/onboarding')
  })

  it('routes a completed Supabase profile with incomplete local profile to onboarding', async () => {
    profileMocks.profileExists.mockResolvedValue(true)
    saveOnboardingData(TEST_EMAIL, { ...adultUser, completed: false })
    renderWithAuth(
      <>
        <AppRoutes />
        <LocationProbe />
      </>,
      createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
      '/dashboard',
    )

    expect(await screen.findByRole('heading', { name: 'Build your profile' })).toBeInTheDocument()
    expect(screen.getByLabelText('Current route')).toHaveTextContent('/onboarding')
  })

  it('routes completed profile plus malformed workout history to Dashboard with scoped error', async () => {
    profileMocks.profileExists.mockResolvedValue(true)
    saveOnboardingData(TEST_EMAIL, adultUser)
    localStorage.setItem(
      'strength-coach:workouts:v1:athlete%40example.com',
      '{invalid',
    )

    renderWithAuth(
      <>
        <AppRoutes />
        <LocationProbe />
      </>,
      createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
      '/dashboard',
    )

    expect(await screen.findByText(/We couldn’t load your completed activity\./)).toBeInTheDocument()
    expect(screen.getByLabelText('Current route')).toHaveTextContent('/dashboard')
    expect(screen.queryByRole('heading', { name: 'Build your profile' })).not.toBeInTheDocument()
  })

  it('routes completed profile plus malformed bodyweight history to Dashboard with scoped error', async () => {
    profileMocks.profileExists.mockResolvedValue(true)
    saveOnboardingData(TEST_EMAIL, adultUser)
    localStorage.setItem(
      'strength-coach:bodyweight:v1:athlete%40example.com',
      '{invalid',
    )

    renderWithAuth(
      <>
        <AppRoutes />
        <LocationProbe />
      </>,
      createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
      '/dashboard',
    )

    expect(await screen.findByRole('alert', { name: 'Bodyweight data unavailable' }))
      .toBeInTheDocument()
    expect(screen.getByLabelText('Current route')).toHaveTextContent('/dashboard')
  })

  it('keeps malformed account-keyed onboarding data blocking', async () => {
    profileMocks.profileExists.mockResolvedValue(true)
    localStorage.setItem(
      'strength-coach:onboarding:v1:athlete%40example.com',
      '{invalid',
    )

    renderWithAuth(
      <>
        <AppRoutes />
        <LocationProbe />
      </>,
      createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
      '/dashboard',
    )

    expect(await screen.findByRole('heading', { name: 'Build your profile' })).toBeInTheDocument()
    expect(screen.getByLabelText('Current route')).toHaveTextContent('/onboarding')
  })

  it('does not expose another account workout or profile data during route selection', async () => {
    const otherEmail = 'other-account@example.com'
    profileMocks.profileExists.mockResolvedValue(true)
    saveOnboardingData(TEST_EMAIL, adultUser)
    localStorage.setItem(
      `strength-coach:workouts:v1:${encodeURIComponent(otherEmail)}`,
      '{invalid',
    )
    localStorage.setItem(
      `strength-coach:onboarding:v1:${encodeURIComponent(otherEmail)}`,
      JSON.stringify({
        ...adultUser,
        fullName: 'Other Account Private Name',
      }),
    )

    renderWithAuth(
      <>
        <AppRoutes />
        <LocationProbe />
      </>,
      createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
      '/dashboard',
    )

    expect(await screen.findByText('YOUR TRAINING SPACE')).toBeInTheDocument()
    expect(screen.queryByText(/Other Account Private Name/i)).not.toBeInTheDocument()
  })

  it('allows recreated local onboarding data to permit dashboard access', async () => {
    const user = userEvent.setup()
    profileMocks.profileExists.mockResolvedValue(true)
    renderWithAuth(
      <>
        <AppRoutes />
        <NavigationControl />
        <LocationProbe />
      </>,
      createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
      '/dashboard',
    )

    expect(await screen.findByRole('heading', { name: 'Build your profile' })).toBeInTheDocument()
    saveOnboardingData(TEST_EMAIL, adultUser)
    await user.click(screen.getByRole('button', { name: 'Open dashboard' }))

    await waitFor(() => {
      expect(screen.getByLabelText('Current route')).toHaveTextContent('/dashboard')
    })
  })

  it('shows profile loading and hides Dashboard content until the lookup resolves', async () => {
    let resolveProfileCheck!: (exists: boolean) => void
    profileMocks.profileExists.mockReturnValue(new Promise<boolean>((resolve) => {
      resolveProfileCheck = resolve
    }))
    saveOnboardingData(TEST_EMAIL, adultUser)

    renderWithAuth(
      <>
        <AppRoutes />
        <LocationProbe />
      </>,
      createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
      '/dashboard',
    )

    expectLoadingStatus('Loading profile...')
    expect(screen.queryByText(/Raw .+ detail|Failed to fetch/i)).not.toBeInTheDocument()
    expectNoProtectedDashboardContent()

    resolveProfileCheck(true)

    await waitFor(() => {
      expect(screen.getByLabelText('Current route')).toHaveTextContent('/dashboard')
    })
    expect(screen.queryByText('Loading profile...')).not.toBeInTheDocument()
    expect(screen.getByText('YOUR TRAINING SPACE')).toBeInTheDocument()
  })

  it('routes a completed profile to Dashboard only after destination selection', async () => {
    let resolveProfileCheck!: (exists: boolean) => void
    profileMocks.profileExists.mockReturnValue(new Promise<boolean>((resolve) => {
      resolveProfileCheck = resolve
    }))
    saveOnboardingData(TEST_EMAIL, adultUser)

    renderWithAuth(
      <>
        <AppRoutes />
        <LocationProbe />
      </>,
      createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
      '/dashboard',
    )

    expectLoadingStatus('Loading profile...')
    expectNoProtectedDashboardContent()

    resolveProfileCheck(true)

    await waitFor(() => {
      expect(screen.getByLabelText('Current route')).toHaveTextContent('/dashboard')
    })
  })

  it('routes an incomplete profile to onboarding only after destination selection', async () => {
    let resolveProfileCheck!: (exists: boolean) => void
    profileMocks.profileExists.mockReturnValue(new Promise<boolean>((resolve) => {
      resolveProfileCheck = resolve
    }))

    renderWithAuth(
      <>
        <AppRoutes />
        <LocationProbe />
      </>,
      createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
      '/dashboard',
    )

    expectLoadingStatus('Loading profile...')
    expectNoProtectedDashboardContent()

    resolveProfileCheck(false)

    expect(await screen.findByRole('heading', { name: 'Build your profile' })).toBeInTheDocument()
    expect(screen.getByLabelText('Current route')).toHaveTextContent('/onboarding')
    expectNoProtectedDashboardContent()
  })

  it('blocks onboarding until a Supabase user is present', () => {
    renderWithAuth(<AppRoutes />, createAuthValue(), '/onboarding')

    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument()
    expect(screen.queryByText('Build your profile')).not.toBeInTheDocument()
  })

  it('redirects logged-out users from privacy settings to login', () => {
    renderWithAuth(
      <>
        <AppRoutes />
        <LocationProbe />
      </>,
      createAuthValue(),
      '/settings/privacy',
    )

    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument()
    expect(screen.getByLabelText('Current route')).toHaveTextContent('/login')
  })

  it('redirects authenticated incomplete profiles from privacy settings to onboarding', async () => {
    profileMocks.profileExists.mockResolvedValue(false)
    renderWithAuth(
      <AppRoutes />,
      createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
      '/settings/privacy',
    )

    expect(await screen.findByRole('heading', { name: 'Build your profile' })).toBeInTheDocument()
  })

  it('renders privacy settings for authenticated completed profiles', () => {
    profileMocks.profileExists.mockResolvedValue(true)
    saveOnboardingData(TEST_EMAIL, adultUser)
    renderWithAuth(
      <>
        <AppRoutes />
        <LocationProbe />
      </>,
      createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
      '/settings/privacy',
    )

    expect(screen.getByRole('heading', { name: 'Privacy' })).toBeInTheDocument()
    expect(screen.getByLabelText('Current route')).toHaveTextContent('/settings/privacy')
  })

  it('renders the athlete profile and account summary for a completed profile', async () => {
    profileMocks.profileExists.mockResolvedValue(true)
    saveOnboardingData(TEST_EMAIL, adultUser)
    renderWithAuth(
      <>
        <AppRoutes />
        <LocationProbe />
      </>,
      createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
      '/profile',
    )

    expect(await screen.findByRole('heading', { name: 'Alex Morgan' })).toBeInTheDocument()
    expect(screen.getByText('Intermediate')).toBeInTheDocument()
    expect(screen.getByText('Full coaching experience')).toBeInTheDocument()
    expect(screen.getByText('kg')).toBeInTheDocument()
    expect(screen.getAllByText(TEST_EMAIL).length).toBeGreaterThan(0)
    expect(screen.getByText('Complete')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Edit profile' })).toHaveAttribute('href', '/profile/edit')
    expect(screen.getByRole('link', { name: 'Manage password' })).toHaveAttribute(
      'href',
      '/auth/forgot-password',
    )
  })

  it('opens the existing onboarding structures in profile edit mode', async () => {
    profileMocks.profileExists.mockResolvedValue(true)
    saveOnboardingData(TEST_EMAIL, adultUser)
    renderWithAuth(
      <>
        <AppRoutes />
        <LocationProbe />
      </>,
      createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
      '/profile/edit',
    )

    expect(await screen.findByRole('heading', { name: 'Edit your profile' })).toBeInTheDocument()
    expect(screen.getByLabelText('Full name')).toHaveValue('Alex Morgan')
    expect(screen.getByRole('link', { name: 'Cancel' })).toHaveAttribute('href', '/profile')
  })

  it('shows protected-route session retry feedback and retries initialization', async () => {
    const user = userEvent.setup()
    let resolveRetry!: () => void
    const auth = createAuthValue({
      initializationError: 'Session restoration failed',
      retrySessionInitialization: vi.fn(() => new Promise<void>((resolve) => {
        resolveRetry = resolve
      })),
    })
    renderWithAuth(<AppRoutes />, auth, '/dashboard')

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(auth.retrySessionInitialization).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('status')).toHaveTextContent('Trying again…')
    resolveRetry()
  })

  it('shows callback session retry feedback and retries initialization', async () => {
    const user = userEvent.setup()
    let resolveRetry!: () => void
    const auth = createAuthValue({
      initializationError: 'Session restoration failed',
      retrySessionInitialization: vi.fn(() => new Promise<void>((resolve) => {
        resolveRetry = resolve
      })),
    })
    renderWithAuth(<AppRoutes />, auth, '/auth/callback')

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(auth.retrySessionInitialization).toHaveBeenCalledTimes(1)
    expect(await screen.findByRole('status')).toHaveTextContent('Trying again…')
    resolveRetry()
  })

  it('retries a failed profile-existence check and preserves completed routing', async () => {
    const user = userEvent.setup()
    saveOnboardingData(TEST_EMAIL, adultUser)
    let resolveRetryProfileCheck!: (exists: boolean) => void
    profileMocks.profileExists
      .mockRejectedValueOnce(new Error('We could not check your profile. Check your internet connection and try again.'))
      .mockReturnValueOnce(new Promise<boolean>((resolve) => {
        resolveRetryProfileCheck = resolve
      }))

    renderWithAuth(
      <>
        <AppRoutes />
        <LocationProbe />
      </>,
      createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
      '/dashboard',
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'We could not check your profile. Check your internet connection and try again.',
    )
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
    expect(screen.queryByText(/Raw .+ detail|Failed to fetch/i)).not.toBeInTheDocument()
    expectNoProtectedDashboardContent()

    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expectLoadingStatus('Loading profile...')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expectNoProtectedDashboardContent()

    act(() => resolveRetryProfileCheck(true))

    await waitFor(() => {
      expect(screen.getByLabelText('Current route')).toHaveTextContent('/dashboard')
    })
    expect(profileMocks.profileExists).toHaveBeenCalledTimes(2)
  })

  it('renders the development progress tracker without an authenticated user', () => {
    renderWithAuth(
      <>
        <AppRoutes />
        <LocationProbe />
      </>,
      createAuthValue(),
      '/development-progress',
    )

    expect(screen.getByRole('heading', { name: 'Development Progress' })).toBeInTheDocument()
    expect(screen.getByLabelText('Current route')).toHaveTextContent('/development-progress')
  })

  it('renders the development progress path in development mode', () => {
    renderWithAuth(
      <>
        <AppRoutes />
        <LocationProbe />
      </>,
      createAuthValue(),
      '/development-progress/path',
    )

    expect(screen.getByRole('heading', { name: 'Development Path' })).toBeInTheDocument()
    expect(screen.getByLabelText('Current route')).toHaveTextContent('/development-progress/path')
  })

  it('rejects direct reset-page access without a recovery session', () => {
    renderWithAuth(
      <AppRoutes />,
      createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
      '/auth/reset-password',
    )

    expect(screen.getByRole('heading', { name: 'Reset link unavailable' })).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Request a new password reset link and try again.',
    )
  })

  it('rejects mismatched passwords and updates the password on success', async () => {
    const user = userEvent.setup()
    const updatePassword = vi.fn(async () => null)
    const signOut = vi.fn(async () => null)
    const auth = createAuthValue({
      user: authenticatedUser,
      email: TEST_EMAIL,
      isPasswordRecovery: true,
      updatePassword,
      signOut,
    })
    renderWithAuth(
      <>
        <PasswordResetPage />
        <LocationProbe />
      </>,
      auth,
      '/auth/reset-password',
    )

    await user.type(screen.getByLabelText('New password'), 'new-password')
    await user.type(screen.getByLabelText('Confirm new password'), 'different-password')
    await user.click(screen.getByRole('button', { name: 'Update password' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Passwords do not match.')
    expect(updatePassword).not.toHaveBeenCalled()

    await user.clear(screen.getByLabelText('Confirm new password'))
    await user.type(screen.getByLabelText('Confirm new password'), 'new-password')
    await user.click(screen.getByRole('button', { name: 'Update password' }))

    expect(updatePassword).toHaveBeenCalledWith('new-password')
    expect(signOut).toHaveBeenCalledOnce()
    expect(screen.getByLabelText('Current route')).toHaveTextContent('/login')
  })

  it('does not navigate after password update when sign-out fails', async () => {
    const user = userEvent.setup()
    const auth = createAuthValue({
      user: authenticatedUser,
      email: TEST_EMAIL,
      isPasswordRecovery: true,
      updatePassword: vi.fn(async () => null),
      signOut: vi.fn(async () => new AuthError('Raw sign-out detail')),
    })
    renderWithAuth(
      <>
        <AppRoutes />
        <LocationProbe />
      </>,
      auth,
      '/auth/reset-password',
    )

    await user.type(screen.getByLabelText('New password'), 'new-password')
    await user.type(screen.getByLabelText('Confirm new password'), 'new-password')
    await user.click(screen.getByRole('button', { name: 'Update password' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Password changed, but we could not finish signing out. Please try again.',
    )
    expect(screen.getByLabelText('Current route')).toHaveTextContent('/auth/reset-password')
    expect(screen.getByRole('button', { name: 'Update password' })).toBeEnabled()
  })

  it('displays a safe password-update failure', async () => {
    const user = userEvent.setup()
    const auth = createAuthValue({
      user: authenticatedUser,
      email: TEST_EMAIL,
      isPasswordRecovery: true,
      updatePassword: vi.fn(async () => new AuthError('Update unavailable')),
      signOut: vi.fn(async () => null),
    })
    renderWithAuth(<AppRoutes />, auth, '/auth/reset-password')

    await user.type(screen.getByLabelText('New password'), 'new-password')
    await user.type(screen.getByLabelText('Confirm new password'), 'new-password')
    await user.click(screen.getByRole('button', { name: 'Update password' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'We could not update your password. The link may have expired. Please request a new reset.',
    )
    expect(auth.signOut).not.toHaveBeenCalled()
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

    await user.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(auth.signOut).toHaveBeenCalledOnce()
    expect(await screen.findByText('Signed out')).toBeInTheDocument()
    expect(screen.getByLabelText('Current route')).toHaveTextContent('/')
  })

  it('shows Profile in member navigation', () => {
    renderWithAuth(
      <Routes>
        <Route path="/member" element={<MemberHeader />} />
      </Routes>,
      createAuthValue({ user: authenticatedUser, email: TEST_EMAIL }),
      '/member',
    )

    expect(screen.getByRole('link', { name: 'Profile' })).toHaveAttribute('href', '/profile')
  })

  it('shows pending logout state and prevents duplicate sign-out requests', async () => {
    const user = userEvent.setup()
    let resolveSignOut!: (value: AuthError | null) => void
    const auth = createAuthValue({
      user: authenticatedUser,
      email: TEST_EMAIL,
      signOut: vi.fn(() => new Promise<AuthError | null>((resolve) => {
        resolveSignOut = resolve
      })),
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

    await user.click(screen.getByRole('button', { name: 'Sign out' }))
    await user.click(screen.getByRole('button', { name: 'Signing out…' }))
    expect(screen.getByRole('button', { name: 'Signing out…' })).toBeDisabled()
    expect(auth.signOut).toHaveBeenCalledTimes(1)

    resolveSignOut(null)
    await waitFor(() => {
      expect(screen.getByLabelText('Current route')).toHaveTextContent('/')
    })
  })

  it('surfaces Supabase sign-out failures without silently redirecting', async () => {
    const user = userEvent.setup()
    const auth = createAuthValue({
      user: authenticatedUser,
      email: TEST_EMAIL,
      signOut: vi.fn(async () => new AuthError('Logout unavailable')),
    })
    renderWithAuth(<MemberHeader />, auth)

    await user.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'We could not sign you out. Please try again.',
    )
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeEnabled()
    expect(screen.queryByText('Logout unavailable')).not.toBeInTheDocument()
  })
})
