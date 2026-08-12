import { PALETTES, type Palette } from '../lib/palettes'

interface Props {
  value: Palette['id']
  onChange: (id: Palette['id']) => void
  customColors?: string[]
}

export function PaletteSwatches({ value, onChange, customColors }: Props) {
  const customActive = value === 'custom'
  const customAccents = customColors ? customColors.slice(0, -1) : []

  return (
    <ul className="flex flex-wrap gap-3">
      {PALETTES.map((palette) => (
        <li key={palette.id}>
          <button
            type="button"
            onClick={() => onChange(palette.id)}
            aria-pressed={value === palette.id}
            aria-label={`Palette ${palette.name}`}
            className="group flex flex-col items-center gap-1.5"
          >
            <span
              className={`flex h-9 w-9 overflow-hidden rounded-full border-2 transition-colors ${
                value === palette.id
                  ? 'border-heading'
                  : 'border-edge group-hover:border-edge-strong'
              }`}
            >
              {palette.colors.map((color) => (
                <span key={color} style={{ flex: 1, background: color }} />
              ))}
            </span>
            <span
              className={`text-[10px] font-medium uppercase tracking-wider ${
                value === palette.id ? 'text-text' : 'text-muted'
              }`}
            >
              {palette.name}
            </span>
          </button>
        </li>
      ))}

      {customColors && (
        <li>
          <button
            type="button"
            onClick={() => onChange('custom')}
            aria-pressed={customActive}
            aria-label="Custom palette"
            className="group flex flex-col items-center gap-1.5"
          >
            <span
              className={`flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-dashed transition-colors ${
                customActive
                  ? 'border-heading'
                  : 'border-edge group-hover:border-edge-strong'
              }`}
              style={{
                background: `conic-gradient(from 0deg, ${customAccents.join(', ')})`,
              }}
            >
              <span className="text-sm leading-none text-accent-text drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">
                +
              </span>
            </span>
            <span
              className={`text-[10px] font-medium uppercase tracking-wider ${
                customActive ? 'text-text' : 'text-muted'
              }`}
            >
              Custom
            </span>
          </button>
        </li>
      )}
    </ul>
  )
}
