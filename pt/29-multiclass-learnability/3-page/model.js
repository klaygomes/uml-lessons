(root => {
  const SCORES = { 2: [0.3, 0.7], 3: [0.3, 0.5, 0.7] };
  const FOLDERS = ['baixa', 'normal', 'urgente'];
  const PAIRS = [[1, 2], [1, 3], [2, 3]];
  const rising = f => f.every((v, i) => i === 0 || f[i - 1] <= v);

  function mixtures(cands) {
    const r = cands.length, out = [];
    for (let code = 0; code < 1 << r; code++) {
      const filing = cands.map((p, i) => p[(code >> (r - 1 - i)) & 1]);
      out.push({ filing, ok: rising(filing) });
    }
    return out;
  }

  function cuts(filing, scores) {
    return [1, 2].map(j => {
      let at = -1;
      filing.forEach((f, i) => { if (f <= j) at = i; });
      if (at < 0) return 0;
      if (at + 1 === scores.length) return 1;
      return Math.round((scores[at] + scores[at + 1]) * 50) / 100;
    });
  }
  const fileBy = (t, x) => 1 + t.filter(tj => x > tj).length;

  function search(r) {
    let count = 0;
    const total = PAIRS.length ** r;
    for (let n = 0; n < total; n++) {
      const cands = [];
      let v = n;
      for (let i = 0; i < r; i++) { cands.push(PAIRS[v % 3]); v = Math.floor(v / 3); }
      if (mixtures(cands).every(m => m.ok)) count++;
    }
    return { count, total };
  }

  const QUIET = 999, P0 = 0.9, Q = (1 - P0) / QUIET, EPS = 0.05, DELTA = 0.05, BUDGET = 120;
  const MIN = 10, FEW = 60, REAL = 7439;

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

  function train(erm, m, seed) {
    const R = rng(seed), seen = new Uint8Array(QUIET);
    let staff = false, count = 0;
    for (let i = 0; i < m; i++) {
      if (R() < P0) { staff = true; continue; }
      const x = Math.min(QUIET - 1, Math.floor(R() * QUIET));
      if (!seen[x]) { seen[x] = 1; count++; }
    }
    const risk = erm === 'good' ? 0 : (QUIET - count) * Q + (staff ? 0 : P0);
    return { erm, m, seen, staff, count, risk };
  }

  const miss = m => (1 - EPS) ** m;
  const floor = m => Math.max(0, QUIET - m) * Q;

  function judge(erm, m) {
    if (erm !== 'good') return 'hides';
    if (miss(m) > DELTA) return 'short';
    return m > FEW ? 'spare' : 'signed';
  }

  const api = { SCORES, FOLDERS, mixtures, cuts, fileBy, search, QUIET, P0, Q, EPS, DELTA, BUDGET, MIN, FEW, REAL, train, miss, floor, judge };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.M29 = api;
})(typeof window === 'undefined' ? globalThis : window);
