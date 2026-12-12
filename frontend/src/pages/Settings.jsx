
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Settings.css'

function readSettings() {
  try {
    return JSON.parse(localStorage.getItem('campusSpotlitSettings') || '{}')
  } catch {
    return {}
  }
}

function Settings() {
  const navigate = useNavigate()
  const initial = readSettings()

  const [darkMode, setDarkMode] = useState(initial.darkMode ?? false)
  const [privateAccount, setPrivateAccount] = useState(initial.privateAccount ?? false)
  const [notifications, setNotifications] = useState(initial.notifications ?? true)
  const [emailUpdates, setEmailUpdates] = useState(initial.emailUpdates ?? false)
  const [messagePrivacy, setMessagePrivacy] = useState(initial.messagePrivacy ?? 'Everyone')
  const [saved, setSaved] = useState(false)

  const saveSettings = () => {
    localStorage.setItem(
      'campusSpotlitSettings',
      JSON.stringify({
        darkMode,
        privateAccount,
        notifications,
        emailUpdates,
        messagePrivacy
      })
    )

    setSaved(true)
    window.setTimeout(() => setSaved(false), 2500)
  }

  const logout = () => {
    localStorage.removeItem('campusSpotlitLoggedIn')
    navigate('/login')
  }

  return (
    <main className="settings-page">
      <header className="settings-header">
        <Link to="/home" className="settings-brand">
          ✦ Campus <strong>Spotlit</strong>
        </Link>

        <Link to="/profile" className="settings-avatar" aria-label="Profile">
          ◉
        </Link>
      </header>

      <div className="settings-layout">
        <aside className="settings-sidebar">
          <h2>Campus Spotlit</h2>
          <Link to="/home">⌂ <span>Home</span></Link>
          <Link to="/reels">▷ <span>Reels</span></Link>
          <Link to="/profile">◉ <span>Profile</span></Link>
          <Link to="/notifications">♡ <span>Notifications</span></Link>
          <Link to="/messages">✉ <span>Messages</span></Link>
          <Link to="/settings" className="selected">⚙ <span>Settings</span></Link>
        </aside>

        <section className="settings-content">
          <div className="settings-heading">
            <span>MAKE IT YOURS</span>
            <h1>Settings</h1>
            <p>Manage your account and preferences.</p>
          </div>

          <section className="settings-section">
            <h2>⚙ Account Preferences</h2>

            <div className="settings-row">
              <div>
                <strong>Private Account</strong>
                <p>Only approved followers can see your posts.</p>
              </div>

              <button
                type="button"
                className={`settings-toggle ${privateAccount ? 'on' : ''}`}
                onClick={() => setPrivateAccount(prev => !prev)}
                aria-label="Toggle private account"
                aria-pressed={privateAccount}
              >
                <i />
              </button>
            </div>

            <div className="settings-row">
              <div>
                <strong>Dark Appearance</strong>
                <p>Use a darker appearance for your experience.</p>
              </div>

              <button
                type="button"
                className={`settings-toggle ${darkMode ? 'on' : ''}`}
                onClick={() => setDarkMode(prev => !prev)}
                aria-label="Toggle dark appearance"
                aria-pressed={darkMode}
              >
                <i />
              </button>
            </div>
          </section>

          <section className="settings-section">
            <h2>🔔 Notifications</h2>

            <div className="settings-row">
              <div>
                <strong>Push Notifications</strong>
                <p>Get updates about likes, comments and follows.</p>
              </div>

              <button
                type="button"
                className={`settings-toggle ${notifications ? 'on' : ''}`}
                onClick={() => setNotifications(prev => !prev)}
                aria-label="Toggle notifications"
                aria-pressed={notifications}
              >
                <i />
              </button>
            </div>

            <div className="settings-row">
              <div>
                <strong>Email Updates</strong>
                <p>Receive occasional Campus Spotlit updates.</p>
              </div>

              <button
                type="button"
                className={`settings-toggle ${emailUpdates ? 'on' : ''}`}
                onClick={() => setEmailUpdates(prev => !prev)}
                aria-label="Toggle email updates"
                aria-pressed={emailUpdates}
              >
                <i />
              </button>
            </div>
          </section>

          <section className="settings-section">
            <h2>✉ Message Privacy</h2>

            <div className="settings-row">
              <div>
                <strong>Who can message you?</strong>
                <p>Choose who can start a conversation.</p>
              </div>

              <select
                value={messagePrivacy}
                onChange={e => setMessagePrivacy(e.target.value)}
                aria-label="Message privacy"
              >
                <option value="Everyone">Everyone</option>
                <option value="People you follow">People you follow</option>
                <option value="No one">No one</option>
              </select>
            </div>
          </section>

          <section className="settings-section">
            <h2>👤 Your Account</h2>

            <Link to="/profile-setup" className="settings-link-row">
              <span>
                <strong>Edit Profile</strong>
                <small>Update your profile information</small>
              </span>
              <b>›</b>
            </Link>

            <Link to="/profile" className="settings-link-row">
              <span>
                <strong>View Profile</strong>
                <small>See your public profile</small>
              </span>
              <b>›</b>
            </Link>
          </section>

          <div className="settings-actions">
            <button
              type="button"
              className="settings-save"
              onClick={saveSettings}
            >
              Save Changes
            </button>

            <button
              type="button"
              className="settings-logout"
              onClick={logout}
            >
              Log Out
            </button>
          </div>

          {saved && (
            <p className="settings-success">
              ✓ Your settings have been saved.
            </p>
          )}

          <p className="settings-version">
            CAMPUS SPOTLIT · YOUR CAMPUS, YOUR STORY ✦
          </p>
        </section>
      </div>

      <nav className="settings-mobile-nav">
        <Link to="/home">⌂<small>Home</small></Link>
        <Link to="/reels">▷<small>Reels</small></Link>
        <Link to="/messages">✉<small>Messages</small></Link>
        <Link to="/notifications">♡<small>Alerts</small></Link>
        <Link to="/profile">◉<small>Profile</small></Link>
      </nav>
    </main>
  )
}

export default Settings
