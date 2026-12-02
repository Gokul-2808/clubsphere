
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  Users,
  UserPlus,
  ShieldCheck,
  UserCheck,
  UserX,
  Download,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  Mail,
  Building2,
  GraduationCap,
  Filter,
} from 'lucide-react'

const STORAGE_KEY = 'clubsphere-demo-admin-users'

const initialUsers = [
  {
    id: 'USR001',
    name: 'Gokul K',
    email: 'gokul@example.com',
    department: 'Computer Science and Engineering',
    role: 'Student',
    status: 'Active',
    joinedAt: '2026-11-30',
  },
  {
    id: 'USR002',
    name: 'Aarav Kumar',
    email: 'aarav@example.com',
    department: 'Information Technology',
    role: 'Student',
    status: 'Active',
    joinedAt: '2026-11-28',
  },
  {
    id: 'USR003',
    name: 'Priya Sharma',
    email: 'priya@example.com',
    department: 'Electronics and Communication Engineering',
    role: 'Club Admin',
    status: 'Active',
    joinedAt: '2026-11-25',
  },
  {
    id: 'USR004',
    name: 'Rahul Raj',
    email: 'rahul@example.com',
    department: 'Mechanical Engineering',
    role: 'Student',
    status: 'Inactive',
    joinedAt: '2026-11-20',
  },
  {
    id: 'USR005',
    name: 'Ananya S',
    email: 'ananya@example.com',
    department: 'Computer Science and Engineering',
    role: 'Super Admin',
    status: 'Active',
    joinedAt: '2026-11-15',
  },
]

const emptyForm = {
  name: '',
  email: '',
  department: '',
  role: 'Student',
  status: 'Active',
}

function loadUsers() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (saved === null) return initialUsers

    const parsed = JSON.parse(saved)

    return Array.isArray(parsed) ? parsed : initialUsers
  } catch (error) {
    console.error('Unable to load admin users:', error)
    return initialUsers
  }
}

function exportCSV(users) {
  const headers = [
    'User ID',
    'Name',
    'Email',
    'Department',
    'Role',
    'Status',
    'Joined Date',
  ]

  const rows = users.map(user => [
    user.id,
    user.name,
    user.email,
    user.department,
    user.role,
    user.status,
    user.joinedAt,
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
  link.download = 'clubsphere-user-management.csv'
  link.click()

  URL.revokeObjectURL(url)
}

function createUserId() {
  return `USR${Date.now().toString().slice(-8)}`
}

export default function AdminUsers() {
  const [users, setUsers] = useState(loadUsers)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(users))
    } catch (error) {
      console.error('Unable to save admin users:', error)
    }
  }, [users])

  const stats = useMemo(() => ({
    total: users.length,
    active: users.filter(user => user.status === 'Active').length,
    inactive: users.filter(user => user.status === 'Inactive').length,
    admins: users.filter(user =>
      user.role === 'Club Admin' || user.role === 'Super Admin'
    ).length,
  }), [users])

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase()

    return users.filter(user => {
      const matchesSearch = [
        user.id,
        user.name,
        user.email,
        user.department,
      ].some(value => String(value || '').toLowerCase().includes(query))

      const matchesRole =
        roleFilter === 'All' || user.role === roleFilter

      const matchesStatus =
        statusFilter === 'All' || user.status === statusFilter

      return matchesSearch && matchesRole && matchesStatus
    })
  }, [users, search, roleFilter, statusFilter])

  function openAddModal() {
    setEditingId(null)
    setForm(emptyForm)
    setFormError('')
    setShowModal(true)
  }

  function openEditModal(user) {
    setEditingId(user.id)
    setForm({
      name: user.name,
      email: user.email,
      department: user.department,
      role: user.role,
      status: user.status,
    })
    setFormError('')
    setShowModal(true)
  }

  function closeModal() {
    setShowModal(false)
    setEditingId(null)
    setForm(emptyForm)
    setFormError('')
  }

  function handleFormChange(event) {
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

    if (name.length < 2) {
      setFormError('Enter a valid name.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError('Enter a valid email address.')
      return
    }

    if (!form.department) {
      setFormError('Select a department.')
      return
    }

    const duplicate = users.some(user =>
      user.email.toLowerCase() === email &&
      user.id !== editingId
    )

    if (duplicate) {
      setFormError('A user with this email already exists.')
      return
    }

    if (editingId) {
      setUsers(previous =>
        previous.map(user =>
          user.id === editingId
            ? { ...user, ...form, name, email }
            : user
        )
      )
      setNotice('User details updated successfully.')
    } else {
      const newUser = {
        id: createUserId(),
        ...form,
        name,
        email,
        joinedAt: new Date().toISOString().slice(0, 10),
      }

      setUsers(previous => [newUser, ...previous])
      setNotice('New user added successfully.')
    }

    closeModal()
  }

  function toggleStatus(user) {
    const nextStatus =
      user.status === 'Active' ? 'Inactive' : 'Active'

    setUsers(previous =>
      previous.map(item =>
        item.id === user.id
          ? { ...item, status: nextStatus }
          : item
      )
    )

    setNotice(
      `${user.name}'s account is now ${nextStatus.toLowerCase()}.`
    )
  }

  function deleteUser(user) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${user.name}?`
    )

    if (!confirmed) return

    setUsers(previous =>
      previous.filter(item => item.id !== user.id)
    )

    setNotice('User deleted successfully.')
  }

  function clearFilters() {
    setSearch('')
    setRoleFilter('All')
    setStatusFilter('All')
  }

  return (
    <main className="admin-users-page">

      <section className="au-heading">
        <div>
          <span className="au-eyebrow">
            <ShieldCheck size={14} />
            PLATFORM ADMINISTRATION
          </span>

          <h1>User Management</h1>

          <p>
            Manage student accounts, club administrators and
            platform access from one place.
          </p>
        </div>

        <button
          type="button"
          className="au-primary-button"
          onClick={openAddModal}
        >
          <UserPlus size={17} />
          Add User
        </button>
      </section>

      {notice && (
        <div className="au-notice" role="status">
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

      <section className="au-stats">

        <article className="au-stat-card">
          <div className="au-stat-icon au-purple">
            <Users size={21} />
          </div>
          <div>
            <span>Total Users</span>
            <strong>{stats.total}</strong>
            <small>Registered accounts</small>
          </div>
        </article>

        <article className="au-stat-card">
          <div className="au-stat-icon au-green">
            <UserCheck size={21} />
          </div>
          <div>
            <span>Active Users</span>
            <strong>{stats.active}</strong>
            <small>Currently active accounts</small>
          </div>
        </article>

        <article className="au-stat-card">
          <div className="au-stat-icon au-orange">
            <UserX size={21} />
          </div>
          <div>
            <span>Inactive Users</span>
            <strong>{stats.inactive}</strong>
            <small>Deactivated accounts</small>
          </div>
        </article>

        <article className="au-stat-card">
          <div className="au-stat-icon au-blue">
            <ShieldCheck size={21} />
          </div>
          <div>
            <span>Administrators</span>
            <strong>{stats.admins}</strong>
            <small>Club and platform admins</small>
          </div>
        </article>

      </section>

      <section className="au-directory">

        <div className="au-directory-heading">
          <div>
            <h2>All platform users</h2>
            <p>Search, filter and manage registered accounts.</p>
          </div>

          <button
            type="button"
            className="au-export-button"
            onClick={() => exportCSV(filteredUsers)}
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>

        <div className="au-toolbar">

          <label className="au-search">
            <Search size={18} />

            <input
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search by name, email, department or ID..."
              aria-label="Search users"
            />
          </label>

          <label className="au-select-wrap">
            <Filter size={15} />
            <select
              value={roleFilter}
              onChange={event => setRoleFilter(event.target.value)}
              aria-label="Filter by role"
            >
              <option value="All">All roles</option>
              <option value="Student">Student</option>
              <option value="Club Admin">Club Admin</option>
              <option value="Super Admin">Super Admin</option>
            </select>
          </label>

          <label className="au-select-wrap">
            <select
              value={statusFilter}
              onChange={event => setStatusFilter(event.target.value)}
              aria-label="Filter by status"
            >
              <option value="All">All statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </label>

          <button
            type="button"
            className="au-clear-button"
            onClick={clearFilters}
          >
            Clear
          </button>

        </div>

        <div className="au-table-wrap">
          <table className="au-table">

            <thead>
              <tr>
                <th>User</th>
                <th>Department</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map(user => (
                <tr key={user.id}>

                  <td>
                    <div className="au-user-cell">
                      <div className="au-avatar">
                        {user.name
                          .split(' ')
                          .map(part => part[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>

                      <div className="au-user-info">
                        <strong>{user.name}</strong>
                        <span>
                          <Mail size={12} />
                          {user.email}
                        </span>
                        <small>{user.id}</small>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span className="au-department">
                      <Building2 size={14} />
                      {user.department}
                    </span>
                  </td>

                  <td>
                    <span className={`au-role au-role-${user.role.toLowerCase().replace(/\s+/g, '-')}`}>
                      {user.role === 'Student' && <GraduationCap size={13} />}
                      {user.role !== 'Student' && <ShieldCheck size={13} />}
                      {user.role}
                    </span>
                  </td>

                  <td className="au-date">
                    {user.joinedAt
                      ? new Date(`${user.joinedAt}T00:00:00`).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })
                      : '—'}
                  </td>

                  <td>
                    <span className={`au-status au-status-${user.status.toLowerCase()}`}>
                      <i />
                      {user.status}
                    </span>
                  </td>

                  <td>
                    <div className="au-actions">

                      <button
                        type="button"
                        className="au-action-edit"
                        onClick={() => openEditModal(user)}
                        title="Edit user"
                        aria-label={`Edit ${user.name}`}
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        type="button"
                        className="au-action-toggle"
                        onClick={() => toggleStatus(user)}
                        title={user.status === 'Active' ? 'Deactivate user' : 'Activate user'}
                        aria-label={`${user.status === 'Active' ? 'Deactivate' : 'Activate'} ${user.name}`}
                      >
                        {user.status === 'Active'
                          ? <UserX size={15} />
                          : <UserCheck size={15} />}
                      </button>

                      <button
                        type="button"
                        className="au-action-delete"
                        onClick={() => deleteUser(user)}
                        title="Delete user"
                        aria-label={`Delete ${user.name}`}
                      >
                        <Trash2 size={15} />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="6">
                    <div className="au-empty">
                      <Users size={28} />
                      <strong>No users found</strong>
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

        <div className="au-table-footer">
          Showing {filteredUsers.length} of {users.length} users
        </div>

      </section>

      <div className="au-demo-note">
        <AlertCircle size={16} />
        <span>
          These are demonstration user records stored in this browser.
          Connect a backend before using this module for real account
          management or access control.
        </span>
      </div>

      {showModal && (
        <div
          className="au-modal-backdrop"
          onMouseDown={event => {
            if (event.target === event.currentTarget) closeModal()
          }}
        >
          <form className="au-modal" onSubmit={handleSubmit}>

            <div className="au-modal-heading">
              <div>
                <span className="au-eyebrow">USER DIRECTORY</span>
                <h2>{editingId ? 'Edit user' : 'Add new user'}</h2>
                <p>
                  {editingId
                    ? 'Update the account information.'
                    : 'Enter the details to add a platform user.'}
                </p>
              </div>

              <button
                type="button"
                className="au-close-button"
                onClick={closeModal}
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            {formError && (
              <div className="au-form-error">
                <AlertCircle size={16} />
                {formError}
              </div>
            )}

            <label className="au-form-field">
              <span>Full name</span>
              <input
                name="name"
                value={form.name}
                onChange={handleFormChange}
                placeholder="Enter full name"
                maxLength={100}
                required
              />
            </label>

            <label className="au-form-field">
              <span>Email address</span>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleFormChange}
                placeholder="name@example.com"
                maxLength={150}
                required
              />
            </label>

            <label className="au-form-field">
              <span>Department</span>
              <select
                name="department"
                value={form.department}
                onChange={handleFormChange}
                required
              >
                <option value="">Select department</option>
                <option value="Computer Science and Engineering">Computer Science and Engineering</option>
                <option value="Information Technology">Information Technology</option>
                <option value="Artificial Intelligence and Data Science">Artificial Intelligence and Data Science</option>
                <option value="Electronics and Communication Engineering">Electronics and Communication Engineering</option>
                <option value="Electrical and Electronics Engineering">Electrical and Electronics Engineering</option>
                <option value="Mechanical Engineering">Mechanical Engineering</option>
                <option value="Civil Engineering">Civil Engineering</option>
                <option value="Other">Other</option>
              </select>
            </label>

            <div className="au-form-row">

              <label className="au-form-field">
                <span>Role</span>
                <select
                  name="role"
                  value={form.role}
                  onChange={handleFormChange}
                >
                  <option value="Student">Student</option>
                  <option value="Club Admin">Club Admin</option>
                  <option value="Super Admin">Super Admin</option>
                </select>
              </label>

              <label className="au-form-field">
                <span>Account status</span>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleFormChange}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </label>

            </div>

            <div className="au-modal-actions">
              <button
                type="button"
                className="au-cancel-button"
                onClick={closeModal}
              >
                Cancel
              </button>

              <button type="submit" className="au-primary-button">
                <CheckCircle2 size={16} />
                {editingId ? 'Save changes' : 'Add user'}
              </button>
            </div>

          </form>
        </div>
      )}

    </main>
  )
}
