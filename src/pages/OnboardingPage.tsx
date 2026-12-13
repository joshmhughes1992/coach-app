import { useRef, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { FlowLayout } from '../components/FlowLayout'
import { TrackedLiftGoalFields } from '../components/TrackedLiftGoalFields'
import { AgeAppropriateGuidanceNotice } from '../components/AgeAppropriateGuidanceNotice'
import {
  LIFT_PRESETS,
  MAX_TRACKED_LIFTS,
  readOnboardingData,
  saveOnboardingData,
} from '../lib/onboardingStorage'
import { saveProfile } from '../lib/profileService'
import {
  formatGoalDate,
  getTargetDateAfterDuration,
  isTodayOrFutureISODate,
  localDateString,
  type TimelineUnit,
} from '../lib/goalDates'
import { isValidTrackedLiftGoal } from '../lib/liftProgress'
import { readWorkoutHistory } from '../lib/workoutStorage'
import {
  calculateAge,
  canUseBodyweightFeatures,
  getAgeProfileFields,
  isYouthAthlete,
  MINIMUM_USER_AGE,
} from '../lib/age'
import type { TrackedLiftGoal } from '../types/Exercise'
import type { Profile } from '../types/Profile'
import type { WeightUnit } from '../types/Goals'
import { DEFAULT_PRIVACY_SETTINGS, isBenchmarkProfile } from '../types/Privacy'

const EMPTY_PROFILE: Profile = {
  fullName: '',
  dateOfBirth: '',
  age: null,
  isAdultUser: false,
  enableBodyweightFeatures: true,
  trainingExperience: 'intermediate',
  benchmarkProfile: null,
  privacySettings: DEFAULT_PRIVACY_SETTINGS,
  trackBodyweight: true,
  currentBodyweight: '',
  targetBodyweight: '',
  bodyweightTargetDate: '',
  weightUnit: 'kg',
  lifts: [],
  archivedLifts: [],
  completed: false,
}

const POPULAR_LIFTS = ['Bench Press', 'Back Squat', 'Deadlift', 'Overhead Press'] as const

function isPositiveNumber(value: string) {
  return value.trim() !== '' && Number.isFinite(Number(value)) && Number(value) > 0
}

function normalizeExerciseName(value: string) {
  return value.trim().toLocaleLowerCase()
}

function createUniqueId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
}

function getInitialBodyweightTimeline(targetDate: string) {
  if (!isTodayOrFutureISODate(targetDate)) return '8'
  const [year, month, day] = targetDate.split('-').map(Number)
  const [todayYear, todayMonth, todayDay] = localDateString().split('-').map(Number)
  const targetTimestamp = Date.UTC(year, month - 1, day)
  const todayTimestamp = Date.UTC(todayYear, todayMonth - 1, todayDay)
  const daysUntilTarget = Math.ceil((targetTimestamp - todayTimestamp) / (24 * 60 * 60 * 1000))
  return String(Math.max(1, Math.ceil(daysUntilTarget / 7)))
}

export function OnboardingPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const isEditing = location.pathname === '/profile/edit'
  const { email, user } = useAuth()
  const [initialState] = useState(() => {
    if (!email) return { profile: EMPTY_PROFILE, error: '' }
    try {
      const sessions = readWorkoutHistory(email)
      return { profile: readOnboardingData(email, sessions) ?? EMPTY_PROFILE, error: '' }
    } catch (caughtError) {
      return {
        profile: EMPTY_PROFILE,
        error: caughtError instanceof Error ? caughtError.message : 'Unable to load your profile.',
      }
    }
  })
  const [profile, setProfile] = useState<Profile>(initialState.profile)
  const [bodyweightTimelineAmount, setBodyweightTimelineAmount] = useState(
    () => getInitialBodyweightTimeline(initialState.profile.bodyweightTargetDate),
  )
  const [bodyweightTimelineUnit, setBodyweightTimelineUnit] = useState<TimelineUnit>('weeks')
  const [step, setStep] = useState(1)
  const [exerciseSearch, setExerciseSearch] = useState('')
  const [customExercise, setCustomExercise] = useState('')
  const [error, setError] = useState(initialState.error)
  const [isSaving, setIsSaving] = useState(false)
  const [showMinimumAgeRequirement, setShowMinimumAgeRequirement] = useState(false)
  const dateOfBirthRef = useRef<HTMLInputElement>(null)
  const currentAge = calculateAge(profile.dateOfBirth)
  const youthMode = isYouthAthlete({ age: currentAge })
  const bodyweightFeaturesAvailable = canUseBodyweightFeatures({
    age: currentAge,
    enableBodyweightFeatures: profile.enableBodyweightFeatures,
  })
  const isAtLiftLimit = profile.lifts.length >= MAX_TRACKED_LIFTS
  const searchResults = LIFT_PRESETS.filter((lift) => (
    lift.toLocaleLowerCase().includes(exerciseSearch.trim().toLocaleLowerCase())
  ))
  const calculatedBodyweightTargetDate = getTargetDateAfterDuration(
    Number(bodyweightTimelineAmount),
    bodyweightTimelineUnit,
  )
  const stepLabels = [
    'Personal details',
    'Training focus',
    'Key Exercises',
  ]

  function updateLift(id: string, update: Partial<TrackedLiftGoal>) {
    setProfile((current) => ({
      ...current,
      lifts: current.lifts.map((lift) => (
        lift.id === id ? { ...lift, ...update } : lift
      )),
    }))
  }

  function addLift(exerciseName: string) {
    const name = exerciseName.trim()
    if (
      !name ||
      profile.lifts.length >= MAX_TRACKED_LIFTS ||
      profile.lifts.some((lift) => normalizeExerciseName(lift.name) === normalizeExerciseName(name))
    ) return
    const archivedLift = profile.archivedLifts?.find(
      (lift) => normalizeExerciseName(lift.name) === normalizeExerciseName(name),
    )
    const liftToAdd = archivedLift ?? {
      id: createUniqueId(),
      name,
      goalType: 'oneRepMax' as const,
      targetValue: 0,
      history: [],
    }
    setProfile((current) => ({
      ...current,
      lifts: [...current.lifts, liftToAdd],
      archivedLifts: archivedLift
        ? (current.archivedLifts ?? []).filter((lift) => lift.id !== archivedLift.id)
        : current.archivedLifts,
    }))
    setCustomExercise('')
  }

  function removeLift(id: string) {
    setProfile((current) => {
      const liftToArchive = current.lifts.find((lift) => lift.id === id)
      if (!liftToArchive) return current
      return {
        ...current,
        lifts: current.lifts.filter((lift) => lift.id !== id),
        archivedLifts: [...(current.archivedLifts ?? []), liftToArchive],
      }
    })
  }

  async function saveAndAdvance() {
    if (!email || !user) return
    const ageProfileFields = getAgeProfileFields(profile.dateOfBirth)
    const nextProfile = {
      ...profile,
      ...ageProfileFields,
      enableBodyweightFeatures: ageProfileFields.isAdultUser && profile.enableBodyweightFeatures,
      trackBodyweight: ageProfileFields.isAdultUser && profile.enableBodyweightFeatures,
      ...(step === 2 && bodyweightFeaturesAvailable && profile.trackBodyweight &&
        calculatedBodyweightTargetDate
        ? { bodyweightTargetDate: calculatedBodyweightTargetDate }
        : {}),
      completed: isEditing ? true : step === 3,
    }
    try {
      saveOnboardingData(email, nextProfile)
      if (step === 3) {
        setIsSaving(true)
        await saveProfile(user.id, nextProfile.fullName, true)
      }
      setProfile(nextProfile)
      if (step < 3) {
        setStep((current) => current + 1)
      } else {
        navigate(isEditing ? '/profile' : '/dashboard', { replace: true })
      }
    } catch (caughtError) {
      setError(caughtError instanceof Error
        ? caughtError.message
        : 'We could not save your profile. Check your connection and try again.')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleContinue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (step === 1) {
      if (!profile.fullName.trim()) {
        setError('Enter your full name to continue.')
        return
      }
      const age = calculateAge(profile.dateOfBirth)
      if (age === null) {
        setError('Choose a valid date of birth from the calendar.')
        return
      }
      if (age < MINIMUM_USER_AGE) {
        setShowMinimumAgeRequirement(true)
        return
      }
    }

    if (step === 2 && bodyweightFeaturesAvailable && profile.trackBodyweight) {
      if (
        !isPositiveNumber(profile.currentBodyweight) ||
        !isPositiveNumber(profile.targetBodyweight) ||
        !calculatedBodyweightTargetDate ||
        !isTodayOrFutureISODate(calculatedBodyweightTargetDate)
      ) {
        setError('Enter positive current and target bodyweights, and choose a valid target timeline.')
        return
      }
    }

    if (step === 3) {
      if (profile.lifts.length === 0) {
        setError('Select at least one primary lift to complete your profile.')
        return
      }
      const hasIncompleteLift = profile.lifts.some((lift) => !isValidTrackedLiftGoal(lift))
      if (hasIncompleteLift) {
        setError('Complete the exercise name and a valid target for each tracked lift.')
        return
      }
      if (profile.lifts.some((lift) => lift.targetDate && !isTodayOrFutureISODate(lift.targetDate))) {
        setError('Choose today or a future date for each strength goal.')
        return
      }
    }

    await saveAndAdvance()
  }

  function setWeightUnit(weightUnit: WeightUnit) {
    setProfile((current) => ({ ...current, weightUnit }))
  }

  return (
    <FlowLayout
      title={isEditing ? 'Edit your profile' : 'Build your profile'}
      description={isEditing
        ? 'Review and update the profile details used for your athlete experience.'
        : 'A few details help us shape a plan around your goals.'}
      eyebrow={`STEP ${step} OF 3`}
      wide
    >
      <div className="step-progress" aria-label={`Step ${step} of 3`}>
        {[1, 2, 3].map((stepNumber) => (
          <div className={`step-progress-item${stepNumber <= step ? ' is-active' : ''}`} key={stepNumber}>
            <span>{stepNumber < step ? '✓' : `0${stepNumber}`}</span>
            <span>{stepLabels[stepNumber - 1]}</span>
          </div>
        ))}
      </div>

      <form className="flow-form onboarding-form" onSubmit={handleContinue}>
        <AgeAppropriateGuidanceNotice age={currentAge} />
        {step === 1 && (
          <div className="onboarding-fields">
            <label className="flow-field">
              <span>Full name</span>
              <input
                autoComplete="name"
                type="text"
                value={profile.fullName}
                onChange={(event) => setProfile((current) => ({ ...current, fullName: event.target.value }))}
                placeholder="e.g. Alex Morgan"
                required
              />
            </label>
            <label className="flow-field" htmlFor="date-of-birth">
              <span>Date of birth</span>
              <input
                id="date-of-birth"
                ref={dateOfBirthRef}
                autoComplete="bday"
                type="date"
                max={localDateString()}
                value={profile.dateOfBirth}
                onChange={(event) => {
                  const dateOfBirth = event.target.value
                  const age = calculateAge(dateOfBirth)
                  setProfile((current) => ({
                    ...current,
                    dateOfBirth,
                    enableBodyweightFeatures: age === null || age < 18
                      ? false
                      : isYouthAthlete({ age: calculateAge(current.dateOfBirth) })
                        ? true
                        : current.enableBodyweightFeatures,
                    trackBodyweight: age === null || age < 18
                      ? false
                      : isYouthAthlete({ age: calculateAge(current.dateOfBirth) })
                        ? true
                        : current.trackBodyweight,
                  }))
                }}
                aria-describedby="date-of-birth-hint"
                required
              />
              <small id="date-of-birth-hint">Used privately to calculate your age and adjust coaching guidance.</small>
            </label>
            <label className="flow-field">
              <span>Training experience</span>
              <select
                value={profile.trainingExperience}
                onChange={(event) => {
                  const experience = event.target.value
                  if (
                    experience === 'beginner' ||
                    experience === 'intermediate' ||
                    experience === 'advanced'
                  ) {
                    setProfile((current) => ({ ...current, trainingExperience: experience }))
                  }
                }}
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </label>
            {bodyweightFeaturesAvailable && (
              <label className="flow-field">
                <span>Benchmark profile (optional)</span>
                <select
                  value={profile.benchmarkProfile ?? ''}
                  disabled={!profile.privacySettings.storeBenchmarkProfile}
                  aria-describedby="benchmark-profile-hint"
                  onChange={(event) => {
                    const value = event.target.value
                    setProfile((current) => ({
                      ...current,
                      benchmarkProfile: isBenchmarkProfile(value) ? value : null,
                    }))
                  }}
                >
                  <option value="">No benchmark profile</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="nonBinary">Non-binary (neutral comparison)</option>
                  <option value="preferNotToSay">Prefer not to say</option>
                </select>
                <small id="benchmark-profile-hint">
                  Optional information that can improve strength-standard comparisons. You can change or remove this information at any time.
                </small>
              </label>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="onboarding-fields">
            {youthMode ? (
              <section className="youth-training-focus">
                <p className="dashboard-label">TRAINING FOCUS</p>
                <h2>Build performance habits</h2>
                <ul>
                  <li>Training consistency and workout attendance</li>
                  <li>Strength development and skill progression</li>
                  <li>Personal records and recovery trends</li>
                </ul>
              </section>
            ) : (
              <>
                <fieldset className="training-preference-options">
                  <legend>Training focus</legend>
                  <p>How would you like to use the app?</p>
                  <label className="training-preference-option">
                    <input
                      type="radio"
                      name="coaching-experience"
                      checked={profile.enableBodyweightFeatures}
                      onChange={() => setProfile((current) => ({
                        ...current,
                        enableBodyweightFeatures: true,
                        trackBodyweight: true,
                      }))}
                    />
                    <span>
                      <strong>Full Coaching Experience</strong>
                      <small>Strength goals, bodyweight goals, weight tracking, projections, and confidence scoring.</small>
                    </span>
                  </label>
                  <label className="training-preference-option">
                    <input
                      type="radio"
                      name="coaching-experience"
                      checked={!profile.enableBodyweightFeatures}
                      onChange={() => setProfile((current) => ({
                        ...current,
                        enableBodyweightFeatures: false,
                        trackBodyweight: false,
                      }))}
                    />
                    <span>
                      <strong>Performance Focused Experience</strong>
                      <small>Strength goals, workout tracking, recovery, and progression coaching. Weight-related features are hidden.</small>
                    </span>
                  </label>
                  <small>You can change this preference at any time from Settings.</small>
                </fieldset>
              </>
            )}

            <div className="unit-picker">
              <span>{bodyweightFeaturesAvailable ? 'Weight unit' : 'Training load unit'}</span>
              <div className="unit-control" aria-label={bodyweightFeaturesAvailable ? 'Weight unit' : 'Training load unit'}>
                {(['kg', 'lbs'] as const).map((unit) => (
                  <button
                    className={profile.weightUnit === unit ? 'unit-option is-selected' : 'unit-option'}
                    key={unit}
                    type="button"
                    aria-pressed={profile.weightUnit === unit}
                    onClick={() => setWeightUnit(unit)}
                  >
                    {unit}
                  </button>
                ))}
              </div>
            </div>

            {bodyweightFeaturesAvailable && profile.trackBodyweight && (
              <div className="onboarding-fields onboarding-fields--two">
                <label className="flow-field">
                  <span>Current bodyweight</span>
                  <div className="number-with-unit">
                    <input
                      inputMode="decimal"
                      type="number"
                      min="0.1"
                      step="0.1"
                      value={profile.currentBodyweight}
                      onChange={(event) => setProfile((current) => ({
                        ...current,
                        currentBodyweight: event.target.value,
                      }))}
                      placeholder="70"
                      required
                    />
                    <span>{profile.weightUnit}</span>
                  </div>
                </label>
                <label className="flow-field">
                  <span>Target bodyweight</span>
                  <div className="number-with-unit">
                    <input
                      inputMode="decimal"
                      type="number"
                      min="0.1"
                      step="0.1"
                      value={profile.targetBodyweight}
                      onChange={(event) => setProfile((current) => ({
                        ...current,
                        targetBodyweight: event.target.value,
                      }))}
                      placeholder="65"
                      required
                    />
                    <span>{profile.weightUnit}</span>
                  </div>
                </label>
                <div className="flow-field">
                  <span>Target timeline</span>
                  <div className="timeline-input-row">
                    <input
                      aria-label="Target duration"
                      inputMode="numeric"
                      type="number"
                      min="1"
                      step="1"
                      value={bodyweightTimelineAmount}
                      onChange={(event) => setBodyweightTimelineAmount(event.target.value)}
                      required
                    />
                    <select
                      aria-label="Target duration unit"
                      value={bodyweightTimelineUnit}
                      onChange={(event) => {
                        if (event.target.value === 'weeks' || event.target.value === 'months') {
                          setBodyweightTimelineUnit(event.target.value)
                        }
                      }}
                    >
                      <option value="weeks">Weeks</option>
                      <option value="months">Months</option>
                    </select>
                  </div>
                  <small>
                    Estimated target: {calculatedBodyweightTargetDate
                      ? formatGoalDate(calculatedBodyweightTargetDate)
                      : 'Enter a positive duration.'}
                    {' '}We’ll estimate the weekly rate and offer safety guidance.
                  </small>
                </div>
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="onboarding-fields">
            <div className="lift-goals-heading">
              <h2>Key Exercises</h2>
              <p>Choose up to 4 primary lifts you want the app to track closely.</p>
              <p>
                These should be the exercises most important to your current training goals.
                {' '}You can still log and track other exercises later.
              </p>
            </div>
            <section className="primary-lift-selection" aria-labelledby="tracked-lifts-heading">
              <div className="tracked-lifts-header">
                <h3 id="tracked-lifts-heading">Tracked Lifts</h3>
                <span className="lift-count">
                  {profile.lifts.length} of {MAX_TRACKED_LIFTS} selected
                </span>
              </div>
              {isAtLiftLimit && (
                <p className="lift-limit-notice" role="status">
                  Maximum of {MAX_TRACKED_LIFTS} primary lifts selected.
                </p>
              )}
              {profile.lifts.length > 0 && (
                <ul className="selected-lift-list" aria-label="Selected primary lifts">
                  {profile.lifts.map((lift) => (
                    <li className="selected-lift-row" key={lift.id}>
                      <span><span aria-hidden="true">✓</span> {lift.name}</span>
                      <button
                        className="selected-lift-remove"
                        type="button"
                        aria-label={`Remove ${lift.name}`}
                        onClick={() => removeLift(lift.id)}
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {profile.lifts.length === 0 && (
                <div className="popular-lifts">
                  <h4>Popular Strength Lifts</h4>
                  <div className="lift-choice-grid">
                    {POPULAR_LIFTS.map((lift) => (
                      <button
                        className="lift-choice-button"
                        key={lift}
                        type="button"
                        disabled={isAtLiftLimit}
                        aria-label={`Add ${lift}`}
                        onClick={() => addLift(lift)}
                      >
                        <span aria-hidden="true">+</span>
                        {lift}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <label className="flow-field">
                <span>Search primary lifts</span>
                <input
                  type="search"
                  aria-label="Search exercises"
                  value={exerciseSearch}
                  onChange={(event) => setExerciseSearch(event.target.value)}
                  placeholder="Search lifts"
                />
              </label>
              <ul className="lift-search-results" aria-label="Exercise search results">
                {searchResults.map((lift) => {
                  const isSelected = profile.lifts.some(
                    (selectedLift) => normalizeExerciseName(selectedLift.name) === normalizeExerciseName(lift),
                  )
                  return (
                    <li key={lift}>
                      <button
                        className="lift-choice-button"
                        type="button"
                        disabled={isSelected || isAtLiftLimit}
                        aria-label={isSelected ? `${lift} selected` : `Add ${lift}`}
                        onClick={() => addLift(lift)}
                      >
                        <span aria-hidden="true">{isSelected ? '✓' : '+'}</span>
                        {lift}
                        {isSelected && <small>Selected</small>}
                      </button>
                    </li>
                  )
                })}
              </ul>
              {exerciseSearch.trim() && searchResults.length === 0 && (
                <p className="empty-lifts">No matching lifts. Try another search or add a custom exercise.</p>
              )}
            </section>
            <div className="lift-add-row">
              <label className="flow-field">
                <span>Custom exercise</span>
                <input
                  type="text"
                  value={customExercise}
                  disabled={isAtLiftLimit}
                  onChange={(event) => setCustomExercise(event.target.value)}
                  placeholder="e.g. Front squat"
                />
              </label>
              <button
                className="outline-action"
                type="button"
                disabled={!customExercise.trim() || isAtLiftLimit}
                onClick={() => addLift(customExercise)}
              >
                Add custom
              </button>
            </div>

            {profile.lifts.length === 0 && (
              <div className="empty-lifts">No primary lifts selected. Choose at least one to complete your profile.</div>
            )}

            <div className="lift-list">
              {profile.lifts.map((lift, index) => (
                <fieldset className="lift-card" key={lift.id}>
                  <legend>Key exercise {index + 1}</legend>
                  <label className="flow-field">
                    <span>Exercise name</span>
                    <input
                      type="text"
                      value={lift.name}
                      onChange={(event) => updateLift(lift.id, { name: event.target.value })}
                      placeholder="e.g. Bench Press"
                      required
                    />
                  </label>
                  <TrackedLiftGoalFields
                    lift={lift}
                    weightUnit={profile.weightUnit}
                    onChange={(update) => updateLift(lift.id, update)}
                  />
                </fieldset>
              ))}
            </div>
          </div>
        )}

        {error && <p className="flow-error" role="alert">{error}</p>}
        <div className="wizard-actions">
          {isEditing && step === 1 && (
            <Link className="outline-action" to="/profile">
              Cancel
            </Link>
          )}
          {step > 1 && (
            <button className="outline-action" type="button" onClick={() => setStep((current) => current - 1)}>
              Back
            </button>
          )}
          <button className="flow-submit" type="submit" disabled={isSaving}>
            {isSaving
              ? 'Saving profile…'
              : step === 3
                ? (isEditing ? 'Save profile' : 'Complete profile')
                : 'Continue'}
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </form>

      {showMinimumAgeRequirement && (
        <div className="minimum-age-dialog-backdrop">
          <section
            className="minimum-age-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="minimum-age-title"
          >
            <p className="flow-eyebrow">MINIMUM AGE REQUIREMENT</p>
            <h2 id="minimum-age-title">Minimum Age Requirement</h2>
            <p>This application is available only to users aged 13 years and older.</p>
            <p>Please review your date of birth.</p>
            <div className="minimum-age-dialog-actions">
              <button
                className="outline-action"
                type="button"
                onClick={() => {
                  setShowMinimumAgeRequirement(false)
                  dateOfBirthRef.current?.focus()
                }}
              >
                Review Date of Birth
              </button>
            </div>
          </section>
        </div>
      )}
    </FlowLayout>
  )
}
