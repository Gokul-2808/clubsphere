
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import {
  Search,
  CalendarDays,
  Clock3,
  MapPin,
  Users,
  Ticket,
  ArrowUpRight,
  X,
  CheckCircle2,
  Sparkles,
  AlertCircle,
  Building2,
  SlidersHorizontal,
  ChevronDown,
  Armchair,
} from 'lucide-react'

import { initialEvents } from '../data/initialEvents'

const EVENT_KEY = 'clubsphere-demo-events'
const REGISTRATION_KEY = 'clubsphere-demo-registrations'
const STUDENT_KEY = 'clubsphere-demo-student-email'

const categories = [
  'All',
  'Technology',
  'Entrepreneurship',
  'Creative',
  'Cultural',
  'Sports',
  'Other',
]

function getToday() {
  const date = new Date()

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

function formatDate(value) {
  if (!value) return 'Date not available'

  const date = new Date(`${value}T00:00:00`)

  if (Number.isNaN(date.getTime())) {
    return 'Date not available'
  }

  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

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

function createTicketId() {
  const randomValue =
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 10).toUpperCase()
      : Math.random().toString(36).slice(2, 12).toUpperCase()

  return `CS-${randomValue}`
}

function getRegistrationState(event) {
  if (event.status !== 'Published') return 'unavailable'

  if (event.date < getToday()) return 'completed'

  if (event.deadline && event.deadline < getToday()) {
    return 'closed'
  }

  const capacity = Number(event.capacity || 0)
  const registrations = Number(event.registrations || 0)

  if (capacity > 0 && registrations >= capacity) {
    return 'full'
  }

  return 'open'
}

const stateLabels = {
  open: 'Registration open',
  full: 'Fully booked',
  closed: 'Registration closed',
  completed: 'Event completed',
  unavailable: 'Unavailable',
}

export default function StudentEvents() {
  const navigate = useNavigate()

  const [events, setEvents] = useState(() =>
    readArray(EVENT_KEY, initialEvents)
  )

  const [registrations, setRegistrations] = useState(() =>
    readArray(REGISTRATION_KEY, [])
  )

  const [studentEmail, setStudentEmail] = useState(() => {
    try {
      return localStorage.getItem(STUDENT_KEY) || ''
    } catch {
      return ''
    }
  })

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [showFilters, setShowFilters] = useState(false)

  const [selectedEvent, setSelectedEvent] = useState(null)
  const [showModal, setShowModal] = useState(false)

  const [formData, setFormData] = useState({
    studentName: '',
    studentEmail: '',
    department: '',
  })

  const [formError, setFormError] = useState('')
  const [successTicket, setSuccessTicket] = useState(null)

  // Save events
  useEffect(() => {
    try {
      localStorage.setItem(EVENT_KEY, JSON.stringify(events))
    } catch (error) {
      console.error('Unable to save events:', error)
    }
  }, [events])

  // Save registrations
  useEffect(() => {
    try {
      localStorage.setItem(
        REGISTRATION_KEY,
        JSON.stringify(registrations)
      )
    } catch (error) {
      console.error('Unable to save registrations:', error)
    }
  }, [registrations])

  // Save student email
  useEffect(() => {
    try {
      if (studentEmail) {
        localStorage.setItem(STUDENT_KEY, studentEmail)
      }
    } catch (error) {
      console.error('Unable to save student email:', error)
    }
  }, [studentEmail])

  // Upcoming published events
  const upcomingEvents = useMemo(() => {
    return events.filter(
      event =>
        event.status === 'Published' &&
        event.date >= getToday()
    )
  }, [events])

  // Search and category filtering
  const filteredEvents = useMemo(() => {
    const query = search.trim().toLowerCase()

    return upcomingEvents.filter(event => {
      const searchableText = [
        event.title,
        event.description,
        event.category,
        event.venue,
        event.organizer,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      const matchesSearch = searchableText.includes(query)

      const matchesCategory =
        category === 'All' || event.category === category

      return matchesSearch && matchesCategory
    })
  }, [upcomingEvents, search, category])

  const normalizedEmail = studentEmail.trim().toLowerCase()

  const myRegistrations = registrations.filter(registration => {
    return (
      normalizedEmail &&
      (registration.studentEmail || '').toLowerCase() === normalizedEmail
    )
  })

  const categoryCount = new Set(
    upcomingEvents.map(event => event.category).filter(Boolean)
  ).size

  function isRegistered(eventId) {
    return registrations.some(registration => {
      return (
        registration.eventId === eventId &&
        normalizedEmail &&
        (registration.studentEmail || '').toLowerCase() === normalizedEmail
      )
    })
  }

  // Open registration form
  function openRegistration(event) {
    setSelectedEvent(event)

    setFormData({
      studentName: '',
      studentEmail: studentEmail,
      department: '',
    })

    setFormError('')
    setShowModal(true)
  }

  function closeModal() {
    setShowModal(false)
    setSelectedEvent(null)
    setFormError('')
  }

  function handleInputChange(event) {
    const { name, value } = event.target

    setFormData(previous => ({
      ...previous,
      [name]: value,
    }))
  }

  // Validate registration
  function validateRegistration() {
    if (!formData.studentName.trim()) {
      return 'Please enter your full name.'
    }

    if (!formData.studentEmail.trim()) {
      return 'Please enter your email address.'
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(formData.studentEmail.trim())) {
      return 'Please enter a valid email address.'
    }

    if (!formData.department) {
      return 'Please select your department.'
    }

    if (!selectedEvent) {
      return 'Please select an event.'
    }

    const latestEvent = events.find(
      event => event.id === selectedEvent.id
    )

    if (!latestEvent) {
      return 'This event is no longer available.'
    }

    if (latestEvent.status !== 'Published') {
      return 'This event is not accepting registrations.'
    }

    if (latestEvent.date < getToday()) {
      return 'This event has already ended.'
    }

    if (
      latestEvent.deadline &&
      latestEvent.deadline < getToday()
    ) {
      return 'The registration deadline has passed.'
    }

    const capacity = Number(latestEvent.capacity || 0)
    const count = Number(latestEvent.registrations || 0)

    if (capacity > 0 && count >= capacity) {
      return 'Sorry! This event is fully booked.'
    }

    const email = formData.studentEmail.trim().toLowerCase()

    const duplicate = registrations.some(registration => {
      return (
        registration.eventId === latestEvent.id &&
        (registration.studentEmail || '').toLowerCase() === email
      )
    })

    if (duplicate) {
      return 'You have already registered for this event.'
    }

    return ''
  }

  // Submit registration
  function handleRegistrationSubmit(event) {
    event.preventDefault()

    const error = validateRegistration()

    if (error) {
      setFormError(error)
      return
    }

    const latestEvent = events.find(
      item => item.id === selectedEvent.id
    )

    if (!latestEvent) return

    const id = createTicketId()
    const email = formData.studentEmail.trim().toLowerCase()

    const newRegistration = {
      id,
      ticketId: id,
      eventId: latestEvent.id,
      eventTitle: latestEvent.title,
      eventDate: latestEvent.date,
      eventTime: latestEvent.time,
      eventVenue: latestEvent.venue,
      eventCategory: latestEvent.category,
      studentName: formData.studentName.trim(),
      studentEmail: email,
      department: formData.department,
      registeredAt: new Date().toISOString(),
      status: 'Confirmed',
      attendanceStatus: 'Not Attended',
    }

    setRegistrations(previous => [
      newRegistration,
      ...previous,
    ])

    setEvents(previous =>
      previous.map(item =>
        item.id === latestEvent.id
          ? {
              ...item,
              registrations:
                Number(item.registrations || 0) + 1,
            }
          : item
      )
    )

    setStudentEmail(email)
    setSuccessTicket(newRegistration)

    closeModal()
  }

  function handleEventAction(event) {
    if (isRegistered(event.id)) {
      navigate('/student/tickets')
      return
    }

    if (getRegistrationState(event) === 'open') {
      openRegistration(event)
    }
  }

  function clearFilters() {
    setSearch('')
    setCategory('All')
  }

  return (
    <main className="student-events-page">

      {/* HERO SECTION */}

      <section className="se-hero">
        <div className="se-hero-copy">

          <span className="se-eyebrow">
            <Sparkles size={14} />
            STUDENT COMMUNITY
          </span>

          <h1>Discover campus events</h1>

          <p>
            Find experiences that inspire you, build new skills
            and connect with your campus community.
          </p>

          <div className="se-hero-meta">
            <span>
              <CalendarDays size={15} />
              {upcomingEvents.length} upcoming events
            </span>

            <span>
              <Users size={15} />
              Open to your campus community
            </span>
          </div>
        </div>

        <div className="se-hero-art" aria-hidden="true">
          <div className="se-art-orbit se-art-orbit-one" />
          <div className="se-art-orbit se-art-orbit-two" />

          <div className="se-art-icon">
            <CalendarDays size={44} />
          </div>

          <span className="se-art-spark se-art-spark-one">✦</span>
          <span className="se-art-spark se-art-spark-two">✧</span>
        </div>
      </section>

      {/* REGISTRATION SUCCESS */}

      {successTicket && (
        <section className="se-success" role="status">

          <div className="se-success-icon">
            <CheckCircle2 size={22} />
          </div>

          <div className="se-success-copy">
            <strong>You're registered!</strong>

            <p>
              {successTicket.eventTitle} is confirmed.
              Ticket ID: <b>{successTicket.ticketId}</b>
            </p>
          </div>

          <button
            type="button"
            className="se-success-ticket"
            onClick={() => navigate('/student/tickets')}
          >
            View ticket
            <ArrowUpRight size={15} />
          </button>

          <button
            type="button"
            className="se-icon-button"
            aria-label="Dismiss"
            onClick={() => setSuccessTicket(null)}
          >
            <X size={17} />
          </button>
        </section>
      )}

      {/* STATISTICS */}

      <section className="se-stats">

        <article className="se-stat-card">
          <div className="se-stat-icon se-stat-indigo">
            <CalendarDays size={21} />
          </div>

          <div>
            <span>Upcoming events</span>
            <strong>{upcomingEvents.length}</strong>
            <small>Published and upcoming</small>
          </div>
        </article>

        <article className="se-stat-card">
          <div className="se-stat-icon se-stat-green">
            <Ticket size={21} />
          </div>

          <div>
            <span>My registrations</span>
            <strong>{myRegistrations.length}</strong>
            <small>Your confirmed bookings</small>
          </div>
        </article>

        <article className="se-stat-card">
          <div className="se-stat-icon se-stat-orange">
            <Users size={21} />
          </div>

          <div>
            <span>Event categories</span>
            <strong>{categoryCount}</strong>
            <small>Explore different interests</small>
          </div>
        </article>

        <article className="se-stat-card">
          <div className="se-stat-icon se-stat-blue">
            <Armchair size={21} />
          </div>

          <div>
            <span>Events to explore</span>
            <strong>{filteredEvents.length}</strong>
            <small>Matching your filters</small>
          </div>
        </article>

      </section>

      {/* EVENTS SECTION */}

      <section className="se-events-panel">

        <div className="se-panel-heading">

          <div>
            <span className="se-section-kicker">
              WHAT'S HAPPENING
            </span>

            <h2>Explore campus events</h2>

            <p>
              Discover upcoming events and reserve your spot.
            </p>
          </div>

          <span className="se-result-count">
            {filteredEvents.length} events
          </span>

        </div>

        {/* SEARCH AND FILTERS */}

        <div className="se-toolbar">

          <label className="se-search">
            <Search size={18} />

            <input
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search by event, category, club or venue..."
              aria-label="Search events"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </label>

          <button
            type="button"
            className={`se-filter-toggle ${showFilters ? 'is-active' : ''}`}
            onClick={() => setShowFilters(value => !value)}
            aria-expanded={showFilters}
          >
            <SlidersHorizontal size={17} />
            Filters
            <ChevronDown
              size={15}
              className={showFilters ? 'is-rotated' : ''}
            />
          </button>

        </div>

        {/* CATEGORY FILTERS */}

        {showFilters && (
          <div className="se-filter-area">

            <span className="se-filter-label">
              Categories
            </span>

            <div className="se-category-list">
              {categories.map(item => (
                <button
                  type="button"
                  key={item}
                  className={category === item ? 'is-selected' : ''}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="se-clear-filter"
              onClick={clearFilters}
            >
              Clear filters
            </button>

          </div>
        )}

        <div className="se-active-filter-row">
          <span>
            Showing <b>{filteredEvents.length}</b> of{' '}
            <b>{upcomingEvents.length}</b> upcoming events
            {category !== 'All' ? ` · ${category}` : ''}
          </span>

          {(search || category !== 'All') && (
            <button type="button" onClick={clearFilters}>
              Reset filters <X size={13} />
            </button>
          )}
        </div>

        {/* EVENT CARDS */}

        {filteredEvents.length > 0 ? (

          <div className="se-event-grid">

            {filteredEvents.map(item => {
              const state = getRegistrationState(item)
              const registered = isRegistered(item.id)

              const capacity = Number(item.capacity || 0)
              const count = Number(item.registrations || 0)

              const seatsLeft =
                capacity > 0
                  ? Math.max(0, capacity - count)
                  : null

              const fill =
                capacity > 0
                  ? Math.min(100, (count / capacity) * 100)
                  : 0

              return (
                <article
                  className="se-event-card"
                  key={item.id}
                >

                  <div className="se-poster">

                    {item.posterUrl ? (
                      <img
                        src={item.posterUrl}
                        alt={item.title}
                        loading="lazy"
                      />
                    ) : (
                      <div className="se-poster-placeholder">
                        <div className="se-poster-decoration" />
                        <CalendarDays size={38} />
                        <span>CAMPUS EVENT</span>
                      </div>
                    )}

                    <span className="se-category-badge">
                      {item.category || 'Campus'}
                    </span>

                    {registered && (
                      <span className="se-registered-badge">
                        <CheckCircle2 size={13} />
                        Registered
                      </span>
                    )}

                  </div>

                  <div className="se-card-body">

                    <div className="se-card-organizer">
                      <Building2 size={14} />

                      <span>
                        {item.organizer || 'ClubSphere Club'}
                      </span>

                      <span className={`se-status-pill se-status-${state}`}>
                        <i />
                        {stateLabels[state]}
                      </span>
                    </div>

                    <h3>{item.title}</h3>

                    <p className="se-description">
                      {item.description ||
                        'Join this campus event and be part of the experience.'}
                    </p>

                    <div className="se-event-details">

                      <div>
                        <CalendarDays size={15} />
                        <span>{formatDate(item.date)}</span>
                      </div>

                      <div>
                        <Clock3 size={15} />
                        <span>{item.time || 'Time to be announced'}</span>
                      </div>

                      <div>
                        <MapPin size={15} />
                        <span>{item.venue || 'Venue to be announced'}</span>
                      </div>

                    </div>

                    <div className="se-capacity">

                      <div className="se-capacity-heading">
                        <span>
                          <Users size={14} />
                          Registration
                        </span>

                        <b>
                          {capacity > 0
                            ? `${count} / ${capacity}`
                            : `${count} registered`}
                        </b>
                      </div>

                      {capacity > 0 && (
                        <div className="se-capacity-track">
                          <span style={{ width: `${fill}%` }} />
                        </div>
                      )}

                      <small>
                        {capacity > 0
                          ? `${seatsLeft} seats remaining`
                          : 'Capacity not specified'}
                      </small>

                    </div>

                    {item.deadline && (
                      <div className="se-deadline">
                        <Clock3 size={14} />
                        Deadline:
                        <b>{formatDate(item.deadline)}</b>
                      </div>
                    )}

                    <button
                      type="button"
                      className={`se-register-button ${registered ? 'is-registered' : ''}`}
                      onClick={() => handleEventAction(item)}
                      disabled={!registered && state !== 'open'}
                    >
                      {registered ? (
                        <>
                          View my ticket
                          <Ticket size={16} />
                        </>
                      ) : state === 'open' ? (
                        <>
                          Register now
                          <ArrowUpRight size={16} />
                        </>
                      ) : (
                        stateLabels[state]
                      )}
                    </button>

                  </div>
                </article>
              )
            })}

          </div>

        ) : (

          <div className="se-empty-state">

            <div className="se-empty-icon">
              <CalendarDays size={30} />
            </div>

            <h3>No events found</h3>

            <p>
              Try a different search term or clear your selected filters.
            </p>

            <button type="button" onClick={clearFilters}>
              Clear filters
            </button>

          </div>

        )}

      </section>

      {/* REGISTRATION MODAL */}

      {showModal && selectedEvent && (

        <div
          className="se-modal-backdrop"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              closeModal()
            }
          }}
        >

          <form
            className="se-modal"
            onSubmit={handleRegistrationSubmit}
          >

            <div className="se-modal-header">

              <div>
                <span className="se-section-kicker">
                  EVENT REGISTRATION
                </span>

                <h2>Reserve your spot</h2>

                <p>
                  Complete your details to confirm registration.
                </p>
              </div>

              <button
                type="button"
                className="se-icon-button"
                onClick={closeModal}
                aria-label="Close"
              >
                <X size={19} />
              </button>

            </div>

            <div className="se-selected-event">

              <div className="se-selected-icon">
                <CalendarDays size={22} />
              </div>

              <div>
                <strong>{selectedEvent.title}</strong>

                <span>
                  {formatDate(selectedEvent.date)} ·{' '}
                  {selectedEvent.time || 'Time TBA'}
                </span>

                <span>
                  <MapPin size={13} />
                  {selectedEvent.venue || 'Venue TBA'}
                </span>
              </div>

            </div>

            {formError && (
              <div className="se-form-error">
                <AlertCircle size={16} />
                {formError}
              </div>
            )}

            <label className="se-form-field">
              <span>Full name</span>

              <input
                name="studentName"
                value={formData.studentName}
                onChange={handleInputChange}
                placeholder="Enter your full name"
                maxLength={100}
                required
              />
            </label>

            <label className="se-form-field">
              <span>College email address</span>

              <input
                type="email"
                name="studentEmail"
                value={formData.studentEmail}
                onChange={handleInputChange}
                placeholder="Enter your email address"
                maxLength={150}
                required
              />
            </label>

            <label className="se-form-field">
              <span>Department</span>

              <select
                name="department"
                value={formData.department}
                onChange={handleInputChange}
                required
              >
                <option value="">
                  Select your department
                </option>

                <option value="Computer Science and Engineering">
                  Computer Science and Engineering
                </option>

                <option value="Information Technology">
                  Information Technology
                </option>

                <option value="Artificial Intelligence and Data Science">
                  Artificial Intelligence and Data Science
                </option>

                <option value="Electronics and Communication Engineering">
                  Electronics and Communication Engineering
                </option>

                <option value="Electrical and Electronics Engineering">
                  Electrical and Electronics Engineering
                </option>

                <option value="Mechanical Engineering">
                  Mechanical Engineering
                </option>

                <option value="Civil Engineering">
                  Civil Engineering
                </option>

                <option value="Other">Other</option>
              </select>
            </label>

            <div className="se-registration-note">
              <CheckCircle2 size={16} />
              A digital ticket with a unique ticket ID will be
              generated after registration.
            </div>

            <div className="se-modal-actions">

              <button
                type="button"
                className="se-cancel-button"
                onClick={closeModal}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="se-confirm-button"
              >
                Confirm registration
                <ArrowUpRight size={16} />
              </button>

            </div>

          </form>
        </div>
      )}

    </main>
  )
}
