/* Press and imprint drawing adapted from the iwrzwr visual archive, Impression Press (Selective Memory). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, M = window.M29;
  const css = k => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(k));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = u => 1 - (1 - clamp(u)) ** 3;
  const f2 = v => K.fmt(v, 2), f4 = v => K.fmt(v, 4);
  const pct2 = v => `${(v * 100).toFixed(2)}%`;
  const int = v => Math.round(v).toLocaleString('en-US');
  const IN_ROW = 3, TRIES = 3, REG_TOP = 150;
  const SUB = ['₀', '₁', '₂', '₃', '₄', '₅'];
  const ERMS = [['good', 'Keep in the inbox when unsure'], ['bad', 'Folder every unseen sender (the team’s)']];

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('nd-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('label[data-for]').forEach(l => { l.htmlFor = uid + l.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const st = {
      predicted: false, paused: false, anim: null,
      k: 3, r: 2, cands: [[1, 2], [2, 3]], mix: [], sel: 0, cutPos: null, cutFrom: null, cutTo: null, cutT: 1, pin: null, searched: null,
      erm: 'bad', m: 60, start: 0, counter: 0, ci: 0, tries: 0, streak: 0, truth: null, run: null, out: null, phase: 'try', done: [], solved: false, seedBase: 29,
    };
    let stage = null, loop = null;
    const line = (el, html, cls) => { const d = document.createElement('div'); d.innerHTML = html; if (cls) d.className = cls; el.append(d); return d; };
    const para = (el, text, cls) => { const p = document.createElement('p'); p.textContent = text; if (cls) p.className = cls; el.append(p); return p; };
    const font = kind => getComputedStyle(document.documentElement).getPropertyValue(kind === 'mono' ? '--font-mono' : '--font-ui').trim();

    const scores = () => M.SCORES[st.r];
    const pairText = p => `${p[0]} or ${p[1]}`;
    const filingText = f => f.join(f.length > 2 ? '' : ' ');
    const colsFor = (n, W) => ((W - 24) / n >= 52 || n <= 8 ? n : 8);
    const stepDur = () => (st.mix.length > 8 ? 0.2 : 0.32);

    function cellBoxes(W) {
      const n = st.mix.length, pad = 12, cols = colsFor(n, W), gap = 8;
      const cw = Math.min(70, (W - 2 * pad - gap * (cols - 1)) / cols), rowsN = Math.ceil(n / cols);
      const total = cols * cw + (cols - 1) * gap, x0 = (W - total) / 2;
      return { cw, ch: 46, gap, cols, rowsN, at: i => ({ x: x0 + (i % cols) * (cw + gap), row: Math.floor(i / cols) }) };
    }
    const exploreHeight = w => { const n = 2 ** st.r; return REG_TOP + 14 + Math.ceil(n / colsFor(n, w)) * 86 + 4; };

    function animTime() { return st.anim ? st.anim.t : Infinity; }
    function stampedUpTo(t) { return t === Infinity ? st.mix.length : Math.floor((t + stepDur() * 0.5) / stepDur()); }
    function shownIndex() {
      if (!st.anim) return st.sel;
      return Math.max(0, Math.min(st.mix.length - 1, stampedUpTo(st.anim.t) - 1));
    }

    function drawExplore(s) {
      const { pen, c, ctx } = s, W = s.w, fs = css('--text-fig');
      const left = 36, right = W - 36, lineY = 78, X = v => left + v * (right - left);
      const t = animTime(), stamped = stampedUpTo(t), shown = st.mix[shownIndex()];
      pen.text('urgency score', left, 18, { align: 'left', color: c.soft, size: fs, font: 'ui' });
      pen.line([[left, lineY], [right, lineY]], c.soft, 1);
      [0, 0.5, 1].forEach(v => { pen.line([[X(v), lineY - 4], [X(v), lineY + 4]], c.soft, 1); pen.text(String(v), X(v), lineY + 40, { color: c.soft, size: fs }); });
      if (st.pin && st.pin.k === st.k && st.pin.cuts) st.pin.cuts.forEach(x => pen.line([[X(x), lineY - 30], [X(x), lineY + 8]], c.input, 1.5, [3, 3]));
      const cutsNow = st.cutPos || [];
      const groups = [];
      cutsNow.forEach((x, j) => { const g = groups.find(q => Math.abs(q.x - x) < 0.004); if (g) g.js.push(j + 1); else groups.push({ x, js: [j + 1] }); });
      groups.forEach(g => {
        pen.line([[X(g.x), lineY - 30], [X(g.x), lineY + 8]], c.ink, 1.5, [4, 3]);
        pen.text(g.js.map(j => `t${SUB[j]}`).join(' '), X(g.x), lineY - 36, { color: c.ink, size: fs });
      });
      const bad = shown && !shown.ok;
      scores().forEach((x, i) => {
        pen.dot(X(x), lineY, 4.5, c.ink);
        pen.text(String(x), X(x), lineY + 22, { color: c.ink, size: fs });
        if (!shown) return;
        const f = shown.filing[i], wx = X(x), wy = lineY - 18;
        ctx.font = `500 ${fs}px ${font('mono')}`;
        pen.rect(wx - 9, wy - fs + 1, 18, fs + 5, c.paper);
        pen.line([[wx - 9, wy - fs + 1], [wx + 9, wy - fs + 1], [wx + 9, wy + 6], [wx - 9, wy + 6], [wx - 9, wy - fs + 1]], bad ? c.accent : c.ink, 1);
        pen.text(String(f), wx, wy + 2, { color: bad ? c.accentInk : c.ink, size: fs, weight: 500 });
      });
      if (bad) pen.text('no cut points file this mixture', right, 18, { align: 'right', color: c.accentInk, size: fs, font: 'ui' });
      const B = cellBoxes(W), top = REG_TOP;
      pen.text('mixtures', 12, top - 2, { align: 'left', color: c.soft, size: fs, font: 'ui' });
      st.mix.forEach((m, i) => {
        const { x, row } = B.at(i), y = top + 14 + row * 86, done = i < stamped;
        const col = !done ? c.rule : m.ok ? c.ink : c.accent;
        if (st.pin && st.pin.r === st.r && st.pin.ok[i]) pen.line([[x - 3, y - 3], [x + B.cw + 3, y - 3], [x + B.cw + 3, y + B.ch + 3], [x - 3, y + B.ch + 3], [x - 3, y - 3]], c.input, 1.5, [3, 3]);
        const sel = !st.anim && i === st.sel;
        pen.line([[x, y], [x + B.cw, y], [x + B.cw, y + B.ch], [x, y + B.ch], [x, y]], col, sel ? 2.5 : 1);
        const cutsW = 5 * st.r, cx0 = x + B.cw / 2 - cutsW / 2 + 2.5;
        m.B.forEach((b, j) => {
          const h = b ? 18 : 9, at = cx0 + j * 5;
          pen.line([[at, y + 24 - h], [at, y + 24]], done ? (m.ok ? c.ink : c.accent) : c.rule, 2);
        });
        pen.line([[x + B.cw / 2 - 8, y + 27], [x + B.cw / 2 + 8, y + 27]], done ? col : c.rule, 1);
        pen.text(filingText(m.filing), x + B.cw / 2, y + 41, { color: done ? (m.ok ? c.ink : c.accentInk) : c.soft, size: fs });
        if (done) { if (m.ok) pen.tick(x + B.cw / 2, y + B.ch + 12, c.ink); else pen.cross(x + B.cw / 2, y + B.ch + 12, c.accent); }
        if (sel) pen.line([[x + B.cw / 2 - 5, y - 9], [x + B.cw / 2, y - 4], [x + B.cw / 2 + 5, y - 9]], c.ink, 1.5);
      });
      if (st.anim && stamped <= st.mix.length) {
        const i = Math.min(st.mix.length - 1, Math.floor(t / stepDur())), phase = (t / stepDur()) % 1;
        const { x, row } = B.at(i), y = top + 14 + row * 86;
        const descent = phase < 0.3 ? ease(phase / 0.3) : phase < 0.5 ? 1 : 1 - ease((phase - 0.5) / 0.3);
        const hw = B.cw * 0.36, hy = y - 16 + descent * 12;
        pen.line([[x + B.cw / 2, top - 2], [x + B.cw / 2, hy]], c.soft, 1);
        pen.line([[x + B.cw / 2 - hw, hy], [x + B.cw / 2 + hw, hy], [x + B.cw / 2 + hw, hy + 5], [x + B.cw / 2 - hw, hy + 5], [x + B.cw / 2 - hw, hy]], c.ink, 1.5);
      }
    }

    function targetCuts(i) {
      const m = st.mix[i];
      return m && m.ok ? M.cuts(m.filing, scores(), st.k) : null;
    }
    function lastOkBefore(n) {
      for (let i = Math.min(n, st.mix.length) - 1; i >= 0; i--) if (st.mix[i].ok) return i;
      return -1;
    }
    function restingSel() {
      const bad = st.mix.findIndex(m => !m.ok);
      if (bad >= 0) return bad;
      const last = lastOkBefore(st.mix.length);
      return last < 0 ? 0 : last;
    }
    function moveCuts(to) {
      if (!to) return;
      if (!st.cutPos || st.cutPos.length !== to.length || st.paused || K.reduced.matches) { st.cutPos = to.slice(); st.cutTo = to.slice(); st.cutT = 1; return; }
      if (st.cutTo && st.cutTo.every((v, j) => v === to[j])) return;
      st.cutFrom = st.cutPos.slice(); st.cutTo = to.slice(); st.cutT = 0;
    }

    function computeExplore(anim = true) {
      st.mix = M.mixtures(st.cands);
      const firstOk = st.mix.findIndex(m => m.ok);
      st.sel = firstOk < 0 ? 0 : firstOk;
      if (anim && !st.paused && !K.reduced.matches) {
        st.anim = { t: 0, end: stepDur() * st.mix.length + 0.2 };
        loop.start();
      } else {
        st.anim = null;
        const last = lastOkBefore(st.mix.length);
        st.sel = restingSel();
        st.cutPos = null; moveCuts(targetCuts(last < 0 ? 0 : last) || M.cuts([...Array(st.r)].map(() => 1), scores(), st.k));
      }
      if (!st.cutPos) moveCuts(M.cuts([...Array(st.r)].map(() => 1), scores(), st.k));
      renderExplore(); stage.redraw();
    }

    function regionText() {
      const lim = st.k - 1, s = M.search(st.r, st.k);
      const many = `${st.r} message${st.r === 1 ? '' : 's'}`;
      if (s.total === 1) return st.r <= lim ? `At the limit: with two folders the only candidate choice is 1 or 2 for every message, and it shatters ${many}.` : `Past the limit: with two folders the only candidate choice is 1 or 2 for every message, and it does not shatter ${many}: a higher score can never get folder 1 while a lower one gets 2.`;
      if (st.r < lim) return `Below the limit: with ${st.k} folders there is room, and ${s.count} of the ${int(s.total)} candidate choices ${s.count === 1 ? 'shatters' : 'shatter'} ${many}.`;
      if (st.r === lim) return `At the limit: exactly ${s.count} of the ${int(s.total)} candidate choices shatters ${many}, the staircase ${s.first.map(pairText).join(', ')}. Any other choice breaks a mixture.`;
      return `Past the limit: none of the ${int(s.total)} candidate choices shatters ${many}. The chain lo${SUB[1]} < hi${SUB[1]} ≤ lo${SUB[2]} < … needs a folder ${st.r + 1}, and there are only ${st.k}.`;
    }

    function renderExplore() {
      const out = $('result'), why = $('why');
      out.replaceChildren(); why.replaceChildren();
      const ok = st.mix.filter(m => m.ok).length, n = st.mix.length, all = ok === n;
      line(out, `${st.k} folders · messages at ${scores().join(', ')} · candidates ${st.cands.map(pairText).join(', ')}`);
      line(out, `Mixtures achieved: <b class="${all ? '' : 'changed'}">${ok} of ${n}</b> · ${all ? 'shattered' : 'not shattered'}`);
      const m = st.mix[st.sel];
      if (m) {
        const map = scores().map((x, i) => `${x} → ${m.filing[i]}`).join(', ');
        if (m.ok) para(why, `Selected mixture ${map}: cut points ${M.cuts(m.filing, scores(), st.k).map((v, j) => `t${SUB[j + 1]} = ${f2(v)}`).join(', ')} file it.`);
        else {
          const i = m.filing.findIndex((v, j) => j > 0 && m.filing[j - 1] > v);
          para(why, `Selected mixture ${map}: impossible. Score ${scores()[i - 1]} would get folder ${m.filing[i - 1]} and the higher score ${scores()[i]} only ${m.filing[i]}, and an urgency level never files a higher score lower.`, 'k-bad');
        }
      }
      if (st.predicted) {
        para(why, regionText());
        if (st.k === 2) para(why, 'Two folders: every candidate pair is 1 or 2, so the mixtures are all the yes/no labellings of the messages. This is lesson 6a’s shattering, and urgency levels with two folders are its thresholds.');
        para(why, `With ${st.k} folders the largest shattered set has ${st.k - 1} message${st.k === 2 ? '' : 's'}${st.k === 5 ? ', the most this lab places' : ''}.`);
      }
      if (st.searched && st.searched.r === st.r && st.searched.k === st.k) para(why, `Search: ${st.searched.count} of ${int(st.searched.total)} candidate choice${st.searched.total === 1 ? '' : 's'} ${st.searched.count === 1 ? 'shatters' : 'shatter'} these ${st.r} messages${st.searched.loaded ? '; the first one that works is now loaded' : ''}.`);
      if (st.pin) para(why, `Pinned, dashed: ${st.pin.text}. Now: ${ok} of ${n} mixtures with ${st.k} folders.`);
      canvas.setAttribute('aria-label', `${st.r} messages on the urgency line with ${st.k} folders, candidates ${st.cands.map(pairText).join(', ')}. ${ok} of ${n} mixtures achieved.`);
    }

    function fixCands() {
      const P = M.pairsOf(st.k).map(p => p.join(','));
      st.cands = Array.from({ length: st.r }, (_, i) => {
        const p = st.cands[i];
        if (p && P.includes(p.join(','))) return p;
        const a = Math.min(i + 1, st.k - 1);
        return [a, a + 1];
      });
    }

    function buildCands() {
      const box = $('cands'); box.replaceChildren();
      scores().forEach((x, i) => {
        const l = document.createElement('label'); l.textContent = `Message at ${x}`;
        const sel = document.createElement('select'); sel.dataset.i = i;
        M.pairsOf(st.k).forEach(p => { const o = document.createElement('option'); o.value = p.join(','); o.textContent = pairText(p); sel.append(o); });
        sel.value = st.cands[i].join(',');
        sel.addEventListener('change', () => { st.cands[i] = sel.value.split(',').map(Number); st.searched = null; computeExplore(); });
        l.append(sel); box.append(l);
      });
    }

    function setupExplore() {
      $('world-note').textContent = 'An urgency level has k − 1 cut points and files a message in 1 plus the number of cut points below its score. Give each message two candidate folders; the lab tries every mixture, one candidate per message, and draws cut points that achieve it. In each cell a tall cut means that message takes its first (lower) candidate and a short cut its second; the digits are the folders. Click a cell, or focus the drawing and use the arrow keys, to see its cut points.';
      $('key').innerHTML = '<span><i class="k-cell"></i>a mixture the class achieves</span><span><i class="k-cell-no"></i>a mixture no urgency level files</span><span><i class="k-tall"></i>first candidate <i class="k-short"></i>second</span><span><i class="k-cut"></i>a cut point</span><span data-k="key-pin" hidden><i class="k-cell-pin"></i>pinned</span>';
      const rs = $('rs');
      [1, 2, 3, 4].forEach(r => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = String(r); b.dataset.v = r;
        b.setAttribute('aria-label', `${r} message${r === 1 ? '' : 's'}`);
        b.addEventListener('click', () => { st.r = r; fixCands(); st.searched = null; buildCands(); sync(); stage.resize(); computeExplore(); });
        rs.append(b);
      });
      const slider = $('in-k');
      slider.addEventListener('input', () => { st.k = Number(slider.value); fixCands(); st.searched = null; buildCands(); sync(); computeExplore(); });
      $('search').addEventListener('click', () => {
        const s = M.search(st.r, st.k), loaded = s.count > 0 && !M.shatters(st.cands);
        if (loaded) { st.cands = s.first.map(p => p.slice()); buildCands(); }
        st.searched = { r: st.r, k: st.k, count: s.count, total: s.total, loaded };
        sync(); computeExplore();
      });
      $('pin').addEventListener('click', () => {
        st.pin = { r: st.r, k: st.k, ok: st.mix.map(m => m.ok), cuts: targetCuts(st.sel), text: `${st.r} messages, ${st.k} folders, candidates ${st.cands.map(pairText).join(', ')}: ${st.mix.filter(m => m.ok).length} of ${st.mix.length} mixtures` };
        sync(); renderExplore(); stage.redraw();
      });
      canvas.tabIndex = 0;
      canvas.addEventListener('keydown', e => {
        if (!st.predicted || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
        e.preventDefault();
        st.anim = null; loop.stop();
        st.sel = (st.sel + (e.key === 'ArrowRight' ? 1 : st.mix.length - 1)) % st.mix.length;
        moveCuts(targetCuts(st.sel)); if (st.cutT < 1) loop.start();
        renderExplore(); stage.redraw();
      });
      canvas.addEventListener('click', e => {
        if (!st.predicted) return;
        const rect = canvas.getBoundingClientRect(), px = e.clientX - rect.left, py = e.clientY - rect.top, B = cellBoxes(stage.w);
        st.mix.forEach((m, i) => {
          const { x, row } = B.at(i), y = 136 + 14 + row * 86;
          if (px >= x - 4 && px <= x + B.cw + 4 && py >= y - 4 && py <= y + B.ch + 18) {
            st.anim = null; loop.stop(); st.sel = i;
            moveCuts(targetCuts(i)); if (st.cutT < 1) loop.start();
            renderExplore(); stage.redraw();
          }
        });
      });
      ['train', 'next', 'another', 'fix-controls', 'win', 'task'].forEach(k => $(k).remove());
      K.ask($('ask'), {
        question: 'Two messages score 0.3 and 0.7, and there are three urgency folders. Each message can be offered one of three candidate pairs, 1 or 2, 1 or 3, 2 or 3, so there are 3 × 3 = 9 ways to choose candidates. For how many of the 9 do urgency levels achieve all four mixtures?',
        options: [['1', 'Exactly 1'], ['2', '2'], ['4', '4'], ['9', 'All 9: two messages are within the class’s reach']],
        right: '1',
        hints: {
          9: 'Shattering asks for one good choice of candidates, not every choice. Offer 0.7 the pair 1 or 3: which mixture can no urgency level produce?',
          4: 'Call each pair’s folders lower and upper. Every mixture must keep the folders from going down as the score goes up, so 0.3’s upper candidate can be at most 0.7’s lower one. How many choices pass that?',
          2: 'Every mixture must keep the folders from going down, so 0.3’s upper candidate can be at most 0.7’s lower one, and 0.7 still needs a folder above its lower one. Which folder is left for 0.3’s upper candidate?',
        },
        explain: 'Every mixture has to keep the folders from going down as the score goes up, so 0.3’s upper candidate is at most 0.7’s lower one: 1 ≤ lo₁ < hi₁ ≤ lo₂ < hi₂ ≤ 3 leaves only 1 or 2 for 0.3 and 2 or 3 for 0.7. Each of the other 8 choices breaks at least one mixture. Press “Search every choice” to see it, then move k and the number of messages.',
        onSolved: () => { st.predicted = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' })); sync(); renderExplore(); },
        focusAfter: () => $('search'),
      });
      buildCands(); sync(); computeExplore(false);
    }

    function sync() {
      if (explore) {
        const lock = !st.predicted;
        host.querySelectorAll('[data-k="explore-controls"] button, [data-k="explore-controls"] input, [data-k="explore-controls"] select').forEach(el => { el.disabled = lock; });
        ['search', 'pin'].forEach(k => { $(k).disabled = lock; });
        $('rs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.v) === st.r)));
        $('out-k').textContent = String(st.k); $('in-k').value = String(st.k);
        $('key-pin').hidden = !st.pin;
      } else syncFix();
      $('pause').setAttribute('aria-pressed', String(st.paused));
    }

    const caseNow = () => { const [eps, delta] = M.CASES[(st.start + st.ci) % M.CASES.length]; return { eps, delta }; };
    const gridOf = W => {
      const pad = 12, pitch = W < 560 ? 9.5 : 12, cols = Math.floor((W - 2 * pad) / pitch), rows = Math.ceil((M.N - 1) / cols);
      return { pad, pitch, cols, rows, x0: (W - cols * pitch) / 2 + pitch / 2, y0: 78 };
    };
    const fixHeight = w => { const g = gridOf(w); return g.y0 + g.rows * g.pitch + 16; };

    function drawFix(s) {
      const { pen, c } = s, W = s.w, fs = css('--text-fig'), g = gridOf(W), run = st.run, out = st.out;
      const t = animTime(), drawDur = run ? Math.min(2.4, run.draws.length * 0.025) : 0;
      const shown = !run ? 0 : t === Infinity ? run.draws.length : Math.min(run.draws.length, Math.floor(t / drawDur * run.draws.length));
      const revealed = run && t >= drawDur, sweep = t === Infinity ? 1 : clamp((t - drawDur) / 0.6);
      const seen = new Set(run ? run.draws.slice(0, shown) : []);
      const staffHits = run ? run.draws.slice(0, shown).filter(x => x === 0).length : 0;
      const pos = x => { const i = x - 1; return [g.x0 + (i % g.cols) * g.pitch, g.y0 + Math.floor(i / g.cols) * g.pitch]; };
      const rad = g.pitch * 0.3;
      const status = x => {
        const inA = revealed && st.truth.group.has(x), inF = revealed && out.folder.has(x);
        const wrong = revealed && (out.kind === 'named' ? false : inA || (out.kind === 'unseen' && inF));
        return { inA, wrong, seen: seen.has(x) };
      };
      const sx = 24, sy = 30, s0 = status(0);
      if (s0.seen) pen.dot(sx, sy, 16, s0.wrong ? c.accent : c.ink); else pen.ring(sx, sy, 16, c.soft, 1.5);
      const hits = run ? `labelled ${staffHits} time${staffHits === 1 ? '' : 's'}` : '';
      if (W < 560) {
        pen.text('all-staff sender, 90% of the mail', sx + 26, sy - 3, { align: 'left', color: c.ink, size: fs, font: 'ui' });
        if (hits) pen.text(hits, sx + 26, sy + 13, { align: 'left', color: c.soft, size: fs, font: 'ui' });
      } else pen.text(`all-staff sender, 90% of the mail${hits ? ` · ${hits}` : ''}`, sx + 26, sy + 4, { align: 'left', color: c.ink, size: fs, font: 'ui' });
      pen.text('999 other senders, about 0.01% of the mail each', g.pad, g.y0 - 12, { align: 'left', color: c.soft, size: fs, font: 'ui' });
      for (let x = 1; x < M.N; x++) {
        const [px, py] = pos(x), st0 = status(x);
        const order = ((x - 1) % g.cols) / g.cols, swept = sweep >= order;
        const col = st0.wrong && swept ? c.accent : st0.seen ? c.ink : null;
        if (st0.inA) {
          if (col) pen.rect(px - rad, py - rad, rad * 2, rad * 2, col);
          else pen.line([[px - rad, py - rad], [px + rad, py - rad], [px + rad, py + rad], [px - rad, py + rad], [px - rad, py - rad]], c.ink, 1);
        } else if (col) pen.dot(px, py, rad, col);
        else pen.ring(px, py, rad * 0.8, c.soft, 1);
      }
      if (run && shown < run.draws.length && shown > 0) {
        const x = run.draws[shown - 1], [px, py] = x === 0 ? [sx, sy] : pos(x), r0 = x === 0 ? 20 : rad + 4;
        pen.line([[px - r0, py - r0], [px + r0, py - r0], [px + r0, py + r0], [px - r0, py + r0], [px - r0, py - r0]], c.ink, 1.5);
      }
    }

    function setupFix() {
      ['search', 'pin', 'jump', 'explore-controls'].forEach(k => $(k).remove());
      $('fix-controls').hidden = false; $('task').hidden = false; $('train').hidden = false;
      $('world-note').textContent = 'The world: 1,000 senders. The all-staff sender sends 90% of the mail and each of the other 999 about 0.01%. Each case hides a true rule, either everything in the inbox or one user’s group A, shown after you train. A case passes when a proof in this lesson certifies your ERM at the case’s ε and δ with the fewest labels that proof allows (or up to 3 more), within the budget of 120. Three tries a case; three certified cases in a row fix the bug.';
      $('key').innerHTML = '<span><i class="k-seen"></i>a sender seen in training</span><span><i class="k-unseen"></i>unseen, its mail stays in the inbox</span><span><i class="k-hidden"></i>misfiled: hidden folder or wrong folder</span><span><i class="k-group-mark"></i>a sender in group A, once revealed</span>';
      const erms = $('erms');
      ERMS.forEach(([v, label]) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.dataset.v = v;
        b.addEventListener('click', () => { st.erm = v; syncFix(); });
        erms.append(b);
      });
      const slider = $('in-m');
      const setM = v => { st.m = clamp(Math.round(v), M.MIN_M, M.BUDGET); syncFix(); };
      slider.addEventListener('input', () => setM(Number(slider.value)));
      $('m-down').addEventListener('click', () => setM(st.m - 1));
      $('m-up').addEventListener('click', () => setM(st.m + 1));
      $('train').addEventListener('click', doTrain);
      $('next').addEventListener('click', () => { st.ci += 1; $('ask').hidden = true; newCase(); $('train').focus(); });
      $('another').addEventListener('click', () => {
        st.start = (st.start + st.ci + 1) % M.CASES.length; st.ci = 0; st.streak = 0; st.done = []; st.solved = false;
        $('win').hidden = true; $('another').hidden = true; newCase(); $('train').focus();
      });
      newCase();
      K.ask($('ask'), {
        question: 'Right now no user has made a folder, so every label says inbox. Suppose your users spend the whole budget, 120 labels, on the team’s ERM, the one that folders every sender it has not seen. Over every possible training sequence of 120 labels, what is the smallest true risk it can end with?',
        options: [['0', '0: 120 labels is twice what the good ERM needs'], ['5', '5%, the tolerance ε'], ['8.8', '8.8%'], ['9.9', '9.9%, the same as at 60 labels']],
        right: '8.8',
        hints: {
          0: 'Every unseen sender’s mail goes to the hidden folder. At the very most, how many of the 999 light senders can 120 labels show?',
          5: 'ε is what the good ERM promises. This ERM misfiles the mail of every unseen sender; count the unseen ones in the best case.',
          9.9: '9.9% was one run at 60 labels, with only 9 senders seen. The question asks for the best any sequence of 120 labels can do.',
        },
        explain: '120 labels show at most 120 of the 999 light senders, so at least 879 stay unseen, each with 0.1/999 of the mail: 879 × 0.1/999 = 0.0880, the bad-ERM claim’s floor at m = 120. A typical run sees about a dozen light senders and misfiles about 9.9%. Now find a setting that a proof certifies.',
        onSolved: () => { st.predicted = true; syncFix(); },
        focusAfter: () => $('erms').querySelector('button'),
      });
      syncFix();
    }

    function newCase() {
      const { eps } = caseNow();
      st.truth = M.truthFor(st.counter, eps, st.seedBase + st.counter);
      st.counter += 1; st.tries = 0; st.run = null; st.out = null; st.phase = 'try';
      st.erm = 'bad'; st.m = 60;
      $('result').replaceChildren(); $('why').replaceChildren(); $('next').hidden = true;
      syncFix(); stage.redraw();
    }

    function syncFix() {
      const { eps, delta } = caseNow(), open = st.predicted && st.phase === 'try' && !st.solved;
      $('task-text').textContent = `Case ${st.counter}: hit ε = ${eps} and δ = ${delta} with at most 120 labels. Tries left: ${TRIES - st.tries}. For comparison, the every-ERM certificate (Natarajan’s count, d = 1) needs ${int(M.everyErm(eps, delta))} labels here.`;
      $('streak').textContent = `Cases certified in a row: ${Math.min(st.streak, IN_ROW)} of ${IN_ROW}`;
      $('erms').querySelectorAll('button').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.v === st.erm)); b.disabled = !open; });
      $('in-m').value = String(st.m); $('out-m').textContent = String(st.m);
      ['in-m', 'm-down', 'm-up'].forEach(k => { $(k).disabled = !open; });
      $('train').disabled = !open;
    }

    function doTrain() {
      const { eps, delta } = caseNow(), seed = st.seedBase * 1009 + st.counter * 101 + st.tries;
      const run = M.train(st.m, st.truth, seed), out = M.outcome(st.erm, run, st.truth), j = M.judge(eps, delta, st.erm, st.m);
      st.run = run; st.out = out; st.tries += 1;
      const outEl = $('result'), why = $('why');
      outEl.replaceChildren(); why.replaceChildren();
      const name = ERMS.find(([v]) => v === st.erm)[1].replace(' (the team’s)', '');
      const pass = j.verdict === 'fewest';
      line(outEl, `Try ${st.tries} of ${TRIES}: ${name}, m = ${st.m} labels from ${run.seen.size} sender${run.seen.size === 1 ? '' : 's'}, ${run.named ? 'one or more labelled with group A’s name' : 'all labelled inbox'}. Training error 0.`);
      line(outEl, `True risk this run: <b class="${out.risk > eps ? 'changed' : ''}">${pct2(out.risk)}</b> of the mail misfiled.`);
      line(outEl, `Hidden truth: ${st.truth.share ? `group A, ${int(st.truth.group.size)} senders with ${pct2(st.truth.share)} of the mail` : 'everything in the inbox'}.`);
      const b = M.bound(eps, st.m), ok = M.certified(eps, delta, st.m);
      if (st.erm === 'good') line(outEl, `Good-ERM claim: e<sup>−εm</sup> = e<sup>−${f2(eps * st.m)}</sup> = <b class="${pass ? 'k-pass' : ok ? '' : 'changed'}">${f4(b)}</b> ${ok ? '≤' : '>'} δ = ${delta}`);
      else line(outEl, `Certificate: <b class="changed">none</b> within the budget. Only the every-ERM certificate covers this ERM, at ${int(M.everyErm(eps, delta))} labels.`);
      const notes = [];
      if (j.verdict === 'fewest') {
        st.streak += 1; st.phase = 'passed';
        st.done.push({ eps, delta, m: st.m, b });
        para(why, `Certified with the fewest labels the good-ERM claim allows: with probability at least ${1 - delta} over the labels, the true risk is at most ε = ${eps}, whatever group the truth hides. This case passes.`);
      } else {
        if (j.verdict === 'wasteful') notes.push(`Certified, but the users asked for the fewest labels the good-ERM claim certifies, or up to 3 more, and each label costs one of them a minute. ${st.m} labels is not that.`);
        if (j.verdict === 'short') {
          notes.push(`Not certified: at m = ${st.m} the claim bounds the chance of a bad run only by ${f4(b)}, the bound above, and that is more than δ = ${delta}.`);
          if (out.risk <= eps) notes.push('This run happens to be within ε, but that is luck: the proof does not cover it.');
        }
        if (j.verdict === 'uncovered') {
          if (out.risk > eps) notes.push(`Zero training errors, ${pct2(out.risk)} of the mail misfiled: this ERM folders every sender it has not seen.`);
          else notes.push('This run came out fine only because a message from group A was labelled. On a sample where every label says inbox, this ERM hides every unseen sender.');
          notes.push(`No proof certifies it below ${int(M.everyErm(eps, delta))} labels, and the budget is 120.`);
        }
        const ul = document.createElement('ul');
        notes.forEach(t => { const li = document.createElement('li'); li.textContent = t; li.className = 'k-bad'; ul.append(li); });
        why.append(ul);
        if (st.tries >= TRIES) { st.phase = 'lost'; st.streak = 0; para(why, 'That was this case’s last try, so the streak starts again with the next case.'); }
      }
      canvas.setAttribute('aria-label', `${run.draws.length} labels from ${run.seen.size} senders. ${out.kind === 'unseen' ? `${int(out.folder.size)} unseen senders put in the hidden folder.` : 'Unseen senders stay in the inbox.'} True risk ${pct2(out.risk)}.`);
      if (pass && st.streak >= IN_ROW) win();
      else if (st.phase !== 'try') { $('next').hidden = false; $('next').focus(); }
      syncFix();
      animate(Math.min(2.4, run.draws.length * 0.025) + 0.7);
    }

    function win() {
      st.solved = true;
      document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      const box = $('win'); box.hidden = false;
      $('win-text').textContent = `${st.done.slice(-IN_ROW).map(d => `ε = ${d.eps}, δ = ${d.delta}: the good ERM with ${d.m} labels, chance of a bad run at most ${f4(d.b)}`).join('. ')}. Each budget is within 3 labels of the fewest the good-ERM claim certifies, far under the every-ERM certificate’s tens of thousands.`;
      $('win-story').textContent = 'Users get their auto-folders back. Mail from a sender nobody has labelled stays in the inbox, and the launch review gets a label budget with a proof behind it.';
      const el = $('win-now'), from = 9.92;
      if (K.reduced.matches || st.paused) el.textContent = `${from.toFixed(2)}% → 0%`;
      else {
        let t0 = null;
        const step = now => { t0 = t0 || now; const u = clamp((now - t0) / 1400); el.textContent = `${(from * (1 - ease(u))).toFixed(2)}%`; if (u < 1) requestAnimationFrame(step); else el.textContent = `${from.toFixed(2)}% → 0%`; };
        requestAnimationFrame(step);
      }
      $('another').hidden = false; $('next').hidden = true;
      box.setAttribute('tabindex', '-1'); box.focus();
    }

    stage = K.stage(canvas, s => (explore ? drawExplore(s) : drawFix(s)), { height: w => (explore ? exploreHeight(w) : fixHeight(w)) });
    loop = K.loop(host, dt => {
      let busy = false;
      if (st.anim) {
        st.anim.t += dt;
        if (explore) {
          const n = stampedUpTo(st.anim.t), last = lastOkBefore(n);
          if (last >= 0) moveCuts(targetCuts(last));
        }
        if (st.anim.t >= st.anim.end) {
          st.anim = null;
          if (explore) { const last = lastOkBefore(st.mix.length); moveCuts(targetCuts(last < 0 ? 0 : last)); st.sel = restingSel(); renderExplore(); }
        } else busy = true;
      }
      if (explore && st.cutT < 1) {
        st.cutT = Math.min(1, st.cutT + dt / 0.25);
        st.cutPos = st.cutFrom.map((v, j) => v + (st.cutTo[j] - v) * ease(st.cutT));
        busy = busy || st.cutT < 1;
      }
      if (!busy) loop.stop();
      stage.redraw();
    });
    function animate(end) {
      if (st.paused || K.reduced.matches) { st.anim = null; stage.redraw(); return; }
      st.anim = { t: 0, end }; loop.start(); stage.redraw();
    }
    $('pause').addEventListener('click', () => {
      st.paused = !st.paused;
      if (st.paused) {
        st.anim = null; loop.stop();
        if (explore) { const last = lastOkBefore(st.mix.length); st.sel = restingSel(); st.cutPos = null; moveCuts(targetCuts(last < 0 ? 0 : last) || M.cuts([...Array(st.r)].map(() => 1), scores(), st.k)); renderExplore(); }
      }
      sync(); stage.redraw();
    });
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
