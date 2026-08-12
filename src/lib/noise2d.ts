export type Noise2D = (x: number, y: number) => number

const SIZE = 256

export function createPerlinNoise(rand: () => number): Noise2D {
  const p = new Uint8Array(SIZE)
  for (let i = 0; i < SIZE; i++) p[i] = i
  for (let i = SIZE - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    const t = p[i]
    p[i] = p[j]
    p[j] = t
  }
  const perm = new Uint8Array(SIZE * 2)
  for (let i = 0; i < SIZE * 2; i++) perm[i] = p[i & (SIZE - 1)]

  const fade = (t: number): number => t * t * t * (t * (t * 6 - 15) + 10)
  const grad = (hash: number, x: number, y: number): number => {
    switch (hash & 3) {
      case 0:
        return x + y
      case 1:
        return -x + y
      case 2:
        return x - y
      default:
        return -x - y
    }
  }

  return (x: number, y: number): number => {
    const x0 = Math.floor(x)
    const y0 = Math.floor(y)
    const xi = x0 & (SIZE - 1)
    const yi = y0 & (SIZE - 1)
    const xf = x - x0
    const yf = y - y0
    const u = fade(xf)
    const v = fade(yf)
    const aa = perm[perm[xi] + yi]
    const ab = perm[perm[xi] + yi + 1]
    const ba = perm[perm[xi + 1] + yi]
    const bb = perm[perm[xi + 1] + yi + 1]
    const x1 = grad(aa, xf, yf) + (grad(ba, xf - 1, yf) - grad(aa, xf, yf)) * u
    const x2 = grad(ab, xf, yf - 1) + (grad(bb, xf - 1, yf - 1) - grad(ab, xf, yf - 1)) * u
    return x1 + (x2 - x1) * v
  }
}

export function fbm2(noise: Noise2D, x: number, y: number, octaves = 4): number {
  let total = 0
  let amplitude = 1
  let frequency = 1
  let max = 0
  for (let i = 0; i < octaves; i++) {
    total += noise(x * frequency, y * frequency) * amplitude
    max += amplitude
    amplitude *= 0.5
    frequency *= 2
  }
  return total / max
}
