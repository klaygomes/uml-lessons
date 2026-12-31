(root => {
  const cert = (d, T, eta) => Math.log(d) / eta + eta * T / 2;
  const certTerms = (d, T, eta) => [Math.log(d) / eta, eta * T / 2];
  const etaStar = (d, T) => Math.sqrt(2 * Math.log(d) / T);
  const passing = (d, T, budget) => {
    const disc = budget * budget - 2 * T * Math.log(d);
    if (disc < 0) return null;
    return [(budget - Math.sqrt(disc)) / T, (budget + Math.sqrt(disc)) / T];
  };

  function weightsOf(learner, wt, totals, d) {
    if (learner !== 'ftl') return Float64Array.from(wt);
    const w = new Float64Array(d);
    let pick = 0;
    for (let i = 1; i < d; i++) if (totals[i] < totals[pick]) pick = i;
    w[pick] = 1;
    return w;
  }

  function charges(adversary, learner, w, d, t, mine) {
    const v = new Uint8Array(d);
    if (adversary === 'steady') { for (let i = 1; i < d; i++) v[i] = 1; return v; }
    if (adversary === 'you') { (mine[t] || []).forEach(i => { v[i] = 1; }); return v; }
    if (learner === 'ftl') { v[w.indexOf(1)] = 1; return v; }
    const idx = Array.from({ length: d }, (_, i) => i).sort((a, b) => w[b] - w[a]);
    for (let k = 0; k < d >> 1; k++) v[idx[k]] = 1;
    return v;
  }

  function run({ d = 10, T = 2000, eta = 0, learner = 'wm', adversary = 'punisher', mine = [], keep = 1 }) {
    const rate = learner === 'coin' ? 0 : eta;
    const wt = new Float64Array(d).fill(1 / d), totals = new Float64Array(d);
    const regret = new Float64Array(T + 1), bestAt = new Float64Array(T + 1), paidAt = new Float64Array(T + 1);
    const frames = [];
    let paid = 0;
    const shrink = Math.exp(-rate);
    for (let t = 0; t < T; t++) {
      const w = weightsOf(learner, wt, totals, d);
      const v = charges(adversary, learner, w, d, t, mine);
      if (t % keep === 0 || t === T - 1) frames.push({ t, w, v });
      let wv = 0;
      for (let i = 0; i < d; i++) if (v[i]) { wv += w[i]; totals[i] += 1; wt[i] *= shrink; }
      let Z = 0;
      for (let i = 0; i < d; i++) Z += wt[i];
      for (let i = 0; i < d; i++) wt[i] /= Z;
      paid += wv;
      let best = totals[0];
      for (let i = 1; i < d; i++) if (totals[i] < best) best = totals[i];
      paidAt[t + 1] = paid; bestAt[t + 1] = best; regret[t + 1] = paid - best;
    }
    const w = weightsOf(learner, wt, totals, d);
    frames.push({ t: T, w, v: null });
    return { d, T, eta: rate, learner, adversary, regret, paidAt, bestAt, frames, totals: Array.from(totals), w };
  }

  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  function shortfall(pool, u, norm) {
    let c = 0;
    pool.forEach(([x0, x1, y]) => { c += Math.max(0, 1 - y * norm * dot(u, [x0, x1])); });
    return c;
  }
  const pcert = (C, norm, R = 1) => C + R * norm * Math.sqrt(C) + R * R * norm * norm;
  const pterms = (C, norm, R = 1) => [C, R * norm * Math.sqrt(C), R * R * norm * norm];

  function perceptron(pool, eta = 1, once = false) {
    let w = [0, 0];
    const steps = [], sent = new Set();
    for (;;) {
      let pick = -1, worst = Infinity;
      pool.forEach(([x0, x1, y], i) => {
        const s = y * dot(w, [x0, x1]);
        if (s <= 0 && s < worst && !(once && sent.has(i))) { worst = s; pick = i; }
      });
      if (pick < 0) return { mistakes: steps.length, steps, w };
      const [x0, x1, y] = pool[pick];
      w = [w[0] + eta * y * x0, w[1] + eta * y * x1];
      sent.add(pick);
      steps.push({ pick, w: w.slice() });
    }
  }

  const api = { cert, certTerms, etaStar, passing, run, shortfall, pcert, pterms, perceptron };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RegretModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
