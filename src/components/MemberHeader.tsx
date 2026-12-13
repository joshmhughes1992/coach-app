import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { BrandMark } from './BrandMark'

export function MemberHeader() {
  const navigate = useNavigate()
  const { email, signOut } = useAuth()
  const [logoutError, setLogoutError] = useState('')
  const [isSigningOut, setIsSigningOut] = useState(false)

  async function handleSignOut() {
    if (isSigningOut) return
    setLogoutError('')
    setIsSigningOut(true)
    try {
      const error = await signOut()
      if (error) {
        setLogoutError('We could not sign you out. Please try again.')
        return
      }
      navigate('/', { replace: true })
    } catch {
      setLogoutError('We could not sign you out. Please try again.')
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <header className="dashboard-header">
      <BrandMark />
      <nav className="member-nav" aria-label="Member navigation">
        <NavLink to="/dashboard">Dashboard</NavLink>
        <NavLink to="/workouts">Workouts</NavLink>
        <NavLink to="/historical-performance">History</NavLink>
        <NavLink to="/profile">Profile</NavLink>
        <NavLink to="/settings/privacy">Settings</NavLink>
      </nav>
      <div className="dashboard-user">
        <span>{email}</span>
        <button
          className="outline-action"
          type="button"
          disabled={isSigningOut}
          onClick={handleSignOut}
        >
          {isSigningOut ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
      {logoutError && <p className="flow-error" role="alert">{logoutError}</p>}
    </header>
  )
}
