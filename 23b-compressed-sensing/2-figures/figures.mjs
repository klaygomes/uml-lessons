import { readFileSync } from 'node:fs';

const DATA = JSON.parse(readFileSync(new URL('../data/figures.json', import.meta.url), 'utf8'));

export default k => {
  const { g, line, path, rect, circle, text, step, arrow, fmt } = k;
  const T = (x, y, s, cls = 'k-label', anchor = 'start') => text(x, y, s, { anchor, cls });
  const appear = d => ({ k: 'in', d, len: 0.8 });
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const asProse = v => (v < 0 ? '−' : '') + (v === 0 ? '0.0' : String(Math.abs(v)));

  const barPanel = (L, x0, top, rowTop, rowStep, barW, title, sub, vals, kind) => {
    const lo = -0.8, hi = 2.5;
    const X = v => x0 + 64 + (v - lo) / (hi - lo) * barW;
    const out = [T(x0, top, title, 'k-name'), T(x0, top + 18, sub, 'k-tick')];
    const last = rowTop + rowStep * 5;
    out.push(line(X(0), rowTop - 14, X(0), last + 14, { cls: 'k-axis' }));
    vals.forEach((v, r) => {
      const y = rowTop + r * rowStep;
      out.push(T(x0 + 58, y + 4, DATA.smear.words[r], 'k-label', 'end'));
      if (Math.abs(v) > 1e-9) {
        const a = Math.min(X(0), X(v)), w = Math.abs(X(v) - X(0));
        out.push(kind === 'true'
          ? rect(a, y - 7, w, 14, { cls: 'k-bar' })
          : rect(a, y - 7, w, 14, { fill: `url(#${L.slug}-hatch)`, cls: 'k-bar-hatch' }));
      }
      const s = kind === 'true' ? (v ? String(v) : '0') : asProse(v);
      out.push(T(x0 + 64 + barW + 36, y + 4, s, kind === 'true' ? (v ? 'k-num' : 'k-tick') : 'k-num-accent', 'end'));
    });
    return out;
  };

  const smear = L => {
    const ph = L.phone, sl = L.slug, S = DATA.smear;
    const ys = S.y.map(asProse);
    const xTrue = s => barPanel(L, 16, s.top, s.rows, s.step, s.bw, 'message x', 'one word: urgent 2.5', S.x, 'true');
    const xBack = s => barPanel(L, s.x0, s.top, s.rows, s.step, s.bw, 'recovered x̃', 'six words, three negative', S.back, 'back');
    if (ph) {
      return [
        step(1, 'the message: urgent 2.5, the rest 0', g({ anim: appear(0.2) }, xTrue({ top: 22, rows: 70, step: 24, bw: 188 }))),
        step(2, 'the squeeze stores three numbers', g({ anim: appear(1.2) },
          arrow(sl, [[160, 202], [160, 230]]), T(172, 220, 'squeeze by W', 'k-label'),
          rect(40, 236, 240, 30, { cls: 'k-box', rx: 6 }),
          ys.map((s, i) => T(80 + i * 80, 256, s, 'k-num', 'middle')),
          T(16, 284, 'stored y: three numbers', 'k-tick'))),
        step(3, 'the matching message of least length spreads over six words', g({ anim: appear(2.2) },
          arrow(sl, [[160, 292], [160, 318]]), T(172, 312, 'decode', 'k-label'),
          xBack({ x0: 16, top: 342, rows: 390, step: 24, bw: 188 }))),
        step(4, 'squeezing the recovery gives y back', g({ anim: appear(3.2) },
          T(16, 538, 'Squeezing x̃ gives y back:', 'k-note'),
          T(16, 560, 'consistent, and wrong.', 'k-note'))),
      ];
    }
    const mid = 141;
    return [
      step(1, 'the message: urgent 2.5, the rest 0', g({ anim: appear(0.2) }, xTrue({ top: 28, rows: 76, step: 26, bw: 92 }))),
      step(2, 'the squeeze stores three numbers', g({ anim: appear(1.2) },
        arrow(sl, [[222, mid], [266, mid]]), T(244, mid - 10, 'W', 'k-math', 'middle'),
        T(300, 92, 'stored y', 'k-tick', 'middle'),
        rect(272, 100, 56, 82, { cls: 'k-box', rx: 6 }),
        ys.map((s, i) => T(300, 124 + i * 24, s, 'k-num', 'middle')))),
      step(3, 'the matching message of least length spreads over six words', g({ anim: appear(2.2) },
        arrow(sl, [[334, mid], [378, mid]]), T(356, mid - 10, 'decode', 'k-tick', 'middle'),
        xBack({ x0: 384, top: 28, rows: 76, step: 26, bw: 92 }))),
      step(4, 'squeezing the recovery gives y back', g({ anim: appear(3.2) },
        T(300, 262, 'Squeezing x̃ gives y back: consistent, and wrong on every word.', 'k-note', 'middle'))),
    ];
  };

  const sparse = L => {
    const ph = L.phone, sl = L.slug, D = DATA.sparse;
    const W = ph ? 288 : 568, x0 = 16, sy = ph ? 64 : 64;
    const strip = [
      T(x0, 24, `message x: ${D.d.toLocaleString('en-US')} word counts`, 'k-name'),
      T(x0, 42, `${D.s} of them not zero`, 'k-tick'),
      rect(x0, sy, W, 30, { cls: 'l23b-strip' }),
      ...D.positions.map((p, i) => {
        const x = x0 + 2 + p / D.d * (W - 4), h = 5 + D.counts[i] * 4.5;
        return line(x, sy + 30, x, sy + 30 - h, { cls: 'l23b-spike' });
      }),
      T(x0, sy + 46, '0', 'k-tick'), T(x0 + W, sy + 46, (D.d - 1).toLocaleString('en-US'), 'k-tick', 'end'),
    ];
    const mini = (cx, top, vals, scale, cls) => {
      const out = [line(cx, top - 4, cx, top + vals.length * 9, { cls: 'k-axis' })];
      vals.forEach((v, r) => {
        const w = Math.abs(v) * scale, y = top + r * 9;
        out.push(rect(v < 0 ? cx - w : cx, y, Math.max(w, 1), 6, { cls }));
      });
      return out;
    };
    const ay = ph ? 150 : 160;
    const pairsX = x0, sumX = ph ? x0 : 300;
    const sumY = ph ? 310 : ay;
    const pairs = [
      T(pairsX, ay, 'store the pairs', 'k-name'),
      ...D.shown.map((s, i) => T(pairsX, ay + 26 + i * 20, `(word ${s.index}, count ${s.count})`, 'k-num')),
      T(pairsX, ay + 26 + 3 * 20, `… ${D.s} pairs in all`, 'k-tick'),
      T(pairsX, ay + 116, 'needs the whole message first', 'k-note'),
    ];
    const colTop = sumY + 50, gap = 56;
    const cx = i => sumX + 26 + i * gap;
    const colLabel = (i, s) => [
      T(cx(i), colTop - 12, `${s.count} ×`, 'k-tick', 'middle'),
      ...mini(cx(i), colTop, s.column, 22, 'l23b-col'),
      T(cx(i), colTop + 88, 'word', 'k-tick', 'middle'),
      T(cx(i), colTop + 104, String(s.index), 'k-tick', 'middle'),
    ];
    const yMax = Math.max(...D.y.map(Math.abs));
    const items = [
      step(1, 'the message: 60 spikes among 50,000 counts', g({ anim: appear(0.2) }, strip)),
      step(2, 'storing pairs needs the whole message first', g({ anim: appear(1.2) }, pairs)),
      step(3, 'the running sum starts at zero', g({ anim: appear(2.2) },
        T(sumX, sumY, 'y = Wx: one running sum', 'k-name'),
        T(sumX, sumY + 18, 'word by word: count × column of W', 'k-tick'))),
      ...D.shown.map((s, i) => step(4 + i, `add ${s.count} times the column of word ${s.index}`,
        g({ anim: appear(3.2 + i) }, colLabel(i, s), T(cx(i) + (i < 2 ? gap / 2 : 36), colTop + 40, i < 2 ? '+' : '+ …', 'k-num', 'middle')))),
      step(7, 'the stored y: n numbers', g({ anim: appear(6.2) },
        T(cx(3) + 20, colTop + 40, '=', 'k-num', 'middle'),
        T(cx(3) + 56, colTop - 12, 'y', 'k-math', 'middle'),
        ...mini(cx(3) + 56, colTop, D.y, 22 / yMax, 'l23b-y'),
        T(cx(3) + 56, colTop + 88, 'n numbers', 'k-tick', 'middle'),
        T(sumX, colTop + 136, 'same W for every message', 'k-note'))),
    ];
    return items;
  };

  const rip = L => {
    const ph = L.phone, R = DATA.rip;
    const view = (az, el) => {
      const a = az * Math.PI / 180, e = el * Math.PI / 180;
      const d = [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)];
      const r = [-Math.sin(a), Math.cos(a), 0];
      const u = [d[1] * r[2] - d[2] * r[1], d[2] * r[0] - d[0] * r[2], d[0] * r[1] - d[1] * r[0]];
      return { r, u, d };
    };
    const V = view(45, 35);
    const ox = ph ? 160 : 150, oy = ph ? 150 : 162, sc = ph ? 96 : 104;
    const P = v => [ox + sc * dot3(v, V.r), oy - sc * dot3(v, V.u)];
    const left = [T(16, 24, 'six unit columns of W', 'k-name'),
      circle(ox, oy, sc, { cls: 'k-guide', fill: 'none' }),
      circle(ox, oy, 3, { cls: 'l23b-origin' })];
    R.cols.forEach((c, i) => {
      const [x, y] = P(c), dx = x - ox, dy = y - oy, n = Math.hypot(dx, dy);
      left.push(line(ox, oy, x, y, { cls: 'spoke l23b-vec', 'marker-end': `url(#${L.slug}-arrow)` }));
      const lx = x + dx / n * 14, ly = y + dy / n * 14 + 4;
      left.push(k.masked(lx, ly, R.words[i], { anchor: Math.abs(dx / n) < 0.3 ? 'middle' : dx > 0 ? 'start' : 'end' }));
    });
    left.push(T(16, ph ? 286 : 306, `every pair: |cos| = ${fmt(R.constant, 3)}`, 'k-num'));

    const lx0 = ph ? 32 : 344, lx1 = ph ? 288 : 576, ly = ph ? 450 : 176;
    const X = v => lx0 + v * (lx1 - lx0);
    const right = [T(ph ? 16 : 330, ph ? 318 : 24, 'the RIP constant for 2s = 2', 'k-name'),
      line(lx0, ly, lx1, ly, { cls: 'k-axis' })];
    [[0, '0'], [1, '1']].forEach(([v, s]) => right.push(line(X(v), ly - 4, X(v), ly + 4, { cls: 'k-axis' }), T(X(v), ly + 22, s, 'k-tick', 'middle')));
    const brace = (a, b, y, label, sub) => [
      line(X(a), y, X(b), y, { cls: 'l23b-range' }),
      line(X(a), y - 5, X(a), y + 5, { cls: 'l23b-range' }),
      circle(X(b), y, 4, { cls: 'l23b-open' }),
      T(X(a), y - 26, label, 'k-label'),
      T(X(a), y - 10, sub, 'k-tick'),
    ];
    right.push(...brace(0, 1, ly - 84, 'fewest words: certified', 'constant below 1'));
    right.push(...brace(0, R.threshold, ly - 38, 'linear program certified', `below ${fmt(R.threshold, 3)}`));
    right.push(line(X(R.threshold), ly - 38, X(R.threshold), ly, { cls: 'k-guide' }));
    right.push(circle(X(R.constant), ly, 6, { cls: 'l23b-mark' }),
      T(X(R.constant) + 4, ly + 44, `icosahedron ${fmt(R.constant, 3)}`, 'k-num-accent', 'start'),
      line(X(R.constant), ly + 8, X(R.constant), ly + 30, { cls: 'l23b-lead' }));
    return [...left, ...right];
  };

  const net = L => {
    const ph = L.phone, N = DATA.net;
    const cx = ph ? 160 : 170, cy = ph ? 160 : 166, R = ph ? 112 : 118;
    const P = ([x, y]) => [cx + R * x, cy - R * y];
    const ring = circle(cx, cy, R, { cls: 'k-line', fill: 'none' });
    const pts = N.points.map((p, i) => { const [x, y] = P(p); return circle(x, y, 3.5, { cls: 'l23b-net', anim: { k: 'in', d: 0.2 + i * 0.06, len: 0.4 } }); });
    const disks = N.points.map(p => { const [x, y] = P(p); return circle(x, y, R * N.eps / 2, { cls: 'l23b-disk' }); });
    const outer = circle(cx, cy, R * (1 + N.eps / 2), { cls: 'l23b-outer', fill: 'none' });
    const [px, py] = P(N.probe), [nx, ny] = P(N.nearest);
    const tx = ph ? 16 : 340, ty = ph ? 330 : 56, dy = 50;
    const note = (i, a, b) => [T(tx, ty + i * dy, a, 'k-label'), T(tx, ty + i * dy + 18, b, 'k-tick')];
    return [
      step(1, `${N.count} net points, added greedily`, g({}, ring, ...pts, g({ anim: appear(1.6) },
        note(0, `${N.count} net points, ε = ${N.eps}`, 'each more than ε from the others')))),
      step(2, 'disks of radius ε/2 do not overlap', g({ anim: appear(2.6) }, ...disks,
        note(1, `disks of radius ${N.eps / 2}`, 'they never overlap'))),
      step(3, 'all disks fit inside radius 1 + ε/2', g({ anim: appear(3.6) }, outer,
        note(2, `all inside radius ${1 + N.eps / 2}`, `so at most ${N.bound} fit, by area`))),
      step(4, 'any point is within ε of the net', g({ anim: appear(4.6) },
        line(px, py, nx, ny, { cls: 'l23b-probe-line' }), circle(px, py, 5, { cls: 'l23b-probe' }),
        note(3, 'the point farthest from the net', `is ${fmt(N.probe_dist)} from it, within ε`))),
    ];
  };

  const moves = L => {
    const ph = L.phone, sl = L.slug;
    const vals = [3, 2.4, 1.2, 1.0, 0.6, 0.5, 0.4, 0.3];
    const x0 = ph ? 16 : 40, bw = ph ? 36 : 56, base = 150, sc = 28;
    const X = i => x0 + i * bw + (i >= 2 ? 8 : 0) + (i >= 4 ? 8 : 0);
    const bar = (i, cls) => rect(X(i) + 6, base - vals[i] * sc, bw - 12, vals[i] * sc, cls);
    const brace = (a, b, y, label, anchor = 'middle') => [
      line(X(a) + 4, y, X(b) + bw - 4, y, { cls: 'k-axis' }),
      line(X(a) + 4, y - 5, X(a) + 4, y, { cls: 'k-axis' }), line(X(b) + bw - 4, y - 5, X(b) + bw - 4, y, { cls: 'k-axis' }),
      T(anchor === 'start' ? X(a) + 4 : (X(a) + X(b) + bw) / 2, y + 17, label, 'k-label', anchor),
    ];
    const bars = [
      T(x0, 24, 'the mistake h, word by word', 'k-name'),
      T(x0, 42, 'sizes only; an example, not computed', 'k-tick'),
      line(X(0), base, X(7) + bw, base, { cls: 'k-axis' }),
      ...vals.map((_, i) => bar(i, i < 2 ? { cls: 'k-bar' } : { fill: `url(#${sl}-hatch)`, cls: 'k-bar-hatch' })),
      ...brace(0, 1, base + 10, 'x’s words'),
    ];
    const one = [...brace(2, 7, base + 10, 'the words x doesn’t use'),
      T(x0, 244, '1. unused words (4.0) ≤ x’s words (5.4)', 'k-note')];
    const two = [...brace(0, 3, base + 46, 'important: x’s words + 2 biggest', 'start'),
      T(x0, 276, ph ? '2. invisible: the rest must cancel' : '2. invisible: the rest has to cancel the important part,', 'k-note'),
      T(x0, 296, ph ? 'it, and RIP makes that weak' : 'and after an RIP squeeze it is bad at that', 'k-note')];
    const W = ph ? 210 : 360;
    const chain = [T(x0, 330, '3. important ≤ ρ × important', 'k-note'),
      ...[1, 0.61, 0.37, 0.22].map((v, i) => [
        rect(x0, 342 + i * 18, W * v, 12, { cls: 'k-bar' }), T(x0 + W * v + 8, 353 + i * 18, v === 1 ? '1' : `at most ${v}`, 'k-num')]).flat(),
      T(x0, 430, 'ρ = 0.606, so it can only be 0', 'k-tick')];
    return [
      step(1, 'the mistake: a number for each word', g({ anim: appear(0.2) }, bars)),
      step(2, 'move 1: the winner is no dearer than the truth', g({ anim: appear(1.0) }, one)),
      step(3, 'move 2: the mistake stores nothing', g({ anim: appear(1.0) }, two)),
      step(4, 'move 3: at most ρ times itself', g({ anim: appear(1.0) }, chain)),
    ];
  };

  const css = [
    '.k-fig .l23b-strip { fill: var(--paper-2); stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l23b-spike { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l23b-col { fill: var(--ink-soft); }',
    '.k-fig .l23b-y { fill: var(--ink); }',
    '.k-fig .l23b-vec { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l23b-origin { fill: var(--ink); }',
    '.k-fig .l23b-range { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l23b-open { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l23b-mark { fill: var(--accent); }',
    '.k-fig .l23b-lead { stroke: var(--accent); stroke-width: var(--line-hair); }',
    '.k-fig .l23b-net { fill: var(--ink); }',
    '.k-fig .l23b-disk { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l23b-outer { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 6 4; }',
    '.k-fig .l23b-probe { fill: var(--paper); stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l23b-probe-line { stroke: var(--accent); stroke-width: var(--line-mark); stroke-linecap: round; }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 23b · compressed sensing', css, body: (kk, L) => body(L),
  });

  const S = DATA.smear, D = DATA.sparse, R = DATA.rip, N = DATA.net;
  return [
    { ...fig('moves', [446, 446], 'Three moves against a mistake',
      'Eight bars show how big the mistake h is on each of eight words. The first two, solid, are the words of the true message, sizes 3 and 2.4. The other six, hatched, have sizes 1.2, 1.0, 0.6, 0.5, 0.4 and 0.3. First: the words the message doesn’t use total 4.0, no more than the 5.4 on the message’s words. Second: the important words, the message’s words and the two biggest others, must be canceled by the rest, which an RIP squeeze does badly. Third: so the length on the important words is at most ρ times itself; with ρ = 0.606 a length of 1 is at most 0.61, then 0.37, then 0.22, and on to 0.',
      'Three moves against a mistake: it has to be cheap, it has to be invisible, and on a good enough matrix (ρ below 1) both at once leave it no room.',
      moves, 4), notes: [
      'Here is an imagined mistake, word by word.',
      'It can’t cost more than it saves: the words x doesn’t use total no more than x’s words.',
      'It stores nothing, so the rest must cancel the important words, and RIP makes that weak.',
      'So the important part is at most ρ times itself. Below 1, that means zero.'] },
    fig('smear', [280, 572], 'One word in, six words out',
      `Left, the message x as six horizontal bars over the watchlist free, prize, winner, urgent, claim, wire: urgent is 2.5 and the other five are 0. An arrow labelled W, the squeeze, leads to the three stored numbers y: ${S.y.map(asProse).join(', ')}. An arrow labelled decode leads to the recovered message x tilde, six hatched bars: ${S.back.map(asProse).join(', ')}, three of them negative. A note says that squeezing x tilde gives y back: consistent, and wrong on every word. In motion, the message, the stored numbers, the recovery and the note appear in turn.`,
      'The matching message of least length uses all six words, gives urgent half its count and makes three counts negative. It still squeezes back to exactly the stored numbers.',
      smear, 4),
    fig('sparse', [372, 500], 'Pairs or a running sum',
      `A long strip of ${D.d.toLocaleString('en-US')} word counts with ${D.s} spikes, the words the message uses. On the left, storing the pairs: (word ${D.shown[0].index}, count ${D.shown[0].count}), (word ${D.shown[1].index}, count ${D.shown[1].count}), (word ${D.shown[2].index}, count ${D.shown[2].count}) and so on, ${D.s} pairs in all, which needs the whole message first. On the right, y = Wx as one running sum: ${D.shown.map(s => `${s.count} times the column of W for word ${s.index}`).join(', ')}, plus the rest, equals y, n numbers; the same W for every message. In motion, the columns are added one at a time.`,
      'Storing the pairs means seeing the whole message before choosing what to keep. The squeeze adds each word’s column of W as the word is read, with one W fixed for every message.',
      sparse, 7),
    fig('rip', [330, 516], 'Six columns, one constant',
      `Left, the six unit columns of the icosahedron matrix drawn as arrows from the origin in three dimensions, labelled free, prize, winner, urgent, claim and wire. In three dimensions every pair of lines makes the same angle, with absolute cosine ${fmt(R.constant, 3)}. Right, a number line of the RIP constant for 2s = 2, from 0 to 1. A bracket from 0 up to 1, open at 1, is labelled fewest words certified. A shorter bracket from 0 up to ${fmt(R.threshold, 3)}, open at its end, is labelled linear program certified. The icosahedron's constant ${fmt(R.constant, 3)} is marked on the line, inside the first bracket and just past the end of the second.`,
      `This is a flat picture of arrows in space, so the angles look uneven: prize and winner seem to make one straight line only because of where you stand. In space, the lines through any two columns meet at the same angle, so the constant is ${fmt(R.constant, 3)}. That is below 1, so the fewest-words decoder is certified, but just above ${fmt(R.threshold, 3)}, so the linear program’s result does not cover this matrix.`,
      rip),
    fig('net', [336, 540], 'Counting a net by area',
      `The unit circle with ${N.count} net points chosen greedily at ε = ${N.eps}, each more than ε from the others. Around each point a small disk of radius ${N.eps / 2}; the disks do not overlap. A dashed circle of radius ${1 + N.eps / 2} contains all of them, so comparing areas allows at most ${N.bound} points. One point on the unit circle, in the widest gap, is joined to its nearest net point by a segment of length ${fmt(N.probe_dist)}. In motion, the points appear in the order they are added, then the disks, the dashed circle and the test point.`,
      `The small disks never overlap and all fit inside the dashed circle, so their areas cap the count at ${N.bound}; the greedy net needs only ${N.count}. Even the point farthest from the net is within ε of it.`,
      net, 4),
  ];
};
