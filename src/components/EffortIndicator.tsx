import type { EffortRating } from '../types/Workout'

type EffortIndicatorProps = {
  effort: EffortRating
}

const LABELS: Record<EffortRating, string> = {
  green: 'Green',
  amber: 'Amber',
  red: 'Red',
}

export function EffortIndicator({ effort }: EffortIndicatorProps) {
  return (
    <span className={`effort-indicator effort-indicator--${effort}`}>
      <span className="effort-indicator-dot" aria-hidden="true" />
      <span>{LABELS[effort]}</span>
    </span>
  )
}
