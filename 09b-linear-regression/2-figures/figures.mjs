export default k => {
  const { g, line, path, rect, circle, text, arrow, step, plot, box, curve } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(p => (typeof p === 'string' ? esc(p)
      : p.sub ? `<tspan class="l9b-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
        : `<tspan class="l9b-sub" baseline-shift="super">${esc(p.sup)}</tspan>`)).join('')}</text>`;
  const plen = parts => parts.reduce((n, p) => n + (typeof p === 'string' ? p : p.sub || p.sup).length, 0);
  const plate = (x, y, parts, cls = 'k-label', anchor = 'middle') => {
    const w = plen(parts) * 7.44 + 8;
    const left = anchor === 'middle' ? x - w / 2 : anchor === 'start' ? x - 4 : x - w + 4;
    return g({}, rect(left, y - 12, w, 16, { cls: 'k-mask' }), rich(x, y, parts, cls, anchor));
  };
  const fade = (d, len = 0.8) => ({ k: 'in', d, len });
  const draw = (d, len = 1.4) => ({ k: 'draw', d, len });

  const XS = [0, 1, 2, 3, 4, 5], YS = [2, 10, 35, 70, 88, 95];
  const LINE = [-17 / 7, 734 / 35];
  const CUBIC = [1.746, -4.1164, 14.7579, -2.0463];
  const poly = a => x => a.reduce((s, c, i) => s + c * x ** i, 0);
  const lineAt = poly(LINE), cubicAt = poly(CUBIC);
  const MISS = ['−4.4', '8.5', '4.5', '−9.5', '−6.5', '7.4'];
  const dots = P => XS.map((x, i) => circle(P.X(x), P.Y(YS[i]), 4.5, { cls: 'l9b-msg' }));
  const scoreAxes = P => [
    [0, 50, 100].map(v => line(P.x0, P.Y(v), P.x1, P.Y(v), { cls: 'k-grid' })),
    line(P.x0, P.Y(0), P.x1, P.Y(0), { cls: 'k-axis' }),
    [0, 50, 100].map(v => text(P.x0 - 8, P.Y(v) + 4, String(v), { anchor: 'end', cls: 'k-tick' })),
    XS.map(v => text(P.X(v), P.y1 + 18, String(v), { cls: 'k-tick' })),
    rich(P.x1, P.y1 + 38, ['“free” count x'], 'k-tick', 'end'),
    text(P.x0 - 8, P.y0 - 14, 'junk score y, %', { anchor: 'start', cls: 'k-tick' }),
  ];

  const threePoints = L => {
    const ph = L.phone;
    const u = ph ? 14 : 18;
    const xs = ph ? [72, 160, 248] : [240, 360, 480];
    const rows = [
      { y: ph ? 46 : 48, base: ph ? 140 : 160, name: 'through the two ends', sides: [0, 5, 0], label: ['0', '+5', '0'], total: 'squares add to 25, risk 8.33' },
      { y: ph ? 236 : 256, base: ph ? 314 : 336, name: 'moved down by 5/3', sides: [5 / 3, 10 / 3, 5 / 3], label: ['−5/3', '+10/3', '−5/3'], total: 'squares add to 16.7, risk 5.56' },
    ];
    const row = (r, i) => [
      text(ph ? 16 : 24, r.y - (ph ? 24 : 20), r.name, { anchor: 'start', cls: 'k-label' }),
      r.sides.map((s, k2) => {
        const side = s * u;
        return g({},
          side ? rect(xs[k2] - side / 2, r.base - side, side, side, { cls: 'l9b-square' }) : circle(xs[k2], r.base - 4, 4, { cls: 'l9b-msg' }),
          text(xs[k2], r.base + 18, r.label[k2], { cls: 'k-num-accent' }));
      }),
      line(ph ? 24 : 160, r.base, ph ? 296 : 560, r.base, { cls: 'k-axis' }),
      text(ph ? 160 : 360, r.base + 38, r.total, { cls: 'k-note' }),
    ];
    return [
      step(1, 'through the two end messages, the only square has side 5 and area 25', g({ anim: fade(0.2) }, row(rows[0], 0))),
      step(2, 'moved down by 5/3, three smaller squares have areas that add to 16.7', g({ anim: fade(1.4) }, row(rows[1], 1))),
    ];
  };

  const leastSquares = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 48, y: 40, w: 256, h: 216, xs: [-0.5, 5.7], ys: [-10, 110] })
      : plot({ x: 72, y: 40, w: 480, h: 240, xs: [-0.5, 5.7], ys: [-10, 110] });
    const rowY = P.y1 + (ph ? 84 : 72);
    const segs = XS.map((x, i) => line(P.X(x), P.Y(YS[i]), P.X(x), P.Y(lineAt(x)), { cls: 'l9b-miss' }));
    const squares = XS.map((x, i) => {
      const a = P.Y(YS[i]), b = P.Y(lineAt(x)), s = Math.abs(a - b);
      return rect(P.X(x), Math.min(a, b), s, s, { cls: 'l9b-square' });
    });
    const eq = ['ŷ = −2.429 + 20.971x'];
    return [
      scoreAxes(P),
      step(2, 'each miss drawn from the score to the line',
        g({ anim: fade(1.8) }, segs)),
      step(3, 'a square on each miss, with the miss as its side: its area is the square loss',
        g({ anim: fade(2.8) }, squares)),
      step(1, 'the fitted line, y hat equals minus 2.429 plus 20.971 x',
        path(`M${r2(P.X(-0.3))} ${r2(P.Y(lineAt(-0.3)))}L${r2(P.X(5.5))} ${r2(P.Y(lineAt(5.5)))}`, { cls: 'k-curve', pathLength: 1, anim: draw(0.2) }),
        g({ anim: fade(1.2) }, plate(P.X(0.1), P.Y(ph ? 100 : 96), eq, 'k-num', 'start'))),
      dots(P),
      step(4, 'the misses, minus 4.4, 8.5, 4.5, minus 9.5, minus 6.5, 7.4, change sign in runs',
        g({ anim: fade(3.8) },
          ph ? text(P.x0 - 32, rowY - 24, 'miss ŷ − y', { anchor: 'start', cls: 'k-tick' })
            : text(P.x0 - 8, rowY, 'miss', { anchor: 'end', cls: 'k-tick' }),
          XS.map((x, i) => text(P.X(x), rowY, MISS[i], { cls: 'k-num-accent' })),
          ph ? [text(16, rowY + 30, 'signs − + + − − +: a straight', { anchor: 'start', cls: 'k-note' }),
            text(16, rowY + 50, 'line cutting across a curve', { anchor: 'start', cls: 'k-note' })]
            : text(P.x0, rowY + 32, 'ŷ − y, signs − + + − − +: a straight line cutting across a curve', { anchor: 'start', cls: 'k-note' }))),
    ];
  };

  const polynomial = L => {
    const ph = L.phone, sl = L.slug;
    const P = ph ? plot({ x: 48, y: 236, w: 256, h: 184, xs: [-0.5, 5.7], ys: [-10, 110] })
      : plot({ x: 72, y: 168, w: 480, h: 200, xs: [-0.5, 5.7], ys: [-10, 110] });
    const coef = 'a = (1.75, −4.12, 14.76, −2.05)';
    const pipeA = ph
      ? [arrow(sl, [[80, 44], [128, 44]]), plate(104, 30, ['ψ'], 'k-math'),
        box(16, 20, 64, 48, { name: 'x' }), box(136, 20, 168, 48, { name: '(1, x, x², x³)' })]
      : [arrow(sl, [[96, 52], [152, 52]]), plate(124, 38, ['ψ'], 'k-math'),
        box(24, 28, 72, 48, { name: 'x' }), box(160, 28, 152, 48, { name: '(1, x, x², x³)' })];
    const pipeB = ph
      ? [arrow(sl, [[220, 68], [220, 92]]), box(16, 100, 288, 48, { name: 'least squares in ℝ⁴' }),
        text(16, 176, coef, { anchor: 'start', cls: 'k-num' })]
      : [arrow(sl, [[312, 52], [352, 52]]), box(360, 28, 216, 48, { name: 'least squares in ℝ⁴' }),
        text(576, 104, coef, { anchor: 'end', cls: 'k-num' })];
    const legY = ph ? P.y1 + 72 : P.y1 + 64;
    const leg = [
      ['k-curve-soft', 'line: empirical risk 50.25'],
      ['k-curve', 'cubic: empirical risk 2.86'],
    ];
    const legItem = ([cls, s], i) => {
      const x = ph ? 16 : 72 + i * 280, y = ph ? legY + i * 22 : legY;
      return g({}, line(x, y - 4, x + 28, y - 4, { cls: `${cls} k-legend-line` }), text(x + 38, y, s, { anchor: 'start', cls: 'k-label' }));
    };
    return [
      step(1, 'psi turns each count x into its powers 1, x, x squared, x cubed', g({ anim: fade(0.2) }, pipeA)),
      step(2, 'least squares in R4 returns the coefficients a = 1.75, minus 4.12, 14.76, minus 2.05', g({ anim: fade(1.3) }, pipeB)),
      scoreAxes(P),
      curve(P, lineAt, { from: -0.3, to: 5.5, cls: 'k-curve-soft' }),
      dots(P),
      legItem(leg[0], 0),
      step(3, 'the cubic follows the S-shape: empirical risk 2.86 against the line’s 50.25',
        g({}, curve(P, cubicAt, { from: -0.3, to: 5.5, cls: 'k-curve', anim: draw(2.4) })),
        g({ anim: fade(2.6) }, legItem(leg[1], 1))),
    ];
  };

  const sig = z => 1 / (1 + Math.exp(-z));
  const logistic = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 48, y: 40, w: 256, h: 200, xs: [-6.5, 6.5], ys: [-0.05, 1.05] })
      : plot({ x: 72, y: 40, w: 480, h: 220, xs: [-6.5, 6.5], ys: [-0.05, 1.05] });
    const yT = [0, 0.5, 1];
    const xT = [-6, -3, 0, 3, 6];
    const stepPath = `M${r2(P.x0)} ${r2(P.Y(0))}L${r2(P.X(0))} ${r2(P.Y(0))}L${r2(P.X(0))} ${r2(P.Y(1))}L${r2(P.x1)} ${r2(P.Y(1))}`;
    const pts = [[-3, '0.047', 'end', -8, -10], [0, '0.5', 'end', -10, -8], [1, 'B: 0.731', 'start', 10, 20], [5, 'A: 0.993', 'end', 4, -10]];
    const legY = P.y1 + (ph ? 64 : 64);
    const items = [
      ['k-curve-soft', ['halfspace, −1 drawn at 0']],
      ['k-curve', ['logistic function']],
    ];
    const gapX = P.X(1);
    return [
      yT.map(v => line(P.x0, P.Y(v), P.x1, P.Y(v), { cls: 'k-grid' })),
      yT.map(v => text(P.x0 - 8, P.Y(v) + 4, String(v), { anchor: 'end', cls: 'k-tick' })),
      xT.map(v => text(P.X(v), P.y1 + 18, k.fmt(v, 0), { cls: 'k-tick' })),
      text(P.x1, P.y1 + 38, 'score z = ⟨w, x⟩', { anchor: 'end', cls: 'k-tick' }),
      text(P.x0 - 8, P.y0 - 14, 'probability of junk', { anchor: 'start', cls: 'k-tick' }),
      step(1, 'the halfspace jumps from keep to junk at score 0', g({ anim: fade(0.2) }, path(stepPath, { cls: 'k-curve-soft' }))),
      step(2, 'the logistic function squashes the score smoothly, through one half at 0',
        g({}, curve(P, sig, { cls: 'k-curve', anim: draw(1.2, 1.6) }))),
      step(3, 'at scores minus 3, 0, 1 and 5 the probabilities are 0.047, 0.5, 0.731 and 0.993',
        g({ anim: fade(3) }, pts.map(([z, s, a, dx, dy]) => g({},
          circle(P.X(z), P.Y(sig(z)), 4.5, { cls: 'l9b-msg' }),
          text(P.X(z) + dx, P.Y(sig(z)) + dy, s, { anchor: a, cls: 'k-num' }))))),
      step(4, 'near 0 they differ: for B the halfspace says 1, the logistic function 0.731',
        g({ anim: fade(4) },
          line(gapX, P.Y(1) + 4, gapX, P.Y(sig(1)) - 7, { cls: 'l9b-gap' }),
          text(P.X(0) - 10, P.Y(0.88) + 4, 'unsure near 0', { anchor: 'end', cls: 'k-num-accent' }))),
      items.map(([cls, parts], i) => {
        const x = ph ? 16 : 72 + i * 264, y = ph ? legY + i * 22 : legY;
        return g({}, line(x, y - 4, x + 28, y - 4, { cls: `${cls} k-legend-line` }), rich(x + 38, y, parts, 'k-label', 'start'));
      }),
    ];
  };

  const css = [
    '.k-fig .l9b-sub { font-size: var(--text-fig); }',
    '.k-fig .l9b-msg { fill: var(--ink); }',
    '.k-fig .l9b-miss { stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l9b-square { fill: var(--accent-soft); stroke: var(--accent); stroke-width: var(--line-hair); }',
    '.k-fig .l9b-gap { stroke: var(--accent); stroke-width: var(--line-mark); stroke-linecap: round; }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 9b · linear and logistic regression', css, body: (kk, L) => body(L),
  });

  return [
    fig('three-points', [386, 364], 'Share the big miss',
      'Two rows of squares, one square for each of the three messages, its side the size of the miss. For the line through the two end messages the misses are 0, plus 5 and 0: one large square of area 25, risk 8.33. For the same line moved down by 5/3 the misses are minus 5/3, plus 10/3 and minus 5/3: three small squares with areas adding to 16.7, risk 5.56.',
      'Each square has a miss as its side. One large square costs more than three small ones, and the three new misses add up to zero.',
      threePoints, 2),
    fig('least-squares', [400, 432], 'Each miss, squared',
      'The six messages, free count from 0 to 5 against junk scores 2, 10, 35, 70, 88 and 95, with the fitted line y hat = minus 2.429 plus 20.971 x. A segment joins each score to the line, and a square with that segment as its side sits beside it. The misses y hat minus y are minus 4.4, 8.5, 4.5, minus 9.5, minus 6.5 and 7.4: the line runs below, above, above, below, below and above the scores.',
      'Each square has a miss as its side, so its area is that message’s square loss. The misses change sign in runs, the mark of a straight line cutting across a curve.',
      leastSquares, 4),
    fig('polynomial', [452, 532], 'A curve from a line',
      'Top: a count x goes through psi to its powers 1, x, x squared and x cubed, and least squares in R4 returns the coefficients 1.75, minus 4.12, 14.76 and minus 2.05. Bottom: the six junk scores with the line, empirical risk 50.25, and the cubic 1.75 minus 4.12 x plus 14.76 x squared minus 2.05 x cubed, empirical risk 2.86, which follows the S-shape.',
      'ψ turns each count into its powers, and least squares on the new vectors returns the cubic’s coefficients. The cubic follows the S-shape the line cut across: empirical risk 2.86 against 50.25.',
      polynomial, 3),
    fig('logistic', [348, 384], 'Squashing the score',
      'Over the score z from minus 6 to 6, the halfspace jumps from 0 to 1 at z = 0, with minus 1 drawn at 0, while the logistic function rises smoothly through one half at 0. At z = minus 3, 0, 1 and 5 it gives 0.047, 0.5, 0.731 and 0.993; B, with score 1, gets 0.731 where the halfspace says 1, and A, with score 5, gets 0.993.',
      'Far from score 0 the logistic function and the halfspace agree. Near 0 the halfspace still answers flat, while the logistic function gives a probability: 0.731 for B, with score 1.',
      logistic, 4),
  ];
};
