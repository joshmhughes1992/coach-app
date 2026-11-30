import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { FlowLayout } from '../components/FlowLayout'

export function AuthCallbackPage() {
  const { user, isLoading, initializationError } = useAuth()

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

  if (!user) return <Navigate to="/login" replace />
  return <Navigate to="/dashboard" replace />
}
