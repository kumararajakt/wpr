import type { Format } from './formats'
import type { Mode, Style } from './generator'
import type { Palette } from './palettes'

/** Self-contained description of a generated wallpaper. */
export interface Snapshot {
  seed: number
  palette: Palette
  mode: Mode
  style: Style
  format: Format
}

export function cloneSnapshot(snapshot: Snapshot): Snapshot {
  return {
    ...snapshot,
    palette: { ...snapshot.palette, colors: [...snapshot.palette.colors] },
  }
}

export function snapshotsEqual(a: Snapshot, b: Snapshot): boolean {
  if (
    a.seed !== b.seed ||
    a.palette.id !== b.palette.id ||
    a.mode !== b.mode ||
    a.style !== b.style ||
    a.format.id !== b.format.id
  )
    return false
  if (a.palette.id === 'custom') return a.palette.colors.join() === b.palette.colors.join()
  return true
}
