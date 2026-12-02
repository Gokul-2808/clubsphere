
import { useMemo, useState } from 'react'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  MapPin,
  Search,
  Sparkles,
  RefreshCw,
  Info,
  UsersRound,
} from 'lucide-react'

import { initialEvents } from '../data/initialEvents'

const EVENT_KEY = 'clubsphere-demo-events'

const WEEKDAYS = [
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
  'Sun',
]

function readEvents() {
  try {
    const stored = localStorage.getItem(EVENT_KEY)

    if (stored === null) {
      return Array.isArray(initialEvents) ? initialEvents : []
    }

    const parsed = JSON.parse(stored)

    if (Array.isArray(parsed)) return parsed
    if (Array.isArray(parsed?.events)) return parsed.events
    if (Array.isArray(parsed?.data)) return parsed.data
    if (Array.isArray(parsed?.items)) return parsed.items

    return []
  } catch {
    return Array.isArray(initialEvents) ? initialEvents : []
  }
}

function getEventTitle(event) {
  return (
    event.title ||
    event.eventTitle ||
    event.name ||
    'Untitled Event'
  )
}

function getEventDate(event) {
  const value =
    event.date ||
    event.eventDate ||
    event.startDate ||
    event.datetime

  if (!value) return null

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null

    return new Date(
      value.getFullYear(),
      value.getMonth(),
      value.getDate()
    )
  }

  const text = String(value).trim()

  // Parse YYYY-MM-DD as a local calendar date.
  const isoMatch = text.match(
    /^(\d{4})-(\d{1,2})-(\d{1,2})/
  )

  if (isoMatch) {
    const date = new Date(
      Number(isoMatch[1]),
      Number(isoMatch[2]) - 1,
      Number(isoMatch[3])
    )

    if (!Number.isNaN(date.getTime())) return date
  }

  // Also support DD/MM/YYYY and DD-MM-YYYY.
  const localMatch = text.match(
    /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/
  )

  if (localMatch) {
    const date = new Date(
      Number(localMatch[3]),
      Number(localMatch[2]) - 1,
      Number(localMatch[1])
    )

    if (!Number.isNaN(date.getTime())) return date
  }

  const parsed = new Date(text)

  if (Number.isNaN(parsed.getTime())) return null

  return new Date(
    parsed.getFullYear(),
    parsed.getMonth(),
    parsed.getDate()
  )
}

function getDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function formatDate(date, options = {}) {
  if (!date) return 'Date not available'

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options,
  })
}

function getEventTime(event) {
  return (
    event.time ||
    event.eventTime ||
    event.startTime ||
    event.timing ||
    'Time to be announced'
  )
}

function getEventVenue(event) {
  return (
    event.venue ||
    event.location ||
    event.eventVenue ||
    event.place ||
    'Venue to be announced'
  )
}

function getEventCategory(event) {
  return (
    event.category ||
    event.eventCategory ||
    event.type ||
    'General'
  )
}

function getEventDescription(event) {
  return (
    event.description ||
    event.eventDescription ||
    event.about ||
    'Join this campus event and connect with your college community.'
  )
}

function isVisibleEvent(event) {
  const status = String(
    event.status || event.eventStatus || ''
  ).trim().toLowerCase()

  return ![
    'draft',
    'cancelled',
    'canceled',
    'archived',
    'rejected',
    'unpublished',
  ].includes(status)
}

function getEventId(event, index) {
  return String(
    event.id ||
    event._id ||
    `${getEventTitle(event)}-${index}`
  )
}

function getEventList() {
  return readEvents()
    .map((event, index) => ({
      ...event,
      _calendarId: getEventId(event, index),
      _calendarTitle: getEventTitle(event),
      _calendarDate: getEventDate(event),
      _calendarCategory: getEventCategory(event),
    }))
    .filter(event => event._calendarDate && isVisibleEvent(event))
    .sort((a, b) => (
      a._calendarDate.getTime() - b._calendarDate.getTime()
    ))
}

function getMonthDays(monthDate) {
  const year = monthDate.getFullYear()
  const month = monthDate.getMonth()

  const firstDay = new Date(year, month, 1)

  // Monday-first calendar layout.
  const mondayOffset = (firstDay.getDay() + 6) % 7

  const gridStart = new Date(
    year,
    month,
    1 - mondayOffset
  )

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(gridStart)
    date.setDate(gridStart.getDate() + index)
    return date
  })
}

function isSameDay(first, second) {
  return Boolean(
    first &&
    second &&
    getDateKey(first) === getDateKey(second)
  )
}

function getStartOfToday() {
  const today = new Date()

  return new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  )
}

export default function StudentCalendar() {
  const [events, setEvents] = useState(getEventList)

  const [currentMonth, setCurrentMonth] = useState(() => {
    const today = new Date()
    return new Date(today.getFullYear(), today.getMonth(), 1)
  })

  const [selectedDate, setSelectedDate] = useState(
    getStartOfToday
  )

  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')

  const today = getStartOfToday()

  const categories = useMemo(() => {
    const values = events
      .map(event => event._calendarCategory)
      .filter(Boolean)

    return ['All', ...new Set(values)]
  }, [events])

  const filteredEvents = useMemo(() => {
    const query = search.trim().toLowerCase()

    return events.filter(event => {
      const matchesCategory =
        selectedCategory === 'All' ||
        event._calendarCategory === selectedCategory

      const searchableText = [
        event._calendarTitle,
        event._calendarCategory,
        getEventVenue(event),
        event.organizer,
        event.clubName,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      const matchesSearch =
        !query || searchableText.includes(query)

      return matchesCategory && matchesSearch
    })
  }, [events, search, selectedCategory])

  const monthDays = useMemo(
    () => getMonthDays(currentMonth),
    [currentMonth]
  )

  const eventMap = useMemo(() => {
    const map = new Map()

    filteredEvents.forEach(event => {
      const key = getDateKey(event._calendarDate)

      if (!map.has(key)) {
        map.set(key, [])
      }

      map.get(key).push(event)
    })

    return map
  }, [filteredEvents])

  const selectedDayEvents =
    eventMap.get(getDateKey(selectedDate)) || []

  const monthEvents = filteredEvents.filter(event => (
    event._calendarDate.getMonth() === currentMonth.getMonth() &&
    event._calendarDate.getFullYear() === currentMonth.getFullYear()
  ))

  const upcomingEvents = filteredEvents
    .filter(event => event._calendarDate >= today)
    .slice(0, 6)

  function goToPreviousMonth() {
    setCurrentMonth(previous => {
      return new Date(
        previous.getFullYear(),
        previous.getMonth() - 1,
        1
      )
    })
  }

  function goToNextMonth() {
    setCurrentMonth(previous => {
      return new Date(
        previous.getFullYear(),
        previous.getMonth() + 1,
        1
      )
    })
  }

  function goToToday() {
    const currentDate = getStartOfToday()

    setCurrentMonth(
      new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        1
      )
    )

    setSelectedDate(currentDate)
  }

  function selectEventDate(event) {
    const date = event._calendarDate

    setCurrentMonth(
      new Date(date.getFullYear(), date.getMonth(), 1)
    )

    setSelectedDate(date)
  }

  function refreshCalendar() {
    setEvents(getEventList())
  }

  const monthLabel = currentMonth.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="student-calendar">

      {/* PAGE HEADER */}

      <div className="student-calendar-header">
        <div>
          <div className="student-calendar-eyebrow">
            <Sparkles size={15} />
            CAMPUS EVENT PLANNER
          </div>

          <h1>My Calendar</h1>

          <p>
            Plan your campus life and keep track of upcoming
            club events and activities.
          </p>
        </div>

        <button
          type="button"
          className="student-calendar-refresh"
          onClick={refreshCalendar}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* SUMMARY */}

      <div className="student-calendar-stats">

        <div className="student-calendar-stat-card">
          <div className="student-calendar-stat-icon purple">
            <CalendarDays size={20} />
          </div>

          <div>
            <span>Events This Month</span>
            <strong>{monthEvents.length}</strong>
            <small>In the selected month</small>
          </div>
        </div>

        <div className="student-calendar-stat-card">
          <div className="student-calendar-stat-icon green">
            <CalendarDays size={20} />
          </div>

          <div>
            <span>Upcoming Events</span>
            <strong>
              {
                filteredEvents.filter(
                  event => event._calendarDate >= today
                ).length
              }
            </strong>
            <small>From today onwards</small>
          </div>
        </div>

        <div className="student-calendar-stat-card">
          <div className="student-calendar-stat-icon amber">
            <Clock3 size={20} />
          </div>

          <div>
            <span>Events Today</span>
            <strong>
              {(eventMap.get(getDateKey(today)) || []).length}
            </strong>
            <small>Scheduled for today</small>
          </div>
        </div>

        <div className="student-calendar-stat-card">
          <div className="student-calendar-stat-icon blue">
            <UsersRound size={20} />
          </div>

          <div>
            <span>Event Categories</span>
            <strong>{Math.max(categories.length - 1, 0)}</strong>
            <small>Available categories</small>
          </div>
        </div>

      </div>

      {/* FILTERS */}

      <div className="student-calendar-filters">

        <div className="student-calendar-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search events, clubs or venues..."
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
        </div>

        <select
          value={selectedCategory}
          onChange={event => setSelectedCategory(event.target.value)}
          aria-label="Filter events by category"
        >
          {categories.map(category => (
            <option key={category} value={category}>
              {category === 'All' ? 'All Categories' : category}
            </option>
          ))}
        </select>

      </div>

      {/* CALENDAR AND EVENT PANEL */}

      <div className="student-calendar-layout">

        <section className="student-calendar-main">

          {/* MONTH NAVIGATION */}

          <div className="student-calendar-month-header">

            <div>
              <h2>{monthLabel}</h2>
              <p>
                {monthEvents.length} event
                {monthEvents.length === 1 ? '' : 's'} scheduled
              </p>
            </div>

            <div className="student-calendar-navigation">

              <button
                type="button"
                onClick={goToToday}
                className="student-calendar-today-button"
              >
                Today
              </button>

              <button
                type="button"
                onClick={goToPreviousMonth}
                aria-label="Previous month"
              >
                <ChevronLeft size={19} />
              </button>

              <button
                type="button"
                onClick={goToNextMonth}
                aria-label="Next month"
              >
                <ChevronRight size={19} />
              </button>

            </div>

          </div>

          {/* WEEKDAY HEADERS */}

          <div className="student-calendar-weekdays">
            {WEEKDAYS.map(day => (
              <div key={day}>{day}</div>
            ))}
          </div>

          {/* CALENDAR GRID */}

          <div className="student-calendar-grid">

            {monthDays.map((day, index) => {
              const key = getDateKey(day)
              const dayEvents = eventMap.get(key) || []

              const isCurrentMonth =
                day.getMonth() === currentMonth.getMonth()

              const isToday = isSameDay(day, today)
              const isSelected = isSameDay(day, selectedDate)

              return (
                <button
                  type="button"
                  key={`${key}-${index}`}
                  className={[
                    'student-calendar-day',
                    !isCurrentMonth ? 'outside-month' : '',
                    isToday ? 'today' : '',
                    isSelected ? 'selected' : '',
                    dayEvents.length > 0 ? 'has-events' : '',
                  ].filter(Boolean).join(' ')}
                  onClick={() => setSelectedDate(day)}
                  aria-label={`${formatDate(day)}, ${dayEvents.length} events`}
                  aria-pressed={isSelected}
                >

                  <span className="student-calendar-day-number">
                    {day.getDate()}
                  </span>

                  <span className="student-calendar-day-events">

                    {dayEvents.slice(0, 2).map(event => (
                      <span
                        key={event._calendarId}
                        className="student-calendar-day-event"
                        title={event._calendarTitle}
                      >
                        {event._calendarTitle}
                      </span>
                    ))}

                    {dayEvents.length > 2 && (
                      <span className="student-calendar-more">
                        +{dayEvents.length - 2} more
                      </span>
                    )}

                  </span>

                  {dayEvents.length > 0 && (
                    <span className="student-calendar-event-dot" />
                  )}

                </button>
              )
            })}

          </div>

          {/* CALENDAR LEGEND */}

          <div className="student-calendar-legend">
            <span>
              <i className="today-dot" />
              Today
            </span>

            <span>
              <i className="event-dot" />
              Event scheduled
            </span>

            <span>
              <i className="selected-dot" />
              Selected date
            </span>
          </div>

        </section>

        {/* RIGHT SIDE PANEL */}

        <aside className="student-calendar-sidebar">

          {/* SELECTED DAY */}

          <div className="student-calendar-selected-panel">

            <div className="student-calendar-panel-heading">
              <div>
                <span>SELECTED DATE</span>
                <h3>
                  {formatDate(selectedDate, {
                    weekday: 'long',
                  })}
                </h3>
              </div>

              <div className="student-calendar-date-icon">
                <CalendarDays size={21} />
              </div>
            </div>

            <div className="student-calendar-selected-events">

              {selectedDayEvents.length > 0 ? (
                selectedDayEvents.map(event => (
                  <article
                    className="student-calendar-selected-event"
                    key={event._calendarId}
                  >
                    <span className="student-calendar-event-category">
                      {event._calendarCategory}
                    </span>

                    <h4>{event._calendarTitle}</h4>

                    <div>
                      <Clock3 size={14} />
                      <span>{getEventTime(event)}</span>
                    </div>

                    <div>
                      <MapPin size={14} />
                      <span>{getEventVenue(event)}</span>
                    </div>

                    {event.organizer && (
                      <div>
                        <UsersRound size={14} />
                        <span>{event.organizer}</span>
                      </div>
                    )}

                    <p>{getEventDescription(event)}</p>
                  </article>
                ))
              ) : (
                <div className="student-calendar-empty-day">
                  <CalendarDays size={25} />
                  <strong>No events on this date</strong>
                  <p>
                    Select another date or browse the upcoming events.
                  </p>
                </div>
              )}

            </div>

          </div>

          {/* UPCOMING EVENTS */}

          <div className="student-calendar-upcoming-panel">

            <div className="student-calendar-upcoming-heading">
              <div>
                <span>STAY UPDATED</span>
                <h3>Upcoming Events</h3>
              </div>
            </div>

            {upcomingEvents.length > 0 ? (
              <div className="student-calendar-upcoming-list">

                {upcomingEvents.map(event => (
                  <button
                    type="button"
                    className="student-calendar-upcoming-item"
                    key={event._calendarId}
                    onClick={() => selectEventDate(event)}
                  >

                    <span className="student-calendar-upcoming-date">
                      <strong>
                        {event._calendarDate.getDate()}
                      </strong>

                      <small>
                        {event._calendarDate.toLocaleDateString(
                          'en-IN',
                          { month: 'short' }
                        )}
                      </small>
                    </span>

                    <span className="student-calendar-upcoming-info">
                      <strong>{event._calendarTitle}</strong>
                      <small>{event._calendarCategory}</small>
                      <small>{getEventTime(event)}</small>
                    </span>

                    <ChevronRight size={16} />

                  </button>
                ))}

              </div>
            ) : (
              <div className="student-calendar-no-upcoming">
                <CalendarDays size={23} />
                <p>No upcoming events found.</p>
              </div>
            )}

          </div>

        </aside>

      </div>

      {/* FOOTER INFORMATION */}

      <div className="student-calendar-footer">
        <Info size={16} />

        <p>
          Calendar events are loaded from the shared browser event
          records. Only events not marked as draft, cancelled or
          archived are displayed.
        </p>
      </div>

    </div>
  )
}
