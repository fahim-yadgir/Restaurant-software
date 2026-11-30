// Backup files (.rdbak): the restaurant's business data in one compressed file.
// It holds bills, menu, staff, expenses, pigmy and the restaurant profile - and nothing that identifies
// the computer or the subscription (no device id, license, password or login), so a backup can never be
// used to run the software on a second computer.
const zlib = require('node:zlib')
const crypto = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')

const FORMAT = 'billLezzet -backup'
const VERSION = 1

// The only keys that go into a backup.
const DATA_KEYS = [
  'rd_profile',
  'rd_foods',
  'rd_expenses',
  'rd_staff',
  'rd_bills',
  'rd_pigmy',
  'rd_pigmy_entries',
  'rd_receipt_paper',
]

const sha = (text) => crypto.createHash('sha256').update(text).digest('hex')

function makeBackup(allData, meta) {
  const data = {}

  for (const key of DATA_KEYS) if (allData[key] !== undefined) data[key] = allData[key]

  const payload = JSON.stringify(data)

  const file = {
    format: FORMAT,
    version: VERSION,
    createdAt: Date.now(),
    restaurantId: meta.restaurantId,
    restaurantName: meta.restaurantName,
    checksum: sha(payload),
    payload,
  }

  return zlib.gzipSync(JSON.stringify(file))
}

// Throws an Error with a message the owner can read.
function readBackup(buffer) {
  let file

  try {
    file = JSON.parse(zlib.gunzipSync(buffer).toString('utf8'))
  } catch {
    throw new Error('This is not a billLezzet  backup file.')
  }

  if (file?.format !== FORMAT || typeof file.payload !== 'string') {
    throw new Error('This is not a billLezzet  backup file.')
  }

  if (file.version > VERSION) {
    throw new Error('This backup was made by a newer version of billLezzet . Update the software first.')
  }

  if (sha(file.payload) !== file.checksum) {
    throw new Error('This backup file is damaged and cannot be restored.')
  }

  return { ...file, data: JSON.parse(file.payload) }
}

// Replaces the business data with the backup's. Keys missing from the backup are cleared.
function applyBackup(store, data) {
  for (const key of DATA_KEYS) {
    if (data[key] !== undefined) store.save(key, data[key])
    else store.remove(key)
  }
}

// restaurant id inside the saved license token (used only to name / check backups; not a security check).
function restaurantOf(allData) {
  try {
    const token = JSON.parse(allData.rd_license_token || '""')
    const body = String(token).split('.')[0]

    return JSON.parse(Buffer.from(body, 'base64url').toString('utf8'))
  } catch {
    return null
  }
}

const dayText = (time = Date.now()) => new Date(time).toISOString().slice(0, 10)

// One automatic copy a day in <dir>, the newest `keep` are kept.
function autoBackup(store, dir, keep = 7) {
  const all = store.loadAll()
  const who = restaurantOf(all)

  if (!who?.restaurantId) return null

  const file = path.join(dir, `auto-${dayText()}.rdbak`)

  if (fs.existsSync(file)) return null

  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(file, makeBackup(all, { restaurantId: who.restaurantId, restaurantName: who.restaurantName }))

  const old = fs.readdirSync(dir).filter((name) => /^auto-\d{4}-\d{2}-\d{2}\.rdbak$/.test(name)).sort()

  for (const name of old.slice(0, Math.max(0, old.length - keep))) fs.unlinkSync(path.join(dir, name))

  return file
}

const countOf = (data, key) => {
  try {
    return JSON.parse(data[key] || '[]').length
  } catch {
    return 0
  }
}

module.exports = { DATA_KEYS, makeBackup, readBackup, applyBackup, autoBackup, restaurantOf, countOf, dayText }