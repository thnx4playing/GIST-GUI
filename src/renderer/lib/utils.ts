import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function getFileName(filePath: string): string {
  const parts = filePath.split(/[/\\]/)
  return parts[parts.length - 1] || filePath
}

export function getRelativePath(filePath: string, basePath: string): string {
  // Normalize paths to forward slashes
  const normalizedPath = filePath.replace(/\\/g, '/')
  const normalizedBase = basePath.replace(/\\/g, '/')
  
  if (!normalizedPath.startsWith(normalizedBase)) {
    return normalizedPath
  }
  
  const relative = normalizedPath.slice(normalizedBase.length)
  return relative.startsWith('/') ? relative.slice(1) : relative
}

