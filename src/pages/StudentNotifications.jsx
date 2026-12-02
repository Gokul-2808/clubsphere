
import { useMemo, useState } from 'react'

import {
  Bell,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  CalendarDays,
  Users,
  Megaphone,
  Mail,
  MailOpen,
  Pin,
  X,
  RotateCcw,
  AlertCircle,
} from 'lucide-react'

// ==========================================
// LOCAL STORAGE KEYS
// ==========================================

const ANNOUNCEMENT_KEY = 'clubsphere-demo-announcements'
const READ_KEY = 'clubsphere-demo-notification-reads'
const STUDENT_KEY = 'clubsphere-demo-student-email'
const MEMBER_KEY = 'clubsphere-demo-members'
const MEMBERSHIP_KEY = 'clubsphere-demo-memberships'
const REGISTRATION_KEY = 'clubsphere-demo-registrations'

// ==========================================
// LOCAL STORAGE HELPERS
// ==========================================

function loadArray(key) {
  try {
    const saved = localStorage.getItem(key)

    if (saved !== null) {
      const parsed = JSON.parse(saved)
      return Array.isArray(parsed) ? parsed : []
    }
  } catch (error) {
    console.error(`Unable to load ${key}:`, error)
  }

  return []
}

function loadStudentEmail() {
  try {
    return (
      localStorage.getItem(STUDENT_KEY) || ''
    ).trim().toLowerCase()
  } catch (error) {
    console.error('Unable to load student email:', error)
    return ''
  }
}

function loadReadIds() {
  return loadArray(READ_KEY)
}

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

function formatDate(value) {
  if (!value) return 'Date unavailable'

  const date = new Date(`${value}T00:00:00`)

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable'
  }

  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatTime(value) {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

// ==========================================
// EMAIL MATCHING
// ==========================================

function getRecordEmail(record) {
  return String(
    record?.studentEmail ||
    record?.email ||
    record?.collegeEmail ||
    ''
  ).trim().toLowerCase()
}

// ==========================================
// ANNOUNCEMENT HELPERS
// ==========================================

function getAnnouncementStatus(item) {
  const today = getLocalDate()

  if (item.status !== 'Published') {
    return item.status || 'Draft'
  }

  if (item.publishDate > today) {
    return 'Scheduled'
  }

  if (
    item.expiryDate &&
    item.expiryDate < today
  ) {
    return 'Expired'
  }

  return 'Published'
}

function getAnnouncementIcon(type) {
  switch (type) {
    case 'Event':
      return CalendarDays

    case 'Recruitment':
      return Users

    case 'Achievement':
      return CheckCircle2

    case 'Urgent':
      return AlertCircle

    default:
      return Megaphone
  }
}

// ==========================================
// MAIN STUDENT NOTIFICATIONS COMPONENT
// ==========================================

export default function StudentNotifications() {

  // ========================================
  // LOAD DATA
  // ========================================

  const [announcements] = useState(
    () => loadArray(ANNOUNCEMENT_KEY)
  )

  const [members] = useState(
    () => loadArray(MEMBER_KEY)
  )

  const [applications] = useState(
    () => loadArray(MEMBERSHIP_KEY)
  )

  const [registrations] = useState(
    () => loadArray(REGISTRATION_KEY)
  )

  const [studentEmail] = useState(loadStudentEmail)

  const [readIds, setReadIds] = useState(loadReadIds)

  // ========================================
  // UI STATE
  // ========================================

  const [search, setSearch] = useState('')

  const [activeTab, setActiveTab] = useState('All')

  const [typeFilter, setTypeFilter] = useState('All')

  const [showFilters, setShowFilters] = useState(false)

  const [selectedAnnouncement, setSelectedAnnouncement] =
    useState(null)

  const [notice, setNotice] = useState('')

  // ========================================
  // CHECK STUDENT MEMBERSHIP
  // ========================================

  const isClubMember = useMemo(() => {
    if (!studentEmail) return false

    const inMemberDirectory = members.some(
      member => getRecordEmail(member) === studentEmail
    )

    const hasApprovedApplication = applications.some(
      application =>
        getRecordEmail(application) === studentEmail &&
        ['approved', 'accepted'].includes(
          String(application.status || '').toLowerCase()
        )
    )

    return inMemberDirectory || hasApprovedApplication
  }, [studentEmail, members, applications])

  // ========================================
  // CHECK EVENT REGISTRATION
  // ========================================

  const isEventRegistrant = useMemo(() => {
    if (!studentEmail) return false

    return registrations.some(
      registration =>
        getRecordEmail(registration) === studentEmail &&
        registration.status === 'Confirmed'
    )
  }, [studentEmail, registrations])

  // ========================================
  // FILTER ANNOUNCEMENTS BY AUDIENCE
  // ========================================

  const visibleAnnouncements = useMemo(() => {
    const today = getLocalDate()

    return announcements.filter(item => {
      const status = getAnnouncementStatus(item)

      if (status !== 'Published') {
        return false
      }

      const audience = item.audience || 'All Students'

      if (audience === 'All Students') {
        return true
      }

      if (audience === 'Club Members') {
        return isClubMember
      }

      if (audience === 'Event Registrants') {
        return isEventRegistrant
      }

      return false
    }).filter(item => (
      !item.expiryDate || item.expiryDate >= today
    ))
  }, [
    announcements,
    isClubMember,
    isEventRegistrant,
  ])

  // ========================================
  // READ / UNREAD STATISTICS
  // ========================================

  const unreadCount = visibleAnnouncements.filter(
    item => !readIds.includes(item.id)
  ).length

  const readCount =
    visibleAnnouncements.length - unreadCount

  const pinnedCount = visibleAnnouncements.filter(
    item => Boolean(item.pinned)
  ).length

  // ========================================
  // FILTER NOTIFICATIONS
  // ========================================

  const filteredAnnouncements = useMemo(() => {
    const query = search.toLowerCase().trim()

    return visibleAnnouncements
      .filter(item => {
        const searchableText = [
          item.title,
          item.content,
          item.type,
          item.author,
          item.audience,
        ]
          .join(' ')
          .toLowerCase()

        const matchesSearch =
          searchableText.includes(query)

        const isRead = readIds.includes(item.id)

        const matchesTab =
          activeTab === 'All' ||
          (activeTab === 'Unread' && !isRead) ||
          (activeTab === 'Read' && isRead)

        const matchesType =
          typeFilter === 'All' ||
          item.type === typeFilter

        return (
          matchesSearch &&
          matchesTab &&
          matchesType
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
    visibleAnnouncements,
    readIds,
    search,
    activeTab,
    typeFilter,
  ])

  // ========================================
  // SAVE READ STATUS
  // ========================================

  const saveReadIds = nextIds => {
    setReadIds(nextIds)

    try {
      localStorage.setItem(
        READ_KEY,
        JSON.stringify(nextIds)
      )
    } catch (error) {
      console.error('Unable to save notification status:', error)
      setNotice('Unable to save notification read status.')
    }
  }

  // ========================================
  // MARK AS READ
  // ========================================

  const markAsRead = id => {
    if (readIds.includes(id)) return

    saveReadIds([
      ...readIds,
      id,
    ])
  }

  // ========================================
  // MARK AS UNREAD
  // ========================================

  const markAsUnread = id => {
    saveReadIds(
      readIds.filter(itemId => itemId !== id)
    )
  }

  // ========================================
  // MARK ALL AS READ
  // ========================================

  const markAllAsRead = () => {
    const allIds = visibleAnnouncements.map(item => item.id)

    const mergedIds = [
      ...new Set([...readIds, ...allIds]),
    ]

    saveReadIds(mergedIds)

    setNotice('All announcements marked as read.')
  }

  // ========================================
  // OPEN ANNOUNCEMENT
  // ========================================

  const openAnnouncement = announcement => {
    markAsRead(announcement.id)
    setSelectedAnnouncement(announcement)
  }

  // ========================================
  // CLEAR FILTERS
  // ========================================

  const clearFilters = () => {
    setSearch('')
    setTypeFilter('All')
    setActiveTab('All')
  }

  // ========================================
  // RESET READ STATUS
  // ========================================

  const resetReadStatus = () => {
    const confirmed = window.confirm(
      'Reset the read status of all visible announcements?'
    )

    if (!confirmed) return

    const visibleIds = new Set(
      visibleAnnouncements.map(item => item.id)
    )

    const remainingIds = readIds.filter(
      id => !visibleIds.has(id)
    )

    saveReadIds(remainingIds)

    setNotice('Notification read status has been reset.')
  }

  // ========================================
  // MAIN USER INTERFACE
  // ========================================

  return (
    <div className="student-notifications-page">

      {/* PAGE HEADER */}

      <div className="student-notifications-header">

        <div>
          <span className="overview-eyebrow">
            STUDENT COMMUNITY
          </span>

          <h1>Notifications</h1>

          <p>
            Stay informed about campus announcements, events and club activities.
          </p>
        </div>

        <div className="student-notifications-header-icon">
          <Bell size={28} />
          {unreadCount > 0 && (
            <span>{unreadCount > 99 ? '99+' : unreadCount}</span>
          )}
        </div>

      </div>

      {/* NOTICE */}

      {notice && (
        <div className="student-notification-notice" role="status">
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

      {/* SUMMARY CARDS */}

      <div className="student-notification-stats">

        <div className="student-notification-stat-card">
          <div className="student-notification-stat-icon blue">
            <Bell size={21} />
          </div>

          <div>
            <span>Total Notifications</span>
            <strong>{visibleAnnouncements.length}</strong>
            <small>Available announcements</small>
          </div>
        </div>

        <div className="student-notification-stat-card">
          <div className="student-notification-stat-icon orange">
            <Mail size={21} />
          </div>

          <div>
            <span>Unread</span>
            <strong>{unreadCount}</strong>
            <small>Awaiting your attention</small>
          </div>
        </div>

        <div className="student-notification-stat-card">
          <div className="student-notification-stat-icon green">
            <MailOpen size={21} />
          </div>

          <div>
            <span>Read</span>
            <strong>{readCount}</strong>
            <small>Already viewed</small>
          </div>
        </div>

        <div className="student-notification-stat-card">
          <div className="student-notification-stat-icon purple">
            <Pin size={21} />
          </div>

          <div>
            <span>Pinned</span>
            <strong>{pinnedCount}</strong>
            <small>Important updates</small>
          </div>
        </div>

      </div>

      {/* ANNOUNCEMENT SECTION */}

      <section className="student-notifications-section">

        <div className="student-notifications-section-heading">

          <div>
            <h2>Recent Updates</h2>

            <p>
              Announcements published by your campus clubs.
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              className="student-notification-mark-all"
              onClick={markAllAsRead}
            >
              <CheckCircle2 size={16} />
              Mark all as read
            </button>
          )}

        </div>

        {/* TABS */}

        <div className="student-notification-tabs">

          {['All', 'Unread', 'Read'].map(tab => (
            <button
              type="button"
              key={tab}
              className={activeTab === tab ? 'active' : ''}
              onClick={() => setActiveTab(tab)}
            >
              {tab}

              {tab === 'Unread' && unreadCount > 0 && (
                <span>{unreadCount}</span>
              )}

              {tab === 'Read' && (
                <span>{readCount}</span>
              )}

            </button>
          ))}

        </div>

        {/* SEARCH AND FILTER */}

        <div className="student-notifications-toolbar">

          <div className="student-notifications-search">

            <Search size={18} />

            <input
              type="search"
              placeholder="Search notifications or announcements..."
              value={search}
              onChange={event => setSearch(event.target.value)}
              aria-label="Search notifications"
            />

          </div>

          <button
            type="button"
            className="student-notification-filter-button"
            onClick={() => setShowFilters(previous => !previous)}
          >
            <Filter size={17} />
            Filters
          </button>

        </div>

        {/* FILTER PANEL */}

        {showFilters && (

          <div className="student-notification-filter-panel">

            <label>
              Announcement Type

              <select
                value={typeFilter}
                onChange={event => setTypeFilter(event.target.value)}
              >
                <option value="All">All types</option>
                <option value="General">General</option>
                <option value="Event">Event</option>
                <option value="Recruitment">Recruitment</option>
                <option value="Achievement">Achievement</option>
                <option value="Urgent">Urgent</option>
              </select>

            </label>

            <button
              type="button"
              onClick={clearFilters}
            >
              <RotateCcw size={14} />
              Reset Filters
            </button>

            <button
              type="button"
              className="student-notification-reset-read"
              onClick={resetReadStatus}
            >
              Reset Read Status
            </button>

          </div>
        )}

        {/* NOTIFICATION LIST */}

        <div className="student-notification-list">

          {filteredAnnouncements.map(announcement => {

            const isRead = readIds.includes(announcement.id)

            const Icon = getAnnouncementIcon(announcement.type)

            return (

              <article
                key={announcement.id}
                className={`student-notification-card ${isRead ? 'read' : 'unread'}`}
              >

                <div className={`student-notification-type-icon ${announcement.type.toLowerCase()}`}>
                  <Icon size={21} />
                </div>

                <div className="student-notification-card-content">

                  <div className="student-notification-card-top">

                    <div className="student-notification-tags">

                      <span className={`student-notification-type ${announcement.type.toLowerCase()}`}>
                        {announcement.type}
                      </span>

                      {announcement.pinned && (
                        <span className="student-notification-pinned">
                          <Pin size={12} />
                          Pinned
                        </span>
                      )}

                    </div>

                    {!isRead && (
                      <span className="student-notification-unread-dot">
                        New
                      </span>
                    )}

                  </div>

                  <h3>{announcement.title}</h3>

                  <p>{announcement.content}</p>

                  <div className="student-notification-meta">

                    <span>
                      <Users size={13} />
                      {announcement.author || 'Club Administrator'}
                    </span>

                    <span>
                      <CalendarDays size={13} />
                      {formatDate(announcement.publishDate)}
                    </span>

                    <span>
                      <Clock size={13} />
                      {formatTime(announcement.createdAt)}
                    </span>

                  </div>

                  <div className="student-notification-actions">

                    <button
                      type="button"
                      className="student-notification-open"
                      onClick={() => openAnnouncement(announcement)}
                    >
                      Read Announcement
                    </button>

                    {isRead ? (
                      <button
                        type="button"
                        className="student-notification-toggle-read"
                        onClick={() => markAsUnread(announcement.id)}
                      >
                        <Mail size={14} />
                        Mark unread
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="student-notification-toggle-read"
                        onClick={() => markAsRead(announcement.id)}
                      >
                        <CheckCircle2 size={14} />
                        Mark as read
                      </button>
                    )}

                  </div>

                </div>

              </article>

            )
          })}

        </div>

        {/* EMPTY STATE */}

        {filteredAnnouncements.length === 0 && (

          <div className="student-notifications-empty">

            <Bell size={38} />

            <h3>
              {activeTab === 'Unread'
                ? 'You are all caught up!'
                : 'No notifications found'}
            </h3>

            <p>
              {activeTab === 'Unread'
                ? 'There are no unread announcements at the moment.'
                : 'Published club announcements will appear here.'}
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

      {/* TARGETED AUDIENCE INFORMATION */}

      {!studentEmail && (

        <div className="student-notifications-info">

          <AlertCircle size={16} />

          <span>
            This demo has no active student email. Only announcements
            addressed to All Students are displayed. Register for an
            event or connect your student account to test targeted
            announcements.
          </span>

        </div>
      )}

      {/* PREVIEW MODAL */}

      {selectedAnnouncement && (

        <div
          className="student-notification-modal-overlay"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              setSelectedAnnouncement(null)
            }
          }}
        >

          <div className="student-notification-modal">

            <div className="student-notification-modal-header">

              <div>
                <span className="overview-eyebrow">
                  CAMPUS ANNOUNCEMENT
                </span>

                <h2>Announcement Details</h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedAnnouncement(null)}
                aria-label="Close announcement"
              >
                <X size={20} />
              </button>

            </div>

            <div className="student-notification-modal-content">

              <div className="student-notification-tags">

                <span className={`student-notification-type ${selectedAnnouncement.type.toLowerCase()}`}>
                  {selectedAnnouncement.type}
                </span>

                {selectedAnnouncement.pinned && (
                  <span className="student-notification-pinned">
                    <Pin size={12} />
                    Important
                  </span>
                )}

              </div>

              <h2>{selectedAnnouncement.title}</h2>

              <p>{selectedAnnouncement.content}</p>

              <div className="student-notification-modal-meta">

                <span>
                  <Users size={15} />
                  {selectedAnnouncement.audience}
                </span>

                <span>
                  <CalendarDays size={15} />
                  Published: {formatDate(selectedAnnouncement.publishDate)}
                </span>

                <span>
                  <Clock size={15} />
                  Expires: {formatDate(selectedAnnouncement.expiryDate)}
                </span>

              </div>

              <div className="student-notification-author">

                <div>
                  {(selectedAnnouncement.author || 'C')
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <span>
                  Published by <strong>{selectedAnnouncement.author}</strong>
                </span>

              </div>

            </div>

            <button
              type="button"
              className="student-notification-modal-close"
              onClick={() => setSelectedAnnouncement(null)}
            >
              Close Announcement
            </button>

          </div>

        </div>
      )}

      {/* FOOTER */}

      <div className="student-notifications-footer">

        <Bell size={15} />

        <span>
          Read status is saved locally in this browser.
          Cross-device notifications will require backend integration.
        </span>

      </div>

    </div>
  )
}
