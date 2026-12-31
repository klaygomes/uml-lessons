export default k => {
  const { g, line, path, rect, circle, text, arrow, step, check, plot, axes, range } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(p => (typeof p === 'string' ? esc(p)
      : p.sub ? `<tspan class="l6b-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
        : `<tspan class="l6b-sub" baseline-shift="super">${esc(p.sup)}</tspan>`)).join('')}</text>`;
  const H = 'ℋ';
  const diamond = (x, y, s, cls) => path(`M${r2(x)} ${r2(y - s)}L${r2(x + s)} ${r2(y)}L${r2(x)} ${r2(y + s)}L${r2(x - s)} ${r2(y)}Z`, { cls, fill: undefined });
  const square = (x, y, s, cls) => rect(x - s, y - s, 2 * s, 2 * s, { cls });

  const MS = range(1, 12);
  const TWO = MS.map(m => 2 ** m);
  const INT = MS.map(m => m * (m - 1) / 2 + m + 1);
  const THR = MS.map(m => m + 1);
  const lg = Math.log10;

  const growth = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 60, y: 40, w: 212, h: 200, xs: [0.5, 12.5], ys: [0, 4] })
      : plot({ x: 72, y: 40, w: 440, h: 220, xs: [0.5, 12.5], ys: [0, 4] });
    const poly = vals => vals.map((v, i) => `${i ? 'L' : 'M'}${r2(P.X(MS[i]))} ${r2(P.Y(lg(v)))}`).join('');
    const series = [
      { vals: TWO, cls: 'k-curve-soft', mark: (x, y) => circle(x, y, 3.5, { cls: 'l6b-hollow' }), end: '4,096' },
      { vals: INT, cls: 'k-curve', mark: (x, y) => square(x, y, 3.5, 'l6b-solid'), end: '79' },
      { vals: THR, cls: 'l6b-dotted', mark: (x, y) => diamond(x, y, 4.5, 'l6b-solid'), end: '13' },
    ];
    const ticks = (ph ? [1, 2, 4, 6, 8, 10, 12] : MS).map(v => [v, String(v)]);
    const below = P.y1 + 62;
    const notes = ph
      ? [['shaded: m ≤ 2, the VC dimension of'], ['intervals: they give all 2', { sup: 'm' }], ['labellings; thresholds do so only'], ['at m = 1, their VC dimension']]
      : [['shaded: m ≤ 2, the VC dimension of intervals: they give all 2', { sup: 'm' }, ' labellings;'], ['thresholds give all 2', { sup: 'm' }, ' only at m = 1, their own VC dimension']];
    const legendY = below + notes.length * 20 + 24;
    const items = [
      ['k-curve-soft', (x, y) => circle(x, y, 3.5, { cls: 'l6b-hollow' }), ['2', { sup: 'm' }, ', every labelling']],
      ['k-curve', (x, y) => square(x, y, 3.5, 'l6b-solid'), ['intervals, τ', { sub: 'int' }, '(m)']],
      ['l6b-dotted', (x, y) => diamond(x, y, 4.5, 'l6b-solid'), ['thresholds, τ', { sub: 'thr' }, '(m)']],
    ];
    return [
      rect(P.X(0.5), P.y0, P.X(2.5) - P.X(0.5), P.h, { cls: 'k-fill' }),
      axes(P, {
        xTicks: ticks,
        yTicks: [[0, '1'], [1, '10'], [2, '100'], [3, '1,000'], [4, '10,000']],
        grid: true,
        yTitle: 'labellings, log scale',
      }),
      text(P.x1, P.y1 + 38, 'm, the number of points', { anchor: 'end', cls: 'k-tick' }),
      series.map(s => g({},
        path(poly(s.vals), { cls: s.cls }),
        s.vals.map((v, i) => s.mark(P.X(MS[i]), P.Y(lg(v)))),
        text(P.X(12) + 10, P.Y(lg(s.vals[11])) + 4, s.end, { anchor: 'start', cls: 'k-num' }))),
      notes.map((parts, i) => rich(16, below + i * 20, parts, 'k-label')),
      items.map(([cls, mark, parts], i) => {
        const x = ph ? 16 : 16 + i * 190, y = ph ? legendY + i * 24 : legendY;
        return g({}, line(x, y - 4, x + 28, y - 4, { cls: `${cls} k-legend-line` }), mark(x + 14, y - 4), rich(x + 38, y, parts, 'k-label'));
      }),
    ];
  };

  const HC = [['0', '00'], ['1', '00'], ['0', '01'], ['1', '01'], ['0', '11']];
  const TAILS = [['00', true, true], ['01', true, true], ['11', true, false]];

  const sauerSplit = L => {
    const ph = L.phone;
    const S = ph ? { x: 16, y: 72, cell: 22, gap: 14, row: 26, grp: 12, tx: 140, ty: 72 } : { x: 32, y: 76, cell: 24, gap: 16, row: 28, grp: 14, tx: 176, ty: 76 };
    const rowY = HC.map((_, i) => S.y + i * S.row + (i >= 2 ? S.grp : 0) + (i >= 4 ? S.grp : 0));
    const groupMid = [(rowY[0] + rowY[1]) / 2, (rowY[2] + rowY[3]) / 2, rowY[4]].map(y => y + S.cell / 2);
    const cell = (x, y, v) => g({}, rect(x, y, S.cell, S.cell, { cls: v === '1' ? 'l6b-junk' : 'l6b-keep' }),
      text(x + S.cell / 2, y + S.cell / 2 + 4, v, { cls: v === '1' ? 'l6b-on-junk' : 'k-num' }));
    const c1x = S.x, tailx = S.x + S.cell + S.gap;
    const sepX = S.x + S.cell + S.gap / 2;
    const bottom = rowY[4] + S.cell;
    const colW = ph ? 52 : 64;
    const tcols = [S.tx, S.tx + colW, S.tx + 2 * colW];
    const boxW = ph ? 288 : 220, boxH = ph ? 76 : 88;
    const B = ph ? [[16, 300], [16, 392]] : [[364, 64], [364, 180]];
    const boxLines = [
      [['|Y', { sub: '0' }, '| = 3 tails ≤ 3'], ['shattered sets without c', { sub: '1' }, ':'], ['∅, {c', { sub: '2' }, '}, {c', { sub: '3' }, '}']],
      [['|Y', { sub: '1' }, '| = 2 tails ≤ 2'], ['shattered sets with c', { sub: '1' }, ':'], ['{c', { sub: '1' }, '}, {c', { sub: '1' }, ', c', { sub: '3' }, '}']],
    ];
    const sumY = ph ? 500 : 320;
    return [
      rich(S.x, 32, [H, { sub: 'C' }, ': 5 labellings of c', { sub: '1' }, ', c', { sub: '2' }, ', c', { sub: '3' }], 'k-name'),
      rich(c1x + S.cell / 2, S.y - 12, ['c', { sub: '1' }], 'k-tick', 'middle'),
      text(tailx + S.cell, S.y - 12, 'tail', { cls: 'k-tick' }),
      HC.map(([a, t], i) => g({}, cell(c1x, rowY[i], a), cell(tailx, rowY[i], t[0]), cell(tailx + S.cell, rowY[i], t[1]))),
      line(sepX, S.y - 4, sepX, bottom + 4, { cls: 'k-guide' }),
      text(tcols[0], S.ty - 12, 'tail', { anchor: 'start', cls: 'k-tick' }),
      rich(tcols[1] + 12, S.ty - 12, ['in Y', { sub: '0' }], 'k-tick', 'middle'),
      rich(tcols[2] + 12, S.ty - 12, ['in Y', { sub: '1' }], 'k-tick', 'middle'),
      TAILS.map(([t, y0, y1], i) => g({},
        text(tcols[0], groupMid[i] + 4, t, { anchor: 'start', cls: 'k-num' }),
        y0 ? check(tcols[1] + 12, groupMid[i], { cls: 'k-check l6b-plain' }) : '',
        y1 ? check(tcols[2] + 12, groupMid[i], { cls: 'k-check l6b-plain' }) : text(tcols[2] + 12, groupMid[i] + 4, 'no', { cls: 'k-label' }),
        rich(tcols[0], groupMid[i] + (ph ? 22 : 24), ['with c', { sub: '1' }, i < 2 ? ' = 0 and 1' : ' = 0 only'], 'k-tick'))),
      rich(tcols[1] + 12, bottom + 46, ['3'], 'k-num', 'middle'),
      rich(tcols[2] + 12, bottom + 46, ['2'], 'k-num', 'middle'),
      text(tcols[0], bottom + 46, 'count', { anchor: 'start', cls: 'k-tick' }),
      B.map(([x, y], i) => g({},
        rect(x, y, boxW, boxH, { cls: 'k-box', rx: 6 }),
        boxLines[i].map((parts, j) => rich(x + 14, y + 24 + j * 22, parts, j === 0 ? 'k-num' : 'k-label')))),
      rich(ph ? 16 : 32, sumY, ph ? ['|', H, { sub: 'C' }, '| = 3 + 2 = 5 ≤ 5 shattered'] : ['|', H, { sub: 'C' }, '| = |Y', { sub: '0' }, '| + |Y', { sub: '1' }, '| = 3 + 2 = 5 ≤ 3 + 2 = 5 shattered subsets of C'], 'k-num-accent'),
    ];
  };

  const COLS = range(1, 6);
  const SWAPS = [2, 5];
  const ROW = 120;

  const ghostSample = L => {
    const ph = L.phone;
    const G = ph ? { x0: 16, p: 50, w: 40, h: 40, top: 56 } : { x0: 40, p: 92, w: 64, h: 40, top: 56 };
    const bot = G.top + ROW;
    const bx = i => G.x0 + (i - 1) * G.p;
    const cx = i => bx(i) + G.w / 2;
    const realBox = (i, y) => g({}, rect(bx(i), y, G.w, G.h, { cls: 'k-box', rx: 6 }), rich(cx(i), y + G.h / 2 + 5, ['z', { sub: String(i) }], 'k-num', 'middle'));
    const ghostBox = (i, y) => g({}, rect(bx(i), y, G.w, G.h, { cls: 'l6b-ghost', rx: 6 }), rich(cx(i), y + G.h / 2 + 5, ['z′', { sub: String(i) }], 'k-num', 'middle'));
    const still = COLS.filter(i => !SWAPS.includes(i));
    const swapAt = (i, d) => [
      g({ anim: { k: 'move', dy: -ROW, d, len: 1 } }, g({ anim: { k: 'in', d: 0.2, len: 0.6 } }, realBox(i, bot))),
      g({ anim: { k: 'move', dy: ROW, d, len: 1 } }, g({ anim: { k: 'in', d: 1, len: 0.6 } }, ghostBox(i, G.top))),
    ];
    const swapMark = (i, d) => g({ anim: { k: 'in', d: d + 0.6, len: 0.6 } },
      arrow(L.slug, [[cx(i) - 5, G.top + G.h + 6], [cx(i) - 5, bot - 6]], { tone: 'accent' }),
      arrow(L.slug, [[cx(i) + 5, bot - 6], [cx(i) + 5, G.top + G.h + 6]], { tone: 'accent' }),
      rich(cx(i) + 16, (G.top + G.h + bot) / 2 + 4, ['swap'], 'k-num-accent', 'start'));
    const noteY = bot + G.h + 50;
    const notes = ph
      ? [['Other positions: the coin says stay.'], ['All 2m examples are i.i.d.,'], ['so a swap leaves their joint'], ['chance unchanged.']]
      : [['At the other positions the coin says stay: no swap.'], ['All 2m examples are i.i.d., so a swap leaves their joint chance unchanged.']];
    return [
      step(1, 'the real training sequence S, examples z 1 to z 6', g({ anim: { k: 'in', d: 0.2, len: 0.6 } },
        rich(G.x0, G.top - 14, ph ? ['S: the real sample'] : ['S: the real training sequence'], 'k-name'),
        still.map(i => realBox(i, G.top)))),
      step(2, 'the ghost sample S prime, examples z prime 1 to z prime 6, never collected', g({ anim: { k: 'in', d: 1, len: 0.6 } },
        rich(G.x0, bot + G.h + 22, ph ? ['S′: the ghost sample'] : ['S′: the ghost sample, never collected'], 'k-name'),
        still.map(i => ghostBox(i, bot)))),
      step(3, 'the coin says swap at position 2: z 2 and z prime 2 trade places', g({}, swapAt(2, 2)), swapMark(2, 2)),
      step(4, 'the coin says swap at position 5: z 5 and z prime 5 trade places', g({}, swapAt(5, 3.4)), swapMark(5, 3.4)),
      step(5, 'every other coin says stay; the 2m examples are i.i.d., so the swaps leave their joint chance unchanged',
        g({ anim: { k: 'in', d: 4.8, len: 0.6 } }, notes.map((parts, j) => rich(G.x0, noteY + j * 22, parts, 'k-label')))),
    ];
  };

  const CLICKS = [[0.045, 0, 0], [0.054, 0, 0], [0.06, 0, 0], [0.072, 0, 0], [0.079, 0, 0], [0.182, 0, 0], [0.184, 0, 0], [0.255, 0, 0],
    [0.292, 0, 0], [0.299, 0, 0], [0.308, 0, 0], [0.31, 0, 0], [0.315, 0, 0], [0.323, 0, 0], [0.365, 0, 0], [0.374, 0, 0], [0.38, 0, 0],
    [0.392, 0, 0], [0.403, 0, 0], [0.435, 0, 0], [0.44, 0, 0], [0.452, 0, 0], [0.576, 1, 0], [0.6, 1, 0], [0.605, 1, 0], [0.623, 1, 0],
    [0.643, 1, 0], [0.728, 1, 0], [0.742, 1, 0], [0.751, 1, 0], [0.753, 1, 0], [0.759, 1, 0], [0.777, 0, 1], [0.846, 0, 0], [0.847, 0, 0],
    [0.856, 0, 0], [0.877, 0, 0], [0.898, 0, 0], [0.924, 0, 0], [0.955, 1, 1]];

  const noisyClicks = L => {
    const ph = L.phone;
    const x0 = 16, x1 = ph ? 304 : 576;
    const P = plot({ x: x0, y: 0, w: x1 - x0, h: 1, xs: [0, 1], ys: [0, 1] });
    const X = P.X;
    const junkRow = 76, keepRow = 120, axisY = 140;
    const dots = (lab, y) => CLICKS.filter(c => c[1] === lab).map(([x, , bad], i) => {
      const yy = y + (i % 2 ? 6 : -2);
      return bad ? diamond(X(x), yy, 5, 'l6b-careless') : circle(X(x), yy, 3, { cls: lab ? 'l6b-solid' : 'l6b-hollow' });
    });
    const rowH = ph ? 70 : 56, r0 = 184;
    const barH = 12;
    const rows = [
      { name: 'interval [0.55, 0.8]', vals: 'w = 0, true risk 0.05', bar: [[0.55, 0.8]], hatch: [] },
      { name: 'threshold at 0.55', vals: 'w = 0.2, true risk 0.23', bar: [[0.55, 1]], hatch: [[0.8, 1]] },
      { name: 'a tiny band per junk click', vals: 'w = 0.25, true risk 0.275', bar: CLICKS.filter(c => c[1]).map(([x]) => [x - 0.0025, x + 0.0025]), hatch: [[0.55, 0.8]] },
    ];
    const rowParts = (r, i) => {
      const y = r0 + i * rowH, by = y + (ph ? 26 : 10);
      return g({},
        text(x0, y, r.name, { anchor: 'start', cls: 'k-name' }),
        text(ph ? x0 : x1, ph ? y + 18 : y, r.vals, { anchor: ph ? 'start' : 'end', cls: 'k-num' }),
        line(x0, by + barH, x1, by + barH, { cls: 'k-grid' }),
        r.bar.map(([a, b]) => rect(X(a), by, Math.max(X(b) - X(a), 2), barH, { cls: 'k-bar' })),
        r.hatch.map(([a, b]) => rect(X(a), by + barH + 3, X(b) - X(a), 9, { fill: `url(#${L.slug}-hatch)`, cls: 'k-bar-hatch' })));
    };
    const legendY = r0 + 3 * rowH + (ph ? 12 : 22);
    const legend = [
      [(x, y) => circle(x + 8, y - 4, 3, { cls: 'l6b-solid' }), 'click marked junk'],
      [(x, y) => circle(x + 8, y - 4, 3, { cls: 'l6b-hollow' }), 'click marked keep'],
      [(x, y) => diamond(x + 8, y - 4, 5, 'l6b-careless'), 'careless click'],
      [(x, y) => rect(x, y - 10, 16, 12, { cls: 'k-bar' }), 'the rule says junk'],
      [(x, y) => rect(x, y - 10, 16, 12, { fill: `url(#${L.slug}-hatch)`, cls: 'k-bar-hatch' }), ph ? 'disagrees with [0.55, 0.8]' : 'disagrees with [0.55, 0.8]: w'],
    ];
    const lpos = ph ? legend.map((_, i) => [x0, legendY + i * 22]) : [[x0, legendY], [x0 + 180, legendY], [x0 + 360, legendY], [x0, legendY + 24], [x0 + 180, legendY + 24]];
    return [
      text(x0, 22, ph ? 'shaded: the junk your users mean' : 'shaded: the junk your users mean, [0.55, 0.8]', { anchor: 'start', cls: 'k-label' }),
      text(x0, 40, 'above 0.8: newsletters, kept', { anchor: 'start', cls: 'k-label' }),
      rect(X(0.55), 52, X(0.8) - X(0.55), axisY - 52, { cls: 'k-fill' }),
      line(X(0.55), 52, X(0.55), axisY, { cls: 'k-guide' }),
      line(X(0.8), 52, X(0.8), axisY, { cls: 'k-guide' }),
      text(x0, junkRow - 14, ph ? 'junk clicks' : 'clicks marked junk', { anchor: 'start', cls: 'k-tick' }),
      text(x0, keepRow - 14, ph ? 'keep clicks' : 'clicks marked keep', { anchor: 'start', cls: 'k-tick' }),
      dots(1, junkRow), dots(0, keepRow),
      line(x0, axisY, x1, axisY, { cls: 'k-axis' }),
      [[0, '0'], [0.55, '0.55'], [0.8, '0.8'], [1, '1']].map(([v, s]) => g({},
        line(X(v), axisY, X(v), axisY + 4, { cls: 'k-axis' }),
        text(X(v), axisY + 18, s, { anchor: v === 0 ? 'start' : v === 1 ? 'end' : 'middle', cls: 'k-tick' }))),
      rows.map(rowParts),
      legend.map(([mk, label], i) => g({}, mk(lpos[i][0], lpos[i][1]), text(lpos[i][0] + 24, lpos[i][1], label, { anchor: 'start', cls: 'k-label' }))),
    ];
  };

  const EIGHT = ['000', '001', '010', '011', '100', '101', '110', '111'];
  const threeScores = L => {
    const ph = L.phone, cols = ph ? 4 : 8, w = ph ? 76 : 72, x0 = ph ? 8 : 12, cell = 18;
    const one = (bits, i) => {
      const x = x0 + (i % cols) * w, y = 58 + Math.floor(i / cols) * 84, mid = x + w / 2, gone = bits === '101';
      return g({},
        gone ? rect(x + 4, y - 14, w - 8, 66, { cls: 'l6b-missing' }) : [],
        [...bits].map((b, k) => rect(mid - 1.5 * cell - 2 + k * (cell + 2), y, cell, cell, { cls: b === '1' ? 'l6b-junk' : 'l6b-keep' })),
        text(mid, y + 38, bits, { cls: 'k-num' }),
        gone ? line(mid - 34, y + 22, mid + 34, y - 4, { cls: 'l6b-strike' }) : []);
    };
    const bottom = ph ? 58 + 84 + 74 : 58 + 74;
    return [
      text(x0 + 4, 22, 'filled square: junk. open square: keep.', { anchor: 'start', cls: 'k-label' }),
      EIGHT.map(one),
      text(x0 + 4, bottom, ph ? '101 is crossed out: no single band' : '101 is crossed out: no single band takes the ends and skips the middle.', { anchor: 'start', cls: 'k-label' }),
      ph ? text(x0 + 4, bottom + 20, 'takes both ends and skips the middle.', { anchor: 'start', cls: 'k-label' }) : [],
    ];
  };

  const css = [
    '.k-fig .l6b-sub { font-size: var(--text-fig); }',
    '.k-fig .l6b-hollow { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l6b-solid { fill: var(--ink); }',
    '.k-fig .l6b-dotted { fill: none; stroke: var(--ink); stroke-width: var(--line-strong); stroke-dasharray: 1 5; stroke-linecap: round; }',
    '.k-fig .l6b-junk { fill: var(--ink); }',
    '.k-fig .l6b-missing { fill: none; stroke: var(--accent-ink); stroke-width: var(--line-strong); stroke-dasharray: 4 3; }',
    '.k-fig .l6b-strike { stroke: var(--accent-ink); stroke-width: var(--line-strong); }',
    '.k-fig .l6b-keep { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-hair); }',
    '.k-fig .l6b-on-junk { font-family: var(--font-mono); font-size: var(--text-fig); fill: var(--paper); }',
    '.k-fig .l6b-plain .k-mark-ok { stroke: var(--ink); }',
    '.k-fig .l6b-ghost { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 5 4; }',
    '.k-fig .l6b-careless { fill: var(--accent); stroke: var(--accent-ink); stroke-width: var(--line-hair); }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 6b · the growth function', css, body: (kk, L) => body(L),
  });

  return [
    fig('three-scores', [170, 280], 'Intervals on three messages',
      'The eight labellings of three messages as rows of three squares, filled for junk and open for keep; 101 is crossed out, the other seven are what one interval can produce.',
      'Eight labellings on paper, seven that one interval can produce.',
      threeScores),
    fig('growth', [400, 470], 'Labellings grow like a polynomial',
      'The growth function for m from 1 to 12 on a log scale: 2 to the m doubles to 4,096, intervals give the binomial count m choose 2 plus m plus 1, reaching 79, and thresholds give m plus 1, reaching 13; intervals match 2 to the m only for m up to 2, thresholds only at m = 1.',
      'How many labellings each class can produce on m points, on a log scale. Up to its VC dimension a class gives every labelling of the m points; past it, intervals grow like m squared and thresholds like m, while the count of all labellings doubles with each point: 4,096 at m = 12, against 79 and 13.',
      growth),
    fig('sauer-split', [340, 516], 'Splitting off the first point',
      'Five labellings of three points c1, c2, c3, grouped by their tail on c2 and c3: tails 00 and 01 occur with both labels on c1, so they are in Y0 and Y1, tail 11 only with 0, so it is in Y0 alone; Y0 has 3 tails, at most the 3 shattered sets without c1, and Y1 has 2, at most the 2 shattered sets with c1, so 5 labellings against 5 shattered subsets.',
      'A small class with five labellings of three points, split at c₁. Each tail goes into Y₀; a tail that occurs with both labels on c₁ also goes into Y₁. The 3 tails of Y₀ are matched by 3 shattered sets without c₁, the 2 of Y₁ by 2 shattered sets with c₁, so 5 = 3 + 2 ≤ 5.',
      sauerSplit),
    fig('ghost-sample', [320, 360], 'Swapping real and ghost examples',
      'Six real examples z1 to z6 in a row above six ghost examples z prime 1 to z prime 6; at positions 2 and 5 the coin says swap and the real and ghost examples trade rows; everywhere else it says stay.',
      'A coin at each position says swap or stay. A swap trades the real and the ghost example there. Since all 2m examples are drawn the same way, independently, every swapped pair of rows is exactly as likely as the original.',
      ghostSample, 5),
    fig('noisy-clicks', [420, 560], 'Every rule pays for careless clicks',
      'Forty clicks on the score line from 0 to 1, with the junk your users mean shaded from 0.55 to 0.8 and the newsletters above 0.8 kept; two clicks are careless; below, three rules with their disagreement w hatched: the interval from 0.55 to 0.8, w = 0, true risk 0.05; the threshold at 0.55, w = 0.2, true risk 0.23; a union of tiny bands, one around each junk click, w = 0.25, true risk 0.275.',
      'Forty clicks, two of them careless. On fresh mail every rule starts at 5%, the share of careless clicks, and adds 0.9 for every unit of score where it disagrees with [0.55, 0.8]: true risk 0.05 + 0.9w.',
      noisyClicks),
  ];
};
