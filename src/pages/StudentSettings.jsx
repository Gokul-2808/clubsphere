
import { useState } from 'react'

import {
  Settings2,
  Bell,
  ShieldCheck,
  Eye,
  Save,
  RotateCcw,
  CheckCircle2,
  Info,
} from 'lucide-react'

const SETTINGS_KEY = 'clubsphere-demo-student-settings'

const defaultSettings = {
  notifications: {
    emailUpdates: true,
    eventReminders: true,
    clubAnnouncements: true,
    applicationUpdates: true,
  },
  privacy: {
    showProfile: true,
    showEmail: false,
    showActivity: true,
  },
}

function loadSettings() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(SETTINGS_KEY) || '{}'
    )

    return {
      notifications: {
        ...defaultSettings.notifications,
        ...(saved.notifications || {}),
      },
      privacy: {
        ...defaultSettings.privacy,
        ...(saved.privacy || {}),
      },
    }
  } catch {
    return {
      notifications: { ...defaultSettings.notifications },
      privacy: { ...defaultSettings.privacy },
    }
  }
}

function PreferenceToggle({
  id,
  title,
  description,
  checked,
  onChange,
}) {
  return (
    <div className="student-settings-toggle-row">
      <div className="student-settings-toggle-copy">
        <label htmlFor={id}>{title}</label>
        <p>{description}</p>
      </div>

      <label className="student-settings-switch" htmlFor={id}>
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={event => onChange(event.target.checked)}
        />
        <span className="student-settings-switch-track" />
      </label>
    </div>
  )
}

export default function StudentSettings() {
  const [settings, setSettings] = useState(loadSettings)
  const [message, setMessage] = useState('')

  function updatePreference(section, key, value) {
    setSettings(previous => ({
      ...previous,
      [section]: {
        ...previous[section],
        [key]: value,
      },
    }))

    setMessage('')
  }

  function saveSettings() {
    try {
      localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify({
          ...settings,
          updatedAt: new Date().toISOString(),
        })
      )

      setMessage('Your settings have been saved successfully.')
    } catch {
      setMessage(
        'Unable to save settings. Please check your browser storage.'
      )
    }
  }

  function resetSettings() {
    const restored = {
      notifications: { ...defaultSettings.notifications },
      privacy: { ...defaultSettings.privacy },
    }

    setSettings(restored)

    try {
      localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify({
          ...restored,
          updatedAt: new Date().toISOString(),
        })
      )

      setMessage('Default settings have been restored.')
    } catch {
      setMessage('Unable to restore settings. Please try again.')
    }
  }

  return (
    <div className="student-settings">

      {/* HEADER */}

      <div className="student-settings-header">
        <div>
          <div className="student-settings-eyebrow">
            <Settings2 size={15} />
            ACCOUNT PREFERENCES
          </div>

          <h1>Settings</h1>

          <p>
            Manage your notification and privacy preferences
            for your ClubSphere student account.
          </p>
        </div>

        <div className="student-settings-header-icon">
          <Settings2 size={27} />
        </div>
      </div>

      {/* NOTIFICATION SETTINGS */}

      <section className="student-settings-section">

        <div className="student-settings-section-heading">
          <div className="student-settings-section-icon purple">
            <Bell size={20} />
          </div>

          <div>
            <h2>Notification Preferences</h2>
            <p>
              Choose which types of updates you would like
              to receive.
            </p>
          </div>
        </div>

        <div className="student-settings-options">

          <PreferenceToggle
            id="student-settings-email"
            title="Email Updates"
            description="Receive important account and campus updates by email."
            checked={settings.notifications.emailUpdates}
            onChange={value =>
              updatePreference('notifications', 'emailUpdates', value)
            }
          />

          <PreferenceToggle
            id="student-settings-event"
            title="Event Reminders"
            description="Receive reminders about upcoming campus events."
            checked={settings.notifications.eventReminders}
            onChange={value =>
              updatePreference('notifications', 'eventReminders', value)
            }
          />

          <PreferenceToggle
            id="student-settings-announcements"
            title="Club Announcements"
            description="Receive updates and announcements from your clubs."
            checked={settings.notifications.clubAnnouncements}
            onChange={value =>
              updatePreference(
                'notifications',
                'clubAnnouncements',
                value
              )
            }
          />

          <PreferenceToggle
            id="student-settings-applications"
            title="Application Updates"
            description="Receive updates when your membership applications are reviewed."
            checked={settings.notifications.applicationUpdates}
            onChange={value =>
              updatePreference(
                'notifications',
                'applicationUpdates',
                value
              )
            }
          />

        </div>
      </section>

      {/* PRIVACY SETTINGS */}

      <section className="student-settings-section">

        <div className="student-settings-section-heading">
          <div className="student-settings-section-icon green">
            <ShieldCheck size={20} />
          </div>

          <div>
            <h2>Privacy Preferences</h2>
            <p>
              Choose the profile information you prefer to display.
            </p>
          </div>
        </div>

        <div className="student-settings-options">

          <PreferenceToggle
            id="student-settings-profile"
            title="Profile Visibility"
            description="Allow your student profile to be visible to other campus users."
            checked={settings.privacy.showProfile}
            onChange={value =>
              updatePreference('privacy', 'showProfile', value)
            }
          />

          <PreferenceToggle
            id="student-settings-show-email"
            title="Display Email Address"
            description="Choose whether your email address may be displayed on your profile."
            checked={settings.privacy.showEmail}
            onChange={value =>
              updatePreference('privacy', 'showEmail', value)
            }
          />

          <PreferenceToggle
            id="student-settings-activity"
            title="Activity Visibility"
            description="Choose whether your campus activity may be displayed on your profile."
            checked={settings.privacy.showActivity}
            onChange={value =>
              updatePreference('privacy', 'showActivity', value)
            }
          />

        </div>
      </section>

      {/* PREFERENCE SUMMARY */}

      <section className="student-settings-info-card">
        <div className="student-settings-info-icon">
          <Eye size={19} />
        </div>

        <div>
          <h3>Your preferences</h3>
          <p>
            Your choices are stored in this browser. Privacy
            preferences are currently saved as settings only;
            they do not yet enforce access restrictions on
            student data.
          </p>
        </div>
      </section>

      {/* SAVE ACTIONS */}

      <div className="student-settings-actions">

        <button
          type="button"
          className="student-settings-reset"
          onClick={resetSettings}
        >
          <RotateCcw size={16} />
          Restore Defaults
        </button>

        <button
          type="button"
          className="student-settings-save"
          onClick={saveSettings}
        >
          <Save size={16} />
          Save Settings
        </button>

      </div>

      {/* FEEDBACK */}

      {message && (
        <div
          className={`student-settings-message ${
            message.includes('Unable') ? 'error' : 'success'
          }`}
          role="status"
        >
          {message.includes('Unable') ? (
            <Info size={17} />
          ) : (
            <CheckCircle2 size={17} />
          )}

          <span>{message}</span>
        </div>
      )}

    </div>
  )
}
