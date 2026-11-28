/* Labelling bloom and training columns adapted from the iwrzwr visual archive, Parity Bloom (Raster Protocol). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, D = window.LAB_DATA, DELTA = 0.05, BAR = 0.2, MARGIN = 0.01, RUNS = 4, YMAX = 0.45;
  const MINUS = K.MINUS;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const num = n => n.toLocaleString('en-US');
  const f3 = v => v.toFixed(3);
  const f4 = v => v.toFixed(4);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = u => 1 - (1 - clamp(u)) ** 3;
  const word = y => (y > 0 ? 'junk' : 'keep');
  const sgn = y => (y > 0 ? '+' : MINUS);

  const logB = Math.log(102), logX = 10 * Math.log(6);
  const gap = T => Math.sqrt((T * (logB + 1 + logX - Math.log(T)) + Math.log(200 / DELTA)) / (2 * D.m));
  const logCount = (m, T, d = 3) => d * T * Math.log(Math.E * m / d) + T * Math.log(Math.E * m / T);
  const crossover = T => { let m = T + 2; while ((m + 1) * Math.LN2 <= logCount(m + 1, T)) m++; return m; };
  const lemma = T => T * 4 * (3 * Math.log(4 * T) + 2);

  const changes = a => a.slice(1).reduce((c, y, i) => c + (y !== a[i] ? 1 : 0), 0);
  const reach = (a, T) => { const c = changes(a); return c < T || (c === T && (T % 2 === 1 || a[0] < 0)); };
  function labellings(n) {
    const out = [];
    for (let k = 0; k < 2 ** n; k++) out.push(Array.from({ length: n }, (_, i) => ((k >> (n - 1 - i)) & 1 ? 1 : -1)));
    return out;
  }
  function voteFor(a, T) {
    const cuts = [];
    a.forEach((y, i) => { if (i && y !== a[i - 1]) cuts.push(i + 0.5); });
    const c = cuts.length;
    if (!reach(a, T)) return null;
    const s = [a[0]];
    a.forEach((y, i) => { if (i && y !== a[i - 1]) s.push(y); });
    if (c === T) { if (c % 2 === 0) { s[0] = 0; s[c] = 0; } }
    const stumps = cuts.map((th, t) => ({ th, w: (s[t + 1] - s[t]) / 2 }));
    const W = stumps.reduce((x, st) => x + st.w, 0);
    const lead = c === T ? 0 : s[0] + W;
    const score = x => lead + stumps.reduce((v, st) => v + st.w * (x > st.th ? 1 : -1), 0);
    return { stumps, lead, score, constant: c < T };
  }
  const half = v => {
    const a = Math.abs(v), s = a === 0.5 ? '½' : a === 1.5 ? '1½' : String(a);
    return (v < 0 ? MINUS : '') + s;
  };
  function geom(w, n) {
    const phone = w < 560, gx0 = phone ? 34 : 56, widest = binom(n - 1, Math.floor((n - 1) / 2));
    const pitchX = Math.min((w - 12 - gx0) / widest, 14 * n + 16), bit = Math.max(3, Math.min(12, Math.floor((pitchX - 8) / n) - 1));
    return { pitchX, bit, rowH: Math.max(bit + 8, 15) };
  }
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const sup = v => String(v).split('').map(d => SUP[d]).join('');
  function binom(n, k) { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); }

  function rich(el, parts) {
    el.replaceChildren();
    parts.forEach(p => {
      if (typeof p === 'string') { el.append(p); return; }
      const [tag, text, cls] = p, e = document.createElement(tag);
      e.textContent = text;
      if (cls) e.className = cls;
      el.append(e);
    });
    return el;
  }
  const div = parts => rich(document.createElement('div'), parts);

  function plate(s, str, x, y, color, align = 'center') {
    const px = size('--text-fig'), family = getComputedStyle(root).getPropertyValue('--font-mono').trim();
    s.ctx.font = `400 ${px}px ${family}`;
    const w = s.ctx.measureText(str).width, x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    s.pen.rect(x0 - 3, y - px + 1, w + 6, px + 3, s.c.paper);
    s.pen.text(str, x, y, { color, size: px, align });
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('vote-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');

    const START = [-1, 1, -1, 1];
    const st = explore
      ? { predicted: false, tab: 1, n: 4, T: 2, a: START.slice(), T2: 10, pin1: null, pin2: null, r: 0, from: 0 }
      : { predicted: false, week: 0, T: 100, runs: [], solved: false, grow: 1, ran: 0 };
    const anim = { t: 1 };
    const loop = K.loop(host, dt => {
      anim.t = Math.min(1, anim.t + dt / (explore ? 0.9 : 1.1));
      if (!explore) st.grow = anim.t;
      stage.redraw();
      if (anim.t >= 1) { loop.stop(); if (!explore) render(); }
    });
    function animate() {
      anim.t = 0;
      if (!explore) st.grow = 0;
      if (K.reduced.matches) { anim.t = 1; if (!explore) st.grow = 1; return; }
      loop.start();
    }

    let tiles = [];
    function drawStairs(s) {
      const { pen, c, w } = s, phone = w < 560, fig = size('--text-fig'), micro = size('--text-micro');
      const n = st.n, L = phone ? 36 : 56, R = w - 16, X = i => L + (R - L) * (n === 1 ? 0.5 : (i + 0.5) / n);
      const lineY = 34, sTop = 62, sBot = 112, sMid = (sTop + sBot) / 2, sY = v => sMid - v * (sBot - sTop) / 4;
      pen.text('messages, left to right', 12, 16, { align: 'left', color: c.soft, size: micro, font: 'ui' });
      pen.line([[L - 12, lineY], [R + 4, lineY]], c.soft, 1);
      const vote = st.predicted ? voteFor(st.a, st.T) : null;
      if (vote) {
        vote.stumps.forEach(({ th, w: v }) => {
          const x = L + (R - L) * (th - 0.5) / n;
          pen.line([[x, lineY - 14], [x, sBot + 4]], c.soft, 1, [2, 3]);
          plate(s, half(v), x, lineY - 16, c.ink);
        });
        pen.line([[L - 12, sY(0)], [R + 4, sY(0)]], c.rule, 1, [4, 4]);
        pen.text('0', L - 16, sY(0) + 4, { align: 'right', color: c.soft, size: fig });
        pen.text('score', L - 16, sTop - 2, { align: 'right', color: c.soft, size: fig });
        const pts = [];
        for (let i = 0; i < n; i++) {
          const x0 = i === 0 ? L - 12 : L + (R - L) * i / n, x1 = i === n - 1 ? R + 4 : L + (R - L) * (i + 1) / n, v = vote.score(i + 1);
          pts.push([x0, sY(v)], [x1, sY(v)]);
        }
        pen.line(pts, c.ink, 3);
        if (vote.constant && vote.lead !== 0 && !phone) pen.text(`constant stump, vote ${half(vote.lead)}`, R, sBot + 18, { align: 'right', color: c.soft, size: fig });
      } else if (st.predicted) {
        st.a.forEach((y, i) => {
          if (i && y !== st.a[i - 1]) {
            const x = L + (R - L) * i / n;
            pen.line([[x, lineY - 10], [x, lineY + 10]], c.accent, 3);
          }
        });
        pen.text(`${changes(st.a)} sign changes, ${st.T} ${st.T === 1 ? 'stump' : 'stumps'}: no vote draws this`, (L + R) / 2, sMid + 4, { color: c.accentInk, size: micro, font: 'ui' });
      }
      st.a.forEach((y, i) => {
        if (y > 0) pen.dot(X(i), lineY, 7, c.ink); else { pen.dot(X(i), lineY, 7, c.paper); pen.ring(X(i), lineY, 6.5, c.ink, 2); }
        pen.text(String(i + 1), X(i), lineY + 24, { color: c.soft, size: fig });
      });

      const all = labellings(n), gy0 = sBot + 34, gx0 = phone ? 34 : 56, gR = w - 12, rows = n;
      const { pitchX, bit, rowH } = geom(w, n), tileW = n * (bit + 1) - 1, mid = gy0 + rows * rowH + 6;
      const radius = st.from + (st.r - st.from) * ease(anim.t), blooming = anim.t < 1;
      pen.text(phone ? 'changes' : 'sign changes', 12, gy0 - 8, { align: 'left', color: c.soft, size: fig });
      pen.line([[gx0 - 4, mid], [gR, mid]], c.rule, 1);
      tiles = [];
      const ringOf = {};
      all.forEach(a => {
        const ch = changes(a), up = a[0] < 0, key = `${ch}${up ? 'u' : 'd'}`;
        (ringOf[key] = ringOf[key] || []).push(a);
      });
      const pinSet = st.pin1 && st.pin1.n === n ? st.pin1.lit : null;
      Object.entries(ringOf).forEach(([key, list]) => {
        const ch = Number(key.slice(0, -1)), up = key.endsWith('u');
        const y = up ? mid - 6 - (ch + 1) * rowH + 4 : mid + 6 + ch * rowH;
        pen.text(String(ch), gx0 - 12, y + bit, { align: 'right', color: c.soft, size: fig });
        const span = list.length * pitchX, x0 = gx0 + ((gR - gx0) - span) / 2;
        list.forEach((a, j) => {
          const x = x0 + j * pitchX + (pitchX - tileW) / 2;
          const on = st.predicted && reach(a, st.T), shown = on && (!blooming || ch < radius - 0.5);
          const front = st.predicted && blooming && Math.abs(ch + 0.5 - radius) < 0.6 && on;
          const edge = on && ch === st.T;
          const color = !st.predicted ? c.rule : front ? c.accent : shown ? (edge ? c.accent : c.ink) : c.rule;
          const alpha = !st.predicted ? 0.55 : front ? 1 : shown ? 0.9 : 0.6;
          a.forEach((y2, i) => {
            const bx = x + i * (bit + 1);
            if (y2 > 0) pen.rect(bx, y, bit, bit, color, alpha);
            else pen.rect(bx, y + bit - Math.max(1, Math.round(bit / 4)), bit, Math.max(1, Math.round(bit / 4)), color, alpha);
          });
          if (pinSet && pinSet.has(a.join())) pen.line([[x - 1, y + bit + 3], [x + tileW + 1, y + bit + 3]], c.input, 2, [3, 2]);
          if (a.join() === st.a.join()) {
            s.ctx.strokeStyle = c.input; s.ctx.lineWidth = 2; s.ctx.setLineDash([]);
            s.ctx.strokeRect(x - 3, y - 3, tileW + 6, bit + 6);
          }
          tiles.push({ a, x: x - 3, y: y - 3, w: tileW + 6, h: bit + 6 });
        });
      });
      if (!phone) {
        pen.text('starts with keep', gR, gy0 - 8, { align: 'right', color: c.soft, size: fig });
        pen.text('starts with junk', gR, mid + 6 + rows * rowH + 10, { align: 'right', color: c.soft, size: fig });
      }
      if (!st.predicted) plate(s, 'the lit tiles are hidden until you predict', (gx0 + gR) / 2, mid + 4, c.soft);
    }

    function drawSize(s) {
      const { pen, c, w, h } = s, phone = w < 560, fig = size('--text-fig'), micro = size('--text-micro');
      const T = st.T2, xo = crossover(T), lb = lemma(T), xMax = lb * 1.12;
      const A = phone ? { L: 52, R: w - 14, T: 28, B: h / 2 - 34 } : { L: 56, R: w / 2 - 22, T: 28, B: h - 44 };
      const G = phone ? { L: 52, R: w - 14, T: h / 2 + 22, B: h - 40 } : { L: w / 2 + 52, R: w - 14, T: 28, B: h - 44 };
      const yMax = Math.max(xMax * Math.LN2, logCount(xMax, T)) * 1.05;
      const ax = m => A.L + (A.R - A.L) * m / xMax, ay = v => A.B - (A.B - A.T) * v / yMax;
      pen.text(`T = ${T}: count against 2ᵐ`, A.L, A.T - 12, { align: 'left', color: c.ink, size: micro, font: 'ui', weight: 600 });
      pen.line([[A.L, A.B], [A.R, A.B]], c.soft, 1);
      pen.line([[A.L, A.T], [A.L, A.B]], c.soft, 1);
      pen.text('0', A.L, A.B + 16, { color: c.soft, size: fig });
      pen.text(num(Math.round(xMax)), A.R, A.B + 16, { align: 'right', color: c.soft, size: fig });
      pen.text('points m', (A.L + A.R) / 2, A.B + 16, { color: c.soft, size: fig });
      pen.text('log', A.L - 6, A.T + 4, { align: 'right', color: c.soft, size: fig });
      const P1 = [], P2 = [];
      for (let k = 0; k <= 80; k++) { const m = Math.max(T + 2, xMax * k / 80); P1.push([ax(m), ay(m * Math.LN2)]); P2.push([ax(m), ay(logCount(m, T))]); }
      pen.line(P2, c.soft, 3);
      pen.line(P1, c.ink, 1.5);
      pen.line([[ax(lb), A.T], [ax(lb), A.B]], c.soft, 1.5, [6, 4]);
      pen.line([[ax(xo), ay(xo * Math.LN2)], [ax(xo), A.B]], c.accent, 1.5);
      pen.dot(ax(xo), ay(xo * Math.LN2), 5, c.accent);
      plate(s, num(xo), ax(xo), A.B - 8, c.accentInk);
      plate(s, `lemma ${num(Math.round(lb))}`, ax(lb), A.T + 10, c.ink, 'right');

      const TM = 100, mMax = 8200, gx = t => G.L + (G.R - G.L) * (t - 3) / (TM - 3), gy = m => G.B - (G.B - G.T) * m / mMax;
      pen.text('as the rounds grow', G.L, G.T - 12, { align: 'left', color: c.ink, size: micro, font: 'ui', weight: 600 });
      [0, 2000, 4000, 6000, 8000].forEach(m => {
        pen.line([[G.L, gy(m)], [G.R, gy(m)]], c.rule, 1);
        pen.text(m ? `${m / 1000}k` : '0', G.L - 6, gy(m) + 4, { align: 'right', color: c.soft, size: fig });
      });
      [3, 25, 50, 75, 100].forEach(t => pen.text(String(t), gx(t), G.B + 16, { color: c.soft, size: fig }));
      pen.text('rounds T', G.R, G.B + 32, { align: 'right', color: c.soft, size: fig });
      const q1 = [], q2 = [], r1 = [], r2 = [];
      for (let t = 3; t <= TM; t++) { (t <= T ? q1 : r1).push([gx(t), gy(crossover(t))]); (t <= T ? q2 : r2).push([gx(t), gy(lemma(t))]); }
      if (r1.length) { r1.unshift(q1[q1.length - 1]); r2.unshift(q2[q2.length - 1]); pen.line(r2, c.rule, 1.5, [6, 4]); pen.line(r1, c.rule, 2); }
      pen.line(q2, c.soft, 1.5, [6, 4]);
      pen.line(q1, c.accent, 2);
      pen.line([[gx(T), G.T], [gx(T), G.B]], c.input, 2);
      pen.dot(gx(T), gy(xo), 4, c.accent);
      if (st.pin2) {
        const p = st.pin2;
        pen.line([[gx(p.T), G.T], [gx(p.T), G.B]], c.input, 2, [4, 3]);
        pen.dot(gx(p.T), gy(p.xo), 4, c.input);
        if (p.T === T) {
          s.ctx.strokeStyle = c.input; s.ctx.setLineDash([4, 3]); s.ctx.lineWidth = 2;
          s.ctx.beginPath(); s.ctx.moveTo(ax(p.xo), A.T); s.ctx.lineTo(ax(p.xo), A.B); s.ctx.stroke(); s.ctx.setLineDash([]);
        }
      }
    }

    function drawFix(s) {
      const { pen, c, w, h } = s, phone = w < 560, fig = size('--text-fig');
      const A = { L: 46, R: w - 14, T: 30, B: h - 40 };
      const X = t => A.L + (A.R - A.L) * (t - 1) / 99, Y = v => A.B - (A.B - A.T) * clamp(v / YMAX);
      for (let v = 0; v <= YMAX + 1e-9; v += 0.1) {
        pen.line([[A.L, Y(v)], [A.R, Y(v)]], c.rule, 1);
        pen.text(v.toFixed(1), A.L - 8, Y(v) + 4, { align: 'right', color: c.soft, size: fig });
      }
      pen.text('risk', A.L - 8, A.T - 12, { align: 'right', color: c.soft, size: fig });
      (phone ? [1, 25, 50, 75, 100] : [1, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]).forEach(t => pen.text(String(t), X(t), A.B + 18, { color: c.soft, size: fig }));
      pen.text('rounds T', A.R, A.B + 34, { align: 'right', color: c.soft, size: fig });
      pen.line([[A.L, Y(BAR)], [A.R, Y(BAR)]], c.soft, 1.5, [6, 4]);
      const gp = [];
      for (let t = 1; t <= 100; t++) gp.push([X(t), Y(gap(t))]);
      pen.line(gp, c.soft, 2, [2, 3]);
      plate(s, 'gap(T)', X(phone ? 40 : 30), Y(gap(phone ? 40 : 30)) + 18, c.soft, 'left');
      pen.line([[X(st.T), A.T - 6], [X(st.T), A.B]], c.input, 2);
      const week = D.weeks[st.week], bw = Math.max(4, Math.min(9, (A.R - A.L) / 100 * 1.6));
      st.runs.forEach((r, i) => {
        const last = i === st.runs.length - 1, g = last ? st.grow : 1;
        const ls = week.wrong[r.T - 1] / D.m, top = ls + gap(r.T);
        const x = X(r.T) - bw / 2, rise = ease(g), cells = Math.ceil((A.B - Y(top)) / 4);
        const lit = Math.round(cells * rise), lsCells = Math.round((A.B - Y(ls)) / 4);
        for (let k = 0; k < lit; k++) {
          const y = A.B - (k + 1) * 4 + 1, front = g < 1 && k >= lit - 2;
          if (k < lsCells) pen.rect(x, y, bw, 3, front ? c.accent : last ? c.ink : c.soft, front ? 1 : last ? 0.95 : 0.6);
          else pen.rect(x, y, bw, 3, front ? c.accent : c.soft, front ? 1 : last ? 0.45 : 0.25);
        }
        if (g >= 1) {
          const col = last ? (r.ok ? c.ok : c.accentInk) : c.soft;
          pen.line([[X(r.T) - 6, Y(top)], [X(r.T), Y(top) - 6], [X(r.T) + 6, Y(top)], [X(r.T), Y(top) + 6], [X(r.T) - 6, Y(top)]], col, 2);
          if (last || !phone) plate(s, f3(top), clamp(X(r.T), A.L + 22, A.R - 22), Y(top) - 12, last ? col : c.soft);
        }
      });
      if (!st.predicted) plate(s, 'answer the question above to start training', (A.L + A.R) / 2, A.T + 40, c.soft);
    }

    const stage = K.stage(canvas, s => (explore ? (st.tab === 1 ? drawStairs(s) : drawSize(s)) : drawFix(s)), {
      height: w => (explore ? (st.tab === 1 ? 190 + 2 * st.n * geom(w, st.n).rowH : (w < 560 ? 520 : 320)) : (w < 560 ? 320 : 340)),
    });

    function countLit(n, T) { return labellings(n).filter(a => reach(a, T)).length; }

    function stairsWhy() {
      const c = changes(st.a), T = st.T, n = st.n, k = countLit(n, T), vote = voteFor(st.a, T);
      const lab = st.a.map(sgn).join(', ');
      let head;
      if (vote) {
        const parts = vote.stumps.map(x => `vote ${half(x.w)} on the stump at ${x.th}`);
        if (vote.constant && vote.lead !== 0) parts.push(`vote ${half(vote.lead)} on a constant stump`);
        const spare = T - vote.stumps.length - (vote.constant && vote.lead !== 0 ? 1 : 0);
        head = `Drawn: ${lab} has ${c} sign ${c === 1 ? 'change' : 'changes'}. One vote that does it: ${parts.join(', ')} (each stump says junk above its threshold)${spare > 0 ? (spare === 1 ? '; the other stump gets vote 0' : `; the other ${spare} stumps get vote 0`) : ''}.`;
        if (c === T) head += T % 2 ? ` ${T === 1 ? 'The stump sits' : `All ${T} stumps sit`} at the changes, and with an odd number of them the two ends get opposite signs, as this labelling needs.` : ` ${T === 2 ? 'Both stumps sit' : `All ${T} stumps sit`} at the changes, so the two ends get opposite signs or both keep; here both ends are keep, with the votes summing to 0.`;
      } else if (c > T) {
        head = `Out of reach: ${lab} has ${c} sign changes. Between two neighbouring messages the score changes only where a threshold sits, so ${T} ${T === 1 ? 'stump allows' : 'stumps allow'} at most ${T} changes.`;
      } else {
        head = `Out of reach: ${lab} has exactly ${T} sign changes, so all ${T} stumps must sit at the changes, and then the two ends get opposite signs or both keep. This labelling starts and ends with junk.`;
      }
      const sh = k === 2 ** n ? ` Shattered: all ${2 ** n} labellings of ${n} ${n === 1 ? 'message' : 'messages'} are drawn.` : ` ${num(k)} of the ${2 ** n} labellings are lit.`;
      const vc = T % 2 ? T + 1 : T;
      const where = n < vc ? ` Votes of ${T} ${T === 1 ? 'stump have' : 'stumps have'} VC dimension ${vc}, more than ${n}.`
        : n === vc ? ` Votes of ${T} ${T === 1 ? 'stump have' : 'stumps have'} VC dimension ${vc}: exactly this many messages.`
          : ` Votes of ${T} ${T === 1 ? 'stump have' : 'stumps have'} VC dimension ${vc}, fewer than ${n}, so some labelling must be out of reach.`;
      const ends = n === 6 ? ' Six messages is the far end of this lab.' : '';
      return `${head}${sh}${where}${ends}`;
    }
    function sizeWhy() {
      const T = st.T2, xo = crossover(T), lb = lemma(T);
      let tail = '';
      if (T === 3) tail = ' T = 3 is the smallest the lemma allows.';
      else if (T === 100) tail = ' At 100 rounds, the far end: both numbers have grown roughly in step with T, since the logarithm grows slowly.';
      return `With ${T} rounds and d = 3, the count (em/3)${sup(3 * T)}(em/${T})${sup(T)} stays at least 2ᵐ up to m = ${num(xo)}, so no set of ${num(xo + 1)} points is shattered. The lemma’s simpler bound, ${T} · 4 · (3 log ${4 * T} + 2), gives ${num(Math.round(lb))}: looser, the same shape.${tail}`;
    }

    function pointsUI() {
      const box = $('points');
      box.querySelectorAll('button').forEach(b => b.remove());
      st.a.forEach((y, i) => {
        const b = document.createElement('button');
        b.type = 'button'; b.dataset.label = y > 0 ? '1' : '0'; b.textContent = `${i + 1}: ${word(y)}`;
        b.setAttribute('aria-label', `Message ${i + 1}: ${word(y)}. Press to flip.`);
        b.disabled = !st.predicted;
        b.addEventListener('click', () => { st.a[i] = -st.a[i]; render(); box.querySelectorAll('button')[i].focus(); });
        box.append(b);
      });
    }

    function exploreRender() {
      const t1 = st.tab === 1;
      $('tab1').hidden = !t1; $('tab2').hidden = t1; $('key1').hidden = !t1; $('key2').hidden = t1;
      $('tab-stairs').setAttribute('aria-pressed', String(t1)); $('tab-size').setAttribute('aria-pressed', String(!t1));
      ['n', 'T', 'T2', 'pin', 'reset', 'tab-stairs', 'tab-size'].forEach(k => { $(k).disabled = !st.predicted; });
      $('n').value = st.n; $('T').value = st.T; $('T2').value = st.T2;
      $('n-out').textContent = st.n; $('T-out').textContent = st.T; $('T2-out').textContent = st.T2;
      $('key-pin1').hidden = !st.pin1; $('key-pin2').hidden = !st.pin2;
      pointsUI();
      canvas.classList.toggle('k-pick', t1 && st.predicted);
      if (!st.predicted) {
        $('result').replaceChildren(div([`${st.n} messages · labelling ${st.a.map(sgn).join(', ')}`]));
        $('why').textContent = 'Answer the question above to open the lab.';
        $('compare').hidden = true;
        canvas.setAttribute('aria-label', 'Four messages on a line and a grid of their 16 labellings; which ones a vote can draw is hidden until you predict.');
        return;
      }
      if (t1) {
        const k = countLit(st.n, st.T);
        $('result').replaceChildren(
          div([`T = ${st.T} ${st.T === 1 ? 'stump' : 'stumps'} · ${st.n} ${st.n === 1 ? 'message' : 'messages'} · `, ['span', `${num(k)} of ${2 ** st.n}`, 'num'], ' labellings drawn']),
          div(['your labelling ', ['span', st.a.map(sgn).join(', '), 'num'], ` · ${changes(st.a)} sign ${changes(st.a) === 1 ? 'change' : 'changes'} · `, voteFor(st.a, st.T) ? ['span', 'drawn', 'num'] : ['span', 'out of reach', 'num changed']]));
        $('why').textContent = stairsWhy();
        const P = st.pin1;
        $('compare').hidden = !P;
        if (P) {
          const same = P.n === st.n && P.T === st.T;
          $('compare').textContent = same ? `Pinned this setting: T = ${P.T}, ${P.k} of ${2 ** P.n} lit. Change T to compare.`
            : `Pinned: T = ${P.T}, ${P.k} of ${2 ** P.n} lit. Now: T = ${st.T}, ${k} of ${2 ** st.n}.${P.n === st.n ? ' Dashed blue lines mark the tiles lit when you pinned.' : ` Set n back to ${P.n} to see the pinned tiles.`}`;
        }
        canvas.setAttribute('aria-label', `${st.n} messages labelled ${st.a.map(word).join(', ')}; ${voteFor(st.a, st.T) ? 'a vote of T stumps draws it' : 'no vote of T stumps draws it'}. ${k} of ${2 ** st.n} labellings are lit for T = ${st.T}.`);
      } else {
        const xo = crossover(st.T2), lb = Math.round(lemma(st.T2));
        $('result').replaceChildren(div([`T = ${st.T2} · 2ᵐ ≤ count up to m = `, ['span', num(xo), 'num'], ' · lemma ', ['span', num(lb), 'num']]));
        $('why').textContent = sizeWhy();
        const P = st.pin2;
        $('compare').hidden = !P;
        if (P) $('compare').textContent = P.T === st.T2 ? `Pinned T = ${P.T}: ${num(P.xo)} and ${num(P.lb)}. Move T to compare.`
          : `Pinned T = ${P.T}: ${num(P.xo)} and ${num(P.lb)}. Now T = ${st.T2}: ${num(xo)} and ${num(lb)}, ${(xo / P.xo).toFixed(2)} times the pinned crossover for ${(st.T2 / P.T).toFixed(2)} times the rounds.`;
        canvas.setAttribute('aria-label', `With ${st.T2} rounds, 2ᵐ stays at most the count up to m = ${xo}; the lemma's bound is ${lb}.`);
      }
    }

    function best(week) {
      let b = { T: 1, v: Infinity };
      for (let t = 1; t <= 100; t++) { const v = week.wrong[t - 1] / D.m + gap(t); if (v < b.v) b = { T: t, v }; }
      return b;
    }

    function fixWhy(r) {
      const week = D.weeks[st.week];
      if (!st.predicted) return 'Answer the question above to unlock the controls.';
      if (!r) return 'Move T and read gap(T): it depends only on T, the class and the confidence, so you know it before training. Then press Train: each run trains a vote of T stumps on this week’s 20,000 labelled messages and reports its empirical risk.';
      if (st.grow < 1) return `Training a vote of ${r.T} ${r.T === 1 ? 'stump' : 'stumps'}…`;
      const ls = week.wrong[r.T - 1] / D.m, g = gap(r.T), cert = ls + g;
      const left = RUNS - st.runs.length;
      const out = left === 0 ? ' That was the last training run this week: open a new week of labels to try again.' : '';
      if (r.ok) return `Certified at ${r.T} rounds.`;
      if (cert > BAR && ls >= g) return `Certified ${f4(cert)}: the vote of ${r.T} ${r.T === 1 ? 'stump' : 'stumps'} can’t express the junk rule yet, and its empirical risk alone is ${f4(ls)}, more than the gap of ${f4(g)}.${out}`;
      if (cert > BAR) return `Certified ${f4(cert)}: empirical risk ${f4(ls)}, but the class of votes of ${r.T} stumps is so large that the gap alone is ${f4(g)}.${out}`;
      return `Certified ${f4(cert)}: under 0.20, but not the tightest promise this week’s labels allow. Some other number of rounds certifies at least 0.01 less. Here the empirical risk is ${f4(ls)} and the gap ${f4(g)}: which one could still give?${out}`;
    }

    function runsUI() {
      const box = $('runs');
      box.replaceChildren();
      const lab = document.createElement('span'); lab.textContent = `Training runs this week: ${RUNS - st.runs.length} of ${RUNS} left`;
      box.append(lab);
      for (let i = 0; i < RUNS; i++) { const d = document.createElement('i'); if (i < st.runs.length) d.className = 'k-used'; box.append(d); }
    }

    function fixRender() {
      const week = D.weeks[st.week], r = st.runs[st.runs.length - 1], done = r && st.grow >= 1;
      const busy = r && st.grow < 1, spent = st.runs.length >= RUNS;
      $('rounds').value = st.T; $('rounds-out').textContent = st.T;
      $('rounds').disabled = !st.predicted || st.solved;
      $('train').disabled = !st.predicted || st.solved || spent || busy;
      rich($('pre'), ['Before any data: gap(', ['b', String(st.T)], ') = ', ['b', f4(gap(st.T))], `${gap(st.T) > BAR ? ', already above the promise' : ''}.`]);
      runsUI();
      $('task-text').textContent = st.week === 0
        ? 'This week: the lesson’s mail, 20,000 labelled messages. The legal team will sign the tightest promise these labels allow: a certified risk of at most 0.20, and within 0.01 of the lowest that any T from 1 to 100 gives. Training is slow, so you have four runs.'
        : `Week ${st.week + 1}: 20,000 fresh labelled messages from the same mail. Same deal: at most 0.20, within 0.01 of this week’s lowest, four runs.`;
      const parts = [];
      if (done) {
        const ls = week.wrong[r.T - 1] / D.m, g = gap(r.T), cert = ls + g;
        parts.push(div([`run ${st.runs.length} of ${RUNS} · T = ${r.T} · empirical risk `, ['span', f4(ls), 'num'], ' · Z', ['sub', 'T'], ' ', ['span', f3(week.z[r.T - 1]), 'num']]));
        parts.push(div(['gap ', ['span', f4(g), 'num'], ' · certified risk ', ['span', f4(cert), r.ok ? 'num ok' : 'num changed'], ' (bar 0.20)']));
      } else parts.push(div([busy ? 'training…' : 'no vote trained yet']));
      $('result').replaceChildren(...parts);
      $('why').textContent = fixWhy(r);
      const fresh = done && r.ok ? week.fresh[r.T - 1] / D.fresh : 0;
      K.meter($('meter'), fresh, { max: 0.4, known: Boolean(done && r.ok), text: done && r.ok ? f4(fresh) : '?' });
      $('meter').classList.toggle('k-ok', Boolean(done && r.ok));
      $('win').hidden = !(done && r.ok);
      $('another').hidden = !(done && (r.ok || spent));
      $('another').textContent = r && r.ok ? 'Try another week' : 'New week of labels';
      if (done && r.ok) {
        const ls = week.wrong[r.T - 1] / D.m, cert = ls + gap(r.T), b = best(week);
        rich($('win-cert'), ['Certified: with probability at least 0.95, the vote of ', ['b', String(r.T)], ' stumps has true risk at most ', ['b', f4(cert)], '.']);
        rich($('win-best'), cert === b.v ? ['This is the lowest certified risk any T from 1 to 100 gives this week: the tightest promise these labels allow.']
          : ['This week’s lowest certified risk is ', ['b', f4(b.v)], ', so yours is within ', ['b', f4(cert - b.v)], ' of the tightest promise these labels allow.']);
        $('win-story').textContent = `The contract goes out with ${f3(cert)} in it. On 50,000 fresh messages the vote is wrong on ${num(week.fresh[r.T - 1])}, a fresh error of ${f4(fresh)}: far below the certificate, which is a ceiling for every distribution and every vote of ${r.T} stumps, not a forecast.`;
        document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      }
      canvas.setAttribute('aria-label', st.runs.length
        ? `Certified risk by rounds: ${st.runs.map(x => `T = ${x.T}, ${f4(week.wrong[x.T - 1] / D.m + gap(x.T))}`).join('; ')}. The promise is 0.20; gap(T) rises from ${f3(gap(1))} to ${f3(gap(100))}.`
        : `The gap(T) curve rises from ${f3(gap(1))} at T = 1 to ${f3(gap(100))} at T = 100, against the promise of 0.20. Your T is ${st.T}. No vote trained yet.`);
    }

    function render() {
      if (explore) exploreRender(); else fixRender();
      stage.resize();
    }

    function bloom(fromR) {
      st.from = fromR; st.r = st.n;
      animate();
    }

    if (explore) {
      ['task', 'fix-controls', 'meter', 'win', 'another', 'key3'].forEach(k => { $(k).hidden = true; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. Put four messages on a line. Of the 16 ways to label them junk or keep, how many can a vote of two stumps draw?',
        options: [['8', '8'], ['11', '11'], ['14', '14'], ['16', 'All 16']], right: '11',
        hints: {
          '16': 'All 16 would mean two stumps shatter four points. Between two neighbours the score changes only where a threshold sits: how many changes can two thresholds make?',
          '8': 'Count by sign changes along the line. With 0 or 1 change, a vote of two stumps always works: that is already 2 + 6 = 8 labellings. Are there more?',
          '14': 'Labellings with 3 sign changes are out, since two thresholds make at most 2 changes. But with exactly 2 changes both stumps sit at the changes, and then what happens at the two ends?',
        },
        explain: 'Count by sign changes. No change (2 labellings) and one change (6) always work, with a constant stump to spare. Three changes (2) are too many for two thresholds. With exactly two changes (6), both stumps sit at the changes, so the two ends get opposite signs or both keep: only the 3 that start and end with keep work. 2 + 6 + 3 = 11. The lab now shows four messages and two stumps.',
        onSolved: () => { st.predicted = true; st.r = 0; render(); bloom(0); },
        focusAfter: () => $('T'),
      });
      $('n').addEventListener('input', () => {
        const n = Number($('n').value);
        while (st.a.length < n) st.a.push(-st.a[st.a.length - 1] || -1);
        st.a.length = n; st.n = n; render(); bloom(0);
      });
      $('T').addEventListener('input', () => { st.T = Number($('T').value); render(); bloom(0); });
      $('T2').addEventListener('input', () => { st.T2 = Number($('T2').value); render(); });
      $('tab-stairs').addEventListener('click', () => { st.tab = 1; render(); });
      $('tab-size').addEventListener('click', () => { st.tab = 2; render(); });
      $('pin').addEventListener('click', () => {
        if (st.tab === 1) st.pin1 = { n: st.n, T: st.T, k: countLit(st.n, st.T), lit: new Set(labellings(st.n).filter(a => reach(a, st.T)).map(a => a.join())) };
        else st.pin2 = { T: st.T2, xo: crossover(st.T2), lb: Math.round(lemma(st.T2)) };
        render();
      });
      $('reset').addEventListener('click', () => {
        Object.assign(st, { tab: 1, n: 4, T: 2, a: START.slice(), T2: 10, pin1: null, pin2: null });
        render(); bloom(0); $('reset').focus();
      });
      canvas.addEventListener('click', e => {
        if (!st.predicted || st.tab !== 1) return;
        const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
        const hit = tiles.find(t => x >= t.x && x <= t.x + t.w && y >= t.y && y <= t.y + t.h);
        if (hit) { st.a = hit.a.slice(); render(); }
      });
    } else {
      ['explore-controls', 'pin', 'jump', 'key1'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls', 'meter', 'key3'].forEach(k => { $(k).hidden = false; });
      $('reset').classList.add('quiet');
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'One prediction before you train. At the number of rounds with the lowest certified risk, which part of that certified risk is bigger?',
        options: [['ls', 'The empirical risk'], ['even', 'About half each'], ['gap', 'The gap'], ['zero', 'All gap: the empirical risk is 0 there']], right: 'gap',
        hints: {
          ls: 'Early on, one more round cuts the empirical risk by far more than it adds to the gap. The lowest point is where that stops being true. Is the empirical risk still large there?',
          even: 'gap(T) only grows: the gap table above gives 0.142 at 40 rounds, and the line under the slider gives 0.2180 at 100. How low has the empirical risk got by the time extra rounds stop paying?',
          zero: 'The empirical risk is 0 only when the vote fits all 20,000 messages. Long before that, each extra round adds more gap than it removes empirical risk.',
        },
        explain: 'At the lowest point the gap is four to six times the empirical risk, week after week. Most of the promise pays for the size of the class, not for mistakes on the labels: that is why extra rounds stop paying long before the empirical risk reaches 0.',
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('rounds'),
      });
      $('rounds').addEventListener('input', () => { st.T = Number($('rounds').value); render(); });
      $('train').addEventListener('click', () => {
        const week = D.weeks[st.week], b = best(week), cert = week.wrong[st.T - 1] / D.m + gap(st.T);
        const ok = cert <= BAR && cert <= b.v + MARGIN;
        st.runs.push({ T: st.T, ok });
        st.solved = ok;
        animate(); render();
      });
      const newWeek = () => {
        st.week = (st.week + 1) % D.weeks.length;
        Object.assign(st, { runs: [], solved: false, grow: 1 });
      };
      $('another').addEventListener('click', () => { newWeek(); render(); $('rounds').focus(); });
      $('reset').addEventListener('click', () => { newWeek(); st.T = 100; render(); $('reset').focus(); });
    }
    render();
    return { host };
  }

  mount(document.getElementById('lab'), 'explore');
  document.getElementById('start-act2').addEventListener('click', () => {
    const m = document.getElementById('act2-mount'), host = document.createElement('div');
    host.className = 'lab'; host.id = 'lab2';
    m.replaceWith(host);
    mount(host, 'fix');
    host.querySelector('.k-ask button').focus();
  });
})();
