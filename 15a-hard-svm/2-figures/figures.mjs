import { readFileSync } from 'node:fs';

const DATA = JSON.parse(readFileSync(new URL('../data/figures.json', import.meta.url), 'utf8'));

export default k => {
  const { g, line, path, rect, circle, text, arrow, step, plot, cross } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const span = p => (typeof p === 'string' ? esc(p)
    : p.sub ? `<tspan class="l15a-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
      : p.sup ? `<tspan class="l15a-sub" baseline-shift="super">${esc(p.sup)}</tspan>`
        : `<tspan class="l15a-bold">${esc(p.b)}</tspan>`);
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(span).join('')}</text>`;
  const plen = parts => parts.reduce((n, p) => n + (typeof p === 'string' ? p : p.sub || p.sup || p.b).length, 0);
  const plate = (x, y, parts, cls = 'k-label', anchor = 'start') => {
    const w = plen(parts) * 7.44 + 8;
    const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w + 4 : x - 4;
    return g({}, rect(left, y - 12, w, 17, { cls: 'k-mask' }), rich(x, y, parts, cls, anchor));
  };
  const junk = (x, y) => circle(x, y, 5, { cls: 'l15a-junk' });
  const keep = (x, y) => circle(x, y, 5, { cls: 'l15a-keep' });
  const ring = (x, y, r = 10) => circle(x, y, r, { cls: 'l15a-ring' });
  const lineMark = (x, y, cls) => line(x, y - 4, x + 26, y - 4, { cls: `${cls} k-legend-line` });

  const corners = P => [[P.xs[0], P.ys[0]], [P.xs[1], P.ys[0]], [P.xs[1], P.ys[1]], [P.xs[0], P.ys[1]]];
  const toPx = (P, pts) => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${r2(P.X(a))} ${r2(P.Y(b))}`).join('') + 'Z';
  const clipPts = (pts, f) => {
    const out = [];
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length], fp = f(p), fq = f(q);
      if (fp >= 0) out.push(p);
      if (fp * fq < 0) { const t = fp / (fp - fq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    });
    return out;
  };
  const side = (P, f, cls = 'l15a-side') => path(toPx(P, clipPts(corners(P), f)), { cls });
  const strip = (P, f, lo, hi, cls = 'l15a-band') => path(toPx(P, clipPts(clipPts(corners(P), p => f(p) - lo), p => hi - f(p))), { cls });
  const cut = (P, f, cls = 'k-curve') => {
    const c = corners(P), hits = [];
    c.forEach((p, i) => {
      const q = c[(i + 1) % 4], fp = f(p), fq = f(q);
      if (fp === 0) hits.push(p);
      else if (fp * fq < 0) { const t = fp / (fp - fq); hits.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    });
    const [a, b] = hits;
    return line(P.X(a[0]), P.Y(a[1]), P.X(b[0]), P.Y(b[1]), { cls });
  };
  const seg = (P, a, b, cls) => line(P.X(a[0]), P.Y(a[1]), P.X(b[0]), P.Y(b[1]), { cls });
  const grid = (P, xt, yt, lab = v => String(v)) => [
    xt.map(v => line(P.X(v), P.y0, P.X(v), P.y1, { cls: 'k-grid' })),
    yt.map(v => line(P.x0, P.Y(v), P.x1, P.Y(v), { cls: 'k-grid' })),
    rect(P.x0, P.y0, P.w, P.h, { cls: 'k-frame', fill: 'none' }),
    xt.map(v => text(P.X(v), P.y1 + 18, lab(v), { cls: 'k-tick' })),
    yt.map(v => text(P.x0 - 8, P.Y(v) + 4, lab(v), { anchor: 'end', cls: 'k-tick' })),
  ];
  const axisTitles = (P, below = 38) => [
    rich(P.x1, P.y1 + below, ['“free” x', { sub: '1' }], 'k-tick', 'end'),
    rich(P.x0, P.y0 - 12, ['“meeting” x', { sub: '2' }], 'k-tick', 'start'),
  ];
  const sq = (xs, ys, x, y, s) => plot({ x, y, w: (xs[1] - xs[0]) * s, h: (ys[1] - ys[0]) * s, xs, ys });
  const MSG = DATA.messages;
  const at = name => MSG.find(m => m[0] === name);
  const messages = (P, pos) => MSG.map(([n, a, b, y]) => {
    const x = P.X(a), yy = P.Y(b), [dx, dy, an] = pos[n];
    return g({}, (y > 0 ? junk : keep)(x, yy), text(x + dx, yy + dy, n, { anchor: an, cls: 'k-num' }));
  });
  const keyRow = (x, y) => g({},
    junk(x + 6, y - 4), text(x + 18, y, 'junk, +1', { anchor: 'start', cls: 'k-label' }),
    keep(x + 106, y - 4), text(x + 118, y, 'keep, −1', { anchor: 'start', cls: 'k-label' }));
  const rows = (x, y, dy, items) => items.map(([mark, parts, cls = 'k-label'], i) => g({},
    mark ? mark(x, y + i * dy) : '', parts ? rich(x + (mark === false ? 0 : 36), y + i * dy, parts, cls, 'start') : ''));

  const PER = DATA.perceptron, SVM = DATA.svm, SAFE = DATA.safety;
  const [pb, pw1, pw2] = PER.w;
  const fPer = ([a, c]) => pb + pw1 * a + pw2 * c;
  const fSvm = ([a, c]) => 2 * a - c - 3;
  const nSvm = Math.hypot(2, 1);
  const uSvm = [2 / nSvm, -1 / nSvm];

  const graze = L => {
    const ph = L.phone, sl = L.slug;
    const xs = [-0.5, 5.5], ys = [-0.5, 4];
    const P = ph ? sq(xs, ys, 30, 40, 46) : sq(xs, ys, 48, 40, 52);
    const pos = { A: [9, 4, 'start'], B: [9, 16, 'start'], C: [9, -7, 'start'], D: [9, 16, 'start'],
      E: [-9, -7, 'end'], F: [-9, -7, 'end'], G: [-15, -8, 'end'], H: [-9, -7, 'end'] };
    const room = PER.dist.G * (P.X(1) - P.X(0));
    const nudges = ['E', 'G', 'H'].map(n => {
      const [, a, b] = at(n), x0 = P.X(a), y0 = P.Y(b), x1 = P.X(a + 1);
      return g({},
        arrow(sl, [[x0 + (n === 'G' ? room + 1 : 7), y0], [x1 - 9, y0]], { cls: 'k-arrow' }),
        cross(x1, y0, { 'aria-hidden': 'true' }),
        text(x1 + 9, y0 - 9, `${n}′`, { anchor: 'start', cls: 'k-num' }));
    });
    const tx = ph ? 16 : 384, ty = ph ? P.y1 + 66 : 52, dy = ph ? 22 : 26;
    return [
      side(P, fPer),
      grid(P, [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4]),
      axisTitles(P),
      cut(P, fPer),
      circle(P.X(1), P.Y(2), r2(room), { cls: 'l15a-room' }),
      text(P.X(1) - 14, P.Y(2) + 22, PER.dist.G.toFixed(3), { anchor: 'end', cls: 'k-num-accent' }),
      nudges,
      messages(P, pos),
      keyRow(tx, ty),
      rows(tx, ty + dy + 4, dy, [
        [(x, y) => lineMark(x, y, 'k-curve'), ['the Perceptron’s line']],
        [null, ['4x', { sub: '1' }, ' − x', { sub: '2' }, ' − 3 = 0']],
        [(x, y) => rect(x, y - 11, 26, 14, { cls: 'l15a-side-key' }), ['where it says junk']],
        [(x, y) => arrow(sl, [[x, y - 4], [x + 24, y - 4]], { cls: 'k-arrow' }), ['one more “free”']],
        [null, ['is a step of 1']],
        [(x, y) => cross(x + 12, y - 4, { 'aria-hidden': 'true' }), ['lands on the junk side']],
        [(x, y) => circle(x + 13, y - 4, 7, { cls: 'l15a-room' }), ['G’s room: 0.243'], 'k-num-accent'],
      ]),
    ];
  };

  const distance = L => {
    const ph = L.phone, sl = L.slug;
    const xs = [-0.5, 6.5], ys = [-0.4, 3.6];
    const P = ph ? sq(xs, ys, 13, 20, 42) : sq(xs, ys, 20, 24, 52);
    const w = [-0.6, 0.8], t = [0.8, 0.6], b = 0.6;
    const f = ([a, c]) => w[0] * a + w[1] * c + b;
    const add = (p, v, s = 1) => [p[0] + s * v[0], p[1] + s * v[1]];
    const v = [2.2, 0.9], s = 2, x = add(v, w, s), u = add(v, t, 3);
    const q = add(v, t, -1.6), qt = add(q, w, 0.9);
    const m = 0.22, c1 = add(v, t, m), c2 = add(c1, w, m), c3 = add(v, w, m);
    const px = p => [P.X(p[0]), P.Y(p[1])];
    const lab = (p, parts, cls = 'k-math', anchor = 'middle') => rich(P.X(p[0]), P.Y(p[1]), parts, cls, anchor);
    const nx = ph ? 16 : 412, ny = ph ? P.y1 + 30 : 52, dy = ph ? 21 : 25;
    return [
      cut(P, f),
      path(`M${px(c1).map(r2).join(' ')}L${px(c2).map(r2).join(' ')}L${px(c3).map(r2).join(' ')}`, { cls: 'l15a-thin' }),
      seg(P, x, u, 'k-guide'),
      seg(P, v, u, 'l15a-vu'),
      seg(P, x, v, 'l15a-gap'),
      arrow(sl, [px(q), px(add(q, w, 0.9 - 0.12))], { cls: 'k-arrow l15a-w spoke' }),
      circle(...px(x), 5, { cls: 'l15a-junk' }),
      circle(...px(v), 4.5, { cls: 'l15a-keep' }),
      circle(...px(u), 4.5, { cls: 'l15a-keep' }),
      lab(add(x, t, -0.28), [{ b: 'x' }], 'k-math', 'end'),
      lab(add(add(v, w, -0.42), t, 0.12), [{ b: 'v' }]),
      lab(add(u, w, -0.44), [{ b: 'u' }]),
      lab(add(qt, t, -0.22), [{ b: 'w' }], 'k-math', 'end'),
      plate(P.X(1.25), P.Y(1.55), ['|s|'], 'k-num-accent', 'end'),
      plate(P.X(2.9), P.Y(2.82), ['‖', { b: 'x' }, ' − ', { b: 'u' }, '‖'], 'k-label', 'middle'),
      plate(P.X(3.9), P.Y(1.38), ['‖', { b: 'v' }, ' − ', { b: 'u' }, '‖'], 'k-label', 'start'),
      rows(nx, ny, dy, [
        [false, ['the line: score 0'], 'k-name'],
        [false, ['walk from ', { b: 'x' }, ' along ', { b: 'w' }]],
        [false, ['you land on ', { b: 'v' }, ', after |s|'], 'k-num-accent'],
        [false, ['s is the score, ‖', { b: 'w' }, '‖ = 1']],
        [false, ['any other spot ', { b: 'u' }, ' is']],
        [false, ['farther from ', { b: 'x' }]],
      ]),
    ];
  };

  const marginBand = L => {
    const ph = L.phone, sl = L.slug;
    const xs = [-0.5, 5.5], ys = [-0.5, 4];
    const P = ph ? sq(xs, ys, 30, 40, 46) : sq(xs, ys, 60, 40, 82);
    const pos = { A: [9, 4, 'start'], B: [12, 18, 'start'], C: [9, -7, 'start'], D: [9, 16, 'start'],
      E: [-12, -8, 'end'], F: [-9, -7, 'end'], G: [-12, -8, 'end'], H: [-9, -7, 'end'] };
    const E = [0, 0], G = [1, 2], B = [3, 0], near = [0.6, 1.2];
    const m = 0.28, along = [-1 / Math.sqrt(5), -2 / Math.sqrt(5)], back = [2 / Math.sqrt(5), -1 / Math.sqrt(5)];
    const c1 = [near[0] + m * along[0], near[1] + m * along[1]], c2 = [c1[0] + m * back[0], c1[1] + m * back[1]], c3 = [near[0] + m * back[0], near[1] + m * back[1]];
    const corner = `M${[c1, c2, c3].map(p => `${r2(P.X(p[0]))} ${r2(P.Y(p[1]))}`).join('L')}`;
    return [
      grid(P, [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4]),
      axisTitles(P),
      step(4, 'the street: the widest line, its two curbs, 1.342 on each side',
        strip(P, fSvm, -3, 3),
        cut(P, p => fSvm(p) - 3, 'l15a-edge'),
        cut(P, p => fSvm(p) + 3, 'l15a-edge'),
        cut(P, fSvm)),
      step(2, 'a string stretched from E to G',
        seg(P, E, G, 'l15a-string')),
      step(3, 'a ruler from B to the string, meeting it at a right angle at (0.6, 1.2), 2.683 long',
        seg(P, B, near, 'l15a-measure'),
        path(corner, { cls: 'l15a-corner' }),
        circle(P.X(near[0]), P.Y(near[1]), 4, { cls: 'l15a-junk' }),
        plate(P.X(0.72), P.Y(1.32), ['(0.6, 1.2)'], 'k-num', 'start'),
        plate(P.X(1.9), P.Y(0.22), ['2.683'], 'k-num', 'middle')),
      step(4, 'half of the ruler on each side of the line',
        plate(P.X(2.45), P.Y(0.62), ['1.342'], 'k-num-accent', 'start'),
        plate(P.X(0.95), P.Y(0.45), ['1.342'], 'k-num-accent', 'start')),
      step(1, 'B, E and G ringed: the three that touched the curbs',
        ['B', 'E', 'G'].map(n => ring(P.X(at(n)[1]), P.Y(at(n)[2])))),
      messages(P, pos),
      keyRow(ph ? 16 : 120, P.y1 + (ph ? 66 : 68)),
    ];
  };

  const scale = L => {
    const ph = L.phone, sl = L.slug;
    const xs = [-0.5, 5.5], ys = [-0.5, 3.5], s = ph ? 44 : 40;
    const panel = (ox, oy, sc) => {
      const P = sq(xs, ys, ox, oy, s);
      const G = [1, 2], foot = [G[0] + SVM.margin * uSvm[0], G[1] + SVM.margin * uSvm[1]];
      const A = at('A'), O = [P.X(0), P.Y(0)];
      const d = DATA.scale.find(r => r.alpha === sc);
      const pos = { A: [9, 4, 'start'], B: [9, 16, 'start'], C: [9, -7, 'start'], D: [9, 16, 'start'],
        E: [-8, 16, 'end'], F: [-9, -7, 'end'], G: [-10, -8, 'end'], H: [-9, -7, 'end'] };
      return g({},
        text(P.x0, P.y0 - 14, sc === 1 ? 'with the glued 1' : 'the same × 10', { anchor: 'start', cls: 'k-name' }),
        grid(P, [0, 1, 2, 3, 4, 5], [0, 1, 2, 3], v => String(v * sc)),
        cut(P, fSvm),
        arrow(sl, [O, [P.X(A[1]) - 6, P.Y(A[2]) + 2.5]], { cls: 'k-arrow l15a-rho spoke' }),
        seg(P, G, foot, 'l15a-measure'),
        MSG.map(([n, a, b, y]) => g({}, (y > 0 ? junk : keep)(P.X(a), P.Y(b)), text(P.X(a) + pos[n][0], P.Y(b) + pos[n][1], n, { anchor: pos[n][2], cls: 'k-num' }))),
        text(P.X(3.0), P.Y(1.5), 'ρ', { anchor: 'middle', cls: 'k-math' }),
        text(P.X(1.42), P.Y(1.38), 'γ', { anchor: 'middle', cls: 'k-math' }),
        rich(P.x0, P.y1 + 42, ['γ = ', d.gamma.toFixed(4)], 'k-num', 'start'),
        rich(P.x0, P.y1 + 62, ['ρ = ', d.rho.toFixed(4)], 'k-num', 'start'),
        rich(P.x0, P.y1 + 82, ['ρ / γ = ', d.ratio.toFixed(2)], 'k-num-accent', 'start'));
    };
    const w = 6 * s;
    const p1 = ph ? panel(36, 44, 1) : panel(40, 44, 1);
    const p2 = ph ? panel(36, 44 + 4 * s + 140, 10) : panel(40 + w + 52, 44, 10);
    const ny = ph ? 44 + 2 * (4 * s + 140) - 18 : 44 + 4 * s + 118;
    return [
      p1, p2,
      ph ? [
        text(16, ny, 'drawn in the plane; γ and ρ are', { anchor: 'start', cls: 'k-note' }),
        text(16, ny + 20, 'measured with the glued 1', { anchor: 'start', cls: 'k-note' }),
        rich(16, ny + 40, ['as (1, x', { sub: '1' }, ', x', { sub: '2' }, ')'], 'k-note', 'start'),
      ] : [
        text(40, ny, 'drawn in the plane; γ and ρ are', { anchor: 'start', cls: 'k-note' }),
        rich(40, ny + 20, ['measured with the glued 1, as (1, x', { sub: '1' }, ', x', { sub: '2' }, ')'], 'k-note', 'start'),
      ],
    ];
  };

  const safety = L => {
    const ph = L.phone, sl = L.slug;
    const xs = [-1.2, 6.2], ys = [-1.2, 4.2];
    const P = ph ? sq(xs, ys, 28, 36, 38) : sq(xs, ys, 20, 36, 46);
    const unitPx = P.X(1) - P.X(0);
    const G = [1, 2], Ge = SAFE.g_edit, foot = SAFE.svm_foot_edit;
    const tx = ph ? 16 : 384, ty = ph ? P.y1 + 66 : 46, dy = ph ? 21 : 24;
    const fadeOut = (...kids) => g({ cls: 'k-faint', anim: { k: 'fade', o0: 1, d: 3.0, len: 0.8 } }, ...kids);
    const chords = Object.values(SAFE.perceptron_chords).map(([a, b]) => seg(P, a, b, 'l15a-chord'));
    return [
      MSG.map(([, a, b]) => circle(P.X(a), P.Y(b), r2(unitPx), { cls: 'l15a-word' })),
      rect(P.x0, P.y0, P.w, P.h, { cls: 'k-frame', fill: 'none' }),
      [0, 1, 2, 3, 4, 5, 6].map(v => text(P.X(v), P.y1 + 18, String(v), { cls: 'k-tick' })),
      [-1, 0, 1, 2, 3, 4].map(v => text(P.x0 - 6, P.Y(v) + 4, k.fmt(v, 0), { anchor: 'end', cls: 'k-tick' })),
      axisTitles(P, 38),
      step(1, 'the Perceptron’s line cuts the one-word circles of E, F, G and H; margin 0.243',
        g({ anim: { k: 'in', d: 0.2, len: 0.8 } }, fadeOut(cut(P, fPer, 'k-curve-soft'), chords)),
        g({ anim: { k: 'in', d: 0.6, len: 0.8 } }, rows(tx, ty + 2 * dy, dy, [
          [(x, y) => lineMark(x, y, 'k-curve-soft'), ['the Perceptron’s line']],
          [(x, y) => line(x, y - 4, x + 26, y - 4, { cls: 'l15a-chord' }), ['cuts 4 circles'], 'k-num-accent'],
          [null, ['margin 0.243']],
        ]))),
      step(2, 'G with one more free moves one unit right and crosses the Perceptron’s line, signed score −0.728',
        g({ anim: { k: 'in', d: 1.5, len: 0.8 } },
          arrow(sl, [[P.X(G[0]) + 7, P.Y(G[1])], [P.X(Ge[0]) - 8, P.Y(Ge[1])]], { cls: 'k-arrow l15a-edit' }),
          circle(P.X(Ge[0]), P.Y(Ge[1]), 3.5, { cls: 'l15a-keep' }),
          plate(P.X(Ge[0]) - 8, P.Y(Ge[1]) + 20, ['G′'], 'k-num', 'end'),
          fadeOut(cross(P.X(Ge[0]), P.Y(Ge[1]), { 'aria-hidden': 'true' }))),
        g({ anim: { k: 'in', d: 1.9, len: 0.8 } }, rows(tx, ty + 5 * dy, dy, [
          [(x, y) => arrow(sl, [[x, y - 4], [x + 24, y - 4]], { cls: 'k-arrow l15a-edit' }), ['G′: one more “free”']],
          [(x, y) => cross(x + 12, y - 4, { 'aria-hidden': 'true' }), [k.fmt(SAFE.perceptron_after, 3), ': junk']],
        ]))),
      step(3, 'the widest line clears every circle, margin 1.342; edited G keeps signed score 0.447, above the floor 0.342',
        g({ anim: { k: 'in', d: 2.9, len: 0.8 } },
          cut(P, fSvm),
          seg(P, Ge, foot, 'l15a-measure')),
        g({ anim: { k: 'in', d: 3.3, len: 0.8 } }, rows(tx, ty + 7 * dy, dy, [
          [(x, y) => lineMark(x, y, 'k-curve'), ['the widest line']],
          [null, ['margin 1.342: clears all']],
          [(x, y) => line(x, y - 4, x + 26, y - 4, { cls: 'l15a-measure' }), ['G′ keeps ', SAFE.svm_after.toFixed(3)], 'k-num'],
          [null, ['floor γ − 1 = ', SAFE.floor.toFixed(3)]],
        ]))),
      MSG.map(([n, a, b, y]) => (y > 0 ? junk : keep)(P.X(a), P.Y(b))),
      MSG.map(([n, a, b]) => plate(P.X(a) + (n === 'G' || n === 'H' ? -10 : 10), P.Y(b) - 8, [n], 'k-num', n === 'G' || n === 'H' ? 'end' : 'start')),
      keyRow(tx, ty),
      rows(tx, ty + dy, dy, [[(x, y) => circle(x + 13, y - 4, 8, { cls: 'l15a-word' }), ['radius 1: one word']]]),
    ];
  };

  const css = [
    '.k-fig .l15a-sub { font-size: var(--text-fig); }',
    '.k-fig .l15a-bold { font-weight: var(--weight-bold); font-style: normal; }',
    '.k-fig .l15a-junk { fill: var(--ink); }',
    '.k-fig .l15a-keep { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l15a-ring { fill: none; stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l15a-room { fill: var(--accent-soft); fill-opacity: 0.6; stroke: var(--accent); stroke-width: var(--line-strong); stroke-dasharray: 3 2; }',
    '.k-fig .l15a-side { fill: var(--paper-2); }',
    '.k-fig .l15a-side-key { fill: var(--paper-2); stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l15a-band { fill: var(--paper-2); }',
    '.k-fig .l15a-band-key { fill: var(--paper-2); stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l15a-edge { stroke: var(--ink-soft); stroke-width: var(--line-hair); stroke-dasharray: 6 4; fill: none; }',
    '.k-fig .l15a-string { stroke: var(--accent); stroke-width: var(--line-mark); stroke-linecap: round; fill: none; }',
    '.k-fig .l15a-faint { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 2 4; stroke-linecap: round; fill: none; }',
    '.k-fig .l15a-measure { stroke: var(--ink); stroke-width: var(--line-mark); stroke-linecap: butt; }',
    '.k-fig .l15a-corner { fill: none; stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l15a-thin { stroke: var(--ink-soft); stroke-width: var(--line-hair); fill: none; }',
    '.k-fig .l15a-gap { stroke: var(--accent); stroke-width: var(--line-mark); }',
    '.k-fig .l15a-vu { stroke: var(--ink); stroke-width: var(--line-mark); }',
    '.k-fig .l15a-w { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l15a-rho { stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l15a-word { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-hair); stroke-dasharray: 3 3; }',
    '.k-fig .l15a-chord { stroke: var(--accent); stroke-width: var(--line-mark); stroke-linecap: round; }',
    '.k-fig .l15a-edit { stroke: var(--ink); stroke-width: var(--line-strong); }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 15a · hard-SVM and the margin', css, body: (kk, L) => body(L),
  });

  return [
    fig('graze', [330, 500], 'A line that grazes',
      'The eight messages on a grid, the count of “free” across and the count of “meeting” up, junk filled and keep hollow, labelled A to H. The Perceptron’s line 4x1 − x2 − 3 = 0 separates them, with the junk side tinted, but passes 0.243 from the lunch invitation G, shown as a small circle around G that just touches the line. Arrows of length 1 add one “free” to E, G and H; each lands on the junk side at E′ (1, 0), G′ (2, 2) and H′ (2, 3), marked with a cross.',
      'One more “free” is a step of 1 to the right. G had 0.243 of room, so G′ lands on the junk side, and so do E′ and H′.',
      graze),
    fig('distance', [300, 340], 'The shortest way to the line',
      'A point x above a line, the line’s unit normal w drawn from a point of the line, the foot point v = x − s w where the walk from x along w meets the line, and the segment from x to v, of length |s|. A second point u on the line makes a right angle at v, so the dashed segment from x to u is the hypotenuse: its square is the square of |s| plus the square of the length from v to u, never less than s squared.',
      'Here w has length 1. Walk from x straight along it and you reach the line after |s|. Any other point u of the line is further: x, v and u make a right angle at v.',
      distance),
    { ...fig('margin-band', [540, 380], 'No street can be wider',
      'The eight messages on a grid. Step by step: B, E and G are ringed; a string runs straight from E to G; a ruler goes from B to the string, meets it at a right angle at (0.6, 1.2) and measures 2.683; last, the widest line 2x1 − x2 − 3 = 0 is drawn with its two curbs, which pass through B and through E and G, 1.342 on each side.',
      'Every street between the two banks has to fit between B and the string. The last step draws one that fills the gap.',
      marginBand, 4), notes: [
      'B, E and G: the three that touched the curbs of your widest street.',
      'Stretch a string from E to G. All of it lies on the keep bank.',
      'The shortest way from B to the string meets it at a right angle: 2.683.',
      'A street with 1.342 on each side of its line fills that gap exactly.',
    ] },
    fig('scale', [350, 724], 'Scaling changes nothing real',
      'Two copies of the same picture: the eight messages, the widest line, the radius ρ drawn from the origin to A and the margin γ drawn from G to the line. On the left the tick marks read 0 to 5; on the right every glued message is multiplied by 10 and they read 0 to 50. Measured with the glued 1, γ goes from 0.8018 to 8.0178 and ρ from 5.4772 to 54.7723, and ρ over γ is 6.83 in both.',
      'Multiply every glued message by 10 and the picture only changes its ruler: γ and ρ both grow ten times, and ρ / γ stays 6.83, so (ρ / γ)² stays 46.67.',
      scale),
    fig('safety', [340, 540], 'A margin is a safety distance',
      'The eight messages, each with a dashed circle of radius 1, the length of a one-word edit. First the Perceptron’s line, whose margin is 0.243: it cuts the circles of E, F, G and H, and those cut stretches are highlighted. Then G’s one-word edit, an arrow from (1, 2) to (2, 2), crosses that line: signed score −0.728, junk. Last, the widest line, with margin 1.342, clears every circle; the same edit leaves G at signed score 0.447, above the floor γ − 1 = 0.342.',
      'Every circle has radius 1, one word. The Perceptron’s line cuts four of them, so a one-word edit can carry G across. The widest line clears them all, and the edited G keeps 0.447.',
      safety, 3),
  ];
};
