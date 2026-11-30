import { isISODate } from './goalDates'
import type { Profile } from '../types/Profile'

export type AgeCategory = 'youth' | 'adult' | 'unknown'

export const MINIMUM_USER_AGE = 13

export function getAgeCategory(age: number | null | undefined): AgeCategory {
  if (age === null || age === undefined || !Number.isInteger(age) || age < 0) {
    return 'unknown'
  }
  return age < 18 ? 'youth' : 'adult'
}

export function canUseBodyweightFeatures(
  profile: Pick<Profile, 'age' | 'enableBodyweightFeatures'> | null | undefined,
) {
  return getAgeCategory(profile?.age) === 'adult' &&
    profile?.enableBodyweightFeatures === true
}

export function normalizeDateOfBirth(value: string) {
  if (isISODate(value)) return value

  const legacyDate = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value)
  if (!legacyDate) return ''

  const normalized = `${legacyDate[3]}-${legacyDate[2]}-${legacyDate[1]}`
  return isISODate(normalized) ? normalized : ''
}

export function calculateAge(dateOfBirth: string, today = new Date()): number | null {
  if (!isISODate(dateOfBirth)) return null
  const [birthYear, birthMonth, birthDay] = dateOfBirth.split('-').map(Number)
  let age = today.getFullYear() - birthYear
  const birthdayHasPassed = today.getMonth() + 1 > birthMonth ||
    (today.getMonth() + 1 === birthMonth && today.getDate() >= birthDay)
  if (!birthdayHasPassed) age -= 1
  return age >= 0 ? age : null
}

export function getAgeProfileFields(dateOfBirth: string, today = new Date()) {
  const age = calculateAge(dateOfBirth, today)
  return {
    age,
    isAdultUser: age !== null && age >= 18,
  }
}

export function isYouthAthlete(profile: Pick<Profile, 'age'> | null | undefined) {
  return getAgeCategory(profile?.age) === 'youth'
}
