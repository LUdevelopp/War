const {app, BrowserWindow, Menu} = require('electron')
const path = require('node:path')

// Reuse existing local saves on upgrades from 3.1.
const legacy = path.join(app.getPath('appData'), 'Front d’Acier')
if (require('node:fs').existsSync(legacy)) app.setPath('userData', legacy)
let win
app.whenReady().then(() => {
  Menu.setApplicationMenu(null)
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 850, minHeight: 540,
    backgroundColor: '#12243c', icon: path.join(__dirname, 'www/art/icon.png'),
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false }
  })
  win.webContents.setWindowOpenHandler(() => ({action: 'deny'}))
  win.webContents.on('will-navigate', event => event.preventDefault())
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'F11' && !input.isAutoRepeat) {
      event.preventDefault()
      win.setFullScreen(!win.isFullScreen())
    }
  })
  win.maximize()
  win.loadFile(path.join(__dirname, 'www/index.html'))
})
app.on('window-all-closed', () => app.quit())
