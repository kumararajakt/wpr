interface Props {
  active: boolean
  onClick: () => void
}

export function FavoriteButton({ active, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label="Toggle favorite"
      className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-neutral-800 px-4 py-2 text-xs font-medium text-neutral-400 transition-colors hover:border-neutral-600 hover:text-neutral-200"
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className={`h-4 w-4 ${
          active ? 'fill-amber-400 stroke-amber-400' : 'fill-none stroke-neutral-400'
        }`}
        strokeWidth="1.5"
        strokeLinejoin="round"
      >
        <path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 16.9l-6.1 3.5 1.5-6.8L2.2 9l6.9-.7L12 2z" />
      </svg>
      {active ? 'Saved' : 'Save'}
    </button>
  )
}
