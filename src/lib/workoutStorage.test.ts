import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  deleteWorkoutHistory,
  getWorkoutStorageKey,
  readWorkoutHistory,
  saveWorkoutHistory,
  sortWorkoutSessions,
} from './workoutStorage'
import type { WorkoutSession } from '../types/Workout'

const email = 'Athlete@Example.com'

function createSession(id = 'session-1'): WorkoutSession {
  return {
    id,
    date: '2026-12-10',
    weightUnit: 'kg',
    entries: [{
      id: 'entry-1',
      exerciseName: 'Bench Press',
      weight: '82.5',
      reps: '8',
      sets: '3',
      effort: 'amber',
      notes: 'Controlled tempo',
    }],
    createdAt: '2026-12-10T12:00:00.000Z',
  }
}

describe('workoutStorage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('saves and retrieves account-specific workout history', () => {
    const otherEmail = 'other@example.com'
    const ownSession = createSession()
    const foreignSession = createSession('foreign-session')

    saveWorkoutHistory(email, [ownSession])
    saveWorkoutHistory(otherEmail, [foreignSession])

    expect(readWorkoutHistory(email)).toEqual([ownSession])
    expect(readWorkoutHistory(otherEmail)).toEqual([foreignSession])
    expect(getWorkoutStorageKey(email)).toBe(
      'strength-coach:workouts:v1:athlete%40example.com',
    )
  })

  it('sorts newest sessions first without mutating the input', () => {
    const oldest = { ...createSession('old'), date: '2026-11-01' }
    const newest = { ...createSession('new'), date: '2026-12-01' }
    const input = [oldest, newest]

    expect(sortWorkoutSessions(input)).toEqual([newest, oldest])
    expect(input).toEqual([oldest, newest])
  })

  it('returns an empty history before any workout is saved', () => {
    expect(readWorkoutHistory(email)).toEqual([])
  })

  it('rejects malformed JSON and invalid workout data', () => {
    const key = getWorkoutStorageKey(email)
    localStorage.setItem(key, '{invalid')
    expect(() => readWorkoutHistory(email)).toThrow(
      'Your saved workout history could not be read.',
    )

    localStorage.setItem(key, JSON.stringify([{
      ...createSession(),
      entries: [{ exerciseName: 'Bench Press' }],
    }]))
    expect(() => readWorkoutHistory(email)).toThrow(
      'Your saved workout history is invalid.',
    )
  })

  it('rejects invalid values before saving them', () => {
    const invalidSession = {
      ...createSession(),
      entries: [{
        ...createSession().entries[0],
        weight: '-1',
      }],
    }

    expect(() => saveWorkoutHistory(email, [invalidSession])).toThrow(
      'A workout entry is invalid and could not be saved.',
    )
  })

  it('normalizes legacy RPE entries when reading history', () => {
    const key = getWorkoutStorageKey(email)
    localStorage.setItem(key, JSON.stringify([{
      ...createSession(),
      entries: [{
        id: 'legacy-entry',
        exerciseName: 'Back Squat',
        weight: '100',
        reps: '5',
        sets: '3',
        rpe: '9',
        notes: 'Solid',
      }],
    }]))

    expect(readWorkoutHistory(email)[0].entries[0].effort).toBe('amber')
  })

  it('exposes a storage write failure safely', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded')
    })

    expect(() => saveWorkoutHistory(email, [createSession()])).toThrow('quota exceeded')
  })

  it('deletes only the matching account workout history', () => {
    saveWorkoutHistory(email, [createSession()])
    saveWorkoutHistory('other@example.com', [createSession('foreign')])

    deleteWorkoutHistory(email)

    expect(readWorkoutHistory(email)).toEqual([])
    expect(readWorkoutHistory('other@example.com')).toHaveLength(1)
  })
})
