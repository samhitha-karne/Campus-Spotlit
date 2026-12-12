
import { useState } from 'react'
import { Link } from 'react-router-dom'
import './Reels.css'

const reelsData = [
  {
    id: 1,
    category: 'Your College',
    college: '',
    video: 'https://videos.pexels.com/video-files/3195394/3195394-hd_1080_1920_25fps.mp4',
    username: 'campus.diaries',
    caption: 'Little moments, unforgettable memories ✨',
    likes: 1240,
    comments: 86,
    song: 'Original Audio · Campus Diaries'
  },
  {
    id: 2,
    category: 'Your College',
    college: '',
    video: 'https://videos.pexels.com/video-files/3129671/3129671-hd_1080_1920_25fps.mp4',
    username: 'the.creative.soul',
    caption: 'College life hits different 💫',
    likes: 856,
    comments: 42,
    song: 'Trending Audio'
  },
  {
    id: 3,
    category: 'Inter-College',
    college: 'St. Francis College',
    video: 'https://videos.pexels.com/video-files/4434245/4434245-hd_1080_1920_25fps.mp4',
    username: 'student.vibes',
    caption: 'Making memories one day at a time ❤️',
    likes: 2100,
    comments: 120,
    song: 'Original Audio · Student Vibes'
  },
  {
    id: 4,
    category: 'Inter-College',
    college: "Bhavan's Vivekananda College",
    video: 'https://videos.pexels.com/video-files/3195394/3195394-hd_1080_1920_25fps.mp4',
    username: 'college.culture',
    caption: 'Different colleges, one campus spirit! 🔥',
    likes: 980,
    comments: 65,
    song: 'Trending Audio'
  }
]

function getProfile() {
  try {
    return JSON.parse(localStorage.getItem('campusSpotlitProfile') || '{}')
  } catch {
    return {}
  }
}

function Reels() {
  const profile = getProfile()
  const [activeCategory, setActiveCategory] = useState('Your College')
  const [liked, setLiked] = useState([])
  const [saved, setSaved] = useState([])
  const [followed, setFollowed] = useState([])
  const [muted, setMuted] = useState(true)

  const collegeName = profile.college || 'Your College'

  const visibleReels = reelsData
    .filter((reel) => reel.category === activeCategory)
    .map((reel) => ({
      ...reel,
      college: reel.category === 'Your College'
        ? collegeName
        : reel.college
    }))

  const toggleLike = (id) => {
    setLiked((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    )
  }

  const toggleSave = (id) => {
    setSaved((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    )
  }

  const toggleFollow = (username) => {
    setFollowed((previous) =>
      previous.includes(username)
        ? previous.filter((item) => item !== username)
        : [...previous, username]
    )
  }

  const shareReel = async () => {
    const url = `${window.location.origin}/reels`

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Campus Spotlit Reel',
          url
        })
      } catch {
        // User cancelled sharing.
      }
    } else {
      try {
        await navigator.clipboard.writeText(url)
        alert('Reel link copied!')
      } catch {
        alert('Unable to copy link.')
      }
    }
  }

  return (
    <main className="reels-page">
      <header className="reels-header">
        <Link to="/home" className="reels-logo">
          Campus <span>Spotlit</span>
        </Link>

        <nav className="reels-header-actions">
          <Link to="/home">Home</Link>
          <Link to="/profile">Profile</Link>
        </nav>
      </header>

      <div className="reels-main">
        <section className="reels-heading">
          <div>
            <p className="reels-eyebrow">CAMPUS SPOTLIT</p>
            <h1>Campus <span>Reels</span></h1>
            <p>Discover the moments everyone is talking about.</p>
          </div>

          <Link to="/home" className="reels-back">
            ← Back to Home
          </Link>
        </section>

        <div className="reels-category-tabs">
          <button
            type="button"
            className={activeCategory === 'Your College' ? 'selected' : ''}
            onClick={() => setActiveCategory('Your College')}
          >
            🏫 Your College
          </button>

          <button
            type="button"
            className={activeCategory === 'Inter-College' ? 'selected' : ''}
            onClick={() => setActiveCategory('Inter-College')}
          >
            🌍 Inter-College
          </button>
        </div>

        <section className="reels-feed">
          {visibleReels.length > 0 ? (
            visibleReels.map((reel) => (
              <article className="reel-card" key={reel.id}>
                <video
                  className="reel-video"
                  src={reel.video}
                  autoPlay
                  loop
                  muted={muted}
                  playsInline
                  controls={false}
                />

                <div className="reel-top-label">
                  <span>✦</span> SPOTLIT REEL
                </div>

                <button
                  type="button"
                  className="reel-mute"
                  onClick={() => setMuted((previous) => !previous)}
                  aria-label="Toggle sound"
                >
                  {muted ? '🔇' : '🔊'}
                </button>

                <div className="reel-gradient" />

                <div className="reel-details">
                  <div className="reel-user">
                    <div className="reel-avatar">
                      {reel.username.charAt(0).toUpperCase()}
                    </div>

                    <div className="reel-user-info">
                      <strong>@{reel.username}</strong>
                      <small>{reel.college}</small>
                    </div>

                    <button
                      type="button"
                      className={`reel-follow ${followed.includes(reel.username) ? 'following' : ''}`}
                      onClick={() => toggleFollow(reel.username)}
                    >
                      {followed.includes(reel.username) ? 'Following' : 'Follow'}
                    </button>
                  </div>

                  <p>{reel.caption}</p>
                  <span className="reel-song">♫ {reel.song}</span>
                </div>

                <div className="reel-actions">
                  <button
                    type="button"
                    onClick={() => toggleLike(reel.id)}
                    aria-label="Like reel"
                  >
                    <span className={liked.includes(reel.id) ? 'liked' : ''}>
                      {liked.includes(reel.id) ? '♥' : '♡'}
                    </span>
                    <small>
                      {(reel.likes + (liked.includes(reel.id) ? 1 : 0)).toLocaleString()}
                    </small>
                  </button>

                  <button
                    type="button"
                    onClick={() => alert('Comments coming soon!')}
                    aria-label="Comments"
                  >
                    <span>▢</span>
                    <small>{reel.comments}</small>
                  </button>

                  <button
                    type="button"
                    onClick={shareReel}
                    aria-label="Share reel"
                  >
                    <span>➤</span>
                    <small>Share</small>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSave(reel.id)}
                    aria-label="Save reel"
                  >
                    <span>{saved.includes(reel.id) ? '🔖' : '♧'}</span>
                    <small>{saved.includes(reel.id) ? 'Saved' : 'Save'}</small>
                  </button>
                </div>
              </article>
            ))
          ) : (
            <div className="reels-empty">
              <span>🎬</span>
              <h2>No reels yet!</h2>
              <p>Be the first to share a campus moment.</p>
              <Link to="/home">Create a Reel</Link>
            </div>
          )}
        </section>
      </div>

      <nav className="reels-mobile-nav">
        <Link to="/home">
          <span>⌂</span>
          <small>Home</small>
        </Link>
        <Link to="/reels" className="active">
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
        <Link to="/profile">
          <span>◉</span>
          <small>Profile</small>
        </Link>
      </nav>
    </main>
  )
}

export default Reels
