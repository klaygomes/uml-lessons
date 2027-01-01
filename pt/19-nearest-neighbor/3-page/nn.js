window.NN = (() => {
  function twister(seed) {
    const mt = new Uint32Array(624);
    let mti = 625;
    const initGen = s => {
      mt[0] = s >>> 0;
      for (mti = 1; mti < 624; mti++) {
        const p = mt[mti - 1] ^ (mt[mti - 1] >>> 30);
        mt[mti] = (Math.imul(1812433253, p) + mti) >>> 0;
      }
    };
    const key = [];
    for (let v = Math.abs(seed); ; v = Math.floor(v / 4294967296)) { key.push(v % 4294967296); if (v < 4294967296) break; }
    initGen(19650218);
    let i = 1, j = 0;
    for (let k = Math.max(624, key.length); k; k--) {
      const p = mt[i - 1] ^ (mt[i - 1] >>> 30);
      mt[i] = ((mt[i] ^ Math.imul(p, 1664525)) + key[j] + j) >>> 0;
      i++; j++;
      if (i >= 624) { mt[0] = mt[623]; i = 1; }
      if (j >= key.length) j = 0;
    }
    for (let k = 623; k; k--) {
      const p = mt[i - 1] ^ (mt[i - 1] >>> 30);
      mt[i] = ((mt[i] ^ Math.imul(p, 1566083941)) - i) >>> 0;
      i++;
      if (i >= 624) { mt[0] = mt[623]; i = 1; }
    }
    mt[0] = 0x80000000;
    const next = () => {
      if (mti >= 624) {
        for (let k = 0; k < 624; k++) {
          const y = (mt[k] & 0x80000000) | (mt[(k + 1) % 624] & 0x7fffffff);
          mt[k] = mt[(k + 397) % 624] ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0);
        }
        mti = 0;
      }
      let y = mt[mti++];
      y ^= y >>> 11; y ^= (y << 7) & 0x9d2c5680; y ^= (y << 15) & 0xefc60000; y ^= y >>> 18;
      return y >>> 0;
    };
    return () => ((next() >>> 5) * 67108864 + (next() >>> 6)) / 9007199254740992;
  }

  const clip = v => Math.min(1, Math.max(0, v));
  const etaOf = ([s1, s2], t) => (x, o) => clip(s1 * x[o] + s2 * x[o + 1] - t);

  function draw(rng, m, D, eta, X, Y, row) {
    for (let i = 0; i < m; i++) for (let j = 0; j < D; j++) X[(row + i) * D + j] = rng();
    for (let i = 0; i < m; i++) Y[row + i] = rng() < eta(X, (row + i) * D) ? 1 : 0;
  }

  function world(seed, eta, sizes, D = 30) {
    const rows = sizes.reduce((a, b) => a + b, 0), X = new Float64Array(rows * D), Y = new Uint8Array(rows), rng = twister(seed);
    let row = 0;
    const starts = sizes.map(n => { const r = row; draw(rng, n, D, eta, X, Y, row); row += n; return r; });
    return { X, Y, D, starts, sizes };
  }

  function columns(W, rows, dims) {
    const cols = [];
    for (let d = 0; d < dims; d++) { const c = new Float64Array(rows.length); rows.forEach((r, i) => { c[i] = W.X[r * W.D + d]; }); cols.push(c); }
    const ys = new Uint8Array(rows.length); rows.forEach((r, i) => { ys[i] = W.Y[r]; });
    return { cols, ys, m: rows.length };
  }

  function topK(acc, m, k, bi, bd) {
    let n = 0;
    for (let i = 0; i < m; i++) {
      const v = acc[i];
      if (n === k && v >= bd[k - 1]) continue;
      let p = n < k ? n++ : k - 1;
      while (p > 0 && bd[p - 1] > v) { bd[p] = bd[p - 1]; bi[p] = bi[p - 1]; p--; }
      bd[p] = v; bi[p] = i;
    }
    return n;
  }

  function nearest(acc, m) {
    let best = 0, bv = acc[0];
    for (let i = 1; i < m; i++) if (acc[i] < bv) { bv = acc[i]; best = i; }
    return best;
  }

  function* sweep(T, Q, k, dims, probes = 0) {
    const { cols, ys, m } = T, acc = new Float64Array(m), bi = new Int32Array(k), bd = new Float64Array(k);
    const wrong = new Float64Array(dims), dist = new Float64Array(dims);
    const near = Array.from({ length: dims }, () => new Int32Array(probes)), miss = Array.from({ length: dims }, () => new Uint8Array(probes));
    for (let q = 0; q < Q.m; q++) {
      acc.fill(0);
      for (let d = 0; d < dims; d++) {
        const c = cols[d], v = Q.cols[d][q];
        for (let i = 0; i < m; i++) { const g = c[i] - v; acc[i] += g * g; }
        let label, nn;
        if (k === 1) { nn = nearest(acc, m); label = ys[nn]; } else {
          topK(acc, m, k, bi, bd);
          let s = 0; for (let j = 0; j < k; j++) s += ys[bi[j]];
          label = s > k / 2 ? 1 : 0; nn = bi[0];
        }
        const bad = label !== Q.ys[q];
        if (bad) wrong[d] += 1;
        dist[d] += Math.sqrt(acc[nn]);
        if (q < probes) { near[d][q] = nn; miss[d][q] = bad ? 1 : 0; }
      }
      if (q % 25 === 24) yield (q + 1) / Q.m;
    }
    return { err: Array.from(wrong, w => w / Q.m), dist: Array.from(dist, s => s / Q.m), near, miss };
  }

  function run(gen) { let r = gen.next(); while (!r.done) r = gen.next(); return r.value; }

  function labelMap(T, k, dims, n) {
    const { cols, ys, m } = T, acc = new Float64Array(m), bi = new Int32Array(k), bd = new Float64Array(k), out = new Uint8Array(dims === 1 ? n : n * n);
    const cells = dims === 1 ? n : n * n;
    for (let c = 0; c < cells; c++) {
      const px = ((c % n) + 0.5) / n, py = (Math.floor(c / n) + 0.5) / n;
      for (let i = 0; i < m; i++) { const g = cols[0][i] - px; acc[i] = g * g; }
      if (dims === 2) for (let i = 0; i < m; i++) { const g = cols[1][i] - py; acc[i] += g * g; }
      if (k === 1) out[c] = ys[nearest(acc, m)];
      else { topK(acc, m, k, bi, bd); let s = 0; for (let j = 0; j < k; j++) s += ys[bi[j]]; out[c] = s > k / 2 ? 1 : 0; }
    }
    return out;
  }

  function parts(bayes, c, d, k) {
    return k === 1 ? [2 * bayes, 4 * c * Math.sqrt(d)] : [(1 + Math.sqrt(8 / k)) * bayes, 6 * c * Math.sqrt(d) + k];
  }
  function certificate(bayes, c, d, k, m) { const [a, b] = parts(bayes, c, d, k); return a + b * m ** (-1 / (d + 1)); }
  function needed(bayes, c, d, k, target) {
    const [a, b] = parts(bayes, c, d, k);
    if (a >= target) return null;
    let m = Math.max(1, Math.ceil((b / (target - a)) ** (d + 1)));
    if (m > 1e15) return m;
    while (m > 1 && certificate(bayes, c, d, k, m - 1) <= target) m -= 1;
    while (certificate(bayes, c, d, k, m) > target) m += 1;
    return m;
  }

  return { twister, etaOf, world, columns, sweep, run, labelMap, parts, certificate, needed };
})();
