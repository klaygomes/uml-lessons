(root => {
  const SCORES = { 1: [0.5], 2: [0.3, 0.7], 3: [0.2, 0.5, 0.8], 4: [0.2, 0.4, 0.6, 0.8] };

  const pairsOf = k => {
    const out = [];
    for (let a = 1; a <= k; a++) for (let b = a + 1; b <= k; b++) out.push([a, b]);
    return out;
  };
  const rising = f => f.every((v, i) => i === 0 || f[i - 1] <= v);

  function mixtures(cands) {
    const r = cands.length, out = [];
    for (let code = (1 << r) - 1; code >= 0; code--) {
      const B = cands.map((_, i) => (code >> (r - 1 - i)) & 1);
      const filing = cands.map((p, i) => (B[i] ? p[0] : p[1]));
      out.push({ B, filing, ok: rising(filing) });
    }
    return out;
  }

  function cuts(filing, scores, k) {
    const t = [];
    for (let j = 1; j < k; j++) {
      let at = -1;
      filing.forEach((f, i) => { if (f <= j) at = i; });
      t.push(at < 0 ? 0 : (scores[at] + (at + 1 < scores.length ? scores[at + 1] : 1)) / 2);
    }
    return t;
  }
  const fileBy = (t, x) => 1 + t.filter(tj => x > tj).length;

  function shatters(cands) { return mixtures(cands).every(m => m.ok); }

  function search(r, k) {
    const P = pairsOf(k), total = P.length ** r;
    let count = 0, first = null;
    for (let n = 0; n < total; n++) {
      const cands = [];
      let v = n;
      for (let i = 0; i < r; i++) { cands.unshift(P[v % P.length]); v = Math.floor(v / P.length); }
      if (shatters(cands)) { count++; if (!first) first = cands; }
    }
    return { count, total, first };
  }

  const N = 1000, P0 = 0.9, Q = (1 - P0) / (N - 1), BUDGET = 120, MARGIN = 3, MIN_M = 10;
  const CASES = [[0.06, 0.01], [0.08, 0.02], [0.04, 0.05], [0.07, 0.001], [0.06, 0.1], [0.05, 0.02],
    [0.08, 0.001], [0.07, 0.02], [0.04, 0.02], [0.05, 0.1], [0.06, 0.05], [0.08, 0.1]];

  const goodLabels = (eps, delta) => Math.ceil(Math.log(1 / delta) / eps - 1e-12);
  const everyErm = (eps, delta, n = N, d = 1) => Math.ceil((d * Math.log(n) + 2 * d * n * Math.log(2) + Math.log(1 / delta)) / eps);
  const bound = (eps, m) => Math.exp(-eps * m);
  const certified = (eps, delta, m) => eps * m >= Math.log(1 / delta) - 1e-12;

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

  function truthFor(caseNo, eps, seed) {
    if (caseNo === 0) return { group: new Set(), share: 0 };
    const R = rng(seed * 7919 + 17);
    if (R() < 0.5) return { group: new Set(), share: 0 };
    const share = eps + R() * (1 - P0 - eps), size = Math.max(1, Math.min(N - 1, Math.round(share / Q)));
    const ids = Array.from({ length: N - 1 }, (_, i) => i + 1);
    for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    return { group: new Set(ids.slice(0, size)), share: size * Q };
  }

  function train(m, truth, seed) {
    const R = rng(seed), draws = [];
    for (let i = 0; i < m; i++) draws.push(R() < P0 ? 0 : 1 + Math.min(N - 2, Math.floor(R() * (N - 1))));
    const seen = new Set(draws), named = draws.some(x => truth.group.has(x));
    return { draws, seen, named };
  }

  function outcome(erm, run, truth) {
    if (run.named) return { folder: new Set(truth.group), risk: 0, kind: 'named' };
    if (erm === 'good') return { folder: new Set(), risk: truth.share, kind: 'inbox' };
    const folder = new Set();
    for (let x = 0; x < N; x++) if (!run.seen.has(x)) folder.add(x);
    let risk = 0;
    for (let x = 0; x < N; x++) {
      const p = x === 0 ? P0 : Q, inA = truth.group.has(x), inF = folder.has(x);
      if (inA || inF) risk += p;
    }
    return { folder, risk, kind: 'unseen' };
  }

  function judge(eps, delta, erm, m) {
    const need = goodLabels(eps, delta);
    if (erm !== 'good') return { verdict: 'uncovered', need };
    if (!certified(eps, delta, m)) return { verdict: 'short', need };
    if (m > need + MARGIN) return { verdict: 'wasteful', need };
    return { verdict: 'fewest', need };
  }

  const badFloor = m => Math.max(0, N - 1 - m) * Q;

  const api = { SCORES, pairsOf, mixtures, cuts, fileBy, shatters, search, rising,
    N, P0, Q, BUDGET, MARGIN, MIN_M, CASES, goodLabels, everyErm, bound, certified, rng, truthFor, train, outcome, judge, badFloor };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.M29 = api;
})(typeof window === 'undefined' ? globalThis : window);
