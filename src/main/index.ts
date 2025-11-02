import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import path from 'path'
import { fileURLToPath } from 'url'
import { existsSync } from 'fs'
import GistService from './gist-service'
import FileService from './file-service'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

let mainWindow: BrowserWindow | null = null

function createWindow() {
  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged

  // Get preload script path
  // vite-plugin-electron builds main to dist-electron/main/index.js
  // and preload to dist-electron/preload/index.cjs (CommonJS format)
  // So from main's perspective, preload is at ../preload/index.cjs
  let preloadPath = path.join(__dirname, '../preload/index.cjs')
  
  // In dev mode, use absolute path from project root as fallback
  if (isDev) {
    const absolutePath = path.join(process.cwd(), 'dist-electron', 'preload', 'index.cjs')
    // Try the relative path first, then absolute
    if (existsSync(path.resolve(preloadPath))) {
      preloadPath = path.resolve(preloadPath)
    } else if (existsSync(absolutePath)) {
      preloadPath = absolutePath
      console.log('Using absolute preload path:', preloadPath)
    } else {
      // Log all possibilities for debugging
      console.error('Preload script not found!')
      console.log('Main __dirname:', __dirname)
      console.log('Process cwd:', process.cwd())
      console.log('Tried relative path:', path.resolve(preloadPath))
      console.log('Tried absolute path:', absolutePath)
      // Try one more time with just the relative path resolved
      preloadPath = path.resolve(__dirname, '../preload/index.cjs')
      console.log('Final attempt:', preloadPath, existsSync(preloadPath))
    }
  } else {
    preloadPath = path.resolve(preloadPath)
  }

  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: preloadPath,
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: true,
    },
    titleBarStyle: 'default',
    show: false, // Don't show until ready
  })

  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow?.show()
  })

  // Check for preload errors
  mainWindow.webContents.on('preload-error', (event, preloadPath, error) => {
    console.error('Preload error:', preloadPath, error)
  })

  // Verify preload script loaded - check after page loads
  mainWindow.webContents.on('did-finish-load', () => {
    if (isDev) {
      // Wait a bit for preload to initialize
      setTimeout(() => {
        mainWindow?.webContents.executeJavaScript('typeof window.electronAPI !== "undefined"').then((exists) => {
          if (!exists) {
            console.error('ERROR: window.electronAPI is not available. Preload script may have failed to load.')
            console.error('Expected preload path:', preloadPath)
            console.error('Attempting to check preload errors...')
            // Try to get more info
            mainWindow?.webContents.executeJavaScript(`
              (() => {
                try {
                  return {
                    electronAPI: typeof window.electronAPI !== 'undefined',
                    windowKeys: Object.keys(window).filter(k => k.includes('electron') || k.includes('api')),
                  }
                } catch(e) {
                  return { error: e.message }
                }
              })()
            `).then((info) => {
              console.error('Window info:', JSON.stringify(info, null, 2))
            })
          } else {
            console.log('✓ Preload script loaded successfully')
          }
        }).catch((err) => {
          console.error('Error checking electronAPI:', err)
        })
      }, 500)
    }
  })

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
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

// IPC Handlers
const gistService = new GistService()
const fileService = new FileService()

// Authentication
ipcMain.handle('auth:set-token', async (_, token: string) => {
  return await gistService.setToken(token)
})

ipcMain.handle('auth:get-token', async () => {
  return await gistService.getToken()
})

ipcMain.handle('auth:check-auth', async () => {
  return await gistService.checkAuth()
})

// GIST operations
ipcMain.handle('gist:list', async () => {
  return await gistService.listGists()
})

ipcMain.handle('gist:delete', async (_, gistId: string) => {
  return await gistService.deleteGist(gistId)
})

ipcMain.handle('gist:delete-multiple', async (_, gistIds: string[]) => {
  return await gistService.deleteMultipleGists(gistIds)
})

ipcMain.handle('gist:create', async (_, files: Record<string, { content: string }>, description?: string) => {
  return await gistService.createGist(files, description, true)
})

ipcMain.handle('gist:update', async (_, gistId: string, files: Record<string, { content: string }>) => {
  return await gistService.updateGist(gistId, files)
})

// File operations
ipcMain.handle('file:select-folder', async () => {
  if (!mainWindow) return null
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
  })
  return result.canceled ? null : result.filePaths[0]
})

ipcMain.handle('file:select-files', async () => {
  if (!mainWindow) return []
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile', 'multiSelections'],
  })
  return result.canceled ? [] : result.filePaths
})

ipcMain.handle('file:read-files', async (_, filePaths: string[]) => {
  return await fileService.readFiles(filePaths)
})

ipcMain.handle('file:scan-folder', async (_, folderPath: string) => {
  return await fileService.scanFolder(folderPath)
})

