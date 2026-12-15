import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Settings.css'
import { clearSavedItems } from '../socialStorage'

const settingsKey = 'campusSpotlitSettings'

const defaultSettings = {
  appearance: 'Dark',
  darkMode: true,
  privateAccount: false,
  activityStatus: true,
  messagePrivacy: 'Everyone',
  whoCanTag: 'Everyone',
  whoCanMention: 'Everyone',
  blockedAccounts: [],
  restrictedAccounts: [],
  hiddenWords: '',
  notifications: true,
  emailUpdates: false,
  notifyLikes: true,
  notifyComments: true,
  notifyFollowers: true,
  notifyFollowRequests: true,
  notifyMentions: true,
  notifyMessages: true,
  notifyEvents: true,
  notifyTrending: true,
  notifyAnnouncements: true,
  commentsPrivacy: 'Everyone',
  hideLikeCounts: false,
  messageRequests: true,
  readReceipts: true,
  groupInvitations: 'Followers',
  language: 'English',
  dataSaver: false,
  autoplayVideos: true,
  videoQuality: 'Auto',
  reduceMotion: false,
  textSize: 'Normal'
}

const settingsSections = [
  { id: 'account', label: 'Account Settings', icon: '01' },
  { id: 'privacy', label: 'Privacy Settings', icon: '02' },
  { id: 'notifications', label: 'Notifications', icon: '03' },
  { id: 'content', label: 'Content & Interactions', icon: '04' },
  { id: 'messaging', label: 'Messaging Settings', icon: '05' },
  { id: 'preferences', label: 'App Preferences', icon: '06' },
  { id: 'help', label: 'Help & Support', icon: '07' },
  { id: 'account-actions', label: 'Account Actions', icon: '08' }
]

const settingsSectionAliases = {
  'blocked-accounts': 'privacy',
  'restricted-accounts': 'privacy',
  'hidden-words': 'privacy'
}

function getSettingsSectionFromHash() {
  const sectionId = window.location.hash.slice(1)
  if (settingsSections.some((section) => section.id === sectionId)) return sectionId
  return settingsSectionAliases[sectionId] || ''
}

const notificationOptions = [
  { key: 'notifyLikes', label: 'Likes and reactions' },
  { key: 'notifyComments', label: 'Comments' },
  { key: 'notifyFollowers', label: 'New followers' },
  { key: 'notifyFollowRequests', label: 'Follow requests' },
  { key: 'notifyMentions', label: 'Mentions and tags' },
  { key: 'notifyMessages', label: 'Direct messages' },
  { key: 'notifyEvents', label: 'Campus events' },
  { key: 'notifyTrending', label: 'Trending posts' },
  { key: 'notifyAnnouncements', label: 'College announcements' }
]

function readObject(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '{}')
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  } catch {
    return {}
  }
}

function readSettings() {
  const saved = readObject(settingsKey)
  const appearance = saved.appearance || (saved.darkMode === false ? 'Light' : 'Dark')

  return {
    ...defaultSettings,
    ...saved,
    appearance,
    blockedAccounts: Array.isArray(saved.blockedAccounts) ? saved.blockedAccounts : [],
    restrictedAccounts: Array.isArray(saved.restrictedAccounts) ? saved.restrictedAccounts : []
  }
}

function SettingSection({ id, title, description, children, active = true }) {
  return (
    <section
      className="settings-section"
      id={id}
      aria-labelledby={`${id}-heading`}
      hidden={!active}
    >
      <div className="settings-section-heading">
        <div>
          <h2 id={`${id}-heading`}>{title}</h2>
          <p>{description}</p>
        </div>
      </div>
      <div className="settings-section-body">{children}</div>
    </section>
  )
}

function ToggleRow({ title, description, checked, onChange, compact = false }) {
  return (
    <div className={`settings-row ${compact ? 'settings-row-compact' : ''}`}>
      <div className="settings-row-copy">
        <strong>{title}</strong>
        {description && <p>{description}</p>}
      </div>
      <label className="settings-switch">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          aria-label={title}
        />
        <span aria-hidden="true" />
      </label>
    </div>
  )
}

function SelectRow({ title, description, value, options, onChange }) {
  return (
    <div className="settings-row">
      <div className="settings-row-copy">
        <strong>{title}</strong>
        {description && <p>{description}</p>}
      </div>
      <select
        className="settings-select"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={title}
      >
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </div>
  )
}

function ActionRow({
  title,
  description,
  to,
  state,
  actionLabel = 'Open',
  onAction,
  status,
  danger = false,
  disabled = false
}) {
  return (
    <div className={`settings-row settings-action-row ${danger ? 'settings-action-danger' : ''}`}>
      <div className="settings-row-copy">
        <strong>{title}</strong>
        {description && <p>{description}</p>}
      </div>
      {to && (
        <Link className="settings-row-action" to={to} state={state}>
          {actionLabel}<span aria-hidden="true">→</span>
        </Link>
      )}
      {onAction && (
        <button
          className="settings-row-action"
          type="button"
          onClick={onAction}
          disabled={disabled}
        >
          {actionLabel}<span aria-hidden="true">→</span>
        </button>
      )}
      {status && <span className="settings-status">{status}</span>}
    </div>
  )
}

function AccountListManager({ id, title, description, values, onAdd, onRemove }) {
  const [draft, setDraft] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    if (onAdd(draft)) setDraft('')
  }

  return (
    <div className="settings-list-manager" id={id}>
      <div className="settings-list-heading">
        <div className="settings-row-copy">
          <strong>{title}</strong>
          <p>{description}</p>
        </div>
      </div>
      <form className="settings-list-form" onSubmit={handleSubmit}>
        <label className="visually-hidden" htmlFor={`${id}-input`}>
          Add account to {title.toLowerCase()}
        </label>
        <input
          id={`${id}-input`}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="@username"
          maxLength={40}
        />
        <button type="submit">Add</button>
      </form>
      {values.length > 0 ? (
        <ul className="settings-account-list">
          {values.map((account) => (
            <li key={account}>
              <span>@{account}</span>
              <button
                type="button"
                onClick={() => onRemove(account)}
                aria-label={`Remove @${account}`}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="settings-empty-list">No accounts added.</p>
      )}
    </div>
  )
}

function Settings() {
  const navigate = useNavigate()
  const [settings, setSettings] = useState(readSettings)
  const [feedback, setFeedback] = useState('')
  const [profile] = useState(() => readObject('campusSpotlitProfile'))
  const [signup] = useState(() => readObject('campusSpotlitSignup'))
  const [activeSection, setActiveSection] = useState(getSettingsSectionFromHash)

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = settings.reduceMotion ? 'true' : 'false'
  }, [settings.reduceMotion])

  useEffect(() => {
    const syncSectionFromHash = () => {
      setActiveSection(getSettingsSectionFromHash())
    }

    window.addEventListener('hashchange', syncSectionFromHash)
    return () => window.removeEventListener('hashchange', syncSectionFromHash)
  }, [])

  const closeSettingsSection = () => {
    setActiveSection('')
    setFeedback('')
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${window.location.search}`
    )
  }

  const updateSetting = (key, value) => {
    const updatedSettings = {
      ...settings,
      [key]: value,
      ...(key === 'appearance' ? { darkMode: value === 'Dark' } : {})
    }

    try {
      localStorage.setItem(settingsKey, JSON.stringify(updatedSettings))
      setSettings(updatedSettings)
      setFeedback('Saved on this device.')
    } catch {
      setFeedback('Settings could not be saved in this browser.')
    }
  }

  const showUnavailable = (feature) => {
    setFeedback(`${feature} needs a connected Campus Spotlit service and is not available in this demo yet.`)
  }

  const addAccount = (key, value) => {
    const account = value.trim().replace(/^@+/, '')
    if (!account) {
      setFeedback('Enter a username first.')
      return false
    }
    if (settings[key].some((item) => item.toLowerCase() === account.toLowerCase())) {
      setFeedback(`@${account} is already on this list.`)
      return false
    }
    updateSetting(key, [...settings[key], account])
    return true
  }

  const removeAccount = (key, account) => {
    updateSetting(key, settings[key].filter((item) => item !== account))
  }

  const logOut = () => {
    try {
      localStorage.removeItem('campusSpotlitLoggedIn')
      navigate('/login')
    } catch {
      setFeedback('Could not sign out. Please try again.')
    }
  }

  const deleteLocalAccount = () => {
    const confirmed = window.confirm(
      'Delete the Campus Spotlit demo data saved in this browser? This cannot delete a server-side account.'
    )
    if (!confirmed) return

    try {
      clearSavedItems(profile.username)
      const accountKeys = [
        'campusSpotlitProfile',
        'campusSpotlitPosts',
        'campusSpotlitSignup',
        'campusSpotlitProfileCompleted',
        'campusSpotlitLoggedIn',
        'campusSpotlitEmail',
        settingsKey
      ]
      accountKeys.forEach((key) => localStorage.removeItem(key))
      navigate('/signup')
    } catch {
      setFeedback('Could not remove the local account data. Please try again.')
    }
  }

  const addHiddenWords = (event) => {
    updateSetting('hiddenWords', event.target.value)
  }

  const collegeEmail = profile.email || signup.email || 'Not added'
  const studentId = profile.studentId || signup.studentId || 'Not added'
  const department = profile.department || 'Not added'
  const college = profile.college || signup.college || 'Not added'
  const pageClass = [
    'settings-page',
    settings.appearance === 'Light' ? 'settings-light-mode' : '',
    settings.textSize === 'Large' ? 'settings-large-text' : '',
    settings.textSize === 'Extra large' ? 'settings-extra-large-text' : ''
  ].filter(Boolean).join(' ')

  return (
    <main className={pageClass}>
      <header className="settings-header">
        <Link to="/home" className="settings-brand">
          ✦ Campus <strong>Spotlit</strong>
        </Link>
        <Link to="/home" className="settings-home-link">Back to Home</Link>
      </header>

      <div className={`settings-layout ${activeSection ? 'settings-layout--section' : 'settings-layout--menu'}`}>
        <aside className="settings-sidebar">
          <p className="settings-nav-label">SETTINGS MENU</p>
          <nav aria-label="Settings sections">
            {settingsSections.map((section) => (
              <a
                href={`#${section.id}`}
                key={section.id}
                aria-current={activeSection === section.id ? 'page' : undefined}
                onClick={() => setActiveSection(section.id)}
              >
                <span>{section.icon}</span>
                {section.label}
              </a>
            ))}
          </nav>
        </aside>

        {activeSection && (
        <div className="settings-content">
          <button type="button" className="settings-back-button" onClick={closeSettingsSection}>
            ← Settings menu
          </button>
          {feedback && <p className="settings-feedback" role="status" aria-live="polite">{feedback}</p>}

          <SettingSection
            id="account"
            title="1. Account Settings"
            description="Keep your profile and student information up to date."
            active={activeSection === 'account'}
          >
            <ActionRow
              title="Edit Profile"
              description="Change your photo, name, username, bio, department and year."
              to="/profile-setup"
              actionLabel="Edit profile"
            />
            <ActionRow
              title="Password & Security"
              description="Password changes, login security and active sessions need a secure authentication service."
              status="Not connected"
            />
            <ActionRow
              title="Active Sessions"
              description="Session viewing and sign-out controls are not available in this browser-only demo."
              status="Not connected"
            />
            <div className="settings-info-heading">
              <strong>College Information</strong>
              <p>These details are stored in your local profile.</p>
            </div>
            <div className="settings-info-grid">
              <div><span>College</span><strong>{college}</strong></div>
              <div><span>College email</span><strong>{collegeEmail}</strong></div>
              <div><span>Student ID</span><strong>{studentId}</strong></div>
              <div><span>Department</span><strong>{department}</strong></div>
            </div>
            <ActionRow
              title="College verification"
              description="Verification is not available until a college authentication service is connected."
              status="Not verified"
            />
          </SettingSection>

          <SettingSection
            id="privacy"
            title="2. Privacy Settings"
            description="Choose how people can see and interact with your account."
            active={activeSection === 'privacy'}
          >
            <ToggleRow
              title="Private Account"
              description="Only approved followers can view your posts. This preference is saved locally in the demo."
              checked={settings.privateAccount}
              onChange={(value) => updateSetting('privateAccount', value)}
            />
            <ToggleRow
              title="Activity Status"
              description="Allow others to see when you are active."
              checked={settings.activityStatus}
              onChange={(value) => updateSetting('activityStatus', value)}
            />
            <SelectRow
              title="Who can message you?"
              value={settings.messagePrivacy}
              options={['Everyone', 'Followers', 'No one']}
              onChange={(value) => updateSetting('messagePrivacy', value)}
            />
            <SelectRow
              title="Who can tag you?"
              value={settings.whoCanTag}
              options={['Everyone', 'Followers', 'Nobody']}
              onChange={(value) => updateSetting('whoCanTag', value)}
            />
            <SelectRow
              title="Who can mention you?"
              value={settings.whoCanMention}
              options={['Everyone', 'Followers', 'Nobody']}
              onChange={(value) => updateSetting('whoCanMention', value)}
            />
            <AccountListManager
              id="blocked-accounts"
              title="Blocked Accounts"
              description="Blocked accounts are saved on this device. Blocking is not connected to messaging or feed delivery yet."
              values={settings.blockedAccounts}
              onAdd={(value) => addAccount('blockedAccounts', value)}
              onRemove={(account) => removeAccount('blockedAccounts', account)}
            />
            <AccountListManager
              id="restricted-accounts"
              title="Restricted Accounts"
              description="Keep a private list of accounts you want to restrict."
              values={settings.restrictedAccounts}
              onAdd={(value) => addAccount('restrictedAccounts', value)}
              onRemove={(account) => removeAccount('restrictedAccounts', account)}
            />
            <div className="settings-row settings-text-row">
              <label className="settings-row-copy" htmlFor="hidden-words">
                <strong>Hidden Words</strong>
                <p>Enter words separated by commas. Filtering is not connected to comments in this demo.</p>
              </label>
              <textarea
                id="hidden-words"
                className="settings-textarea"
                value={settings.hiddenWords}
                onChange={addHiddenWords}
                placeholder="word one, word two"
                rows={2}
              />
            </div>
          </SettingSection>

          <SettingSection
            id="notifications"
            title="3. Notifications"
            description="Choose which updates you want to receive. Preferences save on this device."
            active={activeSection === 'notifications'}
          >
            <ToggleRow
              title="Push Notifications"
              description="Master preference for notification updates."
              checked={settings.notifications}
              onChange={(value) => updateSetting('notifications', value)}
            />
            <ToggleRow
              title="Email Updates"
              description="Receive occasional updates by email."
              checked={settings.emailUpdates}
              onChange={(value) => updateSetting('emailUpdates', value)}
            />
            <div className="settings-notification-grid">
              {notificationOptions.map((option) => (
                <ToggleRow
                  key={option.key}
                  title={option.label}
                  checked={settings[option.key]}
                  onChange={(value) => updateSetting(option.key, value)}
                  compact
                />
              ))}
            </div>
            <p className="settings-inline-note">Push and email delivery are not connected in this demo.</p>
          </SettingSection>

          <SettingSection
            id="content"
            title="4. Content & Interactions"
            description="Manage the content you save and how others interact with your posts."
            active={activeSection === 'content'}
          >
            <ActionRow
              title="Saved Posts"
              description="Open your private saved posts collection."
              to="/profile"
              state={{ openSaved: 'posts' }}
              actionLabel="View saved"
            />
            <ActionRow
              title="Archived Posts"
              description="Post archiving is not available in this demo yet."
              status="Not available"
            />
            <ActionRow
              title="Your Activity"
              description="An activity history is not available in this demo yet."
              status="Not available"
            />
            <ActionRow
              title="Recently Deleted"
              description="Recently deleted content recovery is not available in this demo yet."
              status="Not available"
            />
            <ActionRow
              title="Hidden Posts"
              description="Hidden post management is not available in this demo yet."
              status="Not available"
            />
            <SelectRow
              title="Comments Settings"
              description="Choose who may comment on your posts."
              value={settings.commentsPrivacy}
              options={['Everyone', 'Followers', 'No one']}
              onChange={(value) => updateSetting('commentsPrivacy', value)}
            />
            <ToggleRow
              title="Like Count Visibility"
              description="Hide like totals on posts in the home feed."
              checked={settings.hideLikeCounts}
              onChange={(value) => updateSetting('hideLikeCounts', value)}
            />
            <SelectRow
              title="Reels Preferences"
              description="Choose the video quality used for reels."
              value={settings.videoQuality}
              options={['Auto', 'High', 'Standard', 'Low']}
              onChange={(value) => updateSetting('videoQuality', value)}
            />
          </SettingSection>

          <SettingSection
            id="messaging"
            title="5. Messaging Settings"
            description="Control message requests, read receipts and group invitations."
            active={activeSection === 'messaging'}
          >
            <ToggleRow
              title="Message Requests"
              description="Allow messages from people you do not follow to appear as requests."
              checked={settings.messageRequests}
              onChange={(value) => updateSetting('messageRequests', value)}
            />
            <ToggleRow
              title="Read Receipts"
              description="Let people know when you have read a message."
              checked={settings.readReceipts}
              onChange={(value) => updateSetting('readReceipts', value)}
            />
            <SelectRow
              title="Who Can Message You"
              value={settings.messagePrivacy}
              options={['Everyone', 'Followers', 'No one']}
              onChange={(value) => updateSetting('messagePrivacy', value)}
            />
            <SelectRow
              title="Group Invitation Settings"
              value={settings.groupInvitations}
              options={['Everyone', 'Followers', 'No one']}
              onChange={(value) => updateSetting('groupInvitations', value)}
            />
            <ActionRow
              title="Blocked Users"
              description={`${settings.blockedAccounts.length} account${settings.blockedAccounts.length === 1 ? '' : 's'} on your blocked list.`}
              to="/settings#blocked-accounts"
              actionLabel="Manage"
            />
          </SettingSection>

          <SettingSection
            id="preferences"
            title="6. App Preferences"
            description="Personalize this demo on the current device."
            active={activeSection === 'preferences'}
          >
            <SelectRow
              title="Dark / Light Mode"
              description="Light mode preview applies to the settings page; other demo pages use the current dark palette."
              value={settings.appearance}
              options={['Dark', 'Light']}
              onChange={(value) => updateSetting('appearance', value)}
            />
            <SelectRow
              title="Language"
              description="Language preference is saved; translations are not bundled in this demo."
              value={settings.language}
              options={['English', 'Hindi', 'Telugu']}
              onChange={(value) => updateSetting('language', value)}
            />
            <ToggleRow
              title="Data Saver"
              description="Avoid automatic video playback and reduce video preloading."
              checked={settings.dataSaver}
              onChange={(value) => updateSetting('dataSaver', value)}
            />
            <ToggleRow
              title="Autoplay Videos"
              description="Automatically play reels when Data Saver is off."
              checked={settings.autoplayVideos}
              onChange={(value) => updateSetting('autoplayVideos', value)}
            />
            <SelectRow
              title="Video Quality"
              description="The sample reels currently provide one source quality."
              value={settings.videoQuality}
              options={['Auto', 'High', 'Standard', 'Low']}
              onChange={(value) => updateSetting('videoQuality', value)}
            />
            <ToggleRow
              title="Reduce Motion"
              description="Reduce movement and transitions on the settings screen."
              checked={settings.reduceMotion}
              onChange={(value) => updateSetting('reduceMotion', value)}
            />
            <SelectRow
              title="Text Size"
              value={settings.textSize}
              options={['Normal', 'Large', 'Extra large']}
              onChange={(value) => updateSetting('textSize', value)}
            />
          </SettingSection>

          <SettingSection
            id="help"
            title="7. Help & Support"
            description="Support pages will be available when the Campus Spotlit support service is connected."
            active={activeSection === 'help'}
          >
            {[
              'Help Centre',
              'Report a Problem',
              'Report an Account',
              'Community Guidelines',
              'Terms & Conditions',
              'Privacy Policy',
              'About Campus Spotlit'
            ].map((item) => (
              <ActionRow
                key={item}
                title={item}
                description="This destination is not connected in the demo."
                actionLabel="Unavailable"
                onAction={() => showUnavailable(item)}
              />
            ))}
          </SettingSection>

          <SettingSection
            id="account-actions"
            title="8. Account Actions"
            description="Sign out or remove the profile data saved in this browser."
            active={activeSection === 'account-actions'}
          >
            <ActionRow
              title="Switch Account"
              description="Sign out and go to the login screen."
              actionLabel="Switch"
              onAction={logOut}
            />
            <ActionRow
              title="Log Out"
              description="End this demo sign-in on this device."
              actionLabel="Log out"
              onAction={logOut}
            />
            <ActionRow
              title="Deactivate Account"
              description="Account deactivation requires a server-backed account service."
              status="Not connected"
            />
            <ActionRow
              title="Delete Account"
              description="Remove this browser's saved profile, posts and settings. This does not delete a server-side account."
              actionLabel="Delete local data"
              onAction={deleteLocalAccount}
              danger
            />
          </SettingSection>

          <p className="settings-footer-note">CAMPUS SPOTLIT · YOUR CAMPUS, YOUR STORY</p>
        </div>
        )}
      </div>

      <nav className="settings-mobile-nav" aria-label="Main navigation">
        <Link to="/home"><span>⌂</span><small>Home</small></Link>
        <Link to="/reels"><span>▷</span><small>Reels</small></Link>
        <Link to="/messages"><span>✉</span><small>Messages</small></Link>
        <Link to="/profile"><span>◉</span><small>Profile</small></Link>
        <Link to="/settings" className="active"><span>⚙</span><small>Settings</small></Link>
      </nav>
    </main>
  )
}

export default Settings
