import type { Mode } from '../lib/generator'

const MODES: { id: Mode; label: string }[] = [
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
]

interface Props {
  value: Mode
  onChange: (mode: Mode) => void
}

export function ModeToggle({ value, onChange }: Props) {
  return (
    <div className="grid grid-cols-2 gap-1 rounded-lg border border-neutral-800 bg-neutral-900 p-1">
      {MODES.map((mode) => (
        <button
          key={mode.id}
          type="button"
          onClick={() => onChange(mode.id)}
          aria-pressed={value === mode.id}
          className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
            value === mode.id
              ? 'bg-neutral-100 text-neutral-950'
              : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          {mode.label}
        </button>
      ))}
    </div>
  )
}
