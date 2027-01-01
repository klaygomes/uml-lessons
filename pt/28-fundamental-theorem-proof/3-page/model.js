(function (root, make) {
  const M = make();
  if (typeof module === 'object' && module.exports) module.exports = M;
  else root.FloorModel = M;
})(typeof self !== 'undefined' ? self : this, () => {
  const MAX_M = 400;
  const FILES = [
    { d: 2, eps: 0.1, delta: 0.05, cards: [
      ['com ruído', 500], ['sem ruído', 3000], ['sem ruído', 20], ['com ruído', 200], ['com ruído', 3000], ['com ruído', 150, 0.01], ['com ruído', 600000]] },
    { d: 6, eps: 0.2, delta: 0.05, cards: [
      ['com ruído', 400000], ['com ruído', 15], ['com ruído', 5000], ['com ruído', 45], ['sem ruído', 400], ['sem ruído', 3000], ['com ruído', 35, 0.01]] },
  ];
  const logFact = [0];
  for (let n = 1; n <= 1000; n++) logFact[n] = logFact[n - 1] + Math.log(n);
  const logChoose = (m, k) => logFact[m] - logFact[k] - logFact[m - k];
  const binom = (m, k, p) => {
    if (p <= 0) return k === 0 ? 1 : 0;
    if (p >= 1) return k === m ? 1 : 0;
    return Math.exp(logChoose(m, k) + k * Math.log(p) + (m - k) * Math.log(1 - p));
  };

  function voteFail(m, eps) {
    const p = (1 - eps) / 2;
    let s = 0;
    for (let k = 0; k <= m; k++) {
      const w = 2 * k > m ? 1 : 2 * k === m ? 0.5 : 0;
      if (w) s += w * binom(m, k, p);
    }
    return s;
  }

  function curveOne(eps) {
    const out = [];
    for (let m = 0; m <= MAX_M; m++) out.push(voteFail(m, eps));
    return out;
  }

  function curveTen(d, rho) {
    const per = curveOne(rho), out = [];
    for (let m = 0; m <= MAX_M; m++) {
      let s = 0;
      for (let n = 0; n <= m; n++) s += binom(m, n, 1 / d) * per[n];
      out.push(s);
    }
    return out;
  }

  const floorOne = (m, eps) => (1 - Math.sqrt(1 - Math.exp(-2 * m * eps * eps))) / 2;
  const floorTen = (m, d, rho) => Math.max(0, (1 - Math.sqrt(2 * rho * rho * m / d)) / 2);
  const quarterAt = (d, rho) => d / (8 * rho * rho);
  const zeroAt = (d, rho) => d / (2 * rho * rho);

  const floorConf = (eps, delta) => Math.log(1 / (4 * delta)) / (2 * eps ** 2);
  const mNoisy = (eps, delta, d) => (256 * d * Math.log(256 / eps ** 2) + 64 * Math.log(4 / delta)) / eps ** 2;
  const mClean = (eps, delta, d) => (8 / eps) * (2 * d * Math.log(16 * Math.E / eps) + Math.log(2 / delta));

  function firstTrue(ok, lo) {
    let hi = lo;
    while (!ok(hi)) hi *= 2;
    while (lo < hi) { const mid = Math.floor((lo + hi) / 2); if (ok(mid)) hi = mid; else lo = mid + 1; }
    return lo;
  }
  const netProved = (eps, delta, d) => firstTrue(
    m => eps * m >= 8 && Math.log(2) + d * Math.log((2 * Math.E * m) / d) - (eps * m) / 4 <= Math.log(delta), d + 1);
  const gapProved = (eps, delta, d) => firstTrue(
    m => Math.sqrt((8 * d * Math.log((Math.E * m) / d)) / m) + Math.sqrt((2 * Math.log(4 / delta)) / m) <= eps / 2, d + 1);
  const twoWorld = (eps, delta) => firstTrue(m => voteFail(m, eps) <= delta, 1);

  function fences(f) {
    const { d, eps, delta } = f;
    return {
      floor: floorConf(eps, delta), noisy: Math.ceil(mNoisy(eps, delta, d)), clean: Math.ceil(mClean(eps, delta, d)),
      two: twoWorld(eps, delta), netProved: netProved(eps, delta, d), gapProved: gapProved(eps, delta, d),
    };
  }

  function judge(f, [line, n, delta = f.delta]) {
    if (n >= Math.ceil((line === 'sem ruído' ? mClean : mNoisy)(f.eps, delta, f.d))) return 'sign';
    if (line === 'com ruído' && (n < floorConf(f.eps, delta) || (n <= MAX_M && voteFail(n, f.eps) > delta))) return 'reject';
    return 'open';
  }

  function mulberry(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function round1(rng, d, bias, m, peek) {
    const b = [], junk = new Array(d).fill(0), keep = new Array(d).fill(0), drops = [];
    for (let i = 0; i < d; i++) b.push(rng() < 0.5 ? 1 : 0);
    for (let r = 0; r < m; r++) {
      const i = d === 1 ? 0 : Math.min(d - 1, Math.floor(rng() * d));
      const y = rng() < (1 + bias) / 2 ? b[i] : 1 - b[i];
      if (y) junk[i] += 1; else keep[i] += 1;
      drops.push([i, y]);
    }
    const allJunk = junk.reduce((a, v) => a + v, 0), allKeep = keep.reduce((a, v) => a + v, 0);
    const guess = [], coin = [];
    for (let i = 0; i < d; i++) {
      if (junk[i] !== keep[i]) { guess.push(junk[i] > keep[i] ? 1 : 0); coin.push(false); continue; }
      if (peek && allJunk !== allKeep) { guess.push(allJunk > allKeep ? 1 : 0); coin.push(false); continue; }
      guess.push(rng() < 0.5 ? 1 : 0); coin.push(true);
    }
    const wrong = guess.reduce((a, g, i) => a + (g !== b[i] ? 1 : 0), 0);
    return { b, junk, keep, drops, guess, coin, wrong };
  }

  function play(seed, d, bias, m, peek, rounds = 1000) {
    const rng = mulberry(seed);
    let wrong = 0;
    for (let t = 0; t < rounds; t++) wrong += round1(rng, d, bias, m, peek).wrong;
    return wrong / (rounds * d);
  }

  return { MAX_M, FILES, voteFail, curveOne, curveTen, floorOne, floorTen, quarterAt, zeroAt,
    floorConf, mNoisy, mClean, fences, judge, mulberry, round1, play };
});
