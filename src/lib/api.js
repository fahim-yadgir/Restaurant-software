// Calls the owner endpoints of the server (server/). These are the only things the PC app
// needs the internet for:
//
//   ownerLogin({ identifier, password, deviceId })                         POST /api/auth/owner/login
//   refreshLicense({ token, deviceId })                                    POST /api/license/refresh
//   ownerChangePassword({ token, deviceId, currentPassword, newPassword }) POST /api/owner/change-password
//
// Every call returns { license, token }: token is the signed license the PC keeps, license is
// its readable content. The signature is checked here, so a wrong or forged answer is never used.
//
// Rule enforced by the server: 1 account = 1 device. The first sign-in links the device and
// starts the plan; any other device is refused until the admin resets the device.
//
// VITE_API_BASE: leave empty when the app is served by the same server (web).
// The Windows (Electron) app sets it to the server's address, e.g. https://billLezzet .example.workers.dev

import { verifyLicenseToken } from '@/lib/license'

export class ApiError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code
  }
}

const API_BASE = String(import.meta.env.VITE_API_BASE || '').replace(/\/$/, '')

async function post(path, body) {
  let response

  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    throw new ApiError('NETWORK', 'Cannot reach the server. Check your internet connection and try again.')
  }

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new ApiError(
      data?.error?.code || 'SERVER_ERROR',
      data?.error?.message || 'Something went wrong. Please try again.'
    )
  }

  return data
}

async function checked(data) {
  const license = await verifyLicenseToken(data?.token)

  if (!license) {
    throw new ApiError(
      'INVALID_LICENSE',
      'The license from the server could not be verified. The app and the server may be using different license keys.'
    )
  }

  return { license, token: data.token }
}

export const ownerLogin = async ({ identifier, password, deviceId }) =>
  checked(await post('/api/auth/owner/login', { identifier, password, deviceId }))

export const refreshLicense = async ({ token, deviceId }) =>
  checked(await post('/api/license/refresh', { token, deviceId }))

export const ownerChangePassword = async ({ token, deviceId, currentPassword, newPassword }) =>
  checked(await post('/api/owner/change-password', { token, deviceId, currentPassword, newPassword }))