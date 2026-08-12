import type { Snapshot } from './snapshot'

const KEY = 'wllpr:favorites'

export function loadFavorites(): Snapshot[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as Snapshot[]) : []
  } catch {
    return []
  }
}

export function saveFavorites(favorites: Snapshot[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(favorites))
  } catch {
    // ignore quota / storage-unavailable errors
  }
}
