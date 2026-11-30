import { Link } from 'react-router-dom'
import { BrandMark } from '../components/BrandMark'
import { HeroVisual } from '../components/HeroVisual'
import { LandingHeader } from '../components/LandingHeader'

const coachingPillars = ['Personalized training', 'Progress that lasts', 'Built around you']

export function LandingPage() {
  return (
    <main className="landing-page">
      <LandingHeader />

      <section id="coaching" className="hero-section" aria-labelledby="hero-title">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            <span>YOUR STRONGER STARTS HERE</span>
          </div>
          <h1 id="hero-title">
            EVERY REP
            <br />
            <span>ON THE</span> <em>RECORD.</em>
          </h1>
          <p className="hero-description">
            Strength Coach brings expert guidance and a plan made for you, so every
            rep moves you closer to the strongest version of yourself.
          </p>
          <div className="hero-actions">
            <Link className="button button--primary" to="/signup">
              Start your journey <span aria-hidden="true">↗</span>
            </Link>
            <a className="button button--secondary" href="#approach">Explore coaching</a>
          </div>
          <div className="member-proof">
            <div className="member-avatars" aria-hidden="true">
              <span>J</span>
              <span>M</span>
              <span>A</span>
              <span className="avatar-count">+2k</span>
            </div>
            <p><strong>Join 2,000+</strong> athletes building real strength</p>
          </div>
        </div>

        <HeroVisual />
      </section>

      <section id="approach" className="principles" aria-label="Our coaching approach">
        <div className="principles-brand">
          <BrandMark compact />
          <span>STRONGER, TOGETHER</span>
        </div>
        <div className="principle-list">
          {coachingPillars.map((pillar, index) => (
            <div className="principle-item" key={pillar}>
              <span className="principle-number">0{index + 1}</span>
              <span>{pillar}</span>
            </div>
          ))}
        </div>
      </section>

      <footer className="site-footer">
        <span>© {new Date().getFullYear()} Strength Coach</span>
        <span>Show up. Get stronger.</span>
      </footer>
    </main>
  )
}
