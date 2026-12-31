(function (root, make) {
  const M = make();
  if (typeof module === 'object' && module.exports) module.exports = M;
  else root.BoxModel = M;
})(typeof self !== 'undefined' ? self : this, () => {
  const EIGHT = [[[0.35, 0.25], 1], [[0.6, 0.5], 1], [[0.5, 0.3], 1], [[0.75, 0.4], 1],
    [[0.1, 0.3], 0], [[0.9, 0.5], 0], [[0.5, 0.8], 0], [[0.4, 0.1], 0]];
  const TICKS = [[0, 'fewest'], [1, 'second fewest'], [3, 'second most'], [2, 'most']];
  const BOX3 = [[0.3, 0.8], [0.2, 0.6], [0.1, 0.5]];

  const inside = (x, box) => box.every(([lo, hi], j) => lo <= x[j] && x[j] <= hi);
  const predict = (box, x) => (box && inside(x, box) ? 1 : 0);

  function rebuild(T, d) {
    const Q = T.filter(([, y]) => y === 1).map(([x]) => x);
    if (!Q.length) return null;
    return Array.from({ length: d }, (_, j) => [Math.min(...Q.map(x => x[j])), Math.max(...Q.map(x => x[j]))]);
  }

  function test(S, I, d = 2) {
    const box = rebuild(I.map(i => S[i - 1]), d), kept = new Set(I);
    const tested = [], wrong = [];
    S.forEach(([x, y], i) => {
      if (kept.has(i + 1)) return;
      tested.push(i + 1);
      if (predict(box, x) !== y) wrong.push(i + 1);
    });
    return { box, tested, wrong };
  }

  function compress(S, d, flags) {
    const P = [];
    S.forEach(([, y], i) => { if (y === 1) P.push(i + 1); });
    const k = d * flags.reduce((a, b) => a + b, 0);
    if (!P.length) return Array(k).fill(1);
    const out = [];
    for (let j = 0; j < d; j++) {
      const asc = P.slice().sort((a, b) => S[a - 1][0][j] - S[b - 1][0][j] || a - b);
      const desc = P.slice().sort((a, b) => S[b - 1][0][j] - S[a - 1][0][j] || a - b);
      const ends = [asc[0], asc[Math.min(1, asc.length - 1)], desc[0], desc[Math.min(1, desc.length - 1)]];
      ends.forEach((i, q) => { if (flags[q]) out.push(i); });
    }
    return out;
  }

  const valid = flags => Boolean(flags[0] && flags[2]);

  function counterexample(flags, d = 3) {
    const end = flags[0] ? 2 : 0;
    const S = [[Array(d).fill(0.5), 1], [Array(d).fill(0.5), 1]];
    for (let i = 0; i < d; i++) for (const v of [0.3, 0.7]) S.push([Array.from({ length: d }, (_, q) => (q === i ? v : 0.5)), 1]);
    S.push([Array(d).fill(0.05), 0], [Array(d).fill(0.95), 0]);
    const target = end === 0 ? 3 : 4;
    const I = compress(S, d, flags), box = rebuild(I.map(i => S[i - 1]), d);
    return { S, I, box, target, end: end === 0 ? 'fewest' : 'most', missed: predict(box, S[target - 1][0]) === 0 };
  }

  const clean = (k, m = 12000, delta = 0.05) => (k * Math.log(m) + Math.log(1 / delta)) / (m - k);

  function mistakes(LV, k, m, delta = 0.05) {
    const price = (k * Math.log(m / delta)) / m;
    return LV + Math.sqrt(LV * 4 * price) + 8 * price;
  }

  function needed(f, k) {
    let m = k + 1;
    while (f(k, m) > 0.05) m += 1;
    return m;
  }

  function sample(n = 12) {
    let s = 7;
    const rnd = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
    const S = [];
    while (S.length < n) {
      const x = [rnd(), rnd(), rnd()];
      if (inside(x, BOX3)) S.push([x, 1]);
    }
    return S;
  }

  return { EIGHT, TICKS, inside, predict, rebuild, test, compress, valid, counterexample, clean, mistakes, needed, sample };
});
