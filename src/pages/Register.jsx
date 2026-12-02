
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  UserRound,
  Mail,
  Lock,
  Eye,
  EyeOff,
  GraduationCap,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react'

import { useAuth } from '../context/useAuth'

export default function Register() {
  const navigate = useNavigate()
  const { signUp } = useAuth()

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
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

    const fullName = form.fullName.trim()
    const email = form.email.trim().toLowerCase()

    if (fullName.length < 2) {
      setError('Please enter your full name.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.')
      return
    }

    if (form.password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    if (!/[A-Z]/.test(form.password) ||
        !/[a-z]/.test(form.password) ||
        !/[0-9]/.test(form.password)) {
      setError('Password must include uppercase, lowercase and a number.')
      return
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const { data, error: signUpError } = await signUp({
        fullName,
        email,
        password: form.password,
      })

      if (signUpError) {
        throw signUpError
      }

      if (data?.session) {
        navigate('/student', { replace: true })
      } else {
        setSuccess(
          'Your account has been created. Please check your email to confirm your account before logging in.'
        )

        setForm({
          fullName: '',
          email: '',
          password: '',
          confirmPassword: '',
        })
      }
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="cs-auth-page">
      <section className="cs-auth-visual">
        <Link to="/" className="cs-auth-brand">
          <span className="cs-auth-brand-icon">C</span>
          <span>club<span>sphere</span></span>
        </Link>

        <div className="cs-auth-visual-content">
          <span className="cs-auth-eyebrow">
            YOUR CAMPUS. YOUR COMMUNITY.
          </span>

          <h1>
            Find your people.
            <span>Make your mark.</span>
          </h1>

          <p>
            Join campus communities, discover exciting events
            and make your college journey unforgettable.
          </p>

          <div className="cs-auth-benefits">
            <div>
              <CheckCircle2 size={19} />
              Discover student communities
            </div>
            <div>
              <CheckCircle2 size={19} />
              Participate in campus events
            </div>
            <div>
              <CheckCircle2 size={19} />
              Build meaningful connections
            </div>
          </div>
        </div>

        <p className="cs-auth-footer-note">
          YOUR CAMPUS STORY STARTS HERE.
        </p>
      </section>

      <section className="cs-auth-form-section">
        <div className="cs-auth-form-wrapper">
          <div className="cs-auth-mobile-brand">
            <Link to="/" className="cs-auth-brand">
              <span className="cs-auth-brand-icon">C</span>
              <span>club<span>sphere</span></span>
            </Link>
          </div>

          <div className="cs-auth-heading">
            <span className="cs-auth-icon">
              <GraduationCap size={25} />
            </span>

            <span className="cs-auth-label">GET STARTED</span>

            <h2>Create your account</h2>

            <p>
              Join ClubSphere and explore your campus community.
            </p>
          </div>

          {error && (
            <div className="cs-auth-message cs-auth-error" role="alert">
              <AlertCircle size={19} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="cs-auth-message cs-auth-success" role="status">
              <CheckCircle2 size={19} />
              <span>{success}</span>
            </div>
          )}

          <form className="cs-auth-form" onSubmit={handleSubmit}>
            <div className="cs-auth-field">
              <label htmlFor="register-name">Full name</label>

              <div className="cs-auth-input-wrap">
                <UserRound size={19} />

                <input
                  id="register-name"
                  name="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  value={form.fullName}
                  onChange={handleChange}
                  autoComplete="name"
                  required
                />
              </div>
            </div>

            <div className="cs-auth-field">
              <label htmlFor="register-email">College email</label>

              <div className="cs-auth-input-wrap">
                <Mail size={19} />

                <input
                  id="register-email"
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

            <div className="cs-auth-field">
              <label htmlFor="register-password">Password</label>

              <div className="cs-auth-input-wrap">
                <Lock size={19} />

                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a strong password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="cs-auth-eye"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>

              <small>At least 8 characters, including uppercase, lowercase and a number.</small>
            </div>

            <div className="cs-auth-field">
              <label htmlFor="register-confirm-password">
                Confirm password
              </label>

              <div className="cs-auth-input-wrap">
                <Lock size={19} />

                <input
                  id="register-confirm-password"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Re-enter your password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="cs-auth-eye"
                  onClick={() => setShowConfirmPassword((value) => !value)}
                  aria-label={
                    showConfirmPassword ? 'Hide password' : 'Show password'
                  }
                >
                  {showConfirmPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="cs-auth-submit"
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create account'}
              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <div className="cs-auth-security">
            <ShieldCheck size={17} />
            Your account is securely managed by Supabase.
          </div>

          <p className="cs-auth-switch">
            Already have an account?
            {' '}
            <Link to="/login">Sign in</Link>
          </p>

          <p className="cs-auth-terms">
            By creating an account, you agree to use ClubSphere
            responsibly and follow your institution's guidelines.
          </p>
        </div>
      </section>
    </main>
  )
}
