(root => {
  const M = 650, DELTA = 0.05, NOISE = 0.02, TARGET = 0.13, GRID = 1e-9, NEED = 19, WEEKS = 20, LONG = 1000;
  const TEAM = { kind: 'band', lo: 0.55, hi: 0.65, inside: 0.99 };
  const FLAT = { kind: 'flat' };
  const WIDTHS = [0.2, 0.16, 0.12, 0.1, 0.08, 0.06, 0.04, 0.03, 0.02, 0.015, 0.01, 0.005, 0.002, 0.001, 1e-4, 1e-5, 1e-6, 1e-7, 1e-8, GRID];
  const STREAMS = [
    { name: 'Boletins', last: 0.40, drift: 0.03, cut: 0.42 },
    { name: 'Faturas', last: 0.70, drift: 0.05, cut: 0.665 },
    { name: 'Avisos de envio', last: 0.30, drift: 0.04, cut: 0.33 },
    { name: 'Convites de eventos', last: 0.55, drift: 0.06, cut: 0.505 },
    { name: 'Redefinições de senha', last: 0.75, drift: 0.02, cut: 0.765 },
    { name: 'Recibos', last: 0.45, drift: 0.05, cut: 0.485 },
  ];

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

  function makeWeek(seed, cut, m = M, noise = NOISE) {
    const R = rng(seed), s = new Float64Array(m), y = new Uint8Array(m);
    for (let i = 0; i < m; i++) { s[i] = R(); y[i] = (s[i] >= cut ? 1 : 0) ^ (R() < noise ? 1 : 0); }
    return { s, y, m };
  }

  function fromData(d) { return { s: Float64Array.from(d.scores), y: Uint8Array.from(d.labels), m: d.scores.length }; }

  function windowRisk(S, a, b) {
    let total = 0;
    for (let i = 0; i < S.m; i++) {
      const s = S.s[i];
      if (S.y[i] === 1) total += Math.max(0, b - Math.max(a, s));
      else total += Math.max(0, Math.min(b, s) - a);
    }
    return total / ((b - a) * S.m);
  }

  const risk = (S, t) => { let e = 0; for (let i = 0; i < S.m; i++) e += (S.s[i] >= t ? 1 : 0) !== S.y[i] ? 1 : 0; return e / S.m; };

  function density(P, t) {
    if (P.kind === 'flat') return 1;
    return (t >= P.lo && t <= P.hi ? P.inside / (P.hi - P.lo) : 0) + (1 - P.inside);
  }

  function pieces(P, a, b) {
    const cuts = [a, b];
    if (P.kind === 'band') [P.lo, P.hi].forEach(c => { if (c > a && c < b) cuts.push(c); });
    cuts.sort((x, z) => x - z);
    const out = [];
    for (let i = 0; i + 1 < cuts.length; i++) out.push([cuts[i + 1] - cuts[i], density(P, (cuts[i] + cuts[i + 1]) / 2)]);
    return out;
  }

  function trust(P, a, b) { return pieces(P, a, b).reduce((t, [L, d]) => t + L * d, 0); }

  function price(P, a, b) {
    const w = b - a;
    return pieces(P, a, b).reduce((t, [L, d]) => t + (L / w) * Math.log((1 / w) / d), 0);
  }

  const margin = (D, m = M, delta = DELTA) => Math.sqrt((D + Math.log(m / delta)) / (2 * (m - 1)));

  function place(centre, width) {
    const w = Math.min(1, Math.max(GRID, width));
    const c = Math.min(1 - w / 2, Math.max(w / 2, centre));
    return [c - w / 2, c + w / 2];
  }

  function erm(S) {
    const idx = Array.from({ length: S.m }, (_, i) => i).sort((i, j) => S.s[i] - S.s[j]);
    let errors = 0;
    for (let i = 0; i < S.m; i++) if (S.y[i] === 0) errors++;
    let best = errors, lo = 0, hi = S.m ? S.s[idx[0]] : 1;
    for (let k = 0; k < S.m; k++) {
      const i = idx[k];
      errors += S.y[i] === 0 ? -1 : 1;
      const a = S.s[i], b = k + 1 < S.m ? S.s[idx[k + 1]] : 1;
      if (errors < best || (errors === best && b - a > hi - lo)) { best = errors; lo = a; hi = b; }
    }
    return { t: (lo + hi) / 2, lo, hi, risk: best / S.m };
  }

  function judgeWeek(S, P, width) {
    const e = erm(S), [a, b] = place(e.t, width);
    const L = windowRisk(S, a, b), D = price(P, a, b), g = margin(D), cert = L + g;
    const inBand = P.kind === 'flat' || (e.t >= P.lo && e.t <= P.hi);
    return { a, b, L, D, gap: g, cert, pass: cert <= TARGET + 1e-12, best: e.t, inBand };
  }

  const weekSeed = (streamNo, k) => 310000 + streamNo * 7919 + k * 104729;
  const batchSeed = (streamNo, run, k) => 910000 + streamNo * 15485863 + run * 7907 + k * 3571;

  function runBatch(streamNo, cut, P, width, run) {
    const weeks = [];
    for (let k = 0; k < WEEKS; k++) weeks.push(judgeWeek(makeWeek(batchSeed(streamNo, run, k), cut), P, width));
    return weeks;
  }

  function longRun(streamNo, cut, P, width, n = LONG) {
    let pass = 0, Ls = [], Ds = [], outside = 0;
    for (let k = 0; k < n; k++) {
      const r = judgeWeek(makeWeek(weekSeed(streamNo, k + 1), cut), P, width);
      pass += r.pass ? 1 : 0; Ls.push(r.L); Ds.push(r.D); outside += r.inBand ? 0 : 1;
    }
    const med = v => v.slice().sort((x, z) => x - z)[Math.floor(v.length / 2)];
    return { rate: pass / n, L: med(Ls), D: med(Ds), outside: outside / n };
  }

  function chance19(rate) {
    let p = 0;
    for (let k = NEED; k <= WEEKS; k++) {
      let c = 1;
      for (let j = 0; j < k; j++) c = c * (WEEKS - j) / (j + 1);
      p += c * rate ** k * (1 - rate) ** (WEEKS - k);
    }
    return p;
  }

  function bandOf(centre, width, inside) {
    const w = Math.min(1, width), c = Math.min(1 - w / 2, Math.max(w / 2, centre));
    return { kind: 'band', lo: c - w / 2, hi: c + w / 2, inside };
  }

  const api = { M, DELTA, NOISE, TARGET, GRID, NEED, WEEKS, LONG, TEAM, FLAT, WIDTHS, STREAMS,
    rng, makeWeek, fromData, windowRisk, risk, density, pieces, trust, price, margin, place, erm, judgeWeek,
    weekSeed, batchSeed, runBatch, longRun, chance19, bandOf };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.M31 = api;
})(typeof window === 'undefined' ? globalThis : window);
