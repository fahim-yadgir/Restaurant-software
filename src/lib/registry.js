export const DAY_MS = 24 * 60 * 60 * 1000

// planType: 'period' (days, needs renewal) or 'lifetime' (permanent, never expires).
// Records created before plan types existed have no planType and count as 'period'.
export const isLifetime = (item) => item?.planType === 'lifetime'

export const planLabel = (item) =>
  isLifetime(item) ? 'Lifetime' : `${item?.durationDays} ${Number(item?.durationDays) === 1 ? 'day' : 'days'}`

const PASSWORD_CHARS = 'abcdefghjkmnpqrstuvwxyz23456789'

function randomChars(length, chars) {
  const values = new Uint32Array(length)

  crypto.getRandomValues(values)

  return Array.from(
    values,
    (value) => chars[value % chars.length]
  ).join('')
}

export const generatePassword = () =>
  randomChars(8, PASSWORD_CHARS)

export const normalizeMobile = (value) =>
  String(value || '').replace(/\D/g, '').slice(-10)

export const normalizeEmail = (value) =>
  String(value || '').trim().toLowerCase()

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// Plan days typed by the admin: a whole number from 1 to 3650.
export const isValidPlanDays = (value) => {
  const days = Number(value)

  return Number.isInteger(days) && days >= 1 && days <= 3650
}

// Email is optional. registry = the restaurants already registered (from the server).
export function validateRegistration(form, registry) {
  if (!form.name.trim()) return 'Enter the restaurant name.'

  if (!form.ownerName.trim()) return 'Enter the owner name.'

  if (!/^[6-9]\d{9}$/.test(normalizeMobile(form.mobile))) {
    return 'Enter a valid 10-digit mobile number.'
  }

  const email = normalizeEmail(form.email)

  if (email && !EMAIL_PATTERN.test(email)) {
    return 'Enter a valid email address, or leave it empty.'
  }

  if (form.days !== 'lifetime' && !isValidPlanDays(form.days)) {
    return 'Enter plan days between 1 and 3650, or choose Lifetime.'
  }

  if (
    form.amount !== undefined &&
    form.amount !== '' &&
    !(Number(form.amount) >= 0)
  ) {
    return 'Enter a valid amount received.'
  }

  if ((form.password || '').length < 8) {
    return 'Temporary password must be at least 8 characters.'
  }

  const mobile = normalizeMobile(form.mobile)

  if (email && registry.some((r) => normalizeEmail(r.email) === email)) {
    return 'A restaurant with this email is already registered.'
  }

  if (registry.some((r) => normalizeMobile(r.mobile) === mobile)) {
    return 'A restaurant with this mobile number is already registered.'
  }

  return ''
}

export function getRestaurantStatus(record, now = Date.now()) {
  if (!record.activatedAt) return 'pending'

  if (isLifetime(record)) return 'active'

  if (!record.expiresAt || record.expiresAt <= now) {
    return 'expired'
  }

  if (record.expiresAt - now <= 7 * DAY_MS) {
    return 'expiring'
  }

  return 'active'
}

export const formatDate = (timestamp) =>
  timestamp
    ? new Date(timestamp).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '—'

export function formatRemaining(expiresAt, now = Date.now()) {
  if (!expiresAt) return 'Not logged in yet'

  const ms = expiresAt - now

  if (ms <= 0) return 'Expired'

  const days = Math.floor(ms / DAY_MS)
  const hours = Math.floor((ms % DAY_MS) / 3600000)

  return `${days}d ${hours}h left`
}

// Short, readable form of a device id for tables (full id stays in the details modal).
export const shortDeviceId = (id) =>
  id ? `${id.slice(0, 11)}…${id.slice(-4)}` : '—'

// Remaining time as text for admin screens.
export function remainingText(record, now = Date.now()) {
  if (!record.activatedAt) return 'Starts on first login'

  if (isLifetime(record)) return 'Never expires'

  return formatRemaining(record.expiresAt, now)
}