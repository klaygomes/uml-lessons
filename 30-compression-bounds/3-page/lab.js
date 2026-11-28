/* Slot cells filled from a waiting rack, adapted from the iwrzwr visual archive, Compression Atlas (Field Operations). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, M = window.BoxModel;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = u => 1 - (1 - u) ** 3;
  const mix = (a, b, p) => a + (b - a) * p;
  const f2 = v => K.fmt(v, 2), f4 = v => K.fmt(v, 4);
  const small = v => (v > 0 && v < 0.001 ? v.toPrecision(2) : f4(v));
  const int = v => Math.round(v).toLocaleString('en-US');
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const FILINGS = 3, STREAK = 3, CASES = M.cases(), DELTA = 0.05, FAINT = 0.38;
  const SCORES = [['capitals', 'x₁'], ['links', 'x₂'], ['misspellings', 'x₃'], ['exclamation marks', 'x₄']];
  const SLOTS = ['fewest capitals', 'most capitals', 'fewest links', 'most links'];
  const ENDS = ['smallest junk', 'next smallest', 'largest junk', 'next largest'];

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

  function label(s, text, x, y, { color, align = 'left', weight = 400, font = 'mono', big = false } = {}) {
    const sz = size(big ? '--text-fig-name' : '--text-fig'), fam = getComputedStyle(root).getPropertyValue(font === 'mono' ? '--font-mono' : '--font-ui').trim();
    s.ctx.font = `${weight} ${sz}px ${fam}`;
    const w = s.ctx.measureText(text).width;
    let left = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    left = clamp(left, 2, s.w - w - 2);
    s.pen.text(text, left, y, { align: 'left', color, size: sz, font, weight });
    return w;
  }

  function square(s, x, y, n, color, alpha = 1) { s.pen.rect(x - n / 2, y - n / 2, n, n, color, alpha); }
  function hollow(s, x, y, r, color, alpha = 1, width = 1.25) { s.ctx.globalAlpha = alpha; s.pen.ring(x, y, r, color, width); s.ctx.globalAlpha = 1; }
  function frame(s, x, y, w, h, color, width = 1, dash = [], alpha = 1) {
    s.pen.line([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], color, width, dash, alpha);
  }
  function diamond(s, x, y, r, color) {
    s.ctx.fillStyle = color; s.ctx.beginPath();
    s.ctx.moveTo(x, y - r); s.ctx.lineTo(x + r, y); s.ctx.lineTo(x, y + r); s.ctx.lineTo(x - r, y); s.ctx.closePath(); s.ctx.fill();
  }

  const boxText = b => (b ? b.map(([lo, hi]) => `[${f2(lo)}, ${f2(hi)}]`).join(' × ') : 'empty: keep everywhere');
  const listText = I => `(${I.join(', ')})`;

  function layout1(w) {
    if (w >= 560) {
      const side = 300, x0 = 48, y0 = 30, sx = x0 + side + 44;
      const ch = (side - 30) / 4;
      return { wide: true, P: { x: x0, y: y0, w: side, h: side }, cells: SLOTS.map((_, i) => ({ x: sx, y: y0 + i * (ch + 10), w: w - sx - 8, h: ch })), H: y0 + side + 42 };
    }
    const side = Math.max(160, w - 56), x0 = 44, y0 = 30, top = y0 + side + 64, cw = (w - 26) / 2, ch = 58;
    return { wide: false, P: { x: x0, y: y0, w: side, h: side }, cells: SLOTS.map((_, i) => ({ x: 8 + (i % 2) * (cw + 10), y: top + Math.floor(i / 2) * (ch + 10), w: cw, h: ch })), H: top + 2 * ch + 18 };
  }

  function layout2(w, d) {
    const wide = w >= 560, per = wide ? d : Math.min(2, d), rows = Math.ceil(d / per), gap = 12, ch = 156;
    const cw = (w - 16 - gap * (per - 1)) / per;
    const cells = Array.from({ length: d }, (_, j) => ({ x: 8 + (j % per) * (cw + gap), y: 26 + Math.floor(j / per) * (ch + gap), w: cw, h: ch }));
    const fy = 26 + rows * (ch + gap) + 4;
    return { cells, fence: { x: 8, y: fy, w: w - 16, h: 64 }, H: fy + 70 };
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('box-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const eight = () => M.EIGHT.map(([x, y], i) => ({ x: x.slice(), y, name: i + 1 }));
    const fresh1 = () => ({ world: 'eight', S: eight(), nextName: 9, m: 2000, noise: false, tool: 'move', last: null });
    const st = explore
      ? { predicted: false, pin: null, ...fresh1() }
      : { predicted: false, seq: 0, idx: 0, scheme: Array(4 * CASES[0].d).fill(1), m: CASES[0].start, filings: [], done: false, out: false, streak: 0, solved: false, ledger: [], counter: null };
    let anim = null, drag = null, prevSlots = null;
    const samples = new Map();
    const sampleOf = idx => { if (!samples.has(idx)) samples.set(idx, M.sample(CASES[idx], 40, 500 + idx)); return samples.get(idx); };

    function current() {
      const named = st.world === 'mail' ? M.auditor().slice(0, st.m).map(([x, y], i) => ({ x, y, name: i + 1 })) : st.S;
      const plain = named.map(o => [o.x, o.y]);
      const clean = M.analyse(plain, 2);
      let flip = null, use = plain;
      if (st.noise) {
        const kept = new Set(clean.I), pos = plain.findIndex(([, y], i) => y === 1 && !kept.has(i + 1));
        if (pos >= 0) { flip = pos; use = plain.map(([x, y], i) => [x, i === pos ? 0 : y]); }
      }
      const a = flip === null ? clean : M.analyse(use, 2);
      const names = a.I.map(i => named[i - 1].name);
      return { named, use, a, names, flip, flipName: flip === null ? null : named[flip].name, m: named.length };
    }

    const stage = K.stage(canvas, s => {
      if (explore) drawExplore(s); else drawFix(s);
    }, { height: w => (explore ? layout1(w).H : layout2(w, CASES[st.idx].d).H) });

    function drawExplore(s) {
      const L = layout1(s.w), P = L.P, cur = current(), mail = st.world === 'mail';
      const px = v => P.x + v * P.w, py = v => P.y + P.h - v * P.h;
      label(s, mail ? `the auditor’s first ${int(cur.m)} messages` : 'training messages', P.x, 16, { color: s.c.soft, font: 'ui' });
      s.pen.line([[P.x, P.y], [P.x, P.y + P.h], [P.x + P.w, P.y + P.h]], s.c.soft, 1);
      [0, 0.5, 1].forEach(v => {
        s.pen.line([[px(v), P.y + P.h], [px(v), P.y + P.h + 4]], s.c.soft, 1);
        s.pen.line([[P.x - 4, py(v)], [P.x, py(v)]], s.c.soft, 1);
        label(s, String(v), px(v), P.y + P.h + 17, { color: s.c.soft, align: 'center' });
        label(s, String(v), P.x - 7, py(v) + 4, { color: s.c.soft, align: 'right' });
      });
      label(s, 'capitals x₁', P.x + P.w, P.y + P.h + 34, { color: s.c.soft, align: 'right' });
      s.ctx.save(); s.ctx.translate(14, P.y + 56); s.ctx.rotate(-Math.PI / 2);
      s.pen.text('links x₂', 0, 0, { align: 'right', color: s.c.soft, size: size('--text-fig'), font: 'mono' });
      s.ctx.restore();
      if (mail) frame(s, px(M.TRUE2[0][0]), py(M.TRUE2[1][1]), (M.TRUE2[0][1] - M.TRUE2[0][0]) * P.w, (M.TRUE2[1][1] - M.TRUE2[1][0]) * P.h, s.c.soft, 1.25, [5, 4]);
      if (st.pin && st.pin.world === st.world && st.pin.box) {
        const b = st.pin.box;
        frame(s, px(b[0][0]), py(b[1][1]), (b[0][1] - b[0][0]) * P.w, (b[1][1] - b[1][0]) * P.h, s.c.input, 1.5, [6, 4]);
      }
      const kept = new Set(cur.a.I.map(i => i - 1)), wrong = new Set(cur.a.wrong.map(i => i - 1));
      const ready = st.predicted;
      const big = !mail, n = big ? 9 : 2.5;
      cur.use.forEach(([x, y], i) => {
        const X = px(x[0]), Y = py(x[1]), on = kept.has(i) && ready;
        if (on && !big) return;
        if (y === 1) square(s, X, Y, on ? n + 1 : n, s.c.ink, on || !ready ? 1 : FAINT);
        else hollow(s, X, Y, big ? 4.5 : 1.6, s.c.ink, big ? 1 : 0.18, big ? 1.5 : 0.75);
        if (big) label(s, String(cur.named[i].name), X + 8, Y - 6, { color: s.c.soft });
      });
      if (!big && ready) kept.forEach(i => {
        const [x] = cur.use[i], X = px(x[0]), Y = py(x[1]);
        s.pen.rect(X - 6, Y - 6, 12, 12, s.c.paper);
        square(s, X, Y, 8, s.c.ink);
        label(s, String(cur.named[i].name), X + 8, Y - 7, { color: s.c.ink, weight: 500 });
      });
      if (ready && cur.a.box) {
        const b = cur.a.box;
        frame(s, px(b[0][0]), py(b[1][1]), Math.max(1, (b[0][1] - b[0][0]) * P.w), Math.max(1, (b[1][1] - b[1][0]) * P.h), s.c.ink, 1.75);
      }
      if (ready) cur.use.forEach(([x], i) => { if (wrong.has(i)) hollow(s, px(x[0]), py(x[1]), big ? 10 : 7, s.c.accent, 1, 2); });
      if (L.wide) label(s, `kept list, k = 4${ready ? `, ${plural(cur.a.distinct, 'distinct message', 'distinct messages')}` : ''}`, L.cells[0].x, 16, { color: s.c.soft, font: 'ui' });
      else label(s, `kept list, k = 4${ready ? `, ${cur.a.distinct} distinct` : ''}`, 8, L.cells[0].y - 10, { color: s.c.soft, font: 'ui' });
      const g = anim && anim.kind === 'slots' ? anim : null;
      const order = g ? g.changed : [];
      const active = g ? Math.min(order.length - 1, Math.floor(g.t * order.length)) : -1;
      const phase = g ? g.t * order.length - active : 1;
      L.cells.forEach((c, i) => {
        const pos = order.indexOf(i);
        const state = !ready ? 'wait' : !g || pos < 0 || pos < active ? 'done' : pos === active ? 'live' : 'wait';
        const showName = state === 'done' || (state === 'live' && phase > 0.6) ? cur.names[i] : g && g.before ? g.before[i] : null;
        const live = state === 'live';
        frame(s, c.x, c.y, c.w, c.h, s.c.rule, 1);
        s.pen.line([[c.x, c.y + c.h], [c.x + c.w, c.y + c.h]], live ? s.c.accent : s.c.soft, live ? 2 : 1, [], live ? 1 : 0.35);
        label(s, SLOTS[i], c.x + 8, c.y + 16, { color: s.c.soft, font: 'ui' });
        if (showName !== null && showName !== undefined && ready) {
          const alpha = state === 'wait' ? FAINT : 1;
          s.ctx.globalAlpha = alpha;
          label(s, `message ${showName}`, c.x + 24, c.y + 36, { color: s.c.ink, weight: 500 });
          s.ctx.globalAlpha = 1;
          if (!(live && phase <= 0.6)) square(s, c.x + 13, c.y + 32, 8, s.c.ink, alpha);
          const msg = cur.named.find(o => o.name === showName);
          if (msg && c.h > 50 && state !== 'wait') label(s, `${SLOTS[i].includes('capitals') ? 'x₁' : 'x₂'} = ${f2(msg.x[i < 2 ? 0 : 1])}`, c.x + 24, c.y + 52, { color: s.c.soft });
        }
        if (live && phase <= 0.6) {
          const target = cur.named.findIndex(o => o.name === cur.names[i]);
          if (target >= 0) {
            const from = [px(cur.use[target][0][0]), py(cur.use[target][0][1])], to = [c.x + 13, c.y + 32], q = ease(phase / 0.6);
            s.pen.line([from, [mix(from[0], to[0], q), mix(from[1], to[1], q)]], s.c.accent, 1, [2, 3], 0.6);
            square(s, mix(from[0], to[0], q), mix(from[1], to[1], q), 8, s.c.accent);
          }
        }
      });
    }

    function drawFix(s) {
      const c = CASES[st.idx], L = layout2(s.w, c.d);
      const S = st.counter ? st.counter.S : sampleOf(st.idx);
      const I = st.counter ? st.counter.I : M.compress(S, c.d, st.scheme);
      const box = M.rebuild(I.map(i => S[i - 1]), c.d), kept = new Set(I.map(i => i - 1));
      const wide2 = s.w >= 560;
      label(s, st.counter ? (wide2 ? `a training sequence your scheme fails on (${S.length} messages)` : 'a sequence your scheme fails on') : (wide2 ? `a sample of ${S.length} training messages for this case, kept junk lifted` : `${S.length} sample messages, kept junk lifted`), 8, 16, { color: st.counter ? s.c.accentInk : s.c.soft, font: 'ui' });
      const g = anim && anim.kind === 'lift' ? anim : null;
      const activeCell = g ? Math.min(c.d - 1, Math.floor(g.t * c.d)) : c.d;
      const q = g ? ease(clamp(g.t * c.d - activeCell)) : 1;
      L.cells.forEach((cell, j) => {
        const x0 = cell.x + 12, x1 = cell.x + cell.w - 12, X = v => mix(x0, x1, v);
        const keptY = cell.y + 50, rackY = cell.y + 92, keepY = cell.y + 116, axisY = cell.y + 134;
        const live = g && j === activeCell, lift = !g || j < activeCell ? 1 : j === activeCell ? q : 0;
        frame(s, cell.x, cell.y, cell.w, cell.h, s.c.rule, 1);
        s.pen.line([[cell.x, cell.y + cell.h], [cell.x + cell.w, cell.y + cell.h]], live ? s.c.accent : s.c.soft, live ? 2 : 1, [], live ? 1 : 0.35);
        label(s, `${SCORES[j][0]} ${SCORES[j][1]}`, cell.x + 8, cell.y + 16, { color: s.c.ink, font: 'ui', weight: 500 });
        label(s, 'kept', cell.x + 8, keptY - 12, { color: s.c.soft });
        s.pen.line([[x0, axisY], [x1, axisY]], s.c.soft, 1);
        label(s, '0', x0, axisY + 16, { color: s.c.soft, align: 'center' });
        label(s, '1', x1, axisY + 16, { color: s.c.soft, align: 'center' });
        const junk = S.filter(([, y]) => y === 1).map(([x]) => x[j]);
        if (junk.length) s.pen.line([[X(Math.min(...junk)), rackY + 9], [X(Math.max(...junk)), rackY + 9]], s.c.soft, 1.25, [4, 3]);
        if (box && lift > 0) s.pen.line([[X(box[j][0]), keptY + 8], [X(box[j][1]), keptY + 8]], s.c.ink, 3, [], lift);
        S.forEach(([x, y], i) => {
          if (y !== 1) { hollow(s, X(x[j]), keepY, 3.5, s.c.ink, 0.7); return; }
          const isKept = kept.has(i), lost = !M.predict(box, x), outHere = lost && box ? x[j] < box[j][0] || x[j] > box[j][1] : lost;
          const yy = isKept ? mix(rackY, keptY, lift) : rackY;
          const color = outHere ? s.c.accent : s.c.ink;
          square(s, X(x[j]), yy, isKept ? 7 : 6, color, isKept || outHere ? 1 : FAINT);
          if (outHere) hollow(s, X(x[j]), rackY, 8, s.c.accent, 1, 2);
        });
        const lostHere = S.some(([x, y]) => y === 1 && box && (x[j] < box[j][0] || x[j] > box[j][1])) || (S.some(([, y]) => y === 1) && !box);
        if (lostHere) label(s, 'lost', cell.x + cell.w - 8, cell.y + 34, { color: s.c.accentInk, align: 'right', weight: 500 });
      });
      const F = L.fence, eps = c.eps, top = 2 * eps, fx = v => mix(F.x + 8, F.x + F.w - 8, clamp(v / top));
      label(s, 'certified risk of each filing', F.x, F.y + 14, { color: s.c.soft, font: 'ui' });
      const ly = F.y + 40;
      s.pen.line([[fx(0), ly], [fx(top), ly]], s.c.soft, 1);
      s.pen.line([[fx(eps), ly - 12], [fx(eps), ly + 8]], s.c.ink, 1.25, [3, 3]);
      label(s, `ε = ${eps}`, fx(eps), ly + 20, { color: s.c.ink, align: 'center' });
      label(s, '0', fx(0), ly + 20, { color: s.c.soft, align: 'center' });
      label(s, s.w >= 560 ? `${f2(top)} and past` : f2(top), fx(top), ly + 20, { color: s.c.soft, align: 'right' });
      st.filings.forEach((f, n) => {
        const drop = anim && anim.kind === 'file' && n === st.filings.length - 1 ? ease(anim.t) : 1;
        if (!f.valid) { s.pen.cross(fx(0) + 10 + n * 16, ly - 18 + 18 * drop, s.c.accent); return; }
        diamond(s, fx(f.cert), ly - 18 + 18 * drop, 5, f.ok ? s.c.ok : f.cert > eps ? s.c.accent : s.c.ink);
      });
    }

    const loop = K.loop(host, dt => {
      if (!anim) { loop.stop(); return; }
      anim.t = Math.min(1, anim.t + dt / anim.seconds);
      if (anim.t >= 1) { anim = null; loop.stop(); stage.redraw(); return; }
      stage.redraw();
    });
    function animate(seconds, kind, extra = {}) {
      if (K.reduced.matches) { anim = null; stage.redraw(); return; }
      anim = { t: 0, seconds, kind, ...extra };
      loop.start();
    }
    function slotsChanged(before) {
      const now = current().names;
      const changed = [0, 1, 2, 3].filter(i => !before || before[i] !== now[i]);
      if (changed.length) animate(0.45 * changed.length + 0.2, 'slots', { changed, before });
    }

    function exploreWhy(cur) {
      if (!st.predicted) return 'Answer the question above to open the lab.';
      const a = cur.a;
      if (st.world === 'mail') {
        const cert = M.certified(a.LV, 4, cur.m, DELTA), risk = M.volume([[0.3, 0.8], [0.2, 0.6]]) - M.volume(a.box);
        if (st.noise && cur.flip !== null) return `Message ${cur.flipName} now says keep but sits inside the box. It was never an extreme, so the list and the box stay put and the box makes ${plural(a.errors, 'mistake', 'mistakes')}: L_V = ${a.errors}/${int(a.V)}. The full bound adds L_V and a square-root term, ${f4(cert)} here; the clean certificate was ${f4(M.certified(0, 4, cur.m, DELTA))}.`;
        if (cur.m === 10000) return `These are the auditor’s own 10,000 messages: the list ${listText(cur.names)} is the one her experiment printed, and the certificate is ${f4(cert)}. The exact true risk is ${small(risk)}: the certificate is a guarantee, not a forecast.`;
        if (cert >= 1) return `At m = ${int(cur.m)} the certificate is ${f4(cert)}, a bound above 1 on a probability: it says nothing. The box itself is already good (exact true risk ${small(risk)}); the bound cannot see that, because it knows only k = 4 and m.`;
        if (cert > 0.05) return `Honest but loose: ${f4(cert)} is ${int(cert / Math.max(risk, 1e-9))} times the exact true risk ${small(risk)}. Slide m up: the certificate shrinks like k log(m/δ)/m.`;
        return `The certificate ${f4(cert)} is now below 0.05: with k = 4 that takes at least 7,640 labels. The exact true risk, ${small(risk)}, was far below all along.`;
      }
      if (st.noise && cur.flip !== null) return `Message ${cur.flipName} now says keep but sits inside the box. It was never an extreme, so the list ${listText(cur.names)} and the box stay put, and the box makes ${plural(a.errors, 'mistake', 'mistakes')}, on a leftover: L_V = ${a.errors}/${a.V}. That is the unrealizable case: the bound now starts from L_V instead of 0.`;
      if (st.noise) return 'Every junk message is kept, so there is no junk message off the list to flip.';
      const l = st.last;
      if (!l) return `The list is ${listText(cur.names)}. Now delete message 1, which fills two slots, and watch the slots refill. Then delete a message that is not lit and compare.`;
      if (l.kind === 'delete') return l.wasKept
        ? `Message ${l.name} was kept, so the slots it filled went to the next extremes: the list is now ${listText(cur.names)}, ${plural(a.distinct, 'distinct message', 'distinct messages')}, still k = 4. The box ${l.boxChanged ? 'moved' : 'did not move'}, and it makes ${plural(a.errors, 'mistake', 'mistakes')} on the ${cur.m} messages left.`
        : `Message ${l.name} was not lit, so nothing changes: the list is still ${listText(cur.names)} and the box is ${l.boxChanged ? 'different' : 'the same'}. The box never looked at it.`;
      if (l.kind === 'add') return `You added message ${l.name} as ${l.y ? 'junk' : 'keep'}. ${l.listChanged ? `It changed the list to ${listText(cur.names)}.` : 'The list did not change.'} The rebuilt box makes ${plural(a.errors, 'mistake', 'mistakes')} on all ${cur.m}.`;
      return `You moved message ${l.name}. The list is ${listText(cur.names)} and the rebuilt box makes ${plural(a.errors, 'mistake', 'mistakes')} on all ${cur.m}: ${a.errors ? 'a keep message now sits inside the junk box, so the sequence is no longer realizable by a box.' : 'whatever you do, the tightest box around the kept junk agrees with every example while the data stay realizable.'}`;
    }

    function exploreRender() {
      const cur = current(), a = cur.a, on = st.predicted, mail = st.world === 'mail';
      host.querySelectorAll('[data-world]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.world === st.world)); b.disabled = !on; });
      host.querySelectorAll('[data-tool]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.tool === st.tool)); b.disabled = !on; });
      $('tools').hidden = mail; $('edit').hidden = mail; $('m-control').hidden = !mail; $('key-truth').hidden = !mail;
      $('which').disabled = !on; $('delete').disabled = !on;
      $('m').value = String(st.m); $('m-out').textContent = int(st.m); $('m').disabled = !on;
      $('noise').setAttribute('aria-pressed', String(st.noise)); $('noise').disabled = !on;
      $('pin').disabled = !on; $('reset').disabled = !on;
      const lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else {
        lines.push(div(['list I = ', ['span', listText(cur.names), 'k-val'], ` · size k = 4 · ${plural(a.distinct, 'distinct message', 'distinct messages')}`]));
        lines.push(div([`leftovers |V| = ${int(a.V)} · mistakes on all ${int(cur.m)}: `, ['span', String(a.errors), a.errors ? 'changed' : 'k-val'], ' · leftover error L_V = ', ['span', a.V ? (a.LV ? f4(a.LV) : '0') : 'none', a.LV ? 'changed' : 'k-val']]));
        lines.push(div(['rebuilt box ', ['span', boxText(a.box), 'k-val']]));
        if (mail) {
          const cert = M.certified(a.LV, 4, cur.m, DELTA), risk = 0.2 - M.volume(a.box);
          lines.push(div([`certified true risk at δ = 0.05: at most `, ['span', f4(cert), cert > 0.05 ? 'changed' : 'k-val'], ' · exact true risk ', ['span', small(risk), 'k-val']]));
        }
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = exploreWhy(cur);
      const p = st.pin;
      $('key-pin').hidden = !(p && p.world === st.world);
      if (p && p.world === st.world) {
        const same = JSON.stringify(p.box) === JSON.stringify(a.box);
        $('compare').hidden = false;
        $('compare').textContent = `Pinned: list ${listText(p.names)}, box ${boxText(p.box)}. Now: ${same ? 'the same box' : `a different box, ${boxText(a.box)}`}${JSON.stringify(p.names) === JSON.stringify(cur.names) ? ', same list.' : `, list ${listText(cur.names)}.`}`;
      } else $('compare').hidden = true;
      canvas.setAttribute('aria-label', on ? `${int(cur.m)} training messages, ${a.junk} junk. Kept list ${listText(cur.names)}, rebuilt box ${boxText(a.box)}, ${plural(a.errors, 'mistake', 'mistakes')}.` : 'Training messages and the four kept slots, locked until you predict.');
    }

    const scoreName = j => `${SCORES[j][0]} ${SCORES[j][1]}`;
    function caseText() {
      const c = CASES[st.idx], names = Array.from({ length: c.d }, (_, j) => SCORES[j][0]).join(', ');
      const head = st.idx === 0
        ? `Next quarter’s filter: boxes in three scores (${names}), true risk at most ε = ${c.eps} with confidence ${1 - c.delta} (δ = ${c.delta}), budget ${int(c.budget)} labels.`
        : `Another team’s box filter: ${c.d} scores (${names}), ε = ${c.eps}, δ = ${c.delta}, budget ${int(c.budget)} labels.`;
      return `${head} Build a compression scheme for boxes in these scores and file the fewest labels its certificate 8k log(m/δ)/m ≤ ε needs, rounded up; finance accepts up to 2% more, never past the budget. Three filings per case, three cases signed in a row.`;
    }

    function fixWhy() {
      if (!st.predicted) return 'Answer the question above to open the controls.';
      const f = st.filings[st.filings.length - 1], c = CASES[st.idx];
      if (!f) return 'Choose which junk messages your scheme keeps for each score, set the labels, then press File the certificate. The auditor checks the scheme against every training sequence and prints the certified risk only after you file, so work out the labels from the bound first.';
      let text;
      if (f.kind === 'invalid') text = `No certificate: your scheme keeps no ${f.counter.end} junk message in ${scoreName(f.counter.score)}. ${st.counter ? 'The picture now shows' : 'The picture showed'} a training sequence where that message is the only one at the edge: the box rebuilt from the kept messages stops short of it and calls it keep. A compression scheme must rebuild a consistent box for every sequence.`;
      else if (f.kind === 'too-big') text = `Your scheme is a valid compression scheme of size ${f.k}, but at size ${f.k} the bound needs ${int(f.need)} labels for ε = ${c.eps}, past the budget of ${int(c.budget)}. Does the rebuilt box need every slot you kept?`;
      else if (f.kind === 'over') text = `Over budget: ${int(f.m)} labels against ${int(c.budget)}. Certified ${f4(f.cert)}.`;
      else if (f.kind === 'short') text = `Valid scheme of size ${f.k}, but at ${int(f.m)} labels it certifies ${f4(f.cert)}, above ε = ${c.eps}.`;
      else if (f.kind === 'wasteful') text = `Valid, and ${f4(f.cert)} is below ε, but ${int(f.m)} labels is more than 2% above the fewest your size-${f.k} scheme needs. Finance sends it back.`;
      else text = `Signed: size ${f.k}, ${int(f.m)} labels, certified ${f4(f.cert)} ≤ ${c.eps}. One training run at this size had exact true risk ${f4(f.estimate)}: an estimate from one run, never part of the certificate.${st.solved ? '' : ` That is ${plural(st.streak, 'case', 'cases')} of ${STREAK} in a row.`}`;
      if (st.out) text += ` That was filing ${FILINGS} of ${FILINGS}. This case’s answer: keep a smallest and a largest junk message in every score, size ${c.k}, and ${int(c.need)} labels. Press Try a new case; the streak starts again.`;
      else if (!st.done) text += ` Filing ${st.filings.length} of ${FILINGS}.`;
      return text;
    }

    function fixRender() {
      const c = CASES[st.idx], on = st.predicted, closed = st.done || st.out;
      $('task-text').textContent = caseText();
      $('streak').textContent = `case ${st.seq + 1} · filing ${Math.min(st.filings.length + (closed ? 0 : 1), FILINGS)} of ${FILINGS} · ${st.solved ? `solved; ${plural(st.streak, 'case', 'cases')} signed in a row` : `${st.streak} of ${STREAK} signed in a row`}`;
      const holder = $('scheme');
      if (holder.dataset.d !== String(c.d) || holder.dataset.seq !== String(st.seq)) {
        holder.dataset.d = String(c.d); holder.dataset.seq = String(st.seq);
        holder.replaceChildren();
        for (let j = 0; j < c.d; j++) {
          const row = document.createElement('div'); row.className = 'k-score';
          const name = document.createElement('span'); name.textContent = scoreName(j);
          const ends = document.createElement('div'); ends.className = 'k-ends'; ends.setAttribute('role', 'group'); ends.setAttribute('aria-label', `${scoreName(j)}: junk messages to keep`);
          ENDS.forEach((t, q) => {
            const b = document.createElement('button'); b.type = 'button'; b.className = 'k-toggle'; b.textContent = t; b.dataset.slot = String(4 * j + q);
            b.addEventListener('click', () => {
              if (!st.predicted || st.done || st.out) return;
              st.scheme[4 * j + q] = st.scheme[4 * j + q] ? 0 : 1;
              st.counter = null; render(); animate(0.6, 'lift');
            });
            ends.append(b);
          });
          row.append(name, ends); holder.append(row);
        }
      }
      holder.querySelectorAll('[data-slot]').forEach(b => { b.setAttribute('aria-pressed', String(Boolean(st.scheme[Number(b.dataset.slot)]))); b.disabled = !on || closed; });
      const k = M.size(st.scheme);
      $('size').textContent = `your scheme keeps ${plural(k, 'position', 'positions')}: size k = ${k}`;
      $('labels-n').value = String(st.m); $('labels-r').value = String(st.m);
      $('labels-n').disabled = !on || closed; $('labels-r').disabled = !on || closed;
      $('file').disabled = !on || closed;
      $('next').hidden = !(st.done && !st.solved);
      $('retry').hidden = !(st.out && !st.done);
      $('another').hidden = !(st.solved && st.done);
      const lines = [], f = st.filings[st.filings.length - 1];
      if (!on) lines.push(div(['locked until you predict']));
      else if (!f) lines.push(div([`size k = ${k} · ${int(st.m)} labels · not filed yet`]));
      else {
        lines.push(div(['scheme: ', ['span', f.valid ? `valid, size ${f.k}` : `not a compression scheme (size ${f.k})`, f.valid ? 'k-val' : 'changed']]));
        if (f.valid) lines.push(div([`${int(f.m)} labels · certified `, ['span', f4(f.cert), f.ok ? 'k-pass' : f.cert > c.eps ? 'changed' : 'k-val'], ` against ε = ${c.eps}`, ...(f.kind === 'over' ? [['span', ' · over budget', 'changed']] : []), ...(f.kind === 'wasteful' ? [['span', ' · more than 2% above the fewest', 'changed']] : [])]));
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = fixWhy();
      $('win').hidden = !st.solved;
      if (st.solved && !$('win').dataset.done) {
        $('win').dataset.done = '1';
        const ol = $('win-list');
        ol.replaceChildren();
        st.ledger.slice(0, STREAK).forEach(e => {
          const li = document.createElement('li');
          rich(li, [`${e.d} scores, ε = ${e.eps}, δ = ${e.delta}: size `, ['b', String(e.k)], ', ', ['b', int(e.m)], ' labels, certified ', ['b', f4(e.cert)]]);
          ol.append(li);
        });
        const first = st.ledger.find(e => e.idx === 0), c0 = CASES[0];
        countDown($('win-now'), M.certified(0, 12, c0.start, c0.delta), first ? first.cert : M.certified(0, c0.k, c0.need, c0.delta));
        $('win-story').textContent = `${first ? 'The auditor signs.' : `The auditor signs, and files the three-score filter by the same rule: size ${c0.k}, ${int(c0.need)} labels.`} Next quarter’s three-score filter ships with a written guarantee: with probability at least 95%, its true risk is at most 5%, and the proof rests on nothing but the ${c0.k} positions its compression function keeps and the number of labels.`;
      }
      canvas.setAttribute('aria-label', `${c.d} score panels. Scheme size ${k}.${st.counter ? ` A sequence where the scheme loses the ${st.counter.end} junk message in ${scoreName(st.counter.score)}.` : ''}${f && f.valid ? ` Last filing certified ${f4(f.cert)} against ε = ${c.eps}.` : ''}`);
    }

    function countDown(el, from, to) {
      if (K.reduced.matches) { el.textContent = f4(to); return; }
      const t0 = performance.now(), span = 1400;
      const step = t => { const u = Math.min(1, (t - t0) / span); el.textContent = f4(from + (to - from) * ease(u)); if (u < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }

    function file() {
      if (!st.predicted || st.done || st.out) return;
      const c = CASES[st.idx], j = M.judge(c, st.scheme, st.m);
      const f = { ...j, m: st.m };
      if (!j.valid) { st.counter = M.counterexample(st.scheme, c.d); f.counter = st.counter; }
      if (j.ok) f.estimate = M.oneRun(c, st.m, 300 + st.idx);
      st.filings.push(f);
      if (f.ok) {
        st.done = true; st.streak += 1;
        st.ledger.push({ idx: st.idx, d: c.d, eps: c.eps, delta: c.delta, k: f.k, m: f.m, cert: f.cert });
        if (st.streak >= STREAK && !st.solved) { st.solved = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' })); }
      } else if (st.filings.length >= FILINGS) { st.out = true; st.streak = 0; st.ledger = []; }
      render();
      animate(0.7, j.valid ? 'file' : 'lift');
      (st.solved && st.done ? $('another') : st.done ? $('next') : st.out ? $('retry') : $('file')).focus();
    }

    function goCase() {
      anim = null;
      st.seq += 1;
      const idx = 1 + ((st.seq - 1) % (CASES.length - 1));
      Object.assign(st, { idx, filings: [], done: false, out: false, counter: null, scheme: Array(4 * CASES[idx].d).fill(1), m: CASES[idx].start });
      render();
      animate(0.9, 'lift');
      const first = host.querySelector('[data-slot]');
      if (first) first.focus();
    }

    function render() { if (explore) exploreRender(); else fixRender(); stage.resize(); }

    function toPlot(e) {
      const r = canvas.getBoundingClientRect(), L = layout1(r.width), P = L.P;
      const x = e.clientX - r.left, y = e.clientY - r.top;
      return { inside: x >= P.x && x <= P.x + P.w && y >= P.y && y <= P.y + P.h, v: [clamp((x - P.x) / P.w), clamp((P.y + P.h - y) / P.h)], x, y, P };
    }
    function hit(p) {
      let best = -1, bd = 14;
      st.S.forEach((o, i) => { const dx = p.P.x + o.x[0] * p.P.w - p.x, dy = p.P.y + p.P.h - o.x[1] * p.P.h - p.y, dd = Math.hypot(dx, dy); if (dd < bd) { bd = dd; best = i; } });
      return best;
    }
    const round2 = v => Math.round(v * 100) / 100;
    function removeAt(i) {
      if (i < 0 || st.S.length <= 1) return;
      const before = current(), name = st.S[i].name, wasKept = before.names.includes(name);
      st.S.splice(i, 1);
      const after = current();
      st.last = { kind: 'delete', name, wasKept, boxChanged: JSON.stringify(before.a.box) !== JSON.stringify(after.a.box) };
      render(); slotsChanged(before.names);
    }

    if (explore) {
      ['task', 'fix-controls', 'another', 'retry', 'next', 'win', 'key-fix'].forEach(k => { $(k).hidden = true; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const gone = M.analyse(M.EIGHT.slice(1), 2), goneNames = gone.I.map(i => i + 1);
      K.ask(q, {
        question: `Predict first. On the eight examples, message 1 fills two slots, fewest capitals and fewest links. If you delete it, how many different messages will the new list of four keep?`,
        options: [['2', '2'], ['3', '3'], ['4', '4']],
        right: '3',
        hints: {
          2: 'Your 2 would need one message to take over the most-capitals or most-links slot too. Messages 4 and 2 hold those slots now: does deleting message 1 change them?',
          4: 'Your 4 needs two different messages to take message 1’s two slots. Look again at the capitals and links of the junk messages that are left in the table.',
        },
        explain: `Message 3 has both the fewest capitals (0.50) and the fewest links (0.30) among the junk that is left, so it fills both of message 1’s slots: the list becomes ${listText(goneNames)}, ${gone.distinct} distinct messages, and the size is still k = 4. Deleting a kept message moves the box, to ${boxText(gone.box)}, and it still makes ${gone.errors} mistakes on the seven that remain. Delete message 1 below and watch the slots refill; then pin, and delete a message that is not lit.`,
        onSolved: () => { st.predicted = true; render(); animate(2.0, 'slots', { changed: [0, 1, 2, 3], before: null }); },
        focusAfter: () => $('which'),
      });
      [['eight', 'Lesson 8’s eight examples'], ['mail', 'The auditor’s mail, first m messages']].forEach(([v, t]) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.dataset.world = v;
        b.addEventListener('click', () => { if (st.world === v) return; const before = current().names; st.world = v; st.last = null; render(); slotsChanged(v === 'mail' ? null : before.map(() => null)); });
        $('worlds').append(b);
      });
      [['move', 'Drag a message'], ['delete', 'Delete a message'], ['junk', 'Add junk'], ['keep', 'Add keep']].forEach(([v, t]) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.dataset.tool = v;
        b.addEventListener('click', () => { st.tool = v; render(); });
        $('tools').append(b);
      });
      $('delete').addEventListener('click', () => {
        if (!st.predicted) return;
        const name = Math.round(Number($('which').value)), i = st.S.findIndex(o => o.name === name);
        if (i < 0) { $('why').textContent = `There is no message ${name} in the sequence now.`; return; }
        removeAt(i);
      });
      $('m').addEventListener('input', () => { const before = current().names; st.m = Number($('m').value); render(); slotsChanged(before); });
      $('noise').addEventListener('click', () => { const before = current().names; st.noise = !st.noise; render(); slotsChanged(before); });
      $('pin').addEventListener('click', () => { const cur = current(); st.pin = { world: st.world, box: cur.a.box, names: cur.names.slice() }; render(); });
      $('reset').addEventListener('click', () => { Object.assign(st, fresh1(), { pin: null }); render(); animate(1.2, 'slots', { changed: [0, 1, 2, 3], before: null }); $('reset').focus(); });
      canvas.style.touchAction = 'none';
      canvas.addEventListener('pointerdown', e => {
        if (!st.predicted || st.world !== 'eight') return;
        const p = toPlot(e), i = hit(p);
        if (st.tool === 'delete') { removeAt(i); return; }
        if (st.tool === 'junk' || st.tool === 'keep') {
          if (!p.inside) return;
          const before = current().names, name = st.nextName++;
          st.S.push({ x: p.v.map(round2), y: st.tool === 'junk' ? 1 : 0, name });
          const after = current().names;
          st.last = { kind: 'add', name, y: st.tool === 'junk' ? 1 : 0, listChanged: JSON.stringify(before) !== JSON.stringify(after) };
          render(); slotsChanged(before); return;
        }
        if (i < 0) return;
        drag = { i, before: current().names, id: e.pointerId };
        canvas.setPointerCapture(e.pointerId);
      });
      canvas.addEventListener('pointermove', e => {
        if (!drag || e.pointerId !== drag.id) return;
        const p = toPlot(e);
        st.S[drag.i].x = p.v.map(round2);
        st.last = { kind: 'move', name: st.S[drag.i].name };
        anim = null; render();
      });
      const end = e => { if (!drag || e.pointerId !== drag.id) return; const before = drag.before; drag = null; render(); slotsChanged(before); };
      canvas.addEventListener('pointerup', end);
      canvas.addEventListener('pointercancel', end);
    } else {
      ['explore-controls', 'pin', 'jump', 'reset', 'key-explore'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls', 'key-fix'].forEach(k => { $(k).hidden = false; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const drop = M.dropOne(5);
      K.ask(q, {
        question: 'One prediction before you build. Take the six-slot box scheme of the snippet that printed 6 0, and drop one slot: the largest misspellings (size 5). Run it on the same test, 300 random true boxes with 500 messages each. In how many of the 300 runs does the rebuilt box make a mistake?',
        options: [['0', 'None: a missing slot only bites in rare edge cases'], ['90', 'About 90, under a third'], ['240', 'About 240, most of them'], ['300', 'All 300']],
        right: '90',
        hints: {
          0: 'Your “none” says the junk message with the most misspellings is always kept by some other slot. It is kept only when it is also an extreme in capitals or links. Is that every time?',
          240: 'Your 240 says the scheme fails in most runs. Some runs cannot fail at all: think of a run with no junk, or one where the message with the most misspellings also has the fewest links.',
          300: 'Your 300 says every run catches the missing slot. What does the rebuilt box get wrong in a run with no junk messages at all?',
        },
        explain: `${drop.failures} of ${drop.runs}: under a third. In ${drop.noJunk} runs there is no junk at all, and in ${drop.keptElsewhere} more the message with the most misspellings is also an extreme in capitals or links, so another slot keeps it anyway. The scheme fails only in the other ${drop.failures}, but that is enough: a compression scheme must work for every sequence, so the lab below does not sample. When a scheme can fail, it builds the sequence where it does.`,
        onSolved: () => { st.predicted = true; render(); animate(0.9, 'lift'); },
        focusAfter: () => host.querySelector('[data-slot]'),
      });
      const setM = v => { if (st.done || st.out) return; const n = Math.round(Number(v)); st.m = Number.isFinite(n) ? clamp(n, M.SLIDER[0], M.SLIDER[1]) : st.m; render(); };
      $('labels-r').addEventListener('input', () => setM($('labels-r').value));
      $('labels-n').addEventListener('change', () => setM($('labels-n').value));
      $('file').addEventListener('click', file);
      $('next').addEventListener('click', goCase);
      $('retry').addEventListener('click', goCase);
      $('another').addEventListener('click', goCase);
    }
    render();
    return { host };
  }

  mount(document.getElementById('lab'), 'explore');
  const start = document.getElementById('start-act2');
  if (start) start.addEventListener('click', () => {
    const m = document.getElementById('act2-mount'), host = document.createElement('div');
    host.className = 'lab'; host.id = 'lab2';
    m.replaceWith(host);
    mount(host, 'fix');
    host.querySelector('.k-ask button').focus();
  });
})();
