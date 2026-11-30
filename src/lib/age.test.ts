import { describe, expect, it } from 'vitest'
import {
  canUseBodyweightFeatures,
  calculateAge,
  getAgeCategory,
  getAgeProfileFields,
  MINIMUM_USER_AGE,
} from './age'
import {
  adultUser,
  boundaryAge12,
  boundaryAge13,
  boundaryAge17,
  boundaryAge18,
  boundaryAge19,
  performanceFocusedAdult,
  TEST_TODAY,
  youthUser,
} from '../test/fixtures/users'

describe('getAgeCategory', () => {
  it.each([
    [12, 'youth'],
    [13, 'youth'],
    [14, 'youth'],
    [17, 'youth'],
    [18, 'adult'],
    [19, 'adult'],
  ] as const)('classifies age %i as %s', (age, expected) => {
    expect(getAgeCategory(age)).toBe(expected)
  })

  it.each([null, undefined, -1, 17.5])('treats invalid age %s as unknown', (age) => {
    expect(getAgeCategory(age)).toBe('unknown')
  })
})

describe('minimum age eligibility', () => {
  it('sets 13 as the minimum supported age', () => {
    expect(MINIMUM_USER_AGE).toBe(13)
  })

  it.each([
    ['2014-11-30', 12],
    ['2013-11-30', 13],
    ['2009-11-30', 17],
    ['2008-11-30', 18],
  ])('calculates DOB %s as age %i at the fixed test date', (dateOfBirth, expectedAge) => {
    expect(calculateAge(dateOfBirth, TEST_TODAY)).toBe(expectedAge)
  })

  it('derives adult status from the age boundary', () => {
    expect(getAgeProfileFields(boundaryAge12.dateOfBirth, TEST_TODAY)).toEqual({
      age: 12,
      isAdultUser: false,
    })
    expect(getAgeProfileFields(boundaryAge13.dateOfBirth, TEST_TODAY)).toEqual({
      age: 13,
      isAdultUser: false,
    })
    expect(getAgeProfileFields('2009-11-30', TEST_TODAY)).toEqual({
      age: 17,
      isAdultUser: false,
    })
    expect(getAgeProfileFields('2008-11-30', TEST_TODAY)).toEqual({
      age: 18,
      isAdultUser: true,
    })
  })
})

describe('canUseBodyweightFeatures', () => {
  it('allows adult users only when they have enabled bodyweight coaching', () => {
    expect(canUseBodyweightFeatures(adultUser)).toBe(true)
    expect(canUseBodyweightFeatures(performanceFocusedAdult)).toBe(false)
  })

  it.each([youthUser, boundaryAge12, boundaryAge13, boundaryAge17])(
    'keeps under-18 profiles ineligible even if enabled',
    (profile) => {
      expect(canUseBodyweightFeatures({ ...profile, enableBodyweightFeatures: true })).toBe(false)
    },
  )

  it.each([boundaryAge18, boundaryAge19])('allows eligible adult boundary profile %i', (profile) => {
    expect(canUseBodyweightFeatures(profile)).toBe(true)
  })

  it('fails closed for missing profiles and unknown ages', () => {
    expect(canUseBodyweightFeatures(null)).toBe(false)
    expect(canUseBodyweightFeatures({ age: null, enableBodyweightFeatures: true })).toBe(false)
  })
})
