export default k => {
  const { g, line, path, rect, circle, text, masked, arrow, plot, axes, curve, range, fmt } = k;

  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${parts.map(p => (typeof p === 'string' ? p : `<tspan class="l3-sub" baseline-shift="-20%">${p.sub}</tspan>`)).join('')}</text>`;

  const MSG = range(0, 15).map(i => i.toString(2).padStart(4, '0'));
  const eta = m => (m[0] === '1' ? 0.9 : m[1] === '1' && m[2] === '1' ? 0.7 : 0.1);
  const GROUPS = [
    { from: 0, to: 5, name: 'everything else', short: 'everything else', eta: 0.1 },
    { from: 6, to: 7, name: 'newsletter', short: 'newsletter', eta: 0.7 },
    { from: 8, to: 15, name: '"FREE"', short: '"FREE"', eta: 0.9 },
  ];
  const groupOf = i => GROUPS.findIndex(G => i >= G.from && i <= G.to);
  const isNews = i => groupOf(i) === 1;

  const gammaBins = (theta, n = 20, width = 0.025) => range(0, n - 1).map(b => {
    const f = r => r * r * Math.exp(-r / theta) / (2 * theta ** 3);
    const lo = b * width, steps = 50;
    let s = 0;
    for (let i = 0; i < steps; i++) s += f(lo + width * (i + 0.5) / steps);
    return s * width / steps;
  });
  const EPS = 0.25;

  const pac = L => {
    const ph = L.phone;
    const hatch = `url(#${L.slug}-hatch)`;
    const panel = (P, bins, title, titleY, note, yTitle = 'share of training sequences') => {
      const bw = P.w / bins.length;
      const out = [text(P.x0, titleY, title, { anchor: 'start', cls: 'k-name' }),
        axes(P, { xTicks: [[0, '0'], [EPS, 'ε']], xTitle: 'true risk of A(S)', yTitle })];
      bins.forEach((v, b) => {
        if (P.Y(0) - P.Y(v) < 0.5) return;
        const tail = b * 0.025 >= EPS - 1e-9;
        out.push(rect(P.X(b * 0.025) + 0.5, P.Y(v), bw - 1, P.Y(0) - P.Y(v), tail ? { fill: hatch, cls: 'k-bar-hatch' } : { cls: 'l3-bin' }));
      });
      out.push(line(P.X(EPS), P.y0 + 32, P.X(EPS), P.y1, { cls: 'k-edge' }));
      out.push(note(P));
      return g({}, out);
    };
    const W = ph ? { x: 40, w: 264 } : { x: 56, w: 300 };
    const A = plot({ x: W.x, y: ph ? 76 : 76, w: W.w, h: ph ? 150 : 180, xs: [0, 0.5], ys: [0, 0.24] });
    const B = ph ? plot({ x: 40, y: 330, w: 264, h: 150, xs: [0, 0.5], ys: [0, 0.24] })
      : plot({ x: 404, y: 76, w: 180, h: 180, xs: [0, 0.5], ys: [0, 0.24] });
    const noteA = P => g({},
      text(P.x0 + 4, P.y0 + 6, 'approximately correct:', { anchor: 'start', cls: 'k-label' }),
      text(P.x0 + 4, P.y0 + 22, 'true risk at most ε', { anchor: 'start', cls: 'k-tick' }),
      (ph ? ['shaded tail,', 'probability', 'at most δ'] : ['shaded tail:', 'probability at most δ']).map((s, i, a) =>
        text(P.X(0.29), P.Y(0.105) + 16 * (i - a.length + 2), s, { anchor: 'start', cls: 'k-num-accent' })),
      arrow(L.slug, [[P.X(0.2875), P.Y(0.105) + 26], [P.X(0.2875), P.Y(0.0144) - 6]], { tone: 'accent' }));
    const noteB = P => g({},
      text(P.X(0.29), P.Y(0.105), 'thinner tail', { anchor: 'start', cls: 'k-num-accent' }),
      arrow(L.slug, [[P.X(0.2625), P.Y(0.105) + 10], [P.X(0.2625), P.Y(0.0051) - 6]], { tone: 'accent' }));
    const foot = ph ? 570 : 332, ky2 = ph ? foot + 24 : foot;
    return [
      panel(A, gammaBins(0.045), 'm examples', ph ? 30 : 30, noteA),
      panel(B, gammaBins(0.03), 'more examples', ph ? 284 : 30, noteB, ph ? 'share of training sequences' : 'same axes'),
      text(ph ? 16 : 56, foot, 'schematic: shapes, not data', { anchor: 'start', cls: 'k-tick' }),
      g({}, line(ph ? 22 : 400, ky2 + 2, ph ? 22 : 400, ky2 - 12, { cls: 'k-edge' }),
        text(ph ? 32 : 410, ky2, 'dashed: ε, chosen by you', { anchor: 'start', cls: 'k-tick' })),
    ];
  };

  const barsLayout = ph => {
    if (ph) {
      const x0 = 64, len = 232, rh = 14, pitch = 18;
      let y = 70;
      const rows = [], tints = [];
      GROUPS.forEach((G, gi) => {
        const top = y;
        y += 22;
        for (let i = G.from; i <= G.to; i++) { rows[i] = { y }; y += pitch; }
        tints.push({ gi, x: 8, y: top, w: 304, h: y - top + 2 });
        y += 10;
      });
      return { ph, x0, len, rh, rows, tints, end: y };
    }
    const x0 = 44, pitch = 33, bw = 29, gap = 8, y0 = 84, h = 220;
    const cols = MSG.map((_, i) => ({ x: x0 + i * pitch + groupOf(i) * gap }));
    const tints = GROUPS.map((G, gi) => ({ gi, x: cols[G.from].x - 4, y: 40, w: cols[G.to].x + bw + 4 - (cols[G.from].x - 4), h: y0 + h - 40 + 4 }));
    return { ph, x0, pitch, bw, y0, h, cols, tints };
  };

  const stackedBar = (Lay, i, mode, slug) => {
    const e = eta(MSG[i]);
    const err = mode === 'bayes' ? (e >= 0.5 ? 'keep' : 'junk') : null;
    const hatch = `url(#${slug}-hatch)`;
    const part = (which, x, y, w, h) => rect(x, y, w, h, err === which ? { fill: hatch, cls: 'k-bar-hatch' } : { cls: which === 'junk' ? 'l3-junk' : 'l3-keep' });
    if (Lay.ph) {
      const { y } = Lay.rows[i], jl = Lay.len * e;
      return g({},
        text(Lay.x0 - 8, y + 11, MSG[i], { anchor: 'end', cls: 'k-label' }),
        part('junk', Lay.x0, y, jl, Lay.rh), part('keep', Lay.x0 + jl, y, Lay.len - jl, Lay.rh));
    }
    const { x } = Lay.cols[i], base = Lay.y0 + Lay.h, jh = Lay.h * e;
    return g({},
      part('keep', x, Lay.y0, Lay.bw, Lay.h - jh), part('junk', x, base - jh, Lay.bw, jh),
      text(x + Lay.bw / 2, base + 18, MSG[i], { cls: 'l3-msg' }));
  };

  const tintsAndNames = Lay => Lay.tints.map(t => {
    const G = GROUPS[t.gi];
    if (Lay.ph) return g({}, rect(t.x, t.y, t.w, t.h, { cls: 'l3-tint', rx: 4 }),
      text(16, t.y + 15, G.short, { anchor: 'start', cls: 'l3-gname' }),
      text(304, t.y + 15, `η = ${G.eta}`, { anchor: 'end', cls: 'k-num' }));
    return g({}, rect(t.x, t.y, t.w, t.h, { cls: 'l3-tint', rx: 4 }),
      text(t.x + t.w / 2, t.y + 26, `η = ${G.eta}`, { cls: 'k-num' }),
      text(t.x + t.w / 2, Lay.y0 + Lay.h + 42, G.name, { cls: 'l3-gname' }));
  });

  const keyItem = (x, y, mark, label) => g({}, mark, text(x + 30, y + 4, label, { anchor: 'start', cls: 'k-label' }));
  const swatch = (x, y, o) => rect(x, y - 7, 20, 14, o);

  const joint = L => {
    const ph = L.phone, Lay = barsLayout(ph);
    const bars = MSG.map((_, i) => stackedBar(Lay, i, 'joint', L.slug));
    if (ph) {
      const ky = Lay.end + 12;
      return [
        text(Lay.x0, 24, '0', { cls: 'k-tick' }), text(Lay.x0 + Lay.len / 2, 24, '0.5', { cls: 'k-tick' }), text(Lay.x0 + Lay.len, 24, '1', { cls: 'k-tick' }),
        line(Lay.x0, 32, Lay.x0 + Lay.len, 32, { cls: 'k-axis' }),
        text(Lay.x0, 52, 'share labelled junk, η', { anchor: 'start', cls: 'k-tick' }),
        tintsAndNames(Lay), bars,
        keyItem(16, ky, swatch(16, ky, { cls: 'l3-junk' }), 'junk'),
        keyItem(112, ky, swatch(112, ky, { cls: 'l3-keep' }), 'keep'),
        text(16, ky + 32, 'length: conditional, how it is labelled', { anchor: 'start', cls: 'k-tick' }),
        text(16, ky + 52, 'rows: marginal, how often a message', { anchor: 'start', cls: 'k-tick' }),
        text(16, ky + 70, 'arrives, 1/16 each', { anchor: 'start', cls: 'k-tick' }),
      ];
    }
    const base = Lay.y0 + Lay.h, ky = base + 80;
    return [
      tintsAndNames(Lay),
      line(Lay.x0 - 12, base, Lay.cols[15].x + Lay.bw + 8, base, { cls: 'k-axis' }),
      text(Lay.x0 - 14, base + 4, '0', { anchor: 'end', cls: 'k-tick' }),
      text(Lay.x0 - 14, Lay.y0 + Lay.h / 2 + 4, '0.5', { anchor: 'end', cls: 'k-tick' }),
      text(Lay.x0 - 14, Lay.y0 + 4, '1', { anchor: 'end', cls: 'k-tick' }),
      bars,
      keyItem(44, ky, swatch(44, ky, { cls: 'l3-junk' }), 'junk'),
      keyItem(140, ky, swatch(140, ky, { cls: 'l3-keep' }), 'keep'),
      text(44, ky + 32, 'height: conditional, how a message is labelled (junk share η)', { anchor: 'start', cls: 'k-tick' }),
      text(44, ky + 52, 'width: marginal, how often a message arrives (1/16 each)', { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const bayes = L => {
    const ph = L.phone, Lay = barsLayout(ph);
    const bars = MSG.map((_, i) => stackedBar(Lay, i, 'bayes', L.slug));
    const hatchKey = (x, y) => swatch(x, y, { fill: `url(#${L.slug}-hatch)`, cls: 'k-bar-hatch' });
    const hfKey = (x, y) => rect(x, y - 7, 20, 14, { cls: 'l3-hf' });
    if (ph) {
      const half = Lay.x0 + Lay.len / 2;
      const hf = MSG.map((_, i) => (isNews(i) ? rect(Lay.x0 - 2, Lay.rows[i].y - 2, Lay.len * eta(MSG[i]) + 4, Lay.rh + 4, { cls: 'l3-hf' }) : ''));
      const ky = Lay.end + 12;
      return [
        text(Lay.x0, 24, '0', { cls: 'k-tick' }), text(half, 24, '1/2', { cls: 'k-tick' }), text(Lay.x0 + Lay.len, 24, '1', { cls: 'k-tick' }),
        line(Lay.x0, 32, Lay.x0 + Lay.len, 32, { cls: 'k-axis' }),
        text(Lay.x0, 52, 'share labelled junk, η', { anchor: 'start', cls: 'k-tick' }),
        tintsAndNames(Lay), bars, hf,
        line(half, 60, half, Lay.end - 8, { cls: 'l3-half' }),
        keyItem(16, ky, hatchKey(16, ky), 'Bayes risk: hatched area 0.125'),
        g({}, hfKey(16, ky + 26), rich(46, ky + 30, ['h', { sub: 'F' }, ' says keep: error 0.7, not 0.3'], 'k-label')),
        text(16, ky + 58, 'extra 2 · 0.4/16 = 0.05:', { anchor: 'start', cls: 'k-num-accent' }),
        text(16, ky + 76, 'the price of the one-feature bias', { anchor: 'start', cls: 'k-num-accent' }),
        text(16, ky + 102, 'dashed line: 1/2; junk is the', { anchor: 'start', cls: 'k-tick' }),
        text(16, ky + 120, 'left part of each row, keep the right', { anchor: 'start', cls: 'k-tick' }),
      ];
    }
    const base = Lay.y0 + Lay.h, half = Lay.y0 + Lay.h / 2, ky = base + 80;
    const hf = MSG.map((_, i) => (isNews(i) ? rect(Lay.cols[i].x - 2, base - Lay.h * eta(MSG[i]) - 2, Lay.bw + 4, Lay.h * eta(MSG[i]) + 2, { cls: 'l3-hf' }) : ''));
    return [
      tintsAndNames(Lay),
      line(Lay.x0 - 12, base, Lay.cols[15].x + Lay.bw + 8, base, { cls: 'k-axis' }),
      text(Lay.x0 - 14, base + 4, '0', { anchor: 'end', cls: 'k-tick' }),
      text(Lay.x0 - 14, half + 4, '1/2', { anchor: 'end', cls: 'k-tick' }),
      text(Lay.x0 - 14, Lay.y0 + 4, '1', { anchor: 'end', cls: 'k-tick' }),
      bars, hf,
      line(Lay.x0 - 8, half, Lay.cols[15].x + Lay.bw + 4, half, { cls: 'l3-half' }),
      keyItem(44, ky, hatchKey(44, ky), 'the part the Bayes optimal predictor gets wrong: total area 0.125'),
      g({}, hfKey(44, ky + 26), rich(74, ky + 30, ['h', { sub: 'F' }, ' says keep to the newsletters: error 0.7 each, not 0.3'], 'k-label')),
      text(44, ky + 56, 'extra area 2 · 0.4/16 = 0.05: the price of the one-feature bias', { anchor: 'start', cls: 'k-num-accent' }),
      text(44, ky + 80, 'junk at the bottom of each bar, keep on top; dashed line at 1/2', { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const ladder = L => {
    const ph = L.phone;
    const Y = r => 400 - 680 * r;
    const ax = ph ? 164 : 260, mEnd = ph ? 204 : 372, bx = ph ? 212 : 384, tx = ph ? 222 : 398;
    const hatch = `url(#${L.slug}-hatch)`;
    const mark = (r, cls, parts) => g({}, line(ax - 6, Y(r), mEnd, Y(r), { cls }), rich(ax - 12, Y(r) + 4, parts, cls === 'l3-mark-faint' ? 'k-tick' : 'k-num', 'end'));
    const bracket = (r0, r1, cls, lines, tcls) => g({},
      path(`M${bx - 6} ${Y(r1) + 1}L${bx} ${Y(r1) + 1}L${bx} ${Y(r0) - 1}L${bx - 6} ${Y(r0) - 1}`, { cls }),
      lines.map((s, i) => text(tx, (Y(r0) + Y(r1)) / 2 + 4 + (i - (lines.length - 1) / 2) * 15, s, { anchor: 'start', cls: tcls })));
    return [
      rect(ax, Y(0.125), mEnd - ax, Y(0) - Y(0.125), { fill: hatch, cls: 'k-bar-hatch' }),
      rect(ax, Y(0.225), mEnd - ax, Y(0.175) - Y(0.225), { cls: 'k-band' }),
      line(ax, Y(0.5) - 16, ax, Y(0), { cls: 'k-axis' }),
      text(ax, Y(0.5) - 26, 'true risk', { cls: 'k-tick' }),
      text(ax - 12, Y(0) + 4, '0', { anchor: 'end', cls: 'k-tick' }),
      mark(0.5, 'l3-mark-faint', ['h', { sub: 'N' }, '  0.5']),
      mark(0.425, 'l3-mark-faint', ph ? ['h', { sub: 'L' }, ', h', { sub: 'U' }, '  0.425'] : ['h', { sub: 'L' }, ' and h', { sub: 'U' }, '  0.425']),
      mark(0.225, 'l3-mark-input', [ph ? 'ceiling  0.225' : 'agnostic ceiling  0.225']),
      mark(0.175, 'l3-mark', ph ? ['best, h', { sub: 'F' }, '  0.175'] : ['best in the class, h', { sub: 'F' }, '  0.175']),
      mark(0.125, 'l3-mark', ['Bayes risk  0.125']),
      bracket(0.175, 0.225, 'l3-br-input', ph ? ['ε = 0.05,', 'allowed'] : ['ε = 0.05: what the', 'learner is allowed'], 'k-num-input'),
      bracket(0.125, 0.175, 'l3-br-accent', ph ? ['price of', 'the bias'] : ['price of the bias:', 'more examples do not close it'], 'k-num-accent'),
      bracket(0, 0.125, 'l3-br', ph ? ['no', 'hypothesis', 'gets here'] : ['unreachable for', 'every hypothesis'], 'k-label'),
    ];
  };

  const losses = L => {
    const ph = L.phone;
    const D = ph ? { inX: 88, a0: 94, bx: 120, bw: 52, oX: 190, by: 40 } : { inX: 96, a0: 104, bx: 140, bw: 64, oX: 228, by: 56 };
    const bh = 80, mid = D.by + bh / 2, ox = D.bx + D.bw;
    const iy = ph ? 176 : 180;
    const diagram = [
      arrow(L.slug, [[D.a0, mid - 20], [D.bx - 2, mid - 20]]),
      arrow(L.slug, [[D.a0, mid + 20], [D.bx - 2, mid + 20]]),
      arrow(L.slug, [[ox, mid], [D.oX - 6, mid]]),
      text(D.inX, mid - 16, 'h', { anchor: 'end', cls: 'k-math' }),
      text(D.inX, mid + 25, 'z = (x, y)', { anchor: 'end', cls: 'k-math' }),
      rect(D.bx, D.by, D.bw, bh, { cls: 'k-mask-box', rx: 6 }), rect(D.bx, D.by, D.bw, bh, { cls: 'k-box', rx: 6 }),
      text(D.bx + D.bw / 2, mid + 7, 'ℓ', { cls: 'l3-ell' }),
      text(D.oX, mid + 6, 'ℓ(h, z) ≥ 0', { anchor: 'start', cls: 'k-math' }),
      text(D.bx + D.bw / 2, D.by + bh + 22, 'loss function', { cls: 'k-tick' }),
      text(ph ? 16 : 24, iy, 'two instances', { anchor: 'start', cls: 'k-tick' }),
      text(ph ? 16 : 24, iy + 26, '0-1 loss', { anchor: 'start', cls: 'k-name' }),
      text(ph ? 16 : 24, iy + 46, '1 if h(x) ≠ y, else 0', { anchor: 'start', cls: 'k-label' }),
      text(ph ? 16 : 24, iy + 74, 'square loss', { anchor: 'start', cls: 'k-name' }),
      text(ph ? 16 : 24, iy + 94, '(h(x) − y)²', { anchor: 'start', cls: 'k-label' }),
    ];
    const P = ph ? plot({ x: 56, y: 356, w: 240, h: 170, xs: [-0.06, 1.06], ys: [-0.08, 1.12] }) : plot({ x: 380, y: 76, w: 196, h: 180, xs: [-0.06, 1.06], ys: [-0.08, 1.12] });
    const sq = (x, y) => rect(x - 5, y - 5, 10, 10, { cls: 'l3-sq01' });
    const ky = P.y1 + 62;
    const chart = [
      text(P.x0 + P.w / 2, P.y0 - 40, 'one example with label y = 1', { cls: 'k-name' }),
      axes(P, { xTicks: [[0, '0'], [0.5, '0.5'], [1, '1']], yTicks: [[0, '0'], [0.5, '0.5'], [1, '1']], xTitle: "c, the hypothesis's answer", yTitle: 'loss' }),
      curve(P, c => (1 - c) ** 2, { cls: 'k-curve', from: 0, to: 1 }),
      circle(P.X(0), P.Y(1), 9, { cls: 'l3-agree' }), circle(P.X(1), P.Y(0), 9, { cls: 'l3-agree' }),
      sq(P.X(0), P.Y(1)), sq(P.X(1), P.Y(0)),
      text(P.X(0.36), P.Y(0.86), 'at 0 and 1 the', { anchor: 'start', cls: 'k-num-accent' }),
      text(P.X(0.36), P.Y(0.86) + 16, 'two losses agree', { anchor: 'start', cls: 'k-num-accent' }),
      g({}, line(P.x0, ky - 1, P.x0 + 24, ky - 1, { cls: 'k-curve k-legend-line' }), text(P.x0 + 32, ky + 3, 'square loss (1 − c)²', { anchor: 'start', cls: 'k-label' })),
      g({}, sq(P.x0 + 12, ky + 21), text(P.x0 + 32, ky + 25, '0-1 loss at c = 0 and 1', { anchor: 'start', cls: 'k-label' })),
    ];
    return [diagram, chart];
  };

  const css = [
    '.k-fig .l3-sub { font-size: var(--text-fig); }',
    '.k-fig .l3-bin { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l3-junk { fill: var(--ink); }',
    '.k-fig .l3-keep { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-hair); }',
    '.k-fig .l3-tint { fill: var(--paper-2); }',
    '.k-fig .l3-msg { font-family: var(--font-mono); font-size: var(--text-fig); fill: var(--ink-soft); }',
    '.k-fig .l3-gname { font-family: var(--font-ui); font-weight: var(--weight-bold); font-size: var(--text-micro); fill: var(--ink); }',
    '.k-fig .l3-half { stroke: var(--ink); stroke-width: var(--line-strong); stroke-dasharray: 6 4; }',
    '.k-fig .l3-hf { fill: none; stroke: var(--accent); stroke-width: 2; stroke-dasharray: 5 3; }',
    '.k-fig .l3-mark { stroke: var(--ink); stroke-width: 2; }',
    '.k-fig .l3-mark-input { stroke: var(--input); stroke-width: 2; stroke-dasharray: 6 4; }',
    '.k-fig .l3-mark-faint { stroke: var(--ink-soft); stroke-width: var(--line-hair); stroke-dasharray: 3 3; }',
    '.k-fig .l3-br { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l3-br-accent { fill: none; stroke: var(--accent); stroke-width: 2; }',
    '.k-fig .l3-br-input { fill: none; stroke: var(--input); stroke-width: 2; }',
    '.k-fig .l3-ell { font-family: var(--font-math); font-style: italic; font-size: var(--text-fig-math); fill: var(--ink); }',
    '.k-fig .l3-sq01 { fill: var(--paper); stroke: var(--ink); stroke-width: 2; }',
    '.k-fig .l3-agree { fill: none; stroke: var(--accent); stroke-width: 2; }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps: 0,
    eyebrow: 'Lesson 3 · a formal learning model', css, body: (kk, L) => body(L),
  });

  return [
    fig('pac', [344, 608], 'The PAC promise as a picture',
      'Schematic histograms of the true risk of the returned hypothesis over many training sequences: most of the mass lies left of the accuracy ε, the shaded tail right of ε has probability at most δ, and with more examples the histogram moves left and the tail thins.',
      'Each bar counts training sequences by the true risk of the hypothesis the learner returns. The sample complexity is how many examples make the shaded tail at most δ, for every distribution. Schematic: the shapes are illustrative, not data.',
      pac),
    fig('joint', [452, 552], 'The noisy mail room as a joint distribution',
      'The 16 messages as bars of equal width, each split into a junk share η and a keep share 1 minus η: 0.1 for the six ordinary messages, 0.7 for the newsletters 0110 and 0111, 0.9 for the eight FREE messages.',
      'Every message arrives equally often, 1/16 each: that is the marginal. Each bar is split by how labellers label it: that is the conditional, η for junk.',
      joint),
    fig('bayes', [476, 602], 'What the Bayes optimal predictor gets wrong',
      'The noisy mail room bars with a dashed line at one half; on each bar the smaller share, the label the Bayes optimal predictor does not choose, is hatched, totalling 0.125; on the two newsletter bars the one-feature hypothesis h F says keep and errs on the larger 0.7 share, an extra 0.05.',
      'The Bayes optimal predictor picks the larger share of every bar, so it is wrong only on the hatched smaller share: 0.125 in total. The best one-feature hypothesis says keep to the newsletters and pays 0.7 there instead of 0.3.',
      bayes),
    fig('ladder', [424, 424], 'Three numbers on one true-risk axis',
      'A vertical true-risk axis: below the Bayes risk 0.125 is unreachable; the best one-feature hypothesis h F sits at 0.175, the price of the bias; the agnostic ceiling 0.225 adds ε = 0.05; h L and h U sit at 0.425 and h N at 0.5.',
      'No hypothesis goes below the Bayes risk. The class cannot go below its best member, 0.175. The agnostic promise allows the learner ε = 0.05 above that, up to 0.225.',
      ladder),
    fig('losses', [356, 624], 'A loss function and two of its instances',
      'A loss function takes a hypothesis h and an example z and returns a non-negative cost; its instances are the 0-1 loss and the square loss; for a label y = 1 the square loss (1 minus c) squared falls from 1 at c = 0 to 0 at c = 1, and the 0-1 loss, two points at c = 0 and c = 1, agrees with it there.',
      'A loss function prices one hypothesis on one example. For a label 1, the square loss and the 0-1 loss give the same cost when the answer is 0 or 1; they part ways only for answers in between.',
      losses),
  ];
};
