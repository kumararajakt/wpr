import { CUSTOM_FORMAT_ID, FORMATS, type Format } from '../lib/formats'

interface Props {
  value: Format['id']
  onChange: (id: Format['id']) => void
}

export function FormatToggle({ value, onChange }: Props) {
  const renderOption = (id: Format['id'], label: string) => (
    <button
      key={id}
      type="button"
      onClick={() => onChange(id)}
      aria-pressed={value === id}
      className={`rounded-full px-3 py-2 text-sm font-medium transition-colors ${
        value === id
          ? 'bg-accent-bg text-accent-text'
          : 'text-btn-text hover:text-text'
      }`}
    >
      {label}
    </button>
  )

  return (
    <div className="grid grid-cols-2 gap-1 rounded-full border border-edge bg-panel p-1">
      {FORMATS.map((format) => renderOption(format.id, format.label))}
      {renderOption(CUSTOM_FORMAT_ID, 'Custom')}
    </div>
  )
}
