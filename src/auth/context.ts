import { createContext } from 'react'
import type { AuthError, Session, User } from '@supabase/supabase-js'

export type AuthContextValue = {
  user: User | null
  session: Session | null
  email: string | null
  isLoading: boolean
  initializationError: string | null
  signInWithPassword: (email: string, password: string) => Promise<{
    user: User | null
    session: Session | null
    error: AuthError | null
  }>
  signUpWithPassword: (email: string, password: string) => Promise<{
    user: User | null
    session: Session | null
    error: AuthError | null
  }>
  sendMagicLink: (email: string) => Promise<AuthError | null>
  sendPasswordResetEmail: (email: string) => Promise<AuthError | null>
  updatePassword: (password: string) => Promise<AuthError | null>
  retrySessionInitialization: () => Promise<void>
  isPasswordRecovery: boolean
  signInWithGoogle: () => Promise<AuthError | null>
  signOut: () => Promise<AuthError | null>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
