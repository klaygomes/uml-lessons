(() => {
  const EPS = 1e-9, SETTLE = 0.01, FIT = -1, BUDGET = 40, BATTERY = 40;
  const ROOT2PI = Math.sqrt(2 * Math.PI);
  const TRUTH = { c: [0.7, 0.3], mu: [1, 4] };

  function mt(seed) {
    const N = 624, M = 397, s = new Uint32Array(N);
    let i = N;
    const mul = (a, b) => (Math.imul(a, b) >>> 0);
    const init = x => {
      s[0] = x >>> 0;
      for (let k = 1; k < N; k++) s[k] = (mul(1812433253, (s[k - 1] ^ (s[k - 1] >>> 30)) >>> 0) + k) >>> 0;
    };
    const key = [];
    let n = Math.abs(seed);
    do { key.push(n % 4294967296); n = Math.floor(n / 4294967296); } while (n > 0);
    init(19650218);
    let a = 1, b = 0;
    for (let k = Math.max(N, key.length); k; k--) {
      const p = s[a - 1] ^ (s[a - 1] >>> 30);
      s[a] = (((s[a] ^ mul(p >>> 0, 1664525)) >>> 0) + key[b] + b) >>> 0;
      a++; b++;
      if (a >= N) { s[0] = s[N - 1]; a = 1; }
      if (b >= key.length) b = 0;
    }
    for (let k = N - 1; k; k--) {
      const p = s[a - 1] ^ (s[a - 1] >>> 30);
      s[a] = (((s[a] ^ mul(p >>> 0, 1566083941)) >>> 0) - a) >>> 0;
      a++;
      if (a >= N) { s[0] = s[N - 1]; a = 1; }
    }
    s[0] = 0x80000000;
    function next() {
      if (i >= N) {
        for (let k = 0; k < N; k++) {
          const y = (s[k] & 0x80000000) | (s[(k + 1) % N] & 0x7fffffff);
          s[k] = s[(k + M) % N] ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0);
        }
        i = 0;
      }
      let y = s[i++];
      y ^= y >>> 11;
      y ^= (y << 7) & 0x9d2c5680;
      y ^= (y << 15) & 0xefc60000;
      y ^= y >>> 18;
      return y >>> 0;
    }
    let spare = null;
    const random = () => ((next() >>> 5) * 67108864 + (next() >>> 6)) / 9007199254740992;
    const bits = k => next() >>> (32 - k);
    const below = m => { const k = Math.floor(Math.log2(m)) + 1; let r = bits(k); while (r >= m) r = bits(k); return r; };
    return {
      random,
      gauss(mu = 0, sigma = 1) {
        let z = spare;
        spare = null;
        if (z === null) {
          const x2pi = random() * 2 * Math.PI, g2rad = Math.sqrt(-2 * Math.log(1 - random()));
          z = Math.cos(x2pi) * g2rad;
          spare = Math.sin(x2pi) * g2rad;
        }
        return mu + z * sigma;
      },
      uniform: (lo, hi) => lo + (hi - lo) * random(),
      sample(arr, k) {
        const picked = new Set(), out = [];
        for (let j = 0; j < k; j++) {
          let r = below(arr.length);
          while (picked.has(r)) r = below(arr.length);
          picked.add(r); out.push(arr[r]);
        }
        return out;
      },
    };
  }

  const archives = new Map();
  function archive(seed) {
    if (!archives.has(seed)) {
      const r = mt(seed), xs = [];
      for (let k = 0; k < 140; k++) xs.push(r.gauss(1, 1));
      for (let k = 0; k < 60; k++) xs.push(r.gauss(4, 1));
      archives.set(seed, xs);
    }
    return archives.get(seed);
  }

  const bell = (x, m) => Math.exp(-((x - m) ** 2) / 2) / ROOT2PI;
  function loglik(xs, c, mu) {
    let t = 0;
    for (const x of xs) t += Math.log(c[0] * bell(x, mu[0]) + c[1] * bell(x, mu[1]));
    return t;
  }
  function expected(xs, Q, c, mu) {
    let t = 0;
    xs.forEach((x, i) => { for (let y = 0; y < 2; y++) if (Q[i][y] > 0) t += Q[i][y] * Math.log(c[y] * bell(x, mu[y])); });
    return t;
  }

  function startOf(kind, xs, seed) {
    if (kind === 'story') return { c: [0.5, 0.5], mu: [0, 0.5] };
    if (kind === 'same') return { c: [0.6, 0.4], mu: [2, 2] };
    if (kind === 'random') return { c: [0.5, 0.5], mu: mt(1000 + seed).sample(xs, 2) };
    if (kind === 'tilted') return { c: [0.9, 0.1], mu: mt(seed).sample(xs, 2) };
    throw new Error(kind);
  }

  function run(xs, { e = 'exact', m = 'exact', T = BUDGET, start = 'story', seed = 0 } = {}) {
    let { c, mu } = startOf(start, xs, seed);
    const jit = mt(5000 + seed), lls = [], params = [], fDrops = [];
    let stopped = null;
    for (let t = 0; t <= T; t++) {
      lls.push(loglik(xs, c, mu));
      params.push({ c: c.slice(), mu: mu.slice() });
      if (t === T || stopped !== null) continue;
      const Q = xs.map(x => {
        const w = [0, 1].map(y => (e === 'equal' ? 0.5 : c[y]) * bell(x, mu[y])), s = w[0] + w[1];
        const q = [w[0] / s, w[1] / s];
        return e === 'hard' ? [q[0] >= q[1] ? 1 : 0, q[0] < q[1] ? 1 : 0] : q;
      });
      const n = [0, 1].map(y => Q.reduce((a, q) => a + q[y], 0));
      if (Math.min(...n) === 0) { stopped = t + 1; continue; }
      let newMu = [0, 1].map(y => Q.reduce((a, q, i) => a + q[y] * xs[i], 0) / n[y]);
      if (mu[0] === mu[1] && e !== 'hard') { const avg = xs.reduce((a, x) => a + x, 0) / xs.length; newMu = [avg, avg]; }
      const newC = n.map(v => v / xs.length);
      let nextC = c, nextMu = mu;
      if (m === 'exact') { nextMu = newMu; nextC = newC; }
      else if (m === 'half') { nextMu = mu.map((a, y) => (a + newMu[y]) / 2); nextC = c.map((a, y) => (a + newC[y]) / 2); }
      else if (m === 'centres') nextMu = newMu;
      else if (m === 'jitter') { nextMu = newMu.map(v => v + jit.uniform(-0.3, 0.3)); nextC = newC; }
      if (expected(xs, Q, nextC, nextMu) < expected(xs, Q, c, mu) - EPS) fDrops.push(t + 1);
      c = nextC; mu = nextMu;
    }
    return { lls, params, mu, c, stopped, fDrops };
  }

  const falls = lls => { const out = []; for (let t = 1; t < lls.length; t++) if (lls[t] < lls[t - 1] - EPS) out.push(t); return out; };

  const batteries = new Map();
  function battery(first, e, m) {
    const key = `${first}:${e}:${m}`;
    if (!batteries.has(key)) {
      const runs = [];
      for (let s = first; s < first + BATTERY; s++) {
        const xs = archive(s), r = run(xs, { e, m, T: BUDGET, start: 'story', seed: s });
        r.truth = loglik(xs, TRUTH.c, TRUTH.mu);
        runs.push(r);
      }
      batteries.set(key, runs);
    }
    return batteries.get(key);
  }

  function atT(runs, T) {
    let fell = 0, gain = -Infinity, fit = Infinity, fDrop = 0;
    const curve = [], fellAt = [];
    for (let t = 1; t <= T; t++) { curve.push(Math.max(...runs.map(r => r.lls[t] - r.lls[t - 1]))); fellAt.push(runs.filter(r => r.lls[t] < r.lls[t - 1] - EPS).length); }
    for (const r of runs) {
      const l = r.lls.slice(0, T + 1);
      if (falls(l).length) fell += 1;
      if (r.fDrops.some(t => t <= T)) fDrop += 1;
      gain = Math.max(gain, l[T] - l[T - 1]);
      fit = Math.min(fit, l[T] - r.truth);
    }
    return { falls: fell, gain, fit, fDrop, curve, fellAt };
  }

  function passing(runs) {
    const out = [];
    for (let T = 1; T <= BUDGET; T++) { const v = atT(runs, T); if (v.gain < SETTLE && v.fit >= FIT) out.push(T); }
    return out;
  }

  function sweep(start, e, count = 200) {
    let fell = 0, separated = 0, stopped = 0;
    for (let s = 0; s < count; s++) {
      const r = run(archive(s), { e, start, seed: s });
      if (falls(r.lls).length) fell += 1;
      if (Math.abs(r.mu[0] - r.mu[1]) > 1) separated += 1;
      if (r.stopped !== null) stopped += 1;
    }
    return { falls: fell, separated, stopped, count };
  }

  function tilted(count = 300) {
    let fell = 0;
    for (let s = 0; s < count; s++) if (falls(run(archive(s), { e: 'equal', start: 'tilted', seed: s }).lls).length) fell += 1;
    return { falls: fell, count };
  }

  const api = { EPS, SETTLE, FIT, BUDGET, BATTERY, TRUTH, mt, archive, bell, loglik, run, falls, battery, atT, passing, sweep, tilted };
  if (typeof window !== 'undefined') window.EmModel = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
