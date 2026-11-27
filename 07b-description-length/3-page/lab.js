/* Span drawing adapted from the iwrzwr visual archive, Nested Span (Procedural Marks). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, D = window.DlModel;
  const BAR = D.BAR, BUDGET = 1500, MAXM = 3000, WINDOW = 50, AXIS = 0.6;
  const NAMES = { 1: 'F', 2: 'L', 3: 'U', 4: 'N', 5: 'A', 6: 'R', 20: 'P' };
  const LONG = { 1: '“FREE”', 2: 'a link', 3: 'unknown sender', 4: 'sent at night', 5: 'an attachment', 6: 'a reply', 20: 'asks for a password' };
  const PRESETS = {
    junk: { tests: [], d: 1 },
    u: { tests: [[3, 1]], d: 0 },
    help: { tests: [[20, 1], [3, 1]], d: 0 },
    f: { tests: [[3, 1], [1, 0], [2, 1], [5, 0], [4, 1]], d: 0 },
  };
  const PRESET_NAME = { junk: 'everything is junk', u: 'unknown sender, junk', help: 'the help desk list', f: 'f' };
  const PRESET_SHORT = { junk: 'all junk', u: 'U → junk', help: 'help desk', f: 'f' };
  const CASES = [
    { tests: [[20, 1], [3, 1]], d: 0 },
    { tests: [[20, 1], [2, 1]], d: 0 },
    { tests: [[20, 1], [1, 1]], d: 0 },
  ];
  const MODE_NAME = { signed: 'by size, signed weights', halves: 'by size, w(n) = 2⁻ⁿ', all20: 'by size, all on size 20', even: 'by size, even 1/20', mdl: 'by bits, MDL' };

  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const num = n => n.toLocaleString('en-US');
  const f4 = v => v.toFixed(4);
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const sup = n => String(n).split('').map(ch => SUP[ch]).join('');
  const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
  const sub = n => String(n).split('').map(ch => SUB[ch]).join('');
  function sci(x, d = 2) {
    let e = Math.floor(Math.log10(x)), mant = x / 10 ** e;
    if (Number(mant.toFixed(d)) >= 10) { e++; mant /= 10; }
    return `${mant.toFixed(d)} × 10${sup(e)}`;
  }
  const weightText = b => (b <= 10 ? `1/${num(2 ** b)}` : sci(2 ** -b, 3));
  const classText = n => (n <= 6 ? num(D.sizeH(n)) : sci(D.sizeH(n), 1));
  const same = (a, b) => a.d === b.d && a.tests.length === b.tests.length && a.tests.every(([j, y], i) => b.tests[i][0] === j && b.tests[i][1] === y);
  const copy = h => ({ tests: h.tests.map(t => t.slice()), d: h.d });
  const lab = y => (y ? 'junk' : 'keep');
  function listText(h) {
    const key = Object.keys(PRESETS).find(k => same(PRESETS[k], h));
    const body = h.tests.length ? `${h.tests.map(([j, y]) => `${NAMES[j]} → ${lab(y)}`).join(', ')}; otherwise ${lab(h.d)}` : `everything is ${lab(h.d)}`;
    return key && key !== 'junk' ? `${body} (${PRESET_NAME[key]})` : body;
  }
  const signedGap = (h, m) => { const n = D.sizeOf(h); return D.srmGap(n, m, D.WEIGHTS.signed(n)); };
  const chanceText = p => (p < 0.005 ? 'fewer than 1 batch in 100' : `about ${Math.round(p * 100)} batches in 100`);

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

  function showCode(el, h, caption) {
    el.replaceChildren();
    if (caption) el.append(rich(document.createElement('span'), [caption]));
    D.code(h).forEach((p, i, all) => {
      const s = document.createElement('span');
      s.className = `k-${p.role === 'default' ? 'label' : p.role}`;
      s.textContent = p.bits;
      el.append(s);
      if (p.role === 'label' || (p.role === 'end')) { const g = document.createElement('span'); g.className = 'k-gapc'; el.append(g); }
      if (i === all.length - 1) el.append(` · ${D.bitsOf(h)} bits`);
    });
    el.setAttribute('aria-label', `Codeword ${D.codeString(h)}, ${D.bitsOf(h)} bits: flag bits, feature codes, label bits, then the end flag and the default.`);
  }

  function segments(h) {
    const out = [];
    h.tests.forEach(([j, y], t) => out.push({ bits: '1' + D.gamma(j) + y, label: `test ${t + 1}: ${NAMES[j]} → ${lab(y)}` }));
    out.push({ bits: '0' + h.d, label: `end: otherwise ${lab(h.d)}` });
    return out;
  }
  function nestSpans(parent, bits) {
    const spans = [];
    let lo = parent[0], w = parent[1] - parent[0];
    for (const ch of bits) { w /= 2; if (ch === '1') lo += w; spans.push([lo, lo + w]); }
    return spans;
  }
  function bracket(s, x0, x1, y, color, width = 1.5, dash = [], alpha = 1, leg = 3) {
    const r = Math.max(x1, x0 + 2);
    s.pen.line([[x0, y + leg], [x0, y], [r, y], [r, y + leg]], color, width, dash, alpha);
  }
  function plate(s, text, x, y, opts) {
    const { ctx } = s;
    const family = getComputedStyle(root).getPropertyValue(opts.font === 'ui' ? '--font-ui' : '--font-mono').trim();
    ctx.font = `${opts.weight || 400} ${opts.size}px ${family}`;
    const tw = ctx.measureText(text).width, x0 = opts.align === 'right' ? x - tw : x;
    s.pen.rect(x0 - 3, y - opts.size, tw + 6, opts.size + 8, s.c.paper);
    s.pen.text(text, x, y, opts);
  }

  const ladderRowH = len => 20 + 5 + len * 5 + 4 + 18;
  const ladderHeight = h => segments(h).reduce((a, sg) => a + ladderRowH(sg.bits.length), 0);

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('dl-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');

    const st = explore
      ? { predicted: false, list: copy(PRESETS.help), m: 1500, seed: 7, resamples: 0, S: D.stream(7, MAXM), cum: null, shown: 0, flash: -1, pinned: null }
      : { predicted: false, mode: 'signed', labels: 1500, caseN: 0, draws: 0, run: null, solved: false, first: null, shown: 1 };

    function cumErrors() {
      if (st.cum) return st.cum;
      const c = new Int32Array(MAXM + 1);
      for (let i = 0; i < MAXM; i++) c[i + 1] = c[i] + (D.predictPattern(st.list, st.S.pat[i]) !== st.S.y[i] ? 1 : 0);
      return (st.cum = c);
    }
    function firstClear(gapAt) {
      const c = cumErrors();
      for (let m = 30; m <= MAXM; m += 10) if (c[m] / m + gapAt(m) <= BAR) return m;
      return 0;
    }
    function measures(h, m) {
      const ls = h === st.list ? cumErrors()[m] / m : null, sg = signedGap(h, m), mg = D.mdlGap(D.bitsOf(h), m);
      return { ls, sg, mg, srm: ls === null ? null : ls + sg, mdl: ls === null ? null : ls + mg };
    }

    let caseInfo = null;
    function setCase(n) {
      const truth = CASES[n % CASES.length], bits = D.bitsOf(truth);
      let low = BUDGET;
      for (let m = BUDGET; m >= 30 && D.passChance(bits, m) >= 0.9; m--) low = m;
      const start = Math.ceil(low / 10) * 10;
      caseInfo = { truth, bits, start, end: start + WINDOW };
    }
    if (!explore) setCase(0);

    const loop = K.loop(host, dt => {
      if (explore) {
        const total = D.bitsOf(st.list);
        st.shown = Math.min(total, st.shown + dt * 14);
        stage.redraw();
        if (st.shown >= total) { loop.stop(); st.flash = -1; stage.redraw(); }
      } else {
        st.shown = Math.min(1, st.shown + dt / 1.2);
        stage.redraw();
        if (st.shown >= 1) { loop.stop(); render(); }
      }
    });
    function grow(from) {
      if (explore) {
        st.shown = Math.min(st.shown, from);
        if (K.reduced.matches) { st.shown = D.bitsOf(st.list); return; }
        loop.start();
      } else {
        if (K.reduced.matches) { st.shown = 1; return; }
        st.shown = 0; loop.start();
      }
    }
    const busy = () => (explore ? st.shown < D.bitsOf(st.list) : Boolean(st.run) && st.shown < 1);

    function drawExplore(s) {
      const { pen, c, w } = s, fig = size('--text-fig'), micro = size('--text-micro'), pad = 16;
      const X = v => pad + (w - 2 * pad) * v, h = st.list, shown = Math.floor(st.shown);
      pen.text('the list’s stretch of the line from 0 to 1', pad, 16, { align: 'left', color: c.ink, size: micro, font: 'ui', weight: 600 });
      const yl = 50;
      pen.line([[X(0), yl], [X(1), yl]], c.soft, 1);
      [0, 0.5, 1].forEach(v => { pen.line([[X(v), yl - 4], [X(v), yl + 4]], c.soft, 1); pen.text(String(v), X(v), yl - 10, { color: c.soft, size: fig, align: v === 0 ? 'left' : v === 1 ? 'right' : 'center' }); });
      const marks = Object.keys(PRESETS).map(k => ({ k, sp: D.span(PRESETS[k]) })).sort((a, b) => a.sp[0] - b.sp[0]);
      marks.forEach(({ k, sp }, i) => {
        const x0 = X(sp[0]), x1 = X(sp[0] + sp[1]);
        s.pen.line([[x0, yl + 12], [x0, yl + 8], [Math.max(x1, x0 + 2), yl + 8], [Math.max(x1, x0 + 2), yl + 12]], c.soft, 1);
        const ty = yl + 26 + (i % 2) * 15, tx = Math.min(Math.max((x0 + x1) / 2, pad + 30), w - pad - 30);
        pen.text(PRESET_SHORT[k], tx, ty, { color: c.soft, size: fig });
      });
      const code = D.codeString(h).slice(0, shown);
      const mine = nestSpans([0, 1], code), cur = mine.length ? mine[mine.length - 1] : [0, 1];
      if (st.pinned) { const p = D.span(st.pinned.h); bracket(s, X(p[0]), X(p[0] + p[1]), yl - 9, c.input, 2, [4, 3], 1, 5); }
      bracket(s, X(cur[0]), X(cur[1]), yl - 5, c.input, 2.5, [], 1, 5);
      let top = yl + 66, from = [0, 1], done = 0;
      segments(h).forEach((sg, r) => {
        const len = sg.bits.length, base = top + 20, wpx = w - 2 * pad;
        const visible = Math.max(0, Math.min(len, shown - done));
        const L = v => pad + wpx * (v - from[0]) / (from[1] - from[0]);
        pen.line([[pad, base], [w - pad, base]], c.soft, 1);
        const spans = nestSpans(from, sg.bits.slice(0, visible));
        spans.forEach(([a, b], i) => {
          const last = done + i === shown - 1, y = base + 5 + i * 5;
          bracket(s, L(a), L(b), y, last ? c.input : c.ink, last ? 2 : 1.25, [], last ? 1 : 0.8);
          if (last && st.flash >= 0 && busy()) { const edge = sg.bits[i] === '0' ? L(b) : L(a); pen.line([[edge, y - 3], [edge, y + 4]], c.accent, 2); }
        });
        plate(s, `${sg.label}, ${len} bits`, pad, top + 12, { align: 'left', color: c.ink, size: fig });
        if (r) plate(s, `zoom × 2${sup(done)}`, w - pad, top + 12, { align: 'right', color: c.soft, size: fig });
        const bottom = base + 5 + len * 5 + 4;
        if (visible === len && r < segments(h).length - 1) {
          const [a, b] = spans[spans.length - 1], y = base + 5 + (len - 1) * 5 + 3;
          pen.line([[L(a), y], [pad, bottom + 18 + 20]], c.soft, 1, [3, 3]);
          pen.line([[L(b), y], [w - pad, bottom + 18 + 20]], c.soft, 1, [3, 3]);
        }
        if (visible === len) from = spans[spans.length - 1];
        done += len; top = bottom + 18;
      });
      drawPrices(s, top + 8);
    }

    function drawPrices(s, top) {
      const { pen, c, w } = s, fig = size('--text-fig'), micro = size('--text-micro'), pad = 16, lw = 70, vw = 56;
      const A0 = pad + lw, A1 = w - pad - vw, X = v => A0 + (A1 - A0) * Math.min(v, AXIS) / AXIS;
      if (!st.predicted) {
        pen.text('the two gaps are hidden until you predict', w / 2, top + 40, { color: c.soft, size: micro, font: 'ui' });
        return;
      }
      const M = measures(st.list, st.m);
      pen.text(`at ${num(st.m)} labels on this draw`, pad, top + 14, { align: 'left', color: c.ink, size: micro, font: 'ui', weight: 600 });
      pen.line([[X(BAR), top + 24], [X(BAR), top + 92]], c.soft, 1.5, [4, 3]);
      pen.text('bar 0.20', X(BAR) + 4, top + 34, { align: 'left', color: c.soft, size: fig });
      const rows = [['by size', M.ls, M.srm, st.pinned && st.pinned.srm], ['by bits', M.ls, M.mdl, st.pinned && st.pinned.mdl]];
      rows.forEach(([name, ls, bound, pin], i) => {
        const y = top + 52 + i * 28;
        pen.text(name, pad, y + 4, { align: 'left', color: c.ink, size: fig, font: 'ui' });
        pen.rect(X(0), y - 3, Math.max(1, X(ls) - X(0)), 8, c.soft, 0.45);
        bracket(s, X(ls), X(bound), y - 7, c.ink, 1.5, [], 1, 5);
        if (bound > AXIS) pen.text('›', X(AXIS) + 2, y - 2, { align: 'left', color: c.ink, size: micro });
        if (pin) bracket(s, X(0), X(pin), y - 11, c.input, 1.5, [4, 3], 1, 3);
        pen.text(f4(bound), w - pad, y + 4, { align: 'right', color: bound > BAR ? c.accentInk : c.ink, size: fig, weight: 600 });
      });
      [0, 0.2, 0.4, 0.6].forEach(v => { pen.line([[X(v), top + 100], [X(v), top + 104]], c.soft, 1); pen.text(v.toFixed(1), X(v), top + 118, { color: c.soft, size: fig }); });
    }
    const exploreHeight = () => 50 + 66 + ladderHeight(st.list) + 8 + 126;

    function fixRows(run) {
      const rows = run.res.rows;
      if (run.mode === 'mdl') return rows.map(r => ({ ...r, name: `${r.key} bits` }));
      const out = [];
      const mid = rows.filter(r => r.key >= 7 && r.key <= 19);
      rows.filter(r => r.key <= 6).forEach(r => out.push({ ...r, name: `size ${r.key}` }));
      if (mid.length) { const b = mid.reduce((a, q) => (q.bound < a.bound ? q : a)); out.push({ ...b, name: '7 to 19' }); }
      rows.filter(r => r.key === 20).forEach(r => out.push({ ...r, name: 'size 20' }));
      return out;
    }
    function drawFix(s) {
      const { pen, c, w } = s, fig = size('--text-fig'), micro = size('--text-micro'), pad = 16, lw = 72, vw = 56;
      const A0 = pad + lw, A1 = w - pad - vw, X = v => A0 + (A1 - A0) * Math.min(v, AXIS) / AXIS, run = st.run;
      pen.text('candidates on this batch: fit, gap, bound', pad, 16, { align: 'left', color: c.ink, size: micro, font: 'ui', weight: 600 });
      if (!st.predicted || !run) {
        pen.text(st.predicted ? 'no labels drawn yet' : 'hidden until you predict', w / 2, 60, { color: c.soft, size: micro, font: 'ui' });
        return;
      }
      const rows = fixRows(run), u = st.shown, e = 1 - (1 - u) ** 3, bottom = 40 + rows.length * 26;
      pen.text(`${num(run.m)} labels`, w - pad, 16, { align: 'right', color: c.soft, size: fig });
      pen.line([[X(BAR), 40], [X(BAR), bottom]], c.soft, 1.5, [4, 3]);
      pen.text('0.20', X(BAR), 36, { color: c.soft, size: fig });
      rows.forEach((r, i) => {
        const y = 52 + i * 26, ships = r.key === run.res.best.key && Math.abs(r.bound - run.res.best.bound) < 1e-12;
        if (ships && u >= 1) pen.rect(pad - 4, y - 14, w - 2 * pad + 8, 24, c.paper2, 1);
        pen.text(ships && u >= 1 ? `${r.name} ships` : r.name, pad, y + 4, { align: 'left', color: c.ink, size: fig, font: 'ui', weight: ships && u >= 1 ? 600 : 400 });
        const ls = r.ls * e, bound = r.ls * e + r.gap * e;
        pen.rect(X(0), y - 3, Math.max(1, X(ls) - X(0)), 8, c.soft, 0.45);
        bracket(s, X(ls), X(bound), y - 7, c.ink, ships && u >= 1 ? 2.5 : 1.5, [], 1, 5);
        if (bound > AXIS) pen.text('›', X(AXIS) + 2, y - 2, { align: 'left', color: c.ink, size: micro });
        if (u >= 1) pen.text(f4(r.bound), w - pad, y + 4, { align: 'right', color: r.bound > BAR ? c.accentInk : c.ink, size: fig, weight: ships ? 600 : 400 });
      });
      [0, 0.2, 0.4, 0.6].forEach(v => { pen.line([[X(v), bottom + 6], [X(v), bottom + 10]], c.soft, 1); pen.text(v.toFixed(1), X(v), bottom + 24, { color: c.soft, size: fig }); });
    }
    const fixHeight = () => (st.predicted && st.run ? 40 + fixRows(st.run).length * 26 + 34 : 90);

    const stage = K.stage(canvas, s => (explore ? drawExplore(s) : drawFix(s)), { height: () => (explore ? exploreHeight() : fixHeight()) });

    function regionText() {
      const h = st.list, m = st.m, M = measures(h, m), ratio = M.sg / M.mg;
      const parts = [];
      if (m === 30) parts.push('The fewest labels, 30: the gaps alone are larger than the whole bar, so no list can be certified here, however well it fits.');
      else {
        if (m === MAXM) parts.push('The most labels, 3,000.');
        const a = M.srm <= BAR, b = M.mdl <= BAR;
        parts.push(a && b ? `Both bounds clear the bar at ${num(m)} labels.` : b ? `At ${num(m)} labels the bound by bits clears the bar and the bound by size does not.` : a ? `At ${num(m)} labels the bound by size clears the bar and the bound by bits does not.` : `Both bounds are over the bar at ${num(m)} labels.`);
      }
      if (M.ls > BAR) parts.push(`No gap can save this list: its fit alone, ${f4(M.ls)}, is over the bar.`);
      else {
        const x = firstClear(mm => D.mdlGap(D.bitsOf(h), mm)), y = firstClear(mm => signedGap(h, mm));
        parts.push(`On this draw the bound by bits first clears 0.20 at ${x ? `${num(x)} labels` : 'no label count up to 3,000'}, the bound by size at ${y ? `${num(y)} labels` : 'no label count up to 3,000'}.`);
      }
      parts.push(ratio >= 1
        ? `The gap by size is ${ratio.toFixed(2)} times the gap by bits, at every m: both shrink like 1/√m, and neither reads a label.`
        : `The gap by bits is ${(1 / ratio).toFixed(2)} times the gap by size, at every m: both shrink like 1/√m, and neither reads a label.`);
      return parts.join(' ');
    }

    function exploreRender() {
      const h = st.list, n = D.sizeOf(h), b = D.bitsOf(h), on = st.predicted;
      host.querySelectorAll('[data-preset]').forEach(btn => { btn.disabled = !on; btn.setAttribute('aria-pressed', String(same(PRESETS[btn.dataset.preset], h))); });
      const used = new Set(h.tests.map(([j]) => j)), sel = $('feat'), keepSel = sel.value;
      sel.replaceChildren(...D.FEATS.filter(j => !used.has(j)).map(j => { const o = document.createElement('option'); o.value = j; o.textContent = `${j} ${NAMES[j]}: ${LONG[j]}`; return o; }));
      if ([...sel.options].some(o => o.value === keepSel)) sel.value = keepSel;
      sel.disabled = !on || !sel.options.length;
      host.querySelectorAll('[data-add]').forEach(btn => { btn.disabled = !on || !sel.options.length; });
      $('default').textContent = `Otherwise: ${lab(h.d)}`; $('default').disabled = !on;
      $('tests').replaceChildren(...h.tests.map(([j, y], i) => {
        const li = document.createElement('li'), t = document.createElement('span'), rm = document.createElement('button');
        t.textContent = `${i + 1}. ${NAMES[j]} (${LONG[j]}) → ${lab(y)}`;
        rm.type = 'button'; rm.className = 'quiet'; rm.textContent = 'Remove'; rm.disabled = !on;
        rm.setAttribute('aria-label', `Remove test ${i + 1}, ${NAMES[j]} → ${lab(y)}`);
        rm.addEventListener('click', () => { st.list.tests.splice(i, 1); changed(); $('feat').focus(); });
        li.append(t, rm); return li;
      }));
      $('m').value = st.m; $('m').disabled = !on; $('m-out').textContent = num(st.m);
      ['pin', 'resample', 'reset'].forEach(k => { $(k).disabled = !on; });
      $('key-pin').hidden = !st.pinned;
      showCode($('code'), h);
      const sp = D.span(h);
      const lines = [div([listText(h)]), div([`size n(h) = ${n}, |H${sub(n)}| = ${classText(n)} lists · ${b} bits, weight 2${sup(-b)} = ${weightText(b)}, stretch from ${sp[0].toFixed(5)}`])];
      if (on) {
        const M = measures(h, st.m);
        lines.push(div([`gap by size (signed weights) ${f4(M.sg)} · gap by bits ${f4(M.mg)}`]));
        lines.push(div([`this draw: L`, ['sub', 'S'], ` ${f4(M.ls)} · bound by size `, ['span', f4(M.srm), M.srm > BAR ? 'changed' : ''], ' · bound by bits ', ['span', f4(M.mdl), M.mdl > BAR ? 'changed' : ''], ` · true risk ${D.trueRisk(h).toFixed(3)}`]));
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = !on ? 'Answer the question above to open the lab. It starts on the help desk list at 1,500 labels.' : regionText();
      $('compare').hidden = !st.pinned || !on;
      if (st.pinned && on) {
        const p = st.pinned, M = measures(h, st.m);
        $('compare').textContent = `Pinned: ${listText(p.h)} at ${num(p.m)} labels, gaps ${f4(p.sg)} by size and ${f4(p.mg)} by bits, bounds ${f4(p.srm)} and ${f4(p.mdl)}. Now: gaps ${f4(M.sg)} and ${f4(M.mg)}, bounds ${f4(M.srm)} and ${f4(M.mdl)}.`;
      }
      canvas.setAttribute('aria-label', `The line from 0 to 1 with the stretch owned by ${listText(h)}: ${b} bits, width ${weightText(b)}, starting at ${sp[0].toFixed(5)}. One row per test zooms into the stretch, one bracket per bit.${on ? ` Below, the two bounds at ${num(st.m)} labels against the bar 0.20.` : ''}`);
    }

    function fixWhy() {
      const run = st.run;
      if (!st.predicted) return 'Answer the question above to unlock the controls.';
      if (!run) return 'Choose how to share the budget and how many labels a batch gets, then press “Draw labels”. Each press draws a fresh batch.';
      if (busy()) return `The help desk labels ${num(run.m)} messages…`;
      const best = run.res.best, b = best.bound, bits = D.bitsOf(best.h), right = run.risk <= D.NOISE + 1e-9, ci = caseInfo;
      const over = run.m > BUDGET, pass = b <= BAR, p = D.passChance(bits, run.m);
      if (pass && over) return `Certified at ${f4(b)}, but with ${num(run.m)} labels a batch, more than the 1,500 the help desk can pay for.`;
      if (run.mode !== 'mdl') {
        if (pass) return `Certified at ${f4(b)} on this batch, but that was luck: by size, the help desk list pays for its whole size class.`;
        if (best.key === 20) return `The right list, and a bound of ${f4(b)}: its gap, ${f4(best.gap)}, is priced for all ${classText(20)} lists of size 20.${run.mode === 'all20' ? ' Even the whole budget on size 20 leaves that much.' : ''}`;
        return `Certified only what lists without the password test can do: bound ${f4(b)}, and none of them gets below a true risk of 0.3.`;
      }
      if (!right && !pass) return `At ${num(run.m)} labels MDL ships a ${bits}-bit list without the password test: bound ${f4(b)}. The password test’s bits are not yet paid for by its fit.`;
      if (!pass && run.m < ci.start) return `The right list, but at this many labels its ${bits} bits still cost more than the bar allows: gap ${f4(best.gap)} at your ${num(run.m)} labels, so the bound is ${f4(b)}.`;
      if (!pass) return `An unlucky batch: bound ${f4(b)}. At ${num(run.m)} labels MDL clears the bar on ${chanceText(p)}; this was one of the others. Draw a fresh batch with the same plan.`;
      if (run.m < ci.start) return p < 0.5
        ? `The reviewer would sign this batch: bound ${f4(b)}. But it was luck: at ${num(run.m)} labels MDL clears 0.20 on only ${chanceText(p)}, and the deal asks for at least 9 in 10. Plan for a typical batch.`
        : `The reviewer would sign this batch: bound ${f4(b)}. But at ${num(run.m)} labels MDL clears 0.20 on ${chanceText(p)}, short of the 9 in 10 the deal asks for.`;
      if (run.m > ci.end) return `Certified at ${f4(b)}, and at ${num(run.m)} labels MDL clears the bar on ${chanceText(p)}. The reviewer signs, but the help desk pays for every label: the deal asks for the cheapest plan that clears the bar on at least 9 batches in 10, and ${chanceText(p)} buys more certainty than that.`;
      return `Certified at ${f4(b)}, and at ${num(run.m)} labels MDL clears the bar on ${chanceText(p)}: a plan the help desk can run every week.`;
    }

    let counting = 0;
    function countDown(el, from, to, id) {
      if (el.dataset.run === String(id)) return;
      el.dataset.run = String(id);
      cancelAnimationFrame(counting);
      if (K.reduced.matches) { el.textContent = f4(to); return; }
      const t0 = performance.now(), span = 900;
      const step = now => {
        const u = Math.min(1, (now - t0) / span), e = 1 - (1 - u) ** 3;
        el.textContent = f4(from + (to - from) * e);
        if (u < 1) counting = requestAnimationFrame(step);
      };
      counting = requestAnimationFrame(step);
    }

    function fixRender() {
      const run = st.run, done = run && !busy(), on = st.predicted;
      host.querySelectorAll('[data-mode]').forEach(btn => { btn.setAttribute('aria-pressed', String(btn.dataset.mode === st.mode)); btn.disabled = !on; });
      $('labels').value = st.labels; $('labels').disabled = !on; $('draw').disabled = !on || busy();
      $('labels-out').textContent = num(st.labels);
      $('task-text').textContent = st.caseN === 0
        ? 'The reviewer’s deal for the help desk: the shipped list needs a certificate of at most 0.20 at δ = 0.05, and the plan (how the budget is shared, and how many labels a batch gets) is written down before any labels are drawn. A batch may cost at most 1,500 labels, and labels cost money: the help desk wants the cheapest plan that clears the bar on at least 9 batches in 10. Every draw is a fresh batch.'
        : 'A new phishing campaign: the password test still matters, but the second trick has changed, and the truth is hidden. Same deal: certificate at most 0.20, at most 1,500 labels a batch, and the cheapest plan that clears the bar on at least 9 batches in 10.';
      rich($('plan'), [['p', `Plan: ${MODE_NAME[st.mode]}, ${num(st.labels)} labels a batch.`], ['p', st.labels > BUDGET ? 'Over the help desk’s budget of 1,500 labels a batch.' : `Within the budget of 1,500 labels a batch.${st.draws ? ` Batches drawn so far: ${st.draws}.` : ''}`]]);
      const parts = [div([`${MODE_NAME[done ? run.mode : st.mode]} · ${num(done ? run.m : st.labels)} labels`])];
      if (done) {
        const best = run.res.best;
        parts.push(div([`ships: ${listText(best.h)} · size ${D.sizeOf(best.h)}, ${D.bitsOf(best.h)} bits`]));
        parts.push(div(['certificate ', ['span', f4(best.bound), best.bound > BAR ? 'changed' : ''], ` = L`, ['sub', 'S'], ` ${f4(best.ls)} + gap ${f4(best.gap)} (bar 0.20)`]));
      } else parts.push(div([on && run ? 'labelling…' : 'no batch drawn yet']));
      $('result').replaceChildren(...parts);
      $('why').textContent = fixWhy();
      if (done) showCode($('code'), run.res.best.h, 'shipped codeword: '); else $('code').replaceChildren();
      $('code').hidden = !done;
      K.meter($('meter'), done ? run.risk : 0, { max: 0.4, known: Boolean(done), text: done ? `${(run.risk * 100).toFixed(1)}%` : '?' });
      $('meter').classList.toggle('k-ok', Boolean(done && st.solved));
      $('win').hidden = !(done && st.solved);
      $('another').hidden = !(done && st.solved);
      if (done && st.solved) {
        const best = run.res.best, p = D.passChance(D.bitsOf(best.h), run.m);
        rich($('win-cert'), ['MDL with ', ['b', `${num(run.m)} labels`], ' a batch: on this batch it ships ', listText(best.h), ` with certificate `, ['b', f4(best.bound)], `, and at this label count it clears the bar on ${chanceText(p)}.`]);
        $('win-first-wrap').hidden = st.first.id === run.id;
        $('win-first').textContent = `${f4(st.first.bound)} (${MODE_NAME[st.first.mode]}, ${num(st.first.m)} labels)`;
        countDown($('win-now'), st.first.bound, best.bound, run.id);
        $('win-story').textContent = `Next week 1,000 messages reach the help desk, and the list files ${Math.round(run.risk * 1000)} of them wrong, the ones whose labels users would flip themselves. The certificate promised at most ${Math.round(best.bound * 1000)}, and the help desk pays for ${num(run.m)} labels a batch instead of 1,500.`;
        document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      }
      canvas.setAttribute('aria-label', done
        ? `${num(run.m)} labels. ${fixRows(run).map(r => `${r.name}: fit ${f4(r.ls)}, gap ${f4(r.gap)}, bound ${f4(r.bound)}`).join('; ')}. Ships ${listText(run.res.best.h)}.`
        : 'No batch drawn yet.');
    }

    function render() {
      if (explore) exploreRender(); else fixRender();
      stage.resize();
    }

    function changed() {
      st.cum = null;
      const code = D.codeString(st.list);
      let cp = 0;
      const old = st.prevCode || '';
      while (cp < old.length && cp < code.length && old[cp] === code[cp]) cp++;
      st.prevCode = code;
      st.flash = 0;
      grow(cp);
      render();
    }

    if (explore) {
      ['task', 'fix-controls', 'meter', 'another', 'win', 'key2'].forEach(k => { $(k).hidden = true; });
      st.prevCode = D.codeString(st.list); st.shown = st.prevCode.length;
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. The help desk list has two tests, size 20 and 18 bits. At 1,500 labels, which of its two gaps is smaller, and by roughly how much?',
        options: [['size', 'The size-based one, by about a third'], ['equal', 'They are about equal'], ['bits', 'The bit-based one, by about 0.07'], ['labels', 'It depends on the labels']], right: 'bits',
        hints: {
          size: 'For the size-based gap to be a third smaller, its logarithm would have to be the smaller one. It is 67.57, from the opening. The bit-based one puts the list’s 18 bits where the class and weight went, plus log(2/δ) = 3.69.',
          equal: 'Equal gaps at the same m would need equal numerators. The size-based one is 67.57; the bit-based one is the list’s bits plus log(2/δ) = 3.69.',
          labels: 'Neither gap reads a label. The size-based gap depends on the size, its weight, δ and m; the bit-based one on the bits, δ and m. Labels enter only the empirical risk.',
        },
        explain: 'By size, √(67.57/3,000) = 0.1501; by bits, √((18 + 3.69)/3,000) = 0.0850, smaller by 0.065. Neither reads a label. The lab is open: build lists test by test, watch the codeword and its stretch, and slide the label count.',
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => host.querySelector('[data-preset="help"]'),
      });
      host.querySelectorAll('[data-preset]').forEach(btn => btn.addEventListener('click', () => { st.list = copy(PRESETS[btn.dataset.preset]); changed(); }));
      host.querySelectorAll('[data-add]').forEach(btn => btn.addEventListener('click', () => {
        const j = Number($('feat').value);
        if (!j) return;
        st.list.tests.push([j, Number(btn.dataset.add)]);
        changed();
        const next = $('feat');
        (next.disabled ? $('default') : btn).focus();
      }));
      $('default').addEventListener('click', () => { st.list.d = 1 - st.list.d; changed(); });
      $('m').addEventListener('input', () => { st.m = Number($('m').value); render(); });
      $('pin').addEventListener('click', () => {
        const M = measures(st.list, st.m);
        st.pinned = { h: copy(st.list), m: st.m, ...M };
        render();
      });
      $('resample').addEventListener('click', () => {
        st.resamples++;
        st.seed = 1000 + st.resamples; st.S = D.stream(st.seed, MAXM); st.cum = null;
        render();
      });
      $('reset').addEventListener('click', () => {
        Object.assign(st, { list: copy(PRESETS.help), m: 1500, seed: 7, S: D.stream(7, MAXM), cum: null, pinned: null });
        changed(); $('reset').focus();
      });
    } else {
      ['explore-controls', 'pin', 'resample', 'jump', 'key1'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls', 'meter', 'key2'].forEach(k => { $(k).hidden = false; });
      $('code').hidden = true;
      $('reset').classList.add('quiet');
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const S300 = D.counts(D.stream(7, 300), 300), pr = D.ship('mdl', S300).best;
      K.ask(q, {
        question: 'One prediction before your first try. You switch to MDL but buy only 300 labels. What ships, and does the reviewer sign?',
        options: [['sign', 'The 18-bit help desk list, and the reviewer signs'], ['nosign', 'The 18-bit help desk list, but its bound is over 0.20'], ['seven', '“Unknown sender, junk”: at 300 labels its 7 bits win'], ['two', '“Everything is junk”: 2 bits are cheapest']], right: 'nosign',
        hints: {
          sign: 'To sign, the list’s empirical risk plus its gap must stay at or under 0.20. Its gap at 300 labels is √((18 + 3.69)/600) on its own; compare that with what is left of 0.20 after an empirical risk near 0.1.',
          seven: 'The 7-bit list’s gap at 300 labels is √((7 + 3.69)/600) = 0.13, but it has no password test, so it is wrong on about 3 labels in 10. Add the two and compare.',
          two: '“Everything is junk” costs 2 bits, a gap of 0.10 at 300 labels, but it is wrong on about 3 labels in 10. Add the two and compare.',
        },
        explain: `MDL ships the 18-bit list, with true risk 0.1. On the first batch it is wrong on ${Math.round(pr.ls * 300)} of the 300 labels, so its bound is ${f4(pr.ls)} + ${f4(pr.gap)} = ${f4(pr.bound)}: over 0.20, and the reviewer does not sign. Its gap alone eats almost the whole bar. Now choose a plan.`,
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => host.querySelector('[data-mode="signed"]'),
      });
      const clearRun = () => { st.run = null; st.shown = 1; };
      host.querySelectorAll('[data-mode]').forEach(btn => btn.addEventListener('click', () => { st.mode = btn.dataset.mode; clearRun(); render(); }));
      $('labels').addEventListener('input', () => { st.labels = Number($('labels').value); clearRun(); render(); });
      $('draw').addEventListener('click', () => {
        const seed = st.caseN === 0 && st.draws === 0 ? 7 : 7 + 101 * (st.draws + 1) + 1009 * st.caseN;
        st.draws++;
        const S = D.stream(seed, st.labels, caseInfo.truth), res = D.ship(st.mode, D.counts(S, st.labels));
        const risk = D.trueRisk(res.best.h, caseInfo.truth);
        st.run = { mode: st.mode, m: st.labels, res, risk, id: st.draws };
        st.solved = st.mode === 'mdl' && st.labels >= caseInfo.start && st.labels <= caseInfo.end && st.labels <= BUDGET && res.best.bound <= BAR;
        if (!st.first) st.first = { bound: res.best.bound, mode: st.mode, m: st.labels, id: st.draws };
        grow(); render();
      });
      const fresh = () => Object.assign(st, { mode: 'signed', labels: 1500, draws: 0, run: null, solved: false, first: null, shown: 1 });
      $('another').addEventListener('click', () => { st.caseN++; setCase(st.caseN); fresh(); render(); $('draw').focus(); });
      $('reset').addEventListener('click', () => { fresh(); render(); $('reset').focus(); });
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
