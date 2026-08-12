import type { ReactNode } from 'react'
import type { Format } from '../lib/formats'
import type { Mode, Style } from '../lib/generator'
import type { Palette } from '../lib/palettes'
import { formatSeed } from '../lib/seed'

interface Props {
  format: Format
  palette: Palette
  mode: Mode
  style: Style
  seed: number
  children: ReactNode
}

function PerfLine() {
  return (
    <div className="relative my-4">
      <div className="border-t-2 border-dashed border-edge" />
      <span className="absolute -left-2.5 -top-[13px] h-6 w-6 rounded-full bg-bg" />
      <span className="absolute -right-2.5 -top-[13px] h-6 w-6 rounded-full bg-bg" />
    </div>
  )
}

export function ControlTicket({ format, palette, mode, style, seed, children }: Props) {
  return (
    <aside className="rounded-2xl border border-edge bg-panel p-5 shadow-[0_4px_12px_rgba(0,0,0,0.1)]">
      <header className="mb-5 flex items-baseline justify-between">
        <h2 className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted">
          Controls
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-widest text-faint">
          WLLPR / LAB
        </span>
      </header>

      {children}

      <PerfLine />

      <footer>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-widest text-muted">
              Resolution
            </dt>
            <dd className="font-mono text-xs text-text">
              {format.w}×{format.h}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-widest text-muted">
              Palette
            </dt>
            <dd className="font-mono text-xs text-text">{palette.name}</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-widest text-muted">
              Mode
            </dt>
            <dd className="font-mono text-xs capitalize text-text">{mode}</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-widest text-muted">
              Style
            </dt>
            <dd className="font-mono text-xs capitalize text-text">{style}</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-widest text-muted">
              Seed
            </dt>
            <dd className="font-mono text-xs text-text">{formatSeed(seed)}</dd>
          </div>
        </dl>
      </footer>
    </aside>
  )
}
