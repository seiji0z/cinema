/**
 * xmur3 string hasher producing a 32-bit unsigned integer.
 * @param {string} str
 * @returns {number}
 */
export function hashString(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  };
}

/**
 * Creates a deterministic mulberry32 pseudorandom number generator.
 * @param {string} seedString
 * @returns {() => number} Returns float in [0, 1)
 */
export function createRng(seedString) {
  const seedGen = hashString(String(seedString));
  let a = seedGen();
  return function mulberry32() {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
