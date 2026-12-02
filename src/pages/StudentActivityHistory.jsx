
import { useMemo, useState } from 'react'
import {
  Activity,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock3,
  FileText,
  Info,
  MapPin,
  RefreshCw,
  Search,
  Ticket,
  UsersRound,
  XCircle,
} from 'lucide-react'

const REGISTRATION_KEY = 'clubsphere-demo-registrations'
const MEMBERSHIP_KEY = 'clubsphere-demo-memberships'
const STUDENT_KEY = 'clubsphere-demo-student-email'
const PROFILE_KEY = 'clubsphere-demo-student-profile'

function readArray(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]')

    if (Array.isArray(parsed)) return parsed
    if (Array.isArray(parsed?.registrations)) return parsed.registrations
    if (Array.isArray(parsed?.applications)) return parsed.applications
    if (Array.isArray(parsed?.memberships)) return parsed.memberships
    if (Array.isArray(parsed?.data)) return parsed.data
    if (Array.isArray(parsed?.items)) return parsed.items

    return []
  } catch {
    return []
  }
}

function readStudentEmail() {
  try {
    const savedEmail = localStorage.getItem(STUDENT_KEY)

    if (savedEmail?.trim()) {
      return savedEmail.trim().toLowerCase()
    }

    const profile = JSON.parse(
      localStorage.getItem(PROFILE_KEY) || '{}'
    )

    return String(profile.email || '').trim().toLowerCase()
  } catch {
    return ''
  }
}

function getEmail(record) {
  return String(
    record.studentEmail ||
    record.email ||
    record.userEmail ||
    record.applicantEmail ||
    record.student_email ||
    record.student?.email ||
    ''
  ).trim().toLowerCase()
}

function getApplicationStatus(record) {
  return String(
    record.status ||
    record.applicationStatus ||
    record.membershipStatus ||
    'Pending'
  ).trim().toLowerCase()
}

function getClubName(record) {
  const values = [
    record.clubName,
    record.clubTitle,
    record.club_name,
    record.club,
    record.clubDetails,
    record.organization,
  ]

  for (const value of values) {
    if (typeof value === 'string' && value.trim()) {
      return value.trim()
    }

    if (value && typeof value === 'object') {
      const name = value.name || value.clubName || value.title

      if (typeof name === 'string' && name.trim()) {
        return name.trim()
      }
    }
  }

  return 'Club membership application'
}

function parseDate(value) {
  if (!value) return null

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value
  }

  if (typeof value === 'number') {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? null : date
  }

  const text = String(value).trim()

  const isoMatch = text.match(
    /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s].*)?$/
  )

  if (isoMatch) {
    const date = new Date(
      Number(isoMatch[1]),
      Number(isoMatch[2]) - 1,
      Number(isoMatch[3])
    )

    return Number.isNaN(date.getTime()) ? null : date
  }

  const localMatch = text.match(
    /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/
  )

  if (localMatch) {
    const date = new Date(
      Number(localMatch[3]),
      Number(localMatch[2]) - 1,
      Number(localMatch[1])
    )

    return Number.isNaN(date.getTime()) ? null : date
  }

  const date = new Date(text)

  return Number.isNaN(date.getTime()) ? null : date
}

function formatDate(date) {
  if (!date) return 'Date not available'

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatDateTime(date) {
  if (!date) return 'Date not available'

  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function getMembershipActivity(record, index) {
  const status = getApplicationStatus(record)

  const approved = [
    'approved',
    'accepted',
    'active',
    'joined',
    'confirmed',
  ].includes(status)

  const rejected = [
    'rejected',
    'declined',
    'denied',
  ].includes(status)

  const dateValue = approved
    ? record.approvedAt ||
      record.reviewedAt ||
      record.updatedAt ||
      record.appliedAt ||
      record.createdAt
    : rejected
      ? record.reviewedAt ||
        record.rejectedAt ||
        record.updatedAt ||
        record.appliedAt ||
        record.createdAt
      : record.appliedAt ||
        record.applicationDate ||
        record.submittedAt ||
        record.createdAt ||
        record.date

  const date = parseDate(dateValue)

  if (!date) return null

  let title = 'Membership application submitted'
  let statusLabel = 'Pending'
  let iconType = 'membership'
  let description = 'Your club membership request is awaiting review.'

  if (approved) {
    title = 'Membership application approved'
    statusLabel = 'Approved'
    iconType = 'approved'
    description = `Your application to join ${getClubName(record)} was approved.`
  } else if (rejected) {
    title = 'Membership application rejected'
    statusLabel = 'Rejected'
    iconType = 'rejected'
    description = `Your application to join ${getClubName(record)} was rejected.`
  }

  return {
    id: String(
      record.id ||
      record._id ||
      `membership-${index}`
    ),
    type: 'membership',
    iconType,
    title,
    subtitle: getClubName(record),
    description,
    status: statusLabel,
    date,
    dateLabel: formatDateTime(date),
    extra: {
      department: record.department || '',
      applicantName: record.studentName || record.name || '',
      reviewNote:
        record.reviewNote ||
        record.adminNote ||
        record.feedback ||
        record.remarks ||
        record.rejectionReason ||
        '',
    },
  }
}

function getRegistrationActivity(record, index) {
  const attendanceStatus = String(
    record.attendanceStatus || ''
  ).trim().toLowerCase()

  const isPresent = attendanceStatus === 'present'
  const isAbsent = attendanceStatus === 'absent'

  const dateValue = isPresent
    ? record.checkedInAt ||
      record.attendanceUpdatedAt ||
      record.registeredAt ||
      record.createdAt
    : isAbsent
      ? record.attendanceUpdatedAt ||
        record.checkedInAt ||
        record.registeredAt ||
        record.createdAt
      : record.registeredAt ||
        record.registrationDate ||
        record.createdAt ||
        record.date

  const date = parseDate(dateValue)

  if (!date) return null

  const eventTitle =
    record.eventTitle ||
    record.title ||
    record.eventName ||
    'Campus event'

  let title = 'Event registration'
  let iconType = 'event'
  let statusLabel = record.status || 'Registered'
  let description = `You registered for ${eventTitle}.`

  if (isPresent) {
    title = 'Event attendance recorded'
    iconType = 'attendance'
    statusLabel = 'Present'
    description = `Your attendance at ${eventTitle} was marked present.`
  } else if (isAbsent) {
    title = 'Event attendance updated'
    iconType = 'rejected'
    statusLabel = 'Absent'
    description = `Your attendance at ${eventTitle} was marked absent.`
  }

  return {
    id: String(
      record.id ||
      record._id ||
      `registration-${index}`
    ),
    type: isPresent || isAbsent ? 'attendance' : 'event',
    iconType,
    title,
    subtitle: eventTitle,
    description,
    status: statusLabel,
    date,
    dateLabel: formatDateTime(date),
    extra: {
      eventDate: record.eventDate || '',
      eventTime: record.eventTime || '',
      venue: record.eventVenue || record.venue || '',
      category: record.eventCategory || record.category || '',
      ticketId: record.ticketId || '',
      department: record.department || '',
    },
  }
}

function loadActivityHistory() {
  const email = readStudentEmail()

  if (!email) {
    return {
      email: '',
      activities: [],
    }
  }

  const registrations = readArray(REGISTRATION_KEY)
  const memberships = readArray(MEMBERSHIP_KEY)

  const studentRegistrations = registrations.filter(
    record => getEmail(record) === email
  )

  const studentMemberships = memberships.filter(
    record => getEmail(record) === email
  )

  const eventActivities = studentRegistrations
    .map(getRegistrationActivity)
    .filter(Boolean)

  const membershipActivities = studentMemberships
    .map(getMembershipActivity)
    .filter(Boolean)

  const activities = [
    ...eventActivities,
    ...membershipActivities,
  ].sort((a, b) => b.date.getTime() - a.date.getTime())

  return {
    email,
    activities,
  }
}

function getActivityIcon(type) {
  switch (type) {
    case 'event':
      return <Ticket size={19} />

    case 'attendance':
      return <CheckCircle2 size={19} />

    case 'membership':
      return <FileText size={19} />

    case 'approved':
      return <CheckCircle2 size={19} />

    case 'rejected':
      return <XCircle size={19} />

    default:
      return <Activity size={19} />
  }
}

function getMonthHeading(date) {
  return date.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  })
}

function getActivityDateKey(date) {
  return `${date.getFullYear()}-${date.getMonth()}`
}

function getActivityMonthGroups(activities) {
  const groups = new Map()

  activities.forEach(activity => {
    const key = getActivityDateKey(activity.date)

    if (!groups.has(key)) {
      groups.set(key, {
        title: getMonthHeading(activity.date),
        activities: [],
      })
    }

    groups.get(key).activities.push(activity)
  })

  return Array.from(groups.values())
}

export default function StudentActivityHistory() {
  const [data, setData] = useState(loadActivityHistory)
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')
  const [expandedId, setExpandedId] = useState(null)

  const activities = data.activities

  const counts = useMemo(() => ({
    all: activities.length,
    events: activities.filter(
      activity => activity.type === 'event'
    ).length,
    attendance: activities.filter(
      activity => activity.type === 'attendance'
    ).length,
    memberships: activities.filter(
      activity => activity.type === 'membership'
    ).length,
  }), [activities])

  const filteredActivities = useMemo(() => {
    const query = search.trim().toLowerCase()

    return activities.filter(activity => {
      const matchesFilter =
        activeFilter === 'all' ||
        activity.type === activeFilter

      const searchableText = [
        activity.title,
        activity.subtitle,
        activity.description,
        activity.status,
        activity.extra?.category,
        activity.extra?.venue,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return (
        matchesFilter &&
        (!query || searchableText.includes(query))
      )
    })
  }, [activities, activeFilter, search])

  const monthGroups = useMemo(
    () => getActivityMonthGroups(filteredActivities),
    [filteredActivities]
  )

  function refreshHistory() {
    setData(loadActivityHistory())
    setExpandedId(null)
  }

  const filters = [
    {
      id: 'all',
      label: 'All Activities',
      count: counts.all,
    },
    {
      id: 'event',
      label: 'Event Registrations',
      count: counts.events,
    },
    {
      id: 'attendance',
      label: 'Attendance',
      count: counts.attendance,
    },
    {
      id: 'membership',
      label: 'Club Applications',
      count: counts.memberships,
    },
  ]

  return (
    <div className="student-activity">

      {/* PAGE HEADER */}

      <div className="student-activity-header">
        <div>
          <div className="student-activity-eyebrow">
            <Activity size={15} />
            STUDENT ENGAGEMENT
          </div>

          <h1>Activity History</h1>

          <p>
            Keep track of your campus participation, event
            registrations and club membership journey.
          </p>
        </div>

        <button
          type="button"
          className="student-activity-refresh"
          onClick={refreshHistory}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* EMAIL NOTICE */}

      {!data.email && (
        <div className="student-activity-notice">
          <Info size={19} />

          <div>
            <strong>Student email not found</strong>
            <p>
              Save your email in Student Profile to view
              your activity records.
            </p>
          </div>
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div className="student-activity-stats">

        <div className="student-activity-stat-card">
          <div className="student-activity-stat-icon purple">
            <Activity size={20} />
          </div>

          <div>
            <span>Total Activities</span>
            <strong>{counts.all}</strong>
            <small>Recorded activities</small>
          </div>
        </div>

        <div className="student-activity-stat-card">
          <div className="student-activity-stat-icon blue">
            <Ticket size={20} />
          </div>

          <div>
            <span>Event Registrations</span>
            <strong>{counts.events}</strong>
            <small>Event sign-ups</small>
          </div>
        </div>

        <div className="student-activity-stat-card">
          <div className="student-activity-stat-icon green">
            <CheckCircle2 size={20} />
          </div>

          <div>
            <span>Attendance Records</span>
            <strong>{counts.attendance}</strong>
            <small>Present or absent updates</small>
          </div>
        </div>

        <div className="student-activity-stat-card">
          <div className="student-activity-stat-icon amber">
            <UsersRound size={20} />
          </div>

          <div>
            <span>Club Applications</span>
            <strong>{counts.memberships}</strong>
            <small>Membership requests</small>
          </div>
        </div>

      </div>

      {/* ACTIVITY HISTORY SECTION */}

      <section className="student-activity-section">

        <div className="student-activity-section-heading">
          <div>
            <h2>Your Timeline</h2>
            <p>
              Your recorded campus activities, newest first.
            </p>
          </div>

          <span className="student-activity-count">
            {filteredActivities.length} records
          </span>
        </div>

        {/* SEARCH */}

        <div className="student-activity-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search activities, events or clubs..."
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
        </div>

        {/* FILTER BUTTONS */}

        <div className="student-activity-filters">
          {filters.map(filter => (
            <button
              type="button"
              key={filter.id}
              className={
                activeFilter === filter.id ? 'active' : ''
              }
              onClick={() => setActiveFilter(filter.id)}
            >
              {filter.label}
              <span>{filter.count}</span>
            </button>
          ))}
        </div>

        {/* TIMELINE */}

        {filteredActivities.length > 0 ? (
          <div className="student-activity-timeline">

            {monthGroups.map((group, groupIndex) => (
              <section
                className="student-activity-month-group"
                key={`${group.title}-${groupIndex}`}
              >

                <div className="student-activity-month-heading">
                  <CalendarDays size={16} />
                  <h3>{group.title}</h3>
                </div>

                <div className="student-activity-month-list">

                  {group.activities.map(activity => {
                    const isExpanded =
                      expandedId === activity.id

                    return (
                      <article
                        className="student-activity-item"
                        key={`${activity.type}-${activity.id}`}
                      >

                        <div
                          className={`student-activity-item-icon ${activity.iconType}`}
                        >
                          {getActivityIcon(activity.iconType)}
                        </div>

                        <div className="student-activity-item-content">

                          <div className="student-activity-item-top">
                            <div>
                              <h4>{activity.title}</h4>
                              <strong>{activity.subtitle}</strong>
                            </div>

                            <span
                              className={`student-activity-status ${activity.iconType}`}
                            >
                              {activity.status}
                            </span>
                          </div>

                          <p className="student-activity-description">
                            {activity.description}
                          </p>

                          <div className="student-activity-item-bottom">
                            <span>
                              <Clock3 size={13} />
                              {activity.dateLabel}
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                setExpandedId(
                                  isExpanded ? null : activity.id
                                )
                              }
                              aria-expanded={isExpanded}
                            >
                              {isExpanded
                                ? 'Hide Details'
                                : 'View Details'}

                              {isExpanded ? (
                                <ChevronUp size={15} />
                              ) : (
                                <ChevronDown size={15} />
                              )}
                            </button>
                          </div>

                          {isExpanded && (
                            <div className="student-activity-details">

                              {activity.extra?.category && (
                                <div>
                                  <span>Category</span>
                                  <strong>
                                    {activity.extra.category}
                                  </strong>
                                </div>
                              )}

                              {activity.extra?.department && (
                                <div>
                                  <span>Department</span>
                                  <strong>
                                    {activity.extra.department}
                                  </strong>
                                </div>
                              )}

                              {activity.extra?.eventDate && (
                                <div>
                                  <span>Event Date</span>
                                  <strong>
                                    {formatDate(
                                      parseDate(activity.extra.eventDate)
                                    )}
                                  </strong>
                                </div>
                              )}

                              {activity.extra?.eventTime && (
                                <div>
                                  <span>Event Time</span>
                                  <strong>
                                    {activity.extra.eventTime}
                                  </strong>
                                </div>
                              )}

                              {activity.extra?.venue && (
                                <div>
                                  <span>
                                    <MapPin size={13} />
                                    Venue
                                  </span>
                                  <strong>
                                    {activity.extra.venue}
                                  </strong>
                                </div>
                              )}

                              {activity.extra?.ticketId && (
                                <div>
                                  <span>Ticket ID</span>
                                  <strong>
                                    {activity.extra.ticketId}
                                  </strong>
                                </div>
                              )}

                              {activity.extra?.reviewNote && (
                                <div className="student-activity-review">
                                  <span>Club Feedback</span>
                                  <strong>
                                    {activity.extra.reviewNote}
                                  </strong>
                                </div>
                              )}

                              {!activity.extra?.category &&
                                !activity.extra?.department &&
                                !activity.extra?.eventDate &&
                                !activity.extra?.eventTime &&
                                !activity.extra?.venue &&
                                !activity.extra?.ticketId &&
                                !activity.extra?.reviewNote && (
                                  <p>
                                    No additional details are available
                                    for this activity.
                                  </p>
                                )}

                            </div>
                          )}

                        </div>

                      </article>
                    )
                  })}

                </div>

              </section>
            ))}

          </div>
        ) : (
          <div className="student-activity-empty">
            <div className="student-activity-empty-icon">
              <Activity size={29} />
            </div>

            <h3>
              {activities.length === 0
                ? 'No activity recorded yet'
                : 'No matching activities'}
            </h3>

            <p>
              {activities.length === 0
                ? 'Your event registrations, attendance updates and club applications will appear here.'
                : 'Try another search term or choose a different activity filter.'}
            </p>

            {activities.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setActiveFilter('all')
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        )}

      </section>

      {/* FOOTER INFORMATION */}

      <div className="student-activity-footer">
        <Info size={16} />

        <p>
          This timeline is generated from the current registration
          and membership records saved in this browser. It is not
          a permanent audit log of every status change.
        </p>
      </div>

    </div>
  )
}
