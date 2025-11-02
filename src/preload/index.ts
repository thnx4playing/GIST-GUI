import { contextBridge, ipcRenderer } from 'electron'

// Debug logging
console.log('[Preload] Script loaded')
console.log('[Preload] contextBridge available:', typeof contextBridge !== 'undefined')
console.log('[Preload] ipcRenderer available:', typeof ipcRenderer !== 'undefined')

try {
  contextBridge.exposeInMainWorld('electronAPI', {
  // Authentication
  auth: {
    setToken: (token: string) => ipcRenderer.invoke('auth:set-token', token),
    getToken: () => ipcRenderer.invoke('auth:get-token'),
    checkAuth: () => ipcRenderer.invoke('auth:check-auth'),
  },
  
  // GIST operations
  gist: {
    list: () => ipcRenderer.invoke('gist:list'),
    delete: (gistId: string) => ipcRenderer.invoke('gist:delete', gistId),
    deleteMultiple: (gistIds: string[]) => ipcRenderer.invoke('gist:delete-multiple', gistIds),
    create: (files: Record<string, { content: string }>, description?: string) =>
      ipcRenderer.invoke('gist:create', files, description),
    update: (gistId: string, files: Record<string, { content: string }>) =>
      ipcRenderer.invoke('gist:update', gistId, files),
  },
  
  // File operations
  file: {
    selectFolder: () => ipcRenderer.invoke('file:select-folder'),
    selectFiles: () => ipcRenderer.invoke('file:select-files'),
    readFiles: (filePaths: string[]) => ipcRenderer.invoke('file:read-files', filePaths),
    scanFolder: (folderPath: string) => ipcRenderer.invoke('file:scan-folder', folderPath),
  },
  })

  console.log('[Preload] electronAPI exposed successfully')
  console.log('[Preload] window.electronAPI:', typeof window.electronAPI !== 'undefined' ? 'exists' : 'missing')
} catch (error) {
  console.error('[Preload] Error exposing electronAPI:', error)
  throw error
}

declare global {
  interface Window {
    electronAPI: {
      auth: {
        setToken: (token: string) => Promise<boolean>
        getToken: () => Promise<string | null>
        checkAuth: () => Promise<boolean>
      }
      gist: {
        list: () => Promise<any[]>
        delete: (gistId: string) => Promise<boolean>
        deleteMultiple: (gistIds: string[]) => Promise<boolean>
        create: (files: Record<string, { content: string }>, description?: string) => Promise<any>
        update: (gistId: string, files: Record<string, { content: string }>) => Promise<any>
      }
      file: {
        selectFolder: () => Promise<string | null>
        selectFiles: () => Promise<string[]>
        readFiles: (filePaths: string[]) => Promise<Record<string, string>>
        scanFolder: (folderPath: string) => Promise<string[]>
      }
    }
  }
}

