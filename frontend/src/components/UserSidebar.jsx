import { Link, useLocation, useNavigate } from 'react-router-dom'
import './UserSidebar.css'

function readProfile() {
  try {
    return JSON.parse(localStorage.getItem('campusSpotlitProfile') || '{}')
  } catch {
    return {}
  }
}

function UserSidebar() {
  const location = useLocation()
  const navigate = useNavigate()
  const profile = readProfile()
  const name = profile.fullName || 'Campus Student'
  const username = profile.username || 'your.username'
  const photo = profile.photo || 'https://i.pravatar.cc/100?img=5'
  const isProfileActive = location.pathname === '/profile' ||
    location.pathname.startsWith('/users/')

  const logout = () => {
    localStorage.removeItem('campusSpotlitLoggedIn')
    navigate('/login', { replace: true })
  }

  return (
    <aside className="home-sidebar user-sidebar">
      <div className="sidebar-profile">
        <img src={photo} alt={name} />
        <div><strong>{name}</strong><span>@{username}</span></div>
      </div>
      <nav className="sidebar-links">
        <Link to="/home" className={location.pathname === '/home' ? 'selected' : ''}>
          <span>⌂</span> Home
        </Link>
        <Link to="/reels" className={location.pathname === '/reels' ? 'selected' : ''}>
          <span>▷</span> Reels
        </Link>
        <button onClick={() => navigate('/home', { state: { openCreatePost: true } })}>
          <span>＋</span> Create
        </button>
        <Link
          to="/notifications"
          className={location.pathname === '/notifications' ? 'selected' : ''}
        >
          <span>♡</span> Notifications
        </Link>
        <Link to="/messages" className={location.pathname === '/messages' ? 'selected' : ''}>
          <span>✉</span> Messages
        </Link>
        <Link to="/profile" className={isProfileActive ? 'selected' : ''}>
          <span>◉</span> Profile
        </Link>
      </nav>
      <div className="sidebar-bottom">
        <button onClick={logout}><span>↪</span> Log out</button>
      </div>
    </aside>
  )
}

export default UserSidebar
