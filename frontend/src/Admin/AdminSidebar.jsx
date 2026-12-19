import { useLocation, useNavigate } from 'react-router-dom'
import { getAdminSession } from './adminAccounts'

const menuItems = [
  { name: 'Dashboard', icon: '▦', path: '/admin' },
  { name: 'User Management', icon: '♙', path: '/admin/users' },
  { name: 'College Management', icon: '▤', path: '/admin/colleges' },
  { name: 'Post Management', icon: '▧', path: '/admin/posts' },
  { name: 'Reel Management', icon: '▷', path: '/admin/reels' },
  { name: 'AI Content Detector', icon: '✧', path: '/admin/ai-detector' },
  { name: 'Comment Moderation', icon: '☷', path: '/admin/comments' },
  { name: 'Reports', icon: '⚑', path: '/admin/reports' },
  { name: 'Events', icon: '▣', path: '/admin/events' },
  { name: 'Announcements', icon: '◉', path: '/admin/announcements' },
  { name: 'Activity Logs', icon: '◷', path: '/admin/activity' },
  { name: 'Settings', icon: '⚙', path: '/admin/settings' },
]

function getPendingReports() {
  try {
    const reports = JSON.parse(
      localStorage.getItem('campusSpotlitAdminReports') || '[]'
    )
    return reports.filter(report => report.status === 'Pending').length
  } catch {
    return 0
  }
}

function AdminSidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const isSuperAdmin = getAdminSession()?.role === 'Super Admin'

  const handleLogout = () => {
    sessionStorage.removeItem('campusSpotlitAdmin')
    navigate('/admin/login')
  }

  return (
    <aside className="admin-sidebar">
      <div className="admin-brand">
        <div className="admin-brand-icon">CS</div>
        <div>
          <h2>Campus Spotlit</h2>
          <span>ADMIN PANEL</span>
        </div>
      </div>

      <div className="admin-menu-label">MAIN MENU</div>

      <nav className="admin-navigation" aria-label="Admin navigation">
        {[...menuItems, ...(isSuperAdmin
          ? [{ name: 'Admin Access', icon: '♙', path: '/admin/access' }]
          : [])].map(item => (
          <button
            key={item.path}
            className={`admin-nav-item ${
              location.pathname === item.path ? 'active' : ''
            }`}
            aria-current={location.pathname === item.path ? 'page' : undefined}
            onClick={() => navigate(item.path)}
          >
            <span className="admin-nav-icon">{item.icon}</span>
            <span>{item.name}</span>
            {item.name === 'Reports' && getPendingReports() > 0 && (
              <span className="admin-nav-count">{getPendingReports()}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="admin-sidebar-bottom">
        <button className="admin-logout-btn" onClick={handleLogout}>
          ↪ Logout
        </button>
      </div>
    </aside>
  )
}

export default AdminSidebar
