export default k => {
  const { g, line, path, rect, circle, text, step } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const rich = (x, y, parts, o = {}) => {
    const { anchor = 'start', cls = 'k-label' } = o;
    const inner = parts.map(p => (typeof p === 'string' ? esc(p)
      : p.sub ? `<tspan class="l6-sub" baseline-shift="-3">${esc(p.sub)}</tspan>`
        : `<tspan class="l6-sub" baseline-shift="5">${esc(p.sup)}</tspan>`)).join('');
    return `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${inner}</text>`;
  };
  const keep = (x, y, r = 4.5) => circle(x, y, r, { cls: 'l6-keep' });
  const junk = (x, y, s = 4.5) => rect(x - s, y - s, 2 * s, 2 * s, { cls: 'l6-junk' });
  const fade = d => ({ k: 'in', d, len: 0.7 });

  const STRIP_XS = [0.051, 0.144, 0.239, 0.286, 0.398, 0.472, 0.561, 0.626, 0.677, 0.737, 0.944, 0.975];
  const T_STAR = 0.6, EPS = 0.1, B0 = 0.561, B1 = 0.626;

  const restriction = L => {
    const ph = L.phone;
    const x0 = ph ? 24 : 40, x1 = ph ? 296 : 320, ly = 150;
    const X = v => x0 + (x1 - x0) * v;
    const cuts = [[0.1, '(1, 1)'], [0.5, '(0, 1)'], [0.9, '(0, 0)']];
    const cw = ph ? 140 : 98, chh = ph ? 52 : 56, gx = ph ? 16 : 372, gy = ph ? 284 : 64, gap = 8;
    const cell = (i, j) => [gx + j * (cw + gap), gy + i * (chh + gap)];
    const vec = { '(0, 0)': [0, 0], '(0, 1)': [0, 1], '(1, 0)': [1, 0], '(1, 1)': [1, 1] };
    const base = Object.entries(vec).map(([s, [i, j]]) => {
      const [cx, cy] = cell(i, j);
      return g({}, rect(cx, cy, cw, chh, { cls: 'k-frame', fill: 'none', rx: 4 }), text(cx + cw / 2, cy + 24, s, { cls: 'k-tick' }));
    });
    const hit = (s, t) => {
      const [i, j] = vec[s], [cx, cy] = cell(i, j);
      return g({}, rect(cx, cy, cw, chh, { cls: 'l6-hit', rx: 4 }), text(cx + cw / 2, cy + 24, s, { cls: 'k-num' }), text(cx + cw / 2, cy + 44, `t = ${t}`, { cls: 'k-tick' }));
    };
    const [mx, my] = cell(1, 0);
    const vy = ph ? gy + 2 * chh + gap + 26 : gy + 2 * chh + gap + 28;
    return [
      text(x0, 40, 'C = {0.3, 0.7}', { anchor: 'start', cls: 'k-name' }),
      line(x0, ly, x1, ly, { cls: 'k-axis' }),
      text(x0, ly + 22, '0', { cls: 'k-tick' }),
      text(x1, ly + 22, '1', { cls: 'k-tick' }),
      [0.3, 0.7].map(v => g({}, circle(X(v), ly, 5, { cls: 'l6-pt' }), text(X(v), ly + 22, String(v), { cls: 'k-num' }))),
      text(x0, ph ? 232 : 236, '1 = junk, 0 = keep', { anchor: 'start', cls: 'k-label' }),
      text(gx, ph ? 270 : 40, 'all four labellings', { anchor: 'start', cls: 'k-name' }),
      base,
      cuts.map(([t, s], n) => [
        step(n + 1, `threshold t = ${t} labels the pair ${s}`,
          g({ anim: fade(0.2 + n * 1.3) }, line(X(t), 96, X(t), ly + 8, { cls: 'k-guide' }), text(X(t), 88, `t = ${t}`, { cls: 'k-num' }), text(X(t), 202, s, { cls: 'k-num' })),
          g({ anim: fade(0.7 + n * 1.3) }, hit(s, t))),
      ]),
      step(4, 'no threshold labels the pair (1, 0): 3 of 4 labellings, not shattered',
        g({ anim: fade(4.2) }, rect(mx, my, cw, chh, { cls: 'l6-miss', rx: 4 }), text(mx + cw / 2, my + 24, '(1, 0)', { cls: 'k-num-accent' }), text(mx + cw / 2, my + 44, 'no threshold', { cls: 'k-num-accent' })),
        g({ anim: fade(4.6) }, text(gx, vy, '3 of 4: not shattered', { anchor: 'start', cls: 'k-num-accent' }))),
    ];
  };

  const strips = L => {
    const ph = L.phone;
    const x0 = ph ? 16 : 40, x1 = ph ? 304 : 560, ly = 170;
    const X = v => x0 + (x1 - x0) * v;
    const sl = X(T_STAR - EPS), sm = X(T_STAR), sr = X(T_STAR + EPS);
    const top = 70, dot = ph ? 3.5 : 4.5;
    const by = 128;
    const head = ph
      ? [text(sm, 36, 'each strip holds', { cls: 'k-label' }), text(sm, 54, 'probability ε = 0.1', { cls: 'k-label' })]
      : [text(sm, 54, 'each strip holds probability ε = 0.1', { cls: 'k-label' })];
    const trapLabel = ph
      ? [text(sr + 8, by + 4, "learner's t", { anchor: 'start', cls: 'k-label' }), text(sr + 8, by + 20, 'lands here', { anchor: 'start', cls: 'k-label' })]
      : [text(sr + 8, by + 4, "the learner's t lands here", { anchor: 'start', cls: 'k-label' })];
    const ky = ph ? 262 : 262;
    return [
      line(x0, ly, x1, ly, { cls: 'k-axis' }),
      [[0, '0'], [0.5, '0.5'], [1, '1']].map(([v, s]) => text(X(v), ly + 22, s, { cls: 'k-tick' })),
      step(1, 'two strips beside the true cut-off t star, each with probability epsilon = 0.1',
        g({ anim: fade(0.2) },
          rect(sl, top, sm - sl, ly - top, { cls: 'l6-strip' }), rect(sm, top, sr - sm, ly - top, { cls: 'l6-strip' }),
          head,
          text(sl - 8, 90, 'left strip', { anchor: 'end', cls: 'k-label' }),
          text(sr + 8, 90, 'right strip', { anchor: 'start', cls: 'k-label' }))),
      line(sm, top, sm, ly + 6, { cls: 'l6-truth' }),
      rich(sm, ly + 44, ['t', { sup: '⋆' }, ' = 0.6'], { anchor: 'middle', cls: 'k-num-ok' }),
      step(2, 'twelve training scores: keep below t star, junk above; each strip gets at least one',
        g({ anim: fade(1.4) }, STRIP_XS.map(x => (x <= T_STAR ? keep(X(x), ly, dot) : junk(X(x), ly, dot - 0.5))))),
      step(3, 'the learner\'s threshold is trapped between the largest keep score and the smallest junk score',
        g({ anim: fade(2.6) },
          path(`M${r2(X(B0))} ${ly - 10}L${r2(X(B0))} ${by}L${r2(X(B1))} ${by}L${r2(X(B1))} ${ly - 10}`, { cls: 'l6-trap' }),
          trapLabel)),
      step(4, 'even the worst trapped threshold makes mistakes only inside one strip',
        g({ anim: fade(3.8) },
          rect(X(B0), by + 10, sm - X(B0), ly - by - 16, { cls: 'l6-err' }),
          text(sl - 8, by + 18, 'mistakes stay', { anchor: 'end', cls: 'k-num-accent' }),
          text(sl - 8, by + 34, 'inside a strip', { anchor: 'end', cls: 'k-num-accent' }))),
      g({}, keep(x0 + 6, ky - 4, dot), text(x0 + 18, ky, 'keep example', { anchor: 'start', cls: 'k-label' }),
        junk(x0 + (ph ? 150 : 170), ky - 4, dot - 0.5), text(x0 + (ph ? 162 : 182), ky, 'junk example', { anchor: 'start', cls: 'k-label' })),
    ];
  };

  const ENDS_XS = [0.04, 0.17, 0.31, 0.48, 0.566, 0.64, 0.71, 0.79, 0.884, 0.93, 0.97];

  const ends = L => {
    const ph = L.phone;
    const x0 = ph ? 16 : 40, x1 = ph ? 304 : 560, ly = 132;
    const X = v => x0 + (x1 - x0) * v;
    const A = 0.55, B = 0.9, H = 0.025, inside = ENDS_XS.filter(x => x >= A && x <= B);
    const lo = Math.min(...inside), hi = Math.max(...inside);
    const dot = ph ? 3.5 : 4.5;
    return [
      line(x0, ly, x1, ly, { cls: 'k-axis' }),
      [[0, '0'], [1, '1']].map(([v, s]) => text(X(v), ly + 22, s, { cls: 'k-tick' })),
      step(1, 'the true junk band from 0.55 to 0.9, with a strip holding half of epsilon at each end',
        g({ anim: fade(0.2) },
          rect(X(A), ly - 56, X(A + H) - X(A), 56, { cls: 'l6-strip' }), rect(X(B - H), ly - 56, X(B) - X(B - H), 56, { cls: 'l6-strip' }),
          line(X(A), ly - 56, X(B), ly - 56, { cls: 'l6-truth' }),
          text(X((A + B) / 2), ly - 66, 'true junk', { cls: 'k-num-ok' }),
          text(X(A) - 8, ly - 34, 'strip ε/2', { anchor: 'end', cls: 'k-label' }),
          text(X(B) + (ph ? -2 : 8), ph ? ly - 82 : ly - 34, 'strip ε/2', { anchor: ph ? 'end' : 'start', cls: 'k-label' }))),
      step(2, 'training scores: keep outside the band, junk inside; each end strip gets one',
        g({ anim: fade(1.4) }, ENDS_XS.map(x => (x < A || x > B ? keep(X(x), ly, dot) : junk(X(x), ly, dot - 0.5))))),
      step(3, 'the tightest interval runs from the lowest junk score to the highest, so only two small ends are missed',
        g({ anim: fade(2.6) },
          path(`M${r2(X(lo))} ${ly + 10}L${r2(X(lo))} ${ly + 36}L${r2(X(hi))} ${ly + 36}L${r2(X(hi))} ${ly + 10}`, { cls: 'l6-trap' }),
          text(ph ? 304 : X((lo + hi) / 2), ly + 56, 'learned: lowest to highest junk', { anchor: ph ? 'end' : 'middle', cls: 'k-label' }))),
      g({}, keep(x0 + 6, ly + 88, dot), text(x0 + 18, ly + 92, 'keep', { anchor: 'start', cls: 'k-label' }),
        junk(x0 + 76, ly + 88, dot - 0.5), text(x0 + 88, ly + 92, 'junk', { anchor: 'start', cls: 'k-label' })),
    ];
  };

  const DIAMOND = { top: [0, 1], right: [1, 0], bottom: [0, -1], left: [-1, 0] };
  const LABELLINGS = [['top', 'bottom'], ['top', 'right', 'bottom'], ['right']];
  const FIVE = [[0.47, 0.005], [0.988, 0.388], [0.468, 0.441], [0.031, 0.901], [0.492, 0.978]];
  const EXTREME = [[0, 'lowest'], [1, 'rightmost'], [3, 'leftmost'], [4, 'highest']];
  const C5 = 2;

  const rectangles = L => {
    const ph = L.phone;
    const s = 30, cy = ph ? 112 : 136, pad = 10;
    const cxs = ph ? [56, 160, 264] : [60, 170, 280];
    const mini = (cx, set) => {
      const pts = Object.entries(DIAMOND).map(([n, [a, b]]) => [n, cx + a * s, cy - b * s]);
      const on = pts.filter(([n]) => set.includes(n));
      const xs = on.map(p => p[1]), ys = on.map(p => p[2]);
      return [
        rect(Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) - Math.min(...xs) + 2 * pad, Math.max(...ys) - Math.min(...ys) + 2 * pad, { cls: 'l6-rect', rx: 2 }),
        pts.map(([n, x, y]) => (set.includes(n) ? junk(x, y) : keep(x, y))),
      ];
    };
    const px = ph ? 24 : 344, pw = ph ? 272 : 232, py = ph ? 312 : 72, phh = 200;
    const X = u => px + pw * u, Y = v => py + phh - phh * v;
    const lab = {
      lowest: (x, y) => [x + 14, y - 12, 'start'],
      rightmost: (x, y) => [x - 6, y - 14, 'end'],
      leftmost: (x, y) => [x + 14, y + 4, 'start'],
      highest: (x, y) => [x + 12, y - 14, 'start'],
    };
    const ys0 = FIVE.filter((_, i) => i !== C5);
    const bx0 = X(Math.min(...ys0.map(p => p[0]))), bx1 = X(Math.max(...ys0.map(p => p[0])));
    const by0 = Y(Math.max(...ys0.map(p => p[1]))), by1 = Y(Math.min(...ys0.map(p => p[1])));
    const [c5x, c5y] = [X(FIVE[C5][0]), Y(FIVE[C5][1])];
    const ny = ph ? py + phh + 46 : py + phh + 46;
    const ly = ph ? 610 : 348;
    return [
      text(ph ? 16 : 24, 40, 'four points in a diamond', { anchor: 'start', cls: 'k-name' }),
      LABELLINGS.map((set, i) => step(i + 1, `a rectangle wraps exactly the junk points: ${set.join(', ')}`,
        g({ anim: fade(0.2 + i * 1.1) }, mini(cxs[i], set)))),
      text(ph ? 16 : 24, ph ? 186 : 212, '3 of the 16 labellings, each', { anchor: 'start', cls: 'k-label' }),
      text(ph ? 16 : 24, ph ? 204 : 230, 'made by some rectangle', { anchor: 'start', cls: 'k-label' }),
      text(ph ? 16 : 24, ph ? 232 : 262, '16 of 16: shattered', { anchor: 'start', cls: 'k-num' }),
      text(ph ? 16 : px, ph ? 274 : 40, 'any five points', { anchor: 'start', cls: 'k-name' }),
      rich(px + pw, py + phh + 22, ['spam score x', { sub: '1' }], { anchor: 'end', cls: 'k-tick' }),
      rich(px, py - 10, ['reputation x', { sub: '2' }], { anchor: 'start', cls: 'k-tick' }),
      step(4, 'pick the leftmost, rightmost, lowest and highest points',
        g({ anim: fade(3.6) }, EXTREME.map(([i, n]) => {
          const x = X(FIVE[i][0]), y = Y(FIVE[i][1]), [tx, ty, a] = lab[n](x, y);
          return g({}, circle(x, y, 9, { cls: 'l6-ring' }), text(tx, ty, n, { anchor: a, cls: 'k-label' }));
        }))),
      step(5, 'the tightest rectangle around those four spans both ranges',
        g({ anim: fade(4.8) }, rect(bx0, by0, bx1 - bx0, by1 - by0, { cls: 'l6-bbox' }))),
      FIVE.map((p, i) => (i === C5 ? keep(X(p[0]), Y(p[1])) : junk(X(p[0]), Y(p[1])))),
      rich(c5x + 14, c5y + 4, ['c', { sub: '5' }], { cls: 'k-num' }),
      step(6, 'c 5 is keep but lies inside every rectangle holding the other four: impossible',
        g({ anim: fade(6) },
          circle(c5x, c5y, 10, { cls: 'l6-ring-accent' }),
          rich(ph ? 16 : px, ny, ['c', { sub: '5' }, ' is keep, but any rectangle'], { cls: 'k-num-accent' }),
          text(ph ? 16 : px, ny + 18, 'holding the other four holds it', { anchor: 'start', cls: 'k-num-accent' }))),
      g({}, junk(ph ? 22 : 30, ly - 4), text(ph ? 34 : 42, ly, 'junk', { anchor: 'start', cls: 'k-label' }),
        keep(ph ? 102 : 110, ly - 4), text(ph ? 114 : 122, ly, 'keep', { anchor: 'start', cls: 'k-label' })),
    ];
  };

  const STATEMENTS = [
    ['1', 'uniform', 'convergence'],
    ['2', 'ERM: agnostic', 'PAC learner'],
    ['3', 'agnostic PAC', 'learnable'],
    ['4', 'PAC', 'learnable'],
    ['5', 'ERM: PAC', 'learner'],
    ['6', 'finite VC', 'dimension'],
  ];

  const theoremMap = L => {
    const ph = L.phone, sl = L.slug;
    const w = ph ? 128 : 168, h = 64;
    const cols = ph ? [32, 176] : [24, 216, 408];
    const rows = ph ? [40, 144, 248] : [48, 160, 272];
    const at = ph
      ? { 1: [0, 0], 2: [1, 0], 5: [0, 1], 3: [1, 1], 6: [0, 2], 4: [1, 2] }
      : { 1: [0, 0], 2: [1, 0], 3: [2, 0], 5: [1, 1], 4: [2, 1], 6: [1, 2] };
    const B = n => { const [c, r] = at[n]; return { x: cols[c], y: rows[r], cx: cols[c] + w / 2, cy: rows[r] + h / 2, r: cols[c] + w, b: rows[r] + h }; };
    const node = ([n, a, b]) => {
      const p = B(n);
      return g({}, rect(p.x, p.y, w, h, { cls: 'k-mask-box', rx: 6 }), rect(p.x, p.y, w, h, { cls: 'k-box', rx: 6 }),
        text(p.x + 10, p.y + 17, n, { anchor: 'start', cls: 'k-num' }),
        text(p.cx, p.y + 32, a, { cls: 'k-name' }), text(p.cx, p.y + 52, b, { cls: 'k-name' }));
    };
    const el = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${r2(x)} ${r2(y)}`).join('');
    const elbow = pts => {
      let d = `M${pts[0][0]} ${pts[0][1]}`;
      for (let i = 1; i < pts.length - 1; i++) {
        const [px, py] = pts[i - 1], [x, y] = pts[i], [nx, ny] = pts[i + 1];
        const ax = Math.sign(x - px) * 8, ay = Math.sign(y - py) * 8, bx = Math.sign(nx - x) * 8, by = Math.sign(ny - y) * 8;
        d += `L${x - ax} ${y - ay}Q${x} ${y} ${x + bx} ${y + by}`;
      }
      const [lx, ly] = pts[pts.length - 1];
      return d + `L${lx} ${ly}`;
    };
    const head = tone => `url(#${sl}-arrow${tone ? '-' + tone : ''})`;
    const solid = d => path(d, { cls: 'k-arrow', 'marker-end': head('') });
    const p = n => B(n);
    let easy, hard, labelAt;
    if (!ph) {
      easy = [
        el([[p(1).r, p(1).cy], [p(2).x, p(2).cy]]),
        el([[p(2).r, p(2).cy], [p(3).x, p(3).cy]]),
        el([[p(2).cx, p(2).b], [p(5).cx, p(5).y]]),
        el([[p(3).cx, p(3).b], [p(4).cx, p(4).y]]),
        el([[p(5).cx, p(5).b], [p(6).cx, p(6).y]]),
        elbow([[p(4).cx, p(4).b], [p(4).cx, p(6).cy], [p(6).r, p(6).cy]]),
      ];
      hard = elbow([[p(6).x, p(6).cy], [p(1).cx, p(6).cy], [p(1).cx, p(1).b]]);
      labelAt = [p(1).cx + 10, (p(1).b + p(6).y) / 2 + 4, 'start'];
    } else {
      const a1 = p(2).x + w / 3, a2 = p(2).x + 2 * w / 3, mid = (p(2).b + p(3).y) / 2;
      easy = [
        el([[p(1).r, p(1).cy], [p(2).x, p(2).cy]]),
        el([[a2, p(2).b], [a2, p(3).y]]),
        elbow([[a1, p(2).b], [a1, mid], [p(5).cx, mid], [p(5).cx, p(5).y]]),
        el([[p(3).cx, p(3).b], [p(4).cx, p(4).y]]),
        el([[p(5).cx, p(5).b], [p(6).cx, p(6).y]]),
        el([[p(4).x, p(4).cy], [p(6).r, p(6).cy]]),
      ];
      const low = p(6).b + 20;
      hard = elbow([[p(6).cx, p(6).b], [p(6).cx, low], [12, low], [12, p(1).cy], [p(1).x, p(1).cy]]);
      labelAt = [p(6).cx - 8, low + 22, 'end'];
    }
    const lyy = ph ? 400 : 380;
    const label = 'later on';
    const lw = label.length * 7.44 + 8;
    const lx = labelAt[2] === 'start' ? labelAt[0] - 4 : labelAt[0] - lw + 4;
    return [
      easy.map(solid),
      path(hard, { cls: 'k-arrow k-accent l6-hard', 'marker-end': head('accent') }),
      rect(lx, labelAt[1] - 13, lw, 18, { cls: 'k-mask' }),
      text(labelAt[0], labelAt[1], label, { anchor: labelAt[2], cls: 'k-num-accent' }),
      STATEMENTS.map(node),
      g({}, path(`M${ph ? 16 : 24} ${lyy - 4}L${ph ? 48 : 56} ${lyy - 4}`, { cls: 'k-arrow', 'marker-end': head('') }),
        text(ph ? 56 : 64, lyy, 'implies: a short step', { anchor: 'start', cls: 'k-label' })),
      g({}, path(`M${ph ? 16 : 24} ${lyy + 20}L${ph ? 48 : 56} ${lyy + 20}`, { cls: 'k-arrow k-accent l6-hard', 'marker-end': head('accent') }),
        text(ph ? 56 : 64, lyy + 24, 'implies: the hard step', { anchor: 'start', cls: 'k-label' })),
    ];
  };

  const css = [
    '.k-fig .l6-sub { font-size: var(--text-fig); }',
    '.k-fig .l6-pt { fill: var(--ink); }',
    '.k-fig .l6-keep { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l6-junk { fill: var(--ink); }',
    '.k-fig .l6-hit { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l6-miss { fill: var(--paper); stroke: var(--accent); stroke-width: var(--line-strong); stroke-dasharray: 5 4; }',
    '.k-fig .l6-strip { fill: var(--paper-2); stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l6-truth { stroke: var(--ok); stroke-width: var(--line-mark); }',
    '.k-fig .l6-trap { fill: none; stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l6-err { fill: var(--accent-soft); stroke: var(--accent); stroke-width: var(--line-strong); }',
    '.k-fig .l6-rect { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l6-bbox { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 6 4; }',
    '.k-fig .l6-ring { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l6-ring-accent { fill: none; stroke: var(--accent); stroke-width: var(--line-mark); }',
    '.k-fig .l6-hard { stroke-dasharray: 6 4; stroke-width: var(--line-strong); }',
  ].join(' ');
  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 6a · the VC dimension', css, body: (kk, L) => body(L),
  });

  return [
    fig('restriction', [262, 440], 'Three labellings out of four',
      'Thresholds tried in the three gaps around the scores 0.3 and 0.7: a cut-off at 0.1 labels the pair (1, 1), at 0.5 it labels (0, 1), at 0.9 it labels (0, 0); of the four labellings of the pair, (1, 0) is never made, so thresholds make 3 of 4.',
      'One threshold per gap finds every labelling the class can make. Three gaps, three of the four pairs, and nobody makes (1, 0): junk at 0.3, keep at 0.7.',
      restriction, 4),
    fig('strips', [282, 276], 'One example in each strip',
      'The score line from 0 to 1 with the true cut-off t star at 0.6 and two strips beside it, from 0.5 to 0.6 and from 0.6 to 0.7, each holding probability epsilon = 0.1 for uniform scores; twelve training scores, keep below 0.6 and junk above, put at least one example in each strip; the learner\'s threshold is trapped between the largest keep score 0.561 and the smallest junk score 0.626, and even the worst trapped threshold, at 0.561, is wrong only on scores from 0.561 to 0.6, inside the left strip.',
      'Twelve training scores with the true cut-off at 0.6 and uniform scores, so each strip of width 0.1 holds probability ε = 0.1. Both strips received an example, so any threshold with no training mistakes sits between the largest keep score and the smallest junk score. Even the worst of them is wrong only inside one strip.',
      strips, 4),
    fig('ends', [240, 240], 'One strip at each end',
      'The score line with the true junk band from 0.55 to 0.9 and a narrow strip holding half of epsilon at each end; training scores keep outside and junk inside, one in each strip; the learned interval runs from the lowest junk score to the highest and misses only two small pieces at the ends.',
      'The learned interval runs from the lowest junk example to the highest. With a junk example in each end strip, what it misses is at most ε/2 on each side.',
      ends, 3),
    fig('rectangles', [364, 628], 'Four points yes, five points no',
      'Left, four points in a diamond and three of their sixteen labellings, each made by a rectangle around exactly the junk points, including top and bottom without left and right; all sixteen are made, so the diamond is shattered. Right, five points: the leftmost, rightmost, lowest and highest are picked, and the tightest rectangle around them also holds the fifth point, c 5, so the labelling with c 5 keep and the rest junk is impossible.',
      'A diamond of four points is shattered: for each choice of junk points a rectangle can pull in one edge to leave out any other point. With five points, take the leftmost, rightmost, lowest and highest. Any rectangle that holds those four spans both ranges, so it also holds the point left over, c₅, which therefore cannot be keep.',
      rectangles, 6),
    fig('theorem-map', [420, 440], 'Six statements, one property',
      'The six statements of the fundamental theorem as boxes: 1 uniform convergence, 2 any ERM rule is an agnostic PAC learner, 3 agnostic PAC learnable, 4 PAC learnable, 5 any ERM rule is a PAC learner, 6 finite VC dimension; solid arrows for the short steps 1 to 2, 2 to 3, 3 to 4, 2 to 5, 4 to 6 and 5 to 6, and a dashed arrow for the hard step 6 to 1, proved later on; following the arrows from any statement reaches every other.',
      'Each arrow says one statement implies another. Six of them are short steps. The dashed arrow from a finite VC dimension back to uniform convergence is the hard one, proved later on. Follow the arrows from any box and you reach every other box, so the six statements say the same thing.',
      theoremMap),
  ];
};
