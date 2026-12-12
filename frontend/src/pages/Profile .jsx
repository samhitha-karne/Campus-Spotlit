import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Profile.css'

const demoPosts = [
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=700',
    likes: 248,
    comments: 32
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=700',
    likes: 186,
    comments: 19
  },
  {
    id: 3,
    image: 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=700',
    likes: 312,
    comments: 41
  }
]

function Profile() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('Posts')

  let profile = {}

  try {
    profile = JSON.parse(localStorage.getItem('campusSpotlitProfile') || '{}')
  } catch {
    profile = {}
  }

  const name = profile.fullName || 'Campus Student'
  const username = profile.username || 'your.username'
  const photo = profile.photo || 'https://i.pravatar.cc/200?img=5'
  const college = profile.college || 'Your College'
  const department = profile.department || 'Your Department'
  const bio = profile.bio || 'Creating memories and sharing campus moments. ✨'

  return (
    <main className="profile-page">
      <header className="profile-topbar">
        <Link to="/home" className="profile-brand">
          <span>✦</span>
          <span>Campus <strong>Spotlit</strong></span>
        </Link>

        <div className="profile-top-actions">
          <Link to="/home" className="profile-home-link">⌂ Home</Link>
          <button
            type="button"
            onClick={() => navigate('/settings')}
            aria-label="Settings"
          >
            ⚙
          </button>
        </div>
      </header>

      <div className="profile-container">
        <div className="profile-cover">
          <span>YOUR CAMPUS. YOUR STORY.</span>
          <div>✦</div>
        </div>

        <section className="profile-main-card">
          <div className="profile-intro">
            <img src={photo} alt={name} className="profile-avatar" />

            <div className="profile-intro-details">
              <h1>{name}</h1>
              <span className="profile-username">@{username}</span>
              <p>{bio}</p>
              <div className="profile-college">
                <span>🎓</span>
                <span>
                  {college}
                  {department !== 'Your Department' && ` · ${department}`}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="profile-edit-button"
              onClick={() => navigate('/profile-setup')}
            >
              ✎ Edit Profile
            </button>
          </div>

          <div className="profile-stats">
            <div>
              <strong>{demoPosts.length}</strong>
              <span>Posts</span>
            </div>
            <div>
              <strong>0</strong>
              <span>Followers</span>
            </div>
            <div>
              <strong>0</strong>
              <span>Following</span>
            </div>
          </div>

          <div className="profile-tabs">
            {['Posts', 'Reels', 'Saved'].map((tab) => (
              <button
                type="button"
                key={tab}
                className={activeTab === tab ? 'active' : ''}
                onClick={() => setActiveTab(tab)}
              >
                <span className="profile-tab-icon">
                  {tab === 'Posts' ? '▦' : tab === 'Reels' ? '▷' : '▢'}
                </span>
                <span>{tab}</span>
              </button>
            ))}
          </div>

          {activeTab === 'Posts' && (
            <div className="profile-post-grid">
              {demoPosts.map((post) => (
                <div className="profile-post-item" key={post.id}>
                  <img src={post.image} alt="Campus post" />
                  <div className="profile-post-overlay">
                    <span>♥ {post.likes}</span>
                    <span>● {post.comments}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'Reels' && (
            <div className="profile-empty">
              <span>▷</span>
              <h2>Your Reels will appear here</h2>
              <p>Share short videos and campus memories.</p>
              <button type="button" onClick={() => navigate('/reels')}>
                View Reels
              </button>
            </div>
          )}

          {activeTab === 'Saved' && (
            <div className="profile-empty">
              <span>▢</span>
              <h2>Your saved posts</h2>
              <p>Posts you save will appear here.</p>
              <button type="button" onClick={() => navigate('/home')}>
                Explore your feed
              </button>
            </div>
          )}
        </section>
      </div>

      <nav className="profile-mobile-nav">
        <Link to="/home">
          <span>⌂</span>
          <small>Home</small>
        </Link>
        <Link to="/reels">
          <span>▷</span>
          <small>Reels</small>
        </Link>
        <Link to="/home">
          <span>＋</span>
          <small>Create</small>
        </Link>
        <Link to="/home">
          <span>♡</span>
          <small>Alerts</small>
        </Link>
        <Link to="/profile" className="active">
          <span>◉</span>
          <small>Profile</small>
        </Link>
      </nav>
    </main>
  )
}

export default Profile




