
import { useLocation, useNavigate } from 'react-router-dom'
import './AdminDashboard.css'

function AdminDashboard() {
  const navigate = useNavigate()
  const location = useLocation()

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

  const stats = [
    { title: 'Total Students', value: '2,450', icon: '♙' },
    { title: 'Colleges', value: '18', icon: '▤' },
    { title: 'Total Posts', value: '8,920', icon: '▧' },
    { title: 'Total Reels', value: '3,640', icon: '▷' },
  ]

  const getPendingReports = () => {
    try {
      const reports = JSON.parse(
        localStorage.getItem('campusSpotlitAdminReports') || '[]'
      )
      return reports.filter((report) => report.status === 'Pending').length
    } catch {
      return 0
    }
  }

  const getAnnouncementsCount = () => {
    try {
      const announcements = JSON.parse(
        localStorage.getItem('campusSpotlitAdminAnnouncements') || '[]'
      )
      return announcements.length
    } catch {
      return 0
    }
  }

  const getActivityCount = () => {
    try {
      const activities = JSON.parse(
        localStorage.getItem('campusSpotlitAdminActivityLogs') || '[]'
      )
      return activities.length
    } catch {
      return 0
    }
  }

  const handleLogout = () => {
    sessionStorage.removeItem('campusSpotlitAdmin')
    navigate('/admin/login')
  }

  const goToPage = (path) => {
    navigate(path)
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-icon">CS</div>
          <div>
            <h2>Campus Spotlit</h2>
            <span>ADMIN PANEL</span>
          </div>
        </div>

        <div className="admin-menu-label">MAIN MENU</div>

        <nav className="admin-navigation">
          {menuItems.map((item) => (
            <button
              key={item.path}
              className={`admin-nav-item ${
                location.pathname === item.path ? 'active' : ''
              }`}
              onClick={() => goToPage(item.path)}
            >
              <span className="admin-nav-icon">{item.icon}</span>
              <span>{item.name}</span>

              {item.name === 'Reports' && getPendingReports() > 0 && (
                <span className="admin-nav-count">
                  {getPendingReports()}
                </span>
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

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-topbar-label">ADMINISTRATION</span>
            <h2>Dashboard Overview</h2>
          </div>

          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>Super Admin</span>
            </div>
          </div>
        </header>

        <section className="admin-welcome">
          <div>
            <span>WELCOME BACK</span>
            <h1>Campus Spotlit Admin</h1>
            <p>
              Manage your campus community, content and activities from one place.
            </p>
          </div>

          <div className="admin-welcome-decoration">CS</div>
        </section>

        <section className="admin-stats-grid">
          {stats.map((stat) => (
            <div className="admin-stat-card" key={stat.title}>
              <div className="admin-stat-icon">{stat.icon}</div>
              <p>{stat.title}</p>
              <h2>{stat.value}</h2>
            </div>
          ))}
        </section>

        <section className="admin-dashboard-grid">
          <div className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <h3>Quick Actions</h3>
                <p>Frequently used management pages</p>
              </div>
            </div>

            <div className="admin-quick-actions">
              <button onClick={() => navigate('/admin/users')}>
                <span>♙</span>
                <strong>Manage Users</strong>
                <small>View and manage students</small>
              </button>

              <button onClick={() => navigate('/admin/posts')}>
                <span>▧</span>
                <strong>Manage Posts</strong>
                <small>Review campus posts</small>
              </button>

              <button onClick={() => navigate('/admin/reports')}>
                <span>⚑</span>
                <strong>Manage Reports</strong>
                <small>{getPendingReports()} pending reports</small>
              </button>

              <button onClick={() => navigate('/admin/events')}>
                <span>▣</span>
                <strong>Manage Events</strong>
                <small>Create and manage events</small>
              </button>

              <button onClick={() => navigate('/admin/announcements')}>
                <span>◉</span>
                <strong>Announcements</strong>
                <small>
                  {getAnnouncementsCount()} announcements created
                </small>
              </button>

              <button onClick={() => navigate('/admin/ai-detector')}>
                <span>✧</span>
                <strong>AI Content Detector</strong>
                <small>Review suspicious content</small>
              </button>

              <button onClick={() => navigate('/admin/activity')}>
                <span>◷</span>
                <strong>Activity Logs</strong>
                <small>{getActivityCount()} recorded activities</small>
              </button>

              <button onClick={() => navigate('/admin/settings')}>
                <span>⚙</span>
                <strong>Admin Settings</strong>
                <small>Configure platform settings</small>
              </button>
            </div>
          </div>

          <div className="admin-panel admin-activity-panel">
            <div className="admin-panel-heading">
              <div>
                <h3>Platform Overview</h3>
                <p>Current management status</p>
              </div>
            </div>

            <div className="admin-overview-item">
              <span>Pending Reports</span>
              <strong>{getPendingReports()}</strong>
            </div>

            <div className="admin-overview-item">
              <span>Announcements</span>
              <strong>{getAnnouncementsCount()}</strong>
            </div>

            <div className="admin-overview-item">
              <span>Activity Records</span>
              <strong>{getActivityCount()}</strong>
            </div>

            <div className="admin-overview-item">
              <span>Platform Status</span>
              <strong className="admin-status-active">Active</strong>
            </div>

            <div className="admin-overview-note">
              <span>✦</span>
              <p>
                Keep your campus community safe, active and connected.
              </p>
            </div>
          </div>
        </section>

        <footer className="admin-footer">
          Campus Spotlit Admin Panel · Manage your campus community
        </footer>
      </main>
    </div>
  )
}

export default AdminDashboard
