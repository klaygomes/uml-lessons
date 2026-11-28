export default k => {
  const { g, line, path, rect, circle, text, arrow, box, step, plot, axes, band, curve, range } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const math = (x, y, segs, o = {}) => {
    const { anchor = 'middle', cls = 'k-math' } = o;
    const inner = segs.map(s => (typeof s === 'string' ? esc(s)
      : s.sub ? `<tspan class="l2-sub" baseline-shift="sub">${esc(s.sub)}</tspan>`
        : `<tspan class="l2-sub" baseline-shift="super">${esc(s.sup)}</tspan>`)).join('');
    return `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${inner}</text>`;
  };
  const D = '\u{1D49F}', H = 'ℋ';
  const LS = ['L', { sub: 'S' }, '(h', { sub: 'S' }, ')'];
  const LD = ['L', { sub: D }, '(h', { sub: 'S' }, ')'];

  const WORLD = [['0001', 'keep', 0.55], ['1010', 'junk', 1], ['1100', 'keep', 0.3], ['1111', 'junk', 0.75], ['0101', 'keep', 0.42]];
  const SEQ = [['0001', 'keep'], ['1010', 'junk'], ['1111', 'junk'], ['1100', 'keep'], ['1000', 'keep'], ['1001', 'keep'], ['0101', 'keep'], ['1110', 'junk']];

  const world = (x, y, w, h) => {
    const cw = 34, x0 = x + (w - cw * WORLD.length) / 2, base = y + 142, tx = x + 12;
    return g({},
      rect(x, y, w, h, { cls: 'l2-hidden', rx: 6 }),
      text(x + w / 2, y + 24, 'the world', { cls: 'k-name' }),
      text(x + w / 2, y + 42, 'hidden from the learner', { cls: 'k-tick' }),
      text(tx, y + 66, `${D}: how often each`, { anchor: 'start', cls: 'k-tick' }),
      text(tx, y + 81, 'message arrives', { anchor: 'start', cls: 'k-tick' }),
      WORLD.map(([m, lab, v], i) => {
        const cx = x0 + i * cw + cw / 2, bh = 48 * v;
        return g({},
          rect(cx - 10, base - bh, 20, bh, { cls: 'l2-bar' }),
          text(cx, base + 16, m, { cls: 'k-num' }),
          text(cx, base + 34, lab, { cls: 'k-label' }));
      }),
      line(x0, base, x0 + cw * WORLD.length, base, { cls: 'k-axis' }),
      text(tx, base + 56, 'f: the correct label', { anchor: 'start', cls: 'k-tick' }));
  };
  const sequence = (x, y, w) => g({},
    box(x, y, w, 172, {}),
    math(x + w / 2, y + 24, ['S']),
    text(x + w / 2, y + 42, 'training sequence', { cls: 'k-tick' }),
    SEQ.map(([m, lab], i) => text(x + w / 2, y + 64 + i * 14.5, `${i + 1}  ${m}  ${lab}`, { cls: 'k-num' })));
  const learner = (x, y, w) => g({},
    box(x, y, w, 112, {}),
    text(x + w / 2, y + 24, 'learner', { cls: 'k-name' }),
    math(x + w / 2, y + 48, ['ERM', { sub: H }]),
    rect(x + 12, y + 60, w - 24, 40, { cls: 'l2-chip', rx: 3 }),
    text(x + w / 2, y + 76, `${H}, chosen before`, { cls: 'k-label' }),
    text(x + w / 2, y + 92, 'the data', { cls: 'k-label' }));
  const hyp = (x, y, w) => g({}, box(x, y, w, 48, {}), math(x + w / 2, y + 30, ['h', { sub: 'S' }]));
  const score = (x, y, w, segs, lines, hidden) => g({},
    rect(x, y, w, 36 + lines.length * 16, { cls: 'k-mask-box', rx: 6 }),
    rect(x, y, w, 36 + lines.length * 16, { cls: hidden ? 'l2-hidden' : 'k-box', rx: 6 }),
    math(x + w / 2, y + 26, segs),
    lines.map((s, i) => text(x + w / 2, y + 46 + i * 15, s, { cls: 'k-tick' })));

  const framework = L => {
    const s = L.slug;
    if (L.phone) {
      return [
        arrow(s, [[224, 144], [238, 144]], { cls: 'k-arrow l2-dash' }),
        arrow(s, [[92, 250], [92, 296]]),
        text(102, 270, `draw x ~ ${D},`, { anchor: 'start', cls: 'k-label' }),
        text(102, 286, 'label by f', { anchor: 'start', cls: 'k-label' }),
        arrow(s, [[168, 384], [190, 384]]),
        arrow(s, [[92, 470], [92, 500]]),
        arrow(s, [[92, 614], [92, 644]]),
        world(16, 40, 208, 210),
        score(240, 100, 104, LD, ['true risk:', 'only we can', 'compute this'], true),
        sequence(16, 298, 152),
        score(192, 340, 152, LS, ['empirical risk:', 'the learner', 'can compute it'], false),
        learner(16, 502, 152),
        hyp(56, 646, 72),
      ];
    }
    return [
      arrow(s, [[224, 124], [310, 124]]),
      text(268, 100, `draw x ~ ${D}`, { cls: 'k-label' }),
      text(268, 115, 'label by f', { cls: 'k-label' }),
      arrow(s, [[464, 124], [494, 124]]),
      arrow(s, [[572, 180], [572, 276]]),
      arrow(s, [[120, 234], [120, 262]], { cls: 'k-arrow l2-dash' }),
      arrow(s, [[388, 210], [388, 262]]),
      world(16, 24, 208, 210),
      sequence(312, 38, 152),
      learner(496, 68, 152),
      hyp(536, 278, 72),
      score(16, 264, 208, LD, ['true risk: only we', 'can compute this'], true),
      score(312, 264, 168, LS, ['empirical risk: the', 'learner computes it'], false),
    ];
  };

  const mulberry = seed => () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const SIDE = Math.SQRT2, LO = (SIDE - 1) / 2, HI = (SIDE + 1) / 2;
  const PAPAYAS = (() => {
    const r = mulberry(7), pts = [];
    while (pts.length < 12) {
      const p = [r() * SIDE, r() * SIDE];
      const nearLabel = Math.abs(p[0] - SIDE / 2) < 0.46 && Math.abs(p[1] - SIDE / 2) < 0.2;
      const edge = [LO, HI].some(b => Math.abs(p[0] - b) < 0.05 || Math.abs(p[1] - b) < 0.05);
      const border = p.some(v => v < 0.05 || v > SIDE - 0.05);
      if (!nearLabel && !edge && !border && pts.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.17)) pts.push(p);
    }
    return pts;
  })();
  const tasty = p => p[0] > LO && p[0] < HI && p[1] > LO && p[1] < HI;

  const square = (x, y, side, memorizer) => {
    const u = side / SIDE, ix = x + LO * u, iy = y + LO * u, is = u;
    return g({},
      rect(x, y, side, side, { cls: 'l2-outer' }),
      rect(ix, iy, is, is, { cls: memorizer ? 'l2-wrong' : 'l2-truth' }),
      memorizer
        ? [text(x + side / 2, y + side / 2 - 2, 'wrong here:', { cls: 'k-num-accent' }),
          text(x + side / 2, y + side / 2 + 14, 'says not tasty', { cls: 'k-num-accent' })]
        : [text(x + side / 2, y + side / 2 - 2, 'tasty', { cls: 'k-name-ok' }),
          text(x + side / 2, y + side / 2 + 14, 'area 1', { cls: 'k-num-ok' })],
      PAPAYAS.map(p => circle(x + p[0] * u, y + p[1] * u, 5, { cls: tasty(p) ? 'l2-tasty' : 'l2-plain' })));
  };
  const overfit = L => {
    const ph = L.phone, side = ph ? 176 : 200;
    const panels = ph ? [[92, 52], [92, 344]] : [[80, 64], [440, 64]];
    const [[ax, ay], [bx, by]] = panels;
    const key = (x, y, dx, dy) => g({},
      circle(x + 6, y - 4, 5, { cls: 'l2-tasty' }), text(x + 18, y, 'a tasted papaya, tasty', { anchor: 'start', cls: 'k-label' }),
      circle(x + dx + 6, y + dy - 4, 5, { cls: 'l2-plain' }), text(x + dx + 18, y + dy, 'a tasted papaya, not tasty', { anchor: 'start', cls: 'k-label' }));
    return [
      math(ax + side / 2, ay - 18, ['the truth, f'], { cls: 'k-name' }),
      math(bx + side / 2, by - 18, ['the memorizer, h', { sub: 'S' }], { cls: 'k-name' }),
      square(ax, ay, side, false),
      square(bx, by, side, true),
      text(ax + side / 2, ay + side + 20, 'whole square: area 2', { cls: 'k-tick' }),
      text(ax + side / 2, ay + side + 38, 'half of all papayas are tasty', { cls: 'k-tick' }),
      text(bx + side / 2, by + side + 20, 'tasty only at the tasted tasty dots', { cls: 'k-tick' }),
      math(bx + side / 2 - (ph ? 0 : 62), by + side + (ph ? 46 : 48), [...LS, ' = 0'], { cls: 'k-math' }),
      math(bx + side / 2 + (ph ? 0 : 70), by + side + (ph ? 72 : 48), [...LD, ' = 1/2'], { cls: 'l2-math-accent' }),
      ph ? key(56, 624, 0, 22) : key(140, 376, 232, 0),
    ];
  };

  const ell = (cx, cy, rx, ry, rot, cls) => {
    const t = rot * Math.PI / 180, dx = rx * Math.cos(t), dy = rx * Math.sin(t);
    return path(`M${cx - dx} ${cy - dy}A${rx} ${ry} ${rot} 1 0 ${cx + dx} ${cy + dy}A${rx} ${ry} ${rot} 1 0 ${cx - dx} ${cy - dy}Z`, { cls, fill: undefined });
  };
  const OVALS = [
    ['U', -64, -40, 84, 50, -18, -60, -18],
    ['F', 34, -66, 80, 46, 14, 66, -76],
    ['FL', 50, 18, 78, 44, -12, 86, 26],
    ['UN', -46, 46, 72, 42, 22, -60, 58],
  ];
  const misleading = L => {
    const ph = L.phone;
    const cx = ph ? 180 : 232, cy = ph ? 214 : 214, R = ph ? 156 : 172, sc = ph ? 0.86 : 1;
    const ovals = OVALS.map(([n, dx, dy, rx, ry, rot, lx, ly], i) => {
      const ox = cx + dx * sc, oy = cy + dy * sc;
      return [
        step(i + 1, `the tuples on which h ${n} is consistent`, g({ anim: { k: 'in', d: 0.3 + i * 0.8, len: 0.6 } }, ell(ox, oy, rx * sc, ry * sc, rot, 'l2-oval-fill'))),
        step(i + 1, `outline and name of h ${n}`, g({ anim: { k: 'in', d: 0.3 + i * 0.8, len: 0.6 } },
          ell(ox, oy, rx * sc, ry * sc, rot, 'l2-oval'),
          math(cx + lx * sc, cy + ly * sc + 6, ['h', { sub: n }], { cls: 'l2-oval-name' }))),
      ];
    });
    const fills = ovals.map(o => o[0]), outlines = ovals.map(o => o[1]);
    const dotA = [cx - 112 * sc, cy - 54 * sc], dotB = [cx - 70 * sc, cy + 118 * sc];
    const lines = [['each point: one possible tuple', 'of m messages'], ['each oval: the tuples on which', 'one bad hypothesis is consistent'],
      ['M, shaded: the union of the', 'ovals, the misleading tuples']];
    const nx = ph ? 16 : 440, ny = ph ? 404 : 96;
    const notes = [lines.map((pair, i) => pair.map((t, j) => text(nx, ny + i * 46 + j * 17, t, { anchor: 'start', cls: 'k-label' }))),
      text(nx, ny + 3 * 46 + 6, 'the proof bounds each oval,', { anchor: 'start', cls: 'k-note' }),
      text(nx, ny + 3 * 46 + 28, 'then adds them up', { anchor: 'start', cls: 'k-note' })];
    const labY = cy - R + (ph ? 60 : 66);
    return [
      circle(cx, cy, R, { cls: 'l2-universe' }),
      text(cx, cy - R - 12, 'all tuples of m messages', { cls: 'k-name' }),
      fills, outlines,
      step(5, 'M is the union of all nine ovals; four are drawn, five more are not', g({ anim: { k: 'in', d: 3.6, len: 0.6 } },
        text(cx + 100 * sc, cy + 96 * sc, 'and 5 more', { cls: 'k-tick' }),
        text(cx + 138 * sc, cy - 56 * sc, 'M', { cls: 'l2-big-accent' }))),
      step(6, 'our eight examples lie inside the h U oval only; another tuple lies outside every oval and is safe', g({ anim: { k: 'in', d: 4.4, len: 0.6 } },
        line(dotA[0], dotA[1] - 6, dotA[0], labY + 6, { cls: 'k-guide' }),
        text(dotA[0] + 6, labY - 15, 'our eight', { anchor: 'start', cls: 'k-label' }),
        circle(dotA[0], dotA[1], 5, { cls: 'l2-dot-ink' }),
        text(dotA[0] + 6, labY, 'examples', { anchor: 'start', cls: 'k-label' }),
        circle(dotB[0], dotB[1], 5, { cls: 'l2-ok-dot' }),
        text(dotB[0] + 12, dotB[1] + 4, 'safe: no bad', { anchor: 'start', cls: 'k-label' }),
        text(dotB[0] + 12, dotB[1] + 19, 'hypothesis survives', { anchor: 'start', cls: 'k-label' }))),
      notes,
    ];
  };

  const EPS = [[0.05, '0.9500', '0.9512'], [0.2, '0.8000', '0.8187'], [0.5, '0.5000', '0.6065']];
  const tangent = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 56, y: 40, w: 280, h: 240, xs: [-0.5, 1.5], ys: [-0.6, 1.8] })
      : plot({ x: 72, y: 40, w: 400, h: 300, xs: [-0.5, 1.5], ys: [-0.6, 1.8] });
    const pts = range(0, 160).map(i => -0.5 + 2 * i / 160);
    const gap = `M${pts.map(a => `${P.X(a)} ${P.Y(Math.exp(-a))}`).join('L')}L${pts.slice().reverse().map(a => `${P.X(a)} ${P.Y(1 - a)}`).join('L')}Z`;
    const tx = ph ? [60, 180, 290] : [520, 590, 664], ty = ph ? 352 : 72;
    const row = (i, [e, a, b]) => {
      const y = ty + 26 + i * 22;
      return [text(tx[0], y, String(e), { cls: 'k-num' }), text(tx[1], y, a, { cls: 'k-num' }), text(tx[2], y, b, { cls: 'k-num' })];
    };
    const mark = ([e]) => g({},
      line(P.X(e), P.Y(1 - e), P.X(e), P.Y(Math.exp(-e)), { cls: 'l2-gapline' }),
      circle(P.X(e), P.Y(Math.exp(-e)), 3.5, { cls: 'l2-dot-ink' }),
      circle(P.X(e), P.Y(1 - e), 3.5, { cls: 'l2-plain' }));
    const legendY = ph ? 470 : 200, lx = ph ? 40 : 520;
    return [
      path(gap, { cls: 'l2-gap' }),
      axes(P, {
        xTicks: [[-0.5, '−0.5'], [0, '0'], [0.5, '0.5'], [1, '1'], [1.5, '1.5']],
        yTicks: [[0, '0'], [0.5, '0.5'], [1, '1'], [1.5, '1.5']],
        xTitle: 'a', yTitle: 'value', zero: true,
      }),
      step(1, 'the curve e to the minus a', g({ anim: { k: 'in', d: 0.2, len: 0.8 } }, curve(P, a => Math.exp(-a), { cls: 'k-curve' }))),
      step(2, 'the line 1 minus a touches the curve at a = 0 and stays below it', g({ anim: { k: 'in', d: 1.2, len: 0.8 } },
        curve(P, a => 1 - a, { cls: 'k-curve-soft' }),
        circle(P.X(0), P.Y(1), 4.5, { cls: 'l2-touch' }),
        text(P.X(0) + 12, P.Y(1) - 10, 'touch at a = 0', { anchor: 'start', cls: 'k-label' }))),
      text(tx[1], ty, '1 − ε', { cls: 'k-tick' }),
      math(tx[2], ty, ['e', { sup: '−ε' }], { cls: 'l2-head' }),
      text(tx[0], ty, 'ε', { cls: 'k-tick' }),
      EPS.map((r, i) => step(3 + i, `at epsilon ${r[0]}: 1 minus epsilon is ${r[1]}, e to the minus epsilon is ${r[2]}`,
        g({ anim: { k: 'in', d: 2.4 + i * 0.8, len: 0.6 } }, mark(r), row(i, r)))),
      line(lx, legendY, lx + 24, legendY, { cls: 'k-curve k-legend-line' }),
      math(lx + 32, legendY + 5, ['the curve e', { sup: '−a' }], { anchor: 'start', cls: 'l2-legend' }),
      line(lx, legendY + 22, lx + 24, legendY + 22, { cls: 'k-curve-soft k-legend-line' }),
      text(lx + 32, legendY + 27, 'the line 1 − a', { anchor: 'start', cls: 'k-label' }),
      rect(lx + 4, legendY + 36, 16, 14, { cls: 'l2-gap' }),
      text(lx + 32, legendY + 48, 'the gap between them', { anchor: 'start', cls: 'k-label' }),
      text(ph ? 180 : 596, ph ? 546 : 300, 'the line is the tangent at 0;', { cls: 'k-note' }),
      text(ph ? 180 : 596, ph ? 568 : 322, 'the curve stays above it', { cls: 'k-note' }),
    ];
  };

  const CLASSES = [['one feature', Math.log(30), 161], ['one or two features', Math.log(465), 215], ['conjunctions of literals', Math.log(3 ** 30 + 1), 752]];
  const budget = L => {
    const ph = L.phone, s = L.slug;
    const P = ph ? plot({ x: 52, y: 150, w: 284, h: 260, xs: [0, 40], ys: [0, 900] })
      : plot({ x: 72, y: 120, w: 560, h: 280, xs: [0, 40], ys: [0, 900] });
    const mOf = v => (v + Math.log(100)) / 0.05;
    const end = [P.X(40), P.Y(mOf(40))];
    const lab = ph
      ? [[12, 24, 'start'], [12, 14, 'start'], [-10, -10, 'end']]
      : [[14, 24, 'start'], [14, 12, 'start'], [-12, -12, 'end']];
    const say = ph ? [['one feature', '161'], ['one or two', '215'], ['conjunctions', '752']]
      : CLASSES.map(([n, , m]) => [n, String(m)]);
    const noteX = ph ? 324 : 620;
    return [
      band(P, 0, 300, { label: 'budget: 300 labels', labelAt: 'end' }),
      axes(P, {
        xTicks: [0, 10, 20, 30, 40].map(v => [v, String(v)]),
        yTicks: [0, 300, 600, 900].map(v => [v, String(v)]),
        xTitle: `log |${H}|`, yTitle: 'examples enough',
      }),
      curve(P, v => mOf(v), { cls: 'k-curve' }),
      arrow(s, [[end[0], end[1] - 6], [end[0], ph ? 104 : 74]], { tone: 'accent' }),
      text(noteX, ph ? 40 : 40, 'anything goes, far off the chart:', { anchor: 'end', cls: 'k-label' }),
      math(noteX, ph ? 60 : 60, [`log |${H}| ≈ 7.44 × 10`, { sup: '8' }], { anchor: 'end', cls: 'l2-legend' }),
      math(noteX, ph ? 80 : 80, ['about 1.49 × 10', { sup: '10' }, ' examples'], { anchor: 'end', cls: 'l2-legend' }),
      CLASSES.map(([, v], i) => {
        const x = P.X(v), y = P.Y(mOf(v)), [dx, dy, an] = lab[i];
        return g({},
          circle(x, y, 5, { cls: i === 2 ? 'l2-over' : 'l2-dot-ink' }),
          text(x + dx, y + dy, `${say[i][0]}: ${say[i][1]}`, { anchor: an, cls: i === 2 ? 'k-num-accent' : 'k-num' }));
      }),
      ph ? '' : text(84, 136, 'the class is paid for', { anchor: 'start', cls: 'k-note' }),
      ph ? '' : text(84, 156, 'by its logarithm', { anchor: 'start', cls: 'k-note' }),
      ph ? '' : math(84, 180, [`m = (log |${H}| + log 100) / 0.05`], { anchor: 'start', cls: 'l2-legend' }),
    ];
  };

  const css = [
    '.k-fig .l2-sub { font-size: var(--text-fig); }',
    '.k-fig .l2-hidden { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 6 4; }',
    '.k-fig .k-arrow.l2-dash { stroke-dasharray: 5 4; }',
    '.k-fig .l2-bar { fill: var(--ink-soft); }',
    '.k-fig .l2-chip { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l2-outer { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l2-truth { fill: var(--ok-soft); stroke: var(--ok); stroke-width: var(--line-strong); }',
    '.k-fig .l2-wrong { fill: var(--accent-soft); stroke: var(--accent); stroke-width: var(--line-strong); stroke-dasharray: 5 4; }',
    '.k-fig .l2-tasty, .k-fig .l2-dot-ink { fill: var(--ink); }',
    '.k-fig .l2-plain { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l2-universe { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l2-oval-fill { fill: var(--accent-soft); stroke: none; }',
    '.k-fig .l2-oval { fill: none; stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l2-oval-name { font-family: var(--font-math); font-style: italic; font-size: var(--text-fig-math); fill: var(--ink); }',
    '.k-fig .l2-big-accent { font-family: var(--font-math); font-style: italic; font-size: var(--text-h2); fill: var(--accent-ink); }',
    '.k-fig .l2-ok-dot { fill: var(--ok); }',
    '.k-fig .l2-gap { fill: var(--accent-soft); }',
    '.k-fig .l2-gapline { stroke: var(--accent); stroke-width: var(--line-mark); }',
    '.k-fig .l2-touch { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l2-head { font-family: var(--font-mono); font-size: var(--text-fig-tick); fill: var(--ink-soft); }',
    '.k-fig .l2-legend { font-family: var(--font-mono); font-size: var(--text-fig); fill: var(--ink-soft); }',
    '.k-fig .l2-math-accent { font-family: var(--font-math); font-style: italic; font-size: var(--text-fig-math); fill: var(--accent-ink); }',
    '.k-fig .l2-over { fill: var(--accent); }',
  ].join(' ');
  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 720, h: size[0], phone: { w: 360, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 2 · a gentle start', css, body: (kk, L) => body(L),
  });

  return [
    fig('framework', [348, 720], 'Who knows what',
      'The statistical learning framework as a pipeline: a hidden world holds how often each message arrives and its correct label; messages are drawn and labelled into the training sequence S, the learner runs ERM over a class chosen before the data and returns h S; the empirical risk is computed from S alone, while the true risk needs the hidden world.',
      'The dashed box is hidden from the learner: how often each message arrives, and its correct label. Examples are drawn and labelled from it into S, the only thing the learner sees. The learner can compute the empirical risk of its hypothesis from S; only someone who knows the world can compute the true risk.',
      framework),
    fig('overfit', [400, 660], 'A perfect memory, a coin on the world',
      'Two copies of a square of area 2 holding an inner square of area 1 where papayas are tasty, with the same twelve tasted papayas; on the left the truth marks the inner square tasty; on the right the memorizer says tasty only at the tasted tasty points, so it is wrong on the whole inner square: empirical risk 0, true risk one half.',
      'Left, the truth: a papaya is tasty exactly inside the inner square, half the area. Right, the memorizer: tasty only at the tasted papayas that were tasty, which have no area at all. It gets every tasted papaya right, and is wrong on the whole inner square.',
      overfit),
    fig('misleading', [420, 580], 'Misleading training sequences',
      'A large circle of all tuples of m messages with four overlapping ovals, one per bad hypothesis of the tiny world (h U, h F, h FL, h UN, and five more not drawn); their shaded union is the misleading set M; our eight examples lie inside the h U oval only, and a safe tuple lies outside every oval.',
      'Each oval holds the tuples on which one bad hypothesis makes no mistakes; their union, shaded, is the misleading set M. Our eight examples sit in the oval of the “unknown sender” rule alone. A tuple outside every oval is safe: no bad hypothesis survives it.',
      misleading, 6),
    fig('tangent', [380, 580], 'A line under a curve',
      'The curve e to the minus a and the line 1 minus a for a from minus 0.5 to 1.5; they touch at a = 0 and the curve stays above the line everywhere; the gap is 0.9500 against 0.9512 at 0.05, 0.8000 against 0.8187 at 0.2, and 0.5000 against 0.6065 at 0.5.',
      'The line 1 − a is the tangent to e to the minus a at 0, and the curve bends upward away from it, so 1 − ε ≤ e to the minus ε for every ε. The gap is tiny at 0.05 and grows with ε.',
      tangent, 5),
    fig('budget', [440, 480], 'The class is paid for by its logarithm',
      'Examples enough for the finite-class guarantee at accuracy 0.05 and confidence 0.99, plotted against the logarithm of the class size: a straight line; one feature needs 161 and one or two features 215, inside a budget of 300; conjunctions of literals need 752; anything goes is far off the chart at about 1.49 times 10 to the 10 examples.',
      'At ε = 0.05 and δ = 0.01, the examples the guarantee asks for grow in a straight line with log |ℋ|. One feature and one or two features fit the 300-label budget; conjunctions of literals need 752, and anything goes is far off the chart.',
      budget),
  ];
};
