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
    const qs = VD.queries.map(q => xMark(P.X(q.x[0]), P.Y(q.x[1])));
    const ring = name => {
      const q = VD.queries.find(z => z.name === name);
      return circle(P.X(q.x[0]), P.Y(q.x[1]), r2(q.near[2][1] * P.w), { cls: 'l19-ring', 'clip-path': `url(#${cid})` });
    };
    const labels = [...VD.points.map(p => lab(p.name, P.X(p.x[0]), P.Y(p.x[1]))), ...VD.queries.map(q => lab(q.name, P.X(q.x[0]), P.Y(q.x[1])))];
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

  const LD = DATA.lipschitz;
  const lipschitz = L => {
    const ph = L.phone, sl = L.slug;
    const A = ph ? k.plot({ x: 56, y: 36, w: 220, h: 220, xs: [0, 1], ys: [0, 1] })
      : k.plot({ x: 52, y: 36, w: 220, h: 220, xs: [0, 1], ys: [0, 1] });
    const B = ph ? k.plot({ x: 56, y: 410, w: 220, h: 200, xs: [0, Math.SQRT2], ys: [0, 1.1] })
      : k.plot({ x: 344, y: 36, w: 180, h: 220, xs: [0, Math.SQRT2], ys: [0, 1.1] });
    const gid = `${sl}-grad`, cid = `${sl}-clip`;
    const grad = `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${r2(A.X(0.375))}" y1="${r2(A.Y(0.375))}" x2="${r2(A.X(0.625))}" y2="${r2(A.Y(0.625))}"><stop offset="0" class="l19-stop0"/><stop offset="1" class="l19-stop1"/></linearGradient></defs>`;
    const [s0, s1] = LD.s, [e0, e1] = LD.eta, c = 2 * Math.SQRT2;
    const eta = s => Math.min(1, Math.max(0, 2 * Math.SQRT2 * s - 1.5));
    const span = 0.16;
    const edges = [
      line(B.X(s0 - span), B.Y(e0 - c * span), B.X(s0 + span), B.Y(e0 + c * span), { cls: 'l19-cone-edge' }),
      line(B.X(s0 - span), B.Y(e0 + c * span), B.X(s0 + span), B.Y(e0 - c * span), { cls: 'l19-cone-edge' }),
    ];
    const ptX = (P, x, y) => keepMark(P.X(x), P.Y(y), 4);
    const ptXp = (P, x, y) => junkMark(P.X(x), P.Y(y), 8);
    return [
      grad, clipDef(cid, B),
      rect(A.x0, A.y0, A.w, A.h, { fill: `url(#${gid})`, cls: 'l19-heat' }),
      frame(A),
      line(A.X(0), A.Y(0.75), A.X(0.75), A.Y(0), { cls: 'l19-band' }),
      line(A.X(0.25), A.Y(1), A.X(1), A.Y(0.25), { cls: 'l19-band' }),
      line(A.X(0), A.Y(0), A.X(1), A.Y(1), { cls: 'k-guide' }),
      masked(A.X(0.2), A.Y(0.16), 'η = 0', { anchor: 'middle', cls: 'k-num' }),
      masked(A.X(0.8), A.Y(0.86), 'η = 1', { anchor: 'middle', cls: 'k-num' }),
      ptX(A, LD.x[0], LD.x[1]), ptXp(A, LD.x_prime[0], LD.x_prime[1]),
      masked(A.X(LD.x[0]) + 10, A.Y(LD.x[1]) + 16, 'x', { anchor: 'start', cls: 'k-math' }),
      masked(A.X(LD.x_prime[0]) - 12, A.Y(LD.x_prime[1]) - 10, 'x′', { anchor: 'end', cls: 'k-math' }),
      unitTicks(A, [0, 0.5, 1]), scoreTitles(A, ph),
      text(A.x0, A.y1 + 58, ph ? 'band edges dashed' : 'dashed: edges of the band', { anchor: 'start', cls: 'k-tick' }),
      text(A.x0, A.y1 + 76, ph ? 'dotted: the diagonal' : 'dotted: the diagonal, sliced right', { anchor: 'start', cls: 'k-tick' }),

      edges,
      line(B.x0, B.y1, B.x1, B.y1, { cls: 'k-axis' }),
      line(B.x0, B.y0, B.x0, B.y1, { cls: 'k-axis' }),
      [[0, '0'], [0.5, '0.5'], [1, '1']].map(([v, s]) => text(B.x0 - 8, B.Y(v) + 4, s, { anchor: 'end', cls: 'k-tick' })),
      [[0, '0'], [0.5, '0.5'], [1, '1']].map(([v, s]) => text(B.X(v), B.y1 + 18, s, { cls: 'k-tick' })),
      rich(B.x0 - 8, B.y0 - 12, ['η on the diagonal'], 'k-tick', 'start'),
      text(B.x1, B.y1 + 38, ph ? 'distance along the diagonal' : 'distance along it', { anchor: 'end', cls: 'k-tick' }),
      k.curve(B, eta, { cls: 'k-curve' }),
      line(B.X(s0), B.Y(e0), B.X(s1), B.Y(e0), { cls: 'l19-gap-h' }),
      line(B.X(s1), B.Y(e0), B.X(s1), B.Y(e1), { cls: 'l19-gap-v' }),
      ptX(B, s0, e0), ptXp(B, s1, e1),
      rich(B.X(s1) + 10, B.Y(0.74), ['|η(x) − η(x′)|'], 'k-num-accent', 'start'),
      rich(B.X(s1) + 10, B.Y(0.74) + 17, ['= ', LD.gap.toFixed(2)], 'k-num-accent', 'start'),
      rich(B.X(s1) + 10, B.Y(e0) + 18, ['‖x − x′‖'], 'k-num', 'start'),
      rich(B.X(s1) + 10, B.Y(e0) + 35, [`= ${LD.dist.toFixed(3)}`], 'k-num', 'start'),
      ph ? text(B.x0, B.y1 + 60, `dashed: slopes ±c, c = ${LD.c.toFixed(2)}`, { anchor: 'start', cls: 'k-label' })
        : [text(B.X(0.95), B.Y(0.16), 'dashed: slopes ±c', { anchor: 'start', cls: 'k-label' }),
          text(B.X(0.95), B.Y(0.16) + 17, `c = ${LD.c.toFixed(2)}`, { anchor: 'start', cls: 'k-label' })],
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
      rich(lx, ly + (ph ? 104 : 108), ['T = 5, ε = 0.2'], 'k-num', 'start'),
      rich(lx, ly + (ph ? 132 : 140), ['q3 shares a box with G:'], 'k-label', 'start'),
      rich(lx, ly + (ph ? 150 : 158), [`${BD.q3_dist.toFixed(3)}, at most √2 ε = ${BD.box_diag.toFixed(3)}`], 'k-num', 'start'),
      rich(lx, ly + (ph ? 178 : 190), [ph ? 'the fresh one is in a missed box:' : 'the fresh one is in a', ], 'k-label', 'start'),
      ph ? '' : rich(lx, ly + 208, ['missed box:'], 'k-label', 'start'),
      rich(lx, ly + (ph ? 196 : 226), [`${BD.fresh_dist.toFixed(3)}, up to √2 = ${BD.cube_diag.toFixed(3)}`], 'k-num-accent', 'start'),
    ];
  };

  const CD = DATA.curse;
  const curse = L => {
    const ph = L.phone, sl = L.slug;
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
      const pr = (i, j, h) => [cx + (i - j) * s * 0.866, cy + (i + j) * s * 0.5 - h * s + s * 0.5];
      const edge = (p, q) => line(...pr(...p), ...pr(...q), { cls: 'l19-gridline' });
      const C = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
      const E = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
      const pts = v3.flatMap(i => v3.flatMap(j => v3.map(h => [i, j, h]))).sort((p, q) => (p[0] + p[1] - p[2]) - (q[0] + q[1] - q[2]));
      return [E.map(([p, q]) => edge(C[p], C[q])), pts.map(p => dot(...pr(...p)))];
    })();
    const capY = top + a + (ph ? 40 : 46);
    const caps = [1, 2, 3].map((d, i) => g({},
      rich(col[i], capY, [`d = ${d}`], 'k-label', 'middle'),
      rich(col[i], capY + 18, ['(c + 1)', { sup: String(d) }, ` = ${CD.grid_sizes[d]}`], 'k-num', 'middle')));

    const P = ph ? k.plot({ x: 56, y: 230, w: 236, h: 230, xs: [0, 31], ys: [0, 85] })
      : k.plot({ x: 80, y: 236, w: 300, h: 200, xs: [0, 31], ys: [0, 85] });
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
      g1, g2, g3, caps,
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
      g({}, junkMark(lx + 8, ph ? 530 : 264, 8), line(lx, ph ? 530 : 264, lx + 16, ph ? 530 : 264, { cls: 'k-curve' }),
        rich(lx + 26, (ph ? 530 : 264) + 4, ['(4c√d / ε)', { sup: 'd+1' }], 'k-num', 'start'),
        text(lx + 26, (ph ? 530 : 264) + 22, 'enough for the 1-NN', { anchor: 'start', cls: 'k-label' }),
        text(lx + 26, (ph ? 530 : 264) + 38, 'guarantee to reach ε', { anchor: 'start', cls: 'k-label' })),
      g({}, keepMark(lx + 8, ph ? 596 : 340, 4), line(lx, ph ? 596 : 340, lx + 16, ph ? 596 : 340, { cls: 'l19-lower' }),
        rich(lx + 26, (ph ? 596 : 340) + 4, ['(c + 1)', { sup: 'd' }, ' / 2'], 'k-num', 'start'),
        text(lx + 26, (ph ? 596 : 340) + 22, 'below this, no learner', { anchor: 'start', cls: 'k-label' }),
        text(lx + 26, (ph ? 596 : 340) + 38, 'is safe on every task', { anchor: 'start', cls: 'k-label' })),
      text(lx, ph ? 668 : 412, `c = ${CD.c}, ε = ${CD.eps}`, { anchor: 'start', cls: 'k-num' }),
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
    fig('voronoi', [380, 560], 'One cell per labelled invoice',
      `The unit square, payment score across and sender score up, cut into eight cells, one around each labelled invoice A to H. Every point of a cell is closer to its invoice than to any other. The three junk invoices A, B and C are filled squares and their cells are hatched; the five keep invoices D to H are hollow circles with plain cells. Six new invoices q1 to q6 are crosses. Dashed circles around q3 and q5 pass through each one's third nearest invoice: for q3 that circle holds G, C and A (${q('q3').near.map(z => z[1]).join(', ')}), so the 1-NN rule says keep and the 3-NN rule says junk; for q5 it holds B, H and G, so the 1-NN rule says junk and the 3-NN rule says keep.`,
      'The 1-NN rule gives every point the label of the cell it falls in. Inside each dashed circle sit the three nearest neighbours, and for q3 and q5 their vote disagrees with the single nearest one.',
      voronoi),
    fig('lipschitz', [356, 690], 'Close messages, close probabilities',
      `Left: the probability of junk over the payment and sender scores, blank where it is 0 below the dashed line x1 + x2 = 0.75, darkest where it is 1 above the dashed line x1 + x2 = 1.25, and rising evenly across the band between. A dotted diagonal runs from (0, 0) to (1, 1), with two messages on it, x at (0.5, 0.5) and x′ at (0.6, 0.6). Right: the probability of junk along that diagonal against the distance travelled, flat at 0, then a straight ramp, then flat at 1. A double cone, two dashed lines of slope plus and minus c = ${LD.c.toFixed(2)}, opens from x. The curve stays inside the cone and runs along its upper edge on the ramp. From x to x′ the distance is ${LD.dist.toFixed(3)} and the probability of junk rises by ${LD.gap.toFixed(2)}, which is c times the distance.`,
      `Moving a distance r changes the probability of junk by at most c times r. Around any message the curve stays inside the cone of slopes plus and minus c, and on the ramp it runs along the cone's edge, so c = ${LD.c.toFixed(2)} cannot be made smaller.`,
      lipschitz),
    fig('boxes', [380, 600], 'Boxes the sample missed',
      `The unit square cut into a 5 by 5 grid of boxes of side 0.2, with ${BD.points.length} training messages as dots. ${BD.hit.length} boxes hold a training message and are plain; the other ${BD.empty.length} are hatched as missed. The box α = (4, 4), from 0.6 to 0.8 on both scores, is outlined; it holds the new invoice q3 at (0.70, 0.70) and the training message G at (0.65, 0.65), joined by a segment of length ${BD.q3_dist.toFixed(3)}, under the box diagonal ${BD.box_diag.toFixed(3)}. A fresh message at (${BD.fresh.join(', ')}) sits in a missed box in the bottom right corner; its nearest training message is ${BD.fresh_dist.toFixed(3)} away, a distance bounded only by the square's diagonal, ${BD.cube_diag.toFixed(3)}.`,
      'A fresh message in a box that holds a training message has a neighbour within one box diagonal. One that lands in a missed box may have to reach much further, up to the diagonal of the whole square.',
      boxes),
    fig('curse', [480, 690], 'Exponential from both sides',
      `Top: the grid G for c = 2 in one, two and three dimensions, points whose coordinates are 0, 0.5 or 1: 3 points on a line, 9 on a square, 27 on a cube drawn in perspective, with (c + 1) to the power d under each and the spacing 1/c = 0.5 marked on the line. Bottom: a chart with a logarithmic vertical axis from 10 to the 0 to 10 to the 80 labels, against the number of scores d from 1 to 30, for c = 2 and ε = 0.1. The solid line with filled squares is (4c√d/ε) to the power d + 1, the labels that make the 1-NN guarantee's second term at most ε: ${rows().map(r => `${r.d}: ${r.upper}`).join(', ')}. The dashed line with hollow circles is (c + 1) to the power d over 2, below which no learner is safe on every 2-Lipschitz task: ${rows().map(r => `${r.d}: ${r.lower}`).join(', ')}. On the log scale the dashed line is straight and the solid one bends upward.`,
      'Each grid has (c + 1) to the power d points, all at least 1/c apart, so any labelling of them is c-Lipschitz. On a log scale both the labels that suffice for the 1-NN rule and the labels below which every learner can fail climb at least in a straight line with d: both grow exponentially.',
      curse),
  ];

  function rows() { return CD.rows; }
};
