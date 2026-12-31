/* Balance drawing adapted from the iwrzwr visual archive, Moment Balance (Visible Invariants). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, M = window.NflModel, SEED = 20261127, AXIS = 0.9, BINS = 90, RUNS = 200, TOP_RISK = 0.6;
  const BUDGETS = [20, 50, 100, 300], RULE_LABEL = { keep: 'Keep', junk: 'Junk', majority: 'Majority', nearest: 'Nearest' };
  const tok = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim();
  const size = k => parseFloat(tok(k));
  const f4 = v => v.toFixed(4);
  const pct = (v, d = 1) => (v === 0 ? '0%' : `${(v * 100).toFixed(d)}%`);
  const num = n => Math.round(n).toLocaleString('en-US');
  const ease = u => 1 - (1 - u) ** 3;
  const mix = (a, b, u) => a + (b - a) * u;
  const ORDER = (() => { const h = i => (Math.imul(i + 1, 2654435761) >>> 0) % 100003, idx = Array.from({ length: 1000 }, (_, i) => i).sort((a, b) => h(a) - h(b)), rank = new Int16Array(1000); idx.forEach((i, r) => { rank[i] = r; }); return rank; })();
  const PARITY = [0b01101001, 0b10010110];
  const bestRisk = m => Math.min(...Array.from({ length: 9 }, (_, k) => M.expected(k, m)));
  const accepted = (k, m) => M.expected(k, m) <= bestRisk(m) + 0.01;
  const acceptedSet = m => Array.from({ length: 9 }, (_, k) => k).filter(k => accepted(k, m));
  const sizeText = k => (k === 0 ? '2' : `2^{${1 << k}}`);

  function frag(text) {
    const f = document.createDocumentFragment();
    String(text).split(/([_^]\{[^{}]*\})/).forEach(part => {
      const m = part.match(/^([_^])\{(.*)\}$/);
      if (!m) { if (part) f.append(part); return; }
      const s = document.createElement(m[1] === '_' ? 'sub' : 'sup');
      s.textContent = m[2];
      f.append(s);
    });
    return f;
  }
  function line(...parts) {
    const p = document.createElement('div');
    parts.forEach(x => {
      if (x && typeof x === 'object') {
        const s = document.createElement('span'); s.className = x.ok !== undefined ? 'ok' : 'changed';
        s.append(frag(x.ok !== undefined ? x.ok : x.changed)); p.append(s);
      } else if (x) p.append(frag(x));
    });
    return p;
  }
  function key(host, items) {
    host.replaceChildren(...items.map(([cls, text]) => {
      const s = document.createElement('span'), i = document.createElement('i');
      i.className = cls; s.append(i, frag(text)); return s;
    }));
  }
  function histogram(risks) {
    const h = new Float64Array(BINS);
    risks.forEach(r => { h[Math.min(BINS - 1, Math.floor(r * 100 + 1e-9))]++; });
    return h;
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('nfl-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore';
    const T = () => ({ fig: size('--text-fig'), small: size('--text-small'), hair: size('--line-hair'), strong: size('--line-strong'), mark: size('--line-mark') });
    const still = () => K.reduced.matches;

    const freshRound = (round, seed) => ({ round, seed, k: 8, runs: Array.from({ length: 9 }, () => []), shown: new Array(9).fill(0), before: new Array(9).fill(null), last: null, shipped: [], solved: false, r: M.rng(seed) });
    const st = explore
      ? { predicted: false, rule: 'keep', m: 4, pinned: null, from: null, u: 1 }
      : { predicted: false, plays: 0, ...freshRound(0, SEED + 11), message: '' };

    const loop = K.loop(host, dt => {
      let busy = false;
      if (explore) {
        if (st.u < 1) { st.u = Math.min(1, st.u + dt / 0.7); busy = true; }
      } else {
        st.shown.forEach((n, k) => {
          const total = st.runs[k].length;
          if (n < total) { st.shown[k] = Math.min(total, n + dt * 260); busy = true; }
        });
      }
      stage.redraw();
      if (!busy) { loop.stop(); if (!explore) render(); }
    });

    function stats() { return M.act1(st.m)[st.rule]; }
    function snapshot() { const s = stats(); return { rule: st.rule, m: st.m, h: histogram(s.risks), risks: s.risks, avg: s.average, worst: s.worst, worstAt: s.worstAt, above: s.above }; }

    function geo1(w) {
      const phone = w < 560, L = 12, R = 12, top = phone ? 72 : 58, stemMax = phone ? 92 : 112, beamY = top + stemMax;
      const cell = phone ? 36 : 40, gy = beamY + (phone ? 76 : 68);
      return { phone, L, R, top, stemMax, beamY, cell, gy, x: r => L + (r / AXIS) * (w - L - R) };
    }
    const height1 = w => { const g = geo1(w); return g.gy + 12 + 2 * g.cell + 14; };

    function drawExplore(s) {
      const { pen, c, w, ctx } = s, t = T(), g = geo1(w), { x, beamY } = g;
      const ready = st.predicted, cur = ready ? snapshot() : null, from = st.from, u = ease(st.u);
      const titleText = !ready ? (g.phone ? 'answer first, then we weigh' : 'answer the question to weigh the 256 targets')
        : g.phone ? `256 targets, m = ${st.m}` : `256 targets, m = ${st.m}: each one’s expected true risk for ${RULE_LABEL[st.rule].toLowerCase()}`;
      pen.text(titleText, g.L, t.small + 4, { align: 'left', color: c.ink, size: t.small, font: 'ui', weight: 500 });
      let maxCount = 1;
      if (cur) [cur, u < 1 ? from : null, st.pinned].forEach(o => { if (o && o.m !== undefined) o.h.forEach(v => { if (v > maxCount) maxCount = v; }); });
      if (cur) pen.text(`tallest stem: ${num(Math.max(...cur.h))} targets`, g.phone ? g.L : w - g.R, g.phone ? t.small + t.fig + 12 : t.small + 4, { align: g.phone ? 'left' : 'right', color: c.soft, size: t.fig });

      pen.line([[x(0.25), g.top - 8], [x(0.25), beamY]], c.soft, t.hair, [4, 3]);
      const stemW = Math.max(2, Math.min(t.mark, (x(0.01) - x(0)) * 0.6));
      if (cur) {
        for (let i = 0; i < BINS; i++) {
          const v = from ? mix(from.h[i], cur.h[i], u) : cur.h[i];
          if (v < 0.01) continue;
          const X = x(i / 100 + 0.005), y1 = beamY - 2 - (g.stemMax - 4) * v / maxCount, hot = i >= 25;
          pen.line([[X, y1], [X, beamY - 1]], hot ? c.accent : c.soft, stemW);
          pen.line([[X - 2, beamY - 4], [X, beamY - 1], [X + 2, beamY - 4]], hot ? c.accent : c.soft, t.hair);
        }
        if (st.pinned) {
          for (let i = 0; i < BINS; i++) {
            const v = st.pinned.h[i];
            if (!v) continue;
            const X = x(i / 100 + 0.005) + stemW, y1 = beamY - 2 - (g.stemMax - 4) * v / maxCount;
            pen.line([[X, y1], [X, beamY - 1]], c.input, t.hair * 1.5, [3, 2]);
          }
        }
        if (u >= 1) {
          const wi = Math.min(BINS - 1, Math.floor(cur.worst * 100 + 1e-9)), X = x(wi / 100 + 0.005), y1 = beamY - 2 - (g.stemMax - 4) * cur.h[wi] / maxCount;
          pen.ring(X, y1 - 6, 4, c.ink, t.strong);
          const label = `worst ${f4(cur.worst)}`;
          ctx.font = `400 ${t.fig}px ${tok('--font-mono')}`;
          const lw = ctx.measureText(label).width, lx = Math.min(w - g.R - lw / 2, Math.max(g.L + lw / 2, X));
          pen.rect(lx - lw / 2 - 3, y1 - 14 - t.fig, lw + 6, t.fig + 5, c.paper, 0.9);
          pen.text(label, lx, y1 - 14, { color: c.ink, size: t.fig });
        }
      }
      pen.line([[x(0), beamY], [x(AXIS), beamY]], cur ? c.ink : c.soft, t.strong);
      [[0, '0'], [0.25, '1/4'], [0.5, '0.5'], [0.75, '0.75']].forEach(([v, lab]) => {
        pen.line([[x(v), beamY], [x(v), beamY + 4]], c.soft, t.hair);
        pen.text(lab, x(v), beamY + 38, { align: v === 0 ? 'left' : 'center', color: c.soft, size: t.fig });
      });
      pen.text('expected true risk', x(AXIS), g.phone ? beamY + 38 + t.fig + 6 : beamY + 38, { align: 'right', color: c.soft, size: t.fig, font: 'ui' });

      const tri = (X, color, dashed) => {
        if (dashed) { pen.line([[X - 7, beamY + 15], [X, beamY + 3], [X + 7, beamY + 15], [X - 7, beamY + 15]], color, t.strong, [3, 2]); return; }
        ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(X - 7, beamY + 15); ctx.lineTo(X, beamY + 3); ctx.lineTo(X + 7, beamY + 15); ctx.closePath(); ctx.fill();
      };
      if (st.pinned) tri(x(st.pinned.avg), c.input, true);
      if (cur) {
        const support = from ? mix(from.avg, cur.avg, u) : cur.avg, X = x(support);
        tri(X, c.ink, false);
        if (from && u < 1 && Math.abs(from.avg - cur.avg) > 1e-6) {
          pen.line([[x(from.avg), beamY + 18], [x(from.avg), beamY + 22]], c.soft, t.hair);
          pen.line([[X, beamY + 20], [x(cur.avg), beamY + 20]], c.accent, t.strong);
          pen.line([[x(cur.avg), beamY + 17], [x(cur.avg), beamY + 23]], c.accent, t.strong);
        }
        const label = `average ${f4(support)}`, right = X > w * 0.62;
        pen.text(label, right ? X - 12 : X + 12, beamY + 15, { align: right ? 'right' : 'left', color: c.ink, size: t.fig, weight: 500 });
      }

      const gx = g.L, gy = g.gy;
      pen.text(cur ? `worst target for ${RULE_LABEL[st.rule].toLowerCase()}: ${M.targetString(cur.worstAt)}` : 'worst target: ?', gx, gy, { align: 'left', color: c.ink, size: t.fig, font: 'ui', weight: 500 });
      for (let j = 0; j < 8; j++) {
        const cx = gx + (j & 3) * g.cell, cy = gy + 10 + (j >> 2) * g.cell, q = g.cell - 4, junk = cur && ((cur.worstAt >> (7 - j)) & 1);
        if (junk) pen.rect(cx, cy, q, q, c.ink);
        else { ctx.strokeStyle = cur ? c.ink : c.rule; ctx.lineWidth = t.strong; ctx.strokeRect(cx + 0.75, cy + 0.75, q - 1.5, q - 1.5); }
        pen.text(j.toString(2).padStart(3, '0'), cx + q / 2, cy + q / 2 + t.fig / 2 - 1, { color: junk ? c.paper : cur ? c.ink : c.soft, size: t.fig });
      }
      const tx = gx + 4 * g.cell + 12;
      const notes = cur ? ['filled: junk', 'outlined: keep', `its risk: ${f4(cur.worst)}`] : ['filled: junk', 'outlined: keep'];
      notes.forEach((n, i) => pen.text(n, tx, gy + 10 + t.fig + i * (t.fig + 8), { align: 'left', color: i === 2 ? c.ink : c.soft, size: t.fig }));
    }

    function geo2(w) {
      const phone = w < 560, L = phone ? 36 : 44, R = 12, top = 36, ph = phone ? 190 : 220;
      return { phone, L, R, top, ph, bottom: top + ph, colW: (w - L - R) / 9 };
    }
    const height2 = w => geo2(w).bottom + 46;

    function drawFix(s) {
      const { pen, c, w, ctx } = s, t = T(), g = geo2(w), m = BUDGETS[st.round];
      const y = r => g.bottom - Math.min(r, TOP_RISK) / TOP_RISK * g.ph, cx = k => g.L + g.colW * (k + 0.5);
      pen.text(g.phone ? `m = ${m}: true risk of ERM’s pick` : `${num(m)} labels per training sequence: true risk of ERM’s pick on all 256 messages`, 12, t.small + 4, { align: 'left', color: c.ink, size: t.small, font: 'ui', weight: 500 });
      for (let v = 0; v <= TOP_RISK + 1e-9; v += 0.1) {
        pen.line([[g.L, y(v)], [w - g.R, y(v)]], c.rule, t.hair, v > 0 ? [2, 3] : []);
        pen.text(v.toFixed(1), g.L - 6, y(v) + t.fig / 2 - 2, { align: 'right', color: c.soft, size: t.fig });
      }
      if (st.predicted) {
        const X = cx(st.k);
        pen.rect(X - g.colW / 2, g.top - 4, g.colW, g.ph + 4, c.inputSoft, 0.55);
      }
      for (let k = 0; k < 9; k++) {
        const X = cx(k), app = M.APPROX[k], half = g.colW * 0.32;
        if (app > 0) {
          pen.rect(X - half, y(app), 2 * half, g.bottom - y(app), c.paper2);
          pen.line([[X - half, y(app)], [X + half, y(app)]], c.soft, t.strong);
        } else pen.line([[X - half, g.bottom - 1], [X + half, g.bottom - 1]], c.soft, t.strong);
        const runs = st.runs[k], shown = Math.floor(st.shown[k]), r = g.phone ? 1.6 : 2;
        const from = Math.max(0, shown - 400);
        for (let i = from; i < shown; i++) {
          const jx = (((i * 0.6180339887) % 1) - 0.5) * g.colW * 0.62;
          pen.dot(X + jx, y(runs[i]), r, c.ink, 0.32);
        }
        if (st.last && st.last.k === k && st.last.i < shown) {
          const i = st.last.i, jx = (((i * 0.6180339887) % 1) - 0.5) * g.colW * 0.62;
          pen.ring(X + jx, y(runs[i]), r + 3, c.ink, t.strong);
        }
        if (shown >= RUNS) {
          let sum = 0; for (let i = 0; i < shown; i++) sum += runs[i];
          const mean = sum / shown, my = y(mean), edge = X + g.colW * 0.36;
          const before = st.before[k];
          pen.line([[X - g.colW * 0.36, my], [edge, my]], c.ink, t.strong);
          ctx.fillStyle = c.ink; ctx.beginPath(); ctx.moveTo(edge, my); ctx.lineTo(edge + 6, my - 5); ctx.lineTo(edge + 6, my + 5); ctx.closePath(); ctx.fill();
          if (before !== null && shown < runs.length) {
            pen.line([[edge + 9, y(before)], [edge + 9, my]], c.accent, t.strong);
          }
        }
        if (st.solved) {
          const e = M.expected(k, m), best = accepted(k, m);
          pen.line([[X - g.colW * 0.4, y(e)], [X + g.colW * 0.4, y(e)]], best ? c.ok : c.soft, t.strong * 1.4, best ? [] : [4, 3]);
        }
        const sel = st.predicted && k === st.k;
        pen.text(String(k), X, g.bottom + t.fig + 6, { color: sel ? c.input : c.soft, size: t.small, font: 'ui', weight: sel ? 600 : 400 });
        if (st.shipped.includes(k)) pen.cross(X + 12, g.bottom + t.fig + 1, c.accent);
      }
      pen.text(g.phone ? 'Theo' : 'Theo’s filter', Math.min(cx(8), w - g.R - 2), g.bottom + 2 * t.fig + 14, { align: g.phone ? 'center' : 'right', color: c.soft, size: t.fig, font: 'ui' });
      pen.text(g.phone ? 'rung k' : 'rung k: features in the table', g.L, g.bottom + 2 * t.fig + 14, { align: 'left', color: c.soft, size: t.fig, font: 'ui' });
    }

    const stage = K.stage($('stage'), s => (explore ? drawExplore(s) : drawFix(s)), { height: w => (explore ? height1(w) : height2(w)) });

    function exploreWhy() {
      const s = stats(), m = st.m, avg = s.average, ts = M.targetString(s.worstAt);
      let region;
      if (m < 4) {
        const floor = (8 - m) / 16;
        region = `With m = ${m}, at least ${8 - m} of the 8 messages go unseen, and each is wrong for half the targets, so the average can’t drop below ${8 - m}/16 = ${f4(floor)}.${avg > floor + 1e-9 ? ` Repeated draws leave more unseen, which lifts it to ${f4(avg)}.` : ' With one message there are no repeats, so that is the average exactly.'}`;
      } else if (m === 4) {
        region = `m = 4 is half of the 8 messages: at least 4 go unseen, so the average is at least 1/4. Repeated draws leave more unseen, which lifts it to ${f4(avg)}.`;
      } else if (avg >= 0.25) {
        region = `m = ${m} is past half of the messages, so the theorem promises nothing here, yet the average is still ${f4(avg)}, above 1/4.`;
      } else {
        region = `With m = ${m} the average is ${f4(avg)}, below 1/4, and the theorem is silent. The rules still tie: the twins never needed m to be small.`;
      }
      let rule;
      if (st.rule === 'keep') rule = `Keep’s worst target is ${ts}, junk everywhere: it is wrong on every message it hasn’t seen.`;
      else if (st.rule === 'junk') rule = `Junk’s worst target is ${ts}, keep everywhere: the mirror image of keep.`;
      else if (st.rule === 'majority') rule = `Majority’s worst target, ${ts}, is milder, ${f4(s.worst)}. Every target with the same number of junk labels ties with it, since majority counts junk labels and ignores which messages carry them.`;
      else if (PARITY.includes(s.worstAt)) rule = `Nearest’s worst target, ${ts}, is a parity pattern: flip one feature and the label flips. So copying a message that differs in one feature, or in three, is always wrong, and only one that differs in two gets lucky.`;
      else rule = `Nearest’s worst target here is ${ts}. With one message seen, nearest copies that one label everywhere, just as majority does.`;
      return `${region} ${rule}`;
    }

    function act1Render() {
      const ready = st.predicted;
      $('intro').hidden = ready;
      ['explore-controls', 'stage', 'key', 'readout', 'row', 'jump'].forEach(k => { $(k).hidden = !ready; });
      $('m').value = st.m; $('m-out').textContent = st.m;
      host.querySelectorAll('[data-rule]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.rule === st.rule)); b.disabled = !ready; });
      ['m', 'pin'].forEach(k => { $(k).disabled = !ready; });
      if (!ready) {
        $('result').replaceChildren(line(`rule: keep · m = ${st.m} · average over 256 targets: ?`), line('worst target: ? · targets at or above 1/4: ?'));
        $('why').textContent = 'Answer the question above to compute all 256 targets and unlock the controls.';
        $('stage').setAttribute('aria-label', 'An empty balance beam; nothing weighed yet.');
      } else {
        const s = stats();
        $('result').replaceChildren(
          line(`rule: ${RULE_LABEL[st.rule].toLowerCase()} · m = ${st.m} · average over 256 targets: ${f4(s.average)}`),
          line(`worst target ${M.targetString(s.worstAt)}: `, { changed: f4(s.worst) }, ` · targets at or above 1/4: ${s.above} of 256`),
        );
        $('why').textContent = exploreWhy();
        $('stage').setAttribute('aria-label', `${RULE_LABEL[st.rule]} at m = ${st.m}: the 256 targets’ expected true risks balance at ${f4(s.average)}; the worst target, ${M.targetString(s.worstAt)}, has ${f4(s.worst)}, and ${s.above} targets are at or above 1/4.`);
      }
      $('compare').hidden = !st.pinned;
      if (st.pinned) {
        const P = st.pinned, s = stats();
        if (P.rule === st.rule && P.m === st.m) $('compare').textContent = `Pinned: ${RULE_LABEL[P.rule].toLowerCase()}, m = ${P.m}. It matches what you see now; change the rule or m to compare.`;
        else {
          const same = Math.abs(P.avg - s.average) < 1e-9, now = histogram(s.risks), alike = P.h.every((v, i) => v === now[i]), twin = P.risks.every((v, i) => Math.abs(v - s.risks[i]) < 1e-9);
          $('compare').textContent = `Pinned: ${RULE_LABEL[P.rule].toLowerCase()}, m = ${P.m}: average ${f4(P.avg)}, worst ${f4(P.worst)}, ${P.above} at or above 1/4. Now: ${RULE_LABEL[st.rule].toLowerCase()}, m = ${st.m}: average ${f4(s.average)}, worst ${f4(s.worst)}, ${s.above}. ${!same ? 'The balance point moved, because m changed.' : twin ? `The same stems on the same targets${st.m === 1 ? ': with one message seen, these two are one rule' : ''}.` : alike ? 'The same stems, carried by different targets.' : 'Different stems, the same balance point.'}`;
        }
      }
    }

    function change(apply) {
      const before = st.predicted ? snapshot() : null;
      apply();
      st.from = before; st.u = still() || !before ? 1 : 0;
      loop.start(); render();
    }

    function shipStatus() {
      const need = [st.k - 1, st.k, st.k + 1].filter(k => k >= 0 && k <= 8);
      const missing = need.filter(k => st.runs[k].length < RUNS);
      return { ready: missing.length === 0, missing, need };
    }
    const meanOf = k => { const r = st.runs[k]; return r.length ? r.reduce((a, b) => a + b, 0) / r.length : null; };

    function fixWhy() {
      if (!st.predicted) return 'Answer the question above to unlock the controls.';
      if (st.message) return st.message;
      const k = st.k, n = st.runs[k].length;
      if (!n) return `Rung ${k} can’t do better than its floor, ${pct(M.APPROX[k])}, however many labels you buy. How far above the floor it lands with ${BUDGETS[st.round]} labels is what training shows you.`;
      if (n < RUNS) return `One training sequence is one draw of the dice, and another draw can land elsewhere. Train 200 times to see where this rung lands on average.`;
      return `Your ${num(n)} runs on rung ${k} average ${pct(meanOf(k))}: ${pct(M.APPROX[k])} of floor, plus ${pct(Math.max(0, meanOf(k) - M.APPROX[k]))} of shortfall from training on ${BUDGETS[st.round]} labels.`;
    }

    function ship() {
      const k = st.k, m = BUDGETS[st.round], acc = acceptedSet(m), mean = meanOf(k), app = M.APPROX[k];
      if (accepted(k, m)) {
        st.solved = true; st.message = '';
        return;
      }
      if (!st.shipped.includes(k)) st.shipped.push(k);
      if (k < Math.min(...acc)) {
        st.message = `Underfitting: the best table on ${k === 0 ? 'no features at all' : k === 1 ? 'one feature' : `${k} features`} is already wrong on ${pct(app)} of messages (approximation error). More labels will not fix that part. Your runs on this rung average ${pct(mean)}.`;
      } else {
        const cells = 1 << k, thin = M.thinCells(k, m), share = thin > 0.99 ? 'almost all' : pct(thin, 0);
        st.message = `Overfitting: the best table on this rung is ${app ? `wrong on only ${pct(app)} of messages` : 'never wrong'} (approximation error). But spread ${m} labels over ${num(cells)} cells and, on average, ${share} of the cells hold one example or none. ERM’s shortfall in your runs averages ${pct(Math.max(0, mean - app))} (estimation error).`;
      }
    }

    const keyFix = trained => key($('key'), [['k-floor', 'approximation error, the floor'], ...(trained ? [['k-run', 'one training sequence’s true risk'], ['k-mean', 'mean of your runs (with 200 or more)']] : []), ...(st.solved ? [['k-exact k-soft', 'exact expected true risk'], ['k-exact', 'within 0.01 of the best']] : [])]);

    function act2Render() {
      const m = BUDGETS[st.round], k = st.k, ready = st.predicted, status = shipStatus(), trained = st.runs.some(r => r.length);
      $('intro').hidden = ready;
      ['task', 'fix-controls', 'stage', 'key', 'readout', 'row'].forEach(id => { $(id).hidden = !ready; });
      $('ship').hidden = !status.ready || st.solved;
      $('ship-note').hidden = !trained;
      $('reset').hidden = !trained;
      keyFix(trained);
      $('rung').value = k; $('rung-out').textContent = k === 8 ? '8, Theo’s filter' : String(k);
      ['rung', 'once', 'many'].forEach(id => { $(id).disabled = !ready || st.solved; });
      $('ship').disabled = !ready || st.solved || !status.ready;
      $('ship-note').textContent = !ready ? '' : st.solved ? 'Shipped.'
        : status.ready ? `Rung ${k} and its neighbor${status.need.length > 2 ? 's' : ''} have 200 runs each. Ship it if you think it is the lowest (within 0.01 counts).`
          : `Ship opens once rung ${k} and its neighbor${status.need.length > 2 ? 's' : ''} each have 200 runs. The 200-times button does that in one go.`;
      $('task-text').textContent = st.round === 0
        ? 'Round 1 of 4. Theo’s team can afford 20 labels this week. Find the rung whose expected true risk is lowest at this budget, and ship it. Theo’s filter, rung 8, is loaded.'
        : st.round === 3 ? 'Round 4 of 4: 300 labels, more than there are messages. Theo bets his filter wins now. Same goal.'
          : `Round ${st.round + 1} of 4: the budget grows to ${m} labels. Same goal.`;
      $('target').textContent = `Goal: the lowest expected true risk at m = ${m} labels, within 0.01.`;
      const n = st.runs[k].length, parts = [line(`rung ${k} · ${num(1 << k)} cell${k ? 's' : ''} · |H_{${k}}| = ${sizeText(k)} · approximation error ${pct(M.APPROX[k])}`)];
      if (n) {
        const last = st.last && st.last.k === k ? st.runs[k][st.last.i] : null;
        parts.push(line(`${num(n)} run${n === 1 ? '' : 's'} · mean true risk `, n >= RUNS ? (st.solved && accepted(k, m) ? { ok: pct(meanOf(k)) } : pct(meanOf(k))) : '? (train 200 times)', last !== null ? ` · last run ${pct(last)}` : ''));
      } else parts.push(line('no runs on this rung yet'));
      if (st.solved) parts.push(line('exact expected true risk: ', { ok: pct(M.expected(k, m)) }, ` · Theo’s filter: ${pct(M.expected(8, m))}`));
      $('result').replaceChildren(...parts);
      $('why').textContent = fixWhy();
      $('another').hidden = !st.solved;
      $('another').textContent = st.round < 3 ? `Next round: ${BUDGETS[st.round + 1]} labels` : 'Play the four rounds again';
      $('win').hidden = !st.solved;
      if (st.solved && st.round === 1) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'fifty' }));
      if (st.solved) {
        const V = M.expected(k, m), W = M.expected(8, m), ratio = W / V;
        $('win-head').textContent = st.round < 3 ? `Shipped: rung ${k} at ${m} labels` : 'Theo concedes: a bias it is';
        $('win-line').textContent = `Your rung: ${pct(V)}. Theo’s filter at this budget: ${pct(W)}, ${ratio.toFixed(1)} times worse.${st.round === 3 ? ' “Fine,” says Theo. “Even with 300 labels my filter loses. Ship the table.”' : ''}`;
        $('win-before').textContent = num(W * 1000);
        countDown(Math.round(W * 1000), Math.round(V * 1000));
        $('inbox').setAttribute('aria-label', `1,000 fresh messages: about ${num(W * 1000)} mistakes with Theo’s filter, ${num(V * 1000)} with rung ${k}.`);
        if (st.round === 3) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      }
      const measured = st.runs.map((r, i) => (r.length >= RUNS ? `rung ${i} ${pct(meanOf(i))}` : null)).filter(Boolean);
      $('stage').setAttribute('aria-label', `Rungs 0 to 8 at m = ${m}, rung ${k} selected. Approximation error floors: ${M.APPROX.map(v => pct(v)).join(', ')}.${measured.length ? ` Your mean true risks: ${measured.join(', ')}.` : ''}${st.solved ? ` Exact expected true risks: ${Array.from({ length: 9 }, (_, i) => pct(M.expected(i, m))).join(', ')}.` : ''}`);
    }

    let counting = 0, countRun = 0;
    const inbox = K.stage($('inbox'), s => {
      const { pen, c, w } = s, cell = w / 50, n = st.inboxShown ?? 0;
      for (let i = 0; i < 1000; i++) {
        const x = (i % 50) * cell, y = Math.floor(i / 50) * cell, on = ORDER[i] < n;
        if (on) pen.rect(x, y, cell - 1, cell - 1, c.accent);
        else pen.rect(x + cell / 2 - 1, y + cell / 2 - 1, 2, 2, c.soft, 0.5);
      }
    }, { height: w => Math.round(w / 50 * 20) });
    function countDown(from, to) {
      const id = `${st.plays}:${st.round}`;
      if (countRun === id) return;
      countRun = id;
      cancelAnimationFrame(counting);
      const el = $('win-after'), show = v => { el.textContent = num(v); st.inboxShown = v; inbox.resize(); };
      if (still()) { show(to); return; }
      const t0 = performance.now(), span = 1100;
      const step = now => {
        const u = Math.min(1, (now - t0) / span);
        show(Math.round(from + (to - from) * ease(u)));
        if (u < 1) counting = requestAnimationFrame(step);
      };
      show(from);
      counting = requestAnimationFrame(step);
    }

    function train(times) {
      const k = st.k, m = BUDGETS[st.round], runs = st.runs[k];
      st.before[k] = runs.length >= RUNS ? meanOf(k) : null;
      for (let i = 0; i < times; i++) runs.push(M.train(k, m, st.r).risk);
      st.last = { k, i: runs.length - 1 };
      if (still()) st.shown[k] = runs.length;
      st.message = '';
      loop.start();
    }

    function trainAround() {
      const { need } = shipStatus(), k = st.k;
      need.filter(x => x !== k).concat(k).forEach(x => { st.k = x; train(RUNS); });
    }

    function render() {
      if (explore) act1Render(); else act2Render();
      stage.resize();
    }

    const KEY1 = [['k-stem', 'targets below 1/4'], ['k-stem k-hot', 'targets at or above 1/4'], ['k-quarter', 'risk 1/4'], ['k-fulcrum', 'balance point: the average over all 256']];
    if (explore) {
      ['task', 'fix-controls', 'another', 'win'].forEach(k => { $(k).hidden = true; });
      key($('key'), KEY1);
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. With m = 4, which rule has the lowest average expected true risk over all 256 targets?',
        options: [['keep', 'Keep'], ['junk', 'Junk'], ['majority', 'Majority'], ['nearest', 'Nearest'], ['tie', 'They all tie']], right: 'tie',
        hints: {
          keep: 'Keep is perfect on the target that says keep everywhere and worst on the one that says junk everywhere. Junk is its mirror image. What does a mirror do to an average over all targets?',
          junk: 'Junk is perfect on the target that says junk everywhere and worst on the one that says keep everywhere. Keep is its mirror image. What does a mirror do to an average over all targets?',
          majority: 'Majority’s worst case is milder, as in the duel. A milder worst case isn’t a lower average, though. On how many targets does voting help, and on how many does it hurt?',
          nearest: 'Copying a neighbor helps when neighbors agree. Now count over all 256 targets: how often do two given messages carry the same label?',
        },
        explain: 'They all tie: every rule averages 0.2931 over the 256 targets. Their worst targets differ, so pick each rule and watch the stems move while the balance point stays put. Then move m.',
        onSolved: () => { change(() => { st.predicted = true; }); document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' })); },
        focusAfter: () => host.querySelector('[data-rule="majority"]'),
      });
      const show = K.hold(host);
      host.querySelectorAll('[data-rule]').forEach(b => b.addEventListener('click', () => { if (b.dataset.rule !== st.rule) show('more'); change(() => { st.rule = b.dataset.rule; }); }));
      $('m').addEventListener('input', () => change(() => { st.m = Number($('m').value); }));
      $('pin').addEventListener('click', () => {
        st.pinned = snapshot();
        key($('key'), [...KEY1, ['k-pin', 'pinned rule and m']]);
        render();
      });
      $('reset').addEventListener('click', restart);
      $('intro').textContent = 'A small world: eight messages, a few of them labelled at random, and four rules for guessing the rest.';
    } else {
      ['explore-controls', 'pin', 'jump'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls'].forEach(k => { $(k).hidden = false; });
      $('reset').classList.add('quiet');
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'One prediction before the first round. With its 20 labels, about how many of the 256 cells of Theo’s table see at least one example?',
        options: [['1', 'Just 1 or 2'], ['10', 'About 10'], ['19', 'About 19'], ['most', 'Most of the 256']], right: '19',
        hints: {
          1: '20/256 is the number of labels per cell, and it is small. But the question counts cells: every label lands somewhere. How many different places can 20 of them hit?',
          10: 'That would mean half the labels land in a cell already taken. A label collides only with the cells taken before it, at most 19 of 256. How often can that happen?',
          most: '20 labels can fill at most 20 cells, one each.',
        },
        explain: 'About 19: each cell stays empty with chance (255/256)²⁰ ≈ 0.925, so 256 × 0.075 ≈ 19.3 cells see an example, and the rest say keep. Now find the best rung yourself, one budget at a time.',
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('rung'),
      });
      $('rung').addEventListener('input', () => { st.k = Number($('rung').value); st.message = ''; render(); });
      $('once').addEventListener('click', () => { train(1); render(); });
      $('many').addEventListener('click', () => { trainAround(); render(); });
      $('ship').addEventListener('click', () => { ship(); render(); ($('ship').disabled ? $('another') : $('ship')).focus(); });
      $('another').addEventListener('click', () => {
        const next = st.round < 3 ? st.round + 1 : 0;
        if (next === 0) st.plays++;
        Object.assign(st, freshRound(next, SEED + 11 + 97 * (st.plays * 4 + next)), { message: '' });
        st.inboxShown = 0; $('ask').hidden = true; render(); $('rung').focus();
      });
      $('reset').textContent = 'Start over';
      $('reset').addEventListener('click', restart);
      $('intro').textContent = 'Theo’s filter is a table with 256 cells, one for each possible message, and the first round gives it 20 labels.';
    }
    function restart() {
      loop.stop();
      cancelAnimationFrame(counting);
      mount(host, mode);
      host.querySelector('.k-ask button').focus();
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
