import { useEffect, useState, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { useAuth } from './auth/useAuth'
import { getAuthenticatedPath } from './lib/authNavigation'
import { DashboardPage } from './pages/DashboardPage'
import { ExerciseDetailsPage } from './pages/ExerciseDetailsPage'
import { LandingPage } from './pages/LandingPage'
import { LoginPage } from './pages/LoginPage'
import { OnboardingPage } from './pages/OnboardingPage'
import { SignupPage } from './pages/SignupPage'
import { PrivacySettingsPage } from './pages/PrivacySettingsPage'
import { CoachingTransparencyPage } from './pages/CoachingTransparencyPage'
import { GoalPlannerPage } from './pages/GoalPlannerPage'
import { WorkoutsPage } from './pages/WorkoutsPage'
import { AuthCallbackPage } from './pages/AuthCallbackPage'
import PasswordResetPage from './pages/PasswordResetPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import { ProfilePage } from './pages/ProfilePage'
import DevelopmentProgressPage from './pages/DevelopmentProgressPage'
import DevelopmentPathPage from "./pages/DevelopmentPathPage";
import { HistoricalPerformancePage } from './pages/HistoricalPerformancePage'
import './App.css'
import './flows.css'

function ProtectedRoute({ children }: { children: ReactNode }) {
  const {
    user,
    isLoading,
    initializationError,
    retrySessionInitialization,
  } = useAuth()
  const [isRetrying, setIsRetrying] = useState(false)
  if (isLoading) {
    return (
      <p role="status">
        {isRetrying ? 'Trying again…' : 'Restoring your session…'}
      </p>
    )
  }
  if (initializationError) {
    return (
      <main className="flow-page">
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
      </main>
    )
  }
  return user ? children : <Navigate to="/login" replace />
}

function ProfileRoute({
  page,
  children,
}: {
  page: 'dashboard' | 'onboarding'
  children: ReactNode
}) {
  const {
    user,
    isLoading,
    initializationError,
    retrySessionInitialization,
  } = useAuth()
  const [isRetrying, setIsRetrying] = useState(false)
  const userId = user?.id
  const email = user?.email ?? null
  const [retryCount, setRetryCount] = useState(0)
  const [profileCheck, setProfileCheck] = useState<{
    userId: string
    retryCount: number
    page: 'dashboard' | 'onboarding'
    path?: string
    error?: string
  } | null>(null)

  useEffect(() => {
    if (isLoading || !userId) return
    let active = true

    void getAuthenticatedPath(userId, email)
      .then((path) => {
        if (active) setProfileCheck({ userId, retryCount, page, path })
      })
      .catch(() => {
        if (active) {
          setProfileCheck({
            userId,
            retryCount,
            page,
          error: 'We could not check your profile. Check your internet connection and try again.',
          })
        }
      })

    return () => {
      active = false
    }
  }, [email, isLoading, page, retryCount, userId])

  if (isLoading) {
    return (
      <p role="status">
        {isRetrying ? 'Trying again…' : 'Restoring your session…'}
      </p>
    )
  }
  if (initializationError) {
    return (
      <main className="flow-page">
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
      </main>
    )
  }
  if (!user) return <Navigate to="/login" replace />

  const currentCheck = profileCheck?.userId === user.id &&
    profileCheck.page === page &&
    profileCheck.retryCount === retryCount
    ? profileCheck
    : null

  if (!currentCheck) return <p role="status">Loading profile...</p>
  if (currentCheck.error) {
    return (
      <main className="flow-page">
        <p className="flow-error" role="alert">{currentCheck.error}</p>
        <button className="outline-action" type="button" onClick={() => setRetryCount((count) => count + 1)}>
          Try again
        </button>
      </main>
    )
  }

  const destination = currentCheck.path === '/dashboard' ? 'dashboard' : 'onboarding'
  if (destination !== page) return <Navigate to={`/${destination}`} replace />
  return children
}

function ProfileAwareEntryRoute({ children }: { children: ReactNode }) {
  const {
    user,
    isLoading,
    initializationError,
    retrySessionInitialization,
  } = useAuth()
  const [retryCount, setRetryCount] = useState(0)
  const [isRetrying, setIsRetrying] = useState(false)
  const [profileCheck, setProfileCheck] = useState<{
    userId: string
    retryCount: number
    path?: string
    error?: string
  } | null>(null)
  const userId = user?.id

  useEffect(() => {
    if (isLoading) return
    if (!userId) {
      return
    }
    let active = true
    void getAuthenticatedPath(userId, user.email ?? null)
      .then((path) => {
        if (active) setProfileCheck({ userId, retryCount, path })
      })
      .catch(() => {
        if (active) {
          setProfileCheck({
            userId,
            retryCount,
            error: 'We could not check your profile. Check your internet connection and try again.',
          })
        }
      })
    return () => {
      active = false
    }
  }, [isLoading, retryCount, user, userId])

  if (isLoading) return <p role="status">Restoring your session…</p>
  if (initializationError) {
    return (
      <main className="flow-page">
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
      </main>
    )
  }
  if (!user) return children
  if (
    !profileCheck ||
    profileCheck.userId !== user.id ||
    profileCheck.retryCount !== retryCount
  ) {
    return <p role="status">Loading profile...</p>
  }
  if (profileCheck.error) {
    return (
      <main className="flow-page">
        <p className="flow-error" role="alert">{profileCheck.error}</p>
        <button
          className="outline-action"
          type="button"
          onClick={() => setRetryCount((count) => count + 1)}
        >
          Try again
        </button>
      </main>
    )
  }
  return <Navigate to={profileCheck.path === '/dashboard' ? '/dashboard' : '/onboarding'} replace />
}

export function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={<ProfileAwareEntryRoute><LandingPage /></ProfileAwareEntryRoute>}
      />
      <Route
        path="/login"
        element={<ProfileAwareEntryRoute><LoginPage /></ProfileAwareEntryRoute>}
      />
      <Route
        path="/signup"
        element={<ProfileAwareEntryRoute><SignupPage /></ProfileAwareEntryRoute>}
      />
      <Route path="/auth/callback" element={<AuthCallbackPage />} />
      <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/auth/reset-password" element={<PasswordResetPage />} />
      <Route
        path="/onboarding"
        element={
          <ProfileRoute page="onboarding">
            <OnboardingPage />
          </ProfileRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProfileRoute page="dashboard">
            <DashboardPage />
          </ProfileRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProfileRoute page="dashboard">
            <ProfilePage />
          </ProfileRoute>
        }
      />
      <Route
        path="/profile/edit"
        element={
          <ProfileRoute page="dashboard">
            <OnboardingPage />
          </ProfileRoute>
        }
      />
      <Route
        path="/exercises/:exerciseId"
        element={
          <ProtectedRoute>
            <ExerciseDetailsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/workouts"
        element={
          <ProtectedRoute>
            <WorkoutsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/historical-performance"
        element={
          <ProtectedRoute>
            <HistoricalPerformancePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings/privacy"
        element={
          <ProtectedRoute>
            <PrivacySettingsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/coaching-transparency"
        element={
          <ProtectedRoute>
            <CoachingTransparencyPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/goal-planner"
        element={
          <ProtectedRoute>
            <GoalPlannerPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/development-progress"
        element={
          import.meta.env.DEV
            ? <DevelopmentProgressPage />
            : <Navigate to="/" replace />
        }
      />
      <Route
        path="/development-progress/path"
        element={
          import.meta.env.DEV
            ? <DevelopmentPathPage />
            : <Navigate to="/" replace />
        }
      />
      {['/weight-goals', '/weight-history', '/weight-projections'].map((path) => (
        <Route
          key={path}
          path={path}
          element={(
            <ProtectedRoute>
              <Navigate to="/dashboard" replace />
            </ProtectedRoute>
          )}
        />
      ))}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
