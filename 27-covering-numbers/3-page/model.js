(() => {
  const D = 2;
  const CASES = [
    { name: 'the password-reset queue', eps: 0.28, delta: 0.01, budget: 10000 },
    { name: 'the invoices queue', eps: 0.22, delta: 0.05, budget: 15000 },
    { name: 'the security-alerts queue', eps: 0.30, delta: 0.001, budget: 9000 },
    { name: 'the newsletters queue', eps: 0.26, delta: 0.1, budget: 11000 },
    { name: 'the travel queue', eps: 0.24, delta: 0.02, budget: 13000 },
    { name: 'the support queue', eps: 0.27, delta: 0.005, budget: 10000 },
  ];
  const RULES = ['naive', 'min', 'round'];

  const perAxis = (k, rule) => rule === 'naive' ? 2 ** k : rule === 'min' ? Math.ceil(2 ** k * Math.sqrt(D)) : Math.ceil(2 ** (k + 1) * Math.sqrt(D));
  const gridSize = (k, rule) => perAxis(k, rule) ** D;
  const coverRadius = (k, rule) => Math.sqrt(D) / perAxis(k, rule);
  const valid = rule => rule !== 'naive';
  const perAxisAt = rc => Math.ceil(Math.sqrt(D) / rc);

  function chain(m, M, rule = 'min') {
    const c = Math.sqrt(m);
    let s = 0;
    for (let k = 1; k <= M; k++) s += 2 ** -k * Math.sqrt(Math.log(gridSize(k, rule)));
    return c * 2 ** -M / Math.sqrt(m) + 6 * c / m * s;
  }
  function parts(m, M, rule = 'min') {
    const c = Math.sqrt(m);
    let s = 0;
    for (let k = 1; k <= M; k++) s += 2 ** -k * Math.sqrt(Math.log(gridSize(k, rule)));
    return { rounding: c * 2 ** -M / Math.sqrt(m), links: 6 * c / m * s };
  }
  function bestM(m, rule = 'min') {
    let k = 0;
    while (6 * Math.sqrt(Math.log(gridSize(k + 1, rule))) <= Math.sqrt(m)) k += 1;
    return k;
  }
  const conf = (m, delta) => Math.sqrt(2 * Math.log(2 / delta) / m);
  const gap = (m, M, delta, rule = 'min') => 2 * chain(m, M, rule) + conf(m, delta);
  const CLOSED = 6 * (Math.sqrt(D * Math.log(2 * Math.sqrt(D))) + 2 * Math.sqrt(D));
  const closedGap = (m, delta) => 2 * CLOSED / Math.sqrt(m) + conf(m, delta);

  function fewest(eps, delta, rule = 'min', step = 1) {
    let m = 100;
    while (gap(m, Math.max(1, bestM(m, rule)), delta, rule) > eps) m += step;
    return m;
  }

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0);
    };
  }
  const popcount = x => { x -= (x >>> 1) & 0x55555555; x = (x & 0x33333333) + ((x >>> 2) & 0x33333333); return (((x + (x >>> 4)) & 0x0F0F0F0F) * 0x01010101) >>> 24; };
  function signSum(next, n) {
    let ones = 0, left = n;
    while (left >= 32) { ones += popcount(next()); left -= 32; }
    if (left) ones += popcount(next() & ((1 << left) - 1) >>> 0);
    return 2 * ones - n;
  }
  function signVector(m, seed) {
    const next = rng(seed), half = Math.floor(m / 2);
    return [signSum(next, half), signSum(next, m - half)];
  }
  function bestFit(m, seed) {
    const half = Math.floor(m / 2), [s1, s2] = signVector(m, seed);
    const u = [s1 / Math.sqrt(half), s2 / Math.sqrt(m - half)], len = Math.hypot(...u) || 1;
    return { u, aStar: [u[0] / len, u[1] / len], fit: Math.sqrt(m) * len };
  }
  function measuredR(m, vectors = 2000, seed = 27) {
    const next = rng(seed), half = Math.floor(m / 2);
    let total = 0;
    for (let i = 0; i < vectors; i++) {
      const s1 = signSum(next, half), s2 = signSum(next, m - half);
      total += Math.sqrt(s1 * s1 / half + s2 * s2 / (m - half));
    }
    return Math.sqrt(m) * total / vectors / m;
  }

  function nearest(t, n) {
    const w = 2 / n, j = Math.min(n - 1, Math.max(0, Math.floor((t + 1) / w)));
    return -1 + w / 2 + j * w;
  }
  function chainPoints(aStar, levels) {
    const pts = [[0, 0]];
    for (let k = 1; k <= levels; k++) {
      const n = perAxis(k, 'min');
      pts.push([nearest(aStar[0], n), nearest(aStar[1], n)]);
    }
    return pts;
  }

  const api = { D, CASES, RULES, perAxis, perAxisAt, gridSize, coverRadius, valid, chain, parts, bestM, conf, gap, CLOSED, closedGap, fewest, rng, signVector, bestFit, measuredR, nearest, chainPoints };
  globalThis.CoverModel = api;
})();
