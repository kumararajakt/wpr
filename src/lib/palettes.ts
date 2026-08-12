export interface Palette {
  id: string
  name: string
  /**
   * Variable-length color pattern. The last entry is always the base/background
   * tone; every entry before it is an accent color sampled by the generators.
   * Presets use 4 entries (2 blobs + mid + base); custom palettes may hold
   * 2–9 accents plus the base.
   */
  colors: string[]
}

export const MIN_ACCENTS = 2
export const MAX_ACCENTS = 9

export const PALETTES: Palette[] = [
  { id: 'aurora', name: 'Aurora', colors: ['#7c3aed', '#2dd4bf', '#6366f1', '#1e1b4b'] },
  { id: 'ember', name: 'Ember', colors: ['#fb7185', '#fbbf24', '#9f1239', '#431407'] },
  { id: 'terra', name: 'Terra', colors: ['#a3e635', '#f4e4c1', '#166534', '#1c3d2a'] },
  { id: 'mono', name: 'Mono', colors: ['#f4f4f5', '#a1a1aa', '#52525b', '#18181b'] },
  { id: 'ocean', name: 'Ocean', colors: ['#38bdf8', '#22d3ee', '#1d4ed8', '#020617'] },
  { id: 'sunset', name: 'Sunset', colors: ['#fb923c', '#f472b6', '#e11d48', '#300312'] },
  { id: 'neon', name: 'Neon', colors: ['#a3e635', '#22d3ee', '#a855f7', '#020617'] },
]
