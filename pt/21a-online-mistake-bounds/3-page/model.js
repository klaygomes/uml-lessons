(root => {
  const bits = n => { let c = 0; while (n) { n &= n - 1; c += 1; } return c; };
  const MINUS = '−';

  function make(key, spec) {
    const { hyps, msgs, says } = spec;
    const list = msgs.map((m, i) => {
      let mask = 0;
      hyps.forEach((h, j) => { if (says(h, m)) mask |= 1 << j; });
      return { i, label: m.label, value: m.value, mask };
    });
    const seen = new Set(), moves = [];
    list.forEach(m => { if (!seen.has(m.mask)) { seen.add(m.mask); moves.push(m); } });
    return { key, ...spec, msgs: list, moves, full: (1 << hyps.length) - 1, n: hyps.length, memo: { ldim: new Map(), worst: {} } };
  }

  const bin = (n, k) => Array.from({ length: 2 ** k }, (_, i) => i.toString(2).padStart(k, '0'));

  const CLASSES = {
    H1: make('H1', {
      name: 'ℋ₁: F, L, U, N', short: 'ℋ₁',
      hyps: 'FLUN'.split('').map((c, k) => ({ id: c, text: `h${c}`, sub: c, k })),
      msgs: bin(4, 4).map(s => ({ label: s, value: s })),
      says: (h, m) => m.value[h.k] === '1',
      picker: 'bits', bitNames: ['F', 'L', 'U', 'N'],
    }),
    ten: make('ten', {
      name: 'Dez hipóteses de uma feature', short: 'dez de uma feature',
      hyps: Array.from({ length: 10 }, (_, k) => ({ id: String(k + 1), text: `h${k + 1}`, sub: String(k + 1), k })),
      msgs: bin(10, 10).map(s => ({ label: s, value: s })),
      says: (h, m) => m.value[h.k] === '1',
      picker: 'bits', bitNames: Array.from({ length: 10 }, (_, k) => String(k + 1)),
    }),
    sing8: make('sing8', {
      name: 'Oito conjuntos unitários', short: 'unitários',
      hyps: Array.from({ length: 8 }, (_, k) => ({ id: String(k + 1), text: `h${k + 1}`, sub: String(k + 1), k: k + 1 })),
      msgs: Array.from({ length: 8 }, (_, k) => ({ label: `remetente ${k + 1}`, value: k + 1 })),
      says: (h, m) => m.value === h.k,
      picker: 'one',
    }),
    AB: make('AB', {
      name: 'Partes A e B (9 hipóteses)', short: 'A e B',
      hyps: [1, 2, 3, 4, 5].map(j => ({ id: `A${j}`, text: `A${j}`, j }))
        .concat([[0, 0], [0, 1], [1, 0], [1, 1]].map(([u, v]) => ({ id: `B${u}${v}`, text: `B${u}${v}`, u, v }))),
      msgs: ['x0', 'u', 'v', 's1', 's2', 's3', 's4', 's5'].map((s, i) => ({ label: ['sorteio', 'oferta', 'pesquisa'][i] || `remetente ${s[1]}`, value: s })),
      says: (h, m) => (h.j ? m.value === `s${h.j}` : m.value === 'x0' || (m.value === 'u' && h.u === 1) || (m.value === 'v' && h.v === 1)),
      picker: 'one',
    }),
    thr15: make('thr15', {
      name: 'Limiares em 15 scores', short: 'limiares, 15 scores',
      hyps: Array.from({ length: 16 }, (_, k) => ({ id: String(k - 1), text: `θ ${k - 1 < 0 ? MINUS + (1 - k) : k - 1}`, t: k - 1 })),
      msgs: Array.from({ length: 15 }, (_, k) => ({ label: `score ${k}`, value: k })),
      says: (h, m) => m.value > h.t,
      picker: 'one',
    }),
    thr7: make('thr7', {
      name: 'Limiares em 7 scores', short: 'limiares, 7 scores',
      hyps: Array.from({ length: 8 }, (_, k) => ({ id: String(k - 1), text: `θ ${k - 1 < 0 ? MINUS + (1 - k) : k - 1}`, t: k - 1 })),
      msgs: Array.from({ length: 7 }, (_, k) => ({ label: `score ${k}`, value: k })),
      says: (h, m) => m.value > h.t,
      picker: 'one',
    }),
  };

  function ldim(C, V) {
    if (!V) return -1;
    const memo = C.memo.ldim;
    if (memo.has(V)) return memo.get(V);
    let best = 0;
    for (const m of C.moves) {
      const a = V & m.mask, b = V & ~m.mask;
      if (a && b) {
        const da = ldim(C, a);
        if (da + 1 <= best) continue;
        best = Math.max(best, 1 + Math.min(da, ldim(C, b)));
      }
    }
    memo.set(V, best);
    return best;
  }

  const LEARNERS = {
    consistent: (C, V, mask) => ((V & -V & mask) ? 1 : 0),
    halving: (C, V, mask) => (2 * bits(V & mask) >= bits(V) ? 1 : 0),
    soa: (C, V, mask) => (ldim(C, V & mask) >= ldim(C, V & ~mask) ? 1 : 0),
  };

  const predict = (C, learner, V, mask) => LEARNERS[learner](C, V, mask);
  const after = (V, mask, y) => (y ? V & mask : V & ~mask);

  function worst(C, learner, V) {
    const memo = C.memo.worst[learner] || (C.memo.worst[learner] = new Map());
    if (memo.has(V)) return memo.get(V);
    let best = 0;
    for (const m of C.moves) {
      const p = predict(C, learner, V, m.mask);
      for (const y of [0, 1]) {
        const W = after(V, m.mask, y);
        if (W && W !== V) best = Math.max(best, (p !== y ? 1 : 0) + worst(C, learner, W));
      }
    }
    memo.set(V, best);
    return best;
  }

  function bestMove(C, learner, V) {
    const goal = worst(C, learner, V);
    if (!goal) return null;
    let pick = null, rank = Infinity;
    C.moves.forEach((m, order) => {
      const p = predict(C, learner, V, m.mask);
      for (const y of [0, 1]) {
        const W = after(V, m.mask, y), r = (p === y ? 2 : 0) + y;
        if (!W || W === V || (p !== y ? 1 : 0) + worst(C, learner, W) !== goal) continue;
        if (r * 1e6 + order < rank) { rank = r * 1e6 + order; pick = { msg: m, p, y, W }; }
      }
    });
    return pick;
  }

  function attack(C, learner, V = C.full) {
    const rounds = [];
    for (let move = bestMove(C, learner, V); move; move = bestMove(C, learner, V)) {
      rounds.push({ msg: move.msg, p: move.p, y: move.y, before: V, after: move.W, mistake: move.p !== move.y });
      V = move.W;
    }
    return rounds;
  }

  function cert(C, learner) {
    if (learner === 'consistent') return C.n - 1;
    if (learner === 'halving') return Math.floor(Math.log2(C.n));
    return ldim(C, C.full);
  }

  function rng(seed) {
    let s = seed >>> 0;
    return () => { s = (Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9) >>> 0; s ^= s >>> 13; return (s >>> 0) / 4294967296; };
  }

  function aftermath(C, learner, V, count, seed) {
    const r = rng(seed), alive = C.hyps.map((_, j) => j).filter(j => V & (1 << j));
    const truth = alive[Math.floor(r() * alive.length)];
    let mistakes = 0, W = V;
    for (let k = 0; k < count; k++) {
      const m = C.msgs[Math.floor(r() * C.msgs.length)], y = (m.mask >> truth) & 1;
      if (predict(C, learner, W, m.mask) !== y) mistakes += 1;
      W = after(W, m.mask, y);
    }
    return { truth, mistakes };
  }

  const api = { CLASSES, LEARNERS, bits, ldim, predict, after, worst, bestMove, attack, cert, aftermath };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.OnlineModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
