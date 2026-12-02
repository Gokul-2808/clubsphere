
import { useState } from 'react'

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts'

import {
  Users,
  CalendarDays,
  ClipboardList,
  TrendingUp,
  ArrowUpRight,
  Clock,
  MapPin,
  Sparkles,
  Activity,
  CheckCircle2,
} from 'lucide-react'

// ==========================================
// DEMO ANALYTICS DATA
// ==========================================

const demoData = {
  week: [
    { label: 'Mon', members: 18, registrations: 28 },
    { label: 'Tue', members: 25, registrations: 42 },
    { label: 'Wed', members: 22, registrations: 35 },
    { label: 'Thu', members: 34, registrations: 53 },
    { label: 'Fri', members: 29, registrations: 47 },
    { label: 'Sat', members: 42, registrations: 61 },
    { label: 'Sun', members: 38, registrations: 56 },
  ],

  month: [
    { label: 'Week 1', members: 72, registrations: 105 },
    { label: 'Week 2', members: 95, registrations: 138 },
    { label: 'Week 3', members: 84, registrations: 126 },
    { label: 'Week 4', members: 126, registrations: 174 },
  ],

  year: [
    { label: 'Jan', members: 210, registrations: 290 },
    { label: 'Feb', members: 250, registrations: 340 },
    { label: 'Mar', members: 285, registrations: 390 },
    { label: 'Apr', members: 320, registrations: 440 },
    { label: 'May', members: 390, registrations: 510 },
    { label: 'Jun', members: 425, registrations: 570 },
    { label: 'Jul', members: 480, registrations: 630 },
    { label: 'Aug', members: 540, registrations: 710 },
    { label: 'Sep', members: 590, registrations: 790 },
    { label: 'Oct', members: 670, registrations: 890 },
    { label: 'Nov', members: 730, registrations: 970 },
    { label: 'Dec', members: 810, registrations: 1080 },
  ],
}

const eventData = [
  { name: 'Tech', registrations: 145 },
  { name: 'Business', registrations: 98 },
  { name: 'Cultural', registrations: 176 },
  { name: 'Sports', registrations: 122 },
  { name: 'Creative', registrations: 87 },
]

const categoryData = [
  { name: 'Technology', value: 35 },
  { name: 'Cultural', value: 25 },
  { name: 'Entrepreneurship', value: 20 },
  { name: 'Sports', value: 12 },
  { name: 'Other', value: 8 },
]

const COLORS = [
  '#6558DB',
  '#9187F0',
  '#B7AEF8',
  '#E6A45E',
  '#9EB7AE',
]

// ==========================================
// RECENT ACTIVITY
// ==========================================

const timelines = [
  {
    title: 'New membership application received',
    detail: 'Aarav Kumar applied to Technology & Innovation Club',
    time: '10 minutes ago',
    type: 'application',
  },
  {
    title: 'Event registration completed',
    detail: '48 students registered for Tech Summit 2026',
    time: '1 hour ago',
    type: 'event',
  },
  {
    title: 'Club announcement published',
    detail: 'Photography Workshop registration is now open',
    time: '3 hours ago',
    type: 'announcement',
  },
  {
    title: 'Membership approved',
    detail: '3 new members joined the community',
    time: 'Yesterday',
    type: 'success',
  },
]

// ==========================================
// UPCOMING EVENTS
// ==========================================

const upcomingEvents = [
  {
    day: '05',
    month: 'DEC',
    title: 'Campus Tech Summit',
    category: 'Technology',
    time: '10:00 AM',
    location: 'Main Auditorium',
  },
  {
    day: '09',
    month: 'DEC',
    title: 'Creative Minds Workshop',
    category: 'Creative',
    time: '02:00 PM',
    location: 'Innovation Centre',
  },
  {
    day: '14',
    month: 'DEC',
    title: 'Entrepreneurship Meet',
    category: 'Business',
    time: '11:00 AM',
    location: 'Seminar Hall',
  },
]

// ==========================================
// DASHBOARD METRICS
// ==========================================

const metrics = {
  student: [
    {
      title: 'Clubs Joined',
      value: '04',
      change: '+1 this month',
      icon: Users,
      tone: 'purple',
    },
    {
      title: 'Upcoming Events',
      value: '03',
      change: 'Next event in 5 days',
      icon: CalendarDays,
      tone: 'orange',
    },
    {
      title: 'Pending Applications',
      value: '02',
      change: 'Awaiting review',
      icon: ClipboardList,
      tone: 'blue',
    },
    {
      title: 'Activities Participated',
      value: '18',
      change: '+4 this month',
      icon: TrendingUp,
      tone: 'green',
    },
  ],

  club: [
    {
      title: 'Active Members',
      value: '128',
      change: '+12 this month',
      icon: Users,
      tone: 'purple',
    },
    {
      title: 'Pending Requests',
      value: '14',
      change: 'Requires attention',
      icon: ClipboardList,
      tone: 'orange',
    },
    {
      title: 'Events Organized',
      value: '08',
      change: '+2 this month',
      icon: CalendarDays,
      tone: 'blue',
    },
    {
      title: 'Attendance Rate',
      value: '86%',
      change: '+6% this month',
      icon: TrendingUp,
      tone: 'green',
    },
  ],

  admin: [
    {
      title: 'Registered Students',
      value: '2,480',
      change: '+12.8% this month',
      icon: Users,
      tone: 'purple',
    },
    {
      title: 'Active Clubs',
      value: '32',
      change: '+3 this semester',
      icon: Activity,
      tone: 'blue',
    },
    {
      title: 'Events This Month',
      value: '18',
      change: '+5 this month',
      icon: CalendarDays,
      tone: 'orange',
    },
    {
      title: 'Pending Approvals',
      value: '06',
      change: 'Requires review',
      icon: ClipboardList,
      tone: 'green',
    },
  ],
}

// ==========================================
// DASHBOARD HEADINGS
// ==========================================

const headings = {
  student: {
    eyebrow: 'STUDENT OVERVIEW',
    title: 'Your campus, at a glance.',
    description:
      'Discover what is happening in your communities and what is coming next.',
  },

  club: {
    eyebrow: 'CLUB MANAGEMENT',
    title: 'Your community, in focus.',
    description:
      'Monitor your members, manage activities and understand your club performance.',
  },

  admin: {
    eyebrow: 'PLATFORM OVERVIEW',
    title: 'Your campus ecosystem.',
    description:
      'Monitor platform activity, club performance and campus engagement.',
  },
}

// ==========================================
// METRIC CARD COMPONENT
// ==========================================

function MetricCard({ item }) {
  const Icon = item.icon

  return (
    <article className="metric-card">
      <div className={`metric-icon ${item.tone}`}>
        <Icon size={20} />
      </div>

      <span className="metric-title">
        {item.title}
      </span>

      <strong className="metric-value">
        {item.value}
      </strong>

      <span className="metric-change">
        <ArrowUpRight size={14} />
        {item.change}
      </span>
    </article>
  )
}

// ==========================================
// ACTIVITY ICON
// ==========================================

function BellIcon() {
  return <CalendarDays size={17} />
}

// ==========================================
// MAIN WORKSPACE OVERVIEW
// ==========================================

export default function WorkspaceOverview({ role = 'student' }) {
  const [period, setPeriod] = useState('month')

  // Validate role to prevent undefined dashboard configuration.
  const activeRole = ['student', 'club', 'admin'].includes(role)
    ? role
    : 'student'

  const current = headings[activeRole]
  const currentMetrics = metrics[activeRole]
  const trend = demoData[period]

  return (
    <div className="overview-page">

      {/* PAGE HEADING */}

      <div className="overview-heading">
        <div>
          <span className="overview-eyebrow">
            <Sparkles size={14} />
            {current.eyebrow}
          </span>

          <h1>{current.title}</h1>

          <p>{current.description}</p>
        </div>

        <div className="overview-date">
          <CalendarDays size={17} />
          <span>December 2026</span>
        </div>
      </div>

      {/* METRICS */}

      <section className="metrics-grid">
        {currentMetrics.map((item) => (
          <MetricCard
            key={item.title}
            item={item}
          />
        ))}
      </section>

      {/* ANALYTICS */}

      <section className="analytics-grid">

        {/* ENGAGEMENT OVERVIEW */}

        <article className="dashboard-panel trend-panel">

          <div className="panel-heading">
            <div>
              <h2>Engagement overview</h2>
              <p>Membership and event registration trends</p>
            </div>

            <select
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
              aria-label="Select analytics period"
              className="period-select"
            >
              <option value="week">This week</option>
              <option value="month">This month</option>
              <option value="year">This year</option>
            </select>
          </div>

          <div className="chart-legend">
            <span>
              <i className="legend-purple" />
              Membership activity
            </span>

            <span>
              <i className="legend-orange" />
              Registrations
            </span>
          </div>

          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend}>
                <CartesianGrid
                  stroke="#eeeef5"
                  strokeDasharray="4 5"
                  vertical={false}
                />

                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#8c8ca0', fontSize: 11 }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#8c8ca0', fontSize: 11 }}
                />

                <Tooltip />

                <Line
                  type="monotone"
                  dataKey="members"
                  name="Membership activity"
                  stroke="#6558DB"
                  strokeWidth={3}
                  dot={false}
                  activeDot={{ r: 6 }}
                />

                <Line
                  type="monotone"
                  dataKey="registrations"
                  name="Registrations"
                  stroke="#E6A45E"
                  strokeWidth={3}
                  dot={false}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* COMMUNITY DISTRIBUTION */}

        <article className="dashboard-panel category-panel">

          <div className="panel-heading">
            <div>
              <h2>Community distribution</h2>
              <p>Activity by category</p>
            </div>
          </div>

          <div className="pie-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="48%"
                  innerRadius={66}
                  outerRadius={94}
                  paddingAngle={4}
                >
                  {categoryData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index]}
                    />
                  ))}
                </Pie>

                <Tooltip
                  formatter={(value) => `${value}%`}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="category-legend">
            {categoryData.map((item, index) => (
              <div key={item.name}>
                <span>
                  <i
                    style={{
                      background: COLORS[index],
                    }}
                  />
                  {item.name}
                </span>

                <strong>{item.value}%</strong>
              </div>
            ))}
          </div>
        </article>

        {/* EVENT PARTICIPATION */}

        <article className="dashboard-panel bar-panel">

          <div className="panel-heading">
            <div>
              <h2>Event participation</h2>
              <p>Registrations across campus categories</p>
            </div>
          </div>

          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={eventData}>
                <CartesianGrid
                  stroke="#eeeef5"
                  strokeDasharray="4 5"
                  vertical={false}
                />

                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#8c8ca0', fontSize: 10 }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#8c8ca0', fontSize: 10 }}
                />

                <Tooltip />

                <Bar
                  dataKey="registrations"
                  name="Registrations"
                  fill="#7569DF"
                  radius={[7, 7, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* UPCOMING EVENTS */}

        <article className="dashboard-panel upcoming-panel">

          <div className="panel-heading">
            <div>
              <h2>Upcoming events</h2>
              <p>What's happening next</p>
            </div>

            <CalendarDays
              size={19}
              className="panel-heading-icon"
            />
          </div>

          <div className="upcoming-list">
            {upcomingEvents.map((event) => (
              <div
                className="upcoming-item"
                key={event.title}
              >
                <div className="event-date-box">
                  <strong>{event.day}</strong>
                  <span>{event.month}</span>
                </div>

                <div className="event-info">
                  <strong>{event.title}</strong>

                  <span>
                    {event.time} · {event.category}
                  </span>

                  <span className="event-location">
                    <MapPin size={12} />
                    {event.location}
                  </span>
                </div>

                <ArrowUpRight
                  size={16}
                  className="event-arrow"
                />
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* RECENT ACTIVITY */}

      <section className="dashboard-panel activity-panel">

        <div className="panel-heading">
          <div>
            <h2>Recent activity</h2>
            <p>
              A timeline of what's happening in your community
            </p>
          </div>

          <Activity
            size={20}
            className="panel-heading-icon"
          />
        </div>

        <div className="activity-timeline">
          {timelines.map((item, index) => (
            <div
              className="timeline-item"
              key={item.title}
            >
              <div className={`timeline-icon ${item.type}`}>
                {item.type === 'success' ? (
                  <CheckCircle2 size={17} />
                ) : item.type === 'event' ? (
                  <CalendarDays size={17} />
                ) : item.type === 'announcement' ? (
                  <BellIcon />
                ) : (
                  <ClipboardList size={17} />
                )}
              </div>

              <div className="timeline-copy">
                <strong>{item.title}</strong>
                <p>{item.detail}</p>
              </div>

              <span className="timeline-time">
                <Clock size={13} />
                {item.time}
              </span>

              {index !== timelines.length - 1 && (
                <span className="timeline-connector" />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* DEMO DATA NOTE */}

      <p className="demo-data-note">
        <Activity size={13} />
        Demonstration data for the ClubSphere portfolio preview.
        Live analytics will be connected to Supabase.
      </p>

    </div>
  )
}
