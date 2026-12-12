
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import './ProfileSetup.css'

function ProfileSetup() {
  const navigate = useNavigate()

  const savedSignup = JSON.parse(
    localStorage.getItem('campusSpotlitSignup') || '{}'
  )

  const [photo, setPhoto] = useState('')
  const [formData, setFormData] = useState({
    username: '',
    department: '',
    year: '',
    bio: '',
    interests: []
  })
  const [error, setError] = useState('')

  const interestOptions = [
    'Photography',
    'Music',
    'Dance',
    'Sports',
    'Fashion',
    'Technology',
    'Art',
    'Travel',
    'Gaming',
    'Books',
    'Food',
    'Movies'
  ]

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value
    })
    setError('')
  }

  const handlePhoto = (event) => {
    const file = event.target.files[0]

    if (file) {
      setPhoto(URL.createObjectURL(file))
    }
  }

  const toggleInterest = (interest) => {
    setFormData((previous) => ({
      ...previous,
      interests: previous.interests.includes(interest)
        ? previous.interests.filter((item) => item !== interest)
        : [...previous.interests, interest]
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!formData.username.trim() || !formData.department || !formData.year) {
      setError('Please complete your username, department and year.')
      return
    }

    const profile = {
      ...savedSignup,
      ...formData,
      photo
    }

    localStorage.setItem(
      'campusSpotlitProfile',
      JSON.stringify(profile)
    )

    localStorage.setItem('campusSpotlitProfileCompleted', 'true')

    navigate('/home')
  }

  return (
    <main className="profile-setup-page">
      <header className="profile-setup-header">
        <Link to="/" className="profile-setup-brand">
          <span>✦</span> Campus <strong>Spotlit</strong>
        </Link>
        <span className="profile-setup-step">STEP 2 OF 2</span>
      </header>

      <section className="profile-setup-card">
        <div className="profile-setup-intro">
          <span className="profile-setup-kicker">MAKE IT YOURS</span>
          <h1>Build your campus identity.</h1>
          <p>
            Hey {savedSignup.fullName || 'there'}! Add a few details
            so your campus community can get to know you.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="profile-photo-area">
            <div className="profile-photo-preview">
              {photo ? (
                <img src={photo} alt="Your profile" />
              ) : (
                <span>+</span>
              )}
            </div>

            <div className="profile-photo-info">
              <strong>Choose your profile photo</strong>
              <p>Show your personality. JPG or PNG recommended.</p>
              <label className="profile-photo-button">
                Upload photo
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handlePhoto}
                />
              </label>
            </div>
          </div>

          <div className="profile-setup-divider"></div>

          <div className="profile-setup-fields">
            <div className="profile-setup-field">
              <label htmlFor="profileUsername">Username *</label>
              <input
                id="profileUsername"
                type="text"
                name="username"
                placeholder="e.g. yourname_23"
                value={formData.username}
                onChange={handleChange}
                required
              />
              <small>This is how students will find you.</small>
            </div>

            <div className="profile-setup-field">
              <label htmlFor="profileDepartment">Department *</label>
              <input
                id="profileDepartment"
                type="text"
                name="department"
                placeholder="e.g. Computer Science"
                value={formData.department}
                onChange={handleChange}
                required
              />
            </div>

            <div className="profile-setup-field">
              <label htmlFor="profileYear">Year of study *</label>
              <select
                id="profileYear"
                name="year"
                value={formData.year}
                onChange={handleChange}
                required
              >
                <option value="">Select your year</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
                <option value="Postgraduate">Postgraduate</option>
              </select>
            </div>

            <div className="profile-setup-field">
              <label htmlFor="profileBio">About you</label>
              <textarea
                id="profileBio"
                name="bio"
                placeholder="Tell your campus community a little about yourself..."
                value={formData.bio}
                onChange={handleChange}
                maxLength={160}
                rows={4}
              />
              <small>{formData.bio.length}/160 characters</small>
            </div>
          </div>

          <div className="profile-interests-section">
            <div className="profile-interests-heading">
              <label>Your interests</label>
              <span>Select what you love</span>
            </div>

            <div className="profile-interest-list">
              {interestOptions.map((interest) => (
                <button
                  type="button"
                  key={interest}
                  className={
                    formData.interests.includes(interest)
                      ? 'profile-interest active'
                      : 'profile-interest'
                  }
                  onClick={() => toggleInterest(interest)}
                >
                  {formData.interests.includes(interest) ? '✓ ' : '+ '}
                  {interest}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="profile-setup-error">{error}</p>}

          <button type="submit" className="profile-setup-submit">
            Complete my profile <span>→</span>
          </button>

          <p className="profile-setup-note">
            You can update your profile details anytime.
          </p>
        </form>
      </section>

      <footer className="profile-setup-footer">
        © 2026 Campus Spotlit. Get seen. Get known. Get famous.
      </footer>
    </main>
  )
}

export default ProfileSetup
