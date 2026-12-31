/* Section and gate drawing adapted from the iwrzwr visual archive, Section Gate (Field Operations). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, D = window.LAB_DATA;
  const size = k => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(k));
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const pc = v => `${(v * 100).toFixed(1)}%`;
  const NAMES = ['personal', 'work', 'promotions'];
  const HOME = [[-5, 5], [0, 5], [5, 5]];
  const SHARE = [0.4, 0.2, 0.4];
  const VIEW = [-7, 7, -0.5, 8.5];
  const SUN = Array.from({ length: 160 }, (_, i) => {
    const r = Math.sqrt((i + 0.5) / 160), a = i * 2.399963229728653;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  const finder = root => k => root.querySelector(`[data-k="${k}"]`);

  function view(s) {
    const u = s.w / (VIEW[1] - VIEW[0]);
    return { u, X: x => (x - VIEW[0]) * u, Y: y => (VIEW[3] - y) * u, x: px => px / u + VIEW[0], y: py => VIEW[3] - py / u };
  }
  const heightFor = w => Math.round(w * (VIEW[3] - VIEW[2]) / (VIEW[1] - VIEW[0]));

  function text(s, str, x, y, { color, weight = 400, plate = true } = {}) {
    const { ctx, pen, c } = s, fig = size('--text-fig');
    const fam = getComputedStyle(document.documentElement).getPropertyValue('--font-mono').trim();
    ctx.font = `${weight} ${fig}px ${fam}`;
    const w = ctx.measureText(str).width;
    const left = clamp(x - w / 2, 4, s.w - w - 4);
    if (plate) pen.rect(left - 3, y - fig, w + 6, fig + 5, c.paper, 0.9);
    pen.text(str, left, y, { align: 'left', color: color || c.ink, size: fig, weight });
  }

  function axes(s, V) {
    s.pen.line([[0, V.Y(0)], [s.w, V.Y(0)]], s.c.rule, 1);
    s.pen.line([[V.X(0), 0], [V.X(0), s.h]], s.c.rule, 1);
  }

  function discs(s, V, wrong) {
    HOME.forEach((cc, y) => {
      SUN.forEach(([dx, dy]) => {
        const x = [cc[0] + dx, cc[1] + dy], miss = wrong(y, x);
        s.pen.dot(V.X(x[0]), V.Y(x[1]), miss ? 1.8 : 1, miss ? s.c.accent : s.c.soft, miss ? 1 : 0.55);
      });
      s.pen.ring(V.X(cc[0]), V.Y(cc[1]), V.u, s.c.ink, 1.5);
      text(s, NAMES[y], V.X(cc[0]), V.Y(cc[1] + 1) - 22, {});
      text(s, `${SHARE[y] * 100}% of mail`, V.X(cc[0]), V.Y(cc[1] + 1) - 7, { color: s.c.soft });
    });
  }

  function handle(s, x, y, on) {
    s.pen.dot(x, y, 9, s.c.paper);
    s.pen.ring(x, y, 9, s.c.input, on ? 3.5 : 2);
  }

  function drags(canvas, stage, points, move, done) {
    let held = -1;
    const at = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const near = e => {
      const V = view(stage), [px, py] = at(e);
      let best = -1, dist = 24;
      points().forEach((p, k) => { const d = Math.hypot(V.X(p[0]) - px, V.Y(p[1]) - py); if (d < dist) { best = k; dist = d; } });
      return best;
    };
    canvas.addEventListener('touchstart', e => { if (near(e.touches[0]) >= 0) e.preventDefault(); }, { passive: false });
    canvas.addEventListener('pointerdown', e => {
      held = near(e);
      if (held < 0) return;
      canvas.setPointerCapture(e.pointerId); e.preventDefault();
    });
    canvas.addEventListener('pointermove', e => {
      if (held < 0) return;
      const V = view(stage), [px, py] = at(e);
      move(held, V.x(px), V.y(py));
    });
    const end = () => { if (held >= 0) { held = -1; done(); } };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
  }
  const STEP = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };

  function workLab(root) {
    const $ = finder(root), canvas = $('stage');
    const fresh = () => ({ p: [[-1.5, 1.6], [1, 8]], side: 1, sel: 0 });
    const st = { ...fresh(), moves: 0, best: null, told: false };
    const normal = () => {
      const [a, b] = st.p, dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy);
      return [st.side * dy / n, -st.side * dx / n];
    };
    const g = t => (t <= -1 ? 0 : t >= 1 ? 1 : 1 - (Math.acos(t) - t * Math.sqrt(1 - t * t)) / Math.PI);
    const figures = () => {
      const u = normal(), a = st.p[0];
      const inside = HOME.map(c => g(u[0] * (c[0] - a[0]) + u[1] * (c[1] - a[1])));
      const caught = SHARE[1] * inside[1], letIn = SHARE[0] * inside[0] + SHARE[2] * inside[2];
      return { u, caught, letIn, err: letIn + SHARE[1] - caught };
    };
    const says = x => { const u = normal(), a = st.p[0]; return u[0] * (x[0] - a[0]) + u[1] * (x[1] - a[1]) > 0; };

    const stage = K.stage(canvas, s => {
      const V = view(s), [a, b] = st.p, u = normal(), { ctx } = s;
      const d = [b[0] - a[0], b[1] - a[1]], n = Math.hypot(...d), t = [d[0] / n * 40, d[1] / n * 40];
      const p0 = [a[0] - t[0], a[1] - t[1]], p1 = [a[0] + t[0], a[1] + t[1]];
      ctx.save(); ctx.fillStyle = s.c.inputSoft; ctx.beginPath();
      [p0, p1, [p1[0] + u[0] * 40, p1[1] + u[1] * 40], [p0[0] + u[0] * 40, p0[1] + u[1] * 40]].forEach(([x, y], k) => (k ? ctx.lineTo(V.X(x), V.Y(y)) : ctx.moveTo(V.X(x), V.Y(y))));
      ctx.fill(); ctx.restore();
      axes(s, V);
      discs(s, V, (y, x) => says(x) !== (y === 1));
      s.pen.line([[V.X(p0[0]), V.Y(p0[1])], [V.X(p1[0]), V.Y(p1[1])]], s.c.ink, 2);
      st.p.forEach((p, k) => handle(s, V.X(p[0]), V.Y(p[1]), document.activeElement === canvas && k === st.sel));
    }, { height: heightFor });

    function render() {
      const f = figures(), tie = f.err < 0.2005;
      const row = document.createElement('div'), num = document.createElement('b');
      num.textContent = pc(f.err); num.className = 'k-miss';
      row.append('Your line gets ', num, ' of all mail wrong.');
      const split = document.createElement('div');
      split.textContent = `Work mail it catches: ${pc(f.caught)} of all mail. Other mail it lets in: ${pc(f.letIn)}.` + (st.best === null ? '' : ` Your best so far: ${pc(st.best)}.`);
      $('result').replaceChildren(row, split);
      let why;
      if (!st.moves) why = 'Saying no to everything gets 20% wrong. Get below that.';
      else if (tie && f.caught < 0.0005 && f.letIn < 0.0005) why = 'Level with saying no to everything, because that’s what your line does: (almost) no message lands on the “work” side.';
      else if (tie) why = 'Level with saying no to everything, not below it.';
      else why = `Worse than no filter at all, which gets 20% wrong. You gained ${pc(f.caught)} of work mail and paid ${pc(f.letIn)} of other mail for it.`;
      if (st.told) why += ' Stuck? So is everybody: no line gets under 20%. The button under the lab now opens the reason.';
      $('why').textContent = why;
      $('give').hidden = st.told || st.moves < 3;
      canvas.setAttribute('aria-label', `Three discs: personal, work, promotions. Your line gets ${pc(f.err)} of the mail wrong.`);
      stage.redraw();
    }
    const tell = () => { st.told = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'lab1' })); };
    const settle = () => {
      st.moves += 1;
      const e = figures().err;
      st.best = st.best === null ? e : Math.min(st.best, e);
      if (st.moves >= 6 && !st.told) tell();
      render();
    };
    const move = (k, x, y) => {
      const to = [clamp(x, -6.7, 6.7), clamp(y, -0.2, 8.2)], other = st.p[1 - k];
      if (Math.hypot(to[0] - other[0], to[1] - other[1]) < 1.2) return;
      st.p[k] = to; st.sel = k; render();
    };
    drags(canvas, stage, () => st.p, move, settle);
    canvas.addEventListener('keydown', e => {
      if (e.key === 'Enter') { st.sel = 1 - st.sel; e.preventDefault(); render(); return; }
      const d = STEP[e.key];
      if (!d) return;
      e.preventDefault();
      move(st.sel, st.p[st.sel][0] + d[0] * 0.4, st.p[st.sel][1] + d[1] * 0.4);
      settle();
    });
    canvas.addEventListener('focus', render);
    canvas.addEventListener('blur', render);
    $('flip').addEventListener('click', () => { st.side *= -1; settle(); });
    $('give').addEventListener('click', () => { tell(); render(); });
    $('reset').addEventListener('click', () => { Object.assign(st, fresh(), { moves: 0, best: null }); render(); });
    render();
  }

  function arrowLab(root) {
    const $ = finder(root), canvas = $('stage');
    const S2 = Math.SQRT1_2;
    const fresh = () => ({ W: [[-0.3, 0.9], [0.4, 0.35], [1, 0.2]], sel: 1 });
    const st = { ...fresh(), moves: 0 };
    const top = x => {
      const sc = st.W.map(w => w[0] * x[0] + w[1] * x[1]);
      return sc.indexOf(Math.max(...sc));
    };
    const safe = y => st.W.every((w, j) => {
      if (j === y) return true;
      const d = [st.W[y][0] - w[0], st.W[y][1] - w[1]], n = Math.hypot(...d);
      return n > 1e-9 && d[0] * HOME[y][0] + d[1] * HOME[y][1] >= n;
    });
    const tips = () => st.W.map(w => [w[0] * 3, w[1] * 3]);

    const stage = K.stage(canvas, s => {
      const V = view(s);
      axes(s, V);
      discs(s, V, (y, x) => top(x) !== y);
      for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) {
        const a = st.W[i][0] - st.W[j][0], b = st.W[i][1] - st.W[j][1], n = Math.hypot(a, b);
        if (n < 1e-9) continue;
        const dir = [-b / n, a / n], k = 3 - i - j;
        for (const sign of [1, -1]) {
          const q = [sign * dir[0], sign * dir[1]];
          const si = st.W[i][0] * q[0] + st.W[i][1] * q[1], sk = st.W[k][0] * q[0] + st.W[k][1] * q[1];
          if (si >= sk - 1e-9) s.pen.line([[V.X(0), V.Y(0)], [V.X(q[0] * 30), V.Y(q[1] * 30)]], s.c.soft, 1.5, [5, 4]);
        }
      }
      tips().forEach(([x, y], k) => {
        const tx = V.X(x), ty = V.Y(y), ang = Math.atan2(ty - V.Y(0), tx - V.X(0));
        s.pen.line([[V.X(0), V.Y(0)], [tx, ty]], s.c.input, 2);
        handle(s, tx, ty, document.activeElement === canvas && k === st.sel);
        text(s, NAMES[k], tx + Math.cos(ang) * 34, clamp(ty + Math.sin(ang) * 18 + 4, 16, s.h - 8), { color: s.c.input, weight: 600 });
      });
    }, { height: heightFor });

    function render() {
      const lost = HOME.map((c, y) => SUN.filter(([dx, dy]) => top([c[0] + dx, c[1] + dy]) !== y).length / SUN.length);
      const all = lost.reduce((a, v, y) => a + v * SHARE[y], 0), won = [0, 1, 2].every(safe);
      const row = document.createElement('div'), num = document.createElement('b');
      num.textContent = won ? '0%' : all < 0.001 ? 'a sliver' : pc(all);
      num.className = won ? 'k-pass' : 'k-miss';
      row.append('Misfiled: ', num, ' of all mail.');
      const each = document.createElement('div');
      each.textContent = won ? 'Every disc sits wholly in its own region.' : NAMES.map((n, y) => `${n} mail lost: ${safe(y) ? '0%' : lost[y] < 0.005 ? 'a sliver' : `${Math.round(lost[y] * 100)}%`}`).join(' · ');
      $('result').replaceChildren(row, each);
      const worst = lost.indexOf(Math.max(...lost));
      let why;
      if (won) why = 'That’s the sorter one-versus-all couldn’t build: three arrows, largest score wins, not a single message lost.';
      else if (!st.moves) why = 'Every work message is lost, just as before. Fix it: get the misfiled share to 0%.';
      else if (lost[worst] < 0.005) why = 'Almost. A sliver of a disc still sticks out of its region.';
      else why = `Worst off is ${NAMES[worst]}: another arrow outscores its own on ${lost[worst] > 0.995 ? 'nearly all' : 'part'} of its disc. Turn it, or change how long it is.`;
      $('why').textContent = why;
      if (won) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'lab2' }));
      canvas.setAttribute('aria-label', `Three discs and three arrows. Misfiled ${pc(all)} of the mail.`);
      stage.redraw();
    }
    const move = (k, x, y) => {
      let w = [x / 3, y / 3];
      const n = Math.hypot(...w);
      if (n > 2.2) w = w.map(v => v * 2.2 / n);
      w = [w[0], clamp(w[1], -0.1, 2.5)];
      st.W[k] = w; st.sel = k; st.moves += 1; render();
    };
    drags(canvas, stage, tips, move, render);
    canvas.addEventListener('keydown', e => {
      if (['1', '2', '3'].includes(e.key)) { st.sel = Number(e.key) - 1; e.preventDefault(); render(); return; }
      const d = STEP[e.key];
      if (!d) return;
      e.preventDefault();
      move(st.sel, (st.W[st.sel][0] + d[0] * 0.1) * 3, (st.W[st.sel][1] + d[1] * 0.1) * 3);
    });
    canvas.addEventListener('focus', render);
    canvas.addEventListener('blur', render);
    $('reset').addEventListener('click', () => { Object.assign(st, fresh(), { moves: 0 }); render(); });
    render();
  }

  function certLab(root) {
    const $ = finder(root), canvas = $('stage');
    const show = K.hold(root);
    const TARGET = D.target;
    const LEARNERS = ['One-versus-all, loudest score', 'Multiclass SGD, counting mistakes', 'Multiclass SGD, price list'];
    const SHORT = ['one-versus-all', 'multiclass, mistakes', 'multiclass, price list'];
    const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    const margin = m => Math.sqrt(Math.log(2 / D.delta) / (2 * m));
    const num = v => v.toLocaleString('en-US');
    const f3 = v => v.toFixed(4);
    const KEY = 'uml17a-certificates';
    let kept = [];
    try { kept = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { kept = []; }
    const st = { week: Math.min(kept.length, D.weeks.length - 1), li: 0, m: 500, done: kept.length >= D.weeks.length, certs: kept, labels: kept.reduce((a, q) => a + q.m, 0), anim: 1 };
    const week = () => D.weeks[st.week];
    const last = () => st.week === D.weeks.length - 1;
    const code = K.code($('code'), 'm = {m}\nmargin = sqrt(log(2 / 0.05) / (2 * m))\n# margin is {margin}');

    const stage = K.stage(canvas, s => {
      const L = 8, R = s.w - 8, X = v => L + (R - L) * Math.min(v, 0.12) / 0.12, { pen, c } = s;
      const rows = st.certs.slice(-4), fig = size('--text-fig');
      pen.line([[X(TARGET), 0], [X(TARGET), s.h - 18]], c.ink, 1.5, [5, 3]);
      if (!rows.length) pen.text('no certificate yet', L, 24, { align: 'left', color: c.soft, size: fig });
      rows.forEach((q, k) => {
        const y = 14 + k * 40, last = k === rows.length - 1, u = last ? st.anim : 1, end = L + (X(q.cert) - L) * u;
        pen.rect(L, y - 6, Math.min(end, X(q.meas)) - L, 12, c.ink, last ? 1 : 0.45);
        if (end > X(q.meas)) {
          pen.rect(X(q.meas), y - 6, end - X(q.meas), 12, c.paper2);
          pen.line([[X(q.meas), y - 6], [end, y - 6], [end, y + 6], [X(q.meas), y + 6]], c.ink, 1.5, [], last ? 1 : 0.45);
        }
        if (last && u < 1) pen.line([[end, y - 12], [end, y + 12]], c.accent, 2);
        if (u >= 1) text(s, `${SHORT[q.li]}: ${f3(q.cert)}${q.cert > 0.12 ? ' (off the scale)' : ''} ${q.ok ? 'ships' : 'refused'}`, 0, y + 20, { color: q.ok ? c.ok : c.accentInk, plate: false });
      });
      pen.line([[L, s.h - 18], [R, s.h - 18]], c.rule, 1);
      [0, 0.03, 0.06, 0.09, 0.12].forEach((v, k) => pen.text(String(v), X(v), s.h - 4, { align: k === 0 ? 'left' : k === 4 ? 'right' : 'center', color: c.soft, size: fig }));
    }, { height: () => 14 + Math.max(1, Math.min(4, st.certs.length)) * 40 + 22 });
    const loop = K.loop(root, dt => {
      st.anim = Math.min(1, st.anim + dt / 1.6);
      stage.redraw();
      if (st.anim >= 1) loop.stop();
    });

    function why(q) {
      const Wk = week(), head = `Measured ${f3(q.meas)} plus margin ${f3(q.mar)} gives ${f3(q.cert)}.`;
      if (q.ok) return `${head} That’s at most ${TARGET}, and you named the sorter and the number of labels before seeing them.`;
      if (q.li === 0) return `${head} Refused. It costs about ${f3(Wk.train[0][0])} on training mail, already above ${TARGET}. More labels shrink the margin, not the cost, so buying more is very unlikely to save it. It misfiles ${pc(Wk.miss[0][3])} of the junk, the folder squeezed in the middle.`;
      if (q.mar > TARGET) return `${head} Refused. The margin alone is above ${TARGET}: no result on ${num(q.m)} labels could pass.`;
      if (q.meas > TARGET) return `${head} Refused: the fresh mail itself measured above ${TARGET}.`;
      return `${head} Refused. The measured cost is under ${TARGET}, but the margin from ${num(q.m)} labels pushes it over. Nothing says the sorter is bad. You bought too little proof.`;
    }

    function render() {
      const Wk = week(), q = st.done ? st.certs[st.certs.length - 1] : null;
      $('task').textContent = `Week ${st.week + 1}. Three sorters, each trained on 10,000 labelled messages. The users’ limit: certified cost at most ${TARGET}, with δ = ${D.delta}. Operations pays for at most 4,000 fresh labels a week. One certificate per week: choose both things first, then buy.`;
      $('train').replaceChildren();
      [['Sorter', 'cost on training mail'], ...Wk.train.map((t, k) => [LEARNERS[k], t[0].toFixed(4)])].forEach((cells, r) => {
        const tr = document.createElement('tr');
        cells.forEach(t => { const td = document.createElement(r ? 'td' : 'th'); td.textContent = t; tr.append(td); });
        $('train').append(tr);
      });
      $('learners').querySelectorAll('button').forEach((b, k) => { b.setAttribute('aria-pressed', String(k === st.li)); b.disabled = st.done; });
      $('m').disabled = st.done; $('m').value = String(st.m); $('m-out').textContent = num(st.m);
      code({ m: st.m, margin: margin(st.m).toFixed(4) });
      $('submit').hidden = st.done; $('next').hidden = !st.done || last();
      const bought = `Certificates bought: ${st.certs.length}. Fresh labels paid for: ${num(st.labels)}.`;
      $('result').textContent = bought;
      const over = st.done && last() ? ` That was the last of the ${D.weeks.length} weeks of fresh mail. Another certificate would reuse labels you’ve already seen, so the lab stops here.` : '';
      $('why').textContent = (q ? why(q) : st.certs.length ? 'New week: new sorters, new fresh mail.' : 'The certificate is the measured cost plus the margin. The margin is the part you choose.') + over;
      $('win').hidden = !(q && q.ok);
      if (q && q.ok) {
        const before = Math.round(150 * Wk.miss[0][3]), now = Math.round(150 * Wk.miss[q.li][3]);
        const n = st.certs.length, risk = Math.min(100, n * D.delta * 100);
        $('win-text').textContent = `${SHORT[q.li][0].toUpperCase()}${SHORT[q.li].slice(1)}: certified cost ${f3(q.cert)} on ${num(q.m)} fresh labels. From a separate check on 200,000 messages, junk landing in the wrong folder, per 1,000 messages: ${before} with one-versus-all, ${now} with this one. ${n === 1 ? 'It was your first certificate, so the chance that it’s wrong is at most 5%.' : `It was certificate number ${n}. Each can be wrong 5% of the time, so the chance that any of your ${n} is wrong is at most ${Math.round(risk)}%.`}${q.li === 1 ? ' Counting mistakes works too: in this small mail room the two multiclass sorters cost nearly the same.' : ''}`;
      }
      canvas.setAttribute('aria-label', q ? `Latest certificate: ${f3(q.cert)}, limit ${TARGET}.` : 'No certificate yet.');
      stage.resize();
    }

    function submit() {
      if (st.done) return;
      const Wk = week(), vals = Wk.streams[0].slice(0, st.m);
      let sum = 0;
      for (const ch of vals) sum += D.levels[(B64.indexOf(ch) >> [4, 2, 0][st.li]) & 3];
      const meas = sum / st.m, mar = margin(st.m), cert = meas + mar;
      st.certs.push({ li: st.li, m: st.m, meas, mar, cert, ok: cert <= TARGET });
      st.labels += st.m; st.done = true;
      try { localStorage.setItem(KEY, JSON.stringify(st.certs)); } catch (e) { /* storage blocked: the count lasts until reload */ }
      st.anim = K.reduced.matches ? 1 : 0;
      if (!K.reduced.matches) loop.start();
      if (cert <= TARGET) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      render();
      $('next').focus();
    }

    LEARNERS.forEach((t, k) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = t;
      b.addEventListener('click', () => { st.li = k; render(); });
      $('learners').append(b);
    });
    $('m').addEventListener('input', () => { st.m = Number($('m').value); render(); });
    $('submit').addEventListener('click', submit);
    $('next').addEventListener('click', () => { st.week += 1; st.done = false; render(); $('learners').querySelector('button').focus(); });
    const q = document.createElement('div');
    $('ask').replaceChildren(q); $('ask').className = 'k-predict';
    K.ask(q, {
      question: 'Predict first. Suppose the four yes/no filters cost 0.065 on fresh mail, and you buy 4,000 fresh labels to test them. Can you certify a cost of at most 0.06?',
      options: [['easy', 'Yes, easily'], ['just', 'Yes, just'], ['no', 'No'], ['delta', 'Only with a larger δ']],
      right: 'no',
      hints: {
        easy: 'The certificate is the measured cost, which hovers around 0.065, plus a margin. Which side of 0.06 does that start on?',
        just: 'Can adding a positive number to something near 0.065 give 0.06 or less?',
        delta: 'A larger δ shrinks the margin, but never below zero. What is something near 0.065 plus something positive?',
      },
      explain: 'A certificate is what you measure plus a margin, and what you measure hovers around 0.065. Except on a rare lucky draw, the certificate lands above 0.065. Labels narrow the margin. They can’t lower what the sorter really costs.',
      onSolved: () => { show('open'); render(); },
      focusAfter: () => $('learners').querySelector('button'),
    });
    render();
  }

  workLab(document.getElementById('lab-work'));
  arrowLab(document.getElementById('lab-arrows'));
  certLab(document.getElementById('lab-cert'));
})();
