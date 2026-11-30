import { Link } from 'react-router-dom'
import type { CoachRecommendation } from '../types/Analytics'
import type { Profile } from '../types/Profile'
import { canUseBodyweightFeatures } from '../lib/age'

type CoachRecommendationsProps = {
  profile: Profile
  recommendations: CoachRecommendation[]
}

function recommendationLabel(kind: CoachRecommendation['kind']) {
  switch (kind) {
    case 'progress':
      return 'LOAD PROGRESSION'
    case 'maintain':
      return 'EFFORT GUIDANCE'
    case 'reminder':
      return 'CONSISTENCY'
    case 'bodyweight':
      return 'BODYWEIGHT'
    case 'goal':
      return 'GOAL TIMELINE'
  }
}

export function CoachRecommendations({ profile, recommendations }: CoachRecommendationsProps) {
  const bodyweightFeaturesAvailable = canUseBodyweightFeatures(profile)
  const visibleRecommendations = !bodyweightFeaturesAvailable
    ? recommendations.filter((recommendation) => recommendation.kind !== 'bodyweight')
    : recommendations

  return (
    <section className="coach-recommendations" aria-labelledby="recommendations-title">
      <div className="coach-section-heading">
        <div>
          <p className="dashboard-label">BUILT FROM YOUR TRAINING</p>
          <h2 id="recommendations-title">Coach recommendations</h2>
        </div>
        <Link className="outline-action" to="/workouts">Log workout</Link>
      </div>

      <p className="recommendation-method">
        {!bodyweightFeaturesAvailable
          ? 'Two Green sessions in a row suggest a gradual load increase. Amber maintains your current progression plan; Red means hold load or consider reducing volume. Strength timelines use recent training progress.'
          : 'Two Green sessions in a row suggest a load increase. Amber maintains your current progression plan; Red means hold weight or consider reducing volume. Strength timelines use recent 30-, 60-, and 90-day progress; bodyweight rate alerts follow the safety ranges shown on your dashboard.'}
      </p>

      {visibleRecommendations.length === 0 ? (
        <div className="recommendation-empty">
          Keep logging workouts. Your recommendations will update as your training history grows.
        </div>
      ) : (
        <div className="recommendation-list">
          {visibleRecommendations.map((recommendation) => (
            <article
              className={`recommendation-card recommendation-card--${recommendation.kind}`}
              key={recommendation.id}
            >
              <span className="recommendation-kind">{recommendationLabel(recommendation.kind)}</span>
              <h3>{recommendation.title}</h3>
              <p>{recommendation.message}</p>
              <Link
                className="transparency-why-link"
                to={`/coaching-transparency?recommendationId=${encodeURIComponent(recommendation.id)}`}
              >
                Why?
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
