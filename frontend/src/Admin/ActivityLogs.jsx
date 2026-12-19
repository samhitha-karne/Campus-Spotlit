
import { useEffect, useState } from 'react'
import './ActivityLogs.css'

const STORAGE_KEY = 'campusSpotlitAdminActivityLogs'

const demoActivities = [
  {
    id: 1,
    action: 'Announcement Created',
    description: 'A new campus announcement was created.',
    category: 'Announcements',
    performedBy: 'Administrator',
    date: '2026-12-16T10:30:00',
    status: 'Success',
  },
  {
    id: 2,
    action: 'Event Published',
    description: 'Annual College Fest was published.',
    category: 'Events',
    performedBy: 'Administrator',
    date: '2026-12-16T09:45:00',
    status: 'Success',
  },
  {
    id: 3,
    action: 'Report Reviewed',
    description: 'A reported post was reviewed by the admin.',
    category: 'Moderation',
    performedBy: 'Administrator',
    date: '2026-12-15T15:20:00',
    status: 'Completed',
  },
  {
    id: 4,
    action: 'User Management',
    description: 'Student account management section was accessed.',
    category: 'Users',
    performedBy: 'Administrator',
    date: '2026-12-15T12:10:00',
    status: 'Success',
  },
  {
    id: 5,
    action: 'Content Reviewed',
    description: 'A campus post was reviewed.',
    category: 'Content',
    performedBy: 'Administrator',
    date: '2026-12-14T11:00:00',
    status: 'Completed',
  },
]

function ActivityLogs() {
  const [activities, setActivities] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) : demoActivities
    } catch {
      return demoActivities
    }
  })

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [selectedActivity, setSelectedActivity] = useState(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(activities))
  }, [activities])

  const filteredActivities = activities.filter((item) => {
    const searchText = search.toLowerCase()

    const matchesSearch =
      item.action.toLowerCase().includes(searchText) ||
      item.description.toLowerCase().includes(searchText) ||
      item.performedBy.toLowerCase().includes(searchText)

    const matchesCategory =
      category === 'All' || item.category === category

    return matchesSearch && matchesCategory
  })

  const formatDate = (date) => {
    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const clearLogs = () => {
    const confirmed = window.confirm(
      'Are you sure you want to clear all activity logs?'
    )

    if (confirmed) {
      setActivities([])
      setSelectedActivity(null)
    }
  }

  const categories = [
    'All',
    'Users',
    'Content',
    'Moderation',
    'Events',
    'Announcements',
  ]

  const todayCount = activities.filter((item) => {
    return new Date(item.date).toDateString() === new Date().toDateString()
  }).length

  const successCount = activities.filter(
    (item) => item.status === 'Success'
  ).length

  return (
    <div className="activity-page">
      <div className="activity-header">
        <div>
          <span className="activity-eyebrow">ADMINISTRATION</span>
          <h1>Activity Logs</h1>
          <p>Monitor and review administrative activities on your platform.</p>
        </div>

        <button className="activity-clear-btn" onClick={clearLogs}>
          Clear Logs
        </button>
      </div>

      <div className="activity-stats">
        <div className="activity-stat-card">
          <span>Total Activities</span>
          <h2>{activities.length}</h2>
          <small>Recorded activities</small>
        </div>

        <div className="activity-stat-card">
          <span>Today's Activities</span>
          <h2>{todayCount}</h2>
          <small>Activities recorded today</small>
        </div>

        <div className="activity-stat-card">
          <span>Successful Actions</span>
          <h2>{successCount}</h2>
          <small>Completed successfully</small>
        </div>
      </div>

      <div className="activity-filters">
        <input
          type="search"
          placeholder="Search activities..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {categories.map((item) => (
            <option value={item} key={item}>
              {item === 'All' ? 'All Categories' : item}
            </option>
          ))}
        </select>
      </div>

      <div className="activity-table-wrapper">
        <div className="activity-table-heading">
          <div>
            <h3>Recent Activities</h3>
            <p>History of platform management actions</p>
          </div>
          <span>{filteredActivities.length} records</span>
        </div>

        {filteredActivities.length === 0 ? (
          <div className="activity-empty">
            <div>◷</div>
            <h3>No activities found</h3>
            <p>Try changing your search or category filter.</p>
          </div>
        ) : (
          <div className="activity-table-scroll">
            <table className="activity-table">
              <thead>
                <tr>
                  <th>Activity</th>
                  <th>Category</th>
                  <th>Performed By</th>
                  <th>Date & Time</th>
                  <th>Status</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {filteredActivities.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.action}</strong>
                      <small>{item.description}</small>
                    </td>
                    <td>
                      <span className="activity-category">
                        {item.category}
                      </span>
                    </td>
                    <td>{item.performedBy}</td>
                    <td className="activity-date">
                      {formatDate(item.date)}
                    </td>
                    <td>
                      <span
                        className={`activity-status ${
                          item.status === 'Success' ? 'success' : 'completed'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="activity-view-btn"
                        onClick={() => setSelectedActivity(item)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedActivity && (
        <div
          className="activity-modal-overlay"
          onClick={() => setSelectedActivity(null)}
        >
          <div
            className="activity-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="activity-modal-header">
              <h2>Activity Details</h2>
              <button onClick={() => setSelectedActivity(null)}>×</button>
            </div>

            <div className="activity-detail-row">
              <span>Action</span>
              <strong>{selectedActivity.action}</strong>
            </div>

            <div className="activity-detail-row">
              <span>Description</span>
              <strong>{selectedActivity.description}</strong>
            </div>

            <div className="activity-detail-row">
              <span>Category</span>
              <strong>{selectedActivity.category}</strong>
            </div>

            <div className="activity-detail-row">
              <span>Performed By</span>
              <strong>{selectedActivity.performedBy}</strong>
            </div>

            <div className="activity-detail-row">
              <span>Date & Time</span>
              <strong>{formatDate(selectedActivity.date)}</strong>
            </div>

            <div className="activity-detail-row">
              <span>Status</span>
              <strong>{selectedActivity.status}</strong>
            </div>

            <button
              className="activity-modal-close"
              onClick={() => setSelectedActivity(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default ActivityLogs
