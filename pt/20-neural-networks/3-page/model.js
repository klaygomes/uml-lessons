(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NetModel = factory();
})(typeof self !== 'undefined' ? self : this, () => {
  const EDGES = [[3, -1, 1.2], [-1, 3, 1.2], [-1, -1, 0.4]];
  const MIRROR = EDGES.map(([a, b, c]) => [-a, -b, c]);
  const FLIP = 0.02, B = 8, STEP = 1 / 8, LO = -16, HI = 15.875;
  const STEPS = 100000, ETA0 = 1;

  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const score = (w, u) => w[0] * u[0] + w[1] * u[1] + w[2];
  const inside = (lines, u) => lines.every(w => score(w, u) > 0);
  const truth = u => inside(EDGES, u);
  const truth2 = u => inside(EDGES, u) || inside(MIRROR, u);

  function draw(n, seed, flip = FLIP) {
    const r = rng(seed), X = new Float64Array(2 * n), Y = new Uint8Array(n), T = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      const u = [2 * r() - 1, 2 * r() - 1];
      X[2 * i] = u[0]; X[2 * i + 1] = u[1];
      T[i] = truth(u) ? 1 : 0;
      Y[i] = r() < flip ? 1 - T[i] : T[i];
    }
    return { n, X, Y, T };
  }

  const sigma = a => 1 / (1 + Math.exp(-a));
  const edges = k => 4 * k + 1;
  const margin = (k, m, delta = 0.05) => Math.sqrt((B * edges(k) * Math.log(2) + Math.log(2 / delta)) / (2 * m));
  const labelsFor = (k, room, delta = 0.05) => Math.ceil((B * edges(k) * Math.log(2) + Math.log(2 / delta)) / (2 * room * room));

  function init(k, r) {
    const W0 = [], W1 = [];
    for (let i = 0; i < k; i++) W0.push([r() - 0.5, r() - 0.5, r() - 0.5]);
    for (let i = 0; i <= k; i++) W1.push(r() - 0.5);
    return { k, W0, W1 };
  }

  function train(W, m, seed, k, steps = STEPS, eta0 = ETA0, onSnap = null, snaps = 0) {
    const r = rng(seed), net = init(k, r), { W0, W1 } = net;
    const a1 = new Float64Array(k), o1 = new Float64Array(k + 1);
    o1[k] = 1;
    const at = Array.isArray(snaps) ? new Set(snaps) : null;
    if (onSnap && at && at.has(0)) onSnap(copy(net), 0);
    for (let i = 0; i < steps; i++) {
      const j = Math.floor(r() * m), u0 = W.X[2 * j], u1 = W.X[2 * j + 1], y = W.Y[j];
      let a2 = W1[k];
      for (let h = 0; h < k; h++) {
        const w = W0[h];
        a1[h] = w[0] * u0 + w[1] * u1 + w[2];
        o1[h] = sigma(a1[h]);
        a2 += W1[h] * o1[h];
      }
      const o2 = sigma(a2), g2 = (o2 - y) * o2 * (1 - o2), eta = eta0 / Math.sqrt(1 + i / m);
      for (let h = 0; h < k; h++) {
        const g1 = W1[h] * g2 * o1[h] * (1 - o1[h]), w = W0[h];
        W1[h] -= eta * g2 * o1[h];
        w[0] -= eta * g1 * u0; w[1] -= eta * g1 * u1; w[2] -= eta * g1;
      }
      W1[k] -= eta * g2;
      if (onSnap && (at ? at.has(i + 1) : snaps && (i + 1) % Math.floor(steps / snaps) === 0)) onSnap(copy(net), i + 1);
    }
    return net;
  }

  const copy = net => ({ k: net.k, W0: net.W0.map(r => r.slice()), W1: net.W1.slice() });
  const q = w => Math.min(HI, Math.max(LO, Math.round(w / STEP) * STEP));
  const round8 = net => ({ k: net.k, W0: net.W0.map(r => r.map(q)), W1: net.W1.map(q) });

  function junk(net, u0, u1) {
    let a2 = net.W1[net.k];
    for (let h = 0; h < net.k; h++) { const w = net.W0[h]; a2 += net.W1[h] * sigma(w[0] * u0 + w[1] * u1 + w[2]); }
    return a2 > 0;
  }

  function risk(net, W, m, which = 'Y') {
    let bad = 0;
    for (let j = 0; j < m; j++) if ((junk(net, W.X[2 * j], W.X[2 * j + 1]) ? 1 : 0) !== W[which][j]) bad++;
    return bad / m;
  }

  function certify(W, k, m, seed, delta = 0.05) {
    const raw = train(W, m, seed, k), net = round8(raw), LS = risk(net, W, m);
    const gap = margin(k, m, delta);
    return { k, m, seed, net, LS, gap, cert: LS + gap };
  }

  return { EDGES, MIRROR, FLIP, B, STEP, LO, HI, STEPS, ETA0, rng, score, inside, truth, truth2, draw, sigma, edges, margin, labelsFor, init, train, round8, junk, risk, certify };
});
