export default k => {
  const { g, line, path, rect, circle, text, step, plot, arrow } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(p => (typeof p === 'string' ? esc(p)
      : p.sub ? `<tspan class="l13a-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
        : `<tspan class="l13a-sub" baseline-shift="super">${esc(p.sup)}</tspan>`)).join('')}</text>`;
  const plen = parts => parts.reduce((n, p) => n + (typeof p === 'string' ? p : p.sub || p.sup).length, 0);
  const plate = (x, y, parts, cls = 'k-label', anchor = 'start') => {
    const w = plen(parts) * 7.44 + 8;
    const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w + 4 : x - 4;
    return g({}, rect(left, y - 12, w, 17, { cls: 'k-mask' }), rich(x, y, parts, cls, anchor));
  };
  const poly = (P, pts) => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${r2(P.X(a))} ${r2(P.Y(b))}`).join('');
  const samp = (fn, a, b, n = 200) => k.range(0, n).map(i => { const t = a + (b - a) * i / n; return [t, fn(t)]; });
  const dot = (x, y, r = 4) => circle(x, y, r, { cls: 'l13a-dot' });
  const hollow = (x, y, r = 4.5) => circle(x, y, r, { cls: 'l13a-hollow' });
  const diamond = (x, y, s = 6) => path(`M${r2(x)} ${r2(y - s)}L${r2(x + s)} ${r2(y)}L${r2(x)} ${r2(y + s)}L${r2(x - s)} ${r2(y)}Z`, { cls: 'l13a-best' });
  const keyRow = (items, x0, y0, dx, dy, cols) => items.map(([mark, parts], i) => {
    const x = x0 + (i % cols) * dx, y = y0 + Math.floor(i / cols) * dy;
    return g({}, mark(x, y), rich(x + 38, y, parts, 'k-label', 'start'));
  });
  const keyLine = cls => (x, y) => [line(x, y - 4, x + 28, y - 4, { cls })];
  const fade = d => ({ anim: { k: 'in', d, len: 0.8 } });

  const H = [[0.8144, 0.00486], [0.00486, 0.00192]];
  const centre = [0.783, -1.98];
  const ellipse = c => {
    const [a, b, d] = [H[0][0], H[0][1], H[1][1]];
    const tr = (a + d) / 2, df = Math.sqrt(((a - d) / 2) ** 2 + b * b);
    const l1 = tr + df, l2 = tr - df;
    const v1 = Math.abs(b) > 1e-12 ? [b, l1 - a] : [1, 0];
    const n1 = Math.hypot(...v1), e1 = [v1[0] / n1, v1[1] / n1], e2 = [-e1[1], e1[0]];
    const A1 = Math.sqrt(2 * c / l1), A2 = Math.sqrt(2 * c / l2);
    return k.range(0, 240).map(i => {
      const f = 2 * Math.PI * i / 240, p = A1 * Math.cos(f), q = A2 * Math.sin(f);
      return [centre[0] + p * e1[0] + q * e2[0], centre[1] + p * e1[1] + q * e2[1]];
    });
  };
  const nights = [[1, 0.724, -2.44], [2, 0.718, -3.514], [3, 0.705, -3.458], [4, 0.736, -0.346], [5, 0.759, -0.084], [6, 0.679, -0.991]];
  const best = [0.669, 0];

  const valley = L => {
    const ph = L.phone, sl = L.slug;
    const T = [0.4, 1.15], U = [-4.5, 1.0];
    const s = ph ? 62 : 96;
    const x0 = ph ? 112 : 64, y0 = ph ? 64 : 52;
    const pw = ph ? (T[1] - T[0]) * s : (U[1] - U[0]) * s;
    const phh = ph ? (U[1] - U[0]) * s : (T[1] - T[0]) * s;
    const at = ([t, u]) => (ph ? [x0 + (t - T[0]) * s, y0 + (U[1] - u) * s] : [x0 + (u - U[0]) * s, y0 + (T[1] - t) * s]);
    const d = pts => pts.map((p, i) => { const [x, y] = at(p); return `${i ? 'L' : 'M'}${r2(x)} ${r2(y)}`; }).join('') + 'Z';
    const clipId = `${sl}-clip`;
    const clipDef = `<defs><clipPath id="${clipId}"><rect x="${r2(x0)}" y="${r2(y0)}" width="${r2(pw)}" height="${r2(phh)}"/></clipPath></defs>`;
    const contours = [0.002, 0.008, 0.03].map(c => path(d(ellipse(c)), { cls: 'l13a-contour', 'clip-path': `url(#${clipId})` }));
    const uTicks = [-4, -3, -2, -1, 0, 1];
    const tTicks = [0.5, 1.0];
    const axesOut = ph ? [
      rect(x0, y0, pw, phh, { cls: 'k-frame', fill: 'none' }),
      uTicks.map(v => { const [, y] = at([T[0], v]); return text(x0 - 8, y + 4, k.fmt(v, 0), { anchor: 'end', cls: 'k-tick' }); }),
      tTicks.map(v => { const [x] = at([v, U[0]]); return text(x, y0 + phh + 18, v.toFixed(1), { cls: 'k-tick' }); }),
      text(x0 - 8, y0 - 30, 'shuffle: weight moved', { anchor: 'start', cls: 'k-tick' }),
      text(x0 - 8, y0 - 14, 'from gift to free', { anchor: 'start', cls: 'k-tick' }),
      text(x0 + pw / 2, y0 + phh + 36, 'total: all five words', { cls: 'k-tick' }),
    ] : [
      rect(x0, y0, pw, phh, { cls: 'k-frame', fill: 'none' }),
      uTicks.map(v => { const [x] = at([T[0], v]); return text(x, y0 + phh + 18, k.fmt(v, 0), { cls: 'k-tick' }); }),
      tTicks.map(v => { const [, y] = at([v, U[0]]); return text(x0 - 8, y + 4, v.toFixed(1), { anchor: 'end', cls: 'k-tick' }); }),
      text(x0 + pw, y0 + phh + 36, 'shuffle: weight moved from gift to free', { anchor: 'end', cls: 'k-tick' }),
      text(x0 - 8, y0 - 12, 'total: all five words raised together', { anchor: 'start', cls: 'k-tick' }),
    ];
    const off = { 2: ph ? [12] : [-10, -10], 3: ph ? [-4] : [10, -10], 4: ph ? [8] : null, 5: ph ? [6] : null };
    const nightMark = ([n, t, u], i) => {
      const [x, y] = at([t, u]);
      const prev = i ? at([nights[i - 1][1], nights[i - 1][2]]) : null;
      const [dx, dy] = ph ? [x0 + pw + 8 - x, (off[n] || [4])[0]] : off[n] || [0, -10];
      return step(i + 2, `night ${n}: ERM weights land at shuffle ${k.fmt(u)}`,
        g(fade(i + 1),
          prev ? line(prev[0], prev[1], x, y, { cls: 'l13a-path' }) : '',
          dot(x, y),
          ph ? text(x + dx, y + dy, String(n), { anchor: 'start', cls: 'k-num' }) : plate(x + dx, y + dy, [String(n)], 'k-num', 'middle')));
    };
    const [bx, by] = at(best);
    const ky = ph ? y0 + phh + 70 : y0 + phh + 70;
    return [
      clipDef,
      axesOut,
      step(1, 'contours of night 1 empirical risk: a long thin valley', g(fade(0), contours)),
      diamond(bx, by),
      ph ? text(x0 + pw + 8, by - 2, 'best', { anchor: 'start', cls: 'k-num' }) : plate(bx + 10, by + 18, ['best'], 'k-num', 'start'),
      nights.map(nightMark),
      keyRow([
        [(x, y) => [dot(x + 14, y - 4)], [ph ? 'ERM weights, nights 1 to 6' : 'ERM weights, nights 1 to 6, in order']],
        [(x, y) => [diamond(x + 14, y - 4, 5)], [ph ? 'best: 0.3 on every word' : 'best weights: 0.3 on every word']],
        [keyLine('l13a-contour'), ['night 1: L', { sub: 'S' }, ' + 0.002, 0.008, 0.03']],
      ], ph ? 12 : x0 - 40, ky, ph ? 0 : 300, 22, ph ? 1 : 2),
      ph ? [
        text(12, ky + 74, 'Each ERM weight vector is 8.9', { anchor: 'start', cls: 'k-tick' }),
        text(12, ky + 92, 'to 19.7 long, mostly in', { anchor: 'start', cls: 'k-tick' }),
        text(12, ky + 110, 'directions not drawn here.', { anchor: 'start', cls: 'k-tick' }),
      ] : [
        text(x0 - 40, ky + 52, 'Each ERM weight vector is 8.9 to 19.7 long, and most of that points', { anchor: 'start', cls: 'k-tick' }),
        text(x0 - 40, ky + 70, 'in directions this flat picture cannot show.', { anchor: 'start', cls: 'k-tick' }),
      ],
    ];
  };

  const penalty = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 44, y: 48, w: 256, h: 220, xs: [-2.5, 2.5], ys: [0, 0.5] })
      : plot({ x: 60, y: 44, w: 300, h: 220, xs: [-2.5, 2.5], ys: [0, 0.5] });
    const lam = 0.02, t = 0.783, Lmin = 0.2542, uL = -1.98, cU = 0.00192;
    const LS = u => Lmin + 0.5 * cU * (u - uL) ** 2;
    const pen = u => lam * (t * t + u * u);
    const fS = u => LS(u) + pen(u);
    const uF = -0.0906, vF = fS(uF);
    const yt = [0, 0.1, 0.2, 0.3, 0.4, 0.5].map(v => [v, v.toFixed(1)]);
    const xt = [-2, -1, 0, 1, 2].map(v => [v, k.fmt(v, 0)]);
    const lx = ph ? 12 : P.x1 + 18;
    const lines = ph ? [] : [
      [P.Y(LS(2.5)) + 4, ['L', { sub: 'S' }, ': curvature 0.0019'], 'k-num'],
    ];
    return [
      yt.map(([v]) => line(P.x0, P.Y(v), P.x1, P.Y(v), { cls: 'k-grid' })),
      yt.map(([v, s]) => text(P.x0 - 8, P.Y(v) + 4, s, { anchor: 'end', cls: 'k-tick' })),
      line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }),
      xt.map(([v, s]) => text(P.X(v), P.y1 + 18, s, { cls: 'k-tick' })),
      text(P.x1, P.y1 + 36, ph ? 'shuffle coordinate' : 'shuffle coordinate, total held at 0.78', { anchor: 'end', cls: 'k-tick' }),
      text(P.x0 - 40, P.y0 - 16, 'objective value', { anchor: 'start', cls: 'k-tick' }),
      step(1, 'the empirical risk along the shuffle direction is nearly flat',
        g(fade(0),
          path(poly(P, samp(LS, -2.5, 2.5)), { cls: 'k-curve' }),
          hollow(P.X(uL), P.Y(LS(uL))),
          plate(P.X(uL) - 8, P.Y(LS(uL)) + 24, ['lowest at −1.98'], 'k-num', 'start'),
          ph ? '' : lines.map(([y, parts, cls]) => rich(lx, y, parts, cls)))),
      step(2, 'the penalty is a parabola with curvature 0.04',
        g(fade(1),
          path(poly(P, samp(pen, -2.5, 2.5)), { cls: 'k-curve-soft' }),
          ph ? '' : rich(lx, P.Y(pen(2.5)) + 4, ['λ‖w‖²: curvature 0.04'], 'k-num'))),
      step(3, 'their sum has a clear lowest point near 0',
        g(fade(2),
          path(poly(P, samp(fS, -2.5, 2.5)), { cls: 'l13a-sum' }),
          circle(P.X(uF), P.Y(vF), 5, { cls: 'l13a-dot-accent' }),
          plate(P.X(uF), P.Y(vF) - 14, ['lowest at −0.09'], 'k-num-accent', 'middle'),
          ph ? '' : rich(lx, P.Y(fS(2.5)) + 4, ['f', { sub: 'S' }, ': curvature 0.0419'], 'k-num-accent'))),
      ph ? keyRow([
        [keyLine('k-curve'), ['L', { sub: 'S' }, ': curvature 0.0019']],
        [keyLine('k-curve-soft'), ['λ‖w‖², λ = 0.02: curvature 0.04']],
        [keyLine('l13a-sum'), ['sum f', { sub: 'S' }, ': curvature 0.0419']],
      ], 12, P.y1 + 66, 0, 22, 1) : [
        text(lx, P.y1 + 18, 'λ = 0.02', { anchor: 'start', cls: 'k-tick' }),
        keyRow([
          [keyLine('k-curve'), ['empirical risk']],
          [keyLine('k-curve-soft'), ['penalty']],
          [keyLine('l13a-sum'), ['sum']],
        ], P.x0 - 40, P.y1 + 66, 170, 22, 3),
      ],
    ];
  };

  const sq = [['(0.4, +1)', '(−0.4, −1)', '(0.4, −1)'], ['(0.4, +1)', '(−0.4, −1)', '(0.4, +1)']];
  const ex = (x, y, w, h, s, hot) => [
    rect(x, y, w, h, { cls: 'k-mask-box', rx: 6 }),
    rect(x, y, w, h, { cls: hot ? 'k-box-accent' : 'k-box', rx: 6 }),
    text(x + w / 2, y + h / 2 + 4, s, { cls: hot ? 'k-num-accent' : 'k-num' }),
  ];
  const node = (x, y, w, h, top, bottom, cls = 'k-box') => [
    rect(x, y, w, h, { cls: 'k-mask-box', rx: 6 }),
    rect(x, y, w, h, { cls, rx: 6 }),
    rich(x + w / 2, y + 20, top, 'k-label', 'middle'),
    rich(x + w / 2, y + 40, bottom, 'k-name', 'middle'),
  ];
  const Si = ['S', { sup: '(i)' }];
  const z = n => ['z', { sub: String(n) }];

  const replaceOne = L => {
    const ph = L.phone, sl = L.slug;
    if (!ph) {
      const bw = 84, gap = 4, bh = 40, ex0 = 44;
      const rows = [76, 176];
      const ax = ex0 + 3 * bw + 2 * gap;
      const rx = ax + 18, rw = 90, lx2 = rx + rw + 18, lw = 92;
      const outs = [['w = 0.5128'], ['w = 1.5385']];
      const losses = ['0.7262', '1.3047'];
      const bx = lx2 + lw + 8;
      return [
        text(16, 24, 'three-example world, ridge with λ = 0.05, i = 3', { anchor: 'start', cls: 'k-tick' }),
        step(1, 'S and the replace-one sequence differ only in position 3',
          g(fade(0),
            rows.map((y, r) => [
              rich(16, y + bh / 2 + 5, r ? Si : ['S'], 'l13a-name-math', 'start'),
              [0, 1, 2].map(j => [
                rich(ex0 + j * (bw + gap) + bw / 2, y - 8, j === 2 && r ? ['z′'] : z(j + 1), j === 2 && r ? 'k-num-accent' : 'k-tick', 'middle'),
                ex(ex0 + j * (bw + gap), y, bw, bh, sq[r][j], j === 2 && r === 1),
              ]),
            ]))),
        step(2, 'the same learner trains on each sequence',
          g(fade(1),
            rows.map((y, r) => [
              arrow(sl, [[ax + 2, y + bh / 2], [rx - 2, y + bh / 2]]),
              node(rx, y - 4, rw, bh + 8, r ? ['A(', ...Si, ')'] : ['A(S)'], outs[r]),
            ]))),
        step(3, 'both weights are scored on the swapped-out example z3',
          g(fade(2),
            rows.map((y, r) => [
              arrow(sl, [[rx + rw + 2, y + bh / 2], [lx2 - 2, y + bh / 2]]),
              node(lx2, y - 4, lw, bh + 8, ['loss on ', ...z(3)], [losses[r]]),
            ]))),
        step(4, 'the replace-one change is the difference of the two losses',
          g(fade(3),
            path(`M${bx} ${rows[0] + bh / 2}H${bx + 8}V${rows[1] + bh / 2}H${bx}`, { cls: 'l13a-brace' }),
            text(bx + 12, (rows[0] + rows[1]) / 2 + bh / 2 - 4, '0.5786', { anchor: 'start', cls: 'k-num-accent' }),
            text(bx + 12, (rows[0] + rows[1]) / 2 + bh / 2 + 14, 'change', { anchor: 'start', cls: 'k-tick' }))),
        rich(16, 262, ['replace-one change: ℓ(A(', ...Si, '), ', ...z(3), ') − ℓ(A(S), ', ...z(3), ') ≈ 1.3047 − 0.7262'], 'k-label', 'start'),
        text(16, 284, 'The first weight was trained on z₃; the second never saw it.', { anchor: 'start', cls: 'k-tick' }),
      ];
    }
    const bw = 88, gap = 4, bh = 36, ex0 = 34;
    const blocks = [56, 216];
    const outs = [['w = 0.5128'], ['w = 1.5385']];
    const losses = ['0.7262', '1.3047'];
    const nw = 128, nx1 = 16, nx2 = 176;
    return [
      text(12, 22, 'ridge, λ = 0.05, i = 3', { anchor: 'start', cls: 'k-tick' }),
      step(1, 'S and the replace-one sequence differ only in position 3',
        g(fade(0),
          blocks.map((y, r) => [
            rich(10, y + bh / 2 + 5, r ? Si : ['S'], 'l13a-name-math', 'start'),
            [0, 1, 2].map(j => [
              rich(ex0 + j * (bw + gap) + bw / 2, y - 7, j === 2 && r ? ['z′'] : z(j + 1), j === 2 && r ? 'k-num-accent' : 'k-tick', 'middle'),
              ex(ex0 + j * (bw + gap), y, bw, bh, sq[r][j], j === 2 && r === 1),
            ]),
          ]))),
      step(2, 'the same learner trains on each sequence',
        g(fade(1),
          blocks.map((y, r) => [
            arrow(sl, [[nx1 + nw / 2, y + bh + 2], [nx1 + nw / 2, y + bh + 22]]),
            node(nx1, y + bh + 24, nw, 50, r ? ['A(', ...Si, ')'] : ['A(S)'], outs[r]),
          ]))),
      step(3, 'both weights are scored on the swapped-out example z3',
        g(fade(2),
          blocks.map((y, r) => [
            arrow(sl, [[nx1 + nw + 2, y + bh + 49], [nx2 - 2, y + bh + 49]]),
            node(nx2, y + bh + 24, nw, 50, ['loss on ', ...z(3)], [losses[r]]),
          ]))),
      step(4, 'the replace-one change is the difference of the two losses',
        g(fade(3),
          text(12, 384, 'replace-one change:', { anchor: 'start', cls: 'k-label' }),
          text(12, 404, '1.3047 − 0.7262 ≈ 0.5786', { anchor: 'start', cls: 'k-num-accent' }))),
      text(12, 432, 'The first weight was trained on z₃;', { anchor: 'start', cls: 'k-tick' }),
      text(12, 450, 'the second never saw it.', { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const card = (x, y, w, h, s, hot) => ex(x, y, w, h, s, hot);
  const exchange = L => {
    const ph = L.phone, sl = L.slug;
    const bw = ph ? 62 : 92, gap = ph ? 6 : 10, bh = 40, x0 = ph ? 14 : 70, sep = ph ? 14 : 40;
    const X = j => x0 + j * (bw + gap) + (j === 3 ? sep : 0);
    const rows = [66, ph ? 196 : 186];
    const top = [['z', '1'], ['z', '2'], ['z', '3'], ['z′']];
    const bottom = [['z', '1'], ['z', '2'], ['z′'], ['z', '3']];
    const label = c => (c.length > 1 ? z(c[1]) : [c[0]]);
    const row = (cards, y, hot) => cards.map((c, j) => [
      rect(X(j), y, bw, bh, { cls: 'k-mask-box', rx: 6 }),
      rect(X(j), y, bw, bh, { cls: hot.includes(j) ? 'k-box-accent' : 'k-box', rx: 6 }),
      rich(X(j) + bw / 2, y + bh / 2 + 5, label(c), hot.includes(j) ? 'k-num-accent' : 'k-num', 'middle'),
    ]);
    const heads = y => [
      text(X(1) + bw / 2, y - 12, 'train on these three', { cls: 'k-tick' }),
      text(X(3) + bw / 2, y - 12, 'test on this', { cls: 'k-tick' }),
      line(X(3) - sep / 2 - gap / 2, y - 4, X(3) - sep / 2 - gap / 2, y + bh + 4, { cls: 'k-axis' }),
    ];
    const mid = rows[0] + bh;
    return [
      step(1, 'train on S, test on the fresh example z prime',
        g(fade(0), heads(rows[0]), row(top, rows[0], [2, 3]))),
      step(2, 'z3 and z prime trade places',
        g(fade(1),
          arrow(sl, [[X(2) + bw / 2, mid + 4], [X(2) + bw / 2, mid + 22], [X(3) + bw / 2 - 8, mid + 22], [X(3) + bw / 2 - 8, rows[1] - 30]]),
          arrow(sl, [[X(3) + bw / 2 + 8, mid + 4], [X(3) + bw / 2 + 8, mid + 40], [X(2) + bw / 2, mid + 40], [X(2) + bw / 2, rows[1] - 30]]))),
      step(3, 'train on S with z3 replaced, test on z3',
        g(fade(2), heads(rows[1]), row(bottom, rows[1], [2, 3]))),
      text(ph ? 14 : x0, rows[1] + bh + 28, 'Four independent draws from one source:', { anchor: 'start', cls: 'k-label' }),
      text(ph ? 14 : x0, rows[1] + bh + 48, 'both rows are equally likely.', { anchor: 'start', cls: 'k-label' }),
    ];
  };

  const css = [
    '.k-fig .l13a-sub { font-size: var(--text-fig); }',
    '.k-fig .l13a-name-math { font-family: var(--font-math); font-style: italic; font-size: var(--text-fig-math); fill: var(--ink); }',
    '.k-fig .l13a-dot { fill: var(--ink); }',
    '.k-fig .l13a-dot-accent { fill: var(--accent); }',
    '.k-fig .l13a-hollow { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l13a-best { fill: var(--ok-soft); stroke: var(--ok); stroke-width: var(--line-strong); }',
    '.k-fig .l13a-contour { stroke: var(--ink-soft); stroke-width: var(--line-hair); fill: none; }',
    '.k-fig .l13a-path { stroke: var(--ink-soft); stroke-width: var(--line-hair); stroke-dasharray: 3 3; }',
    '.k-fig .l13a-sum { stroke: var(--accent); stroke-width: var(--line-mark); stroke-dasharray: 1 5; stroke-linecap: round; fill: none; }',
    '.k-fig .l13a-brace { stroke: var(--accent); stroke-width: var(--line-strong); fill: none; }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 13a · regularization and stability', css, body: (kk, L) => body(L),
  });

  return [
    fig('valley', [300, 600], 'The data pin down the total, not the split',
      'Contour lines of night 1 empirical risk over a two-dimensional slice of weight space, both axes in the same units. The horizontal axis is the shuffle direction, weight moved from gift to free, from minus 4.5 to 1; the vertical axis is the total direction, all five words raised together, from 0.4 to 1.15. The contours are ellipses about 20 times longer than wide. The ERM weights of nights 1 to 6 appear one by one at shuffle coordinates minus 2.44, minus 3.51, minus 3.46, minus 0.35, minus 0.08 and minus 0.99, all with total coordinate between 0.68 and 0.76. The best weights, 0.3 on every word, sit at shuffle 0, total 0.67.',
      'The valley of the empirical risk is about 20 times longer than it is wide. Night after night the ERM weights land at nearly the same total but slide along the valley.',
      valley, 7),
    fig('exchange', [300, 320], 'Trading two names',
      'Two rows of four cards. Top row: z1, z2, z3 are the training sequence and the fresh example z prime is the test. Bottom row: z3 and z prime have traded places, so the training sequence holds z prime in position 3 and the test is z3. All four are independent draws from one distribution, so both rows are equally likely.',
      'Trade the fresh example for z₃. The odds are the same, so both experiments give the same expected loss.',
      exchange, 3),
    fig('penalty', [400, 440], 'The penalty puts a floor under the valley',
      'Three curves along the shuffle direction, with the total held at 0.78, for shuffle coordinates from minus 2.5 to 2.5. The empirical risk L_S is nearly flat near 0.25, with curvature 0.0019 and its lowest point at minus 1.98. The penalty lambda times the squared norm, with lambda 0.02, is a parabola with curvature 0.04. Their sum f_S has curvature 0.0419 and a lowest point at minus 0.09.',
      'Along the shuffle direction the empirical risk barely bends, so its lowest point sits wherever the jitter tilts it. Adding the penalty gives the sum a real bottom near 0.',
      penalty, 3),
    fig('replace-one', [300, 470], 'The replace-one change',
      'Three-example world, ridge with lambda 0.05. Top row: S equals (0.4, +1), (minus 0.4, minus 1), (0.4, minus 1). Bottom row: S super i is the same except that the third example is replaced by z prime equal (0.4, +1). Ridge returns w equal 0.5128 on S and 1.5385 on S super i. Both are scored on z3 equal (0.4, minus 1): losses 0.7262 and 1.3047. Their difference, 0.5786, is the replace-one change.',
      'The two sequences differ in one example. The learner trained without z₃ pays 1.3047 on it, the learner trained with it pays 0.7262: a replace-one change of 0.5786.',
      replaceOne, 4),
  ];
};
