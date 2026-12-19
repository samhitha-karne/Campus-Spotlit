
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import './Messages.css'
import {
  getLikedReels,
  getReelComments,
  getReelMessageReactions,
  getSavedReels,
  getSharedMessages,
  deleteSharedMessage,
  saveLikedReels,
  saveReelComments,
  saveReelMessageReactions,
  saveSavedReels,
  saveSharedMessage
} from '../socialStorage'
import { getUserReels } from '../reelStorage'
import { reelsData } from '../reelsData'
import { people } from '../communityData'

const initialChats = [
  { id: 1, name: 'Ananya Rao', username: 'ananya.vibes', avatar: 'https://i.pravatar.cc/100?img=47', message: 'Hey! Are you coming to the fest?', online: true },
  { id: 2, name: 'Aarav Mehta', username: 'aarav.creates', avatar: 'https://i.pravatar.cc/100?img=12', message: 'That reel was awesome 🔥', online: true },
  { id: 3, name: 'Meera Sharma', username: 'meera.sharma', avatar: 'https://i.pravatar.cc/100?img=44', message: 'Thank you so much!', online: false },
  { id: 4, name: 'Ishita Verma', username: 'ishita.v', avatar: 'https://i.pravatar.cc/100?img=49', message: 'See you tomorrow!', online: false },
  { id: 5, name: 'Kabir Singh', username: 'kabir.clicks', avatar: 'https://i.pravatar.cc/100?img=13', message: 'Hello!', online: false },
  { id: 6, name: 'Rohan Kumar', username: 'rohan.frames', avatar: 'https://i.pravatar.cc/100?img=14', message: 'That was fun!', online: false }
]

function isLocalSharedReel(item) {
  return item.content?.isLocal === true ||
    String(item.content?.id || '').startsWith('user-reel-')
}

function readProfile() {
  try {
    return JSON.parse(localStorage.getItem('campusSpotlitProfile') || '{}')
  } catch {
    return {}
  }
}

function normalizeUsername(value) {
  return (value || '').replace(/^@/, '').toLowerCase()
}

function hasReelId(reelIds, reelId) {
  return reelIds.some(id => String(id) === String(reelId))
}

function toggleReelId(reelIds, reelId) {
  return hasReelId(reelIds, reelId)
    ? reelIds.filter(id => String(id) !== String(reelId))
    : [...reelIds, String(reelId)]
}

function createMessageId(recipient) {
  return `${Date.now()}-${recipient}-${Math.random().toString(36).slice(2)}`
}

const reactionEmojis = ['❤️', '😂', '🔥', '👏']

function Messages() {
  const [profile] = useState(readProfile)
  const username = profile.username || 'your.username'
  const displayName = profile.fullName || username
  const chatMessagesRef = useRef(null)
  const [selected, setSelected] = useState(initialChats[0])
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')
  const [sharedMessages, setSharedMessages] = useState(getSharedMessages)
  const [userReels, setUserReels] = useState([])
  const [userReelsLoaded, setUserReelsLoaded] = useState(false)
  const [userReelsError, setUserReelsError] = useState('')
  const [likedReels, setLikedReels] = useState(getLikedReels)
  const [savedReels, setSavedReels] = useState(() => getSavedReels(username))
  const [reelComments, setReelComments] = useState(getReelComments)
  const [messageReactions, setMessageReactions] = useState(getReelMessageReactions)
  const [commentingReel, setCommentingReel] = useState(null)
  const [commentDraft, setCommentDraft] = useState('')
  const [reelPickerOpen, setReelPickerOpen] = useState(false)
  const [forwardingReel, setForwardingReel] = useState(null)
  const [forwardRecipients, setForwardRecipients] = useState([])

  useEffect(() => {
    const refresh = () => setSharedMessages(getSharedMessages())
    window.addEventListener('storage', refresh)
    window.addEventListener('campus-spotlit-message', refresh)
    return () => {
      window.removeEventListener('storage', refresh)
      window.removeEventListener('campus-spotlit-message', refresh)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    const objectUrls = []

    getUserReels()
      .then(records => {
        if (cancelled) return

        const reels = records.map(reel => {
          const source = URL.createObjectURL(reel.videoBlob)
          objectUrls.push(source)
          return { ...reel, video: source }
        })

        setUserReels(reels)
        setUserReelsLoaded(true)
      })
      .catch(error => {
        if (cancelled) return
        setUserReelsError(error.message || 'Could not load your reels.')
        setUserReelsLoaded(true)
      })

    return () => {
      cancelled = true
      objectUrls.forEach(url => URL.revokeObjectURL(url))
    }
  }, [])

  const chatsByUsername = new Map(
    initialChats.map(chat => [normalizeUsername(chat.username), chat])
  )

  sharedMessages.forEach(item => {
    const currentUsername = normalizeUsername(username)
    const isSender = normalizeUsername(item.from) === currentUsername
    const isRecipient = normalizeUsername(item.to) === currentUsername
    if (!isSender && !isRecipient) return

    const contactUsername = isSender ? item.to : item.from
    const normalizedContact = normalizeUsername(contactUsername)
    if (
      !normalizedContact ||
      normalizedContact === currentUsername ||
      chatsByUsername.has(normalizedContact)
    ) return

    const person = people.find(candidate =>
      normalizeUsername(candidate.username) === normalizedContact
    )
    chatsByUsername.set(normalizedContact, {
      id: `conversation-${normalizedContact}`,
      username: contactUsername,
      name: (isSender ? item.toName : item.fromName) || person?.name || `@${contactUsername}`,
      avatar: person?.image || 'https://i.pravatar.cc/100?img=5',
      online: false,
      message: ''
    })
  })

  const visibleChats = Array.from(chatsByUsername.values()).filter(chat =>
    `${chat.name} ${chat.username}`.toLowerCase().includes(search.toLowerCase())
  )

  const conversationMessages = sharedMessages
    .filter(item => (
      (normalizeUsername(item.from) === normalizeUsername(username) &&
        normalizeUsername(item.to) === normalizeUsername(selected.username)) ||
      (normalizeUsername(item.from) === normalizeUsername(selected.username) &&
        normalizeUsername(item.to) === normalizeUsername(username))
    ))
    .sort((left, right) => new Date(left.createdAt) - new Date(right.createdAt))

  useEffect(() => {
    const container = chatMessagesRef.current
    if (container) container.scrollTop = container.scrollHeight
  }, [conversationMessages.length, selected.username])

  const availableReels = [...userReels, ...reelsData]

  const sendReelToFriend = (reel, friend) => {
    const content = reel.content || reel
    const isLocal = content.isLocal === true ||
      Boolean(reel.videoBlob) ||
      String(content.id || '').startsWith('user-reel-')

    saveSharedMessage({
      id: createMessageId(friend.username),
      to: friend.username,
      toName: friend.name,
      from: username,
      fromName: displayName,
      type: 'reel',
      content: {
        id: content.id,
        username: content.username,
        caption: content.caption,
        likes: content.likes || 0,
        comments: content.comments || 0,
        video: isLocal ? undefined : content.video,
        isLocal
      },
      createdAt: new Date().toISOString()
    })
  }

  const openForwardReel = item => {
    setForwardingReel(item)
    setForwardRecipients([])
  }

  const toggleForwardRecipient = (friendUsername, checked) => {
    setForwardRecipients(previous => checked
      ? [...previous, friendUsername]
      : previous.filter(item => item !== friendUsername)
    )
  }

  const forwardReel = () => {
    if (!forwardingReel || !forwardRecipients.length) return

    forwardRecipients.forEach(friendUsername => {
      const friend = initialChats.find(chat => chat.username === friendUsername)
      if (friend) sendReelToFriend(forwardingReel, friend)
    })
    setForwardingReel(null)
    setForwardRecipients([])
  }

  const sendReelToCurrentChat = reel => {
    sendReelToFriend(reel, selected)
    setReelPickerOpen(false)
  }

  const toggleLike = reelId => {
    const updated = toggleReelId(likedReels, reelId)
    setLikedReels(updated)
    saveLikedReels(updated)
  }

  const toggleSave = reelId => {
    const updated = toggleReelId(savedReels, reelId)
    setSavedReels(updated)
    saveSavedReels(updated, username)
  }

  const toggleReaction = (messageId, emoji) => {
    const current = messageReactions[messageId] || []
    const reactions = current.includes(emoji)
      ? current.filter(item => item !== emoji)
      : [...current, emoji]
    const updated = { ...messageReactions, [messageId]: reactions }
    setMessageReactions(updated)
    saveReelMessageReactions(updated)
  }

  const submitReelComment = event => {
    event.preventDefault()
    if (!commentingReel || !commentDraft.trim()) return

    const reelId = commentingReel.content.id
    const updated = {
      ...reelComments,
      [reelId]: [
        ...(reelComments[reelId] || []),
        {
          id: createMessageId(username),
          username,
          displayName,
          text: commentDraft.trim(),
          createdAt: new Date().toISOString()
        }
      ]
    }
    setReelComments(updated)
    saveReelComments(updated)
    setCommentDraft('')
  }

  const sendMessage = event => {
    event.preventDefault()
    if (!message.trim()) return

    saveSharedMessage({
      id: createMessageId(selected.username),
      from: username,
      fromName: displayName,
      to: selected.username,
      toName: selected.name,
      type: 'text',
      text: message.trim(),
      createdAt: new Date().toISOString()
    })
    setMessage('')
  }

  const removeSentMessage = item => {
    deleteSharedMessage(item.id, username)
  }

  return (
    <main className="messages-page">
      <header className="messages-header">
        <Link to="/home" className="messages-brand">✦ Campus <strong>Spotlit</strong></Link>
        <Link to="/profile" className="messages-profile">◉</Link>
      </header>

      <div className="messages-layout">
        <section className="messages-panel">
          <div className="chat-list">
            <div className="chat-list-heading">
              <h1>Messages</h1><span>✎</span>
            </div>

            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search conversations..."
            />

            <div className="chat-list-items">
              {visibleChats.map(chat => {
                const latestMessage = sharedMessages
                  .filter(item => (
                    (normalizeUsername(item.from) === normalizeUsername(username) &&
                      normalizeUsername(item.to) === normalizeUsername(chat.username)) ||
                    (normalizeUsername(item.from) === normalizeUsername(chat.username) &&
                      normalizeUsername(item.to) === normalizeUsername(username))
                  ))
                  .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))[0]
                const preview = latestMessage
                  ? latestMessage.type === 'text' ? latestMessage.text : `Shared a ${latestMessage.type}`
                  : chat.message

                return (
                  <button
                    key={chat.id}
                    className={`chat-person ${selected.username === chat.username ? 'active' : ''}`}
                    onClick={() => setSelected(chat)}
                  >
                    <div className="chat-avatar-wrap">
                      <img src={chat.avatar} alt={chat.name} />
                      {chat.online && <i />}
                    </div>
                    <div className="chat-person-info">
                      <strong>{chat.name}</strong>
                      <p>{preview}</p>
                    </div>
                    <small>{chat.online ? 'Online' : ''}</small>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="chat-window">
            <div className="chat-window-header">
              <img src={selected.avatar} alt={selected.name} />
              <div>
                <strong>{selected.name}</strong>
                <small>{selected.online ? '● Active now' : 'Campus Spotlit member'}</small>
              </div>
            </div>

            <div className="chat-messages" ref={chatMessagesRef}>
              <div className="chat-date">TODAY</div>

              {conversationMessages.map(item => {
                if (item.type === 'text') {
                  const sentByCurrentUser =
                    normalizeUsername(item.from) === normalizeUsername(username)
                  return (
                    <div className={`chat-message-row ${sentByCurrentUser ? 'mine' : ''}`} key={item.id}>
                      <div className={`chat-bubble ${sentByCurrentUser ? 'mine' : ''}`}>
                        {item.text}
                      </div>
                      {sentByCurrentUser && (
                        <button
                          type="button"
                          className="chat-message-delete"
                          aria-label="Delete sent message"
                          title="Delete message"
                          onClick={() => removeSentMessage(item)}
                        >
                          ×
                        </button>
                      )}
                    </div>
                  )
                }

                const isLocalReel = item.type === 'reel' && isLocalSharedReel(item)
                const userReel = isLocalReel
                  ? userReels.find(reel => reel.id === item.content.id)
                  : null
                const videoSource = isLocalReel
                  ? userReel?.video
                  : item.content.video
                const reelId = item.content.id
                const commentsForReel = reelComments[reelId] || []
                const isLiked = hasReelId(likedReels, reelId)
                const isSaved = hasReelId(savedReels, reelId)
                const selectedReactions = messageReactions[item.id] || []
                const sentByCurrentUser =
                  normalizeUsername(item.from) === normalizeUsername(username)

                return (
                  <article
                    className={`spotlit-shared-message ${sentByCurrentUser ? 'mine' : ''}`}
                    key={item.id}
                  >
                    <div className="spotlit-shared-label">
                      {item.fromName} shared a {item.type}
                    </div>

                    {item.type === 'post' && item.content.image && (
                      <img src={item.content.image} alt="Shared post" />
                    )}

                    {item.type === 'reel' && (
                      <div className="spotlit-shared-reel">
                        {videoSource ? (
                          <video src={videoSource} controls playsInline preload="metadata" />
                        ) : (
                          <div className="spotlit-reel-unavailable" role="status">
                            {isLocalReel && !userReelsLoaded
                              ? 'Loading reel...'
                              : (isLocalReel && userReelsError) || 'This reel is no longer available.'}
                          </div>
                        )}
                        <div className="shared-reel-actions">
                          <button
                            type="button"
                            aria-label={isLiked ? 'Unlike reel' : 'Like reel'}
                            aria-pressed={isLiked}
                            onClick={() => toggleLike(reelId)}
                          >
                            <svg
                              className={`shared-reel-icon ${isLiked ? 'liked' : ''}`}
                              viewBox="0 0 24 24"
                              aria-hidden="true"
                            >
                              <path
                                d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"
                                fill={isLiked ? 'currentColor' : 'none'}
                              />
                            </svg>
                            <small>{(Number(item.content.likes) || 0) + (isLiked ? 1 : 0)}</small>
                          </button>
                          <button
                            type="button"
                            aria-label="Open reel comments"
                            onClick={() => {
                              setCommentingReel(item)
                              setCommentDraft('')
                            }}
                          >
                            <svg className="shared-reel-icon" viewBox="0 0 24 24" aria-hidden="true">
                              <path d="M20.5 11.5a8 8 0 0 1-8 8H6l-3 2v-6a8 8 0 1 1 17.5-4Z" />
                            </svg>
                            <small>{(Number(item.content.comments) || 0) + commentsForReel.length}</small>
                          </button>
                          <button
                            type="button"
                            aria-label="Forward reel to friends"
                            onClick={() => openForwardReel(item)}
                          >
                            <svg className="shared-reel-icon" viewBox="0 0 24 24" aria-hidden="true">
                              <path d="m22 2-7 20-4-9-9-4 20-7Z" />
                              <path d="M22 2 11 13" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            aria-label={isSaved ? 'Remove saved reel' : 'Save reel'}
                            aria-pressed={isSaved}
                            onClick={() => toggleSave(reelId)}
                          >
                            <svg className="shared-reel-icon" viewBox="0 0 24 24" aria-hidden="true">
                              <path
                                d="M6 3.5h12v17l-6-4-6 4v-17Z"
                                fill={isSaved ? 'currentColor' : 'none'}
                              />
                            </svg>
                          </button>
                        </div>
                        <div className="shared-reel-reactions" aria-label="Reel emoji reactions">
                          {reactionEmojis.map(emoji => (
                            <button
                              key={emoji}
                              type="button"
                              className={selectedReactions.includes(emoji) ? 'selected' : ''}
                              aria-label={`React with ${emoji}`}
                              aria-pressed={selectedReactions.includes(emoji)}
                              onClick={() => toggleReaction(item.id, emoji)}
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="spotlit-shared-content">
                      <strong>@{item.content.username}</strong>
                      <p>{item.content.caption}</p>
                      <small>Shared on Campus Spotlit</small>
                    </div>

                    {item.type === 'post' && (
                      <Link
                        className="spotlit-open-shared"
                        to={`/home?post=${encodeURIComponent(item.content.id)}`}
                      >
                        View post →
                      </Link>
                    )}
                    {sentByCurrentUser && (
                      <button
                        type="button"
                        className="chat-shared-delete"
                        onClick={() => removeSentMessage(item)}
                      >
                        Delete message
                      </button>
                    )}
                  </article>
                )
              })}
            </div>

            <form className="chat-compose" onSubmit={sendMessage}>
              <button
                type="button"
                className="chat-share-reel"
                aria-label="Send a reel in this chat"
                onClick={() => setReelPickerOpen(true)}
              >▣</button>
              <input
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Write a message..."
              />
              <button type="submit" disabled={!message.trim()}>➤</button>
            </form>
          </div>
        </section>
      </div>

      {commentingReel && (
        <div className="message-modal-backdrop" onClick={() => setCommentingReel(null)}>
          <section
            className="message-modal shared-reel-comments"
            role="dialog"
            aria-modal="true"
            aria-labelledby="shared-reel-comments-title"
            onClick={event => event.stopPropagation()}
          >
            <div className="message-modal-heading">
              <h2 id="shared-reel-comments-title">Reel comments</h2>
              <button type="button" aria-label="Close comments" onClick={() => setCommentingReel(null)}>×</button>
            </div>
            <div className="shared-reel-comment-list">
              {(reelComments[commentingReel.content.id] || []).length ? (
                reelComments[commentingReel.content.id].map(comment => (
                  <article key={comment.id}>
                    <strong>@{comment.username}</strong>
                    <p>{comment.text}</p>
                  </article>
                ))
              ) : (
                <p className="shared-reel-empty">No comments yet. Start the conversation.</p>
              )}
            </div>
            <form className="shared-reel-comment-form" onSubmit={submitReelComment}>
              <input
                value={commentDraft}
                onChange={event => setCommentDraft(event.target.value)}
                maxLength={300}
                placeholder="Write a comment..."
                aria-label="Write a reel comment"
              />
              <button type="submit" disabled={!commentDraft.trim()}>Post</button>
            </form>
          </section>
        </div>
      )}

      {forwardingReel && (
        <div className="message-modal-backdrop" onClick={() => setForwardingReel(null)}>
          <section
            className="message-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="forward-reel-title"
            onClick={event => event.stopPropagation()}
          >
            <div className="message-modal-heading">
              <h2 id="forward-reel-title">Send reel to friends</h2>
              <button type="button" aria-label="Close" onClick={() => setForwardingReel(null)}>×</button>
            </div>
            <p className="message-modal-note">Choose one or more conversations.</p>
            <div className="forward-reel-friends">
              {initialChats
                .filter(friend => friend.username !== selected.username)
                .map(friend => (
                  <label key={friend.username}>
                    <img src={friend.avatar} alt="" />
                    <span>{friend.name}</span>
                    <input
                      type="checkbox"
                      checked={forwardRecipients.includes(friend.username)}
                      onChange={event => toggleForwardRecipient(friend.username, event.target.checked)}
                    />
                  </label>
                ))}
            </div>
            <button
              type="button"
              className="message-modal-primary"
              disabled={!forwardRecipients.length}
              onClick={forwardReel}
            >
              Send to {forwardRecipients.length} friend(s)
            </button>
          </section>
        </div>
      )}

      {reelPickerOpen && (
        <div className="message-modal-backdrop" onClick={() => setReelPickerOpen(false)}>
          <section
            className="message-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="send-reel-title"
            onClick={event => event.stopPropagation()}
          >
            <div className="message-modal-heading">
              <h2 id="send-reel-title">Send a reel to {selected.name}</h2>
              <button type="button" aria-label="Close" onClick={() => setReelPickerOpen(false)}>×</button>
            </div>
            {!userReelsLoaded && <p className="message-modal-note">Loading your saved reels...</p>}
            {userReelsError && <p className="message-modal-error" role="alert">{userReelsError}</p>}
            <div className="chat-reel-picker-list">
              {availableReels.map(reel => (
                <button
                  type="button"
                  key={`${reel.id}-${reel.username}`}
                  onClick={() => sendReelToCurrentChat(reel)}
                >
                  <span className="chat-reel-picker-icon">▷</span>
                  <span className="chat-reel-picker-copy">
                    <strong>@{reel.username}</strong>
                    <small>{reel.caption || 'Campus reel'}</small>
                  </span>
                  <span className="chat-reel-picker-send">Send</span>
                </button>
              ))}
              {userReelsLoaded && !availableReels.length && (
                <p className="shared-reel-empty">No reels are available to send.</p>
              )}
            </div>
          </section>
        </div>
      )}

      <nav className="messages-mobile-nav">
        <Link to="/home">⌂<small>Home</small></Link>
        <Link to="/reels">▷<small>Reels</small></Link>
        <Link to="/messages" className="active">✉<small>Messages</small></Link>
        <Link to="/notifications">♡<small>Alerts</small></Link>
        <Link to="/profile">◉<small>Profile</small></Link>
      </nav>
    </main>
  )
}

export default Messages
