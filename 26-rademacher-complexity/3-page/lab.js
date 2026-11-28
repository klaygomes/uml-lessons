/* Rows of square steps woven one draw at a time, adapted from the iwrzwr visual archive, Step Weave (Plotter Logic). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, M = window.RadModel;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = u => 1 - (1 - u) ** 3;
  const f1 = v => K.fmt(v, 1), f2 = v => K.fmt(v, 2), f3 = v => K.fmt(v, 3), f4 = v => K.fmt(v, 4);
  const num = n => K.hz(n);
  const ROWS = 4;
  const CLASS_NAMES = { toy: 'the three hypotheses', 'l2-1': 'length at most 1', 'l2-4': 'length at most 4', 'l1-1': 'absolute weights summing to at most 1', every: 'every labelling' };
  const CLASS_BUTTONS = [['toy', 'The three hypotheses'], ['l2-1', 'Length ≤ 1'], ['l2-4', 'Length ≤ 4'], ['l1-1', 'Σ|wⱼ| ≤ 1'], ['every', 'Every labelling']];
  const CLASS_SENT = { 'l2-1': 'the length-1 class', 'l2-4': 'the length-4 class', 'l1-1': 'the Σ|wⱼ| ≤ 1 class' };
  const NORM_NAMES = { l2: 'Euclidean', l1: 'ℓ1' };
  const fR = r => (Number.isInteger(r) ? String(r) : f2(r));
  const fT = v => (Math.abs(v - 0.15) < 0.00005 ? K.fmt(v, 6) : f4(v));
  const vocabName = d => `${num(d)} words`;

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

  function label(s, text, x, y, { color, align = 'left', weight = 400, font = 'mono', plate = false } = {}) {
    const sz = size('--text-fig'), fam = getComputedStyle(root).getPropertyValue(font === 'mono' ? '--font-mono' : '--font-ui').trim();
    s.ctx.font = `${weight} ${sz}px ${fam}`;
    const w = s.ctx.measureText(text).width;
    let left = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    left = clamp(left, 2, s.w - w - 2);
    if (plate) s.pen.rect(left - 2, y - sz + 1, w + 4, sz + 3, s.c.paper, 0.9);
    s.pen.text(text, left, y, { align: 'left', color, size: sz, font, weight });
    return [left, left + w];
  }

  function drawWeave(s, box, v) {
    const cw = s.w < 560 ? 6 : 8, right = s.w < 560 ? 60 : 84;
    const cells = Math.max(1, Math.min(v.m, Math.floor((box.w - 16 - right) / cw)));
    const title = v.m <= cells ? `the ${v.m} signs of each draw, newest on top` : `first ${cells} of ${num(v.m)} signs of each draw, newest on top`;
    label(s, title, box.x + 8, box.y + 12, { color: s.c.soft, font: 'ui' });
    const rowH = (box.h - 22) / ROWS, x0 = box.x + 8;
    if (!v.rows.length) {
      label(s, v.on ? 'press Draw signs' : 'locked until you predict', box.x + box.w / 2, box.y + 22 + rowH * 1.6, { color: s.c.soft, align: 'center', font: 'ui' });
    }
    v.rows.slice(0, ROWS).forEach((r, k) => {
      const top = box.y + 22 + k * rowH, half = rowH / 2 - 3, base = top + rowH / 2;
      const alpha = k === 0 ? 1 : 0.35;
      const shown = k === 0 ? Math.max(1, Math.ceil(cells * v.grow)) : cells;
      const scale = Math.max(1e-9, ...r.a.slice(0, cells).map(Math.abs));
      s.pen.line([[x0, base], [x0 + cells * cw, base]], s.c.rule, 1, [], alpha);
      for (let i = 0; i < shown; i++) {
        const h = (r.a[i] / scale) * half;
        if (Math.abs(h) > 0.4) s.pen.rect(x0 + i * cw + 1, h > 0 ? base - h : base, cw - 2, Math.abs(h), s.c.ink, alpha);
      }
      const pts = [];
      for (let i = 0; i < shown; i++) {
        const y = base - r.signs[i] * half;
        pts.push([x0 + i * cw, y], [x0 + (i + 1) * cw, y]);
      }
      s.pen.line(pts, s.c.soft, 1, [], k === 0 ? 0.9 : 0.4);
      if (k === 0 && shown < cells) s.pen.line([[x0 + shown * cw, top + 1], [x0 + shown * cw, top + rowH - 1]], s.c.soft, 1.5);
      if (shown === cells) label(s, `${k === 0 ? 'fit ' : ''}${f3(r.value)}`, x0 + cells * cw + 8, base + 4, { color: k === 0 ? s.c.ink : s.c.soft });
    });
  }

  const LX0 = Math.log(6), LX1 = Math.log(2000), LY0 = Math.log(0.002), LY1 = Math.log(6);
  function drawCurve(s, box, v) {
    const P = { x: box.x + 44, y: box.y + 44, w: box.w - 56, h: box.h - 74 };
    label(s, s.w < 560 ? 'fit per example against m (log scales)' : 'fit per example against the number of messages m, both on log scales', box.x + 8, box.y + 12, { color: s.c.soft, font: 'ui' });
    const X = m => P.x + ((Math.log(m) - LX0) / (LX1 - LX0)) * P.w;
    const Y = y => P.y + P.h - ((clamp(Math.log(Math.max(y, 1e-9)), LY0, LY1) - LY0) / (LY1 - LY0)) * P.h;
    s.pen.line([[P.x, P.y + P.h], [P.x + P.w, P.y + P.h]], s.c.soft, 1);
    s.pen.line([[P.x, P.y], [P.x, P.y + P.h]], s.c.soft, 1);
    [[0.01, '0.01'], [0.1, '0.1'], [1, '1']].forEach(([y, t]) => {
      s.pen.line([[P.x, Y(y)], [P.x + P.w, Y(y)]], s.c.rule, 1);
      label(s, t, P.x - 6, Y(y) + 4, { color: s.c.soft, align: 'right' });
    });
    [[6, '6'], [10, '10'], [100, '100'], [1000, '1,000'], [2000, '2,000']].forEach(([m, t]) => {
      if (s.w < 560 && m === 2000) return;
      s.pen.line([[X(m), P.y + P.h], [X(m), P.y + P.h + 4]], s.c.soft, 1);
      label(s, t, X(m), P.y + P.h + 18, { color: s.c.soft, align: m === 6 ? 'left' : 'center' });
    });
    s.pen.line([[P.x, Y(0.5)], [P.x + P.w, Y(0.5)]], s.c.soft, 1.5, [1.5, 3]);
    if (v.cls !== 'every') label(s, 'every labelling 0.5', P.x + 6, Y(0.5) + 16, { color: s.c.soft, plate: true });
    const series = pts => pts.map(([m, y]) => [X(m), Y(y)]);
    if (v.pin) {
      const pp = series(v.pin.points);
      if (pp.length > 1) s.pen.line(pp, s.c.input, 2, [6, 4]);
      pp.forEach(([x, y]) => s.pen.ring(x, y, 3.5, s.c.input, 1.5));
    }
    const cp = series(v.points);
    if (v.cls !== 'every') {
      if (cp.length > 1) s.pen.line(cp, s.c.ink, 2);
      cp.forEach(([x, y]) => s.pen.dot(x, y, 3, s.c.ink));
    } else s.pen.line([[P.x, Y(0.5)], [P.x + P.w, Y(0.5)]], s.c.ink, 2);
    const xm = X(v.m);
    s.pen.line([[xm, P.y - 4], [xm, P.y + P.h]], s.c.input, 2);
    label(s, `m = ${num(v.m)}`, xm, P.y - 8, { color: s.c.input, align: xm > P.x + P.w * 0.8 ? 'right' : 'center', plate: true });
    v.draws.slice(-200).forEach((d, i) => s.pen.dot(xm + ((i * 37) % 11) - 5, Y(d), 2, s.c.soft, 0.6));
    const flip = xm > P.x + P.w * 0.6, yv = Y(v.value);
    label(s, `${v.cls === 'toy' ? 'exact' : 'class'} ${f4(v.value)}`, xm + (flip ? -10 : 10), yv < P.y + 24 ? yv + 18 : yv - 8, { color: s.c.ink, align: flip ? 'right' : 'left', plate: true });
    if (v.draws.length) {
      const mean = v.draws.reduce((t, d) => t + d, 0) / v.draws.length, ym = Y(mean);
      s.pen.line([[xm - 12, ym], [xm + 12, ym]], s.c.ink, 2.5);
      label(s, `your mean ${f3(mean)}`, xm + (flip ? 16 : -16), Math.max(ym + 18, yv + 18), { color: s.c.ink, align: flip ? 'left' : 'right', plate: true });
    }
  }

  const YMAX = 0.5;
  function drawMenu(s, box, v) {
    const phone = s.w < 560;
    const P = { x: box.x + 44, y: box.y + 34, w: box.w - 52, h: box.h - 92 };
    label(s, phone ? 'certified risk at your labels, per class' : `${v.c.name}: certified 0-1 true risk at your labels, per class`, box.x + 8, box.y + 12, { color: s.c.soft, font: 'ui' });
    const Y = y => P.y + P.h - (clamp(y, 0, YMAX) / YMAX) * P.h;
    [0, 0.1, 0.2, 0.3, 0.4, 0.5].forEach(t => {
      s.pen.line([[P.x, Y(t)], [P.x + P.w, Y(t)]], s.c.rule, 1);
      label(s, t === 0 ? '0' : f1(t), P.x - 6, Y(t) + 4, { color: s.c.soft, align: 'right' });
    });
    const slots = 8 + 1 + 1.4, unit = P.w / slots, bw = Math.min(unit * 0.62, 44);
    const cx = (g, j) => P.x + unit * (j + 0.5 + (g ? 4.5 : 0));
    ['l2', 'l1'].forEach((norm, g) => {
      M.BS.forEach((B, j) => {
        const x = cx(g, j), ramp = M.rampOf(v.c, norm, B), tried = v.tried[`${norm}:${B}`];
        s.pen.rect(x - bw / 2, Y(ramp), bw, P.y + P.h - Y(ramp), s.c.soft, 0.45);
        if (tried) {
          const t = tried.cert, top = t.total, yr = Y(ramp), yc = Y(ramp + t.complexity), yt = Y(top);
          s.ctx.save(); s.ctx.beginPath(); s.ctx.rect(P.x, P.y - 2, P.w, P.h + 2); s.ctx.clip();
          s.pen.line([[x - bw / 2, yr], [x - bw / 2, yc], [x + bw / 2, yc], [x + bw / 2, yr]], s.c.ink, 1.5);
          s.pen.rect(x - bw / 2, yt, bw, yc - yt, s.c.ink, 0.22);
          s.ctx.restore();
          const pass = top <= M.TARGET;
          if (top > YMAX) label(s, `${f2(top)} ↑`, x, P.y - 6, { color: s.c.accentInk, align: 'center', plate: true });
          else label(s, top <= M.TARGET ? '≤ 0.15' : f3(top), x, yt - 6, { color: pass ? s.c.ok : s.c.accentInk, align: 'center', plate: true, weight: 500 });
        } else if (!phone) label(s, f3(ramp), x, Y(ramp) - 6, { color: s.c.soft, align: 'center' });
        label(s, String(B), x, P.y + P.h + 18, { color: v.norm === norm && v.B === B ? s.c.input : s.c.soft, align: 'center', weight: v.norm === norm && v.B === B ? 500 : 400 });
        if (v.norm === norm && v.B === B) {
          s.pen.line([[x - bw / 2 - 3, P.y + P.h + 24], [x + bw / 2 + 3, P.y + P.h + 24]], s.c.input, 3);
          s.pen.line([[x - bw / 2 - 3, P.y - 2], [x - bw / 2 - 3, P.y + P.h], [x + bw / 2 + 3, P.y + P.h], [x + bw / 2 + 3, P.y - 2]], s.c.input, 1.5, [4, 3]);
        }
      });
      label(s, phone ? (g ? 'ℓ1, B' : 'Euclid., B') : (g ? 'ℓ1 budget B' : 'Euclidean budget B'), (cx(g, 0) + cx(g, 3)) / 2, P.y + P.h + 42, { color: s.c.soft, align: 'center', font: 'ui' });
    });
    s.pen.line([[P.x, Y(M.TARGET)], [P.x + P.w, Y(M.TARGET)]], s.c.ink, 1.5, [6, 4]);
    label(s, '0.15', P.x - 6, Y(M.TARGET) + 4, { color: s.c.ink, align: 'right', weight: 500 });
    const xv = P.x + unit * 9.7;
    s.pen.rect(xv - bw / 2, P.y, bw, P.h, s.c.soft, 0.18);
    s.pen.line([[xv, P.y + 18], [xv, P.y + 4]], s.c.soft, 1.5);
    s.pen.line([[xv - 4, P.y + 9], [xv, P.y + 4], [xv + 4, P.y + 9]], s.c.soft, 1.5);
    label(s, phone ? f1(v.vc) : `${f1(v.vc)}, off the scale`, xv, P.y + 34, { color: s.c.soft, align: phone ? 'center' : 'right', plate: true });
    label(s, phone ? 'VC' : 'VC route', xv, P.y + P.h + 18, { color: s.c.soft, align: 'center' });
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('rad-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const fresh1 = () => ({ cls: 'l2-1', d: 50000, mi: 5, draws: [], rows: [] });
    const fresh2 = k => ({ k, norm: M.DEFAULT.norm, B: M.DEFAULT.B, m: M.DEFAULT.m, tries: [], last: null, done: false, out: false, tried: {} });
    const st = explore ? { predicted: false, pin: null, ...fresh1() } : { predicted: false, solved: false, ledger: [], ...fresh2(0) };
    let grow = 1, anim = null;
    const mOf = () => (st.cls === 'toy' ? 6 : M.M_GRID[st.mi]);
    const ballClass = cls => cls === 'l2-1' || cls === 'l2-4' || cls === 'l1-1';
    const pointsOf = (cls, d) => (cls === 'toy' ? [[6, M.toyExact()]] : cls === 'every' ? [[6, 0.5], [2000, 0.5]] : M.M_GRID.map(m => [m, M.valueAt(cls, d, m)]));

    const stage = K.stage(canvas, s => {
      if (explore) {
        const wh = Math.round(s.h * 0.42), top = { x: 0, y: 4, w: s.w, h: wh }, bottom = { x: 0, y: wh + 10, w: s.w, h: s.h - wh - 10 };
        drawWeave(s, top, { m: mOf(), rows: st.rows, grow: anim ? grow : 1, on: st.predicted });
        drawCurve(s, bottom, { cls: st.cls, m: mOf(), value: M.valueAt(st.cls, st.d, mOf()), points: pointsOf(st.cls, st.d), draws: st.draws, pin: st.pin });
        return;
      }
      drawMenu(s, { x: 0, y: 4, w: s.w, h: s.h - 4 }, { c: M.CASES[st.k], norm: st.norm, B: st.B, tried: st.tried, vc: M.vcRoute(st.m) });
    }, { height: w => (explore ? (w < 560 ? 520 : 470) : (w < 560 ? 360 : 340)) });

    const loop = K.loop(host, dt => {
      if (!anim) { loop.stop(); return; }
      anim.t = Math.min(1, anim.t + dt / anim.seconds);
      grow = ease(anim.t);
      if (anim.t >= 1) { anim = null; grow = 1; loop.stop(); stage.redraw(); return; }
      stage.redraw();
    });
    function animate(seconds) {
      if (K.reduced.matches) { anim = null; grow = 1; return; }
      anim = { t: 0, seconds }; grow = 0;
      loop.start();
    }

    function region() {
      const m = mOf(), cls = st.cls, v = M.valueAt(cls, st.d, m), name = CLASS_SENT[cls];
      if (cls === 'toy') return `The three hypotheses live on the six examples of the table, so m is 6 and the vocabulary does not matter. Averaged over all 64 sign vectors their best fit is ${f4(v)}, the exact value computed above. Draw a few rows: on some draws even the best of the three fits the signs badly.`;
      if (cls === 'every') return 'Every labelling can put a 1 under every + sign, so each draw scores its fraction of + signs, and the average is 0.5 at every m. Slide m: it never falls, so no number of messages makes this class safe.';
      const parts = [];
      const v10 = M.valueAt(cls, st.d, 10), q = v10 / v;
      if (m === 10) parts.push(`With only 10 messages, ${name} fits the signs at ${f3(v)} per example${v > 0.5 ? ', more than every labelling’s 0.5, because a score is not capped at 1 the way a 0/1 loss is' : ''}. Ten messages are few enough for one weight vector to line up with most sign patterns.`);
      else {
        const prev = M.M_GRID[st.mi - 1], vp = M.valueAt(cls, st.d, prev), r = m / prev;
        parts.push(`At m = ${num(m)} the fit is ${f4(v)}. From m = ${num(prev)}, ${f1(r)} times more messages, it fell ${f2(vp / v)} times; √${f1(r).replace('.0', '')} = ${f2(Math.sqrt(r))}.`);
        if (m === 2000) {
          const close = Math.abs(q / Math.sqrt(200) - 1) < 0.15;
          parts.push(close
            ? `From 10 to 2,000 messages, 200 times more, it fell ${f1(q)} times, close to √200 ≈ 14.1: the fit falls like 1/√m, while every labelling stays at 0.5.`
            : `From 10 to 2,000 messages, 200 times more, it fell ${f1(q)} times, far more than √200 ≈ 14.1: with 50,000 words most words appear in only one or two of the messages, so no single word can line up with many signs.`);
        }
      }
      if (cls === 'l1-1') parts.push(st.d === 50 ? 'Switch the vocabulary to 50,000 words and watch this class.' : 'With 50,000 words each word appears in very few messages, so the best single word fits little noise. Switch to 50 words to compare.');
      else parts.push(`Switch the vocabulary: the ${cls === 'l2-4' ? 'length-4' : 'length-1'} class hardly moves, because it only sees how long the messages are.`);
      return parts.join(' ');
    }

    function exploreRender() {
      const on = st.predicted, m = mOf();
      host.querySelectorAll('[data-cls]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.cls === st.cls)); b.disabled = !on; });
      host.querySelectorAll('[data-vocab]').forEach(b => { b.setAttribute('aria-pressed', String(Number(b.dataset.vocab) === st.d)); b.disabled = !on || !ballClass(st.cls); });
      $('m').disabled = !on || st.cls === 'toy';
      ['draw', 'draw50', 'pin', 'reset'].forEach(k => { $(k).disabled = !on; });
      $('m').value = String(st.mi); $('m-out').textContent = st.cls === 'toy' ? '6, the table’s examples' : num(m);
      $('key-pin').hidden = !st.pin;
      const v = M.valueAt(st.cls, st.d, m), lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else {
        lines.push(div([`${CLASS_NAMES[st.cls]} · m = ${num(m)}${ballClass(st.cls) ? ` · ${vocabName(st.d)}` : ''}`]));
        lines.push(div([st.cls === 'toy' ? 'exact fit per example, all 64 sign vectors: ' : st.cls === 'every' ? 'fit per example, exactly: ' : `fit per example, averaged over ${M.DRAWS} draws: `, ['span', f4(v), 'changed']]));
        const n = st.draws.length;
        lines.push(div([['span', n ? `your draws: ${n}, mean ${f4(st.draws.reduce((t, d) => t + d, 0) / n)}, last ${f4(st.draws[n - 1])}` : 'your draws: none yet', 'k-measured']]));
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = on ? region() : 'Answer the question above to open the lab. Until then nothing moves.';
      $('compare').hidden = !st.pin;
      if (st.pin) {
        const r = v / st.pin.value;
        $('compare').textContent = `Pinned: ${st.pin.name}: ${f4(st.pin.value)}. Now: ${f4(v)}${Math.abs(r - 1) < 0.005 ? ', the same as the pin.' : `, ${f2(r)} times the pin.`}`;
      }
      canvas.setAttribute('aria-label', on ? `Class ${CLASS_NAMES[st.cls]}, ${num(m)} messages${ballClass(st.cls) ? `, ${vocabName(st.d)}` : ''}: fit per example ${f4(v)}. ${st.rows.length ? `Last draw fit ${f4(st.rows[0].value)}.` : 'No draws yet.'}` : 'The random-signs lab, waiting for your prediction.');
    }

    function draw(n) {
      const m = mOf();
      for (let t = 0; t < n; t++) {
        const signs = Array.from({ length: m }, () => (Math.random() < 0.5 ? -1 : 1));
        const f = M.fit(st.cls, st.d, m, signs);
        st.draws.push(f.value);
        if (n - t <= ROWS) st.rows.unshift({ signs, a: f.contrib.map((c, i) => c * signs[i]), value: f.value });
      }
      st.rows = st.rows.slice(0, ROWS);
      render(); animate(0.6);
    }

    function changed() { anim = null; grow = 1; st.draws = []; st.rows = []; render(); }

    function verdict(c, norm, B, m) {
      const w = M.winner(c), cert = M.certificate(c, norm, B, m);
      if (norm === w.norm && B === w.B) {
        if (cert.total > M.TARGET) return 'few';
        if (m > w.top) return 'wasteful';
        return 'ok';
      }
      if (cert.ramp >= M.TARGET) return 'small';
      if (norm !== w.norm) return norm === 'l1' ? 'norm-l1' : 'norm-l2';
      return B > w.B ? 'large' : 'smallfit';
    }

    function caseText() {
      const c = M.CASES[st.k], R = Math.sqrt(c.words);
      return `${st.k ? `Another filter: ${c.name}` : 'The certificate for the main filter'}. Messages have at most ${c.words} distinct words, so ‖x‖₂ ≤ ${fR(R)} and ‖x‖∞ ≤ 1, over 50,000 words. The bars are each class’s training ramp risk, measured at the full 50,000 labels. Certify a 0-1 true risk of at most 0.15 with 95% confidence, δ split over the eight classes, and buy the fewest labels that reach it (within 2%). Three certificates per filter.`;
    }

    function fixWhy(p) {
      if (!st.predicted) return 'Answer the question above to open the controls.';
      if (!p) return 'Choose a norm, a budget and the number of labels, then issue the certificate. Each filter gets three certificates, and the numbers appear only once one is issued, so work it out from the theorem first.';
      const c = M.CASES[st.k], t = p.cert, R = Math.sqrt(c.words), at50 = M.certificate(c, p.norm, p.B, M.BUDGET);
      const sum = `ramp ${f3(t.ramp)} + complexity ${f4(t.complexity)} + confidence ${f4(t.confidence)} = ${fT(t.total)}`;
      const text = {
        small: `The class cannot fit the mail: training ramp risk ${f3(t.ramp)} alone is at or above the 0.15 target, whatever the labels.`,
        large: `Training risk ${f3(t.ramp)} is small, but the complexity term ${f4(t.complexity)} dominates: the class can fit too much noise. Even at 50,000 labels its certificate is ${f4(at50.total)}.`,
        smallfit: `This budget fits the mail at training ramp risk ${f3(t.ramp)}, which leaves ${f3(M.TARGET - t.ramp)} for the other two terms, and even at 50,000 labels they take ${f4(at50.complexity + at50.confidence)}: its certificate is ${f4(at50.total)}.`,
        'norm-l1': `With ${c.words}-word messages the ℓ1 term pays √(2 log(2d)) = ${f2(M.L1_UNIT)} per unit of B against the Euclidean radius ${fR(R)}, ${M.L1_UNIT < R ? 'a small saving' : 'more, not less'}, and an ℓ1 budget, a stronger demand on the weights, fits the mail no better than the Euclidean budget of the same size (ramp risk ${f3(t.ramp)} here, ${f3(M.rampOf(c, 'l2', p.B))} for the Euclidean B = ${p.B}). At 50,000 labels this class certifies ${f4(at50.total)}.`,
        'norm-l2': `On ${c.words}-word messages the Euclidean term pays the radius R = ${fR(R)} per unit of B, ${f1(R / M.L1_UNIT)} times the ℓ1 price √(2 log(2d)) = ${f2(M.L1_UNIT)}. Long messages make every Euclidean budget expensive: at 50,000 labels this class certifies ${f4(at50.total)}.`,
        few: `At m = ${num(p.m)} the certificate is ${fT(t.total)}, above 0.15: the complexity and confidence terms shrink like 1/√m.`,
        wasteful: `Certified at ${f4(t.total)}, under 0.15. But the users label by hand, and this certificate has ${f4(M.TARGET - t.total)} to spare: issue it with the fewest labels that reach the target, within 2%.`,
        ok: `Certified: ${sum}, at most 0.15 with ${num(p.m)} labels.`,
      }[p.kind];
      if (p.kind === 'ok') return text;
      return `${text} ${st.out ? `That was certificate ${M.TRIES} of ${M.TRIES}: press Try a new filter.` : `Certificate ${st.tries.length} of ${M.TRIES}.`}`;
    }

    function fixRender() {
      const on = st.predicted, closed = st.done || st.out, c = M.CASES[st.k];
      $('task-text').textContent = caseText();
      $('streak').textContent = `${st.k ? c.name : 'the main filter'} · certificate ${Math.min(st.tries.length + (closed ? 0 : 1), M.TRIES)} of ${M.TRIES} · target 0.15 · at most 50,000 labels`;
      host.querySelectorAll('[data-norm]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.norm === st.norm)); b.disabled = !on || closed; });
      host.querySelectorAll('[data-budget]').forEach(b => { b.setAttribute('aria-pressed', String(Number(b.dataset.budget) === st.B)); b.disabled = !on || closed; });
      $('labels').value = String(st.m); $('labels-num').value = String(st.m);
      $('labels').disabled = $('labels-num').disabled = !on || closed;
      $('check').disabled = !on || closed;
      $('retry').hidden = !(st.out && !st.done);
      $('another').hidden = !(st.solved && closed);
      const p = st.last && st.last.norm === st.norm && st.last.B === st.B && st.last.m === st.m ? st.last : null, lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else {
        lines.push(div([`${NORM_NAMES[st.norm]} budget B = ${st.B} · m = ${num(st.m)} · training ramp risk ${f3(M.rampOf(c, st.norm, st.B))}, measured at the full budget`]));
        if (p) {
          const t = p.cert, pass = t.total <= M.TARGET;
          lines.push(div([`ramp ${f3(t.ramp)} + complexity ${f4(t.complexity)} + confidence ${f4(t.confidence)} = `, ['span', fT(t.total), pass ? 'k-pass' : 'changed'], pass ? ', at most 0.15' : ', above 0.15']));
        } else lines.push(div([['span', 'not issued yet', 'k-measured']]));
        lines.push(div([['span', `VC route at m = ${num(st.m)}: ${f1(M.vcRoute(st.m))}, which certifies nothing`, 'k-measured']]));
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = fixWhy(p);
      $('win').hidden = !st.solved;
      if (st.solved && $('win').dataset.done !== String(st.ledger.length)) {
        $('win').dataset.done = String(st.ledger.length);
        const e = st.ledger[st.ledger.length - 1], cc = M.CASES[e.k], w = M.winner(cc), ol = $('win-list');
        ol.replaceChildren();
        [['Class: the ', `${NORM_NAMES[e.norm]} budget B = ${e.B}`, ', chosen from the menu of eight with δ/8 each'],
          ['Certificate: ramp ', `${f3(e.cert.ramp)} + ${f4(e.cert.complexity)} + ${f4(e.cert.confidence)} = ${fT(e.cert.total)}`, ''],
          ['Labels: ', num(e.m), `, within 2% of the fewest this class needs, ${num(w.fewest)}`],
        ].forEach(([a, b, z]) => { const li = document.createElement('li'); rich(li, [a, ['b', b], z]); ol.append(li); });
        countDown($('win-now'), M.vcRoute(e.m), e.cert.complexity + e.cert.confidence);
        $('win-story').textContent = `Operations signs it: for every weight vector with ${e.norm === 'l2' ? 'Euclidean length' : 'ℓ1 norm'} at most ${e.B} that the team might ship from ${cc.name}, true 0-1 risk is at most its training ramp risk plus ${f4(e.cert.complexity + e.cert.confidence)}, with 95% confidence, from ${num(e.m)} labels. The VC route promised a gap of ${f1(M.vcRoute(e.m))} at the same labels, and the users are spared ${num(M.BUDGET - e.m)} of the 50,000 labels.`;
      }
      canvas.setAttribute('aria-label', `${c.name}: training ramp risks of the eight classes against the 0.15 target. Your choice: ${NORM_NAMES[st.norm]} budget B = ${st.B} at ${num(st.m)} labels.${p ? ` Issued certificate ${f4(p.cert.total)}.` : ''}`);
    }

    function countDown(el, from, to) {
      if (K.reduced.matches) { el.textContent = f4(to); return; }
      const t0 = performance.now(), span = 1400;
      const step = t => { const u = Math.min(1, (t - t0) / span); const x = from + (to - from) * ease(u); el.textContent = x > 1 ? f1(x) : f4(x); if (u < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }

    function check() {
      if (!st.predicted || st.done || st.out) return;
      const c = M.CASES[st.k], cert = M.certificate(c, st.norm, st.B, st.m);
      const p = { norm: st.norm, B: st.B, m: st.m, cert, kind: verdict(c, st.norm, st.B, st.m) };
      st.tries.push(p); st.last = p; st.tried[`${p.norm}:${p.B}`] = p;
      if (p.kind === 'ok') {
        st.done = true;
        st.ledger.push({ ...p, k: st.k });
        if (!st.solved) { st.solved = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' })); }
      } else if (st.tries.length >= M.TRIES) st.out = true;
      render();
      (st.done ? $('another') : st.out ? $('retry') : $('check')).focus();
    }

    function goCase(k) {
      Object.assign(st, fresh2(k));
      render();
      host.querySelector('[data-norm]').focus();
    }

    function render() { if (explore) exploreRender(); else fixRender(); stage.resize(); }

    function buttons(group, items, attr, onPick) {
      items.forEach(([v, t]) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.dataset[attr] = v;
        b.addEventListener('click', () => onPick(v));
        $(group).append(b);
      });
    }

    if (explore) {
      ['task', 'fix-controls', 'another', 'retry', 'win', 'key-fix'].forEach(k => { $(k).hidden = true; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. Take the class of all weight vectors of length at most 1, over 50,000 words, and 400 messages of 5 to 25 words. About how well can it fit random signs, per example?',
        options: [['0.02', 'About 0.02'], ['0.2', 'About 0.2'], ['0.5', 'About 0.5'], ['1', 'About 1']],
        right: '0.2',
        hints: {
          '0.02': 'Your 0.02 asks the noise to cancel almost completely. A weight vector of length 1 can point wherever the 400 signed messages push it: how long is a sum of 400 random ±1 steps, compared with 400?',
          '0.5': 'Your 0.5 is what the class of every labelling scores, and that class can follow any signs. A single weight vector of length 1 has to score all 400 messages at once: can it follow every sign that well?',
          1: 'Your 1 asks for a signed score of 1 on every message, on average. A message of 16 words has length 4, and one weight vector of length 1 is pulled in random directions by 400 of them: can each get a full point?',
        },
        explain: `On these 400 messages over 50,000 words, ${M.DRAWS} sign draws give ${f4(M.proseRun().l2[50000])} per example. The best weight vector of length 1 points along the signed sum of the messages, and a sum of 400 random signs grows like √400 = 20, not like 400. Now draw signs yourself, try the other classes, slide m and switch the vocabulary.`,
        onSolved: () => {
          st.predicted = true; draw(ROWS);
          document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' }));
        },
        focusAfter: () => $('draw'),
      });
      buttons('classes', CLASS_BUTTONS, 'cls', v => { if (v === st.cls) return; st.cls = v; changed(); });
      buttons('vocabs', [['50', '50 words'], ['50000', '50,000 words']], 'vocab', v => { if (Number(v) === st.d) return; st.d = Number(v); changed(); });
      $('m').addEventListener('input', () => { st.mi = Number($('m').value); changed(); });
      $('draw').addEventListener('click', () => draw(1));
      $('draw50').addEventListener('click', () => draw(50));
      $('pin').addEventListener('click', () => {
        const m = mOf();
        st.pin = { name: `${CLASS_NAMES[st.cls]}, m = ${num(m)}${ballClass(st.cls) ? `, ${vocabName(st.d)}` : ''}`, value: M.valueAt(st.cls, st.d, m), points: pointsOf(st.cls, st.d) };
        render();
      });
      $('reset').addEventListener('click', () => { Object.assign(st, fresh1(), { pin: null }); render(); $('reset').focus(); });
    } else {
      ['explore-controls', 'pin', 'jump', 'reset', 'key-explore'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls', 'key-fix'].forEach(k => { $(k).hidden = false; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const pred = M.certificate(M.CASES[0], 'l2', 4, M.BUDGET);
      K.ask(q, {
        question: 'One prediction before the first certificate. You take the Euclidean budget with the smallest training risk among the sensible ones, B = 4, at the full 50,000 labels. Does the certificate reach 0.15?',
        options: [['easily', 'Yes, easily'], ['barely', 'Yes, barely'], ['no', 'No']],
        right: 'no',
        hints: {
          easily: 'Your “easily” leans on the training ramp risk, 0.008. The certificate adds a complexity term 2BR/√m with B = 4 and R = 5: work that term out at 50,000 labels before you decide.',
          barely: 'Your “barely” puts the sum just under 0.15. Add the three terms: training ramp risk 0.008, the complexity term 2BR/√m with B = 4 and R = 5, and the confidence term with δ/8. Where does the sum land?',
        },
        explain: `The certificate is ${f4(pred.total)}: training ramp risk ${f3(pred.ramp)}, complexity term 2 · 4 · 5/√50,000 = ${f4(pred.complexity)}, confidence term ${f4(pred.confidence)}. The best fit pays for its budget. Now find the class that does certify, and the fewest labels it needs.`,
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => host.querySelector('[data-norm]'),
      });
      const pick = (key, v) => { if (st.done || st.out) return; st[key] = v; render(); };
      buttons('norms', [['l2', 'Euclidean'], ['l1', 'ℓ1']], 'norm', v => pick('norm', v));
      buttons('budgets', M.BS.map(B => [String(B), String(B)]), 'budget', v => pick('B', Number(v)));
      const setM = raw => {
        if (st.done || st.out) return;
        const v = Math.round(clamp(Number(raw) || M.M_MIN, M.M_MIN, M.BUDGET) / M.M_STEP) * M.M_STEP;
        st.m = v; render();
      };
      $('labels').addEventListener('input', () => setM($('labels').value));
      $('labels-num').addEventListener('change', () => setM($('labels-num').value));
      $('check').addEventListener('click', check);
      $('retry').addEventListener('click', () => goCase((st.k + 1) % M.CASES.length));
      $('another').addEventListener('click', () => goCase((st.k + 1) % M.CASES.length));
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
