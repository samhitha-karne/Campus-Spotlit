
import { useState } from 'react'
import { Link } from 'react-router-dom'
import './Notifications.css'
import { people } from '../communityData'
import {
  getFollowing,
  getFollowRequests,
  saveFollowing,
  saveFollowRequests
} from '../socialStorage'

const initialNotifications = [
  { id: 1, name: 'Ananya Reddy', username: '@ananya', action: 'liked your post.', time: '2 min ago', avatar: 'https://i.pravatar.cc/100?img=47', type: 'like', read: false },
  { id: 2, name: 'Rahul Varma', username: '@rahulv', action: 'started following you.', time: '15 min ago', avatar: 'https://i.pravatar.cc/100?img=12', type: 'follow', read: false },
  { id: 3, name: 'Sneha Kapoor', username: '@sneha', action: 'commented: "This looks amazing!"', time: '1 hour ago', avatar: 'https://i.pravatar.cc/100?img=44', type: 'comment', read: false },
  { id: 4, name: 'Arjun Kumar', username: '@arjun', action: 'liked your reel.', time: '3 hours ago', avatar: 'https://i.pravatar.cc/100?img=13', type: 'like', read: true },
  { id: 5, name: 'Meghana', username: '@meghana', action: 'started following you.', time: 'Yesterday', avatar: 'https://i.pravatar.cc/100?img=49', type: 'follow', read: true },
  { id: 6, name: 'Campus Spotlit', username: '@campusspotlit', action: 'Welcome to your campus community! ✨', time: 'Yesterday', avatar: 'https://i.pravatar.cc/100?img=5', type: 'system', read: true }
]

function readProfile() {
  try {
    return JSON.parse(localStorage.getItem('campusSpotlitProfile') || '{}')
  } catch {
    return {}
  }
}

function normalizeUsername(value) {
  return (value || '').replace(/^@/, '').toLowerCase()
}

function Notifications() {
  const [notifications, setNotifications] = useState(initialNotifications)
  const [filter, setFilter] = useState('All')
  const [profile] = useState(readProfile)
  const [following, setFollowing] = useState(getFollowing)
  const [followRequests, setFollowRequests] = useState(getFollowRequests)

  const suggestedStudents = people.filter(person =>
    normalizeUsername(person.username) !== normalizeUsername(profile.username) &&
    !following.includes(person.username)
  ).slice(0, 4)

  const markAllRead = () => {
    setNotifications(prev => prev.map(item => ({ ...item, read: true })))
  }

  const followStudent = person => {
    if (person.privateAccount) {
      const updatedRequests = followRequests.includes(person.username)
        ? followRequests.filter(username => username !== person.username)
        : [...followRequests, person.username]
      setFollowRequests(updatedRequests)
      saveFollowRequests(updatedRequests)
      return
    }

    const updatedFollowing = [...following, person.username]
    setFollowing(updatedFollowing)
    saveFollowing(updatedFollowing)
  }

  const filtered = notifications.filter(item => {
    if (filter === 'All') return true
    if (filter === 'Unread') return !item.read
    return item.type === filter.toLowerCase()
  })

  return (
    <main className="notifications-page">
      <header className="notifications-header">
        <Link to="/home" className="notifications-brand">✦ Campus <strong>Spotlit</strong></Link>
        <Link to="/profile" className="notifications-avatar">◉</Link>
      </header>

      <div className="notifications-layout">
        <aside className="notifications-sidebar">
          <h2>Campus Spotlit</h2>
          <Link to="/home">⌂ <span>Home</span></Link>
          <Link to="/reels">▷ <span>Reels</span></Link>
          <Link to="/profile">◉ <span>Profile</span></Link>
          <Link to="/notifications" className="selected">♡ <span>Notifications</span></Link>
          <Link to="/messages">✉ <span>Messages</span></Link>
          <Link to="/settings">⚙ <span>Settings</span></Link>
        </aside>

        <section className="notifications-content">
          <div className="notifications-title-row">
            <div>
              <span className="notifications-eyebrow">STAY CONNECTED</span>
              <h1>Notifications</h1>
              <p>See what's happening around your campus.</p>
            </div>
            <button className="mark-read-btn" onClick={markAllRead}>Mark all as read</button>
          </div>

          <div className="notification-filters">
            {['All', 'Unread', 'Like', 'Comment', 'Follow'].map(item => (
              <button key={item} onClick={() => setFilter(item)} className={filter === item ? 'active' : ''}>{item}</button>
            ))}
          </div>

          <div className="notification-list">
            {filtered.length ? filtered.map(item => (
              <article key={item.id} className={`notification-item ${!item.read ? 'unread' : ''}`}>
                <img src={item.avatar} alt={item.name} />
                <div className="notification-details">
                  <strong>{item.name}</strong>
                  <span className="notification-username">{item.username}</span>
                  <p>{item.action}</p>
                  <small>{item.time}</small>
                </div>
                {item.type === 'follow' ? (
                  <button className="notification-action" onClick={e => e.currentTarget.textContent = 'Following'}>Follow</button>
                ) : (
                  <span className="notification-type">{item.type === 'like' ? '♥' : item.type === 'comment' ? '▤' : '✦'}</span>
                )}
              </article>
            )) : <div className="notification-empty">No notifications here yet ✨</div>}
          </div>

          <section className="notification-suggestions">
            <div className="notification-suggestions-heading">
              <div>
                <span>GROW YOUR COMMUNITY</span>
                <h2>Suggested students to follow</h2>
              </div>
              <Link to="/home">Discover more</Link>
            </div>
            {suggestedStudents.length ? (
              <div className="notification-suggestions-grid">
                {suggestedStudents.map(person => {
                  const requestSent = followRequests.includes(person.username)
                  return (
                    <article className="notification-suggestion" key={person.username}>
                      <Link to={`/users/${person.username}`} className="notification-suggestion-profile">
                        <img src={person.image} alt="" />
                        <span>
                          <strong>{person.name}</strong>
                          <small>@{person.username}</small>
                        </span>
                      </Link>
                      <button
                        type="button"
                        className={requestSent ? 'requested' : ''}
                        aria-label={requestSent ? `Cancel follow request to ${person.name}` : `Follow ${person.name}`}
                        onClick={() => followStudent(person)}
                      >
                        {requestSent ? 'Requested' : person.privateAccount ? 'Request' : 'Follow'}
                      </button>
                    </article>
                  )
                })}
              </div>
            ) : (
              <p className="notification-suggestions-empty">You're following all suggested students.</p>
            )}
          </section>
        </section>
      </div>

      <nav className="notifications-mobile-nav">
        <Link to="/home">⌂<small>Home</small></Link>
        <Link to="/reels">▷<small>Reels</small></Link>
        <Link to="/messages">✉<small>Messages</small></Link>
        <Link to="/notifications" className="active">♡<small>Alerts</small></Link>
        <Link to="/profile">◉<small>Profile</small></Link>
      </nav>
    </main>
  )
}

export default Notifications
