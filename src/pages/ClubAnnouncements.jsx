
import { useEffect, useMemo, useState } from 'react'

import {
  Megaphone,
  Plus,
  Search,
  Filter,
  Pin,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  Clock,
  Users,
  Bell,
  Send,
  Archive,
  CheckCircle2,
  AlertCircle,
  Download,
  Eye,
  RotateCcw,
  FileText,
} from 'lucide-react'

// ==========================================
// LOCAL STORAGE CONFIGURATION
// ==========================================

const ANNOUNCEMENT_KEY = 'clubsphere-demo-announcements'

// ==========================================
// DATE HELPERS
// ==========================================

function getLocalDate() {
  const date = new Date()

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function addDays(days) {
  const date = new Date()

  date.setDate(date.getDate() + days)

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function formatDate(value) {
  if (!value) return 'Not specified'

  const date = new Date(`${value}T00:00:00`)

  if (Number.isNaN(date.getTime())) {
    return 'Not specified'
  }

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

// ==========================================
// INITIAL ANNOUNCEMENTS
// ==========================================

const initialAnnouncements = [
  {
    id: 'ANN-1001',
    title: 'Welcome to the New ClubSphere Semester',
    content:
      'Welcome to another exciting semester! Explore campus clubs, connect with student communities and participate in upcoming activities. Stay connected with your favourite clubs for the latest updates.',
    type: 'General',
    audience: 'All Students',
    publishDate: getLocalDate(),
    expiryDate: addDays(30),
    status: 'Published',
    pinned: true,
    author: 'Club Administrator',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'ANN-1002',
    title: 'Upcoming Technical Club Recruitment',
    content:
      'Technical Club recruitment is opening soon. Students interested in development, artificial intelligence, cybersecurity and technology projects should prepare their applications.',
    type: 'Recruitment',
    audience: 'All Students',
    publishDate: getLocalDate(),
    expiryDate: addDays(15),
    status: 'Published',
    pinned: false,
    author: 'Technical Club',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'ANN-1003',
    title: 'Volunteer Meeting',
    content:
      'A meeting for club volunteers will be conducted to discuss event coordination, responsibilities and upcoming activities. Please check your club schedule for further details.',
    type: 'Event',
    audience: 'Club Members',
    publishDate: getLocalDate(),
    expiryDate: addDays(10),
    status: 'Draft',
    pinned: false,
    author: 'Club Administrator',
    createdAt: new Date().toISOString(),
  },
]

// ==========================================
// FORM DEFAULT VALUES
// ==========================================

const emptyAnnouncement = {
  title: '',
  content: '',
  type: 'General',
  audience: 'All Students',
  publishDate: getLocalDate(),
  expiryDate: addDays(14),
  status: 'Draft',
  pinned: false,
  author: 'Club Administrator',
}

// ==========================================
// DROPDOWN OPTIONS
// ==========================================

const announcementTypes = [
  'General',
  'Event',
  'Recruitment',
  'Achievement',
  'Urgent',
]

const audienceOptions = [
  'All Students',
  'Club Members',
  'Event Registrants',
]

const statusOptions = [
  'Draft',
  'Published',
  'Archived',
]

// ==========================================
// LOAD ANNOUNCEMENTS
// ==========================================

function loadAnnouncements() {
  try {
    const saved = localStorage.getItem(ANNOUNCEMENT_KEY)

    if (saved !== null) {
      const parsed = JSON.parse(saved)

      if (Array.isArray(parsed)) {
        return parsed
      }
    }
  } catch (error) {
    console.error('Unable to load announcements:', error)
  }

  return initialAnnouncements
}

// ==========================================
// GENERATE UNIQUE ANNOUNCEMENT ID
// ==========================================

function generateAnnouncementId() {
  const randomPart =
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8).toUpperCase()
      : Math.random().toString(36).slice(2, 10).toUpperCase()

  return `ANN-${randomPart}`
}

// ==========================================
// GET ANNOUNCEMENT DISPLAY STATUS
// ==========================================

function getDisplayStatus(announcement) {
  const today = getLocalDate()

  if (announcement.status === 'Archived') {
    return 'Archived'
  }

  if (announcement.status === 'Draft') {
    return 'Draft'
  }

  if (
    announcement.expiryDate &&
    announcement.expiryDate < today
  ) {
    return 'Expired'
  }

  if (announcement.publishDate > today) {
    return 'Scheduled'
  }

  return 'Published'
}

// ==========================================
// CSV EXPORT
// ==========================================

function exportAnnouncements(announcements) {
  const headers = [
    'Announcement ID',
    'Title',
    'Content',
    'Type',
    'Audience',
    'Publish Date',
    'Expiry Date',
    'Status',
    'Pinned',
    'Author',
  ]

  const rows = announcements.map(item => [
    item.id,
    item.title,
    item.content,
    item.type,
    item.audience,
    item.publishDate,
    item.expiryDate,
    getDisplayStatus(item),
    item.pinned ? 'Yes' : 'No',
    item.author,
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
  link.download = 'clubsphere-announcements.csv'

  document.body.appendChild(link)
  link.click()
  link.remove()

  URL.revokeObjectURL(url)
}

// ==========================================
// ANNOUNCEMENT STATUS BADGE
// ==========================================

function AnnouncementStatus({ status }) {
  const className = status
    .toLowerCase()
    .replaceAll(' ', '-')

  return (
    <span className={`club-announcement-status ${className}`}>
      {status}
    </span>
  )
}

// ==========================================
// MAIN CLUB ANNOUNCEMENTS COMPONENT
// ==========================================

export default function ClubAnnouncements() {

  // ========================================
  // STATE MANAGEMENT
  // ========================================

  const [announcements, setAnnouncements] =
    useState(loadAnnouncements)

  const [search, setSearch] = useState('')

  const [statusFilter, setStatusFilter] =
    useState('All')

  const [typeFilter, setTypeFilter] =
    useState('All')

  const [audienceFilter, setAudienceFilter] =
    useState('All')

  const [showFilters, setShowFilters] =
    useState(false)

  const [showModal, setShowModal] =
    useState(false)

  const [editingId, setEditingId] =
    useState(null)

  const [formData, setFormData] =
    useState(emptyAnnouncement)

  const [formError, setFormError] =
    useState('')

  const [notice, setNotice] =
    useState('')

  const [selectedAnnouncement, setSelectedAnnouncement] =
    useState(null)

  // ========================================
  // SAVE ANNOUNCEMENTS
  // ========================================

  useEffect(() => {
    try {
      localStorage.setItem(
        ANNOUNCEMENT_KEY,
        JSON.stringify(announcements)
      )
    } catch (error) {
      console.error('Unable to save announcements:', error)
    }
  }, [announcements])

  // ========================================
  // DASHBOARD STATISTICS
  // ========================================

  const totalAnnouncements = announcements.length

  const publishedCount = announcements.filter(
    item => getDisplayStatus(item) === 'Published'
  ).length

  const draftCount = announcements.filter(
    item => getDisplayStatus(item) === 'Draft'
  ).length

  const pinnedCount = announcements.filter(
    item =>
      item.pinned &&
      getDisplayStatus(item) !== 'Archived'
  ).length

  // ========================================
  // SEARCH AND FILTER
  // ========================================

  const filteredAnnouncements = useMemo(() => {
    const query = search.toLowerCase().trim()

    return announcements
      .filter(item => {
        const searchableText = [
          item.title,
          item.content,
          item.type,
          item.audience,
          item.author,
          item.id,
        ]
          .join(' ')
          .toLowerCase()

        const matchesSearch =
          searchableText.includes(query)

        const displayStatus =
          getDisplayStatus(item)

        const matchesStatus =
          statusFilter === 'All' ||
          displayStatus === statusFilter

        const matchesType =
          typeFilter === 'All' ||
          item.type === typeFilter

        const matchesAudience =
          audienceFilter === 'All' ||
          item.audience === audienceFilter

        return (
          matchesSearch &&
          matchesStatus &&
          matchesType &&
          matchesAudience
        )
      })
      .sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) {
          return Number(Boolean(b.pinned)) -
            Number(Boolean(a.pinned))
        }

        return new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      })
  }, [
    announcements,
    search,
    statusFilter,
    typeFilter,
    audienceFilter,
  ])

  // ========================================
  // SHOW NOTIFICATION
  // ========================================

  const showMessage = message => {
    setNotice(message)
  }

  // ========================================
  // OPEN CREATE MODAL
  // ========================================

  const openCreateModal = () => {
    setEditingId(null)

    setFormData({
      ...emptyAnnouncement,
      publishDate: getLocalDate(),
      expiryDate: addDays(14),
    })

    setFormError('')
    setShowModal(true)
  }

  // ========================================
  // OPEN EDIT MODAL
  // ========================================

  const openEditModal = announcement => {
    setEditingId(announcement.id)

    setFormData({
      ...emptyAnnouncement,
      ...announcement,
    })

    setFormError('')
    setShowModal(true)
  }

  // ========================================
  // CLOSE MODAL
  // ========================================

  const closeModal = () => {
    setShowModal(false)
    setEditingId(null)
    setFormData(emptyAnnouncement)
    setFormError('')
  }

  // ========================================
  // HANDLE FORM INPUT
  // ========================================

  const handleInputChange = event => {
    const { name, value, type, checked } = event.target

    setFormData(previous => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  // ========================================
  // VALIDATE FORM
  // ========================================

  const validateForm = () => {
    if (!formData.title.trim()) {
      return 'Please enter an announcement title.'
    }

    if (!formData.content.trim()) {
      return 'Please enter announcement content.'
    }

    if (formData.title.trim().length < 5) {
      return 'Announcement title must contain at least 5 characters.'
    }

    if (formData.content.trim().length < 15) {
      return 'Announcement content must contain at least 15 characters.'
    }

    if (!formData.publishDate) {
      return 'Please select a publication date.'
    }

    if (!formData.expiryDate) {
      return 'Please select an expiry date.'
    }

    if (formData.expiryDate < formData.publishDate) {
      return 'Expiry date cannot be earlier than the publication date.'
    }

    if (
      formData.status === 'Published' &&
      formData.expiryDate < getLocalDate()
    ) {
      return 'An expired announcement cannot be published.'
    }

    return ''
  }

  // ========================================
  // CREATE OR UPDATE ANNOUNCEMENT
  // ========================================

  const handleSaveAnnouncement = event => {
    event.preventDefault()

    const error = validateForm()

    if (error) {
      setFormError(error)
      return
    }

    const cleanedData = {
      ...formData,
      title: formData.title.trim(),
      content: formData.content.trim(),
      author: formData.author.trim() ||
        'Club Administrator',
    }

    if (editingId) {

      // UPDATE EXISTING ANNOUNCEMENT

      setAnnouncements(previous =>
        previous.map(item =>
          item.id === editingId
            ? {
                ...item,
                ...cleanedData,
                updatedAt: new Date().toISOString(),
              }
            : item
        )
      )

      showMessage('Announcement updated successfully.')

    } else {

      // CREATE NEW ANNOUNCEMENT

      const newAnnouncement = {
        ...cleanedData,
        id: generateAnnouncementId(),
        createdAt: new Date().toISOString(),
      }

      setAnnouncements(previous => [
        newAnnouncement,
        ...previous,
      ])

      showMessage('Announcement created successfully.')
    }

    closeModal()
  }

  // ========================================
  // CHANGE ANNOUNCEMENT STATUS
  // ========================================

  const handleStatusChange = (announcement, newStatus) => {
    if (
      newStatus === 'Published' &&
      announcement.expiryDate &&
      announcement.expiryDate < getLocalDate()
    ) {
      showMessage(
        'An expired announcement cannot be published.'
      )
      return
    }

    setAnnouncements(previous =>
      previous.map(item =>
        item.id === announcement.id
          ? {
              ...item,
              status: newStatus,
              updatedAt: new Date().toISOString(),
            }
          : item
      )
    )

    showMessage(
      `Announcement moved to ${newStatus}.`
    )
  }

  // ========================================
  // PIN OR UNPIN ANNOUNCEMENT
  // ========================================

  const togglePin = announcement => {
    setAnnouncements(previous =>
      previous.map(item =>
        item.id === announcement.id
          ? {
              ...item,
              pinned: !item.pinned,
              updatedAt: new Date().toISOString(),
            }
          : item
      )
    )

    showMessage(
      announcement.pinned
        ? 'Announcement unpinned.'
        : 'Announcement pinned.'
    )
  }

  // ========================================
  // DELETE ANNOUNCEMENT
  // ========================================

  const handleDelete = announcement => {
    const confirmed = window.confirm(
      `Delete "${announcement.title}" permanently?`
    )

    if (!confirmed) return

    setAnnouncements(previous =>
      previous.filter(
        item => item.id !== announcement.id
      )
    )

    if (
      selectedAnnouncement?.id === announcement.id
    ) {
      setSelectedAnnouncement(null)
    }

    showMessage('Announcement deleted successfully.')
  }

  // ========================================
  // ARCHIVE ANNOUNCEMENT
  // ========================================

  const handleArchive = announcement => {
    handleStatusChange(announcement, 'Archived')
  }

  // ========================================
  // CLEAR FILTERS
  // ========================================

  const clearFilters = () => {
    setSearch('')
    setStatusFilter('All')
    setTypeFilter('All')
    setAudienceFilter('All')
  }

  // ========================================
  // EXPORT ANNOUNCEMENTS
  // ========================================

  const handleExport = () => {
    if (filteredAnnouncements.length === 0) {
      showMessage(
        'No announcements available to export.'
      )
      return
    }

    exportAnnouncements(filteredAnnouncements)

    showMessage(
      'Announcement report exported successfully.'
    )
  }

  // ========================================
  // MAIN USER INTERFACE
  // ========================================

  return (
    <div className="club-announcements-page">

      {/* PAGE HEADER */}

      <div className="club-announcements-header">

        <div>

          <span className="overview-eyebrow">
            CLUB COMMUNICATION
          </span>

          <h1>Announcements</h1>

          <p>
            Create announcements and keep your campus community informed.
          </p>

        </div>

        <div className="club-announcements-header-actions">

          <button
            type="button"
            className="club-announcements-export"
            onClick={handleExport}
          >
            <Download size={17} />
            Export
          </button>

          <button
            type="button"
            className="club-announcements-create"
            onClick={openCreateModal}
          >
            <Plus size={18} />
            Create Announcement
          </button>

        </div>

      </div>

      {/* NOTIFICATION */}

      {notice && (

        <div
          className="club-announcements-notice"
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

      {/* STATISTICS */}

      <div className="club-announcements-stats">

        <div className="club-announcement-stat-card">

          <div className="club-announcement-stat-icon blue">
            <Megaphone size={21} />
          </div>

          <div>
            <span>Total Announcements</span>
            <strong>{totalAnnouncements}</strong>
            <small>All records</small>
          </div>

        </div>

        <div className="club-announcement-stat-card">

          <div className="club-announcement-stat-icon green">
            <Send size={21} />
          </div>

          <div>
            <span>Published</span>
            <strong>{publishedCount}</strong>
            <small>Currently active</small>
          </div>

        </div>

        <div className="club-announcement-stat-card">

          <div className="club-announcement-stat-icon orange">
            <FileText size={21} />
          </div>

          <div>
            <span>Drafts</span>
            <strong>{draftCount}</strong>
            <small>Not published</small>
          </div>

        </div>

        <div className="club-announcement-stat-card">

          <div className="club-announcement-stat-icon purple">
            <Pin size={21} />
          </div>

          <div>
            <span>Pinned</span>
            <strong>{pinnedCount}</strong>
            <small>Important announcements</small>
          </div>

        </div>

      </div>

      {/* ANNOUNCEMENT LIST SECTION */}

      <section className="club-announcements-section">

        <div className="club-announcements-section-heading">

          <div>
            <h2>All Announcements</h2>

            <p>
              Manage, publish and organise your club communications.
            </p>
          </div>

          <span className="club-announcement-record-count">
            {filteredAnnouncements.length} records
          </span>

        </div>

        {/* SEARCH TOOLBAR */}

        <div className="club-announcements-toolbar">

          <div className="club-announcements-search">

            <Search size={18} />

            <input
              type="search"
              placeholder="Search announcements, author or content..."
              value={search}
              onChange={event =>
                setSearch(event.target.value)
              }
              aria-label="Search announcements"
            />

          </div>

          <button
            type="button"
            className="club-announcements-filter-button"
            onClick={() =>
              setShowFilters(previous => !previous)
            }
          >
            <Filter size={17} />
            Filters
          </button>

        </div>

        {/* FILTER PANEL */}

        {showFilters && (

          <div className="club-announcements-filter-panel">

            <label>
              Status

              <select
                value={statusFilter}
                onChange={event =>
                  setStatusFilter(event.target.value)
                }
              >
                <option value="All">All statuses</option>
                <option value="Published">Published</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Draft">Draft</option>
                <option value="Archived">Archived</option>
                <option value="Expired">Expired</option>
              </select>

            </label>

            <label>
              Type

              <select
                value={typeFilter}
                onChange={event =>
                  setTypeFilter(event.target.value)
                }
              >
                <option value="All">All types</option>

                {announcementTypes.map(type => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}

              </select>

            </label>

            <label>
              Audience

              <select
                value={audienceFilter}
                onChange={event =>
                  setAudienceFilter(event.target.value)
                }
              >
                <option value="All">All audiences</option>

                {audienceOptions.map(audience => (
                  <option key={audience} value={audience}>
                    {audience}
                  </option>
                ))}

              </select>

            </label>

            <button
              type="button"
              onClick={clearFilters}
            >
              <RotateCcw size={14} />
              Reset Filters
            </button>

          </div>
        )}

        {/* ANNOUNCEMENT GRID */}

        <div className="club-announcements-grid">

          {filteredAnnouncements.map(announcement => {

            const displayStatus =
              getDisplayStatus(announcement)

            return (

              <article
                className="club-announcement-card"
                key={announcement.id}
              >

                {/* CARD HEADER */}

                <div className="club-announcement-card-top">

                  <span
                    className={`club-announcement-type ${announcement.type.toLowerCase()}`}
                  >
                    {announcement.type}
                  </span>

                  <AnnouncementStatus status={displayStatus} />

                </div>

                {/* TITLE */}

                <div className="club-announcement-title-row">

                  <h3>{announcement.title}</h3>

                  {announcement.pinned && (
                    <Pin
                      size={16}
                      className="club-announcement-pin-icon"
                    />
                  )}

                </div>

                {/* CONTENT */}

                <p className="club-announcement-content">
                  {announcement.content}
                </p>

                {/* ANNOUNCEMENT INFORMATION */}

                <div className="club-announcement-meta">

                  <span>
                    <Users size={14} />
                    {announcement.audience}
                  </span>

                  <span>
                    <CalendarDays size={14} />
                    {formatDate(announcement.publishDate)}
                  </span>

                  <span>
                    <Clock size={14} />
                    Expires: {formatDate(announcement.expiryDate)}
                  </span>

                </div>

                {/* AUTHOR */}

                <div className="club-announcement-author">

                  <div className="club-announcement-author-avatar">
                    {(announcement.author || 'C')
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div>
                    <span>Created by</span>

                    <strong>
                      {announcement.author || 'Club Administrator'}
                    </strong>
                  </div>

                </div>

                {/* ACTIONS */}

                <div className="club-announcement-actions">

                  <button
                    type="button"
                    className="club-announcement-view"
                    onClick={() =>
                      setSelectedAnnouncement(announcement)
                    }
                  >
                    <Eye size={15} />
                    Preview
                  </button>

                  <button
                    type="button"
                    className="club-announcement-edit"
                    onClick={() => openEditModal(announcement)}
                    aria-label="Edit announcement"
                  >
                    <Pencil size={15} />
                  </button>

                  <button
                    type="button"
                    className="club-announcement-pin"
                    onClick={() => togglePin(announcement)}
                    aria-label={
                      announcement.pinned
                        ? 'Unpin announcement'
                        : 'Pin announcement'
                    }
                  >
                    <Pin size={15} />
                  </button>

                  <button
                    type="button"
                    className="club-announcement-delete"
                    onClick={() => handleDelete(announcement)}
                    aria-label="Delete announcement"
                  >
                    <Trash2 size={15} />
                  </button>

                </div>

                {/* STATUS CONTROL */}

                <div className="club-announcement-status-control">

                  <label
                    htmlFor={`announcement-status-${announcement.id}`}
                  >
                    Update status
                  </label>

                  <select
                    id={`announcement-status-${announcement.id}`}
                    value={announcement.status}
                    onChange={event =>
                      handleStatusChange(
                        announcement,
                        event.target.value
                      )
                    }
                  >

                    {statusOptions.map(status => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}

                  </select>

                  {announcement.status !== 'Archived' && (
                    <button
                      type="button"
                      onClick={() => handleArchive(announcement)}
                      aria-label="Archive announcement"
                    >
                      <Archive size={15} />
                      Archive
                    </button>
                  )}

                </div>

              </article>

            )
          })}

        </div>

        {/* EMPTY STATE */}

        {filteredAnnouncements.length === 0 && (

          <div className="club-announcements-empty">

            <Megaphone size={38} />

            <h3>No announcements found</h3>

            <p>
              Create a new announcement or change your search filters.
            </p>

            <button
              type="button"
              onClick={clearFilters}
            >
              Clear Filters
            </button>

          </div>
        )}

      </section>

      {/* CREATE / EDIT ANNOUNCEMENT MODAL */}

      {showModal && (

        <div
          className="club-announcement-modal-overlay"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              closeModal()
            }
          }}
        >

          <form
            className="club-announcement-modal"
            onSubmit={handleSaveAnnouncement}
          >

            {/* MODAL HEADER */}

            <div className="club-announcement-modal-header">

              <div>
                <span className="overview-eyebrow">
                  CLUB COMMUNICATION
                </span>

                <h2>
                  {editingId
                    ? 'Edit Announcement'
                    : 'Create Announcement'}
                </h2>

                <p>
                  Share important information with your community.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>

            </div>

            {/* FORM ERROR */}

            {formError && (

              <div className="club-announcement-form-error">

                <AlertCircle size={16} />

                {formError}

              </div>
            )}

            {/* TITLE */}

            <label className="club-announcement-form-field">
              Announcement Title

              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Enter announcement title"
                maxLength={120}
                required
              />

            </label>

            {/* CONTENT */}

            <label className="club-announcement-form-field">
              Announcement Content

              <textarea
                name="content"
                value={formData.content}
                onChange={handleInputChange}
                placeholder="Write your announcement..."
                rows={5}
                maxLength={2000}
                required
              />

              <small>
                {formData.content.length}/2000 characters
              </small>

            </label>

            {/* TYPE AND AUDIENCE */}

            <div className="club-announcement-form-row">

              <label className="club-announcement-form-field">
                Announcement Type

                <select
                  name="type"
                  value={formData.type}
                  onChange={handleInputChange}
                >

                  {announcementTypes.map(type => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}

                </select>

              </label>

              <label className="club-announcement-form-field">
                Target Audience

                <select
                  name="audience"
                  value={formData.audience}
                  onChange={handleInputChange}
                >

                  {audienceOptions.map(audience => (
                    <option key={audience} value={audience}>
                      {audience}
                    </option>
                  ))}

                </select>

              </label>

            </div>

            {/* PUBLICATION AND EXPIRY DATES */}

            <div className="club-announcement-form-row">

              <label className="club-announcement-form-field">
                Publication Date

                <input
                  type="date"
                  name="publishDate"
                  value={formData.publishDate}
                  onChange={handleInputChange}
                  required
                />

              </label>

              <label className="club-announcement-form-field">
                Expiry Date

                <input
                  type="date"
                  name="expiryDate"
                  value={formData.expiryDate}
                  min={formData.publishDate}
                  onChange={handleInputChange}
                  required
                />

              </label>

            </div>

            {/* AUTHOR */}

            <label className="club-announcement-form-field">
              Author / Club Name

              <input
                type="text"
                name="author"
                value={formData.author}
                onChange={handleInputChange}
                placeholder="Enter club name"
                maxLength={100}
              />

            </label>

            {/* PUBLICATION STATUS */}

            <label className="club-announcement-form-field">
              Publication Status

              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
              >

                {statusOptions.map(status => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}

              </select>

            </label>

            {/* PIN CHECKBOX */}

            <label className="club-announcement-pin-checkbox">

              <input
                type="checkbox"
                name="pinned"
                checked={Boolean(formData.pinned)}
                onChange={handleInputChange}
              />

              <span>
                <Pin size={16} />
                Pin this announcement as important
              </span>

            </label>

            {/* MODAL ACTIONS */}

            <div className="club-announcement-modal-actions">

              <button
                type="button"
                className="club-announcement-cancel"
                onClick={closeModal}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="club-announcement-submit"
              >
                {editingId
                  ? 'Save Changes'
                  : 'Create Announcement'}

                <Send size={16} />
              </button>

            </div>

          </form>

        </div>
      )}

      {/* ANNOUNCEMENT PREVIEW MODAL */}

      {selectedAnnouncement && (

        <div
          className="club-announcement-modal-overlay"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              setSelectedAnnouncement(null)
            }
          }}
        >

          <div className="club-announcement-preview-modal">

            <div className="club-announcement-modal-header">

              <div>
                <span className="overview-eyebrow">
                  ANNOUNCEMENT PREVIEW
                </span>

                <h2>Preview</h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedAnnouncement(null)}
                aria-label="Close preview"
              >
                <X size={20} />
              </button>

            </div>

            <div className="club-announcement-preview-content">

              <div className="club-announcement-card-top">

                <span
                  className={`club-announcement-type ${selectedAnnouncement.type.toLowerCase()}`}
                >
                  {selectedAnnouncement.type}
                </span>

                <AnnouncementStatus
                  status={getDisplayStatus(selectedAnnouncement)}
                />

              </div>

              <h2>{selectedAnnouncement.title}</h2>

              <p>{selectedAnnouncement.content}</p>

              <div className="club-announcement-preview-meta">

                <span>
                  <Users size={15} />
                  {selectedAnnouncement.audience}
                </span>

                <span>
                  <CalendarDays size={15} />
                  {formatDate(selectedAnnouncement.publishDate)}
                </span>

                <span>
                  <Clock size={15} />
                  Expires {formatDate(selectedAnnouncement.expiryDate)}
                </span>

              </div>

              <div className="club-announcement-preview-author">
                Published by {selectedAnnouncement.author}
              </div>

            </div>

            <button
              type="button"
              className="club-announcement-preview-close"
              onClick={() => setSelectedAnnouncement(null)}
            >
              Close Preview
            </button>

          </div>

        </div>
      )}

      {/* FOOTER */}

      <div className="club-announcements-footer">

        <Bell size={16} />

        <span>
          Announcements are saved in this browser. Student-facing
          notification delivery will be connected separately.
        </span>

      </div>

    </div>
  )
}
