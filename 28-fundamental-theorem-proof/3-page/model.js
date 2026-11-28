(function (root, make) {
  const M = make();
  if (typeof module === 'object' && module.exports) module.exports = M;
  else root.FloorModel = M;
})(typeof self !== 'undefined' ? self : this, () => {
  const MAX_M = 400, MARGIN = 0.02, SLIDER = [10, 1000000];
  const CASES = [
    { d: 2, eps: 0.1, delta: 0.05, cap: 600000 },
    { d: 2, eps: 0.15, delta: 0.05 },
    { d: 6, eps: 0.2, delta: 0.05 },
    { d: 4, eps: 0.15, delta: 0.05 },
    { d: 2, eps: 0.12, delta: 0.1 },
    { d: 4, eps: 0.2, delta: 0.02 },
    { d: 6, eps: 0.15, delta: 0.1 },
    { d: 2, eps: 0.2, delta: 0.01 },
  ];
  const logFact = [0];
  for (let n = 1; n <= MAX_M + 2; n++) logFact[n] = logFact[n - 1] + Math.log(n);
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

  const floorConf = (eps, delta) => Math.log(1 / (4 * delta)) / (2 * eps * eps);
  const mUc = (eps, delta, d) => (64 * d * Math.log(64 / eps ** 2) + 16 * Math.log(4 / delta)) / eps ** 2;
  const mNoisy = (eps, delta, d) => mUc(eps / 2, delta, d);
  const mClean = (eps, delta, d) => (8 / eps) * (2 * d * Math.log(16 * Math.E / eps) + Math.log(2 / delta));
  const mCleanStep = (eps, delta, d) => (8 / eps) * (d * Math.log(16 / eps) + Math.log(2 / delta));
  const shapeNoisy = (eps, delta, d) => (d + Math.log(1 / delta)) / eps ** 2;
  const shapeClean = (eps, delta, d) => (d * Math.log(1 / eps) + Math.log(1 / delta)) / eps;
  const round = (v, k) => Math.round(v * 10 ** k) / 10 ** k;

  function caseRow(c) {
    const { d, eps, delta } = c;
    const noisy = Math.ceil(mNoisy(eps, delta, d)), clean = Math.ceil(mClean(eps, delta, d));
    const cap = c.cap || Math.ceil((1.1 * noisy) / 10000) * 10000;
    return {
      d, eps, delta, cap,
      floor: round(floorConf(eps, delta), 4), floor_int: Math.ceil(floorConf(eps, delta)),
      noisy, noisy_max: Math.floor(noisy * (1 + MARGIN)),
      clean, clean_max: Math.floor(clean * (1 + MARGIN)),
      uc: round(mUc(eps, delta, d), 2), clean_step: round(mCleanStep(eps, delta, d), 2),
      shape_noisy: Math.round(shapeNoisy(eps, delta, d)), shape_clean: Math.round(shapeClean(eps, delta, d)),
    };
  }
  const cases = () => CASES.map(caseRow);

  function judge(c, noisy, clean) {
    const out = { over: noisy + clean > c.cap };
    if (noisy < c.floor) out.noisy = 'below-floor';
    else if (Math.abs(noisy / c.uc - 1) <= MARGIN) out.noisy = 'uc';
    else if (noisy < c.noisy) out.noisy = 'gap';
    else if (noisy > c.noisy_max) out.noisy = 'wasteful';
    else out.noisy = 'ok';
    if (clean < c.clean_step) out.clean = 'gap';
    else if (clean < c.clean) out.clean = 'step';
    else if (clean > c.clean_max) out.clean = clean >= c.noisy ? 'noisy-proof' : 'wasteful';
    else out.clean = 'ok';
    out.ok = !out.over && out.noisy === 'ok' && out.clean === 'ok';
    return out;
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

  return { MAX_M, MARGIN, SLIDER, CASES, voteFail, curveOne, curveTen, floorOne, floorTen, quarterAt, zeroAt,
    floorConf, mUc, mNoisy, mClean, mCleanStep, caseRow, cases, judge, mulberry, round1, play };
});
