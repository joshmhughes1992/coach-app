import { Link } from 'react-router-dom'
import type { ProjectionFactor, StrengthGoalProjection } from '../types/Analytics'
import type { TrackedLiftGoalType } from '../types/Exercise'
import type { WeightUnit } from '../types/Goals'
import { formatGoalDate } from '../lib/goalDates'
import { canUseBodyweightFeatures } from '../lib/age'
import type { Profile } from '../types/Profile'

type GoalTimelineSummaryProps = {
  exerciseId: string
  goalType: TrackedLiftGoalType
  projection: StrengthGoalProjection
  profile: Profile
  weightUnit: WeightUnit
}

function formatMonth(value: string | null) {
  return value ? formatGoalDate(value) : 'Not enough training history'
}

function formatRate(value: number | null, goalType: TrackedLiftGoalType, unit: WeightUnit) {
  if (value === null) return 'Not enough data'
  const amount = Number(Math.abs(value).toFixed(2)).toString()
  const sign = value > 0 ? '+' : value < 0 ? '−' : ''
  const unitLabel = goalType === 'reps' ? 'reps' : unit
  return `${sign}${amount} ${unitLabel}/month`
}

function readinessLabel(readiness: StrengthGoalProjection['readiness']) {
  if (readiness === 'ready') return 'Green effort pattern'
  if (readiness === 'steady') return 'Mixed effort pattern'
  if (readiness === 'caution') return 'Red effort pattern'
  return 'No effort history'
}

const projectionFactors: ProjectionFactor[] = [
  'Training Experience',
  'Historical Progression',
  'Goal History',
  'Training Consistency',
  'Effort-based Projection Factor',
  'Goal Timeline',
  'Bodyweight Ratio',
  'Benchmark Comparison',
]

export function GoalTimelineSummary({
  exerciseId,
  goalType,
  projection,
  profile,
  weightUnit,
}: GoalTimelineSummaryProps) {
  const confidence = projection.confidencePercent
  const isChallenging = confidence !== null && confidence < 75
  const targetDate = projection.targetDate
    ? formatGoalDate(projection.targetDate)
    : 'Not set'
  const confidenceText = confidence === null
    ? projection.confidenceLabel
    : `${confidence}% (${projection.confidenceLabel})`
  const confidenceClass = projection.confidenceLabel.toLowerCase().replace(/\s+/g, '-')
  const displayedFactors = !canUseBodyweightFeatures(profile)
    ? projectionFactors.filter((factor) => factor !== 'Bodyweight Ratio' && factor !== 'Benchmark Comparison')
    : projectionFactors

  return (
    <div className="goal-timeline" aria-label="Goal timeline projection">
      <div className="goal-timeline-values">
        <p>Target date <strong>{targetDate}</strong></p>
        <p>Best case <strong>{formatMonth(projection.bestCaseDate)}</strong></p>
        <p>Likely <strong>{formatMonth(projection.likelyDate)}</strong></p>
        <p>Conservative <strong>{formatMonth(projection.conservativeDate)}</strong></p>
        <p>
          Current pace
          <strong>{formatRate(projection.currentRatePerMonth, goalType, weightUnit)}</strong>
        </p>
        <p>
          Required pace
          <strong>
            {projection.targetDate
              ? formatRate(projection.requiredRatePerMonth, goalType, weightUnit)
              : 'Set a target date'}
          </strong>
        </p>
        <p>
          Projection pace
          <strong>{formatRate(projection.likelyRatePerMonth, goalType, weightUnit)}</strong>
        </p>
      </div>
      <div className="goal-timeline-status-row">
        <span className="goal-timeline-status-prefix">Confidence</span>
        <span className={`goal-timeline-status goal-timeline-status--${confidenceClass}`}>
          {confidenceText}
        </span>
        <Link
          className="transparency-why-link"
          to={`/coaching-transparency?exerciseId=${encodeURIComponent(exerciseId)}`}
        >
          Why?
        </Link>
        <Link
          className="transparency-why-link"
          to={`/goal-planner?goalId=${encodeURIComponent(exerciseId)}`}
        >
          Plan actions
        </Link>
        <span className="goal-timeline-readiness">
          Effort-based projection factor: {readinessLabel(projection.readiness)}
        </span>
      </div>
      <div className="goal-timeline-windows" aria-label="Progress by recent time window">
        <span>30 days <strong>{formatRate(projection.rates.days30, goalType, weightUnit)}</strong></span>
        <span>60 days <strong>{formatRate(projection.rates.days60, goalType, weightUnit)}</strong></span>
        <span>90 days <strong>{formatRate(projection.rates.days90, goalType, weightUnit)}</strong></span>
      </div>
      <p className={isChallenging ? 'goal-timeline-advice' : 'goal-timeline-insight'}>
        {projection.insight}
        {projection.monthsRemaining !== null &&
          ` The likely estimate is about ${projection.monthsRemaining} month${projection.monthsRemaining === 1 ? '' : 's'} away.`}
      </p>
      <p className="goal-timeline-basis">
        Based on {projection.experienceLevel} experience, {projection.sessionsIn90Days} recent sessions,
        {' '}{Math.round(projection.historicalDataWeight * 100)}% historical-data weighting, and effort trends.
      </p>
      {projection.benchmarkLevel && (
        <p className="goal-timeline-benchmark">
          Strength level estimate
          <strong>
            {projection.benchmarkLevel} · {projection.benchmarkRatio?.toFixed(2)}× bodyweight
            {' '}({projection.benchmarkStandard === 'neutral'
              ? 'neutral comparison'
              : `${projection.benchmarkStandard} comparison`})
          </strong>
        </p>
      )}
      <div className="goal-projection-factors">
        <span>Factors used</span>
        <ul>
          {displayedFactors.map((factor) => {
            const used = projection.factorsUsed.includes(factor)
            return (
              <li className={used ? 'is-used' : ''} key={factor}>
                <span aria-hidden="true">{used ? '✓' : '–'}</span>
                {factor}
              </li>
            )
          })}
        </ul>
      </div>
      {projection.benchmarkLevel && (
        <details className="benchmark-learn-more">
          <summary>Learn More</summary>
          {projection.benchmarkProfileApplied
            ? <p>
              Benchmark comparisons use the optional profile information you have provided to compare your goals against commonly used strength standards. These are broad coaching estimates, not formal assessments.
            </p>
            : <p>
              This neutral comparison uses a broad bodyweight-ratio coaching band and does not use benchmark profile information.
            </p>}
        </details>
      )}
    </div>
  )
}
