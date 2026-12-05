import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { AuthContext } from './context'
import { supabase } from '../lib/supabase'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [initializationError, setInitializationError] = useState<string | null>(null)
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false)
  const retrySessionInitializationPending = useRef(false)

  useEffect(() => {
    let active = true
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession)
      setInitializationError(null)
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(Boolean(nextSession))
      } else if (
        event === 'SIGNED_OUT' ||
        event === 'SIGNED_IN' ||
        event === 'USER_UPDATED'
      ) {
        setIsPasswordRecovery(false)
      }
      setIsLoading(false)
    })

    void supabase.auth.getSession()
      .then(({ data, error }) => {
        if (!active) return
        if (error) {
          setInitializationError(error.message)
          return
        }
        setSession(data.session)
      })
      .catch((caughtError: unknown) => {
        if (!active) return
        setInitializationError(
          caughtError instanceof Error ? caughtError.message : 'Unable to restore your Supabase session.',
        )
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const value = useMemo(() => ({
    user: session?.user ?? null,
    session,
    email: session?.user.email ?? null,
    isLoading,
    initializationError,
    async signInWithPassword(email: string, password: string) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      })
      return { user: data.user, session: data.session, error }
    },
    async signUpWithPassword(email: string, password: string) {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      })
      return { user: data.user, session: data.session, error }
    },
    async sendMagicLink(email: string) {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim().toLowerCase(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          shouldCreateUser: false,
        },
      })
      return error
    },
    async sendPasswordResetEmail(email: string) {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim().toLowerCase(),
        { redirectTo: `${window.location.origin}/auth/callback` },
      )
      return error
    },
    async updatePassword(password: string) {
      const { error } = await supabase.auth.updateUser({ password })
      if (!error) setIsPasswordRecovery(false)
      return error
    },
    async retrySessionInitialization() {
      if (retrySessionInitializationPending.current) return
      retrySessionInitializationPending.current = true
      setIsLoading(true)
      setInitializationError(null)
      try {
        const { data, error } = await supabase.auth.getSession()
        if (error) {
          setInitializationError(error.message)
          return
        }
        setSession(data.session)
      } catch (caughtError: unknown) {
        setInitializationError(
          caughtError instanceof Error
            ? caughtError.message
            : 'Unable to restore your Supabase session.',
        )
      } finally {
        retrySessionInitializationPending.current = false
        setIsLoading(false)
      }
    },
    isPasswordRecovery,
    async signInWithGoogle() {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      })
      return error
    },
    async signOut() {
      const { error } = await supabase.auth.signOut()
      setIsPasswordRecovery(false)
      return error
    },
  }), [initializationError, isLoading, isPasswordRecovery, session])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
