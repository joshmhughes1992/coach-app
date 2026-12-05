import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { FlowLayout } from '../components/FlowLayout'

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const {
    signInWithPassword,
    sendMagicLink,
    sendPasswordResetEmail,
    signInWithGoogle,
    initializationError,
  } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState(
    (location.state as { message?: string } | null)?.message ?? '',
  )
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPasswordReset, setShowPasswordReset] = useState(false)
  const [resetEmail, setResetEmail] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setMessage('')
    setIsSubmitting(true)
    try {
      const result = await signInWithPassword(email, password)
      if (result.error) {
        setError(result.error.message)
      } else if (result.user) {
        navigate('/dashboard', { replace: true })
      } else {
        setError('Supabase did not return an authenticated user. Please try again.')
      }
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to sign in.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleMagicLink() {
    setError('')
    setMessage('')
    setIsSubmitting(true)
    try {
      const magicLinkError = await sendMagicLink(email)
      if (magicLinkError) {
        setError(magicLinkError.message)
      } else {
        setMessage('Check your email for a secure sign-in link.')
      }
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to send a sign-in link.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleGoogleSignIn() {
    setError('')
    setMessage('')
    setIsSubmitting(true)
    try {
      const googleError = await signInWithGoogle()
      if (googleError) {
        setError(googleError.message)
        setIsSubmitting(false)
      }
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to start Google sign-in.')
      setIsSubmitting(false)
    }
  }

  async function handlePasswordReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setMessage('')
    if (!resetEmail.trim()) {
      setError('Enter your email address.')
      return
    }
    setIsSubmitting(true)
    try {
      const resetError = await sendPasswordResetEmail(resetEmail)
      if (resetError) {
        setError('We could not send a password reset email. Please try again.')
      } else {
        setMessage('If an account exists for this email, a password reset link will be sent.')
      }
    } catch {
      setError('We could not send a password reset email. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <FlowLayout title="Welcome back" description="Log in to pick up where you left off.">
      {initializationError && <p className="flow-error" role="alert">{initializationError}</p>}
      <form className="flow-form" onSubmit={handleSubmit}>
        <label className="flow-field">
          <span>Email</span>
          <input
            autoComplete="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
          />
        </label>
        <label className="flow-field">
          <span>Password</span>
          <input
            autoComplete="current-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            required
          />
        </label>
        <button className="flow-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Log in with password'}
        </button>
      </form>

      <button
        className="outline-action"
        type="button"
        disabled={isSubmitting || !email.trim()}
        onClick={() => void handleMagicLink()}
      >
        Email me a magic link
      </button>
      <button
        className="flow-text-link"
        type="button"
        onClick={() => {
          setError('')
          setMessage('')
          setResetEmail(email)
          setShowPasswordReset((current) => !current)
        }}
      >
        Forgot password?
      </button>
      {showPasswordReset && (
        <form className="flow-form" onSubmit={handlePasswordReset}>
          <label className="flow-field">
            <span>Email</span>
            <input
              autoComplete="email"
              type="email"
              value={resetEmail}
              onChange={(event) => setResetEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>
          <button className="flow-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Sending reset link…' : 'Send reset link'}
          </button>
        </form>
      )}
      <div className="flow-divider"><span>or</span></div>
      <button
        className="google-button"
        type="button"
        disabled={isSubmitting}
        onClick={() => void handleGoogleSignIn()}
      >
        <span className="google-g" aria-hidden="true">G</span>
        Continue with Google
      </button>

      <p className="flow-switch">
        New to Strength Coach? <Link to="/signup">Create an account</Link>
      </p>
      {message && <p className="flow-message" role="status">{message}</p>}
      {error && <p className="flow-error" role="alert">{error}</p>}
    </FlowLayout>
  )
}
