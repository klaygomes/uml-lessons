import { readFileSync } from 'node:fs';

const DATA = JSON.parse(readFileSync(new URL('../data/figures.json', import.meta.url), 'utf8'));

export default k => {
  const { g, line, path, rect, circle, text, masked } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const span = p => (typeof p === 'string' ? esc(p)
    : p.sub ? `<tspan class="l19-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
      : `<tspan class="l19-sub" baseline-shift="super">${esc(p.sup)}</tspan>`);
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(span).join('')}</text>`;
  const poly = (P, pts, cls) => path(pts.map(([x, y], i) => `${i ? 'L' : 'M'}${r2(P.X(x))} ${r2(P.Y(y))}`).join('') + 'Z', { cls });
  const hatch = slug => `<defs><pattern id="${slug}-h" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" class="l19-hatch-bg"/><line x1="0" y1="0" x2="0" y2="7" class="l19-hatch"/></pattern></defs>`;
  const clipDef = (id, P) => `<defs><clipPath id="${id}"><rect x="${r2(P.x0)}" y="${r2(P.y0)}" width="${r2(P.w)}" height="${r2(P.h)}"/></clipPath></defs>`;
  const junkMark = (x, y, s = 9) => rect(x - s / 2, y - s / 2, s, s, { cls: 'l19-junk' });
  const keepMark = (x, y, r = 4.5) => circle(x, y, r, { cls: 'l19-keep' });
  const xMark = (x, y, s = 5, cls = 'l19-x') => path(`M${r2(x - s)} ${r2(y - s)}L${r2(x + s)} ${r2(y + s)}M${r2(x + s)} ${r2(y - s)}L${r2(x - s)} ${r2(y + s)}`, { cls });
  const frame = P => rect(P.x0, P.y0, P.w, P.h, { cls: 'l19-frame' });
  const unitTicks = (P, vals) => [
    vals.map(v => text(P.X(v), P.y1 + 18, String(v), { cls: 'k-tick' })),
    vals.map(v => text(P.x0 - 8, P.Y(v) + 4, String(v), { anchor: 'end', cls: 'k-tick' })),
  ];
  const scoreTitles = (P, ph) => [
    rich(P.x1, P.y1 + 38, [ph ? 'payment x' : 'payment score x', { sub: '1' }], 'k-tick', 'end'),
    rich(P.x0 + 4, P.y0 - 14, [ph ? 'sender x' : 'sender score x', { sub: '2' }], 'k-tick', 'start'),
  ];

  const VD = DATA.voronoi;
  const OFF = {
    A: [9, 4, 'start'], B: [9, 4, 'start'], C: [9, 4, 'start'], D: [9, 4, 'start'], E: [9, 4, 'start'],
    F: [9, 4, 'start'], G: [-9, 14, 'end'], H: [9, 4, 'start'],
    q1: [0, -10, 'middle'], q2: [-9, 4, 'end'], q3: [9, -6, 'start'], q4: [9, 4, 'start'], q5: [9, 4, 'start'], q6: [-9, 4, 'end'],
  };
  const voronoi = L => {
    const ph = L.phone, sl = L.slug;
    const P = ph ? k.plot({ x: 44, y: 36, w: 256, h: 256, xs: [0, 1], ys: [0, 1] })
      : k.plot({ x: 56, y: 36, w: 280, h: 280, xs: [0, 1], ys: [0, 1] });
    const cid = `${sl}-clip`;
    const cells = VD.points.map(p => poly(P, p.cell, p.y ? 'l19-cell-junk' : 'l19-cell-keep'));
    const cellFill = VD.points.map(p => (p.y ? path(p.cell.map(([x, y], i) => `${i ? 'L' : 'M'}${r2(P.X(x))} ${r2(P.Y(y))}`).join('') + 'Z', { fill: `url(#${sl}-h)`, cls: 'l19-cell-fill' }) : ''));
    const lab = (name, x, y) => {
      const [dx, dy, anchor] = OFF[name];
      return masked(x + dx, y + dy, name, { anchor, cls: name.startsWith('q') ? 'k-label' : 'k-num' });
    };
    const pts = VD.points.map(p => g({}, p.y ? junkMark(P.X(p.x[0]), P.Y(p.x[1])) : keepMark(P.X(p.x[0]), P.Y(p.x[1]))));
    const shown = VD.queries.filter(q => q.name === 'q3' || q.name === 'q5');
    const qs = shown.map(q => xMark(P.X(q.x[0]), P.Y(q.x[1])));
    const ring = name => {
      const q = VD.queries.find(z => z.name === name);
      return circle(P.X(q.x[0]), P.Y(q.x[1]), r2(q.near[2][1] * P.w), { cls: 'l19-ring', 'clip-path': `url(#${cid})` });
    };
    const labels = [...VD.points.map(p => lab(p.name, P.X(p.x[0]), P.Y(p.x[1]))), ...shown.map(q => lab(q.name, P.X(q.x[0]), P.Y(q.x[1])))];
    const lx = ph ? 24 : 376, ly = ph ? 352 : 52;
    const word = v => (v ? 'junk' : 'keep');
    const tag = (name, y) => {
      const q = VD.queries.find(z => z.name === name);
      return [
        text(lx, y, name, { anchor: 'start', cls: 'k-name-accent' }),
        text(lx + 30, y, `1-NN: ${word(q.nn1)}`, { anchor: 'start', cls: 'k-num' }),
        text(lx + 30, y + 18, `3-NN: ${word(q.nn3)}`, { anchor: 'start', cls: 'k-num-accent' }),
      ];
    };
    const legend = [
      g({}, rect(lx, ly - 11, 16, 14, { fill: `url(#${sl}-h)`, cls: 'l19-swatch' }), junkMark(lx + 8, ly - 4), text(lx + 26, ly, 'junk message, its cell', { anchor: 'start', cls: 'k-label' })),
      g({}, rect(lx, ly + 13, 16, 14, { cls: 'l19-swatch-keep' }), keepMark(lx + 8, ly + 20), text(lx + 26, ly + 24, 'keep message, its cell', { anchor: 'start', cls: 'k-label' })),
      g({}, xMark(lx + 8, ly + 44), text(lx + 26, ly + 48, 'new message', { anchor: 'start', cls: 'k-label' })),
      g({}, path(`M${lx} ${ly + 72}L${lx + 16} ${ly + 72}`, { cls: 'l19-ring' }), text(lx + 26, ly + 76, ph ? 'reaches the 3rd nearest' : 'circle through the', { anchor: 'start', cls: 'k-label' }),
        ph ? '' : text(lx + 26, ly + 94, 'third nearest', { anchor: 'start', cls: 'k-label' })),
    ];
    const ty = ph ? ly + 112 : ly + 140;
    const tags = ph ? [tag('q3', ty), g({ transform: 'translate(150 0)' }, tag('q5', ty))] : [tag('q3', ty), tag('q5', ty + 56)];
    return [
      hatch(sl), clipDef(cid, P),
      cellFill, cells, frame(P),
      ring('q3'), ring('q5'),
      pts, qs, labels,
      unitTicks(P, [0, 0.5, 1]), scoreTitles(P, ph),
      legend, tags,
    ];
  };

  const lipschitz = L => {
    const ph = L.phone, sl = L.slug;
    const P = ph ? k.plot({ x: 52, y: 36, w: 244, h: 230, xs: [-0.08, 0.14], ys: [0.45, 1.05] })
      : k.plot({ x: 120, y: 36, w: 360, h: 230, xs: [-0.08, 0.14], ys: [0.45, 1.05] });
    const c = 2 * Math.SQRT2;
    const eta = t => Math.min(1, Math.max(0, 0.7 + c * t));
    const dx = 0.02 * Math.SQRT2, y1 = eta(dx);
    return [
      clipDef(`${sl}-clip`, P),
      line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }),
      line(P.x0, P.y0, P.x0, P.y1, { cls: 'k-axis' }),
      [0.5, 0.6, 0.7, 0.8, 0.9, 1].map(v => text(P.x0 - 8, P.Y(v) + 4, v.toFixed(1), { anchor: 'end', cls: 'k-tick' })),
      [[-0.05, '−0.05'], [0, '0'], [0.05, '0.05'], [0.1, '0.1']].map(([v, t]) => text(P.X(v), P.y1 + 18, t, { cls: 'k-tick' })),
      text(P.x0, P.y0 - 14, 'chance of junk', { anchor: 'start', cls: 'k-tick' }),
      text(P.x1, P.y1 + 38, 'distance walked', { anchor: 'end', cls: 'k-tick' }),
      k.curve(P, eta, { cls: 'k-curve' }),
      line(P.X(0), P.Y(0.7), P.X(dx), P.Y(0.7), { cls: 'l19-gap-h' }),
      line(P.X(dx), P.Y(0.7), P.X(dx), P.Y(y1), { cls: 'l19-gap-v' }),
      keepMark(P.X(0), P.Y(0.7), 5), junkMark(P.X(dx), P.Y(y1), 9),
      text(P.X(0) - 10, P.Y(0.7) - 4, 'x', { anchor: 'end', cls: 'k-math' }),
      text(P.X(dx) - 10, P.Y(y1) - 4, 'x′', { anchor: 'end', cls: 'k-math' }),
      text(P.X(dx) + 10, P.Y(0.75), '0.08 up', { anchor: 'start', cls: 'k-num-accent' }),
      text(P.X(0), P.Y(0.7) + 20, '0.028 across', { anchor: 'start', cls: 'k-num' }),
    ];
  };

  const BD = DATA.boxes;
  const boxes = L => {
    const ph = L.phone, sl = L.slug;
    const P = ph ? k.plot({ x: 44, y: 36, w: 260, h: 260, xs: [0, 1], ys: [0, 1] })
      : k.plot({ x: 52, y: 36, w: 280, h: 280, xs: [0, 1], ys: [0, 1] });
    const T = BD.T, e = 1 / T;
    const cellRect = ([i, j], cls, extra = {}) => rect(P.X((i - 1) * e), P.Y(j * e), P.w * e, P.h * e, { cls, ...extra });
    const grid = Array.from({ length: T - 1 }, (_, i) => (i + 1) * e).map(v => [
      line(P.X(v), P.y0, P.X(v), P.y1, { cls: 'l19-gridline' }), line(P.x0, P.Y(v), P.x1, P.Y(v), { cls: 'l19-gridline' })]);
    const [qx, qy] = BD.q3, [gx, gy] = BD.q3_nn, [fx, fy] = BD.fresh, [nx, ny] = BD.fresh_nn;
    const [bi, bj] = BD.q3_box;
    const lx = ph ? 24 : 360, ly = ph ? 356 : 52;
    return [
      hatch(sl),
      BD.hit.map(b => cellRect(b, 'l19-hit')),
      BD.empty.map(b => cellRect(b, 'l19-missed', { fill: `url(#${sl}-h)` })),
      grid, frame(P),
      cellRect(BD.q3_box, 'l19-alpha'),
      BD.points.map(([x, y]) => circle(P.X(x), P.Y(y), 3.5, { cls: 'l19-dot' })),
      line(P.X(qx), P.Y(qy), P.X(gx), P.Y(gy), { cls: 'l19-seg' }),
      line(P.X(fx), P.Y(fy), P.X(nx), P.Y(ny), { cls: 'l19-seg-long' }),
      xMark(P.X(qx), P.Y(qy), 5, 'l19-x'), xMark(P.X(fx), P.Y(fy), 5, 'l19-x'),
      text(P.X(qx) + 7, P.Y(qy) - 4, 'q3', { anchor: 'start', cls: 'k-label' }),
      text(P.X(gx) - 3, P.Y(gy) - 8, 'G', { anchor: 'middle', cls: 'k-num' }),
      masked(P.X(bi * e) - 2, P.Y((bj - 1) * e) + 18, 'α = (4, 4)', { anchor: 'end', cls: 'k-num' }),
      masked(P.X(fx), P.Y(fy) + 20, 'fresh', { anchor: 'middle', cls: 'k-label' }),
      [0, 0.2, 0.4, 0.6, 0.8, 1].map(v => text(P.X(v), P.y1 + 18, String(v), { cls: 'k-tick' })),
      [0, 0.2, 0.4, 0.6, 0.8, 1].map(v => text(P.x0 - 8, P.Y(v) + 4, String(v), { anchor: 'end', cls: 'k-tick' })),
      scoreTitles(P, ph),

      g({}, rect(lx, ly - 11, 16, 14, { cls: 'l19-hit' }), circle(lx + 8, ly - 4, 3.5, { cls: 'l19-dot' }), text(lx + 26, ly, 'box a training', { anchor: 'start', cls: 'k-label' }),
        text(lx + 26, ly + 16, 'message landed in', { anchor: 'start', cls: 'k-label' })),
      g({}, rect(lx, ly + 29, 16, 14, { fill: `url(#${sl}-h)`, cls: 'l19-missed' }), text(lx + 26, ly + 40, 'missed box', { anchor: 'start', cls: 'k-label' })),
      g({}, xMark(lx + 8, ly + 62), text(lx + 26, ly + 66, 'fresh message', { anchor: 'start', cls: 'k-label' })),
      rich(lx, ly + (ph ? 104 : 108), ['boxes of side 0.2'], 'k-num', 'start'),
      rich(lx, ly + (ph ? 132 : 140), ['q3 shares a box with G:'], 'k-label', 'start'),
      rich(lx, ly + (ph ? 150 : 158), [`${BD.q3_dist.toFixed(3)}, at most √2 × 0.2 = ${BD.box_diag.toFixed(3)}`], 'k-num', 'start'),
      rich(lx, ly + (ph ? 178 : 190), [ph ? 'the fresh one is in a missed box:' : 'the fresh one is in a', ], 'k-label', 'start'),
      ph ? '' : rich(lx, ly + 208, ['missed box:'], 'k-label', 'start'),
      rich(lx, ly + (ph ? 196 : 226), [`${BD.fresh_dist.toFixed(3)}, up to √2 = ${BD.cube_diag.toFixed(3)}`], 'k-num-accent', 'start'),
    ];
  };

  const CD = DATA.curse;
  const gridFig = L => {
    const ph = L.phone;
    const col = ph ? [56, 160, 264] : [96, 300, 504];
    const top = 40, a = ph ? 64 : 80;
    const dot = (x, y) => circle(x, y, 4, { cls: 'l19-dot' });
    const v3 = [0, 0.5, 1];
    const g1 = (() => {
      const cx = col[0], y = top + a * 0.6;
      return [line(cx - a / 2, y, cx + a / 2, y, { cls: 'l19-gridline' }), v3.map(v => dot(cx - a / 2 + v * a, y)),
        line(cx - a / 2, y + 12, cx, y + 12, { cls: 'l19-tickline' }),
        text(cx - a / 4, y + 30, '1/c = 0.5', { cls: 'k-num' })];
    })();
    const g2 = (() => {
      const cx = col[1], x0 = cx - a / 2, y0 = top + 4;
      return [rect(x0, y0, a, a, { cls: 'l19-gridline', fill: 'none' }),
        line(x0 + a / 2, y0, x0 + a / 2, y0 + a, { cls: 'l19-gridline' }), line(x0, y0 + a / 2, x0 + a, y0 + a / 2, { cls: 'l19-gridline' }),
        v3.flatMap(i => v3.map(j => dot(x0 + i * a, y0 + a - j * a)))];
    })();
    const g3 = (() => {
      const cx = col[2], s = a * 0.62, cy = top + a * 0.42;
      const pr = (i, j, h) => [cx - s * 0.68 + i * s + j * s * 0.36, cy + s * 0.75 - h * s - j * s * 0.26];
      const edge = (p, q) => line(...pr(...p), ...pr(...q), { cls: 'l19-gridline' });
      const C = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
      const E = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
      const pts = v3.flatMap(i => v3.flatMap(j => v3.map(h => [i, j, h])));
      return [E.map(([p, q]) => edge(C[p], C[q])), pts.map(p => dot(...pr(...p)))];
    })();
    const capY = top + a + (ph ? 40 : 46);
    return [g1, g2, g3, gridCaps(col, capY)];
  };
  const gridCaps = (col, capY) => [1, 2, 3].map((d, i) => g({},
    rich(col[i], capY, [`d = ${d}`], 'k-label', 'middle'),
    rich(col[i], capY + 18, ['(c + 1)', { sup: String(d) }, ` = ${CD.grid_sizes[d]}`], 'k-num', 'middle')));

  const curse = L => {
    const ph = L.phone;
    const P = ph ? k.plot({ x: 56, y: 40, w: 236, h: 230, xs: [0, 31], ys: [0, 85] })
      : k.plot({ x: 80, y: 40, w: 300, h: 200, xs: [0, 31], ys: [0, 85] });
    const rows = CD.rows;
    const series = (key, cls, mark) => [
      path(rows.map((r, i) => `${i ? 'L' : 'M'}${r2(P.X(r.d))} ${r2(P.Y(r[key]))}`).join(''), { cls }),
      rows.map(r => mark(P.X(r.d), P.Y(r[key]))),
    ];
    const yt = [0, 20, 40, 60, 80];
    const fmtE = v => { const [m, e] = v.toExponential(1).split('e'); return [`${m.replace(/\.0$/, '')} × 10`, { sup: String(Number(e)) }]; };
    const last = rows[rows.length - 1];
    const lx = ph ? 24 : 404;
    return [
      line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }),
      line(P.x0, P.y0, P.x0, P.y1, { cls: 'k-axis' }),
      yt.map(v => line(P.x0, P.Y(v), P.x1, P.Y(v), { cls: 'k-grid' })),
      yt.map(v => rich(P.x0 - 8, P.Y(v) + 4, ['10', { sup: String(v) }], 'k-tick', 'end')),
      [1, 5, 10, 20, 30].map(v => text(P.X(v), P.y1 + 18, String(v), { cls: 'k-tick' })),
      text(P.x1, P.y1 + 38, 'd, the number of scores', { anchor: 'end', cls: 'k-tick' }),
      text(P.x0, P.y0 - 14, 'labels, log scale', { anchor: 'start', cls: 'k-tick' }),
      series('log_upper', 'k-curve', (x, y) => junkMark(x, y, 8)),
      series('log_lower', 'l19-lower', (x, y) => keepMark(x, y, 4)),
      rich(P.X(30) - 8, P.Y(last.log_upper) + 4, fmtE(last.upper), 'k-num', 'end'),
      rich(P.X(30) - 8, P.Y(last.log_lower) - 10, fmtE(last.lower), 'k-num', 'end'),
      g({}, junkMark(lx + 8, ph ? 340 : 68, 8), line(lx, ph ? 340 : 68, lx + 16, ph ? 340 : 68, { cls: 'k-curve' }),
        rich(lx + 26, (ph ? 340 : 68) + 4, ['(4c√d / ε)', { sup: 'd+1' }], 'k-num', 'start'),
        text(lx + 26, (ph ? 340 : 68) + 22, 'enough for the 1-NN', { anchor: 'start', cls: 'k-label' }),
        text(lx + 26, (ph ? 340 : 68) + 38, 'guarantee to reach ε', { anchor: 'start', cls: 'k-label' })),
      g({}, keepMark(lx + 8, ph ? 406 : 144, 4), line(lx, ph ? 406 : 144, lx + 16, ph ? 406 : 144, { cls: 'l19-lower' }),
        rich(lx + 26, (ph ? 406 : 144) + 4, ['(c + 1)', { sup: 'd' }, ' / 2'], 'k-num', 'start'),
        text(lx + 26, (ph ? 406 : 144) + 22, 'below this, no learner', { anchor: 'start', cls: 'k-label' }),
        text(lx + 26, (ph ? 406 : 144) + 38, 'is safe on every task', { anchor: 'start', cls: 'k-label' })),
      text(lx, ph ? 478 : 216, `c = ${CD.c}, ε = ${CD.eps}`, { anchor: 'start', cls: 'k-num' }),
    ];
  };

  const twoDots = L => {
    const ph = L.phone;
    const P = ph ? k.plot({ x: 60, y: 36, w: 200, h: 200, xs: [0.605, 0.73], ys: [0.62, 0.73] })
      : k.plot({ x: 180, y: 36, w: 220, h: 220, xs: [0.605, 0.73], ys: [0.62, 0.73] });
    const gx = P.X(0.65), gy = P.Y(0.65), qx = P.X(0.7), qy = P.Y(0.7);
    return [
      frame(P),
      line(gx, gy, qx, gy, { cls: 'l19-tickline', 'stroke-dasharray': '5 4' }),
      line(qx, gy, qx, qy, { cls: 'l19-tickline', 'stroke-dasharray': '5 4' }),
      line(gx, gy, qx, qy, { cls: 'l19-seg-long' }),
      keepMark(gx, gy, 6), xMark(qx, qy, 6),
      text(gx - 10, gy + 4, 'G, keep', { anchor: 'end', cls: 'k-label' }),
      text(qx + 10, qy - 4, 'q3, new', { anchor: 'start', cls: 'k-label' }),
      text((gx + qx) / 2, gy + 20, '0.05 across', { cls: 'k-num' }),
      text(qx + 8, (gy + qy) / 2 + 4, '0.05 up', { anchor: 'start', cls: 'k-num' }),
      masked((gx + qx) / 2 - 14, (gy + qy) / 2 - 10, '0.071', { anchor: 'end', cls: 'k-num-accent' }),
      [0.65, 0.7].map(v => [text(P.X(v), P.y1 + 18, v.toFixed(2), { cls: 'k-tick' }), text(P.x0 - 8, P.Y(v) + 4, v.toFixed(2), { anchor: 'end', cls: 'k-tick' })]),
      scoreTitles(P, ph),
    ];
  };

  const css = [
    '.k-fig .l19-sub { font-size: var(--text-fig); }',
    '.k-fig .l19-frame { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l19-hatch-bg { fill: var(--paper-2); }',
    '.k-fig .l19-hatch { stroke: var(--ink-soft); stroke-width: var(--line-hair); opacity: 0.6; }',
    '.k-fig .l19-cell-junk { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l19-cell-keep { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l19-cell-fill { stroke: none; }',
    '.k-fig .l19-swatch { stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l19-swatch-keep { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l19-junk { fill: var(--ink); }',
    '.k-fig .l19-keep { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l19-x { stroke: var(--ink); stroke-width: var(--line-strong); fill: none; stroke-linecap: round; }',
    '.k-fig .l19-ring { fill: none; stroke: var(--accent); stroke-width: var(--line-strong); stroke-dasharray: 5 4; }',
    '.k-fig .l19-heat { stroke: none; }',
    '.k-fig .l19-stop0 { stop-color: var(--ink-soft); stop-opacity: 0; }',
    '.k-fig .l19-stop1 { stop-color: var(--ink-soft); stop-opacity: 0.45; }',
    '.k-fig .l19-band { stroke: var(--ink); stroke-width: var(--line-hair); stroke-dasharray: 6 4; }',
    '.k-fig .l19-cone-edge { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 5 4; }',
    '.k-fig .l19-gap-h { stroke: var(--ink); stroke-width: var(--line-mark); }',
    '.k-fig .l19-gap-v { stroke: var(--accent); stroke-width: var(--line-mark); }',
    '.k-fig .l19-gridline { stroke: var(--ink-soft); stroke-width: var(--line-hair); fill: none; }',
    '.k-fig .l19-tickline { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l19-hit { fill: var(--paper); stroke: none; }',
    '.k-fig .l19-missed { stroke: none; }',
    '.k-fig .l19-alpha { fill: none; stroke: var(--ink); stroke-width: var(--line-mark); }',
    '.k-fig .l19-dot { fill: var(--ink); }',
    '.k-fig .l19-seg { stroke: var(--ink); stroke-width: var(--line-mark); stroke-linecap: round; }',
    '.k-fig .l19-seg-long { stroke: var(--accent); stroke-width: var(--line-mark); stroke-linecap: round; }',
    '.k-fig .l19-lower { stroke: var(--ink); stroke-width: var(--line-strong); stroke-dasharray: 6 5; fill: none; }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps: 0,
    eyebrow: 'Lesson 19 · nearest neighbour', css, body: (kk, L) => body(L),
  });

  const q = n => VD.queries.find(z => z.name === n);
  return [
    fig('two-dots', [310, 290], 'Two invoices, one ruler',
      'A close-up of the payment and sender square. A labelled keep invoice G at (0.65, 0.65) and a new invoice q3 at (0.70, 0.70). Dashed legs show the gaps, 0.05 across and 0.05 up; the straight line between them measures 0.071.',
      'The gap across, the gap up, and the straight line between: 0.071. That length is how different these two invoices are.',
      twoDots),
    fig('voronoi', [380, 500], 'One cell per labelled invoice',
      `The unit square, payment score across and sender score up, cut into eight cells, one around each labelled invoice A to H. Every point of a cell is closer to its invoice than to any other. The three junk invoices A, B and C are filled squares and their cells are hatched; the five keep invoices D to H are hollow circles with plain cells. Two new invoices, q3 and q5, are crosses. Dashed circles around q3 and q5 pass through each one's third nearest invoice: for q3 that circle holds G, C and A (${q('q3').near.map(z => z[1]).join(', ')}), so the 1-NN rule says keep and the 3-NN rule says junk; for q5 it holds B, H and G, so the 1-NN rule says junk and the 3-NN rule says keep.`,
      'The 1-NN rule gives every point the label of the cell it falls in. Inside each dashed circle sit the three nearest neighbours, and for q3 and q5 their vote disagrees with the single nearest one.',
      voronoi),
    fig('lipschitz', [330, 330], 'A speed limit on the odds',
      'The chance of junk against the distance walked from the invoice x at (0.6, 0.5), moving diagonally towards higher scores. It is a straight line of slope 2.83 that flattens at 1. From x, where it is 0.7, to x′ at (0.62, 0.52), the walk is 0.028 across and the chance rises 0.08, to 0.78.',
      'Walk 0.028 from x and the odds rise 0.08: 2.83 times the step. Nowhere in this world is the curve steeper.',
      lipschitz),
    fig('boxes', [380, 570], 'Boxes the sample missed',
      `The unit square cut into a 5 by 5 grid of boxes of side 0.2, with ${BD.points.length} training messages as dots. ${BD.hit.length} boxes hold a training message and are plain; the other ${BD.empty.length} are hatched as missed. The box α = (4, 4), from 0.6 to 0.8 on both scores, is outlined; it holds the new invoice q3 at (0.70, 0.70) and the training message G at (0.65, 0.65), joined by a segment of length ${BD.q3_dist.toFixed(3)}, under the box diagonal ${BD.box_diag.toFixed(3)}. A fresh message at (${BD.fresh.join(', ')}) sits in a missed box in the bottom right corner; its nearest training message is ${BD.fresh_dist.toFixed(3)} away, a distance bounded only by the square's diagonal, ${BD.cube_diag.toFixed(3)}.`,
      'A fresh message in a box that holds a training message has a neighbour within one box diagonal. One that lands in a missed box may have to reach much further, up to the diagonal of the whole square.',
      boxes),
    fig('grid', [190, 190], 'Points that are all far apart',
      'The grid G for c = 2 in one, two and three dimensions, points whose coordinates are 0, 0.5 or 1: 3 points on a line, 9 on a square, 27 on a cube drawn in perspective, with (c + 1) to the power d under each and the spacing 1/c = 0.5 marked on the line.',
      'Each grid has (c + 1) to the power d points, all at least 1/c apart, so any labelling of them is c-Lipschitz.',
      gridFig),
    fig('curse', [290, 500], 'Exponential from both sides',
      `A chart with a logarithmic vertical axis from 10 to the 0 to 10 to the 80 labels, against the number of scores d from 1 to 30, for c = 2 and ε = 0.1. The solid line with filled squares is (4c√d/ε) to the power d + 1, the labels that make the 1-NN guarantee's second term at most ε: ${rows().map(r => `${r.d}: ${r.upper}`).join(', ')}. The dashed line with hollow circles is (c + 1) to the power d over 2, below which no learner is safe on every 2-Lipschitz task: ${rows().map(r => `${r.d}: ${r.lower}`).join(', ')}. On the log scale the dashed line is straight and the solid one bends upward.`,
      'Each gridline up multiplies the labels by 10²⁰. The dashed floor and the solid ceiling both keep climbing with d: every extra score multiplies the labels.',
      curse),
  ];

  function rows() { return CD.rows; }
};
