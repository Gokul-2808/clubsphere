
import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/useAuth'

import {
  Search,
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  Check,
  X,
  Mail,
  GraduationCap,
  CalendarDays,
  ClipboardList,
  RefreshCw,
  Info,
} from 'lucide-react'

// ==========================================
// HELPERS
// ==========================================

function formatDate(value) {
  if (!value) return 'Date unavailable'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable'
  }

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function formatStatus(status) {
  const value = String(status || 'pending').toLowerCase()

  return value.charAt(0).toUpperCase() + value.slice(1)
}

function getInitials(name) {
  if (!name) return 'ST'

  return name
    .trim()
    .split(/\s+/)
    .map(word => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function StatusBadge({ status }) {
  const formattedStatus = formatStatus(status)

  return (
    <span
      className={`membership-status ${formattedStatus.toLowerCase()}`}
    >
      <span />
      {formattedStatus}
    </span>
  )
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function ClubMemberships() {
  const { user } = useAuth()

  const userId = user?.id

  const [applications, setApplications] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)

  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')

  // ==========================================
  // FETCH MEMBERSHIP APPLICATIONS
  // ==========================================

  async function fetchApplications() {
    if (!userId) {
      setApplications([])
      setLoadError('Please sign in to access membership requests.')
      setLoading(false)
      return
    }

    setLoading(true)
    setLoadError('')

    try {
      /*
       * The memberships SELECT RLS policy restricts
       * the returned records to:
       * - applications belonging to the current user
       * - applications for clubs managed by this admin
       * - applications visible to super admins
       *
       * This page is protected for club_admin users.
       */

      const { data: membershipRows, error: membershipError } =
        await supabase
          .from('memberships')
          .select(`
            id,
            club_id,
            user_id,
            status,
            application_message,
            applied_at
          `)
          .order('applied_at', { ascending: false })

      if (membershipError) {
        throw membershipError
      }

      const memberships = membershipRows || []

      if (memberships.length === 0) {
        setApplications([])
        setLoading(false)
        return
      }

      const studentIds = [
        ...new Set(memberships.map(item => item.user_id)),
      ]

      const clubIds = [
        ...new Set(memberships.map(item => item.club_id)),
      ]

      // Fetch applicant profiles.

      const { data: profileRows, error: profileError } =
        await supabase
          .from('profiles')
          .select(`
            id,
            full_name,
            email,
            department,
            academic_year
          `)
          .in('id', studentIds)

      if (profileError) {
        throw profileError
      }

      // Fetch club names.

      const { data: clubRows, error: clubError } =
        await supabase
          .from('clubs')
          .select('id, name')
          .in('id', clubIds)

      if (clubError) {
        throw clubError
      }

      const profileMap = new Map(
        (profileRows || []).map(profile => [
          profile.id,
          profile,
        ])
      )

      const clubMap = new Map(
        (clubRows || []).map(club => [
          club.id,
          club,
        ])
      )

      const formattedApplications = memberships.map(item => {
        const profile = profileMap.get(item.user_id)
        const club = clubMap.get(item.club_id)

        return {
          id: item.id,
          name: profile?.full_name || 'Student',
          email: profile?.email || '',
          department: profile?.department || 'Not provided',
          year: profile?.academic_year || 'Not provided',
          clubName: club?.name || 'Campus Club',
          clubId: item.club_id,
          message:
            item.application_message ||
            'No application message provided.',
          appliedOn: formatDate(item.applied_at),
          appliedAt: item.applied_at,
          status: item.status || 'pending',
        }
      })

      setApplications(formattedApplications)
      setLoadError('')
    } catch (error) {
      console.error(
        'Membership application loading error:',
        error.message
      )

      setLoadError(
        error.message ||
        'Unable to load membership applications.'
      )
    } finally {
      setLoading(false)
    }
  }

  // ==========================================
  // INITIAL FETCH
  // ==========================================

  useEffect(() => {
    let active = true

    async function loadData() {
      if (!userId) {
        if (active) {
          setApplications([])
          setLoadError('Please sign in to access membership requests.')
          setLoading(false)
        }
        return
      }

      setLoading(true)
      setLoadError('')

      try {
        const { data: membershipRows, error: membershipError } =
          await supabase
            .from('memberships')
            .select(`
              id,
              club_id,
              user_id,
              status,
              application_message,
              applied_at
            `)
            .order('applied_at', { ascending: false })

        if (membershipError) throw membershipError

        const memberships = membershipRows || []

        if (memberships.length === 0) {
          if (active) {
            setApplications([])
            setLoading(false)
          }
          return
        }

        const studentIds = [
          ...new Set(memberships.map(item => item.user_id)),
        ]

        const clubIds = [
          ...new Set(memberships.map(item => item.club_id)),
        ]

        const [profileResult, clubResult] = await Promise.all([
          supabase
            .from('profiles')
            .select(`
              id,
              full_name,
              email,
              department,
              academic_year
            `)
            .in('id', studentIds),

          supabase
            .from('clubs')
            .select('id, name')
            .in('id', clubIds),
        ])

        if (profileResult.error) throw profileResult.error
        if (clubResult.error) throw clubResult.error

        const profileMap = new Map(
          (profileResult.data || []).map(profile => [
            profile.id,
            profile,
          ])
        )

        const clubMap = new Map(
          (clubResult.data || []).map(club => [
            club.id,
            club,
          ])
        )

        const formattedApplications = memberships.map(item => {
          const profile = profileMap.get(item.user_id)
          const club = clubMap.get(item.club_id)

          return {
            id: item.id,
            name: profile?.full_name || 'Student',
            email: profile?.email || '',
            department: profile?.department || 'Not provided',
            year: profile?.academic_year || 'Not provided',
            clubName: club?.name || 'Campus Club',
            clubId: item.club_id,
            message:
              item.application_message ||
              'No application message provided.',
            appliedOn: formatDate(item.applied_at),
            appliedAt: item.applied_at,
            status: item.status || 'pending',
          }
        })

        if (active) {
          setApplications(formattedApplications)
          setLoadError('')
        }
      } catch (error) {
        console.error(
          'Membership application loading error:',
          error.message
        )

        if (active) {
          setLoadError(
            error.message ||
            'Unable to load membership applications.'
          )
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadData()

    return () => {
      active = false
    }
  }, [userId])

  // ==========================================
  // APPLICATION COUNTS
  // ==========================================

  const counts = useMemo(() => ({
    total: applications.length,

    pending: applications.filter(
      item => item.status === 'pending'
    ).length,

    approved: applications.filter(
      item => item.status === 'approved'
    ).length,

    rejected: applications.filter(
      item => item.status === 'rejected'
    ).length,
  }), [applications])

  // ==========================================
  // SEARCH AND FILTER
  // ==========================================

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase()

    return applications.filter(application => {
      const searchableText = [
        application.name,
        application.email,
        application.department,
        application.year,
        application.clubName,
        application.message,
      ]
        .join(' ')
        .toLowerCase()

      const matchesSearch =
        !query || searchableText.includes(query)

      const matchesFilter =
        filter === 'All' ||
        application.status === filter.toLowerCase()

      return matchesSearch && matchesFilter
    })
  }, [applications, search, filter])

  const filters = [
    'All',
    'Pending',
    'Approved',
    'Rejected',
  ]

  // ==========================================
  // APPROVE / REJECT APPLICATION
  // ==========================================

  async function updateStatus(id, newStatus) {
    if (updatingId) return

    const normalizedStatus = newStatus.toLowerCase()

    if (!['approved', 'rejected'].includes(normalizedStatus)) {
      return
    }

    const application = applications.find(
      item => item.id === id
    )

    if (!application) return

    if (application.status !== 'pending') {
      setActionError(
        'Only pending applications can be reviewed.'
      )
      return
    }

    setUpdatingId(id)
    setActionError('')
    setNotice('')

    try {
      const { data, error } = await supabase
        .from('memberships')
        .update({
          status: normalizedStatus,
        })
        .eq('id', id)
        .eq('status', 'pending')
        .select('id, status')
        .maybeSingle()

      if (error) throw error

      if (!data) {
        throw new Error(
          'The application could not be updated. It may have already been reviewed or you may not have permission.'
        )
      }

      setApplications(previous =>
        previous.map(item =>
          item.id === id
            ? {
                ...item,
                status: data.status,
              }
            : item
        )
      )

      setNotice(
        `${application.name}'s application has been ${normalizedStatus}.`
      )
    } catch (error) {
      console.error(
        'Membership status update error:',
        error.message
      )

      setActionError(
        error.message ||
        'Unable to update this application.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  // ==========================================
  // PAGE UI
  // ==========================================

  return (
    <div className="membership-page">

      {/* HEADER */}

      <div className="membership-heading">
        <div>
          <span className="overview-eyebrow">
            <ClipboardList size={15} />
            CLUB ADMINISTRATION
          </span>

          <h1>Membership Requests</h1>

          <p>
            Review student applications and manage your club community.
          </p>
        </div>

        <button
          type="button"
          className="membership-heading-icon"
          onClick={fetchApplications}
          disabled={loading}
          aria-label="Refresh applications"
          title="Refresh applications"
        >
          <RefreshCw size={23} />
        </button>
      </div>

      {/* STATISTICS */}

      <section className="membership-stats">

        <div className="membership-stat">
          <div className="membership-stat-icon purple">
            <Users size={20} />
          </div>

          <span>Total Applications</span>
          <strong>{counts.total}</strong>
        </div>

        <div className="membership-stat">
          <div className="membership-stat-icon orange">
            <Clock size={20} />
          </div>

          <span>Pending Review</span>
          <strong>{counts.pending}</strong>
        </div>

        <div className="membership-stat">
          <div className="membership-stat-icon green">
            <CheckCircle2 size={20} />
          </div>

          <span>Approved</span>
          <strong>{counts.approved}</strong>
        </div>

        <div className="membership-stat">
          <div className="membership-stat-icon red">
            <XCircle size={20} />
          </div>

          <span>Rejected</span>
          <strong>{counts.rejected}</strong>
        </div>

      </section>

      {/* SUCCESS NOTICE */}

      {notice && (
        <div className="membership-notice" role="status">
          <CheckCircle2 size={17} />
          {notice}

          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="Dismiss notice"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ACTION ERROR */}

      {actionError && (
        <div
          className="membership-notice membership-error"
          role="alert"
        >
          <Info size={17} />
          {actionError}

          <button
            type="button"
            onClick={() => setActionError('')}
            aria-label="Dismiss error"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* APPLICATION LIST */}

      <section className="membership-list-panel">

        <div className="membership-list-heading">
          <div>
            <h2>Student applications</h2>
            <p>
              Review applicant information and make decisions.
            </p>
          </div>

          <span className="membership-count">
            {filteredApplications.length} applications
          </span>
        </div>

        {/* SEARCH AND FILTER */}

        <div className="membership-toolbar">

          <div className="membership-search">
            <Search size={18} />

            <input
              type="search"
              placeholder="Search name, email, club or department..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </div>

          <div className="membership-filters">
            {filters.map(item => (
              <button
                type="button"
                key={item}
                className={filter === item ? 'active' : ''}
                onClick={() => setFilter(item)}
              >
                {item}

                {item === 'Pending' && (
                  <span>{counts.pending}</span>
                )}
              </button>
            ))}
          </div>

        </div>

        {/* LOADING */}

        {loading && (
          <div className="membership-empty">
            <RefreshCw size={27} />
            <strong>Loading applications...</strong>
            <p>Please wait while we fetch Supabase records.</p>
          </div>
        )}

        {/* DATABASE ERROR */}

        {!loading && loadError && (
          <div className="membership-empty" role="alert">
            <Info size={27} />

            <strong>Unable to load applications</strong>

            <p>{loadError}</p>

            <button
              type="button"
              onClick={fetchApplications}
            >
              Try Again
            </button>
          </div>
        )}

        {/* APPLICATION CARDS */}

        {!loading && !loadError && (
          <div className="membership-cards">

            {filteredApplications.map(application => (
              <article
                className="membership-card"
                key={application.id}
              >

                <div className="membership-card-top">

                  <div className="membership-applicant">

                    <div className="membership-avatar">
                      {getInitials(application.name)}
                    </div>

                    <div>
                      <h3>{application.name}</h3>

                      <span>
                        {application.id.slice(0, 8)}
                      </span>
                    </div>

                  </div>

                  <StatusBadge status={application.status} />

                </div>

                {/* STUDENT DETAILS */}

                <div className="membership-details">

                  <span>
                    <Mail size={15} />
                    {application.email || 'Email unavailable'}
                  </span>

                  <span>
                    <GraduationCap size={15} />
                    {application.department}
                  </span>

                  <span>
                    <Users size={15} />
                    {application.year}
                  </span>

                  <span>
                    <CalendarDays size={15} />
                    Applied {application.appliedOn}
                  </span>

                </div>

                {/* CLUB */}

                <div className="membership-interest">
                  <strong>Club</strong>
                  <p>{application.clubName}</p>
                </div>

                {/* APPLICATION MESSAGE */}

                <div className="membership-message">
                  <strong>Application message</strong>
                  <p>{application.message}</p>
                </div>

                {/* ACTIONS */}

                <div className="membership-card-footer">

                  <span>
                    Application review
                  </span>

                  {application.status === 'pending' ? (
                    <div className="membership-actions">

                      <button
                        type="button"
                        className="reject-button"
                        disabled={updatingId === application.id}
                        onClick={() =>
                          updateStatus(application.id, 'rejected')
                        }
                      >
                        <X size={15} />
                        {updatingId === application.id
                          ? 'Updating...'
                          : 'Reject'}
                      </button>

                      <button
                        type="button"
                        className="approve-button"
                        disabled={updatingId === application.id}
                        onClick={() =>
                          updateStatus(application.id, 'approved')
                        }
                      >
                        <Check size={15} />
                        {updatingId === application.id
                          ? 'Updating...'
                          : 'Approve'}
                      </button>

                    </div>
                  ) : (
                    <span className="membership-reviewed-label">
                      <CheckCircle2 size={15} />
                      Reviewed
                    </span>
                  )}

                </div>

              </article>
            ))}

            {/* EMPTY STATE */}

            {filteredApplications.length === 0 && (
              <div className="membership-empty">
                <Search size={27} />

                <strong>
                  {applications.length === 0
                    ? 'No membership applications yet'
                    : 'No applications found'}
                </strong>

                <p>
                  {applications.length === 0
                    ? 'Student applications for your managed clubs will appear here.'
                    : 'Try changing your search or filter.'}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSearch('')
                    setFilter('All')
                  }}
                >
                  Clear filters
                </button>
              </div>
            )}

          </div>
        )}

      </section>

      {/* FOOTER */}

      <p className="membership-demo-note">
        Membership requests and review decisions are now connected
        to Supabase. Changes are saved in the database.
      </p>

    </div>
  )
}
