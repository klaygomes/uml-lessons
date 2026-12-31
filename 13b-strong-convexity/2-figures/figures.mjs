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
      path(poly(P, samp(f, -3, 4, 280)), { cls: 'k-curve' }),
      line(P.X(cu), P.Y(f(cu)), P.X(cw), P.Y(f(cw)), { cls: 'k-curve-soft' }),
      line(xm + 8, yTop, xm + 8, yMar, { cls: 'l13b-margin' }),
      line(xm, yTop, xm, yBot, { cls: 'l13b-sag' }),
      line(xm - cap, yTop, xm + cap, yTop, { cls: 'l13b-sag' }),
      line(xm - cap, yBot, xm + cap, yBot, { cls: 'l13b-sag' }),
      dot(P.X(cu), P.Y(f(cu))), dot(P.X(cw), P.Y(f(cw))),
      square(xm, yTop), dot(xm, yBot),
      text(xm - 10, P.Y(3.0), sag.toFixed(4), { anchor: 'end', cls: 'k-num-accent' }),
      text(xm + 17, P.Y(3.2), margin.toFixed(4), { anchor: 'start', cls: 'k-num' }),
      keyRows([
        [keyLine('k-curve'), 'the function, with σ = 0.5'],
        [keyLine('k-curve-soft'), 'the chord'],
        [(x, y) => line(x + 14, y - 7, x + 14, y + 7, { cls: 'l13b-sag' }), 'how far the graph sags'],
        [(x, y) => line(x + 14, y - 7, x + 14, y + 7, { cls: 'l13b-margin' }), 'the least it has to sag'],
      ], ph ? 12 : P.x0 - 38, ky, ph ? 0 : 270, 22, ph ? 1 : 2),
    ];
  };

  const oldBowl = w => (2 * (0.4 * w - 1) ** 2 / 2 + (0.4 * w + 1) ** 2 / 2) / 3 + 0.05 * w * w;
  const newBowl = w => (0.4 * w - 1) ** 2 / 2 + 0.05 * w * w;
  const u = 0.4 / 0.78, v = 1.2 / 0.78;
  const floorAt = w => oldBowl(u) + 0.05 * (w - u) ** 2;

  const bowls = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 40, y: 40, w: 264, h: 250, xs: [-0.3, 2.3], ys: [0.08, 0.75] })
      : plot({ x: 56, y: 40, w: 430, h: 250, xs: [-0.3, 2.3], ys: [0.08, 0.75] });
    const span = (x, a, b, cls) => g({}, line(x, P.Y(a), x, P.Y(b), { cls }),
      line(x - 5, P.Y(a), x + 5, P.Y(a), { cls }), line(x - 5, P.Y(b), x + 5, P.Y(b), { cls }));
    const xv = P.X(v), ky = P.y1 + 54;
    return [
      [0.2, 0.3, 0.4, 0.5, 0.6, 0.7].map(t => line(P.x0, P.Y(t), P.x1, P.Y(t), { cls: 'k-grid' })),
      [0.2, 0.4, 0.6].map(t => text(P.x0 - 8, P.Y(t) + 4, t.toFixed(1), { anchor: 'end', cls: 'k-tick' })),
      line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }),
      [0, 1, 2].map(t => text(P.X(t), P.y1 + 18, String(t), { cls: 'k-tick' })),
      text(P.x1, P.y1 + 36, 'weight w', { anchor: 'end', cls: 'k-tick' }),
      text(P.x0 - 8, P.y0 - 16, 'training loss + price', { anchor: 'start', cls: 'k-tick' }),
      line(P.X(u), P.Y(oldBowl(u)), xv, P.Y(oldBowl(u)), { cls: 'k-guide' }),
      line(P.X(u), P.Y(newBowl(u)), xv, P.Y(newBowl(u)), { cls: 'k-guide' }),
      path(poly(P, samp(oldBowl, -0.3, 2.05)), { cls: 'k-curve' }),
      path(poly(P, samp(newBowl, -0.02, 2.3)), { cls: 'k-curve-soft' }),
      path(poly(P, samp(floorAt, u, v)), { cls: 'l13b-floor' }),
      span(xv, oldBowl(u), oldBowl(v), 'l13b-sag'),
      span(xv, newBowl(u), newBowl(v), 'l13b-margin'),
      dot(P.X(u), P.Y(oldBowl(u))), dot(xv, P.Y(newBowl(v))),
      square(xv, P.Y(oldBowl(v))), square(P.X(u), P.Y(newBowl(u))),
      text(xv + 10, P.Y(oldBowl(v)) + (ph ? 14 : 16), 'up', { anchor: 'start', cls: 'k-num-accent' }),
      text(xv + 10, P.Y(oldBowl(v)) + (ph ? 30 : 33), (oldBowl(v) - oldBowl(u)).toFixed(3), { anchor: 'start', cls: 'k-num-accent' }),
      text(xv + 10, P.Y((newBowl(u) + newBowl(v)) / 2) - 2, 'down', { anchor: 'start', cls: 'k-num' }),
      text(xv + 10, P.Y((newBowl(u) + newBowl(v)) / 2) + 15, (newBowl(u) - newBowl(v)).toFixed(3), { anchor: 'start', cls: 'k-num' }),
      text(P.X(u), P.Y(oldBowl(u)) - 14, 'u = 0.51', { cls: 'k-num' }),
      text(xv, P.Y(newBowl(v)) + 22, 'v = 1.54', { cls: 'k-num' }),
      keyRows([
        [keyLine('k-curve'), 'old bowl, lowest at u'],
        [keyLine('k-curve-soft'), ph ? 'new bowl, one swap, lowest at v' : 'new bowl (one message swapped), lowest at v'],
        [keyLine('l13b-floor'), ph ? 'floor: least climb on old bowl' : 'floor: the least the old bowl can climb'],
      ], ph ? 12 : P.x0, ky, 0, 22, 1),
    ];
  };

  const VL = [0.001, 0.003, 0.01, 0.03, 0.1, 0.3, 1, 3, 10, 100];
  const VF = [0.349, 0.339, 0.336, 0.335, 0.338, 0.358, 0.413, 0.46, 0.486, 0.499];
  const VT = [0.262, 0.281, 0.295, 0.301, 0.31, 0.339, 0.403, 0.456, 0.485, 0.498];

  const valley = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 44, y: 44, w: 262, h: 230, xs: [-4, 2.1], ys: [0.22, 0.52] })
      : plot({ x: 56, y: 44, w: 510, h: 230, xs: [-4, 2.1], ys: [0.22, 0.52] });
    const X = l => P.X(l === 0 ? -3.7 : Math.log10(l));
    const ky = P.y1 + 58;
    const through = vals => VL.map((l, i) => `${i ? 'L' : 'M'}${r2(X(l))} ${r2(P.Y(vals[i]))}`).join('');
    return [
      text(P.x0 - 8, 20, 'campaign world, 20 messages a night', { anchor: 'start', cls: 'k-tick' }),
      [0.25, 0.3, 0.35, 0.4, 0.45, 0.5].map(t => g({}, line(P.x0, P.Y(t), P.x1, P.Y(t), { cls: 'k-grid' }), text(P.x0 - 8, P.Y(t) + 4, t.toFixed(2), { anchor: 'end', cls: 'k-tick' }))),
      line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }),
      (ph ? [[0, '0'], [0.01, '0.01'], [1, '1'], [100, '100']] : [[0, 'no price'], [0.001, '0.001'], [0.01, '0.01'], [0.1, '0.1'], [1, '1'], [10, '10'], [100, '100']]).map(([v, t]) => g({}, line(X(v), P.y1, X(v), P.y1 + 5, { cls: 'k-axis' }), text(X(v), P.y1 + 20, t, { cls: 'k-tick' }))),
      text(P.x1, P.y1 + 38, 'λ, log scale', { anchor: 'end', cls: 'k-tick' }),
      line(P.x0, P.Y(0.3204), P.x1, P.Y(0.3204), { cls: 'l13b-best' }),
      path(through(VT), { cls: 'k-curve-soft' }),
      path(through(VF), { cls: 'k-curve' }),
      square(X(0), P.Y(0.426), 4),
      diamond(X(0.03), P.Y(0.335), 6, 'l13b-diamond-accent'),
      text(X(0) + 8, P.Y(0.426) - 6, ph ? 'jumps: 0.426' : 'too flat: jumps, 0.426', { anchor: 'start', cls: 'k-num' }),
      text(X(100), P.Y(0.499) - 10, ph ? 'deaf: 0.499' : 'too steep: stops listening, 0.499', { anchor: 'end', cls: 'k-num' }),
      text(X(0.03), P.Y(0.335) - (ph ? 30 : 34), 'best: 0.335', { cls: 'k-num-accent' }),
      keyRows([
        [keyLine('k-curve'), 'error on fresh mail, expected'],
        [keyLine('k-curve-soft'), 'training loss, expected'],
        [keyLine('l13b-best'), 'best any weights can do, 0.320'],
      ], ph ? 12 : P.x0, ky, 0, 22, 1),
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
        [keyLine('k-curve-soft'), 'expected training loss'],
        [(x, y) => square(x + 14, y, 3.5, 'l13b-risk'), 'expected true risk'],
        [(x, y) => g({}, line(x, y, x + 28, y, { cls: 'k-curve' }), diamond(x + 14, y)), 'certified bound'],
      ], xl, ky, ph ? 0 : 270, 22, ph ? 1 : 2),
      ph ? [
        text(xl, ky + 74, 'True risk is at most 0.0031', { anchor: 'start', cls: 'k-tick' }),
        text(xl, ky + 92, 'above the training loss.', { anchor: 'start', cls: 'k-tick' }),
      ] : text(xl, ky + 50, 'True risk is at most 0.0031 above the training loss at each λ.', { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const css = [
    '.k-fig .l13b-dot { fill: var(--ink); }',
    '.k-fig .l13b-sq { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l13b-floor { stroke: var(--input); stroke-width: var(--line-mark); stroke-dasharray: 7 4; fill: none; }',
    '.k-fig .l13b-sag { stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l13b-best { stroke: var(--ok); stroke-width: var(--line-strong); stroke-dasharray: 2 4; fill: none; }',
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
    fig('strong-convexity', [360, 390], 'Below the chord by a margin',
      `The graph of f of w equal 0.25 w squared plus the absolute value of w minus 1, for w from minus 3 to 4; it is 0.5-strongly convex. A chord joins the graph at w equal minus 2, height 4, and w equal 3, height 4.25. At the midpoint, w equal 0.5, alpha one half, the chord is at 4.125 and the graph at 0.5625, so the graph sags ${sag.toFixed(4)} below the chord. Next to it a bar shows the required margin, sigma over 2 times alpha times 1 minus alpha times the squared chord width 25, which is ${margin.toFixed(4)}. The graph has a kink at w equal 1.`,
      `At the midpoint the graph sags ${sag.toFixed(4)} below the chord, more than the ${margin.toFixed(4)} the definition asks for with σ = 0.5. The corner at w = 1 causes no trouble: the definition never takes a slope.`,
      strong),
    fig('two-bowls', [420, 430], 'Two bowls, one message apart',
      'Two bowl-shaped curves over one weight w. The old bowl, training loss plus price, is lowest at u equal 0.51. The new bowl, with one of three messages swapped, is lowest at v equal 1.54. Going from u to v, the old bowl climbs by 0.137 and the new bowl drops by 0.137. A dotted floor parabola starting at the old bottom shows the least the old bowl can climb, 0.053 at v.',
      'From u to v the old bowl climbs 0.137 and the new one drops 0.137. The floor says the climb is at least 0.053. The bowls differ in one message out of three, and that message accounts for the climb plus the drop, 0.274.',
      bowls),
    fig('valley', [400, 410], 'Too flat, too steep',
      'Campaign world with 20 messages a night, lambda on a log axis from 0.001 to 100, with a separate point for no price at all. The expected error on fresh mail is 0.426 with no price, 0.349 at lambda 0.001, lowest at 0.335 near lambda 0.03, then rises to 0.413 at 1 and 0.499 at 100. The expected training loss rises steadily from 0.262 to 0.498. The best any weights can do is 0.320.',
      'With almost no price the filter jumps and fresh mail pays for it. With a huge price it cannot leave zero. The error on fresh mail is lowest in between, while the training loss only rises.',
      valley),
    fig('tradeoff', [412, 464], 'Fit against stability',
      `One-word world, m equal 200, lambda on a log axis from 0.002 to 0.2, expected loss from 0.3 to 1.0. The expected training loss rises from 0.3185 to 0.4111. The expected true risk sits at most 0.0031 above the training loss at every lambda shown, from 0.3216 to 0.4120, lowest at the smallest lambda. The certified bound is U-shaped: 3.3762 and 1.5441 at lambda 0.002 and 0.005, off the top of the axis, then 0.9363, 0.6383, 0.4778, ${best4()} at lambda 0.1, and 0.4505 at lambda 0.2.`,
      'The training loss rises with λ while the certified bound falls steeply, bottoms out near λ = 0.1 and rises again. The true risk is lowest at the smallest λ: the bound picks the λ it can prove things about, not the truly best one.',
      tradeoff),
  ];

  function best4() { return table[5].bound.toFixed(4); }
};
