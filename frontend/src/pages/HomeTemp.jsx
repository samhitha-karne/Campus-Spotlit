
import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './HomeTemp.css'

const starterPosts = [
  {
    id: 1,
    name: 'Aarav Mehta',
    username: 'aarav.creates',
    college: 'Loyola Academy',
    avatar: 'https://i.pravatar.cc/100?img=12',
    image: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=900',
    caption: 'Some campus days become memories forever. ✨',
    time: '2 hours ago',
    likes: 248,
    comments: 32,
    liked: false,
    saved: false
  },
  {
    id: 2,
    name: 'Ananya Rao',
    username: 'ananya.vibes',
    college: 'St. Francis College',
    avatar: 'https://i.pravatar.cc/100?img=47',
    image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=900',
    caption: 'The best part of college? The people you meet. 🤎',
    time: '4 hours ago',
    likes: 186,
    comments: 19,
    liked: false,
    saved: false
  },
  {
    id: 3,
    name: 'Rohan Kumar',
    username: 'rohan.frames',
    college: 'Bhavan’s Vivekananda College',
    avatar: 'https://i.pravatar.cc/100?img=14',
    image: 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=900',
    caption: 'A little campus chaos, a lot of happiness! 🔥',
    time: 'Yesterday',
    likes: 312,
    comments: 41,
    liked: false,
    saved: false
  }
]

const stories = [
  { id: 1, name: 'Your story', image: '', own: true },
  { id: 2, name: 'Ananya', image: 'https://i.pravatar.cc/100?img=47' },
  { id: 3, name: 'Aarav', image: 'https://i.pravatar.cc/100?img=12' },
  { id: 4, name: 'Meera', image: 'https://i.pravatar.cc/100?img=44' },
  { id: 5, name: 'Rohan', image: 'https://i.pravatar.cc/100?img=14' },
  { id: 6, name: 'Ishita', image: 'https://i.pravatar.cc/100?img=49' }
]

const suggestions = [
  { id: 1, name: 'Meera Sharma', username: 'meera.sharma', image: 'https://i.pravatar.cc/100?img=44' },
  { id: 2, name: 'Ishita Verma', username: 'ishita.v', image: 'https://i.pravatar.cc/100?img=49' },
  { id: 3, name: 'Kabir Singh', username: 'kabir.clicks', image: 'https://i.pravatar.cc/100?img=13' }
]

function readProfile() {
  try {
    return JSON.parse(localStorage.getItem('campusSpotlitProfile') || '{}')
  } catch {
    return {}
  }
}

function readPosts() {
  try {
    const savedPosts = JSON.parse(localStorage.getItem('campusSpotlitPosts') || 'null')
    return Array.isArray(savedPosts) ? savedPosts : starterPosts
  } catch {
    return starterPosts
  }
}

function HomeTemp() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  const profile = readProfile()
  const name = profile.fullName || 'Campus Student'
  const username = profile.username || 'your.username'
  const college = profile.college || 'Your College'
  const photo = profile.photo || 'https://i.pravatar.cc/100?img=5'

  const [posts, setPosts] = useState(readPosts)
  const [activeTab, setActiveTab] = useState('For You')
  const [search, setSearch] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [createType, setCreateType] = useState('Post')
  const [showNotifications, setShowNotifications] = useState(false)
  const [caption, setCaption] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [notice, setNotice] = useState('')
  const [followed, setFollowed] = useState([])

  const updatePosts = (updatedPosts) => {
    setPosts(updatedPosts)
    localStorage.setItem('campusSpotlitPosts', JSON.stringify(updatedPosts))
  }

  const openCreate = (type) => {
    if (type === 'Reel') {
      navigate('/reels')
      return
    }

    setCreateType(type)
    setShowCreate(true)
    setCaption('')
    setSelectedFile(null)
    setPreview('')
    setNotice('')
  }

  const handleFile = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setNotice('Please select an image file.')
      return
    }

    if (preview) URL.revokeObjectURL(preview)

    setSelectedFile(file)
    setPreview(URL.createObjectURL(file))
    setNotice('')
  }

  const closeCreate = () => {
    if (preview) URL.revokeObjectURL(preview)
    setShowCreate(false)
    setSelectedFile(null)
    setPreview('')
    setCaption('')
    setNotice('')
  }

  const publishPost = () => {
    if (!selectedFile) {
      setNotice('Please select an image first.')
      return
    }

    const newPost = {
      id: Date.now(),
      name,
      username,
      college,
      avatar: photo,
      image: preview,
      caption: caption.trim(),
      time: 'Just now',
      likes: 0,
      comments: 0,
      liked: false,
      saved: false
    }

    updatePosts([newPost, ...posts])
    setShowCreate(false)
    setSelectedFile(null)
    setPreview('')
    setCaption('')
    setNotice('Your post has been published!')
  }

  const toggleLike = (id) => {
    const updated = posts.map((post) =>
      post.id === id
        ? {
            ...post,
            liked: !post.liked,
            likes: Math.max(0, post.likes + (post.liked ? -1 : 1))
          }
        : post
    )

    updatePosts(updated)
  }

  const toggleSave = (id) => {
    const updated = posts.map((post) =>
      post.id === id ? { ...post, saved: !post.saved } : post
    )

    updatePosts(updated)
  }

  const toggleFollow = (person) => {
    setFollowed((previous) =>
      previous.includes(person)
        ? previous.filter((item) => item !== person)
        : [...previous, person]
    )
  }

  const handleLogout = () => {
    localStorage.removeItem('campusSpotlitLoggedIn')
    navigate('/login')
  }

  const filteredPosts = useMemo(() => {
    let result = [...posts]

    if (activeTab === 'Saved') {
      result = result.filter((post) => post.saved)
    } else if (activeTab === 'Following') {
      result = result.filter((post) => followed.includes(post.username))
    } else if (activeTab === 'Trending') {
      result.sort((a, b) => b.likes - a.likes)
    }

    if (search.trim()) {
      const query = search.toLowerCase()

      result = result.filter((post) =>
        `${post.name} ${post.username} ${post.college} ${post.caption}`
          .toLowerCase()
          .includes(query)
      )
    }

    return result
  }, [posts, activeTab, search, followed])

  return (
    <main className="spotlit-home">

      <header className="home-topbar">
        <Link to="/home" className="home-brand">
          <span className="home-brand-icon">✦</span>
          <span>Campus <strong>Spotlit</strong></span>
        </Link>

        <div className="home-search">
          <span>⌕</span>
          <input
            type="search"
            placeholder="Search students, colleges..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="home-top-actions">
          <button
            type="button"
            className="home-notification-button"
            onClick={() => setShowNotifications(!showNotifications)}
            aria-label="Notifications"
          >
            ♡
            <i />
          </button>

          <Link to="/profile" className="home-top-avatar">
            <img src={photo} alt="Your profile" />
          </Link>
        </div>

        {showNotifications && (
          <div className="home-notification-panel">
            <div className="notification-panel-heading">
              <strong>Notifications</strong>
              <button
                type="button"
                onClick={() => setShowNotifications(false)}
              >
                ×
              </button>
            </div>

            <div className="notification-item">
              <span>♥</span>
              <p>
                <strong>Welcome to Campus Spotlit!</strong>
                <small>Your campus story starts here.</small>
              </p>
            </div>

            <div className="notification-item">
              <span>✦</span>
              <p>
                <strong>Discover campus moments</strong>
                <small>Check out the latest student posts.</small>
              </p>
            </div>

            <Link
              to="/notifications"
              className="view-all-notifications"
            >
              View all notifications →
            </Link>
          </div>
        )}
      </header>

      <div className="home-layout">

        <aside className="home-sidebar">
          <div className="sidebar-profile">
            <img src={photo} alt={name} />
            <div>
              <strong>{name}</strong>
              <span>@{username}</span>
            </div>
          </div>

          <nav className="sidebar-links">
            <Link to="/home" className="selected">
              <span>⌂</span> Home
            </Link>

            <Link to="/reels">
              <span>▷</span> Reels
            </Link>

            <button type="button" onClick={() => openCreate('Post')}>
              <span>＋</span> Create Post
            </button>

            <Link to="/notifications">
              <span>♡</span> Notifications
            </Link>

            <Link to="/messages">
              <span>✉</span> Messages
            </Link>

            <button type="button" onClick={() => setActiveTab('Saved')}>
              <span>▢</span> Saved
            </button>

            <Link to="/profile">
              <span>◉</span> Profile
            </Link>

            <Link to="/settings">
              <span>⚙</span> Settings
            </Link>
          </nav>

          <div className="sidebar-bottom">
            <button type="button" onClick={handleLogout}>
              <span>↪</span> Log out
            </button>
          </div>
        </aside>

        <section className="home-feed">

          <div className="home-welcome">
            <div>
              <span className="welcome-eyebrow">
                YOUR CAMPUS. YOUR COMMUNITY.
              </span>
              <h1>
                Hey, {name.split(' ')[0]}! <span>✦</span>
              </h1>
              <p>
                Your campus has stories. Be the one who shares them.
              </p>
            </div>
            <div className="welcome-decoration">✦</div>
          </div>

          <section className="home-stories-section">
            <div className="section-heading">
              <h2>Campus Stories</h2>
              <span>See what's happening</span>
            </div>

            <div className="home-stories">
              {stories.map((story) => (
                <button
                  type="button"
                  className="story-item"
                  key={story.id}
                  onClick={() =>
                    story.own
                      ? openCreate('Story')
                      : setNotice(`${story.name}'s story will be available soon.`)
                  }
                >
                  <span className={`story-ring ${story.own ? 'own-story' : ''}`}>
                    {story.own ? (
                      <span className="story-add">＋</span>
                    ) : (
                      <img src={story.image} alt={story.name} />
                    )}
                  </span>
                  <small>{story.name}</small>
                </button>
              ))}
            </div>
          </section>

          <section className="home-create-card">
            <div className="create-card-user">
              <img src={photo} alt={name} />
              <span>Share something with your campus...</span>
            </div>

            <div className="create-card-actions">
              <button type="button" onClick={() => openCreate('Post')}>
                <span>▧</span> Photo Post
              </button>

              <button type="button" onClick={() => openCreate('Reel')}>
                <span>▷</span> Create Reel
              </button>

              <button type="button" onClick={() => openCreate('Story')}>
                <span>◉</span> Story
              </button>
            </div>
          </section>

          <div className="home-feed-heading">
            <div>
              <span className="welcome-eyebrow">THE CAMPUS BUZZ</span>
              <h2>Your Feed</h2>
            </div>
            <span className="feed-live"><i /> Live updates</span>
          </div>

          <div className="home-feed-tabs">
            {['For You', 'Following', 'Trending', 'Saved'].map((tab) => (
              <button
                type="button"
                key={tab}
                className={activeTab === tab ? 'active' : ''}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="home-post-list">
            {filteredPosts.length > 0 ? (
              filteredPosts.map((post) => (
                <article className="home-post-card" key={post.id}>
                  <div className="post-header">
                    <img src={post.avatar} alt={post.name} />

                    <div className="post-user-details">
                      <strong>{post.name}</strong>
                      <span>@{post.username} · {post.time}</span>
                      <small>🎓 {post.college}</small>
                    </div>

                    <button
                      type="button"
                      className="post-more"
                      aria-label="More options"
                    >
                      •••
                    </button>
                  </div>

                  {post.caption && (
                    <p className="post-caption">{post.caption}</p>
                  )}

                  <div className="post-image-wrap">
                    <img
                      src={post.image}
                      alt="Campus post"
                      className="post-image"
                    />
                  </div>

                  <div className="post-engagement">
                    <span>{post.likes.toLocaleString()} likes</span>
                    <span>{post.comments} comments</span>
                  </div>

                  <div className="post-actions">
                    <button
                      type="button"
                      className={post.liked ? 'post-liked' : ''}
                      onClick={() => toggleLike(post.id)}
                    >
                      <span>{post.liked ? '♥' : '♡'}</span> Like
                    </button>

                    <button
                      type="button"
                      onClick={() => setNotice('Comments feature coming soon!')}
                    >
                      <span>▢</span> Comment
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleSave(post.id)}
                    >
                      <span>{post.saved ? '🔖' : '♧'}</span>
                      {post.saved ? 'Saved' : 'Save'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setNotice('Sharing feature coming soon!')}
                    >
                      <span>➤</span> Share
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <div className="home-empty-feed">
                <span>✦</span>
                <h3>
                  {activeTab === 'Saved'
                    ? 'No saved posts yet'
                    : 'Nothing to show here yet'}
                </h3>
                <p>
                  {activeTab === 'Saved'
                    ? 'Save posts you love and find them here.'
                    : 'Try another feed tab or search for campus moments.'}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('For You')}
                >
                  Back to For You
                </button>
              </div>
            )}
          </div>
        </section>

        <aside className="home-right-sidebar">
          <div className="campus-info-card">
            <span className="right-card-eyebrow">YOUR CAMPUS SPACE</span>
            <div className="campus-icon">🎓</div>
            <h3>{college}</h3>
            <p>
              Connect with students, share moments and make your campus life memorable.
            </p>
            <Link to="/profile">View your profile →</Link>
          </div>

          <div className="trending-card">
            <div className="right-section-heading">
              <h3>Trending on campus</h3>
              <span>✦</span>
            </div>

            <div className="trending-item">
              <small>01 · CAMPUS LIFE</small>
              <strong>#CollegeFest2026</strong>
              <span>Popular with students</span>
            </div>

            <div className="trending-item">
              <small>02 · CREATIVE</small>
              <strong>#CampusDiaries</strong>
              <span>Share your moments</span>
            </div>

            <div className="trending-item">
              <small>03 · COMMUNITY</small>
              <strong>#StudentCreators</strong>
              <span>Discover new creators</span>
            </div>
          </div>

          <div className="suggestions-card">
            <div className="right-section-heading">
              <h3>Students to follow</h3>
              <span>See all</span>
            </div>

            {suggestions.map((person) => (
              <div className="suggestion-item" key={person.id}>
                <img src={person.image} alt={person.name} />

                <div>
                  <strong>{person.name}</strong>
                  <small>@{person.username}</small>
                </div>

                <button
                  type="button"
                  onClick={() => toggleFollow(person.username)}
                >
                  {followed.includes(person.username) ? 'Following' : 'Follow'}
                </button>
              </div>
            ))}
          </div>

          <p className="home-footer-note">
            About · Community · Guidelines
            <br />
            © 2026 Campus Spotlit
          </p>
        </aside>
      </div>

      <nav className="home-mobile-nav">
        <Link to="/home" className="active">
          <span>⌂</span>
          <small>Home</small>
        </Link>

        <Link to="/reels">
          <span>▷</span>
          <small>Reels</small>
        </Link>

        <button type="button" onClick={() => openCreate('Post')}>
          <span>＋</span>
          <small>Create</small>
        </button>

        <Link to="/messages">
          <span>✉</span>
          <small>Messages</small>
        </Link>

        <Link to="/profile">
          <span>◉</span>
          <small>Profile</small>
        </Link>
      </nav>

      {showCreate && (
        <div
          className="create-modal-backdrop"
          onClick={closeCreate}
        >
          <section
            className="create-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="create-modal-heading">
              <div>
                <span className="welcome-eyebrow">CAMPUS SPOTLIT</span>
                <h2>Create {createType}</h2>
              </div>

              <button type="button" onClick={closeCreate}>×</button>
            </div>

            <div className="create-type-tabs">
              {['Post', 'Story'].map((type) => (
                <button
                  type="button"
                  key={type}
                  className={createType === type ? 'active' : ''}
                  onClick={() => {
                    if (preview) URL.revokeObjectURL(preview)
                    setCreateType(type)
                    setSelectedFile(null)
                    setPreview('')
                    setNotice('')
                  }}
                >
                  {type}
                </button>
              ))}

              <button type="button" onClick={() => navigate('/reels')}>
                Reel
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleFile}
            />

            <button
              type="button"
              className="create-upload-area"
              onClick={() => fileInputRef.current?.click()}
            >
              {preview ? (
                <img src={preview} alt="Selected preview" />
              ) : (
                <>
                  <span>＋</span>
                  <strong>Select a photo</strong>
                  <small>Choose an image from your device</small>
                </>
              )}
            </button>

            <textarea
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              placeholder="Write a caption..."
              rows="3"
            />

            {notice && <p className="create-notice">{notice}</p>}

            <button
              type="button"
              className="publish-button"
              onClick={publishPost}
            >
              Share {createType}
            </button>
          </section>
        </div>
      )}

      {notice && !showCreate && (
        <div className="home-toast">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')}>×</button>
        </div>
      )}
    </main>
  )
}

export default HomeTemp
