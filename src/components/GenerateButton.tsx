export function GenerateButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-lg bg-accent-bg px-4 py-2.5 text-sm font-semibold text-accent-text transition-colors hover:bg-accent-bg-hover"
    >
      Generate new
    </button>
  )
}
