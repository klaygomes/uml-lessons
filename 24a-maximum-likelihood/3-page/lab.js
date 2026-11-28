/* Scan-line comb adapted from the iwrzwr visual archive, Raster Comb (Raster Protocol). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, M = window.MleModel;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = u => 1 - (1 - u) ** 3;
  const num = v => Math.round(v).toLocaleString('en-US');
  const pct = v => `${(v * 100).toFixed(1)}%`;
  const f3 = v => v.toFixed(3);
  const f4 = v => v.toFixed(4);
  const big = v => (v === Infinity ? '∞' : v >= 1e5 ? `${(v / 1e6).toLocaleString('en-US', { maximumFractionDigits: 0 })} million` : v >= 10 ? v.toFixed(1) : f4(v));
  const alphaText = a => (a === 1e-9 ? '10⁻⁹' : String(a));
  const SEED = 32, M0 = 100, MARGIN = 0.02, TRIES = 3;
  const mOf = v => Math.round(5 * 200 ** (v / 1000));
  const vOf = m => Math.round(1000 * Math.log(m / 5) / Math.log(200));
  const WEEKS = [
    { d: 200, delta: 0.05, acc: 0.1, exc: 0.4, budget: 600, seed: 2401, text: 'Week 1, the case from the text. The 200-word dictionary: every one of the 400 word frequencies within 0.1 of the truth with probability at least 95%, and every word’s expected excess log loss at most 0.4 nats. At most 600 labelled messages of each kind.' },
    { d: 200, delta: 0.05, acc: 0.1, exc: 0.2, budget: 700, seed: 2402, text: 'Week 2. The security team tightens the unseen-word target: every word’s expected excess log loss at most 0.2 nats. Accuracy as before, 0.1 with 95%. At most 700 labelled messages of each kind.' },
    { d: 500, delta: 0.01, acc: 0.09, exc: 0.08, budget: 1000, seed: 2403, text: 'Week 3. The dictionary grows to 500 words, so 1,000 frequencies. The manager wants every one within 0.09 with probability at least 99%, and every word’s expected excess at most 0.08 nats. At most 1,000 labelled messages of each kind.' },
  ];
  const best = w => Math.min(...M.MENU.map(a => M.fewest(a, w) ?? Infinity));
  const upTo = w => Math.floor(best(w) * (1 + MARGIN));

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
    return w;
  }

  const height01 = t => clamp((Math.log10(t) + 3) / 3);

  function comb(s, box, v) {
    const n = v.truth[1].length, pitch = box.w / n, band = (box.h - 8) / 2;
    [[1, 'junk pile'], [0, 'keep pile']].forEach(([y, name], bi) => {
      const top = box.y + bi * (band + 8), base = top + band - 6, tall = band - 22;
      label(s, name, box.x, top + 12, { color: s.c.soft, font: 'ui' });
      s.pen.line([[box.x, base + 0.5], [box.x + box.w, base + 0.5]], s.c.rule, 1);
      for (let j = 0; j < n; j++) {
        const x = box.x + (j + 0.5) * pitch, cur = v.scan === null || x <= v.scan;
        const th = cur ? (v.th ? v.th[y][j] : null) : (v.prev ? v.prev[y][j] : null);
        s.pen.dot(x, base - height01(v.truth[y][j]) * tall, Math.min(1.6, pitch * 0.45 + 0.4), s.c.soft, 0.8);
        if (th === null) continue;
        if (th === 0) { const q = Math.max(2, Math.min(4, pitch)); s.pen.rect(x - q / 2, base + 1.5, q, q, s.c.accent); continue; }
        s.pen.line([[x, base], [x, base - Math.max(1, height01(th) * tall)]], s.c.ink, Math.max(1, Math.min(2, pitch * 0.55)), [], cur || v.scan === null ? 0.85 : 0.35);
      }
      if (v.pin) {
        const pts = [];
        for (let j = 0; j < n; j++) pts.push([box.x + (j + 0.5) * pitch, base - height01(Math.max(v.pin[y][j], 0.001)) * tall]);
        s.pen.line(pts, s.c.input, 1.5, [4, 3], 0.9);
      }
      if (v.scan !== null) s.pen.rect(v.scan, top + 2, 1, band - 2, s.c.accent, 0.55);
    });
  }

  function exploreHeight(w) { return w < 560 ? 330 : 300; }

  function drawExplore(s, v) {
    const box = { x: 10, y: 6, w: s.w - 20, h: s.h - 76 };
    comb(s, box, v);
    const bar = { x: 10, y: s.h - 44, w: s.w - 20 };
    label(s, s.w < 560 ? '2,000 fresh messages' : `${num(M.FRESH)} fresh messages: crashed, exactly 0 or 1, filed with a real probability`, bar.x, bar.y - 8, { color: s.c.soft, font: 'ui' });
    if (!v.run) return;
    const g = v.grow, X = t => bar.x + t * bar.w * g;
    const a = v.run.crash, b = v.run.crash + v.run.certain;
    s.pen.rect(bar.x, bar.y, X(a) - bar.x, 14, s.c.accent, 1);
    s.pen.rect(X(a), bar.y, X(b) - X(a), 14, s.c.accent, 0.35);
    for (let x = X(a) + 2; x < X(b) - 1; x += 5) s.pen.line([[x, bar.y + 14], [Math.min(x + 6, X(b)), bar.y]], s.c.accent, 1);
    s.pen.rect(X(b), bar.y, bar.x + bar.w * g - X(b), 14, s.c.ink, 0.7);
    if (v.pinRun) { const xp = bar.x + (v.pinRun.crash + v.pinRun.certain) * bar.w; s.pen.line([[xp, bar.y - 4], [xp, bar.y + 18]], s.c.input, 2, [3, 2]); }
    const y = bar.y + 30, gap = 10;
    let x = bar.x;
    [[`crash ${pct(a)}`, s.c.accentInk], [`0 or 1 ${pct(v.run.certain)}`, s.c.accentInk], [`filed ${pct(1 - b)}`, s.c.ink]].forEach(([t, c]) => { x += label(s, t, x, y, { color: c }) + gap; });
  }

  function fixHeight(w) { return w < 560 ? 360 : 350; }

  function drawFix(s, v) {
    const box = { x: 10, y: 6, w: s.w - 20, h: 128 };
    if (v.truth) comb(s, box, { truth: v.truth, th: v.th, prev: null, scan: v.scan, pin: null });
    if (!v.th) label(s, 'certify to train the filter on this week’s mail', box.x + box.w, box.y + 12, { color: s.c.soft, align: 'right', font: 'ui' });
    const narrow = s.w < 560, bars = [
      { name: narrow ? 'accuracy certificate' : `accuracy certificate: how far any frequency may stray, with ${Math.round((1 - v.week.delta) * 100)}%`, value: v.cert ? v.cert.acc : null, target: v.week.acc },
      { name: narrow ? 'unseen-word certificate' : 'unseen-word certificate: expected excess per word, nats', value: v.cert ? v.cert.exc : null, target: v.week.exc },
    ];
    bars.forEach((b, i) => {
      const y = box.y + box.h + 30 + i * 54, x0 = box.x, W = box.w, full = 2 * b.target, X = t => x0 + clamp(t / full) * W;
      label(s, b.name, x0, y - 6, { color: s.c.soft, font: 'ui' });
      s.pen.rect(x0, y, W, 12, s.c.paper2);
      if (b.value !== null) {
        const pass = b.value <= b.target, end = x0 + (X(b.value) - x0) * v.grow;
        s.pen.rect(x0, y, end - x0, 12, pass ? s.c.ink : s.c.accent, pass ? 0.7 : 0.9);
        const past = b.value > full, txt = `${big(b.value)}${pass ? ', meets it' : past ? ', past the bar' : ', above it'}`;
        label(s, txt, pass ? x0 + W : x0 + W, y + 26, { color: pass ? s.c.ink : s.c.accentInk, align: 'right' });
      }
      s.pen.line([[X(b.target), y - 3], [X(b.target), y + 15]], s.c.soft, 1.5, [3, 2]);
      label(s, `target ${b.target}`, x0, y + 26, { color: s.c.soft });
    });
    const S = { x: box.x + 4, y: s.h - 30, w: box.w - 8 }, N0 = 10, N1 = 1200, Xn = n => S.x + ((n - N0) / (N1 - N0)) * S.w;
    s.pen.line([[S.x, S.y], [S.x + S.w, S.y]], s.c.soft, 1);
    for (let n = 200; n < N1; n += 200) s.pen.line([[Xn(n), S.y - 3], [Xn(n), S.y + 3]], s.c.soft, 1);
    s.pen.line([[Xn(v.week.budget), S.y - 14], [Xn(v.week.budget), S.y + 8]], s.c.ink, 1.5, [1.5, 3]);
    label(s, `budget ${num(v.week.budget)}`, Xn(v.week.budget), S.y + 22, { color: s.c.ink, align: 'center' });
    v.tries.forEach((n, i) => s.pen.rect(Xn(n) - 3, S.y - 3, 6, 6, s.c.soft, 0.35 + 0.25 * i));
    s.pen.line([[Xn(v.m), S.y - 16], [Xn(v.m), S.y + 4]], s.c.input, 2.5);
    label(s, `m = ${num(v.m)}`, Xn(v.m), S.y - 20, { color: s.c.input, align: 'center', plate: true });
    if (Xn(v.week.budget) - S.x > 70) label(s, '10', S.x, S.y + 22, { color: s.c.soft });
    if (S.x + S.w - Xn(v.week.budget) > 70) label(s, '1,200', S.x + S.w, S.y + 22, { color: s.c.soft, align: 'right' });
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('comb-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const st = explore
      ? { predicted: false, seed: SEED, m: M0, alpha: 0, pin: null, run: null, prev: null }
      : { predicted: false, wi: 0, week: WEEKS[0], alpha: null, m: 100, tries: [], last: null, done: false, out: false, solved: false, extra: false, ledger: [] };
    let anim = null, W = explore ? M.world(SEED) : null;
    const worlds = new Map();
    const weekWorld = w => { const key = `${w.seed}:${w.d}`; if (!worlds.has(key)) worlds.set(key, M.world(w.seed, { permute: true, train: 1200, d: w.d })); return worlds.get(key); };

    const stage = K.stage(canvas, s => {
      const u = anim ? ease(anim.t) : 1;
      if (explore) {
        const scan = anim ? 10 + u * (s.w - 20) : null;
        drawExplore(s, { truth: { 1: W.junk, 0: W.keep }, th: st.run ? st.run.th : null, prev: st.prev, scan, pin: st.pin ? st.pin.th : null, run: st.run, pinRun: st.pin, grow: 1 });
        return;
      }
      const p = st.last, ww = p ? p.world : null;
      drawFix(s, { week: st.week, truth: ww ? { 1: ww.junk, 0: ww.keep } : null, th: p ? p.run.th : null, scan: anim ? 10 + u * (s.w - 20) : null, cert: p, grow: u, m: st.m, tries: st.tries.map(t => t.m) });
    }, { height: w => (explore ? exploreHeight(w) : fixHeight(w)) });

    const loop = K.loop(host, dt => {
      if (!anim) { loop.stop(); return; }
      anim.t = Math.min(1, anim.t + dt / anim.seconds);
      if (anim.t >= 1) { anim = null; loop.stop(); render(); return; }
      stage.redraw();
    });
    function animate(seconds) {
      if (K.reduced.matches) { anim = null; return; }
      anim = { t: 0, seconds };
      loop.start();
    }

    function mailList(run) {
      const ul = $('mail'); ul.replaceChildren();
      run.sample.forEach(msg => {
        const li = document.createElement('li');
        const parts = [['span', msg.y ? 'junk' : 'keep', 'k-label']];
        msg.words.forEach(w => {
          const where = w.zero1 && w.zero0 ? 'never seen in either pile' : w.zero1 ? 'never seen in junk' : w.zero0 ? 'never seen in keep' : '';
          parts.push(['span', `word ${w.j + 1}${where ? ` (${where})` : ''}`, where ? 'k-word k-unseen' : 'k-word']);
        });
        const out = msg.kind === 'crash' ? 'crash: 0 ÷ 0' : msg.kind === 'certain' ? `junk with probability exactly ${msg.p}` : `junk with probability ${f3(msg.p)}`;
        parts.push(['span', out, msg.kind === 'fine' ? 'k-out' : 'k-out k-bad']);
        ul.append(rich(li, parts));
      });
    }

    function exploreWhy(r) {
      if (!st.predicted) return 'Answer the question above to open the lab. Until then nothing moves.';
      const parts = [], m = st.m, [u1, u0] = r.unseen;
      if (st.alpha === 0) {
        if (m === 5) parts.push(`The left end: 5 messages of each kind. ${u1} of the 200 words never appear in the junk pile, and ${pct(r.crash)} of fresh messages crash.`);
        else if (m <= 30) parts.push(`Hardly any word has been seen yet: ${u1} words have estimate 0 in junk and ${u0} in keep. Almost every fresh message holds one of them, so ${pct(r.crash + r.certain)} crash or come out certain.`);
        else if (m === M0) parts.push(`This is the bug reports’ case: ${u1} words never seen in junk, ${u0} in keep. A word unseen in both piles divides 0 by 0; a word unseen in only one pile makes that pile’s product 0, and the filter is certain.`);
        else if (m === 1000) parts.push(`The right end: even 1,000 of each kind leave ${u1} words unseen in junk and ${u0} in keep, and ${pct(r.certain)} of fresh messages still get exactly 0 or 1.`);
        else if (m < M0) parts.push(`Every amber square is a veto: one factor of 0 wipes out the whole pile’s product. ${pct(r.crash)} crash, ${pct(r.certain)} are certain.`);
        else parts.push(`More labels remove the crashes faster than the certainties: a word unseen in both piles is rarer than a word unseen in one. ${pct(r.crash)} crash, ${pct(r.certain)} are certain.`);
        parts.push(r.logloss === null ? 'The mean log loss is infinite: at least one fresh message contains a word whose estimate is 0 in its own pile.' : `Mean log loss ${r.logloss.toFixed(1)} nats per message: no fresh message hit a zero in its own pile.`);
        if (m < 1000) parts.push('Now try add-one at the same m.');
      } else {
        if (m === 5) parts.push(`The left end: with 5 messages, add-one puts every estimate between 1/7 and 6/7, so the pseudo-counts drown the counts and the error on fresh messages is ${f3(r.error)}.`);
        else if (m === 1000) parts.push(`The right end: no tooth is missing, nothing crashes, nothing is certain; error ${f3(r.error)}, mean log loss ${r.logloss.toFixed(1)} nats.`);
        else parts.push(`Add-one: no tooth is missing, so nothing crashes and nothing is certain. The error on fresh messages is ${f3(r.error)}, and the mean log loss is ${r.logloss.toFixed(1)} nats per message, falling as m grows.`);
      }
      return parts.join(' ');
    }

    function exploreRender() {
      const on = st.predicted, r = st.run;
      host.querySelectorAll('[data-est]').forEach(b => { b.setAttribute('aria-pressed', String(Number(b.dataset.est) === st.alpha)); b.disabled = !on; });
      ['m', 'pin', 'resample', 'reset'].forEach(k => { $(k).disabled = !on; });
      $('m').value = String(vOf(st.m)); $('m-out').textContent = num(st.m);
      $('key-pin').hidden = !st.pin;
      const lines = [];
      if (!on || !r) lines.push(div(['locked until you predict']));
      else {
        lines.push(div([`${st.alpha ? 'add-one' : 'maximum likelihood'} · m = ${num(st.m)} of each kind · words never seen: ${r.unseen[0]} in junk, ${r.unseen[1]} in keep`]));
        lines.push(div(['crashed ', ['span', pct(r.crash), r.crash ? 'changed' : ''], ' · exactly 0 or 1 ', ['span', pct(r.certain), r.certain ? 'changed' : ''], ` · error on filed messages ${f3(r.error)} · mean log loss `, ['span', r.logloss === null ? '∞' : `${r.logloss.toFixed(1)} nats`, r.logloss === null ? 'changed' : '']]));
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = r ? exploreWhy(r) : exploreWhy({ unseen: [0, 0] });
      $('mail-box').hidden = !on || !r;
      if (on && r) mailList(r);
      $('compare').hidden = !st.pin || !r;
      if (st.pin && r) {
        const P = st.pin, a = P.crash + P.certain, b = r.crash + r.certain;
        $('compare').textContent = `Pinned: ${P.label}, ${pct(a)} crash or certain, mean log loss ${P.logloss === null ? '∞' : `${P.logloss.toFixed(1)} nats`}. Now: ${pct(b)}, ${r.logloss === null ? '∞' : `${r.logloss.toFixed(1)} nats`}.${Math.abs(a - b) < 0.0005 && P.logloss === r.logloss ? ' The same as the pin.' : ''}`;
      }
      canvas.setAttribute('aria-label', on && r ? `Estimates for 200 words in the junk and keep piles; ${r.unseen[0]} and ${r.unseen[1]} words never seen; ${pct(r.crash)} of fresh messages crash, ${pct(r.certain)} are certain.` : 'The 200-word dictionary, waiting for your prediction.');
    }

    function retrain(sweep = true) {
      st.prev = st.run ? st.run.th : null;
      st.run = M.run(W, st.m, st.alpha, 4);
      if (sweep) animate(0.9);
      render();
    }

    function weekText(w, label) {
      return `${w.text || `${label}. ${num(w.d)} dictionary words, so ${num(2 * w.d)} frequencies: every one within ${w.acc} of the truth with probability at least ${Math.round((1 - w.delta) * 100)}%, and every word’s expected excess log loss at most ${w.exc} nats. At most ${num(w.budget)} labelled messages of each kind.`} Labels are the expensive part: certify the fewest labels that carry both certificates (within 2%). Three certificates a week.`;
    }

    function judge(w, a, m) {
      const acc = M.accuracy(m, a, w.d, w.delta), exc = M.excess(m, a), r = { a, m, acc, exc };
      if (a === 0) r.kind = 'mle';
      else if (a === 1e-9) r.kind = 'patch';
      else if (exc > w.exc || acc > w.acc) r.kind = 'fail';
      else if (m > w.budget) r.kind = 'over';
      else if (m > upTo(w)) r.kind = 'wasteful';
      else r.kind = 'ok';
      return r;
    }

    function fixWhy(p, w) {
      if (!st.predicted) return 'Answer the question above to open the controls.';
      if (!p) return st.alpha === null ? 'Choose a pseudo-count α and a number of labels m, then press Certify. Work it out from the two certificates first: each certificate is one of three this week.' : 'Press Certify when you have worked out m. Each certificate is one of three this week.';
      const r = p.run, meas = ` Measured on this week’s ${num(M.FRESH)} fresh messages, not a certificate: ${pct(r.crash)} crash, ${pct(r.certain)} get exactly 0 or 1, error ${f3(r.error ?? 0)}.`;
      let why;
      if (p.kind === 'mle') why = `Accurate (accuracy certificate ${f4(p.acc)}), but a word never seen in training gets probability 0: the excess risk certificate is infinite.`;
      else if (p.kind === 'patch') why = `${r.crash || r.certain ? '' : 'No crash this round, but '}the certificate allows an expected excess of ${big(p.exc)} nats per word: patching zeros is not a guarantee.`;
      else if (p.kind === 'fail') {
        const parts = [];
        if (p.exc > w.exc) parts.push(1 / (4 * p.a) > w.exc ? `Too few pseudo-counts: the excess certificate is ${f4(p.exc)}, above ${w.exc}, and with α = ${alphaText(p.a)} no number of labels brings it under.` : `Excess certificate ${f4(p.exc)}, above ${w.exc}: more labels.`);
        if (p.acc > w.acc) parts.push(M.accuracy(w.budget, p.a, w.d, w.delta) > w.acc ? `The pseudo-counts pull every estimate up to ${f4(p.a / (p.m + 2 * p.a))} toward one half, and the accuracy certificate is ${f4(p.acc)}, above ${w.acc}: too much smoothing for this budget.` : `Accuracy certificate ${f4(p.acc)}, above ${w.acc}: more labels.`);
        why = parts.join(' ');
      } else if (p.kind === 'over') why = `Both certificates hold (${f4(p.acc)} and ${f4(p.exc)}), but ${num(p.m)} labels of each kind is over the budget of ${num(w.budget)}.`;
      else if (p.kind === 'wasteful') why = `Both certificates hold (${f4(p.acc)} and ${f4(p.exc)}). But labels are the expensive part, and both targets can be certified with fewer than ${num(p.m)} of each kind.`;
      else why = anim ? 'Certified. The filter trains on this week’s mail.' : `Certified with the fewest labels: accuracy ${f4(p.acc)}, excess ${f4(p.exc)} nats per word, at α = ${alphaText(p.a)} and m = ${num(p.m)}.`;
      why += meas;
      if (p.kind !== 'ok') why += st.out ? ` That was certificate ${TRIES} of ${TRIES}: this week’s filter ships without a certificate. Press Try a new week.` : ` Certificate ${st.tries.length} of ${TRIES}.`;
      return why;
    }

    function fixRender() {
      const on = st.predicted, w = st.week, closed = st.done || st.out;
      const label = st.extra ? 'Extra week' : `Week ${st.wi + 1} of 3`;
      $('task-text').textContent = weekText(w, label);
      $('streak').textContent = `${label.toLowerCase()} · certificate ${Math.min(st.tries.length + (closed ? 0 : 1), TRIES)} of ${TRIES} · ${num(w.d)} words · δ = ${w.delta} · targets ${w.acc} and ${w.exc} · budget ${num(w.budget)}`;
      host.querySelectorAll('[data-alpha]').forEach(b => { b.setAttribute('aria-pressed', String(Number(b.dataset.alpha) === st.alpha)); b.disabled = !on || closed; });
      ['n-range', 'n-num'].forEach(k => { $(k).value = String(st.m); $(k).disabled = !on || closed; });
      $('submit').disabled = !on || closed || st.alpha === null;
      $('advance').hidden = !(st.done && !st.solved && !st.extra);
      $('retry').hidden = !(st.out && !st.done);
      $('another').hidden = !st.solved || !closed;
      const p = st.last, lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else if (!p) lines.push(div([`α = ${st.alpha === null ? 'not chosen' : alphaText(st.alpha)} · m = ${num(st.m)} · not certified yet`]));
      else {
        const accOk = p.acc <= w.acc, excOk = p.exc <= w.exc;
        lines.push(div([`α = ${alphaText(p.a)}, m = ${num(p.m)} · accuracy certificate `, ['span', f4(p.acc), accOk ? 'k-pass' : 'changed'], ` (target ${w.acc}) · excess certificate `, ['span', big(p.exc), excOk ? 'k-pass' : 'changed'], ` (target ${w.exc})`]));
        lines.push(div([['span', `measured this week, not a certificate: crashed ${pct(p.run.crash)}, exactly 0 or 1 ${pct(p.run.certain)}, test error ${f3(p.run.error ?? 0)}, mean log loss ${p.run.logloss === null ? '∞' : `${p.run.logloss.toFixed(1)} nats`}`, 'k-measured']]));
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = fixWhy(p, w);
      $('win').hidden = !st.solved;
      if (st.solved && !$('win').dataset.done) {
        $('win').dataset.done = '1';
        const ol = $('win-list'); ol.replaceChildren();
        st.ledger.forEach(e => { const li = document.createElement('li'); rich(li, [`${e.name}: α = `, ['b', alphaText(e.a)], ', m = ', ['b', num(e.m)], ` of each kind, accuracy ${f4(e.acc)}, excess ${f4(e.exc)} nats`]); ol.append(li); });
        countDown($('win-now'), st.ledger[0].before, 0);
        $('win-story').textContent = `With maximum likelihood at the same ${num(st.ledger[0].m)} labels, ${num(st.ledger[0].before)} of week 1’s ${num(M.FRESH)} fresh messages crashed or came out certain. Now no estimate is 0 or 1, so “free, click, meeting” gets a real probability instead of a certainty, “winner, click” is filed instead of crashing, and each week’s promise was written before the mail arrived, for every possible set of true frequencies.`;
      }
      canvas.setAttribute('aria-label', p ? `Certificates for α = ${alphaText(p.a)}, m = ${p.m}: accuracy ${f4(p.acc)} against ${w.acc}, excess ${big(p.exc)} against ${w.exc}.` : `Labelled messages per kind: ${st.m}; nothing certified yet.`);
    }

    function countDown(el, from, to) {
      if (K.reduced.matches) { el.textContent = num(to); return; }
      const t0 = performance.now(), span = 1400;
      const step = t => { const u = Math.min(1, (t - t0) / span); el.textContent = num(from + (to - from) * ease(u)); if (u < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }

    function submit() {
      if (!st.predicted || st.done || st.out || st.alpha === null) return;
      const w = st.week, r = judge(w, st.alpha, st.m), ww = weekWorld(w);
      r.world = ww; r.run = M.run(ww, st.m, st.alpha);
      st.tries.push(r); st.last = r;
      if (r.kind === 'ok') {
        st.done = true;
        const mle = M.run(ww, st.m, 0);
        st.ledger.push({ name: st.extra ? `Extra week, ${num(w.d)} words` : `Week ${st.wi + 1}, ${num(w.d)} words`, a: r.a, m: r.m, acc: r.acc, exc: r.exc, before: Math.round((mle.crash + mle.certain) * M.FRESH) });
        if (!st.extra && st.wi === 2 && !st.solved) { st.solved = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' })); }
      } else if (st.tries.length >= TRIES) st.out = true;
      animate(0.9);
      render();
      (st.solved ? $('another') : st.done ? $('advance') : st.out ? $('retry') : $('submit')).focus();
    }

    function randomWeek() {
      const pick = a => a[Math.floor(Math.random() * a.length)];
      for (;;) {
        const w = { d: pick([100, 200, 300, 500]), delta: pick([0.01, 0.05, 0.1]), acc: pick([0.08, 0.09, 0.1, 0.11, 0.12]), exc: pick([0.06, 0.08, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5]), seed: 3000 + Math.floor(Math.random() * 9000) };
        const b = best(w);
        if (!(b >= 200 && b <= 1000)) continue;
        w.budget = Math.min(1200, Math.ceil(b * (1.1 + Math.random() * 0.3) / 50) * 50);
        if (upTo(w) < w.budget) return w;
      }
    }

    function goWeek(week, extra) {
      anim = null;
      Object.assign(st, { week, extra, tries: [], last: null, done: false, out: false, alpha: null, m: 100 });
      render();
      host.querySelector('[data-alpha]').focus();
    }

    function render() { if (explore) exploreRender(); else fixRender(); stage.resize(); }

    function buttons(group, items, attr, onPick) {
      items.forEach(([v, t]) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.dataset[attr] = String(v);
        b.addEventListener('click', () => onPick(v));
        $(group).append(b);
      });
    }

    if (explore) {
      ['task', 'fix-controls', 'advance', 'another', 'retry', 'win', 'key-fix'].forEach(k => { $(k).hidden = true; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. Ines’s filter has seen 100 labelled messages of each kind. On about what fraction of fresh messages will it either crash or give a probability of exactly 0 or 1?',
        options: [['1', 'About 1%'], ['10', 'About 10%'], ['30', 'About 30%'], ['70', 'About 70%']],
        right: '70',
        hints: {
          1: 'Your 1% would need almost every word to turn up in 100 messages of each pile. The rarest words appear in about one message in 460: how often would 100 messages show such a word even once?',
          10: 'Your 10% counts only the rarest few words. A fresh message holds about four dictionary words, and one word with estimate 0 in a pile is enough. How many of the 200 words might 100 messages never show?',
          30: 'Your 30% counts one way to fail. There are two: a word unseen in both piles crashes the filter, and a word unseen in only one pile makes it certain. Add the second kind.',
        },
        explain: 'With 100 of each kind, 74 of the 200 words never appear in the junk pile and 70 never appear in keep. Of 2,000 fresh messages, 27.9% crash and 45.1% more get exactly 0 or 1: 73.0% in all. Move the slider and switch to add-one.',
        onSolved: () => {
          st.predicted = true; retrain(true);
          document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' }));
        },
        focusAfter: () => $('m'),
      });
      buttons('estimators', [[0, 'Maximum likelihood'], [1, 'Add-one']], 'est', v => { if (v === st.alpha) return; st.alpha = v; retrain(true); });
      let settle = 0;
      $('m').addEventListener('input', () => {
        st.m = mOf(Number($('m').value)); $('m-out').textContent = num(st.m);
        cancelAnimationFrame(settle); settle = requestAnimationFrame(() => retrain(false));
      });
      $('m').addEventListener('change', () => { animate(0.6); });
      $('pin').addEventListener('click', () => { if (!st.run) return; st.pin = { th: st.run.th, crash: st.run.crash, certain: st.run.certain, logloss: st.run.logloss, label: `${st.alpha ? 'add-one' : 'maximum likelihood'} at m = ${num(st.m)}` }; render(); });
      $('resample').addEventListener('click', () => { st.seed = 1000 + Math.floor(Math.random() * 1e6); W = M.world(st.seed); st.pin = null; st.run = null; retrain(true); $('resample').focus(); });
      $('reset').addEventListener('click', () => { if (st.seed !== SEED) { st.seed = SEED; W = M.world(SEED); st.run = null; } Object.assign(st, { m: M0, alpha: 0, pin: null }); retrain(true); $('reset').focus(); });
    } else {
      ['explore-controls', 'pin', 'resample', 'jump', 'reset', 'key-explore', 'mail-box'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls', 'key-fix'].forEach(k => { $(k).hidden = false; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'One prediction before the first week. You keep the zeros out with a tiny patch, α = 10⁻⁹ (a billionth of a pseudo-count), and label all 600 of each kind. What expected excess log loss per word does the unseen-word certificate allow?',
        options: [['0.25', 'About 0.25 nats, like one pseudo-count'], ['1', 'About 1 nat'], ['big', 'About 250 million nats'], ['inf', 'Infinite, like maximum likelihood']],
        right: 'big',
        hints: {
          0.25: 'Your 0.25 is the certificate at α = 1. Put α = 10⁻⁹ into (m/4 + α²)/(α(m + α)) with m = 600: what does the α in the denominator do?',
          1: 'Your 1 nat would need α(m + α) to be about m/4 = 150. With α = 10⁻⁹ and m = 600, how big is α(m + α)?',
          inf: 'Your infinity is maximum likelihood, α = 0. With α = 10⁻⁹ no estimate is exactly 0, so the denominator α(m + α) is tiny but not zero: what is 150 divided by it?',
        },
        explain: 'The certificate is 150 / (10⁻⁹ · 600) = 250 million nats per word. Nothing crashes, because no estimate is exactly 0, but a word never seen gets an estimate of about 1.7 × 10⁻¹² and costs about 27 nats every time it turns up: the patch hides the crash and keeps the bug. Now the weeks.',
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => host.querySelector('[data-alpha]'),
      });
      buttons('alphas', M.MENU.map(a => [a, a === 0 ? '0 (maximum likelihood)' : a === 1e-9 ? '10⁻⁹ (patch zeros)' : String(a)]), 'alpha', v => {
        if (st.done || st.out) return;
        st.alpha = v; st.last = null; render();
      });
      const setM = raw => {
        const v = Math.round(Number(raw));
        if (!Number.isFinite(v)) return;
        st.m = clamp(v, 10, 1200);
        if (!st.done && !st.out) st.last = null;
        render();
      };
      $('n-range').addEventListener('input', () => setM($('n-range').value));
      $('n-num').addEventListener('change', () => setM($('n-num').value));
      $('n-num').addEventListener('keydown', e => { if (e.key === 'Enter') { setM($('n-num').value); submit(); } });
      $('submit').addEventListener('click', submit);
      $('advance').addEventListener('click', () => { st.wi += 1; goWeek(WEEKS[st.wi], false); });
      $('retry').addEventListener('click', () => goWeek(randomWeek(), st.extra));
      $('another').addEventListener('click', () => goWeek(randomWeek(), true));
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
