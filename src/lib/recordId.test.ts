import { afterEach, describe, expect, it, vi } from 'vitest'
import { createRecordId } from './recordId'

const randomUuidDescriptor = Object.getOwnPropertyDescriptor(globalThis.crypto, 'randomUUID')
const getRandomValuesDescriptor = Object.getOwnPropertyDescriptor(globalThis.crypto, 'getRandomValues')

afterEach(() => {
  if (randomUuidDescriptor) {
    Object.defineProperty(globalThis.crypto, 'randomUUID', randomUuidDescriptor)
  } else {
    Reflect.deleteProperty(globalThis.crypto, 'randomUUID')
  }
  if (getRandomValuesDescriptor) {
    Object.defineProperty(globalThis.crypto, 'getRandomValues', getRandomValuesDescriptor)
  } else {
    Reflect.deleteProperty(globalThis.crypto, 'getRandomValues')
  }
  vi.restoreAllMocks()
})

describe('createRecordId', () => {
  it('uses crypto.randomUUID when available', () => {
    const randomUuid = vi.fn(() => '123e4567-e89b-42d3-a456-426614174000')
    Object.defineProperty(globalThis.crypto, 'randomUUID', {
      configurable: true,
      value: randomUuid,
    })

    expect(createRecordId()).toBe('123e4567-e89b-42d3-a456-426614174000')
    expect(randomUuid).toHaveBeenCalledOnce()
  })

  it('falls back to getRandomValues and generates a UUID-shaped version 4 value', () => {
    Object.defineProperty(globalThis.crypto, 'randomUUID', {
      configurable: true,
      value: undefined,
    })
    const getRandomValues = vi.fn((bytes: Uint8Array) => {
      bytes.fill(1)
      return bytes
    })
    Object.defineProperty(globalThis.crypto, 'getRandomValues', {
      configurable: true,
      value: getRandomValues,
    })
    const mathRandom = vi.spyOn(Math, 'random')

    const id = createRecordId()

    expect(id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    )
    expect(getRandomValues).toHaveBeenCalledOnce()
    expect(mathRandom).not.toHaveBeenCalled()
  })

  it('throws a stable safe error when no secure random source exists', () => {
    Object.defineProperty(globalThis.crypto, 'randomUUID', {
      configurable: true,
      value: undefined,
    })
    Object.defineProperty(globalThis.crypto, 'getRandomValues', {
      configurable: true,
      value: undefined,
    })

    expect(createRecordId).toThrow('Secure browser random source is unavailable.')
  })
})
