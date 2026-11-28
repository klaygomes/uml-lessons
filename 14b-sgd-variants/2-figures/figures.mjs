import { readFileSync } from 'node:fs';

const DATA = JSON.parse(readFileSync(new URL('../data/figures.json', import.meta.url), 'utf8'));

export default k => {
  const { g, line, path, rect, circle, text, step, plot } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(p => (typeof p === 'string' ? esc(p)
      : p.sub ? `<tspan class="l14b-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
        : `<tspan class="l14b-sub" baseline-shift="super">${esc(p.sup)}</tspan>`)).join('')}</text>`;
  const plen = parts => parts.reduce((n, p) => n + (typeof p === 'string' ? p : p.sub || p.sup).length, 0);
  const plate = (x, y, parts, cls = 'k-label', anchor = 'start') => {
    const w = plen(parts) * 7.44 + 8;
    const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w + 4 : x - 4;
    return g({}, rect(left, y - 12, w, 17, { cls: 'k-mask' }), rich(x, y, parts, cls, anchor));
  };
  const fade = d => ({ anim: { k: 'in', d, len: 0.8 } });
  const dot = (x, y, r = 4.5, cls = 'l14b-dot') => circle(x, y, r, { cls });
  const diamond = (x, y, s = 6.5, cls = 'l14b-diamond') => path(`M${r2(x)} ${r2(y - s)}L${r2(x + s)} ${r2(y)}L${r2(x)} ${r2(y + s)}L${r2(x - s)} ${r2(y)}Z`, { cls });
  const square = (x, y, s = 5, cls = 'l14b-square') => rect(x - s, y - s, 2 * s, 2 * s, { cls });
  const keyRows = (items, x0, y0, dx, dy, cols) => items.map(([mark, parts, cls = 'k-label'], i) => {
    const x = x0 + (i % cols) * dx, y = y0 + Math.floor(i / cols) * dy;
    return g({}, mark ? mark(x, y - 4) : '', rich(x + (mark ? 38 : 0), y, parts, cls, 'start'));
  });
  const keyLine = cls => (x, y) => line(x, y, x + 28, y, { cls });

  const PJ = DATA.projection;
  const projection = L => {
    const ph = L.phone, sl = L.slug;
    const P = ph ? plot({ x: 24, y: 40, w: 270, h: 315, xs: [-1.2, 1.8], ys: [-1.15, 2.35] })
      : plot({ x: 24, y: 40, w: 270, h: 315, xs: [-1.2, 1.8], ys: [-1.15, 2.35] });
    const at = p => [P.X(p[0]), P.Y(p[1])];
    const R = P.X(1) - P.X(0);
    const [ox, oy] = at([0, 0]), [wx, wy] = at(PJ.w), [vx, vy] = at(PJ.v), [ux, uy] = at(PJ.u);
    const aW = Math.atan2(PJ.w[1] - PJ.v[1], PJ.w[0] - PJ.v[0]);
    const aU = (a => (a < aW ? a + 2 * Math.PI : a))(Math.atan2(PJ.u[1] - PJ.v[1], PJ.u[0] - PJ.v[0]));
    const ar = 16, pt = a => [vx + ar * Math.cos(a), vy - ar * Math.sin(a)];
    const [a0x, a0y] = pt(aW), [a1x, a1y] = pt(aU);
    const ang = Math.round(PJ.angle_at_v);
    const n2 = v => k.fmt(v, 2);
    const push = 7.5;
    const ex = vx + (wx - vx) * push / Math.hypot(wx - vx, wy - vy), ey = vy + (wy - vy) * push / Math.hypot(wx - vx, wy - vy);
    const muMid = [(ux + wx) / 2, (uy + wy) / 2], mvMid = [(ux + vx) / 2, (uy + vy) / 2];
    const tx = ph ? 12 : 316, ty = ph ? 396 : 64;
    const keys = [
      [(x, y) => square(x + 14, y), [`w = (${PJ.w[0]}, ${PJ.w[1]}), outside H`]],
      [(x, y) => dot(x + 14, y, 4.5, 'l14b-dot-accent'), ['v = (0.6, 0.8), its projection']],
      [(x, y) => diamond(x + 14, y), ['u = (−0.5, 0.6), a point of H']],
      [keyLine('l14b-proj'), ['projection: nearest point of H']],
    ];
    const nums = [
      [null, [`arc: the angle at v, ${ang}° ≥ 90°`]],
      [null, [`‖w − u‖ = ${n2(PJ.w_minus_u)}`]],
      [null, [`‖v − u‖ = ${n2(PJ.v_minus_u)}`]],
      [null, ['v is closer to u than w was'], 'k-num-accent'],
    ];
    return [
      text(ph ? 12 : P.x0, 22, ph ? 'class H: disc of radius 1 around 0' : 'the class H: a disc of radius 1 around 0', { anchor: 'start', cls: 'k-label' }),
      circle(ox, oy, R, { cls: 'l14b-disc' }),
      line(ox - 4, oy, ox + 4, oy, { cls: 'l14b-origin' }), line(ox, oy - 4, ox, oy + 4, { cls: 'l14b-origin' }),
      text(ox + 8, oy + 18, '0', { anchor: 'start', cls: 'k-tick' }),
      step(1, 'a point w outside the disc H',
        g(fade(0), square(wx, wy), plate(wx + 12, wy + 4, ['w'], 'l14b-pt', 'start'))),
      step(2, 'the projection pulls w back to the nearest point v of H',
        g(fade(1), path(`M${r2(wx)} ${r2(wy)}L${r2(ex)} ${r2(ey)}`, { cls: 'l14b-proj' })),
        g({ anim: { k: 'move', dx: wx - vx, dy: wy - vy, d: 1.4, len: 1.4 } }, dot(vx, vy, 5.5, 'l14b-dot-accent'))),
      plate(vx + 16, vy + 4, ['v'], 'l14b-pt', 'start'),
      step(3, 'a point u inside H, and its distances to w and to v',
        g(fade(3), line(ux, uy, wx, wy, { cls: 'l14b-far' }), line(ux, uy, vx, vy, { cls: 'l14b-near' }), diamond(ux, uy),
          plate(ux - 10, uy + 4, ['u'], 'l14b-pt', 'end'),
          plate(muMid[0] - 8, muMid[1] - 10, [n2(PJ.w_minus_u)], 'k-num', 'end'),
          plate(mvMid[0], mvMid[1] + 20, [n2(PJ.v_minus_u)], 'k-num-accent', 'middle'))),
      step(4, 'the angle at v between the way back to w and the way to u is at least a right angle',
        g(fade(4), path(`M${r2(a0x)} ${r2(a0y)}A${ar} ${ar} 0 0 0 ${r2(a1x)} ${r2(a1y)}`, { cls: 'l14b-arc' }))),
      keyRows(keys, tx, ty, 0, 24, 1),
      step(5, 'the numbers: u is closer to v than to w',
        g(fade(5), keyRows(nums, tx, ty + 4 * 24 + 20, 0, 24, 1))),
    ];
  };

  const RT = DATA.rates;
  const rates = L => {
    const ph = L.phone, sl = L.slug;
    const P = ph ? plot({ x: 56, y: 60, w: 248, h: 224, xs: [2, 5], ys: [-3.4, 0] })
      : plot({ x: 76, y: 56, w: 492, h: 224, xs: [2, 5], ys: [-3.4, 0] });
    const X = T => P.X(Math.log10(T)), Y = v => P.Y(Math.log10(v));
    const conv = T => RT.B * RT.rho / Math.sqrt(T);
    const strong = T => RT.rho ** 2 * (1 + Math.log(T)) / (2 * RT.lam * T);
    const curve = fn => k.range(0, 240).map(i => { const e = 2 + 3 * i / 240; return [e, Math.log10(fn(10 ** e))]; })
      .map(([a, b], i) => `${i ? 'L' : 'M'}${r2(P.X(a))} ${r2(P.Y(b))}`).join('');
    const yt = [[0, '1'], [-1, '0.1'], [-2, '0.01'], [-3, '0.001']];
    const xt = [[2, '100'], [3, '1,000'], [4, '10,000'], [5, '100,000']];
    const T0 = RT.T0, Tc = RT.convex_half_T, Ts = RT.strong_half_T;
    const bracket = (x1, x2, y, up, cls) => {
      const h = up ? 6 : -6;
      return path(`M${r2(x1)} ${r2(y + h)}L${r2(x1)} ${r2(y)}L${r2(x2)} ${r2(y)}L${r2(x2)} ${r2(y + h)}`, { cls });
    };
    const cy = Y(0.42), sy = Y(0.0092);
    const drops = (T, fn, y) => line(X(T), Y(fn(T)), X(T), y, { cls: 'k-guide' });
    const fs = String(RT.strong_half_factor);
    const ky = P.y1 + 64;
    return [
      text(ph ? 12 : 24, 22, ph ? 'ρ = 1 in both, λ = 0.1' : 'ρ = 1 in both', { anchor: 'start', cls: 'k-label' }),
      text(ph ? 12 : 24, 42, 'certified gap, log scale', { anchor: 'start', cls: 'k-tick' }),
      yt.map(([v]) => line(P.x0, P.Y(v), P.x1, P.Y(v), { cls: 'k-grid' })),
      yt.map(([v, s]) => text(P.x0 - 8, P.Y(v) + 4, s, { anchor: 'end', cls: 'k-tick' })),
      line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }),
      xt.filter(([v]) => !ph || v !== 5).map(([v, s]) => text(P.X(v), P.y1 + 18, s, { cls: 'k-tick' })),
      ph ? text(P.X(5), P.y1 + 18, '10⁵', { anchor: 'middle', cls: 'k-tick' }) : '',
      text(P.x1, P.y1 + 38, 'steps T, log scale', { anchor: 'end', cls: 'k-tick' }),
      path(curve(conv), { cls: 'l14b-convex' }),
      path(curve(strong), { cls: 'l14b-strong' }),
      drops(T0, conv, cy + 6), drops(Tc, conv, cy + 6),
      drops(T0, strong, sy - 6), drops(Ts, strong, sy - 6),
      square(X(T0), Y(conv(T0)), 4.5), square(X(Tc), Y(conv(Tc)), 4.5),
      dot(X(T0), Y(strong(T0)), 4.5, 'l14b-dot-accent'), dot(X(Ts), Y(strong(Ts)), 4.5, 'l14b-dot-accent'),
      bracket(X(T0), X(Tc), cy, true, 'l14b-bracket'),
      bracket(X(T0), X(Ts), sy, false, 'l14b-bracket-accent'),
      plate((X(T0) + X(Tc)) / 2, cy - 10, ['halved in 4× the steps'], 'k-num', 'middle'),
      ph ? [plate(X(T0) - 40, sy + 30, [`halved in ${fs}×`], 'k-num-accent', 'start'), plate(X(T0) - 40, sy + 48, ['the steps'], 'k-num-accent', 'start')]
        : plate((X(T0) + X(Ts)) / 2, sy + 22, [`halved in ${fs}× the steps`], 'k-num-accent', 'middle'),
      keyRows([
        [(x, y) => g({}, line(x, y, x + 28, y, { cls: 'l14b-convex' }), square(x + 14, y, 4)), ['lesson 14a: Bρ/√T, B = 5']],
        [(x, y) => g({}, line(x, y, x + 28, y, { cls: 'l14b-strong' }), dot(x + 14, y, 4, 'l14b-dot-accent')), [ph ? 'strongly convex: ρ²(1 + log T)/(2λT)' : 'strongly convex: ρ²(1 + log T)/(2λT), λ = 0.1']],
        ...(ph ? [[null, ['from T = 1,000: how many steps'], 'k-tick'], [null, ['until the gap halves'], 'k-tick']]
          : [[null, ['from T = 1,000: how many steps until the gap halves'], 'k-tick']]),
      ], ph ? 12 : 24, ky, 0, ph ? 22 : 24, 1),
    ];
  };

  const css = [
    '.k-fig .l14b-sub { font-size: var(--text-fig); }',
    '.k-fig .l14b-pt { font-family: var(--font-body); font-style: italic; font-size: var(--text-fig-math); fill: var(--ink); }',
    '.k-fig .l14b-disc { fill: var(--paper-2); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l14b-origin { stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l14b-dot { fill: var(--ink); }',
    '.k-fig .l14b-dot-accent { fill: var(--accent); stroke: var(--ink); stroke-width: var(--line-hair); }',
    '.k-fig .l14b-square { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l14b-diamond { fill: var(--ink); stroke: var(--ink); stroke-width: var(--line-hair); }',
    '.k-fig .l14b-proj { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 4 3; fill: none; }',
    '.k-fig .l14b-far { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 1 4; stroke-linecap: round; }',
    '.k-fig .l14b-near { stroke: var(--accent); stroke-width: var(--line-mark); }',
    '.k-fig .l14b-arc { stroke: var(--ink); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l14b-convex { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 7 5; fill: none; }',
    '.k-fig .l14b-strong { stroke: var(--ink); stroke-width: var(--line-mark); fill: none; }',
    '.k-fig .l14b-bracket { stroke: var(--ink-soft); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l14b-bracket-accent { stroke: var(--accent); stroke-width: var(--line-mark); fill: none; }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 14b · SGD variants', css, body: (kk, L) => body(L),
  });

  return [
    fig('projection', [400, 620], 'Projecting never moves you further',
      `The class H is the disc of radius 1 around the origin. A point w at (1.5, 2) lies outside it. Its projection v, the nearest point of the disc, is (0.6, 0.8) on the boundary, on the straight line from w to the centre. A point u at (minus 0.5, 0.6) lies inside the disc. The angle at v between the way back to w and the way to u is ${Math.round(PJ.angle_at_v)} degrees, at least a right angle. The distance from w to u is ${k.fmt(PJ.w_minus_u, 2)}, the distance from v to u is ${k.fmt(PJ.v_minus_u, 2)}: projecting moved the point closer to u.`,
      'Projection pulls w back to the nearest point v of the disc. The angle at v towards any point u of the disc is at least a right angle, so v is never further from u than w was.',
      projection, 5),
    fig('rates', [400, 470], 'Two rates, side by side',
      `Two certified gaps against the number of steps T on log-log axes, T from 100 to 100,000, rho equal 1. Lesson 14a's B rho over the square root of T with B equal 5, dashed, falls from 0.5 at T equal 100 to 0.05 at 10,000. The strongly convex rate rho squared times 1 plus log T, over 2 lambda T, with lambda equal 0.1, solid, falls from 0.28 at 100 through 0.040 at 1,000 to about 0.0006 at 100,000. Starting from T equal 1,000, lesson 14a's gap halves at T equal ${RT.convex_half_T.toLocaleString('en-US')}, after 4 times the steps; the strongly convex gap halves at T equal ${RT.strong_half_T.toLocaleString('en-US')}, after ${RT.strong_half_factor} times the steps.`,
      'To halve the gap, lesson 14a’s rate needs four times the steps. The strongly convex rate needs about twice: 2.2 times, starting from 1,000 steps.',
      rates),
  ];
};
