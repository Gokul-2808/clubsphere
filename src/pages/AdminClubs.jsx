
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  Building2,
  CheckCircle2,
  Clock3,
  XCircle,
  Plus,
  Download,
  Pencil,
  Trash2,
  Eye,
  X,
  ShieldCheck,
  Mail,
  CalendarDays,
  Users,
  
  AlertCircle,
  Filter,
  Globe,
} from 'lucide-react'

const STORAGE_KEY = 'clubsphere-demo-admin-clubs'

const initialClubs = [
  {
    id: 'CLB001',
    name: 'Google Developer Student Club',
    category: 'Technology',
    department: 'Computer Science and Engineering',
    description: 'A student community focused on technology, development and innovation.',
    president: 'Arjun Kumar',
    email: 'gdsc@example.com',
    foundedYear: '2022',
    members: 85,
    status: 'Approved',
    website: 'https://developers.google.com',
    createdAt: '2026-11-28',
  },
  {
    id: 'CLB002',
    name: 'Enactus REC',
    category: 'Entrepreneurship',
    department: 'Management',
    description: 'A student-led community creating social impact through entrepreneurship.',
    president: 'Priya Sharma',
    email: 'enactus@example.com',
    foundedYear: '2021',
    members: 62,
    status: 'Approved',
    website: '',
    createdAt: '2026-11-25',
  },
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
  {
    id: 'CLB004',
    name: 'Robotics Club',
    category: 'Technology',
    department: 'Mechanical Engineering',
    description: 'Exploring robotics, automation, embedded systems and hardware projects.',
    president: 'Karthik S',
    email: 'robotics@example.com',
    foundedYear: '2020',
    members: 48,
    status: 'Approved',
    website: '',
    createdAt: '2026-11-20',
  },
  {
    id: 'CLB005',
    name: 'Cultural Collective',
    category: 'Cultural',
    department: 'Open to All Departments',
    description: 'Celebrating culture, music, dance and campus traditions.',
    president: 'Ananya R',
    email: 'culture@example.com',
    foundedYear: '2019',
    members: 0,
    status: 'Rejected',
    website: '',
    createdAt: '2026-11-18',
  },
]

const categories = [
  'Technology',
  'Entrepreneurship',
  'Arts & Photography',
  'Cultural',
  'Sports',
  'Social Impact',
  'Literary',
  'Other',
]

const departments = [
  'Computer Science and Engineering',
  'Information Technology',
  'Artificial Intelligence and Data Science',
  'Electronics and Communication Engineering',
  'Electrical and Electronics Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Management',
  'Open to All Departments',
  'Other',
]

const emptyForm = {
  name: '',
  category: 'Technology',
  department: '',
  description: '',
  president: '',
  email: '',
  foundedYear: '',
  members: '0',
  status: 'Pending',
  website: '',
}

function loadClubs() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (saved === null) return initialClubs

    const parsed = JSON.parse(saved)

    return Array.isArray(parsed) ? parsed : initialClubs
  } catch (error) {
    console.error('Unable to load club directory:', error)
    return initialClubs
  }
}

function createClubId() {
  return `CLB${Date.now().toString().slice(-8)}`
}

function exportClubs(clubs) {
  const headers = [
    'Club ID',
    'Club Name',
    'Category',
    'Department',
    'President',
    'Email',
    'Founded Year',
    'Members',
    'Status',
    'Created Date',
  ]

  const rows = clubs.map(club => [
    club.id,
    club.name,
    club.category,
    club.department,
    club.president,
    club.email,
    club.foundedYear,
    club.members,
    club.status,
    club.createdAt,
  ])

  const escapeCell = value =>
    `"${String(value ?? '').replace(/"/g, '""')}"`

  const csv = [headers, ...rows]
    .map(row => row.map(escapeCell).join(','))
    .join('\n')

  const blob = new Blob([csv], {
    type: 'text/csv;charset=utf-8;',
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = 'clubsphere-club-directory.csv'
  link.click()

  URL.revokeObjectURL(url)
}

export default function AdminClubs() {
  const [clubs, setClubs] = useState(loadClubs)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [selectedClub, setSelectedClub] = useState(null)

  const [form, setForm] = useState(emptyForm)
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(clubs))
    } catch (error) {
      console.error('Unable to save club directory:', error)
    }
  }, [clubs])

  const stats = useMemo(() => ({
    total: clubs.length,
    approved: clubs.filter(club => club.status === 'Approved').length,
    pending: clubs.filter(club => club.status === 'Pending').length,
    rejected: clubs.filter(club => club.status === 'Rejected').length,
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
      ].some(value =>
        String(value || '').toLowerCase().includes(query)
      )

      const matchesCategory =
        categoryFilter === 'All' ||
        club.category === categoryFilter

      const matchesStatus =
        statusFilter === 'All' ||
        club.status === statusFilter

      return matchesSearch && matchesCategory && matchesStatus
    })
  }, [clubs, search, categoryFilter, statusFilter])

  function openAddForm() {
    setEditingId(null)
    setForm(emptyForm)
    setFormError('')
    setShowForm(true)
  }

  function openEditForm(club) {
    setEditingId(club.id)

    setForm({
      name: club.name || '',
      category: club.category || 'Technology',
      department: club.department || '',
      description: club.description || '',
      president: club.president || '',
      email: club.email || '',
      foundedYear: club.foundedYear || '',
      members: String(club.members ?? 0),
      status: club.status || 'Pending',
      website: club.website || '',
    })

    setFormError('')
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditingId(null)
    setForm(emptyForm)
    setFormError('')
  }

  function handleChange(event) {
    const { name, value } = event.target

    setForm(previous => ({
      ...previous,
      [name]: value,
    }))
  }

  function handleSubmit(event) {
    event.preventDefault()

    const name = form.name.trim()
    const email = form.email.trim().toLowerCase()
    const year = Number(form.foundedYear)
    const memberCount = Number(form.members)

    if (name.length < 2) {
      setFormError('Enter a valid club name.')
      return
    }

    if (!form.department) {
      setFormError('Select a department.')
      return
    }

    if (!form.president.trim()) {
      setFormError('Enter the club president name.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError('Enter a valid club email address.')
      return
    }

    if (
      !year ||
      year < 1900 ||
      year > new Date().getFullYear()
    ) {
      setFormError('Enter a valid founded year.')
      return
    }

    if (!Number.isInteger(memberCount) || memberCount < 0) {
      setFormError('Member count must be a non-negative whole number.')
      return
    }

    if (
      form.website.trim() &&
      !/^https?:\/\/.+\..+/i.test(form.website.trim())
    ) {
      setFormError('Enter a valid website URL starting with http:// or https://.')
      return
    }

    if (editingId) {
      setClubs(previous =>
        previous.map(club =>
          club.id === editingId
            ? {
                ...club,
                ...form,
                name,
                email,
                members: memberCount,
                foundedYear: String(year),
                website: form.website.trim(),
              }
            : club
        )
      )

      setNotice('Club information updated successfully.')
    } else {
      const newClub = {
        id: createClubId(),
        ...form,
        name,
        email,
        members: memberCount,
        foundedYear: String(year),
        website: form.website.trim(),
        createdAt: new Date().toISOString().slice(0, 10),
      }

      setClubs(previous => [newClub, ...previous])
      setNotice('New club added to the directory.')
    }

    closeForm()
  }

  function updateStatus(club, status) {
    setClubs(previous =>
      previous.map(item =>
        item.id === club.id
          ? { ...item, status }
          : item
      )
    )

    setSelectedClub(null)
    setNotice(`${club.name} status changed to ${status}.`)
  }

  function deleteClub(club) {
    const confirmed = window.confirm(
      `Delete "${club.name}" from the club directory?`
    )

    if (!confirmed) return

    setClubs(previous =>
      previous.filter(item => item.id !== club.id)
    )

    setSelectedClub(null)
    setNotice('Club deleted from the directory.')
  }

  function clearFilters() {
    setSearch('')
    setCategoryFilter('All')
    setStatusFilter('All')
  }

  return (
    <main className="admin-clubs-page">

      {/* PAGE HEADER */}

      <section className="ac-heading">
        <div>
          <span className="ac-eyebrow">
            <Building2 size={14} />
            PLATFORM ADMINISTRATION
          </span>

          <h1>Club Directory</h1>

          <p>
            Discover, review and manage all registered campus clubs.
          </p>
        </div>

        <button
          type="button"
          className="ac-primary-button"
          onClick={openAddForm}
        >
          <Plus size={17} />
          Add Club
        </button>
      </section>

      {/* NOTICE */}

      {notice && (
        <div className="ac-notice" role="status">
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

      {/* STATISTICS */}

      <section className="ac-stats">

        <article className="ac-stat-card">
          <div className="ac-stat-icon ac-purple">
            <Building2 size={21} />
          </div>
          <div>
            <span>Total Clubs</span>
            <strong>{stats.total}</strong>
            <small>Registered in directory</small>
          </div>
        </article>

        <article className="ac-stat-card">
          <div className="ac-stat-icon ac-green">
            <ShieldCheck size={21} />
          </div>
          <div>
            <span>Approved Clubs</span>
            <strong>{stats.approved}</strong>
            <small>Approved for campus</small>
          </div>
        </article>

        <article className="ac-stat-card">
          <div className="ac-stat-icon ac-orange">
            <Clock3 size={21} />
          </div>
          <div>
            <span>Pending Approval</span>
            <strong>{stats.pending}</strong>
            <small>Awaiting admin review</small>
          </div>
        </article>

        <article className="ac-stat-card">
          <div className="ac-stat-icon ac-red">
            <XCircle size={21} />
          </div>
          <div>
            <span>Rejected Clubs</span>
            <strong>{stats.rejected}</strong>
            <small>Not approved</small>
          </div>
        </article>

      </section>

      {/* DIRECTORY */}

      <section className="ac-directory">

        <div className="ac-directory-heading">
          <div>
            <h2>Registered clubs</h2>
            <p>
              Review club profiles, approval status and contact details.
            </p>
          </div>

          <button
            type="button"
            className="ac-export-button"
            onClick={() => exportClubs(filteredClubs)}
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>

        {/* SEARCH AND FILTERS */}

        <div className="ac-toolbar">

          <label className="ac-search">
            <Search size={18} />

            <input
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search clubs, category, department or president..."
              aria-label="Search clubs"
            />
          </label>

          <label className="ac-select-wrap">
            <Filter size={15} />

            <select
              value={categoryFilter}
              onChange={event => setCategoryFilter(event.target.value)}
              aria-label="Filter by category"
            >
              <option value="All">All categories</option>
              {categories.map(item => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>

          <label className="ac-select-wrap">
            <select
              value={statusFilter}
              onChange={event => setStatusFilter(event.target.value)}
              aria-label="Filter by approval status"
            >
              <option value="All">All statuses</option>
              <option value="Approved">Approved</option>
              <option value="Pending">Pending</option>
              <option value="Rejected">Rejected</option>
              <option value="Suspended">Suspended</option>
            </select>
          </label>

          <button
            type="button"
            className="ac-clear-button"
            onClick={clearFilters}
          >
            Clear
          </button>

        </div>

        <div className="ac-results-line">
          Showing <b>{filteredClubs.length}</b> of{' '}
          <b>{clubs.length}</b> clubs
        </div>

        {/* CLUB TABLE */}

        <div className="ac-table-wrap">
          <table className="ac-table">

            <thead>
              <tr>
                <th>Club</th>
                <th>Category</th>
                <th>Department</th>
                <th>Members</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredClubs.map(club => (
                <tr key={club.id}>

                  <td>
                    <div className="ac-club-cell">
                      <div className="ac-club-avatar">
                        <Building2 size={19} />
                      </div>

                      <div className="ac-club-info">
                        <strong>{club.name}</strong>
                        <span>{club.id}</span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span className="ac-category">
                      {club.category}
                    </span>
                  </td>

                  <td>
                    <span className="ac-department">
                      {club.department}
                    </span>
                  </td>

                  <td>
                    <span className="ac-member-count">
                      <Users size={14} />
                      {club.members}
                    </span>
                  </td>

                  <td>
                    <span className={`ac-status ac-status-${club.status.toLowerCase()}`}>
                      <i />
                      {club.status}
                    </span>
                  </td>

                  <td>
                    <div className="ac-actions">

                      <button
                        type="button"
                        className="ac-action-view"
                        title="View details"
                        aria-label={`View ${club.name}`}
                        onClick={() => setSelectedClub(club)}
                      >
                        <Eye size={15} />
                      </button>

                      <button
                        type="button"
                        className="ac-action-edit"
                        title="Edit club"
                        aria-label={`Edit ${club.name}`}
                        onClick={() => openEditForm(club)}
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        type="button"
                        className="ac-action-delete"
                        title="Delete club"
                        aria-label={`Delete ${club.name}`}
                        onClick={() => deleteClub(club)}
                      >
                        <Trash2 size={15} />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

              {filteredClubs.length === 0 && (
                <tr>
                  <td colSpan="6">
                    <div className="ac-empty">
                      <Building2 size={30} />
                      <strong>No clubs found</strong>
                      <span>Try changing your search or filters.</span>
                      <button type="button" onClick={clearFilters}>
                        Clear filters
                      </button>
                    </div>
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        <div className="ac-table-footer">
          {filteredClubs.length} clubs displayed
        </div>

      </section>

      {/* ADD / EDIT CLUB MODAL */}

      {showForm && (
        <div
          className="ac-modal-backdrop"
          onMouseDown={event => {
            if (event.target === event.currentTarget) closeForm()
          }}
        >
          <form className="ac-modal" onSubmit={handleSubmit}>

            <div className="ac-modal-heading">
              <div>
                <span className="ac-eyebrow">CLUB DIRECTORY</span>
                <h2>{editingId ? 'Edit club' : 'Add new club'}</h2>
                <p>
                  Enter the club information below.
                </p>
              </div>

              <button
                type="button"
                className="ac-close-button"
                onClick={closeForm}
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            {formError && (
              <div className="ac-form-error">
                <AlertCircle size={16} />
                {formError}
              </div>
            )}

            <label className="ac-form-field">
              <span>Club name *</span>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter club name"
                maxLength={100}
                required
              />
            </label>

            <div className="ac-form-row">

              <label className="ac-form-field">
                <span>Category *</span>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                >
                  {categories.map(item => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </label>

              <label className="ac-form-field">
                <span>Department *</span>
                <select
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select department</option>
                  {departments.map(item => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </label>

            </div>

            <label className="ac-form-field">
              <span>Description</span>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the club and its activities"
                rows="3"
                maxLength={500}
              />
            </label>

            <div className="ac-form-row">

              <label className="ac-form-field">
                <span>Club president *</span>
                <input
                  name="president"
                  value={form.president}
                  onChange={handleChange}
                  placeholder="President name"
                  maxLength={100}
                  required
                />
              </label>

              <label className="ac-form-field">
                <span>Club email *</span>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="club@example.com"
                  maxLength={150}
                  required
                />
              </label>

            </div>

            <div className="ac-form-row">

              <label className="ac-form-field">
                <span>Founded year *</span>
                <input
                  type="number"
                  name="foundedYear"
                  value={form.foundedYear}
                  onChange={handleChange}
                  min="1900"
                  max={new Date().getFullYear()}
                  placeholder="e.g. 2022"
                  required
                />
              </label>

              <label className="ac-form-field">
                <span>Member count</span>
                <input
                  type="number"
                  name="members"
                  value={form.members}
                  onChange={handleChange}
                  min="0"
                  step="1"
                />
              </label>

            </div>

            <label className="ac-form-field">
              <span>Website URL</span>
              <input
                type="url"
                name="website"
                value={form.website}
                onChange={handleChange}
                placeholder="https://example.com"
              />
            </label>

            <label className="ac-form-field">
              <span>Approval status</span>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="Suspended">Suspended</option>
              </select>
            </label>

            <div className="ac-modal-actions">
              <button
                type="button"
                className="ac-cancel-button"
                onClick={closeForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="ac-primary-button"
              >
                <CheckCircle2 size={16} />
                {editingId ? 'Save changes' : 'Add club'}
              </button>
            </div>

          </form>
        </div>
      )}

      {/* CLUB DETAILS MODAL */}

      {selectedClub && (
        <div
          className="ac-modal-backdrop"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              setSelectedClub(null)
            }
          }}
        >
          <section className="ac-details-modal">

            <div className="ac-modal-heading">
              <div>
                <span className="ac-eyebrow">CLUB INFORMATION</span>
                <h2>{selectedClub.name}</h2>
                <p>{selectedClub.id}</p>
              </div>

              <button
                type="button"
                className="ac-close-button"
                onClick={() => setSelectedClub(null)}
                aria-label="Close details"
              >
                <X size={19} />
              </button>
            </div>

            <div className="ac-detail-grid">

              <div className="ac-detail-item">
                <span>Category</span>
                <strong>{selectedClub.category}</strong>
              </div>

              <div className="ac-detail-item">
                <span>Department</span>
                <strong>{selectedClub.department}</strong>
              </div>

              <div className="ac-detail-item">
                <span>President</span>
                <strong>{selectedClub.president}</strong>
              </div>

              <div className="ac-detail-item">
                <span>Members</span>
                <strong>{selectedClub.members}</strong>
              </div>

              <div className="ac-detail-item">
                <span>Founded year</span>
                <strong>{selectedClub.foundedYear}</strong>
              </div>

              <div className="ac-detail-item">
                <span>Status</span>
                <strong>{selectedClub.status}</strong>
              </div>

            </div>

            <div className="ac-detail-description">
              <span>Description</span>
              <p>
                {selectedClub.description || 'No description provided.'}
              </p>
            </div>

            <div className="ac-contact-list">
              <div>
                <Mail size={15} />
                {selectedClub.email}
              </div>

              {selectedClub.website && (
                <div>
                  <Globe size={15} />
                  <a
                    href={selectedClub.website}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Visit website
                  </a>
                </div>
              )}

              <div>
                <CalendarDays size={15} />
                Registered on {selectedClub.createdAt}
              </div>
            </div>

            <div className="ac-approval-actions">

              {selectedClub.status !== 'Approved' && (
                <button
                  type="button"
                  className="ac-approve-button"
                  onClick={() => updateStatus(selectedClub, 'Approved')}
                >
                  <CheckCircle2 size={15} />
                  Approve
                </button>
              )}

              {selectedClub.status !== 'Rejected' && (
                <button
                  type="button"
                  className="ac-reject-button"
                  onClick={() => updateStatus(selectedClub, 'Rejected')}
                >
                  <XCircle size={15} />
                  Reject
                </button>
              )}

              {selectedClub.status !== 'Suspended' && (
                <button
                  type="button"
                  className="ac-suspend-button"
                  onClick={() => updateStatus(selectedClub, 'Suspended')}
                >
                  <AlertCircle size={15} />
                  Suspend
                </button>
              )}

            </div>

          </section>
        </div>
      )}

    </main>
  )
}
