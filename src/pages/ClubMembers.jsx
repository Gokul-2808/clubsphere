
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  Download,
  Plus,
  X,
  Pencil,
  Trash2,
  Users,
  CalendarDays,
  CheckCircle2,
  UserRound,
  Filter,
  UserCheck,
  GraduationCap,
  Mail,
  LayoutGrid,
  List,
  Building2,
  Info,
} from 'lucide-react'

const STORAGE_KEY = 'clubsphere-demo-members'

const initialMembers = [
  {
    id: 'MEM001',
    name: 'Aarav Kumar',
    email: 'aarav@example.com',
    department: 'Computer Science',
    year: 'Second Year',
    status: 'Active',
    joined: '12 Aug 2026',
  },
  {
    id: 'MEM002',
    name: 'Priya Sharma',
    email: 'priya@example.com',
    department: 'Information Technology',
    year: 'Second Year',
    status: 'Active',
    joined: '15 Aug 2026',
  },
  {
    id: 'MEM003',
    name: 'Rahul Dev',
    email: 'rahul@example.com',
    department: 'Electronics',
    year: 'Third Year',
    status: 'Active',
    joined: '18 Aug 2026',
  },
  {
    id: 'MEM004',
    name: 'Ananya S',
    email: 'ananya@example.com',
    department: 'Computer Science',
    year: 'First Year',
    status: 'Inactive',
    joined: '21 Aug 2026',
  },
  {
    id: 'MEM005',
    name: 'Karthik R',
    email: 'karthik@example.com',
    department: 'Mechanical Engineering',
    year: 'Second Year',
    status: 'Active',
    joined: '25 Aug 2026',
  },
  {
    id: 'MEM006',
    name: 'Meera Krishnan',
    email: 'meera@example.com',
    department: 'Information Technology',
    year: 'Third Year',
    status: 'Active',
    joined: '02 Sep 2026',
  },
  {
    id: 'MEM007',
    name: 'Arjun Raj',
    email: 'arjun@example.com',
    department: 'Computer Science',
    year: 'Fourth Year',
    status: 'Inactive',
    joined: '05 Sep 2026',
  },
  {
    id: 'MEM008',
    name: 'Nisha V',
    email: 'nisha@example.com',
    department: 'Civil Engineering',
    year: 'First Year',
    status: 'Active',
    joined: '10 Sep 2026',
  },
]

const emptyForm = {
  name: '',
  email: '',
  department: '',
  year: 'First Year',
  status: 'Active',
}

const years = [
  'First Year',
  'Second Year',
  'Third Year',
  'Fourth Year',
]

function loadMembers() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (saved !== null) {
      const parsed = JSON.parse(saved)

      if (Array.isArray(parsed)) {
        return parsed
      }
    }
  } catch (error) {
    console.warn('Could not load saved members:', error)
  }

  return initialMembers
}

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function getFormattedDate() {
  return new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function StatusBadge({ status }) {
  const isActive = status === 'Active'

  return (
    <span className={`cm-status ${isActive ? 'active' : 'inactive'}`}>
      <span className="cm-status-dot" />
      {status}
    </span>
  )
}

function MemberAvatar({ name }) {
  return (
    <div className="cm-avatar">
      {getInitials(name) || 'NA'}
    </div>
  )
}

function StatCard({ icon: Icon, label, value, detail, color }) {
  return (
    <article className="cm-stat-card">
      <div className={`cm-stat-icon ${color}`}>
        <Icon size={20} />
      </div>

      <span className="cm-stat-label">{label}</span>
      <strong className="cm-stat-value">{value}</strong>
      <small className="cm-stat-detail">{detail}</small>
    </article>
  )
}

export default function ClubMembers() {
  const [members, setMembers] = useState(loadMembers)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [departmentFilter, setDepartmentFilter] = useState('All')
  const [yearFilter, setYearFilter] = useState('All')
  const [viewMode, setViewMode] = useState('table')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(emptyForm)

  const [notice, setNotice] = useState('')
  const [noticeType, setNoticeType] = useState('success')
  const [formError, setFormError] = useState('')

  // Persist member records.
  // Important: Do not call setState inside this effect.
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(members)
      )
    } catch (error) {
      console.error('Could not save member records:', error)
    }
  }, [members])

  const departments = useMemo(() => {
    return [
      ...new Set(
        members
          .map(member => member.department)
          .filter(Boolean)
      ),
    ].sort()
  }, [members])

  const activeCount = members.filter(
    member => member.status === 'Active'
  ).length

  const inactiveCount = members.filter(
    member => member.status === 'Inactive'
  ).length

  const filteredMembers = useMemo(() => {
    const query = search.trim().toLowerCase()

    return members.filter(member => {
      const searchableText = [
        member.name,
        member.email,
        member.department,
        member.id,
        member.year,
      ]
        .join(' ')
        .toLowerCase()

      const matchesSearch = searchableText.includes(query)

      const matchesStatus =
        statusFilter === 'All' ||
        member.status === statusFilter

      const matchesDepartment =
        departmentFilter === 'All' ||
        member.department === departmentFilter

      const matchesYear =
        yearFilter === 'All' ||
        member.year === yearFilter

      return (
        matchesSearch &&
        matchesStatus &&
        matchesDepartment &&
        matchesYear
      )
    })
  }, [members, search, statusFilter, departmentFilter, yearFilter])

  const showNotice = (message, type = 'success') => {
    setNotice(message)
    setNoticeType(type)
  }

  const clearFilters = () => {
    setSearch('')
    setStatusFilter('All')
    setDepartmentFilter('All')
    setYearFilter('All')
  }

  const openAddModal = () => {
    setEditingId(null)
    setFormData({ ...emptyForm })
    setFormError('')
    setModalOpen(true)
  }

  const openEditModal = member => {
    setEditingId(member.id)

    setFormData({
      name: member.name || '',
      email: member.email || '',
      department: member.department || '',
      year: member.year || 'First Year',
      status: member.status || 'Active',
    })

    setFormError('')
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditingId(null)
    setFormData({ ...emptyForm })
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

  const handleSubmit = event => {
    event.preventDefault()

    const cleanData = {
      ...formData,
      name: formData.name.trim(),
      email: formData.email.trim().toLowerCase(),
      department: formData.department.trim(),
    }

    if (
      !cleanData.name ||
      !cleanData.email ||
      !cleanData.department
    ) {
      setFormError('Please complete all required fields.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanData.email)) {
      setFormError('Please enter a valid email address.')
      return
    }

    const emailExists = members.some(member =>
      member.email?.toLowerCase() === cleanData.email &&
      member.id !== editingId
    )

    if (emailExists) {
      setFormError(
        'A member with this email address already exists.'
      )
      return
    }

    if (editingId) {
      setMembers(previous =>
        previous.map(member =>
          member.id === editingId
            ? { ...member, ...cleanData }
            : member
        )
      )

      showNotice('Member information updated successfully.')
    } else {
      const newMember = {
        id: `MEM${Date.now()}`,
        ...cleanData,
        joined: getFormattedDate(),
      }

      setMembers(previous => [newMember, ...previous])
      showNotice('New member added successfully.')
    }

    closeModal()
  }

  const deleteMember = member => {
    const confirmed = window.confirm(
      `Are you sure you want to remove ${member.name}?`
    )

    if (!confirmed) return

    setMembers(previous =>
      previous.filter(item => item.id !== member.id)
    )

    showNotice(
      `${member.name} was removed from the directory.`
    )
  }

  const exportCSV = () => {
    const headers = [
      'Member ID',
      'Name',
      'Email',
      'Department',
      'Academic Year',
      'Status',
      'Joined Date',
    ]

    const escapeCSV = value =>
      `"${String(value ?? '').replace(/"/g, '""')}"`

    const rows = filteredMembers.map(member => [
      member.id,
      member.name,
      member.email,
      member.department,
      member.year,
      member.status,
      member.joined,
    ])

    const csvContent = [headers, ...rows]
      .map(row => row.map(escapeCSV).join(','))
      .join('\n')

    const blob = new Blob(
      ['\uFEFF', csvContent],
      { type: 'text/csv;charset=utf-8;' }
    )

    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')

    anchor.href = url
    anchor.download = 'clubsphere-members.csv'

    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()

    URL.revokeObjectURL(url)
  }

  return (
    <div className="club-members-page">

      {/* PAGE HEADER */}

      <header className="cm-page-header">
        <div>
          <div className="cm-eyebrow">
            <Users size={15} />
            CLUB ADMINISTRATION
          </div>

          <h1>Member Directory</h1>

          <p>
            Organize your community and manage your club members.
          </p>
        </div>

        <button
          type="button"
          className="cm-primary-button"
          onClick={openAddModal}
        >
          <Plus size={17} />
          Add Member
        </button>
      </header>

      {/* STATISTICS */}

      <section className="cm-stats-grid">
        <StatCard
          icon={Users}
          label="Total Members"
          value={members.length}
          detail="Registered in the directory"
          color="purple"
        />

        <StatCard
          icon={UserCheck}
          label="Active Members"
          value={activeCount}
          detail="Currently active"
          color="green"
        />

        <StatCard
          icon={UserRound}
          label="Inactive Members"
          value={inactiveCount}
          detail="Not currently active"
          color="orange"
        />

        <StatCard
          icon={GraduationCap}
          label="Departments"
          value={departments.length}
          detail="Represented in this club"
          color="blue"
        />
      </section>

      {/* NOTIFICATION */}

      {notice && (
        <div
          className={`cm-notice ${noticeType}`}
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

      {/* DIRECTORY */}

      <section className="cm-directory-card">

        <div className="cm-directory-header">
          <div>
            <h2>All Club Members</h2>
            <p>
              View, search, update and manage your member directory.
            </p>
          </div>

          <div className="cm-header-actions">

            <div className="cm-view-switch">
              <button
                type="button"
                className={viewMode === 'table' ? 'selected' : ''}
                onClick={() => setViewMode('table')}
                title="Table view"
                aria-label="Table view"
              >
                <List size={17} />
              </button>

              <button
                type="button"
                className={viewMode === 'cards' ? 'selected' : ''}
                onClick={() => setViewMode('cards')}
                title="Card view"
                aria-label="Card view"
              >
                <LayoutGrid size={17} />
              </button>
            </div>

            <button
              type="button"
              className="cm-export-button"
              onClick={exportCSV}
            >
              <Download size={16} />
              Export CSV
            </button>

          </div>
        </div>

        {/* SEARCH */}

        <div className="cm-search-box">
          <Search size={18} />

          <input
            type="search"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Search by member name, email, department or ID..."
            aria-label="Search members"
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

        {/* FILTERS */}

        <div className="cm-filter-row">

          <div className="cm-filter-label">
            <Filter size={15} />
            Filters
          </div>

          <select
            value={departmentFilter}
            onChange={event =>
              setDepartmentFilter(event.target.value)
            }
            aria-label="Filter by department"
          >
            <option value="All">All Departments</option>

            {departments.map(department => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>

          <select
            value={yearFilter}
            onChange={event => setYearFilter(event.target.value)}
            aria-label="Filter by academic year"
          >
            <option value="All">All Years</option>

            {years.map(year => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={event =>
              setStatusFilter(event.target.value)
            }
            aria-label="Filter by status"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          <button
            type="button"
            className="cm-clear-button"
            onClick={clearFilters}
          >
            Clear filters
          </button>

        </div>

        {/* RESULTS SUMMARY */}

        <div className="cm-results-line">
          <span>
            Showing <strong>{filteredMembers.length}</strong> of{' '}
            <strong>{members.length}</strong> members
          </span>

          <span className="cm-results-indicator">
            {filteredMembers.length === members.length
              ? 'All members'
              : 'Filtered results'}
          </span>
        </div>

        {/* TABLE VIEW */}

        {viewMode === 'table' &&
          filteredMembers.length > 0 && (
            <div className="cm-table-wrapper">
              <table className="cm-table">
                <thead>
                  <tr>
                    <th>MEMBER</th>
                    <th>DEPARTMENT</th>
                    <th>ACADEMIC YEAR</th>
                    <th>JOINED DATE</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredMembers.map(member => (
                    <tr key={member.id}>
                      <td>
                        <div className="cm-member-identity">
                          <MemberAvatar name={member.name} />

                          <div>
                            <strong>{member.name}</strong>
                            <span>{member.email}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="cm-department-cell">
                          {member.department}
                        </span>
                      </td>

                      <td>{member.year}</td>

                      <td>
                        <span className="cm-date-cell">
                          <CalendarDays size={14} />
                          {member.joined}
                        </span>
                      </td>

                      <td>
                        <StatusBadge status={member.status} />
                      </td>

                      <td>
                        <div className="cm-action-buttons">
                          <button
                            type="button"
                            className="cm-edit-button"
                            onClick={() => openEditModal(member)}
                            title="Edit member"
                            aria-label={`Edit ${member.name}`}
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            className="cm-delete-button"
                            onClick={() => deleteMember(member)}
                            title="Remove member"
                            aria-label={`Delete ${member.name}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        {/* CARD VIEW */}

        {viewMode === 'cards' &&
          filteredMembers.length > 0 && (
            <div className="cm-member-grid">
              {filteredMembers.map(member => (
                <article
                  className="cm-member-card"
                  key={member.id}
                >
                  <div className="cm-member-card-top">
                    <MemberAvatar name={member.name} />
                    <StatusBadge status={member.status} />
                  </div>

                  <div className="cm-member-card-name">
                    <h3>{member.name}</h3>
                    <span>{member.id}</span>
                  </div>

                  <div className="cm-member-card-info">

                    <div>
                      <Mail size={15} />
                      <span>{member.email}</span>
                    </div>

                    <div>
                      <Building2 size={15} />
                      <span>{member.department}</span>
                    </div>

                    <div>
                      <GraduationCap size={15} />
                      <span>{member.year}</span>
                    </div>

                    <div>
                      <CalendarDays size={15} />
                      <span>Joined {member.joined}</span>
                    </div>

                  </div>

                  <div className="cm-member-card-actions">
                    <button
                      type="button"
                      className="cm-card-edit"
                      onClick={() => openEditModal(member)}
                    >
                      <Pencil size={15} />
                      Edit Member
                    </button>

                    <button
                      type="button"
                      className="cm-card-delete"
                      onClick={() => deleteMember(member)}
                      aria-label={`Delete ${member.name}`}
                      title="Remove member"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                </article>
              ))}
            </div>
          )}

        {/* EMPTY STATE */}

        {filteredMembers.length === 0 && (
          <div className="cm-empty-state">
            <div>
              <Search size={27} />
            </div>

            <h3>No members found</h3>

            <p>
              No members match your current search or filter selection.
            </p>

            <button
              type="button"
              onClick={clearFilters}
            >
              Clear all filters
            </button>
          </div>
        )}

        {/* FOOTER */}

        <div className="cm-directory-footer">
          <span>
            <Users size={15} />
            {filteredMembers.length} members displayed
          </span>

          <span>ClubSphere Member Directory</span>
        </div>

      </section>

      {/* STORAGE NOTE */}

      <div className="cm-demo-note">
        <Mail size={15} />
        Member records are currently stored in this browser.
        Shared multi-user storage requires backend integration.
      </div>

      {/* ADD / EDIT MODAL */}

      {modalOpen && (
        <div
          className="cm-modal-overlay"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              closeModal()
            }
          }}
        >
          <form
            className="cm-modal"
            onSubmit={handleSubmit}
          >

            <div className="cm-modal-header">
              <div>
                <span>CLUB MEMBER MANAGEMENT</span>

                <h2>
                  {editingId ? 'Edit Member' : 'Add New Member'}
                </h2>

                <p>
                  {editingId
                    ? 'Update this member’s directory information.'
                    : 'Add a student to your club member directory.'}
                </p>
              </div>

              <button
                type="button"
                className="cm-modal-close"
                onClick={closeModal}
                aria-label="Close modal"
              >
                <X size={19} />
              </button>
            </div>

            <div className="cm-modal-body">

              <div className="cm-modal-field">
                <label htmlFor="memberName">
                  Full Name *
                </label>

                <input
                  id="memberName"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter student name"
                  required
                  maxLength={80}
                />
              </div>

              <div className="cm-modal-field">
                <label htmlFor="memberEmail">
                  Email Address *
                </label>

                <input
                  id="memberEmail"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="student@example.com"
                  required
                />
              </div>

              <div className="cm-modal-field">
                <label htmlFor="memberDepartment">
                  Department *
                </label>

                <input
                  id="memberDepartment"
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                  placeholder="Example: Computer Science"
                  required
                  maxLength={100}
                />
              </div>

              <div className="cm-modal-form-grid">

                <div className="cm-modal-field">
                  <label htmlFor="memberYear">
                    Academic Year
                  </label>

                  <select
                    id="memberYear"
                    name="year"
                    value={formData.year}
                    onChange={handleInputChange}
                  >
                    {years.map(year => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="cm-modal-field">
                  <label htmlFor="memberStatus">
                    Member Status
                  </label>

                  <select
                    id="memberStatus"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

              </div>

              {formError && (
                <div className="cm-form-error" role="alert">
                  <Info size={16} />
                  {formError}
                </div>
              )}

            </div>

            <div className="cm-modal-actions">
              <button
                type="button"
                className="cm-cancel-button"
                onClick={closeModal}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="cm-primary-button"
              >
                {editingId ? (
                  <>
                    <CheckCircle2 size={16} />
                    Save Changes
                  </>
                ) : (
                  <>
                    <Plus size={16} />
                    Add Member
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
