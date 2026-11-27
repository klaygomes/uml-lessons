window.UcSim = (() => {
  const BEST = 0.25, SPREAD = 0.15;

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const risk = (k, j) => BEST + SPREAD * j / k;
  const certified = (k, eps, delta) => Math.ceil(Math.log(2 * k / delta) / (2 * eps * eps));

  function table(m, p) {
    const mode = Math.min(m, Math.floor((m + 1) * p)), up = [1], down = [];
    for (let c = mode, v = 1; c < m;) { v *= (m - c) * p / ((c + 1) * (1 - p)); c++; if (v < 1e-18) break; up.push(v); }
    for (let c = mode, v = 1; c > 0;) { v *= c * (1 - p) / ((m - c + 1) * p); c--; if (v < 1e-18) break; down.push(v); }
    const pmf = [...down.reverse(), ...up], lo = mode - down.length, cdf = new Float64Array(pmf.length);
    const total = pmf.reduce((a, b) => a + b, 0);
    let run = 0;
    pmf.forEach((v, i) => { run += v / total; cdf[i] = run; });
    cdf[cdf.length - 1] = 1;
    return { lo, cdf };
  }

  const worlds = new Map();
  function world(k, m) {
    const key = `${k}:${m}`;
    if (worlds.has(key)) return worlds.get(key);
    if (worlds.size > 3) worlds.delete(worlds.keys().next().value);
    const w = { k, m, rows: Array.from({ length: k }, (_, j) => table(m, risk(k, j))) };
    worlds.set(key, w);
    return w;
  }

  function draw(t, u) {
    const c = t.cdf;
    let a = 0, b = c.length - 1;
    while (a < b) { const h = (a + b) >> 1; if (c[h] > u) b = h; else a = h + 1; }
    return t.lo + a;
  }

  function week(w, r) {
    const counts = new Int32Array(w.k);
    for (let j = 0; j < w.k; j++) counts[j] = draw(w.rows[j], r());
    return counts;
  }

  function judge(w, counts, r, eps) {
    const { k, m } = w, E = Math.round(eps * 100);
    let low = Infinity, ties = 0, win = -1, worst = 0, worstRow = 0;
    for (let j = 0; j < k; j++) {
      const c = counts[j];
      if (c < low) { low = c; ties = 1; win = j; } else if (c === low) { ties++; if (r() * ties < 1) win = j; }
      const gap = Math.abs(100 * k * c - m * (25 * k + 15 * j));
      if (gap > worst) { worst = gap; worstRow = j; }
    }
    const shownGap = m * (25 * k + 15 * win) - 100 * k * low;
    return {
      win, worstRow,
      shown: low / m,
      delivered: risk(k, win),
      worst: worst / (100 * k * m),
      nonrep: worst > E * k * m,
      off: shownGap > E * k * m,
      broke: shownGap > E * k * m || 15 * win > 2 * E * k,
    };
  }

  function batch(k, m, eps, seed) {
    const w = world(k, m), r = rng(seed), acc = { n: 0, shown: 0, delivered: 0, nonrep: 0, off: 0, broke: 0, marks: [] };
    return {
      w,
      run(n) {
        let last = null;
        for (let i = 0; i < n; i++) {
          const counts = week(w, r), j = judge(w, counts, r, eps);
          acc.n++; acc.shown += j.shown; acc.delivered += j.delivered;
          acc.nonrep += j.nonrep; acc.off += j.off; acc.broke += j.broke;
          acc.marks.push((j.nonrep ? 1 : 0) | (j.off ? 2 : 0) | (j.broke ? 4 : 0));
          last = { counts, ...j };
        }
        return last;
      },
      get stats() {
        const n = acc.n || 1;
        return { n: acc.n, shown: acc.shown / n, delivered: acc.delivered / n, nonrep: acc.nonrep / n, off: acc.off / n, broke: acc.broke / n, marks: acc.marks };
      },
    };
  }

  function oneWeek(k, m, eps, seed) {
    const w = world(k, m), r = rng(seed), counts = week(w, r);
    return { counts, ...judge(w, counts, r, eps) };
  }

  return { rng, risk, certified, batch, oneWeek, BEST, SPREAD };
})();
