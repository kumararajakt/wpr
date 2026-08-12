import { mix, withAlpha } from './color'
import { getNoiseTile } from './noise'
import type { Palette } from './palettes'
import { mulberry32 } from './rng'

export type Mode = 'dark' | 'light'
export type Style = 'blobs' | 'bands' | 'arcs' | 'dots' | 'mix'
export type ConcreteStyle = Exclude<Style, 'mix'>

const CONCRETE_STYLES: readonly ConcreteStyle[] = ['blobs', 'bands', 'arcs', 'dots']

/**
 * `mix` picks a concrete style deterministically from the seed, so every render
 * for a given seed (preview, export, thumbnail) resolves to the same style, and
 * generating a new seed yields a new random style ("surprise me").
 */
export function resolveStyle(seed: number, style: Style): ConcreteStyle {
  if (style !== 'mix') return style
  const rand = mulberry32(seed)
  return CONCRETE_STYLES[Math.floor(rand() * CONCRETE_STYLES.length)]
}

/**
 * Pure render pipeline. All coordinates are normalized (0–1) or proportional to
 * w/h, so the same call produces an identical composition at preview or full
 * export resolution. Shared by every style: base gradient → style layer →
 * vignette → grain.
 */
export function drawWallpaper(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  palette: Palette,
  mode: Mode,
  seed: number,
  style: Style = 'blobs',
): void {
  const rand = mulberry32(seed)
  const dark = mode === 'dark'
  const blend = dark ? 'screen' : 'multiply'
  const accents = palette.colors.slice(0, -1)
  const base = palette.colors.at(-1) ?? '#000000'

  drawBase(ctx, w, h, dark, base)

  const resolved = resolveStyle(seed, style)
  ctx.globalCompositeOperation = blend
  switch (resolved) {
    case 'bands':
      drawBands(ctx, w, h, accents, rand, dark)
      break
    case 'arcs':
      drawArcs(ctx, w, h, accents, rand, dark)
      break
    case 'dots':
      drawDots(ctx, w, h, accents, rand, dark)
      break
    default:
      drawBlobs(ctx, w, h, accents, rand, dark)
  }
  ctx.globalCompositeOperation = 'source-over'

  drawVignette(ctx, w, h, dark)
  drawGrain(ctx, w, h, dark)
}

function drawBase(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  dark: boolean,
  base: string,
): void {
  const bgTop = dark ? mix(base, '#000000', 0.25) : mix(base, '#ffffff', 0.9)
  const bgBottom = dark ? mix(base, '#000000', 0.6) : mix(base, '#ffffff', 0.75)
  const bg = ctx.createLinearGradient(0, 0, 0, h)
  bg.addColorStop(0, bgTop)
  bg.addColorStop(1, bgBottom)
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)
}

function drawBlobs(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  rand: () => number,
  dark: boolean,
): void {
  const count = 5 + Math.floor(rand() * 2)
  for (let i = 0; i < count; i++) {
    const cx = (0.1 + rand() * 0.8) * w
    const cy = (0.1 + rand() * 0.8) * h
    const radius = (0.25 + rand() * 0.55) * Math.min(w, h)
    const color = colors[Math.floor(rand() * colors.length)]
    const alpha = dark ? 0.12 + rand() * 0.28 : 0.18 + rand() * 0.32
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius)
    grad.addColorStop(0, withAlpha(color, alpha))
    grad.addColorStop(1, withAlpha(color, 0))
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
  }
}

function drawBands(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  rand: () => number,
  dark: boolean,
): void {
  const angle = -0.3 + rand() * 0.6
  const count = 6 + Math.floor(rand() * 4)
  const diag = Math.hypot(w, h)
  const bandH = (diag * 1.2) / count
  const pad = diag * 0.2

  ctx.save()
  ctx.translate(w / 2, h / 2)
  ctx.rotate(angle)
  ctx.translate(-w / 2, -h / 2)

  for (let i = -1; i <= count; i++) {
    const color = colors[Math.floor(rand() * colors.length)]
    const alpha = dark ? 0.1 + rand() * 0.22 : 0.14 + rand() * 0.26
    const y = i * bandH - pad
    const grad = ctx.createLinearGradient(0, y, 0, y + bandH)
    grad.addColorStop(0, withAlpha(color, alpha * 0.55))
    grad.addColorStop(0.5, withAlpha(color, alpha))
    grad.addColorStop(1, withAlpha(color, alpha * 0.55))
    ctx.fillStyle = grad
    ctx.fillRect(-pad, y, w + pad * 2, bandH + 1)
  }

  ctx.restore()
}

function drawArcs(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  rand: () => number,
  dark: boolean,
): void {
  const cx = w * (0.25 + rand() * 0.5)
  const cy = h * (0.25 + rand() * 0.5)
  const maxR = Math.hypot(w, h) * 0.75
  const count = 4 + Math.floor(rand() * 3)

  for (let i = 0; i < count; i++) {
    const rIn = (maxR * i) / count
    const rOut = (maxR * (i + 1)) / count
    const ox = (rand() - 0.5) * w * 0.08
    const oy = (rand() - 0.5) * h * 0.08
    const color = colors[Math.floor(rand() * colors.length)]
    const alpha = dark ? 0.1 + rand() * 0.2 : 0.14 + rand() * 0.24
    const grad = ctx.createRadialGradient(cx + ox, cy + oy, rIn, cx + ox, cy + oy, rOut)
    grad.addColorStop(0, withAlpha(color, alpha))
    grad.addColorStop(1, withAlpha(color, 0))
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
  }
}

function drawDots(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  rand: () => number,
  dark: boolean,
): void {
  const count = 40 + Math.floor(rand() * 50)
  const minDim = Math.min(w, h)

  for (let i = 0; i < count; i++) {
    const cx = (0.05 + rand() * 0.9) * w
    const cy = (0.05 + rand() * 0.9) * h
    const radius = (0.008 + rand() * 0.035) * minDim
    const color = colors[Math.floor(rand() * colors.length)]
    const alpha = dark ? 0.4 + rand() * 0.4 : 0.3 + rand() * 0.4
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius)
    grad.addColorStop(0, withAlpha(color, alpha))
    grad.addColorStop(1, withAlpha(color, 0))
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
  }
}

function drawVignette(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  dark: boolean,
): void {
  const vx = w / 2
  const vy = h / 2
  const vAlpha = dark ? 0.55 : 0.3
  const vignette = ctx.createRadialGradient(vx, vy, 0, vx, vy, Math.max(w, h) * 0.75)
  vignette.addColorStop(0, 'rgba(0,0,0,0)')
  vignette.addColorStop(0.65, 'rgba(0,0,0,0)')
  vignette.addColorStop(1, `rgba(0,0,0,${vAlpha})`)
  ctx.fillStyle = vignette
  ctx.fillRect(0, 0, w, h)
}

function drawGrain(ctx: CanvasRenderingContext2D, w: number, h: number, dark: boolean): void {
  const pattern = ctx.createPattern(getNoiseTile(), 'repeat')
  if (!pattern) return
  ctx.globalCompositeOperation = dark ? 'overlay' : 'soft-light'
  ctx.globalAlpha = dark ? 0.06 : 0.045
  ctx.fillStyle = pattern
  ctx.fillRect(0, 0, w, h)
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
}
