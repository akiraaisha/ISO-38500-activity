/**
 * ⚠ SYNTHETIC DATA — for development/demo only.
 * Do not use real PHI/PII. All names/IDs are fabricated.
 * Seedable mock-data generators + distributions.
 */

// Deterministic PRNG. Same seed → same sequence. Returns [0,1).
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function uniform(rng: () => number, min: number, max: number): number {
  return min + (max - min) * rng()
}

// Box-Muller normal
export function normal(rng: () => number, mean = 0, std = 1): number {
  const u = 1 - rng(), v = rng()
  return mean + std * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

// Knuth Poisson
export function poisson(rng: () => number, lambda = 1): number {
  const L = Math.exp(-lambda); let k = 0, p = 1
  do { k++; p *= rng() } while (p > L)
  return k - 1
}

export function categorical<T>(rng: () => number, items: T[]): T {
  return items[Math.floor(rng() * items.length)]
}
