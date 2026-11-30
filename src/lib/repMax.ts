import type { RepMaxPerformance } from '../types/Analytics'
import type { Profile } from '../types/Profile'
import type { WorkoutSession } from '../types/Workout'
import { convertWeight } from './weightConversion'
import { sortWorkoutSessions } from './workoutStorage'

const MAX_ESTIMATED_REPS = 30

function estimateRepMax(weight: number, reps: number, targetReps: number) {
  return weight * (1 + reps / 30) / (1 + targetReps / 30)
}

export function getRepMaxPerformance(
  sessions: WorkoutSession[],
  profile: Profile,
): RepMaxPerformance[] {
  const sortedSessions = sortWorkoutSessions(sessions)

  return profile.lifts.map((lift) => {
    const bests: RepMaxPerformance = {
      exerciseId: lift.id,
      exerciseName: lift.name,
      best1RM: null,
      best3RM: null,
      best5RM: null,
    }

    for (const session of sortedSessions) {
      for (const entry of session.entries) {
        if (entry.exerciseName.trim().toLocaleLowerCase() !== lift.name.trim().toLocaleLowerCase()) {
          continue
        }

        const weight = Number(entry.weight)
        const reps = Number(entry.reps)
        if (
          !Number.isFinite(weight) ||
          weight <= 0 ||
          !Number.isInteger(reps) ||
          reps < 1 ||
          reps > MAX_ESTIMATED_REPS
        ) {
          continue
        }

        const convertedWeight = convertWeight(weight, session.weightUnit, profile.weightUnit)
        const estimates = [
          ['best1RM', 1],
          ['best3RM', 3],
          ['best5RM', 5],
        ] as const

        for (const [key, targetReps] of estimates) {
          const estimate = estimateRepMax(convertedWeight, reps, targetReps)
          if (bests[key] === null || estimate > bests[key]) bests[key] = estimate
        }
      }
    }

    return bests
  })
}
