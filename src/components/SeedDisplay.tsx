import { formatSeed } from '../lib/seed'

export function SeedDisplay({ seed }: { seed: number }) {
  return (
    <div>
      <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
        Seed
      </span>
      <p className="font-mono text-2xl font-semibold tracking-wider text-heading">
        {formatSeed(seed)}
      </p>
    </div>
  )
}
