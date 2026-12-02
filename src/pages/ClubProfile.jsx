
import { useState } from 'react'
import {
  Building2,
  Mail,
  Phone,
  Globe,
  CalendarDays,
  MapPin,
  UserRound,
  Camera,
  Save,
  RotateCcw,
  CheckCircle2,
  Info,
  Eye,
  UsersRound,
  Pencil,
} from 'lucide-react'

const PROFILE_KEY = 'clubsphere-demo-club-profile'

const defaultProfile = {
  clubName: '',
  category: '',
  tagline: '',
  description: '',
  department: '',
  foundedYear: '',
  email: '',
  phone: '',
  website: '',
  instagram: '',
  linkedin: '',
  presidentName: '',
  meetingDay: '',
  meetingTime: '',
  venue: '',
  logoUrl: '',
  coverUrl: '',
  membershipOpen: true,
}

function loadProfile() {
  try {
    const saved = localStorage.getItem(PROFILE_KEY)

    if (!saved) return defaultProfile

    return {
      ...defaultProfile,
      ...JSON.parse(saved),
    }
  } catch {
    return defaultProfile
  }
}

function ProfileField({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = 'text',
  required = false,
}) {
  return (
    <div className="club-profile-field">
      <label htmlFor={name}>
        {label}
        {required && <span className="club-profile-required"> *</span>}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
      />
    </div>
  )
}

export default function ClubProfile() {
  const [profile, setProfile] = useState(loadProfile)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target

    setProfile(previous => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))

    setMessage('')
  }

  const showMessage = (text, type = 'success') => {
    setMessage(text)
    setMessageType(type)
  }

  const handleSave = (event) => {
    event.preventDefault()

    if (!profile.clubName.trim()) {
      showMessage('Please enter your club name.', 'error')
      return
    }

    if (!profile.category) {
      showMessage('Please select a club category.', 'error')
      return
    }

    if (!profile.description.trim()) {
      showMessage('Please enter a club description.', 'error')
      return
    }

    if (!profile.department.trim()) {
      showMessage('Please enter your department.', 'error')
      return
    }

    if (
      profile.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)
    ) {
      showMessage('Please enter a valid email address.', 'error')
      return
    }

    if (
      profile.foundedYear &&
      (
        !/^\d{4}$/.test(profile.foundedYear) ||
        Number(profile.foundedYear) < 1900 ||
        Number(profile.foundedYear) > new Date().getFullYear()
      )
    ) {
      showMessage('Please enter a valid founding year.', 'error')
      return
    }

    const urlFields = [
      ['Website', profile.website],
      ['Instagram', profile.instagram],
      ['LinkedIn', profile.linkedin],
      ['Logo URL', profile.logoUrl],
      ['Cover image URL', profile.coverUrl],
    ]

    for (const [label, value] of urlFields) {
      if (!value.trim()) continue

      try {
        const parsed = new URL(value)

        if (!['http:', 'https:'].includes(parsed.protocol)) {
          throw new Error('Invalid protocol')
        }
      } catch {
        showMessage(`${label} must be a valid HTTP or HTTPS URL.`, 'error')
        return
      }
    }

    try {
      const cleanedProfile = Object.fromEntries(
        Object.entries(profile).map(([key, value]) => [
          key,
          typeof value === 'string' ? value.trim() : value,
        ])
      )

      localStorage.setItem(
        PROFILE_KEY,
        JSON.stringify(cleanedProfile)
      )

      setProfile(cleanedProfile)
      showMessage('Club profile saved successfully!')
    } catch {
      showMessage(
        'Unable to save profile. Please check your browser storage.',
        'error'
      )
    }
  }

  const handleReset = () => {
    const confirmed = window.confirm(
      'Are you sure you want to reset your club profile? This will remove the saved profile details.'
    )

    if (!confirmed) return

    try {
      localStorage.removeItem(PROFILE_KEY)
      setProfile(defaultProfile)
      showMessage('Club profile has been reset.')
    } catch {
      showMessage('Unable to reset the profile.', 'error')
    }
  }

  const getInitials = () => {
    return profile.clubName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(word => word[0].toUpperCase())
      .join('')
  }

  const completionFields = [
    profile.clubName,
    profile.category,
    profile.tagline,
    profile.description,
    profile.department,
    profile.email,
    profile.presidentName,
    profile.meetingDay,
    profile.venue,
  ]

  const completedFields = completionFields.filter(
    value => String(value || '').trim()
  ).length

  const completionPercentage = Math.round(
    (completedFields / completionFields.length) * 100
  )

  return (
    <div className="club-profile-page">

      {/* PAGE HEADER */}

      <div className="club-profile-header">
        <div>
          <div className="club-profile-eyebrow">
            <Building2 size={15} />
            CLUB ADMINISTRATION
          </div>

          <h1>Club Profile</h1>

          <p>
            Manage your club information, contact details and public identity.
          </p>
        </div>

        <div className="club-profile-header-icon">
          <Building2 size={27} />
        </div>
      </div>


      {/* PROFILE COMPLETION */}

      <div className="club-profile-completion">
        <div className="club-profile-completion-top">
          <div>
            <h3>Profile Completion</h3>
            <p>Complete your club information to improve its visibility.</p>
          </div>

          <strong>{completionPercentage}%</strong>
        </div>

        <div className="club-profile-progress">
          <div
            style={{ width: `${completionPercentage}%` }}
          />
        </div>

        <small>
          {completedFields} of {completionFields.length} important fields completed
        </small>
      </div>


      {/* MAIN CONTENT */}

      <div className="club-profile-layout">

        {/* EDIT FORM */}

        <main className="club-profile-form-card">

          <div className="club-profile-card-heading">
            <div className="club-profile-heading-icon">
              <Pencil size={19} />
            </div>

            <div>
              <h2>Edit Club Information</h2>
              <p>Update the details displayed on your club page.</p>
            </div>
          </div>

          <form onSubmit={handleSave}>

            {/* BASIC INFORMATION */}

            <section className="club-profile-section">

              <div className="club-profile-section-heading">
                <Building2 size={19} />
                <h3>Basic Information</h3>
              </div>

              <div className="club-profile-grid">

                <ProfileField
                  label="Club Name"
                  name="clubName"
                  value={profile.clubName}
                  onChange={handleChange}
                  placeholder="Enter your club name"
                  required
                />

                <div className="club-profile-field">
                  <label htmlFor="category">
                    Club Category <span className="club-profile-required">*</span>
                  </label>

                  <select
                    id="category"
                    name="category"
                    value={profile.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select category</option>
                    <option value="Technical">Technical</option>
                    <option value="Cultural">Cultural</option>
                    <option value="Sports">Sports</option>
                    <option value="Social Service">Social Service</option>
                    <option value="Entrepreneurship">Entrepreneurship</option>
                    <option value="Arts and Photography">Arts and Photography</option>
                    <option value="Literary">Literary</option>
                    <option value="Environmental">Environmental</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <ProfileField
                  label="Tagline"
                  name="tagline"
                  value={profile.tagline}
                  onChange={handleChange}
                  placeholder="Your club's tagline"
                />

                <ProfileField
                  label="Department"
                  name="department"
                  value={profile.department}
                  onChange={handleChange}
                  placeholder="Enter department"
                  required
                />

                <ProfileField
                  label="Founded Year"
                  name="foundedYear"
                  value={profile.foundedYear}
                  onChange={handleChange}
                  placeholder="e.g. 2022"
                />

                <ProfileField
                  label="Club President"
                  name="presidentName"
                  value={profile.presidentName}
                  onChange={handleChange}
                  placeholder="Enter president's name"
                />

              </div>

              <div className="club-profile-field">
                <label htmlFor="description">
                  Club Description <span className="club-profile-required">*</span>
                </label>

                <textarea
                  id="description"
                  name="description"
                  rows={5}
                  value={profile.description}
                  onChange={handleChange}
                  placeholder="Describe your club, its activities, objectives and achievements..."
                  required
                />

                <small>
                  Explain what your club does and what students can gain by joining.
                </small>
              </div>

            </section>


            {/* CONTACT INFORMATION */}

            <section className="club-profile-section">

              <div className="club-profile-section-heading">
                <Mail size={19} />
                <h3>Contact Information</h3>
              </div>

              <div className="club-profile-grid">

                <ProfileField
                  label="Official Email"
                  name="email"
                  type="email"
                  value={profile.email}
                  onChange={handleChange}
                  placeholder="club@college.edu"
                />

                <ProfileField
                  label="Contact Number"
                  name="phone"
                  type="tel"
                  value={profile.phone}
                  onChange={handleChange}
                  placeholder="Enter contact number"
                />

                <ProfileField
                  label="Website URL"
                  name="website"
                  value={profile.website}
                  onChange={handleChange}
                  placeholder="https://example.com"
                />

                <ProfileField
                  label="Instagram URL"
                  name="instagram"
                  value={profile.instagram}
                  onChange={handleChange}
                  placeholder="https://instagram.com/yourclub"
                />

                <ProfileField
                  label="LinkedIn URL"
                  name="linkedin"
                  value={profile.linkedin}
                  onChange={handleChange}
                  placeholder="https://linkedin.com/company/yourclub"
                />

              </div>

            </section>


            {/* MEETING INFORMATION */}

            <section className="club-profile-section">

              <div className="club-profile-section-heading">
                <CalendarDays size={19} />
                <h3>Meeting Information</h3>
              </div>

              <div className="club-profile-grid">

                <div className="club-profile-field">
                  <label htmlFor="meetingDay">Meeting Day</label>

                  <select
                    id="meetingDay"
                    name="meetingDay"
                    value={profile.meetingDay}
                    onChange={handleChange}
                  >
                    <option value="">Select day</option>
                    <option value="Monday">Monday</option>
                    <option value="Tuesday">Tuesday</option>
                    <option value="Wednesday">Wednesday</option>
                    <option value="Thursday">Thursday</option>
                    <option value="Friday">Friday</option>
                    <option value="Saturday">Saturday</option>
                    <option value="Sunday">Sunday</option>
                    <option value="Flexible">Flexible</option>
                  </select>
                </div>

                <ProfileField
                  label="Meeting Time"
                  name="meetingTime"
                  type="time"
                  value={profile.meetingTime}
                  onChange={handleChange}
                />

                <ProfileField
                  label="Meeting Venue"
                  name="venue"
                  value={profile.venue}
                  onChange={handleChange}
                  placeholder="e.g. Seminar Hall 2"
                />

              </div>

            </section>


            {/* BRANDING */}

            <section className="club-profile-section">

              <div className="club-profile-section-heading">
                <Camera size={19} />
                <h3>Club Branding</h3>
              </div>

              <div className="club-profile-grid">

                <ProfileField
                  label="Club Logo Image URL"
                  name="logoUrl"
                  value={profile.logoUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/logo.png"
                />

                <ProfileField
                  label="Cover Image URL"
                  name="coverUrl"
                  value={profile.coverUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/cover.jpg"
                />

              </div>

              <div className="club-profile-info">
                <Info size={17} />
                <p>
                  Provide publicly accessible image URLs. The images will appear
                  in the club profile preview.
                </p>
              </div>

            </section>


            {/* MEMBERSHIP */}

            <section className="club-profile-section">

              <div className="club-profile-section-heading">
                <UsersRound size={19} />
                <h3>Membership Availability</h3>
              </div>

              <label className="club-profile-membership-toggle">
                <div>
                  <strong>Open Membership</strong>
                  <p>
                    Allow students to discover and apply to join your club.
                  </p>
                </div>

                <input
                  type="checkbox"
                  name="membershipOpen"
                  checked={profile.membershipOpen}
                  onChange={handleChange}
                />

              </label>

            </section>


            {/* FORM ACTIONS */}

            <div className="club-profile-actions">

              {message && (
                <div
                  className={`club-profile-message ${messageType}`}
                  role="status"
                >
                  <CheckCircle2 size={17} />
                  {message}
                </div>
              )}

              <div className="club-profile-action-buttons">

                <button
                  type="button"
                  className="club-profile-reset-btn"
                  onClick={handleReset}
                >
                  <RotateCcw size={16} />
                  Reset
                </button>

                <button
                  type="submit"
                  className="club-profile-save-btn"
                >
                  <Save size={17} />
                  Save Profile
                </button>

              </div>

            </div>

          </form>

        </main>


        {/* LIVE PROFILE PREVIEW */}

        <aside className="club-profile-preview-card">

          <div className="club-profile-preview-heading">
            <Eye size={18} />
            <h3>Live Preview</h3>
          </div>

          <div className="club-profile-preview-cover">
            {profile.coverUrl && (
              <img
                src={profile.coverUrl}
                alt="Club cover"
              />
            )}
          </div>

          <div className="club-profile-preview-content">

            <div className="club-profile-preview-logo">
              {profile.logoUrl ? (
                <img
                  src={profile.logoUrl}
                  alt="Club logo"
                />
              ) : (
                <span>{getInitials() || 'CS'}</span>
              )}
            </div>

            <div className="club-profile-preview-title">
              <h2>
                {profile.clubName || 'Your Club Name'}
              </h2>

              <span>
                {profile.category || 'Club Category'}
              </span>
            </div>

            {profile.tagline && (
              <p className="club-profile-preview-tagline">
                {profile.tagline}
              </p>
            )}

            <p className="club-profile-preview-description">
              {profile.description ||
                'Your club description will appear here. Add information about your club and its activities.'}
            </p>

            <div className="club-profile-preview-divider" />

            <div className="club-profile-preview-detail">
              <Building2 size={16} />
              <span>{profile.department || 'Department not added'}</span>
            </div>

            <div className="club-profile-preview-detail">
              <UserRound size={16} />
              <span>{profile.presidentName || 'President not added'}</span>
            </div>

            <div className="club-profile-preview-detail">
              <Mail size={16} />
              <span>{profile.email || 'Email not added'}</span>
            </div>

            <div className="club-profile-preview-detail">
              <Phone size={16} />
              <span>{profile.phone || 'Phone not added'}</span>
            </div>

            <div className="club-profile-preview-detail">
              <MapPin size={16} />
              <span>{profile.venue || 'Venue not added'}</span>
            </div>

            <div className="club-profile-preview-detail">
              <CalendarDays size={16} />
              <span>
                {profile.meetingDay || 'Meeting day not added'}
                {profile.meetingTime ? ` • ${profile.meetingTime}` : ''}
              </span>
            </div>

            {profile.foundedYear && (
              <div className="club-profile-preview-detail">
                <CalendarDays size={16} />
                <span>Established {profile.foundedYear}</span>
              </div>
            )}

            <div className="club-profile-preview-status">
              <span
                className={
                  profile.membershipOpen
                    ? 'club-profile-status-open'
                    : 'club-profile-status-closed'
                }
              >
                {profile.membershipOpen
                  ? 'Membership Open'
                  : 'Membership Closed'}
              </span>
            </div>

            <div className="club-profile-preview-links">
              {profile.website && (
                <a
                  href={profile.website}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Club website"
                >
                  <Globe size={17} />
                </a>
              )}

              {profile.instagram && (
                <a
                  href={profile.instagram}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                >
                  <Camera size={17} />
                </a>
              )}

              {profile.linkedin && (
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                >
                  <Globe size={17} />
                </a>
              )}
            </div>

          </div>

        </aside>

      </div>

      <div className="club-profile-bottom-note">
        <Info size={15} />
        Your profile changes are stored in this browser when you save.
      </div>

    </div>
  )
}
