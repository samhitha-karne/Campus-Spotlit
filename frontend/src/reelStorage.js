const DATABASE_NAME = 'campusSpotlitMedia'
const DATABASE_VERSION = 1
const REELS_STORE = 'userReels'

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION)

    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(REELS_STORE)) {
        database.createObjectStore(REELS_STORE, { keyPath: 'id' })
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error || new Error('Could not open reel storage.'))
  })
}

export function createUserReelRecord({
  videoBlob,
  username,
  college,
  caption,
  visibility = 'college'
}) {
  return {
    id: `user-reel-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    category: 'Your College',
    visibility,
    videoBlob,
    username,
    college,
    caption: caption.trim(),
    likes: 0,
    comments: 0,
    song: `Original Audio · ${username}`,
    createdAt: Date.now()
  }
}

export async function getUserReels() {
  const database = await openDatabase()
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(REELS_STORE, 'readonly')
      const request = transaction.objectStore(REELS_STORE).getAll()
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error || new Error('Could not load saved reels.'))
      transaction.onerror = () => reject(transaction.error || new Error('Could not load saved reels.'))
    })
  } finally {
    database.close()
  }
}

export async function saveUserReel(reel) {
  const database = await openDatabase()
  try {
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(REELS_STORE, 'readwrite')
      transaction.objectStore(REELS_STORE).put(reel)
      transaction.oncomplete = resolve
      transaction.onerror = () => reject(transaction.error || new Error('Could not save your reel.'))
      transaction.onabort = () => reject(transaction.error || new Error('Could not save your reel.'))
    })
  } finally {
    database.close()
  }
}

export async function deleteUserReel(id) {
  const database = await openDatabase()
  try {
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(REELS_STORE, 'readwrite')
      transaction.objectStore(REELS_STORE).delete(id)
      transaction.oncomplete = resolve
      transaction.onerror = () => reject(transaction.error || new Error('Could not delete your reel.'))
      transaction.onabort = () => reject(transaction.error || new Error('Could not delete your reel.'))
    })
  } finally {
    database.close()
  }
}
