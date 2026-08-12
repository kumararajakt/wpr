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
      className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
        value === id
          ? 'bg-neutral-100 text-neutral-950'
          : 'text-neutral-400 hover:text-neutral-200'
      }`}
    >
      {label}
    </button>
  )

  return (
    <div className="grid grid-cols-2 gap-1 rounded-lg border border-neutral-800 bg-neutral-900 p-1">
      {FORMATS.map((format) => renderOption(format.id, format.label))}
      {renderOption(CUSTOM_FORMAT_ID, 'Custom')}
    </div>
  )
}
