interface Props {
  onClick: () => void
  disabled?: boolean
  className?: string
}

export function DownloadButton({ onClick, disabled = false, className }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center whitespace-nowrap rounded-full border border-edge-soft px-4 py-2 text-sm font-semibold text-text transition-colors hover:border-edge-strong hover:text-text-hover disabled:cursor-not-allowed disabled:opacity-50 ${className ?? ''}`}
    >
      {disabled ? (
        'Rendering…'
      ) : (
        <>
          <span className="sm:hidden">Download</span>
          <span className="hidden sm:inline">Download wallpaper</span>
        </>
      )}
    </button>
  )
}
