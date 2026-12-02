
import { useMemo, useState } from 'react'
import {
  FileText,
  Download,
  Search,
  RefreshCw,
  Users,
  Building2,
  CalendarDays,
  ClipboardList,
  Ticket,
  CheckCircle2,
  Clock3,
  Filter,
  FileSpreadsheet,
  XCircle,
} from 'lucide-react'

// ============================================
// STORAGE KEYS
// ============================================

const STORAGE_KEYS = {
  members: 'clubsphere-demo-members',
  memberships: 'clubsphere-demo-memberships',
  events: 'clubsphere-demo-events',
  registrations: 'clubsphere-demo-registrations',
  users: 'clubsphere-demo-admin-users',
  clubs: 'clubsphere-demo-admin-clubs',
}

// ============================================
// REPORT TYPES
// ============================================

const REPORT_TYPES = [
  { id: 'members', label: 'Club Members', icon: Users },
  { id: 'applications', label: 'Membership Applications', icon: ClipboardList },
  { id: 'clubs', label: 'Club Directory', icon: Building2 },
  { id: 'events', label: 'Event Report', icon: CalendarDays },
  { id: 'registrations', label: 'Event Registrations', icon: Ticket },
  { id: 'attendance', label: 'Attendance Report', icon: CheckCircle2 },
  { id: 'users', label: 'User Report', icon: Users },
]

// ============================================
// STORAGE HELPERS
// ============================================

function readArray(key) {
  try {
    const saved = localStorage.getItem(key)

    if (!saved) return []

    const parsed = JSON.parse(saved)

    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    console.error(`Unable to read ${key}:`, error)
    return []
  }
}

function loadReportData() {
  return {
    members: readArray(STORAGE_KEYS.members),
    applications: readArray(STORAGE_KEYS.memberships),
    events: readArray(STORAGE_KEYS.events),
    registrations: readArray(STORAGE_KEYS.registrations),
    users: readArray(STORAGE_KEYS.users),
    clubs: readArray(STORAGE_KEYS.clubs),
  }
}

// ============================================
// DATE HELPERS
// ============================================

function getDate(value) {
  if (!value) return ''

  const stringValue = String(value)

  // Preserve date-only strings.
  if (/^\d{4}-\d{2}-\d{2}$/.test(stringValue)) {
    return stringValue
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function displayDate(value) {
  const dateValue = getDate(value)

  if (!dateValue) return '—'

  const [year, month, day] = dateValue.split('-')

  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  ).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function getRecordDate(item, reportType) {
  if (reportType === 'events') {
    return getDate(item.date || item.createdAt)
  }

  if (reportType === 'attendance') {
    return getDate(
      item.checkedInAt || item.attendanceUpdatedAt
    )
  }

  return getDate(
    item.appliedAt ||
    item.joinedAt ||
    item.createdAt ||
    item.registeredAt ||
    item.reviewedAt ||
    item.date ||
    item.updatedAt
  )
}

// ============================================
// BUILD REPORT ROWS
// ============================================

function buildRows(type, data) {
  switch (type) {

    case 'members':
      return data.members.map(item => ({
        name:
          item.studentName ||
          item.name ||
          item.fullName ||
          '—',
        email:
          item.studentEmail ||
          item.email ||
          '—',
        department: item.department || '—',
        club: item.clubName || '—',
        role: item.role || 'Member',
        status: item.status || 'Active',
        date: displayDate(
          item.joinedAt || item.createdAt
        ),
      }))

    case 'applications':
      return data.applications.map(item => ({
        applicant:
          item.studentName ||
          item.name ||
          '—',
        email:
          item.studentEmail ||
          item.email ||
          '—',
        department: item.department || '—',
        club: item.clubName || '—',
        status: item.status || 'Pending',
        date: displayDate(
          item.appliedAt || item.createdAt
        ),
      }))

    case 'clubs':
      return data.clubs.map(item => ({
        club:
          item.clubName ||
          item.name ||
          '—',
        category: item.category || '—',
        department: item.department || '—',
        president:
          item.presidentName ||
          item.president ||
          '—',
        email: item.email || '—',
        status: item.status || 'Pending',
        date: displayDate(
          item.createdAt || item.submittedAt
        ),
      }))

    case 'events':
      return data.events.map(item => ({
        event:
          item.title ||
          item.name ||
          '—',
        club: item.clubName || '—',
        category: item.category || '—',
        venue: item.venue || '—',
        date: displayDate(item.date),
        status: item.status || 'Draft',
        capacity:
          item.capacity ||
          item.maxParticipants ||
          '—',
      }))

    case 'registrations':
      return data.registrations.map(item => ({
        ticketId:
          item.ticketId ||
          item.id ||
          '—',
        participant:
          item.studentName ||
          item.name ||
          '—',
        email:
          item.studentEmail ||
          item.email ||
          '—',
        event:
          item.eventTitle ||
          item.eventName ||
          item.eventId ||
          '—',
        status: item.status || '—',
        attendance: item.attendanceStatus || 'Not marked',
        date: displayDate(
          item.registeredAt || item.createdAt
        ),
      }))

    case 'attendance':
      return data.registrations.map(item => ({
        ticketId:
          item.ticketId ||
          item.id ||
          '—',
        participant:
          item.studentName ||
          item.name ||
          '—',
        email:
          item.studentEmail ||
          item.email ||
          '—',
        event:
          item.eventTitle ||
          item.eventName ||
          item.eventId ||
          '—',
        attendance: item.attendanceStatus || 'Not marked',
        checkedInAt: displayDate(
          item.checkedInAt ||
          item.attendanceUpdatedAt
        ),
      }))

    case 'users':
      return data.users.map(item => ({
        name:
          item.name ||
          item.fullName ||
          '—',
        email: item.email || '—',
        role: item.role || '—',
        department: item.department || '—',
        status: item.status || '—',
        date: displayDate(
          item.createdAt || item.joinedAt
        ),
      }))

    default:
      return []
  }
}

// ============================================
// TABLE COLUMNS
// ============================================

function getColumns(type) {
  const columns = {
    members: [
      ['name', 'Member Name'],
      ['email', 'Email'],
      ['department', 'Department'],
      ['club', 'Club'],
      ['role', 'Role'],
      ['status', 'Status'],
      ['date', 'Joined Date'],
    ],

    applications: [
      ['applicant', 'Applicant'],
      ['email', 'Email'],
      ['department', 'Department'],
      ['club', 'Club'],
      ['status', 'Status'],
      ['date', 'Applied Date'],
    ],

    clubs: [
      ['club', 'Club Name'],
      ['category', 'Category'],
      ['department', 'Department'],
      ['president', 'President'],
      ['email', 'Email'],
      ['status', 'Status'],
      ['date', 'Submitted Date'],
    ],

    events: [
      ['event', 'Event'],
      ['club', 'Organising Club'],
      ['category', 'Category'],
      ['venue', 'Venue'],
      ['date', 'Event Date'],
      ['status', 'Status'],
      ['capacity', 'Capacity'],
    ],

    registrations: [
      ['ticketId', 'Ticket ID'],
      ['participant', 'Participant'],
      ['email', 'Email'],
      ['event', 'Event'],
      ['status', 'Registration Status'],
      ['attendance', 'Attendance'],
      ['date', 'Registration Date'],
    ],

    attendance: [
      ['ticketId', 'Ticket ID'],
      ['participant', 'Participant'],
      ['email', 'Email'],
      ['event', 'Event'],
      ['attendance', 'Attendance Status'],
      ['checkedInAt', 'Check-in Date'],
    ],

    users: [
      ['name', 'User Name'],
      ['email', 'Email'],
      ['role', 'Role'],
      ['department', 'Department'],
      ['status', 'Status'],
      ['date', 'Created Date'],
    ],
  }

  return columns[type] || []
}

// ============================================
// STAT CARD
// ============================================

function StatCard({ icon: Icon, label, value, tone }) {
  return (
    <div className="ar-stat-card">

      <div className={`ar-stat-icon ${tone}`}>
        <Icon size={20} />
      </div>

      <div>
        <p>{label}</p>

        <h3>
          {value.toLocaleString('en-IN')}
        </h3>
      </div>

    </div>
  )
}

// ============================================
// MAIN COMPONENT
// ============================================

export default function AdminReports() {

  const [reportType, setReportType] = useState('members')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [notice, setNotice] = useState('')

  // Store loaded data in state.
  // No refreshCount dependency is needed.

  const [data, setData] = useState(loadReportData)

  // ==========================================
  // BUILD REPORT
  // ==========================================

  const allRows = useMemo(
    () => buildRows(reportType, data),
    [reportType, data]
  )

  const columns = getColumns(reportType)

  const selectedReport = REPORT_TYPES.find(
    item => item.id === reportType
  )

  // ==========================================
  // FILTER REPORT
  // ==========================================

  const filteredRows = useMemo(() => {

    const sourceItems = data[reportType] || []

    return allRows.filter((row, index) => {

      const searchText = Object.values(row)
        .join(' ')
        .toLowerCase()

      const matchesSearch =
        searchText.includes(search.toLowerCase())

      const rowStatus = String(
        row.status || row.attendance || ''
      ).toLowerCase()

      const matchesStatus =
        statusFilter === 'All' ||
        rowStatus === statusFilter.toLowerCase()

      const sourceItem = sourceItems[index]

      const rowDate = sourceItem
        ? getRecordDate(sourceItem, reportType)
        : ''

      const matchesStart =
        !startDate ||
        (rowDate !== '' && rowDate >= startDate)

      const matchesEnd =
        !endDate ||
        (rowDate !== '' && rowDate <= endDate)

      return (
        matchesSearch &&
        matchesStatus &&
        matchesStart &&
        matchesEnd
      )
    })

  }, [
    allRows,
    search,
    statusFilter,
    startDate,
    endDate,
    data,
    reportType,
  ])

  // ==========================================
  // STATUS OPTIONS
  // ==========================================

  const statusOptions = useMemo(() => {

    const values = allRows
      .map(row => row.status || row.attendance)
      .filter(Boolean)

    return [
      ...new Set(
        values.map(value => String(value))
      ),
    ]

  }, [allRows])

  // ==========================================
  // REPORT STATISTICS
  // ==========================================

  const stats = useMemo(() => {

    const statusValues = allRows.map(row =>
      String(
        row.status || row.attendance || ''
      ).toLowerCase()
    )

    return {
      total: allRows.length,

      approved: statusValues.filter(value =>
        ['approved', 'confirmed', 'active', 'present'].includes(value)
      ).length,

      pending: statusValues.filter(value =>
        ['pending', 'draft', 'not marked'].includes(value)
      ).length,

      rejected: statusValues.filter(value =>
        ['rejected', 'cancelled', 'absent', 'inactive'].includes(value)
      ).length,
    }

  }, [allRows])

  // ==========================================
  // REFRESH REPORT DATA
  // ==========================================

  function refreshReports() {
    setData(loadReportData())
    setNotice('Report data refreshed.')
  }

  // ==========================================
  // EXPORT CSV
  // ==========================================

  function exportReport() {

    if (filteredRows.length === 0) {
      setNotice('There are no records to export.')
      return
    }

    const csvRows = [
      columns.map(([, label]) => label),

      ...filteredRows.map(row =>
        columns.map(([key]) => row[key] ?? '')
      ),
    ]

    const csv = csvRows
      .map(row =>
        row.map(value =>
          `"${String(value).replace(/"/g, '""')}"`
        ).join(',')
      )
      .join('\n')

    const blob = new Blob(
      ['\uFEFF' + csv],
      { type: 'text/csv;charset=utf-8;' }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `clubsphere-${reportType}-report.csv`

    document.body.appendChild(link)
    link.click()
    link.remove()

    URL.revokeObjectURL(url)

    setNotice('CSV report exported successfully.')
  }

  // ==========================================
  // RESET FILTERS
  // ==========================================

  function resetFilters() {
    setSearch('')
    setStatusFilter('All')
    setStartDate('')
    setEndDate('')
    setNotice('')
  }

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="admin-reports-page">

      {/* HEADER */}

      <div className="ar-header">

        <div>
          <div className="ar-eyebrow">
            <FileText size={15} />
            SUPER ADMIN
          </div>

          <h1>Platform Reports</h1>

          <p>
            Generate, review and export reports across ClubSphere.
          </p>
        </div>

        <div className="ar-header-actions">

          <button
            className="ar-refresh-btn"
            onClick={refreshReports}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="ar-export-btn"
            onClick={exportReport}
          >
            <Download size={16} />
            Export CSV
          </button>

        </div>

      </div>

      {/* STATISTICS */}

      <div className="ar-stats-grid">

        <StatCard
          icon={FileText}
          label="Total Records"
          value={stats.total}
          tone="blue"
        />

        <StatCard
          icon={CheckCircle2}
          label="Approved / Active"
          value={stats.approved}
          tone="green"
        />

        <StatCard
          icon={Clock3}
          label="Pending / Draft"
          value={stats.pending}
          tone="orange"
        />

        <StatCard
          icon={XCircle}
          label="Rejected / Inactive"
          value={stats.rejected}
          tone="red"
        />

      </div>

      {/* REPORT TYPE SELECTOR */}

      <section className="ar-section">

        <div className="ar-section-heading">
          <div>
            <h2>Choose Report</h2>

            <p>
              Select the platform data you want to inspect.
            </p>
          </div>
        </div>

        <div className="ar-report-types">

          {REPORT_TYPES.map(item => {

            const Icon = item.icon

            return (
              <button
                key={item.id}
                className={`ar-report-type ${
                  reportType === item.id ? 'active' : ''
                }`}
                onClick={() => {
                  setReportType(item.id)
                  setStatusFilter('All')
                  setNotice('')
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            )
          })}

        </div>

      </section>

      {/* REPORT DATA AND FILTERS */}

      <section className="ar-section">

        <div className="ar-section-heading">
          <div>
            <h2>
              {selectedReport?.label || 'Report'} Data
            </h2>

            <p>
              {filteredRows.length} of {allRows.length} records displayed
            </p>
          </div>
        </div>

        {/* FILTERS */}

        <div className="ar-filters">

          <div className="ar-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search records..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </div>

          <div className="ar-status-filter">
            <Filter size={16} />

            <select
              value={statusFilter}
              onChange={event => setStatusFilter(event.target.value)}
            >
              <option value="All">All Statuses</option>

              {statusOptions.map(status => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}

            </select>
          </div>

          <div className="ar-date-filter">
            <label htmlFor="ar-start-date">From</label>

            <input
              id="ar-start-date"
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={event => setStartDate(event.target.value)}
            />
          </div>

          <div className="ar-date-filter">
            <label htmlFor="ar-end-date">To</label>

            <input
              id="ar-end-date"
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={event => setEndDate(event.target.value)}
            />
          </div>

          <button
            className="ar-reset-btn"
            onClick={resetFilters}
            title="Reset filters"
          >
            <RefreshCw size={15} />
            Reset
          </button>

        </div>

        {/* NOTICE */}

        {notice && (
          <div className="ar-notice">
            <CheckCircle2 size={16} />
            {notice}
          </div>
        )}

        {/* REPORT TABLE */}

        {filteredRows.length === 0 ? (

          <div className="ar-empty">
            <FileSpreadsheet size={38} />

            <h3>No report records found</h3>

            <p>
              Try another report type or adjust your filters.
            </p>
          </div>

        ) : (

          <div className="ar-table-wrap">

            <table className="ar-table">

              <thead>
                <tr>
                  <th>#</th>

                  {columns.map(([key, label]) => (
                    <th key={key}>{label}</th>
                  ))}

                </tr>
              </thead>

              <tbody>

                {filteredRows.map((row, index) => (

                  <tr key={`${reportType}-${index}`}>

                    <td>{index + 1}</td>

                    {columns.map(([key]) => {

                      const value = row[key] ?? '—'

                      const isStatus =
                        key === 'status' ||
                        key === 'attendance'

                      return (
                        <td key={key}>

                          {isStatus ? (

                            <span
                              className={`ar-status-badge ${
                                String(value)
                                  .toLowerCase()
                                  .replace(/\s+/g, '-')
                              }`}
                            >
                              {value}
                            </span>

                          ) : (

                            value

                          )}

                        </td>
                      )
                    })}

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

        {/* TABLE FOOTER */}

        <div className="ar-table-footer">

          <span>
            Showing {filteredRows.length} records
          </span>

          <button
            className="ar-export-bottom"
            onClick={exportReport}
            disabled={filteredRows.length === 0}
          >
            <Download size={15} />
            Download Current Report
          </button>

        </div>

      </section>

      {/* FOOTNOTE */}

      <p className="ar-footnote">
        Reports are generated from the data stored in this browser.
        Date filters use the available record dates. Records without
        dates are excluded when a date range is applied.
      </p>

    </div>
  )
}
