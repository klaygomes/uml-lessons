export default k => {
  const { g, line, path, rect, circle, text, plot } = k;
  const r2 = v => Math.round(v * 100) / 100;
  const poly = (P, pts) => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${r2(P.X(a))} ${r2(P.Y(b))}`).join('');
  const samp = (fn, a, b, n = 240) => k.range(0, n).map(i => { const t = a + (b - a) * i / n; return [t, fn(t)]; });
  const clip = (id, P) => `<defs><clipPath id="${id}"><rect x="${r2(P.x0)}" y="${r2(P.y0)}" width="${r2(P.w)}" height="${r2(P.h)}"/></clipPath></defs>`;
  const dot = (x, y, r = 4) => circle(x, y, r, { cls: 'l13b-dot' });
  const square = (x, y, s = 4, cls = 'l13b-sq') => rect(x - s, y - s, 2 * s, 2 * s, { cls });
  const diamond = (x, y, s = 5, cls = 'l13b-diamond') => path(`M${r2(x)} ${r2(y - s)}L${r2(x + s)} ${r2(y)}L${r2(x)} ${r2(y + s)}L${r2(x - s)} ${r2(y)}Z`, { cls });
  const keyRows = (items, x0, y0, dx, dy, cols) => items.map(([mark, label], i) => {
    const x = x0 + (i % cols) * dx, y = y0 + Math.floor(i / cols) * dy;
    return g({}, mark(x, y - 4), text(x + 38, y, label, { anchor: 'start', cls: 'k-label' }));
  });
  const keyLine = cls => (x, y) => line(x, y, x + 28, y, { cls });

  const f = w => 0.25 * w * w + Math.abs(w - 1);
  const floor = w => f(1) + 0.25 * (w - 1) ** 2;
  const cu = -2, cw = 3, alpha = 0.5, sigma = 0.5;
  const mid = alpha * cw + (1 - alpha) * cu;
  const chordMid = alpha * f(cw) + (1 - alpha) * f(cu);
  const sag = chordMid - f(mid);
  const margin = sigma / 2 * alpha * (1 - alpha) * (cw - cu) ** 2;

  const strong = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 36, y: 40, w: 268, h: 220, xs: [-3, 4], ys: [0, 7.5] })
      : plot({ x: 50, y: 40, w: 520, h: 220, xs: [-3, 4], ys: [0, 7.5] });
    const xm = P.X(mid);
    const yTop = P.Y(chordMid), yBot = P.Y(f(mid)), yMar = P.Y(chordMid - margin);
    const cap = 5;
    const ky = P.y1 + 52;
    return [
      [0, 2, 4, 6].map(v => line(P.x0, P.Y(v), P.x1, P.Y(v), { cls: 'k-grid' })),
      [0, 2, 4, 6].map(v => text(P.x0 - 8, P.Y(v) + 4, String(v), { anchor: 'end', cls: 'k-tick' })),
      line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }),
      [-3, -2, -1, 0, 1, 2, 3, 4].map(v => text(P.X(v), P.y1 + 18, k.fmt(v, 0), { cls: 'k-tick' })),
      text(P.x1, P.y1 + 36, 'w', { anchor: 'end', cls: 'k-math' }),
      text(P.x0 - 8, P.y0 - 16, 'f(w)', { anchor: 'start', cls: 'k-math' }),
      path(poly(P, samp(floor, -3, 4)), { cls: 'l13b-floor' }),
      path(poly(P, samp(f, -3, 4, 280)), { cls: 'k-curve' }),
      line(P.X(cu), P.Y(f(cu)), P.X(cw), P.Y(f(cw)), { cls: 'k-curve-soft' }),
      line(xm + 8, yTop, xm + 8, yMar, { cls: 'l13b-margin' }),
      line(xm, yTop, xm, yBot, { cls: 'l13b-sag' }),
      line(xm - cap, yTop, xm + cap, yTop, { cls: 'l13b-sag' }),
      line(xm - cap, yBot, xm + cap, yBot, { cls: 'l13b-sag' }),
      dot(P.X(cu), P.Y(f(cu))), dot(P.X(cw), P.Y(f(cw))),
      square(xm, yTop), dot(xm, yBot),
      dot(P.X(1), P.Y(f(1))),
      text(xm - 10, P.Y(3.0), sag.toFixed(4), { anchor: 'end', cls: 'k-num-accent' }),
      text(xm + 17, P.Y(3.2), margin.toFixed(4), { anchor: 'start', cls: 'k-num' }),
      keyRows([
        [keyLine('k-curve'), 'f(w) = 0.25w² + |w − 1|, σ = 0.5'],
        [keyLine('k-curve-soft'), 'chord from w = −2 to w = 3'],
        [(x, y) => g({}, line(x + 14, y - 7, x + 14, y + 7, { cls: 'l13b-sag' }), line(x + 9, y - 7, x + 19, y - 7, { cls: 'l13b-sag' }), line(x + 9, y + 7, x + 19, y + 7, { cls: 'l13b-sag' })), 'sag at the midpoint, α = 1/2'],
        [(x, y) => line(x + 14, y - 7, x + 14, y + 7, { cls: 'l13b-margin' }), ph ? 'required margin (σ/2)α(1 − α)·5²' : 'required margin (σ/2)·α(1 − α)·5², chord width 5'],
        [keyLine('l13b-floor'), ph ? 'floor f(1) + 0.25(w − 1)²' : 'floor f(1) + 0.25(w − 1)², touching f at the minimizer w = 1'],
      ], ph ? 12 : P.x0 - 38, ky, 0, 22, 1),
      ph ? text(50, ky + 110, 'touches f at the minimizer w = 1', { anchor: 'start', cls: 'k-label' }) : '',
    ];
  };

  const beta = 0.16, m = 200;
  const LD = w => (0.16 * w * w - 0.48 * w + 1) / 2;
  const probs = (() => {
    const p = [0.2 ** m];
    for (let j = 0; j < m; j++) p.push(p[j] * (m - j) / (j + 1) * 4);
    return p;
  })();
  const row = lam => {
    let fit = 0, risk = 0;
    probs.forEach((p, j) => {
      const w = 0.4 * (2 * j - m) / ((0.16 + 2 * lam) * m);
      const sq = j * (0.4 * w - 1) ** 2 + (m - j) * (0.4 * w + 1) ** 2;
      fit += p * sq / (2 * m);
      risk += p * LD(w);
    });
    return { fit, risk, bound: (1 + 24 * beta / (lam * m)) * fit };
  };
  const lams = [0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2];
  const table = lams.map(lam => ({ lam, ...row(lam) }));
  const dense = k.range(0, 160).map(i => {
    const e = Math.log10(0.002) + 2 * i / 160;
    return { e, ...row(10 ** e) };
  });

  const tradeoff = L => {
    const ph = L.phone, sl = L.slug;
    const lx = [Math.log10(0.0016), Math.log10(0.25)];
    const P = ph ? plot({ x: 44, y: 96, w: 264, h: 200, xs: lx, ys: [0.3, 1.0] })
      : plot({ x: 64, y: 76, w: 500, h: 200, xs: lx, ys: [0.3, 1.0] });
    const X = lam => P.X(Math.log10(lam));
    const clipId = `${sl}-clip`;
    const curvePts = key => dense.map(d => [d.e, d[key]]);
    const yt = [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0];
    const xt = ph ? [0.002, 0.01, 0.1] : lams;
    const best = table[5];
    const [bx, by] = [X(best.lam), P.Y(best.bound)];
    const clipped = table.filter(t => t.bound > 1);
    const arrows = clipped.map((t, i) => {
      const x = X(t.lam);
      const top = ph && i === 0 ? P.y0 - 24 : P.y0 - 4;
      const ly = ph && i === 0 ? P.y0 - 30 : P.y0 - 10;
      return g({}, k.arrow(sl, [[x, P.y0 + 18], [x, top]]), text(x, ly, t.bound.toFixed(4), { cls: 'k-num' }));
    });
    const labelY = ph ? 150 : 150;
    const labelX = ph ? 312 : 500;
    const xl = ph ? 12 : 24;
    const ky = P.y1 + (ph ? 64 : 68);
    return [
      clip(clipId, P),
      text(xl, 20, 'one-word world, m = 200', { anchor: 'start', cls: 'k-tick' }),
      text(xl, 44, 'expected loss', { anchor: 'start', cls: 'k-tick' }),
      yt.map(v => line(P.x0, P.Y(v), P.x1, P.Y(v), { cls: 'k-grid' })),
      yt.map(v => text(P.x0 - 8, P.Y(v) + 4, v.toFixed(1), { anchor: 'end', cls: 'k-tick' })),
      line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }),
      lams.map(v => line(X(v), P.y1, X(v), P.y1 + 5, { cls: 'k-axis' })),
      xt.map(v => text(X(v), P.y1 + 20, String(v), { cls: 'k-tick' })),
      text(P.x1, P.y1 + 38, 'λ, log scale', { anchor: 'end', cls: 'k-tick' }),
      path(poly(P, curvePts('fit')), { cls: 'k-curve-soft' }),
      g({ 'clip-path': `url(#${clipId})` }, path(poly(P, curvePts('bound')), { cls: 'k-curve' })),
      table.filter(t => t.bound <= 1 && t !== best).map(t => diamond(X(t.lam), P.Y(t.bound))),
      arrows,
      table.map(t => square(X(t.lam), P.Y(t.risk), 3.5, 'l13b-risk')),
      line(bx, labelY + (ph ? 22 : 6), bx, by - 8, { cls: 'k-guide' }),
      diamond(bx, by, 6, 'l13b-diamond-accent'),
      ph ? [
        text(labelX, labelY - 6, 'bottom near λ = 0.1:', { anchor: 'end', cls: 'k-num-accent' }),
        text(labelX, labelY + 12, best.bound.toFixed(4), { anchor: 'end', cls: 'k-num-accent' }),
      ] : text(labelX, labelY, `bottom near λ = 0.1: ${best.bound.toFixed(4)}`, { anchor: 'end', cls: 'k-num-accent' }),
      keyRows([
        [keyLine('k-curve-soft'), 'expected fit'],
        [(x, y) => square(x + 14, y, 3.5, 'l13b-risk'), 'expected true risk'],
        [(x, y) => g({}, line(x, y, x + 28, y, { cls: 'k-curve' }), diamond(x + 14, y)), 'certified bound'],
      ], xl, ky, ph ? 0 : 190, 22, ph ? 1 : 3),
      ph ? [
        text(xl, ky + 74, 'True risk sits 0.001 to 0.003', { anchor: 'start', cls: 'k-tick' }),
        text(xl, ky + 92, 'above the fit at every λ.', { anchor: 'start', cls: 'k-tick' }),
      ] : text(xl, ky + 28, 'True risk sits 0.001 to 0.003 above the fit at every λ.', { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const css = [
    '.k-fig .l13b-dot { fill: var(--ink); }',
    '.k-fig .l13b-sq { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l13b-floor { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 1 4; stroke-linecap: round; fill: none; }',
    '.k-fig .l13b-sag { stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l13b-margin { stroke: var(--ink-soft); stroke-width: var(--line-mark); }',
    '.k-fig .l13b-diamond { fill: var(--ink); }',
    '.k-fig .l13b-diamond-accent { fill: var(--accent); stroke: var(--ink); stroke-width: var(--line-hair); }',
    '.k-fig .l13b-risk { fill: var(--ok); stroke: var(--paper); stroke-width: var(--line-hair); }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption,
    eyebrow: 'Lesson 13b · strong convexity', css, body: (kk, L) => body(L),
  });

  return [
    fig('strong-convexity', [420, 430], 'Below the chord by a margin',
      `The graph of f of w equal 0.25 w squared plus the absolute value of w minus 1, for w from minus 3 to 4; it is 0.5-strongly convex. A chord joins the graph at w equal minus 2, height 4, and w equal 3, height 4.25. At the midpoint, w equal 0.5, alpha one half, the chord is at 4.125 and the graph at 0.5625, so the graph sags ${sag.toFixed(4)} below the chord. Next to it a bar shows the required margin, sigma over 2 times alpha times 1 minus alpha times the squared chord width 25, which is ${margin.toFixed(4)}. A dotted floor parabola, f of 1 plus 0.25 times w minus 1 squared, runs under the whole graph and touches it at the minimizer w equal 1, where the graph has a kink.`,
      `At the midpoint the graph sags ${sag.toFixed(4)} below the chord, more than the ${margin.toFixed(4)} the definition asks for with σ = 0.5. Under the whole graph runs a parabola that touches it only at the minimizer, the kink at w = 1.`,
      strong),
    fig('tradeoff', [390, 464], 'Fit against stability',
      `One-word world, m equal 200, lambda on a log axis from 0.002 to 0.2, expected loss from 0.3 to 1.0. The expected fit rises from 0.3185 to 0.4111. The expected true risk sits 0.001 to 0.003 above the fit at every lambda, from 0.3216 to 0.4120, lowest at the smallest lambda. The certified bound is U-shaped: 3.3762 and 1.5441 at lambda 0.002 and 0.005, off the top of the axis, then 0.9363, 0.6383, 0.4778, ${best4()} at lambda 0.1, and 0.4505 at lambda 0.2.`,
      'The fit rises with λ while the certified bound falls steeply, bottoms out near λ = 0.1 and rises again. The true risk is lowest at the smallest λ: the bound picks the λ it can prove things about, not the truly best one.',
      tradeoff),
  ];

  function best4() { return table[5].bound.toFixed(4); }
};
