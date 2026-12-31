import { readFileSync } from 'node:fs';

const DATA = JSON.parse(readFileSync(new URL('../data/figures.json', import.meta.url), 'utf8'));

export default k => {
  const { g, line, path, rect, circle, text, step, arrow, axes, curve, fmt, legend } = k;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const T = (x, y, s, cls = 'k-label', anchor = 'start') => text(x, y, s, { anchor, cls });
  const r2 = v => Math.round(v * 100) / 100;
  const M = (x, y, parts, cls = 'k-math', anchor = 'start') => {
    let at = 0;
    const inner = parts.map(p => {
      const [s, kind] = typeof p === 'string' ? [p, ''] : p;
      const want = kind === 'sub' ? 5 : kind === 'sup' ? -7 : 0;
      const dy = want - at;
      at = want;
      const c = kind ? ` class="l24a-${kind}"` : '';
      return `<tspan${c}${dy ? ` dy="${dy}"` : ''}>${esc(s)}</tspan>`;
    }).join('');
    return `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" class="${cls}">${inner}</text>`;
  };
  const dotAt = (x, y, cls) => circle(x, y, 4.5, { cls });
  const sq = (x, y, cls) => rect(x - 4, y - 4, 8, 8, { cls });

  const generative = L => {
    const ph = L.phone, G = DATA.generative, sl = L.slug;
    const side = ph ? 220 : 230;
    const panels = ph ? [[40, 56], [40, 356]] : [[30, 66], [340, 66]];
    const head = ph ? [[16, 24, 42], [16, 324, 342]] : [[16, 24, 42], [326, 24, 42]];
    const mk = ([x, y]) => k.plot({ x, y, w: side, h: side, xs: [0, 1], ys: [0, 1] });
    const pts = P => [
      ...G.junk.map(([a, b]) => dotAt(P.X(a), P.Y(b), 'l24a-junk')),
      ...G.keep.map(([a, b]) => sq(P.X(a), P.Y(b), 'l24a-keep')),
    ];
    const A = mk(panels[0]), B = mk(panels[1]);
    const left = [
      T(head[0][0], head[0][1], 'discriminative', 'k-name'),
      T(head[0][0], head[0][2], 'learn only the boundary', 'k-tick'),
      rect(A.x0, A.y0, A.w, A.h, { cls: 'k-frame', fill: 'none' }),
      ...pts(A),
      line(A.X(0.04), A.Y(0.96), A.X(0.96), A.Y(0.04), { cls: 'l24a-boundary' }),
      k.masked(A.X(0.86), A.Y(0.08) - 6, 'boundary', { anchor: 'middle' }),
    ];
    const rad = G.spread * 2.3 * side;
    const [jx, jy] = [B.X(G.junk_c[0]), B.Y(G.junk_c[1])];
    const [kx, ky] = [B.X(G.keep_c[0]), B.Y(G.keep_c[1])];
    const [nx, ny] = [B.X(G.new[0]), B.Y(G.new[1])];
    const right = [
      T(head[1][0], head[1][1], 'generative', 'k-name'),
      T(head[1][0], head[1][2], 'learn how each kind is written', 'k-tick'),
      rect(B.x0, B.y0, B.w, B.h, { cls: 'k-frame', fill: 'none' }),
      circle(jx, jy, rad, { cls: 'l24a-cloud', fill: 'none' }),
      circle(kx, ky, rad, { cls: 'l24a-cloud', fill: 'none' }),
      ...pts(B),
      arrow(sl, [[nx + 10, ny], [jx, ny], [jx, jy + rad + 4]], { tone: 'accent' }),
      arrow(sl, [[nx - 10, ny], [kx, ny], [kx, ky - rad - 4]], { tone: 'accent' }),
      k.masked(nx, ny + 5, '?', { anchor: 'middle', cls: 'k-name-accent', size: 15 }),
      k.masked(jx + 8, ny - 6, 'from junk?', { anchor: 'start', cls: 'k-num-accent' }),
      k.masked(kx + 8, ny + 18, 'from keep?', { anchor: 'start', cls: 'k-num-accent' }),
      T(B.X(0.97), B.Y(0.95), 'junk writer', 'k-label', 'end'),
      T(B.X(0.03), B.Y(0.03) - 4, 'keep writer', 'k-label', 'start'),
    ];
    const ly = ph ? 616 : 324;
    const key = [
      dotAt(ph ? 26 : 26, ly - 4, 'l24a-junk'), T(ph ? 38 : 38, ly, 'junk message', 'k-label'),
      sq(ph ? 156 : 156, ly - 4, 'l24a-keep'), T(ph ? 168 : 168, ly, 'keep message', 'k-label'),
    ];
    if (!ph) key.push(T(326, ly, 'each writer: a few parameters', 'k-note'));
    else key.push(T(16, ly + 26, 'each writer: a few parameters', 'k-note'));
    return [...left, ...right, ...key];
  };

  const likelihood = L => {
    const ph = L.phone, D = DATA.likelihood, sl = L.slug;
    const P = ph ? k.plot({ x: 48, y: 92, w: 236, h: 190, xs: [0, 1], ys: [-8, 0] })
      : k.plot({ x: 72, y: 72, w: 500, h: 200, xs: [0, 1], ys: [-8, 0] });
    const main = t => 3 * Math.log(t) + Math.log(1 - t);
    const none = t => 4 * Math.log(1 - t);
    const lo = Math.exp(-8 / 3) * 1.02, hiNone = 1 - Math.exp(-2);
    const out = [
      axes(P, { zero: false, xTicks: [[0, '0'], [0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75'], [1, '1']], yTicks: [[-8, '−8'], [-6, '−6'], [-4, '−4'], [-2, '−2'], [0, '0']], xTitle: 'θ', grid: true }),
      T(P.x0 - 40, P.y0 - 14, 'log of the chance', 'k-tick'),
      curve(P, none, { from: 0, to: hiNone, cls: 'k-curve-soft' }),
      curve(P, main, { from: lo, to: 0.9995, n: 600, cls: 'k-curve' }),
      line(P.X(0.75), P.Y(D.peak) + 8, P.X(0.75), P.y1, { cls: 'l24a-lead' }),
    ];
    const lab = ph ? [[10, 16, 'start'], [-8, 18, 'end'], [0, -14, 'middle'], [8, 4, 'start']]
      : [[10, 16, 'start'], [-10, 18, 'end'], [0, -14, 'middle'], [10, 18, 'start']];
    D.table.forEach(([t, , v], i) => {
      const peak = t === D.argmax;
      out.push(dotAt(P.X(t), P.Y(v), peak ? 'l24a-peak' : 'l24a-dot'));
      const [dx, dy, an] = lab[i];
      out.push(k.masked(P.X(t) + dx, P.Y(v) + dy, peak ? `${fmt(v, 3)}, peak at 3/4` : fmt(v, 3), { anchor: an, cls: peak ? 'k-num-accent' : 'k-num' }));
    });
    out.push(legend(sl, 16, ph ? 24 : 26, [['k-curve', '“prize”: 3 of 4 (1, 0, 1, 1)'], ['k-curve-soft', 'no hits, 0 of 4: highest at θ = 0']], { dx: 260, dy: 22, cols: ph ? 1 : 2 }));
    return out;
  };

  const logloss = L => {
    const ph = L.phone, D = DATA.logloss;
    const P = ph ? k.plot({ x: 56, y: 76, w: 248, h: 190, xs: [0, 3], ys: [0, 0.9] })
      : k.plot({ x: 72, y: 76, w: 330, h: 190, xs: [0, 3], ys: [0, 0.9] });
    const bw = ph ? 52 : 60;
    const out = [axes(P, { zero: false, yTicks: [[0, '0'], [0.3, '0.3'], [0.6, '0.6'], [0.9, '0.9']] }),
      T(P.x0 - 40, P.y0 - 20, 'expected log loss (nats)', 'k-tick')];
    D.rows.forEach((r, i) => {
      const cx = P.X(i + 0.5), x = cx - bw / 2;
      out.push(rect(x, P.Y(D.H), bw, P.Y(0) - P.Y(D.H), { cls: 'l24a-ent' }));
      if (r.D > 0) out.push(rect(x, P.Y(r.risk), bw, P.Y(D.H) - P.Y(r.risk), { cls: 'l24a-rel' }));
      out.push(T(cx, P.Y(r.risk) - (r.D > 0 ? 24 : 8), fmt(r.risk, 3), 'k-num', 'middle'));
      if (r.D > 0) out.push(T(cx, P.Y(r.risk) - 8, `+${fmt(r.D, 3)}`, 'k-num-accent', 'middle'));
      const truth = Math.abs(r.theta - D.p) < 1e-9;
      out.push(T(cx, P.y1 + 18, `θ = ${r.theta}`, truth ? 'k-num-ok' : 'k-tick', 'middle'));
      if (truth) out.push(T(cx, P.y1 + 34, 'the truth', 'k-num-ok', 'middle'));
    });
    out.push(line(P.x0, P.Y(D.H), P.x1 + (ph ? 0 : 20), P.Y(D.H), { cls: 'l24a-floor' }));
    if (ph) {
      out.push(T(16, 24, 'true chance of a 1: 0.3', 'k-name'));
      out.push(rect(16, 320, 16, 12, { cls: 'l24a-ent' }), T(40, 330, `entropy ${fmt(D.H, 3)}: nobody beats this`, 'k-label'));
      out.push(rect(16, 342, 16, 12, { cls: 'l24a-rel' }), T(40, 352, 'price of a wrong θ', 'k-label'));
    } else {
      const cx = 440;
      out.push(T(16, 26, 'true chance of a 1: 0.3', 'k-name'));
      out.push(rect(cx, 78, 16, 12, { cls: 'l24a-rel' }), T(cx + 22, 88, 'price of a wrong θ', 'k-label'));
      out.push(T(cx, P.Y(D.H) + 4, `entropy ${fmt(D.H, 3)}`, 'k-label'), T(cx, P.Y(D.H) + 26, 'nobody beats this', 'k-note'));
      out.push(rect(cx, 222, 16, 12, { cls: 'l24a-ent' }), T(cx + 22, 232, 'entropy', 'k-label'));
    }
    return out;
  };

  const scorecard = L => {
    const ph = L.phone;
    const words = ['free', 'prize', 'click', 'invoice', 'meeting', 'lunch', 'winner'];
    const inMsg = [1, 0, 1, 0, 1, 0, 0];
    const junk = ['3/4', '1/4', '3/4', '1', '0', '1', '1'];
    const keep = ['1/4', '1', '1/4', '3/4', '3/4', '1/4', '1'];
    const xw = ph ? 14 : 72, xi = ph ? 128 : 236, xj = ph ? 206 : 368, xk = ph ? 278 : 500;
    const y0 = 70, dy = 30, tw = ph ? 56 : 90;
    const tile = (x, y, v, hot) => rect(x - tw / 2, y - 18, tw, 26, { cls: hot ? 'l24a-veto' : 'l24a-tile' }) + T(x, y, v, hot ? 'k-name-accent' : 'k-num', 'middle');
    const head = [T(xw, 26, 'word', 'k-tick'), T(xi, 26, 'in it?', 'k-tick', 'middle'),
      T(xj, 26, ph ? 'junk' : 'junk writer', 'k-name', 'middle'), T(xk, 26, ph ? 'keep' : 'keep writer', 'k-name', 'middle'),
      line(xw, 40, xk + tw / 2, 40, { cls: 'k-axis' })];
    const names = words.map((w, i) => {
      const y = y0 + i * dy;
      return T(xw, y, w, inMsg[i] ? 'k-name' : 'k-label') + T(xi, y, inMsg[i] ? 'yes' : 'no', inMsg[i] ? 'k-label' : 'k-tick', 'middle');
    });
    const col = (x, vals) => vals.map((v, i) => tile(x, y0 + i * dy, v, v === '0'));
    const yl = y0 + 6 * dy + 22, yp = yl + 30;
    return [...head, ...names,
      step(1, 'seven factors for the junk writer', ...col(xj, junk)),
      step(2, 'one of them is 0, so the product is 0', line(xj - tw / 2, yl, xj + tw / 2, yl, { cls: 'k-axis' }), T(xj, yp, '0', 'k-name-accent', 'middle')),
      step(3, 'the keep writer has no zero here', ...col(xk, keep), line(xk - tw / 2, yl, xk + tw / 2, yl, { cls: 'k-axis' }), T(xk, yp, '9/1024', 'k-name', 'middle')),
      T(xw, yp, 'multiply', 'k-label')];
  };

  const neverSeen = L => {
    const ph = L.phone, Z = DATA.zero;
    const th = Z.theta;
    const A = ph ? k.plot({ x: 44, y: 92, w: 256, h: 160, xs: [0, 600], ys: [0, 1] })
      : k.plot({ x: 56, y: 88, w: 500, h: 160, xs: [0, 600], ys: [0, 1] });
    return [
      line(16, 24, 40, 24, { cls: 'k-curve k-legend-line' }),
      M(48, 28, ['chance all m lack the word: (1 − θ', ['*', 'sup'], ')', ['m', 'sup']], 'k-label'),
      line(16, 48, 40, 48, { cls: 'k-curve-soft k-legend-line' }),
      M(48, 52, ['the easier floor: e', ['−2θ*m', 'sup']], 'k-label'),
      axes(A, { zero: false, xTicks: [[0, '0'], [200, '200'], [400, '400'], [600, '600']], yTicks: [[0, '0'], [0.5, '0.5'], [1, '1']], xTitle: 'm, labelled junk messages' }),
      line(A.x0, A.Y(0.5), A.x1, A.Y(0.5), { cls: 'k-guide' }),
      curve(A, m => Math.exp(-2 * th * m), { cls: 'k-curve-soft' }),
      curve(A, m => (1 - th) ** m, { cls: 'k-curve' }),
      line(A.X(Z.threshold), A.Y(1), A.X(Z.threshold), A.y1, { cls: 'l24a-lead' }),
      dotAt(A.X(Z.threshold), A.Y(Z.at173), 'l24a-peak'),
      k.masked(A.X(Z.threshold) + 8, A.Y(0.85), `m = ${Z.threshold}: chance ${Z.at173}`, { anchor: 'start', cls: 'k-num-accent' }),
      k.masked(A.x1, A.Y(0.5) - 6, 'one half', { anchor: 'end', cls: 'k-tick' }),
    ];
  };

  const veto = L => {
    const ph = L.phone, sl = L.slug;
    const B = ph ? k.plot({ x: 44, y: 96, w: 256, h: 180, xs: [0, 1], ys: [0, 8] })
      : k.plot({ x: 72, y: 96, w: 480, h: 180, xs: [0, 1], ys: [0, 8] });
    const lo = Math.exp(-8);
    const at = (q, dx, dy, s, cls) => [dotAt(B.X(q), B.Y(-Math.log(q)), 'l24a-dot'), k.masked(B.X(q) + dx, B.Y(-Math.log(q)) + dy, s, { anchor: 'start', cls })];
    return [
      T(16, 24, 'surprise, in nats: −log q', 'k-name'),
      axes(B, { zero: false, xTicks: [[0, '0'], [0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75'], [1, '1']], yTicks: [[0, '0'], [2, '2'], [4, '4'], [6, '6'], [8, '8']], xTitle: 'q, the probability you gave' }),
      curve(B, q => -Math.log(q), { from: lo, to: 0.02, n: 200, cls: 'k-curve' }),
      curve(B, q => -Math.log(q), { from: 0.02, to: 1, n: 300, cls: 'k-curve' }),
      arrow(sl, [[B.X(0) + 3, B.y0 + 2], [B.X(0) + 3, B.y0 - 34]], { tone: 'accent' }),
      k.masked(B.X(0) + 14, B.y0 - 22, 'toward q = 0: no top', { anchor: 'start', cls: 'k-num-accent' }),
      ...at(0.01, 8, -4, '0.01 costs 4.6', 'k-num'),
      ...at(0.1, 8, -6, '0.1 costs 2.3', 'k-num'),
      ...at(0.75, -48, -12, '0.75 costs 0.29', 'k-num'),
    ];
  };

  const pseudocounts = L => {
    const ph = L.phone, D = DATA.pseudocounts, sl = L.slug;
    const x0 = ph ? 24 : 120, x1 = ph ? 296 : 560;
    const X = v => x0 + v * (x1 - x0);
    const rowsY = ph ? [150, 260] : [104, 180];
    const frac = { '0,0': '0', '0,1': '1/6', '0,5': '5/14', '3,0': '3/4', '3,1': '4/6', '3,5': '8/14' };
    const shape = (a, x, y) => a === 0 ? circle(x, y, 5, { cls: 'l24a-mle' })
      : a === 1 ? circle(x, y, 5, { cls: 'l24a-one' }) : rect(x - 5, y - 5, 10, 10, { cls: 'l24a-five' });
    const out = [];
    const base = [];
    D.rows.forEach((r, i) => {
      const y = rowsY[i];
      base.push(line(X(0), y, X(1), y, { cls: 'k-axis' }));
      [[0, '0'], [1, '1']].forEach(([v, s]) => base.push(line(X(v), y - 4, X(v), y + 4, { cls: 'k-axis' })));
      base.push(ph ? T(16, y - 34, `${r.k} of ${D.m} messages`, 'k-label') : T(16, y + 4, `${r.k} of ${D.m}`, 'k-label'));
    });
    const midTop = rowsY[0] - (ph ? 26 : 30), midBot = rowsY[1] + 12;
    base.push(line(X(0.5), midTop, X(0.5), midBot, { cls: 'k-guide' }), T(X(0.5), ph ? midTop - 6 : midBot + 16, '1/2', 'k-tick', 'middle'));
    const marks = a => D.rows.map((r, i) => {
      const y = rowsY[i], est = r.est.find(e => e[0] === a)[1], mle = r.est[0][1];
      const below = !(ph && i === 1 && a === 1);
      const lab = T(X(est), below ? y + 24 : y - 14, frac[`${r.k},${a}`], a === 0 && r.k === 0 ? 'k-num-accent' : 'k-num', 'middle');
      return g({ anim: a === 0 ? { k: 'in', d: 0.2, len: 0.8 } : { k: 'move', d: a === 1 ? 1.2 : 2.4, len: 1, dx: X(mle) - X(est), dy: 0 } }, shape(a, X(est), y), lab);
    });
    const [m0, m1] = marks(0), [o0, o1] = marks(1), [f0, f1] = marks(5);
    const pulls = D.rows.map((r, i) => {
      const y = rowsY[i] - (ph && i === 1 ? 30 : 14), a = X(r.est[0][1]), b = X(r.est[2][1]);
      return arrow(sl, [[a, y], [b + (b > a ? -4 : 4), y]]);
    });
    const ky = ph ? 26 : 30;
    const key = ph ? [
      circle(22, ky, 5, { cls: 'l24a-mle' }), T(34, ky + 4, 'maximum likelihood, α = 0', 'k-label'),
      circle(22, ky + 22, 5, { cls: 'l24a-one' }), T(34, ky + 26, 'add-one, α = 1', 'k-label'),
      rect(17, ky + 39, 10, 10, { cls: 'l24a-five' }), T(34, ky + 48, 'add-5, α = 5', 'k-label'),
    ] : [
      circle(22, ky, 5, { cls: 'l24a-mle' }), T(34, ky + 4, 'maximum likelihood, α = 0', 'k-label'),
      circle(262, ky, 5, { cls: 'l24a-one' }), T(274, ky + 4, 'add-one, α = 1', 'k-label'),
      rect(417, ky - 5, 10, 10, { cls: 'l24a-five' }), T(434, ky + 4, 'add-5, α = 5', 'k-label'),
    ];
    const noteY = ph ? 326 : 248;
    out.push(...key, ...base,
      step(1, 'maximum likelihood: 0 and 3/4', m0, m1),
      step(2, 'one pseudo-count each way moves both toward 1/2', o0, o1),
      step(3, 'five pseudo-counts move them further', f0, f1),
      step(4, 'the pull is at most α/(m + 2α)', g({ anim: { k: 'in', d: 3.4, len: 0.8 } }, ...pulls,
        ph ? [M(16, noteY, ['pull toward 1/2 ≤ α/(m + 2α),'], 'k-note'), M(16, noteY + 22, ['here with m = 4'], 'k-note')]
          : M(120, noteY, ['pull toward 1/2 ≤ α/(m + 2α), with m = 4'], 'k-note'))));
    return out;
  };

  const bayes = L => {
    const ph = L.phone, B = DATA.bayes, sl = L.slug;
    const A = ph ? k.plot({ x: 48, y: 120, w: 252, h: 150, xs: [0, 1], ys: [0, 5.2] })
      : k.plot({ x: 48, y: 96, w: 232, h: 170, xs: [0, 1], ys: [0, 5.2] });
    const C = ph ? k.plot({ x: 48, y: 372, w: 252, h: 150, xs: [0, 1], ys: [0, 4.2] })
      : k.plot({ x: 352, y: 96, w: 232, h: 170, xs: [0, 1], ys: [0, 4.2] });
    const ha = [16, ph ? 94 : 78], hc = ph ? [16, 340] : [320, 78];
    const xt = [[0, '0'], [0.5, '0.5'], [1, '1']];
    const stepPrior = t => (t >= 0.5 ? 1.6 : 0.4);
    const post = t => B.step_norm * stepPrior(t) * t ** 3 * (1 - t) ** 7;
    const mean = B.uniform_mean;
    const left = [
      T(ha[0], ha[1] - 18, '0 of 4, uniform prior', 'k-name'),
      axes(A, { zero: false, xTicks: xt, yTicks: [[0, '0'], [1, '1'], [5, '5']], xTitle: 'θ' }),
      line(A.x0, A.Y(1), A.x1, A.Y(1), { cls: 'k-curve-soft' }),
      curve(A, t => B.uniform_norm * (1 - t) ** 4, { cls: 'k-curve' }),
      line(A.X(mean), A.Y(4.6), A.X(mean), A.y1, { cls: 'l24a-lead' }),
      k.masked(A.X(mean) + 8, A.Y(4.4), 'mean 1/6: Laplace’s rule', { anchor: 'start', cls: 'k-num-accent' }),
    ];
    const right = [
      T(hc[0], hc[1] - 18, '3 of 10, step prior', 'k-name'),
      axes(C, { zero: false, xTicks: xt, yTicks: [[0, '0'], [1.6, '1.6'], [4, '4']], xTitle: 'θ' }),
      path(`M${C.X(0)} ${C.Y(0.4)}L${C.X(0.5)} ${C.Y(0.4)}L${C.X(0.5)} ${C.Y(1.6)}L${C.X(1)} ${C.Y(1.6)}`, { cls: 'k-curve-soft' }),
      curve(C, post, { from: 0, to: 0.4999, cls: 'k-curve' }),
      curve(C, post, { from: 0.5, to: 1, cls: 'k-curve' }),
      line(C.X(0.5), C.Y(post(0.4999)), C.X(0.5), C.Y(post(0.5)), { cls: 'l24a-jump' }),
      line(C.X(0.3), C.Y(post(0.3)) + 8, C.X(0.3), C.y1, { cls: 'k-guide' }),
      T(C.X(0.3), C.Y(post(0.3)) - 26, 'likelihood', 'k-tick', 'middle'), T(C.X(0.3), C.Y(post(0.3)) - 10, 'peak 0.3', 'k-tick', 'middle'),
      dotAt(C.X(B.map), C.Y(post(0.5)), 'l24a-peak'),
      k.masked(C.X(B.map) + 10, C.Y(post(0.5)) + 4, `MAP ${B.map}`, { anchor: 'start', cls: 'k-num-accent' }),
    ];
    const key = legend(sl, 16, ph ? 24 : 26, [['k-curve-soft', 'prior density'], ['k-curve', 'posterior density']], { dx: 200, dy: 22, cols: ph ? 1 : 2 });
    return [key, ...left, ...right];
  };

  const naiveBayes = L => {
    const ph = L.phone, sl = L.slug;
    const words = [['free', '1'], ['prize', '2'], ['click', '3'], ['…', ''], ['winner', 'd']];
    const out = [];
    if (!ph) {
      const Y = { x: 220, y: 24, w: 160, h: 48 };
      const top = 188, xs = [84, 192, 300, 408, 516], lv = [100, 124, 0, 124, 100];
      words.forEach(([w, j], i) => {
        const ax = Y.x + Y.w * (i + 1) / 6, tx = xs[i];
        const pts = i === 2 ? [[ax, Y.y + Y.h], [tx, top]] : [[ax, Y.y + Y.h], [ax, lv[i]], [tx, lv[i]], [tx, top]];
        out.push(arrow(sl, pts));
        if (j) out.push(M(tx + 8, top - 18, [['θ', 'up'], [`${j},y`, 'sub']], 'k-math'));
      });
      words.forEach(([w, j], i) => {
        if (!j) { out.push(T(xs[i], top + 26, '…', 'k-name', 'middle')); return; }
        out.push(k.box(xs[i] - 48, top, 96, 40, { name: w }));
        out.push(M(xs[i], top + 64, ['X', [j, 'sub']], 'k-math', 'middle'));
      });
      out.push(k.box(Y.x, Y.y, Y.w, Y.h, { name: 'Y: junk or keep' }));
      out.push(T(300, 288, 'no links between words: independent given the label', 'k-note', 'middle'));
      return out;
    }
    const Y = { x: 16, y: 104, w: 108, h: 120 };
    const rows = [44, 104, 164, 224, 284], bx = 204, vx = [140, 156, 0, 156, 140];
    words.forEach(([w, j], i) => {
      const ay = Y.y + Y.h * (i + 1) / 6, ty = rows[i];
      const pts = i === 2 ? [[Y.x + Y.w, ay], [bx, ty]] : [[Y.x + Y.w, ay], [vx[i], ay], [vx[i], ty], [bx, ty]];
      out.push(arrow(sl, pts));
      if (j) out.push(M(vx[1] + 8, ty - 8, [['θ', 'up'], [`${j},y`, 'sub']], 'k-math'));
    });
    words.forEach(([w, j], i) => {
      if (!j) { out.push(T(bx + 50, rows[i] + 6, '…', 'k-name', 'middle')); return; }
      out.push(k.box(bx, rows[i] - 20, 100, 40, { name: w }));
    });
    out.push(k.box(Y.x, Y.y, Y.w, Y.h, { name: 'Y', sub: 'junk or keep' }));
    out.push(T(16, 336, 'no links between words:', 'k-note'), T(16, 358, 'independent given the label', 'k-note'));
    return out;
  };

  const css = [
    '.k-fig .l24a-sub, .k-fig .l24a-sup { font-size: var(--text-fig); }',
    '.k-fig .l24a-up { font-style: normal; }',
    '.k-fig .l24a-junk { fill: var(--ink); }',
    '.k-fig .l24a-keep { fill: var(--paper); stroke: var(--ink-soft); stroke-width: var(--line-strong); }',
    '.k-fig .l24a-boundary { stroke: var(--ink); stroke-width: var(--line-mark); }',
    '.k-fig .l24a-cloud { stroke: var(--ink-soft); stroke-width: var(--line-strong); stroke-dasharray: 5 4; }',
    '.k-fig .l24a-dot { fill: var(--ink); }',
    '.k-fig .l24a-peak { fill: var(--accent); }',
    '.k-fig .l24a-lead { stroke: var(--accent); stroke-width: var(--line-hair); stroke-dasharray: 3 3; }',
    '.k-fig .l24a-ent { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l24a-rel { fill: var(--accent); }',
    '.k-fig .l24a-floor { stroke: var(--ink); stroke-width: var(--line-strong); stroke-dasharray: 6 4; }',
    '.k-fig .l24a-mle { fill: var(--paper); stroke: var(--ink); stroke-width: var(--line-strong); }',
    '.k-fig .l24a-one { fill: var(--ink); }',
    '.k-fig .l24a-five { fill: var(--ink-soft); }',
    '.k-fig .l24a-tile { fill: var(--paper-2); stroke: var(--ink-soft); stroke-width: var(--line-hair); }',
    '.k-fig .l24a-veto { fill: var(--paper); stroke: var(--accent); stroke-width: var(--line-mark); }',
    '.k-fig .l24a-jump { stroke: var(--ink); stroke-width: var(--line-hair); stroke-dasharray: 2 3; }',
  ].join(' ');

  const fig = (name, size, title, desc, caption, body, steps = 0) => ({
    name, w: 600, h: size[0], phone: { w: 320, h: size[1] }, title, desc, caption, steps,
    eyebrow: 'Lesson 24a · maximum likelihood', css, body: (kk, L) => body(L),
  });

  const LK = DATA.likelihood, LL = DATA.logloss, Z = DATA.zero;
  return [
    fig('generative', [340, 668], 'Draw a boundary, or learn the producers',
      'Two square panels with the same scatter of junk messages, filled dots up and to the right, and keep messages, hollow squares down and to the left. Left, discriminative: one thick diagonal boundary line between them and nothing else. Right, generative: a dashed circle around each kind marks its writer, labelled junk writer and keep writer; a new message marked with a question mark sits between them, with one arrow to each writer labelled from junk? and from keep?. A note says each writer is described by a few parameters.',
      'The discriminative learner keeps only a boundary. The generative learner describes how each kind of message is written, then asks which writer more likely wrote the new one.',
      generative),
    fig('likelihood', [312, 332], 'The likelihood peaks at three quarters',
      `Logarithm of the chance of the data against θ from 0 to 1. A solid curve for “prize”, 3 of 4 junk messages, passes through dots at θ = 0.25, 0.5, 0.75 and 0.9 with values ${LK.table.map(r => fmt(r[2], 3)).join(', ')}; its highest point, ${fmt(LK.peak, 3)} at θ = 3/4, is marked. A dashed curve for a word with no hits in 4 messages is highest at θ = 0, where it equals 0, and falls from there.`,
      'Among the four values tried, and over the whole range, the logarithm of the chance of 1, 0, 1, 1 is highest at θ = 3/4, the counted fraction. A word with no hits has its highest point at θ = 0: the most likely world never says the word.',
      likelihood),
    fig('logloss', [316, 364], 'Entropy is the floor',
      `Three stacked bars of expected log loss when the true chance of a 1 is ${LL.p}. Each bar has a bottom segment equal to the entropy, ${fmt(LL.H, 3)} nats, and a top segment equal to the relative entropy: ${LL.rows.map(r => `θ = ${r.theta} gives ${fmt(r.risk, 3)}, of which ${fmt(r.D, 3)} relative entropy`).join('; ')}. A dashed line at ${fmt(LL.H, 3)} runs across all bars: nobody beats this. The middle bar, θ = 0.3, is the truth and has no top segment.`,
      'Every parameter pays the entropy, the surprise the data carries by itself. A wrong parameter pays an extra price on top, and only the true parameter pays nothing extra.',
      logloss),
    fig('scorecard', [320, 320], 'One zero wipes out the product',
      'A table for the message free, click, meeting. Each of the seven dictionary words has a row saying whether it is in the message and the factor each writer gives it. Junk writer: 3/4, 1/4, 3/4, 1, 0 for meeting, 1, 1; the product is 0. Keep writer: 1/4, 1, 1/4, 3/4, 3/4, 1/4, 1; the product is 9/1024.',
      'Seven factors per writer. The junk writer’s coin for “meeting” never shows heads, so its product is 0, whatever the other six say.',
      scorecard, 3),
    fig('never-seen', [300, 300], 'A rare word often goes unseen',
      `For a word with θ* = ${Z.theta}, the chance that m messages all lack it, (1 − θ*) to the m, as a solid curve falling from 1, and its lower bound e to the −2θ*m as a dashed curve just under it, for m from 0 to 600, with a dotted line at one half. A marker at m = ${Z.threshold}, where the bound reaches one half and the chance is still ${Z.at173}.`,
      `For a word in 1 junk message out of 500, any training sequence of up to ${Z.threshold} messages misses it with probability at least one half.`,
      neverSeen),
    fig('veto', [330, 330], 'The surprise of a probability',
      'The log loss −log q for a probability q, on plain linear axes from 0 to 1. The curve is nearly flat on the right, 0.29 at q = 0.75 and 2.3 at q = 0.1, then climbs steeply near the left edge, 4.6 at q = 0.01, and leaves the top of the picture. An arrow marks that toward q = 0 there is no top.',
      'Plain axes: across, the probability you gave to what then happened; up, the surprise. It stays modest for most of the way, then shoots up the left wall. At 0 it’s infinite.',
      veto),
    fig('pseudocounts', [264, 362], 'Pseudo-counts pull toward one half',
      'Two number lines from 0 to 1, with a dotted line at 1/2. Top row, a word in 0 of 4 messages: maximum likelihood at 0, add-one at 1/6, add-5 at 5/14. Bottom row, a word in 3 of 4: maximum likelihood at 3/4, add-one at 4/6, add-5 at 8/14. Arrows point from each maximum likelihood estimate toward 1/2. A note says the pull toward 1/2 is at most α/(m + 2α), with m = 4. In motion, the maximum likelihood estimates appear, then the add-one and add-5 estimates slide in from them toward 1/2.',
      'Each pseudo-count moves the estimate toward one half, and never past it. A word seen 0 times no longer gets 0; the pull is at most α/(m + 2α), which fades as m grows.',
      pseudocounts, 4),
    fig('bayes', [306, 580], 'Prior times likelihood',
      `Left, a word in 0 of 4 junk messages under the uniform prior: the prior density is a flat dashed line at 1, and the posterior density, 5(1 − θ)^4, is a solid curve falling from 5 at θ = 0; its mean, 1/6, is marked as Laplace’s rule. Right, 3 junk messages out of 10 under the step prior, a dashed line at 0.4 below one half and 1.6 from one half up: the posterior has a bump at 0.3, where the likelihood peaks, and jumps at 0.5 to its highest value, marked MAP 0.5.`,
      'The posterior is the prior times the likelihood, rescaled. With no hits and a flat prior, its mean is 1/6, Laplace’s rule. A strong prior can overrule weak data: with 3 of 10, the posterior is highest at 0.5, not at 0.3.',
      bayes),
    fig('naive-bayes', [300, 372], 'Independent given the label',
      'A label node Y, junk or keep, at the top, with one arrow to each word node: free, prize, click, an ellipsis for the other words, and winner. The arrows are labelled θ sub 1,y, θ sub 2,y, θ sub 3,y and θ sub d,y; the word nodes are the features X sub 1, X sub 2, X sub 3 and X sub d. There are no arrows between words. A note says: no links between words, independent given the label.',
      'Once the label is known, each word is its own coin with its own probability, and no word tells you anything more about another. That is the naive Bayes assumption: independent given the label.',
      naiveBayes),
  ];
};
