(() => {
  const PHI = (1 + Math.sqrt(5)) / 2;
  const WORDS = ['free', 'prize', 'winner', 'urgent', 'claim', 'wire'];
  const LIMIT = 1 / (1 + Math.SQRT2);
  const TOL = 1e-9;
  const dot = (u, v) => u.reduce((a, x, i) => a + x * v[i], 0);
  const norm = u => Math.sqrt(dot(u, u));
  const unit = u => { const n = norm(u); return u.map(x => x / n); };

  const ICO = [[0, 1, PHI], [0, -1, PHI], [1, PHI, 0], [-1, PHI, 0], [PHI, 0, 1], [PHI, 0, -1]].map(unit);
  const a = 1 / Math.sqrt(3), b = 1 / Math.SQRT2;
  const FOUR = [[0, a, a, a], [0, a, a, -a], [0, a, -a, a], [0, a, -a, -a], [b, b, 0, 0], [b, -b, 0, 0]];

  function simplex(d = 6) {
    const basis = [];
    const vs = Array.from({ length: d }, (_, i) => Array.from({ length: d }, (_, j) => (i === j ? 1 : 0) - 1 / d));
    vs.forEach(v => {
      let w = v.slice();
      basis.forEach(q => { const p = dot(w, q); w = w.map((x, k) => x - p * q[k]); });
      const n = norm(w);
      if (n > 1e-9) basis.push(w.map(x => x / n));
    });
    return vs.map(v => unit(basis.map(q => dot(v, q))));
  }
  const FIVE = simplex();

  const combos = (d, k) => {
    const out = [], cur = [];
    const go = start => {
      if (cur.length === k) { out.push(cur.slice()); return; }
      for (let i = start; i < d; i++) { cur.push(i); go(i + 1); cur.pop(); }
    };
    go(0);
    return out;
  };

  const measure = (cols, x) => cols[0].map((_, r) => cols.reduce((s, c, j) => s + c[r] * x[j], 0));

  function solve(M, y) {
    const n = M.length, A = M.map((row, i) => [...row, y[i]]);
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      if (Math.abs(A[p][c]) < 1e-12) return null;
      [A[c], A[p]] = [A[p], A[c]];
      for (let r = 0; r < n; r++) {
        if (r === c) continue;
        const f = A[r][c] / A[c][c];
        for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k];
      }
    }
    return A.map((row, i) => row[n] / row[i]);
  }

  function constant(cols) {
    let m = 0;
    combos(cols.length, 2).forEach(([i, j]) => { m = Math.max(m, Math.abs(dot(cols[i], cols[j]))); });
    return m;
  }

  const gram = cols => cols.map(u => cols.map(v => dot(u, v)));

  function shortest(cols, y) {
    const n = cols[0].length;
    const G = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, q) => cols.reduce((s, c) => s + c[r] * c[q], 0)));
    const z = solve(G, y);
    return cols.map(c => dot(c, z));
  }

  function sparsest(cols, y, s = 2) {
    const d = cols.length;
    if (Math.max(...y.map(Math.abs)) < TOL) return { v: new Array(d).fill(0), tried: 0 };
    let tried = 0;
    for (let k = 1; k <= s; k++) {
      for (const S of combos(d, k)) {
        tried += 1;
        const z = solve(S.map(i => S.map(j => dot(cols[i], cols[j]))), S.map(i => dot(cols[i], y)));
        if (!z) continue;
        const v = new Array(d).fill(0);
        S.forEach((j, i) => { v[j] = z[i]; });
        const back = measure(cols, v);
        if (Math.max(...back.map((t, r) => Math.abs(t - y[r]))) < TOL) return { v, tried };
      }
    }
    return { v: null, tried };
  }

  function l1(cols, y) {
    const n = cols[0].length, d = cols.length, cands = [];
    for (const S of combos(d, n)) {
      const z = solve(cols[0].map((_, r) => S.map(j => cols[j][r])), y);
      if (!z) continue;
      const v = new Array(d).fill(0);
      S.forEach((j, i) => { v[j] = z[i]; });
      cands.push({ v, t: v.reduce((s, q) => s + Math.abs(q), 0) });
    }
    let best = cands[0];
    cands.forEach(c => { if (c.t < best.t - TOL) best = c; });
    const ties = cands.filter(c => Math.abs(c.t - best.t) < 1e-7 && c.v.some((q, i) => Math.abs(q - best.v[i]) > 1e-7)).length;
    return { v: best.v, total: best.t, ties };
  }

  const exact = (u, x) => Boolean(u) && u.every((q, i) => Math.abs(q - x[i]) < 1e-7);
  const decode = (kind, cols, y) => kind === 'shortest' ? shortest(cols, y) : kind === 'sparsest' ? sparsest(cols, y).v : l1(cols, y).v;

  function tests(cols, kind) {
    let ok = 0;
    for (let j = 0; j < 6; j++) for (let c = 1; c <= 5; c++) {
      const x = new Array(6).fill(0); x[j] = c;
      if (exact(decode(kind, cols, measure(cols, x)), x)) ok += 1;
    }
    return ok;
  }

  const words = (v, eps = 1e-9) => v.filter(q => Math.abs(q) > eps).length;
  const l1norm = v => v.reduce((s, q) => s + Math.abs(q), 0);

  function rng(seed) {
    let s = seed >>> 0;
    return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const gauss = r => { const u = 1 - r(), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const randomCols = (n, r) => Array.from({ length: 6 }, () => unit(Array.from({ length: n }, () => gauss(r))));

  function orthogonal(n, r) {
    const Q = [];
    while (Q.length < n) {
      let w = Array.from({ length: n }, () => gauss(r));
      Q.forEach(q => { const p = dot(w, q); w = w.map((x, k) => x - p * q[k]); });
      if (norm(w) > 1e-6) Q.push(unit(w));
    }
    return Q;
  }

  function disguise(cols, r) {
    const n = cols[0].length, Q = orthogonal(n, r);
    const order = [0, 1, 2, 3, 4, 5];
    for (let i = 5; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    return order.map(k => { const sign = r() < 0.5 ? -1 : 1; return Q.map(q => sign * dot(q, cols[k])); });
  }

  function nearMiss(r) {
    for (;;) {
      const cols = FOUR.map(c => unit(c.map(x => x + 0.09 * gauss(r))));
      const k = constant(cols);
      if (k > 0.425 && k < 0.47) return disguise(cols, r);
    }
  }

  function vendorRandom(n, r) {
    for (;;) { const cols = randomCols(n, r); if (constant(cols) > 0.45) return cols; }
  }

  const MERCEDES = [[0, 1], [-Math.sqrt(3) / 2, -0.5], [Math.sqrt(3) / 2, -0.5]];

  const api = { PHI, WORDS, LIMIT, ICO, FOUR, FIVE, dot, norm, measure, solve, constant, gram, shortest, sparsest, l1, exact, decode, tests, words, l1norm, rng, gauss, randomCols, orthogonal, disguise, nearMiss, vendorRandom, MERCEDES, combos };
  if (typeof window !== 'undefined') window.CSModel = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
