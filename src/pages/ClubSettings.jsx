
import { useState } from 'react'
import {
  Settings2,
  Building2,
  UsersRound,
  Bell,
  CalendarDays,
  Save,
  RotateCcw,
  CheckCircle2,
  Info,
  Globe,
  ShieldCheck,
} from 'lucide-react'

const STORAGE_KEY = 'clubsphere-demo-club-settings'

const defaultSettings = {
  general: {
    clubName: 'Innovation Club',
    contactEmail: '',
    contactPhone: '',
    description: '',
    visibility: 'Public',
  },
  membership: {
    membershipOpen: true,
    autoApprove: false,
    requireStudentEmail: true,
    maxMembers: 100,
  },
  notifications: {
    newApplications: true,
    newRegistrations: true,
    announcements: true,
    weeklySummary: false,
  },
  events: {
    allowRegistration: true,
    requireApproval: false,
    defaultCapacity: 100,
  },
}

function loadSettings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (!saved) return defaultSettings

    const parsed = JSON.parse(saved)

    return {
      general: { ...defaultSettings.general, ...parsed.general },
      membership: { ...defaultSettings.membership, ...parsed.membership },
      notifications: {
        ...defaultSettings.notifications,
        ...parsed.notifications,
      },
      events: { ...defaultSettings.events, ...parsed.events },
    }
  } catch {
    return defaultSettings
  }
}

function Toggle({ checked, onChange, label, description }) {
  return (
    <div className="club-settings-toggle-row">
      <div className="club-settings-toggle-info">
        <h4>{label}</h4>
        {description && <p>{description}</p>}
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        className={`club-settings-switch ${checked ? 'active' : ''}`}
        onClick={() => onChange(!checked)}
      >
        <span />
      </button>
    </div>
  )
}

function SettingSection({ icon: Icon, title, description, children }) {
  return (
    <section className="club-settings-section">
      <div className="club-settings-section-heading">
        <div className="club-settings-section-icon">
          <Icon size={20} />
        </div>

        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
      </div>

      <div className="club-settings-section-content">
        {children}
      </div>
    </section>
  )
}

export default function ClubSettings() {
  const [settings, setSettings] = useState(loadSettings)
  const [activeTab, setActiveTab] = useState('general')
  const [message, setMessage] = useState('')

  const updateSetting = (section, field, value) => {
    setSettings(previous => ({
      ...previous,
      [section]: {
        ...previous[section],
        [field]: value,
      },
    }))

    setMessage('')
  }

  const handleSave = () => {
    const email = settings.general.contactEmail.trim()

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMessage('Please enter a valid contact email address.')
      return
    }

    if (
      !Number.isInteger(Number(settings.membership.maxMembers)) ||
      Number(settings.membership.maxMembers) < 1
    ) {
      setMessage('Maximum members must be a whole number greater than zero.')
      return
    }

    if (
      !Number.isInteger(Number(settings.events.defaultCapacity)) ||
      Number(settings.events.defaultCapacity) < 1
    ) {
      setMessage('Default event capacity must be a whole number greater than zero.')
      return
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
      setMessage('Your club settings have been saved successfully.')
    } catch {
      setMessage('Unable to save settings. Please check your browser storage.')
    }
  }

  const handleReset = () => {
    const confirmed = window.confirm(
      'Are you sure you want to restore all club settings to their default values?'
    )

    if (!confirmed) return

    setSettings(defaultSettings)

    try {
      localStorage.removeItem(STORAGE_KEY)
      setMessage('Default settings restored.')
    } catch {
      setMessage('Settings were reset on screen, but browser storage could not be updated.')
    }
  }

  const tabs = [
    { id: 'general', label: 'General', icon: Building2 },
    { id: 'membership', label: 'Membership', icon: UsersRound },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'events', label: 'Events', icon: CalendarDays },
  ]

  return (
    <div className="club-settings-page">
      <div className="club-settings-header">
        <div>
          <div className="club-settings-eyebrow">
            <Settings2 size={15} />
            CLUB ADMINISTRATION
          </div>

          <h1>Club Settings</h1>
          <p>
            Manage your club preferences, membership rules, notifications and
            event configuration.
          </p>
        </div>

        <div className="club-settings-header-icon">
          <Settings2 size={28} />
        </div>
      </div>

      <div className="club-settings-layout">
        <aside className="club-settings-sidebar">
          <div className="club-settings-sidebar-title">
            CONFIGURATION
          </div>

          {tabs.map(tab => {
            const Icon = tab.icon

            return (
              <button
                type="button"
                key={tab.id}
                className={`club-settings-tab ${
                  activeTab === tab.id ? 'active' : ''
                }`}
                onClick={() => {
                  setActiveTab(tab.id)
                  setMessage('')
                }}
              >
                <Icon size={18} />
                <span>{tab.label}</span>
              </button>
            )
          })}

          <div className="club-settings-sidebar-note">
            <ShieldCheck size={19} />
            <div>
              <strong>Club controls</strong>
              <p>Configure how your club operates on ClubSphere.</p>
            </div>
          </div>
        </aside>

        <main className="club-settings-main">
          {activeTab === 'general' && (
            <SettingSection
              icon={Building2}
              title="General Information"
              description="Manage your club's basic information and visibility."
            >
              <div className="club-settings-field">
                <label htmlFor="clubName">Club Name</label>
                <input
                  id="clubName"
                  type="text"
                  value={settings.general.clubName}
                  onChange={event =>
                    updateSetting('general', 'clubName', event.target.value)
                  }
                  placeholder="Enter club name"
                />
              </div>

              <div className="club-settings-field">
                <label htmlFor="contactEmail">Contact Email</label>
                <input
                  id="contactEmail"
                  type="email"
                  value={settings.general.contactEmail}
                  onChange={event =>
                    updateSetting('general', 'contactEmail', event.target.value)
                  }
                  placeholder="club@example.com"
                />
              </div>

              <div className="club-settings-field">
                <label htmlFor="contactPhone">Contact Phone</label>
                <input
                  id="contactPhone"
                  type="tel"
                  value={settings.general.contactPhone}
                  onChange={event =>
                    updateSetting('general', 'contactPhone', event.target.value)
                  }
                  placeholder="Enter contact number"
                />
              </div>

              <div className="club-settings-field">
                <label htmlFor="description">Club Description</label>
                <textarea
                  id="description"
                  rows={4}
                  value={settings.general.description}
                  onChange={event =>
                    updateSetting('general', 'description', event.target.value)
                  }
                  placeholder="Describe your club..."
                />
              </div>

              <div className="club-settings-field">
                <label htmlFor="visibility">Club Visibility</label>
                <select
                  id="visibility"
                  value={settings.general.visibility}
                  onChange={event =>
                    updateSetting('general', 'visibility', event.target.value)
                  }
                >
                  <option value="Public">Public - Visible to all students</option>
                  <option value="Private">Private - Restricted visibility</option>
                </select>
                <small>
                  This is a saved preference in the current demo. It does not
                  enforce access restrictions.
                </small>
              </div>
            </SettingSection>
          )}

          {activeTab === 'membership' && (
            <SettingSection
              icon={UsersRound}
              title="Membership Settings"
              description="Control how students apply and join your club."
            >
              <Toggle
                label="Open Membership"
                description="Allow students to submit membership applications."
                checked={settings.membership.membershipOpen}
                onChange={value =>
                  updateSetting('membership', 'membershipOpen', value)
                }
              />

              <Toggle
                label="Automatic Approval"
                description="Set new membership applications to be automatically approved."
                checked={settings.membership.autoApprove}
                onChange={value =>
                  updateSetting('membership', 'autoApprove', value)
                }
              />

              <Toggle
                label="Require Student Email"
                description="Require students to provide their college email address."
                checked={settings.membership.requireStudentEmail}
                onChange={value =>
                  updateSetting('membership', 'requireStudentEmail', value)
                }
              />

              <div className="club-settings-field club-settings-number-field">
                <label htmlFor="maxMembers">Maximum Members</label>
                <input
                  id="maxMembers"
                  type="number"
                  min="1"
                  step="1"
                  value={settings.membership.maxMembers}
                  onChange={event =>
                    updateSetting(
                      'membership',
                      'maxMembers',
                      event.target.value
                    )
                  }
                />
                <small>Set the preferred membership capacity for your club.</small>
              </div>
            </SettingSection>
          )}

          {activeTab === 'notifications' && (
            <SettingSection
              icon={Bell}
              title="Notification Preferences"
              description="Choose which club activity notifications you want to receive."
            >
              <Toggle
                label="New Membership Applications"
                description="Receive a notification when a student applies to join."
                checked={settings.notifications.newApplications}
                onChange={value =>
                  updateSetting('notifications', 'newApplications', value)
                }
              />

              <Toggle
                label="New Event Registrations"
                description="Receive a notification when a student registers for an event."
                checked={settings.notifications.newRegistrations}
                onChange={value =>
                  updateSetting('notifications', 'newRegistrations', value)
                }
              />

              <Toggle
                label="Club Announcements"
                description="Receive notifications about announcement activity."
                checked={settings.notifications.announcements}
                onChange={value =>
                  updateSetting('notifications', 'announcements', value)
                }
              />

              <Toggle
                label="Weekly Summary"
                description="Enable a weekly activity summary preference."
                checked={settings.notifications.weeklySummary}
                onChange={value =>
                  updateSetting('notifications', 'weeklySummary', value)
                }
              />

              <div className="club-settings-info">
                <Info size={18} />
                <p>
                  These preferences are stored locally in this demo. Actual
                  email or push notifications require backend integration.
                </p>
              </div>
            </SettingSection>
          )}

          {activeTab === 'events' && (
            <SettingSection
              icon={CalendarDays}
              title="Event Configuration"
              description="Set the default registration preferences for club events."
            >
              <Toggle
                label="Allow Event Registration"
                description="Allow students to register for published club events."
                checked={settings.events.allowRegistration}
                onChange={value =>
                  updateSetting('events', 'allowRegistration', value)
                }
              />

              <Toggle
                label="Require Registration Approval"
                description="Require club administrators to review event registrations."
                checked={settings.events.requireApproval}
                onChange={value =>
                  updateSetting('events', 'requireApproval', value)
                }
              />

              <div className="club-settings-field club-settings-number-field">
                <label htmlFor="defaultCapacity">Default Event Capacity</label>
                <input
                  id="defaultCapacity"
                  type="number"
                  min="1"
                  step="1"
                  value={settings.events.defaultCapacity}
                  onChange={event =>
                    updateSetting(
                      'events',
                      'defaultCapacity',
                      event.target.value
                    )
                  }
                />
                <small>
                  Suggested capacity for newly created events. Existing events
                  are not changed.
                </small>
              </div>
            </SettingSection>
          )}

          <div className="club-settings-footer">
            {message && (
              <div
                className={`club-settings-message ${
                  message.toLowerCase().includes('successfully') ||
                  message.toLowerCase().includes('restored')
                    ? 'success'
                    : 'error'
                }`}
                role="status"
              >
                <CheckCircle2 size={17} />
                {message}
              </div>
            )}

            <div className="club-settings-actions">
              <button
                type="button"
                className="club-settings-reset-btn"
                onClick={handleReset}
              >
                <RotateCcw size={16} />
                Restore Defaults
              </button>

              <button
                type="button"
                className="club-settings-save-btn"
                onClick={handleSave}
              >
                <Save size={17} />
                Save Changes
              </button>
            </div>
          </div>
        </main>
      </div>

      <div className="club-settings-bottom-note">
        <Globe size={16} />
        Settings are currently saved in this browser only.
      </div>
    </div>
  )
}
