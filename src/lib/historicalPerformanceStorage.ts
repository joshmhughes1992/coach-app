import type {
  HistoricalActivityCategory,
  HistoricalEvidence,
  HistoricalMetric,
  HistoricalPerformance,
  HistoricalDate,
  PersonalRecord,
  ResultConfidence,
} from '../types/HistoricalPerformance'
import { isISODate } from './goalDates'

export function getHistoricalPerformanceStorageKey(email: string) {
  return `strength-coach:historical-performance:v1:${encodeURIComponent(email.trim().toLowerCase())}`
}

export function getPersonalRecordsStorageKey(email: string) {
  return `strength-coach:personal-records:v1:${encodeURIComponent(email.trim().toLowerCase())}`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function isHistoricalActivityCategory(value: unknown): value is HistoricalActivityCategory {
  return value === 'strength' ||
    value === 'running' ||
    value === 'conditioning' ||
    value === 'mobility' ||
    value === 'fitness-testing' ||
    value === 'sport-practice'
}

export function isResultConfidence(value: unknown): value is ResultConfidence {
  return value === 'exact' || value === 'estimated' || value === 'verified'
}

export function isHistoricalDate(value: unknown): value is HistoricalDate {
  if (!isRecord(value) || typeof value.value !== 'string') return false
  if (value.precision === 'exact') return isISODate(value.value)
  if (value.precision === 'month') {
    return /^\d{4}-(0[1-9]|1[0-2])$/.test(value.value)
  }
  if (value.precision === 'year') {
    return /^\d{4}$/.test(value.value) && Number(value.value) > 0
  }
  return false
}

export function isHistoricalMetric(value: unknown): value is HistoricalMetric {
  if (!isRecord(value)) return false
  if (
    value.kind !== 'weight' &&
    value.kind !== 'distance' &&
    value.kind !== 'time' &&
    value.kind !== 'reps' &&
    value.kind !== 'score' &&
    value.kind !== 'custom'
  ) return false
  if (
    typeof value.subject !== 'string' ||
    value.subject.trim().length === 0 ||
    typeof value.value !== 'number' ||
    !Number.isFinite(value.value) ||
    value.value < 0 ||
    (value.comparison !== 'higher' &&
      value.comparison !== 'lower' &&
      value.comparison !== 'qualitative')
  ) return false
  return value.unit === undefined || (
    typeof value.unit === 'string' &&
    value.unit.trim().length > 0
  )
}

function isEvidence(value: unknown): value is HistoricalEvidence {
  if (!isRecord(value)) return false
  if (typeof value.sourceLabel !== 'string' || value.sourceLabel.trim().length === 0) return false
  if (value.note !== undefined && typeof value.note !== 'string') return false
  if (
    value.verifiedAt !== undefined &&
    (typeof value.verifiedAt !== 'string' || !Number.isFinite(Date.parse(value.verifiedAt)))
  ) return false
  return true
}

export function isHistoricalPerformance(value: unknown): value is HistoricalPerformance {
  if (!isRecord(value)) return false
  return (
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    isHistoricalActivityCategory(value.category) &&
    typeof value.name === 'string' &&
    value.name.trim().length > 0 &&
    isHistoricalMetric(value.metric) &&
    isHistoricalDate(value.date) &&
    isResultConfidence(value.confidence) &&
    (value.evidence === undefined || isEvidence(value.evidence)) &&
    (value.notes === undefined || typeof value.notes === 'string') &&
    typeof value.createdAt === 'string' &&
    Number.isFinite(Date.parse(value.createdAt)) &&
    typeof value.updatedAt === 'string' &&
    Number.isFinite(Date.parse(value.updatedAt))
  )
}

export function getHistoricalDateSortKey(date: HistoricalDate): string {
  if (date.precision === 'exact') return date.value
  if (date.precision === 'month') return `${date.value}-31`
  return `${date.value}-12-31`
}

export function sortHistoricalPerformances(performances: HistoricalPerformance[]) {
  return [...performances].sort((a, b) => (
    getHistoricalDateSortKey(b.date).localeCompare(getHistoricalDateSortKey(a.date)) ||
    b.createdAt.localeCompare(a.createdAt)
  ))
}

export function formatHistoricalDate(date: HistoricalDate): string {
  if (date.precision === 'exact') {
    return new Date(`${date.value}T00:00:00`).toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }
  if (date.precision === 'month') {
    const [year, month] = date.value.split('-').map(Number)
    return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString(undefined, {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    })
  }
  return date.value
}

export function readHistoricalPerformances(email: string): HistoricalPerformance[] {
  const serialized = localStorage.getItem(getHistoricalPerformanceStorageKey(email))
  if (!serialized) return []

  let value: unknown
  try {
    value = JSON.parse(serialized)
  } catch {
    throw new Error('Your saved historical performance data could not be read.')
  }
  if (!Array.isArray(value) || !value.every(isHistoricalPerformance)) {
    throw new Error('Your saved historical performance data is invalid.')
  }
  return sortHistoricalPerformances(value)
}

export function saveHistoricalPerformances(
  email: string,
  performances: HistoricalPerformance[],
) {
  if (!Array.isArray(performances) || !performances.every(isHistoricalPerformance)) {
    throw new Error('A historical performance is invalid and could not be saved.')
  }
  localStorage.setItem(
    getHistoricalPerformanceStorageKey(email),
    JSON.stringify(sortHistoricalPerformances(performances)),
  )
}

export function deleteHistoricalPerformances(email: string) {
  localStorage.removeItem(getHistoricalPerformanceStorageKey(email))
}

function isPersonalRecord(value: unknown): value is PersonalRecord {
  if (!isRecord(value)) return false
  return (
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    isHistoricalActivityCategory(value.category) &&
    typeof value.name === 'string' &&
    value.name.trim().length > 0 &&
    isHistoricalMetric(value.metric) &&
    isHistoricalDate(value.date) &&
    isResultConfidence(value.confidence) &&
    (value.origin === 'manual' || value.origin === 'derived') &&
    Array.isArray(value.sourcePerformanceIds) &&
    value.sourcePerformanceIds.every((id) => typeof id === 'string') &&
    typeof value.createdAt === 'string' &&
    Number.isFinite(Date.parse(value.createdAt)) &&
    typeof value.updatedAt === 'string' &&
    Number.isFinite(Date.parse(value.updatedAt))
  )
}

export function readPersonalRecords(email: string): PersonalRecord[] {
  const serialized = localStorage.getItem(getPersonalRecordsStorageKey(email))
  if (!serialized) return []

  let value: unknown
  try {
    value = JSON.parse(serialized)
  } catch {
    throw new Error('Your saved personal records could not be read.')
  }
  if (!Array.isArray(value) || !value.every(isPersonalRecord)) {
    throw new Error('Your saved personal records are invalid.')
  }
  return [...value].sort((a, b) => (
    a.category.localeCompare(b.category) ||
    a.name.localeCompare(b.name)
  ))
}

export function savePersonalRecords(email: string, records: PersonalRecord[]) {
  if (!Array.isArray(records) || !records.every(isPersonalRecord)) {
    throw new Error('A personal record is invalid and could not be saved.')
  }
  localStorage.setItem(getPersonalRecordsStorageKey(email), JSON.stringify(records))
}

export function deletePersonalRecords(email: string) {
  localStorage.removeItem(getPersonalRecordsStorageKey(email))
}
