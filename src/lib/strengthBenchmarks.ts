import type { BenchmarkProfile } from '../types/Privacy'
import type { StrengthBenchmarkLevel } from '../types/Analytics'
import type { Profile } from '../types/Profile'
import { canUseBodyweightFeatures } from './age'

type StandardBand = {
  male: [number, number, number]
  female: [number, number, number]
  neutral: [number, number, number]
}

// Broad in-app bodyweight-ratio coaching bands; not formal or medical classifications.
const STRENGTH_STANDARDS: Record<string, StandardBand> = {
  bench: {
    male: [0.5, 0.8, 1.2],
    female: [0.3, 0.55, 0.85],
    neutral: [0.4, 0.675, 1.025],
  },
  squat: {
    male: [0.75, 1.2, 1.75],
    female: [0.5, 0.9, 1.35],
    neutral: [0.625, 1.05, 1.55],
  },
  deadlift: {
    male: [1, 1.5, 2.1],
    female: [0.7, 1.1, 1.6],
    neutral: [0.85, 1.3, 1.85],
  },
  overhead: {
    male: [0.35, 0.55, 0.8],
    female: [0.2, 0.35, 0.55],
    neutral: [0.275, 0.45, 0.675],
  },
  row: {
    male: [0.5, 0.8, 1.1],
    female: [0.3, 0.55, 0.8],
    neutral: [0.4, 0.675, 0.95],
  },
}

function standardForExercise(name: string) {
  const normalized = name.trim().toLocaleLowerCase()
  if (normalized === 'bench press' || normalized === 'barbell bench press') {
    return STRENGTH_STANDARDS.bench
  }
  if (normalized === 'squat' || normalized === 'back squat' || normalized === 'barbell squat') {
    return STRENGTH_STANDARDS.squat
  }
  if (normalized === 'deadlift' || normalized === 'conventional deadlift') {
    return STRENGTH_STANDARDS.deadlift
  }
  if (
    normalized === 'overhead press' ||
    normalized === 'barbell overhead press' ||
    normalized === 'shoulder press'
  ) {
    return STRENGTH_STANDARDS.overhead
  }
  if (normalized === 'barbell row' || normalized === 'bent-over barbell row') {
    return STRENGTH_STANDARDS.row
  }
  return null
}

function standardGroup(profile: BenchmarkProfile | null, personalized: boolean) {
  if (!personalized) return 'neutral'
  if (profile === 'male' || profile === 'female') return profile
  return 'neutral'
}

export type StrengthBenchmarkAssessment = {
  level: StrengthBenchmarkLevel
  ratio: number
  standard: 'male' | 'female' | 'neutral'
  rateFactor: number
  profileApplied: boolean
}

export function getStrengthBenchmarkAssessment(
  exerciseName: string,
  estimatedOneRepMaxKg: number,
  bodyweightKg: number,
  benchmarkProfile: BenchmarkProfile | null,
  useBenchmarkProfile: boolean,
  profile: Pick<Profile, 'age' | 'enableBodyweightFeatures'>,
): StrengthBenchmarkAssessment | null {
  if (!canUseBodyweightFeatures(profile)) return null
  if (
    !Number.isFinite(estimatedOneRepMaxKg) ||
    estimatedOneRepMaxKg <= 0 ||
    !Number.isFinite(bodyweightKg) ||
    bodyweightKg <= 0
  ) {
    return null
  }

  const standards = standardForExercise(exerciseName)
  if (!standards) return null
  const personalized = useBenchmarkProfile &&
    (benchmarkProfile === 'male' || benchmarkProfile === 'female')
  const standard = standardGroup(benchmarkProfile, personalized)
  const ratio = estimatedOneRepMaxKg / bodyweightKg
  const bands = standards[standard]
  const level: StrengthBenchmarkLevel = ratio < bands[0]
    ? 'Developing'
    : ratio < bands[1]
      ? 'Intermediate'
      : ratio < bands[2]
        ? 'Advanced'
        : 'High strength'
  const rateFactor = !personalized
    ? 1
    : level === 'Developing'
      ? 1.05
      : level === 'Intermediate'
        ? 1
        : level === 'Advanced'
          ? 0.95
          : 0.9

  return {
    level,
    ratio,
    standard,
    rateFactor,
    profileApplied: personalized,
  }
}
