export function randomSeed(): number {
  return Math.floor(Math.random() * 10000)
}

export function formatSeed(seed: number): string {
  return String(seed).padStart(4, '0')
}
