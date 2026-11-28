import { readFileSync } from 'node:fs';

const DATA = JSON.parse(readFileSync(new URL('../data/figures.json', import.meta.url), 'utf8'));

export default k => {
  const { g, line, path, rect, circle, text, arrow, step } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const T = (x, y, s, cls = 'k-label', anchor = 'start') => text(x, y, s, { anchor, cls });
  const span = p => (typeof p === 'string' ? esc(p)
    : p.sub ? `<tspan class="l31-small" dy="4">${esc(p.sub)}</tspan><tspan dy="-4">​</tspan>`
      : p.sup ? `<tspan class="l31-small" dy="-6">${esc(p.sup)}</tspan><tspan dy="6">​</tspan>`
        : `<tspan class="${p.cls}">${esc(p.t)}</tspan>`);
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(span).join('')}</text>`;
  const fade = (d, len = 0.8) => ({ anim: { k: 'in', d, len } });
  const D = '𝒟', H = 'ℋ';
  const RULES = ['0.50', '0.55', '0.60', '0.65', '0.70'];
  const PRIOR = [0.1, 0.2, 0.4, 0.2, 0.1];
  const COMMITTEE = [0, 0, 0.6, 0.4, 0];
  const RB = DATA.rulebook;
  const hSub = t => ['h', { sub: t }];
  const DQP = ['D(Q‖P)'];
  const square = (x, y, s, cls) => rect(x - s / 2, y - s / 2, s, s, { cls });
  const diamond = (x, y, s, cls) => path(`M${r2(x)} ${r2(y - s)}L${r2(x + s)} ${r2(y)}L${r2(x)} ${r2(y + s)}L${r2(x - s)} ${r2(y)}Z`, { cls });
  const lock = (x, y) => g({}, path(`M${x + 3} ${y}V${y - 5}A5 5 0 0 1 ${x + 13} ${y - 5}V${y}`, { cls: 'l31-lock' }), rect(x, y, 16, 12, { cls: 'l31-lock-body', rx: 2 }));

  const bars5 = ({ x0, base, slot, bw, vmax, hmax, values, cls, labels = true, ticks = true, off = 0 }) => g({},
    values.map((v, i) => {
      const cx = x0 + slot * (i + 0.5) + off, h = v / vmax * hmax;
      return g({},
        v > 0 ? rect(cx - bw / 2, base - h, bw, h, { cls }) : line(cx - bw / 2, base, cx + bw / 2, base, { cls: 'l31-zero' }),
        labels ? T(cx, base - h - 8, v > 0 ? String(v) : '0', 'k-num', 'middle') : '');
    }),
    line(x0, base, x0 + slot * 5, base, { cls: 'k-axis' }),
    ticks ? RULES.map((s, i) => T(x0 + slot * (i + 0.5), base + 18, s, 'k-tick', 'middle')) : '');

  const dial = L => {
    const ph = L.phone;
    const x0 = ph ? 24 : 48, x1 = ph ? 296 : 552, ay = ph ? 128 : 120;
    const X = s => x0 + s * (x1 - x0);
    const t = 0.60, tx = X(t);
    const scores = [0.12, 0.35, 0.48, 0.63, 0.81, 0.93];
    return [
      rect(tx, ay - 64, x1 - tx, 64, { cls: 'l31-junk' }),
      line(x0, ay, x1, ay, { cls: 'k-axis' }),
      [0, 0.25, 0.5, 0.75, 1].map(v => g({}, line(X(v), ay, X(v), ay + 5, { cls: 'k-axis' }),
        T(X(v), ay + 22, String(v), 'k-tick', v === 0 ? 'start' : v === 1 ? 'end' : 'middle'))),
      T(x1, ay + 42, 'junk score', 'k-tick', 'end'),
      ph ? [T(X(0.3), ay - 44, 'keep', 'k-name', 'middle'), T(X(0.3), ay - 26, 'below t', 'k-label', 'middle'),
        T((tx + x1) / 2, ay - 44, 'junk', 'k-name', 'middle'), T((tx + x1) / 2, ay - 26, 'score ≥ t', 'k-label', 'middle')]
        : [T(X(0.3), ay - 32, 'keep: score below t', 'k-name', 'middle'), T((tx + x1) / 2, ay - 32, 'junk: score ≥ t', 'k-name', 'middle')],
      scores.map(s => circle(X(s), ay, 5, { cls: s >= t ? 'l31-dot' : 'l31-dot-hollow' })),
      line(tx, ay - 76, tx, ay + 8, { cls: 'l31-cut' }),
      T(tx, ay - 84, 't', 'k-math', 'middle'),
      ph ? [T(x0, ay + 76, 'a billion thresholds,', 'k-tick'), T(x0, ay + 96, '0.000000000 to 0.999999999', 'k-tick')]
        : T(x0, ay + 70, 'a billion thresholds to choose from: 0.000000000 to 0.999999999', 'k-tick'),
    ];
  };

  const gibbs = L => {
    const ph = L.phone, sl = L.slug;
    const cx = ph ? 160 : 112, cy = ph ? 116 : 124, R = ph ? 60 : 68;
    const at = (deg, r = R) => [cx + r * Math.sin(deg * Math.PI / 180), cy - r * Math.cos(deg * Math.PI / 180)];
    const sector = (a0, a1, cls) => {
      const [xa, ya] = at(a0), [xb, yb] = at(a1);
      return path(`M${cx} ${cy}L${r2(xa)} ${r2(ya)}A${R} ${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${r2(xb)} ${r2(yb)}Z`, { cls });
    };
    const [la, lb] = [at(108, R * 0.52), at(288, R * 0.52)];
    const draws = [['0.63', '0.60', 'junk'], ['0.63', '0.65', 'keep'], ['0.41', '0.60', 'keep']];
    const cols = ph ? [24, 104, 232] : [236, 348, 470];
    const ry = i => (ph ? 232 + i * 34 : 92 + i * 38);
    const row = (i, [s, h, ans]) => g(fade(0.2 + i * 1.2),
      T(cols[0], ry(i), ph ? s : `score ${s}`, 'k-num'),
      arrow(sl, [[cols[1] - 34, ry(i) - 4], [cols[1] - 10, ry(i) - 4]]),
      rich(cols[1], ry(i), ['drew ', ...hSub(h)], 'k-num'),
      arrow(sl, [[cols[2] - 34, ry(i) - 4], [cols[2] - 10, ry(i) - 4]]),
      T(cols[2], ry(i), ans, 'k-name'));
    const fy = ph ? 360 : 232;
    const formula = ph
      ? [rich(24, fy, ['L', { sub: D }, '(Q) = 0.6 × 0.0392'], 'k-num'),
        rich(84, fy + 24, ['+ 0.4 × 0.0488 = ', { t: '0.0430', cls: 'l31-strong-accent' }], 'k-num')]
      : [rich(24, fy, ['chance of a mistake: L', { sub: D }, '(Q) = 0.6 × 0.0392 + 0.4 × 0.0488 = ', { t: '0.0430', cls: 'l31-strong-accent' }], 'k-num')];
    return [
      T(cx, ph ? 30 : 34, 'posterior Q', 'k-name', 'middle'),
      sector(0, 216, 'l31-sector-a'), sector(216, 360, 'l31-sector-b'),
      rich(la[0], la[1] - 4, hSub('0.60'), 'k-num', 'middle'), T(la[0], la[1] + 14, '0.6', 'k-num', 'middle'),
      rich(lb[0], lb[1] - 4, hSub('0.65'), 'k-num', 'middle'), T(lb[0], lb[1] + 14, '0.4', 'k-num', 'middle'),
      T(cols[0], ph ? 204 : 56, ph ? 'score, draw, answer' : 'each message draws its own threshold', 'k-tick'),
      draws.map((d, i) => step(i + 1, `message scored ${d[0]} draws h ${d[1]} and is answered ${d[2]}`, row(i, d))),
      step(4, 'the chance of a mistake is the weighted average 0.0430', g(fade(3.8), formula)),
    ];
  };

  const priorPosterior = L => {
    const ph = L.phone, sl = L.slug;
    const P1 = ph ? { x0: 20, base: 186, slot: 56, top: 28 } : { x0: 24, base: 192, slot: 40, top: 32 };
    const P2 = ph ? { x0: 20, base: 452, slot: 56, top: 294 } : { x0: 376, base: 192, slot: 40, top: 32 };
    const common = { bw: ph ? 26 : 22, vmax: 0.6, hmax: ph ? 92 : 100 };
    const panel = (p, title, sub, values, cls, withLock) => g({},
      T(p.x0, p.top, title, 'k-name'),
      withLock ? lock(p.x0 + (ph ? 82 : 82), p.top - 12) : '',
      T(p.x0, p.top + 20, sub, 'k-label'),
      bars5({ ...p, ...common, values, cls }));
    const strip = ph
      ? g({}, Array.from({ length: 21 }, (_, i) => line(52 + i * 6, 236, 52 + i * 6, 248, { cls: 'l31-tick' })),
        T(184, 247, '650 labels', 'k-label'),
        arrow(sl, [[160, 222], [160, 268]]))
      : g({}, Array.from({ length: 17 }, (_, i) => line(252 + i * 6, 118, 252 + i * 6, 130, { cls: 'l31-tick' })),
        T(300, 106, '650 labels', 'k-label', 'middle'),
        arrow(sl, [[244, 148], [360, 148]]));
    return [
      step(1, 'the prior, written before the labels', g(fade(0.2), panel(P1, 'prior P', 'written before the labels', PRIOR, 'l31-prior', true))),
      step(2, 'the 650 labels arrive', g(fade(1.4), strip)),
      step(3, 'the posterior, chosen after the labels', g(fade(2.6), panel(P2, 'posterior Q', ph ? 'chosen after the labels: any distribution' : 'chosen after: any distribution', COMMITTEE, 'l31-post', false))),
    ];
  };

  const relativeEntropy = L => {
    const ph = L.phone;
    const x0 = ph ? 16 : 24, slot = ph ? 57 : 62, base = ph ? 176 : 180, hmax = 108, vmax = 0.6, bw = ph ? 16 : 18;
    const pairs = RULES.map((s, i) => {
      const cx = x0 + slot * (i + 0.5), hp = PRIOR[i] / vmax * hmax, hq = COMMITTEE[i] / vmax * hmax;
      const used = COMMITTEE[i] > 0;
      return g({},
        rect(cx - bw - 2, base - hp, bw, hp, { cls: 'l31-prior' }),
        used ? rect(cx + 2, base - hq, bw, hq, { cls: 'l31-post' }) : line(cx + 2, base, cx + 2 + bw, base, { cls: 'l31-zero' }),
        T(cx, base + 18, s, 'k-tick', 'middle'),
        used ? [T(cx, base + 40, `log ${RB.ratios[i]}`, 'k-num', 'middle'), T(cx, base + 58, `= ${RB.logs[i].toFixed(3)}`, 'k-num', 'middle')]
          : T(cx, base + 40, 'free', 'l31-aside', 'middle'));
    });
    const lx = x0;
    const legend = g({},
      rect(lx, 30, 14, 14, { cls: 'l31-prior' }), T(lx + 22, 42, 'prior P(h)', 'k-label'),
      rect(lx + (ph ? 128 : 136), 30, 14, 14, { cls: 'l31-post' }), T(lx + (ph ? 150 : 158), 42, 'committee Q(h)', 'k-label'));
    const sumY = ph ? 270 : 276;
    const sum = ph
      ? [rich(x0, sumY, [...DQP, ' = 0.6 × 0.405 + 0.4 × 0.693'], 'k-num'), rich(x0, sumY + 22, ['       = ', { t: RB.D.toFixed(4), cls: 'l31-strong-accent' }], 'k-num')]
      : [rich(x0, sumY, [...DQP, ' = 0.6 × 0.405 + 0.4 × 0.693 = ', { t: RB.D.toFixed(4), cls: 'l31-strong-accent' }], 'k-num')];
    const W = DATA.window;
    const dx0 = ph ? 24 : 372, dx1 = ph ? 296 : 580, dtop = ph ? 344 : 30, dbase = dtop + (ph ? 104 : 120);
    const X = s => dx0 + (s - 0.5) / 0.2 * (dx1 - dx0);
    const bandTop = dbase - (ph ? 64 : 76);
    const mini = g({},
      T(dx0, dtop + 12, 'on the dial, team prior', 'k-name'),
      rect(X(0.5), dbase - 3, dx1 - dx0, 3, { cls: 'l31-prior-fill' }),
      rect(X(0.55), bandTop, X(0.65) - X(0.55), dbase - bandTop, { cls: 'l31-prior' }),
      rect(X(0.60), bandTop, X(0.64) - X(0.60), dbase - bandTop, { cls: 'l31-post' }),
      line(dx0, dbase, dx1, dbase, { cls: 'k-axis' }),
      [0.5, 0.55, 0.6, 0.65, 0.7].map(v => line(X(v), dbase, X(v), dbase + 5, { cls: 'k-axis' })),
      [0.5, 0.6, 0.7].map(v => T(X(v), dbase + 20, v.toFixed(2), 'k-tick', v === 0.5 ? 'start' : v === 0.7 ? 'end' : 'middle')),
      T(X(0.62), bandTop - 8, 'window', 'k-label', 'middle'),
      T(dx0, dbase + 44, `window: P = ${W.P}, price ${W.D.toFixed(3)}`, 'k-num'),
      T(dx0, dbase + 64, `one threshold: price ${DATA.single.D.toFixed(1)}`, 'k-num'));
    return [legend, pairs, sum, mini];
  };

  const tradeoff = L => {
    const ph = L.phone;
    const px = ph ? 48 : 64, pw = ph ? 188 : 400, py = ph ? 40 : 40, phh = ph ? 200 : 200;
    const P = k.plot({ x: px, y: py, w: pw, h: phh, xs: [-1, -3], ys: [0, 0.17] });
    const rows = DATA.tradeoff;
    const pts = key => rows.map(r => [Math.log10(r.width), r[key]]);
    const pathOf = (key, cls, draw) => path(pts(key).map(([u, v], i) => `${i ? 'L' : 'M'}${r2(P.X(u))} ${r2(P.Y(v))}`).join(''),
      { cls, pathLength: draw ? 1 : undefined, anim: draw ? { k: 'draw', d: 2.4, len: 1.2 } : undefined });
    const marks = [0.1, 0.01, 0.001].map(w => rows.reduce((a, r) => (Math.abs(Math.log10(r.width / w)) < Math.abs(Math.log10(a.width / w)) ? r : a)));
    const mk = { L: (x, y) => circle(x, y, 4, { cls: 'l31-dot-hollow' }), margin: (x, y) => diamond(x, y, 5, 'l31-diamond'), cert: (x, y) => square(x, y, 8, 'l31-square') };
    const markers = key => marks.map(r => mk[key](P.X(Math.log10(r.width)), P.Y(r[key])));
    const S = DATA.single, B = { width: 0.01, cert: DATA.table.w01[2] };
    const colX = ph ? 276 : 516;
    const lbl = ph
      ? { L: [P.X(-1.05), P.Y(0.047) - 12, 'empirical risk'], margin: [P.X(-1.05), P.Y(0.0855) - 12, 'margin'], cert: [P.X(-1.05), P.Y(0.1325) - 26, 'certificate'] }
      : { L: [P.X(-1.08), P.Y(0.047) - 12, 'empirical risk'], margin: [P.X(-1.08), P.Y(0.0855) - 12, 'margin'], cert: [P.X(-1.08), P.Y(0.1325) - 26, 'certificate'] };
    return [
      k.axes(P, { yTicks: [[0, '0'], [0.05, '0.05'], [0.1, '0.10'], [0.15, '0.15']], xTicks: [[-1, '0.1'], [-2, '0.01'], [-3, '0.001']], grid: true }),
      T(P.x1, P.y1 + 40, ph ? 'window width, log scale' : 'window width, log scale (narrower to the right)', 'k-tick', 'end'),
      line(P.x0, P.Y(0.13), P.x1, P.Y(0.13), { cls: 'k-guide' }),
      T(P.x1, P.Y(0.13) - 8, 'reviewer’s 0.13', 'k-label', 'end'),
      line(colX - 20, P.y0, colX - 20, P.y1, { cls: 'k-frame' }),
      step(1, 'empirical risk falls as the window narrows', g(fade(0.2), pathOf('L', 'k-curve-soft'), markers('L'), T(lbl.L[0], lbl.L[1], lbl.L[2], 'k-label'))),
      step(2, 'the margin rises as the window narrows', g(fade(1.4), pathOf('margin', 'l31-margin'), markers('margin'), T(lbl.margin[0], lbl.margin[1], lbl.margin[2], 'k-label'))),
      step(3, 'the certificate is their sum', g(fade(2.6), pathOf('cert', 'l31-cert'), markers('cert'), T(lbl.cert[0], lbl.cert[1], lbl.cert[2], 'k-name'))),
      step(3, 'one threshold: certificate 0.1635', g(fade(3.2),
        circle(colX, P.Y(S.L), 4, { cls: 'l31-dot-hollow' }), diamond(colX, P.Y(S.margin), 5, 'l31-diamond'), square(colX, P.Y(S.cert), 8, 'l31-square'),
        T(colX, P.Y(S.cert) - 10, S.cert.toFixed(4), 'k-num', 'middle'),
        T(colX, P.y1 + 18, 'one', 'k-tick', 'middle'), T(colX, P.y1 + 34, 'threshold', 'k-tick', 'middle'))),
      step(4, `lowest certificate ${B.cert.toFixed(4)} at width 0.01`, g(fade(4.2),
        circle(P.X(Math.log10(B.width)), P.Y(B.cert), 7, { cls: 'l31-best' }),
        T(P.X(Math.log10(B.width)), P.Y(0.07), `lowest ${B.cert.toFixed(4)}`, 'k-num-accent', 'middle'),
        line(P.X(Math.log10(B.width)), P.Y(B.cert) + 9, P.X(Math.log10(B.width)), P.Y(0.07) - 14, { cls: 'l31-lead' }))),
      T(px, 20, ph ? 'team prior, this week' : 'windows centred near 0.62, team prior, this week’s 650 labels', 'k-tick'),
    ];
  };

  const proofMap = L => {
    const ph = L.phone, sl = L.slug;
    const B = [
      ['Hoeffding', 'one fixed h', 1], ['to an average', 'average ≤ m', 1], ['over the prior', 'prior fixed: swap ok', 1],
      ['Markov: good S', 'chance ≥ 1 − δ', 1], ['transfer', 'no probability', 0], ['every Q', 'on a good S', 0], ['Jensen', 'the theorem', 0],
    ];
    const bw = ph ? 216 : 132, bh = ph ? 56 : 72;
    const pos = i => (ph ? [52, 16 + i * (bh + 22)] : i < 4 ? [6 + i * (bw + 20), 24] : [6 + (i - 4) * (bw + 20), 148]);
    const boxes = B.map(([name, sub, rnd], i) => {
      const [x, y] = pos(i), last = i === 6;
      const cls = last ? 'l31-box-end' : rnd ? 'k-box' : 'l31-box-det';
      return g({}, rect(x, y, bw, bh, { cls: 'k-mask-box', rx: 6 }), rect(x, y, bw, bh, { cls, rx: 6 }),
        ph ? [T(x - 10, y + bh / 2 + 5, String(i + 1), 'k-tick', 'end'), T(x + 12, y + 24, name, last ? 'k-name-accent' : 'k-name'), T(x + 12, y + 44, sub, 'l31-sub')]
          : [T(x + 12, y + 20, `step ${i + 1}`, 'k-tick'), T(x + 12, y + 42, name, last ? 'k-name-accent' : 'k-name'), T(x + 12, y + 60, sub, 'l31-sub')]);
    });
    const links = [];
    for (let i = 0; i < 6; i++) {
      const [x, y] = pos(i), [x2, y2] = pos(i + 1);
      if (ph) links.push(arrow(sl, [[x + bw / 2, y + bh + 2], [x2 + bw / 2, y2 - 3]]));
      else if (i === 3) links.push(arrow(sl, [[x + bw / 2, y + bh + 2], [x + bw / 2, 120], [x2 + bw / 2, 120], [x2 + bw / 2, y2 - 3]]));
      else links.push(arrow(sl, [[x + bw + 2, y + bh / 2], [x2 - 3, y2 + bh / 2]]));
    }
    const ly = ph ? 570 : 262;
    const lx = ph ? 16 : 6;
    const legend = g({},
      rect(lx, ly - 12, 20, 14, { cls: 'k-box', rx: 3 }), T(lx + 28, ly, 'uses the random draw of S', 'k-label'),
      rect(lx + (ph ? 0 : 236), ly + (ph ? 12 : -12), 20, 14, { cls: 'l31-box-det', rx: 3 }),
      T(lx + (ph ? 28 : 264), ly + (ph ? 24 : 0), 'holds for every S', 'k-label'));
    return [links, boxes, legend];
  };

  const changeOfMeasure = L => {
    const ph = L.phone;
    const lab = 16, x0 = ph ? 116 : 124, slot = ph ? 40 : 40, bw = 18, hmax = 40, vmax = 0.7;
    const top = ph ? 36 : 36;
    const rowsY = ph ? [96, 160, 224] : [104, 168, 232];
    const rowDefs = [['prior P', PRIOR, 'l31-prior'], ['committee Q', COMMITTEE, 'l31-post'], ['tilted Q⋆', RB.tilted, 'l31-tilt']];
    const grid = g({},
      T(lab, top, 'score g(h)', 'k-label'),
      RB.g.map((v, i) => T(x0 + slot * (i + 0.5), top, v.toFixed(1), 'k-num', 'middle')),
      rowDefs.map(([name, vals, cls], r) => g({},
        T(lab, rowsY[r] - 8, name, r === 2 ? 'k-name-accent' : 'k-name'),
        vals.map((v, i) => {
          const cx = x0 + slot * (i + 0.5), h = v / vmax * hmax;
          return v > 0 ? rect(cx - bw / 2, rowsY[r] - h, bw, h, { cls }) : line(cx - bw / 2, rowsY[r], cx + bw / 2, rowsY[r], { cls: 'l31-zero' });
        }),
        line(x0, rowsY[r], x0 + slot * 5, rowsY[r], { cls: 'k-axis' }))),
      RULES.map((s, i) => T(x0 + slot * (i + 0.5), rowsY[2] + 18, s, 'k-tick', 'middle')));
    const gx = ph ? 64 : 404, gtop = ph ? 344 : 72, gbot = ph ? 520 : 232;
    const Y = v => gbot - (v - 1.2) / 0.4 * (gbot - gtop);
    const gx1 = ph ? 304 : 584;
    const gauge = g({},
      T(gx - (ph ? 48 : 0), gtop - (ph ? 44 : 36), 'gain minus price', 'k-name'),
      rich(gx - (ph ? 48 : 0), gtop - (ph ? 24 : 16), ['E', { sub: 'Q' }, '[g] − ', ...DQP], 'k-num'),
      line(gx, gtop, gx, gbot, { cls: 'k-axis' }),
      [1.2, 1.3, 1.4, 1.5, 1.6].map(v => g({}, line(gx - 5, Y(v), gx, Y(v), { cls: 'k-axis' }), T(gx - 8, Y(v) + 4, v.toFixed(1), 'k-tick', 'end'))),
      line(gx, Y(RB.ceiling), gx1, Y(RB.ceiling), { cls: 'l31-ceiling' }),
      T(gx + 44, Y(RB.ceiling) - 28, 'ceiling (prior only)', 'k-label'),
      rich(gx + 44, Y(RB.ceiling) - 10, ['log E', { sub: 'P' }, '[e', { sup: 'g' }, `] = ${RB.ceiling}`], 'k-num'),
      circle(gx + 22, Y(RB.tilted_lhs), 7, { cls: 'l31-best' }),
      T(gx + 44, Y(RB.tilted_lhs) + 24, `Q⋆ touches: ${RB.tilted_lhs}`, 'k-num-accent'),
      square(gx + 22, Y(RB.committee_lhs), 10, 'l31-square'),
      T(gx + 44, Y(RB.committee_lhs) + 4, `committee: ${RB.committee_lhs}`, 'k-num'));
    return [grid, gauge];
  };

  const specialCases = L => {
    const ph = L.phone, sl = L.slug;
    const S = DATA.special, W = DATA.window;
    const rows = [
      ['uniform prior', 'all of Q on one h', 'finite class (lessons 2, 4), margin', `${S.finite[0]} vs ${S.finite[1]}`, false],
      ['description length', 'all of Q on one h', 'Occam (lesson 7b), certificate', `${S.occam[0]} vs ${S.occam[1]}`, false],
      ['team prior', 'Q spread on a window', 'the committee, certificate', `${W.cert.toFixed(3)} vs 0.147 to 0.166`, true],
    ];
    if (ph) {
      const rx = 64, rw = 240, rh = 48, ys = [104, 216, 328];
      return [
        line(40, 64, 40, ys[2] + rh / 2, { cls: 'k-arrow' }),
        ys.map(y => arrow(sl, [[40, y + rh / 2], [rx - 3, y + rh / 2]])),
        k.box(16, 16, 288, 48, { name: 'PAC-Bayes certificate' }),
        rows.map(([a, b, c, d, hot], i) => g({},
          rect(rx, ys[i], rw, rh, { cls: 'k-mask-box', rx: 6 }), rect(rx, ys[i], rw, rh, { cls: hot ? 'k-box-accent' : 'k-box', rx: 6 }),
          T(rx + 12, ys[i] + 21, a, hot ? 'k-name-accent' : 'k-name'), T(rx + 12, ys[i] + 39, b, 'l31-sub'),
          T(rx, ys[i] + rh + 22, c, 'l31-row'), T(rx, ys[i] + rh + 42, d, hot ? 'l31-strong-accent' : 'k-num'))),
        T(rx, 90, 'PAC-Bayes vs the older bound', 'k-tick'),
      ];
    }
    const rx = 184, rw = 156, rh = 52, ys = [28, 108, 188], tx = 364;
    const root = [16, 100, 136, 60];
    const attach = [116, 130, 144];
    const elbow = [164, 172, 180];
    return [
      ys.map((y, i) => arrow(sl, i === 1 ? [[root[0] + root[2] + 2, y + rh / 2], [rx - 3, y + rh / 2]]
        : [[root[0] + root[2] + 2, attach[i]], [elbow[i], attach[i]], [elbow[i], y + rh / 2], [rx - 3, y + rh / 2]])),
      k.box(...root, { name: 'PAC-Bayes', sub: 'pick P, pick Q' }),
      T(tx, 18, 'PAC-Bayes vs the older bound', 'k-tick'),
      rows.map(([a, b, c, d, hot], i) => g({},
        rect(rx, ys[i], rw, rh, { cls: 'k-mask-box', rx: 6 }), rect(rx, ys[i], rw, rh, { cls: hot ? 'k-box-accent' : 'k-box', rx: 6 }),
        T(rx + 12, ys[i] + 22, a, hot ? 'k-name-accent' : 'k-name'), T(rx + 12, ys[i] + 40, b, 'l31-sub'),
        T(tx, ys[i] + 22, c, 'l31-row'), T(tx, ys[i] + 42, d, hot ? 'l31-strong-accent' : 'k-num'))),
    ];
  };

  const journey = L => {
    const ph = L.phone;
    const stops = [
      ['1', 'a hypothesis class, chosen first', 'without a bias, nothing is learned', 'aside'],
      ['2 to 6b', 'a finite class, then a finite VC dimension', 'log |ℋ|, the VC dimension', 'price'],
      ['7a, 7b', 'graded trust: weights, description lengths', 'log(1/w), description length in bits', 'price'],
      ['8', 'rules a computer can find in time', 'computation as well as labels', 'aside'],
      ['9a to 20', 'halfspaces, regularizers, margins, kernels', 'norm of the weights, the margin', 'price'],
      ['21a, 21b', 'a filter that keeps learning', 'against spammers who adapt', 'aside'],
      ['22 to 25', 'mail nobody labelled', 'clusters, projections, models, features', 'aside'],
      ['26 to 30', 'a class measured on the data at hand', ph ? 'Rademacher, Natarajan, scheme size' : 'Rademacher, covers, Natarajan dimension, scheme size', 'price'],
      ['31', 'a prior over the rules', 'D(Q‖P), the relative entropy', 'now'],
    ];
    const rx = ph ? 20 : 40, top = ph ? 112 : 112, pitch = ph ? 52 : 34;
    const tx = ph ? 40 : 136;
    const ys = stops.map((_, i) => top + i * pitch);
    const last = ys[ys.length - 1];
    const startY = ph ? 28 : 34, endY = last + (ph ? 62 : 44);
    return [
      line(rx, startY + 6, rx, endY - 14, { cls: 'l31-road' }),
      circle(rx, startY, 6, { cls: 'l31-stop' }),
      T(rx + 18, startY + 5, ph ? 'start: memorizes, guesses' : 'start: memorizes, then guesses like a coin', 'k-label'),
      T(tx, startY + 34, 'committed before the data', 'l31-row'),
      T(tx, startY + 52, 'paid for in examples', 'k-tick'),
      stops.map(([n, c, p, kind], i) => {
        const y = ys[i], now = kind === 'now';
        return g({},
          circle(rx, y, 6, { cls: now ? 'l31-stop-now' : 'l31-stop' }),
          ph ? T(tx, y + 5, `lesson ${n}`, now ? 'k-num-accent' : 'k-num')
            : T(rx + 18, y + 5, n, now ? 'k-num-accent' : 'k-num'),
          T(tx, ph ? y + 23 : y - 1, c, 'l31-row'),
          T(tx, ph ? y + 41 : y + 15, p, now ? 'l31-strong-accent' : kind === 'aside' ? 'l31-aside' : 'k-tick'));
      }),
      circle(rx, endY - 6, 7, { cls: 'l31-stop-end' }),
      T(rx + 18, endY - 1, 'certified, explainable, adaptive', 'k-name-ok'),
      ph ? [T(16, endY + 34, 'a bias chosen before the data,', 'k-note'), T(16, endY + 56, 'paid for in examples', 'k-note')]
        : T(rx, endY + 34, 'a bias chosen before the data, paid for in examples', 'k-note'),
    ];
  };

  const css = [
    '.k-fig .l31-small { font-size: var(--text-fig); }',
    '.k-fig .l31-strong-accent { font-family: var(--font-mono); font-size: var(--text-fig); fill: var(--accent-ink); font-weight: var(--weight-bold); }',
    '.k-fig .l31-sub { font-family: var(--font-ui); font-size: var(--text-fig-tick); fill: var(--ink-soft); }',
    '.k-fig .l31-row { font-family: var(--font-ui); font-size: var(--text-fig-tick); fill: var(--ink); }',
    '.k-fig .l31-aside { font-family: var(--font-body); font-style: italic; font-size: var(--text-fig-tick); fill: var(--ink-soft); }',
    '.k-fig .l31-prior { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 4 3; }',
    '.k-fig .l31-prior-fill { fill: var(--ink-soft); }',
    '.k-fig .l31-post { fill: var(--ink); }',
    '.k-fig .l31-tilt { fill: var(--accent); }',
    '.k-fig .l31-zero { stroke: var(--ink); stroke-width: var(--line-mark); }',
    '.k-fig .l31-junk { fill: var(--paper-2); }',
    '.k-fig .l31-cut { stroke: var(--ink); stroke-width: var(--line-mark); }',
    '.k-fig .l31-dot { fill: var(--ink); }',
    '.k-fig .l31-dot-hollow { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l31-diamond { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l31-square { fill: var(--ink); }',
    '.k-fig .l31-best { fill: var(--accent); stroke: var(--paper); stroke-width: var(--line-strong); }',
    '.k-fig .l31-flash { fill: var(--accent); }',
    '.k-fig .l31-sector-a { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l31-sector-b { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l31-tick { stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l31-lock { stroke: var(--ink-soft); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l31-lock-body { fill: var(--ink-soft); }',
    '.k-fig .l31-margin { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 1 4; stroke-linecap: round; fill: none; }',
    '.k-fig .l31-cert { stroke: var(--ink); stroke-width: var(--line-mark); fill: none; }',
    '.k-fig .l31-lead { stroke: var(--accent); stroke-width: var(--line-hair); }',
    '.k-fig .l31-ceiling { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l31-box-det { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); stroke-dasharray: 5 4; }',
    '.k-fig .l31-box-end { fill: var(--accent-soft); stroke: var(--accent); stroke-width: var(--line-strong); stroke-dasharray: 5 4; }',
    '.k-fig .l31-road { stroke: var(--rule); stroke-width: var(--line-mark); }',
    '.k-fig .l31-stop { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l31-stop-now { fill: var(--accent); stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l31-stop-end { fill: var(--ok); stroke: var(--ok); stroke-width: var(--line-strong); }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 31 · PAC-Bayes', css, body: (kk, L) => body(L),
  });

  const W = DATA.window, S1 = DATA.single, B = DATA.best, SP = DATA.special;
  return [
    fig('dial', [204, 236], 'The dial',
      'A horizontal line of junk scores from 0 to 1. A threshold marker t stands at 0.60. Left of it, messages are kept; right of it, on a shaded region, messages are junk, since their score is at least t. Six messages sit on the line as dots: those left of t are hollow (keep), those right of it are filled (junk). A note says there are a billion thresholds to choose from, 0.000000000 to 0.999999999.',
      'One threshold t splits the score line: below t the filter keeps the message, at or above t it calls it junk. Choosing the filter means choosing t.',
      dial),
    fig('gibbs', [252, 400], 'A filter that rolls a die',
      'A disc split into two sectors: 0.6 for the threshold 0.60 and 0.4 for the threshold 0.65. Three messages arrive one at a time, and each draws its own threshold: a message scored 0.63 draws h 0.60 and is answered junk; another scored 0.63 draws h 0.65 and is answered keep; a message scored 0.41 draws h 0.60 and is answered keep. At the end, the chance of a mistake on fresh mail is the weighted average 0.6 times 0.0392 plus 0.4 times 0.0488, which is 0.0430.',
      'Every message gets its own draw from Q, so the same score can get different answers. The chance of a mistake is the posterior-weighted average of the two thresholds’ true risks.',
      gibbs, 4),
    fig('prior-posterior', [236, 500], 'Trust before, belief after',
      'Left, five bars over the thresholds 0.50 to 0.70 for the prior P, 0.1, 0.2, 0.4, 0.2 and 0.1, drawn with dashed outlines and a padlock: written before the labels. In the middle, 650 labels arrive. Right, five solid bars for the posterior Q, the committee: 0, 0, 0.6, 0.4 and 0, chosen after the labels, and any distribution is allowed.',
      'The prior is fixed before any label exists. The posterior is chosen afterwards and may depend on the labels in any way.',
      priorPosterior, 3),
    fig('relative-entropy', [300, 584], 'What the committee pays',
      `For each of the five thresholds, a dashed bar for the prior and a solid bar for the committee. The committee raises 0.60 from 0.4 to 0.6, a factor of 1.5 whose log is 0.405, and 0.65 from 0.2 to 0.4, a factor of 2 whose log is 0.693. Dropping the other three thresholds is free. The weighted sum 0.6 times 0.405 plus 0.4 times 0.693 gives a relative entropy of ${RB.D}. A second panel shows the team prior on the dial, a tall band from 0.55 to 0.65 over a thin floor, with the window from 0.60 to 0.64 filled: its prior mass is ${W.P}, so its price is ${W.D.toFixed(3)}; one threshold would cost ${S1.D.toFixed(1)}.`,
      'The price is the posterior’s average log-factor of belief beyond the prior. Moving belief away from a threshold is free, and spreading it over a trusted window costs far less than pinning it on one threshold.',
      relativeEntropy),
    fig('tradeoff', [304, 316], 'Accurate against cheap',
      `A chart over the window width on a log scale, from 0.1 (the whole band) on the left to 0.001 on the right, under the team prior and this week’s 650 labels. The empirical risk falls from ${DATA.table.band[0]} to ${DATA.table.w001[0]}; the margin rises from ${DATA.tradeoff[0].margin.toFixed(4)} to ${DATA.tradeoff[DATA.tradeoff.length - 1].margin.toFixed(4)}; their sum, the certificate, dips under the reviewer’s line at 0.13 and is lowest, ${DATA.table.w01[2]}, at a width of 0.01. A separate column shows a single threshold: empirical risk ${S1.L}, margin ${S1.margin}, certificate ${S1.cert}.`,
      'Narrowing the window buys accuracy and costs price. The certificate is lowest in the middle, at a window about 0.01 wide.',
      tradeoff, 4),
    fig('proof-map', [276, 600], 'The proof in seven steps',
      'Seven boxes in reading order. Step 1, Hoeffding, for one fixed hypothesis. Step 2 turns that tail into an average of at most m. Step 3 averages over the prior, allowed because the prior is fixed. Step 4, Markov, gives good training sequences with chance at least 1 minus delta. Steps 1 to 4 use the random draw of S. Step 5 transfers the bound to every posterior with no probability. Step 6 applies it to every Q on a good S. Step 7, Jensen, gives the theorem. Steps 5 to 7 hold for every S and are drawn dashed.',
      'Steps 1 to 4 spend the randomness on the prior alone. Steps 5 to 7 hold for every training sequence, which is why the result covers every posterior at once.',
      proofMap),
    fig('change-of-measure', [264, 548], 'Gain minus price has a ceiling',
      `Five thresholds with scores g of 1.0, 0.3, 2.0, 1.5 and 0.2. Three rows of bars: the prior P, 0.1, 0.2, 0.4, 0.2, 0.1; the committee Q, 0, 0, 0.6, 0.4, 0; and the tilted posterior Q star, ${RB.tilted.join(', ')}. A vertical gauge of gain minus price: the ceiling, log of the prior average of e to the g, is ${RB.ceiling}; the committee reaches ${RB.committee_lhs}, below it; the tilted posterior reaches ${RB.tilted_lhs} and touches it.`,
      'Whatever posterior you pick, its average score minus its price stays under a ceiling set by the prior alone. The tilted posterior reaches the ceiling exactly.',
      changeOfMeasure),
    fig('special-cases', [248, 424], 'Old certificates inside the new one',
      `A tree from the PAC-Bayes certificate with three branches. A uniform prior with all of Q on one hypothesis gives the finite-class certificate of lessons 2 and 4: margin ${SP.finite[0]} against ${SP.finite[1]}. A description-length prior with all of Q on one hypothesis gives Occam from lesson 7b: certificate ${SP.occam[0]} against ${SP.occam[1]}. The team prior with Q spread over a window gives the committee: certificate ${W.cert.toFixed(3)} against the older 0.147 to 0.166.`,
      'With all of Q on one hypothesis, PAC-Bayes recovers the older certificates and is slightly looser. It wins when the posterior spreads over many hypotheses the prior trusted together.',
      specialCases),
    fig('journey', [480, 684], 'The end of the road',
      'A road from the start, a filter that memorizes and guesses like a coin, through nine stops to a certified, explainable, adaptive filter. Each stop says what was committed before the data and how it was paid for in examples. Lesson 1: a hypothesis class, chosen first. Lessons 2 to 6b: a finite class, then a finite VC dimension, paid as the log of the class size and the VC dimension. Lessons 7a and 7b: weights and description lengths, paid as log of one over the weight and the description length. Lesson 8: rules a computer can find in time. Lessons 9a to 20: halfspaces, regularizers, margins and kernels, paid as the norm of the weights and the margin. Lessons 21a and 21b: a filter that keeps learning against spammers who adapt. Lessons 22 to 25: mail nobody labelled. Lessons 26 to 30: a class measured on the data at hand, paid as Rademacher complexity, covers, the Natarajan dimension and the size of a compression scheme. Lesson 31: a prior over the rules, paid as the relative entropy.',
      'Every stop committed to something before the data and paid for it in examples.',
      journey),
  ];
};
