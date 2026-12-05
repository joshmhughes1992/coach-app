import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { FlowLayout } from '../components/FlowLayout'

export function AuthCallbackPage() {
  const location = useLocation()
  const {
    user,
    isLoading,
    initializationError,
    isPasswordRecovery,
    retrySessionInitialization,
  } = useAuth()
  const [isRetrying, setIsRetrying] = useState(false)

  if (isLoading) {
    return (
      <FlowLayout title="Completing sign in" description="Verifying your Supabase session.">
        <p role="status">{isRetrying ? 'Trying again…' : 'Please wait…'}</p>
      </FlowLayout>
    )
  }

  if (initializationError) {
    return (
      <FlowLayout title="Unable to complete sign in" description="Your authentication session could not be restored.">
        <p className="flow-error" role="alert">{initializationError}</p>
        {isRetrying && <p role="status">Trying again…</p>}
        <button
          className="outline-action"
          type="button"
          disabled={isRetrying}
          onClick={async () => {
            if (isRetrying) return
            setIsRetrying(true)
            try {
              await retrySessionInitialization()
            } finally {
              setIsRetrying(false)
            }
          }}
        >
          {isRetrying ? 'Trying again…' : 'Try again'}
        </button>
        <Link className="flow-text-link" to="/login">Return to login</Link>
      </FlowLayout>
    )
  }

  const callbackParams = new URLSearchParams(
    `${location.search}${location.hash ? `&${location.hash.slice(1)}` : ''}`,
  )
  const recoveryFailure = callbackParams.has('error') ||
    callbackParams.has('error_code') ||
    callbackParams.has('error_description') ||
    callbackParams.get('type') === 'recovery'

  if (!user) {
    if (recoveryFailure) {
      return (
        <FlowLayout title="Password reset link unavailable" description="This password reset link is invalid or has expired.">
          <p className="flow-error" role="alert">
            Request a new password reset link and try again.
          </p>
          <Link className="flow-text-link" to="/login">Return to login</Link>
        </FlowLayout>
      )
    }
    return <Navigate to="/login" replace />
  }

  if (isPasswordRecovery) {
    return <Navigate to="/auth/reset-password" replace />
  }

  return <Navigate to="/dashboard" replace />
}
