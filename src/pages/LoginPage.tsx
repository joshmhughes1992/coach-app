import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { FlowLayout } from '../components/FlowLayout'
import {
  GOOGLE_AUTH_ERROR,
  normalizeLoginError,
  normalizeMagicLinkError,
} from '../lib/authErrors'

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const {
    signInWithPassword,
    sendMagicLink,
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
  const [isGoogleSigningIn, setIsGoogleSigningIn] = useState(false)
  const [isSendingMagicLink, setIsSendingMagicLink] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setMessage('')
    setIsSubmitting(true)
    try {
      const result = await signInWithPassword(email, password)
      if (result.error) {
        setError(normalizeLoginError(result.error))
      } else if (result.user) {
        navigate('/dashboard', { replace: true })
      } else {
        setError('Supabase did not return an authenticated user. Please try again.')
      }
    } catch (caughtError) {
      setError(normalizeLoginError(caughtError))
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleMagicLink() {
    if (isSendingMagicLink) return
    setError('')
    setMessage('')
    setIsSendingMagicLink(true)
    try {
      const magicLinkError = await sendMagicLink(email)
      if (magicLinkError) {
        setError(normalizeMagicLinkError(magicLinkError))
      } else {
        setMessage('Check your email for a secure sign-in link.')
      }
    } catch (caughtError) {
      setError(normalizeMagicLinkError(caughtError))
    } finally {
      setIsSendingMagicLink(false)
    }
  }

  async function handleGoogleSignIn() {
    if (isGoogleSigningIn) return
    setError('')
    setMessage('')
    setIsGoogleSigningIn(true)
    try {
      const googleError = await signInWithGoogle()
      if (googleError) {
        setError(GOOGLE_AUTH_ERROR)
      }
    } catch {
      setError(GOOGLE_AUTH_ERROR)
    } finally {
      setIsGoogleSigningIn(false)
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
        <Link
          className="flow-text-link"
          to="/auth/forgot-password"
          state={{ email }}
        >
          Forgot password?
        </Link>
        <button className="flow-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Log in with password'}
        </button>
      </form>

      <button
        className="outline-action"
        type="button"
        disabled={isSendingMagicLink || !email.trim()}
        onClick={() => void handleMagicLink()}
      >
        {isSendingMagicLink ? 'Sending sign-in link…' : 'Email me a magic link'}
      </button>
      <div className="flow-divider"><span>or</span></div>
      <button
        className="google-button"
        type="button"
        disabled={isGoogleSigningIn}
        onClick={() => void handleGoogleSignIn()}
      >
        <span className="google-g" aria-hidden="true">G</span>
        {isGoogleSigningIn ? 'Connecting to Google…' : 'Continue with Google'}
      </button>

      <p className="flow-switch">
        New to Strength Coach? <Link to="/signup">Create an account</Link>
      </p>
      {message && <p className="flow-message" role="status">{message}</p>}
      {error && <p className="flow-error" role="alert">{error}</p>}
    </FlowLayout>
  )
}
