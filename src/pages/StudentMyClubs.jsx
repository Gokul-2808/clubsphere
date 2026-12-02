
import { useMemo, useState } from 'react'
import {
  ArrowUpRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Info,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  UsersRound,
} from 'lucide-react'

const MEMBERSHIP_KEY = 'clubsphere-demo-memberships'
const MEMBERS_KEY = 'clubsphere-demo-members'
const STUDENT_KEY = 'clubsphere-demo-student-email'
const PROFILE_KEY = 'clubsphere-demo-student-profile'

function readArray(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]')

    if (Array.isArray(parsed)) return parsed

    if (Array.isArray(parsed?.applications)) return parsed.applications
    if (Array.isArray(parsed?.members)) return parsed.members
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

function getText(...values) {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) {
      return value.trim()
    }

    if (typeof value === 'number') {
      return String(value)
    }

    if (value && typeof value === 'object') {
      const nested =
        value.name ||
        value.clubName ||
        value.title ||
        value.clubTitle

      if (typeof nested === 'string' && nested.trim()) {
        return nested.trim()
      }
    }
  }

  return ''
}

function getStatus(record) {
  return String(
    record.status ||
    record.applicationStatus ||
    record.membershipStatus ||
    'Pending'
  ).trim().toLowerCase()
}

function isApproved(status) {
  return [
    'approved',
    'accepted',
    'active',
    'joined',
    'confirmed',
  ].includes(status)
}

function isPending(status) {
  return [
    'pending',
    'under review',
    'under_review',
    'submitted',
  ].includes(status)
}

function getClubName(record) {
  return getText(
    record.clubName,
    record.clubTitle,
    record.club_name,
    record.club,
    record.clubDetails,
    record.organization
  )
}

function getClubId(record, clubName) {
  return getText(
    record.clubId,
    record.club_id,
    record.clubDetails?.id,
    record.club?.id,
    clubName
  )
}

function getStudentEmail(record) {
  return String(
    record.studentEmail ||
    record.email ||
    record.userEmail ||
    ''
  ).trim().toLowerCase()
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

function getInitials(name) {
  return String(name || 'Club')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('')
}

function loadStudentClubs() {
  const email = readStudentEmail()
  const memberships = readArray(MEMBERSHIP_KEY)
  const members = readArray(MEMBERS_KEY)

  if (!email) {
    return {
      email: '',
      clubs: [],
      applications: [],
    }
  }

  const applications = memberships.filter(
    record => getStudentEmail(record) === email
  )

  const studentMemberRecords = members.filter(
    record => getStudentEmail(record) === email
  )

  const clubsMap = new Map()

  function addClub(record, source) {
    const clubName = getClubName(record)

    if (!clubName) return

    const status = getStatus(record)

    if (source === 'application' && !isApproved(status)) {
      return
    }

    if (
      source === 'member' &&
      status &&
      !isApproved(status)
    ) {
      return
    }

    const clubId = getClubId(record, clubName)
    const key = String(clubId || clubName).toLowerCase()

    const existing = clubsMap.get(key)

    const clubData = {
      id: key,
      name: clubName,
      category: getText(
        record.category,
        record.clubCategory,
        record.department,
        'Campus Club'
      ),
      description: getText(
        record.clubDescription,
        record.description,
        record.about
      ),
      role: getText(
        record.role,
        record.memberRole,
        record.position,
        'Member'
      ),
      joinedAt: getText(
        record.joinedAt,
        record.approvedAt,
        record.membershipDate,
        record.createdAt,
        record.appliedAt
      ),
      email: getStudentEmail(record),
    }

    if (!existing) {
      clubsMap.set(key, clubData)
      return
    }

    clubsMap.set(key, {
      ...existing,
      category:
        existing.category === 'Campus Club'
          ? clubData.category
          : existing.category,
      description: existing.description || clubData.description,
      role:
        existing.role === 'Member'
          ? clubData.role
          : existing.role,
      joinedAt: existing.joinedAt || clubData.joinedAt,
    })
  }

  applications.forEach(record => addClub(record, 'application'))
  studentMemberRecords.forEach(record => addClub(record, 'member'))

  return {
    email,
    clubs: Array.from(clubsMap.values()),
    applications,
  }
}

export default function StudentMyClubs() {
  const [data, setData] = useState(loadStudentClubs)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedClubId, setSelectedClubId] = useState(null)

  const refreshData = () => {
    setData(loadStudentClubs())
    setSelectedClubId(null)
  }

  const pendingApplications = data.applications.filter(
    record => isPending(getStatus(record))
  )

  const rejectedApplications = data.applications.filter(
    record => getStatus(record) === 'rejected'
  )

  const categories = useMemo(() => {
    const values = data.clubs
      .map(club => club.category)
      .filter(Boolean)

    return ['All', ...new Set(values)]
  }, [data.clubs])

  const filteredClubs = useMemo(() => {
    const query = search.trim().toLowerCase()

    return data.clubs.filter(club => {
      const matchesSearch =
        !query ||
        club.name.toLowerCase().includes(query) ||
        club.category.toLowerCase().includes(query) ||
        club.role.toLowerCase().includes(query)

      const matchesCategory =
        selectedCategory === 'All' ||
        club.category === selectedCategory

      return matchesSearch && matchesCategory
    })
  }, [data.clubs, search, selectedCategory])

  const selectedClub = filteredClubs.find(
    club => club.id === selectedClubId
  )

  return (
    <div className="student-my-clubs">

      {/* PAGE HEADER */}

      <div className="student-my-clubs-header">
        <div>
          <div className="student-my-clubs-eyebrow">
            <Sparkles size={15} />
            STUDENT COMMUNITY
          </div>

          <h1>My Clubs</h1>

          <p>
            Your campus communities, memberships and club
            connections in one place.
          </p>
        </div>

        <button
          type="button"
          className="student-my-clubs-refresh"
          onClick={refreshData}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* EMAIL NOTICE */}

      {!data.email && (
        <div className="student-my-clubs-notice">
          <Info size={19} />

          <div>
            <strong>Student email not found</strong>
            <p>
              Save your email in Student Profile to view
              memberships linked to your account.
            </p>
          </div>
        </div>
      )}

      {/* STATISTICS */}

      <div className="student-my-clubs-stats">

        <div className="student-my-clubs-stat-card">
          <div className="student-my-clubs-stat-icon purple">
            <Building2 size={20} />
          </div>

          <div>
            <span>Joined Clubs</span>
            <strong>{data.clubs.length}</strong>
            <small>Approved memberships</small>
          </div>
        </div>

        <div className="student-my-clubs-stat-card">
          <div className="student-my-clubs-stat-icon amber">
            <Clock3 size={20} />
          </div>

          <div>
            <span>Pending Applications</span>
            <strong>{pendingApplications.length}</strong>
            <small>Awaiting club approval</small>
          </div>
        </div>

        <div className="student-my-clubs-stat-card">
          <div className="student-my-clubs-stat-icon green">
            <CheckCircle2 size={20} />
          </div>

          <div>
            <span>Approved Applications</span>
            <strong>
              {
                data.applications.filter(record =>
                  isApproved(getStatus(record))
                ).length
              }
            </strong>
            <small>Successfully approved</small>
          </div>
        </div>

        <div className="student-my-clubs-stat-card">
          <div className="student-my-clubs-stat-icon blue">
            <UsersRound size={20} />
          </div>

          <div>
            <span>Total Applications</span>
            <strong>{data.applications.length}</strong>
            <small>Membership requests</small>
          </div>
        </div>

      </div>

      {/* MEMBERSHIP SECTION */}

      <section className="student-my-clubs-section">

        <div className="student-my-clubs-section-heading">
          <div>
            <h2>Your Communities</h2>
            <p>
              Clubs you are currently a member of.
            </p>
          </div>

          <span className="student-my-clubs-count">
            {data.clubs.length} clubs
          </span>
        </div>

        {/* SEARCH AND FILTER */}

        <div className="student-my-clubs-toolbar">

          <div className="student-my-clubs-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search your clubs..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </div>

          <select
            value={selectedCategory}
            onChange={event => setSelectedCategory(event.target.value)}
            aria-label="Filter clubs by category"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === 'All' ? 'All Categories' : category}
              </option>
            ))}
          </select>

        </div>

        {/* CLUB CARDS */}

        {filteredClubs.length > 0 ? (
          <div className="student-my-clubs-grid">

            {filteredClubs.map(club => (
              <article
                key={club.id}
                className={`student-my-clubs-card ${
                  selectedClubId === club.id ? 'selected' : ''
                }`}
              >

                <div className="student-my-clubs-card-top">
                  <div className="student-my-clubs-avatar">
                    {getInitials(club.name)}
                  </div>

                  <span className="student-my-clubs-approved">
                    <CheckCircle2 size={13} />
                    Approved
                  </span>
                </div>

                <span className="student-my-clubs-category">
                  {club.category}
                </span>

                <h3>{club.name}</h3>

                <p className="student-my-clubs-description">
                  {club.description ||
                    'You are a member of this campus community.'}
                </p>

                <div className="student-my-clubs-card-meta">
                  <div>
                    <ShieldCheck size={15} />
                    <span>{club.role}</span>
                  </div>

                  <div>
                    <CalendarDays size={15} />
                    <span>
                      Joined {formatDate(club.joinedAt)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  className="student-my-clubs-view-button"
                  onClick={() =>
                    setSelectedClubId(
                      selectedClubId === club.id ? null : club.id
                    )
                  }
                >
                  {selectedClubId === club.id
                    ? 'Close Details'
                    : 'View Details'}

                  <ArrowUpRight size={16} />
                </button>

              </article>
            ))}

          </div>
        ) : (
          <div className="student-my-clubs-empty">
            <div className="student-my-clubs-empty-icon">
              <Building2 size={30} />
            </div>

            <h3>
              {data.clubs.length === 0
                ? 'No joined clubs yet'
                : 'No matching clubs found'}
            </h3>

            <p>
              {data.clubs.length === 0
                ? 'When a club administrator approves your membership application, the club will appear here.'
                : 'Try changing your search text or category filter.'}
            </p>

            {data.clubs.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setSelectedCategory('All')
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        )}

      </section>

      {/* SELECTED CLUB DETAILS */}

      {selectedClub && (
        <section className="student-my-clubs-details">

          <div className="student-my-clubs-details-heading">
            <div>
              <span>MEMBERSHIP DETAILS</span>
              <h2>{selectedClub.name}</h2>
            </div>

            <button
              type="button"
              onClick={() => setSelectedClubId(null)}
              aria-label="Close club details"
            >
              ×
            </button>
          </div>

          <div className="student-my-clubs-details-grid">

            <div>
              <span>Membership Status</span>
              <strong>
                <CheckCircle2 size={16} />
                Active
              </strong>
            </div>

            <div>
              <span>Your Club Role</span>
              <strong>{selectedClub.role}</strong>
            </div>

            <div>
              <span>Club Category</span>
              <strong>{selectedClub.category}</strong>
            </div>

            <div>
              <span>Joining Date</span>
              <strong>{formatDate(selectedClub.joinedAt)}</strong>
            </div>

          </div>

          {selectedClub.description && (
            <p className="student-my-clubs-details-description">
              {selectedClub.description}
            </p>
          )}

        </section>
      )}

      {/* APPLICATION TRACKER */}

      <section className="student-my-clubs-applications">

        <div className="student-my-clubs-section-heading">
          <div>
            <h2>Application Tracker</h2>
            <p>
              Check the status of your club membership requests.
            </p>
          </div>

          <span className="student-my-clubs-count">
            {data.applications.length} requests
          </span>
        </div>

        {data.applications.length > 0 ? (
          <div className="student-my-clubs-application-list">

            {data.applications.map((application, index) => {
              const status = getStatus(application)
              const approved = isApproved(status)
              const pending = isPending(status)

              const displayStatus = approved
                ? 'Approved'
                : pending
                  ? 'Pending'
                  : status.charAt(0).toUpperCase() + status.slice(1)

              return (
                <div
                  className="student-my-clubs-application-row"
                  key={
                    application.id ||
                    application._id ||
                    `${getClubName(application)}-${index}`
                  }
                >

                  <div className="student-my-clubs-application-icon">
                    <Building2 size={19} />
                  </div>

                  <div className="student-my-clubs-application-info">
                    <strong>
                      {getClubName(application) || 'Club Application'}
                    </strong>

                    <span>
                      Submitted{' '}
                      {formatDate(
                        application.appliedAt ||
                        application.createdAt ||
                        application.submittedAt
                      )}
                    </span>
                  </div>

                  <span
                    className={`student-my-clubs-status ${
                      approved
                        ? 'approved'
                        : pending
                          ? 'pending'
                          : status === 'rejected'
                            ? 'rejected'
                            : 'other'
                    }`}
                  >
                    {displayStatus}
                  </span>

                </div>
              )
            })}

          </div>
        ) : (
          <div className="student-my-clubs-no-applications">
            <Clock3 size={22} />

            <p>
              No membership applications are linked to this email yet.
            </p>
          </div>
        )}

        {rejectedApplications.length > 0 && (
          <p className="student-my-clubs-rejected-note">
            You have {rejectedApplications.length} rejected application
            {rejectedApplications.length > 1 ? 's' : ''}.
          </p>
        )}

      </section>

      {/* FOOTER NOTE */}

      <div className="student-my-clubs-footer-note">
        <Info size={16} />

        <p>
          Membership information is currently loaded from this
          browser's local storage. It is not yet synchronized
          with a shared server.
        </p>
      </div>

    </div>
  )
}
