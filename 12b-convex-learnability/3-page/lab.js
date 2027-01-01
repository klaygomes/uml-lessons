(() => {
  const K = window.Kit, DATA = window.LAB_DATA;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const M = K.MINUS;
  const f = (v, d = 3) => K.fmt(v, d);
  const num = n => Math.round(n).toLocaleString('en-US');
  const R = DATA.R, GRID = DATA.grid, CASES = DATA.cases;
  const MS = [10, 100, 1000, 10000], DEC = 100, YMAX = 1.5, WIDE = 4e6;
  const LOSS = { hinge: 'hinge', logistic2: 'base-2 logistic', square: 'square surrogate' };
  const fe = v => (v >= 100 ? Math.round(v).toLocaleString('en-US') : f(v, 3));
  const fw = w => (Math.abs(w) >= 100 ? (w < 0 ? M : '') + num(Math.abs(w)) : f(w, Math.abs(w) >= 1 || w === 0 ? 2 : 4));

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function riskOf(w, noise, loss) {
    let s = 0;
    DATA.types.forEach(([x, y]) => {
      const z = y * (w[0] * x[0] + w[1] * x[1] + w[2] * x[2]);
      s += ((1 - noise) * loss(z) + noise * loss(-z)) / 8;
    });
    return s;
  }
  const zeroOne = z => (z <= 0 ? 1 : 0);
  const slope = { hinge: z => (z < 1 ? -1 : 0), logistic2: z => -1 / ((1 + Math.exp(z)) * Math.log(2)), square: z => -2 * (1 - z) };

  function sgd(cs, loss, B, m, seed) {
    const g = rng(seed), eta = B / (rhoOf(loss, B) * Math.sqrt(m));
    const w = [0, 0, 0], tot = [0, 0, 0];
    for (let t = 0; t < m; t++) {
      for (let j = 0; j < 3; j++) tot[j] += w[j];
      const [x, y0] = DATA.types[Math.min(7, Math.floor(g() * 8))], y = g() < cs.noise ? -y0 : y0;
      const d = slope[loss](y * (w[0] * x[0] + w[1] * x[1] + w[2] * x[2]));
      for (let j = 0; j < 3; j++) w[j] -= eta * d * y * x[j];
    }
    const wbar = tot.map(v => v / m);
    return { w: wbar, risk: riskOf(wbar, cs.noise, zeroOne) };
  }

  const muOf = m => Math.log(100 / 99) / (2 * m);
  function world(m) {
    const mu = muOf(m), v1 = -mu * (1 - mu) / (1 + mu - mu * mu);
    const L1 = v => v * v / mu + (1 - mu) * (v + 1) ** 2, base = L1(v1);
    const e1 = w => L1(w * mu) - base, e2 = w => (w * mu + 1) ** 2;
    let lo = -0.5, hi = v1;
    for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (L1(mid) - base > (mid + 1) ** 2) lo = mid; else hi = mid; }
    const vs = (lo + hi) / 2;
    return { m, mu, e1, e2, ws: vs / mu, best: (vs + 1) ** 2 };
  }
  const WORLDS = MS.map(world);

  const kOfAbs = a => 1 + (Math.log10(a) + 1) * DEC;
  const KMIN = -Math.ceil(kOfAbs(WIDE)), KMAX = Math.ceil(kOfAbs(1));
  function wAt(k) {
    const a = Math.abs(k), s = Math.sign(k);
    const w = a < 1 ? s * a * 0.1 : s * 10 ** (-1 + (a - 1) / DEC);
    return Math.max(-WIDE, Math.min(1, w));
  }
  const kOf = w => (Math.abs(w) < 0.1 ? w / 0.1 : Math.sign(w) * kOfAbs(Math.abs(w)));

  const floorOf = (cs, loss, i) => DATA.floors[String(cs.noise)][loss][i];
  const rhoOf = (loss, B) => (loss === 'hinge' ? R : loss === 'logistic2' ? R / Math.log(2) : 2 * R * (1 + R * B));
  const need = (fl, rho, B, t) => (fl >= t ? Infinity : Math.ceil((rho * B / (t - fl)) ** 2));
  const ease = u => 1 - (1 - Math.max(0, Math.min(1, u))) ** 3;

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('cl-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    host.querySelectorAll(explore ? '[data-k="fix-controls"], [data-k="fix-entry"]' : '[data-k="explore-controls"], [data-k="more"], [data-k="jump"]').forEach(el => el.remove());
    const show = K.hold(host);
    const st = explore
      ? { predicted: false, moved: false, mi: 1, w: -1, low: {} }
      : { predicted: false, seq: 0, loss: 'hinge', Bi: 29, labels: '', cert: null, written: 0, bad: false, u: 1 };
    let stage = null;
    const W = () => WORLDS[st.mi];

    function plate(s, text, x, y, align, color) {
      const { pen, c, ctx } = s, fig = size('--text-fig');
      pen.text('', 0, 0, { size: fig, weight: 600 });
      const tw = ctx.measureText(text).width;
      const l = Math.max(2, Math.min(s.w - tw - 2, align === 'right' ? x - tw : align === 'center' ? x - tw / 2 : x));
      pen.rect(l - 3, y - fig, tw + 6, fig + 5, c.paper, 0.92);
      pen.text(text, l, y, { align: 'left', color, size: fig, weight: 600 });
    }

    function drawExplore(s) {
      const { pen, c, w, h } = s, fig = size('--text-fig'), wd = W();
      const box = { x: 36, y: 58, w: w - 48, h: h - 58 - 40 };
      const lo = kOf(-WIDE), hi = kOf(1);
      const X = v => box.x + box.w * (kOf(v) - lo) / (hi - lo);
      const Y = v => box.y + box.h * (1 - Math.min(v, YMAX) / YMAX);
      [0, 0.5, 1, 1.5].forEach(v => {
        pen.line([[box.x, Y(v)], [box.x + box.w, Y(v)]], c.rule, 1, v ? [3, 4] : []);
        pen.text(f(v, 1), box.x - 6, Y(v) + 4, { align: 'right', color: c.soft, size: fig });
      });
      const curve = (fn, color, width, dash) => {
        let run = [];
        for (let i = 0; i <= 400; i++) {
          const v = wAt(lo + (hi - lo) * i / 400), e = fn(v);
          if (e <= YMAX) run.push([box.x + box.w * i / 400, Y(e)]);
          else { if (run.length) { pen.line(run, color, width, dash); run = []; } }
        }
        if (run.length) pen.line(run, color, width, dash);
      };
      curve(wd.e1, c.ink, 2.5, []);
      curve(wd.e2, c.soft, 2.5, [7, 4]);
      pen.line([[box.x + box.w * 0, box.y - 44], [box.x + 22, box.y - 44]], c.ink, 2.5);
      pen.text('world 1’s charge', box.x + 28, box.y - 40, { align: 'left', color: c.ink, size: fig });
      pen.line([[box.x, box.y - 27], [box.x + 22, box.y - 27]], c.soft, 2.5, [7, 4]);
      pen.text('world 2’s charge', box.x + 28, box.y - 23, { align: 'left', color: c.soft, size: fig });
      [[-1e6, '−1M'], [-1e4, '−10k'], [-100, '−100'], [-1, '−1'], [0, '0']].forEach(([v, label]) => {
        pen.line([[X(v), box.y + box.h], [X(v), box.y + box.h + 4]], c.soft, 1);
        pen.text(label, X(v), box.y + box.h + 17, { color: c.soft, size: fig });
      });
      pen.text('ŵ · each tick left: 100× bigger', box.x + box.w / 2, box.y + box.h + 34, { color: c.soft, size: fig });
      const e1 = wd.e1(st.w), e2 = wd.e2(st.w), one = e1 >= e2, e = one ? e1 : e2, x = X(st.w);
      pen.line([[x, box.y - 4], [x, box.y + box.h]], c.input, 2);
      pen.dot(x, Y(e), 6, c.accent);
      plate(s, e > YMAX ? `${fe(e)}, off the chart` : fe(e), x > box.x + box.w * 0.6 ? x - 9 : x + 9, Math.max(box.y + 2, Y(e) - 9), x > box.x + box.w * 0.6 ? 'right' : 'left', c.accentInk);
    }

    function drawFix(s) {
      const { pen, c, w } = s, fig = size('--text-fig'), cs = CASES[st.seq % CASES.length];
      const box = { x: 12, y: 40, w: w - 24, h: 44 }, XM = 0.6;
      const X = v => box.x + box.w * Math.min(v, XM) / XM;
      const B = GRID[st.Bi], fl = floorOf(cs, st.loss, st.Bi), cert = st.cert;
      pen.rect(box.x, box.y, box.w, box.h, c.rule, 0.25);
      pen.rect(box.x, box.y, X(fl) - box.x, box.h, c.soft, 0.75);
      let end = fl;
      if (cert) {
        const est = cert.est * ease(st.u);
        end = fl + est;
        pen.rect(X(fl), box.y, X(end) - X(fl), box.h, cert.kind === 'pass' ? c.ok : c.ink, 1);
      }
      const t = X(cs.target);
      if (end > cs.target) pen.rect(t, box.y + box.h + 2, X(end) - t, 5, c.accent, 1);
      pen.line([[t, box.y - 12], [t, box.y + box.h + 10]], c.ink, 2, [5, 3]);
      plate(s, `target ${f(cs.target, 2)}`, t, box.y - 18, 'center', c.ink);
      [0, 0.2, 0.4, 0.6].forEach((v, i) => pen.text(f(v, 1), X(v), box.y + box.h + 24, { align: i === 0 ? 'left' : i === 3 ? 'right' : 'center', color: c.soft, size: fig }));
      const key = [[c.soft, `floor ${f(fl, 4)}`], [cert && cert.kind === 'pass' ? c.ok : c.ink, cert ? `ρB/√m ${f(cert.est, 4)}` : 'ρB/√m: not written yet']];
      key.forEach(([col, label], i) => {
        const y = box.y + box.h + 46 + i * 19;
        pen.rect(box.x, y - 10, 14, 12, col, i === 0 ? 0.75 : cert ? 1 : 0.25);
        pen.text(label, box.x + 20, y, { align: 'left', color: c.ink, size: fig });
      });
      if (end > XM) plate(s, 'past the chart', box.x + box.w, box.y + box.h / 2 + 4, 'right', c.accentInk);
    }

    function start() {
      if (stage) return;
      stage = K.stage(canvas, s => (explore ? drawExplore(s) : drawFix(s)), { height: () => (explore ? 280 : 172) });
    }
    const loop = K.loop(host, dt => {
      st.u = Math.min(1, st.u + dt / 1.1);
      stage.redraw();
      if (st.u >= 1) { loop.stop(); render(); }
    });
    function animate() {
      if (K.reduced.matches) { st.u = 1; return; }
      st.u = 0; loop.start();
      clearTimeout(st.safety);
      st.safety = setTimeout(() => { if (st.u < 1) { st.u = 1; loop.stop(); render(); } }, 1800);
    }

    function exploreWhy() {
      const wd = W(), e1 = wd.e1(st.w), e2 = wd.e2(st.w), e = Math.max(e1, e2);
      const head = st.mi === 1 ? '' : `With ${num(wd.m)} labels the adversary changes how rare the rare message is, and the lowest charge any ŵ gets is ${fe(wd.best)}; with 100 labels it’s ${fe(WORLDS[1].best)}. `;
      if (!st.moved && st.mi === 1) return 'You start at ŵ = −1, what world 1 likes best. World 2 charges you about 1 for it, and you want to stay within 0.01. Move the slider.';
      let tail;
      if (Math.round(kOf(st.w)) === Math.round(kOf(wd.ws))) tail = `This is about as low as it gets: world 1 charges ${fe(e1)}, world 2 charges ${fe(e2)}. The very lowest is ${fe(wd.best)}, and you wanted 0.01.`;
      else if (st.w > 0) tail = `World 1 hardly minds a small positive answer. World 2 does: it charges ${fe(e2)}.`;
      else if (e2 >= e1) tail = `World 2 charges more: it wants ŵ near ${fw(-1 / wd.mu)}, and you’re far from there.`;
      else tail = e2 < 0.01 ? `World 2 is delighted, and world 1 charges ${fe(e1)}. The adversary picks world 1.` : `World 1 charges more: the rare message costs ŵ², and a large weight makes it expensive.`;
      return head + tail;
    }

    function exploreRender() {
      const wd = W();
      $('w').min = String(KMIN); $('w').max = String(KMAX); $('w').value = String(Math.round(kOf(st.w)));
      $('w-out').textContent = fw(st.w);
      $('w').setAttribute('aria-valuetext', `ŵ = ${fw(st.w)}`);
      host.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.m) === st.mi)));
      const e1 = wd.e1(st.w), e2 = wd.e2(st.w), one = e1 >= e2;
      const d1 = document.createElement('div'); d1.textContent = `${num(wd.m)} labels · world 1 charges ${fe(e1)} · world 2 charges ${fe(e2)}`;
      const d2 = document.createElement('div'), span = document.createElement('span');
      span.className = 'changed'; span.textContent = `world ${one ? 1 : 2}: ${fe(one ? e1 : e2)}`;
      d2.append('the adversary picks ', span);
      $('result').replaceChildren(d1, d2);
      $('why').textContent = exploreWhy();
      canvas.setAttribute('aria-label', `Two curves, the charge of each world for every answer, with ${num(wd.m)} labels. At your answer ${fw(st.w)}, world 1 charges ${fe(e1)} and world 2 charges ${fe(e2)}.`);
    }

    function judge(cs, m) {
      const B = GRID[st.Bi], fl = floorOf(cs, st.loss, st.Bi), rho = rhoOf(st.loss, B);
      const est = rho * B / Math.sqrt(m), bound = fl + est, n = need(fl, rho, B, cs.target);
      const base = { loss: st.loss, Bi: st.Bi, B, m, fl, rho, est, bound, n };
      if (m > cs.budget) return { ...base, kind: 'budget' };
      if (fl >= cs.target) return { ...base, kind: 'floor' };
      if (bound > cs.target + 1e-12) {
        if (n > cs.budget) {
          const all = GRID.map((b, i) => need(floorOf(cs, st.loss, i), rhoOf(st.loss, b), b, cs.target));
          const best = Math.min(...all), bi = all.indexOf(best);
          if (best > cs.budget) return { ...base, kind: 'none', best };
          return { ...base, kind: st.Bi > bi ? 'large' : 'small' };
        }
        return { ...base, kind: 'few' };
      }
      if (m > Math.floor(n * 1.02)) return { ...base, kind: 'waste' };
      return { ...base, kind: 'pass' };
    }

    const parseN = v => { const t = String(v).trim().replace(/[.,\s](?=\d{3}(?!\d))/g, ''); return /^\d+$/.test(t) ? Number(t) : NaN; };

    function certify() {
      const cs = CASES[st.seq % CASES.length], m = parseN(st.labels);
      if (!(m >= 1)) { st.bad = true; st.cert = null; render(); return; }
      const v = judge(cs, m);
      st.written++;
      v.count = st.written;
      if (v.kind === 'pass') {
        v.sim = sgd(cs, v.loss, v.B, m, 7919 * (st.seq + 1) + 31);
        document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      }
      st.bad = false; st.cert = v;
      animate();
      render();
    }

    function fixWhy() {
      const cs = CASES[st.seq % CASES.length], v = st.cert;
      if (st.bad) return `Type a whole number of labels, at least 1. The budget is ${num(cs.budget)}.`;
      if (!v) return 'The gray part of the bar is your floor. Pick a surrogate and B, work out how many labels bring floor + ρB/√m down to the target, and write the certificate. Operations pays only for a certificate that holds, with at most 2% more labels than the fewest that would make it hold.';
      if (st.u < 1) return '';
      const room = cs.target - v.fl;
      const fb = x => f(x, f(x, 4) === f(cs.target, 4) ? 5 : 4);
      if (v.kind === 'none') return `Not signed. With this loss no ball on the slider fits the budget: ${Number.isFinite(v.best) ? `even the best one needs ${num(v.best)} labels` : 'every floor is at or above the target'}.`;
      if (v.kind === 'budget') return `Not signed. The budget is ${num(cs.budget)} labels, and you asked for ${num(v.m)}.`;
      if (v.kind === 'floor') return `Not signed, and no number of labels would help: even the best weights in your ball have ${LOSS[v.loss]} risk ${f(v.fl, 4)}, at or above the target ${f(cs.target, 2)}.`;
      if (v.kind === 'large') return `Not signed. Your ball is too large for the budget: even with all ${num(cs.budget)} labels, ρB/√m is ${f(v.rho * v.B / Math.sqrt(cs.budget), 4)}, more than the ${f(room, 4)} of room your floor leaves.`;
      if (v.kind === 'small') return `Not signed. Your ball is too small: its floor leaves only ${f(room, 4)} of room, and even all ${num(cs.budget)} labels leave ρB/√m = ${f(v.rho * v.B / Math.sqrt(cs.budget), 4)}.`;
      if (v.kind === 'few') return `Not signed: ${fb(v.bound)} is ${v.bound - cs.target < 0.0001 ? 'just ' : ''}above the target. With ${num(v.m)} ${v.m === 1 ? 'label' : 'labels'} ρB/√m is ${f(v.est, 4)}, more than the ${f(room, 4)} of room. This ball can make it within the budget, with more labels.`;
      if (v.kind === 'waste') return `It holds, ${f(v.bound, 4)} ≤ ${f(cs.target, 2)}, but you’re overpaying: ρB/√m is ${f(v.est, 4)}, well inside the ${f(room, 4)} of room. Operations buys at most 2% above the fewest.`;
      return `Signed: ${f(v.fl, 4)} + ${f(v.est, 4)} = ${fb(v.bound)} ≤ ${f(cs.target, 2)}. Then stochastic gradient descent on ${num(v.m)} fresh labels (step B/(ρ√m), averaged) trained a filter whose real 0-1 risk is ${f(v.sim.risk, 3)}. The bound is loose, and it held.`;
    }

    function fixRender() {
      const cs = CASES[st.seq % CASES.length], v = st.cert, done = Boolean(v && v.kind === 'pass');
      const B = GRID[st.Bi], fl = floorOf(cs, st.loss, st.Bi), rho = rhoOf(st.loss, B);
      $('task').textContent = `Week ${st.seq + 1}: users flip ${Math.round(cs.noise * 100)}% of labels. Operations wants a certificate of at most ${f(cs.target, 2)}, with at most ${num(cs.budget)} labels.`;
      host.querySelectorAll('[data-loss]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.loss === st.loss)); b.disabled = done; });
      $('B').value = String(st.Bi + 1); $('B-out').textContent = f(B, 1); $('B').disabled = done;
      $('B').setAttribute('aria-valuetext', `B = ${f(B, 1)}, floor ${f(fl, 4)}`);
      const el = $('labels'); if (el.value !== st.labels) el.value = st.labels; el.disabled = done; el.setAttribute('aria-invalid', String(st.bad));
      $('certify').disabled = done;
      $('live').textContent = `floor = ${f(fl, 4)}   ρ = ${f(rho, 3)}   B = ${f(B, 1)}`;
      $('advance').hidden = !done;
      $('reset').disabled = done;
      const lines = [];
      if (v && st.u >= 1) {
        const d = document.createElement('div'); d.textContent = `floor ${f(v.fl, 4)} + ρB/√m ${f(v.est, 4)} = ${f(v.bound, f(v.bound, 4) === f(cs.target, 4) ? 5 : 4)} · target ${f(cs.target, 2)}`;
        lines.push(d);
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = fixWhy();
      $('win').hidden = !(done && st.u >= 1);
      if (done && st.u >= 1) {
        $('win-line').textContent = `Week ${st.seq + 1} signed with the ${LOSS[v.loss]}, B = ${f(v.B, 1)}, certificate ${f(v.bound, 3)}. Certificates you wrote to get there: ${v.count}.`;
        $('win-now').textContent = num(v.m);
        $('win-budget').textContent = num(cs.budget);
        $('win-story').textContent = 'The promise was written before training. It is about next month’s mail and about mistakes, on average over training runs: what the old certificate couldn’t say. (You could read the floor only because this world is made up.)';
      }
      canvas.setAttribute('aria-label', `A bar: floor ${f(fl, 4)} of the ${LOSS[st.loss]} at B = ${f(B, 1)}${v ? `, plus ρB/√m ${f(v.est, 4)}` : ''}, against the target ${f(cs.target, 2)}.`);
    }

    function render() {
      if (!st.predicted) { if (!explore) fixRender(); return; }
      start();
      if (explore) exploreRender(); else fixRender();
      stage.resize();
    }

    const q = document.createElement('div');
    $('ask').replaceChildren(q);
    const opened = () => { st.predicted = true; show('guess'); render(); };
    if (explore) {
      $('task').remove(); $('win').remove(); $('advance').remove();
      K.ask(q, {
        question: 'Predict first. You’ve seen 100 labels, all z₂. You may answer any ŵ at all, and then the adversary picks the world that hurts more. How low can you keep the excess it charges you?',
        options: [['tiny', 'Under 0.01, with a clever compromise'], ['half', 'Around 0.5: it splits the pain'], ['one', 'Only just under 1']],
        right: 'one',
        hints: {
          tiny: 'A compromise sits between −1, which world 1 likes, and −19,900, which world 2 likes. But world 1’s rare message costs ŵ². How big is that halfway there?',
          half: 'To charge only half, world 2 needs ŵμ near −0.3, so ŵ in the thousands. Work out what the rare message then costs world 1.',
        },
        explain: 'The least you can be held to is 0.986. Find that spot with the slider.',
        onSolved: opened,
        focusAfter: () => $('w'),
      });
      $('w').addEventListener('input', () => {
        st.w = wAt(Number($('w').value));
        if (!st.moved) { st.moved = true; show('moved'); }
        render();
      });
      host.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => {
        st.mi = Number(b.dataset.m);
        if (st.mi !== 1) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' }));
        render();
      }));
      $('reset').addEventListener('click', () => { Object.assign(st, { mi: 1, w: -1, moved: false }); render(); $('reset').focus(); });
    } else {
      K.ask(q, {
        question: 'One prediction first. In week 1’s world, B = 1 certifies 0.41 with 3,000 labels. A ball of radius 3 halves the hinge floor, from 0.33 to 0.16. What does B = 3 certify with the same labels?',
        options: [['025', 'About 0.25: the lower floor wins'], ['033', 'About 0.33: a bit better than before'], ['041', 'About 0.41 again'], ['066', 'About 0.66: much worse']],
        right: '041',
        hints: {
          '025': '0.16 + 0.084 keeps the second term of B = 1. The term is ρB/√m: what happens to it when B triples?',
          '033': 'The floor falls by 0.167. By how much does ρB/√m rise, from 0.084 at B = 1?',
          '066': 'That would need a second term of 0.5. The term is ρB/√m, with ρ = 4.58 and m = 3,000.',
        },
        explain: '0.1625 + 0.2510 = 0.4135. The floor fell, but ρB/√m tripled. Too small a ball and too large a ball both fail; your job is the ground between.',
        onSolved: opened,
        focusAfter: () => $('B'),
      });
      const clear = () => { st.bad = false; st.cert = null; render(); };
      $('labels').addEventListener('input', () => { st.labels = $('labels').value; clear(); });
      $('labels').addEventListener('keydown', e => { if (e.key === 'Enter' && !$('certify').disabled) certify(); });
      $('B').addEventListener('input', () => { st.Bi = Number($('B').value) - 1; clear(); });
      host.querySelectorAll('[data-loss]').forEach(b => b.addEventListener('click', () => { st.loss = b.dataset.loss; clear(); }));
      $('certify').addEventListener('click', certify);
      const load = () => Object.assign(st, { loss: 'hinge', Bi: 29, labels: '', cert: null, written: 0, bad: false, u: 1 });
      $('advance').addEventListener('click', () => { st.seq = (st.seq + 1) % CASES.length; load(); render(); $('B').focus(); });
      $('reset').addEventListener('click', () => { Object.assign(st, { loss: 'hinge', Bi: 29, labels: '', cert: null, bad: false, u: 1 }); render(); $('reset').focus(); });
    }
    render();
    return { host };
  }

  mount(document.getElementById('lab'), 'explore');
  const second = document.getElementById('lab2');
  mount(second, 'fix');
})();
