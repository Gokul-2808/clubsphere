
import { useMemo, useState } from 'react'
import {
  Search,
  FileText,
  Clock3,
  CheckCircle2,
  XCircle,
  CalendarDays,
  Building2,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Info,
  UserRound,
  Mail,
  MessageSquareText,
} from 'lucide-react'

const MEMBERSHIP_KEY = 'clubsphere-demo-memberships'
const STUDENT_KEY = 'clubsphere-demo-student-email'
const PROFILE_KEY = 'clubsphere-demo-student-profile'

function readApplications() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(MEMBERSHIP_KEY) || '[]'
    )

    if (Array.isArray(saved)) return saved
    if (Array.isArray(saved?.applications)) return saved.applications
    if (Array.isArray(saved?.memberships)) return saved.memberships
    if (Array.isArray(saved?.data)) return saved.data
    if (Array.isArray(saved?.items)) return saved.items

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

function getApplicationEmail(application) {
  return String(
    application.studentEmail ||
    application.email ||
    application.userEmail ||
    application.applicantEmail ||
    application.student_email ||
    application.student?.email ||
    ''
  ).trim().toLowerCase()
}

function getClubName(application) {
  const values = [
    application.clubName,
    application.clubTitle,
    application.club_name,
    application.club,
    application.clubDetails,
    application.organization,
  ]

  for (const value of values) {
    if (typeof value === 'string' && value.trim()) {
      return value.trim()
    }

    if (value && typeof value === 'object') {
      const name =
        value.name ||
        value.clubName ||
        value.title

      if (typeof name === 'string' && name.trim()) {
        return name.trim()
      }
    }
  }

  return 'Club Application'
}

function getStatusKey(application) {
  const rawStatus = String(
    application.status ||
    application.applicationStatus ||
    application.membershipStatus ||
    'Pending'
  ).trim().toLowerCase()

  if (
    ['approved', 'accepted', 'active', 'joined', 'confirmed'].includes(
      rawStatus
    )
  ) {
    return 'approved'
  }

  if (
    ['rejected', 'declined', 'denied'].includes(rawStatus)
  ) {
    return 'rejected'
  }

  if (
    [
      'pending',
      'under review',
      'under_review',
      'submitted',
      'awaiting approval',
    ].includes(rawStatus)
  ) {
    return 'pending'
  }

  return 'other'
}

function getStatusLabel(statusKey, application) {
  if (statusKey === 'approved') return 'Approved'
  if (statusKey === 'rejected') return 'Rejected'
  if (statusKey === 'pending') return 'Pending'

  return String(
    application.status ||
    application.applicationStatus ||
    'Other'
  )
}

function getApplicationDate(application) {
  return (
    application.appliedAt ||
    application.applicationDate ||
    application.submittedAt ||
    application.createdAt ||
    application.date ||
    ''
  )
}

function formatDate(value) {
  if (!value) return 'Not available'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Not available'
  }

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function getApplicationReason(application) {
  return (
    application.reason ||
    application.motivation ||
    application.message ||
    application.whyJoin ||
    application.applicationReason ||
    ''
  )
}

function getReviewNote(application) {
  return (
    application.reviewNote ||
    application.adminNote ||
    application.feedback ||
    application.remarks ||
    application.rejectionReason ||
    ''
  )
}

function loadStudentApplications() {
  const email = readStudentEmail()
  const allApplications = readApplications()

  if (!email) {
    return {
      email: '',
      applications: [],
    }
  }

  const applications = allApplications
    .filter(application => getApplicationEmail(application) === email)
    .map((application, index) => ({
      ...application,
      _localKey: String(
        application.id ||
        application._id ||
        `${getClubName(application)}-${index}`
      ),
      _statusKey: getStatusKey(application),
      _clubName: getClubName(application),
      _appliedDate: getApplicationDate(application),
    }))

  applications.sort((a, b) => {
    const dateA = new Date(a._appliedDate || 0).getTime()
    const dateB = new Date(b._appliedDate || 0).getTime()

    return dateB - dateA
  })

  return {
    email,
    applications,
  }
}

function StatusIcon({ status }) {
  if (status === 'approved') {
    return <CheckCircle2 size={15} />
  }

  if (status === 'rejected') {
    return <XCircle size={15} />
  }

  if (status === 'pending') {
    return <Clock3 size={15} />
  }

  return <Info size={15} />
}

export default function StudentApplications() {
  const [data, setData] = useState(loadStudentApplications)
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')
  const [expandedId, setExpandedId] = useState(null)

  const applications = data.applications

  const counts = useMemo(() => {
    return {
      all: applications.length,
      pending: applications.filter(
        item => item._statusKey === 'pending'
      ).length,
      approved: applications.filter(
        item => item._statusKey === 'approved'
      ).length,
      rejected: applications.filter(
        item => item._statusKey === 'rejected'
      ).length,
    }
  }, [applications])

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase()

    return applications.filter(application => {
      const matchesFilter =
        activeFilter === 'all' ||
        application._statusKey === activeFilter

      const searchableText = [
        application._clubName,
        application.category,
        application.department,
        application.role,
        application.status,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      const matchesSearch =
        !query || searchableText.includes(query)

      return matchesFilter && matchesSearch
    })
  }, [applications, activeFilter, search])

  function refreshApplications() {
    setData(loadStudentApplications())
    setExpandedId(null)
  }

  const filters = [
    { id: 'all', label: 'All Applications', count: counts.all },
    { id: 'pending', label: 'Pending', count: counts.pending },
    { id: 'approved', label: 'Approved', count: counts.approved },
    { id: 'rejected', label: 'Rejected', count: counts.rejected },
  ]

  return (
    <div className="student-applications">

      {/* PAGE HEADER */}

      <div className="student-applications-header">
        <div>
          <div className="student-applications-eyebrow">
            <FileText size={15} />
            MEMBERSHIP MANAGEMENT
          </div>

          <h1>My Applications</h1>

          <p>
            Track your club membership requests and stay updated
            on their approval status.
          </p>
        </div>

        <button
          type="button"
          className="student-applications-refresh"
          onClick={refreshApplications}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* EMAIL NOTICE */}

      {!data.email && (
        <div className="student-applications-notice">
          <Info size={19} />

          <div>
            <strong>Student email not found</strong>
            <p>
              Save your email in Student Profile to view
              applications linked to your account.
            </p>
          </div>
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div className="student-applications-stats">

        <div className="student-applications-stat-card">
          <div className="student-applications-stat-icon purple">
            <FileText size={20} />
          </div>

          <div>
            <span>Total Applications</span>
            <strong>{counts.all}</strong>
            <small>All submitted requests</small>
          </div>
        </div>

        <div className="student-applications-stat-card">
          <div className="student-applications-stat-icon amber">
            <Clock3 size={20} />
          </div>

          <div>
            <span>Pending</span>
            <strong>{counts.pending}</strong>
            <small>Awaiting review</small>
          </div>
        </div>

        <div className="student-applications-stat-card">
          <div className="student-applications-stat-icon green">
            <CheckCircle2 size={20} />
          </div>

          <div>
            <span>Approved</span>
            <strong>{counts.approved}</strong>
            <small>Accepted applications</small>
          </div>
        </div>

        <div className="student-applications-stat-card">
          <div className="student-applications-stat-icon red">
            <XCircle size={20} />
          </div>

          <div>
            <span>Rejected</span>
            <strong>{counts.rejected}</strong>
            <small>Not approved</small>
          </div>
        </div>

      </div>

      {/* APPLICATION LIST */}

      <section className="student-applications-section">

        <div className="student-applications-section-heading">
          <div>
            <h2>Application History</h2>
            <p>
              Your submitted club membership applications.
            </p>
          </div>

          <span className="student-applications-total">
            {filteredApplications.length} shown
          </span>
        </div>

        {/* SEARCH */}

        <div className="student-applications-toolbar">
          <div className="student-applications-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search by club name or category..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </div>
        </div>

        {/* FILTER TABS */}

        <div className="student-applications-filters">
          {filters.map(filter => (
            <button
              key={filter.id}
              type="button"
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

        {/* APPLICATION RECORDS */}

        {filteredApplications.length > 0 ? (
          <div className="student-applications-list">

            {filteredApplications.map(application => {
              const isExpanded =
                expandedId === application._localKey

              const statusLabel = getStatusLabel(
                application._statusKey,
                application
              )

              const reason = getApplicationReason(application)
              const reviewNote = getReviewNote(application)

              return (
                <article
                  className="student-applications-card"
                  key={application._localKey}
                >

                  <div className="student-applications-card-main">

                    <div className="student-applications-club-icon">
                      <Building2 size={21} />
                    </div>

                    <div className="student-applications-info">
                      <div className="student-applications-title-row">
                        <h3>{application._clubName}</h3>

                        <span
                          className={`student-applications-status ${application._statusKey}`}
                        >
                          <StatusIcon
                            status={application._statusKey}
                          />
                          {statusLabel}
                        </span>
                      </div>

                      <div className="student-applications-meta">
                        {application.category && (
                          <span>
                            {application.category}
                          </span>
                        )}

                        {application.department && (
                          <span>
                            {application.department}
                          </span>
                        )}

                        <span>
                          <CalendarDays size={13} />
                          Applied {formatDate(application._appliedDate)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="student-applications-details-button"
                      onClick={() =>
                        setExpandedId(
                          isExpanded ? null : application._localKey
                        )
                      }
                      aria-expanded={isExpanded}
                    >
                      {isExpanded ? 'Hide Details' : 'View Details'}

                      {isExpanded ? (
                        <ChevronUp size={16} />
                      ) : (
                        <ChevronDown size={16} />
                      )}
                    </button>

                  </div>

                  {/* EXPANDED DETAILS */}

                  {isExpanded && (
                    <div className="student-applications-expanded">

                      <div className="student-applications-detail-grid">

                        <div>
                          <span>
                            <UserRound size={14} />
                            Applicant Name
                          </span>

                          <strong>
                            {application.studentName ||
                              application.name ||
                              'Not available'}
                          </strong>
                        </div>

                        <div>
                          <span>
                            <Mail size={14} />
                            Email
                          </span>

                          <strong>
                            {getApplicationEmail(application) ||
                              'Not available'}
                          </strong>
                        </div>

                        <div>
                          <span>
                            <CalendarDays size={14} />
                            Application Date
                          </span>

                          <strong>
                            {formatDate(application._appliedDate)}
                          </strong>
                        </div>

                        <div>
                          <span>
                            <Clock3 size={14} />
                            Last Updated
                          </span>

                          <strong>
                            {formatDate(
                              application.updatedAt ||
                              application.reviewedAt ||
                              application.approvedAt
                            )}
                          </strong>
                        </div>

                      </div>

                      {reason && (
                        <div className="student-applications-note">
                          <span>
                            <MessageSquareText size={14} />
                            Application Message
                          </span>

                          <p>{reason}</p>
                        </div>
                      )}

                      {reviewNote && (
                        <div className="student-applications-review-note">
                          <span>Club Review / Feedback</span>
                          <p>{reviewNote}</p>
                        </div>
                      )}

                      {!reason && !reviewNote && (
                        <p className="student-applications-no-extra">
                          No additional application notes are available.
                        </p>
                      )}

                    </div>
                  )}

                </article>
              )
            })}

          </div>
        ) : (
          <div className="student-applications-empty">
            <div className="student-applications-empty-icon">
              <FileText size={29} />
            </div>

            <h3>
              {applications.length === 0
                ? 'No applications found'
                : 'No matching applications'}
            </h3>

            <p>
              {applications.length === 0
                ? 'Your club membership applications will appear here after you submit a request.'
                : 'Try another search term or select a different status filter.'}
            </p>

            {applications.length > 0 && (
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

      <div className="student-applications-footer">
        <Info size={16} />

        <p>
          Application statuses are read from the club membership
          records stored in this browser. Changes made by a Club
          Admin will appear here after refreshing the page.
        </p>
      </div>

    </div>
  )
}
