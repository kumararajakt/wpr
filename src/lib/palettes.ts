export interface Palette {
  id: string
  name: string
  /** [blob, blob, mid, base] */
  colors: [string, string, string, string]
}

export const PALETTES: Palette[] = [
  { id: 'aurora', name: 'Aurora', colors: ['#7c3aed', '#2dd4bf', '#6366f1', '#1e1b4b'] },
  { id: 'ember', name: 'Ember', colors: ['#fb7185', '#fbbf24', '#9f1239', '#431407'] },
  { id: 'terra', name: 'Terra', colors: ['#a3e635', '#f4e4c1', '#166534', '#1c3d2a'] },
  { id: 'mono', name: 'Mono', colors: ['#f4f4f5', '#a1a1aa', '#52525b', '#18181b'] },
]
