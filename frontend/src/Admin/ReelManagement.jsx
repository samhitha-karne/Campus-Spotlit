
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './ReelManagement.css'

const STORAGE_KEY = 'campusSpotlitReels'

function readReels() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

function ReelManagement() {
  const navigate = useNavigate()
  const [reels, setReels] = useState(readReels)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [selectedReel, setSelectedReel] = useState(null)

  const saveReels = (updatedReels) => {
    setReels(updatedReels)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedReels))
  }

  const filteredReels = useMemo(() => {
    return reels.filter((reel) => {
      const caption = reel.caption || reel.description || ''
      const username = reel.username || reel.name || ''
      const matchesSearch =
        caption.toLowerCase().includes(search.toLowerCase()) ||
        username.toLowerCase().includes(search.toLowerCase())

      const status = reel.status || 'Published'
      const matchesFilter =
        filter === 'All' || status.toLowerCase() === filter.toLowerCase()

      return matchesSearch && matchesFilter
    })
  }, [reels, search, filter])

  const toggleStatus = (id) => {
    const updated = reels.map((reel, index) => {
      const reelId = reel.id ?? index
      if (String(reelId) !== String(id)) return reel

      return {
        ...reel,
        status:
          (reel.status || 'Published') === 'Published'
            ? 'Hidden'
            : 'Published',
      }
    })

    saveReels(updated)
  }

  const deleteReel = (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this reel?'
    )

    if (!confirmed) return

    const updated = reels.filter(
      (reel, index) => String(reel.id ?? index) !== String(id)
    )

    saveReels(updated)
    setSelectedReel(null)
  }

  const publishedCount = reels.filter(
    (reel) => (reel.status || 'Published') === 'Published'
  ).length

  const hiddenCount = reels.length - publishedCount

  const getVideo = (reel) =>
    reel.video || reel.videoUrl || reel.url || ''

  const getUsername = (reel) =>
    reel.username || reel.name || reel.fullName || 'Unknown Student'

  const getCaption = (reel) =>
    reel.caption || reel.description || 'No caption added'

  return (
    <div className="reel-admin-page">
      <header className="reel-admin-header">
        <div>
          <button
            className="reel-back-button"
            onClick={() => navigate('/admin')}
          >
            ← Back to Dashboard
          </button>
          <p className="reel-admin-eyebrow">CONTENT MANAGEMENT</p>
          <h1>Reel Management</h1>
          <p className="reel-admin-subtitle">
            Review and manage reels shared by students.
          </p>
        </div>

        <button
          className="reel-refresh-button"
          onClick={() => setReels(readReels())}
        >
          ↻ Refresh
        </button>
      </header>

      <section className="reel-admin-stats">
        <div className="reel-stat-card">
          <span>Total Reels</span>
          <strong>{reels.length}</strong>
          <small>All submitted reels</small>
        </div>

        <div className="reel-stat-card">
          <span>Published</span>
          <strong>{publishedCount}</strong>
          <small>Visible reels</small>
        </div>

        <div className="reel-stat-card">
          <span>Hidden</span>
          <strong>{hiddenCount}</strong>
          <small>Not visible to students</small>
        </div>
      </section>

      <section className="reel-admin-content">
        <div className="reel-toolbar">
          <input
            type="text"
            placeholder="Search by username or caption..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="All">All Reels</option>
            <option value="Published">Published</option>
            <option value="Hidden">Hidden</option>
          </select>
        </div>

        {filteredReels.length === 0 ? (
          <div className="reel-empty-state">
            <div>▷</div>
            <h2>No reels found</h2>
            <p>
              Reels will appear here when they are saved to the
              Campus Spotlit reels storage.
            </p>
          </div>
        ) : (
          <div className="reel-admin-grid">
            {filteredReels.map((reel, index) => {
              const id = reel.id ?? index
              const status = reel.status || 'Published'
              const video = getVideo(reel)

              return (
                <article className="reel-admin-card" key={id}>
                  <div className="reel-preview">
                    {video ? (
                      <video
                        src={video}
                        controls
                        preload="metadata"
                        playsInline
                      />
                    ) : reel.thumbnail || reel.image ? (
                      <img
                        src={reel.thumbnail || reel.image}
                        alt="Reel preview"
                      />
                    ) : (
                      <div className="reel-no-preview">
                        <span>▷</span>
                        <small>Preview unavailable</small>
                      </div>
                    )}

                    <span
                      className={`reel-status ${
                        status === 'Hidden' ? 'hidden' : ''
                      }`}
                    >
                      {status}
                    </span>
                  </div>

                  <div className="reel-card-details">
                    <strong>@{getUsername(reel)}</strong>
                    <p>{getCaption(reel)}</p>

                    <div className="reel-card-meta">
                      <span>♥ {reel.likes ?? 0}</span>
                      <span>◉ {reel.views ?? 0} views</span>
                    </div>

                    <div className="reel-card-actions">
                      <button
                        className="reel-view-button"
                        onClick={() => setSelectedReel(reel)}
                      >
                        View Details
                      </button>

                      <button
                        className="reel-toggle-button"
                        onClick={() => toggleStatus(id)}
                      >
                        {status === 'Published' ? 'Hide' : 'Publish'}
                      </button>

                      <button
                        className="reel-delete-button"
                        onClick={() => deleteReel(id)}
                        aria-label="Delete reel"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {selectedReel && (
        <div
          className="reel-modal-overlay"
          onClick={() => setSelectedReel(null)}
        >
          <div
            className="reel-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="reel-modal-close"
              onClick={() => setSelectedReel(null)}
            >
              ×
            </button>

            <p className="reel-admin-eyebrow">REEL DETAILS</p>
            <h2>@{getUsername(selectedReel)}</h2>
            <p>{getCaption(selectedReel)}</p>

            {getVideo(selectedReel) && (
              <video
                className="reel-modal-video"
                src={getVideo(selectedReel)}
                controls
                playsInline
              />
            )}

            <div className="reel-modal-info">
              <span>Status: {selectedReel.status || 'Published'}</span>
              <span>Likes: {selectedReel.likes ?? 0}</span>
              <span>Views: {selectedReel.views ?? 0}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ReelManagement
