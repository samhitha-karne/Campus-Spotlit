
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
    password: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
    setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()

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
          <span className="login-brand-icon">C</span>
          <span>Campus <b>Spotlit</b></span>
        </Link>

        <Link to="/" className="back-home-link">
          <span>←</span> Back to home
        </Link>
      </header>

      <main className="login-main">
        <section className="login-visual">
          <img
            className="login-hero-image"
            src={loginImage}
            alt="College friends enjoying campus life"
          />

          <div className="login-visual-overlay"></div>

          <div className="login-visual-content">
            <span className="login-visual-label">YOUR CAMPUS. YOUR PEOPLE.</span>
            <h1>
              Your story
              <br />
              deserves the <span>spotlight.</span>
            </h1>
            <p>Reconnect with your campus community.</p>
          </div>

          <div className="login-image-card">
            <span>✦</span>
            <div>
              <strong>Your campus story starts here.</strong>
              <small>Share. Connect. Celebrate.</small>
            </div>
          </div>
        </section>

        <section className="login-form-section">
          <div className="login-form-card">
            <div className="login-welcome-icon">✦</div>

            <span className="login-eyebrow">WELCOME BACK</span>
            <h2>Good to see you!</h2>
            <p className="login-subtitle">
              Sign in and get back to your campus world.
            </p>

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
                    onClick={() => setError('Password reset will be available after authentication is connected.')}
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
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              {error && <p className="login-error">{error}</p>}

              <button type="submit" className="login-submit-btn">
                Log in <span>↗</span>
              </button>
            </form>

            <div className="login-divider">
              <span>YOUR CAMPUS COMMUNITY AWAITS</span>
            </div>

            <p className="login-signup-text">
              New to Campus Spotlit?
              <Link to="/signup"> Create an account</Link>
            </p>

            <p className="login-tagline">
              Get seen. Get known. Get famous.
            </p>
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
