
import { useState } from 'react'

import {
  UserRound,
  Mail,
  Phone,
  IdCard,
  Building2,
  CalendarDays,
  Camera,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ShieldCheck,
  BookOpen,
  Pencil,
} from 'lucide-react'

// ==========================================
// LOCAL STORAGE KEYS
// ==========================================

const PROFILE_KEY = 'clubsphere-demo-student-profile'
const STUDENT_KEY = 'clubsphere-demo-student-email'

// ==========================================
// DEFAULT PROFILE
// ==========================================

function getDefaultProfile() {
  let email = ''

  try {
    email = localStorage.getItem(STUDENT_KEY) || ''
  } catch (error) {
    console.error('Unable to read student email:', error)
  }

  return {
    fullName: '',
    email,
    rollNumber: '',
    department: '',
    academicYear: 'II Year',
    phone: '',
    bio: '',
    avatarUrl: '',
    interestsText: '',
  }
}

// ==========================================
// LOAD PROFILE
// ==========================================

function loadProfile() {
  const defaults = getDefaultProfile()

  try {
    const saved = localStorage.getItem(PROFILE_KEY)

    if (!saved) {
      return defaults
    }

    const parsed = JSON.parse(saved)

    if (
      !parsed ||
      typeof parsed !== 'object' ||
      Array.isArray(parsed)
    ) {
      return defaults
    }

    const interests = Array.isArray(parsed.interests)
      ? parsed.interests.join(', ')
      : String(parsed.interestsText || '')

    return {
      ...defaults,
      fullName: String(parsed.fullName || ''),
      email: String(parsed.email || defaults.email),
      rollNumber: String(parsed.rollNumber || ''),
      department: String(parsed.department || ''),
      academicYear: String(parsed.academicYear || 'II Year'),
      phone: String(parsed.phone || ''),
      bio: String(parsed.bio || ''),
      avatarUrl: String(parsed.avatarUrl || ''),
      interestsText: interests,
    }
  } catch (error) {
    console.error('Unable to load student profile:', error)
    return defaults
  }
}

// ==========================================
// PROFILE COMPLETION
// ==========================================

function calculateCompletion(profile) {
  const fields = [
    profile.fullName,
    profile.email,
    profile.rollNumber,
    profile.department,
    profile.academicYear,
    profile.phone,
    profile.bio,
    profile.avatarUrl,
    profile.interestsText,
  ]

  const completed = fields.filter(
    value => String(value || '').trim() !== ''
  ).length

  return Math.round((completed / fields.length) * 100)
}

// ==========================================
// MAIN STUDENT PROFILE COMPONENT
// ==========================================

export default function StudentProfile() {

  // ========================================
  // STATE
  // ========================================

  const [formData, setFormData] = useState(loadProfile)

  const [notice, setNotice] = useState('')

  const [noticeType, setNoticeType] = useState('success')

  const [formError, setFormError] = useState('')

  // ========================================
  // PROFILE COMPLETION
  // ========================================

  const completion = calculateCompletion(formData)

  // ========================================
  // PROFILE INTERESTS
  // ========================================

  const interests = formData.interestsText
    .split(',')
    .map(item => item.trim())
    .filter(Boolean)

  // ========================================
  // HANDLE INPUT
  // ========================================

  const handleChange = event => {
    const { name, value } = event.target

    setFormData(previous => ({
      ...previous,
      [name]: value,
    }))

    setFormError('')
  }

  // ========================================
  // SHOW NOTICE
  // ========================================

  const showMessage = (message, type = 'success') => {
    setNotice(message)
    setNoticeType(type)
  }

  // ========================================
  // VALIDATE PROFILE
  // ========================================

  const validateProfile = () => {
    if (formData.fullName.trim().length < 2) {
      return 'Please enter your full name.'
    }

    if (!formData.email.trim()) {
      return 'Please enter your college email.'
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(formData.email.trim())) {
      return 'Please enter a valid email address.'
    }

    if (!formData.rollNumber.trim()) {
      return 'Please enter your roll number.'
    }

    if (!formData.department) {
      return 'Please select your department.'
    }

    if (!formData.academicYear) {
      return 'Please select your academic year.'
    }

    if (formData.phone.trim()) {
      const phonePattern = /^\+?[0-9\s()-]{7,18}$/

      if (!phonePattern.test(formData.phone.trim())) {
        return 'Please enter a valid phone number.'
      }
    }

    if (
      formData.avatarUrl.trim() &&
      !/^https?:\/\/.+/i.test(formData.avatarUrl.trim())
    ) {
      return 'Profile image must be a valid HTTP or HTTPS URL.'
    }

    if (formData.bio.length > 300) {
      return 'Your bio cannot exceed 300 characters.'
    }

    return ''
  }

  // ========================================
  // SAVE PROFILE
  // ========================================

  const handleSave = event => {
    event.preventDefault()

    const error = validateProfile()

    if (error) {
      setFormError(error)
      return
    }

    const cleanedProfile = {
      fullName: formData.fullName.trim(),
      email: formData.email.trim().toLowerCase(),
      rollNumber: formData.rollNumber.trim(),
      department: formData.department,
      academicYear: formData.academicYear,
      phone: formData.phone.trim(),
      bio: formData.bio.trim(),
      avatarUrl: formData.avatarUrl.trim(),
      interests: interests,
      updatedAt: new Date().toISOString(),
    }

    try {
      localStorage.setItem(
        PROFILE_KEY,
        JSON.stringify(cleanedProfile)
      )

      // Update the email used by student event registration
      // and targeted student notifications.

      localStorage.setItem(
        STUDENT_KEY,
        cleanedProfile.email
      )

      showMessage('Your student profile has been saved successfully.')
      setFormError('')
    } catch (error) {
      console.error('Unable to save student profile:', error)

      showMessage(
        'Unable to save your profile. Check browser storage.',
        'error'
      )
    }
  }

  // ========================================
  // RESET UNSAVED CHANGES
  // ========================================

  const handleReset = () => {
    const confirmed = window.confirm(
      'Discard your unsaved changes?'
    )

    if (!confirmed) return

    setFormData(loadProfile())
    setFormError('')
    setNotice('Your saved profile has been restored.')
    setNoticeType('success')
  }

  // ========================================
  // REMOVE PROFILE IMAGE
  // ========================================

  const removeImage = () => {
    setFormData(previous => ({
      ...previous,
      avatarUrl: '',
    }))
  }

  // ========================================
  // MAIN USER INTERFACE
  // ========================================

  return (
    <div className="student-profile-page">

      {/* ==================================
          PAGE HEADER
      ================================== */}

      <div className="student-profile-header">

        <div>
          <span className="overview-eyebrow">
            STUDENT ACCOUNT
          </span>

          <h1>My Profile</h1>

          <p>
            Manage your personal details and campus profile.
          </p>
        </div>

        <div className="student-profile-header-icon">
          <UserRound size={28} />
        </div>

      </div>

      {/* ==================================
          NOTICE
      ================================== */}

      {notice && (

        <div
          className={`student-profile-notice ${noticeType}`}
          role="status"
        >

          {noticeType === 'success'
            ? <CheckCircle2 size={17} />
            : <AlertCircle size={17} />}

          <span>{notice}</span>

          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="Dismiss notification"
          >
            <AlertCircle size={15} />
          </button>

        </div>
      )}

      {/* ==================================
          PROFILE COMPLETION
      ================================== */}

      <section className="student-profile-completion">

        <div className="student-profile-completion-top">

          <div className="student-profile-completion-icon">
            <Sparkles size={21} />
          </div>

          <div className="student-profile-completion-text">

            <h2>Profile Completion</h2>

            <p>
              Complete your details to build your campus identity.
            </p>

          </div>

          <strong>{completion}%</strong>

        </div>

        <div className="student-profile-progress">

          <span
            style={{
              width: `${completion}%`,
            }}
          />

        </div>

        <p className="student-profile-completion-hint">
          {completion === 100
            ? 'Your profile is complete!'
            : 'Add your missing information to improve your profile.'}
        </p>

      </section>

      {/* ==================================
          MAIN PROFILE LAYOUT
      ================================== */}

      <div className="student-profile-layout">

        {/* LEFT PROFILE CARD */}

        <aside className="student-profile-sidebar">

          <div className="student-profile-card">

            <div className="student-profile-avatar-area">

              <div className="student-profile-avatar">

                {formData.avatarUrl ? (

                  <img
                    src={formData.avatarUrl}
                    alt="Student profile"
                  />

                ) : (

                  <UserRound size={43} />

                )}

              </div>

              <span className="student-profile-avatar-status" />

            </div>

            <h2>
              {formData.fullName || 'Your Name'}
            </h2>

            <p className="student-profile-email">
              {formData.email || 'your.email@college.edu'}
            </p>

            <span className="student-profile-year-badge">
              {formData.academicYear || 'Academic Year'}
            </span>

            <div className="student-profile-divider" />

            {/* QUICK DETAILS */}

            <div className="student-profile-quick-details">

              <div>
                <Building2 size={16} />

                <span>
                  {formData.department || 'Department not selected'}
                </span>
              </div>

              <div>
                <IdCard size={16} />

                <span>
                  {formData.rollNumber || 'Roll number not added'}
                </span>
              </div>

              <div>
                <Phone size={16} />

                <span>
                  {formData.phone || 'Phone not added'}
                </span>
              </div>

            </div>

            <div className="student-profile-divider" />

            {/* INTERESTS */}

            <div className="student-profile-interest-section">

              <h3>My Interests</h3>

              <div className="student-profile-interest-list">

                {interests.length > 0 ? (

                  interests.map((interest, index) => (
                    <span key={`${interest}-${index}`}>
                      {interest}
                    </span>
                  ))

                ) : (

                  <p>Add interests in the form.</p>

                )}

              </div>

            </div>

            <div className="student-profile-card-footer">

              <ShieldCheck size={16} />

              <span>Student profile preview</span>

            </div>

          </div>

        </aside>

        {/* RIGHT EDIT FORM */}

        <section className="student-profile-form-section">

          <div className="student-profile-form-heading">

            <div>
              <span className="overview-eyebrow">
                PERSONAL INFORMATION
              </span>

              <h2>Edit Your Profile</h2>

              <p>
                Update the details shown in your student profile.
              </p>
            </div>

            <Pencil size={21} />

          </div>

          {/* FORM ERROR */}

          {formError && (

            <div className="student-profile-form-error">

              <AlertCircle size={16} />

              {formError}

            </div>
          )}

          <form onSubmit={handleSave}>

            {/* PROFILE IMAGE */}

            <div className="student-profile-image-section">

              <div className="student-profile-image-preview">

                {formData.avatarUrl ? (

                  <img
                    src={formData.avatarUrl}
                    alt="Profile preview"
                  />

                ) : (

                  <UserRound size={30} />

                )}

              </div>

              <div className="student-profile-image-controls">

                <strong>Profile Image</strong>

                <p>
                  Add a public image URL to display your profile picture.
                </p>

                <label className="student-profile-form-label">

                  <span>
                    <Camera size={15} />
                    Image URL
                  </span>

                  <input
                    type="url"
                    name="avatarUrl"
                    value={formData.avatarUrl}
                    onChange={handleChange}
                    placeholder="https://example.com/profile.jpg"
                  />

                </label>

                {formData.avatarUrl && (

                  <button
                    type="button"
                    className="student-profile-remove-image"
                    onClick={removeImage}
                  >
                    Remove Image
                  </button>

                )}

              </div>

            </div>

            <div className="student-profile-divider" />

            {/* FULL NAME AND EMAIL */}

            <div className="student-profile-form-grid">

              <label className="student-profile-form-label">

                <span>
                  <UserRound size={15} />
                  Full Name *
                </span>

                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  maxLength={100}
                  required
                />

              </label>

              <label className="student-profile-form-label">

                <span>
                  <Mail size={15} />
                  College Email *
                </span>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="student@college.edu"
                  maxLength={150}
                  required
                />

              </label>

              {/* ROLL NUMBER AND PHONE */}

              <label className="student-profile-form-label">

                <span>
                  <IdCard size={15} />
                  Roll Number *
                </span>

                <input
                  type="text"
                  name="rollNumber"
                  value={formData.rollNumber}
                  onChange={handleChange}
                  placeholder="Enter roll number"
                  maxLength={40}
                  required
                />

              </label>

              <label className="student-profile-form-label">

                <span>
                  <Phone size={15} />
                  Phone Number
                </span>

                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  maxLength={18}
                />

              </label>

              {/* DEPARTMENT */}

              <label className="student-profile-form-label">

                <span>
                  <Building2 size={15} />
                  Department *
                </span>

                <select
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  required
                >

                  <option value="">
                    Select department
                  </option>

                  <option value="Computer Science and Engineering">
                    Computer Science and Engineering
                  </option>

                  <option value="Information Technology">
                    Information Technology
                  </option>

                  <option value="Artificial Intelligence and Data Science">
                    Artificial Intelligence and Data Science
                  </option>

                  <option value="Electronics and Communication Engineering">
                    Electronics and Communication Engineering
                  </option>

                  <option value="Electrical and Electronics Engineering">
                    Electrical and Electronics Engineering
                  </option>

                  <option value="Mechanical Engineering">
                    Mechanical Engineering
                  </option>

                  <option value="Civil Engineering">
                    Civil Engineering
                  </option>

                  <option value="Other">
                    Other
                  </option>

                </select>

              </label>

              {/* ACADEMIC YEAR */}

              <label className="student-profile-form-label">

                <span>
                  <CalendarDays size={15} />
                  Academic Year *
                </span>

                <select
                  name="academicYear"
                  value={formData.academicYear}
                  onChange={handleChange}
                  required
                >

                  <option value="I Year">I Year</option>
                  <option value="II Year">II Year</option>
                  <option value="III Year">III Year</option>
                  <option value="IV Year">IV Year</option>

                </select>

              </label>

            </div>

            {/* BIO */}

            <label className="student-profile-form-label student-profile-bio">

              <span>
                <BookOpen size={15} />
                About Me
              </span>

              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                placeholder="Write a short introduction about yourself, your skills and interests..."
                rows={4}
                maxLength={300}
              />

              <small>
                {formData.bio.length}/300 characters
              </small>

            </label>

            {/* INTERESTS */}

            <label className="student-profile-form-label student-profile-interests-field">

              <span>
                <Sparkles size={15} />
                Interests and Skills
              </span>

              <input
                type="text"
                name="interestsText"
                value={formData.interestsText}
                onChange={handleChange}
                placeholder="Web Development, Photography, AI, Design"
                maxLength={250}
              />

              <small>
                Separate multiple interests using commas.
              </small>

            </label>

            {/* FORM ACTIONS */}

            <div className="student-profile-form-actions">

              <button
                type="button"
                className="student-profile-reset-button"
                onClick={handleReset}
              >
                <RotateCcw size={16} />
                Reset Changes
              </button>

              <button
                type="submit"
                className="student-profile-save-button"
              >
                <Save size={17} />
                Save Profile
              </button>

            </div>

          </form>

        </section>

      </div>

      {/* FOOTER */}

      <div className="student-profile-footer">

        <ShieldCheck size={16} />

        <span>
          Your demo profile is saved in this browser.
          Secure account management will be connected through the backend.
        </span>

      </div>

    </div>
  )
}
