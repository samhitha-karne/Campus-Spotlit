import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import {
  getAdminSession,
  getSuperAdminAccount,
  readAdminAccounts,
  saveAdminAccounts
} from './adminAccounts'
import './AdminAccess.css'

function loadAccounts() {
  try {
    return { accounts: readAdminAccounts(), error: '' }
  } catch (error) {
    return { accounts: [], error: error.message || 'Could not load admin access.' }
  }
}

function AdminAccess() {
  const [initialState] = useState(loadAccounts)
  const [accounts, setAccounts] = useState(initialState.accounts)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState(initialState.error)
  const [notice, setNotice] = useState('')
  const adminSession = getAdminSession()

  const addAdmin = event => {
    event.preventDefault()
    setError('')
    setNotice('')

    const name = form.name.trim()
    const email = form.email.trim().toLowerCase()
    const password = form.password

    if (!name || !email || password.length < 8) {
      setError('Enter a name, valid email, and password with at least 8 characters.')
      return
    }

    try {
      const superAdmin = getSuperAdminAccount()
      const emailExists = email === superAdmin?.email.toLowerCase() ||
        accounts.some(account => account.email.toLowerCase() === email)

      if (emailExists) {
        setError('An admin already uses that email address.')
        return
      }

      const updatedAccounts = [
        ...accounts,
        { name, email, password, role: 'Admin', createdAt: Date.now() }
      ]
      saveAdminAccounts(updatedAccounts)
      setAccounts(updatedAccounts)
      setForm({ name: '', email: '', password: '' })
      setNotice('Admin access granted.')
    } catch (saveError) {
      setError(saveError.message || 'Could not grant admin access.')
    }
  }

  const revokeAdmin = email => {
    if (!window.confirm(`Revoke admin access for ${email}?`)) return

    const updatedAccounts = accounts.filter(account => account.email !== email)
    try {
      saveAdminAccounts(updatedAccounts)
      setAccounts(updatedAccounts)
      setError('')
      setNotice(`Admin access revoked for ${email}.`)
    } catch (saveError) {
      setError(saveError.message || 'Could not revoke admin access.')
    }
  }

  if (adminSession?.role !== 'Super Admin') {
    return <Navigate to="/admin" replace />
  }

  return (
    <div className="admin-access-page">
      <header className="admin-access-header">
        <p>SUPER ADMIN</p>
        <h1>Admin Access</h1>
        <span>Grant or revoke access for platform administrators.</span>
      </header>

      <div className="admin-access-grid">
        <form className="admin-access-card" onSubmit={addAdmin}>
          <h2>Grant admin access</h2>
          <label>
            Full name
            <input
              value={form.name}
              onChange={event => setForm({ ...form, name: event.target.value })}
              autoComplete="name"
              required
            />
          </label>
          <label>
            Email address
            <input
              type="email"
              value={form.email}
              onChange={event => setForm({ ...form, email: event.target.value })}
              autoComplete="email"
              required
            />
          </label>
          <label>
            Temporary password
            <input
              type="password"
              value={form.password}
              onChange={event => setForm({ ...form, password: event.target.value })}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </label>
          <button type="submit" disabled={Boolean(initialState.error)}>
            Grant access
          </button>
          {error && <p className="admin-access-error" role="alert">{error}</p>}
          {notice && <p className="admin-access-notice" role="status">{notice}</p>}
        </form>

        <section className="admin-access-card">
          <h2>Authorized admins</h2>
          <div className="admin-access-list">
            <div className="admin-access-row">
              <span><strong>Super Admin</strong><small>{adminSession.email}</small></span>
              <em>Owner</em>
            </div>
            {accounts.map(account => (
              <div className="admin-access-row" key={account.email}>
                <span><strong>{account.name}</strong><small>{account.email}</small></span>
                <button type="button" onClick={() => revokeAdmin(account.email)}>
                  Revoke
                </button>
              </div>
            ))}
            {!accounts.length && (
              <p className="admin-access-empty">No additional administrators yet.</p>
            )}
          </div>
        </section>
      </div>

      <p className="admin-access-demo-note">
        Demo access only: additional admin credentials are stored in this browser, and
        Vite-configured Super Admin values are included in the client bundle. Use
        server-side authentication and storage before deploying with real admin accounts.
      </p>
    </div>
  )
}

export default AdminAccess
