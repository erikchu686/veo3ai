const { app, BrowserWindow } = require('electron')
const path = require('path')

// Load simple IPC handlers
require('./simple-handlers')

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'dist', 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  })

  // Load the built HTML file
  const indexHtml = path.join(__dirname, 'dist', 'index.html')
  mainWindow.loadFile(indexHtml)
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

