window.NflModel = (() => {
  const POINTS = [16, 12, 8, 6, 4, 3, 2, 1], N = 256, CUT = 26;
  const pop = v => { let n = 0; for (let x = v; x; x &= x - 1) n++; return n; };
  const truthOf = x => (POINTS.reduce((s, p, b) => s + ((x >> (7 - b)) & 1) * p, 0) >= CUT ? 1 : 0);
  const TRUTH = Uint8Array.from({ length: N }, (_, x) => truthOf(x));

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const RULES = ['keep', 'junk', 'majority', 'nearest'];
  const bitOf = j => 1 << (7 - j);

  const act1Cache = new Map();
  function act1(m) {
    if (act1Cache.has(m)) return act1Cache.get(m);
    const fact = [1]; for (let i = 1; i <= m; i++) fact.push(fact[i - 1] * i);
    const bySeen = new Float64Array(256), maj = new Float64Array(256), counts = new Array(8).fill(0);
    const total = 8 ** m;
    function visit(j, left) {
      if (j === 7) {
        counts[7] = left;
        let w = fact[m], seen = 0;
        for (let i = 0; i < 8; i++) { w /= fact[counts[i]]; if (counts[i]) seen |= bitOf(i); }
        w /= total;
        bySeen[seen] += w;
        const unseen = ~seen & 255;
        for (let t = 0; t < 256; t++) {
          let votes = 0;
          for (let i = 0; i < 8; i++) if (counts[i] && (t & bitOf(i))) votes += counts[i];
          maj[t] += w * pop((2 * votes > m ? ~t : t) & unseen) / 8;
        }
        return;
      }
      for (let c = 0; c <= left; c++) { counts[j] = c; visit(j + 1, left - c); }
    }
    visit(0, m);
    const out = { keep: new Float64Array(256), junk: new Float64Array(256), majority: maj, nearest: new Float64Array(256) };
    for (let seen = 1; seen < 256; seen++) {
      const w = bySeen[seen];
      if (!w) continue;
      const unseen = ~seen & 255;
      const near = Array.from({ length: 8 }, (_, j) => {
        let best = -1, bd = 9;
        for (let s = 0; s < 8; s++) if (seen & bitOf(s)) { const d = pop(s ^ j); if (d < bd) { bd = d; best = s; } }
        return best;
      });
      for (let t = 0; t < 256; t++) {
        out.keep[t] += w * pop(t & unseen) / 8;
        out.junk[t] += w * pop(~t & unseen) / 8;
        let h = t & seen;
        for (let j = 0; j < 8; j++) if ((unseen & bitOf(j)) && (t & bitOf(near[j]))) h |= bitOf(j);
        out.nearest[t] += w * pop(h ^ t) / 8;
      }
    }
    const stats = {};
    RULES.forEach(rule => {
      const r = out[rule];
      let sum = 0, worst = 0, at = 0, above = 0;
      for (let t = 0; t < 256; t++) {
        sum += r[t];
        if (r[t] > worst + 1e-12) { worst = r[t]; at = t; }
        if (r[t] >= 0.25 - 1e-12) above++;
      }
      stats[rule] = { risks: r, average: sum / 256, worst, worstAt: at, above };
    });
    act1Cache.set(m, stats);
    return stats;
  }
  const targetString = t => t.toString(2).padStart(8, '0');

  const cellsOf = k => {
    const cells = 1 << k, size = N / cells, junk = new Uint16Array(cells);
    for (let x = 0; x < N; x++) junk[x >> (8 - k)] += TRUTH[x];
    return { cells, size, junk };
  };
  const CELLS = Array.from({ length: 9 }, (_, k) => cellsOf(k));
  const approxWrong = k => { const c = CELLS[k]; let w = 0; for (let i = 0; i < c.cells; i++) w += Math.min(c.junk[i], c.size - c.junk[i]); return w; };
  const APPROX = Array.from({ length: 9 }, (_, k) => approxWrong(k) / N);

  const LF = [0]; for (let i = 1; i <= 2000; i++) LF.push(LF[i - 1] + Math.log(i));
  const binom = (n, k, p) => {
    if (p <= 0) return k === 0 ? 1 : 0;
    if (p >= 1) return k === n ? 1 : 0;
    return Math.exp(LF[n] - LF[k] - LF[n - k] + k * Math.log(p) + (n - k) * Math.log(1 - p));
  };
  const expCache = new Map();
  function expected(k, m) {
    const key = `${k}:${m}`;
    if (expCache.has(key)) return expCache.get(key);
    const { cells, size, junk } = CELLS[k], p = 1 / cells;
    const pn = Array.from({ length: m + 1 }, (_, n) => binom(m, n, p));
    const byJ = new Map();
    let wrong = 0;
    for (let i = 0; i < cells; i++) {
      const j = junk[i];
      if (!byJ.has(j)) {
        const q = j / size;
        let pJunk = 0;
        for (let n = 1; n <= m; n++) {
          if (pn[n] < 1e-300) continue;
          let tail = 0;
          for (let v = Math.floor(n / 2) + 1; v <= n; v++) tail += binom(n, v, q);
          pJunk += pn[n] * tail;
        }
        byJ.set(j, pJunk);
      }
      const pj = byJ.get(j);
      wrong += pj * (size - j) + (1 - pj) * j;
    }
    const v = wrong / N;
    expCache.set(key, v);
    return v;
  }

  function train(k, m, r) {
    const { cells, size, junk } = CELLS[k], votes = new Int32Array(cells), tot = new Int32Array(cells);
    for (let i = 0; i < m; i++) { const x = Math.floor(r() * N), c = x >> (8 - k); tot[c]++; votes[c] += TRUTH[x]; }
    let wrong = 0, occupied = 0;
    for (let c = 0; c < cells; c++) { if (tot[c]) occupied++; wrong += 2 * votes[c] > tot[c] ? size - junk[c] : junk[c]; }
    return { risk: wrong / N, occupied };
  }
  const thinCells = (k, m) => {
    const p = 1 / (1 << k);
    return p >= 1 ? 0 : (1 - p) ** m + m * p * (1 - p) ** (m - 1);
  };

  return { POINTS, TRUTH, RULES, act1, targetString, APPROX, expected, train, thinCells, rng, pop };
})();
