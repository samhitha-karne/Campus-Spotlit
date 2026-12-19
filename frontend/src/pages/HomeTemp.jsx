
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import './HomeTemp.css'
import { demoStories, people, starterPosts } from '../communityData'
import CommentMentionInput from '../components/CommentMentionInput'
import {
  getFollowing,
  saveFollowing,
  getFollowRequests,
  saveFollowRequests,
  getSavedPosts,
  saveSavedPosts,
  getPostComments,
  savePostComments,
  saveSharedMessage
} from '../socialStorage'
import { createUserReelRecord, saveUserReel } from '../reelStorage'
import {
  createUserStoryRecord,
  deleteUserStory,
  getUserStories,
  saveUserStory
} from '../storyStorage'

function readProfile() {
  try {
    return JSON.parse(localStorage.getItem('campusSpotlitProfile') || '{}')
  } catch {
    return {}
  }
}

function readPosts() {
  try {
    const value = JSON.parse(localStorage.getItem('campusSpotlitPosts') || 'null')
    return (Array.isArray(value) ? value : starterPosts).map(post => {
      const cleanPost = { ...post }
      delete cleanPost.saved
      return cleanPost
    })
  } catch {
    return starterPosts.map(post => {
      const cleanPost = { ...post }
      delete cleanPost.saved
      return cleanPost
    })
  }
}

function normalizeUsername(value) {
  return (value || '').replace(/^@/, '').toLowerCase()
}

function normalizeCollege(value) {
  return (value || '').trim().toLowerCase()
}

function createPostId() {
  return Date.now()
}

function createPostCommentId() {
  return String(Date.now())
}

function HomeTemp() {
  const location = useLocation()
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const videoInputRef = useRef(null)
  const storyUrlsRef = useRef(new Set())
  const profile = readProfile()

  const name = profile.fullName || 'Campus Student'
  const username = profile.username || 'your.username'
  const college = profile.college || 'Your College'
  const photo = profile.photo || 'https://i.pravatar.cc/100?img=5'

  const isOwnPost = post =>
    post.username === username && !starterPosts.some(item => item.id === post.id)

  const [posts, setPosts] = useState(readPosts)
  const [savedPosts, setSavedPosts] = useState(() => getSavedPosts(username))
  const [followed, setFollowed] = useState(getFollowing)
  const [followRequests, setFollowRequests] = useState(getFollowRequests)
  const [comments, setComments] = useState(getPostComments)
  const [activeTab, setActiveTab] = useState('For You')
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')
  const [showCreate, setShowCreate] = useState(
    location.state?.openCreatePost === true
  )
  const [createType, setCreateType] = useState('post')
  const [createVisibility, setCreateVisibility] = useState('college')
  const [caption, setCaption] = useState('')
  const [preview, setPreview] = useState('')
  const [storyFile, setStoryFile] = useState(null)
  const [storyPreview, setStoryPreview] = useState('')
  const [storyCaption, setStoryCaption] = useState('')
  const [storyNotice, setStoryNotice] = useState('')
  const [savingStory, setSavingStory] = useState(false)
  const [userStory, setUserStory] = useState(null)
  const [viewingStory, setViewingStory] = useState(null)
  const [videoFile, setVideoFile] = useState(null)
  const [videoPreview, setVideoPreview] = useState('')
  const [reelCaption, setReelCaption] = useState('')
  const [reelNotice, setReelNotice] = useState('')
  const [savingReel, setSavingReel] = useState(false)
  const [commentPost, setCommentPost] = useState(null)
  const [commentText, setCommentText] = useState('')
  const [sharePost, setSharePost] = useState(null)
  const [selectedFriends, setSelectedFriends] = useState([])
  const [postMenuId, setPostMenuId] = useState(null)

  useEffect(() => {
    let cancelled = false
    const storyUrls = storyUrlsRef.current
    getUserStories()
      .then(records => {
        if (cancelled) return
        const latestStory = records
          .filter(story => story.username === username)
          .sort((a, b) => b.createdAt - a.createdAt)[0]
        if (!latestStory) return
        const image = URL.createObjectURL(latestStory.imageBlob)
        storyUrls.add(image)
        setUserStory({ ...latestStory, image })
      })
      .catch(error => {
        if (!cancelled) setNotice(error.message || 'Could not load your story.')
      })

    return () => {
      cancelled = true
      storyUrls.forEach(url => URL.revokeObjectURL(url))
      storyUrls.clear()
    }
  }, [username])

  const followingPeople = people.filter(person =>
    followed.includes(person.username)
  )
  const shareableFollowingPeople = sharePost?.visibility === 'college'
    ? followingPeople.filter(person =>
      normalizeCollege(person.college) === normalizeCollege(sharePost.college || college)
    )
    : followingPeople
  const visibleDemoStories = demoStories.flatMap(story => {
    const author = people.find(person => person.username === story.username)
    if (!author) return []

    const isOwnStory = normalizeUsername(username) === normalizeUsername(author.username)
    const isMutual = followed.includes(author.username) && author.followsCurrentUser === true
    if (author.privateAccount && !isOwnStory && !isMutual) return []

    return [{ ...story, name: author.name, avatar: author.image }]
  })
  const mentionablePeople = followingPeople.filter(person =>
    person.username !== username
  )
  const matchingPeople = (() => {
    const query = search.trim().replace(/^@/, '').toLowerCase()
    if (!query) return []
    return people.filter(person =>
      person.username !== username &&
      `${person.name} ${person.username}`.toLowerCase().includes(query)
    )
  })()

  const updatePosts = updated => {
    const cleanPosts = updated.map(post => {
      const cleanPost = { ...post }
      delete cleanPost.saved
      return cleanPost
    })
    setPosts(cleanPosts)
    localStorage.setItem('campusSpotlitPosts', JSON.stringify(cleanPosts))
  }

  const toggleFollow = person => {
    if (
      people.find(item => item.username === person)?.privateAccount &&
      !followed.includes(person)
    ) {
      const updatedRequests = followRequests.includes(person)
        ? followRequests.filter(item => item !== person)
        : [...followRequests, person]
      setFollowRequests(updatedRequests)
      saveFollowRequests(updatedRequests)
      return
    }

    const updated = followed.includes(person)
      ? followed.filter(item => item !== person)
      : [...followed, person]
    setFollowed(updated)
    saveFollowing(updated)
  }

  const toggleLike = id => {
    updatePosts(posts.map(post => post.id === id ? {
      ...post,
      liked: !post.liked,
      likes: Math.max(0, post.likes + (post.liked ? -1 : 1))
    } : post))
  }

  const toggleSave = id => {
    const updated = savedPosts.some(savedId => String(savedId) === String(id))
      ? savedPosts.filter(savedId => String(savedId) !== String(id))
      : [...savedPosts, String(id)]
    setSavedPosts(updated)
    saveSavedPosts(updated, username)
  }

  const openCreate = (type = 'post') => {
    setShowCreate(true)
    setCreateType(type === 'story' ? 'story' : 'post')
    setCreateVisibility('college')
    setCaption('')
    setPreview('')
    setNotice('')
    setStoryFile(null)
    setStoryPreview('')
    setStoryCaption('')
    setStoryNotice('')
    setVideoFile(null)
    setVideoPreview('')
    setReelCaption('')
    setReelNotice('')
  }

  const handleFile = event => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setNotice('Please select an image.')
      return
    }
    if (preview) URL.revokeObjectURL(preview)
    setPreview(URL.createObjectURL(file))
    setNotice('')
  }

  const handleStoryFile = event => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setStoryNotice('Please select an image.')
      return
    }
    if (storyPreview) URL.revokeObjectURL(storyPreview)
    setStoryFile(file)
    setStoryPreview(URL.createObjectURL(file))
    setStoryNotice('')
  }

  const closeCreate = () => {
    if (preview) URL.revokeObjectURL(preview)
    if (storyPreview) URL.revokeObjectURL(storyPreview)
    if (videoPreview) URL.revokeObjectURL(videoPreview)
    if (fileInputRef.current) fileInputRef.current.value = ''
    if (videoInputRef.current) videoInputRef.current.value = ''
    setShowCreate(false)
    setCreateVisibility('college')
    setPreview('')
    setCaption('')
    setNotice('')
    setStoryFile(null)
    setStoryPreview('')
    setStoryCaption('')
    setStoryNotice('')
    setVideoFile(null)
    setVideoPreview('')
    setReelCaption('')
    setReelNotice('')
  }

  const handleVideoSelect = event => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('video/')) {
      setReelNotice('Please select a video file.')
      return
    }
    if (videoPreview) URL.revokeObjectURL(videoPreview)
    setVideoFile(file)
    setVideoPreview(URL.createObjectURL(file))
    setReelNotice('')
  }

  const publishReel = async event => {
    event.preventDefault()
    if (!videoFile) {
      setReelNotice('Please select a video first.')
      return
    }

    setSavingReel(true)
    setReelNotice('')
    try {
      await saveUserReel(createUserReelRecord({
        videoBlob: videoFile,
        username,
        college,
        caption: reelCaption,
        visibility: createVisibility
      }))
      closeCreate()
      navigate('/reels')
    } catch (error) {
      setReelNotice(error.message || 'Could not save your reel.')
    } finally {
      setSavingReel(false)
    }
  }

  const publishStory = async () => {
    if (!storyFile) {
      setStoryNotice('Please select an image first.')
      return
    }

    setSavingStory(true)
    setStoryNotice('')
    try {
      const newStory = createUserStoryRecord({
        imageBlob: storyFile,
        username,
        caption: storyCaption
      })
      await saveUserStory(newStory)
      const image = URL.createObjectURL(storyFile)
      storyUrlsRef.current.add(image)
      if (userStory?.image) {
        URL.revokeObjectURL(userStory.image)
        storyUrlsRef.current.delete(userStory.image)
      }
      setUserStory({ ...newStory, image })
      closeCreate()
      setNotice('Your story has been shared!')
    } catch (error) {
      setStoryNotice(error.message || 'Could not save your story.')
    } finally {
      setSavingStory(false)
    }
  }

  const deleteStory = async () => {
    if (!userStory) return
    if (!window.confirm('Delete your story? This cannot be undone.')) return

    try {
      await deleteUserStory(userStory.id)
      URL.revokeObjectURL(userStory.image)
      storyUrlsRef.current.delete(userStory.image)
      setUserStory(null)
      setNotice('Your story has been deleted.')
    } catch (error) {
      setNotice(error.message || 'Could not delete your story.')
    }
  }

  const publishPost = () => {
    if (!preview) {
      setNotice('Please select an image first.')
      return
    }

    const newPost = {
      id: createPostId(),
      name, username, college, avatar: photo,
      image: preview,
      caption: caption.trim(),
      visibility: createVisibility,
      time: 'Just now',
      likes: 0, comments: 0, liked: false
    }

    updatePosts([newPost, ...posts])
    setShowCreate(false)
    setCaption('')
    setPreview('')
    setNotice('Your post has been published!')
  }

  const deletePost = post => {
    if (!isOwnPost(post)) return
    const confirmed = window.confirm('Delete this post? This cannot be undone.')
    setPostMenuId(null)
    if (!confirmed) return

    updatePosts(posts.filter(item => item.id !== post.id))
    if (typeof post.image === 'string' && post.image.startsWith('blob:')) {
      URL.revokeObjectURL(post.image)
    }
    const updatedComments = { ...comments }
    delete updatedComments[post.id]
    setComments(updatedComments)
    savePostComments(updatedComments)
    if (commentPost?.id === post.id) setCommentPost(null)
    if (sharePost?.id === post.id) setSharePost(null)
    setNotice('Your post has been deleted.')
  }

  const addComment = event => {
    event.preventDefault()
    if (!commentText.trim() || !commentPost) return

    const newComment = {
      id: createPostCommentId(),
      username,
      displayName: name,
      avatar: photo,
      text: commentText.trim(),
      createdAt: new Date().toISOString()
    }

    const updated = {
      ...comments,
      [commentPost.id]: [
        ...(comments[commentPost.id] || []),
        newComment
      ]
    }

    setComments(updated)
    savePostComments(updated)
    setCommentText('')
  }

  const deleteComment = commentId => {
    const updated = {
      ...comments,
      [commentPost.id]: (comments[commentPost.id] || []).filter(
        item => item.id !== commentId
      )
    }
    setComments(updated)
    savePostComments(updated)
  }

  const sendPost = () => {
    if (!sharePost || !selectedFriends.length) return

    selectedFriends.forEach(friendUsername => {
      const friend = people.find(person => person.username === friendUsername)
      if (!friend || (
        sharePost.visibility === 'college' &&
        normalizeCollege(friend.college) !== normalizeCollege(sharePost.college || college)
      )) return

      saveSharedMessage({
        id: `${Date.now()}-${friendUsername}-${Math.random()}`,
        to: friendUsername,
        toName: friend.name,
        from: username,
        fromName: name,
        type: 'post',
        content: {
          id: sharePost.id,
          username: sharePost.username,
          name: sharePost.name,
          college: sharePost.college,
          visibility: sharePost.visibility,
          image: sharePost.image,
          caption: sharePost.caption
        },
        createdAt: new Date().toISOString()
      })
    })

    setNotice('Post sent to your selected friends!')
    setSharePost(null)
    setSelectedFriends([])
  }

  const copyPostLink = async () => {
    const url = `${window.location.origin}/home?post=${sharePost.id}`
    try {
      await navigator.clipboard.writeText(url)
      setNotice('Post link copied!')
      setSharePost(null)
    } catch {
      setNotice('Could not copy link. Try again.')
    }
  }

  const filteredPosts = (() => {
    let result = posts.filter(post => {
      const postUsername = normalizeUsername(post.username)
      const author = people.find(person => normalizeUsername(person.username) === postUsername)
      const isOwnPost = postUsername === normalizeUsername(username)
      const isVisibleToCollege = post.visibility !== 'college' ||
        normalizeCollege(post.college) === normalizeCollege(college)
      return isVisibleToCollege &&
        (isOwnPost || !author?.privateAccount || followed.includes(author.username))
    })
    if (activeTab === 'Trending') result.sort((a, b) => b.likes - a.likes)

    if (search.trim()) {
      const query = search.toLowerCase()
      result = result.filter(post =>
        `${post.name} ${post.username} ${post.college} ${post.caption}`
          .toLowerCase().includes(query)
      )
    }
    return result
  })()

  const logout = () => {
    localStorage.removeItem('campusSpotlitLoggedIn')
    navigate('/login')
  }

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
            onChange={e => setSearch(e.target.value)}
            onKeyDown={event => {
              if (event.key === 'Escape') setSearch('')
            }}
            aria-label="Search students and colleges"
            aria-autocomplete="list"
            aria-expanded={Boolean(search.trim())}
            aria-controls="home-people-search-results"
          />
          {search.trim() && (
            <div
              id="home-people-search-results"
              className="home-people-search-results"
              role="region"
              aria-label="People search results"
            >
              <strong className="home-people-search-heading">People</strong>
              {matchingPeople.length ? matchingPeople.map(person => {
                const isFollowing = followed.includes(person.username)
                const isRequested = followRequests.includes(person.username)
                let followButtonClass = ''
                let followButtonLabel = 'Follow'

                if (person.privateAccount) {
                  if (isFollowing) {
                    followButtonClass = 'following'
                    followButtonLabel = 'Following'
                  } else if (isRequested) {
                    followButtonClass = 'requested'
                    followButtonLabel = 'Requested'
                  } else {
                    followButtonLabel = 'Request'
                  }
                } else if (isFollowing) {
                  followButtonClass = 'following'
                  followButtonLabel = 'Following'
                }

                return (
                  <div className="home-people-search-result" key={person.id}>
                    <Link
                      to={`/users/${encodeURIComponent(person.username)}`}
                      className="home-people-search-profile"
                    >
                      <img src={person.image} alt="" />
                      <span>
                        <strong>{person.name}</strong>
                        <small>@{person.username}{person.privateAccount ? ' · Private' : ''}</small>
                      </span>
                    </Link>
                    <button
                      type="button"
                      className={followButtonClass}
                      aria-pressed={isFollowing || (person.privateAccount && isRequested)}
                      onClick={() => toggleFollow(person.username)}
                    >
                      {followButtonLabel}
                    </button>
                  </div>
                )
              }) : (
                <p className="home-people-search-empty">No matching people found.</p>
              )}
            </div>
          )}
        </div>

        <div className="home-top-actions">
          <Link
            to="/notifications"
            className="home-notification-button"
            aria-label="Open notifications"
          >♡<i /></Link>
          <Link to="/profile" className="home-top-avatar">
            <img src={photo} alt="Profile" />
          </Link>
        </div>
      </header>

      <div className="home-layout">
        <aside className="home-sidebar">
          <div className="sidebar-profile">
            <img src={photo} alt={name} />
            <div><strong>{name}</strong><span>@{username}</span></div>
          </div>
          <nav className="sidebar-links">
            <Link to="/home" className="selected"><span>⌂</span> Home</Link>
            <Link to="/reels"><span>▷</span> Reels</Link>
            <button onClick={openCreate}><span>＋</span> Create</button>
            <Link to="/notifications"><span>♡</span> Notifications</Link>
            <Link to="/messages"><span>✉</span> Messages</Link>
            <Link to="/profile"><span>◉</span> Profile</Link>
          </nav>
          <div className="sidebar-bottom">
            <button onClick={logout}><span>↪</span> Log out</button>
          </div>
        </aside>

        <section className="home-feed">
          <section className="home-stories-section">
            <div className="section-heading">
              <h2>Campus Stories</h2><span>See what's happening</span>
            </div>
            <div className="home-stories">
              {[
                {
                  id: 'your-story',
                  name: 'Your story',
                  own: true,
                  image: userStory?.image,
                  avatar: photo,
                  caption: userStory?.caption
                },
                ...visibleDemoStories
              ].map(story => (
                <div className="story-item-wrap" key={story.id}>
                  <button
                    className="story-item"
                    aria-label={story.own ? 'Open your story' : `View ${story.name}'s story`}
                    onClick={() => {
                      if (story.own && !userStory) {
                        openCreate('story')
                      } else if (story.own) {
                        setViewingStory({ ...story, name, username, avatar: photo })
                      } else {
                        setViewingStory(story)
                      }
                    }}
                  >
                    <span className={`story-ring ${story.own ? 'own-story' : ''}`}>
                      {story.image
                        ? <img src={story.own ? story.image : story.avatar} alt="" />
                        : <span className="story-add">＋</span>}
                    </span>
                    <small>{story.own ? story.name : story.name.split(' ')[0]}</small>
                  </button>
                  {story.own && userStory && (
                    <button
                      type="button"
                      className="story-delete-button"
                      aria-label="Delete your story"
                      title="Delete your story"
                      onClick={deleteStory}
                    >×</button>
                  )}
                </div>
              ))}
            </div>
          </section>

          <div className="home-feed-heading">
            <div><span className="welcome-eyebrow">THE CAMPUS BUZZ</span><h2>Your Feed</h2></div>
            <span className="feed-live"><i /> Live updates</span>
          </div>

          <div className="home-feed-tabs">
            {['For You', 'Trending'].map(tab => (
              <button
                key={tab}
                className={activeTab === tab ? 'active' : ''}
                onClick={() => setActiveTab(tab)}
              >{tab}</button>
            ))}
          </div>

          <div className="home-post-list">
            {filteredPosts.length ? filteredPosts.map(post => {
              const postComments = comments[post.id] || []
              const commentCount = post.comments + postComments.length
              const isSaved = savedPosts.some(savedId => String(savedId) === String(post.id))
              return (
                <article className="home-post-card" key={post.id}>
                  <div className="post-header">
                    <img src={post.avatar} alt={post.name} />
                    <div className="post-user-details">
                      <strong>{post.name}</strong>
                      <span>@{post.username} · {post.time}</span>
                      <small>🎓 {post.college}</small>
                    </div>
                    {isOwnPost(post) && (
                      <div className="post-options">
                        <button
                          type="button"
                          className="post-more"
                          aria-label="Post options"
                          aria-expanded={postMenuId === post.id}
                          onClick={() => setPostMenuId(postMenuId === post.id ? null : post.id)}
                        >•••</button>
                        {postMenuId === post.id && (
                          <div className="post-options-menu">
                            <button type="button" onClick={() => deletePost(post)}>Delete post</button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {post.caption && <p className="post-caption">{post.caption}</p>}
                  <div className="post-image-wrap">
                    <img src={post.image} alt="Campus post" className="post-image" />
                  </div>

                  <div className="post-engagement">
                    <span>{post.likes.toLocaleString()} likes</span>
                  </div>

                  <div className="post-actions">
                    <button className={post.liked ? 'post-liked' : ''} onClick={() => toggleLike(post.id)}>
                      <span>{post.liked ? '♥' : '♡'}</span> Like
                    </button>
                    <button
                      aria-label={`View ${commentCount} comments`}
                      onClick={() => setCommentPost(post)}
                    >
                      <span>▢</span> {commentCount}
                    </button>
                    <button onClick={() => toggleSave(post.id)}>
                      <span>{isSaved ? '🔖' : '♧'}</span> {isSaved ? 'Saved' : 'Save'}
                    </button>
                    <button onClick={() => { setSharePost(post); setSelectedFriends([]) }}>
                      <span>➤</span> Share
                    </button>
                  </div>
                </article>
              )
            }) : (
              <div className="home-empty-feed">
                <span>✦</span><h3>No posts to show</h3>
                <p>Try another feed tab or search.</p>
                <button onClick={() => setActiveTab('For You')}>Back to For You</button>
              </div>
            )}
          </div>
          <p className="home-footer-note">About · Community · Guidelines<br />© 2026 Campus Spotlit</p>
        </section>

        <aside className="home-right-sidebar">
          <div className="campus-info-card">
            <span className="right-card-eyebrow">YOUR CAMPUS SPACE</span>
            <div className="campus-icon">🎓</div>
            <h3>{college}</h3>
            <p>Connect with students, share moments and make your campus life memorable.</p>
            <Link to="/profile">View your profile →</Link>
          </div>

          <div className="trending-card">
            <div className="right-section-heading"><h3>Trending on campus</h3><span>✦</span></div>
            <div className="trending-item"><small>01 · CAMPUS LIFE</small><strong>#CollegeFest2026</strong><span>Popular with students</span></div>
            <div className="trending-item"><small>02 · CREATIVE</small><strong>#CampusDiaries</strong><span>Share your moments</span></div>
            <div className="trending-item"><small>03 · COMMUNITY</small><strong>#StudentCreators</strong><span>Discover new creators</span></div>
          </div>

          <div className="suggestions-card">
            <div className="right-section-heading"><h3>Students to follow</h3><span>See all</span></div>
            {people.slice(0, 3).map(person => (
              <div className="suggestion-item" key={person.id}>
                <img src={person.image} alt={person.name} />
                <div><strong>{person.name}</strong><small>@{person.username}</small></div>
                <button onClick={() => toggleFollow(person.username)}>
                  {followed.includes(person.username) ? 'Following' : 'Follow'}
                </button>
              </div>
            ))}
          </div>
        </aside>
      </div>

      <nav className="home-mobile-nav">
        <Link to="/home" className="active"><span>⌂</span><small>Home</small></Link>
        <Link to="/reels"><span>▷</span><small>Reels</small></Link>
        <button onClick={openCreate}><span>＋</span><small>Create</small></button>
        <Link to="/messages"><span>✉</span><small>Messages</small></Link>
        <Link to="/profile"><span>◉</span><small>Profile</small></Link>
      </nav>

      {viewingStory && (
        <div className="story-viewer-backdrop" onClick={() => setViewingStory(null)}>
          <section
            className="story-viewer"
            role="dialog"
            aria-modal="true"
            aria-label={`${viewingStory.name}'s story`}
            onClick={event => event.stopPropagation()}
          >
            <img className="story-viewer-image" src={viewingStory.image} alt="" />
            <div className="story-viewer-shade" />
            <div className="story-viewer-header">
              <img src={viewingStory.avatar} alt="" />
              <div>
                <strong>{viewingStory.name}</strong>
                <small>@{viewingStory.username || username}</small>
              </div>
              <button type="button" aria-label="Close story" onClick={() => setViewingStory(null)}>×</button>
            </div>
            {viewingStory.caption && <p className="story-viewer-caption">{viewingStory.caption}</p>}
          </section>
        </div>
      )}

      {showCreate && (
        <div className="create-modal-backdrop" onClick={closeCreate}>
          <section className="create-modal" onClick={e => e.stopPropagation()}>
            <div className="create-modal-heading">
              <div><span className="welcome-eyebrow">CAMPUS SPOTLIT</span><h2>{createType === 'post' ? 'Create Post' : createType === 'story' ? 'Create Story' : 'Create Reel'}</h2></div>
              <button onClick={closeCreate}>×</button>
            </div>
            <div className="create-type-tabs" aria-label="Choose what to create">
              <button
                type="button"
                className={createType === 'post' ? 'active' : ''}
                aria-pressed={createType === 'post'}
                onClick={() => setCreateType('post')}
              >Create Post</button>
              <button
                type="button"
                className={createType === 'story' ? 'active' : ''}
                aria-pressed={createType === 'story'}
                onClick={() => setCreateType('story')}
              >Create Story</button>
              <button
                type="button"
                className={createType === 'reel' ? 'active' : ''}
                aria-pressed={createType === 'reel'}
                onClick={() => setCreateType('reel')}
              >Create Reel</button>
            </div>
            {createType === 'post' ? (
              <>
                <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleFile} />
                <button type="button" className="create-upload-area" onClick={() => fileInputRef.current?.click()}>
                  {preview ? <img src={preview} alt="Preview" /> : <><span>＋</span><strong>Select a photo</strong><small>Choose an image from your device</small></>}
                </button>
                <textarea value={caption} onChange={e => setCaption(e.target.value)} placeholder="Write a caption..." rows="3" />
                <fieldset className="create-audience">
                  <legend>Who can see your post?</legend>
                  <label>
                    <input type="radio" name="post-visibility" value="college" checked={createVisibility === 'college'} onChange={() => setCreateVisibility('college')} />
                    My college only
                  </label>
                  <label>
                    <input type="radio" name="post-visibility" value="all" checked={createVisibility === 'all'} onChange={() => setCreateVisibility('all')} />
                    All colleges
                  </label>
                </fieldset>
                {notice && <p className="create-notice">{notice}</p>}
                <button type="button" className="publish-button" onClick={publishPost}>Share Post</button>
              </>
            ) : createType === 'story' ? (
              <>
                <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleStoryFile} />
                <button type="button" className="create-upload-area" onClick={() => fileInputRef.current?.click()}>
                  {storyPreview ? <img src={storyPreview} alt="Story preview" /> : <><span>＋</span><strong>Select a photo</strong><small>Choose an image for your story</small></>}
                </button>
                <textarea
                  value={storyCaption}
                  onChange={event => setStoryCaption(event.target.value)}
                  placeholder="Write a caption..."
                  maxLength={300}
                  rows="3"
                />
                {storyNotice && <p className="create-notice" role="status">{storyNotice}</p>}
                <button type="button" className="publish-button" onClick={publishStory} disabled={savingStory}>
                  {savingStory ? 'Sharing…' : 'Share Story'}
                </button>
              </>
            ) : (
              <form className="create-reel-form" onSubmit={publishReel}>
                <label className="create-reel-upload-area">
                  <span>＋</span>
                  <strong>{videoFile ? videoFile.name : 'Choose a video'}</strong>
                  <small>Select a video file from your device.</small>
                  <input ref={videoInputRef} type="file" accept="video/*" onChange={handleVideoSelect} />
                </label>
                {videoPreview && <video className="create-reel-preview" src={videoPreview} controls muted playsInline />}
                <label className="create-reel-caption-label" htmlFor="create-reel-caption">Caption</label>
                <textarea
                  id="create-reel-caption"
                  className="create-reel-caption"
                  value={reelCaption}
                  onChange={event => setReelCaption(event.target.value)}
                  placeholder="Write a caption..."
                  maxLength={300}
                  rows="3"
                />
                <fieldset className="create-audience">
                  <legend>Who can see your reel?</legend>
                  <label>
                    <input type="radio" name="reel-visibility" value="college" checked={createVisibility === 'college'} onChange={() => setCreateVisibility('college')} />
                    My college only
                  </label>
                  <label>
                    <input type="radio" name="reel-visibility" value="all" checked={createVisibility === 'all'} onChange={() => setCreateVisibility('all')} />
                    All colleges
                  </label>
                </fieldset>
                {reelNotice && <p className="create-notice" role="status">{reelNotice}</p>}
                <p className="create-reel-note">Your reel is saved locally in this browser and is only available on this device.</p>
                <button className="publish-button" type="submit" disabled={savingReel}>
                  {savingReel ? 'Publishing…' : 'Publish Reel'}
                </button>
              </form>
            )}
          </section>
        </div>
      )}

      {commentPost && (
        <div className="spotlit-social-backdrop" onClick={() => setCommentPost(null)}>
          <section className="spotlit-social-modal" onClick={e => e.stopPropagation()}>
            <div className="spotlit-social-heading">
              <h2>Comments</h2>
              <button onClick={() => setCommentPost(null)}>×</button>
            </div>
            <p className="spotlit-social-subtitle">Comments on @{commentPost.username}'s post</p>
            <div className="spotlit-social-list">
              {(comments[commentPost.id] || []).length ? comments[commentPost.id].map(item => (
                <div className="spotlit-social-comment" key={item.id}>
                  <img src={item.avatar || 'https://i.pravatar.cc/100?img=5'} alt="" />
                  <div>
                    <strong>@{item.username}</strong>
                    <p>{item.text}</p>
                    <small>{new Date(item.createdAt).toLocaleString()}</small>
                  </div>
                  {item.username === username && <button onClick={() => deleteComment(item.id)}>Delete</button>}
                </div>
              )) : <div className="spotlit-social-empty">💬<strong>Start the conversation!</strong><span>Be the first to comment.</span></div>}
            </div>
            <form className="spotlit-social-form" onSubmit={addComment}>
              <CommentMentionInput
                value={commentText}
                onChange={setCommentText}
                people={mentionablePeople}
                placeholder="Write a comment..."
                maxLength={300}
              />
              <button type="submit" disabled={!commentText.trim()}>Post</button>
            </form>
          </section>
        </div>
      )}

      {sharePost && (
        <div className="spotlit-social-backdrop" onClick={() => setSharePost(null)}>
          <section className="spotlit-social-modal" onClick={e => e.stopPropagation()}>
            <div className="spotlit-social-heading">
              <h2>Share post</h2>
              <button onClick={() => setSharePost(null)}>×</button>
            </div>
            <p className="spotlit-social-subtitle">Choose people you follow.</p>
            <div className="spotlit-share-friends">
              {shareableFollowingPeople.length ? shareableFollowingPeople.map(friend => (
                <label className="spotlit-share-friend" key={friend.username}>
                  <img src={friend.image} alt={friend.name} />
                  <span><strong>{friend.name}</strong><small>@{friend.username}</small></span>
                  <input
                    type="checkbox"
                    checked={selectedFriends.includes(friend.username)}
                    onChange={e => setSelectedFriends(previous =>
                      e.target.checked
                        ? [...previous, friend.username]
                        : previous.filter(item => item !== friend.username)
                    )}
                  />
                </label>
              )) : <div className="spotlit-social-empty">👥<strong>No eligible friends</strong><span>{sharePost.visibility === 'college' ? 'Follow students from your college to share this post.' : 'Follow students first to share posts.'}</span></div>}
            </div>
            <button className="spotlit-social-send" disabled={!selectedFriends.length} onClick={sendPost}>
              Send to {selectedFriends.length} friend(s) ➤
            </button>
            <button className="spotlit-social-copy" onClick={copyPostLink}>Copy post link</button>
          </section>
        </div>
      )}

      {notice && !showCreate && (
        <div className="home-toast">
          <span>{notice}</span>
          <button onClick={() => setNotice('')}>×</button>
        </div>
      )}
    </main>
  )
}

export default HomeTemp
