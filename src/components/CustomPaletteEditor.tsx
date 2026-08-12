import { MAX_ACCENTS, MIN_ACCENTS } from '../lib/palettes'

interface Props {
  colors: string[]
  onChange: (colors: string[]) => void
}

function ColorRow({
  label,
  color,
  removable,
  onColor,
  onRemove,
}: {
  label: string
  color: string
  removable: boolean
  onColor: (value: string) => void
  onRemove: () => void
}) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-950 p-2">
      <input
        type="color"
        value={color}
        onChange={(e) => onColor(e.target.value)}
        aria-label={`${label} color`}
        className="h-7 w-7 cursor-pointer shrink-0 border-0 bg-transparent p-0"
      />
      <span className="min-w-0 flex-1">
        <span className="block text-[9px] font-medium uppercase tracking-wider text-neutral-500">
          {label}
        </span>
        <span className="block font-mono text-xs text-neutral-200">{color}</span>
      </span>
      {removable && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${label} color`}
          className="shrink-0 text-neutral-600 transition-colors hover:text-neutral-300"
        >
          ×
        </button>
      )}
    </div>
  )
}

export function CustomPaletteEditor({ colors, onChange }: Props) {
  const accents = colors.slice(0, -1)
  const base = colors.at(-1) ?? '#111827'

  const setColor = (index: number, value: string) => {
    const next = [...colors]
    next[index] = value
    onChange(next)
  }

  const addAccent = () => {
    if (accents.length >= MAX_ACCENTS) return
    onChange([...accents, '#ffffff', base])
  }

  const removeAccent = (index: number) => {
    if (accents.length <= MIN_ACCENTS) return
    onChange(accents.filter((_, i) => i !== index).concat(base))
  }

  return (
    <div className="space-y-3">
      <div>
        <span className="mb-1.5 block text-[9px] font-medium uppercase tracking-wider text-neutral-500">
          Accents
        </span>
        <div className="grid grid-cols-2 gap-2">
          {accents.map((color, i) => (
            <ColorRow
              key={i}
              label={`Accent ${i + 1}`}
              color={color}
              removable={accents.length > MIN_ACCENTS}
              onColor={(value) => setColor(i, value)}
              onRemove={() => removeAccent(i)}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={addAccent}
          disabled={accents.length >= MAX_ACCENTS}
          className="mt-2 w-full rounded-lg border border-dashed border-neutral-800 px-3 py-1.5 text-xs font-medium text-neutral-400 transition-colors hover:border-neutral-600 hover:text-neutral-200 disabled:cursor-not-allowed disabled:opacity-40"
        >
          + Add accent
        </button>
      </div>

      <div>
        <span className="mb-1.5 block text-[9px] font-medium uppercase tracking-wider text-neutral-500">
          Base
        </span>
        <ColorRow
          label="Background"
          color={base}
          removable={false}
          onColor={(value) => setColor(colors.length - 1, value)}
          onRemove={() => {}}
        />
      </div>
    </div>
  )
}
