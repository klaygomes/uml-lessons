import { readFileSync } from 'node:fs';

const DATA = JSON.parse(readFileSync(new URL('../data/figures.json', import.meta.url), 'utf8'));

export default k => {
  const { g, line, path, rect, circle, text, step, axes, fmt, arrow: hop } = k;
  const T = (x, y, s, cls = 'k-label', anchor = 'start') => text(x, y, s, { anchor, cls });
  const r2 = v => Math.round(v * 100) / 100;
  const dotAt = (x, y, r = 4.5) => circle(x, y, r, { cls: 'l27-dot' });
  const diamond = (x, y, s, cls) => path(`M${r2(x)} ${r2(y - s)}L${r2(x + s)} ${r2(y)}L${r2(x)} ${r2(y + s)}L${r2(x - s)} ${r2(y)}Z`, { cls });
  const appear = (d, len = 0.8) => ({ k: 'in', d, len });
  const tick = (x, y) => path(`M${x - 6} ${y}L${x - 2} ${y + 4}L${x + 6} ${y - 5}`, { cls: 'l27-tick' });
  const sym = (x, y, parts, o = {}) => {
    const { anchor = 'start', cls = 'l27-sym', mask = false } = o;
    let lift = 0, chars = 0;
    const spans = parts.map(([s, up]) => {
      const want = up ? -6 : 0, dy = want - lift;
      lift = want;
      chars += s.length * (up ? 0.8 : 1);
      const esc = s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      return `<tspan${up ? ' class="l27-sup"' : ''}${dy ? ` dy="${dy}"` : ''}>${esc}</tspan>`;
    }).join('');
    const t = `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${spans}</text>`;
    if (!mask) return t;
    const w = chars * 9 + 8, left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w + 4 : x - 4;
    return g({}, rect(left, y - 19, w, 22, { cls: 'k-mask' }), t);
  };
  const unitTicks = [[-1, '−1'], [0, '0'], [1, '1']];

  const cover = L => {
    const ph = L.phone, C = DATA.cover;
    const P = ph ? k.plot({ x: 44, y: 34, w: 256, h: 256, xs: [-1.4, 1.4], ys: [-1.4, 1.4] })
      : k.plot({ x: 60, y: 34, w: 270, h: 270, xs: [-1.4, 1.4], ys: [-1.4, 1.4] });
    const px = P.w / 2.8;
    const out = [
      axes(P, { frame: true, zero: false, xTicks: unitTicks, yTicks: unitTicks }),
      line(P.X(0), P.y0, P.X(0), P.y1, { cls: 'k-grid' }),
      line(P.x0, P.Y(0), P.x1, P.Y(0), { cls: 'k-grid' }),
      T(P.x1, P.y1 + 36, 'score of message 1', 'k-tick', 'end'),
      T(P.x0 - 34, P.y0 - 12, 'score of message 2', 'k-tick'),
    ];
    C.B.forEach(([x, y]) => out.push(circle(P.X(x), P.Y(y), r2(C.r * px), { cls: 'l27-ring' })));
    C.A.forEach(([x, y], i) => { const [bx, by] = C.B[C.near[i]]; out.push(line(P.X(x), P.Y(y), P.X(bx), P.Y(by), { cls: 'l27-link' })); });
    C.A.forEach(([x, y]) => out.push(dotAt(P.X(x), P.Y(y))));
    C.B.forEach(([x, y]) => out.push(diamond(P.X(x), P.Y(y), 6, 'l27-rep')));
    const lab = [[0, -1, 'end'], [1, 1, 'start'], [2, 1, 'start']];
    lab.forEach(([j, side, anchor]) => {
      const [x, y] = C.B[j], i = C.near.indexOf(j);
      out.push(k.masked(P.X(x) + side * (C.r * px + 6), P.Y(y) + 4, fmt(C.dist[i]), { anchor, cls: 'k-num' }));
    });
    const nx = ph ? 20 : 362, ny = ph ? 362 : 64, gap = 26;
    const key = [
      [dotAt(nx + 8, ny - 4), 'score vector, six of them'],
      [diamond(nx + 8, ny + gap - 4, 6, 'l27-rep'), 'representative, three'],
      [circle(nx + 8, ny + 2 * gap - 4, 8, { cls: 'l27-ring' }), 'distance 0.5 around it'],
      [line(nx, ny + 3 * gap - 4, nx + 16, ny + 3 * gap - 4, { cls: 'l27-link' }), 'to the nearest one'],
    ];
    key.forEach(([mark, s], i) => out.push(mark, T(nx + 26, ny + i * gap, s)));
    const vy = ny + 4 * gap + 18;
    out.push(T(nx, vy, 'largest distance 0.22', 'k-num'));
    out.push(tick(nx + 6, vy + 22), T(nx + 20, vy + 26, 'all within 0.5', 'l27-num-ok'));
    out.push(T(nx, vy + 62, 'the representative (0, 0)', 'k-note-accent'));
    out.push(T(nx, vy + 84, 'is not a score vector', 'k-note-accent'));
    return out;
  };

  const grid = L => {
    const ph = L.phone, G = DATA.grid, c = G.c;
    const P = ph ? k.plot({ x: 44, y: 34, w: 256, h: 256, xs: [-1.55, 1.55], ys: [-1.55, 1.55] })
      : k.plot({ x: 60, y: 34, w: 270, h: 270, xs: [-1.55, 1.55], ys: [-1.55, 1.55] });
    const px = P.w / 3.1;
    const edges = Array.from({ length: G.n + 1 }, (_, j) => -c + j * G.width);
    const [ax, ay] = G.a, [bx, by] = G.b;
    const out = [
      axes(P, { frame: false, zero: false, xTicks: [[-c, '−c'], [0, '0'], [c, 'c']], yTicks: [[-c, '−c'], [0, '0'], [c, 'c']] }),
      rect(P.X(0), P.Y(G.width), G.width * px, G.width * px, { cls: 'l27-cell' }),
      ...edges.map(v => line(P.X(v), P.Y(-c), P.X(v), P.Y(c), { cls: 'l27-edge' })),
      ...edges.map(v => line(P.X(-c), P.Y(v), P.X(c), P.Y(v), { cls: 'l27-edge' })),
      circle(P.X(0), P.Y(0), r2(c * px), { cls: 'l27-disc' }),
      circle(P.X(bx), P.Y(by), r2(G.r * px), { cls: 'l27-ring' }),
      ...G.axis.flatMap(x => G.axis.map(y => diamond(P.X(x), P.Y(y), 5, 'l27-rep'))),
      T(P.x1, P.y1 + 36, 'coordinate 1', 'k-tick', 'end'),
      T(P.x0 - 34, P.y0 - 12, 'coordinate 2', 'k-tick'),
      k.masked(P.X(-0.98), P.Y(-1.12), 'disc', { anchor: 'middle', cls: 'k-tick' }),
    ];
    const s1 = step(1, 'round coordinate 1 to its grid value', g({ anim: appear(0.2) },
      k.arrow(L.slug, [[P.X(ax) - 2, P.Y(ay)], [P.X(bx) + 6, P.Y(ay)]], { cls: 'l27-move', tone: 'accent' })));
    const s2 = step(2, 'round coordinate 2 to its grid value', g({ anim: appear(1.2) },
      k.arrow(L.slug, [[P.X(bx), P.Y(ay) - 2], [P.X(bx), P.Y(by) + 7]], { cls: 'l27-move', tone: 'accent' })));
    out.push(dotAt(P.X(ax), P.Y(ay)));
    const nx = ph ? 20 : 362, ny = ph ? 356 : 60;
    const read = [
      T(nx, ny, 'c = √2, d = 2, r = 0.6', 'k-num'),
      T(nx, ny + 24, 'n = ⌈c√d / r⌉ = 4 per coordinate', 'k-label'),
      T(nx, ny + 46, '4 × 4 = 16 representatives', 'k-label'),
      line(nx, ny + 64, nx + 16, ny + 64, { cls: 'l27-move' }),
      T(nx + 26, ny + 68, `each move ≤ c/n = ${fmt(G.half)}`, 'k-num-accent'),
      T(nx, ny + 94, `together ≤ √d·c/n = ${fmt(G.total, 1)}`, 'k-num'),
      tick(nx + 6, ny + 114), T(nx + 20, ny + 118, `${fmt(G.total, 1)} ≤ r = 0.6`, 'l27-num-ok'),
      circle(nx + 8, ny + 146, 8, { cls: 'l27-ring' }), T(nx + 26, ny + 150, 'radius r around', 'k-label'),
      T(nx + 26, ny + 168, 'the grid point', 'k-label'),
      dotAt(nx + 8, ny + 194), T(nx + 26, ny + 198, 'one score vector', 'k-label'),
      diamond(nx + 8, ny + 218, 5, 'l27-rep'), T(nx + 26, ny + 222, 'representative', 'k-label'),
    ];
    return [...out, ...read, s1, s2];
  };

  const chain = L => {
    const ph = L.phone, H = DATA.chain, c = H.c, sl = L.slug;
    const P = k.plot({ x: ph ? 20 : 24, y: 34, w: 280, h: 280, xs: [-3.5, 3.5], ys: [-3.5, 3.5] });
    const zx = [1.92, 2.84], zy = [-2.84, -1.92];
    const Z = ph ? k.plot({ x: 96, y: 420, w: 200, h: 200, xs: zx, ys: zy })
      : k.plot({ x: 350, y: 34, w: 200, h: 200, xs: zx, ys: zy });
    const sizes = [6, 4.5, 2.5], cls = ['l27-rep', 'l27-rep', 'l27-rep-fine'];
    const [sx, sy] = H.a_star, lv = H.levels;
    const pts = [[0, 0], ...lv.map(v => v.b)];
    const at = (Q, p) => [Q.X(p[0]), Q.Y(p[1])];
    const base = [
      circle(P.X(0), P.Y(0), r2(c * P.w / 7), { cls: 'l27-disc' }),
      rect(P.X(zx[0]), P.Y(zy[1]), (zx[1] - zx[0]) * P.w / 7, (zy[1] - zy[0]) * P.h / 7, { cls: 'l27-zoom' }),
      ph ? line(P.X(2.38), P.Y(zy[0]), Z.X(2.38), Z.y0, { cls: 'l27-zoom' })
        : line(P.X(zx[1]), P.Y(zy[1]), Z.x0, Z.y0, { cls: 'l27-zoom' }),
      rect(Z.x0, Z.y0, Z.w, Z.h, { cls: 'l27-zoom-frame' }),
      dotAt(P.X(sx), P.Y(sy)),
      k.masked(P.X(0) - 10, P.Y(0) + 4, '0', { anchor: 'end', cls: 'k-num' }),
      k.masked(P.X(sx) - 8, P.Y(sy) + 20, 'a*', { anchor: 'end', cls: 'k-name' }),
      T(P.x0, P.y0 - 12, ph ? 'score vectors: disc, c = √10' : 'the disc of score vectors, radius c = √10', 'k-tick'),
    ];
    const arc = [];
    for (let t = -80; t <= -10; t += 0.5) {
      const p = [c * Math.cos(t * Math.PI / 180), c * Math.sin(t * Math.PI / 180)];
      if (p[0] >= zx[0] && p[0] <= zx[1] && p[1] >= zy[0] && p[1] <= zy[1]) arc.push(at(Z, p));
    }
    base.push(path(arc.map(([x, y], i) => `${i ? 'L' : 'M'}${r2(x)} ${r2(y)}`).join(''), { cls: 'l27-disc' }));
    base.push(dotAt(...at(Z, H.a_star)));
    const bow = (p, q, off, tone = '') => {
      const [x1, y1] = at(Z, p), [x2, y2] = at(Z, q);
      const len = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
      const cx = (x1 + x2) / 2 + nx * off, cy = (y1 + y2) / 2 + ny * off;
      const back = 7 / Math.hypot(x2 - cx, y2 - cy);
      const ex = x2 - (x2 - cx) * back, ey = y2 - (y2 - cy) * back;
      return path(`M${r2(x1)} ${r2(y1)}Q${r2(cx)} ${r2(cy)} ${r2(ex)} ${r2(ey)}`, { cls: `l27-chain${tone ? ' l27-chain-' + tone : ''}`, 'marker-end': `url(#${sl}-arrow${tone ? '-' + tone : ''})` });
    };
    const zl = { b1: [-12, 5, 'end'], b2: [12, 5, 'start'], b3: [-6, 22, 'end'], a: [-6, -14, 'middle'] };
    const zlab = (p, [dx, dy, anchor], s) => sym(Z.X(p[0]) + dx, Z.Y(p[1]) + dy, s, { anchor, cls: 'l27-sym', mask: true });
    base.push(zlab(H.a_star, zl.a, [['a*']]));
    const tx = ph ? 24 : 340, ty = ph ? 668 : 272, row = 24;
    const cols = ph ? [tx, tx + 190, tx + 272] : [tx, tx + 170, tx + 250];
    base.push(T(cols[0], ty, 'link', 'k-tick'), T(cols[1], ty, 'length', 'k-tick', 'end'), T(cols[2], ty, 'at most', 'k-tick', 'end'));
    base.push(line(tx, ty + 8, cols[2], ty + 8, { cls: 'k-grid' }));
    const bk = j => [['b'], [`(${j})`, 1]];
    const names = [[['0 → '], ...bk(1)], [...bk(1), [' → ']].concat(bk(2)), [...bk(2), [' → ']].concat(bk(3)), [...bk(3), [' → a*']]];
    const tableRow = (i, len, lim, accent = false) => [
      sym(cols[0], ty + (i + 1) * row + 6, names[i], { cls: 'l27-sym-row' }),
      T(cols[1], ty + (i + 1) * row + 6, fmt(len), accent ? 'k-num-accent' : 'k-num', 'end'),
      T(cols[2], ty + (i + 1) * row + 6, fmt(lim), 'k-num', 'end'),
    ];
    const lattice = (v, i) => v.axis.flatMap(x => v.axis.map(y => diamond(P.X(x), P.Y(y), sizes[i], cls[i])));
    const steps = lv.map((v, i) => {
      const parts = [...lattice(v, i), diamond(...at(Z, v.b), [7, 5.5, 4][i], cls[i]), zlab(v.b, zl[`b${i + 1}`], bk(i + 1)), ...tableRow(i, v.link, v.limit)];
      if (i === 0) {
        const [bx, by] = at(P, v.b), [ox, oy] = at(P, [0, 0]);
        const L0 = Math.hypot(bx - ox, by - oy), f = (L0 - 9) / L0;
        const [zbx, zby] = at(Z, v.b), [zox, zoy] = at(Z, [zx[0], zy[1]]);
        parts.unshift(k.arrow(sl, [[ox, oy], [ox + (bx - ox) * f, oy + (by - oy) * f]], { cls: 'spoke l27-chain' }));
        parts.push(k.arrow(sl, [[zox + 1, zoy + 1], [zbx - 7, zby - 7]], { cls: 'spoke l27-chain' }));
      } else parts.push(bow(pts[i], pts[i + 1], i === 1 ? 70 : 18));
      return step(i + 1, `level ${i + 1}: the grid at radius c/${2 ** (i + 1)} and the link to b(${i + 1}), ${fmt(v.link)} long`, g({ anim: appear(0.2 + i) }, parts));
    });
    steps.push(step(4, `the last rounding, from b(3) to a*, ${fmt(H.gap)} long`, g({ anim: appear(3.2) },
      bow(pts[3], H.a_star, 18, 'accent'), ...tableRow(3, H.gap, H.gap_limit, true))));
    const lx = 28, ly = ph ? 350 : 344;
    const key = ['level 1, radius c/2', 'level 2, radius c/4', 'level 3, radius c/8'].map((t, i) =>
      [diamond(lx + 6, ly + i * 22 - 4, sizes[i], cls[i]), T(lx + 18, ly + i * 22, t)]);
    return [...base, ...key.flat(), ...steps];
  };

  const trip = L => {
    const ph = L.phone, T0 = DATA.trip, sl = L.slug;
    const x0 = ph ? 20 : 170, w = ph ? 280 : 400, top = ph ? 62 : 58, gap = ph ? 78 : 58;
    const X = v => x0 + (v + 1) / 2 * w;
    const names = ['start', 'city', 'town', 'street', 'house'];
    const radius = ['r = 1', 'r = 1/2', 'r = 1/4', 'r = 1/8', 'r = 1/16'];
    const rowY = i => top + i * gap;
    const signed = v => (v < 0 ? '−' : '+') + String(Math.abs(v));
    const rowText = i => ph
      ? [T(x0, rowY(i) - 30, `${names[i]}, ${radius[i]}`, 'k-label')]
      : [T(20, rowY(i), names[i], 'k-label'), T(20, rowY(i) + 18, radius[i], 'k-tick')];
    const base = [
      T(X(-1), rowY(4) + 30, '−1', 'k-tick', 'middle'), T(X(0), rowY(4) + 30, '0', 'k-tick', 'middle'), T(X(1), rowY(4) + 30, '1', 'k-tick', 'middle'),
      line(X(T0.target), top - 22, X(T0.target), rowY(4) + 8, { cls: 'l27-target' }),
      T(X(T0.target), top - 30, 'a* = 0.7', 'k-num-accent', 'middle'),
      ...rowText(0), line(X(-1), rowY(0), X(1), rowY(0), { cls: 'k-grid' }), dotAt(X(0), rowY(0), 6),
    ];
    const steps = T0.levels.map((v, i) => {
      const k = i + 1, y = rowY(k), from = i ? T0.levels[i - 1].b : 0;
      const parts = [
        ...rowText(k),
        line(X(-1), y, X(1), y, { cls: 'k-grid' }),
        ...v.axis.map(a => diamond(X(a), y, k < 4 ? 5 : 3.5, 'l27-rep')),
        line(X(from), y - 16, X(from), y - 6, { cls: 'l27-link' }),
        hop(sl, [[X(from), y - 11], [X(v.b) + (v.link > 0 ? -1 : 1), y - 11]], { cls: 'spoke l27-chain' }),
        dotAt(X(v.b), y, k < 4 ? 6 : 4.5),
        T(Math.min(X(from), X(v.b)) - 8, y - 9, signed(v.link), 'k-num', 'end'),
      ];
      return step(k, `${names[k]}: ${signed(v.link)} to ${v.b}`, g({ anim: appear(0.2) }, parts));
    });
    return [...base, ...steps];
  };

  const stair = L => {
    const ph = L.phone, S = DATA.stair;
    const P = ph ? k.plot({ x: 40, y: 34, w: 264, h: 230, xs: [0, 1], ys: [-1.15, 1.15] })
      : k.plot({ x: 60, y: 34, w: 340, h: 260, xs: [0, 1], ys: [-1.15, 1.15] });
    const rows = [-1, -0.5, 0, 0.5, 1];
    const minus = v => (v < 0 ? '−' + -v : String(v));
    const out = [
      ...rows.map(v => line(P.x0, P.Y(v), P.x1, P.Y(v), { cls: 'k-grid' })),
      ...rows.map(v => T(P.x0 - 6, P.Y(v) + 4, minus(v), 'k-tick', 'end')),
      ...[0, 0.25, 0.5, 0.75, 1].map(v => T(P.X(v), P.Y(-1.15) + 18, String(v), 'k-tick', 'middle')),
      T(P.x1, P.Y(-1.15) + 36, 'payment score', 'k-tick', 'end'),
      T(P.x0 - 30, P.y0 - 12, 'the filter’s score', 'k-tick'),
      path(S.curve.map(([x, y], i) => `${i ? 'L' : 'M'}${r2(P.X(x))} ${r2(P.Y(y))}`).join(''), { cls: 'l27-disc' }),
      ...S.steps.map((v, i) => line(P.X(i / 4) + 1, P.Y(v), P.X((i + 1) / 4) - 1, P.Y(v), { cls: 'l27-move' })),
      ...S.steps.map((v, i) => T(P.X((i + 0.5) / 4), P.Y(v) + (i === 3 ? 20 : -10), i === 0 ? 'start' : v > S.steps[i - 1] ? 'up' : v < S.steps[i - 1] ? 'down' : 'stay', 'k-num-accent', 'middle')),
    ];
    const nx = ph ? 24 : 424, ny = ph ? 330 : 90;
    out.push(line(nx, ny - 4, nx + 18, ny - 4, { cls: 'l27-disc' }), T(nx + 26, ny, 'the curve', 'k-label'),
      line(nx, ny + 22, nx + 18, ny + 22, { cls: 'l27-move' }), T(nx + 26, ny + 26, 'its staircase', 'k-label'),
      T(nx, ny + 66, '5 heights to start', 'k-num'), T(nx, ny + 88, '3 choices, 3 times', 'k-num'), T(nx, ny + 110, '5 · 27 = 135', 'k-num-accent'));
    return out;
  };

  const css = [
    '.k-fig .l27-target { stroke: var(--accent); stroke-width: var(--line-hair); stroke-dasharray: 3 3; }',
    '.k-fig .l27-dot { fill: var(--ink); }',
    '.k-fig .l27-rep { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l27-rep-fine { fill: var(--ink-soft); }',
    '.k-fig .l27-ring { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-hair); stroke-dasharray: 4 4; }',
    '.k-fig .l27-link { stroke: var(--ink); stroke-width: var(--line-hair); }',
    '.k-fig .l27-disc { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l27-edge { stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l27-cell { fill: var(--paper-2); }',
    '.k-fig .l27-move { stroke: var(--accent); stroke-width: var(--line-strong); stroke-dasharray: 2 3; stroke-linecap: round; fill: none; }',
    '.k-fig .l27-chain { stroke: var(--ink); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l27-chain-accent { stroke: var(--accent); stroke-dasharray: 2 3; stroke-linecap: round; }',
    '.k-fig .l27-zoom { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-hair); stroke-dasharray: 2 3; }',
    '.k-fig .l27-zoom-frame { fill: none; stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l27-tick { stroke: var(--ok); stroke-width: var(--line-mark); fill: none; stroke-linecap: round; stroke-linejoin: round; }',
    '.k-fig .l27-sym { font-family: var(--font-ui); font-weight: var(--weight-bold); font-size: var(--text-fig-name); fill: var(--ink); }',
    '.k-fig .l27-sym-row { font-family: var(--font-mono); font-size: var(--text-fig-name); fill: var(--ink-soft); }',
    '.k-fig .l27-sup { font-size: var(--text-fig); }',
    '.k-fig .l27-num-ok { font-family: var(--font-mono); font-size: var(--text-fig); fill: var(--ok); font-weight: var(--weight-medium); }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0, notes) => ({
    ...(notes ? { notes } : {}),
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 27 · covering numbers', css, body: (kk, L) => body(L),
  });

  const C = DATA.cover, G = DATA.grid, H = DATA.chain, lv = H.levels;
  return [
    fig('stair', [350, 460], 'A curve and its staircase',
      'A curve of the filter’s score, from −1 to 1, over the payment score from 0 to 1. It rises without jumps. A dotted staircase of four flat pieces stays within 0.5 of it: −0.5, then 0, then 0.5, then 0.5 again, marked start, up, up, stay. With 5 heights to start and 3 choices for each of the 3 later pieces there are 5 times 27, or 135, staircases.',
      'A curve that can’t jump is followed by a staircase that goes down, stays or goes up at each step, so the staircases can be counted.',
      stair),
    fig('trip', [350, 440], 'A trip to 0.7 in four hops',
      'Five number lines from −1 to 1, one under the other, with the target a* = 0.7 marked on all of them by a dashed line. The first line is the start, at 0. The next four carry finer and finer representatives: 2, then 4, then 8, then 16. On each line an arrow hops from the previous stop to the representative nearest 0.7: +0.5 to 0.5, +0.25 to 0.75, −0.125 to 0.625, +0.0625 to 0.6875.',
      'Each row has twice as many stops as the one above, and each hop is at most half as long as the one before.',
      trip, 4, ['City: two stops to choose from. The nearest to 0.7 is 0.5.', 'Town: four stops. Hop 0.25 to 0.75.', 'Street: eight stops. Hop back to 0.625.', 'House: sixteen stops. 0.6875, only 0.0125 short.']),
    fig('cover', [350, 580], 'Three representatives for six score vectors',
      'The plane of two messages’ scores, both from −1.4 to 1.4. Six score vectors are dots in three clumps: (0.9, 0.8) and (0.7, 0.9) top right, (−0.8, −0.6) and (−0.9, −0.9) bottom left, (0.1, −0.2) and (−0.2, 0.1) in the middle. Three representatives are hollow diamonds, (0.8, 0.85), (−0.85, −0.75) and (0, 0), each inside a dashed circle of radius 0.5. A thin segment joins each vector to its nearest representative; the distances are 0.11 in the top-right clump, 0.16 in the bottom-left clump and 0.22 in the middle. A note says every distance is within 0.5, the largest is 0.22, and the representative (0, 0) is not a score vector.',
      'Each score vector is joined to its nearest representative, and every one of those distances is within 0.5. The middle representative, (0, 0), is not one of the six score vectors, and it does not need to be.',
      cover),
    fig('grid', [350, 600], 'A 4 by 4 grid over the disc',
      `The disc of radius c = √2 in two coordinates, inside the square from −c to c, cut into 4 by 4 equal cells of width ${fmt(G.width)} with faint lines. A hollow diamond sits at the middle of each cell: 16 representatives. One score vector, (${fmt(G.a[0])}, ${fmt(G.a[1])}), is a dot; a dotted arrow moves it across to the grid value ${fmt(G.b[0])} in coordinate 1, then a second dotted arrow moves it down to the grid value ${fmt(G.b[1])} in coordinate 2, landing on the representative at the middle of its shaded cell. A dashed circle of radius r = 0.6 around that representative holds the whole cell. Readouts: n = 4 per coordinate, 16 representatives, each move at most c/n = ${fmt(G.half)}, together at most √d·c/n = 0.5, which is at most r = 0.6. In motion: the move in coordinate 1, then the move in coordinate 2.`,
      `Rounding moves each coordinate by at most half a cell, c/n = ${fmt(G.half)}, so the score vector lands within √d·c/n = 0.5 of a grid point, inside the radius r = 0.6.`,
      grid, 2),
    fig('chain', [400, 800], 'A chain of shrinking links',
      `The disc of score vectors of radius c = √10, with three grids of representatives drawn over it: level 1 at radius c/2 as large hollow diamonds, level 2 at radius c/4 as smaller hollow diamonds, level 3 at radius c/8 as small filled diamonds. The best-fitting score vector a* sits on the edge of the disc, down and to the right. An arrow runs from 0 to b⁽¹⁾, the level-1 representative nearest a*. A zoomed panel around a* shows the rest of the chain: a curved arrow from b⁽¹⁾ out to b⁽²⁾, a shorter one back to b⁽³⁾, and a short dotted one to a*. A table lists each link’s length against its limit: 0 to b⁽¹⁾ ${fmt(lv[0].link)} at most ${fmt(lv[0].limit)}; b⁽¹⁾ to b⁽²⁾ ${fmt(lv[1].link)} at most ${fmt(lv[1].limit)}; b⁽²⁾ to b⁽³⁾ ${fmt(lv[2].link)} at most ${fmt(lv[2].limit)}; b⁽³⁾ to a* ${fmt(H.gap)} at most ${fmt(H.gap_limit)}. In motion: one level at a time, then the last rounding.`,
      'Each level’s grid is finer, and each link of the chain from 0 to a* is shorter than the one before and well inside its limit. The last rounding, from b⁽³⁾ to a*, is the shortest of all.',
      chain, 4),
  ];
};
