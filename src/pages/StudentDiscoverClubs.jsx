
import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/useAuth'

import {
  Search,
  UsersRound,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  X,
  Sparkles,
  Code2,
  Camera,
  BriefcaseBusiness,
  BookOpen,
  Trophy,
  Lightbulb,
  Send,
  Info,
  Filter,
} from 'lucide-react'

// ==========================================
// HELPERS
// ==========================================

function normaliseClub(club) {
  return {
    id: club.id,
    name: club.name || 'Campus Club',
    category: club.category || 'General',
    tagline:
      club.description?.slice(0, 100) ||
      'Discover your campus community.',
    description:
      club.description ||
      'Connect with students, learn new skills and participate in campus activities.',
    membersCount: 0,
    activities: [],
    featured: false,
    logoUrl: club.logo_url || null,
    coverUrl: club.cover_url || null,
  }
}

function getApplicationState(record) {
  if (!record) return 'none'

  const status = String(record.status || '').toLowerCase()

  if (status === 'approved') return 'approved'
  if (status === 'rejected') return 'rejected'
  if (status === 'withdrawn') return 'withdrawn'

  return 'pending'
}



function ClubIcon({ club }) {
  const defaultIcons = {
    Technology: Code2,
    'Arts & Media': Camera,
    Entrepreneurship: BriefcaseBusiness,
    Literature: BookOpen,
    Sports: Trophy,
    Innovation: Lightbulb,
  }

  const Icon = defaultIcons[club.category] || UsersRound

  return <Icon size={25} />
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function StudentDiscoverClubs() {
  const { user, profile } = useAuth()

  const userId = user?.id
  const profileId = profile?.id

  const studentName = profile?.full_name || ''
  const studentEmail = user?.email || ''
  const studentDepartment = profile?.department || ''

  const [clubs, setClubs] = useState([])
  const [applications, setApplications] = useState([])

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')

  const [selectedClub, setSelectedClub] = useState(null)
  const [showApplication, setShowApplication] = useState(false)

  const [applicationForm, setApplicationForm] = useState({
    studentName: studentName,
    studentEmail: studentEmail,
    department: studentDepartment,
    reason: '',
  })

  // ==========================================
  // FETCH CLUBS AND STUDENT APPLICATIONS
  // ==========================================

  async function fetchPageData() {
    if (!userId) {
      setLoadError('Please sign in to view campus clubs.')
      setLoading(false)
      return
    }

    const [clubResult, membershipResult] = await Promise.all([
      supabase
        .from('clubs')
        .select(
          'id, name, category, description, logo_url, cover_url, status'
        )
        .eq('status', 'approved')
        .order('name', { ascending: true }),

      supabase
        .from('memberships')
        .select(
          'id, club_id, user_id, status, application_message, applied_at'
        )
        .eq('user_id', userId)
        .order('applied_at', { ascending: false }),
    ])

    if (clubResult.error) {
      console.error('Club loading error:', clubResult.error.message)
      setLoadError(clubResult.error.message)
      setLoading(false)
      return
    }

    if (membershipResult.error) {
      console.error(
        'Membership loading error:',
        membershipResult.error.message
      )
      setLoadError(membershipResult.error.message)
      setLoading(false)
      return
    }

    setClubs((clubResult.data || []).map(normaliseClub))
    setApplications(membershipResult.data || [])
    setLoadError('')
    setLoading(false)
  }

  // ==========================================
  // INITIAL DATA FETCH
  // ==========================================

  useEffect(() => {
    let active = true

    async function loadData() {
      if (!userId) {
        if (active) {
          setLoadError('Please sign in to view campus clubs.')
          setLoading(false)
        }
        return
      }

      const [clubResult, membershipResult] = await Promise.all([
        supabase
          .from('clubs')
          .select(
            'id, name, category, description, logo_url, cover_url, status'
          )
          .eq('status', 'approved')
          .order('name', { ascending: true }),

        supabase
          .from('memberships')
          .select(
            'id, club_id, user_id, status, application_message, applied_at'
          )
          .eq('user_id', userId)
          .order('applied_at', { ascending: false }),
      ])

      if (!active) return

      if (clubResult.error) {
        console.error('Club loading error:', clubResult.error.message)
        setLoadError(clubResult.error.message)
        setLoading(false)
        return
      }

      if (membershipResult.error) {
        console.error(
          'Membership loading error:',
          membershipResult.error.message
        )
        setLoadError(membershipResult.error.message)
        setLoading(false)
        return
      }

      setClubs((clubResult.data || []).map(normaliseClub))
      setApplications(membershipResult.data || [])
      setLoadError('')
      setLoading(false)
    }

    loadData()

    return () => {
      active = false
    }
  }, [userId, profileId])

  // ==========================================
  // SEARCH AND CATEGORY FILTER
  // ==========================================

  const categories = useMemo(() => {
    return [
      'All',
      ...new Set(
        clubs.map(club => club.category).filter(Boolean)
      ),
    ]
  }, [clubs])

  const filteredClubs = useMemo(() => {
    const query = search.trim().toLowerCase()

    return clubs.filter(club => {
      const matchesCategory =
        selectedCategory === 'All' ||
        club.category === selectedCategory

      const searchableText = [
        club.name,
        club.category,
        club.tagline,
        club.description,
      ]
        .join(' ')
        .toLowerCase()

      return (
        matchesCategory &&
        (!query || searchableText.includes(query))
      )
    })
  }, [clubs, search, selectedCategory])

  // ==========================================
  // APPLICATION STATUS
  // ==========================================

  function findApplication(clubId) {
    return applications.find(
      application => application.club_id === clubId
    ) || null
  }

  const joinedCount = applications.filter(
    application => application.status === 'approved'
  ).length

  const pendingCount = applications.filter(
    application => application.status === 'pending'
  ).length

  // ==========================================
  // APPLICATION MODAL
  // ==========================================

  function openApplication(club) {
    setApplicationForm({
      studentName,
      studentEmail,
      department: studentDepartment,
      reason: '',
    })

    setSelectedClub(club)
    setShowApplication(true)
    setError('')
    setNotice('')
  }

  function closeApplication() {
    if (submitting) return

    setShowApplication(false)
    setSelectedClub(null)
    setError('')
  }

  function updateApplicationField(field, value) {
    setApplicationForm(previous => ({
      ...previous,
      [field]: value,
    }))
  }

  // ==========================================
  // SUBMIT APPLICATION TO SUPABASE
  // ==========================================

  async function submitApplication(event) {
    event.preventDefault()

    if (!userId) {
      setError('Your session has expired. Please sign in again.')
      return
    }

    if (!selectedClub) return

    const reason = applicationForm.reason.trim()

    if (reason.length < 10) {
      setError('Please enter at least 10 characters.')
      return
    }

    if (reason.length > 500) {
      setError('Your application message is too long.')
      return
    }

    if (!studentEmail) {
      setError('Your account email could not be found.')
      return
    }

    setSubmitting(true)
    setError('')

    try {
      // Check for an existing application.
      const { data: existing, error: checkError } = await supabase
        .from('memberships')
        .select('id, status')
        .eq('club_id', selectedClub.id)
        .eq('user_id', userId)
        .maybeSingle()

      if (checkError) {
        throw checkError
      }

      if (existing?.status === 'approved') {
        setError('You are already a member of this club.')
        setSubmitting(false)
        return
      }

      if (existing?.status === 'pending') {
        setError(
          'You already have a pending application for this club.'
        )
        setSubmitting(false)
        return
      }

      if (existing?.status === 'rejected') {
        setError(
          'Your previous application was rejected. Please contact the club administrator.'
        )
        setSubmitting(false)
        return
      }

      if (existing?.status === 'withdrawn') {
        setError(
          'Your previous application was withdrawn. Please contact the club administrator to apply again.'
        )
        setSubmitting(false)
        return
      }

      // Insert the application into Supabase.
      const { data: inserted, error: insertError } = await supabase
        .from('memberships')
        .insert({
          club_id: selectedClub.id,
          user_id: userId,
          status: 'pending',
          application_message: reason,
        })
        .select(
          'id, club_id, user_id, status, application_message, applied_at'
        )
        .single()

      if (insertError) {
        throw insertError
      }

      setApplications(previous => [
        inserted,
        ...previous,
      ])

      setShowApplication(false)
      setSelectedClub(null)

      setNotice(
        `Your application to ${selectedClub.name} has been submitted successfully.`
      )
    } catch (submissionError) {
      console.error(
        'Application submission error:',
        submissionError
      )

      setError(
        submissionError.message ||
        'Unable to submit your application. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  // ==========================================
  // PAGE UI
  // ==========================================

  return (
    <div className="student-discover">

      {/* HEADER */}

      <div className="student-discover-header">
        <div>
          <div className="student-discover-eyebrow">
            <Sparkles size={15} />
            FIND YOUR COMMUNITY
          </div>

          <h1>Discover Clubs</h1>

          <p>
            Explore campus communities, connect with like-minded
            students and find where you belong.
          </p>
        </div>

        <button
          type="button"
          className="student-discover-refresh"
          onClick={fetchPageData}
          disabled={loading}
        >
          <Filter size={16} />
          Refresh Clubs
        </button>
      </div>

      {/* FEEDBACK */}

      {notice && (
        <div
          className="student-discover-notice success"
          role="status"
        >
          <CheckCircle2 size={18} />
          <span>{notice}</span>

          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="Dismiss message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* SUMMARY */}

      <div className="student-discover-stats">

        <div className="student-discover-stat">
          <div className="student-discover-stat-icon purple">
            <UsersRound size={20} />
          </div>

          <div>
            <span>Available Clubs</span>
            <strong>{clubs.length}</strong>
            <small>Campus communities</small>
          </div>
        </div>

        <div className="student-discover-stat">
          <div className="student-discover-stat-icon green">
            <CheckCircle2 size={20} />
          </div>

          <div>
            <span>My Memberships</span>
            <strong>{joinedCount}</strong>
            <small>Approved clubs</small>
          </div>
        </div>

        <div className="student-discover-stat">
          <div className="student-discover-stat-icon amber">
            <Clock3 size={20} />
          </div>

          <div>
            <span>Pending Requests</span>
            <strong>{pendingCount}</strong>
            <small>Awaiting approval</small>
          </div>
        </div>

      </div>

      {/* LOADING */}

      {loading && (
        <div className="student-discover-empty" role="status">
          <p>Loading approved campus clubs...</p>
        </div>
      )}

      {/* ERROR */}

      {!loading && loadError && (
        <div className="student-discover-empty" role="alert">
          <Info size={26} />
          <h3>Unable to load clubs</h3>
          <p>{loadError}</p>

          <button type="button" onClick={fetchPageData}>
            Try Again
          </button>
        </div>
      )}

      {/* CLUB DIRECTORY */}

      {!loading && !loadError && (
        <section className="student-discover-directory">

          <div className="student-discover-section-heading">
            <div>
              <span>EXPLORE YOUR OPTIONS</span>
              <h2>All Campus Clubs</h2>
            </div>

            <span className="student-discover-result-count">
              {filteredClubs.length} clubs
            </span>
          </div>

          {/* SEARCH AND FILTER */}

          <div className="student-discover-toolbar">

            <div className="student-discover-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search clubs, interests or activities..."
                value={search}
                onChange={event => setSearch(event.target.value)}
              />
            </div>

            <select
              value={selectedCategory}
              onChange={event =>
                setSelectedCategory(event.target.value)
              }
              aria-label="Filter clubs by category"
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category === 'All'
                    ? 'All Categories'
                    : category}
                </option>
              ))}
            </select>

          </div>

          {/* CLUB CARDS */}

          {filteredClubs.length > 0 ? (
            <div className="student-discover-grid">

              {filteredClubs.map(club => {
                const application = findApplication(club.id)
                const status = getApplicationState(application)

                return (
                  <article
                    className="student-discover-card"
                    key={club.id}
                  >

                    <div className="student-discover-card-top">
                      <div className="student-discover-club-icon">
                        <ClubIcon club={club} />
                      </div>

                      {status === 'approved' && (
                        <span className="student-discover-status approved">
                          <CheckCircle2 size={13} />
                          Member
                        </span>
                      )}

                      {status === 'pending' && (
                        <span className="student-discover-status pending">
                          <Clock3 size={13} />
                          Pending
                        </span>
                      )}

                      {status === 'rejected' && (
                        <span className="student-discover-status rejected">
                          Rejected
                        </span>
                      )}
                    </div>

                    <span className="student-discover-category">
                      {club.category}
                    </span>

                    <h3>{club.name}</h3>

                    <strong className="student-discover-tagline">
                      {club.tagline}
                    </strong>

                    <p className="student-discover-description">
                      {club.description}
                    </p>

                    <div className="student-discover-card-footer">
                      <span>
                        <UsersRound size={14} />
                        Campus community
                      </span>

                      <button
                        type="button"
                        onClick={() => setSelectedClub(club)}
                      >
                        View Details
                        <ArrowUpRight size={15} />
                      </button>
                    </div>

                    <div className="student-discover-card-action">

                      {status === 'approved' ? (
                        <button
                          type="button"
                          className="joined-button"
                          disabled
                        >
                          <CheckCircle2 size={15} />
                          Already a Member
                        </button>
                      ) : status === 'pending' ? (
                        <button
                          type="button"
                          className="pending-button"
                          disabled
                        >
                          <Clock3 size={15} />
                          Application Pending
                        </button>
                      ) : status === 'rejected' ? (
                        <button
                          type="button"
                          className="pending-button"
                          disabled
                        >
                          Application Rejected
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="apply-button"
                          onClick={() => openApplication(club)}
                        >
                          Apply to Join
                          <ArrowUpRight size={15} />
                        </button>
                      )}

                    </div>

                  </article>
                )
              })}

            </div>
          ) : (
            <div className="student-discover-empty">
              <Search size={30} />

              <h3>No clubs found</h3>

              <p>
                Try another search term or choose a different category.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setSelectedCategory('All')
                }}
              >
                Clear Filters
              </button>
            </div>
          )}

        </section>
      )}

      {/* CLUB DETAILS MODAL */}

      {selectedClub && !showApplication && (
        <div
          className="student-discover-overlay"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              setSelectedClub(null)
            }
          }}
        >
          <section
            className="student-discover-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="student-discover-details-title"
          >

            <div className="student-discover-modal-header">
              <div className="student-discover-club-icon large">
                <ClubIcon club={selectedClub} />
              </div>

              <button
                type="button"
                className="student-discover-close"
                onClick={() => setSelectedClub(null)}
                aria-label="Close club details"
              >
                <X size={19} />
              </button>
            </div>

            <span className="student-discover-category">
              {selectedClub.category}
            </span>

            <h2 id="student-discover-details-title">
              {selectedClub.name}
            </h2>

            <strong className="student-discover-modal-tagline">
              {selectedClub.tagline}
            </strong>

            <p className="student-discover-modal-description">
              {selectedClub.description}
            </p>

            {(() => {
              const application = findApplication(selectedClub.id)
              const status = getApplicationState(application)

              if (status === 'approved') {
                return (
                  <button
                    type="button"
                    className="joined-button full"
                    disabled
                  >
                    <CheckCircle2 size={16} />
                    Already a Member
                  </button>
                )
              }

              if (status === 'pending') {
                return (
                  <button
                    type="button"
                    className="pending-button full"
                    disabled
                  >
                    <Clock3 size={16} />
                    Application Pending
                  </button>
                )
              }

              if (status === 'rejected') {
                return (
                  <button
                    type="button"
                    className="pending-button full"
                    disabled
                  >
                    Application Rejected
                  </button>
                )
              }

              return (
                <button
                  type="button"
                  className="apply-button full"
                  onClick={() => openApplication(selectedClub)}
                >
                  Apply to Join
                  <ArrowUpRight size={16} />
                </button>
              )
            })()}

          </section>
        </div>
      )}

      {/* APPLICATION MODAL */}

      {showApplication && selectedClub && (
        <div
          className="student-discover-overlay"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              closeApplication()
            }
          }}
        >
          <section
            className="student-discover-modal application-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="student-discover-apply-title"
          >

            <div className="student-discover-modal-heading">
              <div>
                <span>MEMBERSHIP REQUEST</span>

                <h2 id="student-discover-apply-title">
                  Join {selectedClub.name}
                </h2>

                <p>
                  Complete your details to submit a membership
                  application.
                </p>
              </div>

              <button
                type="button"
                className="student-discover-close"
                onClick={closeApplication}
                aria-label="Close application"
                disabled={submitting}
              >
                <X size={19} />
              </button>
            </div>

            <form
              className="student-discover-form"
              onSubmit={submitApplication}
            >

              <div className="student-discover-form-group">
                <label htmlFor="discover-student-name">
                  Full Name
                </label>

                <input
                  id="discover-student-name"
                  type="text"
                  value={applicationForm.studentName}
                  readOnly
                />
              </div>

              <div className="student-discover-form-group">
                <label htmlFor="discover-student-email">
                  Student Email
                </label>

                <input
                  id="discover-student-email"
                  type="email"
                  value={applicationForm.studentEmail}
                  readOnly
                />
              </div>

              <div className="student-discover-form-group">
                <label htmlFor="discover-student-department">
                  Department
                </label>

                <input
                  id="discover-student-department"
                  type="text"
                  value={applicationForm.department}
                  readOnly
                />
              </div>

              <div className="student-discover-form-group">
                <label htmlFor="discover-application-reason">
                  Why do you want to join? *
                </label>

                <textarea
                  id="discover-application-reason"
                  value={applicationForm.reason}
                  onChange={event =>
                    updateApplicationField(
                      'reason',
                      event.target.value
                    )
                  }
                  placeholder="Tell the club why you are interested..."
                  rows={4}
                  required
                  minLength={10}
                  maxLength={500}
                />
              </div>

              <div className="student-discover-application-note">
                <Info size={16} />

                <span>
                  Your application will be submitted as Pending.
                  The club administrator must review it.
                </span>
              </div>

              {error && (
                <div
                  className="student-discover-error"
                  role="alert"
                >
                  {error}
                </div>
              )}

              <div className="student-discover-form-actions">

                <button
                  type="button"
                  className="student-discover-cancel"
                  onClick={closeApplication}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="student-discover-submit"
                  disabled={submitting}
                >
                  <Send size={15} />
                  {submitting
                    ? 'Submitting...'
                    : 'Submit Application'}
                </button>

              </div>

            </form>

          </section>
        </div>
      )}

      {/* FOOTER */}

      <div className="student-discover-footer">
        <Info size={16} />

        <p>
          Clubs and membership applications are now loaded from
          Supabase. Your application status is updated from the
          database.
        </p>
      </div>

    </div>
  )
}
