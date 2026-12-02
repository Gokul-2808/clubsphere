
import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../context/useAuth'

export default function ProtectedRoute({ allowedRoles = [] }) {
  const {
    user,
    role,
    loading,
    profileLoading,
    profileUserId,
    isAuthenticated,
  } = useAuth()

  // Wait until Supabase restores the login session.
  if (loading) {
    return <div className="cs-route-loading">Checking your session...</div>
  }

  // User must log in first.
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // Wait until this user's profile and role have loaded.
  if (profileLoading || profileUserId !== user?.id) {
    return <div className="cs-route-loading">Loading your workspace...</div>
  }

  // A missing or invalid profile should not grant access.
  if (!role) {
    return <Navigate to="/login" replace />
  }

  // Check whether the database role is allowed.
  if (!allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />
  }

  return <Outlet />
}
