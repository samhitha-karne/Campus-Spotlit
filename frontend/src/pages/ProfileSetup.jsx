
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import './ProfileSetup.css'

function readStoredObject(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '{}')
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  } catch {
    return {}
  }
}

function ProfileSetup() {
  const navigate = useNavigate()

  const savedSignup = readStoredObject('campusSpotlitSignup')
  const existingProfile = readStoredObject('campusSpotlitProfile')
  const savedSettings = readStoredObject('campusSpotlitSettings')
  const isEditing = Boolean(existingProfile.username || existingProfile.fullName)

  const [photo, setPhoto] = useState(existingProfile.photo || '')
  const [isPrivateAccount, setIsPrivateAccount] = useState(savedSettings.privateAccount === true)
  const [formData, setFormData] = useState({
    fullName: existingProfile.fullName || savedSignup.fullName || '',
    college: existingProfile.college || savedSignup.college || '',
    email: existingProfile.email || savedSignup.email || '',
    studentId: existingProfile.studentId || savedSignup.studentId || '',
    username: existingProfile.username || '',
    department: existingProfile.department || '',
    year: existingProfile.year || '',
    bio: existingProfile.bio || '',
    interests: Array.isArray(existingProfile.interests) ? existingProfile.interests : []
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
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.')
      return
    }

    const objectUrl = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      URL.revokeObjectURL(objectUrl)
      const scale = Math.min(1, 512 / Math.max(image.naturalWidth, image.naturalHeight))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
      const context = canvas.getContext('2d')

      if (!context) {
        setError('This browser could not process the selected photo.')
        return
      }

      try {
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        setPhoto(canvas.toDataURL('image/jpeg', 0.82))
        setError('')
      } catch {
        setError('This photo could not be processed. Please choose another image.')
      }
    }
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      setError('This photo could not be opened. Please choose another image.')
    }
    image.src = objectUrl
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

    if (
      !formData.fullName.trim() ||
      !formData.college.trim() ||
      !formData.username.trim() ||
      !formData.department.trim() ||
      !formData.year
    ) {
      setError('Please complete your name, college, username, department and year.')
      return
    }

    const profile = {
      ...savedSignup,
      ...existingProfile,
      ...formData,
      photo
    }

    localStorage.setItem(
      'campusSpotlitProfile',
      JSON.stringify(profile)
    )

    localStorage.setItem(
      'campusSpotlitSettings',
      JSON.stringify({
        ...readStoredObject('campusSpotlitSettings'),
        privateAccount: isPrivateAccount
      })
    )

    localStorage.setItem('campusSpotlitProfileCompleted', 'true')

    navigate(isEditing ? '/profile' : '/home')
  }

  return (
    <main className="profile-setup-page">
      <header className="profile-setup-header">
        <Link to="/" className="profile-setup-brand">
          <span>✦</span> Campus <strong>Spotlit</strong>
        </Link>
        <span className="profile-setup-step">
          {isEditing ? 'EDIT PROFILE' : 'STEP 2 OF 2'}
        </span>
      </header>

      <section className="profile-setup-card">
        <div className="profile-setup-intro">
          <span className="profile-setup-kicker">
            {isEditing ? 'UPDATE YOUR CAMPUS IDENTITY' : 'MAKE IT YOURS'}
          </span>
          <h1>{isEditing ? 'Edit your profile.' : 'Build your campus identity.'}</h1>
          <p>
            {isEditing
              ? 'Update your profile details and how your campus community sees you.'
              : `Hey ${savedSignup.fullName || 'there'}! Add a few details so your campus community can get to know you.`}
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

          <fieldset className="profile-visibility">
            <legend>Account visibility</legend>
            <p>Choose whether your account is public or private.</p>
            <label className="profile-visibility-option">
              <input
                type="radio"
                name="accountVisibility"
                value="public"
                checked={!isPrivateAccount}
                onChange={() => setIsPrivateAccount(false)}
              />
              <span>
                <strong>Public account</strong>
                <small>Anyone can view your profile and posts.</small>
              </span>
            </label>
            <label className="profile-visibility-option">
              <input
                type="radio"
                name="accountVisibility"
                value="private"
                checked={isPrivateAccount}
                onChange={() => setIsPrivateAccount(true)}
              />
              <span>
                <strong>Private account</strong>
                <small>Only approved followers can view your posts.</small>
              </span>
            </label>
          </fieldset>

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
            {isEditing ? 'Save profile changes' : 'Complete my profile'} <span>→</span>
          </button>

          <p className="profile-setup-note">
            {isEditing
              ? 'Your profile changes are saved in this browser.'
              : 'You can update your profile details anytime.'}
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
