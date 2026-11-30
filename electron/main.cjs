// RestroDesk for Windows: opens the app in a window and keeps its data in a local SQLite file.
const { app, BrowserWindow, ipcMain, protocol, net, Menu, shell, dialog } = require('electron')
const path = require('node:path')
const fs = require('node:fs')
const crypto = require('node:crypto')
const { execFileSync } = require('node:child_process')
const { pathToFileURL } = require('node:url')

// The database module is loaded inside try/catch: if its native part cannot load (for example a
// broken install), the owner sees a clear message and a log file instead of an app that silently never opens.
let openStore = null
let backup = null
let loadError = null

try {
  ;({ openStore } = require('./db.cjs'))
  backup = require('./backup.cjs')
} catch (error) {
  loadError = error
}

// Writes the problem to %APPDATA%\RestroDesk\error.log and shows it, then closes the app.
function reportFatal(error) {
  let where = ''

  try {
    const dir = app.getPath('userData')

    where = path.join(dir, 'error.log')
    fs.mkdirSync(dir, { recursive: true })
    fs.appendFileSync(where, `${new Date().toISOString()}\n${error?.stack || error}\n\n`)
  } catch {
    // the message below is still shown
  }

  try {
    dialog.showErrorBox('RestroDesk could not start', `${error?.message || error}${where ? `\n\nDetails saved in:\n${where}` : ''}`)
  } catch {
    // nothing more to do
  }

  app.exit(1)
}

process.on('uncaughtException', (error) => {
  if (app.isReady()) reportFatal(error)
  else app.whenReady().then(() => reportFatal(error))
})

// ---------------------------------------------------------------
// Device id: made from this computer's own id, not stored in the database, so copying the database
// (or the whole app data folder) to another computer does not copy the identity with it.
// ---------------------------------------------------------------
function machineGuid() {
  try {
    if (process.platform === 'win32') {
      const out = execFileSync('reg', ['query', 'HKLM\\SOFTWARE\\Microsoft\\Cryptography', '/v', 'MachineGuid'], { encoding: 'utf8', windowsHide: true })
      const match = out.match(/MachineGuid\s+REG_SZ\s+(\S+)/)

      if (match) return match[1]
    } else if (process.platform === 'darwin') {
      const out = execFileSync('ioreg', ['-rd1', '-c', 'IOPlatformExpertDevice'], { encoding: 'utf8' })
      const match = out.match(/"IOPlatformUUID" = "([^"]+)"/)

      if (match) return match[1]
    } else {
      for (const file of ['/etc/machine-id', '/var/lib/dbus/machine-id']) {
        if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8').trim()
      }
    }
  } catch {
    // fall through
  }

  return null
}

function deviceId() {
  const guid = machineGuid()

  if (guid) return `rd-${crypto.createHash('sha256').update(`restrodesk|${guid}`).digest('hex').slice(0, 32)}`

  // Rare: the computer id could not be read. Use a random id kept next to the database.
  const file = path.join(app.getPath('userData'), 'device-id.txt')

  if (!fs.existsSync(file)) fs.writeFileSync(file, `rd-${crypto.randomUUID()}`)

  return fs.readFileSync(file, 'utf8').trim()
}

// The app is served from  app://restrodesk/  (not file://) so page addresses like /dashboard work.
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } },
])

const DIST = path.join(__dirname, '..', 'dist-app')

// Fixed name, so the data folder is always  %APPDATA%\RestroDesk  (database, automatic backups).
app.setName('RestroDesk')
app.setPath('userData', path.join(app.getPath('appData'), 'RestroDesk'))

if (!app.requestSingleInstanceLock()) {
  app.quit()
}

let store = null
let win = null

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1000,
    minHeight: 650,
    title: 'RestroDesk',
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    backgroundColor: '#f8fafc',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false, // the preload needs ipcRenderer; the page itself cannot reach Node
    },
  })

  Menu.setApplicationMenu(null)

  // Links to other websites open in the normal browser, never inside the app.
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)

    return { action: 'deny' }
  })

  win.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('app://')) event.preventDefault()
  })

  win.loadURL(process.env.RD_DEV_URL || 'app://restrodesk/')
}

app.whenReady().then(() => {
  if (loadError) return reportFatal(loadError)

  try {
    store = openStore(path.join(app.getPath('userData'), 'restrodesk.db'))
  } catch (error) {
    return reportFatal(error)
  }


  ipcMain.on('store:loadAll', (event) => {
    event.returnValue = store.loadAll()
  })

  ipcMain.on('store:set', (_event, key, text) => store.save(key, text))
  ipcMain.on('store:remove', (_event, key) => store.remove(key))

  const thisDeviceId = deviceId()

  ipcMain.on('device:id', (event) => {
    event.returnValue = thisDeviceId
  })

  // ----- Backup / restore (meta = { restaurantId, restaurantName } of the signed-in restaurant) -----
  const backupDir = path.join(app.getPath('userData'), 'backups')

  ipcMain.handle('backup:export', async (_event, meta) => {
    const result = await dialog.showSaveDialog(win, {
      title: 'Save backup',
      defaultPath: path.join(app.getPath('documents'), `RestroDesk-backup-${backup.dayText()}.rdbak`),
      filters: [{ name: 'RestroDesk backup', extensions: ['rdbak'] }],
    })

    if (result.canceled || !result.filePath) return { canceled: true }

    fs.writeFileSync(result.filePath, backup.makeBackup(store.loadAll(), meta))

    return { ok: true, path: result.filePath }
  })

  ipcMain.handle('backup:restore', async (_event, meta) => {
    const result = await dialog.showOpenDialog(win, {
      title: 'Choose a backup to restore',
      properties: ['openFile'],
      filters: [{ name: 'RestroDesk backup', extensions: ['rdbak'] }],
    })

    if (result.canceled || !result.filePaths[0]) return { canceled: true }

    try {
      const file = backup.readBackup(fs.readFileSync(result.filePaths[0]))

      if (file.restaurantId !== meta.restaurantId) {
        return { error: `This backup belongs to "${file.restaurantName || 'another restaurant'}", not to this restaurant.` }
      }

      // Keep a copy of today's data first, in case the wrong file was chosen.
      fs.mkdirSync(backupDir, { recursive: true })
      fs.writeFileSync(path.join(backupDir, `before-restore-${Date.now()}.rdbak`), backup.makeBackup(store.loadAll(), meta))

      backup.applyBackup(store, file.data)

      return {
        ok: true,
        createdAt: file.createdAt,
        bills: backup.countOf(file.data, 'rd_bills'),
        menu: backup.countOf(file.data, 'rd_foods'),
        staff: backup.countOf(file.data, 'rd_staff'),
      }
    } catch (error) {
      return { error: error.message }
    }
  })

  // ----- Printing -----
  ipcMain.handle('print:list', async () => {
    try {
      const printers = await win.webContents.getPrintersAsync()

      return printers.map((p) => ({ name: p.name, isDefault: !!p.isDefault }))
    } catch {
      return []
    }
  })

  // Prints one receipt without any dialog. opts = { html, widthMm, deviceName ('' = default printer) }
  ipcMain.handle('print:receipt', async (_event, opts) => {
    const widthMm = Math.min(210, Math.max(30, Math.round(Number(opts?.widthMm) || 58)))
    const slip = new BrowserWindow({ show: false, webPreferences: { sandbox: true, javascript: true } })

    try {
      await slip.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(String(opts?.html || ''))}`)

      // The slip is as long as its content: measure it (CSS pixels -> microns), plus a little paper to tear.
      const heightPx = await slip.webContents.executeJavaScript('document.documentElement.scrollHeight')
      const heightMicrons = Math.round((Number(heightPx) || 400) * 264.583) + 4000

      return await new Promise((resolve) => {
        // Never wait forever for a printer that does not answer.
        const giveUp = setTimeout(() => resolve({ error: 'The printer did not respond.' }), 30 * 1000)

        slip.webContents.print(
          {
            silent: true,
            printBackground: true,
            deviceName: opts?.deviceName || '',
            margins: { marginType: 'none' },
            pageSize: { width: widthMm * 1000, height: heightMicrons },
          },
          (success, reason) => {
            clearTimeout(giveUp)
            resolve(success ? { ok: true } : { error: reason || 'The printer did not accept the print job.' })
          }
        )
      })
    } catch (error) {
      return { error: error.message }
    } finally {
      if (!slip.isDestroyed()) slip.destroy()
    }
  })

  // The app reloads after a restore so every screen reads the restored data.
  ipcMain.on('app:reload', () => win?.webContents.reload())

  // One automatic backup a day (the last 7 are kept) in <app data>/backups.
  const runAutoBackup = () => {
    try {
      backup.autoBackup(store, backupDir)
    } catch (error) {
      console.error('Auto backup failed', error)
    }
  }

  setTimeout(runAutoBackup, 15 * 1000)
  setInterval(runAutoBackup, 6 * 60 * 60 * 1000)

  // app://restrodesk/<file>  ->  dist-app/<file>; unknown paths open index.html (single-page app).
  protocol.handle('app', (request) => {
    const { pathname } = new URL(request.url)
    const wanted = path.normalize(path.join(DIST, decodeURIComponent(pathname)))

    const inside = wanted.startsWith(DIST + path.sep)
    const file = inside && fs.existsSync(wanted) && fs.statSync(wanted).isFile() ? wanted : path.join(DIST, 'index.html')

    return net.fetch(pathToFileURL(file).toString())
  })

  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('second-instance', () => {
  if (win) {
    if (win.isMinimized()) win.restore()

    win.focus()
  }
})

app.on('window-all-closed', () => {
  if (store) store.close()

  app.quit()
})