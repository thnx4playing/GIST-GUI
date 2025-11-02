import fs from 'fs/promises'
import path from 'path'
import { glob } from 'fast-glob'

class FileService {
  async readFiles(filePaths: string[]): Promise<Record<string, string>> {
    const files: Record<string, string> = {}

    await Promise.all(
      filePaths.map(async (filePath) => {
        try {
          const content = await fs.readFile(filePath, 'utf-8')
          files[filePath] = content
        } catch (error) {
          console.error(`Failed to read file ${filePath}:`, error)
          files[filePath] = ''
        }
      })
    )

    return files
  }

  async scanFolder(folderPath: string): Promise<string[]> {
    try {
      // Find all files recursively, excluding node_modules and common build directories
      const files = await glob('**/*', {
        cwd: folderPath,
        absolute: true,
        ignore: [
          '**/node_modules/**',
          '**/.git/**',
          '**/dist/**',
          '**/build/**',
          '**/.next/**',
          '**/.vscode/**',
          '**/.idea/**',
          '**/*.log',
        ],
        onlyFiles: true,
      })

      return files
    } catch (error) {
      console.error('Failed to scan folder:', error)
      throw error
    }
  }

  getRelativePath(filePath: string, basePath: string): string {
    return path.relative(basePath, filePath)
  }

  getFileName(filePath: string): string {
    return path.basename(filePath)
  }

  formatPathForGist(filePath: string, basePath?: string): string {
    const relativePath = basePath ? this.getRelativePath(filePath, basePath) : filePath
    return relativePath.replace(/\\/g, '/') // Normalize to forward slashes
  }
}

export default FileService

