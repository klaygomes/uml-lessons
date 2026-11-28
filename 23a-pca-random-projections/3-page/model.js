(() => {
  function PyRandom(seed) {
    const N = 624, mt = new Uint32Array(N);
    let mti = N, gaussNext = null;
    const initGenrand = s => {
      mt[0] = s >>> 0;
      for (let i = 1; i < N; i++) mt[i] = (Math.imul(1812433253, mt[i - 1] ^ (mt[i - 1] >>> 30)) + i) >>> 0;
    };
    const key = [];
    let v = Math.abs(seed);
    do { key.push(v % 4294967296); v = Math.floor(v / 4294967296); } while (v > 0);
    initGenrand(19650218);
    let i = 1, j = 0;
    for (let k = Math.max(N, key.length); k; k--) {
      mt[i] = ((mt[i] ^ Math.imul(mt[i - 1] ^ (mt[i - 1] >>> 30), 1664525)) + key[j] + j) >>> 0;
      i++; j++;
      if (i >= N) { mt[0] = mt[N - 1]; i = 1; }
      if (j >= key.length) j = 0;
    }
    for (let k = N - 1; k; k--) {
      mt[i] = ((mt[i] ^ Math.imul(mt[i - 1] ^ (mt[i - 1] >>> 30), 1566083941)) - i) >>> 0;
      i++;
      if (i >= N) { mt[0] = mt[N - 1]; i = 1; }
    }
    mt[0] = 0x80000000;
    function u32() {
      if (mti >= N) {
        for (let k = 0; k < N; k++) {
          const y = (mt[k] & 0x80000000) | (mt[(k + 1) % N] & 0x7fffffff);
          mt[k] = mt[(k + 397) % N] ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0);
        }
        mti = 0;
      }
      let y = mt[mti++];
      y ^= y >>> 11;
      y ^= (y << 7) & 0x9d2c5680;
      y ^= (y << 15) & 0xefc60000;
      y ^= y >>> 18;
      return y >>> 0;
    }
    const random = () => ((u32() >>> 5) * 67108864 + (u32() >>> 6)) / 9007199254740992;
    const below = n => {
      const k = Math.floor(Math.log2(n)) + 1;
      let r = u32() >>> (32 - k);
      while (r >= n) r = u32() >>> (32 - k);
      return r;
    };
    function gauss() {
      let z = gaussNext;
      gaussNext = null;
      if (z === null) {
        const x2pi = random() * 2 * Math.PI, g2rad = Math.sqrt(-2 * Math.log(1 - random()));
        z = Math.cos(x2pi) * g2rad;
        gaussNext = Math.sin(x2pi) * g2rad;
      }
      return z;
    }
    return { random, below, randint: (a, b) => a + below(b - a + 1), gauss };
  }

  function draw(m, d, words, seed) {
    const rng = PyRandom(seed), out = [];
    for (let a = 0; a < m; a++) {
      const msg = new Map();
      for (let w = 0; w < words; w++) { const j = rng.below(d); msg.set(j, rng.randint(1, 5)); }
      out.push(msg);
    }
    return out;
  }

  function zColumn(j, n) {
    const rng = PyRandom(j), z = new Float64Array(n);
    for (let i = 0; i < n; i++) z[i] = rng.gauss();
    return z;
  }

  function project(msgs, nMax, seedOf = j => j) {
    const cols = new Map(), P = [];
    for (const msg of msgs) {
      const p = new Float64Array(nMax);
      for (const [j, c] of msg) {
        let z = cols.get(j);
        if (!z) { z = zColumn(seedOf(j), nMax); cols.set(j, z); }
        for (let i = 0; i < nMax; i++) p[i] += c * z[i];
      }
      P.push(p);
    }
    return P;
  }

  function sqDist(a, b) {
    let s = 0;
    for (const [k, v] of a) { const w = b.get(k) || 0; s += (v - w) * (v - w); }
    for (const [k, w] of b) if (!a.has(k)) s += w * w;
    return s;
  }

  function pairs(msgs) {
    const m = msgs.length, sq = new Float64Array(m * (m - 1) / 2);
    let q = 0;
    for (let i = 0; i < m; i++) for (let j = 0; j < i; j++) sq[q++] = sqDist(msgs[i], msgs[j]);
    return sq;
  }

  function ratiosAt(P, sq, n) {
    const m = P.length, out = new Float64Array(sq.length);
    let q = 0;
    for (let i = 0; i < m; i++) {
      const a = P[i];
      for (let j = 0; j < i; j++) {
        const b = P[j];
        let s = 0;
        for (let k = 0; k < n; k++) { const t = a[k] - b[k]; s += t * t; }
        out[q] = s / n / sq[q];
        q++;
      }
    }
    return out;
  }

  const worst = r => { let w = 0; for (const v of r) w = Math.max(w, Math.abs(v - 1)); return w; };
  const jlBound = (Q, eps, n) => 2 * Q * Math.exp(-eps * eps * n / 6);
  const jlDimension = (Q, eps, delta) => Math.ceil(6 * Math.log(2 * Q / delta) / (eps * eps));

  function lostShare(last, week) {
    const seen = new Set();
    last.forEach(msg => msg.forEach((_, j) => seen.add(j)));
    const shares = week.map(msg => {
      let all = 0, out = 0;
      msg.forEach((c, j) => { all += c * c; if (!seen.has(j)) out += c * c; });
      return out / all;
    });
    return { words: seen.size, mean: shares.reduce((a, b) => a + b, 0) / shares.length };
  }

  const SIX = [[3, 2, 0], [2, 2, 1], [4, 3, 0], [0, 1, 3], [1, 0, 4], [0, 0, 2]];
  const SCATTER = [0, 1, 2].map(i => [0, 1, 2].map(j => SIX.reduce((s, x) => s + x[i] * x[j], 0)));
  const TOTAL = SIX.reduce((s, x) => s + x[0] * x[0] + x[1] * x[1] + x[2] * x[2], 0);
  const dir = (phi, theta) => [Math.cos(theta) * Math.cos(phi), Math.cos(theta) * Math.sin(phi), Math.sin(theta)];
  const quad = u => [0, 1, 2].reduce((s, i) => s + u[i] * [0, 1, 2].reduce((t, j) => t + SCATTER[i][j] * u[j], 0), 0);
  const lineError = u => TOTAL - quad(u);
  const planeError = nrm => quad(nrm);

  const api = { PyRandom, draw, zColumn, project, pairs, ratiosAt, worst, jlBound, jlDimension, lostShare, SIX, SCATTER, TOTAL, dir, quad, lineError, planeError };
  if (typeof window !== 'undefined') window.PcaModel = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
