
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  motion,
  useMotionValue,
  useSpring,
} from 'motion/react'

import {
  ArrowRight,
  Sparkles,
  Users,
  CalendarDays,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react'

import { useAuth } from '../context/useAuth'
import { supabase } from '../lib/supabaseClient'
import AuroraBackground from './AuroraBackground'

const destinations = {
  student: '/student/dashboard',
  club: '/club/dashboard',
  club_admin: '/club/dashboard',
  admin: '/admin/dashboard',
  super_admin: '/admin/dashboard',
}

export default function Hero() {
  const navigate = useNavigate()
  const { signIn } = useAuth()
  const heroRef = useRef(null)

  // =====================================
  // PREMIUM CURSOR
  // =====================================

  const cursorX = useMotionValue(-500)
  const cursorY = useMotionValue(-500)

  const ringX = useSpring(cursorX, {
    stiffness: 180,
    damping: 22,
    mass: 0.35,
  })

  const ringY = useSpring(cursorY, {
    stiffness: 180,
    damping: 22,
    mass: 0.35,
  })

  const [cursorVisible, setCursorVisible] = useState(false)
  const [cursorPressed, setCursorPressed] = useState(false)

  const handleMouseMove = (event) => {
    if (event.pointerType !== 'mouse') return

    const bounds = heroRef.current?.getBoundingClientRect()
    if (!bounds) return

    cursorX.set(event.clientX - bounds.left)
    cursorY.set(event.clientY - bounds.top)

    setCursorVisible(true)
  }

  const handleMouseLeave = () => {
    setCursorVisible(false)
    setCursorPressed(false)
  }

  // =====================================
  // LOGIN STATE
  // =====================================

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // =====================================
  // SUPABASE LOGIN
  // =====================================

  const handleSubmit = async (event) => {
    event.preventDefault()

    setError('')
    setSuccess('')

    const cleanEmail = email.trim().toLowerCase()

    if (!cleanEmail || !password) {
      setError('Please enter your email and password.')
      return
    }

    try {
      setLoading(true)

      const { data, error: loginError } = await signIn({
        email: cleanEmail,
        password,
      })

      if (loginError) throw loginError

      const userId = data?.user?.id

      if (!userId) {
        throw new Error('Unable to retrieve your account details.')
      }

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, role')
        .eq('id', userId)
        .maybeSingle()

      if (profileError) throw profileError

      if (!profile?.role || !destinations[profile.role]) {
        await supabase.auth.signOut()

        throw new Error(
          'Your account role is not configured. Please contact the administrator.'
        )
      }

      setSuccess('Login successful! Redirecting...')

      navigate(destinations[profile.role], {
        replace: true,
      })
    } catch (err) {
      setError(
        err?.message || 'Unable to sign in. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <section
      ref={heroRef}
      className="hero-section"
      id="home"
      onPointerMove={handleMouseMove}
      onPointerLeave={handleMouseLeave}
      onPointerDown={(event) => {
        if (event.pointerType === 'mouse') {
          setCursorPressed(true)
        }
      }}
      onPointerUp={() => setCursorPressed(false)}
      onPointerCancel={() => setCursorPressed(false)}
    >

      {/* =================================
          LIVE ROTATING AURORA BACKGROUND
      ================================= */}

      <AuroraBackground />

      {/* =================================
          PREMIUM INTERACTIVE CURSOR
      ================================= */}

      <div
        className={`premium-cursor ${
          cursorVisible ? 'is-visible' : ''
        }`}
      >
        {/* Ambient glow */}
        <motion.div
          className="cursor-aura"
          style={{
            left: cursorX,
            top: cursorY,
          }}
          animate={{
            scale: cursorPressed ? 0.8 : 1,
            opacity: cursorPressed ? 0.8 : 1,
          }}
          transition={{ duration: 0.2 }}
        />

        {/* Smooth trailing ring */}
        <motion.div
          className="cursor-ring"
          style={{
            left: ringX,
            top: ringY,
          }}
          animate={{
            scale: cursorPressed ? 0.78 : 1,
          }}
          transition={{ duration: 0.18 }}
        >
          <div className="cursor-ring-inner" />
        </motion.div>

        {/* Glowing cursor core */}
        <motion.div
          className="cursor-core"
          style={{
            left: cursorX,
            top: cursorY,
          }}
          animate={{
            scale: cursorPressed ? 0.65 : 1,
          }}
          transition={{ duration: 0.12 }}
        />
      </div>

      {/* =================================
          HERO CONTENT
      ================================= */}

      <div className="hero-container">

        {/* LEFT CONTENT */}
        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.8,
            ease: 'easeOut',
          }}
        >

          <motion.div
            className="hero-eyebrow"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Sparkles size={15} />
            <span>YOUR CAMPUS. YOUR COMMUNITY.</span>
          </motion.div>

          <h1 className="hero-title">
            Find your people.
            <br />
            <span>Make your mark.</span>
          </h1>

          <p className="hero-description">
            Discover student communities, explore exciting events,
            connect with like-minded people, and make every campus
            moment count.
          </p>

          <div className="hero-buttons">
            <a href="#clubs" className="btn btn-primary">
              Explore communities
              <ArrowRight size={18} />
            </a>

            <a href="#about" className="btn btn-secondary">
              Discover ClubSphere
            </a>
          </div>

          <div className="hero-social-proof">
            <div className="hero-social-icon">
              <Users size={19} />
            </div>

            <div>
              <strong>
                One campus. Endless possibilities.
              </strong>
              <p>
                Connect. Participate. Grow together.
              </p>
            </div>
          </div>

          <div className="hero-highlights">
            <div className="hero-highlight">
              <Users size={18} />
              <span>Student Communities</span>
            </div>

            <div className="hero-highlight">
              <CalendarDays size={18} />
              <span>Campus Events</span>
            </div>
          </div>
        </motion.div>

        {/* =================================
            LOGIN CARD
        ================================= */}

        <motion.div
          className="hero-login-wrapper"
          initial={{ opacity: 0, x: 45, scale: 0.96 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{
            duration: 0.9,
            delay: 0.2,
            ease: 'easeOut',
          }}
        >

          <motion.div
            className="hero-login-card"
            whileHover={{
              y: -5,
              transition: { duration: 0.3 },
            }}
          >

            <div className="hero-login-top">
              <div className="hero-login-logo">
                <Sparkles size={22} />
              </div>

              <span className="hero-login-tag">
                CAMPUS CONNECT
              </span>
            </div>

            <h2>Welcome back!</h2>

            <p className="hero-login-subtitle">
              Sign in to continue your ClubSphere journey.
            </p>

            {error && (
              <motion.div
                className="hero-form-message error"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <AlertCircle size={17} />
                <span>{error}</span>
              </motion.div>
            )}

            {success && (
              <motion.div
                className="hero-form-message success"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <CheckCircle2 size={17} />
                <span>{success}</span>
              </motion.div>
            )}

            <form
              className="hero-login-form"
              onSubmit={handleSubmit}
            >

              <label htmlFor="hero-email">
                Email address
              </label>

              <div className="hero-input-wrapper">
                <Mail size={18} />

                <input
                  id="hero-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  autoComplete="email"
                  required
                />
              </div>

              <label htmlFor="hero-password">
                Password
              </label>

              <div className="hero-input-wrapper">
                <Lock size={18} />

                <input
                  id="hero-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="hero-password-toggle"
                  onClick={() =>
                    setShowPassword((current) => !current)
                  }
                  aria-label={
                    showPassword
                      ? 'Hide password'
                      : 'Show password'
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              <button
                type="submit"
                className="hero-login-submit"
                disabled={loading}
              >
                {loading ? (
                  <span>Signing in...</span>
                ) : (
                  <>
                    <span>Sign in to ClubSphere</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            <div className="hero-login-divider">
              <span />
              <p>NEW TO CLUBSPHERE?</p>
              <span />
            </div>

            <Link
              to="/register"
              className="hero-register-link"
            >
              Create your account
              <ArrowRight size={16} />
            </Link>

            <div className="hero-secure-note">
              <ShieldCheck size={16} />
              <span>
                Secure authentication powered by Supabase
              </span>
            </div>

          </motion.div>

          {/* FLOATING COMMUNITY CARD */}
          <motion.div
            className="hero-floating-note hero-note-one"
            animate={{ y: [0, -9, 0] }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <div className="hero-note-icon">
              <Users size={18} />
            </div>

            <div>
              <strong>Find your community</strong>
              <span>Discover your interests</span>
            </div>
          </motion.div>

          {/* FLOATING EVENT CARD */}
          <motion.div
            className="hero-floating-note hero-note-two"
            animate={{ y: [0, 9, 0] }}
            transition={{
              duration: 4.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <div className="hero-note-icon">
              <CalendarDays size={18} />
            </div>

            <div>
              <strong>Never miss an event</strong>
              <span>Be part of campus life</span>
            </div>
          </motion.div>

        </motion.div>
      </div>

      {/* =================================
          SCROLL INDICATOR
      ================================= */}

      <motion.a
        href="#clubs"
        className="hero-scroll-indicator"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
      >
        <span>SCROLL TO EXPLORE</span>

        <motion.div
          animate={{ y: [0, 7, 0] }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <ArrowRight size={16} />
        </motion.div>
      </motion.a>

    </section>
  )
}
