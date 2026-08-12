const MIN = 100
const MAX = 8192

interface Props {
  width: number
  height: number
  onChange: (w: number, h: number) => void
}

function clamp(n: number): number {
  return Math.min(MAX, Math.max(MIN, Math.round(n)))
}

export function CustomSizeEditor({ width, height, onChange }: Props) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <label className="block rounded-lg border border-neutral-800 bg-neutral-950 p-2">
        <span className="block text-[9px] font-medium uppercase tracking-wider text-neutral-500">
          Width px
        </span>
        <input
          type="number"
          min={MIN}
          max={MAX}
          value={width}
          onChange={(e) => onChange(clamp(Number(e.target.value) || 0), height)}
          aria-label="Custom width in pixels"
          className="w-full bg-transparent font-mono text-sm text-neutral-200 outline-none"
        />
      </label>
      <label className="block rounded-lg border border-neutral-800 bg-neutral-950 p-2">
        <span className="block text-[9px] font-medium uppercase tracking-wider text-neutral-500">
          Height px
        </span>
        <input
          type="number"
          min={MIN}
          max={MAX}
          value={height}
          onChange={(e) => onChange(width, clamp(Number(e.target.value) || 0))}
          aria-label="Custom height in pixels"
          className="w-full bg-transparent font-mono text-sm text-neutral-200 outline-none"
        />
      </label>
    </div>
  )
}
