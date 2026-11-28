// Where the app keeps its data on this computer.
//   Windows app (Electron): in the SQLite database, through window.rdStore (see electron/).
//   Browser (npm run dev):  in localStorage, as before.
// Every read and write of saved data goes through this file.

const bridge = () => (typeof window !== 'undefined' ? window.rdStore : undefined)

export const isDesktopApp = () => !!bridge()

// Saved text of a key, or null.
export function getText(key) {
  try {
    const store = bridge()

    return store ? store.get(key) : localStorage.getItem(key)
  } catch {
    return null
  }
}

export function setText(key, text) {
  try {
    const store = bridge()

    if (store) store.set(key, text)
    else localStorage.setItem(key, text)
  } catch (error) {
    console.error('Could not save local data', error)
  }
}

export function removeLocal(key) {
  try {
    const store = bridge()

    if (store) store.remove(key)
    else localStorage.removeItem(key)
  } catch (error) {
    console.error('Could not remove local data', error)
  }
}

export function readLocal(key, fallback) {
  try {
    const value = getText(key)

    return value === null ? fallback : JSON.parse(value)
  } catch {
    return fallback
  }
}

export function writeLocal(key, value) {
  setText(key, JSON.stringify(value))
}