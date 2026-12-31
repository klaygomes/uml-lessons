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

  const shadow = L => {
    const ph = L.phone;
    const s = ph ? 62 : 70, ox = ph ? 46 : 180, oy = ph ? 250 : 270;
    const p = (a, b) => [ox + s * a, oy - s * b];
    const [mx, my] = p(3, 2), [fx, fy] = p(2.5, 2.5), [lx, ly] = p(3, 3);
    const out = [
      T(16, 24, 'one message and its shadow on a line', 'k-name'),
      line(ox, oy, ox + s * 3.6, oy, { cls: 'k-axis' }),
      line(ox, oy, ox, oy - s * 3, { cls: 'k-axis' }),
      T(ox + s * 3.6, oy + 20, 'free', 'k-tick', 'end'),
      T(ox - 8, oy - s * 3 + 4, 'prize', 'k-tick', 'end'),
      line(ox, oy, lx, ly, { cls: 'k-guide' }),
      T(lx + 6, ly, 'the line', 'k-label'),
      line(ox, oy, fx, fy, { cls: 'l23a-kept' }),
      line(mx, my, fx, fy, { cls: 'l23a-err' }),
      circle(fx, fy, 5, { cls: 'l23a-pt-hollow' }),
      circle(mx, my, 6, { cls: 'l23a-pt' }),
      T(mx + 10, my + 16, '(3, 2)', 'k-num'),
    ];
    const y = oy + 52;
    out.push(line(16, y - 5, 40, y - 5, { cls: 'l23a-kept' }), T(48, y, 'kept: 12.5', 'k-label'),
      line(16, y + 19, 40, y + 19, { cls: 'l23a-err' }), T(48, y + 24, 'lost: 0.5', 'k-note-accent'),
      T(16, y + 52, 'squared length 13 = 12.5 + 0.5', 'k-num'));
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

    const col = ph ? { x: 16, bar: 92, max: 130, y: 394 } : { x: 330, bar: 400, max: 110, y: 110 };
    const lam = P.eigenvalues;
    let y = col.y;
    out.push(T(col.x, y, 'spread along each axis', 'k-name'));
    const erow = (yy, label, v, kept) => [
      T(col.x, yy, label, 'k-label'),
      rect(col.bar, yy - 10, Math.max(1.5, v / 50 * col.max), 12, { cls: kept ? 'l23a-bar' : 'l23a-bar-accent' }),
      T(col.bar + Math.max(1.5, v / 50 * col.max) + 6, yy, fmt(v), kept ? 'k-num' : 'k-num-accent'),
    ];
    y += 26; out.push(...erow(y, '1st', lam[0], true));
    y += 22; out.push(...erow(y, '2nd', lam[1], true));
    y += 22; out.push(...erow(y, '3rd', lam[2], false));
    y += 30; out.push(T(col.x, y, 'two numbers keep the two long bars', 'k-label'));
    y += 18; out.push(T(col.x, y, 'and lose the short amber one', 'k-note-accent'));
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
      T(16, 24, ph ? 'one message, squeezed to n numbers:' : 'one message, squeezed to n random numbers: where the stretch lands', 'k-name'),
      ph ? T(16, 42, 'where the stretch lands', 'k-name') : '',
      ph ? T(16, top - 18, 'outside the band:', 'k-tick') : '',
      rect(X(lo), top - 12, X(hi) - X(lo), bottom - top + 12, { cls: 'l23a-band' }),
      line(X(lo), top - 12, X(lo), bottom, { cls: 'l23a-band-edge' }),
      line(X(hi), top - 12, X(hi), bottom, { cls: 'l23a-band-edge' }),
      T(X(1), top - 18, 'band 1 ± 0.3', 'k-tick', 'middle'),
      line(x0, bottom, x0 + w, bottom, { cls: 'k-axis' }),
      ...[0.4, 0.7, 1, 1.3, 1.6].map(v => T(X(v), bottom + 18, String(v), 'k-tick', 'middle')),
      T(x0 + w, bottom + 38, 'stretch ‖Wx‖² / ‖x‖²', 'k-tick', 'end'),
    ];
    if (!ph) out.push(T(448, top - 18, 'outside the band', 'k-tick', 'start'));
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
      const share = ['13%', '0.3%', '0.000002%'][i];
      if (ph) kids.push(T(16, y0 + 44, share, 'k-num-accent'));
      else kids.push(T(448, y0 + 38, share, 'k-num-accent'));
      out.push(step(i + 1, `n = ${R.n}: ${share} of squeezes fall outside the band`, g({ anim: appear(i) }, kids)));
    });
    const ky = bottom + (ph ? 62 : 60);
    out.push(rect(16, ky - 11, 16, 12, { cls: 'l23a-tail' }),
      T(40, ky, 'shaded: the stretch leaves the band', 'k-label'),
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
    ];
    const d = J.curve.map(([m, n], i) => `${i ? 'L' : 'M'}${r2(LX(m))} ${r2(P.Y(n))}`).join('');
    out.push(path(d, { cls: 'l23a-jl-a' }), path(d, { cls: 'l23a-jl-b' }));
    const m30 = J.marks['30'], m1k = J.marks['1000'];
    out.push(circle(LX(30), P.Y(m30), 6, { cls: 'l23a-pt-accent' }),
      T(LX(30) + 4, P.Y(m30) + 24, ph ? '30: 651' : '30 messages: 651', 'k-num', 'start'),
      circle(LX(1000), P.Y(m1k), 6, { cls: 'l23a-pt-accent' }),
      T(LX(1000) - (ph ? 34 : 70), P.Y(m1k) - 26, ph ? '1,000: 1,121' : '1,000 messages: 1,121', 'k-num-accent', 'middle'));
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
    '.k-fig .l23a-kept { stroke: var(--ink); stroke-width: var(--line-mark); stroke-linecap: round; }',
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
      'On the left, the messages (3, 2, 0) and (2, 3, 0) on the axes free, prize and meeting. W sends both to the stored pair (5, 0). U brings that pair back as (2.5, 2.5, 0), halfway between them. A dashed line along (1, −1, 0) is the null space: everything on it is stored as zero.',
      'Two different messages, one stored pair. They differ by (1, −1, 0), which the squeeze turns into zero.',
      squeeze, 4),
    fig('shadow', [380, 380], 'Kept and lost',
      'A message with 3 free and 2 prize, and a line from the origin halfway between the two axes. The shadow of the message on the line is at (2.5, 2.5). The part of the line up to the shadow is what you keep, squared length 12.5. The short segment from the message to its shadow is what you lose, 0.5. Together they make the squared length of the message, 13.',
      'Kept and lost are at right angles, so their squares add up to the squared length of the message, whichever line you pick.',
      shadow),
    fig('pca', [380, 524], 'The best plane for six messages',
      'Six messages on the axes free, prize and meeting, with a shaded plane through the origin passing close to all of them and a dashed line inside it, the best single line. Short amber segments join each message to the plane. Three bars give the spread along the axes: 49.87, 26.94 and 1.19.',
      'Two numbers keep the two axes that spread the most. The loss, 1.19, is what the third axis would have kept.',
      pca),
    fig('distortion', [370, 410], 'The spread tightens as n grows',
      'Three curves show where the squared length after divided by the squared length before lands, for n = 50, 200 and 800 random rows. A band from 0.7 to 1.3 is shaded. The curve narrows around 1 as n grows, and the share outside the band falls from 13% to 0.3% to 0.000002%.',
      'More rows, a tighter spread around 1. The share outside the band falls fast.',
      distortion, 3),
    fig('jl', [380, 420], 'The vocabulary never enters',
      'The numbers per message that the Johnson-Lindenstrauss lemma asks for, against the number of messages on a log scale, for ε = 0.3 and δ = 0.05. It rises slowly from about 500 to about 2,000: 651 for 30 messages and 1,121 for 1,000. The curve for a vocabulary of 5,000,000 words lies exactly on the curve for 50,000.',
      'Many more messages cost only a few more numbers. The vocabulary costs nothing at all.',
      jl),
  ];
};
