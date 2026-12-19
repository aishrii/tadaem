
/**
 * Converts a string into a deterministic 32-bit seed.
 */
export function hashSeed(value: string): number {
  let hash = 2166136261;

  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
}

/**
 * Mulberry32 deterministic random generator.
 */
export function createRandom(seed: number): () => number {
  let state = seed >>> 0;

  return function random(): number {
    state = (state + 0x6D2B79F5) >>> 0;

    let value = state;

    value = Math.imul(
      value ^ (value >>> 15),
      value | 1
    );

    value ^= value + Math.imul(
      value ^ (value >>> 7),
      value | 61
    );

    return (
      ((value ^ (value >>> 14)) >>> 0) / 4294967296
    );
  };
}

/**
 * Deterministic Fisher-Yates shuffle.
 */

export function shuffleArray<T>(
  items: T[],
  random: () => number
): T[] {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));

    const current = result[i];
    const target = result[j];

    if (current !== undefined && target !== undefined) {
      result[i] = target;
      result[j] = current;
    }
  }

  return result;
}

