import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { FlowLayout } from '../components/FlowLayout'

export default function PasswordResetPage() {
  const navigate = useNavigate()
  const {
    user,
    isLoading,
    initializationError,
    isPasswordRecovery,
    updatePassword,
    signOut,
  } = useAuth()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (isLoading) {
    return (
      <FlowLayout title="Reset your password" description="Verifying your password reset link.">
        <p role="status">Please wait…</p>
      </FlowLayout>
    )
  }

  if (initializationError) {
    return (
      <FlowLayout title="Reset link unavailable" description="This password reset link could not be verified.">
        <p className="flow-error" role="alert">
          Request a new password reset link and try again.
        </p>
        <Link className="flow-text-link" to="/login">Return to login</Link>
      </FlowLayout>
    )
  }

  if (!user || !isPasswordRecovery) {
    return (
      <FlowLayout title="Reset link unavailable" description="This password reset link is invalid or has expired.">
        <p className="flow-error" role="alert">
          Request a new password reset link and try again.
        </p>
        <Link className="flow-text-link" to="/login">Return to login</Link>
      </FlowLayout>
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (!password || !confirmPassword) {
      setError('Enter and confirm your new password.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    setIsSubmitting(true)
    let passwordUpdated = false
    try {
      const updateError = await updatePassword(password)
      if (updateError) {
        setError('We could not update your password. The link may have expired. Please request a new reset.')
        return
      }
      passwordUpdated = true
      const signOutError = await signOut()
      if (signOutError) {
        setError('Password changed, but we could not finish signing out. Please try again.')
        return
      }
      navigate('/login', {
        replace: true,
        state: {
          message: 'Your password was updated. Please sign in.',
        },
      })
    } catch {
      setError(passwordUpdated
        ? 'Password changed, but we could not finish signing out. Please try again.'
        : 'We could not update your password. The link may have expired. Please request a new reset.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <FlowLayout title="Choose a new password" description="Set a new password for your Coach App account.">
      <form className="flow-form" onSubmit={handleSubmit}>
        <label className="flow-field">
          <span>New password</span>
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
          <span>Confirm new password</span>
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
        {error && <p className="flow-error" role="alert">{error}</p>}
        <button className="flow-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Updating password…' : 'Update password'}
        </button>
      </form>
    </FlowLayout>
  )
}
