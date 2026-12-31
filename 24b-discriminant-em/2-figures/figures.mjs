import { readFileSync } from 'node:fs';

const DATA = JSON.parse(readFileSync(new URL('../data/figures.json', import.meta.url), 'utf8'));

export default k => {
  const { g, line, path, rect, circle, text, step, arrow, axes, fmt } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const T = (x, y, s, cls = 'k-label', anchor = 'start') => text(x, y, s, { anchor, cls });
  const r2 = v => Math.round(v * 100) / 100;
  const M = (x, y, parts, cls = 'k-math', anchor = 'start') => {
    let at = 0;
    const inner = parts.map(p => {
      const [s, kind] = typeof p === 'string' ? [p, ''] : p;
      const want = kind === 'sub' ? 5 : kind === 'sup' ? -7 : 0;
      const dy = want - at;
      at = want;
      const c = kind ? ` class="l24b-${kind}"` : '';
      return `<tspan${c}${dy ? ` dy="${dy}"` : ''}>${esc(s)}</tspan>`;
    }).join('');
    return `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${inner}</text>`;
  };
  const poly = (P, pts, o = {}) => path(pts.map(([a, b], i) => `${i ? 'L' : 'M'}${r2(P.X(a))} ${r2(P.Y(b))}`).join(''), o);
  const dotAt = (x, y, cls, r = 4.5) => circle(x, y, r, { cls });
  const sq = (x, y, cls, s = 4) => rect(x - s, y - s, 2 * s, 2 * s, { cls });
  const appear = (d, len = 0.8) => ({ k: 'in', d, len });
  const th = n => ['θ', [n ? `(t+${n})` : '(t)', 'sup']];

  const five = L => {
    const ph = L.phone;
    const P = ph ? k.plot({ x: 20, y: 62, w: 280, h: 150, xs: [-1, 5], ys: [0, 0.46] })
      : k.plot({ x: 30, y: 48, w: 540, h: 170, xs: [-1, 5], ys: [0, 0.46] });
    const h = m => t => Math.exp(-((t - m) ** 2) / 2) / Math.sqrt(2 * Math.PI);
    const pts = [[0, 'a'], [1.45, 'b'], [2, 'c'], [2.55, 'd'], [4, 'e']];
    const xt = [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4']];
    const bx = P.X(1.45);
    const out = [
      axes(P, { zero: false, xTicks: xt, yTicks: [] }),
      k.curve(P, h(1), { cls: 'l24b-bell1' }),
      k.curve(P, h(3), { cls: 'l24b-bell2' }),
      line(bx, P.Y(0), bx, P.Y(h(1)(1.45)), { cls: 'k-guide' }),
      dotAt(bx, P.Y(h(1)(1.45)), 'l24b-junk'),
      sq(bx, P.Y(h(3)(1.45)), 'l24b-keep'),
      ...pts.map(([x]) => dotAt(P.X(x), P.Y(0), 'l24b-junk', 5)),
      ...pts.map(([x, n]) => T(P.X(x), P.y1 + 36, n, 'k-name', 'middle')),
      T(P.X(1), P.Y(0.43), 'kind 1', 'k-label', 'middle'),
      T(P.X(3), P.Y(0.43), 'kind 2', 'k-label', 'middle'),
      T(P.x1, P.y1 + 56, 'length score', 'k-tick', 'end'),
    ];
    const ky = 24;
    return [
      ...out,
      T(16, ky, 'at b, the solid bell is 3 times', 'k-note'),
      T(16, ky + 18, 'as high as the dashed one', 'k-note'),
    ];
  };

  const moved = L => {
    const ph = L.phone;
    const x0 = ph ? 62 : 90, x1 = ph ? 308 : 580;
    const X = v => x0 + (v + 0.2) / 4.4 * (x1 - x0);
    const rows = [[62, 'start', 1, 3], [120, 'soft', 1.119, 2.881], [178, 'hers', 1.15, 3.275]];
    const pts = [[0, 'a'], [1.45, 'b'], [2, 'c'], [2.55, 'd'], [4, 'e']];
    const out = [];
    for (const [y, name, m1, m2] of rows) {
      out.push(T(12, y + 4, name, 'k-name'), line(x0, y, x1, y, { cls: 'k-axis' }),
        ...pts.map(([v]) => dotAt(X(v), y, 'l24b-junk', 3.5)),
        sq(X(m1), y - 14, 'l24b-keep', 5), line(X(m1), y - 9, X(m1), y, { cls: 'k-guide' }),
        sq(X(m2), y - 14, name === 'hers' ? 'l24b-moved' : 'l24b-keep', 5), line(X(m2), y - 9, X(m2), y, { cls: 'k-guide' }),
        T(X(m1) - 9, y - 10, fmt(m1, name === 'start' ? 0 : 2), 'k-num', 'end'),
        T(X(m2) + 9, y - 10, fmt(m2, name === 'start' ? 0 : name === 'hers' ? 3 : 2), name === 'hers' ? 'k-num-accent' : 'k-num'));
    }
    return [
      T(12, 22, 'squares: the two kinds’ centres', 'k-tick'),
      ...out,
      ...pts.map(([v, n]) => T(X(v), 200, n, 'k-name', 'middle')),
      T(12, 226, 'her kind 2 slid away from d', 'k-note'),
    ];
  };

  const lda = L => {
    const ph = L.phone, D = DATA.lda, sl = L.slug;
    const P = ph ? k.plot({ x: 44, y: 40, w: 258, h: 215, xs: [-1.2, 5.2], ys: [-1.2, 4.2] })
      : k.plot({ x: 56, y: 28, w: 280, h: 236, xs: [-1.2, 5.2], ys: [-1.2, 4.2] });
    const ring = (pts, cls) => poly(P, pts, { cls });
    const [k0, k1] = D.rings['1'], [f0, f1] = D.rings['2'];
    const [a0, b0] = D.mu0, [a1, b1] = D.mu1;
    const ticksX = [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']];
    const ticksY = [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4']];
    const out = [
      axes(P, { zero: false, xTicks: ticksX, yTicks: ticksY, frame: true }),
      M(P.x1, P.y1 + 36, ['capitals score x', ['1', 'sub']], 'k-tick', 'end'),
      M(P.x0 - 30, P.y0 - 12 + (ph ? 0 : 0), ['link score x', ['2', 'sub']], 'k-tick', 'start'),
      ring(f0, 'l24b-keep-ring'), ring(k0, 'l24b-keep-ring'),
      ring(f1, 'l24b-junk-ring'), ring(k1, 'l24b-junk-ring'),
      line(P.X(D.boundary), P.y0, P.X(D.boundary), P.y1, { cls: 'l24b-boundary' }),
      k.masked(P.X(D.boundary) + 6, P.Y(3.7), 'boundary x₁ = 2', { anchor: 'start', cls: 'k-num' }),
      arrow(sl, [[P.X(a0), P.Y(b0)], [P.X(a0 + D.diff[0]) - 3, P.Y(b0 + D.diff[1]) + 2]], { cls: 'spoke l24b-diff' }),
      arrow(sl, [[P.X(a0), P.Y(b0)], [P.X(a0 + D.w[0]) - 4, P.Y(b0 + D.w[1])]], { tone: 'accent', cls: 'spoke k-arrow l24b-w' }),
      sq(P.X(a0), P.Y(b0), 'l24b-keep'),
      dotAt(P.X(a1), P.Y(b1), 'l24b-junk'),
      k.masked(P.X(a0 + D.w[0]) + 6, P.Y(b0) + 16, 'w = (2, 0)', { anchor: 'start', cls: 'k-num-accent' }),
    ];
    const kx = ph ? 16 : 360, ky = ph ? 322 : 50, gap = 26;
    const key = [
      sq(kx + 6, ky - 4, 'l24b-keep'), line(kx + 16, ky - 4, kx + 34, ky - 4, { cls: 'l24b-keep-ring' }),
      T(kx + 42, ky, 'keep, centre (1, 1)'),
      dotAt(kx + 6, ky + gap - 4, 'l24b-junk'), line(kx + 16, ky + gap - 4, kx + 34, ky + gap - 4, { cls: 'l24b-junk-ring' }),
      T(kx + 42, ky + gap, 'junk, centre (3, 2)'),
      line(kx, ky + 2 * gap - 4, kx + 34, ky + 2 * gap - 4, { cls: 'l24b-diff' }),
      M(kx + 42, ky + 2 * gap, ['μ', ['1', 'sub'], ' − μ', ['0', 'sub'], ' = (2, 1)'], 'k-label'),
      line(kx, ky + 3 * gap - 4, kx + 34, ky + 3 * gap - 4, { cls: 'l24b-w-key' }),
      M(kx + 42, ky + 3 * gap, ['w = Σ', ['−1', 'sup'], '(μ', ['1', 'sub'], ' − μ', ['0', 'sub'], ')'], 'k-num-accent'),
      T(kx + 42, ky + 3 * gap + 18, '  = (2, 0)', 'k-num-accent'),
    ];
    const notes = ph
      ? [T(kx, ky + 4 * gap + 20, 'rings: squared distance 1 and 4', 'k-tick'),
        T(kx, ky + 5 * gap + 22, 'w points straight across:', 'k-note'),
        T(kx, ky + 6 * gap + 22, 'the link score gets weight 0', 'k-note')]
      : [T(kx, ky + 4 * gap + 20, 'rings: stretched squared', 'k-tick'), T(kx, ky + 4 * gap + 36, 'distance 1 and 4', 'k-tick'),
        T(kx, ky + 5 * gap + 50, 'w points straight across:', 'k-note'),
        T(kx, ky + 6 * gap + 50, 'the link score gets weight 0', 'k-note')];
    return [...out, ...key, ...notes];
  };

  const em = L => {
    const ph = L.phone, E = DATA.em, sl = L.slug;
    const P = ph ? k.plot({ x: 54, y: 112, w: 248, h: 220, xs: [0.5, 5], ys: [-560, -350] })
      : k.plot({ x: 66, y: 64, w: 400, h: 210, xs: [0.5, 5], ys: [-560, -350] });
    const keep = pts => pts.filter(([, v]) => v >= P.ys[0]);
    const [t0, t1, t2] = E.theta, [l0, l1, l2] = E.L_at;
    const G1 = keep(E.G[0]), G2 = keep(E.G[1]);
    const g1 = t => E.G[0].reduce((b, p) => Math.abs(p[0] - t) < Math.abs(b[0] - t) ? p : b)[1];
    const g2 = t => E.G[1].reduce((b, p) => Math.abs(p[0] - t) < Math.abs(b[0] - t) ? p : b)[1];
    const climb = (pts, a, b) => path(pts.filter(([t]) => t >= a + 0.06 && t <= b - 0.06).map(([t, v], i) => `${i ? 'L' : 'M'}${r2(P.X(t))} ${r2(P.Y(v) - 5)}`).join(''), { cls: 'spoke k-arrow k-accent l24b-climb', 'marker-end': `url(#${sl}-arrow-accent)` });
    const yT = [[-550, '−550'], [-500, '−500'], [-450, '−450'], [-400, '−400'], [-350, '−350']];
    const base = [
      axes(P, { zero: false, yTicks: yT, grid: true }),
      T(P.x0 - 44, P.y0 - 14, 'nats', 'k-tick'),
      ...[[t0, 0], [t1, 1], [t2, 2]].map(([t, n]) => M(P.X(t) + (ph && n === 2 ? 14 : 0), P.y1 + (ph && n === 2 ? 36 : 20), th(n), 'k-tick', 'middle')),
      ...[t0, t1, t2].map(t => line(P.X(t), P.y1, P.X(t), P.y1 - 4, { cls: 'k-axis' })),
      T(P.x1, P.y1 + (ph ? 58 : 40), ph ? 'θ: the newsletter centre' : 'θ: the newsletter centre (shares and other centre fixed)', 'k-tick', 'end'),
    ];
    const lx = ph ? P.x1 : P.x1 + 8;
    const curveL = step(1, 'the log-likelihood L over θ', g({ anim: appear(0.2) },
      poly(P, E.L, { cls: 'k-curve' }),
      ph ? T(P.x1 - 4, P.Y(-358) - 6, 'L(θ)', 'k-name', 'end') : T(lx, P.Y(E.L[E.L.length - 1][1]) + 6, 'L(θ)', 'k-name'),
      ph ? '' : T(lx, P.Y(-420), 'each floor', 'k-note'), ph ? '' : T(lx, P.Y(-420) + 20, 'G stays', 'k-note'), ph ? '' : T(lx, P.Y(-420) + 40, 'below L', 'k-note')));
    const e1 = step(2, 'E step: a floor touches L at the current θ', g({ anim: appear(1.2) },
      poly(P, G1, { cls: 'l24b-g1' }),
      line(P.X(t0), P.Y(l0), P.X(t0), P.y1, { cls: 'k-guide' }),
      dotAt(P.X(t0), P.Y(l0), 'l24b-touch'),
      k.masked(P.X(t0) - 8, P.Y(l0) - 10, 'E: touch', { anchor: 'end', cls: 'k-num' })));
    const m1 = step(3, 'M step: climb the floor to its top', g({ anim: appear(2.2) },
      climb(E.G[0], t0, t1),
      dotAt(P.X(t1), P.Y(g1(t1)), 'l24b-top'),
      k.masked((P.X(t0) + P.X(t1)) / 2 + (ph ? 14 : 30), (P.Y(l0) + P.Y(g1(t1))) / 2 + (ph ? 36 : 34), 'M: climb', { anchor: 'middle', cls: 'k-num-accent' })));
    const e2 = step(4, 'E step again: a new floor touches L at the new θ', g({ anim: appear(3.2) },
      poly(P, G2, { cls: 'l24b-g2' }),
      line(P.X(t1), P.Y(l1), P.X(t1), P.y1, { cls: 'k-guide' }),
      dotAt(P.X(t1), P.Y(l1), 'l24b-touch'),
      k.masked(P.X(t1) - 8, P.Y(l1) - 10, 'E: touch', { anchor: 'end', cls: 'k-num' })));
    const m2 = step(5, 'M step again: climb to the new top', g({ anim: appear(4.2) },
      climb(E.G[1], t1, t2),
      dotAt(P.X(t2), P.Y(g2(t2)), 'l24b-top'),
      line(P.X(t2), P.Y(l2), P.X(t2), P.y1, { cls: 'k-guide' })));
    const kx = 16, ky = ph ? 24 : 26;
    const gk = sup => ['G(Q', [sup, 'sup'], ', ·)'];
    const key = ph ? [
      line(kx, ky - 4, kx + 24, ky - 4, { cls: 'k-curve k-legend-line' }), T(kx + 32, ky, 'log-likelihood L(θ)'),
      line(kx, ky + 18, kx + 24, ky + 18, { cls: 'l24b-g1 k-legend-line' }), M(kx + 32, ky + 22, gk('(t+1)'), 'k-label'),
      line(kx + 150, ky + 18, kx + 174, ky + 18, { cls: 'l24b-g2 k-legend-line' }), M(kx + 182, ky + 22, gk('(t+2)'), 'k-label'),
      T(kx, ky + 46, 'each floor G stays below L', 'k-note'),
    ] : [
      line(kx, ky - 4, kx + 24, ky - 4, { cls: 'k-curve k-legend-line' }), T(kx + 32, ky, 'log-likelihood L(θ)'),
      line(kx + 190, ky - 4, kx + 214, ky - 4, { cls: 'l24b-g1 k-legend-line' }), M(kx + 222, ky, gk('(t+1)'), 'k-label'),
      line(kx + 330, ky - 4, kx + 354, ky - 4, { cls: 'l24b-g2 k-legend-line' }), M(kx + 362, ky, gk('(t+2)'), 'k-label'),
    ];
    return [...key, ...base, curveL, e1, m1, e2, m2];
  };

  const softKmeans = L => {
    const ph = L.phone, S = DATA.soft_kmeans;
    const xs = [-2, 7];
    const H = ph ? k.plot({ x: 40, y: 92, w: 264, h: 140, xs, ys: [0, 45] })
      : k.plot({ x: 56, y: 70, w: 520, h: 130, xs, ys: [0, 45] });
    const B = ph ? k.plot({ x: 40, y: 292, w: 264, h: 100, xs, ys: [0, 1] })
      : k.plot({ x: 56, y: 262, w: 520, h: 80, xs, ys: [0, 1] });
    const scale = S.m * S.bin;
    const bellY = y => t => scale * S.c[y] * Math.exp(-((t - S.mu[y]) ** 2) / 2) / Math.sqrt(2 * Math.PI);
    const xt = [[-2, '−2'], [0, '0'], [2, '2'], [4, '4'], [6, '6']];
    const top = [
      axes(H, { zero: false, xTicks: xt, yTicks: [[0, '0'], [20, '20'], [40, '40']] }),
      T(H.x0 - 30, H.y0 - 12, 'the 200 scores: messages per bin of 0.5', 'k-tick'),
      ...S.bins.map(([a, n]) => rect(H.X(a) + 1, H.Y(n), H.X(a + S.bin) - H.X(a) - 2, H.Y(0) - H.Y(n), { cls: 'l24b-hist' })),
      k.curve(H, bellY(0), { cls: 'l24b-bell1' }),
      k.curve(H, bellY(1), { cls: 'l24b-bell2' }),
    ];
    const bot = [
      axes(B, { zero: false, xTicks: xt, yTicks: [[0, '0'], [0.5, '0.5'], [1, '1']] }),
      M(B.x0 - 30, B.y0 - 12, ['vote for kind 2, Q', ['i,2', 'sub']], 'k-tick', 'start'),
      T(B.x1, B.y1 + 36, 'length score', 'k-tick', 'end'),
      path(`M${r2(B.X(xs[0]))} ${r2(B.Y(0))}L${r2(B.X(S.cut))} ${r2(B.Y(0))}L${r2(B.X(S.cut))} ${r2(B.Y(1))}L${r2(B.X(xs[1]))} ${r2(B.Y(1))}`, { cls: 'l24b-step' }),
      ...S.xs.map((x, i) => dotAt(B.X(x), B.Y(S.q2[i]), 'l24b-qdot', 2.6)),
    ];
    const k1 = ['kind 1: μ', ['1', 'sub'], ' = ', fmt(S.mu[0]), ', c', ['1', 'sub'], ' = ', fmt(S.c[0])];
    const k2 = ['kind 2: μ', ['2', 'sub'], ' = ', fmt(S.mu[1]), ', c', ['2', 'sub'], ' = ', fmt(S.c[1])];
    const kx = 16, ky = ph ? 24 : 26;
    const key = ph ? [
      line(kx, ky - 4, kx + 24, ky - 4, { cls: 'l24b-bell1 k-legend-line' }), M(kx + 32, ky, k1, 'k-label'),
      line(kx, ky + 20, kx + 24, ky + 20, { cls: 'l24b-bell2 k-legend-line' }), M(kx + 32, ky + 24, k2, 'k-label'),
      dotAt(kx + 12, 450, 'l24b-qdot', 3), T(kx + 32, 454, 'soft k-means: one dot per message'),
      line(kx, 472, kx + 24, 472, { cls: 'l24b-step k-legend-line' }), T(kx + 32, 476, 'k-means: nearest centre, 0 or 1'),
    ] : [
      line(kx, ky - 4, kx + 24, ky - 4, { cls: 'l24b-bell1 k-legend-line' }), M(kx + 32, ky, k1, 'k-label'),
      line(kx + 290, ky - 4, kx + 314, ky - 4, { cls: 'l24b-bell2 k-legend-line' }), M(kx + 322, ky, k2, 'k-label'),
      line(B.X(-1.8), B.Y(0.82), B.X(-1.8) + 24, B.Y(0.82), { cls: 'l24b-step k-legend-line' }),
      T(B.X(-1.8) + 32, B.Y(0.82) + 4, 'k-means: nearest centre'),
      dotAt(B.X(6.9) - 220, B.Y(0.22) - 4, 'l24b-qdot', 3),
      T(B.X(6.9) - 208, B.Y(0.22), 'soft k-means: one dot per message'),
    ];
    return [...top, ...bot, ...key];
  };

  const downhill = L => {
    const ph = L.phone, D = DATA.downhill, sl = L.slug;
    const P = ph ? k.plot({ x: 52, y: 110, w: 236, h: 220, xs: [0, 39], ys: [-440, -355] })
      : k.plot({ x: 66, y: 64, w: 392, h: 210, xs: [0, 39], ys: [-440, -355] });
    const ser = (s, from = 1, to = 39) => s.map((v, t) => [t, v]).slice(from, to + 1);
    const yT = [[-430, '−430'], [-410, '−410'], [-390, '−390'], [-370, '−370']];
    const xT = [[1, '1'], [10, '10'], [20, '20'], [30, '30'], [39, '39']];
    const f0 = D.falls[0] - 1, f1 = D.falls[D.falls.length - 1];
    const base = [
      axes(P, { zero: false, xTicks: xT, yTicks: yT, grid: true }),
      T(P.x0 - 44, P.y0 - 14, 'log-likelihood (nats)', 'k-tick'),
      T(P.x1, P.y1 + 36, 'round', 'k-tick', 'end'),
      T(P.X(ph ? 8 : 12), P.Y(ph ? -384 : -386), ph ? 'round 0: both −711.7,' : 'round 0: both loops at −711.7,', 'k-tick'),
      T(P.X(ph ? 8 : 12), P.Y(ph ? -384 : -386) + 16, 'below the scale', 'k-tick'),
    ];
    const dots = D.dots.filter(t => t >= 1);
    const soft = step(1, 'the soft loop climbs to −364.0', g({ anim: appear(0.2, 1) },
      poly(P, ser(D.soft), { cls: 'k-curve' }),
      ...dots.map(t => dotAt(P.X(t), P.Y(D.soft[t]), 'l24b-sdot'))));
    const hard = step(2, 'the all-or-nothing loop jumps to −422.2, then slides', g({ anim: appear(1.4, 1) },
      poly(P, ser(D.hard), { cls: 'l24b-hard' }),
      ...dots.map(t => sq(P.X(t), P.Y(D.hard[t]), 'l24b-hdot'))));
    const fallLabel = ph
      ? [T(P.X(14), P.Y(-414), 'rounds 2 to 9:', 'k-num-accent'), T(P.X(14), P.Y(-414) + 16, 'every round loses ground', 'k-num-accent')]
      : [T(P.X(12), P.Y(-414), 'rounds 2 to 9: every round loses ground', 'k-num-accent')];
    const falls = step(3, 'rounds 2 to 9 each lose ground', g({ anim: appear(2.6) },
      poly(P, ser(D.hard, f0, f1), { cls: 'l24b-fall' }), ...fallLabel));
    const gx = P.X(39) + 10;
    const gap = step(4, `a gap of ${D.gap} nats at round 39`, g({ anim: appear(3.6) },
      line(gx, P.Y(D.soft[39]), gx, P.Y(D.hard[39]), { cls: 'l24b-gap' }),
      line(gx - 4, P.Y(D.soft[39]), gx + 4, P.Y(D.soft[39]), { cls: 'l24b-gap' }),
      line(gx - 4, P.Y(D.hard[39]), gx + 4, P.Y(D.hard[39]), { cls: 'l24b-gap' }),
      ph ? T(gx - 6, P.Y(-398), `${fmt(D.gap, 1)}`, 'k-num', 'end') : T(gx + 10, P.Y(-396), `gap ${fmt(D.gap, 1)} nats`, 'k-num'),
      ph ? T(gx - 6, P.Y(-398) + 16, 'nats', 'k-tick', 'end') : ''));
    const ends = ph ? [] : [
      T(gx + 10, P.Y(D.soft[39]) + 4, fmt(D.soft[39], 1), 'k-num'),
      T(gx + 10, P.Y(D.hard[39]) + 4, fmt(D.hard[39], 1), 'k-num'),
    ];
    const kx = 16, ky = ph ? 24 : 26;
    const key = ph ? [
      dotAt(kx + 12, ky - 4, 'l24b-sdot'), line(kx, ky - 4, kx + 24, ky - 4, { cls: 'k-curve k-legend-line' }), T(kx + 32, ky, 'soft loop'),
      sq(kx + 12, ky + 18, 'l24b-hdot'), line(kx, ky + 18, kx + 24, ky + 18, { cls: 'l24b-hard k-legend-line' }), T(kx + 32, ky + 22, 'all-or-nothing loop (Ines)'),
      line(kx, ky + 40, kx + 24, ky + 40, { cls: 'l24b-fall k-legend-line' }), T(kx + 32, ky + 44, 'a round that falls'),
    ] : [
      dotAt(kx + 12, ky - 4, 'l24b-sdot'), line(kx, ky - 4, kx + 24, ky - 4, { cls: 'k-curve k-legend-line' }), T(kx + 32, ky, 'soft loop'),
      sq(kx + 142, ky - 4, 'l24b-hdot'), line(kx + 130, ky - 4, kx + 154, ky - 4, { cls: 'l24b-hard k-legend-line' }), T(kx + 162, ky, 'all-or-nothing loop (Ines)'),
      line(kx + 386, ky - 4, kx + 410, ky - 4, { cls: 'l24b-fall k-legend-line' }), T(kx + 418, ky, 'a round that falls'),
    ];
    return [...key, ...base, soft, hard, falls, gap, ...ends];
  };

  const css = [
    '.k-fig .l24b-sub, .k-fig .l24b-sup { font-size: var(--text-fig); }',
    '.k-fig .l24b-keep { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l24b-junk { fill: var(--ink); }',
    '.k-fig .l24b-moved { fill: var(--accent); stroke: var(--accent); }',
    '.k-fig .l24b-keep-ring { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 5 4; }',
    '.k-fig .l24b-junk-ring { fill: none; stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l24b-boundary { stroke: var(--ink); stroke-width: var(--line-mark); }',
    '.k-fig .l24b-diff { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 2 3; fill: none; }',
    '.k-fig .l24b-w { stroke-width: var(--line-strong); }',
    '.k-fig .l24b-w-key { stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l24b-g1 { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 6 4; fill: none; }',
    '.k-fig .l24b-g2 { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 2 3; fill: none; }',
    '.k-fig .l24b-climb { stroke-width: var(--line-strong); }',
    '.k-fig .l24b-touch { fill: var(--ink); }',
    '.k-fig .l24b-top { fill: var(--paper); stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l24b-hist { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l24b-bell1 { stroke: var(--ink); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l24b-bell2 { stroke: var(--ink); stroke-width: var(--line-strong); stroke-dasharray: 6 4; fill: none; }',
    '.k-fig .l24b-qdot { fill: var(--ink); opacity: 0.7; }',
    '.k-fig .l24b-step { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 5 4; fill: none; }',
    '.k-fig .l24b-hard { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 6 4; fill: none; }',
    '.k-fig .l24b-sdot { fill: var(--ink); }',
    '.k-fig .l24b-hdot { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l24b-fall { stroke: var(--accent); stroke-width: var(--line-mark); stroke-linecap: round; fill: none; }',
    '.k-fig .l24b-gap { stroke: var(--ink); stroke-width: var(--line-strong); }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 24b · discriminant analysis and EM', css, body: (kk, L) => body(L),
  });

  const E = DATA.em, S = DATA.soft_kmeans, D = DATA.downhill;
  return [
    fig('five', [284, 276], 'Five messages under two bells',
      'A length-score axis from minus 1 to 5 with two bells of equal height and width 1: kind 1, solid, centred at 1, and kind 2, dashed, centred at 3. Five messages sit on the axis: a at 0, b at 1.45, c at 2, d at 2.55, e at 4. Above b, a guide shows that the solid bell is three times as high as the dashed one. c sits exactly where the two bells cross.',
      'The five messages and the starting guess. Message c sits where the bells cross.',
      five),
    fig('moved', [240, 240], 'Where each rule put the centres',
      'Three number lines with the five messages a to e as dots at 0, 1.45, 2, 2.55 and 4. On the first, the start: squares mark the centres at 1 and 3. On the second, after the soft refit, they are at 1.12 and 2.88, both moved towards the middle. On the third, after the all-or-nothing refit, they are at 1.15 and 3.275: the second centre moved outwards, away from message d.',
      'The same five messages after one round each way. The soft refit pulls kind 2 in to 2.88. Hers pushes it out to 3.275.',
      moved),
    fig('lda', [318, 520], 'The boundary ignores the link score',
      'Capitals score x1 across, link score x2 up. Two tilted elliptical clouds of the same shape, each drawn as two rings at stretched squared distance 1 and 4: the keep cloud, dashed, around (1, 1), and the junk cloud, solid, around (3, 2); both lean up and to the right because the two scores rise together. A thick vertical line at x1 = 2 is the boundary. From the keep centre, a faint dotted arrow points to the junk centre, the difference of means (2, 1), and a thick arrow points straight across, w = Σ inverse times the difference = (2, 0). A note says w points straight across, so the link score gets weight 0.',
      'The junk centre sits up and to the right of the keep centre, yet w points straight across and the boundary is the vertical line x₁ = 2. The tilt of the shared cloud shape already accounts for the extra links.',
      lda),
    fig('em', [328, 440], 'Touch, then climb',
      `A log-likelihood curve L over one parameter θ, the newsletter centre of the archive, with the shares 0.7 and 0.3 and the other centre 1 held fixed. A dashed floor curve, G after the E step at θ(t) = ${fmt(E.theta[0])}, lies below L and touches it at θ(t); an arrow climbs along it to its top at θ(t+1) = ${fmt(E.theta[1])}, labelled M: climb. A second floor curve, dotted, touches L at θ(t+1) and climbs to its top at θ(t+2) = ${fmt(E.theta[2])}. L rises from ${fmt(E.L_at[0], 1)} to ${fmt(E.L_at[1], 1)} to ${fmt(E.L_at[2], 1)} nats. In motion: L appears, then each touch and each climb in turn.`,
      'The solid curve is the log-likelihood L. Each E step lays a floor G under it that touches at the current θ. Each M step walks to the top of that floor, and L, which is never below it, comes along.',
      em, 5),
    fig('soft-kmeans', [388, 490], 'Soft votes, not a cut',
      `Top: a histogram of the 200 length scores of the archive in bins of 0.5, with two fitted bells drawn over it: kind 1, solid, centre ${fmt(S.mu[0])} and share ${fmt(S.c[0])}; kind 2, dashed, centre ${fmt(S.mu[1])} and share ${fmt(S.c[1])}. Bottom, on the same length-score axis: one dot per message at height Q i,2, its vote for kind 2, rising smoothly from 0 on the left to 1 on the right, with in-between values near the middle; and a dashed step for k-means, 0 left of ${fmt(S.cut)} and 1 right of it.`,
      'Soft k-means shares out every message’s vote, and the vote for kind 2 rises smoothly between the two centres. k-means gives each message wholly to its nearest centre, a cut at the midpoint. The soft votes cross one half a little right of the cut, because kind 1 is more common.',
      softKmeans),
    fig('downhill', [318, 400], 'One climbs, one slides',
      `Log-likelihood against round, 1 to 39, on the archive with seed 4; both loops start at −711.7 at round 0, off the scale. The soft loop, solid with round dots, climbs to ${fmt(D.soft[1], 1)} at round 1 and on to ${fmt(D.soft[39], 1)}. The all-or-nothing loop, dashed with square markers, jumps to ${fmt(D.hard[1], 1)} at round 1, then falls every round from 2 to 9, drawn thick, and stays flat at ${fmt(D.hard[39], 1)}. A bracket at round 39 marks the gap of ${fmt(D.gap, 1)} nats. In motion: the soft line, the all-or-nothing line, the falling rounds, then the gap.`,
      `The soft loop climbs every round and settles at ${fmt(D.soft[39], 1)}. Ines’s loop jumps to ${fmt(D.hard[1], 1)}, loses ground on every round from 2 to 9, and stops ${fmt(D.gap, 1)} nats lower.`,
      downhill, 4),
  ];
};
