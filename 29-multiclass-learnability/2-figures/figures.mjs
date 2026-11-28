import { readFileSync } from 'node:fs';

const DATA = JSON.parse(readFileSync(new URL('../data/figures.json', import.meta.url), 'utf8'));

export default k => {
  const { g, line, rect, circle, text, arrow, step, check } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const span = p => (typeof p === 'string' ? esc(p)
    : p.sub ? `<tspan class="l29-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
      : `<tspan class="l29-bold">${esc(p.b)}</tspan>`);
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(span).join('')}</text>`;
  const T = (x, y, s, cls = 'k-label', anchor = 'start') => text(x, y, s, { anchor, cls });
  const fade = d => ({ anim: { k: 'in', d, len: 0.8 } });
  const num = v => v.toLocaleString('en-US');
  const H = 'ℋ', D = '𝒟';
  const f0 = ['f', { sub: '0' }, '(x)'], f1 = ['f', { sub: '1' }, '(x)'];

  const FOLDER = { 1: 'low', 2: 'normal', 3: 'urgent' };
  const TC = DATA.two_choices;
  const twoChoices = L => {
    const ph = L.phone;
    const lx0 = ph ? 24 : 136, lx1 = ph ? 296 : 496, ly = ph ? 76 : 72;
    const X = v => lx0 + v * (lx1 - lx0);
    const chipW = ph ? 50 : 56, chipY = ph ? 30 : 28;
    const chips = (v, names) => names.map((s, i) => {
      const x = i ? X(v) + 2 : X(v) - 2 - chipW;
      return g({}, rect(x, chipY, chipW, 20, { cls: 'l29-chip', rx: 3 }), T(x + chipW / 2, chipY + 14, s, 'k-label', 'middle'));
    });
    const cw = ph ? 140 : 210, ch = 90, gx = ph ? 16 : 152, gap = ph ? 8 : 12;
    const gy = ph ? [154, 270] : [140, 242];
    const cellX = c => gx + c * (cw + gap);
    const at = (r, c) => TC.find(m => m.B[0] === 1 - r && m.B[1] === 1 - c);
    const cell = (r, c) => {
      const m = at(r, c), x0 = cellX(c), y0 = gy[r];
      const a = x0 + 12, b = x0 + (ph ? 124 : 150), Xc = v => a + v * (b - a), yl = y0 + 34;
      const [t1, t2] = m.cuts;
      const marks = (t1 === t2 ? [t1] : [t1, t2]).map(t => line(Xc(t), yl - 7, Xc(t), yl + 7, { cls: 'l29-cut' }));
      const cutText = `cuts ${t1.toFixed(1)}, ${t2.toFixed(1)}`;
      return g({},
        line(a, yl, b, yl, { cls: 'k-axis' }), marks,
        circle(Xc(0.3), yl, 4, { cls: 'l29-msg' }), circle(Xc(0.7), yl, 4, { cls: 'l29-msg' }),
        T(Xc(0.3), yl - 12, FOLDER[m.mix[0]], 'k-num', 'middle'),
        T(Xc(0.7), yl + 20, FOLDER[m.mix[1]], 'k-num', 'middle'),
        T(a, y0 + ch - 12, cutText, 'k-tick'),
        check(a + cutText.length * 7.5 + 16, y0 + ch - 16, { cls: 'k-check l29-check' }));
    };
    const order = [[0, 0], [0, 1], [1, 0], [1, 1]];
    return [
      ph ? T(16, 18, 'two candidate folders per message', 'k-tick') : T(24, chipY + 14, 'candidates', 'k-tick'),
      chips(0.3, ['low', 'normal']), chips(0.7, ['normal', 'urgent']),
      line(lx0, ly, lx1, ly, { cls: 'k-axis' }),
      [0, 0.5, 1].map(v => g({}, line(X(v), ly, X(v), ly + 5, { cls: 'k-axis' }), T(X(v), ly + 20, String(v), 'k-tick', 'middle'))),
      ph ? T(X(0.75), ly + 20, 'urgency score', 'k-tick', 'middle') : T(24, ly + 4, 'urgency score', 'k-tick'),
      circle(X(0.3), ly, 5, { cls: 'l29-msg' }), circle(X(0.7), ly, 5, { cls: 'l29-msg' }),
      [0, 1].map(c => T(cellX(c) + (ph ? 4 : cw / 2), gy[0] - (ph ? 30 : 12), `0.7 takes ${c ? 'urgent' : 'normal'}`, 'k-label', ph ? 'start' : 'middle')),
      [0, 1].map(r => (ph ? T(16, gy[r] - 8, `0.3 takes ${r ? 'normal' : 'low'}`, 'k-label')
        : T(gx - 12, gy[r] + ch / 2 + 4, `0.3 takes ${r ? 'normal' : 'low'}`, 'k-label', 'end'))),
      order.map(([r, c]) => rect(cellX(c), gy[r], cw, ch, { cls: 'l29-cell' })),
      order.map(([r, c], i) => step(i + 1, `0.3 ${FOLDER[at(r, c).mix[0]]}, 0.7 ${FOLDER[at(r, c).mix[1]]}: cuts ${at(r, c).cuts.join(' and ')}`, g(fade(0.2 + i * 1.1), cell(r, c)))),
    ];
  };

  const SP = DATA.split;
  const natarajanSplit = L => {
    const ph = L.phone;
    const cw = ph ? 40 : 44, rh = 32, x0 = ph ? 16 : 40, gapX = ph ? 20 : 28, tx = x0 + cw + gapX;
    const top = 56, groupGap = 16;
    const groups = [];
    let y = top;
    SP.rows.forEach(r => { groups.push({ ...r, y }); y += r.t * rh + groupGap; });
    const tableEnd = y - groupGap;
    const sx = ph ? 212 : 300;
    const cells = groups.map(gr => g({},
      gr.completions.map((v, i) => g({}, rect(x0, gr.y + i * rh, cw, rh, { cls: 'l29-cell-on' }),
        T(x0 + cw / 2, gr.y + i * rh + 21, String(v), 'l29-val', 'middle'))),
      gr.trace.map((v, j) => g({}, rect(tx + j * cw, gr.y, cw, gr.t * rh, { cls: 'l29-cell' }),
        T(tx + j * cw + cw / 2, gr.y + gr.t * rh / 2 + 6, String(v), 'l29-val', 'middle')))));
    const book = groups.map(gr => {
      const cy = gr.y + gr.t * rh / 2;
      const word = `${gr.t} completion${gr.t > 1 ? 's' : ''}`;
      return ph
        ? T(sx, cy + 5, `${gr.t} ≤ 1 + ${gr.pairs}`, 'k-num')
        : g({}, T(sx, cy - 4, word, 'k-label'), T(sx, cy + 16, `${gr.t} on the left ≤ 1 trace + ${gr.pairs} pair${gr.pairs === 1 ? '' : 's'}`, 'k-num'));
    });
    const pairs = ['pairs at x', { sub: '0' }, ': {1, 2}, {1, 3}, {2, 3}'];
    const sumY = tableEnd + (ph ? 32 : 36);
    return [
      rich(x0 + cw / 2, 24, ['x', { sub: '0' }], 'k-name', 'middle'),
      T(tx + 1.5 * cw, 24, 'trace', 'k-name', 'middle'),
      ['x₁', 'x₂', 'x₃'].map((s, j) => rich(tx + j * cw + cw / 2, 46, ['x', { sub: String(j + 1) }], 'k-tick', 'middle')),
      T(x0 + cw / 2, 46, 'folder', 'k-tick', 'middle'),
      ph ? T(sx, 46, 'left ≤ right', 'k-tick') : T(sx, 46, 'what the trace adds to each side', 'k-tick'),
      cells, book,
      rich(ph ? 16 : tx, sumY, pairs, 'k-tick'),
      ph
        ? [rich(16, sumY + 26, ['|', H, '| = 4 ≤ |', H, { sub: 'X′' }, '| + Σ |', H, { sub: 'ij' }, '|'], 'k-num'),
          T(16, sumY + 48, '= 2 + 3 = 5', 'k-num')]
        : rich(tx, sumY + 26, ['|', H, '| = 4 ≤ |', H, { sub: 'X′' }, '| + Σ |', H, { sub: 'ij' }, '| = 2 + 3 = 5'], 'k-num'),
    ];
  };

  const BD = DATA.bounds;
  const theoremBounds = L => {
    const ph = L.phone;
    const a = ph ? 16 : 60, b = ph ? 304 : 560;
    const X = v => a + (Math.log10(v) - 5) / 3 * (b - a);
    const row = (name, [lo, hi], y, gapText, loText, hiText) => {
      const xl = X(lo), xh = X(hi), mid = (xl + xh) / 2;
      return g({},
        T(ph ? 16 : 24, y - 34, name, 'k-name'),
        T(mid, y - 10, gapText, 'k-label', 'middle'),
        rect(xl, y - 4, xh - xl, 8, { cls: 'l29-range' }),
        circle(xl, y, 6, { cls: 'l29-floor' }), circle(xh, y, 6, { cls: 'l29-ceil' }),
        ph
          ? [T(xl < 70 ? 16 : xl, y + 24, loText, 'k-num', xl < 70 ? 'start' : 'middle'), T(xh, y + 44, hiText, 'k-num', 'middle')]
          : [T(xl, y + 24, loText, 'k-num', 'middle'), T(xh, y + 24, hiText, 'k-num', 'middle')]);
    };
    const ay = ph ? 262 : 244;
    return [
      row('agnostic', BD.agnostic, ph ? 76 : 76, `× ${(BD.agnostic[1] / BD.agnostic[0]).toFixed(1)}, about log 300`, 'floor 3.6 M', 'ceiling 20.5 M'),
      row('realizable', BD.realizable, ph ? 182 : 170, `× ${(BD.realizable[1] / BD.realizable[0]).toFixed(1)}`, `floor ${num(BD.realizable[0])}`, 'ceiling 3.2 M'),
      line(a, ay, b, ay, { cls: 'k-axis' }),
      [[1e5, '100 k'], [1e6, '1 M'], [1e7, '10 M'], [1e8, '100 M']].map(([v, s], i) => g({},
        line(X(v), ay, X(v), ay + 5, { cls: 'k-axis' }),
        T(X(v), ay + 20, s, 'k-tick', i === 0 ? 'start' : i === 3 ? 'end' : 'middle'))),
      ph
        ? [T(16, ay + 44, 'labels, log scale (M = million),', 'k-tick'), T(16, ay + 62, 'each times an unknown constant', 'k-tick')]
        : T(b, ay + 44, 'labels, log scale, each times an unknown constant (M = million)', 'k-tick', 'end'),
    ];
  };

  const disguise = L => {
    const ph = L.phone, sl = L.slug;
    const nodes = [
      { name: 'yes/no data', lines: [['(x, b), x in C']] },
      { name: 'relabel', lines: [['b = 1: ', ...f0], ['b = 0: ', ...f1]] },
      { name: 'learner A', lines: [['multiclass']] },
      { name: 'two-label g', lines: [['yes when'], ['h(x) = ', ...f0]] },
    ];
    const bw = ph ? 216 : 124, bh = 76, gap = ph ? 30 : 28;
    const pos = i => (ph ? [52, 16 + i * (bh + gap)] : [10 + i * (bw + gap), 24]);
    const box = (n, i) => {
      const [x, y] = pos(i), cx = x + bw / 2;
      const ly = n.lines.length === 1 ? [y + 52] : [y + 46, y + 66];
      return g({}, rect(x, y, bw, bh, { cls: 'k-mask-box', rx: 6 }), rect(x, y, bw, bh, { cls: i === 3 ? 'l29-box-out' : 'k-box', rx: 6 }),
        T(cx, y + 24, n.name, 'k-name', 'middle'), n.lines.map((p, j) => rich(cx, ly[j], p, 'k-tick', 'middle')));
    };
    const links = [0, 1, 2].map(i => {
      const [x, y] = pos(i);
      return ph ? arrow(sl, [[x + bw / 2, y + bh + 2], [x + bw / 2, y + bh + gap - 3]])
        : arrow(sl, [[x + bw + 2, y + bh / 2], [x + bw + gap - 3, y + bh / 2]]);
    });
    const [hx, hy] = pos(2);
    const hLabel = ph ? T(hx + bw / 2 + 12, hy + bh + gap / 2 + 5, 'h', 'k-math') : T(hx + bw + gap / 2, hy + bh / 2 - 8, 'h', 'k-math', 'middle');
    const fy = ph ? 16 + 4 * (bh + gap) + 6 : 148;
    const fx = ph ? 16 : 24;
    const facts = ph
      ? [[['1. g is wrong only where h is wrong,'], 'k-label', 0], [['so L', { sub: D + '′' }, '(g) ≤ L', { sub: D }, '(h)'], 'k-label', 22],
        [['2. each yes/no function b′ on C'], 'k-label', 0], [['has a matching h′ in ', H], 'k-label', 22], [['with the same true risk'], 'k-label', 22]]
      : [[['1. g is wrong only where h is wrong, so L', { sub: D + '′' }, '(g) ≤ L', { sub: D }, '(h)'], 'k-label', 0],
        [['2. each yes/no function b′ on C has a matching h′ in ', H, ' with the same true risk'], 'k-label', 0]];
    return [
      links, hLabel, nodes.map(box),
      line(fx, fy, ph ? 304 : 576, fy, { cls: 'k-frame' }),
      facts.map(([p, c, ind], i) => rich(fx + ind, fy + 26 + i * (ph ? 22 : 26), p, c)),
    ];
  };

  const OV = DATA.ova;
  const ovaCount = L => {
    const ph = L.phone;
    const bx = ph ? 16 : 190, bmax = ph ? 288 : 380, bh = 22;
    const W = v => v / OV.choices * bmax;
    const y1 = ph ? 50 : 36, y2 = ph ? 116 : 80;
    const nx = v => bx + v / 18 * bmax, ay = ph ? 230 : 180;
    const label = (y, s) => (ph ? T(16, y - 8, s, 'k-label') : T(24, y + 16, s, 'k-label'));
    return [
      T(ph ? 16 : 24, 18, ph ? `one-versus-all, k = 4, six scores` : `one-versus-all, k = 4 threshold filters, six scores`, 'k-tick'),
      label(y1, `filter choices: ${num(OV.choices)}`),
      rect(bx, y1, W(OV.choices), bh, { cls: 'k-bar-soft' }),
      label(y2, `folder rules: ${OV.rules}`),
      rect(bx, y2, W(OV.rules), bh, { cls: 'k-bar' }),
      T(bx + W(OV.rules) + 10, y2 + 16, 'different choices, same filing', 'k-note'),
      ph ? T(16, ay - 44, 'Natarajan dimension', 'k-label') : T(24, ay + 4, 'Natarajan dim.', 'k-label'),
      line(bx, ay, bx + bmax, ay, { cls: 'k-axis' }),
      [0, 4, 8, 12, 16].map(v => g({}, line(nx(v), ay, nx(v), ay + 5, { cls: 'k-axis' }), T(nx(v), ay + 20, String(v), 'k-tick', 'middle'))),
      circle(nx(OV.ndim), ay, 6, { cls: 'l29-ceil' }),
      T(nx(OV.ndim), ay - 14, ph ? 'found: 4 = kd' : 'brute force: 4 = kd', 'k-num', 'middle'),
      line(nx(OV.bound), ay - 22, nx(OV.bound), ay + 8, { cls: 'k-guide' }),
      T(nx(OV.bound), ay - 28, `lemma: ${OV.bound}`, 'k-num', ph ? 'end' : 'middle'),
    ];
  };

  const DV = DATA.difference;
  const differenceVector = L => {
    const ph = L.phone, sl = L.slug;
    const s = ph ? 46 : 52, xs = [-2, 3], ys = [-1, 2.5];
    const pw = (xs[1] - xs[0]) * s, phh = (ys[1] - ys[0]) * s;
    const panels = ph ? [[30, 40], [30, 40 + phh + 90]] : [[24, 52], [316, 52]];
    const mk = ([px, py]) => {
      const X = v => px + (v - xs[0]) * s, Y = v => py + (ys[1] - v) * s;
      return { X, Y, px, py };
    };
    const P = panels.map(mk);
    const shade = (p, w) => (w[1] === 1
      ? rect(p.px, p.py, pw, p.Y(0) - p.py, { cls: 'k-fill' })
      : rect(p.X(0), p.py, p.px + pw - p.X(0), phh, { cls: 'k-fill' }));
    const boundary = (p, w) => (w[1] === 1 ? line(p.px, p.Y(0), p.px + pw, p.Y(0), { cls: 'k-guide' }) : line(p.X(0), p.py, p.X(0), p.py + phh, { cls: 'k-guide' }));
    const halfLabel = (p, w) => (w[1] === 1 ? T(p.px + 6, p.py + 16, '⟨w, ·⟩ ≥ 0', 'k-tick') : T(p.px + pw - 6, p.py + phh - 8, '⟨w, ·⟩ ≥ 0', 'k-tick', 'end'));
    const vec = (p, v, cls, tone) => arrow(sl, [[p.X(0), p.Y(0)], [p.X(v[0]), p.Y(v[1])]], { cls, tone });
    const psi = p => g({},
      vec(p, DV.psi0, 'k-arrow l29-psi0 spoke'), vec(p, DV.psi1, 'k-arrow spoke'),
      rich(p.X(DV.psi0[0]) + 6, p.Y(DV.psi0[1]) - 4, ['Ψ(x, ', ...f0, ')'], 'k-label'),
      rich(p.X(3) - 4, p.Y(0) - 14, ['Ψ(x, ', ...f1, ')'], 'k-label', 'end'));
    const rho = p => g({},
      line(p.X(DV.psi1[0]), p.Y(DV.psi1[1]), p.X(DV.psi0[0]), p.Y(DV.psi0[1]), { cls: 'k-guide' }),
      vec(p, DV.rho, 'k-arrow l29-rho spoke', 'accent'),
      rich(p.X(DV.rho[0]) - 6, p.Y(DV.rho[1]) - 6, ['ρ(x)'], 'k-num-accent', 'middle'));
    const verdict = (p, c, i) => {
      const wTip = [p.X(c.w[0] * 0.9), p.Y(c.w[1] * 0.9)];
      const vy = p.py + phh + 26;
      const sgn = c.r >= 0 ? '≥ 0' : '< 0';
      return g({},
        arrow(sl, [[p.X(0), p.Y(0)], wTip], { cls: 'k-arrow l29-w spoke' }),
        rich(wTip[0] + (c.w[0] ? 0 : 10), wTip[1] + (c.w[0] ? 18 : 4), [{ b: 'w' }], 'k-label', c.w[0] ? 'middle' : 'start'),
        rich(p.px, vy, ['⟨', { b: 'w' }, ', ρ(x)⟩ = ', `${k.fmt(c.s0, 0)} − ${k.fmt(c.s1, 1).replace('.0', '')} = ${k.fmt(c.r, c.r % 1 ? 1 : 0)} ${sgn}`], 'k-num'),
        rich(p.px, vy + 20, i === 0 ? ['first candidate ', ...f0, ' wins'] : ['second candidate ', ...f1, ' wins'], 'k-label'));
    };
    const title = (p, c) => rich(p.px, p.py - 14, [{ b: 'w' }, ` = (${c.w.join(', ')})`], 'k-name');
    const noteY = ph ? P[1].py + phh + 84 : P[0].py + phh + 76;
    return [
      P.map((p, i) => title(p, DV.cases[i])),
      P.map(p => rect(p.px, p.py, pw, phh, { cls: 'k-frame', fill: 'none' })),
      P.map((p, i) => step(3 + i, i === 0 ? 'with w = (0, 1), rho lies in the half-plane, so the first candidate wins' : 'with w = (1, 0), rho leaves the half-plane, so the second candidate wins',
        g(fade(2.2 + i * 1.2), shade(p, DV.cases[i].w), boundary(p, DV.cases[i].w), halfLabel(p, DV.cases[i].w)))),
      step(1, 'the feature vectors of the two candidates', g(fade(0.2), P.map(psi))),
      step(2, 'their difference, rho', g(fade(1.2), P.map(rho))),
      P.map((p, i) => step(3 + i, `inner product of w and rho is ${DV.cases[i].r}`, g(fade(2.5 + i * 1.2), verdict(p, DV.cases[i], i)))),
      P.map(p => circle(p.X(0), p.Y(0), 3, { cls: 'l29-origin' })),
      ph
        ? [rich(30, noteY, [...f0, ' has the smaller folder number,'], 'k-tick'), T(30, noteY + 18, 'so a tie goes to it', 'k-tick')]
        : rich(24, noteY, [...f0, ' has the smaller folder number, so a tie goes to it'], 'k-tick'),
    ];
  };

  const SN = DATA.senders;
  const goodBad = L => {
    const ph = L.phone;
    const sp = ph ? 6 : 7, cols = 37, rows = 27;
    const panels = ph ? [[16, 0], [16, 268]] : [[24, 0], [316, 0]];
    const batch = i => (i <= 20 ? 1 : i <= 40 ? 2 : 3);
    const seen = SN.first_seen.filter(([x]) => x !== 0);
    const seenSet = new Set(seen.map(([x]) => x));
    const geo = ([px, py]) => {
      const gy = py + (ph ? 58 : 76);
      return { px, py, gy, at: x => [px + ((x - 1) % cols) * sp + sp / 2, gy + Math.floor((x - 1) / cols) * sp + sp / 2] };
    };
    const P = panels.map(geo);
    const grid = p => g({}, Array.from({ length: 999 }, (_, i) => i + 1).filter(x => !seenSet.has(x)).map(x => {
      const [cx, cy] = p.at(x);
      return circle(cx, cy, 1.5, { cls: 'l29-inbox' });
    }));
    const big = (p, lit) => g({}, circle(p.px + 9, p.py + (ph ? 38 : 50), 8, { cls: lit ? 'l29-seen' : 'l29-inbox' }),
      T(p.px + 26, p.py + (ph ? 42 : 54), 'all-staff sender, 90% of mail', 'k-tick'));
    const seenDots = (b, x0) => P.map(p => g({}, (b === 1 && x0 ? big(p, true) : ''), seen.filter(([, i]) => batch(i) === b).map(([x]) => {
      const [cx, cy] = p.at(x);
      return circle(cx, cy, ph ? 2.6 : 3, { cls: 'l29-seen' });
    })));
    const folders = p => g({}, Array.from({ length: 999 }, (_, i) => i + 1).filter(x => !seenSet.has(x)).map(x => {
      const [cx, cy] = p.at(x);
      const h = ph ? 3.4 : 3.6;
      return rect(cx - h / 2, cy - h / 2, h, h, { cls: 'l29-folder' });
    }));
    const ry = p => p.gy + rows * sp + (ph ? 20 : 22);
    const legendY = ph ? 552 : 330;
    const lx = ph ? 16 : 24;
    const legend = [
      [circle(lx + 4, legendY - 4, 2, { cls: 'l29-inbox' }), 'inbox'],
      [circle(lx + 4, legendY - 4, 3, { cls: 'l29-seen' }), 'sender seen in training'],
      [rect(lx + 2.2, legendY - 5.8, 3.6, 3.6, { cls: 'l29-folder' }), 'hidden folder'],
    ];
    const lpos = ph ? [[0, 0], [64, 0], [0, 20]] : [[0, 0], [80, 0], [300, 0]];
    return [
      T(P[0].px, P[0].py + 22, ph ? 'good ERM: inbox when unsure' : 'good ERM: inbox when unsure', 'k-name'),
      T(P[1].px, P[1].py + 22, ph ? 'bad ERM: folder for unseen' : 'bad ERM: folder for unseen', 'k-name'),
      P.map(p => big(p, false)), P.map(grid),
      step(1, 'labels 1 to 20 arrive, all inbox: five senders seen', g(fade(0.2), seenDots(1, true))),
      step(2, 'labels 21 to 40: seven senders seen', g(fade(1.2), seenDots(2))),
      step(3, 'labels 41 to 60: nine senders seen', g(fade(2.2), seenDots(3))),
      step(4, 'the bad ERM files every unseen sender into one folder: true risk 0.0992; the good ERM keeps them in the inbox: true risk 0',
        g(fade(3.4), folders(P[1])),
        g(fade(3.8), T(P[0].px, ry(P[0]), `60 labels, ${SN.distinct} senders seen: true risk 0`, 'k-num-ok'),
          T(P[1].px, ry(P[1]), `same 60 labels: true risk ${SN.risk['60']}`, 'k-num-accent'))),
      legend.map(([mark, s], i) => g({ transform: `translate(${lpos[i][0]} ${lpos[i][1]})` }, mark, T(lx + 14, legendY, s, 'k-tick'))),
    ];
  };

  const css = [
    '.k-fig .l29-sub { font-size: var(--text-fig); }',
    '.k-fig .l29-bold { font-weight: var(--weight-bold); }',
    '.k-fig .l29-chip { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l29-msg { fill: var(--ink); }',
    '.k-fig .l29-cut { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l29-cell { fill: var(--paper); stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l29-cell-on { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l29-val { font-family: var(--font-mono); font-size: var(--text-fig-name); fill: var(--ink); }',
    '.k-fig .l29-check .k-mark-ok { stroke: var(--ok); }',
    '.k-fig .l29-range { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l29-floor { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l29-ceil { fill: var(--ink); }',
    '.k-fig .l29-box-out { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-strong); stroke-dasharray: 4 3; }',
    '.k-fig .l29-psi0 { stroke: var(--ink); }',
    '.k-fig .l29-rho { stroke-width: var(--line-mark); }',
    '.k-fig .l29-w { stroke: var(--ink); stroke-width: var(--line-strong); stroke-dasharray: 5 3; }',
    '.k-fig .l29-origin { fill: var(--ink); }',
    '.k-fig .l29-inbox { fill: var(--ink-soft); opacity: 0.5; }',
    '.k-fig .l29-seen { fill: var(--ink); }',
    '.k-fig .l29-folder { fill: var(--accent); }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 29 · multiclass learnability', css, body: (kk, L) => body(L),
  });

  const ag = BD.agnostic, re = BD.realizable;
  const seenCount = SN.first_seen.length;
  return [
    fig('two-choices', [344, 372], 'Two candidates, four mixtures',
      'An urgency line from 0 to 1 with two messages, at 0.3 and 0.7. Above 0.3 sit its two candidate folders, low and normal; above 0.7, normal and urgent. Below, a two by two grid: rows say whether 0.3 takes low or normal, columns whether 0.7 takes normal or urgent. Each cell shows a small urgency line with cut points that achieve that mixture and a tick: low and normal with cuts 0.5 and 1.0; low and urgent with cuts 0.5 and 0.5; normal and normal with cuts 0.0 and 1.0; normal and urgent with cuts 0.0 and 0.5. The cells fill one at a time.',
      'Each message gets two candidate folders, and each cell is one mixture of them. Urgency levels achieve all four, each with its own cut points, so the two messages are shattered.',
      twoChoices, 4),
    fig('natarajan-split', [272, 300], 'One trace, several completions',
      `A class of four filings of messages x0, x1, x2, x3 into three folders, drawn as a table with x0 pulled out on the left. The rows group by trace, the filing of x1, x2, x3. The trace 2, 1, 3 is completed once, with folder 1 at x0: it adds 1 on the left of the splitting step and 1 trace plus 0 pairs on the right. The trace 1, 1, 2 is completed three times, with folders 1, 2 and 3 at x0: it adds 3 on the left and 1 trace plus 3 pairs, {1, 2}, {1, 3}, {2, 3}, on the right. In total the class has 4 members, at most 2 traces plus 3 pairs, which is 5.`,
      'Each trace counts once among the traces and once more for every pair of folders it can take at x₀. Three completions add 3 on the left and 1 + 3 = 4 on the right, so the splitting step holds.',
      natarajanSplit),
    fig('theorem-bounds', [300, 336], 'Floor and ceiling for 300 folders',
      `A log-scale axis of labels from 100 thousand to 100 million, each value times an unknown constant, for the 300-folder filter with Natarajan dimension 9,000 and epsilon and delta 0.05. Agnostic row: floor ${num(ag[0])}, ceiling ${num(ag[1])}, a factor of ${(ag[1] / ag[0]).toFixed(1)}, about log 300. Realizable row: floor ${num(re[0])}, ceiling ${num(re[1])}, a factor of ${(re[1] / re[0]).toFixed(1)}.`,
      'For the 300-folder filter at ε = δ = 0.05, each row runs from the theorem’s floor to its ceiling, both times unknown constants. In the agnostic row the gap is the factor log 300.',
      theoremBounds),
    fig('disguise', [226, 566], 'The disguise',
      'A pipeline of four boxes. Yes/no examples (x, b) with x in C go to a relabelling step that turns b = 1 into the first candidate f0(x) and b = 0 into the second candidate f1(x). The relabelled examples go to the multiclass learner A, which returns h. The two-label rule g says yes when h(x) equals f0(x). Under the pipeline, two facts: g is wrong only where h is wrong, so the true risk of g is at most that of h; and each yes/no function on C has a matching hypothesis in the class with the same true risk.',
      'A two-label problem on the shattered set, disguised as a multiclass one: whatever the multiclass learner achieves, the disguised learner achieves at least as well.',
      disguise),
    fig('ova-count', [212, 262], 'Many filter choices, few rules',
      `One-versus-all with four threshold filters on six scores. A long bar for the ${num(OV.choices)} ways to choose four filters, ${OV.labellings} to the fourth power, and a short bar for the ${OV.rules} distinct folder rules they produce. Below, a scale of Natarajan dimension from 0 to 16: brute force finds 4, equal to kd, and the reductions lemma allows up to ${OV.bound}.`,
      `Of the ${num(OV.choices)} ways to choose four filters, only ${OV.rules} give different folder rules. The brute-force Natarajan dimension, 4, sits far below the lemma’s ${OV.bound}.`,
      ovaCount),
    fig('difference-vector', [324, 566], 'Who wins is a half-plane question',
      'Two copies of the same plane. In each, the feature vectors of the two candidates leave the origin: Ψ(x, f0(x)) = (1, 2) and Ψ(x, f1(x)) = (2.5, 1). Their difference ρ(x) = (−1.5, 1) is drawn from the origin. Left, w = (0, 1) shades the half-plane where the inner product with w is at least 0, the upper half; ρ(x) lies inside, its inner product is 2 − 1 = 1, and the first candidate wins. Right, w = (1, 0) shades the right half; ρ(x) lies outside, its inner product is 1 − 2.5 = −1.5, and the second candidate wins. A note says f0(x) has the smaller folder number, so a tie goes to it.',
      'The first candidate wins exactly when ρ(x) lies in w’s shaded half-plane. Turn w until ρ(x) leaves it, and the filed folder flips.',
      differenceVector, 4),
    fig('good-bad-erm', [344, 584], 'Same labels, two ERMs',
      `Two grids of 999 senders, plus the all-staff sender with 90% of the mail drawn large. Sixty labelled messages arrive, all labelled inbox, in three batches of 20; the senders they come from light up in both grids, ${seenCount} in all, the all-staff sender included. Left, the good ERM keeps every unseen sender in the inbox: true risk 0. Right, the bad ERM puts every unseen sender into one hidden folder: true risk ${SN.risk['60']}.`,
      `Both ERMs see the same 60 labels from ${seenCount} senders and make no training errors. The good one leaves the other senders in the inbox; the bad one hides the mail of all ${1000 - seenCount}, about 9.9% of the mail.`,
      goodBad, 4),
  ];
};
