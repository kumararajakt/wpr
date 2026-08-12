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
    <div className="grid grid-cols-2 gap-1 rounded-lg border border-edge bg-panel p-1">
      {MODES.map((mode) => (
        <button
          key={mode.id}
          type="button"
          onClick={() => onChange(mode.id)}
          aria-pressed={value === mode.id}
          className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
            value === mode.id
              ? 'bg-accent-bg text-accent-text'
              : 'text-btn-text hover:text-text'
          }`}
        >
          {mode.label}
        </button>
      ))}
    </div>
  )
}
