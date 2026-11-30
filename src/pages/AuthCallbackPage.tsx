import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { FlowLayout } from '../components/FlowLayout'
import { getAuthenticatedPath } from '../lib/authNavigation'

export function AuthCallbackPage() {
  const { email, isLoading, initializationError } = useAuth()

  if (isLoading) {
    return (
      <FlowLayout title="Completing sign in" description="Verifying your Supabase session.">
        <p role="status">Please wait…</p>
      </FlowLayout>
    )
  }

  if (initializationError) {
    return (
      <FlowLayout title="Unable to complete sign in" description="Your authentication session could not be restored.">
        <p className="flow-error" role="alert">{initializationError}</p>
        <Link className="flow-text-link" to="/login">Return to login</Link>
      </FlowLayout>
    )
  }

  if (!email) return <Navigate to="/login" replace />

  let destination: string
  try {
    destination = getAuthenticatedPath(email)
  } catch (caughtError) {
    return (
      <FlowLayout title="Sign in complete" description="Your account is authenticated, but local profile data could not be loaded.">
        <p className="flow-error" role="alert">
          {caughtError instanceof Error ? caughtError.message : 'Unable to load your profile.'}
        </p>
        <Link className="flow-text-link" to="/onboarding">Continue to profile setup</Link>
      </FlowLayout>
    )
  }

  return <Navigate to={destination} replace />
}
