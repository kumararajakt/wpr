import { formatSeed } from '../lib/seed'

export function SeedDisplay({ seed }: { seed: number }) {
  return (
    <div>
      <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">
        Seed
      </span>
      <p className="font-mono text-2xl font-semibold tracking-wider text-neutral-100">
        {formatSeed(seed)}
      </p>
    </div>
  )
}
