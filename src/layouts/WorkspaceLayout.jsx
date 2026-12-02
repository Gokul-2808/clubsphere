
import { useState } from 'react'

import {
  NavLink,
  Outlet,
  Link,
  useLocation,
  useNavigate,
} from 'react-router'

import {
  LayoutDashboard,
  Compass,
  Users,
  CalendarDays,
  ClipboardList,
  Ticket,
  Bell,
  Settings,
  BarChart3,
  Megaphone,
  ShieldCheck,
  Building2,
  FileText,
  ClipboardCheck,
  Clock,
  UserRound,
  Menu,
  X,
  ChevronRight,
  Sparkles,
  LogOut,
  Search,
  Activity,
} from 'lucide-react'

import { useAuth } from '../context/useAuth'

// ==========================================
// WORKSPACE NAVIGATION CONFIGURATION
// ==========================================

const navigation = {
  student: {
    name: 'Student Portal',
    subtitle: 'Your campus experience',
    base: '/student',

    items: [
      ['Dashboard', 'dashboard', LayoutDashboard],
      ['Discover Clubs', 'discover-clubs', Compass],
      ['My Clubs', 'my-clubs', Users],
      ['Applications', 'applications', ClipboardList],
      ['Explore Events', 'events', CalendarDays],
      ['Event Calendar', 'calendar', CalendarDays],
      ['My Tickets', 'tickets', Ticket],
      ['Notifications', 'notifications', Bell],
      ['Activity History', 'activity-history', Activity],
      ['My Profile', 'profile', UserRound],
      ['Settings', 'settings', Settings],
    ],
  },

  club: {
    name: 'Club Workspace',
    subtitle: 'Manage your community',
    base: '/club',

    items: [
      ['Overview', 'dashboard', LayoutDashboard],
      ['Club Profile', 'profile', Building2],
      ['Members', 'members', Users],
      ['Membership Requests', 'applications', ClipboardList],
      ['Manage Events', 'events', CalendarDays],
      ['Registrations', 'registrations', Ticket],
      ['Attendance', 'attendance', ClipboardCheck],
      ['Announcements', 'announcements', Megaphone],
      ['Club Analytics', 'analytics', BarChart3],
      ['Reports', 'reports', FileText],
      ['Club Settings', 'settings', Settings],
    ],
  },

  admin: {
    name: 'Super Admin',
    subtitle: 'Platform control center',
    base: '/admin',

    items: [
      ['Overview', 'dashboard', LayoutDashboard],
      ['User Management', 'users', Users],
      ['Club Directory', 'clubs', Building2],
      ['Club Approvals', 'approvals', ShieldCheck],
      ['Event Moderation', 'events', CalendarDays],
      ['Platform Analytics', 'analytics', BarChart3],
      ['Reports', 'reports', FileText],
      ['Audit Logs', 'audit-logs', Clock],
      ['System Settings', 'settings', Settings],
    ],
  },
}

// ==========================================
// WORKSPACE LAYOUT COMPONENT
// ==========================================

export default function WorkspaceLayout({ role }) {
  const config = navigation[role] || navigation.student

  const [mobileOpen, setMobileOpen] = useState(false)
  const [logoutError, setLogoutError] = useState('')

  const location = useLocation()
  const navigate = useNavigate()

  const { signOut } = useAuth()

  // Find the current page for the breadcrumb.
  const currentItem =
    config.items.find(
      item => location.pathname === `${config.base}/${item[1]}`
    ) || config.items[0]

  // Close mobile navigation.
  function closeMobileMenu() {
    setMobileOpen(false)
  }

  // ==========================================
  // LOGOUT FUNCTION
  // ==========================================

  async function handleLogout() {
    setLogoutError('')

    try {
      const { error } = await signOut()

      if (error) {
        setLogoutError(error.message)
        return
      }

      closeMobileMenu()

      navigate('/login', { replace: true })
    } catch (error) {
      setLogoutError(
        error.message || 'Unable to log out. Please try again.'
      )
    }
  }

  return (
    <div className="workspace-shell">

      {/* MOBILE SIDEBAR BACKDROP */}

      {mobileOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          onClick={closeMobileMenu}
          aria-label="Close navigation"
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`workspace-sidebar ${
          mobileOpen ? 'sidebar-open' : ''
        }`}
      >

        {/* BRAND LOGO */}

        <Link
          to="/"
          className="workspace-brand"
          onClick={closeMobileMenu}
        >
          <span className="workspace-logo">
            C
          </span>

          <span>
            club<span>sphere</span>
          </span>
        </Link>

        {/* WORKSPACE LABEL */}

        <div className="workspace-label">
          WORKSPACE
        </div>

        {/* WORKSPACE ROLE CARD */}

        <div className="workspace-role-card">

          <div className="workspace-role-icon">
            {role === 'student' && <UserRound />}
            {role === 'club' && <Building2 />}
            {role === 'admin' && <ShieldCheck />}
          </div>

          <div>
            <strong>{config.name}</strong>
            <span>{config.subtitle}</span>
          </div>

        </div>

        {/* NAVIGATION MENU */}

        <nav className="workspace-nav">

          <span className="workspace-nav-caption">
            MENU
          </span>

          {config.items.map(([label, path, Icon]) => (
            <NavLink
              key={path}
              to={`${config.base}/${path}`}
              end
              onClick={closeMobileMenu}
              className={({ isActive }) =>
                `workspace-nav-link ${
                  isActive ? 'active' : ''
                }`
              }
            >
              <Icon size={18} />

              <span>{label}</span>

              {label === 'Notifications' && role === 'student' && (
                <span className="nav-count">
                  3
                </span>
              )}
            </NavLink>
          ))}

        </nav>

        {/* SIDEBAR BOTTOM */}

        <div className="sidebar-bottom">

          <div className="sidebar-help">

            <Sparkles size={18} />

            <strong>ClubSphere</strong>

            <p>
              Everything happening on your campus,
              in one place.
            </p>

          </div>

          {/* SWITCH WORKSPACE */}

          <Link
            to="/workspace"
            className="switch-workspace"
            onClick={closeMobileMenu}
          >
            <Building2 size={16} />
            Switch workspace
          </Link>

          {/* LOGOUT BUTTON */}

          <button
            type="button"
            className="switch-workspace logout-button"
            onClick={handleLogout}
            style={{
              width: '100%',
              cursor: 'pointer',
              font: 'inherit',
              textAlign: 'left',
              border: 'none',
            }}
          >
            <LogOut size={16} />
            Logout
          </button>

          {logoutError && (
            <p
              role="alert"
              style={{
                color: '#ef4444',
                fontSize: '12px',
                marginTop: '8px',
              }}
            >
              {logoutError}
            </p>
          )}

          {/* VERSION */}

          <div className="sidebar-version">
            CLUBSPHERE · DEMO ENVIRONMENT
          </div>

        </div>

      </aside>

      {/* MAIN WORKSPACE */}

      <div className="workspace-main">

        {/* TOPBAR */}

        <header className="workspace-topbar">

          {/* MOBILE MENU BUTTON */}

          <button
            type="button"
            className="workspace-mobile-toggle"
            onClick={() => setMobileOpen(previous => !previous)}
            aria-label="Toggle navigation"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X /> : <Menu />}
          </button>

          {/* BREADCRUMB */}

          <div className="workspace-breadcrumb">

            <span>{config.name}</span>

            <ChevronRight size={15} />

            <strong>{currentItem[0]}</strong>

          </div>

          {/* TOP ACTIONS */}

          <div className="workspace-top-actions">

            <button
              type="button"
              className="workspace-search-icon"
              aria-label="Search"
            >
              <Search size={18} />
            </button>

            <Link
              to="/workspace"
              className="workspace-preview"
            >
              Preview modes
            </Link>

            <div className="workspace-avatar">
              {role === 'student' && 'GS'}
              {role === 'club' && 'CA'}
              {role === 'admin' && 'SA'}
            </div>

          </div>

        </header>

        {/* PAGE CONTENT */}

        <main className="workspace-content">
          <Outlet />
        </main>

      </div>

    </div>
  )
}
