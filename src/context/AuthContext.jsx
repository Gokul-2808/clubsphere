
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { AuthContext } from './AuthContextStore'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [profileUserId, setProfileUserId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [profileLoading, setProfileLoading] = useState(false)

  useEffect(() => {
    let mounted = true

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return

      setSession(nextSession)
      setLoading(false)
    })

    async function restoreSession() {
      const { data, error } = await supabase.auth.getSession()

      if (!mounted) return

      if (error) {
        console.error('Session restoration error:', error.message)
      }

      setSession(data?.session ?? null)
      setLoading(false)
    }

    restoreSession()

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    let active = true

    async function loadProfile() {
      const userId = session?.user?.id

      if (!userId) {
        setProfile(null)
        setProfileUserId(null)
        setProfileLoading(false)
        return
      }

      setProfile(null)
      setProfileUserId(null)
      setProfileLoading(true)

      const { data, error } = await supabase
        .from('profiles')
        .select(`
          id,
          full_name,
          email,
          role,
          department,
          academic_year,
          phone,
          avatar_url
        `)
        .eq('id', userId)
        .maybeSingle()

      if (!active) return

      if (error) {
        console.error('Profile loading error:', error.message)
        setProfile(null)
      } else {
        setProfile(data)
      }

      // Marks this user's profile request as completed,
      // even if no profile was found or an error occurred.
      setProfileUserId(userId)
      setProfileLoading(false)
    }

    loadProfile()

    return () => {
      active = false
    }
  }, [session?.user?.id])

  async function signUp({ fullName, email, password }) {
    return await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
        },
      },
    })
  }

  async function signIn({ email, password }) {
    return await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
  }

  async function signOut() {
    return await supabase.auth.signOut()
  }

  const value = {
    session,
    user: session?.user ?? null,
    profile,
    profileUserId,
    role: profile?.role ?? null,
    loading,
    profileLoading,
    isAuthenticated: Boolean(session?.user),
    signUp,
    signIn,
    signOut,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
