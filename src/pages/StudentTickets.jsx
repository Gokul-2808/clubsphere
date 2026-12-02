
import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

import {
  Ticket,
  CalendarDays,
  MapPin,
  Clock,
  Download,
  Printer,
  ShieldCheck,
  Sparkles,
  QrCode,
  AlertCircle,
} from 'lucide-react'

const REGISTRATION_KEY = 'clubsphere-demo-registrations'
const STUDENT_KEY = 'clubsphere-demo-student-email'

// ==========================================
// LOAD CURRENT STUDENT TICKETS
// ==========================================

function loadMyTickets() {
  try {
    const email = localStorage.getItem(STUDENT_KEY)

    if (!email) return []

    const saved = localStorage.getItem(REGISTRATION_KEY)

    if (!saved) return []

    const registrations = JSON.parse(saved)

    if (!Array.isArray(registrations)) return []

    return registrations.filter(registration =>
      registration.studentEmail?.toLowerCase() ===
        email.toLowerCase()
    )
  } catch (error) {
    console.error('Could not load tickets:', error)
    return []
  }
}

// ==========================================
// FORMAT DATE
// ==========================================

function formatDate(value) {
  if (!value) return 'Date unavailable'

  return new Date(`${value}T00:00:00`).toLocaleDateString(
    'en-IN',
    {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }
  )
}

// ==========================================
// DIGITAL TICKET WALLET
// ==========================================

export default function StudentTickets() {
  const [tickets] = useState(loadMyTickets)
  const [qrImages, setQrImages] = useState({})
  const [qrError, setQrError] = useState('')

  // ========================================
  // GENERATE QR CODES
  // ========================================

  useEffect(() => {
    let cancelled = false

    async function generateTickets() {
      try {
        const entries = await Promise.all(
          tickets.map(async ticket => {
            const image = await QRCode.toDataURL(
              ticket.ticketId,
              {
                width: 240,
                margin: 2,
                errorCorrectionLevel: 'H',
                color: {
                  dark: '#17172f',
                  light: '#ffffffff',
                },
              }
            )

            return [ticket.ticketId, image]
          })
        )

        if (!cancelled) {
          setQrImages(Object.fromEntries(entries))
        }
      } catch (error) {
        console.error('QR generation failed:', error)

        if (!cancelled) {
          setQrError('Unable to generate ticket QR codes.')
        }
      }
    }

    if (tickets.length > 0) {
      generateTickets()
    }

    return () => {
      cancelled = true
    }
  }, [tickets])

  // ========================================
  // DOWNLOAD QR IMAGE
  // ========================================

  const downloadQR = (ticket, image) => {
    const anchor = document.createElement('a')

    anchor.href = image
    anchor.download = `${ticket.ticketId}.png`

    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
  }

  // ========================================
  // TICKET WALLET UI
  // ========================================

  return (
    <div className="student-ticket-page">

      <div className="student-ticket-heading">

        <div>
          <span className="overview-eyebrow">
            <Ticket size={15} />
            STUDENT EXPERIENCE
          </span>

          <h1>My Digital Tickets</h1>

          <p>
            Your campus event registrations and digital entry passes.
          </p>
        </div>

        <div className="ticket-heading-icon">
          <QrCode size={25} />
        </div>

      </div>

      {/* SUMMARY */}

      <div className="student-ticket-summary">

        <div>
          <Ticket size={21} />
          <span>Total Tickets</span>
          <strong>{tickets.length}</strong>
        </div>

        <div>
          <ShieldCheck size={21} />
          <span>Confirmed</span>
          <strong>
            {tickets.filter(item => item.status === 'Confirmed').length}
          </strong>
        </div>

        <div>
          <CalendarDays size={21} />
          <span>Events Registered</span>
          <strong>
            {new Set(tickets.map(item => item.eventId)).size}
          </strong>
        </div>

      </div>

      {/* QR ERROR */}

      {qrError && (
        <div className="ticket-error">
          <AlertCircle size={17} />
          {qrError}
        </div>
      )}

      {/* EMPTY STATE */}

      {tickets.length === 0 && (

        <div className="student-ticket-empty">

          <div className="student-ticket-empty-icon">
            <Ticket size={35} />
          </div>

          <h2>No tickets yet</h2>

          <p>
            When you register for a campus event,
            your digital ticket will appear here.
          </p>

          <a href="/student/events">
            Discover events
          </a>

        </div>

      )}

      {/* TICKETS */}

      <div className="student-ticket-grid">

        {tickets.map(ticket => {

          const qrImage = qrImages[ticket.ticketId]

          return (

            <article
              key={ticket.ticketId}
              className="digital-ticket"
            >

              <div className="digital-ticket-main">

                <div className="digital-ticket-top">

                  <div className="digital-ticket-brand">
                    <span className="ticket-brand-mark">C</span>

                    <div>
                      <strong>ClubSphere</strong>
                      <span>CAMPUS EVENT PASS</span>
                    </div>
                  </div>

                  <span className={`ticket-state ${
                    ticket.status.toLowerCase()
                  }`}>
                    {ticket.status}
                  </span>

                </div>

                <div className="digital-ticket-event">

                  <span>{ticket.eventCategory}</span>

                  <h2>{ticket.eventTitle}</h2>

                </div>

                <div className="digital-ticket-details">

                  <div>
                    <CalendarDays size={16} />
                    <div>
                      <span>DATE</span>
                      <strong>{formatDate(ticket.eventDate)}</strong>
                    </div>
                  </div>

                  <div>
                    <Clock size={16} />
                    <div>
                      <span>TIME</span>
                      <strong>{ticket.eventTime}</strong>
                    </div>
                  </div>

                  <div>
                    <MapPin size={16} />
                    <div>
                      <span>VENUE</span>
                      <strong>{ticket.eventVenue}</strong>
                    </div>
                  </div>

                </div>

                <div className="digital-ticket-student">

                  <div>
                    <span>ATTENDEE</span>
                    <strong>{ticket.studentName}</strong>
                  </div>

                  <div>
                    <span>DEPARTMENT</span>
                    <strong>{ticket.department}</strong>
                  </div>

                </div>

                <div className="digital-ticket-code">
                  <span>UNIQUE TICKET ID</span>
                  <strong>{ticket.ticketId}</strong>
                </div>

              </div>

              <div className="digital-ticket-qr-section">

                <div className="digital-ticket-perforation" />

                <span className="ticket-qr-label">
                  YOUR ENTRY QR CODE
                </span>

                {qrImage ? (
                  <img
                    className="ticket-qr-image"
                    src={qrImage}
                    alt={`QR code for ${ticket.ticketId}`}
                  />
                ) : (
                  <div className="ticket-qr-loading">
                    <QrCode size={35} />
                    <span>Generating QR...</span>
                  </div>
                )}

                <strong>Scan at event entrance</strong>

                <span className="ticket-attendance">
                  Attendance: {ticket.attendanceStatus}
                </span>

                <div className="ticket-security">
                  <ShieldCheck size={15} />
                  Unique registration pass
                </div>

                <div className="ticket-actions">

                  <button
                    type="button"
                    disabled={!qrImage}
                    onClick={() => downloadQR(ticket, qrImage)}
                  >
                    <Download size={15} />
                    Download QR
                  </button>

                  <button
                    type="button"
                    onClick={() => window.print()}
                  >
                    <Printer size={15} />
                    Print
                  </button>

                </div>

              </div>

              <div className="digital-ticket-bottom">
                <span>
                  <Sparkles size={13} />
                  Your campus experience starts here.
                </span>

                <span>CLUBSPHERE</span>
              </div>

            </article>

          )
        })}

      </div>

      <p className="student-ticket-demo-note">
        Demonstration tickets: QR codes contain ticket identifiers.
        Server-side signed ticket verification and secure attendance
        recording will be implemented in the backend phase.
      </p>

    </div>
  )
}
