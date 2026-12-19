
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './AdminLogin.css'

function AdminLogin() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = (e) => {
    e.preventDefault()
    setError('')

    let adminAccount

    try {
      const savedAccount = localStorage.getItem('campusSpotlitAdminAccount')

      if (!savedAccount) {
        setError(
          'No administrator account is configured. Please contact the platform owner.'
        )
        return
      }

      adminAccount = JSON.parse(savedAccount)
    } catch {
      setError('The saved admin account could not be read. Please contact support.')
      return
    }

    if (
      !adminAccount ||
      typeof adminAccount.email !== 'string' ||
      typeof adminAccount.password !== 'string'
    ) {
      setError('The saved admin account is incomplete. Please contact support.')
      return
    }

    if (
      email.trim().toLowerCase() === adminAccount.email.trim().toLowerCase() &&
      password === adminAccount.password
    ) {
      sessionStorage.setItem('campusSpotlitAdmin', 'true')
      navigate('/admin')
    } else {
      setError('Invalid admin email or password.')
    }
  }

  return (
    <div className="admin-login-page">

      {/* LEFT BRAND PANEL */}
      <section className="admin-login-left">

        <div className="admin-login-brand">
          <div className="admin-login-brand-icon">CS</div>

          <div className="admin-login-brand-name">
            Campus <span>Spotlit</span>
          </div>
        </div>

        <div className="admin-login-hero">

          <span className="admin-login-tag">
            ADMINISTRATION PORTAL
          </span>

          <h1>
            Manage Your
            <br />
            Campus <span>Community.</span>
          </h1>

          <p className="admin-login-hero-description">
            Your central workspace to manage students, colleges,
            content and campus activities with ease.
          </p>

          <div className="admin-login-features">

            <div className="admin-login-feature">
              <div className="admin-login-feature-icon">♙</div>
              <div>
                <h3>Student & College Management</h3>
                <p>Manage student accounts and college information.</p>
              </div>
            </div>

            <div className="admin-login-feature">
              <div className="admin-login-feature-icon">✧</div>
              <div>
                <h3>AI-Powered Moderation</h3>
                <p>Review suspicious content and maintain platform safety.</p>
              </div>
            </div>

            <div className="admin-login-feature">
              <div className="admin-login-feature-icon">▣</div>
              <div>
                <h3>Events & Announcements</h3>
                <p>Keep students informed about campus activities.</p>
              </div>
            </div>

          </div>
        </div>

        <div className="admin-login-footer">
          <span>© 2026 Campus Spotlit</span>
          <span>Administration Workspace</span>
        </div>

      </section>

      {/* RIGHT LOGIN PANEL */}
      <section className="admin-login-right">

        <div className="admin-login-card">

          <div className="admin-login-symbol">✦</div>

          <span className="admin-small-heading">
            WELCOME BACK, ADMIN
          </span>

          <h2>Admin Login</h2>

          <p className="admin-login-description">
            Sign in to access your administration dashboard.
          </p>

          <form onSubmit={handleLogin}>

            <label htmlFor="admin-login-email">
              Admin Email Address
            </label>

            <input
              id="admin-login-email"
              type="email"
              placeholder="Enter admin email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
            />

            <label htmlFor="admin-login-password">
              Password
            </label>

            <div className="admin-password-wrapper">

              <input
                id="admin-login-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="admin-show-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>

            </div>

            {error && (
              <div className="admin-error">
                {error}
              </div>
            )}

            <button type="submit" className="admin-login-button">
              Sign In to Dashboard →
            </button>

          </form>

          <div className="admin-security-note">
            <span>🔒</span>
            Secure access for authorized administrators only.
          </div>

          <button
            type="button"
            className="admin-back-button"
            onClick={() => navigate('/')}
          >
            ← Back to Campus Spotlit
          </button>

        </div>

      </section>

    </div>
  )
}

export default AdminLogin
