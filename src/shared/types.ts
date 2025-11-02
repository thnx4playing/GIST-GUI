export interface Gist {
  id: string
  description: string
  files: string[]
  public: boolean
  created_at: string
  updated_at: string
  html_url: string
  files_data?: Record<string, any>
}

export interface GistFile {
  filename: string
  raw_url: string
}

export interface UploadResult {
  gistId: string
  html_url: string
  files: Record<string, any>
  raw_urls: GistFile[]
  localPath?: string
  fileName?: string
}

export interface FileSelection {
  path: string
  name: string
  selected: boolean
}

