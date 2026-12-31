export default k => {
  const { g, line, path, rect, circle, text, step, plot } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(p => (typeof p === 'string' ? esc(p)
      : p.sub ? `<tspan class="l12a-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
        : `<tspan class="l12a-sub" baseline-shift="super">${esc(p.sup)}</tspan>`)).join('')}</text>`;
  const plen = parts => parts.reduce((n, p) => n + (typeof p === 'string' ? p : p.sub || p.sup).length, 0);
  const plate = (x, y, parts, cls = 'k-label', anchor = 'start') => {
    const w = plen(parts) * 7.44 + 8;
    const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w + 4 : x - 4;
    return g({}, rect(left, y - 12, w, 17, { cls: 'k-mask' }), rich(x, y, parts, cls, anchor));
  };
  const poly = (P, pts) => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${r2(P.X(a))} ${r2(P.Y(b))}`).join('');
  const samp = (fn, a, b, n = 200) => k.range(0, n).map(i => { const t = a + (b - a) * i / n; return [t, fn(t)]; });
  const dot = (x, y, r = 4) => circle(x, y, r, { cls: 'l12a-dot' });
  const hollow = (x, y, r = 4) => circle(x, y, r, { cls: 'l12a-hollow' });
  const square = (x, y, s = 4) => rect(x - s, y - s, 2 * s, 2 * s, { cls: 'l12a-sq' });
  const clip = (id, P) => `<clipPath id="${id}"><rect x="${r2(P.x0)}" y="${r2(P.y0)}" width="${r2(P.w)}" height="${r2(P.h)}"/></clipPath>`;
  const keyRow = (items, x0, y0, dx, dy, cols) => items.map(([mark, parts], i) => {
    const x = x0 + (i % cols) * dx, y = y0 + Math.floor(i / cols) * dy;
    return g({}, mark(x, y), rich(x + 38, y, parts, 'k-label', 'start'));
  });
  const keyLine = cls => (x, y) => [line(x, y - 4, x + 28, y - 4, { cls })];
  const xAxis = (P, ticks) => [
    line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }),
    ticks.map(([v, s]) => text(P.X(v), P.y1 + 18, s, { cls: 'k-tick' })),
  ];
  const yAxis = (P, ticks) => [
    ticks.map(([v]) => line(P.x0, P.Y(v), P.x1, P.Y(v), { cls: 'k-grid' })),
    ticks.map(([v, s]) => text(P.x0 - 8, P.Y(v) + 4, s, { anchor: 'end', cls: 'k-tick' })),
  ];

  const sp = x => Math.log(1 + Math.exp(x));
  const dsp = x => 1 / (1 + Math.exp(-x));

  const staircase = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 44, y: 44, w: 256, h: 210, xs: [-1, 1], ys: [0, 1.1] })
      : plot({ x: 56, y: 44, w: 500, h: 220, xs: [-1, 1], ys: [0, 1.1] });
    const ticks = [0, 0.2, 0.4, 0.6, 0.8, 1].map(v => [v, v.toFixed(1)]);
    const xt = [[-1, '−1'], [-0.5, '−0.5'], [0, '0'], [0.5, '0.5'], [1, '1']];
    const m = P.X(0);
    const ky = P.y1 + 66;
    return [
      yAxis(P, ticks),
      xAxis(P, xt),
      text(P.x0 - 40, P.y0 - 18, '0-1 risk', { anchor: 'start', cls: 'k-tick' }),
      text(P.x1, P.y1 + 36, 'knob t', { anchor: 'end', cls: 'k-tick' }),
      line(P.X(-1), P.Y(0.8), P.X(1), P.Y(0.2), { cls: 'k-curve-soft' }),
      line(P.X(-1), P.Y(0.8), m - 4, P.Y(0.8), { cls: 'l12a-risk' }),
      line(m + 4, P.Y(0.2), P.X(1), P.Y(0.2), { cls: 'l12a-risk' }),
      line(m, P.Y(0.5) - 5, m, P.Y(1.0) + 5, { cls: 'l12a-gap' }),
      hollow(m, P.Y(0.8)), hollow(m, P.Y(0.2)),
      dot(P.X(-1), P.Y(0.8)), dot(P.X(1), P.Y(0.2)),
      circle(m, P.Y(1.0), 5, { cls: 'l12a-dot-accent' }),
      square(m, P.Y(0.5)),
      plate(m + 12, P.Y(1.0) + 4, ['1.0 at t = 0'], 'k-num-accent'),
      plate(m - 12, P.Y(0.5) + 4, ['stick: 0.5'], 'k-num', 'end'),
      keyRow([
        [(x, y) => [line(x, y - 4, x + 28, y - 4, { cls: 'l12a-risk' }), dot(x + 14, y - 4, 3)], ['0-1 risk']],
        [keyLine('k-curve-soft'), ['stick from 0.8 to 0.2']],
      ], ph ? 12 : P.x0, ky, ph ? 0 : 200, 22, ph ? 1 : 2),
    ];
  };

  const crescentPath = (cx, cy) => {
    const R = 50, r = 42, c = 22;
    const ix = (R * R - r * r + c * c) / (2 * c), iy = Math.sqrt(R * R - ix * ix);
    return `M${r2(cx + ix)} ${r2(cy - iy)}A${R} ${R} 0 1 0 ${r2(cx + ix)} ${r2(cy + iy)}A${r} ${r} 0 1 1 ${r2(cx + ix)} ${r2(cy - iy)}Z`;
  };
  const convexSet = L => {
    const ph = L.phone;
    const centers = ph ? [[88, 96], [232, 96], [88, 292], [232, 292]] : [[78, 110], [226, 110], [374, 110], [522, 110]];
    const seg = (a, b, out) => [
      line(a[0], a[1], b[0], b[1], { cls: 'l12a-seg' }),
      out ? line(out[0][0], out[0][1], out[1][0], out[1][1], { cls: 'l12a-seg-out' }) : '',
      dot(a[0], a[1], 3.5), dot(b[0], b[1], 3.5),
    ];
    const verdict = (cx, cy, ok, name) => [
      text(cx, cy + 76, name, { cls: 'k-name' }),
      ok ? k.check(cx - 34, cy + 98) : k.cross(cx - 34, cy + 98),
      text(cx - 18, cy + 103, ok ? 'convex' : 'not convex', { anchor: 'start', cls: ok ? 'k-label' : 'k-num-accent' }),
    ];
    const [d, t, c, r] = centers;
    return [
      circle(d[0], d[1], 50, { cls: 'l12a-set' }),
      seg([d[0] - 30, d[1] + 18], [d[0] + 26, d[1] - 24]),
      verdict(d[0], d[1], true, 'disc'),
      rich(d[0], d[1] + 124, ['‖w‖ ≤ B is convex'], 'k-num', 'middle'),
      path(`M${t[0]} ${t[1] - 52}L${t[0] + 54} ${t[1] + 44}L${t[0] - 54} ${t[1] + 44}Z`, { cls: 'l12a-set' }),
      seg([t[0] - 32, t[1] + 32], [t[0] + 8, t[1] - 22]),
      verdict(t[0], t[1], true, 'triangle'),
      path(crescentPath(c[0], c[1]), { cls: 'l12a-set' }),
      seg([c[0] + 5, c[1] - 45], [c[0] + 5, c[1] + 45], [[c[0] + 5, c[1] - 38.4], [c[0] + 5, c[1] + 38.4]]),
      verdict(c[0], c[1], false, 'crescent'),
      path(`M${r[0] - 50} ${r[1]}A50 50 0 1 0 ${r[0] + 50} ${r[1]}A50 50 0 1 0 ${r[0] - 50} ${r[1]}ZM${r[0] - 26} ${r[1]}A26 26 0 1 1 ${r[0] + 26} ${r[1]}A26 26 0 1 1 ${r[0] - 26} ${r[1]}Z`, { cls: 'l12a-set', 'fill-rule': 'evenodd' }),
      seg([r[0] - 38, r[1]], [r[0] + 38, r[1]], [[r[0] - 26, r[1]], [r[0] + 26, r[1]]]),
      verdict(r[0], r[1], false, 'ring'),
      keyRow([
        [keyLine('l12a-seg'), ['segment inside the set']],
        [keyLine('l12a-seg-out'), ['segment outside the set']],
      ], ph ? 16 : 40, ph ? 468 : 296, ph ? 0 : 280, 22, ph ? 1 : 2),
    ];
  };

  const chord = L => {
    const ph = L.phone;
    const A = ph ? plot({ x: 24, y: 52, w: 272, h: 190, xs: [-2.5, 1.8], ys: [-0.4, 5] })
      : plot({ x: 60, y: 52, w: 480, h: 210, xs: [-2.5, 1.8], ys: [-0.4, 5] });
    const f = x => x * x;
    const u = -2, v = 1, a = 0.25, mx = a * u + (1 - a) * v;
    const ch = a * f(u) + (1 - a) * f(v);
    return [
      line(A.x0, A.Y(0), A.x1, A.Y(0), { cls: 'k-axis' }),
      path(poly(A, samp(f, -2.3, 1.8)), { cls: 'k-curve' }),
      line(A.X(u), A.Y(f(u)), A.X(v), A.Y(f(v)), { cls: 'k-curve-soft' }),
      line(A.X(mx), A.Y(f(mx)) - 6, A.X(mx), A.Y(ch) + 6, { cls: 'k-guide' }),
      [u, v].map(t => line(A.X(t), A.Y(0), A.X(t), A.Y(f(t)), { cls: 'k-guide' })),
      dot(A.X(u), A.Y(f(u))), dot(A.X(v), A.Y(f(v))),
      dot(A.X(mx), A.Y(f(mx))), square(A.X(mx), A.Y(ch)),
      text(A.X(u), A.Y(0) + 18, 'u = −2', { cls: 'k-tick' }),
      text(A.X(v) + 6, A.Y(0) + 18, 'v = 1', { cls: 'k-tick' }),
      plate(A.X(mx) + 10, A.Y(ch) - 8, ['stick 1.75'], 'k-num', 'start'),
      plate(A.X(mx), A.Y(0) + 36, ['graph 0.0625'], 'k-num', 'middle'),
      keyRow([
        [keyLine('k-curve'), ['the graph of x², ', 'never above']],
        [keyLine('k-curve-soft'), ['the stick']],
      ], ph ? 12 : A.x0, A.y1 + 68, ph ? 0 : 280, 22, ph ? 1 : 2),
    ];
  };

  const epigraph = L => {
    const ph = L.phone, sl = L.slug;
    const B = ph ? plot({ x: 24, y: 40, w: 272, h: 190, xs: [-1.8, 1.8], ys: [-0.3, 2.6] })
      : plot({ x: 110, y: 40, w: 380, h: 210, xs: [-1.8, 1.8], ys: [-0.3, 2.6] });
    const fw = x => (x * x - 1) * (x * x - 1);
    const p = [-1.2, 0.6], q = [1.3, 0.8];
    const segY = x => p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]);
    const xs = k.range(p[0], q[0], 0.001).filter(x => fw(x) > segY(x));
    const o0 = xs[0], o1 = xs[xs.length - 1];
    const top = B.ys[1];
    const epi = `M${r2(B.X(-1.8))} ${r2(B.Y(top))}` + samp(fw, -1.8, 1.8).filter(([, y]) => y <= top + 1).map(([x, y]) => `L${r2(B.X(x))} ${r2(B.Y(Math.min(y, top)))}`).join('') + `L${r2(B.X(1.8))} ${r2(B.Y(top))}Z`;
    return [
      clip(`${sl}-clipB`, B),
      g({ 'clip-path': `url(#${sl}-clipB)` }, path(epi, { cls: 'l12a-epi' }), path(poly(B, samp(fw, -1.8, 1.8)), { cls: 'k-curve' })),
      line(B.x0, B.Y(0), B.x1, B.Y(0), { cls: 'k-axis' }),
      line(B.X(p[0]), B.Y(p[1]), B.X(q[0]), B.Y(q[1]), { cls: 'l12a-seg' }),
      line(B.X(o0), B.Y(segY(o0)), B.X(o1), B.Y(segY(o1)), { cls: 'l12a-seg-out' }),
      dot(B.X(p[0]), B.Y(p[1])), dot(B.X(q[0]), B.Y(q[1])),
      plate(B.X(0), B.Y(2.15), ['shaded: on and above the graph'], 'k-label', 'middle'),
      plate(B.X(0), B.Y(0) + 22, ['dotted: the stick leaves it'], 'k-num-accent', 'middle'),
    ];
  };

  const downhill = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 20, y: 40, w: 280, h: 220, xs: [-1, 6], ys: [0, 4.8] })
      : plot({ x: 40, y: 30, w: 520, h: 230, xs: [-1, 6], ys: [0, 4.8] });
    const f = x => (x - 3) * (x - 3) / 4 + 0.5;
    const u = 0, v = 5, a = 0.14;
    const sx = u + a * (v - u), sy = f(u) + a * (f(v) - f(u));
    return [
      rect(P.X(-0.9), P.y0, P.X(0.9) - P.X(-0.9), P.h, { cls: 'l12a-band' }),
      line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }),
      path(poly(P, samp(f, -0.9, 6)), { cls: 'k-curve' }),
      line(P.X(u), P.Y(f(u)), P.X(v), P.Y(f(v)), { cls: 'k-curve-soft' }),
      line(P.X(sx), P.Y(sy) + 5, P.X(sx), P.Y(f(sx)) - 6, { cls: 'k-guide' }),
      dot(P.X(u), P.Y(f(u)), 5), square(P.X(sx), P.Y(sy)), dot(P.X(v), P.Y(f(v)), 5),
      circle(P.X(sx), P.Y(f(sx)), 5, { cls: 'l12a-dot-accent' }),
      plate(P.X(u) + 8, P.Y(f(u)) - 10, ['you, u'], 'k-num', 'start'),
      plate(P.X(v), P.Y(f(v)) - 14, [ph ? 'lower, v' : 'lower, far away: v'], 'k-num', 'middle'),
      plate(P.X(sx) + 8, P.Y(f(sx)) + 16, ['already lower'], 'k-num-accent', 'start'),
      plate(P.X(0), P.y1 + 18, ['next to you'], 'k-label', 'middle'),
      keyRow([
        [keyLine('k-curve'), ['a convex function']],
        [keyLine('k-curve-soft'), ['the stick from u to v']],
      ], ph ? 12 : P.x0, P.y1 + 48, ph ? 0 : 260, 22, ph ? 1 : 2),
    ];
  };

  const certificate = L => {
    const ph = L.phone;
    const f = x => (x - 1) * (x - 1) / 8 + 0.5, df = x => (x - 1) / 4;
    const panel = (i, w, name, drop) => {
      const P = ph ? plot({ x: 30, y: 52 + i * 250, w: 270, h: 170, xs: [-3.6, 3.6], ys: [-2.4, 2.8] })
        : plot({ x: 40 + i * 290, y: 52, w: 240, h: 210, xs: [-3.6, 3.6], ys: [-2.4, 2.8] });
      const tan = x => f(w) + df(w) * (x - w);
      return [
        text(P.x0, P.y0 - 20, name, { anchor: 'start', cls: 'k-name' }),
        yAxis(P, [[-2, '−2'], [0, '0'], [2, '2']]),
        xAxis(P, [[-3, '−3'], [0, '0'], [3, '3']]),
        path(poly(P, samp(f, -3.4, 3.4)), { cls: 'k-curve' }),
        line(P.X(-3), P.Y(tan(-3)), P.X(3.4), P.Y(tan(3.4)), { cls: 'k-curve-soft' }),
        line(P.X(-3), P.Y(f(w)), P.X(w), P.Y(f(w)), { cls: 'k-guide' }),
        line(P.X(-3), P.Y(f(w)), P.X(-3), P.Y(tan(-3)), { cls: 'l12a-gap' }),
        dot(P.X(w), P.Y(f(w)), 5),
        plate(P.X(w), P.Y(f(w)) - 12, ['w'], 'k-num', 'middle'),
        plate(P.X(-3) + 8, P.Y(-0.9), [drop], 'k-num-accent', 'start'),
      ];
    };
    return [
      panel(0, 3, 'far from the bottom', 'floor drops 3.0'),
      panel(1, 1.2, 'nearly flat', 'floor drops 0.21'),
      keyRow([
        [keyLine('k-curve'), ['the function']],
        [keyLine('k-curve-soft'), ['the floor: tangent at w']],
      ], ph ? 12 : 40, ph ? 52 + 250 + 170 + 56 : 316, ph ? 0 : 260, 22, ph ? 1 : 2),
      text(ph ? 12 : 40, ph ? 52 + 250 + 170 + 104 : 340, 'the ball: weights from −3 to 3', { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const tangent = L => {
    const ph = L.phone;
    const A = ph ? plot({ x: 36, y: 60, w: 264, h: 190, xs: [-4, 4], ys: [-3.4, 4.6] })
      : plot({ x: 44, y: 60, w: 340, h: 210, xs: [-4, 4], ys: [-3.4, 4.6] });
    const B = ph ? plot({ x: 36, y: 380, w: 264, h: 110, xs: [-2, 2], ys: [-0.6, 4] })
      : plot({ x: 424, y: 120, w: 150, h: 150, xs: [-2, 2], ys: [-0.6, 4] });
    const w = 1, fw = sp(w), s = dsp(w);
    const tan = u => fw + s * (u - w);
    return [
      text(A.x0, A.y0 - 30, 'f(u) = log(1 + exp(u))', { anchor: 'start', cls: 'k-name' }),
      yAxis(A, [[-2, '−2'], [0, '0'], [2, '2'], [4, '4']]),
      xAxis(A, [[-4, '−4'], [-2, '−2'], [0, '0'], [1, 'w = 1'], [3, '3']]),
      text(A.x1, A.y1 + 36, 'u', { anchor: 'end', cls: 'k-math' }),
      path(poly(A, samp(tan, -4, 4)), { cls: 'k-curve-soft' }),
      path(poly(A, samp(sp, -4, 4)), { cls: 'k-curve' }),
      line(A.X(w), A.Y(fw) + 6, A.X(w), A.y1, { cls: 'k-guide' }),
      dot(A.X(w), A.Y(fw)),
      plate(A.X(3.9), A.Y(-2.4), ['tangent: f(w) + ⟨∇f(w), u − w⟩'], 'k-num', 'end'),
      plate(A.X(-3.9), A.Y(3.6), [ph ? 'graph above its tangent' : 'graph above the tangent everywhere'], 'k-label', 'start'),
      text(B.x0, B.y0 - (ph ? 30 : 42), ph ? 'u², tangent at its bottom' : 'u², tangent', { anchor: 'start', cls: 'k-name' }),
      ph ? '' : text(B.x0, B.y0 - 24, 'at its bottom', { anchor: 'start', cls: 'k-name' }),
      line(B.x0, B.y1, B.x1, B.y1, { cls: 'k-axis' }),
      path(poly(B, samp(x => x * x, -2, 2)), { cls: 'k-curve' }),
      line(B.x0, B.Y(0), B.x1, B.Y(0), { cls: 'k-curve-soft' }),
      dot(B.X(0), B.Y(0)),
      text(B.X(0), B.y1 + 18, '0', { cls: 'k-tick' }),
      plate(B.X(0), B.y1 + 42, ['zero gradient:'], 'k-num-accent', 'middle'),
      plate(B.X(0), B.y1 + 58, ['global minimum'], 'k-num-accent', 'middle'),
      keyRow([
        [keyLine('k-curve'), ['the function']],
        [keyLine('k-curve-soft'), ['its tangent']],
      ], ph ? 12 : A.x0, ph ? B.y1 + 96 : A.y1 + 66, ph ? 0 : 220, 22, ph ? 1 : 2),
    ];
  };

  const lipschitz = L => {
    const ph = L.phone, sl = L.slug;
    const hinge = a => Math.max(0, 1 - a);
    const spec = [
      { name: ['max(0, 1 − a), ρ = 1'], fn: hinge, xs: [-2, 4], ys: [-2.4, 4], apex: 1, rho: 1, yt: [[-2, '−2'], [0, '0'], [2, '2']], xt: [[-1, '−1'], [1, '1'], [3, '3']] },
      { name: ['x', { sup: '3' }, ', ρ = 3'], fn: x => x * x * x, xs: [-1.6, 2.3], ys: [-9, 11], apex: 0, rho: 3, yt: [[-5, '−5'], [0, '0'], [5, '5']], xt: [[-1, '−1'], [1, '1'], [2, '2']] },
      { name: ['softplus, ρ = 1'], fn: sp, xs: [-3, 3], ys: [-2.6, 3.6], apex: 0, rho: 1, yt: [[-2, '−2'], [0, '0'], [2, '2']], xt: [[-2, '−2'], [0, '0'], [2, '2']] },
    ];
    const panels = spec.map((S, i) => {
      const P = ph ? plot({ x: 48, y: 52 + i * 220, w: 248, h: 140, xs: S.xs, ys: S.ys })
        : plot({ x: 44 + i * 196, y: 56, w: 144, h: 190, xs: S.xs, ys: S.ys });
      const x0 = S.apex, y0 = S.fn(x0), far = Math.max(Math.abs(S.xs[0]), S.xs[1]) + 1;
      const cone = `M${r2(P.X(x0))} ${r2(P.Y(y0))}L${r2(P.X(x0 + far))} ${r2(P.Y(y0 + S.rho * far))}L${r2(P.X(x0 + far))} ${r2(P.Y(y0 - S.rho * far))}Z`
        + `M${r2(P.X(x0))} ${r2(P.Y(y0))}L${r2(P.X(x0 - far))} ${r2(P.Y(y0 + S.rho * far))}L${r2(P.X(x0 - far))} ${r2(P.Y(y0 - S.rho * far))}Z`;
      const edges = [1, -1].map(sg => path(`M${r2(P.X(x0 - far))} ${r2(P.Y(y0 - sg * S.rho * far))}L${r2(P.X(x0 + far))} ${r2(P.Y(y0 + sg * S.rho * far))}`, { cls: 'l12a-cone-edge' }));
      const id = `${sl}-clip${i}`;
      const extra = i === 1 ? [
        rect(P.X(-1), P.y0, P.X(1) - P.X(-1), P.h, { cls: 'l12a-band' }),
      ] : [];
      const marks = i === 1 ? [
        line(P.X(2), P.Y(6), P.X(2), P.Y(8), { cls: 'l12a-gap' }),
        circle(P.X(2), P.Y(8), 5, { cls: 'l12a-dot-accent' }),
        square(P.X(2), P.Y(6)),
        plate(P.X(2) - 10, P.Y(8) - 4, ['8'], 'k-num-accent', 'end'),
        plate(P.X(2) - 10, P.Y(6) + 12, ['6'], 'k-num', 'end'),
      ] : [];
      return g({},
        clip(id, P),
        rich(P.x0, P.y0 - 20, S.name, 'k-name', 'start'),
        g({ 'clip-path': `url(#${id})` }, extra, path(cone, { cls: 'l12a-cone' }), edges, path(poly(P, samp(S.fn, S.xs[0], S.xs[1])), { cls: 'k-curve' })),
        line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }),
        S.yt.map(([v, s]) => text(P.x0 - 6, P.Y(v) + 4, s, { anchor: 'end', cls: 'k-tick' })),
        S.xt.map(([v, s]) => text(P.X(v), P.y1 + 18, s, { cls: 'k-tick' })),
        dot(P.X(x0), P.Y(y0), 3.5),
        marks);
    });
    const ky = ph ? 52 + 3 * 220 - 20 : 316;
    return [
      panels,
      keyRow([
        [(x, y) => [rect(x + 2, y - 11, 24, 14, { cls: 'l12a-cone' }), line(x + 2, y - 11, x + 26, y - 11, { cls: 'l12a-cone-edge' })], ['cone of slope ±ρ through the dot']],
        [(x, y) => [rect(x + 2, y - 11, 24, 14, { cls: 'l12a-band' })], ['x', { sup: '3' }, ' is 3-Lipschitz on |x| ≤ 1']],
      ], ph ? 12 : 44, ky, 0, 22, 1),
      rich(ph ? 12 : 44, ky + 48, ['x', { sup: '3' }, ' at 2: 8, past the cone’s 6'], 'k-num-accent', 'start'),
    ];
  };

  const sandwich = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 36, y: 40, w: 264, h: 240, xs: [-3, 3.6], ys: [-2.6, 4.6] })
      : plot({ x: 44, y: 40, w: 520, h: 250, xs: [-3, 3.6], ys: [-2.6, 4.6] });
    const w = 2, beta = 0.25, fw = sp(w), s = dsp(w);
    const v = w - s / beta, fv = sp(v), cmin = fw - s * s / (2 * beta);
    const tan = u => fw + s * (u - w);
    const ceil = u => tan(u) + beta / 2 * (u - w) ** 2;
    const bx1 = P.X(v) - 10, bx2 = P.X(v) + 10;
    const lx = P.X(v) + 22;
    const ky = P.y1 + (ph ? 56 : 52);
    return [
      yAxis(P, [[-2, '−2'], [0, '0'], [2, '2'], [4, '4']]),
      xAxis(P, [[-3, '−3'], [v, ph ? 'v' : 'v = −1.523'], [0, '0'], [w, 'w = 2']]),
      step(1, 'softplus, solid',
        path(poly(P, samp(sp, -3, 3.6)), { cls: 'k-curve', anim: { k: 'draw', d: 0, len: 1.2 }, pathLength: 1 })),
      step(2, 'tangent floor below, quadratic ceiling above',
        g({ anim: { k: 'in', d: 1.2, len: 1 } },
          path(poly(P, samp(tan, -3, 3.6)), { cls: 'k-curve-soft' }),
          path(poly(P, samp(ceil, -3, 3.6)), { cls: 'l12a-ceil' }))),
      dot(P.X(w), P.Y(fw)),
      step(3, 'the step from w = 2 to v = −1.523',
        g({ anim: { k: 'in', d: 2.4, len: 0.8 } },
          line(P.X(v), P.Y(fw), P.X(w) - 6, P.Y(fw), { cls: 'k-guide' }),
          k.arrow(L.slug, [[P.X(w) - 8, P.Y(fw) - 14], [P.X(v) + 8, P.Y(fw) - 14]]),
          plate((P.X(w) + P.X(v)) / 2, P.Y(fw) - 24, ph ? ['step 4 · 0.8808 left'] : ['step v = w − f′(w)/β = 2 − 4 · 0.8808'], 'k-num', 'middle'),
          dot(P.X(v), P.Y(fv)), square(P.X(v), P.Y(cmin)))),
      step(4, 'guaranteed drop 1.5516, actual drop 1.9297',
        g({ anim: { k: 'in', d: 3.4, len: 0.8 } },
          line(bx1, P.Y(fw), bx1, P.Y(cmin), { cls: 'l12a-bracket' }),
          line(bx1 - 4, P.Y(cmin), bx1 + 4, P.Y(cmin), { cls: 'l12a-bracket' }),
          line(bx2, P.Y(fw), bx2, P.Y(fv), { cls: 'l12a-gap' }),
          line(bx2 - 4, P.Y(fv), bx2 + 4, P.Y(fv), { cls: 'l12a-gap' }),
          plate(lx, P.Y(1.75), ['guaranteed drop 1.5516'], 'k-num', 'start'),
          plate(lx, P.Y(1.75) + 18, ['actual drop 1.9297'], 'k-num-accent', 'start'))),
      keyRow([
        [keyLine('k-curve'), ['softplus f']],
        [keyLine('k-curve-soft'), ['tangent at w: floor']],
        [keyLine('l12a-ceil'), ['tangent + (β/2)(v − w)', { sup: '2' }, ': ceiling']],
      ], ph ? 12 : P.x0, ky, ph ? 0 : 200, 22, ph ? 1 : 2),
      text(ph ? 12 : P.x0, ky + (ph ? 70 : 48), 'β = 1/4', { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const css = [
    '.k-fig .l12a-sub { font-size: var(--text-fig); }',
    '.k-fig .l12a-dot { fill: var(--ink); }',
    '.k-fig .l12a-dot-accent { fill: var(--accent); }',
    '.k-fig .l12a-hollow { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l12a-sq { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l12a-risk { stroke: var(--ink); stroke-width: var(--line-mark); fill: none; }',
    '.k-fig .l12a-gap { stroke: var(--accent); stroke-width: var(--line-mark); }',
    '.k-fig .l12a-bracket { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l12a-disc { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 4 3; }',
    '.k-fig .l12a-set { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l12a-seg { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l12a-seg-out { stroke: var(--accent); stroke-width: var(--line-mark); stroke-dasharray: 2 4; stroke-linecap: round; }',
    '.k-fig .l12a-epi { fill: var(--paper-2); }',
    '.k-fig .l12a-cone { fill: var(--paper-2); }',
    '.k-fig .l12a-cone-edge { stroke: var(--ink-soft); stroke-width: var(--line-hair); stroke-dasharray: 5 4; fill: none; }',
    '.k-fig .l12a-band { fill: var(--rule); opacity: 0.6; }',
    '.k-fig .l12a-ceil { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 1 4; stroke-linecap: round; fill: none; }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 12a · convexity', css, body: (kk, L) => body(L),
  });

  return [
    fig('staircase', [380, 410], 'Terraces and a cliff',
      'The 0-1 risk of the ten messages as one knob t turns from minus 1 to 1. It is flat at 0.8 for every negative t, 1.0 exactly at t equal 0, and flat at 0.2 for every positive t. A dashed straight stick from 0.8 to 0.2 is at 0.5 in the middle, half the risk there.',
      'Two flat terraces and a spike between them. At t = 0 the risk is 1.0, twice the height of the stick.',
      staircase),
    fig('convex-set', [340, 520], 'Convex and not convex',
      'Four shapes. A disc and a triangle each hold a segment between two of their points entirely inside, so they are convex; the disc is the set of w with norm at most B. A crescent and a ring each have two points whose segment crosses the gap, so they are not convex.',
      'Every segment between two points of a convex set stays inside it. In the crescent and the ring, a segment between two members crosses the hole.',
      convexSet),
    fig('chord', [360, 340], 'The graph stays under the stick',
      'The function x squared with points u equal minus 2 and v equal 1 and the straight stick between their points on the graph. A quarter of the way, at 0.25, the graph is at 0.0625 and the stick at 1.75.',
      'The stick from u to v never dips under the graph of x².',
      chord),
    fig('epigraph', [290, 270], 'An epigraph with a dent',
      'A function with two dips. Its epigraph, the region on and above the graph, is shaded, and the segment between two points of the epigraph passes under the hump, leaving the shaded region.',
      'This function has two dips, so its epigraph has a dent: a segment between two of its points leaves it.',
      epigraph),
    fig('downhill', [340, 350], 'Why a lower point far away means a lower point nearby',
      'A bowl shaped function. You stand at u on the left. A lower point v is far to the right. The straight stick from u to v runs downhill from the start, and the graph lies under it, so a point right next to u is already lower than u.',
      'The stick to a lower point runs downhill at once, and a convex graph stays under it.',
      downhill),
    fig('certificate', [360, 610], 'How far can the floor fall?',
      'Two copies of the same convex function with a tangent at a point w. Far from the bottom, at w equal 3, the tangent is steep and falls 3.0 below the height at w by the left end of the ball at minus 3. Nearly flat, at w equal 1.2, the tangent falls only 0.21 by the same end.',
      'Nothing in the ball can be lower than the floor. A steep floor allows a big gap, 3.0. A nearly flat one allows 0.21. The real gaps here are smaller still: 0.5 and 0.005.',
      certificate),
    fig('tangent', [370, 640], 'The tangent is a floor',
      'The function log of one plus exp of u from minus 4 to 4, with its tangent at w equal 1, f of w plus the gradient times u minus w, drawn across the whole range and below the graph everywhere. Beside it, u squared with its flat tangent at its bottom: zero gradient there, and that point is the global minimum.',
      'The tangent at one point stays under the whole graph of a convex function, not just near the point. Where the tangent is flat, nothing is lower.',
      tangent),
    fig('lipschitz', [390, 790], 'Cones of slope ρ',
      'Three panels. The shortfall max of 0 and 1 minus a with the cone of slopes plus and minus 1 through its kink at 1: the graph never leaves it. x cubed with the cone of slope plus and minus 3 through the origin: at x equal 2 the graph is at 8, above the cone’s 6; on the shaded strip from minus 1 to 1, x cubed is 3-Lipschitz. Softplus with the cone of slope plus and minus 1 through its point at 0: the graph stays inside.',
      'A ρ-Lipschitz graph never leaves the cone of slope ±ρ through any of its points. The shortfall and softplus fit the ρ = 1 cone; x³ escapes the ρ = 3 cone, 8 against 6 at x = 2.',
      lipschitz),
    fig('sandwich', [400, 470], 'Floor below, ceiling above',
      'Softplus with beta one quarter around w equal 2: its tangent at w below the graph, and the tangent plus one eighth of the squared distance above it. A step of four times the slope 0.8808 to the left lands at v equal minus 1.523, the bottom of the ceiling. The ceiling guarantees a drop of 1.5516 from f of w; the function actually drops by 1.9297.',
      'Convexity puts the tangent under the graph and smoothness puts a bowl over it. The step of size 1/β to the bottom of the bowl is guaranteed to drop 1.5516; softplus actually drops 1.9297.',
      sandwich, 4),
  ];
};
