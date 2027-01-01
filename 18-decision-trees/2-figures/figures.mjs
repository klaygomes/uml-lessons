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
        const lines = ph ? conds.map((c, i) => (i < conds.length - 1 ? `${c},` : `${c}: ${word}`))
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

  const said = name => {
    if (/^leaf/.test(name)) return `leaf ${name.slice(-1)}`;
    if (/^yes/.test(name)) return 'yes subtree';
    if (/^no/.test(name)) return 'no subtree';
    if (/^unchanged/.test(name)) return 'unchanged';
    return /^end/.test(name) ? 'end' : name;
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
        text(x + bw / 2, y + bh + 18, end ? '' : said(CD.symbols[i]), { cls: 'k-tick' }));
    };
    const lx = ph ? 16 : 352, ly = ph ? 262 : 48, c2 = ph ? 170 : 480;
    const legend = [
      text(lx, ly, `one block per symbol, ${CD.b} bits`, { anchor: 'start', cls: 'k-label' }),
      CD.legend.map(([name, bits], i) => {
        const x = i < 4 ? lx : c2, y = ly + 24 + (i % 4) * 22;
        return g({}, text(x, y, said(name), { anchor: 'start', cls: 'k-label' }), text(x + 66, y, bits, { anchor: 'start', cls: 'k-num' }));
      }),
    ];
    const totalY = ph ? 560 : 346;
    const steps = CD.blocks.map((_, i) => {
      const d = i + 0.2;
      const kids = i < T.pre.length ? [nodeBadge(T.pre[i]), block(i)]
        : [block(i), text(ph ? 160 : 584, totalY, `${CD.blocks.length} blocks × ${CD.b} bits = ${CD.bits} bits`, { anchor: ph ? 'middle' : 'end', cls: 'k-num' })];
      const what = i < T.pre.length ? `node ${i + 1} in preorder, ${said(CD.symbols[i])}, written as block ${CD.blocks[i]}` : `the end block ${CD.blocks[i]}: ${CD.bits} bits in all`;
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
    const ph = L.phone;
    const P = ph ? k.plot({ x: 30, y: 40, w: 272, h: 230, xs: [0, 1], ys: [0, 1.08] })
      : k.plot({ x: 80, y: 36, w: 440, h: 240, xs: [0, 1], ys: [0, 1.08] });
    const pt = (a, v) => circle(P.X(a), P.Y(v), 4.5, { cls: 'l18-pt' });
    const gx = P.X(GD.p), gTop = P.Y(GD.info.at_p), gBot = P.Y(GD.info.chord);
    const ticks = [[0, '0'], [GD.p0, '0.5'], [GD.p, '0.75'], [GD.p1, '1']].map(([v, s]) => g({},
      line(P.X(v), P.y1, P.X(v), P.y1 + 5, { cls: 'k-axis' }), text(P.X(v), P.y1 + 20, s, { cls: 'k-tick' })));
    return [
      line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }),
      line(P.x0, P.y0, P.x0, P.y1, { cls: 'k-axis' }),
      [[0, '0'], [0.5, '0.5'], [1, '1']].map(([v, s]) => text(P.x0 - 7, P.Y(v) + 4, s, { anchor: 'end', cls: 'k-tick' })),
      ticks,
      text(P.x1, P.y1 + 42, 'share of junk in a leaf', { anchor: 'end', cls: 'k-tick' }),
      k.curve(P, a => Math.min(a, 1 - a), { cls: 'l18-tent' }),
      k.curve(P, Hf, { cls: 'k-curve' }),
      line(P.X(GD.p0), P.Y(Hf(GD.p0)), P.X(GD.p1), P.Y(0), { cls: 'l18-chord' }),
      line(P.X(GD.p0), P.Y(0.5), P.X(GD.p1), P.Y(0), { cls: 'l18-chord' }),
      pt(GD.p0, 1), pt(GD.p0, 0.5), pt(GD.p1, 0),
      line(gx, gBot, gx, gTop, { cls: 'l18-gap' }),
      pt(GD.p, GD.err.at_p),
      text(P.X(0.2), P.Y(0.93), 'entropy', { anchor: 'end', cls: 'k-label' }),
      text(P.X(ph ? 0.35 : 0.3), P.Y(ph ? 0.06 : 0.11), 'training error', { anchor: ph ? 'middle' : 'start', cls: 'k-label' }),
      text(gx + 14, gTop - 8, `gain ${f3(GD.info.gain)}`, { anchor: 'start', cls: 'k-num-accent' }),
      text(gx - (ph ? 2 : 10), P.Y(GD.err.at_p) + (ph ? 28 : 18), 'gain 0', { anchor: 'end', cls: 'k-num' }),
      text(P.X(GD.p0), P.Y(1.08) + 2, 'straight lines: chords', { anchor: ph ? 'middle' : 'start', cls: 'k-tick' }),
    ];
  };

  const squares = (cx, y, junk, total, size = 14) => Array.from({ length: total }, (_, i) => {
    const x = cx - (total * (size + 3) - 3) / 2 + i * (size + 3);
    return rect(x, y, size, size, { cls: i < junk ? 'l18-leaf1' : 'l18-leaf0' });
  });
  const split = L => {
    const ph = L.phone;
    const panel = (ox, oy, q, yes, no) => {
      const cx = ox + 140;
      const child = (x, lab, junk) => [
        text(x, oy + 108, lab, { cls: 'k-tick' }),
        squares(x, oy + 118, junk, 4),
        text(x, oy + 152, `${junk} junk of 4`, { cls: 'k-label' }),
        text(x, oy + 172, `misses ${Math.min(junk, 4 - junk)}`, { cls: Math.min(junk, 4 - junk) ? 'k-num' : 'k-num-accent' }),
      ];
      return g({},
        text(cx, oy + 14, q, { cls: 'k-name' }),
        squares(cx, oy + 26, 6, 8),
        text(cx, oy + 58, '6 junk of 8, misses 2', { cls: 'k-tick' }),
        elbow(cx, oy + 68, cx - 68, oy + 92, oy + 80),
        elbow(cx, oy + 68, cx + 68, oy + 92, oy + 80),
        child(cx - 68, 'yes', yes), child(cx + 68, 'no', no),
        text(cx, oy + 204, 'still 2 mistakes: gain 0', { cls: 'k-label' }));
    };
    return ph
      ? [panel(20, 6, 'ask: says FREE?', 4, 2), line(30, 236, 290, 236, { cls: 'k-guide' }), panel(20, 248, 'ask: sent at night?', 3, 3)]
      : [panel(10, 6, 'ask: says FREE?', 4, 2), line(300, 16, 300, 206, { cls: 'k-guide' }), panel(310, 6, 'ask: sent at night?', 3, 3)];
  };

  const PR = DATA.prune, RT = PR.root;
  const prune = L => {
    const ph = L.phone, sl = L.slug;
    const now = RT.candidates[0];
    const order = [1, 2, 3, 4, 0].map(i => RT.candidates[i]);
    const best = Math.min(...RT.candidates.map(c => c.bound));
    const cw = ph ? 150 : 126, ch = ph ? 200 : 212;
    const cell = i => (ph ? [6 + (i % 2) * 158, 192 + Math.floor(i / 2) * (ch + 6)] : [210 + (i % 3) * 130, 6 + Math.floor(i / 3) * (ch + 6)]);
    const cand = (c, i) => {
      const [x, y] = cell(i), win = c.name === RT.winner;
      const m = typeof c.sub === 'number' ? null : mini(c.sub, x + cw / 2, y + 50, { sx: ph ? 28 : 30, sy: ph ? 28 : 30 });
      return g({},
        rect(x, y, cw, ch, { cls: win ? 'l18-win' : 'l18-cell', rx: 6 }),
        text(x + cw / 2, y + 22, said(c.name), { cls: 'k-name' }),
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

  const fig = (name, size, title, desc, caption, body, steps = 0, notes) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 18 · decision trees', css, ...(notes ? { notes } : {}), body: (kk, L) => body(L),
  });

  const cands = RT.candidates.map(c => `${said(c.name)}: ${c.nodes} nodes, empirical risk ${f3(c.LS)}, bound ${f3(c.bound)}`).join('; ');
  return [
    fig('tree', [336, 352], 'Three questions, four rules',
      'A tree drawn top down. The top question asks whether the sender is unknown. Its no branch ends in a box that says keep, with the rule "known: keep" under it. Its yes branch leads to the question "subject says FREE?", whose yes branch ends in junk, rule "unknown, FREE: junk", and whose no branch leads to "has a link?". That question ends in junk on yes, rule "unknown, no FREE, link: junk", and in keep on no, rule "unknown, no FREE, no link: keep". Junk boxes carry a filled square; keep boxes are plain.',
      'Each box at the bottom is reached by exactly one chain of answers, and that chain, read from the top, is the rule printed under it.',
      tree),
    fig('code', [356, 572], 'Twenty-four bits for seven nodes',
      `The seven-node tree with its nodes numbered in preorder: 1 U, 2 F, 3 leaf 1, 4 L, 5 leaf 1, 6 leaf 0, 7 leaf 0; the yes child is drawn on the left. A key lists the 3-bit block of each symbol: ${CD.legend.map(([n, b]) => `${said(n)} ${b}`).join(', ')}. Below, the code as eight blocks in a row, ${CD.blocks.join(' ')}, each under the number of its node, the last one marked end. In motion, the blocks appear one at a time, each with its node's number in the tree. ${CD.blocks.length} blocks of ${CD.b} bits make ${CD.bits} bits.`,
      'The preorder visits the root, then the whole yes subtree, then the whole no subtree; each node becomes one block, and a final block marks the end.',
      code, CD.blocks.length,
      ['The root asks about U.', 'Its whole yes side comes next, starting with F.', 'F’s yes side is a leaf that says 1.', 'F’s no side asks about L.', 'L’s yes side: a leaf, 1.', 'L’s no side: a leaf, 0.', 'Last, the root’s own no side: a leaf, 0.', `One end block, and that’s ${CD.bits} bits.`]),
    fig('split', [224, 462], 'Two splits, the same count of mistakes',
      'The unknown-sender leaf holds 8 messages, 6 of them junk, and a leaf that says junk misses 2. Asking "says FREE?" gives a yes side with 4 junk of 4, missing 0, and a no side with 2 junk of 4, missing 2. Asking "sent at night?" gives two sides with 3 junk of 4, each missing 1. Both splits leave 2 mistakes, so both have a training-error gain of 0.',
      'Filled squares are junk. FREE cleans out a whole side and night changes nothing, yet both leave two mistakes.',
      split),
    fig('gain-curves', [330, 330], 'The gain is the gap above the chord',
      `Two curves over the share of junk in a leaf, from 0 to 1: the entropy, a solid dome peaking at 1, and the training error, a dotted tent peaking at 0.5. A straight chord joins the two children of the FREE split, at 0.5 and 1; the parent sits between them at 0.75. On the tent the chord runs along the curve, so the gain is 0. On the entropy the chord passes at ${f3(GD.info.chord)} under the curve at ${f3(GD.info.at_p)}: the marked gap is the gain ${f3(GD.info.gain)}.`,
      `The FREE split again. At 0.75, go from the chord up to the curve: for training error there is no room between them, for entropy there is ${f3(GD.info.gain)}.`,
      gains),
    fig('prune', [442, 824], 'Five candidates at the root',
      `One pruning step on a tree grown by ID3 with information gain from ${PR.m} noisy labels of the lab's mail: ${PR.full.nodes} nodes grown. When the bottom-up walk reaches the root, everything below it has been pruned and ${now_nodes()} nodes are left: U, then F with a leaf 1, then L with leaf 1 and leaf 0, and leaf 0 on the no side of U. The root is marked as node j. Five candidates replace node j, each scored by the description-length bound of the whole tree with δ = ${PR.delta}: ${cands}. The unchanged tree has the smallest bound and is kept.`,
      'Each candidate is the whole tree with node j replaced, scored by its description-length bound; the walk keeps the smallest. Here no cut helps: a leaf is wrong too often, and lifting the yes subtree drops the sender question the junk rule needs.',
      prune),
  ];

  function now_nodes() { return RT.candidates.find(c => c.name === 'unchanged').nodes; }
};
