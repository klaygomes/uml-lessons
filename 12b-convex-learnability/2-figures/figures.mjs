export default k => {
  const { g, line, path, rect, circle, text, step, plot, arrow } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(p => (typeof p === 'string' ? esc(p)
      : p.sub ? `<tspan class="l12b-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
        : `<tspan class="l12b-sub" baseline-shift="super">${esc(p.sup)}</tspan>`)).join('')}</text>`;
  const plen = parts => parts.reduce((n, p) => n + (typeof p === 'string' ? p : p.sub || p.sup).length, 0);
  const plate = (x, y, parts, cls = 'k-label', anchor = 'start') => {
    const w = plen(parts) * 7.44 + 8;
    const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w + 4 : x - 4;
    return g({}, rect(left, y - 12, w, 17, { cls: 'k-mask' }), rich(x, y, parts, cls, anchor));
  };
  const poly = (P, pts) => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${r2(P.X(a))} ${r2(P.Y(b))}`).join('');
  const samp = (fn, a, b, n = 200) => k.range(0, n).map(i => { const t = a + (b - a) * i / n; return [t, fn(t)]; });
  const dot = (x, y, r = 4) => circle(x, y, r, { cls: 'l12b-dot' });
  const dotAccent = (x, y, r = 5) => circle(x, y, r, { cls: 'l12b-dot-accent' });
  const hollow = (x, y, r = 4) => circle(x, y, r, { cls: 'l12b-hollow' });
  const square = (x, y, s = 4) => rect(x - s, y - s, 2 * s, 2 * s, { cls: 'l12b-sq' });
  const keyRow = (items, x0, y0, dx, dy, cols) => items.map(([mark, parts], i) => {
    const x = x0 + (i % cols) * dx, y = y0 + Math.floor(i / cols) * dy;
    return g({}, mark(x, y), rich(x + 38, y, parts, 'k-label', 'start'));
  });
  const keyLine = cls => (x, y) => [line(x, y - 4, x + 28, y - 4, { cls })];
  const D = n => [`D${'₀₁₂'[n]}`];
  const z = n => [`z${'₀₁₂'[n]}`];

  const world = (x, y, w, h, name, rows) => [
    rect(x, y, w, h, { cls: 'k-mask-box', rx: 6 }),
    rect(x, y, w, h, { cls: 'k-box', rx: 6 }),
    rich(x + w / 2, y + 22, name, 'l12b-name-math', 'middle'),
    rows.map((r, i) => rich(x + w / 2, y + 42 + i * 17, r, 'k-num', 'middle')),
  ];
  const node = (x, y, w, h, name, sub) => [
    rect(x, y, w, h, { cls: 'k-mask-box', rx: 6 }),
    rect(x, y, w, h, { cls: 'k-box', rx: 6 }),
    rich(x + w / 2, y + 20, name, 'k-name', 'middle'),
    rich(x + w / 2, y + 37, sub, 'k-label', 'middle'),
  ];

  const twoWorlds = L => {
    const ph = L.phone, sl = L.slug;
    const W = L.W, cx = W / 2;
    const bw = ph ? 138 : 210, bh = 80;
    const lx = ph ? 14 : 70, rx = W - (ph ? 14 : 70) - bw;
    const y1 = 16, y2 = y1 + bh + 34, sh = 50, y3 = y2 + sh + 34, y4 = y3 + sh + 34;
    const sw = ph ? W - 28 : 400, sx = cx - sw / 2;
    return [
      world(lx, y1, bw, bh, ['World 1'], [['rare z₁, sometimes'], ['everyday z₂']]),
      world(rx, y1, bw, bh, ['World 2'], [['everyday z₂,'], ['every time']]),
      arrow(sl, [[lx + bw / 2, y1 + bh], [lx + bw / 2, y2 - 2]]),
      arrow(sl, [[rx + bw / 2, y1 + bh], [rx + bw / 2, y2 - 2]]),
      node(sx, y2, sw, sh, ['the same 100 × z₂'], ['your stack, almost certainly']),
      arrow(sl, [[cx, y2 + sh], [cx, y3 - 2]]),
      node(sx, y3, sw, sh, ['one answer, ŵ'], ['same stack, same answer']),
      arrow(sl, [[cx, y3 + sh], [cx, y4 - 2]]),
      node(sx, y4, sw, sh, ['then the world is picked'], [ph ? 'whichever hurts ŵ more' : 'whichever of the two hurts ŵ more']),
    ];
  };

  const hinge = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 40, y: 40, w: 264, h: 220, xs: [-4.5, 4.5], ys: [-0.3, 5.2] })
      : plot({ x: 56, y: 40, w: 500, h: 240, xs: [-4.5, 4.5], ys: [-0.3, 5.2] });
    const h = t => Math.max(0, 1 - t);
    const tickX = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(v => [v, k.fmt(v, 0)]);
    const ky = P.y1 + 62;
    return [
      [0, 1, 2, 3, 4, 5].map(v => line(P.x0, P.Y(v), P.x1, P.Y(v), { cls: 'k-grid' })),
      [0, 1, 2, 3, 4, 5].map(v => text(P.x0 - 8, P.Y(v) + 4, String(v), { anchor: 'end', cls: 'k-tick' })),
      line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }),
      tickX.filter(([v]) => !ph || v % 2 === 0).map(([v, s]) => text(P.X(v), P.y1 + 18, s, { cls: 'k-tick' })),
      text(P.x0 - 40, P.y0 - 18, 'loss', { anchor: 'start', cls: 'k-tick' }),
      rich(P.x1, P.y1 + 36, ['signed score'], 'k-tick', 'end'),
      line(P.X(-4.5), P.Y(1), P.X(0), P.Y(1), { cls: 'l12b-zo' }),
      line(P.X(0), P.Y(0), P.X(4.5), P.Y(0), { cls: 'l12b-zo' }),
      path(poly(P, samp(h, -4, 4.5, 340)), { cls: 'k-curve' }),
      [[-1, 2, 'B′'], [-3, 4, 'E′']].map(([s, v, n]) => [
        dotAccent(P.X(s), P.Y(v)),
        plate(P.X(s) + 14, P.Y(v) - 10, ph ? [`${n}: hinge ${v}`] : [`${n}: hinge ${v}, a mistake is 1`], 'k-num-accent', 'start'),
      ]),
      keyRow([
        [keyLine('k-curve'), ['hinge']],
        [keyLine('l12b-zo'), ['0-1 loss: one per mistake']],
      ], ph ? 12 : P.x0 - 40, ky, ph ? 0 : 200, 22, ph ? 1 : 2),
    ];
  };

  const decomposition = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 20, y: 0, w: 280, h: 10, xs: [0, 0.45], ys: [0, 1] })
      : plot({ x: 60, y: 0, w: 480, h: 10, xs: [0, 0.45], ys: [0, 1] });
    const approx = 0.05, opt = 0.2792, est = 0.0837, total = 0.4128, target = 0.36;
    const by = 44, bh = 40;
    const seg = (a, b, cls) => rect(P.X(a), by, P.X(b) - P.X(a), bh, { cls });
    const t1 = approx, t2 = approx + opt;
    const ty = by + bh + 22;
    const tx = P.X(target);
    const parts = [
      [(x, y) => [rect(x + 2, y - 11, 24, 14, { cls: 'l12b-approx' })], ['best mistakes 0.05']],
      [(x, y) => [rect(x + 2, y - 11, 24, 14, { cls: 'l12b-opt' })], ['stand-in’s price 0.279']],
      [(x, y) => [rect(x + 2, y - 11, 24, 14, { cls: 'l12b-est' })], ['finite data 0.084']],
    ];
    return [
      [0, 0.1, 0.2, 0.3, 0.4].map(v => text(P.X(v), ty, v.toFixed(1), { cls: 'k-tick' })),
      line(P.x0, by + bh, P.x1, by + bh, { cls: 'k-axis' }),
      seg(0, t1, 'l12b-approx'), seg(t1, t2, 'l12b-opt'), seg(t2, total, 'l12b-est'),
      line(tx, by - 16, tx, by + bh + 6, { cls: 'l12b-target' }),
      text(tx, by - 22, 'target 0.36', { cls: 'k-num' }),
      rich(P.X(0), ty + 30, ['certificate 0.41, over the target'], 'k-num-accent', 'start'),
      keyRow(parts, P.X(0), ty + 60, 0, 22, 1),
    ];
  };

  const css = [
    '.k-fig .l12b-sub { font-size: var(--text-fig); }',
    '.k-fig .l12b-name-math { font-family: var(--font-math); font-style: italic; font-size: var(--text-fig-math); fill: var(--ink); }',
    '.k-fig .l12b-dot { fill: var(--ink); }',
    '.k-fig .l12b-dot-accent { fill: var(--accent); }',
    '.k-fig .l12b-hollow { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l12b-sq { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l12b-zo { stroke: var(--ink-soft); stroke-width: var(--line-mark); stroke-dasharray: 8 5; fill: none; }',
    '.k-fig .l12b-gap { stroke: var(--accent); stroke-width: var(--line-strong); stroke-dasharray: 2 4; stroke-linecap: round; }',
    '.k-fig .l12b-cut { stroke: var(--ink); stroke-width: var(--line-mark); }',
    '.k-fig .l12b-approx { fill: var(--ink); }',
    '.k-fig .l12b-opt { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l12b-est { fill: var(--ink-soft); }',
    '.k-fig .l12b-target { stroke: var(--ink); stroke-width: var(--line-strong); stroke-dasharray: 4 3; }',
    '.k-fig .l12b-brace { stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 12b · convex learnability', css, body: (kk, L) => body(L),
  });

  return [
    fig('two-worlds', [380, 380], 'Two worlds, one stack of labels',
      'World 1 sends a rare message z1 now and then and an everyday message z2 otherwise; world 2 sends only z2. Both almost always give the same stack of 100 copies of z2, so the learner gives one answer for both, and then the world that hurts that answer more is picked.',
      'With 100 labels, both worlds almost always hand you the same stack, so you give the same answer in both.',
      twoWorlds),
    fig('hinge', [372, 372], 'The hinge sits above the 0-1 loss',
      'Loss against the signed score. The 0-1 loss is 1 up to and including score 0, and 0 after. The hinge loss is never below it: it falls along a line to 0 at score 1. Message B prime, at score minus 1, has hinge loss 2, and E prime, at score minus 3, has hinge loss 4; each is one mistake.',
      'The hinge is never below the 0-1 loss. On a confident mistake it charges much more.',
      hinge),
    fig('decomposition', [240, 240], 'Three parts of the certificate',
      'A bar split into best possible mistakes 0.05, the price of the hinge stand-in 0.279 and the price of finite data 0.084, for B equal to 1 and 3,000 labels. It reaches 0.41, past the dashed target line at 0.36.',
      'With B = 1, most of the bar is the price of the stand-in.',
      decomposition),
  ];
};
