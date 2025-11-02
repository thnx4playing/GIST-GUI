import { useState } from 'react'
import { useStore } from '../lib/store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Upload, FolderOpen, File } from 'lucide-react'
import { getFileName, getRelativePath } from '../lib/utils'

export default function FileUpload() {
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null)
  const [selectedFiles, setSelectedFiles] = useState<string[]>([])
  const [uploadProgress, setUploadProgress] = useState<{
    current: number
    total: number
    fileName: string
  } | null>(null)

  const { setIsLoading, setError, addUploadResult, clearUploadResults } = useStore()

  const handleSelectFolder = async () => {
    try {
      const folderPath = await window.electronAPI.file.selectFolder()
      if (folderPath) {
        setSelectedFolder(folderPath)
        setSelectedFiles([])
        clearUploadResults()
      }
    } catch (error) {
      console.error('Failed to select folder:', error)
    }
  }

  const handleSelectFiles = async () => {
    try {
      const filePaths = await window.electronAPI.file.selectFiles()
      if (filePaths.length > 0) {
        setSelectedFiles(filePaths)
        setSelectedFolder(null)
        clearUploadResults()
      }
    } catch (error) {
      console.error('Failed to select files:', error)
    }
  }

  const addPathMetadata = (content: string, filePath: string, basePath?: string): string => {
    const relativePath = basePath
      ? getRelativePath(filePath, basePath)
      : filePath.replace(/\\/g, '/')
    const timestamp = new Date().toISOString()
    return `// Path: ${relativePath}\n// Uploaded: ${timestamp}\n\n${content}`
  }

  const uploadFiles = async (filePaths: string[], basePath?: string) => {
    setIsLoading(true)
    setError(null)
    setUploadProgress(null)

    try {
      // Read all files
      const fileContents = await window.electronAPI.file.readFiles(filePaths)

      const total = filePaths.length
      const results: any[] = []

      // Upload each file as a separate GIST
      for (let i = 0; i < filePaths.length; i++) {
        const filePath = filePaths[i]
        const fileName = getFileName(filePath)
        const content = fileContents[filePath] || ''

        setUploadProgress({
          current: i + 1,
          total,
          fileName,
        })

        // Add path metadata to content
        const contentWithMetadata = addPathMetadata(content, filePath, basePath)

        // Create GIST
        const result = await window.electronAPI.gist.create(
          {
            [fileName]: {
              content: contentWithMetadata,
            },
          },
          `Auto-uploaded: ${fileName}`
        )

        results.push({
          ...result,
          localPath: filePath,
          fileName,
        })

        // Small delay to respect rate limits
        if (i < filePaths.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, 100))
        }
      }

      // Add all results to store
      results.forEach((result) => addUploadResult(result))

      setUploadProgress(null)
      setSelectedFolder(null)
      setSelectedFiles([])
    } catch (error: any) {
      setError(error.message || 'Upload failed')
      console.error('Upload failed:', error)
      setUploadProgress(null)
    } finally {
      setIsLoading(false)
    }
  }

  const handleUploadFolder = async () => {
    if (!selectedFolder) return

    try {
      const files = await window.electronAPI.file.scanFolder(selectedFolder)
      if (files.length === 0) {
        setError('No files found in selected folder')
        return
      }
      await uploadFiles(files, selectedFolder)
    } catch (error: any) {
      setError(error.message || 'Failed to scan folder')
    }
  }

  const handleUploadFiles = async () => {
    if (selectedFiles.length === 0) return
    await uploadFiles(selectedFiles)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload Files to GIST</CardTitle>
        <CardDescription>
          Select a folder or individual files to upload as secret GISTs
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Button
              variant="outline"
              className="w-full"
              onClick={handleSelectFolder}
            >
              <FolderOpen className="h-4 w-4 mr-2" />
              Select Folder
            </Button>
            {selectedFolder && (
              <div className="text-sm text-muted-foreground truncate">
                {selectedFolder}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Button
              variant="outline"
              className="w-full"
              onClick={handleSelectFiles}
            >
              <File className="h-4 w-4 mr-2" />
              Select Files
            </Button>
            {selectedFiles.length > 0 && (
              <div className="text-sm text-muted-foreground">
                {selectedFiles.length} file(s) selected
              </div>
            )}
          </div>
        </div>

        {uploadProgress && (
          <div className="p-4 bg-muted rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">
                Uploading: {uploadProgress.fileName}
              </span>
              <span className="text-sm text-muted-foreground">
                {uploadProgress.current} / {uploadProgress.total}
              </span>
            </div>
            <div className="w-full bg-background rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full transition-all"
                style={{
                  width: `${(uploadProgress.current / uploadProgress.total) * 100}%`,
                }}
              />
            </div>
          </div>
        )}

        <div className="flex gap-2">
          {selectedFolder && (
            <Button
              onClick={handleUploadFolder}
              className="flex-1"
              disabled={!!uploadProgress}
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload Folder as GISTs
            </Button>
          )}
          {selectedFiles.length > 0 && (
            <Button
              onClick={handleUploadFiles}
              className="flex-1"
              disabled={!!uploadProgress}
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload {selectedFiles.length} File(s) as GISTs
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

