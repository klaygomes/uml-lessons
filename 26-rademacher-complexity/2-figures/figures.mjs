import { readFileSync } from 'node:fs';

const DATA = JSON.parse(readFileSync(new URL('../data/figures.json', import.meta.url), 'utf8'));

export default k => {
  const { g, line, path, rect, circle, text, step, arrow, axes, fmt } = k;
  const T = (x, y, s, cls = 'k-label', anchor = 'start') => {
    const out = text(x, y, s, { anchor, cls });
    return /k-math|k-note/.test(cls) ? String(out).replace(/ᵢ/g, '<tspan baseline-shift="sub" font-size="70%">i</tspan>') : out;
  };
  const r2 = v => Math.round(v * 100) / 100;
  const minus = s => String(s).replace(/-/g, '−');
  const appear = (d, len = 0.8) => ({ k: 'in', d, len });
  const sub = ['₁', '₂', '₃', '₄', '₅', '₆'];

  const cell = (x, y, s, v, bold) => [
    rect(x - s / 2, y - s / 2, s, s, { cls: 'l26-cell' }),
    T(x, y + 4, String(v), bold && v ? 'l26-one' : 'k-tick', 'middle'),
  ];

  const split = L => {
    const ph = L.phone, D = DATA.split;
    const cw = ph ? 30 : 44, x0 = ph ? 76 : 132, gx = ph ? 306 : 470, top = ph ? 70 : 62;
    const X = i => x0 + i * cw + cw / 2;
    const rows = ['h1', 'h2', 'h3'];
    const ry = i => top + 48 + i * (ph ? 38 : 40);
    const out = [];
    D.sigma.forEach((s, i) => {
      if (s > 0) out.push(rect(X(i) - cw / 2 + 2, top - 30, cw - 4, ry(2) - top + 52, { cls: 'l26-half' }));
    });
    out.push(T(ph ? 16 : 16, top - 4, ph ? 'example' : 'example i', 'k-tick'));
    out.push(T(ph ? 16 : 16, top + 18, 'sign σᵢ', 'k-tick'));
    D.sigma.forEach((s, i) => {
      out.push(T(X(i), top - 4, String(i + 1), 'k-tick', 'middle'));
      out.push(T(X(i), top + 18, s > 0 ? '+1' : '−1', 'k-num', 'middle'));
    });
    out.push(T(gx, top + 18, 'gap', 'k-name', 'end'));
    rows.forEach((n, r) => {
      const y = ry(r);
      out.push(T(ph ? 16 : 16, y + 4, `h${sub[r]}`, 'k-name'));
      D.loss[n].forEach((v, i) => out.push(...cell(X(i), y, ph ? 24 : 28, v, true)));
      out.push(T(gx, y + 4, minus(D.gaps[n]), n === 'h3' ? 'k-num-accent' : 'k-num', 'end'));
    });
    const ky = ry(2) + (ph ? 46 : 48);
    out.push(rect(ph ? 16 : 16, ky - 10, 14, 14, { cls: 'l26-half-key' }), T((ph ? 16 : 16) + 22, ky + 2, ph ? 'first half, σᵢ = +1' : 'first half: σᵢ = +1; the rest, σᵢ = −1, form the second', 'k-tick'));
    if (ph) out.push(T(38, ky + 20, 'second half, σᵢ = −1', 'k-tick'));
    const fy = ph ? ky + 58 : ky + 38;
    out.push(T(ph ? 16 : 132, fy, 'gap = (2/m) Σᵢ σᵢ aᵢ', 'k-math'));
    out.push(T(ph ? 16 : 132, fy + 26, 'aᵢ: entry i of the loss vector', 'k-note'));
    return out;
  };

  const signArrow = (sl, x, y, s) => s > 0
    ? arrow(sl, [[x, y + 12], [x, y - 12]], { cls: 'l26-sign' })
    : arrow(sl, [[x, y - 12], [x, y + 12]], { cls: 'l26-sign' });

  const fitNoise = L => {
    const ph = L.phone, sl = L.slug, D = DATA.fit_noise;
    const cw = 30;
    const panel = (x0, y0, title, rows, scoreX) => {
      const X = i => x0 + i * cw + cw / 2;
      const out = [T(x0 - 34, y0, title, 'k-name')];
      D.sigma.forEach((s, i) => out.push(signArrow(sl, X(i), y0 + 30, s)));
      out.push(T(scoreX, y0 + 34, 'fit', 'k-tick', 'end'));
      rows.forEach(([name, vec, score, best], r) => {
        const y = y0 + 74 + r * 32;
        if (best) out.push(rect(x0 - 46, y - 15, scoreX - x0 + 52, 30, { cls: 'k-row-tint' }));
        out.push(T(x0 - 10, y + 4, name, 'k-label', 'end'));
        vec.forEach((v, i) => out.push(...cell(X(i), y, 24, v, true)));
        out.push(T(scoreX, y + 4, score, best ? 'k-num-accent' : 'k-num', 'end'));
      });
      return out;
    };
    const left = [['h₁', DATA.split.loss.h1, D.scores.h1], ['h₂', DATA.split.loss.h2, D.scores.h2], ['h₃', DATA.split.loss.h3, D.scores.h3, true]];
    const right = [['best', D.every, D.every_score, true]];
    const L1 = ph ? [54, 28, 296] : [58, 34, 280];
    const R1 = ph ? [54, 238, 296] : [362, 34, 584];
    const out = [
      ...panel(L1[0], L1[1], 'three filters', left, L1[2]),
      ...panel(R1[0], R1[1], 'every loss vector', right, R1[2]),
    ];
    const ny = ph ? 368 : 196, nx = ph ? 20 : 328;
    out.push(T(nx, ny, 'fit = (1/m) Σᵢ σᵢ aᵢ', 'k-math'));
    out.push(T(nx, ny + 24, ph ? 'arrow up: σᵢ = +1; down: σᵢ = −1' : 'arrow up: σᵢ = +1, down: σᵢ = −1', 'k-tick'));
    out.push(T(nx, ny + 44, ph ? 'tinted row: the best fit' : 'tinted row: the class’s best fit', 'k-tick'));
    return out;
  };

  const ghost = L => {
    const ph = L.phone, sl = L.slug;
    const sw = [1, 4];
    const bw = ph ? 34 : 48, bh = 34, gap = ph ? 44 : 72, x0 = ph ? 56 : 140;
    const yT = ph ? 48 : 46, yB = ph ? 140 : 136;
    const X = j => x0 + j * gap + bw / 2;
    const bx = (j, y, s, cls) => g({}, rect(X(j) - bw / 2, y, bw, bh, { cls: 'k-mask-box', rx: 6 }), rect(X(j) - bw / 2, y, bw, bh, { cls, rx: 6 }), T(X(j), y + bh / 2 + 5, s, 'k-label', 'middle'));
    const out = [
      T(16, yT + bh / 2 + 5, 'S', 'k-name'),
      T(16, yB + bh / 2 + 5, 'S′', 'k-name'),
    ];
    if (!ph) out.push(T(16, yB + bh + 18, 'ghost sample', 'k-tick'));
    const sy = yB + bh + (ph ? 30 : 50);
    out.push(T(16, sy, 'σⱼ', 'k-math'));
    for (let j = 0; j < 6; j++) {
      out.push(line(X(j), yT + bh, X(j), yB, { cls: 'l26-pair' }));
      if (!sw.includes(j)) {
        out.push(bx(j, yT, `z${sub[j]}`, 'k-box'), bx(j, yB, `z′${sub[j]}`, 'k-box'));
        out.push(T(X(j), sy, '+1', 'k-num', 'middle'));
      }
    }
    const d = yB - yT;
    const swapStep = (n, j) => step(n, `pair ${j + 1} swapped: z${sub[j]} and z′${sub[j]} change rows`,
      g({ anim: { k: 'move', dy: d, d: n - 1 + 0.2, len: 0.9 } }, bx(j, yT, `z′${sub[j]}`, 'k-box-accent')),
      g({ anim: { k: 'move', dy: -d, d: n - 1 + 0.2, len: 0.9 } }, bx(j, yB, `z${sub[j]}`, 'k-box-accent')));
    const curl = j => {
      const xl = X(j) - bw / 2 - (ph ? 3 : 8), xr = X(j) + bw / 2 + (ph ? 3 : 8), b = ph ? 5 : 12;
      return [
        path(`M${xl} ${yT + 8}C${xl - b} ${yT + bh + 8} ${xl - b} ${yB - 8} ${xl} ${yB + 4}`, { cls: 'k-arrow k-accent', 'marker-end': `url(#${sl}-arrow-accent)` }),
        path(`M${xr} ${yB + bh - 8}C${xr + b} ${yB - 8} ${xr + b} ${yT + bh + 8} ${xr} ${yT + bh - 4}`, { cls: 'k-arrow k-accent', 'marker-end': `url(#${sl}-arrow-accent)` }),
      ];
    };
    const ny = sy + (ph ? 34 : 38);
    const notes = ph ? [
      T(16, ny, 'a swapped pair: term j', 'k-tick'),
      T(16, ny + 22, 'f(z′ⱼ) − f(zⱼ) becomes f(zⱼ) − f(z′ⱼ)', 'k-math-sm'),
      T(16, ny + 46, 'all 2m examples keep the same', 'k-tick'),
      T(16, ny + 64, 'distribution, so the average is the same', 'k-tick'),
    ] : [
      T(16, ny, 'a swapped pair turns term j', 'k-tick'),
      T(16, ny + 24, 'f(z′ⱼ) − f(zⱼ) into f(zⱼ) − f(z′ⱼ)', 'k-math-sm'),
      T(16, ny + 50, 'the 2m examples keep the same distribution, so the average does not change', 'k-tick'),
    ];
    const signs = step(3, 'the swapped pairs carry the sign −1', g({ anim: appear(2.2) },
      ...sw.flatMap(curl),
      ...sw.map(j => T(X(j), sy, '−1', 'k-num-accent', 'middle'))));
    const note = step(3, 'a swap changes the sign of the term, not the distribution', g({ anim: appear(2.6) }, ...notes));
    return [...out, swapStep(1, sw[0]), swapStep(2, sw[1]), signs, note];
  };

  const boundedDifferences = L => {
    const ph = L.phone, D = DATA.bounded_differences;
    const F = s => { const [a, b] = s.split('/').map(Number); return b ? a / b : a; };
    const P = ph ? k.plot({ x: 64, y: 226, w: 220, h: 220, xs: [-0.4, 3.4], ys: [1.5, 3.15] })
      : k.plot({ x: 70, y: 56, w: 250, h: 200, xs: [-0.4, 3.4], ys: [1.5, 3.15] });
    const out = [
      axes(P, { zero: false, xTicks: [[0, '0'], [1, '1'], [2, '2'], [3, '3']], yTicks: [[1.5, '1.5'], [2, '2'], [2.5, '2.5'], [3, '3']] }),
      line(P.x0, P.y0, P.x0, P.y1, { cls: 'k-axis' }),
      T(P.x1, P.y1 + 36, 'inputs revealed, k', 'k-tick', 'end'),
    ];
    D.path.forEach((v, i) => out.push(T(P.X(i + 1), P.y1 + 54, `x${sub[i]} = ${v}`, 'k-tick', 'middle')));
    const y0 = F(D.start);
    out.push(circle(P.X(0), P.Y(y0), 5, { cls: 'l26-dot' }), T(P.X(0) + 10, P.Y(y0) - 12, 'E[f] = 19/9', 'k-num'));
    const items = D.steps.map((s, i) => {
      const x = P.X(i + 1), opts = s.options.map(F), lo = Math.min(...opts), hi = Math.max(...opts), to = F(s.to);
      const kid = [
        line(P.X(i), P.Y(F(s.from)), x, P.Y(to), { cls: 'l26-path' }),
      ];
      if (hi > lo) kid.push(rect(x - 7, P.Y(hi), 14, P.Y(lo) - P.Y(hi), { cls: 'l26-band' }));
      opts.forEach(o => { if (Math.abs(o - to) > 1e-9) kid.push(circle(x, P.Y(o), 4.5, { cls: 'l26-hollow' })); });
      kid.push(circle(x, P.Y(to), 5, { cls: 'l26-dot' }));
      if (i === 0) kid.push(T(x, P.Y(to) + 22, 'still 19/9', 'k-num', 'middle'));
      if (i === 1) kid.push(T(x - 12, P.Y(1.75) + 4, 'band 2/3', 'k-num', 'end'));
      if (i === 2) kid.push(T(x - 12, P.Y(2.6) + 4, 'band 1 = c', 'k-num-accent', 'end'));
      if (i === 2 && !ph) kid.push(T(x - 20, P.Y(to) + 24, 'f(0, 1, 1) = 2', 'k-num'));
      return step(i + 1, `input ${i + 1} revealed: the average moves inside a band of height ${s.width}`, g({ anim: appear(i + 0.2) }, ...kid));
    });
    const nx = ph ? 16 : 404, ny = ph ? 26 : 70;
    const lines = ph
      ? [['f: number of distinct values', 0], ['among 3 inputs, each 0, 1 or 2', 20], ['dot: average of f with the', 52], ['first k inputs fixed', 72], ['band: where the next input can', 104], ['move the dot; height at most c', 124], ['last dot: f(0, 1, 1) = 2', 156]]
      : [['dot: average of f with', 0], ['the first k inputs fixed', 20], ['band: where the next', 52], ['input can move the dot;', 72], ['height at most c = 1', 92]];
    if (!ph) out.push(T(16, 22, 'f = number of distinct values among 3 inputs, each 0, 1 or 2', 'k-label'));
    const notes = lines.map(([t, dy]) => T(nx, ny + dy, t, 'k-label'));
    return [...notes, ...out, ...items];
  };

  const calculus = L => {
    const ph = L.phone, sl = L.slug;
    const cw = ph ? 288 : 278, ch = ph ? 136 : 136;
    const pos = i => ph ? [16, 8 + i * (ch + 8)] : [16 + (i % 2) * (cw + 12), 8 + Math.floor(i / 2) * (ch + 10)];
    const dots = (pts, cls) => pts.map(([x, y]) => circle(x, y, 3.5, { cls }));
    const cloud = [[0, 0], [10, -8], [18, 4], [6, 10], [-6, 6]];
    const pics = [
      (x, y) => [
        ...dots(cloud.map(([a, b]) => [x + 14 + a, y + 50 + b * 0.8]), 'l26-hollow'),
        ...dots(cloud.map(([a, b]) => [x + 54 + a * 1.8, y + 34 + b * 1.6]), 'l26-dot'),
        arrow(sl, [[x + 32, y + 44], [x + 48, y + 44]], {}),
      ],
      (x, y) => {
        const hull = [[x + 10, y + 56], [x + 40, y + 20], [x + 82, y + 34], [x + 66, y + 66]];
        const d = hull.map(([a, b], i) => `${i ? 'L' : 'M'}${a} ${b}`).join('') + 'Z';
        return [path(d, { cls: 'l26-hull' }), ...dots(hull, 'l26-dot'), ...dots([[x + 40, y + 46], [x + 58, y + 40], [x + 30, y + 52]], 'l26-hollow')];
      },
      (x, y) => {
        const c = [x + 46, y + 44];
        const pts = [[-20, -12], [16, -18], [24, 10], [-6, 20], [-24, 8], [4, -4]];
        return [
          circle(c[0], c[1], 30, { cls: 'l26-ring' }),
          ...dots(pts.map(([a, b]) => [c[0] + a, c[1] + b]), 'l26-dot'),
          path(`M${c[0] - 5} ${c[1] - 5}L${c[0] + 5} ${c[1] + 5}M${c[0] + 5} ${c[1] - 5}L${c[0] - 5} ${c[1] + 5}`, { cls: 'l26-mean' }),
          line(c[0], c[1], c[0] + 26, c[1] + 15, { cls: 'l26-radius' }),
          T(c[0], c[1] + 52, 'spread', 'k-tick', 'middle'),
        ];
      },
      (x, y) => [
        line(x + 6, y + 72, x + 92, y + 72, { cls: 'k-axis' }),
        line(x + 10, y + 76, x + 10, y + 10, { cls: 'k-axis' }),
        path(`M${x + 10} ${y + 22}L${x + 34} ${y + 22}L${x + 70} ${y + 58}L${x + 92} ${y + 58}`, { cls: 'k-curve' }),
      ],
    ];
    const words = [
      ['1  shift and scale', ['moving: no change', 'stretch by −3: R × 3', '0.1823 → 0.5469']],
      ['2  mixing', ['mixes of the vectors', 'fit noise no better', '0.1823 → 0.1823']],
      ['3  finite sets', ['N vectors:', 'R ≤ spread ·', '√(2 log N) / m', '0.2852 ≤ 0.4229']],
      ['4  squashing entries', ['slope at most 1', 'on every entry:', 'R cannot grow', '0.7270 → 0.2802']],
    ];
    const out = [];
    words.forEach(([title, lines], i) => {
      const [x, y] = pos(i);
      out.push(rect(x, y, cw, ch, { cls: 'l26-card', rx: 6 }));
      out.push(T(x + 12, y + 22, title, 'k-name'));
      out.push(...pics[i](x + 8, y + 30));
      lines.forEach((s, j) => out.push(T(x + 112, y + 50 + j * 22, s, j === lines.length - 1 ? 'k-num' : 'k-label')));
    });
    return out;
  };

  const balls = L => {
    const ph = L.phone, sl = L.slug, D = DATA.balls, [u1, u2] = D.u, uu = u1 * u1 + u2 * u2;
    const side = ph ? 210 : 196;
    const mk = (x, y) => k.plot({ x, y, w: side, h: side, xs: [-1.25, 1.25], ys: [-1.25, 1.25] });
    const A = ph ? mk(70, 116) : mk(48, 66), B = ph ? mk(70, 470) : mk(348, 66);
    const scoreLine = (P, s, d) => {
      const cx = s * u1 / uu, cy = s * u2 / uu, t = 0.8;
      const ax = cx - t * u2, ay = cy + t * u1, bx = cx + t * u2, by = cy - t * u1;
      return g({ anim: { k: 'move', dx: P.X(0) - P.X(cx), dy: P.Y(0) - P.Y(cy), d, len: 1.2 } },
        line(P.X(ax), P.Y(ay), P.X(bx), P.Y(by), { cls: 'l26-level' }));
    };
    const frame = (P, shape, title) => [
      line(P.x0, P.Y(0), P.x1, P.Y(0), { cls: 'k-axis' }),
      line(P.X(0), P.y0, P.X(0), P.y1, { cls: 'k-axis' }),
      shape,
      arrow(sl, [[P.X(0), P.Y(0)], [P.X(u1), P.Y(u2)]], { cls: 'spoke l26-u' }),
      T(P.X(u1 / 2) + 10, P.Y(u2 / 2) + 22, 'u', 'k-math'),
      T(P.x0, P.y0 - 22, title, 'k-name'),
      T(P.x0, P.Y(0) + 18, 'w₁', 'k-tick'),
      T(P.X(0) + 8, P.y0 + 12, 'w₂', 'k-tick'),
    ];
    const disc = circle(A.X(0), A.Y(0), A.X(1) - A.X(0), { cls: 'l26-ball' });
    const diamond = path(`M${B.X(1)} ${B.Y(0)}L${B.X(0)} ${B.Y(1)}L${B.X(-1)} ${B.Y(0)}L${B.X(0)} ${B.Y(-1)}Z`, { cls: 'l26-ball' });
    const [w21, w22] = D.w2;
    const ly = ph ? 30 : 30;
    const out = [
      ...frame(A, disc, '‖w‖₂ ≤ 1'),
      ...frame(B, diamond, '‖w‖₁ ≤ 1'),
    ];
    if (!ph) out.push(T(16, ly - 12, `u = (${D.u[0]}, ${D.u[1]}); along a dashed line the score ⟨w, u⟩ is constant`, 'k-tick'));
    else out.push(T(16, 20, `u = (${D.u[0]}, ${D.u[1]})`, 'k-tick'), T(16, 40, 'along a dashed line the', 'k-tick'), T(16, 58, 'score ⟨w, u⟩ is constant', 'k-tick'));
    const push = step(1, 'the score line slides away from the origin until it last touches each ball',
      g({}, scoreLine(A, D.l2, 0.2), scoreLine(B, D.linf, 0.2)));
    const lab = (P, w, a, b) => {
      const x = ph ? P.x0 - 54 : P.x0 + 6, y = P.y1 + 26;
      return [circle(P.X(w[0]), P.Y(w[1]), 5.5, { cls: 'l26-best' }), T(x, y, a, 'k-label'), T(x, y + 20, b, 'k-num-accent')];
    };
    const best = step(2, 'the best w on each ball and its largest score', g({ anim: appear(1.5) },
      ...lab(A, [w21, w22], 'best w along u', `largest score ‖u‖₂ = ${fmt(D.l2)}`),
      ...lab(B, D.w1, 'best w at the corner (1, 0)', `largest score ‖u‖∞ = ${fmt(D.linf)}`)));
    return [...out, push, best];
  };

  const certificate = L => {
    const ph = L.phone, C = DATA.certificate;
    const x0 = ph ? 16 : 150, x1 = ph ? 300 : 570, max = 0.3;
    const X = v => x0 + v / max * (x1 - x0);
    const y = ph ? 120 : 76, h = 30, vy = ph ? 214 : 146;
    const segs = [[C.ramp, 'l26-seg-ramp'], [C.complexity, 'l26-seg-cx'], [C.confidence, 'l26-seg-conf']];
    let acc = 0;
    const out = [];
    segs.forEach(([v, cls]) => { out.push(rect(X(acc), y, X(acc + v) - X(acc), h, { cls })); acc += v; });
    out.push(T(X(C.total) + 8, y + h / 2 + 5, fmt(C.total, 4), 'k-num-accent'));
    out.push(T(ph ? 16 : 16, ph ? y - 46 : y + h / 2 + 5, ph ? 'certificate: length ≤ 3' : 'certificate', ph ? 'k-name' : 'k-name'));
    if (!ph) out.push(T(16, y + h / 2 + 23, 'length ≤ 3', 'k-tick'));
    out.push(rect(x0, vy, x1 - x0 - 14, h, { cls: 'l26-vc' }));
    out.push(path(`M${x1 - 10} ${vy - 4}L${x1 - 18} ${vy + h + 4}M${x1 - 2} ${vy - 4}L${x1 - 10} ${vy + h + 4}`, { cls: 'l26-break' }));
    out.push(T(x1 - 26, vy + h / 2 + 5, `${C.vc}, far off the scale`, 'l26-vc-text', 'end'));
    out.push(T(ph ? 16 : 16, ph ? vy - 10 : vy + h / 2 + 5, 'VC route', 'k-name'));
    const ay = vy + h + 22;
    out.push(line(x0, ay - 14, x1, ay - 14, { cls: 'k-axis' }));
    [0, 0.1, 0.2, 0.3].forEach(v => out.push(line(X(v), ay - 18, X(v), ay - 10, { cls: 'k-axis' }), T(X(v), ay + 4, fmt(v, 1), 'k-tick', 'middle')));
    out.push(T(x1, ay + 22, ph ? 'certified true risk, from 0' : 'certified true risk, from 0; m = 50,000 labels', 'k-tick', 'end'));
    const ky = ay + (ph ? 52 : 50);
    const key = [
      ['l26-seg-ramp', `training ramp risk ${fmt(C.ramp)}`],
      ['l26-seg-cx', `complexity term ${fmt(C.complexity, 4)}`],
      ['l26-seg-conf', `confidence term ${fmt(C.confidence, 4)}`],
    ];
    key.forEach(([cls, s], i) => {
      const kx = ph ? 16 : 16 + (i % 2) * 220, kyy = ph ? ky + i * 22 : ky + Math.floor(i / 2) * 22;
      out.push(rect(kx, kyy - 11, 16, 14, { cls }), T(kx + 24, kyy + 1, s, 'k-label'));
    });
    if (ph) out.push(T(16, 30, 'm = 50,000 labels', 'k-tick'));
    return out;
  };

  const walk = L => {
    const ph = L.phone, sl = L.slug;
    const ang = [0, 40, 95, 140], sig = [1, 1, 1, -1];
    const x = ang.map(a => [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)]);
    const u = ph ? 30 : 34;
    const panel = (cx, cy, title) => [
      circle(cx, cy, 2 * u, { cls: 'l26-ring' }),
      circle(cx, cy, 3, { cls: 'l26-dot' }),
      T(cx, cy - 4 * u - 14, title, 'k-name', 'middle'),
    ];
    const A = ph ? [130, 190] : [160, 180], B = ph ? [160, 470] : [440, 180];
    const out = [...panel(A[0], A[1], 'one flip: + + + −'), ...panel(B[0], B[1], 'all 16 flips')];
    let px = A[0], py = A[1];
    x.forEach((v, i) => {
      const nx = px + sig[i] * v[0] * u, ny = py - sig[i] * v[1] * u;
      out.push(arrow(sl, [[px, py], [nx, ny]], { cls: 'spoke l26-u' }));
      out.push(T((px + nx) / 2 + [0, 8, -10, 8][i], (py + ny) / 2 + [20, 14, 2, -8][i], `${sig[i] > 0 ? '+' : '−'}x${sub[i]}`, 'k-label', ['middle', 'start', 'end', 'start'][i]));
      px = nx; py = ny;
    });
    out.push(line(A[0], A[1], px, py, { cls: 'l26-sum' }), circle(px, py, 5.5, { cls: 'l26-best' }));
    out.push(T(px + 6, py + 18, 'v', 'k-math'));
    for (let c = 0; c < 16; c++) {
      let sx = 0, sy = 0;
      x.forEach((v, i) => { const s = (c >> i) & 1 ? -1 : 1; sx += s * v[0]; sy += s * v[1]; });
      out.push(circle(B[0] + sx * u, B[1] - sy * u, 4.5, { cls: 'l26-best' }));
    }
    out.push(T(A[0], A[1] + 2 * u + 24, 'dashed circle: length √4 = 2', 'k-tick', 'middle'));
    out.push(T(B[0], B[1] + 4 * u - (ph ? 16 : 26), 'squared lengths average exactly 4', 'k-tick', 'middle'));
    out.push(T(A[0], A[1] + 2 * u + 46, 'all in a line would reach 4', 'k-tick', 'middle'));
    return out;
  };

  const css = [
    '.k-fig .l26-cell { fill: var(--paper); stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l26-one { font-family: var(--font-mono); font-size: var(--text-fig); fill: var(--ink); font-weight: var(--weight-bold); }',
    '.k-fig .l26-half { fill: var(--paper-2); }',
    '.k-fig .l26-half-key { fill: var(--paper-2); stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l26-sign { stroke: var(--ink); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l26-pair { stroke: var(--rule); stroke-width: var(--line-hair); stroke-dasharray: 3 3; }',
    '.k-fig .k-math-sm { font-family: var(--font-math); font-style: italic; font-size: var(--text-fig-name); fill: var(--ink); }',
    '.k-fig .l26-dot { fill: var(--ink); }',
    '.k-fig .l26-hollow { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l26-path { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l26-band { fill: var(--accent-soft); stroke: var(--accent); stroke-width: var(--line-hair); }',
    '.k-fig .l26-card { fill: none; stroke: var(--rule); stroke-width: var(--line-hair); }',
    '.k-fig .l26-hull { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l26-ring { fill: none; stroke: var(--ink-soft); stroke-width: var(--line-hair); stroke-dasharray: 4 3; }',
    '.k-fig .l26-mean { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l26-radius { stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l26-ball { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l26-u { stroke: var(--ink); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l26-level { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 6 4; }',
    '.k-fig .l26-best { fill: var(--accent); stroke: var(--paper); stroke-width: var(--line-strong); }',
    '.k-fig .l26-seg-ramp { fill: var(--ink); }',
    '.k-fig .l26-seg-cx { fill: var(--ink-soft); }',
    '.k-fig .l26-seg-conf { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l26-target { stroke: var(--ink); stroke-width: var(--line-strong); stroke-dasharray: 5 4; }',
    '.k-fig .l26-vc { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l26-vc-text { font-family: var(--font-mono); font-size: var(--text-fig); fill: var(--ink-soft); }',
    '.k-fig .l26-break { stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l26-sum { stroke: var(--accent); stroke-width: var(--line-strong); }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 26 · Rademacher complexity', css, body: (kk, L) => body(L),
  });

  const C = DATA.certificate, B = DATA.balls;
  return [
    fig('split', [318, 420], 'The split as signs',
      'Six examples in a row, numbered 1 to 6, with a sign under each: +1, −1, +1, +1, −1, −1. Columns 1, 3 and 4, the first half, are tinted. Below, the loss vectors of three hypotheses as rows of 0/1 cells: h₁ is 0 0 1 0 0 0, h₂ is 0 1 1 0 1 0, h₃ is 1 0 0 1 0 0. On the right, each hypothesis’s gap between the halves: 1/3, −1/3 and 2/3, the last one highlighted. At the bottom: gap = (2/m) Σᵢ σᵢ aᵢ, where aᵢ is entry i of the loss vector.',
      'Writing the split as signs turns the gap between the two halves into a signed sum of the losses. For h₃ it is 2/3: wrong on two of three in the first half, right on all of the second.',
      split),
    fig('fit-noise', [264, 432], 'Fitting one draw of noise',
      'One sign vector, drawn as arrows over six examples: up, up, up, up, down, down. Left panel, three filters: h₁ (0 0 1 0 0 0) scores 1/6, h₂ (0 1 1 0 1 0) scores 1/6, h₃ (1 0 0 1 0 0) scores 1/3 and is the best fit, in a tinted row. Right panel, every loss vector: the best is 1 1 1 1 0 0, a 1 under every up arrow, scoring 2/3. Below: fit = (1/m) Σᵢ σᵢ aᵢ.',
      'Rich classes fit noise. On this flip the best of three filters fits 1/3, while the class of every loss vector puts a 1 under every up arrow and fits 2/3. R is the average best fit over all flips.',
      fitNoise),
    fig('ghost', [320, 348], 'Swapping a pair',
      'Two rows of six boxes: the training sequence S, z₁ to z₆, on top, and the ghost sample S′, z′₁ to z′₆, below, each pair joined by a dotted line. Pairs 2 and 5 are swapped: z′₂ and z′₅ sit in the top row, z₂ and z₅ in the bottom row, with curved arrows showing the exchange. Under each pair its sign σⱼ: +1 for the untouched pairs, −1 for the two swapped ones. A note says a swapped pair turns term j, f(z′ⱼ) − f(zⱼ), into f(zⱼ) − f(z′ⱼ), and that the 2m examples keep the same distribution, so the average does not change. In motion: pair 2 swaps, then pair 5, then the signs and the note appear.',
      'Swapping a pair flips the sign of its term but leaves the distribution of all 2m examples unchanged, so putting a random sign in front of each term costs nothing.',
      ghost, 3),
    fig('bounded-differences', [318, 510], 'Revealing the inputs one at a time',
      'A path chart for f, the number of distinct values among three inputs that are each 0, 1 or 2. Across: the number of inputs revealed, k from 0 to 3, with the revealed values x₁ = 0, x₂ = 1, x₃ = 1. Up: the average of f with the first k inputs fixed. It starts at E[f] = 19/9. Revealing x₁ leaves it at 19/9. Revealing x₂ moves it to 7/3, inside a band from 5/3 to 7/3 of height 2/3. Revealing x₃ moves it to 2, inside a band from 2 to 3 of height 1, which is c, ending at f(0, 1, 1) = 2. In motion: the three reveals in turn.',
      'Each revealed input moves the average of f inside a band whose height is at most c, and the possible moves average to zero. Here the bands have heights 0, 2/3 and 1 = c.',
      boundedDifferences, 3),
    fig('calculus', [300, 584], 'Four rules for R',
      'A card with four cells. 1, shift and scale: a cloud of points moved and stretched; moving every vector changes nothing, stretching by −3 multiplies R by 3, 0.1823 becomes 0.5469. 2, mixing: four points and the shape of all their mixes; mixes fit noise no better, 0.1823 stays 0.1823. 3, finite sets: N points around their mean, marked with a cross, inside a dashed circle whose radius is the spread; R is at most spread times the square root of 2 log N, over m; 0.2852 is at most 0.4229 for N = 20. 4, squashing entries: a curve of slope at most 1 applied to every entry; R cannot grow, 0.7270 becomes 0.2802.',
      'Four rules build the complexity of a complicated set from simple pieces: moving adds nothing and stretching multiplies, mixing adds nothing, a finite set grows only like √(log N), and squashing every entry can only lower R.',
      calculus),
    fig('walk', [330, 640], 'A signed sum is a random walk',
      'Two panels in the plane. Left, one flip of signs plus, plus, plus, minus on four messages of length 1: the signed arrows are laid tip to tail from a centre dot, and an orange line from the centre to the end is their sum v. A dashed circle of radius 2, the square root of 4, is drawn around the centre; laid all in one line the arrows would reach 4. Right, the end points of the sum for all 16 flips, scattered inside and outside the same circle; their squared distances from the centre average exactly 4.',
      'Four messages of length 1. Some flips carry the sum far and some bring it home, but its squared length averages exactly 4, the number of messages. So the sum is typically about √m long, not m.',
      walk),
    fig('balls', [324, 776], 'The best weight vector on each ball',
      `Two panels of the weight plane, w₁ across and w₂ up. Left, the disc ‖w‖₂ ≤ 1; right, the diamond ‖w‖₁ ≤ 1. In both, the vector u = (${B.u[0]}, ${B.u[1]}) is an arrow from the origin, and a dashed line along which the score ⟨w, u⟩ is constant slides away from the origin until it last touches the shape. On the disc it touches at the point along u, with largest score ‖u‖₂ = ${fmt(B.l2)}. On the diamond it touches at the corner (1, 0), with largest score ‖u‖∞ = ${fmt(B.linf)}. In motion: the lines slide out, then the touching points and their scores appear.`,
      `The largest score ⟨w, u⟩ over the disc is reached along u and equals ‖u‖₂; over the diamond it is reached at a corner and equals ‖u‖∞, the largest entry of u.`,
      balls, 2),
    fig('certificate', [282, 384], 'What the certificate is made of',
      `Two horizontal bars on a scale of certified true risk from 0 to 0.3, at m = 50,000 labels. Top, the certificate for weight vectors of length at most 3: training ramp risk ${fmt(C.ramp)}, then the complexity term ${fmt(C.complexity, 4)}, then the confidence term ${fmt(C.confidence, 4)}, adding up to ${fmt(C.total, 4)}. Bottom, the VC route, a grey bar that runs off the right edge, labelled ${C.vc}, far off the scale.`,
      `A certificate is three terms stacked: training ramp risk, complexity term and confidence term. For length at most 3, with a training risk of ${fmt(C.ramp)}, they add up to ${fmt(C.total, 4)}. The VC route, ${C.vc}, is off the scale.`,
      certificate),
  ];
};
