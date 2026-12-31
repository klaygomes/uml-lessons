import { readFileSync } from 'node:fs';

const DATA = JSON.parse(readFileSync(new URL('../data/figures.json', import.meta.url), 'utf8'));

export default k => {
  const { g, line, path, rect, circle, text, step, plot } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(p => (typeof p === 'string' ? esc(p)
      : p.sub ? `<tspan class="l14a-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
        : p.sup ? `<tspan class="l14a-sub" baseline-shift="super">${esc(p.sup)}</tspan>`
          : `<tspan class="l14a-bold">${esc(p.b)}</tspan>`)).join('')}</text>`;
  const plen = parts => parts.reduce((n, p) => n + (typeof p === 'string' ? p : p.sub || p.sup || p.b).length, 0);
  const plate = (x, y, parts, cls = 'k-label', anchor = 'start') => {
    const w = plen(parts) * 7.44 + 8;
    const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w + 4 : x - 4;
    return g({}, rect(left, y - 12, w, 17, { cls: 'k-mask' }), rich(x, y, parts, cls, anchor));
  };
  const poly = (P, pts) => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${r2(P.X(a))} ${r2(P.Y(b))}`).join('');
  const samp = (fn, a, b, n = 240) => k.range(0, n).map(i => { const t = a + (b - a) * i / n; return [t, fn(t)]; });
  const clip = (id, P) => `<defs><clipPath id="${id}"><rect x="${r2(P.x0)}" y="${r2(P.y0)}" width="${r2(P.w)}" height="${r2(P.h)}"/></clipPath></defs>`;
  const fade = d => ({ anim: { k: 'in', d, len: 0.8 } });
  const draw = (d, len = 1.6) => ({ anim: { k: 'draw', d, len } });
  const star = (x, y, r = 8) => {
    const pts = k.range(0, 9).map(i => { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; return `${i ? 'L' : 'M'}${r2(x + rr * Math.cos(a))} ${r2(y + rr * Math.sin(a))}`; }).join('') + 'Z';
    return path(pts, { cls: 'l14a-star' });
  };
  const ring = (x, y, r = 7) => circle(x, y, r, { cls: 'l14a-ring' });
  const dot = (x, y, r = 3.5, cls = 'l14a-dot') => circle(x, y, r, { cls });
  const diamond = (x, y, s = 6, cls = 'l14a-diamond') => path(`M${r2(x)} ${r2(y - s)}L${r2(x + s)} ${r2(y)}L${r2(x)} ${r2(y + s)}L${r2(x - s)} ${r2(y)}Z`, { cls });
  const square = (x, y, s = 4.5, cls = 'l14a-square') => rect(x - s, y - s, 2 * s, 2 * s, { cls });
  const keyRows = (items, x0, y0, dx, dy, cols) => items.map(([mark, parts], i) => {
    const x = x0 + (i % cols) * dx, y = y0 + Math.floor(i / cols) * dy;
    return g({}, mark(x, y - 4), rich(x + 38, y, parts, 'k-label', 'start'));
  });
  const keyLine = cls => (x, y) => line(x, y, x + 28, y, { cls });
  const seg = (sl, a, b, cls = 'l14a-step', tone = '') => path(`M${r2(a[0])} ${r2(a[1])}L${r2(b[0])} ${r2(b[1])}`, { cls: `${cls} spoke`, 'marker-end': `url(#${sl}-arrow${tone ? '-' + tone : ''})` });
  const shorten = (a, b, by) => { const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy); return [b[0] - dx / n * by, b[1] - dy / n * by]; };

  const contour = (fn, P, level, nx = 120, ny = 120) => {
    const [x0, x1] = P.xs, [y0, y1] = P.ys;
    const xv = i => x0 + (x1 - x0) * i / nx, yv = j => y0 + (y1 - y0) * j / ny;
    const V = [];
    for (let j = 0; j <= ny; j++) { V.push([]); for (let i = 0; i <= nx; i++) V[j].push(fn(xv(i), yv(j)) - level); }
    const out = [];
    const lerp = (a, b, va, vb) => a + (b - a) * (va / (va - vb));
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c = [V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]];
      const p = [[xv(i), yv(j)], [xv(i + 1), yv(j)], [xv(i + 1), yv(j + 1)], [xv(i), yv(j + 1)]];
      const cuts = [];
      for (let e = 0; e < 4; e++) {
        const a = e, b = (e + 1) % 4;
        if ((c[a] < 0) !== (c[b] < 0)) cuts.push(e % 2 === 0 ? [lerp(p[a][0], p[b][0], c[a], c[b]), p[a][1]] : [p[a][0], lerp(p[a][1], p[b][1], c[a], c[b])]);
      }
      for (let q = 0; q + 1 < cuts.length; q += 2) out.push(`M${r2(P.X(cuts[q][0]))} ${r2(P.Y(cuts[q][1]))}L${r2(P.X(cuts[q + 1][0]))} ${r2(P.Y(cuts[q + 1][1]))}`);
    }
    return out.join('');
  };

  const S = [[[0.8, 0.2], 1], [[0.6, 0.6], 1], [[0.9, 0.4], 1], [[0.1, 0.9], -1], [[0.4, 0.8], -1], [[0.7, 0.3], -1]];
  const fLog = (a, b) => S.reduce((s, [[x1, x2], y]) => s + Math.log(1 + Math.exp(-y * (a * x1 + b * x2))), 0) / 6;
  const fHinge = (a, b) => S.reduce((s, [[x1, x2], y]) => s + Math.max(0, 1 - y * (a * x1 + b * x2)), 0) / 6;
  const W = ['w', { sub: '1' }], W2 = ['w', { sub: '2' }];

  const panelAxes = (P, xt, yt, ph, xlab = W, ylab = W2) => [
    rect(P.x0, P.y0, P.w, P.h, { cls: 'k-frame', fill: 'none' }),
    xt.map(v => text(P.X(v), P.y1 + 18, k.fmt(v, Number.isInteger(v) ? 0 : 1), { cls: 'k-tick' })),
    yt.map(v => text(P.x0 - 8, P.Y(v) + 4, k.fmt(v, Number.isInteger(v) ? 0 : 1), { anchor: 'end', cls: 'k-tick' })),
    rich(P.x1, P.y1 + 36, xlab, 'k-tick', 'end'),
    rich(P.x0 - 8, P.y0 - 14, ylab, 'k-tick', 'end'),
  ];

  const LG = DATA.logistic;
  const descent = L => {
    const ph = L.phone, sl = L.slug;
    const P = ph ? plot({ x: 48, y: 56, w: 256, h: 256, xs: [-1, 5], ys: [-5, 1] })
      : plot({ x: 48, y: 56, w: 256, h: 256, xs: [-1, 5], ys: [-5, 1] });
    const zx = [-0.12, 0.3], zy = [-0.26, 0.16];
    const Z = ph ? plot({ x: 48, y: 412, w: 256, h: 256, xs: zx, ys: zy })
      : plot({ x: 336, y: 56, w: 248, h: 248, xs: zx, ys: zy });
    const cp = `${sl}-clip`, cz = `${sl}-zclip`;
    const bigLevels = [0.48, 0.5, 0.55, 0.6, 0.65, 0.7, 0.8, 0.9, 1.0, 1.2, 1.4];
    const zoomLevels = k.range(0.64, 0.75, 0.01);
    const at = (Q, p) => [Q.X(p[0]), Q.Y(p[1])];
    const first = LG.first;
    const arrowsZ = from => first.slice(from, from + 3).map((p, i) => {
      const a = at(Z, p), b = at(Z, first[from + i + 1]);
      return seg(sl, a, shorten(a, b, 2));
    });
    const g0 = at(Z, [0, 0]);
    const gs = 1.0;
    const gEnd = at(Z, [LG.grad1[0] * gs, LG.grad1[1] * gs]);
    const zoomBox = [P.X(zx[0]), P.Y(zy[1]), P.X(zx[1]) - P.X(zx[0]), P.Y(zy[0]) - P.Y(zy[1])];
    const walk = LG.walk;
    const [rx, ry] = at(P, LG.w_bar_100), [sx, sy] = at(P, LG.w_star), [ex, ey] = at(P, walk[walk.length - 1]);
    const ky = ph ? Z.y1 + 62 : P.y1 + 62;
    const keys = [
      [(x, y) => g({}, line(x, y, x + 28, y, { cls: 'l14a-step' }), dot(x + 28, y, 2.5)), ['iterates, step size η = 0.5']],
      [(x, y) => ring(x + 14, y, 6), ['average of the first 100 iterates']],
      [(x, y) => star(x + 14, y, 7), ['lowest point of f']],
      [(x, y) => line(x, y, x + 28, y, { cls: 'l14a-grad' }), ['gradient ∇f at the start: uphill']],
      [keyLine('l14a-contour'), ['contour: points of equal height f']],
    ];
    return [
      clip(cp, P), clip(cz, Z),
      text(P.x0, 24, 'the whole landscape', { anchor: 'start', cls: 'k-label' }),
      text(Z.x0, ph ? Z.y0 - 32 : 24, 'the first six steps, enlarged', { anchor: 'start', cls: 'k-label' }),
      panelAxes(P, [-1, 0, 1, 2, 3, 4, 5], [-5, -4, -3, -2, -1, 0, 1], ph),
      panelAxes(Z, [-0.1, 0, 0.1, 0.2, 0.3], [-0.2, -0.1, 0, 0.1], ph),
      step(1, 'contour lines of the logistic risk: an oval bowl around the lowest point',
        g({ 'clip-path': `url(#${cp})`, ...fade(0) }, bigLevels.map(c => path(contour(fLog, P, c), { cls: 'l14a-contour' }))),
        g({ 'clip-path': `url(#${cz})`, ...fade(0) }, zoomLevels.map(c => path(contour(fLog, Z, c, 40, 40), { cls: 'l14a-contour' })))),
      rect(...zoomBox, { cls: 'l14a-zoombox' }),
      plate(zoomBox[0] + zoomBox[2] + 6, zoomBox[1] + 12, ['enlarged'], 'k-label', 'start'),
      star(sx, sy),
      step(2, 'the gradient at the start points uphill, across the contour lines',
        g(fade(1), seg(sl, g0, shorten(g0, gEnd, 2), 'l14a-grad'),
          plate(gEnd[0] + 4, gEnd[1] - 10, ['∇f, uphill'], 'k-label', 'start'))),
      step(3, 'steps 1 to 3 go the other way, downhill',
        g(fade(2), arrowsZ(0), plate(Z.X(0.06) + 10, Z.Y(-0.005) + 4, ['−η∇f'], 'k-num', 'start'))),
      step(4, 'steps 4 to 6, each a little shorter',
        g(fade(3), arrowsZ(3))),
      first.map(p => dot(...at(Z, p))),
      step(5, 'one hundred steps of the walk on the whole landscape',
        g({ 'clip-path': `url(#${cp})` }, path(poly(P, walk), { cls: 'l14a-walk', pathLength: 1, ...draw(4, 2) })),
        g(fade(5.6), dot(ex, ey, 3))),
      step(6, 'the average of the first 100 iterates lags behind the walk',
        g(fade(6.6), ring(rx, ry), plate(rx - 12, ry + 4, ['average'], 'k-num-accent', 'end'))),
      keyRows(keys, ph ? 12 : 12, ky, ph ? 0 : 300, 22, ph ? 1 : 2),
    ];
  };

  const telescope = L => {
    const ph = L.phone, sl = L.slug;
    const s = ph ? 34 : 34;
    const cx = ph ? 170 : 176, cy = ph ? 160 : 160;
    const a = [9, 7, 6, 4], ang = [200, 150, 105, 62];
    const pts = a.map((v, i) => [cx + s * Math.sqrt(v) * k.cosd(ang[i]), cy - s * Math.sqrt(v) * k.sind(ang[i])]);
    const labOff = [[-10, 20, 'end'], [-12, -8, 'end'], [0, -14, 'middle'], [10, -10, 'start']];
    const sym = (i, v) => ['a', { sub: String(i + 1) }, ` = ${v}`];
    const iterName = i => ['w', { sup: `(${i + 1})` }];
    const geom = [
      a.map(v => circle(cx, cy, s * Math.sqrt(v), { cls: 'l14a-circle' })),
      pts.map(p => line(cx, cy, p[0], p[1], { cls: 'l14a-radius' })),
      pts.slice(0, 3).map((p, i) => seg(sl, p, shorten(p, pts[i + 1], 5))),
      pts.map(p => dot(p[0], p[1], 4)),
      star(cx, cy, 7),
    ];
    const labels = [
      pts.map((p, i) => plate(p[0] + labOff[i][0], p[1] + labOff[i][1], sym(i, a[i]), 'k-num', labOff[i][2])),
      plate(pts[0][0] - 40, pts[0][1] + 40, ['start ', ...iterName(0), ' = 0'], 'k-label', 'start'),
      plate(cx + 10, cy + 18, ['w', { sup: '*' }], 'k-num', 'start'),
    ];
    const cw = ph ? { p: 8, o: 18, t: 24, big: 56 } : { p: 10, o: 22, t: 26, big: 64 };
    const toks = [];
    const group = (i) => [['(', 'p'], [i, 't'], ['−', 'o'], [i + 1, 't'], [')', 'p']];
    const seq = [...group(0), ['+', 'o'], ...group(1), ['+', 'o'], ...group(2)];
    const tail = [['=', 'o'], [0, 't'], ['−', 'o'], [3, 't'], ['≤', 'o'], ['norm', 'big']];
    const layRow = (items, x0) => { let x = x0; return items.map(([v, kind]) => { const w = cw[kind]; const c = x + w / 2; x += w; return { v, kind, c }; }); };
    const sx0 = ph ? 30 : 24;
    const rowA = layRow(seq, sx0);
    const rowB = ph ? layRow(tail, sx0 + 40) : layRow(tail, rowA[rowA.length - 1].c + cw.p / 2);
    const yS = ph ? 360 : 352, yN = yS + 26, yS2 = ph ? yN + 44 : yS, yN2 = yS2 + 26;
    const draws = (row, y, yNum) => row.map(({ v, kind, c }) => {
      if (kind === 't') return [rich(c, y, ['a', { sub: String(v + 1) }], 'l14a-term', 'middle'), text(c, yNum, String(a[v]), { cls: 'k-num' })];
      if (kind === 'big') return [rich(c, y, ['‖w', { sup: '*' }, '‖', { sup: '2' }], 'l14a-term', 'middle'), text(c, yNum, '9', { cls: 'k-num' })];
      return [text(c, y, v, { cls: 'l14a-term' }), text(c, yNum, v, { cls: 'k-num' })];
    });
    const strikes = rowA.filter(t => t.kind === 't' && (t.v === 1 || t.v === 2)).map(t => line(t.c - 10, yN + 4, t.c + 10, yS - 14, { cls: 'l14a-strike' }));
    const resRow = ph ? rowB : rowB;
    const eq = ph ? 'progress of step t:' : 'progress of step t =';
    return [
      geom,
      labels,
      ph ? [
        text(16, 300, eq, { anchor: 'start', cls: 'k-label' }),
        rich(16, 320, ['(a', { sub: 't' }, ' − a', { sub: 't+1' }, ')/(2η) + (η/2)‖v', { sub: 't' }, '‖', { sup: '2' }], 'k-label', 'start'),
      ] : rich(24, 312, [eq, ' (a', { sub: 't' }, ' − a', { sub: 't+1' }, ')/(2η) + (η/2)‖v', { sub: 't' }, '‖', { sup: '2' }, ', and the drops add up:'], 'k-label', 'start'),
      step(1, 'the drops in squared distance, written out for three steps',
        g(fade(0), draws(rowA, yS, yN))),
      step(2, 'every inner term appears once with a plus and once with a minus, so it cancels',
        g(fade(1), strikes)),
      step(3, 'what is left is the first squared distance minus the last, at most the squared length of w star',
        g(fade(2), draws(resRow, yS2, yN2))),
      ph ? rich(16, yN2 + 30, ['lower rows: the numbers in the figure'], 'k-tick', 'start') : rich(24, yN + 30, ['top row: squared distances a', { sub: 't' }, '; bottom row: the numbers in the figure'], 'k-tick', 'start'),
      ph ? '' : [
        text(372, 64, 'dashed circles: equal distance', { anchor: 'start', cls: 'k-label' }),
        text(372, 82, 'from w*', { anchor: 'start', cls: 'k-label' }),
        rich(372, 112, ['arrow: one step, −ηv', { sub: 't' }], 'k-label', 'start'),
        rich(372, 142, ['a', { sub: 't' }, ' = ‖w', { sup: '(t)' }, ' − w', { sup: '*' }, '‖', { sup: '2' }], 'k-label', 'start'),
        rich(372, 172, ['since w', { sup: '(1)' }, ' = 0, a', { sub: '1' }, ' = ‖w', { sup: '*' }, '‖', { sup: '2' }], 'k-label', 'start'),
      ],
    ];
  };

  const subgradient = L => {
    const ph = L.phone, sl = L.slug;
    const A = ph ? plot({ x: 48, y: 52, w: 256, h: 200, xs: [-2, 2], ys: [-1.2, 2.2] })
      : plot({ x: 48, y: 52, w: 236, h: 200, xs: [-2, 2], ys: [-1.2, 2.2] });
    const Bp = ph ? plot({ x: 48, y: 352, w: 256, h: 200, xs: [-1, 3], ys: [-0.6, 2.2] })
      : plot({ x: 344, y: 52, w: 236, h: 200, xs: [-1, 3], ys: [-0.6, 2.2] });
    const ca = `${sl}-ca`, cb = `${sl}-cb`;
    const lineAt = (P, x0, y0, m) => path(poly(P, [[P.xs[0], y0 + m * (P.xs[0] - x0)], [P.xs[1], y0 + m * (P.xs[1] - x0)]]), { cls: 'l14a-support' });
    const yaxisA = [-1, 0, 1, 2], yaxisB = [0, 1, 2];
    const ends = [[-1, 'slope −1'], [-0.3, '−0.3'], [0.5, '0.5'], [1, '1']];
    return [
      clip(ca, A), clip(cb, Bp),
      text(A.x0, 26, 'the V of |x| at its crease', { anchor: 'start', cls: 'k-label' }),
      text(Bp.x0, Bp.y0 - 26, 'the hinge loss at its crease', { anchor: 'start', cls: 'k-label' }),
      rect(A.x0, A.y0, A.w, A.h, { cls: 'k-frame', fill: 'none' }),
      line(A.x0, A.Y(0), A.x1, A.Y(0), { cls: 'k-axis' }),
      [-2, -1, 0, 1, 2].map(v => text(A.X(v), A.y1 + 18, k.fmt(v, 0), { cls: 'k-tick' })),
      yaxisA.map(v => text(A.x0 - 8, A.Y(v) + 4, k.fmt(v, 0), { anchor: 'end', cls: 'k-tick' })),
      text(A.x1, A.y1 + 36, 'x', { anchor: 'end', cls: 'k-tick' }),
      g({ 'clip-path': `url(#${ca})` },
        ends.map(([m]) => lineAt(A, 0, 0, m)),
        path(poly(A, [[-2, 2], [0, 0], [2, 2]]), { cls: 'l14a-fn' }),
        lineAt(A, 0, 0, 1.1).replace('l14a-support', 'l14a-bad')),
      dot(A.X(0), A.Y(0), 4, 'l14a-dot'),
      plate(A.X(1.5) - 4, A.Y(1.65) - 10, ['1.1: above'], 'k-num-accent', 'end'),
      plate(A.X(-1.9), A.Y(1.9) + 20, ['|x|'], 'k-num', 'start'),
      plate(A.X(1.9), A.Y(0.95) + 8, ['0.5'], 'k-num', 'end'),
      plate(A.X(-1.9), A.Y(0.57) + 18, ['−0.3'], 'k-num', 'start'),
      plate(A.X(1.25), A.Y(-1.15) + 2, ['slope −1'], 'k-num', 'end'),
      plate(A.X(-1.25), A.Y(-1.15) + 2, ['slope 1'], 'k-num', 'start'),
      rect(Bp.x0, Bp.y0, Bp.w, Bp.h, { cls: 'k-frame', fill: 'none' }),
      line(Bp.x0, Bp.Y(0), Bp.x1, Bp.Y(0), { cls: 'k-axis' }),
      [-1, 0, 1, 2, 3].map(v => text(Bp.X(v), Bp.y1 + 18, k.fmt(v, 0), { cls: 'k-tick' })),
      yaxisB.map(v => text(Bp.x0 - 8, Bp.Y(v) + 4, k.fmt(v, 0), { anchor: 'end', cls: 'k-tick' })),
      rich(Bp.x1, Bp.y1 + 36, ['signed score y⟨w, x⟩'], 'k-tick', 'end'),
      g({ 'clip-path': `url(#${cb})` },
        [-0.25, -0.5, -0.75].map(m => lineAt(Bp, 1, 0, m)),
        path(poly(Bp, [[-1, 2], [1, 0], [3, 0]]), { cls: 'l14a-fn' })),
      dot(Bp.X(1), Bp.Y(0), 4, 'l14a-dot'),
      plate(Bp.X(0.1), Bp.Y(1.45), ['slope −1'], 'k-num', 'start'),
      plate(Bp.X(2.9), Bp.Y(0) - 10, ['slope 0'], 'k-num', 'end'),
      plate(Bp.X(1) + 6, Bp.Y(0.35), ['crease at 1'], 'k-num', 'start'),
      plate(Bp.X(0.4), Bp.Y(1.9), ['max{0, 1 − y⟨w, x⟩}'], 'k-num', 'start'),
      keyRows([
        [keyLine('l14a-fn'), ['the function']],
        [keyLine('l14a-support'), ['lines through the crease, never above']],
        [keyLine('l14a-bad'), ['slope 1.1: climbs above the V']],
      ], 12, ph ? Bp.y1 + 66 : A.y1 + 66, 0, 22, 1),
      ph ? [text(12, Bp.y1 + 136, 'fan of slopes: −1 to 1 for |x|,', { anchor: 'start', cls: 'k-tick' }), text(12, Bp.y1 + 154, '−1 to 0 for the hinge', { anchor: 'start', cls: 'k-tick' })]
        : text(12, A.y1 + 136, 'fan of slopes: −1 to 1 for |x|, −1 to 0 for the hinge', { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const HG = DATA.hinge;
  const sgd = L => {
    const ph = L.phone, sl = L.slug;
    const xs = [-0.5, 3], ys = [-3.25, 0.5];
    const sc = ph ? 256 / 3.5 : 248 / 3.5;
    const mk = (x, y) => plot({ x, y, w: 3.5 * sc, h: 3.75 * sc, xs, ys });
    const A = ph ? mk(48, 56) : mk(48, 56);
    const Bq = ph ? mk(48, 56 + 3.75 * sc + 80) : mk(336, 56);
    const ca = `${sl}-ca`, cb = `${sl}-cb`;
    const levels = [0.5, 0.55, 0.6, 0.7, 0.8, 0.9, 1.0, 1.2];
    const at = (Q, p) => [Q.X(p[0]), Q.Y(p[1])];
    const sgdP = HG.sgd, sub = HG.subgradient_descent, avg = HG.sgd_avg;
    const letters = HG.drawn.slice(0, 8);
    const off = [[-10, -6], [12, -2], [-10, 8], [0, -10], [0, -10], [12, 0], [12, 0], [12, 0]];
    const stepArrow = i => {
      const p = at(Bq, sgdP[i]), q = at(Bq, sgdP[i + 1]);
      const m = [(p[0] + q[0]) / 2 + off[i][0], (p[1] + q[1]) / 2 + off[i][1] + 4];
      return g({}, seg(sl, p, shorten(p, q, 2)), plate(m[0], m[1], [letters[i]], 'k-num', 'middle'));
    };
    const ky = Bq.y1 + 62;
    return [
      clip(ca, A), clip(cb, Bq),
      text(A.x0, ph ? 24 : 24, 'exact steps, all six messages', { anchor: 'start', cls: 'k-label' }),
      text(Bq.x0, ph ? Bq.y0 - 32 : 24, 'SGD, one message per step', { anchor: 'start', cls: 'k-label' }),
      panelAxes(A, [0, 1, 2, 3], [-3, -2, -1, 0], ph),
      panelAxes(Bq, [0, 1, 2, 3], [-3, -2, -1, 0], ph),
      step(1, 'contour lines of the hinge risk: polygons around the lowest point',
        g({ 'clip-path': `url(#${ca})`, ...fade(0) }, levels.map(c => path(contour(fHinge, A, c, 140, 150), { cls: 'l14a-contour' }))),
        g({ 'clip-path': `url(#${cb})`, ...fade(0) }, levels.map(c => path(contour(fHinge, Bq, c, 140, 150), { cls: 'l14a-contour' })))),
      star(...at(A, HG.w_star)), star(...at(Bq, HG.w_star)),
      step(2, 'exact descent heads for the bottom and rattles around it',
        g({ 'clip-path': `url(#${ca})` }, path(poly(A, sub), { cls: 'l14a-walk', pathLength: 1, ...draw(1, 2) }))),
      step(3, 'SGD steps 1 to 4, each from one drawn message',
        g(fade(3), [0, 1, 2, 3].map(stepArrow))),
      step(4, 'SGD steps 5 to 8',
        g(fade(4), [4, 5, 6, 7].map(stepArrow))),
      sgdP.slice(0, 9).map(p => dot(...at(Bq, p), 2.5)),
      step(5, 'one hundred more steps zigzag around the bottom',
        g({ 'clip-path': `url(#${cb})`, ...fade(5) }, path(poly(Bq, sgdP.slice(8)), { cls: 'l14a-more' }))),
      step(6, 'the running average settles near the bottom',
        g({ 'clip-path': `url(#${cb})` }, path(poly(Bq, avg), { cls: 'l14a-avg', pathLength: 1, ...draw(6, 1.6) }))),
      keyRows([
        [(x, y) => g({}, line(x, y, x + 28, y, { cls: 'l14a-step' }), dot(x + 28, y, 2.5)), ['first 8 steps; letter: message drawn']],
        [keyLine('l14a-more'), ['next 100 steps']],
        [keyLine('l14a-avg'), ['running average of the iterates']],
        [(x, y) => star(x + 14, y, 7), ['lowest point']],
        [keyLine('l14a-walk'), [ph ? 'exact descent, 108 steps' : 'exact descent, 108 steps; η = 0.5 in both']],
      ], 12, ky, ph ? 0 : 345, 22, ph ? 1 : 2),
      ph ? rich(12, ky + 118, ['step size η = 0.5 in both panels'], 'k-tick', 'start') : '',
    ];
  };

  const tradeoff = L => {
    const ph = L.phone, sl = L.slug;
    const lx = [Math.log10(0.005), Math.log10(0.5)];
    const P = ph ? plot({ x: 52, y: 64, w: 252, h: 220, xs: lx, ys: [0, 0.16] })
      : plot({ x: 64, y: 56, w: 500, h: 220, xs: lx, ys: [0, 0.16] });
    const X = e => P.X(Math.log10(e));
    const fall = e => 25 / (2 * e * 10000), rise = e => e / 2, sum = e => fall(e) + rise(e);
    const pts = fn => k.range(0, 240).map(i => { const e = lx[0] + (lx[1] - lx[0]) * i / 240; return [e, fn(10 ** e)]; });
    const cp = `${sl}-clip`;
    const yt = [0, 0.04, 0.08, 0.12, 0.16];
    const xt = ph ? [0.005, 0.025, 0.1, 0.5] : [0.005, 0.01, 0.025, 0.05, 0.1, 0.2, 0.5];
    const [mx, my] = [X(0.05), P.Y(0.05)];
    const [ax, ay, bx] = [X(0.025), P.Y(0.0625), X(0.1)];
    const ky = P.y1 + 64;
    return [
      clip(cp, P),
      text(ph ? 12 : 24, 22, 'B = 5, ρ = 1, T = 10,000', { anchor: 'start', cls: 'k-label' }),
      text(ph ? 12 : 24, 44, 'certified gap', { anchor: 'start', cls: 'k-tick' }),
      yt.map(v => line(P.x0, P.Y(v), P.x1, P.Y(v), { cls: 'k-grid' })),
      yt.map(v => text(P.x0 - 8, P.Y(v) + 4, v.toFixed(2), { anchor: 'end', cls: 'k-tick' })),
      line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }),
      xt.map(v => text(X(v), P.y1 + 18, String(v), { cls: 'k-tick' })),
      text(P.x1, P.y1 + 38, 'step size η, log scale', { anchor: 'end', cls: 'k-tick' }),
      line(P.x0, P.Y(0.05), P.x1, P.Y(0.05), { cls: 'l14a-eps' }),
      plate(P.x0 + 8, P.Y(0.05) - 8, ['ε = 0.05'], 'k-num', 'start'),
      g({ 'clip-path': `url(#${cp})` },
        path(poly(P, pts(fall)), { cls: 'l14a-fall' }),
        path(poly(P, pts(rise)), { cls: 'l14a-rise' }),
        path(poly(P, pts(sum)), { cls: 'l14a-sum' })),
      line(ax, ay, bx, ay, { cls: 'k-guide' }),
      square(ax, ay), square(bx, ay),
      line((ax + bx) / 2, ay - 4, (ax + bx) / 2, P.Y(0.1) + 6, { cls: 'k-guide' }),
      plate((ax + bx) / 2, P.Y(0.1), ['0.0625 at η = 0.025 and 0.1'], 'k-num', 'middle'),
      diamond(mx, my, 7, 'l14a-diamond-accent'),
      ph ? line(mx - 8, my + 4, P.x0 + 100, P.Y(0.03) - 4, { cls: 'k-guide' }) : line(mx + 8, my + 4, X(0.105) - 6, P.Y(0.036) - 4, { cls: 'k-guide' }),
      ph ? [plate(P.x0 + 6, P.Y(0.03), ['lowest: 0.05'], 'k-num-accent', 'start'), plate(P.x0 + 6, P.Y(0.03) + 18, ['at η = 0.05'], 'k-num-accent', 'start')]
        : plate(X(0.105), P.Y(0.036), ['lowest: 0.05 at η = 0.05'], 'k-num-accent', 'start'),
      keyRows([
        [keyLine('l14a-sum'), ['certified gap, the sum']],
        [keyLine('l14a-fall'), ['timid term B²/(2ηT)']],
        [keyLine('l14a-rise'), ['noise term ηρ²/2']],
      ], ph ? 12 : 24, ky, ph ? 0 : 260, 22, ph ? 1 : 2),
    ];
  };

  const envelope = (x, y, cls = 'l14a-env') => g({}, rect(x - 9, y - 6, 18, 12, { cls }), path(`M${r2(x - 9)} ${r2(y - 6)}L${r2(x)} ${r2(y + 1)}L${r2(x + 9)} ${r2(y - 6)}`, { cls: 'l14a-env-flap' }));
  const node = (x, y, w, h, top, bottom, cls = 'k-box', bcls = 'k-name') => [
    rect(x, y, w, h, { cls: 'k-mask-box', rx: 6 }),
    rect(x, y, w, h, { cls, rx: 6 }),
    rich(x + w / 2, y + 22, top, bcls, 'middle'),
    bottom ? rich(x + w / 2, y + 42, bottom, 'k-tick', 'middle') : '',
  ];
  const stream = L => {
    const ph = L.phone, sl = L.slug;
    const conn = (x1, y, x2) => k.arrow(sl, [[x1, y], [x2 - 2, y]]);
    const vconn = (x, y1, y2) => k.arrow(sl, [[x, y1], [x, y2 - 2]]);
    if (!ph) {
      const top = 60, bot = 214, h = 56;
      return [
        text(24, 30, 'today: retrain on the whole archive', { anchor: 'start', cls: 'k-label' }),
        text(24, 184, 'the fix: one fresh label per step', { anchor: 'start', cls: 'k-label' }),
        conn(184, top + h / 2, 236), conn(380, top + h / 2, 432),
        step(1, 'the archive feeds the exact solver, and the filter ships tomorrow',
          g(fade(0),
            node(24, top, 160, h, ['archive'], ['2,000,000 messages']),
            node(236, top, 144, h, ['exact solver'], ['six hours'], 'k-box-accent', 'k-name-accent'),
            node(432, top, 144, h, ['filter ships'], ['tomorrow']))),
        text(308, top + h + 22, 'reads all m messages per step: O(md)', { cls: 'k-tick' }),
        conn(160, bot + h / 2, 196), conn(408, bot + h / 2, 424), conn(500, bot + h / 2, 516),
        step(2, 'fresh labels arrive one at a time',
          g({ anim: { k: 'move', dx: -60, d: 1, len: 1.6 } }, [44, 76, 108, 140].map(x => envelope(x, bot + h / 2)))),
        step(3, 'each one updates the weights, and the running average is kept',
          g(fade(2.6),
            node(196, bot, 212, h, ['SGD step'], ['w ← w + ηyx if y⟨w, x⟩ < 1']),
            node(424, bot, 76, h, ['average'], ['running w̄']))),
        step(4, 'the filter ships after T steps, within the window',
          g(fade(3.6), node(516, bot, 68, h, ['ship'], ['after T'], 'k-box-ok', 'k-name-ok'))),
        text(24, bot + h + 22, 'users’ fresh labels', { anchor: 'start', cls: 'k-tick' }),
        text(302, bot + h + 22, 'one message per step: O(d)', { cls: 'k-tick' }),
      ];
    }
    const x = 24, w = 272, h = 52;
    return [
      text(16, 26, 'today: retrain on the archive', { anchor: 'start', cls: 'k-label' }),
      vconn(160, 48 + h, 128), vconn(160, 128 + h, 208),
      step(1, 'the archive feeds the exact solver, and the filter ships tomorrow',
        g(fade(0),
          node(x, 48, w, h, ['archive'], ['2,000,000 messages']),
          node(x, 128, w, h, ['exact solver'], ['six hours, O(md) per step'], 'k-box-accent', 'k-name-accent'),
          node(x, 208, w, h, ['filter ships'], ['tomorrow']))),
      text(16, 304, 'the fix: one fresh label per step', { anchor: 'start', cls: 'k-label' }),
      vconn(160, 344, 368), vconn(160, 368 + h, 448), vconn(160, 448 + h, 528),
      step(2, 'fresh labels arrive one at a time',
        g({ anim: { k: 'move', dx: -60, d: 1, len: 1.6 } }, [118, 146, 174, 202].map(xx => envelope(xx, 332)))),
      step(3, 'each one updates the weights, and the running average is kept',
        g(fade(2.6),
          node(x, 368, w, h, ['SGD step, O(d)'], ['w ← w + ηyx if y⟨w, x⟩ < 1']),
          node(x, 448, w, h, ['average'], ['running w̄']))),
      step(4, 'the filter ships after T steps, within the window',
        g(fade(3.6), node(x, 528, w, h, ['ship'], ['after T fresh labels'], 'k-box-ok', 'k-name-ok'))),
    ];
  };

  const css = [
    '.k-fig .l14a-sub { font-size: var(--text-fig); }',
    '.k-fig .l14a-bold { font-weight: var(--weight-bold); }',
    '.k-fig .l14a-contour { stroke: var(--ink-soft); stroke-width: var(--line-hair); fill: none; opacity: 0.45; }',
    '.k-fig .l14a-zoombox { stroke: var(--ink); stroke-width: var(--line-hair); fill: none; }',
    '.k-fig .l14a-star { fill: var(--ok); stroke: var(--ink); stroke-width: var(--line-hair); }',
    '.k-fig .l14a-ring { fill: var(--paper); stroke: var(--accent); stroke-width: var(--line-mark); }',
    '.k-fig .l14a-dot { fill: var(--ink); }',
    '.k-fig .l14a-step { stroke: var(--ink); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l14a-grad { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 4 3; fill: none; }',
    '.k-fig .l14a-walk { stroke: var(--ink); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l14a-more { stroke: var(--ink-soft); stroke-width: var(--line-strong); fill: none; stroke-linejoin: round; }',
    '.k-fig .l14a-avg { stroke: var(--accent); stroke-width: var(--line-mark); fill: none; stroke-linejoin: round; }',
    '.k-fig .l14a-circle { stroke: var(--ink-soft); stroke-width: var(--line-hair); stroke-dasharray: 4 4; fill: none; }',
    '.k-fig .l14a-radius { stroke: var(--ink-soft); stroke-width: var(--line-hair); stroke-dasharray: 1 3; }',
    '.k-fig .l14a-term { font-family: var(--font-mono); font-size: var(--text-fig-name); fill: var(--ink); }',
    '.k-fig .l14a-strike { stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l14a-fn { stroke: var(--ink); stroke-width: var(--line-mark); fill: none; stroke-linejoin: round; }',
    '.k-fig .l14a-support { stroke: var(--ink-soft); stroke-width: var(--line-hair); fill: none; }',
    '.k-fig .l14a-bad { stroke: var(--accent); stroke-width: var(--line-strong); stroke-dasharray: 6 4; fill: none; }',
    '.k-fig .l14a-sum { stroke: var(--ink); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l14a-fall { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 7 5; fill: none; }',
    '.k-fig .l14a-rise { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 1 4; stroke-linecap: round; fill: none; }',
    '.k-fig .l14a-eps { stroke: var(--ink-soft); stroke-width: var(--line-hair); stroke-dasharray: 8 3 2 3; }',
    '.k-fig .l14a-diamond-accent { fill: var(--accent); stroke: var(--ink); stroke-width: var(--line-hair); }',
    '.k-fig .l14a-square { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l14a-env { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l14a-pos { fill: var(--ink-soft); }',
    '.k-fig .l14a-neg { fill: var(--accent); }',
    '.k-fig .l14a-mean { stroke: var(--accent); stroke-width: var(--line-mark); }',
    '.k-fig .l14a-height { stroke: var(--ink); stroke-width: var(--line-strong); stroke-dasharray: 6 4; }',
    '.k-fig .l14a-env-flap { stroke: var(--ink); stroke-width: var(--line-hair); fill: none; }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 14a · gradient descent and SGD', css, body: (kk, L) => body(L),
  });

  const RAY = [[0.8, 0.2, 1], [0.6, 0.6, 1], [0.9, 0.4, 1], [0.1, 0.9, -1], [0.4, 0.8, -1], [0.7, 0.3, -1]]
    .map(([a, b, y]) => y * (a * 15 / 7 - b * 65 / 28));
  const along = s => RAY.reduce((t, m) => t + Math.max(0, 1 - s * m), 0) / 6;
  const bowl = L => {
    const ph = L.phone, sl = L.slug;
    const mk = (x, y) => plot({ x, y, w: ph ? 252 : 244, h: 200, xs: [-0.2, 2.2], ys: [0, 1.2] });
    const A = ph ? mk(48, 56) : mk(48, 56);
    const Bq = ph ? mk(48, 372) : mk(344, 56);
    const curve = P => path(poly(P, samp(along, -0.2, 2.2, 240)), { cls: 'l14a-fn' });
    const frame = P => [
      rect(P.x0, P.y0, P.w, P.h, { cls: 'k-frame', fill: 'none' }),
      [0, 0.5, 1].map(v => text(P.x0 - 8, P.Y(v) + 4, v.toFixed(1), { anchor: 'end', cls: 'k-tick' })),
      text(P.x0, P.y1 + 18, 'start', { anchor: 'start', cls: 'k-tick' }),
    ];
    const at = (P, s) => [P.X(s), P.Y(along(s))];
    const drop = 1 - along(1);
    const slope = RAY.reduce((t, m) => t + m, 0) / 6;
    const [mx, hi, lo] = [1.05, (along(0.3) + along(1.8)) / 2, along(1.05)];
    return [
      text(A.x0, 24, 'from where you stand', { anchor: 'start', cls: 'k-label' }),
      text(Bq.x0, ph ? Bq.y0 - 30 : 24, 'at the end of the walk', { anchor: 'start', cls: 'k-label' }),
      frame(A), frame(Bq),
      curve(A), curve(Bq),
      path(poly(A, [[-0.1, 1 + 0.1 * slope], [1.25, 1 - 1.25 * slope]]), { cls: 'l14a-support' }),
      line(A.X(1), A.Y(1), A.X(1), A.Y(1 - slope), { cls: 'k-guide' }),
      line(A.x0, A.Y(1), A.X(1), A.Y(1), { cls: 'k-guide' }),
      dot(...at(A, 0), 4), star(...at(A, 1)),
      dot(A.X(1), A.Y(1 - slope), 3),
      text(A.X(1), A.y1 + 18, 'target', { cls: 'k-tick' }),
      plate(A.X(0.04), A.Y(1) - 10, ['you'], 'k-num', 'start'),
      plate(A.X(1.08), A.Y(0.82), ['height above'], 'k-num', 'start'),
      plate(A.X(1.08), A.Y(0.82) + 17, ['target: ' + drop.toFixed(3)], 'k-num', 'start'),
      plate(A.X(1.08), A.Y(0.2) + 4, ['slope’s drop:'], 'k-num-accent', 'start'),
      plate(A.X(1.08), A.Y(0.2) + 21, [slope.toFixed(3)], 'k-num-accent', 'start'),
      path(poly(Bq, [[0.3, along(0.3)], [1.8, along(1.8)]]), { cls: 'l14a-support' }),
      line(Bq.X(mx), Bq.Y(hi), Bq.X(mx), Bq.Y(lo), { cls: 'k-guide' }),
      dot(...at(Bq, 0.3), 4), dot(...at(Bq, 1.8), 4),
      dot(Bq.X(mx), Bq.Y(hi), 3), ring(Bq.X(mx), Bq.Y(lo), 6),
      plate(Bq.X(mx) + 8, Bq.Y(hi) - 8, ['average height'], 'k-num', 'start'),
      plate(Bq.X(mx), Bq.Y(lo) + 26, ['height of the average place'], 'k-num-accent', 'middle'),
      ph ? rich(12, Bq.y1 + 48, ['thick: the risk on the way to the target'], 'k-tick', 'start') : rich(12, A.y1 + 48, ['thick: the risk along the straight line to the target'], 'k-tick', 'start'),
      ph ? [rich(12, Bq.y1 + 66, ['thin: left, the slope where you stand;'], 'k-tick', 'start'), rich(12, Bq.y1 + 84, ['right, the stick between two places'], 'k-tick', 'start')]
        : rich(12, A.y1 + 66, ['thin: left, the slope where you stand; right, a stick between two places'], 'k-tick', 'start'),
    ];
  };

  const draws = L => {
    const ph = L.phone;
    const names = ['A', 'B', 'C', 'D', 'E', 'F'];
    const x0 = ph ? 30 : 60, wd = ph ? 278 : 500, lo = -1.4, hi = 2.3;
    const X = v => x0 + wd * (v - lo) / (hi - lo);
    const Y = i => 62 + i * 34;
    const mean = RAY.reduce((t, m) => t + m, 0) / 6, height = 1 - along(1);
    const bot = Y(6) - 4;
    const vline = (v, cls) => line(X(v), 40, X(v), bot, { cls });
    return [
      text(12, 24, 'progress of each draw, standing at (0, 0)', { anchor: 'start', cls: 'k-label' }),
      step(1, 'six draws, six amounts of progress: two go backwards',
        g(fade(0), RAY.map((m, i) => [
          rect(Math.min(X(0), X(m)), Y(i) - 10, Math.abs(X(m) - X(0)), 20, { cls: m < 0 ? 'l14a-neg' : 'l14a-pos' }),
          text(16, Y(i) + 5, names[i], { anchor: 'start', cls: 'k-label' }),
          text(m < 0 ? X(m) - 6 : X(m) + 6, Y(i) + 5, k.fmt(m, 2), { anchor: m < 0 ? 'end' : 'start', cls: 'k-num' }),
        ]))),
      line(X(0), 40, X(0), bot, { cls: 'k-axis' }),
      text(X(0), bot + 18, '0', { cls: 'k-tick' }),
      step(2, 'the average over the six draws', g(fade(1), vline(mean, 'l14a-mean'))),
      step(3, 'the height above the target', g(fade(2), vline(height, 'l14a-height'))),
      step(2, 'the average has a number', g(fade(1), [
        line(12, bot + 40, 40, bot + 40, { cls: 'l14a-mean' }),
        rich(48, bot + 45, ['average of the six: ' + mean.toFixed(3)], 'k-num-accent', 'start'),
      ])),
      step(3, 'and it is above the height', g(fade(2), [
        line(12, bot + 66, 40, bot + 66, { cls: 'l14a-height' }),
        rich(48, bot + 71, ['your height above the target: ' + height.toFixed(3)], 'k-num', 'start'),
      ])),
    ];
  };

  const lw = LG.w_star, rb = LG.w_bar_100;
  return [
    fig('descent', [440, 850], 'Walking downhill on the risk',
      `Contour lines of the logistic risk of the six-message world over the weight plane, w1 from minus 1 to 5 and w2 from minus 5 to 1, an oval bowl whose lowest point is near (${lw[0].toFixed(2)}, ${lw[1].toFixed(2)}). An enlarged panel shows the start at (0, 0): the gradient there, (minus 0.092, 0.067), points uphill across the nearly straight contour lines, and the first six steps of gradient descent with step size 0.5 go the opposite way, to (0.26, minus 0.20). On the whole landscape the walk of 100 steps curves towards the lowest point, and a ring marks the average of the first 100 iterates at (${rb[0].toFixed(2)}, ${rb[1].toFixed(2)}), behind the walk.`,
      'The gradient at the start points uphill, across the contour lines; each step goes the other way, by step size times slope. On the whole landscape the walk curves towards the lowest point, and the average of the iterates trails behind it.',
      descent, 6),
    fig('telescope', [420, 520], 'The drops in distance telescope',
      'Four iterates at squared distances 9, 7, 6 and 4 from w star, on dashed circles centred at w star, the first iterate at the start 0, joined by three step arrows. Below, the sum (a1 minus a2) plus (a2 minus a3) plus (a3 minus a4): a2 and a3 appear once with each sign and are struck through, leaving a1 minus a4, which is at most a1, the squared length of w star. With the numbers, (9 minus 7) plus (7 minus 6) plus (6 minus 4) equals 9 minus 4.',
      'Every step’s progress is its drop in squared distance over 2η, plus (η/2)‖vₜ‖². Summed over the steps, the drops telescope to the first squared distance minus the last, never more than ‖w*‖².',
      telescope, 3),
    fig('subgradient', [410, 720], 'A fan of supporting lines at a crease',
      'Left: the V of the absolute value of x, from minus 2 to 2, with lines through the origin of slopes minus 1, minus 0.3, 0.5 and 1 that all stay on or below the V, and a dashed line of slope 1.1 that climbs above the V for positive x. Right: the hinge loss max of 0 and 1 minus the signed score, for signed scores from minus 1 to 3, with slope minus 1 on the left, slope 0 on the right, a crease at 1, and a fan of lines through the crease with slopes between minus 1 and 0.',
      'At a crease no single tangent exists, but a whole fan of lines touches the graph there and never rises above it: slopes from −1 to 1 for |x|, from −1 to 0 for the hinge loss. A slope of 1.1 climbs above the V.',
      subgradient),
    fig('sgd', [460, 890], 'Exact steps against one-message steps',
      `Two panels with the polygonal contour lines of the hinge risk of the six-message world, w1 from minus 0.5 to 3 and w2 from minus 3.25 to 0.5, lowest point at (15/7, minus 65/28), about (2.14, minus 2.32). Left: subgradient descent with step size 0.5 using all six messages walks in a nearly straight line to the bottom and rattles around it for 108 steps. Right: SGD with step size 0.5, eight steps from the worked table, each tagged with its drawn message, B, E, A, C, A, D, D, D, ending at (1.2, minus 1.05); then 100 more steps zigzag around the bottom, and the running average of the iterates traces a smooth curve that ends at (${HG.sgd_avg[HG.sgd_avg.length - 1][0].toFixed(2)}, ${HG.sgd_avg[HG.sgd_avg.length - 1][1].toFixed(2)}).`,
      'With all six messages, exact descent heads for the bottom and then rattles around it. With one random message per step the path zigzags, but its running average glides towards the bottom.',
      sgd, 6),
    fig('tradeoff', [400, 460], 'Timid against bold step sizes',
      'The certified gap against the step size eta on a log axis from 0.005 to 0.5, for B equal 5, rho equal 1 and T equal 10,000. The timid term B squared over 2 eta T falls, the noise term eta rho squared over 2 rises, and their sum is U-shaped with its lowest value 0.05 at eta equal 0.05, touching the line epsilon equal 0.05. At eta equal 0.025 and 0.1 the sum is 0.0625 both times.',
      'The timid term falls as η grows and the noise term rises; their sum bottoms out at 0.05 when η = 0.05. Halving or doubling η costs the same: 0.0625.',
      tradeoff),
    fig('bowl', [330, 680], 'The bowl between you and the target',
      'The hinge risk of the six-message world along the straight line from the start to the target, a convex curve made of straight pieces, 1 at the start and 0.485 at the target. Left: the slope at the start, extended as a straight line to the target, drops 0.702, while the curve itself drops only 0.515. Right: two places on the curve joined by a straight stick; the height of the average place, on the curve, is below the average of the two heights.',
      'Your slope promises a bigger drop than the bowl delivers, and never a smaller one. The average of two places sits no higher than they do on average.',
      bowl),
    fig('draws', [345, 345], 'Six draws, six amounts of progress',
      'Six horizontal bars, one per message, giving the progress of each draw from the weights (0, 0): A 1.25, B minus 0.11, C 1.00, D 1.88, E 1.00, F minus 0.80. A line marks their average, 0.702, and another marks the height above the target, 0.515, to its left.',
      'B and F go backwards. The average of all six is still more than your height above the target.',
      draws, 3),
    fig('stream', [320, 600], 'From a nightly retrain to a stream',
      'Top lane: the archive of 2,000,000 messages feeds the exact solver, which takes six hours and reads every message at each step, cost O(md) per step, so the filter ships tomorrow. Bottom lane: users’ fresh labels arrive as a stream of envelopes; each enters one SGD step, w becomes w plus eta y x when the signed score is below 1, cost O(d) per step; a running average is kept, and the filter ships after T steps.',
      'The exact solver reads the whole archive at every step. SGD reads one fresh label per step, keeps a running average, and ships after T steps.',
      stream, 4),
  ];
};
