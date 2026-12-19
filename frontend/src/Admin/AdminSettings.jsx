
import { useEffect, useState } from 'react'
import './AdminSettings.css'

const STORAGE_KEY = 'campusSpotlitAdminSettings'

const defaultSettings = {
  platformName: 'Campus Spotlit',
  tagline: 'Get seen. Get known. Get famous on campus',
  adminName: 'Administrator',
  adminEmail: 'admin@campusspotlit.com',
  registrationEnabled: true,
  postModeration: true,
  reelModeration: true,
  aiDetection: true,
  commentModeration: true,
  emailNotifications: true,
  reportNotifications: true,
  announcementNotifications: true,
}

function AdminSettings() {
  const [settings, setSettings] = useState(defaultSettings)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
      if (stored) {
        setSettings({ ...defaultSettings, ...stored })
      }
    } catch {
      setSettings(defaultSettings)
    }
  }, [])

  const updateSetting = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
    setSaved(false)
  }

  const handleSave = (e) => {
    e.preventDefault()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    setSaved(true)
  }

  const handleReset = () => {
    if (window.confirm('Reset all settings to default values?')) {
      setSettings(defaultSettings)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultSettings))
      setSaved(false)
    }
  }

  const Toggle = ({ label, description, settingKey }) => (
    <div className="admin-setting-row">
      <div>
        <strong>{label}</strong>
        <p>{description}</p>
      </div>
      <button
        type="button"
        className={`admin-toggle ${settings[settingKey] ? 'enabled' : ''}`}
        onClick={() => updateSetting(settingKey, !settings[settingKey])}
        aria-label={`Toggle ${label}`}
        aria-pressed={settings[settingKey]}
      >
        <span />
      </button>
    </div>
  )

  return (
    <div className="admin-settings-page">
      <div className="admin-settings-header">
        <div>
          <span className="admin-settings-eyebrow">ADMINISTRATION</span>
          <h1>Settings</h1>
          <p>Manage your platform preferences and administration controls.</p>
        </div>
      </div>

      <form onSubmit={handleSave}>
        <section className="admin-settings-card">
          <div className="admin-settings-section-heading">
            <span className="admin-settings-icon">◈</span>
            <div>
              <h2>Platform Information</h2>
              <p>Manage the basic details of your platform.</p>
            </div>
          </div>

          <div className="admin-settings-fields">
            <label>
              Platform Name
              <input
                value={settings.platformName}
                onChange={(e) => updateSetting('platformName', e.target.value)}
                required
              />
            </label>

            <label>
              Platform Tagline
              <input
                value={settings.tagline}
                onChange={(e) => updateSetting('tagline', e.target.value)}
              />
            </label>
          </div>
        </section>

        <section className="admin-settings-card">
          <div className="admin-settings-section-heading">
            <span className="admin-settings-icon">♙</span>
            <div>
              <h2>Administrator Profile</h2>
              <p>Administrator information displayed in this panel.</p>
            </div>
          </div>

          <div className="admin-settings-fields">
            <label>
              Admin Name
              <input
                value={settings.adminName}
                onChange={(e) => updateSetting('adminName', e.target.value)}
                required
              />
            </label>

            <label>
              Admin Email
              <input
                type="email"
                value={settings.adminEmail}
                onChange={(e) => updateSetting('adminEmail', e.target.value)}
                required
              />
            </label>
          </div>
          <p className="admin-settings-note">
            These fields only update the settings display. They do not change
            your actual admin login credentials.
          </p>
        </section>

        <section className="admin-settings-card">
          <div className="admin-settings-section-heading">
            <span className="admin-settings-icon">⚙</span>
            <div>
              <h2>Platform Controls</h2>
              <p>Configure platform moderation preferences.</p>
            </div>
          </div>

          <Toggle
            label="Student Registration"
            description="Allow new students to register on the platform."
            settingKey="registrationEnabled"
          />

          <Toggle
            label="Post Moderation"
            description="Enable moderation of student posts."
            settingKey="postModeration"
          />

          <Toggle
            label="Reel Moderation"
            description="Enable moderation of uploaded reels."
            settingKey="reelModeration"
          />

          <Toggle
            label="AI Content Detection"
            description="Enable the AI content review preference."
            settingKey="aiDetection"
          />

          <Toggle
            label="Comment Moderation"
            description="Enable moderation of student comments."
            settingKey="commentModeration"
          />
        </section>

        <section className="admin-settings-card">
          <div className="admin-settings-section-heading">
            <span className="admin-settings-icon">♧</span>
            <div>
              <h2>Notification Preferences</h2>
              <p>Choose which notifications you want to receive.</p>
            </div>
          </div>

          <Toggle
            label="Email Notifications"
            description="Receive important platform updates by email."
            settingKey="emailNotifications"
          />

          <Toggle
            label="Report Notifications"
            description="Get notified when users submit reports."
            settingKey="reportNotifications"
          />

          <Toggle
            label="Announcement Notifications"
            description="Receive updates about announcement activity."
            settingKey="announcementNotifications"
          />
        </section>

        <div className="admin-settings-actions">
          {saved && <span className="admin-settings-success">Settings saved successfully!</span>}

          <button
            type="button"
            className="admin-settings-reset"
            onClick={handleReset}
          >
            Reset to Default
          </button>

          <button type="submit" className="admin-settings-save">
            Save Settings
          </button>
        </div>
      </form>

      <div className="admin-settings-footer">
        Campus Spotlit · Administration Settings
      </div>
    </div>
  )
}

export default AdminSettings
