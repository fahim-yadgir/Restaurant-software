// Local database of the PC app (SQLite). All restaurant data lives here, on this computer.
//
// The React app saves "keys" with a text value (JSON). A key that holds a list of objects that
// all have an `id` (bills, expenses, staff ...) is stored as one ROW per item, so saving a new bill
// writes only that bill, not the whole list. Everything else is stored in the kv table.

const Database = require('better-sqlite3')

const ROWS_MARK = '__rows__' // kv value that says "this key's data is in the rows table"
const STEP = 1024

function isRowList(value) {
  if (!Array.isArray(value)) return false

  const ids = new Set()

  for (const item of value) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return false
    if (item.id === undefined || item.id === null) return false

    ids.add(String(item.id))
  }

  return ids.size === value.length
}

function openStore(file) {
  const db = new Database(file)

  db.pragma('journal_mode = WAL')
  db.pragma('synchronous = FULL') // a bill that was saved must survive a power cut

  db.exec(`
    CREATE TABLE IF NOT EXISTS kv (
      key   TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS rows (
      collection TEXT NOT NULL,
      id         TEXT NOT NULL,
      seq        REAL NOT NULL,
      data       TEXT NOT NULL,
      PRIMARY KEY (collection, id)
    ) WITHOUT ROWID;
    CREATE INDEX IF NOT EXISTS rows_order ON rows (collection, seq);
  `)

  const getKv = db.prepare('SELECT key, value FROM kv')
  const putKv = db.prepare('INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
  const delKv = db.prepare('DELETE FROM kv WHERE key = ?')
  const getRows = db.prepare('SELECT id, seq, data FROM rows WHERE collection = ? ORDER BY seq')
  const putRow = db.prepare('INSERT INTO rows (collection, id, seq, data) VALUES (?, ?, ?, ?) ON CONFLICT(collection, id) DO UPDATE SET seq = excluded.seq, data = excluded.data')
  const delRow = db.prepare('DELETE FROM rows WHERE collection = ? AND id = ?')
  const delCollection = db.prepare('DELETE FROM rows WHERE collection = ?')

  // What is saved right now: collection -> Map(id -> { seq, data }), so a save only writes what changed.
  const saved = new Map()

  function loadAll() {
    const result = {}

    for (const { key, value } of getKv.all()) {
      if (value !== ROWS_MARK) {
        result[key] = value
        continue
      }

      const map = new Map()
      const parts = []

      for (const row of getRows.all(key)) {
        map.set(row.id, { seq: row.seq, data: row.data })
        parts.push(row.data)
      }

      saved.set(key, map)
      result[key] = `[${parts.join(',')}]`
    }

    return result
  }

  const saveRows = db.transaction((key, list) => {
    const old = saved.get(key) || new Map()
    const next = new Map()

    // Keep every item's position number. New items get a number between their neighbours,
    // so adding a bill at the top or the end never rewrites the others.
    // If the old items were reordered, renumber the whole list once.
    let inOrder = true
    let lastSeq = -Infinity

    for (const item of list) {
      const prev = old.get(String(item.id))

      if (prev) {
        if (prev.seq <= lastSeq) inOrder = false

        lastSeq = prev.seq
      }
    }

    const seqs = new Array(list.length).fill(null)

    list.forEach((item, i) => {
      const prev = old.get(String(item.id))

      if (prev && inOrder) seqs[i] = prev.seq
    })

    if (inOrder) {
      for (let i = 0; i < list.length; i += 1) {
        if (seqs[i] !== null) continue

        let a = i - 1
        while (a >= 0 && seqs[a] === null) a -= 1

        let b = i + 1
        while (b < list.length && seqs[b] === null) b += 1

        const before = a >= 0 ? seqs[a] : null
        const after = b < list.length ? seqs[b] : null

        let value

        if (before === null && after === null) value = i * STEP
        else if (before === null) value = after - STEP
        else if (after === null) value = before + STEP
        else value = (before + after) / 2

        // Out of room between two neighbours: renumber everything.
        if ((before !== null && value <= before) || (after !== null && value >= after)) {
          inOrder = false
          break
        }

        seqs[i] = value
      }
    }

    if (!inOrder) list.forEach((_, i) => { seqs[i] = i * STEP })

    putKv.run(key, ROWS_MARK)

    list.forEach((item, i) => {
      const id = String(item.id)
      const data = JSON.stringify(item)
      const prev = old.get(id)

      if (!prev || prev.data !== data || prev.seq !== seqs[i]) putRow.run(key, id, seqs[i], data)

      next.set(id, { seq: seqs[i], data })
    })

    for (const id of old.keys()) if (!next.has(id)) delRow.run(key, id)

    saved.set(key, next)
  })

  function save(key, text) {
    let value

    try {
      value = JSON.parse(text)
    } catch {
      value = undefined
    }

    if (isRowList(value)) {
      saveRows(key, value)
      return
    }

    db.transaction(() => {
      if (saved.has(key)) {
        delCollection.run(key)
        saved.delete(key)
      }

      putKv.run(key, String(text))
    })()
  }

  function remove(key) {
    db.transaction(() => {
      delCollection.run(key)
      delKv.run(key)
      saved.delete(key)
    })()
  }

  return { loadAll, save, remove, close: () => db.close(), raw: db }
}

module.exports = { openStore }