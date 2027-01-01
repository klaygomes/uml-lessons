(() => {
  const sq = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
  const dist = (p, q) => Math.sqrt(sq(p, q));

  function canon(lab) {
    const map = new Map();
    return lab.map(l => { if (!map.has(l)) map.set(l, map.size); return map.get(l); });
  }
  const same = (a, b) => { const x = canon(a), y = canon(b); return x.every((v, i) => v === y[i]); };
  const count = lab => new Set(lab).size;
  function sizes(lab) {
    const c = new Map();
    lab.forEach(l => c.set(l, (c.get(l) || 0) + 1));
    return [...c.values()].sort((a, b) => a - b);
  }

  function linkage(pts, how, { k = null, r = null, frac = null } = {}) {
    const n = pts.length;
    const clusters = pts.map((_, i) => [i]);
    const D = pts.map(p => pts.map(q => dist(p, q)));
    let bound = r;
    if (frac !== null) { let m = 0; D.forEach(row => row.forEach(v => { if (v > m) m = v; })); bound = frac * m; }
    const heights = [];
    while (clusters.length > 1) {
      if (k !== null && clusters.length <= k) break;
      let best = Infinity, bi = -1, bj = -1;
      for (let i = 0; i < clusters.length; i++) {
        const Di = D[i];
        for (let j = i + 1; j < clusters.length; j++) if (Di[j] < best) { best = Di[j]; bi = i; bj = j; }
      }
      if (bound !== null && best > bound) break;
      heights.push(best);
      const a = clusters[bi].length, b = clusters[bj].length;
      for (let e = 0; e < clusters.length; e++) {
        if (e === bi || e === bj) continue;
        const v = how === 'single' ? Math.min(D[bi][e], D[bj][e]) : how === 'max' ? Math.max(D[bi][e], D[bj][e]) : (a * D[bi][e] + b * D[bj][e]) / (a + b);
        D[bi][e] = v; D[e][bi] = v;
      }
      clusters[bi] = clusters[bi].concat(clusters[bj]);
      clusters.splice(bj, 1);
      D.splice(bj, 1);
      D.forEach(row => row.splice(bj, 1));
    }
    const lab = new Array(n).fill(0);
    clusters.forEach((m, c) => m.forEach(i => { lab[i] = c; }));
    return { lab, heights, bound };
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), a | 1);
      t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function starts(n, k, restarts, seed) {
    const rng = mulberry32(seed * 7919 + k), out = [];
    for (let s = 0; s < restarts; s++) {
      const chosen = [];
      while (chosen.length < k) { const i = Math.floor(rng() * n); if (!chosen.includes(i)) chosen.push(i); }
      out.push(chosen);
    }
    return out;
  }
  function grid(k) {
    return Array.from({ length: k }, (_, i) => {
      const a = Math.PI / 4 + (2 * Math.PI * i) / k;
      return [Number((5 + 3.5 * Math.cos(a)).toFixed(2)), Number((5 + 3.5 * Math.sin(a)).toFixed(2))];
    });
  }

  function assign(pts, mu) {
    return pts.map(p => { let b = 0, bv = Infinity; mu.forEach((m, j) => { const v = sq(p, m); if (v < bv) { bv = v; b = j; } }); return b; });
  }
  function means(pts, lab, mu) {
    const k = mu.length, s = mu.map(() => [0, 0, 0]);
    pts.forEach((p, i) => { const c = s[lab[i]]; c[0] += p[0]; c[1] += p[1]; c[2] += 1; });
    return s.map((c, j) => (c[2] ? [c[0] / c[2], c[1] / c[2]] : mu[j].slice()));
  }
  const costOf = (pts, lab, mu) => pts.reduce((t, p, i) => t + sq(p, mu[lab[i]]), 0);

  function kmeans(pts, mu0) {
    let mu = mu0.map(m => m.slice()), lab = null;
    const log = [], steps = [];
    for (;;) {
      const next = assign(pts, mu);
      const a = costOf(pts, next, mu);
      log.push(a); steps.push({ kind: 'assign', lab: next, mu: mu.map(m => m.slice()), cost: a });
      if (lab && next.every((v, i) => v === lab[i])) break;
      lab = next;
      mu = means(pts, lab, mu);
      const g = costOf(pts, lab, mu);
      log.push(g); steps.push({ kind: 'update', lab, mu: mu.map(m => m.slice()), cost: g });
      if (log.length >= 4 && g >= log[log.length - 3]) break;
    }
    return { lab, mu, log, steps };
  }

  function kmeansRun(pts, k, restarts, seed, init = 'messages') {
    const tries = init === 'grid' ? [grid(k)] : starts(pts.length, k, restarts, seed).map(s => s.map(i => pts[i].slice()));
    let best = null;
    const runs = tries.map(mu => kmeans(pts, mu));
    runs.forEach(r => { if (!best || r.log[r.log.length - 1] < best.log[best.log.length - 1]) best = r; });
    return { ...best, runs };
  }

  function auditLog(pts, run) {
    const log = run.log;
    let monotone = true, up = -1;
    for (let i = 1; i < log.length; i++) if (log[i] > log[i - 1] * (1 + 1e-12) + 1e-9) { monotone = false; up = i; break; }
    const again = assign(pts, run.mu), mu2 = means(pts, again, run.mu);
    const fixed = again.every((v, i) => v === run.lab[i]) && mu2.every((m, j) => sq(m, run.mu[j]) < 1e-18);
    return { monotone, up, fixed, values: log };
  }

  function jacobi(A) {
    const n = A.length, a = A.map(r => r.slice()), V = A.map((_, i) => A.map((__, j) => (i === j ? 1 : 0)));
    for (let sweep = 0; sweep < 60; sweep++) {
      let off = 0;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p][q] * a[p][q];
      if (off < 1e-22) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        const apq = a[p][q];
        if (Math.abs(apq) < 1e-30) continue;
        const theta = (a[q][q] - a[p][p]) / (2 * apq);
        const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
        const c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let r = 0; r < n; r++) {
          const arp = a[r][p], arq = a[r][q];
          a[r][p] = c * arp - s * arq; a[r][q] = s * arp + c * arq;
        }
        for (let r = 0; r < n; r++) {
          const apr = a[p][r], aqr = a[q][r];
          a[p][r] = c * apr - s * aqr; a[q][r] = s * apr + c * aqr;
        }
        for (let r = 0; r < n; r++) {
          const vrp = V[r][p], vrq = V[r][q];
          V[r][p] = c * vrp - s * vrq; V[r][q] = s * vrp + c * vrq;
        }
      }
    }
    return { values: a.map((r, i) => r[i]), vectors: V };
  }

  function spectral(pts, k, sigma, seed) {
    const n = pts.length;
    const W = pts.map((p, r) => pts.map((q, s) => (r === s ? 0 : Math.exp(-sq(p, q) / (sigma * sigma)))));
    const L = W.map((row, r) => row.map((w, s) => (r === s ? row.reduce((t, v) => t + v, 0) : 0) - w));
    const { values, vectors } = jacobi(L);
    const order = values.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0] || x[1] - y[1]).slice(0, k).map(x => x[1]);
    const rows = vectors.map(row => order.map(j => row[j]));
    const run = kmeansRun(rows, k, 10, seed);
    return { lab: run.lab, values: order.map(j => values[j]) };
  }

  function kCost(pts, lab) {
    const k = Math.max(...lab) + 1, mu = means(pts, lab, Array.from({ length: k }, () => [0, 0]));
    return costOf(pts, lab, mu);
  }

  function purity(lab, kinds) {
    const groups = new Map();
    lab.forEach((l, i) => { if (kinds[i] < 4) { if (!groups.has(l)) groups.set(l, []); groups.get(l).push(kinds[i]); } });
    let hit = 0, all = 0;
    groups.forEach(g => { const c = [0, 0, 0, 0]; g.forEach(v => { c[v] += 1; }); hit += Math.max(...c); all += g.length; });
    return hit / all;
  }
  function majority(lab, kinds) {
    const maj = new Map();
    new Set(lab).forEach(l => {
      const c = [0, 0, 0, 0];
      lab.forEach((v, i) => { if (v === l && kinds[i] < 4) c[kinds[i]] += 1; });
      maj.set(l, c.indexOf(Math.max(...c)));
    });
    return maj;
  }

  function permutations(xs) {
    if (xs.length <= 1) return [xs];
    return xs.flatMap((x, i) => permutations([...xs.slice(0, i), ...xs.slice(i + 1)]).map(p => [x, ...p]));
  }
  function movers(a, b) {
    const A = canon(a), B = canon(b), ka = Math.max(...A) + 1, kb = Math.max(...B) + 1;
    const T = Array.from({ length: ka }, () => new Array(kb).fill(0));
    A.forEach((v, i) => { T[v][B[i]] += 1; });
    let match;
    if (Math.max(ka, kb) <= 7) {
      const m = Math.max(ka, kb), cell = (i, j) => (i < ka && j < kb ? T[i][j] : 0);
      let best = -1;
      permutations([...Array(m).keys()]).forEach(p => { const s = p.reduce((t, j, i) => t + cell(i, j), 0); if (s > best) { best = s; match = p; } });
    } else {
      match = T.map(row => row.indexOf(Math.max(...row)));
    }
    return A.map((v, i) => match[v] !== B[i]);
  }
  const moved = (a, b) => movers(a, b).filter(Boolean).length;

  const scaled = (pts, f) => pts.map(p => [p[0] * f, p[1] * f]);

  function cluster(pts, method, opt, seed) {
    if (method === 'kmeans') return kmeansRun(pts, opt.k, opt.restarts || 1, seed, opt.init || 'messages');
    if (method === 'spectral') return spectral(pts, opt.k, opt.sigma, seed);
    if (method === 'bound') return linkage(pts, 'single', { r: opt.r });
    if (method === 'scaled') return linkage(pts, 'single', { frac: opt.frac });
    return linkage(pts, method, { k: opt.k });
  }

  function spec(pts, method, opt, seed, factor = 10) {
    const run = cluster(pts, method, opt, seed);
    const big = cluster(scaled(pts, factor), method, opt, seed);
    const groups = count(run.lab), groups10 = count(big.lab);
    const unitFree = same(run.lab, big.lab);
    const audit = method === 'kmeans' ? auditLog(pts, run) : null;
    return {
      run, big, groups, groups10, unitFree, moved: unitFree ? 0 : moved(run.lab, big.lab),
      line1: groups === 4, line2: unitFree, line3: Boolean(audit && audit.monotone && audit.fixed), audit,
    };
  }

  const api = { sq, dist, canon, same, count, sizes, linkage, mulberry32, starts, grid, assign, means, kmeans, kmeansRun, auditLog, jacobi, spectral, kCost, purity, majority, movers, moved, scaled, cluster, spec };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.ClusterModel = api;
})();
