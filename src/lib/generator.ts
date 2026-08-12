import { hexToRgb, mix, withAlpha } from './color'
import { circumcenter, delaunayTriangles, type Vec2 } from './delaunay'
import { getNoiseTile } from './noise'
import { createPerlinNoise, fbm2 } from './noise2d'
import type { Palette } from './palettes'
import { mulberry32 } from './rng'

export type Mode = 'dark' | 'light'
export type Style =
  | 'blobs'
  | 'bands'
  | 'arcs'
  | 'dots'
  | 'mesh'
  | 'voronoi'
  | 'halftone'
  | 'noise'
  | 'contours'
  | 'mix'
export type ConcreteStyle = Exclude<Style, 'mix'>

const CONCRETE_STYLES: readonly ConcreteStyle[] = [
  'blobs',
  'bands',
  'arcs',
  'dots',
  'mesh',
  'voronoi',
  'halftone',
  'noise',
  'contours',
]

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v))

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
    case 'mesh':
      drawMesh(ctx, w, h, accents, rand, dark)
      break
    case 'voronoi':
      drawVoronoi(ctx, w, h, accents, rand, dark)
      break
    case 'halftone':
      drawHalftone(ctx, w, h, accents, rand, dark)
      break
    case 'noise':
      drawNoise(ctx, w, h, accents, rand, dark)
      break
    case 'contours':
      drawContours(ctx, w, h, accents, rand, dark)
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

function drawMesh(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  rand: () => number,
  dark: boolean,
): void {
  const n = 18 + Math.floor(rand() * 14)
  const pts: Vec2[] = [
    { x: 0, y: 0 },
    { x: w, y: 0 },
    { x: 0, y: h },
    { x: w, y: h },
  ]
  for (let i = 0; i < n; i++) {
    pts.push({ x: rand() * w, y: rand() * h })
  }
  const tris = delaunayTriangles(pts)
  ctx.lineJoin = 'round'
  for (const [i, j, k] of tris) {
    const a = pts[i]
    const b = pts[j]
    const c = pts[k]
    const color = colors[Math.floor(rand() * colors.length)]
    const alpha = dark ? 0.1 + rand() * 0.22 : 0.14 + rand() * 0.28
    ctx.fillStyle = withAlpha(color, alpha)
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(b.x, b.y)
    ctx.lineTo(c.x, c.y)
    ctx.closePath()
    ctx.fill()
  }
}

function drawVoronoi(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  rand: () => number,
  dark: boolean,
): void {
  const n = 12 + Math.floor(rand() * 10)
  const pts: Vec2[] = [
    { x: 0, y: 0 },
    { x: w, y: 0 },
    { x: 0, y: h },
    { x: w, y: h },
  ]
  for (let i = 0; i < n; i++) {
    pts.push({ x: rand() * w, y: rand() * h })
  }
  const tris = delaunayTriangles(pts)
  const sites = new Map<
    number,
    { x: number; y: number; color: string; alpha: number; centers: Vec2[] }
  >()
  for (let i = 4; i < pts.length; i++) {
    sites.set(i, {
      x: pts[i].x,
      y: pts[i].y,
      color: colors[Math.floor(rand() * colors.length)],
      alpha: dark ? 0.14 + rand() * 0.26 : 0.16 + rand() * 0.3,
      centers: [],
    })
  }
  for (const [i, j, k] of tris) {
    const c = circumcenter(pts[i], pts[j], pts[k])
    for (const idx of [i, j, k]) {
      const site = sites.get(idx)
      if (site) site.centers.push(c)
    }
  }
  for (const site of sites.values()) {
    if (site.centers.length < 3) continue
    site.centers.sort(
      (a, b) =>
        Math.atan2(a.y - site.y, a.x - site.x) - Math.atan2(b.y - site.y, b.x - site.x),
    )
    const poly = clipPolygon(site.centers, 0, 0, w, h)
    if (poly.length < 3) continue
    ctx.fillStyle = withAlpha(site.color, site.alpha)
    ctx.beginPath()
    ctx.moveTo(poly[0].x, poly[0].y)
    for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i].x, poly[i].y)
    ctx.closePath()
    ctx.fill()
  }
}

function clipPolygon(
  poly: Vec2[],
  minX: number,
  minY: number,
  maxX: number,
  maxY: number,
): Vec2[] {
  const clipToLine = (
    pts: Vec2[],
    inside: (p: Vec2) => boolean,
    intersect: (a: Vec2, b: Vec2) => Vec2,
  ): Vec2[] => {
    const out: Vec2[] = []
    for (let i = 0; i < pts.length; i++) {
      const cur = pts[i]
      const prev = pts[(i - 1 + pts.length) % pts.length]
      const curIn = inside(cur)
      const prevIn = inside(prev)
      if (curIn) {
        if (!prevIn) out.push(intersect(prev, cur))
        out.push(cur)
      } else if (prevIn) {
        out.push(intersect(prev, cur))
      }
    }
    return out
  }
  let pts = poly
  pts = clipToLine(
    pts,
    (p) => p.x >= minX,
    (a, b) => ({ x: minX, y: a.y + ((b.y - a.y) * (minX - a.x)) / (b.x - a.x) }),
  )
  pts = clipToLine(
    pts,
    (p) => p.x <= maxX,
    (a, b) => ({ x: maxX, y: a.y + ((b.y - a.y) * (maxX - a.x)) / (b.x - a.x) }),
  )
  pts = clipToLine(
    pts,
    (p) => p.y >= minY,
    (a, b) => ({ x: a.x + ((b.x - a.x) * (minY - a.y)) / (b.y - a.y), y: minY }),
  )
  pts = clipToLine(
    pts,
    (p) => p.y <= maxY,
    (a, b) => ({ x: a.x + ((b.x - a.x) * (maxY - a.y)) / (b.y - a.y), y: maxY }),
  )
  return pts
}

function drawHalftone(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  rand: () => number,
  dark: boolean,
): void {
  const count = 20 + Math.floor(rand() * 14)
  const spacing = w / count
  const rot = (rand() - 0.5) * 0.3
  const margin = spacing * 3
  const iStart = Math.floor(-margin / spacing)
  const iEnd = Math.ceil((w + margin) / spacing)
  const jStart = Math.floor(-margin / spacing)
  const jEnd = Math.ceil((h + margin) / spacing)
  const noise = createPerlinNoise(rand)
  const freq = 2 + rand() * 1.4
  const warp = 0.22 + rand() * 0.18
  const color = colors[Math.floor(rand() * colors.length)]
  const alpha = dark ? 0.5 : 0.38
  const maxR = spacing * 0.42

  ctx.save()
  ctx.translate(w / 2, h / 2)
  ctx.rotate(rot)
  ctx.translate(-w / 2, -h / 2)

  for (let j = jStart; j <= jEnd; j++) {
    for (let i = iStart; i <= iEnd; i++) {
      const x = i * spacing
      const y = (j + (i % 2 ? 0.5 : 0)) * spacing
      const nx = x / w
      const ny = y / h
      const wx = nx * freq + warp * fbm2(noise, nx * freq, ny * freq)
      const wy = ny * freq + warp * fbm2(noise, nx * freq + 9.1, ny * freq + 9.1)
      const v = (fbm2(noise, wx, wy) + 1) / 2
      const r = maxR * (0.08 + 0.92 * v)
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r)
      grad.addColorStop(0, withAlpha(color, alpha))
      grad.addColorStop(1, withAlpha(color, 0))
      ctx.fillStyle = grad
      ctx.fillRect(x - r, y - r, r * 2, r * 2)
    }
  }

  ctx.restore()
}

function drawNoise(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  rand: () => number,
  dark: boolean,
): void {
  const minDim = Math.min(w, h)
  const cols = clamp(Math.round(minDim / 40), 40, 90)
  const rows = Math.max(1, Math.round((h / w) * cols))
  const offscreen = document.createElement('canvas')
  offscreen.width = cols
  offscreen.height = rows
  const nctx = offscreen.getContext('2d')
  if (!nctx) return
  const img = nctx.createImageData(cols, rows)
  const data = img.data
  const noise = createPerlinNoise(rand)
  const freq = 2 + rand() * 1.5
  const warp = 0.24 + rand() * 0.2
  const cA = hexToRgb(colors[Math.floor(rand() * colors.length)])
  const cB = hexToRgb(colors[Math.floor(rand() * colors.length)])
  const alphaA = dark ? 0.5 : 0.36
  const alphaB = dark ? 0.16 : 0.1
  let idx = 0
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const nx = (i + 0.5) / cols
      const ny = (j + 0.5) / rows
      const wx = nx * freq + warp * fbm2(noise, nx * freq, ny * freq)
      const wy = ny * freq + warp * fbm2(noise, nx * freq + 5.7, ny * freq + 5.7)
      const v = (fbm2(noise, wx, wy) + 1) / 2
      data[idx] = cA.r + (cB.r - cA.r) * v
      data[idx + 1] = cA.g + (cB.g - cA.g) * v
      data[idx + 2] = cA.b + (cB.b - cA.b) * v
      data[idx + 3] = Math.round(255 * (alphaB + (alphaA - alphaB) * v))
      idx += 4
    }
  }
  nctx.putImageData(img, 0, 0)
  ctx.imageSmoothingEnabled = true
  ctx.drawImage(offscreen, 0, 0, w, h)
}

function drawContours(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  rand: () => number,
  dark: boolean,
): void {
  const minDim = Math.min(w, h)
  const cols = clamp(Math.round(minDim / 48), 40, 110)
  const rows = Math.max(1, Math.round((h / w) * cols))
  const cellW = w / cols
  const cellH = h / rows
  const noise = createPerlinNoise(rand)
  const freq = 2.2 + rand() * 1.6
  const levels = 5 + Math.floor(rand() * 3)
  const start = -0.7
  const step = 1.4 / levels
  const lineWidth = Math.max(1, minDim * 0.0016)

  ctx.lineWidth = lineWidth
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  const field: number[][] = []
  for (let j = 0; j <= rows; j++) {
    const row: number[] = []
    for (let i = 0; i <= cols; i++) {
      row.push(fbm2(noise, (i / cols) * freq, (j / rows) * freq))
    }
    field.push(row)
  }

  for (let l = 0; l < levels; l++) {
    const level = start + step * l
    const color = colors[Math.floor(rand() * colors.length)]
    const alpha = Math.min(dark ? 0.16 + l * 0.03 : 0.14 + l * 0.03, dark ? 0.4 : 0.34)
    ctx.strokeStyle = withAlpha(color, alpha)
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const v00 = field[j][i]
        const v10 = field[j][i + 1]
        const v11 = field[j + 1][i + 1]
        const v01 = field[j + 1][i]
        const px0 = i * cellW
        const py0 = j * cellH
        const px1 = (i + 1) * cellW
        const py1 = (j + 1) * cellH
        const crosses: Vec2[] = []
        if ((v00 - level) * (v10 - level) < 0) {
          const t = (level - v00) / (v10 - v00)
          crosses.push({ x: px0 + (px1 - px0) * t, y: py0 })
        }
        if ((v10 - level) * (v11 - level) < 0) {
          const t = (level - v10) / (v11 - v10)
          crosses.push({ x: px1, y: py0 + (py1 - py0) * t })
        }
        if ((v11 - level) * (v01 - level) < 0) {
          const t = (level - v11) / (v01 - v11)
          crosses.push({ x: px0 + (px1 - px0) * t, y: py1 })
        }
        if ((v01 - level) * (v00 - level) < 0) {
          const t = (level - v01) / (v00 - v01)
          crosses.push({ x: px0, y: py0 + (py1 - py0) * t })
        }
        if (crosses.length >= 2) {
          ctx.beginPath()
          ctx.moveTo(crosses[0].x, crosses[0].y)
          ctx.lineTo(crosses[1].x, crosses[1].y)
          ctx.stroke()
        }
      }
    }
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
