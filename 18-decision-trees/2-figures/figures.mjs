import { readFileSync } from 'node:fs';

const DATA = JSON.parse(readFileSync(new URL('../data/figures.json', import.meta.url), 'utf8'));

export default k => {
  const { g, line, path, rect, circle, text, step, arrow } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const span = p => (typeof p === 'string' ? esc(p) : `<tspan class="l18-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`);
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(span).join('')}</text>`;
  const f3 = v => k.fmt(v, 3);
  const LS = v => ['L', { sub: 'S' }, ` = ${f3(v)}`];
  const elbow = (x1, y1, x2, y2, bus) => path(`M${r2(x1)} ${r2(y1)}L${r2(x1)} ${r2(bus)}L${r2(x2)} ${r2(bus)}L${r2(x2)} ${r2(y2)}`, { cls: 'l18-edge' });

  const layout = (T, sx, sy) => {
    let slot = 0;
    const all = [], pre = [];
    const walk = (t, depth) => {
      const n = { depth, y: depth * sy };
      pre.push(n);
      if (!Array.isArray(t)) { Object.assign(n, { leaf: t, x: slot++ * sx }); all.push(n); return n; }
      n.q = t[0];
      n.yes = walk(t[1], depth + 1);
      n.no = walk(t[2], depth + 1);
      n.x = (n.yes.x + n.no.x) / 2;
      all.push(n);
      return n;
    };
    walk(T, 0);
    const xs = all.map(n => n.x);
    return { all, pre, min: Math.min(...xs), width: Math.max(...xs) - Math.min(...xs) };
  };

  const mini = (T, cx, top, o = {}) => {
    const { sx = 24, sy = 26, bw = 24, bh = 20, lf = 16 } = o;
    const Lt = layout(T, sx, sy), off = cx - (Lt.min + Lt.width / 2);
    Lt.all.forEach(n => { n.X = n.x + off; n.Y = top + n.y + bh / 2; n.h = n.leaf === undefined ? bh : lf; n.w = n.leaf === undefined ? bw : lf; });
    const edges = Lt.all.filter(n => n.leaf === undefined).map(n => {
      const bus = n.Y + bh / 2 + (sy - bh) / 2;
      return [n.yes, n.no].map(c => elbow(n.X, n.Y + bh / 2, c.X, c.Y - c.h / 2, bus));
    });
    const marks = Lt.all.map(n => (n.leaf === undefined
      ? g({}, rect(n.X - bw / 2, n.Y - bh / 2, bw, bh, { cls: 'k-box', rx: 4 }), text(n.X, n.Y + 5, n.q, { cls: 'k-name' }))
      : g({}, rect(n.X - lf / 2, n.Y - lf / 2, lf, lf, { cls: n.leaf ? 'l18-leaf1' : 'l18-leaf0' }),
        text(n.X, n.Y + 4.5, String(n.leaf), { cls: n.leaf ? 'l18-inv' : 'l18-num-c' }))));
    return { svg: [edges, marks], pre: Lt.pre, root: Lt.pre[0], bottom: top + Math.max(...Lt.all.map(n => n.y)) + bh };
  };

  const QTEXT = { U: 'sender unknown?', F: 'subject says FREE?', L: 'has a link?' };
  const COND = { U: ['unknown', 'known'], F: ['FREE', 'no FREE'], L: ['link', 'no link'] };

  const tree = L => {
    const ph = L.phone;
    const P = ph
      ? { '': [160, 30, 168], y: [100, 110, 168], n: [272, 110], yy: [52, 190], yn: [210, 190, 140], yny: [160, 270], ynn: [268, 270] }
      : { '': [300, 36, 180], y: [180, 116, 180], n: [470, 116], yy: [80, 196], yn: [290, 196, 150], yny: [210, 276], ynn: [380, 276] };
    const QH = 36, LH = 30, LW = 84;
    const out = [], labels = [], rules = [];
    const walk = (t, key, conds) => {
      const [cx, cy, w] = P[key];
      if (!Array.isArray(t)) {
        out.push(g({},
          rect(cx - LW / 2, cy - LH / 2, LW, LH, { cls: 'l18-leafbox', rx: 6 }),
          t ? rect(cx - 30, cy - 6, 12, 12, { cls: 'l18-leaf1' }) : '',
          text(t ? cx + 8 : cx, cy + 5, t ? 'junk' : 'keep', { cls: 'k-name' })));
        const word = t ? 'junk' : 'keep';
        const lines = ph ? conds.map((c, i) => (i < conds.length - 1 ? `${c},` : c))
          : conds.length > 2 ? [`${conds.slice(0, 2).join(', ')},`, `${conds.slice(2).join(', ')}: ${word}`] : [`${conds.join(', ')}: ${word}`];
        lines.forEach((s, i) => rules.push(text(cx, cy + LH / 2 + 20 + i * 16, s, { cls: 'k-tick' })));
        return;
      }
      const q = t[0];
      out.push(g({}, rect(cx - w / 2, cy - QH / 2, w, QH, { cls: 'k-box', rx: 6 }), text(cx, cy + 5, QTEXT[q], { cls: 'k-name' })));
      const bus = cy + QH / 2 + 22;
      [[t[1], key + 'y', 0], [t[2], key + 'n', 1]].forEach(([c, ck, side]) => {
        const [x2, y2] = P[ck], h2 = Array.isArray(c) ? QH : LH;
        out.unshift(elbow(cx, cy + QH / 2, x2, y2 - h2 / 2, bus));
        labels.push(text(side ? x2 + 6 : x2 - 6, bus + 15, side ? 'no' : 'yes', { anchor: side ? 'start' : 'end', cls: 'k-tick' }));
        walk(c, ck, [...conds, COND[q][side]]);
      });
    };
    walk(DATA.tree, '', []);
    return [out, labels, rules];
  };

  const CD = DATA.code;
  const code = L => {
    const ph = L.phone, sl = L.slug;
    const T = mini(DATA.tree, ph ? 160 : 150, ph ? 44 : 48, { sx: 64, sy: 54, bw: 38, bh: 28, lf: 24 });
    const badge = (x, y, s, cls = 'l18-badge') => g({}, circle(x, y, 10, { cls }), text(x, y + 4.5, s, { cls: 'l18-num-c' }));
    const nodeBadge = n => badge(n.X - n.w / 2 - 14, n.Y, String(T.pre.indexOf(n) + 1));
    const bw = 64, bh = 32;
    const bx = i => (ph ? 17 + (i % 4) * 74 : 16 + i * 72);
    const by = i => (ph ? (i < 4 ? 392 : 480) : 270);
    const block = i => {
      const x = bx(i), y = by(i), end = i === CD.blocks.length - 1;
      return g({},
        end ? text(x + bw / 2, y - 8, 'end', { cls: 'k-tick' }) : badge(x + bw / 2, y - 16, String(i + 1)),
        rect(x, y, bw, bh, { cls: end ? 'l18-end' : 'l18-block', rx: 3 }),
        text(x + bw / 2, y + 21, CD.blocks[i], { cls: 'l18-num-c' }),
        text(x + bw / 2, y + bh + 18, end ? '' : CD.symbols[i], { cls: 'k-tick' }));
    };
    const lx = ph ? 16 : 352, ly = ph ? 262 : 48, c2 = ph ? 170 : 480;
    const legend = [
      text(lx, ly, `one block per symbol, ${CD.b} bits`, { anchor: 'start', cls: 'k-label' }),
      CD.legend.map(([name, bits], i) => {
        const x = i < 4 ? lx : c2, y = ly + 24 + (i % 4) * 22;
        return g({}, text(x, y, name, { anchor: 'start', cls: 'k-label' }), text(x + 66, y, bits, { anchor: 'start', cls: 'k-num' }));
      }),
    ];
    const totalY = ph ? 560 : 346;
    const steps = CD.blocks.map((_, i) => {
      const d = i + 0.2;
      const kids = i < T.pre.length ? [nodeBadge(T.pre[i]), block(i)]
        : [block(i), text(ph ? 160 : 584, totalY, `${CD.blocks.length} blocks × ${CD.b} bits = ${CD.bits} bits`, { anchor: ph ? 'middle' : 'end', cls: 'k-num' })];
      const what = i < T.pre.length ? `node ${i + 1} in preorder, ${CD.symbols[i]}, written as block ${CD.blocks[i]}` : `the end block ${CD.blocks[i]}: ${CD.bits} bits in all`;
      return step(i + 1, what, g({ anim: { k: 'in', d, len: 0.8 } }, kids));
    });
    return [
      text(ph ? 16 : 20, 22, 'yes child on the left', { anchor: 'start', cls: 'k-tick' }),
      T.svg, legend, steps,
    ];
  };

  const GD = DATA.gain;
  const Hf = a => (a <= 0 || a >= 1 ? 0 : -a * Math.log2(a) - (1 - a) * Math.log2(1 - a));
  const gains = L => {
    const ph = L.phone, sl = L.slug;
    const P = ph ? k.plot({ x: 46, y: 40, w: 250, h: 200, xs: [0, 1], ys: [0, 1.05] })
      : k.plot({ x: 60, y: 40, w: 300, h: 230, xs: [0, 1], ys: [0, 1.05] });
    const pt = (a, v) => circle(P.X(a), P.Y(v), 4.5, { cls: 'l18-pt' });
    const xt = [[0, '0', null], [GD.p0, '0.5', ['p', { sub: '0' }]], [GD.p, '0.75', ['p']], [GD.p1, '1', ['p', { sub: '1' }]]];
    const ticks = xt.map(([v, s, nm]) => g({},
      line(P.X(v), P.y1, P.X(v), P.y1 + 5, { cls: 'k-axis' }),
      text(P.X(v), P.y1 + 20, s, { cls: 'k-tick' }),
      nm ? rich(P.X(v), P.y1 + 37, nm, 'k-tick', 'middle') : ''));
    const gx = P.X(GD.p), gTop = P.Y(GD.info.at_p), gBot = P.Y(GD.info.chord);
    const lx = ph ? 24 : 396, ly = ph ? 330 : 60;
    const tx = ph ? 24 : 396, ty = ph ? 438 : 188;
    const gl = ph ? [P.x1, P.Y(0.97), 'end', P.X(0.8), P.Y(0.91)] : [P.X(0.79), P.Y(0.9), 'start', P.X(0.79) - 2, P.Y(0.9) + 4];
    return [
      line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }),
      line(P.x0, P.y0, P.x0, P.y1, { cls: 'k-axis' }),
      [[0, '0'], [0.5, '0.5'], [1, '1']].map(([v, s]) => text(P.x0 - 8, P.Y(v) + 4, s, { anchor: 'end', cls: 'k-tick' })),
      text(P.x0, P.y0 - 14, 'C(a)', { anchor: 'start', cls: 'k-tick' }),
      ticks,
      text(P.x1, P.y1 + (ph ? 62 : 56), 'a, the junk fraction of a leaf', { anchor: 'end', cls: 'k-tick' }),
      k.curve(P, a => 2 * a * (1 - a), { cls: 'k-curve-soft' }),
      k.curve(P, a => Math.min(a, 1 - a), { cls: 'l18-tent' }),
      k.curve(P, Hf, { cls: 'k-curve' }),
      line(P.X(GD.p0), P.Y(Hf(GD.p0)), P.X(GD.p1), P.Y(0), { cls: 'l18-chord' }),
      line(P.X(GD.p0), P.Y(0.5), P.X(GD.p1), P.Y(0), { cls: 'l18-chord' }),
      pt(GD.p0, 1), pt(GD.p0, 0.5), pt(GD.p1, 0),
      line(gx, gBot, gx, gTop, { cls: 'l18-gap' }),
      pt(GD.p, GD.err.at_p),
      line(gx + 3, gTop - 4, gl[3], gl[4], { cls: 'k-guide' }),
      text(gl[0], gl[1], `gain ${f3(GD.info.gain)}`, { anchor: gl[2], cls: 'k-num-accent' }),
      text(gx - 8, P.Y(GD.err.at_p) + 22, `gain ${k.fmt(GD.err.gain, 0)}`, { anchor: 'end', cls: 'k-num' }),
      k.legend(sl, lx, ly, [['k-curve', 'entropy'], ['k-curve-soft', 'Gini index'], ['l18-tent', 'training error']], { cols: 1, dy: 24 }),
      g({}, line(lx, ly + 71, lx + 24, ly + 71, { cls: 'l18-chord' }), circle(lx, ly + 71, 3.5, { cls: 'l18-pt' }), circle(lx + 24, ly + 71, 3.5, { cls: 'l18-pt' }),
        text(lx + 32, ly + 75, ph ? 'chord between the children' : 'chord', { anchor: 'start', cls: 'k-label' })),
      text(tx, ty, ph ? 'the F split at the U = 1 node' : 'F split, U = 1 node', { anchor: 'start', cls: 'k-label' }),
      rich(tx, ty + 20, ['q = 0.5, p', { sub: '1' }, ' = 1, p', { sub: '0' }, ' = 0.5'], 'k-num'),
      text(tx, ty + 48, `training error gain ${k.fmt(GD.err.gain, 0)}`, { anchor: 'start', cls: 'k-num' }),
      text(tx, ty + 68, `entropy gain ${f3(GD.info.gain)}`, { anchor: 'start', cls: 'k-num-accent' }),
    ];
  };

  const PR = DATA.prune, RT = PR.root;
  const prune = L => {
    const ph = L.phone, sl = L.slug;
    const now = RT.candidates.find(c => c.name === 'unchanged');
    const order = ['leaf 1', 'leaf 0', 'yes subtree', 'no subtree', 'unchanged'].map(n => RT.candidates.find(c => c.name === n));
    const best = Math.min(...RT.candidates.map(c => c.bound));
    const cw = ph ? 150 : 126, ch = ph ? 200 : 212;
    const cell = i => (ph ? [6 + (i % 2) * 158, 192 + Math.floor(i / 2) * (ch + 6)] : [210 + (i % 3) * 130, 6 + Math.floor(i / 3) * (ch + 6)]);
    const cand = (c, i) => {
      const [x, y] = cell(i), win = c.name === RT.winner;
      const m = typeof c.sub === 'number' ? null : mini(c.sub, x + cw / 2, y + 50, { sx: ph ? 28 : 30, sy: ph ? 28 : 30 });
      return g({},
        rect(x, y, cw, ch, { cls: win ? 'l18-win' : 'l18-cell', rx: 6 }),
        text(x + cw / 2, y + 22, c.name, { cls: 'k-name' }),
        text(x + cw / 2, y + 40, `n = ${c.nodes}`, { cls: 'k-tick' }),
        m ? m.svg : g({}, rect(x + cw / 2 - 9, y + 82, 18, 18, { cls: c.sub ? 'l18-leaf1' : 'l18-leaf0' }),
          text(x + cw / 2, y + 95.5, String(c.sub), { cls: c.sub ? 'l18-inv' : 'l18-num-c' })),
        rich(x + cw / 2, y + ch - 30, LS(c.LS), 'l18-num-c', 'middle'),
        text(x + cw / 2, y + ch - 11, `bound ${f3(c.bound)}`, { cls: win ? 'l18-num-c l18-bold' : 'l18-num-c' }));
    };
    const [nx, ny] = cell(5);
    const note = ph
      ? [text(nx + 8, ny + 26, 'smallest bound:', { anchor: 'start', cls: 'k-label' }),
        text(nx + 8, ny + 46, `unchanged, ${f3(best)}`, { anchor: 'start', cls: 'k-num' }),
        text(nx + 8, ny + 74, 'the walk ends', { anchor: 'start', cls: 'k-tick' }),
        text(nx + 8, ny + 92, `here: ${PR.pruned.nodes} nodes`, { anchor: 'start', cls: 'k-tick' })]
      : [text(nx + 4, ny + 26, 'smallest bound:', { anchor: 'start', cls: 'k-label' }),
        text(nx + 4, ny + 46, `unchanged, ${f3(best)}`, { anchor: 'start', cls: 'k-num' }),
        text(nx + 4, ny + 74, 'the root is the', { anchor: 'start', cls: 'k-tick' }),
        text(nx + 4, ny + 92, 'walk’s last stop:', { anchor: 'start', cls: 'k-tick' }),
        text(nx + 4, ny + 110, `${PR.pruned.nodes} nodes are left`, { anchor: 'start', cls: 'k-tick' })];
    const tcx = ph ? 214 : 96, ttop = ph ? 30 : 104;
    const T = mini(now.sub, tcx, ttop, { sx: 36, sy: ph ? 40 : 44, bw: 30, bh: 24, lf: 20 });
    const r = T.root;
    const ax = ph ? 300 : 186, aTop = ttop + 10, aBot = T.bottom;
    const head = ph
      ? [text(10, 26, 'the tree now', { anchor: 'start', cls: 'k-name' }),
        text(10, 48, `grown: ${PR.full.nodes} nodes`, { anchor: 'start', cls: 'k-tick' }),
        text(10, 66, `now: ${now.nodes} nodes`, { anchor: 'start', cls: 'k-tick' }),
        text(10, 92, 'walk order:', { anchor: 'start', cls: 'k-tick' }),
        text(10, 110, 'leaves first,', { anchor: 'start', cls: 'k-tick' }),
        text(10, 128, 'root last', { anchor: 'start', cls: 'k-tick' }),
        text(10, 158, 'yes on the left', { anchor: 'start', cls: 'k-tick' }),
        text(10, 174, `m = ${PR.m}, δ = ${PR.delta}`, { anchor: 'start', cls: 'k-tick' })]
      : [text(12, 26, 'the tree now', { anchor: 'start', cls: 'k-name' }),
        text(12, 48, `grown: ${PR.full.nodes} nodes`, { anchor: 'start', cls: 'k-tick' }),
        text(12, 66, `now: ${now.nodes} nodes`, { anchor: 'start', cls: 'k-tick' }),
        text(194, aBot + 30, 'walk order:', { anchor: 'end', cls: 'k-tick' }),
        text(194, aBot + 48, 'leaves first,', { anchor: 'end', cls: 'k-tick' }),
        text(194, aBot + 66, 'root last', { anchor: 'end', cls: 'k-tick' }),
        text(12, 400, 'yes child on the left', { anchor: 'start', cls: 'k-tick' }),
        text(12, 420, `m = ${PR.m}, δ = ${PR.delta}`, { anchor: 'start', cls: 'k-tick' })];
    return [
      head,
      T.svg,
      rect(r.X - r.w / 2 - 5, r.Y - r.h / 2 - 5, r.w + 10, r.h + 10, { cls: 'l18-j', rx: 6 }),
      text(r.X - r.w / 2 - 10, r.Y + 5, 'j', { anchor: 'end', cls: 'k-name-accent' }),
      arrow(sl, [[ax, aBot], [ax, aTop]], {}),
      order.map(cand),
      note,
    ];
  };

  const css = [
    '.k-fig .l18-sub { font-size: var(--text-fig); }',
    '.k-fig .l18-edge { stroke: var(--ink-soft); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l18-leafbox { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l18-leaf1 { fill: var(--ink); }',
    '.k-fig .l18-leaf0 { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l18-inv { font-family: var(--font-mono); font-size: var(--text-fig); fill: var(--paper); text-anchor: middle; font-weight: var(--weight-medium); }',
    '.k-fig .l18-num-c { font-family: var(--font-mono); font-size: var(--text-fig); fill: var(--ink); text-anchor: middle; font-variant-numeric: tabular-nums; }',
    '.k-fig .l18-bold { font-weight: var(--weight-bold); }',
    '.k-fig .l18-badge { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l18-block { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l18-end { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 4 3; }',
    '.k-fig .l18-tent { stroke: var(--ink); stroke-width: var(--line-mark); stroke-dasharray: 0 7; stroke-linecap: round; fill: none; }',
    '.k-fig .l18-chord { stroke: var(--ink-soft); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l18-pt { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l18-gap { stroke: var(--accent); stroke-width: var(--line-mark); }',
    '.k-fig .l18-j { fill: none; stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l18-cell { fill: none; stroke: var(--rule); stroke-width: var(--line-strong); }',
    '.k-fig .l18-win { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-strong); }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 18 · decision trees', css, body: (kk, L) => body(L),
  });

  const cands = RT.candidates.map(c => `${c.name}: ${c.nodes} nodes, empirical risk ${f3(c.LS)}, bound ${f3(c.bound)}`).join('; ');
  return [
    fig('tree', [336, 352], 'Three questions, four rules',
      'A tree drawn top down. The top question asks whether the sender is unknown. Its no branch ends in a box that says keep, with the rule "known: keep" under it. Its yes branch leads to the question "subject says FREE?", whose yes branch ends in junk, rule "unknown, FREE: junk", and whose no branch leads to "has a link?". That question ends in junk on yes, rule "unknown, no FREE, link: junk", and in keep on no, rule "unknown, no FREE, no link: keep". Junk boxes carry a filled square; keep boxes are plain.',
      'Each box at the bottom is reached by exactly one chain of answers, and that chain, read from the top, is the rule printed under it.',
      tree),
    fig('code', [356, 572], 'Twenty-four bits for seven nodes',
      `The seven-node tree with its nodes numbered in preorder: 1 U, 2 F, 3 leaf 1, 4 L, 5 leaf 1, 6 leaf 0, 7 leaf 0; the yes child is drawn on the left. A key lists the 3-bit block of each symbol: ${CD.legend.map(([n, b]) => `${n} ${b}`).join(', ')}. Below, the code as eight blocks in a row, ${CD.blocks.join(' ')}, each under the number of its node, the last one marked end. In motion, the blocks appear one at a time, each with its node's number in the tree. ${CD.blocks.length} blocks of ${CD.b} bits make ${CD.bits} bits.`,
      'The preorder visits the root, then the whole yes subtree, then the whole no subtree; each node becomes one block, and a final block marks the end.',
      code, CD.blocks.length),
    fig('gain-curves', [330, 540], 'The gain is the gap above the chord',
      `Three curves C(a) for a from 0 to 1: the entropy in bits, solid, peaking at 1; the Gini index, dashed, a parabola peaking at 0.5; the training error, dotted, a tent peaking at 0.5. Chords join the children's points at p0 = 0.5 and p1 = 1 for the F split at the U = 1 node, with q = 0.5, so the parent sits at p = 0.75. On the tent the chord runs along the curve itself, from (0.5, 0.5) to (1, 0): at 0.75 the curve and the chord are both 0.25, gain 0. On the entropy the chord runs from (0.5, 1) to (1, 0) and is 0.5 at 0.75, where the curve is ${f3(GD.info.at_p)}: the gap, marked, is the gain ${f3(GD.info.gain)}.`,
      `A gain is the curve at the parent's junk fraction minus the chord between the children's. On the tent the chord lies on the curve, so the gain is 0; the entropy bends above its chord by ${f3(GD.info.gain)}.`,
      gains),
    fig('prune', [442, 824], 'Five candidates at the root',
      `One pruning step on a tree grown by ID3 with information gain from ${PR.m} noisy labels of the lab's mail: ${PR.full.nodes} nodes grown. When the bottom-up walk reaches the root, everything below it has been pruned and ${now_nodes()} nodes are left: U, then F with a leaf 1, then L with leaf 1 and leaf 0, and leaf 0 on the no side of U. The root is marked as node j. Five candidates replace node j, each scored by the description-length bound of the whole tree with δ = ${PR.delta}: ${cands}. The unchanged tree has the smallest bound and is kept.`,
      'Each candidate is the whole tree with node j replaced, scored by its description-length bound; the walk keeps the smallest. Here no cut helps: a leaf is wrong too often, and lifting the yes subtree drops the sender question the junk rule needs.',
      prune),
  ];

  function now_nodes() { return RT.candidates.find(c => c.name === 'unchanged').nodes; }
};
