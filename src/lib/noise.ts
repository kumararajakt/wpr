import { mulberry32 } from './rng'

let cachedTile: HTMLCanvasElement | null = null

/**
 * A single 256×256 grayscale noise tile, generated once and reused for every
 * frame and export. Grain cells are 1 device pixel, so the pattern is applied
 * at natural size via ctx.createPattern(tile, 'repeat').
 */
export function getNoiseTile(): HTMLCanvasElement {
  if (cachedTile) return cachedTile

  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2d context unavailable')

  const rand = mulberry32(0x9e3779b9)
  const image = ctx.createImageData(size, size)
  const data = image.data
  for (let i = 0; i < data.length; i += 4) {
    const v = Math.floor(rand() * 256)
    data[i] = v
    data[i + 1] = v
    data[i + 2] = v
    data[i + 3] = 255
  }
  ctx.putImageData(image, 0, 0)

  cachedTile = canvas
  return canvas
}
