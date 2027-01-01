import { readFileSync } from 'node:fs';

const DATA = JSON.parse(readFileSync(new URL('../data/figures.json', import.meta.url), 'utf8'));
const SHOWN = {
  work: 'work', personal: 'personal', promotions: 'promotions', junk: 'junk', greeting: 'greeting', body: 'body', signature: 'signature',
  'Hi Ana,': 'Hi Ana,', 'The budget is attached.': 'The budget is attached.', 'Numbers are final.': 'Numbers are final.', 'Thanks,': 'Thanks,', Ben: 'Ben',
};
const shown = list => list.map(word => SHOWN[word]);

export default k => {
  const { g, line, path, rect, circle, text, arrow, step, plot } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const span = p => (typeof p === 'string' ? esc(p)
    : p.sub ? `<tspan class="l17a-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
      : `<tspan class="l17a-bold">${esc(p.b)}</tspan>`);
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(span).join('')}</text>`;
  const plen = parts => parts.reduce((n, p) => n + (typeof p === 'string' ? p : p.sub || p.b).length, 0);
  const plate = (x, y, parts, cls = 'k-label', anchor = 'start') => {
    const w = plen(parts) * 7.44 + 8;
    const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w + 4 : x - 4;
    const low = parts.some(p => p.sub);
    return g({}, rect(left, y - 12, w, low ? 22 : 17, { cls: 'k-mask' }), rich(x, y, parts, cls, anchor));
  };
  const fade = d => ({ anim: { k: 'in', d, len: 0.8 } });
  const B = s => ({ b: s });
  const minus = v => k.fmt(v, Number.isInteger(v) ? 0 : 1);

  const OV = DATA.ova;
  const NAMES = ['personal', 'work', 'promotions'];
  const ovaPanel = (L, x, y, w, kind) => {
    const sl = L.slug, xs = [-7.5, 7.5], ys = [-1, 7.2], s = w / (xs[1] - xs[0]);
    const P = plot({ x, y, w, h: (ys[1] - ys[0]) * s, xs, ys });
    const out = [rect(P.x0, P.y0, P.w, P.h, { cls: 'k-frame', fill: 'none' })];
    if (kind === 'A') {
      OV.cuts.forEach(c => out.push(
        line(P.X(c), P.y0, P.X(c), P.y1, { cls: 'l17a-cut' }),
        plate(P.X(c), P.y1 - 14, ['x', { sub: '1' }, ` = ${minus(c)}`], 'k-tick', 'middle')));
    } else {
      const top = ys[1];
      [-1, 1].forEach(sg => out.push(line(P.X(0), P.Y(0), P.X(sg * OV.slope * top), P.Y(top), { cls: 'k-guide' })));
    }
    OV.centers.forEach(([cx, cy], i) => out.push(
      circle(P.X(cx), P.Y(cy), s, { cls: i === 1 ? 'l17a-disc-work' : 'l17a-disc' }),
      text(P.X(cx), P.Y(cy + 1) - 6, NAMES[i], { cls: 'k-label' }),
      text(P.X(cx), P.Y(cy) + 4, `${OV.shares[i]}%`, { cls: 'k-num' })));
    if (kind === 'A') {
      out.push(plate(P.X(0), P.Y(4) + 22, ['work against the rest: ?'], 'k-num', 'middle'));
    } else {
      const len = 2.5, o = [P.X(0), P.Y(0)];
      const labels = [
        [-6, 4, 'end'], [0, -10, 'middle'], [6, 4, 'start'],
      ];
      OV.weights.forEach(([a, b], i) => {
        const tip = [P.X(a * len), P.Y(b * len)];
        const [dx, dy, an] = labels[i];
        out.push(arrow(sl, [o, tip], { cls: 'k-arrow l17a-w spoke' }),
          plate(tip[0] + dx, tip[1] + dy, [B('w'), { sub: NAMES[i] }], 'k-label', an));
      });
      out.push(circle(o[0], o[1], 3, { cls: 'l17a-origin' }),
        text(o[0] - 8, o[1] + 14, '0', { anchor: 'end', cls: 'k-tick' }));
    }
    return { P, out };
  };
  const ovaTrap = L => {
    const ph = L.phone;
    const A = ph ? ovaPanel(L, 15, 40, 290, 'A') : ovaPanel(L, 20, 48, 270, 'A');
    const Bp = ph ? ovaPanel(L, 15, 308, 290, 'B') : ovaPanel(L, 310, 48, 270, 'B');
    const note = (P, lines) => lines.map(([parts, cls], i) => rich(P.x0, P.y1 + 22 + i * 20, parts, cls, 'start'));
    return [
      text(A.P.x0, A.P.y0 - 14, 'three yes/no filters', { anchor: 'start', cls: 'k-name' }),
      text(Bp.P.x0, Bp.P.y0 - 14, 'one weight vector per folder', { anchor: 'start', cls: 'k-name' }),
      A.out, Bp.out,
      note(A.P, [[['solid lines: the personal and'], 'k-tick'], [['promotions filters, 0 mistakes each'], 'k-tick']]),
      note(Bp.P, [[['dashed: where two scores tie'], 'k-tick'], [['each disc in its region: 0 mistakes'], 'k-num-ok']]),
    ];
  };

  const MV = DATA.multivector;
  const multivector = L => {
    const ph = L.phone;
    const cw = ph ? 22 : 34, ch = ph ? 28 : 34, gap = ph ? 8 : 14, bx = ph ? 16 : 124;
    const bw = 3 * cw, X = (b, j) => bx + b * (bw + gap) + j * cw, mid = b => X(b, 0) + bw / 2;
    const yPsi = ph ? 36 : 56, yW = ph ? 100 : 120;
    const valCls = ph ? 'k-num' : 'l17a-val';
    const cells = (yy, vals, on) => vals.map((v, i) => {
      const b = Math.floor(i / 3), j = i % 3, hit = on(b);
      return g({},
        rect(X(b, j), yy, cw, ch, { cls: hit ? 'l17a-cell-on' : 'l17a-cell' }),
        text(X(b, j) + cw / 2, yy + ch / 2 + 5, minus(v), { cls: hit ? valCls : 'k-tick' }));
    });
    const y2 = MV.y - 1;
    const bracketY = yW + ch + 34;
    const eqY = bracketY + (ph ? 22 : 24);
    const scoreY = eqY + (ph ? 74 : 48);
    const scoreLines = MV.scores.map((v, b) => {
      const best = v === Math.max(...MV.scores);
      return ph
        ? g({}, text(mid(b), scoreY, minus(v), { cls: best ? 'k-num-accent' : 'k-num' }),
          rich(mid(b), scoreY + 18, ['y = ', String(b + 1)], 'k-tick', 'middle'))
        : rich(mid(b), scoreY, ['⟨', B('w'), { sub: String(b + 1) }, ', ', B('x'), `⟩ = ${minus(v)}`], best ? 'k-num-accent' : 'k-num', 'middle');
    });
    const head = (yy, parts) => (ph ? rich(bx, yy - 10, parts, 'k-tick', 'start') : rich(bx - 14, yy + ch / 2 + 5, parts, 'k-label', 'end'));
    return [
      head(yPsi, ph ? ['Ψ(', B('x'), ', 2): ', B('x'), ' = (1, 2, 0) in block 2'] : ['Ψ(', B('x'), ', 2)']),
      ph ? '' : [0, 1, 2, 3].map(b => text(mid(b), yPsi - 10, `block ${b + 1}`, { cls: 'k-tick' })),
      cells(yPsi, MV.psi, b => b === y2),
      head(yW, ph ? [B('w'), ', cut into four blocks'] : [B('w')]),
      cells(yW, MV.w, b => b === y2),
      [0, 1, 2, 3].map(b => rich(mid(b), yW + ch + 18, [B('w'), { sub: String(b + 1) }], 'k-label', 'middle')),
      path(`M${X(y2, 0)} ${bracketY - 6}L${X(y2, 0)} ${bracketY}L${X(y2, 0) + bw} ${bracketY}L${X(y2, 0) + bw} ${bracketY - 6}`, { cls: 'l17a-bracket' }),
      line(mid(y2), bracketY, mid(y2), eqY - 14, { cls: 'l17a-bracket' }),
      ph
        ? [rich(bx, eqY, ['⟨', B('w'), ', Ψ(', B('x'), ', 2)⟩ = ⟨', B('w'), { sub: '2' }, ', ', B('x'), '⟩'], 'k-num', 'start'),
          rich(bx, eqY + 20, ['= 0·1 + 3·2 + 0·0 = 6'], 'k-num', 'start')]
        : rich(mid(y2), eqY, ['⟨', B('w'), ', Ψ(', B('x'), ', 2)⟩ = ⟨', B('w'), { sub: '2' }, ', ', B('x'), '⟩ = 0·1 + 3·2 + 0·0 = 6'], 'k-num', 'middle'),
      ph ? rich(bx, scoreY - 26, ['the score of each label y'], 'k-tick', 'start')
        : rich(bx - 14, scoreY, ['score of y'], 'k-label', 'end'),
      scoreLines,
      rich(ph ? bx : mid(y2), scoreY + (ph ? 44 : 24), ['largest score: label 2'], 'k-num-accent', ph ? 'start' : 'middle'),
    ];
  };

  const C = DATA.cost, F = shown(DATA.folders);
  const RAMP = { 0: 0, 0.2: 0.14, 0.5: 0.34, 1: 0.62 };
  const cost = L => {
    const ph = L.phone;
    const gx = ph ? 96 : 196, gy = ph ? 90 : 76, cw = ph ? 52 : 88, ch = ph ? 36 : 40, px = cw + 4, py = ch + 4;
    const cells = C.map((row, i) => row.map((v, j) => {
      const x = gx + j * px, y = gy + i * py, dark = RAMP[v] >= 0.4;
      return g({},
        rect(x, y, cw, ch, { cls: 'l17a-heat-under' }),
        rect(x, y, cw, ch, { cls: v === 0 ? 'l17a-heat-zero' : 'l17a-heat', style: v === 0 ? undefined : `fill-opacity:${RAMP[v]}`, 'data-row': F[i], 'data-col': F[j], 'data-value': v }),
        text(x + cw / 2, y + ch / 2 + 5, String(v), { cls: dark ? 'l17a-val-inv' : 'l17a-val' }));
    }));
    const junkCells = [0, 1].map(i => rect(gx + 3 * px - 2, gy + i * py - 2, cw + 4, ch + 4, { cls: 'l17a-focus' }));
    const colY = j => (ph ? (j % 2 ? 80 : 62) : 64);
    const ny = gy + 4 * py + (ph ? 22 : 24);
    return [
      text(ph ? 16 : gx - 12, ph ? 18 : 64, 'rows: correct folder', { anchor: ph ? 'start' : 'end', cls: 'k-tick' }),
      text(ph ? 16 : gx, ph ? 36 : 36, 'columns: predicted folder', { anchor: 'start', cls: 'k-tick' }),
      F.map((f, j) => text(gx + j * px + cw / 2, colY(j), f, { cls: 'k-label' })),
      F.map((f, i) => text(gx - 10, gy + i * py + ch / 2 + 5, f, { anchor: 'end', cls: 'k-label' })),
      cells, junkCells,
      rect(ph ? 16 : gx, ny - 11, 22, 14, { cls: 'l17a-focus' }),
      text((ph ? 16 : gx) + 32, ny, ph ? 'lost to junk: cost 1' : 'work or personal lost to junk: cost 1, the most', { anchor: 'start', cls: 'k-num-accent' }),
      text(ph ? 16 : gx, ny + 22, ph ? 'a wrong promotion: 0.2' : 'a promotion in the wrong folder: 0.2, wherever it goes', { anchor: 'start', cls: 'k-tick' }),
    ];
  };

  const HG = DATA.hinge;
  const hinge = L => {
    const ph = L.phone, sl = L.slug;
    const X = ph ? v => 24 + (v + 0.5) * 68 : v => 160 + (v + 0.5) * 100;
    const lane = ph ? 30 : 22;
    const cap = (x, y) => line(x, y - 5, x, y + 5, { cls: 'l17a-bracket' });
    const bracket = (a, b, y, name, faint) => g(faint ? { cls: 'k-faint' } : {},
      line(X(a), y, X(b), y, { cls: 'l17a-bracket' }), cap(X(a), y), cap(X(b), y),
      ph ? text(X(a), y - 9, name, { anchor: 'start', cls: 'k-tick' }) : text(X(-0.5) - 12, y + 4, name, { anchor: 'end', cls: 'k-tick' }));
    const axisRow = y => [
      line(X(-0.5), y, X(3.5), y, { cls: 'k-axis' }),
      [0, 1, 2, 3].map(v => g({}, line(X(v), y, X(v), y + 5, { cls: 'k-axis' }), text(X(v), y + 20, String(v), { cls: 'k-tick' }))),
      ph ? '' : text(X(3.5), y + 20, 'score', { anchor: 'end', cls: 'k-tick' }),
    ];
    const truth = (v, y) => circle(X(v), y, 6, { cls: 'l17a-truth' });
    const rival = (v, y) => circle(X(v), y, 6, { cls: 'l17a-rival' });
    const lanes = (p, m) => [1, 2, 3].map((yp, i) => {
      const ok = m.scores[0] >= m.scores[yp] + m.costs[yp];
      return bracket(m.scores[yp], m.scores[yp] + m.costs[yp], p + i * lane, `${F[yp]} + ${m.costs[yp]}`, ok && m.hinge > 0);
    });
    const above = (v, y, s) => text(X(v) + 10, y - 10, s, { anchor: 'start', cls: 'k-label' });
    const [m1, m2] = HG;
    const lx = ph ? 16 : 24;
    const Y = ph
      ? { t1: 66, p1: 96, a1: 186, r1: 226, ok: 250, t2: 292, p2: 322, a2: 412, r2: 452, ar: 476, h: 500 }
      : { t1: 50, p1: 74, a1: 146, r1: 186, ok: 210, t2: 248, p2: 272, a2: 344, r2: 384, ar: 406, h: 430 };
    return [
      text(lx, 18, ph ? 'bracket: a rival’s score plus its cost,' : 'bracket: a rival’s score plus its cost, the score work must reach', { anchor: 'start', cls: 'k-tick' }),
      ph ? text(lx, 36, 'the score work must reach', { anchor: 'start', cls: 'k-tick' }) : '',
      text(lx, Y.t1, ph ? '“meeting” twice: scores 2, 0, 0, 0' : 'a work message with “meeting” twice: scores 2, 0, 0, 0', { anchor: 'start', cls: 'k-name' }),
      lanes(Y.p1, m1),
      line(X(m1.scores[0]), Y.a1 - 8, X(m1.scores[0]), Y.p1 - (ph ? 18 : 10), { cls: 'k-guide' }),
      axisRow(Y.a1),
      m1.scores.slice(1).map(v => rival(v, Y.a1)), truth(m1.scores[0], Y.a1),
      ph ? [text(lx, Y.r1, 'at 0: personal, promotions, junk', { anchor: 'start', cls: 'k-label' }), above(2, Y.a1, 'work')]
        : [text(X(0), Y.r1, 'personal, promotions, junk', { cls: 'k-label' }), text(X(2), Y.r1, 'work', { cls: 'k-label' })],
      text(lx, Y.ok, 'work clears every bracket: loss 0', { anchor: 'start', cls: 'k-num-ok' }),
      text(lx, Y.t2, ph ? '“prize” twice: filed as junk' : 'a work message with “prize” twice: filed as junk', { anchor: 'start', cls: 'k-name' }),
      lanes(Y.p2, m2),
      axisRow(Y.a2),
      rival(0, Y.a2), rival(m2.scores[3], Y.a2), truth(m2.scores[0], Y.a2),
      ph ? [text(lx, Y.r2, 'at 0: personal, promotions', { anchor: 'start', cls: 'k-label' }), above(1, Y.a2, 'work'), above(2, Y.a2, 'junk')]
        : [text(X(0), Y.r2, 'personal, promotions', { cls: 'k-label' }), text(X(1), Y.r2, 'work', { cls: 'k-label' }), text(X(2), Y.r2, 'junk', { cls: 'k-label' })],
      line(X(3), Y.p2 + 2 * lane + 6, X(3), Y.a2 - 4, { cls: 'k-guide' }),
      line(X(3), Y.a2 + 26, X(3), Y.ar, { cls: 'k-guide' }),
      arrow(sl, [[X(1), Y.ar], [X(3) - 3, Y.ar]], { tone: 'accent', cls: 'k-arrow' }),
      text(lx, Y.h, ph ? `hinge ${m2.hinge} = 1 (junk above work)` : `hinge ${m2.hinge} = 1 (junk above work) + 1 (cost of junk)`, { anchor: 'start', cls: 'k-num-accent' }),
      ph ? text(lx, Y.h + 18, '+ 1 (cost of junk)', { anchor: 'start', cls: 'k-num-accent' }) : '',
    ];
  };
  const TR = { ...DATA.trellis, tags: shown(DATA.trellis.tags), lines: shown(DATA.trellis.lines) };
  const trellis = L => {
    const ph = L.phone, sl = L.slug;
    const cw = ph ? 32 : 52, ch = ph ? 30 : 36, px = ph ? 64 : 96, py = ph ? 64 : 60;
    const x0 = ph ? 16 : 124, y0 = ph ? 70 : 80, n = TR.lines.length;
    const CX = t => x0 + t * px, CY = s => y0 + s * py;
    const short = s => (s.length > 11 ? s.slice(0, 10) + '…' : s);
    const valCls = ph ? 'k-num' : 'l17a-val';
    const column = t => g({}, [0, 1, 2].map(s => g({},
      rect(CX(t), CY(s), cw, ch, { cls: 'l17a-cell' }),
      text(CX(t) + cw / 2, CY(s) + ch / 2 + 5, minus(TR.M[s][t]), { cls: valCls }))));
    const link = (t, s, tone) => {
      const p = TR.back[s][t];
      const from = [CX(t - 1) + cw, CY(p) + ch / 2 + (s - p) * 6], to = [CX(t) - 2, CY(s) + ch / 2];
      return arrow(sl, [from, to], tone ? { tone: 'accent', cls: 'k-arrow spoke' } : { cls: 'k-arrow l17a-back spoke' });
    };
    const arrowsInto = t => g({}, [0, 1, 2].map(s => link(t, s, false)));
    const pth = TR.path;
    const tagList = pth.map(s => TR.tags[s]).join(', ');
    const steps = [step(1, 'line 1: each cell is the emission score of that tag alone', g(fade(0.2), column(0)))];
    for (let t = 1; t < n; t++) {
      const d = 0.2 + t * 1.3;
      steps.push(step(t + 1, `line ${t + 1}: each cell adds the best predecessor, and an arrow marks it`,
        g(fade(d), arrowsInto(t)), g(fade(d + 0.3), column(t))));
    }
    const dEnd = 0.2 + n * 1.3;
    const by = CY(2) + ch + (ph ? 30 : 34);
    steps.push(step(n + 1, `trace back from the largest last cell, ${TR.best}: ${tagList}`,
      g(fade(dEnd),
        pth.map((s, t) => rect(CX(t) - 3, CY(s) - 3, cw + 6, ch + 6, { cls: 'l17a-focus', rx: 4 })),
        pth.slice(1).map((s, i) => link(i + 1, s, true))),
      g(fade(dEnd + 0.4),
        ph
          ? [text(16, by, `best total ${TR.best}, traced back:`, { anchor: 'start', cls: 'k-num-accent' }),
            text(16, by + 20, pth.slice(0, 3).map(s => TR.tags[s]).join(', ') + ',', { anchor: 'start', cls: 'k-num-accent' }),
            text(16, by + 40, pth.slice(3).map(s => TR.tags[s]).join(', '), { anchor: 'start', cls: 'k-num-accent' })]
          : [text(x0, by, `best total ${TR.best}, traced back from the last column:`, { anchor: 'start', cls: 'k-num-accent' }),
            text(x0, by + 20, tagList, { anchor: 'start', cls: 'k-num-accent' })])));
    const ly = by + (ph ? 76 : 52);
    return [
      TR.lines.map((s, t) => g({},
        text(CX(t) + cw / 2, y0 - (ph ? 30 : 34), `u = ${t + 1}`, { cls: 'k-tick' }),
        ph ? '' : text(CX(t) + cw / 2, y0 - 14, short(s), { cls: 'k-label' }))),
      TR.tags.map((s, i) => (ph ? text(x0, CY(i) - 8, s, { anchor: 'start', cls: 'k-label' }) : text(x0 - 12, CY(i) + ch / 2 + 5, s, { anchor: 'end', cls: 'k-label' }))),
      steps,
      ph
        ? [rich(16, ly, ['cell: M', { sub: 's,u' }, ', best score of lines 1 to u'], 'k-tick', 'start'),
          rich(16, ly + 22, ['with line u tagged s; arrow: the winning'], 'k-tick', 'start'),
          rich(16, ly + 40, ['previous tag'], 'k-tick', 'start'),
          TR.lines.map((s, t) => text(16, ly + 66 + t * 18, `u = ${t + 1}: ${s}`, { anchor: 'start', cls: 'k-label' }))]
        : [rich(x0, ly, ['cell: M', { sub: 's,u' }, ', the best score of lines 1 to u with line u tagged s'], 'k-tick', 'start'),
          rich(x0, ly + 24, ['arrow: the previous tag that wins the max'], 'k-tick', 'start')],
    ];
  };

  const css = [
    '.k-fig .l17a-sub { font-size: var(--text-fig); }',
    '.k-fig .l17a-bold { font-weight: var(--weight-bold); }',
    '.k-fig .l17a-cut { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l17a-disc { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l17a-disc-work { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-strong); stroke-dasharray: 4 3; }',
    '.k-fig .l17a-w { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l17a-origin { fill: var(--ink); }',
    '.k-fig .l17a-cell { fill: var(--paper); stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l17a-cell-on { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l17a-val { font-family: var(--font-mono); font-size: var(--text-fig-name); fill: var(--ink); text-anchor: middle; }',
    '.k-fig .l17a-val-inv { font-family: var(--font-mono); font-size: var(--text-fig-name); fill: var(--paper); text-anchor: middle; font-weight: var(--weight-medium); }',
    '.k-fig .l17a-bracket { stroke: var(--ink-soft); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l17a-heat-under { fill: var(--paper); }',
    '.k-fig .l17a-heat { fill: var(--ink); }',
    '.k-fig .l17a-heat-zero { fill: var(--paper); stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l17a-focus { fill: none; stroke: var(--accent); stroke-width: var(--line-mark); }',
    '.k-fig .l17a-truth { fill: var(--ink); }',
    '.k-fig .l17a-rival { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l17a-back { stroke-width: var(--line-hair); }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 17a · multiclass and structured prediction', css, body: (kk, L) => body(L),
  });

  const M = TR.M;
  return [
    fig('ova-trap', [272, 540], 'The folder in the middle',
      'Two panels of the same three discs of radius 1, side by side at height 5: personal around (−5, 5) with 40% of the mail, work around (0, 5) with 20%, promotions around (5, 5) with 40%. Left, the personal and promotions filters are the vertical lines x1 = −2.5 and x1 = 2.5, each with 0 mistakes, and the work disc is marked with the open question of its own filter. Right, three weight vectors leave the origin, pointing up-left for personal, straight up for work and up-right for promotions; two dashed lines rise from the origin, where two scores tie: work’s region lies between them, personal’s to their left and promotions’ to their right, and each disc lies inside its own region, so 0 mistakes.',
      'Left, two of the three yes/no filters cut their folder off perfectly; the work disc sits between them. Right, one weight vector per folder: each message goes to the folder whose vector it reaches furthest along, and every disc lies in its own region.',
      ovaTrap),
    fig('multivector', [304, 318], 'One block per label',
      `Twelve cells in four blocks of three. Ψ(x, 2) has x = (1, 2, 0) in block 2 and zeros in blocks 1, 3 and 4. Under it, w is cut into the same four blocks, w1 = (2, 0, −1), w2 = (0, 3, 0), w3 = (−1, 0, 2), w4 = (−2, −1, 3). A bracket under block 2 shows that only w2 meets x in the inner product, so ⟨w, Ψ(x, 2)⟩ = ⟨w2, x⟩ = 0·1 + 3·2 + 0·0 = 6. The score of each label y is ⟨wy, x⟩: ${MV.scores.join(', ')} for y = 1 to 4, and label 2 has the largest.`,
      'Ψ(x, y) copies the message into block y and leaves every other block zero, so only block y of w takes part in the inner product. The score of label y is the inner product of block y of w with x, and the largest score wins.',
      multivector),
    fig('cost', [328, 310], 'What each mistake costs',
      'A four by four grid of the users’ cost table, rows the correct folder and columns the predicted one, in the order work, personal, promotions, junk. The diagonal is 0. Work row: 0, 0.5, 0.5, 1. Personal row: 0.5, 0, 0.5, 1. Promotions row: 0.2, 0.2, 0, 0.2. Junk row: 0.5, 0.5, 0.2, 0. The shading grows with the cost; the two cells where work or personal mail is filed as junk cost 1, the most, and are outlined.',
      'Rows are the correct folder, columns the predicted one, and the shading grows with the cost. Losing work or personal mail to junk costs the most; a promotion in the wrong folder costs 0.2, whichever it is.',
      cost),
    fig('hinge-margin', [444, 532], 'A margin as wide as the cost',
      'Two number lines of scores for two work messages, each folder a mark on the line, with work as a filled mark and its rivals hollow. Above each line, one bracket per rival runs from the rival’s score to that score plus the cost of confusing it with work: 0.5 for personal, 0.5 for promotions, 1 for junk. Top, a work message with “meeting” twice scores 2 for work and 0 for the rest; work lies past the end of every bracket, so the loss is 0. Bottom, a work message with “prize” twice scores 1 for work, 2 for junk and 0 for personal and promotions; junk’s bracket ends at 3, and the shortfall from work at 1 to 3 is the generalized hinge loss 2: 1 for junk above work plus 1 for the cost.',
      'Each rival’s bracket is its score plus the cost of mistaking work for it. When work clears every bracket the loss is 0; otherwise the loss is how far work falls short of the worst bracket’s end.',
      hinge),
    fig('trellis', [366, 540], 'Tagging five lines by a table',
      `A grid with the three tags greeting, body and signature as rows and the five lines of the message as columns. Each cell holds the best score of the first lines ending in that tag. Column 1 is ${M.map(r => r[0]).join(', ')}; column 2 is ${M.map(r => r[1]).join(', ')}; column 3 is ${M.map(r => r[2]).join(', ')}; column 4 is ${M.map(r => r[3]).join(', ')}; column 5 is ${M.map(r => r[4]).join(', ')}. An arrow into each cell from column 2 on comes from the previous tag that won the max. The table fills column by column, then the path is traced back from the largest last cell, ${TR.best}: ${TR.path.map(s => TR.tags[s]).join(', ')}.`,
      `The table fills one line at a time, each cell adding the best predecessor; the arrows remember which one. Tracing back from the largest last cell, ${TR.best}, recovers the tags.`,
      trellis, TR.lines.length + 1),
  ];
};
