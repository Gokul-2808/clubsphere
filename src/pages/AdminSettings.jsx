
import { useState } from 'react'
import {
  Settings,
  Globe,
  ShieldCheck,
  Bell,
  Users,
  Wrench,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Info,
  Lock,
  Mail,
  
  X,
} from 'lucide-react'

// ============================================
// STORAGE
// ============================================

const SETTINGS_KEY = 'clubsphere-demo-admin-settings'

const DEFAULT_SETTINGS = {
  general: {
    platformName: 'ClubSphere',
    tagline: 'Your Campus. Your Community. Your Sphere.',
    description: 'A unified campus club and event management platform.',
    supportEmail: 'support@clubsphere.demo',
    timezone: 'Asia/Kolkata',
    academicYear: '2026-2027',
  },

  access: {
    studentRegistration: true,
    clubApplications: true,
    eventRegistration: true,
    publicClubDirectory: true,
    publicEventDirectory: true,
    requireEmailVerification: false,
  },

  notifications: {
    membershipUpdates: true,
    eventReminders: true,
    announcements: true,
    adminAlerts: true,
    weeklySummary: false,
  },

  security: {
    sessionTimeout: '30',
    strongPassword: true,
    loginAlerts: true,
    allowMultipleSessions: false,
  },

  maintenance: {
    maintenanceMode: false,
    maintenanceMessage:
      'ClubSphere is temporarily unavailable for scheduled maintenance. Please try again later.',
    showMaintenanceNotice: true,
  },
}

// ============================================
// LOAD SETTINGS
// ============================================

function loadSettings() {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY)

    if (!saved) return DEFAULT_SETTINGS

    const parsed = JSON.parse(saved)

    return {
      general: {
        ...DEFAULT_SETTINGS.general,
        ...(parsed.general || {}),
      },
      access: {
        ...DEFAULT_SETTINGS.access,
        ...(parsed.access || {}),
      },
      notifications: {
        ...DEFAULT_SETTINGS.notifications,
        ...(parsed.notifications || {}),
      },
      security: {
        ...DEFAULT_SETTINGS.security,
        ...(parsed.security || {}),
      },
      maintenance: {
        ...DEFAULT_SETTINGS.maintenance,
        ...(parsed.maintenance || {}),
      },
    }
  } catch (error) {
    console.error('Unable to load admin settings:', error)
    return DEFAULT_SETTINGS
  }
}

// ============================================
// SETTING TOGGLE
// ============================================

function SettingToggle({
  title,
  description,
  checked,
  onChange,
  disabled = false,
}) {
  return (
    <div className={`as-setting-row ${disabled ? 'disabled' : ''}`}>
      <div className="as-setting-copy">
        <strong>{title}</strong>
        <p>{description}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        disabled={disabled}
        className={`as-toggle ${checked ? 'active' : ''}`}
        onClick={() => onChange(!checked)}
      >
        <span />
      </button>
    </div>
  )
}

// ============================================
// SECTION HEADER
// ============================================

function SectionHeading({ title, description }) {
  return (
    <div className="as-section-heading">
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  )
}

// ============================================
// MAIN COMPONENT
// ============================================

export default function AdminSettings() {
  const [settings, setSettings] = useState(loadSettings)
  const [activeTab, setActiveTab] = useState('general')
  const [notice, setNotice] = useState('')
  const [noticeType, setNoticeType] = useState('success')
  const [showResetModal, setShowResetModal] = useState(false)

  // ==========================================
  // UPDATE NESTED SETTINGS
  // ==========================================

  function updateSetting(section, field, value) {
    setSettings(previous => ({
      ...previous,
      [section]: {
        ...previous[section],
        [field]: value,
      },
    }))

    setNotice('')
  }

  // ==========================================
  // SAVE SETTINGS
  // ==========================================

  function saveSettings(event) {
    event.preventDefault()

    if (!settings.general.platformName.trim()) {
      setNoticeType('error')
      setNotice('Platform name is required.')
      return
    }

    if (
      settings.general.supportEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        settings.general.supportEmail
      )
    ) {
      setNoticeType('error')
      setNotice('Enter a valid support email address.')
      return
    }

    try {
      localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify(settings)
      )

      setNoticeType('success')
      setNotice('System settings saved successfully.')
    } catch (error) {
      console.error('Unable to save admin settings:', error)
      setNoticeType('error')
      setNotice('Unable to save settings in browser storage.')
    }
  }

  // ==========================================
  // RESET SETTINGS
  // ==========================================

  function resetSettings() {
    try {
      localStorage.removeItem(SETTINGS_KEY)
      setSettings(DEFAULT_SETTINGS)
      setNoticeType('success')
      setNotice('Default settings restored.')
    } catch (error) {
      console.error('Unable to reset settings:', error)
      setNoticeType('error')
      setNotice('Unable to restore default settings.')
    }

    setShowResetModal(false)
  }

  // ==========================================
  // TABS
  // ==========================================

  const tabs = [
    { id: 'general', label: 'General', icon: Globe },
    { id: 'access', label: 'Access Control', icon: Users },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: ShieldCheck },
    { id: 'maintenance', label: 'Maintenance', icon: Wrench },
  ]

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="admin-settings-page">

      {/* HEADER */}

      <div className="as-header">
        <div>
          <div className="as-eyebrow">
            <Settings size={15} />
            SUPER ADMIN
          </div>

          <h1>System Settings</h1>

          <p>
            Configure platform preferences, access and security controls.
          </p>
        </div>

        <div className="as-header-actions">
          <button
            type="button"
            className="as-reset-btn"
            onClick={() => setShowResetModal(true)}
          >
            <RotateCcw size={16} />
            Restore Defaults
          </button>

          <button
            type="button"
            className="as-save-btn"
            onClick={saveSettings}
          >
            <Save size={16} />
            Save Changes
          </button>
        </div>
      </div>

      {/* NOTICE */}

      {notice && (
        <div className={`as-notice ${noticeType}`}>
          {noticeType === 'success' ? (
            <CheckCircle2 size={17} />
          ) : (
            <AlertTriangle size={17} />
          )}

          <span>{notice}</span>

          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="Dismiss message"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* SETTINGS LAYOUT */}

      <div className="as-layout">

        {/* SIDEBAR */}

        <aside className="as-sidebar">
          <div className="as-sidebar-title">
            SETTINGS MENU
          </div>

          {tabs.map(tab => {
            const Icon = tab.icon

            return (
              <button
                type="button"
                key={tab.id}
                className={`as-tab ${
                  activeTab === tab.id ? 'active' : ''
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={18} />
                <span>{tab.label}</span>
              </button>
            )
          })}

          <div className="as-sidebar-note">
            <Info size={16} />
            <p>
              Changes are stored locally in this browser.
            </p>
          </div>
        </aside>

        {/* SETTINGS CONTENT */}

        <main className="as-content">

          <form onSubmit={saveSettings}>

            {/* GENERAL */}

            {activeTab === 'general' && (
              <section className="as-section">
                <SectionHeading
                  title="General Configuration"
                  description="Manage your platform identity and basic information."
                />

                <div className="as-form-grid">

                  <div className="as-field">
                    <label htmlFor="as-platform-name">
                      Platform Name *
                    </label>

                    <input
                      id="as-platform-name"
                      type="text"
                      value={settings.general.platformName}
                      onChange={event =>
                        updateSetting(
                          'general',
                          'platformName',
                          event.target.value
                        )
                      }
                      required
                    />
                  </div>

                  <div className="as-field">
                    <label htmlFor="as-academic-year">
                      Academic Year
                    </label>

                    <input
                      id="as-academic-year"
                      type="text"
                      value={settings.general.academicYear}
                      onChange={event =>
                        updateSetting(
                          'general',
                          'academicYear',
                          event.target.value
                        )
                      }
                      placeholder="2026-2027"
                    />
                  </div>

                  <div className="as-field as-full">
                    <label htmlFor="as-tagline">
                      Platform Tagline
                    </label>

                    <input
                      id="as-tagline"
                      type="text"
                      value={settings.general.tagline}
                      onChange={event =>
                        updateSetting(
                          'general',
                          'tagline',
                          event.target.value
                        )
                      }
                    />
                  </div>

                  <div className="as-field as-full">
                    <label htmlFor="as-description">
                      Platform Description
                    </label>

                    <textarea
                      id="as-description"
                      rows="4"
                      value={settings.general.description}
                      onChange={event =>
                        updateSetting(
                          'general',
                          'description',
                          event.target.value
                        )
                      }
                    />
                  </div>

                  <div className="as-field">
                    <label htmlFor="as-support-email">
                      Support Email
                    </label>

                    <div className="as-input-icon">
                      <Mail size={16} />

                      <input
                        id="as-support-email"
                        type="email"
                        value={settings.general.supportEmail}
                        onChange={event =>
                          updateSetting(
                            'general',
                            'supportEmail',
                            event.target.value
                          )
                        }
                      />
                    </div>
                  </div>

                  <div className="as-field">
                    <label htmlFor="as-timezone">
                      Timezone
                    </label>

                    <select
                      id="as-timezone"
                      value={settings.general.timezone}
                      onChange={event =>
                        updateSetting(
                          'general',
                          'timezone',
                          event.target.value
                        )
                      }
                    >
                      <option value="Asia/Kolkata">
                        India Standard Time
                      </option>
                      <option value="UTC">UTC</option>
                      <option value="Asia/Dubai">
                        Gulf Standard Time
                      </option>
                      <option value="Europe/London">
                        London
                      </option>
                      <option value="America/New_York">
                        Eastern Time
                      </option>
                    </select>
                  </div>

                </div>
              </section>
            )}

            {/* ACCESS CONTROL */}

            {activeTab === 'access' && (
              <section className="as-section">
                <SectionHeading
                  title="Access Control"
                  description="Control which platform activities are enabled."
                />

                <div className="as-settings-list">

                  <SettingToggle
                    title="Student Registration"
                    description="Allow new students to register on the platform."
                    checked={settings.access.studentRegistration}
                    onChange={value =>
                      updateSetting('access', 'studentRegistration', value)
                    }
                  />

                  <SettingToggle
                    title="Club Applications"
                    description="Allow students to submit membership applications."
                    checked={settings.access.clubApplications}
                    onChange={value =>
                      updateSetting('access', 'clubApplications', value)
                    }
                  />

                  <SettingToggle
                    title="Event Registration"
                    description="Allow students to register for published events."
                    checked={settings.access.eventRegistration}
                    onChange={value =>
                      updateSetting('access', 'eventRegistration', value)
                    }
                  />

                  <SettingToggle
                    title="Public Club Directory"
                    description="Display approved clubs in the public directory."
                    checked={settings.access.publicClubDirectory}
                    onChange={value =>
                      updateSetting('access', 'publicClubDirectory', value)
                    }
                  />

                  <SettingToggle
                    title="Public Event Directory"
                    description="Display published events to visitors."
                    checked={settings.access.publicEventDirectory}
                    onChange={value =>
                      updateSetting('access', 'publicEventDirectory', value)
                    }
                  />

                  <SettingToggle
                    title="Require Email Verification"
                    description="Require users to verify their email before accessing the platform."
                    checked={settings.access.requireEmailVerification}
                    onChange={value =>
                      updateSetting('access', 'requireEmailVerification', value)
                    }
                  />

                </div>
              </section>
            )}

            {/* NOTIFICATIONS */}

            {activeTab === 'notifications' && (
              <section className="as-section">
                <SectionHeading
                  title="Notification Preferences"
                  description="Configure which platform notifications are enabled."
                />

                <div className="as-settings-list">

                  <SettingToggle
                    title="Membership Updates"
                    description="Notifications about membership applications and decisions."
                    checked={settings.notifications.membershipUpdates}
                    onChange={value =>
                      updateSetting('notifications', 'membershipUpdates', value)
                    }
                  />

                  <SettingToggle
                    title="Event Reminders"
                    description="Reminders about upcoming campus events."
                    checked={settings.notifications.eventReminders}
                    onChange={value =>
                      updateSetting('notifications', 'eventReminders', value)
                    }
                  />

                  <SettingToggle
                    title="Club Announcements"
                    description="Notifications for published club announcements."
                    checked={settings.notifications.announcements}
                    onChange={value =>
                      updateSetting('notifications', 'announcements', value)
                    }
                  />

                  <SettingToggle
                    title="Admin Alerts"
                    description="Administrative alerts for platform activity."
                    checked={settings.notifications.adminAlerts}
                    onChange={value =>
                      updateSetting('notifications', 'adminAlerts', value)
                    }
                  />

                  <SettingToggle
                    title="Weekly Summary"
                    description="Enable a weekly summary of platform activity."
                    checked={settings.notifications.weeklySummary}
                    onChange={value =>
                      updateSetting('notifications', 'weeklySummary', value)
                    }
                  />

                </div>
              </section>
            )}

            {/* SECURITY */}

            {activeTab === 'security' && (
              <section className="as-section">
                <SectionHeading
                  title="Security Settings"
                  description="Configure demonstration security preferences."
                />

                <div className="as-settings-list">

                  <SettingToggle
                    title="Strong Password Policy"
                    description="Set a preference for stronger user passwords."
                    checked={settings.security.strongPassword}
                    onChange={value =>
                      updateSetting('security', 'strongPassword', value)
                    }
                  />

                  <SettingToggle
                    title="Login Alerts"
                    description="Enable a preference for login activity alerts."
                    checked={settings.security.loginAlerts}
                    onChange={value =>
                      updateSetting('security', 'loginAlerts', value)
                    }
                  />

                  <SettingToggle
                    title="Allow Multiple Sessions"
                    description="Allow the same account to use multiple sessions."
                    checked={settings.security.allowMultipleSessions}
                    onChange={value =>
                      updateSetting('security', 'allowMultipleSessions', value)
                    }
                  />

                </div>

                <div className="as-field as-session-field">
                  <label htmlFor="as-session-timeout">
                    Session Timeout
                  </label>

                  <select
                    id="as-session-timeout"
                    value={settings.security.sessionTimeout}
                    onChange={event =>
                      updateSetting(
                        'security',
                        'sessionTimeout',
                        event.target.value
                      )
                    }
                  >
                    <option value="15">15 minutes</option>
                    <option value="30">30 minutes</option>
                    <option value="60">1 hour</option>
                    <option value="120">2 hours</option>
                    <option value="240">4 hours</option>
                  </select>

                  <small>
                    This is a saved preference only; it does not enforce session expiry yet.
                  </small>
                </div>

                <div className="as-info-box">
                  <Lock size={18} />

                  <p>
                    These controls are currently demonstration preferences.
                    Real authentication and security enforcement must be
                    implemented on the backend.
                  </p>
                </div>
              </section>
            )}

            {/* MAINTENANCE */}

            {activeTab === 'maintenance' && (
              <section className="as-section">
                <SectionHeading
                  title="Maintenance Mode"
                  description="Configure the platform maintenance display."
                />

                <div className="as-maintenance-card">

                  <div className="as-maintenance-icon">
                    <Wrench size={22} />
                  </div>

                  <div>
                    <strong>Maintenance Mode</strong>
                    <p>
                      Save a maintenance-mode preference for the platform.
                    </p>
                  </div>

                  <span className={
                    settings.maintenance.maintenanceMode
                      ? 'as-mode-status enabled'
                      : 'as-mode-status disabled'
                  }>
                    {settings.maintenance.maintenanceMode
                      ? 'Enabled'
                      : 'Disabled'}
                  </span>

                </div>

                <div className="as-settings-list">

                  <SettingToggle
                    title="Enable Maintenance Mode"
                    description="Mark the platform as under maintenance."
                    checked={settings.maintenance.maintenanceMode}
                    onChange={value =>
                      updateSetting('maintenance', 'maintenanceMode', value)
                    }
                  />

                  <SettingToggle
                    title="Show Maintenance Notice"
                    description="Display the configured maintenance message."
                    checked={settings.maintenance.showMaintenanceNotice}
                    onChange={value =>
                      updateSetting('maintenance', 'showMaintenanceNotice', value)
                    }
                  />

                </div>

                <div className="as-field as-maintenance-message">
                  <label htmlFor="as-maintenance-message">
                    Maintenance Message
                  </label>

                  <textarea
                    id="as-maintenance-message"
                    rows="4"
                    value={settings.maintenance.maintenanceMessage}
                    onChange={event =>
                      updateSetting(
                        'maintenance',
                        'maintenanceMessage',
                        event.target.value
                      )
                    }
                  />
                </div>

                <div className="as-warning-box">
                  <AlertTriangle size={18} />

                  <p>
                    Saving these settings does not block access to the
                    application. Actual maintenance mode requires backend
                    and route-level enforcement.
                  </p>
                </div>

              </section>
            )}

            {/* FORM ACTIONS */}

            <div className="as-form-footer">
              <span>
                <ShieldCheck size={15} />
                Changes are saved only when you select Save Changes.
              </span>

              <button
                type="submit"
                className="as-save-btn"
              >
                <Save size={16} />
                Save Changes
              </button>
            </div>

          </form>
        </main>

      </div>

      {/* RESET CONFIRMATION */}

      {showResetModal && (
        <div
          className="as-modal-backdrop"
          onClick={() => setShowResetModal(false)}
        >
          <div
            className="as-reset-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="as-reset-title"
            onClick={event => event.stopPropagation()}
          >
            <div className="as-reset-modal-icon">
              <RotateCcw size={22} />
            </div>

            <h2 id="as-reset-title">
              Restore Default Settings?
            </h2>

            <p>
              This will replace your saved settings with the default
              ClubSphere configuration.
            </p>

            <div className="as-reset-modal-actions">
              <button
                type="button"
                className="as-cancel-btn"
                onClick={() => setShowResetModal(false)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="as-confirm-reset-btn"
                onClick={resetSettings}
              >
                Restore Defaults
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
