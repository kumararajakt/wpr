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
      className="w-full rounded-lg border border-neutral-700 px-4 py-2.5 text-sm font-semibold text-neutral-200 transition-colors hover:border-neutral-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
    >
      {disabled ? 'Rendering…' : 'Download wallpaper'}
    </button>
  )
}
