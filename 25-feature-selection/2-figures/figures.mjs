import { readFileSync } from 'node:fs';

const DATA = JSON.parse(readFileSync(new URL('../data/figures.json', import.meta.url), 'utf8'));

export default k => {
  const { g, line, path, rect, circle, text, step, arrow, axes, curve, fmt } = k;
  const T = (x, y, s, cls = 'k-label', anchor = 'start') => text(x, y, s, { anchor, cls });
  const r2 = v => Math.round(v * 100) / 100;
  const dotAt = (x, y, cls = 'l25-dot', r = 4.5) => circle(x, y, r, { cls });
  const sq = (x, y, cls, s = 5) => rect(x - s, y - s, 2 * s, 2 * s, { cls });
  const appear = (d, len = 0.8) => ({ k: 'in', d, len });
  const tick = (x, y) => path(`M${x - 6} ${y}L${x - 2} ${y + 4}L${x + 6} ${y - 5}`, { cls: 'l25-tick' });
  const head = (sl, pts, cls, tone = '') => arrow(sl, pts, { cls, tone });

  const selectionMap = L => {
    const ph = L.phone, sl = L.slug, F = DATA.transforms.lengths, LG = DATA.transforms.rows.log;
    const lanes = [
      ['feature selection', 'keep k of the d features', 'select'],
      ['manipulation', 'change a feature’s scale', 'transform'],
      ['feature learning', 'data builds new features', 'learn ψ'],
    ];
    const lane = ph ? 140 : 88, top = ph ? 0 : 22;
    const geo = i => {
      const y0 = top + i * lane;
      return ph
        ? { y0, nameY: y0 + 22, subY: y0 + 40, mid: y0 + 86, inX: 16, inW: 98, aX0: 124, aX1: 196, outX: 206, outW: 98 }
        : { y0, nameY: y0 + 30, subY: y0 + 48, mid: y0 + 38, inX: 222, inW: 112, aX0: 346, aX1: 440, outX: 454, outW: 112 };
    };
    const chips = (x, y, cols, rows, kept) => {
      const out = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        out.push(rect(x + c * 14, y + r * 14, 10, 10, { cls: kept.includes(i) ? 'l25-chip-on' : 'l25-chip' }));
      }
      return out;
    };
    const numberLine = (x, w, y, vals, lo, hi) => [
      line(x, y, x + w, y, { cls: 'k-axis' }),
      ...vals.map(v => dotAt(x + (v - lo) / (hi - lo) * w, y, 'l25-dot', 3.5)),
    ];
    const out = [];
    lanes.forEach(([name, sub, verb], i) => {
      const G = geo(i);
      out.push(T(16, G.nameY, `${i + 1}  ${name}`, 'k-name'), T(16, G.subY, sub, 'k-tick'));
      out.push(head(sl, [[G.aX0, G.mid], [G.aX1, G.mid]], 'k-arrow'));
      out.push(T((G.aX0 + G.aX1) / 2, G.mid - 8, verb, 'k-label', 'middle'));
      if (i > 0 && !ph) out.push(line(16, G.y0 + 6, 584, G.y0 + 6, { cls: 'k-grid' }));
      if (i > 0 && ph) out.push(line(16, G.y0 + 2, 304, G.y0 + 2, { cls: 'k-grid' }));
      if (i === 0) {
        const cols = ph ? 7 : 8;
        out.push(...chips(G.inX, G.mid - 12, cols, 2, [2, cols + 5, 1]));
        out.push(T(G.inX, G.mid + 26, 'd = 20,000', 'k-tick'));
        out.push(...chips(G.outX, G.mid - 5, 3, 1, [0, 1, 2]));
        out.push(T(G.outX, G.mid + 26, 'k kept', 'k-tick'));
      } else if (i === 1) {
        out.push(...numberLine(G.inX, G.inW, G.mid, F, 0, F[F.length - 1]));
        out.push(T(G.inX, G.mid + 26, 'raw bytes', 'k-tick'));
        out.push(...numberLine(G.outX, G.outW, G.mid, LG, 2, 6));
        out.push(T(G.outX, G.mid + 26, 'log of bytes', 'k-tick'));
      } else {
        out.push(k.box(G.inX, G.mid - 15, G.inW, 30, { name: 'message' }));
        out.push(...[0, 1, 2, 3].map(c => rect(G.outX + c * 18, G.mid - 8, 16, 16, { cls: 'l25-slot' })));
        out.push(T(G.outX, G.mid + 26, ph ? 'new features' : 'new feature vector', 'k-tick'));
      }
    });
    return out;
  };

  const filterBlind = L => {
    const ph = L.phone, C = DATA.filter_blind.cells;
    const cw = ph ? 100 : 110, ch = 56;
    const cols = [-1, 1], rows = [1, -1];
    const grid = (x, y, fill, label) => {
      const out = [];
      cols.forEach((l, ci) => out.push(T(x + ci * cw + cw / 2, y - 10, `link ${l > 0 ? '+1' : '−1'}`, 'k-label', 'middle')));
      rows.forEach((yv, ri) => cols.forEach((l, ci) => {
        const cx = x + ci * cw, cy = y + ri * ch;
        out.push(rect(cx, cy, cw, ch, { cls: 'l25-cell' }));
        out.push(...fill(C[`${l},${yv}`], l, yv, cx, cy));
      }));
      if (label) rows.forEach((yv, ri) => out.push(T(x - 10, y + ri * ch + ch / 2 + 4, yv > 0 ? 'junk, +1' : 'keep, −1', 'k-label', 'end')));
      return out;
    };
    const msgs = (c, l, yv, cx, cy) => [0, 1].map(n => yv > 0
      ? dotAt(cx + cw / 2 - 10 + 20 * n, cy + ch / 2, 'l25-dot', 5)
      : circle(cx + cw / 2 - 10 + 20 * n, cy + ch / 2, 5, { cls: 'l25-hollow' }));
    const sums = (c, l, yv, cx, cy) => {
      const o = c.old, s = `${l > 0 ? '+1' : '−1'} ${o < 0 ? '−' : '+'} ${Math.abs(2 * o)} = ${yv > 0 ? '+1' : '−1'}`;
      return [T(cx + cw / 2, cy + 22, `old = ${o < 0 ? '−1' : o}`, 'k-tick', 'middle'), T(cx + cw / 2, cy + 42, s, 'k-num', 'middle')];
    };
    const share = DATA.filter_blind.junk_share;
    const lx = ph ? 104 : 96, ly = ph ? 64 : 64;
    const rx = ph ? 104 : 356, ry = ph ? 318 : 64;
    const left = [
      T(ph ? 16 : lx, ly - 36, 'link alone', 'k-name'),
      ...grid(lx, ly, msgs, true),
      ...cols.map((l, ci) => T(lx + ci * cw + cw / 2, ly + 2 * ch + 20, `junk ${share[String(l)] * 4} of 4`, 'k-num', 'middle')),
      T(ph ? 16 : lx, ly + 2 * ch + 46, 'same mix in both columns: ρ = 0', 'k-num-accent'),
    ];
    const right = [
      T(ph ? 16 : rx, ry - 36, 'link with old: link + 2·old', 'k-name'),
      ...grid(rx, ry, sums, ph),
      tick(ph ? 22 : rx + 6, ry + 2 * ch + 22),
      T((ph ? 16 : rx) + 18, ry + 2 * ch + 26, 'fits every label', 'l25-num-ok'),
    ];
    const key = ph
      ? [dotAt(22, 246, 'l25-dot', 5), T(34, 250, 'junk message'), circle(152, 246, 5, { cls: 'l25-hollow' }), T(164, 250, 'keep message')]
      : [dotAt(lx + 6, 254, 'l25-dot', 5), T(lx + 18, 254 + 4, 'junk message'), circle(lx + 136, 254, 5, { cls: 'l25-hollow' }), T(lx + 148, 254 + 4, 'keep message')];
    return [...left, ...right, ...key];
  };

  const ompProjection = L => {
    const ph = L.phone, sl = L.slug, O = DATA.omp;
    const s = ph ? 76 : 100;
    const P = ph ? k.plot({ x: 20, y: 30, w: 3.7 * s, h: 2.25 * s, xs: [-0.3, 3.4], ys: [-0.3, 1.95] })
      : k.plot({ x: 30, y: 26, w: 3.8 * s, h: 2.25 * s, xs: [-0.3, 3.5], ys: [-0.3, 1.95] });
    const ox = P.X(0), oy = P.Y(0);
    const px = P.X(O.x1_along), ty = P.Y(O.x1_perp), tx = P.X(O.x2_len);
    const sp = step(1, 'the line of everything X₂ can make, and X₂ itself', g({ anim: appear(0.2) },
      line(P.x0, oy, P.x1, oy, { cls: 'l25-span' }),
      k.masked(P.X(ph ? 2.0 : 2.15), oy - 10, ph ? 'what X₂ can make' : 'everything X₂ can make', { anchor: 'middle', cls: 'k-tick' }),
      head(sl, [[ox, oy], [tx - 2, oy]], 'l25-vec'),
      T(tx, oy + 22, 'X₂', 'k-name', 'middle')));
    const x1 = step(2, 'the candidate X₁', g({ anim: appear(1.2) },
      head(sl, [[ox, oy], [px - 1, ty + 3]], 'spoke l25-vec'),
      T(px - 12, ty + 4, 'X₁', 'k-name', 'end')));
    const pr = step(3, 'its projection onto the line: 0.2 times X₂', g({ anim: appear(2.2) },
      line(ox, oy, px, oy, { cls: 'l25-proj' }),
      T((ox + px) / 2 + (ph ? 4 : 10), oy + 22, ph ? 'projection' : 'projection 0.2·X₂', 'k-num', ph ? 'start' : 'middle'),
      ph ? T((ox + px) / 2 + 4, oy + 38, '0.2·X₂', 'k-num') : ''));
    const nw = step(4, 'the new part u₁, at a right angle to the line', g({ anim: appear(3.2) },
      head(sl, [[px, oy], [px, ty + 3]], 'l25-new', 'accent'),
      path(`M${px} ${oy - 10}L${px + 10} ${oy - 10}L${px + 10} ${oy}`, { cls: 'l25-right' }),
      T(px + 10, (oy + ty) / 2, 'new part u₁', 'k-num-accent')));
    const rx = ph ? 20 : 430, ry = ph ? P.y1 + 66 : 70;
    const read = ph ? [
      T(rx, ry, '‖X₁‖² = 3.0 = 0.4 + 2.6', 'k-num'),
      T(rx, ry + 20, 'projection² 0.4, new part² 2.6', 'k-tick'),
      T(rx, ry + 44, 'drawn in the plane of X₁ and X₂', 'k-note'),
    ] : [
      T(rx, ry, '‖X₁‖² = 3.0', 'k-num'),
      T(rx, ry + 22, 'projection² 0.4', 'k-num'),
      T(rx, ry + 44, 'new part² 2.6', 'k-num-accent'),
      T(rx, ry + 84, 'drawn in the plane', 'k-note'),
      T(rx, ry + 106, 'of X₁ and X₂', 'k-note'),
    ];
    return [...read, sp, x1, pr, nw];
  };

  const softThreshold = L => {
    const ph = L.phone, S = DATA.soft_threshold, lam = S.lam;
    const A = ph ? k.plot({ x: 60, y: 62, w: 240, h: 190, xs: [-1, 1], ys: [-0.8, 0.8] })
      : k.plot({ x: 56, y: 62, w: 220, h: 200, xs: [-1, 1], ys: [-0.8, 0.8] });
    const B = ph ? k.plot({ x: 60, y: 372, w: 240, h: 170, xs: [-0.6, 0.9], ys: [-0.1, 0.7] })
      : k.plot({ x: 356, y: 62, w: 220, h: 200, xs: [-0.6, 0.9], ys: [-0.1, 0.7] });
    const soft = x => Math.sign(x) * Math.max(Math.abs(x) - lam, 0);
    const f = x => w => 0.5 * w * w - x * w + lam * Math.abs(w);
    const left = [
      rect(A.X(-lam), A.y0, A.X(lam) - A.X(-lam), A.h, { cls: 'l25-band' }),
      axes(A, { xTicks: [[-1, '−1'], [-lam, '−λ'], [lam, 'λ'], [1, '1']], yTicks: [[-0.5, '−0.5'], [0, '0'], [0.5, '0.5']] }),
      line(A.X(0), A.y0, A.X(0), A.y1, { cls: 'k-axis' }),
      curve(A, x => x, { from: -0.8, to: 0.8, cls: 'k-curve-soft' }),
      curve(A, soft, { cls: 'k-curve' }),
      ...S.pts.map(([x, w]) => dotAt(A.X(x), A.Y(w))),
      T(A.x0, A.y0 - 30, 'answer w for each x, λ = 0.25', 'k-name'),
      T(A.x1, A.y1 + 36, 'x', 'k-tick', 'end'),
      T(A.x0 - 8, A.y0 - 10, 'w', 'k-tick', 'end'),
      k.masked(A.X(0.6), A.Y(0.8) + 16, 'w = x', { anchor: 'middle', cls: 'k-tick' }),
      k.masked(A.X(0.62), A.Y(0.12), 'soft', { anchor: 'start', cls: 'k-num' }),
      T(A.X(0), A.y0 - 10, 'flat at 0', 'k-num-accent', 'middle'),
    ];
    const [w1, v1] = S.mins['0.1'], [w6, v6] = S.mins['0.6'];
    const right = [
      axes(B, { xTicks: [[-0.5, '−0.5'], [0, '0'], [0.35, '0.35'], [0.8, '0.8']], yTicks: [[0, '0'], [0.3, '0.3'], [0.6, '0.6']] }),
      line(B.X(0), B.y0, B.X(0), B.y1, { cls: 'k-axis' }),
      curve(B, f(0.1), { cls: 'k-curve' }),
      curve(B, f(0.6), { cls: 'k-curve-soft' }),
      dotAt(B.X(w1), B.Y(v1), 'l25-min-accent', 5.5),
      sq(B.X(w6), B.Y(v6), 'l25-min', 4.5),
      T(B.x0, B.y0 - 30, 'objective, λ = 0.25', 'k-name'),
      T(B.x1, B.y1 + 36, 'w', 'k-tick', 'end'),
      k.masked(B.X(0.05), B.Y(0.63), 'x = 0.1: solid', { anchor: 'start', cls: 'k-num' }),
      k.masked(B.X(0.05), B.Y(0.52), 'x = 0.6: dashed', { anchor: 'start', cls: 'k-tick' }),
      T(B.x0, B.y0 - 10, 'lowest at the kink: w = 0', 'k-num-accent'),
    ];
    return [...left, ...right];
  };

  const scales = L => {
    const ph = L.phone, S = DATA.scales, sl = L.slug;
    const side = ph ? 160 : 170;
    const at = ph ? [[70, 70], [70, 384]] : [[60, 70], [360, 70]];
    const mk = ([x, y]) => k.plot({ x, y, w: side, h: side, xs: [-0.1, 1.2], ys: [-0.1, 1.2] });
    const A = mk(at[0]), B = mk(at[1]);
    const ticks = { xTicks: [[0, '0'], [0.5, '0.5'], [1, '1']], yTicks: [[0.5, '0.5'], [1, '1']], zero: false, frame: true };
    const w4 = v => fmt(v, 4);
    const [ra, rb] = S.raw.w, [na, nb] = S.norm.w;
    const left = [
      T(A.x0 - 44, A.y0 - 44, 'raw units', 'k-name'),
      axes(A, ticks), T(A.x1, A.y1 + 36, 'w₁', 'k-tick', 'end'), T(A.x0 - 30, A.y0 + 4, 'w₂', 'k-tick', 'end'),
      head(sl, [[A.X(0), A.Y(0.62)], [A.X(0), A.y0 - 22]], 'l25-ok-arrow'),
      T(A.X(0) + 16, A.y0 - 14, 'perfect (0, 10,000)', 'l25-num-ok'),
      T(A.X(0) + 16, A.y0 + 20, 'far above', 'k-tick'),
      dotAt(A.X(ra), A.Y(rb), 'l25-dot-accent', 5.5),
      k.masked(A.X(ra), A.Y(rb) - 14, `ridge (${w4(ra)}, ${w4(rb)})`, { anchor: 'middle', cls: 'k-num-accent' }),
      T(A.x0 - 44, A.y1 + 64, `true risk ${fmt(S.raw.risk, 1)}`, 'k-num-accent'),
      T(A.x0 - 44, A.y1 + 84, 'perfect ‖w‖² = 10⁸', 'k-tick'),
    ];
    const right = [
      T(B.x0 - 44, B.y0 - 44, 'normalized units', 'k-name'),
      axes(B, ticks), T(B.x1, B.y1 + 36, 'w₁', 'k-tick', 'end'), T(B.x0 - 30, B.y0 + 4, 'w₂', 'k-tick', 'end'),
      circle(B.X(0), B.Y(1), 9, { cls: 'l25-ring-ok' }),
      dotAt(B.X(na), B.Y(nb), 'l25-dot', 4),
      T(B.X(0) + 16, B.Y(1) - 10, 'perfect (0, 1)', 'l25-num-ok'),
      T(B.X(0) + 16, B.Y(1) + 22, `ridge (${w4(na)}, ${w4(nb)})`, 'k-num'),
      T(B.x0 - 44, B.y1 + 64, 'true risk 9.5 × 10⁻⁶', 'l25-num-ok'),
      T(B.x0 - 44, B.y1 + 84, 'perfect ‖w‖² = 1', 'k-tick'),
    ];
    return [...left, ...right];
  };

  const transforms = L => {
    const ph = L.phone, R = DATA.transforms.rows;
    const rows = [
      ['centering, thousands', R.center, -200, 800, ['−200', '800'], true],
      ['unit range', R.unit, 0, 1, ['0', '1'], true],
      ['standardization', R.standard, -0.5, 2.5, ['−0.5', '2.5'], true],
      ['clipping at 5,000', R.clip, 0, 5000, ['0', '5,000'], false],
      ['sigmoid', R.sigmoid, 0.5, 1, ['0.5', '1'], false],
      ['log₁₀(1 + f)', R.log, 2, 6, ['2', '6'], false],
    ];
    const x0 = ph ? 24 : 214, x1 = ph ? 296 : 560, top = ph ? 66 : 62, gap = ph ? 60 : 42;
    const out = [
      dotAt(16 + 6, 24, 'l25-dot', 4.5), T(16 + 18, 28, 'an ordinary length'),
      sq(ph ? 22 : 216, ph ? 44 : 24, 'l25-outlier', 6), T(ph ? 34 : 228, ph ? 48 : 28, 'the 900,000-byte message'),
    ];
    rows.forEach(([name, vals, lo, hi, ends, piled], i) => {
      const y = top + i * gap + (ph ? 26 : 0);
      const X = v => x0 + (v - lo) / (hi - lo) * (x1 - x0);
      out.push(T(ph ? 16 : 16, ph ? y - 22 : y + 4, name, 'k-label'));
      out.push(line(x0, y, x1, y, { cls: 'k-axis' }));
      out.push(line(x0, y - 4, x0, y + 4, { cls: 'k-axis' }), line(x1, y - 4, x1, y + 4, { cls: 'k-axis' }));
      out.push(T(x0, y + 18, ends[0], 'k-tick', 'middle'), T(x1, y + 18, ends[1], 'k-tick', 'end'));
      vals.slice(0, 5).forEach(v => out.push(dotAt(X(v), y, 'l25-dot', 4)));
      out.push(sq(X(vals[5]), y, 'l25-outlier', 6));
      if (piled) {
        const a = X(Math.min(...vals.slice(0, 5))), b = X(Math.max(...vals.slice(0, 5)));
        out.push(path(`M${r2(a - 6)} ${y - 9}L${r2(a - 6)} ${y - 13}L${r2(b + 6)} ${y - 13}L${r2(b + 6)} ${y - 9}`, { cls: 'l25-bracket' }));
        out.push(T(b + 14, y - 8, 'five piled together', 'k-num-accent'));
      }
    });
    return out;
  };

  const autoencoder = L => {
    const ph = L.phone, sl = L.slug, A = DATA.autoencoder;
    const boxes = ph
      ? [[16, 20, 288, 44], [16, 112, 288, 44], [16, 204, 288, 44]]
      : [[16, 24, 136, 46], [216, 24, 110, 46], [390, 24, 194, 46]];
    const names = [['message x', '(2.4, 5)'], ['code', '(1, 0)'], ['reconstruction', 'center μ₁ = (2.2, 5.0)']];
    const [b0, b1, b2] = boxes.map(([x, y, w, h], i) => k.box(x, y, w, h, { name: names[i][0], sub: names[i][1] }));
    const link = (a, b, lab) => {
      const [ax, ay, aw, ah] = boxes[a], [bx, by] = boxes[b];
      return ph
        ? [head(sl, [[ax + aw / 2, ay + ah + 4], [ax + aw / 2, by - 6]], 'k-arrow'), T(ax + aw / 2 + 14, (ay + ah + by) / 2 + 5, lab, 'k-math')]
        : [head(sl, [[ax + aw + 4, ay + ah / 2], [bx - 6, ay + ah / 2]], 'k-arrow'), T((ax + aw + bx) / 2, ay + ah / 2 - 8, lab, 'k-math', 'middle')];
    };
    const enc = step(1, 'the encoder ψ turns the message into a code', g({ anim: appear(0.2) }, b0, ...link(0, 1, 'ψ'), b1));
    const dec = step(2, 'the decoder φ turns the code back into a point: the center', g({ anim: appear(1.2) }, ...link(1, 2, 'φ'), b2));
    const nx = 16, ny = ph ? 290 : 128;
    const notes = [
      T(nx, ny, 'two ways to restrict the pair', 'k-tick'),
      T(nx, ny + 26, 'PCA', 'k-name'), T(nx + 44, ny + 26, 'k < d; ψ and φ', 'k-label'), T(nx + 44, ny + 44, 'are matrices W and U', 'k-label'),
      T(nx, ny + 74, 'k-means', 'k-name'), T(nx + (ph ? 76 : 76), ny + 74, 'code has a single 1;', 'k-label'), T(nx + 76, ny + 92, 'φ returns that center', 'k-label'),
    ];
    const P = ph ? k.plot({ x: 60, y: 430, w: 236, h: 150, xs: [1.8, 4.1], ys: [-0.5, 6.5] })
      : k.plot({ x: 330, y: 112, w: 250, h: 150, xs: [1.8, 4.1], ys: [-0.5, 6.5] });
    const plotBase = [
      axes(P, { zero: false, frame: true, xTicks: [[2, '2'], [3, '3'], [4, '4']], yTicks: [[0, '0'], [3, '3'], [6, '6']] }),
      T(P.x1, P.y1 + 36, 'log₁₀ length', 'k-tick', 'end'),
      T(P.x0 - 30, P.y0 - 10, 'bangs', 'k-tick'),
      ...A.xs.map(([a, b]) => dotAt(P.X(a), P.Y(b), 'l25-dot', 4)),
      ...A.mus.map(([a, b]) => sq(P.X(a), P.Y(b), 'l25-centre', 5.5)),
      T(P.X(A.mus[0][0]) + 14, P.Y(A.mus[0][1]) - 12, 'μ₁', 'k-label'),
      T(P.X(A.mus[1][0]) - 12, P.Y(A.mus[1][1]) - 6, 'μ₂', 'k-label', 'end'),
    ];
    const misses = step(3, `every point sent to its center: reconstruction error ${fmt(A.error)}`, g({ anim: appear(2.2) },
      ...A.xs.map(([a, b], i) => { const [c, d] = A.mus[A.codes[i]]; return line(P.X(a), P.Y(b), P.X(c), P.Y(d), { cls: 'l25-miss' }); }),
      T(P.x1, P.y0 - 10, `reconstruction error ${fmt(A.error)}`, 'k-num-accent', 'end')));
    return [...notes, ...plotBase, enc, dec, misses];
  };

  const css = [
    '.k-fig .l25-dot { fill: var(--ink); }',
    '.k-fig .l25-hollow { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l25-dot-accent { fill: var(--accent); }',
    '.k-fig .l25-outlier { fill: none; stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l25-centre { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l25-chip { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l25-chip-on { fill: var(--ink); }',
    '.k-fig .l25-cell { fill: var(--paper-2); stroke: var(--rule); stroke-width: var(--line-hair); }', '.k-fig .l25-slot { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l25-tick { stroke: var(--ok); stroke-width: var(--line-mark); fill: none; stroke-linecap: round; stroke-linejoin: round; }',
    '.k-fig .l25-num-ok { font-family: var(--font-mono); font-size: var(--text-fig); fill: var(--ok); font-weight: var(--weight-medium); }',
    '.k-fig .l25-span { stroke: var(--ink-soft); stroke-width: var(--line-hair); stroke-dasharray: 6 4; }',
    '.k-fig .l25-vec { stroke: var(--ink); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l25-proj { stroke: var(--ink); stroke-width: var(--line-mark); }',
    '.k-fig .l25-new { stroke: var(--accent); stroke-width: var(--line-strong); stroke-dasharray: 2 4; stroke-linecap: round; fill: none; }',
    '.k-fig .l25-right { stroke: var(--ink-soft); stroke-width: var(--line-hair); fill: none; }',
    '.k-fig .l25-band { fill: var(--accent-soft); }',
    '.k-fig .l25-min-accent { fill: var(--accent); }',
    '.k-fig .l25-min { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l25-ok-arrow { stroke: var(--ok); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l25-ring-ok { fill: none; stroke: var(--ok); stroke-width: var(--line-strong); }',
    '.k-fig .l25-bracket { stroke: var(--accent); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l25-miss { stroke: var(--accent); stroke-width: var(--line-strong); stroke-dasharray: 2 3; stroke-linecap: round; }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 25 · feature selection and generation', css, body: (kk, L) => body(L),
  });

  const O = DATA.omp, S = DATA.scales, A = DATA.autoencoder;
  return [
    fig('selection-map', [288, 424], 'Three ways to shape features',
      'Three lanes, one per part of the lesson. Lane 1, feature selection: a block of sixteen small squares standing for the d = 20,000 features, three of them filled, and an arrow labelled select leading to just the three filled squares, k kept. Lane 2, manipulation: a number line of raw byte lengths with five dots piled at the left and one far right, an arrow labelled transform, and the same six lengths after a logarithm, spread out. Lane 3, feature learning: a box labelled message, an arrow labelled learn ψ, and a row of four cells, a new feature vector.',
      'Selection keeps a few of the given features, manipulation changes the scale or shape of one feature, and feature learning lets the data build a new feature vector.',
      selectionMap),
    fig('filter-blind', [272, 474], 'Zero correlation, indispensable',
      'Two 2-by-2 grids over link (−1 or +1, across) and the label (junk +1 or keep −1, down), built from the eight messages. Left grid, link alone: every cell holds two messages, junk drawn filled and keep hollow, so each link column has 2 junk of 4; a note says the mix is the same in both columns, correlation 0. Right grid, link with old: each cell shows its value of old (0, 1, −1, 0) and the sum link + 2·old, which equals the cell’s label in all four cells, marked with a tick.',
      'On its own, link splits the messages into two columns with the same mix of junk and keep, so its correlation is zero. Next to old, link + 2·old equals the label in every cell.',
      filterBlind),
    fig('omp-projection', [290, 372], 'The new part of X₁',
      `Drawn in the plane through X₁ and X₂, two columns of six numbers. A dashed line through the origin is everything X₂ can make; X₂ is an arrow along it of length ${fmt(O.x2_len)}. X₁ is an arrow up and to the right. Its projection onto the line is a thick segment, 0.2 times X₂. From the end of the projection, a dotted arrow rises at a right angle to the tip of X₁: the new part u₁. Readouts: squared length of X₁ is 3.0, of the projection 0.4, of the new part 2.6. In motion: the line and X₂, then X₁, then the projection, then the new part.`,
      'X₁ splits into a piece along X₂, which X₂ could already make, and a new part u₁ at a right angle to it. Their squared lengths add up: 3.0 = 0.4 + 2.6.',
      ompProjection, 4),
    fig('soft-threshold', [320, 600], 'Shrink, then stop at zero',
      'Left: the answer w against x for λ = 0.25. A shaded band covers x from −λ to λ; inside it the solid soft-thresholding line is flat at 0, outside it rises with slope 1, a distance λ below the dashed line w = x. The five worked inputs −0.9, −0.2, 0.1, 0.25 and 0.6 sit on it as dots, at −0.65, 0, 0, 0 and 0.35. Right: the objective one half w squared minus x w plus λ times |w| against w, solid for x = 0.1 with its lowest point exactly at the kink w = 0, and dashed for x = 0.6 with its lowest point at w = 0.35.',
      'Soft thresholding moves x towards zero by λ and stops at zero, so every x between −λ and λ gives w = 0. For x = 0.1 the lowest point of the objective is the kink at w = 0; for x = 0.6 it is the smooth bottom at 0.35.',
      softThreshold),
    fig('scales', [346, 644], 'Same data, other units',
      `Two panels of the weight plane, w₁ across and w₂ up, both from 0 to 1.2. Raw units: ridge’s answer is a dot at (${fmt(S.raw.w[0], 4)}, ${fmt(S.raw.w[1], 4)}), near the w₁ axis, with true risk 0.1; an arrow at the left edge points up to the perfect predictor (0, 10,000), far above the panel, whose squared length is 10 to the 8. Normalized units: the perfect predictor (0, 1) is a ring, and ridge’s answer (${fmt(S.norm.w[0], 4)}, ${fmt(S.norm.w[1], 4)}) sits inside it, with true risk 9.5 times 10 to the minus 6; the perfect predictor’s squared length is 1.`,
      'In raw units the perfect predictor is too long for ridge’s price, and ridge settles near the noisy feature. After normalizing, the perfect predictor has length 1 and ridge lands on it.',
      scales),
    fig('transforms', [312, 450], 'One outlier sets the scale',
      'Six number lines, one per transformation of the lengths 120, 450, 800, 2,300, 5,100 and 900,000 bytes. Five ordinary lengths are dots; the 900,000-byte message is a hollow square. Centering in thousands, from −200 to 800: the five dots sit together near −150, the square near 750. Unit range, 0 to 1: the five dots sit at 0 to 0.01, the square at 1. Standardization, −0.5 to 2.5: the five at about −0.45, the square at 2.24. These three rows carry a bracket: five piled together. Clipping at 5,000: dots at 120, 450, 800 and 2,300, with 5,100 and the square both at 5,000. Sigmoid, 0.5 to 1: dots from 0.53 to 0.99, square at 1.0. Logarithm base 10 of 1 plus f, 2 to 6: dots from 2.08 to 3.71, square at 5.95.',
      'With centering, unit range and standardization the 900,000-byte message sets the scale, and the five ordinary lengths pile up together. Clipping, the sigmoid and the logarithm keep them apart.',
      transforms),
    fig('autoencoder', [310, 640], 'k-means as an auto-encoder',
      `Top: a pipeline. The message x = (2.4, 5) goes through the encoder ψ to the code (1, 0), then through the decoder φ to the reconstruction, center μ₁ = (2.2, 5.0). Below left, two ways to restrict the pair: PCA, with k < d and ψ and φ the matrices W and U; k-means, with a code holding a single 1 and φ returning that center. Below right: the six messages as dots in the plane of log₁₀ length and bangs, the two centers as squares, and a dotted line from each message to its center; the reconstruction error is ${fmt(A.error)}. In motion: the encoding, the decoding, then every message joined to its center.`,
      `The k-means encoder writes down which center is nearest, and the decoder returns that center. The squared lengths of the dotted lines add up to the reconstruction error, ${fmt(A.error)}. With each center moved to the exact average of its group it would be 2.84, the k-means cost.`,
      autoencoder, 3),
  ];
};
