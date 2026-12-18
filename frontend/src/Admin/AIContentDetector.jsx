
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './AIContentDetector.css'

const STORAGE_KEY = 'campusSpotlitAIReviews'

const demoItems = [
  {
    id: 1,
    username: 'aarav.creates',
    type: 'Post',
    caption: 'Amazing moments from our college fest!',
    score: 86,
    risk: 'High',
    status: 'Pending',
    date: 'Today',
  },
  {
    id: 2,
    username: 'riya_diaries',
    type: 'Reel',
    caption: 'A day in my college life.',
    score: 54,
    risk: 'Medium',
    status: 'Pending',
    date: 'Today',
  },
  {
    id: 3,
    username: 'karthik.07',
    type: 'Post',
    caption: 'Had a wonderful day with my friends.',
    score: 18,
    risk: 'Low',
    status: 'Reviewed',
    date: 'Yesterday',
  },
  {
    id: 4,
    username: 'creative.sana',
    type: 'Reel',
    caption: 'My creative campus edit.',
    score: 92,
    risk: 'High',
    status: 'Flagged',
    date: 'Yesterday',
  },
]

function loadItems() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    return Array.isArray(saved) ? saved : demoItems
  } catch {
    return demoItems
  }
}

function AIContentDetector() {
  const navigate = useNavigate()
  const [items, setItems] = useState(loadItems)
  const [search, setSearch] = useState('')
  const [riskFilter, setRiskFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedItem, setSelectedItem] = useState(null)

  const saveItems = (updated) => {
    setItems(updated)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  }

  const updateStatus = (id, status) => {
    const updated = items.map((item) =>
      item.id === id ? { ...item, status } : item
    )
    saveItems(updated)
    setSelectedItem(null)
  }

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        item.username.toLowerCase().includes(search.toLowerCase()) ||
        item.caption.toLowerCase().includes(search.toLowerCase())

      const matchesRisk =
        riskFilter === 'All' || item.risk === riskFilter

      const matchesStatus =
        statusFilter === 'All' || item.status === statusFilter

      return matchesSearch && matchesRisk && matchesStatus
    })
  }, [items, search, riskFilter, statusFilter])

  const highRisk = items.filter((item) => item.risk === 'High').length
  const pending = items.filter((item) => item.status === 'Pending').length
  const reviewed = items.filter((item) => item.status === 'Reviewed').length

  return (
    <div className="ai-admin-page">
      <header className="ai-admin-header">
        <div>
          <button
            className="ai-back-button"
            onClick={() => navigate('/admin')}
          >
            ← Back to Dashboard
          </button>

          <p className="ai-eyebrow">CONTENT SAFETY</p>
          <h1>AI Content Detector</h1>
          <p className="ai-subtitle">
            Review content and manage suspicious uploads.
          </p>
        </div>

        <div className="ai-demo-label">
          DEMO REVIEW DATA
        </div>
      </header>

      <div className="ai-notice">
        <strong>Demo mode:</strong> AI likelihood scores shown here are
        sample values, not real AI analysis. Connect a detection model
        to generate actual results.
      </div>

      <section className="ai-stats-grid">
        <div className="ai-stat-card">
          <span>Total Reviewed Items</span>
          <strong>{items.length}</strong>
          <small>Posts and reels</small>
        </div>

        <div className="ai-stat-card">
          <span>High AI Likelihood</span>
          <strong>{highRisk}</strong>
          <small>Needs closer inspection</small>
        </div>

        <div className="ai-stat-card">
          <span>Pending Review</span>
          <strong>{pending}</strong>
          <small>Awaiting admin action</small>
        </div>

        <div className="ai-stat-card">
          <span>Reviewed</span>
          <strong>{reviewed}</strong>
          <small>Marked as reviewed</small>
        </div>
      </section>

      <section className="ai-content-panel">
        <div className="ai-panel-heading">
          <div>
            <h2>Content Review Queue</h2>
            <p>Inspect uploads and update their review status.</p>
          </div>
        </div>

        <div className="ai-filters">
          <input
            type="search"
            placeholder="Search username or caption..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={riskFilter}
            onChange={(event) => setRiskFilter(event.target.value)}
          >
            <option value="All">All AI Likelihood</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Reviewed">Reviewed</option>
            <option value="Flagged">Flagged</option>
          </select>
        </div>

        <div className="ai-table-wrap">
          <table className="ai-review-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Content</th>
                <th>AI Likelihood</th>
                <th>Review Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredItems.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>@{item.username}</strong>
                    <small>{item.date}</small>
                  </td>

                  <td>
                    <span className="ai-type">{item.type}</span>
                    <p className="ai-caption">{item.caption}</p>
                  </td>

                  <td>
                    <div className="ai-score">
                      <strong>{item.score}%</strong>
                      <span className={`ai-risk ${item.risk.toLowerCase()}`}>
                        {item.risk}
                      </span>
                    </div>
                  </td>

                  <td>
                    <span className={`ai-status ${item.status.toLowerCase()}`}>
                      {item.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="ai-review-button"
                      onClick={() => setSelectedItem(item)}
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredItems.length === 0 && (
            <div className="ai-empty">
              <span>✧</span>
              <h3>No matching content</h3>
              <p>Try changing your search or filters.</p>
            </div>
          )}
        </div>
      </section>

      {selectedItem && (
        <div
          className="ai-modal-overlay"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="ai-review-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="ai-modal-close"
              onClick={() => setSelectedItem(null)}
            >
              ×
            </button>

            <p className="ai-eyebrow">CONTENT REVIEW</p>
            <h2>@{selectedItem.username}</h2>

            <div className="ai-detail-box">
              <span>Content type</span>
              <strong>{selectedItem.type}</strong>
            </div>

            <div className="ai-detail-box">
              <span>Caption</span>
              <strong>{selectedItem.caption}</strong>
            </div>

            <div className="ai-detail-box">
              <span>Demo AI likelihood score</span>
              <strong>
                {selectedItem.score}% · {selectedItem.risk}
              </strong>
            </div>

            <div className="ai-detail-box">
              <span>Current status</span>
              <strong>{selectedItem.status}</strong>
            </div>

            <p className="ai-modal-note">
              This sample score is not a verified AI detection result.
              Review the content manually before taking action.
            </p>

            <div className="ai-modal-actions">
              <button
                className="ai-mark-reviewed"
                onClick={() => updateStatus(selectedItem.id, 'Reviewed')}
              >
                Mark Reviewed
              </button>

              <button
                className="ai-flag-button"
                onClick={() => updateStatus(selectedItem.id, 'Flagged')}
              >
                Flag Content
              </button>

              <button
                className="ai-pending-button"
                onClick={() => updateStatus(selectedItem.id, 'Pending')}
              >
                Keep Pending
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AIContentDetector
