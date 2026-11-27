export default k => {
  const { g, line, path, rect, circle, text, arrow, step, check, cross } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(p => (typeof p === 'string' ? esc(p)
      : p.sub ? `<tspan class="l7b-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
        : `<tspan class="l7b-sub" baseline-shift="super">${esc(p.sup)}</tspan>`)).join('')}</text>`;
  const H = 'ℋ', D = '𝒟';
  const fade = (d, len = 0.8) => ({ k: 'in', d, len });

  const LEVEL = 44;
  const isPrefixOf = (a, b) => a !== b && b.startsWith(a);

  const panel = (o, sl) => {
    const { x0, w, y0, depth, codes, title, set, leftLabel = [], quietLeaves = false } = o;
    const nodeX = (d, j) => x0 + (j + 0.5) * w / 2 ** d;
    const nodeY = d => y0 + d * LEVEL;
    const name = (d, j) => (d ? j.toString(2).padStart(d, '0') : '');
    const isCode = s => codes.includes(s);
    const under = s => !isCode(s) && codes.some(c => isPrefixOf(c, s));
    const edges = [], nodes = [], labels = [];
    for (let d = 0; d <= depth; d++) {
      for (let j = 0; j < 2 ** d; j++) {
        const s = name(d, j), x = nodeX(d, j), y = nodeY(d);
        if (d < depth) {
          const lx = nodeX(d + 1, 2 * j), rx = nodeX(d + 1, 2 * j + 1), cy = nodeY(d + 1), ym = y + LEVEL / 2;
          const kids = [[lx, name(d + 1, 2 * j)], [rx, name(d + 1, 2 * j + 1)]];
          const faintKid = kids.map(([, c]) => under(c));
          edges.push(line(x, y, x, ym, { cls: under(s) ? 'l7b-edge-faint' : 'l7b-edge' }));
          kids.forEach(([cx], i) => edges.push(path(`M${r2(x)} ${r2(ym)}L${r2(cx)} ${r2(ym)}L${r2(cx)} ${r2(cy)}`, { cls: faintKid[i] ? 'l7b-edge-faint' : 'l7b-edge' })));
        }
        if (isCode(s)) {
          nodes.push(circle(x, y, 5.5, { cls: 'l7b-code' }));
          if (!(quietLeaves && d === depth)) labels.push(leftLabel.includes(s) ? text(x - 9, y - 6, s, { anchor: 'end', cls: 'k-num' }) : text(x + 9, y - 6, s, { anchor: 'start', cls: 'k-num' }));
        } else if (under(s)) {
          nodes.push(circle(x, y, 3, { cls: 'l7b-node-faint' }));
        } else {
          nodes.push(circle(x, y, 4, { cls: 'l7b-node' }));
          if (d) labels.push(text(x + 9, y - 6, s, { anchor: 'start', cls: 'k-tick' }));
        }
      }
    }
    return {
      span: c => {
        const d = c.length, j = parseInt(c, 2), cw = w / 2 ** d;
        return { x: x0 + j * cw, w: cw, top: nodeY(d) - 14, mid: x0 + (j + 0.5) * cw };
      },
      title: [text(x0, y0 - 36, title, { anchor: 'start', cls: 'k-name' }), text(x0, y0 - 18, set, { anchor: 'start', cls: 'k-num' })],
      tree: [edges, nodes, labels],
      ticks: (y, ny, marks) => [line(x0, y, x0 + w, y, { cls: 'k-axis' }), marks.map(([v, s]) => {
        const x = x0 + v * w;
        return g({}, line(x, y, x, y + 5, { cls: 'k-axis' }),
          text(x, ny, s, { anchor: v === 0 ? 'start' : v === 1 ? 'end' : 'middle', cls: 'k-tick' }));
      })],
    };
  };

  const kraftTree = L => {
    const ph = L.phone, sl = L.slug;
    const lw = ph ? 288 : 352;
    const left = panel({ x0: 16, w: lw, y0: 82, depth: 3, codes: ['0', '10', '110', '111'], title: 'prefix-free', set: '0, 10, 110, 111', quietLeaves: ph }, sl);
    const dy = ph ? 356 : 0;
    const rx0 = ph ? 16 : 400, rw = ph ? 288 : 184;
    const right = panel({ x0: rx0, w: rw, y0: 82 + dy, depth: 2, codes: ['0', '01', '1'], title: 'not prefix-free', set: '0, 01, 1', leftLabel: ['01'] }, sl);
    const barY = 234, barH = 22;
    const stretch = (P, c, y, at) => {
      const s = P.span(c);
      return g({}, rect(s.x + 2, y, s.w - 4, barH, { cls: 'l7b-stretch' }), text(at ?? s.mid, y + 16, c, { cls: 'k-num' }));
    };
    const column = (P, c, bottom) => {
      const s = P.span(c);
      return rect(s.x + 2, s.top, s.w - 4, bottom - s.top, { cls: 'k-fill' });
    };
    const leftCodes = [['0', '1/2'], ['10', '1/4'], ['110', '1/8'], ['111', '1/8']];
    const owns = ([c, wd]) => g({}, column(left, c, barY), stretch(left, c, barY), text(left.span(c).mid, barY + barH + 40, wd, { cls: 'k-num' }));
    const rA = barY + dy, rB = rA + barH + 4;
    const clash = right.span('01');
    const leftNote = 'each codeword owns its own stretch';
    return [
      left.title,
      step(1, 'codeword 0 owns the toss sequences that start with 0: the first half of the line, width 1/2', g({ anim: fade(0.2) }, owns(leftCodes[0]))),
      step(2, 'codeword 10 owns the stretch from 0.5 to 0.75, width 1/4', g({ anim: fade(1.1) }, owns(leftCodes[1]))),
      step(3, 'codewords 110 and 111 own the last two eighths', g({ anim: fade(2) }, owns(leftCodes[2]), owns(leftCodes[3]))),
      left.tree,
      text(16 + lw, 46, ph ? '0 left, 1 right' : 'one level per toss: 0 left, 1 right', { anchor: 'end', cls: 'k-label' }),
      left.ticks(barY + barH, barY + barH + 19, [[0, '0'], [0.5, '0.5'], [0.75, '0.75'], [1, '1']]),
      text(16, barY + 88, leftNote, { anchor: 'start', cls: 'k-label' }),
      step(4, 'the stretches never overlap and fill the line: one half plus one quarter plus one eighth plus one eighth is 1',
        g({ anim: fade(2.9) }, text(16, barY + 110, '1/2 + 1/4 + 1/8 + 1/8 = 1', { anchor: 'start', cls: 'k-num' }))),
      step(5, 'a set that is not prefix-free: 0, 01 and 1', g({ anim: fade(3.8) },
        right.title,
        column(right, '0', rA), column(right, '1', rA),
        right.tree,
        stretch(right, '0', rA, rx0 + rw / 8), stretch(right, '1', rA), stretch(right, '01', rB),
        right.ticks(rB + barH, rB + barH + 19, [[0, '0'], [0.25, '0.25'], [0.5, '0.5'], [1, '1']]))),
      step(6, '0 is a prefix of 01, so their stretches overlap, and the sum is 1.25, more than the whole line',
        g({ anim: fade(4.8) },
          rect(clash.x - 1, rA - 4, clash.w + 2, rB + barH + 8 - rA, { cls: 'l7b-clash', rx: 4 }),
          text(rx0, barY + 88 + dy, '0 and 01 share a stretch', { anchor: 'start', cls: 'k-num-accent' }),
          text(rx0, barY + 110 + dy, '1/2 + 1/4 + 1/2 = 1.25', { anchor: 'start', cls: 'k-num-accent' }))),
    ];
  };

  const CODE = '100001010011011100';
  const KIND = 'f' + 'x'.repeat(9) + 'l' + 'f' + 'xxx' + 'l' + 'f' + 'l';
  const SRM = [['class', 58.085, 'l7b-seg-class'], ['weight', 6.489, 'l7b-seg-weight'], ['budget', 2.996, 'l7b-seg-budget']];
  const MDL = [['bits', 18, 'l7b-seg-bits'], ['budget', 3.689, 'l7b-seg-budget']];
  const F_SRM = [['class', 10.14, 'l7b-seg-class'], ['weight', 3.717, 'l7b-seg-weight'], ['budget', 2.996, 'l7b-seg-budget']];
  const F_MDL = [['bits', 29, 'l7b-seg-bits'], ['budget', 3.689, 'l7b-seg-budget']];

  const twoPrices = L => {
    const ph = L.phone;
    const x0 = 16;
    const colW = ph ? 288 : 276;
    const lx = x0, rx = ph ? x0 : 308;
    const ry = ph ? 164 : 0;
    const cell = 15, cy = 116 + ry;
    const bitCls = { f: 'l7b-bit-flag', x: 'l7b-bit-feature', l: 'l7b-bit-label' };
    const bitTxt = { f: 'k-num', x: 'k-num', l: 'l7b-on-ink' };
    const groups = [[0, 11, 'test 1'], [11, 16, 'test 2'], [16, 18, 'end']];
    const boxY = ph ? 104 : 92, boxH = 92;
    const cols = ph ? 23 : 22;
    const dots = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < cols; c++) {
      const yours = r === 1 && c === cols - 5;
      dots.push(circle(lx + 14 + c * 12, boxY + 52 + r * 12, yours ? 3.5 : 1.6, { cls: yours ? 'l7b-yours' : 'l7b-crowd' }));
    }
    const chartTop = ph ? 392 : 236;
    const bx = ph ? 80 : 96, scale = ph ? 2 : 5.43;
    const gx = ph ? 228 : 488;
    const bar = (segs, y, h) => {
      let x = bx;
      return segs.map(([, v, cls]) => { const r = rect(x, y, v * scale, h, { cls }); x += v * scale; return r; });
    };
    const zero = (y, h) => line(bx, y - 4, bx, y + h + 4, { cls: 'k-axis' });
    const total = segs => segs.reduce((s, [, v]) => s + v, 0);
    const b1 = chartTop + 14;
    const t1 = ph ? [['class 58.085 + weight 6.489'], ['+ budget 2.996 = 67.57']] : [['class 58.085 + weight 6.489 + budget 2.996 = 67.57']];
    const b2 = b1 + 28 + t1.length * 16 + 10;
    const t2 = [['bits 18 + budget 3.689 = 21.69']];
    const fTop = b2 + 28 + 16 + 28;
    const fHead = ph ? ['f on the main inbox,', 'the other way round'] : ['the five-test list f on the main inbox, the other way round'];
    const f1 = fTop + fHead.length * 16 + 6, f2 = f1 + 22;
    const lab = (y, s, h) => text(bx - 8, y + h / 2 + 4, s, { anchor: 'end', cls: 'k-label' });
    const legend = [['l7b-bit-flag', 'flag'], ['l7b-bit-feature', 'feature'], ['l7b-bit-label', 'label']];
    return [
      text(x0, 26, '((20, 1), (3, 1); 0)', { anchor: 'start', cls: 'k-num' }),
      ph ? [text(x0, 44, 'password: junk; unknown sender: junk;', { anchor: 'start', cls: 'k-label' }), text(x0, 60, 'otherwise keep', { anchor: 'start', cls: 'k-label' })]
        : text(196, 26, 'password: junk; unknown sender: junk; otherwise keep', { anchor: 'start', cls: 'k-label' }),
      text(lx, boxY - 10, 'priced by size', { anchor: 'start', cls: 'k-name' }),
      rect(lx, boxY, colW, boxH, { cls: 'l7b-class', rx: 6 }),
      rich(lx + 12, boxY + 24, [H, { sub: '20' }, ': 8.4 × 10', { sup: '24' }, ' lists'], 'k-num'),
      dots,
      g({}, circle(lx + 4, boxY + boxH + 18, 3.5, { cls: 'l7b-yours' }), text(lx + 14, boxY + boxH + 22, 'one of them: the help desk list', { anchor: 'start', cls: 'k-label' })),
      text(rx, cy - 34, 'priced by bits', { anchor: 'start', cls: 'k-name' }),
      groups.map(([a, b, s]) => g({},
        path(`M${rx + a * cell + 1} ${cy - 4}L${rx + a * cell + 1} ${cy - 8}L${rx + b * cell - 1} ${cy - 8}L${rx + b * cell - 1} ${cy - 4}`, { cls: 'l7b-brace' }),
        text(rx + (a + b) * cell / 2, cy - 13, s, { cls: 'k-tick' }))),
      [...CODE].map((bit, i) => g({}, rect(rx + i * cell, cy, cell, 24, { cls: bitCls[KIND[i]] }), text(rx + i * cell + cell / 2, cy + 17, bit, { cls: bitTxt[KIND[i]] }))),
      legend.map(([cls, s], i) => {
        const x = rx + i * (ph ? 92 : 88);
        return g({}, rect(x, cy + 40, 12, 12, { cls }), text(x + 18, cy + 51, s, { anchor: 'start', cls: 'k-label' }));
      }),
      text(rx, cy + 76, '18 bits', { anchor: 'start', cls: 'k-num' }),
      ph ? [text(x0, chartTop - 16, 'under the square root of the gap,', { anchor: 'start', cls: 'k-tick' }), text(x0, chartTop, 'at m = 1,500 (then ÷ 3,000)', { anchor: 'start', cls: 'k-tick' })]
        : text(x0, chartTop, 'under the square root of the gap, at m = 1,500, before dividing by 3,000', { anchor: 'start', cls: 'k-tick' }),
      lab(b1, 'by size', 22), zero(b1, 22), bar(SRM, b1, 22),
      t1.map((p, i) => rich(ph ? x0 : bx + 4, b1 + 40 + i * 16, p, 'k-tick')),
      text(gx, b1 + 15, 'gap 0.1501', { anchor: 'start', cls: 'k-num' }),
      lab(b2, 'by bits', 22), zero(b2, 22), bar(MDL, b2, 22),
      t2.map((p, i) => rich(ph ? x0 : bx + 4, b2 + 40 + i * 16, p, 'k-tick')),
      text(gx, b2 + 15, 'gap 0.085', { anchor: 'start', cls: 'k-num-accent' }),
      fHead.map((s, i) => text(x0, fTop + i * 16, s, { anchor: 'start', cls: 'k-label' })),
      lab(f1, 'size 5', 12), zero(f1, 12), bar(F_SRM, f1, 12), text(bx + total(F_SRM) * scale + 6, f1 + 10, '16.85', { anchor: 'start', cls: 'k-tick' }),
      text(gx, f1 + 10, 'gap 0.0749', { anchor: 'start', cls: 'k-num' }),
      lab(f2, '29 bits', 12), zero(f2, 12), bar(F_MDL, f2, 12), text(bx + total(F_MDL) * scale + 6, f2 + 10, '32.69', { anchor: 'start', cls: 'k-tick' }),
      text(gx, f2 + 10, 'gap 0.1044', { anchor: 'start', cls: 'k-num' }),
    ];
  };

  const commitOrder = L => {
    const ph = L.phone, sl = L.slug;
    const x0 = 16, x1 = ph ? 304 : 584;
    const gx = ph ? 144 : 250;
    const t1 = 104, t2 = ph ? 260 : 236;
    const ev = ph
      ? { lang: 60, ship: 206, end: 274, lang2: 206 }
      : { lang: 130, ship: 380, end: 520, lang2: 380 };
    const lines = (x, y, parts, cls = 'k-label') => parts.map((s, i) => text(x, y + 24 + i * 16, s, { cls }));
    const dot = (x, y) => circle(x, y, 5.5, { cls: 'l7b-code' });
    const words = ph
      ? { lang: ['language', 'written'], ship: ['MDL', 'ships'], hold: ['guarantee', 'holds'], lang2: ['language', 'chosen:', 'fit in 3 bits'], broke: ['guarantee', 'broken'] }
      : { lang: ['language or weights', 'written down'], ship: ['MDL ships the list', 'with the smallest bound'], hold: ['guarantee', 'holds'], lang2: ['language chosen so', 'the best fit is 3 bits'], broke: ['guarantee', 'broken'] };
    return [
      text(gx, 30, ph ? 'labels drawn' : 'the labels are drawn: S', { cls: 'k-num' }),
      text(x0, t1 - 30, 'language first', { anchor: 'start', cls: 'k-name' }),
      text(x0, t2 - 30, 'labels first', { anchor: 'start', cls: 'k-name' }),
      arrow(sl, [[x0, t1], [x1, t1]]),
      arrow(sl, [[x0, t2], [x1, t2]], { cls: 'k-arrow l7b-dashed' }),
      text(x1, t1 - 30, 'time', { anchor: 'end', cls: 'k-tick' }),
      step(1, 'first track: the language or the weights are written down before any label exists',
        g({ anim: fade(0.2) }, dot(ev.lang, t1), lines(ev.lang, t1, words.lang))),
      step(2, 'then the labels are drawn, on both tracks at the same moment',
        line(gx, 40, gx, t2 + 60, { cls: 'k-guide', anim: fade(1.1) })),
      step(3, 'MDL ships the list with the smallest bound, and the guarantee holds',
        g({ anim: fade(1.9) }, dot(ev.ship, t1), lines(ev.ship, t1, words.ship)),
        g({ anim: fade(2.6) }, check(ev.end, t1 - 2, { cls: 'k-check l7b-ok' }), lines(ev.end, t1, words.hold, 'k-num-ok'))),
      step(4, 'second track: the language is chosen after the labels, so that the best-fitting list is 3 bits',
        g({ anim: fade(3.5) }, dot(ev.lang2, t2), lines(ev.lang2, t2, words.lang2))),
      step(5, 'the weights now depend on the labels, so the guarantee is broken',
        g({ anim: fade(4.4) }, cross(ev.end, t2), lines(ev.end, t2, words.broke, 'k-num-accent'))),
    ];
  };

  const ROWS = [
    { name: 'PAC', sub: ['ERM on ', H, { sub: '3' }], chips: [['m', '(ε, δ)'], ['h', 'hypothesis'], ['D', 'stream']], m: 0 },
    { name: 'nonuniform', sub: 'SRM on all lists', chips: [['h', 'hypothesis'], ['m', '(ε, δ, h)'], ['D', 'stream']], m: 1 },
    { name: 'consistency', sub: 'Memorize', chips: [['h', 'hypothesis'], ['D', 'stream'], ['m', '(ε, δ, h, 𝒟)']], m: 2 },
  ];

  const quantifiers = L => {
    const ph = L.phone;
    const cw = ph ? 92 : 136, gap = ph ? 6 : 8, ch = 44;
    const cx0 = ph ? 16 : 160;
    const rowStep = ph ? 84 : 60;
    const top0 = ph ? 80 : 52;
    const chipTop = r => top0 + r * rowStep + (ph ? 22 : 0);
    const colX = c => cx0 + c * (cw + gap);
    const head = { m: 'some m', h: 'every h', D: `every ${D}`, A: 'every A', mm: 'every m', bad: `some ${D}` };
    const sub = (kind, s) => (ph && kind === 'm' ? s.replace(/, /g, ',') : s);
    const chip = (kind, s, x, y, o = {}) => {
      const dark = kind === 'm' || kind === 'mm';
      const bad = kind === 'bad';
      return g({ anim: o.anim },
        rect(x, y, cw, ch, { cls: dark ? 'l7b-key' : bad ? 'k-box-accent' : 'k-box', rx: 6 }),
        text(x + cw / 2, y + 19, head[kind], { cls: dark ? 'l7b-key-name' : bad ? 'k-name-accent' : 'k-name' }),
        text(x + cw / 2, y + 36, sub(kind, s), { cls: dark ? 'l7b-key-sub' : 'k-tick' }));
    };
    const rowName = (r, name, s) => (ph
      ? [text(16, chipTop(r) - 8, name, { anchor: 'start', cls: 'k-name' }), rich(304, chipTop(r) - 8, [].concat(s), 'k-tick', 'end')]
      : [text(16, chipTop(r) + 19, name, { anchor: 'start', cls: 'k-name' }), rich(16, chipTop(r) + 36, [].concat(s), 'k-tick')]);
    const rowParts = r => {
      const R = ROWS[r];
      const rest = R.chips.map(([kind, s], c) => (kind === 'm' ? '' : chip(kind, s, colX(c), chipTop(r))));
      const mChip = chip('m', R.chips[R.m][1], colX(R.m), chipTop(r),
        r ? { anim: { k: 'move', dx: -(cw + gap), dy: -rowStep, d: 0.4 + r * 1.6, len: 1 } } : {});
      return [g({ anim: fade(r * 1.6, 0.6) }, rowName(r, R.name, R.sub), rest), mChip];
    };
    const sepY = chipTop(3) - (ph ? 26 : 4);
    const nfl = chipTop(3) + 16;
    const nflChips = [['A', ph ? 'learner' : 'learner'], ['mm', 'labels'], ['bad', ph ? 'labelling' : 'and labelling']];
    const legY = nfl + ch + (ph ? 30 : 28);
    return [
      ph ? [text(16, 24, 'read left to right: each choice', { anchor: 'start', cls: 'k-label' }), text(16, 40, 'may depend on what is to its left', { anchor: 'start', cls: 'k-label' })]
        : text(16, 30, 'read left to right: each choice may depend on what is to its left', { anchor: 'start', cls: 'k-label' }),
      step(1, 'PAC: one sample size m, fixed from the accuracy and confidence alone, then every hypothesis and every stream', g({}, rowParts(0))),
      step(2, 'nonuniform: for every hypothesis there is a sample size, which may depend on that hypothesis', rowParts(1)),
      step(3, 'consistency: for every hypothesis and every stream there is a sample size, which may depend on both', rowParts(2)),
      step(4, 'No-Free-Lunch: for every learner and every sample size there is a distribution and labelling where the learner fails',
        g({ anim: fade(5.2) },
          line(16, sepY, ph ? 304 : 584, sepY, { cls: 'k-guide' }),
          ph ? [text(16, nfl - 8, 'No-Free-Lunch', { anchor: 'start', cls: 'k-name' }), text(304, nfl - 8, 'a bad world', { anchor: 'end', cls: 'k-tick' })]
            : [text(16, nfl + 19, 'No-Free-Lunch', { anchor: 'start', cls: 'k-name' }), text(16, nfl + 36, 'a bad world last', { anchor: 'start', cls: 'k-tick' })],
          nflChips.map(([kind, s], c) => chip(kind, s, colX(c), nfl)))),
      g({}, rect(16, legY - 11, 14, 14, { cls: 'l7b-key', rx: 3 }), ph
        ? [text(38, legY, 'the sample size m: where it sits', { anchor: 'start', cls: 'k-label' }), text(38, legY + 16, 'sets what it may depend on', { anchor: 'start', cls: 'k-label' })]
        : text(38, legY, 'the sample size m: where it sits sets what it may depend on', { anchor: 'start', cls: 'k-label' })),
    ];
  };

  const css = [
    '.k-fig .l7b-sub { font-size: var(--text-fig); }',
    '.k-fig .l7b-edge { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l7b-edge-faint { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-hair); stroke-dasharray: 3 3; }',
    '.k-fig .l7b-code { fill: var(--ink); }',
    '.k-fig .l7b-node { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l7b-node-faint { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l7b-stretch { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l7b-clash { fill: none; stroke: var(--accent); stroke-width: var(--line-strong); stroke-dasharray: 4 3; }',
    '.k-fig .l7b-class { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l7b-crowd { fill: var(--ink-soft); opacity: 0.5; }',
    '.k-fig .l7b-yours { fill: var(--ink); }',
    '.k-fig .l7b-brace { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l7b-bit-flag { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-hair); }',
    '.k-fig .l7b-bit-feature { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-hair); stroke-dasharray: 2 2; }',
    '.k-fig .l7b-bit-label { fill: var(--ink); stroke: var(--ink); stroke-width: var(--line-hair); }',
    '.k-fig .l7b-on-ink { font-family: var(--font-mono); font-size: var(--text-fig); fill: var(--paper); }',
    '.k-fig .l7b-seg-class { fill: var(--ink); }',
    '.k-fig .l7b-seg-weight { fill: var(--ink-soft); }',
    '.k-fig .l7b-seg-budget { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-hair); stroke-dasharray: 2 2; }',
    '.k-fig .l7b-seg-bits { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-hair); }',
    '.k-fig .l7b-dashed { stroke-dasharray: 6 4; }',
    '.k-fig .l7b-ok .k-mark-ok { stroke: var(--ok); }',
    '.k-fig .l7b-key { fill: var(--ink); }',
    '.k-fig .l7b-key-name { font-family: var(--font-ui); font-weight: var(--weight-bold); font-size: var(--text-fig-name); fill: var(--paper); }',
    '.k-fig .l7b-key-sub { font-family: var(--font-mono); font-size: var(--text-fig-tick); fill: var(--paper); }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 7b · description length', css, body: (kk, L) => body(L),
  });

  return [
    fig('kraft-tree', [362, 718], 'Codewords own stretches of the line',
      'Left, the binary tree of three coin tosses, 0 to the left and 1 to the right, with the prefix-free codewords 0, 10, 110 and 111 as filled nodes; the toss sequences under each codeword form one column, and under the tree each codeword owns a stretch of the line from 0 to 1: 0 owns the first half, 10 the stretch from 0.5 to 0.75, 110 and 111 one eighth each, so the widths add to 1/2 + 1/4 + 1/8 + 1/8 = 1. Right, the set 0, 01, 1, which is not prefix-free: the stretch of 01 lies inside the stretch of 0, and the widths add to 1/2 + 1/4 + 1/2 = 1.25.',
      'Each codeword owns the toss sequences that start with it, a stretch of the line from 0 to 1 that halves with every bit. Prefix-free codewords own stretches that never overlap, so their widths add to at most 1. When 0 is a prefix of 01, the stretch of 01 sits inside the stretch of 0 and the sum passes 1.',
      kraftTree, 6),
    fig('two-prices', [460, 654], 'One list, two prices',
      'The help desk list ((20, 1), (3, 1); 0). Priced by size, it is one of the 8.4 times 10 to the 24 lists in H 20. Priced by bits, it is the 18-bit codeword 1 000010100 1 1 011 1 0 0, with flag, feature and label bits marked. Under the square root of the gap at 1,500 labels, by size: class 58.085 plus weight 6.489 plus budget 2.996, 67.57, gap 0.1501; by bits: 18 bits plus budget 3.689, 21.69, gap 0.085. For the five-test list f on the main inbox it is the other way round: size 5 gives 16.85 and gap 0.0749, 29 bits give 32.69 and gap 0.1044.',
      'SRM prices the help desk list as one of the 8.4 × 10²⁴ lists of size at most 20; MDL prices it by its own 18 bits. At 1,500 labels that is a gap of 0.1501 against 0.085. The five-test list f is cheaper by size than by bits, so neither price wins everywhere.',
      twoPrices),
    fig('commit-order', [328, 356], 'Fix the language before the labels',
      'Two timelines with the moment the labels are drawn marked across both. Top: the language or weights are written down first, then the labels are drawn, then MDL ships the list with the smallest bound, and the guarantee holds. Bottom: the labels are drawn first, then a language is chosen so that the best-fitting list is 3 bits, and the guarantee is broken.',
      'The guarantee covers any language, as long as it is fixed before the labels are drawn. A language chosen after looking at the labels makes the weights depend on the training sequence, and the union bound no longer covers the events it was budgeted for.',
      commitOrder, 5),
    fig('quantifiers', [352, 466], 'Where the sample size sits',
      'Three definitions read as quantifier strings, left to right. PAC, with ERM on H3 as example: some m depending on epsilon and delta, then every hypothesis, then every stream. Nonuniform, with SRM on all lists: every hypothesis, then some m depending on epsilon, delta and the hypothesis, then every stream. Consistency, with Memorize: every hypothesis, then every stream, then some m depending on epsilon, delta, the hypothesis and the distribution. Below a rule, No-Free-Lunch: every learner A, then every m, then some distribution and labelling where A fails.',
      'Each definition is a string of choices read left to right, and the sample size may depend on everything chosen before it. It moves right from PAC to nonuniform learning to consistency. No-Free-Lunch fixes m before the world; consistency fixes the world before m, so the two never clash.',
      quantifiers, 4),
  ];
};
