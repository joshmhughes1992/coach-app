import { render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from './AuthContext'
import { useAuth } from './useAuth'
import userEvent from '@testing-library/user-event'

const authMocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  signInWithOtp: vi.fn(),
  signInWithOAuth: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  updateUser: vi.fn(),
  signOut: vi.fn(),
}))

vi.mock('../lib/supabase', () => ({
  supabase: { auth: authMocks },
}))

function AuthStateProbe() {
  const { email, isLoading } = useAuth()
  return (
    <output aria-label="Auth state">
      {isLoading ? 'loading' : email ?? 'signed out'}
    </output>
  )
}

describe('AuthProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    authMocks.getSession.mockResolvedValue({
      data: { session: { user: { email: 'restored@example.com' } } },
      error: null,
    })
    authMocks.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    })
    authMocks.signInWithPassword.mockResolvedValue({
      data: { user: null, session: null },
      error: null,
    })
    authMocks.signUp.mockResolvedValue({
      data: { user: null, session: null },
      error: null,
    })
    authMocks.signInWithOtp.mockResolvedValue({ error: null })
    authMocks.signInWithOAuth.mockResolvedValue({ error: null })
    authMocks.resetPasswordForEmail.mockResolvedValue({ error: null })
    authMocks.updateUser.mockResolvedValue({ error: null })
    authMocks.signOut.mockResolvedValue({ error: null })
  })

  it('restores a persisted Supabase session before rendering protected app state', async () => {
    render(
      <AuthProvider>
        <AuthStateProbe />
      </AuthProvider>,
    )

    expect(screen.getByLabelText('Auth state')).toHaveTextContent('loading')
    await waitFor(() => {
      expect(screen.getByLabelText('Auth state')).toHaveTextContent('restored@example.com')
    })
    expect(authMocks.getSession).toHaveBeenCalledOnce()
    expect(authMocks.onAuthStateChange).toHaveBeenCalledOnce()
  })

  it('surfaces errors when session restoration fails', async () => {
    authMocks.getSession.mockResolvedValue({
      data: { session: null },
      error: new Error('Session restoration failed'),
    })
    function ErrorProbe() {
      const { initializationError, isLoading } = useAuth()
      return <output>{isLoading ? 'loading' : initializationError}</output>
    }

    render(
      <AuthProvider>
        <ErrorProbe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByText(
      'We could not restore your session. Check your connection and try again.',
    )).toBeInTheDocument())
  })

  it('retries session initialization once and restores a successful session', async () => {
    const user = userEvent.setup()
    authMocks.getSession
      .mockResolvedValueOnce({
        data: { session: null },
        error: new Error('Session restoration failed'),
      })
      .mockResolvedValueOnce({
        data: { session: { user: { email: 'retried@example.com' } } },
        error: null,
      })

    function RetryProbe() {
      const auth = useAuth()
      return (
        <>
          <output>{auth.isLoading ? 'loading' : auth.initializationError ?? auth.email ?? 'signed out'}</output>
          <button type="button" onClick={() => void auth.retrySessionInitialization()}>
            Retry session
          </button>
        </>
      )
    }

    render(
      <AuthProvider>
        <RetryProbe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByText(
      'We could not restore your session. Check your connection and try again.',
    )).toBeInTheDocument())
    await user.click(screen.getByRole('button', { name: 'Retry session' }))

    await waitFor(() => expect(screen.getByText('retried@example.com')).toBeInTheDocument())
    expect(authMocks.getSession).toHaveBeenCalledTimes(2)
  })

  it('keeps a failed retry recoverable and prevents overlapping retries', async () => {
    const user = userEvent.setup()
    let resolveRetry!: (value: {
      data: { session: unknown }
      error: Error | null
    }) => void
    authMocks.getSession
      .mockResolvedValueOnce({
        data: { session: null },
        error: new Error('Session restoration failed'),
      })
      .mockReturnValueOnce(new Promise((resolve) => {
        resolveRetry = resolve
      }))

    function RetryProbe() {
      const auth = useAuth()
      return (
        <>
          <output>{auth.initializationError ?? 'no error'}</output>
          <button type="button" onClick={() => void auth.retrySessionInitialization()}>
            Retry session
          </button>
        </>
      )
    }

    render(
      <AuthProvider>
        <RetryProbe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByText(
      'We could not restore your session. Check your connection and try again.',
    )).toBeInTheDocument())
    await user.click(screen.getByRole('button', { name: 'Retry session' }))
    await user.click(screen.getByRole('button', { name: 'Retry session' }))
    expect(authMocks.getSession).toHaveBeenCalledTimes(2)

    resolveRetry({
      data: { session: null },
      error: new Error('Retry still unavailable'),
    })

    await waitFor(() => expect(screen.getByText(
      'We could not restore your session. Check your connection and try again.',
    )).toBeInTheDocument())
  })

  it('uses Supabase for password, email-link, Google OAuth, and logout actions', async () => {
    const user = userEvent.setup()
    function AuthActionsProbe() {
      const auth = useAuth()
      return (
        <>
          <button onClick={() => void auth.signInWithPassword(' User@Example.com ', 'password')}>
            Password sign in
          </button>
          <button onClick={() => void auth.signUpWithPassword(' User@Example.com ', 'password')}>
            Password sign up
          </button>
          <button onClick={() => void auth.sendMagicLink(' User@Example.com ')}>
            Send magic link
          </button>
          <button onClick={() => void auth.sendPasswordResetEmail(' User@Example.com ')}>
            Send password reset
          </button>
          <button onClick={() => void auth.updatePassword('new-password')}>
            Update password
          </button>
          <button onClick={() => void auth.signInWithGoogle()}>Google sign in</button>
          <button onClick={() => void auth.signOut()}>Sign out</button>
        </>
      )
    }

    render(
      <AuthProvider>
        <AuthActionsProbe />
      </AuthProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Password sign in' }))
    await user.click(screen.getByRole('button', { name: 'Password sign up' }))
    await user.click(screen.getByRole('button', { name: 'Send magic link' }))
    await user.click(screen.getByRole('button', { name: 'Send password reset' }))
    await user.click(screen.getByRole('button', { name: 'Update password' }))
    await user.click(screen.getByRole('button', { name: 'Google sign in' }))
    await user.click(screen.getByRole('button', { name: 'Sign out' }))

    expect(authMocks.signInWithPassword).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: 'password',
    })
    expect(authMocks.signUp).toHaveBeenCalledWith(expect.objectContaining({
      email: 'user@example.com',
      password: 'password',
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    }))
    expect(authMocks.signInWithOtp).toHaveBeenCalledWith({
      email: 'user@example.com',
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        shouldCreateUser: false,
      },
    })
    expect(authMocks.resetPasswordForEmail).toHaveBeenCalledWith(
      'user@example.com',
      { redirectTo: `${window.location.origin}/auth/callback` },
    )
    expect(authMocks.updateUser).toHaveBeenCalledWith({ password: 'new-password' })
    expect(authMocks.signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
    expect(authMocks.signOut).toHaveBeenCalledOnce()
  })

  it('sets recovery state only for PASSWORD_RECOVERY events', async () => {
    authMocks.onAuthStateChange.mockImplementation((
      callback: (event: string, session: unknown) => void,
    ) => {
      callback('PASSWORD_RECOVERY', {
        user: { email: 'restored@example.com' },
      })
      return {
        data: { subscription: { unsubscribe: vi.fn() } },
      }
    })

    function RecoveryProbe() {
      const { isPasswordRecovery } = useAuth()
      return <output>{isPasswordRecovery ? 'recovery' : 'not recovery'}</output>
    }

    render(
      <AuthProvider>
        <RecoveryProbe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByText('recovery')).toBeInTheDocument())
  })

  it('updates signed-in and signed-out state and unsubscribes the auth listener', async () => {
    let authCallback!: (event: string, session: unknown) => void
    const unsubscribe = vi.fn()
    authMocks.onAuthStateChange.mockImplementation((
      callback: (event: string, session: unknown) => void,
    ) => {
      authCallback = callback
      return {
        data: { subscription: { unsubscribe } },
      }
    })
    authMocks.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    })

    const view = render(
      <AuthProvider>
        <AuthStateProbe />
      </AuthProvider>,
    )

    await waitFor(() => expect(screen.getByLabelText('Auth state')).toHaveTextContent('signed out'))

    authCallback('SIGNED_IN', {
      user: { email: 'listener@example.com' },
    })
    await waitFor(() => expect(screen.getByLabelText('Auth state')).toHaveTextContent('listener@example.com'))

    authCallback('SIGNED_OUT', null)
    await waitFor(() => expect(screen.getByLabelText('Auth state')).toHaveTextContent('signed out'))

    view.unmount()
    expect(unsubscribe).toHaveBeenCalledOnce()
  })
})
