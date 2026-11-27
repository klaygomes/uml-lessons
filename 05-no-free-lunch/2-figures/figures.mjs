export default k => {
  const { g, line, path, rect, circle, text, arrow, box, step, check, cross, plot, axes, range } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${parts.map(p => (typeof p === 'string' ? esc(p)
      : p.sub ? `<tspan class="l5-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
        : `<tspan class="l5-sub" baseline-shift="super">${esc(p.sup)}</tspan>`)).join('')}</text>`;
  const D = '\u{1D49F}', H = 'ℋ';

  const pairing = L => {
    const ph = L.phone;
    const G = ph ? { cw: 26, ch: 30, px: 35, py: 39, xs: [16, 172], y0: 64 } : { cw: 48, ch: 36, px: 58, py: 46, xs: [36, 342], y0: 64 };
    const gw = 4 * G.px - (G.px - G.cw), gh = 2 * G.py - (G.py - G.ch);
    const SEEN = ['000', '011', '101'];
    const cellAt = (x0, r, c) => [x0 + c * G.px, G.y0 + r * G.py];
    const grid = twin => {
      const x0 = G.xs[twin ? 1 : 0];
      return range(0, 1).map(r => range(0, 3).map(c => {
        const msg = `${r}${c >> 1}${c & 1}`;
        const junk = r === 1 && !(twin && msg === '110');
        const [x, y] = cellAt(x0, r, c);
        return g({}, rect(x, y, G.cw, G.ch, { cls: junk ? 'l5-junk' : 'l5-keep' }),
          text(x + G.cw / 2, y + G.ch / 2 + 4, msg, { cls: junk ? 'l5-on-junk' : 'k-num' }));
      }));
    };
    const seen = twin => SEEN.map(msg => {
      const [x, y] = cellAt(G.xs[twin ? 1 : 0], Number(msg[0]), parseInt(msg.slice(1), 2));
      return rect(x - 3.5, y - 3.5, G.cw + 7, G.ch + 7, { cls: 'l5-seen' });
    });
    const differ = twin => {
      const [x, y] = cellAt(G.xs[twin ? 1 : 0], 1, 2);
      return rect(x - 2, y - 2, G.cw + 4, G.ch + 4, { cls: 'l5-differ' });
    };
    const mid = G.xs.map(x => x + gw / 2);
    const B = ph ? { x: 96, y: 168, w: 128, h: 56 } : { x: 208, y: 184, w: 184, h: 56 };
    const by = B.y + B.h / 2, top = G.y0 + gh + 8;
    const vy = ph ? 256 : 276;
    const sw = (x, y, cls) => rect(x, y - 11, 20, 14, { cls });
    const legendRows = ph
      ? [[16, 316, 'l5-junk', 'junk'], [16, 340, 'l5-keep', 'keep'], [16, 364, 'l5-seen', 'in the training sequence'], [16, 388, 'l5-differ', 'the only cell where they differ']]
      : [[40, 336, 'l5-junk', 'junk'], [130, 336, 'l5-keep', 'keep'], [220, 336, 'l5-seen', 'in the training sequence'], [40, 362, 'l5-differ', 'the only cell where the twins differ']];
    return [
      rich(mid[0], 44, ['target f'], 'k-name', 'middle'),
      rich(mid[1], 44, ['its twin f′'], 'k-name', 'middle'),
      grid(false), grid(true), differ(false), differ(true),
      step(1, 'the training messages 000, 011 and 101 are outlined in both grids, with the same labels', g({ anim: { k: 'in', d: 0.3, len: 0.8 } }, seen(false), seen(true))),
      step(2, 'both twins hand the learner the same examples, so it returns the same hypothesis h, which says keep at 110',
        g({ anim: { k: 'in', d: 1.4, len: 0.8 } },
          arrow(L.slug, [[mid[0], top], [mid[0], by], [B.x - 2, by]]),
          arrow(L.slug, [[mid[1], top], [mid[1], by], [B.x + B.w + 2, by]])),
        box(B.x, B.y, B.w, B.h, { name: 'same examples', sub: 'h(110) = keep', anim: { k: 'in', d: 1.4, len: 0.8 } })),
      step(3, 'target f says junk at 110, so h is wrong there; the twin says keep, so h is right there',
        g({ anim: { k: 'in', d: 2.6, len: 0.8 } },
          cross(G.xs[0] + 8, vy),
          text(G.xs[0] + 22, vy + 4, 'f(110) = junk', { anchor: 'start', cls: 'k-num' }),
          text(G.xs[0] + 22, vy + 22, ph ? 'h is wrong' : 'h says keep: wrong', { anchor: 'start', cls: 'k-num-accent' })),
        g({ anim: { k: 'in', d: 3.2, len: 0.8 } },
          check(G.xs[1] + 8, vy, { cls: 'k-check l5-plain' }),
          text(G.xs[1] + 22, vy + 4, 'f′(110) = keep', { anchor: 'start', cls: 'k-num' }),
          text(G.xs[1] + 22, vy + 22, ph ? 'h is right' : 'h says keep: right', { anchor: 'start', cls: 'k-num' }))),
      legendRows.map(([x, y, cls, label]) => g({}, sw(x, y, cls), text(x + 30, y, label, { anchor: 'start', cls: 'k-label' }))),
    ];
  };

  const SEQ = range(0, 15).map(j => [j >> 2, j & 3]);
  const TARGETS = range(0, 15).map(t => [(t >> 3) & 1, (t >> 2) & 1, (t >> 1) & 1, t & 1]);
  const cellRisk = (t, j) => [0, 1, 2, 3].filter(c => !SEQ[j].includes(c) && TARGETS[t][c]).length;
  const rowAvg = TARGETS.map((_, t) => range(0, 15).reduce((s, j) => s + cellRisk(t, j), 0) / 64);
  const colAvg = SEQ.map((_, j) => range(0, 15).reduce((s, t) => s + cellRisk(t, j), 0) / 64);
  const grand = rowAvg.reduce((a, b) => a + b, 0) / 16;
  const worst = rowAvg.indexOf(Math.max(...rowAvg));

  const averaging = L => {
    const ph = L.phone;
    const A = ph
      ? { x0: 44, y0: 80, p: 11, c: 10, rx: 228, rs: 140, rh: 7, by: 264, bs: 160, bw: 8, lab: 38 }
      : { x0: 112, y0: 72, p: 16, c: 15, rx: 384, rs: 200, rh: 10, by: 336, bs: 200, bw: 12, lab: 104 };
    const side = 16 * A.p;
    const cells = TARGETS.map((_, t) => SEQ.map((_, j) => rect(A.x0 + j * A.p, A.y0 + t * A.p, A.c, A.c, { cls: `l5-r${cellRisk(t, j)}` })));
    const rowBars = rowAvg.map((v, t) => (v > 0 ? rect(A.rx, A.y0 + t * A.p + (A.p - A.rh) / 2, v * A.rs, A.rh, { cls: t === worst ? 'k-bar-accent' : 'k-bar-soft' }) : ''));
    const colBars = colAvg.map((v, j) => rect(A.x0 + j * A.p + (A.p - A.bw) / 2 - 0.5, A.by, A.bw, v * A.bs, { cls: 'k-bar-soft' }));
    const quarter = A.by + 0.25 * A.bs;
    const wy = A.y0 + worst * A.p;
    const heads = ph
      ? [text(16, 40, 'rows: the 16 targets', { anchor: 'start', cls: 'k-label' }),
        text(16, 58, 'columns: the 16 training sequences', { anchor: 'start', cls: 'k-label' })]
      : [text(A.x0, 40, 'columns: the 16 training sequences', { anchor: 'start', cls: 'k-label' }),
        text(A.lab, 64, 'targets', { anchor: 'end', cls: 'k-label' }),
        text(A.rx, 64, 'average over sequences', { anchor: 'start', cls: 'k-tick' }),
        text(A.lab, A.by + 14, 'average over', { anchor: 'end', cls: 'k-tick' }),
        text(A.lab, A.by + 30, 'targets', { anchor: 'end', cls: 'k-tick' })];
    const notes = ph ? [
      text(16, 356, 'right bars: average over sequences', { anchor: 'start', cls: 'k-label' }),
      text(16, 374, 'bottom bars: average over targets', { anchor: 'start', cls: 'k-label' })] : [];
    const kinds = ph ? [[16, 392], [16, 410]] : [[A.x0, 434], [A.x0, 452]];
    const chain = ph
      ? [text(16, 440, 'max over targets 0.5625', { anchor: 'start', cls: 'k-num' }),
        text(16, 458, '≥ average 0.28125', { anchor: 'start', cls: 'k-num' }),
        text(16, 476, '≥ min over sequences 0.25', { anchor: 'start', cls: 'k-num' })]
      : [text(300, 488, 'max over targets 0.5625 ≥ average 0.28125 ≥ min over sequences 0.25', { cls: 'k-num' })];
    const ky = ph ? 504 : 522, kx = ph ? [16, 172] : [A.x0, 292];
    const key = [text(kx[0], ky, ph ? 'true risk on one pair:' : 'memorizer’s true risk on one pair:', { anchor: 'start', cls: 'k-tick' }),
      ['0', '1/4', '2/4', '3/4'].map((s, v) => {
        const x = ph ? 16 + v * 60 : 388 + v * 52, y = ph ? ky + 24 : ky;
        return g({}, rect(x, y - 11, 14, 14, { cls: `l5-r${v} l5-swatch` }), text(x + 20, y, s, { anchor: 'start', cls: 'k-label' }));
      })];
    return [
      heads, notes,
      text(A.lab, A.y0 + A.c - 3, '0000', { anchor: 'end', cls: 'k-num' }),
      text(A.lab, wy + A.c - 3, '1111', { anchor: 'end', cls: 'k-num' }),
      cells,
      step(1, 'each training sequence, averaged over the 16 targets: 3/8 when one message is drawn twice, 1/4 when two different messages are drawn; never below 1/4',
        g({ anim: { k: 'in', d: 0.3, len: 0.8 } }, colBars,
          line(A.x0 - 4, quarter, A.x0 + side + 4, quarter, { cls: 'k-guide' }),
          text(A.lab, quarter + 4, '1/4', { anchor: 'end', cls: 'k-tick' })),
        g({ anim: { k: 'in', d: 0.7, len: 0.8 } },
          text(kinds[0][0], kinds[0][1], '3/8: one message drawn twice', { anchor: 'start', cls: 'k-label' }),
          text(kinds[1][0], kinds[1][1], '1/4: two different messages', { anchor: 'start', cls: 'k-label' }))),
      step(2, 'the average over all 256 pairs is 0.28125',
        g({ anim: { k: 'in', d: 1.6, len: 0.8 } },
          text(A.rx, ph ? 316 : A.by + 24, ph ? 'average' : 'all 256 pairs', { anchor: 'start', cls: 'k-tick' }),
          text(A.rx, ph ? 334 : A.by + 44, ph ? '0.28125' : 'average 0.28125', { anchor: 'start', cls: 'k-num' }))),
      step(3, 'each target, averaged over the 16 training sequences: its expected true risk',
        g({ anim: { k: 'in', d: 2.6, len: 0.8 } }, rowBars)),
      step(4, 'the worst target, everything junk, 1111, has expected true risk 0.5625',
        g({ anim: { k: 'in', d: 3.6, len: 0.8 } },
          rect(A.x0 - 2, wy - 2, side + 2, A.p + 2, { cls: 'l5-max' }),
          ph ? [text(A.rx, 274, 'max', { anchor: 'start', cls: 'k-num-accent' }), text(A.rx, 290, '0.5625', { anchor: 'start', cls: 'k-num-accent' })]
            : text(A.rx + rowAvg[worst] * A.rs + 8, wy + A.c - 3, '0.5625', { anchor: 'start', cls: 'k-num-accent' }))),
      step(5, 'the chain: max over targets 0.5625, at least the average 0.28125, at least the min over sequences 0.25',
        g({ anim: { k: 'in', d: 4.6, len: 0.8 } }, chain)),
      key,
    ];
  };

  const decomposition = L => {
    const ph = L.phone;
    const Z = ph ? { ax: 44, bx: 52, bw: 40, y0: 420, s: 640, br: 104, tx: 116 } : { ax: 96, bx: 112, bw: 72, y0: 300, s: 400, br: 196, tx: 212 };
    const Y = v => Z.y0 - v * Z.s;
    const lines = (y0, rows) => rows.map(([s, cls], i) => text(Z.tx, y0 + i * 18, s, { anchor: 'start', cls }));
    const bracket = (lo, hi) => path(`M${Z.br - 6} ${Y(hi) + 2}L${Z.br} ${Y(hi) + 2}L${Z.br} ${Y(lo) - 2}L${Z.br - 6} ${Y(lo) - 2}`, { cls: 'l5-br' });
    const est = ph ? [['estimation error 0.25', 'k-name'], ['ERM trusted two examples', 'k-label'], ['and picked “junk exactly', 'k-label'], ['when a link without FREE”,', 'k-label'], ['wrong on 10 and 11', 'k-label'], ['the pigeon’s failure', 'k-note']]
      : [['estimation error 0.25', 'k-name'], ['ERM trusted two examples and picked', 'k-label'], ['“junk exactly when a link without FREE”,', 'k-label'], ['wrong on 10 and 11: half the mail', 'k-label'], ['the pigeon’s failure', 'k-note']];
    const app = ph ? [['approximation', 'k-name'], ['error 0.25', 'k-name'], ['the best in the class,', 'k-label'], ['“junk exactly when FREE”,', 'k-label'], ['is still wrong on 01', 'k-label'], ['the rat’s failure', 'k-note']]
      : [['approximation error 0.25', 'k-name'], ['the best in the class, “junk exactly', 'k-label'], ['when FREE”, is still wrong on 01', 'k-label'], ['the rat’s failure', 'k-note']];
    const estTop = (Y(0.5) + Y(0.25)) / 2 - (est.length - 1) * 9 + 4;
    const appTop = (Y(0.25) + Y(0)) / 2 - (app.length - 1) * 9 + 4;
    return [
      rich(ph ? 16 : Z.ax, ph ? 44 : 52, ['L', { sub: D }, '(h', { sub: 'S' }, ') = 0.5'], 'k-math'),
      text(ph ? 16 : Z.ax + 130, ph ? 66 : 52, 'the true risk of ERM’s pick', { anchor: 'start', cls: 'k-label' }),
      line(Z.ax, Y(0.5) - 8, Z.ax, Y(0), { cls: 'k-axis' }),
      [[0, '0'], [0.25, '0.25'], [0.5, '0.5']].map(([v, s]) => g({}, line(Z.ax - 4, Y(v), Z.ax, Y(v), { cls: 'k-axis' }), text(Z.ax - 8, Y(v) + 4, s, { anchor: 'end', cls: 'k-tick' }))),
      rect(Z.bx, Y(0.25), Z.bw, Y(0) - Y(0.25), { cls: 'l5-app' }),
      rect(Z.bx, Y(0.5), Z.bw, Y(0.25) - Y(0.5), { cls: 'l5-est' }),
      line(Z.ax, Y(0), ph ? 304 : 560, Y(0), { cls: 'l5-floor' }),
      bracket(0.25, 0.5), bracket(0, 0.25),
      lines(estTop, est), lines(appTop, app),
      ph ? [text(16, Y(0) + 26, 'dashed: the Bayes risk,', { anchor: 'start', cls: 'k-tick' }), text(16, Y(0) + 44, '0 here: the truth is a fixed rule', { anchor: 'start', cls: 'k-tick' })]
        : text(Z.ax, Y(0) + 26, 'dashed: the Bayes risk, 0 here because the truth is a fixed rule', { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const APP = [124, 48, 48, 26, 18, 12, 8, 4, 0].map(v => v / 256);
  const TOT = [0.49899, 0.18770, 0.21005, 0.11962, 0.10539, 0.15578, 0.25578, 0.35342, 0.42398];
  const EST = TOT.map((t, i) => t - APP[i]);
  const EXP = ['1', '2', '4', '8', '16', '32', '64', '128', '256'];

  const tradeoff = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 48, y: 48, w: 256, h: 220, xs: [-0.4, 8.4], ys: [0, 0.5] })
      : plot({ x: 72, y: 48, w: 440, h: 240, xs: [-0.3, 8.3], ys: [0, 0.5] });
    const poly = vals => vals.map((v, i) => `${i ? 'L' : 'M'}${Math.round(P.X(i) * 100) / 100} ${Math.round(P.Y(v) * 100) / 100}`).join('');
    const ks = range(0, 8);
    const sizeRow = ks.map(i => rich(P.X(i), P.y1 + (ph ? (i % 2 ? 58 : 40) : 40), i ? ['2', { sup: EXP[i] }] : ['2'], 'k-tick', 'middle'));
    const best = TOT.indexOf(Math.min(...TOT));
    const bx = P.X(best), byy = P.Y(TOT[best]);
    const ly = P.y1 + (ph ? 104 : 88);
    const leg = (y, cls, parts) => g({}, line(P.x0, y - 4, P.x0 + 28, y - 4, { cls: `${cls} k-legend-line` }), rich(P.x0 + 38, y, parts, 'k-label'));
    return [
      axes(P, {
        xTicks: ks.map(i => [i, String(i)]),
        yTicks: [0, 0.1, 0.2, 0.3, 0.4, 0.5].map(v => [v, v === 0 ? '0' : v.toFixed(1)]),
        yTitle: 'risk with m = 50 labels',
      }),
      rich(P.x0 - 8, P.y1 + 40, ['|', H, { sub: 'k' }, '|'], 'k-tick', 'end'),
      text(P.x1, P.y1 + (ph ? 80 : 62), 'k: features the table looks at', { anchor: 'end', cls: 'k-tick' }),
      sizeRow,
      step(1, 'the approximation error falls on every rung, from 0.484 to 0',
        path(poly(APP), { cls: 'k-curve-soft', anim: { k: 'in', d: 0.2, len: 0.9 } })),
      step(2, 'the expected estimation error rises, slowly and then fast, to 0.424',
        path(poly(EST), { cls: 'l5-dotted', anim: { k: 'in', d: 1.3, len: 0.9 } })),
      step(3, 'their sum, the expected true risk of the table learner',
        path(poly(TOT), { cls: 'k-curve', pathLength: 1, anim: { k: 'draw', d: 2.4, len: 1.2 } }),
        g({ anim: { k: 'in', d: 3.4, len: 0.5 } }, TOT.map((v, i) => circle(P.X(i), P.Y(v), 3, { cls: 'k-stem-dot' })))),
      step(4, 'the lowest total is at k = 4, 0.105; at k = 8 Theo’s universal filter scores 0.424',
        g({ anim: { k: 'in', d: 4.1, len: 0.8 } },
          circle(bx, byy, 8, { cls: 'l5-ring' }),
          line(bx, byy - 10, bx, P.Y(0.2) + 6, { cls: 'k-guide' }),
          text(bx, P.Y(0.2) - 14, 'lowest total', { cls: 'k-num-accent' }),
          text(bx, P.Y(0.2) + 2, 'k = 4: 0.105', { cls: 'k-num-accent' })),
        g({ anim: { k: 'in', d: 4.6, len: 0.8 } },
          text(P.X(8) - 8, P.Y(0.424) - 14, ph ? 'Theo’s filter, 0.424' : 'Theo’s universal filter, 0.424', { anchor: 'end', cls: 'k-num' }))),
      leg(ly, 'k-curve', ['expected true risk of ERM’s pick']),
      leg(ly + 22, 'k-curve-soft', ['approximation error, ε', { sub: 'app' }]),
      leg(ly + 44, 'l5-dotted', ['expected estimation error, ε', { sub: 'est' }]),
    ];
  };

  const css = [
    '.k-fig .l5-sub { font-size: var(--text-fig); }',
    '.k-fig .l5-junk { fill: var(--ink); }',
    '.k-fig .l5-keep { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-hair); }',
    '.k-fig .l5-on-junk { font-family: var(--font-mono); font-size: var(--text-fig); fill: var(--paper); }',
    '.k-fig .l5-seen { fill: none; stroke: var(--ink); stroke-width: var(--line-mark); }',
    '.k-fig .l5-differ { fill: none; stroke: var(--accent); stroke-width: var(--line-strong); stroke-dasharray: 4 3; }',
    '.k-fig .l5-plain .k-mark-ok { stroke: var(--ink); }',
    '.k-fig .l5-r0 { fill: var(--ink); fill-opacity: 0.06; }',
    '.k-fig .l5-r1 { fill: var(--ink); fill-opacity: 0.28; }',
    '.k-fig .l5-r2 { fill: var(--ink); fill-opacity: 0.5; }',
    '.k-fig .l5-r3 { fill: var(--ink); fill-opacity: 0.75; }',
    '.k-fig .l5-swatch { stroke: var(--ink-soft); stroke-width: var(--line-hair); stroke-opacity: 1; }',
    '.k-fig .l5-max { fill: none; stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l5-app { fill: var(--ink-soft); }',
    '.k-fig .l5-est { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-strong); stroke-dasharray: 5 4; }',
    '.k-fig .l5-floor { stroke: var(--ink); stroke-width: var(--line-strong); stroke-dasharray: 6 4; }',
    '.k-fig .l5-br { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l5-dotted { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-mark); stroke-dasharray: 0.5 6; stroke-linecap: round; }',
    '.k-fig .l5-ring { fill: none; stroke: var(--accent); stroke-width: var(--line-mark); }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 5 · no free lunch', css, body: (kk, L) => body(L),
  });

  return [
    fig('pairing', [380, 404], 'Twins at one unseen message',
      'Two grids of the eight three-bit messages, one for a target f that says junk exactly when FREE is on, one for its twin, which differs only at 110; the training messages 000, 011 and 101 carry the same labels in both, so the learner returns the same hypothesis h, which says keep at 110: wrong for f, right for the twin.',
      'Two targets that differ only at 110, which the training sequence never shows. The outlined messages carry the same labels in both grids, so the learner gets the same examples and returns the same h. Whatever h says at 110, exactly one of the twins catches it.',
      pairing, 3),
    fig('averaging', [544, 548], 'Max, average, min in the four-message duel',
      'A 16 by 16 grid for the four-message duel with the memorizer: rows are the 16 targets, columns the 16 training sequences, each cell shaded by the true risk 0, 1/4, 2/4 or 3/4; every column averages 3/8 or 1/4 over the targets, the whole grid averages 0.28125, and the worst row, target 1111, averages 0.5625.',
      'The memorizer in the four-message duel, every target against every training sequence. Averaged over the targets, no training sequence does better than 1/4, so the average of the whole grid is at least 1/4, and the worst target sits above the average: 0.5625 ≥ 0.28125 ≥ 0.25.',
      averaging, 5),
    fig('decomposition', [340, 484], 'Two ways to be wrong',
      'One bar of height 0.5, the true risk of ERM’s pick in the small four-message case, split into an approximation error of 0.25, what the best hypothesis in the class already gets wrong, and an estimation error of 0.25, what ERM lost by trusting two examples; the Bayes risk floor is 0.',
      'ERM’s true risk in the small case, 0.5, split in two. The lower part, 0.25, is what the best member of the class gets wrong anyway. The upper part, 0.25, is how far ERM’s pick falls short of that best member.',
      decomposition),
    fig('tradeoff', [450, 470], 'Fifty labels pick a rung',
      'For the table learner with 50 labels in the eight-feature world, plotted against the number of features k from 0 to 8: the approximation error falls from 0.484 to 0, the expected estimation error rises from about 0 to 0.424, and their sum is lowest at k = 4, 0.105; at k = 8, Theo’s universal filter, it is 0.424.',
      'With 50 labels, each extra feature lowers the approximation error and raises the expected estimation error. Their sum is lowest at k = 4, a 16-cell table, at 0.105; Theo’s universal filter, k = 8, is at 0.424.',
      tradeoff, 4),
  ];
};
