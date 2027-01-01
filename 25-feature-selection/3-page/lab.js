/* Feature drawing adapted from the iwrzwr visual archive, Masked Recall (Shared Resources). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, F = window.FSModel, DATA = window.LAB_DATA;
  const css = k => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(k));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = u => 1 - (1 - clamp(u)) ** 3;
  const f1 = v => K.fmt(v, 1), f2 = v => K.fmt(v, 2), f4 = v => K.fmt(v, 4);
  const int = v => Math.round(v).toLocaleString('en-US');
  const TARGET = DATA.target, IN_ROW = 3, FITS = 3, SEED0 = 4;
  const LABEL = i => (i < 3 ? F.NAMES[i] : `noise word ${i - 2}`);
  const TR_LABEL = { raw: 'raw', unit: 'unit range', log: 'log', clip: 'clip' };
  const NUMERIC = { length: { name: 'length', unit: ' bytes', at: 2 }, volume: { name: 'sender volume', unit: '', at: 3 } };

  function pulse(x, span, y, y0) {
    return [[x, y0], [x + span * 0.2, y0], [x + span * 0.2, y], [x + span * 0.68, y], [x + span * 0.68, y0], [x + span, y0]];
  }
  function partial(pen, pts, frac, color, width, dash = []) {
    const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
    let left = lens.reduce((a, b) => a + b, 0) * clamp(frac);
    const path = [pts[0]];
    for (let i = 0; i < lens.length && left > 0; i++) {
      const p = pts[i], q = pts[i + 1], f = Math.min(1, left / (lens[i] || 1));
      path.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]);
      left -= lens[i];
    }
    pen.line(path, color, width, dash);
  }
  function bracket(pen, x, w, y, color) {
    pen.line([[x + 2, y - 4], [x + 2, y], [x + w - 2, y], [x + w - 2, y - 4]], color, 1.5);
    pen.rect(x + 1, y - 1, 2, 2, color); pen.rect(x + w - 3, y - 1, 2, 2, color);
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('fs-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('label[data-for]').forEach(l => { l.htmlFor = uid + l.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const st = {
      predicted: false, paused: false, anim: null,
      method: 'filter', k: 4, m: 500, picks: new Set([1, 2]), seed: SEED0, tally: null,
      start: 0, wi: 0, streak: 0, fits: 0, words: new Set(), use: { length: false, volume: false }, tr: { length: 'raw', volume: 'raw' },
      last: null, prev: null, log: [], done: [], phase: 'fit', solved: false,
    };
    let cur = null, prevKept = new Set(), stage = null, loop = null;
    const show = K.hold(host);

    const line = (el, html, cls) => { const d = document.createElement('div'); d.innerHTML = html; if (cls) d.className = cls; el.append(d); return d; };
    const para = (el, text, cls) => { const p = document.createElement('p'); p.textContent = text; if (cls) p.className = cls; el.append(p); return p; };

    function progress() { return st.anim ? st.anim.t : Infinity; }

    function drawExplore(s) {
      const { pen, c } = s, W = s.w, H = s.h, fs = css('--text-fig');
      if (!cur) return;
      const left = 44, right = 8, top = 26, bottom = 50;
      const half = (H - top - bottom) / 2, y0 = top + half, Y = r => y0 - r * half;
      [1, 0.5, -0.5, -1].forEach(v => pen.line([[left, Y(v)], [W - right, Y(v)]], c.rule, 1));
      pen.line([[left, y0], [W - right, y0]], c.soft, 1);
      pen.text('+1', left - 8, Y(1) + 4, { align: 'right', color: c.soft, size: fs });
      pen.text('0', left - 8, y0 + 4, { align: 'right', color: c.soft, size: fs });
      pen.text('−1', left - 8, Y(-1) + 4, { align: 'right', color: c.soft, size: fs });
      pen.text('score ρ', left, top - 12, { align: 'left', color: c.soft, size: fs, font: 'ui' });
      const avail = W - left - right, wn = clamp(avail * 0.12, 42, 86), gap = 10, wz = (avail - 3 * wn - gap) / F.NOISE;
      const slot = i => (i < 3 ? { x: left + i * wn, w: wn } : { x: left + 3 * wn + gap + (i - 3) * wz, w: wz });
      const t = progress(), filter = cur.method === 'filter';
      if (filter && cur.cut !== null) {
        pen.line([[left, Y(cur.cut)], [W - right, Y(cur.cut)]], c.soft, 1, [5, 4]);
        pen.line([[left, Y(-cur.cut)], [W - right, Y(-cur.cut)]], c.soft, 1, [5, 4]);
        s.ctx.font = `400 ${fs}px ${getComputedStyle(document.documentElement).getPropertyValue('--font-ui').trim()}`;
        const kw = s.ctx.measureText('keep line').width;
        pen.rect(W - right - kw - 4, Y(1) - fs + 2, kw + 4, fs + 3, c.paper);
        pen.text('keep line', W - right, Y(1), { align: 'right', color: c.soft, size: fs, font: 'ui' });
        pen.line([[W - right - kw / 2, Y(1) + 4], [W - right - kw / 2, Y(cur.cut) - 2]], c.soft, 1);
      }
      const keptCol = filter ? c.ink : c.input, yb = H - bottom + 10;
      for (let i = 0; i < F.N; i++) {
        const { x, w } = slot(i), r = cur.rho[i];
        const frac = clamp((t - 0.012 * i) / 0.3);
        partial(pen, pulse(x, w, Y(r), y0), frac, i < 3 ? c.ink : c.soft, i < 3 ? 2 : 1);
        if (i < 3 && frac >= 1) {
          const ty = r >= 0 ? Y(r) - 6 : Y(r) + 15;
          s.ctx.font = `400 ${fs}px ${getComputedStyle(document.documentElement).getPropertyValue('--font-mono').trim()}`;
          const tw = s.ctx.measureText(f2(r)).width;
          pen.rect(x + w * 0.44 - tw / 2 - 2, ty - fs + 1, tw + 4, fs + 3, c.paper);
          pen.text(f2(r), x + w * 0.44, ty, { color: c.ink, size: fs });
        }
        if (cur.kept.includes(i)) {
          bracket(pen, x, w, yb, keptCol);
          if (!prevKept.has(i) && t < 0.5) pen.line([[x + w / 2, yb + 3], [x + w / 2, yb + 8]], keptCol, 1.5);
        }
      }
      const ly = yb + 18;
      for (let i = 0; i < 3; i++) {
        const { x, w } = slot(i), dropped = i === 0 && !cur.kept.includes(0);
        pen.text(F.NAMES[i], x + w * 0.44, ly, { color: dropped ? c.accentInk : c.ink, size: fs, font: 'ui', weight: 500 });
        if (dropped) pen.text('dropped', x + w * 0.44, ly + 15, { color: c.accentInk, size: fs, font: 'ui' });
      }
      const n0 = slot(3).x, n1 = slot(F.N - 1).x + wz;
      pen.text('30 noise words', (n0 + n1) / 2, ly, { color: c.soft, size: fs, font: 'ui' });
    }

    function computeExplore(anim = true) {
      const S = F.draw(st.m, st.seed), rho = F.scores(S), top = F.filterTop(rho, st.k, st.seed * 7 + 1);
      const kept = st.method === 'filter' ? top.kept : [...st.picks].sort((a, b) => a - b);
      const fit = F.fit(S, kept);
      prevKept = new Set(cur ? cur.kept : []);
      cur = {
        rho, kept, fit, method: st.method, m: st.m, k: st.k, order: top.order,
        risk: F.trueRisk(kept, fit.w, fit.b), best: F.bestRisk(kept), linkRank: top.order.indexOf(0) + 1,
        cut: st.method === 'filter' ? Math.abs(rho[top.order[st.k - 1]]) : null,
      };
      renderExplore();
      if (anim) animate(0.9); else stage.redraw();
    }

    function renderExplore() {
      const out = $('result'), why = $('why');
      out.replaceChildren(); why.replaceChildren();
      const r = cur, names = r.kept.map(LABEL).join(', ') || 'no features';
      let noiseBest = 3;
      for (let i = 4; i < F.N; i++) if (Math.abs(r.rho[i]) > Math.abs(r.rho[noiseBest])) noiseBest = i;
      const nb = Math.abs(r.rho[noiseBest]), aboveBangs = nb > Math.abs(r.rho[2]);
      line(out, `${r.method === 'filter' ? `The filter method keeps the top ${r.k} by |ρ|` : 'You keep'}: <b>${names}</b>.`);
      line(out, `Scores: link <b>${f2(r.rho[0])}</b>, old <b>${f2(r.rho[1])}</b>, bangs <b>${f2(r.rho[2])}</b>; best noise word <b>${f2(r.rho[noiseBest])}</b>. Link ranks ${r.linkRank} of 33.`);
      const riskCls = r.risk < 1e-9 ? 'k-pass' : 'changed';
      line(out, `Training square loss <b>${f4(r.fit.train)}</b> · true risk <b class="${riskCls}">${f4(r.risk)}</b>`);
      if (r.m <= 60) para(why, `At m = ${r.m}, chance scores are large: the best noise word reaches ${f2(nb)}${aboveBangs ? ', which outranks bangs' : ''}.`);
      else if (aboveBangs) para(why, `At m = ${r.m}, a noise word still outscores bangs in this sample (${f2(nb)} against ${f2(Math.abs(r.rho[2]))}).`);
      else if (r.m < 300) para(why, `At m = ${r.m}, old and bangs outscore every noise word; the best of those reaches ${f2(nb)}. Link’s score is ${f2(Math.abs(r.rho[0]))}.`);
      else para(why, `At m = ${r.m}, the scores sit close to their values on the whole population: old 0.71, bangs 0.50, link and every noise word 0. Among those 31 features, the order is down to chance.`);
      const has = i => r.kept.includes(i);
      let ctx = '';
      if (has(0) && has(1)) ctx = ': link and old rebuild the label exactly, y = link + 2·old';
      else if (has(0)) ctx = ': without old, link adds nothing, since it is unrelated to the label and to bangs';
      else if (has(1)) ctx = ': without link, old leaves part of the label unexplained';
      para(why, `On these features the best fit on the whole population has true risk ${f4(r.best)}${ctx}. This sample’s fit reaches ${f4(r.risk)}.`);
      if (st.tally) para(why, `Link was kept in ${st.tally.kept} of the last ${st.tally.total} samples at m = ${st.tally.m} with k = ${st.tally.k}.`);
      canvas.setAttribute('aria-label', `Pearson scores of 33 features on a sample of ${r.m} messages. Kept: ${names}. Link scores ${f2(r.rho[0])} and ranks ${r.linkRank} of 33. True risk ${f4(r.risk)}.`);
    }

    function setupExplore() {
      $('world-note').textContent = 'Each message has 33 features. Link and the label y (+1 junk, −1 keep) are fair ±1 coins; old = (y − link)/2; bangs agrees with y three times in four; the 30 noise words are fair ±1 coins unrelated to everything. Each pulse is one feature’s Pearson score ρ on the current sample, and ties in |ρ| are broken at random. True risk is the fitted line’s average square loss on the whole population, computed exactly.';
      $('key').innerHTML = '<span><i class="k-pulse"></i>a feature’s score ρ on this sample</span><span data-k="key-kept"><i class="k-bracket"></i>kept by the filter method</span><span data-k="key-cut"><i class="k-cut"></i>the keep line: |ρ| of the last feature kept</span>';
      const methods = $('methods');
      [['filter', 'Filter method'], ['hand', 'Pick by hand']].forEach(([v, label]) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.dataset.v = v;
        b.addEventListener('click', () => { st.method = v; st.tally = null; show('moved'); sync(); computeExplore(); });
        methods.append(b);
      });
      const ks = $('ks');
      [1, 2, 3, 4].forEach(k => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = String(k); b.dataset.v = k;
        b.setAttribute('aria-label', `Keep the top ${k}`);
        b.addEventListener('click', () => { st.k = k; st.tally = null; show('moved'); sync(); computeExplore(); });
        ks.append(b);
      });
      const picks = $('picks');
      [0, 1, 2].forEach(i => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'k-toggle'; b.textContent = F.NAMES[i]; b.dataset.v = i;
        b.addEventListener('click', () => { st.picks.has(i) ? st.picks.delete(i) : st.picks.add(i); sync(); computeExplore(); });
        picks.append(b);
      });
      const slider = $('in-m');
      slider.addEventListener('input', () => { st.m = Number(slider.value); st.tally = null; sync(); computeExplore(false); });
      $('resample').addEventListener('click', () => { st.seed += 1; computeExplore(); });
      $('hundred').addEventListener('click', () => {
        let kept = 0;
        for (let i = 1; i <= 100; i++) {
          const S = F.draw(st.m, st.seed + i), rho = F.scores(S);
          if (F.filterTop(rho, st.k, (st.seed + i) * 7 + 1).kept.includes(0)) kept++;
        }
        st.seed += 100; st.tally = { kept, total: 100, m: st.m, k: st.k };
        computeExplore();
      });
      $('fit').remove(); $('next').remove(); $('another').remove(); $('fix-controls').remove();
      $('log-wrap').remove(); $('win').remove(); $('task').remove();
      K.ask($('ask'), {
        question: 'On a large sample, the filter method with k = 4 keeps old, bangs and two of the other 31 features: link and the 30 noise words. What is the chance that link is one of the two?',
        options: [['sure', 'Almost certain: link is the one feature you cannot do without'], ['half', 'About 1 in 2'], ['two', '2 in 31, about 6%'], ['never', 'Zero: a score of exactly 0 always ranks last']],
        right: 'two',
        hints: {
          sure: 'The filter method never sees what link does next to old; it sees only link’s own score.',
          half: 'Count the features competing for the two spare places, and ask which of them the filter can tell apart.',
          never: 'Exactly 0 is link’s correlation on the whole population. On a sample, its score and every noise word’s score wobble around 0.',
        },
        explain: 'To the filter method, link is one more fair coin that ignores the label, exactly like each noise word, so on any large sample their scores come out in a random order and link takes one of the two spare places with chance 2/31, about 6%. Click k = 4 again and draw 100 samples to watch it.',
        onSolved: () => { st.predicted = true; show('go'); document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' })); sync(); renderExplore(); },
        focusAfter: () => $('ks').querySelector('[data-v="4"]'),
      });
      sync();
      computeExplore(false);
    }

    function sync() {
      if (explore) {
        const lock = !st.predicted;
        host.querySelectorAll('[data-k="explore-controls"] button, [data-k="explore-controls"] input').forEach(el => { el.disabled = lock; });
        ['resample', 'hundred'].forEach(k => { $(k).disabled = lock; });
        if (st.method !== 'filter') $('hundred').disabled = true;
        $('methods').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === st.method)));
        $('ks').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.v) === st.k)));
        $('picks').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(st.picks.has(Number(b.dataset.v)))));
        $('ks').hidden = st.method !== 'filter'; $('picks').hidden = st.method === 'filter';
        $('out-m').textContent = String(st.m);
        $('key-kept').innerHTML = st.method === 'filter' ? '<i class="k-bracket"></i>kept by the filter method' : '<i class="k-bracket-in"></i>kept by you';
        $('key-cut').hidden = st.method !== 'filter';
      } else syncFix();
      $('pause').setAttribute('aria-pressed', String(st.paused));
    }

    const week = () => DATA.weeks[(st.start + st.wi) % DATA.weeks.length];
    function config() {
      const cfg = [...st.words].sort((a, b) => a - b).map(i => ({ kind: 'word', arg: i }));
      ['length', 'volume'].forEach(kd => { if (st.use[kd]) cfg.push({ kind: kd, arg: st.tr[kd] }); });
      return cfg;
    }
    const featName = (wk, f) => (f.kind === 'word' ? wk.names[f.arg] : `${NUMERIC[f.kind].name}, ${TR_LABEL[f.arg]}`);
    const featKey = f => (f.kind === 'word' ? `w${f.arg}` : `${f.kind}:${f.arg}`);

    function drawFix(s) {
      const { pen, c } = s, W = s.w, H = s.h, fs = css('--text-fig'), pad = 10;
      const res = st.last, t = progress();
      const hb = W < 560 ? 126 : 112, y0 = 22 + hb - 56;
      pen.text('Your features: score ρ after transforming', pad, 14, { align: 'left', color: c.soft, size: fs, font: 'ui' });
      const sw = (W - 2 * pad) / 5;
      for (let j = 0; j < 5; j++) {
        const x = pad + j * sw, f = res && res.cfg[j];
        if (!f) {
          pen.line([[x + 4, y0], [x + sw - 4, y0]], c.rule, 1, [2, 3]);
          pen.text('empty', x + sw / 2, y0 + 20, { color: c.soft, size: fs, font: 'ui' });
          continue;
        }
        const r = Math.abs(res.rhos[j]), kept = st.prev && st.prev.has(featKey(f));
        const frac = kept ? 1 : clamp((t - 0.08 * j) / 0.3);
        partial(pen, pulse(x + 4, sw - 8, y0 - r * (hb - 70), y0), frac, c.ink, 2);
        if (frac >= 1) pen.text(f2(res.rhos[j]), x + 4 + (sw - 8) * 0.44, y0 - r * (hb - 70) - 6, { color: c.ink, size: fs });
        if (kept) bracket(pen, x + 4, sw - 8, y0 + 8, c.ink);
        const wk = week();
        pen.text(f.kind === 'word' ? wk.names[f.arg] : NUMERIC[f.kind].name, x + sw / 2, y0 + 24, { color: c.ink, size: Math.min(fs, sw / 6.5), font: 'ui', weight: 500 });
        pen.text(f.kind === 'word' ? '0/1' : TR_LABEL[f.arg], x + sw / 2, y0 + 39, { color: c.soft, size: fs });
      }
      const top = 22 + hb + 14, bottom = H - 34, ys0 = (top + bottom) / 2;
      if (!res) {
        pen.text('Fit a filter to see where its 2,000 signed sums fall.', W / 2, ys0, { color: c.soft, size: fs, font: 'ui' });
        return;
      }
      const k = res.k, lo = -k - 0.6, hi = k + 0.6, left = pad + 30, right = W - pad - 30;
      const X = v => left + (v - lo) / (hi - lo) * (right - left);
      const nb = Math.max(24, Math.floor((right - left) / 4)), bw = (right - left) / nb;
      const bins = Array.from({ length: nb }, () => [0, 0, 0, 0]), past = { l: [0, 0, 0, 0], r: [0, 0, 0, 0] };
      res.sums.forEach((v, i) => {
        const junk = res.labels[i] === 1, miss = junk ? v <= res.theta : v > res.theta;
        const slotIdx = (junk ? 0 : 2) + (miss ? 1 : 0);
        if (v < lo) past.l[slotIdx]++;
        else if (v > hi) past.r[slotIdx]++;
        else bins[Math.min(nb - 1, Math.floor((v - lo) / (hi - lo) * nb))][slotIdx]++;
      });
      const maxUp = Math.max(1, ...bins.map(b => b[0] + b[1]), past.l[0] + past.l[1], past.r[0] + past.r[1]);
      const maxDown = Math.max(1, ...bins.map(b => b[2] + b[3]), past.l[2] + past.l[3], past.r[2] + past.r[3]);
      const room = ys0 - top - 16, g = ease(t / 0.7);
      const hUp = n => Math.max(n ? 1 : 0, Math.sqrt(n / maxUp) * room * g), hDn = n => Math.max(n ? 1 : 0, Math.sqrt(n / maxDown) * room * g);
      const bar = (x, w, b) => {
        let yu = ys0;
        [[b[0], c.ink], [b[1], c.accent]].forEach(([n, col]) => { if (n) { const h = hUp(b[0] + b[1]) * n / (b[0] + b[1]); pen.rect(x, yu - h, w, h, col); yu -= h; } });
        let yd = ys0;
        [[b[2], c.soft], [b[3], c.accent]].forEach(([n, col]) => { if (n) { const h = hDn(b[2] + b[3]) * n / (b[2] + b[3]); pen.rect(x, yd, w, h, col); yd += h; } });
      };
      bins.forEach((b, i) => bar(left + i * bw + 0.5, Math.max(1, bw - 1), b));
      [['l', pad, 'left'], ['r', W - pad - 22, 'right']].forEach(([side, x, align]) => {
        const b = past[side], n = b.reduce((a, v) => a + v, 0);
        if (!n) return;
        bar(x, 22, b);
        pen.text(`${int(n)} past the edge`, align === 'left' ? x : x + 22, top - 2, { align, color: c.accentInk, size: fs, font: 'ui' });
      });
      pen.line([[left, ys0], [right, ys0]], c.soft, 1);
      for (let v = -k; v <= k; v++) {
        pen.line([[X(v), ys0 - 3], [X(v), ys0 + 3]], c.soft, 1);
      }
      pen.text(K.fmt(-k, 0), X(-k), bottom + 14, { color: c.soft, size: fs });
      pen.text('0', X(0), bottom + 14, { color: c.soft, size: fs });
      pen.text(String(k), X(k), bottom + 14, { color: c.soft, size: fs });
      pen.text('signed sum', (X(0) + X(k)) / 2, bottom + 14, { color: c.soft, size: fs, font: 'ui' });
      const xt = X(clamp(res.theta, lo, hi));
      pen.line([[xt, top + 4], [xt, bottom]], c.ink, 1.5);
      pen.text(`cut ${f1(res.theta)}`, xt + 4, top + 12, { align: 'left', color: c.ink, size: fs });
    }

    function setupFix() {
      $('resample').remove(); $('hundred').remove(); $('jump').remove(); $('explore-controls').remove();
      $('fix-controls').hidden = false; $('task').hidden = false;
      $('fit').hidden = false;
      $('world-note').textContent = 'Choose up to five features, and a form for each number. The lab gives each one a sign, + or −, and picks the cut-off with the fewest mistakes on this week’s 2,000 labels. The certificate is that training error plus the margin, and it holds except with chance 0.05. A week ships at 0.19 or less. You get three fits a week, and three weeks in a row fix the bug. The lab has six weeks of mail, all as they were drawn.';
      $('key').innerHTML = '<span><i class="k-pulse"></i>a chosen feature’s score after its transformation</span><span><i class="k-bracket"></i>kept from your last fit</span><span><i class="k-up"></i>junk, above the line</span><span><i class="k-down"></i>keep, below</span><span><i class="k-miss"></i>misfiled</span><span><i class="k-theta"></i>the fitted cut-off</span>';
      $('fit').addEventListener('click', doFit);
      $('next').addEventListener('click', () => { st.wi += 1; $('ask').hidden = true; newWeek(); $('feat').querySelector('button').focus(); });
      $('another').addEventListener('click', () => {
        st.start = (st.start + st.wi + 1) % DATA.weeks.length; st.wi = 0; st.streak = 0; st.done = []; st.solved = false;
        $('win').hidden = true; $('another').hidden = true; newWeek(); $('feat').querySelector('button').focus();
      });
      newWeek();
      const wk = week(), lens = wk.train.map(r => r[2]), junk = wk.junk;
      K.ask($('ask'), {
        question: `This week has 2,000 labels, ${int(junk)} of them junk. You keep the words with the three best scores, ${wk.names[0]}, ${wk.names[1]} and ${wk.names[2]}, and add the length, raw, in bytes. What training error will the fitted filter have?`,
        options: [['same', 'The same as with the words alone: the fit gives length a tiny weight'], ['lower', 'Lower than with the words alone: length is informative'], ['keep', `${f4(junk / DATA.m)}: every message is called keep`], ['junk', `${f4(1 - junk / DATA.m)}: every message is called junk`]],
        right: 'keep',
        hints: {
          same: 'The lab fits a sign for each feature, + or −, and a cut-off. It never fits a size.',
          lower: 'Length is informative, but compare its size, hundreds to millions, with a word’s vote of 1.',
          junk: 'Both calling everything junk and calling everything keep are on offer; the fit keeps whichever makes fewer mistakes.',
        },
        explain: `Raw lengths run from ${int(Math.min(...lens))} to ${int(Math.max(...lens))} bytes, so the signed sum is the length give or take 3, far outside every cut-off from −4 to 4. Signed −, every message is called keep; signed +, every one is junk. The fit takes keep and misfiles the ${int(junk)} junk messages: ${int(junk)}/2,000 = ${f4(junk / DATA.m)}. Now find a filter that certifies.`,
        onSolved: () => { st.predicted = true; show('go'); syncFix(); },
        focusAfter: () => $('feat').querySelector('button'),
      });
      syncFix();
    }

    function newWeek() {
      const wk = week();
      st.fits = 0; st.log = []; st.words = new Set(); st.use = { length: false, volume: false }; st.tr = { length: 'raw', volume: 'raw' };
      st.last = null; st.prev = null; st.phase = 'fit';
      const body = $('feat'); body.replaceChildren();
      $('feat-cap').textContent = 'The five words with the best filter scores on this week’s 2,000 labels, one more your teammate insisted on, and the two numbers. A word is 0 or 1 (“0/1”).';
      const row = (name, rho, trCell, onUse, isOn) => {
        const tr = document.createElement('tr');
        const td = (content, cls) => { const d = document.createElement('td'); if (cls) d.className = cls; if (typeof content === 'string') d.textContent = content; else d.append(content); tr.append(d); return d; };
        td(name); td(f2(rho), 'k-num'); td(trCell);
        const b = document.createElement('button'); b.type = 'button'; b.className = 'k-toggle'; b.textContent = 'Use';
        b.setAttribute('aria-label', `Use ${name}`); b.dataset.use = '1';
        b.addEventListener('click', () => { onUse(); syncFix(); });
        b.isOn = isOn; td(b); body.append(tr);
      };
      wk.names.forEach((name, i) => row(name, wk.rho[i], '0/1', () => { st.words.has(i) ? st.words.delete(i) : st.words.add(i); }, () => st.words.has(i)));
      ['length', 'volume'].forEach(kd => {
        const sel = document.createElement('select'); sel.setAttribute('aria-label', `Transformation for ${NUMERIC[kd].name}`);
        F.TRANSFORMS.forEach(tr => { const o = document.createElement('option'); o.value = tr; o.textContent = TR_LABEL[tr]; sel.append(o); });
        sel.addEventListener('change', () => { st.tr[kd] = sel.value; syncFix(); });
        sel.dataset.sel = kd;
        row(kd === 'length' ? 'length (bytes)' : 'sender volume', kd === 'length' ? wk.rhoLength : wk.rhoVolume, sel, () => { st.use[kd] = !st.use[kd]; }, () => st.use[kd]);
      });
      $('result').replaceChildren(); $('why').replaceChildren(); $('log').replaceChildren(); $('log-wrap').hidden = true;
      $('next').hidden = true;
      syncFix(); stage.redraw();
    }

    function syncFix() {
      const wk = week(), cfg = config(), k = cfg.length, open = st.predicted && st.phase === 'fit' && !st.solved;
      $('task-text').textContent = `Week ${st.wi + 1}: 2,000 labelled messages, ${int(wk.junk)} of them junk. Fits left this week: ${FITS - st.fits}.`;
      $('streak').textContent = `Weeks certified in a row: ${Math.min(st.streak, IN_ROW)} of ${IN_ROW}`;
      $('feat').querySelectorAll('button[data-use]').forEach(b => {
        const on = b.isOn(); b.setAttribute('aria-pressed', String(on));
        b.disabled = !open || (!on && k >= 5);
      });
      $('feat').querySelectorAll('select').forEach(sel => { sel.value = st.tr[sel.dataset.sel]; sel.disabled = !open; });
      $('count').textContent = k ? `${k} of at most 5 features chosen. With ${k} the margin is ${f4(F.gap(k, DATA.d, DATA.m, DATA.delta))}, so the training error must be at most ${f4(TARGET - F.gap(k, DATA.d, DATA.m, DATA.delta))}.` : 'No features chosen yet: at least one, at most five.';
      $('fit').disabled = !open || !k;
    }

    function analyse(wk, res, ls, gp, cert, fresh) {
      const notes = [], cfg = res.cfg, rows = wk.train;
      const miss = res.sums.map((v, i) => (v > res.theta) !== (res.labels[i] === 1));
      const keepMissed = miss.filter((m, i) => m && !res.labels[i]).length;
      notes.push(`You misfile ${int(res.err)} messages: ${int(keepMissed)} keep and ${int(res.err - keepMissed)} junk.`);
      const inMissed = wk.names.map((name, j) => ({ name, n: rows.filter((r, i) => miss[i] && (r[1] >> j) & 1).length })).sort((a, b) => b.n - a.n).slice(0, 2);
      notes.push(`Among the misfiled, the listed words that turn up most are ${inMissed.map(w => `${w.name} (${int(w.n)})`).join(' and ')}.`);
      cfg.forEach(f => {
        if (f.kind === 'word') return;
        const vals = rows.map(r => r[NUMERIC[f.kind].at]), nm = NUMERIC[f.kind].name;
        const sorted = vals.slice().sort((a, b) => a - b), med = sorted[sorted.length >> 1];
        if (f.arg === 'raw') notes.push(`Raw numbers swamp the rest: your ${nm} runs from ${int(sorted[0])} to ${int(sorted[sorted.length - 1])}${NUMERIC[f.kind].unit}, and ${int(res.sums.filter(v => Math.abs(v) > res.k + 0.6).length)} of the 2,000 sums land past the edge of the cut-off range.`);
        if (f.arg === 'unit') notes.push(`The unit range on [0, 10,000,000] is set for the outliers: your ${nm} now has median ${F.transform('unit', med).toPrecision(2)}, so most values sit next to zero and barely move the sum.`);
        if (f.arg === 'clip' && f.kind === 'length') {
          const at = junk => vals.filter((v, i) => v >= 1000 && res.labels[i] === junk).length;
          notes.push(`Clipped at 1,000 bytes: ${int(at(0))} of the ${int(DATA.m - wk.junk)} keep messages and ${int(at(1))} of the ${int(wk.junk)} junk ones all sit at the cap of 1.`);
        }
      });
      const words = cfg.filter(f => f.kind === 'word');
      words.forEach((a, i) => words.slice(i + 1).forEach(b => {
        if (rows.every(r => ((r[1] >> a.arg) & 1) === ((r[1] >> b.arg) & 1))) notes.push(`${wk.names[a.arg]} and ${wk.names[b.arg]} travel together: every one of this week’s messages has both or neither, so the second tells you nothing new.`);
      }));
      if (cfg.length > 1) {
        let best = null;
        cfg.forEach((f, j) => {
          const sub = cfg.filter((_, i) => i !== j), r = F.erm(wk, sub), g = F.gap(sub.length, DATA.d, DATA.m, DATA.delta);
          const c = r.err / DATA.m + g;
          if (c < cert - 1e-9 && (!best || c < best.c)) best = { f, c, dl: r.err / DATA.m - ls, dg: gp - g };
        });
        if (best) notes.push(`${featName(wk, best.f)} doesn’t earn its place: it adds ${f4(best.dg)} of margin and ${best.dl > 0 ? `lowers the training error by only ${f4(best.dl)}` : 'does not lower the training error at all'}.`);
      }
      notes.push(`Training error ${f4(ls)} plus margin ${f4(gp)} is ${f4(cert)}, above 0.19. With ${res.k} feature${res.k === 1 ? '' : 's'} the training error must be at most ${f4(TARGET - gp)}: ${int(res.err - Math.floor((TARGET - gp) * DATA.m + 1e-9))} misfiled too many.`);
      if (fresh <= 0.1) notes.push(`Its error on 20,000 fresh messages is ${f4(fresh)}. It may work on this mail, but this certificate doesn’t promise 0.19 or less.`);
      return notes;
    }

    const wrapNote = () => ((st.start + st.wi + 1) % DATA.weeks.length === 0 ? ' That was the last of the lab’s six weeks of mail: next, they start over.' : '');

    function doFit() {
      const wk = week(), cfg = config();
      if (!cfg.length) return;
      const res = F.erm(wk, cfg), k = res.k, ls = res.err / DATA.m, gp = F.gap(k, DATA.d, DATA.m, DATA.delta), cert = ls + gp;
      const ys = res.labels.map(v => 2 * v - 1);
      res.rhos = res.cfg.map(f => F.pearson(F.column(wk, f), ys));
      const fresh = wk.fresh[F.key(cfg)] / DATA.fresh, pass = cert <= TARGET + 1e-12;
      st.prev = st.last ? new Set(st.last.cfg.map(featKey)) : null;
      st.last = res; st.fits += 1;
      const labelText = res.cfg.map(f => featName(wk, f)).join(' + ');
      st.log.push({ labelText, ls, gp, cert, pass });
      const out = $('result'), why = $('why');
      out.replaceChildren(); why.replaceChildren();
      line(out, `Fit ${st.fits} of ${FITS}: <b>${labelText}</b>, signs ${res.signs.map(s => (s > 0 ? '+' : '−')).join(' ')}, cut-off ${f1(res.theta)}.`);
      line(out, `Training error <b>${f4(ls)}</b> + margin <b>${f4(gp)}</b> = certificate <b class="${pass ? 'k-pass' : 'changed'}">${f4(cert)}</b> ${pass ? '≤' : '>'} 0.19`);
      if (pass) {
        st.streak += 1; st.done.push({ week: st.wi + 1, cert, fresh, labelText }); st.phase = 'shipped';
        para(why, `Certified. With probability at least 0.95 over the draw of this week’s labels, the filter’s true risk, its chance of misfiling the next message from this stream, is at most ${f4(cert)}. Week ${st.wi + 1} ships.${wrapNote()}`);
      } else {
        const ul = document.createElement('ul');
        analyse(wk, res, ls, gp, cert, fresh).forEach(t => { const li = document.createElement('li'); li.textContent = t; li.className = 'k-bad'; ul.append(li); });
        why.append(ul);
        if (st.fits >= FITS) { st.phase = 'lost'; st.streak = 0; st.done = []; para(why, `That was this week’s last fit, so the week does not ship and the streak starts again.${wrapNote() || ' Next week’s mail is different.'}`); }
      }
      const body = $('log'); body.replaceChildren();
      st.log.forEach(r => {
        const tr = document.createElement('tr');
        [[r.labelText, ''], [f4(r.ls), ''], [f4(r.gp), ''], [`${f4(r.cert)} ${r.pass ? '✓' : '✗'}`, r.pass ? 'k-good' : 'k-bad']].forEach(([txt, cls]) => { const td = document.createElement('td'); td.textContent = txt; if (cls) td.className = cls; tr.append(td); });
        body.append(tr);
      });
      $('log-wrap').hidden = false;
      canvas.setAttribute('aria-label', `The 2,000 signed sums of ${labelText}: junk above the axis, keep below, cut-off ${f1(res.theta)}, ${int(res.err)} misfiled.`);
      if (pass && st.streak >= IN_ROW) win();
      else if (st.phase !== 'fit') { $('next').hidden = false; $('next').focus(); }
      syncFix(); animate(1.1);
    }

    function win() {
      st.solved = true;
      document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      const box = $('win'); box.hidden = false;
      const k = st.last.k;
      $('win-text').textContent = `${st.done.map((d, i) => `Week ${d.week}: ${d.labelText}, certificate ${f4(d.cert)}, error ${f4(d.fresh)} on 20,000 fresh messages`).join('. ')}. Every certificate is at most 0.19, so each week’s filter carries a promise (with probability at least 0.95 over its labels), not just a good score.`;
      $('win-story').textContent = 'The operations team gets a filter that reads a handful of features instead of twenty thousand, rare product codes no longer flag ordinary mail, and a word with next to no score of its own turns out to be one you couldn’t do without.';
      const el = $('win-now'), from = 20002;
      if (K.reduced.matches || st.paused) el.textContent = `${int(from)} → ${k}`;
      else {
        let t0 = null;
        const step = now => { t0 = t0 || now; const u = clamp((now - t0) / 1400); el.textContent = `${int(Math.round(from - (from - k) * ease(u)))}`; if (u < 1) requestAnimationFrame(step); else el.textContent = `${int(from)} → ${k}`; };
        requestAnimationFrame(step);
      }
      $('another').hidden = false; $('next').hidden = true;
      box.setAttribute('tabindex', '-1'); box.focus();
    }

    stage = K.stage(canvas, s => (explore ? drawExplore(s) : drawFix(s)), { height: w => (explore ? (w < 560 ? 300 : 280) : (w < 560 ? 380 : 340)) });
    loop = K.loop(host, dt => {
      if (!st.anim) { loop.stop(); return; }
      st.anim.t += dt;
      if (st.anim.t >= st.anim.end) { st.anim = null; loop.stop(); }
      stage.redraw();
    });
    function animate(end) {
      if (st.paused || K.reduced.matches) { st.anim = null; stage.redraw(); return; }
      st.anim = { t: 0, end }; loop.start(); stage.redraw();
    }
    $('pause').addEventListener('click', () => { st.paused = !st.paused; if (st.paused) { st.anim = null; loop.stop(); } sync(); stage.redraw(); });
    if (explore) setupExplore(); else setupFix();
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
