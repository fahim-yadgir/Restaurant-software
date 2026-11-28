// Runs before the page. Gives the React app a small, safe bridge to the local database:
//   window.rdStore.get(key)       -> saved text or null     (instant, from memory)
//   window.rdStore.set(key, text)                             (saved to SQLite in the background)
//   window.rdStore.remove(key)
const { contextBridge, ipcRenderer } = require('electron')

// Everything is loaded once, synchronously, so the app can read its data on the first render.
const cache = ipcRenderer.sendSync('store:loadAll') || {}

contextBridge.exposeInMainWorld('rdStore', {
  get: (key) => (Object.prototype.hasOwnProperty.call(cache, key) ? cache[key] : null),

  set: (key, text) => {
    cache[key] = String(text)
    ipcRenderer.send('store:set', String(key), String(text))
  },

  remove: (key) => {
    delete cache[key]
    ipcRenderer.send('store:remove', String(key))
  },
})

contextBridge.exposeInMainWorld('rdDesktop', {
  isDesktop: true,
  deviceId: ipcRenderer.sendSync('device:id'),
  backupExport: (meta) => ipcRenderer.invoke('backup:export', meta),
  backupRestore: (meta) => ipcRenderer.invoke('backup:restore', meta),
  reload: () => ipcRenderer.send('app:reload'),
  listPrinters: () => ipcRenderer.invoke('print:list'),
  printReceipt: (opts) => ipcRenderer.invoke('print:receipt', opts),
})