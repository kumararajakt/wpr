import { useEffect, useRef } from 'react'
import type { Format } from '../lib/formats'
import { drawWallpaper, type Mode } from '../lib/generator'
import type { Palette } from '../lib/palettes'

export interface HistoryEntry {
  seed: number
  palette: Palette
  mode: Mode
  format: Format
}

interface Props {
  history: HistoryEntry[]
  onSelect: (entry: HistoryEntry) => void
}

const THUMB_MAX = 88

function Thumb({ entry }: { entry: HistoryEntry }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ratio = entry.format.h / entry.format.w
    const tw = ratio > 1 ? Math.round(THUMB_MAX / ratio) : THUMB_MAX
    const th = ratio > 1 ? THUMB_MAX : Math.round(THUMB_MAX * ratio)

    const dpr = window.devicePixelRatio || 1
    canvas.width = Math.max(1, Math.round(tw * dpr))
    canvas.height = Math.max(1, Math.round(th * dpr))
    canvas.style.width = `${tw}px`
    canvas.style.height = `${th}px`

    const ctx = canvas.getContext('2d')
    if (ctx) drawWallpaper(ctx, canvas.width, canvas.height, entry.palette, entry.mode, entry.seed)
  }, [entry])

  return (
    <canvas
      ref={canvasRef}
      className="block rounded-md ring-1 ring-neutral-800 transition-shadow group-hover:ring-neutral-500"
    />
  )
}

export function HistoryStrip({ history, onSelect }: Props) {
  return (
    <section>
      <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">
        Recent
      </span>
      <div className="mt-2 flex gap-3 overflow-x-auto pb-2">
        {history.map((entry, i) => (
          <button
            key={`${entry.seed}-${i}`}
            type="button"
            onClick={() => onSelect(entry)}
            aria-label={`Restore seed ${entry.seed}`}
            className="group shrink-0 rounded-md"
          >
            <Thumb entry={entry} />
          </button>
        ))}
      </div>
    </section>
  )
}
