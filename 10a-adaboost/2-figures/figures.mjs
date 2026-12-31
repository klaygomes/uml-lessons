export default k => {
  const { g, line, path, rect, circle, text, arrow, step, plot, box, curve } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(p => (typeof p === 'string' ? esc(p)
      : p.sub ? `<tspan class="l10a-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
        : `<tspan class="l10a-sub" baseline-shift="super">${esc(p.sup)}</tspan>`)).join('')}</text>`;
  const fade = (d, len = 0.8) => ({ k: 'in', d, len });
  const junk = (x, y, r = 5) => circle(x, y, r, { cls: 'l10a-junk' });
  const keep = (x, y, r = 5) => circle(x, y, r, { cls: 'l10a-keep' });
  const ring = (x, y, r = 10) => circle(x, y, r, { cls: 'l10a-ring' });
  const sq = (xs, ys, x, y, s) => plot({ x, y, w: (xs[1] - xs[0]) * s, h: (ys[1] - ys[0]) * s, xs, ys });
  const poly = (P, pts, cls) => path(pts.map(([a, b], i) => `${i ? 'L' : 'M'}${r2(P.X(a))} ${r2(P.Y(b))}`).join('') + 'Z', { cls });
  const lineMark = (x, y, cls) => line(x, y - 4, x + 26, y - 4, { cls: `${cls} k-legend-line` });
  const keyRow = (x, y, gap = 106) => g({},
    junk(x + 6, y - 4), text(x + 18, y, 'junk, +1', { anchor: 'start', cls: 'k-label' }),
    keep(x + gap + 6, y - 4), text(x + gap + 18, y, 'keep, −1', { anchor: 'start', cls: 'k-label' }));

  const MSG = [[1, 0, 0], [2, 0, 1], [3, 0, 3], [4, 1, 1], [5, 2, 0], [6, 1, 4], [7, 2, 4], [8, 3, 4], [9, 4, 0], [10, 4, 1]];
  const isJunk = n => n >= 6;
  const grid = (P, ticks = true) => [
    [0, 1, 2, 3, 4].map(v => line(P.X(v), P.y0, P.X(v), P.y1, { cls: 'k-grid' })),
    [0, 1, 2, 3, 4].map(v => line(P.x0, P.Y(v), P.x1, P.Y(v), { cls: 'k-grid' })),
    rect(P.x0, P.y0, P.w, P.h, { cls: 'k-frame', fill: 'none' }),
    ticks ? [0, 1, 2, 3, 4].map(v => text(P.X(v), P.y1 + 18, String(v), { cls: 'k-tick' })) : '',
    ticks ? [0, 1, 2, 3, 4].map(v => text(P.x0 - 8, P.Y(v) + 4, String(v), { anchor: 'end', cls: 'k-tick' })) : '',
  ];

  const stump = L => {
    const ph = L.phone, sl = L.slug;
    const P = ph ? sq([-0.5, 4.5], [-0.5, 4.5], 44, 40, 50) : sq([-0.5, 4.5], [-0.5, 4.5], 52, 40, 52);
    const ringed = [4, 5];
    const dots = MSG.map(([n, a, b]) => {
      const x = P.X(a), y = P.Y(b), off = ringed.includes(n) ? 13 : 9;
      return g({}, (isJunk(n) ? junk : keep)(x, y), text(x + off, y - 8, String(n), { anchor: 'start', cls: 'k-num' }));
    });
    const tx = ph ? 24 : 352, ty = ph ? P.y1 + 66 : 46;
    const bx = ph ? 90 : 392, bw = 140;
    const yx = bx + 30, nx = bx + bw - 30;
    const ky = ty + 160;
    return [
      rect(P.X(0.5), P.y0, P.x1 - P.X(0.5), P.h, { cls: 'l10a-side' }),
      grid(P),
      text(P.x1, P.y1 + 38, '“free” count', { anchor: 'end', cls: 'k-tick' }),
      text(P.x0, P.y0 - 14, '“click” count', { anchor: 'start', cls: 'k-tick' }),
      line(P.X(0.5), P.y0, P.X(0.5), P.y1, { cls: 'k-curve' }),
      ringed.map(n => ring(P.X(MSG[n - 1][1]), P.Y(MSG[n - 1][2]))),
      dots,
      text(tx, ty, 'the same stump as a test', { anchor: 'start', cls: 'k-name' }),
      box(bx, ty + 16, bw, 36, { name: 'free > 0.5 ?' }),
      arrow(sl, [[yx, ty + 52], [yx, ty + 90]]),
      arrow(sl, [[nx, ty + 52], [nx, ty + 90]]),
      text(yx - 8, ty + 76, 'yes', { anchor: 'end', cls: 'k-label' }),
      text(nx + 8, ty + 76, 'no', { anchor: 'start', cls: 'k-label' }),
      box(yx - 36, ty + 92, 72, 32, { name: 'junk' }),
      box(nx - 36, ty + 92, 72, 32, { name: 'keep' }),
      keyRow(tx, ky),
      lineMark(tx, ky + 30, 'k-curve'),
      text(tx + 34, ky + 30, 'the stump: free = 0.5', { anchor: 'start', cls: 'k-label' }),
      rect(tx, ky + 48, 26, 14, { cls: 'l10a-side-key' }),
      text(tx + 34, ky + 60, 'where it says junk', { anchor: 'start', cls: 'k-label' }),
      ring(tx + 13, ky + 86, 8),
      text(tx + 34, ky + 90, 'its 2 mistakes: 4 and 5', { anchor: 'start', cls: 'k-num-accent' }),
    ];
  };

  const messages = L => {
    const ph = L.phone;
    const P = ph ? sq([-0.5, 4.5], [-0.5, 4.5], 44, 40, 50) : sq([-0.5, 4.5], [-0.5, 4.5], 52, 40, 52);
    const tx = ph ? 24 : 352, ty = ph ? P.y1 + 66 : 130;
    return [
      grid(P),
      text(P.x1, P.y1 + 38, '“free” count', { anchor: 'end', cls: 'k-tick' }),
      text(P.x0, P.y0 - 14, '“click” count', { anchor: 'start', cls: 'k-tick' }),
      MSG.map(([n, a, b]) => g({}, (isJunk(n) ? junk : keep)(P.X(a), P.Y(b)), text(P.X(a) + 9, P.Y(b) - 8, String(n), { anchor: 'start', cls: 'k-num' }))),
      keyRow(tx, ty),
    ];
  };

  const weak = L => {
    const ph = L.phone, sl = L.slug;
    const P = ph ? plot({ x: 24, y: 0, w: 272, h: 10, xs: [0, 0.6], ys: [0, 1] }) : plot({ x: 40, y: 0, w: 520, h: 10, xs: [0, 0.6], ys: [0, 1] });
    const eps = 0.05, half = 0.5, weakAt = 0.375;
    const rowS = ph ? 70 : 56, rowW = ph ? 172 : 136, ax = ph ? 226 : 190, bh = 16;
    const bar = (y, to) => rect(P.X(0), y - bh / 2, P.X(to) - P.X(0), bh, { cls: 'l10a-reach' });
    const lab1 = ph ? ['strong learner: true risk at most', 'any ε you name, with probability ≥ 1 − δ'] : ['strong learner: true risk at most any ε you name, with probability ≥ 1 − δ'];
    const lab2 = ph ? ['weak learner: true risk at most', '1/2 − γ, with probability ≥ 1 − δ'] : ['weak learner: true risk at most 1/2 − γ, with probability ≥ 1 − δ'];
    const head = (y, lines) => lines.map((s, i) => text(P.x0, y - 18 - (lines.length - 1 - i) * 18, s, { anchor: 'start', cls: 'k-label' }));
    return [
      line(P.X(half), rowW - 15, P.X(half), ax, { cls: 'k-guide' }),
      line(P.X(weakAt), rowW + bh / 2, P.X(weakAt), ax, { cls: 'k-guide' }),
      head(rowS, lab1),
      bar(rowS, eps),
      line(P.X(eps), rowS - 14, P.X(eps), rowS + 14, { cls: 'k-curve' }),
      text(P.X(eps) + 8, rowS + 5, 'ε', { anchor: 'start', cls: 'k-math' }),
      arrow(sl, [[P.X(eps) + 70, rowS], [P.X(eps) + 26, rowS]]),
      text(P.X(eps) + 78, rowS + 4, 'as small as you like', { anchor: 'start', cls: 'k-label' }),
      head(rowW, lab2),
      bar(rowW, weakAt),
      line(P.X(weakAt), rowW - 10, P.X(half), rowW - 10, { cls: 'l10a-edge' }),
      line(P.X(weakAt), rowW - 15, P.X(weakAt), rowW - 5, { cls: 'l10a-edge' }),
      line(P.X(half), rowW - 15, P.X(half), rowW - 5, { cls: 'l10a-edge' }),
      text((P.X(weakAt) + P.X(half)) / 2, rowW + 16, 'edge γ', { cls: 'k-num-accent' }),
      line(P.x0, ax, P.x1, ax, { cls: 'k-axis' }),
      [[0, '0'], [weakAt, '1/2 − γ'], [half, '1/2']].map(([v, s]) => [line(P.X(v), ax, P.X(v), ax + 5, { cls: 'k-axis' }), text(P.X(v), ax + 20, s, { cls: 'k-tick' })]),
      text(P.X(half), ax + 38, 'a coin', { cls: 'k-tick' }),
      text(P.x1, ax + 58, 'true risk', { anchor: 'end', cls: 'k-tick' }),
      text(P.x0, ax + 88, ph ? 'the team’s stump, on the mail' : 'the team’s stump, on the mail as it is: 0.375', { anchor: 'start', cls: 'k-note' }),
      ph ? text(P.x0, ax + 110, 'as it is: 0.375', { anchor: 'start', cls: 'k-note' }) : '',
    ];
  };

  const threePiece = L => {
    const ph = L.phone, sl = L.slug;
    const x0 = ph ? 20 : 24, x1 = ph ? 300 : 310, t1 = ph ? 110 : 124, t2 = ph ? 206 : 222;
    const W = [0.25, 0.45, 0.30], scale = 240, base = 160;
    const mids = [(x0 + t1) / 2, (t1 + t2) / 2, (t2 + x1) / 2];
    const third = base - scale / 3;
    const ly = base + 34;
    const rowGap = ph ? 96 : 56, r0 = ly + 118;
    const hatch = (a, b, y) => rect(a, y - 7, b - a, 14, { cls: 'l10a-hatch', fill: `url(#${sl}-hatch)` });
    const segLab = (a, b, y, s) => text((a + b) / 2, y - 12, s, { cls: 'k-num' });
    const near = x0 + 14, below = t1 - 14;
    const rows = [
      { th: t2, ths: ['θ', { sub: '2' }], left: '−b', right: '+b', bad: [[x0, t1]], f: ['b · sign(x − θ', { sub: '2' }, ')'], w: 'wrong on the left piece' },
      { th: near, ths: ['θ'], left: '', right: '+b', bad: [[x0, near], [t1, t2]], f: ['b · sign(x − θ), θ far left'], w: 'wrong on the middle piece + sliver' },
      { th: below, ths: ['θ'], left: '+b', right: '−b', bad: [[below, t1], [t2, x1]], f: ['−b · sign(x − θ), θ just below θ', { sub: '1' }], w: 'wrong on the right piece + sliver' },
    ];
    const tx = ph ? x0 : 330;
    return [
      text(x0, 24, 'chance a point lands in each piece', { anchor: 'start', cls: 'k-tick' }),
      line(x0, third, x1, third, { cls: 'k-guide' }),
      text(x0, third - 6, '1/3', { anchor: 'start', cls: 'k-tick' }),
      W.map((w, i) => [rect(mids[i] - 22, base - w * scale, 44, w * scale, { cls: i === 0 ? 'l10a-bar-light' : 'l10a-bar' }),
        text(mids[i] + 28, base - w * scale + 14, w.toFixed(2), { anchor: 'start', cls: i === 0 ? 'k-num-accent' : 'k-num' })]),
      line(x0, base, x1, base, { cls: 'k-axis' }),
      line(x0, ly, x1, ly, { cls: 'k-line' }),
      [t1, t2].map(t => line(t, ly - 8, t, ly + 8, { cls: 'k-line' })),
      rich(t1, ly + 24, ['θ', { sub: '1' }], 'k-tick', 'middle'),
      rich(t2, ly + 24, ['θ', { sub: '2' }], 'k-tick', 'middle'),
      ['+b', '−b', '+b'].map((s, i) => text(mids[i], ly - 12, s, { cls: 'k-num' })),
      ['left piece', 'middle piece', 'right piece'].map((s, i) => text(mids[i], ly + 46, s, { cls: 'k-label' })),
      text(x0, r0 - 48, 'three stumps, one per piece', { anchor: 'start', cls: 'k-name' }),
      rows.map((r, i) => {
        const y = r0 + i * rowGap;
        return g({},
          r.bad.map(([a, b]) => hatch(a, b, y)),
          line(x0, y, x1, y, { cls: 'k-line' }),
          line(r.th, y - 8, r.th, y + 8, { cls: 'k-line' }),
          rich(r.th, y + 22, r.ths, 'k-tick', 'middle'),
          r.left ? segLab(x0, r.th, y, r.left) : '',
          segLab(r.th, x1, y, r.right),
          rich(tx, ph ? y + 42 : y - 6, r.f, 'k-label', 'start'),
          text(tx, ph ? y + 60 : y + 12, r.w, { anchor: 'start', cls: 'k-label' }));
      }),
      rect(x0, r0 + 3 * rowGap - 12, 26, 14, { cls: 'l10a-hatch', fill: `url(#${sl}-hatch)` }),
      ph ? [text(x0 + 34, r0 + 3 * rowGap, 'where the stump and the', { anchor: 'start', cls: 'k-label' }),
        text(x0 + 34, r0 + 3 * rowGap + 18, 'three-piece hypothesis disagree', { anchor: 'start', cls: 'k-label' })]
        : text(x0 + 34, r0 + 3 * rowGap, 'where the stump and the three-piece hypothesis disagree', { anchor: 'start', cls: 'k-label' }),
      text(x0, r0 + 3 * rowGap + (ph ? 48 : 30), 'a sliver can be made as thin as you like', { anchor: 'start', cls: 'k-note' }),
    ];
  };

  const desk = L => {
    const ph = L.phone, sl = L.slug;
    const x0 = ph ? 16 : 40, x1 = ph ? 304 : 560, X = h => x0 + (x1 - x0) * h / 24;
    const cuts = [0, 8, 19, 24], truth = ['junk', 'keep', 'junk'], mass = ['0.40', '0.35', '0.25'];
    const mid = i => (X(cuts[i]) + X(cuts[i + 1])) / 2;
    const piece = y => [line(x0, y, x1, y, { cls: 'k-line' }), [8, 19].map(h => line(X(h), y - 8, X(h), y + 8, { cls: 'k-line' }))];
    const rows = [
      { bad: 0, says: [[0, 19, 'keep'], [19, 24, 'junk']], at: 19, name: 'cut at closing time' },
      { bad: 2, says: [[0, 8, 'junk'], [8, 24, 'keep']], at: 8, name: 'cut at opening time' },
      { bad: 1, says: [[0, 24, 'junk']], at: null, name: 'cut before the first message: all junk' },
    ];
    const top = 66, r0 = 206, gap = 74;
    return [
      text(x0, 22, 'the truth, by hour sent', { anchor: 'start', cls: 'k-name' }),
      truth.map((s, i) => text(mid(i), top - 14, s, { cls: 'k-num' })),
      piece(top),
      [[0, '0'], [8, 'opens'], [19, 'closes'], [24, '24']].map(([h, s]) => text(X(h), top + 24, s, { cls: 'k-tick', anchor: h === 0 ? 'start' : h === 24 ? 'end' : 'middle' })),
      mass.map((s, i) => text(mid(i), top + 50, s, { cls: i === 2 ? 'k-num-accent' : 'k-num' })),
      text(x0, top + 74, 'share of the weight in each piece', { anchor: 'start', cls: 'k-tick' }),
      text(x0, r0 - 36, 'three stumps, one per piece', { anchor: 'start', cls: 'k-name' }),
      rows.map((r, i) => {
        const y = r0 + i * gap;
        return g({},
          rect(X(cuts[r.bad]), y - 7, X(cuts[r.bad + 1]) - X(cuts[r.bad]), 14, { cls: 'l10a-hatch', fill: `url(#${sl}-hatch)` }),
          piece(y),
          r.at === null ? '' : line(X(r.at), y - 16, X(r.at), y + 16, { cls: 'l10a-edge' }),
          r.says.map(([a, b, s]) => (ph && a === 19 ? text(x1, y - 20, `says ${s}`, { anchor: 'end', cls: 'k-num' }) : text((X(a) + X(b)) / 2, y - 12, `says ${s}`, { cls: 'k-num' }))),
          text(x0, y + 30, r.name, { anchor: 'start', cls: 'k-label' }));
      }),
      rect(x0, r0 + 3 * gap - 14, 26, 14, { cls: 'l10a-hatch', fill: `url(#${sl}-hatch)` }),
      text(x0 + 34, r0 + 3 * gap - 2, 'where that stump is wrong', { anchor: 'start', cls: 'k-label' }),
    ];
  };

  const SWEEP = {
    dots: [[0, -1, 1 / 16], [0, -1, 1 / 16], [0, -1, 1 / 16], [1, -1, 1 / 4], [1, 1, 1 / 16], [2, -1, 1 / 4], [2, 1, 1 / 16], [3, 1, 1 / 16], [4, 1, 1 / 16], [4, 1, 1 / 16]],
    th: [-1, 0.5, 1.5, 2.5, 3.5, 5],
    F: ['0.6875', '0.5', '0.3125', '0.125', '0.1875', '0.3125'],
    dF: ['−0.1875', '−0.1875', '−0.1875', '+0.0625', '+0.125'],
    best: 3,
  };
  const rad = w => 18 * Math.sqrt(w);

  const sweep = L => {
    const ph = L.phone;
    const out = [];
    const stacks = {};
    const placed = SWEEP.dots.map(([v, y, w]) => {
      const r = rad(w), k0 = stacks[v] || 0;
      stacks[v] = k0 + 2 * r + 4;
      return { v, y, r, off: k0 + r };
    });
    const dot = (x, y, p) => (p.y > 0 ? junk : keep)(x, y, p.r);
    const say = (t, i) => `threshold ${t}: F is ${SWEEP.F[i]}${i ? `, a change of ${SWEEP.dF[i - 1]}` : ''}`;
    if (!ph) {
      const P = plot({ x: 40, y: 0, w: 540, h: 10, xs: [-2, 5.6], ys: [0, 1] });
      const base = 132, mTop = 62, ty = 176, fy = 232, dy = 266;
      out.push(
        text(P.x0, 24, 'the ten messages sorted by “free”, round 2 weights', { anchor: 'start', cls: 'k-tick' }),
        line(P.x0, base, P.x1, base, { cls: 'k-axis' }),
        [0, 1, 2, 3, 4].map(v => text(P.X(v), base + 18, String(v), { cls: 'k-tick' })),
        text(P.x1, base + 18, '“free”', { anchor: 'end', cls: 'k-tick' }),
        placed.map(p => dot(P.X(p.v), base - 4 - p.off, p)),
        text(P.x0, ty, 'θ', { anchor: 'start', cls: 'k-tick' }),
        text(P.x0, fy - 26, 'F: weighted risk of “junk if free > θ”; circled: the smallest', { anchor: 'start', cls: 'k-tick' }),
        text(P.x0, fy, 'F', { anchor: 'start', cls: 'k-tick' }),
        text(P.x0, dy, 'step', { anchor: 'start', cls: 'k-tick' }),
        rich(P.x0, dy + 30, ['a step adds y', { sub: 'i' }, 'D', { sub: 'i' }, ' for each message the threshold passes'], 'k-tick', 'start'),
      );
      const marker = x => [line(x, mTop, x, base + 4, { cls: 'l10a-marker' }), text(x, mTop - 8, 'θ', { cls: 'k-label' })];
      SWEEP.th.forEach((t, i) => {
        const x = P.X(t);
        out.push(step(i + 1, say(t, i),
          g({ cls: 'k-ghost', anim: { k: 'flash', d: i, len: 1 } }, marker(x)),
          g({ anim: fade(i + 0.2) },
            text(x, ty, String(t).replace('-', '−'), { cls: 'k-num' }),
            text(x, fy, SWEEP.F[i], { cls: 'k-num' }),
            i ? text((x + P.X(SWEEP.th[i - 1])) / 2, dy, SWEEP.dF[i - 1], { cls: 'k-num' }) : '')));
      });
      const bx = P.X(SWEEP.th[SWEEP.best]);
      out.push(step(7, 'the smallest F, 0.125, at threshold 2.5',
        g({ anim: fade(6) }, marker(bx), rect(bx - 28, fy - 16, 56, 22, { cls: 'l10a-ring', rx: 11 }))));
      return out;
    }
    const P = plot({ x: 0, y: 96, w: 10, h: 408, xs: [0, 1], ys: [5.5, -1.5] });
    const left = 30, mx = 112, tx = 154, fx = 228, dx = 304;
    out.push(
      text(16, 24, 'the ten messages sorted by', { anchor: 'start', cls: 'k-tick' }),
      text(16, 42, '“free”, round 2 weights', { anchor: 'start', cls: 'k-tick' }),
      text(16, 74, '“free”', { anchor: 'start', cls: 'k-tick' }),
      text(tx, 74, 'θ', { anchor: 'end', cls: 'k-tick' }),
      text(fx, 74, 'F', { anchor: 'end', cls: 'k-tick' }),
      text(dx, 74, 'step', { anchor: 'end', cls: 'k-tick' }),
      line(left + 2, P.y0, left + 2, P.y1, { cls: 'k-axis' }),
      [0, 1, 2, 3, 4].map(v => text(left - 6, P.Y(v) + 4, String(v), { anchor: 'end', cls: 'k-tick' })),
      placed.map(p => dot(left + 6 + p.off, P.Y(p.v), p)),
      text(16, P.y1 + 30, 'F: weighted risk of', { anchor: 'start', cls: 'k-tick' }),
      text(16, P.y1 + 48, '“junk if free > θ”;', { anchor: 'start', cls: 'k-tick' }),
      text(16, P.y1 + 66, 'circled: the smallest', { anchor: 'start', cls: 'k-tick' }),
      rich(16, P.y1 + 92, ['a step adds y', { sub: 'i' }, 'D', { sub: 'i' }, ' for each'], 'k-tick', 'start'),
      text(16, P.y1 + 114, 'message the threshold passes', { anchor: 'start', cls: 'k-tick' }),
    );
    const marker = y => line(left - 4, y, mx, y, { cls: 'l10a-marker' });
    SWEEP.th.forEach((t, i) => {
      const y = P.Y(t);
      out.push(step(i + 1, say(t, i),
        g({ cls: 'k-ghost', anim: { k: 'flash', d: i, len: 1 } }, marker(y)),
        g({ anim: fade(i + 0.2) },
          text(tx, y + 4, String(t).replace('-', '−'), { anchor: 'end', cls: 'k-num' }),
          text(fx, y + 4, SWEEP.F[i], { anchor: 'end', cls: 'k-num' }),
          i ? text(dx, (y + P.Y(SWEEP.th[i - 1])) / 2 + 4, SWEEP.dF[i - 1], { anchor: 'end', cls: 'k-num' }) : '')));
    });
    const by = P.Y(SWEEP.th[SWEEP.best]);
    out.push(step(7, 'the smallest F, 0.125, at threshold 2.5',
      g({ anim: fade(6) }, marker(by), rect(fx - 48, by - 12, 56, 22, { cls: 'l10a-ring', rx: 11 }))));
    return out;
  };

  const ROUNDS = [
    { D: [0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1], cut: ['x', 0.5], wrong: [4, 5], eps: '0.2', w: '0.693', side: [[0.5, -0.5], [4.5, -0.5], [4.5, 4.5], [0.5, 4.5]] },
    { D: [1 / 16, 1 / 16, 1 / 16, 1 / 4, 1 / 4, 1 / 16, 1 / 16, 1 / 16, 1 / 16, 1 / 16], cut: ['x', 2.5], wrong: [6, 7], eps: '0.125', w: '0.973', side: [[2.5, -0.5], [4.5, -0.5], [4.5, 4.5], [2.5, 4.5]] },
    { D: [1 / 28, 1 / 28, 1 / 28, 1 / 7, 1 / 7, 1 / 4, 1 / 4, 1 / 28, 1 / 28, 1 / 28], cut: ['y', 3.5], wrong: [9, 10], eps: '0.071', w: '1.282', side: [[-0.5, 3.5], [4.5, 3.5], [4.5, 4.5], [-0.5, 4.5]] },
  ];
  const STUMPS = ['free > 0.5', 'free > 2.5', 'click > 3.5'];

  const reweight = L => {
    const ph = L.phone;
    const s = 24, at = i => ph ? [36 + (i % 2) * 150, 52 + Math.floor(i / 2) * 226] : [26 + i * 146, 52];
    const panel = i => { const [x, y] = at(i); return sq([-0.5, 4.5], [-0.5, 4.5], x, y, s); };
    const out = [];
    ROUNDS.forEach((r, i) => {
      const P = panel(i), t = String(i + 1);
      const dots = MSG.map(([n, a, b]) => (isJunk(n) ? junk : keep)(P.X(a), P.Y(b), rad(r.D[n - 1])));
      const cut = r.cut[0] === 'x' ? line(P.X(r.cut[1]), P.y0, P.X(r.cut[1]), P.y1, { cls: 'k-curve' }) : line(P.x0, P.Y(r.cut[1]), P.x1, P.Y(r.cut[1]), { cls: 'k-curve' });
      const rings = r.wrong.map(n => ring(P.X(MSG[n - 1][1]), P.Y(MSG[n - 1][2]), rad(r.D[n - 1]) + 4));
      out.push(step(i + 1, `round ${t}: dot area is the weight; the stump ${STUMPS[i]} is wrong on ${r.wrong.join(' and ')}; epsilon ${r.eps}, vote ${r.w}`,
        g({ anim: fade(i * 2 + 1) }, poly(P, r.side, 'l10a-side')),
        g({ anim: fade(i * 2) },
          rich(P.x0, P.y0 - 16, ['round ', t], 'k-name', 'start'),
          grid(P, false), dots),
        g({ anim: fade(i * 2 + 1) },
          cut, rings,
          text(P.x0, P.y1 + 18, STUMPS[i], { anchor: 'start', cls: 'k-label' }),
          rich(P.x0, P.y1 + 38, ['ε', { sub: t }, ' = ', r.eps], 'k-num', 'start'),
          rich(P.x0, P.y1 + 56, ['w', { sub: t }, ' = ', r.w], 'k-num', 'start'))));
    });
    const P = panel(3);
    const region = [[0.5, 4.5], [4.5, 4.5], [4.5, -0.5], [2.5, -0.5], [2.5, 3.5], [0.5, 3.5]];
    const stair = [[0.5, 4.5], [0.5, 3.5], [2.5, 3.5], [2.5, -0.5]].map(([a, b], i) => `${i ? 'L' : 'M'}${r2(P.X(a))} ${r2(P.Y(b))}`).join('');
    out.push(step(4, 'the vote of the three stumps: a staircase that puts all ten messages on the right side',
      g({ anim: fade(6) },
        text(P.x0, P.y0 - 16, 'the vote', { anchor: 'start', cls: 'k-name' }),
        poly(P, region, 'l10a-side'), grid(P, false),
        path(stair, { cls: 'k-curve' }),
        MSG.map(([n, a, b]) => (isJunk(n) ? junk : keep)(P.X(a), P.Y(b), 4.5)),
        text(P.x0, P.y1 + 18, 'sign of the votes', { anchor: 'start', cls: 'k-label' }),
        text(P.x0, P.y1 + 38, '0 of 10 wrong', { anchor: 'start', cls: 'k-num-ok' }))));
    const ky = ph ? 506 : 262;
    const kx = ph ? 16 : 26;
    out.push(
      text(kx, ky, 'free across, click up; dot area = weight', { anchor: 'start', cls: 'k-label' }),
      ring(kx + 8, ky + 22, 7),
      text(kx + 24, ky + 26, 'the round’s mistakes', { anchor: 'start', cls: 'k-label' }),
      ph ? '' : [rect(kx + 200, ky + 14, 26, 14, { cls: 'l10a-side-key' }), text(kx + 234, ky + 26, 'where it says junk', { anchor: 'start', cls: 'k-label' })],
      ph ? [rect(kx, ky + 38, 26, 14, { cls: 'l10a-side-key' }), text(kx + 34, ky + 50, 'where it says junk', { anchor: 'start', cls: 'k-label' })] : '',
      keyRow(ph ? kx : kx + 380, ph ? ky + 76 : ky + 26),
    );
    return out;
  };

  const telescope = L => {
    const ph = L.phone, sl = L.slug;
    const A = ph ? plot({ x: 48, y: 52, w: 248, h: 170, xs: [-1.5, 2], ys: [-0.25, 3.5] })
      : plot({ x: 52, y: 52, w: 220, h: 190, xs: [-1.5, 2], ys: [-0.25, 3.5] });
    const B = ph ? plot({ x: 48, y: 400, w: 248, h: 170, xs: [0, 3.6], ys: [0, 1.1] })
      : plot({ x: 340, y: 52, w: 236, h: 190, xs: [0, 3.6], ys: [0, 1.1] });
    const f = u => Math.exp(-u);
    const R = [['0.8', 0.8], ['0.6614', 0.6614], ['0.5151', 0.5151]];
    const ceil = 0.8353;
    const ky = A.y1 + 70;
    return [
      text(A.x0, A.y0 - 26, 'one example', { anchor: 'start', cls: 'k-name' }),
      [0, 1, 2, 3].map(v => [line(A.x0, A.Y(v), A.x1, A.Y(v), { cls: 'k-grid' }), text(A.x0 - 8, A.Y(v) + 4, String(v), { anchor: 'end', cls: 'k-tick' })]),
      line(A.x0, A.y1, A.x1, A.y1, { cls: 'k-axis' }),
      line(A.X(0), A.y0, A.X(0), A.y1, { cls: 'k-axis' }),
      [-1, 0, 1, 2].map(v => text(A.X(v), A.y1 + 18, k.fmt(v, 0), { cls: 'k-tick' })),
      rich(A.x1, A.y1 + 38, ['y f(x): the signed score'], 'k-tick', 'end'),
      path(`M${r2(A.x0)} ${r2(A.Y(1))}L${r2(A.X(0))} ${r2(A.Y(1))}L${r2(A.X(0))} ${r2(A.Y(0))}L${r2(A.x1)} ${r2(A.Y(0))}`, { cls: 'l10a-step' }),
      curve(A, f, { from: -1.25, to: 2, cls: 'k-curve' }),
      line(A.X(-0.693), A.Y(1), A.X(-0.693), A.Y(2), { cls: 'k-guide' }),
      circle(A.X(-0.693), A.Y(2), 4.5, { cls: 'l10a-junk' }),
      circle(A.X(0.693), A.Y(0.5), 4.5, { cls: 'l10a-junk' }),
      text(A.X(-0.693) + 10, A.Y(2) - 4, '4 and 5: 2', { anchor: 'start', cls: 'k-num' }),
      text(A.X(0.693) + 8, A.Y(0.5) - 10, 'other 8: 0.5', { anchor: 'start', cls: 'k-num' }),
      lineMark(A.x0 - 30, ky, 'k-curve'),
      rich(A.x0 + 4, ky, ['e', { sup: '−y f(x)' }], 'k-label', 'start'),
      lineMark(A.x0 - 30, ky + 26, 'l10a-step'),
      text(A.x0 + 4, ky + 26, 'mistake: 1, else 0', { anchor: 'start', cls: 'k-label' }),
      text(A.x0 - 30, ky + 54, 'dots: the ten messages after round 1', { anchor: 'start', cls: 'k-label' }),

      text(B.x0, B.y0 - 26, 'Z, one round at a time', { anchor: 'start', cls: 'k-name' }),
      [0, 0.5, 1].map(v => [line(B.x0, B.Y(v), B.x1, B.Y(v), { cls: 'k-grid' }), text(B.x0 - 8, B.Y(v) + 4, k.fmt(v, 1), { anchor: 'end', cls: 'k-tick' })]),
      line(B.x0, B.y1, B.x1, B.y1, { cls: 'k-axis' }),
      R.map(([s, v], i) => [
        rect(B.X(i + 0.7), B.Y(v), B.X(i + 1.3) - B.X(i + 0.7), B.y1 - B.Y(v), { cls: 'k-bar' }),
        rich(B.X(i + 1), B.y1 + 18, ['Z', { sub: String(i + 1) }, '/Z', { sub: String(i) }], 'k-tick', 'middle'),
        text(B.X(i + 1), B.y1 + 46, s, { cls: 'k-num' }),
        i ? text(B.X(i + 0.5), B.y1 + 46, '×', { cls: 'k-num' }) : '',
      ]),
      line(B.x0, B.Y(ceil), B.x1, B.Y(ceil), { cls: 'l10a-ceiling' }),
      rich(B.x1, B.Y(ceil) - 8, ['e', { sup: '−2γ²' }, ' = 0.835, γ = 0.3'], 'k-label', 'end'),
      rich(B.x0, B.y1 + 76, ['their product: Z', { sub: '3' }, ' = 0.273'], 'k-num-accent', 'start'),
      rich(B.x0, B.y1 + 104, ['starting from Z', { sub: '0' }, ' = 1'], 'k-label', 'start'),
    ];
  };

  const css = [
    '.k-fig .l10a-sub { font-size: var(--text-fig); }',
    '.k-fig .l10a-junk { fill: var(--ink); }',
    '.k-fig .l10a-keep { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l10a-ring { fill: none; stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l10a-side { fill: var(--paper-2); }',
    '.k-fig .l10a-side-key { fill: var(--paper-2); stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l10a-reach { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-hair); }',
    '.k-fig .l10a-edge { stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l10a-hatch { stroke: var(--accent); stroke-width: var(--line-hair); }',
    '.k-fig .l10a-bar { fill: var(--ink-soft); }',
    '.k-fig .l10a-bar-light { fill: var(--accent); }',
    '.k-fig .l10a-marker { stroke: var(--ink); stroke-width: var(--line-strong); stroke-dasharray: 5 4; }',
    '.k-fig .l10a-step { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 6 5; fill: none; }',
    '.k-fig .l10a-ceiling { stroke: var(--accent); stroke-width: var(--line-strong); stroke-dasharray: 2 4; stroke-linecap: round; }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 10a · AdaBoost', css, body: (kk, L) => body(L),
  });

  return [
    fig('messages', [348, 390], 'The ten messages',
      'Ten numbered dots on a grid, the count of “free” across and the count of “click” up. Junk, filled: 6 at (1, 4), 7 at (2, 4), 8 at (3, 4), 9 at (4, 0), 10 at (4, 1). Keep, hollow: 1 at (0, 0), 2 at (0, 1), 3 at (0, 3), 4 at (1, 1), 5 at (2, 0).',
      'The ten messages: junk is filled, keep is hollow.',
      messages),
    fig('stump', [348, 640], 'One stump on ten messages',
      'The ten messages on a grid, the count of “free” across and the count of “click” up, junk filled and keep hollow, numbered 1 to 10. A vertical line at free = 0.5 is the stump; the side to its right, where it says junk, is tinted. Messages 4 and 5 are keep but sit on the junk side; they are circled. Beside the grid the same stump is drawn as a test: free > 0.5? yes leads to junk, no leads to keep.',
      'The stump junk if free > 0.5 cuts straight across one axis. It is wrong on messages 4 and 5, which are keep.',
      stump),
    fig('weak', [298, 352], 'Weak and strong learners',
      'A true-risk axis from 0 to 0.6. A coin sits at one half. Top row, the strong learner: its true risk lands at most at any epsilon you name, with probability at least 1 minus delta, drawn near 0 with an arrow saying as small as you like. Bottom row, the weak learner: its true risk lands at most at one half minus gamma, with probability at least 1 minus delta; the gap gamma between one half minus gamma and one half is marked as the edge. The team’s stump has true risk 0.375 on the mail as it arrives.',
      'A strong learner reaches any accuracy you name; a weak learner only promises to beat a coin by its edge γ. Both promises hold with probability at least 1 − δ.',
      weak),
    fig('three-piece', [518, 658], 'Three pieces, three stumps',
      'Top: the chance that a point lands in each of the three pieces of the line, cut at theta 1 and theta 2, drawn as bars of 0.25, 0.45 and 0.30, with a dashed line at one third; the lightest piece, the left one, is below it. The three-piece hypothesis says plus b on the outer pieces and minus b on the middle one. Below, three stumps. The stump b times sign of x minus theta 2 disagrees with it only on the left piece. A stump with its threshold far to the left disagrees on the middle piece and a thin sliver at the left end. A stump minus b times sign of x minus theta, with theta just below theta 1, disagrees on the right piece and a thin sliver just below theta 1. Each disagreement is hatched.',
      'For each piece, one stump is wrong on that piece alone, or that piece plus a sliver as thin as you like. The lightest piece weighs at most 1/3.',
      threePiece),
    fig('desk', [430, 430], 'One stump for each piece of the day',
      'An hour line from 0 to 24 cut at the opening and closing of the window: junk, keep, junk, with example weight shares 0.40, 0.35 and 0.25. Below it, three stumps. A cut at closing time that says keep before and junk after is wrong only on the first piece. A cut at opening time that says junk before and keep after is wrong only on the last piece. A cut before the first message, which says junk to everything, is wrong only on the middle piece.',
      'Three stumps, each wrong on one piece only. The lightest piece holds at most a third of the weight, so its stump has weighted risk at most 1/3.',
      desk),
    fig('sweep', [312, 650], 'Sweeping one threshold',
      'The ten messages sorted by their count of “free”, junk filled and keep hollow, each dot’s area its round 2 weight, 1/16 or 1/4. A threshold theta moves from −1 through 0.5, 1.5, 2.5 and 3.5 to 5. Under each threshold is F, the weighted risk of junk if free is above theta: 0.6875, 0.5, 0.3125, 0.125, 0.1875, 0.3125. Between neighbouring thresholds is the change, the sum of y i times D i over the messages the threshold passes: −0.1875 three times, then +0.0625, then +0.125. The smallest F, 0.125 at theta 2.5, is circled.',
      'Each step of the threshold changes F by the signed weights of the messages it passes: down for keep, up for junk. One pass finds the smallest F, 0.125 at θ = 2.5.',
      sweep, 7),
    fig('reweight', [324, 620], 'Three rounds of reweighting',
      'Four small grids of the ten messages. Round 1: all weights 0.1; the stump free > 0.5 is wrong on 4 and 5; epsilon 1 is 0.2 and the vote w 1 is 0.693. Round 2: messages 4 and 5 grow to 1/4, the rest shrink to 1/16; the stump free > 2.5 is wrong on 6 and 7; epsilon 2 is 0.125, w 2 is 0.973. Round 3: 6 and 7 weigh 1/4, 4 and 5 weigh 1/7, the other six 1/28; the stump click > 3.5 is wrong on 9 and 10; epsilon 3 is 0.071, w 3 is 1.282. Dot area is the weight and each round’s mistakes are circled. Last, the vote of the three stumps: a staircase boundary that puts every junk message on the junk side, 0 of 10 wrong.',
      'Each round makes the last stump’s mistakes heavy, so the next stump looks elsewhere. The three stumps vote into a staircase that gets all ten right.',
      reweight, 4),
    fig('telescope', [380, 720], 'Z sits above the mistakes and shrinks by factors',
      'Left: for one example, the mistake count, 1 when the signed score y f(x) is at most 0 and 0 above, drawn dashed, and the curve e to the minus y f(x), solid, which is never below it and equals it at 0. After round 1, messages 4 and 5 have score −0.693 and contribute 2; the other eight have 0.693 and contribute 0.5. Right: the ratios Z1/Z0 = 0.8, Z2/Z1 = 0.6614 and Z3/Z2 = 0.5151 on the ten messages as bars, under a dotted line at e to the minus 2 gamma squared, 0.835 for gamma 0.3. Their product, with Z0 = 1, is Z3 = 0.273.',
      'Each example’s term in Z is at least its mistake count, so Z sits above the empirical risk. Z₃ is the product of the per-round ratios, each below the ceiling 0.835.',
      telescope),
  ];
};
