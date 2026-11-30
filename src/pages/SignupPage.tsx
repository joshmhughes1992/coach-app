import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { FlowLayout } from '../components/FlowLayout'
import { getAuthenticatedPath } from '../lib/authNavigation'

export function SignupPage() {
  const navigate = useNavigate()
  const { signUpWithPassword, signInWithGoogle } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setMessage('')
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setIsSubmitting(true)
    try {
      const result = await signUpWithPassword(email, password)
      if (result.error) {
        setError(result.error.message)
      } else if (result.session && result.user?.email) {
        navigate(getAuthenticatedPath(result.user.email), { replace: true })
      } else {
        setMessage('Check your email to confirm your account. You will be redirected to profile setup afterward.')
      }
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to create your account.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleGoogleSignUp() {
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

  return (
    <FlowLayout title="Create your account" description="A stronger routine starts with a few details.">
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
            autoComplete="new-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="At least 8 characters"
            minLength={8}
            required
          />
        </label>
        <label className="flow-field">
          <span>Confirm password</span>
          <input
            autoComplete="new-password"
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Enter your password again"
            minLength={8}
            required
          />
        </label>
        <button className="flow-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account…' : 'Create account with email'}
        </button>
      </form>

      <div className="flow-divider"><span>or</span></div>
      <button
        className="google-button"
        type="button"
        disabled={isSubmitting}
        onClick={() => void handleGoogleSignUp()}
      >
        <span className="google-g" aria-hidden="true">G</span>
        Continue with Google
      </button>

      {message && <p className="flow-message" role="status">{message}</p>}
      {error && <p className="flow-error" role="alert">{error}</p>}
      <p className="flow-switch">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </FlowLayout>
  )
}
