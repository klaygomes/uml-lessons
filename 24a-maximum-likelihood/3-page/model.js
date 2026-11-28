window.MleModel = (() => {
  const D = 200, PRIOR = 0.5, FRESH = 2000;
  const MENU = [0, 1e-9, 0.1, 0.5, 1, 2, 5, 20];

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), a | 1);
      t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function world(seed, { permute = false, train = 1000, d = D } = {}) {
    const r = rng(seed);
    const ranks = Array.from({ length: d }, (_, j) => j + 1);
    if (permute) for (let i = d - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ranks[i], ranks[j]] = [ranks[j], ranks[i]]; }
    const junk = [], keep = [];
    for (let j = 0; j < d; j++) {
      const hi = 0.6 * ranks[j] ** -0.8, lo = 0.15 * ranks[j] ** -0.8;
      junk.push(j % 2 === 0 ? hi : lo); keep.push(j % 2 === 0 ? lo : hi);
    }
    const cum = { 1: new Int32Array((train + 1) * d), 0: new Int32Array((train + 1) * d) };
    for (const [y, th] of [[1, junk], [0, keep]]) {
      const c = cum[y];
      for (let i = 0; i < train; i++) for (let j = 0; j < d; j++) c[(i + 1) * d + j] = c[i * d + j] + (r() < th[j] ? 1 : 0);
    }
    const fresh = [];
    for (let i = 0; i < FRESH; i++) {
      const y = r() < PRIOR ? 1 : 0, th = y ? junk : keep, x = new Uint8Array(d);
      for (let j = 0; j < d; j++) x[j] = r() < th[j] ? 1 : 0;
      fresh.push({ y, x });
    }
    return { d, train, junk, keep, cum, fresh };
  }

  function counts(w, y, m) { return Array.from(w.cum[y].subarray(m * w.d, (m + 1) * w.d)); }

  function estimates(w, m, alpha) {
    const out = {};
    for (const y of [1, 0]) out[y] = counts(w, y, m).map(c => (c + alpha) / (m + 2 * alpha));
    return out;
  }

  function logP(x, th) {
    let s = 0;
    for (let j = 0; j < th.length; j++) {
      const p = x[j] ? th[j] : 1 - th[j];
      if (p <= 0) return -Infinity;
      s += Math.log(p);
    }
    return s;
  }

  function run(w, m, alpha, show = 0) {
    const th = estimates(w, m, alpha);
    let crash = 0, certain = 0, wrong = 0, filed = 0, loss = 0, inf = false;
    const sample = [];
    for (const { y, x } of w.fresh) {
      const s1 = logP(x, th[1]) + Math.log(PRIOR), s0 = logP(x, th[0]) + Math.log(1 - PRIOR);
      const own = y ? s1 : s0;
      if (own === -Infinity) inf = true; else loss += -(own - Math.log(0.5));
      let kind = 'fine', p = null;
      if (s1 === -Infinity && s0 === -Infinity) { crash++; kind = 'crash'; }
      else {
        if (s1 === -Infinity || s0 === -Infinity) { certain++; kind = 'certain'; }
        filed++;
        if ((s1 > s0 ? 1 : 0) !== y) wrong++;
        p = s1 === -Infinity ? 0 : s0 === -Infinity ? 1 : 1 / (1 + Math.exp(s0 - s1));
      }
      if (sample.length < show) {
        const words = [];
        for (let j = 0; j < x.length; j++) if (x[j]) words.push({ j, zero1: th[1][j] === 0, zero0: th[0][j] === 0 });
        sample.push({ y, kind, p, words });
      }
    }
    const n = w.fresh.length;
    return { crash: crash / n, certain: certain / n, error: filed ? wrong / filed : null, logloss: inf ? null : loss / n,
      unseen: [th[1].filter(t => t === 0).length, th[0].filter(t => t === 0).length], th, sample };
  }

  const accuracy = (m, a, d, delta) => Math.sqrt(Math.log(4 * d / delta) / (2 * m)) + a / (m + 2 * a);
  const excess = (m, a) => (a === 0 ? Infinity : (m / 4 + a * a) / (a * (m + a)));
  function fewest(a, wk, top = 5000) {
    for (let m = 1; m <= top; m++) if (accuracy(m, a, wk.d, wk.delta) <= wk.acc && excess(m, a) <= wk.exc) return m;
    return null;
  }

  return { D, PRIOR, FRESH, MENU, rng, world, counts, estimates, run, accuracy, excess, fewest };
})();
