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
    <ul className="flex flex-wrap gap-4">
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
              className={`h-11 w-11 rounded-full border-2 transition-colors ${
                value === palette.id
                  ? 'border-neutral-100'
                  : 'border-neutral-700 group-hover:border-neutral-500'
              }`}
              style={{
                background: `linear-gradient(135deg, ${palette.colors[0]}, ${palette.colors[1]})`,
              }}
            />
            <span
              className={`text-[10px] font-medium uppercase tracking-wider ${
                value === palette.id ? 'text-neutral-200' : 'text-neutral-500'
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
              className={`flex h-11 w-11 items-center justify-center rounded-full border-2 border-dashed transition-colors ${
                customActive
                  ? 'border-neutral-100'
                  : 'border-neutral-700 group-hover:border-neutral-500'
              }`}
              style={{
                background: `conic-gradient(from 0deg, ${customAccents.join(', ')})`,
              }}
            >
              <span className="text-sm leading-none text-neutral-950">+</span>
            </span>
            <span
              className={`text-[10px] font-medium uppercase tracking-wider ${
                customActive ? 'text-neutral-200' : 'text-neutral-500'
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
