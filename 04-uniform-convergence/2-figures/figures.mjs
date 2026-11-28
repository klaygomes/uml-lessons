export default k => {
  const { g, line, path, rect, circle, text, step, plot, axes, curve, range } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const rich = (x, y, parts, o = {}) => {
    const { anchor = 'start', cls = 'k-label' } = o;
    const inner = parts.map(p => (typeof p === 'string' ? esc(p)
      : p.sub ? `<tspan class="l4-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
        : `<tspan class="l4-sub" baseline-shift="super">${esc(p.sup)}</tspan>`)).join('');
    return `<text x="${Math.round(x * 100) / 100}" y="${Math.round(y * 100) / 100}" text-anchor="${anchor}" class="${cls}">${inner}</text>`;
  };
  const lines = (x, y, rows, o = {}) => rows.map((r, i) => (typeof r === 'string'
    ? text(x, y + i * (o.dy || 17), r, { anchor: o.anchor || 'start', cls: o.cls || 'k-label' })
    : rich(x, y + i * (o.dy || 17), r, { anchor: o.anchor || 'start', cls: o.cls || 'k-label' })));
  const diamond = (x, y, s, cls) => path(`M${x} ${y - s}L${x + s} ${y}L${x} ${y + s}L${x - s} ${y}Z`, { cls, fill: undefined });
  const square = (x, y, s, cls) => rect(x - s, y - s, 2 * s, 2 * s, { cls });

  const R = range(0, 29).map(j => 0.25 + 0.005 * j);
  const WEEK60 = [19, 14, 17, 19, 16, 14, 11, 21, 17, 20, 17, 20, 18, 14, 16, 25, 15, 28, 20, 22, 21, 23, 23, 23, 23, 17, 25, 26, 28, 18];
  const WEEK200 = [57, 50, 52, 59, 54, 65, 52, 59, 54, 69, 59, 60, 62, 58, 65, 69, 73, 67, 63, 78, 71, 70, 68, 86, 75, 76, 78, 76, 76, 75];
  const GRID = ['000000000000000000000100000000', '000000000000001010000100100000', '000100000000001000000000000000', '000000000000100001000010100000',
    '000000000000000011000000000000', '000010000100000000000001100000', '000110000000010000010000100000', '000100000000000000000100000000',
    '000000100000000000000000110000', '010010000001000001000000100000', '000000000000000000000000010001', '000000010000000000000001000010',
    '000000000001000001000110000000', '010010010000010000000000001000', '100010000000000000000000000001', '000000000000000101000001000001',
    '000000000100001000000000000000', '000010001000000000000001000000', '010000000000100000000000000000', '000000000010100000000000000000',
    '000000000000010000000000000001', '000000000000000000000000000000', '000000100100000000000001000000', '000000100000010000000100000001',
    '000010000000000000000000010000', '000000000000000000000000100000', '000000000100000000000000000000', '000000100000000000100000000000',
    '000000000000000100000000000100', '000010000000000000000000000100', '000000000000000000000100000110', '000000000010000000010000000000',
    '000000000001000000000100100000', '000000000000000000000000001001', '001000010000000000001000110000', '000000101001000000000000000000',
    '000000000010100000000000000000', '000000000000000000100010000010', '000000010000000000000010000000', '000000000010000000000000000011'];

  const winnersCurse = L => {
    const ph = L.phone, s = L.slug;
    const P = ph ? plot({ x: 52, y: 44, w: 252, h: 252, xs: [0.24, 0.41], ys: [0.1, 0.5] })
      : plot({ x: 70, y: 44, w: 300, h: 280, xs: [0.24, 0.41], ys: [0.1, 0.5] });
    const win = [P.X(R[6]), P.Y(WEEK60[6] / 60)], best = [P.X(R[0]), P.Y(WEEK60[0] / 60)];
    const nx = ph ? 16 : 400, ny = ph ? 368 : 60;
    const key = [
      [circle(nx + 8, ny - 4, 3.5, { cls: 'l4-dot' }), text(nx + 24, ny, 'one row of the dashboard', { anchor: 'start', cls: 'k-label' })],
      [line(nx, ny + 18, nx + 18, ny + 18, { cls: 'k-curve-soft k-legend-line' }), text(nx + 24, ny + 22, 'no luck: shown = true', { anchor: 'start', cls: 'k-label' })],
    ];
    return [
      axes(P, {
        xTicks: [0.25, 0.3, 0.35, 0.4].map(v => [v, v.toFixed(2)]),
        yTicks: [0.1, 0.2, 0.3, 0.4, 0.5].map(v => [v, v.toFixed(1)]),
        xTitle: 'true risk', yTitle: ph ? 'empirical risk (shown)' : 'empirical risk, shown on the dashboard', zero: false,
      }),
      step(1, 'the diagonal where the dashboard shows exactly the true risk', g({ anim: { k: 'in', d: 0.2, len: 0.6 } },
        line(P.X(0.24), P.Y(0.24), P.X(0.41), P.Y(0.41), { cls: 'k-curve-soft' }))),
      step(2, 'the thirty rows of one typical week, true risk against empirical risk', g({ anim: { k: 'in', d: 0.9, len: 0.6 } },
        R.map((r, j) => circle(P.X(r), P.Y(WEEK60[j] / 60), 3.5, { cls: j === 6 ? 'l4-win' : j === 0 ? 'l4-hide' : 'l4-dot' })))),
      step(3, 'ERM sweeps up from the bottom and stops at the lowest dot, h 7', g({ anim: { k: 'move', dy: P.Y(0.1) - win[1], d: 1.6, len: 1.2 } },
        line(P.x0, win[1], P.x1, win[1], { cls: 'l4-sweep' }),
        text(P.x1 - 4, win[1] + 18, ph ? 'ERM: lowest dot' : 'ERM ships the lowest dot', { anchor: 'end', cls: 'k-label' }))),
      step(4, 'the winner h 7 shows 0.183 but its true risk is 0.280: luck minus 0.097', g({ anim: { k: 'in', d: 3, len: 0.6 } },
        line(win[0], win[1] - 9, win[0], P.Y(R[6]), { cls: 'l4-luck' }),
        circle(win[0], win[1], 9, { cls: 'l4-ring' }),
        rich(win[0] - 14, win[1] + 4, ['h', { sub: '7' }], { anchor: 'end', cls: 'k-num-accent' }))),
      step(5, 'the best row h 1 shows 0.317, rank 14', g({ anim: { k: 'in', d: 3.8, len: 0.6 } },
        square(best[0], best[1], 4, 'l4-best'),
        rich(best[0], best[1] - 16, ['h', { sub: '1' }], { anchor: 'middle', cls: 'k-num' }))),
      key,
      g({}, [
        rich(nx, ny + 58, ['h', { sub: '7' }, ', the winner:'], { cls: 'k-num-accent' }),
        text(nx, ny + 76, 'shown 0.183, true 0.280', { anchor: 'start', cls: 'k-label' }),
        text(nx, ny + 93, 'luck −0.097', { anchor: 'start', cls: 'k-label' }),
        rich(nx, ny + 124, ['h', { sub: '1' }, ', the best:'], { cls: 'k-num' }),
        text(nx, ny + 142, 'shown 0.317', { anchor: 'start', cls: 'k-label' }),
        text(nx, ny + 159, 'rank 14', { anchor: 'start', cls: 'k-label' }),
      ]),
      lines(nx, ph ? ny + 196 : ny + 204, ph ? ['the lowest dots sit below the line'] : ['the lowest dots', 'sit below the line'], { cls: 'k-note', dy: 22 }),
    ];
  };

  const representative = L => {
    const ph = L.phone;
    const panels = ph ? [[52, 70], [52, 380]] : [[64, 70], [354, 70]];
    const pw = ph ? 252 : 220, phh = 200;
    const panel = ([x, y], counts, m, ok) => {
      const P = plot({ x, y, w: pw, h: phh, xs: [0.5, 30.5], ys: [0.1, 0.6] });
      const bw = pw / 30;
      const out = [
        axes(P, { xTicks: [1, 10, 20, 30].map(v => [v, String(v)]), yTicks: [0.1, 0.2, 0.3, 0.4, 0.5].map(v => [v, v.toFixed(1)]), zero: false }),
        text(x, y - 38, `${m} examples a week`, { anchor: 'start', cls: 'k-name' }),
        text(x, y - 18, ok ? '0.1-representative' : 'not 0.1-representative', { anchor: 'start', cls: ok ? 'k-label' : 'k-num-accent' }),
      ];
      R.forEach((r, j) => {
        const cx = P.X(j + 1), v = counts[j] / m, off = Math.abs(v - r) > 0.1;
        out.push(rect(cx - bw * 0.35, P.Y(r + 0.1), bw * 0.7, P.Y(r - 0.1) - P.Y(r + 0.1), { cls: 'l4-tol' }));
        out.push(line(cx - bw * 0.45, P.Y(r), cx + bw * 0.45, P.Y(r), { cls: 'l4-true' }));
        out.push(off ? diamond(cx, P.Y(v), 5, 'l4-out') : circle(cx, P.Y(v), 2.5, { cls: 'l4-dot' }));
        if (off) out.push(line(cx, P.Y(v) - 8, cx, P.Y(0.56) + 6, { cls: 'k-guide' }), rich(Math.min(cx, x + pw - 64), P.Y(0.56), ['h', { sub: String(j + 1) }, ': luck +0.132'], { anchor: 'middle', cls: 'k-num-accent' }));
      });
      out.push(text(P.x1, P.y1 + 34, 'rows by true risk', { anchor: 'end', cls: 'k-tick' }));
      return g({}, out);
    };
    const ly = ph ? 660 : 342, lx = ph ? 16 : 64;
    const item = (dx, dy, mark, label) => g({}, mark(lx + dx, ly + dy), text(lx + dx + 22, ly + dy + 4, label, { anchor: 'start', cls: 'k-label' }));
    const items = [
      [(x, y) => rect(x + 4, y - 9, 6, 18, { cls: 'l4-tol' }), 'true risk ± 0.1'],
      [(x, y) => line(x + 1, y, x + 13, y, { cls: 'l4-true' }), 'true risk'],
      [(x, y) => circle(x + 7, y, 2.5, { cls: 'l4-dot' }), 'empirical risk'],
      [(x, y) => diamond(x + 7, y, 5, 'l4-out'), 'outside its band'],
    ];
    const pos = ph ? [[0, 0], [150, 0], [0, 26], [150, 26]] : [[0, 0], [150, 0], [270, 0], [410, 0]];
    return [
      panel(panels[0], WEEK60, 60, false),
      panel(panels[1], WEEK200, 200, true),
      items.map(([mk, lab], i) => item(pos[i][0], pos[i][1], mk, lab)),
    ];
  };

  const logBinomTail = m => {
    const lf = [0];
    for (let i = 1; i <= m; i++) lf.push(lf[i - 1] + Math.log(i));
    let s = 0;
    for (let j = 0; j <= m; j++) if (Math.abs(10 * j - 3 * m) > m) s += Math.exp(lf[m] - lf[j] - lf[m - j] + j * Math.log(0.3) + (m - j) * Math.log(0.7));
    return s;
  };
  const EXACT = range(20, 500, 10).map(m => [m, logBinomTail(m)]);
  const concentration = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 52, y: 44, w: 252, h: 260, xs: [20, 500], ys: [-7, 0] })
      : plot({ x: 70, y: 44, w: 330, h: 270, xs: [20, 500], ys: [-7, 0] });
    const lg = Math.log10;
    const exactD = EXACT.map(([m, v], i) => `${i ? 'L' : 'M'}${P.X(m).toFixed(2)} ${P.Y(lg(v)).toFixed(2)}`).join('');
    const cross = [P.X(124), P.Y(lg(21 / 124))];
    const ends = [
      ['k-curve-soft', 'Chebyshev', '4.2e-02', lg(21 / 500)],
      ['k-curve-accent', 'Hoeffding', '9.1e-05', lg(2 * Math.exp(-10))],
      ['k-curve', 'exact', '9.3e-07', lg(EXACT[EXACT.length - 1][1])],
    ];
    const tail = ph
      ? ends.map(([c, n, v], i) => g({}, line(16, 376 + i * 22, 40, 376 + i * 22, { cls: `${c} k-legend-line` }),
        text(48, 380 + i * 22, `${n}: ${v} at m = 500`, { anchor: 'start', cls: 'k-label' })))
      : ends.map(([c, n, v, y]) => g({}, line(P.x1 + 8, P.Y(y), P.x1 + 28, P.Y(y), { cls: `${c} k-legend-line` }),
        text(P.x1 + 34, P.Y(y) + 4, `${n}: ${v}`, { anchor: 'start', cls: 'k-label' })));
    const nx = ph ? 16 : 430, ny = ph ? 494 : 130;
    return [
      axes(P, {
        xTicks: [60, 124, 200, 300, 400, 500].map(v => [v, String(v)]),
        yTicks: range(0, 7).map(e => [-e, e === 0 ? '1' : e === 1 ? '0.1' : `1e-${String(e).padStart(2, '0')}`]),
        xTitle: 'examples m', yTitle: ph ? 'chance off by more than 0.1' : 'chance a row is off by more than 0.1 (log scale)', zero: false,
      }),
      line(cross[0], cross[1] + 8, cross[0], P.y1, { cls: 'k-guide' }),
      path(exactD, { cls: 'k-curve' }),
      curve(P, m => lg(21 / m), { from: 21, to: 500, cls: 'k-curve-soft' }),
      curve(P, m => lg(2 * Math.exp(-0.02 * m)), { from: 35, to: 500, cls: 'k-curve-accent' }),
      circle(cross[0], cross[1], 4.5, { cls: 'l4-cross' }),
      ph ? g({}, circle(28, 376 + 3 * 22 - 4, 4.5, { cls: 'l4-cross' }), text(48, 380 + 3 * 22, 'from m = 124 on, Hoeffding', { anchor: 'start', cls: 'k-label' }), text(48, 380 + 3 * 22 + 17, 'is the lower bound', { anchor: 'start', cls: 'k-label' }))
        : text(cross[0] + 10, cross[1] - 10, 'from m = 124 on, Hoeffding is lower', { anchor: 'start', cls: 'k-label' }),
      tail,
      lines(nx, ny, ['p = 0.3, ε = 0.1'], { cls: 'k-label' }),
      lines(nx, ny + 30, ph ? ['polynomial against exponential'] : ['polynomial against', 'exponential'], { cls: 'k-note', dy: 22 }),
    ];
  };

  const union = L => {
    const ph = L.phone;
    const weeks = ph ? 24 : 40, cw = 10, ch = 5;
    const gx = ph ? 76 : 124, gy = 70, gw = weeks * cw, gh = 30 * ch;
    const G = GRID.slice(0, weeks);
    const anyBad = G.map(w => w.includes('1'));
    const cells = [];
    G.forEach((w, c) => [...w].forEach((b, rI) => { if (b === '1') cells.push([c, rI]); }));
    const uy = gy + gh + 30, ay = uy + 50;
    const ink = (c, rI) => rect(gx + c * cw + 1, gy + rI * ch + 0.5, cw - 2, ch - 1, { cls: 'l4-bad' });
    const band = (lo, hi) => cells.filter(([, rI]) => rI >= lo && rI < hi).map(([c, rI]) => ink(c, rI));
    const nAny = anyBad.filter(Boolean).length, nCells = cells.length;
    const tx = ph ? 16 : gx, ty = ay + 3 * 16 + 44;
    return [
      text(gx, gy - 30, ph ? `${weeks} weeks, 60 examples each` : `${weeks} simulated weeks, 60 examples each`, { anchor: 'start', cls: 'k-tick' }),
      text(gx, gy - 12, ph ? 'filled: row off by more than 0.1' : 'a filled cell: that row is off by more than 0.1 that week', { anchor: 'start', cls: 'k-label' }),
      rect(gx, gy, gw, gh, { cls: 'k-frame', fill: 'none' }),
      rich(gx - 8, gy + 9, ['h', { sub: '1' }], { anchor: 'end', cls: 'k-num' }),
      rich(gx - 8, gy + gh, ['h', { sub: '30' }], { anchor: 'end', cls: 'k-num' }),
      step(1, 'bad weeks of rows h 1 to h 10', g({ anim: { k: 'in', d: 0.2, len: 0.6 } }, band(0, 10))),
      step(2, 'bad weeks of rows h 11 to h 20', g({ anim: { k: 'in', d: 0.9, len: 0.6 } }, band(10, 20))),
      step(3, 'bad weeks of rows h 21 to h 30', g({ anim: { k: 'in', d: 1.6, len: 0.6 } }, band(20, 30))),
      text(gx - 8, uy + 10, 'some row', { anchor: 'end', cls: 'k-label' }),
      rect(gx, uy, gw, 12, { cls: 'k-frame', fill: 'none' }),
      step(4, `the union: weeks where some row is off, ${nAny} of ${weeks}`, g({ anim: { k: 'move', dy: -(uy - gy), d: 2.4, len: 1 } },
        anyBad.map((b, c) => (b ? rect(gx + c * cw + 1, uy + 1, cw - 2, 10, { cls: 'l4-union' }) : '')),
        text(gx, uy + 30, `${nAny} of ${weeks} weeks`, { anchor: 'start', cls: 'k-num-accent' }))),
      text(gx - 8, ay + 10, 'added', { anchor: 'end', cls: 'k-label' }),
      text(gx - 8, ay + 24, 'up', { anchor: 'end', cls: 'k-label' }),
      step(5, `every filled cell laid end to end: ${nCells} cells, ${(nCells / weeks).toFixed(1)} times the row`, g({ anim: { k: 'in', d: 3.6, len: 0.8 } },
        range(0, Math.ceil(nCells / weeks) - 1).map(i => rect(gx, ay + i * 16, gw, 12, { cls: 'k-frame', fill: 'none' })),
        range(0, nCells - 1).map(i => rect(gx + (i % weeks) * cw + 1, ay + Math.floor(i / weeks) * 16 + 1, cw - 2, 10, { cls: 'l4-bad' })),
        text(gx, ay + 3 * 16 + 14, `${nCells} cells: ${(nCells / weeks).toFixed(1)} times the row`, { anchor: 'start', cls: 'k-num' }))),
      step(6, 'over 10,000 weeks: some row off in 0.952 of weeks; the rows added up give 2.79; Hoeffding allows 18.07', g({ anim: { k: 'in', d: 4.6, len: 0.6 } },
        text(tx, ty, 'over 10,000 weeks:', { anchor: 'start', cls: 'k-tick' }),
        ph
          ? lines(tx, ty + 20, ['some row off: 0.952', 'rows added up: 2.79', 'Hoeffding allows: 18.07'], { cls: 'k-num' })
          : text(tx, ty + 20, 'some row off 0.952 ≤ rows added up 2.79 ≤ Hoeffding 18.07', { anchor: 'start', cls: 'k-num' }))),
    ];
  };

  const discretization = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 40, y: 50, w: 252, h: 90, xs: [0, 1000], ys: [-1.5, 1.5] })
      : plot({ x: 60, y: 50, w: 480, h: 90, xs: [0, 1000], ys: [-1.5, 1.5] });
    const th = P.X(500);
    const zx = ph ? 16 : 60, zw = ph ? 288 : 480, zy = 196, zh = 76, ay = zy + 48;
    const n = ph ? 5 : 9, mid = Math.floor(n / 2), dx = zw / (n + 1);
    const floats = range(0, n - 1).map(i => zx + dx * (i + 1));
    const [f0, f1] = [floats[mid], floats[mid + 1]];
    return [
      axes(P, { xTicks: [0, 250, 750, 1000].map(v => [v, String(v)]), yTicks: [], zero: false }),
      text(P.x1, P.y1 - 10, ph ? 'length x' : 'message length x', { anchor: 'end', cls: 'k-tick' }),
      line(P.X(0), P.Y(-1), th, P.Y(-1), { cls: 'k-curve-soft' }),
      line(th, P.Y(1), P.X(1000), P.Y(1), { cls: 'k-curve' }),
      text(P.X(250), P.Y(-1) - 10, 'h says −1', { cls: 'k-label' }),
      text(P.X(750), P.Y(1) - 10, 'h says +1', { cls: 'k-label' }),
      line(th, P.y0 - 6, th, P.y1 - 8, { cls: 'k-guide' }),
      text(th, P.y0 - 14, 'cutoff θ = 500', { cls: 'k-num' }),
      rect(th - 8, P.y1 - 8, 16, 16, { cls: 'l4-zoom' }),
      path(`M${th - 8} ${P.y1 + 8}L${zx} ${zy}M${th + 8} ${P.y1 + 8}L${zx + zw} ${zy}`, { cls: 'k-guide' }),
      rect(zx, zy, zw, zh, { cls: 'l4-zoom' }),
      path(`M${f0} ${zy + 26}L${f0} ${zy + 32}L${f1} ${zy + 32}L${f1} ${zy + 26}`, { cls: 'l4-span' }),
      text((f0 + f1) / 2 + (ph ? 0 : 20), zy + 20, '5.7e-14 apart', { cls: 'k-tick' }),
      line(zx + 8, ay, zx + zw - 8, ay, { cls: 'k-axis' }),
      floats.map((x, i) => (i === mid ? '' : circle(x, ay, 3.5, { cls: 'l4-dot' }))),
      circle(f0, ay, 6, { cls: 'l4-win' }),
      text(f0, ay + 22, 'θ = 500', { cls: 'k-num-accent' }),
      text(zx, zy + zh + 24, ph ? 'zoomed in: θ sits on a 64-bit float' : 'zoomed in near 500: θ can only sit on a 64-bit float', { anchor: 'start', cls: 'k-label' }),
      rich(zx, zy + zh + 52, ['at most 2', { sup: '64' }, ' cutoffs, so a finite class:'], { cls: 'k-num' }),
      lines(zx, zy + zh + 74, ph ? ['about 9,610 examples', 'for ε = 0.1, δ = 0.05'] : ['about 9,610 examples for ε = 0.1, δ = 0.05'], { cls: 'k-num' }),
    ];
  };

  const css = [
    '.k-fig .l4-sub { font-size: var(--text-fig); }',
    '.k-fig .l4-dot { fill: var(--ink); }',
    '.k-fig .l4-hide { fill: none; }',
    '.k-fig .l4-win { fill: var(--accent); stroke: var(--paper); stroke-width: var(--line-hair); }',
    '.k-fig .l4-ring { fill: none; stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l4-luck { stroke: var(--accent); stroke-width: var(--line-mark); }',
    '.k-fig .l4-best { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l4-sweep { stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l4-tol { fill: var(--paper-2); stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l4-true { stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l4-out { fill: var(--accent); stroke: var(--accent-ink); stroke-width: var(--line-hair); }',
    '.k-fig .l4-cross { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l4-bad { fill: var(--ink-soft); }',
    '.k-fig .l4-union { fill: var(--accent); }',
    '.k-fig .l4-span { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l4-zoom { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
  ].join(' ');
  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 4 · uniform convergence', css, body: (kk, L) => body(L),
  });

  return [
    fig('winners-curse', [370, 590], 'The lowest dot is the luckiest',
      'The thirty rows of one typical week of 60 examples, each a dot at its true risk across and its empirical risk up, with the diagonal where the two are equal; ERM ships the lowest dot, h 7, which shows 0.183 but has true risk 0.280, luck minus 0.097, while the best row h 1 shows 0.317 at rank 14; the lowest dots all sit below the diagonal.',
      'One typical week of the 30-row dashboard. Each dot is a row: across, its true risk; up, what the dashboard shows. On the dashed diagonal a row shows exactly its true risk. ERM ships the lowest dot, h₇: shown 0.183, true 0.280. The lowest dots all sit below the line, where rows look better than they are.',
      winnersCurse, 5),
    fig('representative', [370, 710], 'Every row inside its band',
      'Two panels of the thirty rows, each drawn as a band of plus or minus 0.1 around its true risk with the empirical risk as a dot; with 60 examples a week, row h 18 falls outside its band, luck plus 0.132, so the week is not 0.1-representative; with 200 examples a week every dot is inside its band.',
      'Each row gets a band from its true risk minus 0.1 to plus 0.1. A training sequence is 0.1-representative when every dot lands inside its own band. The typical week of 60 examples fails on one row, h₁₈; a week of 200 examples passes.',
      representative),
    fig('concentration', [380, 560], 'Polynomial against exponential',
      'On a log scale from 1 down to one in ten million, the chance that a row with true risk 0.3 is off by more than 0.1 after m examples, for m from 20 to 500: the exact binomial tail, Chebyshev’s bound 0.21 over 0.01 m, and Hoeffding’s bound 2 e to the minus 0.02 m; Hoeffding is above Chebyshev until m = 123 and below it from m = 124 on; at m = 500 the three are 0.042, 0.000091 and 0.00000093.',
      'The chance that one row with true risk 0.3 is off by more than 0.1, on a log scale. Chebyshev falls like 1/m and Hoeffding falls exponentially: Hoeffding starts worse and is the lower bound from m = 124 on. Both stay above the exact tail, because each must hold for every distribution it covers: Chebyshev for every one with that variance, Hoeffding for every one with that range.',
      concentration),
    fig('union', [440, 480], 'Some row off, at most the sum',
      'A grid of thirty rows by forty simulated weeks of 60 examples, a cell filled when that row is off by more than 0.1 that week; the union row below marks the weeks where some row is off, 39 of 40; laid end to end the filled cells make 109, 2.7 times the row; over 10,000 weeks some row is off in 0.952 of weeks, the rows added up give 2.79, and Hoeffding allows 18.07.',
      'Each column is one week, each line one row of the dashboard. A week is bad when some row is off, so the bad weeks are the union of the rows’ bad weeks. Added up row by row, the filled cells count every overlap again, which is why the sum can never be smaller.',
      union, 6),
    fig('discretization', [380, 400], 'A real cutoff is a float',
      'The threshold hypothesis says minus 1 below the cutoff theta = 500 and plus 1 above it; zoomed in near 500, theta can only sit on one of the 64-bit floating-point numbers, neighbours 5.7 times 10 to the minus 14 apart, so the class has at most 2 to the 64 cutoffs and about 9,610 examples suffice for epsilon 0.1 and delta 0.05.',
      'A threshold hypothesis says −1 below its cutoff θ and +1 above it. Zoom in far enough and θ can only sit on a 64-bit float, so the class has at most 2⁶⁴ members: about 9,610 examples for ε = 0.1 and δ = 0.05, or 13,538 with the cleaner formula.',
      discretization),
  ];
};
