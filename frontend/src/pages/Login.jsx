import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Login.css'
import { getRegisteredEmails } from '../authStorage'

const loginImage =
  'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1000'

function Login() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const handleChange = event => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value
    })
    setError('')
  }

  const handleSubmit = event => {
    event.preventDefault()

    if (!formData.email.trim() || !formData.password.trim()) {
      setError('Please enter your email and password.')
      return
    }

    const email = formData.email.trim().toLowerCase()
    if (!getRegisteredEmails().includes(email)) {
      setError('No account exists for this email. Please create an account first.')
      return
    }

    localStorage.setItem('campusSpotlitLoggedIn', 'true')
    localStorage.setItem('campusSpotlitEmail', formData.email.trim())
    navigate('/home')
  }

  return (
    <div className="login-page">
      <header className="login-navbar">
        <Link to="/" className="login-brand">
          <span className="login-brand-icon" aria-hidden="true">✦</span>
          <span>Campus <b>Spotlit</b></span>
        </Link>

        <nav className="login-header-actions" aria-label="Login page navigation">
          <Link to="/" className="login-home-link">← Home</Link>
        </nav>
      </header>

      <main className="login-main">
        <section className="login-visual" aria-label="Campus Spotlit community">
          <img
            className="login-hero-image"
            src={loginImage}
            alt="College friends enjoying campus life"
          />
          <div className="login-visual-overlay" />
          <div className="login-visual-content">
            <span className="login-visual-label">YOUR CAMPUS. YOUR PEOPLE.</span>
            <h2>
              Your story
              <br />
              deserves the <span>spotlight.</span>
            </h2>
            <p>Reconnect with your campus community.</p>
          </div>
          <div className="login-image-card">
            <span aria-hidden="true">✦</span>
            <div>
              <strong>Your campus story starts here.</strong>
              <small>Share. Connect. Celebrate.</small>
            </div>
          </div>
        </section>

        <section className="login-form-section" aria-labelledby="login-title">
          <div className="login-form-card">
            <Link to="/" className="login-back-link">← Back to Home</Link>

            <div className="login-welcome-icon" aria-hidden="true">✦</div>
            <span className="login-eyebrow">WELCOME BACK</span>
            <h1 id="login-title">Welcome Back</h1>
            <p className="login-subtitle">Log in to reconnect with your campus community.</p>

            <form onSubmit={handleSubmit}>
              <div className="login-field">
                <label htmlFor="login-email">College email address</label>
                <input
                  id="login-email"
                  type="email"
                  name="email"
                  placeholder="you@college.edu"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="login-field">
                <div className="login-password-heading">
                  <label htmlFor="login-password">Password</label>
                  <button
                    type="button"
                    className="forgot-password"
                    onClick={() => setError('Password reset is not set up yet. Please create an account or contact support.')}
                  >
                    Forgot password?
                  </button>
                </div>

                <div className="login-password-input">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="show-password-btn"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword(value => !value)}
                  >
                    {showPassword ? (
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" />
                        <path d="M9.9 5.2A10.7 10.7 0 0112 5c5.2 0 8.6 4.2 9.5 6-.4.8-1.3 2.2-2.8 3.5M6.2 6.2C3.9 7.6 2.7 9.7 2.5 11c.9 1.8 4.3 6 9.5 6 1 0 1.9-.2 2.7-.5" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {error && <p className="login-error" role="alert">{error}</p>}

              <button type="submit" className="login-submit-btn">
                Login securely <span aria-hidden="true">→</span>
              </button>
            </form>

            <div className="login-divider"><span>OR</span></div>

            <button
              type="button"
              className="login-google-btn"
              onClick={() => setError('Google sign-in is not configured yet. Please use your email and password.')}
            >
              <span className="google-mark" aria-hidden="true">G</span>
              Continue with Google
            </button>

            <p className="login-signup-text">
              Don’t have an account? <Link to="/signup">Create Account</Link>
            </p>

            <div className="login-admin-entry">
              <span aria-hidden="true">♧</span>
              <span>Campus Spotlit team?</span>
              <Link to="/admin/login">Admin sign in</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="login-footer">
        <span>© 2026 Campus Spotlit</span>
        <span>Made for campus life. ✦</span>
      </footer>
    </div>
  )
}

export default Login
