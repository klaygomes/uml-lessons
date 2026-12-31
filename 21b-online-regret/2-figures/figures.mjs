import { readFileSync } from 'node:fs';

const DATA = JSON.parse(readFileSync(new URL('../data/figures.json', import.meta.url), 'utf8'));

export default k => {
  const { g, line, path, rect, circle, text, step, arrow, plot, axes, curve, stems, fmt } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const span = p => (typeof p === 'string' ? esc(p)
    : p.sub ? `<tspan class="l21b-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
      : `<tspan class="l21b-sub" baseline-shift="super">${esc(p.sup)}</tspan>`);
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(span).join('')}</text>`;
  const len = parts => parts.reduce((s, p) => s + (typeof p === 'string' ? p.length : (p.sub || p.sup).length), 0);
  const plate = (x, y, parts, cls = 'k-label', anchor = 'middle', mask = 'k-mask') => {
    const w = len(parts) * 7.6 + 8;
    const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w + 4 : x - 4;
    return g({}, rect(left, y - 13, w, 18, { cls: mask }), rich(x, y, parts, cls, anchor));
  };
  const thousands = v => Math.round(v).toLocaleString('en-US');
  const yt = ['y', { sub: 't' }];
  const wt = ['w', { sup: '(t)' }];

  const cover = L => {
    const ph = L.phone, C = DATA.cover;
    const x0 = ph ? 112 : 136, dx = ph ? 20 : 36;
    const X = t => x0 + (t - 1) * dx;
    const junkY = ph ? 84 : 72, keepY = ph ? 140 : 128;
    const rowY = v => (v ? junkY : keepY);
    const lineEnd = X(10) + 16;
    const out = [
      text(16, ph ? 22 : 28, ph ? 'the adversary declares the' : 'the adversary declares the opposite of every prediction', { anchor: 'start', cls: 'k-label' }),
      ph ? text(16, 40, 'opposite of every prediction', { anchor: 'start', cls: 'k-label' }) : '',
      text(16, junkY + 4, 'junk (1)', { anchor: 'start', cls: 'k-tick' }),
      text(16, keepY + 4, 'keep (0)', { anchor: 'start', cls: 'k-tick' }),
      line(x0 - 16, junkY, lineEnd, junkY, { cls: 'l21b-const' }),
      line(x0 - 16, keepY, lineEnd, keepY, { cls: 'l21b-const' }),
    ];
    if (ph) {
      out.push(text(x0 - 16, junkY - 14, 'always junk', { anchor: 'start', cls: 'k-tick' }),
        text(x0 - 16, keepY - 14, 'always keep', { anchor: 'start', cls: 'k-tick' }));
    } else {
      out.push(text(lineEnd + 8, junkY + 4, 'always junk', { anchor: 'start', cls: 'k-tick' }),
        text(lineEnd + 8, keepY + 4, 'always keep', { anchor: 'start', cls: 'k-tick' }));
    }
    const ty = keepY + 32;
    C.preds.forEach((p, i) => {
      const t = i + 1, x = X(t), ly = rowY(C.labels[i]);
      out.push(rect(x - 5, ly - 5, 10, 10, { cls: 'l21b-label' }),
        circle(x, rowY(p), 6, { cls: 'l21b-pred' }),
        text(x, ty, String(t), { cls: 'k-tick' }));
    });
    out.push(text(x0 - 16, ty + 20, 'round', { anchor: 'start', cls: 'k-tick' }));
    const ky = ty + 52;
    const key = (x, y) => [
      circle(x + 6, y - 4, 6, { cls: 'l21b-pred' }), text(x + 20, y, "learner's prediction", { anchor: 'start', cls: 'k-label' }),
    ];
    const key2 = (x, y) => [
      rect(x + 1, y - 9, 10, 10, { cls: 'l21b-label' }), text(x + 20, y, "adversary's label", { anchor: 'start', cls: 'k-label' }),
    ];
    out.push(...key(16, ky), ...key2(ph ? 16 : 232, ph ? ky + 22 : ky));
    const sy = ph ? ky + 58 : ky + 36;
    const tally = ph
      ? [text(16, sy, `learner: ${C.mistakes} mistakes`, { anchor: 'start', cls: 'k-num' }),
        text(16, sy + 20, `always keep: ${C.always_keep}, always junk: ${C.always_junk}`, { anchor: 'start', cls: 'k-num' }),
        text(16, sy + 40, `regret ${C.mistakes} − ${C.always_keep} = ${C.regret}, half of T`, { anchor: 'start', cls: 'k-num-accent' })]
      : [text(16, sy, `learner: ${C.mistakes} mistakes`, { anchor: 'start', cls: 'k-num' }),
        text(232, sy, `always keep: ${C.always_keep}, always junk: ${C.always_junk}`, { anchor: 'start', cls: 'k-num' }),
        text(16, sy + 22, `regret ${C.mistakes} − ${C.always_keep} = ${C.regret}, half of T`, { anchor: 'start', cls: 'k-num-accent' })];
    out.push(...tally);
    const cy = ph ? sy + 64 : sy + 48;
    out.push(line(16, cy, L.W - 16, cy, { cls: 'k-grid' }));
    const coinY = cy + 44;
    const coin = (cx, cyy) => g({}, circle(cx, cyy, 20, { cls: 'l21b-coin' }), text(cx, cyy + 5, '½', { cls: 'k-name' }));
    const envelope = (x, y) => g({},
      rect(x, y, 44, 30, { cls: 'l21b-env', rx: 2 }),
      path(`M${x} ${y}L${x + 22} ${y + 17}L${x + 44} ${y}`, { cls: 'l21b-env-flap' }),
      rich(x + 22, y + 52, yt, 'k-math', 'middle'));
    if (ph) {
      out.push(coin(36, coinY),
        text(68, coinY - 4, 'a coin that says junk', { anchor: 'start', cls: 'k-label' }),
        text(68, coinY + 14, 'with probability ½', { anchor: 'start', cls: 'k-label' }),
        envelope(14, coinY + 44),
        text(68, coinY + 58, 'the label is sealed', { anchor: 'start', cls: 'k-label' }),
        text(68, coinY + 76, 'before the coin lands', { anchor: 'start', cls: 'k-label' }),
        text(16, coinY + 132, 'expected mistakes: ½ a round, 5 in 10', { anchor: 'start', cls: 'k-num' }));
    } else {
      out.push(coin(36, coinY),
        text(68, coinY - 4, 'a coin that says junk', { anchor: 'start', cls: 'k-label' }),
        text(68, coinY + 14, 'with probability ½', { anchor: 'start', cls: 'k-label' }),
        envelope(268, coinY - 22),
        text(324, coinY - 4, 'the label is sealed', { anchor: 'start', cls: 'k-label' }),
        text(324, coinY + 14, 'before the coin lands', { anchor: 'start', cls: 'k-label' }),
        text(584, coinY + 48, 'expected mistakes: ½ a round, 5 in 10', { anchor: 'end', cls: 'k-num' }));
    }
    return out;
  };

  const weights = L => {
    const ph = L.phone, sl = L.slug, W = DATA.weights;
    const P = ph ? plot({ x: 80, y: 104, w: 216, h: 120, xs: [0.5, 10.5], ys: [0.0965, 0.1035] })
      : plot({ x: 96, y: 76, w: 440, h: 112, xs: [0.5, 10.5], ys: [0.0965, 0.1035] });
    const frame = f => {
      const pts = i => [i + 1, f.w[i]];
      const charged = f.charged.map(pts);
      const rest = f.w.map((_, i) => i).filter(i => !f.charged.includes(i)).map(pts);
      return [
        stems(P, rest, { base: 0.1, cls: 'k-stem', hollow: true, dot: 5 }),
        stems(P, charged, { base: 0.1, cls: 'k-stem-accent', dot: 5 }),
        text(L.W - 16, ph ? P.y0 - 36 : P.y0 - 16, `round ${thousands(f.t)}`, { anchor: 'end', cls: 'k-name' }),
      ];
    };
    const F = W.frames, last = F[F.length - 1], prev = F[F.length - 2];
    const out = [
      text(16, 24, ph ? 'the ten weights; the punisher' : 'the ten weights: the punisher charges the five most trusted', { anchor: 'start', cls: 'k-label' }),
      ph ? text(16, 42, 'charges the five most trusted', { anchor: 'start', cls: 'k-label' }) : '',
      line(P.x0, P.Y(0.1), P.x1, P.Y(0.1), { cls: 'k-axis' }),
      line(P.x0, P.Y(0.1024), P.x1, P.Y(0.1024), { cls: 'k-grid' }),
      line(P.x0, P.Y(0.0976), P.x1, P.Y(0.0976), { cls: 'k-grid' }),
      text(P.x0 - 8, P.Y(0.1024) + 4, '0.1024', { anchor: 'end', cls: 'k-tick' }),
      text(P.x0 - 8, P.Y(0.1) + 4, '0.1000', { anchor: 'end', cls: 'k-tick' }),
      text(P.x0 - 8, P.Y(0.0976) + 4, '0.0976', { anchor: 'end', cls: 'k-tick' }),
      ...Array.from({ length: 10 }, (_, i) => text(P.X(i + 1), P.y1 + 20, String(i + 1), { cls: 'k-tick' })),
      text(P.x0, P.y1 + 38, 'expert', { anchor: 'start', cls: 'k-tick' }),
    ];
    F.slice(0, 3).forEach((f, i) => out.push(step(i + 1, `round ${f.t}: experts ${f.charged[0] + 1} to ${f.charged[4] + 1} are charged`,
      g({ cls: 'k-ghost', anim: { k: 'flash', d: i, len: 1 } }, frame(f)))));

    const ky = P.y1 + 62;
    const key = [
      line(16 + 6, ky + 4, 16 + 6, ky - 10, { cls: 'k-stem-accent' }), circle(22, ky - 10, 5, { cls: 'k-stem-accent-dot' }),
      text(36, ky, 'charged this round (cost 1)', { anchor: 'start', cls: 'k-label' }),
    ];
    const kx = ph ? 16 : 292, ky2 = ph ? ky + 24 : ky;
    const key2 = [
      line(kx + 6, ky2 + 4, kx + 6, ky2 - 10, { cls: 'k-stem' }), circle(kx + 6, ky2 - 10, 5, { cls: 'k-stem-dot k-hollow' }),
      text(kx + 20, ky2, 'not charged (cost 0)', { anchor: 'start', cls: 'k-label' }),
    ];
    out.push(...key, ...key2);

    const top = ky2 + 44;
    const Q = ph ? plot({ x: 56, y: top + 20, w: 232, h: 120, xs: [0, 2000], ys: [0, 100] })
      : plot({ x: 96, y: top + 20, w: 400, h: 100, xs: [0, 2000], ys: [0, 100] });
    out.push(axes(Q, {
      xTicks: [[0, '0'], [1000, '1,000'], [2000, '2,000']],
      yTicks: [[0, '0'], [50, '50'], [100, '100']],
      yTitle: 'regret so far', xTitle: 'round',
    }));
    out.push(line(Q.x0, Q.Y(W.bound), Q.x1, Q.Y(W.bound), { cls: 'k-curve-soft' }),
      ph ? text(Q.x1, Q.Y(W.bound) - 8, `bound ${fmt(W.bound, 1)}`, { anchor: 'end', cls: 'k-num' })
        : text(Q.x1 + 8, Q.Y(W.bound) + 4, `bound ${fmt(W.bound, 1)}`, { anchor: 'start', cls: 'k-num' }));
    const pts = W.regret;
    const d = pts.map(([t, v], i) => `${i ? 'L' : 'M'}${r2(Q.X(t))} ${r2(Q.Y(v))}`).join('');
    out.push(step(4, `round 2,000: the weights still see-saw, and the regret ends at ${fmt(W.final, 1)}, under the bound ${fmt(W.bound, 1)}`,
      g({ anim: { k: 'in', d: 3, len: 0.6 } },
        stems(P, prev.w.map((v, i) => [i + 1, v]), { base: 0.1, cls: 'l21b-ghost-stem', dot: 4, hollow: true }),
        frame(last),
        text(P.x0, P.y0 - 16, `faint: round ${thousands(prev.t)}, all equal`, { anchor: 'start', cls: 'k-tick' }))));
    out.push(step(4, 'the regret curve over the run', g({},
      path(d, { cls: 'k-curve', pathLength: 1, anim: { k: 'draw', d: 3, len: 1 } }),
      g({ anim: { k: 'in', d: 3.8, len: 0.4 } },
        ph ? text(Q.x1, Q.Y(W.final) - 10, `regret ${fmt(W.final, 1)}`, { anchor: 'end', cls: 'k-num-accent' })
          : text(Q.x1 + 8, Q.Y(W.final) + 4, `regret ${fmt(W.final, 1)}`, { anchor: 'start', cls: 'k-num-accent' })))));
    return out;
  };

  const ogd = L => {
    const ph = L.phone, sl = L.slug;
    const cx = ph ? 152 : 180, cy = ph ? 168 : 168, R = ph ? 104 : 120;
    const at = (a, b) => [cx + a * R, cy - b * R];
    const w = [0.15, 0.6], wh = [1.0, 0.95], ws = [0.75, 0];
    const n = Math.hypot(...wh), wp = [wh[0] / n, wh[1] / n];
    const [Wx, Wy] = at(...w), [Hx, Hy] = at(...wh), [Px, Py] = at(...wp), [Sx, Sy] = at(...ws);
    const shrink = (x1, y1, x2, y2, s) => { const L2 = Math.hypot(x2 - x1, y2 - y1); return [x2 - (x2 - x1) * s / L2, y2 - (y2 - y1) * s / L2]; };
    const [hx2, hy2] = shrink(Wx, Wy, Hx, Hy, 6);
    const [px2, py2] = shrink(Hx, Hy, Px, Py, 6);
    const dot = (x, y, cls) => circle(x, y, 5, { cls });
    const head = (x1, y1, x2, y2, cls) => {
      const L2 = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L2, uy = (y2 - y1) / L2;
      const bx = x2 - ux * 9, by = y2 - uy * 9;
      return path(`M${r2(x2)} ${r2(y2)}L${r2(bx - uy * 4)} ${r2(by + ux * 4)}L${r2(bx + uy * 4)} ${r2(by - ux * 4)}Z`, { cls });
    };
    const out = [
      circle(cx, cy, R, { cls: 'l21b-disc' }),
      rich(cx - R * 0.5, cy + R * 0.5, ['ℋ'], 'k-math', 'middle'),
      line(Hx, Hy, Sx, Sy, { cls: 'l21b-dist' }),
      line(Px, Py, Sx, Sy, { cls: 'l21b-dist-near' }),
      line(Wx, Wy, hx2, hy2, { cls: 'l21b-step' }), head(Wx, Wy, hx2, hy2, 'l21b-head'),
      line(Hx, Hy, px2, py2, { cls: 'l21b-proj' }), head(Hx, Hy, px2, py2, 'l21b-head-accent'),
      dot(Wx, Wy, 'l21b-pt'), dot(Hx, Hy, 'l21b-pt-hollow'), dot(Px, Py, 'l21b-pt-accent'), dot(Sx, Sy, 'l21b-pt'),
      plate(Wx - 10, Wy + 20, wt, 'k-math', 'end', 'l21b-mask-disc'),
      plate(Hx + 10, Hy - 8, ['w', { sup: '(t+½)' }], 'k-math', 'start'),
      plate(Px - 8, Py + 28, ['w', { sup: '(t+1)' }], 'k-math', 'end', 'l21b-mask-disc'),
      plate(Sx - 4, Sy + 24, ['w', { sup: '⋆' }], 'k-math', 'middle', 'l21b-mask-disc'),
    ];
    const nx = ph ? 16 : 380, ny = ph ? 324 : 64;
    const notes = ph ? [
      rich(nx, ny, ['long arrow: half step −η', 'v', { sub: 't' }], 'k-label'),
      rich(nx, ny + 20, ['short arrow: projection into ℋ'], 'k-num-accent'),
      text(nx, ny + 48, 'dashed: distance to w⋆', { anchor: 'start', cls: 'k-label' }),
      rich(nx, ny + 70, ['‖', 'w', { sup: '(t+1)' }, ' − w⋆‖ ≤ ‖', 'w', { sup: '(t+½)' }, ' − w⋆‖'], 'k-num'),
      text(nx, ny + 98, 'projection never moves you', { anchor: 'start', cls: 'k-note' }),
      text(nx, ny + 120, 'away from w⋆', { anchor: 'start', cls: 'k-note' }),
    ] : [
      rich(nx, ny, ['long arrow: half step −η', 'v', { sub: 't' }], 'k-label'),
      rich(nx, ny + 22, ['it leaves ℋ'], 'k-label'),
      rich(nx, ny + 54, ['short arrow: projection,'], 'k-num-accent'),
      rich(nx, ny + 76, ['the closest point of ℋ'], 'k-num-accent'),
      text(nx, ny + 108, 'dashed: distance to w⋆', { anchor: 'start', cls: 'k-label' }),
      rich(nx, ny + 132, ['‖', 'w', { sup: '(t+1)' }, ' − w⋆‖ ≤ ‖', 'w', { sup: '(t+½)' }, ' − w⋆‖'], 'k-num'),
      text(nx, ny + 172, 'projection never moves', { anchor: 'start', cls: 'k-note' }),
      text(nx, ny + 194, 'you away from w⋆', { anchor: 'start', cls: 'k-note' }),
    ];
    return [...out, ...notes];
  };

  const surrogate = L => {
    const ph = L.phone, S = DATA.surrogate;
    const panel = (x, y, w, h, mistake) => {
      const P = plot({ x, y, w, h, xs: [-2, 2], ys: [0, 3] });
      const zeroOne = path(`M${r2(P.X(-2))} ${r2(P.Y(1))}L${r2(P.X(0))} ${r2(P.Y(1))}M${r2(P.X(0))} ${r2(P.Y(0))}L${r2(P.X(2))} ${r2(P.Y(0))}`, { cls: 'k-curve-soft' });
      const out = [
        axes(P, { xTicks: [[-2, '−2'], [-1, '−1'], [0, '0'], [1, '1'], [2, '2']], yTicks: [[0, '0'], [1, '1'], [2, '2'], [3, '3']], zero: false }),
        zeroOne,
      ];
      if (mistake) {
        const sx = P.X(S.score);
        out.push(curve(P, s => Math.max(0, 1 - s), { cls: 'k-curve' }),
          line(sx, P.y1, sx, P.Y(S.hinge), { cls: 'k-guide' }),
          circle(sx, P.Y(S.zero_one), 5, { cls: 'l21b-pt-hollow' }),
          circle(sx, P.Y(S.hinge), 5, { cls: 'l21b-pt-accent' }),
          rich(sx + 10, P.Y(S.hinge) - 4, ['f', { sub: 't' }, ` = ${fmt(S.hinge, 1)}`], 'k-num-accent'),
          rich(sx - 10, P.Y(S.zero_one) + 18, [`0-1 loss ${S.zero_one}`], 'k-num', 'end'),
          text(sx, P.y1 + 42, `your score: ${fmt(S.score, 1)}`, { cls: 'k-num-accent' }));
      } else {
        const sx = P.X(0.6);
        out.push(line(P.x0, P.Y(0) - 2, P.x1, P.Y(0) - 2, { cls: 'k-curve' }),
          line(sx, P.y1, sx, P.Y(1.5), { cls: 'k-guide' }),
          text(sx, P.Y(1.5) - 8, 'your score > 0', { cls: 'k-num' }),
          rich(P.x1, P.Y(0.4), ['f', { sub: 't' }, ' ≡ 0'], 'k-num', 'end'));
      }
      return out;
    };
    const title = (x, y, a, b) => [text(x, y, a, { anchor: 'start', cls: 'k-name' }), rich(x, y + 20, b, 'k-tick')];
    const sc = [...yt, '⟨', ...wt, ', x', { sub: 't' }, '⟩'];
    if (ph) {
      return [
        title(16, 24, 'mistake round', [...sc, ' ≤ 0']),
        panel(56, 76, 232, 140, true),
        title(16, 344, 'correct round', [...sc, ' > 0']),
        panel(56, 396, 232, 140, false),
        line(16, 604, 40, 604, { cls: 'k-curve' }), rich(48, 608, ['surrogate f', { sub: 't' }], 'k-label'),
        line(16, 628, 40, 628, { cls: 'k-curve-soft' }), text(48, 632, '0-1 loss', { anchor: 'start', cls: 'k-label' }),
        rich(16, 588, ['axis: signed score ', ...yt, '⟨w, x', { sub: 't' }, '⟩'], 'k-tick'),
      ];
    }
    return [
      title(16, 24, 'mistake round', [...sc, ' ≤ 0']),
      panel(56, 76, 220, 140, true),
      title(316, 24, 'correct round', [...sc, ' > 0']),
      panel(356, 76, 220, 140, false),
      line(16, 300, 40, 300, { cls: 'k-curve' }), rich(48, 304, ['surrogate f', { sub: 't' }], 'k-label'),
      line(176, 300, 200, 300, { cls: 'k-curve-soft' }), text(208, 304, '0-1 loss', { anchor: 'start', cls: 'k-label' }),
      rich(584, 304, ['axis: signed score ', ...yt, '⟨w, x', { sub: 't' }, '⟩'], 'k-tick', 'end'),
    ];
  };

  const squeeze = L => {
    const ph = L.phone, R = DATA.squeeze;
    const base = ph ? 232 : 224, unit = ph ? 76 : 80, x0 = ph ? 52 : 72, dx = ph ? 56 : 116, bw = ph ? 32 : 56;
    const out = [text(16, 24, 'total trust of the two experts', { anchor: 'start', cls: 'k-label' })];
    out.push(line(x0 - 24, base, x0 + 4 * dx + bw, base, { cls: 'k-axis' }));
    R.forEach((r, i) => {
      const x = x0 + i * dx, [a, b] = r.trust, total = a + b;
      out.push(rect(x, base - a * unit, bw, a * unit, { cls: 'l21b-keep' }),
        rect(x, base - total * unit, bw, b * unit, { cls: 'l21b-junk' }),
        text(x + bw / 2, base - total * unit - 8, String(Math.round(total * 100) / 100), { cls: 'k-num' }),
        text(x + bw / 2, base + 18, i ? `${i}` : 'start', { cls: 'k-tick' }));
      if (i) {
        out.push(text(x + bw / 2, base + 46, r.paid.toFixed(2), { cls: 'k-num-accent' }),
          text(x + bw / 2, base + 68, `×${r.factor.toFixed(2)}`, { cls: 'k-num' }));
      }
    });
    out.push(text(x0 - 16, base + 18, 'after', { anchor: 'end', cls: 'k-tick' }),
      text(x0 - 16, base + 46, 'paid', { anchor: 'end', cls: 'k-tick' }),
      text(x0 - 16, base + 68, 'total', { anchor: 'end', cls: 'k-tick' }));
    const ky = base + 104;
    out.push(rect(16, ky - 10, 12, 12, { cls: 'l21b-keep' }), text(34, ky, 'always keep', { anchor: 'start', cls: 'k-label' }),
      rect(ph ? 16 : 150, (ph ? ky + 22 : ky) - 10, 12, 12, { cls: 'l21b-junk' }), text(ph ? 34 : 168, ph ? ky + 22 : ky, 'always junk', { anchor: 'start', cls: 'k-label' }));
    return out;
  };

  const css = [
    '.k-fig .l21b-keep { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l21b-junk { fill: var(--ink-soft); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l21b-sub { font-size: var(--text-fig); }',
    '.k-fig .l21b-const { stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l21b-pred { fill: var(--paper); stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l21b-label { fill: var(--ink); }',
    '.k-fig .l21b-coin { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l21b-env { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l21b-env-flap { stroke: var(--ink); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l21b-ghost-stem { stroke: var(--ink-soft); stroke-width: var(--line-hair); opacity: 0.5; }',
    '.k-fig .l21b-ghost-stem-dot { fill: var(--paper); stroke: var(--ink-soft); opacity: 0.6; }',
    '.k-fig .l21b-mask-disc { fill: var(--paper-2); }',
    '.k-fig .l21b-disc { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l21b-step { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l21b-proj { stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l21b-dist { stroke: var(--ink-soft); stroke-width: var(--line-hair); stroke-dasharray: 5 4; }',
    '.k-fig .l21b-dist-near { stroke: var(--accent); stroke-width: var(--line-strong); stroke-dasharray: 5 4; }',
    '.k-fig .l21b-pt { fill: var(--ink); }',
    '.k-fig .l21b-head { fill: var(--ink); stroke: none; }',
    '.k-fig .l21b-head-accent { fill: var(--accent); stroke: none; }',
    '.k-fig .l21b-pt-hollow { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l21b-pt-accent { fill: var(--accent); }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 21b · online regret', css, body: (kk, L) => body(L),
  });

  return [
    fig('squeeze', [344, 366], 'The total trust shrinks, and the best expert is inside it',
      'Five stacked bars: the trust of always keep and always junk at the start and after rounds 1 to 4 against the flipper, each wrong expert keeping half. The totals are 2, 1.5, 1, 0.75 and 0.5. The learner paid 0.50, 0.67, 0.50 and 0.67, and each time the total was multiplied by 0.75, 0.67, 0.75 and 0.67: it lost half of what was paid. Each expert’s own trust is a slice of the total, so the total is never smaller than either one.',
      'Each round the total loses half of what you paid, as a share of itself. Each expert’s trust is a slice of the total, so the total can never drop below the better one’s.',
      squeeze),
    fig('cover', [404, 540], 'The flipping adversary forces regret',
      'Ten rounds against two constant hypotheses, always junk and always keep, drawn as two flat lines. On every round the learner predicts one label and the adversary declares the other, so the learner makes 10 mistakes while each constant hypothesis makes 5, a regret of 5, half of the rounds. Below, a fair coin that says junk with probability one half, and the label sealed in an envelope before the coin lands: the coin expects half a mistake per round, 5 in 10.',
      'Whatever a deterministic learner predicts, the adversary declares the opposite, and one of the two constant hypotheses is right on at least half the rounds. A coin it cannot see in advance changes the game.',
      cover),
    fig('weights', [460, 572], 'Trust that the punisher cannot pin down',
      'Ten Weighted-Majority weights against the punisher, which charges the five experts the learner trusts most. Round 1: all weights equal one tenth, experts 1 to 5 are charged. Round 2: those five have dropped to 0.0976 and the other five risen to 0.1024, and now experts 6 to 10 are charged. Round 3: all equal again. Round 2,000: the same see-saw. Below, the regret so far climbs steadily to 12.0 at round 2,000, far under the bound of 96.0.',
      'Every round the punisher charges the five most trusted experts, so trust flows to the other five and the target moves. The regret after 2,000 rounds is 12.0, well under the bound of 96.0.',
      weights, 4),
    fig('ogd', [320, 460], 'The projection step',
      'A disc stands for the convex set H. From the current vector w(t) inside it, the half step minus eta v t leaves the disc and lands at w(t+1/2). The projection pulls it back to the closest point of the disc, w(t+1), on the boundary. A comparison vector w star sits inside the disc. Dashed lines show the distance from w star to w(t+1/2) and to w(t+1): the second is shorter.',
      'The half step may leave the set; the projection returns to the closest point of the set, and that never moves the vector away from any point inside it, such as the comparison vector.',
      ogd),
    fig('surrogate', [320, 640], 'Hinge on mistakes, zero otherwise',
      'Two panels, the surrogate loss against the signed score. Left, a mistake round: the surrogate is the hinge loss, max of 0 and 1 minus the score, drawn solid over the dashed 0-1 loss. The learner\'s current vector has score minus 0.4, where the hinge is 1.4 and the 0-1 loss is 1. Right, a correct round: the surrogate is zero everywhere.',
      'Charge the hinge only when the filter was wrong. On a mistake round the surrogate at the current vector is at least 1, on a correct round it is 0, so it never falls below the 0-1 loss.',
      surrogate),
  ];
};
