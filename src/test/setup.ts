import '@testing-library/jest-dom/vitest'
import { afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

const originalCreateObjectURLDescriptor =
  Object.getOwnPropertyDescriptor(URL, 'createObjectURL')
const originalRevokeObjectURLDescriptor =
  Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL')

afterEach(() => {
  cleanup()
  localStorage.clear()
  sessionStorage.clear()
  if (originalCreateObjectURLDescriptor) {
    Object.defineProperty(URL, 'createObjectURL', originalCreateObjectURLDescriptor)
  } else {
    Reflect.deleteProperty(URL, 'createObjectURL')
  }
  if (originalRevokeObjectURLDescriptor) {
    Object.defineProperty(URL, 'revokeObjectURL', originalRevokeObjectURLDescriptor)
  } else {
    Reflect.deleteProperty(URL, 'revokeObjectURL')
  }
  vi.useRealTimers()
})
