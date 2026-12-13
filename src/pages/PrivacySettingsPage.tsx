import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { MemberHeader } from '../components/MemberHeader'
import { deleteOnboardingData, readOnboardingData, saveOnboardingData } from '../lib/onboardingStorage'
import { deleteBodyweightLog, readBodyweightLog } from '../lib/bodyweightStorage'
import { deleteWorkoutHistory, readWorkoutHistory } from '../lib/workoutStorage'
import {
  deleteHistoricalPerformances,
  deletePersonalRecords,
  readHistoricalPerformances,
  readPersonalRecords,
} from '../lib/historicalPerformanceStorage'
import { canUseBodyweightFeatures, isYouthAthlete } from '../lib/age'
import type { Profile } from '../types/Profile'
import {
  DEFAULT_PRIVACY_SETTINGS,
  isBenchmarkProfile,
} from '../types/Privacy'

type InitialState = {
  profile: Profile | null
  error: string
}

function benchmarkProfileLabel(value: Profile['benchmarkProfile']) {
  if (value === 'male') return 'Male'
  if (value === 'female') return 'Female'
  if (value === 'nonBinary') return 'Non-binary (neutral comparison)'
  if (value === 'preferNotToSay') return 'Prefer not to say'
  return 'Not provided'
}

export function PrivacySettingsPage() {
  const { email, signOut } = useAuth()
  const navigate = useNavigate()
  const [initialState] = useState<InitialState>(() => {
    if (!email) return { profile: null, error: '' }
    try {
      const workouts = readWorkoutHistory(email)
      return {
        profile: readOnboardingData(email, workouts),
        error: '',
      }
    } catch (caughtError) {
      return {
        profile: null,
        error: caughtError instanceof Error ? caughtError.message : 'Unable to load privacy settings.',
      }
    }
  })
  const [profile, setProfile] = useState<Profile | null>(initialState.profile)
  const [error, setError] = useState(initialState.error)
  const [message, setMessage] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  if (error && !profile) {
    return (
      <main className="dashboard-page">
        <MemberHeader />
        <section className="dashboard-error" role="alert">
          <h1>We couldn’t load your privacy settings</h1>
          <p>{error}</p>
          <Link className="button button--primary" to="/dashboard">Back to dashboard</Link>
        </section>
      </main>
    )
  }

  if (profile && !profile.completed) return <Navigate to="/onboarding" replace />
  if (!profile) return <Navigate to="/onboarding" replace />

  function saveProfile(updatedProfile: Profile, successMessage: string) {
    if (!email) return
    try {
      saveOnboardingData(email, updatedProfile)
      setProfile(updatedProfile)
      setError('')
      setMessage(successMessage)
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to save privacy settings.')
      setMessage('')
    }
  }

  function updateBenchmarkProfile(value: string) {
    if (!profile) return
    const benchmarkProfile = isBenchmarkProfile(value) ? value : null
    saveProfile({ ...profile, benchmarkProfile }, 'Benchmark profile saved.')
  }

  function updatePrivacyPreference(
    setting: 'useBenchmarkProfileForProjections' | 'storeBenchmarkProfile',
    checked: boolean,
  ) {
    if (!profile) return
    const privacySettings = { ...profile.privacySettings, [setting]: checked }
    const updatedProfile = {
      ...profile,
      privacySettings,
      ...(setting === 'storeBenchmarkProfile' && !checked ? { benchmarkProfile: null } : {}),
    }
    saveProfile(updatedProfile, checked ? 'Privacy preference enabled.' : 'Privacy preference updated.')
  }

  function removeBenchmarkProfile() {
    if (!profile) return
    saveProfile({ ...profile, benchmarkProfile: null }, 'Benchmark profile removed.')
  }

  function updateBodyweightPreference(enabled: boolean) {
    if (!profile?.isAdultUser) return
    saveProfile(
      {
        ...profile,
        enableBodyweightFeatures: enabled,
        trackBodyweight: enabled,
      },
      enabled ? 'Bodyweight tracking and coaching enabled.' : 'Performance-focused experience enabled.',
    )
  }

  function exportUserData() {
    if (!email) return
    try {
      const workouts = readWorkoutHistory(email)
      const savedProfile = readOnboardingData(email, workouts)
      const bodyweightLog = readBodyweightLog(email)
      const historicalPerformances = readHistoricalPerformances(email)
      const personalRecords = readPersonalRecords(email)
      const payload = {
        exportedAt: new Date().toISOString(),
        benchmarkProfile: savedProfile?.benchmarkProfile ?? null,
        privacyPreferences: savedProfile?.privacySettings ?? DEFAULT_PRIVACY_SETTINGS,
        profile: savedProfile,
        workouts,
        bodyweightLog,
        historicalPerformances,
        personalRecords,
      }
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `strength-coach-export-${new Date().toISOString().slice(0, 10)}.json`
      anchor.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      setError('')
      setMessage('Your data export is ready.')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to export your data.')
      setMessage('')
    }
  }

  async function deleteAllUserData() {
    if (!email || isDeleting) return
    setIsDeleting(true)
    setError('')
    setMessage('')
    try {
      const signOutError = await signOut()
      if (signOutError) {
        setError('We could not delete your local data. Please try again.')
        setConfirmDelete(true)
        return
      }
      deleteOnboardingData(email)
      deleteWorkoutHistory(email)
      deleteBodyweightLog(email)
      deleteHistoricalPerformances(email)
      deletePersonalRecords(email)
      navigate('/', { replace: true })
    } catch {
      setError('We could not delete your local data. Please try again.')
      setMessage('')
      setConfirmDelete(true)
    } finally {
      setIsDeleting(false)
    }
  }

  const privacySettings = profile?.privacySettings ?? DEFAULT_PRIVACY_SETTINGS

  return (
    <main className="dashboard-page settings-page">
      <MemberHeader />
      <section className="workouts-heading">
        <p className="flow-eyebrow">SETTINGS</p>
        <h1>Privacy</h1>
        <p>Control whether optional benchmark information is stored or used in projections.</p>
        <p>Profile protections and coaching settings have been configured automatically for your chosen settings.</p>
      </section>

      {error && <p className="flow-error settings-message" role="alert">{error}</p>}
      {message && <p className="flow-success settings-message" role="status">{message}</p>}

      {!profile ? (
        <section className="dashboard-card settings-card">
          <h2>Benchmark profile</h2>
          <p>Optional information that can improve strength-standard comparisons.</p>
          <Link className="button button--primary" to="/onboarding">Set up your profile</Link>
        </section>
      ) : (
        <>
          <section className="dashboard-card settings-card" aria-labelledby="performance-preferences-heading">
            <p className="dashboard-label">COACHING EXPERIENCE</p>
            <h2 id="performance-preferences-heading">Training focus</h2>
            {profile.isAdultUser ? (
              <>
                <label className="privacy-checkbox">
                  <input
                    type="checkbox"
                    checked={profile.enableBodyweightFeatures}
                    onChange={(event) => updateBodyweightPreference(event.target.checked)}
                  />
                  <span>Enable Bodyweight Tracking &amp; Coaching</span>
                </label>
                {!profile.enableBodyweightFeatures && (
                  <p className="settings-help">
                    Weight-related features will be hidden from the application experience.
                  </p>
                )}
              </>
            ) : isYouthAthlete(profile) ? (
              <>
                <label className="privacy-checkbox">
                  <input type="checkbox" checked={false} disabled readOnly />
                  <span>Enable Bodyweight Tracking &amp; Coaching</span>
                </label>
                <p className="settings-help">
                  Bodyweight-based coaching is unavailable for this profile's age group.
                </p>
              </>
            ) : (
              <p className="settings-help">
                Age eligibility must be confirmed before bodyweight-based coaching can be enabled.
              </p>
            )}
          </section>

          <section className="dashboard-card settings-card" aria-labelledby="benchmark-settings-heading">
            <p className="dashboard-label">OPTIONAL PERSONALISATION</p>
            <h2 id="benchmark-settings-heading">Benchmark profile</h2>
            <p className="settings-current-value">
              Current setting <strong>{benchmarkProfileLabel(profile.benchmarkProfile)}</strong>
            </p>

            <label className="flow-field settings-profile-field">
              <span>Benchmark profile</span>
              <select
                value={profile.benchmarkProfile ?? ''}
                disabled={!privacySettings.storeBenchmarkProfile}
                onChange={(event) => updateBenchmarkProfile(event.target.value)}
              >
                <option value="">No benchmark profile</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="nonBinary">Non-binary (neutral comparison)</option>
                <option value="preferNotToSay">Prefer not to say</option>
              </select>
              <small>Optional information that can improve strength-standard comparisons. You can change or remove this information at any time.</small>
            </label>

            <label className="privacy-checkbox">
              <input
                type="checkbox"
                checked={privacySettings.useBenchmarkProfileForProjections}
                onChange={(event) => updatePrivacyPreference(
                  'useBenchmarkProfileForProjections',
                  event.target.checked,
                )}
              />
              <span>Use benchmark profile to improve strength standards and projections</span>
            </label>
            <p className="settings-help">
              {isYouthAthlete(profile)
                ? 'Age-appropriate strength coaching emphasizes personal training history over population strength standards.'
                : !canUseBodyweightFeatures(profile)
                  ? 'Age eligibility is not confirmed, so population strength standards are unavailable.'
                : 'When disabled, the profile remains stored if storage is enabled, but projections use neutral comparisons.'}
            </p>
            <p className="settings-help">
              {!canUseBodyweightFeatures(profile)
                ? isYouthAthlete(profile)
                  ? 'Coaching uses training history and personal progression instead of population strength standards.'
                  : 'Bodyweight is unavailable in Performance Focused Experience. Coaching continues to use training history and personal progression.'
                : 'Profile-based comparisons require bodyweight data and a supported tracked lift. Otherwise, projections continue using your training data and neutral logic.'}
            </p>

            <label className="privacy-checkbox">
              <input
                type="checkbox"
                checked={privacySettings.storeBenchmarkProfile}
                onChange={(event) => updatePrivacyPreference(
                  'storeBenchmarkProfile',
                  event.target.checked,
                )}
              />
              <span>Store benchmark profile</span>
            </label>
            <p className="settings-help">
              Turning storage off removes the saved benchmark profile. Your training features remain available.
            </p>

            <div className="settings-actions">
              <button
                className="outline-action"
                type="button"
                disabled={!profile.benchmarkProfile}
                onClick={removeBenchmarkProfile}
              >
                Remove benchmark profile
              </button>
            </div>
          </section>

          <section className="dashboard-card settings-card" aria-labelledby="data-heading">
            <p className="dashboard-label">YOUR DATA</p>
            <h2 id="data-heading">Export or delete data</h2>
            <p>Exports include your benchmark profile, privacy preferences, profile details, workout history, and bodyweight log.</p>
            <div className="settings-actions">
              <button className="outline-action" type="button" onClick={exportUserData}>
                Export my data
              </button>
              {!confirmDelete ? (
                <button
                  className="outline-action outline-action--danger"
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                >
                  Delete all local data
                </button>
              ) : (
                <div className="settings-delete-confirmation" role="alert">
                  <p>This permanently removes your saved profile, privacy preferences, benchmark information, workout history, and bodyweight log from this browser.</p>
                  <button
                    className="outline-action outline-action--danger"
                    type="button"
                    disabled={isDeleting}
                    onClick={deleteAllUserData}
                  >
                    {isDeleting ? 'Deleting data…' : 'Confirm delete'}
                  </button>
                  <button className="outline-action" type="button" onClick={() => setConfirmDelete(false)}>
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </main>
  )
}
