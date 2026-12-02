
import { useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowUpRight,
  Menu,
  X,
  Sun,
  Moon,
  LogIn
} from 'lucide-react'
import { useClubTheme } from '../context/ThemeContext'

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { theme, toggleTheme } = useClubTheme()

  const closeMenu = () => setMenuOpen(false)

  return (
    <motion.header
      className="site-header"
      initial={{ y: -75, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.65, ease: 'easeOut' }}
    >
      <div className="nav-container">
        <a href="#home" className="brand" onClick={closeMenu}>
          <span className="brand-mark">
            <span />
            <span />
            <span />
          </span>
          <span className="brand-name">
            club<span>sphere</span>
          </span>
        </a>

        <nav
          id="primary-navigation"
          className={`desktop-nav ${menuOpen ? 'nav-open' : ''}`}
          aria-label="Main navigation"
        >
          <a href="#home" onClick={closeMenu}>Home</a>
          <a href="#clubs" onClick={closeMenu}>Explore Clubs</a>
          <a href="#why-clubsphere" onClick={closeMenu}>About</a>
          <a href="#join" onClick={closeMenu}>Community</a>

          <Link
            to="/login"
            className="mobile-platform-link"
            onClick={closeMenu}
          >
            Sign in <ArrowUpRight size={16} />
          </Link>

          <Link
            to="/register"
            className="mobile-platform-link"
            onClick={closeMenu}
          >
            Create account <ArrowUpRight size={16} />
          </Link>
        </nav>

        <div className="nav-actions">
          <motion.button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            whileTap={{ scale: 0.88, rotate: 12 }}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={{ opacity: 0, rotate: -75, scale: 0.5 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 75, scale: 0.5 }}
                transition={{ duration: 0.25 }}
              >
                {theme === 'dark'
                  ? <Sun size={19} />
                  : <Moon size={19} />}
              </motion.span>
            </AnimatePresence>
          </motion.button>

          <Link to="/login" className="nav-cta">
            <LogIn size={16} />
            Sign in
            <ArrowUpRight size={15} />
          </Link>

          <Link to="/register" className="nav-register">
            Get started
          </Link>

          <button
            type="button"
            className="menu-toggle"
            onClick={() => setMenuOpen(previous => !previous)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>
    </motion.header>
  )
}
