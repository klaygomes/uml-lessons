(() => {
  const EIGHT = [
    { name: 'A', x: [3, 0], y: 1 }, { name: 'B', x: [2, 1], y: 1 }, { name: 'C', x: [4, 2], y: 1 }, { name: 'D', x: [1, 0], y: 1 },
    { name: 'E', x: [1, 2], y: -1 }, { name: 'F', x: [0, 1], y: -1 }, { name: 'G', x: [2, 3], y: -1 }, { name: 'H', x: [0, 0], y: -1 },
  ];
  const WBAR = [-1, 2, -2];
  const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const norm = v => Math.sqrt(dot(v, v));
  const lift = x => [1, x[0], x[1]];

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(n, r) {
    const o = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
    return o;
  }

  const signed = (w, S) => S.map(p => p.y * dot(w, lift(p.x)));
  function radius(S) { return Math.max(...S.map(p => norm(lift(p.x)))); }
  function margin(w, S) { const n = norm(w); return n ? Math.min(...signed(w, S)) / n : -Infinity; }
  function certificate(w, S) { const g = margin(w, S); return g > 0 ? (radius(S) / g) ** 2 : Infinity; }
  function mistakes(w, S) { return S.filter(p => p.y * dot(w, lift(p.x)) <= 0); }

  function step(w, S, order) {
    for (const i of order) {
      const p = S[i], x = lift(p.x);
      if (p.y * dot(w, x) <= 0) return { i, w: w.map((c, k) => c + p.y * x[k]) };
    }
    return null;
  }
  function perceptron(S, order = S.map((_, i) => i), cap = 100000) {
    let w = [0, 0, 0], T = 0;
    const path = [{ w, i: -1 }];
    for (;;) {
      const s = step(w, S, order);
      if (!s) return { w, T, path };
      w = s.w; T++; path.push(s);
      if (T >= cap) return { w, T, path, capped: true };
    }
  }

  function solve(M, b) {
    const n = b.length, A = M.map((r, i) => [...r, b[i]]);
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      if (Math.abs(A[p][c]) < 1e-12) return null;
      [A[c], A[p]] = [A[p], A[c]];
      for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k]; }
    }
    return A.map((r, i) => r[n] / r[i]);
  }
  function widest(S) {
    const rows = [], seen = new Set();
    S.forEach(p => { const a = lift(p.x).map(c => p.y * c), k = a.join(','); if (!seen.has(k)) { seen.add(k); rows.push(a); } });
    let best = null;
    const tryset = idx => {
      const As = idx.map(i => rows[i]), G = As.map(a => As.map(b2 => dot(a, b2))), al = solve(G, idx.map(() => 1));
      if (!al || al.some(v => v < -1e-12)) return;
      const w = [0, 1, 2].map(k => As.reduce((s, a, j) => s + al[j] * a[k], 0));
      if (rows.every(a => dot(a, w) >= 1 - 1e-9)) { const n = norm(w); if (!best || n < best.B - 1e-12) best = { w, B: n }; }
    };
    const m = rows.length;
    for (let i = 0; i < m; i++) { tryset([i]); for (let j = i + 1; j < m; j++) { tryset([i, j]); for (let k = j + 1; k < m; k++) tryset([i, j, k]); } }
    return best;
  }

  function batch(seed, truth, n = 30, top = 5) {
    const r = rng(seed), S = [];
    while (S.length < n) {
      const x = [Math.floor(r() * (top + 1)), Math.floor(r() * (top + 1))], s = dot(truth, lift(x));
      if (s !== 0) S.push({ x, y: s > 0 ? 1 : -1 });
    }
    return S;
  }
  function study(S, factor) {
    const R = radius(S), best = widest(S), RB2 = (R * best.B) ** 2;
    return { R, R2: R * R, B: best.B, wStar: best.w, gammaStar: 1 / best.B, RB2, budget: Math.ceil(factor * RB2 - 1e-9) };
  }
  function runs(S, count, seed) {
    const r = rng(seed);
    return Array.from({ length: count }, () => perceptron(S, shuffle(S.length, r)).T);
  }

  const api = { EIGHT, WBAR, dot, norm, lift, rng, shuffle, signed, radius, margin, certificate, mistakes, step, perceptron, widest, batch, study, runs };
  if (typeof window !== 'undefined') window.HsModel = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
