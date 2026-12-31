/* Residual drawing adapted from the iwrzwr visual archive, Registration Residual (Visible Invariants). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, MINUS = K.MINUS;
  const TOL = 0.01, STREAK = 3, GSCALE = 20;
  const SIX = { kind: 'line', team: 'six messages', xs: [0, 1, 2, 3, 4, 5], ys: [2, 10, 35, 70, 88, 95] };
  const LINES = [
    { team: 'support', xs: [1, 4, 6, 6, 6, 0, 2, 0], ys: [8, 88, 95, 93, 100, 4, 36, 0] },
    { team: 'sales', xs: [1, 4, 4, 1, 2, 4, 3, 5], ys: [8, 85, 91, 10, 32, 87, 65, 91] },
    { team: 'billing', xs: [6, 6, 0, 0, 0, 2, 6, 1], ys: [98, 93, 2, 9, 0, 31, 100, 16] },
    { team: 'legal', xs: [1, 2, 0, 5, 3, 3, 1, 0], ys: [16, 36, 10, 93, 66, 63, 9, 3] },
    { team: 'research', xs: [4, 2, 5, 2, 6, 5, 6, 5], ys: [85, 30, 100, 28, 99, 98, 100, 99] },
    { team: 'hiring', xs: [2, 1, 3, 5, 0, 0, 6, 4], ys: [39, 15, 68, 95, 7, 6, 99, 93] },
    { team: 'press', xs: [3, 4, 2, 2, 1, 1, 6, 5], ys: [70, 88, 36, 33, 7, 11, 100, 97] },
    { team: 'finance', xs: [0, 4, 5, 6, 5, 4, 1, 2], ys: [3, 84, 100, 100, 88, 89, 6, 40] },
  ].map(b => ({ kind: 'line', ...b }));
  const TWINS = [
    { team: 'marketing', xs: [1, 2, 2, 3, 4], ys: [10, 30, 38, 66, 85] },
    { team: 'events', xs: [1, 2, 3, 3, 5], ys: [9, 33, 64, 72, 96] },
    { team: 'partners', xs: [1, 1, 2, 4, 5], ys: [12, 8, 37, 84, 97] },
    { team: 'design', xs: [1, 2, 3, 4, 4], ys: [11, 36, 68, 88, 90] },
  ].map(b => ({ kind: 'twin', ...b }));
  const SEQ = [0, 1, 2, 3].flatMap(k => [LINES[2 * k], LINES[2 * k + 1], TWINS[k]]);

  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const fx = (v, d = 3) => K.fmt(v, d);
  const pair = (a, b, d = 3) => `(${fx(a, d)}, ${fx(b, d)})`;
  const dot = (u, v) => u[0] * v[0] + u[1] * v[1];
  const tiny = v => (v < 0.0001 ? 'less than 0.0001' : v.toFixed(4));

  function model(batch) {
    const X = batch.xs.map(x => (batch.kind === 'line' ? [1, x] : [x, x])), ys = batch.ys, m = ys.length;
    const A = [0, 1].map(i => [0, 1].map(j => X.reduce((s, x) => s + x[i] * x[j], 0)));
    const b = [0, 1].map(i => X.reduce((s, x, k) => s + ys[k] * x[i], 0));
    const det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
    let star;
    if (batch.kind === 'line') star = [(A[1][1] * b[0] - A[0][1] * b[1]) / det, (A[0][0] * b[1] - A[1][0] * b[0]) / det];
    else { const s = b[0] / A[0][0]; star = [s / 2, s / 2]; }
    const pred = (w, i) => dot(w, X[i]);
    const risk = w => ys.reduce((s, y, i) => s + (pred(w, i) - y) ** 2, 0) / m;
    const grad = w => [0, 1].map(j => (2 / m) * ys.reduce((s, y, i) => s + (pred(w, i) - y) * X[i][j], 0));
    const gap = w => X.reduce((s, x) => s + dot([w[0] - star[0], w[1] - star[1]], x) ** 2, 0) / m;
    const at = (w, x) => (batch.kind === 'line' ? w[0] + w[1] * x : (w[0] + w[1]) * x);
    return { ...batch, X, m, A, b, det, star, Lmin: risk(star), risk, grad, gap, at, pred };
  }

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

  function parseNum(s) {
    const t = String(s).trim().replace(/−/g, '-').replace(/,/g, '.');
    if (/^[+-]?(inf|infinity|nan)$/i.test(t)) return NaN;
    if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t)) return NaN;
    return Number(t);
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('lr-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const reveal = K.hold(host);

    const st = explore
      ? { predicted: false, D: model(SIX), w: [0, 20], from: null, to: null, u: 1, pinned: null, step: null }
      : { predicted: false, seq: 0, D: model(SEQ[0]), w: [0, 20], typed: ['0', '20'], streak: 0, failed: false, result: null, solved: false, u: 1, passes: [] };

    const box = { x0: -0.3, x1: 6.3, y0: -20, y1: 120 };
    let geo = null;
    function layout(w) {
      const left = 44, right = 16, top = 30, ph = w < 560 ? 220 : 250;
      const X = v => left + (w - left - right) * (v - box.x0) / (box.x1 - box.x0);
      const Y = v => top + ph * (box.y1 - v) / (box.y1 - box.y0);
      const ix = px => box.x0 + (px - left) * (box.x1 - box.x0) / (w - left - right);
      const iy = py => box.y1 - (py - top) * (box.y1 - box.y0) / ph;
      return { left, right, top, ph, X, Y, ix, iy, bottom: top + ph, strip: top + ph + 72 };
    }
    const heightFor = w => { const L = layout(w); return L.strip + 24 + 2 * 30 + 10; };

    const shown = () => {
      if (st.from && st.u < 1) { const e = 1 - (1 - st.u) ** 3; return [0, 1].map(i => st.from[i] + (st.to[i] - st.from[i]) * e); }
      return st.w;
    };
    const handles = D => (D.kind === 'line' ? [0, 5] : [5]);
    const lockedW = () => !explore && ((st.result && st.result.pass) || st.solved);

    function arrowRow(s, L, y, label, value, color, scaleNote, grow = 1) {
      const { pen, c, w } = s, fig = size('--text-fig');
      const a0 = L.left + 40, a1 = w - L.right - 78, mid = (a0 + a1) / 2, half = (a1 - a0) / 2;
      pen.text(label, L.left - 30, y + 4, { align: 'left', color: c.ink, size: fig, font: 'ui' });
      pen.line([[a0, y], [a1, y]], c.rule, 1);
      pen.line([[mid, y - 6], [mid, y + 6]], c.soft, 1.5);
      if (value === null) { pen.text('?', w - L.right, y + 4, { align: 'right', color: c.soft, size: fig }); return; }
      const frac = Math.max(-1, Math.min(1, value * grow / GSCALE)), tip = mid + frac * half;
      if (Math.abs(tip - mid) > 7) {
        pen.line([[mid, y], [tip, y]], color, 2.5);
        const dir = Math.sign(tip - mid);
        pen.line([[tip - dir * 6, y - 4], [tip, y], [tip - dir * 6, y + 4]], color, 2);
        if (Math.abs(value) > GSCALE) pen.text(dir > 0 ? '›' : '‹', tip + dir * 6, y + 4, { align: dir > 0 ? 'left' : 'right', color, size: fig });
      } else pen.dot(mid, y, 3, color);
      pen.text(fx(value), w - L.right, y + 4, { align: 'right', color: c.ink, size: fig, weight: 600 });
      if (scaleNote) {
        pen.text(`${MINUS}${GSCALE}`, a0, y + 18, { align: 'left', color: c.soft, size: fig });
        pen.text('0', mid, y + 18, { color: c.soft, size: fig });
        pen.text(String(GSCALE), a1, y + 18, { align: 'right', color: c.soft, size: fig });
      }
    }

    function draw(s) {
      const { pen, c, w, ctx } = s, D = st.D, L = layout(w), fig = size('--text-fig'), micro = size('--text-micro');
      geo = L;
      const W = shown();
      pen.text('junk score y, %', L.left - 30, 16, { align: 'left', color: c.soft, size: fig });
      [0, 50, 100].forEach(v => {
        pen.line([[L.X(box.x0), L.Y(v)], [L.X(box.x1), L.Y(v)]], c.rule, 1, v === 50 ? [] : [4, 3]);
        pen.text(String(v), L.left - 8, L.Y(v) + 4, { align: 'right', color: c.soft, size: fig });
      });
      for (let x = 0; x <= 6; x++) pen.text(String(x), L.X(x), L.bottom + 18, { color: c.soft, size: fig });
      pen.text(D.kind === 'line' ? '“free” count x' : '“free” count = “gift” count', w - L.right, L.bottom + 36, { align: 'right', color: c.soft, size: fig });
      const open = st.predicted;
      ctx.save(); ctx.beginPath(); ctx.rect(L.left, L.top - 4, w - L.left - L.right, L.ph + 8); ctx.clip();
      if (open) {
        D.xs.forEach((x, i) => {
          const a = L.Y(D.ys[i]), b = L.Y(D.at(W, x)), side = Math.abs(a - b);
          if (side > 0.5) {
            pen.rect(L.X(x), Math.min(a, b), side, side, c.accentSoft, 0.7);
            ctx.strokeStyle = c.accent; ctx.globalAlpha = 0.7; ctx.lineWidth = 1; ctx.strokeRect(L.X(x) + 0.5, Math.min(a, b) + 0.5, side, side); ctx.globalAlpha = 1;
          }
        });
        D.xs.forEach((x, i) => {
          const a = L.Y(D.ys[i]), b = L.Y(D.at(W, x)), px = L.X(x);
          pen.line([[px, a], [px, b]], c.accent, 1.75);
          pen.line([[px - 3, b], [px + 3, b]], c.accent, 1.5);
        });
      }
      if (explore && st.pinned) pen.line([[L.X(box.x0), L.Y(D.at(st.pinned.w, box.x0))], [L.X(box.x1), L.Y(D.at(st.pinned.w, box.x1))]], c.input, 2, [6, 4]);
      const xa = D.kind === 'line' ? box.x0 : 0;
      pen.line([[L.X(xa), L.Y(D.at(W, xa))], [L.X(box.x1), L.Y(D.at(W, box.x1))]], c.input, 2.25);
      ctx.restore();
      D.xs.forEach((x, i) => pen.dot(L.X(x), L.Y(D.ys[i]), 4, c.ink));
      if (open && !lockedW()) handles(D).forEach(hx => {
        const hy = Math.max(box.y0, Math.min(box.y1, D.at(W, hx)));
        pen.dot(L.X(hx), L.Y(hy), 7, c.paper); pen.ring(L.X(hx), L.Y(hy), 7, c.input, 2);
      });
      const names = D.kind === 'line' ? ['g₀', 'g₁'] : ['g₁', 'g₂'];
      pen.text(explore || D.kind === 'line' ? 'the gradient (g₀, g₁)' : 'the gradient (g₁, g₂)', L.left - 30, L.strip - 8, { align: 'left', color: c.ink, size: micro, font: 'ui', weight: 600 });
      let g = null, color = c.ink, grow = 1;
      if (explore && open) g = D.grad(W);
      if (!explore && st.result && st.result.finite) { g = st.result.g; grow = 1 - (1 - st.u) ** 3; color = st.result.pass ? c.ok : c.accent; }
      const note = explore ? (open ? 'at this line' : 'hidden until you predict') : st.result && st.result.finite ? 'at your certified try' : 'shown when you press Certify';
      pen.text(note, w - L.right, L.strip - 8, { align: 'right', color: c.soft, size: fig });
      arrowRow(s, L, L.strip + 14, names[0], g ? g[0] : null, color, false, grow);
      arrowRow(s, L, L.strip + 44, names[1], g ? g[1] : null, color, true, grow);
    }

    const stage = K.stage(canvas, draw, { height: heightFor });
    const loop = K.loop(host, dt => {
      st.u = Math.min(1, st.u + dt / 0.7);
      stage.redraw();
      if (st.u >= 1) { loop.stop(); st.from = null; render(); }
    });
    function animate() {
      if (K.reduced.matches) { st.u = 1; st.from = null; return; }
      st.u = 0; loop.start();
    }

    function setW(w, how) {
      const prev = st.w.slice();
      st.stopped = false;
      st.w = w.map(v => (Math.abs(v) < 1e-12 ? 0 : v));
      if (explore) {
        st.step = { from: prev, to: st.w.slice() };
        if (how === 'tween') { st.from = prev; st.to = st.w.slice(); animate(); } else { st.from = null; st.u = 1; }
      }
    }

    let drag = null;
    canvas.addEventListener('pointerdown', e => {
      if (!st.predicted || lockedW() || !geo) return;
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, D = st.D;
      let best = -1, bd = 26;
      handles(D).forEach((hx, i) => { const d = Math.hypot(geo.X(hx) - x, geo.Y(Math.max(box.y0, Math.min(box.y1, D.at(st.w, hx)))) - y); if (d < bd) { bd = d; best = i; } });
      if (best < 0) return;
      drag = { i: best };
      canvas.setPointerCapture(e.pointerId); canvas.classList.add('k-dragging'); e.preventDefault();
    });
    canvas.addEventListener('pointermove', e => {
      if (!drag || !geo) return;
      const r = canvas.getBoundingClientRect(), D = st.D;
      const v = Math.max(box.y0, Math.min(box.y1, geo.iy(e.clientY - r.top)));
      let w;
      if (D.kind === 'line') {
        const v0 = drag.i === 0 ? v : st.w[0], v5 = drag.i === 1 ? v : st.w[0] + 5 * st.w[1];
        w = [v0, (v5 - v0) / 5];
        if (explore) w = [Math.max(-30, Math.min(30, w[0])), Math.max(0, Math.min(40, w[1]))];
      } else {
        const sum = v / 5, diff = st.w[0] - st.w[1];
        w = [(sum + diff) / 2, (sum - diff) / 2];
      }
      w = w.map(c => Math.round(c * 100) / 100);
      setW(w, 'drag');
      if (!explore) { st.typed = w.map(c => c.toFixed(2)); clearTry(); }
      render();
    });
    const endDrag = () => { if (drag) { drag = null; canvas.classList.remove('k-dragging'); } };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    function exploreWhy() {
      const D = st.D, w = st.w, g = D.grad(w), Lw = D.risk(w), parts = [];
      if (w[1] <= 0) parts.push('The slope is at its smallest, 0: a flat line that gives every message the same score, whatever its “free”s.');
      else if (w[1] >= 40) parts.push('The slope is at its largest, 40 points per “free”, twice the teammate’s 20.');
      if (w[0] <= -30 || w[0] >= 30) parts.push(`The bias term is at the end of its range, ${fx(w[0], 0)}.`);
      const near = D.gap(w) <= TOL;
      if (near) parts.push(`Both arrows are as good as gone: risk ${Lw.toFixed(3)}, and no line at all, tried or not, gets these six messages below ${(Math.floor(D.Lmin * 1e4) / 1e4).toFixed(4)}.`);
      else if (Math.abs(w[1] - 20) < 0.005 && Math.abs(w[0]) < 0.005) parts.push(`This is the teammate’s line, risk 53. The first entry is 0: sliding it up or down gains nothing. The second, ${fx(g[1])}, says raising the slope lowers the risk.`);
      else if (Math.abs(w[1] - 20) < 0.005) parts.push(`Slope 20 with bias term t = ${fx(w[0], 2)}: every prediction moves by t from the teammate’s line, so the risk is 53 + t² = ${Lw.toFixed(3)}. The first entry, ${fx(g[0])}, is twice the average miss, and it is 0 only at t = 0.`);
      else if (Math.abs(g[0]) < 0.02) parts.push(`The average miss is as good as 0, so moving the bias term alone gains next to nothing. The second entry, ${fx(g[1])}, says the slope can still help: ${g[1] < 0 ? 'raising' : 'lowering'} it lowers the risk.`);
      else parts.push(`Gradient ${pair(g[0], g[1])}: nudging a weight against the sign of its entry lowers the risk, so a better line exists.`);
      const lo = D.at(w, 0), hi = D.at(w, 5);
      if (!near && (lo < 0 || hi > 100)) parts.push(`${lo < 0 ? `At 0 “free”s the line predicts ${fx(lo, 1)}%, below 0.` : ''}${lo < 0 && hi > 100 ? ' ' : ''}${hi > 100 ? `At 5 it predicts ${hi.toFixed(1)}%, past 100.` : ''}`);
      if (st.stopped) parts.push('To bring the average miss to 0 the bias term would have to leave its range, so it stopped at the end.');
      return parts.join(' ');
    }

    function exploreRender() {
      const D = st.D, on = st.predicted, w = st.w;
      host.querySelectorAll('[data-preset]').forEach(b => {
        const target = b.dataset.preset === 'team' ? [0, 20] : [5, 18];
        b.disabled = !on; b.setAttribute('aria-pressed', String(Math.abs(target[0] - w[0]) < 1e-9 && Math.abs(target[1] - w[1]) < 1e-9));
      });
      $('shift').disabled = !on;
      ['w0', 'w1'].forEach((k, i) => { $(k).value = w[i]; $(k).disabled = !on; $(`${k}-out`).textContent = fx(w[i], 2); });
      ['pin', 'reset'].forEach(k => { $(k).disabled = !on; });
      $('key-pin').hidden = !st.pinned;
      const lines = [div([`line ŷ = ${fx(w[0])} + ${fx(w[1])}x`])];
      if (on) {
        const g = D.grad(w), Lw = D.risk(w);
        lines.push(div(['average squared miss L', ['sub', 'S'], ` = ${Lw.toFixed(3)} · gradient ${pair(g[0], g[1])}`]));
        const sp = st.step;
        if (sp && (sp.from[0] !== sp.to[0] || sp.from[1] !== sp.to[1])) {
          const d = [sp.to[0] - sp.from[0], sp.to[1] - sp.from[1]], g0 = D.grad(sp.from), quad = D.X.reduce((a, x) => a + dot(d, x) ** 2, 0) / D.m;
          lines.push(div([`last move: old risk ${D.risk(sp.from).toFixed(3)}, gradient × move ${fx(dot(g0, d))}, average squared change in prediction ${quad.toFixed(3)}. Sum ${(D.risk(sp.from) + dot(g0, d) + quad).toFixed(3)}. New risk ${D.risk(sp.to).toFixed(3)}.`]));
        }
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = exploreWhy();
      $('compare').hidden = !st.pinned || !on;
      if (st.pinned && on) {
        const p = st.pinned.w;
        $('compare').textContent = `Pinned: ŷ = ${fx(p[0])} + ${fx(p[1])}x, risk ${D.risk(p).toFixed(3)}, gradient ${pair(...D.grad(p))}. Now: risk ${D.risk(w).toFixed(3)}, gradient ${pair(...D.grad(w))}.`;
      }
      const g = D.grad(w);
      canvas.setAttribute('aria-label', `The six messages and the line ŷ = ${fx(w[0])} + ${fx(w[1])}x.${on ? ` Misses ${D.xs.map((x, i) => fx(D.at(w, x) - D.ys[i], 1)).join(', ')}, each with its square. Gradient ${pair(g[0], g[1])}.` : ''}`);
    }

    const roundOf = () => SEQ[st.seq % SEQ.length];
    function loadBatch() {
      st.D = model(roundOf()); st.w = [0, 20]; st.typed = ['0', '20']; st.failed = false; st.result = null; st.u = 1;
    }
    function clearTry() { if (st.result && !st.result.pass) st.result = null; }

    function batchCode(D) {
      return D.kind === 'line' ? `xs, ys = [${D.xs.join(', ')}], [${D.ys.join(', ')}]` : `cs, ys = [${D.xs.join(', ')}], [${D.ys.join(', ')}]`;
    }

    function certify() {
      const D = st.D, w = st.typed.map(parseNum), finite = w.every(Number.isFinite);
      if (!finite) { st.result = { finite: false }; render(); return; }
      st.w = w;
      const g = D.grad(w), gap = D.gap(w), pass = gap <= TOL + 1e-9;
      st.result = { finite: true, w, g, gap, risk: D.risk(w), pass, first: !st.failed };
      if (pass) {
        if (!st.failed) st.streak++; else st.streak = 0;
        st.passes.push({ team: D.team, first: !st.failed, D, w });
        if (st.streak >= STREAK) st.solved = true;
      } else { st.failed = true; st.streak = 0; }
      animate();
      render();
    }

    function fixWhy() {
      const D = st.D, r = st.result, names = D.kind === 'line' ? ['g₀', 'g₁'] : ['g₁', 'g₂'];
      if (!st.predicted) return 'Answer the question above to unlock the weights.';
      if (!r) return D.kind === 'line'
        ? 'Type the bias term and the slope, or drag the line, then press Certify. The lab shows no risk until you do: a line that merely looks good will not pass.'
        : 'Type the two weights, or drag the line, then press Certify.';
      if (!r.finite) return D.kind === 'twin'
        ? 'Subtract one equation from the other and you get 0 = 0. Is there another way to solve A w = b?'
        : 'Type two numbers, the bias term and the slope, then press Certify.';
      const gtxt = `Gradient ${pair(r.g[0], r.g[1])}`;
      if (r.pass) {
        const head = `${gtxt}. Certified: your risk is ${tiny(r.gap)} above the smallest any line can reach, so no line on this batch has a risk below ${(Math.floor((r.risk - r.gap) * 1e4) / 1e4).toFixed(4)}.`;
        if (st.solved) return head;
        if (!r.first) return `${head} This batch had a failed try, so it does not count toward the streak; the next batch starts it again.`;
        return `${head} ${st.streak} of ${STREAK} in a row.`;
      }
      const isTeam = Math.abs(r.w[0] - 0) < 1e-9 && Math.abs(r.w[1] - 20) < 1e-9 && D.kind === 'line';
      let t = `${isTeam ? 'That is the teammate’s rule. ' : ''}${gtxt}: nudging a weight against the sign of its entry lowers the risk, so a better line exists.`;
      if (D.kind === 'twin') t += ` Both entries are equal: the twin words always appear together, so only the sum ${names[0].replace('g', 'w')} + ${names[1].replace('g', 'w')} changes a prediction.`;
      return `${t} Not certified, so the streak starts again: certify this batch, then ${STREAK} batches in a row, each on its first try.`;
    }

    let counting = 0;
    function countDown(el, from, to, id) {
      if (el.dataset.run === String(id)) return;
      el.dataset.run = String(id);
      cancelAnimationFrame(counting);
      if (K.reduced.matches) { el.textContent = to.toFixed(4); return; }
      const t0 = performance.now(), span = 900;
      const step = now => {
        const u = Math.min(1, (now - t0) / span), e = 1 - (1 - u) ** 3;
        el.textContent = (from + (to - from) * e).toFixed(4);
        if (u < 1) counting = requestAnimationFrame(step);
      };
      counting = requestAnimationFrame(step);
    }

    function fixRender() {
      const D = st.D, on = st.predicted, r = st.result, locked = lockedW(), k = st.seq % SEQ.length;
      const twin = D.kind === 'twin';
      $('task-text').textContent = 'Three teams want the junk score for their own inboxes, and the product manager signs off only on weights that come with a certificate: a risk within 0.01 of the smallest any line can reach on the team’s batch. Three batches in a row, each certified on its first try, and the junk score ships.';
      $('streak').textContent = st.solved ? `Certified in a row: ${STREAK} of ${STREAK}.` : `Batch ${k + 1}: the ${D.team} inbox, ${D.m} messages · certified in a row: ${st.streak} of ${STREAK}`;
      $('batch-note').textContent = twin
        ? `Twin words: the ${D.team} templates always pair “free” with “gift”, so both counts are equal and there is no constant 1. The weights are w₁ on “free” and w₂ on “gift”, and a message with count c gets (w₁ + w₂) × c. Only the sum matters, so there is one equation: Σc² × (w₁ + w₂) = Σcy. The batch:`
        : 'Each message has a “free” count x and a junk score y; the line is ŷ = w₀ + w₁x. The batch, ready to paste over the first line of the solving program (in the fold “Let the computer solve it”):';
      if (!twin) {
        const link = document.createElement('a');
        link.href = '#set-both-to-zero';
        link.textContent = 'Take me there.';
        $('batch-note').append(' ', link);
      }
      $('batch').textContent = batchCode(D);
      $('t0-label').textContent = twin ? 'Weight on “free” w₁' : 'Bias term w₀';
      $('t1-label').textContent = twin ? 'Weight on “gift” w₂' : 'Slope w₁';
      ['t0', 't1'].forEach((key, i) => {
        const el = $(key);
        if (el.value !== st.typed[i]) el.value = st.typed[i];
        el.disabled = !on || locked;
        el.setAttribute('aria-invalid', String(on && !Number.isFinite(parseNum(st.typed[i]))));
      });
      $('certify').disabled = !on || locked;
      $('next').hidden = !(r && r.pass && !st.solved);
      $('another').hidden = !st.solved;
      $('reset').disabled = !on || locked;
      const lines = [];
      if (r && r.finite) {
        lines.push(div([`your weights ${pair(r.w[0], r.w[1], 2)} · risk ${r.risk.toFixed(3)}`]));
        lines.push(r.pass
          ? div([['span', `certified: ${tiny(r.gap)} above the best line`, 'k-pass']])
          : div([['span', 'not certified: a better line exists', 'changed']]));
      } else if (r && !r.finite) lines.push(div([['span', `not a number: ${st.typed.map(t => `“${t}”`).join(' and ')}`, 'changed']]));
      else lines.push(div([on ? 'no try on this batch yet' : 'locked until you predict']));
      $('result').replaceChildren(...lines);
      $('why').textContent = fixWhy();
      $('win').hidden = !st.solved;
      if (st.solved) {
        const last = st.passes[st.passes.length - 1], teams = st.passes.slice(-STREAK).map(p => p.team);
        $('win-teams').textContent = `Three batches in a row, each certified on its first try: the ${teams[0]}, ${teams[1]} and ${teams[2]} inboxes, one of them with twin words that can’t be told apart.`;
        const D0 = last.D, first = D0.risk([0, 20]);
        $('win-first').textContent = first.toFixed(3);
        $('win-min').textContent = (Math.floor(D0.Lmin * 1e4) / 1e4).toFixed(4);
        countDown($('win-now'), first, D0.risk(last.w), st.passes.length);
        $('win-story').textContent = 'The product manager signs off, and the junk score goes live in three more inboxes. When someone asks whether a line nobody tried could do much better, you have the answer: not by more than 0.01, checked on their own messages.';
        document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      }
      canvas.setAttribute('aria-label', `The ${D.team} batch: ${D.m} messages with counts ${D.xs.join(', ')} and junk scores ${D.ys.join(', ')}, and your line${twin ? ` with weights ${pair(st.w[0], st.w[1], 2)}` : ` ŷ = ${fx(st.w[0], 2)} + ${fx(st.w[1], 2)}x`}.${r && r.finite ? ` Gradient at your try ${pair(r.g[0], r.g[1])}.` : ''}`);
    }

    function render() {
      if (explore) exploreRender(); else fixRender();
      stage.resize();
    }

    if (explore) {
      ['task', 'fix-controls', 'next', 'another', 'win'].forEach(k => { $(k).hidden = true; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. The teammate’s line, 20 points per “free” with bias term 0, has an average squared miss of 53 on the six messages. Keep the slope at 20 and move only the bias term, up or down. What is the smallest average squared miss you can reach?',
        options: [['53', '53: no bias term does better'], ['50', 'A little under 53, about 50'], ['45', 'About 45'], ['0', 'Close to 0']], right: '53',
        hints: {
          50: 'A little under 53 is where the slope can take you. With the slope held at 20, sliding the line by t changes the risk by 2 × (average miss) × t + t². What is the average miss of the teammate’s line?',
          45: 'Sliding the line by t changes the risk by 2 × (average miss) × t + t². Work out the average miss of the teammate’s line first: predictions 0, 20, 40, 60, 80, 100 against the six scores.',
          0: 'A line with slope 20 cannot follow the S-shape. Shifting it up or down only trades the misses on one side for misses on the other.',
        },
        explain: 'The misses of (0, 20) are −2, 10, 5, −10, −8 and 5, and they add to 0. So sliding the line by t gives a risk of 53 + 2 · 0 · t + t², never below 53. Her bias term is already the best one for slope 20. Only the slope can help: the second gradient entry, −5.667, says to raise it.',
        onSolved: () => { st.predicted = true; reveal('open'); render(); },
        focusAfter: () => $('shift'),
      });
      const PRE = { team: [0, 20], other: [5, 18] };
      host.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => { setW(PRE[b.dataset.preset].slice(), 'tween'); render(); }));
      $('shift').addEventListener('click', () => {
        const D = st.D, mean = D.ys.reduce((a, y, i) => a + (D.at(st.w, D.xs[i]) - y), 0) / D.m;
        const w0 = st.w[0] - mean;
        setW([Math.max(-30, Math.min(30, w0)), st.w[1]], 'tween'); st.stopped = Math.abs(w0) > 30; render();
      });
      ['w0', 'w1'].forEach((k, i) => $(k).addEventListener('input', () => { const w = st.w.slice(); w[i] = Number($(k).value); setW(w, 'slide'); render(); }));
      $('pin').addEventListener('click', () => { st.pinned = { w: st.w.slice() }; render(); });
      $('reset').addEventListener('click', () => { Object.assign(st, { pinned: null, step: null }); setW([0, 20], 'tween'); st.step = null; render(); $('reset').focus(); });
    } else {
      ['explore-controls', 'pin', 'jump'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls'].forEach(k => { $(k).hidden = false; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'One prediction before your first try. The first batch comes from the support team: 8 messages with “free” counts 1, 4, 6, 6, 6, 0, 2 and 0 (their squares add to 129). Suppose you type its best line exactly except for one slip of 0.1: once in the bias term, once in the slope. Which slip raises the risk more, and by how much?',
        options: [['same', 'The same: both slips are 0.1'], ['bias', 'The bias term slip'], ['four', 'The slope slip, about 4 times more'], ['sixteen', 'The slope slip, about 16 times more']], right: 'sixteen',
        hints: {
          same: 'Both slips are 0.1 in the weights, but not in the predictions. A bias slip moves every prediction by 0.1; a slope slip moves message i’s by 0.1 × xᵢ, and the support batch has counts up to 6.',
          bias: 'A bias slip moves every prediction by 0.1. A slope slip moves message i’s by 0.1 × xᵢ, which is more for every count above 1, and five of the support batch’s eight counts are above 1.',
          four: 'The predictions move about 3 times more on average. But the expansion squares each change before averaging, and the big counts then weigh far more.',
        },
        explain: 'At the best line the gradient is 0, so by the expansion a slip Δ adds only the average squared change in prediction, (1/8) Σ ⟨Δ, xᵢ⟩². A bias slip of 0.1 moves every prediction by 0.1 and adds 0.1² = 0.01. A slope slip of 0.1 moves message i’s prediction by 0.1 xᵢ, and the support batch’s counts squared add to 129, so it adds 0.01 × 129/8 = 0.161, 16.1 times more. The lab certifies within 0.01, so be fussier with the slope: a slip of 0.03 there already fails. Now solve the batch.',
        onSolved: () => { st.predicted = true; reveal('open'); render(); },
        focusAfter: () => $('t0'),
      });
      ['t0', 't1'].forEach((key, i) => $(key).addEventListener('input', () => {
        st.typed[i] = $(key).value;
        const v = parseNum(st.typed[i]);
        if (Number.isFinite(v)) { const w = st.w.slice(); w[i] = v; st.w = w; }
        clearTry(); render();
      }));
      ['t0', 't1'].forEach(key => $(key).addEventListener('keydown', e => { if (e.key === 'Enter') certify(); }));
      $('certify').addEventListener('click', certify);
      $('next').addEventListener('click', () => { st.seq++; loadBatch(); render(); $('t0').focus(); });
      const fresh = () => { st.seq = 3 * (Math.floor(st.seq / 3) + 1); Object.assign(st, { streak: 0, solved: false, passes: [] }); loadBatch(); };
      $('another').addEventListener('click', () => { fresh(); render(); $('t0').focus(); });
      $('reset').addEventListener('click', () => { st.w = [0, 20]; st.typed = ['0', '20']; st.result = null; render(); $('reset').focus(); });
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
