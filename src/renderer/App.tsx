import { useEffect, useState } from 'react'
import { useStore } from './lib/store'
import AuthSection from './components/AuthSection'
import GistList from './components/GistList'
import FileUpload from './components/FileUpload'
import UploadResults from './components/UploadResults'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card'
import { Button } from './components/ui/button'
import { Trash2, X } from 'lucide-react'

function App() {
  const {
    isAuthenticated,
    setAuthenticated,
    gists,
    setGists,
    selectedGistIds,
    isLoading,
    setIsLoading,
    setError,
    clearGistSelection,
    error,
  } = useStore()

  const [activeTab, setActiveTab] = useState<'manage' | 'upload'>('manage')

  useEffect(() => {
    checkAuth()
    if (isAuthenticated) {
      loadGists()
    }
  }, [isAuthenticated])

  const checkAuth = async () => {
    try {
      const auth = await window.electronAPI.auth.checkAuth()
      setAuthenticated(auth)
    } catch (error) {
      console.error('Auth check failed:', error)
      setAuthenticated(false)
    }
  }

  const loadGists = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const gistList = await window.electronAPI.gist.list()
      setGists(gistList)
    } catch (error: any) {
      setError(error.message || 'Failed to load GISTs')
      console.error('Failed to load GISTs:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleMassDelete = async () => {
    if (selectedGistIds.length === 0) return

    if (!confirm(`Are you sure you want to delete ${selectedGistIds.length} GIST(s)?`)) {
      return
    }

    setIsLoading(true)
    setError(null)
    try {
      await window.electronAPI.gist.deleteMultiple(selectedGistIds)
      clearGistSelection()
      await loadGists()
    } catch (error: any) {
      setError(error.message || 'Failed to delete GISTs')
      console.error('Failed to delete GISTs:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>GIST Manager</CardTitle>
            <CardDescription>
              Connect with your GitHub account to manage your GISTs
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AuthSection onAuthSuccess={() => setAuthenticated(true)} />
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">GIST Manager</h1>
            <p className="text-muted-foreground mt-1">
              Manage your GitHub GISTs with ease
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant={activeTab === 'manage' ? 'default' : 'outline'}
              onClick={() => setActiveTab('manage')}
            >
              Manage GISTs
            </Button>
            <Button
              variant={activeTab === 'upload' ? 'default' : 'outline'}
              onClick={() => setActiveTab('upload')}
            >
              Upload Files
            </Button>
          </div>
        </div>

        {error && (
          <Card className="border-destructive">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-destructive">{error}</span>
                <Button variant="ghost" size="sm" onClick={() => setError(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === 'manage' && (
          <div className="space-y-4">
            {selectedGistIds.length > 0 && (
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">
                      {selectedGistIds.length} GIST(s) selected
                    </span>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={handleMassDelete}
                      disabled={isLoading}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete Selected
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
            <GistList onRefresh={loadGists} />
          </div>
        )}

        {activeTab === 'upload' && (
          <div className="space-y-4">
            <FileUpload />
            <UploadResults />
          </div>
        )}
      </div>
    </div>
  )
}

export default App

