import type { BodyweightMeasurement } from '../types/Analytics'
import { isISODate } from './goalDates'
import { canUseBodyweightFeatures } from './age'
import type { Profile } from '../types/Profile'

export function getBodyweightStorageKey(email: string) {
  return `strength-coach:bodyweight:v1:${encodeURIComponent(email.trim().toLowerCase())}`
}

function storageKey(email: string) {
  return getBodyweightStorageKey(email)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isBodyweightMeasurement(value: unknown): value is BodyweightMeasurement {
  if (!isRecord(value)) return false
  return (
    typeof value.date === 'string' &&
    isISODate(value.date) &&
    typeof value.weight === 'number' &&
    Number.isFinite(value.weight) &&
    value.weight > 0 &&
    (value.weightUnit === 'kg' || value.weightUnit === 'lbs') &&
    typeof value.createdAt === 'string' &&
    Number.isFinite(Date.parse(value.createdAt))
  )
}

export function readBodyweightLog(email: string): BodyweightMeasurement[] {
  const serialized = localStorage.getItem(storageKey(email))
  if (!serialized) return []

  let value: unknown
  try {
    value = JSON.parse(serialized)
  } catch {
    throw new Error('Your saved bodyweight log could not be read.')
  }

  if (!Array.isArray(value) || !value.every(isBodyweightMeasurement)) {
    throw new Error('Your saved bodyweight log is invalid.')
  }
  return [...value].sort((a, b) => (
    a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt)
  ))
}

export function saveBodyweightLog(
  email: string,
  profile: Profile,
  measurements: BodyweightMeasurement[],
) {
  if (!canUseBodyweightFeatures(profile)) {
    throw new Error('Bodyweight tracking is unavailable for this profile.')
  }
  if (!measurements.every(isBodyweightMeasurement)) {
    throw new Error('A bodyweight entry is invalid and could not be saved.')
  }
  localStorage.setItem(storageKey(email), JSON.stringify(
    [...measurements].sort((a, b) => (
      a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt)
    )),
  ))
}

export function deleteBodyweightLog(email: string) {
  localStorage.removeItem(storageKey(email))
}
