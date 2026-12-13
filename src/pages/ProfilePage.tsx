import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { MemberHeader } from '../components/MemberHeader'
import { readOnboardingData } from '../lib/onboardingStorage'
import type { Profile } from '../types/Profile'

function benchmarkProfileLabel(profile: Profile) {
  if (profile.benchmarkProfile === 'male') return 'Male'
  if (profile.benchmarkProfile === 'female') return 'Female'
  if (profile.benchmarkProfile === 'nonBinary') return 'Non-binary'
  if (profile.benchmarkProfile === 'preferNotToSay') return 'Prefer not to say'
  return 'Not set'
}

export function ProfilePage() {
  const { email, signOut } = useAuth()
  const navigate = useNavigate()
  const [initialState] = useState(() => {
    if (!email) return { profile: null, error: '' }
    try {
      return { profile: readOnboardingData(email), error: '' }
    } catch (caughtError) {
      return {
        profile: null,
        error: caughtError instanceof Error
          ? caughtError.message
          : 'Unable to load your profile.',
      }
    }
  })
  const [profile] = useState(initialState.profile)
  const [error] = useState(initialState.error)
  const [signOutError, setSignOutError] = useState('')
  const [isSigningOut, setIsSigningOut] = useState(false)

  async function handleSignOut() {
    if (isSigningOut) return
    setSignOutError('')
    setIsSigningOut(true)
    try {
      const signOutError = await signOut()
      if (signOutError) {
        setSignOutError('We could not sign you out. Please try again.')
        return
      }
      navigate('/', { replace: true })
    } catch {
      setSignOutError('We could not sign you out. Please try again.')
    } finally {
      setIsSigningOut(false)
    }
  }

  if (!profile) {
    return (
      <main className="dashboard-page profile-page">
        <MemberHeader />
        <section className="dashboard-error" role="alert">
          <h1>Profile unavailable</h1>
          <p>{error || 'Your profile details are unavailable in this browser.'}</p>
          <Link className="button button--primary" to="/onboarding">Set up profile</Link>
        </section>
      </main>
    )
  }

  const trainingFocus = profile.enableBodyweightFeatures
    ? 'Full coaching experience'
    : 'Performance focused experience'

  return (
    <main className="dashboard-page profile-page">
      <MemberHeader />
      <section className="profile-heading">
        <p className="flow-eyebrow">ATHLETE PROFILE</p>
        <h1>{profile.fullName}</h1>
        <p>Review your profile and account information.</p>
      </section>

      {signOutError && <p className="flow-error" role="alert">{signOutError}</p>}

      <div className="profile-grid">
        <section className="dashboard-card profile-card" aria-labelledby="profile-details-heading">
          <p className="dashboard-label">PROFILE</p>
          <h2 id="profile-details-heading">Athlete details</h2>
          <dl className="profile-details">
            <div>
              <dt>Name</dt>
              <dd>{profile.fullName}</dd>
            </div>
            <div>
              <dt>Training experience</dt>
              <dd>{profile.trainingExperience[0].toUpperCase() + profile.trainingExperience.slice(1)}</dd>
            </div>
            <div>
              <dt>Training focus</dt>
              <dd>{trainingFocus}</dd>
            </div>
            <div>
              <dt>Weight unit</dt>
              <dd>{profile.weightUnit}</dd>
            </div>
          </dl>
          <Link className="button button--primary" to="/profile/edit">Edit profile</Link>
        </section>

        <section className="dashboard-card profile-card" aria-labelledby="account-details-heading">
          <p className="dashboard-label">ACCOUNT</p>
          <h2 id="account-details-heading">Account summary</h2>
          <dl className="profile-details">
            <div>
              <dt>Email</dt>
              <dd>{email}</dd>
            </div>
            <div>
              <dt>Onboarding status</dt>
              <dd>{profile.completed ? 'Complete' : 'Incomplete'}</dd>
            </div>
            <div>
              <dt>Authentication</dt>
              <dd>Signed in</dd>
            </div>
          </dl>
          <div className="profile-actions">
            <Link
              className="outline-action"
              to="/auth/forgot-password"
              state={{ email: email ?? '' }}
            >
              Manage password
            </Link>
            <button
              className="outline-action"
              type="button"
              disabled={isSigningOut}
              onClick={handleSignOut}
            >
              {isSigningOut ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        </section>

        <section className="dashboard-card profile-card" aria-labelledby="profile-preferences-heading">
          <p className="dashboard-label">ONBOARDING CHOICES</p>
          <h2 id="profile-preferences-heading">Profile preferences</h2>
          <dl className="profile-details">
            <div>
              <dt>Benchmark profile</dt>
              <dd>{benchmarkProfileLabel(profile)}</dd>
            </div>
            <div>
              <dt>Benchmark projections</dt>
              <dd>{profile.privacySettings.useBenchmarkProfileForProjections ? 'Enabled' : 'Disabled'}</dd>
            </div>
            <div>
              <dt>Benchmark storage</dt>
              <dd>{profile.privacySettings.storeBenchmarkProfile ? 'Enabled' : 'Disabled'}</dd>
            </div>
            <div>
              <dt>Bodyweight coaching</dt>
              <dd>{profile.enableBodyweightFeatures ? 'Enabled' : 'Disabled'}</dd>
            </div>
          </dl>
          <Link className="button button--secondary" to="/settings/privacy">Manage privacy settings</Link>
        </section>
      </div>
    </main>
  )
}
