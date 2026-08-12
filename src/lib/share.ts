import type { Mode, Style } from './generator'

export interface ShareState {
  seed: number
  paletteId: string
  mode: Mode
  style: Style
  formatId: string
  customSize: { w: number; h: number }
  customColors: string[]
}

export const DEFAULT_CUSTOM_COLORS: string[] = [
  '#f472b6',
  '#818cf8',
  '#22d3ee',
  '#111827',
]

const HEX = /^[0-9a-fA-F]{6}$/

function parseColors(value: string | null): string[] | null {
  if (!value) return null
  const parts = value.split(',')
  if (parts.length < 3) return null
  const colors: string[] = []
  for (const part of parts) {
    const v = part.trim()
    if (!HEX.test(v)) return null
    colors.push(`#${v.toLowerCase()}`)
  }
  return colors
}

export function readShareState(defaults: ShareState): ShareState {
  const params = new URLSearchParams(window.location.search)
  const state: ShareState = {
    seed: defaults.seed,
    paletteId: defaults.paletteId,
    mode: defaults.mode,
    style: defaults.style,
    formatId: defaults.formatId,
    customSize: { ...defaults.customSize },
    customColors: [...defaults.customColors],
  }

  const seed = Number(params.get('seed'))
  if (Number.isInteger(seed)) state.seed = ((seed % 10000) + 10000) % 10000

  const palette = params.get('palette')
  if (palette) state.paletteId = palette

  const mode = params.get('mode')
  if (mode === 'dark' || mode === 'light') state.mode = mode

  const style = params.get('style')
  if (
    style === 'blobs' ||
    style === 'bands' ||
    style === 'arcs' ||
    style === 'dots' ||
    style === 'mesh' ||
    style === 'voronoi' ||
    style === 'halftone' ||
    style === 'noise' ||
    style === 'contours' ||
    style === 'mix'
  )
    state.style = style

  const format = params.get('format')
  if (format) state.formatId = format

  if (state.formatId === 'custom') {
    const w = Number(params.get('w'))
    const h = Number(params.get('h'))
    if (Number.isInteger(w) && w >= 1) state.customSize.w = w
    if (Number.isInteger(h) && h >= 1) state.customSize.h = h
  }

  if (state.paletteId === 'custom') {
    const colors = parseColors(params.get('c'))
    if (colors) {
      state.customColors = colors
    } else {
      // Legacy links used c0..c3.
      const legacy: string[] = []
      for (let i = 0; i < 12; i++) {
        const v = params.get(`c${i}`)
        if (v && HEX.test(v)) legacy.push(`#${v.toLowerCase()}`)
        else break
      }
      if (legacy.length >= 3) state.customColors = legacy
    }
  }

  return state
}

export function writeShareState(state: ShareState): void {
  const params = new URLSearchParams()
  params.set('seed', String(state.seed))
  params.set('palette', state.paletteId)
  params.set('mode', state.mode)
  params.set('style', state.style)
  params.set('format', state.formatId)
  if (state.formatId === 'custom') {
    params.set('w', String(state.customSize.w))
    params.set('h', String(state.customSize.h))
  }
  if (state.paletteId === 'custom') {
    params.set('c', state.customColors.map((c) => c.replace('#', '')).join(','))
  }
  history.replaceState(null, '', `${window.location.pathname}?${params}`)
}
