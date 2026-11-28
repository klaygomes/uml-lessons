import { readFileSync } from 'node:fs';

const DATA = JSON.parse(readFileSync(new URL('../data/figures.json', import.meta.url), 'utf8'));

export default k => {
  const { g, line, path, rect, circle, text, arrow, step } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const span = p => (typeof p === 'string' ? esc(p)
    : p.sub ? `<tspan class="l16-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
      : p.sup ? `<tspan class="l16-sub" baseline-shift="super">${esc(p.sup)}</tspan>`
        : `<tspan class="l16-bold">${esc(p.b)}</tspan>`);
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(span).join('')}</text>`;
  const plen = parts => parts.reduce((n, p) => n + (typeof p === 'string' ? p : p.sub || p.sup || p.b).length, 0);
  const plate = (x, y, parts, cls = 'k-label', anchor = 'start') => {
    const w = plen(parts) * 7.44 + 8;
    const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w + 4 : x - 4;
    return g({}, rect(left, y - 12, w, 17, { cls: 'k-mask' }), rich(x, y, parts, cls, anchor));
  };
  const pos = (x, y, r = 4.5) => circle(x, y, r, { cls: 'l16-pos' });
  const neg = (x, y, r = 4.5) => circle(x, y, r, { cls: 'l16-neg' });
  const fade = d => ({ anim: { k: 'in', d, len: 0.8 } });
  const node = (x, y, w, h, name, subs, cls = 'k-box') => g({},
    rect(x, y, w, h, { cls: 'k-mask-box', rx: 6 }), rect(x, y, w, h, { cls, rx: 6 }),
    text(x + w / 2, y + 22, name, { cls: cls === 'k-box-accent' ? 'k-name-accent' : 'k-name' }),
    subs.map((s, i) => rich(x + w / 2, y + 42 + i * 21, s, 'l16-code', 'middle')));
  const tick = (x, y) => path(`M${x - 7} ${y}L${x - 2} ${y + 5}L${x + 8} ${y - 6}`, { cls: 'l16-tick' });
  const cross = (x, y) => path(`M${x - 6} ${y - 6}L${x + 6} ${y + 6}M${x + 6} ${y - 6}L${x - 6} ${y + 6}`, { cls: 'k-mark-bad' });
  const V = (s, ...rest) => [{ b: s }, ...rest];

  const LF = DATA.lift;
  const lift = L => {
    const ph = L.phone, sl = L.slug;
    const x0 = ph ? 44 : 64, w = ph ? 260 : 496;
    const X = v => x0 + (v + 10.5) / 21 * w;
    const base = ph ? 290 : 290, lo = 12, gap = 14, up = 1.2;
    const Y = v => (v <= 10 ? base - v * lo : base - 10 * lo - gap - (v - 10) * up);
    const top = Y(100), lineY = base + 56;
    const branch = (a, b) => {
      const pts = Array.from({ length: 61 }, (_, i) => a + (b - a) * i / 60);
      return path(pts.map((t, i) => `${i ? 'L' : 'M'}${r2(X(t))} ${r2(Y(t * t))}`).join(''), { cls: 'k-curve-soft' });
    };
    const r10 = Math.sqrt(10);
    const mark = p => (p.y > 0 ? pos : neg);
    const shown = [-3, -2, 2, 3];
    const yt = [[0, '0'], [4, '4'], [9, '9'], [25, '25'], [100, '100']];
    const brk = base - 10 * lo - gap / 2;
    const ky = lineY + 60;
    return [
      rich(x0 - 40, top - 22, ph ? ['height x', { sup: '2' }] : ['height: the second coordinate x', { sup: '2' }], 'k-tick', 'start'),
      line(x0, base, x0, base - 10 * lo - 3, { cls: 'k-axis' }),
      line(x0, base - 10 * lo - gap + 3, x0, top, { cls: 'k-axis' }),
      line(x0 - 6, brk + 1, x0 + 6, brk - 5, { cls: 'k-axis' }),
      line(x0 - 6, brk + 7, x0 + 6, brk + 1, { cls: 'k-axis' }),
      line(x0, base, x0 + w, base, { cls: 'k-axis' }),
      yt.map(([v, s]) => text(x0 - 10, Y(v) + 4, s, { anchor: 'end', cls: 'k-tick' })),
      branch(-r10, r10), branch(-10.3, -r10 - 0.05), branch(r10 + 0.05, 10.3),
      line(x0, lineY, x0 + w, lineY, { cls: 'k-axis' }),
      [-10, -5, 0, 5, 10].map(v => g({}, line(X(v), lineY, X(v), lineY + 5, { cls: 'k-axis' }),
        text(X(v), lineY + 20, k.fmt(v, 0), { cls: 'k-tick' }))),
      text(x0 + w, lineY + 38, ph ? 'x on the line' : 'x, a point on the line', { anchor: 'end', cls: 'k-tick' }),
      step(1, 'the 21 points on the line: positives on both sides of the five negatives',
        g(fade(0.2), LF.points.map(p => mark(p)(X(p.x), lineY)))),
      step(2, 'each point rises to its height x squared on the parabola',
        g({}, LF.points.map(p => g({ anim: { k: 'move', dy: lineY - Y(p.h), d: 1.2, len: 1.4 } }, mark(p)(X(p.x), Y(p.h))))),
        g(fade(2.4), shown.map(x => arrow(sl, [[X(x), lineY - 8], [X(x), Y(x * x) + 8]], { cls: 'k-arrow l16-up' })))),
      step(3, 'the horizontal line at height 5 splits them: 0 mistakes',
        g(fade(3.4),
          line(x0, Y(LF.b), x0 + w, Y(LF.b), { cls: 'l16-sep' }),
          plate(x0 + w - 4, Y(LF.b) - 10, ph ? ['x² = 5: 0 mistakes'] : ['height 5: 0 mistakes'], 'k-num', 'end'))),
      ph
        ? g({}, pos(x0 - 30, ky - 4), text(x0 - 18, ky, '+1, |x| > 2', { anchor: 'start', cls: 'k-label' }),
          neg(x0 + 110, ky - 4), text(x0 + 122, ky, '−1, |x| ≤ 2', { anchor: 'start', cls: 'k-label' }))
        : g({}, pos(x0 + 6, ky - 4), text(x0 + 18, ky, '+1, |x| > 2', { anchor: 'start', cls: 'k-label' }),
          neg(x0 + 146, ky - 4), text(x0 + 158, ky, '−1, |x| ≤ 2', { anchor: 'start', cls: 'k-label' }),
          line(x0 + 282, ky - 4, x0 + 308, ky - 4, { cls: 'k-curve-soft k-legend-line' }),
          text(x0 + 318, ky, 'the parabola (x, x²)', { anchor: 'start', cls: 'k-label' })),
    ];
  };

  const RP = DATA.representer;
  const representer = L => {
    const ph = L.phone, sl = L.slug;
    const s = ph ? 46 : 58, kb = -0.5, kc = 0.5;
    const ox = ph ? 68 : 78, oy = ph ? 120 : 200;
    const P = ([a, b, c]) => [ox + s * (a + kb * b), oy - s * (c + kc * b)];
    const C = RP.c;
    const plane = [[-0.3, -1.5, 0], [4.0, -1.5, 0], [4.0, 1.4, 0], [-0.3, 1.4, 0]].map(P);
    const short = ([x1, y1], [x2, y2], d = 5) => { const n = Math.hypot(x2 - x1, y2 - y1); return [x2 - (x2 - x1) * d / n, y2 - (y2 - y1) * d / n]; };
    const O = P([0, 0, 0]), T1 = P(C.psi1), T2 = P(C.psi2), TW = P(C.w), TS = P(C.w_star);
    const dirIn = [O[0] - TW[0], O[1] - TW[1]], nIn = Math.hypot(...dirIn), q = 12;
    const ia = [dirIn[0] / nIn * q, dirIn[1] / nIn * q];
    const corner = path(`M${r2(TW[0] + ia[0])} ${r2(TW[1] + ia[1])}L${r2(TW[0] + ia[0])} ${r2(TW[1] + ia[1] - q)}L${r2(TW[0])} ${r2(TW[1] - q)}`, { cls: 'l16-right' });
    const tx = ph ? 16 : 388, ty = ph ? 204 : 72, dy = 22;
    return [
      step(1, 'the plane M spanned by the two embedded training messages',
        g(fade(0.2),
          path(plane.map(([x, y], i) => `${i ? 'L' : 'M'}${r2(x)} ${r2(y)}`).join('') + 'Z', { cls: 'l16-plane' }),
          text(plane[0][0] + 4, plane[0][1] + 18, 'M, the span', { anchor: 'start', cls: 'k-label' }),
          arrow(sl, [O, short(O, T1)], { cls: 'k-arrow spoke l16-vec' }),
          arrow(sl, [O, short(O, T2)], { cls: 'k-arrow spoke l16-vec' }),
          rich(T1[0] - 4, T1[1] - 12, ['ψ(x', { sub: '1' }, ')'], 'k-num', 'middle'),
          rich(T2[0] - 6, T2[1] - 4, ['ψ(x', { sub: '2' }, ')'], 'k-num', 'end'))),
      step(2, 'an optimal w star that leaves the plane',
        g(fade(1.4),
          arrow(sl, [O, short(O, TS)], { cls: 'k-arrow spoke l16-star' }),
          plate(TS[0] - 10, TS[1] + 2, V('w', '⋆'), 'k-num', 'end'))),
      step(3, 'strip off u, the part perpendicular to the plane: w lies in the plane',
        g(fade(2.6),
          line(TW[0], TW[1], TS[0], TS[1] + 4, { cls: 'l16-u' }),
          plate(TW[0] + 10, (TW[1] + TS[1]) / 2 + 4, V('u'), 'k-num', 'start'),
          corner,
          arrow(sl, [O, short(O, TW)], { tone: 'accent', cls: 'k-arrow spoke l16-w' }),
          plate(TW[0] - 10, TW[1] + 20, V('w'), 'k-num-accent', 'end'))),
      step(4, 'same scores on the training vectors, and the squared length drops by the squared length of u',
        g(fade(3.8),
          rich(tx, ty, ph ? ['scores on ψ(x', { sub: '1' }, '), ψ(x', { sub: '2' }, '):'] : ['scores on ψ(x', { sub: '1' }, '), ψ(x', { sub: '2' }, ')'], 'k-label'),
          rich(tx, ty + dy, [...V('w', '⋆'), `: ${RP.scores_star.join(', ')}`], 'k-num'),
          rich(tx, ty + 2 * dy, [...V('w'), `: ${RP.scores.join(', ')}`, '   unchanged'], 'k-num-accent'),
          rich(tx, ty + 3.6 * dy, ['squared lengths'], 'k-label'),
          rich(tx, ty + 4.6 * dy, ['‖', ...V('w', '⋆'), '‖', { sup: '2' }, ' = ‖', ...V('w'), '‖', { sup: '2' }, ' + ‖', ...V('u'), '‖', { sup: '2' }], 'k-num'),
          rich(tx, ty + 5.6 * dy, [`${RP.norms[0]} = ${RP.norms[1]} + ${RP.norms[2]}`], 'k-num-accent'))),
    ];
  };

  const KT = DATA.kernel_trick;
  const kernelTrick = L => {
    const ph = L.phone, sl = L.slug;
    const A = (pts, o = {}) => arrow(sl, pts, { cls: 'k-arrow', ...o });
    const top = ['new message', [['ψ(x) = (1, 1, 1)']]];
    const left = ['feature-space route', [
      [...V('w'), ' = 2ψ', { sub: '1' }, ' − ψ', { sub: '2' }, ' = (2, −1, 3)'],
      ['⟨', ...V('w'), ', ψ(x)⟩ = 2 − 1 + 3']]];
    const right = ['kernel route', [
      [...V('α'), ' = (2, −1)'],
      ['K(x', { sub: '1' }, ', x) = 3,  K(x', { sub: '2' }, ', x) = 2'],
      ['2 · 3 − 1 · 2']]];
    const bottom = ['score 4', [['same number']]];
    const notes = [
      [['mail with triples: ', ...V('w'), ` has ${KT.dim.replace('e+13', ' × 10')}`, { sup: '13' }, ` coordinates, ${KT.tb} TB`], 'k-num-accent'],
      [['the kernel route never touches a coordinate of ψ'], 'k-label'],
    ];
    if (!ph) {
      const lx = 24, rx = 324, bw = 252, ry = 112;
      return [
        step(1, 'a new embedded message', g(fade(0.2), node(204, 8, 192, 64, ...top))),
        step(2, 'the feature-space route: build w and take its inner product with psi of x',
          g(fade(1.2), A([[204, 40], [150, 40], [150, ry - 2]]), node(lx, ry, bw, 88, ...left))),
        step(3, 'the kernel route: weight the kernel values by alpha',
          g(fade(2.4), A([[396, 40], [450, 40], [450, ry - 2]]), node(rx, ry, bw, 108, ...right))),
        step(4, 'both routes give the same score, 4',
          g(fade(3.6),
            A([[150, ry + 88], [150, 276], [222, 276]]),
            A([[450, ry + 108], [450, 276], [378, 276]]),
            node(224, 244, 152, 64, ...bottom)),
          g(fade(4.4), notes.map(([p, cls], i) => rich(300, 344 + i * 22, p, cls, 'middle')))),
      ];
    }
    const bx = 32, bw = 256;
    return [
      step(1, 'a new embedded message', g(fade(0.2), node(64, 8, 192, 64, ...top))),
      step(2, 'the feature-space route: build w and take its inner product with psi of x',
        g(fade(1.2), A([[160, 72], [160, 102]]), node(bx, 104, bw, 88, ...left))),
      step(3, 'the kernel route: weight the kernel values by alpha',
        g(fade(2.4), A([[256, 40], [304, 40], [304, 270], [bx + bw + 2, 270]]), node(bx, 216, bw, 108, ...right))),
      step(4, 'both routes give the same score, 4',
        g(fade(3.6),
          A([[bx, 148], [16, 148], [16, 388], [94, 388]]),
          A([[160, 324], [160, 358]]),
          node(96, 360, 128, 64, ...bottom)),
        g(fade(4.4),
          rich(16, 456, ['mail with triples: ', ...V('w'), ' has'], 'k-num-accent'),
          rich(16, 476, [`${KT.dim.replace('e+13', ' × 10')}`, { sup: '13' }, ` coordinates, ${KT.tb} TB`], 'k-num-accent'),
          rich(16, 502, ['the kernel route never touches'], 'k-label'),
          rich(16, 522, ['a coordinate of ψ'], 'k-label'))),
    ];
  };

  const PR = DATA.prior;
  const prior = L => {
    const ph = L.phone;
    const lines = PR.lines.map(l => l.join(' '));
    const order = [1, 0, 2];
    const bx = 16, bw = 200, bh = 48, by = [44, 140, 236];
    const cx = ph ? 268 : 280;
    const left = [
      text(bx, 24, 'subject lines', { anchor: 'start', cls: 'k-tick' }),
      text(cx, 24, ph ? 'winner·claim' : 'winner·claim', { cls: 'k-tick' }),
      line(bx + bw / 2, by[0] + bh, bx + bw / 2, by[1], { cls: 'l16-edge' }),
      line(bx + bw / 2, by[1] + bh, bx + bw / 2, by[2], { cls: 'l16-edge' }),
      plate(bx + bw / 2 + 12, by[0] + bh + 28, ['Gaussian, σ = 1: K ≈ ', String(PR.k_ab)], 'k-num', 'start'),
      plate(bx + bw / 2 + 12, by[1] + bh + 28, ['Gaussian, σ = 1: K ≈ ', String(PR.k_ac)], 'k-num', 'start'),
      order.map((j, r) => g({},
        node(bx, by[r], bw, bh, lines[j], [[PR.labels[j] > 0 ? 'junk' : 'keep']]),
        text(cx, by[r] + 29, String(PR.pair[j]), { cls: PR.pair[j] ? 'k-num' : 'k-num-accent' }))),
    ];
    const rx = ph ? 16 : 352, ry = ph ? 336 : 0;
    const rowH = 24, r0 = ry + 52, vx = rx + 20, valx = rx + 176;
    const sig = PR.rows.findIndex(([v]) => v === PR.string);
    const right = [
      rich(rx, ry + 24, ['ψ(free): one row per string v'], 'k-tick'),
      text(vx, r0 - 4, 'v', { anchor: 'start', cls: 'k-tick' }),
      text(valx, r0 - 4, 'entry', { anchor: 'middle', cls: 'k-tick' }),
      rect(rx + 8, r0 + 6 + sig * rowH, 224, rowH, { cls: 'k-row-tint' }),
      PR.rows.map(([v, b], i) => g({},
        line(rx + 8, r0 + 6 + i * rowH, rx + 232, r0 + 6 + i * rowH, { cls: 'k-grid' }),
        text(vx, r0 + 23 + i * rowH, v, { anchor: 'start', cls: i === sig ? 'k-num-accent' : 'k-num' }),
        text(valx, r0 + 23 + i * rowH, String(b), { cls: i === sig ? 'k-num-accent' : 'k-num' }))),
      line(rx + 8, r0 + 6 + PR.rows.length * rowH, rx + 232, r0 + 6 + PR.rows.length * rowH, { cls: 'k-grid' }),
      text(rx, r0 + 30 + PR.rows.length * rowH, 'weight 2 on row free,', { anchor: 'start', cls: 'k-label' }),
      text(rx, r0 + 50 + PR.rows.length * rowH, 'bias term −1: score 2 − 1 = 1', { anchor: 'start', cls: 'k-label' }),
    ];
    return [left, right];
  };

  const GR = DATA.gram;
  const gram = L => {
    const ph = L.phone, sl = L.slug;
    const cw = 44, ch = 36;
    const sgn = v => (v > 0 ? `+${v}` : k.fmt(v, 0));
    const matrix = (x, y, M, label, fmtv = String) => g({},
      text(x + cw, y - 12, label, { cls: 'k-tick' }),
      M.map((row, i) => row.map((v, j) => g({},
        rect(x + j * cw, y + i * ch, cw, ch, { cls: 'l16-cell' }),
        text(x + j * cw + cw / 2, y + i * ch + 23, fmtv(v), { cls: 'l16-val' })))));
    const panel = (px, py, key, title) => {
      const d = GR[key], ok = d.q >= 0;
      const gx = px + 28, tx = px + 180;
      return g({},
        text(px, py, title, { anchor: 'start', cls: 'k-name' }),
        text(gx - 10, py + 63, '1', { anchor: 'end', cls: 'k-tick' }),
        text(gx - 10, py + 99, '2', { anchor: 'end', cls: 'k-tick' }),
        matrix(gx, py + 36, d.G, 'G'),
        arrow(sl, [[gx + 2 * cw + 8, py + 80], [tx - 8, py + 80]], { cls: 'k-arrow' }),
        plate((gx + 2 * cw + tx) / 2, py + 60, ['× α', { sub: 'i' }, 'α', { sub: 'j' }], 'k-tick', 'middle'),
        matrix(tx, py + 36, d.terms, 'terms', sgn),
        rich(tx, py + 136, [`sum = ${k.fmt(d.q, 0)}`], ok ? 'k-num' : 'k-num-accent', 'start'),
        ok ? tick(tx + 8, py + 158) : cross(tx + 8, py + 158),
        text(tx + 24, py + 162, ok ? 'passes' : 'fails', { anchor: 'start', cls: ok ? 'k-label' : 'k-num-accent' }));
    };
    const head = rich(ph ? 16 : 24, 20, ['points 1 and 2,  ', ...V('α'), ' = (1, −1)'], 'k-tick');
    if (!ph) return [
      head,
      panel(24, 52, 'product', 'product: K = x · x′'),
      panel(316, 52, 'max', 'max: K = max{x, x′}'),
      text(300, 260, 'one α with a negative sum rules a kernel out;', { cls: 'k-note' }),
      text(300, 284, 'passing needs every α', { cls: 'k-note' }),
    ];
    return [
      head,
      panel(16, 52, 'product', 'product: K = x · x′'),
      panel(16, 236, 'max', 'max: K = max{x, x′}'),
      text(16, 432, 'one α with a negative sum', { anchor: 'start', cls: 'k-note' }),
      text(16, 456, 'rules a kernel out;', { anchor: 'start', cls: 'k-note' }),
      text(16, 480, 'passing needs every α', { anchor: 'start', cls: 'k-note' }),
    ];
  };

  const kernelSgd = L => {
    const ph = L.phone, sl = L.slug;
    const A = (pts, o = {}) => arrow(sl, pts, { cls: 'k-arrow', ...o });
    const N = {
      a: ['coefficients', [[...V('α'), ' ← ', ...V('β'), ' / (λt)']]],
      avg: ['running average', [[...V('ᾱ'), ' ← ', ...V('ᾱ'), ' + ', ...V('α'), ' / T']]],
      pick: ['pick a message', [['i at random from [m]']]],
      test: ['test on row i of G', [['y', { sub: 'i' }, ' Σ', { sub: 'j' }, ' α', { sub: 'j' }, ' K(x', { sub: 'j' }, ', x', { sub: 'i' }, ') < 1?']]],
      upd: ['update one coefficient', [['β', { sub: 'i' }, ' ← β', { sub: 'i' }, ' + y', { sub: 'i' }]]],
      out: ['output', [[...V('ᾱ'), ', the average of ', ...V('α')]]],
    };
    const ghost = (x, y, w, h, lines) => g({ cls: 'k-muted' },
      rect(x, y, w, h, { cls: 'l16-ghost', rx: 6 }),
      lines.map((p, i) => rich(x + 14, y + 22 + i * 20, p, 'k-label', 'start')));
    const ghostLines = ph
      ? [['feature space, never built:'], [...V('θ'), ' ← ', ...V('θ'), ' + y', { sub: 'i' }, 'ψ(x', { sub: 'i' }, ')'], [...V('θ'), ' = Σ', { sub: 'j' }, ' β', { sub: 'j' }, ' ψ(x', { sub: 'j' }, ') at every step']]
      : [['feature-space loop, never built:  ', ...V('θ'), ' ← ', ...V('θ'), ' + y', { sub: 'i' }, 'ψ(x', { sub: 'i' }, ')'], [...V('θ'), ' = Σ', { sub: 'j' }, ' β', { sub: 'j' }, ' ψ(x', { sub: 'j' }, ') at every step']];
    if (!ph) {
      const bw = 180, bh = 60, r1 = 92, r2y = 208, uw = 150;
      const X1 = 12, X2 = 210, X3 = 408;
      return [
        step(1, 'step t: the coefficients are beta over lambda t',
          g(fade(0.2), node(X1, r1, bw, bh, ...N.a))),
        step(2, 'add alpha over T to the running average',
          g(fade(1), A([[X1 + bw, r1 + 30], [X2 - 2, r1 + 30]]), node(X2, r1, bw, bh, ...N.avg))),
        step(3, 'pick one training message at random',
          g(fade(1.8), A([[X2 + bw, r1 + 30], [X3 - 2, r1 + 30]]), node(X3, r1, bw, bh, ...N.pick))),
        step(4, 'test it using row i of the Gram matrix',
          g(fade(2.6), A([[X3 + 90, r1 + bh], [X3 + 90, r2y - 2]]), node(X3, r2y, bw, bh, ...N.test))),
        step(5, 'if below 1, add y_i to coefficient i of beta',
          g(fade(3.4), A([[X3, r2y + 30], [X2 + uw + 2, r2y + 30]]), plate(X2 + uw + 24, r2y + 18, ['yes'], 'k-label', 'middle'),
            node(X2, r2y, uw, bh, ...N.upd, 'k-box-accent'))),
        step(6, 'either way, go to the next step t + 1; after T steps, output alpha bar',
          g(fade(4.2),
            A([[X2, r2y + 30], [104, r2y + 30], [104, r1 + bh + 2]]),
            plate(116, r2y - 10, ['t ← t + 1'], 'k-label', 'start'),
            A([[X3 + 90, r2y + bh], [X3 + 90, 292], [56, 292], [56, r1 + bh + 2]]),
            plate(X3 + 102, 284, ['no'], 'k-label', 'start')),
          g(fade(5), A([[X2 + 90, r1], [X2 + 90, 70]]), plate(X2 + 102, 84, ['after T steps'], 'k-label', 'start'),
            node(X2, 8, bw, 60, ...N.out))),
        step(7, 'the feature-space loop it stands for: theta is the beta-weighted sum of the embedded messages at every step',
          g(fade(5.8), ghost(12, 312, 576, 64, ghostLines))),
      ];
    }
    const bx = 64, bw = 224, bh = 56, ys = [84, 160, 236, 312, 388], mid = bx + 112;
    return [
      step(1, 'step t: the coefficients are beta over lambda t',
        g(fade(0.2), node(bx, ys[0], bw, bh, ...N.a))),
      step(2, 'add alpha over T to the running average',
        g(fade(1), A([[mid, ys[0] + bh], [mid, ys[1] - 2]]), node(bx, ys[1], bw, bh, ...N.avg))),
      step(3, 'pick one training message at random',
        g(fade(1.8), A([[mid, ys[1] + bh], [mid, ys[2] - 2]]), node(bx, ys[2], bw, bh, ...N.pick))),
      step(4, 'test it using row i of the Gram matrix',
        g(fade(2.6), A([[mid, ys[2] + bh], [mid, ys[3] - 2]]), node(bx, ys[3], bw, bh, ...N.test))),
      step(5, 'if below 1, add y_i to coefficient i of beta',
        g(fade(3.4), A([[mid, ys[3] + bh], [mid, ys[4] - 2]]), plate(mid + 12, ys[4] - 6, ['yes'], 'k-label', 'start'),
          node(bx, ys[4], bw, bh, ...N.upd, 'k-box-accent'))),
      step(6, 'either way, go to the next step t + 1; after T steps, output alpha bar',
        g(fade(4.2),
          A([[bx, ys[4] + 28], [28, ys[4] + 28], [28, ys[0] + 20], [bx - 2, ys[0] + 20]]),
          path(`M${bx} ${ys[3] + 28}L28 ${ys[3] + 28}`, { cls: 'k-arrow' }),
          circle(28, ys[3] + 28, 3, { cls: 'l16-joint' }),
          plate(46, ys[3] + 16, ['no'], 'k-label', 'middle')),
        g(fade(5), A([[bx + bw, ys[1] + 28], [304, ys[1] + 28], [304, 40], [bx + bw - 22, 40]]),
          node(bx + 24, 8, bw - 48, 64, 'after T steps', N.out[1]))),
      step(7, 'the feature-space loop it stands for: theta is the beta-weighted sum of the embedded messages at every step',
        g(fade(5.8), ghost(16, 464, 288, 76, ghostLines))),
    ];
  };

  const css = [
    '.k-fig .l16-sub { font-size: var(--text-fig); }',
    '.k-fig .l16-bold { font-weight: var(--weight-bold); font-style: normal; }',
    '.k-fig .l16-pos { fill: var(--ink); }',
    '.k-fig .l16-neg { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l16-up { stroke-dasharray: 4 4; }',
    '.k-fig .l16-sep { stroke: var(--ink); stroke-width: var(--line-mark); }',
    '.k-fig .l16-plane { fill: var(--paper-2); stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l16-vec { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l16-star { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 6 4; }',
    '.k-fig .l16-w { stroke-width: var(--line-strong); }',
    '.k-fig .l16-u { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 2 3; }',
    '.k-fig .l16-right { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l16-code { font-family: var(--font-mono); font-size: var(--text-fig-tick); fill: var(--ink); }',
    '.k-fig .l16-edge { stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l16-cell { fill: var(--paper); stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l16-val { font-family: var(--font-mono); font-size: var(--text-fig-name); fill: var(--ink); text-anchor: middle; }',
    '.k-fig .l16-tick { stroke: var(--ink); stroke-width: var(--line-strong); fill: none; stroke-linecap: round; stroke-linejoin: round; }',
    '.k-fig .l16-ghost { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 6 4; }',
    '.k-fig .l16-joint { fill: var(--ink-soft); }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 16 · kernel methods', css, body: (kk, L) => body(L),
  });

  return [
    fig('lift', [420, 420], 'Lifting the line onto a parabola',
      'Bottom, the 21 points from −10 to 10 on a line: the sixteen with |x| > 2 are filled, the five in the middle are hollow, so the filled points sit on both sides. Each point then rises to the height x squared, landing on the parabola (x, x²); dashed arrows show the rise for x = −3, −2, 2 and 3. The height axis is broken above 10, so the middle points, at heights 0, 1 and 4, stay readable. A horizontal line at height 5 separates them: every filled point is at height 9 or more, every hollow one at 4 or less, so the rule makes 0 mistakes.',
      'Send each point x to ψ(x) = (x, x²). On the line no threshold splits the points; on the parabola the line at height 5, w = (0, 1) and b = 5, splits them with 0 mistakes. The height axis is broken above 10.',
      lift, 3),
    fig('representer', [290, 360], 'The part no training message sees',
      'A plane M, the span of the two embedded training messages ψ(x1) and ψ(x2), drawn in perspective with both vectors in it. An optimal weight vector w star rises out of the plane. Directly below its tip, in the plane, is w; the dotted segment from w up to w star is u, at a right angle to the plane. Beside the drawing: the scores on ψ(x1) and ψ(x2) are 8 and 2 for w star and still 8 and 2 for w, and the squared lengths satisfy 20 = 14 + 6.',
      'Removing u, the part perpendicular to the span, changes no training score and shortens the vector: Pythagoras, 20 = 14 + 6. The shorter w lies in the span.',
      representer, 4),
    fig('kernel-trick', [392, 540], 'Two routes to one score',
      'A new embedded message ψ(x) = (1, 1, 1) is scored two ways. The feature-space route builds w = 2ψ1 − ψ2 = (2, −1, 3) and takes ⟨w, ψ(x)⟩ = 2 − 1 + 3. The kernel route keeps α = (2, −1), computes K(x1, x) = 3 and K(x2, x) = 2, and takes 2 · 3 − 1 · 2. Both arrive at the score 4. Below: for the mail with triples, w has 2.1 × 10^13 coordinates, 167 TB, while the kernel route never touches a coordinate of ψ.',
      'Both routes give 4. The kernel route needs only the coefficients and kernel values, never the coordinates of w, which for the mail with triples would fill 167 TB.',
      kernelTrick, 4),
    fig('prior', [300, 660], 'What each kernel calls similar',
      'Left, three subject lines stacked: winner claim report (junk), winner claim lunch (junk) and winner verify lunch (keep). The middle one is joined to each of the others by an edge, and both edges carry the same Gaussian kernel value, about 0.37 with σ = 1, because each pair differs in one word. A column beside them gives the winner·claim pair coordinate: 1, 1 and 0, which splits junk from keep. Right, the substring embedding of the string free as a column of 0s and 1s, one row per string v: e 1, f 1, r 1, fe 0, ee 1, fre 1, pri 0, free 1. The free row is highlighted: weight 2 on it with bias term −1 gives the score 2 − 1 = 1.',
      'The Gaussian kernel finds the middle line equally close to a junk line and a keep line; the pair coordinate tells them apart. Right: a few rows of the substring embedding, where a signature is one row.',
      prior),
    fig('gram', [300, 500], 'One α is enough to rule out a kernel',
      'Two Gram matrices on the points 1 and 2, each multiplied entry by entry by α_i α_j with α = (1, −1). The product kernel has G = [[1, 2], [2, 4]]; its terms +1, −2, −2, +4 sum to 1, and the test passes. The maximum has G = [[1, 2], [2, 2]]; its terms +1, −2, −2, +2 sum to −1, and the test fails. One α with a negative sum rules a kernel out; passing needs every α.',
      'Weight each entry of G by αᵢαⱼ and add. The maximum fails at α = (1, −1), so no embedding has it as an inner product. A pass at one α proves nothing.',
      gram),
    fig('kernel-sgd', [392, 556], 'Soft-SVM with kernels as a loop',
      'A loop of five boxes. Coefficients: α is β over λt. Running average: add α over T to ᾱ. Pick a message: i at random from [m]. Test, reading row i of the Gram matrix: is y_i times the sum over j of α_j K(x_j, x_i) below 1? If yes, update one coefficient: β_i grows by y_i. Either way the loop returns for step t + 1, and after T steps the output is ᾱ. Below, faint and dashed, the feature-space loop it stands for: θ grows by y_i ψ(x_i), and θ equals the sum over j of β_j ψ(x_j) at every step.',
      'The loop stores m numbers in β and reads one row of the Gram matrix per step. The faint loop below is never built: adding y_i to β_i is adding y_i ψ(x_i) to θ.',
      kernelSgd, 7),
  ];
};
