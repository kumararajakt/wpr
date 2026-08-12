import type { Style } from '../lib/generator'

const STYLES: { id: Style; label: string }[] = [
  { id: 'blobs', label: 'Blobs' },
  { id: 'bands', label: 'Bands' },
  { id: 'arcs', label: 'Arcs' },
  { id: 'dots', label: 'Dots' },
  { id: 'mesh', label: 'Mesh' },
  { id: 'voronoi', label: 'Voronoi' },
  { id: 'halftone', label: 'Halftone' },
  { id: 'noise', label: 'Noise' },
  { id: 'contours', label: 'Contours' },
  { id: 'mix', label: 'Mix — random on each generate' },
]

interface Props {
  value: Style
  onChange: (style: Style) => void
}

export function StyleToggle({ value, onChange }: Props) {
  return (
    <label className="relative block">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as Style)}
        aria-label="Select style"
        className="w-full cursor-pointer appearance-none rounded-full border border-edge bg-panel py-2 pl-3.5 pr-9 text-sm font-medium text-text outline-none transition-colors hover:border-edge-strong focus-visible:border-edge-strong"
      >
        {STYLES.map((style) => (
          <option key={style.id} value={style.id}>
            {style.label}
          </option>
        ))}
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
