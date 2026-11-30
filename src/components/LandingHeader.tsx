import { BrandMark } from './BrandMark'
import { Link } from 'react-router-dom'

export function LandingHeader() {
  return (
    <header className="site-header">
      <BrandMark />
      <nav className="main-nav" aria-label="Main navigation">
        <a href="#approach">Our approach</a>
        <a href="#coaching">Coaching</a>
      </nav>
      <div className="header-actions">
        <Link className="button button--login" to="/login">Log in</Link>
        <Link className="button button--primary" to="/signup">
          Sign up <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </header>
  )
}
