import { readFileSync } from 'node:fs';

const DATA = JSON.parse(readFileSync(new URL('../data/figures.json', import.meta.url), 'utf8'));

export default k => {
  const { g, line, path, rect, circle, text, step, arrow, plot, fmt } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const span = p => (typeof p === 'string' ? esc(p)
    : p.sub ? `<tspan class="l23a-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
      : `<tspan class="l23a-sub" baseline-shift="super">${esc(p.sup)}</tspan>`);
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(span).join('')}</text>`;
  const T = (x, y, s, cls = 'k-label', anchor = 'start') => text(x, y, s, { anchor, cls });
  const appear = d => ({ k: 'in', d, len: 0.8 });
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const sci = v => {
    if (v >= 0.001) return v >= 0.1 ? v.toFixed(3) : v.toPrecision(3);
    const e = Math.floor(Math.log10(v)), m = v / 10 ** e;
    const sup = String(-e).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');
    return `${m.toFixed(2)}×10⁻${sup}`;
  };

  const view = (az, el) => {
    const a = az * Math.PI / 180, e = el * Math.PI / 180;
    const d = [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)];
    const r = [-Math.sin(a), Math.cos(a), 0];
    const u = [d[1] * r[2] - d[2] * r[1], d[2] * r[0] - d[0] * r[2], d[0] * r[1] - d[1] * r[0]];
    return { r, u };
  };
  const projector = (V, ox, oy, s) => v => [ox + s * dot3(v, V.r), oy - s * dot3(v, V.u)];
  const FLOOR = view(45, 30), TILT = view(-15, 30);
  const seg = (p, a, b, o) => { const [x1, y1] = p(a), [x2, y2] = p(b); return line(x1, y1, x2, y2, o); };
  const axes3 = (p, len, names, ph) => {
    const out = [];
    const ends = [[len[0], 0, 0], [0, len[1], 0], [0, 0, len[2]]];
    ends.forEach((e, i) => {
      out.push(seg(p, [0, 0, 0], e, { cls: 'k-axis' }));
      const [x, y] = p(e);
      const off = i === 0 ? [0, 20] : i === 1 ? [8, 4] : [0, -8];
      const anchor = i === 0 ? 'middle' : i === 1 ? 'start' : 'middle';
      out.push(T(x + off[0], y + off[1], names[i], 'k-tick', anchor));
      const ticks = i === 2 ? [1, 2] : [1, 2, 3, 4];
      ticks.filter(t => t < len[i]).forEach(t => {
        const at = [0, 0, 0]; at[i] = t;
        const [tx, ty] = p(at);
        out.push(i === 2 ? line(tx - 3, ty, tx + 3, ty, { cls: 'k-axis' }) : line(tx, ty - 3, tx, ty + 3, { cls: 'k-axis' }));
      });
    });
    return out;
  };

  const squeeze = L => {
    const ph = L.phone, sl = L.slug;
    const p = ph ? projector(FLOOR, 150, 128, 32) : projector(FLOOR, 170, 150, 40);
    const A = [3, 2, 0], B = [2, 3, 0], R = [2.5, 2.5, 0];
    const [ax, ay] = p(A), [bx, by] = p(B), [rx, ry] = p(R);
    const S = ph ? plot({ x: 64, y: 404, w: 220, h: 56, xs: [0, 6], ys: [0, 2] })
      : plot({ x: 400, y: 128, w: 176, h: 80, xs: [0, 6], ys: [0, 2] });
    const [sx, sy] = [S.X(5), S.Y(0)];
    const out = [
      T(16, 24, 'a message: three word counts', 'k-name'),
      ...axes3(p, [4.6, 4.6, 2.6], ['free', 'prize', 'meeting'], ph),
      ph ? T(16, 346, 'stored: two numbers', 'k-name') : T(380, 24, 'stored: two numbers', 'k-name'),
      line(S.x0, S.y1, S.x1, S.y1, { cls: 'k-axis' }),
      line(S.x0, S.y0, S.x0, S.y1, { cls: 'k-axis' }),
      ...[0, 2, 4, 6].map(v => T(S.X(v), S.y1 + 18, String(v), 'k-tick', 'middle')),
      ...[0, 1, 2].map(v => T(S.x0 - 8, S.Y(v) + 4, String(v), 'k-tick', 'end')),
      T(S.x1, S.y1 + 36, '1st number: free + prize', 'k-tick', 'end'),
      T(S.x0, S.y0 - 10, '2nd number: meeting', 'k-tick', 'start'),
    ];
    out.push(step(1, 'two messages: 3 free and 2 prize, and 2 free and 3 prize', g({ anim: appear(0) },
      circle(ax, ay, 5, { cls: 'l23a-pt' }), circle(bx, by, 5, { cls: 'l23a-pt' }),
      T(ax - 10, ay + 4, '(3, 2, 0)', 'k-num', 'end'), T(bx + 10, by + 4, '(2, 3, 0)', 'k-num', 'start'))));
    const wArrow = ph ? [[130, 256], [130, 324]] : [[318, 92], [382, 92]];
    const uArrow = ph ? [[190, 324], [190, 256]] : [[382, 252], [318, 252]];
    const wl = ph ? [118, 296, 'end'] : [350, 82, 'middle'];
    const ul = ph ? [202, 296, 'start'] : [350, 242, 'middle'];
    out.push(step(2, 'W squeezes both messages to the same stored pair, (5, 0)', g({ anim: appear(1) },
      arrow(sl, wArrow),
      rich(wl[0], wl[1], ['W'], 'k-math', wl[2]),
      circle(sx, sy, 6, { cls: 'l23a-pt-accent' }),
      T(sx + 8, sy - 14, 'both: (5, 0)', 'k-num-accent', 'end'))));
    out.push(step(3, 'U recovers the pair as (2.5, 2.5, 0): squared error 0.5 for each message', g({ anim: appear(2) },
      arrow(sl, uArrow),
      rich(ul[0], ul[1], ['U'], 'k-math', ul[2]),
      line(ax, ay, rx, ry, { cls: 'l23a-err' }), line(bx, by, rx, ry, { cls: 'l23a-err' }),
      circle(rx, ry, 5, { cls: 'l23a-pt-hollow' }),
      T(rx, ry + 22, '(2.5, 2.5, 0)', 'k-num', 'middle'),
      T(rx, ry + 40, 'squared error 0.5 each', 'k-note-accent', 'middle'))));
    const n1 = [-2.1, 2.1, 0], n2 = [2.1, -2.1, 0];
    const [nx, ny] = p(n2);
    out.push(step(4, 'the null space: every multiple of (1, −1, 0) is squeezed to 0', g({ anim: appear(3) },
      seg(p, n1, n2, { cls: 'k-guide' }),
      T(nx, ny - 26, 'null space:', 'k-label'),
      T(nx, ny - 10, 'squeezed to 0', 'k-label'))));
    return out;
  };

  const pca = L => {
    const ph = L.phone, P = DATA.pca, [u1, u2] = P.u;
    const at = (a, b) => [0, 1, 2].map(i => a * u1[i] + b * u2[i]);
    const patch = [[-0.1, -2.2], [5.0, -2.2], [5.0, 3.8], [-0.1, 3.8]].map(([a, b]) => at(a, b));
    const lens = [4.4, 3.6, 4.4];
    const keyPts = [...patch, [0, 0, 0], [lens[0], 0, 0], [0, lens[1], 0], [0, 0, lens[2]]];
    const p1 = projector(TILT, 0, 0, 1);
    const xs = keyPts.map(v => p1(v)[0]), ys = keyPts.map(v => p1(v)[1]);
    const box = ph ? [24, 60, 290, 290] : [24, 60, 290, 318];
    const sc = Math.min((box[2] - box[0]) / (Math.max(...xs) - Math.min(...xs)), (box[3] - box[1]) / (Math.max(...ys) - Math.min(...ys)));
    const p = projector(TILT, box[0] - sc * Math.min(...xs), box[1] - sc * Math.min(...ys), sc);
    const corners = patch.map(p);
    const out = [
      T(16, 24, 'six messages and the best plane', 'k-name'),
      path(corners.map(([x, y], i) => `${i ? 'L' : 'M'}${r2(x)} ${r2(y)}`).join('') + 'Z', { cls: 'l23a-plane' }),
      ...axes3(p, lens, ['free', 'prize', 'meeting'], ph),
    ];
    const [lx, ly] = p(at(5.0, 0));
    out.push(seg(p, at(0, 0), at(5.0, 0), { cls: 'l23a-best-line' }),
      T(lx, ly + 20, 'best line', 'k-label', 'end'));
    const [px, py] = p(at(5.0, 3.8));
    const [qx, qy] = p(at(5.0, -2.2));
    out.push(ph ? T(qx, qy + 20, 'best plane', 'k-label', 'end') : T(px, py - 8, 'best plane', 'k-label', 'end'));
    P.messages.forEach(m => {
      const [x, y] = p(m.x), [fx, fy] = p(m.foot);
      out.push(line(x, y, fx, fy, { cls: 'l23a-err' }), circle(x, y, 4.5, { cls: 'l23a-pt' }));
    });
    const lg = ph ? [16, 336] : [16, 362];
    out.push(line(lg[0], lg[1] - 4, lg[0] + 22, lg[1] - 4, { cls: 'l23a-err' }),
      T(lg[0] + 30, lg[1], ph ? 'distance to the plane:' : 'distance to the plane: what two numbers lose', 'k-label'),
      ph ? T(lg[0] + 30, lg[1] + 18, 'what two numbers lose', 'k-label') : '');

    const col = ph ? { x: 16, bar: 130, max: 116, emax: 90, y: 392 } : { x: 330, bar: 446, max: 100, emax: 70, y: 52 };
    const row = (y, label, v, solid, cls = 'k-num') => [
      T(col.x, y, label, 'k-label'),
      rect(col.bar, y - 10, Math.max(1.5, v / 48 * col.max), 12, { cls: solid ? 'l23a-bar' : 'l23a-bar-hollow' }),
      T(col.bar + Math.max(1.5, v / 48 * col.max) + 6, y, String(v), cls),
    ];
    const E = P.errors;
    let y = col.y;
    out.push(T(col.x, y, 'total squared error', 'k-name'));
    y += 22; out.push(T(col.x, y, 'one number', 'k-tick'));
    y += 18; out.push(...row(y, 'free axis', E.free_axis, false));
    y += 18; out.push(...row(y, 'junk direction', E.junk, false));
    y += 18; out.push(...row(y, 'best line', E.best_line, true));
    y += 22; out.push(T(col.x, y, 'two numbers', 'k-tick'));
    y += 18; out.push(...row(y, 'hand-made pair', fmt(E.hand_made, 1), false));
    y += 18; out.push(...row(y, 'best plane', E.best_plane, true, 'k-num-accent'));
    y += 18; out.push(T(col.x, y, 'solid: PCA; outline: by hand', 'k-tick'));

    y += 34;
    out.push(T(col.x, y, 'eigenvalues of A, n = 2', 'k-name'));
    const lam = P.eigenvalues;
    const erow = (yy, label, v, kept) => [
      T(col.x, yy, label, 'k-label'),
      rect(col.bar, yy - 10, Math.max(1.5, v / 50 * col.emax), 12, { cls: kept ? 'l23a-bar' : 'l23a-bar-accent' }),
      T(col.bar + Math.max(1.5, v / 50 * col.emax) + 6, yy, `${fmt(v)} ${kept ? 'kept' : 'lost'}`, kept ? 'k-num' : 'k-num-accent'),
    ];
    y += 22; out.push(...erow(y, '1st', lam[0], true));
    y += 18; out.push(...erow(y, '2nd', lam[1], true));
    y += 18; out.push(...erow(y, '3rd', lam[2], false));
    y += 22; out.push(T(col.x, y, `kept ${fmt(lam[0] + lam[1])} + lost ${fmt(lam[2])} = ${P.total}`, 'k-num'));
    return out;
  };

  const distortion = L => {
    const ph = L.phone, D = DATA.distortion;
    const x0 = ph ? 136 : 112, w = ph ? 168 : 296;
    const rowH = ph ? 62 : 62, gap = ph ? 22 : 20, top = ph ? 92 : 70;
    const X = r => x0 + (r - 0.3) / 1.4 * w;
    const lo = 1 - D.eps, hi = 1 + D.eps;
    const bottom = top + 3 * rowH + 2 * gap;
    const out = [
      T(16, 24, ph ? 'one message, squeezed to n numbers:' : 'one message, squeezed to n random numbers: where the ratio lands', 'k-name'),
      ph ? T(16, 42, 'where the ratio lands', 'k-name') : '',
      ph ? T(16, top - 18, 'outside the band:', 'k-tick') : '',
      rect(X(lo), top - 12, X(hi) - X(lo), bottom - top + 12, { cls: 'l23a-band' }),
      line(X(lo), top - 12, X(lo), bottom, { cls: 'l23a-band-edge' }),
      line(X(hi), top - 12, X(hi), bottom, { cls: 'l23a-band-edge' }),
      T(X(1), top - 18, 'band 1 ± 0.3', 'k-tick', 'middle'),
      line(x0, bottom, x0 + w, bottom, { cls: 'k-axis' }),
      ...[0.4, 0.7, 1, 1.3, 1.6].map(v => T(X(v), bottom + 18, String(v), 'k-tick', 'middle')),
      T(x0 + w, bottom + 38, 'ratio ‖Wx‖² / (n‖x‖²)', 'k-tick', 'end'),
    ];
    if (!ph) out.push(T(448, top - 18, 'outside the band', 'k-tick', 'start'),
      T(448, top + 2, 'exact', 'k-tick', 'start'), T(526, top + 2, 'bound', 'k-tick', 'start'));
    D.rows.forEach((R, i) => {
      const y0 = top + i * (rowH + gap), base = y0 + rowH;
      const Y = v => base - v / R.peak * (rowH - 8);
      const pts = R.grid.map((r, j) => [X(r), Y(R.density[j])]);
      const d = pts.map(([x, y], j) => `${j ? 'L' : 'M'}${r2(x)} ${r2(y)}`).join('');
      const tail = (inside) => {
        const sel = R.grid.map((r, j) => [r, j]).filter(([r]) => inside(r));
        if (sel.length < 2) return '';
        const dd = `M${r2(X(sel[0][0]))} ${base}` + sel.map(([r, j]) => `L${r2(X(r))} ${r2(Y(R.density[j]))}`).join('') + `L${r2(X(sel[sel.length - 1][0]))} ${base}Z`;
        return path(dd, { cls: 'l23a-tail' });
      };
      const kids = [
        line(x0, base, x0 + w, base, { cls: 'k-grid' }),
        tail(r => r <= lo), tail(r => r >= hi),
        path(d, { cls: 'k-curve' }),
        T(16, y0 + 24, `n = ${R.n}`, 'k-name'),
      ];
      if (ph) kids.push(T(16, y0 + 42, `exact ${sci(R.outside)}`, 'k-tick'), T(16, y0 + 60, `bound ${sci(R.bound)}`, 'k-tick'));
      else kids.push(T(448, y0 + 38, sci(R.outside), 'k-num'), T(526, y0 + 38, sci(R.bound), 'k-num'));
      out.push(step(i + 1, `n = ${R.n}: share outside the band ${sci(R.outside)}, bound ${sci(R.bound)}`, g({ anim: appear(i) }, kids)));
    });
    const ky = bottom + (ph ? 62 : 60);
    out.push(rect(16, ky - 11, 16, 12, { cls: 'l23a-tail' }),
      T(40, ky, 'shaded: the ratio leaves the band', 'k-label'),
      T(ph ? 16 : 330, ph ? ky + 20 : ky, 'heights scaled per row', 'k-tick'));
    return out;
  };

  const jl = L => {
    const ph = L.phone, J = DATA.jl, sl = L.slug;
    const P = ph ? plot({ x: 60, y: 150, w: 236, h: 168, xs: [1, 6], ys: [0, 2500] })
      : plot({ x: 84, y: 128, w: 456, h: 168, xs: [1, 6], ys: [0, 2500] });
    const LX = m => P.X(Math.log10(m));
    const dTop = P.y0 - 44;
    const ticks = ph ? [[10, '10'], [1000, '1,000'], [100000, '100,000']]
      : [[10, '10'], [100, '100'], [1000, '1,000'], [10000, '10,000'], [100000, '100,000'], [1000000, '1,000,000']];
    const out = [
      T(16, 24, ph ? 'numbers per message needed' : 'numbers per message needed to keep every distance', 'k-name'),
      T(16, 44, ph ? 'ε = 0.3, δ = 0.05' : 'within ε = 0.3, with probability at least 0.95', 'k-tick'),
      line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }),
      line(P.x0, P.y0 - 6, P.x0, P.y1, { cls: 'k-axis' }),
      line(P.x0 - 6, P.y0 - 14, P.x0 + 6, P.y0 - 20, { cls: 'k-axis' }),
      line(P.x0 - 6, P.y0 - 20, P.x0 + 6, P.y0 - 26, { cls: 'k-axis' }),
      line(P.x0, P.y0 - 26, P.x0, dTop - 6, { cls: 'k-axis' }),
      line(P.x0, dTop, P.x1, dTop, { cls: 'k-grid' }),
      T(P.x0 - 8, dTop + 4, '50,000', 'k-tick', 'end'),
      T(P.x1, dTop - 8, ph ? 'one message before: d = 50,000' : 'one message before squeezing: d = 50,000 numbers', 'k-tick', 'end'),
      ...[0, 1000, 2000].map(v => T(P.x0 - 8, P.Y(v) + 4, v.toLocaleString('en-US'), 'k-tick', 'end')),
      ...ticks.map(([m, s]) => T(LX(m), P.y1 + 18, s, 'k-tick', 'middle')),
      T(P.x1, P.y1 + 38, 'messages in the archive, m (log scale)', 'k-tick', 'end'),
      line(P.x0, P.Y(1000), P.x1, P.Y(1000), { cls: 'k-guide' }),
      T(P.x1, P.Y(1000) + 18, 'budget 1,000', 'k-tick', 'end'),
    ];
    const d = J.curve.map(([m, n], i) => `${i ? 'L' : 'M'}${r2(LX(m))} ${r2(P.Y(n))}`).join('');
    out.push(path(d, { cls: 'l23a-jl-a' }), path(d, { cls: 'l23a-jl-b' }));
    const m30 = J.marks['30'], m200 = J.marks['200'];
    out.push(circle(LX(30), P.Y(m30), 5, { cls: 'l23a-pt-hollow' }),
      T(LX(30) + 4, P.Y(m30) + 22, ph ? '30: 651' : '30 messages: 651', 'k-num', 'start'),
      circle(LX(200), P.Y(m200), 6, { cls: 'l23a-pt-accent' }),
      T(LX(200) - 6, P.Y(m200) - 14, ph ? '200: 906' : '200 messages: 906', 'k-num-accent', 'middle'));
    const ky = ph ? P.y1 + 64 : P.y1 + 64;
    out.push(line(16, ky - 4, 40, ky - 4, { cls: 'l23a-jl-a' }),
      T(48, ky, 'vocabulary d = 50,000', 'k-label'),
      line(ph ? 16 : 300, ph ? ky + 18 : ky - 4, ph ? 40 : 324, ph ? ky + 18 : ky - 4, { cls: 'l23a-jl-b' }),
      T(ph ? 48 : 332, ph ? ky + 22 : ky, 'd = 5,000,000: the same curve', 'k-label'));
    return out;
  };

  const css = [
    '.k-fig .l23a-sub { font-size: var(--text-fig); }',
    '.k-fig .l23a-pt { fill: var(--ink); }',
    '.k-fig .l23a-pt-hollow { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l23a-pt-accent { fill: var(--accent); }',
    '.k-fig .l23a-err { stroke: var(--accent); stroke-width: var(--line-mark); stroke-linecap: round; }',
    '.k-fig .l23a-plane { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l23a-best-line { stroke: var(--ink); stroke-width: var(--line-strong); stroke-dasharray: 8 4; }',
    '.k-fig .l23a-bar { fill: var(--ink); }',
    '.k-fig .l23a-bar-hollow { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l23a-bar-accent { fill: var(--accent); }',
    '.k-fig .l23a-band { fill: var(--paper-2); }',
    '.k-fig .l23a-band-edge { stroke: var(--ink-soft); stroke-width: var(--line-hair); stroke-dasharray: 6 4; }',
    '.k-fig .l23a-tail { fill: var(--accent); stroke: var(--accent); stroke-width: var(--line-hair); }',
    '.k-fig .l23a-jl-a { stroke: var(--ink-soft); stroke-width: var(--line-mark); fill: none; }',
    '.k-fig .l23a-jl-b { stroke: var(--ink); stroke-width: var(--line-strong); stroke-dasharray: 6 5; fill: none; }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 23a · PCA and random projections', css, body: (kk, L) => body(L),
  });

  return [
    fig('squeeze', [320, 512], 'Two messages, one stored pair',
      'Left, three axes for the word counts free, prize and meeting, with the messages (3, 2, 0) and (2, 3, 0). The compression matrix W sends both to the same stored pair (5, 0), drawn on the right on two axes, free plus prize and meeting. The recovery matrix U sends (5, 0) back to (2.5, 2.5, 0), halfway between the two messages, a squared error of 0.5 for each. A dashed line through the origin along (1, −1, 0) is the null space: everything on it is squeezed to 0, and the two messages differ by exactly such a vector.',
      'Both messages are squeezed to (5, 0), so no recovery can tell them apart. They differ by (1, −1, 0), a vector of the null space, which the squeeze turns into 0.',
      squeeze, 4),
    fig('pca', [380, 680], 'The best plane for six messages',
      'Six messages drawn in three dimensions on the axes free, prize and meeting. A shaded plane through the origin, spanned by the top two eigenvectors of the scatter matrix, passes close to all six, and a dashed line inside it marks the top eigenvector, the best single line. Short segments join each message to the plane. Beside it, the total squared errors: free axis 48, junk direction 32, best line 28.13 with one number; hand-made pair 2.0 and best plane 1.19 with two numbers. Below, the eigenvalues 49.87 and 26.94, kept, and 1.19, lost, which add up to 78.',
      'The six messages lie close to a plane through the origin. Two stored numbers per message lose only the short distances to that plane, 1.19 in total, which is the eigenvalue PCA throws away.',
      pca),
    fig('distortion', [370, 470], 'The band tightens as n grows',
      'Three distributions of the ratio of the squared length after squeezing to n times the squared length before, for n = 50, 200 and 800 random rows, each the chi-squared distribution with n degrees of freedom divided by n. A band from 0.7 to 1.3 is shaded across all three. The distribution narrows around 1 as n grows. The share outside the band, exactly and with the bound 2 e to the minus 0.09 n over 6: n = 50, 0.129 and 0.945; n = 200, 0.00318 and 0.0996; n = 800, 1.86 times 10 to the minus 8 and 1.23 times 10 to the minus 5.',
      'More rows, a tighter spread around 1. The bound is always above the exact share outside the band, and both shrink exponentially in n.',
      distortion, 3),
    fig('jl', [380, 450], 'The vocabulary never enters',
      'The number of numbers per message that the Johnson-Lindenstrauss lemma needs, 6 ln(2|Q|/δ)/ε² with |Q| = m(m − 1)/2, plotted against the number of messages m on a log scale from 10 to a million, for ε = 0.3 and δ = 0.05. It rises slowly, from about 500 to about 2,000. Thirty messages need 651, two hundred need 906, under the budget line at 1,000. A curve for a vocabulary of 5,000,000 words lies exactly on the curve for 50,000 words. Far above, past a break in the axis, a line at 50,000 marks the length of one message before squeezing.',
      'The dimension grows only with the logarithm of the number of distances. The vocabulary size never enters, so the curves for 50,000 and 5,000,000 words coincide.',
      jl),
  ];
};
