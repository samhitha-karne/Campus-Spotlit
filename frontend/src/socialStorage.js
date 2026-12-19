const FOLLOWING_KEY = 'campusSpotlitFollowing'
const FOLLOW_REQUESTS_KEY = 'campusSpotlitFollowRequests'
const POST_COMMENTS_KEY = 'campusSpotlitPostComments'
const SHARED_MESSAGES_KEY = 'campusSpotlitSharedMessages'
const LIKED_REELS_KEY = 'campusSpotlitLikedReels'
const SAVED_REELS_KEY = 'campusSpotlitSavedReels'
const SAVED_POSTS_KEY = 'campusSpotlitSavedPosts'
const REEL_COMMENTS_KEY = 'campusSpotlitReelComments'
const REEL_MESSAGE_REACTIONS_KEY = 'campusSpotlitReelMessageReactions'

function getUserScopedKey(key, username) {
  const account = String(username || 'your.username')
    .trim()
    .replace(/^@/, '')
    .toLowerCase()
  return `${key}:${encodeURIComponent(account)}`
}

function readArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

function readObject(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '{}')
    return value && typeof value === 'object' && !Array.isArray(value)
      ? value
      : {}
  } catch {
    return {}
  }
}

export function getFollowing() {
  return readArray(FOLLOWING_KEY)
}

export function saveFollowing(following) {
  localStorage.setItem(FOLLOWING_KEY, JSON.stringify(following))
}

export function getFollowRequests() {
  return readArray(FOLLOW_REQUESTS_KEY)
}

export function saveFollowRequests(requests) {
  localStorage.setItem(FOLLOW_REQUESTS_KEY, JSON.stringify(requests))
}

export function getPostComments() {
  return readObject(POST_COMMENTS_KEY)
}

export function savePostComments(comments) {
  localStorage.setItem(POST_COMMENTS_KEY, JSON.stringify(comments))
}

export function getLikedReels() {
  return readArray(LIKED_REELS_KEY)
}

export function saveLikedReels(reelIds) {
  localStorage.setItem(LIKED_REELS_KEY, JSON.stringify(reelIds))
}

export function getSavedReels(username) {
  return readArray(getUserScopedKey(SAVED_REELS_KEY, username))
}

export function saveSavedReels(reelIds, username) {
  localStorage.setItem(getUserScopedKey(SAVED_REELS_KEY, username), JSON.stringify(reelIds))
}

export function getSavedPosts(username) {
  return readArray(getUserScopedKey(SAVED_POSTS_KEY, username))
}

export function saveSavedPosts(postIds, username) {
  localStorage.setItem(getUserScopedKey(SAVED_POSTS_KEY, username), JSON.stringify(postIds))
}

export function clearSavedItems(username) {
  localStorage.removeItem(getUserScopedKey(SAVED_POSTS_KEY, username))
  localStorage.removeItem(getUserScopedKey(SAVED_REELS_KEY, username))
}

export function getReelComments() {
  return readObject(REEL_COMMENTS_KEY)
}

export function saveReelComments(comments) {
  localStorage.setItem(REEL_COMMENTS_KEY, JSON.stringify(comments))
}

export function getReelMessageReactions() {
  return readObject(REEL_MESSAGE_REACTIONS_KEY)
}

export function saveReelMessageReactions(reactions) {
  localStorage.setItem(REEL_MESSAGE_REACTIONS_KEY, JSON.stringify(reactions))
}

export function getSharedMessages() {
  return readArray(SHARED_MESSAGES_KEY)
}

export function saveSharedMessage(message) {
  const messages = getSharedMessages()
  messages.push(message)
  localStorage.setItem(SHARED_MESSAGES_KEY, JSON.stringify(messages))
  window.dispatchEvent(new Event('campus-spotlit-message'))
}

export function deleteSharedMessage(messageId, senderUsername) {
  const messages = getSharedMessages()
  const message = messages.find(item => item.id === messageId)
  const normalizeUsername = value => String(value || '').replace(/^@/, '').toLowerCase()
  if (!message || normalizeUsername(message.from) !== normalizeUsername(senderUsername)) return false

  localStorage.setItem(
    SHARED_MESSAGES_KEY,
    JSON.stringify(messages.filter(item => item.id !== messageId))
  )
  window.dispatchEvent(new Event('campus-spotlit-message'))
  return true
}
