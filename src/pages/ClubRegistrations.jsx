
import { useCallback, useEffect, useMemo, useState } from 'react'

import {
  Users,
  Search,
  CalendarDays,
  Ticket,
  CheckCircle2,
  Clock,
  Download,
  Filter,
  Eye,
  X,
  MapPin,
  Mail,
  Building2,
  ClipboardCheck,
  UserCheck,
  AlertCircle,
  RefreshCw,
} from 'lucide-react'

import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/useAuth'

// ==========================================
// HELPERS
// ==========================================

function formatDate(value) {
  if (!value) return 'Not available'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Not available'

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatDateTime(value) {
  if (!value) return 'Not available'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Not available'

  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function normalizeAttendance(value) {
  const status = String(value || '').toLowerCase()

  if (status === 'present') return 'Present'
  if (status === 'absent') return 'Absent'

  return 'Not Attended'
}

function exportRegistrations(registrations) {
  const headers = [
    'Ticket Code',
    'Student Name',
    'Email',
    'Department',
    'Event',
    'Event Date',
    'Venue',
    'Registration Date',
    'Registration Status',
    'Attendance',
  ]

  const rows = registrations.map(item => [
    item.ticketCode,
    item.studentName,
    item.studentEmail,
    item.department,
    item.eventTitle,
    item.eventDate,
    item.eventVenue,
    item.registeredAt,
    item.status,
    item.attendanceStatus,
  ])

  const escapeCSV = value =>
    `"${String(value ?? '').replaceAll('"', '""')}"`

  const csv = [headers, ...rows]
    .map(row => row.map(escapeCSV).join(','))
    .join('\n')

  const blob = new Blob(
    ['\uFEFF' + csv],
    { type: 'text/csv;charset=utf-8;' }
  )

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = 'clubsphere-registrations.csv'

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

  return (
    <span
      className={`club-attendance-badge ${
        value.toLowerCase().replaceAll(' ', '-')
      }`}
    >
      {value}
    </span>
  )
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function ClubRegistrations() {
  const { user } = useAuth()

  const [registrations, setRegistrations] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatingTicket, setUpdatingTicket] = useState(null)

  const [search, setSearch] = useState('')
  const [eventFilter, setEventFilter] = useState('All')
  const [attendanceFilter, setAttendanceFilter] = useState('All')

  const [showFilters, setShowFilters] = useState(false)
  const [selectedRegistration, setSelectedRegistration] = useState(null)

  const [notice, setNotice] = useState('')
  const [noticeType, setNoticeType] = useState('success')

  // ==========================================
  // NOTIFICATION
  // ==========================================

  const showMessage = (message, type = 'success') => {
    setNotice(message)
    setNoticeType(type)
  }

  // ==========================================
  // LOAD DATA FROM SUPABASE
  // ==========================================

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      setNotice('')

      const {
        data: registrationData,
        error: registrationError,
      } = await supabase
        .from('registrations')
        .select('id, event_id, user_id, ticket_code, status, registered_at')
        .order('registered_at', { ascending: false })

      if (registrationError) throw registrationError

      const registrationRows = registrationData || []

      if (registrationRows.length === 0) {
        setRegistrations([])
        return
      }

      const userIds = [
        ...new Set(
          registrationRows
            .map(item => item.user_id)
            .filter(Boolean)
        ),
      ]

      const eventIds = [
        ...new Set(
          registrationRows
            .map(item => item.event_id)
            .filter(Boolean)
        ),
      ]

      const registrationIds = registrationRows.map(item => item.id)

      const [
        profileResult,
        eventResult,
        attendanceResult,
      ] = await Promise.all([
        userIds.length
          ? supabase
              .from('profiles')
              .select('id, full_name, email, department')
              .in('id', userIds)
          : Promise.resolve({ data: [], error: null }),

        eventIds.length
          ? supabase
              .from('events')
              .select('id, title, starts_at, location')
              .in('id', eventIds)
          : Promise.resolve({ data: [], error: null }),

        supabase
          .from('attendance')
          .select('id, registration_id, status, marked_by, marked_at')
          .in('registration_id', registrationIds),
      ])

      if (profileResult.error) throw profileResult.error
      if (eventResult.error) throw eventResult.error
      if (attendanceResult.error) throw attendanceResult.error

      const profileMap = new Map(
        (profileResult.data || []).map(profile => [
          profile.id,
          profile,
        ])
      )

      const eventMap = new Map(
        (eventResult.data || []).map(event => [
          event.id,
          event,
        ])
      )

      const attendanceMap = new Map(
        (attendanceResult.data || []).map(record => [
          record.registration_id,
          record,
        ])
      )

      const formatted = registrationRows.map(item => {
        const profile = profileMap.get(item.user_id) || {}
        const event = eventMap.get(item.event_id) || {}
        const attendance = attendanceMap.get(item.id)

        return {
          id: item.id,
          ticketCode: item.ticket_code || item.id,

          userId: item.user_id,
          eventId: item.event_id,

          studentName: profile.full_name || 'Unknown Student',
          studentEmail: profile.email || 'No email',
          department: profile.department || 'Not provided',

          eventTitle: event.title || 'Unknown Event',
          eventDate: event.starts_at || null,
          eventVenue: event.location || 'Not available',

          registeredAt: item.registered_at || null,
          status: item.status || 'confirmed',

          attendanceStatus: normalizeAttendance(
            attendance?.status
          ),

          attendanceId: attendance?.id || null,
        }
      })

      setRegistrations(formatted)
    } catch (error) {
      console.error('Registration loading error:', error)

      showMessage(
        error.message || 'Unable to load registrations.',
        'error'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadData()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [loadData])

  // ==========================================
  // EVENT OPTIONS
  // ==========================================

  const eventOptions = useMemo(() => {
    const uniqueEvents = new Map()

    registrations.forEach(item => {
      if (item.eventId) {
        uniqueEvents.set(item.eventId, {
          id: item.eventId,
          title: item.eventTitle,
        })
      }
    })

    return Array.from(uniqueEvents.values())
  }, [registrations])

  // ==========================================
  // STATISTICS
  // ==========================================

  const totalRegistrations = registrations.length

  const confirmedRegistrations = registrations.filter(
    item => String(item.status).toLowerCase() === 'confirmed'
  ).length

  const attendedCount = registrations.filter(
    item => item.attendanceStatus === 'Present'
  ).length

  const pendingAttendance = registrations.filter(
    item => item.attendanceStatus === 'Not Attended'
  ).length

  // ==========================================
  // SEARCH AND FILTER
  // ==========================================

  const filteredRegistrations = useMemo(() => {
    const query = search.toLowerCase().trim()

    return registrations.filter(item => {
      const searchText = [
        item.studentName,
        item.studentEmail,
        item.department,
        item.eventTitle,
        item.ticketCode,
      ]
        .join(' ')
        .toLowerCase()

      const matchesSearch = searchText.includes(query)

      const matchesEvent =
        eventFilter === 'All' || item.eventId === eventFilter

      const matchesAttendance =
        attendanceFilter === 'All' ||
        item.attendanceStatus === attendanceFilter

      return (
        matchesSearch &&
        matchesEvent &&
        matchesAttendance
      )
    })
  }, [
    registrations,
    search,
    eventFilter,
    attendanceFilter,
  ])

  // ==========================================
  // UPDATE ATTENDANCE
  // ==========================================

  const handleAttendanceChange = async (registration, value) => {
    if (!user?.id) {
      showMessage('Your login session has expired.', 'error')
      return
    }

    setUpdatingTicket(registration.id)

    try {
      const registrationId = registration.id

      if (!registrationId) {
        throw new Error('Registration ID is missing.')
      }

      if (value === 'Not Attended') {
        const { error } = await supabase
          .from('attendance')
          .delete()
          .eq('registration_id', registrationId)

        if (error) throw error
      } else {
        const status = value.toLowerCase()

        const {
          data: existingRecord,
          error: lookupError,
        } = await supabase
          .from('attendance')
          .select('id')
          .eq('registration_id', registrationId)
          .maybeSingle()

        if (lookupError) throw lookupError

        if (existingRecord) {
          const { error } = await supabase
            .from('attendance')
            .update({
              status,
              marked_by: user.id,
              marked_at: new Date().toISOString(),
            })
            .eq('id', existingRecord.id)

          if (error) throw error
        } else {
          const { error } = await supabase
            .from('attendance')
            .insert({
              registration_id: registrationId,
              status,
              marked_by: user.id,
              marked_at: new Date().toISOString(),
            })

          if (error) throw error
        }
      }

      await loadData()

      setSelectedRegistration(previous =>
        previous?.id === registration.id
          ? { ...previous, attendanceStatus: value }
          : previous
      )

      showMessage('Attendance updated successfully.')
    } catch (error) {
      console.error('Attendance update error:', error)

      showMessage(
        error.message || 'Unable to update attendance.',
        'error'
      )
    } finally {
      setUpdatingTicket(null)
    }
  }

  // ==========================================
  // CLEAR FILTERS
  // ==========================================

  const clearFilters = () => {
    setSearch('')
    setEventFilter('All')
    setAttendanceFilter('All')
  }

  // ==========================================
  // EXPORT
  // ==========================================

  const handleExport = () => {
    if (filteredRegistrations.length === 0) {
      showMessage('No registrations available to export.', 'error')
      return
    }

    exportRegistrations(filteredRegistrations)
    showMessage('Registration report exported successfully.')
  }

  // ==========================================
  // USER INTERFACE
  // ==========================================

  return (
    <div className="club-registrations-page">

      {/* HEADER */}

      <div className="club-registrations-header">
        <div>
          <span className="overview-eyebrow">
            CLUB MANAGEMENT
          </span>

          <h1>Event Registrations</h1>

          <p>
            Manage student registrations and track event attendance.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            className="club-registration-export"
            onClick={loadData}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            type="button"
            className="club-registration-export"
            onClick={handleExport}
          >
            <Download size={17} />
            Export Report
          </button>
        </div>
      </div>

      {/* NOTIFICATION */}

      {notice && (
        <div
          className={`club-registration-notice ${noticeType}`}
          role="status"
        >
          {noticeType === 'success'
            ? <CheckCircle2 size={17} />
            : <AlertCircle size={17} />}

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

      {/* STATISTICS */}

      <div className="club-registration-stats">

        <div className="club-registration-stat-card">
          <div className="club-registration-stat-icon blue">
            <Ticket size={22} />
          </div>

          <div>
            <span>Total Registrations</span>
            <strong>{totalRegistrations}</strong>
            <small>All visible event registrations</small>
          </div>
        </div>

        <div className="club-registration-stat-card">
          <div className="club-registration-stat-icon green">
            <CheckCircle2 size={22} />
          </div>

          <div>
            <span>Confirmed</span>
            <strong>{confirmedRegistrations}</strong>
            <small>Active registrations</small>
          </div>
        </div>

        <div className="club-registration-stat-card">
          <div className="club-registration-stat-icon purple">
            <UserCheck size={22} />
          </div>

          <div>
            <span>Attended</span>
            <strong>{attendedCount}</strong>
            <small>Students marked present</small>
          </div>
        </div>

        <div className="club-registration-stat-card">
          <div className="club-registration-stat-icon orange">
            <Clock size={22} />
          </div>

          <div>
            <span>Pending Attendance</span>
            <strong>{pendingAttendance}</strong>
            <small>Awaiting attendance update</small>
          </div>
        </div>

      </div>

      {/* REGISTRATIONS */}

      <section className="club-registration-section">

        <div className="club-registration-section-heading">
          <div>
            <h2>Registered Students</h2>

            <p>
              View student information, tickets and attendance.
            </p>
          </div>

          <span className="club-registration-count">
            {filteredRegistrations.length} records
          </span>
        </div>

        {/* SEARCH */}

        <div className="club-registration-toolbar">

          <div className="club-registration-search">
            <Search size={18} />

            <input
              type="search"
              placeholder="Search student, email, event or ticket ID..."
              value={search}
              onChange={event => setSearch(event.target.value)}
              aria-label="Search registrations"
            />
          </div>

          <button
            type="button"
            className="club-registration-filter-button"
            onClick={() => setShowFilters(previous => !previous)}
          >
            <Filter size={17} />
            Filters
          </button>

        </div>

        {/* FILTERS */}

        {showFilters && (
          <div className="club-registration-filter-panel">

            <label>
              Event

              <select
                value={eventFilter}
                onChange={event => setEventFilter(event.target.value)}
              >
                <option value="All">All Events</option>

                {eventOptions.map(event => (
                  <option key={event.id} value={event.id}>
                    {event.title}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Attendance

              <select
                value={attendanceFilter}
                onChange={event => setAttendanceFilter(event.target.value)}
              >
                <option value="All">All Attendance</option>
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
                <option value="Not Attended">Not Attended</option>
              </select>
            </label>

            <button type="button" onClick={clearFilters}>
              Clear Filters
            </button>

          </div>
        )}

        {/* TABLE */}

        <div className="club-registration-table-wrapper">

          <table className="club-registration-table">

            <thead>
              <tr>
                <th>Student</th>
                <th>Event</th>
                <th>Ticket ID</th>
                <th>Registered On</th>
                <th>Attendance</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredRegistrations.map(registration => (
                <tr key={registration.id}>

                  <td>
                    <div className="club-registration-student">

                      <div className="club-registration-avatar">
                        {registration.studentName
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div>
                        <strong>
                          {registration.studentName}
                        </strong>

                        <span>
                          {registration.studentEmail}
                        </span>
                      </div>

                    </div>
                  </td>

                  <td>
                    <div className="club-registration-event">
                      <strong>{registration.eventTitle}</strong>

                      <span>
                        {formatDate(registration.eventDate)}
                      </span>
                    </div>
                  </td>

                  <td>
                    <span className="club-registration-ticket-id">
                      {registration.ticketCode}
                    </span>
                  </td>

                  <td>
                    <span className="club-registration-date">
                      {formatDateTime(registration.registeredAt)}
                    </span>
                  </td>

                  <td>
                    <div className="club-registration-attendance">

                      <AttendanceBadge
                        status={registration.attendanceStatus}
                      />

                      <select
                        value={registration.attendanceStatus}
                        disabled={updatingTicket === registration.id}
                        onChange={event =>
                          handleAttendanceChange(
                            registration,
                            event.target.value
                          )
                        }
                        aria-label={`Update attendance for ${registration.studentName}`}
                      >
                        <option value="Not Attended">
                          Not Attended
                        </option>

                        <option value="Present">
                          Present
                        </option>

                        <option value="Absent">
                          Absent
                        </option>
                      </select>

                    </div>
                  </td>

                  <td>
                    <button
                      type="button"
                      className="club-registration-view-button"
                      onClick={() =>
                        setSelectedRegistration(registration)
                      }
                      aria-label={`View ${registration.studentName} details`}
                    >
                      <Eye size={17} />
                    </button>
                  </td>

                </tr>
              ))}
            </tbody>

          </table>

          {loading && (
            <div className="club-registration-empty">
              <p>Loading registrations from Supabase...</p>
            </div>
          )}

          {!loading && filteredRegistrations.length === 0 && (
            <div className="club-registration-empty">
              <Users size={38} />

              <h3>No registrations found</h3>

              <p>
                Student registrations will appear here once they
                register for published events.
              </p>

              <button type="button" onClick={clearFilters}>
                Clear Filters
              </button>
            </div>
          )}

        </div>

      </section>

      {/* STUDENT DETAILS */}

      {selectedRegistration && (
        <div
          className="club-registration-modal-overlay"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              setSelectedRegistration(null)
            }
          }}
        >

          <div className="club-registration-modal">

            <div className="club-registration-modal-header">
              <div>
                <span className="overview-eyebrow">
                  REGISTRATION DETAILS
                </span>

                <h2>Student Information</h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRegistration(null)}
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="club-registration-profile">

              <div className="club-registration-profile-avatar">
                {selectedRegistration.studentName
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div>
                <h3>{selectedRegistration.studentName}</h3>

                <span>
                  {selectedRegistration.department}
                </span>
              </div>

            </div>

            <div className="club-registration-detail-list">

              <div>
                <Mail size={17} />
                <span>Email Address</span>
                <strong>
                  {selectedRegistration.studentEmail}
                </strong>
              </div>

              <div>
                <Building2 size={17} />
                <span>Department</span>
                <strong>
                  {selectedRegistration.department}
                </strong>
              </div>

              <div>
                <CalendarDays size={17} />
                <span>Event</span>
                <strong>
                  {selectedRegistration.eventTitle}
                </strong>
              </div>

              <div>
                <MapPin size={17} />
                <span>Venue</span>
                <strong>
                  {selectedRegistration.eventVenue}
                </strong>
              </div>

              <div>
                <Ticket size={17} />
                <span>Ticket Code</span>
                <strong>
                  {selectedRegistration.ticketCode}
                </strong>
              </div>

              <div>
                <ClipboardCheck size={17} />
                <span>Registration Status</span>
                <strong>
                  {selectedRegistration.status}
                </strong>
              </div>

              <div>
                <CheckCircle2 size={17} />
                <span>Attendance</span>
                <strong>
                  {selectedRegistration.attendanceStatus}
                </strong>
              </div>

              <div>
                <Clock size={17} />
                <span>Registration Date</span>
                <strong>
                  {formatDateTime(selectedRegistration.registeredAt)}
                </strong>
              </div>

            </div>

            <button
              type="button"
              className="club-registration-modal-close"
              onClick={() => setSelectedRegistration(null)}
            >
              Close Details
            </button>

          </div>

        </div>
      )}

      {/* FOOTER */}

      <div className="club-registration-footer-note">
        <AlertCircle size={16} />

        <span>
          Registration and attendance information is connected to Supabase.
        </span>
      </div>

    </div>
  )
}
