import { readFileSync } from 'node:fs';

const DATA = JSON.parse(readFileSync(new URL('../data/figures.json', import.meta.url), 'utf8'));

export default k => {
  const { g, line, path, rect, circle, text, arrow, step, check } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const T = (x, y, s, cls = 'k-label', anchor = 'start') => text(x, y, s, { anchor, cls });
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(p => (typeof p === 'string' ? esc(p)
      : p.sub ? `<tspan class="l28-sub" dy="4">${esc(p.sub)}</tspan><tspan dy="-4">​</tspan>`
        : `<tspan class="l28-sub" dy="-6">${esc(p.sup)}</tspan><tspan dy="6">​</tspan>`)).join('')}</text>`;
  const D = '𝒟';
  const LD = ['L', { sub: D }, '(h)'];
  const LS = ['L', { sub: 'S' }, '(h)'];
  const num = v => v.toLocaleString('en-US');

  const ceilingFloor = L => {
    const ph = L.phone, sl = L.slug;
    const x0 = ph ? 16 : 24, x1 = ph ? 304 : 576;
    const X = v => x0 + (Math.log10(v) - 1) / 6 * (x1 - x0);
    const floorV = 80.47, twoV = 268, ceilV = 547743, certN = 500, cleanCeil = 2240, certC = 76;
    const sTop = ph ? 108 : 76, sH = 28, sBot = sTop + sH;
    const fx = X(floorV), tx = X(twoV), cx = X(ceilV), kx = X(certN);
    const decades = [1, 2, 3, 4, 5, 6, 7].map(e => X(10 ** e));
    const bandLabels = ph
      ? [T(x1, 40, 'certified for ERM', 'k-label', 'end'), T((fx + cx) / 2, 64, 'neither theorem decides', 'k-label', 'middle'), T(x0, 88, 'no learner can', 'k-label')]
      : [T(x0, sTop - 10, 'no learner can'), T((fx + cx) / 2, sTop - 10, 'neither theorem decides', 'k-label', 'middle'), T(x1, sTop - 10, 'certified for ERM', 'k-label', 'end')];
    const okMark = ph ? check(x1 - 140, 36, { cls: 'k-check l28-check' }) : check(x1 - 136, sTop - 14, { cls: 'k-check l28-check' });
    const cTop = ph ? 290 : 216, cH = 12;
    const ccx = X(cleanCeil), ckx = X(certC);
    const cleanLabels = ph
      ? [rich(x0, cTop + cH + 20, ['certificate ', '76'], 'k-num-accent'), T(ccx, cTop + cH + 40, 'ceiling 2,240', 'k-num', 'middle')]
      : [T(ckx, cTop + cH + 20, 'certificate 76', 'k-num-accent', 'middle'), T(ccx, cTop + cH + 20, 'ceiling 2,240', 'k-num', 'middle')];
    return [
      T(x0, ph ? 18 : 30, ph ? 'Noisy line, ε = 0.1, δ = 0.05' : 'Noisy line: d = 2, ε = 0.1, δ = 0.05', 'k-name'),
      bandLabels, okMark,
      rect(x0, sTop, tx - x0, sH, { fill: `url(#${sl}-hatch)`, cls: 'k-bar-hatch' }),
      rect(tx, sTop, cx - tx, sH, { cls: 'l28-plain' }),
      line(fx, sTop, fx, sBot + 4, { cls: 'k-axis' }),
      rect(cx, sTop, x1 - cx, sH, { cls: 'l28-ok' }),
      line(kx, sTop - 4, kx, sBot + 4, { cls: 'l28-cert' }),
      T(kx + 6, sTop + sH / 2 + 4, 'certificate 500', 'k-num-accent'),
      ph ? [T(x0, sBot + 84, 'hatched: ruled out, up to 268', 'k-tick'), T(x0, sBot + 102, 'tick: where the floor formula stops', 'k-tick')]
        : T((x0 + x1) / 2, sBot + 64, 'hatched: ruled out, up to 268. The tick is where the floor formula stops.', 'k-tick', 'middle'),
      decades.map(x => line(x, sBot, x, sBot + 5, { cls: 'k-axis' })),
      T(ph ? x0 : fx, sBot + 22, 'floor 80.47', 'k-num', ph ? 'start' : 'middle'),
      T(ph ? x1 : cx, sBot + 22, 'ceiling 547,743', 'k-num', ph ? 'end' : 'middle'),
      T(x0, sBot + 44, '10', 'k-tick'),
      T((x0 + x1) / 2, sBot + (ph ? 64 : 44), 'labels, log scale', 'k-tick', 'middle'),
      T(x1, sBot + 44, '10,000,000', 'k-tick', 'end'),
      T(x0, cTop - 12, ph ? 'Clean line' : 'Clean line: one interval is perfect', 'k-name'),
      T(x1, cTop - 12, 'certified for ERM', 'k-label', 'end'),
      rect(x0, cTop, ccx - x0, cH, { cls: 'l28-plain' }),
      rect(ccx, cTop, x1 - ccx, cH, { cls: 'l28-ok' }),
      line(ckx, cTop - 4, ckx, cTop + cH + 4, { cls: 'l28-cert' }),
      cleanLabels,
    ];
  };

  const CHAIN = [
    ['count the loss vectors', [['|A| = number of labellings of x', { sub: '1' }, ', …, x', { sub: 'm' }]], [['|A| = labellings of x', { sub: '1' }, ', …, x', { sub: 'm' }]]],
    ['Sauer’s lemma', [['|A| ≤ (em/d)', { sup: 'd' }]], [['|A| ≤ (em/d)', { sup: 'd' }]]],
    ['Massart’s lemma', [['R(A) ≤ √(2d log(em/d) / m)']], [['R(A) ≤ √(2d log(em/d) / m)']]],
    ['lesson 26, one side', [[...LD, ' − ', ...LS, ' ≤ √(8d log(em/d) / m) + √(2 log(4/δ) / m)']],
      [[...LD, ' − ', ...LS, ' ≤'], ['√(8d log(em/d) / m) + √(2 log(4/δ) / m)']]],
    ['flip loss, union bound', [['|', ...LD, ' − ', ...LS, '| ≤ 2√((8d log(em/d) + 2 log(4/δ)) / m)']],
      [['|', ...LD, ' − ', ...LS, '| ≤'], ['2√((8d log(em/d) + 2 log(4/δ)) / m)']]],
    ['solve for m', [['m ≥ (64d log(64/ε', { sup: '2' }, ') + 16 log(4/δ)) / ε', { sup: '2' }]],
      [['m ≥ (64d log(64/ε', { sup: '2' }, ') + 16 log(4/δ)) / ε', { sup: '2' }]]],
    ['ERM needs ε/2', [['m ≥ (256d log(256/ε', { sup: '2' }, ') + 64 log(4/δ)) / ε', { sup: '2' }]],
      [['m ≥ (256d log(256/ε', { sup: '2' }, ')'], ['     + 64 log(4/δ)) / ε', { sup: '2' }]]],
  ];

  const ceilingChain = L => {
    const ph = L.phone, sl = L.slug;
    const out = [];
    if (!ph) {
      const bx = 16, bw = 196, bh = 36, pitch = 52, top = 16;
      CHAIN.forEach(([name, f], i) => {
        const y = top + i * pitch, last = i === CHAIN.length - 1;
        out.push(rect(bx, y, bw, bh, { cls: last ? 'k-box-accent' : 'k-box', rx: 6 }));
        out.push(T(bx + 12, y + bh / 2 + 5, name, last ? 'k-name-accent' : 'k-name'));
        out.push(rich(bx + bw + 12, y + bh / 2 + 5, f[0], 'l28-math'));
        if (!last) out.push(arrow(sl, [[bx + 28, y + bh + 1], [bx + 28, y + pitch - 2]]));
      });
      out.push(T(bx, top + CHAIN.length * pitch + 12, 'Each step feeds the next, from a count of loss vectors to a number of labels.', 'k-note'));
    } else {
      let y = 12;
      CHAIN.forEach(([name, , f], i) => {
        const last = i === CHAIN.length - 1, bh = 30 + f.length * 20;
        out.push(rect(16, y, 288, bh, { cls: last ? 'k-box-accent' : 'k-box', rx: 6 }));
        out.push(T(28, y + 21, name, last ? 'k-name-accent' : 'k-name'));
        f.forEach((parts, j) => out.push(rich(28, y + 42 + j * 20, parts, 'l28-math-s')));
        if (!last) out.push(arrow(sl, [[40, y + bh + 1], [40, y + bh + 15]]));
        y += bh + 16;
      });
      out.push(T(16, y + 8, 'Each step feeds the next.', 'k-note'));
    }
    return out;
  };

  const meet = L => {
    const ph = L.phone, sl = L.slug;
    const x0 = ph ? 16 : 24, x1 = ph ? 304 : 576, W = x1 - x0;
    const a = x0 + W * 0.3, b = x0 + W * 0.7;
    const row = (y, name, lo, hi, gap) => [
      T(x0, y, name, 'k-name'),
      rect(x0, y + 30, a - x0, 30, { fill: `url(#${sl}-hatch)`, cls: 'k-bar-hatch' }),
      rect(a, y + 30, b - a, 30, { cls: 'l28-plain' }),
      rect(b, y + 30, x1 - b, 30, { cls: 'l28-ok' }),
      T(x0, y + 22, 'no learner can', 'k-label'),
      T(x1, y + 22, 'ERM can', 'k-label', 'end'),
      rich(a, y + 78, lo, 'k-num', 'middle'),
      rich(b, y + 78, hi, 'k-num', 'middle'),
      T((x0 + x1) / 2, y + (ph ? 100 : 50), gap, ph ? 'k-tick' : 'k-label', 'middle'),
    ];
    return [
      row(ph ? 20 : 28, ph ? 'Noisy mail' : 'Noisy mail: both ends grow like d/ε²', ['d/ε', { sup: '2' }], ['d log(1/ε)/ε', { sup: '2' }], ph ? 'between: a log and constants' : 'a log, constants'),
      row(ph ? 160 : 150, ph ? 'Clean mail' : 'Clean mail: d/ε is enough, up to a log', ['log(1/δ)/ε'], ['d log(1/ε)/ε'], ph ? 'the floor’s d/ε is not proved here' : 'd/ε floor: not here'),
      T((x0 + x1) / 2, ph ? 300 : 262, ph ? 'more labels →' : 'more labels →   (δ terms and constants left out of the noisy row)', 'k-tick', 'middle'),
    ];
  };

  const TW = DATA.two_worlds;
  const twoWorlds = L => {
    const ph = L.phone, sl = L.slug;
    const panels = ph
      ? TW.map((_, i) => ({ x: 16, y: 60 + i * 140, w: 288, h: 62 }))
      : TW.map((_, i) => ({ x: 16 + i * 196, y: 60, w: 176, h: 106 }));
    const out = [];
    TW.forEach((r, i) => {
      const P = panels[i], m = r.m;
      const peak = Math.max(...r.junk) * (m + 1);
      const X = f => P.x + f * P.w;
      const Y = v => P.y + P.h - v * (m + 1) / peak * (P.h - 8);
      const stepPath = vals => {
        let d = `M${r2(X(0))} ${r2(Y(0))}`;
        vals.forEach((v, kk) => {
          const a = Math.max(0, (kk - 0.5) / m), b = Math.min(1, (kk + 0.5) / m);
          d += `L${r2(X(a))} ${r2(Y(v))}L${r2(X(b))} ${r2(Y(v))}`;
        });
        return d + `L${r2(X(1))} ${r2(Y(0))}`;
      };
      const shared = r.junk.map((v, kk) => Math.min(v, r.keep[kk]));
      const base = P.y + P.h;
      out.push(step(i + 1, `m = ${m} labels: the two worlds overlap; the majority vote is wrong ${r.vote_fail} of the time`,
        g({ anim: { k: 'in', d: i * 1.4 + 0.2, len: 0.8 } },
          T(P.x, P.y - 12, `m = ${m}`, 'k-name'),
          path(stepPath(shared) + 'Z', { fill: `url(#${sl}-hatch)`, cls: 'l28-shared' }),
          path(stepPath(r.junk), { cls: 'k-curve' }),
          path(stepPath(r.keep), { cls: 'k-curve-soft' }),
          line(P.x, base, P.x + P.w, base, { cls: 'k-axis' }),
          [[0, '0'], [0.5, '0.5'], [1, '1']].map(([f, s]) => g({}, line(X(f), base, X(f), base + 4, { cls: 'k-axis' }),
            T(X(f), base + 18, s, 'k-tick', f === 0 ? 'start' : f === 1 ? 'end' : 'middle'))),
          ph ? T(P.x, base + 38, `majority vote wrong: ${r.vote_fail.toFixed(3)}`, 'k-num')
            : [T(P.x, base + 38, 'majority vote', 'k-label'), T(P.x, base + 56, `wrong: ${r.vote_fail.toFixed(3)}`, 'k-num')])));
    });
    const ly = ph ? 60 + 2 * 140 + 62 + 76 : 262;
    const items = [
      [(x, y) => line(x, y - 4, x + 26, y - 4, { cls: 'k-curve k-legend-line' }), 'junk world: 55% of labels say junk'],
      [(x, y) => line(x, y - 4, x + 26, y - 4, { cls: 'k-curve-soft k-legend-line' }), 'keep world: 45% of labels say junk'],
      [(x, y) => rect(x + 4, y - 11, 18, 13, { fill: `url(#${sl}-hatch)`, cls: 'k-bar-hatch' }), ph ? 'counts both worlds produce' : 'counts both worlds produce: no rule can dodge this'],
    ];
    out.push(T(16, 18, ph ? 'Across: fraction of labels saying junk.' : 'Across: the fraction of the m labels that say junk. Up: how likely it is.', 'k-tick'));
    items.forEach(([mk, label], i) => {
      const x = ph ? 16 : (i < 2 ? 16 + i * 292 : 16), y = ph ? ly + i * 22 : ly + (i < 2 ? 0 : 24);
      out.push(mk(x, y), T(x + 34, y, label));
    });
    if (ph) out.push(T(16, ly + 3 * 22, 'no rule can dodge these'));
    return out;
  };

  const DC = DATA.d_coins;
  const dCoins = L => {
    const ph = L.phone;
    const perRow = ph ? 5 : 10, pitch = ph ? 60 : 56, x0 = ph ? 16 + 30 : 24 + 28;
    const rowH = ph ? 124 : 150, top = ph ? 10 : 6;
    const arm = 20, pivotY = i => top + 96 + Math.floor(i / perRow) * rowH;
    const cxOf = i => x0 + (i % perRow) * pitch;
    const tilt = i => (DC.junk[i] > DC.keep[i] ? 6 : DC.junk[i] < DC.keep[i] ? -6 : 0);
    const seen = DC.junk.map(() => [0, 0]);
    const tokens = DC.drops.map(([i, y], n) => {
      const side = y === 1 ? 0 : 1;
      const h = seen[i][side]++;
      const ex = cxOf(i) + (side === 0 ? -arm + 2 : arm - 2);
      const ey = pivotY(i) - 8 + (side === 0 ? tilt(i) : -tilt(i));
      const ty = ey - 9 - h * 10;
      return { n, el: rect(ex - 4, ty, 8, 8, { cls: y === 1 ? 'l28-junk' : 'l28-keep' }) };
    });
    const batch = (a, b) => tokens.filter(t => t.n >= a && t.n < b).map(t => t.el);
    const bar = (i, t) => line(cxOf(i) - arm - 4, pivotY(i) - 8 + t, cxOf(i) + arm + 4, pivotY(i) - 8 - t, { cls: 'l28-beam' });
    const idx = DC.junk.map((_, i) => i);
    const statics = idx.map(i => g({},
      path(`M${cxOf(i)} ${pivotY(i) - 8}L${cxOf(i) - 7} ${pivotY(i) + 4}L${cxOf(i) + 7} ${pivotY(i) + 4}Z`, { cls: 'l28-pivot', fill: undefined }),
      T(cxOf(i), pivotY(i) + 22, 'c' + String(i + 1).split('').map(ch => '₀₁₂₃₄₅₆₇₈₉'[ch]).join(''), 'k-tick', 'middle'),
      rect(cxOf(i) - 9, pivotY(i) + 30, 18, 18, { cls: 'l28-hidden', rx: 3 }),
      T(cxOf(i), pivotY(i) + 44, '?', 'k-num', 'middle')));
    const noteY = ph ? top + 96 + rowH + 76 : top + 96 + 78;
    const notes = ph
      ? ['Each beam tips toward its larger', 'pile: the majority vote. A level', 'beam is a coin flip. The boxes hide', 'each message’s direction; every', 'beam guessed backwards costs ρ/d', 'in true risk.']
      : ['Each beam tips toward its larger pile: that is the majority vote. A level', 'beam is a coin flip. The boxes hide each message’s direction, and every', 'beam guessed backwards costs ρ/d in true risk.'];
    const legendY = ph ? 16 : 18;
    return [
      rect(16, legendY - 9, 8, 8, { cls: 'l28-junk' }), T(30, legendY, 'label says junk'),
      rect(ph ? 160 : 170, legendY - 9, 8, 8, { cls: 'l28-keep' }), T(ph ? 174 : 184, legendY, 'label says keep'),
      ph ? '' : T(584, legendY, '10 messages, ρ = 0.2, 30 labels', 'k-tick', 'end'),
      statics,
      step(1, 'labels 1 to 10 land on random beams', g({ anim: { k: 'move', dy: -24, d: 0.2, len: 0.8 } }, g({ anim: { k: 'in', d: 0.2, len: 0.5 } }, batch(0, 10)))),
      step(2, 'labels 11 to 20 land', g({ anim: { k: 'move', dy: -24, d: 1.3, len: 0.8 } }, g({ anim: { k: 'in', d: 1.3, len: 0.5 } }, batch(10, 20)))),
      step(3, 'labels 21 to 30 land', g({ anim: { k: 'move', dy: -24, d: 2.4, len: 0.8 } }, g({ anim: { k: 'in', d: 2.4, len: 0.5 } }, batch(20, 30)))),
      step(4, 'each beam tips toward the side with more labels',
        g({ cls: 'k-ghost', anim: { k: 'fade', o0: 1, d: 3.5, len: 0.6 } }, idx.map(i => bar(i, 0))),
        g({ anim: { k: 'in', d: 3.5, len: 0.6 } }, idx.map(i => bar(i, tilt(i))))),
      step(5, 'each beam guessed backwards costs rho over d', g({ anim: { k: 'in', d: 4.5, len: 0.6 } }, notes.map((s, j) => T(16, noteY + j * 20, s)))),
    ];
  };

  const symmetricDifference = L => {
    const ph = L.phone, sl = L.slug;
    const ax0 = ph ? 16 : 176, ax1 = ph ? 304 : 576;
    const X = v => ax0 + v * (ax1 - ax0);
    const c = [0.35, 0.6], h = [0.2, 0.7];
    const rows = ph ? [64, 120, 176] : [52, 96, 140];
    const bh = 18, axisY = ph ? 220 : 184;
    const names = ['c, the truth', 'h, a hypothesis', 'h △ c, the mistake region'];
    const nameAt = (i, y) => (ph ? T(16, y - 8, names[i], 'k-name') : T(16, y + bh / 2 + 5, names[i], 'k-name'));
    const spans = ph ? [...rows.map(y => [y, y + bh]), [rows[2] + bh, axisY]] : [[rows[0] - 6, axisY]];
    return [
      T(16, 18, ph ? 'Bars: the scores each one calls junk.' : 'Each bar marks the spam scores that one calls junk.', 'k-tick'),
      [h[0], c[0], c[1], h[1]].map(v => spans.map(([a, b]) => line(X(v), a, X(v), b, { cls: 'k-guide' }))),
      nameAt(0, rows[0]), rect(X(c[0]), rows[0], X(c[1]) - X(c[0]), bh, { cls: 'l28-truth' }),
      nameAt(1, rows[1]), rect(X(h[0]), rows[1], X(h[1]) - X(h[0]), bh, { cls: 'k-bar' }),
      nameAt(2, rows[2]),
      [[h[0], c[0]], [c[1], h[1]]].map(([a, b]) => rect(X(a), rows[2], X(b) - X(a), bh, { fill: `url(#${sl}-hatch)`, cls: 'k-bar-hatch' })),
      line(ax0, axisY, ax1, axisY, { cls: 'k-axis' }),
      T(ax0, axisY + 18, '0', 'k-tick'), T(ax1, axisY + 18, '1', 'k-tick', 'end'),
      T((ax0 + ax1) / 2, axisY + 18, 'spam score', 'k-tick', 'middle'),
      T(ph ? 16 : ax0, axisY + 46, ph ? 'Shaded: h says junk, c says keep.' : 'Shaded: h says junk and c says keep, on both sides of c.', 'k-label'),
      ph ? [T(16, axisY + 68, 'True risk of h = mass of', 'k-num-accent'), T(16, axisY + 86, 'the shaded region.', 'k-num-accent')]
        : T(ax0, axisY + 68, 'True risk of h = mass of the shaded region.', 'k-num-accent'),
    ];
  };

  const GH = DATA.ghost;
  const COLS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const MARKED = [2, 4, 5, 8, 9];
  const SWAPS = [4, 8];
  const ROW = 120;
  const ghostSwap = L => {
    const ph = L.phone;
    const G = ph ? { x0: 16, p: 30, w: 26, h: 34, top: 56 } : { x0: 40, p: 52, w: 40, h: 40, top: 56 };
    const bot = G.top + ROW;
    const bx = i => G.x0 + (i - 1) * G.p;
    const cx = i => bx(i) + G.w / 2;
    const dot = (i, y) => (MARKED.includes(i) ? circle(cx(i), y + G.h / 2, ph ? 5 : 7, { cls: 'l28-mark' }) : '');
    const realBox = (i, y, marked = false) => g({}, rect(bx(i), y, G.w, G.h, { cls: 'k-box', rx: 6 }), marked ? circle(cx(i), y + G.h / 2, ph ? 5 : 7, { cls: 'l28-mark' }) : '');
    const ghostBox = (i, y) => g({}, rect(bx(i), y, G.w, G.h, { cls: 'l28-ghost', rx: 6 }), dot(i, y));
    const still = COLS.filter(i => !SWAPS.includes(i));
    const swapAt = (i, d) => [
      g({ anim: { k: 'move', dy: -ROW, d, len: 1 } }, g({ anim: { k: 'in', d: 0.2, len: 0.6 } }, realBox(i, bot))),
      g({ anim: { k: 'move', dy: ROW, d, len: 1 } }, g({ anim: { k: 'in', d: 1, len: 0.6 } }, ghostBox(i, G.top))),
    ];
    const swapMark = (i, d) => g({ anim: { k: 'in', d: d + 0.6, len: 0.6 } },
      arrow(L.slug, [[cx(i) - 5, G.top + G.h + 6], [cx(i) - 5, bot - 6]], { tone: 'accent' }),
      arrow(L.slug, [[cx(i) + 5, bot - 6], [cx(i) + 5, G.top + G.h + 6]], { tone: 'accent' }),
      T(cx(i) + 12, (G.top + G.h + bot) / 2 + 4, 'swap', 'k-num-accent'));
    const noteY = bot + G.h + 54;
    const notes = ph
      ? [['Before the swaps, S held none of'], ['the 5 marked points. A random half'], ['of the 20 misses all 5 in only'], ['3,003 of 184,756 ways: 0.0163,'], ['under (1 − 5/20)¹⁰ = 0.056.']]
      : [['Before the swaps, S held none of the 5 marked points. A random half of'], ['the 20 misses all 5 in only 3,003 of 184,756 ways: 0.0163, under the'], ['bound (1 − 5/20)¹⁰ = 0.056.']];
    return [
      step(1, 'the training sequence S, 10 points', g({ anim: { k: 'in', d: 0.2, len: 0.6 } },
        rich(G.x0, G.top - 14, ph ? ['S: the training sequence'] : ['S: the training sequence, m = 10 points'], 'k-name'),
        still.map(i => realBox(i, G.top)))),
      step(2, 'the ghost sample T, 10 points, 5 of them marked', g({ anim: { k: 'in', d: 1, len: 0.6 } },
        rich(G.x0, bot + G.h + 22, ph ? ['T: the ghost sample; ● marked'] : ['T: the ghost sample, never collected; ● a marked point'], 'k-name'),
        still.map(i => ghostBox(i, bot)))),
      step(3, 'a swap at position 4 brings a marked point into S', g({}, swapAt(4, 2)), swapMark(4, 2)),
      step(4, 'a swap at position 8 brings another marked point into S', g({}, swapAt(8, 3.4)), swapMark(8, 3.4)),
      step(5, `a random half misses all five marked points with chance ${GH.miss_all}`,
        g({ anim: { k: 'in', d: 4.8, len: 0.6 } }, notes.map((parts, j) => rich(G.x0, noteY + j * 20, parts, 'k-label')))),
    ];
  };

  const EN = DATA.eps_net;
  const epsNet = L => {
    const ph = L.phone;
    const x0 = 16, x1 = ph ? 304 : 584;
    const X = v => x0 + v * (x1 - x0);
    const A = EN['20'], B = EN['100'];
    const yA = ph ? 92 : 76, yB = ph ? 262 : 216;
    const rug = (pts, y) => pts.map(v => line(X(v), y - 7, X(v), y + 7, { cls: 'l28-rug' }));
    const mid = (A.gap_from + A.gap_to) / 2;
    const miss = [mid - 0.05, mid + 0.05];
    const bracket = (a, b, y, cls) => path(`M${r2(X(a))} ${y + 6}L${r2(X(a))} ${y}L${r2(X(b))} ${y}L${r2(X(b))} ${y + 6}`, { cls });
    const ends = y => [T(x0, y + 26, '0', 'k-tick'), T(x1, y + 26, '1', 'k-tick', 'end')];
    return [
      T(x0, ph ? 20 : 22, ph ? '20 scores: not an ε-net' : '20 scores: not an ε-net for intervals, ε = 0.1', 'k-name'),
      line(x0, yA, x1, yA, { cls: 'k-axis' }), rug(A.points, yA), ends(yA),
      bracket(A.gap_from, A.gap_to, yA - 20, 'l28-bracket'),
      T(X(mid), yA - 26, `gap ${A.gap.toFixed(2)}`, 'k-num-accent', 'middle'),
      rect(X(miss[0]), yA - 4, X(miss[1]) - X(miss[0]), 8, { cls: 'l28-miss' }),
      ph ? [T(x0, yA + 50, 'The interval of mass 0.1 drawn in the'), T(x0, yA + 70, 'gap holds no score: missed.')]
        : T(x0, yA + 50, 'The interval of mass 0.1 drawn in the gap holds no score: it is missed.'),
      T(x0, yB - 46, ph ? '100 scores: an ε-net' : '100 scores: an ε-net for intervals, ε = 0.1', 'k-name'),
      line(x0, yB, x1, yB, { cls: 'k-axis' }), rug(B.points, yB), ends(yB),
      bracket(B.gap_from, B.gap_to, yB - 20, 'l28-bracket-ok'),
      T(X(B.gap_to) + 6, yB - 16, `widest gap ${B.gap.toFixed(2)} < 0.1`, 'k-num'),
      ph ? [T(x0, yB + 50, 'Every interval of mass 0.1 holds'), T(x0, yB + 70, 'at least one score.')]
        : T(x0, yB + 50, 'Every interval of mass 0.1 holds at least one score.'),
    ];
  };

  const css = [
    '.k-fig .l28-sub { font-size: var(--text-fig); }',
    '.k-fig .l28-math { font-family: var(--font-math); font-style: italic; font-size: var(--text-fig-name); fill: var(--ink); }',
    '.k-fig .l28-math .l28-sub { font-size: var(--text-fig); }',
    '.k-fig .l28-math-s { font-family: var(--font-math); font-style: italic; font-size: var(--text-fig-tick); fill: var(--ink); }',
    '.k-fig .l28-plain { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l28-ok { fill: var(--ok-soft); stroke: var(--ok); stroke-width: var(--line-strong); }',
    '.k-fig .l28-check .k-mark-ok { stroke: var(--ok); }',
    '.k-fig .l28-cert { stroke: var(--accent); stroke-width: var(--line-mark); }',
    '.k-fig .l28-shared { stroke: none; }',
    '.k-fig .l28-junk { fill: var(--ink); }',
    '.k-fig .l28-keep { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l28-beam { stroke: var(--ink); stroke-width: var(--line-mark); stroke-linecap: round; }',
    '.k-fig .l28-pivot { fill: var(--ink-soft); }',
    '.k-fig .l28-hidden { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: var(--line-hair); stroke-dasharray: 3 3; }',
    '.k-fig .l28-truth { fill: var(--ok-soft); stroke: var(--ok); stroke-width: var(--line-strong); }',
    '.k-fig .l28-ghost { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 5 4; }',
    '.k-fig .l28-mark { fill: var(--ink); }',
    '.k-fig .l28-rug { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l28-bracket { stroke: var(--accent); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l28-bracket-ok { stroke: var(--ink-soft); stroke-width: var(--line-strong); fill: none; stroke-dasharray: 4 3; }',
    '.k-fig .l28-miss { fill: var(--accent); }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 28 · proving the fundamental theorem', css, body: (kk, L) => body(L),
  });

  const tw = TW.map(r => r.vote_fail.toFixed(3));
  return [
    fig('meet', [276, 320], 'Floor and ceiling have the same shape',
      'Two schematic lines of label budgets, without numbers. Noisy mail: for small epsilon and delta, below about d over epsilon squared no learner can; above about d log(1/epsilon) over epsilon squared ERM can; between them, a logarithm and constants. Clean mail: ERM can above about d log(1/epsilon) over epsilon; the floor proved here is only about log(1/delta) over epsilon.',
      'Noisy mail, for small ε and δ: the same d and the same ε² at both ends. What is left between them is a logarithm and large constants. Clean mail costs about 1/ε instead, and the d/ε part of its floor is not proved in this lesson.',
      meet),
    fig('ceiling-floor', [264, 362], 'A floor, a ceiling and a gap',
      'Two number lines of label budgets on a log scale from 10 to 10,000,000. The noisy line has three bands: up to the floor at 80.47, no learner can; the two-world argument carries that up to 268; from there to the ceiling at 547,743, neither theorem decides; from 547,743 up, certified for ERM. The certificate’s 500 sits in the middle band. The clean line has only a ceiling, at 2,240, and the certificate’s 76 sits below it.',
      'Up to 268 labels no learner can reach ε = 0.1 with confidence 0.95 on noisy mail; above each ceiling a theorem says ERM does. The certificate’s 500 and 76 are not covered by either theorem.',
      ceilingFloor),
    fig('ceiling-chain', [400, 556], 'From counting to a sample size',
      'Seven steps from top to bottom, each with its formula: the number of loss vectors equals the number of labellings; Sauer’s lemma bounds it by e m over d to the power d; Massart’s lemma bounds the Rademacher complexity by the square root of 2 d log(e m over d) over m; the lesson 26 bound gives one side of the gap between true and empirical risk; flipping the loss and a union bound give both sides; solving for m gives m at least 64 d log(64 over epsilon squared) plus 16 log(4 over delta), all over epsilon squared; ERM needs half of epsilon, which turns 64 and 16 into 256 and 64.',
      'The noisy ceiling as a chain: count the loss vectors, bound the count, turn it into a Rademacher complexity, then into a gap between true and empirical risk on both sides, solve for m, and put ε/2 in for ERM.',
      ceilingChain),
    fig('two-worlds', [312, 556], 'Two worlds that look alike',
      `Three panels for m = 10, 80 and 300 labels. In each, the chance of every fraction of junk labels is drawn twice: solid for the junk world, centred at 0.55, dashed for the keep world, centred at 0.45. The counts both worlds produce are shaded. As m grows the two shapes pull apart and the shaded part shrinks; the majority vote is wrong ${tw[0]}, ${tw[1]} and ${tw[2]} of the time.`,
      `With few labels, both worlds produce mostly the same counts, and no rule can reliably tell which world made them. The shapes pull apart only slowly: the majority vote is wrong ${tw[0]} of the time at 10 labels, ${tw[1]} at 80 and ${tw[2]} at 300.`,
      twoWorlds, 3),
    fig('d-coins', [240, 424], 'Ten beams, thirty labels',
      `Ten balance beams, one per message c1 to c10, with a hidden direction box under each. Thirty labels land on random beams, about three each, filled squares for junk and hollow squares for keep, stacked on the junk arm or the keep arm: junk counts ${DC.junk.join(', ')} and keep counts ${DC.keep.join(', ')}. Then each beam tips toward its larger pile; one beam with equal piles stays level.`,
      'Thirty labels spread over ten messages leave about three per beam, and each beam tips toward its larger pile. That tip is the majority vote’s guess, made from a handful of labels that each lean only slightly the right way.',
      dCoins, 5),
    fig('symmetric-difference', [266, 324], 'Where h and c disagree',
      'A spam score line from 0 to 1. The truth c says junk from 0.35 to 0.6. A hypothesis h says junk from 0.2 to 0.7. Their mistake region, h △ c, is shaded in two pieces: from 0.2 to 0.35 and from 0.6 to 0.7, where h says junk and c says keep.',
      'The mistake region h △ c holds the messages where exactly one of h and c says junk. Here h overshoots c on both sides, so the region comes in two pieces, and the true risk of h is the mass of both.',
      symmetricDifference),
    fig('ghost-swap', [340, 384], 'A random half rarely misses',
      'Ten training points S in a row above ten ghost points T. Five of the ghost points are marked, so S holds none of them. At positions 4 and 8 a point of S and a point of T swap rows, bringing two marked points into S. A note gives the chance that a random half of the 20 points misses all 5 marked points: 3,003 of 184,756 ways, 0.0163.',
      'Since all 20 points are drawn the same way, every split into two halves of 10 is equally likely, and almost every split puts some marked point into S. A half that misses all five, as the original S did, is rare.',
      ghostSwap, 5),
    fig('eps-net', [290, 360], 'Hitting every heavy interval',
      `Two spam score lines from 0 to 1 with sample scores drawn as short ticks. Top, 20 scores: the widest gap, from ${EN['20'].gap_from.toFixed(2)} to ${EN['20'].gap_to.toFixed(2)}, is ${EN['20'].gap.toFixed(2)} wide, and an interval of length 0.1 drawn inside it holds no score, so the 20 scores are not an ε-net. Bottom, 100 scores: the widest gap is ${EN['100'].gap.toFixed(2)}, below 0.1, so they are an ε-net.`,
      'With scores uniform on [0, 1], an interval of mass 0.1 is missed exactly when it fits inside a gap between neighbouring scores. Twenty scores leave such a gap; a hundred usually do not.',
      epsNet),
  ];
};
