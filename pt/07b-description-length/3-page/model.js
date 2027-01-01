(() => {
  const FEATS = [1, 2, 3, 4, 5, 6, 20];
  const ORDER = [6, 0, 1, 2, 3, 4, 5];
  const NOISE = 0.1, DELTA = 0.05, LOG2D = Math.log(2 / DELTA), BAR = 0.2;

  function mt(seed) {
    const s = new Uint32Array(624);
    let i = 0;
    const init = v => {
      s[0] = v >>> 0;
      for (let k = 1; k < 624; k++) {
        const p = s[k - 1] ^ (s[k - 1] >>> 30);
        s[k] = (Math.imul(1812433253, p) + k) >>> 0;
      }
    };
    init(19650218);
    const key = [seed >>> 0];
    let a = 1, b = 0;
    for (let k = Math.max(624, key.length); k; k--) {
      const p = s[a - 1] ^ (s[a - 1] >>> 30);
      s[a] = ((s[a] ^ Math.imul(p, 1664525)) + key[b] + b) >>> 0;
      a++; b++;
      if (a >= 624) { s[0] = s[623]; a = 1; }
      if (b >= key.length) b = 0;
    }
    for (let k = 623; k; k--) {
      const p = s[a - 1] ^ (s[a - 1] >>> 30);
      s[a] = ((s[a] ^ Math.imul(p, 1566083941)) - a) >>> 0;
      a++;
      if (a >= 624) { s[0] = s[623]; a = 1; }
    }
    s[0] = 0x80000000;
    i = 624;
    const next = () => {
      if (i >= 624) {
        for (let k = 0; k < 624; k++) {
          const y = (s[k] & 0x80000000) | (s[(k + 1) % 624] & 0x7fffffff);
          s[k] = s[(k + 397) % 624] ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0);
        }
        i = 0;
      }
      let y = s[i++];
      y ^= y >>> 11;
      y ^= (y << 7) & 0x9d2c5680;
      y ^= (y << 15) & 0xefc60000;
      y ^= y >>> 18;
      return y >>> 0;
    };
    return () => ((next() >>> 5) * 67108864 + (next() >>> 6)) / 9007199254740992;
  }

  const gammaLen = j => 2 * Math.floor(Math.log2(j)) + 1;
  const gamma = j => { const b = j.toString(2); return '0'.repeat(b.length - 1) + b; };
  const bitsOf = h => h.tests.reduce((s, [j]) => s + 2 + gammaLen(j), 2);
  const sizeOf = h => Math.max(1, h.tests.length, ...h.tests.map(([j]) => j));
  function code(h) {
    const parts = [];
    h.tests.forEach(([j, b], t) => { parts.push({ role: 'sinalizador', bits: '1', t }, { role: 'feature', bits: gamma(j), t, j }, { role: 'rótulo', bits: String(b), t }); });
    parts.push({ role: 'fim', bits: '0' }, { role: 'padrão', bits: String(h.d) });
    return parts;
  }
  const codeString = h => code(h).map(p => p.bits).join('');
  function span(h) {
    let lo = 0, w = 1;
    for (const c of codeString(h)) { w /= 2; if (c === '1') lo += w; }
    return [lo, w];
  }

  function predictPattern(h, p) {
    for (const [j, b] of h.tests) if ((p >> FEATS.indexOf(j)) & 1) return b;
    return h.d;
  }
  const TRUTH0 = { tests: [[20, 1], [3, 1]], d: 0 };
  function trueRisk(h, g = TRUTH0) {
    let dis = 0;
    for (let p = 0; p < 128; p++) if (predictPattern(h, p) !== predictPattern(g, p)) dis++;
    return NOISE + (1 - 2 * NOISE) * dis / 128;
  }

  function stream(seed, m, g = TRUTH0) {
    const r = mt(seed), pat = new Uint8Array(m), y = new Uint8Array(m);
    for (let i = 0; i < m; i++) {
      let p = 0;
      for (let f = 0; f < 7; f++) if (r() < 0.5) p |= 1 << f;
      let lab = predictPattern(g, p);
      if (r() < NOISE) lab = 1 - lab;
      pat[i] = p; y[i] = lab;
    }
    return { pat, y, seed, g };
  }
  function counts(S, m) {
    const n0 = new Float64Array(128), n1 = new Float64Array(128);
    for (let i = 0; i < m; i++) (S.y[i] ? n1 : n0)[S.pat[i]]++;
    return { n0, n1, m };
  }
  function errors(h, C) {
    let e = 0;
    for (let p = 0; p < 128; p++) e += predictPattern(h, p) ? C.n0[p] : C.n1[p];
    return e;
  }

  function search(C) {
    const bySize = new Map(), byBits = new Map();
    const keep = (map, key, e, tests, d) => { const o = map.get(key); if (!o || e < o.e) map.set(key, { e, h: { tests: tests.slice(), d } }); };
    const tests = [];
    function rec(rem, used, err, bits, maxf) {
      let z0 = 0, z1 = 0;
      for (const p of rem) { z0 += C.n0[p]; z1 += C.n1[p]; }
      const size = Math.max(1, tests.length, maxf);
      for (const [d, e] of [[0, z1], [1, z0]]) { keep(bySize, size, err + e, tests, d); keep(byBits, bits + 2, err + e, tests, d); }
      for (const f of ORDER) {
        if (used & (1 << f)) continue;
        const fired = [], rest = [];
        for (const p of rem) ((p >> f) & 1 ? fired : rest).push(p);
        let f0 = 0, f1 = 0;
        for (const p of fired) { f0 += C.n0[p]; f1 += C.n1[p]; }
        const j = FEATS[f];
        for (const b of [1, 0]) {
          tests.push([j, b]);
          rec(rest, used | (1 << f), err + (b ? f0 : f1), bits + 2 + gammaLen(j), Math.max(maxf, j));
          tests.pop();
        }
      }
    }
    const all = [];
    for (let p = 0; p < 128; p++) if (C.n0[p] || C.n1[p]) all.push(p);
    rec(all, 0, 0, 0, 0);
    const sizes = [];
    let run = null;
    for (let n = 1; n <= 20; n++) {
      const here = bySize.get(n);
      if (here && (!run || here.e < run.e)) run = here;
      sizes.push({ n, e: run.e, h: run.h });
    }
    const frontier = [];
    [...byBits.keys()].sort((a, b) => a - b).forEach(b => {
      const o = byBits.get(b);
      if (!frontier.length || o.e < frontier[frontier.length - 1].e) frontier.push({ bits: b, e: o.e, h: o.h });
    });
    return { sizes, frontier };
  }

  const fact = [1];
  for (let i = 1; i <= 25; i++) fact.push(fact[i - 1] * i);
  const sizeH = n => { let s = 0; for (let k = 0; k <= n; k++) s += 2 ** k * fact[n] / fact[n - k]; return 2 * s; };
  const sizeHBig = n => { let s = 0n; for (let k = 0; k <= n; k++) { let p = 1n; for (let i = 0; i < k; i++) p *= BigInt(n - i); s += (1n << BigInt(k)) * p; } return 2n * s; };
  const srmNum = (n, w) => Math.log(2 * sizeH(n)) - Math.log(w) + Math.log(1 / DELTA);
  const srmGap = (n, m, w) => Math.sqrt(srmNum(n, w) / (2 * m));
  const mdlNum = bits => bits + LOG2D;
  const mdlGap = (bits, m) => Math.sqrt(mdlNum(bits) / (2 * m));

  const WEIGHTS = {
    signed: n => 6 / (Math.PI ** 2 * n * n),
    halves: n => 2 ** -n,
    all20: n => (n === 20 ? 1 : 0),
    even: n => (n <= 20 ? 1 / 20 : 0),
  };

  function ship(mode, C) {
    const found = search(C), m = C.m;
    if (mode === 'mdl') {
      const rows = found.frontier.map(o => ({ key: o.bits, ls: o.e / m, gap: mdlGap(o.bits, m), h: o.h }));
      rows.forEach(r => { r.bound = r.ls + r.gap; });
      const best = rows.reduce((a, b) => (b.bound < a.bound ? b : a));
      return { mode, m, rows, best };
    }
    const w = WEIGHTS[mode];
    const rows = found.sizes.filter(o => w(o.n) > 0).map(o => ({ key: o.n, ls: o.e / m, gap: srmGap(o.n, m, w(o.n)), h: o.h }));
    rows.forEach(r => { r.bound = r.ls + r.gap; });
    const best = rows.reduce((a, b) => (b.bound < a.bound ? b : a));
    return { mode, m, rows, best };
  }

  function logChoose(n, k) { let s = 0; for (let i = 1; i <= k; i++) s += Math.log((n - k + i) / i); return s; }
  function passChance(bits, m) {
    const cap = Math.floor(m * (BAR - mdlGap(bits, m)) + 1e-9);
    if (cap < 0) return 0;
    let p = 0;
    const lp = Math.log(NOISE), lq = Math.log(1 - NOISE);
    for (let k = 0; k <= Math.min(cap, m); k++) p += Math.exp(logChoose(m, k) + k * lp + (m - k) * lq);
    return Math.min(1, p);
  }

  const api = { FEATS, DELTA, LOG2D, BAR, NOISE, TRUTH0, mt, gamma, gammaLen, bitsOf, sizeOf, code, codeString, span, predictPattern, trueRisk, stream, counts, errors, search, sizeH, sizeHBig, srmNum, srmGap, mdlNum, mdlGap, WEIGHTS, ship, passChance };
  if (typeof window !== 'undefined') window.DlModel = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
