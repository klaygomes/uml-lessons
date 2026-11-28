window.SGD = (() => {
  const S = [[[0.8, 0.2], 1], [[0.6, 0.6], 1], [[0.9, 0.4], 1], [[0.1, 0.9], -1], [[0.4, 0.8], -1], [[0.7, 0.3], -1]];

  function twister(seed) {
    const mt = new Uint32Array(624);
    let i = 624;
    mt[0] = 19650218;
    for (let k = 1; k < 624; k++) mt[k] = (Math.imul(1812433253, mt[k - 1] ^ (mt[k - 1] >>> 30)) + k) >>> 0;
    let a = 1, j = 0;
    for (let k = 624; k; k--) {
      mt[a] = ((mt[a] ^ Math.imul(mt[a - 1] ^ (mt[a - 1] >>> 30), 1664525)) + seed + j) >>> 0;
      a++; j = 0;
      if (a >= 624) { mt[0] = mt[623]; a = 1; }
    }
    for (let k = 623; k; k--) {
      mt[a] = ((mt[a] ^ Math.imul(mt[a - 1] ^ (mt[a - 1] >>> 30), 1566083941)) - a) >>> 0;
      a++;
      if (a >= 624) { mt[0] = mt[623]; a = 1; }
    }
    mt[0] = 0x80000000;
    function next() {
      if (i >= 624) {
        for (let k = 0; k < 624; k++) {
          const y = (mt[k] & 0x80000000) | (mt[(k + 1) % 624] & 0x7fffffff);
          mt[k] = mt[(k + 397) % 624] ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0);
        }
        i = 0;
      }
      let y = mt[i++];
      y ^= y >>> 11;
      y ^= (y << 7) & 0x9d2c5680;
      y ^= (y << 15) & 0xefc60000;
      y ^= y >>> 18;
      return y >>> 0;
    }
    return {
      choice(list) {
        let r = next() >>> 29;
        while (r >= list.length) r = next() >>> 29;
        return list[r];
      },
    };
  }

  function objective(w0, w1, lam) {
    let fit = 0;
    for (const [x, y] of S) fit += Math.max(0, 1 - y * (w0 * x[0] + w1 * x[1]));
    return lam / 2 * (w0 * w0 + w1 * w1) + fit / 6;
  }

  const certificate = (lam, T, rho = 1) => 2 * rho ** 2 * (1 + Math.log(T)) / (lam * T);

  function tMin(lam, eps) {
    let hi = 1;
    while (certificate(lam, hi) > eps) hi *= 2;
    let lo = Math.max(1, Math.floor(hi / 2));
    while (hi - lo > 1) {
      const mid = Math.floor((lo + hi) / 2);
      if (certificate(lam, mid) > eps) lo = mid; else hi = mid;
    }
    return certificate(lam, lo) > eps ? hi : lo;
  }

  function run(lam, marks, eta, seed, path = null) {
    const rng = twister(seed), last = Math.max(...marks), at = new Set(marks), out = {};
    let w0 = 0, w1 = 0, s0 = 0, s1 = 0, longest = 0;
    if (path) path.push([0, 0]);
    for (let t = 1; t <= last; t++) {
      s0 += w0; s1 += w1;
      const [x, y] = rng.choice(S);
      let g0 = lam * w0, g1 = lam * w1;
      if (y * (w0 * x[0] + w1 * x[1]) < 1) { g0 -= y * x[0]; g1 -= y * x[1]; }
      longest = Math.max(longest, Math.hypot(g0, g1));
      const step = eta ? eta : 1 / (lam * t);
      w0 -= step * g0; w1 -= step * g1;
      if (path) path.push([w0, w1]);
      if (at.has(t)) out[t] = { avg: [s0 / t, s1 / t], last: [w0, w1], longest };
    }
    return out;
  }

  function batch(lam, list, eta, fStar, runs = 100, offset = 0) {
    const rows = {}, marks = [...new Set(list)];
    marks.forEach(T => { rows[T] = { gaps: [], lastGaps: [], longest: 0 }; });
    for (let k = 0; k < runs; k++) {
      const r = run(lam, marks, eta, offset + k);
      marks.forEach(T => {
        const q = r[T], row = rows[T];
        row.gaps.push(objective(q.avg[0], q.avg[1], lam) - fStar);
        row.lastGaps.push(objective(q.last[0], q.last[1], lam) - fStar);
        row.longest = Math.max(row.longest, q.longest);
      });
    }
    marks.forEach(T => {
      const row = rows[T], sum = a => a.reduce((s, v) => s + v, 0);
      row.mean = sum(row.gaps) / runs;
      row.worst = Math.max(...row.gaps);
      row.lastMean = sum(row.lastGaps) / runs;
    });
    return rows;
  }

  return { S, twister, objective, certificate, tMin, run, batch };
})();
