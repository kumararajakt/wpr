import type { Mode, Style } from './generator'

export interface ShareState {
  seed: number
  paletteId: string
  mode: Mode
  style: Style
  customColors: [string, string, string, string]
}

export const DEFAULT_CUSTOM_COLORS: [string, string, string, string] = [
  '#f472b6',
  '#818cf8',
  '#22d3ee',
  '#111827',
]

export function readShareState(defaults: ShareState): ShareState {
  const params = new URLSearchParams(window.location.search)
  const state: ShareState = {
    seed: defaults.seed,
    paletteId: defaults.paletteId,
    mode: defaults.mode,
    style: defaults.style,
    customColors: [...defaults.customColors],
  }

  const seed = Number(params.get('seed'))
  if (Number.isInteger(seed)) state.seed = ((seed % 10000) + 10000) % 10000

  const palette = params.get('palette')
  if (palette) state.paletteId = palette

  const mode = params.get('mode')
  if (mode === 'dark' || mode === 'light') state.mode = mode

  const style = params.get('style')
  if (style === 'blobs' || style === 'bands' || style === 'arcs' || style === 'dots')
    state.style = style

  if (state.paletteId === 'custom') {
    const colors = state.customColors.map((_, i) => {
      const v = params.get(`c${i}`)
      return v && /^[0-9a-fA-F]{6}$/.test(v) ? `#${v}` : state.customColors[i]
    }) as [string, string, string, string]
    state.customColors = colors
  }

  return state
}

export function writeShareState(state: ShareState): void {
  const params = new URLSearchParams()
  params.set('seed', String(state.seed))
  params.set('palette', state.paletteId)
  params.set('mode', state.mode)
  params.set('style', state.style)
  if (state.paletteId === 'custom') {
    state.customColors.forEach((c, i) => params.set(`c${i}`, c.replace('#', '')))
  }
  history.replaceState(null, '', `${window.location.pathname}?${params}`)
}
