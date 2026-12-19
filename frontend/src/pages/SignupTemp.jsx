import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Signup.css'

function Signup() {
  const navigate = useNavigate()

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    fullName: '',
    college: '',
    email: '',
    studentId: '',
    password: '',
    confirmPassword: ''
  })

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value
    })
    setError('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (Object.values(formData).some((value) => !value.trim())) {
      setError('Please fill in all the fields.')
      return
    }

    if (!formData.email.includes('@')) {
      setError('Please enter a valid college email address.')
      return
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }

    if (!/[^A-Za-z0-9\s]/.test(formData.password)) {
      setError('Add at least one special character to your password (for example, !, @, or #).')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    localStorage.setItem(
      'campusSpotlitSignup',
      JSON.stringify({
        fullName: formData.fullName.trim(),
        college: formData.college.trim(),
        email: formData.email.trim(),
        studentId: formData.studentId.trim()
      })
    )

    localStorage.setItem('campusSpotlitLoggedIn', 'true')

    navigate('/profile-setup')
  }

  return (
    <main className="signup-page">
      <div className="signup-background-shape signup-shape-one"></div>
      <div className="signup-background-shape signup-shape-two"></div>

      <Link to="/" className="signup-brand">
        <span className="signup-brand-icon">✦</span>
        <span>Campus <strong>Spotlit</strong></span>
      </Link>

      <div className="signup-layout">

        {/* LEFT VISUAL PANEL */}
        <section className="signup-visual">
          <div className="signup-visual-image">
            <img
              src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1200"
              alt="College friends enjoying campus life"
            />

            <div className="signup-image-overlay"></div>

            <div className="signup-visual-content">
              <span className="signup-eyebrow">YOUR CAMPUS. YOUR SPOTLIGHT.</span>

              <h1>
                Your story
                <br />
                deserves to be
                <br />
                <span>seen.</span>
              </h1>

              <p>
                Meet your campus community, share your moments,
                discover events and make memories that matter.
              </p>

              <div className="signup-visual-tag">
                <span>✦</span> Get seen. Get known. Get famous.
              </div>
            </div>

            <div className="signup-floating-card">
              <div className="signup-floating-avatars">
                <img src="https://i.pravatar.cc/80?img=47" alt="Student" />
                <img src="https://i.pravatar.cc/80?img=12" alt="Student" />
                <img src="https://i.pravatar.cc/80?img=32" alt="Student" />
              </div>
              <div>
                <strong>Your people are here!</strong>
                <span>Join the campus community</span>
              </div>
              <span className="signup-floating-star">✦</span>
            </div>
          </div>
        </section>

        {/* RIGHT SIGNUP FORM */}
        <section className="signup-form-section">
          <div className="signup-form-wrapper">

            <div className="signup-heading">
              <span className="signup-small-label">CREATE YOUR ACCOUNT</span>
              <h2>Join the spotlight.</h2>
              <p>
                Create your student account and make your campus life
                more exciting.
              </p>
            </div>

            <form className="signup-form" onSubmit={handleSubmit}>

              <div className="signup-field">
                <label htmlFor="fullName">Full name</label>
                <input
                  id="fullName"
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                />
              </div>

              <div className="signup-field">
                <label htmlFor="college">College name</label>
                <input
                  id="college"
                  type="text"
                  name="college"
                  placeholder="Enter your college name"
                  value={formData.college}
                  onChange={handleChange}
                />
              </div>

              <div className="signup-field">
                <label htmlFor="email">College email address</label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="you@college.edu"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div className="signup-field">
                <label htmlFor="studentId">Student ID</label>
                <input
                  id="studentId"
                  type="text"
                  name="studentId"
                  placeholder="Enter your student ID"
                  value={formData.studentId}
                  onChange={handleChange}
                />
              </div>

              <div className="signup-two-columns">
                <div className="signup-field">
                  <label htmlFor="password">Password</label>
                  <div className="signup-password-wrap">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      placeholder="Create password"
                      value={formData.password}
                      onChange={handleChange}
                      aria-describedby="signup-password-note"
                    />
                    <button
                      type="button"
                      className="signup-password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                <div className="signup-field">
                  <label htmlFor="confirmPassword">Confirm password</label>
                  <div className="signup-password-wrap">
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      placeholder="Re-enter password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                    />
                    <button
                      type="button"
                      className="signup-password-toggle"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirmPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>
              </div>

              <p className="signup-password-note" id="signup-password-note">
                Include at least one special character in your password, such as !, @, or #.
              </p>

              {error && <p className="signup-error">{error}</p>}

              <button type="submit" className="signup-submit">
                Create my account <span>→</span>
              </button>

              <p className="signup-terms">
                By creating an account, you agree to our
                <span> Terms of Use </span> and
                <span> Privacy Policy.</span>
              </p>
            </form>

            <div className="signup-login-link">
              Already part of the community?
              <Link to="/login"> Log in</Link>
            </div>

            <Link to="/" className="signup-back-home">
              ← Back to home
            </Link>

          </div>
        </section>
      </div>

      <div className="signup-footer">
        © 2026 Campus Spotlit. Made for campus communities.
      </div>
    </main>
  )
}

export default Signup