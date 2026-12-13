import { describe, expect, it } from 'vitest'
import type { HistoricalPerformance } from '../types/HistoricalPerformance'
import { derivePersonalRecords, getRecordKey, mergePersonalRecords } from './personalRecords'

function performance(
  id: string,
  subject: string,
  value: number,
  comparison: 'higher' | 'lower' | 'qualitative' = 'higher',
): HistoricalPerformance {
  return {
    id,
    category: 'strength',
    name: subject,
    metric: {
      kind: 'weight',
      subject,
      value,
      unit: 'kg',
      comparison,
    },
    date: { precision: 'exact', value: '2024-05-10' },
    confidence: 'exact',
    createdAt: '2026-12-10T12:00:00.000Z',
    updatedAt: '2026-12-10T12:00:00.000Z',
  }
}

describe('personalRecords', () => {
  it('derives the highest compatible strength record', () => {
    const records = derivePersonalRecords([
      performance('low', 'Back Squat', 120),
      performance('high', 'Back Squat', 140),
    ])

    expect(records).toHaveLength(1)
    expect(records[0].metric.value).toBe(140)
    expect(records[0].origin).toBe('derived')
    expect(records[0].sourcePerformanceIds).toEqual(['high'])
  })

  it('uses lower-is-better comparison when compatible', () => {
    const slower = { ...performance('slow', '5K Run', 1500, 'lower'), category: 'running' as const }
    slower.metric = { ...slower.metric, kind: 'time', subject: '5K Run', unit: 'seconds' }
    const faster = { ...performance('fast', '5K Run', 1480, 'lower'), category: 'running' as const }
    faster.metric = { ...faster.metric, kind: 'time', subject: '5K Run', unit: 'seconds' }

    const records = derivePersonalRecords([slower, faster])
    expect(records[0].metric.value).toBe(1480)
  })

  it('does not compare different units or subjects', () => {
    const kg = performance('kg', 'Back Squat', 140)
    const lb = { ...performance('lb', 'Back Squat', 300), metric: { ...performance('lb', 'Back Squat', 300).metric, unit: 'lbs' } }
    expect(getRecordKey(kg)).not.toBe(getRecordKey(lb))
  })

  it('retains manual records alongside derived records', () => {
    const manual = {
      ...derivePersonalRecords([performance('manual-source', 'Deadlift', 180)])[0],
      origin: 'manual' as const,
    }
    const derived = derivePersonalRecords([performance('derived-source', 'Back Squat', 140)])
    expect(mergePersonalRecords(derived, [manual])).toHaveLength(2)
  })

  it('keeps derived record IDs stable across recalculation', () => {
    const first = derivePersonalRecords([performance('first', 'Back Squat', 140)])
    const second = derivePersonalRecords([performance('second', 'Back Squat', 145)])
    expect(first[0].id).toBe(second[0].id)
  })

  it('preserves saved derived metadata while refreshing the record value', () => {
    const derived = derivePersonalRecords([performance('new-source', 'Back Squat', 145)])
    const saved = [{
      ...derived[0],
      id: 'derived:saved',
      sourcePerformanceIds: ['old-source'],
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-01T00:00:00.000Z',
    }]
    const merged = mergePersonalRecords(derived, saved)
    expect(merged).toHaveLength(1)
    expect(merged[0].id).toBe('derived:saved')
    expect(merged[0].createdAt).toBe('2024-01-01T00:00:00.000Z')
    expect(merged[0].metric.value).toBe(145)
  })
})
