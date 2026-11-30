import { Link } from 'react-router-dom'

type BrandMarkProps = {
  compact?: boolean
}

export function BrandMark({ compact = false }: BrandMarkProps) {
  return (
    <Link className={`brand-mark${compact ? ' brand-mark--compact' : ''}`} to="/" aria-label="Strength Coach home">
      <span className="brand-icon" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none">
          <path d="M5 12v8M9 9v14M23 9v14M27 12v8M9 16h14M3 13v6M29 13v6" />
        </svg>
      </span>
      {!compact && (
        <span className="brand-name">
          Strength<span>Coach</span>
        </span>
      )}
    </Link>
  )
}
