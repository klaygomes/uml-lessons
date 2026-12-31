import { readFileSync } from 'node:fs';

export default k => {
  const { g, line, path, rect, text, step, plot } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const r2 = v => Math.round(v * 100) / 100;
  const rich = (x, y, parts, cls = 'k-label', anchor = 'start') =>
    `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${parts.map(p => (typeof p === 'string' ? esc(p)
      : p.sub ? `<tspan class="l10b-sub" baseline-shift="sub">${esc(p.sub)}</tspan>`
        : `<tspan class="l10b-sub" baseline-shift="super">${esc(p.sup)}</tspan>`)).join('')}</text>`;
  const plen = parts => parts.reduce((n, p) => n + (typeof p === 'string' ? p : p.sub || p.sup).length, 0);
  const plate = (x, y, parts, cls = 'k-label') => g({}, rect(x - 4, y - 12, plen(parts) * 7.44 + 8, 18, { cls: 'k-mask' }), rich(x, y, parts, cls, 'start'));
  const fade = (d, len = 0.8) => ({ k: 'in', d, len });
  const poly = (P, pts) => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${r2(P.X(a))} ${r2(P.Y(b))}`).join('');
  const sgn = (v, digits = 1) => k.fmt(v, digits);

  const CUTS = [2, 4, 6];
  const VOTES = [0.5, 1, -1, 1];
  const stumpAt = (t, x) => (t === 0 ? 1 : x > CUTS[t - 1] ? 1 : -1);
  const PIECES = [[0, 2], [2, 4], [4, 6], [6, 8]];
  const scoreOf = x => VOTES.reduce((s, w, t) => s + w * stumpAt(t, x), 0);
  const SCORES = PIECES.map(([a, b]) => scoreOf((a + b) / 2));

  const staircase = L => {
    const ph = L.phone;
    const x0 = ph ? 44 : 212, w = ph ? 260 : 372;
    const pitch = ph ? 76 : 54, top = ph ? 70 : 60;
    const rowY = t => top + t * pitch + (ph ? 22 : 0);
    const rowPlot = t => plot({ x: x0, y: rowY(t) - 14, w, h: 28, xs: [0, 8], ys: [-1, 1] });
    const P0 = rowPlot(0);
    const guideTop = top - 26, sumTop = rowY(3) + (ph ? 56 : 48), sumH = ph ? 84 : 90;
    const S = plot({ x: x0, y: sumTop, w, h: sumH, xs: [0, 8], ys: [-1, 2] });
    const signY = S.y1 + 30;
    const stumpPath = (P, t) => (t === 0 ? poly(P, [[0, 1], [8, 1]])
      : poly(P, [[0, -1], [CUTS[t - 1], -1], [CUTS[t - 1], 1], [8, 1]]));
    const subs = ['1', '2', '3', '4'];
    const rows = VOTES.map((v, t) => {
      const P = rowPlot(t), y = rowY(t);
      const vote = rich(16, ph ? y - 34 : y - 6, ['w', { sub: subs[t] }, ` = ${t === 0 ? '0.5' : sgn(v, 0)}`], 'k-num', 'start');
      const words = t === 0 ? ['θ', { sub: '0' }, ' = −∞: always +1'] : ['+1 above θ', { sub: String(t) }];
      const what = ph ? plate(128, y - 34, words) : rich(16, y + 18, words, 'k-label', 'start');
      return step(t + 1, `stump ${t + 1}, vote ${t === 0 ? '0.5' : sgn(v, 0)}, ${t === 0 ? 'always +1' : `switches from −1 to +1 at cut ${t}`}`,
        g({ anim: fade(0.2 + t) },
          text(P.x0 - 6, P.Y(1) + 4, '+1', { anchor: 'end', cls: 'k-tick' }),
          text(P.x0 - 6, P.Y(-1) + 4, '−1', { anchor: 'end', cls: 'k-tick' }),
          path(stumpPath(P, t), { cls: 'l10b-stump' }),
          vote, what));
    });
    const scorePath = poly(S, PIECES.flatMap(([a, b], i) => [[a, SCORES[i]], [b, SCORES[i]]]));
    return [
      CUTS.map((c, i) => line(P0.X(c), guideTop, P0.X(c), S.y1, { cls: 'k-guide' })),
      CUTS.map((c, i) => rich(P0.X(c), guideTop - 8, ['θ', { sub: String(i + 1) }], 'k-num', 'middle')),
      rich(P0.x1, guideTop - 8, ['x'], 'k-math', 'end'),
      rows,
      step(5, 'the score, the sum of the four voted stumps: −0.5, 1.5, −0.5, 1.5 on the four pieces',
        g({ anim: fade(4.4) },
          line(S.x0, S.Y(0), S.x1, S.Y(0), { cls: 'k-axis' }),
          text(S.x0 - 6, S.Y(0) + 4, '0', { anchor: 'end', cls: 'k-tick' }),
          path(scorePath, { cls: 'k-curve' }),
          PIECES.map(([a, b], i) => text(S.X((a + b) / 2), SCORES[i] > 0 ? S.Y(SCORES[i]) - 8 : S.Y(SCORES[i]) + 18, sgn(SCORES[i]), { cls: 'k-num' })),
          ph ? plate(16, S.y0 - 14, ['score: the sum of w × stump'])
            : [text(16, S.Y(0.5) - 4, 'score', { anchor: 'start', cls: 'k-name' }),
              text(16, S.Y(0.5) + 16, 'the sum of w × stump', { anchor: 'start', cls: 'k-label' })])),
      step(6, 'the sign of the score alternates: −1, +1, −1, +1',
        g({ anim: fade(5.4) },
          text(ph ? 16 : 16, signY, 'sign', { anchor: 'start', cls: ph ? 'k-label' : 'k-name' }),
          PIECES.map(([a, b], i) => text(S.X((a + b) / 2), signY, SCORES[i] > 0 ? '+1' : '−1', { cls: 'k-num-accent' })))),
      text(ph ? 16 : 16, signY + 30, ph ? 'each cut flips the sign' : 'each cut flips the sign of the score', { anchor: 'start', cls: 'k-note' }),
    ];
  };

  const RUN = JSON.parse(readFileSync(new URL('../3-page/lab-data.js', import.meta.url), 'utf8')
    .replace(/^[^=]*=\s*/, '').replace(/;\s*$/, ''));
  const WEEK = RUN.weeks[0];
  const gapOf = T => {
    const logH = T * (Math.log(102) + 1 + 10 * Math.log(6) - Math.log(T));
    return Math.sqrt((logH + Math.log(200 / 0.05)) / (2 * RUN.m));
  };
  const TS = k.range(1, 100);
  const LS = TS.map(T => [T, WEEK.wrong[T - 1] / RUN.m]);
  const ZT = TS.map(T => [T, WEEK.z[T - 1]]);
  const CERT = LS.map(([T, v]) => [T, v + gapOf(T)]);
  const PASS = TS.filter(T => CERT[T - 1][1] <= 0.2);
  const LOW = CERT.reduce((b, c) => (c[1] < b[1] ? c : b));
  if (PASS.join() !== WEEK.pass.join() || LOW[0] !== WEEK.low) throw new Error('tradeoff: run data disagrees with the certificate');
  const RUNS = PASS.reduce((rs, T) => {
    const last = rs[rs.length - 1];
    if (last && last[1] === T - 1) last[1] = T; else rs.push([T, T]);
    return rs;
  }, []);
  const YMAX = 0.6;
  const f3 = v => v.toFixed(3);
  const diamond = (x, y, s = 6) => path(`M${r2(x)} ${r2(y - s)}L${r2(x + s)} ${r2(y)}L${r2(x)} ${r2(y + s)}L${r2(x - s)} ${r2(y)}Z`, { cls: 'l10b-cert' });
  const clipTop = pts => {
    const i = pts.findIndex(([, v]) => v <= YMAX);
    if (i <= 0) return pts;
    const [[t0, v0], [t1, v1]] = [pts[i - 1], pts[i]];
    return [[t0 + (v0 - YMAX) / (v0 - v1) * (t1 - t0), YMAX], ...pts.slice(i)];
  };

  const tradeoff = L => {
    const ph = L.phone;
    const P = ph ? plot({ x: 48, y: 40, w: 256, h: 240, xs: [0, 100], ys: [0, YMAX] })
      : plot({ x: 64, y: 40, w: 512, h: 260, xs: [0, 100], ys: [0, YMAX] });
    const yT = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6];
    const xT = ph ? [1, 20, 40, 60, 80, 100] : [1, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    const legY = P.y1 + (ph ? 62 : 64);
    const main = RUNS.reduce((b, r) => (r[1] - r[0] > b[1] - b[0] ? r : b));
    const rest = RUNS.filter(r => r !== main);
    const restT = rest.flatMap(([a, b]) => k.range(a, b));
    const items = [
      [(x, y) => [line(x, y - 4, x + 28, y - 4, { cls: 'k-curve' })], ['empirical risk L', { sub: 'S' }]],
      [(x, y) => [line(x, y - 4, x + 28, y - 4, { cls: 'l10b-zline' })], ['bound Z', { sub: 'T' }]],
      [(x, y) => [line(x, y - 4, x + 28, y - 4, { cls: 'l10b-gap' })], ['gap(T)']],
      [(x, y) => [line(x, y - 4, x + 28, y - 4, { cls: 'l10b-cert-line' })], ['certified risk L', { sub: 'S' }, ' + gap']],
      [(x, y) => [line(x, y - 4, x + 28, y - 4, { cls: 'l10b-promise' })], ['the promise, 0.20']],
      [(x, y) => [rect(x + 2, y - 11, 24, 14, { cls: 'l10b-window' })], ['T with certified risk ≤ 0.20']],
    ];
    const legend = items.map(([mark, parts], i) => {
      const col = ph ? 0 : i % 2, row = ph ? i : Math.floor(i / 2);
      const x = ph ? 16 : 24 + col * 288, y = legY + row * 22;
      return g({}, mark(x, y), rich(x + 38, y, parts, 'k-label', 'start'));
    });
    const restMid = rest.length ? (P.X(rest[0][0] - 0.5) + P.X(rest[rest.length - 1][1] + 0.5)) / 2 : 0;
    return [
      RUNS.map(([a, b]) => rect(P.X(a - 0.5), P.y0, P.X(b + 0.5) - P.X(a - 0.5), P.h, { cls: 'l10b-window' })),
      yT.map(v => line(P.x0, P.Y(v), P.x1, P.Y(v), { cls: 'k-grid' })),
      line(P.x0, P.y1, P.x1, P.y1, { cls: 'k-axis' }),
      yT.map(v => text(P.x0 - 8, P.Y(v) + 4, v.toFixed(1), { anchor: 'end', cls: 'k-tick' })),
      xT.map(v => text(P.X(v), P.y1 + 18, String(v), { cls: 'k-tick' })),
      text(P.x1, P.y1 + 38, 'rounds T', { anchor: 'end', cls: 'k-tick' }),
      text(P.x0 - 8, P.y0 - 14, 'risk', { anchor: 'end', cls: 'k-tick' }),
      text(P.X(main[1] + 0.5) - 6, P.y0 + 16, `T = ${main[0]} to ${main[1]}`, { anchor: 'end', cls: 'k-num-ok' }),
      rest.length ? text(restMid, P.y0 + 34, `and ${restT.join(', ')}`, { cls: 'k-num-ok' }) : '',
      line(P.x0, P.Y(0.2), P.x1, P.Y(0.2), { cls: 'l10b-promise' }),
      path(poly(P, TS.map(T => [T, gapOf(T)])), { cls: 'l10b-gap' }),
      path(poly(P, clipTop(ZT)), { cls: 'l10b-zline' }),
      rich(P.X(1) + 8, P.y0 - 14, ['Z', { sub: 'T' }, ` = ${f3(ZT[0][1])} at T = 1, above the chart`], 'k-label', 'start'),
      path(poly(P, LS), { cls: 'k-curve' }),
      path(poly(P, CERT), { cls: 'l10b-cert-line' }),
      diamond(P.X(LOW[0]), P.Y(LOW[1])),
      k.masked(P.X(LOW[0] + 2), P.Y(0.075), ph ? `lowest: ${f3(LOW[1])} at ${LOW[0]}` : `lowest certified: ${f3(LOW[1])} at T = ${LOW[0]}`, { anchor: 'start', cls: 'k-num-accent' }),
      legend,
    ];
  };

  const ROWS3 = ['+++', '−−−', '++−', '+−−', '−++', '−−+', '−+−', '+−+'];
  const changesOf = r => (r[0] !== r[1] ? 1 : 0) + (r[1] !== r[2] ? 1 : 0);
  const draws = (r, T) => { const c = changesOf(r); return c < T || (c === T && (T % 2 === 1 || r[0] === '−')); };
  const reach = L => {
    const ph = L.phone;
    const col = t => (ph ? 140 + t * 64 : 280 + t * 120);
    const dotX = i => (ph ? 24 + i * 30 : 56 + i * 40);
    const top = ph ? 72 : 70, pitch = 30;
    const dot = (x, y, junk) => k.circle(x, y, 7, { cls: junk ? 'l10b-junk' : 'l10b-keep' });
    const out = [];
    out.push(text(dotX(1), 24, 'messages', { cls: 'k-label' }));
    [0, 1, 2].forEach(i => out.push(text(dotX(i), 46, String(i + 1), { cls: 'k-tick' })));
    out.push(text(col(1), 24, 'stumps in the vote', { cls: 'k-label' }));
    [1, 2, 3].forEach(T => out.push(text(col(T - 1), 46, String(T), { cls: 'k-name' })));
    ROWS3.forEach((r, j) => {
      const y = top + j * pitch + (j >= 6 ? 8 : 0);
      [...r].forEach((s, i) => out.push(dot(dotX(i), y - 4, s === '+')));
      [1, 2, 3].forEach(T => out.push(draws(r, T)
        ? text(col(T - 1), y, 'yes', { cls: 'k-num' })
        : text(col(T - 1), y, 'no', { cls: 'k-num-accent' })));
    });
    out.push(line(12, top + 6 * pitch - 14, (ph ? 308 : 588), top + 6 * pitch - 14, { cls: 'k-guide' }));
    const foot = top + 8 * pitch + 20;
    out.push(line(12, foot - 22, (ph ? 308 : 588), foot - 22, { cls: 'k-axis' }));
    out.push(text(dotX(1), foot, 'drawn', { cls: 'k-label' }));
    [1, 2, 3].forEach(T => out.push(text(col(T - 1), foot, `${ROWS3.filter(r => draws(r, T)).length} of 8`, { cls: 'k-num' })));
    out.push(g({}, dot(ph ? 40 : 56, foot + 28, true), text((ph ? 40 : 56) + 14, foot + 32, 'junk', { anchor: 'start', cls: 'k-label' })));
    out.push(g({}, dot(ph ? 120 : 140, foot + 28, false), text((ph ? 120 : 140) + 14, foot + 32, 'keep', { anchor: 'start', cls: 'k-label' })));
    return out;
  };

  const MASKS = [
    ['A', 'side by side', [[0, 0, 0.5, 1, 1], [0.5, 0, 0.5, 1, -1]]],
    ['B', 'stacked', [[0, 0, 1, 0.5, 1], [0, 0.5, 1, 0.5, -1]]],
    ['C', 'centre − outer', [[0, 0, 1 / 3, 1, -1], [1 / 3, 0, 1 / 3, 1, 1], [2 / 3, 0, 1 / 3, 1, -1]]],
    ['D', 'diagonal pairs', [[0, 0, 0.5, 0.5, 1], [0.5, 0, 0.5, 0.5, -1], [0, 0.5, 0.5, 0.5, -1], [0.5, 0.5, 0.5, 0.5, 1]]],
  ];
  const minusPattern = slug => `<defs><pattern id="${slug}-minus" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" class="l10b-minus-bg"/><line x1="0" y1="0" x2="0" y2="6" class="l10b-minus-line"/></pattern></defs>`;
  const region = (slug, x, y, w, h, s, glyph = true) => g({},
    rect(x, y, w, h, { cls: s > 0 ? 'l10b-plus' : 'l10b-minus', fill: s > 0 ? undefined : `url(#${slug}-minus)` }),
    glyph ? g({}, rect(x + w / 2 - 9, y + h / 2 - 11, 18, 18, { cls: 'k-mask', rx: 3 }),
      text(x + w / 2, y + h / 2 + 4, s > 0 ? '+' : '−', { cls: 'l10b-glyph' })) : '');
  const mask = (slug, x, y, size, parts, glyph = true) => g({},
    parts.map(([a, b, w, h, s]) => region(slug, x + a * size, y + b * size, w * size, h * size, s, glyph)),
    rect(x, y, size, size, { cls: 'l10b-mask-frame', fill: 'none' }));

  const haar = L => {
    const ph = L.phone, sl = L.slug;
    const size = ph ? 88 : 96;
    const at = i => ph ? [24 + (i % 2) * 160, 40 + Math.floor(i / 2) * 156] : [24 + i * 144, 40];
    const masks = MASKS.map(([name, note, parts], i) => {
      const [x, y] = at(i);
      return g({},
        text(x, y - 10, `type ${name}`, { anchor: 'start', cls: 'k-name' }),
        mask(sl, x, y + 4, size, parts),
        text(x, y + size + 26, note, { anchor: 'start', cls: 'k-label' }));
    });
    const cell = ph ? 11 : 8;
    const gx = ph ? 28 : 24, gy = ph ? 372 : 208;
    const R = [3, 6, 18, 8];
    const grid = [];
    for (let i = 0; i <= 24; i += 1) {
      grid.push(line(gx + i * cell, gy, gx + i * cell, gy + 24 * cell, { cls: i % 6 === 0 ? 'l10b-grid-strong' : 'k-grid' }));
      grid.push(line(gx, gy + i * cell, gx + 24 * cell, gy + i * cell, { cls: i % 6 === 0 ? 'l10b-grid-strong' : 'k-grid' }));
    }
    const [rc, rr, rw, rh] = R;
    const rx = gx + rc * cell, ry = gy + rr * cell;
    const notes = ph ? [16, gy + 24 * cell + 34] : [gx + 24 * cell + 40, gy + 18];
    const lines = [
      ['a 24 × 24 grey image', 'k-label'],
      ['R: an axis-aligned rectangle', 'k-label'],
      ['type B stretched to fill R', 'k-label'],
      ['g = (sum of the pixels in +)', 'k-num'],
      ['  − (sum of the pixels in −)', 'k-num'],
    ];
    return [
      minusPattern(sl),
      masks,
      g({}, grid),
      text(gx, gy - 12, '24 × 24 pixels', { anchor: 'start', cls: 'k-tick' }),
      mask(sl, rx, ry, 1, [[0, 0, rw * cell, rh * cell / 2, 1], [0, rh * cell / 2, rw * cell, rh * cell / 2, -1]], false),
      text(rx + rw * cell / 2, ry + rh * cell / 4 + 5, '+', { cls: 'l10b-glyph' }),
      text(rx + rw * cell / 2, ry + 3 * rh * cell / 4 + 5, '−', { cls: 'l10b-glyph' }),
      rect(rx, ry, rw * cell, rh * cell, { cls: 'l10b-r', fill: 'none' }),
      text(rx + rw * cell + 6, ry + 12, 'R', { anchor: 'start', cls: 'k-math' }),
      lines.map(([s, cls], i) => text(notes[0], notes[1] + i * 22 + (i >= 3 ? 12 : 0), s, { anchor: 'start', cls, 'xml:space': 'preserve' })),
      g({}, rect(notes[0], notes[1] + 5 * 22 + 22, 24, 16, { cls: 'l10b-plus' }), text(notes[0] + 32, notes[1] + 5 * 22 + 34, 'plain: +, added', { anchor: 'start', cls: 'k-label' })),
      g({}, rect(notes[0], notes[1] + 6 * 22 + 24, 24, 16, { cls: 'l10b-minus', fill: `url(#${sl}-minus)` }), text(notes[0] + 32, notes[1] + 6 * 22 + 36, 'lined: −, subtracted', { anchor: 'start', cls: 'k-label' })),
    ];
  };

  const css = [
    '.k-fig .l10b-junk { fill: var(--ink); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l10b-keep { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l10b-sub { font-size: var(--text-fig); }',
    '.k-fig .l10b-stump { stroke: var(--ink); stroke-width: var(--line-strong); fill: none; }',
    '.k-fig .l10b-zline { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 7 5; fill: none; }',
    '.k-fig .l10b-gap { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 1 4; stroke-linecap: round; fill: none; }',
    '.k-fig .l10b-cert { fill: var(--accent); stroke: var(--paper); stroke-width: var(--line-hair); }',
    '.k-fig .l10b-cert-line { stroke: var(--accent); stroke-width: var(--line-mark); fill: none; stroke-linejoin: round; }',
    '.k-fig .l10b-promise { stroke: var(--ink); stroke-width: var(--line-hair); stroke-dasharray: 10 3 2 3; fill: none; }',
    '.k-fig .l10b-window { fill: var(--ok-soft); }',
    '.k-fig .l10b-plus { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l10b-minus { stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l10b-minus-bg { fill: var(--paper-2); }',
    '.k-fig .l10b-minus-line { stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l10b-mask-frame { stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l10b-glyph { font-family: var(--font-ui); font-weight: var(--weight-bold); font-size: var(--text-fig-name); fill: var(--ink); }',
    '.k-fig .l10b-grid-strong { stroke: var(--ink-soft); stroke-width: var(--line-hair); opacity: 0.5; }',
    '.k-fig .l10b-r { stroke: var(--ink); stroke-width: var(--line-mark); }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 10b · boosting and fresh mail', css, body: (kk, L) => body(L),
  });

  return [
    fig('reach', [372, 374], 'One, two and three stumps on three messages',
      'The eight labellings of three messages on a line, against votes of one, two and three stumps. One stump draws the six with at most one change of label. Two stumps also draw keep, junk, keep, but not junk, keep, junk. Three stumps draw all eight.',
      'Each row is one labelling. One more stump, one more row drawn: 6, then 7, then all 8.',
      reach),
    fig('staircase', [452, 556], 'Four stumps, one alternating vote',
      'Four stumps on the line with cuts θ1 < θ2 < θ3. Stump 1 uses θ0 = minus infinity, so it always says +1, with vote 0.5; stumps 2, 3 and 4 switch from −1 to +1 at θ1, θ2 and θ3, with votes 1, −1 and 1. Their voted sum, the score, is −0.5, 1.5, −0.5 and 1.5 on the four pieces, so its sign is −1, +1, −1, +1.',
      'With votes 0.5, 1, −1, 1, every cut a point passes swings the score by 2, up or down in turn. The score never reaches 0, and its sign alternates on the four pieces.',
      staircase, 6),
    fig('tradeoff', [430, 476], 'The dial T',
      'For rounds T from 1 to 100 on the lab’s mail: the empirical risk falls from 0.370 at T = 1 to 0.009 at T = 100; the bound Z_T sits above it and falls from 0.966 to 0.168; gap(T) rises from 0.028 to 0.218. The certified risk, their sum, is 0.398 at T = 1, lowest at 0.173 at T = 39, and 0.227 at T = 100. It is at most 0.20 for every T from 23 to 74 and for T = 76, shaded.',
      'The empirical risk falls and gap(T) rises, so their sum, the certified risk, is lowest in the middle: 0.173 at 39 rounds. It stays at most 0.20 from 23 to 74 rounds, and by a hair at 76.',
      tradeoff),
    fig('haar', [464, 870], 'Four masks and a rectangle',
      'The four mask types: A, two halves side by side; B, two stacked halves; C, three vertical strips, the centre added and the two outer ones subtracted; D, four quarters, one diagonal pair added and the other subtracted. Added regions are plain and marked +, subtracted regions are lined and marked −. Below, a 24 by 24 pixel grid with a rectangle R, and mask B stretched to fill it: g is the sum of the pixels in the + half minus the sum in the − half.',
      'Each number g is a mask type and a rectangle R: stretch the mask over R, add the pixels under +, subtract the pixels under −.',
      haar),
  ];
};
