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

export {}

