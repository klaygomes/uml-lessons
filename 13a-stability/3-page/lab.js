/* Flare drawing adapted from the iwrzwr visual archive, Flare Stem (Field Operations). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, D = window.LAB_DATA, MINUS = K.MINUS;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const f = (v, d = 2) => K.fmt(v, d);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mix = (a, b, q) => a + (b - a) * q;
  const WORDS = ['free', 'gift', 'prize', 'bonus', 'offer'];
  const LAMS = [0, 0.001, 0.0015, 0.002, 0.003, 0.005, 0.007, 0.01, 0.015, 0.02, 0.03, 0.05, 0.07, 0.1, 0.15, 0.2, 0.3];
  const R = 15, STREAK = 3, BEST = 0.2994;
  const lamText = v => String(v);

  function vec(code, e) {
    const [y, c, ...s] = code, fv = 0.4 * y * c;
    return [s.map(t => fv + (t > 0 ? e : -e)), y];
  }

  function fit(S, lam) {
    const X = S.map(([x, y]) => [...x, y]), k = 2 * lam * S.length;
    const M = [0, 1, 2, 3, 4].map(i => [0, 1, 2, 3, 4, 5].map(j => X.reduce((s, r) => s + r[i] * r[j], 0) + (i === j ? k : 0)));
    for (let c = 0; c < 5; c++) {
      const p = M[c][c];
      if (Math.abs(p) < 1e-9) return null;
      M[c] = M[c].map(v => v / p);
      for (let r = 0; r < 5; r++) if (r !== c) { const g = M[r][c]; M[r] = M[r].map((v, j) => v - g * M[c][j]); }
    }
    return M.map(row => row[5]);
  }

  const riskOf = (p, e) => w => {
    const s = w.reduce((a, b) => a + b, 0), q = w.reduce((a, b) => a + b * b, 0);
    return (0.16 * s * s + e * e * q - 0.8 * (2 * p - 1) * s + 1) / 2;
  };
  const L16 = riskOf(0.8, 0.04);
  const trainFit = (S, w) => S.reduce((a, [x, y]) => a + (x.reduce((t, v, j) => t + v * w[j], 0) - y) ** 2 / 2, 0) / S.length;
  const total = w => w.reduce((a, b) => a + b, 0);
  const sq = w => w.reduce((a, b) => a + b * b, 0);
  const spread = w => Math.max(...w) - Math.min(...w);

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

  function drawFlare(s, box, w, { prev = null, done = false, title }) {
    const { pen, c, ctx } = s, fig = size('--text-fig');
    const half = box.h / 2 - 10, mid = box.y + box.h / 2;
    const vy = v => mid - clamp(v, -R, R) / R * half;
    const labelW = 96, rim = box.x + box.w - labelW - 18, slot = rim + 12, start = box.x + 28;
    const throat = mix(start, rim, 0.3), shoulder = mix(start, rim, 0.46);
    const labelY = ws => {
      const gap = fig + 5, order = ws.map((v, j) => ({ j, y: vy(v) })).sort((a, b) => a.y - b.y);
      order.forEach((o, i) => { o.y = Math.max(o.y, i ? order[i - 1].y + gap : box.y + 4); });
      for (let i = order.length - 1; i >= 0; i--) order[i].y = Math.min(order[i].y, i < order.length - 1 ? order[i + 1].y - gap : box.y + box.h - 4);
      const ys = []; order.forEach(o => { ys[o.j] = o.y; });
      return ys;
    };
    pen.text(title, box.x, box.y - 10, { align: 'left', color: c.ink, size: size('--text-micro'), font: 'ui', weight: 600 });
    [-15, -10, -5, 0, 5, 10, 15].forEach(v => {
      pen.line([[start, vy(v)], [rim, vy(v)]], c.rule, 1, v ? [2, 4] : []);
      pen.text(v < 0 ? `${MINUS}${-v}` : String(v), start - 5, vy(v) + 4, { align: 'right', color: c.soft, size: fig });
    });
    pen.line([[start, vy(BEST)], [rim, vy(BEST)]], c.soft, 1, [5, 4]);
    pen.line([[rim, box.y + 2], [rim, box.y + box.h - 2]], c.rule, 1);
    const lineFor = (ws, color, width, dash, alpha = 1, tie = false) => {
      const at = tie ? labelY(ws) : null;
      const ys = vy(total(ws) / 5);
      ws.forEach((v, j) => {
        pen.line([[throat, ys], [shoulder, ys + (j - 2) * 3], [rim, vy(v)]], color, width, dash, alpha);
        if (tie) pen.line([[rim, vy(v)], [slot, at[j]]], c.soft, 1, [], 0.9);
      });
      return ys;
    };
    if (!w) {
      pen.text('no unique ERM on these messages', mix(start, rim, 0.5), mid - 8, { color: c.accentInk, size: fig, weight: 600 });
      return;
    }
    const ink = done ? c.ok : c.ink, ys = lineFor(w, ink, 1.5, [], 1, true);
    pen.line([[start, ys], [throat, ys]], ink, 3);
    pen.line([[throat - 3, ys - 5], [throat - 3, ys + 5]], c.soft, 1);
    pen.rect(start + 2, ys - fig - 10, fig * 6.6, fig + 4, c.paper, 0.85);
    pen.text(`s/5 = ${f(total(w) / 5)}`, start + 4, ys - 9, { align: 'left', color: ink, size: fig, weight: 600 });
    if (prev) prev.forEach(v => pen.line([[rim - 6, vy(v)], [rim + 6, vy(v)]], c.soft, 2, [], 0.9));
    const at = labelY(w);
    w.forEach((v, j) => {
      const y = at[j];
      pen.line([[slot, y], [slot + 6, y]], ink, 1.5);
      pen.text(`${WORDS[j]} ${f(v)}`, slot + 10, y + 4, { align: 'left', color: ink, size: fig });
      if (Math.abs(v) > R) {
        const yy = vy(v), d = v > 0 ? -1 : 1;
        pen.line([[rim - 5, yy + d * 6], [rim, yy], [rim + 5, yy + d * 6]], c.accent, 2);
      }
    });
    ctx.globalAlpha = 1;
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('rs-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    let st;
    const veil = on => { [...host.children].forEach(el => { if (el !== $('ask')) el.classList.toggle('k-veil', !on); }); };

    const L1 = w => {
      const wide = w >= 600, flare = { x: 4, y: 26, w: w - 8, h: wide ? 210 : 230 };
      const spark = { x: 46, y: flare.y + flare.h + 48, w: w - 46 - 70, h: 84 };
      return { wide, flare, spark, h: spark.y + spark.h + 30 };
    };
    const L2 = w => {
      const wide = w >= 600, flare = { x: 4, y: 26, w: w - 8, h: wide ? 180 : 200 }, top = flare.y + flare.h + 56;
      if (wide) {
        const cw = Math.floor((w - 50 - 56 - 64) / 2);
        const c1 = { x: 50, y: top, w: cw, h: 150 }, c2 = { x: 50 + cw + 64, y: top, w: cw, h: 150 };
        return { wide, flare, c1, c2, h: top + 150 + 44 };
      }
      const c1 = { x: 50, y: top, w: w - 50 - 12, h: 140 }, c2 = { x: 50, y: top + 140 + 76, w: w - 50 - 12, h: 140 };
      return { wide, flare, c1, c2, h: c2.y + 140 + 44 };
    };

    function drawSpark(s, box) {
      const { pen, c } = s, fig = size('--text-fig'), H = st.hist.slice(-24);
      const lo = 0.3, hi = 0.7, Y = v => box.y + box.h * (hi - clamp(v, lo, hi)) / (hi - lo);
      const X = i => box.x + (H.length < 2 ? box.w / 2 : box.w * i / (Math.max(H.length, 8) - 1));
      pen.text('production error, step by step', box.x - 42, box.y - 12, { align: 'left', color: c.ink, size: size('--text-micro'), font: 'ui', weight: 600 });
      [0.3, 0.5, 0.7].forEach(v => {
        pen.line([[box.x, Y(v)], [box.x + box.w, Y(v)]], c.rule, 1, v === 0.3 ? [] : [2, 4]);
        pen.text(f(v, 1), box.x - 6, Y(v) + 4, { align: 'right', color: c.soft, size: fig });
      });
      pen.line([[box.x, Y(0.32036)], [box.x + box.w, Y(0.32036)]], c.soft, 1, [5, 4]);
      pen.text('best 0.320', box.x + box.w, Y(0.3) + 16, { align: 'right', color: c.soft, size: fig });
      if (!H.length) return;
      pen.line(H.map((h, i) => [X(i), Y(h.prod)]), c.ink, 1.5);
      H.forEach((h, i) => pen.dot(X(i), Y(h.prod), 2.5, c.ink));
      const last = H[H.length - 1], lx = X(H.length - 1), ly = Y(last.prod);
      pen.rect(lx - 4, ly - 4, 8, 8, c.accent);
      pen.text(f(last.prod, 3), lx + 8, ly - 6, { align: 'left', color: c.accentInk, size: fig, weight: 600 });
    }

    function drawPanel(s, box, kind) {
      const { pen, c } = s, fig = size('--text-fig'), cp = camp(), rows = cp.rows, n = rows.length - 1;
      const X = i => box.x + 6 + i * (box.w - 12) / n;
      let lo, hi, title, target, label;
      if (kind === 'change') { lo = 0; hi = cp.G * 2.2; title = 'replace-one change, measured'; target = cp.G; label = `promise 1: ${cp.G}`; }
      else { lo = Math.floor((rows[1].fit - 0.005) * 100) / 100; hi = Math.ceil((cp.P + 0.025) * 100) / 100; title = 'training loss, and loss plus change'; target = cp.P; label = `promise 2: ${cp.P}`; }
      const Y = v => box.y + box.h * (hi - clamp(v, lo, hi)) / (hi - lo);
      pen.text(title, box.x - 44, box.y - 14, { align: 'left', color: c.ink, size: size('--text-micro'), font: 'ui', weight: 600 });
      pen.line([[box.x, box.y + box.h], [box.x + box.w, box.y + box.h]], c.rule, 1);
      pen.line([[box.x, box.y], [box.x, box.y + box.h]], c.rule, 1);
      const dg = kind === 'change' ? 3 : 2;
      [lo, hi].forEach(v => pen.text(f(v, dg), box.x - 6, Y(v) + (v === hi ? 9 : 0), { align: 'right', color: c.soft, size: fig }));
      rows.forEach((r, i) => pen.line([[X(i), box.y + box.h], [X(i), box.y + box.h + 4]], c.soft, 1));
      [0, 2, 5, 7, 9, 11, 13].forEach(i => pen.text(lamText(D.grid[i]), X(i), box.y + box.h + 17, { color: c.soft, size: fig }));
      pen.text('λ', box.x + box.w, box.y + box.h + 32, { align: 'right', color: c.soft, size: fig });
      pen.line([[box.x, Y(target)], [box.x + box.w, Y(target)]], c.ink, 1.5, [7, 4]);
      pen.rect(box.x + box.w - label.length * fig * 0.62 - 6, Y(target) - fig - 7, label.length * fig * 0.62 + 6, fig + 4, c.paper, 0.85);
      pen.text(label, box.x + box.w - 3, Y(target) - 6, { align: 'right', color: c.ink, size: fig });
      pen.line([[X(st.stop), box.y], [X(st.stop), box.y + box.h]], c.input, 2);
      const won = st.signed && st.signed.pass;
      [...st.measured].sort((a, b) => a - b).forEach(i => {
        const r = rows[i], x = X(i), good = won && st.signed.ix === i, dot = good ? c.ok : c.accent;
        const showing = st.counting && st.counting.ix === i;
        if (showing) return;
        if (kind === 'change') {
          const off = r.change > hi, y = Y(r.change);
          pen.line([[x, box.y + box.h], [x, y]], dot, 2, [], 0.5);
          pen.dot(x, y, 4, dot);
          if (off) pen.text(`${f(r.change, 3)} ↑`, x > box.x + box.w * 0.6 ? x - 6 : x + 6, box.y + 10, { align: x > box.x + box.w * 0.6 ? 'right' : 'left', color: c.accentInk, size: fig });
        } else {
          const yf = Y(r.fit), ys = Y(r.sum);
          pen.line([[x, yf], [x, ys]], dot, 2);
          pen.ring(x, yf, 4, c.ink, 1.5);
          pen.dot(x, ys, 4, dot);
          if (r.sum > hi) pen.text(`${f(r.sum, 3)} ↑`, x > box.x + box.w * 0.6 ? x - 6 : x + 6, box.y + 10, { align: x > box.x + box.w * 0.6 ? 'right' : 'left', color: c.accentInk, size: fig });
          if (r.fit < lo) pen.text(`loss ${f(r.fit, 3)} ↓`, x + 6, box.y + box.h - 6, { align: 'left', color: c.soft, size: fig });
          if (st.signed && st.signed.ix === i) {
            const yp = Y(st.signed.row.prod);
            pen.line([[x + 8, yp - 4], [x + 16, yp + 4]], c.ink, 1.5); pen.line([[x + 16, yp - 4], [x + 8, yp + 4]], c.ink, 1.5);
          }
        }
      });
    }

    const camp = () => D.campaigns[st.cix % D.campaigns.length];
    const tonight = () => { const cp = camp(); return cp.tonight.map(code => vec(code, cp.e)); };

    function draw(s) {
      if (!st) return;
      if (explore) {
        const Ly = L1(s.w);
        drawFlare(s, Ly.flare, st.shown, { prev: st.prev, title: 'tonight’s filter: the five weights' });
        drawSpark(s, Ly.spark);
      } else {
        const Ly = L2(s.w);
        if (!st.predicted) return;
        drawFlare(s, Ly.flare, st.shown, { prev: st.prev, done: Boolean(st.signed && st.signed.pass), title: Ly.wide ? `tonight’s filter on ${camp().name}: the five weights` : 'tonight’s filter: the five weights' });
        drawPanel(s, Ly.c1, 'change');
        drawPanel(s, Ly.c2, 'sum');
      }
    }

    const stage = K.stage(canvas, draw, { height: w => (explore ? L1(w) : L2(w)).h });
    const loop = K.loop(host, dt => {
      if (st.anim) {
        st.anim.u = Math.min(1, st.anim.u + dt / 0.6);
        const q = 1 - (1 - st.anim.u) ** 3;
        st.shown = st.anim.from.map((v, j) => mix(v, st.w[j], q));
        if (st.anim.u >= 1) { st.anim = null; st.shown = st.w; }
      }
      if (st.counting) {
        st.counting.u = Math.min(1, st.counting.u + dt / 0.9);
        if (st.counting.u >= 1) { finishMeasure(); }
        else renderBudget();
      }
      stage.redraw();
      if (!st.anim && !st.counting) { loop.stop(); render(); }
    });

    function animateTo(prevW) {
      st.prev = prevW;
      if (!prevW || !st.w || K.reduced.matches) { st.shown = st.w; st.anim = null; return; }
      st.anim = { from: prevW.slice(), u: 0 }; st.shown = prevW.slice(); loop.start();
    }

    if (explore) {
      const start = D.start.map(code => vec(code, 0.04));
      const fresh = () => ({ predicted: false, S: start.slice(), night: 1, ni: 0, si: 0, swaps: 0, extra: 0, li: 0, w: null, shown: null, prev: null, hist: [], anim: null, last: null, tried: false });
      st = fresh();
      const lam = () => LAMS[st.li];
      const tag = () => `night ${st.night}${st.swaps ? `, ${st.swaps} more message${st.swaps > 1 ? 's' : ''} replaced` : ''}`;
      const refit = (kind) => {
        const before = st.w;
        st.w = fit(st.S, lam());
        st.last = kind && before && st.w ? { kind, dFree: st.w[0] - before[0], dTotal: total(st.w) - total(before) } : kind ? { kind } : null;
        if (st.w) st.hist.push({ prod: L16(st.w) });
        animateTo(before);
      };
      refit(null);

      function exploreWhy() {
        if (!st.predicted) return 'Answer the question above to open the lab. Until then it shows night 1, as in the table.';
        if (!st.w) return 'These twenty messages do not pin down a unique ERM: the system has no single solution. Replace a message, step to the next night, or raise λ, and it has one again.';
        const l = lam(), w = st.w, prod = L16(w), parts = [];
        const a = st.last;
        if (a && a.dFree !== undefined) {
          if (a.kind === 'night') parts.push(`Night ${st.night}: three messages replaced. “free” moved by ${f(a.dFree)} and the total s by ${f(a.dTotal, 3)}.${st.extra ? ' Your extra single replacements are still in the training sequence, so this night differs from the table’s.' : ''}`);
          else if (a.kind === 'one') parts.push(`One message of twenty replaced: “free” moved by ${f(a.dFree)} and the total s by ${f(a.dTotal, 3)}.`);
          else parts.push(`λ changed: “free” moved by ${f(a.dFree)} and the total s by ${f(a.dTotal, 3)}.`);
        }
        const erm = fit(st.S, 0);
        if (l === 0) parts.push(`The stem sits at s/5 = ${f(total(w) / 5)}, but the lines fan out over ${f(spread(w), 1)}: the training loss is almost flat along the directions that only shuffle weight between the twins, so the jitter decides the split. Production error ${f(prod, 3)}; the best possible is 0.320.`);
        else parts.push(`λ is a price on squared length, explained just below. It adds 2λ = ${f(2 * l, 3)} of curvature in every direction; the valley’s own is about 0.0019. The five weights now span ${f(spread(w), 2)}${erm ? `, where ERM on these same messages spans ${f(spread(erm), 1)}` : ''}. Production error ${f(prod, 3)}; the best possible is 0.320.${total(w) / 5 < 0.24 ? ` The price has started to pull the total down too: s/5 = ${f(total(w) / 5)}.` : ''}`);
        if (st.ni >= D.nights.length) parts.push('The recorded nights end here: press Reset to start the week again, or read on.');
        else parts.push(l === 0 || !st.tried ? 'Next: press “Next night” or “Replace one message”.' : 'Next: move λ again, or press “Next night”.');
        return parts.join(' ');
      }

      function exploreRender() {
        const on = st.predicted;
        veil(on);
        $('night').disabled = !on || st.ni >= D.nights.length;
        $('one').disabled = !on;
        $('lam-box').hidden = !st.tried;
        $('lam').disabled = !on; $('lam').value = String(st.li);
        $('lam-out').textContent = lamText(lam());
        $('lam').setAttribute('aria-valuetext', `λ = ${lamText(lam())}`);
        $('reset').disabled = !on;
        const w = st.w, lines = [];
        lines.push(div([`${tag()} · λ = ${lamText(lam())}${lam() === 0 ? ' (ERM)' : ''}`]));
        if (w) {
          lines.push(div([WORDS.map((n, j) => `${n} ${f(w[j])}`).join(' · ')]));
          lines.push(div([`total s ${f(total(w))} · ‖w‖² ${f(sq(w), sq(w) < 10 ? 3 : 1)} · training loss ${f(trainFit(st.S, w), 3)} · production error `, ['span', f(L16(w), 3), 'changed']]));
        }
        $('result').replaceChildren(...lines);
        $('why').textContent = exploreWhy();
        canvas.setAttribute('aria-label', w ? `Tonight’s filter, ${tag()}, λ = ${lamText(lam())}: ${WORDS.map((n, j) => `${n} ${f(w[j])}`).join(', ')}; total ${f(total(w))}; production error ${f(L16(w), 3)}.` : 'No unique ERM on these messages.');
      }
      st.renderMode = exploreRender;

      $('key-fix').hidden = true;
      ['task', 'fix-controls', 'advance', 'another', 'win'].forEach(k => { $(k).hidden = true; }); $('task').remove();
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. Night 1’s filter puts 2.24 on “free”. Now replace just one of its twenty messages with a fresh one and retrain ERM. Three-message nights moved that weight by as much as 10. Typically, how far does one message move it?',
        options: [['0.01', 'about 0.01'], ['0.1', 'about 0.1'], ['1', 'about 1'], ['10', 'about 10']],
        right: '1',
        hints: {
          '0.01': 'At 0.01, one message in twenty would barely register. But the valley is nearly flat, with curvature 0.0019 along a shuffle: a small change in its tilt moves its lowest point a long way.',
          '0.1': '0.1 would make one message dozens of times weaker than three, while it is a third of the change. The valley’s floor is as flat for one new message as for three.',
          '10': '10 is the size of the biggest three-message night, night 1 to night 2. One message changes the training sequence a third as much as three.',
        },
        explain: 'Half of all single swaps move it by more than about 0.7. The one you are about to make moves it by 0.81, from 2.24 to 1.42, while the total s moves by only 0.025. A single new message is enough to re-tilt the flat valley, and its bottom slides along it. Watch it happen, then step through the nights.',
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('one'),
      });

      $('night').addEventListener('click', () => {
        if (st.ni >= D.nights.length) return;
        D.nights[st.ni].forEach(([i, code]) => { st.S[i] = vec(code, 0.04); });
        st.ni++; st.night++; st.swaps = 0;
        st.tried = true; refit('night'); render();
      });
      $('one').addEventListener('click', () => {
        const [i, code] = D.singles[st.si % D.singles.length];
        st.S[i] = vec(code, 0.04); st.si++; st.swaps++; st.extra++;
        st.tried = true; refit('one'); render();
      });
      $('lam').addEventListener('input', () => { st.li = Number($('lam').value); refit('lam'); render(); });
      $('reset').addEventListener('click', () => {
        const { predicted, tried } = st;
        loop.stop(); st = fresh(); st.predicted = predicted; st.tried = tried; st.renderMode = exploreRender;
        refit(null); render(); $('reset').focus();
      });
    } else {
      const fresh = () => ({ predicted: false, cix: 0, stop: 0, measured: new Set([0]), budget: D.budget, signed: null, failed: false, streak: 0, passes: [], solved: false, counting: null, w: null, shown: null, prev: null, anim: null });
      st = fresh();
      const refit = () => { const before = st.w; st.w = fit(tonight(), D.grid[st.stop]); animateTo(before); };
      refit(); st.prev = null;

      function renderBudget() {
        const left = st.budget;
        $('budget').textContent = st.counting
          ? `Simulating night ${Math.round(D.sims * st.counting.u).toLocaleString('en-US')} of ${D.sims.toLocaleString('en-US')}…`
          : `Measurements left for this campaign: ${left} of ${D.budget}. ERM (λ = 0) is already measured.`;
      }

      function finishMeasure() {
        st.measured.add(st.counting.ix); st.budget--; st.counting = null;
      }

      function judge(cp, row) {
        const p1 = row.change <= cp.G, p2 = row.sum <= cp.P, l = lamText(row.lam);
        if (p1 && p2) return { pass: true, head: 'signed: both promises kept', why: `Both promises kept at λ = ${l}, as measured: overfitting gap ${f(row.change, 4)}, at most ${cp.G}, and expected production error ${f(row.sum, 4)}, at most ${cp.P}. The manager checks the second against the true risk, which only a simulator can compute, averaged over the same nights: ${f(row.prod, 4)}.` };
        if (!p1 && !p2) return { pass: false, head: 'rejected: both promises broken', why: `At λ = ${l} the filter changes its mind by ${f(row.change, 4)} about an example it has seen, so it overfits by ${f(row.change, 4)} on average, above the promised ${cp.G}; and training loss plus change is ${f(row.sum, 4)}, above ${cp.P}. The formula gives ${f(row.prod, 4)}.` };
        if (!p1) return { pass: false, head: 'rejected: promise 1 broken', why: `At λ = ${l} the filter changes its mind by ${f(row.change, 4)} about an example it has seen: that is ${f(row.change, 4)} of overfitting on average, above the promised ${cp.G}. The formula’s production error, ${f(row.prod, 4)}, does not rescue a broken first promise.` };
        return { pass: false, head: 'rejected: promise 2 broken', why: `Stable at λ = ${l}, with a replace-one change of only ${f(row.change, 4)}, but the training loss has risen to ${f(row.fit, 4)}, so loss plus change is ${f(row.sum, 4)}, above the promised ${cp.P}. The filter is over-shrunk. The formula agrees: ${f(row.prod, 4)}.` };
      }

      function sign() {
        if (!st.predicted || st.solved || (st.signed && st.signed.pass) || !st.measured.has(st.stop) || st.counting) return;
        const cp = camp(), row = cp.rows[st.stop], v = judge(cp, row);
        st.signed = { ix: st.stop, row, ...v };
        if (v.pass) {
          if (!st.failed) st.streak++; else st.streak = 0;
          st.passes.push({ cp, row, first: !st.failed });
          if (st.streak >= STREAK) st.solved = true;
        } else { st.failed = true; st.streak = 0; }
        render();
      }

      let counting = 0;
      function countDown(el, from, to, id) {
        if (el.dataset.run === String(id)) return;
        el.dataset.run = String(id);
        cancelAnimationFrame(counting);
        const show = v => { el.textContent = `${f(from, 3)} → ${f(v, 3)}`; };
        if (K.reduced.matches) { show(to); return; }
        const t0 = performance.now(), span = 1200;
        const step = now => {
          const u = Math.min(1, (now - t0) / span), e = 1 - (1 - u) ** 3;
          show(from + (to - from) * e);
          if (u < 1) counting = requestAnimationFrame(step);
        };
        counting = requestAnimationFrame(step);
      }

      function weekMove(l) {
        let S = D.start.map(code => vec(code, 0.04)), prev = fit(S, l), worst = 0;
        for (let n = 0; n < 5; n++) {
          D.nights[n].forEach(([i, code]) => { S[i] = vec(code, 0.04); });
          const w = fit(S, l); worst = Math.max(worst, Math.abs(w[0] - prev[0])); prev = w;
        }
        return worst;
      }

      function fixRender() {
        const cp = camp(), on = st.predicted, done = Boolean(st.signed && st.signed.pass), busy = Boolean(st.counting);
        veil(on);
        $('task-text').textContent = `The manager will ship a λ for the nightly job only with two promises about the average night. “Measure this λ” runs the simulator: ${D.sims.toLocaleString('en-US')} nights of the campaign, each with one fresh message swapped in, and reports the average training loss and the average replace-one change. The simulator is shared, so each campaign gets ${D.budget} measurements. Sign one λ you have measured. A campaign counts only if your first signature keeps both promises; three campaigns in a row and the filter ships.`;
        rich($('promises'), []);
        [`Promise 1: expected overfitting gap at most ${cp.G}`, `Promise 2: expected production error at most ${cp.P}`].forEach(t => { const li = document.createElement('li'); li.textContent = t; $('promises').append(li); });
        $('streak').textContent = st.solved ? `Kept in a row: ${STREAK} of ${STREAK}.` : `Campaign: ${cp.name}, ${cp.about} · kept in a row: ${st.streak} of ${STREAK}`;
        const lam = D.grid[st.stop];
        $('stop').value = String(st.stop); $('stop').disabled = !on || done || busy;
        $('stop-out').textContent = lamText(lam);
        $('stop').setAttribute('aria-valuetext', `λ = ${lamText(lam)}`);
        $('measure').disabled = !on || done || busy || st.measured.has(st.stop) || st.budget <= 0;
        $('measure').textContent = st.measured.has(st.stop) ? `λ = ${lamText(lam)} measured` : `Measure λ = ${lamText(lam)}`;
        $('sign').disabled = !on || done || busy || !st.measured.has(st.stop);
        $('sign').textContent = `Sign λ = ${lamText(lam)}`;
        $('advance').hidden = !((done && !st.solved) || (!st.solved && st.predicted && !st.counting && st.budget <= 0 && ![...st.measured].some(i => cp.rows[i].change <= cp.G && cp.rows[i].sum <= cp.P)));
        $('ask').hidden = st.cix > 0;
        $('ask2').hidden = st.cix !== 1;
        $('another').hidden = !st.solved;
        $('reset').disabled = !on || done || busy;
        $('key-formula').hidden = !st.signed;
        renderBudget();
        const lines = [], w = st.w, S = tonight(), L = riskOf(cp.p, cp.e), row = cp.rows[st.stop];
        lines.push(div([`${cp.name}, tonight’s ${cp.m} messages · λ = ${lamText(lam)}${lam === 0 ? ' (ERM)' : ''}`]));
        if (on && w) {
          lines.push(div([WORDS.map((n, j) => `${n} ${f(w[j])}`).join(' · ')]));
          lines.push(div([`total s ${f(total(w))} · tonight’s production error ${f(L(w), 3)} (one night: never counts)`]));
        }
        if (on && st.measured.has(st.stop) && !(busy && st.counting.ix === st.stop)) lines.push(div([`measured over ${D.sims.toLocaleString('en-US')} nights: training loss ${f(row.fit, 4)} · replace-one change ${f(row.change, 4)} · loss + change ${f(row.sum, 4)}`]));
        else if (on) lines.push(div(['not measured at this λ']));
        if (st.signed && st.signed.ix === st.stop) lines.push(div([['span', st.signed.head, st.signed.pass ? 'k-pass' : 'changed']]));
        $('result').replaceChildren(...lines);
        const passing = [...st.measured].some(i => cp.rows[i].change <= cp.G && cp.rows[i].sum <= cp.P);
        const stuck = on && !busy && !done && st.budget <= 0 && !passing;
        const out = 'None of your measured λ keeps both promises, and this campaign’s budget is spent. Press “Next campaign”: you get the next campaign, with four measurements, and the streak starts again.';
        let why;
        if (!on) why = 'Answer the question above to open the controls.';
        else if (busy) why = `Running ${D.sims.toLocaleString('en-US')} simulated nights at λ = ${lamText(D.grid[st.counting.ix])}…`;
        else if (st.signed && (st.signed.ix === st.stop || done)) {
          why = st.signed.why;
          if (st.signed.pass && !st.solved) why += st.passes[st.passes.length - 1].first ? ` ${st.streak} of ${STREAK} in a row.` : ' This campaign had a rejected signature first, so it does not count toward the streak; the next campaign starts it again.';
          else if (!st.signed.pass) why += ` The streak starts again. ${passing ? 'Sign another measured λ to finish this campaign.' : 'Move the slider and measure another λ.'}`;
          if (st.signed.pass) why += st.solved ? ' Press “Try another” for three more campaigns, or read on.' : ' Press “Next campaign”.';
        } else if (st.measured.has(st.stop)) why = `Measured. Promise 1 needs the average replace-one change to be at most ${cp.G}; promise 2 needs the average training loss plus the average change, the expected production error, to be at most ${cp.P}. ${st.budget > 0 ? 'Sign this λ, or move the slider and measure another.' : 'The budget is spent: sign this λ, or another one you measured.'}`;
        else why = st.budget > 0 ? `Not measured yet. ${st.budget} measurement${st.budget > 1 ? 's' : ''} left for this campaign; tonight’s weights alone do not tell you how the average night will go. Press “Measure”, or sign a λ you have measured.` : 'The simulator budget for this campaign is spent: move the slider to a λ you measured and sign it.';
        if (stuck) why = st.signed && st.signed.ix === st.stop ? `${st.signed.why} ${out}` : out;
        $('why').textContent = why;
        $('win').hidden = !st.solved;
        if (st.solved) {
          const last = st.passes.slice(-STREAK), end = last[last.length - 1];
          $('win-camps').textContent = `Three campaigns in a row, each kept on the first signature: ${last.map(p => `${p.cp.name} at λ = ${lamText(p.row.lam)}`).join(', ')}.`;
          $('win-label').textContent = `Expected production error on ${end.cp.name}, ERM and then your λ:`;
          countDown($('win-now'), end.cp.rows[0].prod, end.row.prod, st.passes.length);
          const gift = last.find(p => p.cp === D.campaigns[0]), gl = gift ? gift.row.lam : 0.1;
          $('win-story').textContent = `Back on the dashboard of the opening week, ERM moved the weight on “free” by up to ${f(weekMove(0))} from one night to the next. With λ = ${lamText(gl)}, ${gift ? 'your signature for the gift campaign' : 'which keeps both of the gift campaign’s promises'}, the most it moves in that week is ${f(weekMove(gl), 3)}.`;
          document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
        }
        canvas.setAttribute('aria-label', on && w ? `${cp.name}, λ = ${lamText(lam)}: tonight’s weights ${WORDS.map((n, j) => `${n} ${f(w[j])}`).join(', ')}. Measured λ values: ${[...st.measured].sort((a, b) => a - b).map(i => `${lamText(D.grid[i])} (change ${f(cp.rows[i].change, 4)}, loss plus change ${f(cp.rows[i].sum, 4)})`).join('; ')}.` : 'Locked until you predict.');
      }
      st.renderMode = fixRender;

      $('key-ex').hidden = true; $('key-fix').hidden = false;
      ['explore-controls', 'jump'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls'].forEach(k => { $(k).hidden = false; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'One prediction before you measure. Take night 1 of the gift campaign, the twenty messages the week started from, and push λ all the way to 1: the ridge system then adds 2λm = 40 to every diagonal entry. Where do the five weights land?',
        options: [['0.3', 'about 0.30, the best weight: the penalty only fills in the valley'], ['0.2', 'about 0.20'], ['0.1', 'about 0.10'], ['0', 'at 0: the penalty wins outright']],
        right: '0.1',
        hints: {
          '0.3': '0.30 is the best weight when nothing is charged. A price this high pulls toward 0 in every direction, the total included.',
          '0.2': '0.20 would need 2λm to be small next to the data’s own pull along the total, which is m times the curvature 0.814, about 16. Here the penalty puts 40 against it.',
          '0': 'The weights reach 0 only as λ grows without end; at λ = 1 the data still pull on them. How do 40 on the diagonal and the data’s own curvature along the total, m × 0.814, compare?',
        },
        explain: 'Each weight lands near 0.10 (0.094 to 0.103), total s 0.50. Along the total the data give about 16 and the penalty 40, so the weights keep under a third of the 0.32 a word that ERM’s total gives. Tonight’s production error is 0.400. Stable, since a swapped message barely moves weights this small, but no longer fitting, so the second promise is in trouble. Now find a λ that keeps both, measuring as you go.',
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('stop'),
      });

      $('stop').addEventListener('input', () => { st.stop = Number($('stop').value); refit(); render(); });
      $('measure').addEventListener('click', () => {
        if (!st.predicted || st.counting || st.measured.has(st.stop) || st.budget <= 0) return;
        st.counting = { ix: st.stop, u: 0 };
        if (K.reduced.matches) finishMeasure(); else loop.start();
        render();
      });
      $('sign').addEventListener('click', sign);
      const load = () => { Object.assign(st, { stop: 0, measured: new Set([0]), budget: D.budget, signed: null, failed: false, counting: null }); st.w = null; refit(); st.prev = null; };
      $('advance').addEventListener('click', () => { if (!(st.signed && st.signed.pass)) st.streak = 0; st.cix++; load(); render(); $('stop').focus(); });
      const q2 = document.createElement('div');
      $('ask2').replaceChildren(q2); $('ask2').className = 'k-predict';
      K.ask(q2, {
        question: 'Before you spend a measurement. At λ = 0.2 the gift campaign’s replace-one change is 0.022. This campaign has the same words but 40 messages a night instead of 20. At the same λ, what is its change?',
        options: [['same', 'about 0.022'], ['half', 'about 0.011'], ['double', 'about 0.044']],
        right: 'half',
        hints: {
          same: 'The price is the same, but each message is now a smaller share of the training loss. What does that do to the pull of one swap?',
          double: 'More messages give one of them less say, not more.',
        },
        explain: 'Each message is now one fortieth of the training loss, so swapping it moves the weights about half as far. At the same price, the filter changes its mind about half as much. This campaign’s promises are different numbers, so measure.',
        onSolved: () => {},
        focusAfter: () => $('stop'),
      });
      $('another').addEventListener('click', () => { st.cix = STREAK * (Math.floor(st.cix / STREAK) + 1); Object.assign(st, { streak: 0, solved: false, passes: [] }); load(); render(); $('stop').focus(); });
      $('reset').addEventListener('click', () => { if (st.counting) return; st.stop = 0; refit(); render(); $('reset').focus(); });
    }

    function render() { st.renderMode(); stage.resize(); }
    render();
    return { host };
  }

  function swapLab() {
    const host = document.getElementById('lab-swap');
    const $ = k => host.querySelector(`[data-k="${k}"]`);
    const show = K.hold(host);
    const SEQ = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
    const COLS = [[0, 1], [0, -1], [1, 1], [1, -1]];
    const word = y => (y > 0 ? 'junk' : 'keep');
    const num = v => { const t = String(Math.round(Math.abs(v) * 100) / 100); return v < 0 ? MINUS + t : t; };
    const signed = v => (v > 0 ? '+' : '') + num(v);
    const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
    const swap = (r, col) => {
      const S = SEQ[r], [i, z] = COLS[col], Si = S.slice(); Si[i] = z;
      const w = avg(S), wi = avg(Si), before = (w - S[i]) ** 2 / 2, after = (wi - S[i]) ** 2 / 2;
      return { S, i, z, w, wi, before, after, change: after - before };
    };
    const gapOf = S => { const w = avg(S); return (w * w + 1) / 2 - avg(S.map(y => (w - y) ** 2 / 2)); };
    const open = new Set(), FIRST = '1:2';
    let taps = 0, gapShown = false, last = null;
    const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
    const grid = $('grid'), cells = [], avgs = [], gaps = [];
    const head = el('div', undefined, 'swap-row swap-head');
    head.append(el('span', 'S'));
    COLS.forEach(([i, z]) => head.append(el('span', `msg ${i + 1} → ${word(z)}`)));
    head.append(el('span', 'row average'), el('span', 'gap'));
    grid.append(head);
    SEQ.forEach((S, r) => {
      const row = el('div', undefined, 'swap-row');
      row.append(el('span', `${word(S[0])}, ${word(S[1])}`, 'swap-s'));
      COLS.forEach((c, col) => {
        const b = el('button', '?'); b.type = 'button';
        b.addEventListener('click', () => { const key = `${r}:${col}`; if (!open.has(key)) { open.add(key); taps++; } last = [r, col]; render(); });
        cells.push([b, r, col]); row.append(b);
      });
      const a = el('span', '', 'swap-avg'), g = el('span', '', 'swap-gap');
      avgs.push(a); gaps.push(g); row.append(a, g); grid.append(row);
    });

    function render() {
      cells.forEach(([b, r, col]) => {
        const on = open.has(`${r}:${col}`), x = swap(r, col);
        b.textContent = on ? signed(x.change) : '?';
        b.setAttribute('aria-pressed', String(Boolean(last && last[0] === r && last[1] === col)));
        b.setAttribute('aria-label', `S ${word(x.S[0])}, ${word(x.S[1])}; message ${x.i + 1} replaced by ${word(x.z)}: ${on ? `change ${signed(x.change)}` : 'not tried yet'}`);
      });
      SEQ.forEach((S, r) => {
        const full = COLS.every((c, col) => open.has(`${r}:${col}`));
        avgs[r].textContent = full ? num(avg(COLS.map((c, col) => swap(r, col).change))) : '';
        avgs[r].dataset.label = full ? 'row average ' : '';
        gaps[r].textContent = gapShown ? num(gapOf(S)) : '';
        gaps[r].dataset.label = gapShown ? 'gap ' : '';
      });
      if (last) {
        const x = swap(...last);
        $('detail').textContent = `S = (${word(x.S[0])}, ${word(x.S[1])}), message ${x.i + 1} replaced by a ${word(x.z)} one. The weight goes from ${num(x.w)} to ${num(x.wi)}. On the old ${word(x.S[x.i])} message the loss goes from ${num(x.before)} to ${num(x.after)}: change ${signed(x.change)}.${x.z === x.S[x.i] ? ' You swapped a message for one with the same label, so nothing moved.' : ''}`;
      } else $('detail').textContent = '';
      const n = open.size, all = n === 16;
      const mean = avg(cells.map(([, r, col]) => swap(r, col).change));
      let status;
      if (!all) status = `${n} of 16 swaps done. ${taps < 2 ? 'Tap another cell.' : 'Tap another cell, or press “Do the other swaps for me”.'}`;
      else if (!gapShown) status = `All 16 done. Average change: ${num(mean)}. Every swap is equally likely, so that is the expected replace-one change. Now the other side: for each S, its true risk minus its training loss. Press the button.`;
      else status = `How the gap column is made. junk, junk: w = 1. A fresh message is junk or keep, losses 0 and 2, so the true risk is 1; on its own two messages it pays 0; gap 1. junk, keep: w = 0, true risk ½, own loss ½, gap 0. The other two rows mirror these. Average change over the 16 swaps: ${num(mean)}. Average gap over the 4 sequences: ${num(avg(SEQ.map(gapOf)))}. Row by row they differ. On average they are the same number. Scroll on to see why, or press Reset to swap again.`;
      $('status').textContent = status;
      $('rest').hidden = all || taps < 2;
      $('gap').hidden = !all || gapShown;
    }
    $('rest').addEventListener('click', () => { cells.forEach(([, r, col]) => open.add(`${r}:${col}`)); render(); $('gap').focus(); });
    $('gap').addEventListener('click', () => { gapShown = true; render(); $('reset').focus(); });
    $('reset').addEventListener('click', () => { open.clear(); open.add(FIRST); taps = 0; gapShown = false; last = [1, 2]; render(); });

    K.ask($('ask'), {
      question: 'Your turn, by hand. S = (junk, keep), so the weight is their average, w = 0. Now replace message 2 (the keep one) with a junk one and retrain. By how much does the loss on that old keep message grow? The loss is half the squared miss.',
      options: [['0.5', 'by 0.5'], ['1.5', 'by 1.5'], ['2', 'by 2']],
      right: '1.5',
      hints: {
        '0.5': '0.5 is what the old weight, 0, pays on the keep message: half of 1. The question is how much more the new weight pays.',
        '2': '2 is what the new weight, 1, pays on the keep message: half of 2 squared. Subtract what the old weight already paid.',
      },
      explain: 'The new weight is the average of junk and junk, +1. On the old keep message it pays ½(1 + 1)² = 2, where the old weight paid ½. It grows by 1.5. That is one of sixteen possible swaps.',
      onSolved: () => { open.add(FIRST); last = [1, 2]; show('grid'); render(); },
      focusAfter: () => cells[0][0],
    });
  }

  swapLab();
  mount(document.getElementById('lab'), 'explore');
  document.getElementById('start-act2').addEventListener('click', () => {
    const m = document.getElementById('act2-mount'), host = document.createElement('div');
    host.className = 'lab'; host.id = 'lab2';
    m.replaceWith(host);
    mount(host, 'fix');
    host.querySelector('.k-ask button').focus();
  });
})();
