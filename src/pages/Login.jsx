
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  ShieldCheck,
  GraduationCap,
  CheckCircle2,
} from 'lucide-react'

import { useAuth } from '../context/useAuth'
import { supabase } from '../lib/supabaseClient'

export default function Login() {
  const navigate = useNavigate()
  const { signIn } = useAuth()

  const [form, setForm] = useState({
    email: '',
    password: '',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))

    setError('')
    setSuccess('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setError('')
    setSuccess('')

    const email = form.email.trim().toLowerCase()

    if (!email || !form.password) {
      setError('Please enter your email and password.')
      return
    }

    setLoading(true)

    try {
      // Authenticate with Supabase.
      const { data, error: loginError } = await signIn({
        email,
        password: form.password,
      })

      if (loginError) {
        throw loginError
      }

      const userId = data?.user?.id

      if (!userId) {
        throw new Error('Login succeeded, but no user session was returned.')
      }

      // Read the role from the user's database profile.
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, role')
        .eq('id', userId)
        .maybeSingle()

      if (profileError) {
        throw profileError
      }

      if (!profile?.role) {
        await supabase.auth.signOut()
        throw new Error(
          'Your account profile was not found. Please contact the administrator.'
        )
      }

      // Redirect using the database role, never a form selection.
      const role = String(profile.role).toLowerCase()

      const destinations = {
        student: '/student/dashboard',
        club: '/club/dashboard',
        club_admin: '/club/dashboard',
        admin: '/admin/dashboard',
        super_admin: '/admin/dashboard',
      }

      const destination = destinations[role]

      if (!destination) {
        await supabase.auth.signOut()
        throw new Error(
          'Your account has an unrecognised role. Please contact the administrator.'
        )
      }

      setSuccess('Login successful. Redirecting...')

      navigate(destination, { replace: true })
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="cs-auth-page">

      {/* LEFT VISUAL SECTION */}

      <section className="cs-auth-visual">
        <Link to="/" className="cs-auth-brand">
          <span className="cs-auth-brand-icon">C</span>
          <span>
            club<span>sphere</span>
          </span>
        </Link>

        <div className="cs-auth-visual-content">
          <span className="cs-auth-eyebrow">
            YOUR CAMPUS. YOUR COMMUNITY.
          </span>

          <h1>
            Welcome back.
            <span>Your community awaits.</span>
          </h1>

          <p>
            Continue discovering campus communities, participating
            in events and building meaningful connections.
          </p>

          <div className="cs-auth-benefits">
            <div>
              <CheckCircle2 size={19} />
              Stay connected with your clubs
            </div>

            <div>
              <CheckCircle2 size={19} />
              Never miss campus events
            </div>

            <div>
              <CheckCircle2 size={19} />
              Continue your campus journey
            </div>
          </div>
        </div>

        <p className="cs-auth-footer-note">
          YOUR CAMPUS STORY CONTINUES HERE.
        </p>
      </section>

      {/* LOGIN FORM SECTION */}

      <section className="cs-auth-form-section">
        <div className="cs-auth-form-wrapper">

          <div className="cs-auth-mobile-brand">
            <Link to="/" className="cs-auth-brand">
              <span className="cs-auth-brand-icon">C</span>
              <span>
                club<span>sphere</span>
              </span>
            </Link>
          </div>

          <div className="cs-auth-heading">
            <span className="cs-auth-icon">
              <GraduationCap size={25} />
            </span>

            <span className="cs-auth-label">
              WELCOME BACK
            </span>

            <h2>Sign in to ClubSphere</h2>

            <p>
              Enter your account details to access your workspace.
            </p>
          </div>

          {error && (
            <div
              className="cs-auth-message cs-auth-error"
              role="alert"
            >
              <AlertCircle size={19} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div
              className="cs-auth-message cs-auth-success"
              role="status"
            >
              <CheckCircle2 size={19} />
              <span>{success}</span>
            </div>
          )}

          <form
            className="cs-auth-form"
            onSubmit={handleSubmit}
          >
            {/* EMAIL */}

            <div className="cs-auth-field">
              <label htmlFor="login-email">
                Email address
              </label>

              <div className="cs-auth-input-wrap">
                <Mail size={19} />

                <input
                  id="login-email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/* PASSWORD */}

            <div className="cs-auth-field">
              <label htmlFor="login-password">
                Password
              </label>

              <div className="cs-auth-input-wrap">
                <Lock size={19} />

                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="cs-auth-eye"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={
                    showPassword ? 'Hide password' : 'Show password'
                  }
                >
                  {showPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* SUBMIT */}

            <button
              type="submit"
              className="cs-auth-submit"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign in'}

              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <div className="cs-auth-security">
            <ShieldCheck size={17} />
            Secure authentication powered by Supabase.
          </div>

          <p className="cs-auth-switch">
            Don't have an account?
            {' '}
            <Link to="/register">Create an account</Link>
          </p>

          <p className="cs-auth-terms">
            Your workspace access is determined by your assigned
            account role.
          </p>

        </div>
      </section>
    </main>
  )
}
