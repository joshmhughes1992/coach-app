import type { WeightUnit } from '../types/Goals'

export function convertWeight(value: number, fromUnit: WeightUnit, toUnit: WeightUnit) {
  if (fromUnit === toUnit) return value
  return fromUnit === 'kg' ? value * 2.2046226218 : value / 2.2046226218
}
