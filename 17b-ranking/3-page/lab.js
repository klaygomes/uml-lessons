/* Seat drawing adapted from the iwrzwr visual archive, Voice Vacancy (Shared Resources). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, D = window.LAB_DATA, MINUS = K.MINUS;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = u => 1 - (1 - u) ** 3;
  const num = v => v.toLocaleString('en-US');
  const f3 = v => K.fmt(v, 3), f4 = v => K.fmt(v, 4);
  const t10 = v => K.fmt(v / 10, 1);
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const SCORES = [21, 14, 9, 3, -2, -4, -8, -10, -15, -22];
  const IMP = [1, 0, 1, 0, 0, 1, 0, 0, 0, 0];
  const P1 = 3, N1 = 7;
  const OBJ = [
    { name: 'accuracy', label: 'Accuracy, flagged first', learner: 'important? filter, flagged first', key: 'acc' },
    { name: 'F₁', label: 'F₁ at θ = 0', judged: 'F₁ at θ = 0', learner: 'F₁ ranker', key: 'f1' },
    { name: 'AUC', label: 'AUC', learner: 'AUC ranker', key: 'auc' },
    { name: 'precision at 5', label: 'Precision at 5', learner: 'precision-at-5 ranker', key: 'p5' },
  ];
  const LOG = Math.log(2 / D.delta);
  const FLOOD = new Set(Array.from({ length: 20 }, (_, k) => ((k + 1) * 389) % 1000));
  const marginOf = n => Math.sqrt(LOG / (2 * n));

  function rich(el, parts) {
    el.replaceChildren();
    parts.forEach(p => {
      if (typeof p === 'string') { el.append(p); return; }
      const [tag, text, cls] = p, e = document.createElement(tag);
      e.textContent = text; if (cls) e.className = cls; el.append(e);
    });
    return el;
  }
  const div = parts => rich(document.createElement('div'), parts);

  function label(s, text, x, y, { color, align = 'center', size: sz, weight = 400, font = 'mono', min = 4, max, plate = false } = {}) {
    const { ctx } = s, fam = getComputedStyle(root).getPropertyValue(font === 'mono' ? '--font-mono' : '--font-ui').trim();
    ctx.font = `${weight} ${sz}px ${fam}`;
    const w = ctx.measureText(text).width, hi = (max ?? s.w - 4);
    let left = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    left = clamp(left, min, hi - w);
    if (plate) s.pen.rect(left - 2, y - sz + 1, w + 4, sz + 3, s.c.paper, 0.85);
    s.pen.text(text, left, y, { align: 'left', color, size: sz, font, weight });
    return [left, left + w];
  }

  function seat(s, x, y, w, h, strong, color) {
    const { pen, c } = s, col = color || (strong ? c.ink : c.rule), lw = strong ? 1.5 : 1;
    pen.line([[x + 6, y], [x, y], [x, y + 6]], col, lw);
    pen.line([[x + w - 6, y + h], [x + w, y + h], [x + w, y + h - 6]], col, lw);
  }

  function mark(s, x, y, important, color, r = 4.5) {
    if (important) s.pen.rect(x - r + 0.5, y - r + 0.5, 2 * r - 1, 2 * r - 1, color);
    else s.pen.ring(x, y, r, color, 1.5);
  }

  function orderOf(sc) {
    return sc.map((v, i) => i).sort((i, j) => sc[j] - sc[i] || i - j);
  }

  function measures(sc, theta, k) {
    const flag = sc.map(v => v > theta);
    let a = 0, b = 0;
    flag.forEach((f, i) => { if (f) { if (IMP[i]) a += 1; else b += 1; } });
    const c = P1 - a, d = N1 - b, ord = orderOf(sc), top = ord.slice(0, k).filter(i => IMP[i]).length;
    let good = 0;
    sc.forEach((p, i) => { if (IMP[i]) sc.forEach((q, j) => { if (!IMP[j] && p > q) good += 1; }); });
    return {
      a, b, c, d, flagged: a + b, recall: a / (a + c), precision: a + b ? a / (a + b) : null, specificity: d / (d + b),
      f1: 2 * a / (2 * a + b + c), zeroOne: (b + c) / 10, top, pk: top / k, rk: top / P1, good, auc: good / (P1 * N1), ord,
    };
  }

  function popcount(v) { let n = 0; for (; v; v >>= 1) n += v & 1; return n; }
  const dec2 = (str, i) => B64.indexOf(str[2 * i]) * 64 + B64.indexOf(str[2 * i + 1]);

  function freshRun(W, si, o, n) {
    const S = W.streams[si], bits = S.bits[o];
    let p5 = 0, own = 0;
    const run = [], rows = [];
    for (let j = 0; j < n; j++) {
      const v = B64.indexOf(bits[j]);
      p5 += popcount(v) / 5;
      run.push(p5 / (j + 1));
      if (j < 12) rows.push(v);
      own += o === 0 ? dec2(S.acc, j) / 100 : o === 1 ? dec2(S.f1, j) / 1000 : o === 2 ? dec2(S.auc, j) / 1000 : popcount(v) / 5;
    }
    const measured = own / n, margin = marginOf(n);
    return { measured, margin, cert: measured - margin, p5: p5 / n, run, rows };
  }

  function passChance(dist, n) {
    const need = Math.ceil((D.target + marginOf(n)) * 5 * n - 1e-9);
    if (need > 5 * n) return 0;
    let dp = new Float64Array(1); dp[0] = 1;
    for (let j = 0; j < n; j++) {
      const nd = new Float64Array(dp.length + 5);
      for (let s = 0; s < dp.length; s++) { const p = dp[s]; if (p > 1e-300) for (let c = 0; c < 6; c++) nd[s + c] += p * dist[c]; }
      dp = nd;
    }
    let tot = 0; for (let s = need; s < dp.length; s++) tot += dp[s];
    return tot;
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('rank-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const st = explore
      ? { predicted: false, sc: SCORES.slice(), theta: 0, k: 3, sel: 0, flood: false, pinned: null, pos: orderOf(SCORES).reduce((p, i, r) => { p[i] = r; return p; }, []), from: null, left: [], anim: null, drag: false }
      : { predicted: false, wi: 0, obj: 0, tries: [], used: 0, streak: 0, shipped: false, out: false, solved: false, ships: [], anim: null, won: 0, last: null };

    function exploreBox(s) {
      const wide = s.w >= 600, L = 14, R = s.w - 14, top = 40, rh = 30;
      const seatsR = wide ? L + Math.min(340, Math.round((R - L) * 0.56)) : R - 104;
      const axisX = wide ? seatsR + Math.round((R - seatsR) * 0.42) : seatsR + 44;
      return { wide, L, R, top, rh, seatsR, axisX, bottom: top + 10 * rh };
    }
    const scoreY = (B, v) => B.top + (25 - v) / 50 * (10 * B.rh);

    function drawFlood(s) {
      const { pen, c } = s, fig = size('--text-fig'), micro = size('--text-micro'), wide = s.w >= 600;
      const L = 14, R = s.w - 14, cols = wide ? 50 : 25, rows = 1000 / cols, cell = Math.min(12, Math.floor((R - L) / cols));
      label(s, '1,000 messages, 20 important, and a filter that says no to all', L, 18, { color: c.ink, align: 'left', size: micro, font: 'ui', weight: 600, max: R });
      const y0 = 36;
      pen.line([[L, y0 - 4], [L + cols * cell, y0 - 4]], c.input, 2);
      label(s, 'θ above every score: nothing flagged', L, y0 + rows * cell + 18, { color: c.input, align: 'left', size: fig, max: R });
      for (let i = 0; i < 1000; i++) {
        const x = L + (i % cols) * cell + cell / 2, y = y0 + Math.floor(i / cols) * cell + cell / 2;
        if (FLOOD.has(i)) pen.rect(x - 3.5, y - 3.5, 7, 7, c.ink);
        else pen.dot(x, y, 1.4, c.soft);
      }
      label(s, 'a 0 · b 0 · c 20 · d 980', L, y0 + rows * cell + 38, { color: c.ink, align: 'left', size: fig, max: R });
    }

    function drawMorning(s) {
      const { pen, c } = s, fig = size('--text-fig'), micro = size('--text-micro'), B = exploreBox(s);
      if (st.flood) { drawFlood(s); return; }
      const m = measures(st.sc, st.theta, st.k), u = st.anim ? ease(clamp(st.anim.u)) : 1;
      label(s, B.wide ? 'The morning, top first' : 'Top first', B.L, 18, { color: c.ink, align: 'left', size: micro, font: 'ui', weight: 600 });
      label(s, 'score', B.axisX, 18, { color: c.ink, align: 'center', size: micro, font: 'ui', weight: 600 });
      const seatL = B.L + 12, seatW = B.seatsR - seatL;
      for (let r = 0; r < 10; r++) {
        const y = B.top + r * B.rh, i = m.ord[r], flagged = st.predicted && st.sc[i] > st.theta;
        seat(s, seatL, y + 3, seatW, B.rh - 6, flagged);
        label(s, String(r + 1), seatL + 8, y + B.rh / 2 + 4, { color: r < st.k ? c.ink : c.soft, align: 'left', size: fig, weight: r < st.k ? 600 : 400 });
      }
      pen.line([[B.L + 2, B.top + 3], [B.L + 2, B.top + st.k * B.rh - 3]], c.soft, 3);
      st.left.forEach(r => { if (u < 1) pen.line([[seatL + 30, B.top + (r + 1) * B.rh - 5], [seatL + 60, B.top + (r + 1) * B.rh - 5]], c.accent, 2); });
      for (let i = 0; i < 10; i++) {
        const r = st.from ? st.from[i] + (st.pos[i] - st.from[i]) * u : st.pos[i], y = B.top + r * B.rh + B.rh / 2;
        const hot = st.predicted && i === st.sel, color = hot ? c.input : c.ink;
        mark(s, seatL + 44, y, IMP[i], color);
        label(s, B.wide ? `message ${i + 1}` : `msg ${i + 1}`, seatL + 58, y + 4, { color, align: 'left', size: fig, weight: hot ? 600 : 400 });
        label(s, t10(st.sc[i]), B.seatsR - 8, y + 4, { color, align: 'right', size: fig });
      }
      const flagged = m.flagged, ty = B.top + flagged * B.rh;
      if (st.predicted) pen.line([[seatL - 4, ty], [B.seatsR + 6, ty]], c.input, 2);
      label(s, `bar: top ${st.k}`, B.L, B.bottom + 20, { color: c.soft, align: 'left', size: fig, max: B.seatsR });
      const ax = B.axisX;
      pen.line([[ax, scoreY(B, 25)], [ax, scoreY(B, -25)]], c.rule, 1);
      [-20, -10, 0, 10, 20].forEach(v => {
        const y = scoreY(B, v);
        pen.line([[ax - 4, y], [ax, y]], c.soft, 1);
        label(s, t10(v), ax - 12, y + 4, { color: c.soft, align: 'right', size: fig, min: B.seatsR + 4 });
      });
      if (st.pinned) {
        const py = scoreY(B, st.pinned.theta);
        pen.line([[ax - 2, py], [B.R, py]], c.input, 1.5, [5, 3]);
      }
      if (st.predicted) {
        const y = scoreY(B, st.theta);
        pen.line([[ax - 2, y], [B.R, y]], c.input, 2);
        label(s, `θ ${t10(st.theta)}`, B.R, y - 5, { color: c.input, align: 'right', size: fig, plate: true });
      }
      const placed = [];
      orderOf(st.sc).forEach(i => {
        const y = scoreY(B, st.sc[i]), hot = st.predicted && i === st.sel, color = hot ? c.input : c.ink;
        mark(s, ax, y, IMP[i], color);
        let ly = y + 4;
        while (placed.some(p => Math.abs(p - ly) < 13)) ly += 13;
        placed.push(ly);
        label(s, String(i + 1), ax + 10, ly, { color, align: 'left', size: fig, weight: hot ? 600 : 400, max: B.R });
      });
      if (!st.predicted) label(s, 'locked until you predict', (seatL + B.seatsR) / 2, B.bottom + 20, { color: c.soft, size: fig, min: B.L + 90 });
    }

    function exploreHeight(w) { return 40 + 300 + 30; }

    const FIX_ROWS = w => (w >= 600 ? 12 : 8);
    function fixBox(s) {
      const wide = s.w >= 600, L = 16, R = s.w - 16, rows = FIX_ROWS(s.w), pitch = 22;
      const gx = L + 30, gTop = 44, gBottom = gTop + rows * pitch;
      const cx0 = wide ? gx + 5 * pitch + 110 : L + 34, cTop = wide ? gTop : gBottom + 50, cH = wide ? Math.max(rows * pitch - 10, 220) : 200;
      return { wide, L, R, rows, pitch, gx, gTop, gBottom, cx0, cx1: R - 8, cTop, cBottom: cTop + cH };
    }
    function fixHeight(w) { const wide = w >= 600, rows = FIX_ROWS(w); return wide ? 44 + Math.max(rows * 22 - 10, 220) + 62 : 44 + rows * 22 + 50 + 200 + 62; }

    function drawFix(s) {
      const { pen, c } = s, fig = size('--text-fig'), micro = size('--text-micro'), B = fixBox(s), W = D.weeks[st.wi];
      const p = st.last && st.last.kind === 'try' ? st.last : null, u = st.anim ? clamp(st.anim.u) : 1;
      label(s, `First ${B.rows} mornings, top five`, B.L, 18, { color: c.ink, align: 'left', size: micro, font: 'ui', weight: 600, max: B.wide ? B.cx0 - 30 : B.R });
      for (let r = 0; r < B.rows; r++) {
        const y = B.gTop + r * B.pitch;
        label(s, String(r + 1), B.gx - 8, y + 15, { color: c.soft, align: 'right', size: fig, min: 0 });
        const shown = p ? clamp(u / 0.45 * B.rows - r, 0, 1) : 0;
        for (let k = 0; k < 5; k++) {
          const x = B.gx + k * B.pitch, on = shown * 5 > k;
          seat(s, x, y + 2, B.pitch - 5, B.pitch - 5, false);
          if (on && p && r < p.rows.length) mark(s, x + (B.pitch - 5) / 2, y + 2 + (B.pitch - 5) / 2, (p.rows[r] >> k) & 1, c.ink, 4);
        }
      }
      if (!st.predicted) label(s, 'locked until you predict', B.gx, B.gBottom + 20, { color: c.soft, size: fig, align: 'left', max: B.R });
      else if (!p) label(s, 'press Draw to fill the seats', B.gx, B.gBottom + 20, { color: c.soft, size: fig, align: 'left', max: B.wide ? B.cx0 - 10 : B.R });
      const nMax = p ? Math.max(p.n, 20) : 1000, Y0 = 0.3, Y1 = 0.9;
      const X = j => B.cx0 + (B.cx1 - B.cx0) * j / nMax, Y = v => B.cBottom - (clamp(v, Y0, Y1) - Y0) / (Y1 - Y0) * (B.cBottom - B.cTop);
      label(s, B.wide ? 'Precision at 5 over the fresh mornings' : 'Precision at 5 so far', B.wide ? B.cx0 - 26 : B.L, B.wide ? 18 : B.cTop - 26, { color: c.ink, align: 'left', size: micro, font: 'ui', weight: 600, max: B.R });
      pen.line([[B.cx0, B.cTop], [B.cx0, B.cBottom], [B.cx1, B.cBottom]], c.rule, 1);
      [0.3, 0.6, 0.9].forEach(v => { pen.line([[B.cx0 - 4, Y(v)], [B.cx0, Y(v)]], c.soft, 1); label(s, v.toFixed(1), B.cx0 - 6, Y(v) + 4, { color: c.soft, align: 'right', size: fig, min: 0 }); });
      pen.line([[B.cx0, Y(D.target)], [B.cx1, Y(D.target)]], c.soft, 1.5, [2, 3]);
      const ticks = [0, Math.round(nMax / 2), nMax];
      ticks.forEach((v, k) => { pen.line([[X(v), B.cBottom], [X(v), B.cBottom + 4]], c.soft, 1); label(s, num(v), X(v), B.cBottom + 17, { color: c.soft, size: fig, align: k === 0 ? 'left' : k === 2 ? 'right' : 'center', max: B.R + 8 }); });
      label(s, 'fresh mornings', (B.cx0 + B.cx1) / 2, B.cBottom + 34, { color: c.soft, size: fig });
      if (!p) return;
      const upto = Math.max(1, Math.round(p.n * clamp((u - 0.45) / 0.55))), step = Math.max(1, Math.floor(p.n / 300));
      const meas = [], cert = [];
      for (let j = 1; j <= upto; j += step) {
        meas.push([X(j), Y(p.run[j - 1])]);
        if (p.o === 3 && j >= 20) cert.push([X(j), Y(p.run[j - 1] - marginOf(j))]);
      }
      meas.push([X(upto), Y(p.run[upto - 1])]);
      if (p.o === 3 && upto >= 20) cert.push([X(upto), Y(p.run[upto - 1] - marginOf(upto))]);
      pen.line(meas, c.ink, 1.5);
      if (cert.length) pen.line(cert, c.ink, 1.5, [5, 3]);
      if (u < 1) return;
      const ex = X(p.n);
      if (p.o === 3) {
        const cy = Y(p.cert), color = p.ship ? c.ok : c.accent;
        if (p.ship) { pen.dot(ex, cy, 4.5, color); } else pen.rect(ex - 4, cy - 4, 8, 8, color);
        label(s, `certified ${f4(p.cert)}`, ex - 8, cy + (p.cert < D.target ? 18 : -10), { color: p.ship ? c.ink : c.accentInk, size: fig, align: 'right', weight: 600, plate: true, min: B.cx0 + 2 });
      } else {
        label(s, 'not certified: the trained number was another one', B.cx0 + 6, B.cTop + 14, { color: c.accentInk, size: fig, align: 'left', plate: true, max: B.R });
      }
    }

    const heightFor = w => (explore ? exploreHeight(w) : fixHeight(w));
    const stage = K.stage(canvas, s => { if (explore) drawMorning(s); else drawFix(s); }, { height: heightFor });
    const loop = K.loop(host, dt => {
      if (!st.anim) { loop.stop(); return; }
      st.anim.u = Math.min(1, st.anim.u + dt / (explore ? 0.55 : 1.8));
      stage.redraw();
      if (st.anim.u >= 1) { st.anim = null; if (explore) { st.from = null; st.left = []; } loop.stop(); stage.redraw(); }
    });
    const animate = () => { if (K.reduced.matches) { st.anim = null; if (explore) { st.from = null; st.left = []; } return; } st.anim = { u: 0 }; loop.start(); };

    function shown() {
      const u = st.anim ? ease(clamp(st.anim.u)) : 1;
      return st.pos.map((r, i) => (st.from ? st.from[i] + (r - st.from[i]) * u : r));
    }
    function reorder(prevTopK) {
      const ord = orderOf(st.sc), next = [];
      ord.forEach((i, r) => { next[i] = r; });
      const moved = next.some((r, i) => r !== st.pos[i]);
      const left = [];
      if (prevTopK) prevTopK.forEach(i => { if (next[i] >= st.k) left.push(st.pos[i]); });
      if (moved || left.length) {
        st.from = shown(); st.pos = next; st.left = left; animate();
      }
    }

    function exploreWhy(m) {
      if (!st.predicted) return 'Answer the question above to open the lab. Until then nothing moves.';
      if (st.flood) return 'One thousand messages, 20 of them important, and a filter that says no to every one: a, b, c, d = 0, 0, 20, 980. Its 980 right answers make a zero-one loss of 0.02, and it finds not one important message: recall 0 and F₁ 0, while precision has nothing to count. With no scores, there is no order either, so precision at k and the AUC say nothing. Press the button again to go back to the ten-message morning.';
      const parts = [];
      const at = st.sc.findIndex(v => v === st.theta);
      if (m.flagged === 0) parts.push('θ is above every score: nothing is flagged. Recall is 0, specificity is 1, and precision is undefined, 0 divided by 0. The zero-one loss is 3/10, the share of important messages.');
      else if (m.flagged === 10) parts.push('θ is below every score: everything is flagged. Recall is 1, specificity is 0, and precision is 3/10, the share of important messages.');
      else parts.push(`θ = ${t10(st.theta)} flags the top ${m.flagged}, ${m.a} of them important: recall ${m.a}/3, precision ${m.a}/${m.flagged}, specificity ${m.d}/7, F₁ ${2 * m.a}/${2 * m.a + m.b + m.c}.`);
      if (at >= 0) parts.push(`Message ${at + 1} sits exactly at θ: the sign of its score minus θ is 0, read as −1, so it is not flagged.`);
      if (st.k === 10) parts.push('With k = 10 the top k is the whole morning: precision at 10 is 3/10 and recall at 10 is 1.');
      else parts.push(`The top ${st.k} ${st.k === 1 ? 'holds' : 'hold'} ${m.top} important: precision at ${st.k} = ${m.top}/${st.k}, recall at ${st.k} = ${m.top}/3.`);
      parts.push(`Of the 21 (important, not important) pairs, ${m.good} have the important message scored higher: AUC ${m.good}/21.`);
      if (st.sc.some((v, i) => v !== SCORES[i])) parts.push('Moving a score changes the order, so it can move precision at k and the AUC; moving θ alone never changes them.');
      return parts.join(' ');
    }

    function exploreLines(m) {
      return [
        `θ = ${t10(st.theta)} · flagged ${m.flagged} · a, b, c, d = ${m.a}, ${m.b}, ${m.c}, ${m.d}`,
        `recall ${f3(m.recall)} · precision ${m.precision === null ? 'undefined' : f3(m.precision)} · specificity ${f3(m.specificity)}`,
        `F₁ ${f3(m.f1)} · zero-one ${f3(m.zeroOne)}`,
        `top ${st.k}: precision at ${st.k} ${f3(m.pk)} · recall at ${st.k} ${f3(m.rk)} · AUC ${f3(m.auc)}`,
      ];
    }

    function exploreRender() {
      const on = st.predicted, m = measures(st.sc, st.theta, st.k);
      ['theta', 'k', 'msg', 'score', 'flood', 'pin', 'reset'].forEach(k => { $(k).disabled = !on || (st.flood && !['flood', 'reset'].includes(k)); });
      $('theta').value = String(st.theta); $('theta-out').textContent = t10(st.theta);
      $('k').value = String(st.k); $('k-out').textContent = String(st.k);
      $('msg').value = String(st.sel); $('score').value = String(st.sc[st.sel]); $('score-out').textContent = t10(st.sc[st.sel]);
      $('flood').setAttribute('aria-pressed', String(st.flood));
      $('key-pin').hidden = !st.pinned || st.flood;
      if (!on) $('result').replaceChildren(div(['locked until you predict']));
      else if (st.flood) $('result').replaceChildren(...['a, b, c, d = 0, 0, 20, 980', `zero-one ${f3(0.02)} · recall ${f3(0)} · precision undefined`, `specificity ${f3(1)} · F₁ ${f3(0)}`, 'precision at k and AUC: no order to judge'].map(t => div([t])));
      else $('result').replaceChildren(...exploreLines(m).map(t => div([t])));
      $('why').textContent = exploreWhy(m);
      $('compare').hidden = !st.pinned || st.flood || !on;
      if (st.pinned && !st.flood) {
        const p = st.pinned, q = p.m, names = [['recall', 'recall'], ['precision', 'precision'], ['specificity', 'specificity'], ['f1', 'F₁'], ['zeroOne', 'zero-one'], ['pk', 'precision at k'], ['auc', 'AUC']];
        const moved = names.filter(([key]) => (q[key] ?? -1).toFixed(6) !== (m[key] ?? -1).toFixed(6)).map(([, n]) => n);
        const same = names.filter(([key]) => (q[key] ?? -1).toFixed(6) === (m[key] ?? -1).toFixed(6)).map(([, n]) => n);
        $('compare').textContent = `Pinned θ = ${t10(p.theta)}, k = ${p.k}: recall ${f3(q.recall)}, precision ${q.precision === null ? 'undefined' : f3(q.precision)}, specificity ${f3(q.specificity)}, F₁ ${f3(q.f1)}, zero-one ${f3(q.zeroOne)}, precision at ${p.k} ${f3(q.pk)}, AUC ${f3(q.auc)}. Since the pin, ${moved.length ? `moved: ${moved.join(', ')}` : 'nothing moved'}; ${same.length ? `unchanged: ${same.join(', ')}` : 'everything moved'}.`;
      }
      canvas.setAttribute('aria-label', !on ? 'The ten-message morning, waiting for your prediction.' : st.flood ? '1,000 messages, 20 important, none flagged.' : `The morning from the top: ${m.ord.map(i => `message ${i + 1}${IMP[i] ? ' (important)' : ''} ${t10(st.sc[i])}`).join(', ')}. θ = ${t10(st.theta)} flags the top ${m.flagged}.`);
    }

    function trainTable(W) {
      const t = $('train');
      t.replaceChildren();
      const head = document.createElement('tr');
      const cap = document.createElement('caption');
      cap.textContent = `Each learner on its ${D.train} training mornings`;
      t.append(cap);
      ['Learner', 'Judged by', 'Its own measure', 'Precision at 5'].forEach(h => { const th = document.createElement('th'); th.scope = 'col'; th.textContent = h; head.append(th); });
      t.append(head);
      const own = [W.train.acc, W.train.f1, W.train.auc, W.train.p5[3]];
      OBJ.forEach((o, k) => {
        const tr = document.createElement('tr');
        [o.learner, o.judged || o.name, f3(own[k]), f3(W.train.p5[k])].forEach((v, j) => { const td = document.createElement(j ? 'td' : 'th'); if (!j) td.scope = 'row'; td.textContent = v; tr.append(td); });
        t.append(tr);
      });
    }

    function readN() { const t = $('n2').value.trim().replace(/[,\s]/g, ''); return /^\d+$/.test(t) ? Number(t) : NaN; }
    const planValue = W => W.train.p5[3] - D.cushion;

    function fixWhy(p, W) {
      if (p.kind === 'bad') return 'Type a whole number of fresh mornings from 20 to 1,000.';
      const o = OBJ[p.o];
      if (p.o === 0) return `Certified accuracy ${f4(p.cert)}, but on these fresh mornings only ${f3(p.p5)} of each top five were important: the filter flags about ${p.flagged.toFixed(1)} messages a morning, puts them on top in no particular order, and leaves the rest in arrival order. Accuracy is not what your users read.`;
      if (p.o !== 3) return `Certified ${o.name} ${f4(p.cert)}, but your users read the top five: precision at 5 is not what you certified, so the certificate says nothing about it.`;
      const pv = f3(planValue(W));
      if (p.n > W.top) return `Certified ${f4(p.cert)} with ${num(p.n)} fresh mornings, but operations refuses a request more than 2% above the fewest mornings that certify the planning value ${pv}.`;
      if (p.n < W.plan) {
        if (p.cert >= D.target) return `Certified ${f4(p.cert)} on these mornings, but operations plans with the training value ${f3(W.train.p5[3])} minus ${D.cushion}, that is ${pv}, and at ${pv} the margin ${f4(p.margin)} from ${num(p.n)} mornings is too wide to reach ${D.target}. This run came in high: at ${num(p.n)} mornings this ranker certifies on about ${Math.round(p.chance * 100)}% of draws, and operations will not ship on a draw.`;
        if (p.measured < D.target) return `Measured ${f4(p.measured)} on these ${num(p.n)} mornings, already under ${D.target}, and the margin ${f4(p.margin)} comes off on top of that: certified ${f4(p.cert)}. ${num(p.n)} mornings are too few to pin precision at 5 down.`;
        return `Measured ${f4(p.measured)} is over ${D.target}, but the margin ${f4(p.margin)} from ${num(p.n)} fresh mornings is too wide: certified ${f4(p.cert)}, under ${D.target}.`;
      }
      if (p.cert < D.target) return `Your plan was right, but these fresh mornings came in low: measured ${f4(p.measured)}, certified ${f4(p.cert)}. That happens on about ${Math.round((1 - p.chance) * 100)}% of draws at ${num(p.n)} mornings, the risk the guarantee allows for. This submission does not count; draw again.`;
      return `Certified ${f4(p.cert)} ≥ ${D.target} with ${num(p.n)} fresh mornings, ${num(p.n * D.r)} labels. The fewest that certify the planning value ${pv}: ${num(W.plan)}.`;
    }

    function submit() {
      if (!st.predicted || st.shipped || st.out || st.busy) return;
      const W = D.weeks[st.wi], n = readN();
      if (!(n >= 20 && n <= 1000)) { st.last = { kind: 'bad' }; render(); return; }
      st.busy = true; render();
      setTimeout(() => {
        const o = st.obj, si = st.used % W.streams.length, run = freshRun(W, si, o, n);
        const flagged = o === 0 ? W.streams[si].flagged : 0;
        const inWindow = o === 3 && n >= W.plan && n <= W.top;
        const ship = inWindow && run.cert >= D.target;
        const unlucky = inWindow && !ship;
        const chance = o === 3 && n <= W.top ? passChance(W.dist, n) : 0;
        const p = { kind: 'try', o, n, ...run, flagged, ship, unlucky, chance };
        st.used += 1;
        if (!unlucky) st.tries.push(p);
        st.last = p; st.busy = false;
        if (ship) {
          st.shipped = true; st.streak += 1;
          st.ships.push({ name: W.name, n, cert: run.cert });
          if (st.streak >= 3) { st.solved = true; st.won += 1; }
        } else if (!unlucky && st.tries.length >= D.tries) { st.out = true; st.streak = 0; st.ships = []; }
        animate();
        render();
        if (st.solved) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
        (st.shipped ? (st.solved ? $('another') : $('advance')) : st.out ? $('another') : $('submit')).focus();
      }, 30);
    }

    let counting = 0;
    function countDown(el, from, to, id) {
      if (el.dataset.run === String(id)) return;
      el.dataset.run = String(id);
      cancelAnimationFrame(counting);
      if (K.reduced.matches) { el.textContent = String(to); return; }
      const t0 = performance.now(), span = 1000;
      const step = t => { const u = Math.min(1, (t - t0) / span); el.textContent = String(Math.round(from + (to - from) * ease(u))); if (u < 1) counting = requestAnimationFrame(step); };
      counting = requestAnimationFrame(step);
    }

    function fixRender() {
      const on = st.predicted, W = D.weeks[st.wi], done = st.shipped || st.out, nextW = D.weeks[(st.wi + 1) % D.weeks.length];
      $('task-text').textContent = `${W.name}: ${W.what}. A morning is ${D.r} messages, about one in twenty important, and each learner below was trained on ${D.train} of this inbox’s mornings. Your users need precision at 5 certified at ${D.target} or more with δ = ${D.delta}, on fresh mornings no learner has seen. Operations plans as if precision at 5 on fresh mornings came in ${D.cushion} below its value on the training mornings, pays for the fewest fresh mornings that would still certify ${D.target} at that planning value, and refuses a request more than 2% above that. Three submissions per inbox; ship three inboxes in a row.`;
      $('streak').textContent = `${W.name} · target ${D.target} · δ = ${D.delta} · ${D.r} labels per morning · submission ${Math.min(st.tries.length + (done ? 0 : 1), D.tries)} of ${D.tries} · shipped in a row: ${st.streak} of 3`;
      $('objs').querySelectorAll('button').forEach((b, k) => { b.setAttribute('aria-pressed', String(k === st.obj)); b.disabled = !on || done || st.busy; });
      ['n2', 'n2-slide', 'submit'].forEach(k => { $(k).disabled = !on || done || st.busy; });
      $('submit').textContent = st.busy ? 'Drawing…' : 'Draw the fresh mornings and certify';
      $('advance').hidden = !(st.shipped && !st.solved);
      $('advance').textContent = `Next inbox: ${nextW.name}`;
      $('another').hidden = !(st.out || st.solved);
      const p = st.last, lines = [], n = readN();
      if (!on) lines.push(div(['locked until you predict']));
      else if (!p || p.kind !== 'try') lines.push(div([`${OBJ[st.obj].label} · n = ${n > 0 ? num(n) : '?'} fresh mornings: not drawn yet`]));
      else {
        const o = OBJ[p.o];
        lines.push(div([`${o.label} · n = ${num(p.n)} fresh mornings · ${num(p.n * D.r)} labels`]));
        lines.push(div([`measured ${o.name} ${f4(p.measured)} − margin ${f4(p.margin)} = certified `, ['span', f4(p.cert), p.ship ? 'k-pass' : 'changed'], p.o === 3 ? ` · target ${D.target}` : '']));
        if (p.o !== 3) lines.push(div([`precision at 5 of this order on the same mornings: ${f4(p.p5)}, not certified`]));
      }
      $('result').replaceChildren(...lines);
      let why;
      if (!on) why = 'Answer the question above to open the controls.';
      else if (!p) why = `Choose what the inbox is trained and judged by and how many fresh mornings to label, then draw them. Each submission draws mornings no learner has seen and uses one of ${D.tries}; the margin is √(log(2/δ)/(2n)).`;
      else {
        why = fixWhy(p, W);
        if (p.kind === 'try' && !p.unlucky) {
          if (st.solved) why += ' Three inboxes shipped in a row.';
          else if (st.shipped) why += ` Shipped in a row: ${st.streak} of 3.`;
          else if (st.out) why += ` That was submission ${D.tries} of ${D.tries}: this inbox stays sorted flagged first, and the streak starts again.`;
          else why += ` Submission ${st.tries.length} of ${D.tries}.`;
        }
      }
      $('why').textContent = why;
      $('win').hidden = !st.solved;
      if (st.solved) {
        countDown($('win-now'), 3, 0, String(st.won));
        rich($('win-rounds'), st.ships.slice(-3).flatMap((q, k) => [`${k ? ' ' : ''}${q.name}: precision at 5 on `, ['b', num(q.n)], ' fresh mornings, certified ', ['b', f4(q.cert)], ` ≥ ${D.target}.`]));
        $('win-story').textContent = 'The top five are no longer a lottery. Each inbox is sorted by its ranker’s score, trained for precision at 5, and certified on fresh mornings for the number your users read.';
      }
      canvas.setAttribute('aria-label', `${W.name}: target ${D.target}.${p && p.kind === 'try' ? ` Last draw: ${OBJ[p.o].label}, ${p.n} mornings, certified ${f4(p.cert)}.` : ''}`);
    }

    function render() { if (explore) exploreRender(); else fixRender(); stage.resize(); }

    if (explore) {
      $('key-fix').hidden = true;
      ['task', 'fix-controls', 'advance', 'another', 'win'].forEach(k => { $(k).hidden = true; });
      $('fix-controls').remove();
      SCORES.forEach((v, i) => { const o = document.createElement('option'); o.value = String(i); o.textContent = `Message ${i + 1}${IMP[i] ? ', important' : ''}`; $('msg').append(o); });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. At θ = 0 the morning has a, b, c, d = 2, 2, 1, 5. You lower θ just far enough to flag message 6 (score −0.4, important). Which of these stays exactly the same?',
        options: [['recall', 'Recall'], ['precision', 'Precision'], ['specificity', 'Specificity'], ['f1', 'F₁']],
        right: 'precision',
        hints: {
          recall: 'Message 6 is important. What happens to a, and so to a/(a + c)?',
          specificity: 'On the way down from 0 to −0.4, θ passes another score first. Whose, and is that message important? What does that do to d and b?',
          f1: 'Write down the new a, b and c, then compare 2a/(2a + b + c) with 4/7.',
        },
        explain: 'Lowering θ below −0.4 also passes message 5 at −0.2, which is not important, so a, b, c, d become 3, 3, 0, 4. Precision usually falls as θ drops, but not on this step: 3/6 = 0.5, the same as 2/4, because the two new flags are as good, on average, as the four already on top. Recall rises from 0.667 to 1, specificity falls from 0.714 to 0.571, F₁ rises from 0.571 to 0.667, and the zero-one loss stays 0.3. Now slide θ yourself, pin a setting, and watch which measures move together.',
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('theta'),
      });
      const setTheta = v => { st.theta = v; render(); };
      $('theta').addEventListener('input', () => setTheta(Number($('theta').value)));
      $('k').addEventListener('input', () => {
        const prev = orderOf(st.sc).slice(0, st.k); st.k = Number($('k').value);
        const left = prev.filter(i => st.pos[i] >= st.k).map(i => st.pos[i]);
        if (left.length) { st.left = left; st.from = shown(); animate(); }
        render();
      });
      $('msg').addEventListener('change', () => { st.sel = Number($('msg').value); render(); });
      const setScore = (i, v) => {
        if (st.sc[i] === v) return;
        const prev = orderOf(st.sc).slice(0, st.k);
        st.sc[i] = v; reorder(prev); render();
      };
      $('score').addEventListener('input', () => setScore(st.sel, Number($('score').value)));
      $('flood').addEventListener('click', () => { st.flood = !st.flood; render(); });
      $('pin').addEventListener('click', () => { if (st.flood) return; st.pinned = { theta: st.theta, k: st.k, m: measures(st.sc, st.theta, st.k) }; render(); });
      $('reset').addEventListener('click', () => {
        const prev = orderOf(st.sc).slice(0, st.k);
        Object.assign(st, { sc: SCORES.slice(), theta: 0, k: 3, sel: 0, flood: false, pinned: null });
        reorder(prev); render(); $('reset').focus();
      });
      const pick = e => {
        const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, B = exploreBox({ w: r.width });
        return { x, y, B };
      };
      canvas.addEventListener('pointerdown', e => {
        if (!st.predicted || st.flood) return;
        const { x, y, B } = pick(e);
        if (x > B.seatsR) {
          let best = -1, dist = 16;
          st.sc.forEach((v, i) => { const d = Math.hypot(x - B.axisX, y - scoreY(B, v)); if (d < dist) { dist = d; best = i; } });
          if (best < 0) return;
          st.sel = best; st.drag = true; try { canvas.setPointerCapture(e.pointerId); } catch { st.drag = true; } e.preventDefault(); render();
        } else if (y > B.top && y < B.bottom) {
          const r = Math.floor((y - B.top) / B.rh); st.sel = orderOf(st.sc)[r]; render();
        }
      });
      canvas.addEventListener('pointermove', e => {
        if (!st.drag) return;
        const { y, B } = pick(e);
        setScore(st.sel, Math.round(clamp(25 - (y - B.top) / (10 * B.rh) * 50, -25, 25)));
      });
      const end = () => { st.drag = false; };
      canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
      canvas.style.touchAction = 'pan-y';
    } else {
      $('key-ex').hidden = true; $('key-fix').hidden = false;
      ['explore-controls', 'pin', 'jump', 'reset', 'compare'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls'].forEach(k => { $(k).hidden = false; });
      OBJ.forEach((o, k) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = o.label;
        b.addEventListener('click', () => { st.obj = k; render(); });
        $('objs').append(b);
      });
      trainTable(D.weeks[0]);
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const W0 = D.weeks[0], fp = W0.train.p5[0];
      K.ask(q, {
        question: `One prediction before the first inbox. On its training mornings the important? filter, flagged first, scored accuracy ${f3(W0.train.acc)} and precision at 5 of ${f3(fp)}. Suppose you spend all 1,000 fresh mornings certifying its precision at 5. Can the certificate reach ${D.target}?`,
        options: [['easy', 'Yes, easily'], ['just', 'Yes, just'], ['no', 'No'], ['delta', 'Only with δ = 0.5']],
        right: 'no',
        hints: {
          easy: 'The certificate is the measured value minus the margin. Which way does the margin move it?',
          just: `At 1,000 mornings the margin is √(log 40 / 2,000). Subtract it from a measured value near ${f3(fp)}.`,
          delta: 'With δ = 0.5 the margin is √(log 4 / 2,000), smaller but still positive. Which way does it move the measured value?',
        },
        explain: `The certificate is the measured value minus a positive margin, so it sits below the measured precision at 5, near ${f3(fp)} for this filter, at any number of mornings and any δ. More mornings shrink the margin towards 0; they never lift the measured value. And the filter’s accuracy, ${f3(W0.train.acc)}, says nothing about its top five. Now the week’s inboxes.`,
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('objs').querySelector('button'),
      });
      $('n2').addEventListener('input', () => { const n = readN(); if (n > 0) $('n2-slide').value = String(clamp(n, 20, 1000)); render(); });
      $('n2-slide').addEventListener('input', () => { $('n2').value = $('n2-slide').value; render(); });
      $('n2').addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });
      $('submit').addEventListener('click', submit);
      const next = () => {
        Object.assign(st, { wi: (st.wi + 1) % D.weeks.length, tries: [], used: 0, shipped: false, out: false, last: null, anim: null, obj: 0 });
        if (st.solved) { st.solved = false; st.streak = 0; st.ships = []; }
        $('n2').value = '50'; $('n2-slide').value = '50';
        trainTable(D.weeks[st.wi]);
        render(); $('objs').querySelector('button').focus();
      };
      $('advance').addEventListener('click', next);
      $('another').addEventListener('click', next);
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
