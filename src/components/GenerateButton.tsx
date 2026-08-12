interface Props {
  onClick: () => void
  className?: string
}

export function GenerateButton({ onClick, className }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center justify-center whitespace-nowrap rounded-full bg-accent-bg px-4 py-2 text-sm font-semibold text-accent-text transition-opacity hover:opacity-85 ${className ?? ''}`}
    >
      <span className="sm:hidden">Generate</span>
      <span className="hidden sm:inline">Generate new</span>
    </button>
  )
}
