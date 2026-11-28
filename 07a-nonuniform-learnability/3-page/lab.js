/* Budget strip adapted from the iwrzwr visual archive, Area Contract (Visible Invariants). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, D = window.LAB_DATA, DELTA = 0.05, BAR = 0.2, YMAX = 0.7;
  const SIZES = [0, 6, 26, 158, 1266, 12662, 151946];
  const EXPLORE_M = [30, 100, 300, 1000, 3000];
  const F_LIST = '(((3, 1), (1, 0), (2, 1), (5, 0), (4, 1)); 0)';
  const PRESETS = {
    pi: n => 6 / (Math.PI ** 2 * n * n),
    two: n => 2 ** -n,
    even: () => 1 / 6,
    one: n => (n === 1 ? 1 : 0),
    zero: () => 0,
  };

  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const num = n => n.toLocaleString('en-US');
  const f3 = v => v.toFixed(3);
  const f4 = v => v.toFixed(4);
  const risk = p => 0.1 + 0.8 * p / 64;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mix = (a, b, q) => a + (b - a) * q;
  const gap = (n, m, w) => (w <= 0 ? Infinity : Math.sqrt(Math.log(2 * SIZES[n] / (w * DELTA)) / (2 * m)));
  const fmtGap = (g, d = f4) => (Number.isFinite(g) ? d(g) : '∞');
  const listName = s => (s === '((); 1)' ? '“everything is junk”, ((); 1)'
    : s === '(((3, 1), (1, 0), (2, 1)); 0)' ? `the three-test list from the opening, ${s}`
    : s === F_LIST ? `the five-test list f, ${s}`
    : s === '(((3, 1), (1, 0), (2, 1), (5, 0), (4, 1), (6, 0)); 0)' ? `f with a test on feature 6 that never changes a label, ${s}` : `the list ${s}`);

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

  function plateText(s, str, x, y, color) {
    const px = size('--text-fig'), family = getComputedStyle(root).getPropertyValue('--font-mono').trim();
    s.ctx.font = `400 ${px}px ${family}`;
    const w = s.ctx.measureText(str).width;
    s.pen.rect(x - w / 2 - 3, y - px + 1, w + 6, px + 3, s.c.paper);
    s.pen.text(str, x, y, { color, size: px });
  }

  function strip(s, shares, opts) {
    const { pen, ctx, c, w } = s, fig = size('--text-fig'), micro = size('--text-micro');
    const L = opts.L, R = w - 12, span = R - L, y = 24, h = 18;
    pen.text(opts.title, 12, 14, { align: 'left', color: c.ink, size: micro, font: 'ui', weight: 600 });
    let x = L;
    shares.forEach((v, i) => {
      const width = v * span;
      if (width <= 0.25) return;
      const rest = i === shares.length - 1;
      pen.rect(x, y, width, h, rest ? c.rule : c.input, rest ? 1 : i % 2 ? 0.62 : 0.95);
      if (x > L) pen.rect(x - 1, y, 2, h, c.paper);
      const label = opts.label(i, v, width);
      if (label) pen.text(label, x + width / 2, y + h + 15, { color: rest ? c.soft : c.ink, size: fig });
      x += width;
    });
    ctx.strokeStyle = c.ink; ctx.lineWidth = 1; ctx.setLineDash([]);
    ctx.strokeRect(Math.round(L) + 0.5, y + 0.5, Math.round(span) - 1, h - 1);
  }

  function plotArea(s) {
    const L = 46, R = s.w - 12, T = 78, B = s.h - (s.w < 560 ? 30 : 44);
    return { L, R, T, B, col: (R - L) / 6, X: k => L + (k - 0.5) * (R - L) / 6, Y: v => B - (B - T) * clamp(v / YMAX) };
  }
  function axes(s, A, phone, exact) {
    const { pen, c } = s, fig = size('--text-fig');
    for (let v = 0; v <= YMAX + 1e-9; v += 0.1) {
      pen.line([[A.L, A.Y(v)], [A.R, A.Y(v)]], c.rule, 1);
      pen.text(v.toFixed(1), A.L - 8, A.Y(v) + 4, { align: 'right', color: c.soft, size: fig });
    }
    pen.text('risk', A.L - 8, A.T - 8, { align: 'right', color: c.soft, size: fig });
    for (let k = 1; k <= 6; k++) {
      pen.text(phone ? String(k) : exact ? `size ${k}` : `n = ${k}`, A.X(k), A.B + 18, { color: c.ink, size: fig });
      if (!phone) pen.text(`${num(exact ? SIZES[k] - SIZES[k - 1] : SIZES[k])} lists`, A.X(k), A.B + 34, { color: c.soft, size: fig });
    }
  }
  function gapBar(s, A, k, ls, top, color) {
    const { pen, ctx, c } = s, x0 = A.X(k) - A.col / 2 + 6, x1 = A.X(k) - 2, yb = A.Y(ls), yt = A.Y(top);
    pen.rect(x0, yt, x1 - x0, yb - yt, c.paper2);
    ctx.strokeStyle = color || c.soft; ctx.lineWidth = 1; ctx.setLineDash([]);
    ctx.strokeRect(Math.round(x0) + 0.5, Math.round(yt) + 0.5, Math.round(x1 - x0), Math.round(yb - yt));
  }
  function lsTick(s, A, k, ls, color, dash = []) {
    s.pen.line([[A.X(k) - A.col / 2 + 6, A.Y(ls)], [A.X(k) - 2, A.Y(ls)]], color, 3, dash);
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('nul-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');

    const st = explore
      ? { predicted: false, seed: 0, mi: 0, cap: 3, pinned: null, grow: 1 }
      : { predicted: false, w: [0, 1, 0, 0, 0, 0, 0], labels: 100, caseN: 0, run: null, solved: false, grow: 1, drawn: 0 };
    const target = () => (explore
      ? [1, 2, 3, 4, 5, 6].map(k => (k === st.cap ? 1 : 0)).concat(0)
      : st.w.slice(1).concat(Math.max(0, 1 - st.w.slice(1).reduce((a, b) => a + b, 0))));
    const anim = { from: target(), to: target(), t: 1 };
    const shares = () => anim.from.map((v, i) => mix(v, anim.to[i], 1 - (1 - clamp(anim.t)) ** 3));

    const loop = K.loop(host, dt => {
      anim.t = Math.min(1, anim.t + dt / 0.45);
      st.grow = Math.min(1, st.grow + dt / (explore ? 0.5 : 1.2));
      stage.redraw();
      if (anim.t >= 1 && st.grow >= 1) { loop.stop(); if (!explore) render(); }
    });
    function animate(grow) {
      const next = target();
      if (next.some((v, i) => Math.abs(v - anim.to[i]) > 1e-9)) { anim.from = shares(); anim.to = next; anim.t = 0; }
      if (grow) st.grow = 0;
      if (K.reduced.matches) { anim.t = 1; st.grow = 1; return; }
      loop.start();
    }

    const runs = () => D.explore[st.seed].runs[EXPLORE_M[st.mi]];
    const m = () => EXPLORE_M[st.mi];
    function capInfo(k = st.cap, mm = m(), data = runs()) {
      const r = data[k - 1], ls = r.wrong / mm, g = gap(k, mm, 1), rs = r.hist.map(([p]) => risk(p));
      return { k, m: mm, ls, wrong: r.wrong, ties: r.ties, hist: r.hist, lo: Math.min(...rs), hi: Math.max(...rs), g, b: ls + g };
    }

    function drawExplore(s) {
      const { pen, c, w } = s, phone = w < 560, A = plotArea(s), micro = size('--text-micro'), fig = size('--text-fig');
      strip(s, shares(), {
        L: A.L, title: 'confidence budget δ = 0.05',
        label: (i, v, width) => (i < 6 && v > 0.5 && width > 120 ? `all of δ on lists of size at most ${i + 1}` : i < 6 && v > 0.5 ? `n ≤ ${i + 1}` : ''),
      });
      axes(s, A, phone);
      if (!st.predicted) {
        pen.text('the lists are hidden until you predict', (A.L + A.R) / 2, (A.T + A.B) / 2, { color: c.soft, size: micro, font: 'ui' });
        return;
      }
      for (let k = 1; k <= 6; k++) {
        if (k > st.cap) {
          pen.text(phone ? '·' : 'above the cap', A.X(k), (A.T + A.B) / 2, { color: c.soft, size: fig, font: 'ui' });
          continue;
        }
        const I = capInfo(k), cx = A.X(k), half = A.col / 2, maxC = Math.max(...I.hist.map(h => h[1]));
        if (k === st.cap) {
          const top = I.ls + I.g * st.grow;
          gapBar(s, A, k, I.ls, top);
          plateText(s, I.b > YMAX ? `↑ ${f3(I.b)}` : f3(I.b), cx - half / 2 + 2, A.Y(Math.min(top, YMAX)) - 6, c.ink);
        }
        lsTick(s, A, k, I.ls, c.ink);
        if (I.hist.length > 1) pen.line([[cx + 2, A.Y(I.lo)], [cx + 2, A.Y(I.hi)]], c.accent, 1);
        I.hist.forEach(([p, n]) => {
          const len = (4 + (half - 10) * Math.sqrt(n / maxC)) * st.grow;
          pen.rect(cx + 3, A.Y(risk(p)) - 1.5, len, 3, c.accent);
        });
        const P = st.pinned;
        if (P && P.k === k) {
          lsTick(s, A, k, P.ls, c.input, [4, 3]);
          s.ctx.strokeStyle = c.input; s.ctx.lineWidth = 1.5; s.ctx.setLineDash([4, 3]);
          s.ctx.strokeRect(cx + 1, A.Y(P.hi) - 4, half - 4, A.Y(P.lo) - A.Y(P.hi) + 8);
          s.ctx.setLineDash([]);
        }
      }
    }

    function fixBounds(run) {
      return run.caps.map((r, i) => {
        const ls = r.wrong / run.m, g = gap(i + 1, run.m, run.w[i + 1]);
        return { k: i + 1, ls, g, b: ls + g, r };
      });
    }
    function drawFix(s) {
      const { pen, c, w } = s, phone = w < 560, A = plotArea(s), micro = size('--text-micro'), fig = size('--text-fig');
      strip(s, shares(), {
        L: A.L, title: 'confidence budget δ = 0.05, shared out',
        label: (i, v, width) => (i === 6 ? (width > 34 ? '7 and up' : width > 16 ? '7+' : '') : width > 44 ? `${i + 1}: ${f3(v)}` : width > 12 ? String(i + 1) : ''),
      });
      axes(s, A, phone, true);
      pen.line([[A.L, A.Y(BAR)], [A.R, A.Y(BAR)]], c.soft, 1.5, [6, 4]);
      const run = st.run;
      if (!st.predicted || !run) {
        pen.text(st.predicted ? 'no labels yet: set the weights, then draw' : 'hidden until you predict', (A.L + A.R) / 2, A.T + 24, { color: c.soft, size: micro, font: 'ui' });
        return;
      }
      if (st.grow < 1) pen.text(`drawing ${num(Math.round(run.m * Math.min(1, st.grow * 1.6)))} of ${num(run.m)} labels…`, A.R, A.T - 12, { align: 'right', color: c.soft, size: fig });
      const B = fixBounds(run), show = clamp((st.grow - 0.35) / 0.65), done = st.grow >= 1;
      B.forEach(({ k, ls, g, b }) => {
        if (show <= 0) return;
        const top = Number.isFinite(g) ? ls + g * show : YMAX * show + ls * (1 - show);
        gapBar(s, A, k, ls, Math.max(ls, top), run.ship === k && done ? (st.solved ? c.ok : c.accent) : null);
        lsTick(s, A, k, ls, c.ink);
        if (done) {
          const label = !Number.isFinite(g) ? '∞' : b > YMAX ? `↑ ${f3(b)}` : phone ? f3(b) : f4(b);
          plateText(s, label, A.X(k) - A.col / 4 + 2, A.Y(Math.min(b, YMAX)) - 6, c.ink);
        }
      });
      if (done) {
        const S = B[run.ship - 1], color = st.solved ? c.ok : c.accentInk;
        pen.text('SRM ships', A.X(run.ship), A.T - 8, { color, size: fig, font: 'ui', weight: 600 });
        pen.line([[A.X(run.ship), A.T - 3], [A.X(run.ship), A.Y(Math.min(S.b, YMAX)) - 20]], color, 1, [2, 3]);
      }
    }

    const stage = K.stage(canvas, s => (explore ? drawExplore(s) : drawFix(s)), { height: w => (w < 560 ? 330 : 350) });

    function exploreWhy(I) {
      const range = I.lo === I.hi ? `every one of them has true risk ${f3(I.lo)}` : `their true risks run from ${f3(I.lo)} to ${f3(I.hi)}`;
      const lists = `${num(I.ties)} ${I.ties === 1 ? 'list' : 'lists'}`;
      let head;
      if (st.cap <= 2) head = `Lists of size at most ${st.cap} only see features 1 to ${st.cap}, and the stream’s first test is feature 3, the unknown sender. ${lists} tie at the best empirical risk and ${range}: no better than “everything is junk”.`;
      else if (I.ties >= 20) head = `Too few labels for this many lists: ${lists} fit the ${num(I.m)} labels equally well, and ${range}. Nothing in the labels tells them apart, so ERM’s pick is a lottery.`;
      else if (I.lo === I.hi && I.lo === 0.1) head = `Enough labels: only ${I.ties === 1 ? 'f itself ties' : `lists with f’s labels tie (${lists}, f and copies of it with a test that never changes a label)`}, true risk 0.100, the best any list can do.`;
      else head = `${lists} ${I.ties === 1 ? 'reaches' : 'tie at'} the best empirical risk, and ${range}.`;
      const certify = `The gap of all ${num(SIZES[st.cap])} lists with the whole budget on them is ${f3(I.g)}, so this cap certifies at best ${f3(I.ls)} + ${f3(I.g)} = ${f3(I.b)}.`;
      const ends = st.mi === 4 ? ' 3,000 labels is the far end of this lab: the gap still grows with the cap, only more slowly.' : st.mi === 0 ? ' Thirty labels is the bug’s case: the gaps are wider than most of the risks they would certify.' : '';
      const top = st.cap === 6 ? ' Cap 6 is the largest here, but nothing stops the catalogue at 6: the next cap’s gap is wider still.' : '';
      return `${head} ${certify}${ends}${top}`;
    }

    function exploreRender() {
      const I = capInfo();
      $('m').value = st.mi; $('cap').value = st.cap;
      $('m-out').textContent = num(m()); $('cap-out').textContent = st.cap;
      ['m', 'cap', 'pin', 'resample', 'reset'].forEach(k => { $(k).disabled = !st.predicted; });
      $('key-pin').hidden = !st.pinned;
      if (!st.predicted) {
        $('result').replaceChildren(div([`Cap ${st.cap} · ${num(m())} labels · |H`, ['sub', String(st.cap)], `| = ${num(SIZES[st.cap])} lists`]));
        $('why').textContent = 'Answer the question above to open the lab. It starts on the bug’s case: thirty labels.';
      } else {
        $('result').replaceChildren(
          div([`Cap ${st.cap} · ${num(m())} labels · ${num(SIZES[st.cap])} lists searched`]),
          div(['smallest empirical risk ', ['span', `${f3(I.ls)} (${I.wrong}/${num(I.m)})`, 'num'], ` · ${num(I.ties)} tied · true risks `, ['span', I.lo === I.hi ? f3(I.lo) : `${f3(I.lo)} to ${f3(I.hi)}`, I.hi > 0.2 ? 'num changed' : 'num']]),
          div(['gap with the whole δ ', ['span', f3(I.g), 'num'], ' · bound ', ['span', f3(I.b), 'num']]));
        $('why').textContent = exploreWhy(I);
      }
      $('compare').hidden = !(st.predicted && st.pinned);
      if (st.predicted && st.pinned) {
        const P = st.pinned, same = P.k === st.cap && P.m === I.m && P.seed === st.seed;
        const say = X => `cap ${X.k}, ${num(X.m)} labels: ${num(X.ties)} tied, true risks ${X.lo === X.hi ? f3(X.lo) : `${f3(X.lo)} to ${f3(X.hi)}`}, gap ${f3(X.g)}`;
        $('compare').textContent = same ? `Pinned this setting (${say(P)}). Change the labels or the cap to compare.`
          : `Pinned: ${say(P)}. Now: ${say(I)}.${P.k === st.cap ? ' The dashed marks on this column are the pinned ones.' : ` Move the cap back to ${P.k} to see the pinned marks.`}${P.seed !== st.seed ? ' The pin is from another draw of labels.' : ''}`;
      }
      canvas.setAttribute('aria-label', !st.predicted ? 'Six columns for size caps 1 to 6 on a risk axis; the lists are hidden until you predict.'
        : `Cap ${st.cap} at ${num(I.m)} labels: smallest empirical risk ${f3(I.ls)}, ${I.ties} tied lists with true risks ${f3(I.lo)} to ${f3(I.hi)}, gap ${f3(I.g)}, bound ${f3(I.b)}. The whole budget sits on cap ${st.cap}.`);
    }

    function sumW() { return st.w.slice(1).reduce((a, b) => a + b, 0); }
    function weightsUI() {
      const box = $('weights');
      if (!box.querySelector('input')) {
        for (let n = 1; n <= 6; n++) {
          const c = document.createElement('div'); c.className = 'control';
          const lab = document.createElement('label'), out = document.createElement('output'), inp = document.createElement('input');
          inp.type = 'range'; inp.min = '0'; inp.max = '1000'; inp.step = '1'; inp.id = `${uid}w${n}`; inp.dataset.n = n;
          lab.htmlFor = inp.id; lab.append(`Size ${n}: `, out);
          inp.addEventListener('input', () => {
            const others = sumW() - st.w[n];
            st.w[n] = Math.min(Number(inp.value) / 1000, Math.max(0, 1 - others));
            st.run = null; st.solved = false; animate(); render();
          });
          c.append(lab, inp); box.append(c);
        }
      }
      box.querySelectorAll('input').forEach(inp => {
        const n = Number(inp.dataset.n);
        inp.value = Math.round(st.w[n] * 1000); inp.disabled = !st.predicted || Boolean(st.run);
        inp.previousElementSibling.querySelector('output').textContent = f3(st.w[n]);
        inp.setAttribute('aria-valuetext', `${f3(st.w[n])} of the budget`);
      });
    }

    function verdict(run) {
      const B = fixBounds(run), S = B[run.ship - 1], b = f4(S.b);
      if (run.solved) return '';
      const full = Math.min(...B.map(x => x.ls + gap(x.k, run.m, 1)));
      if (full > BAR) return `Best certificate ${b}: at ${num(run.m)} labels even the whole budget on one size leaves a gap too wide for the reviewer’s 0.20.`;
      const high = run.w[3] + run.w[4] + run.w[5] + run.w[6];
      if (high === 0) return `No budget for sizes 3 to 6, so no list of those sizes can be certified: their gaps are infinite. SRM ships ${listName(S.r.ship)} with bound ${b}, and the reviewer does not sign.`;
      const rest = 1 - run.w.slice(1).reduce((a, x) => a + x, 0);
      return `Best certificate ${b}, from size ${S.k}: empirical risk ${f4(S.ls)} plus a gap of ${f4(S.g)}, because size ${S.k} got only ${f3(run.w[S.k])} of the budget.${rest > 0.005 ? ` ${f3(rest)} of it went to sizes 7 and up, which never win on this stream.` : ''} The reviewer does not sign.`;
    }

    function fixWhy() {
      const run = st.run;
      if (!st.predicted) return 'Answer the question above to unlock the controls.';
      if (!run) return 'Set the weights for sizes 1 to 6 and how many labels to buy, then press “Draw labels”. The weights lock when the labels are drawn.';
      if (st.grow < 1) return `Your users label ${num(run.m)} messages…`;
      if (run.solved) return `SRM ships ${listName(fixBounds(run)[run.ship - 1].r.ship)}, certified at ${f4(fixBounds(run)[run.ship - 1].b)}.`;
      return `${verdict(run)} These weights are now locked to these labels: weights changed after seeing labels would not be a certificate. Press “New week of labels” to try other weights on fresh labels.`;
    }

    let counting = 0;
    function countDown(el, from, to, id) {
      if (el.dataset.run === String(id)) return;
      el.dataset.run = String(id);
      cancelAnimationFrame(counting);
      const fmt = v => num(Math.round(v * 1000));
      if (K.reduced.matches) { el.textContent = fmt(to); return; }
      const t0 = performance.now(), span = 900;
      const step = now => {
        const u = Math.min(1, (now - t0) / span), e = 1 - (1 - u) ** 3;
        el.textContent = fmt(from + (to - from) * e);
        if (u < 1) counting = requestAnimationFrame(step);
      };
      counting = requestAnimationFrame(step);
    }

    function fixRender() {
      const run = st.run, done = run && st.grow >= 1, locked = Boolean(run);
      weightsUI();
      const rest = Math.max(0, 1 - sumW());
      rich($('rest'), ['Left for sizes 7 and up: ', ['b', f3(rest)], rest > 0.005 ? ' (lists that long never win on this stream, so this share is spent on nothing)' : '']);
      host.querySelectorAll('[data-preset]').forEach(b => { b.disabled = !st.predicted || locked; });
      $('labels').value = st.labels; $('labels').disabled = !st.predicted || locked; $('train').disabled = !st.predicted || locked;
      $('labels-out').textContent = num(st.labels);
      const gl = [1, 2, 3, 4, 5, 6].map(n => `${n}:\u00a0${fmtGap(gap(n, st.labels, st.w[n]), f3)}`);
      rich($('gaps'), [`Gaps at ${num(st.labels)} labels with these weights, before any data (size: gap): `, ['b', gl.join('\u00a0· ')], '. ∞ means no share, so no certificate.']);
      $('task-text').textContent = st.caseN === 0
        ? 'This week: the stream from the lesson. Write the weights for sizes 1 to 6 into the change, buy at most 1,000 labels, and ship a list whose SRM bound at δ = 0.05 is at most 0.20. Next week’s inbox shows how the list really does.'
        : `Week ${st.caseN + 1}: fresh labels from the same stream. Same deal: weights fixed before the labels, at most 1,000 labels, a bound of at most 0.20.`;
      const parts = [];
      if (done) {
        const S = fixBounds(run)[run.ship - 1];
        parts.push(div([`${num(run.m)} labels · SRM ships a list of size ${S.k} · its bound `, ['span', f4(S.b), run.solved ? 'num ok' : 'num changed'], ` (bar 0.20)`]));
        parts.push(div(['the list: ', ['span', S.r.ship, 'num'], ' · true risk ', ['span', f3(risk(S.r.p)), 'num']]));
      } else parts.push(div([locked ? 'drawing labels…' : 'no labels drawn yet']));
      $('result').replaceChildren(...parts);
      $('why').textContent = fixWhy();
      const S = done ? fixBounds(run)[run.ship - 1] : null, r = S ? risk(S.r.p) : 0;
      K.meter($('meter'), r, { max: 0.4, known: Boolean(done), text: done ? `${f3(r)}` : '?' });
      $('meter').classList.toggle('k-ok', Boolean(done && run.solved));
      $('win').hidden = !(done && run.solved);
      $('another').hidden = !done;
      if (done && run.solved) {
        rich($('win-cert'), ['Certified: ', ['b', f4(S.b)], ` with ${num(run.m)} labels and weights written in before the labels. With probability at least 95%, every list’s true risk is at most its bound, so the shipped list’s is at most `, ['b', f4(S.b)], '.']);
        const base = risk(run.caps[0].p);
        $('win-first').textContent = num(Math.round(base * 1000));
        countDown($('win-now'), base, r, run.id);
        $('win-story').textContent = S.r.p === 0
          ? 'The reviewer signs, your teammate gets her lists of any length, and next week’s inbox makes the fewest mistakes any list can: only the 10% of labels users disagree on.'
          : run.w[5] === 0 && run.w[6] === 0
            ? 'Certified, but size 5 lists were ruled out before the data arrived, so the five-test list f could never ship. The reviewer signs all the same: the promise is about the bound, not about finding the best list.'
            : 'Certified with a shorter list: the size-5 list fit the labels better, but its share left it a wider gap. The reviewer signs; the promise is about the bound, not about finding the best list.';
        document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      }
      canvas.setAttribute('aria-label', done
        ? `Bounds per size at ${num(run.m)} labels: ${fixBounds(run).map(x => `size ${x.k} ${Number.isFinite(x.b) ? f4(x.b) : 'infinite'}`).join(', ')}. SRM ships size ${run.ship}; the bar is 0.20.`
        : `The budget strip: ${[1, 2, 3, 4, 5, 6].map(n => `size ${n} ${f3(st.w[n])}`).join(', ')}, the rest ${f3(rest)}. No labels yet.`);
    }

    function render() {
      if (explore) exploreRender(); else fixRender();
      stage.redraw();
    }

    if (explore) {
      ['task', 'fix-controls', 'meter', 'another', 'win', 'key2'].forEach(k => { $(k).hidden = true; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. At 30 labels, 720 lists tie at cap 6, with true risks from 0.100 to 0.425. Now your users label 300 messages, and the cap stays at 6. How many lists tie for the smallest empirical risk, and what are their true risks?',
        options: [['many', 'Still hundreds, from 0.10 to 0.43'], ['dozens', 'A few dozen, from 0.10 to 0.20'], ['two', 'Two, both with true risk 0.100'], ['three', 'One: the three-test list, 0.125']], right: 'two',
        hints: {
          many: 'Hundreds was the count at 30 labels, when each of the 64 kinds of message turned up about once or not at all. At 300 each kind turns up about five times: two lists that label even one kind differently now usually make different numbers of mistakes.',
          dozens: 'A few dozen would mean many different labellings fit 300 messages exactly as well. The tie is only over the very smallest number of mistakes: how many labellings can make exactly that few?',
          three: 'The three-test list is what SRM ships at 300 labels, with its bound. ERM at cap 6 looks only at empirical risk, and cap 6 also holds the five-test list f: which of the two fits 300 labels better?',
        },
        explain: 'At 300 labels the best list at cap 6 makes 34 mistakes, and only two lists make that few: f, and a copy of f with an extra test that never changes a label. Both have true risk 0.100. The lab now shows 300 labels at cap 6. Move the cap and the label count to watch the ties grow and collapse, and the gap grow with the cap.',
        onSolved: () => { st.predicted = true; st.mi = 2; st.cap = 6; animate(true); render(); },
        focusAfter: () => $('cap'),
      });
      $('m').addEventListener('input', () => { st.mi = Number($('m').value); animate(true); render(); });
      $('cap').addEventListener('input', () => { st.cap = Number($('cap').value); animate(true); render(); });
      $('pin').addEventListener('click', () => { st.pinned = { ...capInfo(), seed: st.seed }; render(); });
      $('resample').addEventListener('click', () => { st.seed = (st.seed + 1) % D.explore.length; animate(true); render(); });
      $('reset').addEventListener('click', () => {
        Object.assign(st, { seed: 0, mi: 0, cap: 3, pinned: null });
        animate(true); render(); $('reset').focus();
      });
    } else {
      ['explore-controls', 'pin', 'resample', 'jump', 'key1'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls', 'meter', 'key2'].forEach(k => { $(k).hidden = false; });
      $('reset').classList.add('quiet');
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'One prediction before you start. Suppose you draw 1,000 labels with all the weight on size 1, see that a size-5 list fits them best, then move all the weight to size 5 and work out the bound again on the same labels. It comes to 0.183. Can the reviewer sign that?',
        options: [['yes', 'Yes: 0.183 is under 0.20'], ['risk', 'Yes, if that list’s true risk is low'], ['no', 'No: the weights were picked after seeing the labels'], ['whole', 'No: one size may not take the whole budget']], right: 'no',
        hints: {
          yes: 'The number 0.183 is right for those weights and those labels. The question is whether the 95% promise behind it still holds. Which size would you have backed if the labels had come out differently?',
          risk: 'The reviewer never sees the true risk: it is what next week’s inbox reveals. A certificate has to be signed from the labels alone.',
          whole: 'All the weight on one size is a legal weight function: the shares sum to 1. That would be fine if it was chosen before the labels.',
        },
        explain: 'The union bound gave each size its share before the data. Moving the share to whichever size looks best on these labels means the share follows the luck of the draw, and no budget covers that. So in the lab the weights lock when you draw, and other weights need a new week of labels. Now set the weights and buy labels.',
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => host.querySelector('[data-preset="pi"]'),
      });
      host.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => {
        for (let n = 1; n <= 6; n++) st.w[n] = PRESETS[b.dataset.preset](n);
        st.run = null; animate(); render();
      }));
      $('labels').addEventListener('input', () => { st.labels = Number($('labels').value); render(); });
      $('train').addEventListener('click', () => {
        st.drawn++;
        const week = D.fix[st.caseN % D.fix.length], caps = week.runs[st.labels];
        const run = { id: st.drawn, m: st.labels, w: st.w.slice(), caps };
        const B = fixBounds(run);
        run.ship = B.reduce((a, x) => (x.b < a.b ? x : a)).k;
        run.solved = B[run.ship - 1].b <= BAR;
        st.run = run; st.solved = run.solved;
        animate(true); render();
      });
      const newWeek = keep => {
        st.caseN++;
        Object.assign(st, { run: null, solved: false });
        if (!keep) { st.w = [0, 1, 0, 0, 0, 0, 0]; st.labels = 100; }
        animate();
      };
      $('another').addEventListener('click', () => { newWeek(true); render(); host.querySelector('[data-preset="pi"]').focus(); });
      $('reset').addEventListener('click', () => { newWeek(false); render(); $('reset').focus(); });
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
