export default k => {
  const { g, line, path, rect, circle, text, arrow, step, plot, check, cross } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(p => (typeof p === 'string' ? esc(p)
      : p.sub ? `<tspan class="l8-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
        : `<tspan class="l8-sub" baseline-shift="super">${esc(p.sup)}</tspan>`)).join('')}</text>`;
  const plen = parts => parts.reduce((n, p) => n + (typeof p === 'string' ? p : p.sub || p.sup).length, 0);
  const plate = (x, y, parts, cls = 'k-label', anchor = 'middle') => {
    const w = plen(parts) * 7.44 + 8;
    const left = anchor === 'middle' ? x - w / 2 : anchor === 'start' ? x - 4 : x - w + 4;
    return g({}, rect(left, y - 12, w, 16, { cls: 'k-mask' }), rich(x, y, parts, cls, anchor));
  };
  const fade = (d, len = 0.8) => ({ k: 'in', d, len });
  const H = 'ℋ';
  const junkDot = (x, y) => circle(x, y, 5, { cls: 'l8-junk' });
  const keepDot = (x, y) => circle(x, y, 5, { cls: 'l8-keep' });
  const rectOf = (P, [[a1, b1], [a2, b2]], cls) => rect(P.X(a1), P.Y(b2), P.X(b1) - P.X(a1), P.Y(a2) - P.Y(b2), { cls });

  const lazy = L => {
    const ph = L.phone;
    const x0 = ph ? 16 : 24, bx = ph ? 80 : 112, full = ph ? 224 : 432, bh = 28;
    const panel = (top, name, trainW, trainText, predW, predText, ok) => {
      const limit = bx + trainW;
      const tY = top + 16, pY = top + 56;
      const inside = (w, s) => w > 120;
      const barText = (y, w, s) => inside(w, s)
        ? text(limit < bx + 40 ? limit + 12 : bx + 10, y + 19, s, { anchor: 'start', cls: 'k-num' })
        : text(bx + w + 10, y + 19, s, { anchor: 'start', cls: 'k-label' });
      const noteY = pY + bh + 22;
      return g({},
        text(x0, top, name, { anchor: 'start', cls: 'k-name' }),
        text(x0, tY + 19, 'train', { anchor: 'start', cls: 'k-tick' }),
        text(x0, pY + 19, 'predict', { anchor: 'start', cls: 'k-tick' }),
        rect(bx, tY, trainW, bh, { cls: 'l8-bar' }),
        rect(bx, pY, predW, bh, { cls: ok ? 'l8-bar' : 'l8-bar-over' }),
        barText(tY, trainW, trainText),
        barText(pY, predW, predText),
        line(limit, tY - 6, limit, pY + bh + 6, { cls: 'k-guide' }),
        text(limit < bx + full / 2 ? limit + 6 : limit - 6, noteY, ph ? 'limit: claimed budget' : 'limit: the budget it claims for training', { anchor: limit < bx + full / 2 ? 'start' : 'end', cls: 'k-label' }),
        g({}, (ok ? check : cross)((ph ? x0 : bx) + 8, noteY + 20, { cls: ok ? 'k-check l8-pass' : 'k-cross' }), text((ph ? x0 : bx) + 24, noteY + 24, ph ? (ok ? 'allowed' : 'not allowed') : ok ? 'allowed: prediction within the limit' : 'not allowed: prediction past the limit', { anchor: 'start', cls: ok ? 'k-num' : 'k-num-accent' })));
    };
    const gap = ph ? 176 : 176;
    return [
      panel(32, 'the lazy learner', ph ? 6 : 10, 'store S', full, 'run ERM on S, then label x', false),
      panel(32 + gap, 'an ordinary learner', ph ? 160 : 288, 'search for h', ph ? 28 : 40, 'apply h to x', true),
    ];
  };

  const EPS = 0.05, DELTA = 0.01;
  const mH = n => Math.ceil((n * Math.log(2) + Math.log(1 / DELTA)) / EPS);
  const WEEK = 7 * 24 * 3600 * 1e9;
  const NS = [];
  for (let n = 10; n <= 80; n += 1) NS.push(n);
  const lgEval = n => Math.log10(mH(n)) + n * Math.log10(2);

  const twoClocks = L => {
    const ph = L.phone, sl = L.slug;
    const P = ph ? plot({ x: 56, y: 48, w: 236, h: 200, xs: [10, 80], ys: [2, 28] })
      : plot({ x: 72, y: 48, w: 480, h: 220, xs: [10, 80], ys: [2, 28] });
    const poly = f => NS.map((n, i) => `${i ? 'L' : 'M'}${r2(P.X(n))} ${r2(P.Y(f(n)))}`).join('');
    const yT = [2, 8, 14, 20, 26];
    const xT = ph ? [10, 20, 40, 60, 80] : [10, 20, 30, 40, 50, 60, 70, 80];
    const wk = Math.log10(WEEK);
    let cn = 10;
    while (lgEval(cn + 1) < wk) cn += 1;
    const frac = (wk - lgEval(cn)) / (lgEval(cn + 1) - lgEval(cn));
    const cx = P.X(cn + frac), cy = P.Y(wk);
    const evalLabels = [[20, ['3.9 × 10', { sup: '8' }]], [80, ['1.5 × 10', { sup: '27' }]]];
    const exLabels = [[10, '231'], ...(ph ? [] : [[20, '370']]), [40, '647'], [80, '1,202']];
    const legY = P.y1 + 64;
    const items = [
      ['k-curve', (x, y) => circle(x, y, 3.5, { cls: 'l8-solid' }), 'evaluations, exhaustive search'],
      ['k-curve-soft', (x, y) => circle(x, y, 3.5, { cls: 'l8-hollow' }), 'examples needed'],
    ];
    return [
      yT.map(v => line(P.x0, P.Y(v), P.x1, P.Y(v), { cls: 'k-grid' })),
      line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }),
      yT.map(v => rich(P.x0 - 8, P.Y(v) + 4, ['10', { sup: String(v) }], 'k-tick', 'end')),
      xT.map(v => text(P.X(v), P.y1 + 18, String(v), { cls: 'k-tick' })),
      rich(P.x1, P.y1 + 38, ['n, with |', H, { sub: 'n' }, '| = 2', { sup: 'n' }], 'k-tick', 'end'),
      text(P.x0 - (ph ? 40 : 56), P.y0 - 22, 'count, log scale', { anchor: 'start', cls: 'k-tick' }),
      line(P.x0, cy, P.x1, cy, { cls: 'l8-week' }),
      plate(P.x0 + 8, cy - 10, ph ? ['a week at 10', { sup: '9' }, '/s'] : ['one week at 10', { sup: '9' }, '/s ≈ 6 × 10', { sup: '14' }], 'k-label', 'start'),
      path(poly(n => Math.log10(mH(n))), { cls: 'k-curve-soft' }),
      path(poly(lgEval), { cls: 'k-curve' }),
      [10, 20, 40, 80].map(n => circle(P.X(n), P.Y(Math.log10(mH(n))), 3.5, { cls: 'l8-hollow' })),
      [10, 20, 40, 80].map(n => circle(P.X(n), P.Y(lgEval(n)), 3.5, { cls: 'l8-solid' })),
      exLabels.map(([n, s]) => text(P.X(n) + (n === 80 ? 0 : 0), P.Y(Math.log10(mH(n))) - 10, s, { cls: 'k-num', anchor: n === 80 ? 'end' : n === 10 ? 'start' : 'middle' })),
      evalLabels.map(([n, parts]) => rich(P.X(n) + (n === 80 ? -10 : -8), P.Y(lgEval(n)) + (n === 80 ? 4 : -10), parts, 'k-num', 'end')),
      circle(cx, cy, 8, { cls: 'l8-ring' }),
      ph ? [circle(24, legY + 56, 6, { cls: 'l8-ring' }), rich(40, legY + 60, ['7.1 × 10', { sup: '14' }, ' at n = 40:'], 'k-num-accent', 'start'), text(40, legY + 78, 'past a week', { anchor: 'start', cls: 'k-num-accent' })]
        : rich(cx + 14, cy + 24, ['7.1 × 10', { sup: '14' }, ' at n = 40: past a week'], 'k-num-accent', 'start'),
      items.map(([cls, mark, s], i) => {
        const x = ph ? 16 : 72 + i * 320, y = ph ? legY + i * 22 : legY;
        return g({}, line(x, y - 4, x + 28, y - 4, { cls: `${cls} k-legend-line` }), mark(x + 14, y - 4), text(x + 38, y, s, { anchor: 'start', cls: 'k-label' }));
      }),
    ];
  };

  const POS = [[0.35, 0.25], [0.6, 0.5], [0.5, 0.3], [0.75, 0.4]];
  const NEG = [[0.1, 0.3], [0.9, 0.5], [0.5, 0.8], [0.4, 0.1]];
  const BOX = [[0.35, 0.75], [0.25, 0.5]];
  const OTHER = [[0.2, 0.85], [0.15, 0.65]];

  const unitAxes = (P, xName, yName) => [
    rect(P.x0, P.y0, P.w, P.h, { cls: 'k-frame', fill: 'none' }),
    [0, 0.5, 1].map(v => text(P.X(v), P.y1 + 18, String(v), { cls: 'k-tick' })),
    [0, 0.5, 1].map(v => text(P.x0 - 8, P.Y(v) + 4, String(v), { anchor: 'end', cls: 'k-tick' })),
    rich(P.x1, P.y1 + 36, xName, 'k-tick', 'end'),
    rich(P.x0 - 8, P.y0 - 18, yName, 'k-tick', 'start'),
  ];

  const tightBox = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 48, y: 36, w: 248, h: 248, xs: [0, 1], ys: [0, 1] })
      : plot({ x: 64, y: 36, w: 248, h: 248, xs: [0, 1], ys: [0, 1] });
    const tx = ph ? 16 : 352, ty = ph ? 348 : 52, dy = ph ? 56 : 60;
    const block = (i, mark, lines, cls = 'k-label') => g({},
      mark ? mark(tx, ty + i * dy - 4) : '',
      lines.map((parts, j) => rich(tx + (mark ? 34 : 0), ty + i * dy + j * 17, parts, j === 0 && !mark ? 'k-num' : cls)));
    const markBox = (cls) => (x, y) => rect(x, y - 8, 24, 16, { cls });
    return [
      unitAxes(P, ['capitals x', { sub: '1' }], ['links x', { sub: '2' }]),
      step(1, 'the junk capitals run from 0.35 to 0.75',
        g({ anim: fade(0.2) },
          [0.35, 0.75].map(v => line(P.X(v), P.y0, P.X(v), P.y1, { cls: 'k-guide' })),
          block(0, null, [['capitals of the junk:'], ['smallest 0.35, largest 0.75']]))),
      step(2, 'the junk links run from 0.25 to 0.5',
        g({ anim: fade(1.2) },
          [0.25, 0.5].map(v => line(P.x0, P.Y(v), P.x1, P.Y(v), { cls: 'k-guide' })),
          block(1, null, [['links of the junk:'], ['smallest 0.25, largest 0.5']]))),
      step(3, 'the tightest box, [0.35, 0.75] by [0.25, 0.5], holds every junk message and no keep message',
        g({ anim: fade(2.2) },
          rectOf(P, BOX, 'l8-box'),
          block(2, markBox('l8-box'), [['tightest box'], ['[0.35, 0.75] × [0.25, 0.5]']]))),
      step(4, 'another rectangle with 0 mistakes: the tightest box sits inside it',
        g({ anim: fade(3.2) },
          rectOf(P, OTHER, 'l8-other'),
          block(3, markBox('l8-other'), [['another rectangle with'], ['0 mistakes: the box'], ['sits inside it']]))),
      POS.map(([a, b]) => junkDot(P.X(a), P.Y(b))),
      NEG.map(([a, b]) => keepDot(P.X(a), P.Y(b))),
      g({},
        junkDot(tx + 12, ty + 4 * dy + (ph ? 4 : 8)), text(tx + 34, ty + 4 * dy + (ph ? 8 : 12), 'junk', { anchor: 'start', cls: 'k-label' }),
        keepDot(tx + 112, ty + 4 * dy + (ph ? 4 : 8)), text(tx + 134, ty + 4 * dy + (ph ? 8 : 12), 'keep', { anchor: 'start', cls: 'k-label' })),
    ];
  };

  const NINE = [[0.793, 0.822, 1], [0.762, 0.037, 0], [0.663, 0.47, 1], [0.319, 0.022, 1], [0.802, 0.73, 1],
    [0.911, 0.539, 0], [0.193, 0.554, 1], [0.663, 0.61, 0], [0.844, 0.336, 0]];
  const HRECT = [[0.1, 0.98], [0.4, 0.95]];
  const inR = ([[a1, b1], [a2, b2]], [x, y]) => a1 <= x && x <= b1 && a2 <= y && y <= b2;

  const subsetBox = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 48, y: 36, w: 248, h: 248, xs: [0, 1], ys: [0, 1] })
      : plot({ x: 64, y: 36, w: 248, h: 248, xs: [0, 1], ys: [0, 1] });
    const T = NINE.filter(p => inR(HRECT, p));
    const B = [0, 1].map(i => [Math.min(...T.map(p => p[i])), Math.max(...T.map(p => p[i]))]);
    const wit = [];
    [0, 1].forEach(i => B[i].forEach(v => { const p = T.find(q => q[i] === v); if (!wit.includes(p)) wit.push(p); }));
    const out = NINE.filter(p => !inR(HRECT, p));
    const dot = ([x, y, l]) => (l ? junkDot : keepDot)(P.X(x), P.Y(y));
    const tx = ph ? 16 : 352, ty = ph ? 348 : 52, dy = ph ? 56 : 64;
    const block = (i, mark, lines) => g({},
      mark ? mark(tx, ty + i * dy - 4) : '',
      lines.map((parts, j) => rich(tx + 34, ty + i * dy + j * 17, parts, 'k-label')));
    const markBox = cls => (x, y) => rect(x, y - 8, 24, 16, { cls });
    const markRing = (x, y) => circle(x + 12, y, 8, { cls: 'l8-ring' });
    const B2 = B.map(([a, b]) => [a, b]);
    return [
      unitAxes(P, ['capitals x', { sub: '1' }], ['links x', { sub: '2' }]),
      step(1, `a rectangle h; the ${T.length} training messages inside it form T, junk or keep`,
        g({ anim: fade(0.2) },
          rectOf(P, HRECT, 'l8-other'),
          block(0, markBox('l8-other'), [['a rectangle h; the ' + T.length + ' messages'], ['inside it are T, junk or keep']]))),
      out.map(p => g({ cls: 'k-faint' }, dot(p))),
      T.map(dot),
      step(2, 'B, the tightest box of T, lies inside h and labels every training message as h does',
        g({ anim: fade(1.3) },
          rectOf(P, B2, 'l8-box'),
          block(1, markBox('l8-box'), [['B: tightest box of T,'], ['inside h, labels like h']]))),
      step(3, `${wit.length} messages, one per side, pin B: at most 2n = 4`,
        g({ anim: fade(2.4) },
          wit.map(([x, y]) => circle(P.X(x), P.Y(y), 10, { cls: 'l8-ring' })),
          block(2, markRing, [[`${wit.length} messages pin B's sides:`], ['at most 2n = 4']]))),
      g({},
        junkDot(tx + 12, ty + 3 * dy), text(tx + 34, ty + 3 * dy + 4, 'junk', { anchor: 'start', cls: 'k-label' }),
        keepDot(tx + 112, ty + 3 * dy), text(tx + 134, ty + 3 * dy + 4, 'keep', { anchor: 'start', cls: 'k-label' }),
        text(tx, ty + 3 * dy + 28, 'faded: outside h', { anchor: 'start', cls: 'k-label' })),
    ];
  };

  const LITS = ['F', '¬F', 'L', '¬L', 'U', '¬U', 'N', '¬N'];
  const ROWS = [
    ['start', '', [], '0.25'],
    ['1100', 'junk', ['¬F', '¬L', 'U', 'N'], '0.1875'],
    ['1110', 'junk', ['¬U'], '0.125'],
    ['1010', 'junk', ['L'], '0'],
  ];

  const elimination = L => {
    const ph = L.phone;
    const pitch = ph ? 36 : 46, tw = ph ? 30 : 38, th = 28;
    const tx0 = ph ? 16 : 128;
    const rowY = i => ph ? 48 + i * 68 : 56 + i * 52;
    const tilesY = i => ph ? rowY(i) + 10 : rowY(i) - 20;
    let gone = [];
    const rows = ROWS.map(([msg, lab, cut, risk], i) => {
      const y = tilesY(i), last = i === ROWS.length - 1;
      const tiles = LITS.map((l, j) => {
        const x = tx0 + j * pitch;
        if (gone.includes(l)) return rect(x, y, tw, th, { cls: 'l8-gone', rx: 4 });
        const now = cut.includes(l);
        const cls = now ? 'l8-tile l8-crossed' : last ? 'l8-tile-ok' : 'l8-tile';
        return g({},
          rect(x, y, tw, th, { cls, rx: 4 }),
          text(x + tw / 2, y + 19, l, { cls: last && !now ? 'k-num-ok' : 'k-num' }),
          now ? cross(x + tw / 2, y + th / 2) : '');
      });
      gone = gone.concat(cut);
      const label = i === 0 ? 'start: all 8' : `${msg} ${lab}`;
      const riskCls = last ? 'k-num-ok' : 'k-num';
      const content = ph
        ? [text(16, rowY(i), label, { anchor: 'start', cls: 'k-num' }), text(304, rowY(i), `true risk ${risk}`, { anchor: 'end', cls: riskCls }), tiles]
        : [text(24, rowY(i) - 2, label, { anchor: 'start', cls: 'k-num' }), tiles, text(576, rowY(i) - 2, risk, { anchor: 'end', cls: riskCls })];
      return i === 0 ? g({}, content) : step(i, `junk message ${msg} crosses out ${cut.join(', ')}; true risk ${risk}`, g({ anim: fade(i * 1.1 - 0.9) }, content));
    });
    const footY = ph ? rowY(4) + 4 : rowY(4) - 4;
    return [
      ph ? '' : [text(24, 24, 'after', { anchor: 'start', cls: 'k-tick' }), text(tx0, 24, 'literals left in the conjunction', { anchor: 'start', cls: 'k-tick' }), text(576, 24, 'true risk', { anchor: 'end', cls: 'k-tick' })],
      ph ? text(16, 20, 'literals left after each junk message', { anchor: 'start', cls: 'k-tick' }) : '',
      rows,
      cross(ph ? 24 : 32, footY - 4),
      text(ph ? 40 : 48, footY, ph ? 'crossed: this junk message' : 'crossed: this junk message falsifies it', { anchor: 'start', cls: 'k-label' }),
      ph ? text(40, footY + 18, 'falsifies it', { anchor: 'start', cls: 'k-label' }) : '',
      ph ? '' : [rect(352, footY - 14, 24, 16, { cls: 'l8-tile-ok', rx: 4 }), text(384, footY, 'left at the end: F and not N', { anchor: 'start', cls: 'k-label' })],
      ph ? [rect(16, footY + 32, 24, 16, { cls: 'l8-tile-ok', rx: 4 }), text(48, footY + 46, 'left at the end: F and not N', { anchor: 'start', cls: 'k-label' })] : '',
    ];
  };

  const MSG = [1, 0, 0, 1];
  const LIT4 = [];
  for (let i = 0; i < 4; i += 1) for (const v of [0, 1]) LIT4.push([i, v]);
  const sat = LIT4.map(([i, v]) => MSG[i] === v);
  const PSI = [];
  sat.forEach(a => sat.forEach(b => sat.forEach(c => PSI.push(a || b || c ? 1 : 0))));
  const idx = (u, v, w) => (u * 8 + v) * 8 + w;
  const iL = LIT4.findIndex(([i, v]) => i === 1 && v === 1), iU = LIT4.findIndex(([i, v]) => i === 2 && v === 1), iNF = LIT4.findIndex(([i, v]) => i === 0 && v === 0);
  const HOT = idx(iL, iU, iNF);
  const ONES = PSI.reduce((s, b) => s + b, 0);

  const nested = L => {
    const ph = L.phone, sl = L.slug;
    const cw = 28, mx = ph ? 104 : 24, my = 52;
    const msg = g({},
      text(mx, my - 20, 'message 1001', { anchor: 'start', cls: 'k-tick' }),
      'FLUN'.split('').map((f, i) => g({},
        rect(mx + i * cw, my - 8, cw, 28, { cls: 'l8-cell' }),
        text(mx + i * cw + cw / 2, my + 11, String(MSG[i]), { cls: 'k-num' }),
        text(mx + i * cw + cw / 2, my + 36, f, { cls: 'k-tick' }))));
    const sx = ph ? 16 : 232, sy = ph ? 168 : 44, sw = 16;
    const head = ph ? 10 : 12;
    const cells = [];
    let x = sx;
    for (let i = 0; i < head; i += 1) { cells.push([x, PSI[i], false]); x += sw; }
    const dots1 = x + 4; x += 32;
    const hotX = x; cells.push([x, PSI[HOT], true]); x += sw;
    const dots2 = x + 4; x += 32;
    cells.push([x, PSI[PSI.length - 1], false]); x += sw;
    const stripEnd = x;
    const strip = g({},
      rich(sx, sy - 12, ph ? [`${PSI.length} clause bits, (2n)`, { sup: '3' }] : [`ψ(1001): ${PSI.length} clause bits, (2n)`, { sup: '3' }, ' for n = 4'], 'k-tick', 'start'),
      cells.map(([cx, b, hot]) => g({}, rect(cx, sy, sw, 28, { cls: hot ? 'l8-cell-hot' : 'l8-cell' }), text(cx + sw / 2, sy + 19, String(b), { cls: hot ? 'k-num-accent' : 'k-num' }))),
      text(dots1 + 12, sy + 19, '…', { cls: 'k-num' }),
      text(dots2 + 12, sy + 19, '…', { cls: 'k-num' }),
      line(hotX + sw / 2, sy + 28, hotX + sw / 2, sy + 44, { cls: 'k-guide' }),
      text(hotX + sw / 2, sy + 60, 'L ∨ U ∨ ¬F: 0', { cls: 'k-num-accent', anchor: ph ? 'middle' : 'middle' }),
      text(ph ? sx : stripEnd, sy + 80, `${ONES} of ${PSI.length} bits are 1`, { anchor: ph ? 'start' : 'end', cls: 'k-label' }));
    const psiArrow = ph
      ? arrow(sl, [[160, my + 44], [160, sy - 30]])
      : arrow(sl, [[mx + 4 * cw + 8, my + 6], [sx - 12, my + 6]]);
    const psiLabel = ph ? rich(172, (my + 44 + sy - 30) / 2 + 4, ['ψ'], 'k-math', 'start')
      : rich((mx + 4 * cw + sx) / 2, my - 4, ['ψ'], 'k-math', 'middle');
    const oy = ph ? 288 : 172, ox = ph ? 16 : 24, ow = ph ? 288 : 552, oh = ph ? 216 : 152;
    const iy = oy + (ph ? 92 : 64), ix = ox + 16, iw = ph ? 256 : 336, ih = ph ? 108 : 72;
    const outer = g({},
      rect(ox, oy, ow, oh, { cls: 'l8-region', rx: 6 }),
      ph ? [text(ox + 16, oy + 24, 'conjunctions over the', { anchor: 'start', cls: 'k-name' }),
        text(ox + 16, oy + 44, 'clause features = 3-CNF', { anchor: 'start', cls: 'k-name' }),
        text(ox + 16, oy + 66, 'ERM: crossing out literals', { anchor: 'start', cls: 'k-label' })]
        : [text(ox + 16, oy + 26, 'conjunctions over the clause features = 3-CNF', { anchor: 'start', cls: 'k-name' }),
          text(ox + 16, oy + 46, 'ERM: crossing out literals', { anchor: 'start', cls: 'k-label' })]);
    const inner = g({},
      rect(ix, iy, iw, ih, { cls: 'l8-region-inner', rx: 6 }),
      rich(ix + 16, iy + 26, ['3-term DNF over {0,1}', { sup: 'n' }], 'k-name', 'start'),
      ph ? [text(ix + 16, iy + 48, 'proper learning: hard', { anchor: 'start', cls: 'k-label' }), text(ix + 16, iy + 66, 'unless RP = NP', { anchor: 'start', cls: 'k-label' })]
        : text(ix + 16, iy + 48, 'proper learning: hard unless RP = NP', { anchor: 'start', cls: 'k-label' }));
    return [psiArrow, msg, psiLabel, strip, outer, inner];
  };

  const trapdoor = L => {
    const ph = L.phone, sl = L.slug;
    const bw = ph ? 64 : 136, lx = ph ? 16 : 24, rx = ph ? 240 : 440, top = 40, bh = 136;
    const ys = [top + 32, top + 72, top + 112];
    const box = (x, name, val) => g({},
      rect(x, top, bw, bh, { cls: 'k-mask-box', rx: 6 }), rect(x, top, bw, bh, { cls: 'k-box', rx: 6 }),
      text(x + bw / 2, top + bh / 2 - 2, name, { cls: 'k-math' }),
      text(x + bw / 2, top + bh / 2 + 20, val, { cls: 'k-num' }));
    const a = lx + bw, b = rx, mid = (a + b) / 2;
    return [
      arrow(sl, [[a, ys[0]], [b - 2, ys[0]]]),
      arrow(sl, [[b, ys[1]], [a + 2, ys[1]]]),
      arrow(sl, [[b, ys[2]], [a + 2, ys[2]]], { cls: 'k-arrow l8-hard', tone: 'accent' }),
      plate(mid, ys[0] - 10, [ph ? 'one modular power' : 'easy: one modular power'], 'k-label'),
      plate(mid, ys[1] - 12, ph ? ['with s', { sub: 'n' }, ': one step'] : ['with the key s', { sub: 'n' }, ': one step'], 'k-label'),
      plate(mid, ys[2] + 22, ph ? ['no key: 2,025 steps'] : ['no key: search, 2,025 steps'], 'k-num-accent'),
      box(lx, 'x', '2024'),
      box(rx, 'f(x)', '1414'),
      ph ? [text(16, top + bh + 32, 'a real key has thousands of bits;', { anchor: 'start', cls: 'k-label' }),
        text(16, top + bh + 50, 'the search doubles with every bit', { anchor: 'start', cls: 'k-label' })]
        : text(lx, top + bh + 32, 'a real key has thousands of bits, and the search doubles with every bit', { anchor: 'start', cls: 'k-label' }),
    ];
  };

  const css = [
    '.k-fig .l8-sub { font-size: var(--text-fig); }',
    '.k-fig .l8-pass .k-mark-ok { stroke: var(--ink); }',
    '.k-fig .l8-junk { fill: var(--ink); }',
    '.k-fig .l8-keep { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l8-solid { fill: var(--ink); }',
    '.k-fig .l8-hollow { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l8-ring { fill: none; stroke: var(--accent); stroke-width: var(--line-mark); }',
    '.k-fig .l8-box { fill: none; stroke: var(--accent); stroke-width: var(--line-mark); }',
    '.k-fig .l8-other { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 6 4; }',
    '.k-fig .l8-week { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 2 4; stroke-linecap: round; }',
    '.k-fig .l8-bar { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l8-bar-over { fill: var(--accent-soft); stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l8-tile { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-hair); }',
    '.k-fig .l8-crossed { opacity: 0.6; }',
    '.k-fig .l8-tile-ok { fill: var(--ok-soft); stroke: var(--ok); stroke-width: var(--line-strong); }',
    '.k-fig .l8-gone { fill: none; stroke: var(--rule); stroke-width: var(--line-hair); stroke-dasharray: 3 3; }',
    '.k-fig .l8-cell { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l8-cell-hot { fill: var(--accent-soft); stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l8-region { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l8-region-inner { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l8-hard { stroke-dasharray: 3 4; stroke-width: var(--line-strong); }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 8 · the runtime of learning', css, body: (kk, L) => body(L),
  });

  return [
    fig('lazy', [356, 368], 'The lazy learner moves its work',
      'Two learners, each with a training bar and a prediction bar. The lazy learner trains by storing S, a tiny bar, and predicts by running ERM on S and then labelling x, a bar that runs far past the budget it claims for training: not allowed. An ordinary learner trains with a long search for h and predicts by applying h to x, a short bar inside its claimed budget: allowed.',
      'The lazy learner trains in no time and pays at every prediction. Whatever budget it claims for training, each prediction has to fit in it too, so the work cannot hide in the output.',
      lazy),
    fig('two-clocks', [352, 432], 'Same class, two prices',
      'For the classes with 2 to the n hypotheses, epsilon 0.05 and delta 0.01, on a log scale from n = 10 to 80: the examples needed grow from 231 to 370, 647 and 1,202, while the evaluations of exhaustive search grow from 2.4 times 10 to the 5 to 3.9 times 10 to the 8, 7.1 times 10 to the 14 and 1.5 times 10 to the 27, passing one week at a billion a second, about 6 times 10 to the 14, at n = 40.',
      'Same class, two prices. The examples the guarantee needs grow with n, about five times from n = 10 to 80; the evaluations of exhaustive search grow with 2ⁿ and pass a week of computing at n = 40.',
      twoClocks),
    fig('tight-box', [336, 600], 'The tightest box',
      'The eight examples in the unit square, capitals on x and links on y, junk filled and keep hollow. The junk capitals run from 0.35 to 0.75 and the junk links from 0.25 to 0.5, which gives the tightest box [0.35, 0.75] by [0.25, 0.5]. A larger rectangle with 0 mistakes, [0.2, 0.85] by [0.15, 0.65], contains the box, and the keep messages lie outside both.',
      'Each side of the tightest box comes from one junk message: the smallest and largest capitals, the smallest and largest links. Any rectangle with 0 mistakes holds every junk message, so it holds the box too.',
      tightBox, 4),
    fig('subset-box', [336, 568], 'A box pinned by four messages',
      'Nine training messages in the unit square, junk filled and keep hollow. A rectangle h holds six of them, the set T, four junk and two keep; the three outside are faded. The tightest box B of T lies inside h, and four messages of T, one per side, fix its sides.',
      'B labels every training message as h does, and is pinned by at most 2n of them, here 4.',
      subsetBox, 3),
    fig('elimination', [292, 392], 'Crossing out literals',
      'The eight literals F, not F, L, not L, U, not U, N, not N. The junk message 1100 crosses out not F, not L, U and N; 1110 crosses out not U; 1010 crosses out L. F and not N are left. The true risk after each step is 0.25, 0.1875, 0.125 and 0.',
      'Each junk message crosses out the literals it falsifies; keep messages change nothing. After 1100, 1110 and 1010 only F and ¬N are left, and the true risk falls from 0.25 to 0.',
      elimination, 3),
    fig('nested', [340, 520], 'New features for old',
      'The message 1001 over the features F, L, U, N becomes, through psi, 512 clause bits, (2n) cubed for n = 4, 448 of them 1; the bit for the clause L or U or not F is 0. Below, the class of 3-term DNF formulas over n bits, where proper learning is hard unless RP = NP, sits inside the class of conjunctions over the clause features, the 3-CNF formulas, whose ERM is crossing out literals.',
      'ψ rewrites a message as one bit per clause. Every 3-term DNF becomes a conjunction over those bits, so crossing out literals can learn it there.',
      nested),
    fig('trapdoor', [216, 248], 'A door with a key',
      'The toy function sends x = 2024 to f(x) = 1414 with one modular power. Going back takes one step with the key s sub n, and 2,025 steps of search without it.',
      'A trapdoor function is easy forward, and backward only with the key. Without it the toy function needs a search of 2,025 steps; a real key has thousands of bits.',
      trapdoor),
  ];
};
