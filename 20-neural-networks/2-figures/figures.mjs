import { readFileSync } from 'node:fs';

const DATA = JSON.parse(readFileSync(new URL('../data/figures.json', import.meta.url), 'utf8'));

export default k => {
  const { g, line, path, rect, circle, text, step, arrow } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const span = p => (typeof p === 'string' ? esc(p)
    : p.sub ? `<tspan class="l20-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
      : p.sup ? `<tspan class="l20-sub" baseline-shift="super">${esc(p.sup)}</tspan>`
        : `<tspan class="${p.cls}">${esc(p.t)}</tspan>`);
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(span).join('')}</text>`;
  const f = (v, d) => k.fmt(v, d);
  const bit = v => (v > 0 ? '1' : '−1');
  const pm = s => s.replace(/-/g, '−');
  const poly = (P, pts, o = {}) => path(pts.map(([x, y], i) => `${i ? 'L' : 'M'}${r2(P.X(x))} ${r2(P.Y(y))}`).join('') + 'Z', o);
  const seg = (P, [[x1, y1], [x2, y2]], o = {}) => line(P.X(x1), P.Y(y1), P.X(x2), P.Y(y2), o);
  const plate = (x, y, parts, cls = 'k-label', anchor = 'middle', w = null) => {
    const n = parts.reduce((s, p) => s + (typeof p === 'string' ? p.length : (p.sub || p.sup || p.t).length), 0);
    const width = w ?? n * 7.4 + 8;
    const left = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width + 4 : x - 4;
    return g({}, rect(left, y - 13, width, 17, { cls: 'k-mask' }), rich(x, y, parts, cls, anchor));
  };
  const neuron = (x, y, r, parts, cls = 'l20-node', tcls = 'l20-in') =>
    g({}, circle(x, y, r, { cls }), parts ? rich(x, y + (parts.some(q => q.sub) ? 2 : 4.5), parts, tcls, 'middle') : '');
  const constant = (x, y, s = 12, cls = 'l20-const') =>
    g({}, rect(x - s, y - s, 2 * s, 2 * s, { cls, rx: 2 }), text(x, y + 4.5, '1', { cls: 'l20-in' }));
  const unit = (x, y, w, h, parts, cls = 'l20-box', tcls = 'l20-in') =>
    g({}, rect(x - w / 2, y - h / 2, w, h, { cls, rx: 5 }), rich(x, y + 4.5, parts, tcls, 'middle'));
  const wire = (a, b, cls = 'l20-wire') => line(a[0], a[1] - a[2], b[0], b[1] + b[2], { cls });
  const V = (t, i) => ['v', { sub: `${t},${i}` }];

  const H = DATA.hidden;
  const hiddenFeatures = L => {
    const ph = L.phone, sl = L.slug;
    const P = ph ? k.plot({ x: 44, y: 34, w: 240, h: 240, xs: [-1, 1], ys: [-1, 1] })
      : k.plot({ x: 50, y: 34, w: 240, h: 240, xs: [-1, 1], ys: [-1, 1] });
    const norm = ([a, b]) => { const n = Math.hypot(a, b); return [a / n, -b / n]; };
    const at = [0.92, 0.9, 0.88];
    const edges = H.edges.map(({ w, seg: s }, i) => {
      const [[x1, y1], [x2, y2]] = s, t = at[i];
      const px = P.X(x1 + (x2 - x1) * t), py = P.Y(y1 + (y2 - y1) * t);
      const [nx, ny] = norm(w);
      return g({}, seg(P, s, { cls: 'l20-cut' }), g({}, line(px, py, px + nx * 14, py + ny * 14, { cls: 'l20-normal' }), path(`M${r2(px + nx * 21)} ${r2(py + ny * 21)}L${r2(px + nx * 13 - ny * 4)} ${r2(py + ny * 13 + nx * 4)}L${r2(px + nx * 13 + ny * 4)} ${r2(py + ny * 13 - nx * 4)}Z`, { cls: 'l20-tip' })));
    });
    const tags = [[P.X(H.edges[0].seg[1][0]), P.y0 - 12], [P.x1 + 14, P.Y(H.edges[1].seg[1][1]) + 4], [P.x1 + 14, P.Y(H.edges[2].seg[0][1]) + 4]]
      .map(([x, y], i) => g({}, circle(x, y - 4, 9, { cls: 'l20-tag' }), text(x, y + 0.5, String(i + 1), { cls: 'l20-in' })));
    const shown = H.messages.filter(m => !(m.u[0] === 0.5 && m.u[1] === 0.5));
    const dots = shown.map(m => circle(P.X(m.u[0]), P.Y(m.u[1]), 4.5, { cls: m.label > 0 ? 'l20-dot' : 'l20-hollow' }));
    const bits = (fs, x, y, anchor) => rich(x, y, fs.flatMap((v, i) => [i ? ' ' : '', v > 0 ? '1' : { t: '−1', cls: 'l20-bad' }]), 'k-num', anchor);
    const out = shown.filter(m => m.label < 0);
    const place = [[0, -11, 'middle'], [34, 4, 'start']];
    const outLabels = out.map((m, i) => {
      const [dx, dy, an] = place[i], x = P.X(m.u[0]), y = P.Y(m.u[1]);
      return g({}, i === 1 ? line(x + 6, y, x + dx - 4, y, { cls: 'k-guide' }) : '', bits(m.features, x + dx, y + dy, an));
    });
    const plot = [
      rect(P.x0, P.y0, P.w, P.h, { cls: 'k-frame', fill: 'none' }),
      poly(P, H.triangle, { cls: 'l20-region' }),
      [[-1, '−1'], [0, '0'], [1, '1']].map(([v, s]) => g({},
        text(P.X(v), P.y1 + 18, s, { cls: 'k-tick' }),
        text(P.x0 - 8, P.Y(v) + 4, s, { anchor: 'end', cls: 'k-tick' }))),
      rich(P.x1, P.y1 + 36, ['send time u', { sub: '1' }], 'k-tick', 'end'),
      rich(P.x0, P.y0 - 12, ['length u', { sub: '2' }], 'k-tick', 'start'),
      edges, tags, dots, outLabels,
    ];
    const N = ph ? { x0: 160, yi: 590, yh: 490, yo: 390, sp: 64 } : { x0: 462, yi: 236, yh: 146, yo: 58, sp: 62 };
    const inX = [-1, 0, 1].map(i => N.x0 + i * 66), hx = [-1.5, -0.5, 0.5, 1.5].map(i => N.x0 + i * N.sp);
    const ins = [[inX[0], N.yi, 15], [inX[1], N.yi, 15], [inX[2], N.yi, 12]];
    const hid = hx.map(x => [x, N.yh, 13]);
    const outN = [N.x0, N.yo, 14];
    const net = [
      ins.flatMap(a => hid.slice(0, 3).map(b => wire(a, b))),
      hid.map(a => wire(a, outN)),
      neuron(inX[0], N.yi, 15, ['u', { sub: '1' }]), neuron(inX[1], N.yi, 15, ['u', { sub: '2' }]), constant(inX[2], N.yi),
      hx.slice(0, 3).map((x, i) => unit(x, N.yh, 54, 26, [`side ${i + 1}`])), constant(hx[3], N.yh),
      unit(N.x0, N.yo, 58, 28, ['AND'], 'l20-box', 'k-name'),
      rich(N.x0 + 38, N.yo + 5, ['sign(Σ − 2)'], 'k-num', 'start'),
      text(N.x0, N.yi + 34, 'raw signals and the constant', { cls: 'k-tick' }),
      text(N.x0, N.yo - 26, 'label: 1 junk, −1 keep', { cls: 'k-tick' }),
    ];
    const lx = ph ? 30 : 336, ly = ph ? 662 : 300;
    const legend = [
      circle(lx + 5, ly - 4, 4.5, { cls: 'l20-dot' }), text(lx + 18, ly, 'features 1 1 1: junk', { anchor: 'start', cls: 'k-label' }),
      circle(lx + 5, ly + 16, 4.5, { cls: 'l20-hollow' }), text(lx + 18, ly + 20, 'a −1 feature: keep', { anchor: 'start', cls: 'k-label' }),
      text(lx, ly + 42, 'features listed as sides 1, 2, 3', { anchor: 'start', cls: 'k-tick' }),
    ];
    return [plot, net, legend];
  };

  const LG = DATA.backprop;
  const layered = L => {
    const ph = L.phone, sl = L.slug;
    const G = ph ? { lx: 22, xs: [76, 148, 220], y: [276, 176, 76] } : { lx: 24, xs: [86, 160, 234], y: [262, 162, 62] };
    const r = 21;
    const n0 = [[G.xs[0], G.y[0], r], [G.xs[1], G.y[0], r], [G.xs[2], G.y[0], 13]];
    const n1 = [[G.xs[0], G.y[1], r], [G.xs[1], G.y[1], r], [G.xs[2], G.y[1], 13]];
    const n2 = [(G.xs[0] + G.xs[1]) / 2, G.y[2], r];
    const graph = [
      n0.flatMap(a => n1.slice(0, 2).map(b => wire(a, b, b === n1[0] ? 'l20-wire-hot' : 'l20-wire'))),
      n1.map(a => wire(a, n2)),
      neuron(n0[0][0], n0[0][1], r, V(0, 1)), neuron(n0[1][0], n0[1][1], r, V(0, 2)), constant(n0[2][0], n0[2][1]),
      neuron(n1[0][0], n1[0][1], r, V(1, 1), 'l20-node-hot'), neuron(n1[1][0], n1[1][1], r, V(1, 2)), constant(n1[2][0], n1[2][1]),
      neuron(n2[0], n2[1], r, V(2, 1)),
      [0, 1, 2].map(t => rich(G.lx, G.y[t] + 5, ['V', { sub: String(t) }], 'k-name', 'start')),
      ph ? [text(n1[2][0] + 20, n1[2][1] + 4, 'constant', { anchor: 'start', cls: 'k-tick' }),
        text(n1[2][0], n1[2][1] + 32, 'no edges in', { cls: 'k-tick' })]
        : [text(n1[2][0] + 20, n1[2][1] - 2, 'constant:', { anchor: 'start', cls: 'k-tick' }),
          text(n1[2][0] + 20, n1[2][1] + 14, 'no edges in', { anchor: 'start', cls: 'k-tick' })],
      text(n0[2][0] + 20, n0[2][1] + 4, 'constant', { anchor: 'start', cls: 'k-tick' }),
    ];
    const ay = ph ? 336 : 312;
    const counts = ph
      ? [rich(20, ay, ['depth 2: layers after V', { sub: '0' }], 'k-label', 'start'),
        text(20, ay + 20, 'size 7: neurons in all', { anchor: 'start', cls: 'k-label' }),
        text(20, ay + 40, 'width 3: the widest layer', { anchor: 'start', cls: 'k-label' })]
      : [text(20, ay, 'depth 2 · size 7 · width 3', { anchor: 'start', cls: 'k-label' })];
    const D = ph ? { x: 160, top: 428, yo: 466, ys: 516, ya: 576, yi: 694, dx: 96 } : { x: 466, top: 22, yo: 56, ys: 108, ya: 168, yi: 284, dx: 90 };
    const ix = [-1, 0, 1].map(i => D.x + i * D.dx);
    const yTop = D.yi - 16, yEnd = D.ya + 18;
    const detail = [
      rich(D.x, D.top, ['inside ', ...V(1, 1)], 'k-name', 'middle'),
      ix.map((x, i) => g({},
        line(x, yTop, D.x + (x - D.x) * 0.12, yEnd, { cls: 'l20-wire-hot' }),
        rich(x, D.yi + 4, [f(LG.o0[i], i === 2 ? 0 : 1)], 'k-num', 'middle'),
        rich(x, D.yi + 22, ['o', { sub: `0,${i + 1}` }], 'k-tick', 'middle'))),
      ix.map((x, i) => plate(D.x + (x - D.x) * 0.736, yTop + 0.3 * (yEnd - yTop) + 4, [`× ${f(LG.W0[0][i], 1)}`], 'k-num', 'middle')),
      neuron(D.x, D.ya, 18, ['Σ'], 'l20-node-hot', 'k-name'),
      rich(D.x + 28, D.ya + 5, ['a', { sub: '1,1' }, ` = ${f(LG.a1[0], 1)}`], 'k-num', 'start'),
      arrow(sl, [[D.x, D.ya - 18], [D.x, D.ys + 16]], { cls: 'k-arrow' }),
      unit(D.x, D.ys, 34, 28, ['σ'], 'l20-box', 'k-name'),
      rich(D.x + 26, D.ys + 5, ['o', { sub: '1,1' }, ` = ${f(LG.o1[0], 4)}`], 'k-num', 'start'),
      arrow(sl, [[D.x, D.ys - 14], [D.x, D.yo + 8]], { cls: 'k-arrow' }),
      rich(D.x, D.yo, ['to ', ...V(2, 1)], 'k-tick', 'middle'),
    ];
    return [graph, counts, detail];
  };

  const B = DATA.boolean;
  const boolean = L => {
    const ph = L.phone, sl = L.slug;
    const cx = ph ? 160 : 300;
    const yo = ph ? 48 : 46, yd = ph ? 196 : 160, yi = ph ? 326 : 262;
    const dw = ph ? 28 : 52, dh = ph ? 58 : 30, gap = ph ? 5 : 10;
    const cols = [...B.corners, 'const'];
    const x0 = cx - (cols.length * dw + (cols.length - 1) * gap) / 2 + dw / 2;
    const dx = i => x0 + i * (dw + gap);
    const inX = [-1.5, -0.5, 0.5, 1.5].map(i => cx + i * (ph ? 64 : 70));
    const ins = inX.map((x, i) => [x, yi, i < 3 ? 16 : 12]);
    const det = cols.map((c, i) => [dx(i), yd, dh / 2]);
    const outN = [cx, yo, 15];
    const used = c => B.plus.includes(c);
    const fires = c => c === B.probe;
    const label = (c, x) => (ph
      ? [...c].map((s, j) => text(x, yd - 14 + j * 16, pm(s), { cls: fires(c) ? 'l20-in-hot' : 'l20-in' }))
      : [text(x, yd + 5, [...pm(c)].join(' '), { cls: fires(c) ? 'l20-in-hot' : 'l20-in' })]);
    const probe = [...B.probe].map(s => (s === '+' ? '1' : '−1'));
    return [
      ins.flatMap(a => det.slice(0, 8).map((b, i) => wire(a, b, used(cols[i]) ? 'l20-wire' : 'l20-wire-faint'))),
      det.map((b, i) => (used(cols[i]) || i === 8 ? wire(b, outN, fires(cols[i]) ? 'l20-wire-acc' : 'l20-wire') : '')),
      ins.map((a, i) => (i < 3 ? neuron(a[0], a[1], 16, ['x', { sub: String(i + 1) }]) : constant(a[0], a[1]))),
      ins.slice(0, 3).map((a, i) => text(a[0], yi + 36, probe[i], { cls: 'k-num' })),
      text(inX[3] + (ph ? 0 : 24), yi + 36, ph ? '' : 'the input (1, −1, 1)', { anchor: 'start', cls: 'k-tick' }),
      cols.map((c, i) => (i === 8 ? constant(dx(i), yd)
        : g({ cls: used(c) ? '' : 'k-muted' }, rect(dx(i) - dw / 2, yd - dh / 2, dw, dh, { cls: fires(c) ? 'l20-box-acc' : used(c) ? 'l20-box' : 'l20-box-off', rx: 4 }), label(c, dx(i))))),
      unit(cx, yo, 50, 28, ['OR'], 'l20-box', 'k-name'),
      rich(cx + 34, yo + 5, ['sign(Σ + 2) = 1'], 'k-num', 'start'),
    ].concat(ph ? [
      text(16, yi + 66, 'input (1, −1, 1): its detector fires', { anchor: 'start', cls: 'k-label' }),
      rich(16, yi + 86, ['detector: signs of x', { sub: '1' }, ', x', { sub: '2' }, ', x', { sub: '3' }, ' top down'], 'k-label', 'start'),
      text(16, yi + 106, 'solid: an input f labels +1', { anchor: 'start', cls: 'k-label' }),
      text(16, yi + 126, 'faint: unused, every weight 0', { anchor: 'start', cls: 'k-label' }),
    ] : [
      rich(16, yi + 66, ['one detector per input, named by the signs of x', { sub: '1' }, ', x', { sub: '2' }, ', x', { sub: '3' }], 'k-label', 'start'),
      text(16, yi + 86, 'solid: an input f labels +1, weights u and −2', { anchor: 'start', cls: 'k-label' }),
      text(16, yi + 106, 'faint: unused, every weight 0', { anchor: 'start', cls: 'k-label' }),
    ]);
  };

  const PG = DATA.pentagon, ST = DATA.star;
  const polytopes = L => {
    const ph = L.phone;
    const panel = (ox, oy, kind) => {
      const S = 168, P = k.plot({ x: ox + 61, y: oy + 30, w: S, h: S, xs: [-1, 1], ys: [-1, 1] });
      const cx = ox + 145;
      const region = kind === 'pent'
        ? [PG.segs.map(s => seg(P, s, { cls: 'k-guide' })), poly(P, PG.verts, { cls: 'l20-region-line' })]
        : [ST.segs.map(s => seg(P, s, { cls: 'k-guide' })), poly(P, ST.outline, { cls: 'l20-region-line' })];
      const nl = kind === 'pent' ? 5 : 6;
      const up = ph && kind === 'pent' ? 48 : 0;
      const ry = { i: oy + 426 - up, l: oy + 360 - up, a: oy + 300 - up, o: oy + 248 };
      const sp = kind === 'pent' ? 44 : ph ? 32 : 36;
      const nx = kind === 'pent' ? cx : cx - (ph ? 0 : 16);
      const lx = Array.from({ length: nl }, (_, i) => nx + (i - (nl - 1) / 2) * sp);
      const ix = [-1, 0, 1].map(i => nx + i * 54);
      const ins = ix.map((x, i) => [x, ry.i, i < 2 ? 15 : 11]);
      const lines = lx.map(x => [x, ry.l, 11]);
      const ands = kind === 'pent' ? [[nx, ry.a, 14]] : [[nx - 60, ry.a, 14], [nx + 60, ry.a, 14]];
      const net = [
        ins.flatMap(a => lines.map(b => wire(a, b))),
        lines.flatMap((a, i) => [wire(a, ands[kind === 'pent' ? 0 : Math.floor(i / 3)])]),
        kind === 'pent' ? '' : ands.map(a => wire(a, [nx, ry.o, 14])),
        ins.map((a, i) => (i < 2 ? neuron(a[0], a[1], 15, ['u', { sub: String(i + 1) }]) : constant(a[0], a[1], 11))),
        lines.map(a => neuron(a[0], a[1], 9, null, 'l20-node')),
        ands.map(a => unit(a[0], a[1], 46, 26, ['AND'], 'l20-box', 'l20-in')),
        kind === 'pent'
          ? rich(nx + 30, ry.a + 5, ['Σ − 4'], 'k-num', 'start')
          : [rich(nx - 30, ry.a + 5, ['Σ − 2'], 'k-num', 'start'), rich(nx + 90, ry.a + 5, ['Σ − 2'], 'k-num', 'start'),
            unit(nx, ry.o, 46, 26, ['OR'], 'l20-box', 'l20-in'), rich(nx + 30, ry.o + 5, ['Σ + 1'], 'k-num', 'start')],
        text(nx + (nl - 1) / 2 * sp + 16, ry.l + 4, `${nl} lines`, { anchor: 'start', cls: 'k-tick' }),
      ];
      return [
        text(cx, oy + 16, kind === 'pent' ? 'depth 2: one polytope' : 'depth 3: a union of two', { cls: 'k-name' }),
        rect(P.x0, P.y0, P.w, P.h, { cls: 'k-frame', fill: 'none' }),
        region,
        text(cx, P.y1 + 20, kind === 'pent' ? 'inside all five lines' : `${Math.round(ST.area * 100)}% of the square`, { cls: 'k-tick' }),
        net,
      ];
    };
    return ph ? [panel(15, 0, 'pent'), panel(15, 410, 'star')] : [panel(0, 0, 'pent'), panel(300, 0, 'star')];
  };

  const GR = DATA.growth;
  const growth = L => {
    const ph = L.phone, sl = L.slug;
    const N = ph ? { x: [30, 78, 126, 170], xi: [54, 100, 146], xo: 100, cut: 186, yi: 294, yh: 196, yo: 88 }
      : { x: [36, 92, 148, 204], xi: [62, 120, 178], xo: 120, cut: 236, yi: 294, yh: 196, yo: 88 };
    const em = d => ['(em)', { sup: String(d) }];
    const ins = N.xi.map((x, i) => [x, N.yi, i < 2 ? 15 : 11]);
    const hid = N.x.map((x, i) => [x, N.yh, i < 3 ? 17 : 12]);
    const outN = [N.xo, N.yo, 17];
    const deg = GR.in_degrees;
    const net = [
      ins.flatMap(a => hid.slice(0, 3).map(b => wire(a, b, 'l20-wire-faint'))),
      hid.map(a => wire(a, outN)),
      g({ cls: 'k-muted' }, ins.map((a, i) => (i < 2 ? neuron(a[0], a[1], 15, ['u', { sub: String(i + 1) }]) : constant(a[0], a[1], 11)))),
      hid.map((a, i) => (i < 3 ? neuron(a[0], a[1], 17, [String(deg[i])]) : g({}, rect(a[0] - 12, a[1] - 12, 24, 24, { cls: 'l20-const', rx: 2 }), text(a[0], a[1] + 4.5, '0', { cls: 'l20-in' })))),
      neuron(outN[0], outN[1], 17, [String(deg[4])]),
      hid.map((a, i) => plate(a[0], N.yh + 40, em(deg[i]), 'k-num', 'middle', 44)),
      rich(outN[0] + 26, N.yo + 5, em(deg[4]), 'k-num', 'start'),
      line(14, (N.yh + N.yo) / 2 + 2, N.cut, (N.yh + N.yo) / 2 + 2, { cls: 'l20-cutline' }),
      line(14, (N.yi + N.yh) / 2 + 6, N.cut, (N.yi + N.yh) / 2 + 6, { cls: 'l20-cutline' }),
    ];
    const T = { x: ph ? 196 : 250 };
    const tally = [
      text(T.x, N.yh - 14, 'side by side:', { anchor: 'start', cls: 'k-tick' }),
      rich(T.x, N.yh + 6, ['(em)', { sup: '3+3+3+0' }], 'k-num', 'start'),
      rich(T.x, N.yh + 26, ['= ', ...em(9)], 'k-num', 'start'),
      text(T.x, N.yo - 4, 'one neuron:', { anchor: 'start', cls: 'k-tick' }),
      rich(T.x, N.yo + 16, em(4), 'k-num', 'start'),
      text(T.x, (N.yh + N.yo) / 2 + 6, 'layers in turn', { anchor: 'start', cls: 'k-tick' }),
      rich(14, 30, ['all layers: ', ...em(9), ' · ', ...em(4), ' = ', ...em(GR.E)], 'k-num-accent', 'start'),
      text(14, 50, 'number in a circle: in-degree d', { anchor: 'start', cls: 'k-tick' }),
    ];
    const P = ph ? k.plot({ x: 70, y: 372, w: 220, h: 190, xs: [0, 140], ys: [0, 150] })
      : k.plot({ x: 412, y: 70, w: 172, h: 210, xs: [0, 140], ys: [0, 150] });
    const pts = (ys) => GR.ms.map((m, i) => `${i ? 'L' : 'M'}${r2(P.X(m))} ${r2(P.Y(ys[i]))}`).join('');
    const cross = GR.cross, cy = GR.bound[GR.ms.indexOf(cross)];
    const plot = [
      line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }), line(P.x0, P.y0, P.x0, P.y1, { cls: 'k-axis' }),
      [0, 50, 100, 150].map(v => g({}, rich(P.x0 - 8, P.Y(v) + 4, ['2', { sup: String(v) }], 'k-tick', 'end'), line(P.x0 - 4, P.Y(v), P.x0, P.Y(v), { cls: 'k-axis' }))),
      [0, 50, 100].map(v => text(P.X(v), P.y1 + 18, String(v), { cls: 'k-tick' })),
      text(P.x1, P.y1 + 36, 'm, points', { anchor: 'end', cls: 'k-tick' }),
      text(P.x0, P.y0 - 14, 'labellings, log scale', { anchor: 'start', cls: 'k-tick' }),
      path(pts(GR.two), { cls: 'k-curve' }),
      path(pts(GR.bound), { cls: 'k-curve-soft' }),
      line(P.X(cross), P.Y(cy), P.X(cross), P.y1, { cls: 'k-guide' }),
      circle(P.X(cross), P.Y(cy), 4.5, { cls: 'l20-acc-dot' }),
      plate(P.X(cross), P.y1 - 10, [String(cross)], 'k-num-accent', 'middle'),
      g({}, line(P.x0 + 10, P.y0 + 6, P.x0 + 34, P.y0 + 6, { cls: 'k-curve k-legend-line' }), rich(P.x0 + 40, P.y0 + 10, ['2', { sup: 'm' }], 'k-label', 'start')),
      g({}, line(P.x0 + 10, P.y0 + 26, P.x0 + 34, P.y0 + 26, { cls: 'k-curve-soft k-legend-line' }), rich(P.x0 + 40, P.y0 + 30, em(GR.E), 'k-label', 'start')),
    ];
    return [net, tally, plot];
  };

  const backprop = L => {
    const ph = L.phone, sl = L.slug;
    const R = ph ? { yo: 96, yh: 270, yi: 410, xi: [62, 122, 174], xh: [72, 142, 184], xo: 108, col: 204, fx: 16, bx: 34 }
      : { yo: 96, yh: 216, yi: 330, xi: [96, 200, 300], xh: [124, 252, 330], xo: 188, col: 410, fx: 22, bx: 44 };
    const r = 21, lh = 20;
    const ins = [[R.xi[0], R.yi, r], [R.xi[1], R.yi, r], [R.xi[2], R.yi, 12]];
    const hid = [[R.xh[0], R.yh, r], [R.xh[1], R.yh, r], [R.xh[2], R.yh, 12]];
    const outN = [R.xo, R.yo, r];
    const wl = (a, b, t, dx, s) => plate(a[0] + (b[0] - a[0]) * t + dx, a[1] + (b[1] - a[1]) * t + 4, [s], 'k-num', 'middle');
    const kx = R.fx + (ph ? 86 : 100);
    const base = [
      ins.flatMap(a => hid.slice(0, 2).map(b => wire(a, b))),
      hid.map(a => wire(a, outN)),
      neuron(ins[0][0], ins[0][1], r, ['u', { sub: '1' }]), neuron(ins[1][0], ins[1][1], r, ['u', { sub: '2' }]), constant(ins[2][0], ins[2][1]),
      neuron(hid[0][0], hid[0][1], r, V(1, 1)), neuron(hid[1][0], hid[1][1], r, V(1, 2)), constant(hid[2][0], hid[2][1]),
      neuron(outN[0], outN[1], r, V(2, 1)),
      wl(hid[0], outN, 0.5, -12, f(LG.W1[0], 0)), wl(hid[1], outN, 0.5, 12, f(LG.W1[1], 0)), wl(hid[2], outN, 0.72, 14, f(LG.W1[2], 1)),
      g({}, line(R.fx, 36, R.fx, 14, { cls: 'l20-fwd', 'marker-end': `url(#${sl}-arrow)` }), text(R.fx + 12, 30, 'forward', { anchor: 'start', cls: 'k-tick' })),
      g({}, line(kx, 14, kx, 36, { cls: 'l20-back', 'marker-end': `url(#${sl}-arrow)` }), text(kx + 12, 30, 'blame back', { anchor: 'start', cls: 'k-tick' })),
    ];
    const c = R.col;
    const T = (x, y, parts, cls = 'k-num') => rich(x, y, parts, cls, 'start');
    const fade = (d, ...kids) => g({}, ...kids);
    const draw = (d, pts, cls) => path(pts.map(([x, y], i) => `${i ? 'L' : 'M'}${r2(x)} ${r2(y)}`).join(''), { cls, 'marker-end': `url(#${sl}-arrow)` });
    const yOut = R.yo - 30, yHid = R.yh - 64, yIn = R.yi - 4;
    const s1 = step(1, 'feed the input: u is 0.5 and minus 0.5, the constant is 1, the label y is 1',
      fade(0.2, T(c, yIn, ['u = (0.5, −0.5)']), T(c, yIn + lh, [ph ? 'y = 1' : 'y = 1, constant 1'])));
    const s2 = step(2, 'forward: the hidden inputs a are 1.0 and minus 0.5, outputs 0.7311 and 0.3775',
      fade(1.1,
        draw(1.1, [[R.fx, R.yi - 4], [R.fx, R.yh + 14]], 'l20-fwd'),
        [0, 1].map(i => T(c, yHid + i * lh, ['a', { sub: `1,${i + 1}` }, ` = ${f(LG.a1[i], 1)}`])),
        [0, 1].map(i => T(c, yHid + (2 + i) * lh, ['o', { sub: `1,${i + 1}` }, ` = ${f(LG.o1[i], 4)}`]))));
    const s3 = step(3, `forward: the output input is ${LG.a2}, output ${LG.o2}, loss ${LG.loss}`,
      fade(2,
        draw(2, [[R.fx, R.yh - 14], [R.fx, R.yo + 6]], 'l20-fwd'),
        T(c, yOut, ['a', { sub: '2' }, ` = ${f(LG.a2, 4)}`]),
        T(c, yOut + lh, ['o', { sub: '2' }, ` = ${f(LG.o2, 4)}`]),
        T(c, yOut + 2 * lh, [`loss = ${f(LG.loss, 5)}`])));
    const s4 = step(4, `backward: the top blame is o minus y, ${LG.delta2}`,
      fade(2.9, ph
        ? [T(c, yOut + 3 * lh, ['δ', { sub: '2' }, ' = o', { sub: '2' }, ' − y'], 'k-num'), T(c + 14, yOut + 4 * lh, [`= ${f(LG.delta2, 4)}`], 'k-num')]
        : T(c, yOut + 3 * lh, ['δ', { sub: '2' }, ' = o', { sub: '2' }, ` − y = ${f(LG.delta2, 4)}`], 'k-num')));
    const s5 = step(5, `backward: the hidden blames are ${LG.delta1[0]} and ${LG.delta1[1]}, weight times bend times blame`,
      fade(3.8,
        draw(3.8, [[R.bx, R.yo + 6], [R.bx, R.yh - 14]], 'l20-back'),
        [0, 1].map(i => T(c, yHid + (4 + i) * lh, ['δ', { sub: `1,${i + 1}` }, ` = ${f(LG.delta1[i], 3)}`], 'k-num')),
        ph ? [T(c, yHid + 6 * lh, ['δ', { sub: '1,1' }, ' = 2 · δ', { sub: '2' }], 'k-tick'), T(c + 14, yHid + 7 * lh, [`· ${f(LG.ds2, 4)}`], 'k-tick')]
          : T(c, yHid + 6 * lh, ['δ', { sub: '1,1' }, ' = 2 · δ', { sub: '2' }, ` · ${f(LG.ds2, 4)}`], 'k-tick')));
    const sy = ph ? 468 : 400;
    const prodLines = ph
      ? [['slope of the edge v', { sub: '1,1' }, ' → v', { sub: '2,1' }, ':'], [`${f(LG.delta2, 4)} × ${f(LG.ds2, 4)} × ${f(LG.o1[0], 4)}`], [`= ${f(LG.g1[0], 4)}`]]
      : [['slope of the edge v', { sub: '1,1' }, ' → v', { sub: '2,1' }, `: ${f(LG.delta2, 4)} × ${f(LG.ds2, 4)} × ${f(LG.o1[0], 4)} = ${f(LG.g1[0], 4)}`]];
    const s6 = step(6, `the slope of the weight from v1,1 to the output: blame times bend times output, ${LG.g1[0]}`,
      fade(4.7,
        line(hid[0][0], hid[0][1] - r, outN[0], outN[1] + r, { cls: 'l20-wire-acc' }),
        T(16, sy, ph ? ['slope = δ · σ′(a) · o'] : ['slope = δ · σ′(a) · o, one product per weight'], 'k-tick'),
        prodLines.map((p, i) => T(16, sy + lh + i * lh, p, 'k-num-accent'))));
    const gy = sy + lh + prodLines.length * lh + 10;
    const nums = vals => vals.map(v => f(v, 4).replace(/0+$/, '').replace(/\.$/, '')).join(', ');
    const rows = [[V(2, 1), LG.g1], [V(1, 1), LG.g0[0]], [V(1, 2), LG.g0[1]]];
    const s7 = step(7, 'every slope from one forward and one backward pass',
      fade(5.6, rows.map(([v, vals], i) => g({},
        T(16, gy + i * lh, ['into ', ...v], 'k-label'),
        T(ph ? 92 : 110, gy + i * lh, [nums(vals)], 'k-num')))));
    return [base, s1, s2, s3, s4, s5, s6, s7];
  };

  const forward = L => {
    const ph = L.phone;
    const R = ph ? { yo: 46, yh: 166, yi: 290, xi: [46, 112, 172], xh: [62, 134, 184], xo: 98, col: 206 }
      : { yo: 46, yh: 166, yi: 290, xi: [96, 200, 300], xh: [124, 252, 330], xo: 188, col: 410 };
    const r = 21, lh = 20, c = R.col;
    const ins = [[R.xi[0], R.yi, r], [R.xi[1], R.yi, r], [R.xi[2], R.yi, 12]];
    const hid = [[R.xh[0], R.yh, r], [R.xh[1], R.yh, r], [R.xh[2], R.yh, 12]];
    const outN = [R.xo, R.yo, r];
    const wl = (a, b, t, dx, s) => plate(a[0] + (b[0] - a[0]) * t + dx, a[1] + (b[1] - a[1]) * t + 4, [s], 'k-num', 'middle');
    const T = (x, y, parts, cls = 'k-num') => rich(x, y, parts, cls, 'start');
    const wy = R.yi + 56;
    return [
      ins.flatMap(a => hid.slice(0, 2).map(b => wire(a, b))),
      hid.map((a, i) => wire(a, outN, i === 0 ? 'l20-wire-acc' : 'l20-wire')),
      neuron(ins[0][0], ins[0][1], r, ['u', { sub: '1' }]), neuron(ins[1][0], ins[1][1], r, ['u', { sub: '2' }]), constant(ins[2][0], ins[2][1]),
      neuron(hid[0][0], hid[0][1], r, V(1, 1)), neuron(hid[1][0], hid[1][1], r, V(1, 2)), constant(hid[2][0], hid[2][1]),
      neuron(outN[0], outN[1], r, V(2, 1)),
      wl(hid[0], outN, 0.5, -12, f(LG.W1[0], 0)), wl(hid[1], outN, 0.5, 12, f(LG.W1[1], 0)), wl(hid[2], outN, 0.72, 14, f(LG.W1[2], 1)),
      T(c, R.yo - 10, ['o', { sub: '2' }, ` = ${f(LG.o2, 4)}`]),
      T(c, R.yo - 10 + lh, ['label y = 1']),
      T(c, R.yo - 10 + 2 * lh, [`loss ${f(LG.loss, 5)}`]),
      [0, 1].map(i => T(c, R.yh - 6 + i * lh, ['o', { sub: `1,${i + 1}` }, ` = ${f(LG.o1[i], 4)}`])),
      T(c, R.yi - 6, ['u', { sub: '1' }, ' = 0.5']),
      T(c, R.yi - 6 + lh, ['u', { sub: '2' }, ' = −0.5']),
      rich(16, wy, ['weights from u', { sub: '1' }, ', u', { sub: '2' }, ', constant'], 'k-label', 'start'),
      rich(16, wy + lh, ['into v', { sub: '1,1' }, ':  1, −1, 0'], 'k-num', 'start'),
      rich(16, wy + 2 * lh, ['into v', { sub: '1,2' }, ':  0.5, 0.5, −0.5'], 'k-num', 'start'),
    ];
  };

  const css = [
    '.k-fig .l20-sub { font-size: var(--text-fig); }',
    '.k-fig .l20-bad { fill: var(--accent-ink); font-weight: var(--weight-medium); }',
    '.k-fig .l20-in { font-family: var(--font-mono); font-size: var(--text-fig); fill: var(--ink); text-anchor: middle; }',
    '.k-fig .l20-in-hot { font-family: var(--font-mono); font-size: var(--text-fig); fill: var(--accent-ink); text-anchor: middle; font-weight: var(--weight-medium); }',
    '.k-fig .l20-node { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l20-node-hot { fill: var(--paper); stroke: var(--accent); stroke-width: var(--line-mark); }',
    '.k-fig .l20-const { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 3 2; }',
    '.k-fig .l20-box { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l20-box-off { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-hair); stroke-dasharray: 3 3; }',
    '.k-fig .l20-box-acc { fill: var(--accent-soft); stroke: var(--accent); stroke-width: var(--line-mark); }',
    '.k-fig .l20-wire { stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l20-wire-faint { stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l20-wire-hot { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l20-wire-acc { stroke: var(--accent); stroke-width: var(--line-mark); }',
    '.k-fig .l20-region { fill: var(--paper-2); stroke: none; }',
    '.k-fig .l20-region-line { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-strong); stroke-linejoin: round; }',
    '.k-fig .l20-cut { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l20-cutline { stroke: var(--ink-soft); stroke-width: var(--line-hair); stroke-dasharray: 6 4; }',
    '.k-fig .l20-tag { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-hair); }',
    '.k-fig .l20-dot { fill: var(--ink); }',
    '.k-fig .l20-hollow { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l20-acc-dot { fill: var(--accent); }',
    '.k-fig .l20-normal { stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l20-tip { fill: var(--ink-soft); stroke: none; }',
    '.k-fig .l20-fwd { stroke: var(--ink-soft); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l20-back { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 4 3; fill: none; }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0, notes) => ({
    ...(notes ? { notes } : {}), name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 20 · neural networks', css, body: (kk, L) => body(L),
  });

  const msgs = H.messages.filter(m => !(m.u[0] === 0.5 && m.u[1] === 0.5)).map(m => `(${m.u.map(v => f(v, 1)).join(', ')}): ${m.features.map(bit).join(' ')}`).join('; ');
  return [
    fig('hidden-features', [354, 720], 'Three lines, one AND',
      `Left, the square of raw signals, send time u1 across and length u2 up, each from −1 to 1, with the junk triangle shaded. Its three sides are drawn as lines numbered 1 to 3, each with a small arrow pointing to the side where its feature is 1. Five messages are dots, with their three features in the order of the sides: ${msgs}. The three inside the triangle are filled; the two outside are hollow and carry their features, the failed one marked. Right, the network: u1, u2 and a constant 1 feed three feature neurons named side 1, side 2 and side 3; those and a second constant feed one output neuron, AND, which computes sign(Σ − 2).`,
      'Each feature neuron answers 1 on the arrow side of its line. The output says junk only when all three answer 1, which happens exactly inside the triangle.',
      hiddenFeatures),
    fig('layered-graph', [326, 740], 'A layered graph, and one neuron inside it',
      `Left, a network in three layers drawn bottom to top: V0 holds v0,1, v0,2 and a constant; V1 holds v1,1, v1,2 and a constant with no edges in; V2 holds v2,1. Every neuron of one layer feeds every non-constant neuron of the next. Depth 2, size 7, width 3. Right, neuron v1,1 opened up with the small network's numbers: the outputs below it, o0,1 = 0.5, o0,2 = −0.5 and o0,3 = 1, travel along wires with weights 1.0, −1.0 and 0.0 into a sum, a1,1 = 1.0, then through σ to give o1,1 = σ(1.0) = ${f(LG.o1[0], 4)}, which goes up to v2,1.`,
      'Every neuron does the same two things: add up the outputs wired into it, each times its weight, then apply σ. A constant neuron has no edges in and always outputs 1.',
      layered),
    fig('forward', [400, 400], 'Run it forward first',
      `The small sigmoid network with its values on the message u = (0.5, −0.5), label y = 1. Weights into v1,1 are 1, −1 and 0, into v1,2 they are 0.5, 0.5 and −0.5, and into the output 2, −1 and 0.5. The hidden outputs are ${f(LG.o1[0], 4)} and ${f(LG.o1[1], 4)}, the output is ${f(LG.o2, 4)}, and the loss is ${f(LG.loss, 5)}. The edge from v1,1 to the output, weight 2, is marked.`,
      'Every value, filled in from the bottom up. The marked edge is the first weight to turn.',
      forward),
    fig('boolean-depth-two', [384, 470], 'One detector per junk input',
      `The depth 2 construction for n = 3. At the bottom, inputs x1, x2, x3 and a constant. In the middle, eight detectors, one per input of the cube, named by their signs, plus a constant. A function f labels three inputs +1: ${B.plus.map(pm).join(', ')}. Their detectors are solid, with weights equal to the input's signs and −2 on the constant; the other five are faint, every weight 0. The three solid detectors and the constant feed the output neuron, OR, which computes sign(Σ + 2). Shown on the input (1, −1, 1): only its detector fires, and the output is 1.`,
      'A solid detector fires on its own input and nowhere else; the OR says 1 when any of them fires. Change f and only the weights change, never the wiring.',
      boolean),
    fig('polytopes', [452, 864], 'One polytope, then a union of two',
      `Left, a regular pentagon drawn inside the square of raw signals as the region inside five lines, and below it a depth 2 network: u1, u2 and a constant feed five line neurons, which feed one AND neuron computing sign(Σ − 4). Right, the six-pointed region made of the triangle and its mirror image through the centre, inside six lines, covering ${Math.round(ST.area * 100)}% of the square, with a depth 3 network below: six line neurons, two AND neurons each over three lines computing sign(Σ − 2), and an OR output computing sign(Σ + 1).`,
      'One AND over k lines carves a convex polytope with k sides. A second layer of ANDs and an OR on top carves a union of polytopes.',
      polytopes),
    fig('growth-layers', [338, 620], 'Counts multiply, exponents add',
      `Left, the triangle architecture bottom to top, inputs faint. Each neuron shows its in-degree: 3, 3, 3 for the feature neurons, 0 for the constant, 4 for the output. Under each, its bound (em) to the power d. Dashed lines cut the network into layers. Side by side, the bounds of layer 1 multiply to (em) to the 3 + 3 + 3 + 0 = (em) to the 9; the output gives (em) to the 4; in turn, the layers multiply to (em) to the 13. Right, a plot on a log scale of 2 to the m and (em) to the 13 against m from 0 to 140; the lines cross at m = ${GR.cross}, past which (em) to the 13 is below 2 to the m.`,
      `Each neuron contributes (em) to the power of its in-degree, so the exponents add up to |E| = 13. Past m = ${GR.cross}, 2 to the m labellings would need more than the network can produce.`,
      growth),
    fig('backprop', [500, 640], 'Forward for values, backward for blame',
      `The small sigmoid network: u1, u2 and a constant feed v1,1 and v1,2; those and a constant feed v2,1 with weights 2, −1 and 0.5. In order: the input u = (0.5, −0.5) with label y = 1; forward, a1,1 = 1.0, a1,2 = −0.5, o1,1 = ${f(LG.o1[0], 4)}, o1,2 = ${f(LG.o1[1], 4)}; then a2 = ${f(LG.a2, 4)}, o2 = ${f(LG.o2, 4)}, loss ${f(LG.loss, 5)}; backward, δ2 = o2 − y = ${f(LG.delta2, 4)}, then δ1,1 = ${f(LG.delta1[0], 3)} and δ1,2 = ${f(LG.delta1[1], 3)}, where δ1,1 = 2 · δ2 · ${f(LG.ds2, 4)}; the edge from v1,1 to v2,1 is marked and its slope is ${f(LG.delta2, 4)} × ${f(LG.ds2, 4)} × ${f(LG.o1[0], 4)} = ${f(LG.g1[0], 4)}; finally all nine slopes: into v2,1 ${LG.g1.join(', ')}; into v1,1 ${LG.g0[0].join(', ')}; into v1,2 ${LG.g0[1].join(', ')}.`,
      'The forward pass fills in every a and o from the bottom up; the backward pass hands the blame δ down. Each slope is then one product of three numbers.',
      backprop, 7, [
        'Feed in the message and its label.',
        'Forward: each hidden neuron weighs, adds and applies the sigmoid.',
        'Forward: the output does the same, and you read off the loss.',
        'Backward: the output’s blame is the output minus the label.',
        'Backward: each hidden blame is that blame carried down its wire.',
        'One weight’s slope is blame times bend times wire value.',
        'The same product for all nine weights.',
      ]),
  ];
};
