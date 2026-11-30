import type { BodyweightGoalProjection } from '../types/Analytics'
import { Link } from 'react-router-dom'
import { formatGoalDate } from '../lib/goalDates'
import { canUseBodyweightFeatures } from '../lib/age'
import type { Profile } from '../types/Profile'

type BodyweightGoalProjectionSummaryProps = {
  profile: Profile
  projection: BodyweightGoalProjection
}

function formatMonth(value: string | null) {
  return value ? formatGoalDate(value) : 'Unavailable'
}

export function BodyweightGoalProjectionSummary({
  profile,
  projection,
}: BodyweightGoalProjectionSummaryProps) {
  if (!canUseBodyweightFeatures(profile)) return null
  const confidenceText = projection.confidencePercent === null
    ? projection.confidenceLabel
    : `${projection.confidencePercent}% (${projection.confidenceLabel})`
  const confidenceClass = projection.confidenceLabel.toLowerCase().replace(/\s+/g, '-')

  return (
    <section className="bodyweight-projection" aria-label="Bodyweight goal projection">
      <h3>Goal projection</h3>
      <div className="bodyweight-projection-values">
        <p>Best case <strong>{formatMonth(projection.bestCaseDate)}</strong></p>
        <p>Likely <strong>{formatMonth(projection.likelyDate)}</strong></p>
        <p>Conservative <strong>{formatMonth(projection.conservativeDate)}</strong></p>
        <p>Projected <strong>{formatMonth(projection.projectedCompletionDate)}</strong></p>
        <p>
          Confidence
          <strong className={`goal-timeline-status goal-timeline-status--${confidenceClass}`}>
            {confidenceText}
          </strong>
        </p>
      </div>
      {projection.exceedsRecommendedRate && (
        <p className="bodyweight-projection-warning" role="status">
          ⚠️ Timeline may require a rate of weight change faster than commonly recommended.
          {projection.targetDate && (
            <> Suggested goal date: <strong>{formatMonth(projection.suggestedTargetDate)}</strong>.
              Your selected date: <strong>{formatMonth(projection.targetDate)}</strong>.</>
          )}
        </p>
      )}
      <p className="bodyweight-projection-insight">{projection.insight}</p>
      <Link className="transparency-why-link" to="/coaching-transparency?goal=bodyweight">
        Why?
      </Link>
      <Link className="transparency-why-link" to="/goal-planner?goalId=bodyweight">
        Plan actions
      </Link>
    </section>
  )
}
