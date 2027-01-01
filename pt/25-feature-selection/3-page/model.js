(g => {
  const NOISE = 30, NAMES = ['link', 'old', 'bangs'];
  const N = NAMES.length + NOISE;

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

  const SIGMA = (() => {
    const s = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => (i === j ? 1 : 0)));
    s[1][1] = 0.5; s[0][1] = s[1][0] = -0.5; s[1][2] = s[2][1] = 0.25;
    return s;
  })();
  const C = Array.from({ length: N }, (_, i) => (i === 1 || i === 2 ? 0.5 : 0));

  function draw(m, seed) {
    const r = rng(seed), coin = () => (r() < 0.5 ? -1 : 1);
    const y = new Float64Array(m), cols = Array.from({ length: N }, () => new Float64Array(m));
    for (let i = 0; i < m; i++) {
      const yi = coin(), link = coin();
      y[i] = yi; cols[0][i] = link; cols[1][i] = (yi - link) / 2; cols[2][i] = r() < 0.75 ? yi : -yi;
      for (let j = 3; j < N; j++) cols[j][i] = coin();
    }
    return { y, cols, m, seed };
  }

  const mean = v => v.reduce((a, b) => a + b, 0) / v.length;
  function pearson(v, y) {
    const mv = mean(v), my = mean(y);
    let sxy = 0, sxx = 0, syy = 0;
    for (let i = 0; i < v.length; i++) { const a = v[i] - mv, b = y[i] - my; sxy += a * b; sxx += a * a; syy += b * b; }
    return sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : 0;
  }

  function scores(S) { return S.cols.map(c => pearson(c, S.y)); }

  function filterTop(rho, k, tieSeed) {
    const r = rng(tieSeed), keys = rho.map((p, i) => ({ i, s: Math.round(Math.abs(p) * 1e12), t: r() }));
    keys.sort((a, b) => b.s - a.s || a.t - b.t);
    return { order: keys.map(o => o.i), kept: keys.slice(0, k).map(o => o.i).sort((a, b) => a - b) };
  }

  function solve(A, b) {
    const n = b.length, M = A.map((row, i) => [...row, b[i]]), w = new Array(n).fill(0), used = new Array(n).fill(false);
    const rows = [];
    for (let col = 0, r0 = 0; col < n && r0 < n; col++) {
      let piv = r0;
      for (let r = r0 + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
      if (Math.abs(M[piv][col]) < 1e-10) continue;
      [M[r0], M[piv]] = [M[piv], M[r0]];
      for (let r = 0; r < n; r++) {
        if (r === r0) continue;
        const f = M[r][col] / M[r0][col];
        for (let c = col; c <= n; c++) M[r][c] -= f * M[r0][c];
      }
      rows.push([r0, col]); used[col] = true; r0++;
    }
    rows.forEach(([r, col]) => { w[col] = M[r][n] / M[r][col]; });
    return w;
  }

  function fit(S, idx) {
    const m = S.m, my = mean(S.y);
    if (!idx.length) return { w: [], b: my, train: S.y.reduce((a, v) => a + (v - my) ** 2, 0) / m };
    const means = idx.map(j => mean(S.cols[j]));
    const A = idx.map((a, p) => idx.map((c, q) => {
      let s = 0; for (let i = 0; i < m; i++) s += (S.cols[a][i] - means[p]) * (S.cols[c][i] - means[q]); return s;
    }));
    const bvec = idx.map((a, p) => { let s = 0; for (let i = 0; i < m; i++) s += (S.cols[a][i] - means[p]) * (S.y[i] - my); return s; });
    const w = solve(A, bvec);
    const b = my - w.reduce((s, wj, p) => s + wj * means[p], 0);
    let train = 0;
    for (let i = 0; i < m; i++) {
      let pred = b; idx.forEach((j, p) => { pred += w[p] * S.cols[j][i]; });
      train += (pred - S.y[i]) ** 2;
    }
    return { w, b, train: train / m };
  }

  function trueRisk(idx, w, b) {
    let quad = 0, lin = 0;
    idx.forEach((a, p) => { lin += w[p] * C[a]; idx.forEach((c, q) => { quad += w[p] * w[q] * SIGMA[a][c]; }); });
    return Math.max(0, 1 + b * b + quad - 2 * lin);
  }

  function bestRisk(idx) {
    if (!idx.length) return 1;
    const w = solve(idx.map(a => idx.map(c => SIGMA[a][c])), idx.map(a => C[a]));
    return trueRisk(idx, w, 0);
  }

  const TRANSFORMS = ['raw', 'unit', 'log', 'clip'];
  function transform(name, f) {
    if (name === 'raw') return f;
    if (name === 'unit') return f / 1e7;
    if (name === 'log') return Math.log10(1 + Math.min(f, 1e7)) / 7;
    return Math.min(1, f / 1000);
  }

  function logComb(n, k) { let s = 0; for (let i = 0; i < k; i++) s += Math.log(n - i) - Math.log(i + 1); return s; }
  function gap(k, d, m, delta) {
    const logH = logComb(d, k) + k * Math.log(4) + k * Math.log(2) + Math.log(20 * k + 1);
    return Math.sqrt((logH + Math.log(2 / delta) + k * Math.log(2)) / (2 * m));
  }

  function canon(config) {
    const rank = f => (f.kind === 'word' ? f.arg : f.kind === 'length' ? 100 : 101);
    return config.slice().sort((a, b) => rank(a) - rank(b));
  }
  function key(config) {
    return canon(config).map(f => (f.kind === 'word' ? `w${f.arg}` : `${f.kind[0].toUpperCase()}${TRANSFORMS.indexOf(f.arg)}`)).join(',');
  }

  function column(week, f) {
    const tr = week.train;
    if (f.kind === 'word') return Float64Array.from(tr, row => (row[1] >> f.arg) & 1);
    const at = f.kind === 'length' ? 2 : 3;
    return Float64Array.from(tr, row => transform(f.arg, row[at]));
  }

  function signedSums(vals, s) {
    const n = vals[0].length, out = new Float64Array(n);
    vals.forEach((col, i) => { const sg = (s >> i) & 1 ? -1 : 1; for (let r = 0; r < n; r++) out[r] = out[r] + sg * col[r]; });
    return out;
  }

  function upper(sorted, x) {
    let lo = 0, hi = sorted.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (sorted[mid] <= x) lo = mid + 1; else hi = mid; }
    return lo;
  }

  function erm(week, config) {
    const cfg = canon(config), vals = cfg.map(f => column(week, f)), labels = week.train.map(r => r[0]);
    const k = cfg.length;
    let best = null;
    for (let s = 0; s < 2 ** k; s++) {
      const sums = signedSums(vals, s);
      const junk = [], keep = [];
      for (let r = 0; r < sums.length; r++) (labels[r] ? junk : keep).push(sums[r]);
      junk.sort((a, b) => a - b); keep.sort((a, b) => a - b);
      for (let t = -10 * k; t <= 10 * k; t++) {
        const theta = t / 10, err = upper(junk, theta) + keep.length - upper(keep, theta);
        if (!best || err < best.err) best = { err, s, t };
      }
    }
    const sums = signedSums(vals, best.s);
    return { ...best, cfg, k, sums, labels, signs: cfg.map((_, i) => ((best.s >> i) & 1 ? -1 : 1)), theta: best.t / 10 };
  }

  const api = { NAMES, NOISE, N, rng, draw, pearson, scores, filterTop, fit, trueRisk, bestRisk, TRANSFORMS, transform, gap, canon, key, column, erm };
  g.FSModel = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
