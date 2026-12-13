import type { EffortRating, WorkoutEntry, WorkoutSession } from '../types/Workout'
import { isISODate } from './goalDates'

type StoredWorkoutEntry = Omit<WorkoutEntry, 'effort'> & (
  | { effort: EffortRating; rpe?: string }
  | { effort?: undefined; rpe: string }
)

type StoredWorkoutSession = Omit<WorkoutSession, 'entries'> & {
  entries: StoredWorkoutEntry[]
}

export function getWorkoutStorageKey(email: string) {
  return `strength-coach:workouts:v1:${encodeURIComponent(email.trim().toLowerCase())}`
}

function storageKey(email: string) {
  return getWorkoutStorageKey(email)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isEffortRating(value: unknown): value is EffortRating {
  return value === 'green' || value === 'amber' || value === 'red'
}

function isPositiveNumericString(value: unknown): value is string {
  if (typeof value !== 'string' || value.trim() === '') return false
  const number = Number(value)
  return Number.isFinite(number) && number >= 0
}

function isPositiveIntegerString(value: unknown): value is string {
  if (typeof value !== 'string' || value.trim() === '') return false
  const number = Number(value)
  return Number.isInteger(number) && number > 0
}

function isValidLegacyRpe(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const score = Number(value)
  return Number.isFinite(score) && score >= 1 && score <= 10
}

function isWorkoutEntry(value: unknown): value is StoredWorkoutEntry {
  if (!isRecord(value)) return false
  return (
    typeof value.id === 'string' &&
    typeof value.exerciseName === 'string' &&
    value.exerciseName.trim().length > 0 &&
    isPositiveNumericString(value.weight) &&
    isPositiveIntegerString(value.reps) &&
    isPositiveIntegerString(value.sets) &&
    typeof value.notes === 'string' &&
    (value.effort === undefined
      ? isValidLegacyRpe(value.rpe)
      : isEffortRating(value.effort))
  )
}

function isWorkoutSession(value: unknown): value is StoredWorkoutSession {
  if (!isRecord(value)) return false
  return (
    typeof value.id === 'string' &&
    typeof value.date === 'string' &&
    isISODate(value.date) &&
    (value.weightUnit === 'kg' || value.weightUnit === 'lbs') &&
    (value.bodyweight === undefined ||
      isPositiveNumericString(value.bodyweight)) &&
    Array.isArray(value.entries) &&
    value.entries.length > 0 &&
    value.entries.every(isWorkoutEntry) &&
    typeof value.createdAt === 'string' &&
    Number.isFinite(Date.parse(value.createdAt))
  )
}

function isValidWorkoutForSave(session: WorkoutSession): boolean {
  return (
    typeof session.id === 'string' &&
    typeof session.date === 'string' &&
    isISODate(session.date) &&
    (session.weightUnit === 'kg' || session.weightUnit === 'lbs') &&
    typeof session.createdAt === 'string' &&
    Number.isFinite(Date.parse(session.createdAt)) &&
    (session.bodyweight === undefined ||
      isPositiveNumericString(session.bodyweight)) &&
    Array.isArray(session.entries) &&
    session.entries.length > 0 &&
    session.entries.every((entry) => (
      typeof entry.id === 'string' &&
      typeof entry.exerciseName === 'string' &&
      entry.exerciseName.trim().length > 0 &&
      isPositiveNumericString(entry.weight) &&
      isPositiveIntegerString(entry.reps) &&
      isPositiveIntegerString(entry.sets) &&
      isEffortRating(entry.effort) &&
      typeof entry.notes === 'string'
    ))
  )
}

function effortFromLegacyRpe(value: string): EffortRating {
  const score = Number(value)
  if (score <= 7) return 'green'
  if (score <= 9) return 'amber'
  return 'red'
}

function normalizeWorkoutEntry(entry: StoredWorkoutEntry): WorkoutEntry {
  const effort = entry.effort ?? (
    entry.rpe === undefined ? undefined : effortFromLegacyRpe(entry.rpe)
  )
  if (effort === undefined) {
    throw new Error('Your saved workout entry is missing an effort rating.')
  }
  return {
    id: entry.id,
    exerciseName: entry.exerciseName,
    weight: entry.weight,
    reps: entry.reps,
    sets: entry.sets,
    effort,
    notes: entry.notes,
  }
}

export function sortWorkoutSessions(sessions: WorkoutSession[]) {
  return [...sessions].sort((a, b) => (
    b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
  ))
}

export function formatWorkoutDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function readWorkoutHistory(email: string): WorkoutSession[] {
  const serialized = localStorage.getItem(storageKey(email))
  if (!serialized) return []

  let value: unknown
  try {
    value = JSON.parse(serialized)
  } catch {
    throw new Error('Your saved workout history could not be read.')
  }

  if (!Array.isArray(value) || !value.every(isWorkoutSession)) {
    throw new Error('Your saved workout history is invalid.')
  }
  const normalizedSessions = value.map((session) => ({
    ...session,
    entries: session.entries.map(normalizeWorkoutEntry),
  }))
  return sortWorkoutSessions(normalizedSessions)
}

export function saveWorkoutHistory(email: string, sessions: WorkoutSession[]) {
  if (!Array.isArray(sessions) || !sessions.every(isValidWorkoutForSave)) {
    throw new Error('A workout entry is invalid and could not be saved.')
  }
  localStorage.setItem(storageKey(email), JSON.stringify(sortWorkoutSessions(sessions)))
}

export function deleteWorkoutHistory(email: string) {
  localStorage.removeItem(storageKey(email))
}
