import type { ReactNode } from 'react'

type ButtonProps = {
  children: ReactNode
  variant: 'primary' | 'secondary' | 'login'
}

export function Button({ children, variant }: ButtonProps) {
  return (
    <button className={`button button--${variant}`} type="button">
      {children}
    </button>
  )
}
