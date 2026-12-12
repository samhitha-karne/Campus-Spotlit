
import { useState } from 'react'
import { Link } from 'react-router-dom'
import './Notifications.css'

const initialNotifications = [
  { id: 1, name: 'Ananya Reddy', username: '@ananya', action: 'liked your post.', time: '2 min ago', avatar: 'https://i.pravatar.cc/100?img=47', type: 'like', read: false },
  { id: 2, name: 'Rahul Varma', username: '@rahulv', action: 'started following you.', time: '15 min ago', avatar: 'https://i.pravatar.cc/100?img=12', type: 'follow', read: false },
  { id: 3, name: 'Sneha Kapoor', username: '@sneha', action: 'commented: "This looks amazing!"', time: '1 hour ago', avatar: 'https://i.pravatar.cc/100?img=44', type: 'comment', read: false },
  { id: 4, name: 'Arjun Kumar', username: '@arjun', action: 'liked your reel.', time: '3 hours ago', avatar: 'https://i.pravatar.cc/100?img=13', type: 'like', read: true },
  { id: 5, name: 'Meghana', username: '@meghana', action: 'started following you.', time: 'Yesterday', avatar: 'https://i.pravatar.cc/100?img=49', type: 'follow', read: true },
  { id: 6, name: 'Campus Spotlit', username: '@campusspotlit', action: 'Welcome to your campus community! ✨', time: 'Yesterday', avatar: 'https://i.pravatar.cc/100?img=5', type: 'system', read: true }
]

function Notifications() {
  const [notifications, setNotifications] = useState(initialNotifications)
  const [filter, setFilter] = useState('All')

  const markAllRead = () => {
    setNotifications(prev => prev.map(item => ({ ...item, read: true })))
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
