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

    await waitFor(() => expect(screen.getByText('Session restoration failed')).toBeInTheDocument())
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
    expect(authMocks.signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
    expect(authMocks.signOut).toHaveBeenCalledOnce()
  })
})
