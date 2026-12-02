
import { useMemo, useState } from 'react'

import {
  FileText,
  Download,
  Users,
  CalendarDays,
  Ticket,
  ClipboardCheck,
  Search,
  Filter,
  FileSpreadsheet,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
  Activity,
} from 'lucide-react'

import { initialEvents } from '../data/initialEvents'

// ==========================================
// LOCAL STORAGE KEYS
// ==========================================

const MEMBER_KEY = 'clubsphere-demo-members'
const MEMBERSHIP_KEY = 'clubsphere-demo-memberships'
const EVENT_KEY = 'clubsphere-demo-events'
const REGISTRATION_KEY = 'clubsphere-demo-registrations'

// ==========================================
// REPORT CONFIGURATION
// ==========================================

const reportTypes = [
  {
    id: 'members',
    label: 'Member Report',
    description: 'Member directory, departments and membership status.',
    icon: Users,
  },
  {
    id: 'applications',
    label: 'Application Report',
    description: 'Membership applications and their approval status.',
    icon: FileText,
  },
  {
    id: 'events',
    label: 'Event Report',
    description: 'Event schedules, categories and registration capacity.',
    icon: CalendarDays,
  },
  {
    id: 'registrations',
    label: 'Registration Report',
    description: 'Students registered for club events and ticket details.',
    icon: Ticket,
  },
  {
    id: 'attendance',
    label: 'Attendance Report',
    description: 'Event attendance and student check-in information.',
    icon: ClipboardCheck,
  },
]

// ==========================================
// LOCAL STORAGE READER
// ==========================================

function loadData(key, fallback = []) {
  try {
    const saved = localStorage.getItem(key)

    if (saved !== null) {
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed)) return parsed
    }
  } catch (error) {
    console.error(`Unable to load ${key}:`, error)
  }

  return fallback
}

// ==========================================
// SAFE VALUE HELPER
// ==========================================

function getValue(record, fields, fallback = 'Not available') {
  for (const field of fields) {
    const value = record?.[field]

    if (
      value !== undefined &&
      value !== null &&
      String(value).trim() !== ''
    ) {
      return String(value)
    }
  }

  return fallback
}

// ==========================================
// DATE HELPERS
// ==========================================

function getDateKey(value) {
  if (!value) return ''

  const text = String(value)

  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return text
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function formatDate(value) {
  const dateKey = getDateKey(value)

  if (!dateKey) return 'Not available'

  const date = new Date(`${dateKey}T00:00:00`)

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function findRecordDate(record, fields) {
  for (const field of fields) {
    const dateKey = getDateKey(record?.[field])
    if (dateKey) return dateKey
  }

  return ''
}

// ==========================================
// BUILD REPORT ROWS
// ==========================================

function buildReportRows(type, data) {
  switch (type) {

    case 'members':
      return data.members.map((member, index) => ({
        id: getValue(member, ['id', 'memberId', '_id'], `MEM-${index + 1}`),
        primary: getValue(member, ['name', 'fullName', 'studentName', 'memberName'], 'Unknown Member'),
        secondary: getValue(member, ['email', 'studentEmail', 'collegeEmail']),
        date: findRecordDate(member, [
          'joinedAt', 'joinDate', 'joinedDate', 'dateJoined', 'createdAt', 'created_at',
        ]),
        status: getValue(member, ['status'], 'Active'),
        details: getValue(member, ['department', 'branch', 'course']),
        reference: getValue(member, ['registrationNumber', 'rollNumber', 'id', 'memberId', '_id'], `MEM-${index + 1}`),
      }))

    case 'applications':
      return data.applications.map((application, index) => ({
        id: getValue(application, ['id', 'applicationId', '_id'], `APP-${index + 1}`),
        primary: getValue(application, ['studentName', 'applicantName', 'name'], 'Unknown Applicant'),
        secondary: getValue(application, ['studentEmail', 'email']),
        date: findRecordDate(application, [
          'appliedAt', 'applicationDate', 'submittedAt', 'createdAt', 'created_at',
        ]),
        status: getValue(application, ['status'], 'Pending'),
        details: getValue(application, ['department', 'clubName', 'domain']),
        reference: getValue(application, ['applicationId', 'id', '_id'], `APP-${index + 1}`),
      }))

    case 'events':
      return data.events.map((event, index) => ({
        id: event.id || `EVT-${index + 1}`,
        primary: event.title || 'Untitled Event',
        secondary: event.category || 'Uncategorized',
        date: getDateKey(event.date),
        status: event.status || 'Unspecified',
        details: [
          event.venue || 'Venue not specified',
          `${Number(event.registrations || 0)} registrations`,
          `Capacity: ${Number(event.capacity || 0)}`,
        ].join(' | '),
        reference: event.id || `EVT-${index + 1}`,
      }))

    case 'registrations':
      return data.registrations.map((registration, index) => ({
        id: registration.ticketId || registration.id || `REG-${index + 1}`,
        primary: registration.studentName || 'Unknown Student',
        secondary: registration.studentEmail || 'No email',
        date: findRecordDate(registration, [
          'registeredAt', 'createdAt', 'created_at',
        ]),
        status: registration.status || 'Confirmed',
        details: [
          registration.eventTitle || 'Unknown Event',
          registration.department || 'Department unavailable',
        ].join(' | '),
        reference: registration.ticketId || registration.id || `REG-${index + 1}`,
      }))

    case 'attendance':
      return data.registrations.map((registration, index) => ({
        id: registration.ticketId || registration.id || `ATT-${index + 1}`,
        primary: registration.studentName || 'Unknown Student',
        secondary: registration.studentEmail || 'No email',
        date: findRecordDate(registration, [
          'checkedInAt', 'attendanceUpdatedAt', 'registeredAt',
        ]),
        status: registration.attendanceStatus || 'Not Attended',
        details: [
          registration.eventTitle || 'Unknown Event',
          registration.department || 'Department unavailable',
        ].join(' | '),
        reference: registration.ticketId || registration.id || `ATT-${index + 1}`,
      }))

    default:
      return []
  }
}

// ==========================================
// CSV EXPORT
// ==========================================

function exportCSV(title, rows) {
  const headers = [
    'Reference ID',
    'Name',
    'Email / Category',
    'Date',
    'Status',
    'Additional Details',
  ]

  const csvRows = rows.map(row => [
    row.reference,
    row.primary,
    row.secondary,
    row.date ? formatDate(row.date) : 'Not available',
    row.status,
    row.details,
  ])

  const escapeCSV = value =>
    `"${String(value ?? '').replaceAll('"', '""')}"`

  const csv = [
    [title],
    [`Generated: ${new Date().toLocaleString('en-IN')}`],
    [],
    headers,
    ...csvRows,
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
  link.download = `clubsphere-${title.toLowerCase().replaceAll(' ', '-')}.csv`

  document.body.appendChild(link)
  link.click()
  link.remove()

  URL.revokeObjectURL(url)
}

// ==========================================
// STATUS BADGE
// ==========================================

function ReportStatus({ status }) {
  const className = String(status)
    .toLowerCase()
    .replaceAll(' ', '-')

  return (
    <span className={`club-report-status ${className}`}>
      {status}
    </span>
  )
}

// ==========================================
// REPORT STAT CARD
// ==========================================

function ReportStat({ title, value, subtitle, icon: Icon, color }) {
  return (
    <div className="club-report-stat-card">
      <div className={`club-report-stat-icon ${color}`}>
        <Icon size={21} />
      </div>

      <div>
        <span>{title}</span>
        <strong>{value}</strong>
        <small>{subtitle}</small>
      </div>
    </div>
  )
}

// ==========================================
// MAIN REPORTS COMPONENT
// ==========================================

export default function ClubReports() {

  // ========================================
  // LOAD DATA
  // ========================================

  const [members] = useState(() => loadData(MEMBER_KEY))
  const [applications] = useState(() => loadData(MEMBERSHIP_KEY))
  const [events] = useState(() => loadData(EVENT_KEY, initialEvents))
  const [registrations] = useState(() => loadData(REGISTRATION_KEY))

  // ========================================
  // FILTER STATES
  // ========================================

  const [reportType, setReportType] = useState('members')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [notice, setNotice] = useState('')

  // ========================================
  // SOURCE DATA
  // ========================================

  const sourceData = useMemo(() => ({
    members,
    applications,
    events,
    registrations,
  }), [members, applications, events, registrations])

  // ========================================
  // CURRENT REPORT CONFIGURATION
  // ========================================

  const currentReport = reportTypes.find(
    report => report.id === reportType
  )

  // ========================================
  // BUILD REPORT ROWS
  // ========================================

  const allReportRows = useMemo(
    () => buildReportRows(reportType, sourceData),
    [reportType, sourceData]
  )

  // ========================================
  // STATUS OPTIONS
  // ========================================

  const statusOptions = useMemo(() => [
    'All',
    ...new Set(allReportRows.map(row => row.status)),
  ], [allReportRows])

  // ========================================
  // FILTER REPORT ROWS
  // ========================================

  const filteredRows = useMemo(() => {
    const query = search.toLowerCase().trim()

    return allReportRows.filter(row => {
      const searchableText = [
        row.primary,
        row.secondary,
        row.details,
        row.reference,
        row.status,
      ].join(' ').toLowerCase()

      const matchesSearch = searchableText.includes(query)

      const matchesStatus =
        statusFilter === 'All' || row.status === statusFilter

      const matchesStart =
        !startDate || (row.date !== '' && row.date >= startDate)

      const matchesEnd =
        !endDate || (row.date !== '' && row.date <= endDate)

      return (
        matchesSearch &&
        matchesStatus &&
        matchesStart &&
        matchesEnd
      )
    })
  }, [allReportRows, search, statusFilter, startDate, endDate])

  // ========================================
  // SUMMARY STATISTICS
  // ========================================

  const totalRecords = filteredRows.length

  const activeRecords = filteredRows.filter(row =>
    ['active', 'published', 'confirmed', 'approved', 'accepted', 'present', 'completed']
      .includes(row.status.toLowerCase())
  ).length

  const pendingRecords = filteredRows.filter(row =>
    ['pending', 'not attended', 'draft']
      .includes(row.status.toLowerCase())
  ).length

  const otherRecords = Math.max(
    0,
    totalRecords - activeRecords - pendingRecords
  )

  // ========================================
  // CLEAR FILTERS
  // ========================================

  const clearFilters = () => {
    setSearch('')
    setStatusFilter('All')
    setStartDate('')
    setEndDate('')
  }

  // ========================================
  // CHANGE REPORT TYPE
  // ========================================

  const handleReportChange = type => {
    setReportType(type)
    clearFilters()
    setNotice('')
  }

  // ========================================
  // EXPORT CURRENT REPORT
  // ========================================

  const handleExport = () => {
    if (filteredRows.length === 0) {
      setNotice('There are no records available to export.')
      return
    }

    exportCSV(currentReport.label, filteredRows)
    setNotice(`${currentReport.label} downloaded successfully.`)
  }

  // ========================================
  // EXPORT ALL REPORTS
  // ========================================

  const handleExportAll = () => {
    const allRows = reportTypes.flatMap(report => {
      const rows = buildReportRows(report.id, sourceData)

      return rows.map(row => ({
        ...row,
        details: `${report.label} | ${row.details}`,
      }))
    })

    if (allRows.length === 0) {
      setNotice('No data available to export.')
      return
    }

    exportCSV('Complete Club Reports', allRows)
    setNotice('Complete club report downloaded successfully.')
  }

  // ========================================
  // MAIN USER INTERFACE
  // ========================================

  return (
    <div className="club-reports-page">

      {/* PAGE HEADER */}

      <div className="club-reports-header">
        <div>
          <span className="overview-eyebrow">
            CLUB MANAGEMENT
          </span>

          <h1>Club Reports</h1>

          <p>
            Generate, filter and download reports for your club activities.
          </p>
        </div>

        <div className="club-reports-header-actions">
          <button
            type="button"
            className="club-report-export-all"
            onClick={handleExportAll}
          >
            <FileSpreadsheet size={17} />
            Export All
          </button>

          <button
            type="button"
            className="club-report-export"
            onClick={handleExport}
          >
            <Download size={17} />
            Download Report
          </button>
        </div>
      </div>

      {/* NOTIFICATION */}

      {notice && (
        <div className="club-report-notice" role="status">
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

      {/* REPORT TYPE CARDS */}

      <section className="club-report-types-section">
        <div className="club-report-section-heading">
          <div>
            <h2>Select Report Type</h2>
            <p>Choose the information you want to analyse.</p>
          </div>
        </div>

        <div className="club-report-types-grid">
          {reportTypes.map(report => {
            const Icon = report.icon
            const selected = reportType === report.id
            const count = buildReportRows(report.id, sourceData).length

            return (
              <button
                type="button"
                key={report.id}
                className={`club-report-type-card ${selected ? 'active' : ''}`}
                onClick={() => handleReportChange(report.id)}
              >
                <div className={`club-report-type-icon ${selected ? 'active' : ''}`}>
                  <Icon size={21} />
                </div>

                <div className="club-report-type-content">
                  <strong>{report.label}</strong>
                  <span>{report.description}</span>
                  <small>{count} records available</small>
                </div>

                {selected && (
                  <CheckCircle2
                    size={18}
                    className="club-report-selected-icon"
                  />
                )}
              </button>
            )
          })}
        </div>
      </section>

      {/* REPORT SUMMARY */}

      <div className="club-report-stats">
        <ReportStat
          title="Total Records"
          value={totalRecords}
          subtitle="Matching report records"
          icon={FileText}
          color="blue"
        />

        <ReportStat
          title="Active / Completed"
          value={activeRecords}
          subtitle="Positive or active statuses"
          icon={CheckCircle2}
          color="green"
        />

        <ReportStat
          title="Pending / Unattended"
          value={pendingRecords}
          subtitle="Awaiting action"
          icon={Clock}
          color="orange"
        />

        <ReportStat
          title="Other Statuses"
          value={otherRecords}
          subtitle="Other recorded statuses"
          icon={Activity}
          color="purple"
        />
      </div>

      {/* REPORT PREVIEW */}

      <section className="club-report-data-section">
        <div className="club-report-data-heading">
          <div>
            <span className="overview-eyebrow">
              REPORT PREVIEW
            </span>

            <h2>{currentReport.label}</h2>
            <p>{currentReport.description}</p>
          </div>

          <span className="club-report-record-count">
            {filteredRows.length} records
          </span>
        </div>

        {/* SEARCH AND FILTER TOOLBAR */}

        <div className="club-report-toolbar">
          <div className="club-report-search">
            <Search size={18} />

            <input
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search records, status or reference..."
              aria-label="Search report"
            />
          </div>

          <button
            type="button"
            className="club-report-filter-button"
            onClick={() => setShowFilters(previous => !previous)}
          >
            <Filter size={17} />
            Filters
          </button>
        </div>

        {/* FILTER PANEL */}

        {showFilters && (
          <div className="club-report-filter-panel">
            <label>
              Status

              <select
                value={statusFilter}
                onChange={event => setStatusFilter(event.target.value)}
              >
                {statusOptions.map(status => (
                  <option key={status} value={status}>
                    {status === 'All' ? 'All statuses' : status}
                  </option>
                ))}
              </select>
            </label>

            <label>
              From Date

              <input
                type="date"
                value={startDate}
                max={endDate || undefined}
                onChange={event => setStartDate(event.target.value)}
              />
            </label>

            <label>
              To Date

              <input
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={event => setEndDate(event.target.value)}
              />
            </label>

            <button
              type="button"
              onClick={clearFilters}
            >
              <RefreshCw size={14} />
              Reset Filters
            </button>
          </div>
        )}

        {/* REPORT TABLE */}

        <div className="club-report-table-wrapper">
          <table className="club-report-table">
            <thead>
              <tr>
                <th>Record</th>
                <th>Email / Category</th>
                <th>Date</th>
                <th>Status</th>
                <th>Reference</th>
                <th>Additional Information</th>
              </tr>
            </thead>

            <tbody>
              {filteredRows.map(row => (
                <tr key={`${reportType}-${row.id}`}>
                  <td>
                    <strong>{row.primary}</strong>
                  </td>

                  <td>
                    <span className="club-report-secondary">
                      {row.secondary}
                    </span>
                  </td>

                  <td>
                    <span className="club-report-date">
                      {row.date ? formatDate(row.date) : 'Not recorded'}
                    </span>
                  </td>

                  <td>
                    <ReportStatus status={row.status} />
                  </td>

                  <td>
                    <span className="club-report-reference">
                      {row.reference}
                    </span>
                  </td>

                  <td>
                    <span className="club-report-details">
                      {row.details}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* EMPTY STATE */}

          {filteredRows.length === 0 && (
            <div className="club-report-empty">
              <FileText size={38} />

              <h3>No records found</h3>

              <p>
                There are no records matching the selected report
                and filters.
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

        {/* TABLE FOOTER */}

        <div className="club-report-table-footer">
          <span>
            Showing {filteredRows.length} of {allReportRows.length} records
          </span>

          <button
            type="button"
            onClick={handleExport}
          >
            <Download size={15} />
            Export Current Report
          </button>
        </div>
      </section>

      {/* REPORT INFORMATION */}

      <div className="club-report-information">
        <AlertCircle size={16} />

        <span>
          Reports are generated from records currently stored
          in your browser. Records without valid dates are excluded
          when a date filter is applied.
        </span>
      </div>

    </div>
  )
}
