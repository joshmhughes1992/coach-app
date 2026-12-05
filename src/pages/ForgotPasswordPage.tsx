import { useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { FlowLayout } from '../components/FlowLayout'
import { normalizePasswordResetError } from '../lib/authErrors'

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

export default function ForgotPasswordPage() {
  const location = useLocation()
  const { sendPasswordResetEmail } = useAuth()
  const transferredEmail =
    (location.state as { email?: string } | null)?.email?.trim() ?? ''
  const [email, setEmail] = useState(transferredEmail)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setMessage('')

    if (!email.trim()) {
      setError('Enter your email address.')
      return
    }
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.')
      return
    }

    setIsSubmitting(true)
    try {
      const resetError = await sendPasswordResetEmail(email)
      if (resetError) {
        setError(normalizePasswordResetError(resetError))
      } else {
        setMessage('If an account exists for this email, a password reset link will be sent.')
      }
    } catch (caughtError) {
      setError(normalizePasswordResetError(caughtError))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <FlowLayout
      title="Forgot your password?"
      description="Enter your email and we will send instructions for choosing a new password."
    >
      <form className="flow-form" onSubmit={handleSubmit} noValidate>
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
        {message && <p className="flow-message" role="status">{message}</p>}
        {error && <p className="flow-error" role="alert">{error}</p>}
        <button className="flow-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Sending reset link…' : 'Send reset link'}
        </button>
      </form>
      <p className="flow-switch">
        <Link to="/login">Back to login</Link>
      </p>
    </FlowLayout>
  )
}
