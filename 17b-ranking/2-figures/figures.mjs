import { readFileSync } from 'node:fs';

const DATA = JSON.parse(readFileSync(new URL('../data/figures.json', import.meta.url), 'utf8'));

export default k => {
  const { g, line, path, rect, circle, text, masked } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const span = p => (typeof p === 'string' ? esc(p) : `<tspan class="l17b-sub" baseline-shift="-4">${esc(p.sub)}</tspan>`);
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(span).join('')}</text>`;
  const num = v => k.fmt(v, Number.isInteger(v) ? 0 : String(v).split('.')[1].length);
  const C = i => ['C', { sub: String(i) }];

  const RK = DATA.ranking;
  const ranking = L => {
    const ph = L.phone, n = RK.relevance.length;
    const bw = ph ? 100 : 176, bh = ph ? 38 : 28, pitch = ph ? 46 : 36, y0 = ph ? 64 : 60;
    const Lx = ph ? 44 : 96, Rx = ph ? 212 : 360;
    const top = p => y0 + (n - p) * pitch, mid = p => top(p) + bh / 2;
    const lc = Lx + bw / 2, rc = Rx + bw / 2;
    const boxRow = (x, p, i, right) => {
      const cls = right && i === 1 ? 'k-box-accent' : 'l17b-row';
      const second = right ? `score ${num(RK.score[i])}` : `relevance ${RK.relevance[i]}`;
      const valCls = right && i === 1 ? 'k-num-accent' : 'k-num';
      return g({},
        rect(x, top(p), bw, bh, { cls, rx: 4 }),
        ph
          ? [text(x + 8, top(p) + 16, `message ${i + 1}`, { anchor: 'start', cls: 'k-label' }),
            text(x + 8, top(p) + 32, second, { anchor: 'start', cls: valCls })]
          : [text(x + 8, top(p) + 19, `message ${i + 1}`, { anchor: 'start', cls: 'k-label' }),
            text(x + bw - 8, top(p) + 19, second, { anchor: 'end', cls: valCls })]);
    };
    const links = RK.relevance.map((_, i) => line(Lx + bw, mid(RK.true_pos[i]), Rx, mid(RK.pred_pos[i]), { cls: 'l17b-link' }));
    const crossings = RK.flips.map(([i, j]) => {
      const a = [mid(RK.true_pos[i - 1]), mid(RK.pred_pos[i - 1])], b = [mid(RK.true_pos[j - 1]), mid(RK.pred_pos[j - 1])];
      const t = (b[0] - a[0]) / ((a[1] - a[0]) - (b[1] - b[0]));
      return circle(Lx + bw + t * (Rx - Lx - bw), a[0] + t * (a[1] - a[0]), 4, { cls: 'l17b-cross' });
    });
    const D = p => RK.discount[p - 1];
    const gutter = [6, 5, 4, 3, 2, 1].map(p => (ph
      ? text(36, mid(p) + 5, num(D(p)), { anchor: 'end', cls: 'k-num' })
      : text(10, mid(p) + 5, `D(${p}) = ${num(D(p))}`, { anchor: 'start', cls: 'k-num' })));
    const band = rect(ph ? 2 : 4, top(6) - 5, ph ? 316 : 592, 3 * pitch - (pitch - bh) + 10, { cls: 'k-row-tint' });
    const t3 = p => RK.relevance[RK.true_pos.indexOf(p)], p3 = p => RK.relevance[RK.pred_pos.indexOf(p)];
    const sum = f => `1×${f(6)} + 0.63×${f(5)} + 0.5×${f(4)}`;
    const end = top(1) + bh;
    const heads = ph
      ? [text(lc, 24, 'true order', { cls: 'k-label' }), text(lc, 42, 'by relevance', { cls: 'k-tick' }),
        text(rc, 24, 'ranker’s order', { cls: 'k-label' }), text(rc, 42, 'by score', { cls: 'k-tick' })]
      : [text(lc, 28, 'true order, by relevance', { cls: 'k-name' }), text(rc, 28, 'ranker’s order, by score', { cls: 'k-name' }),
        text(10, 46, 'top of the list', { anchor: 'start', cls: 'k-tick' })];
    const foot = ph
      ? [text(12, end + 24, 'left: the discount of each position', { anchor: 'start', cls: 'k-tick' }),
        text(12, end + 46, 'gains, discount × relevance:', { anchor: 'start', cls: 'k-tick' }),
        text(12, end + 66, `true   ${sum(t3)} = ${RK.ideal}`, { anchor: 'start', cls: 'k-num' }),
        text(12, end + 86, `ranker ${sum(p3)} = ${RK.gain}`, { anchor: 'start', cls: 'k-num' }),
        text(12, end + 110, `${RK.flips.length} crossings: ${RK.flips.length} of ${RK.pairs} pairs`, { anchor: 'start', cls: 'k-tick' }),
        text(12, end + 128, `out of order, Kendall tau loss ${RK.flips.length}/${RK.pairs}`, { anchor: 'start', cls: 'k-tick' }),
        text(12, end + 150, `NDCG loss 1 − ${RK.gain}/${RK.ideal} = ${RK.ndcg_loss}`, { anchor: 'start', cls: 'k-num-accent' })]
      : [text(lc, end + 24, `gain ${sum(t3)} = ${RK.ideal}`, { cls: 'k-num' }),
        text(rc, end + 24, `gain ${sum(p3)} = ${RK.gain}`, { cls: 'k-num' }),
        text(10, end + 52, `${RK.flips.length} crossings: ${RK.flips.length} of ${RK.pairs} pairs out of order, Kendall tau loss ${RK.flips.length}/${RK.pairs}`, { anchor: 'start', cls: 'k-tick' }),
        text(10, end + 74, `NDCG loss 1 − ${RK.gain}/${RK.ideal} = ${RK.ndcg_loss}`, { anchor: 'start', cls: 'k-num-accent' })];
    return [
      band,
      heads, gutter, links, crossings,
      RK.relevance.map((_, i) => boxRow(Lx, RK.true_pos[i], i, false)),
      RK.relevance.map((_, i) => boxRow(Rx, RK.pred_pos[i], i, true)),
      foot,
    ];
  };

  const AS = DATA.assignment;
  const RAMP = v => r2(v * 0.62);
  const grid = (x, y, cs, M, blend) => M.map((row, i) => row.map((v, j) => {
    const cx = x + j * cs, cy = y + i * cs, dark = v >= 0.65;
    return g({},
      rect(cx, cy, cs, cs, { cls: 'l17b-heat-under' }),
      v === 0 ? rect(cx, cy, cs, cs, { cls: 'l17b-cell' })
        : rect(cx, cy, cs, cs, { cls: 'l17b-heat', style: `fill-opacity:${blend ? RAMP(v) : 0.62}`, 'data-value': v }),
      text(cx + cs / 2, cy + cs / 2 + 4, v === 0 ? '0' : blend ? num(v) : '1', { cls: v === 0 ? 'k-tick' : dark ? 'l17b-val-inv' : 'k-num' }));
  }));
  const C1 = AS.picks[0].map(pj => [0, 1, 2, 3].map(j => (j === pj ? 1 : 0)));
  const assignment = L => {
    const ph = L.phone;
    const cs = ph ? 28 : 32, gy = ph ? 40 : 70;
    const p1 = ph ? 20 : 24, p2 = ph ? 188 : 210;
    const tri = ph ? [[60, 400], [160, 296], [260, 400]] : [[400, 206], [495, 90], [590, 206]];
    const B = tri.reduce(([x, y], [a, b], i) => [x + AS.gamma[i] * a, y + AS.gamma[i] * b], [0, 0]);
    const corner = (i, lx, ly, anchor) => [
      circle(tri[i][0], tri[i][1], 5, { cls: i === 0 ? 'k-dot' : 'l17b-corner' }),
      rich(lx, ly, [...C(i + 1), ` cost ${AS.costs[i]}`], i === 0 ? 'k-num-accent' : 'k-num', anchor),
    ];
    const triangle = [
      path(`M${tri[0][0]} ${tri[0][1]}L${tri[1][0]} ${tri[1][1]}L${tri[2][0]} ${tri[2][1]}Z`, { cls: 'l17b-hull' }),
      corner(0, tri[0][0], tri[0][1] + 24, 'middle'),
      corner(1, tri[1][0], tri[1][1] - 14, 'middle'),
      corner(2, tri[2][0] + (ph ? 0 : 2), tri[2][1] + 24, ph ? 'middle' : 'end'),
      circle(B[0], B[1], 5, { cls: 'l17b-b' }),
      text(B[0], B[1] + 20, `B cost ${AS.blend}`, { cls: 'k-num' }),
    ];
    const blendSum = `cost of B = 0.5×${AS.costs[0]} + 0.3×${AS.costs[1]} + 0.2×${AS.costs[2]} = ${AS.blend}`;
    if (ph) {
      const below = gy + 4 * cs;
      return [
        rich(p1, 28, C(1), 'k-name'), text(p2, 28, 'B', { anchor: 'start', cls: 'k-name' }),
        grid(p1, gy, cs, C1, false), grid(p2, gy, cs, AS.B, true),
        rich(12, below + 24, [...C(1), ': a permutation matrix'], 'k-tick'),
        rich(12, below + 44, ['B = 0.5', ...C(1), ' + 0.3', ...C(2), ' + 0.2', ...C(3)], 'k-label'),
        text(12, below + 64, 'every row and column sums to 1', { anchor: 'start', cls: 'k-tick' }),
        text(12, below + 82, 'rows: messages, columns: positions', { anchor: 'start', cls: 'k-tick' }),
        text(12, 262, 'B among its corners (schematic)', { anchor: 'start', cls: 'k-tick' }),
        triangle,
        text(12, 462, blendSum.split(' = ').slice(0, 2).join(' = '), { anchor: 'start', cls: 'k-num' }),
        text(12, 482, `= ${AS.blend}, at least the cheapest corner, ${AS.costs[0]}`, { anchor: 'start', cls: 'k-num' }),
      ];
    }
    const below = gy + 4 * cs;
    return [
      rich(p1, 34, C(1), 'k-name'), text(p1, 54, 'a permutation matrix', { anchor: 'start', cls: 'k-tick' }),
      text(p2, 34, 'B', { anchor: 'start', cls: 'k-name' }),
      rich(p2, 54, ['= 0.5', ...C(1), ' + 0.3', ...C(2), ' + 0.2', ...C(3)], 'k-label'),
      text(410, 34, 'B among its corners', { anchor: 'start', cls: 'k-label' }),
      text(410, 54, '(schematic)', { anchor: 'start', cls: 'k-tick' }),
      grid(p1, gy, cs, C1, false), grid(p2, gy, cs, AS.B, true),
      text(p1, below + 24, 'rows: messages', { anchor: 'start', cls: 'k-tick' }),
      text(p1, below + 42, 'columns: positions', { anchor: 'start', cls: 'k-tick' }),
      text(p2, below + 24, 'rows and columns', { anchor: 'start', cls: 'k-tick' }),
      text(p2, below + 42, 'each sum to 1', { anchor: 'start', cls: 'k-tick' }),
      triangle,
      text(p1, 266, blendSum, { anchor: 'start', cls: 'k-num' }),
      text(p1, 288, `a weighted average: at least the cheapest corner, ${AS.costs[0]}`, { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const TH = DATA.threshold;
  const threshold = L => {
    const ph = L.phone;
    const gx = ph ? 38 : 50, lw = ph ? 128 : 134, L1 = ph ? 44 : 60, L2 = ph ? 176 : 202;
    const strip = 26, pitch = 26, t0 = ph ? 34 : 38;
    const nTop = TH.score.filter(s => s > 0).length, nBot = TH.score.length - nTop;
    const b0 = t0 + strip + nTop * pitch + (ph ? 28 : 28);
    const lineY = t0 + strip + nTop * pitch + 14;
    const rowY = i => (i < nTop ? t0 + strip + i * pitch + 18 : b0 + strip + (i - nTop) * pitch + 18);
    const [a, b, c, d] = TH.counts;
    const frame = (x, y, rows, label, accent) => g({},
      rect(x, y, lw, strip + rows * pitch + 4, { cls: accent ? 'l17b-frame-accent' : 'l17b-frame', rx: 6 }),
      text(x + 8, y + 18, label, { anchor: 'start', cls: accent ? 'k-num-accent' : 'k-num' }));
    const rows = TH.score.map((s, i) => {
      const x = TH.important[i] ? L1 : L2, y = rowY(i);
      return g({},
        text(gx, y, k.fmt(s, 1), { anchor: 'end', cls: 'k-num' }),
        circle(x + 14, y - 4, 5, { cls: TH.important[i] ? 'l17b-imp' : 'l17b-not' }),
        text(x + 26, y, `message ${i + 1}`, { anchor: 'start', cls: 'k-label' }));
    });
    const right = L2 + lw;
    const bx = right + (ph ? 6 : 8), by0 = rowY(0) - 16, by1 = rowY(2) + 8;
    const bracket = path(`M${bx - 5} ${by0}L${bx} ${by0}L${bx} ${by1}L${bx - 5} ${by1}`, { cls: 'l17b-bracket' });
    const metrics = [
      [['recall'], TH.recall], [['precision'], TH.precision], [['precision at 3'], TH.precision_at_3],
    ];
    const mx = ph ? 12 : 412, mEnd = ph ? 210 : 582, my = ph ? b0 + strip + nBot * pitch + 36 : 64;
    return [
      text(L1 + lw / 2, ph ? 24 : 26, 'important', { cls: 'k-name' }),
      text(L2 + lw / 2, ph ? 24 : 26, 'not important', { cls: 'k-name' }),
      ph ? '' : text(gx, 26, 'score', { anchor: 'end', cls: 'k-tick' }),
      frame(L1, t0, nTop, `a = ${a} flagged`), frame(L2, t0, nTop, `b = ${b} flagged`),
      frame(L1, b0, nBot, `c = ${c} missed`, true), frame(L2, b0, nBot, `d = ${d} left alone`),
      line(ph ? 8 : gx + 2, lineY, ph ? 262 : right + 4, lineY, { cls: 'l17b-theta' }),
      text(ph ? 268 : gx - 4, lineY + 5, 'θ = 0', { anchor: ph ? 'start' : 'end', cls: 'k-num' }),
      rows, bracket,
      ph ? '' : text(bx + 8, (by0 + by1) / 2 + 5, 'top 3', { anchor: 'start', cls: 'k-label' }),
      ph ? '' : rect(402, 38, 190, 22 + metrics.length * 22 + 8, { cls: 'l17b-frame', rx: 6 }),
      text(mx, my - (ph ? 2 : 6), ph ? 'at θ = 0, and for the top 3 (bracket):' : 'at θ = 0', { anchor: 'start', cls: 'k-tick' }),
      metrics.map(([name, v], i) => g({},
        rich(mx, my + 22 * (i + 1) - (ph ? 2 : 4), name, 'k-label'),
        text(mEnd, my + 22 * (i + 1) - (ph ? 2 : 4), num(v), { anchor: 'end', cls: 'k-num' }))),
    ];
  };

  const pairs = L => {
    const ph = L.phone, w = ph ? 128 : 200, h = 40, pitch = 52, y0 = ph ? 56 : 54;
    const Lx = ph ? 10 : 40, Rx = ph ? 182 : 360;
    const names = ['server down', 'team lunch', 'free cruise'];
    const mid = row => y0 + row * pitch + h / 2;
    const ranker = [2, 0, 1];
    const box = (x, row, i) => g({},
      rect(x, y0 + row * pitch, w, h, { cls: 'l17b-row', rx: 4 }),
      text(x + w / 2, y0 + row * pitch + 25, names[i], { cls: 'k-label' }));
    const link = i => line(Lx + w, mid(i), Rx, mid(ranker.indexOf(i)), { cls: 'l17b-link' });
    const cross = (i, j) => {
      const a = [mid(i), mid(ranker.indexOf(i))], b = [mid(j), mid(ranker.indexOf(j))];
      const t = (b[0] - a[0]) / ((a[1] - a[0]) - (b[1] - b[0]));
      return circle(Lx + w + t * (Rx - Lx - w), a[0] + t * (a[1] - a[0]), 5, { cls: 'l17b-cross' });
    };
    return [
      text(Lx + w / 2, 30, 'what mattered', { cls: ph ? 'k-label' : 'k-name' }),
      text(Rx + w / 2, 30, 'the ranker’s inbox', { cls: ph ? 'k-label' : 'k-name' }),
      [0, 1, 2].map(link), cross(0, 2), cross(1, 2),
      [0, 1, 2].map(i => box(Lx, i, i)),
      ranker.map((i, row) => box(Rx, row, i)),
      text(Lx + w / 2, y0 + 3 * pitch + 14, 'top line first', { cls: 'k-tick' }),
      text(Rx + w / 2, y0 + 3 * pitch + 14, '2 crossings', { cls: 'k-num' }),
    ];
  };

  const worst = L => {
    const ph = L.phone;
    const cw = ph ? 28 : 40, x0 = ph ? 50 : 110, rowH = ph ? 30 : 32;
    const mu = [1.4, 1.2, 1.0, 0.9, 0.8, 0.1, 0.0, -0.5], imp = [1, 0, 1, 0, 0, 1, 1, 0];
    const rows = [
      [0, [2, 4, 5], '1', '0.8', '1.80', ''],
      [1, [1, 2, 4], '2/3', '2.0', '2.67', 'worst'],
      [2, [1, 2, 3], '1/3', '2.2', '2.53', 'ranker'],
      [3, [1, 3, 6], '0', '0', '0', 'happy'],
    ];
    const cx = i => x0 + i * cw + cw / 2;
    const nx = ph ? [0, 0, 316] : [478, 532, 590];
    const top = ph ? 92 : 96;
    const head = [
      text(ph ? 2 : 10, 24, 'message', { anchor: 'start', cls: 'k-tick' }),
      text(ph ? 2 : 10, 46, 'score', { anchor: 'start', cls: 'k-tick' }),
      text(ph ? 2 : 10, 68, ph ? 'matters' : 'important', { anchor: 'start', cls: 'k-tick' }),
      mu.map((m, i) => g({},
        text(cx(i), 24, String(i + 1), { cls: 'k-label' }),
        text(cx(i), 46, ph ? k.fmt(m, 1).replace('0.', '.') : k.fmt(m, 1), { cls: ph ? 'k-tick' : 'k-num' }),
        imp[i] ? rect(cx(i) - 5, 59, 10, 10, { cls: 'l17b-imp' }) : circle(cx(i), 64, 5, { cls: 'l17b-not' }))),
      ['cost', 'lead', ph ? 'sum' : 'total'].map((h, j) => (ph && j < 2 ? '' : text(nx[j], 68, h, { anchor: 'end', cls: 'k-tick' }))),
    ];
    const body = rows.map(([a, set, cost, lead, total, tag], r) => {
      const y = top + r * (rowH + (ph ? 20 : 8));
      const hot = tag === 'worst';
      return g({},
        hot ? rect(ph ? 0 : 4, y - 5, ph ? 320 : 592, rowH + 10, { cls: 'k-row-tint' }) : '',
        text(ph ? 2 : 10, y + (tag ? 12 : 20), `a = ${a}`, { anchor: 'start', cls: hot ? 'k-num-accent' : 'k-num' }),
        tag ? text(ph ? 2 : 10, y + 28, tag, { anchor: 'start', cls: hot ? 'k-num-accent' : 'k-tick' }) : '',
        mu.map((_, i) => rect(x0 + i * cw + 3, y + 2, cw - 6, rowH - 4, { cls: set.includes(i + 1) ? (hot ? 'l17b-flag-hot' : 'l17b-flag') : 'l17b-cell', rx: 3 })),
        [cost, lead, total].map((v, j) => (ph && j < 2 ? '' : text(nx[j], y + 20, v, { anchor: 'end', cls: hot ? 'k-num-accent' : 'k-num' }))),
        ph ? text(x0 + 3, y + rowH + 10, `cost ${cost} + lead ${lead}`, { anchor: 'start', cls: 'k-tick' }) : '');
    });
    const yn = top + 4 * (rowH + (ph ? 20 : 8)) + 14;
    const nudge = [
      line(ph ? 2 : 10, yn - 14, ph ? 318 : 590, yn - 14, { cls: 'l17b-rule' }),
      text(ph ? 2 : 10, yn + 8, 'step', { anchor: 'start', cls: 'k-tick' }),
      [[2, '↓'], [4, '↓'], [3, '↑'], [6, '↑'], [1, '=']].map(([i, c]) => text(cx(i - 1), yn + 10, c, { cls: c === '↑' ? 'k-label' : 'k-num-accent' })),
      text(ph ? 2 : 10, yn + 34, ph ? '↓ away from, ↑ toward, = cancels' : '↓ step away from it, ↑ step toward it, = in both lists, cancels', { anchor: 'start', cls: 'k-tick' }),
    ];
    return [head, body, nudge];
  };

  const css = [
    '.k-fig .l17b-flag { fill: var(--ink); }', '.k-fig .l17b-flag-hot { fill: var(--accent); }', '.k-fig .l17b-rule { stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l17b-sub { font-size: var(--text-fig); }',
    '.k-fig .l17b-row { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l17b-link { stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l17b-cross { fill: var(--ink); }',
    '.k-fig .l17b-cell { fill: var(--paper); stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l17b-heat-under { fill: var(--paper); }',
    '.k-fig .l17b-heat { fill: var(--ink); stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l17b-val-inv { font-family: var(--font-mono); font-size: var(--text-fig); fill: var(--paper); text-anchor: middle; font-weight: var(--weight-medium); }',
    '.k-fig .l17b-hull { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l17b-corner { fill: var(--ink); }',
    '.k-fig .l17b-b { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l17b-frame { fill: none; stroke: var(--rule); stroke-width: var(--line-strong); }',
    '.k-fig .l17b-frame-accent { fill: none; stroke: var(--accent); stroke-width: var(--line-strong); stroke-dasharray: 5 3; }',
    '.k-fig .l17b-imp { fill: var(--ink); }',
    '.k-fig .l17b-not { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l17b-theta { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l17b-bracket { stroke: var(--ink-soft); stroke-width: var(--line-strong); fill: none; }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 17b · ranking and bipartite ranking', css, body: (kk, L) => body(L),
  });

  return [
    fig('pairs', [232, 232], 'Each crossing is a pair the wrong way round',
      'Two columns of three messages joined by lines. Left, by what mattered: server down, team lunch, free cruise. Right, the ranker’s inbox: free cruise, server down, team lunch. The line of the free cruise crosses the other two, so two of the three pairs are the wrong way round.',
      'A line joins each message to its place in the ranker’s inbox. Every crossing is one pair the wrong way round.',
      pairs),
    fig('worst', [320, 354], 'The worst list, and what one step does',
      'Eight messages with scores 1.4, 1.2, 1.0, 0.9, 0.8, 0.1, 0.0 and −0.5; messages 1, 3, 6 and 7 are important. Four lists of three flags, named by a, the number of flags on important messages. a = 0 flags 2, 4, 5: cost 1, lead 0.8, total 1.80. a = 1 flags 1, 2, 4: cost 2/3, lead 2.0, total 2.67, the worst. a = 2 flags 1, 2, 3, the ranker’s list: cost 1/3, lead 2.2, total 2.53. a = 3 flags 1, 3, 6, the happy list: cost 0, lead 0. The step goes away from messages 2 and 4 and toward messages 3 and 6; message 1 is in both and cancels.',
      'A filled square is a flag. The worst list is the one with the largest cost plus lead; the step pulls it down.',
      worst),
    fig('ranking-losses', [366, 530], 'Two losses, one order',
      `Six messages in two columns, the top of the list at the top. Left, the true order by relevance: messages 1, 3, 5, 6, 2, 4 with relevances 5, 4, 3, 2, 1, 0. Right, the ranker’s order by score: messages 1, 2, 5, 6, 3, 4 with scores 0.9, 0.8, 0.7, 0.2, 0.1, −0.5. A line joins each message’s two places, and the lines cross ${RK.flips.length} times, once for each of the ${RK.flips.length} pairs out of order among ${RK.pairs}: a Kendall tau loss of ${RK.flips.length}/${RK.pairs}. The top three positions are shaded, with discounts 1, 0.63 and 0.5; every lower position has discount 0. Message 2, relevance 1, sits in second place on the right and is marked. The true order’s gain is 1×5 + 0.63×4 + 0.5×3 = ${RK.ideal}; the ranker’s is 1×5 + 0.63×1 + 0.5×3 = ${RK.gain}, so the NDCG loss is 1 − ${RK.gain}/${RK.ideal} = ${RK.ndcg_loss}.`,
      `Each crossing is a pair in the wrong order, and Kendall tau counts all ${RK.flips.length} alike. NDCG looks only at the shaded top three, where message 2 has taken the place of message 3.`,
      ranking),
    fig('assignment', [300, 500], 'A blend is never cheaper than its best corner',
      `Left, the permutation matrix C1 as a 4 by 4 grid with one filled cell in each row and each column; rows are messages, columns are positions. Middle, the doubly stochastic matrix B = 0.5 C1 + 0.3 C2 + 0.2 C3, shaded by value, with rows ${AS.B.map(r => r.join(', ')).join('; ')}; every row and column sums to 1. Right, a schematic triangle with corners C1, C2 and C3 at costs ${AS.costs.join(', ')}, and B inside at cost ${AS.blend} = 0.5×${AS.costs[0]} + 0.3×${AS.costs[1]} + 0.2×${AS.costs[2]}; the cheapest corner, C1 at ${AS.costs[0]}, is marked.`,
      'A blend costs the weighted average of its corners, so a corner is at least as cheap.',
      assignment),
    fig('threshold', [396, 502], 'Four counts at one threshold',
      `The ten-message morning, sorted by score from 2.1 at the top to −2.2 at the bottom, with important messages 1, 3 and 6 in a left lane as filled dots and the other seven in a right lane as hollow dots. A threshold line at θ = 0 cuts the list after message 4, leaving four regions: a = ${TH.counts[0]} important and flagged (messages 1, 3), b = ${TH.counts[1]} flagged but not important (2, 4), c = ${TH.counts[2]} important but missed (6), d = ${TH.counts[3]} not important and left alone (5, 7, 8, 9, 10). A bracket marks the top 3, messages 1 to 3. At θ = 0: recall ${TH.recall}, precision ${TH.precision}; precision at 3 is ${TH.precision_at_3}.`,
      'The threshold cuts the sorted morning into the four counts a, b, c and d. Recall and precision are built from them; precision at 3 reads only the bracketed top three.',
      threshold),
  ];
};
