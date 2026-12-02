
import { useMemo, useState } from 'react'

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'

import {
  Users,
  UserCheck,
  CalendarDays,
  Ticket,
  TrendingUp,
  BarChart3,
  Download,
  Activity,
  Clock,
  AlertCircle,
  PieChart as PieIcon,
} from 'lucide-react'

import { initialEvents } from '../data/initialEvents'

// ==========================================
// LOCAL STORAGE KEYS
// ==========================================

const MEMBER_KEY = 'clubsphere-demo-members'
const MEMBERSHIP_KEY = 'clubsphere-demo-memberships'
const EVENT_KEY = 'clubsphere-demo-events'
const REGISTRATION_KEY = 'clubsphere-demo-registrations'

// ==========================================
// CHART COLORS
// ==========================================

const CHART_COLORS = [
  '#6366F1',
  '#8B5CF6',
  '#0EA5E9',
  '#10B981',
  '#F59E0B',
  '#EC4899',
  '#64748B',
]

// ==========================================
// LOAD LOCAL STORAGE DATA
// ==========================================

function loadData(key, fallback = []) {
  try {
    const saved = localStorage.getItem(key)

    if (saved !== null) {
      const parsed = JSON.parse(saved)

      if (Array.isArray(parsed)) {
        return parsed
      }
    }
  } catch (error) {
    console.error(`Unable to load ${key}:`, error)
  }

  return fallback
}

// ==========================================
// STATUS HELPER
// ==========================================

function normalizeStatus(value) {
  return String(value || 'Unspecified')
    .trim()
    .toLowerCase()
}

// ==========================================
// DATE HELPERS
// ==========================================

function getTodayDate() {
  const date = new Date()

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

function getRecordDate(record, fields) {
  for (const field of fields) {
    const value = record?.[field]

    if (!value) continue

    const date = new Date(value)

    if (!Number.isNaN(date.getTime())) {
      return date
    }
  }

  return null
}

function formatDate(dateValue) {
  if (!dateValue) return 'Not available'

  const date = new Date(`${dateValue}T00:00:00`)

  if (Number.isNaN(date.getTime())) {
    return 'Not available'
  }

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

// ==========================================
// BUILD MONTHLY ACTIVITY DATA
// ==========================================

function buildMonthlyActivity(
  registrations,
  members,
  applications
) {
  const months = []
  const now = new Date()

  for (let i = 5; i >= 0; i--) {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() - i,
      1
    )

    const key = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
    ].join('-')

    months.push({
      key,
      month: date.toLocaleDateString('en-IN', {
        month: 'short',
      }),
      registrations: 0,
      newMembers: 0,
      applications: 0,
    })
  }

  const monthMap = new Map(
    months.map(item => [item.key, item])
  )

  const addRecords = (records, fields, metric) => {
    records.forEach(record => {
      const date = getRecordDate(record, fields)

      if (!date) return

      const key = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
      ].join('-')

      const bucket = monthMap.get(key)

      if (bucket) {
        bucket[metric] += 1
      }
    })
  }

  addRecords(
    registrations,
    ['registeredAt', 'createdAt', 'created_at'],
    'registrations'
  )

  addRecords(
    members,
    [
      'joinedAt',
      'joinDate',
      'joinedDate',
      'dateJoined',
      'createdAt',
      'created_at',
    ],
    'newMembers'
  )

  addRecords(
    applications,
    [
      'appliedAt',
      'applicationDate',
      'submittedAt',
      'createdAt',
      'created_at',
    ],
    'applications'
  )

  return months
}

// ==========================================
// BUILD EVENT PERFORMANCE DATA
// ==========================================

function buildEventPerformance(events, registrations) {
  const registrationCounts = new Map()

  registrations.forEach(registration => {
    if (!registration.eventId) return

    registrationCounts.set(
      registration.eventId,
      (registrationCounts.get(registration.eventId) || 0) + 1
    )
  })

  return events
    .map(event => {
      const actualCount = registrationCounts.get(event.id)

      const count =
        actualCount !== undefined
          ? actualCount
          : Number(event.registrations || 0)

      const title = event.title || 'Untitled Event'

      return {
        id: event.id,
        title,
        name:
          title.length > 19
            ? `${title.slice(0, 17)}...`
            : title,
        registrations: count,
        capacity: Number(event.capacity || 0),
        status: event.status || 'Unspecified',
        date: event.date,
      }
    })
    .sort((a, b) => b.registrations - a.registrations)
}

// ==========================================
// BUILD DISTRIBUTION DATA
// ==========================================

function buildDistribution(records, field) {
  const counts = new Map()

  records.forEach(record => {
    const label = String(
      record?.[field] || 'Unspecified'
    ).trim()

    counts.set(
      label,
      (counts.get(label) || 0) + 1
    )
  })

  return Array.from(counts.entries()).map(
    ([name, value]) => ({
      name,
      value,
    })
  )
}

// ==========================================
// CSV EXPORT
// ==========================================

function exportAnalytics(data) {
  const rows = [
    ['CLUBSPHERE CLUB ANALYTICS REPORT'],
    [],
    ['METRIC', 'VALUE'],
    ['Total Members', data.totalMembers],
    ['Total Applications', data.totalApplications],
    ['Pending Applications', data.pendingApplications],
    ['Approved Applications', data.approvedApplications],
    ['Rejected Applications', data.rejectedApplications],
    ['Published Events', data.publishedEvents],
    ['Upcoming Events', data.upcomingEvents],
    ['Total Registrations', data.totalRegistrations],
    ['Present Students', data.presentCount],
    ['Absent Students', data.absentCount],
    ['Not Marked', data.notMarkedCount],
    ['Attendance Rate', `${data.attendanceRate}%`],
    [],
    ['EVENT PERFORMANCE'],
    ['Event Name', 'Registrations', 'Capacity', 'Status'],
    ...data.eventPerformance.map(event => [
      event.title,
      event.registrations,
      event.capacity,
      event.status,
    ]),
    [],
    ['MEMBER STATUS'],
    ['Status', 'Count'],
    ...data.memberStatusData.map(item => [
      item.name,
      item.value,
    ]),
    [],
    ['APPLICATION STATUS'],
    ['Status', 'Count'],
    ...data.applicationStatusData.map(item => [
      item.name,
      item.value,
    ]),
  ]

  const escapeCSV = value =>
    `"${String(value ?? '').replaceAll('"', '""')}"`

  const csv = rows
    .map(row => row.map(escapeCSV).join(','))
    .join('\n')

  const blob = new Blob(
    ['\uFEFF' + csv],
    { type: 'text/csv;charset=utf-8;' }
  )

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = 'clubsphere-club-analytics.csv'

  document.body.appendChild(link)
  link.click()
  link.remove()

  URL.revokeObjectURL(url)
}

// ==========================================
// EMPTY CHART COMPONENT
// ==========================================

function EmptyChart({ message }) {
  return (
    <div className="club-analytics-chart-empty">
      <BarChart3 size={30} />
      <p>{message}</p>
    </div>
  )
}

// ==========================================
// STAT CARD COMPONENT
// ==========================================

function AnalyticsStat({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
}) {
  return (
    <div className="club-analytics-stat-card">

      <div className={`club-analytics-stat-icon ${color}`}>
        <Icon size={22} />
      </div>

      <div className="club-analytics-stat-content">

        <span>{title}</span>

        <strong>{value}</strong>

        <small>{subtitle}</small>

      </div>

    </div>
  )
}

// ==========================================
// DISTRIBUTION PIE CHART
// ==========================================

function DistributionChart({ data }) {
  if (data.length === 0) {
    return (
      <EmptyChart message="No distribution data available yet." />
    )
  }

  return (
    <div className="club-analytics-pie-layout">

      <div className="club-analytics-pie-chart">

        <ResponsiveContainer width="100%" height="100%">

          <PieChart>

            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={54}
              outerRadius={82}
              paddingAngle={3}
            >

              {data.map((item, index) => (
                <Cell
                  key={item.name}
                  fill={CHART_COLORS[index % CHART_COLORS.length]}
                />
              ))}

            </Pie>

            <Tooltip />

          </PieChart>

        </ResponsiveContainer>

      </div>

      <div className="club-analytics-chart-legend">

        {data.map((item, index) => (
          <div key={item.name}>

            <span
              style={{
                background:
                  CHART_COLORS[index % CHART_COLORS.length],
              }}
            />

            <p>{item.name}</p>

            <strong>{item.value}</strong>

          </div>
        ))}

      </div>

    </div>
  )
}

// ==========================================
// MAIN CLUB ANALYTICS COMPONENT
// ==========================================

export default function ClubAnalytics() {

  // ========================================
  // LOAD DATA
  // ========================================

  const [members] = useState(
    () => loadData(MEMBER_KEY)
  )

  const [applications] = useState(
    () => loadData(MEMBERSHIP_KEY)
  )

  const [events] = useState(
    () => loadData(EVENT_KEY, initialEvents)
  )

  const [registrations] = useState(
    () => loadData(REGISTRATION_KEY)
  )

  const [selectedPeriod, setSelectedPeriod] =
    useState('6months')

  // ========================================
  // MEMBER STATISTICS
  // ========================================

  const totalMembers = members.length

  const totalApplications = applications.length

  const pendingApplications = applications.filter(item =>
    normalizeStatus(item.status).includes('pending')
  ).length

  const approvedApplications = applications.filter(item =>
    ['approved', 'accepted'].includes(
      normalizeStatus(item.status)
    )
  ).length

  const rejectedApplications = applications.filter(item =>
    normalizeStatus(item.status).includes('reject')
  ).length

  // ========================================
  // EVENT STATISTICS
  // ========================================

  const publishedEvents = events.filter(
    event => event.status === 'Published'
  ).length

  const upcomingEvents = events.filter(
    event =>
      event.status === 'Published' &&
      event.date >= getTodayDate()
  ).length

  // ========================================
  // REGISTRATION STATISTICS
  // ========================================

  const totalRegistrations = registrations.length

  const presentCount = registrations.filter(
    registration =>
      registration.attendanceStatus === 'Present'
  ).length

  const absentCount = registrations.filter(
    registration =>
      registration.attendanceStatus === 'Absent'
  ).length

  const notMarkedCount = registrations.filter(
    registration =>
      !registration.attendanceStatus ||
      registration.attendanceStatus === 'Not Attended'
  ).length

  const attendanceRate =
    totalRegistrations > 0
      ? Math.round(
          (presentCount / totalRegistrations) * 100
        )
      : 0

  // ========================================
  // MONTHLY ACTIVITY
  // ========================================

  const monthlyActivity = useMemo(
    () => buildMonthlyActivity(
      registrations,
      members,
      applications
    ),
    [registrations, members, applications]
  )

  const visibleMonthlyActivity = useMemo(() => {
    if (selectedPeriod === '3months') {
      return monthlyActivity.slice(-3)
    }

    return monthlyActivity
  }, [monthlyActivity, selectedPeriod])

  const hasMonthlyData = visibleMonthlyActivity.some(
    item =>
      item.registrations > 0 ||
      item.newMembers > 0 ||
      item.applications > 0
  )

  // ========================================
  // EVENT PERFORMANCE
  // ========================================

  const eventPerformance = useMemo(
    () => buildEventPerformance(events, registrations),
    [events, registrations]
  )

  // ========================================
  // MEMBER STATUS
  // ========================================

  const memberStatusData = useMemo(
    () => buildDistribution(members, 'status'),
    [members]
  )

  // ========================================
  // APPLICATION STATUS
  // ========================================

  const applicationStatusData = useMemo(
    () => buildDistribution(applications, 'status'),
    [applications]
  )

  // ========================================
  // EVENT CATEGORIES
  // ========================================

  const eventCategoryData = useMemo(
    () => buildDistribution(events, 'category'),
    [events]
  )

  // ========================================
  // EXPORT REPORT
  // ========================================

  const handleExport = () => {
    exportAnalytics({
      totalMembers,
      totalApplications,
      pendingApplications,
      approvedApplications,
      rejectedApplications,
      publishedEvents,
      upcomingEvents,
      totalRegistrations,
      presentCount,
      absentCount,
      notMarkedCount,
      attendanceRate,
      eventPerformance,
      memberStatusData,
      applicationStatusData,
    })
  }

  // ========================================
  // USER INTERFACE
  // ========================================

  return (
    <div className="club-analytics-page">

      {/* PAGE HEADER */}

      <div className="club-analytics-header">

        <div>

          <span className="overview-eyebrow">
            CLUB PERFORMANCE
          </span>

          <h1>Club Analytics</h1>

          <p>
            Monitor membership, events, registrations and student engagement.
          </p>

        </div>

        <button
          type="button"
          className="club-analytics-export"
          onClick={handleExport}
        >
          <Download size={17} />
          Export Report
        </button>

      </div>

      {/* KPI CARDS */}

      <div className="club-analytics-stats">

        <AnalyticsStat
          title="Total Members"
          value={totalMembers}
          subtitle="Members in directory"
          icon={Users}
          color="blue"
        />

        <AnalyticsStat
          title="Pending Applications"
          value={pendingApplications}
          subtitle="Awaiting review"
          icon={Clock}
          color="orange"
        />

        <AnalyticsStat
          title="Published Events"
          value={publishedEvents}
          subtitle={`${upcomingEvents} upcoming`}
          icon={CalendarDays}
          color="purple"
        />

        <AnalyticsStat
          title="Registrations"
          value={totalRegistrations}
          subtitle="Student event registrations"
          icon={Ticket}
          color="green"
        />

        <AnalyticsStat
          title="Attendance Rate"
          value={`${attendanceRate}%`}
          subtitle={`${presentCount} marked present`}
          icon={UserCheck}
          color="pink"
        />

      </div>

      {/* MONTHLY ACTIVITY */}

      <section className="club-analytics-trend-panel">

        <div className="club-analytics-section-header">

          <div>
            <h2>Club Activity Trends</h2>

            <p>
              Monthly registrations, membership additions and applications.
            </p>
          </div>

          <select
            value={selectedPeriod}
            onChange={event =>
              setSelectedPeriod(event.target.value)
            }
            aria-label="Select chart period"
          >
            <option value="3months">Last 3 Months</option>
            <option value="6months">Last 6 Months</option>
          </select>

        </div>

        <div className="club-analytics-trend-chart">

          {hasMonthlyData ? (

            <ResponsiveContainer width="100%" height="100%">

              <AreaChart
                data={visibleMonthlyActivity}
                margin={{
                  top: 10,
                  right: 15,
                  left: -15,
                  bottom: 0,
                }}
              >

                <defs>

                  <linearGradient
                    id="registrationGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#6366F1"
                      stopOpacity={0.25}
                    />

                    <stop
                      offset="95%"
                      stopColor="#6366F1"
                      stopOpacity={0}
                    />

                  </linearGradient>

                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E8EDF5"
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: '#94A3B8',
                    fontSize: 11,
                  }}
                />

                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: '#94A3B8',
                    fontSize: 11,
                  }}
                />

                <Tooltip />

                <Legend
                  verticalAlign="top"
                  align="right"
                  wrapperStyle={{
                    fontSize: '11px',
                    paddingBottom: '15px',
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="registrations"
                  name="Registrations"
                  stroke="#6366F1"
                  strokeWidth={3}
                  fill="url(#registrationGradient)"
                  activeDot={{ r: 5 }}
                />

                <Area
                  type="monotone"
                  dataKey="newMembers"
                  name="New Members"
                  stroke="#10B981"
                  strokeWidth={2}
                  fill="none"
                  activeDot={{ r: 4 }}
                />

                <Area
                  type="monotone"
                  dataKey="applications"
                  name="Applications"
                  stroke="#F59E0B"
                  strokeWidth={2}
                  fill="none"
                  activeDot={{ r: 4 }}
                />

              </AreaChart>

            </ResponsiveContainer>

          ) : (

            <EmptyChart message="Monthly trends appear when records contain registration, joining or application dates." />

          )}

        </div>

      </section>

      {/* CHART GRID */}

      <div className="club-analytics-chart-grid">

        {/* EVENT PERFORMANCE */}

        <section className="club-analytics-chart-card">

          <div className="club-analytics-chart-heading">

            <div>
              <h2>Top Event Performance</h2>
              <p>Events ranked by reported registrations.</p>
            </div>

            <BarChart3 size={20} />

          </div>

          {eventPerformance.length > 0 ? (

            <div className="club-analytics-bar-chart">

              <ResponsiveContainer width="100%" height="100%">

                <BarChart
                  data={eventPerformance.slice(0, 5)}
                  margin={{
                    top: 10,
                    right: 10,
                    left: -20,
                    bottom: 5,
                  }}
                >

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#E8EDF5"
                  />

                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: '#64748B',
                      fontSize: 10,
                    }}
                  />

                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: '#94A3B8',
                      fontSize: 10,
                    }}
                  />

                  <Tooltip />

                  <Bar
                    dataKey="registrations"
                    name="Registrations"
                    fill="#6366F1"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={45}
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>

          ) : (

            <EmptyChart message="No event data available." />

          )}

        </section>

        {/* MEMBER STATUS */}

        <section className="club-analytics-chart-card">

          <div className="club-analytics-chart-heading">

            <div>
              <h2>Member Status</h2>
              <p>Distribution by recorded member status.</p>
            </div>

            <Users size={20} />

          </div>

          <DistributionChart data={memberStatusData} />

        </section>

        {/* APPLICATION STATUS */}

        <section className="club-analytics-chart-card">

          <div className="club-analytics-chart-heading">

            <div>
              <h2>Application Status</h2>
              <p>Membership applications by status.</p>
            </div>

            <PieIcon size={20} />

          </div>

          <DistributionChart data={applicationStatusData} />

        </section>

        {/* EVENT CATEGORIES */}

        <section className="club-analytics-chart-card">

          <div className="club-analytics-chart-heading">

            <div>
              <h2>Event Categories</h2>
              <p>Breakdown of events by category.</p>
            </div>

            <CalendarDays size={20} />

          </div>

          <DistributionChart data={eventCategoryData} />

        </section>

      </div>

      {/* ATTENDANCE OVERVIEW */}

      <section className="club-analytics-attendance-panel">

        <div className="club-analytics-section-header">

          <div>
            <h2>Attendance Overview</h2>

            <p>
              Attendance recorded through Club Attendance.
            </p>
          </div>

          <Activity size={21} />

        </div>

        <div className="club-analytics-attendance-content">

          <div
            className="club-analytics-attendance-circle"
            style={{
              background: `conic-gradient(
                #10B981 ${attendanceRate}%,
                #EEF2FF ${attendanceRate}% 100%
              )`,
            }}
          >

            <div>
              <strong>{attendanceRate}%</strong>
              <span>Attendance</span>
            </div>

          </div>

          <div className="club-analytics-attendance-details">

            <div>
              <span className="present" />
              <p>Present</p>
              <strong>{presentCount}</strong>
            </div>

            <div>
              <span className="absent" />
              <p>Absent</p>
              <strong>{absentCount}</strong>
            </div>

            <div>
              <span className="pending" />
              <p>Not marked</p>
              <strong>{notMarkedCount}</strong>
            </div>

          </div>

        </div>

        {totalRegistrations === 0 && (
          <p className="club-analytics-helper">
            Attendance analytics will populate after students register
            and attendance is recorded.
          </p>
        )}

      </section>

      {/* EVENT PERFORMANCE TABLE */}

      <section className="club-analytics-table-panel">

        <div className="club-analytics-section-header">

          <div>
            <h2>Event Performance Report</h2>

            <p>
              Compare registrations against event capacity.
            </p>
          </div>

          <TrendingUp size={21} />

        </div>

        <div className="club-analytics-table-wrapper">

          <table className="club-analytics-table">

            <thead>

              <tr>
                <th>Event</th>
                <th>Date</th>
                <th>Registrations</th>
                <th>Capacity</th>
                <th>Utilization</th>
                <th>Status</th>
              </tr>

            </thead>

            <tbody>

              {eventPerformance.map(event => {

                const utilization =
                  event.capacity > 0
                    ? Math.min(
                        100,
                        Math.round(
                          (event.registrations / event.capacity) * 100
                        )
                      )
                    : 0

                return (

                  <tr key={event.id}>

                    <td>
                      <strong>{event.title}</strong>
                    </td>

                    <td>{formatDate(event.date)}</td>

                    <td>{event.registrations}</td>

                    <td>{event.capacity}</td>

                    <td>

                      <div className="club-analytics-utilization">

                        <span>{utilization}%</span>

                        <div>
                          <span
                            style={{
                              width: `${utilization}%`,
                            }}
                          />
                        </div>

                      </div>

                    </td>

                    <td>
                      <span
                        className={`club-analytics-event-status ${
                          event.status.toLowerCase().replaceAll(' ', '-')
                        }`}
                      >
                        {event.status}
                      </span>
                    </td>

                  </tr>

                )
              })}

            </tbody>

          </table>

          {eventPerformance.length === 0 && (
            <EmptyChart message="No events have been created yet." />
          )}

        </div>

      </section>

      {/* FOOTER */}

      <div className="club-analytics-footer">

        <AlertCircle size={16} />

        <span>
          Analytics are calculated from the records currently available
          in this browser. Historical trends use recorded dates only.
        </span>

      </div>

    </div>
  )
}
