import { getText, setText } from '@/lib/localStore'


const DEVICE_STORAGE_KEY = 'billLezzet _installation_device_id'

export function getOrCreateDeviceId() {
  // Windows app: the id comes from this computer itself (see electron/main.cjs).
  const fromComputer = typeof window !== 'undefined' ? window.rdDesktop?.deviceId : null

  if (fromComputer) return fromComputer

  let deviceId = getText(DEVICE_STORAGE_KEY)

  if (deviceId) {
    return deviceId
  }

  deviceId = `rd-${crypto.randomUUID()}`

  setText(DEVICE_STORAGE_KEY, deviceId)

  return deviceId
}