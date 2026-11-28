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
    const P = ph ? plot({ x: 44, y: 44, w: 256, h: 200, xs: [0, 1], ys: [0, 1.1] })
      : plot({ x: 56, y: 44, w: 340, h: 210, xs: [0, 1], ys: [0, 1.1] });
    const ticks = [0, 0.2, 0.4, 0.6, 0.8, 1].map(v => [v, v.toFixed(1)]);
    const xt = [[0, '0'], [0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75'], [1, '1']];
    const m = P.X(0.5);
    const cx = ph ? 160 : 500, cy = ph ? P.y1 + 166 : 132, R = ph ? 44 : 52;
    const ky = ph ? cy + R + 60 : P.y1 + 84;
    return [
      yAxis(P, ticks),
      xAxis(P, xt),
      text(P.x0 - 40, P.y0 - 18, '0-1 risk', { anchor: 'start', cls: 'k-tick' }),
      text(P.x1, P.y1 + 36, 'α along the walk', { anchor: 'end', cls: 'k-tick' }),
      rich(P.X(0), P.y1 + 54, ['−w°'], 'k-num', 'middle'),
      rich(P.X(1), P.y1 + 54, ['w°'], 'k-num', 'middle'),
      line(P.X(0), P.Y(0.8), P.X(1), P.Y(0.2), { cls: 'k-curve-soft' }),
      line(P.X(0), P.Y(0.8), m - 4, P.Y(0.8), { cls: 'l12a-risk' }),
      line(m + 4, P.Y(0.2), P.X(1), P.Y(0.2), { cls: 'l12a-risk' }),
      line(m, P.Y(0.5) - 5, m, P.Y(1.0) + 5, { cls: 'l12a-gap' }),
      hollow(m, P.Y(0.8)), hollow(m, P.Y(0.2)),
      dot(P.X(0), P.Y(0.8)), dot(P.X(1), P.Y(0.2)),
      circle(m, P.Y(1.0), 5, { cls: 'l12a-dot-accent' }),
      square(m, P.Y(0.5)),
      plate(m + 12, P.Y(1.0) + 4, ['risk 1.0 at w = 0'], 'k-num-accent'),
      plate(m - 12, P.Y(0.5) + 4, ['chord 0.5'], 'k-num', 'end'),
      circle(cx, cy, R, { cls: 'l12a-disc' }),
      dot(cx, cy, 3.5),
      rich(cx, cy - 10, ['−w°'], 'k-num', 'middle'),
      line(cx, cy, cx + R, cy, { cls: 'k-guide' }),
      text(cx, cy - R - 28, 'around −w°: risk 0.8', { cls: 'k-label' }),
      text(cx, cy - R - 12, 'everywhere in here', { cls: 'k-label' }),
      text(cx, cy + R + 22, 'radius 0.218', { cls: 'k-tick' }),
      keyRow([
        [(x, y) => [line(x, y - 4, x + 28, y - 4, { cls: 'l12a-risk' }), dot(x + 14, y - 4, 3)], ['0-1 risk on the walk']],
        [keyLine('k-curve-soft'), ['chord from 0.8 to 0.2']],
      ], ph ? 12 : P.x0 - 40, ky, ph ? 0 : 280, 22, ph ? 1 : 2),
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
    const ph = L.phone, sl = L.slug;
    const A = ph ? plot({ x: 24, y: 52, w: 272, h: 170, xs: [-2.5, 1.8], ys: [-0.4, 5] })
      : plot({ x: 24, y: 52, w: 260, h: 190, xs: [-2.5, 1.8], ys: [-0.4, 5] });
    const B = ph ? plot({ x: 24, y: 420, w: 272, h: 170, xs: [-1.8, 1.8], ys: [-0.3, 2.6] })
      : plot({ x: 316, y: 52, w: 260, h: 190, xs: [-1.8, 1.8], ys: [-0.3, 2.6] });
    const f = x => x * x;
    const u = -2, v = 1, a = 0.25, mx = a * u + (1 - a) * v;
    const ch = a * f(u) + (1 - a) * f(v);
    const left = [
      text(A.x0, A.y0 - 28, 'convex: graph below every chord', { anchor: 'start', cls: 'k-name' }),
      line(A.x0, A.Y(0), A.x1, A.Y(0), { cls: 'k-axis' }),
      path(poly(A, samp(f, -2.4, 1.8)), { cls: 'k-curve' }),
      line(A.X(u), A.Y(f(u)), A.X(v), A.Y(f(v)), { cls: 'k-curve-soft' }),
      line(A.X(mx), A.Y(f(mx)) - 6, A.X(mx), A.Y(ch) + 6, { cls: 'k-guide' }),
      [u, v].map(t => line(A.X(t), A.Y(0), A.X(t), A.Y(f(t)), { cls: 'k-guide' })),
      dot(A.X(u), A.Y(f(u))), dot(A.X(v), A.Y(f(v))),
      dot(A.X(mx), A.Y(f(mx))), square(A.X(mx), A.Y(ch)),
      text(A.X(u), A.Y(0) + 18, 'u', { cls: 'k-math' }),
      text(A.X(v) + 4, A.Y(0) + 18, 'v', { cls: 'k-math' }),
      plate(A.X(mx) + 8, A.Y(0) + 34, ['αu + (1 − α)v'], 'k-num', 'middle'),
      dot(A.x0 + 8, A.y1 + 66), rich(A.x0 + 20, A.y1 + 70, ['f(αu + (1 − α)v), on the graph'], 'k-num', 'start'),
      square(A.x0 + 8, A.y1 + 88), rich(A.x0 + 20, A.y1 + 92, ['≤ ', 'αf(u) + (1 − α)f(v), on the chord'], 'k-num', 'start'),
      text(A.x1, A.y0 - 6, 'α = 1/4', { anchor: 'end', cls: 'k-tick' }),
    ];
    const fw = x => (x * x - 1) * (x * x - 1);
    const p = [-1.2, 0.6], q = [1.3, 0.8];
    const segY = x => p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]);
    const xs = k.range(p[0], q[0], 0.001).filter(x => fw(x) > segY(x));
    const o0 = xs[0], o1 = xs[xs.length - 1];
    const top = B.ys[1];
    const epi = `M${r2(B.X(-1.8))} ${r2(B.Y(top))}` + samp(fw, -1.8, 1.8).filter(([, y]) => y <= top + 1).map(([x, y]) => `L${r2(B.X(x))} ${r2(B.Y(Math.min(y, top)))}`).join('') + `L${r2(B.X(1.8))} ${r2(B.Y(top))}Z`;
    const right = [
      clip(`${sl}-clipB`, B),
      text(B.x0, B.y0 - 28, 'not convex: the epigraph has a dent', { anchor: 'start', cls: 'k-name' }),
      g({ 'clip-path': `url(#${sl}-clipB)` }, path(epi, { cls: 'l12a-epi' }), path(poly(B, samp(fw, -1.8, 1.8)), { cls: 'k-curve' })),
      line(B.x0, B.Y(0), B.x1, B.Y(0), { cls: 'k-axis' }),
      line(B.X(p[0]), B.Y(p[1]), B.X(q[0]), B.Y(q[1]), { cls: 'l12a-seg' }),
      line(B.X(o0), B.Y(segY(o0)), B.X(o1), B.Y(segY(o1)), { cls: 'l12a-seg-out' }),
      dot(B.X(p[0]), B.Y(p[1])), dot(B.X(q[0]), B.Y(q[1])),
      plate(B.X(0), B.Y(2.15), ['epigraph: on and above'], 'k-label', 'middle'),
      plate(B.X(0), B.Y(2.15) + 16, ['the graph'], 'k-label', 'middle'),
      plate(B.X(0), B.Y(0) + 22, ['dotted part: leaves the epigraph'], 'k-num-accent', 'middle'),
    ];
    return [left, right];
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
      plate(B.X(0), B.Y(0) + 46, ['zero gradient:'], 'k-num-accent', 'middle'),
      plate(B.X(0), B.Y(0) + 62, ['global minimum'], 'k-num-accent', 'middle'),
      keyRow([
        [keyLine('k-curve'), ['the function']],
        [keyLine('k-curve-soft'), ['its tangent']],
      ], ph ? 12 : A.x0, ph ? B.y1 + 96 : A.y1 + 66, ph ? 0 : 220, 22, ph ? 1 : 2),
    ];
  };

  const lipschitz = L => {
    const ph = L.phone, sl = L.slug;
    const spec = [
      { name: ['|x|, ρ = 1'], fn: Math.abs, xs: [-3, 3], ys: [-3, 3.2], apex: 0, rho: 1, yt: [[-2, '−2'], [0, '0'], [2, '2']], xt: [[-2, '−2'], [0, '0'], [2, '2']] },
      { name: ['softplus, ρ = 1'], fn: sp, xs: [-3, 3], ys: [-2.6, 3.6], apex: 0, rho: 1, yt: [[-2, '−2'], [0, '0'], [2, '2']], xt: [[-2, '−2'], [0, '0'], [2, '2']] },
      { name: ['x', { sup: '2' }, ', ρ = 3'], fn: x => x * x, xs: [-2, 4.6], ys: [-14, 18], apex: 0, rho: 3, yt: [[-10, '−10'], [0, '0'], [10, '10']], xt: [[-1.5, '−1.5'], [1.5, '1.5'], [4, '4']] },
    ];
    const panels = spec.map((S, i) => {
      const P = ph ? plot({ x: 48, y: 52 + i * 220, w: 248, h: 140, xs: S.xs, ys: S.ys })
        : plot({ x: 44 + i * 196, y: 56, w: 144, h: 190, xs: S.xs, ys: S.ys });
      const x0 = S.apex, y0 = S.fn(x0), far = Math.max(Math.abs(S.xs[0]), S.xs[1]) + 1;
      const cone = `M${r2(P.X(x0))} ${r2(P.Y(y0))}L${r2(P.X(x0 + far))} ${r2(P.Y(y0 + S.rho * far))}L${r2(P.X(x0 + far))} ${r2(P.Y(y0 - S.rho * far))}Z`
        + `M${r2(P.X(x0))} ${r2(P.Y(y0))}L${r2(P.X(x0 - far))} ${r2(P.Y(y0 + S.rho * far))}L${r2(P.X(x0 - far))} ${r2(P.Y(y0 - S.rho * far))}Z`;
      const edges = [1, -1].map(sg => path(`M${r2(P.X(x0 - far))} ${r2(P.Y(y0 - sg * S.rho * far))}L${r2(P.X(x0 + far))} ${r2(P.Y(y0 + sg * S.rho * far))}`, { cls: 'l12a-cone-edge' }));
      const id = `${sl}-clip${i}`;
      const extra = i === 2 ? [
        rect(P.X(-1.5), P.y0, P.X(1.5) - P.X(-1.5), P.h, { cls: 'l12a-band' }),
      ] : [];
      const marks = i === 2 ? [
        line(P.X(4), P.Y(12), P.X(4), P.Y(16), { cls: 'l12a-gap' }),
        circle(P.X(4), P.Y(16), 5, { cls: 'l12a-dot-accent' }),
        square(P.X(4), P.Y(12)),
        plate(P.X(4) - 10, P.Y(16) + 2, ['16'], 'k-num-accent', 'end'),
        plate(P.X(4) - 10, P.Y(12) + 10, ['12'], 'k-num', 'end'),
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
        [(x, y) => [rect(x + 2, y - 11, 24, 14, { cls: 'l12a-band' })], ['x', { sup: '2' }, ' is 3-Lipschitz on |x| ≤ 1.5']],
      ], ph ? 12 : 44, ky, 0, 22, 1),
      rich(ph ? 12 : 44, ky + 48, ['x', { sup: '2' }, ' at 4: 16, past the cone’s 12'], 'k-num-accent', 'start'),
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
    fig('staircase', [380, 560], 'The 0-1 risk on a straight walk',
      'The 0-1 empirical risk of the ten messages along the straight walk from minus w circle at alpha 0 to w circle at alpha 1. It stays flat at 0.8 for alpha below one half, jumps to 1.0 at alpha one half where w is zero, and stays flat at 0.2 after. The dashed chord runs from 0.8 down to 0.2 and is at 0.5 in the middle, half the risk there. A disc of radius 0.218 around minus w circle has risk 0.8 everywhere inside it.',
      'Along the walk the risk sits on two flat terraces with a spike between them. At the midpoint it is 1.0, twice the chord’s 0.5, and every point near −w° has risk 0.8.',
      staircase),
    fig('convex-set', [340, 520], 'Convex and not convex',
      'Four shapes. A disc and a triangle each hold a segment between two of their points entirely inside, so they are convex; the disc is the set of w with norm at most B. A crescent and a ring each have two points whose segment crosses the gap, so they are not convex.',
      'Every segment between two points of a convex set stays inside it. In the crescent and the ring, a segment between two members crosses the hole.',
      convexSet),
    fig('chord', [360, 640], 'Below the chord, and an epigraph with a dent',
      'Left, the convex function u squared with points u and v, the chord between them dashed, and at the mixed point alpha u plus one minus alpha v, with alpha one quarter, the graph value below the chord value. Right, a function with two dips: its epigraph, the region on and above the graph, is shaded, and the segment between two points of the epigraph passes under the hump, leaving the shaded region.',
      'A convex graph lies on or below every chord. A function with two dips has an epigraph with a dent, and a segment between two of its points leaves it.',
      chord),
    fig('tangent', [370, 640], 'The tangent is a floor',
      'The function log of one plus exp of u from minus 4 to 4, with its tangent at w equal 1, f of w plus the gradient times u minus w, drawn across the whole range and below the graph everywhere. Beside it, u squared with its flat tangent at its bottom: zero gradient there, and that point is the global minimum.',
      'The tangent at one point stays under the whole graph of a convex function, not just near the point. Where the tangent is flat, nothing is lower.',
      tangent),
    fig('lipschitz', [390, 790], 'Cones of slope ρ',
      'Three panels. The absolute value with the cone of slopes plus and minus 1 through the origin: the graph runs along the cone’s edges. Softplus with the cone of slope plus and minus 1 through its point at 0: the graph stays inside. x squared with the cone of slope plus and minus 3 through the origin: at x equal 4 the graph is at 16, above the cone’s 12; on the shaded strip from minus 1.5 to 1.5, x squared is 3-Lipschitz.',
      'A ρ-Lipschitz graph never leaves the cone of slope ±ρ through any of its points. |x| and softplus fit the ρ = 1 cone; x² escapes the ρ = 3 cone, 16 against 12 at x = 4.',
      lipschitz),
    fig('sandwich', [400, 470], 'Floor below, ceiling above',
      'Softplus with beta one quarter around w equal 2: its tangent at w below the graph, and the tangent plus one eighth of the squared distance above it. A step of four times the slope 0.8808 to the left lands at v equal minus 1.523, the bottom of the ceiling. The ceiling guarantees a drop of 1.5516 from f of w; the function actually drops by 1.9297.',
      'Convexity puts the tangent under the graph and smoothness puts a bowl over it. The step of size 1/β to the bottom of the bowl is guaranteed to drop 1.5516; softplus actually drops 1.9297.',
      sandwich, 4),
  ];
};
