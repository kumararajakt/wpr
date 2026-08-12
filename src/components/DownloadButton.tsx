interface Props {
  onClick: () => void
  disabled?: boolean
}

export function DownloadButton({ onClick, disabled = false }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="w-full rounded-lg border border-edge-soft px-4 py-2.5 text-sm font-semibold text-text transition-colors hover:border-edge-strong hover:text-text-hover disabled:cursor-not-allowed disabled:opacity-50"
    >
      {disabled ? 'Rendering…' : 'Download wallpaper'}
    </button>
  )
}
