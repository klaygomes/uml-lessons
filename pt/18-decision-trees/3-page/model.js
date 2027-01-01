(root => {
  const D = 29, ETA = 0.1, B = Math.ceil(Math.log2(D + 3));
  const NAMES = ['F', 'L', 'U', 'N'];
  const name = i => NAMES[i] || `x${i + 1}`;

  function pyRandom(seed) {
    const N = 624, mt = new Uint32Array(N);
    let idx = N;
    mt[0] = 19650218;
    for (let i = 1; i < N; i++) mt[i] = (Math.imul(1812433253, mt[i - 1] ^ (mt[i - 1] >>> 30)) + i) >>> 0;
    const key = [seed >>> 0];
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
    function next() {
      if (idx >= N) {
        for (let k = 0; k < N; k++) {
          const y = (mt[k] & 0x80000000) | (mt[(k + 1) % N] & 0x7fffffff);
          mt[k] = mt[(k + 397) % N] ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0);
        }
        idx = 0;
      }
      let y = mt[idx++];
      y ^= y >>> 11;
      y ^= (y << 7) & 0x9d2c5680;
      y ^= (y << 15) & 0xefc60000;
      y ^= y >>> 18;
      return y >>> 0;
    }
    return () => { const a = next() >>> 5, b = next() >>> 6; return (a * 67108864 + b) / 9007199254740992; };
  }

  const f = x => (x[2] === 1 && (x[0] === 1 || x[1] === 1) ? 1 : 0);

  function draw(m, seed) {
    const rnd = pyRandom(seed), X = [], Y = [];
    for (let n = 0; n < m; n++) {
      const x = new Uint8Array(D);
      for (let i = 0; i < D; i++) x[i] = rnd() < 0.5 ? 1 : 0;
      const t = f(x);
      X.push(x); Y.push(rnd() >= ETA ? t : 1 - t);
    }
    return { X, Y };
  }

  const H = a => { let s = 0; if (a > 0) s += -a * Math.log2(a); const b = 1 - a; if (b > 0) s += -b * Math.log2(b); return s; };
  const GAINS = { err: a => Math.min(a, 1 - a), info: H, gini: a => 2 * a * (1 - a) };

  function gain(W, S, i, C) {
    const n = S.length;
    let n1 = 0, j1 = 0, js = 0;
    for (const k of S) { const y = W.Y[k]; js += y; if (W.X[k][i] === 1) { n1++; j1 += y; } }
    const n0 = n - n1, j0 = js - j1;
    let after = 0;
    if (n1) after += n1 / n * C(j1 / n1);
    if (n0) after += n0 / n * C(j0 / n0);
    return C(js / n) - after;
  }

  function id3(W, S, A, gname, depth = Infinity) {
    const C = GAINS[gname];
    let ones = 0;
    for (const k of S) ones += W.Y[k];
    if (ones === S.length) return 1;
    if (ones === 0) return 0;
    if (!A.length || depth <= 0) return 2 * ones >= S.length ? 1 : 0;
    let top = -Infinity, j = -1;
    for (const i of A) { const g = gain(W, S, i, C); if (g > top) { top = g; j = i; } }
    const rest = A.filter(i => i !== j);
    const yes = [], no = [];
    for (const k of S) (W.X[k][j] === 1 ? yes : no).push(k);
    return [j, id3(W, yes, rest, gname, depth - 1), id3(W, no, rest, gname, depth - 1)];
  }

  const isLeaf = T => typeof T === 'number';
  const nodes = T => (isLeaf(T) ? 1 : 1 + nodes(T[1]) + nodes(T[2]));
  const leaves = T => (isLeaf(T) ? 1 : leaves(T[1]) + leaves(T[2]));
  const depthOf = T => (isLeaf(T) ? 0 : 1 + Math.max(depthOf(T[1]), depthOf(T[2])));
  function predict(T, x) { while (!isLeaf(T)) T = x[T[0]] === 1 ? T[1] : T[2]; return T; }
  function errors(W, T, S) { let e = 0; for (const k of S) if (predict(T, W.X[k]) !== W.Y[k]) e++; return e; }
  const LOG = delta => Math.log(2 / delta);
  const boundOf = (e, n, m, delta = 0.05) => e / m + Math.sqrt(((n + 1) * B + LOG(delta)) / (2 * m));
  const sizeTerm = (n, m, delta = 0.05) => Math.sqrt(((n + 1) * B + LOG(delta)) / (2 * m));

  function prune(W, T, S, delta = 0.05) {
    const m = S.length;
    let E = errors(W, T, S), N = nodes(T);
    function walk(node, idx) {
      if (isLeaf(node)) return node;
      const yes = [], no = [];
      for (const k of idx) (W.X[k][node[0]] === 1 ? yes : no).push(k);
      const y2 = walk(node[1], yes), n2 = walk(node[2], no);
      const cur = [node[0], y2, n2];
      const eSub = errors(W, cur, idx), nSub = nodes(cur);
      let best = null;
      [cur, 1, 0, y2, n2].forEach((sub, k) => {
        const e = E - eSub + errors(W, sub, idx), n = N - nSub + nodes(sub), b = boundOf(e, n, m, delta);
        if (!best || b < best.b) best = { b, sub, e, n };
      });
      E = best.e; N = best.n;
      return best.sub;
    }
    return walk(T, S);
  }

  function trueRisk(T) {
    function walk(T, fixed, depth) {
      if (isLeaf(T)) {
        const free = [0, 1, 2].filter(i => !(i in fixed));
        let bad = 0;
        for (let v = 0; v < 1 << free.length; v++) {
          const x = [0, 0, 0];
          for (const i in fixed) if (i < 3) x[i] = fixed[i];
          free.forEach((i, b) => { x[i] = (v >> (free.length - 1 - b)) & 1; });
          bad += f(x) !== T ? 1 : 0;
        }
        return bad / 2 ** free.length * 2 ** -depth;
      }
      return walk(T[1], { ...fixed, [T[0]]: 1 }, depth + 1) + walk(T[2], { ...fixed, [T[0]]: 0 }, depth + 1);
    }
    return ETA + 0.8 * walk(T, {}, 0);
  }

  function rules(T, path = []) {
    if (isLeaf(T)) return [{ path, label: T }];
    return [...rules(T[1], [...path, [T[0], 1]]), ...rules(T[2], [...path, [T[0], 0]])];
  }

  function grow(W, m, { gname = 'info', depth = Infinity, pruned = false, delta = 0.05 } = {}) {
    const S = Array.from({ length: m }, (_, k) => k), A = Array.from({ length: D }, (_, i) => i);
    let T = id3(W, S, A, gname, depth);
    if (pruned) T = prune(W, T, S, delta);
    const e = errors(W, T, S), n = nodes(T);
    return { T, m, n, leaves: leaves(T), depth: depthOf(T), e, LS: e / m, bound: boundOf(e, n, m, delta), size: sizeTerm(n, m, delta), LD: trueRisk(T) };
  }

  function binomCdf(k, m, p) {
    if (k < 0) return 0;
    if (k >= m) return 1;
    let lp = m * Math.log(1 - p), s = 0;
    const r = Math.log(p) - Math.log(1 - p);
    for (let i = 0; i <= k; i++) { s += Math.exp(lp); lp += Math.log((m - i) / (i + 1)) + r; }
    return Math.min(1, s);
  }

  const api = { D, ETA, B, name, pyRandom, draw, gain, GAINS, id3, nodes, leaves, depthOf, predict, errors, boundOf, sizeTerm, prune, trueRisk, rules, grow, binomCdf, f };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TreeModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
