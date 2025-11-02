import { useEffect } from 'react'
import { useStore } from '../lib/store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Checkbox } from './ui/checkbox'
import { formatDate } from '../lib/utils'
import { RefreshCw, Trash2, ExternalLink } from 'lucide-react'

interface GistListProps {
  onRefresh: () => void
}

export default function GistList({ onRefresh }: GistListProps) {
  const {
    gists,
    selectedGistIds,
    isLoading,
    toggleGistSelection,
    selectAllGists,
    clearGistSelection,
    removeGist,
    setIsLoading,
    setError,
  } = useStore()

  const handleDelete = async (gistId: string) => {
    if (!confirm('Are you sure you want to delete this GIST?')) return

    setIsLoading(true)
    setError(null)
    try {
      await window.electronAPI.gist.delete(gistId)
      removeGist(gistId)
    } catch (error: any) {
      setError(error.message || 'Failed to delete GIST')
      console.error('Failed to delete GIST:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const allSelected = gists.length > 0 && selectedGistIds.length === gists.length

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Your GISTs</CardTitle>
              <CardDescription>
                {gists.length} GIST(s) found
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={allSelected ? clearGistSelection : selectAllGists}
              >
                {allSelected ? 'Deselect All' : 'Select All'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={onRefresh}
                disabled={isLoading}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading && gists.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Loading GISTs...
            </div>
          ) : gists.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No GISTs found. Start uploading files to create GISTs!
            </div>
          ) : (
            <div className="space-y-2">
              {gists.map((gist) => (
                <Card key={gist.id} className="hover:bg-accent/50 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        checked={selectedGistIds.includes(gist.id)}
                        onChange={() => toggleGistSelection(gist.id)}
                        className="mt-1"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold truncate">
                              {gist.description || 'No description'}
                            </h3>
                            <p className="text-sm text-muted-foreground mt-1">
                              {gist.files.length} file(s) •{' '}
                              {gist.public ? 'Public' : 'Secret'} • Updated{' '}
                              {formatDate(gist.updated_at)}
                            </p>
                            <div className="flex flex-wrap gap-1 mt-2">
                              {gist.files.slice(0, 5).map((file) => (
                                <span
                                  key={file}
                                  className="text-xs px-2 py-1 bg-muted rounded"
                                >
                                  {file}
                                </span>
                              ))}
                              {gist.files.length > 5 && (
                                <span className="text-xs px-2 py-1 bg-muted rounded">
                                  +{gist.files.length - 5} more
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex gap-2 shrink-0">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => window.open(gist.html_url, '_blank')}
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(gist.id)}
                              disabled={isLoading}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

