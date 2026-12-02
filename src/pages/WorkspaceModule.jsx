import { useMemo, useState } from 'react'
import {
  Search, Download, Plus, X, Filter,
  FileText, Database
} from 'lucide-react'
const sampleRecords = {
  members: [
    { name: 'Aarav Kumar', detail: 'Technology & Innovation', status: 'Active', date: '28 Nov 2026' },
    { name: 'Priya Sharma', detail: 'Technology & Innovation', status: 'Active', date: '26 Nov 2026' },
    { name: 'Rahul Dev', detail: 'Technology & Innovation', status: 'Pending', date: '25 Nov 2026' },
    { name: 'Ananya S', detail: 'Technology & Innovation', status: 'Active', date: '22 Nov 2026' },
  ],
  applications: [
    { name: 'Rahul Dev', detail: 'Technology & Innovation', status: 'Pending', date: '29 Nov 2026' },
    { name: 'Meera K', detail: 'Photography Club', status: 'Pending', date: '28 Nov 2026' },
    { name: 'Arjun R', detail: 'Entrepreneurship Club', status: 'Approved', date: '27 Nov 2026' },
    { name: 'Nisha V', detail: 'Cultural Club', status: 'Rejected', date: '25 Nov 2026' },
  ],
  events: [
    { name: 'Campus Tech Summit', detail: 'Main Auditorium · Technology', status: 'Published', date: '05 Dec 2026' },
    { name: 'Creative Minds Workshop', detail: 'Innovation Centre · Creative', status: 'Published', date: '09 Dec 2026' },
    { name: 'Entrepreneurship Meet', detail: 'Seminar Hall · Business', status: 'Draft', date: '14 Dec 2026' },
    { name: 'Campus Photography Walk', detail: 'Central Campus · Photography', status: 'Completed', date: '20 Nov 2026' },
  ],
  clubs: [
    { name: 'Technology & Innovation', detail: 'Technology · 128 members', status: 'Active', date: '12 Nov 2026' },
    { name: 'Entrepreneurship Club', detail: 'Business · 96 members', status: 'Active', date: '15 Nov 2026' },
    { name: 'Photography Club', detail: 'Creative · 74 members', status: 'Active', date: '18 Nov 2026' },
    { name: 'Cultural Collective', detail: 'Cultural · 112 members', status: 'Pending', date: '28 Nov 2026' },
  ],
  registrations: [
    { name: 'Aarav Kumar', detail: 'Campus Tech Summit', status: 'Confirmed', date: '29 Nov 2026' },
    { name: 'Priya Sharma', detail: 'Campus Tech Summit', status: 'Confirmed', date: '28 Nov 2026' },
    { name: 'Rahul Dev', detail: 'Creative Minds Workshop', status: 'Pending', date: '28 Nov 2026' },
  ],
  attendance: [
    { name: 'Aarav Kumar', detail: 'Campus Tech Summit', status: 'Present', date: '05 Dec 2026' },
    { name: 'Priya Sharma', detail: 'Campus Tech Summit', status: 'Present', date: '05 Dec 2026' },
    { name: 'Rahul Dev', detail: 'Campus Tech Summit', status: 'Absent', date: '05 Dec 2026' },
  ],
  users: [
    { name: 'Gokul K', detail: 'Student · Computer Science', status: 'Active', date: '20 Nov 2026' },
    { name: 'Aarav Kumar', detail: 'Student · Information Technology', status: 'Active', date: '21 Nov 2026' },
    { name: 'Club Administrator', detail: 'Technology & Innovation', status: 'Active', date: '22 Nov 2026' },
  ],
  approvals: [
    { name: 'Cultural Collective', detail: 'New club application', status: 'Pending', date: '29 Nov 2026' },
    { name: 'Design Society', detail: 'New club application', status: 'Pending', date: '28 Nov 2026' },
    { name: 'Technology & Innovation', detail: 'Existing club review', status: 'Approved', date: '21 Nov 2026' },
  ],
  announcements: [
    { name: 'Workshop registration is open', detail: 'Photography Club', status: 'Published', date: '29 Nov 2026' },
    { name: 'Monthly club meeting', detail: 'Technology & Innovation', status: 'Published', date: '27 Nov 2026' },
    { name: 'Upcoming event reminder', detail: 'Entrepreneurship Club', status: 'Draft', date: '25 Nov 2026' },
  ],
  reports: [
    { name: 'November Membership Report', detail: 'Membership analytics · CSV', status: 'Completed', date: '30 Nov 2026' },
    { name: 'Event Participation Report', detail: 'Event analytics · CSV', status: 'Completed', date: '28 Nov 2026' },
  ],
  tickets: [
    { name: 'CS-2026-0012', detail: 'Campus Tech Summit', status: 'Confirmed', date: '05 Dec 2026' },
    { name: 'CS-2026-0013', detail: 'Creative Minds Workshop', status: 'Confirmed', date: '09 Dec 2026' },
  ],
}

const defaultRows = [
  { name: 'Platform activity', detail: 'ClubSphere demonstration record', status: 'Active', date: '30 Nov 2026' },
  { name: 'Community update', detail: 'Sample information for this module', status: 'Pending', date: '29 Nov 2026' },
]

const statusOptions = ['All', 'Active', 'Pending', 'Approved', 'Rejected', 'Published', 'Completed']

function StatusBadge({ status }) {
  const style = status.toLowerCase().replaceAll(' ', '-')

  return (
    <span className={`record-status status-${style}`}>
      <i />
      {status}
    </span>
  )
}

export default function WorkspaceModule({ title, description, dataKey }) {
  const [rows, setRows] = useState(() => sampleRecords[dataKey] || defaultRows)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDetail, setNewDetail] = useState('')

  const filteredRows = useMemo(() => {
    return rows.filter(row => {
      const matchesSearch =
        `${row.name} ${row.detail}`.toLowerCase().includes(search.toLowerCase())

      const matchesStatus = status === 'All' || row.status === status

      return matchesSearch && matchesStatus
    })
  }, [rows, search, status])

  const handleAdd = event => {
    event.preventDefault()

    if (!newName.trim()) return

    setRows(previous => [
      {
        name: newName.trim(),
        detail: newDetail.trim() || 'Added in local demonstration',
        status: 'Pending',
        date: new Date().toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
      },
      ...previous,
    ])

    setNewName('')
    setNewDetail('')
    setModalOpen(false)
  }

  const exportCSV = () => {
    const headings = ['Name', 'Description', 'Status', 'Date']

    const escapeCSV = value =>
      `"${String(value).replaceAll('"', '""')}"`

    const content = [
      headings,
      ...filteredRows.map(row => [
        row.name,
        row.detail,
        row.status,
        row.date,
      ]),
    ].map(row => row.map(escapeCSV).join(',')).join('\n')

    const blob = new Blob([content], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')

    anchor.href = url
    anchor.download = `${dataKey}-clubsphere-demo.csv`
    anchor.click()

    URL.revokeObjectURL(url)
  }

  const pendingCount = rows.filter(row =>
    row.status === 'Pending'
  ).length

  return (
    <div className="module-page">

      <div className="module-heading">
        <div>
          <span className="overview-eyebrow">
            <Database size={14} /> CLUBSPHERE MANAGEMENT
          </span>

          <h1>{title}</h1>
          <p>{description}</p>
        </div>

        <button
          className="module-add-button"
          onClick={() => setModalOpen(true)}
        >
          <Plus size={17} /> Add record
        </button>
      </div>

      <div className="module-stat-grid">

        <div className="module-stat">
          <span>Total records</span>
          <strong>{rows.length}</strong>
        </div>

        <div className="module-stat">
          <span>Pending records</span>
          <strong>{pendingCount}</strong>
        </div>

        <div className="module-stat">
          <span>Currently displayed</span>
          <strong>{filteredRows.length}</strong>
        </div>

      </div>

      <section className="dashboard-panel module-table-panel">

        <div className="module-table-heading">
          <div>
            <h2>{title} directory</h2>
            <p>Search, filter and manage demonstration records.</p>
          </div>

          <button className="module-export-button" onClick={exportCSV}>
            <Download size={16} /> Export CSV
          </button>
        </div>

        <div className="module-filters">

          <div className="module-search">
            <Search size={17} />
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder={`Search ${title.toLowerCase()}...`}
            />
          </div>

          <div className="module-status-select">
            <Filter size={15} />
            <select
              value={status}
              onChange={event => setStatus(event.target.value)}
              aria-label="Filter by status"
            >
              {statusOptions.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>

        </div>

        <div className="module-table-wrap">
          <table className="module-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Description</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {filteredRows.map((row, index) => (
                <tr key={`${row.name}-${index}`}>
                  <td><strong>{row.name}</strong></td>
                  <td>{row.detail}</td>
                  <td><StatusBadge status={row.status} /></td>
                  <td>{row.date}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredRows.length === 0 && (
            <div className="module-empty">
              <Search size={25} />
              <strong>No matching records</strong>
              <span>Try another search or clear your status filter.</span>
              <button onClick={() => {
                setSearch('')
                setStatus('All')
              }}>
                Clear filters
              </button>
            </div>
          )}

        </div>

        <div className="module-table-footer">
          Showing {filteredRows.length} of {rows.length} demonstration records
        </div>

      </section>

      <div className="module-demo-note">
        <FileText size={16} />
        These are local demonstration records. Database persistence, role permissions and server-side operations will be implemented in the backend phase.
      </div>

      {modalOpen && (
        <div className="module-modal-overlay" onClick={() => setModalOpen(false)}>
          <form
            className="module-modal"
            onSubmit={handleAdd}
            onClick={event => event.stopPropagation()}
          >
            <div className="module-modal-heading">
              <div>
                <span>CLUBSPHERE WORKSPACE</span>
                <h2>Add demonstration record</h2>
              </div>

              <button
                type="button"
                className="module-modal-close"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <label>
              Record name
              <input
                required
                value={newName}
                onChange={event => setNewName(event.target.value)}
                placeholder="Enter a name"
              />
            </label>

            <label>
              Description
              <input
                value={newDetail}
                onChange={event => setNewDetail(event.target.value)}
                placeholder="Enter a description"
              />
            </label>

            <div className="module-modal-actions">
              <button
                type="button"
                className="module-cancel"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>

              <button type="submit" className="module-add-button">
                <Plus size={16} /> Add record
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  )
}