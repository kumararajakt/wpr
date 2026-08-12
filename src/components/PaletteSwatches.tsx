import { PALETTES, type Palette } from '../lib/palettes'

interface Props {
  value: Palette['id']
  onChange: (id: Palette['id']) => void
}

export function PaletteSwatches({ value, onChange }: Props) {
  return (
    <ul className="flex gap-4">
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
    </ul>
  )
}
