
import './App.css'
import { Navigate, Route, Routes } from 'react-router'

// Authentication and route protection
import ProtectedRoute from './components/ProtectedRoute'

// Public pages
import Home from './pages/Home'
import WorkspaceChooser from './pages/WorkspaceChooser'
import Register from './pages/Register'
import Login from './pages/Login'
import Unauthorized from './pages/Unauthorized'

// Workspace layout and dashboard
import WorkspaceLayout from './layouts/WorkspaceLayout'
import WorkspaceOverview from './pages/WorkspaceOverview'

// Student pages
import StudentDiscoverClubs from './pages/StudentDiscoverClubs'
import StudentMyClubs from './pages/StudentMyClubs'
import StudentApplications from './pages/StudentApplications'
import StudentEvents from './pages/StudentEvents'
import StudentCalendar from './pages/StudentCalendar'
import StudentTickets from './pages/StudentTickets'
import StudentNotifications from './pages/StudentNotifications'
import StudentActivityHistory from './pages/StudentActivityHistory'
import StudentProfile from './pages/StudentProfile'
import StudentSettings from './pages/StudentSettings'

// Club Admin pages
import ClubProfile from './pages/ClubProfile'
import ClubSettings from './pages/ClubSettings'
import ClubMemberships from './pages/ClubMemberships'
import ClubMembers from './pages/ClubMembers'
import ClubEvents from './pages/ClubEvents'
import ClubRegistrations from './pages/ClubRegistrations'
import ClubAttendance from './pages/ClubAttendance'
import ClubAnnouncements from './pages/ClubAnnouncements'
import ClubAnalytics from './pages/ClubAnalytics'
import ClubReports from './pages/ClubReports'

// Super Admin pages
import AdminUsers from './pages/AdminUsers'
import AdminClubs from './pages/AdminClubs'
import AdminApprovals from './pages/AdminApprovals'
import AdminEventModeration from './pages/AdminEventModeration'
import AdminAnalytics from './pages/AdminAnalytics'
import AdminReports from './pages/AdminReports'
import AdminAuditLogs from './pages/AdminAuditLogs'
import AdminSettings from './pages/AdminSettings'

function App() {
  return (
    <Routes>

      {/* ================= PUBLIC ROUTES ================= */}

      <Route path="/" element={<Home />} />

      <Route
        path="/workspace"
        element={<WorkspaceChooser />}
      />

      <Route
        path="/register"
        element={<Register />}
      />

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/unauthorized"
        element={<Unauthorized />}
      />


      {/* ================= STUDENT WORKSPACE ================= */}

      <Route
        element={
          <ProtectedRoute allowedRoles={['student']} />
        }
      >
        <Route
          path="/student"
          element={<WorkspaceLayout role="student" />}
        >
          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

          <Route
            path="dashboard"
            element={<WorkspaceOverview role="student" />}
          />

          <Route
            path="discover-clubs"
            element={<StudentDiscoverClubs />}
          />

          <Route
            path="my-clubs"
            element={<StudentMyClubs />}
          />

          <Route
            path="applications"
            element={<StudentApplications />}
          />

          <Route
            path="events"
            element={<StudentEvents />}
          />

          <Route
            path="calendar"
            element={<StudentCalendar />}
          />

          <Route
            path="tickets"
            element={<StudentTickets />}
          />

          <Route
            path="notifications"
            element={<StudentNotifications />}
          />

          <Route
            path="activity-history"
            element={<StudentActivityHistory />}
          />

          <Route
            path="profile"
            element={<StudentProfile />}
          />

          <Route
            path="settings"
            element={<StudentSettings />}
          />
        </Route>
      </Route>


      {/* ================= CLUB ADMIN WORKSPACE ================= */}

      <Route
        element={
          <ProtectedRoute allowedRoles={['club_admin']} />
        }
      >
        <Route
          path="/club"
          element={<WorkspaceLayout role="club" />}
        >
          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

          <Route
            path="dashboard"
            element={<WorkspaceOverview role="club" />}
          />

          <Route
            path="profile"
            element={<ClubProfile />}
          />

          <Route
            path="settings"
            element={<ClubSettings />}
          />

          <Route
            path="applications"
            element={<ClubMemberships />}
          />

          <Route
            path="members"
            element={<ClubMembers />}
          />

          <Route
            path="events"
            element={<ClubEvents />}
          />

          <Route
            path="registrations"
            element={<ClubRegistrations />}
          />

          <Route
            path="attendance"
            element={<ClubAttendance />}
          />

          <Route
            path="announcements"
            element={<ClubAnnouncements />}
          />

          <Route
            path="analytics"
            element={<ClubAnalytics />}
          />

          <Route
            path="reports"
            element={<ClubReports />}
          />
        </Route>
      </Route>


      {/* ================= SUPER ADMIN WORKSPACE ================= */}

      <Route
        element={
          <ProtectedRoute allowedRoles={['super_admin']} />
        }
      >
        <Route
          path="/admin"
          element={<WorkspaceLayout role="admin" />}
        >
          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

          <Route
            path="dashboard"
            element={<WorkspaceOverview role="admin" />}
          />

          <Route
            path="users"
            element={<AdminUsers />}
          />

          <Route
            path="clubs"
            element={<AdminClubs />}
          />

          <Route
            path="approvals"
            element={<AdminApprovals />}
          />

          <Route
            path="events"
            element={<AdminEventModeration />}
          />

          <Route
            path="analytics"
            element={<AdminAnalytics />}
          />

          <Route
            path="reports"
            element={<AdminReports />}
          />

          <Route
            path="audit-logs"
            element={<AdminAuditLogs />}
          />

          <Route
            path="settings"
            element={<AdminSettings />}
          />
        </Route>
      </Route>


      {/* ================= FALLBACK ROUTE ================= */}

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  )
}

export default App
