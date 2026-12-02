
import { useMemo, useState } from 'react'
import {
  Activity,
  Users,
  Building2,
  CalendarDays,
  ClipboardList,
  Ticket,
  CheckCircle2,
  Clock3,
  Download,
  RefreshCw,
  TrendingUp,
  BarChart3,
  PieChart as PieIcon,
} from 'lucide-react'

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'


// ============================================
// STORAGE KEYS
// ============================================

const STORAGE_KEYS = {
  members: 'clubsphere-demo-members',
  memberships: 'clubsphere-demo-memberships',
  events: 'clubsphere-demo-events',
  registrations: 'clubsphere-demo-registrations',
  users: 'clubsphere-demo-admin-users',
  clubs: 'clubsphere-demo-admin-clubs',
}

const CHART_COLORS = [
  '#6366f1',
  '#8b5cf6',
  '#06b6d4',
  '#f59e0b',
  '#22c55e',
  '#ec4899',
  '#64748b',
]


// ============================================
// HELPER FUNCTIONS
// ============================================

function readArray(key) {
  try {
    const saved = localStorage.getItem(key)

    if (!saved) return []

    const parsed = JSON.parse(saved)

    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    console.error(`Unable to read ${key}:`, error)
    return []
  }
}

function loadPlatformData() {
  return {
    members: readArray(STORAGE_KEYS.members),
    applications: readArray(STORAGE_KEYS.memberships),
    events: readArray(STORAGE_KEYS.events),
    registrations: readArray(STORAGE_KEYS.registrations),
    users: readArray(STORAGE_KEYS.users),
    clubs: readArray(STORAGE_KEYS.clubs),
  }
}

function getStatus(item) {
  const value =
    typeof item === 'string'
      ? item
      : item?.status

  return String(value || '').trim().toLowerCase()
}

function formatDate(value) {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}


// ============================================
// STAT CARD
// ============================================

function StatCard({ icon: Icon, label, value, note, tone }) {
  return (
    <div className="apa-stat-card">

      <div className={`apa-stat-icon ${tone}`}>
        <Icon size={21} />
      </div>

      <div className="apa-stat-content">
        <p>{label}</p>

        <h3>
          {Number(value || 0).toLocaleString('en-IN')}
        </h3>

        <span>{note}</span>
      </div>

    </div>
  )
}


// ============================================
// EMPTY CHART
// ============================================

function EmptyChart({ message }) {
  return (
    <div className="apa-empty-chart">
      <BarChart3 size={30} />
      <p>{message}</p>
    </div>
  )
}


// ============================================
// MAIN COMPONENT
// ============================================

export default function AdminAnalytics() {

  // Store platform data in state.
  // Refresh reloads the data without an unnecessary dependency.

  const [data, setData] = useState(loadPlatformData)


  // ==========================================
  // CALCULATE ANALYTICS
  // ==========================================

  const analytics = useMemo(() => {

    const {
      members,
      applications,
      events,
      registrations,
      users,
      clubs,
    } = data


    // MEMBERSHIP APPLICATIONS

    const approvedApplications = applications.filter(
      item => getStatus(item) === 'approved'
    )

    const pendingApplications = applications.filter(
      item => getStatus(item) === 'pending'
    )

    const rejectedApplications = applications.filter(
      item => getStatus(item) === 'rejected'
    )


    // EVENT STATUS

    const publishedEvents = events.filter(
      item => getStatus(item) === 'published'
    )

    const draftEvents = events.filter(
      item => getStatus(item) === 'draft'
    )

    const completedEvents = events.filter(
      item => getStatus(item) === 'completed'
    )

    const cancelledEvents = events.filter(
      item => getStatus(item) === 'cancelled'
    )


    // REGISTRATIONS

    const confirmedRegistrations = registrations.filter(
      item => getStatus(item) === 'confirmed'
    )

    const presentRegistrations = registrations.filter(
      item =>
        getStatus(item?.attendanceStatus) === 'present' ||
        getStatus(item) === 'present'
    )


    // USERS

    const activeUsers = users.filter(
      item => getStatus(item) === 'active'
    )


    // CLUBS

    const approvedClubs = clubs.filter(
      item => getStatus(item) === 'approved'
    )

    const pendingClubs = clubs.filter(
      item => getStatus(item) === 'pending'
    )


    // CLUB CATEGORY DISTRIBUTION

    const categoryCounts = {}

    clubs.forEach(club => {
      const category = club.category || 'Other'

      categoryCounts[category] =
        (categoryCounts[category] || 0) + 1
    })

    const categoryData = Object.entries(categoryCounts).map(
      ([name, value]) => ({
        name,
        value,
      })
    )


    // APPLICATION CHART DATA

    const applicationData = [
      {
        name: 'Approved',
        value: approvedApplications.length,
      },
      {
        name: 'Pending',
        value: pendingApplications.length,
      },
      {
        name: 'Rejected',
        value: rejectedApplications.length,
      },
    ].filter(item => item.value > 0)


    // EVENT CHART DATA

    const eventData = [
      {
        name: 'Published',
        value: publishedEvents.length,
      },
      {
        name: 'Draft',
        value: draftEvents.length,
      },
      {
        name: 'Completed',
        value: completedEvents.length,
      },
      {
        name: 'Cancelled',
        value: cancelledEvents.length,
      },
    ]


    // REGISTRATION CHART DATA

    const otherRegistrations =
      registrations.length - confirmedRegistrations.length

    const registrationData = [
      {
        name: 'Confirmed',
        value: confirmedRegistrations.length,
      },
      {
        name: 'Other',
        value: Math.max(otherRegistrations, 0),
      },
    ].filter(item => item.value > 0)


    // RECENT EVENTS

    const recentEvents = [...events]
      .sort((a, b) => {
        const dateA = new Date(
          a.createdAt || a.date || 0
        ).getTime()

        const dateB = new Date(
          b.createdAt || b.date || 0
        ).getTime()

        return dateB - dateA
      })
      .slice(0, 5)


    return {
      totalMembers: members.length,

      totalApplications: applications.length,
      approvedApplications: approvedApplications.length,
      pendingApplications: pendingApplications.length,
      rejectedApplications: rejectedApplications.length,

      totalEvents: events.length,
      publishedEvents: publishedEvents.length,
      completedEvents: completedEvents.length,

      totalRegistrations: registrations.length,
      confirmedRegistrations: confirmedRegistrations.length,
      presentRegistrations: presentRegistrations.length,

      totalUsers: users.length,
      activeUsers: activeUsers.length,

      totalClubs: clubs.length,
      approvedClubs: approvedClubs.length,
      pendingClubs: pendingClubs.length,

      categoryData,
      applicationData,
      eventData,
      registrationData,
      recentEvents,
    }

  }, [data])


  // ==========================================
  // REFRESH ANALYTICS
  // ==========================================

  function refreshAnalytics() {
    setData(loadPlatformData())
  }


  // ==========================================
  // EXPORT CSV REPORT
  // ==========================================

  function exportReport() {

    const rows = [
      ['ClubSphere Platform Analytics', 'Value'],
      ['Total Members', analytics.totalMembers],
      ['Total Clubs', analytics.totalClubs],
      ['Approved Clubs', analytics.approvedClubs],
      ['Pending Clubs', analytics.pendingClubs],
      ['Total Applications', analytics.totalApplications],
      ['Approved Applications', analytics.approvedApplications],
      ['Pending Applications', analytics.pendingApplications],
      ['Rejected Applications', analytics.rejectedApplications],
      ['Total Events', analytics.totalEvents],
      ['Published Events', analytics.publishedEvents],
      ['Completed Events', analytics.completedEvents],
      ['Total Registrations', analytics.totalRegistrations],
      ['Confirmed Registrations', analytics.confirmedRegistrations],
      ['Present Registrations', analytics.presentRegistrations],
      ['Total Users', analytics.totalUsers],
      ['Active Users', analytics.activeUsers],
    ]

    const csv = rows
      .map(row =>
        row
          .map(value => `"${String(value).replace(/"/g, '""')}"`)
          .join(',')
      )
      .join('\n')

    const blob = new Blob(
      ['\uFEFF' + csv],
      { type: 'text/csv;charset=utf-8;' }
    )

    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')

    link.href = url
    link.download = 'clubsphere-platform-analytics.csv'

    document.body.appendChild(link)

    link.click()
    link.remove()

    URL.revokeObjectURL(url)
  }


  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="admin-analytics-page">

      {/* HEADER */}

      <div className="apa-header">

        <div>
          <div className="apa-eyebrow">
            <Activity size={15} />
            SUPER ADMIN
          </div>

          <h1>Platform Analytics</h1>

          <p>
            Monitor ClubSphere performance, users,
            clubs and campus events.
          </p>
        </div>

        <div className="apa-header-actions">

          <button
            className="apa-refresh-btn"
            onClick={refreshAnalytics}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="apa-export-btn"
            onClick={exportReport}
          >
            <Download size={16} />
            Export Report
          </button>

        </div>

      </div>


      {/* PLATFORM OVERVIEW */}

      <div className="apa-section-heading">
        <div>
          <h2>Platform Overview</h2>

          <p>
            Key performance indicators from stored platform data
          </p>
        </div>
      </div>


      {/* KPI CARDS */}

      <div className="apa-stats-grid">

        <StatCard
          icon={Users}
          label="Total Members"
          value={analytics.totalMembers}
          note="Club member records"
          tone="blue"
        />

        <StatCard
          icon={Building2}
          label="Total Clubs"
          value={analytics.totalClubs}
          note={`${analytics.approvedClubs} approved`}
          tone="purple"
        />

        <StatCard
          icon={CalendarDays}
          label="Total Events"
          value={analytics.totalEvents}
          note={`${analytics.publishedEvents} published`}
          tone="orange"
        />

        <StatCard
          icon={Ticket}
          label="Registrations"
          value={analytics.totalRegistrations}
          note={`${analytics.confirmedRegistrations} confirmed`}
          tone="green"
        />

        <StatCard
          icon={ClipboardList}
          label="Applications"
          value={analytics.totalApplications}
          note={`${analytics.pendingApplications} pending`}
          tone="pink"
        />

        <StatCard
          icon={Activity}
          label="Registered Users"
          value={analytics.totalUsers}
          note={`${analytics.activeUsers} active`}
          tone="cyan"
        />

      </div>


      {/* APPLICATION AND EVENT CHARTS */}

      <div className="apa-chart-grid">

        {/* MEMBERSHIP APPLICATIONS */}

        <section className="apa-panel">

          <div className="apa-panel-heading">

            <div>
              <h3>Membership Applications</h3>
              <p>Application status distribution</p>
            </div>

            <div className="apa-panel-icon">
              <PieIcon size={19} />
            </div>

          </div>

          {analytics.applicationData.length === 0 ? (

            <EmptyChart message="No application data available yet." />

          ) : (

            <div className="apa-chart">

              <ResponsiveContainer width="100%" height="100%">

                <PieChart>

                  <Pie
                    data={analytics.applicationData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="48%"
                    innerRadius={62}
                    outerRadius={95}
                    paddingAngle={4}
                  >

                    {analytics.applicationData.map(entry => (
                      <Cell
                        key={entry.name}
                        fill={
                          {
                            Approved: '#22c55e',
                            Pending: '#f59e0b',
                            Rejected: '#ef4444',
                          }[entry.name]
                        }
                      />
                    ))}

                  </Pie>

                  <Tooltip />
                  <Legend verticalAlign="bottom" />

                </PieChart>

              </ResponsiveContainer>

            </div>

          )}

        </section>


        {/* EVENT STATUS */}

        <section className="apa-panel">

          <div className="apa-panel-heading">

            <div>
              <h3>Event Status</h3>
              <p>Current event lifecycle overview</p>
            </div>

            <div className="apa-panel-icon">
              <CalendarDays size={19} />
            </div>

          </div>

          {analytics.totalEvents === 0 ? (

            <EmptyChart message="No event data available yet." />

          ) : (

            <div className="apa-chart">

              <ResponsiveContainer width="100%" height="100%">

                <BarChart
                  data={analytics.eventData}
                  margin={{
                    top: 10,
                    right: 10,
                    left: -18,
                    bottom: 5,
                  }}
                >

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip />

                  <Bar
                    dataKey="value"
                    name="Events"
                    fill="#6366f1"
                    radius={[7, 7, 0, 0]}
                    maxBarSize={48}
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>

          )}

        </section>

      </div>


      {/* CLUB CATEGORIES AND REGISTRATIONS */}

      <div className="apa-chart-grid">

        {/* CLUB CATEGORIES */}

        <section className="apa-panel">

          <div className="apa-panel-heading">

            <div>
              <h3>Club Categories</h3>
              <p>Clubs grouped by category</p>
            </div>

            <div className="apa-panel-icon">
              <Building2 size={19} />
            </div>

          </div>

          {analytics.categoryData.length === 0 ? (

            <EmptyChart message="No club category data available yet." />

          ) : (

            <div className="apa-chart">

              <ResponsiveContainer width="100%" height="100%">

                <PieChart>

                  <Pie
                    data={analytics.categoryData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    outerRadius={88}
                    paddingAngle={3}
                  >

                    {analytics.categoryData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={
                          CHART_COLORS[index % CHART_COLORS.length]
                        }
                      />
                    ))}

                  </Pie>

                  <Tooltip />
                  <Legend verticalAlign="bottom" />

                </PieChart>

              </ResponsiveContainer>

            </div>

          )}

        </section>


        {/* EVENT REGISTRATIONS */}

        <section className="apa-panel">

          <div className="apa-panel-heading">

            <div>
              <h3>Event Registrations</h3>
              <p>Confirmed and other registrations</p>
            </div>

            <div className="apa-panel-icon">
              <Ticket size={19} />
            </div>

          </div>

          {analytics.registrationData.length === 0 ? (

            <EmptyChart message="No registration data available yet." />

          ) : (

            <div className="apa-chart">

              <ResponsiveContainer width="100%" height="100%">

                <PieChart>

                  <Pie
                    data={analytics.registrationData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    innerRadius={55}
                    outerRadius={88}
                    paddingAngle={4}
                  >

                    {analytics.registrationData.map(entry => (
                      <Cell
                        key={entry.name}
                        fill={
                          entry.name === 'Confirmed'
                            ? '#22c55e'
                            : '#cbd5e1'
                        }
                      />
                    ))}

                  </Pie>

                  <Tooltip />
                  <Legend verticalAlign="bottom" />

                </PieChart>

              </ResponsiveContainer>

            </div>

          )}

        </section>

      </div>


      {/* OPERATIONAL METRICS */}

      <div className="apa-section-heading">

        <div>
          <h2>Operational Metrics</h2>

          <p>
            Current workflow and participation figures
          </p>
        </div>

      </div>


      <div className="apa-metrics-grid">

        <div className="apa-metric-card">

          <div className="apa-metric-top">
            <span>Club Approvals</span>
            <Building2 size={18} />
          </div>

          <h3>{analytics.pendingClubs}</h3>

          <p>Clubs awaiting approval</p>

        </div>


        <div className="apa-metric-card">

          <div className="apa-metric-top">
            <span>Pending Applications</span>
            <Clock3 size={18} />
          </div>

          <h3>{analytics.pendingApplications}</h3>

          <p>Membership applications to review</p>

        </div>


        <div className="apa-metric-card">

          <div className="apa-metric-top">
            <span>Completed Events</span>
            <CheckCircle2 size={18} />
          </div>

          <h3>{analytics.completedEvents}</h3>

          <p>Events marked as completed</p>

        </div>


        <div className="apa-metric-card">

          <div className="apa-metric-top">
            <span>Attendance Recorded</span>
            <Users size={18} />
          </div>

          <h3>{analytics.presentRegistrations}</h3>

          <p>Registrations marked present</p>

        </div>

      </div>


      {/* RECENT EVENT ACTIVITY */}

      <section className="apa-panel apa-recent-panel">

        <div className="apa-panel-heading">

          <div>
            <h3>Recent Event Activity</h3>

            <p>
              Latest events found in platform storage
            </p>
          </div>

          <div className="apa-panel-icon">
            <TrendingUp size={19} />
          </div>

        </div>


        {analytics.recentEvents.length === 0 ? (

          <EmptyChart message="No recent events available." />

        ) : (

          <div className="apa-recent-table-wrap">

            <table className="apa-recent-table">

              <thead>
                <tr>
                  <th>Event</th>
                  <th>Club</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>

                {analytics.recentEvents.map((event, index) => (

                  <tr
                    key={
                      event.id ||
                      `${event.title || event.name || 'event'}-${index}`
                    }
                  >

                    <td>
                      <strong>
                        {event.title || event.name || 'Untitled Event'}
                      </strong>
                    </td>

                    <td>
                      {event.clubName || 'Campus Club'}
                    </td>

                    <td>
                      {formatDate(event.date)}
                    </td>

                    <td>

                      <span
                        className={`apa-event-status ${
                          getStatus(event).replace(/\s+/g, '-')
                        }`}
                      >
                        {event.status || 'Unknown'}
                      </span>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>


      {/* FOOTNOTE */}

      <p className="apa-footnote">
        Analytics are calculated from the data currently available
        in this browser. Use Refresh after making changes in another module.
      </p>

    </div>
  )
}
