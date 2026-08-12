import { CUSTOM_FORMAT_ID, FORMATS, type Format } from '../lib/formats'

interface Props {
  value: Format['id']
  onChange: (id: Format['id']) => void
}

export function FormatToggle({ value, onChange }: Props) {
  return (
    <label className="relative block">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as Format['id'])}
        aria-label="Select format"
        className="w-full cursor-pointer appearance-none rounded-full border border-edge bg-panel py-2 pl-3.5 pr-9 text-sm font-medium text-text outline-none transition-colors hover:border-edge-strong focus-visible:border-edge-strong"
      >
        {FORMATS.map((format) => (
          <option key={format.id} value={format.id}>
            {format.label}
          </option>
        ))}
        <option value={CUSTOM_FORMAT_ID}>Custom</option>
      </select>
      <svg
        viewBox="0 0 10 6"
        aria-hidden="true"
        className="pointer-events-none absolute right-3.5 top-1/2 h-1.5 w-2.5 -translate-y-1/2 text-btn-text"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M1 1l4 4 4-4" />
      </svg>
    </label>
  )
}
