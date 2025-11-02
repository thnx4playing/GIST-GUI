import { useState } from 'react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { useStore } from '../lib/store'

interface AuthSectionProps {
  onAuthSuccess: () => void
}

export default function AuthSection({ onAuthSuccess }: AuthSectionProps) {
  const [token, setToken] = useState('')
  const [loading, setLoading] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)
  const setAuthenticated = useStore((state) => state.setAuthenticated)
  const setStoreError = useStore((state) => state.setError)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setLocalError(null)
    setStoreError(null)

    try {
      // Safety check for electronAPI
      if (!window.electronAPI || !window.electronAPI.auth) {
        throw new Error('Electron API not available. Please restart the app.')
      }
      const success = await window.electronAPI.auth.setToken(token)
      if (success) {
        setAuthenticated(true)
        onAuthSuccess()
      } else {
        setLocalError('Invalid token. Please check your GitHub Personal Access Token.')
      }
    } catch (error: any) {
      setLocalError(error.message || 'Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="token" className="text-sm font-medium mb-2 block">
          GitHub Personal Access Token
        </label>
        <Input
          id="token"
          type="password"
          placeholder="ghp_xxxxxxxxxxxx"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          required
        />
        <p className="text-xs text-muted-foreground mt-2">
          Create a token at{' '}
          <a
            href="https://github.com/settings/tokens"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            github.com/settings/tokens
          </a>
          . Make sure it has the <code className="px-1 py-0.5 bg-muted rounded">gist</code> scope.
        </p>
      </div>

      {localError && (
        <div className="p-3 bg-destructive/10 text-destructive text-sm rounded-md">
          {localError}
        </div>
      )}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Authenticating...' : 'Connect'}
      </Button>
    </form>
  )
}

