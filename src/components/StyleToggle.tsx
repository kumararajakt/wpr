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
    <div className="grid grid-cols-2 gap-1 rounded-full border border-edge bg-panel p-1">
      {STYLES.map((style) => (
        <button
          key={style.id}
          type="button"
          onClick={() => onChange(style.id)}
          aria-pressed={value === style.id}
          className={`rounded-full px-3 py-2 text-sm font-medium transition-colors ${
            value === style.id
              ? 'bg-accent-bg text-accent-text'
              : 'text-btn-text hover:text-text'
          } ${style.id === 'mix' ? 'col-span-2' : ''}`}
        >
          {style.label}
        </button>
      ))}
    </div>
  )
}
