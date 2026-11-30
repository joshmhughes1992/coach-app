export type BenchmarkProfile = 'male' | 'female' | 'nonBinary' | 'preferNotToSay'

export type PrivacySettings = {
  useBenchmarkProfileForProjections: boolean
  storeBenchmarkProfile: boolean
}

export const DEFAULT_PRIVACY_SETTINGS: PrivacySettings = {
  useBenchmarkProfileForProjections: true,
  storeBenchmarkProfile: true,
}

export function isBenchmarkProfile(value: unknown): value is BenchmarkProfile {
  return value === 'male' ||
    value === 'female' ||
    value === 'nonBinary' ||
    value === 'preferNotToSay'
}

export function isPrivacySettings(value: unknown): value is PrivacySettings {
  if (typeof value !== 'object' || value === null) return false
  const settings = value as Record<string, unknown>
  return typeof settings.useBenchmarkProfileForProjections === 'boolean' &&
    typeof settings.storeBenchmarkProfile === 'boolean'
}
