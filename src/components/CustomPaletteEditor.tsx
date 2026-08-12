const LABELS = ['Blob A', 'Blob B', 'Mid', 'Base']

interface Props {
  colors: [string, string, string, string]
  onChange: (colors: [string, string, string, string]) => void
}

export function CustomPaletteEditor({ colors, onChange }: Props) {
  const setColor = (index: number, value: string) => {
    const next = [...colors] as [string, string, string, string]
    next[index] = value
    onChange(next)
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      {colors.map((color, i) => (
        <label
          key={LABELS[i]}
          className="flex items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-950 p-2"
        >
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(i, e.target.value)}
            aria-label={`${LABELS[i]} color`}
            className="h-7 w-7 cursor-pointer border-0 bg-transparent p-0"
          />
          <span className="min-w-0">
            <span className="block text-[9px] font-medium uppercase tracking-wider text-neutral-500">
              {LABELS[i]}
            </span>
            <span className="block font-mono text-xs text-neutral-200">{color}</span>
          </span>
        </label>
      ))}
    </div>
  )
}
