import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { people, starterPosts } from '../communityData'
import { reelsData } from '../reelsData'
import {
  getFollowRequests,
  getFollowing,
  saveFollowRequests,
  saveFollowing
} from '../socialStorage'
import { getUserReels } from '../reelStorage'
import './MyProfile.css'
import './UserProfile.css'

const normalizeUsername = username => (username || '').replace(/^@/, '').toLowerCase()

function normalizeCollege(college) {
  return (college || '').trim().toLowerCase()
}

function readObject(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '{}')
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  } catch {
    return {}
  }
}

function readPosts() {
  try {
    const value = JSON.parse(localStorage.getItem('campusSpotlitPosts') || 'null')
    return Array.isArray(value) ? value : starterPosts
  } catch {
    return starterPosts
  }
}

function UserProfile() {
  const { username: routeUsername } = useParams()
  const currentProfile = readObject('campusSpotlitProfile')
  const settings = readObject('campusSpotlitSettings')
  const requestedUsername = normalizeUsername(routeUsername)
  const isOwnProfile = Boolean(currentProfile.username) &&
    normalizeUsername(currentProfile.username) === requestedUsername
  const directoryPerson = people.find(person =>
    normalizeUsername(person.username) === requestedUsername
  )
  const user = isOwnProfile
    ? {
      name: currentProfile.fullName || 'Your Name',
      username: currentProfile.username,
      image: currentProfile.photo || currentProfile.profilePhoto || '',
      college: currentProfile.college || 'Your College',
      department: currentProfile.department || '',
      year: currentProfile.year || '',
      bio: currentProfile.bio || 'Welcome to my Campus Spotlit profile!',
      interests: currentProfile.interests || [],
      followersCount: 3,
      followingCount: getFollowing().length,
      privateAccount: settings.privateAccount === true
    }
    : directoryPerson

  const [following, setFollowing] = useState(getFollowing)
  const [followRequests, setFollowRequests] = useState(getFollowRequests)
  const [activeTab, setActiveTab] = useState('posts')
  const [uploadedReels, setUploadedReels] = useState([])
  const [reelError, setReelError] = useState('')

  const profileUsername = user?.username || requestedUsername
  const profilePosts = readPosts().filter(post =>
    normalizeUsername(post.username) === normalizeUsername(profileUsername) &&
    (isOwnProfile || post.visibility !== 'college' ||
      normalizeCollege(post.college) === normalizeCollege(currentProfile.college))
  )
  const staticReels = reelsData.filter(reel =>
    normalizeUsername(reel.username) === normalizeUsername(profileUsername)
  )
  const profileReels = [
    ...uploadedReels.filter(reel =>
      isOwnProfile || reel.visibility !== 'college' ||
      normalizeCollege(reel.college) === normalizeCollege(currentProfile.college)
    ),
    ...staticReels
  ]
  const isPrivateAccount = user?.privateAccount === true
  const isFollowing = following.includes(profileUsername)
  const isRequested = followRequests.includes(profileUsername)
  const canViewContent = !isPrivateAccount || isOwnProfile || isFollowing
  const initials = (user?.name || 'Campus Student')
    .split(' ')
    .map(word => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  useEffect(() => {
    let cancelled = false
    const videoUrls = new Set()

    getUserReels()
      .then(records => {
        if (cancelled) return
        const reels = records
          .filter(reel => normalizeUsername(reel.username) === normalizeUsername(profileUsername))
          .sort((a, b) => b.createdAt - a.createdAt)
          .map(reel => {
            const video = URL.createObjectURL(reel.videoBlob)
            videoUrls.add(video)
            return { ...reel, video }
          })
        setUploadedReels(reels)
      })
      .catch(error => {
        if (!cancelled) setReelError(error.message || 'Could not load reels for this profile.')
      })

    return () => {
      cancelled = true
      videoUrls.forEach(url => URL.revokeObjectURL(url))
      videoUrls.clear()
    }
  }, [profileUsername])

  const toggleFollow = () => {
    if (isPrivateAccount && !isOwnProfile && !isFollowing) {
      const updatedRequests = isRequested
        ? followRequests.filter(item => item !== profileUsername)
        : [...followRequests, profileUsername]
      setFollowRequests(updatedRequests)
      saveFollowRequests(updatedRequests)
      return
    }

    const updatedFollowing = isFollowing
      ? following.filter(item => item !== profileUsername)
      : [...following, profileUsername]
    setFollowing(updatedFollowing)
    saveFollowing(updatedFollowing)
  }

  if (!user) {
    return (
      <div className="profile-page">
        <main className="user-profile-not-found">
          <h1>Profile not found</h1>
          <p>We couldn’t find that campus account.</p>
          <Link to="/home">Back to home</Link>
        </main>
      </div>
    )
  }

  let buttonLabel = 'Follow'
  if (isFollowing) {
    buttonLabel = 'Following'
  } else if (isPrivateAccount && isRequested) {
    buttonLabel = 'Requested'
  } else if (isPrivateAccount) {
    buttonLabel = 'Request to follow'
  }

  return (
    <div className="profile-page">
      <header className="profile-topbar">
        <Link to="/home" className="profile-brand">
          Campus <span>Spotlit.</span>
        </Link>
        <nav className="profile-top-links">
          <Link to="/home">Home</Link>
          <Link to="/reels">Reels</Link>
          <Link to="/messages">Messages</Link>
          <Link to="/profile">My Profile</Link>
        </nav>
      </header>

      <main className="profile-main">
        <div className="profile-heading">
          <div>
            <p className="profile-eyebrow">CAMPUS COMMUNITY</p>
            <h1>{user.name}</h1>
          </div>
          <Link
            to={isOwnProfile ? '/profile-setup' : '/home'}
            className="profile-edit-btn"
          >
            {isOwnProfile ? 'Edit Profile' : 'Back to feed'}
          </Link>
        </div>

        <section className="profile-card">
          <div className="profile-cover">
            <span className="cover-label">CAMPUS SPOTLIT</span>
            <div className="cover-decoration">✦</div>
          </div>

          <div className="profile-details">
            <div className="profile-avatar">
              {user.image
                ? <img src={user.image} alt={user.name} />
                : <span>{initials}</span>}
            </div>

            <div className="profile-name-area">
              <h2>{user.name}</h2>
              <p className="profile-username">@{normalizeUsername(user.username)}</p>
              <p className="profile-bio">{user.bio || 'Campus student'}</p>
              <p className={`user-profile-visibility ${isPrivateAccount ? 'private' : ''}`}>
                {isPrivateAccount ? '🔒 Private account' : 'Public account'}
              </p>
            </div>

            <div className="user-profile-actions">
              {isOwnProfile ? (
                <Link to="/profile-setup">Edit Profile</Link>
              ) : (
                <>
                  <button
                    type="button"
                    className={isFollowing || isRequested ? 'following' : ''}
                    aria-pressed={isPrivateAccount ? isRequested || isFollowing : isFollowing}
                    onClick={toggleFollow}
                  >
                    {buttonLabel}
                  </button>
                  <Link to="/messages">Message</Link>
                </>
              )}
            </div>

            <div className="profile-stats">
              <div><strong>{profilePosts.length}</strong><span>Posts</span></div>
              <div><strong>{user.followersCount ?? 0}</strong><span>Followers</span></div>
              <div><strong>{user.followingCount ?? 0}</strong><span>Following</span></div>
            </div>

            <div className="profile-college-info">
              <p>🎓 <strong>{user.college || 'Campus student'}</strong></p>
              {user.department && <p>📚 {user.department}</p>}
              {user.year && <p>✨ {user.year}</p>}
            </div>

            {Array.isArray(user.interests) && user.interests.length > 0 && (
              <div className="profile-interests">
                {user.interests.map(interest => <span key={interest}>{interest}</span>)}
              </div>
            )}
          </div>

          {canViewContent ? (
            <>
              <div className="profile-tabs" role="tablist" aria-label="Profile content">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'posts'}
                  className={activeTab === 'posts' ? 'active' : ''}
                  onClick={() => setActiveTab('posts')}
                >▦ Posts</button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'reels'}
                  className={activeTab === 'reels' ? 'active' : ''}
                  onClick={() => setActiveTab('reels')}
                >▷ Reels</button>
              </div>

              {activeTab === 'posts' && (
                <div className="profile-post-grid">
                  {profilePosts.length ? profilePosts.map(post => (
                    <article className="profile-post" key={post.id}>
                      {post.image
                        ? <img src={post.image} alt={post.caption || `${user.name}'s post`} />
                        : <div className="profile-text-post">{post.caption || 'Campus post'}</div>}
                    </article>
                  )) : (
                    <div className="profile-empty">
                      <div className="empty-icon">▧</div>
                      <h3>No posts yet</h3>
                      <p>{user.name} hasn’t shared any posts.</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'reels' && (
                <div className="profile-reel-grid">
                  {profileReels.map(reel => (
                    <article className="profile-reel" key={reel.id}>
                      <video src={reel.video} controls muted playsInline />
                      {reel.caption && <p>{reel.caption}</p>}
                    </article>
                  ))}
                  {reelError && <p className="user-profile-reel-error">{reelError}</p>}
                  {!profileReels.length && !reelError && (
                    <div className="profile-empty">
                      <div className="empty-icon">▷</div>
                      <h3>No reels yet</h3>
                      <p>{user.name} hasn’t shared any reels.</p>
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="user-profile-private">
              <span aria-hidden="true">🔒</span>
              <h2>This account is private</h2>
              <p>Follow this account to see their photos and videos.</p>
              {isRequested && <small>Your follow request is pending.</small>}
            </div>
          )}
        </section>
      </main>

      <nav className="profile-mobile-nav">
        <Link to="/home">⌂<span>Home</span></Link>
        <Link to="/reels">▣<span>Reels</span></Link>
        <Link to="/notifications">♡<span>Activity</span></Link>
        <Link to="/messages">✉<span>Messages</span></Link>
        <Link to="/profile">◉<span>Profile</span></Link>
      </nav>
    </div>
  )
}

export default UserProfile
