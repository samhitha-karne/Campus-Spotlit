
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import './MyProfile.css'
import {
  getFollowing,
  getSavedPosts,
  getSavedReels,
  saveFollowing
} from '../socialStorage'
import { deleteUserReel, getUserReels } from '../reelStorage'
import { starterPosts, people } from '../communityData'
import { reelsData } from '../reelsData'

const demoFollowers = [
  { name: 'Meera Sharma', username: 'meera.sharma', image: 'https://i.pravatar.cc/100?img=44' },
  { name: 'Ishita Verma', username: 'ishita.v', image: 'https://i.pravatar.cc/100?img=49' },
  { name: 'Kabir Singh', username: 'kabir.clicks', image: 'https://i.pravatar.cc/100?img=13' }
]

const socialPeople = [
  ...demoFollowers,
  { name: 'Ananya Rao', username: 'ananya.vibes', image: 'https://i.pravatar.cc/100?img=47' },
  { name: 'Aarav Mehta', username: 'aarav.creates', image: 'https://i.pravatar.cc/100?img=12' },
  { name: 'Rohan Kumar', username: 'rohan.frames', image: 'https://i.pravatar.cc/100?img=14' }
]

function hasContentId(ids, id) {
  return ids.some(savedId => String(savedId) === String(id))
}

function normalizeUsername(value) {
  return (value || '').replace(/^@/, '').toLowerCase()
}

function normalizeCollege(value) {
  return (value || '').trim().toLowerCase()
}

function Profile() {
  const location = useLocation()
  const [profile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('campusSpotlitProfile')) || {}
    } catch {
      return {}
    }
  })

  const [posts, setPosts] = useState(() => {
    try {
      const value = JSON.parse(localStorage.getItem('campusSpotlitPosts') || 'null')
      return Array.isArray(value) ? value : starterPosts
    } catch {
      return starterPosts
    }
  })

  const [activeTab, setActiveTab] = useState(location.state?.openSaved ? 'saved' : 'posts')
  const [savedContentTab, setSavedContentTab] = useState(
    location.state?.openSaved === 'reels' ? 'reels' : 'posts'
  )
  const [savedPostIds] = useState(() => getSavedPosts(profile.username || 'your.username'))
  const [savedReelIds] = useState(() => getSavedReels(profile.username || 'your.username'))
  const [following, setFollowing] = useState(getFollowing)
  const [allUserReels, setAllUserReels] = useState([])
  const [reelError, setReelError] = useState('')
  const [deletingReelId, setDeletingReelId] = useState(null)
  const [postError, setPostError] = useState('')
  const [showConnections, setShowConnections] = useState(false)
  const [connectionTab, setConnectionTab] = useState('followers')
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const profileMenuRef = useRef(null)

  const name = profile.fullName || 'Your Name'
  const username = profile.username || 'your.username'
  const college = profile.college || 'Your College'
  const department = profile.department || ''
  const year = profile.year || ''
  const bio = profile.bio || 'Welcome to my Campus Spotlit profile!'
  const photo = profile.photo || profile.profilePhoto || ''
  const myReels = allUserReels.filter(reel =>
    normalizeUsername(reel.username) === normalizeUsername(username)
  )

  const canViewSavedContent = item => {
    const author = people.find(person =>
      normalizeUsername(person.username) === normalizeUsername(item.username)
    )
    const isCollegeVisible = item.visibility !== 'college' ||
      normalizeCollege(item.college) === normalizeCollege(college)
    return isCollegeVisible && (
      !author?.privateAccount ||
      normalizeUsername(item.username) === normalizeUsername(username) ||
      following.includes(author.username)
    )
  }
  const savedPosts = posts.filter(post =>
    hasContentId(savedPostIds, post.id) && canViewSavedContent(post)
  )
  const savedReels = [...allUserReels, ...reelsData].filter(reel =>
    hasContentId(savedReelIds, reel.id) && canViewSavedContent(reel)
  )

  const initials = name
    .split(' ')
    .map(word => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const myPosts = posts.filter(post =>
    post.isMine === true ||
    post.username?.replace('@', '') === username.replace('@', '')
  )

  const isOwnPost = post =>
    normalizeUsername(post.username) === normalizeUsername(username) &&
    !starterPosts.some(item => String(item.id) === String(post.id))

  const deletePost = post => {
    if (!isOwnPost(post)) return
    if (!window.confirm('Delete this post? This cannot be undone.')) return

    const updatedPosts = posts.filter(item => item.id !== post.id)
    try {
      localStorage.setItem('campusSpotlitPosts', JSON.stringify(updatedPosts))
      setPosts(updatedPosts)
      setPostError('')
    } catch (error) {
      setPostError(error.message || 'Could not delete your post.')
    }
  }

  const deleteReel = async reel => {
    if (!myReels.some(item => item.id === reel.id)) return
    if (!window.confirm('Delete this reel? This cannot be undone.')) return

    setDeletingReelId(reel.id)
    setReelError('')
    try {
      await deleteUserReel(reel.id)
      URL.revokeObjectURL(reel.video)
      setAllUserReels(previous => previous.filter(item => item.id !== reel.id))
    } catch (error) {
      setReelError(error.message || 'Could not delete your reel.')
    } finally {
      setDeletingReelId(null)
    }
  }

  const myFollowing = Array.from(new Set(following))
    .filter(person => person !== username)
    .map(person => socialPeople.find(item => item.username === person) || {
      name: person,
      username: person,
      image: ''
    })
  const mutuals = demoFollowers.filter(person => following.includes(person.username))

  const openConnections = tab => {
    setConnectionTab(tab)
    setShowConnections(true)
  }

  const toggleFollow = person => {
    const updated = following.includes(person)
      ? following.filter(item => item !== person)
      : [...following, person]
    setFollowing(updated)
    saveFollowing(updated)
  }

  const openSaved = tab => {
    setSavedContentTab(tab)
    setActiveTab('saved')
    setShowProfileMenu(false)
  }

  useEffect(() => {
    let cancelled = false
    const videoUrls = new Set()

    getUserReels()
      .then(records => {
        if (cancelled) return
        const reels = records
          .sort((a, b) => b.createdAt - a.createdAt)
          .map(reel => {
            const video = URL.createObjectURL(reel.videoBlob)
            videoUrls.add(video)
            return { ...reel, video }
          })
        setAllUserReels(reels)
      })
      .catch(error => {
        if (!cancelled) setReelError(error.message || 'Could not load your reels.')
      })

    return () => {
      cancelled = true
      videoUrls.forEach(url => URL.revokeObjectURL(url))
      videoUrls.clear()
    }
  }, [username])

  useEffect(() => {
    if (!showProfileMenu) return undefined

    const closeMenu = event => {
      if (event.type === 'keydown' && event.key !== 'Escape') return
      if (event.type === 'pointerdown' && profileMenuRef.current?.contains(event.target)) return
      setShowProfileMenu(false)
    }

    document.addEventListener('pointerdown', closeMenu)
    document.addEventListener('keydown', closeMenu)
    return () => {
      document.removeEventListener('pointerdown', closeMenu)
      document.removeEventListener('keydown', closeMenu)
    }
  }, [showProfileMenu])

  const connectionLists = {
    followers: demoFollowers,
    following: myFollowing,
    mutuals
  }
  const connectionTitles = {
    followers: 'Followers',
    following: 'Following',
    mutuals: 'Mutuals'
  }
  const visibleConnections = connectionLists[connectionTab]

  return (
    <div className="profile-page">

      <header className="profile-topbar">
        <Link to="/home" className="profile-brand">
          Campus <span>Spotlit.</span>
        </Link>

        <nav className="profile-top-links">
          <Link to="/home">Home</Link>
          <Link to="/notifications">Notifications</Link>
          <Link to="/messages">Messages</Link>
          <Link to="/settings">Settings</Link>
        </nav>
      </header>

      <main className="profile-main">

        <div className="profile-heading">
          <div>
            <p className="profile-eyebrow">YOUR CAMPUS IDENTITY</p>
            <h1>My Profile</h1>
          </div>

          <div className="profile-heading-actions">
            <Link to="/profile-setup" className="profile-edit-btn">
              Edit Profile
            </Link>
            <div className="profile-menu-wrap" ref={profileMenuRef}>
              <button
                type="button"
                className="profile-more-btn"
                aria-label="More profile options"
                aria-haspopup="menu"
                aria-expanded={showProfileMenu}
                onClick={() => setShowProfileMenu(open => !open)}
              >
                ⋮
              </button>
              {showProfileMenu && (
                <div className="profile-more-menu" role="menu">
                  <button type="button" role="menuitem" onClick={() => openSaved('posts')}>
                    Saved posts
                  </button>
                  <button type="button" role="menuitem" onClick={() => openSaved('reels')}>
                    Saved reels
                  </button>
                  <Link to="/settings" role="menuitem" onClick={() => setShowProfileMenu(false)}>
                    Settings
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        <section className="profile-card">

          <div className="profile-cover">
            <span className="cover-label">CAMPUS SPOTLIT</span>
            <div className="cover-decoration">✦</div>
          </div>

          <div className="profile-details">

            <div className="profile-avatar">
              {photo ? (
                <img src={photo} alt={name} />
              ) : (
                <span>{initials}</span>
              )}
            </div>

            <div className="profile-name-area">
              <h2>{name}</h2>
              <p className="profile-username">@{username.replace('@', '')}</p>
              <p className="profile-bio">{bio}</p>
            </div>

            <div className="profile-stats">
              <div>
                <strong>{myPosts.length}</strong>
                <span>Posts</span>
              </div>
              <button
                type="button"
                className="profile-stat-button"
                aria-label={`View ${demoFollowers.length} followers`}
                onClick={() => openConnections('followers')}
              >
                <strong>{demoFollowers.length}</strong>
                <span>Followers</span>
              </button>
              <button
                type="button"
                className="profile-stat-button"
                aria-label={`View ${myFollowing.length} people you follow`}
                onClick={() => openConnections('following')}
              >
                <strong>{myFollowing.length}</strong>
                <span>Following</span>
              </button>
              <button
                type="button"
                className="profile-stat-button"
                aria-label={`View ${mutuals.length} mutuals`}
                onClick={() => openConnections('mutuals')}
              >
                <strong>{mutuals.length}</strong>
                <span>Mutuals</span>
              </button>
            </div>

            <div className="profile-college-info">
              <p>🎓 <strong>{college}</strong></p>
              {department && <p>📚 {department}</p>}
              {year && <p>✨ {year}</p>}
            </div>

            {Array.isArray(profile.interests) && profile.interests.length > 0 && (
              <div className="profile-interests">
                {profile.interests.map((interest, index) => (
                  <span key={index}>{interest}</span>
                ))}
              </div>
            )}

          </div>

          <div className="profile-tabs">
            <button
              className={activeTab === 'posts' ? 'active' : ''}
              onClick={() => setActiveTab('posts')}
            >
              ▦ Posts
            </button>

            <button
              className={activeTab === 'reels' ? 'active' : ''}
              onClick={() => setActiveTab('reels')}
            >
              ▷ Reels
            </button>

          </div>

          {activeTab === 'posts' && (
            <div className="profile-post-grid">
              {myPosts.length > 0 ? (
                myPosts.map(post => (
                  <div className="profile-post" key={post.id}>
                    {post.image ? (
                      <img src={post.image} alt="My post" />
                    ) : (
                      <div className="profile-text-post">
                        {post.caption || 'Campus Spotlit post'}
                      </div>
                    )}
                    {isOwnPost(post) && (
                      <button
                        type="button"
                        className="profile-content-delete"
                        onClick={() => deletePost(post)}
                        aria-label="Delete post"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <div className="profile-empty">
                  <div className="empty-icon">▧</div>
                  <h3>Your story starts here!</h3>
                  <p>You haven't shared any posts yet.</p>
                  <Link
                    to="/home"
                    state={{ openCreatePost: true, createType: 'post' }}
                  >
                    Create your first post
                  </Link>
                </div>
              )}
            </div>
          )}
          {activeTab === 'posts' && postError && <p className="profile-content-error" role="alert">{postError}</p>}

          {activeTab === 'reels' && (
            reelError ? (
              <div className="profile-empty" role="alert">
                <h3>Couldn't load your reels</h3>
                <p>{reelError}</p>
              </div>
            ) : myReels.length ? (
              <div className="profile-reel-grid">
                {myReels.map(reel => (
                  <article className="profile-reel" key={reel.id}>
                    <video src={reel.video} controls playsInline preload="metadata" />
                    {reel.caption && <p>{reel.caption}</p>}
                    <button
                      type="button"
                      className="profile-content-delete"
                      onClick={() => deleteReel(reel)}
                      disabled={deletingReelId === reel.id}
                      aria-label="Delete reel"
                    >
                      {deletingReelId === reel.id ? 'Deleting…' : 'Delete'}
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="profile-empty">
                <div className="empty-icon">▷</div>
                <h3>No reels yet</h3>
                <p>Your reels will appear here after you share them.</p>
                <Link
                  to="/home"
                  state={{ openCreatePost: true, createType: 'reel' }}
                >
                  Create your first reel
                </Link>
              </div>
            )
          )}

          {activeTab === 'saved' && (
            <section className="profile-saved-content">
              <div className="profile-saved-tabs" aria-label="Saved content type">
                <button
                  type="button"
                  className={savedContentTab === 'posts' ? 'active' : ''}
                  onClick={() => setSavedContentTab('posts')}
                >
                  Saved posts
                </button>
                <button
                  type="button"
                  className={savedContentTab === 'reels' ? 'active' : ''}
                  onClick={() => setSavedContentTab('reels')}
                >
                  Saved reels
                </button>
              </div>

              {savedContentTab === 'posts' ? (
                savedPosts.length ? (
                  <div className="profile-post-grid">
                    {savedPosts.map(post => (
                      <div className="profile-post" key={post.id}>
                        {post.image ? (
                          <img src={post.image} alt={`Saved post by ${post.name || post.username}`} />
                        ) : (
                          <div className="profile-text-post">{post.caption || 'Campus Spotlit post'}</div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="profile-empty">
                    <div className="empty-icon">♡</div>
                    <h3>No saved posts yet</h3>
                    <p>Posts you save will be private to you and appear here.</p>
                    <Link to="/home">Explore posts</Link>
                  </div>
                )
              ) : savedReels.length ? (
                <div className="profile-reel-grid">
                  {savedReels.map(reel => (
                    <article className="profile-reel" key={reel.id}>
                      <video src={reel.video} controls playsInline preload="metadata" />
                      {reel.caption && <p>{reel.caption}</p>}
                    </article>
                  ))}
                </div>
              ) : (
                <div className="profile-empty">
                  <div className="empty-icon">▷</div>
                  <h3>No saved reels yet</h3>
                  <p>Reels you save will be private to you and appear here.</p>
                  <Link to="/reels">Explore reels</Link>
                </div>
              )}
            </section>
          )}

        </section>

        {showConnections && (
          <div className="profile-followers-backdrop" onClick={() => setShowConnections(false)}>
            <section
              className="profile-followers-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="profile-connections-title"
              onClick={event => event.stopPropagation()}
            >
              <div className="profile-followers-heading">
                <div>
                  <p>YOUR CAMPUS CONNECTIONS</p>
                  <h2 id="profile-connections-title">{connectionTitles[connectionTab]}</h2>
                </div>
                <button type="button" aria-label="Close connections" onClick={() => setShowConnections(false)}>×</button>
              </div>
              <p className="profile-followers-note">
                Followers are sample accounts for testing. Your following list is saved on this device.
              </p>
              <div className="profile-connection-tabs" role="tablist" aria-label="Connection lists">
                {['followers', 'following', 'mutuals'].map(tab => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={connectionTab === tab}
                    className={connectionTab === tab ? 'active' : ''}
                    onClick={() => setConnectionTab(tab)}
                  >
                    {connectionTitles[tab]} ({connectionLists[tab].length})
                  </button>
                ))}
              </div>
              {visibleConnections.length > 0 ? visibleConnections.map(person => {
                const isFollowing = following.includes(person.username)
                const isMutual = isFollowing && demoFollowers.some(follower => follower.username === person.username)
                const initials = person.name
                  .split(' ')
                  .map(word => word[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()

                return (
                  <div className="profile-follower" key={person.username}>
                    {person.image ? (
                      <img src={person.image} alt="" />
                    ) : (
                      <span className="profile-follower-avatar" aria-hidden="true">{initials}</span>
                    )}
                    <span className="profile-follower-info">
                      <strong>
                        {person.name}
                        {isMutual && <em>Mutual</em>}
                      </strong>
                      <small>@{person.username.replace('@', '')}</small>
                    </span>
                    <button
                      type="button"
                      className={isFollowing ? 'following' : ''}
                      aria-pressed={isFollowing}
                      onClick={() => toggleFollow(person.username)}
                    >{isFollowing ? 'Following' : 'Follow back'}</button>
                  </div>
                )
              }) : (
                <p className="profile-empty-connections">
                  {connectionTab === 'mutuals'
                    ? 'No mutuals yet. Follow someone who follows you to connect mutually.'
                    : `No ${connectionTitles[connectionTab].toLowerCase()} to show yet.`}
                </p>
              )}
            </section>
          </div>
        )}
      </main>

      <nav className="profile-mobile-nav">
        <Link to="/home">⌂<span>Home</span></Link>
        <Link to="/reels">▣<span>Reels</span></Link>
        <Link to="/notifications">♡<span>Activity</span></Link>
        <Link to="/messages">✉<span>Messages</span></Link>
        <Link to="/profile" className="current">◉<span>Profile</span></Link>
      </nav>

    </div>
  )
}

export default Profile
