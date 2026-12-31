/* Window and code drawing adapted from the iwrzwr visual archive, Transcode Window (Signal Translations). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, M = window.CSModel, WORDS = M.WORDS;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = u => 1 - (1 - u) ** 3;
  const f3 = v => K.fmt(Math.abs(v) < 5e-4 ? 0 : v, 3);
  const cnt = v => (Number.isInteger(v) ? String(v) : String(v));
  const q = w => `‘${w}’`;
  const upper = t => t[0].toUpperCase() + t.slice(1);
  const ROOT2 = Math.SQRT2;
  const POS = 5, NEG = 2.5;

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

  function label(s, text, x, y, { color, align = 'left', weight = 400, font = 'mono', plate = false, lo = 2, hi = null } = {}) {
    const sz = size('--text-fig'), fam = getComputedStyle(root).getPropertyValue(font === 'mono' ? '--font-mono' : '--font-ui').trim();
    s.ctx.font = `${weight} ${sz}px ${fam}`;
    const w = s.ctx.measureText(text).width;
    let left = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    left = clamp(left, lo, (hi === null ? s.w - 2 : hi) - w);
    if (plate) s.pen.rect(left - 2, y - sz + 1, w + 4, sz + 3, s.c.paper, 0.9);
    s.pen.text(text, left, y, { align: 'left', color, size: sz, font, weight });
    return w;
  }

  function measureText(s, text, font = 'mono') {
    const fam = getComputedStyle(root).getPropertyValue(font === 'mono' ? '--font-mono' : '--font-ui').trim();
    s.ctx.font = `400 ${size('--text-fig')}px ${fam}`;
    return s.ctx.measureText(text).width;
  }

  const listMsg = (v, names = WORDS) => {
    const parts = v.map((c, i) => [c, i]).filter(([c]) => Math.abs(c) > 5e-7).map(([c, i]) => `${names[i]} ${f3(c)}`);
    return parts.length ? parts.join(', ') : 'nothing';
  };

  function layout(s, nOut) {
    const wide = s.w >= 600, x0 = 12, x1 = s.w - 12, labelW = wide ? 64 : 54;
    const rest = x1 - x0 - labelW;
    const msgW = rest * (wide ? (nOut === 2 ? 0.2 : 0.24) : 0.25), winW = rest * (wide ? 0.18 : 0.21);
    const blockH = wide ? s.h - 46 : (nOut === 2 ? (s.h - 80) / 2 : s.h - 46);
    const top = 34;
    const msg = { x: x0 + labelW, w: msgW };
    const win = { x: msg.x + msgW + 10, w: winW - 10 };
    const outX = win.x + win.w + 12, outW = x1 - outX;
    const outs = [];
    if (wide && nOut === 2) { const ow = (outW - 16) / 2; outs.push({ x: outX, w: ow, y: top, h: blockH }, { x: outX + ow + 16, w: ow, y: top, h: blockH }); }
    else { outs.push({ x: outX, w: outW, y: top, h: blockH }); if (nOut === 2) outs.push({ x: x0 + labelW, w: x1 - x0 - labelW, y: top + blockH + 34, h: blockH }); }
    return { wide, x0, x1, labelW, top, blockH, msg: { ...msg, y: top, h: blockH }, win: { ...win, y: top, h: blockH }, outs };
  }

  const rowY = (B, i, n = 6) => B.y + (i + 0.5) * (B.h / n);

  function wordLabels(s, L, B, names) {
    names.forEach((w, i) => label(s, w, L.x0, rowY(B, i, names.length) + 4, { color: s.c.soft, font: 'ui' }));
  }

  function barsPos(s, B, vals, { prog = 1, color, twin = null, n = 6 } = {}) {
    const sc = (B.w - 6) / POS, bh = Math.min(14, B.h / n * 0.5);
    s.pen.line([[B.x, B.y], [B.x, B.y + B.h]], s.c.soft, 1);
    vals.forEach((v, i) => {
      const y = rowY(B, i, n);
      if (twin && Math.abs(twin[i]) > 1e-9) {
        const tw = Math.min(twin[i], POS) * sc;
        s.ctx.save(); s.ctx.setLineDash([4, 3]); s.ctx.strokeStyle = s.c.soft; s.ctx.lineWidth = 1.5; s.ctx.strokeRect(B.x + 0.5, y - bh / 2 - 3, tw, bh + 6); s.ctx.restore();
      }
      if (Math.abs(v) < 1e-9) { s.pen.line([[B.x, y], [B.x + 4, y]], s.c.soft, 1); return; }
      const w = Math.min(v, POS) * sc * prog;
      s.pen.rect(B.x, y - bh / 2, w, bh, color || s.c.ink);
      const txt = f3(v), tw = measureText(s, txt);
      if (w + tw + 6 < B.w) label(s, txt, B.x + w + 4, y + 4, { color: s.c.ink, hi: B.x + B.w });
      else if (w > tw + 6) label(s, txt, B.x + w - tw - 3, y + 4, { color: s.c.paper });
    });
  }

  function barsSigned(s, B, vals, { prog = 1, pinned = null, n = 6 } = {}) {
    const zero = B.x + B.w * NEG / (NEG + POS), sc = (B.w - 6) / (NEG + POS), bh = Math.min(14, B.h / n * 0.5);
    s.pen.line([[zero, B.y], [zero, B.y + B.h]], s.c.soft, 1);
    vals.forEach((v, i) => {
      const y = rowY(B, i, n);
      if (pinned && Math.abs(pinned[i]) > 1e-9) {
        const pv = clamp(pinned[i], -NEG, POS) * sc;
        s.ctx.save(); s.ctx.setLineDash([4, 3]); s.ctx.strokeStyle = s.c.input; s.ctx.lineWidth = 1.5;
        s.ctx.strokeRect(Math.min(zero, zero + pv) + 0.5, y - bh / 2 - 3, Math.abs(pv), bh + 6); s.ctx.restore();
      }
      if (v === null || v === undefined) { label(s, '?', zero + 6, y + 4, { color: s.c.soft }); return; }
      if (Math.abs(v) < 5e-7) { s.pen.line([[zero, y], [zero + 4, y]], s.c.soft, 1); return; }
      const w = clamp(v, -NEG, POS) * sc * prog, neg = v < 0;
      s.pen.rect(neg ? zero + w : zero, y - bh / 2, Math.abs(w), bh, neg ? s.c.accent : s.c.ink);
      if (v > POS || v < -NEG) label(s, 'past the axis', neg ? B.x : B.x + B.w, y - bh / 2 - 2, { color: s.c.soft, align: neg ? 'left' : 'right' });
      const txt = f3(v);
      if (neg) label(s, txt, zero + 5, y + 4, { color: s.c.accentInk, lo: B.x, hi: B.x + B.w });
      else if (zero + w + 4 + measureText(s, txt) <= B.x + B.w) label(s, txt, zero + w + 4, y + 4, { color: s.c.ink });
      else label(s, txt, zero + w - 3, y + 4, { color: s.c.paper, align: 'right' });
    });
  }

  function windowZone(s, B, y, { prog = 1, title, n }) {
    const mid = B.x + B.w / 2, ymax = 5.2, half = B.w / 2 - 4;
    s.pen.line([[mid, B.y - 4], [mid, B.y + B.h + 4]], s.c.soft, 1.5, [], 0.8);
    s.pen.line([[mid - 4, B.y - 4], [mid + 4, B.y - 4]], s.c.soft, 1.5);
    s.pen.line([[mid - 4, B.y + B.h + 4], [mid + 4, B.y + B.h + 4]], s.c.soft, 1.5);
    const bh = Math.min(12, B.h / n * 0.45);
    y.forEach((v, k) => {
      const yy = B.y + (k + 0.5) * (B.h / n), w = clamp(v / ymax, -1, 1) * half * prog;
      for (let bit = 0; bit < 5; bit++) {
        const x = mid + Math.sign(w || 1) * (bit + 0.5) * (half / 5);
        const lit = Math.abs(w) >= (bit + 0.5) * (half / 5);
        s.pen.rect(x - 2, yy - bh / 2, 4, bh, lit ? s.c.ink : s.c.rule, lit ? 1 : 0.6);
      }
      if (Math.abs(v) < 5e-4) s.pen.dot(mid, yy, 2, s.c.ink);
    });
    if (title) label(s, title, mid, B.y - 16, { color: s.c.soft, font: 'ui', align: 'center' });
  }

  function markers(s, from, to, u) {
    from.forEach((a, i) => {
      const b = to[i % to.length], x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
      s.pen.dot(x, y, 3, s.c.accent);
    });
  }

  function drawTranscode(s, view) {
    const n = view.y.length, L = layout(s, view.outs.length), p = view.phase;
    label(s, view.msgTitle || 'message', L.msg.x, 18, { color: s.c.soft, font: 'ui' });
    wordLabels(s, L, L.msg, WORDS);
    barsPos(s, L.msg, view.x, { twin: view.twin });
    const pIn = clamp(p / 0.35), pCode = clamp((p - 0.3) / 0.3), pOut = clamp((p - 0.6) / 0.4);
    windowZone(s, L.win, view.y, { prog: ease(pCode), title: L.wide ? `W: ${n} numbers` : `W: ${n}`, n });
    view.outs.forEach((o, k) => {
      const B = L.outs[k];
      label(s, L.wide ? o.title : o.short, B.x, B.y - 16, { color: s.c.soft, font: 'ui', hi: B.x + B.w });
      if (!L.wide && k === 1) wordLabels(s, L, B, WORDS);
      barsSigned(s, B, o.v ? o.v : new Array(6).fill(null), { prog: o.v ? ease(pOut) : 1, pinned: k === 0 ? view.pinned : null });
    });
    if (p > 0 && p < 1) {
      const mid = L.win.x + L.win.w / 2, sc = (L.msg.w - 6) / POS;
      const srcs = view.x.map((v, i) => [v, i]).filter(([v]) => Math.abs(v) > 1e-9).map(([v, i]) => [L.msg.x + Math.min(v, POS) * sc, rowY(L.msg, i)]);
      const codes = view.y.map((_, k) => [mid, L.win.y + (k + 0.5) * (L.win.h / n)]);
      if (pIn < 1) markers(s, srcs, codes, ease(pIn));
      if (pOut > 0 && pOut < 1) {
        const B = L.outs[0], zero = B.x + B.w * NEG / (NEG + POS);
        markers(s, codes, WORDS.map((_, i) => [zero, rowY(B, i)]), ease(pOut));
      }
    }
  }

  function sliceGeom(s) {
    const pad = 16, uLo = -2.9, uHi = 3.5, wLo = -3.0, wHi = 1.9;
    const foot = s.w < 600 ? 40 : 0;
    const sc = Math.min((s.w - 2 * pad) / (uHi - uLo), (s.h - foot - 2 * pad - 10) / (wHi - wLo));
    const cx = s.w / 2 - ((uHi + uLo) / 2) * sc, cy = pad + 10 + wHi * sc;
    return { sc, at: (u, w) => [cx + u * sc, cy - w * sc], uLo, uHi, wLo, wHi };
  }

  function drawSlice(s, view) {
    const G = sliceGeom(s), at = G.at;
    s.pen.line([at(G.uLo, 0), at(G.uHi, 0)], s.c.soft, 1);
    s.pen.line([at(0, G.wLo), at(0, G.wHi)], s.c.soft, 1);
    for (let u = -2; u <= 3; u++) if (u) { const [x, y] = at(u, 0); s.pen.line([[x, y - 3], [x, y + 3]], s.c.soft, 1); label(s, String(u).replace('-', K.MINUS), x, y + 16, { color: s.c.soft, align: 'center' }); }
    [-2, -1, 1].forEach(t => { const [x, y] = at(0, ROOT2 * t); s.pen.line([[x - 3, y], [x + 3, y]], s.c.soft, 1); label(s, `t = ${String(t).replace('-', K.MINUS)}`, x - 6, y + 4, { color: s.c.soft, align: 'right' }); });
    const [ax, ay] = at(G.uHi, 0);
    label(s, 'free', ax, ay - 6, { color: s.c.soft, font: 'ui', align: 'right' });
    const [bx, by] = at(0, G.wHi);
    label(s, 'prize = winner = t', bx + 6, by + 4, { color: s.c.soft, font: 'ui' });
    s.pen.line([at(2 - 2.15, -2.15 * ROOT2), at(2 + 1.35, 1.35 * ROOT2)], s.c.ink, 2);
    const [lx, ly] = at(2 - 1.95, -1.95 * ROOT2);
    label(s, 'messages that store y', lx + 10, ly + 4, { color: s.c.ink, font: 'ui' });
    const rc = view.rc, rd = view.rd;
    if (rc > 0) {
      s.ctx.save(); s.ctx.setLineDash([5, 4]); s.ctx.strokeStyle = s.c.soft; s.ctx.lineWidth = 1.5;
      const [ox, oy] = at(0, 0); s.ctx.beginPath(); s.ctx.arc(ox, oy, rc * G.sc, 0, Math.PI * 2); s.ctx.stroke(); s.ctx.restore();
    }
    if (rd > 0) s.pen.line([at(rd, 0), at(0, rd / ROOT2), at(-rd, 0), at(0, -rd / ROOT2), at(rd, 0)], s.c.accent, 2);
    if (view.touchC) {
      const [x, y] = at(4 / 3, -2 * ROOT2 / 3); s.pen.ring(x, y, 6, s.c.ink, 1.5);
      if (s.w < 600) label(s, '○ round ball touches: t = −2/3', 12, s.h - 26, { color: s.c.ink });
      else label(s, 'round ball touches: t = −2/3', x + 10, y + 16, { color: s.c.ink, plate: true });
    }
    if (view.touchD) {
      const [x, y] = at(2, 0); s.pen.ring(x, y, 6, s.c.accentInk, 1.5);
      if (s.w < 600) label(s, '◇ cornered ball touches: t = 0', 12, s.h - 8, { color: s.c.accentInk });
      else label(s, 'cornered ball touches: t = 0', x + 10, y - 10, { color: s.c.accentInk, plate: true });
    }
    if (view.pin !== null) { const [x, y] = at(2 + view.pin, ROOT2 * view.pin); s.ctx.save(); s.ctx.setLineDash([3, 3]); s.pen.ring(x, y, 9, s.c.input, 1.5); s.ctx.restore(); }
    const [px, py] = at(2 + view.t, ROOT2 * view.t);
    s.pen.dot(px, py, 5, s.c.input);
  }

  function drawTests(s, view) {
    const wide = s.w >= 600, top = 34, rowsH = wide ? 170 : 150;
    const fake = { w: s.w, h: rowsH + 46, ctx: s.ctx, pen: s.pen, c: s.c };
    const n = view.y.length;
    const L = layout(fake, 1);
    label(s, wide ? view.title : `test ${view.k}`, L.msg.x, 18, { color: s.c.soft, font: 'ui' });
    wordLabels(s, L, L.msg, WORDS);
    barsPos(s, L.msg, view.x);
    windowZone(s, L.win, view.y, { prog: 1, title: wide ? `W: ${n} numbers` : `W: ${n}`, n });
    const B = L.outs[0];
    label(s, wide ? view.decName : 'decoded', B.x, B.y - 16, { color: s.c.soft, font: 'ui', hi: B.x + B.w });
    barsSigned(s, B, view.out);
    const ty = top + rowsH + (wide ? 30 : 44), x0 = 12, x1 = s.w - 12, cell = Math.min(18, (x1 - x0 - 5 * 8) / 30);
    const meas = `${view.done} of ${view.shown} back exactly${view.shown === 30 ? '' : ' so far'}`;
    if (wide) label(s, `measured on the 30 test messages: ${meas} (not a certificate)`, x0, ty - 8, { color: s.c.ink, font: 'ui' });
    else { label(s, 'measured, not a certificate:', x0, ty - 22, { color: s.c.ink, font: 'ui' }); label(s, meas, x0, ty - 6, { color: s.c.ink, font: 'ui' }); }
    for (let k = 0; k < 30; k++) {
      const g = Math.floor(k / 5), x = x0 + k * cell + g * 8, y = ty;
      if (k >= view.shown) { s.ctx.strokeStyle = s.c.rule; s.ctx.lineWidth = 1; s.ctx.strokeRect(x + 0.5, y + 0.5, cell - 3, cell - 3); continue; }
      const ok = view.marks[k];
      s.pen.rect(x, y, cell - 2, cell - 2, ok ? s.c.ink : s.c.accent);
    }
    WORDS.forEach((w, g) => { if (wide) label(s, w, x0 + g * 5 * cell + g * 8, ty + cell + 14, { color: s.c.soft, font: 'ui' }); });
    const ly = ty + cell + (wide ? 64 : 44), X = v => x0 + 8 + clamp(v, 0, 1.05) / 1.05 * (x1 - x0 - 16);
    label(s, 'RIP constant for two words', x0, ly - 22, { color: s.c.soft, font: 'ui' });
    s.pen.line([[X(0), ly], [X(1.05), ly]], s.c.soft, 1);
    [0, 0.5, 1].forEach(v => { s.pen.line([[X(v), ly - 3], [X(v), ly + 3]], s.c.soft, 1); label(s, v.toFixed(1), X(v), ly + 16, { color: s.c.soft, align: 'center' }); });
    s.pen.line([[X(M.LIMIT), ly - 12], [X(M.LIMIT), ly + 4]], s.c.ink, 1.5, [3, 3]);
    label(s, 'ℓ₁: below 0.4142', X(M.LIMIT) - 4, ly - 6, { color: s.c.ink, align: 'right', plate: true, font: 'ui' });
    s.pen.line([[X(1), ly - 12], [X(1), ly + 4]], s.c.ink, 1.5, [3, 3]);
    label(s, 'fewest words: below 1', X(1) - 4, ly - 6, { color: s.c.ink, align: 'right', plate: true, font: 'ui' });
    if (view.claim !== null) { s.pen.dot(X(view.claim), ly, 5, s.c.input); label(s, `you claim ${view.claim.toFixed(3)}`, X(view.claim), ly + 32, { color: s.c.input, align: 'center' }); }
  }

  const sliceHeight = w => (w < 600 ? Math.round((w - 32) * 4.9 / 6.4 + 42 + 40) : 360);
  const barsHeight = (w, nOut) => (w < 600 ? (nOut === 2 ? 420 : 230) : 250);
  const testsHeight = w => (w < 600 ? 344 : 360);

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('cs-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    let anim = null;

    const st = explore ? {
      predicted: false, tab: 3, w1: 3, c1: 5, pin1: null,
      w2a: 0, c2a: 2, w2b: 4, c2b: 2, twin: false,
      p3: false, t: 0, grown: false, rc: 0, rd: 0, pin3: null, phase: 1,
    } : {
      predicted: false, kind: 'story', next: 0, opts: [], sq: 0, dec: 'shortest', res: null, tries: 0, out: false, shipped: false, solved: false, last: null, ledger: [], shown: 30, r: M.rng(Date.now() >>> 0),
    };

    const count = k => k / 2;
    const msg1 = () => { const x = new Array(6).fill(0); x[st.w1] = count(st.c1); return x; };
    const msg2 = () => { const x = new Array(6).fill(0); x[st.w2a] += count(st.c2a); if (st.w2b >= 0) x[st.w2b] += count(st.c2b); return x; };
    const TWIN_A = [1, 0, 0, 0, 1, 0], TWIN_B = [0, M.PHI, M.PHI, 0, 0, 0];

    function view1() {
      const x = msg1(), y = M.measure(M.ICO, x);
      return { x, y, phase: st.phase, pinned: st.pin1, outs: [{ title: 'decoded: least length', short: 'decoded', v: st.predicted ? M.shortest(M.ICO, y) : null }] };
    }
    function view2() {
      const x = st.twin ? TWIN_A : msg2(), y = M.measure(M.ICO, x);
      return { x, y, phase: st.phase, twin: st.twin ? TWIN_B : null, outs: [{ title: 'fewest words', short: 'fewest words', v: M.sparsest(M.ICO, y).v }, { title: 'smallest ℓ₁ total', short: 'smallest ℓ₁ total', v: M.l1(M.ICO, y).v }] };
    }

    const C = () => st.opts[st.sq];
    const CASES = {
      story: { budget: 4, search: false },
      vendor: { budget: 4, search: false },
      frozen: { budget: 3, search: true },
      wide: { budget: 5, search: false },
    };
    const NEXT = ['vendor', 'frozen', 'wide'];
    const DEC = [['shortest', 'Least length'], ['sparsest', 'Fewest words'], ['l1', 'Linear program']];
    const DEC_NAME = { shortest: 'the least-length decoder', sparsest: 'the fewest-words decoder', l1: 'the linear program' };
    const RES = [['sparsest', 'Fewest-words result (constant below 1)'], ['l1', 'ℓ₁ result (constant below 0.4142)'], ['none', 'No result: the tests are enough']];

    function catalog(kind) {
      const r = st.r;
      if (kind === 'story') return [
        { label: 'Icosahedron, 3 rows', cols: M.ICO, name: 'the icosahedron' },
        { label: 'Four-row design', cols: M.FOUR, name: 'the four-row design' },
        { label: 'Five-row simplex', cols: M.FIVE, name: 'the five-row simplex' },
        { label: 'Random draw, 4 rows', cols: M.randomCols(4, r), name: 'the random draw', random: true },
      ];
      const pool = kind === 'vendor' ? [M.disguise(M.FOUR, r), M.nearMiss(r), M.disguise(M.ICO, r), M.disguise(M.FIVE, r)]
        : kind === 'frozen' ? [M.disguise(M.ICO, r), M.disguise(M.FOUR, r), M.disguise(M.FIVE, r), M.nearMiss(r)]
          : [M.disguise(M.ICO, r), M.nearMiss(r), M.disguise(M.FIVE, r), M.vendorRandom(4, r)];
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      return pool.map((cols, i) => ({ label: `Squeeze ${'ABCD'[i]}, ${cols[0].length} rows`, cols, name: `squeeze ${'ABCD'[i]}` }));
    }

    function testRun() {
      const cols = C().cols, marks = [], outs = [];
      for (let j = 0; j < 6; j++) for (let c = 1; c <= 5; c++) {
        const x = new Array(6).fill(0); x[j] = c;
        const v = M.decode(st.dec, cols, M.measure(cols, x));
        marks.push(M.exact(v, x)); outs.push({ x, v });
      }
      return { marks, outs, ok: marks.filter(Boolean).length };
    }
    let tests = null;

    function viewTests() {
      const k = Math.max(0, Math.min(29, st.shown - 1)), t = tests.outs[k], cols = C().cols;
      const typed = parseClaim();
      return {
        title: `test message ${k + 1} of 30`, k: k + 1, decName: `decoded: ${DEC_NAME[st.dec]}`,
        x: t.x, y: M.measure(cols, t.x), out: t.v || new Array(6).fill(null),
        marks: tests.marks, shown: st.shown, done: tests.marks.slice(0, st.shown).filter(Boolean).length,
        claim: typed !== null && typed >= 0 && typed <= 1.05 ? typed : null,
      };
    }

    const stage = K.stage(canvas, s => {
      if (explore) {
        if (st.tab === 3) drawSlice(s, { t: st.t / 60, rc: st.rc, rd: st.rd, touchC: st.rc >= Math.sqrt(8 / 3) - 1e-9, touchD: st.rd >= 2 - 1e-9, pin: st.pin3 });
        else drawTranscode(s, st.tab === 1 ? view1() : view2());
      } else if (tests) drawTests(s, viewTests());
    }, { height: w => (explore ? (st.tab === 3 ? sliceHeight(w) : barsHeight(w, st.tab === 2 ? 2 : 1)) : testsHeight(w)) });

    const loop = K.loop(host, dt => {
      if (!anim) { loop.stop(); return; }
      anim.t = Math.min(anim.to, anim.t + dt * anim.rate);
      anim.apply(anim.t);
      if (anim.t >= anim.to) { const done = anim.done; anim = null; loop.stop(); if (done) done(); render(); return; }
      stage.redraw();
    });
    function animate(from, to, seconds, apply, done) {
      if (K.reduced.matches) { apply(to); anim = null; if (done) done(); return; }
      anim = { t: from, to, rate: (to - from) / seconds, apply, done };
      apply(from);
      loop.start();
    }
    const halt = () => { if (anim) { anim.apply(anim.to); if (anim.done) anim.done(); } anim = null; loop.stop(); };
    const pulse = () => { halt(); animate(0, 1, 1.2, v => { st.phase = v; }); };

    function why1() {
      const c = count(st.c1), w = WORDS[st.w1], off = M.dot(M.ICO[0], M.ICO[1]) / 2 * c;
      const parts = [`The decoder returns ${q(w)} at half its count, ${f3(c / 2)}, and every other word at ±${f3(Math.abs(off))}: six words claimed, one true.`];
      if (st.c1 === 1) parts.push('This is the left end of the slider.');
      else if (st.c1 === 10) parts.push('This is the right end of the slider: the false counts reach their largest size here.');
      else if (st.c1 === 5 && st.w1 === 3) parts.push('This is the disputed message.');
      parts.push('Double the count and every decoded value doubles: the decoder is a matrix, and a matrix scales. Squeezing its answer gives back the stored numbers every time.');
      return parts.join(' ');
    }

    function why2() {
      const x = st.twin ? TWIN_A : msg2(), y = M.measure(M.ICO, x), sp = M.sparsest(M.ICO, y), l = M.l1(M.ICO, y);
      const nw = M.words(x), okS = M.exact(sp.v, x), okL = M.exact(l.v, x);
      if (st.twin) return `Twins: free 1 + claim 1 and prize 1.618 + winner 1.618 (the dashed bars) store the same three numbers, ${y.map(f3).join(', ')}. Both decoders see only those numbers, so both answer free 1 + claim 1 for both messages: right on one, wrong on the other. No decoder can be right on every two-word message from three numbers.`;
      if (nw === 1) return `One word: both decoders return it exactly. The fewest-words decoder found it in set number ${sp.tried} that it tried. The smallest-ℓ₁ answer has total ${f3(l.total)}, the message’s own total.`;
      const parts = [];
      parts.push(okS ? `The fewest-words decoder returns your two words. They were set number ${sp.tried} that it tried.` : `The fewest-words decoder returns a different message, ${listMsg(sp.v)}, set number ${sp.tried} that it tried: it stores the same three numbers.`);
      parts.push(okL ? `The smallest-ℓ₁ decoder also returns your message${l.ties ? ', tied with another message of the same total' : ''}.` : `The smallest-ℓ₁ decoder returns ${listMsg(l.v)}, with total ${f3(l.total)} against your message’s ${f3(M.l1norm(x))}: wrong.`);
      parts.push('Two words on three numbers have no guarantee: press Show a twin pair.');
      return parts.join(' ');
    }

    function why3() {
      if (!st.p3) return '';
      const t = st.t / 60, parts = [];
      if (st.t === -120) parts.push('This is the left end of the slider.');
      if (st.t === 60) parts.push('This is the right end of the slider.');
      if (st.t === 0) parts.push('The true message, one word: the smallest ℓ₁ total on the line, 2. It is not the one of least length.');
      else if (st.t === -40) parts.push('The message of least length on the line, 1.633, and it uses all three words: the smear again, in three dimensions.');
      else if (t > -2 / 3 && t < 0) parts.push('Between the two: less long than the true message, with a larger ℓ₁ total, and all three words in use.');
      else parts.push(`Past both points: the length and the ℓ₁ total both grow as you move ${t > 0 ? 'right' : 'left'}.`);
      if (!st.grown) parts.push('Press Grow the balls.');
      else parts.push('The round ball touches the line at a smeared point; the cornered ball reaches the line first at its corner on the free axis, where the message uses one word.');
      return parts.join(' ');
    }

    function exploreRender() {
      const on = st.p3;
      const smear = st.predicted;
      const first = !st.p3;
      ['tabs', 'result', 'why', 'uw-wrap', 'pin', 'reset', 'jump'].forEach(k => { $(k).hidden = first; });
      canvas.hidden = first || (st.tab === 1 && !smear);
      host.querySelectorAll('[data-tab]').forEach(b => { b.setAttribute('aria-pressed', String(Number(b.dataset.tab) === st.tab)); b.disabled = !on; });
      [1, 2, 3].forEach(k => { $(`panel${k}`).hidden = st.tab !== k; });
      ['w1', 'c1'].forEach(k => { $(k).disabled = !smear; });
      $('smear-controls').hidden = !smear; $('slice-note').hidden = !st.p3;
      $('w1').value = String(st.w1); $('c1').value = String(st.c1); $('c1-out').textContent = cnt(count(st.c1));
      $('w2a').value = String(st.w2a); $('w2b').value = String(st.w2b);
      $('c2a').value = String(st.c2a); $('c2b').value = String(st.c2b);
      $('c2a-out').textContent = cnt(count(st.c2a)); $('c2b-out').textContent = cnt(count(st.c2b));
      $('c2b').disabled = st.w2b < 0;
      $('twin').setAttribute('aria-pressed', String(st.twin));
      const on3 = st.p3;
      $('t-box').hidden = !on3; $('grow').hidden = !on3;
      $('t').disabled = !on3; $('grow').disabled = !on3; $('t').value = String(st.t);
      $('t-out').textContent = K.fmt(st.t / 60, 3);
      $('pin').disabled = false;
      $('pin').hidden = first || st.tab === 2 || (st.tab === 1 && !smear);
      $('reset').disabled = false;
      $('key-bars').hidden = first || st.tab === 3 || (st.tab === 1 && !smear); $('key-ball').hidden = first || st.tab !== 3;
      $('key-twin').hidden = !(st.tab === 2 && st.twin); $('key-pin').hidden = !(st.tab === 1 && st.pin1);
      $('key-pin3').hidden = !(st.tab === 3 && st.pin3 !== null);
      $('uw-wrap').hidden = !(smear && st.tab === 1);
      $('result').hidden = first || (st.tab === 1 && !smear); $('why').hidden = $('result').hidden;
      const lines = [];
      let why = '', cmp = null;
      if (st.tab === 1 && smear) {
        const v = view1(), out = v.outs[0].v;
        lines.push(div([`stored: (${v.y.map(f3).join(', ')})`]));
        lines.push(div(['decoded: ', ['span', listMsg(out), 'changed']]));
        lines.push(div([`words claimed: ${M.words(out, 5e-7)} · true: 1 · squeezing the decoded message gives back the stored numbers: yes`]));
        why = why1();
        if (st.pin1) {
          const same = st.pin1w === st.w1, ratio = count(st.c1) / st.pin1c;
          cmp = `Pinned: ${q(WORDS[st.pin1w])} ${cnt(st.pin1c)} decoded to ${listMsg(st.pin1)}. Now: ${q(WORDS[st.w1])} ${cnt(count(st.c1))}. ${same ? (Math.abs(ratio - 1) < 1e-9 ? 'The same message as the pin.' : `The same word at ${f3(ratio)} times the count: every decoded value is the pinned one times ${f3(ratio)}.`) : 'A different word: the half count moves to it and the false counts move with it, still ±0.224 times the count.'}`;
        }
      } else if (st.tab === 2) {
        const v = view2();
        lines.push(div([`message: ${listMsg(v.x)} · stored: (${v.y.map(f3).join(', ')})`]));
        lines.push(div(['fewest words: ', ['span', listMsg(v.outs[0].v), M.exact(v.outs[0].v, v.x) ? '' : 'changed']]));
        lines.push(div(['smallest ℓ₁ total: ', ['span', listMsg(v.outs[1].v), M.exact(v.outs[1].v, v.x) ? '' : 'changed']]));
        why = why2();
      } else if (st.tab === 3) {
        const t = st.t / 60, p = [2 + t, t, t];
        if (on3) {
          lines.push(div([`message: free ${f3(p[0])}, prize ${f3(p[1])}, winner ${f3(p[2])}`]));
          lines.push(div([`length ${f3(M.norm(p))} · ℓ₁ total `, ['span', f3(M.l1norm(p)), 'changed'], ` · words used ${M.words(p, 5e-7)}`]));
          if (st.pin3 !== null) {
            const pp = [2 + st.pin3, st.pin3, st.pin3];
            cmp = `Pinned: t = ${K.fmt(st.pin3, 3)}, length ${f3(M.norm(pp))}, ℓ₁ total ${f3(M.l1norm(pp))}. Now: length ${f3(M.norm(p))}, ℓ₁ total ${f3(M.l1norm(p))}.`;
          }
        }
        why = why3();
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = why;
      $('compare').hidden = !cmp; if (cmp) $('compare').textContent = cmp;
      canvas.setAttribute('aria-label', st.tab === 3 ? `The slice through the line of matching messages; your point at t = ${K.fmt(st.t / 60, 3)}.` : `Message bars, the three stored numbers and the decoded bars.`);
    }

    const RULE_TEXT = {
      story: 'Today every disputed message uses one watchlist word. Ship a squeeze and a decoder only with a certificate: a result of this lesson that covers the pair. House rules: the decoder must be the linear program, because later the watchlist will grow to thousands of words, and messages will use dozens of them; and at most 4 stored numbers.',
      vendor: 'Another desk, the same promise. A vendor offers four squeezes of the six words, A to D, each with its table of column dot products. House rules: the linear program, and at most 4 stored numbers.',
      frozen: 'A desk whose six-word watchlist will never grow, so trying every set of words is allowed here: six sets of one word. Storage is tighter, at most 3 stored numbers. Any decoder may ship, with a certificate.',
      wide: 'A desk that can store 5 numbers per message, but needs the linear program, because its watchlist will grow. The vendor’s four squeezes are A to D.',
    };

    function parseClaim() {
      const raw = $('const').value.trim().replace(',', '.');
      if (!raw || !/^\d*\.?\d+$/.test(raw)) return null;
      return Number(raw);
    }

    function gridTable(el, cols, { hot = null, half = false } = {}) {
      el.replaceChildren();
      const head = document.createElement('tr');
      head.append(document.createElement('th'));
      WORDS.forEach(w => { const th = document.createElement('th'); th.scope = 'col'; th.textContent = w; head.append(th); });
      el.append(head);
      const G = M.gram(cols);
      G.forEach((row, i) => {
        const tr = document.createElement('tr'), th = document.createElement('th');
        th.scope = 'row'; th.textContent = WORDS[i]; tr.append(th);
        row.forEach((v, j) => {
          const td = document.createElement('td');
          td.textContent = half ? (i === j ? '0.5' : f3(v / 2)) : f3(v);
          if (i === j) td.className = hot ? 'k-hot' : 'k-diag';
          tr.append(td);
        });
        el.append(tr);
      });
    }

    function fixRender() {
      const on = st.predicted, Cs = CASES[st.kind], c = C(), done = st.shipped || st.out;
      const n = c.cols[0].length;
      ['task', 'fix-controls', 'key-tests', 'result', 'why'].forEach(k => { $(k).hidden = !on; }); canvas.hidden = !on;
      $('task-text').textContent = RULE_TEXT[st.kind];
      $('streak').textContent = `${st.kind === 'story' ? 'the compliance desk' : 'another desk'} · certificate ${Math.min(st.tries + (done ? 0 : 1), 3)} of 3 · budget ${Cs.budget} numbers${Cs.search ? ' · search allowed' : ' · linear program only'}`;
      host.querySelectorAll('[data-sq]').forEach(b => { b.setAttribute('aria-pressed', String(Number(b.dataset.sq) === st.sq)); b.disabled = !on || done; });
      host.querySelectorAll('[data-dec]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.dec === st.dec)); b.disabled = !on || done; });
      host.querySelectorAll('[data-res]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.res === st.res)); b.disabled = !on || done; });
      $('redraw-row').hidden = !c.random; $('redraw').disabled = !on || done;
      $('const').disabled = !on || done; $('ship').disabled = !on || done;
      $('grid-note').textContent = `Dot products between the columns of ${c.name}, which has ${n} rows; every column has length 1.`;
      gridTable($('grid'), c.cols);
      const G = M.gram(c.cols), pl = $('pairs'); pl.replaceChildren();
      M.combos(6, 2).forEach(([i, j]) => { const li = document.createElement('li'); rich(li, [`${WORDS[i]}, ${WORDS[j]} `, ['b', f3(G[i][j])]]); pl.append(li); });
      $('retry').hidden = !(st.out && !st.shipped);
      $('another').hidden = !(st.solved && done);
      const lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else {
        lines.push(div([`${upper(c.name)} stores ${n} numbers per message · budget ${Cs.budget}`, n > Cs.budget ? ['span', ' · over the budget', 'changed'] : '']));
        lines.push(div([`${upper(DEC_NAME[st.dec])}, measured on 30 test messages: ${tests.ok} of 30 back exactly · measured, not a certificate`]));
        if (st.last) lines.push(div([st.last.ok ? ['span', 'shipped with a certificate', 'k-pass'] : ['span', 'certificate refused', 'changed']]));
      }
      $('result').replaceChildren(...lines);
      let why;
      if (!on) why = 'Answer the question above to open the controls.';
      else if (!st.last) why = 'Choose a squeeze and a decoder, read the constant off the table, cite the result that covers the pair, then ship. Each certificate is one of three for this desk.';
      else {
        why = st.last.text;
        if (!st.last.ok) why += st.out ? ' That was certificate 3 of 3: this desk ships on a hope. Press Try this desk again.' : ` Certificate ${st.tries} of 3.`;
      }
      $('why').textContent = why;
      $('win').hidden = !st.solved;
      canvas.setAttribute('aria-label', `${upper(c.name)} with ${DEC_NAME[st.dec]}: ${tests.ok} of 30 test messages back exactly.`);
    }

    function buildSqueezes() {
      const sq = $('squeezes');
      sq.querySelectorAll('button').forEach(b => b.remove());
      st.opts.forEach((o, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = o.label; b.dataset.sq = String(i);
        b.addEventListener('click', () => { st.sq = i; changed(); b.focus(); });
        sq.append(b);
      });
    }

    function changed() {
      st.last = null;
      tests = testRun();
      halt();
      if (st.predicted) animate(0, 30, 4, v => { st.shown = Math.max(1, Math.round(v)); });
      else st.shown = 30;
      render();
    }

    function judge() {
      const c = C(), Cs = CASES[st.kind], k = M.constant(c.cols), n = c.cols[0].length, typed = parseClaim();
      const urgent = M.decode(st.dec, c.cols, M.measure(c.cols, [0, 0, 0, 2.5, 0, 0]));
      if (st.dec === 'shortest') return `Squeezing your decoder’s answer gives back the stored numbers, but for 2.5 times ‘urgent’ it claims ${M.words(urgent, 5e-7)} words. A matrix cannot undo a squeeze, and no result of this lesson covers it.`;
      if (st.res === null) return 'Cite a result: choose one of the three under Result you cite.';
      if (st.res === 'none') return `Measured is not certified: ${tests.ok} of 30 is a pile of test messages, and the next disputed message is not one of them. Cite a result of the lesson.`;
      if (typed === null) return 'Type the constant you read off the table, as a decimal such as 0.123.';
      if (Math.abs(typed - k) > 0.0006) {
        return Math.abs(typed - k) < 0.006
          ? `Your ${$('const').value.trim()} is close to this squeeze’s constant, but not it: type three decimals, as the table shows them.`
          : `Your ${typed.toFixed(3)} is not the RIP constant of ${c.name} for two words. For columns of length 1 it is the largest absolute dot product between two different columns in the table.`;
      }
      if (st.res !== st.dec) return `You cite the ${st.res === 'l1' ? 'ℓ₁ result' : 'fewest-words result'}, but your decoder is ${DEC_NAME[st.dec]}: each result is about its own decoder.`;
      const lim = st.res === 'l1' ? M.LIMIT : 1;
      if (k >= lim) return `The ${st.res === 'l1' ? 'ℓ₁ result needs the constant below 0.4142' : 'fewest-words result needs the constant below 1'}, and ${c.name} has ${k.toFixed(3)}: ${tests.ok} of 30 on the tests is not a certificate.`;
      if (st.dec === 'sparsest' && !Cs.search) return `Certified (${k.toFixed(3)} is below 1), but you would search every set of words: six sets here, about 1.0 × 10^200 at 60 words out of 50,000. The house rules require the linear program.`;
      if (n > Cs.budget) return `Certified (${k.toFixed(3)} is below ${st.res === 'l1' ? '0.4142' : '1'}), but you store ${n} numbers and the budget is ${Cs.budget}.`;
      return null;
    }

    let counted = false;
    function countDown(el, from, to) {
      if (counted) { el.textContent = String(to); return; }
      counted = true;
      if (K.reduced.matches) { el.textContent = String(to); return; }
      const t0 = performance.now(), span = 1400;
      const step = t => { const u = Math.min(1, (t - t0) / span); el.textContent = String(Math.round(from + (to - from) * ease(u))); if (u < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }

    function ship() {
      if (!st.predicted || st.shipped || st.out) return;
      const err = judge();
      st.tries += 1;
      const c = C(), k = M.constant(c.cols), n = c.cols[0].length;
      if (err) { st.last = { ok: false, text: err }; if (st.tries >= 3) st.out = true; render(); (st.out ? $('retry') : $('ship')).focus(); return; }
      st.shipped = true;
      const lim = st.res === 'l1' ? '0.4142' : '1';
      st.last = { ok: true, text: `Certified: the RIP constant of ${c.name} is ${k.toFixed(3)}, below ${lim}, so the ${st.res === 'l1' ? 'ℓ₁ result' : 'fewest-words result'} recovers every one-word message exactly, from ${n} numbers. The ${tests.ok} of 30 on the tests agrees, but the certificate is what ships.` };
      st.ledger.push({ name: st.kind === 'story' ? 'The compliance desk' : `Another desk (${CASES[st.kind].search ? 'search allowed' : 'linear program'}, budget ${CASES[st.kind].budget})`, sq: c.name, dec: DEC_NAME[st.dec], k, lim });
      const first = !st.solved;
      st.solved = true;
      const ol = $('win-list'); ol.replaceChildren();
      st.ledger.forEach(e => { const li = document.createElement('li'); rich(li, [`${e.name}: ${e.sq} with ${e.dec}, constant `, ['b', e.k.toFixed(3)], ` below ${e.lim}`]); ol.append(li); });
      if (first) {
        const r = st.r, disputes = [];
        for (let i = 0; i < 5; i++) { const j = Math.floor(r() * 6), cc = 1 + Math.floor(r() * 5), x = new Array(6).fill(0); x[j] = cc; const v = M.l1(c.cols, M.measure(c.cols, x)).v; disputes.push(`${q(WORDS[j])} ${cc} → ${listMsg(v)}`); }
        rich($('win-cert'), ['Certificate: RIP constant ', ['b', k.toFixed(3)], ' below 0.4142, the ℓ₁ result, ', ['b', String(n)], ' stored numbers per message.']);
        $('win-story').textContent = `This week’s disputes, read back from the stored numbers alone: ${disputes.join('; ')}. The customer gets the exact words and counts, and the desk can point to the result that guarantees them.`;
        countDown($('win-now'), 5, 0);
        document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      }
      render();
      $('another').focus();
    }

    function goDesk(kind) {
      halt();
      Object.assign(st, { kind, opts: catalog(kind), sq: 0, dec: 'shortest', res: null, tries: 0, out: false, shipped: false, last: null });
      $('const').value = '';
      buildSqueezes();
      changed();
      host.querySelector('[data-sq]').focus();
    }

    function render() { if (explore) exploreRender(); else fixRender(); stage.resize(); }

    const fillWords = (sel, none) => {
      if (none) { const o = document.createElement('option'); o.value = '-1'; o.textContent = 'none'; sel.append(o); }
      WORDS.forEach((w, i) => { const o = document.createElement('option'); o.value = String(i); o.textContent = w; sel.append(o); });
    };

    if (explore) {
      ['task', 'fix-controls', 'another', 'retry', 'win', 'key-tests'].forEach(k => { $(k).hidden = true; });
      fillWords($('w1')); fillWords($('w2a')); fillWords($('w2b'), true);
      gridTable($('uw'), M.ICO, { hot: true, half: true });
      const qd = document.createElement('div');
      $('ask1').replaceChildren(qd); $('ask1').className = 'k-predict';
      K.ask(qd, {
        question: 'Predict. The desk’s smear and the true message, 2.5 times ‘urgent’, squeeze to the same three numbers. The true message has ℓ₁ total 2.5. What is the smear’s ℓ₁ total?',
        options: [['1.25', '1.25'], ['1.77', 'About 1.77'], ['2.5', '2.5, the same'], ['4.05', 'About 4.05']],
        right: '4.05',
        hints: {
          1.25: 'Your 1.25 counts only ‘urgent’. The smear gives all six words a nonzero count: add all six, ignoring signs.',
          1.77: 'Your 1.77 is the smear’s length, √(1.25² + 5 × 0.559²): squares, then a root. The ℓ₁ total skips both and adds the absolute values.',
          2.5: 'Your 2.5 would make the two messages tie. Add the smear’s six absolute values: 1.25 for ‘urgent’, and what for each of the other five?',
        },
        explain: '1.25 + 5 × 0.559 = 4.05, against 2.5 for the true message. The smear is the shorter of the two (length 1.77 against 2.5), yet the true message has the smaller total, so a decoder that minimizes the ℓ₁ total would never pick this smear. Now change the word and the count, then try panel 3.',
        onSolved: () => { st.predicted = true; pulse(); render(); },
        focusAfter: () => $('w1'),
      });
      const q3 = document.createElement('div');
      $('ask3').replaceChildren(q3); $('ask3').className = 'k-predict';
      K.ask(q3, {
        question: 'Three words, free, prize and winner, are squeezed to two numbers. The message free 2 is stored as y = (0, 2), and so is every message (2 + t, t, t): a whole line of them. Before any balloon grows: at which t does the round ball, the one that measures length, first touch the line?',
        options: [['0', 't = 0, the true message'], ['-1/3', 't = −1/3'], ['-2/3', 't = −2/3'], ['-1', 't = −1']],
        right: '-2/3',
        hints: {
          0: 'Your t = 0 is the message free 2, of length 2. Is any point of the line closer to the origin? Write the squared length (2 + t)² + t² + t² and look for its lowest point.',
          '-1/3': 'Your t = −1/3 gives (1.667, −0.333, −0.333), of length 1.732, shorter than 2. Is it the lowest point of (2 + t)² + 2t²?',
          '-1': 'Your t = −1 gives (1, −1, −1), of length 1.732. Is it the lowest point of (2 + t)² + 2t²?',
        },
        explain: '(2 + t)² + 2t² = 3t² + 4t + 4 is lowest where its slope 6t + 4 is zero, at t = −2/3: the message (1.333, −0.667, −0.667), of length 1.633, with all three words. The round ball touches there. Press Grow the balls to see where the cornered one touches. Panels 2 and 3 are open too.',
        onSolved: () => { st.p3 = true; render(); },
        focusAfter: () => $('grow'),
      });
      host.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => { halt(); st.tab = Number(b.dataset.tab); st.phase = 1; render(); b.focus(); }));
      $('w1').addEventListener('change', () => { st.w1 = Number($('w1').value); pulse(); render(); });
      $('c1').addEventListener('input', () => { st.c1 = Number($('c1').value); st.phase = 1; halt(); render(); });
      const p2 = () => { st.twin = false; pulse(); render(); };
      $('w2a').addEventListener('change', () => { st.w2a = Number($('w2a').value); if (st.w2b === st.w2a) st.w2b = -1; p2(); });
      $('w2b').addEventListener('change', () => { st.w2b = Number($('w2b').value); if (st.w2b === st.w2a) st.w2b = -1; p2(); });
      $('c2a').addEventListener('input', () => { st.c2a = Number($('c2a').value); st.twin = false; halt(); st.phase = 1; render(); });
      $('c2b').addEventListener('input', () => { st.c2b = Number($('c2b').value); st.twin = false; halt(); st.phase = 1; render(); });
      $('twin').addEventListener('click', () => { st.twin = !st.twin; pulse(); render(); });
      $('t').addEventListener('input', () => { st.t = Number($('t').value); render(); });
      $('grow').addEventListener('click', () => {
        halt();
        animate(0, 2.25, 3, v => { st.rc = Math.min(v, Math.sqrt(8 / 3)); st.rd = Math.min(v, 2); }, () => { st.grown = true; });
        render();
      });
      $('pin').addEventListener('click', () => {
        if (st.tab === 1) { const v = view1(); st.pin1 = M.shortest(M.ICO, v.y); st.pin1w = st.w1; st.pin1c = count(st.c1); }
        if (st.tab === 3) st.pin3 = st.t / 60;
        render();
      });
      $('reset').addEventListener('click', () => {
        halt();
        Object.assign(st, { tab: 3, w1: 3, c1: 5, pin1: null, w2a: 0, c2a: 2, w2b: 4, c2b: 2, twin: false, t: 0, grown: false, rc: 0, rd: 0, pin3: null, phase: 1 });
        render(); $('reset').focus();
      });
    } else {
      ['explore-controls', 'pin', 'jump', 'reset', 'key-bars', 'key-ball'].forEach(k => { $(k).hidden = true; });
      
      DEC.forEach(([v, t]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.dataset.dec = v; b.addEventListener('click', () => { st.dec = v; changed(); b.focus(); }); $('decoders').append(b); });
      RES.forEach(([v, t]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.dataset.res = v; b.addEventListener('click', () => { st.res = v; st.last = null; render(); b.focus(); }); $('results').append(b); });
      st.opts = catalog('story');
      buildSqueezes();
      tests = testRun();
      const qd = document.createElement('div');
      $('ask').replaceChildren(qd); $('ask').className = 'k-predict';
      K.ask(qd, {
        question: 'One prediction first. The five-row simplex stores five numbers for six words, nearly one number per word. With the desk’s current decoder, the one that returns the matching message of least length, how many of the 30 test messages (each of six words, with counts 1 to 5) come back exactly?',
        options: [['30', '30 of 30'], ['15', '15 of 30'], ['5', '5 of 30'], ['0', '0 of 30']],
        right: '0',
        hints: {
          30: 'Your 30 of 30 says five numbers are enough for six words with a matrix decoder. Six columns in five dimensions: is there a nonzero v with Wv = 0?',
          15: 'Your 15 says some counts survive and others do not. The least-length decoder is a matrix: if it gets 1 times ‘urgent’ wrong, what does it do to 2 times ‘urgent’?',
          5: 'Your 5 says one word survives. The simplex treats all six words alike, with dot product −1/5 between every two columns. Could one word be special?',
        },
        explain: '0 of 30. Six unit columns with every dot product −1/5 add up to zero (the squared length of their sum is 6 + 30 × (−1/5) = 0), so v = (1, 1, 1, 1, 1, 1) is invisible after the squeeze. The least-length decoder drops that direction from every message: 2.5 times ‘urgent’ comes back as urgent 2.083 and every other word −0.417. Five numbers do not rescue a matrix decoder. Now the desk.',
        onSolved: () => { st.predicted = true; changed(); },
        focusAfter: () => host.querySelector('[data-sq]'),
      });
      $('const').addEventListener('input', () => { st.last = null; render(); });
      $('const').addEventListener('keydown', e => { if (e.key === 'Enter') ship(); });
      $('redraw').addEventListener('click', () => { st.opts[st.sq] = { ...C(), cols: M.randomCols(4, st.r) }; changed(); $('redraw').focus(); });
      $('ship').addEventListener('click', ship);
      $('retry').addEventListener('click', () => goDesk(st.kind));
      $('another').addEventListener('click', () => { goDesk(NEXT[st.next % 3]); st.next += 1; });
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
