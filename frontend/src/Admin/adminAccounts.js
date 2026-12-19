const ADMIN_ACCOUNTS_KEY = 'campusSpotlitAdminAccounts'
const LEGACY_SUPER_ADMIN_KEY = 'campusSpotlitAdminAccount'

export function getSuperAdminAccount() {
  const email = (import.meta.env.VITE_SUPER_ADMIN_EMAIL || '').trim().toLowerCase()
  const password = import.meta.env.VITE_SUPER_ADMIN_PASSWORD || ''

  if (email || password) {
    if (!email || !password) {
      throw new Error('Configure both Super Admin email and password.')
    }

    return { name: 'Super Admin', email, password, role: 'Super Admin' }
  }

  const stored = localStorage.getItem(LEGACY_SUPER_ADMIN_KEY)
  if (!stored) return null

  let account
  try {
    account = JSON.parse(stored)
  } catch {
    throw new Error('The saved Super Admin account could not be read.')
  }

  if (
    !account ||
    typeof account.email !== 'string' ||
    typeof account.password !== 'string'
  ) {
    throw new Error('The saved Super Admin account is incomplete.')
  }

  return { ...account, role: 'Super Admin' }
}

export function readAdminAccounts() {
  const stored = localStorage.getItem(ADMIN_ACCOUNTS_KEY)
  if (!stored) return []

  let accounts
  try {
    accounts = JSON.parse(stored)
  } catch {
    throw new Error('The admin access list could not be read.')
  }

  if (!Array.isArray(accounts) || accounts.some(account =>
    !account ||
    typeof account.email !== 'string' ||
    typeof account.password !== 'string' ||
    account.role !== 'Admin'
  )) {
    throw new Error('The admin access list has an invalid format.')
  }

  return accounts
}

export function saveAdminAccounts(accounts) {
  localStorage.setItem(ADMIN_ACCOUNTS_KEY, JSON.stringify(accounts))
}

export function authenticateAdmin(email, password) {
  const normalizedEmail = email.trim().toLowerCase()
  const superAdmin = getSuperAdminAccount()
  const accounts = readAdminAccounts()

  if (!superAdmin && !accounts.length) {
    throw new Error(
      'No Super Admin is configured. Set VITE_SUPER_ADMIN_EMAIL and VITE_SUPER_ADMIN_PASSWORD.'
    )
  }

  const account = [
    superAdmin,
    ...accounts
  ].find(item =>
    item &&
    item.email.trim().toLowerCase() === normalizedEmail &&
    item.password === password
  )

  return account
    ? { email: account.email, name: account.name, role: account.role }
    : null
}

export function getAdminSession() {
  const stored = sessionStorage.getItem('campusSpotlitAdmin')
  if (!stored) return null
  if (stored === 'true') return { role: 'Admin', email: '' }

  try {
    const session = JSON.parse(stored)
    if (
      session &&
      typeof session.email === 'string' &&
      ['Super Admin', 'Admin'].includes(session.role)
    ) {
      return session
    }
  } catch {
    return null
  }

  return null
}
