
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './CommentModeration.css'

const STORAGE_KEY = 'campusSpotlitAdminComments'

const demoComments = [
  {
    id: 1,
    username: 'aarav.creates',
    postAuthor: 'riya_diaries',
    comment: 'This event was absolutely amazing! Great memories.',
    status: 'Pending',
    date: 'Today',
  },
  {
    id: 2,
    username: 'student_2026',
    postAuthor: 'campus.vibes',
    comment: 'Thank you for sharing these pictures!',
    status: 'Approved',
    date: 'Today',
  },
  {
    id: 3,
    username: 'creative_sana',
    postAuthor: 'aarav.creates',
    comment: 'Please stop posting this kind of content.',
    status: 'Flagged',
    date: 'Yesterday',
  },
  {
    id: 4,
    username: 'karthik.07',
    postAuthor: 'riya_diaries',
    comment: 'Loved the performance!',
    status: 'Pending',
    date: 'Yesterday',
  },
]

function loadComments() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    return Array.isArray(saved) ? saved : demoComments
  } catch {
    return demoComments
  }
}

function CommentModeration() {
  const navigate = useNavigate()
  const [comments, setComments] = useState(loadComments)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [selectedComment, setSelectedComment] = useState(null)

  const saveComments = (updated) => {
    setComments(updated)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  }

  const updateStatus = (id, status) => {
    const updated = comments.map((comment) =>
      comment.id === id ? { ...comment, status } : comment
    )

    saveComments(updated)
    setSelectedComment(null)
  }

  const deleteComment = (id) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) {
      return
    }

    saveComments(comments.filter((comment) => comment.id !== id))
    setSelectedComment(null)
  }

  const filteredComments = useMemo(() => {
    return comments.filter((comment) => {
      const query = search.toLowerCase()

      const matchesSearch =
        (comment.username || '').toLowerCase().includes(query) ||
        (comment.postAuthor || '').toLowerCase().includes(query) ||
        (comment.comment || '').toLowerCase().includes(query)

      const matchesFilter =
        filter === 'All' || comment.status === filter

      return matchesSearch && matchesFilter
    })
  }, [comments, search, filter])

  const pendingCount = comments.filter(
    (comment) => comment.status === 'Pending'
  ).length

  const approvedCount = comments.filter(
    (comment) => comment.status === 'Approved'
  ).length

  const flaggedCount = comments.filter(
    (comment) => comment.status === 'Flagged'
  ).length

  return (
    <div className="comment-admin-page">
      <header className="comment-admin-header">
        <div>
          <button
            className="comment-back-button"
            onClick={() => navigate('/admin')}
          >
            ← Back to Dashboard
          </button>

          <p className="comment-eyebrow">COMMUNITY SAFETY</p>
          <h1>Comment Moderation</h1>
          <p className="comment-subtitle">
            Review and manage comments shared by students.
          </p>
        </div>

        <button
          className="comment-refresh-button"
          onClick={() => setComments(loadComments())}
        >
          ↻ Refresh
        </button>
      </header>

      <div className="comment-demo-notice">
        <strong>Demo data:</strong> These are sample comments saved in
        admin-only browser storage. Connect the student comment storage
        to moderate actual comments from the feed.
      </div>

      <section className="comment-stats-grid">
        <div className="comment-stat-card">
          <span>Total Comments</span>
          <strong>{comments.length}</strong>
          <small>All comments</small>
        </div>

        <div className="comment-stat-card">
          <span>Pending</span>
          <strong>{pendingCount}</strong>
          <small>Awaiting review</small>
        </div>

        <div className="comment-stat-card">
          <span>Approved</span>
          <strong>{approvedCount}</strong>
          <small>Approved comments</small>
        </div>

        <div className="comment-stat-card">
          <span>Flagged</span>
          <strong>{flaggedCount}</strong>
          <small>Needs attention</small>
        </div>
      </section>

      <section className="comment-content-panel">
        <div className="comment-panel-heading">
          <div>
            <h2>All Comments</h2>
            <p>Check comments and take moderation actions.</p>
          </div>
        </div>

        <div className="comment-toolbar">
          <input
            type="search"
            placeholder="Search username or comment..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="All">All Comments</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Flagged">Flagged</option>
          </select>
        </div>

        {filteredComments.length === 0 ? (
          <div className="comment-empty-state">
            <span>☷</span>
            <h3>No comments found</h3>
            <p>Try another search or filter.</p>
          </div>
        ) : (
          <div className="comment-list">
            {filteredComments.map((comment) => (
              <article className="comment-card" key={comment.id}>
                <div className="comment-card-top">
                  <div className="comment-avatar">
                    {(comment.username || '?').charAt(0).toUpperCase()}
                  </div>

                  <div className="comment-user-info">
                    <strong>@{comment.username}</strong>
                    <span>
                      Commented on @{comment.postAuthor}'s post · {comment.date}
                    </span>
                  </div>

                  <span
                    className={`comment-status ${comment.status.toLowerCase()}`}
                  >
                    {comment.status}
                  </span>
                </div>

                <p className="comment-message">{comment.comment}</p>

                <div className="comment-card-actions">
                  <button
                    className="comment-view-button"
                    onClick={() => setSelectedComment(comment)}
                  >
                    View Details
                  </button>

                  {comment.status !== 'Approved' && (
                    <button
                      className="comment-approve-button"
                      onClick={() => updateStatus(comment.id, 'Approved')}
                    >
                      Approve
                    </button>
                  )}

                  {comment.status !== 'Flagged' && (
                    <button
                      className="comment-flag-button"
                      onClick={() => updateStatus(comment.id, 'Flagged')}
                    >
                      Flag
                    </button>
                  )}

                  <button
                    className="comment-delete-button"
                    onClick={() => deleteComment(comment.id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {selectedComment && (
        <div
          className="comment-modal-overlay"
          onClick={() => setSelectedComment(null)}
        >
          <div
            className="comment-detail-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="comment-modal-close"
              onClick={() => setSelectedComment(null)}
            >
              ×
            </button>

            <p className="comment-eyebrow">COMMENT DETAILS</p>
            <h2>@{selectedComment.username}</h2>

            <div className="comment-detail-box">
              <span>Comment</span>
              <p>{selectedComment.comment}</p>
            </div>

            <div className="comment-detail-box">
              <span>Posted on</span>
              <strong>@{selectedComment.postAuthor}'s post</strong>
            </div>

            <div className="comment-detail-box">
              <span>Current status</span>
              <strong>{selectedComment.status}</strong>
            </div>

            <div className="comment-modal-actions">
              <button
                className="comment-approve-button"
                onClick={() => updateStatus(selectedComment.id, 'Approved')}
              >
                Approve
              </button>

              <button
                className="comment-flag-button"
                onClick={() => updateStatus(selectedComment.id, 'Flagged')}
              >
                Flag
              </button>

              <button
                className="comment-delete-button"
                onClick={() => deleteComment(selectedComment.id)}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CommentModeration
