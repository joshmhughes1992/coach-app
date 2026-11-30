import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { BrandMark } from './BrandMark'

export function MemberHeader() {
  const navigate = useNavigate()
  const { email, signOut } = useAuth()
  const [logoutError, setLogoutError] = useState('')

  async function handleSignOut() {
    setLogoutError('')
    try {
      const error = await signOut()
      if (error) {
        setLogoutError(error.message)
        return
      }
      navigate('/', { replace: true })
    } catch (caughtError) {
      setLogoutError(caughtError instanceof Error ? caughtError.message : 'Unable to log out.')
    }
  }

  return (
    <header className="dashboard-header">
      <BrandMark />
      <nav className="member-nav" aria-label="Member navigation">
        <NavLink to="/dashboard">Dashboard</NavLink>
        <NavLink to="/workouts">Workouts</NavLink>
        <NavLink to="/settings/privacy">Settings</NavLink>
      </nav>
      <div className="dashboard-user">
        <span>{email}</span>
        <button className="outline-action" type="button" onClick={handleSignOut}>Log out</button>
      </div>
      {logoutError && <p className="flow-error" role="alert">{logoutError}</p>}
    </header>
  )
}
