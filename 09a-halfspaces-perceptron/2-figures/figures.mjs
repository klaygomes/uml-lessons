export default k => {
  const { g, line, path, rect, circle, text, arrow, step, plot, cross } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(p => (typeof p === 'string' ? esc(p)
      : p.sub ? `<tspan class="l9-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
        : `<tspan class="l9-sub" baseline-shift="super">${esc(p.sup)}</tspan>`)).join('')}</text>`;
  const fade = (d, len = 0.8) => ({ k: 'in', d, len });
  const junk = (x, y) => circle(x, y, 5, { cls: 'l9-junk' });
  const keep = (x, y) => circle(x, y, 5, { cls: 'l9-keep' });
  const ring = (x, y, r = 10) => circle(x, y, r, { cls: 'l9-ring' });

  const corners = P => [[P.xs[0], P.ys[0]], [P.xs[1], P.ys[0]], [P.xs[1], P.ys[1]], [P.xs[0], P.ys[1]]];
  const toPx = (P, pts) => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${r2(P.X(a))} ${r2(P.Y(b))}`).join('') + 'Z';
  const clipPts = (pts, f) => {
    const out = [];
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length], fp = f(p), fq = f(q);
      if (fp >= 0) out.push(p);
      if (fp * fq < 0) { const t = fp / (fp - fq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    });
    return out;
  };
  const side = (P, f, cls = 'l9-side') => path(toPx(P, clipPts(corners(P), f)), { cls });
  const strip = (P, f, lo, hi, cls = 'l9-side') => path(toPx(P, clipPts(clipPts(corners(P), p => f(p) - lo), p => hi - f(p))), { cls });
  const cut = (P, f, cls = 'k-curve') => {
    const c = corners(P), hits = [];
    c.forEach((p, i) => {
      const q = c[(i + 1) % 4], fp = f(p), fq = f(q);
      if (fp === 0) hits.push(p);
      else if (fp * fq < 0) { const t = fp / (fp - fq); hits.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    });
    const [a, b] = hits;
    return line(P.X(a[0]), P.Y(a[1]), P.X(b[0]), P.Y(b[1]), { cls });
  };
  const lin = ([b, w1, w2]) => ([x1, x2]) => b + w1 * x1 + w2 * x2;
  const grid = (P, xt, yt) => [
    xt.map(v => line(P.X(v), P.y0, P.X(v), P.y1, { cls: 'k-grid' })),
    yt.map(v => line(P.x0, P.Y(v), P.x1, P.Y(v), { cls: 'k-grid' })),
    rect(P.x0, P.y0, P.w, P.h, { cls: 'k-frame', fill: 'none' }),
    xt.map(v => text(P.X(v), P.y1 + 18, String(v), { cls: 'k-tick' })),
    yt.map(v => text(P.x0 - 8, P.Y(v) + 4, String(v), { anchor: 'end', cls: 'k-tick' })),
  ];
  const sq = (P, xs, ys, x, y, s) => plot({ x, y, w: (xs[1] - xs[0]) * s, h: (ys[1] - ys[0]) * s, xs, ys });

  const MSG = [['A', 3, 0, 1], ['B', 2, 1, 1], ['C', 4, 2, 1], ['D', 1, 0, 1],
    ['E', 1, 2, -1], ['F', 0, 1, -1], ['G', 2, 3, -1], ['H', 0, 0, -1]];
  const messages = (P, at) => MSG.map(([n, a, b, y]) => {
    const x = P.X(a), yy = P.Y(b), [dx, dy, an] = at[n];
    return g({}, (y > 0 ? junk : keep)(x, yy), text(x + dx, yy + dy, n, { anchor: an, cls: 'k-num' }));
  });
  const keyRow = (x, y, a = 'junk, +1', b = 'keep, −1') => g({},
    junk(x + 6, y - 4), text(x + 18, y, a, { anchor: 'start', cls: 'k-label' }),
    keep(x + 106, y - 4), text(x + 118, y, b, { anchor: 'start', cls: 'k-label' }));
  const lineMark = (x, y, cls) => line(x, y - 4, x + 26, y - 4, { cls: `${cls} k-legend-line` });

  const counts = L => {
    const ph = L.phone;
    const xs = [-0.5, 4.5], ys = [-0.5, 3.5];
    const P = ph ? sq(null, xs, ys, 40, 40, 52) : sq(null, xs, ys, 56, 40, 56);
    const weighted = ([a, b]) => 2 * a - 2 * b - 1;
    const at = { A: [9, -7, 'start'], B: [9, 15, 'start'], C: [9, -7, 'start'], D: [9, 15, 'start'],
      E: [14, -9, 'start'], F: [-9, -7, 'end'], G: [14, -9, 'start'], H: [-9, -7, 'end'] };
    const tx = ph ? 16 : 364, ty = ph ? P.y1 + 72 : 96, mx = tx + 34;
    return [
      side(P, weighted),
      grid(P, [0, 1, 2, 3, 4], [0, 1, 2, 3]),
      rich(P.x1, P.y1 + 38, ['“free” count'], 'k-tick', 'end'),
      rich(P.x0, P.y0 - 14, ['“meeting” count'], 'k-tick', 'start'),
      line(P.X(0.5), P.y0, P.X(0.5), P.y1, { cls: 'k-curve-soft' }),
      cut(P, weighted),
      ring(P.X(1), P.Y(2)), ring(P.X(2), P.Y(3)),
      messages(P, at),
      keyRow(tx, ty),
      lineMark(tx, ty + 40, 'k-curve-soft'),
      text(mx, ty + 40, 'one word: “free” > 0.5', { anchor: 'start', cls: 'k-label' }),
      text(mx, ty + 60, 'wrong on E and G', { anchor: 'start', cls: 'k-num-accent' }),
      lineMark(tx, ty + 100, 'k-curve'),
      text(mx, ty + 100, 'both words vote', { anchor: 'start', cls: 'k-label' }),
      text(mx, ty + 120, 'no mistakes', { anchor: 'start', cls: 'k-num' }),
      text(mx, ty + 140, 'junk on the shaded side', { anchor: 'start', cls: 'k-label' }),
    ];
  };

  const halfspace = L => {
    const ph = L.phone, sl = L.slug;
    const xs = [-2, 3.5], ys = [-2.5, 2.5], s = 48;
    const panel = (ox, oy, b) => {
      const P = sq(null, xs, ys, ox, oy, s);
      const f = ([a, c]) => 2 * a - 2 * c + b;
      const O = [P.X(0), P.Y(0)], k = 9 / Math.SQRT2;
      const out = [
        side(P, f),
        rect(P.x0, P.y0, P.w, P.h, { cls: 'k-frame', fill: 'none' }),
        line(P.x0, O[1], P.x1, O[1], { cls: 'k-axis' }),
        line(O[0], P.y0, O[0], P.y1, { cls: 'k-axis' }),
        rich(P.x1 - 6, O[1] + 18, ['x', { sub: '1' }], 'k-tick', 'end'),
        rich(O[0] - 8, P.y0 + 16, ['x', { sub: '2' }], 'k-tick', 'end'),
        text(P.X(-1.9), P.Y(1.3), '−1: keep', { anchor: 'start', cls: 'k-num' }),
        text(P.X(3.4), P.Y(-1.0), '+1: junk', { anchor: 'end', cls: 'k-num' }),
      ];
      if (b !== 0) out.push(cut(P, ([a, c]) => 2 * a - 2 * c, 'k-curve-soft'));
      out.push(cut(P, f));
      if (b === 0) out.push(path(`M${r2(O[0] + k)} ${r2(O[1] + k)}L${r2(O[0] + 2 * k)} ${r2(O[1])}L${r2(O[0] + k)} ${r2(O[1] - k)}`, { cls: 'l9-thin' }));
      out.push(arrow(sl, [O, [P.X(2) - 4, P.Y(-2) - 4]], { cls: 'k-arrow l9-w spoke' }));
      out.push(text(P.X(2) + 2, P.Y(-2) + 20, 'w = (2, −2)', { cls: 'k-num' }));
      return { P, O, out };
    };
    const gap = ph ? 0 : 290, top = ph ? 336 : 0;
    const p1 = panel(ph ? 28 : 18, 52, 0), p2 = panel(ph ? 28 : 18 + gap, 52 + top, -1);
    const arc = (O, r, a0, a1) => {
      const pt = a => [O[0] + r * Math.cos(a * Math.PI / 180), O[1] - r * Math.sin(a * Math.PI / 180)];
      const [x0, y0] = pt(a0), [x1, y1] = pt(a1);
      return path(`M${r2(x0)} ${r2(y0)}A${r} ${r} 0 0 0 ${r2(x1)} ${r2(y1)}`, { cls: 'l9-arc' });
    };
    const { P, O } = p1;
    const A = [P.X(3), P.Y(0)], E = [P.X(1), P.Y(2)];
    const foot = [p2.P.X(0.25), p2.P.Y(-0.25)];
    const n1 = P.y1 + 26, n2 = p2.P.y1 + 26;
    return [
      p1.out, p2.out,
      line(O[0], O[1], E[0], E[1], { cls: 'k-guide' }),
      arc(O, 30, -45, 0), arc(O, 20, -45, 63.43),
      junk(A[0], A[1]), keep(E[0], E[1]),
      text(A[0] - 2, A[1] - 12, 'A', { cls: 'k-num' }),
      text(E[0] + 10, E[1] + 4, 'E', { anchor: 'start', cls: 'k-num' }),
      text(P.x0, 30, 'no bias term: b = 0', { anchor: 'start', cls: 'k-name' }),
      text(P.x0, n1, 'A is 45° from w: acute, so +1', { anchor: 'start', cls: 'k-label' }),
      text(P.x0, n1 + 18, 'E is 108° from w: obtuse, so −1', { anchor: 'start', cls: 'k-label' }),
      text(p2.P.x0, p2.P.y0 - 22, 'with a bias term: b = −1', { anchor: 'start', cls: 'k-name' }),
      arrow(sl, [p2.O, foot], { cls: 'k-arrow spoke', tone: 'accent' }),
      lineMark(p2.P.x0, n2, 'k-curve'),
      rich(p2.P.x0 + 34, n2, ['2x', { sub: '1' }, ' − 2x', { sub: '2' }, ' − 1 = 0'], 'k-label'),
      lineMark(p2.P.x0, n2 + 22, 'k-curve-soft'),
      text(p2.P.x0 + 34, n2 + 22, 'the line for b = 0', { anchor: 'start', cls: 'k-label' }),
      text(p2.P.x0, n2 + 44, 'b shifts it off the origin', { anchor: 'start', cls: 'k-num-accent' }),
    ];
  };

  const STEPS = [
    { w: [1, 3, 0], who: 'A', act: 'add A', wrong: 4, cls: 'l9-l1', tag: [-1 / 3, 'start'] },
    { w: [0, 2, -2], who: 'E', act: 'subtract E', wrong: 1, cls: 'l9-l2', tag: [3.5, 'end'] },
    { w: [-1, 2, -2], who: 'H', act: 'subtract H', wrong: 0, cls: 'k-curve', tag: [4.0, 'start'] },
  ];
  const wfmt = w => `(${w.map(v => (v < 0 ? '−' : '') + Math.abs(v)).join(', ')})`;

  const perceptron = L => {
    const ph = L.phone;
    const xs = [-1, 4.5], ys = [-0.8, 3.5];
    const P = ph ? sq(null, xs, ys, 30, 52, 51) : sq(null, xs, ys, 40, 52, 58);
    const at = { A: [0, 25, 'middle'], B: [9, 15, 'start'], C: [9, -7, 'start'], D: [9, 15, 'start'],
      E: [9, -7, 'start'], F: [9, -7, 'start'], G: [9, -7, 'start'], H: [0, 25, 'middle'] };
    const pos = Object.fromEntries(MSG.map(([n, a, b]) => [n, [P.X(a), P.Y(b)]]));
    const tx = ph ? 16 : 380, ty = ph ? P.y1 + 92 : 68, cw = ph ? 104 : 88, rh = 28;
    const row = (i, act, w, wrong, cls = 'k-num') => g({},
      text(tx, ty + i * rh, act, { anchor: 'start', cls: 'k-label' }),
      text(tx + cw, ty + i * rh, wfmt(w), { anchor: 'start', cls: 'k-num' }),
      text(ph ? 304 : 588, ty + i * rh, String(wrong), { anchor: 'end', cls }));
    const tagX = v => P.X(v) + (v < 0 ? 6 : v === 3.5 ? -4 : 4);
    return [
      grid(P, [0, 1, 2, 3, 4], [0, 1, 2, 3]),
      rich(P.x1, P.y1 + 38, ['“free” x', { sub: '1' }], 'k-tick', 'end'),
      rich(P.x0, P.y0 - 24, ['“meeting” x', { sub: '2' }], 'k-tick', 'start'),
      text(tx, ty - 30, 'update', { anchor: 'start', cls: 'k-tick' }),
      text(tx + cw, ty - 30, 'new w', { anchor: 'start', cls: 'k-tick' }),
      text(ph ? 304 : 588, ty - 30, 'wrong', { anchor: 'end', cls: 'k-tick' }),
      row(0, 'start', [0, 0, 0], 8),
      STEPS.map((s, i) => step(i + 1, `update ${i + 1}: ${s.act}, w becomes ${wfmt(s.w)}, ${s.wrong} messages wrong`,
        g({ anim: fade(0.3 + i * 1.4) },
          cut(P, lin(s.w), s.cls),
          text(tagX(s.tag[0]), P.y0 - 8, String(i + 1), { anchor: s.tag[1], cls: 'k-num' }),
          ring(...pos[s.who])),
        g({ anim: fade(0.7 + i * 1.4) },
          text(tx - 14, ty + (i + 1) * rh, String(i + 1), { anchor: 'start', cls: 'k-tick' }),
          row(i + 1, s.act, s.w, s.wrong, s.wrong === 0 ? 'k-num-ok' : 'k-num')))),
      messages(P, at),
      text(tx, ty + 4 * rh + 6, 'w: bias term, free, meeting', { anchor: 'start', cls: 'k-label' }),
      text(tx, ty + 4 * rh + 24, 'line number = update number', { anchor: 'start', cls: 'k-label' }),
      ring(tx + 8, ty + 4 * rh + 50, 8),
      text(tx + 24, ty + 4 * rh + 54, 'the message updated on', { anchor: 'start', cls: 'k-label' }),
      keyRow(tx, ty + 4 * rh + 80),
    ];
  };

  const PJ = [[0.95, 0.31], [0.62, 0.52], [0.30, 0.78], [0.78, -0.12]];
  const PK = [[-0.68, -0.48], [-0.15, -0.82], [-0.86, 0.12], [-0.40, -0.12]];
  const PTS = [...PJ.map(p => [p, 1]), ...PK.map(p => [p, -1])];
  const marginOf = deg => {
    const u = [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180)];
    let best = Infinity, who = null;
    PTS.forEach(([p, y]) => { const s = y * (u[0] * p[0] + u[1] * p[1]); if (s < best) { best = s; who = p; } });
    return { u, gamma: best, who };
  };
  const widest = (() => {
    let b = { gamma: -Infinity };
    for (let a = 0; a < 3600; a += 1) { const m = marginOf(a / 10); if (m.gamma > b.gamma) b = { ...m, deg: a / 10 }; }
    return b;
  })();

  const margin = L => {
    const ph = L.phone, sl = L.slug;
    const R = ph ? 104 : 100;
    const panel = (cx, cy, m, name, sub, bound) => {
      const P = plot({ x: cx - R * 1.2, y: cy - R * 1.2, w: R * 2.4, h: R * 2.4, xs: [-1.2, 1.2], ys: [-1.2, 1.2] });
      const f = ([a, b]) => m.u[0] * a + m.u[1] * b;
      const rad = [Math.cos(4.2), Math.sin(4.2)];
      const foot = [m.who[0] - f(m.who) * m.u[0], m.who[1] - f(m.who) * m.u[1]];
      const ut = [0.5 * m.u[0], 0.5 * m.u[1]];
      const top = cy - R * 1.2;
      return g({},
        rich(cx - R * 1.2, top - 30, name, 'k-name', 'start'),
        strip(P, f, -m.gamma, m.gamma),
        circle(cx, cy, R, { cls: 'l9-radius' }),
        cut(P, f),
        line(P.X(0), P.Y(0), P.X(rad[0]), P.Y(rad[1]), { cls: 'k-guide' }),
        text(P.X(rad[0] / 2) - 12, P.Y(rad[1] / 2) + 4, 'R', { cls: 'k-math', anchor: 'end' }),
        arrow(sl, [[P.X(0), P.Y(0)], [P.X(ut[0]), P.Y(ut[1])]], { cls: 'k-arrow l9-w spoke' }),
        rich(P.X(ut[0]) - 4 * m.u[1] + 4, P.Y(ut[1]) - 14, ['w'], 'k-math', 'start'),
        line(P.X(foot[0]), P.Y(foot[1]), P.X(m.who[0]), P.Y(m.who[1]), { cls: 'l9-gap' }),
        PTS.map(([p, y]) => (y > 0 ? junk : keep)(P.X(p[0]), P.Y(p[1]))),
        ring(P.X(m.who[0]), P.Y(m.who[1]), 9),
        rich(cx - R * 1.2, cy + R * 1.2 + 24, sub, 'k-label', 'start'),
        rich(cx - R * 1.2, cy + R * 1.2 + 44, bound, m === widest ? 'k-num' : 'k-num-accent', 'start'));
    };
    const narrow = marginOf(65);
    const cy1 = ph ? 196 : 186, cx1 = ph ? 160 : 150, cx2 = ph ? 160 : 450, cy2 = ph ? 196 + 370 : 186;
    const by = ph ? cy2 + R * 1.2 + 82 : cy1 + R * 1.2 + 82;
    return [
      panel(cx1, cy1, narrow, ['a separator'], ['margin γ: little room'], ['ceiling (R / γ)²: high']),
      panel(cx2, cy2, widest, ['the widest separator'], ['margin γ: the most room'], ['ceiling (R / γ)²: lowest']),
      ring(ph ? 24 : 32, by - 4, 8),
      text(ph ? 40 : 48, by, 'the closest message sets the margin', { anchor: 'start', cls: 'k-label' }),
      keyRow(ph ? 16 : 360, ph ? by + 26 : by),
      text(ph ? 16 : 24, by + (ph ? 54 : 30), 'schematic, drawn in the plane;', { anchor: 'start', cls: 'k-label' }),
      ph ? text(16, by + 74, 'R and the margins are measured', { anchor: 'start', cls: 'k-label' }) : '',
      text(ph ? 16 : 24, by + (ph ? 94 : 50), ph ? 'with the 1 included' : 'R and the margins are measured with the 1 included', { anchor: 'start', cls: 'k-label' }),
    ];
  };

  const squeeze = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 44, y: 44, w: 256, h: 220, xs: [0, 240], ys: [0, 240] })
                 : plot({ x: 60, y: 40, w: 420, h: 230, xs: [0, 240], ys: [0, 240] });
    const pts = f => Array.from({ length: 121 }, (_, i) => i * 2).filter(t => f(t) <= 240)
      .map((t, i) => `${i ? 'L' : 'M'}${r2(P.X(t))} ${r2(P.Y(f(t)))}`).join('');
    const ceil = t => 3 * Math.sqrt(21 * t);
    return [
      rect(P.x0, P.y0, P.w, P.h, { cls: 'k-frame', fill: 'none' }),
      [0, 100, 200].map(v => text(P.X(v), P.y1 + 18, String(v), { cls: 'k-tick' })),
      [100, 200].map(v => text(P.x0 - 8, P.Y(v) + 4, String(v), { anchor: 'end', cls: 'k-tick' })),
      text(P.x1, P.y1 + 38, 'updates T', { anchor: 'end', cls: 'k-tick' }),
      text(P.x0, P.y0 - 14, 'agreement with the good weights', { anchor: 'start', cls: 'k-tick' }),
      path(pts(t => t), { cls: 'k-curve' }),
      path(pts(ceil), { cls: 'k-curve-soft' }),
      line(P.X(189), P.Y(189), P.X(189), P.y1, { cls: 'k-guide' }),
      ring(P.X(189), P.Y(189), 8),
      text(P.X(189), P.y1 - 8, '189', { anchor: 'middle', cls: 'k-num-accent' }),
      text(P.X(ph ? 20 : 30), P.Y(ph ? 225 : 215), 'at most 3 × √(21T)', { anchor: 'start', cls: 'k-label' }),
      text(P.X(ph ? 110 : 100), P.Y(ph ? 62 : 70), 'at least T', { anchor: 'start', cls: 'k-num' }),
    ];
  };

  const stretch = L => {
    const ph = L.phone, sl = L.slug;
    const k = ph ? 50 : 70, ox = ph ? 24 : 110, oy = ph ? 214 : 250;
    const O = [ox, oy], T = [ox + 4 * k, oy], N = [ox + 2.8 * k, oy - 2 * k], S = [T[0], oy - Math.hypot(1.2, 2) * k];
    return [
      line(T[0], T[1], S[0], S[1], { cls: 'k-guide' }),
      line(O[0], O[1], S[0], S[1], { cls: 'k-guide' }),
      arrow(sl, [O, T], { cls: 'k-arrow l9-w spoke' }),
      arrow(sl, [T, N], { cls: 'k-arrow spoke', tone: 'accent' }),
      arrow(sl, [O, N], { cls: 'k-arrow l9-w spoke' }),
      text((O[0] + T[0]) / 2, oy + 22, 'old weights', { cls: 'k-label' }),
      text(ox + 3.55 * k - 10, oy - 0.75 * k, 'what we add', { anchor: 'end', cls: 'k-num-accent' }),
      text(O[0] + 0.95 * k, oy - 1.4 * k, 'new weights', { anchor: 'middle', cls: 'k-label' }),
      text(S[0], S[1] - 12, 'sideways: the worst case', { anchor: ph ? 'end' : 'middle', cls: 'k-label' }),
    ];
  };

  const LABELINGS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const vc = L => {
    const ph = L.phone, sl = L.slug;
    const ts = ph ? 40 : 34, tw = 2.8 * ts;
    const tiles = LABELINGS.map(([y1, y2], i) => {
      const ox = (ph ? 30 : 24) + (i % 2) * (tw + (ph ? 44 : 28)), oy = 62 + Math.floor(i / 2) * (tw + 44);
      const P = plot({ x: ox, y: oy, w: tw, h: tw, xs: [-1.4, 1.4], ys: [-1.4, 1.4] });
      const f = ([a, b]) => y1 * a + y2 * b;
      const dot = (a, b, y) => (y > 0 ? junk : keep)(P.X(a), P.Y(b));
      return g({},
        rect(P.x0, P.y0, P.w, P.h, { cls: 'k-frame', fill: 'none' }),
        side(P, f),
        line(P.x0, P.Y(0), P.x1, P.Y(0), { cls: 'k-axis' }),
        line(P.X(0), P.y0, P.X(0), P.y1, { cls: 'k-axis' }),
        cut(P, f),
        arrow(sl, [[P.X(0), P.Y(0)], [P.X(y1 * 0.7), P.Y(y2 * 0.7)]], { cls: 'k-arrow l9-w spoke' }),
        dot(1, 0, y1), dot(0, 1, y2),
        text(P.x0 + tw / 2, P.y1 + 18, `w = (${y1 > 0 ? '1' : '−1'}, ${y2 > 0 ? '1' : '−1'})`, { cls: 'k-num' }));
    });
    const rx = ph ? 40 : 330, ry = ph ? 440 : 62, s = ph ? 112 : 112;
    const P = plot({ x: rx, y: ry, w: 2.2 * s, h: 2.0 * s, xs: [-0.4, 1.8], ys: [-0.4, 1.6] });
    const O = [P.X(0), P.Y(0)];
    const tip = (a, b) => [P.X(a), P.Y(b)];
    const ny = P.y1 + 26;
    return [
      rich(24, 30, ph ? ['e', { sub: '1' }, ' and e', { sub: '2' }, ': all 4 labelings'] : ['e', { sub: '1' }, ' = (1, 0) and e', { sub: '2' }, ' = (0, 1): all 4 labelings'], 'k-name', 'start'),
      tiles,
      rich(rx, ry - 32, ['three vectors in the plane'], 'k-name', 'start'),
      line(P.x0, O[1], P.x1, O[1], { cls: 'k-axis' }),
      line(O[0], P.y0, O[0], P.y1, { cls: 'k-axis' }),
      line(...tip(1, 0), ...tip(1, 1), { cls: 'k-guide' }),
      line(...tip(0, 1), ...tip(1, 1), { cls: 'k-guide' }),
      arrow(sl, [O, [P.X(1) - 7, P.Y(0)]], { cls: 'k-arrow l9-w spoke' }),
      arrow(sl, [O, [P.X(0), P.Y(1) + 7]], { cls: 'k-arrow l9-w spoke' }),
      arrow(sl, [O, [P.X(1) - 5, P.Y(1) + 5]], { cls: 'k-arrow l9-w spoke' }),
      junk(...tip(1, 0)), junk(...tip(0, 1)), keep(...tip(1, 1)),
      rich(P.X(1) + 10, P.Y(0) + 20, ['x', { sub: '1' }, ': +1'], 'k-num', 'start'),
      rich(P.X(0) + 10, P.Y(1) - 10, ['x', { sub: '2' }, ': +1'], 'k-num', 'start'),
      rich(P.X(1) + 12, P.Y(1) - 4, ['x', { sub: '3' }, ': −1?'], 'k-num-accent', 'start'),
      cross(P.X(1) + 22, P.Y(1) + 18),
      rich(rx, ny, ['x', { sub: '1' }, ' + x', { sub: '2' }, ' = x', { sub: '3' }, ': I = {1, 2}, J = {3}'], 'k-label', 'start'),
      rich(rx, ny + 22, ['⟨w, x', { sub: '3' }, '⟩ = ⟨w, x', { sub: '1' }, '⟩ + ⟨w, x', { sub: '2' }, '⟩'], 'k-label', 'start'),
      text(rx, ny + 44, '(+1, +1, −1) never happens', { anchor: 'start', cls: 'k-num-accent' }),
      keyRow(24, ph ? 376 : 62 + 2 * (tw + 44) + 4, '+1', '−1'),
    ];
  };

  const css = [
    '.k-fig .l9-sub { font-size: var(--text-fig); }',
    '.k-fig .l9-junk { fill: var(--ink); }',
    '.k-fig .l9-keep { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l9-ring { fill: none; stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l9-side { fill: var(--paper-2); }',
    '.k-fig .l9-side-key { fill: var(--paper-2); stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l9-thin { stroke: var(--ink-soft); stroke-width: var(--line-hair); fill: none; }',
    '.k-fig .l9-arc { stroke: var(--ink-soft); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l9-w { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l9-radius { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-hair); stroke-dasharray: 2 4; }',
    '.k-fig .l9-gap { stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l9-l1 { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 2 4; stroke-linecap: round; fill: none; }',
    '.k-fig .l9-l2 { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 7 5; fill: none; }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 9a · halfspaces and the Perceptron', css, body: (kk, L) => body(L),
  });

  return [
    fig('counts', [320, 450], 'One word is not enough',
      'The eight messages on a grid, the count of “free” across and the count of “meeting” up, junk filled and keep hollow, labelled A to H. A dashed vertical line, junk when “free” is above 0.5, the best single-feature rule, gets E and G wrong; they are circled. D and E share a “free” count of 1, and A and H share a “meeting” count of 0. A solid line, 2 free minus 2 meeting minus 1 equals 0, has the junk messages on its tinted side and the keep messages on the other: zero mistakes.',
      'The best single-feature rule still gets E and G wrong. The weighted rule 2 free − 2 meeting − 1 > 0 puts every junk message on one side of a slanted line and every keep message on the other.',
      counts),
    fig('halfspace', [370, 706], 'A line through the origin, then shifted',
      'Left: the weight vector w = (2, −2) from the origin and the line through the origin perpendicular to it. The side w points into is tinted and labelled +1, junk; the other side −1, keep. Message A at (3, 0) is 45 degrees from w, an acute angle, so it is +1; message E at (1, 2) is 108 degrees from w, an obtuse angle, so it is −1. Right: with the bias term b = −1 the line 2x1 − 2x2 − 1 = 0 is parallel to the old one, shifted off the origin in the direction of w.',
      'Without a bias term, the boundary is perpendicular to w, and the sign of the score says which side a message is on: an acute angle with w gives +1, an obtuse one −1. A bias term moves the same line off the origin without turning it.',
      halfspace),
    fig('perceptron', [364, 586], 'Three updates',
      'The eight messages on the grid. Each update draws the line where the new weights score zero and circles the message it used. Update 1 adds A, giving w = (1, 3, 0), a vertical line at x1 = −1/3, with 4 messages wrong. Update 2 subtracts E, giving (0, 2, −2), the line x2 = x1, with 1 wrong. Update 3 subtracts H, giving (−1, 2, −2), the line x2 = x1 − 1/2, with 0 wrong.',
      'Each update adds a junk message to w or subtracts a keep message, and the line turns and shifts. After A, E and H, nothing is wrong: the weights are the hand-made rule 2 free − 2 meeting − 1.',
      perceptron, 3),
    fig('squeeze', [320, 310], 'The line catches the square root',
      'Two quantities against the number of updates T. The agreement of the weights with the good weights must be at least T, a straight line. It can be at most 3 times the square root of 21 T, a curve that bends over. They cross at T = 189, so there can be no more than 189 updates.',
      'The agreement must be at least T and can be at most 3 × √(21T). Past 189 updates it would have to be both, so update 190 never happens.',
      squeeze),
    fig('stretch', [300, 250], 'A mistake cannot stretch the weights much',
      'Schematic. The old weights are an arrow. The arrow we add starts at its tip and leans back, against the old weights, so the new weights are short. Dashed: the worst a mistake allows, adding straight sideways, where the new squared length is the old one plus the added one.',
      'On a mistake the added arrow leans back, or at worst stands at a right angle. Then the new squared length is at most the two squared lengths added.',
      stretch),
    fig('margin', [456, 890], 'Radius and margin',
      'A schematic on made-up points, in the plane: eight messages inside a dashed circle of radius R around the origin, junk on one side and keep on the other. Left: a separator whose band, of half-width the margin gamma, is narrow because one message sits close to the line; its ceiling, (R over gamma) squared, is high. Right: the widest separator, whose band is widest, so its ceiling is the lowest.',
      'The radius R is fixed by the mail. The wider the empty band around your line, the lower the ceiling it gives.',
      margin),
    fig('vc', [384, 752], 'Two points shattered, three not',
      'Left: e1 and e2 in the plane, with the four labelings (+1, +1), (+1, −1), (−1, +1), (−1, −1), each realized by the homogeneous halfspace with w equal to the labels; filled points are +1, hollow points −1, and the tinted side is +1. Right: the vectors x1 = e1, x2 = e2 and x3 = (1, 1) satisfy x1 + x2 = x3, so I = {1, 2} and J = {3}. The score of x3 is the sum of the other two scores, so the labeling (+1, +1, −1) is impossible: it is crossed out.',
      'w = (y₁, y₂) realizes every labeling of e₁ and e₂. Three vectors in the plane are always dependent: here x₁ + x₂ = x₃, so two positive scores force a positive third, and (+1, +1, −1) never happens.',
      vc),
  ];
};
