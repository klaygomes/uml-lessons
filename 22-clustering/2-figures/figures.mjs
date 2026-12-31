import { readFileSync } from 'node:fs';

const DATA = JSON.parse(readFileSync(new URL('../data/figures.json', import.meta.url), 'utf8'));

export default k => {
  const { g, line, path, rect, circle, text, step, arrow, fmt } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const span = p => (typeof p === 'string' ? esc(p)
    : `<tspan class="l22-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`);
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(span).join('')}</text>`;
  const len = parts => parts.reduce((s, p) => s + (typeof p === 'string' ? p.length : p.sub.length), 0);
  const plate = (x, y, parts, cls = 'k-label', anchor = 'middle') => {
    const w = len(parts) * 7.6 + 8;
    const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w + 4 : x - 4;
    return g({}, rect(left, y - 13, w, 18, { cls: 'k-mask' }), rich(x, y, parts, cls, anchor));
  };
  const T = (x, y, s, cls = 'k-label', anchor = 'start') => text(x, y, s, { anchor, cls });
  const shown = v => (Number.isInteger(v) ? String(v) : String(v));
  const appear = d => ({ k: 'in', d, len: 0.8 });

  const twoAnswers = L => {
    const ph = L.phone, pts = DATA.two_answers.points;
    const panel = (ox, oy, title, sub, groupOf, hulls, dims) => {
      const X = v => ox + 44 + v * 40, Y = v => oy + 140 - v * 40;
      const out = [
        T(ox, oy, title, 'k-name'),
        T(ox, oy + 18, sub, 'k-tick'),
        T(ox, oy + 38, 'payment score', 'k-tick'),
        T(X(0) - 22, Y(2) + 4, '2', 'k-tick', 'end'),
        T(X(0) - 22, Y(0) + 4, '0', 'k-tick', 'end'),
      ];
      hulls(X, Y).forEach(([x, y, w, h]) => out.push(rect(x, y, w, h, { cls: 'l22-hull', rx: 14 })));
      pts.forEach(([x, y], i) => out.push(circle(X(x), Y(y), 6, { cls: groupOf(x, y) ? 'l22-dot-hollow' : 'l22-dot' })));
      dims(X, Y).forEach(([x1, y1, x2, y2, s, lx, ly, anchor]) => out.push(
        line(x1, y1, x2, y2, { cls: 'l22-dim' }),
        x1 === x2 ? line(x1 - 4, y1, x1 + 4, y1, { cls: 'l22-dim' }) : line(x1, y1 - 4, x1, y1 + 4, { cls: 'l22-dim' }),
        x1 === x2 ? line(x2 - 4, y2, x2 + 4, y2, { cls: 'l22-dim' }) : line(x2, y2 - 4, x2, y2 + 4, { cls: 'l22-dim' }),
        T(lx, ly, s, 'k-num', anchor)));
      [0, 1, 2, 3, 4, 5].forEach(v => out.push(T(X(v), oy + 206, String(v), 'k-tick', 'middle')));
      out.push(T(X(5), oy + 224, 'link share', 'k-tick', 'end'));
      return g({}, out);
    };
    const rowHulls = (X, Y) => [0, 2].map(y => [X(0) - 14, Y(y) - 14, 228, 28]);
    const halfHulls = (X, Y) => [0, 3].map(x => [X(x) - 14, Y(2) - 14, 108, 108]);
    const rowDims = (X, Y) => [
      [X(0), Y(0) + 26, X(1), Y(0) + 26, '1', (X(0) + X(1)) / 2, Y(0) + 44, 'middle'],
      [X(5) + 28, Y(2), X(5) + 28, Y(0), '2', X(5) + 36, (Y(0) + Y(2)) / 2 + 4, 'start'],
    ];
    const halfDims = (X, Y) => [
      [X(0), Y(0) + 26, X(5), Y(0) + 26, '5', (X(0) + X(5)) / 2, Y(0) + 44, 'middle'],
    ];
    const second = ph ? [16, 278] : [316, 28];
    return [
      panel(16, 28, 'keep close pairs together', 'first engineer: the two rows', (x, y) => y > 0, rowHulls, rowDims),
      panel(second[0], second[1], 'keep far pairs apart', 'second engineer: the two halves', x => x >= 3, halfHulls, halfDims),
    ];
  };

  const dendrogram = L => {
    const ph = L.phone, Dd = DATA.dendrogram, xs = Dd.xs;
    const x0 = ph ? 56 : 92, x1 = ph ? 200 : 400, base = ph ? 300 : 290, top = ph ? 60 : 50;
    const X = v => x0 + v / 13 * (x1 - x0), Y = h => base - h / 14 * (base - top);
    const ax = x0 - 24;
    const out = [line(ax, Y(0), ax, Y(14), { cls: 'k-axis' }), T(ax, top - 16, 'merge height', 'k-tick')];
    [0, 2, 4, 6, 8, 10, 12, 14].forEach(v => out.push(
      line(ax - 4, Y(v), ax, Y(v), { cls: 'k-axis' }), T(ax - 8, Y(v) + 4, String(v), 'k-tick', 'end')));
    out.push(line(X(0) - 10, base, X(13) + 10, base, { cls: 'k-axis' }));
    const nodes = {};
    xs.forEach((v, i) => {
      nodes[String(i)] = { x: X(v), y: base };
      out.push(circle(X(v), base, 4.5, { cls: 'l22-dot' }),
        T(X(v), base + 20, Dd.names[i], 'k-name', 'middle'), T(X(v), base + 36, String(v), 'k-tick', 'middle'));
    });
    const key = c => c.join(',');
    const said = ['b and c merge at 2', 'd and e merge at 2', 'the pairs merge at 3; average linkage 5, max 7', 'a joins at 6; average linkage 9.5, max 13'];
    Dd.single.forEach(([h, A, B], i) => {
      const a = nodes[key(A)], b = nodes[key(B)], y = Y(h), mx = (a.x + b.x) / 2;
      nodes[key([...A, ...B].sort((p, q) => p - q))] = { x: mx, y };
      const hl = i < 2 ? T(mx, y + 18, shown(h), 'k-num', 'middle') : i === 2 ? T(mx - 6, y - 5, shown(h), 'k-num', 'end') : T(mx + 6, y - 5, shown(h), 'k-num');
      const kids = [path(`M${r2(a.x)} ${r2(a.y)}V${r2(y)}H${r2(b.x)}V${r2(b.y)}`, { cls: 'l22-tree' }), hl];
      if (i >= 2) {
        const av = Dd.average[i][0], mxh = Dd.max[i][0];
        kids.push(line(mx, y, mx, Y(mxh), { cls: 'k-guide' }),
          circle(mx, Y(av), 4.5, { cls: 'l22-avg' }), T(mx + 10, Y(av) + 4, shown(av), 'k-tick'),
          rect(mx - 4.5, Y(mxh) - 4.5, 9, 9, { cls: 'l22-max' }), T(mx + 10, Y(mxh) + 4, shown(mxh), 'k-tick'));
      }
      out.push(step(i + 1, said[i], g({ anim: appear(i + 0.2) }, kids)));
    });
    const cuts = [[4.5, 'k = 2', '{a}, {b, c, d, e}'], [2.5, ph ? 'cut at 2.5' : 'cut at height 2.5', '{a}, {b, c}, {d, e}']];
    const keyY = base + 64;
    cuts.forEach(([h, name, parts], i) => {
      const y = Y(h);
      const kids = [line(ax, y, x1 + 10, y, { cls: 'l22-cut' }), T(x1 + 14, y + 4, name, 'k-label')];
      if (ph) kids.push(T(16, keyY + i * 18, `${name}: ${parts}`, 'k-label'));
      else kids.push(T(x1 + 14, y + 20, parts, 'k-num'));
      out.push(step(5, `a cut at height ${h} gives ${parts}`, g({ anim: appear(4.2 + i * 0.4) }, kids)));
    });
    const lx = ph ? 16 : 384, ly = ph ? keyY + 52 : 64;
    out.push(
      line(lx, ly - 4, lx + 22, ly - 4, { cls: 'l22-tree' }), T(lx + 32, ly, 'single linkage', 'k-label'),
      circle(lx + 11, ly + 18, 4.5, { cls: 'l22-avg' }), T(lx + 32, ly + 22, 'average linkage height', 'k-label'),
      rect(lx + 6.5, ly + 35.5, 9, 9, { cls: 'l22-max' }), T(lx + 32, ly + 44, 'max linkage height', 'k-label'));
    return out;
  };

  const zigzag = L => {
    const ph = L.phone, Z = DATA.zigzag;
    const px0 = ph ? 48 : 64, px1 = ph ? 308 : 568, py0 = ph ? 84 : 56, py1 = ph ? 240 : 220;
    const X = i => (ph ? 72 + i * 36 : 104 + i * 72), Y = v => py1 - v / 120 * (py1 - py0);
    const out = [];
    const lg = (x, y, good, label) => [
      good ? line(x, y - 4, x + 24, y - 4, { cls: 'l22-run' }) : line(x, y - 4, x + 24, y - 4, { cls: 'k-curve-accent' }),
      good ? circle(x + 12, y - 4, 4.5, { cls: 'l22-pt' }) : rect(x + 7.5, y - 8.5, 9, 9, { cls: 'l22-pt-stuck' }),
      T(x + 32, y, label, 'k-label')];
    out.push(lg(16, 22, true, 'start at messages 1 and 2'), lg(ph ? 16 : 316, ph ? 42 : 22, false, 'start at messages 1 and 7'));
    out.push(T(px0, py0 - 14, 'k-means cost', 'k-tick'));
    [0, 40, 80, 120].forEach(v => out.push(line(px0, Y(v), px1, Y(v), { cls: v ? 'k-grid' : 'k-axis' }), T(px0 - 8, Y(v) + 4, String(v), 'k-tick', 'end')));
    out.push(line(px0, Y(Z.best), px1, Y(Z.best), { cls: 'k-guide' }), T(px0 + 4, Y(Z.best) + 15, `best possible: ${Z.best}`, 'k-tick'));
    const names = ph ? ['a1', 'u1', 'a2', 'u2', 'a3', 'u3', 'a4'] : ['assign 1', 'update 1', 'assign 2', 'update 2', 'assign 3', 'update 3', 'assign 4'];
    names.forEach((s, i) => out.push(T(X(i), py1 + 18, s, 'k-tick', 'middle')));
    let ry = py1 + 44;
    if (ph) { out.push(T(16, py1 + 36, 'a: assign step, u: update step', 'k-tick')); ry = py1 + 62; }
    out.push(circle(28, ry - 4, 4.5, { cls: 'l22-pt' }), rect(23.5, ry + 11.5, 9, 9, { cls: 'l22-pt-stuck' }));
    const runs = [[Z.good, true, ry], [Z.stuck, false, ry + 20]];
    const kinds = ['assign', 'update'];
    for (let i = 0; i < Z.good.length; i++) {
      const items = [];
      runs.forEach(([vals, good, rowY]) => {
        if (i >= vals.length) return;
        const v = vals[i], x = X(i), y = Y(v);
        const kids = [];
        if (i) kids.push(line(X(i - 1), Y(vals[i - 1]), x, y, { cls: good ? 'l22-run' : 'k-curve-accent' }));
        kids.push(good ? circle(x, y, 4.5, { cls: 'l22-pt' }) : rect(x - 4.5, y - 4.5, 9, 9, { cls: 'l22-pt-stuck' }));
        kids.push(T(x, rowY, shown(v), good ? 'k-num' : 'k-num-accent', 'middle'));
        if (i === vals.length - 1) {
          kids.push(good ? T(X(i) + 8, y - 12, `stops at ${shown(v)}`, 'k-num', 'end')
            : T(x + 8, y - 10, `stops at ${shown(v)}`, 'k-num-accent', 'start'));
        }
        items.push(step(i + 1, `${good ? 'first' : 'second'} start, ${kinds[i % 2]} step: cost ${shown(v)}`, g({ anim: appear(i + 0.2) }, kids)));
      });
      out.push(items);
    }
    return out;
  };

  const graphCut = L => {
    const ph = L.phone, G = DATA.graph_cut;
    const at = ph
      ? [[88, 72], [208, 72], [148, 160], [148, 290], [88, 378], [208, 378], [208, 474]]
      : [[96, 92], [96, 212], [200, 152], [340, 152], [444, 92], [444, 212], [560, 212]];
    const out = [];
    G.edges.forEach(([r, s, w]) => out.push(line(...at[r], ...at[s], { cls: w === 1 ? 'l22-edge-strong' : 'l22-edge-weak' })));
    const cutLine = (accent, coords) => line(...coords, { cls: accent ? 'l22-cut-accent' : 'l22-cut' });
    if (ph) {
      out.push(
        T(158, 258, '0.2', 'k-num'), T(218, 450, '0.15', 'k-num'),
        cutLine(false, [24, 225, 296, 225]), T(28, 217, `cut ${G.bridge}`, 'k-num'), T(28, 243, '3 against 4', 'k-tick'),
        cutLine(true, [24, 426, 296, 426]), T(28, 418, `mincut: cut ${G.straggler}`, 'k-num-accent'), T(28, 444, '6 against 1', 'k-tick'),
        T(16, 520, 'edges inside each triangle: weight 1', 'k-tick'));
    } else {
      out.push(
        T(236, 144, '0.2', 'k-num', 'middle'), T(482, 204, '0.15', 'k-num', 'middle'),
        cutLine(false, [270, 52, 270, 252]), T(270, 40, `cut ${G.bridge}`, 'k-num', 'middle'), T(270, 272, '3 against 4', 'k-tick', 'middle'),
        cutLine(true, [506, 52, 506, 252]), T(506, 40, `mincut: cut ${G.straggler}`, 'k-num-accent', 'middle'), T(506, 272, '6 against 1', 'k-tick', 'middle'),
        T(16, 300, 'edges inside each triangle: weight 1', 'k-tick'));
    }
    at.forEach(([x, y], v) => out.push(circle(x, y, 18, { cls: 'l22-vertex' }), T(x, y + 5, String(v), 'k-name', 'middle')));
    return out;
  };

  const box = (x, y, w, h, name, sub) => g({},
    rect(x, y, w, h, { cls: 'k-mask-box', rx: 6 }), rect(x, y, w, h, { cls: 'k-box', rx: 6 }),
    T(x + w / 2, y + h / 2 - 3, name, 'k-name', 'middle'), T(x + w / 2, y + h / 2 + 16, sub, 'k-tick', 'middle'));

  const bottleneck = L => {
    const ph = L.phone, sl = L.slug, B = DATA.bottleneck;
    const out = [];
    const boxes = [['message x', 'one of four'], ['cluster C', 'p(C | x)'], ['word y', 'a word of x']];
    const labels = [['compression', 'I(x; C) small'], ['relevance', 'I(C; y) large']];
    if (ph) {
      const ys = [16, 128, 240];
      labels.forEach(([a, b], i) => out.push(arrow(sl, [[160, ys[i] + 56], [160, ys[i + 1] - 2]]),
        T(172, ys[i] + 80, a, 'k-label'), T(172, ys[i] + 98, b, 'k-num')));
      boxes.forEach(([n, s], i) => out.push(box(100, ys[i], 120, 56, n, s)));
    } else {
      const xs = [16, 244, 472];
      labels.forEach(([a, b], i) => out.push(arrow(sl, [[xs[i] + 112, 58], [xs[i + 1] - 2, 58]]),
        T(xs[i] + 170, 46, a, 'k-label', 'middle'), T(xs[i] + 170, 80, b, 'k-num', 'middle')));
      boxes.forEach(([n, s], i) => out.push(box(xs[i], 28, 112, 60, n, s)));
    }
    const ty = ph ? 330 : 124;
    const cols = ph ? [160, 222, 304] : [380, 470, 584];
    const names = ph ? ['one cluster', 'two kinds', 'mixed pairs', 'each alone']
      : ['one cluster for all', 'the two kinds', 'a mixed pairing', 'every message alone'];
    out.push(T(16, ty, `four clusterings, objective at β = ${B.beta}`, 'k-label'));
    out.push(T(16, ty + 26, 'clustering', 'k-tick'), ...['I(x; C)', 'I(C; y)', 'objective'].map((s, j) => T(cols[j], ty + 26, s, 'k-tick', 'end')));
    out.push(line(16, ty + 34, ph ? 304 : 584, ty + 34, { cls: 'k-grid' }));
    B.rows.forEach(([code, a, b, obj], i) => {
      const y = ty + 54 + i * 24;
      if (code === '0011') out.push(rect(8, y - 16, ph ? 304 : 584, 24, { cls: 'k-row-tint' }));
      out.push(T(16, y, names[i], 'k-label'));
      if (!ph) out.push(T(220, y, code, 'k-tick'));
      [a, b, obj].forEach((v, j) => out.push(T(cols[j], y, fmt(v, 3), 'k-num', 'end')));
    });
    return out;
  };

  const d = n => ['d', { sub: String(n) }];
  const Fd = n => ['F(', ...d(n), ')'];
  const node = (x, y, w, h, name, l2, l3) => g({},
    rect(x, y, w, h, { cls: 'k-mask-box', rx: 6 }), rect(x, y, w, h, { cls: 'k-box', rx: 6 }),
    rich(x + 14, y + 24, name, 'k-name'), rich(x + 14, y + 46, l2, 'k-tick'), rich(x + 14, y + 64, l3, 'k-tick'));

  const impossibility = L => {
    const ph = L.phone, sl = L.slug, I = DATA.impossibility;
    const v = o => `ab ${shown(o.ab)}, bc ${shown(o.bc)}, ac ${shown(o.ac)}`;
    const out_ = s => `F: ${s.map(c => `{${c.split('').join(', ')}}`).join(' ')}`;
    const n1 = [[...d(1), ': every message alone'], [v(I.d1)], [out_(I.F1)]];
    const n2 = [[...d(2), ': another partition'], [v(I.d2)], [out_(I.F2)]];
    const n3 = [[...d(3), ' = α ', ...d(2), ' ≥ ', ...d(1)], [`α = ${shown(I.alpha)}: ${v(I.d3)}`], [out_(I.F3)]];
    const out = [];
    if (ph) {
      out.push(T(16, 18, 'example: three messages a, b, c', 'k-tick'));
      out.push(arrow(sl, [[160, 120], [160, 198]]), T(172, 152, 'scale invariance', 'k-label'), rich(172, 170, [...Fd(3), ' = ', ...Fd(2)], 'k-num'));
      out.push(arrow(sl, [[160, 356], [160, 278]]), T(172, 312, 'consistency', 'k-label'), rich(172, 330, [...Fd(3), ' = ', ...Fd(1)], 'k-num'));
      out.push(T(16, 38, 'by richness', 'k-tick'), node(16, 44, 288, 76, ...n2));
      out.push(node(16, 200, 288, 76, ...n3));
      out.push(T(16, 350, 'by richness', 'k-tick'), node(16, 356, 288, 76, ...n1));
      out.push(rect(16, 456, 288, 60, { cls: 'k-box-accent', rx: 6 }), k.cross(36, 486),
        rich(56, 482, ['so ', ...Fd(1), ' = ', ...Fd(3), ' = ', ...Fd(2)], 'k-num-accent'),
        rich(56, 502, ['but ', ...Fd(2), ' ≠ ', ...Fd(1), ' by choice'], 'k-num-accent'));
    } else {
      out.push(T(16, 24, 'the proof, with an example on three messages a, b, c', 'k-tick'));
      out.push(arrow(sl, [[464, 132], [464, 194]]), T(454, 158, 'scale invariance', 'k-label', 'end'), rich(454, 176, [...Fd(3), ' = ', ...Fd(2)], 'k-num', 'end'));
      out.push(arrow(sl, [[136, 132], [136, 234], [342, 234]]), T(240, 206, 'consistency', 'k-label', 'middle'), rich(240, 222, [...Fd(3), ' = ', ...Fd(1)], 'k-num', 'middle'));
      out.push(T(16, 50, 'by richness', 'k-tick'), node(16, 56, 240, 76, ...n1));
      out.push(T(344, 50, 'by richness', 'k-tick'), node(344, 56, 240, 76, ...n2));
      out.push(node(344, 196, 240, 76, ...n3));
      out.push(rect(16, 296, 568, 40, { cls: 'k-box-accent', rx: 6 }), k.cross(40, 316),
        rich(60, 320, ['so ', ...Fd(1), ' = ', ...Fd(3), ' = ', ...Fd(2), ', but ', ...d(2), ' was picked with ', ...Fd(2), ' ≠ ', ...Fd(1)], 'k-num-accent'));
    }
    return out;
  };

  const css = [
    '.k-fig .l22-sub { font-size: var(--text-fig); }',
    '.k-fig .l22-dot { fill: var(--ink); }',
    '.k-fig .l22-dot-hollow { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l22-hull { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l22-dim { stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l22-tree { stroke: var(--ink); stroke-width: var(--line-mark); fill: none; }',
    '.k-fig .l22-avg { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l22-max { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l22-cut { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 6 4; fill: none; }',
    '.k-fig .l22-cut-accent { stroke: var(--accent); stroke-width: var(--line-strong); stroke-dasharray: 6 4; fill: none; }',
    '.k-fig .l22-run { stroke: var(--ink); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l22-pt { fill: var(--ink); }',
    '.k-fig .l22-pt-stuck { fill: var(--accent); }',
    '.k-fig .l22-edge-strong { stroke: var(--ink); stroke-width: var(--line-mark); }',
    '.k-fig .l22-edge-weak { stroke: var(--ink); stroke-width: var(--line-hair); }',
    '.k-fig .l22-vertex { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-strong); }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 22 · clustering', css, body: (kk, L) => body(L),
  });

  return [
    fig('two-answers', [268, 516], 'Two engineers, two splits',
      'The twelve messages drawn twice, as two rows of six dots: link share 0 to 5 across, payment score 0 for the bottom row and 2 for the top row. Left panel, keep close pairs together, the first engineer: each row is outlined as one group, the top row hollow dots and the bottom row solid. Row neighbors are 1 apart and the rows are 2 apart. Right panel, keep far pairs apart, the second engineer: the left half, link share 0 to 2 in both rows, is outlined as one group of solid dots, and the right half, link share 3 to 5, as one group of hollow dots. The two ends of a row are 5 apart.',
      'The same twelve messages split two ways. Solid dots form one group and hollow dots the other: the rows keep every 1-apart neighbor together, and the halves keep the 5-apart ends of each row apart.',
      twoAnswers),
    fig('dendrogram', [340, 466], 'A dendrogram of five messages',
      'Five messages a to e on one score, at 0, 6, 8, 11 and 13, along the bottom. Above them the single-linkage tree, with merge height on a vertical axis: b and c merge at 2, d and e merge at 2, the two pairs merge at 3, and a joins at 6. On the two upper merges, a hollow circle marks the average-linkage height, 5 and 9.5, and a square the max-linkage height, 7 and 13. Two dashed horizontal cuts: at height 4.5, k = 2 gives {a} and {b, c, d, e}; at height 2.5 the cut gives {a}, {b, c} and {d, e}. In motion, the merges appear one at a time, then the two cuts.',
      'Each merge sits at the height where it happened. A horizontal cut through the tree gives a partition: the clusters are the branches it crosses.',
      dendrogram, 5),
    fig('zigzag', [300, 336], 'The k-means cost only goes down',
      'A chart of the k-means cost, 0 to 120, against the steps of two runs on the twelve messages, alternating assign and update. The run that starts at messages 1 and 2, circles on a solid line, goes 84, 32, 26, 23, 23, 20, 20 and stops at 20. The run that starts at messages 1 and 7, squares on a dotted line, goes 110, 35, 35 and stops at 35. A dashed line at 20 is labelled best possible. In motion, both runs advance one step at a time.',
      'Each assign step and each update step either lowers the cost or leaves it alone. Both runs stop at a fixed point, but only the first one reaches the best possible cost.',
      zigzag, 7),
    fig('graph-cut', [310, 536], 'The cheapest cut slices off one message',
      'A similarity graph on seven vertices: a triangle 0, 1, 2 and a triangle 3, 4, 5 with thick edges of weight 1, a thin bridge of weight 0.2 from 2 to 3, and vertex 6 hanging off vertex 5 by a thin edge of weight 0.15. A dashed cut through the bridge splits the vertices 3 against 4 and has cut 0.4. A dashed cut through the edge to vertex 6 splits them 6 against 1 and has cut 0.3; it is marked as the mincut.',
      'The cut counts each edge it crosses twice, once from each side. Slicing off vertex 6 costs 0.3, less than the 0.4 of cutting the bridge between the two triangles, so the mincut picks the lonely vertex.',
      graphCut),
    fig('bottleneck', [260, 466], 'Squeeze the message, keep the words',
      'Three boxes: message x, one of the four messages; cluster C, chosen by p of C given x; and word y, a word of x. The arrow from message to cluster is labelled compression, I of x and C small. The arrow from cluster to word is labelled relevance, I of C and y large. Below, a table of four clusterings with I of x and C, I of C and y, and the objective at beta equal to 2: one cluster for all, 0, 0, 0; the two kinds, 1, 1, minus 1, highlighted; a mixed pairing, 1, 0.191, 0.618; every message alone, 2, 1.191, minus 0.382.',
      'The cluster should forget which message it was but still say a lot about its words. At β = 2 the two kinds have the lowest objective of the four.',
      bottleneck),
    fig('impossibility', [348, 532], 'Three properties cannot all hold',
      'The proof as a diagram. By richness, d 1 makes every message alone and d 2 gives another partition. d 3 is alpha times d 2, with every pair at least as far apart as under d 1. An arrow from d 2 to d 3 says scale invariance: F of d 3 equals F of d 2. An arrow from d 1 to d 3 says consistency: F of d 3 equals F of d 1. A box below says: so F of d 1 equals F of d 3 equals F of d 2, but d 2 was picked with F of d 2 different from F of d 1. Each name carries an example on three messages a, b, c: d 1 puts all pairs at 2 and F gives three singletons; d 2 puts ab at 1, bc at 1.6, ac at 2.6 and F gives a and b together, c alone; with alpha 2, d 3 puts the pairs at 2, 3.2 and 5.2 and F gives a and b together, c alone.',
      'Scale invariance ties d₃ to d₂ and consistency ties it to d₁, so a function with both would have to give d₁ and d₂ the same groups, though richness let us pick d₂ to give different ones. In the example the function keeps the first tie and breaks the second.',
      impossibility),
  ];
};
