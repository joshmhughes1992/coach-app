import { describe, expect, it } from 'vitest'
import { getTargetDateAfterDuration } from './goalDates'

describe('getTargetDateAfterDuration', () => {
  it('adds whole weeks to the selected date', () => {
    expect(getTargetDateAfterDuration(8, 'weeks', new Date(2026, 10, 30)))
      .toBe('2027-01-25')
  })

  it('adds calendar months and clamps month-end dates', () => {
    expect(getTargetDateAfterDuration(1, 'months', new Date(2026, 0, 31)))
      .toBe('2026-02-28')
  })

  it('rejects invalid durations', () => {
    expect(getTargetDateAfterDuration(0, 'weeks')).toBeNull()
    expect(getTargetDateAfterDuration(1.5, 'months')).toBeNull()
  })
})
