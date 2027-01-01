/* Receipt drawing adapted from the iwrzwr visual archive, Duration Receipt (Quiet Telemetry). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, D = window.LAB_DATA, ST = window.STANDIN, MINUS = K.MINUS;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = u => 1 - (1 - u) ** 3;
  const num = v => v.toLocaleString('en-US');
  const f = (v, d = 3) => K.fmt(v, d);
  const NAMES = 'ABCDEFGHIJ'.split('');
  const MSG = [[5, 2, 1], [3, 0, 1], [4, 1, 1], [4, 0, 1], [0, 0, -1], [0, 1, -1], [1, 2, -1], [1, 3, -1], [1, 2, 1], [3, 1, -1]];
  const PATH = D.act1, LAMS = PATH.map(p => p.lam), HARD = LAMS.filter((l, k) => PATH[k].w[0] === -1).pop();
  const lamText = v => String(v);
  const g4 = v => (Math.round(v * 1e4 + 1e-9) / 1e4).toFixed(4);
  const lamFmt = v => Number(v.toPrecision(3)).toString();
  const vecText = w => `(${w.map(c => f(c, 3)).join(', ')})`;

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

  function clipLine(a, b, c, box) {
    const [x0, x1, y0, y1] = box, pts = [];
    if (Math.abs(b) > 1e-12) [x0, x1].forEach(x => { const y = (c - a * x) / b; if (y >= y0 - 1e-9 && y <= y1 + 1e-9) pts.push([x, y]); });
    if (Math.abs(a) > 1e-12) [y0, y1].forEach(y => { const x = (c - b * y) / a; if (x >= x0 - 1e-9 && x <= x1 + 1e-9) pts.push([x, y]); });
    if (pts.length < 2) return null;
    pts.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    return [pts[0], pts[pts.length - 1]];
  }

  function hatch(s, x, y, w, h, color) {
    const { ctx } = s;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    for (let k = -h; k < w; k += 5) s.pen.line([[x + k, y + h], [x + k + h, y]], color, 1, [], 0.7);
    ctx.restore();
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('svm-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const st = explore
      ? { predicted: false, li: 0, hard: false, pinned: null, anim: null }
      : { predicted: false, si: 0, shipped: false, solved: false, comp: 0, busy: false, ships: [], last: null, anim: null, won: 0 };
    const now = () => PATH[st.li];

    function planeBox(s) {
      const wide = s.w >= 600, pw = wide ? Math.min(330, Math.round(s.w * 0.44)) : s.w - 24;
      const ph = Math.round(pw * 4.3 / 6.4);
      return { x: wide ? 14 : 10, y: 30, w: pw, h: ph, wide, view: [-0.7, 5.7, -0.7, 3.6] };
    }

    function drawPlane(s) {
      const { pen, c, ctx } = s, fig = size('--text-fig'), micro = size('--text-micro'), B = planeBox(s), [x0, x1, y0, y1] = B.view;
      const px = x => B.x + (x - x0) / (x1 - x0) * B.w, py = y => B.y + B.h - (y - y0) / (y1 - y0) * B.h;
      label(s, B.wide ? 'The ten messages and the line' : 'The ten messages', B.x, 18, { color: c.ink, align: 'left', size: micro, font: 'ui', weight: 600 });
      pen.line([[px(0), py(y0)], [px(0), py(y1)]], c.rule, 1);
      pen.line([[px(x0), py(0)], [px(x1), py(0)]], c.rule, 1);
      for (let k = 1; k <= 5; k++) { pen.line([[px(k), py(0)], [px(k), py(0) + 4]], c.soft, 1); label(s, String(k), px(k), py(0) + 16, { color: c.soft, size: fig }); }
      for (let k = 1; k <= 3; k++) { pen.line([[px(0) - 4, py(k)], [px(0), py(k)]], c.soft, 1); label(s, String(k), px(0) - 7, py(k) + 4, { color: c.soft, size: fig, align: 'right', min: 0 }); }
      label(s, '“free” x₁', B.x + B.w, py(0) + 32, { color: c.soft, size: fig, align: 'right' });
      label(s, '“meeting” x₂', px(0) + 6, B.y + 6, { color: c.soft, size: fig, align: 'left' });
      ctx.save(); ctx.beginPath(); ctx.rect(B.x, B.y - 6, B.w, B.h + 6); ctx.clip();
      const drawW = (w, color, dash, alpha, bands) => {
        [-1, 0, 1].forEach(lv => {
          if (lv && !bands) return;
          const seg = clipLine(w[1], w[2], lv - w[0], B.view);
          if (seg) pen.line(seg.map(([a, b]) => [px(a), py(b)]), color, lv ? 1 : 2, lv ? [4, 4] : dash, lv ? 0.8 : alpha);
        });
      };
      if (st.pinned && !st.pinned.hard) drawW(st.pinned.w, c.input, [6, 4], 0.9, false);
      const r = now(), show = st.predicted && !st.hard;
      if (show) drawW(r.w, c.ink, [], 1, true);
      ctx.restore();
      const reveal = st.anim ? ease(clamp(st.anim.u / 0.9)) * 10 : 10;
      MSG.forEach(([a, b, y], i) => {
        if (i === 6) return;
        const x = px(a), yy = py(b), pays = show && r.slack[i] > 1e-6 && i < reveal;
        const color = pays ? c.accent : c.ink;
        if (y > 0) pen.rect(x - 4, yy - 4, 8, 8, color);
        else pen.ring(x, yy, 4.5, color, 1.5);
        if (i === 8) {
          const gPays = show && r.slack[6] > 1e-6;
          pen.ring(x, yy, 8, gPays ? c.accent : c.ink, 1.5);
          label(s, 'I on G', x + 11, yy - 8, { color: c.ink, size: fig, align: 'left', plate: true });
        } else label(s, NAMES[i], x + 8, yy - 6, { color: pays ? c.accentInk : c.ink, size: fig, align: 'left', plate: true });
      });
      if (st.hard) {
        label(s, 'no line: infeasible', B.x + B.w - 2, B.y + 18, { color: c.accentInk, size: fig, weight: 600, plate: true, align: 'right', max: B.x + B.w });
      }
      return B;
    }

    function drawReceipt(s, B) {
      const { pen, c } = s, fig = size('--text-fig'), micro = size('--text-micro');
      const L = B.wide ? B.x + B.w + 34 : 14, R = s.w - 14, top = B.wide ? 18 : B.y + B.h + 64;
      label(s, 'Slack receipt, A to J', L, top, { color: c.ink, align: 'left', size: micro, font: 'ui', weight: 600 });
      label(s, B.wide ? 'each mark’s length is the message’s slack' : 'mark length = slack', L, top + 18, { color: c.soft, align: 'left', size: fig, max: R });
      const UNITS = 7, GAP = B.wide ? 16 : 12, unit = (R - L - 10 * GAP) / UNITS;
      const tape = (slack, y, color, dash, alpha, reveal, letters) => {
        let x = L, cursor = null;
        slack.forEach((v, i) => {
          const len = v * unit, part = clamp(reveal - i);
          if (letters) label(s, NAMES[i], x, y + 18, { color: v > 1e-6 && part > 0 ? c.accentInk : c.soft, size: fig, align: 'left' });
          if (part > 0) {
            if (v < 1e-6) pen.rect(x, y - 1, 2, 2, color, alpha);
            else pen.line([[x, y], [x + Math.max(1, len * part), y]], color, 3, dash, alpha);
          }
          if (part > 0 && part < 1) cursor = x + len * part;
          x += Math.max(len, 2) + GAP;
        });
        pen.line([[L - 6, y - 5], [L - 6, y + 5]], c.rule, 1);
        pen.line([[R + 2, y - 5], [R + 2, y + 5]], c.rule, 1);
        return cursor;
      };
      const y1 = top + 50;
      if (st.predicted && !st.hard) {
        const r = now(), reveal = st.anim ? ease(clamp(st.anim.u / 0.9)) * 10 : 10;
        const cur = tape(r.slack, y1, c.accent, [], 1, reveal, true);
        if (cur !== null) pen.line([[cur, y1 - 9], [cur, y1 + 9]], c.ink, 1.5);
        const total = r.slack.reduce((a, b) => a + b, 0);
        if (reveal >= 10) label(s, `total ${total.toFixed(3)} ÷ 10 = hinge risk ${g4(r.hinge)}`, L, y1 + 40, { color: c.ink, size: fig, align: 'left', max: R });
      } else if (st.hard) {
        label(s, 'hard-SVM allows no slack,', L, y1 - 4, { color: c.soft, size: fig, align: 'left', max: R });
        label(s, 'and no line meets every constraint', L, y1 + 12, { color: c.soft, size: fig, align: 'left', max: R });
      }
      if (st.pinned && !st.pinned.hard) {
        label(s, `pinned λ = ${st.pinned.lam}`, L, y1 + 62, { color: c.input, size: fig, align: 'left' });
        tape(st.pinned.slack, y1 + 76, c.input, [3, 2], 0.9, 10, false);
      }
      const y2 = y1 + 116, SC = 0.8, X = v => L + (R - L) * Math.min(v, SC) / SC;
      label(s, 'Objective = hinge risk + λ‖w‖²', L, y2, { color: c.ink, align: 'left', size: micro, font: 'ui', weight: 600, max: R });
      const by = y2 + 14, bh = 12;
      if (st.predicted && !st.hard) {
        const r = now(), grow = st.anim ? ease(clamp((st.anim.u - 0.6) / 0.4)) : 1;
        pen.rect(X(0), by, (X(r.hinge) - X(0)) * grow, bh, c.ink);
        pen.rect(X(r.hinge), by, (X(r.objective) - X(r.hinge)) * grow, bh, c.soft);
        if (grow >= 1) label(s, `${g4(r.hinge)} + ${g4(r.penalty)} = ${g4(r.objective)}`, L, by + bh + 16, { color: c.ink, size: fig, align: 'left', max: R });
      }
      if (st.pinned && !st.pinned.hard) {
        const p = st.pinned, py2 = by + bh + 24;
        s.pen.line([[X(0), py2], [X(p.objective), py2]], c.input, 2, [5, 3]);
        pen.line([[X(p.hinge), py2 - 5], [X(p.hinge), py2 + 5]], c.input, 1.5);
        label(s, `pinned ${g4(p.objective)}`, Math.min(X(p.objective) + 6, R), py2 + 4, { color: c.input, size: fig, align: 'left', max: R });
      }
      const ay = by + bh + 46;
      pen.line([[X(0), ay], [X(SC), ay]], c.rule, 1);
      [0, 0.2, 0.4, 0.6, 0.8].forEach((v, k) => { pen.line([[X(v), ay], [X(v), ay + 4]], c.soft, 1); label(s, String(v), X(v), ay + 17, { color: c.soft, size: fig, align: k === 0 ? 'left' : k === 4 ? 'right' : 'center' }); });
      label(s, B.wide ? 'left part: hinge risk · right part: λ‖w‖²' : 'left: hinge · right: λ‖w‖²', L, ay + 36, { color: c.soft, size: fig, align: 'left', max: R });
      return ay + 44;
    }

    function exploreHeight(w) {
      const wide = w >= 600, pw = wide ? Math.min(330, Math.round(w * 0.44)) : w - 24, ph = Math.round(pw * 4.3 / 6.4);
      const receipt = 18 + 50 + 116 + 14 + 12 + 46 + 44;
      return wide ? Math.max(30 + ph + 44, receipt) : 30 + ph + 64 + receipt - 18;
    }

    const streamNow = () => D.streams[st.si];
    const compNow = () => streamNow().comps[st.comp];
    const LAM_LO = 1e-4, LAM_HI = 1;
    const lamToSlide = v => Math.round(clamp(Math.log(v / LAM_LO) / Math.log(LAM_HI / LAM_LO)) * 1000);
    const slideToLam = i => Number((LAM_LO * (LAM_HI / LAM_LO) ** (i / 1000)).toPrecision(3));
    const mRange = S => [1000, S.budget];
    const mToSlide = (S, m) => { const [lo, hi] = mRange(S); return Math.round(clamp(Math.log(m / lo) / Math.log(hi / lo)) * 1000); };
    const slideToM = (S, i) => { const [lo, hi] = mRange(S); const m = lo * (hi / lo) ** (i / 1000); const p = 10 ** Math.max(0, Math.floor(Math.log10(m)) - 2); return Math.round(m / p) * p; };
    const readLam = () => { const t = $('lam2').value.trim().replace(',', '.'); return /^\d*\.?\d+(e-?\d+)?$/i.test(t) ? Number(t) : NaN; };
    const readM = () => Number($('m2').value.trim().replace(/[.,\s](?=\d{3}(?!\d))/g, ''));
    const certOf = (S, c, lam, m) => ({ h: c.h, pen: lam * c.b2, est: 2 * S.rho2 / (lam * m), total: c.h + lam * c.b2 + 2 * S.rho2 / (lam * m) });
    const bestAt = (S, c, m) => c.h + Math.sqrt(8 * S.rho2 * c.b2 / m);

    const live = () => {
      const S = streamNow(), lam = readLam(), raw = $('m2').value.trim().replace(/[.,\s](?=\d{3}(?!\d))/g, ''), m = Number(raw);
      if (!(lam >= 1e-4 && lam <= 1) || !/^\d+$/.test(raw) || m < 1000) return null;
      return { lam, m, ...certOf(S, compNow(), lam, m) };
    };

    function drawFix(s) {
      const { pen, c } = s, fig = size('--text-fig'), micro = size('--text-micro'), S = streamNow();
      const L = 16, R = s.w - 16, SC = S.target <= 0.25 ? 0.5 : 0.8, X = v => L + (R - L) * Math.min(v, SC) / SC;
      label(s, `Certificate for ${S.name}, live`, L, 18, { color: c.ink, align: 'left', size: micro, font: 'ui', weight: 600, max: R });
      const y = 58, axisY = 82, tx = X(S.target), p = live();
      pen.line([[tx, 32], [tx, axisY]], c.ink, 1.5, [5, 3]);
      label(s, `target ${S.target}`, tx + 5, 40, { color: c.ink, size: fig, align: 'left', max: R });
      if (p) {
        let a = 0;
        [[p.h, 'h'], [p.pen, 'p'], [p.est, 'e']].forEach(([v, kind]) => {
          const x0 = X(a), x1 = X(a + v);
          a += v;
          if (x1 <= x0) return;
          if (kind === 'h') pen.rect(x0, y - 8, x1 - x0, 16, c.ink);
          else if (kind === 'p') pen.rect(x0, y - 8, x1 - x0, 16, c.soft);
          else { pen.line([[x0, y - 8], [x1, y - 8], [x1, y + 8], [x0, y + 8], [x0, y - 8]], c.ink, 1.5); hatch(s, x0, y - 8, x1 - x0, 16, c.soft); }
        });
        if (p.total > SC) label(s, 'past the bar →', R, y - 14, { color: c.accentInk, size: fig, align: 'right' });
      }
      pen.line([[L, axisY], [R, axisY]], c.rule, 1);
      const ticks = SC <= 0.5 ? [0, 0.1, 0.2, 0.3, 0.4, 0.5] : [0, 0.2, 0.4, 0.6, 0.8];
      ticks.forEach((v, k) => { pen.line([[X(v), axisY], [X(v), axisY + 4]], c.soft, 1); label(s, String(v), X(v), axisY + 17, { color: c.soft, size: fig, align: k === 0 ? 'left' : k === ticks.length - 1 ? 'right' : 'center' }); });
    }

    const heightFor = w => (explore ? exploreHeight(w) : 108);
    const stage = K.stage(canvas, s => { if (explore) drawReceipt(s, drawPlane(s)); else drawFix(s); }, { height: heightFor });
    const loop = K.loop(host, dt => {
      if (!st.anim) { loop.stop(); return; }
      st.anim.u = Math.min(1, st.anim.u + dt / (explore ? 1.4 : 1.1));
      stage.redraw();
      if (st.anim.u >= 1) { st.anim = null; loop.stop(); stage.redraw(); }
    });
    const animate = () => { if (K.reduced.matches) { st.anim = null; return; } st.anim = { u: 0 }; loop.start(); };

    function payers(r) {
      return r.slack.map((v, i) => [NAMES[i], v]).filter(([, v]) => v > 1e-6);
    }

    function exploreWhy() {
      if (st.hard) return 'Hard-SVM demands signed score at least 1 from every message. I and G have the same counts and opposite labels, so any line gives them signed scores t and −t, and both cannot reach 1. The program has no feasible point and returns nothing: last night’s job. Move the slider to go back to soft-SVM.';
      const r = now(), lam = r.lam, pay = payers(r);
      const who = `Paying slack: ${pay.map(([n]) => n).join(', ')}. `;
      if (lam <= HARD) return `${who}This is last month’s street: the eight all reach 1, and only I and J pay. It stays for every λ from ${HARD} down.`;
      if (r.w[0] === -0.5 && r.w[1] === 0.5) return `${who}E gives up some room so that w can be shorter. The line stays put from λ = 0.08 to 0.15.`;
      if (lam < 0.08) return `${who}The line is turning away from last month’s street: some of the eight now pay a little.`;
      return `${who}Length is expensive now: w is short, and ${pay.length} of the ten pay.`;
    }

    function exploreRender() {
      const on = st.predicted, r = now();
      ['explore-controls', 'stage', 'key-ex', 'readout', 'buttons', 'jump'].forEach(k => { $(k).hidden = !on; });
      $('lam').disabled = !on; $('lam').value = String(st.li); $('lam-out').textContent = lamText(r.lam);
      $('hard').disabled = !on; $('hard').setAttribute('aria-pressed', String(st.hard));
      ['pin', 'reset'].forEach(k => { $(k).disabled = !on; });
      $('key-pin').hidden = !st.pinned;
      const lines = [];
      if (st.hard) lines.push(div([['span', 'hard-SVM on the ten messages: no feasible point, no filter', 'changed']]));
      else {
        lines.push(div([`λ = ${lamText(r.lam)} · w = (b, w₁, w₂) = ${vecText(r.w)}`]));
        lines.push(div([`λ‖w‖² = ${g4(r.penalty)} · hinge risk ${g4(r.hinge)} · objective ${g4(r.objective)}`]));
        lines.push(div([`room 1/‖w‖ = ${r.margin.toFixed(3)} · training mistakes ${r.mistakes} (I and J)`]));
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = exploreWhy();
      $('compare').hidden = !st.pinned || st.hard;
      if (st.pinned && !st.hard) {
        const p = st.pinned, same = p.lam === r.lam;
        $('compare').textContent = `Pinned λ = ${p.lam}: objective ${g4(p.objective)}, hinge ${g4(p.hinge)}, room 1/‖w‖ ${p.margin.toFixed(3)}. Now λ = ${r.lam}: objective ${g4(r.objective)}, hinge ${g4(r.hinge)}, room 1/‖w‖ ${r.margin.toFixed(3)}.${same ? ' Same setting as the pin.' : r.lam > p.lam ? ` A larger λ: ${r.margin > p.margin + 1e-9 ? 'more room 1/‖w‖' : 'the same room 1/‖w‖'} and ${r.hinge > p.hinge + 1e-9 ? 'more slack' : 'the same slack'}.` : ` A smaller λ: ${r.margin < p.margin - 1e-9 ? 'less room 1/‖w‖' : 'the same room 1/‖w‖'} and ${r.hinge < p.hinge - 1e-9 ? 'less slack' : 'the same slack'}.`}`;
      }
      canvas.setAttribute('aria-label', !on ? 'The soft-SVM lab, waiting for your prediction.' : st.hard ? 'Hard-SVM on the ten messages: no line is drawn, the program has no feasible point.' : `λ = ${r.lam}. Soft-SVM line with w = ${vecText(r.w)}. Slack: ${payers(r).map(([n, v]) => `${n} ${v.toFixed(3)}`).join(', ')}. Hinge risk ${g4(r.hinge)}, objective ${g4(r.objective)}.`);
    }

    const g5 = (v, t) => (g4(v) === g4(t) && v > t ? v.toFixed(6) : g4(v));

    function fixWhy(p, S) {
      const c = compNow();
      if (!p) return 'Type λ between 0.0001 and 1 and a whole number of labels m, at least 1,000.';
      if (p.m > S.budget) return `${num(p.m)} labels don’t fit the budget of ${num(S.budget)}.`;
      if (p.total <= S.target) return `${g4(p.total)} is at most ${S.target}, within the budget. You can sign it.`;
      if (c.h >= S.target) return `This comparator’s violations alone, ${c.h}, are above ${S.target}. No λ and no number of labels can help: change the comparator.`;
      const balanced = p.pen < 1.1 * p.est && p.est < 1.1 * p.pen;
      if ((balanced || p.m === S.budget) && c.best_at_budget > S.target) return `Even with the best λ and all ${num(S.budget)} labels, the ${c.name} comparator’s ceiling stays at ${g4(c.best_at_budget)}. Try another comparator.`;
      if (balanced && c.h + 2 * Math.sqrt(p.pen * p.est) <= S.target) return 'The two prices are nearly equal, and you are very close. Move λ a touch more toward the balance.';
      if (balanced) return `The two prices are about equal, so λ is about as good as it gets here. Only more labels lower both.`;
      if (p.pen > p.est) return `Long weights cost most: λB² = ${g4(p.pen)}. A smaller λ shrinks that and grows the other price.`;
      return `Few labels cost most: 2ρ²/(λm) = ${g4(p.est)}. A larger λ${p.m < S.budget ? ' or more labels' : ''} shrinks it.`;
    }

    function submit() {
      if (!st.predicted || st.shipped || st.busy) return;
      const S = streamNow(), p = live();
      if (!p || p.m > S.budget || p.total > S.target) return;
      st.busy = true; render();
      setTimeout(() => {
        const run = ST.train(S.words, p.lam, p.m), c = compNow();
        st.busy = false; st.shipped = true;
        st.last = { ...p, error: run.error };
        st.ships.push({ name: S.name, cname: c.name, m: p.m, lam: p.lam, total: p.total, target: S.target });
        if (st.ships.length >= D.streams.length) { st.solved = true; st.won += 1; }
        render();
        document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
        (st.solved ? $('another') : $('advance')).focus();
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
      const on = st.predicted, S = streamNow(), nextS = D.streams[(st.si + 1) % D.streams.length];
      ['task', 'fix-controls', 'stage', 'key-fix', 'readout', 'buttons'].forEach(k => { $(k).hidden = !on; });
      $('task-text').textContent = `${S.name}: ${S.what}. No bias term, and no message has more than ${S.words} distinct vocabulary words, so ρ = √${S.words} = ${Math.sqrt(S.words)}. Ship this filter with a certificate at most ${S.target}, using at most ${num(S.budget)} labels.`;
      $('streak').textContent = `${S.name} · ρ = ${Math.sqrt(S.words)} · target ${S.target} · budget ${num(S.budget)} labels · streams shipped: ${st.ships.length} of 3`;
      $('comps').querySelectorAll('button').forEach((b, k) => { b.setAttribute('aria-pressed', String(k === st.comp)); b.disabled = !on || st.shipped || st.busy; });
      ['lam2', 'lam2-slide', 'm2', 'm2-slide'].forEach(k => { $(k).disabled = !on || st.shipped || st.busy; });
      const p = st.shipped ? st.last : live(), ok = p && p.m <= S.budget && p.total <= S.target;
      $('submit').disabled = !on || st.shipped || st.busy || !ok;
      $('submit').textContent = st.busy ? 'Training on the stand-in…' : st.shipped ? 'Shipped' : 'Ship with this certificate';
      $('advance').hidden = !(st.shipped && !st.solved);
      $('advance').textContent = `Next stream: ${nextS.name}`;
      $('another').hidden = !st.solved;
      $('another').textContent = 'Start again';
      const lines = [];
      if (p) {
        lines.push(div([`violations ${p.h} + long weights ${g4(p.pen)} + few labels ${g4(p.est)}`]));
        lines.push(div(['certificate ', ['span', g5(p.total, S.target), ok ? 'k-pass' : 'changed'], ` · target ${S.target} · ${num(p.m)} labels`]));
        if (st.shipped) lines.push(div([`stand-in run (${ST.D.toLocaleString('en-US')} words): error on ${num(ST.TEST)} fresh messages ${(p.error * 100).toFixed(1)}%`]));
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = st.shipped ? `${S.name} ships. The stand-in’s error is one run in a small simulated world; the certificate is what you signed.` : fixWhy(p, S);
      $('win').hidden = !st.solved;
      if (st.solved) {
        countDown($('win-now'), 3, 0, String(st.won));
        rich($('win-rounds'), st.ships.flatMap((q, k) => [`${k ? ' ' : ''}${q.name}: ${q.cname} comparator, `, ['b', num(q.m)], ' labels, λ = ', ['b', lamFmt(q.lam)], ', certificate ', ['b', g4(q.total)], ` ≤ ${q.target}.`]));
        $('win-story').textContent = 'Every filter ships with a certificate written before training, with no dictionary size in it.';
      }
      canvas.setAttribute('aria-label', p ? `${S.name}: certificate ${g4(p.total)}, target ${S.target}.` : `${S.name}: no certificate yet.`);
    }

    function buildComps() {
      const box = $('comps');
      box.querySelectorAll('button').forEach(b => b.remove());
      streamNow().comps.forEach((cmp, k) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = `${cmp.name}: B² = ${cmp.b2}, hinge risk ${cmp.h}`;
        b.addEventListener('click', () => { st.comp = k; render(); });
        box.append(b);
      });
    }

    function render() { if (explore) exploreRender(); else fixRender(); stage.resize(); }

    if (explore) {
      $('key-fix').hidden = true;
      ['task', 'fix-controls', 'advance', 'another', 'win'].forEach(k => { $(k).hidden = true; });
      $('lam').max = String(LAMS.length - 1);
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. Slide λ down to 0.01, where a violation costs a hundred times as much as length. Which line does soft-SVM return on the ten messages?',
        options: [['hard8', 'The hard-SVM line of the eight, paying the full slack on I and J'], ['getI', 'A line that gets I right'], ['getJ', 'A line that gets J right'], ['none', 'No line: the ten are not separable']],
        right: 'hard8',
        hints: {
          getI: 'I sits exactly on G with the opposite label. A line that calls that point junk gets G wrong instead. Whatever a line does there, what does the pair pay together?',
          getJ: 'J sits one word from B and from C. To keep all nine right with room, the line has to be very steep. Score G with such a line: what does I, on the same point, then pay?',
          none: 'Soft-SVM’s program always has a feasible point: give every message enough slack. The question is which line has the smallest objective.',
        },
        explain: 'Last month’s street. At λ = 0.01 soft-SVM fits the eight completely and pays only on I, 2, and on J, 5/3. Now slide λ up and watch the receipt.',
        onSolved: () => { st.predicted = true; st.li = 0; animate(); render(); document.dispatchEvent(new CustomEvent('k:solved', { detail: 'price' })); },
        focusAfter: () => $('lam'),
      });
      $('lam').addEventListener('input', () => { st.li = Number($('lam').value); st.hard = false; animate(); render(); });
      $('hard').addEventListener('click', () => { st.hard = !st.hard; if (!st.hard) animate(); render(); });
      $('pin').addEventListener('click', () => {
        if (st.hard) return;
        const r = now(); st.pinned = { ...r, hard: false }; render();
      });
      $('reset').addEventListener('click', () => {
        Object.assign(st, { li: 0, hard: false, pinned: null });
        animate(); render(); $('reset').focus();
      });
    } else {
      $('key-ex').hidden = true; $('key-fix').hidden = false;
      ['explore-controls', 'pin', 'jump', 'reset'].forEach(k => { $(k).hidden = true; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const S0 = D.streams[0], tight = S0.comps[2];
      K.ask(q, {
        question: `One prediction before the first stream. Take the tight comparator, the one with the smallest hinge risk (${tight.h}, with B² = ${tight.b2}), use its best λ, and spend the whole budget of ${num(S0.budget)} labels. Does its certificate reach ${S0.target}?`,
        options: [['easy', 'Yes, easily'], ['barely', 'Yes, barely'], ['no', 'No']],
        right: 'no',
        hints: {
          easy: `Its hinge risk is tiny, but at the best λ the two λ-terms add up to √(8ρ²B²/m). Put in ρ² = 25, B² = ${tight.b2} and m = ${num(S0.budget)}.`,
          barely: `Work out √(8 · 25 · ${tight.b2} / ${num(S0.budget)}) and add ${tight.h}. How does that compare with ${S0.target}?`,
        },
        explain: `At its best λ, ${tight.lam_at_budget}, the tight comparator certifies ${tight.h} + ${g4(tight.best_at_budget - tight.h)} = ${g4(tight.best_at_budget)}, far above ${S0.target}: its norm costs more than its small hinge risk saves. This promise would need ${num(tight.need)} labels from it. The smallest hinge risk is not the best comparator. Now ship the month’s three streams.`,
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('comps').querySelector('button'),
      });
      const syncLam = () => { const v = readLam(); if (v > 0) $('lam2-slide').value = String(lamToSlide(v)); render(); };
      $('lam2').addEventListener('input', syncLam);
      $('lam2-slide').addEventListener('input', () => { $('lam2').value = String(slideToLam(Number($('lam2-slide').value))); render(); });
      $('m2').addEventListener('input', () => { const m = readM(); if (m > 0) $('m2-slide').value = String(mToSlide(streamNow(), m)); render(); });
      $('m2-slide').addEventListener('input', () => { $('m2').value = String(slideToM(streamNow(), Number($('m2-slide').value))); render(); });
      ['lam2', 'm2'].forEach(k => $(k).addEventListener('keydown', e => { if (e.key === 'Enter') submit(); }));
      $('lam2-slide').value = String(lamToSlide(0.1));
      $('m2-slide').value = String(mToSlide(streamNow(), 10000));
      $('submit').addEventListener('click', submit);
      buildComps();
      const next = () => {
        if (st.solved) Object.assign(st, { solved: false, ships: [] });
        Object.assign(st, { si: (st.si + 1) % D.streams.length, shipped: false, last: null, comp: 0 });
        $('lam2').value = '0.1'; $('lam2-slide').value = String(lamToSlide(0.1));
        $('m2').value = '10000'; $('m2-slide').value = String(mToSlide(streamNow(), 10000));
        buildComps();
        render(); $('comps').querySelector('button').focus();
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
