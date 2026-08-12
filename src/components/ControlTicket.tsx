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
      <div className="border-t-2 border-dashed border-neutral-800" />
      <span className="absolute -left-2.5 -top-[13px] h-6 w-6 rounded-full bg-neutral-950" />
      <span className="absolute -right-2.5 -top-[13px] h-6 w-6 rounded-full bg-neutral-950" />
    </div>
  )
}

export function ControlTicket({ format, palette, mode, style, seed, children }: Props) {
  return (
    <aside className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5 shadow-xl shadow-black/40">
      <header className="mb-5 flex items-baseline justify-between">
        <h2 className="font-mono text-[10px] font-semibold uppercase tracking-widest text-neutral-500">
          Controls
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-600">
          WLLPR / LAB
        </span>
      </header>

      {children}

      <PerfLine />

      <footer>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">
              Resolution
            </dt>
            <dd className="font-mono text-xs text-neutral-200">
              {format.w}×{format.h}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">
              Palette
            </dt>
            <dd className="font-mono text-xs text-neutral-200">{palette.name}</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">
              Mode
            </dt>
            <dd className="font-mono text-xs capitalize text-neutral-200">{mode}</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">
              Style
            </dt>
            <dd className="font-mono text-xs capitalize text-neutral-200">{style}</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">
              Seed
            </dt>
            <dd className="font-mono text-xs text-neutral-200">{formatSeed(seed)}</dd>
          </div>
        </dl>
      </footer>
    </aside>
  )
}
