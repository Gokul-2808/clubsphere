
import { useEffect, useMemo, useState } from 'react'

import {
  ClipboardCheck,
  Users,
  UserCheck,
  UserX,
  Clock,
  Search,
  CalendarDays,
  MapPin,
  Ticket,
  ScanLine,
  CheckCircle2,
  AlertCircle,
  Download,
  Filter,
  X,
  RotateCcw,
} from 'lucide-react'

import { initialEvents } from '../data/initialEvents'

// ==========================================
// LOCAL STORAGE KEYS
// ==========================================

const EVENT_KEY = 'clubsphere-demo-events'

const REGISTRATION_KEY = 'clubsphere-demo-registrations'

// ==========================================
// LOAD LOCAL STORAGE DATA
// ==========================================

function loadData(key, fallback) {
  try {
    const saved = localStorage.getItem(key)

    if (saved !== null) {
      const parsed = JSON.parse(saved)

      if (Array.isArray(parsed)) {
        return parsed
      }
    }
  } catch (error) {
    console.error(`Unable to load ${key}:`, error)
  }

  return fallback
}

// ==========================================
// DATE FORMAT
// ==========================================

function formatDate(dateValue) {
  if (!dateValue) return 'Not available'

  const date = new Date(`${dateValue}T00:00:00`)

  if (Number.isNaN(date.getTime())) {
    return 'Not available'
  }

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

// ==========================================
// DATETIME FORMAT
// ==========================================

function formatDateTime(dateValue) {
  if (!dateValue) return 'Not recorded'

  const date = new Date(dateValue)

  if (Number.isNaN(date.getTime())) {
    return 'Not recorded'
  }

  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// ==========================================
// CSV EXPORT
// ==========================================

function exportAttendance(records) {
  const headers = [
    'Ticket ID',
    'Student Name',
    'Email',
    'Department',
    'Event',
    'Event Date',
    'Attendance Status',
    'Check-in Time',
  ]

  const rows = records.map(record => [
    record.ticketId || record.id,
    record.studentName,
    record.studentEmail,
    record.department,
    record.eventTitle,
    record.eventDate,
    record.attendanceStatus || 'Not Attended',
    record.checkedInAt || '',
  ])

  const escapeCSV = value =>
    `"${String(value ?? '').replaceAll('"', '""')}"`

  const csv = [
    headers,
    ...rows,
  ]
    .map(row => row.map(escapeCSV).join(','))
    .join('\n')

  const blob = new Blob(
    ['\uFEFF' + csv],
    { type: 'text/csv;charset=utf-8;' }
  )

  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')

  link.href = url
  link.download = 'clubsphere-attendance.csv'

  document.body.appendChild(link)
  link.click()
  link.remove()

  URL.revokeObjectURL(url)
}

// ==========================================
// ATTENDANCE BADGE
// ==========================================

function AttendanceBadge({ status }) {
  const value = status || 'Not Attended'

  const className = value
    .toLowerCase()
    .replaceAll(' ', '-')

  return (
    <span className={`club-attendance-badge ${className}`}>
      {value}
    </span>
  )
}

// ==========================================
// MAIN ATTENDANCE COMPONENT
// ==========================================

export default function ClubAttendance() {

  // ========================================
  // STATE MANAGEMENT
  // ========================================

  const [events] = useState(
    () => loadData(EVENT_KEY, initialEvents)
  )

  const [registrations, setRegistrations] = useState(
    () => loadData(REGISTRATION_KEY, [])
  )

  const [selectedEventId, setSelectedEventId] =
    useState('All')

  const [search, setSearch] = useState('')

  const [attendanceFilter, setAttendanceFilter] =
    useState('All')

  const [ticketInput, setTicketInput] = useState('')

  const [ticketMessage, setTicketMessage] = useState('')

  const [ticketMessageType, setTicketMessageType] =
    useState('success')

  const [notice, setNotice] = useState('')

  const [showFilters, setShowFilters] = useState(false)

  const [selectedStudent, setSelectedStudent] =
    useState(null)

  // ========================================
  // SAVE ATTENDANCE TO LOCAL STORAGE
  // ========================================

  useEffect(() => {
    try {
      localStorage.setItem(
        REGISTRATION_KEY,
        JSON.stringify(registrations)
      )
    } catch (error) {
      console.error('Unable to save attendance:', error)
    }
  }, [registrations])

  // ========================================
  // EVENT OPTIONS
  // ========================================

  const eventOptions = useMemo(() => {
    const eventMap = new Map()

    events.forEach(event => {
      eventMap.set(event.id, {
        id: event.id,
        title: event.title,
        date: event.date,
        venue: event.venue,
      })
    })

    registrations.forEach(registration => {
      if (
        registration.eventId &&
        !eventMap.has(registration.eventId)
      ) {
        eventMap.set(registration.eventId, {
          id: registration.eventId,
          title: registration.eventTitle || 'Unknown Event',
          date: registration.eventDate,
          venue: registration.eventVenue,
        })
      }
    })

    return Array.from(eventMap.values())
  }, [events, registrations])

  // ========================================
  // SELECTED EVENT
  // ========================================

  const selectedEvent = eventOptions.find(
    event => event.id === selectedEventId
  )

  // ========================================
  // EVENT-WISE REGISTRATIONS
  // ========================================

  const eventRegistrations = useMemo(() => {
    if (selectedEventId === 'All') {
      return registrations
    }

    return registrations.filter(
      registration => registration.eventId === selectedEventId
    )
  }, [registrations, selectedEventId])

  // ========================================
  // ATTENDANCE STATISTICS
  // ========================================

  const totalRegistered = eventRegistrations.length

  const presentCount = eventRegistrations.filter(
    registration =>
      registration.attendanceStatus === 'Present'
  ).length

  const absentCount = eventRegistrations.filter(
    registration =>
      registration.attendanceStatus === 'Absent'
  ).length

  const notMarkedCount = eventRegistrations.filter(
    registration =>
      !registration.attendanceStatus ||
      registration.attendanceStatus === 'Not Attended'
  ).length

  const attendancePercentage =
    totalRegistered > 0
      ? Math.round((presentCount / totalRegistered) * 100)
      : 0

  // ========================================
  // SEARCH AND FILTER
  // ========================================

  const filteredRegistrations = useMemo(() => {
    const query = search.toLowerCase().trim()

    return eventRegistrations
      .filter(registration => {
        const searchText = [
          registration.studentName,
          registration.studentEmail,
          registration.department,
          registration.eventTitle,
          registration.ticketId,
          registration.id,
        ]
          .join(' ')
          .toLowerCase()

        const matchesSearch = searchText.includes(query)

        const status =
          registration.attendanceStatus || 'Not Attended'

        const matchesAttendance =
          attendanceFilter === 'All' ||
          status === attendanceFilter

        return matchesSearch && matchesAttendance
      })
      .sort((a, b) =>
        (a.studentName || '').localeCompare(
          b.studentName || ''
        )
      )
  }, [
    eventRegistrations,
    search,
    attendanceFilter,
  ])

  // ========================================
  // UPDATE STUDENT ATTENDANCE
  // ========================================

  const updateAttendance = (registration, newStatus) => {
    const ticketId =
      registration.ticketId || registration.id

    const updatedAt = new Date().toISOString()

    setRegistrations(previous =>
      previous.map(item => {
        const currentTicket =
          item.ticketId || item.id

        if (currentTicket !== ticketId) {
          return item
        }

        return {
          ...item,
          attendanceStatus: newStatus,
          attendanceUpdatedAt: updatedAt,
          checkedInAt:
            newStatus === 'Present'
              ? item.checkedInAt || updatedAt
              : '',
        }
      })
    )

    setSelectedStudent(previous => {
      if (!previous) return previous

      const previousTicket =
        previous.ticketId || previous.id

      if (previousTicket !== ticketId) {
        return previous
      }

      return {
        ...previous,
        attendanceStatus: newStatus,
        attendanceUpdatedAt: updatedAt,
        checkedInAt:
          newStatus === 'Present'
            ? previous.checkedInAt || updatedAt
            : '',
      }
    })

    setNotice(
      `${registration.studentName} marked as ${newStatus}.`
    )
  }

  // ========================================
  // VALIDATE TICKET ID
  // ========================================

  const handleTicketCheckIn = event => {
    event.preventDefault()

    setTicketMessage('')

    const enteredTicket = ticketInput
      .trim()
      .toUpperCase()

    if (!enteredTicket) {
      setTicketMessageType('error')
      setTicketMessage('Please enter a ticket ID.')
      return
    }

    const registration = registrations.find(item => {
      const ticketId = String(
        item.ticketId || item.id || ''
      ).toUpperCase()

      return ticketId === enteredTicket
    })

    if (!registration) {
      setTicketMessageType('error')
      setTicketMessage(
        'Invalid ticket. No matching registration was found.'
      )
      return
    }

    if (
      selectedEventId !== 'All' &&
      registration.eventId !== selectedEventId
    ) {
      setTicketMessageType('error')
      setTicketMessage(
        'This ticket belongs to a different event.'
      )
      return
    }

    if (registration.status !== 'Confirmed') {
      setTicketMessageType('error')
      setTicketMessage(
        'This registration is not confirmed.'
      )
      return
    }

    if (registration.attendanceStatus === 'Present') {
      setTicketMessageType('error')
      setTicketMessage(
        'This ticket has already been checked in.'
      )
      return
    }

    updateAttendance(registration, 'Present')

    setTicketMessageType('success')
    setTicketMessage(
      `${registration.studentName} successfully checked in.`
    )

    setTicketInput('')
  }

  // ========================================
  // RESET ATTENDANCE
  // ========================================

  const resetAttendance = () => {
    const targetRecords = eventRegistrations.filter(
      registration =>
        registration.attendanceStatus === 'Present' ||
        registration.attendanceStatus === 'Absent'
    )

    if (targetRecords.length === 0) {
      setNotice('There are no attendance records to reset.')
      return
    }

    const confirmed = window.confirm(
      `Reset attendance for ${targetRecords.length} student(s)?`
    )

    if (!confirmed) return

    const targetTickets = new Set(
      targetRecords.map(
        registration => registration.ticketId || registration.id
      )
    )

    setRegistrations(previous =>
      previous.map(registration => {
        const ticketId =
          registration.ticketId || registration.id

        if (!targetTickets.has(ticketId)) {
          return registration
        }

        return {
          ...registration,
          attendanceStatus: 'Not Attended',
          attendanceUpdatedAt: '',
          checkedInAt: '',
        }
      })
    )

    setNotice('Attendance records have been reset.')
    setSelectedStudent(null)
  }

  // ========================================
  // EXPORT ATTENDANCE
  // ========================================

  const handleExport = () => {
    if (filteredRegistrations.length === 0) {
      setNotice('No attendance records available to export.')
      return
    }

    exportAttendance(filteredRegistrations)

    setNotice('Attendance report exported successfully.')
  }

  // ========================================
  // CLEAR FILTERS
  // ========================================

  const clearFilters = () => {
    setSearch('')
    setAttendanceFilter('All')
    setSelectedEventId('All')
  }

  // ========================================
  // MAIN USER INTERFACE
  // ========================================

  return (
    <div className="club-attendance-page">

      {/* PAGE HEADER */}

      <div className="club-attendance-header">

        <div>
          <span className="overview-eyebrow">
            CLUB MANAGEMENT
          </span>

          <h1>Attendance Management</h1>

          <p>
            Track student participation and validate event tickets.
          </p>
        </div>

        <button
          type="button"
          className="club-attendance-export"
          onClick={handleExport}
        >
          <Download size={17} />
          Export Attendance
        </button>

      </div>

      {/* GENERAL NOTICE */}

      {notice && (
        <div
          className="club-attendance-notice"
          role="status"
        >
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

      {/* EVENT SELECTOR */}

      <section className="club-attendance-event-panel">

        <div className="club-attendance-event-heading">

          <div className="club-attendance-event-icon">
            <CalendarDays size={22} />
          </div>

          <div>
            <h2>Select Event</h2>

            <p>
              Choose an event to manage its attendance.
            </p>
          </div>

        </div>

        <select
          value={selectedEventId}
          onChange={event => {
            setSelectedEventId(event.target.value)
            setTicketMessage('')
          }}
          aria-label="Select event"
        >
          <option value="All">
            All Events
          </option>

          {eventOptions.map(event => (
            <option
              key={event.id}
              value={event.id}
            >
              {event.title}
            </option>
          ))}
        </select>

        {selectedEvent && (

          <div className="club-attendance-selected-event">

            <span>
              <CalendarDays size={15} />
              {formatDate(selectedEvent.date)}
            </span>

            <span>
              <MapPin size={15} />
              {selectedEvent.venue || 'Venue not available'}
            </span>

          </div>
        )}

      </section>

      {/* STATISTICS */}

      <div className="club-attendance-stats">

        <div className="club-attendance-stat-card">

          <div className="club-attendance-stat-icon blue">
            <Users size={22} />
          </div>

          <div>
            <span>Total Registered</span>
            <strong>{totalRegistered}</strong>
            <small>Students registered</small>
          </div>

        </div>

        <div className="club-attendance-stat-card">

          <div className="club-attendance-stat-icon green">
            <UserCheck size={22} />
          </div>

          <div>
            <span>Present</span>
            <strong>{presentCount}</strong>
            <small>Checked-in students</small>
          </div>

        </div>

        <div className="club-attendance-stat-card">

          <div className="club-attendance-stat-icon red">
            <UserX size={22} />
          </div>

          <div>
            <span>Absent</span>
            <strong>{absentCount}</strong>
            <small>Marked absent</small>
          </div>

        </div>

        <div className="club-attendance-stat-card">

          <div className="club-attendance-stat-icon orange">
            <Clock size={22} />
          </div>

          <div>
            <span>Not Marked</span>
            <strong>{notMarkedCount}</strong>
            <small>Awaiting attendance</small>
          </div>

        </div>

      </div>

      {/* ATTENDANCE PROGRESS */}

      <section className="club-attendance-progress-panel">

        <div className="club-attendance-progress-heading">

          <div>
            <h3>Attendance Overview</h3>

            <p>
              {presentCount} out of {totalRegistered} registered students
              are marked present.
            </p>
          </div>

          <strong>{attendancePercentage}%</strong>

        </div>

        <div className="club-attendance-progress-track">

          <span
            style={{
              width: `${attendancePercentage}%`,
            }}
          />

        </div>

        <div className="club-attendance-progress-legend">

          <span>
            <i className="present-dot" />
            Present: {presentCount}
          </span>

          <span>
            <i className="absent-dot" />
            Absent: {absentCount}
          </span>

          <span>
            <i className="pending-dot" />
            Not marked: {notMarkedCount}
          </span>

        </div>

      </section>

      {/* TICKET VALIDATION */}

      <section className="club-attendance-checkin-panel">

        <div className="club-attendance-checkin-heading">

          <div className="club-attendance-checkin-icon">
            <ScanLine size={23} />
          </div>

          <div>
            <h2>Ticket Check-in</h2>

            <p>
              Validate a student's event ticket using its unique ticket ID.
            </p>
          </div>

        </div>

        <form
          className="club-attendance-checkin-form"
          onSubmit={handleTicketCheckIn}
        >

          <div className="club-attendance-ticket-input">

            <Ticket size={19} />

            <input
              type="text"
              placeholder="Enter ticket ID (Example: CS-ABC123456)"
              value={ticketInput}
              onChange={event =>
                setTicketInput(event.target.value)
              }
              autoComplete="off"
              aria-label="Enter ticket ID"
            />

          </div>

          <button type="submit">
            <CheckCircle2 size={17} />
            Validate & Check In
          </button>

        </form>

        {ticketMessage && (

          <div
            className={`club-attendance-ticket-message ${ticketMessageType}`}
            role="status"
          >

            {ticketMessageType === 'success'
              ? <CheckCircle2 size={17} />
              : <AlertCircle size={17} />}

            <span>{ticketMessage}</span>

          </div>
        )}

        <p className="club-attendance-checkin-note">
          The ticket ID must belong to a confirmed registration.
          A ticket cannot be checked in twice.
        </p>

      </section>

      {/* STUDENT ATTENDANCE LIST */}

      <section className="club-attendance-list-section">

        <div className="club-attendance-list-heading">

          <div>
            <h2>Student Attendance List</h2>

            <p>
              Review registrations and update attendance manually.
            </p>
          </div>

          <span>
            {filteredRegistrations.length} records
          </span>

        </div>

        {/* SEARCH AND FILTERS */}

        <div className="club-attendance-toolbar">

          <div className="club-attendance-search">

            <Search size={18} />

            <input
              type="search"
              placeholder="Search students, email or ticket ID..."
              value={search}
              onChange={event => setSearch(event.target.value)}
              aria-label="Search attendance"
            />

          </div>

          <button
            type="button"
            className="club-attendance-filter-button"
            onClick={() => setShowFilters(previous => !previous)}
          >
            <Filter size={17} />
            Filters
          </button>

        </div>

        {showFilters && (

          <div className="club-attendance-filter-panel">

            <label>
              Attendance Status

              <select
                value={attendanceFilter}
                onChange={event =>
                  setAttendanceFilter(event.target.value)
                }
              >
                <option value="All">All statuses</option>
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
                <option value="Not Attended">Not Attended</option>
              </select>
            </label>

            <button
              type="button"
              onClick={clearFilters}
            >
              Clear Filters
            </button>

            <button
              type="button"
              className="club-attendance-reset-button"
              onClick={resetAttendance}
            >
              <RotateCcw size={15} />
              Reset Attendance
            </button>

          </div>
        )}

        {/* ATTENDANCE TABLE */}

        <div className="club-attendance-table-wrapper">

          <table className="club-attendance-table">

            <thead>
              <tr>
                <th>Student</th>
                <th>Event</th>
                <th>Ticket ID</th>
                <th>Attendance</th>
                <th>Check-in Time</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {filteredRegistrations.map(registration => {

                const ticketId =
                  registration.ticketId || registration.id

                const attendanceStatus =
                  registration.attendanceStatus || 'Not Attended'

                return (

                  <tr key={ticketId}>

                    {/* STUDENT */}

                    <td>

                      <div className="club-attendance-student">

                        <div className="club-attendance-avatar">
                          {(registration.studentName || 'S')
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div>
                          <strong>
                            {registration.studentName || 'Unknown Student'}
                          </strong>

                          <span>
                            {registration.studentEmail || 'No email'}
                          </span>
                        </div>

                      </div>

                    </td>

                    {/* EVENT */}

                    <td>
                      <div className="club-attendance-event-name">

                        <strong>
                          {registration.eventTitle || 'Unknown Event'}
                        </strong>

                        <span>
                          {formatDate(registration.eventDate)}
                        </span>

                      </div>
                    </td>

                    {/* TICKET ID */}

                    <td>
                      <span className="club-attendance-ticket-id">
                        {ticketId}
                      </span>
                    </td>

                    {/* ATTENDANCE STATUS */}

                    <td>
                      <AttendanceBadge status={attendanceStatus} />
                    </td>

                    {/* CHECK IN TIME */}

                    <td>
                      <span className="club-attendance-time">
                        {formatDateTime(registration.checkedInAt)}
                      </span>
                    </td>

                    {/* ACTIONS */}

                    <td>

                      <div className="club-attendance-actions">

                        {attendanceStatus !== 'Present' && (

                          <button
                            type="button"
                            className="club-attendance-mark-present"
                            onClick={() =>
                              updateAttendance(registration, 'Present')
                            }
                            title="Mark present"
                          >
                            <UserCheck size={15} />
                            Present
                          </button>

                        )}

                        {attendanceStatus !== 'Absent' && (

                          <button
                            type="button"
                            className="club-attendance-mark-absent"
                            onClick={() =>
                              updateAttendance(registration, 'Absent')
                            }
                            title="Mark absent"
                          >
                            Absent
                          </button>

                        )}

                        <button
                          type="button"
                          className="club-attendance-view"
                          onClick={() =>
                            setSelectedStudent(registration)
                          }
                          aria-label={`View ${registration.studentName}`}
                        >
                          <ClipboardCheck size={16} />
                        </button>

                      </div>

                    </td>

                  </tr>

                )
              })}

            </tbody>

          </table>

          {/* EMPTY STATE */}

          {filteredRegistrations.length === 0 && (

            <div className="club-attendance-empty">

              <ClipboardCheck size={38} />

              <h3>No attendance records found</h3>

              <p>
                Student registrations will appear here after students
                register for events.
              </p>

              <button
                type="button"
                onClick={clearFilters}
              >
                Clear Filters
              </button>

            </div>
          )}

        </div>

      </section>

      {/* STUDENT DETAILS MODAL */}

      {selectedStudent && (

        <div
          className="club-attendance-modal-overlay"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              setSelectedStudent(null)
            }
          }}
        >

          <div className="club-attendance-modal">

            <div className="club-attendance-modal-header">

              <div>
                <span className="overview-eyebrow">
                  ATTENDANCE RECORD
                </span>

                <h2>Student Details</h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                aria-label="Close details"
              >
                <X size={20} />
              </button>

            </div>

            <div className="club-attendance-modal-profile">

              <div className="club-attendance-modal-avatar">

                {(selectedStudent.studentName || 'S')
                  .charAt(0)
                  .toUpperCase()}

              </div>

              <div>
                <h3>{selectedStudent.studentName}</h3>

                <span>
                  {selectedStudent.department || 'Department not provided'}
                </span>
              </div>

            </div>

            <div className="club-attendance-detail-list">

              <div>
                <span>Email</span>
                <strong>{selectedStudent.studentEmail}</strong>
              </div>

              <div>
                <span>Event</span>
                <strong>{selectedStudent.eventTitle}</strong>
              </div>

              <div>
                <span>Event Date</span>
                <strong>{formatDate(selectedStudent.eventDate)}</strong>
              </div>

              <div>
                <span>Ticket ID</span>
                <strong>
                  {selectedStudent.ticketId || selectedStudent.id}
                </strong>
              </div>

              <div>
                <span>Registration Status</span>
                <strong>{selectedStudent.status || 'Confirmed'}</strong>
              </div>

              <div>
                <span>Attendance</span>
                <AttendanceBadge
                  status={
                    selectedStudent.attendanceStatus || 'Not Attended'
                  }
                />
              </div>

              <div>
                <span>Check-in Time</span>
                <strong>
                  {formatDateTime(selectedStudent.checkedInAt)}
                </strong>
              </div>

            </div>

            <div className="club-attendance-modal-actions">

              <button
                type="button"
                className="club-attendance-modal-close"
                onClick={() => setSelectedStudent(null)}
              >
                Close
              </button>

              {selectedStudent.attendanceStatus !== 'Present' && (

                <button
                  type="button"
                  className="club-attendance-modal-confirm"
                  onClick={() => {
                    updateAttendance(selectedStudent, 'Present')
                    setSelectedStudent(null)
                  }}
                >
                  <CheckCircle2 size={16} />
                  Mark Present
                </button>

              )}

            </div>

          </div>

        </div>
      )}

      {/* FOOTER */}

      <div className="club-attendance-footer">

        <AlertCircle size={16} />

        <span>
          Attendance records are stored locally in this browser.
          Server-side ticket verification will be added during backend integration.
        </span>

      </div>

    </div>
  )
}
