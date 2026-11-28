(function (root, make) {
  const M = make();
  if (typeof module === 'object' && module.exports) module.exports = M;
  else root.BoxModel = M;
})(typeof self !== 'undefined' ? self : this, () => {
  const MARGIN = 0.02, SLIDER = [100, 20000];
  const TRUE2 = [[0.3, 0.8], [0.2, 0.6]];
  const EIGHT = [[[0.35, 0.25], 1], [[0.6, 0.5], 1], [[0.5, 0.3], 1], [[0.75, 0.4], 1],
    [[0.1, 0.3], 0], [[0.9, 0.5], 0], [[0.5, 0.8], 0], [[0.4, 0.1], 0]];
  const CASES = [
    { d: 3, eps: 0.05, delta: 0.05, budget: 12000, start: 6000, box: [[0.3, 0.8], [0.2, 0.6], [0.1, 0.5]] },
    { d: 2, eps: 0.1, delta: 0.05, budget: 4000, start: 2000, box: [[0.3, 0.8], [0.2, 0.6]] },
    { d: 4, eps: 0.12, delta: 0.01, budget: 7500, start: 4000, box: [[0.2, 0.7], [0.3, 0.8], [0.1, 0.6], [0.4, 0.9]] },
    { d: 3, eps: 0.1, delta: 0.01, budget: 7000, start: 3000, box: [[0.25, 0.65], [0.3, 0.9], [0.2, 0.7]] },
    { d: 2, eps: 0.06, delta: 0.02, budget: 7500, start: 3500, box: [[0.1, 0.5], [0.4, 0.9]] },
    { d: 3, eps: 0.08, delta: 0.1, budget: 7500, start: 4000, box: [[0.4, 0.9], [0.1, 0.6], [0.35, 0.75]] },
    { d: 2, eps: 0.04, delta: 0.01, budget: 12000, start: 6000, box: [[0.2, 0.6], [0.25, 0.75]] },
  ];

  function pyRandom(seed) {
    const N = 624, mt = new Uint32Array(N);
    let mti;
    const initGen = s => {
      mt[0] = s >>> 0;
      for (mti = 1; mti < N; mti++) {
        const p = mt[mti - 1] ^ (mt[mti - 1] >>> 30);
        mt[mti] = (Math.imul(1812433253, p) + mti) >>> 0;
      }
    };
    initGen(19650218);
    const key = [seed >>> 0];
    let i = 1, j = 0;
    for (let k = Math.max(N, key.length); k; k--) {
      const p = mt[i - 1] ^ (mt[i - 1] >>> 30);
      mt[i] = ((mt[i] ^ Math.imul(p, 1664525)) + key[j] + j) >>> 0;
      i++; j++;
      if (i >= N) { mt[0] = mt[N - 1]; i = 1; }
      if (j >= key.length) j = 0;
    }
    for (let k = N - 1; k; k--) {
      const p = mt[i - 1] ^ (mt[i - 1] >>> 30);
      mt[i] = ((mt[i] ^ Math.imul(p, 1566083941)) - i) >>> 0;
      i++;
      if (i >= N) { mt[0] = mt[N - 1]; i = 1; }
    }
    mt[0] = 0x80000000;
    mti = N;
    const next = () => {
      if (mti >= N) {
        for (let k = 0; k < N; k++) {
          const y = (mt[k] & 0x80000000) | (mt[(k + 1) % N] & 0x7fffffff);
          mt[k] = mt[(k + 397) % N] ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0);
        }
        mti = 0;
      }
      let y = mt[mti++];
      y ^= y >>> 11; y ^= (y << 7) & 0x9d2c5680; y ^= (y << 15) & 0xefc60000; y ^= y >>> 18;
      return y >>> 0;
    };
    const random = () => ((next() >>> 5) * 67108864 + (next() >>> 6)) / 9007199254740992;
    return { random, uniform: (a, b) => a + (b - a) * random() };
  }

  const inside = (x, box) => box.every(([lo, hi], j) => lo <= x[j] && x[j] <= hi);

  let auditorCache = null;
  function auditor() {
    if (!auditorCache) {
      const rng = pyRandom(30), xs = [];
      for (let i = 0; i < 10000; i++) { const a = rng.random(), b = rng.random(); xs.push([a, b]); }
      auditorCache = xs.map(x => [x, inside(x, TRUE2) ? 1 : 0]);
    }
    return auditorCache;
  }

  function ends(S, P, j) {
    const asc = P.slice().sort((a, b) => S[a - 1][0][j] - S[b - 1][0][j] || a - b);
    const desc = P.slice().sort((a, b) => S[b - 1][0][j] - S[a - 1][0][j] || a - b);
    return [asc[0], asc[Math.min(1, asc.length - 1)], desc[0], desc[Math.min(1, desc.length - 1)]];
  }

  function compress(S, d, scheme = null) {
    const P = [];
    S.forEach(([, y], i) => { if (y === 1) P.push(i + 1); });
    const flags = scheme || Array.from({ length: 4 * d }, (_, q) => (q % 2 === 0 ? 1 : 0));
    const k = flags.reduce((a, b) => a + b, 0);
    if (!P.length) return Array(k).fill(1);
    if (!scheme) {
      const out = [];
      for (let j = 0; j < d; j++) {
        let lo = P[0], hi = P[0];
        for (const i of P) {
          if (S[i - 1][0][j] < S[lo - 1][0][j]) lo = i;
          if (S[i - 1][0][j] > S[hi - 1][0][j]) hi = i;
        }
        out.push(lo, hi);
      }
      return out;
    }
    const out = [];
    for (let j = 0; j < d; j++) {
      const e = ends(S, P, j);
      for (let q = 0; q < 4; q++) if (flags[4 * j + q]) out.push(e[q]);
    }
    return out;
  }

  function rebuild(T, d) {
    const Q = T.filter(([, y]) => y === 1).map(([x]) => x);
    if (!Q.length) return null;
    return Array.from({ length: d }, (_, j) => [Math.min(...Q.map(x => x[j])), Math.max(...Q.map(x => x[j]))]);
  }

  const predict = (box, x) => (box && inside(x, box) ? 1 : 0);
  const volume = box => (box ? box.reduce((p, [lo, hi]) => p * (hi - lo), 1) : 0);

  function certified(LV, k, m, delta) {
    const c = (k * Math.log(m / delta)) / m;
    return LV + Math.sqrt(LV * 4 * c) + 8 * c;
  }

  function minLabels(k, eps, delta) {
    let m = 2 * k;
    while ((8 * k * Math.log(m / delta)) / m > eps) m += 1;
    return m;
  }

  function analyse(S, d) {
    const I = compress(S, d);
    const box = rebuild(I.map(i => S[i - 1]), d);
    const keptSet = new Set(I);
    let errors = 0, vErrors = 0, vCount = 0, junk = 0;
    const wrong = [];
    S.forEach(([x, y], i) => {
      junk += y;
      const bad = predict(box, x) !== y;
      if (bad) { errors += 1; wrong.push(i + 1); }
      if (!keptSet.has(i + 1)) { vCount += 1; if (bad) vErrors += 1; }
    });
    return { I, box, distinct: keptSet.size, errors, wrong, V: vCount, LV: vCount ? vErrors / vCount : 0, junk };
  }

  const valid = (scheme, d) => Array.from({ length: d }, (_, j) => scheme[4 * j] && scheme[4 * j + 2]).every(Boolean);
  const size = scheme => scheme.reduce((a, b) => a + b, 0);

  function counterexample(scheme, d) {
    let j = -1, end = -1;
    for (let q = 0; q < d && j < 0; q++) for (const e of [0, 2]) if (!scheme[4 * q + e]) { j = q; end = e; break; }
    const centre = Array(d).fill(0.5);
    const S = [[centre.slice(), 1], [centre.slice(), 1]];
    for (let i = 0; i < d; i++) for (const v of [0.3, 0.7]) S.push([centre.map((c, q) => (q === i ? v : c)), 1]);
    S.push([Array(d).fill(0.05), 0], [Array(d).fill(0.95), 0]);
    const target = 3 + 2 * j + (end === 2 ? 1 : 0);
    const I = compress(S, d, scheme), box = rebuild(I.map(i => S[i - 1]), d);
    return { S, target, score: j, end: end === 0 ? 'smallest' : 'largest', I, box, missed: predict(box, S[target - 1][0]) === 0 };
  }

  function sample(c, n, seed) {
    const rng = pyRandom(seed), S = [];
    for (let i = 0; i < n; i++) {
      const x = Array.from({ length: c.d }, () => rng.random());
      S.push([x, inside(x, c.box) ? 1 : 0]);
    }
    return S;
  }

  function oneRun(c, m, seed) {
    const S = sample(c, m, seed), I = compress(S, c.d), box = rebuild(I.map(i => S[i - 1]), c.d);
    return volume(c.box) - volume(box);
  }

  function cases() {
    return CASES.map(c => {
      const k = 2 * c.d, need = minLabels(k, c.eps, c.delta), top = Math.min(c.budget, Math.floor(need * (1 + MARGIN)));
      return { ...c, k, need, needNext: minLabels(k + 1, c.eps, c.delta), top };
    });
  }

  function judge(c, scheme, m) {
    const k = size(scheme), ok = valid(scheme, c.d), cert = certified(0, k, m, c.delta);
    const need = ok ? minLabels(k, c.eps, c.delta) : null;
    let kind;
    if (!ok) kind = 'invalid';
    else if (need > c.budget) kind = 'too-big';
    else if (m > c.budget) kind = 'over';
    else if (cert > c.eps) kind = 'short';
    else if (m > Math.floor(need * (1 + MARGIN))) kind = 'wasteful';
    else kind = 'ok';
    return { k, valid: ok, cert, need, kind, ok: kind === 'ok' };
  }

  function dropOne(drop) {
    const rng = pyRandom(16), d = 3;
    let failures = 0, noJunk = 0, keptElsewhere = 0;
    for (let r = 0; r < 300; r++) {
      const lo = Array.from({ length: d }, () => rng.uniform(0, 0.5));
      const hi = lo.map(l => l + rng.uniform(0, 0.5));
      const box = lo.map((l, j) => [l, hi[j]]);
      const S = [];
      for (let i = 0; i < 500; i++) { const x = Array.from({ length: d }, () => rng.random()); S.push([x, inside(x, box) ? 1 : 0]); }
      let P = []; S.forEach(([, y], i) => { if (y) P.push(i); });
      if (!P.length) { P = [0]; noJunk += 1; }
      const I = [];
      for (let j = 0; j < d; j++) {
        let a = P[0], b = P[0];
        for (const i of P) { if (S[i][0][j] < S[a][0][j]) a = i; if (S[i][0][j] > S[b][0][j]) b = i; }
        I.push(a, b);
      }
      const gone = I.splice(drop, 1)[0];
      if (S[gone][1] === 1 && I.includes(gone)) keptElsewhere += 1;
      const T = I.filter(i => S[i][1] === 1).map(i => S[i][0]);
      const lo2 = Array.from({ length: d }, (_, j) => (T.length ? Math.min(...T.map(x => x[j])) : 1));
      const hi2 = Array.from({ length: d }, (_, j) => (T.length ? Math.max(...T.map(x => x[j])) : 0));
      const rb = lo2.map((l, j) => [l, hi2[j]]);
      if (S.some(([x, y]) => (inside(x, rb) ? 1 : 0) !== y)) failures += 1;
    }
    return { runs: 300, failures, noJunk, keptElsewhere };
  }

  return { MARGIN, SLIDER, TRUE2, EIGHT, pyRandom, inside, auditor, compress, rebuild, predict, volume, certified, minLabels,
    analyse, valid, size, counterexample, sample, oneRun, cases, judge, dropOne };
});
