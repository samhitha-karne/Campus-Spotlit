
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import './AdminRegister.css'

function AdminRegister() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    adminId: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  })

  const [photo, setPhoto] = useState('')
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const handleRegister = (e) => {
    e.preventDefault()
    setError('')

    if (form.password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (localStorage.getItem('campusSpotlitAdminAccount')) {
      setError('An admin account is already registered.')
      return
    }

    try {
      localStorage.setItem(
        'campusSpotlitAdminAccount',
        JSON.stringify({
          name: form.name.trim(),
          adminId: form.adminId.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
          photo,
          role: 'Super Admin',
          password: form.password
        })
      )
    } catch (storageError) {
      setError(storageError.message || 'Could not save the admin account.')
      return
    }

    navigate('/admin/login')
  }

  return (
    <div className="admin-register-page">

      <div className="admin-register-container">

        <div className="admin-register-header">
          <div className="admin-register-logo">CS</div>
          <h1>Campus <span>Spotlit</span></h1>
          <p>Administrator Registration</p>
        </div>

        <div className="admin-register-title">
          <h2>Create Admin Account</h2>
          <p>Register your administrator details to manage the platform.</p>
        </div>

        <form onSubmit={handleRegister}>

          <div className="admin-photo-section">
            <label className="admin-photo-upload">
              {photo ? (
                <img src={photo} alt="Admin profile" />
              ) : (
                <span>+</span>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files[0]
                  if (file) {
                    setPhoto(URL.createObjectURL(file))
                  }
                }}
                hidden
              />
            </label>
            <p>Upload Profile Photo</p>
          </div>

          <div className="admin-register-grid">

            <div className="admin-field">
              <label>Full Name *</label>
              <input
                name="name"
                placeholder="Enter full name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="admin-field">
              <label>Admin ID *</label>
              <input
                name="adminId"
                placeholder="Example: ADM001"
                value={form.adminId}
                onChange={handleChange}
                required
              />
            </div>

            <div className="admin-field">
              <label>Email Address *</label>
              <input
                type="email"
                name="email"
                placeholder="admin@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="admin-field">
              <label>Phone Number *</label>
              <input
                type="tel"
                name="phone"
                placeholder="Enter phone number"
                pattern="[0-9]{10}"
                value={form.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="admin-field">
              <label>Password *</label>
              <input
                type="password"
                name="password"
                placeholder="Minimum 8 characters"
                value={form.password}
                onChange={handleChange}
                minLength={8}
                required
              />
            </div>

            <div className="admin-field">
              <label>Confirm Password *</label>
              <input
                type="password"
                name="confirmPassword"
                placeholder="Re-enter password"
                value={form.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>

          </div>

          {error && (
            <div className="admin-register-error">
              {error}
            </div>
          )}

          <button className="admin-register-submit" type="submit">
            Create Admin Account →
          </button>

        </form>

        <p className="admin-register-footer">
          Already registered? <Link to="/admin/login">Admin Login</Link>
        </p>

      </div>
    </div>
  )
}

export default AdminRegister
