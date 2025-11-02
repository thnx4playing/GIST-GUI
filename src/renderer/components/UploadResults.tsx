import { useStore } from '../lib/store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Copy, Check, ExternalLink, X } from 'lucide-react'
import { useState } from 'react'
import type { UploadResult } from '../../shared/types'

export default function UploadResults() {
  const { uploadResults, clearUploadResults } = useStore()
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  const copyToClipboard = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedIndex(index)
      setTimeout(() => setCopiedIndex(null), 2000)
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  const copyAllUrls = async () => {
    const allUrls = uploadResults
      .flatMap((result) =>
        result.raw_urls.map((file) => `${result.fileName || 'File'}: ${file.raw_url}`)
      )
      .join('\n')

    try {
      await navigator.clipboard.writeText(allUrls)
      setCopiedIndex(-1) // Special index for "all"
      setTimeout(() => setCopiedIndex(null), 2000)
    } catch (error) {
      console.error('Failed to copy all URLs:', error)
    }
  }

  if (uploadResults.length === 0) {
    return null
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Upload Results</CardTitle>
            <CardDescription>
              {uploadResults.length} GIST(s) created successfully
            </CardDescription>
          </div>
          <div className="flex gap-2">
            {uploadResults.length > 0 && (
              <Button variant="outline" size="sm" onClick={copyAllUrls}>
                {copiedIndex === -1 ? (
                  <Check className="h-4 w-4 mr-2" />
                ) : (
                  <Copy className="h-4 w-4 mr-2" />
                )}
                Copy All URLs
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={clearUploadResults}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {uploadResults.map((result: UploadResult, resultIndex: number) => (
            <div key={result.gistId} className="border rounded-lg p-4 space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold">
                    {result.fileName || 'Uploaded file'}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    GIST ID: {result.gistId}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => window.open(result.html_url, '_blank')}
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-1">
                {result.raw_urls.map((file, fileIndex) => {
                  const index = resultIndex * 1000 + fileIndex
                  const isCopied = copiedIndex === index

                  return (
                    <div
                      key={file.raw_url}
                      className="flex items-center gap-2 p-2 bg-muted rounded"
                    >
                      <code className="flex-1 text-sm truncate font-mono">
                        {file.filename}: {file.raw_url}
                      </code>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(file.raw_url, index)}
                      >
                        {isCopied ? (
                          <Check className="h-4 w-4 text-green-600" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

