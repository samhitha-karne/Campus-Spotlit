
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import './Reels.css'
import CommentMentionInput from '../components/CommentMentionInput'
import {
  createUserReelRecord,
  deleteUserReel,
  getUserReels,
  saveUserReel
} from '../reelStorage'
import {
  getFollowing,
  getLikedReels,
  getReelComments,
  getSavedReels,
  saveFollowing,
  saveLikedReels,
  saveReelComments,
  saveSavedReels,
  saveSharedMessage
} from '../socialStorage'
import { reelsData } from '../reelsData'
import { people } from '../communityData'

function normalizeUsername(value) {
  return (value || '').replace(/^@/, '').toLowerCase()
}

function normalizeCollege(value) {
  return (value || '').trim().toLowerCase()
}

function createCommentId() {
  return String(Date.now())
}

function readProfile() {
  try {
    return JSON.parse(localStorage.getItem('campusSpotlitProfile') || '{}')
  } catch {
    return {}
  }
}

function readSettings() {
  try {
    return JSON.parse(localStorage.getItem('campusSpotlitSettings') || '{}')
  } catch {
    return {}
  }
}

function hasReelId(reelIds, reelId) {
  return reelIds.some(id => String(id) === String(reelId))
}

function toggleReelId(reelIds, reelId) {
  return hasReelId(reelIds, reelId)
    ? reelIds.filter(id => String(id) !== String(reelId))
    : [...reelIds, String(reelId)]
}

function Reels() {
  const location = useLocation()
  const videoInputRef = useRef(null)
  const videoUrlsRef = useRef(new Set())

  const profile = readProfile()
  const username = profile.username || 'your.username'
  const displayName = profile.fullName || username
  const userCollege = profile.college || 'Your College'

  const [activeCategory, setActiveCategory] = useState(() => {
    const reelId = new URLSearchParams(location.search).get('reel')
    return reelsData.find(reel => String(reel.id) === reelId)?.category || 'Your College'
  })
  const [liked, setLiked] = useState(getLikedReels)
  const [saved, setSaved] = useState(() => getSavedReels(username))
  const [muted, setMuted] = useState(true)
  const [following, setFollowing] = useState(getFollowing)
  const [settings] = useState(readSettings)
  const [userReels, setUserReels] = useState([])
  const [comments, setComments] = useState(getReelComments)
  const [selectedReel, setSelectedReel] = useState(null)
  const [commentText, setCommentText] = useState('')
  const [shareReel, setShareReel] = useState(null)
  const [selectedFriends, setSelectedFriends] = useState([])
  const [shareMessage, setShareMessage] = useState('')

  const [showReelComposer, setShowReelComposer] = useState(
    location.state?.openCreateReel === true
  )
  const [videoFile, setVideoFile] = useState(null)
  const [videoPreview, setVideoPreview] = useState('')
  const [reelCaption, setReelCaption] = useState('')
  const [reelVisibility, setReelVisibility] = useState('college')
  const [reelMessage, setReelMessage] = useState('')
  const [savingReel, setSavingReel] = useState(false)
  const [deletingReel, setDeletingReel] = useState(false)

  useEffect(() => {
    let cancelled = false
    const videoUrls = videoUrlsRef.current

    getUserReels()
      .then(records => {
        if (cancelled) return
        const reels = records
          .sort((a, b) => b.createdAt - a.createdAt)
          .map(reel => {
            const video = URL.createObjectURL(reel.videoBlob)
            videoUrlsRef.current.add(video)
            return { ...reel, video }
          })
        setUserReels(reels)
      })
      .catch(error => {
        if (!cancelled) setReelMessage(error.message || 'Could not load saved reels.')
      })

    return () => {
      cancelled = true
      videoUrls.forEach(url => URL.revokeObjectURL(url))
      videoUrls.clear()
    }
  }, [])

  useEffect(() => {
    saveReelComments(comments)
  }, [comments])

  const visibleReels = [...userReels, ...reelsData]
    .map(reel => {
      const isUploadedReel = userReels.some(userReel => userReel.id === reel.id)
      const sameCollege = normalizeCollege(reel.college) === normalizeCollege(userCollege)
      if (isUploadedReel && reel.visibility === 'college' && !sameCollege) return null
      const category = isUploadedReel && reel.visibility === 'all'
        ? (sameCollege ? 'Your College' : 'Inter-College')
        : reel.category
      if (category !== activeCategory) return null
      const reelUsername = normalizeUsername(reel.username)
      const author = people.find(person => normalizeUsername(person.username) === reelUsername)
      const isOwnReel = reelUsername === normalizeUsername(username)
      if (!isOwnReel && author?.privateAccount && !following.includes(author.username)) return null
      return {
        ...reel,
        category,
        college: isUploadedReel ? reel.college : category === 'Your College' ? userCollege : reel.college
      }
    })
    .filter(Boolean)
  const followedPeople = people.filter(person =>
    following.includes(person.username) && person.username !== username
  )
  const shareableFollowedPeople = shareReel?.visibility === 'college'
    ? followedPeople.filter(person =>
      normalizeCollege(person.college) === normalizeCollege(shareReel.college || userCollege)
    )
    : followedPeople

  const closeReelComposer = () => {
    if (videoPreview) {
      URL.revokeObjectURL(videoPreview)
      videoUrlsRef.current.delete(videoPreview)
    }
    setShowReelComposer(false)
    setVideoFile(null)
    setVideoPreview('')
    setReelCaption('')
    setReelVisibility('college')
    setReelMessage('')
  }

  const handleVideoSelect = event => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('video/')) {
      setReelMessage('Choose a video file to create a reel.')
      return
    }

    if (videoPreview) {
      URL.revokeObjectURL(videoPreview)
      videoUrlsRef.current.delete(videoPreview)
    }

    const preview = URL.createObjectURL(file)
    videoUrlsRef.current.add(preview)
    setVideoFile(file)
    setVideoPreview(preview)
    setReelMessage('')
  }

  const publishReel = async event => {
    event.preventDefault()

    if (!videoFile) {
      setReelMessage('Choose a video before publishing your reel.')
      return
    }

    setSavingReel(true)
    setReelMessage('')

    const newReel = createUserReelRecord({
      videoBlob: videoFile,
      username,
      college: userCollege,
      caption: reelCaption,
      visibility: reelVisibility
    })

    try {
      await saveUserReel(newReel)
      const video = URL.createObjectURL(videoFile)
      videoUrlsRef.current.add(video)
      setUserReels(previous => [{ ...newReel, video }, ...previous])
      setActiveCategory('Your College')
      closeReelComposer()
      setReelMessage('Your reel has been published on this device.')
    } catch (error) {
      setReelMessage(error.message || 'Could not save your reel.')
    } finally {
      setSavingReel(false)
    }
  }

  const removeReel = async reel => {
    if (!userReels.some(item => item.id === reel.id && item.username === username)) return
    if (!window.confirm('Delete this reel? This cannot be undone.')) return

    setDeletingReel(true)
    setReelMessage('')
    try {
      await deleteUserReel(reel.id)
      if (videoUrlsRef.current.has(reel.video)) {
        URL.revokeObjectURL(reel.video)
        videoUrlsRef.current.delete(reel.video)
      }
      setUserReels(previous => previous.filter(item => item.id !== reel.id))
      setComments(previous => {
        const updated = { ...previous }
        delete updated[reel.id]
        return updated
      })
      if (selectedReel?.id === reel.id) closeComments()
      setReelMessage('Your reel has been deleted.')
    } catch (error) {
      setReelMessage(error.message || 'Could not delete your reel.')
    } finally {
      setDeletingReel(false)
    }
  }

  const toggleLike = id => {
    const updated = toggleReelId(liked, id)
    setLiked(updated)
    saveLikedReels(updated)
  }

  const toggleSave = id => {
    const updated = toggleReelId(saved, id)
    setSaved(updated)
    saveSavedReels(updated, username)
  }

  const toggleFollow = person => {
    const updated = following.includes(person)
      ? following.filter(item => item !== person)
      : [...following, person]
    setFollowing(updated)
    saveFollowing(updated)
  }

  const openComments = reel => {
    setSelectedReel(reel)
    setCommentText('')
  }

  const closeComments = () => {
    setSelectedReel(null)
    setCommentText('')
  }

  const addComment = event => {
    event.preventDefault()
    if (!commentText.trim() || !selectedReel) return

    const newComment = {
      id: createCommentId(),
      username,
      displayName,
      text: commentText.trim(),
      createdAt: new Date().toISOString()
    }

    setComments(previous => ({
      ...previous,
      [selectedReel.id]: [
        ...(previous[selectedReel.id] || []),
        newComment
      ]
    }))
    setCommentText('')
  }

  const deleteComment = commentId => {
    setComments(previous => ({
      ...previous,
      [selectedReel.id]: (previous[selectedReel.id] || []).filter(
        comment => comment.id !== commentId
      )
    }))
  }

  const openShare = reel => {
    setShareReel(reel)
    setSelectedFriends([])
    setShareMessage('')
  }

  const sendReelToFriends = () => {
    if (!shareReel || !selectedFriends.length) return

    selectedFriends.forEach(friendUsername => {
      const friend = people.find(person => person.username === friendUsername)
      if (!friend || (
        shareReel.visibility === 'college' &&
        normalizeCollege(friend.college) !== normalizeCollege(shareReel.college || userCollege)
      )) return

      saveSharedMessage({
        id: `${Date.now()}-${friendUsername}-${Math.random()}`,
        to: friendUsername,
        toName: friend.name,
        from: username,
        fromName: displayName,
        type: 'reel',
        content: {
          id: shareReel.id,
          username: shareReel.username,
          college: shareReel.college,
          visibility: shareReel.visibility,
          caption: shareReel.caption,
          likes: shareReel.likes || 0,
          comments: shareReel.comments || 0,
          video: shareReel.videoBlob ? undefined : shareReel.video,
          isLocal: Boolean(shareReel.videoBlob)
        },
        createdAt: new Date().toISOString()
      })
    })

    setShareMessage('Reel sent to your selected friends!')
    setShareReel(null)
    setSelectedFriends([])
  }

  const getReelUrl = reel => (
    `${window.location.origin}/reels?reel=${encodeURIComponent(reel.id)}`
  )

  const copyReelLink = async reel => {
    try {
      await navigator.clipboard.writeText(getReelUrl(reel))
      setShareMessage('Reel link copied!')
    } catch {
      setShareMessage('Could not copy the link. Try again.')
    }
  }

  const shareWithApps = async reel => {
    const url = getReelUrl(reel)
    if (!navigator.share) {
      copyReelLink(reel)
      return
    }

    try {
      await navigator.share({
        title: 'Campus Spotlit Reel',
        text: 'Check out this campus reel!',
        url
      })
    } catch (error) {
      if (error.name !== 'AbortError') {
        setShareMessage('Sharing was not available. Try copying the link.')
      }
    }
  }

  return (
    <main className="reels-page">
      <header className="reels-header">
        <Link to="/home" className="reels-logo">Campus <span>Spotlit.</span></Link>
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
          <div className="reels-heading-actions">
            <button
              type="button"
              className="reels-create-button"
              onClick={() => {
                setShowReelComposer(true)
                setReelMessage('')
              }}
            >＋ Create Reel</button>
            <Link to="/home" className="reels-back">← Back to Home</Link>
          </div>
        </div>

        {reelMessage && !showReelComposer && (
          <p className="reel-status-message" role="status">{reelMessage}</p>
        )}

        <div className="reels-category-tabs">
          <button
            className={activeCategory === 'Your College' ? 'selected' : ''}
            onClick={() => setActiveCategory('Your College')}
          >🏫 Your College</button>
          <button
            className={activeCategory === 'Inter-College' ? 'selected' : ''}
            onClick={() => setActiveCategory('Inter-College')}
          >🌍 Inter-College</button>
        </div>

        <div
          className="reels-feed"
          tabIndex={0}
          aria-label="Reels feed. Scroll vertically to move between reels."
        >
          {visibleReels.length ? visibleReels.map(reel => {
            const reelComments = comments[reel.id] || []
            const isOwnReel = userReels.some(item => item.id === reel.id && item.username === username)
            const isLiked = hasReelId(liked, reel.id)
            const isSaved = hasReelId(saved, reel.id)
            return (
              <article className="reel-card" key={reel.id}>
                <video
                  className="reel-video"
                  src={reel.video}
                  autoPlay={settings.autoplayVideos !== false && !settings.dataSaver}
                  preload={settings.dataSaver ? 'none' : 'metadata'}
                  loop
                  muted={muted}
                  playsInline
                  controls={false}
                />

                <div className="reel-top-label"><span>✦</span> SPOTLIT REEL</div>
                <button className="reel-mute" onClick={() => setMuted(value => !value)}>
                  {muted ? '🔇' : '🔊'}
                </button>
                <div className="reel-gradient" />

                <div className="reel-details">
                  <div className="reel-user">
                    <Link
                      className="reel-profile-link"
                      to={`/users/${encodeURIComponent(reel.username)}`}
                      aria-label={`View @${reel.username}'s profile`}
                    >
                      <div className="reel-avatar">{reel.username.charAt(0).toUpperCase()}</div>
                      <div className="reel-user-info">
                        <strong>@{reel.username}</strong>
                        <small>{reel.college || userCollege}</small>
                      </div>
                    </Link>
                    {reel.username !== username && (
                      <button
                        className={`reel-follow ${following.includes(reel.username) ? 'following' : ''}`}
                        onClick={() => toggleFollow(reel.username)}
                      >
                        {following.includes(reel.username) ? 'Following' : 'Follow'}
                      </button>
                    )}
                    {isOwnReel && (
                      <button
                        type="button"
                        className="reel-delete"
                        onClick={() => removeReel(reel)}
                        disabled={deletingReel}
                      >Delete</button>
                    )}
                  </div>
                  <p>{reel.caption}</p>
                  <span className="reel-song">♫ {reel.song || 'Original Audio'}</span>
                </div>

                <div className="reel-actions">
                  <button onClick={() => toggleLike(reel.id)} aria-label="Like reel">
                    <span className={isLiked ? 'liked' : ''}>
                      {isLiked ? '♥' : '♡'}
                    </span>
                    <small>{(reel.likes + (isLiked ? 1 : 0)).toLocaleString()}</small>
                  </button>

                  <button onClick={() => openComments(reel)} aria-label="Open comments">
                    <span>▢</span><small>{reel.comments + reelComments.length}</small>
                  </button>

                  <button onClick={() => openShare(reel)} aria-label="Share reel">
                    <span>➤</span><small>Share</small>
                  </button>

                  <button onClick={() => toggleSave(reel.id)} aria-label="Save reel">
                    <span>{isSaved ? '🔖' : '♧'}</span>
                    <small>{isSaved ? 'Saved' : 'Save'}</small>
                  </button>
                </div>
              </article>
            )
          }) : (
            <div className="reels-empty">
              <span>🎬</span><h2>No reels yet!</h2>
              <p>Be the first to share a campus moment.</p>
              <button onClick={() => setShowReelComposer(true)}>Create a Reel</button>
            </div>
          )}
        </div>
      </section>

      {selectedReel && (
        <div className="reel-comments-backdrop" onClick={closeComments}>
          <section
            className="reel-comments-panel"
            role="dialog"
            aria-modal="true"
            onClick={event => event.stopPropagation()}
          >
            <div className="reel-comments-heading">
              <div><span className="reels-eyebrow">CAMPUS CONVERSATION</span><h2>Comments</h2></div>
              <button onClick={closeComments}>×</button>
            </div>

            <div className="reel-comments-list">
              {(comments[selectedReel.id] || []).length ? (
                comments[selectedReel.id].map(comment => (
                  <article className="reel-comment" key={comment.id}>
                    <div className="reel-comment-avatar">
                      {(comment.username || 's').charAt(0).toUpperCase()}
                    </div>
                    <div className="reel-comment-content">
                      <strong>@{comment.username}</strong>
                      <p>{comment.text}</p>
                      <small>{new Date(comment.createdAt).toLocaleString()}</small>
                      {comment.username === username && (
                        <button onClick={() => deleteComment(comment.id)}>Delete</button>
                      )}
                    </div>
                  </article>
                ))
              ) : (
                <div className="reel-no-comments">
                  <span>💬</span><h3>Start the conversation!</h3>
                  <p>Be the first to leave a comment on this reel.</p>
                </div>
              )}
            </div>

            <form className="reel-comment-form" onSubmit={addComment}>
              <CommentMentionInput
                value={commentText}
                onChange={setCommentText}
                people={followedPeople}
                placeholder="Write a comment..."
                maxLength={300}
              />
              <button type="submit" disabled={!commentText.trim()}>Post</button>
            </form>
          </section>
        </div>
      )}

      {shareReel && (
        <div className="reel-share-backdrop" onClick={() => setShareReel(null)}>
          <section className="reel-share-panel" onClick={event => event.stopPropagation()}>
            <div className="reel-share-heading">
              <h2>Share this reel</h2>
              <button onClick={() => setShareReel(null)}>×</button>
            </div>
            <p>Choose friends you follow.</p>

            <div className="reel-share-friends">
              {shareableFollowedPeople.length ? (
                shareableFollowedPeople.map(friend => (
                  <label className="reel-share-friend" key={friend.username}>
                    <span className="reel-share-user-id">@{friend.username}</span>
                    <input
                      type="checkbox"
                      aria-label={`Share with @${friend.username}`}
                      checked={selectedFriends.includes(friend.username)}
                      onChange={event => setSelectedFriends(previous =>
                        event.target.checked
                          ? [...previous, friend.username]
                          : previous.filter(item => item !== friend.username)
                      )}
                    />
                  </label>
                ))
              ) : (
                <p className="reel-share-empty">{shareReel.visibility === 'college' ? 'Follow students from your college to share this reel.' : 'Follow students first to share reels with them.'}</p>
              )}
            </div>

            <button
              className="reel-send-friends"
              disabled={!selectedFriends.length}
              onClick={sendReelToFriends}
            >
              Send to {selectedFriends.length} friend(s) ➤
            </button>

            <button className="reel-share-option" onClick={() => shareWithApps(shareReel)}>
              <span>↗</span><div><strong>Share with apps</strong><small>WhatsApp and other apps</small></div>
            </button>

            <button className="reel-share-option" onClick={() => copyReelLink(shareReel)}>
              <span>🔗</span><div><strong>Copy reel link</strong><small>Copy a link to this reel</small></div>
            </button>

            {shareMessage && <p className="reel-share-message">{shareMessage}</p>}
          </section>
        </div>
      )}

      {showReelComposer && (
        <div className="reel-composer-backdrop" onClick={closeReelComposer}>
          <form className="reel-composer" onSubmit={publishReel} onClick={event => event.stopPropagation()}>
            <div className="reel-composer-heading">
              <div><span className="reels-eyebrow">CAMPUS SPOTLIT</span><h2>Create a Reel</h2></div>
              <button type="button" onClick={closeReelComposer}>×</button>
            </div>

            <label className="reel-video-upload">
              <span>＋</span>
              <strong>{videoFile ? videoFile.name : 'Choose a video'}</strong>
              <small>Select a video file from your device.</small>
              <input ref={videoInputRef} type="file" accept="video/*" onChange={handleVideoSelect} />
            </label>

            {videoPreview && (
              <video className="reel-upload-preview" src={videoPreview} controls muted playsInline />
            )}

            <label className="reel-caption-label" htmlFor="reel-caption">Caption</label>
            <textarea
              id="reel-caption"
              value={reelCaption}
              onChange={event => setReelCaption(event.target.value)}
              placeholder="Write a caption..."
              maxLength={300}
              rows={3}
            />

            <fieldset className="reel-audience">
              <legend>Who can see your reel?</legend>
              <label>
                <input type="radio" name="reel-audience" value="college" checked={reelVisibility === 'college'} onChange={() => setReelVisibility('college')} />
                My college only
              </label>
              <label>
                <input type="radio" name="reel-audience" value="all" checked={reelVisibility === 'all'} onChange={() => setReelVisibility('all')} />
                All colleges
              </label>
            </fieldset>

            {reelMessage && <p className="reel-composer-message">{reelMessage}</p>}
            <p className="reel-storage-note">Your video is saved locally in this browser and is only available on this device.</p>
            <button className="reel-publish-button" type="submit" disabled={savingReel}>
              {savingReel ? 'Publishing…' : 'Publish Reel'}
            </button>
          </form>
        </div>
      )}

      <nav className="reels-mobile-nav">
        <Link to="/home"><span>⌂</span><small>Home</small></Link>
        <Link to="/reels" className="active"><span>▷</span><small>Reels</small></Link>
        <Link to="/home" state={{ openCreatePost: true }}><span>＋</span><small>Create</small></Link>
        <Link to="/messages"><span>✉</span><small>Messages</small></Link>
        <Link to="/profile"><span>◉</span><small>Profile</small></Link>
      </nav>
    </main>
  )
}

export default Reels
