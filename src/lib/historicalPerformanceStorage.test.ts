import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { HistoricalPerformance } from '../types/HistoricalPerformance'
import {
  deleteHistoricalPerformances,
  formatHistoricalDate,
  getHistoricalPerformanceStorageKey,
  readHistoricalPerformances,
  saveHistoricalPerformances,
  sortHistoricalPerformances,
} from './historicalPerformanceStorage'

const email = 'Athlete@Example.com'

function createPerformance(id = 'historical-1'): HistoricalPerformance {
  return {
    id,
    category: 'strength',
    name: 'Back Squat',
    metric: {
      kind: 'weight',
      subject: 'Back Squat',
      value: 140,
      unit: 'kg',
      comparison: 'higher',
    },
    date: { precision: 'exact', value: '2024-05-10' },
    confidence: 'exact',
    createdAt: '2026-12-10T12:00:00.000Z',
    updatedAt: '2026-12-10T12:00:00.000Z',
  }
}

describe('historicalPerformanceStorage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('uses an account-scoped historical performance key', () => {
    saveHistoricalPerformances(email, [createPerformance()])
    saveHistoricalPerformances('other@example.com', [createPerformance('other')])

    expect(readHistoricalPerformances(email)).toEqual([createPerformance()])
    expect(readHistoricalPerformances('other@example.com')[0].id).toBe('other')
    expect(getHistoricalPerformanceStorageKey(email)).toBe(
      'strength-coach:historical-performance:v1:athlete%40example.com',
    )
  })

  it('sorts newest performances first without mutating input', () => {
    const old = {
      ...createPerformance('old'),
      date: { precision: 'year', value: '2020' } as const,
    }
    const newPerformance = {
      ...createPerformance('new'),
      date: { precision: 'month', value: '2024-05' } as const,
    }
    const input = [old, newPerformance]
    expect(sortHistoricalPerformances(input)[0].id).toBe('new')
    expect(input[0].id).toBe('old')
  })

  it('formats exact, month-only and year-only dates', () => {
    expect(formatHistoricalDate({ precision: 'exact', value: '2024-05-10' })).toContain('2024')
    expect(formatHistoricalDate({ precision: 'month', value: '2024-05' })).toContain('2024')
    expect(formatHistoricalDate({ precision: 'year', value: '2024' })).toBe('2024')
  })

  it('rejects malformed JSON and invalid performance data', () => {
    const key = getHistoricalPerformanceStorageKey(email)
    localStorage.setItem(key, '{invalid')
    expect(() => readHistoricalPerformances(email)).toThrow(
      'Your saved historical performance data could not be read.',
    )

    localStorage.setItem(key, JSON.stringify([{ ...createPerformance(), metric: { value: -1 } }]))
    expect(() => readHistoricalPerformances(email)).toThrow(
      'Your saved historical performance data is invalid.',
    )
  })

  it('exposes storage write failures safely', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded')
    })
    expect(() => saveHistoricalPerformances(email, [createPerformance()])).toThrow('quota exceeded')
  })

  it('deletes only the matching account history', () => {
    saveHistoricalPerformances(email, [createPerformance()])
    saveHistoricalPerformances('other@example.com', [createPerformance('other')])
    deleteHistoricalPerformances(email)

    expect(readHistoricalPerformances(email)).toEqual([])
    expect(readHistoricalPerformances('other@example.com')).toHaveLength(1)
  })
})
