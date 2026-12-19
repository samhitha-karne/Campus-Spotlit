
import { useEffect, useState } from 'react'
import './AnnouncementsManagement.css'

const STORAGE_KEY = 'campusSpotlitAdminAnnouncements'

const sampleAnnouncements = [
  {
    id: 1,
    title: 'Welcome to Campus Spotlit!',
    message: 'Stay connected with your campus community. Share your moments, discover events and get noticed!',
    category: 'General',
    audience: 'All Students',
    date: '2026-12-16',
    status: 'Published',
  },
  {
    id: 2,
    title: 'Annual College Fest Registration',
    message: 'Registrations are now open for the annual college fest. Participate and showcase your talents!',
    category: 'Events',
    audience: 'All Students',
    date: '2026-12-18',
    status: 'Draft',
  },
]

function AnnouncementsManagement() {
  const [announcements, setAnnouncements] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) : sampleAnnouncements
    } catch {
      return sampleAnnouncements
    }
  })

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const emptyForm = {
    title: '',
    message: '',
    category: 'General',
    audience: 'All Students',
    date: new Date().toISOString().slice(0, 10),
    status: 'Draft',
  }

  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(announcements))
  }, [announcements])

  const filteredAnnouncements = announcements.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.message.toLowerCase().includes(search.toLowerCase())

    const matchesFilter = filter === 'All' || item.status === filter

    return matchesSearch && matchesFilter
  })

  const openCreateForm = () => {
    setEditingId(null)
    setForm(emptyForm)
    setShowForm(true)
  }

  const openEditForm = (item) => {
    setEditingId(item.id)
    setForm({
      title: item.title,
      message: item.message,
      category: item.category,
      audience: item.audience,
      date: item.date,
      status: item.status,
    })
    setShowForm(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!form.title.trim() || !form.message.trim()) {
      alert('Please enter announcement title and message.')
      return
    }

    if (editingId) {
      setAnnouncements((prev) =>
        prev.map((item) =>
          item.id === editingId ? { ...form, id: editingId } : item
        )
      )
    } else {
      setAnnouncements((prev) => [
        { ...form, id: Date.now() },
        ...prev,
      ])
    }

    setShowForm(false)
    setEditingId(null)
    setForm(emptyForm)
  }

  const toggleStatus = (id) => {
    setAnnouncements((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: item.status === 'Published' ? 'Draft' : 'Published',
            }
          : item
      )
    )
  }

  const deleteAnnouncement = (id) => {
    if (window.confirm('Are you sure you want to delete this announcement?')) {
      setAnnouncements((prev) => prev.filter((item) => item.id !== id))
    }
  }

  const publishedCount = announcements.filter(
    (item) => item.status === 'Published'
  ).length

  const draftCount = announcements.filter(
    (item) => item.status === 'Draft'
  ).length

  return (
    <div className="announcement-page">
      <div className="announcement-header">
        <div>
          <span className="announcement-eyebrow">ADMINISTRATION</span>
          <h1>Announcements</h1>
          <p>Create and manage important campus announcements.</p>
        </div>

        <button className="announcement-create-btn" onClick={openCreateForm}>
          + Create Announcement
        </button>
      </div>

      <div className="announcement-stats">
        <div className="announcement-stat-card">
          <span>Total Announcements</span>
          <h2>{announcements.length}</h2>
        </div>

        <div className="announcement-stat-card">
          <span>Published</span>
          <h2>{publishedCount}</h2>
        </div>

        <div className="announcement-stat-card">
          <span>Drafts</span>
          <h2>{draftCount}</h2>
        </div>
      </div>

      <div className="announcement-toolbar">
        <input
          type="search"
          placeholder="Search announcements..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="All">All Announcements</option>
          <option value="Published">Published</option>
          <option value="Draft">Drafts</option>
        </select>
      </div>

      <div className="announcement-list">
        {filteredAnnouncements.length === 0 ? (
          <div className="announcement-empty">
            <h3>No announcements found</h3>
            <p>Create an announcement or change your search.</p>
          </div>
        ) : (
          filteredAnnouncements.map((item) => (
            <div className="announcement-card" key={item.id}>
              <div className="announcement-card-top">
                <div>
                  <span className="announcement-category">{item.category}</span>
                  <h3>{item.title}</h3>
                </div>

                <span
                  className={`announcement-status ${
                    item.status === 'Published' ? 'published' : 'draft'
                  }`}
                >
                  {item.status}
                </span>
              </div>

              <p className="announcement-message">{item.message}</p>

              <div className="announcement-meta">
                <span>Audience: {item.audience}</span>
                <span>Date: {item.date}</span>
              </div>

              <div className="announcement-actions">
                <button onClick={() => openEditForm(item)}>Edit</button>

                <button
                  className="announcement-publish"
                  onClick={() => toggleStatus(item.id)}
                >
                  {item.status === 'Published' ? 'Unpublish' : 'Publish'}
                </button>

                <button
                  className="announcement-delete"
                  onClick={() => deleteAnnouncement(item.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showForm && (
        <div className="announcement-modal-overlay">
          <form className="announcement-modal" onSubmit={handleSubmit}>
            <div className="announcement-modal-heading">
              <div>
                <span className="announcement-eyebrow">ANNOUNCEMENT</span>
                <h2>{editingId ? 'Edit Announcement' : 'Create Announcement'}</h2>
              </div>
              <button
                type="button"
                className="announcement-close"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>

            <label>Announcement Title</label>
            <input
              type="text"
              placeholder="Enter announcement title"
              value={form.title}
              onChange={(e) =>
                setForm({ ...form, title: e.target.value })
              }
              required
            />

            <label>Message</label>
            <textarea
              placeholder="Write your announcement..."
              rows="5"
              value={form.message}
              onChange={(e) =>
                setForm({ ...form, message: e.target.value })
              }
              required
            />

            <div className="announcement-form-row">
              <div>
                <label>Category</label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                >
                  <option>General</option>
                  <option>Events</option>
                  <option>Academic</option>
                  <option>Important</option>
                  <option>Placement</option>
                </select>
              </div>

              <div>
                <label>Audience</label>
                <select
                  value={form.audience}
                  onChange={(e) =>
                    setForm({ ...form, audience: e.target.value })
                  }
                >
                  <option>All Students</option>
                  <option>My College</option>
                  <option>Selected Colleges</option>
                </select>
              </div>
            </div>

            <label>Announcement Date</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) =>
                setForm({ ...form, date: e.target.value })
              }
              required
            />

            <label>Publication Status</label>
            <select
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value })
              }
            >
              <option>Draft</option>
              <option>Published</option>
            </select>

            <div className="announcement-form-actions">
              <button
                type="button"
                className="announcement-cancel"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
              <button type="submit" className="announcement-save">
                {editingId ? 'Save Changes' : 'Create Announcement'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default AnnouncementsManagement
