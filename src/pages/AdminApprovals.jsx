
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  CheckCircle2,
  XCircle,
  Clock3,
  Building2,
  Users,
  Eye,
  X,
  ShieldCheck,
  Mail,
  CalendarDays,
  Filter,
  MessageSquare,
  History,
  AlertCircle,
} from 'lucide-react'

const CLUB_KEY = 'clubsphere-demo-admin-clubs'
const HISTORY_KEY = 'clubsphere-demo-approval-history'

const sampleClubs = [
  {
    id: 'CLB003',
    name: 'Photography Club',
    category: 'Arts & Photography',
    department: 'Open to All Departments',
    description: 'A creative community for photography, visual storytelling and media.',
    president: 'Rahul Raj',
    email: 'photo@example.com',
    foundedYear: '2023',
    members: 34,
    status: 'Pending',
    website: '',
    createdAt: '2026-11-29',
  },
]

function readArray(key, fallback) {
  try {
    const saved = localStorage.getItem(key)
    if (saved === null) return fallback

    const parsed = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed : fallback
  } catch (error) {
    console.error(`Unable to read ${key}:`, error)
    return fallback
  }
}

function formatDate(value) {
  if (!value) return 'Not available'

  const date = new Date(`${value}T00:00:00`)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export default function AdminApprovals() {
  const [clubs, setClubs] = useState(() =>
    readArray(CLUB_KEY, sampleClubs)
  )
  const [history, setHistory] = useState(() =>
    readArray(HISTORY_KEY, [])
  )
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('Pending')
  const [selectedClub, setSelectedClub] = useState(null)
  const [decision, setDecision] = useState('')
  const [reviewNote, setReviewNote] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(CLUB_KEY, JSON.stringify(clubs))
    } catch (storageError) {
      console.error('Unable to save clubs:', storageError)
    }
  }, [clubs])

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
    } catch (storageError) {
      console.error('Unable to save approval history:', storageError)
    }
  }, [history])

  const stats = useMemo(() => ({
    total: clubs.length,
    pending: clubs.filter(club => club.status === 'Pending').length,
    approved: clubs.filter(club => club.status === 'Approved').length,
    rejected: clubs.filter(club => club.status === 'Rejected').length,
    suspended: clubs.filter(club => club.status === 'Suspended').length,
  }), [clubs])

  const filteredClubs = useMemo(() => {
    const query = search.trim().toLowerCase()

    return clubs.filter(club => {
      const matchesSearch = [
        club.id,
        club.name,
        club.category,
        club.department,
        club.president,
        club.email,
      ].some(value =>
        String(value || '').toLowerCase().includes(query)
      )

      const matchesStatus =
        statusFilter === 'All' || club.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [clubs, search, statusFilter])

  const recentHistory = useMemo(
    () => [...history].sort(
      (a, b) => new Date(b.reviewedAt) - new Date(a.reviewedAt)
    ),
    [history]
  )

  function openReview(club, action) {
    setSelectedClub(club)
    setDecision(action)
    setReviewNote('')
    setError('')
  }

  function closeReview() {
    setSelectedClub(null)
    setDecision('')
    setReviewNote('')
    setError('')
  }

  function submitDecision(event) {
    event.preventDefault()

    if (!selectedClub || !decision) return

    if (decision === 'Rejected' && !reviewNote.trim()) {
      setError('Please provide a reason for rejecting this application.')
      return
    }

    const currentClub = clubs.find(
      club => club.id === selectedClub.id
    )

    if (!currentClub || currentClub.status !== 'Pending') {
      setError('This application is no longer pending. Refresh the page.')
      return
    }

    const updatedClub = {
      ...currentClub,
      status: decision,
      reviewedAt: new Date().toISOString(),
      reviewNote: reviewNote.trim(),
    }

    setClubs(previous =>
      previous.map(club =>
        club.id === selectedClub.id ? updatedClub : club
      )
    )

    const historyEntry = {
      id: `REV-${Date.now()}`,
      clubId: currentClub.id,
      clubName: currentClub.name,
      decision,
      note: reviewNote.trim(),
      reviewedAt: new Date().toISOString(),
    }

    setHistory(previous => [historyEntry, ...previous])
    setNotice(
      `${currentClub.name} has been ${decision.toLowerCase()}.`
    )

    closeReview()
  }

  const statusClass = status =>
    `aa-status aa-status-${status.toLowerCase()}`

  return (
    <main className="admin-approvals-page">

      <section className="aa-heading">
        <div>
          <span className="aa-eyebrow">
            <ShieldCheck size={14} />
            PLATFORM ADMINISTRATION
          </span>
          <h1>Club Approvals</h1>
          <p>
            Review club applications and manage approval decisions
            across your campus.
          </p>
        </div>
      </section>

      {notice && (
        <div className="aa-notice" role="status">
          <CheckCircle2 size={17} />
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="Dismiss notification"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <section className="aa-stats">
        <article className="aa-stat-card">
          <div className="aa-stat-icon aa-purple">
            <Building2 size={21} />
          </div>
          <div>
            <span>Total clubs</span>
            <strong>{stats.total}</strong>
            <small>In club directory</small>
          </div>
        </article>

        <article className="aa-stat-card">
          <div className="aa-stat-icon aa-orange">
            <Clock3 size={21} />
          </div>
          <div>
            <span>Pending review</span>
            <strong>{stats.pending}</strong>
            <small>Awaiting your decision</small>
          </div>
        </article>

        <article className="aa-stat-card">
          <div className="aa-stat-icon aa-green">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Approved</span>
            <strong>{stats.approved}</strong>
            <small>Approved clubs</small>
          </div>
        </article>

        <article className="aa-stat-card">
          <div className="aa-stat-icon aa-red">
            <XCircle size={21} />
          </div>
          <div>
            <span>Rejected</span>
            <strong>{stats.rejected}</strong>
            <small>Rejected applications</small>
          </div>
        </article>
      </section>

      <section className="aa-review-panel">

        <div className="aa-panel-heading">
          <div>
            <h2>Application review queue</h2>
            <p>Inspect submissions and record your decision.</p>
          </div>

          <span className="aa-pending-count">
            {stats.pending} pending
          </span>
        </div>

        <div className="aa-toolbar">
          <label className="aa-search">
            <Search size={17} />
            <input
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search club, president or department..."
              aria-label="Search club applications"
            />
          </label>

          <label className="aa-filter">
            <Filter size={15} />
            <select
              value={statusFilter}
              onChange={event => setStatusFilter(event.target.value)}
              aria-label="Filter application status"
            >
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
              <option value="Suspended">Suspended</option>
              <option value="All">All applications</option>
            </select>
          </label>
        </div>

        {filteredClubs.length > 0 ? (
          <div className="aa-application-list">
            {filteredClubs.map(club => (
              <article className="aa-application-card" key={club.id}>

                <div className="aa-club-symbol">
                  <Building2 size={23} />
                </div>

                <div className="aa-application-main">
                  <div className="aa-club-title-row">
                    <h3>{club.name}</h3>
                    <span className={statusClass(club.status)}>
                      <i />
                      {club.status}
                    </span>
                  </div>

                  <p className="aa-club-category">
                    {club.category} · {club.department}
                  </p>

                  <div className="aa-application-meta">
                    <span>
                      <Users size={14} />
                      {club.president || 'President not provided'}
                    </span>
                    <span>
                      <Mail size={14} />
                      {club.email || 'Email not provided'}
                    </span>
                    <span>
                      <CalendarDays size={14} />
                      Submitted {formatDate(club.createdAt)}
                    </span>
                  </div>

                  <p className="aa-description">
                    {club.description || 'No club description provided.'}
                  </p>

                  {club.reviewNote && (
                    <p className="aa-previous-note">
                      <MessageSquare size={14} />
                      Previous review: {club.reviewNote}
                    </p>
                  )}
                </div>

                <div className="aa-card-actions">
                  <button
                    type="button"
                    className="aa-view-button"
                    onClick={() => openReview(club, 'view')}
                  >
                    <Eye size={15} />
                    Review
                  </button>

                  {club.status === 'Pending' && (
                    <>
                      <button
                        type="button"
                        className="aa-approve-button"
                        onClick={() => openReview(club, 'Approved')}
                        aria-label={`Approve ${club.name}`}
                      >
                        <CheckCircle2 size={15} />
                        Approve
                      </button>

                      <button
                        type="button"
                        className="aa-reject-button"
                        onClick={() => openReview(club, 'Rejected')}
                        aria-label={`Reject ${club.name}`}
                      >
                        <XCircle size={15} />
                        Reject
                      </button>
                    </>
                  )}
                </div>

              </article>
            ))}
          </div>
        ) : (
          <div className="aa-empty">
            <Building2 size={30} />
            <strong>No applications found</strong>
            <span>Try changing your search or status filter.</span>
            <button
              type="button"
              onClick={() => {
                setSearch('')
                setStatusFilter('All')
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>

      <section className="aa-history-panel">
        <div className="aa-panel-heading">
          <div>
            <h2>
              <History size={18} />
              Decision history
            </h2>
            <p>Recent club approval decisions recorded in this browser.</p>
          </div>
        </div>

        {recentHistory.length > 0 ? (
          <div className="aa-history-list">
            {recentHistory.slice(0, 8).map(item => (
              <div className="aa-history-item" key={item.id}>
                <div className={`aa-history-icon aa-history-${item.decision.toLowerCase()}`}>
                  {item.decision === 'Approved'
                    ? <CheckCircle2 size={17} />
                    : <XCircle size={17} />}
                </div>

                <div className="aa-history-copy">
                  <strong>{item.clubName}</strong>
                  <span>
                    {item.decision} · {formatDate(item.reviewedAt?.slice(0, 10))}
                  </span>
                  {item.note && <p>{item.note}</p>}
                </div>

                <span className={statusClass(item.decision)}>
                  {item.decision}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="aa-history-empty">
            No decisions have been recorded yet.
          </div>
        )}
      </section>

      <div className="aa-demo-note">
        <AlertCircle size={16} />
        <span>
          This approval workflow stores decisions in this browser.
          Production approval permissions and audit records must be
          enforced by a backend.
        </span>
      </div>

      {selectedClub && (
        <div
          className="aa-modal-backdrop"
          onMouseDown={event => {
            if (event.target === event.currentTarget) closeReview()
          }}
        >
          <section className="aa-modal">

            <div className="aa-modal-heading">
              <div>
                <span className="aa-eyebrow">APPLICATION DETAILS</span>
                <h2>{selectedClub.name}</h2>
                <p>{selectedClub.id}</p>
              </div>

              <button
                type="button"
                className="aa-close"
                onClick={closeReview}
                aria-label="Close review"
              >
                <X size={19} />
              </button>
            </div>

            <div className="aa-detail-grid">
              <div>
                <span>Category</span>
                <strong>{selectedClub.category}</strong>
              </div>
              <div>
                <span>Department</span>
                <strong>{selectedClub.department}</strong>
              </div>
              <div>
                <span>President</span>
                <strong>{selectedClub.president}</strong>
              </div>
              <div>
                <span>Contact email</span>
                <strong>{selectedClub.email}</strong>
              </div>
              <div>
                <span>Founded year</span>
                <strong>{selectedClub.foundedYear}</strong>
              </div>
              <div>
                <span>Proposed members</span>
                <strong>{selectedClub.members}</strong>
              </div>
            </div>

            <div className="aa-detail-description">
              <span>Club description</span>
              <p>
                {selectedClub.description || 'No description provided.'}
              </p>
            </div>

            {selectedClub.website && (
              <div className="aa-website">
                <a
                  href={selectedClub.website}
                  target="_blank"
                  rel="noreferrer"
                >
                  Visit club website
                </a>
              </div>
            )}

            {decision !== 'view' && (
              <form onSubmit={submitDecision}>
                <div className="aa-decision-banner">
                  {decision === 'Approved'
                    ? 'You are approving this club application.'
                    : 'You are rejecting this club application.'}
                </div>

                <label className="aa-review-field">
                  <span>
                    Review note {decision === 'Rejected' ? '(required)' : '(optional)'}
                  </span>
                  <textarea
                    value={reviewNote}
                    onChange={event => setReviewNote(event.target.value)}
                    placeholder="Write your review comments..."
                    rows={3}
                    maxLength={500}
                  />
                </label>

                {error && (
                  <div className="aa-form-error">
                    <AlertCircle size={15} />
                    {error}
                  </div>
                )}

                <div className="aa-modal-actions">
                  <button
                    type="button"
                    className="aa-cancel"
                    onClick={closeReview}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className={decision === 'Approved'
                      ? 'aa-approve-button'
                      : 'aa-reject-button'}
                  >
                    {decision === 'Approved'
                      ? <CheckCircle2 size={16} />
                      : <XCircle size={16} />}
                    Confirm {decision === 'Approved' ? 'Approval' : 'Rejection'}
                  </button>
                </div>
              </form>
            )}

            {decision === 'view' && (
              <div className="aa-modal-actions">
                <button
                  type="button"
                  className="aa-cancel"
                  onClick={closeReview}
                >
                  Close
                </button>

                {selectedClub.status === 'Pending' && (
                  <>
                    <button
                      type="button"
                      className="aa-approve-button"
                      onClick={() => setDecision('Approved')}
                    >
                      <CheckCircle2 size={15} />
                      Approve
                    </button>

                    <button
                      type="button"
                      className="aa-reject-button"
                      onClick={() => setDecision('Rejected')}
                    >
                      <XCircle size={15} />
                      Reject
                    </button>
                  </>
                )}
              </div>
            )}

          </section>
        </div>
      )}

    </main>
  )
}
