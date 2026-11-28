(() => {
  const VOCABS = [50, 50000], M_GRID = [10, 20, 50, 100, 200, 400, 1000, 2000], DRAWS = 300, PROSE_M = 400;
  const EXTRA_SEED = { 50: 60, 50000: 61 }, DRAW_SEED = { 50: 7000, 50000: 8000 };
  const TOY = [[0, 0, 1, 0, 0, 0], [0, 1, 1, 0, 1, 0], [1, 0, 0, 1, 0, 0]];
  const D = 50000, DELTA = 0.05, MENU_SIZE = 8, TARGET = 0.15, BUDGET = 50000;
  const M_MIN = 1000, M_STEP = 100, WINDOW = 0.02, TRIES = 3, BS = [1, 2, 4, 8];
  const DEFAULT = { norm: 'l1', B: 4, m: 20000 };
  const CASES = [
    { name: 'the main filter', words: 25, l2: [0.25, 0.035, 0.008, 0.004], l1: [0.40, 0.12, 0.03, 0.01] },
    { name: 'the subject-line filter', words: 4, l2: [0.30, 0.11, 0.042, 0.02], l1: [0.45, 0.16, 0.07, 0.03] },
    { name: 'the newsletter filter', words: 400, l2: [0.12, 0.04, 0.02, 0.01], l1: [0.20, 0.045, 0.025, 0.012] },
    { name: 'the forum-digest filter', words: 100, l2: [0.07, 0.03, 0.012, 0.006], l1: [0.075, 0.055, 0.02, 0.008] },
    { name: 'the chat filter', words: 16, l2: [0.28, 0.045, 0.015, 0.008], l1: [0.44, 0.15, 0.05, 0.02] },
  ];

  function mt(seed) {
    const N = 624, M = 397, s = new Uint32Array(N);
    let i = N;
    const mul = (a, b) => (Math.imul(a, b) >>> 0);
    const key = [];
    let n = Math.abs(seed);
    do { key.push(n % 4294967296); n = Math.floor(n / 4294967296); } while (n > 0);
    s[0] = 19650218;
    for (let k = 1; k < N; k++) s[k] = (mul(1812433253, (s[k - 1] ^ (s[k - 1] >>> 30)) >>> 0) + k) >>> 0;
    let a = 1, b = 0;
    for (let k = Math.max(N, key.length); k; k--) {
      const p = s[a - 1] ^ (s[a - 1] >>> 30);
      s[a] = (((s[a] ^ mul(p >>> 0, 1664525)) >>> 0) + key[b] + b) >>> 0;
      a++; b++;
      if (a >= N) { s[0] = s[N - 1]; a = 1; }
      if (b >= key.length) b = 0;
    }
    for (let k = N - 1; k; k--) {
      const p = s[a - 1] ^ (s[a - 1] >>> 30);
      s[a] = (((s[a] ^ mul(p >>> 0, 1566083941)) >>> 0) - a) >>> 0;
      a++;
      if (a >= N) { s[0] = s[N - 1]; a = 1; }
    }
    s[0] = 0x80000000;
    function next() {
      if (i >= N) {
        for (let k = 0; k < N; k++) {
          const y = (s[k] & 0x80000000) | (s[(k + 1) % N] & 0x7fffffff);
          s[k] = s[(k + M) % N] ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0);
        }
        i = 0;
      }
      let y = s[i++];
      y ^= y >>> 11;
      y ^= (y << 7) & 0x9d2c5680;
      y ^= (y << 15) & 0xefc60000;
      y ^= y >>> 18;
      return y >>> 0;
    }
    const bits = k => next() >>> (32 - k);
    const below = m => { const k = Math.floor(Math.log2(m)) + 1; let r = bits(k); while (r >= m) r = bits(k); return r; };
    return {
      below,
      randint: (lo, hi) => lo + below(hi - lo + 1),
      sign: () => (below(2) ? 1 : -1),
      sample(n, k) {
        let size = 21;
        if (k > 5) size += 4 ** Math.ceil(Math.log(k * 3) / Math.log(4));
        const out = [];
        if (n <= size) {
          const pool = Array.from({ length: n }, (_, j) => j);
          for (let j = 0; j < k; j++) { const r = below(n - j); out.push(pool[r]); pool[r] = pool[n - j - 1]; }
          return out;
        }
        const picked = new Set();
        for (let j = 0; j < k; j++) {
          let r = below(n);
          while (picked.has(r)) r = below(n);
          picked.add(r); out.push(r);
        }
        return out;
      },
    };
  }

  const message = (r, d) => r.sample(d, r.randint(5, 25));

  const seen = new Uint8Array(50000);
  function scatter(S, signOf, v) {
    const touched = [];
    S.forEach((x, i) => {
      const s = signOf(i);
      for (const j of x) { if (!seen[j]) { seen[j] = 1; touched.push(j); } v[j] += s; }
    });
    let sq = 0, top = 0;
    for (const j of touched) { const c = v[j]; sq += c * c; if (Math.abs(c) > top) top = Math.abs(c); }
    return { touched, sq, top };
  }

  function clear(v, touched) { for (const j of touched) { v[j] = 0; seen[j] = 0; } }

  function estimate(S, r, d) {
    const m = S.length, v = new Float64Array(d);
    let t2 = 0, t1 = 0;
    for (let k = 0; k < DRAWS; k++) {
      const signs = S.map(() => r.sign());
      const { touched, sq, top } = scatter(S, i => signs[i], v);
      t2 += Math.sqrt(sq) / m; t1 += top / m;
      clear(v, touched);
    }
    return { l2: t2 / DRAWS, l1: t1 / DRAWS };
  }

  let prose = null;
  function proseRun() {
    if (prose) return prose;
    const r = mt(5), sets = {}, l2 = {}, l1 = {};
    for (const d of VOCABS) {
      const S = [];
      for (let k = 0; k < PROSE_M; k++) S.push(message(r, d));
      const e = estimate(S, r, d);
      sets[d] = S; l2[d] = e.l2; l1[d] = e.l1;
    }
    prose = { sets, l2, l1 };
    return prose;
  }

  const pools = {};
  function pool(d) {
    if (!pools[d]) {
      const r = mt(EXTRA_SEED[d]), S = proseRun().sets[d].slice();
      while (S.length < M_GRID[M_GRID.length - 1]) S.push(message(r, d));
      pools[d] = S;
    }
    return pools[d];
  }

  const curves = {};
  function curve(d) {
    if (!curves[d]) {
      const P = pool(d), p = proseRun();
      curves[d] = M_GRID.map(m => {
        const S = P.slice(0, m);
        const e = m === PROSE_M ? { l2: p.l2[d], l1: p.l1[d] } : estimate(S, mt(DRAW_SEED[d] + m), d);
        const words = S.reduce((t, x) => t + x.length, 0);
        return { m, l2: e.l2, l1: e.l1, jensen: Math.sqrt(words) / m, worst: Math.max(...S.map(x => Math.sqrt(x.length))) / Math.sqrt(m), l1Bound: Math.sqrt(2 * Math.log(2 * d) / m) };
      });
    }
    return curves[d];
  }

  function toyExact() {
    let total = 0;
    for (let code = 0; code < 64; code++) {
      const sig = Array.from({ length: 6 }, (_, i) => ((code >> (5 - i)) & 1 ? 1 : -1));
      total += Math.max(...TOY.map(a => a.reduce((t, ai, i) => t + sig[i] * ai, 0)));
    }
    return total / (64 * 6);
  }

  const CLASSES = {
    toy: { kind: 'finite', B: 1 },
    'l2-1': { kind: 'l2', B: 1 },
    'l2-4': { kind: 'l2', B: 4 },
    'l1-1': { kind: 'l1', B: 1 },
    every: { kind: 'every', B: 1 },
  };

  function valueAt(cls, d, m) {
    const c = CLASSES[cls];
    if (c.kind === 'every') return 0.5;
    if (c.kind === 'finite') return toyExact();
    const row = curve(d).find(r => r.m === m);
    return c.B * (c.kind === 'l2' ? row.l2 : row.l1);
  }

  function fit(cls, d, m, signs) {
    const c = CLASSES[cls];
    if (c.kind === 'every') {
      const contrib = signs.map(s => (s > 0 ? 1 : 0));
      return { value: contrib.reduce((t, x) => t + x, 0) / m, contrib, best: 'a 1 under every + sign' };
    }
    if (c.kind === 'finite') {
      const scores = TOY.map(a => a.reduce((t, ai, i) => t + signs[i] * ai, 0));
      const k = scores.indexOf(Math.max(...scores));
      return { value: scores[k] / 6, contrib: TOY[k].map((ai, i) => signs[i] * ai), best: `h${k + 1}` };
    }
    const S = pool(d).slice(0, m), v = new Float64Array(d);
    const { touched, sq, top } = scatter(S, i => signs[i], v);
    let contrib;
    if (c.kind === 'l2') {
      const len = Math.sqrt(sq) || 1;
      contrib = S.map((x, i) => signs[i] * c.B * x.reduce((t, j) => t + v[j], 0) / len);
    } else {
      let jStar = touched[0];
      for (const j of touched) if (Math.abs(v[j]) > Math.abs(v[jStar])) jStar = j;
      const sgn = v[jStar] >= 0 ? 1 : -1;
      contrib = S.map((x, i) => (x.includes(jStar) ? signs[i] * c.B * sgn : 0));
    }
    const value = c.B * (c.kind === 'l2' ? Math.sqrt(sq) : top) / m;
    clear(v, touched);
    return { value, contrib };
  }

  const CONF = Math.sqrt(2 * Math.log(2 * MENU_SIZE / DELTA));
  const L1_UNIT = Math.sqrt(2 * Math.log(2 * D));
  const coef = (norm, B, words) => (norm === 'l2' ? 2 * B * Math.sqrt(words) : 2 * B * L1_UNIT);
  const rampOf = (c, norm, B) => c[norm][BS.indexOf(B)];
  function certificate(c, norm, B, m) {
    const ramp = rampOf(c, norm, B), complexity = coef(norm, B, c.words) / Math.sqrt(m), confidence = CONF / Math.sqrt(m);
    return { ramp, complexity, confidence, total: ramp + complexity + confidence };
  }
  function fewest(c, norm, B) {
    const ramp = rampOf(c, norm, B);
    if (ramp >= TARGET) return null;
    let m = Math.max(1, Math.floor(((coef(norm, B, c.words) + CONF) / (TARGET - ramp)) ** 2) - 3);
    while (certificate(c, norm, B, m).total > TARGET) m += 1;
    return m;
  }
  function winner(c) {
    const rows = [];
    for (const norm of ['l2', 'l1']) for (const B of BS) rows.push({ norm, B, fewest: fewest(c, norm, B) });
    const pass = rows.filter(r => r.fewest !== null && r.fewest <= BUDGET);
    const w = pass[0];
    return { norm: w.norm, B: w.B, fewest: w.fewest, top: Math.floor(w.fewest * (1 + WINDOW)), passing: pass.length };
  }
  function vcRoute(m) {
    const logTau = 2 * m < D ? 2 * m * Math.log(2) : D * Math.log(2 * Math.E * m / D);
    return (4 + 2 * Math.sqrt(logTau)) / (DELTA * Math.sqrt(2 * m));
  }

  const api = { VOCABS, M_GRID, DRAWS, PROSE_M, TOY, D, DELTA, MENU_SIZE, TARGET, BUDGET, M_MIN, M_STEP, WINDOW, TRIES, BS, DEFAULT, CASES, CLASSES, CONF, L1_UNIT,
    mt, proseRun, pool, curve, toyExact, valueAt, fit, certificate, fewest, winner, vcRoute, rampOf };
  if (typeof window !== 'undefined') window.RadModel = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
