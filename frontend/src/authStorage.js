function readObject(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '{}')
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  } catch {
    return {}
  }
}

export function getRegisteredEmails() {
  return [
    readObject('campusSpotlitSignup').email,
    readObject('campusSpotlitProfile').email
  ]
    .filter(email => typeof email === 'string' && email.trim())
    .map(email => email.trim().toLowerCase())
}

export function hasRegisteredAccount() {
  return getRegisteredEmails().length > 0
}
