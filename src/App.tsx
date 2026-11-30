import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import type { ReactNode } from 'react'
import { AuthProvider } from './auth/AuthContext'
import { useAuth } from './auth/useAuth'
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
import './App.css'
import './flows.css'

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, isLoading, initializationError } = useAuth()
  if (isLoading) return <p role="status">Restoring your session…</p>
  if (initializationError) {
    return (
      <main className="flow-page">
        <p className="flow-error" role="alert">{initializationError}</p>
      </main>
    )
  }
  return user ? children : <Navigate to="/login" replace />
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/auth/callback" element={<AuthCallbackPage />} />
      <Route
        path="/onboarding"
        element={
          <ProtectedRoute>
            <OnboardingPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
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
