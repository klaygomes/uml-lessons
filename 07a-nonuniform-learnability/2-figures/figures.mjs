export default k => {
  const { g, line, path, rect, circle, text, arrow, step, plot, axes } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(p => (typeof p === 'string' ? esc(p)
      : p.sub ? `<tspan class="l7-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
        : `<tspan class="l7-sub" baseline-shift="super">${esc(p.sup)}</tspan>`)).join('')}</text>`;
  const H = 'ℋ';
  const fade = (d, len = 0.8) => ({ k: 'in', d, len });
  const square = (x, y, s, cls) => rect(x - s, y - s, 2 * s, 2 * s, { cls });

  const SIZES = [6, 26, 158, 1266];
  const W = [0.6079, 0.152, 0.0675, 0.038, 0.0243, 0.0169];
  const REST = 0.0933;
  const GAP_FULL = [0.0956, 0.1076, 0.1208, 0.1344, 0.148, 0.1613];
  const GAP = [0.0998, 0.1213, 0.1381, 0.1533, 0.1676, 0.1812];
  const LS = [0.37, 0.37, 0.1333, 0.1333, 0.1133, 0.1133];
  const BOUND = [0.4698, 0.4913, 0.2714, 0.2866, 0.2809, 0.2945];
  const N = [1, 2, 3, 4, 5, 6];

  const decisionList = L => {
    const ph = L.phone, sl = L.slug;
    const bx = ph ? 16 : 24, bw = ph ? 148 : 168, bh = 44;
    const cx = ph ? 232 : 260, cw = 64, ch = 28;
    const ys = [76, 144, 212, 280];
    const tests = [
      ['unknown sender?', 'test 1, feature 3', 'junk'],
      ['says FREE?', 'test 2, feature 1', 'keep'],
      ['has a link?', 'test 3, feature 2', 'junk'],
      ['otherwise', 'the default', 'keep'],
    ];
    const mid = bx + bw / 2;
    const chip = (y, s) => g({}, rect(cx, y + (bh - ch) / 2, cw, ch, { cls: 'l7-chip', rx: 4 }), text(cx + cw / 2, y + bh / 2 + 4, s, { cls: 'k-num' }));
    const right = (y, tone) => arrow(sl, [[bx + bw, y + bh / 2], [cx - 2, y + bh / 2]], tone ? { tone } : {});
    const down = (i, tone) => arrow(sl, [[mid, ys[i] + bh], [mid, ys[i + 1] - 2]], tone ? { tone } : {});
    const plate = (x, y, s, cls, anchor = 'middle') => {
      const w = s.length * 7.44 + 8;
      const left = anchor === 'middle' ? x - w / 2 : anchor === 'start' ? x - 4 : x - w + 4;
      return g({}, rect(left, y - 12, w, 16, { cls: 'k-mask' }), text(x, y, s, { anchor, cls }));
    };

    const rx = ph ? 16 : 356, ry = ph ? 364 : 52, rw = ph ? 288 : 228;
    const rings = ph ? [[72, 32], [124, 60], [176, 88], [228, 116]] : [[72, 32], [120, 60], [168, 88], [216, 116]];
    const outerH = 140;
    const nestTop = ph ? 344 : 36;
    const shTop = ph ? 540 : 220;
    const col = i => rx + rw * (i + 0.5) / 5;

    return [
      rich(bx, 36, ['message: x', { sub: '1' }, ' = 1, x', { sub: '2' }, ' = 1, x', { sub: '3' }, ' = 0'], 'k-num'),
      arrow(sl, [[mid, 48], [mid, ys[0] - 2]]),
      step(1, 'the sender is known, so test 1 does not fire and the message goes down',
        g({ anim: fade(0.2) }, down(0, 'accent'), plate(mid + 10, ys[0] + bh + 16, 'absent', 'k-num-accent', 'start'))),
      down(1), down(2),
      tests.map(([, , lab], i) => (i === 1 ? '' : right(ys[i]))),
      step(2, 'FREE is present, so test 2 fires and the list says keep',
        g({ anim: fade(1.3) }, right(ys[1], 'accent'), plate((bx + bw + cx - 5) / 2, ys[1] + bh / 2 - 10, 'present', 'k-num-accent')),
        g({ anim: fade(1.9) }, rect(cx - 5, ys[1] + (bh - ch) / 2 - 5, cw + 10, ch + 10, { cls: 'l7-ring', rx: 6 }))),
      tests.map(([name, sub, lab], i) => g({}, k.box(bx, ys[i], bw, bh, { name, sub }), chip(ys[i], lab))),
      step(3, 'lists by size: each class sits inside the next, and there is no last one',
        g({ anim: fade(2.6, 1) },
          text(rx, nestTop, 'lists by size', { anchor: 'start', cls: 'k-name' }),
          path(`M${rx} ${ry + outerH}L${rx} ${ry}L${rx + rw} ${ry}`, { cls: 'l7-nest' }),
          path(`M${rx + rw} ${ry}L${rx + rw} ${ry + outerH}L${rx} ${ry + outerH}`, { cls: 'l7-open' }),
          rings.map(([w, h]) => rect(rx, ry, w, h, { cls: 'l7-nest', rx: 4 })),
          rings.map(([w, h], i) => rich(rx + w - 8, ry + h - 9, [H, { sub: String(i + 1) }, ` ${SIZES[i].toLocaleString('en-US')}`], 'k-num', 'end')),
          text(rx + rw - 8, ry + outerH - 9, 'no last size', { anchor: 'end', cls: 'k-label' }))),
      step(4, 'five one-feature messages: the list with tests 1 to 5 fits every one of their 32 labellings',
        g({ anim: fade(3.9, 1) },
          rich(rx, shTop, ['e', { sub: '1' }, ' to e', { sub: '5' }, ': one feature each'], 'k-name'),
          [0, 1, 2, 3, 4].map(i => g({},
            rich(col(i), shTop + 28, ['e', { sub: String(i + 1) }], 'k-tick', 'middle'),
            text(col(i), shTop + 48, [0, 1, 2, 3, 4].map(j => (j === i ? '1' : '0')).join(''), { cls: 'k-num' }),
            rich(col(i), shTop + 68, ['y', { sub: String(i + 1) }], 'k-tick', 'middle'))),
          rich(rx, shTop + 96, ['((1, y', { sub: '1' }, '), …, (5, y', { sub: '5' }, '); 0)'], 'k-num'),
          text(rx, shTop + 118, 'fits all 32 of 32 labellings', { anchor: 'start', cls: 'k-num' }))),
    ];
  };

  const budget = L => {
    const ph = L.phone, x0 = ph ? 16 : 24, bw = ph ? 288 : 552;
    const top = ph ? 56 : 48, bh = ph ? 28 : 32;
    const cuts = [0];
    W.forEach(w => cuts.push(cuts[cuts.length - 1] + w));
    const X = f => x0 + bw * f;
    const segC = N.map((_, i) => X((cuts[i] + cuts[i + 1]) / 2));
    const colW = bw / 6, colC = N.map((_, i) => x0 + colW * (i + 0.5));
    const lvl = i => top + bh + 8 + 8 * i;
    const colTop = top + bh + 64;
    const P = plot({ x: x0, y: ph ? 216 : 236, w: bw, h: 110, xs: [0.5, 6.5], ys: [0, 0.22] });
    const off = ph ? 8 : 11, bwid = ph ? 12 : 18;
    const legY = P.y1 + 30;
    const leg = (y, mark, parts) => g({}, mark(x0, y), rich(x0 + 32, y, parts, 'k-label'));
    return [
      text(x0, ph ? 28 : 40, ph ? 'budget δ = 0.05, shared by size' : 'confidence budget δ = 0.05, shared out by size', { anchor: 'start', cls: 'k-label' }),
      text(x0 + bw, ph ? 48 : 40, `7 and up: ${REST}`, { anchor: 'end', cls: 'k-label' }),
      rect(x0, top, bw, bh, { cls: 'l7-bar' }),
      step(2, 'the budget split into one share per size, sizes 1 to 6, and the rest for sizes 7 and up',
        g({ anim: fade(1.3) },
          rect(X(cuts[6]), top, bw - bw * cuts[6], bh, { cls: 'l7-rest' }),
          cuts.slice(1).map(c => line(X(c), top, X(c), top + bh, { cls: 'l7-cut' })),
          rect(x0, top, bw, bh, { cls: 'l7-frame' })),
        g({ anim: fade(1.9) },
          N.map((_, i) => path(`M${r2(segC[i])} ${top + bh}L${r2(segC[i])} ${lvl(i)}L${r2(colC[i])} ${lvl(i)}L${r2(colC[i])} ${colTop - 14}`, { cls: 'l7-link' })),
          N.map((_, i) => text(colC[i], colTop + 20 + (ph && i % 2 ? 16 : 0), String(W[i]), { cls: 'k-tick' })))),
      N.map((n, i) => text(colC[i], colTop, ph ? `n = ${n}` : `size ${n}`, { cls: 'k-num' })),
      text(x0, P.y0 - 12, 'gap at m = 300 labels', { anchor: 'start', cls: 'k-tick' }),
      ph ? '' : text(x0 + bw, P.y0 - 12, 'smaller share, wider gap', { anchor: 'end', cls: 'k-note' }),
      line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }),
      step(1, 'with the whole budget, the gaps of the finite-class bound, 0.0956 to 0.1613',
        g({ anim: fade(0.2) }, N.map((n, i) => rect(P.X(n) - off - bwid / 2, P.Y(GAP_FULL[i]), bwid, P.y1 - P.Y(GAP_FULL[i]), { cls: 'l7-ghost' })))),
      step(3, 'with its own share, every gap is wider: 0.0998 at size 1 up to 0.1812 at size 6',
        g({ anim: fade(2.8) }, N.map((n, i) => g({},
          rect(P.X(n) + off - bwid / 2, P.Y(GAP[i]), bwid, P.y1 - P.Y(GAP[i]), { cls: 'k-bar' }),
          text(P.X(n) + off, P.Y(GAP[i]) - 8, GAP[i].toFixed(4), { cls: 'k-num' }))))),
      leg(legY, (x, y) => rect(x + 4, y - 11, 14, 12, { cls: 'k-bar' }), ['gap with its own share w(n)δ']),
      leg(legY + 22, (x, y) => rect(x + 4, y - 11, 14, 12, { cls: 'l7-ghost' }), ['gap with the whole budget δ']),
      ph ? [text(x0, legY + 44, 'under each size n: its weight', { anchor: 'start', cls: 'k-label' }), text(x0, legY + 62, 'w(n), its fraction of δ', { anchor: 'start', cls: 'k-label' })]
        : text(x0, legY + 44, 'under each size: its weight w(n), its fraction of δ', { anchor: 'start', cls: 'k-label' }),
      ph ? text(x0, legY + 94, 'smaller share, wider gap', { anchor: 'start', cls: 'k-note' }) : '',
    ];
  };

  const srmCurve = L => {
    const ph = L.phone, sl = L.slug;
    const P = ph ? plot({ x: 48, y: 72, w: 256, h: 200, xs: [0.6, 6.4], ys: [0, 0.5] })
      : plot({ x: 72, y: 80, w: 440, h: 220, xs: [0.6, 6.4], ys: [0, 0.5] });
    const poly = vals => vals.map((v, i) => `${i ? 'L' : 'M'}${r2(P.X(N[i]))} ${r2(P.Y(v))}`).join('');
    const best = BOUND.indexOf(Math.min(...BOUND));
    const bx = P.X(N[best]), by = P.Y(BOUND[best]);
    const sq = (x, y) => square(x, y, 3.5, 'l7-sq');
    const ho = (x, y) => circle(x, y, 3.5, { cls: 'l7-hollow' });
    const dot = (x, y) => circle(x, y, 3.5, { cls: 'k-stem-dot' });
    const shown = ph ? [0, 1] : [0, 1, 3, 4, 5];
    const legY = P.y1 + 62;
    const items = [
      ['k-curve-soft', sq, ['best empirical risk L', { sub: 'S' }, ' in the size']],
      ['l7-dotted', ho, ['gap with its share w(n)δ']],
      ['k-curve', dot, ['bound: the two added']],
    ];
    return [
      axes(P, {
        xTicks: N.map(n => [n, String(n)]),
        yTicks: [0, 0.1, 0.2, 0.3, 0.4, 0.5].map(v => [v, v === 0 ? '0' : v.toFixed(1)]),
        xTitle: 'size n',
        zero: false,
      }),
      text(P.x0 - 40, P.y0 - 28, 'risk, m = 300 labels', { anchor: 'start', cls: 'k-tick' }),
      step(1, 'the best empirical risk steps down as the size grows: 0.37, 0.37, 0.1333, 0.1333, 0.1133, 0.1133',
        g({ anim: fade(0.2, 0.9) }, path(poly(LS), { cls: 'k-curve-soft' }), LS.map((v, i) => sq(P.X(N[i]), P.Y(v))))),
      step(2, 'the gap rises with the size, from 0.0998 to 0.1812',
        g({ anim: fade(1.3, 0.9) }, path(poly(GAP), { cls: 'l7-dotted' }), GAP.map((v, i) => ho(P.X(N[i]), P.Y(v))))),
      step(3, 'the bound, their sum, falls and then rises again',
        path(poly(BOUND), { cls: 'k-curve', pathLength: 1, anim: { k: 'draw', d: 2.4, len: 1.2 } }),
        g({ anim: fade(3.4, 0.5) }, BOUND.map((v, i) => dot(P.X(N[i]), P.Y(v))),
          shown.map(i => text(P.X(N[i]), P.Y(BOUND[i]) + (ph && i === 0 ? 20 : -12), BOUND[i].toFixed(4), { cls: 'k-num' })))),
      step(4, 'the smallest bound is at size 3, 0.2714: SRM ships that list',
        g({ anim: fade(4.2) },
          circle(bx, by, 9, { cls: 'l7-ring' }),
          ph ? [text(bx + 14, by - 40, 'SRM ships size 3', { anchor: 'start', cls: 'k-num-accent' }),
            text(bx + 14, by - 24, 'bound 0.2714', { anchor: 'start', cls: 'k-num-accent' })]
            : text(bx + 14, by + 30, 'SRM ships size 3: bound 0.2714', { anchor: 'start', cls: 'k-num-accent' }))),
      items.map(([cls, mark, parts], i) => {
        const lx = ph ? 16 : 72, ly = legY + i * 22;
        return g({}, line(lx, ly - 4, lx + 28, ly - 4, { cls: `${cls} k-legend-line` }), mark(lx + 14, ly - 4), rich(lx + 36, ly, parts, 'k-label'));
      }),
    ];
  };

  const css = [
    '.k-fig .l7-sub { font-size: var(--text-fig); }',
    '.k-fig .l7-chip { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l7-ring { fill: none; stroke: var(--accent); stroke-width: var(--line-mark); }',
    '.k-fig .l7-nest { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l7-open { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 5 4; }',
    '.k-fig .l7-bar { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l7-frame { fill: none; stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l7-rest { fill: var(--paper); }',
    '.k-fig .l7-cut { stroke: var(--ink); stroke-width: var(--line-hair); }',
    '.k-fig .l7-link { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l7-ghost { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 4 3; }',
    '.k-fig .l7-dotted { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-mark); stroke-dasharray: 0.5 6; stroke-linecap: round; }',
    '.k-fig .l7-sq { fill: var(--ink-soft); }',
    '.k-fig .l7-hollow { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 7a · nonuniform learnability', css, body: (kk, L) => body(L),
  });

  return [
    fig('decision-list', [360, 684], 'A list, its sizes, and five messages',
      'Left, the opening decision list as a chain of four boxes: unknown sender (feature 3) says junk, FREE (feature 1) says keep, a link (feature 2) says junk, otherwise keep; a message with x1 = 1, x2 = 1, x3 = 0 skips test 1 because the sender is known and is labelled keep by test 2. Right, the classes of lists by size nested inside each other, H1 with 6 lists inside H2 with 26, H3 with 158 and H4 with 1,266, with no last size; below, the five messages e1 to e5, each with one feature present, and the list ((1, y1), ..., (5, y5); 0), which fits all 32 of their labellings.',
      'A message goes down the list until a test fires: this one has FREE and a link but a known sender, so test 1 passes it on and test 2 says keep. Each size class holds the one before, and there is no last size. The list with tests on features 1 to 5 copies any labelling of the five one-feature messages, all 32 of them.',
      decisionList, 4),
    fig('budget', [464, 464], 'One budget, six shares',
      'A bar of total width delta = 0.05 split in proportion to the weights 6 over pi squared n squared: size 1 gets 0.6079 of it, size 2 0.152, size 3 0.0675, size 4 0.038, size 5 0.0243, size 6 0.0169, and sizes 7 and up share the remaining 0.0933. Below, for each size, the gap at 300 labels with the whole budget, 0.0956, 0.1076, 0.1208, 0.1344, 0.148, 0.1613, next to the gap with its own share, 0.0998, 0.1213, 0.1381, 0.1533, 0.1676, 0.1812.',
      'The confidence budget of 0.05 split with the weights 6/(π²n²). Each size certifies its lists with only its own share, so its gap at 300 labels is wider than with the whole budget, and the smaller the share, the more it widens.',
      budget, 3),
    fig('srm-curve', [430, 400], 'The bound picks a size',
      'At 300 labels, plotted against the size from 1 to 6: the best empirical risk steps down, 0.37, 0.37, 0.1333, 0.1333, 0.1133, 0.1133; the gap with each size\'s share rises, 0.0998 to 0.1812; their sum, the bound, is 0.4698, 0.4913, 0.2714, 0.2866, 0.2809, 0.2945, smallest at size 3, which SRM ships.',
      'At 300 labels, longer lists fit the labels better but pay a wider gap. The bound, the two added, is smallest at size 3, 0.2714, so SRM ships the three-test list even though size 5 fits the labels best.',
      srmCurve, 4),
  ];
};
