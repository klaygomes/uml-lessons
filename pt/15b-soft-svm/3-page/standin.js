window.STANDIN = (() => {
  const D = 1000, CUE = 60, FLIP = 0.02, TEST = 20000;

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const mix = (a, b) => (Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35)) >>> 0;

  function message(seed, i, words) {
    const r = rng(mix(seed, i)), y = r() < 0.5 ? 1 : -1, seen = new Set();
    while (seen.size < words) {
      const own = r() < 0.5;
      seen.add(own ? (y > 0 ? 0 : CUE) + Math.floor(r() * CUE) : 2 * CUE + Math.floor(r() * (D - 2 * CUE)));
    }
    return { x: [...seen], y: r() < FLIP ? -y : y };
  }

  function train(words, lam, m, seed = 1) {
    const L = 2 * lam, T = m, H = new Float64Array(T + 1);
    for (let t = 1; t <= T; t++) H[t] = H[t - 1] + 1 / t;
    const theta = new Float64Array(D), acc = new Float64Array(D), from = new Int32Array(D).fill(1);
    const pick = rng(mix(seed, 0xabcdef));
    for (let t = 1; t <= T; t++) {
      const { x, y } = message(seed, Math.floor(pick() * m), words);
      let s = 0;
      for (const j of x) s += theta[j];
      if (y * s / (L * t) < 1) {
        for (const j of x) {
          acc[j] += theta[j] * (H[t] - H[from[j] - 1]);
          theta[j] += y;
          from[j] = t + 1;
        }
      }
    }
    const w = new Float64Array(D);
    for (let j = 0; j < D; j++) w[j] = (acc[j] + theta[j] * (H[T] - H[from[j] - 1])) / (L * T);
    let wrong = 0;
    for (let i = 0; i < TEST; i++) {
      const { x, y } = message(seed + 7919, i, words);
      let s = 0;
      for (const j of x) s += w[j];
      if (y * s <= 0) wrong += 1;
    }
    return { error: wrong / TEST, test: TEST, d: D };
  }

  return { train, D, FLIP, TEST };
})();
