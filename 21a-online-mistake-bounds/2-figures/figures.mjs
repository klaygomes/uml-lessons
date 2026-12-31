export default k => {
  const { g, line, path, rect, text, step, arrow } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const span = p => (typeof p === 'string' ? esc(p)
    : p.sub ? `<tspan class="l21a-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
      : `<tspan class="l21a-sub" baseline-shift="super">${esc(p.sup)}</tspan>`);
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(span).join('')}</text>`;
  const len = parts => parts.reduce((s, p) => s + (typeof p === 'string' ? p.length : (p.sub || p.sup).length), 0);
  const plate = (x, y, parts, cls = 'k-label', anchor = 'middle') => {
    const w = len(parts) * 7.6 + 8;
    const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w + 4 : x - 4;
    return g({}, rect(left, y - 13, w, 18, { cls: 'k-mask' }), rich(x, y, parts, cls, anchor));
  };
  const node = (x, y, w, h, name, sub, cls = 'k-box') => g({},
    rect(x, y, w, h, { cls: 'k-mask-box', rx: 6 }), rect(x, y, w, h, { cls, rx: 6 }),
    rich(x + w / 2, y + h / 2 + (sub ? -3 : 5), name, 'k-name', 'middle'),
    sub ? rich(x + w / 2, y + h / 2 + 16, sub, 'k-tick', 'middle') : '');
  const xt = ['x', { sub: 't' }], pt = ['p', { sub: 't' }], yt = ['y', { sub: 't' }];

  const protocol = L => {
    const ph = L.phone, sl = L.slug;
    if (!ph) {
      const bw = 128, bh = 56, top = 64, bot = top + bh;
      const SX = 16, LX = 236, UX = 456;
      return [
        rich(16, 30, ['online: no 𝒟, the spammers choose every ', ...xt], 'k-label'),
        node(SX, top, bw, bh, ['spammers'], ['choose ', ...xt]),
        node(LX, top, bw, bh, ['online learner'], ['updates on ', ...yt]),
        node(UX, top, bw, bh, ['user'], ['junk or keep']),
        node(UX, 168, bw, 48, ['mistakes'], ['+1 if ', ...pt, ' ≠ ', ...yt], 'l21a-tally'),
        g({},
          arrow(sl, [[SX + bw, 82], [LX - 2, 82]]), plate((SX + bw + LX) / 2, 68, ['send ', ...xt])),
        g({},
          arrow(sl, [[LX + bw, 82], [UX - 2, 82]]), plate((LX + bw + UX) / 2, 68, ['predict ', ...pt])),
        g({},
          arrow(sl, [[UX, 106], [LX + bw + 2, 106]]), plate((LX + bw + UX) / 2, 126, ['reveal ', ...yt])),
        g({},
          arrow(sl, [[UX + bw / 2, bot], [UX + bw / 2, 166]])),
        step(1, 'the spammers see every past decision', g({ anim: { k: 'in', d: 0.4, len: 0.8 } },
          arrow(sl, [[LX + bw / 2, bot], [LX + bw / 2, 172], [SX + bw / 2, 172], [SX + bw / 2, bot + 2]], { tone: 'accent', cls: 'k-arrow l21a-watch' }),
          plate((SX + LX + bw) / 2, 194, ['they see every decision ', ...pt], 'k-num-accent'))),
        g({},
          line(16, 228, 584, 228, { cls: 'k-grid' }),
          text(16, 252, 'lessons 2 to 20: the whole sequence first, drawn from 𝒟', { anchor: 'start', cls: 'k-tick' }),
          node(16, 266, 128, 36, ['S ∼ 𝒟', { sup: 'm' }], null, 'l21a-ghost'),
          arrow(sl, [[144, 284], [234, 284]], { cls: 'k-arrow l21a-ghost-line' }),
          node(236, 266, 128, 36, ['learner'], null, 'l21a-ghost'),
          arrow(sl, [[364, 284], [454, 284]], { cls: 'k-arrow l21a-ghost-line' }),
          node(456, 266, 128, 36, ['h'], null, 'l21a-ghost')),
      ];
    }
    const bw = 128, bh = 52, x0 = 96, cx = 160;
    return [
      rich(16, 22, ['online: no 𝒟, the spammers'], 'k-label'),
      rich(16, 40, ['choose every ', ...xt], 'k-label'),
      node(x0, 60, bw, bh, ['spammers'], ['choose ', ...xt]),
      node(x0, 164, bw, bh, ['online learner'], ['updates on ', ...yt]),
      node(x0, 268, bw, bh, ['user'], ['junk or keep']),
      node(x0, 360, bw, 48, ['mistakes'], ['+1 if ', ...pt, ' ≠ ', ...yt], 'l21a-tally'),
      g({},
        arrow(sl, [[cx + 20, 112], [cx + 20, 162]]), plate(cx + 30, 142, ['send ', ...xt], 'k-label', 'start')),
      g({},
        arrow(sl, [[cx - 20, 216], [cx - 20, 266]]), plate(cx - 30, 246, ['predict ', ...pt], 'k-label', 'end')),
      g({},
        arrow(sl, [[cx + 20, 268], [cx + 20, 218]]), plate(cx + 30, 246, ['reveal ', ...yt], 'k-label', 'start')),
      g({},
        arrow(sl, [[cx, 320], [cx, 358]])),
      step(1, 'the spammers see every past decision', g({ anim: { k: 'in', d: 0.4, len: 0.8 } },
        arrow(sl, [[x0, 190], [44, 190], [44, 86], [x0 - 2, 86]], { tone: 'accent', cls: 'k-arrow l21a-watch' }),
        plate(54, 132, ['they see'], 'k-num-accent', 'start'),
        plate(54, 150, ['every ', ...pt], 'k-num-accent', 'start'))),
      g({},
        line(16, 428, 304, 428, { cls: 'k-grid' }),
        text(16, 452, 'lessons 2 to 20: the whole', { anchor: 'start', cls: 'k-tick' }),
        text(16, 470, 'sequence first, drawn from 𝒟', { anchor: 'start', cls: 'k-tick' }),
        node(16, 486, 80, 36, ['S ∼ 𝒟', { sup: 'm' }], null, 'l21a-ghost'),
        arrow(sl, [[96, 504], [118, 504]], { cls: 'k-arrow l21a-ghost-line' }),
        node(120, 486, 80, 36, ['learner'], null, 'l21a-ghost'),
        arrow(sl, [[200, 504], [222, 504]], { cls: 'k-arrow l21a-ghost-line' }),
        node(224, 486, 80, 36, ['h'], null, 'l21a-ghost')),
    ];
  };

  const CONS = [
    { msg: null, out: [], gone: [] },
    { msg: '1000', out: ['F'], gone: [] },
    { msg: '0100', out: ['L'], gone: ['F'] },
    { msg: '0010', out: ['U'], gone: ['F', 'L'] },
  ];
  const HALV = [
    { msg: null, out: [], gone: [] },
    { msg: '1100', out: ['F', 'L'], gone: [] },
    { msg: '0010', out: ['U'], gone: ['F', 'L'] },
  ];

  const versionSpace = L => {
    const ph = L.phone;
    const T = 26, gap = 6;
    const column = (x, y, name, sub, rows, last, tail, total, formula, d0) => {
      const tx = x + 118, cnt = x + (ph ? 286 : 268);
      const rowY = i => y + 78 + i * 42;
      const tiles = (r, i, isLast) => 'FLUN'.split('').map((n, j) => {
        const lx = tx + j * (T + gap), ly = rowY(i) - 18;
        if (r.gone.includes(n)) return rect(lx, ly, T, T, { cls: 'l21a-slot', rx: 4 });
        if (r.out.includes(n)) return g({}, rect(lx, ly, T, T, { cls: 'l21a-out', rx: 4 }),
          text(lx + T / 2, ly + 18, n, { cls: 'l21a-out-t' }), line(lx + 4, ly + T - 4, lx + T - 4, ly + 4, { cls: 'l21a-strike' }));
        const truth = isLast && n === 'N';
        return g({}, rect(lx, ly, T, T, { cls: truth ? 'k-box-ok' : 'k-box', rx: 4 }), text(lx + T / 2, ly + 18, n, { cls: truth ? 'k-name-ok' : 'k-name' }),
          truth ? text(lx + T / 2, ly + T + 16, 'truth', { cls: 'k-tick' }) : '');
      });
      const row = (r, i) => {
        const isLast = i === rows.length - 1;
        const alive = 4 - r.out.length - r.gone.length;
        return g({},
          r.msg ? k.cross(x + 8, rowY(i) - 4) : '',
          text(x + 22, rowY(i), r.msg ? `${r.msg}, keep` : 'start', { anchor: 'start', cls: 'k-num' }),
          tiles(r, i, isLast),
          text(cnt, rowY(i), String(alive), { anchor: 'end', cls: 'k-num' }));
      };
      const items = rows.map((r, i) => (i === 0 ? row(r, i)
        : step(d0 + i - 1, `${name}: round ${i}, message ${r.msg} is keep, a mistake; ${4 - r.out.length - r.gone.length} left`,
          g({ anim: { k: 'in', d: d0 + i - 1.8, len: 0.8 } }, row(r, i)))));
      return { items, y: rowY(rows.length - 1), head: [
        text(x, y + 6, name, { anchor: 'start', cls: 'k-name' }),
        text(x, y + 26, sub, { anchor: 'start', cls: 'k-tick' }),
        text(x + 22, y + 46, 'message', { anchor: 'start', cls: 'k-tick' }),
        text(tx, y + 46, 'survivors', { anchor: 'start', cls: 'k-tick' }),
        rich(cnt, y + 46, ['|V|'], 'k-tick', 'end'),
      ], tail, total, formula, x, cnt };
    };
    const C = column(ph ? 16 : 16, 20, 'Consistent', 'follows the first survivor', CONS, 3, 'rounds 4 to 6: no mistake', '3 mistakes', ['|ℋ| − 1 = 3'], 1);
    const Hv = column(ph ? 16 : 316, ph ? 330 : 20, 'Halving', 'lets the survivors vote', HALV, 2, 'rounds 3 to 6: no mistake', '2 mistakes', ['log', { sub: '2' }, ' |ℋ| = 2'], 1);
    const tail = (c, s, stepN, extra) => {
      const ty = c.y + 46;
      return step(stepN, `${c.total}, the bound`, g({ anim: { k: 'in', d: stepN - 0.8, len: 0.8 } },
        text(c.x + 22, ty, c.tail, { anchor: 'start', cls: 'k-tick' }),
        line(c.x, ty + 14, c.cnt, ty + 14, { cls: 'k-grid' }),
        text(c.x + 22, ty + 36, c.total, { anchor: 'start', cls: 'k-num-accent' }),
        rich(c.cnt, ty + 36, ['bound ', ...c.formula], 'k-num', 'end')));
    };
    return [
      C.head, Hv.head, C.items, Hv.items,
      tail(C, null, 4), tail(Hv, null, 4),
    ];
  };

  const shatteredTree = L => {
    const ph = L.phone, sl = L.slug;
    const P = ph
      ? { root: [160, 40], l: [84, 140], r: [236, 140], leaves: [44, 124, 196, 276], ly: 244, bw: 64, lw: 56 }
      : { root: [300, 40], l: [170, 140], r: [430, 140], leaves: [100, 240, 360, 500], ly: 244, bw: 72, lw: 64 };
    const bh = 32;
    const msg = ([x, y], s) => g({}, rect(x - P.bw / 2, y - bh / 2, P.bw, bh, { cls: 'k-mask-box', rx: 6 }),
      rect(x - P.bw / 2, y - bh / 2, P.bw, bh, { cls: 'k-box', rx: 6 }), text(x, y + 5, s, { cls: 'k-name' }));
    const leaf = (x, n, ys) => g({},
      rect(x - P.lw / 2, P.ly - 14, P.lw, 28, { cls: 'l21a-leaf', rx: 14 }),
      rich(x, P.ly + 5, ['h', { sub: n }], 'k-name', 'middle'),
      text(x, P.ly + 34, ph ? ys : `labels ${ys}`, { cls: 'k-tick' }));
    const elbow = ([x1, y1], [x2, y2], h2) => {
      const bus = (y1 + bh / 2 + y2 - h2 / 2) / 2;
      return path(`M${r2(x1)} ${r2(y1 + bh / 2)}L${r2(x1)} ${r2(bus)}L${r2(x2)} ${r2(bus)}L${r2(x2)} ${r2(y2 - h2 / 2)}`, { cls: 'l21a-edge' });
    };
    const edgeLabel = ([x2, y2], h2, side, s) => {
      const yy = y2 - h2 / 2 - 12;
      return plate(side ? x2 + 10 : x2 - 10, yy, [s], 'k-tick', side ? 'start' : 'end');
    };
    const [L0, L1, L2, L3] = P.leaves.map(x => [x, P.ly]);
    const note = ph
      ? [text(16, 316, 'left after label 0, right after 1', { anchor: 'start', cls: 'k-tick' }),
        text(16, 336, 'each of the four label paths', { anchor: 'start', cls: 'k-label' }),
        text(16, 354, 'ends at exactly one hypothesis', { anchor: 'start', cls: 'k-label' })]
      : [text(16, 316, 'left after label 0, right after label 1', { anchor: 'start', cls: 'k-tick' }),
        text(16, 336, 'each of the four label paths ends at exactly one hypothesis', { anchor: 'start', cls: 'k-label' })];
    return [
      elbow(P.root, P.l, bh), elbow(P.root, P.r, bh),
      elbow(P.l, L0, 28), elbow(P.l, L1, 28), elbow(P.r, L2, 28), elbow(P.r, L3, 28),
      msg(P.root, '1100'), msg(P.l, '0010'), msg(P.r, '1000'),
      [[P.l, bh, 0], [P.r, bh, 1], [L0, 28, 0], [L1, 28, 1], [L2, 28, 0], [L3, 28, 1]].map(([at, h2, y]) => edgeLabel(at, h2, y, ph ? String(y) : `y = ${y}`)),
      ph ? '' : [
        rich(P.root[0] + P.bw / 2 + 12, P.root[1] - 2, ['h', { sub: 'F' }, ', h', { sub: 'L' }, ' say junk'], 'k-tick'),
        rich(P.root[0] + P.bw / 2 + 12, P.root[1] + 16, ['h', { sub: 'U' }, ', h', { sub: 'N' }, ' say keep'], 'k-tick'),
        rich(P.l[0] - P.bw / 2 - 12, P.l[1] + 5, ['h', { sub: 'U' }, ', h', { sub: 'N' }, ' left'], 'k-tick', 'end'),
        rich(P.r[0] + P.bw / 2 + 12, P.r[1] + 5, ['h', { sub: 'F' }, ', h', { sub: 'L' }, ' left'], 'k-tick'),
      ],
      leaf(L0[0], 'N', '0, 0'), leaf(L1[0], 'U', '0, 1'), leaf(L2[0], 'L', '1, 0'), leaf(L3[0], 'F', '1, 1'),
      note,
    ];
  };

  const glue = L => {
    const ph = L.phone;
    const P = ph ? { cx: 160, lx: 80, rx: 240, hw: 66 } : { cx: 300, lx: 170, rx: 430, hw: 100 };
    const ry = 34, ty = 100, by = 214;
    const tri = x => path(`M${x} ${ty}L${x - P.hw} ${by}L${x + P.hw} ${by}Z`, { cls: 'l21a-leaf' });
    const side = (x, a, b) => g({}, tri(x), text(x, by - 36, a, { cls: 'k-name' }), text(x, by - 14, b, { cls: 'k-tick' }));
    return [
      path(`M${P.cx} ${ry + 16}L${P.cx} ${ry + 40}L${P.lx} ${ry + 40}L${P.lx} ${ty}`, { cls: 'l21a-edge' }),
      path(`M${P.cx} ${ry + 16}L${P.cx} ${ry + 40}L${P.rx} ${ry + 40}L${P.rx} ${ty}`, { cls: 'l21a-edge' }),
      rect(P.cx - 56, ry - 16, 112, 32, { cls: 'k-box-ok', rx: 6 }), text(P.cx, ry + 5, 'message x', { cls: 'k-name' }),
      plate(P.lx - 10, ty - 8, ['keep'], 'k-tick', 'end'), plate(P.rx + 10, ty - 8, ['junk'], 'k-tick', 'start'),
      side(P.lx, 'depth d', 'rules: keep'), side(P.rx, 'depth d', 'rules: junk'),
      line(P.lx - P.hw, by + 20, P.rx + P.hw, by + 20, { cls: 'k-grid' }),
      text(P.cx, by + 44, 'together: depth d + 1', { cls: 'k-num-accent' }),
    ];
  };

  const css = [
    '.k-fig .l21a-sub { font-size: var(--text-fig); }',
    '.k-fig .l21a-tally { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l21a-watch { stroke: var(--accent); stroke-dasharray: 5 4; }',
    '.k-fig .l21a-ghost { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-hair); stroke-dasharray: 4 3; }',
    '.k-fig .l21a-ghost-line { stroke-width: var(--line-hair); }',
    '.k-fig .l21a-slot { fill: none; stroke: var(--rule); stroke-width: var(--line-hair); stroke-dasharray: 3 3; }',
    '.k-fig .l21a-out { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-hair); stroke-dasharray: 3 2; }',
    '.k-fig .l21a-out-t { font-family: var(--font-ui); font-weight: var(--weight-bold); font-size: var(--text-fig-name); fill: var(--ink-soft); }',
    '.k-fig .l21a-strike { stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l21a-edge { stroke: var(--ink-soft); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l21a-leaf { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 21a · online mistake bounds', css, body: (kk, L) => body(L),
  });

  return [
    fig('glue', [276, 276], 'Two deep trees make a deeper one',
      'A message x at the top, with two branches. After the label keep hangs a triangle standing for a tree of depth d, shattered by the rules that say keep on x. After the label junk hangs another tree of depth d, shattered by the rules that say junk on x. Together they form a shattered tree of depth d plus 1.',
      'If both sides of a message could each carry a tree of depth d, the class before the split carries one of depth d + 1.',
      glue),
    fig('protocol', [312, 532], 'One round of online learning',
      'A system picture. Three boxes in a row: the spammers, who choose each message x t; the online learner, which is the filter; and the user, who says junk or keep. Arrows show one round: the spammers send x t to the learner, the learner announces its prediction p t to the user, and the user reveals the label y t back to the learner, which updates. Below the user, a tally box adds one mistake whenever p t differs from y t. A dashed arrow runs from the learner back to the spammers, labelled: they see every decision p t. A note says there is no distribution D here. Underneath, in faint dashed boxes for contrast, the batch setting of lessons 2 to 20: S drawn from D to the m, then the learner, then h. In motion, the arrows appear in the order of the round, then the dashed arrow, then the batch contrast.',
      'One round: a message arrives, the filter predicts, the user reveals the label, and the filter updates. The spammers see every prediction before they choose the next message, and nothing has to be drawn from a fixed distribution.',
      protocol, 1),
    fig('version-space', [334, 640], 'One survivor or a vote',
      'Two columns. Left, Consistent, which follows the first survivor. It starts with the four hypotheses F, L, U, N. Round 1, message 1000 is keep: a mistake, F is struck out, 3 left. Round 2, 0100 is keep: a mistake, L struck, 2 left. Round 3, 0010 is keep: a mistake, U struck, 1 left, N, the truth. Rounds 4 to 6 have no mistake. Total 3 mistakes, against the bound |H| minus 1 equals 3. Right, Halving, which lets the survivors vote. Round 1, 1100 is keep: a mistake, F and L struck, 2 left. Round 2, 0010 is keep: a mistake, U struck, 1 left, N. Rounds 3 to 6 have no mistake. Total 2 mistakes, against the bound log base 2 of |H| equals 2. In motion, the rows appear round by round, both columns together, then the totals.',
      'Each mistake removes the hypotheses that predicted wrong. Consistent loses one per mistake, so the count goes 4, 3, 2, 1; a mistake by Halving removes the side it followed, at least half, so it goes 4, 2, 1.',
      versionSpace, 4),
    fig('shattered-tree', [352, 370], 'A depth-2 plan for four hypotheses',
      'A binary tree of messages. The root holds 1100, on which h F and h L say junk and h U and h N say keep. After label 0 the plan goes left to 0010, with h U and h N left; after label 1 it goes right to 1000, with h F and h L left. Under 0010, label 0 leads to h N and label 1 to h U. Under 1000, label 0 leads to h L and label 1 to h F. Each of the four label paths, 0 0, 0 1, 1 0 and 1 1, ends at exactly one hypothesis.',
      'Whichever labels the adversary announces on the two rounds, one hypothesis agrees with both, so it can say the opposite of every prediction twice and stay honest.',
      shatteredTree),
  ];
};
