
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  CalendarDays,
  CheckCircle2,
  XCircle,
  Clock3,
  Eye,
  X,
  ShieldCheck,
  MapPin,
  Users,
  AlertCircle,
  Filter,
  Ban,
  MessageSquare,
  RotateCcw,
} from 'lucide-react'
import { initialEvents } from '../data/initialEvents'

const EVENT_KEY = 'clubsphere-demo-events'

function readEvents() {
  try {
    const saved = localStorage.getItem(EVENT_KEY)

    if (saved) {
      const parsed = JSON.parse(saved)
      return Array.isArray(parsed) ? parsed : initialEvents
    }

    localStorage.setItem(EVENT_KEY, JSON.stringify(initialEvents))
    return initialEvents
  } catch (error) {
    console.error('Unable to load events:', error)
    return initialEvents
  }
}

function getModerationStatus(event) {
  if (event.moderationStatus) return event.moderationStatus

  if (event.status === 'Published') return 'Approved'
  if (event.status === 'Completed') return 'Completed'
  if (event.status === 'Cancelled') return 'Cancelled'

  return 'Pending'
}

function formatDate(value) {
  if (!value) return 'Date not available'

  const date = new Date(`${value}T00:00:00`)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function StatCard({ icon: Icon, label, value, tone }) {
  return (
    <div className="aem-stat-card">
      <div className={`aem-stat-icon ${tone}`}>
        <Icon size={21} />
      </div>

      <div>
        <p>{label}</p>
        <h3>{value}</h3>
      </div>
    </div>
  )
}

export default function AdminEventModeration() {
  const [events, setEvents] = useState(readEvents)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [decision, setDecision] = useState('')
  const [reason, setReason] = useState('')
  const [message, setMessage] = useState('')
  const [showDetails, setShowDetails] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(EVENT_KEY, JSON.stringify(events))
    } catch (error) {
      console.error('Unable to save events:', error)
    }
  }, [events])

  const stats = useMemo(() => {
    return {
      total: events.length,
      pending: events.filter(
        event => getModerationStatus(event) === 'Pending'
      ).length,
      approved: events.filter(
        event => getModerationStatus(event) === 'Approved'
      ).length,
      rejected: events.filter(
        event => getModerationStatus(event) === 'Rejected'
      ).length,
      unpublished: events.filter(
        event => getModerationStatus(event) === 'Unpublished'
      ).length,
    }
  }, [events])

  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      const status = getModerationStatus(event)

      const matchesSearch = [
        event.title,
        event.name,
        event.clubName,
        event.category,
        event.venue,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesFilter =
        filter === 'All' || status === filter

      return matchesSearch && matchesFilter
    })
  }, [events, search, filter])

  function openDetails(event) {
    setSelectedEvent(event)
    setShowDetails(true)
    setDecision('')
    setReason('')
    setMessage('')
  }

  function closeModal() {
    setSelectedEvent(null)
    setShowDetails(false)
    setDecision('')
    setReason('')
    setMessage('')
  }

  function updateEvent(eventId, updates) {
    setEvents(current =>
      current.map(event =>
        event.id === eventId
          ? { ...event, ...updates }
          : event
      )
    )
  }

  function approveEvent() {
    if (!selectedEvent) return

    const status = getModerationStatus(selectedEvent)

    if (status !== 'Pending') {
      setMessage('This event is no longer pending moderation.')
      return
    }

    updateEvent(selectedEvent.id, {
      status: 'Published',
      moderationStatus: 'Approved',
      moderationNote: reason.trim(),
      moderatedAt: new Date().toISOString(),
    })

    closeModal()
  }

  function rejectEvent() {
    if (!selectedEvent) return

    const status = getModerationStatus(selectedEvent)

    if (status !== 'Pending') {
      setMessage('This event is no longer pending moderation.')
      return
    }

    if (!reason.trim()) {
      setMessage('Please enter a reason for rejecting this event.')
      return
    }

    updateEvent(selectedEvent.id, {
      moderationStatus: 'Rejected',
      moderationNote: reason.trim(),
      moderatedAt: new Date().toISOString(),
    })

    closeModal()
  }

  function unpublishEvent(event) {
    const confirmed = window.confirm(
      `Are you sure you want to unpublish "${event.title || event.name}"?`
    )

    if (!confirmed) return

    updateEvent(event.id, {
      status: 'Draft',
      moderationStatus: 'Unpublished',
      moderatedAt: new Date().toISOString(),
    })
  }

  function restorePending(event) {
    const confirmed = window.confirm(
      'Move this event back to pending moderation?'
    )

    if (!confirmed) return

    updateEvent(event.id, {
      status: 'Draft',
      moderationStatus: 'Pending',
      moderationNote: '',
      moderatedAt: null,
    })
  }

  const statusClass = status => {
    const classes = {
      Pending: 'pending',
      Approved: 'approved',
      Rejected: 'rejected',
      Unpublished: 'unpublished',
      Completed: 'completed',
      Cancelled: 'cancelled',
    }

    return classes[status] || 'pending'
  }

  return (
    <div className="admin-event-moderation">

      {/* HEADER */}

      <div className="aem-header">
        <div>
          <div className="aem-eyebrow">
            <ShieldCheck size={15} />
            SUPER ADMIN
          </div>

          <h1>Event Moderation</h1>

          <p>
            Review, approve and manage events submitted by campus clubs.
          </p>
        </div>

        <div className="aem-header-icon">
          <CalendarDays size={30} />
        </div>
      </div>


      {/* STATISTICS */}

      <div className="aem-stats">
        <StatCard
          icon={CalendarDays}
          label="Total Events"
          value={stats.total}
          tone="blue"
        />

        <StatCard
          icon={Clock3}
          label="Pending Review"
          value={stats.pending}
          tone="orange"
        />

        <StatCard
          icon={CheckCircle2}
          label="Approved"
          value={stats.approved}
          tone="green"
        />

        <StatCard
          icon={XCircle}
          label="Rejected"
          value={stats.rejected}
          tone="red"
        />

        <StatCard
          icon={Ban}
          label="Unpublished"
          value={stats.unpublished}
          tone="purple"
        />
      </div>


      {/* TOOLBAR */}

      <div className="aem-toolbar">
        <div className="aem-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search events, clubs or venues..."
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
        </div>

        <div className="aem-filter">
          <Filter size={17} />

          <select
            value={filter}
            onChange={event => setFilter(event.target.value)}
          >
            <option value="All">All Events</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Unpublished">Unpublished</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>


      {/* EVENT LIST */}

      <div className="aem-list-header">
        <div>
          <h2>Event Submissions</h2>
          <p>{filteredEvents.length} events found</p>
        </div>
      </div>

      {filteredEvents.length === 0 ? (
        <div className="aem-empty">
          <CalendarDays size={38} />
          <h3>No events found</h3>
          <p>Try changing your search or filter.</p>
        </div>
      ) : (
        <div className="aem-event-list">
          {filteredEvents.map(event => {
            const status = getModerationStatus(event)
            const eventTitle = event.title || event.name || 'Untitled Event'

            return (
              <div className="aem-event-card" key={event.id}>
                <div className="aem-event-main">

                  <div className="aem-event-icon">
                    <CalendarDays size={24} />
                  </div>

                  <div className="aem-event-info">
                    <div className="aem-event-title-row">
                      <h3>{eventTitle}</h3>

                      <span className={`aem-status ${statusClass(status)}`}>
                        {status}
                      </span>
                    </div>

                    <p className="aem-event-club">
                      {event.clubName || 'Campus Club'}
                    </p>

                    <div className="aem-event-meta">
                      <span>
                        <CalendarDays size={14} />
                        {formatDate(event.date)}
                      </span>

                      <span>
                        <MapPin size={14} />
                        {event.venue || 'Venue not specified'}
                      </span>

                      <span>
                        <Users size={14} />
                        {event.capacity || event.maxParticipants || 'N/A'} seats
                      </span>
                    </div>

                    {event.moderationNote && (
                      <div className="aem-note-preview">
                        <MessageSquare size={14} />
                        {event.moderationNote}
                      </div>
                    )}
                  </div>
                </div>

                <div className="aem-event-actions">
                  <button
                    className="aem-view-btn"
                    onClick={() => openDetails(event)}
                  >
                    <Eye size={16} />
                    View
                  </button>

                  {status === 'Pending' && (
                    <>
                      <button
                        className="aem-approve-btn"
                        onClick={() => {
                          setSelectedEvent(event)
                          setDecision('approve')
                          setShowDetails(true)
                          setReason('')
                          setMessage('')
                        }}
                      >
                        <CheckCircle2 size={16} />
                        Approve
                      </button>

                      <button
                        className="aem-reject-btn"
                        onClick={() => {
                          setSelectedEvent(event)
                          setDecision('reject')
                          setShowDetails(true)
                          setReason('')
                          setMessage('')
                        }}
                      >
                        <XCircle size={16} />
                        Reject
                      </button>
                    </>
                  )}

                  {status === 'Approved' && (
                    <button
                      className="aem-unpublish-btn"
                      onClick={() => unpublishEvent(event)}
                    >
                      <Ban size={16} />
                      Unpublish
                    </button>
                  )}

                  {(status === 'Rejected' || status === 'Unpublished') && (
                    <button
                      className="aem-restore-btn"
                      onClick={() => restorePending(event)}
                    >
                      <RotateCcw size={16} />
                      Re-review
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}


      {/* EVENT DETAILS / DECISION MODAL */}

      {showDetails && selectedEvent && (
        <div className="aem-modal-overlay" onClick={closeModal}>
          <div
            className="aem-modal"
            onClick={event => event.stopPropagation()}
          >
            <div className="aem-modal-header">
              <div>
                <span>EVENT REVIEW</span>
                <h2>
                  {selectedEvent.title || selectedEvent.name || 'Event Details'}
                </h2>
              </div>

              <button
                className="aem-close-btn"
                onClick={closeModal}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="aem-modal-body">

              <div className="aem-detail-grid">
                <div>
                  <span>Organising Club</span>
                  <strong>{selectedEvent.clubName || 'Not specified'}</strong>
                </div>

                <div>
                  <span>Category</span>
                  <strong>{selectedEvent.category || 'Not specified'}</strong>
                </div>

                <div>
                  <span>Event Date</span>
                  <strong>{formatDate(selectedEvent.date)}</strong>
                </div>

                <div>
                  <span>Venue</span>
                  <strong>{selectedEvent.venue || 'Not specified'}</strong>
                </div>

                <div>
                  <span>Capacity</span>
                  <strong>
                    {selectedEvent.capacity || selectedEvent.maxParticipants || 'Not specified'}
                  </strong>
                </div>

                <div>
                  <span>Current Status</span>
                  <strong>{getModerationStatus(selectedEvent)}</strong>
                </div>
              </div>

              <div className="aem-description">
                <span>Event Description</span>
                <p>
                  {selectedEvent.description || 'No description provided.'}
                </p>
              </div>

              {getModerationStatus(selectedEvent) === 'Pending' && (
                <div className="aem-decision-area">
                  <label htmlFor="aem-reason">
                    {decision === 'reject'
                      ? 'Reason for rejection *'
                      : 'Moderation note (optional)'}
                  </label>

                  <textarea
                    id="aem-reason"
                    rows="4"
                    placeholder="Enter your review note..."
                    value={reason}
                    onChange={event => setReason(event.target.value)}
                  />

                  {message && (
                    <div className="aem-error">
                      <AlertCircle size={15} />
                      {message}
                    </div>
                  )}

                  <div className="aem-decision-buttons">
                    <button
                      className="aem-approve-btn"
                      onClick={approveEvent}
                    >
                      <CheckCircle2 size={16} />
                      Approve & Publish
                    </button>

                    <button
                      className="aem-reject-btn"
                      onClick={rejectEvent}
                    >
                      <XCircle size={16} />
                      Reject Event
                    </button>
                  </div>
                </div>
              )}

              {getModerationStatus(selectedEvent) !== 'Pending' &&
                selectedEvent.moderationNote && (
                  <div className="aem-description">
                    <span>Previous Moderation Note</span>
                    <p>{selectedEvent.moderationNote}</p>
                  </div>
                )}
            </div>

            <div className="aem-modal-footer">
              <button onClick={closeModal}>Close</button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
