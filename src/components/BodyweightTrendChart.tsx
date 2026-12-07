import { convertWeight } from '../lib/weightConversion'
import { formatWorkoutDate } from '../lib/workoutStorage'
import type { BodyweightMeasurement } from '../types/Analytics'
import type { WeightUnit } from '../types/Goals'
import type { Profile } from '../types/Profile'
import { canUseBodyweightFeatures } from '../lib/age'

type BodyweightTrendChartProps = {
  profile: Profile
  measurements: BodyweightMeasurement[]
  targetWeight: number
  weightUnit: WeightUnit
}

const CHART = {
  left: 48,
  right: 380,
  top: 18,
  bottom: 142,
}

function formatWeight(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

function dateTimestamp(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  return Date.UTC(year, month - 1, day)
}

export function BodyweightTrendChart({
  profile,
  measurements,
  targetWeight,
  weightUnit,
}: BodyweightTrendChartProps) {
  if (!canUseBodyweightFeatures(profile)) return null
  const chartMeasurements = measurements.slice(-30).map((measurement) => ({
    ...measurement,
    weight: convertWeight(measurement.weight, measurement.weightUnit, weightUnit),
  }))
  const values = chartMeasurements.map((measurement) => measurement.weight)
  const hasTarget = Number.isFinite(targetWeight)
  const scaleValues = hasTarget ? [...values, targetWeight] : values
  const minValue = scaleValues.length ? Math.min(...scaleValues) : 0
  const maxValue = scaleValues.length ? Math.max(...scaleValues) : 1
  const padding = maxValue === minValue ? Math.max(1, maxValue * 0.03) : (maxValue - minValue) * 0.12
  const scaleMin = minValue - padding
  const scaleMax = maxValue + padding
  const firstTime = chartMeasurements.length ? dateTimestamp(chartMeasurements[0].date) : 0
  const lastTime = chartMeasurements.length
    ? dateTimestamp(chartMeasurements[chartMeasurements.length - 1].date)
    : 0
  const chartWidth = CHART.right - CHART.left
  const chartHeight = CHART.bottom - CHART.top

  function yFor(value: number) {
    return CHART.bottom - ((value - scaleMin) / (scaleMax - scaleMin)) * chartHeight
  }

  function xFor(date: string) {
    if (chartMeasurements.length < 2 || lastTime === firstTime) {
      return (CHART.left + CHART.right) / 2
    }
    return CHART.left + ((dateTimestamp(date) - firstTime) / (lastTime - firstTime)) * chartWidth
  }

  const linePoints = chartMeasurements
    .map((measurement) => `${xFor(measurement.date)},${yFor(measurement.weight)}`)
    .join(' ')
  const tickValues = [scaleMax, (scaleMax + scaleMin) / 2, scaleMin]

  return (
    <article className="dashboard-card bodyweight-chart-card">
      <div className="bodyweight-chart-heading">
        <div>
          <p className="dashboard-label">BODYWEIGHT TREND</p>
          <h2 id="bodyweight-chart-title">Progress over time</h2>
        </div>
        <span className="chart-unit">{weightUnit}</span>
      </div>

      {chartMeasurements.length === 0 ? (
        <div className="bodyweight-chart-empty">
          Add a check-in in the bodyweight log above to start your trend.
        </div>
      ) : (
        <>
          <svg
            className="bodyweight-chart"
            viewBox="0 0 400 180"
            role="img"
            aria-labelledby="bodyweight-chart-title"
            aria-describedby={[
              'bodyweight-chart-caption',
              hasTarget ? 'bodyweight-chart-target' : '',
              chartMeasurements.length < 2 ? 'bodyweight-chart-insufficient' : '',
            ].filter(Boolean).join(' ')}
          >
            {tickValues.map((value, index) => {
              const y = CHART.top + (chartHeight / 2) * index
              return (
                <g key={index}>
                  <line
                    x1={CHART.left}
                    x2={CHART.right}
                    y1={y}
                    y2={y}
                    className="chart-grid-line"
                  />
                  <text x="0" y={y + 3} className="chart-axis-label">
                    {formatWeight(value)}
                  </text>
                </g>
              )
            })}
            {hasTarget && targetWeight >= scaleMin && targetWeight <= scaleMax && (
              <>
                <line
                  x1={CHART.left}
                  x2={CHART.right}
                  y1={yFor(targetWeight)}
                  y2={yFor(targetWeight)}
                  className="chart-target-line"
                />
                <text x={CHART.right - 2} y={yFor(targetWeight) - 5} textAnchor="end" className="chart-target-label">
                  Target {formatWeight(targetWeight)}
                </text>
              </>
            )}
            {chartMeasurements.length > 1 && (
              <polyline points={linePoints} className="chart-trend-line" />
            )}
            {chartMeasurements.map((measurement) => (
              <circle
                cx={xFor(measurement.date)}
                cy={yFor(measurement.weight)}
                r="4"
                className="chart-point"
                key={`${measurement.date}-${measurement.createdAt}`}
              >
                <title>{`${formatWorkoutDate(measurement.date)}: ${formatWeight(measurement.weight)} ${weightUnit}`}</title>
              </circle>
            ))}
            <text x={CHART.left} y="168" className="chart-axis-label">
              {formatWorkoutDate(chartMeasurements[0].date)}
            </text>
            {chartMeasurements.length > 1 && (
              <text x={CHART.right} y="168" textAnchor="end" className="chart-axis-label">
                {formatWorkoutDate(chartMeasurements[chartMeasurements.length - 1].date)}
              </text>
            )}
          </svg>
          <p id="bodyweight-chart-caption" className="bodyweight-chart-caption">
            Latest: {formatWeight(chartMeasurements[chartMeasurements.length - 1].weight)} {weightUnit}
            {' · '}
            {formatWorkoutDate(chartMeasurements[chartMeasurements.length - 1].date)}
          </p>
          {hasTarget && (
            <p id="bodyweight-chart-target" className="bodyweight-chart-note">
              Target: {formatWeight(targetWeight)} {weightUnit}
            </p>
          )}
          <p className="bodyweight-chart-note">
            Stall guidance compares the oldest and newest check-ins from the last 14 days.
          </p>
          {chartMeasurements.length < 2 && (
            <p id="bodyweight-chart-insufficient" className="bodyweight-chart-note">
              Add another check-in on a different day to see your trend and stall guidance.
            </p>
          )}
        </>
      )}
    </article>
  )
}
