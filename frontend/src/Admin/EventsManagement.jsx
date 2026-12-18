
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import './EventsManagement.css'

const demoEvents = [
  {
    id: 1,
    title: 'Annual College Fest 2026',
    college: 'Loyola Academy',
    category: 'Cultural',
    date: '2026-12-22',
    time: '10:00',
    venue: 'College Auditorium',
    description: 'A celebration of music, dance and campus talent.',
    status: 'Published',
  },
  {
    id: 2,
    title: 'Tech Innovation Summit',
    college: 'ABC Degree College',
    category: 'Technical',
    date: '2026-12-26',
    time: '11:00',
    venue: 'Seminar Hall',
    description: 'Explore technology, innovation and new ideas.',
    status: 'Published',
  },
  {
    id: 3,
    title: 'Inter College Sports Meet',
    college: 'City College',
    category: 'Sports',
    date: '2027-01-05',
    time: '09:00',
    venue: 'Sports Ground',
    description: 'A competitive sports event for college students.',
    status: 'Draft',
  },
  {
    id: 4,
    title: 'Photography Exhibition',
    college: 'Loyola Academy',
    category: 'Arts',
    date: '2027-01-12',
    time: '12:00',
    venue: 'Art Gallery',
    description: 'Showcase your creativity through photography.',
    status: 'Published',
  },
]

const emptyForm = {
  title: '',
  college: '',
  category: 'Cultural',
  date: '',
  time: '',
  venue: '',
  description: '',
}

function EventsManagement() {
  const [events, setEvents] = useState(() => {
    try {
      const saved = localStorage.getItem('campusSpotlitAdminEvents')
      return saved ? JSON.parse(saved) : demoEvents
    } catch {
      return demoEvents
    }
  })

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const saveEvents = (updated) => {
    setEvents(updated)
    localStorage.setItem(
      'campusSpotlitAdminEvents',
      JSON.stringify(updated)
    )
  }

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesSearch = [
        event.title,
        event.college,
        event.category,
        event.venue,
      ].join(' ').toLowerCase().includes(search.toLowerCase())

      const matchesFilter =
        filter === 'All' || event.status === filter

      return matchesSearch && matchesFilter
    })
  }, [events, search, filter])

  const openCreateForm = () => {
    setEditingId(null)
    setForm(emptyForm)
    setShowForm(true)
  }

  const openEditForm = (event) => {
    setEditingId(event.id)
    setForm({
      title: event.title,
      college: event.college,
      category: event.category,
      date: event.date,
      time: event.time,
      venue: event.venue,
      description: event.description,
    })
    setShowForm(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (editingId) {
      const updated = events.map((event) =>
        event.id === editingId
          ? { ...event, ...form }
          : event
      )
      saveEvents(updated)
    } else {
      const newEvent = {
        ...form,
        id: Date.now(),
        status: 'Draft',
      }
      saveEvents([newEvent, ...events])
    }

    setShowForm(false)
    setEditingId(null)
    setForm(emptyForm)
  }

  const toggleStatus = (id) => {
    const updated = events.map((event) =>
      event.id === id
        ? {
            ...event,
            status: event.status === 'Published' ? 'Draft' : 'Published',
          }
        : event
    )
    saveEvents(updated)
  }

  const deleteEvent = (id) => {
    if (!window.confirm('Delete this event permanently?')) return
    saveEvents(events.filter((event) => event.id !== id))
  }

  const published = events.filter((e) => e.status === 'Published').length
  const drafts = events.filter((e) => e.status === 'Draft').length

  return (
    <div className="events-page">
      <header className="events-header">
        <div>
          <Link to="/admin" className="events-back">
            ← Admin Dashboard
          </Link>
          <p className="events-eyebrow">CAMPUS SPOTLIT ADMIN</p>
          <h1>Events Management</h1>
          <p className="events-subtitle">
            Create, organize and manage campus events.
          </p>
        </div>

        <button className="events-create-btn" onClick={openCreateForm}>
          + Create Event
        </button>
      </header>

      <section className="events-stats">
        <div className="event-stat-card">
          <span>▣</span>
          <div>
            <p>Total Events</p>
            <h2>{events.length}</h2>
          </div>
        </div>

        <div className="event-stat-card">
          <span>✓</span>
          <div>
            <p>Published</p>
            <h2>{published}</h2>
          </div>
        </div>

        <div className="event-stat-card">
          <span>◷</span>
          <div>
            <p>Drafts</p>
            <h2>{drafts}</h2>
          </div>
        </div>
      </section>

      <section className="events-content">
        <div className="events-toolbar">
          <div>
            <h2>All Events</h2>
            <p>Manage your campus community events.</p>
          </div>

          <input
            type="search"
            placeholder="Search events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="events-filters">
          {['All', 'Published', 'Draft'].map((item) => (
            <button
              key={item}
              className={filter === item ? 'active' : ''}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="events-grid">
          {filteredEvents.map((event) => (
            <article className="event-card" key={event.id}>
              <div className="event-card-top">
                <span className="event-category">
                  {event.category}
                </span>
                <span className={`event-status ${event.status.toLowerCase()}`}>
                  {event.status}
                </span>
              </div>

              <div className="event-date-box">
                <span>
                  {new Date(`${event.date}T00:00:00`).toLocaleDateString(
                    'en-IN',
                    { month: 'short' }
                  )}
                </span>
                <strong>
                  {new Date(`${event.date}T00:00:00`).getDate()}
                </strong>
              </div>

              <h3>{event.title}</h3>
              <p className="event-college">{event.college}</p>
              <p className="event-description">{event.description}</p>

              <div className="event-info">
                <p>◷ {event.time}</p>
                <p>⌖ {event.venue}</p>
              </div>

              <div className="event-card-actions">
                <button onClick={() => openEditForm(event)}>
                  Edit
                </button>

                <button onClick={() => toggleStatus(event.id)}>
                  {event.status === 'Published' ? 'Unpublish' : 'Publish'}
                </button>

                <button
                  className="event-delete-btn"
                  onClick={() => deleteEvent(event.id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}

          {filteredEvents.length === 0 && (
            <div className="events-empty">
              No events found. Create your first event!
            </div>
          )}
        </div>
      </section>

      {showForm && (
        <div
          className="event-modal-overlay"
          onClick={() => setShowForm(false)}
        >
          <div
            className="event-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="event-modal-close"
              onClick={() => setShowForm(false)}
            >
              ×
            </button>

            <p className="events-eyebrow">
              CAMPUS SPOTLIT ADMIN
            </p>

            <h2>{editingId ? 'Edit Event' : 'Create New Event'}</h2>

            <form onSubmit={handleSubmit}>
              <label>Event Name</label>
              <input
                required
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                placeholder="Enter event name"
              />

              <label>College Name</label>
              <input
                required
                value={form.college}
                onChange={(e) =>
                  setForm({ ...form, college: e.target.value })
                }
                placeholder="Enter college name"
              />

              <label>Category</label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
              >
                <option>Cultural</option>
                <option>Technical</option>
                <option>Sports</option>
                <option>Arts</option>
                <option>Workshop</option>
                <option>Other</option>
              </select>

              <div className="event-form-row">
                <div>
                  <label>Date</label>
                  <input
                    type="date"
                    required
                    value={form.date}
                    onChange={(e) =>
                      setForm({ ...form, date: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label>Time</label>
                  <input
                    type="time"
                    required
                    value={form.time}
                    onChange={(e) =>
                      setForm({ ...form, time: e.target.value })
                    }
                  />
                </div>
              </div>

              <label>Venue</label>
              <input
                required
                value={form.venue}
                onChange={(e) =>
                  setForm({ ...form, venue: e.target.value })
                }
                placeholder="Enter event venue"
              />

              <label>Description</label>
              <textarea
                required
                rows="3"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Describe your event..."
              />

              <button type="submit" className="event-save-btn">
                {editingId ? 'Save Changes' : 'Create Event'}
              </button>
            </form>
          </div>
        </div>
      )}

      <p className="events-demo-note">
        Demo data is stored in this browser. Connect the student event feed
        to publish events across student accounts.
      </p>
    </div>
  )
}

export default EventsManagement
