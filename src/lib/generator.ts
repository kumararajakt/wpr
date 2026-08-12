import { mix, withAlpha } from './color'
import { getNoiseTile } from './noise'
import type { Palette } from './palettes'
import { mulberry32 } from './rng'

export type Mode = 'escuro' | 'claro'

/**
 * Pure render pipeline, normalized (0–1) blob coordinates so the same call
 * produces an identical composition at preview or full export resolution.
 */
export function drawWallpaper(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  palette: Palette,
  mode: Mode,
  seed: number,
): void {
  const rand = mulberry32(seed)
  const dark = mode === 'escuro'
  const base = palette.colors[3]

  // 1. Base gradient background
  const bgTop = dark ? mix(base, '#000000', 0.25) : mix(base, '#ffffff', 0.9)
  const bgBottom = dark ? mix(base, '#000000', 0.6) : mix(base, '#ffffff', 0.75)
  const bg = ctx.createLinearGradient(0, 0, 0, h)
  bg.addColorStop(0, bgTop)
  bg.addColorStop(1, bgBottom)
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  // 2. Radial-gradient blobs
  ctx.globalCompositeOperation = dark ? 'screen' : 'multiply'
  const blobColors = palette.colors.slice(0, 3)
  const count = 5 + Math.floor(rand() * 2)
  for (let i = 0; i < count; i++) {
    const cx = (0.1 + rand() * 0.8) * w
    const cy = (0.1 + rand() * 0.8) * h
    const radius = (0.25 + rand() * 0.55) * Math.min(w, h)
    const color = blobColors[Math.floor(rand() * blobColors.length)]
    const alpha = dark ? 0.12 + rand() * 0.28 : 0.18 + rand() * 0.32
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius)
    grad.addColorStop(0, withAlpha(color, alpha))
    grad.addColorStop(1, withAlpha(color, 0))
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
  }
  ctx.globalCompositeOperation = 'source-over'

  // 3. Radial vignette (stronger in dark mode)
  const vx = w / 2
  const vy = h / 2
  const vAlpha = dark ? 0.55 : 0.3
  const vignette = ctx.createRadialGradient(vx, vy, 0, vx, vy, Math.max(w, h) * 0.75)
  vignette.addColorStop(0, 'rgba(0,0,0,0)')
  vignette.addColorStop(0.65, 'rgba(0,0,0,0)')
  vignette.addColorStop(1, `rgba(0,0,0,${vAlpha})`)
  ctx.fillStyle = vignette
  ctx.fillRect(0, 0, w, h)

  // 4. Noise/grain overlay
  const pattern = ctx.createPattern(getNoiseTile(), 'repeat')
  if (pattern) {
    ctx.globalCompositeOperation = dark ? 'overlay' : 'soft-light'
    ctx.globalAlpha = dark ? 0.06 : 0.045
    ctx.fillStyle = pattern
    ctx.fillRect(0, 0, w, h)
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
  }
}
