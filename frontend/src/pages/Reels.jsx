import { useState } from 'react'
import { Link } from 'react-router-dom'
import './Reels.css'

const reelsData = [
  {
    id: 1,
    category: 'Your College',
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

function readProfile() {
  try {
    return JSON.parse(localStorage.getItem('campusSpotlitProfile') || '{}')
  } catch {
    return {}
  }
}

function Reels() {
  const [activeCategory, setActiveCategory] = useState('Your College')
  const [liked, setLiked] = useState([])
  const [saved, setSaved] = useState([])
  const [muted, setMuted] = useState(true)
  const [following, setFollowing] = useState([])
  const profile = readProfile()
  const userCollege = profile.college || 'Your College'

  const visibleReels = reelsData
    .filter((reel) => reel.category === activeCategory)
    .map((reel) => ({
      ...reel,
      college: reel.category === 'Your College'
        ? userCollege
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
    setFollowing((previous) =>
      previous.includes(username)
        ? previous.filter((item) => item !== username)
        : [...previous, username]
    )
  }

  const shareReel = async (id) => {
    const url = `${window.location.origin}/reels?reel=${id}`

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Campus Spotlit Reel',
          text: 'Check out this campus reel!',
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
          Campus <span>Spotlit.</span>
        </Link>

        <div className="reels-header-actions">
          <Link to="/home">Home</Link>
          <Link to="/profile">Profile</Link>
        </div>
      </header>

      <section className="reels-main">
        <div className="reels-heading">
          <div>
            <p className="reels-eyebrow">CAMPUS SPOTLIT</p>
            <h1>Campus <span>Reels</span></h1>
            <p>Discover the moments everyone is talking about.</p>
          </div>

          <Link to="/home" className="reels-back">
            ← Back to Home
          </Link>
        </div>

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

        <div className="reels-feed">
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
                  onClick={() => setMuted((value) => !value)}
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
                      className={`reel-follow ${
                        following.includes(reel.username) ? 'following' : ''
                      }`}
                      onClick={() => toggleFollow(reel.username)}
                    >
                      {following.includes(reel.username) ? 'Following' : 'Follow'}
                    </button>
                  </div>

                  <p>{reel.caption}</p>
                  <span className="reel-song">♫ {reel.song}</span>
                </div>

                <div className="reel-actions">
                  <button type="button" onClick={() => toggleLike(reel.id)}>
                    <span className={liked.includes(reel.id) ? 'liked' : ''}>
                      {liked.includes(reel.id) ? '♥' : '♡'}
                    </span>
                    <small>
                      {(reel.likes + (liked.includes(reel.id) ? 1 : 0)).toLocaleString()}
                    </small>
                  </button>

                  <button
                    type="button"
                    onClick={() => alert('Comments feature will be connected next.')}
                  >
                    <span>▢</span>
                    <small>{reel.comments}</small>
                  </button>

                  <button type="button" onClick={() => shareReel(reel.id)}>
                    <span>➤</span>
                    <small>Share</small>
                  </button>

                  <button type="button" onClick={() => toggleSave(reel.id)}>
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
        </div>
      </section>

      <nav className="reels-mobile-nav">
        <Link to="/home"><span>⌂</span><small>Home</small></Link>
        <Link to="/reels" className="active"><span>▷</span><small>Reels</small></Link>
        <Link to="/home"><span>＋</span><small>Create</small></Link>
        <Link to="/home"><span>♡</span><small>Alerts</small></Link>
        <Link to="/profile"><span>◉</span><small>Profile</small></Link>
      </nav>
    </main>
  )
}

export default Reels