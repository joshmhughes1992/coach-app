import { beforeEach, describe, expect, it } from 'vitest'
import { canUseBodyweightFeatures } from './age'
import { readBodyweightLog, saveBodyweightLog } from './bodyweightStorage'
import { getBodyweightGoalProjection, getBodyweightGoalSafety, getStrengthGoalProjection } from './goalProjections'
import { getBodyweightMeasurements, getCoachRecommendations } from './recommendations'
import { getStrengthBenchmarkAssessment } from './strengthBenchmarks'
import { readOnboardingData, saveOnboardingData } from './onboardingStorage'
import {
  adultUser,
  bodyweightMeasurements,
  TEST_EMAIL,
  TEST_TODAY,
  youthUser,
  workoutHistory,
} from '../test/fixtures/users'

describe('bodyweight feature services', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('hides bodyweight measurements, goals, projections, and recommendations when disabled', () => {
    const disabledAdult = { ...adultUser, enableBodyweightFeatures: false }

    expect(getBodyweightMeasurements(workoutHistory, disabledAdult, bodyweightMeasurements)).toEqual([])
    expect(getBodyweightGoalSafety(disabledAdult, bodyweightMeasurements, TEST_TODAY)).toBeNull()
    expect(getBodyweightGoalProjection(disabledAdult, bodyweightMeasurements, TEST_TODAY)).toBeNull()
    expect(getCoachRecommendations(
      workoutHistory,
      disabledAdult,
      TEST_TODAY,
      bodyweightMeasurements,
    ).some(({ kind }) => kind === 'bodyweight')).toBe(false)
  })

  it('keeps strength projections available while excluding youth bodyweight benchmarks', () => {
    const projection = getStrengthGoalProjection(
      workoutHistory,
      youthUser,
      youthUser.lifts[0],
      TEST_TODAY,
    )
    const benchmark = getStrengthBenchmarkAssessment(
      'Bench Press',
      100,
      80,
      null,
      false,
      youthUser,
    )

    expect(projection).toBeDefined()
    expect(projection.benchmarkRatio).toBeNull()
    expect(projection.benchmarkLevel).toBeNull()
    expect(benchmark).toBeNull()
    expect(canUseBodyweightFeatures(youthUser)).toBe(false)
  })

  it('retains existing bodyweight records and restores them when an adult re-enables features', () => {
    saveOnboardingData(TEST_EMAIL, adultUser)
    saveBodyweightLog(TEST_EMAIL, adultUser, bodyweightMeasurements)

    const disabledProfile = {
      ...adultUser,
      enableBodyweightFeatures: false,
    }
    saveOnboardingData(TEST_EMAIL, disabledProfile)

    expect(canUseBodyweightFeatures(readOnboardingData(TEST_EMAIL))).toBe(false)
    expect(readBodyweightLog(TEST_EMAIL)).toHaveLength(2)
    expect(getBodyweightMeasurements([], disabledProfile, readBodyweightLog(TEST_EMAIL))).toEqual([])

    saveOnboardingData(TEST_EMAIL, { ...disabledProfile, enableBodyweightFeatures: true })
    const restoredProfile = readOnboardingData(TEST_EMAIL)

    expect(canUseBodyweightFeatures(restoredProfile)).toBe(true)
    expect(getBodyweightMeasurements([], restoredProfile, readBodyweightLog(TEST_EMAIL))).toHaveLength(2)
  })

  it('forces youth profiles off and defaults legacy adult profiles to enabled', () => {
    saveOnboardingData(TEST_EMAIL, { ...adultUser, enableBodyweightFeatures: false })
    const adultKey = `strength-coach:onboarding:v1:${encodeURIComponent(TEST_EMAIL)}`
    const savedAdult = JSON.parse(localStorage.getItem(adultKey) ?? '{}') as Record<string, unknown>
    delete savedAdult.enableBodyweightFeatures
    localStorage.setItem(adultKey, JSON.stringify(savedAdult))
    expect(readOnboardingData(TEST_EMAIL)?.enableBodyweightFeatures).toBe(true)

    saveOnboardingData(TEST_EMAIL, {
      ...youthUser,
      enableBodyweightFeatures: true,
    })
    expect(readOnboardingData(TEST_EMAIL)?.enableBodyweightFeatures).toBe(false)
  })

  it('rejects attempts to write bodyweight records for youth and performance-focused adults', () => {
    expect(() => saveBodyweightLog(TEST_EMAIL, youthUser, bodyweightMeasurements))
      .toThrow(/unavailable/i)
    expect(() => saveBodyweightLog(
      TEST_EMAIL,
      { ...adultUser, enableBodyweightFeatures: false },
      bodyweightMeasurements,
    )).toThrow(/unavailable/i)
  })
})
