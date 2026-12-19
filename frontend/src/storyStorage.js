const DATABASE_NAME = 'campusSpotlitStories'
const DATABASE_VERSION = 1
const STORIES_STORE = 'userStories'

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION)

    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORIES_STORE)) {
        request.result.createObjectStore(STORIES_STORE, { keyPath: 'id' })
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error || new Error('Could not open story storage.'))
  })
}

export function createUserStoryRecord({ imageBlob, username, caption }) {
  return {
    id: `user-story-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    imageBlob,
    username,
    caption: caption.trim(),
    createdAt: Date.now()
  }
}

export async function getUserStories() {
  const database = await openDatabase()
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORIES_STORE, 'readonly')
      const request = transaction.objectStore(STORIES_STORE).getAll()
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error || new Error('Could not load saved stories.'))
      transaction.onerror = () => reject(transaction.error || new Error('Could not load saved stories.'))
    })
  } finally {
    database.close()
  }
}

export async function saveUserStory(story) {
  const database = await openDatabase()
  try {
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORIES_STORE, 'readwrite')
      transaction.objectStore(STORIES_STORE).put(story)
      transaction.oncomplete = resolve
      transaction.onerror = () => reject(transaction.error || new Error('Could not save your story.'))
      transaction.onabort = () => reject(transaction.error || new Error('Could not save your story.'))
    })
  } finally {
    database.close()
  }
}

export async function deleteUserStory(id) {
  const database = await openDatabase()
  try {
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORIES_STORE, 'readwrite')
      transaction.objectStore(STORIES_STORE).delete(id)
      transaction.oncomplete = resolve
      transaction.onerror = () => reject(transaction.error || new Error('Could not delete your story.'))
      transaction.onabort = () => reject(transaction.error || new Error('Could not delete your story.'))
    })
  } finally {
    database.close()
  }
}
