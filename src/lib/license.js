import { DAY_MS } from '@/lib/registry'
import { LICENSE_PUBLIC_KEY } from '@/lib/licenseKey'
import { getText, setText } from '@/lib/localStore'

const LAST_SEEN_KEY = 'rd_last_seen'

// ---------------------------------------------------------------
// Trusted clock. The plan's end is checked against this, not against the PC clock, so putting the
// PC date back does not give free days:
//  - the latest time ever seen is saved on this computer and never goes backwards;
//  - while the app runs, time keeps moving with the computer's own stopwatch (performance.now),
//    which changing the date does not affect;
//  - every online sign-in / refresh brings the server's time, which is trusted over everything else;
//  - if the PC date is far behind this trusted time, the app locks until the date is fixed (see ClockProblemPage).
// ---------------------------------------------------------------
export const CLOCK_TOLERANCE_MS = 10 * 60 * 1000
const SAVE_EVERY_MS = 30 * 1000

let lastSeen = null
let lastPerf = 0
let lastSaved = 0

function loadClock() {
  if (lastSeen !== null) return

  lastSeen = Number(getText(LAST_SEEN_KEY)) || 0
  lastSaved = lastSeen
  lastPerf = performance.now()
}

export function trustedNow() {
  loadClock()

  const perf = performance.now()
  const moved = lastSeen + Math.max(0, perf - lastPerf)
  const value = Math.max(Date.now(), moved)

  lastSeen = value
  lastPerf = perf

  if (value - lastSaved >= SAVE_EVERY_MS) {
    setText(LAST_SEEN_KEY, String(value))
    lastSaved = value
  }

  return value
}

// How far (ms) the PC clock is behind the trusted time. 0 when it is fine.
export function getClockSkew() {
  loadClock()

  return Math.max(0, lastSeen - Date.now())
}

// The server's time (license.issuedAt) is the truth at that moment.
export function syncServerTime(serverNow) {
  if (!Number.isFinite(serverNow)) return

  loadClock()

  lastSeen = serverNow
  lastPerf = performance.now()
  lastSaved = serverNow
  setText(LAST_SEEN_KEY, String(serverNow))
}

// ---------------------------------------------------------------
// Signed license: token = <payload base64url JSON>.<ECDSA signature>
// The server signs it; this app only has the PUBLIC key, so it can check a license
// but can never create or change one (editing the expiry date breaks the signature).
// ---------------------------------------------------------------
const b64uToBytes = (text) => {
  const base64 = String(text).replace(/-/g, '+').replace(/_/g, '/')
  const binary = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4))

  return Uint8Array.from(binary, (char) => char.charCodeAt(0))
}

let publicKeyPromise = null

const getPublicKey = () => {
  if (!LICENSE_PUBLIC_KEY) return Promise.reject(new Error('License public key is not set. Run "npm run keys".'))

  publicKeyPromise ??= crypto.subtle.importKey(
    'jwk',
    LICENSE_PUBLIC_KEY,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['verify']
  )

  return publicKeyPromise
}

// Returns the license (payload) when the signature is genuine, otherwise null.
export async function verifyLicenseToken(token) {
  try {
    const [body, signature] = String(token || '').split('.')

    if (!body || !signature) return null

    const valid = await crypto.subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' },
      await getPublicKey(),
      b64uToBytes(signature),
      new TextEncoder().encode(body)
    )

    return valid ? JSON.parse(new TextDecoder().decode(b64uToBytes(body))) : null
  } catch {
    return null
  }
}

// Offline sign-in: checks a password against the hash inside the license
// (format  pbkdf2$<iterations>$<salt>$<hash>, the same as the server).
export async function verifyOwnerPassword(password, stored) {
  try {
    const [scheme, iterations, salt, hash] = String(stored || '').split('$')

    if (scheme !== 'pbkdf2' || !iterations || !salt || !hash) return false

    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(password)), 'PBKDF2', false, ['deriveBits'])

    const bits = new Uint8Array(
      await crypto.subtle.deriveBits(
        { name: 'PBKDF2', hash: 'SHA-256', salt: b64uToBytes(salt), iterations: Number(iterations) },
        key,
        256
      )
    )

    const expected = b64uToBytes(hash)

    if (bits.length !== expected.length) return false

    let diff = 0

    for (let i = 0; i < bits.length; i += 1) diff |= bits[i] ^ expected[i]

    return diff === 0
  } catch {
    return false
  }
}

// The license a device keeps for offline use. Today it is built from the mock
// registry; later the server returns it signed and the app verifies the signature.
export function buildLicense(record) {
  return {
    restaurantId: record.id,
    restaurantName: record.name,
    ownerName: record.ownerName,
    ownerMobile: record.mobile,
    ownerEmail: record.email,
    salt: record.salt,
    passwordHash: record.passwordHash,
    deviceId: record.deviceId,
    activatedAt: record.activatedAt,
    expiresAt: record.expiresAt,
    planType: record.planType || 'period',
    durationDays: record.durationDays,
  }
}

// A license only counts on the device it was issued for.
export const isLicenseForDevice = (license, deviceId) =>
  !!license?.restaurantId && !!deviceId && license.deviceId === deviceId

export function getLicenseStatus(license, now = Date.now()) {
  // Lifetime plans never expire. days = Infinity keeps "days < 7" warnings off.
  if (license?.planType === 'lifetime') {
    return {
      expired: false,
      lifetime: true,
      days: Infinity,
      hours: 0,
      minutes: 0,
      seconds: 0,
      expiresAt: null,
    }
  }

  if (!license?.expiresAt) {
    return {
      expired: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      expiresAt: null,
    }
  }

  const remaining = Math.max(0, license.expiresAt - now)
  const totalSeconds = Math.floor(remaining / 1000)

  return {
    expired: remaining <= 0,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    expiresAt: license.expiresAt,
  }
}

export { DAY_MS }