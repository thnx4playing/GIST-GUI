import { Octokit } from '@octokit/rest'
import Store from 'electron-store'

interface StoreSchema {
  githubToken: string | null
}

class GistService {
  private octokit: Octokit | null = null
  private store: Store<StoreSchema>

  constructor() {
    this.store = new Store<StoreSchema>({
      name: 'gist-manager-config',
      defaults: {
        githubToken: null,
      },
    })

    const token = this.store.get('githubToken')
    if (token) {
      this.initializeOctokit(token)
    }
  }

  private initializeOctokit(token: string) {
    this.octokit = new Octokit({
      auth: token,
    })
  }

  async setToken(token: string): Promise<boolean> {
    try {
      this.initializeOctokit(token)
      // Verify token works
      await this.octokit!.rest.users.getAuthenticated()
      this.store.set('githubToken', token)
      return true
    } catch (error) {
      console.error('Failed to set token:', error)
      this.octokit = null
      return false
    }
  }

  getToken(): string | null {
    return this.store.get('githubToken')
  }

  async checkAuth(): Promise<boolean> {
    if (!this.octokit) return false
    try {
      await this.octokit.rest.users.getAuthenticated()
      return true
    } catch {
      return false
    }
  }

  async listGists() {
    if (!this.octokit) {
      throw new Error('Not authenticated. Please set your GitHub token.')
    }

    try {
      const response = await this.octokit.rest.gists.list({
        per_page: 100,
      })

      return response.data.map((gist) => ({
        id: gist.id,
        description: gist.description || 'No description',
        files: Object.keys(gist.files || {}),
        public: gist.public,
        created_at: gist.created_at,
        updated_at: gist.updated_at,
        html_url: gist.html_url,
        files_data: gist.files,
      }))
    } catch (error: any) {
      console.error('Failed to list gists:', error)
      throw new Error(error.message || 'Failed to list gists')
    }
  }

  async deleteGist(gistId: string): Promise<boolean> {
    if (!this.octokit) {
      throw new Error('Not authenticated')
    }

    try {
      await this.octokit.rest.gists.delete({
        gist_id: gistId,
      })
      return true
    } catch (error: any) {
      console.error('Failed to delete gist:', error)
      throw new Error(error.message || 'Failed to delete gist')
    }
  }

  async deleteMultipleGists(gistIds: string[]): Promise<boolean> {
    if (!this.octokit) {
      throw new Error('Not authenticated')
    }

    try {
      await Promise.all(
        gistIds.map((id) => this.octokit!.rest.gists.delete({ gist_id: id }))
      )
      return true
    } catch (error: any) {
      console.error('Failed to delete multiple gists:', error)
      throw new Error(error.message || 'Failed to delete gists')
    }
  }

  async createGist(
    files: Record<string, { content: string }>,
    description?: string,
    secret: boolean = true
  ) {
    if (!this.octokit) {
      throw new Error('Not authenticated')
    }

    try {
      const response = await this.octokit.rest.gists.create({
        description: description || '',
        public: !secret,
        files,
      })

      return {
        id: response.data.id,
        html_url: response.data.html_url,
        files: response.data.files,
        raw_urls: Object.values(response.data.files || {}).map((file: any) => ({
          filename: file.filename,
          raw_url: file.raw_url,
        })),
      }
    } catch (error: any) {
      console.error('Failed to create gist:', error)
      throw new Error(error.message || 'Failed to create gist')
    }
  }

  async updateGist(gistId: string, files: Record<string, { content: string }>) {
    if (!this.octokit) {
      throw new Error('Not authenticated')
    }

    try {
      const response = await this.octokit.rest.gists.update({
        gist_id: gistId,
        files,
      })

      return {
        id: response.data.id,
        html_url: response.data.html_url,
        files: response.data.files,
        raw_urls: Object.values(response.data.files || {}).map((file: any) => ({
          filename: file.filename,
          raw_url: file.raw_url,
        })),
      }
    } catch (error: any) {
      console.error('Failed to update gist:', error)
      throw new Error(error.message || 'Failed to update gist')
    }
  }
}

export default GistService

