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
  const CLASS_NAMES = { 'l2-1': 'length at most 1', 'l2-4': 'length at most 4', 'l1-1': 'absolute weights summing to at most 1', every: 'every labelling' };
  const CLASS_BUTTONS = [['l2-1', 'Length ≤ 1'], ['l2-4', 'Length ≤ 4'], ['l1-1', 'Σ|wⱼ| ≤ 1'], ['every', 'Every labelling']];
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
    const cw = s.w < 560 ? 6 : 8, right = s.w < 560 ? 94 : 108;
    const cells = Math.max(1, Math.min(v.m, Math.floor((box.w - 16 - right) / cw)));
    const title = v.m <= cells ? `the ${v.m} coins of each flip, newest on top` : `first ${cells} of ${num(v.m)} coins of each flip, newest on top`;
    label(s, title, box.x + 8, box.y + 12, { color: s.c.soft, font: 'ui' });
    const rowH = (box.h - 22) / ROWS, x0 = box.x + 8;
    if (!v.rows.length) {
      label(s, 'press Flip the coins', box.x + box.w / 2, box.y + 22 + rowH * 1.6, { color: s.c.soft, align: 'center', font: 'ui' });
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
    label(s, s.w < 560 ? 'fit per message against m (log scales)' : 'fit per message against the number of messages m, both on log scales', box.x + 8, box.y + 12, { color: s.c.soft, font: 'ui' });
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
    s.pen.line([[P.x, Y(1)], [P.x + P.w, Y(1)]], s.c.soft, 1.5, [1.5, 3]);
    if (v.cls !== 'every') label(s, 'every labelling 1', P.x + P.w - 4, Y(1) - 6, { color: s.c.soft, plate: true, align: 'right' });
    const series = pts => pts.map(([m, y]) => [X(m), Y(y)]);
    const cp = series(v.points);
    if (v.cls !== 'every') {
      if (cp.length > 1) s.pen.line(cp, s.c.ink, 2);
      cp.forEach(([x, y]) => s.pen.dot(x, y, 3, s.c.ink));
    } else s.pen.line([[P.x, Y(1)], [P.x + P.w, Y(1)]], s.c.ink, 2);
    const xm = X(v.m);
    s.pen.line([[xm, P.y - 4], [xm, P.y + P.h]], s.c.input, 2);
    label(s, `m = ${num(v.m)}`, xm, P.y - 8, { color: s.c.input, align: xm > P.x + P.w * 0.8 ? 'right' : 'center', plate: true });
    v.draws.slice(-200).forEach((d, i) => s.pen.dot(xm + ((i * 37) % 11) - 5, Y(d), 2, s.c.soft, 0.6));
    const flip = xm > P.x + P.w * 0.6, yv = Y(v.value);
    label(s, `${v.cls === 'every' ? 'exact' : 'class'} ${f4(v.value)}`, xm + (flip ? -10 : 10), yv < P.y + 24 ? yv + 18 : yv - 8, { color: s.c.ink, align: flip ? 'right' : 'left', plate: true });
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

  function coinLab() {
    const host = document.getElementById('lab-coin');
    const $ = k => host.querySelector(`[data-k="${k}"]`);
    const MAIL = ['“Free prize!!”', '“Lunch at 12?”', '“Invoice 88”'];
    const FLIPS = [[1, 1, -1], [-1, 1, -1], [1, 1, 1], [-1, -1, -1], [1, -1, -1], [-1, -1, 1], [1, -1, 1], [-1, 1, 1]];
    const word = v => (v > 0 ? 'junk' : 'keep');
    const match = (sig, ans) => sig.reduce((t, s, i) => t + s * ans[i], 0);
    const third = k => ({ 3: '1', 1: '1/3', '-1': '−1/3', '-3': '−1' })[k];
    const BY_HAND = { small: 3, big: 2 };
    const fresh = () => ({ round: 'small', done: { small: [], big: [] }, ans: [1, 1, 1], note: '', started: false });
    let st = fresh();

    const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
    const button = (text, fn, cls) => { const b = el('button', text, cls); b.type = 'button'; b.addEventListener('click', fn); return b; };
    const bestSmall = sig => { const s = match(sig, [1, 1, 1]); return s > 0 ? { ans: [1, 1, 1], k: s } : { ans: [-1, -1, -1], k: -s }; };
    const bestOf = (round, sig) => (round === 'small' ? bestSmall(sig) : { ans: sig.slice(), k: 3 });
    const total = round => st.done[round].reduce((t, r) => t + r.k, 0);
    const avgText = round => { const v = total(round) / 24; return v === 0.5 ? '0.5' : '1'; };

    const wrong = n => (FLIPS[n] || FLIPS[0]).map(v => -v);

    function record(round) {
      const sig = FLIPS[st.done[round].length];
      st.done[round].push({ sig, ...bestOf(round, sig) });
      st.ans = wrong(st.done.big.length);
    }

    function pickSmall(v) {
      const sig = FLIPS[st.done.small.length], mine = match(sig, [v, v, v]), best = bestSmall(sig);
      st.started = true;
      if (mine < best.k) {
        st.note = `“Everything is ${word(v)}” matches ${third(mine)} here. The class is allowed to pick again after seeing the coins: try the other filter.`;
        render(); $('picks').querySelector(`[data-pick="${-v}"]`).focus(); return;
      }
      st.note = `Last flip: “Everything is ${word(v)}” matched ${third(mine)}, the best these two can do there.`;
      record('small'); render(); focusFirst();
    }

    function flipAnswer(i) {
      st.ans[i] = -st.ans[i];
      const sig = FLIPS[st.done.big.length], k = match(sig, st.ans);
      if (k === 3) {
        st.note = 'Last flip: all three agreed with the coins, match 1. This class has that filter, so it takes it.';
        record('big'); render(); focusFirst(); return;
      }
      st.note = '';
      render(); $('mail').querySelectorAll('button')[i].focus();
    }

    function focusFirst() {
      const b = $('next').hidden ? (st.round === 'small' ? $('picks').querySelector('button') : $('mail').querySelector('button')) : $('next');
      if (b) b.focus();
    }

    function next() {
      const round = st.round;
      if (st.done[round].length < FLIPS.length) {
        while (st.done[round].length < FLIPS.length) record(round);
        st.note = '';
        render(); focusFirst();
      } else if (round === 'small') {
        st.round = 'big'; st.note = ''; st.ans = wrong(0);
        render(); focusFirst();
      }
    }

    function render() {
      const round = st.round, done = st.done[round], n = done.length, full = n === FLIPS.length;
      const over = full && round === 'big';
      $('ask').textContent = over ? 'Both classes have sat the exam, on all eight flips.'
        : full ? `The two filters have faced all 8 flips. Their eight best matches add up to ${total('small') / 3}, an average of ${avgText('small')}.`
          : round === 'small'
            ? `Flip ${n + 1} of 8. The coins have relabelled three messages. Your class has two filters. Which one agrees with more of the coins?`
            : `Flip ${n + 1} of 8, huge class: it holds a filter for every possible set of verdicts. It starts out wrong about everything: press verdicts until the match is as high as it goes.`;
      $('mail').hidden = full;
      $('mail').replaceChildren();
      if (!full) {
        FLIPS[n].forEach((s, i) => {
          const d = el('div', undefined, 'coin-msg');
          d.append(el('span', MAIL[i]), el('span', `coin: ${word(s)}`, 'coin-face'));
          if (round === 'big') {
            const b = button(`filter says ${word(st.ans[i])}`, () => flipAnswer(i));
            d.append(b);
          }
          $('mail').append(d);
        });
      }
      $('picks').hidden = full || round !== 'small';
      $('picks').replaceChildren();
      if (!full && round === 'small') {
        [1, -1].forEach(v => { const b = button(`Everything is ${word(v)}`, () => pickSmall(v)); b.dataset.pick = String(v); $('picks').append(b); });
      }
      let say = st.note;
      if (!full && round === 'big') {
        const k = match(FLIPS[n], st.ans);
        say = `${say ? `${say} ` : ''}This flip so far: match ${third(k)}.`;
      }
      if (over) say = `The two filters averaged 0.5. Every possible filter averaged 1: it matched pure noise, every single time. Keep those two numbers.`;
      $('say').textContent = say;

      $('table').hidden = !st.started;
      if (st.started) {
        const t = el('table', undefined, 'coin-table'), head = el('tr');
        ['coins', 'two filters', 'every filter'].forEach(h => head.append(el('th', h)));
        t.append(head);
        for (let i = 0; i < Math.max(st.done.small.length, st.done.big.length); i++) {
          const tr = el('tr');
          tr.append(el('td', FLIPS[i].map(word).join(' ')));
          ['small', 'big'].forEach(r => tr.append(el('td', st.done[r][i] ? third(st.done[r][i].k) : '')));
          t.append(tr);
        }
        if (st.done.small.length === 8) {
          const tr = el('tr', undefined, 'coin-sum');
          tr.append(el('td', 'average'), el('td', '0.5'), el('td', st.done.big.length === 8 ? '1' : ''));
          t.append(tr);
        }
        $('table').replaceChildren(t);
      }

      const more = !full && n >= BY_HAND[round];
      $('next').hidden = !(more || (full && round === 'small'));
      $('next').textContent = more ? `Do the other ${8 - n} flips for me` : 'Now try the huge class';
      $('reset').hidden = !st.started;
    }

    $('next').addEventListener('click', next);
    $('reset').addEventListener('click', () => { st = fresh(); render(); $('picks').querySelector('button').focus(); });
    render();
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('rad-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const fresh1 = () => ({ cls: 'l2-1', d: 50000, mi: 5, draws: [], rows: [] });
    const fresh2 = k => ({ k, norm: M.DEFAULT.norm, B: M.DEFAULT.B, m: M.BUDGET, tries: [], last: null, done: false, tried: {} });
    const st = explore ? { predicted: false, ...fresh1() } : { predicted: false, solved: false, streak: 0, ledger: [], seen: new Set(), ...fresh2(0) };
    const used = () => !st.solved && st.seen.size === M.CASES.length;
    let grow = 1, anim = null;
    const mOf = () => M.M_GRID[st.mi];
    const ballClass = cls => cls === 'l2-1' || cls === 'l2-4' || cls === 'l1-1';
    const pointsOf = (cls, d) => (cls === 'every' ? [[6, 1], [2000, 1]] : M.M_GRID.map(m => [m, M.valueAt(cls, d, m)]));

    const stage = K.stage(canvas, s => {
      if (explore) {
        const wh = Math.round(s.h * 0.42), top = { x: 0, y: 4, w: s.w, h: wh }, bottom = { x: 0, y: wh + 10, w: s.w, h: s.h - wh - 10 };
        drawWeave(s, top, { m: mOf(), rows: st.rows, grow: anim ? grow : 1, on: st.predicted });
        drawCurve(s, bottom, { cls: st.cls, m: mOf(), value: M.valueAt(st.cls, st.d, mOf()), points: pointsOf(st.cls, st.d), draws: st.draws });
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
      if (cls === 'every') return 'Every labelling has a filter for every set of verdicts, so it agrees with every coin: each flip scores 1, at every m. Slide m: it never falls, so no number of messages makes this class safe.';
      const parts = [];
      const v10 = M.valueAt(cls, st.d, 10), q = v10 / v;
      if (m === 10) {
        if (cls === 'l1-1') parts.push(`With only 10 messages the fit is ${f3(v)}. This class bets everything on one word, so it can follow only the coins on messages that share that word.`);
        else {
          parts.push(`With only 10 messages, ${name} fits the signs at ${f3(v)} per message${v > 1 ? ', more than 1, because a score isn’t capped at 1 the way a verdict is' : ''}.`);
          const S = M.pool(st.d).slice(0, 10), words = S.reduce((t, x) => t + x.length, 0);
          if (new Set(S.flat()).size === words) parts.push('These ten messages share no words, so the signed sum is equally long whatever the signs: every flip gives the same number.');
        }
      } else {
        const prev = M.M_GRID[st.mi - 1], vp = M.valueAt(cls, st.d, prev), r = m / prev;
        parts.push(`At m = ${num(m)} the fit is ${f4(v)}. From m = ${num(prev)}, ${f1(r)} times more messages, it fell ${f2(vp / v)} times; √${f1(r).replace('.0', '')} = ${f2(Math.sqrt(r))}.`);
        if (m === 2000) {
          const close = Math.abs(q / Math.sqrt(200) - 1) < 0.15;
          parts.push(close
            ? `From 10 to 2,000 messages, 200 times more, it fell ${f1(q)} times, close to √200 ≈ 14.1: the fit falls like 1/√m, while every labelling stays at 1.`
            : `From 10 to 2,000 messages, 200 times more, it fell ${f1(q)} times, far more than √200 ≈ 14.1: with 50,000 words most words appear in only a few of the messages, so no single word can line up with many signs.`);
        }
      }
      if (cls === 'l1-1') parts.push(st.d === 50 ? 'With 50 words, one word sits in many messages, and betting on it pays more than with 50,000.' : 'With 50,000 words each word appears in very few messages, so the best single word follows few coins.');
      else parts.push('The fit is much the same with 50 words and with 50,000: the squared length of the signed sum averages to the messages’ squared lengths, whatever the words.');
      return parts.join(' ');
    }

    function exploreRender() {
      const on = st.predicted, m = mOf();
      veil(on);
      host.querySelectorAll('[data-cls]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cls === st.cls)));
      host.querySelectorAll('[data-vocab]').forEach(b => { b.setAttribute('aria-pressed', String(Number(b.dataset.vocab) === st.d)); b.disabled = !ballClass(st.cls); });
      $('m').disabled = false;
      $('m').value = String(st.mi); $('m-out').textContent = num(m);
      if (!on) return;
      const v = M.valueAt(st.cls, st.d, m), lines = [];
      lines.push(div([`${CLASS_NAMES[st.cls]} · m = ${num(m)}${ballClass(st.cls) ? ` · ${vocabName(st.d)}` : ''}`]));
      lines.push(div([st.cls === 'every' ? 'fit per message, exactly: ' : `fit per message, averaged over ${M.DRAWS} flips: `, ['span', f4(v), 'changed']]));
      const n = st.draws.length;
      lines.push(div([['span', n ? `your flips: ${n}, mean ${f4(st.draws.reduce((t, d) => t + d, 0) / n)}, last ${f4(st.draws[n - 1])}` : 'your flips: none yet', 'k-measured']]));
      $('result').replaceChildren(...lines);
      $('why').textContent = region();
      canvas.setAttribute('aria-label', `Class ${CLASS_NAMES[st.cls]}, ${num(m)} messages${ballClass(st.cls) ? `, ${vocabName(st.d)}` : ''}: fit per message ${f4(v)}. ${st.rows.length ? `Last flip fit ${f4(st.rows[0].value)}.` : 'No flips yet.'}`);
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

    function verdict(c, norm, B) {
      const w = M.winner(c), cert = M.certificate(c, norm, B, M.BUDGET);
      if (norm === w.norm && B === w.B) return 'ok';
      if (cert.ramp >= M.TARGET) return 'small';
      if (norm !== w.norm) return norm === 'l1' ? 'norm-l1' : 'norm-l2';
      return B > w.B ? 'large' : 'smallfit';
    }

    function caseText() {
      const c = M.CASES[st.k], R = Math.sqrt(c.words);
      return `${st.k ? `Another filter: ${c.name}` : 'The main filter'}. Messages have at most ${c.words} distinct words out of 50,000, so ‖x‖₂ ≤ ${fR(R)} and ‖x‖∞ ≤ 1. The bars are each class’s training ramp risk on your 50,000 labels. Find a class certified at 0.15 or less, with 95% confidence, δ split over all eight. Only the very first certificate you ever issue for a filter counts, and two counted passes in a row ship. Coming back to a filter doesn’t give you a new first one.`;
    }

    function fixWhy(p) {
      if (!p) return 'Pick a norm and a budget, then issue the certificate. Work out the terms first: complexity 2B‖x‖₂/√m for a Euclidean budget, 2B‖x‖∞·√(2 log(2·50,000))/√m for an ℓ1 budget, and confidence √(2 log(16/δ)/m), with m = 50,000 and δ = 0.05.';
      const c = M.CASES[st.k], t = p.cert, R = Math.sqrt(c.words);
      const sum = `ramp ${f3(t.ramp)} + complexity ${f4(t.complexity)} + confidence ${f4(t.confidence)} = ${fT(t.total)}`;
      const text = {
        small: `This class can’t fit the mail: its training ramp risk ${f3(t.ramp)} is already at or above the 0.15 target, before anything is added.`,
        large: `Training risk ${f3(t.ramp)} is small, but the complexity term ${f4(t.complexity)} is the big part: a budget this large pays for following noise.`,
        smallfit: `This budget fits the mail only to training ramp risk ${f3(t.ramp)}, which leaves ${f3(M.TARGET - t.ramp)} for the other two terms, and they take ${f4(t.complexity + t.confidence)}.`,
        'norm-l1': `On messages of up to ${c.words} words, the ℓ1 term pays √(2 log(2d)) = ${f2(M.L1_UNIT)} per unit of B, ${M.L1_UNIT < R ? 'hardly less than' : 'more than'} the Euclidean radius ${fR(R)}, and an ℓ1 budget, a stronger demand on the weights, fits no better than the Euclidean budget of the same size (ramp risk ${f3(t.ramp)} here, ${f3(M.rampOf(c, 'l2', p.B))} there).`,
        'norm-l2': `On messages of up to ${c.words} words the Euclidean term pays the radius ${fR(R)} per unit of B, ${f1(R / M.L1_UNIT)} times the ℓ1 price √(2 log(2d)) = ${f2(M.L1_UNIT)}.`,
        ok: `Certified: ${sum}, at most 0.15.`,
      }[p.kind];
      const out = used() ? ' You’ve now had your first certificate on all five filters without two passes in a row. Reload the page for a fresh run.' : '';
      if (p.kind === 'ok') {
        if (p.won) return `${text} That’s two first tries in a row.`;
        if (st.solved) return text;
        if (!p.counted) return `${text} It wasn’t your first certificate for this filter, so it doesn’t count.${out}`;
        const promise = st.k === 0 ? ` Operations has its sentence for the main filter: for every weight vector in this class, true risk at most training ramp risk plus ${f4(t.complexity + t.confidence)}, with 95% confidence.` : '';
        return `${text}${promise} First try: 1 of 2.${out || ' Now show it wasn’t luck on another filter.'}`;
      }
      if (st.solved) return text;
      return `${text}${p.counted ? ' That was your first certificate for this filter, so the run is at 0.' : ''}${out || ' Keep looking here, or move to the next filter.'}`;
    }

    function fixRender() {
      const on = st.predicted, c = M.CASES[st.k];
      veil(on);
      if (!on) return;
      $('task-text').textContent = caseText();
      $('ask').hidden = st.k > 0 || st.seen.size > 0;
      $('streak').textContent = st.solved ? 'first tries in a row: 2 of 2' : `first tries in a row: ${st.streak} of 2 · filters not yet tried: ${M.CASES.length - st.seen.size} of ${M.CASES.length}${st.seen.has(st.k) && !st.tries.length ? ' · you’ve had your first try on this one' : ''}`;
      host.querySelectorAll('[data-norm]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.norm === st.norm)); b.disabled = st.done; });
      host.querySelectorAll('[data-budget]').forEach(b => { b.setAttribute('aria-pressed', String(Number(b.dataset.budget) === st.B)); b.disabled = st.done; });
      $('check').disabled = st.done;
      $('retry').hidden = !(st.tries.length && !st.done && !st.solved) && !(st.seen.has(st.k) && !st.tries.length);
      $('another').hidden = !(st.done || (st.solved && st.tries.length));
      $('another').textContent = st.solved ? 'Try another' : 'Next filter';
      const p = st.last && st.last.norm === st.norm && st.last.B === st.B ? st.last : null, lines = [];
      lines.push(div([`${NORM_NAMES[st.norm]} budget B = ${st.B} · m = ${num(M.BUDGET)} · training ramp risk ${f3(M.rampOf(c, st.norm, st.B))}`]));
      if (p) {
        const t = p.cert, pass = t.total <= M.TARGET;
        lines.push(div([`ramp ${f3(t.ramp)} + complexity ${f4(t.complexity)} + confidence ${f4(t.confidence)} = `, ['span', fT(t.total), pass ? 'k-pass' : 'changed'], pass ? ', at most 0.15' : ', above 0.15']));
      } else lines.push(div([['span', 'not issued yet', 'k-measured']]));
      lines.push(div([['span', `VC route on the same labels: ${f1(M.vcRoute(M.BUDGET))} to add`, 'k-measured']]));
      $('result').replaceChildren(...lines);
      $('why').textContent = fixWhy(p);
      $('win').hidden = !st.solved;
      if (st.solved && $('win').dataset.done !== String(st.ledger.length)) {
        $('win').dataset.done = String(st.ledger.length);
        const pair = st.ledger.slice(-2), e = pair.find(q => q.k === 0) || pair[1], cc = M.CASES[e.k], ol = $('win-list');
        ol.replaceChildren();
        pair.forEach(q => {
          const li = document.createElement('li');
          rich(li, [`${M.CASES[q.k].name}: `, ['b', `${NORM_NAMES[q.norm]} budget B = ${q.B}`], ', certificate ', ['b', `${f3(q.cert.ramp)} + ${f4(q.cert.complexity)} + ${f4(q.cert.confidence)} = ${fT(q.cert.total)}`]]);
          ol.append(li);
        });
        countDown($('win-now'), M.vcRoute(M.BUDGET), e.cert.complexity + e.cert.confidence);
        $('win-story').textContent = `Operations signs it: for every weight vector with ${e.norm === 'l2' ? 'Euclidean length' : 'ℓ1 norm'} at most ${e.B} that the team might ship from ${cc.name}, true 0-1 risk is at most its training ramp risk plus ${f4(e.cert.complexity + e.cert.confidence)}, with 95% confidence. The VC route asked you to add ${f1(M.vcRoute(M.BUDGET))} on the same labels.`;
      }
      canvas.setAttribute('aria-label', `${c.name}: training ramp risks of the eight classes against the 0.15 target. Your choice: ${NORM_NAMES[st.norm]} budget B = ${st.B}.${p ? ` Issued certificate ${f4(p.cert.total)}.` : ''}`);
    }

    function countDown(el, from, to) {
      if (K.reduced.matches) { el.textContent = f4(to); return; }
      const t0 = performance.now(), span = 1400;
      const step = t => { const u = Math.min(1, (t - t0) / span); const x = from + (to - from) * ease(u); el.textContent = x > 1 ? f1(x) : f4(x); if (u < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }

    function check() {
      if (!st.predicted || st.done) return;
      const c = M.CASES[st.k], cert = M.certificate(c, st.norm, st.B, M.BUDGET);
      const p = { norm: st.norm, B: st.B, cert, kind: verdict(c, st.norm, st.B) };
      p.counted = !st.solved && !st.seen.has(st.k);
      st.seen.add(st.k);
      st.tries.push(p); st.last = p; st.tried[`${p.norm}:${p.B}`] = p;
      if (p.counted) st.streak = p.kind === 'ok' ? st.streak + 1 : 0;
      if (p.kind === 'ok') {
        st.done = true;
        if (p.counted) {
          if (st.streak === 1) st.ledger.length = 0;
          st.ledger.push({ ...p, k: st.k });
          if (st.streak >= 2) { p.won = true; st.solved = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' })); }
        }
      }
      render();
      (st.done ? $('another') : $('check')).focus();
    }

    function goCase(k) {
      Object.assign(st, fresh2(k));
      render();
      host.querySelector('[data-norm]').focus();
    }

    function veil(on) {
      const mine = explore ? ['explore-controls', 'more-controls', 'key-explore'] : ['task', 'fix-controls', 'key-fix'];
      [...mine, 'stage'].forEach(k => { $(k).hidden = !on; });
      $('readout').hidden = !on; $('foot').hidden = !on;
      if (explore) $('jump').hidden = !on;
    }

    function render() { if (explore) exploreRender(); else fixRender(); if (st.predicted) stage.resize(); }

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
        question: 'Every weight vector of length at most 1, over 50,000 words, and 400 messages of 5 to 25 words. About how well can this class follow coin flips, per message?',
        options: [['0.02', 'About 0.02'], ['0.2', 'About 0.2'], ['0.5', 'About 0.5'], ['1', 'About 1']],
        right: '0.2',
        hints: {
          '0.02': 'Your 0.02 asks the signed messages to cancel almost completely. Each message is an arrow of length about 4 (some 15 words). A random walk of 400 such steps doesn’t come back home: about how far does it get, and what is that per message?',
          '0.5': 'Your 0.5 is halfway to the 1 of the class of every labelling. A single weight vector of length 1 has to score all 400 messages at once: can it get halfway to following every coin?',
          1: 'Your 1 asks for a signed score of 1 on every message, on average. A message of 16 words has length 4, and one weight vector of length 1 is pulled in random directions by 400 of them: can each get a full point?',
        },
        explain: `On these 400 messages over 50,000 words, ${M.DRAWS} flips give ${f4(M.proseRun().l2[50000])} per message. The best weight vector of length 1 points along the signed sum of the messages. That sum is a random walk: about √400 = 20 steps’ worth, each about 4 long, so roughly 80, and 80 over 400 messages is 0.2. Now flip the coins yourself, try the other classes, slide m and switch the vocabulary.`,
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
      $('reset').addEventListener('click', () => { Object.assign(st, fresh1()); draw(ROWS); $('reset').focus(); });
    } else {
      ['explore-controls', 'more-controls', 'jump', 'reset', 'key-explore'].forEach(k => { $(k).hidden = true; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const pred = M.certificate(M.CASES[0], 'l2', 4, M.BUDGET);
      K.ask(q, {
        question: 'One prediction first. The main filter reads messages of at most 25 words. With a Euclidean budget of B = 4 it gets a training ramp risk of just 0.008 on your 50,000 labels. Is its certificate at most 0.15?',
        options: [['easily', 'Yes, with room to spare'], ['barely', 'Yes, just'], ['no', 'No']],
        right: 'no',
        hints: {
          easily: 'Your “easily” leans on the training ramp risk, 0.008. The certificate adds a complexity term 2BR/√m with B = 4 and R = 5: work that term out at 50,000 labels before you decide.',
          barely: 'Your “barely” puts the sum just under 0.15. Add the three terms: training ramp risk 0.008, the complexity term 2BR/√m with B = 4 and R = 5, and the confidence term with δ/8. Where does the sum land?',
        },
        explain: `The certificate is ${f4(pred.total)}: training ramp risk ${f3(pred.ramp)}, complexity term 2 · 4 · 5/√50,000 = ${f4(pred.complexity)}, confidence term ${f4(pred.confidence)}. The best fit pays for its budget. Now find a class that does certify.`,
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => host.querySelector('[data-norm]'),
      });
      const pick = (key, v) => { if (st.done) return; st[key] = v; render(); };
      buttons('norms', [['l2', 'Euclidean'], ['l1', 'ℓ1']], 'norm', v => pick('norm', v));
      buttons('budgets', M.BS.map(B => [String(B), String(B)]), 'budget', v => pick('B', Number(v)));
      $('check').addEventListener('click', check);
      $('retry').addEventListener('click', () => goCase((st.k + 1) % M.CASES.length));
      $('another').addEventListener('click', () => goCase((st.k + 1) % M.CASES.length));
    }
    render();
    return { host };
  }

  coinLab();
  mount(document.getElementById('lab'), 'explore');
  document.getElementById('start-act2').addEventListener('click', () => {
    const m = document.getElementById('act2-mount'), host = document.createElement('div');
    host.className = 'lab'; host.id = 'lab2';
    m.replaceWith(host);
    mount(host, 'fix');
    host.querySelector('.k-ask button').focus();
  });
})();
