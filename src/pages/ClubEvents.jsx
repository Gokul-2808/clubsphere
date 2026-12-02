
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  Clock3,
  MapPin,
  Users,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Download,
  CheckCircle2,
  AlertCircle,
  Ticket,
  Image as ImageIcon,
  BarChart3,
  Megaphone,
  CalendarCheck,
  Sparkles,
  SlidersHorizontal,
} from 'lucide-react'

import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/useAuth'

const categories = [
  'Technology',
  'Entrepreneurship',
  'Creative',
  'Cultural',
  'Sports',
  'Other',
]

const statuses = [
  'draft',
  'published',
  'registration_closed',
  'completed',
  'cancelled',
]

const statusLabels = {
  draft: 'Draft',
  published: 'Published',
  registration_closed: 'Registration Closed',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

function dateToInput(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 16)
}

function inputToISO(value) {
  return value ? new Date(value).toISOString() : null
}

function formatDate(value) {
  if (!value) return 'Not scheduled'

  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatTime(value) {
  if (!value) return 'Time not set'

  return new Date(value).toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

function emptyForm() {
  const start = new Date()
  start.setDate(start.getDate() + 7)
  start.setHours(10, 0, 0, 0)

  const deadline = new Date(start)
  deadline.setDate(deadline.getDate() - 2)

  return {
    title: '',
    description: '',
    category: 'Technology',
    location: '',
    poster_url: '',
    starts_at: dateToInput(start),
    registration_deadline: dateToInput(deadline),
    capacity: 100,
    status: 'draft',
    club_id: '',
  }
}

function StatusBadge({ status }) {
  const value = status || 'draft'

  return (
    <span className={`ce-status ce-status-${value.replaceAll('_', '-')}`}>
      <span className="ce-status-dot" />
      {statusLabels[value] || value}
    </span>
  )
}

function StatCard({ icon: Icon, label, value, detail, color }) {
  return (
    <article className="ce-stat-card">
      <div className={`ce-stat-icon ce-icon-${color}`}>
        <Icon size={21} />
      </div>
      <div className="ce-stat-copy">
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{detail}</small>
      </div>
    </article>
  )
}

function downloadCSV(events) {
  const headers = [
    'Event ID',
    'Title',
    'Club',
    'Category',
    'Date',
    'Venue',
    'Capacity',
    'Registrations',
    'Status',
  ]

  const rows = events.map(event => [
    event.id,
    event.title,
    event.clubName,
    event.category,
    event.starts_at,
    event.location,
    event.capacity,
    event.registrations,
    statusLabels[event.status] || event.status,
  ])

  const escapeCSV = value =>
    `"${String(value ?? '').replaceAll('"', '""')}"`

  const csv = [headers, ...rows]
    .map(row => row.map(escapeCSV).join(','))
    .join('\n')

  const blob = new Blob(['\uFEFF' + csv], {
    type: 'text/csv;charset=utf-8;',
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = 'clubsphere-events.csv'
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export default function ClubEvents() {
  const { user } = useAuth()

  const [events, setEvents] = useState([])
  const [clubs, setClubs] = useState([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [showFilters, setShowFilters] = useState(false)

  const [showModal, setShowModal] = useState(false)
  const [editingEvent, setEditingEvent] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [formError, setFormError] = useState('')

  const [notice, setNotice] = useState('')
  const [noticeType, setNoticeType] = useState('success')

  const showMessage = (message, type = 'success') => {
    setNotice(message)
    setNoticeType(type)
  }

  // ==========================================
  // LOAD CLUBS AND EVENTS FROM SUPABASE
  // ==========================================

  const loadData = useCallback(async () => {
    try {
      const { data: clubData, error: clubError } = await supabase
        .from('clubs')
        .select('id, name')
        .order('name')

      if (clubError) throw clubError

      setClubs(clubData || [])

      const { data: eventData, error: eventError } = await supabase
        .from('events')
        .select('*')
        .order('starts_at', { ascending: true })

      if (eventError) throw eventError

      const { data: registrationData, error: registrationError } =
        await supabase
          .from('registrations')
          .select('event_id')

      if (registrationError) throw registrationError

      const counts = {}

      ;(registrationData || []).forEach(registration => {
        counts[registration.event_id] =
          (counts[registration.event_id] || 0) + 1
      })

      const clubNames = {}

      ;(clubData || []).forEach(club => {
        clubNames[club.id] = club.name
      })

      setEvents(
        (eventData || []).map(event => ({
          ...event,
          registrations: counts[event.id] || 0,
          clubName: clubNames[event.club_id] || 'Unknown club',
        }))
      )
    } catch (error) {
      console.error('Event loading error:', error)
      showMessage(
        error.message || 'Unable to load events from Supabase.',
        'error'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  // Deferred initial loading prevents a synchronous state update in the effect.
  useEffect(() => {
    let cancelled = false

    const timer = window.setTimeout(() => {
      if (!cancelled) {
        void loadData()
      }
    }, 0)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [loadData])

  // ==========================================
  // STATISTICS
  // ==========================================

  const totalEvents = events.length

  const publishedEvents = events.filter(
    event => event.status === 'published'
  ).length

  const draftEvents = events.filter(
    event => event.status === 'draft'
  ).length

  const totalRegistrations = events.reduce(
    (total, event) => total + Number(event.registrations || 0),
    0
  )

  const totalCapacity = events.reduce(
    (total, event) => total + Number(event.capacity || 0),
    0
  )

  const registrationPercentage = totalCapacity > 0
    ? Math.min(100, Math.round(totalRegistrations / totalCapacity * 100))
    : 0

  // ==========================================
  // SEARCH AND FILTER
  // ==========================================

  const filteredEvents = useMemo(() => {
    const query = search.toLowerCase().trim()

    return events.filter(event => {
      const searchable = [
        event.title,
        event.category,
        event.location,
        event.clubName,
        event.id,
      ].join(' ').toLowerCase()

      return (
        searchable.includes(query) &&
        (statusFilter === 'All' || event.status === statusFilter) &&
        (categoryFilter === 'All' || event.category === categoryFilter)
      )
    })
  }, [events, search, statusFilter, categoryFilter])

  const clearFilters = () => {
    setSearch('')
    setStatusFilter('All')
    setCategoryFilter('All')
  }

  // ==========================================
  // MODAL
  // ==========================================

  const openCreateModal = () => {
    setEditingEvent(null)
    setFormData({
      ...emptyForm(),
      club_id: clubs.length === 1 ? clubs[0].id : '',
    })
    setFormError('')
    setShowModal(true)
  }

  const openEditModal = event => {
    setEditingEvent(event.id)

    setFormData({
      title: event.title || '',
      description: event.description || '',
      category: event.category || 'Technology',
      location: event.location || '',
      poster_url: event.poster_url || '',
      starts_at: dateToInput(event.starts_at),
      registration_deadline: dateToInput(
        event.registration_deadline
      ),
      capacity: event.capacity || 100,
      status: event.status || 'draft',
      club_id: event.club_id,
    })

    setFormError('')
    setShowModal(true)
  }

  const closeModal = () => {
    if (saving) return

    setShowModal(false)
    setEditingEvent(null)
    setFormData(emptyForm())
    setFormError('')
  }

  const handleInputChange = event => {
    const { name, value } = event.target

    setFormData(previous => ({
      ...previous,
      [name]: value,
    }))

    setFormError('')
  }

  // ==========================================
  // VALIDATION
  // ==========================================

  const validateEvent = () => {
    if (!formData.club_id) return 'Please select a club.'
    if (!formData.title.trim()) return 'Enter an event title.'
    if (!formData.description.trim()) return 'Enter an event description.'
    if (!formData.location.trim()) return 'Enter an event venue.'
    if (!formData.starts_at) return 'Select the event date and time.'
    if (!formData.registration_deadline) {
      return 'Select the registration deadline.'
    }

    const start = new Date(formData.starts_at)
    const deadline = new Date(formData.registration_deadline)

    if (Number.isNaN(start.getTime()) || Number.isNaN(deadline.getTime())) {
      return 'Please enter valid event dates.'
    }

    if (deadline > start) {
      return 'Registration deadline cannot be after the event starts.'
    }

    const capacity = Number(formData.capacity)

    if (!Number.isInteger(capacity) || capacity < 1) {
      return 'Capacity must be a positive whole number.'
    }

    if (
      formData.status === 'published' &&
      start < new Date()
    ) {
      return 'A past event cannot be published.'
    }

    if (
      formData.status === 'published' &&
      deadline < new Date()
    ) {
      return 'A published event must have an open registration deadline.'
    }

    if (
      formData.status === 'completed' &&
      start > new Date()
    ) {
      return 'A future event cannot be marked as completed.'
    }

    if (editingEvent) {
      const existing = events.find(item => item.id === editingEvent)

      if (existing && capacity < existing.registrations) {
        return 'Capacity cannot be lower than current registrations.'
      }
    }

    return ''
  }

  // ==========================================
  // CREATE / UPDATE EVENT
  // ==========================================

  const handleSaveEvent = async event => {
    event.preventDefault()

    const validationError = validateEvent()

    if (validationError) {
      setFormError(validationError)
      return
    }

    if (!user?.id) {
      setFormError('Your login session is unavailable. Please log in again.')
      return
    }

    setSaving(true)
    setFormError('')

    try {
      const payload = {
        club_id: formData.club_id,
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category,
        location: formData.location.trim(),
        poster_url: formData.poster_url.trim() || null,
        starts_at: inputToISO(formData.starts_at),
        registration_deadline: inputToISO(
          formData.registration_deadline
        ),
        capacity: Number(formData.capacity),
        status: formData.status,
        updated_at: new Date().toISOString(),
      }

      let error

      if (editingEvent) {
        const result = await supabase
          .from('events')
          .update(payload)
          .eq('id', editingEvent)

        error = result.error
      } else {
        const result = await supabase
          .from('events')
          .insert({
            ...payload,
            created_by: user.id,
          })

        error = result.error
      }

      if (error) throw error

      await loadData()

      closeModal()

      showMessage(
        editingEvent
          ? 'Event updated successfully.'
          : 'Event created successfully.'
      )
    } catch (error) {
      console.error('Event save error:', error)
      setFormError(error.message || 'Unable to save event.')
    } finally {
      setSaving(false)
    }
  }

  // ==========================================
  // DELETE EVENT
  // ==========================================

  const handleDeleteEvent = async event => {
    if (event.registrations > 0) {
      showMessage(
        'This event has registrations. Cancel it instead of deleting it.',
        'error'
      )
      return
    }

    if (!window.confirm(`Delete "${event.title}" permanently?`)) {
      return
    }

    try {
      const { error } = await supabase
        .from('events')
        .delete()
        .eq('id', event.id)

      if (error) throw error

      await loadData()
      showMessage('Event deleted successfully.')
    } catch (error) {
      console.error('Event deletion error:', error)
      showMessage(error.message || 'Unable to delete event.', 'error')
    }
  }

  // ==========================================
  // UPDATE EVENT STATUS
  // ==========================================

  const handleStatusChange = async (event, newStatus) => {
    const start = new Date(event.starts_at)
    const deadline = event.registration_deadline
      ? new Date(event.registration_deadline)
      : null

    if (newStatus === 'published' && start < new Date()) {
      showMessage('A past event cannot be published.', 'error')
      return
    }

    if (
      newStatus === 'published' &&
      deadline &&
      deadline < new Date()
    ) {
      showMessage('The registration deadline has passed.', 'error')
      return
    }

    if (newStatus === 'completed' && start > new Date()) {
      showMessage('A future event cannot be completed.', 'error')
      return
    }

    try {
      const { error } = await supabase
        .from('events')
        .update({
          status: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq('id', event.id)

      if (error) throw error

      await loadData()
      showMessage(
        `${event.title} status changed to ${statusLabels[newStatus]}.`
      )
    } catch (error) {
      console.error('Status update error:', error)
      showMessage(error.message || 'Unable to update status.', 'error')
    }
  }

  const handleExport = () => {
    if (!filteredEvents.length) {
      showMessage('There are no events to export.', 'error')
      return
    }

    downloadCSV(filteredEvents)
    showMessage('Event report exported successfully.')
  }

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="club-events-page">

      <header className="ce-page-header">
        <div className="ce-heading-copy">
          <div className="ce-eyebrow">
            <Sparkles size={14} />
            CLUB MANAGEMENT
          </div>

          <h1>Event Management</h1>
          <p>Create, publish and manage events across your campus.</p>
        </div>

        <div className="ce-header-actions">
          <button
            type="button"
            className="ce-export-button"
            onClick={handleExport}
          >
            <Download size={17} />
            Export Report
          </button>

          <button
            type="button"
            className="ce-create-button"
            onClick={openCreateModal}
          >
            <Plus size={18} />
            Create Event
          </button>
        </div>
      </header>

      {notice && (
        <div className={`ce-notice ${noticeType}`} role="status">
          {noticeType === 'success'
            ? <CheckCircle2 size={18} />
            : <AlertCircle size={18} />}

          <span>{notice}</span>

          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="Dismiss notification"
          >
            <X size={17} />
          </button>
        </div>
      )}

      <section className="ce-stats-grid">
        <StatCard
          icon={CalendarDays}
          label="Total Events"
          value={totalEvents}
          detail="All created events"
          color="blue"
        />

        <StatCard
          icon={CheckCircle2}
          label="Published Events"
          value={publishedEvents}
          detail="Visible to students"
          color="green"
        />

        <StatCard
          icon={Ticket}
          label="Registrations"
          value={totalRegistrations}
          detail="Across all events"
          color="purple"
        />

        <StatCard
          icon={Users}
          label="Draft Events"
          value={draftEvents}
          detail="Not yet published"
          color="orange"
        />
      </section>

      <section className="ce-overview-card">
        <div className="ce-overview-icon">
          <BarChart3 size={22} />
        </div>

        <div className="ce-overview-main">
          <div className="ce-overview-title-row">
            <div>
              <h2>Registration overview</h2>
              <p>
                {totalRegistrations.toLocaleString()} registrations out of{' '}
                {totalCapacity.toLocaleString()} available places
              </p>
            </div>

            <strong>{registrationPercentage}%</strong>
          </div>

          <div
            className="ce-overview-progress"
            role="progressbar"
            aria-valuenow={registrationPercentage}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span style={{ width: `${registrationPercentage}%` }} />
          </div>

          <div className="ce-overview-foot">
            <span>{totalRegistrations.toLocaleString()} registered</span>
            <span>
              {Math.max(0, totalCapacity - totalRegistrations)} places remaining
            </span>
          </div>
        </div>
      </section>

      <section className="ce-events-section">
        <div className="ce-section-heading">
          <div>
            <div className="ce-section-kicker">CAMPUS CALENDAR</div>
            <h2>All Events</h2>
            <p>View, organize and manage events across all clubs.</p>
          </div>

          <span className="ce-result-count">
            {filteredEvents.length} events
          </span>
        </div>

        <div className="ce-toolbar">
          <div className="ce-search">
            <Search size={18} />

            <input
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search events, venue or club..."
              aria-label="Search events"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <button
            type="button"
            className={`ce-filter-button ${showFilters ? 'active' : ''}`}
            onClick={() => setShowFilters(previous => !previous)}
          >
            <SlidersHorizontal size={17} />
            Filters
          </button>
        </div>

        {showFilters && (
          <div className="ce-filter-panel">
            <label>
              <span>Status</span>
              <select
                value={statusFilter}
                onChange={event => setStatusFilter(event.target.value)}
              >
                <option value="All">All statuses</option>
                {statuses.map(status => (
                  <option key={status} value={status}>
                    {statusLabels[status]}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span>Category</span>
              <select
                value={categoryFilter}
                onChange={event => setCategoryFilter(event.target.value)}
              >
                <option value="All">All categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <button type="button" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        )}

        <div className="ce-active-filters">
          <span>
            Showing <strong>{filteredEvents.length}</strong> of{' '}
            <strong>{events.length}</strong> events
          </span>

          {(statusFilter !== 'All' || categoryFilter !== 'All' || search) && (
            <button type="button" onClick={clearFilters}>
              <X size={14} />
              Clear all
            </button>
          )}
        </div>

        {loading ? (
          <div className="ce-empty-state">
            <p>Loading events from Supabase...</p>
          </div>
        ) : filteredEvents.length > 0 ? (
          <div className="ce-event-grid">
            {filteredEvents.map(event => {
              const capacity = Number(event.capacity || 0)
              const registrations = Number(event.registrations || 0)
              const availableSeats = Math.max(0, capacity - registrations)

              const percentage = capacity > 0
                ? Math.min(100, Math.round(registrations / capacity * 100))
                : 0

              return (
                <article className="ce-event-card" key={event.id}>
                  <div className="ce-event-cover">
                    {event.poster_url ? (
                      <img
                        src={event.poster_url}
                        alt={`${event.title} poster`}
                        loading="lazy"
                        onError={eventTarget => {
                          eventTarget.currentTarget.style.display = 'none'
                        }}
                      />
                    ) : (
                      <div className="ce-cover-placeholder">
                        <div className="ce-cover-decoration ce-cover-decoration-one" />
                        <div className="ce-cover-decoration ce-cover-decoration-two" />
                        <div className="ce-cover-placeholder-icon">
                          <ImageIcon size={28} />
                        </div>
                        <span>CLUBSPHERE EVENT</span>
                      </div>
                    )}

                    <span className="ce-category-pill">
                      {event.category || 'Other'}
                    </span>
                  </div>

                  <div className="ce-event-content">
                    <div className="ce-event-topline">
                      <span className="ce-event-id">
                        {String(event.id).slice(0, 8)}
                      </span>
                      <StatusBadge status={event.status} />
                    </div>

                    <h3>{event.title}</h3>

                    <p className="ce-event-description">
                      {event.description || 'No description available.'}
                    </p>

                    <div className="ce-event-meta">
                      <div>
                        <CalendarDays size={16} />
                        <span>{formatDate(event.starts_at)}</span>
                      </div>

                      <div>
                        <Clock3 size={16} />
                        <span>{formatTime(event.starts_at)}</span>
                      </div>

                      <div>
                        <MapPin size={16} />
                        <span>{event.location || 'Venue not set'}</span>
                      </div>
                    </div>

                    <p className="ce-event-club">
                      <strong>Club:</strong> {event.clubName}
                    </p>

                    <div className="ce-capacity-block">
                      <div className="ce-capacity-heading">
                        <span>
                          <Users size={15} />
                          Registrations
                        </span>
                        <strong>{registrations} / {capacity}</strong>
                      </div>

                      <div
                        className="ce-capacity-progress"
                        role="progressbar"
                        aria-valuenow={percentage}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <span style={{ width: `${percentage}%` }} />
                      </div>

                      <small>
                        {availableSeats === 0
                          ? 'Capacity reached'
                          : `${availableSeats} places remaining`}
                      </small>
                    </div>

                    <div className="ce-deadline">
                      <CalendarCheck size={15} />
                      <span>
                        Registration deadline:{' '}
                        <strong>
                          {formatDate(event.registration_deadline)}
                        </strong>
                      </span>
                    </div>

                    <div className="ce-card-actions">
                      <button
                        type="button"
                        className="ce-edit-button"
                        onClick={() => openEditModal(event)}
                      >
                        <Pencil size={15} />
                        Edit event
                      </button>

                      <button
                        type="button"
                        className="ce-delete-button"
                        onClick={() => handleDeleteEvent(event)}
                        aria-label={`Delete ${event.title}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="ce-status-control">
                      <label htmlFor={`status-${event.id}`}>
                        Update event status
                      </label>

                      <select
                        id={`status-${event.id}`}
                        value={event.status}
                        onChange={eventInput =>
                          handleStatusChange(event, eventInput.target.value)
                        }
                      >
                        {statuses.map(status => (
                          <option key={status} value={status}>
                            {statusLabels[status]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="ce-empty-state">
            <div className="ce-empty-icon">
              <CalendarDays size={30} />
            </div>

            <h3>No events found</h3>
            <p>No events match your current search or filters.</p>

            <button type="button" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        )}
      </section>

      <div className="ce-footer-note">
        <Megaphone size={17} />
        <span>
          Published events can be displayed in Student Event Discovery.
        </span>
      </div>

      {/* ======================================
          CREATE / EDIT MODAL
      ====================================== */}

      {showModal && (
        <div
          className="ce-modal-overlay"
          onMouseDown={event => {
            if (event.target === event.currentTarget) closeModal()
          }}
        >
          <form className="ce-modal" onSubmit={handleSaveEvent}>
            <div className="ce-modal-header">
              <div>
                <span className="ce-modal-kicker">EVENT WORKSPACE</span>
                <h2>{editingEvent ? 'Edit Event' : 'Create New Event'}</h2>
                <p>
                  Manage an event for any club in ClubSphere.
                </p>
              </div>

              <button
                type="button"
                className="ce-modal-close"
                onClick={closeModal}
                aria-label="Close modal"
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div className="ce-form-error" role="alert">
                <AlertCircle size={17} />
                {formError}
              </div>
            )}

            <div className="ce-form-grid">

              <label className="ce-form-field ce-form-full">
                <span>Select Club *</span>
                <select
                  name="club_id"
                  value={formData.club_id}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Choose a club</option>
                  {clubs.map(club => (
                    <option key={club.id} value={club.id}>
                      {club.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="ce-form-field ce-form-full">
                <span>Event title *</span>
                <input
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Example: Web Development Workshop"
                  maxLength={120}
                  required
                />
              </label>

              <label className="ce-form-field ce-form-full">
                <span>Description *</span>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe the event..."
                  rows={4}
                  maxLength={1000}
                  required
                />
              </label>

              <label className="ce-form-field">
                <span>Category</span>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                >
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>

              <label className="ce-form-field">
                <span>Maximum capacity *</span>
                <input
                  type="number"
                  name="capacity"
                  value={formData.capacity}
                  onChange={handleInputChange}
                  min="1"
                  step="1"
                  required
                />
              </label>

              <label className="ce-form-field ce-form-full">
                <span>Event date and time *</span>
                <input
                  type="datetime-local"
                  name="starts_at"
                  value={formData.starts_at}
                  onChange={handleInputChange}
                  required
                />
              </label>

              <label className="ce-form-field ce-form-full">
                <span>Registration deadline *</span>
                <input
                  type="datetime-local"
                  name="registration_deadline"
                  value={formData.registration_deadline}
                  onChange={handleInputChange}
                  required
                />
              </label>

              <label className="ce-form-field ce-form-full">
                <span>Venue *</span>
                <input
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  placeholder="Enter event location"
                  maxLength={150}
                  required
                />
              </label>

              <label className="ce-form-field ce-form-full">
                <span>Event poster image URL</span>
                <input
                  type="url"
                  name="poster_url"
                  value={formData.poster_url}
                  onChange={handleInputChange}
                  placeholder="https://example.com/event-poster.jpg"
                />
              </label>

              <label className="ce-form-field ce-form-full">
                <span>Event status</span>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                >
                  {statuses.map(status => (
                    <option key={status} value={status}>
                      {statusLabels[status]}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="ce-modal-actions">
              <button
                type="button"
                className="ce-cancel-button"
                onClick={closeModal}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="ce-submit-button"
                disabled={saving}
              >
                {saving ? (
                  'Saving...'
                ) : editingEvent ? (
                  <>
                    <CheckCircle2 size={17} />
                    Save Changes
                  </>
                ) : (
                  <>
                    <Plus size={18} />
                    Create Event
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
