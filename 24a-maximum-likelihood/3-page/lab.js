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
  const SEED = 32, M0 = 100, MARGIN = 0.05;
  const mOf = v => Math.round(5 * 200 ** (v / 1000));
  const vOf = m => Math.round(1000 * Math.log(m / 5) / Math.log(200));
  const WEEKS = [
    { d: 200, delta: 0.05, acc: 0.1, exc: 0.4, budget: 600, seed: 2401, text: 'Week 1. The 200-word dictionary. Word shares: all 400 within 0.1 of the truth, with probability at least 95%. Unseen words: every word’s average extra cost at most 0.4 nats. At most 600 labelled messages of each kind.' },
    { d: 200, delta: 0.05, acc: 0.1, exc: 0.2, budget: 700, seed: 2402, text: 'Week 2. The security team halves the unseen-word target: every word’s average extra cost at most 0.2 nats. Word shares as before, within 0.1 with 95%. At most 700 labelled messages of each kind.' },
    { d: 500, delta: 0.01, acc: 0.09, exc: 0.08, budget: 1000, seed: 2403, text: 'Week 3. The dictionary grows to 500 words, so 1,000 shares. The manager wants every one within 0.09 with probability at least 99%, and every word’s average extra cost at most 0.08 nats. At most 1,000 labelled messages of each kind.' },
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
    const box = { x: 10, y: 66, w: s.w - 20, h: s.h - 70 };
    comb(s, box, v);
    const bar = { x: 10, y: 20, w: s.w - 20 };
    label(s, s.w < 560 ? '2,000 fresh messages' : `${num(M.FRESH)} fresh messages: crashed, exactly 0 or 1, filed with odds in between`, bar.x, bar.y - 8, { color: s.c.soft, font: 'ui' });
    if (!v.run) return;
    const g = v.grow, X = t => bar.x + t * bar.w * g;
    const a = v.run.crash, b = v.run.crash + v.run.certain;
    s.pen.rect(bar.x, bar.y, X(a) - bar.x, 14, s.c.accent, 1);
    s.pen.rect(X(a), bar.y, X(b) - X(a), 14, s.c.accent, 0.35);
    for (let x = X(a) + 2; x < X(b) - 1; x += 5) s.pen.line([[x, bar.y + 14], [Math.min(x + 6, X(b)), bar.y]], s.c.accent, 1);
    s.pen.rect(X(b), bar.y, bar.x + bar.w * g - X(b), 14, s.c.ink, 0.7);
    const y = bar.y + 30, gap = 10;
    let x = bar.x;
    [[`crash ${pct(a)}`, s.c.accentInk], [`0 or 1 ${pct(v.run.certain)}`, s.c.accentInk], [`filed ${pct(1 - b)}`, s.c.ink]].forEach(([t, c]) => { x += label(s, t, x, y, { color: c }) + gap; });
  }

  const combSpace = w => (w ? 140 : 0);
  function fixHeight(w, trained) { return (w < 560 ? 220 : 210) + combSpace(trained); }

  function drawFix(s, v) {
    const box = { x: 10, y: 6, w: s.w - 20, h: v.th ? 128 : 0 };
    if (v.th) comb(s, box, { truth: v.truth, th: v.th, prev: null, scan: v.scan, pin: null });
    const top = box.y + combSpace(v.th);
    const narrow = s.w < 560, bars = [
      { name: narrow ? 'word shares: how far off' : `word shares: how far any estimate may be from the truth, with ${Math.round((1 - v.week.delta) * 100)}%`, value: v.cert.acc, target: v.week.acc },
      { name: narrow ? 'unseen words: extra cost' : 'unseen words: a word’s average extra cost, at most, nats', value: v.cert.exc, target: v.week.exc },
    ];
    bars.forEach((b, i) => {
      const y = top + 24 + i * 58, x0 = box.x, W = box.w, full = 2 * b.target, X = t => x0 + clamp(t / full) * W;
      label(s, b.name, x0, y - 6, { color: s.c.soft, font: 'ui' });
      s.pen.rect(x0, y, W, 12, s.c.paper2);
      const pass = b.value <= b.target, end = x0 + (X(b.value) - x0) * v.grow;
      s.pen.rect(x0, y, end - x0, 12, pass ? s.c.ink : s.c.accent, pass ? 0.7 : 0.9);
      const past = b.value > full, txt = `${big(b.value)}${pass ? ', meets it' : past ? ', past the bar' : ', above it'}`;
      label(s, txt, x0 + W, y + 26, { color: pass ? s.c.ink : s.c.accentInk, align: 'right' });
      s.pen.line([[X(b.target), y - 3], [X(b.target), y + 15]], s.c.soft, 1.5, [3, 2]);
      label(s, `target ${b.target}`, x0, y + 26, { color: s.c.soft });
    });
    const S = { x: box.x + 4, y: s.h - 30, w: box.w - 8 }, N0 = 10, N1 = 1200, Xn = n => S.x + ((n - N0) / (N1 - N0)) * S.w;
    s.pen.line([[S.x, S.y], [S.x + S.w, S.y]], s.c.soft, 1);
    for (let n = 200; n < N1; n += 200) s.pen.line([[Xn(n), S.y - 3], [Xn(n), S.y + 3]], s.c.soft, 1);
    s.pen.line([[Xn(v.week.budget), S.y - 14], [Xn(v.week.budget), S.y + 8]], s.c.ink, 1.5, [1.5, 3]);
    label(s, `budget ${num(v.week.budget)}`, Xn(v.week.budget), S.y + 22, { color: s.c.ink, align: 'center' });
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
      ? { predicted: false, seed: SEED, m: M0, alpha: 0, moved: false, run: null, prev: null }
      : { predicted: false, ready: true, wi: 0, week: WEEKS[0], alpha: null, m: 100, last: null, done: false, solved: false, extra: false, ledger: [] };
    let anim = null, W = explore ? M.world(SEED) : null;
    const worlds = new Map();
    const weekWorld = w => { const key = `${w.seed}:${w.d}`; if (!worlds.has(key)) worlds.set(key, M.world(w.seed, { permute: true, train: 1200, d: w.d })); return worlds.get(key); };
    const cert = () => ({ acc: M.accuracy(st.m, st.alpha, st.week.d, st.week.delta), exc: M.excess(st.m, st.alpha) });

    const stage = K.stage(canvas, s => {
      const u = anim ? ease(anim.t) : 1;
      if (explore) {
        const scan = anim ? 10 + u * (s.w - 20) : null;
        drawExplore(s, { truth: { 1: W.junk, 0: W.keep }, th: st.run ? st.run.th : null, prev: st.prev, scan, pin: null, run: st.run, grow: 1 });
        return;
      }
      if (st.alpha === null) return;
      const p = st.last, ww = p ? p.world : null;
      drawFix(s, { week: st.week, truth: ww ? { 1: ww.junk, 0: ww.keep } : null, th: p ? p.run.th : null, scan: anim ? 10 + u * (s.w - 20) : null, cert: cert(), grow: 1, m: st.m });
    }, { height: w => (explore ? exploreHeight(w) : fixHeight(w, !!st.last)) });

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

    function mailList(run, plain) {
      const ul = $('mail'); ul.replaceChildren();
      run.sample.forEach((msg, i) => {
        const li = document.createElement('li');
        const parts = [['span', msg.y ? 'junk' : 'keep', 'k-label']];
        plain.sample[i].words.forEach(w => {
          const where = w.zero1 && w.zero0 ? 'never seen in either pile' : w.zero1 ? 'never seen in junk' : w.zero0 ? 'never seen in keep' : '';
          parts.push(['span', `word ${w.j + 1}${where ? ` (${where})` : ''}`, where ? 'k-word k-unseen' : 'k-word']);
        });
        const out = msg.kind === 'crash' ? 'crash: 0 ÷ 0' : msg.kind === 'certain' ? `junk with probability exactly ${msg.p}` : `junk with probability ${f3(msg.p)}`;
        parts.push(['span', out, msg.kind === 'fine' ? 'k-out' : 'k-out k-bad']);
        ul.append(rich(li, parts));
      });
    }

    function exploreWhy(r) {
      const parts = [], m = st.m, [u1, u0] = r.unseen;
      if (st.alpha === 0) {
        if (m === 5) parts.push(`The left end: 5 messages of each kind. ${u1} of the 200 words never appear in the junk pile, and ${pct(r.crash)} of fresh messages crash.`);
        else if (m <= 30) parts.push(`Most words haven’t been seen yet: ${u1} words have estimate 0 in junk and ${u0} in keep. ${pct(r.crash + r.certain)} of fresh messages crash or come out certain.`);
        else if (m === M0) parts.push(`This is the bug reports’ case: ${u1} words never seen in junk, ${u0} in keep. A message with a word unseen in both piles divides 0 by 0. With a word unseen in one pile, that side is 0, and the filter is certain, or crashes if the other side is 0 too.`);
        else if (m === 1000) parts.push(`The right end: even 1,000 of each kind leave ${u1} words unseen in junk and ${u0} in keep, and ${pct(r.certain)} of fresh messages still get exactly 0 or 1.`);
        else if (m < M0) parts.push(`Every amber square is a veto waiting: a message with that word gets a factor of 0, and that side’s product is gone. ${pct(r.crash)} crash, ${pct(r.certain)} are certain.`);
        else parts.push(`More labels remove the crashes faster than the certainties: a word unseen in both piles is rarer than a word unseen in one. ${pct(r.crash)} crash, ${pct(r.certain)} are certain.`);
        if (!st.moved) parts.push('Move the slider: a second button will appear.');
        else if (m < 1000) parts.push('Now try pretending, at the same m.');
      } else {
        if (m === 5) parts.push(`The left end: with 5 messages, pretending puts every estimate between 1/7 and 6/7. The made-up messages weigh a lot next to so few real ones, and ${pct(r.error)} of fresh messages are filed wrong.`);
        else parts.push(`No tooth is missing, so nothing crashes and nothing comes out exactly 0 or 1. ${pct(r.error)} of fresh messages are still filed wrong: a finite answer isn’t always a right one.`);
      }
      return parts.join(' ');
    }

    function exploreRender() {
      const on = st.predicted, r = st.run;
      ['explore-controls', 'key-explore', 'comb-note', 'readout', 'buttons'].forEach(k => { $(k).hidden = !on; });
      canvas.hidden = !on;
      $('estimators').hidden = !(on && st.moved);
      $('mail-box').hidden = !on || !r;
      if (!on || !r) return;
      const plain = st.alpha ? M.run(W, st.m, 0, 2) : r;
      host.querySelectorAll('[data-est]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.est) === st.alpha)));
      $('m').value = String(vOf(st.m)); $('m-out').textContent = num(st.m);
      $('result').replaceChildren(
        div([`${st.alpha ? 'pretending one with and one without' : 'only what you saw'} · m = ${num(st.m)} of each kind · words never seen: ${plain.unseen[0]} in junk, ${plain.unseen[1]} in keep`]),
        div(['crashed ', ['span', pct(r.crash), r.crash ? 'changed' : ''], ' · exactly 0 or 1 ', ['span', pct(r.certain), r.certain ? 'changed' : ''], ` · filed wrong, among those it answered ${pct(r.error ?? 0)}`]));
      $('why').textContent = exploreWhy(r);
      mailList(r, plain);
      $('compare').hidden = !st.alpha;
      if (st.alpha) {
        $('compare').textContent = `The same labels without pretending: ${pct(plain.crash)} crash, ${pct(plain.certain)} come out exactly 0 or 1.`;
      }
      canvas.setAttribute('aria-label', `Estimates for 200 words in the junk and keep piles; ${plain.unseen[0]} and ${plain.unseen[1]} words never seen; ${pct(r.crash)} of fresh messages crash, ${pct(r.certain)} are certain.`);
    }

    function retrain(sweep = true) {
      st.prev = st.run ? st.run.th : null;
      st.run = M.run(W, st.m, st.alpha, 2);
      if (sweep) animate(0.9);
      render();
    }

    function weekText(w, label) {
      return `${w.text || `${label}. ${num(w.d)} dictionary words, so ${num(2 * w.d)} word shares: every one within ${w.acc} of the truth with probability at least ${Math.round((1 - w.delta) * 100)}%, and every word’s average extra cost at most ${w.exc} nats. At most ${num(w.budget)} labelled messages of each kind.`} Labels cost money, so ship with as few as you can: within 5% of the fewest any setting here can pass with.`;
    }

    function judge(w, a, m) {
      const acc = M.accuracy(m, a, w.d, w.delta), exc = M.excess(m, a), r = { a, m, acc, exc };
      if (exc > w.exc || acc > w.acc) r.kind = 'fail';
      else if (m > w.budget) r.kind = 'over';
      else if (m > upTo(w)) r.kind = 'wasteful';
      else r.kind = 'ok';
      return r;
    }

    function certWhy(w) {
      const a = st.alpha, m = st.m, { acc, exc } = cert(), parts = [];
      if (a === 0) parts.push('Unseen words: plain counts give a word never seen exactly 0, so there is no ceiling on its cost.');
      else if (a === 1e-9) parts.push(`Unseen words: no estimate is exactly 0, yet the ceiling on a word’s average extra cost is ${big(exc)} nats. Patching zeros is no guarantee.`);
      else if (exc <= w.exc) parts.push(`Unseen words: a word’s average extra cost is at most ${f4(exc)} nats, within ${w.exc}.`);
      else if (1 / (4 * a) >= w.exc) parts.push(`Unseen words: the ceiling is ${f4(exc)} nats, above ${w.exc}, and with α = ${alphaText(a)} no number of labels brings it within.`);
      else parts.push(`Unseen words: the ceiling is ${f4(exc)} nats, above ${w.exc}. More labels would bring it down.`);
      if (acc <= w.acc) parts.push(`Word shares: with ${Math.round((1 - w.delta) * 100)}% probability all within ${f4(acc)} of the truth, and you promised ${w.acc}.`);
      else if (M.accuracy(w.budget, a, w.d, w.delta) > w.acc) parts.push(`Word shares: any may be off by ${f4(acc)}, you promised ${w.acc}, and the whole budget can’t fix it: the pseudo-counts pull too hard.`);
      else parts.push(`Word shares: any may be off by ${f4(acc)}, you promised ${w.acc}. More labels would shrink that.`);
      if (acc <= w.acc && exc <= w.exc) parts.push(m > w.budget ? `Both hold, but ${num(m)} is over the budget of ${num(w.budget)}.` : 'Both hold. Could fewer labels do it? When you’re sure, ship it.');
      return parts.join(' ');
    }

    function fixWhy(p, w) {
      if (st.alpha === null) return 'Pick how much to pretend. Two bars will appear, your certificates, and both must end at or before their dashed target.';
      if (!p) return certWhy(w);
      const r = p.run, both = `word shares within ${f4(p.acc)} with ${Math.round((1 - w.delta) * 100)}% probability, an unseen word’s average extra cost at most ${f4(p.exc)} nats`;
      let why;
      if (p.kind === 'fail') why = `Not shipped. ${certWhy(w)}`;
      else if (p.kind === 'over') why = `Not shipped: both certificates hold (${both}), but ${num(p.m)} labels of each kind is over the budget of ${num(w.budget)}.`;
      else if (p.kind === 'wasteful') why = `Not shipped: both certificates hold (${both}), but labels are the expensive part, and fewer than ${num(p.m)} of each kind would pass.`;
      else why = `Shipped at α = ${alphaText(p.a)} and m = ${num(p.m)}, within 5% of the fewest labels any setting here passes with: ${both}.`;
      return `${why} Measured on this week’s ${num(M.FRESH)} fresh messages, which is no certificate: ${pct(r.crash)} crash, ${pct(r.certain)} get exactly 0 or 1, ${pct(r.error ?? 0)} filed wrong.`;
    }

    function fixRender() {
      const on = st.predicted && st.ready, w = st.week;
      const label = st.extra ? 'Extra week' : `Week ${st.wi + 1} of 3`;
      ['fix-controls', 'readout', 'buttons'].forEach(k => { $(k).hidden = !on; });
      $('task').hidden = !st.predicted;
      canvas.hidden = $('key-fix').hidden = !on || st.alpha === null;
      if (!on) $('win').hidden = true;
      $('task-text').textContent = weekText(w, label);
      $('streak').textContent = `${label.toLowerCase()} · ${num(w.d)} words · δ = ${w.delta} · shares ${w.acc}, cost ${w.exc} · budget ${num(w.budget)}`;
      host.querySelectorAll('[data-alpha]').forEach(b => { b.setAttribute('aria-pressed', String(Number(b.dataset.alpha) === st.alpha)); b.disabled = st.done; });
      ['n-range', 'n-num'].forEach(k => { $(k).value = String(st.m); $(k).disabled = st.done; });
      $('submit').disabled = st.done || st.alpha === null;
      $('advance').hidden = !(st.done && !st.solved && !st.extra);
      $('another').hidden = !(st.solved && st.done);
      const p = st.last;
      $('why').textContent = fixWhy(p, w);
      $('win').hidden = !st.solved || !on;
      if (st.solved && !$('win').dataset.done) {
        $('win').dataset.done = '1';
        const ol = $('win-list'); ol.replaceChildren();
        st.ledger.forEach(e => { const li = document.createElement('li'); rich(li, [`${e.name}: α = `, ['b', alphaText(e.a)], ', m = ', ['b', num(e.m)], ` of each kind, shares within ${f4(e.acc)} (with the week’s probability), average extra cost at most ${f4(e.exc)} nats`]); ol.append(li); });
        countDown($('win-now'), st.ledger[0].before, 0);
        $('win-story').textContent = `With plain counts and the same ${num(st.ledger[0].m)} labels, ${num(st.ledger[0].before)} of week 1’s ${num(M.FRESH)} fresh messages crashed or came out certain. Now no estimate is 0 or 1, so nothing does. And each week’s promise could be written before any mail arrived, for every possible set of true frequencies.`;
      }
      if (st.alpha !== null) { const c = cert(); canvas.setAttribute('aria-label', `Certificates for α = ${alphaText(st.alpha)}, m = ${st.m}: word shares ${f4(c.acc)} against ${w.acc}, unseen-word cost ${big(c.exc)} against ${w.exc}.`); }
    }

    function countDown(el, from, to) {
      if (K.reduced.matches) { el.textContent = num(to); return; }
      const t0 = performance.now(), span = 1400;
      const step = t => { const u = Math.min(1, (t - t0) / span); el.textContent = num(from + (to - from) * ease(u)); if (u < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }

    function submit() {
      if (!st.predicted || st.done || st.alpha === null) return;
      const w = st.week, r = judge(w, st.alpha, st.m), ww = weekWorld(w);
      r.world = ww; r.run = M.run(ww, st.m, st.alpha);
      st.last = r;
      if (r.kind === 'ok') {
        st.done = true;
        const mle = M.run(ww, st.m, 0);
        st.ledger.push({ name: st.extra ? `Extra week, ${num(w.d)} words` : `Week ${st.wi + 1}, ${num(w.d)} words`, a: r.a, m: r.m, acc: r.acc, exc: r.exc, before: Math.round((mle.crash + mle.certain) * M.FRESH) });
        if (!st.extra && st.wi === 2 && !st.solved) { st.solved = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' })); }
      }
      animate(0.9);
      render();
      (st.solved ? $('another') : st.done ? $('advance') : $('submit')).focus();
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
      Object.assign(st, { week, extra, last: null, done: false, alpha: null, m: 100 });
      render();
      if (st.ready) host.querySelector('[data-alpha]').focus();
    }

    function render() { if (explore) exploreRender(); else fixRender(); stage.resize(); }

    function askWeek(q) {
      st.ready = false;
      const box = document.createElement('div');
      $('ask').replaceChildren(box);
      K.ask(box, { ...q, onSolved: () => { st.ready = true; render(); }, focusAfter: () => host.querySelector('[data-alpha]') });
    }

    const WEEK_ASK = [null, {
      question: 'Before week 2. The cost allowed for an unseen word is halved, from 0.4 to 0.2. Week 1 needed about 500 labels of each kind. What will week 2 need at least?',
      options: [['twice', 'About twice as many'], ['few', 'Only a few more'], ['never', 'No number of labels can do it']],
      right: 'few',
      hints: {
        twice: 'With α = 1 the ceiling never drops below 0.25, however many labels you buy. Is there another thing you can change?',
        never: 'That’s true with α = 1, where the ceiling never drops below 0.25. Is there another thing you can change?',
      },
      explain: 'Labels alone can’t do it at α = 1, but pretending a little more can. Then the cost target is easy, and the word shares decide how many labels you need.',
    }, {
      question: 'Before week 3. The dictionary grows from 200 words to 500, 95% becomes 99%, and both targets tighten. Week 1 needed about 500 labels of each kind. Week 3 needs at least how many?',
      options: [['less', 'Less than double'], ['words', 'About 2.5 times, like the dictionary'], ['five', 'About five times']],
      right: 'less',
      hints: {
        words: 'The number of words sits inside a logarithm in the word-share distance. How fast does a logarithm grow?',
        five: 'The number of words and the 99% both sit inside a logarithm. The targets are what cost you, and they moved only a little for the shares.',
      },
      explain: 'The number of words and the confidence sit inside a logarithm, so they are cheap. The tighter targets cost more. Now find the number.',
    }];

    function buttons(group, items, attr, onPick) {
      items.forEach(([v, t]) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.dataset[attr] = String(v);
        b.addEventListener('click', () => onPick(v));
        $(group).append(b);
      });
    }

    if (explore) {
      ['task', 'fix-controls', 'advance', 'another', 'win', 'key-fix'].forEach(k => { $(k).hidden = true; });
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
        explain: 'With 100 of each kind, 74 of the 200 words never appear in the junk pile and 70 never appear in keep. Of 2,000 fresh messages, 27.9% crash and 45.1% more get exactly 0 or 1: 73.0% in all.',
        onSolved: () => {
          st.predicted = true; retrain(true);
          document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' }));
        },
        focusAfter: () => $('m'),
      });
      buttons('estimators', [[0, 'Only what you saw'], [1, 'Pretend one with and one without']], 'est', v => { if (v === st.alpha) return; st.alpha = v; retrain(true); });
      let settle = 0;
      $('m').addEventListener('input', () => {
        st.m = mOf(Number($('m').value)); $('m-out').textContent = num(st.m);
        cancelAnimationFrame(settle); settle = requestAnimationFrame(() => retrain(false));
      });
      $('m').addEventListener('change', () => { cancelAnimationFrame(settle); st.moved = true; st.m = mOf(Number($('m').value)); retrain(false); animate(0.6); });
      $('resample').addEventListener('click', () => { st.seed = 1000 + Math.floor(Math.random() * 1e6); W = M.world(st.seed); st.run = null; st.moved = true; retrain(true); $('resample').focus(); });
      $('reset').addEventListener('click', () => { if (st.seed !== SEED) { st.seed = SEED; W = M.world(SEED); st.run = null; } Object.assign(st, { m: M0, alpha: 0, moved: false }); retrain(true); $('reset').focus(); });
    } else {
      ['explore-controls', 'estimators', 'resample', 'reset', 'key-explore', 'comb-note', 'mail-box', 'compare'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls', 'key-fix'].forEach(k => { $(k).hidden = false; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'One prediction before the first week. You keep the zeros out with a tiny patch, α = 10⁻⁹ (a billionth of a pseudo-count), and label all 600 of each kind. For an unseen word, what is the ceiling on its average extra cost?',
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
        if (st.done) return;
        st.alpha = v; st.last = null; render();
      });
      const setM = raw => {
        const v = Math.round(Number(raw));
        if (!Number.isFinite(v)) return;
        st.m = clamp(v, 10, 1200);
        if (!st.done) st.last = null;
        render();
      };
      $('n-range').addEventListener('input', () => setM($('n-range').value));
      $('n-num').addEventListener('change', () => setM($('n-num').value));
      $('n-num').addEventListener('keydown', e => { if (e.key === 'Enter') { setM($('n-num').value); submit(); } });
      $('submit').addEventListener('click', submit);
      $('advance').addEventListener('click', () => { st.wi += 1; st.ready = false; goWeek(WEEKS[st.wi], false); askWeek(WEEK_ASK[st.wi]); render(); $('ask').querySelector('button').focus(); });
      $('another').addEventListener('click', () => goWeek(randomWeek(), true));
    }
    render();
    return { host };
  }

  mount(document.getElementById('lab'), 'explore');
  mount(document.getElementById('lab2'), 'fix');
})();
