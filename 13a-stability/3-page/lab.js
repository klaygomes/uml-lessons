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

  function drawFlare(s, box, w, { prev = null, pin = null, done = false, title }) {
    const { pen, c, ctx } = s, fig = size('--text-fig');
    const half = box.h / 2 - 10, mid = box.y + box.h / 2;
    const vy = v => mid - clamp(v, -R, R) / R * half;
    const labelW = 96, rim = box.x + box.w - labelW - 18, slot = rim + 12, start = box.x + 28;
    const throat = mix(start, rim, 0.3), shoulder = mix(start, rim, 0.46);
    const slotY = j => box.y + 12 + j * (box.h - 24) / 4;
    pen.text(title, box.x, box.y - 10, { align: 'left', color: c.ink, size: size('--text-micro'), font: 'ui', weight: 600 });
    [-15, -10, -5, 0, 5, 10, 15].forEach(v => {
      pen.line([[start, vy(v)], [rim, vy(v)]], c.rule, 1, v ? [2, 4] : []);
      pen.text(v < 0 ? `${MINUS}${-v}` : String(v), start - 5, vy(v) + 4, { align: 'right', color: c.soft, size: fig });
    });
    pen.line([[start, vy(BEST)], [rim, vy(BEST)]], c.soft, 1, [5, 4]);
    pen.line([[rim, box.y + 2], [rim, box.y + box.h - 2]], c.rule, 1);
    const lineFor = (ws, color, width, dash, alpha = 1, tie = false) => {
      const ys = vy(total(ws) / 5);
      ws.forEach((v, j) => {
        pen.line([[throat, ys], [shoulder, ys + (j - 2) * 3], [rim, vy(v)]], color, width, dash, alpha);
        if (tie) pen.line([[rim, vy(v)], [slot, slotY(j)]], c.soft, 1, [1, 3], 0.8);
      });
      return ys;
    };
    if (pin) lineFor(pin, c.input, 2, [6, 4], 0.9);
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
    w.forEach((v, j) => {
      const y = slotY(j);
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
      else { lo = Math.floor((rows[1].fit - 0.005) * 100) / 100; hi = Math.ceil((cp.P + 0.025) * 100) / 100; title = 'fit, and fit plus change, measured'; target = cp.P; label = `promise 2: ${cp.P}`; }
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
          if (r.fit < lo) pen.text(`fit ${f(r.fit, 3)} ↓`, x + 6, box.y + box.h - 6, { align: 'left', color: c.soft, size: fig });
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
        drawFlare(s, Ly.flare, st.shown, { prev: st.prev, pin: st.pinned && st.pinned.w, title: 'tonight’s filter: the five weights' });
        drawSpark(s, Ly.spark);
      } else {
        const Ly = L2(s.w);
        if (!st.predicted) {
          drawFlare(s, Ly.flare, null, { title: 'tonight’s filter: the five weights' });
          s.pen.text('locked until you predict', Ly.flare.x + Ly.flare.w / 2, Ly.c1.y + 60, { color: s.c.soft, size: size('--text-fig') });
          return;
        }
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
      const fresh = () => ({ predicted: false, S: start.slice(), night: 1, ni: 0, si: 0, swaps: 0, extra: 0, li: 0, w: null, shown: null, prev: null, hist: [], pinned: null, anim: null, last: null });
      st = fresh();
      const lam = () => LAMS[st.li];
      const tag = () => `night ${st.night}${st.swaps ? `, ${st.swaps} more label${st.swaps > 1 ? 's' : ''} replaced` : ''}`;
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
        if (!st.w) return 'These twenty messages do not pin down a unique ERM: the system has no single solution. Replace a label, step to the next night, or raise λ, and it has one again.';
        const l = lam(), w = st.w, prod = L16(w), parts = [];
        const a = st.last;
        if (a && a.dFree !== undefined) {
          if (a.kind === 'night') parts.push(`Night ${st.night}: three labels replaced. “free” moved by ${f(a.dFree)} and the total s by ${f(a.dTotal, 3)}.${st.extra ? ' The extra single replacements are still in the training sequence, so this night differs from the table’s.' : ''}`);
          else if (a.kind === 'one') parts.push(`One label of twenty replaced: “free” moved by ${f(a.dFree)} and the total s by ${f(a.dTotal, 3)}.`);
          else parts.push(`λ changed: “free” moved by ${f(a.dFree)} and the total s by ${f(a.dTotal, 3)}.`);
        }
        if (l === 0) parts.push(`ERM. The stem sits at s/5 = ${f(total(w) / 5)}, close to the best 0.30, but the lines fan out over ${f(spread(w), 1)}: the training risk is almost flat along every direction that only shuffles weight between the twins, so the jitter decides the split. Production error ${f(prod, 3)}, against the best possible 0.320.`);
        else if (l < 0.005) parts.push(`λ is the next section’s penalty on squared length. It adds 2λ = ${f(2 * l, 4)} to the curvature in every direction, ${f(2 * l / 0.0019, 1)} times the valley’s own 0.0019, and the fan narrows to ${f(spread(w), 2)}. Production error ${f(prod, 3)}.`);
        else if (l <= 0.15) parts.push(`λ is the next section’s penalty on squared length. Adding 2λ = ${f(2 * l, 3)} to the valley’s curvature of 0.0019 gives it a floor with a clear lowest point, so the jitter no longer decides the split: the five weights sit within ${f(spread(w), 2)} of each other near the best 0.30, and the production error is ${f(prod, 3)}.`);
        else parts.push(`So much penalty that the stem itself sinks: s/5 = ${f(total(w) / 5)}, below the best 0.30, and the production error is ${f(prod, 3)}. The weights sit still, but the penalty has started to pull them off the data.`);
        if (st.ni >= D.nights.length) parts.push('The recorded nights end here; Reset starts the week again.');
        return parts.join(' ');
      }

      function exploreRender() {
        const on = st.predicted;
        $('night').disabled = !on || st.ni >= D.nights.length;
        $('one').disabled = !on;
        $('lam').disabled = !on; $('lam').value = String(st.li);
        $('lam-out').textContent = lamText(lam());
        $('lam').setAttribute('aria-valuetext', `λ = ${lamText(lam())}`);
        ['pin', 'reset'].forEach(k => { $(k).disabled = !on; });
        $('key-pin').hidden = !st.pinned;
        const w = st.w, lines = [];
        lines.push(div([`${tag()} · λ = ${lamText(lam())}${lam() === 0 ? ' (ERM)' : ''}`]));
        if (w) {
          lines.push(div([WORDS.map((n, j) => `${n} ${f(w[j])}`).join(' · ')]));
          lines.push(div([`total s ${f(total(w))} · ‖w‖² ${f(sq(w), sq(w) < 10 ? 3 : 1)} · training fit ${f(trainFit(st.S, w), 3)} · production error `, ['span', f(L16(w), 3), 'changed']]));
        }
        $('result').replaceChildren(...lines);
        $('why').textContent = exploreWhy();
        $('compare').hidden = !st.pinned;
        if (st.pinned && w) {
          const p = st.pinned;
          $('compare').textContent = `Pinned: ${p.tag}, λ = ${lamText(p.lam)}: free ${f(p.w[0])}, total s ${f(total(p.w))}, spread ${f(spread(p.w), 2)}, production error ${f(L16(p.w), 3)}. Now: ${tag()}, λ = ${lamText(lam())}: free ${f(w[0])}, total s ${f(total(w))}, spread ${f(spread(w), 2)}, production error ${f(L16(w), 3)}.`;
        }
        canvas.setAttribute('aria-label', w ? `Tonight’s filter, ${tag()}, λ = ${lamText(lam())}: ${WORDS.map((n, j) => `${n} ${f(w[j])}`).join(', ')}; total ${f(total(w))}; production error ${f(L16(w), 3)}.` : 'No unique ERM on these messages.');
      }
      st.renderMode = exploreRender;

      $('key-fix').hidden = true;
      ['task', 'fix-controls', 'advance', 'another', 'win'].forEach(k => { $(k).hidden = true; }); $('task').remove();
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. Night 1 is on the stage, as in the table. “Replace one label” swaps just one of its twenty messages for a fresh one and retrains ERM. The table’s three-label nights moved “free” by several units. How far will “free” move when only one label changes?',
        options: [['0.01', 'about 0.01'], ['0.1', 'about 0.1'], ['1', 'about 1'], ['10', 'about 10']],
        right: '1',
        hints: {
          '0.01': 'At 0.01, one label in twenty would barely register. But the valley is nearly flat, with curvature 0.0019 along a shuffle: a small change in its tilt moves its lowest point a long way.',
          '0.1': '0.1 would make one label dozens of times weaker than three, while it is a third of the change. The valley’s floor is as flat for one new message as for three.',
          '10': '10 is the size of the biggest three-label night, night 1 to night 2. One label changes the training sequence a third as much as three.',
        },
        explain: 'One label of twenty moves “free” by 0.81, from 2.24 to 1.42, while the total s moves by only 0.025. A single new message is enough to re-tilt the flat valley, and its bottom slides along it. Press “Replace one label” to watch, then step through the nights.',
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('one'),
      });

      $('night').addEventListener('click', () => {
        if (st.ni >= D.nights.length) return;
        D.nights[st.ni].forEach(([i, code]) => { st.S[i] = vec(code, 0.04); });
        st.ni++; st.night++; st.swaps = 0;
        refit('night'); render();
      });
      $('one').addEventListener('click', () => {
        const [i, code] = D.singles[st.si % D.singles.length];
        st.S[i] = vec(code, 0.04); st.si++; st.swaps++; st.extra++;
        refit('one'); render();
      });
      $('lam').addEventListener('input', () => { st.li = Number($('lam').value); refit('lam'); render(); });
      $('pin').addEventListener('click', () => { if (st.w) st.pinned = { w: st.w.slice(), tag: tag(), lam: lam() }; render(); });
      $('reset').addEventListener('click', () => {
        const predicted = st.predicted;
        loop.stop(); st = fresh(); st.predicted = predicted; st.renderMode = exploreRender;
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
        if (p1 && p2) return { pass: true, head: 'signed: both promises kept', why: `Both promises kept on average at λ = ${l}: overfitting gap ${f(row.change, 4)}, at most ${cp.G}, and expected production error ${f(row.sum, 4)}, at most ${cp.P}. The manager checks the second against the formula, which only a simulator can compute: ${f(row.prod, 4)}.` };
        if (!p1 && !p2) return { pass: false, head: 'rejected: both promises broken', why: `At λ = ${l} the filter changes its mind by ${f(row.change, 4)} about an example it has seen, so it overfits by ${f(row.change, 4)} on average, above the promised ${cp.G}; and fit plus change is ${f(row.sum, 4)}, above ${cp.P}. The formula gives ${f(row.prod, 4)}.` };
        if (!p1) return { pass: false, head: 'rejected: promise 1 broken', why: `At λ = ${l} the filter changes its mind by ${f(row.change, 4)} about an example it has seen: that is ${f(row.change, 4)} of overfitting on average, above the promised ${cp.G}. The formula’s production error, ${f(row.prod, 4)}, does not rescue a broken first promise.` };
        return { pass: false, head: 'rejected: promise 2 broken', why: `Stable at λ = ${l}, with a replace-one change of only ${f(row.change, 4)}, but the fit has risen to ${f(row.fit, 4)}, so fit plus change is ${f(row.sum, 4)}, above the promised ${cp.P}. The filter is over-shrunk. The formula agrees: ${f(row.prod, 4)}.` };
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
        $('task-text').textContent = `The manager will ship a λ for the nightly job only with two promises about the average night. “Measure this λ” runs the simulator: ${D.sims.toLocaleString('en-US')} nights of the campaign, each with one fresh message swapped in, and reports the average fit and the average replace-one change. The simulator is shared, so each campaign gets ${D.budget} measurements. Sign one λ you have measured. A campaign counts only if your first signature keeps both promises; three campaigns in a row and the filter ships.`;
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
        $('advance').hidden = !(done && !st.solved);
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
        if (on && st.measured.has(st.stop) && !(busy && st.counting.ix === st.stop)) lines.push(div([`measured over ${D.sims.toLocaleString('en-US')} nights: fit ${f(row.fit, 4)} · replace-one change ${f(row.change, 4)} · fit + change ${f(row.sum, 4)}`]));
        else if (on) lines.push(div(['not measured at this λ']));
        if (st.signed && st.signed.ix === st.stop) lines.push(div([['span', st.signed.head, st.signed.pass ? 'k-pass' : 'changed']]));
        $('result').replaceChildren(...lines);
        let why;
        if (!on) why = 'Answer the question above to open the controls.';
        else if (busy) why = `Running ${D.sims.toLocaleString('en-US')} simulated nights at λ = ${lamText(D.grid[st.counting.ix])}…`;
        else if (st.signed && (st.signed.ix === st.stop || done)) {
          why = st.signed.why;
          if (st.signed.pass && !st.solved) why += st.passes[st.passes.length - 1].first ? ` ${st.streak} of ${STREAK} in a row.` : ' This campaign had a rejected signature first, so it does not count toward the streak; the next campaign starts it again.';
          else if (!st.signed.pass) why += ` The streak starts again. Sign another measured λ to finish this campaign.`;
        } else if (st.measured.has(st.stop)) why = `Measured. Promise 1 needs the average replace-one change to be at most ${cp.G}; promise 2 needs the average fit plus the average change, the expected production error, to be at most ${cp.P}. Sign this λ, or move the slider and measure another.`;
        else why = st.budget > 0 ? `Not measured yet. ${st.budget} measurement${st.budget > 1 ? 's' : ''} left for this campaign; tonight’s weights alone do not tell you how the average night will go.` : 'The simulator budget for this campaign is spent: sign one of the λ you measured.';
        $('why').textContent = why;
        $('win').hidden = !st.solved;
        if (st.solved) {
          const last = st.passes.slice(-STREAK), end = last[last.length - 1];
          $('win-camps').textContent = `Three campaigns in a row, each kept on the first signature: ${last.map(p => `${p.cp.name} at λ = ${lamText(p.row.lam)}`).join(', ')}.`;
          $('win-label').textContent = `Expected production error on ${end.cp.name}, ERM and then your λ:`;
          countDown($('win-now'), end.cp.rows[0].prod, end.row.prod, st.passes.length);
          const gift = last.find(p => p.cp === D.campaigns[0]), gl = gift ? gift.row.lam : 0.1;
          $('win-story').textContent = `Back on the dashboard of the opening week, ERM moved the weight on “free” by up to ${f(weekMove(0))} from one night to the next. With λ = ${lamText(gl)}${gift ? ', your signature for the gift campaign,' : ', the ridge section’s choice,'} the most it moves is ${f(weekMove(gl), 3)}, and the morning fit flatters the filter by less than the promised gap, on average.`;
          document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
        }
        canvas.setAttribute('aria-label', on && w ? `${cp.name}, λ = ${lamText(lam)}: tonight’s weights ${WORDS.map((n, j) => `${n} ${f(w[j])}`).join(', ')}. Measured λ values: ${[...st.measured].sort((a, b) => a - b).map(i => `${lamText(D.grid[i])} (change ${f(cp.rows[i].change, 4)}, fit plus change ${f(cp.rows[i].sum, 4)})`).join('; ')}.` : 'Locked until you predict.');
      }
      st.renderMode = fixRender;

      $('key-ex').hidden = true; $('key-fix').hidden = false;
      ['explore-controls', 'pin', 'jump'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls'].forEach(k => { $(k).hidden = false; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'One prediction before you measure. Tonight is night 1 of the gift campaign, the twenty messages act 1 started from. Push λ all the way to 1: the ridge system then adds 2λm = 40 to every diagonal entry. Where do the five weights land?',
        options: [['0.3', 'about 0.30, the best weight: the penalty only fills in the valley'], ['0.2', 'about 0.20'], ['0.1', 'about 0.10'], ['0', 'at 0: the penalty wins outright']],
        right: '0.1',
        hints: {
          '0.3': '0.30 is where λ = 0.1 left them, with 2λm = 4 on the diagonal. Forty is ten times that, and the penalty pulls toward 0 in every direction, the total direction included.',
          '0.2': '0.20 would need 2λm to be small next to the data’s own pull along the total, which is m times the curvature 0.814, about 16. Here the penalty puts 40 against it.',
          '0': 'The weights reach 0 only as λ grows without end; at λ = 1 the data still pull on them. How do 40 on the diagonal and the data’s own curvature along the total, m × 0.814, compare?',
        },
        explain: 'Each weight lands near 0.10 (0.094 to 0.103), total s 0.50. Along the total the data give about 16 and the penalty 40, so the weights keep under a third of the 0.32 a word that ERM’s total gives. Tonight’s production error is 0.400. Stable, since a swapped label barely moves weights this small, but no longer fitting, so the second promise is in trouble. Now find a λ that keeps both, measuring as you go.',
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
      $('advance').addEventListener('click', () => { st.cix++; load(); render(); $('stop').focus(); });
      $('another').addEventListener('click', () => { st.cix = STREAK * (Math.floor(st.cix / STREAK) + 1); Object.assign(st, { streak: 0, solved: false, passes: [] }); load(); render(); $('stop').focus(); });
      $('reset').addEventListener('click', () => { if (st.counting) return; st.stop = 0; refit(); render(); $('reset').focus(); });
    }

    function render() { st.renderMode(); stage.resize(); }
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
