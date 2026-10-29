// Seeded random generator for test generators. Pure 32-bit integer math (sfc32), so the same seed
// produces the same tests in Node (build tools) and in the browser.

function hashSeed(seed) {
  const s = String(seed);
  let h1 = 0xdeadbeef ^ s.length, h2 = 0x41c6ce57 ^ s.length;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return [h1 >>> 0, h2 >>> 0, (h1 ^ h2) >>> 0, (h2 + 0x9e3779b9) >>> 0];
}

export const LOWER = 'abcdefghijklmnopqrstuvwxyz';
export const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const DIGITS = '0123456789';

export function createRng(seed = 1) {
  let [a, b, c, d] = hashSeed(seed);
  const u32 = () => {
    a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0;
    const t = (a + b) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    d = (d + 1) | 0;
    const r = (t + d) | 0;
    c = (c + r) | 0;
    return r >>> 0;
  };
  for (let i = 0; i < 12; i++) u32();

  const float = () => (u32() * 2097152 + (u32() >>> 11)) / 9007199254740992; // 53 bits in [0, 1)

  const rng = {
    u32,
    float,
    /** Uniform integer in [lo, hi] (inclusive), exact for ranges up to 2^53. */
    int(lo, hi) {
      if (hi < lo) throw new RangeError(`int(${lo}, ${hi}): empty range`);
      const range = hi - lo + 1;
      if (range <= 4294967296) return lo + Math.floor((u32() / 4294967296) * range);
      return lo + Math.floor(float() * range);
    },
    /** Uniform BigInt in [lo, hi] for values beyond 2^53 (pass BigInt or number bounds). */
    bigint(lo, hi) {
      lo = BigInt(lo); hi = BigInt(hi);
      const range = hi - lo + 1n;
      const r = (BigInt(u32()) << 96n) | (BigInt(u32()) << 64n) | (BigInt(u32()) << 32n) | BigInt(u32());
      return lo + (r % range);
    },
    real(lo, hi) { return lo + float() * (hi - lo); },
    bool(p = 0.5) { return float() < p; },
    pick(arr) { return arr[Math.floor((u32() / 4294967296) * arr.length)]; },
    shuffle(arr) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor((u32() / 4294967296) * (i + 1));
        const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
      }
      return arr;
    },
    sample(arr, k) { return rng.shuffle(arr.slice()).slice(0, k); },
    array(n, fn) { const out = new Array(n); for (let i = 0; i < n; i++) out[i] = fn(i); return out; },
    ints(n, lo, hi) { return rng.array(n, () => rng.int(lo, hi)); },
    /** n distinct integers from [lo, hi], in random order. */
    distinct(n, lo, hi) {
      if (hi - lo + 1 < n) throw new RangeError('distinct: range too small');
      if ((hi - lo + 1) <= 4 * n) return rng.shuffle(rng.array(hi - lo + 1, (i) => lo + i)).slice(0, n);
      const seen = new Set();
      const out = [];
      while (out.length < n) {
        const v = rng.int(lo, hi);
        if (!seen.has(v)) { seen.add(v); out.push(v); }
      }
      return out;
    },
    /** Permutation of base .. base+n-1. */
    perm(n, base = 0) { return rng.shuffle(rng.array(n, (i) => base + i)); },
    string(n, alphabet = LOWER) { let s = ''; for (let i = 0; i < n; i++) s += alphabet[Math.floor((u32() / 4294967296) * alphabet.length)]; return s; },
    /** Random tree on n nodes as an edge list [[u, v], ...] (0-based); `depth` near 1 makes long chains. */
    treeEdges(n, { base = 0, chainy = 0 } = {}) {
      const order = rng.perm(n);
      const edges = [];
      for (let i = 1; i < n; i++) {
        const j = chainy > 0 && rng.bool(chainy) ? i - 1 : rng.int(0, i - 1);
        edges.push([order[i] + base, order[j] + base]);
      }
      return rng.shuffle(edges);
    },
  };
  return rng;
}
