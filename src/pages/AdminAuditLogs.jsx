
import { useMemo, useState } from 'react'
import {
  Activity,
  Search,
  Download,
  RefreshCw,
  ShieldCheck,
  Users,
  Building2,
  CalendarDays,
  ClipboardList,
  Settings,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  
  Eye,
  X,
  Filter,
  FileText,
} from 'lucide-react'

// ============================================
// STORAGE
// ============================================

const AUDIT_KEY = 'clubsphere-demo-audit-logs'

const SAMPLE_LOGS = [
  {
    id: 'LOG001',
    actor: 'Gokul K',
    email: 'admin@clubsphere.demo',
    role: 'Super Admin',
    category: 'System',
    action: 'LOGIN',
    description: 'Super Admin accessed the administration dashboard.',
    severity: 'Info',
    target: 'Admin Dashboard',
    timestamp: '2026-11-30T09:15:00',
    ipAddress: 'Demo environment',
  },
  {
    id: 'LOG002',
    actor: 'Gokul K',
    email: 'admin@clubsphere.demo',
    role: 'Super Admin',
    category: 'Club',
    action: 'CLUB_APPROVED',
    description: 'A club application was approved.',
    severity: 'Success',
    target: 'Photography Club',
    timestamp: '2026-11-30T10:20:00',
    ipAddress: 'Demo environment',
  },
  {
    id: 'LOG003',
    actor: 'Gokul K',
    email: 'admin@clubsphere.demo',
    role: 'Super Admin',
    category: 'User',
    action: 'USER_UPDATED',
    description: 'A user account was updated by an administrator.',
    severity: 'Warning',
    target: 'User Management',
    timestamp: '2026-11-29T14:35:00',
    ipAddress: 'Demo environment',
  },
  {
    id: 'LOG004',
    actor: 'Club Admin',
    email: 'clubadmin@clubsphere.demo',
    role: 'Club Admin',
    category: 'Event',
    action: 'EVENT_CREATED',
    description: 'A new campus event was created.',
    severity: 'Info',
    target: 'Campus Tech Fest',
    timestamp: '2026-11-28T11:10:00',
    ipAddress: 'Demo environment',
  },
  {
    id: 'LOG005',
    actor: 'Gokul K',
    email: 'admin@clubsphere.demo',
    role: 'Super Admin',
    category: 'Membership',
    action: 'APPLICATION_REVIEWED',
    description: 'A membership application was reviewed.',
    severity: 'Success',
    target: 'Membership Applications',
    timestamp: '2026-11-27T16:45:00',
    ipAddress: 'Demo environment',
  },
]

function loadAuditLogs() {
  try {
    const saved = localStorage.getItem(AUDIT_KEY)

    if (saved === null) {
      localStorage.setItem(AUDIT_KEY, JSON.stringify(SAMPLE_LOGS))
      return SAMPLE_LOGS
    }

    const parsed = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    console.error('Unable to load audit logs:', error)
    return []
  }
}

function formatDateTime(value) {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function getDateOnly(value) {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function getCategoryIcon(category) {
  const icons = {
    User: Users,
    Club: Building2,
    Event: CalendarDays,
    Membership: ClipboardList,
    System: Settings,
  }

  return icons[category] || Activity
}

// ============================================
// STAT CARD
// ============================================

function AuditStat({ icon: Icon, label, value, tone }) {
  return (
    <div className="aal-stat-card">
      <div className={`aal-stat-icon ${tone}`}>
        <Icon size={20} />
      </div>

      <div>
        <p>{label}</p>
        <h3>{value.toLocaleString('en-IN')}</h3>
      </div>
    </div>
  )
}

// ============================================
// MAIN COMPONENT
// ============================================

export default function AdminAuditLogs() {
  const [logs, setLogs] = useState(loadAuditLogs)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [severityFilter, setSeverityFilter] = useState('All')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [selectedLog, setSelectedLog] = useState(null)
  const [notice, setNotice] = useState('')

  // ==========================================
  // STATISTICS
  // ==========================================

  const stats = useMemo(() => ({
    total: logs.length,
    success: logs.filter(log => log.severity === 'Success').length,
    warnings: logs.filter(log => log.severity === 'Warning').length,
    critical: logs.filter(log => log.severity === 'Critical').length,
  }), [logs])

  // ==========================================
  // FILTERED LOGS
  // ==========================================

  const filteredLogs = useMemo(() => {
    return [...logs]
      .filter(log => {
        const searchText = [
          log.actor,
          log.email,
          log.role,
          log.category,
          log.action,
          log.description,
          log.target,
        ].join(' ').toLowerCase()

        const matchesSearch = searchText.includes(search.toLowerCase())

        const matchesCategory =
          categoryFilter === 'All' ||
          log.category === categoryFilter

        const matchesSeverity =
          severityFilter === 'All' ||
          log.severity === severityFilter

        const logDate = getDateOnly(log.timestamp)

        const matchesStart =
          !startDate || (logDate && logDate >= startDate)

        const matchesEnd =
          !endDate || (logDate && logDate <= endDate)

        return (
          matchesSearch &&
          matchesCategory &&
          matchesSeverity &&
          matchesStart &&
          matchesEnd
        )
      })
      .sort((a, b) =>
        new Date(b.timestamp).getTime() -
        new Date(a.timestamp).getTime()
      )
  }, [
    logs,
    search,
    categoryFilter,
    severityFilter,
    startDate,
    endDate,
  ])

  // ==========================================
  // REFRESH
  // ==========================================

  function refreshLogs() {
    setLogs(loadAuditLogs())
    setNotice('Audit logs refreshed.')
  }

  // ==========================================
  // EXPORT CSV
  // ==========================================

  function exportLogs() {
    if (filteredLogs.length === 0) {
      setNotice('No audit records available to export.')
      return
    }

    const headers = [
      'Log ID',
      'Actor',
      'Email',
      'Role',
      'Category',
      'Action',
      'Description',
      'Severity',
      'Target',
      'Timestamp',
    ]

    const rows = filteredLogs.map(log => [
      log.id,
      log.actor,
      log.email,
      log.role,
      log.category,
      log.action,
      log.description,
      log.severity,
      log.target,
      formatDateTime(log.timestamp),
    ])

    const csv = [headers, ...rows]
      .map(row =>
        row.map(value =>
          `"${String(value ?? '').replace(/"/g, '""')}"`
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
    link.download = 'clubsphere-audit-logs.csv'

    document.body.appendChild(link)
    link.click()
    link.remove()

    URL.revokeObjectURL(url)
    setNotice('Audit log report exported successfully.')
  }

  // ==========================================
  // RESET FILTERS
  // ==========================================

  function resetFilters() {
    setSearch('')
    setCategoryFilter('All')
    setSeverityFilter('All')
    setStartDate('')
    setEndDate('')
    setNotice('')
  }

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="admin-audit-page">

      {/* HEADER */}

      <div className="aal-header">
        <div>
          <div className="aal-eyebrow">
            <ShieldCheck size={15} />
            SUPER ADMIN
          </div>

          <h1>Audit Logs</h1>

          <p>
            Monitor administrative actions and platform activity.
          </p>
        </div>

        <div className="aal-header-actions">
          <button
            className="aal-refresh-btn"
            onClick={refreshLogs}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="aal-export-btn"
            onClick={exportLogs}
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      {/* STATISTICS */}

      <div className="aal-stats-grid">
        <AuditStat
          icon={Activity}
          label="Total Activities"
          value={stats.total}
          tone="blue"
        />

        <AuditStat
          icon={CheckCircle2}
          label="Successful Actions"
          value={stats.success}
          tone="green"
        />

        <AuditStat
          icon={AlertTriangle}
          label="Warnings"
          value={stats.warnings}
          tone="orange"
        />

        <AuditStat
          icon={XCircle}
          label="Critical Events"
          value={stats.critical}
          tone="red"
        />
      </div>

      {/* FILTERS */}

      <section className="aal-panel">

        <div className="aal-section-heading">
          <div>
            <h2>Activity History</h2>
            <p>
              {filteredLogs.length} of {logs.length} activities
            </p>
          </div>
        </div>

        <div className="aal-filters">

          <div className="aal-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search user, action or description..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </div>

          <div className="aal-filter-control">
            <Filter size={16} />

            <select
              value={categoryFilter}
              onChange={event => setCategoryFilter(event.target.value)}
            >
              <option value="All">All Categories</option>
              <option value="User">User</option>
              <option value="Club">Club</option>
              <option value="Event">Event</option>
              <option value="Membership">Membership</option>
              <option value="System">System</option>
            </select>
          </div>

          <div className="aal-filter-control">
            <select
              value={severityFilter}
              onChange={event => setSeverityFilter(event.target.value)}
            >
              <option value="All">All Severity</option>
              <option value="Info">Info</option>
              <option value="Success">Success</option>
              <option value="Warning">Warning</option>
              <option value="Critical">Critical</option>
            </select>
          </div>

          <div className="aal-date-control">
            <label htmlFor="aal-start">From</label>
            <input
              id="aal-start"
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={event => setStartDate(event.target.value)}
            />
          </div>

          <div className="aal-date-control">
            <label htmlFor="aal-end">To</label>
            <input
              id="aal-end"
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={event => setEndDate(event.target.value)}
            />
          </div>

          <button
            className="aal-reset-btn"
            onClick={resetFilters}
          >
            <RefreshCw size={14} />
            Reset
          </button>

        </div>

        {notice && (
          <div className="aal-notice">
            <CheckCircle2 size={16} />
            {notice}
          </div>
        )}

        {/* TABLE */}

        {filteredLogs.length === 0 ? (
          <div className="aal-empty">
            <FileText size={38} />
            <h3>No activity records found</h3>
            <p>Try changing your filters or search terms.</p>
          </div>
        ) : (
          <div className="aal-table-wrap">
            <table className="aal-table">
              <thead>
                <tr>
                  <th>Activity</th>
                  <th>Actor</th>
                  <th>Category</th>
                  <th>Action</th>
                  <th>Severity</th>
                  <th>Date &amp; Time</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {filteredLogs.map(log => {
                  const Icon = getCategoryIcon(log.category)

                  return (
                    <tr key={log.id}>
                      <td>
                        <div className="aal-activity-cell">
                          <span className="aal-category-icon">
                            <Icon size={16} />
                          </span>
                          <div>
                            <strong>{log.description}</strong>
                            <small>{log.id}</small>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="aal-actor-cell">
                          <strong>{log.actor}</strong>
                          <small>{log.role}</small>
                        </div>
                      </td>

                      <td>
                        <span className="aal-category-badge">
                          {log.category}
                        </span>
                      </td>

                      <td>
                        <span className="aal-action-text">
                          {log.action}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`aal-severity ${String(log.severity).toLowerCase()}`}
                        >
                          {log.severity}
                        </span>
                      </td>

                      <td>
                        <span className="aal-date-text">
                          {formatDateTime(log.timestamp)}
                        </span>
                      </td>

                      <td>
                        <button
                          className="aal-view-btn"
                          onClick={() => setSelectedLog(log)}
                          aria-label={`View details for ${log.id}`}
                        >
                          <Eye size={16} />
                          View
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="aal-table-footer">
          <span>
            Displaying {filteredLogs.length} audit records
          </span>

          <button
            className="aal-export-bottom"
            onClick={exportLogs}
            disabled={filteredLogs.length === 0}
          >
            <Download size={15} />
            Export Filtered Logs
          </button>
        </div>
      </section>

      {/* DETAILS MODAL */}

      {selectedLog && (
        <div
          className="aal-modal-backdrop"
          onClick={() => setSelectedLog(null)}
        >
          <div
            className="aal-modal"
            onClick={event => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="aal-modal-title"
          >
            <div className="aal-modal-header">
              <div>
                <span className="aal-eyebrow">ACTIVITY DETAILS</span>
                <h2 id="aal-modal-title">Audit Record</h2>
              </div>

              <button
                className="aal-close-btn"
                onClick={() => setSelectedLog(null)}
                aria-label="Close details"
              >
                <X size={19} />
              </button>
            </div>

            <div className="aal-modal-body">

              <div className="aal-detail-highlight">
                <Activity size={21} />
                <div>
                  <strong>{selectedLog.action}</strong>
                  <p>{selectedLog.description}</p>
                </div>
              </div>

              <div className="aal-detail-grid">
                <div>
                  <label>Log ID</label>
                  <strong>{selectedLog.id}</strong>
                </div>

                <div>
                  <label>Actor</label>
                  <strong>{selectedLog.actor}</strong>
                </div>

                <div>
                  <label>Email</label>
                  <strong>{selectedLog.email}</strong>
                </div>

                <div>
                  <label>Role</label>
                  <strong>{selectedLog.role}</strong>
                </div>

                <div>
                  <label>Category</label>
                  <strong>{selectedLog.category}</strong>
                </div>

                <div>
                  <label>Severity</label>
                  <strong>{selectedLog.severity}</strong>
                </div>

                <div>
                  <label>Target</label>
                  <strong>{selectedLog.target || '—'}</strong>
                </div>

                <div>
                  <label>Date and Time</label>
                  <strong>{formatDateTime(selectedLog.timestamp)}</strong>
                </div>

                <div>
                  <label>IP Address</label>
                  <strong>{selectedLog.ipAddress || 'Not available'}</strong>
                </div>
              </div>
            </div>

            <div className="aal-modal-footer">
              <button
                className="aal-close-footer"
                onClick={() => setSelectedLog(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <p className="aal-footnote">
        These are demonstration audit records stored in this browser.
        They are not tamper-proof security logs and do not automatically
        capture actions from other modules until those modules are
        connected to the audit logging function.
      </p>

    </div>
  )
}
