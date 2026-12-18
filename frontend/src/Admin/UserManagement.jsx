
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './UserManagement.css'

function UserManagement() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [selectedUser, setSelectedUser] = useState(null)

  // Read registered student accounts
  const [users, setUsers] = useState(() => {
    const possibleKeys = [
      'campusSpotlitUsers',
      'campusSpotlitAccounts',
      'registeredUsers',
      'campusSpotlitRegisteredUsers'
    ]

    for (const key of possibleKeys) {
      try {
        const data = JSON.parse(localStorage.getItem(key) || '[]')
        if (Array.isArray(data)) return data
      } catch {
        // Ignore invalid storage data
      }
    }

    return []
  })

  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const name = user.name || user.fullName || ''
      const email = user.email || ''
      const username = user.username || ''
      const status = user.status || 'Active'

      const matchesSearch =
        `${name} ${email} ${username}`
          .toLowerCase()
          .includes(search.toLowerCase())

      const matchesFilter =
        filter === 'All' || status === filter

      return matchesSearch && matchesFilter
    })
  }, [users, search, filter])

  const updateStatus = (user, status) => {
    const updated = users.map(item =>
      item.email === user.email
        ? { ...item, status }
        : item
    )

    setUsers(updated)

    const keys = [
      'campusSpotlitUsers',
      'campusSpotlitAccounts',
      'registeredUsers',
      'campusSpotlitRegisteredUsers'
    ]

    const existingKey = keys.find(key =>
      localStorage.getItem(key) !== null
    )

    if (existingKey) {
      localStorage.setItem(existingKey, JSON.stringify(updated))
    }

    setSelectedUser(null)
  }

  const deleteUser = user => {
    if (!window.confirm(`Delete ${user.name || user.fullName || 'this student'}?`)) return

    const updated = users.filter(item => item.email !== user.email)
    setUsers(updated)

    const keys = [
      'campusSpotlitUsers',
      'campusSpotlitAccounts',
      'registeredUsers',
      'campusSpotlitRegisteredUsers'
    ]

    const existingKey = keys.find(key =>
      localStorage.getItem(key) !== null
    )

    if (existingKey) {
      localStorage.setItem(existingKey, JSON.stringify(updated))
    }

    setSelectedUser(null)
  }

  const activeCount = users.filter(user => (user.status || 'Active') === 'Active').length
  const suspendedCount = users.filter(user => user.status === 'Suspended').length

  return (
    <div className="user-management-page">

      <header className="user-management-header">
        <div>
          <span className="um-eyebrow">ADMINISTRATION / USERS</span>
          <h1>User Management</h1>
          <p>Manage and monitor your Campus Spotlit student community.</p>
        </div>

        <button className="um-back-button" onClick={() => navigate('/admin')}>
          ← Dashboard
        </button>
      </header>

      <section className="um-stats">
        <div className="um-stat-card">
          <span>Total Students</span>
          <h2>{users.length}</h2>
          <small>Registered accounts</small>
        </div>

        <div className="um-stat-card">
          <span>Active Students</span>
          <h2>{activeCount}</h2>
          <small>Active accounts</small>
        </div>

        <div className="um-stat-card">
          <span>Suspended Students</span>
          <h2>{suspendedCount}</h2>
          <small>Restricted accounts</small>
        </div>

        <div className="um-stat-card">
          <span>Pending Verification</span>
          <h2>0</h2>
          <small>Awaiting review</small>
        </div>
      </section>

      <section className="um-table-panel">
        <div className="um-table-heading">
          <div>
            <h2>All Students</h2>
            <p>View and manage registered student accounts.</p>
          </div>
          <span className="um-total-badge">{filteredUsers.length} Students</span>
        </div>

        <div className="um-toolbar">
          <input
            type="search"
            placeholder="Search name, username or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <select value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>

        <div className="um-table-wrapper">
          <table className="um-table">
            <thead>
              <tr>
                <th>STUDENT</th>
                <th>EMAIL</th>
                <th>COLLEGE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((user, index) => {
                const name = user.name || user.fullName || 'Student'
                const status = user.status || 'Active'

                return (
                  <tr key={user.email || index}>
                    <td>
                      <div className="um-student">
                        <div className="um-avatar">
                          {name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <strong>{name}</strong>
                          <small>@{user.username || 'student'}</small>
                        </div>
                      </div>
                    </td>

                    <td>{user.email || 'Not available'}</td>
                    <td>{user.college || user.collegeName || 'Not available'}</td>

                    <td>
                      <span className={`um-status ${status.toLowerCase()}`}>
                        {status}
                      </span>
                    </td>

                    <td>
                      <div className="um-actions">
                        <button onClick={() => setSelectedUser(user)}>View</button>
                        <button
                          className="um-delete"
                          onClick={() => deleteUser(user)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}

              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="5" className="um-empty">
                    No student accounts found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedUser && (
        <div className="um-modal-overlay" onClick={() => setSelectedUser(null)}>
          <div className="um-modal" onClick={e => e.stopPropagation()}>
            <button className="um-modal-close" onClick={() => setSelectedUser(null)}>×</button>

            <div className="um-modal-avatar">
              {(selectedUser.name || selectedUser.fullName || 'S').charAt(0).toUpperCase()}
            </div>

            <h2>{selectedUser.name || selectedUser.fullName || 'Student'}</h2>
            <p>{selectedUser.email}</p>

            <div className="um-detail">
              <span>Username</span>
              <strong>{selectedUser.username || 'Not available'}</strong>
            </div>

            <div className="um-detail">
              <span>College</span>
              <strong>{selectedUser.college || selectedUser.collegeName || 'Not available'}</strong>
            </div>

            <div className="um-detail">
              <span>Department</span>
              <strong>{selectedUser.department || 'Not available'}</strong>
            </div>

            <div className="um-detail">
              <span>Status</span>
              <strong>{selectedUser.status || 'Active'}</strong>
            </div>

            {(selectedUser.status || 'Active') === 'Active' ? (
              <button
                className="um-suspend-button"
                onClick={() => updateStatus(selectedUser, 'Suspended')}
              >
                Suspend Account
              </button>
            ) : (
              <button
                className="um-activate-button"
                onClick={() => updateStatus(selectedUser, 'Active')}
              >
                Activate Account
              </button>
            )}
          </div>
        </div>
      )}

    </div>
  )
}

export default UserManagement
