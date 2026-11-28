import { readFileSync } from 'node:fs';

const DATA = JSON.parse(readFileSync(new URL('../data/figures.json', import.meta.url), 'utf8'));

export default k => {
  const { g, line, path, rect, circle, text, arrow, step } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const T = (x, y, s, cls = 'k-label', anchor = 'start') => text(x, y, s, { anchor, cls });
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(p => (typeof p === 'string' ? esc(p)
      : p.sub ? `<tspan class="l30-sub" dy="4">${esc(p.sub)}</tspan><tspan dy="-4">​</tspan>`
        : `<tspan class="l30-sub" dy="-6">${esc(p.sup)}</tspan><tspan dy="6">​</tspan>`)).join('')}</text>`;
  const fadeIn = (d, len = 0.8) => ({ anim: { k: 'in', d, len } });
  const dim = d => ({ cls: 'l30-faint', anim: { k: 'fade', d, len: 1, o0: 1 } });
  const poly = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${r2(x)} ${r2(y)}`).join('');
  const junk = (x, y, r = 4.5, o = {}) => circle(x, y, r, { cls: 'l30-junk', ...o });
  const keep = (x, y, r = 4.5, o = {}) => circle(x, y, r, { cls: 'l30-keep', ...o });
  const ring = (x, y, r = 9) => circle(x, y, r, { cls: 'l30-ring' });
  const dotFor = (y01, x, y, r) => (y01 > 0 ? junk(x, y, r) : keep(x, y, r));

  const E = DATA.eight;
  const compressRebuild = L => {
    const ph = L.phone;
    const P = ph ? k.plot({ x: 48, y: 24, w: 248, h: 248, xs: [0, 1], ys: [0, 1] })
      : k.plot({ x: 56, y: 24, w: 256, h: 256, xs: [0, 1], ys: [0, 1] });
    const pts = E.S.map(([[a, b], y], i) => ({ i: i + 1, x: P.X(a), y: P.Y(b), junk: y === 1 }));
    const kept = new Set(E.I);
    const [lo, hi] = E.box;
    const boxR = (cls, o = {}) => rect(P.X(lo[0]), P.Y(hi[1]), P.X(hi[0]) - P.X(lo[0]), P.Y(lo[1]) - P.Y(hi[1]), { cls, fill: 'none', ...o });
    const names = ['fewest capitals', 'most capitals', 'fewest links', 'most links'];
    const slotW = ph ? 288 : 228, slotH = ph ? 34 : 36;
    const slotPos = i => (ph ? [16, 320 + i * (slotH + 10)] : [348, 40 + i * (slotH + 22)]);
    const numAt = i => { const [sx, sy] = slotPos(i); return ph ? [sx + slotW - 22, sy + 24] : [sx + slotW - 24, sy + 24]; };
    const slotFrame = i => {
      const [sx, sy] = slotPos(i);
      return g({}, rect(sx, sy, slotW, slotH, { cls: 'l30-slot', rx: 4 }),
        T(sx + 10, sy + 23, names[i], 'k-label'),
        line(sx + slotW - 44, sy + 6, sx + slotW - 44, sy + slotH - 6, { cls: 'l30-rule' }));
    };
    const slotNum = (i, d) => {
      const [nx, ny] = numAt(i);
      const src = pts[E.I[i] - 1];
      return text(nx, ny, String(E.I[i]), { anchor: 'middle', cls: 'l30-big', anim: { k: 'move', d, len: 1, dx: src.x - nx, dy: src.y - 6 - ny } });
    };
    const vg = v => line(P.X(v), P.y0, P.X(v), P.y1, { cls: 'k-guide' });
    const hg = v => line(P.x0, P.Y(v), P.x1, P.Y(v), { cls: 'k-guide' });
    const label = p => T(p.x + 8, p.y - 8, String(p.i), 'k-tick');
    const tx = ph ? 16 : 348, ty = ph ? 526 : 286;
    return [
      k.axes(P, { frame: true, zero: false, xTicks: [[0, '0'], [0.5, '0.5'], [1, '1']], yTicks: [[0, '0'], [0.5, '0.5'], [1, '1']] }),
      rich(P.x1, P.y1 + 36, ['capitals x', { sub: '1' }], 'k-tick', 'end'),
      rich(P.x0, P.y0 - 8, ['links x', { sub: '2' }], 'k-tick'),
      boxR('l30-ref'),
      [0, 1, 2, 3].map(slotFrame),
      step(1, 'scan capitals: fewest is example 1, most is example 4', g(fadeIn(0.2), vg(lo[0]), vg(hi[0])), slotNum(0, 0.6), slotNum(1, 0.9)),
      step(2, 'scan links: fewest is example 1, most is example 2', g(fadeIn(2.2), hg(lo[1]), hg(hi[1])), slotNum(2, 2.6), slotNum(3, 2.9)),
      pts.filter(p => kept.has(p.i)).map(p => g({}, p.junk ? junk(p.x, p.y) : keep(p.x, p.y), label(p))),
      step(3, 'every example not in the list fades', g(dim(4.2), pts.filter(p => !kept.has(p.i)).map(p => g({}, p.junk ? junk(p.x, p.y) : keep(p.x, p.y), label(p)))),
        g(fadeIn(4.4), pts.filter(p => kept.has(p.i)).map(p => ring(p.x, p.y)))),
      step(4, 'the box rebuilt from the kept three lands on the tightest box, 0 mistakes on all 8',
        boxR('l30-box', { anim: { k: 'in', d: 5.6, len: 1 } }),
        g(fadeIn(6.2),
          T(tx, ty, `list (${E.I.join(', ')}), ${E.distinct} distinct`, 'k-num'),
          T(tx, ty + 24, `rebuilt box: ${E.errors} mistakes on all 8`, 'k-num-ok'))),
    ];
  };

  const V = DATA.variance;
  const variance = L => {
    const ph = L.phone, sl = L.slug;
    const P = ph ? k.plot({ x: 48, y: 36, w: 256, h: 176, xs: [0, 60], ys: [0, 0.13] })
      : k.plot({ x: 64, y: 36, w: 504, h: 188, xs: [0, 60], ys: [0, 0.13] });
    const bw = ph ? 3 : 6;
    const bars = V.pmf.filter(([, p]) => p > 0.0005).map(([j, p]) => rect(P.X(j) - bw / 2, P.Y(p), bw, P.Y(0) - P.Y(p), { cls: 'k-bar' }));
    const pdf = x => Math.exp(-((x - V.mean) ** 2) / (2 * V.wide_var)) / Math.sqrt(2 * Math.PI * V.wide_var);
    const brk = (a, b, y) => g({}, line(P.X(a), P.Y(y), P.X(b), P.Y(y), { cls: 'l30-brk' }),
      line(P.X(a), P.Y(y) - 5, P.X(a), P.Y(y) + 5, { cls: 'l30-brk' }), line(P.X(b), P.Y(y) - 5, P.X(b), P.Y(y) + 5, { cls: 'l30-brk' }));
    const y1 = 0.098, y2 = 0.118;
    const ly = P.y1 + (ph ? 62 : 64);
    const mx = P.X(V.marker);
    return [
      k.axes(P, { zero: false, xTicks: [0, 10, 20, 30, 40, 50, 60].filter(v => !ph || v % 20 === 0).map(v => [v, String(v)]), yTicks: [[0, '0'], [0.05, '0.05'], [0.1, '0.10']] }),
      T(P.x1, P.y1 + 36, 'mistakes in 1,000 messages', 'k-tick', 'end'),
      T(P.x0, P.y0 - 14, 'chance', 'k-tick'),
      line(mx, P.Y(0.085), mx, P.y1, { cls: 'l30-marker' }),
      ph ? [T(mx + 6, P.Y(0.075), '35: 15 extra', 'k-label'), T(mx + 6, P.Y(0.075) + 18, 'mistakes', 'k-label')]
        : T(mx + 6, P.Y(0.075), '35: 15 extra mistakes', 'k-label'),
      bars,
      k.curve(P, pdf, { cls: 'k-curve-soft', from: 0, to: 60 }),
      brk(V.mean - V.sd, V.mean + V.sd, y1),
      T(P.X(V.mean), P.Y(y1) - 9, 'spread about 4.4', 'k-num', 'middle'),
      brk(V.mean - V.wide_sd, V.mean + V.wide_sd, y2),
      T(P.X(V.mean), P.Y(y2) - 9, 'spread about 16', 'k-num', 'middle'),
      ph ? k.legend(sl, 16, ly, [['bar', 'mistake count, error rate 0.02'], ['k-curve-soft', 'worst case, variance 250']], { cols: 1, dy: 22 })
        : k.legend(sl, 64, ly, [['bar', 'mistake count at error rate 0.02'], ['k-curve-soft', 'worst case, variance 250']], { dx: 300 }),
    ];
  };

  const LI = DATA.lists;
  const union = L => {
    const ph = L.phone;
    const c = ph ? 28 : 30, gx = ph ? 52 : 64, gy = 48;
    const picks = [[2, 7], [5, 1], [8, 3], [4, 4]];
    const cx = j => gx + (j - 1) * c, cy = i => gy + (i - 1) * c;
    const cells = [];
    for (let i = 1; i <= 8; i++) for (let j = 1; j <= 8; j++) cells.push(rect(cx(j), cy(i), c, c, { cls: 'l30-cell' }));
    const pick = ([i, j], n, last) => g({},
      rect(cx(j) + 2, cy(i) + 2, c - 4, c - 4, { cls: last ? 'k-box-accent' : 'l30-past', rx: 2 }),
      rich(cx(j) + c / 2, cy(i) + c / 2 + 4, ['S', { sub: String(n) }], last ? 'k-num-accent' : 'k-tick', 'middle'));
    const gw = 8 * c;
    const rx = ph ? 16 : 360, ry = ph ? gy + gw + 128 : 72;
    const ruler = g({},
      T(rx, ry, 'm = 10,000, k = 4', 'k-label'),
      rich(rx, ry + 30, ['lists: m', { sup: 'k' }, ' = 10', { sup: String(LI.count_exp) }], 'k-num'),
      arrow(L.slug, [[rx + 20, ry + 42], [rx + 20, ry + 74]]),
      T(rx + 34, ry + 62, 'take the log', 'k-tick'),
      rich(rx, ry + 96, ['k log m = ', String(LI.log.toFixed(1))], 'k-num-accent'));
    return [
      rich(gx + gw / 2, gy - 26, ['second position i', { sub: '2' }], 'k-tick', 'middle'),
      [1, 2, 3, 4, 5, 6, 7, 8].map(j => T(cx(j) + c / 2, gy - 8, String(j), 'k-tick', 'middle')),
      [1, 2, 3, 4, 5, 6, 7, 8].map(i => T(gx - 8, cy(i) + c / 2 + 4, String(i), 'k-tick', 'end')),
      ph ? rich(16, gy - 8, ['i', { sub: '1' }], 'k-tick') : rich(gx - 8, gy - 8, ['i', { sub: '1' }], 'k-tick', 'end'),
      cells,
      rect(gx - 5, gy - 0 - 5, gw + 10, gw + 10, { cls: 'l30-outline', rx: 4 }),
      ph ? [T(16, gy + gw + 26, 'some list is bad: chance at', 'k-label'), rich(16, gy + gw + 46, ['most m', { sup: 'k' }, ' δ = 64 δ'], 'k-label'),
        T(16, gy + gw + 72, 'each cell: one list, bad with', 'k-tick'), T(16, gy + gw + 92, 'chance at most δ', 'k-tick')]
        : [rich(gx - 5, gy + gw + 26, ['some list is bad: chance at most m', { sup: 'k' }, ' δ = 64 δ'], 'k-label'),
          rich(gx - 5, gy + gw + 48, ['each cell: one list (i', { sub: '1' }, ', i', { sub: '2' }, '), bad with chance at most δ'], 'k-tick')],
      picks.map((p, n) => step(n + 1, n === 3 ? 'the learner picks the list (4, 4): still inside the outline' : `a new training sequence: the learner picks (${p.join(', ')})`,
        g(fadeIn(0.2 + n * 1.1, 0.6), pick(p, n + 1, n === 3)))),
      step(5, 'ten thousand positions, lists of four: the log of 10 to the 16 is 36.8', g(fadeIn(4.8), ruler)),
    ];
  };

  const A = DATA.agnostic;
  const agnostic = L => {
    const ph = L.phone;
    const x0 = ph ? 20 : 72, x1 = ph ? 300 : 568, X = v => x0 + v * (x1 - x0);
    const r = ph ? 2.5 : 3;
    const wrong = new Set(A.wrong);
    const ph0 = ph ? 30 : 30, pgap = ph ? 132 : 104;
    const titles = ph
      ? [['1. ERM threshold:', `${A.erm_errors} mistakes`], ['2. discard them:', `${A.clean} left, realizable`], [`3. keep example ${A.kept}, rebuild:`, `${A.th_errors} mistakes, same as ERM`]]
      : [[`1. ERM threshold: ${A.erm_errors} mistakes`], [`2. discard them: ${A.clean} left, now realizable`], [`3. keep example ${A.kept} and rebuild: ${A.th_errors} mistakes, same as ERM`]];
    const panel = n => {
      const top = ph0 + n * pgap, ay = top + (ph ? 62 : 44);
      const jy = ay - 12, ky = ay + 12;
      const dots = A.S.map(([x, y], i) => ({ i: i + 1, x: X(x), y: y ? jy : ky, junk: y === 1 }));
      const mk = d => (d.junk ? junk(d.x, d.y, r) : keep(d.x, d.y, r));
      const out = [titles[n].map((s, j) => T(x0, top + j * 18, s, j ? 'k-label' : 'k-name')), line(x0, ay, x1, ay, { cls: 'k-axis' }),
        T(x0 - 6, jy + 4, ph ? '' : 'junk', 'k-tick', 'end'), T(x0 - 6, ky + 4, ph ? '' : 'keep', 'k-tick', 'end')];
      if (n === 0) out.push(dots.map(mk), line(X(A.erm), jy - 12, X(A.erm), ky + 12, { cls: 'l30-thr' }), dots.filter(d => wrong.has(d.i)).map(d => k.cross(d.x, d.y)));
      if (n === 1) out.push(g({ cls: 'l30-faint' }, dots.filter(d => wrong.has(d.i)).map(mk)), dots.filter(d => !wrong.has(d.i)).map(mk));
      if (n === 2) {
        const kd = dots[A.kept - 1];
        out.push(g({ cls: 'l30-faint' }, dots.map(mk)), mk(kd), ring(kd.x, kd.y, 7), line(X(A.th), jy - 12, X(A.th), ky + 12, { cls: 'l30-thr' }),
          dots.filter(d => wrong.has(d.i)).map(d => k.cross(d.x, d.y)));
      }
      return g({}, out);
    };
    const by = ph0 + 2 * pgap + (ph ? 62 : 44);
    return [
      [0, 1, 2].map(panel),
      [0, 0.5, 1].map(v => T(X(v), by + 32, String(v), 'k-tick', 'middle')),
      ph ? [T(16, by + 56, 'capitals score; junk dots above', 'k-tick'), T(16, by + 76, 'the line, keep dots below', 'k-tick')]
        : T(x1, by + 52, 'capitals score', 'k-tick', 'end'),
    ];
  };

  const M = DATA.min_norm;
  const minNorm = L => {
    const ph = L.phone, sl = L.slug;
    const P = ph ? k.plot({ x: 16, y: 16, w: 288, h: 249, xs: [-1, 3.4], ys: [-1.4, 2.4] })
      : k.plot({ x: 24, y: 16, w: 352, h: 304, xs: [-1, 3.4], ys: [-1.4, 2.4] });
    const XY = ([a, b]) => [P.X(a), P.Y(b)];
    const [wx, wy] = M.w, ww = wx * wx + wy * wy;
    const hull = [[-0.5, 2], [2, -1], [3, 1], [2, 2]];
    const keptIdx = M.U.map((u, i) => (M.face.some(f => f[0] === u[0] && f[1] === u[1]) ? i : -1)).filter(i => i >= 0);
    const others = M.U.filter((_, i) => !keptIdx.includes(i));
    const keptPts = keptIdx.map(i => M.U[i]);
    const flat = t => [2 + t * -2.5, -1 + t * 3];
    const bnd = t => [-wy * t, wx * t];
    const pathPts = M.path.map(XY).concat([XY(M.w)]);
    const cut = 3;
    const nx = ph ? 16 : 396, ny = ph ? 300 : 40;
    const notes = g({},
      T(nx, ny, 'nearest point of the hull', 'k-name'),
      T(nx, ny + 24, `w ≈ (${wx.toFixed(3)}, ${wy.toFixed(3)})`, 'k-num-accent'),
      T(nx, ny + 46, `‖w‖ = ${M.norm.toFixed(2)}`, 'k-num'));
    const keyY = ph ? ny + 76 : 150;
    const key = g({},
      line(nx, keyY - 4, nx + 24, keyY - 4, { cls: 'l30-walk' }), T(nx + 32, keyY, 'nearest-point steps', 'k-label'),
      line(nx, keyY + 18, nx + 24, keyY + 18, { cls: 'k-guide' }), T(nx + 32, keyY + 22, 'flat through w', 'k-label'),
      line(nx, keyY + 40, nx + 24, keyY + 40, { cls: 'l30-bnd' }), T(nx + 32, keyY + 44, 'boundary ⟨w, x⟩ = 0', 'k-label'));
    const end = ph ? [nx, ny + 164] : [nx, 262];
    return [
      path(poly(hull.map(XY)) + 'Z', { cls: 'l30-hull' }),
      g(dim(5.0), others.map(u => junk(...XY(u)))),
      circle(P.X(0), P.Y(0), 3, { cls: 'l30-origin' }), T(P.X(0) - 10, P.Y(0) + 12, '0', 'k-tick', 'end'),
      keptPts.map(u => junk(...XY(u))),
      step(1, 'the nearest-point steps start at (1, 2) and zigzag', path(poly(pathPts.slice(0, cut + 1)), { cls: 'l30-walk', pathLength: 1, anim: { k: 'draw', d: 0.2, len: 1.2 } })),
      step(2, 'they close in on w on the edge between (2, −1) and (−0.5, 2)', path(poly(pathPts.slice(cut)), { cls: 'l30-walk', pathLength: 1, anim: { k: 'draw', d: 1.4, len: 1.4 } }),
        g(fadeIn(2.8), circle(P.X(wx), P.Y(wy), 5, { cls: 'l30-w' }), notes)),
      step(3, 'the flat through w, every point on its far side, and the boundary through the origin',
        g(fadeIn(3.8), line(...XY(flat(-0.12)), ...XY(flat(1.12)), { cls: 'k-guide' }), line(...XY(bnd(-1.55)), ...XY(bnd(1.55)), { cls: 'l30-bnd' }), key)),
      step(4, 'the other four fade; the two kept points alone give the same w',
        g(fadeIn(5.2), line(...XY(keptPts[0]), ...XY(keptPts[1]), { cls: 'l30-seg' }), keptPts.map(u => ring(...XY(u))),
          T(end[0], end[1], 'rebuilt from the 2 ringed', 'k-label'), T(end[0], end[1] + 22, 'points alone: the same w', 'k-num-ok'))),
      T(P.X(-0.5) - 6, P.Y(2) - 16, '(−0.5, 2)', 'k-tick', 'start'),
      T(P.X(2) + 12, P.Y(-1) + 4, '(2, −1)', 'k-tick', 'start'),
      T(P.X(1), P.Y(2) - 14, '(1, 2)', 'k-tick', 'middle'),
    ];
  };

  const C = DATA.caratheodory;
  const cara = L => {
    const ph = L.phone;
    const s = ph ? 100 : 100, ox = ph ? 60 : 72, oy = ph ? 236 : 248;
    const XY = ([a, b]) => [ox + a * s, oy - b * s];
    const R = 30, rad = w => R * Math.sqrt(w);
    const sq = [[0, 0], [2, 0], [2, 2], [0, 2]].map(XY);
    const names = [1, 2, 3, 4].map(n => ['p', { sub: String(n) }]);
    const lab = (i) => { const [x, y] = XY(C.P[i]); const [a, b] = C.P[i]; return rich(x + (a ? 22 : -22), y + (b ? -18 : 28), names[i], 'k-label', a ? 'start' : 'end'); };
    const tx = ph ? 16 : 340, ty = ph ? 312 : 64, cw = ph ? 54 : 48, c0 = ph ? 100 : 96;
    const row = (label, vals, y, cls) => g({}, T(tx, y, label, 'k-label'), vals.map((v, i) => (Array.isArray(v) ? rich(tx + c0 + i * cw, y, v, cls, 'middle') : T(tx + c0 + i * cw, y, v, cls, 'middle'))));
    const drop = [0, 3], grow = [1, 2];
    return [
      path(poly(sq) + 'Z', { cls: 'l30-sqr' }),
      C.P.map(p => circle(...XY(p), rad(0.25), { cls: 'l30-ghost' })),
      g({}, C.P.map((_, i) => lab(i))),
      row('', names, ty, 'k-tick'),
      row('before', ['1/4', '1/4', '1/4', '1/4'], ty + 26, 'k-num'),
      step(1, 'the direction mu = (1, −1, −1, 1): it moves no point and adds to 0', g(fadeIn(0.2), row('μ', ['1', '−1', '−1', '1'], ty + 52, 'k-num'))),
      step(2, 'weights slide along mu until two corners reach 0 at tau = 1/4',
        g({}, drop.map(i => g(dim(1.4), circle(...XY(C.P[i]), rad(0.25), { cls: 'l30-wt', style: 'opacity:0' })))),
        g({}, grow.map(i => { const [x, y] = XY(C.P[i]); return circle(x, y, rad(0.5), { cls: 'l30-wt', style: `transform-origin:${x}px ${y}px`, anim: { k: 'scale', d: 1.4, len: 1, sx: 0.71, sy: 0.71 } }); }))),
      step(3, 'two corners with weight 1/2 each, the diagonal, and the same centre',
        g(fadeIn(2.8), line(...XY([2, 0]), ...XY([0, 2]), { cls: 'l30-seg' }),
          row('after', C.after, ty + 78, 'k-num-accent'), T(tx, ty + 102, `step size τ = ${C.tau}`, 'k-label'))),
      circle(...XY(C.centre), 4, { cls: 'l30-origin' }),
      T(XY(C.centre)[0] - 12, XY(C.centre)[1] + 22, 'centre (1, 1)', 'k-label', 'end'),
      T(tx, ty + 136, 'dot area = weight', 'k-tick'),
      T(tx, ty + 158, 'dashed ring = weight before', 'k-tick'),
      T(tx, ty + 180, 'the centre never moves', 'k-label'),
    ];
  };

  const F = DATA.lift;
  const lift = L => {
    const ph = L.phone, sl = L.slug;
    const [c0, c1, c2] = F.c_full;
    const kept = new Set(F.kept);
    const A1 = ph ? { x0: 20, x1: 300, y: 92 } : { x0: 24, x1: 248, y: 196 };
    const X1 = v => A1.x0 + (v + 1) / 2 * (A1.x1 - A1.x0);
    const P = ph ? k.plot({ x: 48, y: 228, w: 240, h: 200, xs: [-1, 1], ys: [0, 1] }) : k.plot({ x: 344, y: 36, w: 232, h: 228, xs: [-1, 1], ys: [0, 1] });
    const [ra, rb] = F.roots;
    const left = g({},
      rect(X1(ra), A1.y - 22, X1(rb) - X1(ra), 44, { cls: 'l30-band' }),
      T((X1(ra) + X1(rb)) / 2, A1.y - 30, 'junk band', 'k-label', 'middle'),
      line(A1.x0, A1.y, A1.x1, A1.y, { cls: 'k-axis' }),
      F.S.map(([x, y]) => dotFor(y, X1(x), A1.y, 4.5)),
      F.S.filter(([x]) => kept.has(x)).map(([x]) => ring(X1(x), A1.y)),
      [-1, 0, 1].map(v => T(X1(v), A1.y + 32, k.fmt(v, 0), 'k-tick', 'middle')),
      T(A1.x1, A1.y + 52, 'capitals score, centred', 'k-tick', 'end'));
    const lineY = x => -(c0 + c1 * x) / c2;
    const right = g({},
      k.axes(P, { frame: true, zero: false, xTicks: [[-1, '−1'], [0, '0'], [1, '1']], yTicks: [[0, '0'], [0.5, '0.5'], [1, '1']] }),
      T(P.x1, P.y1 + 36, 'x', 'k-tick', 'end'), rich(P.x0, P.y0 - 8, ['x', { sup: '2' }], 'k-tick'),
      k.curve(P, x => x * x, { cls: 'k-curve-soft', from: -1, to: 1 }),
      line(P.X(-1), P.Y(lineY(-1)), P.X(1), P.Y(lineY(1)), { cls: 'l30-sep' }),
      F.S.map(([x, y]) => dotFor(y, P.X(x), P.Y(x * x), 4.5)),
      F.S.filter(([x]) => kept.has(x)).map(([x]) => ring(P.X(x), P.Y(x * x))));
    const arr = ph ? arrow(sl, [[160, A1.y + 64], [160, P.y0 - 16]]) : arrow(sl, [[260, 196], [300, 196]]);
    const lt = ph ? rich(172, A1.y + 88, ['lift x to (x, x', { sup: '2' }, ')'], 'k-label') : T(280, 178, 'lift', 'k-label', 'middle');
    const foot = ph ? [T(16, P.y1 + 62, 'the solid line: a polynomial rule', 'k-label'), T(16, P.y1 + 82, 'is a halfspace after the lift', 'k-label'), T(16, P.y1 + 104, 'ringed: the 3 kept examples', 'k-tick')]
      : [T(24, 328, 'the solid line: a polynomial rule is a halfspace after the lift', 'k-label'), T(24, 350, 'ringed: the 3 kept examples', 'k-tick')];
    const lg = ph ? [junk(20, 20, 4.5), T(30, 24, 'junk', 'k-label'), keep(86, 20, 4.5), T(96, 24, 'keep', 'k-label')]
      : [junk(28, 24, 4.5), T(38, 28, 'junk', 'k-label'), keep(94, 24, 4.5), T(104, 28, 'keep', 'k-label')];
    return [left, right, arr, lt, foot, lg];
  };

  const R = DATA.replay;
  const shapes = ['disc', 'ring', 'square', 'triangle', 'diamond'];
  const shapeOf = i => shapes[R.distinct.indexOf(i)];
  const mark = (kind, x, y, r = 5) => {
    if (kind === 'disc') return circle(x, y, r, { cls: 'l30-m-fill' });
    if (kind === 'ring') return circle(x, y, r, { cls: 'l30-m-open' });
    if (kind === 'square') return rect(x - r + 0.5, y - r + 0.5, 2 * r - 1, 2 * r - 1, { cls: 'l30-m-fill' });
    if (kind === 'triangle') return path(`M${r2(x)} ${r2(y - r - 1)}L${r2(x + r + 1)} ${r2(y + r)}L${r2(x - r - 1)} ${r2(y + r)}Z`, { cls: 'l30-m-open' });
    return path(`M${r2(x)} ${r2(y - r - 1)}L${r2(x + r + 1)} ${r2(y)}L${r2(x)} ${r2(y + r + 1)}L${r2(x - r - 1)} ${r2(y)}Z`, { cls: 'l30-m-fill' });
  };
  const replay = L => {
    const ph = L.phone, sl = L.slug;
    const sw = 26, perRow = ph ? 11 : 21, tx0 = ph ? 17 : 27, ty0 = 44;
    const slot = t => [tx0 + (t % perRow) * sw, ty0 + Math.floor(t / perRow) * 56];
    const slotG = t => { const [x, y] = slot(t); return g({}, mark(shapeOf(R.I[t]), x + sw / 2, y, 5), T(x + sw / 2, y + 24, String(R.I[t]), 'k-num', 'middle')); };
    const s = ph ? 84 : 88;
    const ox = ph ? 60 : 96, oy = ph ? 400 : 346;
    const XY = ([a, b]) => [ox + a * s, oy - b * s];
    const chunks = [[0, 5], [5, 10], [10, 15], [15, 21]];
    const joints = ([a, b]) => R.I.slice(a, b).map((i, t) => mark(shapeOf(i), ...XY(R.W[a + t + 1]), 4));
    const nx = ph ? 16 : 348, ny = ph ? 474 : 160;
    const wEnd = XY(R.W[R.W.length - 1]);
    return [
      T(ph ? 16 : 24, 18, ph ? 'positions kept, in update order' : 'positions kept by the Perceptron, in update order (21 updates)', 'k-tick'),
      line(ox - 20, oy, ox + 2.3 * s, oy, { cls: 'k-axis' }), line(ox, oy + 12, ox, oy - 2.8 * s, { cls: 'k-axis' }),
      circle(ox, oy, 3, { cls: 'l30-origin' }), T(ox - 8, oy + 16, '0', 'k-tick', 'end'),
      T(ph ? 16 : ox - 20, oy + 38, ph ? 'adding y x, update by update' : 'adding y x head to tail, update by update', 'k-tick'),
      chunks.map((c, n) => step(n + 1, `updates ${c[0] + 1} to ${c[1]}`,
        path(poly(R.W.slice(c[0], c[1] + 1).map(XY)), { cls: 'l30-walk2', pathLength: 1, anim: { k: 'draw', d: 0.2 + n * 1.2, len: 1 } }),
        g(fadeIn(0.2 + n * 1.2, 0.6), R.I.slice(c[0], c[1]).map((_, t) => slotG(c[0] + t)), joints(c)))),
      step(5, 'the final w, the list length and the replay check',
        g(fadeIn(5.2), arrow(sl, [[ox, oy], [wEnd[0] - 3, wEnd[1] + 5]], { tone: 'accent', cls: 'k-arrow spoke' }),
          T(wEnd[0] + 10, wEnd[1] + 4, 'w', 'k-name-accent')),
        g(fadeIn(5.6),
          rich(nx, ny, [`list length ${R.I.length} ≤ 1/γ`, { sup: '2' }, ` = ${R.bound}`], 'k-num'),
          T(nx, ny + 24, `${R.distinct.length} distinct positions`, 'k-num'),
          T(nx, ny + 48, `replay: ${R.mistakes} mistakes`, 'k-num-ok'))),
    ];
  };

  const css = [
    '.k-fig .l30-sub { font-size: var(--text-fig); }',
    '.k-fig .l30-junk { fill: var(--ink); }',
    '.k-fig .l30-keep { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l30-ring { fill: none; stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l30-faint { opacity: 0.16; }',
    '.k-fig .l30-ref { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 6 4; }',
    '.k-fig .l30-box { stroke: var(--ink); stroke-width: var(--line-mark); }',
    '.k-fig .l30-slot { fill: var(--paper-2); stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l30-rule { stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l30-big { font-family: var(--font-mono); font-size: var(--text-fig-name); fill: var(--ink); font-weight: var(--weight-medium); }',
    '.k-fig .l30-brk { stroke: var(--ink); stroke-width: var(--line-hair); }',
    '.k-fig .l30-marker { stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l30-cell { fill: var(--paper); stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l30-past { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l30-outline { fill: none; stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l30-thr { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l30-hull { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l30-origin { fill: var(--ink); }',
    '.k-fig .l30-walk { stroke: var(--ink-soft); stroke-width: var(--line-hair); fill: none; }',
    '.k-fig .l30-walk2 { stroke: var(--ink-soft); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l30-w { fill: var(--accent); }',
    '.k-fig .l30-bnd { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l30-seg { stroke: var(--ink); stroke-width: var(--line-mark); }',
    '.k-fig .l30-sqr { fill: none; stroke: var(--rule); stroke-width: var(--line-strong); }',
    '.k-fig .l30-ghost { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-hair); stroke-dasharray: 3 3; }',
    '.k-fig .l30-wt { fill: var(--ink); opacity: 0.85; }',
    '.k-fig .l30-band { fill: var(--paper-2); }',
    '.k-fig .l30-sep { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l30-m-fill { fill: var(--ink); }',
    '.k-fig .l30-m-open { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 30 · compression bounds', css, body: (kk, L) => body(L),
  });

  const ag = A;
  return [
    fig('compress-rebuild', [344, 576], 'Four slots, three messages, one box',
      'The eight examples in the square of capitals x1 by links x2, junk filled, keep hollow, with the tightest box dashed. Four slots on the side: fewest capitals, most capitals, fewest links, most links. A scan over capitals drops example 1 into the first slot and example 4 into the second; a scan over links drops example 1 into the third and example 2 into the fourth. Every example not in the list fades. A box drawn from the kept three lands exactly on the dashed box. The list (1, 4, 1, 2) has 3 distinct examples, and the rebuilt box makes 0 mistakes on all 8.',
      'Each end of each interval is set by one junk example. The box rebuilt from the list (1, 4, 1, 2) alone lands on the tightest box.',
      compressRebuild, 4),
    fig('variance', [312, 330], 'A quiet count and a loud one',
      `Mistake counts over 1,000 messages on an axis from 0 to 60. Bars: the count at error rate 0.02, centred at 20 with a spread of about 4.4 either way. A dashed bell: a worst-case quantity with the same mean and variance 250, spread about 16. A vertical marker at 35, 15 extra mistakes.`,
      'Both have mean 20. The mistake count at error rate 0.02 swings about 4.4 either way; the worst-case quantity swings about 16.',
      variance),
    fig('union-over-indices', [344, 520], 'Every list, one outline',
      `An 8 by 8 grid of cells for m = 8 and k = 2: each cell is one list (i1, i2) of positions, and each is bad with chance at most delta. An outline around the whole grid says some list is bad with chance at most m to the k times delta, 64 delta. Each new training sequence S1, S2, S3, S4 makes the learner pick a list: (2, 7), (5, 1), (8, 3) and (4, 4). Every pick lands inside the outline. A side note: for m = 10,000 and k = 4 there are 10 to the 16 lists, and the log of that is ${LI.log.toFixed(1)}.`,
      'Whatever list the learner picks after looking, it is one of the cells inside the outline. For ten thousand messages and lists of four, the log of the count is about 36.8.',
      union, 5),
    fig('agnostic-upgrade', [348, 448], 'Discard the mistakes, then compress',
      `Three rows of the same ${A.S.length} capitals scores, junk dots above the line and keep dots below. Row 1: an ERM threshold with its ${ag.erm_errors} mistakes crossed. Row 2: those ${ag.erm_errors} faded out, ${ag.clean} left, now realizable. Row 3: one kept example, number ${ag.kept}, ringed, and the threshold rebuilt from it, which makes the same ${ag.th_errors} mistakes as the ERM threshold.`,
      `The ERM threshold makes ${ag.erm_errors} mistakes. Without them the ${ag.clean} that remain are realizable, and the threshold rebuilt from one kept example makes the same ${ag.th_errors}.`,
      agnostic),
    fig('min-norm', [336, 500], 'The shortest vector rests on two points',
      'Six points u in the plane and their convex hull, with the origin outside it. Nearest-point steps start at (1, 2) and zigzag toward w, about (0.689, 0.574), on the edge between (2, −1) and (−0.5, 2), at distance 0.90 from the origin. A dashed flat through w, perpendicular to w, has every point on its far side; a solid boundary through the origin is perpendicular to w. The other four points fade, and the two kept points alone give the same w.',
      'The point of the hull nearest the origin sits on the edge between two of the six points. Those two alone give the same w.',
      minNorm, 4),
    fig('caratheodory', [300, 512], 'Four corners down to two',
      'A square with corners p1 = (0, 0), p2 = (2, 0), p3 = (0, 2), p4 = (2, 2), each with weight 1/4 drawn as dot area, and the centre (1, 1). The direction mu = (1, −1, −1, 1) is applied: the weights of p1 and p4 shrink to 0 at tau = 1/4 while p2 and p3 grow to 1/2. The diagonal from (2, 0) to (0, 2) remains, and the centre never moves.',
      'Sliding the weights along μ keeps the same point and the same total. At τ = 1/4 two corners drop out, and the centre is the midpoint of the diagonal.',
      cara, 3),
    fig('lift', [364, 548], 'A band becomes a line',
      `Left: eight centred capitals scores on a line, junk in a middle band from ${F.roots[0]} to ${F.roots[1]}, keep on both sides. Right: the same scores lifted to (x, x squared) on a parabola; a straight line separates the junk, below it, from the keep, above it. The three kept points, −0.68, 0.22 and 0.57, are ringed in both panels.`,
      'No threshold on the line picks out a middle band. After the lift to (x, x²) a straight line does, and the rule rebuilt from the three ringed points is p(x) = 0.034 − 0.016x − 0.148x².',
      lift),
    fig('replay', [400, 548], 'The Perceptron’s notebook',
      `A timeline of the ${R.I.length} Perceptron updates, each slot showing the position of the example it used: ${R.I.join(', ')}. The ${R.distinct.length} distinct positions ${R.distinct.join(', ')} each have their own marker shape. Below, the vectors y x are added head to tail, update by update, ending at the final w. Notes: list length ${R.I.length} at most 1 over gamma squared, ${R.bound}; replay: ${R.mistakes} mistakes.`,
      `The list keeps the position of every update, repeats included: ${R.I.length} entries from ${R.distinct.length} messages. Adding y x over the list rebuilds w, which makes no mistake.`,
      replay, 5),
  ];
};
