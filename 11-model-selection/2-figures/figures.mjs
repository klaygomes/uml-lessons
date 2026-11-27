export default k => {
  const { g, line, path, rect, circle, text, arrow, step, plot, box } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(p => (typeof p === 'string' ? esc(p)
      : p.sub ? `<tspan class="l11-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
        : `<tspan class="l11-sub" baseline-shift="super">${esc(p.sup)}</tspan>`)).join('')}</text>`;
  const plen = parts => parts.reduce((n, p) => n + (typeof p === 'string' ? p : p.sub || p.sup).length, 0);
  const plate = (x, y, parts, cls = 'k-label', anchor = 'start') => {
    const w = plen(parts) * 7.44 + 8;
    const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w + 4 : x - 4;
    return g({}, rect(left, y - 12, w, 17, { cls: 'k-mask' }), rich(x, y, parts, cls, anchor));
  };
  const poly = (P, pts) => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${r2(P.X(a))} ${r2(P.Y(b))}`).join('');
  const f2 = v => v.toFixed(2);
  const f3 = v => v.toFixed(3);
  const D = '𝒟';
  const LS = ['L', { sub: 'S' }], LV = ['L', { sub: 'V' }], LD = ['L', { sub: D }];
  const HAT = 'ĥ', BEST = 'h°';

  const dot = (x, y, r = 3.5) => circle(x, y, r, { cls: 'l11-dot' });
  const hollow = (x, y, r = 3.5) => circle(x, y, r, { cls: 'l11-hollow' });
  const square = (x, y, s = 4.5) => rect(x - s, y - s, 2 * s, 2 * s, { cls: 'l11-sq' });
  const ring = (x, y, r = 8) => circle(x, y, r, { cls: 'l11-ring' });
  const guide = pts => path(pts.map(([a, b], i) => `${i ? 'L' : 'M'}${r2(a)} ${r2(b)}`).join(''), { cls: 'k-guide' });

  const keyLS = (x, y) => [line(x, y - 4, x + 28, y - 4, { cls: 'l11-ls' }), square(x + 14, y - 4, 4)];
  const keyLV = (x, y) => [line(x, y - 4, x + 28, y - 4, { cls: 'k-curve' }), dot(x + 14, y - 4)];
  const keyLD = (x, y) => [line(x, y - 4, x + 28, y - 4, { cls: 'k-curve-soft' }), hollow(x + 14, y - 4)];
  const keyRow = (items, x0, y0, dx, dy, cols) => items.map(([mark, parts], i) => {
    const x = x0 + (i % cols) * dx, y = y0 + Math.floor(i / cols) * dy;
    return g({}, mark(x, y), rich(x + 38, y, parts, 'k-label', 'start'));
  });
  const yAxis = (P, ticks, digits = 2) => [
    ticks.map(v => line(P.x0, P.Y(v), P.x1, P.Y(v), { cls: 'k-grid' })),
    ticks.map(v => text(P.x0 - 8, P.Y(v) + 4, v.toFixed(digits), { anchor: 'end', cls: 'k-tick' })),
    line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }),
  ];

  const TEST = [0.355, 0.355, 0.28, 0.29, 0.205, 0.23, 0.19, 0.225, 0.18, 0.185, 0.165, 0.21, 0.2, 0.22, 0.205, 0.205, 0.205, 0.195, 0.195, 0.175, 0.2, 0.19, 0.165, 0.195, 0.185, 0.2, 0.21, 0.21, 0.205, 0.215, 0.21, 0.22, 0.21, 0.21, 0.2, 0.19, 0.215, 0.195, 0.2, 0.195, 0.205, 0.21, 0.22, 0.22, 0.235, 0.21, 0.215, 0.215, 0.215, 0.22, 0.215, 0.235, 0.215, 0.23, 0.22, 0.21, 0.22, 0.21, 0.22, 0.22];
  const TRUE = [0.375, 0.375, 0.3, 0.3, 0.225, 0.25, 0.225, 0.2375, 0.2, 0.2094, 0.2078, 0.2133, 0.2168, 0.2236, 0.2271, 0.2313, 0.229, 0.2318, 0.2341, 0.2229, 0.2368, 0.231, 0.2265, 0.2309, 0.2326, 0.2334, 0.2385, 0.2362, 0.2344, 0.2416, 0.234, 0.2386, 0.2362, 0.2388, 0.2343, 0.2378, 0.2407, 0.2396, 0.2365, 0.2424, 0.2415, 0.2434, 0.2459, 0.2427, 0.2439, 0.2422, 0.244, 0.2416, 0.2408, 0.2413, 0.2453, 0.2473, 0.2475, 0.2488, 0.2481, 0.2465, 0.2452, 0.2443, 0.2462, 0.2468, 0.2474, 0.2455, 0.2481, 0.2491];
  const EMP = [0.27, 0.27, 0.21, 0.23, 0.17, 0.19, 0.16, 0.14, 0.12, 0.14, 0.15, 0.12, 0.12, 0.14, 0.14, 0.13, 0.13, 0.15, 0.14, 0.13, 0.12, 0.12, 0.13, 0.12, 0.13, 0.13, 0.13, 0.14, 0.14, 0.12, 0.13, 0.13, 0.13, 0.12, 0.13, 0.14, 0.13, 0.14, 0.13, 0.12, 0.13, 0.14, 0.14, 0.14, 0.14, 0.13, 0.14, 0.13, 0.14, 0.14, 0.14, 0.14, 0.13, 0.14, 0.15, 0.15, 0.15, 0.14, 0.15, 0.15, 0.15, 0.14, 0.14, 0.15];
  const VAL = [0.351, 0.351, 0.277, 0.284, 0.225, 0.246, 0.216, 0.237, 0.191, 0.205, 0.194, 0.205, 0.205, 0.201, 0.209, 0.206, 0.206, 0.203, 0.205, 0.198, 0.207, 0.205, 0.205, 0.216, 0.218, 0.219, 0.219, 0.227, 0.219, 0.229, 0.212, 0.221, 0.214, 0.222, 0.216, 0.22, 0.223, 0.215, 0.211, 0.228, 0.228, 0.225, 0.229, 0.221, 0.227, 0.224, 0.227, 0.221, 0.223, 0.223, 0.223, 0.23, 0.231, 0.232, 0.233, 0.232, 0.231, 0.232, 0.232, 0.236, 0.233, 0.23, 0.233, 0.231];

  const winner = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 44, y: 44, w: 260, h: 200, xs: [0, 61], ys: [0.1, 0.4] })
      : plot({ x: 60, y: 44, w: 516, h: 210, xs: [0, 61], ys: [0.1, 0.4] });
    const r = ph ? 2.4 : 3.2;
    const pairs = TEST.map((t, i) => {
      const x = P.X(i + 1);
      return g({}, line(x, P.Y(t), x, P.Y(TRUE[i]), { cls: 'l11-tie' }), hollow(x, P.Y(TRUE[i]), r), dot(x, P.Y(t), r));
    });
    const x9 = P.X(9), x11 = P.X(11);
    const tx = ph ? 100 : 196;
    const y9 = P.y0 + 10, y11 = P.y0 + 34;
    const xT = ph ? [1, 20, 40, 60] : [1, 10, 20, 30, 40, 50, 60];
    const ky = P.y1 + (ph ? 66 : 64);
    return [
      yAxis(P, [0.1, 0.2, 0.3, 0.4]),
      xT.map(v => text(P.X(v), P.y1 + 18, String(v), { cls: 'k-tick' })),
      text(P.x1, P.y1 + 36, 'rounds T', { anchor: 'end', cls: 'k-tick' }),
      text(P.x0 - 8, P.y0 - 16, 'risk', { anchor: 'end', cls: 'k-tick' }),
      guide([[x9, P.Y(0.2) - r - 2], [x9, y9 - 4], [tx - 6, y9 - 4]]),
      guide([[x11, P.Y(0.2078) - r - 2], [x11, y11 - 4], [tx - 6, y11 - 4]]),
      pairs,
      ring(x11, P.Y(0.165), ph ? 6 : 7.5),
      plate(tx, y9, [ph ? 'T = 9: true 0.200, best' : 'truly best: T = 9, true risk 0.200'], 'l11-best'),
      plate(tx, y11, [ph ? 'T = 11: true 0.208' : 'picked: T = 11, true risk 0.208'], 'k-num'),
      text(x11 + (ph ? 8 : 10), P.Y(0.165) + (ph ? 20 : 22), 'picked: reported 0.165', { anchor: 'start', cls: 'k-num-accent' }),
      keyRow([
        [(x, y) => [dot(x + 14, y - 4)], ['test error on the 200 test messages']],
        [(x, y) => [hollow(x + 14, y - 4)], ['true risk ', ...LD]],
      ], ph ? 8 : 60, ky, ph ? 0 : 330, 22, ph ? 1 : 2),
    ];
  };

  const srm = L => {
    const ph = L.phone, sl = L.slug;
    const P = ph ? plot({ x: 32, y: 40, w: 272, h: 200, xs: [1, 12], ys: [0, 0.75] })
      : plot({ x: 40, y: 40, w: 536, h: 200, xs: [1, 12], ys: [0, 0.75] });
    const emp = d => 0.42 * Math.exp(-(d - 1) / 2.2) + 0.05;
    const cx = d => 0.07 * Math.sqrt(d) + 0.012 * d;
    const sum = d => emp(d) + cx(d);
    const grid = k.range(1, 12, 0.01);
    const dStar = grid.reduce((a, b) => (sum(b) < sum(a) ? b : a));
    const pts = f => grid.map(d => [d, f(d)]);
    const lx = ph ? 8 : P.x0;
    const ky = P.y1 + 56;
    const items = [
      [(x, y) => [line(x, y - 4, x + 28, y - 4, { cls: 'l11-ls' })], ['empirical risk ', ...LS, '(h)']],
      [(x, y) => [line(x, y - 4, x + 28, y - 4, { cls: 'l11-cx' })], ['complexity term of class d']],
      [(x, y) => [line(x, y - 4, x + 28, y - 4, { cls: 'k-curve' })], ['their sum: a ceiling on ', ...LD, '(h)']],
    ];
    return [
      line(P.x0, P.y0, P.x0, P.y1, { cls: 'k-axis' }),
      line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }),
      text(P.x0, P.y0 - 14, 'risk', { anchor: 'start', cls: 'k-tick' }),
      text(P.x1, P.y1 + 20, 'class index d, richer to the right', { anchor: 'end', cls: 'k-tick' }),
      path(poly(P, pts(emp)), { cls: 'l11-ls' }),
      path(poly(P, pts(cx)), { cls: 'l11-cx' }),
      path(poly(P, pts(sum)), { cls: 'k-curve' }),
      line(P.X(dStar), P.Y(sum(dStar)) + 10, P.X(dStar), P.y1, { cls: 'k-guide' }),
      ring(P.X(dStar), P.Y(sum(dStar)), 7),
      text(P.X(dStar), P.Y(sum(dStar)) - 40, 'SRM picks this d', { cls: 'k-num-accent' }),
      keyRow(items, lx, ky, ph ? 0 : 268, 24, ph ? 1 : 2),
      text(ph ? lx : lx + 268, ph ? ky + 84 : ky + 26, 'schematic: no numbers', { anchor: 'start', cls: 'k-note' }),
    ];
  };

  const holdout = L => {
    const ph = L.phone, sl = L.slug;
    const bh = 44, gap = 20;
    const panel = (x0, y0, wc, ws, right) => {
      const cx = x0 + wc / 2, sx = x0 + wc + 16;
      const row = i => y0 + 20 + i * (bh + gap);
      const down = i => arrow(sl, [[cx, row(i) + bh], [cx, row(i + 1) - 2]]);
      const out = [];
      out.push(text(x0, y0, right ? 'the team’s: one set, two jobs' : 'honest: V never chose anything', { anchor: 'start', cls: 'k-name' }));
      out.push(down(0), down(1), down(2));
      if (!right) {
        out.push(arrow(sl, [[sx, row(3) + bh / 2], [x0 + wc + 2, row(3) + bh / 2]]));
        out.push(box(x0, row(0), wc, bh, { name: 'S', sub: 'training sequence' }));
        out.push(box(x0, row(1), wc, bh, { name: 'learner' }));
        out.push(box(x0, row(2), wc, bh, { name: 'h', sub: 'one hypothesis' }));
        out.push(box(x0, row(3), wc, bh, { name: 'count mistakes' }));
        out.push(box(sx, row(3), ws, bh, { name: 'V', sub: 'validation set' }));
        const oy = row(4) + 10;
        out.push(rich(x0, oy, [...LV, '(h) is within √(log(2/δ) / (2m', { sub: 'v' }, '))'], 'k-num', 'start'));
        out.push(rich(x0, oy + 20, ['of ', ...LD, '(h), with probability ≥ 1 − δ'], 'k-label', 'start'));
      } else {
        out.push(down(3));
        const ty = row(3) + bh / 2, ry = row(4) + bh / 2;
        out.push(arrow(sl, [[sx, ty], [x0 + wc + 2, ty]], { tone: 'accent' }));
        out.push(arrow(sl, [[sx, ry], [x0 + wc + 2, ry]], { tone: 'accent' }));
        out.push(box(x0, row(0), wc, bh, { name: 'S', sub: 'training sequence' }));
        out.push(box(x0, row(1), wc, bh, { name: 'learner' }));
        out.push(box(x0, row(2), wc, bh, { name: 'h₁ … h₆₀', sub: 'sixty filters' }));
        out.push(box(x0, row(3), wc, bh, { name: 'pick smallest', sub: 'test error' }));
        out.push(box(x0, row(4), wc, bh, { name: 'report it', sub: '0.165' }));
        out.push(box(sx, row(3), ws, 2 * bh + gap, { name: 'test set', sub: '200 messages' }));
        out.push(text(x0, row(5) + 10, 'the test set chose', { anchor: 'start', cls: 'k-note-accent' }));
        out.push(text(x0, row(5) + 32, 'the hypothesis it grades', { anchor: 'start', cls: 'k-note-accent' }));
      }
      return out;
    };
    if (ph) return [panel(16, 30, 148, 124, false), panel(16, 400, 148, 124, true)];
    return [panel(16, 30, 132, 120, false), panel(312, 30, 132, 120, true)];
  };

  const UNION = [[6, 0.23, 0.25], [7, 0.19, 0.225], [8, 0.225, 0.2375], [9, 0.18, 0.2], [10, 0.185, 0.2094], [11, 0.165, 0.2078], [12, 0.21, 0.2133]];
  const EPS7 = 0.119;
  const union = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 84, y: 0, w: 220, h: 10, xs: [0, 0.5], ys: [0, 1] })
      : plot({ x: 72, y: 0, w: 480, h: 10, xs: [0, 0.5], ys: [0, 1] });
    const top = ph ? 76 : 60, pitch = ph ? 28 : 26;
    const rowY = i => top + i * pitch;
    const bY = rowY(UNION.length) + 8, aY = bY + 34;
    const rows = UNION.map(([T, v, t], i) => {
      const y = rowY(i);
      const mark = T === 11 ? 'hat' : T === 9 ? 'best' : '';
      const lab = ph && mark ? ['h', { sub: String(T) }, ` = ${mark === 'hat' ? HAT : BEST}`] : ['h', { sub: String(T) }];
      return g({},
        line(P.X(v - EPS7), y, P.X(v + EPS7), y, { cls: 'l11-int' }),
        line(P.X(v - EPS7), y - 5, P.X(v - EPS7), y + 5, { cls: 'l11-int' }),
        line(P.X(v + EPS7), y - 5, P.X(v + EPS7), y + 5, { cls: 'l11-int' }),
        hollow(P.X(t), y), dot(P.X(v), y),
        rich(ph ? 12 : 24, y + 4, lab, mark === 'hat' ? 'k-num-accent' : mark === 'best' ? 'l11-best' : 'k-label', 'start'),
        mark === 'hat' ? ring(P.X(v), y, 7) : '',
        !ph && mark === 'hat' ? rich(P.X(v + EPS7) + 12, y + 4, [`${HAT}: smallest `, ...LV, ', 0.165'], 'k-num-accent', 'start') : '',
        !ph && mark === 'best' ? rich(P.X(v + EPS7) + 12, y + 4, [`${BEST}: smallest true risk, 0.200`], 'l11-best', 'start') : '');
    });
    const b0 = P.X(0.2), b1 = P.X(0.2 + 2 * EPS7);
    return [
      ph ? [text(12, 22, 'all seven at once, w.p. ≥ 1 − δ:', { anchor: 'start', cls: 'k-label' }),
        text(12, 42, 'ε = 0.119 (200 messages, δ = 0.05)', { anchor: 'start', cls: 'k-num' })]
        : text(24, 30, 'all seven at once, with probability ≥ 1 − δ: ε = 0.119 (200 messages, δ = 0.05)', { anchor: 'start', cls: 'k-label' }),
      [0.1, 0.2, 0.3, 0.4].map(v => line(P.X(v), top - 14, P.X(v), aY, { cls: 'k-grid' })),
      rows,
      line(b0, bY, b1, bY, { cls: 'l11-bracket' }),
      line(b0, bY - 6, b0, bY + 6, { cls: 'l11-bracket' }),
      line(b1, bY - 6, b1, bY + 6, { cls: 'l11-bracket' }),
      circle(P.X(0.2078), bY, 4, { cls: 'l11-hollow-accent' }),
      line(P.x0, aY, P.x1, aY, { cls: 'k-axis' }),
      [0, 0.1, 0.2, 0.3, 0.4, 0.5].map(v => text(P.X(v), aY + 18, v.toFixed(1), { cls: 'k-tick' })),
      text(P.x1, aY + 36, 'risk', { anchor: 'end', cls: 'k-tick' }),
      ph ? [rich(12, aY + 64, [`bracket: ${BEST}’s true risk 0.200 up to`], 'k-label', 'start'),
        rich(12, aY + 84, ['0.200 + 2ε = 0.438; ', HAT, '’s true risk 0.208'], 'k-label', 'start'),
        rich(12, aY + 104, ['(ringed) lands inside'], 'k-label', 'start')]
        : [rich(P.x0, aY + 64, [`bracket: from ${BEST}’s true risk 0.200 up to 0.200 + 2ε = 0.438;`], 'k-label', 'start'),
          rich(P.x0, aY + 84, [`${HAT}’s true risk 0.208, ringed on the bracket, lands inside`], 'k-label', 'start')],
      keyRow([
        [(x, y) => [line(x + 2, y - 4, x + 26, y - 4, { cls: 'l11-int' }), dot(x + 14, y - 4)], [...LV, ' ± ε']],
        [(x, y) => [hollow(x + 14, y - 4)], ['true risk ', ...LD]],
      ], ph ? 12 : P.x0, aY + (ph ? 132 : 116), ph ? 0 : 220, 22, ph ? 1 : 2),
    ];
  };

  const GRIDS = [
    { name: '{1, 30, 60}', Ts: [1, 30, 60], pick: 30, say: 'picks 30, true 0.242' },
    { name: 'doubling', Ts: [1, 2, 4, 8, 16, 32, 64], pick: 16, say: 'picks 16, true 0.231' },
    { name: '6 to 12', Ts: [6, 7, 8, 9, 10, 11, 12], pick: 9, say: 'picks 9, true 0.200' },
  ];
  const selectionCurve = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 44, y: 40, w: 260, h: 190, xs: [0, 65], ys: [0.1, 0.4] })
      : plot({ x: 120, y: 40, w: 456, h: 200, xs: [0, 65], ys: [0.1, 0.4] });
    const at = arr => arr.map((v, i) => [i + 1, v]);
    const xT = ph ? [1, 16, 32, 48, 64] : [1, 8, 16, 24, 32, 40, 48, 56, 64];
    const g0 = P.y1 + 66, gp = ph ? 46 : 30;
    const rows = GRIDS.map((G, i) => {
      const y = g0 + i * gp;
      const ty = ph ? y + 20 : y;
      const last = Math.max(...G.Ts);
      return g({},
        ph ? text(8, y - 4, G.name, { anchor: 'start', cls: 'k-label' }) : text(16, ty + 4, G.name, { anchor: 'start', cls: 'k-label' }),
        line(P.x0, ty, P.x1, ty, { cls: 'k-grid' }),
        G.Ts.map(T => line(P.X(T), ty - 6, P.X(T), ty + 6, { cls: 'l11-tick' })),
        ring(P.X(G.pick), ty, 7),
        k.masked(ph && G.pick === 30 ? P.X(G.pick) - 12 : P.X(G.pick === 30 ? 30 : last) + 12, ty + 4, G.say, { anchor: ph && G.pick === 30 ? 'end' : 'start', cls: 'k-num-accent' }));
    });
    return [
      yAxis(P, [0.1, 0.2, 0.3, 0.4]),
      xT.map(v => text(P.X(v), P.y1 + 18, String(v), { cls: 'k-tick' })),
      text(P.x1, P.y1 + 36, 'rounds T', { anchor: 'end', cls: 'k-tick' }),
      text(P.x0 - 8, P.y0 - 16, 'risk', { anchor: 'end', cls: 'k-tick' }),
      path(poly(P, at(TRUE)), { cls: 'k-curve-soft' }),
      path(poly(P, at(EMP)), { cls: 'l11-ls' }),
      path(poly(P, at(VAL)), { cls: 'k-curve' }),
      text(ph ? 8 : 16, g0 - 30, ph ? 'three grids, each pick ringed' : 'three grids of T, each one’s pick ringed', { anchor: 'start', cls: 'k-tick' }),
      rows,
      keyRow([
        [(x, y) => [line(x, y - 4, x + 28, y - 4, { cls: 'l11-ls' })], ['empirical risk ', ...LS]],
        [(x, y) => [line(x, y - 4, x + 28, y - 4, { cls: 'k-curve' })], ['validation risk ', ...LV, ', 1,000 messages']],
        [(x, y) => [line(x, y - 4, x + 28, y - 4, { cls: 'k-curve-soft' })], ['true risk ', ...LD]],
      ], ph ? 8 : 16, g0 + 3 * gp + (ph ? 10 : 20), ph ? 0 : 200, 22, ph ? 1 : 2),
    ];
  };

  const FOLDS = [0.05, 0.05, 0.15, 0.15, 0.0];
  const kfold = L => {
    const ph = L.phone;
    const bw = ph ? 36 : 52, bh = 22, x0 = ph ? 70 : 140, top = ph ? 60 : 56, pitch = 32;
    const ex = x0 + 5 * bw + (ph ? 46 : 80);
    const rows = FOLDS.map((e, i) => {
      const y = top + i * pitch;
      return step(i + 1, `fold ${i + 1} held out, the other four train; error ${f2(e)}`,
        g({ anim: { k: 'in', d: i, len: 0.8 } },
          text(ph ? 12 : 24, y + 15, `run ${i + 1}`, { anchor: 'start', cls: 'k-label' }),
          [0, 1, 2, 3, 4].map(j => rect(x0 + j * bw + 2, y, bw - 4, bh, { cls: j === i ? 'l11-held' : 'l11-train', rx: 3 })),
          text(ex, y + 15, f2(e), { anchor: 'end', cls: 'k-num' })));
    });
    const ay = top + 5 * pitch + 18;
    const ry = ay + 40;
    return [
      text(x0, top - 18, ph ? 'S: 5 folds of 20' : 'S: 100 examples in 5 folds of 20', { anchor: 'start', cls: 'k-tick' }),
      text(ex, top - 18, 'error', { anchor: 'end', cls: 'k-tick' }),
      rows,
      step(6, 'average 0.08, then retrain the winner on all of S',
        g({ anim: { k: 'in', d: 5, len: 0.8 } },
          line(ex - 44, ay - 14, ex, ay - 14, { cls: 'k-axis' }),
          text(ex, ay + 4, 'average 0.08', { anchor: 'end', cls: 'k-num-accent' }),
          text(ph ? 12 : 24, ry + 15, 'then', { anchor: 'start', cls: 'k-label' }),
          rect(x0 + 2, ry, 5 * bw - 4, bh, { cls: 'l11-train', rx: 3 }),
          text(x0 + 5 * bw / 2, ry + 15, 'retrain on all 100', { cls: 'k-label' }))),
      g({},
        rect(ph ? 12 : 24, ry + 52, 26, 14, { cls: 'l11-held', rx: 3 }),
        text((ph ? 12 : 24) + 34, ry + 64, 'held-out fold: measured', { anchor: 'start', cls: 'k-label' }),
        rect(ph ? 12 : 300, ph ? ry + 78 : ry + 52, 26, 14, { cls: 'l11-train', rx: 3 }),
        text((ph ? 12 : 300) + 34, ph ? ry + 90 : ry + 64, 'trained on', { anchor: 'start', cls: 'k-label' })),
    ];
  };

  const SPLITS = [
    { head: 'doubling grid, 7 candidates', parts: [635, 1127, 738], train: 'trains the 7', val: ['picked within 0.1', 'of the best of 7'], acc: false },
    { head: 'every round, 64 candidates', parts: [192, 1570, 738], train: 'only 192', val: ['picked within 0.1', 'of the best of 64'], acc: true },
  ];
  const split = L => {
    const ph = L.phone;
    const x0 = ph ? 16 : 24, W = ph ? 288 : 552, bh = 30;
    const sc = W / 2500;
    const pitch = ph ? 168 : 132;
    const names = ['train', 'validation', 'test'];
    const cls = ['l11-seg-train', 'l11-seg-val', 'l11-seg-test'];
    return SPLITS.map((s, b) => {
      const y = 40 + b * pitch;
      let x = x0;
      const segs = s.parts.map((n, i) => {
        const w = n * sc, sx = x; x += w;
        const label = n.toLocaleString('en-US');
        const inside = w > 60 ? `${ph ? '' : names[i] + ' '}${label}` : label;
        return g({},
          rect(sx, y, w, bh, { cls: cls[i] }),
          text(sx + w / 2, y + 20, inside, { cls: i === 0 && s.acc ? 'k-num-accent' : 'k-num' }),
          ph ? text(sx + w / 2, y - 6, names[i] === 'validation' ? 'validation' : names[i], { cls: 'k-tick' }) : '');
      });
      const [a, v] = s.parts;
      const mid = (lo, n) => x0 + (lo + n / 2) * sc;
      const notes = ph ? [
        text(x0, y + bh + 24, s.acc ? 'train: only 192 examples left' : 'train: fits the 7 candidates', { anchor: 'start', cls: s.acc ? 'k-num-accent' : 'k-label' }),
        text(x0, y + bh + 44, `validation: ${s.val[0]} ${s.val[1].replace('of the ', '')}`, { anchor: 'start', cls: 'k-label' }),
        text(x0, y + bh + 64, 'test: report within 0.05', { anchor: 'start', cls: 'k-label' }),
      ] : [
        text(x0, y + bh + 22, s.acc ? 'only 192 left' : 'fits the 7', { anchor: 'start', cls: s.acc ? 'k-num-accent' : 'k-label' }),
        text(mid(a, v), y + bh + 22, s.val[0], { cls: 'k-label' }),
        text(mid(a, v), y + bh + 40, s.val[1], { cls: 'k-label' }),
        text(mid(a + v, 738), y + bh + 22, 'report within', { cls: 'k-label' }),
        text(mid(a + v, 738), y + bh + 40, '0.05 of the truth', { cls: 'k-label' }),
      ];
      return g({}, text(x0, y - (ph ? 24 : 12), s.head, { anchor: 'start', cls: 'k-name' }), segs, notes);
    }).concat([text(ph ? 16 : 24, ph ? 40 + 2 * 168 - 26 : 40 + 2 * 132 - 22, ph ? 'each bar is 2,500 labels; δ = 0.05' : 'each bar is 2,500 labels; every guarantee holds with probability ≥ 0.95', { anchor: 'start', cls: 'k-note' })]);
  };

  const DEC = [
    { T: 1, s: 0.27, gap: 0.081, top: 0.024, tot: 0.375, tag: 'under' },
    { T: 11, s: 0.15, gap: 0.044, top: 0.014, tot: 0.208 },
    { T: 64, s: 0.15, gap: 0.081, top: 0.018, tot: 0.249, tag: 'over' },
  ];
  const decomposition = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 44, y: 40, w: 260, h: 220, xs: [0, 3], ys: [0, 0.4] })
      : plot({ x: 60, y: 40, w: 420, h: 230, xs: [0, 3], ys: [0, 0.4] });
    const bw = ph ? 40 : 64;
    const bars = DEC.map((d, i) => {
      const cx = P.X(i + 0.5), l = cx - bw / 2, lx = cx + bw / 2 + 6;
      const y1 = P.Y(d.s), y2 = P.Y(d.s + d.gap), y3 = P.Y(d.tot);
      const midS = (P.y1 + y1) / 2, midG = (y1 + y2) / 2, midT = Math.min((y2 + y3) / 2, midG - 14);
      return g({},
        rect(l, y1, bw, P.y1 - y1, { cls: 'l11-seg-s' }),
        rect(l, y2, bw, y1 - y2, { cls: 'l11-seg-gap' }),
        rect(l, y3, bw, y2 - y3, { cls: 'l11-seg-top' }),
        text(lx, midS + 4, d.tag === 'under' ? `${f2(d.s)} underfit` : f2(d.s), { anchor: 'start', cls: d.tag === 'under' ? 'k-num-accent' : 'k-num' }),
        text(lx, midG + 4, d.tag === 'over' ? `${f3(d.gap)} overfit` : f3(d.gap), { anchor: 'start', cls: d.tag === 'over' ? 'k-num-accent' : 'k-num' }),
        text(lx, midT + 4, f3(d.top), { anchor: 'start', cls: 'k-num' }),
        rich(cx, y3 - 10, ph ? [f3(d.tot)] : [...LD, ' = ', f3(d.tot)], 'k-num', 'middle'),
        text(cx, P.y1 + 18, `T = ${d.T}`, { cls: 'k-tick' }));
    });
    const kx = ph ? 12 : P.x1 + 20, ky = ph ? P.y1 + 56 : 80;
    const sw = (c, x, y) => rect(x + 2, y - 11, 24, 14, { cls: c });
    return [
      yAxis(P, [0, 0.1, 0.2, 0.3, 0.4], 1),
      text(P.x0 - 8, P.y0 - 16, 'risk', { anchor: 'end', cls: 'k-tick' }),
      bars,
      keyRow([
        [(x, y) => sw('l11-seg-top', x, y), [...LD, ' − ', ...LV]],
        [(x, y) => sw('l11-seg-gap', x, y), [...LV, ' − ', ...LS]],
        [(x, y) => sw('l11-seg-s', x, y), [...LS]],
      ], kx, ky, ph ? 0 : 0, ph ? 22 : 28, 1),
      ph ? [rich(kx + 160, ky, ['top: small, the'], 'k-label', 'start'), rich(kx + 160, ky + 22, ['hold-out margin'], 'k-label', 'start')]
        : [text(kx, ky + 104, 'top piece: small,', { anchor: 'start', cls: 'k-note' }), text(kx, ky + 126, 'bounded by the', { anchor: 'start', cls: 'k-note' }), text(kx, ky + 148, 'hold-out guarantee', { anchor: 'start', cls: 'k-note' })],
    ];
  };

  const SIZES = [25, 100, 400, 1600];
  const LC = [
    { head: ['memorizer: a class', 'far richer than the data'], s: [0, 0, 0, 0], v: [0.48, 0.48, 0.48, 0.48], ref: 0.5, refLab: 'a coin: 1/2' },
    { head: ['one feature: a small class', 'with a good hypothesis'], s: [0.16, 0.1, 0.1, 0.1], v: [0.1, 0.1, 0.1, 0.1], ref: 0.1, refLab: 'approximation error 0.10' },
  ];
  const learningCurves = L => {
    const ph = L.phone;
    const panels = LC.map((c, i) => {
      const P = ph ? plot({ x: 48, y: 64 + i * 270, w: 248, h: 150, xs: [0, 3], ys: [0, 0.5] })
        : plot({ x: 56 + i * 288, y: 72, w: 232, h: 170, xs: [0, 3], ys: [0, 0.5] });
      const sp = c.s.map((v, j) => [j, v]), vp = c.v.map((v, j) => [j, v]);
      const refY = P.Y(c.ref);
      return g({},
        c.head.map((h, j) => text(P.x0 - 40, P.y0 - 44 + j * 18, h, { anchor: 'start', cls: j ? 'k-label' : 'k-name' })),
        yAxis(P, [0, 0.25, 0.5]),
        SIZES.map((m, j) => text(P.X(j), P.y1 + 18, String(m), { cls: 'k-tick' })),
        text(P.x1, P.y1 + 36, 'examples m', { anchor: 'end', cls: 'k-tick' }),
        line(P.x0, refY, P.x1, refY, { cls: 'l11-ref' }),
        path(poly(P, sp), { cls: 'l11-ls' }),
        path(poly(P, vp), { cls: 'k-curve' }),
        sp.map(([j, v]) => square(P.X(j), P.Y(v))),
        vp.map(([j, v]) => dot(P.X(j), P.Y(v))),
        plate(P.x1, i === 0 ? refY - 10 : refY - 16, [c.refLab], 'k-label', 'end'),
        i === 0 ? plate(P.x1, P.Y(0) - 10, ['0.00 at every size'], 'k-num', 'end') : plate(P.X(0) + 10, P.Y(0.16) - 10, ['0.16 at 25'], 'k-num', 'start'));
    });
    const ky = ph ? 64 + 2 * 270 - 32 : 310;
    return [
      panels,
      keyRow([
        [keyLS, ['empirical risk on the prefix, ', ...LS]],
        [keyLV, ['validation risk, 2,000 messages, ', ...LV]],
      ], ph ? 8 : 56, ky, 0, 22, 1),
    ];
  };

  const css = [
    '.k-fig .l11-sub { font-size: var(--text-fig); }',
    '.k-fig .l11-dot { fill: var(--ink); }',
    '.k-fig .l11-hollow { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l11-hollow-accent { fill: var(--paper); stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l11-sq { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l11-ring { fill: none; stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l11-tie { stroke: var(--rule); stroke-width: var(--line-strong); }',
    '.k-fig .l11-best { font-family: var(--font-mono); font-size: var(--text-fig); fill: var(--ok); font-weight: var(--weight-medium); }',
    '.k-fig .l11-ls { stroke: var(--ink-soft); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l11-cx { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 1 4; stroke-linecap: round; fill: none; }',
    '.k-fig .l11-ref { stroke: var(--ink-soft); stroke-width: var(--line-hair); stroke-dasharray: 6 4; }',
    '.k-fig .l11-int { stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l11-bracket { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l11-tick { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l11-held { fill: var(--ink); }',
    '.k-fig .l11-train { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l11-seg-train { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l11-seg-val { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l11-seg-test { fill: var(--rule); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l11-seg-s { fill: var(--ink-soft); stroke: var(--ink); stroke-width: var(--line-hair); }',
    '.k-fig .l11-seg-gap { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-hair); }',
    '.k-fig .l11-seg-top { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-hair); stroke-dasharray: 3 2; }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 11 · model selection and validation', css, body: (kk, L) => body(L),
  });

  return [
    fig('winner', [356, 380], 'The smallest of sixty noisy numbers',
      'For each of the sixty filters, T = 1 to 60 rounds, a filled dot marks its test error on the 200 test messages and a hollow dot its true risk, joined by a thin line. The lowest filled dot, T = 11 at 0.165, is ringed as the picked filter; its true risk is 0.208. The lowest hollow dot, T = 9 at 0.200, is the truly best filter. From T = 9 on the true risks sit between 0.200 and 0.249 while the test errors bounce between 0.165 and 0.235.',
      'The smallest of many noisy numbers is the one whose noise was most negative. The test set picked T = 11 and reported 0.165; its true risk is 0.208.',
      winner),
    fig('srm', [330, 400], 'Structural risk minimization picks the bottom',
      'A schematic over the class index d, with richer classes to the right. The empirical risk falls as d grows, the complexity term rises, and their sum, the ceiling on the true risk, is U-shaped. Its lowest point is ringed: SRM picks this d. No numbers are shown.',
      'Empirical risk falls and the complexity term rises with the class index; SRM picks the class where their sum is smallest.',
      srm),
    fig('holdout', [392, 800], 'One set, one job',
      'Two pipelines. Left, the honest one: the training sequence S goes to the learner, which outputs one hypothesis h; the validation set V never reaches the learner and meets h only at count mistakes. Its output, L sub V of h, is within the square root of log of 2 over delta, over 2 m sub v, of the true risk, with probability at least 1 minus delta. Right, the team’s: S goes to the learner, which outputs sixty filters; the test set feeds both pick smallest and report it, which reports 0.165. A note says the test set chose the hypothesis it grades.',
      'A validation set that never influenced h measures it honestly. The team’s test set both picked the filter and graded it.',
      holdout),
    fig('union', [420, 480], 'Seven intervals hold at once',
      'Seven candidates, the filters after 6 to 12 rounds, scored on 200 messages. Each is a row with a filled dot at its validation risk and an interval of plus or minus epsilon, 0.119, around it; each interval contains a hollow dot at the candidate’s true risk. The candidate with the smallest validation risk, h hat, is h 11 at 0.165, ringed. The candidate with the smallest true risk, h circle, is h 9 at 0.200. Below, a bracket from 0.200 to 0.200 plus 2 epsilon, 0.438, contains h hat’s true risk, 0.208.',
      'With seven candidates on 200 messages every interval is ±0.119, and all seven hold together with probability at least 1 − δ. So ĥ’s true risk lands within 2ε of the best candidate’s.',
      union),
    fig('selection-curve', [452, 560], 'The model-selection curve and three grids',
      'Over T = 1 to 64 rounds: the empirical risk on the 100 training examples drops quickly and flattens near 0.13; the validation risk on 1,000 messages falls, bottoms near T = 9 at 0.191 and climbs to about 0.23; the true risk, dashed, follows it. Below, three grids as rows of ticks with each pick ringed: {1, 30, 60} picks 30, true risk 0.242; the doubling grid 1, 2, 4 up to 64 picks 16, true risk 0.231; 6 to 12 picks 9, true risk 0.200.',
      'The validation risk bottoms out near T = 9 and climbs while the empirical risk stays flat. A grid that misses the bottom picks a worse filter and never knows it.',
      selectionCurve),
    fig('kfold', [320, 360], 'Five folds, five runs',
      'The training sequence of 100 examples split into five folds of 20, drawn as five blocks per row. In run i, fold i is held out and measured while the other four train. The one-feature learner’s held-out errors are 0.05, 0.05, 0.15, 0.15 and 0.00, average 0.08. Then the chosen learner is retrained on all 100 examples.',
      'Every example is held out once and trained on four times. The five held-out errors average to 0.08; the shipped hypothesis is retrained on all of S.',
      kfold, 6),
    fig('split', [306, 380], 'Splitting 2,500 labels',
      'Two bars of 2,500 labels. With the doubling grid, 7 candidates: train 635, validation 1,127, test 738. The validation set guarantees the pick is within 0.1 of the best of the 7; the test set reports within 0.05 of the truth. With every round, 64 candidates: train only 192, validation 1,570, test 738. The test set is the same size in both.',
      'Validation pays for every candidate, so 64 candidates leave only 192 labels to train on. The test set checks one hypothesis and costs 738 either way.',
      split),
    fig('decomposition', [318, 420], 'Three pieces of the true risk',
      'Stacked bars for T = 1, 11 and 64. Bottom, the empirical risk: 0.27, 0.15, 0.15. Middle, validation minus empirical: 0.081, 0.044, 0.081. Top, true minus validation: 0.024, 0.014, 0.018. Totals, the true risk: 0.375, 0.208, 0.249. T = 1 underfits, with a tall empirical risk; T = 64 overfits, with a middle piece nearly double that of T = 11.',
      'True risk = (true − validation) + (validation − empirical) + empirical. One round underfits; sixty-four rounds overfit.',
      decomposition),
    fig('learning-curves', [372, 640], 'Two learning curves',
      'Two panels over training sizes 25, 100, 400 and 1,600. Left, the memorizer: empirical risk 0.00 at every size and validation risk 0.48 at every size, just under a dashed line at one half. Right, the one-feature learner: empirical risk 0.16 at 25, then 0.10; validation risk 0.10 at every size, on a dashed line at the approximation error, 0.10.',
      'The memorizer fits every prefix and learns nothing: its validation risk sits near 1/2. The one-feature learner meets its approximation error, 0.10, from 100 examples on.',
      learningCurves),
  ];
};
