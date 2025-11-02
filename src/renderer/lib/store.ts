import { create } from 'zustand'
import type { Gist, UploadResult } from '../../shared/types'

interface AppState {
  // Auth
  isAuthenticated: boolean
  setAuthenticated: (auth: boolean) => void

  // GISTs
  gists: Gist[]
  selectedGistIds: string[]
  setGists: (gists: Gist[]) => void
  addGist: (gist: Gist) => void
  removeGist: (gistId: string) => void
  toggleGistSelection: (gistId: string) => void
  selectAllGists: () => void
  clearGistSelection: () => void

  // Upload results
  uploadResults: UploadResult[]
  addUploadResult: (result: UploadResult) => void
  clearUploadResults: () => void

  // Loading states
  isLoading: boolean
  setIsLoading: (loading: boolean) => void

  // Error
  error: string | null
  setError: (error: string | null) => void
}

export const useStore = create<AppState>((set, get) => ({
  // Auth
  isAuthenticated: false,
  setAuthenticated: (auth) => set({ isAuthenticated: auth }),

  // GISTs
  gists: [],
  selectedGistIds: [],
  setGists: (gists) => set({ gists }),
  addGist: (gist) => set((state) => ({ gists: [...state.gists, gist] })),
  removeGist: (gistId) =>
    set((state) => ({
      gists: state.gists.filter((g) => g.id !== gistId),
      selectedGistIds: state.selectedGistIds.filter((id) => id !== gistId),
    })),
  toggleGistSelection: (gistId) =>
    set((state) => ({
      selectedGistIds: state.selectedGistIds.includes(gistId)
        ? state.selectedGistIds.filter((id) => id !== gistId)
        : [...state.selectedGistIds, gistId],
    })),
  selectAllGists: () =>
    set((state) => ({
      selectedGistIds: state.gists.map((g) => g.id),
    })),
  clearGistSelection: () => set({ selectedGistIds: [] }),

  // Upload results
  uploadResults: [],
  addUploadResult: (result) =>
    set((state) => ({ uploadResults: [...state.uploadResults, result] })),
  clearUploadResults: () => set({ uploadResults: [] }),

  // Loading
  isLoading: false,
  setIsLoading: (loading) => set({ isLoading: loading }),

  // Error
  error: null,
  setError: (error) => set({ error }),
}))

