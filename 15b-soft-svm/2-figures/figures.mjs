import { readFileSync } from 'node:fs';

const DATA = JSON.parse(readFileSync(new URL('../data/figures.json', import.meta.url), 'utf8'));

export default k => {
  const { g, line, path, rect, circle, text, arrow, step, plot } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const span = p => (typeof p === 'string' ? esc(p)
    : p.sub ? `<tspan class="l15b-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
      : p.sup ? `<tspan class="l15b-sub" baseline-shift="super">${esc(p.sup)}</tspan>`
        : `<tspan class="l15b-bold">${esc(p.b)}</tspan>`);
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(span).join('')}</text>`;
  const plen = parts => parts.reduce((n, p) => n + (typeof p === 'string' ? p : p.sub || p.sup || p.b).length, 0);
  const plate = (x, y, parts, cls = 'k-label', anchor = 'start') => {
    const w = plen(parts) * 7.44 + 8;
    const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w + 4 : x - 4;
    return g({}, rect(left, y - 12, w, 17, { cls: 'k-mask' }), rich(x, y, parts, cls, anchor));
  };
  const junk = (x, y, r = 5) => circle(x, y, r, { cls: 'l15b-junk' });
  const keep = (x, y, r = 5) => circle(x, y, r, { cls: 'l15b-keep' });
  const ring = (x, y, r = 10) => circle(x, y, r, { cls: 'l15b-ring' });
  const lineMark = (x, y, cls) => line(x, y - 4, x + 26, y - 4, { cls: `${cls} k-legend-line` });
  const fade = d => ({ anim: { k: 'in', d, len: 0.8 } });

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
  const strip = (P, f, lo, hi, cls = 'l15b-band') => path(toPx(P, clipPts(clipPts(corners(P), p => f(p) - lo), p => hi - f(p))), { cls });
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
  const grid = (P, xt, yt, lab = v => k.fmt(v, 0)) => [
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
  const keyRow = (x, y) => g({},
    junk(x + 6, y - 4), text(x + 18, y, 'junk, +1', { anchor: 'start', cls: 'k-label' }),
    keep(x + 106, y - 4), text(x + 118, y, 'keep, −1', { anchor: 'start', cls: 'k-label' }));
  const rows = (x, y, dy, items) => items.map(([mark, parts, cls = 'k-label'], i) => g({},
    mark ? mark(x, y + i * dy) : '', parts ? rich(x + (mark === false ? 0 : 36), y + i * dy, parts, cls, 'start') : ''));

  const MSG = DATA.messages;
  const EIGHT = MSG.slice(0, 8);

  const SL = DATA.slack;
  const fSoft = ([a, c]) => a - c - 1;
  const slack = L => {
    const ph = L.phone;
    const xs = [-0.5, 5.5], ys = [-2.5, 4.5];
    const P = ph ? sq(xs, ys, 34, 36, 44) : sq(xs, ys, 52, 30, 38);
    const pos = { A: [9, 4, 'start'], B: [9, 16, 'start'], C: [-9, -7, 'end'], D: [9, 16, 'start'],
      E: [-9, 16, 'end'], F: [-9, -7, 'end'], G: [-12, -8, 'end'], H: [-9, -7, 'end'], J: [9, 16, 'start'] };
    const lab = { E: [8, 0.5, 'start'], I: [-8, -1.5, 'end'], J: [-8, 2.5, 'end'] };
    const bars = SL.rows.filter(r => r.slack > 0).map(r => {
      const [a, b] = r.x, edge = r.y > 0 ? a - 3 : a + 1, x = P.X(a);
      const [dx, ly, an] = lab[r.name];
      return g({},
        line(x, P.Y(b), x, P.Y(edge), { cls: 'l15b-slack' }),
        line(x - 6, P.Y(edge), x + 6, P.Y(edge), { cls: 'l15b-slack-cap' }),
        plate(x + dx, P.Y(ly) + 4, [k.fmt(r.slack, r.slack % 1 ? 1 : 0)], 'k-num-accent', an));
    });
    const dots = MSG.map(([n, a, b, y]) => {
      const x = P.X(a), yy = P.Y(b);
      if (n === 'G') return keep(x, yy, 8);
      if (n === 'I') return g({}, junk(x, yy, 4), plate(x - 13, yy - 10, ['G, I'], 'k-num', 'end'));
      const [dx, dy, an] = pos[n];
      return g({}, (y > 0 ? junk : keep)(x, yy), text(x + dx, yy + dy, n, { anchor: an, cls: n === 'J' ? 'k-num-accent' : 'k-num' }));
    });
    const tx = ph ? 16 : 316, ty = ph ? P.y1 + 66 : 40, dy = ph ? 22 : 25;
    return [
      strip(P, fSoft, -2, 2),
      grid(P, [0, 1, 2, 3, 4, 5], [-2, -1, 0, 1, 2, 3, 4]),
      axisTitles(P),
      cut(P, p => fSoft(p) - 2, 'l15b-edge'),
      cut(P, p => fSoft(p) + 2, 'l15b-edge'),
      cut(P, fSoft),
      bars,
      dots,
      keyRow(tx, ty),
      rows(tx, ty + dy + 4, dy, [
        [(x, y) => lineMark(x, y, 'k-curve'), ['soft-SVM’s line, λ = 0.1']],
        [null, ['x', { sub: '1' }, ' − x', { sub: '2' }, ' − 1 = 0']],
        [(x, y) => lineMark(x, y, 'l15b-edge'), ['signed score 1 on each side']],
        [(x, y) => rect(x, y - 11, 26, 14, { cls: 'l15b-band-key' }), ['the margin band']],
        [(x, y) => g({}, line(x + 13, y - 12, x + 13, y + 4, { cls: 'l15b-slack' }), line(x + 7, y - 12, x + 19, y - 12, { cls: 'l15b-slack-cap' })), ['slack ξ: shortfall below 1']],
        [null, ['E inside; I, J on the wrong side'], 'k-num-accent'],
        [null, [`avg ${k.fmt(SL.hinge, 1)} + λ‖`, { b: 'w' }, `‖`, { sup: '2' }, ` ${k.fmt(SL.penalty, 3)} = ${k.fmt(SL.objective, 3)}`], 'k-num'],
      ]),
    ];
  };

  const BD = DATA.bounds;
  const bounds = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 56, y: 44, w: 244, h: 220, xs: [3, 6], ys: [4.8, 8.3] })
      : plot({ x: 104, y: 40, w: 456, h: 220, xs: [3, 6], ys: [4.8, 8.3] });
    const lg = Math.log10;
    const xt = ph ? [[3, '1k'], [4, '10k'], [5, '100k'], [6, '1M']] : [[3, '1,000'], [4, '10,000'], [5, '100,000'], [6, '1,000,000']];
    const yt = ph ? [[5, '100k'], [6, '1M'], [7, '10M'], [8, '100M']] : [[5, '100,000'], [6, '1 million'], [7, '10 million'], [8, '100 million']];
    const vcAt = e => e + 2, mY = lg(BD.margin), mark = lg(BD.d_mark);
    const square = (x, y, s = 4.5) => rect(x - s, y - s, 2 * s, 2 * s, { cls: 'l15b-square' });
    const ky = P.y1 + 62, kdy = 22;
    return [
      text(ph ? 12 : P.x0 - 96, 22, ph ? 'labels m for an estimation term of 0.1' : 'labels m needed for an estimation term of 0.1, log scale', { anchor: 'start', cls: 'k-tick' }),
      yt.map(([v]) => line(P.x0, P.Y(v), P.x1, P.Y(v), { cls: 'k-grid' })),
      yt.map(([v, s]) => text(P.x0 - 8, P.Y(v) + 4, s, { anchor: 'end', cls: 'k-tick' })),
      line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }),
      xt.map(([v, s]) => text(P.X(v), P.y1 + 18, s, { cls: 'k-tick' })),
      text(P.x1, P.y1 + 38, ph ? 'dictionary size d, log scale' : 'dictionary size d, log scale', { anchor: 'end', cls: 'k-tick' }),
      line(P.X(mark), P.Y(mY), P.X(mark), P.Y(vcAt(mark)), { cls: 'l15b-gap' }),
      line(P.X(3), P.Y(vcAt(3)), P.X(6), P.Y(vcAt(6)), { cls: 'l15b-vc' }),
      line(P.X(3), P.Y(mY), P.X(6), P.Y(mY), { cls: 'l15b-margin' }),
      [3, 4, 5, 6].map(e => square(P.X(e), P.Y(vcAt(e)))),
      [3, 4, 5, 6].map(e => circle(P.X(e), P.Y(mY), 4.5, { cls: 'l15b-junk' })),
      plate(P.X(mark) + 10, P.Y((mY + vcAt(mark)) / 2) + 4, [`× ${BD.factor}`], 'k-num-accent', 'start'),
      plate(P.X(mark) + 10, P.Y((mY + vcAt(mark)) / 2) + 22, [ph ? 'd = 100k' : 'at d = 100,000'], 'k-num', 'start'),
      rows(ph ? 12 : P.x0 - 96, ky, kdy, [
        [(x, y) => g({}, line(x, y - 4, x + 26, y - 4, { cls: 'l15b-vc k-legend-line' }), square(x + 13, y - 4, 4)), ph ? ['VC route: d / 0.1²'] : ['VC route: m = d / 0.1², grows with d']],
        [(x, y) => g({}, line(x, y - 4, x + 26, y - 4, { cls: 'l15b-margin k-legend-line' }), circle(x + 13, y - 4, 4, { cls: 'l15b-junk' })), ph ? ['margin route: ρ²B² / 0.1²'] : ['margin route: m = ρ²B² / 0.1², with ρ²B² = 10,000']],
        [null, ph ? ['constants omitted'] : ['constants omitted: compare how they scale'], 'k-tick'],
      ]),
    ];
  };

  const HG = DATA.hinge;
  const hinge = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 40, y: 40, w: 264, h: 200, xs: [-2.3, 2.7], ys: [-0.15, 3.3] })
      : plot({ x: 56, y: 40, w: 500, h: 200, xs: [-2.3, 2.7], ys: [-0.15, 3.3] });
    const seg = (a, b, c, d, cls) => line(P.X(a), P.Y(b), P.X(c), P.Y(d), { cls });
    const square = (x, y) => rect(x - 6, y - 6, 12, 12, { cls: 'l15b-square-soft' });
    const diamond = (x, y, s = 5) => path(`M${r2(x)} ${r2(y - s)}L${r2(x + s)} ${r2(y)}L${r2(x)} ${r2(y + s)}L${r2(x - s)} ${r2(y)}Z`, { cls: 'l15b-diamond' });
    const pts = HG.points;
    const vals = { '-2': [-2, 3], '-0.5': [-0.5, 1.5], '0.5': [0.5, 0.5] };
    const kx = ph ? 12 : 40, ky = P.y1 + 66, kdx = ph ? 0 : 176, cols = ph ? 1 : 3;
    const key = [
      [(x, y) => g({}, line(x, y - 4, x + 26, y - 4, { cls: 'l15b-zo k-legend-line' }), square(x + 13, y - 4)), ['0-1 loss']],
      [(x, y) => g({}, line(x, y - 4, x + 26, y - 4, { cls: 'l15b-hinge k-legend-line' }), circle(x + 13, y - 4, 3, { cls: 'l15b-junk' })), ['hinge loss']],
      [(x, y) => g({}, line(x, y - 4, x + 26, y - 4, { cls: 'l15b-ramp k-legend-line' }), diamond(x + 13, y - 4)), ['ramp: hinge, at most 1'], 'k-num-accent'],
    ];
    return [
      rect(P.X(0), P.y0, P.X(1) - P.X(0), P.h, { cls: 'l15b-band' }),
      text(P.X(0) + 6, P.y0 + 16, 'right, but inside', { anchor: 'start', cls: 'k-label' }),
      text(P.X(0) + 6, P.y0 + 32, 'the margin', { anchor: 'start', cls: 'k-label' }),
      [0, 1, 2, 3].map(v => line(P.x0, P.Y(v), P.x1, P.Y(v), { cls: 'k-grid' })),
      [0, 1, 2, 3].map(v => text(P.x0 - 8, P.Y(v) + 4, String(v), { anchor: 'end', cls: 'k-tick' })),
      line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }),
      [-2, -1, 0, 1, 2].map(v => text(P.X(v), P.y1 + 18, k.fmt(v, 0), { cls: 'k-tick' })),
      rich(P.x1, P.y1 + 38, ['signed score s = y⟨', { b: 'w' }, ', ', { b: 'x' }, '⟩'], 'k-tick', 'end'),
      text(P.x0, P.y0 - 14, 'loss', { anchor: 'start', cls: 'k-tick' }),
      seg(-2.3, 1, 0, 1, 'l15b-zo'), seg(0, 0, 2.7, 0, 'l15b-zo'),
      seg(-2.3, 3.3, 1, 0, 'l15b-hinge'), seg(1, 0, 2.7, 0, 'l15b-hinge'),
      seg(-2.3, 1, 0, 1, 'l15b-ramp'), seg(0, 1, 1, 0, 'l15b-ramp'), seg(1, 0, 2.7, 0, 'l15b-ramp'),
      pts.map(p => g({},
        square(P.X(p.s), P.Y(p.zero_one)),
        diamond(P.X(p.s), P.Y(p.ramp)),
        circle(P.X(p.s), P.Y(p.hinge), 3, { cls: 'l15b-junk' }))),
      Object.values(vals).map(([s, v]) => plate(P.X(s) + 10, P.Y(v) - 8, [k.fmt(v, v % 1 ? 1 : 0)], 'k-num', 'start')),
      key.map(([m, parts, cls = 'k-label'], i) => {
        const x = kx + (i % cols) * kdx, y = ky + Math.floor(i / cols) * 22;
        return g({}, m(x, y), rich(x + 36, y, parts, cls, 'start'));
      }),
    ];
  };

  const SP = DATA.support;
  const fSvm = ([a, c]) => 2 * a - c - 3;
  const support = L => {
    const ph = L.phone, sl = L.slug;
    const xs = [-0.5, 5.5], ys = [-0.5, 3.5];
    const P = ph ? sq(xs, ys, 34, 36, 44) : sq(xs, ys, 36, 36, 40);
    const used = ['B', 'E', 'G'];
    const pos = { A: [9, 4, 'start'], B: [12, 18, 'start'], C: [9, -7, 'start'], D: [9, 16, 'start'],
      E: [-12, -8, 'end'], F: [-9, -7, 'end'], G: [-12, -8, 'end'], H: [-9, -7, 'end'] };
    const T = Object.fromEntries(SP.terms.map(t => [t.name, t]));
    const ox = ph ? 40 : 330, oy = ph ? 310 : 70, s = ph ? 200 : 210;
    const W = ([b, w1, w2]) => [ox + w1 * s, oy - w2 * s];
    const tipB = W(T.B.term), tipG = [tipB[0] + T.G.term[1] * s, tipB[1] - T.G.term[2] * s], tipW = W(SP.w0);
    const shorten = ([x1, y1], [x2, y2], d = 4) => { const n = Math.hypot(x2 - x1, y2 - y1); return [x2 - (x2 - x1) * d / n, y2 - (y2 - y1) * d / n]; };
    const bz = ph ? 262 : 530, bs = ph ? 160 : 180, by = ph ? 444 : 200, bdy = 18;
    const B = v => bz + v * bs;
    const cum = [0, T.B.term[0], T.B.term[0] + T.E.term[0], SP.w0[0]];
    const biasRow = (i, n) => g({},
      arrow(sl, [[B(cum[i]), by + i * bdy], [B(cum[i + 1]) + (cum[i + 1] > cum[i] ? -2 : 2), by + i * bdy]], { cls: 'k-arrow l15b-term' }),
      text(B(Math.min(cum[i], cum[i + 1])) - 8, by + i * bdy + 4, n, { anchor: 'end', cls: 'k-num' }));
    const lx = ph ? 16 : 36, noteY = ph ? 530 : 286, eqY = ph ? 556 : 314, restY = ph ? 602 : 340;
    const eq = ph
      ? [rich(lx, eqY, [{ b: 'w' }, { sub: '0' }, ' = 5/18 B − 10/9 E − 1/6 G'], 'k-num-accent'),
        rich(lx, eqY + 20, ['   = (−1, 2/3, −1/3)'], 'k-num-accent')]
      : [rich(lx, eqY, [{ b: 'w' }, { sub: '0' }, ' = 5/18 B − 10/9 E − 1/6 G = (−1, 2/3, −1/3)'], 'k-num-accent')];
    return [
      strip(P, fSvm, -3, 3),
      grid(P, [0, 1, 2, 3, 4, 5], [0, 1, 2, 3]),
      axisTitles(P),
      cut(P, p => fSvm(p) - 3, 'l15b-edge'),
      cut(P, p => fSvm(p) + 3, 'l15b-edge'),
      cut(P, fSvm),
      used.map(n => { const m = EIGHT.find(r => r[0] === n); return ring(P.X(m[1]), P.Y(m[2])); }),
      EIGHT.map(([n, a, b, y]) => {
        const x = P.X(a), yy = P.Y(b), [dx, dy, an] = pos[n], on = used.includes(n);
        return g(on ? {} : { cls: 'k-faint' }, (y > 0 ? junk : keep)(x, yy), text(x + dx, yy + dy, n, { anchor: an, cls: 'k-num' }));
      }),
      rich(ph ? 16 : ox - 14, ph ? 280 : 26, ['building ', { b: 'w' }, { sub: '0' }, ' from B, E and G'], 'k-name'),
      line(ox - 12, oy, ox + 0.95 * s, oy, { cls: 'k-grid' }),
      line(ox, oy - 0.12 * s, ox, oy + 0.36 * s, { cls: 'k-grid' }),
      rich(ox + 0.95 * s, oy - 6, ['w', { sub: '1' }], 'k-tick', 'end'),
      rich(ox + 6, oy - 0.12 * s + 10, ['w', { sub: '2' }], 'k-tick', 'start'),
      text(ph ? 16 : ox - 14, by - 24, 'the bias coordinate', { anchor: 'start', cls: 'k-tick' }),
      line(B(0), by - 10, B(0), by + 3 * bdy - 6, { cls: 'k-grid' }),
      text(B(0), by - 12, '0', { anchor: 'middle', cls: 'k-tick' }),
      step(1, 'five eighteenths of lifted B: one step right in the plane, plus 5/18 on the bias coordinate',
        g(fade(0.2),
          arrow(sl, [[ox, oy], shorten([ox, oy], tipB)], { cls: 'k-arrow l15b-term spoke' }),
          plate((ox + tipB[0]) / 2, oy - 10, ['5/18 × B'], 'k-num', 'middle'),
          biasRow(0, 'B'))),
      step(2, 'minus ten ninths of lifted E: nothing in the plane, minus 10/9 on the bias coordinate',
        g(fade(1.4), biasRow(1, 'E'),
          text(lx, noteY, ph ? 'E lifted is (1, 0, 0): bias only' : 'E lifted is (1, 0, 0): it adds only to the bias coordinate', { anchor: 'start', cls: 'k-tick' }))),
      step(3, 'minus one sixth of lifted G, tip to tail',
        g(fade(2.6),
          arrow(sl, [tipB, shorten(tipB, tipG)], { cls: 'k-arrow l15b-term spoke' }),
          plate(tipB[0] + 8, (tipB[1] + tipG[1]) / 2 + 6, ['−1/6 × G'], 'k-num', 'start'),
          biasRow(2, 'G'))),
      step(4, 'the sum is the hard-SVM weight vector w0 = (−1, 2/3, −1/3)',
        g(fade(3.8),
          arrow(sl, [[ox, oy], shorten([ox, oy], tipW)], { tone: 'accent', cls: 'k-arrow l15b-sum spoke' }),
          plate((ox + tipW[0]) / 2 - 14, (oy + tipW[1]) / 2 + 18, [{ b: 'w' }, { sub: '0' }], 'k-num-accent', 'end'),
          line(B(SP.w0[0]), by + 3 * bdy - 12, B(SP.w0[0]), by + 3 * bdy + 2, { cls: 'l15b-tick-accent' }),
          text(B(SP.w0[0]) + 8, by + 3 * bdy + 2, '−1', { anchor: 'start', cls: 'k-num-accent' }),
          eq)),
      g({ cls: 'k-faint' }, keep(lx + 6, restY - 4, 5), text(lx + 18, restY, 'the five others: coefficient 0', { anchor: 'start', cls: 'k-label' })),
    ];
  };

  const DU = DATA.duality;
  const duality = L => {
    const ph = L.phone, sl = L.slug;
    const c = ph ? 48 : 56, h = 36;
    const x0 = ph ? 96 : 220, y0 = ph ? 76 : 72;
    const cx = j => x0 + j * c + c / 2, cy = i => y0 + i * h + h / 2;
    const mx = x0 + 3 * c + (ph ? 32 : 44), my = y0 + 3 * h + 24;
    const cell = (i, j, cls = 'l15b-cell') => rect(x0 + j * c, y0 + i * h, c, h, { cls });
    const rowMaxCol = DU.f.map(r => r.indexOf(Math.max(...r)));
    const colMinRow = [0, 1, 2].map(j => [0, 1, 2].reduce((b, i) => (DU.f[i][j] < DU.f[b][j] ? i : b), 0));
    const sqm = (x, y, s = 13, cls = 'l15b-colmin') => rect(x - s, y - s, 2 * s, 2 * s, { cls });
    const lx = ph ? 16 : 36, ly = my + (ph ? 44 : 44), ldy = ph ? 20 : 24;
    const lines = ph
      ? [[['minimizer first: the'], 'k-label'], [[`smallest row max = ${DU.min_max}`], 'k-num'],
        [['maximizer first: the'], 'k-label'], [[`largest column min = ${DU.max_min}`], 'k-num']]
      : [[[`minimizer first: the smallest row max is ${DU.min_max}`], 'k-num'],
        [[`maximizer first: the largest column min is ${DU.max_min}`], 'k-num']];
    const half = ph ? 2 : 1;
    return [
      text(x0 + 1.5 * c, 24, 'the maximizer picks a column', { anchor: 'middle', cls: 'k-label' }),
      ph ? text(x0 + 1.5 * c, 44, 'the minimizer picks a row', { anchor: 'middle', cls: 'k-label' })
        : [text(36, y0 + 1.5 * h - 4, 'the minimizer', { anchor: 'start', cls: 'k-label' }),
          text(36, y0 + 1.5 * h + 14, 'picks a row', { anchor: 'start', cls: 'k-label' })],
      [0, 1, 2].map(j => text(cx(j), y0 - 10, `col ${j + 1}`, { cls: 'k-tick' })),
      [0, 1, 2].map(i => text(x0 - 10, cy(i) + 4, `row ${i + 1}`, { anchor: 'end', cls: 'k-tick' })),
      DU.f.map((r, i) => r.map((v, j) => g({}, cell(i, j), text(cx(j), cy(i) + 5, String(v), { cls: 'l15b-val' })))),
      text(mx, y0 - 10, 'row max', { anchor: 'middle', cls: 'k-tick' }),
      text(x0 - 10, my + 4, 'column min', { anchor: 'end', cls: 'k-tick' }),
      step(1, 'the maximizer answers each row with its largest entry: 4, 5, 6',
        g(fade(0.2),
          rowMaxCol.map((j, i) => circle(cx(j), cy(i), 13, { cls: 'l15b-rowmax' })),
          DU.row_max.map((v, i) => g({}, circle(mx, cy(i), 13, { cls: 'l15b-rowmax' }), text(mx, cy(i) + 5, String(v), { cls: 'l15b-val' }))))),
      step(2, 'the minimizer, moving first, takes the smallest row max: 4',
        g(fade(1.4), circle(mx, cy(DU.min_max_row), 17, { cls: 'l15b-ring' }),
          lines.slice(0, half).map(([p, cls], i) => rich(lx, ly + i * ldy, p, cls)))),
      step(3, 'the minimizer answers each column with its smallest entry: 1, 0, 2',
        g(fade(2.6),
          colMinRow.map((i, j) => sqm(cx(j), cy(i))),
          DU.col_min.map((v, j) => g({}, sqm(cx(j), my), text(cx(j), my + 5, String(v), { cls: 'l15b-val' }))))),
      step(4, 'the maximizer, moving first, takes the largest column min: 2',
        g(fade(3.8), rect(cx(DU.max_min_col) - 17, my - 17, 34, 34, { cls: 'l15b-ring' }),
          lines.slice(half).map(([p, cls], i) => rich(lx, ly + (half + i) * ldy, p, cls)))),
      step(5, '4 is at least 2: moving second can only help',
        g(fade(5), rich(lx, ly + (2 * half) * ldy + 8, [`${DU.min_max} ≥ ${DU.max_min}: moving second can only help`], 'k-num-accent'))),
    ];
  };

  const sgd = L => {
    const ph = L.phone, sl = L.slug;
    const node = (x, y, w, hh, name, sub, cls = 'k-box') => g({},
      rect(x, y, w, hh, { cls: 'k-mask-box', rx: 6 }), rect(x, y, w, hh, { cls, rx: 6 }),
      text(x + w / 2, y + hh / 2 - 3, name, { cls: cls === 'k-box-accent' ? 'k-name-accent' : 'k-name' }),
      rich(x + w / 2, y + hh / 2 + 16, sub, 'l15b-code', 'middle'));
    const A = (pts, o = {}) => arrow(sl, pts, { cls: 'k-arrow', ...o });
    const N = {
      w: ['weights', [{ b: 'w' }, ' ← ', { b: 'θ' }, ' / (λt)']],
      tot: ['running total', ['total ← total + ', { b: 'w' }]],
      pick: ['pick a message', ['i at random']],
      test: ['signed score < 1?', ['y', { sub: 'i' }, '⟨', { b: 'w' }, ', ', { b: 'x' }, { sub: 'i' }, '⟩ < 1']],
      upd: ['Perceptron update', [{ b: 'θ' }, ' ← ', { b: 'θ' }, ' + y', { sub: 'i' }, { b: 'x' }, { sub: 'i' }]],
      out: ['output', [{ b: 'w̄' }, ' = total / T']],
    };
    if (!ph) {
      const bw = 160, bh = 56, r1 = 88, r2y = 208;
      const X1 = 24, X2 = 212, X3 = 400, X5 = 196;
      return [
        step(1, 'step t: the weights are the running sum theta over lambda t',
          g(fade(0.2), node(X1, r1, bw, bh, ...N.w))),
        step(2, 'add the weights to the running total',
          g(fade(1), A([[X1 + bw, r1 + 28], [X2 - 2, r1 + 28]]), node(X2, r1, bw, bh, ...N.tot))),
        step(3, 'pick one message at random',
          g(fade(1.8), A([[X2 + bw, r1 + 28], [X3 - 2, r1 + 28]]), node(X3, r1, bw, bh, ...N.pick))),
        step(4, 'test whether its signed score is below 1',
          g(fade(2.6), A([[X3 + 80, r1 + bh], [X3 + 80, r2y - 2]]), node(X3, r2y, bw, bh, ...N.test))),
        step(5, 'if yes, add y_i x_i to theta: the Perceptron update',
          g(fade(3.4), A([[X3, r2y + 28], [X5 + bw + 2, r2y + 28]]), plate(X5 + bw + 22, r2y + 18, ['yes'], 'k-label', 'middle'),
            node(X5, r2y, bw, bh, ...N.upd, 'k-box-accent'))),
        step(6, 'either way, go to the next step t + 1',
          g(fade(4.2),
            A([[X5, r2y + 28], [104, r2y + 28], [104, r1 + bh + 2]]),
            plate(116, 194, ['t ← t + 1'], 'k-label', 'start'),
            A([[X3 + 80, r2y + bh], [X3 + 80, 296], [64, 296], [64, r1 + bh + 2]]),
            plate(X3 + 92, 284, ['no'], 'k-label', 'start'))),
        step(7, 'after T steps, return the average total over T',
          g(fade(5), A([[X2 + 80, r1], [X2 + 80, 62]]), plate(X2 + 92, 78, ['after T steps'], 'k-label', 'start'),
            node(X2, 8, bw, 52, ...N.out))),
      ];
    }
    const bx = 64, bw = 192, bh = 48, ys = [76, 148, 220, 292, 364], mid = bx + 96;
    return [
      step(1, 'step t: the weights are the running sum theta over lambda t',
        g(fade(0.2), node(bx, ys[0], bw, bh, ...N.w))),
      step(2, 'add the weights to the running total',
        g(fade(1), A([[mid, ys[0] + bh], [mid, ys[1] - 2]]), node(bx, ys[1], bw, bh, ...N.tot))),
      step(3, 'pick one message at random',
        g(fade(1.8), A([[mid, ys[1] + bh], [mid, ys[2] - 2]]), node(bx, ys[2], bw, bh, ...N.pick))),
      step(4, 'test whether its signed score is below 1',
        g(fade(2.6), A([[mid, ys[2] + bh], [mid, ys[3] - 2]]), node(bx, ys[3], bw, bh, ...N.test))),
      step(5, 'if yes, add y_i x_i to theta: the Perceptron update',
        g(fade(3.4), A([[mid, ys[3] + bh], [mid, ys[4] - 2]]), plate(mid + 12, ys[4] - 8, ['yes'], 'k-label', 'start'),
          node(bx, ys[4], bw, bh, ...N.upd, 'k-box-accent'))),
      step(6, 'either way, go to the next step t + 1',
        g(fade(4.2),
          A([[bx, ys[4] + 24], [28, ys[4] + 24], [28, ys[0] + 16], [bx - 2, ys[0] + 16]]),
          path(`M${bx} ${ys[3] + 24}L28 ${ys[3] + 24}`, { cls: 'k-arrow' }),
          circle(28, ys[3] + 24, 3, { cls: 'l15b-joint' }),
          plate(46, ys[3] + 12, ['no'], 'k-label', 'middle'))),
      step(7, 'after T steps, return the average total over T',
        g(fade(5), A([[bx + bw, ys[1] + 24], [272, ys[1] + 24], [272, 58]]), plate(264, 140, ['after T steps'], 'k-label', 'end'),
          node(176, 8, 136, 48, ...N.out))),
    ];
  };

  const css = [
    '.k-fig .l15b-sub { font-size: var(--text-fig); }',
    '.k-fig .l15b-bold { font-weight: var(--weight-bold); font-style: normal; }',
    '.k-fig .l15b-junk { fill: var(--ink); }',
    '.k-fig .l15b-keep { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l15b-ring { fill: none; stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l15b-band { fill: var(--paper-2); }',
    '.k-fig .l15b-band-key { fill: var(--paper-2); stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l15b-edge { stroke: var(--ink-soft); stroke-width: var(--line-hair); stroke-dasharray: 6 4; fill: none; }',
    '.k-fig .l15b-slack { stroke: var(--accent); stroke-width: var(--line-mark); }',
    '.k-fig .l15b-slack-cap { stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l15b-square { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l15b-square-soft { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l15b-diamond { fill: var(--paper); stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l15b-vc { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 7 5; fill: none; }',
    '.k-fig .l15b-margin { stroke: var(--ink); stroke-width: var(--line-mark); fill: none; }',
    '.k-fig .l15b-gap { stroke: var(--accent); stroke-width: var(--line-mark); }',
    '.k-fig .l15b-zo { stroke: var(--ink-soft); stroke-width: var(--line-mark); opacity: 0.45; fill: none; }',
    '.k-fig .l15b-hinge { stroke: var(--ink); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l15b-ramp { stroke: var(--accent); stroke-width: var(--line-mark); stroke-dasharray: 2 5; stroke-linecap: round; fill: none; }',
    '.k-fig .l15b-term { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l15b-sum { stroke-width: var(--line-mark); }',
    '.k-fig .l15b-tick-accent { stroke: var(--accent); stroke-width: var(--line-mark); }',
    '.k-fig .l15b-cell { fill: var(--paper); stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l15b-val { font-family: var(--font-mono); font-size: var(--text-fig-name); fill: var(--ink); text-anchor: middle; }',
    '.k-fig .l15b-rowmax { fill: none; stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l15b-colmin { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 4 3; }',
    '.k-fig .l15b-code { font-family: var(--font-mono); font-size: var(--text-fig-tick); fill: var(--ink); }',
    '.k-fig .l15b-joint { fill: var(--ink-soft); }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 15b · soft-SVM and support vectors', css, body: (kk, L) => body(L),
  });

  return [
    fig('slack', [340, 620], 'Slack: the shortfall below 1',
      'The ten messages on a grid, the count of “free” across and the count of “meeting” up, junk filled and keep hollow. I has the same counts as G, so its filled dot sits inside G’s ring. Soft-SVM’s line at λ = 0.1, x1 − x2 − 1 = 0, runs between two dashed lines where the signed score is 1 on each side, with the margin band between them tinted. Three bars run from a message to the dashed line on its own side: E, on the right side but inside the band, has slack 0.5; I and J, on the wrong side, have slack 2 and 1.5. Every other message has slack 0. The hinge risk is 0.4, the penalty λ times the squared length of w is 0.075, and the objective is 0.475.',
      'Each bar runs from a message to the dashed line on its own side, and its slack is how far the signed score falls short of 1 (the bias term counts in the length here). I sits exactly on G, so one of them must pay.',
      slack),
    fig('bounds', [380, 420], 'Labels against dictionary size',
      'A log-log chart of the labels needed for an estimation term of 0.1 against the dictionary size d, from 1,000 to 1,000,000 words. The VC route, m = d over 0.1 squared, is a dashed rising line with square markers, from 100,000 labels at d = 1,000 to 100 million at d = 1,000,000. The margin route, m = rho squared B squared over 0.1 squared with rho squared B squared = 10,000, is a flat solid line at 1 million labels with round markers. The two meet at d = 10,000. At d = 100,000 a vertical bar marks the gap between 10 million and 1 million: a factor of 10. Constants are omitted.',
      'The VC route needs more labels as the dictionary grows; the margin route does not see the dictionary. At 100,000 words the gap is a factor of 10.',
      bounds),
    fig('hinge', [340, 390], 'Three losses, one signed score',
      'Three losses against the signed score s from −2 to 2.5. The 0-1 loss is 1 up to s = 0 and 0 after, drawn as a thick pale line with square markers. The hinge loss falls in a straight line from 3 at s = −2 to 0 at s = 1 and stays 0, drawn as a thin solid line with round markers. The ramp loss, the hinge capped at 1, follows the 0-1 loss for s up to 0 and the hinge after it, drawn dotted with diamond markers. Markers sit at s = −2, −0.5, 0, 0.5, 1 and 2, with hinge values 3, 1.5 and 0.5 written where the losses differ. The strip from s = 0 to s = 1, right but inside the margin, is tinted.',
      'On a mistake the ramp charges 1, like the 0-1 loss, while the hinge keeps growing. They part only in the tinted strip: right, but inside the margin.',
      hinge),
    fig('support', [356, 616], 'Built from the support vectors',
      'Left, the eight messages with hard-SVM’s line 2x1 − x2 − 3 = 0 and its margin band; B, E and G sit on the edges of the band and are ringed, the other five are faded. Right, the weight vector is built tip to tail from the lifted messages: 5/18 times B, (1, 3, 0), is an arrow along w1 plus 5/18 on the bias coordinate; −10/9 times E, (1, 0, 0), adds nothing in the plane and −10/9 to the bias coordinate; −1/6 times G, (1, 1, 2), is a short arrow down and left plus −1/6 on the bias coordinate. The sum is w0 = (−1, 2/3, −1/3), drawn as one arrow from the origin, with the bias coordinate landing at −1. The other five messages have coefficient 0.',
      'Only the three messages on the edge of the band take part: 5/18 of B, minus 10/9 of E and minus 1/6 of G add up to hard-SVM’s weight vector. Each message is lifted to (1, x₁, x₂).',
      support, 4),
    fig('duality', [330, 390], 'Who moves first',
      `A three by three table of numbers: row 1 is 1, 4, 2; row 2 is 5, 0, 3; row 3 is 2, 3, 6. The minimizer picks a row and the maximizer picks a column. First each row's largest entry is circled and copied into a row max column: 4, 5, 6; the smallest of these, ${DU.min_max}, is the value when the minimizer moves first. Then each column's smallest entry is boxed and copied into a column min row: 1, 0, 2; the largest of these, ${DU.max_min}, is the value when the maximizer moves first. ${DU.min_max} is at least ${DU.max_min}.`,
      'When the minimizer commits first, the maximizer answers and the game is worth 4. When the maximizer commits first, it is worth 2. Moving second never hurts.',
      duality, 5),
    fig('sgd', [316, 428], 'Soft-SVM by SGD as a loop',
      'A loop of five boxes. Weights: w is theta over lambda t. Running total: add w to the total. Pick a message: i at random. Signed score below 1: test y_i times the inner product of w and x_i. If yes, the Perceptron update adds y_i x_i to theta; either way the loop returns to the weights for step t + 1. After T steps the output is w bar, the total over T.',
      'Every step shrinks the weights by dividing by λt and, when the picked message has signed score below 1, adds it times its label to θ: a Perceptron that insists on a margin. The output is the average of the weights.',
      sgd, 7),
  ];
};
