export function localDateString(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function isISODate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

export function isTodayOrFutureISODate(value: string, today = new Date()) {
  return isISODate(value) && value >= localDateString(today)
}

export type TimelineUnit = 'weeks' | 'months'

export function getTargetDateAfterDuration(
  amount: number,
  unit: TimelineUnit,
  today = new Date(),
) {
  if (!Number.isInteger(amount) || amount < 1 || Number.isNaN(today.getTime())) return null

  const targetDate = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  if (unit === 'weeks') {
    targetDate.setDate(targetDate.getDate() + amount * 7)
  } else {
    const dayOfMonth = targetDate.getDate()
    targetDate.setDate(1)
    targetDate.setMonth(targetDate.getMonth() + amount)
    const lastDayOfMonth = new Date(
      targetDate.getFullYear(),
      targetDate.getMonth() + 1,
      0,
    ).getDate()
    targetDate.setDate(Math.min(dayOfMonth, lastDayOfMonth))
  }
  const result = localDateString(targetDate)
  return Number.isNaN(targetDate.getTime()) || !isISODate(result) ? null : result
}

export function formatGoalDate(value: string) {
  if (!isISODate(value)) return value
  const [year, month, day] = value.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}
