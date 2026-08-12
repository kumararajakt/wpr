import { useEffect, useRef } from 'react'
import type { Format } from '../lib/formats'
import { drawWallpaper, type Mode, type Style } from '../lib/generator'
import type { Palette } from '../lib/palettes'

interface Props {
  format: Format
  palette: Palette
  mode: Mode
  style: Style
  seed: number
}

/** Cap on intrinsic pixel width so preview re-renders stay fast. */
const MAX_INT_WIDTH = 1280
/** Cap on displayed width in CSS px. */
const MAX_DISPLAY_WIDTH = 960

export function WallpaperCanvas({ format, palette, mode, style, seed }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    let raf = 0

    const render = () => {
      raf = 0
      const dpr = window.devicePixelRatio || 1
      const rect = container.getBoundingClientRect()
      const availW = Math.max(rect.width, 1)
      const displayW = Math.min(availW, MAX_DISPLAY_WIDTH)
      let intW = displayW * dpr
      if (intW > MAX_INT_WIDTH) intW = MAX_INT_WIDTH

      const cssW = intW / dpr
      const cssH = cssW * (format.h / format.w)
      canvas.style.width = `${cssW}px`
      canvas.style.height = `${cssH}px`
      canvas.width = Math.max(1, Math.round(intW))
      canvas.height = Math.max(1, Math.round(intW * (format.h / format.w)))

      const ctx = canvas.getContext('2d')
      if (ctx) drawWallpaper(ctx, canvas.width, canvas.height, palette, mode, seed, style)
    }

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(render)
    }

    schedule()

    const observer = new ResizeObserver(schedule)
    observer.observe(container)
    return () => {
      observer.disconnect()
      if (raf) cancelAnimationFrame(raf)
    }
  }, [format, palette, mode, style, seed])

  return (
    <div ref={containerRef} className="flex min-h-0 w-full items-center justify-center">
      <canvas
        ref={canvasRef}
        className="block max-w-full rounded-lg shadow-2xl shadow-black/50 ring-1 ring-neutral-800"
      />
    </div>
  )
}
