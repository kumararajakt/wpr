import { drawWallpaper, type Mode } from './generator'
import type { Format } from './formats'
import type { Palette } from './palettes'
import { formatSeed } from './seed'

export function downloadWallpaper(
  format: Format,
  palette: Palette,
  mode: Mode,
  seed: number,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas')
    canvas.width = format.w
    canvas.height = format.h
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      reject(new Error('2d context unavailable'))
      return
    }
    drawWallpaper(ctx, format.w, format.h, palette, mode, seed)

    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('canvas.toBlob failed'))
        return
      }
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `wllpr-${format.id}-${formatSeed(seed)}.png`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
      resolve()
    }, 'image/png')
  })
}
