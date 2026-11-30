import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BrandMark } from './BrandMark'

type FlowLayoutProps = {
  children: ReactNode
  title: string
  description: string
  eyebrow?: string
  wide?: boolean
}

export function FlowLayout({
  children,
  title,
  description,
  eyebrow = 'STRENGTH COACH',
  wide = false,
}: FlowLayoutProps) {
  return (
    <main className="flow-page">
      <header className="flow-header">
        <BrandMark />
        <Link className="flow-back-link" to="/">Back to home</Link>
      </header>
      <section
        className={`flow-card${wide ? ' flow-card--wide' : ''}`}
        aria-labelledby="flow-title"
      >
        <p className="flow-eyebrow">{eyebrow}</p>
        <h1 id="flow-title">{title}</h1>
        <p className="flow-description">{description}</p>
        {children}
      </section>
      <footer className="flow-footer">
        <span>© {new Date().getFullYear()} Strength Coach</span>
        <span>Train with intention.</span>
      </footer>
    </main>
  )
}
