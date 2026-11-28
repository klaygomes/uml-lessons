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
    const bw = ph ? 132 : 200, bh = ph ? 80 : 80;
    const lx = ph ? 16 : 60, rx = W - (ph ? 16 : 60) - bw;
    const y1 = 56, y2 = y1 + bh + 32, sh = 46, y3 = y2 + sh + 32;
    const sw = ph ? W - 32 : 420, sx = cx - sw / 2;
    const lw = ph ? 200 : 240;
    const ny = y3 + sh + 44;
    const ax0 = ph ? 16 : 40, ax1 = W - ax0;
    const lc = (ax0 + cx) / 2, rc = (cx + ax1) / 2;
    return [
      rich(ph ? 16 : 60, 24, [...z('1'), ' = (1, 0),  ', ...z('2'), ' = (μ, −1)'], 'k-num', 'start'),
      step(1, 'two worlds that share the everyday example',
        g({ anim: { k: 'in', d: 0, len: 0.8 } },
          world(lx, y1, bw, bh, D('1'), [['μ on ', ...z('1')], ['1 − μ on ', ...z('2')]]),
          world(rx, y1, bw, bh, D('2'), [['all on ', ...z('2')]]))),
      step(2, 'both worlds usually show the same training sequence',
        g({ anim: { k: 'in', d: 1, len: 0.8 } },
          arrow(sl, [[lx + bw / 2, y1 + bh], [lx + bw / 2, y2 - 2]]),
          arrow(sl, [[rx + bw / 2, y1 + bh], [rx + bw / 2, y2 - 2]]),
          node(sx, y2, sw, sh, ['S = (', ...z('2'), ', …, ', ...z('2'), ')'], ['probability ≥ 0.99 in either world']))),
      step(3, 'the deterministic learner outputs one weight',
        g({ anim: { k: 'in', d: 2, len: 0.8 } },
          arrow(sl, [[cx, y2 + sh], [cx, y3 - 2]]),
          node(cx - lw / 2, y3, lw, sh, ['deterministic learner'], ['same S, same output ŵ']))),
      step(4, 'the adversary picks the world after seeing the weight',
        g({ anim: { k: 'in', d: 3, len: 0.8 } },
          arrow(sl, [[cx, y3 + sh], [cx, ny - 18]]),
          line(ax0, ny, ax1, ny, { cls: 'k-axis' }),
          line(cx, ny - 8, cx, ny + 8, { cls: 'l12b-cut' }),
          rich(ax1, ny - 10, ['ŵ'], 'k-math', 'end'),
          rich(cx, ny + 26, ['cut −1/(2μ)'], 'k-num', 'middle'),
          rich(lc, ny + 52, [ph ? 'ŵ < cut:' : 'ŵ left of the cut:'], 'k-label', 'middle'),
          rich(lc, ny + 70, ['adversary picks ', ...D('1')], 'k-label', 'middle'),
          rich(lc, ny + 90, ['excess ≥'], 'k-num-accent', 'middle'),
          rich(lc, ny + 108, ['1/(4μ) − (1 − μ)'], 'k-num-accent', 'middle'),
          rich(rc, ny + 52, [ph ? 'ŵ ≥ cut:' : 'ŵ at or right of it:'], 'k-label', 'middle'),
          rich(rc, ny + 70, ['adversary picks ', ...D('2')], 'k-label', 'middle'),
          rich(rc, ny + 90, ['excess ≥'], 'k-num-accent', 'middle'),
          rich(rc, ny + 108, ['1/4'], 'k-num-accent', 'middle'))),
      text(ph ? 16 : 40, ny + 144, ph ? 'm = 100: cut ≈ −9,950' : 'm = 100: μ ≈ 5.03 × 10⁻⁵, cut ≈ −9,950', { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const hinge = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 40, y: 40, w: 264, h: 220, xs: [-4.5, 5.5], ys: [-0.3, 5.2] })
      : plot({ x: 56, y: 40, w: 500, h: 240, xs: [-4.5, 5.5], ys: [-0.3, 5.2] });
    const h = t => Math.max(0, 1 - t);
    const tickX = [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map(v => [v, k.fmt(v, 0)]);
    const ky = P.y1 + (ph ? 62 : 60);
    const groups = ph ? [[1, '×3'], [3, '×4'], [5, '×1']] : [[1, 'B, D, H'], [3, 'C, E, F, G'], [5, 'A']];
    return [
      [0, 1, 2, 3, 4, 5].map(v => line(P.x0, P.Y(v), P.x1, P.Y(v), { cls: 'k-grid' })),
      [0, 1, 2, 3, 4, 5].map(v => text(P.x0 - 8, P.Y(v) + 4, String(v), { anchor: 'end', cls: 'k-tick' })),
      line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }),
      tickX.filter(([v]) => !ph || v % 2 !== 0 || v === 0).map(([v, s]) => text(P.X(v), P.y1 + 18, s, { cls: 'k-tick' })),
      text(P.x0 - 40, P.y0 - 18, 'loss', { anchor: 'start', cls: 'k-tick' }),
      rich(P.x1, P.y1 + 36, ['signed score y⟨w, x⟩'], 'k-tick', 'end'),
      line(P.X(-4.5), P.Y(1), P.X(0), P.Y(1), { cls: 'l12b-zo' }),
      line(P.X(0), P.Y(0), P.X(5.5), P.Y(0), { cls: 'l12b-zo' }),
      path(poly(P, samp(h, -4, 5.5, 380)), { cls: 'k-curve' }),
      dot(P.X(0), P.Y(1), 4), hollow(P.X(0), P.Y(0), 4),
      groups.map(([s, lab]) => [dot(P.X(s), P.Y(0), 4.5), plate(P.X(s) + 8, P.Y(0) - 10, [lab], 'k-num', 'start')]),
      [[-1, 2, 'B′'], [-3, 4, 'E′']].map(([s, v, n]) => [
        line(P.X(s), P.Y(1) - 5, P.X(s), P.Y(v) + 6, { cls: 'l12b-gap' }),
        square(P.X(s), P.Y(1)),
        dotAccent(P.X(s), P.Y(v)),
        plate(P.X(s) + 14, P.Y(v) - 10, ph ? [`${n}: hinge ${v}`] : [`${n}: hinge ${v}, 0-1 loss 1`], 'k-num-accent', 'start'),
      ]),
      keyRow([
        [keyLine('k-curve'), ['hinge max{0, 1 − z}']],
        [keyLine('l12b-zo'), ['0-1 loss']],
        [(x, y) => [dot(x + 14, y - 4, 4.5)], [ph ? 'message at w°, ×count' : 'message at w° = (−1, 2, −2)']],
        [(x, y) => [square(x + 14, y - 4)], ['0-1 loss of B′, E′']],
      ], ph ? 12 : P.x0 - 40, ky, ph ? 0 : 280, 22, ph ? 1 : 2),
    ];
  };

  const decomposition = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 24, y: 0, w: 272, h: 10, xs: [0, 0.4], ys: [0, 1] })
      : plot({ x: 60, y: 0, w: 480, h: 10, xs: [0, 0.4], ys: [0, 1] });
    const approx = 0.05, opt = 0.1738, est = 0.1255, hingeBest = 0.2238, total = 0.349, target = 0.36;
    const by = ph ? 60 : 72, bh = ph ? 36 : 40;
    const seg = (a, b, cls) => rect(P.X(a), by, P.X(b) - P.X(a), bh, { cls });
    const t1 = approx, t2 = approx + opt;
    const ty = by + bh + 18;
    const brY = ty + 26;
    const tx = P.X(target);
    const parts = [
      [(x, y) => [rect(x + 2, y - 11, 24, 14, { cls: 'l12b-approx' })], ['approximation 0.05']],
      [(x, y) => [rect(x + 2, y - 11, 24, 14, { cls: 'l12b-opt' })], ['optimization 0.1738']],
      [(x, y) => [rect(x + 2, y - 11, 24, 14, { cls: 'l12b-est' })], ['estimation ρB/√m = 0.1255']],
    ];
    return [
      [0, 0.1, 0.2, 0.3, 0.4].map(v => text(P.X(v), ty, v.toFixed(1), { cls: 'k-tick' })),
      line(P.x0, by + bh, P.x1, by + bh, { cls: 'k-axis' }),
      ph ? '' : [
        text(P.X(0), by - 12, 'approximation', { anchor: 'start', cls: 'k-label' }),
        text(P.X(approx + opt / 2), by - 12, 'optimization', { cls: 'k-label' }),
        text(P.X(t2 + est / 2) - 12, by - 12, 'estimation', { cls: 'k-label' }),
      ],
      seg(0, t1, 'l12b-approx'), seg(t1, t2, 'l12b-opt'), seg(t2, total, 'l12b-est'),
      ph ? '' : [
        plate(P.X(t1 + opt / 2), by + bh / 2 + 4, ['0.1738'], 'k-num', 'middle'),
        plate(P.X(t2 + est / 2) - 6, by + bh / 2 + 4, ['0.1255'], 'k-num', 'middle'),
      ],
      line(tx, by - (ph ? 22 : 30), tx, by + bh + 6, { cls: 'l12b-target' }),
      text(tx + 6, by - (ph ? 26 : 34), 'target 0.36', { anchor: ph ? 'end' : 'start', cls: 'k-num' }),
      line(P.X(0), brY, P.X(hingeBest), brY, { cls: 'l12b-brace' }),
      line(P.X(0), brY - 6, P.X(0), brY, { cls: 'l12b-brace' }),
      line(P.X(hingeBest), brY - 6, P.X(hingeBest), brY, { cls: 'l12b-brace' }),
      rich(P.X(0), brY + 20, ['best hinge risk 0.2238'], 'k-num', 'start'),
      rich(P.X(0), brY + 48, ['bound on the 0-1 risk: 0.349 ≤ 0.36'], 'k-num-ok', 'start'),
      rich(P.X(0), brY + 68, ['B = 1.5, m = 3,000 labels, R = √21'], 'k-tick', 'start'),
      keyRow(parts, P.X(0), brY + 104, ph ? 0 : 250, 22, ph ? 1 : 2),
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
    fig('two-worlds', [490, 490], 'Two worlds, one training sequence',
      'Two distributions on examples: D1 puts probability mu on z1 equal to 1, 0 and one minus mu on z2 equal to mu, minus 1; D2 puts all its probability on z2. In either world the training sequence is all z2 with probability at least 0.99, so a deterministic learner outputs the same weight w hat. On the line of weights, a cut at minus one over two mu: if w hat is left of it the adversary picks D1 and the excess risk is at least one over four mu minus one minus mu; otherwise it picks D2 and the excess is at least one quarter.',
      'Both worlds almost always show the learner the same sequence, so it answers with the same ŵ in both. Whichever side of the cut ŵ lands on, one world charges it a large excess.',
      twoWorlds, 4),
    fig('hinge', [420, 410], 'The hinge sits above the 0-1 loss',
      'Loss against the signed score from minus 4 to 5. The 0-1 loss is 1 up to and including score 0 and 0 after. The hinge loss, max of 0 and 1 minus the score, is above it everywhere: it falls along a line to 0 at score 1 and stays 0. The ten messages at w circle: B, D and H at score 1, C, E, F and G at score 3, A at score 5, all with loss 0; B prime at score minus 1 with hinge 2 and E prime at score minus 3 with hinge 4, each with 0-1 loss 1.',
      'The hinge loss is never below the 0-1 loss. The eight undisputed messages cost nothing under either; B′ and E′ cost 1 each in mistakes but 2 and 4 in hinge loss.',
      hinge),
    fig('decomposition', [300, 310], 'Three terms of the bound',
      'A bar from 0 to 0.349 split into approximation error 0.05, optimization error 0.1738 and estimation error 0.1255, for eight message types with 5 percent flipped labels, B equal 1.5 and 3,000 labels. The first two add up to the best hinge risk, 0.2238. A dashed target line at 0.36 sits just past the end of the bar.',
      'The certified 0-1 risk is the best possible mistakes, plus the price of the hinge surrogate, plus the price of 3,000 labels: 0.05 + 0.1738 + 0.1255 = 0.349, under the target of 0.36.',
      decomposition),
  ];
};
