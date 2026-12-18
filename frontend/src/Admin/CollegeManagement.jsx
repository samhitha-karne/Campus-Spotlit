
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './CollegeManagement.css'

const STORAGE_KEY = 'campusSpotlitColleges'

function getColleges() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

function CollegeManagement() {
  const navigate = useNavigate()

  const [colleges, setColleges] = useState(getColleges)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const [form, setForm] = useState({
    name: '',
    location: '',
    email: '',
    status: 'Active',
  })

  const saveColleges = (updated) => {
    setColleges(updated)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  }

  const filteredColleges = useMemo(() => {
    return colleges.filter((college) => {
      const searchText = search.toLowerCase()

      const matchesSearch =
        college.name?.toLowerCase().includes(searchText) ||
        college.location?.toLowerCase().includes(searchText) ||
        college.email?.toLowerCase().includes(searchText)

      const matchesStatus =
        statusFilter === 'All' || college.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [colleges, search, statusFilter])

  const activeCount = colleges.filter(
    (college) => college.status === 'Active'
  ).length

  const inactiveCount = colleges.filter(
    (college) => college.status === 'Inactive'
  ).length

  const openAddForm = () => {
    setEditingId(null)
    setForm({
      name: '',
      location: '',
      email: '',
      status: 'Active',
    })
    setShowForm(true)
  }

  const openEditForm = (college) => {
    setEditingId(college.id)
    setForm({
      name: college.name || '',
      location: college.location || '',
      email: college.email || '',
      status: college.status || 'Active',
    })
    setShowForm(true)
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const nameExists = colleges.some(
      (college) =>
        college.name.toLowerCase() === form.name.trim().toLowerCase() &&
        college.id !== editingId
    )

    if (nameExists) {
      alert('This college is already added.')
      return
    }

    let updated

    if (editingId) {
      updated = colleges.map((college) =>
        college.id === editingId
          ? { ...college, ...form, name: form.name.trim() }
          : college
      )
    } else {
      const newCollege = {
        id: `college-${Date.now()}`,
        ...form,
        name: form.name.trim(),
        createdAt: new Date().toISOString(),
      }

      updated = [newCollege, ...colleges]
    }

    saveColleges(updated)
    setShowForm(false)
  }

  const handleDelete = (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this college?'
    )

    if (!confirmed) return

    saveColleges(colleges.filter((college) => college.id !== id))
  }

  const toggleStatus = (college) => {
    const updated = colleges.map((item) =>
      item.id === college.id
        ? {
            ...item,
            status: item.status === 'Active' ? 'Inactive' : 'Active',
          }
        : item
    )

    saveColleges(updated)
  }

  return (
    <div className="college-page">

      <header className="college-header">
        <div>
          <button
            className="college-back"
            onClick={() => navigate('/admin')}
          >
            ← Back to Dashboard
          </button>

          <span className="college-eyebrow">ADMINISTRATION</span>
          <h1>College Management</h1>
          <p>Manage colleges registered on Campus Spotlit.</p>
        </div>

        <button className="college-add-button" onClick={openAddForm}>
          + Add College
        </button>
      </header>

      <section className="college-stats">

        <div className="college-stat-card">
          <span>Total Colleges</span>
          <strong>{colleges.length}</strong>
          <small>Registered colleges</small>
        </div>

        <div className="college-stat-card">
          <span>Active Colleges</span>
          <strong>{activeCount}</strong>
          <small>Currently active</small>
        </div>

        <div className="college-stat-card">
          <span>Inactive Colleges</span>
          <strong>{inactiveCount}</strong>
          <small>Currently inactive</small>
        </div>

      </section>

      <section className="college-content">

        <div className="college-content-heading">
          <div>
            <h2>Registered Colleges</h2>
            <p>View and manage your college directory.</p>
          </div>

          <span>{filteredColleges.length} results</span>
        </div>

        <div className="college-filters">

          <input
            type="search"
            placeholder="Search college, location or email..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

        </div>

        <div className="college-table-wrapper">

          <table className="college-table">
            <thead>
              <tr>
                <th>College</th>
                <th>Location</th>
                <th>Contact Email</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredColleges.map((college) => (
                <tr key={college.id}>
                  <td>
                    <div className="college-name-cell">
                      <div className="college-initial">
                        {college.name?.charAt(0)?.toUpperCase()}
                      </div>
                      <strong>{college.name}</strong>
                    </div>
                  </td>

                  <td>{college.location || '—'}</td>
                  <td>{college.email || '—'}</td>

                  <td>
                    <span
                      className={`college-status ${
                        college.status === 'Active'
                          ? 'college-active'
                          : 'college-inactive'
                      }`}
                    >
                      {college.status}
                    </span>
                  </td>

                  <td>
                    <div className="college-actions">
                      <button
                        className="college-edit"
                        onClick={() => openEditForm(college)}
                      >
                        Edit
                      </button>

                      <button
                        className="college-toggle"
                        onClick={() => toggleStatus(college)}
                      >
                        {college.status === 'Active'
                          ? 'Deactivate'
                          : 'Activate'}
                      </button>

                      <button
                        className="college-delete"
                        onClick={() => handleDelete(college.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredColleges.length === 0 && (
                <tr>
                  <td colSpan="5">
                    <div className="college-empty">
                      <span>⌂</span>
                      <h3>No colleges found</h3>
                      <p>
                        {colleges.length === 0
                          ? 'Add your first college to get started.'
                          : 'Try changing your search or status filter.'}
                      </p>

                      {colleges.length === 0 && (
                        <button onClick={openAddForm}>
                          + Add College
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>

        </div>
      </section>

      {showForm && (
        <div
          className="college-modal-overlay"
          onClick={() => setShowForm(false)}
        >
          <div
            className="college-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="college-modal-heading">
              <div>
                <span>COLLEGE DIRECTORY</span>
                <h2>{editingId ? 'Edit College' : 'Add New College'}</h2>
              </div>

              <button
                className="college-close"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <label>
                College Name *
                <input
                  type="text"
                  placeholder="Enter college name"
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  required
                />
              </label>

              <label>
                Location
                <input
                  type="text"
                  placeholder="City, State"
                  value={form.location}
                  onChange={(event) =>
                    setForm({ ...form, location: event.target.value })
                  }
                />
              </label>

              <label>
                Contact Email
                <input
                  type="email"
                  placeholder="college@example.com"
                  value={form.email}
                  onChange={(event) =>
                    setForm({ ...form, email: event.target.value })
                  }
                />
              </label>

              <label>
                Status
                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm({ ...form, status: event.target.value })
                  }
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </label>

              <div className="college-form-actions">
                <button
                  type="button"
                  className="college-cancel"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="college-save">
                  {editingId ? 'Save Changes' : 'Add College'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  )
}

export default CollegeManagement
