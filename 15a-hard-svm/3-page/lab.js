/* Margin street adapted from the iwrzwr visual archive, Stepped Throat (Quiet Telemetry). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, DATA = window.LAB_DATA;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const f3 = v => K.fmt(v, 3);
  const fm = v => {
    let d = 3;
    while (Math.abs(v - 1) > 1e-9 && Number(v.toFixed(d)) === 1 && d < 9) d += 1;
    return K.fmt(v, d);
  };
  const lineKey = j => [...j.u, j.c].map(v => v.toFixed(6)).join(' ');
  const VIEW = { x0: -1.2, x1: 7.2, y0: -0.9, y1: 4.9 };
  const HANDLE = { x0: -1, x1: 7, y0: -0.5, y1: 4.5 };
  const STEP = 0.25, CHECKS = 3, STREAK = 3, EPS = 1e-9;
  const WIDEST = 3 / Math.sqrt(5);
  const EIGHT = DATA.messages.map(([name, a, b, y]) => ({ name, x: [a, b], y }));

  const weekMessages = wk => [
    ...wk.junk.map(x => ({ name: `(${x[0]}, ${x[1]})`, x, y: 1 })),
    ...wk.keep.map(x => ({ name: `(${x[0]}, ${x[1]})`, x, y: -1 })),
  ];
  const list = names => (names.length < 2 ? names[0] || '' : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

  function judge([p, q], msgs) {
    const dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy);
    const sides = [1, -1].map(k => {
      const u = [k * dy / len, -k * dx / len], c = -(u[0] * p[0] + u[1] * p[1]);
      const signed = msgs.map(m => m.y * (u[0] * m.x[0] + u[1] * m.x[1] + c));
      return { u, c, signed, lo: Math.min(...signed), wrong: msgs.filter((_, i) => signed[i] <= EPS).map(m => m.name) };
    });
    const [a, b] = sides;
    const s = a.wrong.length < b.wrong.length ? a : b.wrong.length < a.wrong.length ? b : a.u[0] >= b.u[0] ? a : b;
    s.setters = msgs.filter((_, i) => s.signed[i] <= s.lo + 1e-6).map(m => m.name);
    return s;
  }

  function plane(w, h) {
    const k = Math.max(1, Math.min((w - 8) / (VIEW.x1 - VIEW.x0), (h - 8) / (VIEW.y1 - VIEW.y0)));
    const ox = (w - (VIEW.x1 - VIEW.x0) * k) / 2, oy = h - (h - (VIEW.y1 - VIEW.y0) * k) / 2;
    return {
      k, X: a => ox + (a - VIEW.x0) * k, Y: b => oy - (b - VIEW.y0) * k,
      inv: (px, py) => [(px - ox) / k + VIEW.x0, (oy - py) / k + VIEW.y0],
    };
  }
  const heightFor = w => Math.round((Math.min(w, 640) - 8) * (VIEW.y1 - VIEW.y0) / (VIEW.x1 - VIEW.x0) + 8);

  function clip(poly, f) {
    const out = [];
    poly.forEach((p, i) => {
      const q = poly[(i + 1) % poly.length], fp = f(p), fq = f(q);
      if (fp >= 0) out.push(p);
      if (fp * fq < 0) { const t = fp / (fp - fq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    });
    return out;
  }
  const CORNERS = [[VIEW.x0, VIEW.y0], [VIEW.x1, VIEW.y0], [VIEW.x1, VIEW.y1], [VIEW.x0, VIEW.y1]];
  function fill(s, P, poly, color, alpha) {
    if (poly.length < 3) return;
    const { ctx } = s;
    ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.beginPath();
    poly.forEach(([a, b], i) => (i ? ctx.lineTo(P.X(a), P.Y(b)) : ctx.moveTo(P.X(a), P.Y(b))));
    ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  }
  function line(s, P, u, c, color, width, dash = []) {
    const f = p => u[0] * p[0] + u[1] * p[1] + c, hits = [];
    CORNERS.forEach((p, i) => {
      const q = CORNERS[(i + 1) % 4], fp = f(p), fq = f(q);
      if (fp === 0) hits.push(p);
      else if (fp * fq < 0) { const t = fp / (fp - fq); hits.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    });
    if (hits.length > 1) s.pen.line(hits.slice(0, 2).map(([a, b]) => [P.X(a), P.Y(b)]), color, width, dash);
  }
  function base(s, P, msgs) {
    const { pen, c } = s, fig = size('--text-fig');
    for (let a = -1; a <= 7; a++) pen.line([[P.X(a), P.Y(VIEW.y0)], [P.X(a), P.Y(VIEW.y1)]], c.rule, a === 0 ? 1.2 : 0.4);
    for (let b = 0; b <= 4; b++) pen.line([[P.X(VIEW.x0), P.Y(b)], [P.X(VIEW.x1), P.Y(b)]], c.rule, b === 0 ? 1.2 : 0.4);
    for (let a = 1; a <= 6; a++) pen.text(String(a), P.X(a), P.Y(0) + 14, { color: c.soft, size: fig });
    for (let b = 1; b <= 4; b++) pen.text(String(b), P.X(0) - 7, P.Y(b) + 4, { color: c.soft, size: fig, align: 'right' });
    pen.text('“free” x₁ →', P.X(VIEW.x1) - 2, P.Y(VIEW.y0) - 4, { color: c.soft, size: fig, align: 'right' });
    pen.text('↑ “meeting” x₂', P.X(VIEW.x0) + 2, P.Y(VIEW.y1) + 12, { color: c.soft, size: fig, align: 'left' });
    return () => msgs.forEach(m => {
      const x = P.X(m.x[0]), y = P.Y(m.x[1]);
      if (m.y > 0) pen.dot(x, y, 5.5, c.ink); else { pen.dot(x, y, 5.5, c.paper); pen.ring(x, y, 5, c.ink, 2); }
      if (m.name.length === 1) pen.text(m.name, x + 8, y - 7, { color: c.ink, size: fig, align: 'left', weight: 600 });
    });
  }
  function knobs(s, P, pts, active, focused) {
    const { pen, c } = s;
    pts.forEach(([a, b], i) => {
      pen.dot(P.X(a), P.Y(b), 10, c.input, 0.25);
      pen.ring(P.X(a), P.Y(b), 10, c.input, 2.5);
      if (focused && i === active) pen.ring(P.X(a), P.Y(b), 15, c.input, 1.5);
    });
  }

  function dragger(canvas, get, set, enabled) {
    let held = null, active = 0, focused = false;
    const P = () => { const r = canvas.getBoundingClientRect(); return { r, P: plane(r.width, r.height) }; };
    const near = (cx, cy) => {
      const { r, P: p } = P();
      const d = get().map(([a, b]) => Math.hypot(cx - r.left - p.X(a), cy - r.top - p.Y(b)));
      const i = d[0] <= d[1] ? 0 : 1;
      return d[i] <= 30 ? i : null;
    };
    const move = (i, pt) => {
      const to = [clamp(Math.round(pt[0] / STEP) * STEP, HANDLE.x0, HANDLE.x1), clamp(Math.round(pt[1] / STEP) * STEP, HANDLE.y0, HANDLE.y1)];
      const other = get()[1 - i];
      if (Math.hypot(to[0] - other[0], to[1] - other[1]) < 0.5) return;
      if (to[0] === get()[i][0] && to[1] === get()[i][1]) return;
      set(i, to);
    };
    canvas.addEventListener('touchstart', e => { const t = e.touches[0]; if (enabled() && near(t.clientX, t.clientY) !== null) e.preventDefault(); }, { passive: false });
    canvas.addEventListener('touchmove', e => { if (held !== null) e.preventDefault(); }, { passive: false });
    canvas.addEventListener('pointerdown', e => {
      if (!enabled()) return;
      held = near(e.clientX, e.clientY);
      if (held === null) return;
      active = held; canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', e => {
      const { r, P: p } = P();
      if (held !== null) move(held, p.inv(e.clientX - r.left, e.clientY - r.top));
      canvas.style.cursor = held !== null ? 'grabbing' : enabled() && near(e.clientX, e.clientY) !== null ? 'grab' : '';
    });
    ['pointerup', 'pointercancel'].forEach(n => canvas.addEventListener(n, () => { held = null; }));
    const state = { get active() { return active; }, get focused() { return focused; }, redraw: () => {} };
    canvas.addEventListener('focus', () => { focused = true; state.redraw(); });
    canvas.addEventListener('blur', () => { focused = false; state.redraw(); });
    canvas.addEventListener('keydown', e => {
      if (!enabled()) return;
      const d = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, STEP], ArrowDown: [0, -STEP] }[e.key];
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); active = 1 - active; state.redraw(); return; }
      if (!d) return;
      e.preventDefault();
      const p = get()[active];
      move(active, [p[0] + d[0], p[1] + d[1]]);
    });
    return state;
  }

  function mountBase(id, template) {
    const host = document.getElementById(id);
    host.replaceChildren(document.getElementById(template).content.cloneNode(true));
    const $ = k => host.querySelector(`[data-k="${k}"]`);
    return { host, $ };
  }
  const say = (el, lines) => el.replaceChildren(...lines.map(t => { const d = document.createElement('div'); d.textContent = t; return d; }));

  function street() {
    const { $ } = mountBase('lab', 'street-lab'), canvas = $('stage');
    const fresh = () => ({ pts: DATA.start.map(p => p.slice()), moves: 0, best: 0, shown: false });
    const st = fresh();
    let drag = null;

    const stage = K.stage(canvas, s => {
      const P = plane(s.w, s.h), { c, pen } = s, j = judge(st.pts, EIGHT), m = Math.max(0, j.lo);
      const f = p => j.u[0] * p[0] + j.u[1] * p[1] + j.c;
      const reached = j.lo >= WIDEST - 1e-6;
      if (m > 0) fill(s, P, clip(clip(CORNERS, p => f(p) + m), p => m - f(p)), reached ? c.ok : c.accent, 0.16);
      const dots = base(s, P, EIGHT);
      if (st.shown) line(s, P, [2 / Math.sqrt(5), -1 / Math.sqrt(5)], -WIDEST, c.soft, 2, [9, 5]);
      if (m > 0) [m, -m].forEach(k => line(s, P, j.u, j.c + k, reached ? c.ok : c.accent, 2));
      line(s, P, j.u, j.c, c.ink, 2);
      knobs(s, P, st.pts, drag ? drag.active : 0, drag && drag.focused);
      dots();
      if (m > 0) j.setters.forEach(n => { const q = EIGHT.find(e => e.name === n); pen.ring(P.X(q.x[0]), P.Y(q.x[1]), 10, reached ? c.ok : c.accent, 2); });
    }, { height: heightFor });

    function message(j) {
      if (j.wrong.length) return `No street yet: ${list(j.wrong)} ${j.wrong.length === 1 ? 'is' : 'are'} on the wrong bank or on the center line. Get every message on its own side first.`;
      const junked = EIGHT.filter(m => m.y < 0 && j.u[0] * (m.x[0] + 1) + j.u[1] * m.x[1] + j.c > EPS).length;
      const word = junked ? `One extra “free” would send ${junked} keep message${junked === 1 ? '' : 's'} to junk.` : 'No keep message gets junked by one extra “free”.';
      if (j.lo >= WIDEST - 1e-6) return `There it is: 1.342 on each side, with B, E and G all touching the curbs. Nothing you drag will beat it. ${word} Why can’t anything beat it? Read on.`;
      if (j.lo > 1 + EPS) return `${word} You’re past 1, so no one-word edit can carry any of these eight across. There’s still more street to get.`;
      if (j.lo < 0.5) return `${word} That’s a tightrope, not a street: ${list(j.setters)} ${j.setters.length === 1 ? 'is' : 'are'} right at your feet.`;
      return `${word} But an edit of length ${fm(j.lo)} aimed straight at your line would reach it from ${list(j.setters)}, and a one-word edit has length 1.`;
    }

    function render() {
      const j = judge(st.pts, EIGHT);
      if (!j.wrong.length) st.best = Math.max(st.best, j.lo);
      $('result').replaceChildren();
      say($('result'), [
        j.wrong.length ? 'The street reaches: nothing yet' : `The street reaches ${fm(j.lo)} on each side, stopped by ${list(j.setters)}`,
        st.best > 0 ? `Your widest so far: ${fm(st.best)}` : '',
      ].filter(Boolean));
      $('why').textContent = message(j);
      $('key-svm').hidden = !st.shown;
      $('key-road').classList.toggle('reached', !j.wrong.length && j.lo >= WIDEST - 1e-6);
      if (st.shown || (!j.wrong.length && j.lo >= WIDEST - 1e-6)) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'street' }));
      $('show').hidden = st.shown || st.moves < 12 || st.best >= WIDEST - 1e-6;
      canvas.setAttribute('aria-label', `Eight messages and your line. Handles at (${st.pts[0].join(', ')}) and (${st.pts[1].join(', ')}). ${j.wrong.length ? `${j.wrong.length} on the wrong side.` : `Margin ${f3(j.lo)}.`} Arrows move handle ${drag ? drag.active + 1 : 1}, Enter switches.`);
      stage.redraw();
    }
    drag = dragger(canvas, () => st.pts, (i, to) => { st.pts[i] = to; st.moves += 1; render(); }, () => true);
    drag.redraw = render;
    $('reset').addEventListener('click', () => { Object.assign(st, fresh()); render(); });
    $('show').addEventListener('click', () => { st.shown = true; render(); $('reset').focus(); });
    render();
  }

  function promise() {
    const { host, $ } = mountBase('lab2', 'promise-lab'), canvas = $('stage');
    const show = K.hold(host);
    const st = { go: false, wi: 0, pts: null, from: '', checks: 0, last: null, streak: 0, done: false, solved: false, passes: [] };
    const week = () => DATA.weeks[st.wi];
    const msgs = () => weekMessages(week());
    const start = () => { st.pts = week().start.map(p => p.slice()); st.from = lineKey(judge(st.pts, msgs())); };
    start();
    let drag = null;

    const svm = () => {
      const n = Math.hypot(...week().svm), u = [week().svm[0] / n, week().svm[1] / n];
      const pj = msgs().map(m => u[0] * m.x[0] + u[1] * m.x[1]);
      const lo = Math.min(...pj.filter((_, i) => msgs()[i].y > 0)), hi = Math.max(...pj.filter((_, i) => msgs()[i].y < 0));
      return { u, c: -(lo + hi) / 2, m: (lo - hi) / 2 };
    };
    const moved = () => lineKey(judge(st.pts, msgs())) !== st.from;

    const stage = K.stage(canvas, s => {
      const P = plane(s.w, s.h), { c, pen } = s, all = msgs(), j = judge(st.pts, all);
      const passed = st.done && st.last && st.last.pass;
      fill(s, P, clip(CORNERS, p => j.u[0] * p[0] + j.u[1] * p[1] + j.c), c.paper2, 0.9);
      const dots = base(s, P, all);
      s.ctx.setLineDash([3, 4]);
      all.forEach(m => pen.ring(P.X(m.x[0]), P.Y(m.x[1]), P.k, c.soft, 1));
      s.ctx.setLineDash([]);
      const L = st.last;
      if (L && !moved() && !L.wrong.length) L.setters.forEach(n => {
        const q = all.find(e => e.name === n), color = L.pass ? c.ok : c.accent;
        const d = L.u[0] * q.x[0] + L.u[1] * q.x[1] + L.c;
        pen.line([[P.X(q.x[0]), P.Y(q.x[1])], [P.X(q.x[0] - d * L.u[0]), P.Y(q.x[1] - d * L.u[1])]], color, 3);
        pen.ring(P.X(q.x[0]), P.Y(q.x[1]), 10, color, 2);
      });
      if (passed) { const g = svm(); line(s, P, g.u, g.c, c.soft, 2, [9, 5]); }
      line(s, P, j.u, j.c, passed ? c.ok : c.ink, 2.5);
      knobs(s, P, st.pts, drag ? drag.active : 0, drag && drag.focused);
      dots();
    }, { height: heightFor });

    function message() {
      const L = st.last;
      if (!L) return moved()
        ? `When no circle is touched and every message is on its own side, press Check the promise. Checks left: ${CHECKS}.`
        : `Your line starts where the Perceptron left it. Drag the handles until no circle is touched. The Check button wakes up once your line has moved.`;
      if (moved() && !st.done) return `You’ve moved the line since the last check. Press Check the promise when you’re ready. Checks left: ${CHECKS - st.checks}.`;
      let why;
      if (L.wrong.length) why = `${L.wrong.length} message${L.wrong.length === 1 ? ' is' : 's are'} on the wrong side of your line or on it: ${list(L.wrong)}. The promise starts with a line that gets every message right.`;
      else if (L.pass) why = `Margin ${fm(L.lo)}, more than 1: no edit of one word or less carries any of these messages across. ${svm().m - L.lo < 1e-6 ? 'That’s hard-SVM’s own margin: you found the widest.' : fm(svm().m) === fm(L.lo) ? 'That’s a hair under hard-SVM’s margin, the dashed line.' : `Hard-SVM’s line, dashed, leaves ${f3(svm().m)}.`}`;
      else why = `Margin ${fm(L.lo)}, set by ${list(L.setters)}. That’s ${Math.abs(L.lo - 1) < 1e-9 ? 'exactly 1, and the promise needs more' : 'less than 1'}: your line ${Math.abs(L.lo - 1) < 1e-9 ? 'touches' : 'cuts'} ${L.setters.length === 1 ? 'that circle' : 'those circles'}.`;
      if (L.pass && st.streak >= STREAK) why += ` That’s ${st.streak} weeks in a row.`;
      else if (L.pass) why += ` ${st.streak} of ${STREAK} weeks in a row.`;
      else if (st.done) why += ` That was check ${CHECKS} of ${CHECKS}: nothing ships this week, and the streak starts again.`;
      else why += ` Check ${st.checks} of ${CHECKS}. Move your line, and the Check button wakes up again.`;
      return why;
    }

    function render() {
      $('streak').textContent = `${week().name} · checks left: ${CHECKS - st.checks} of ${CHECKS} · weeks in a row: ${st.solved ? st.streak : `${st.streak} of ${STREAK}`}`;
      $('check').disabled = st.done || !moved();
      $('another').hidden = !st.done;
      $('another').textContent = st.solved ? 'Play another week' : st.last && st.last.pass ? 'Next week' : 'Try the next week';
      say($('result'), st.last ? [`Last check: ${st.last.wrong.length ? `${st.last.wrong.length} wrong` : `margin ${fm(st.last.lo)}, ${st.last.pass ? 'promise kept' : 'promise broken'}`}`] : ['Not checked yet']);
      $('why').textContent = message();
      $('key-svm').hidden = !(st.done && st.last && st.last.pass);
      $('win').hidden = !st.solved;
      if (st.solved) $('win-rounds').textContent = st.passes.slice(-STREAK).map(z => `${z.name}: margin ${fm(z.m)}`).join('. ') + '.';
      canvas.setAttribute('aria-label', `${week().name}: eight messages, each with a circle of radius 1, and your line. Handles at (${st.pts[0].join(', ')}) and (${st.pts[1].join(', ')}). Arrows move handle ${drag ? drag.active + 1 : 1}, Enter switches.`);
      stage.resize();
    }

    drag = dragger(canvas, () => st.pts, (i, to) => { st.pts[i] = to; render(); }, () => st.go && !st.done);
    drag.redraw = render;
    $('check').addEventListener('click', () => {
      if (st.done || !moved()) return;
      const j = judge(st.pts, msgs()), pass = !j.wrong.length && j.lo > 1 + EPS;
      st.last = { ...j, pass }; st.from = lineKey(j); st.checks += 1;
      if (pass) {
        st.done = true; st.streak += 1; st.passes.push({ name: week().name, m: j.lo });
        if (st.streak >= STREAK) st.solved = true;
      } else if (st.checks >= CHECKS) { st.done = true; st.streak = 0; st.solved = false; st.passes = []; }
      render();
      if (pass && st.streak === STREAK) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      if (st.done) $('another').focus();
    });
    $('another').addEventListener('click', () => {
      Object.assign(st, { wi: (st.wi + 1) % DATA.weeks.length, checks: 0, last: null, done: false });
      start(); render(); canvas.focus({ preventScroll: true });
    });

    const q = document.createElement('div');
    $('ask').append(q); $('ask').className = 'k-predict';
    K.ask(q, {
      question: 'One guess before you start. Go back to the first eight messages and take the upright line x₁ = 2, halfway between the keep messages (at most 1 “free”) and the junk ones (at least 3). Does it keep the promise, with every message more than one word from the line?',
      options: [['yes', 'yes, every one-word edit stays on its side'], ['on', 'no, some one-word edits land right on the line'], ['sep', 'no, it doesn’t even separate']],
      right: 'on',
      hints: {
        yes: 'Yes would need every message more than one word from the line. How many “free” separate B, G and H from x₁ = 2?',
        sep: 'Every junk message has at least 3 “free” and every keep message at most 1. Which side of x₁ = 2 is each one on?',
      },
      explain: 'No: its margin is exactly 1. B, G and H each sit one “free” from x₁ = 2, so B with one “free” removed, and G and H with one added, land right on the line. A score of exactly 0 counts as a mistake in training, though the live filter would call it keep. The promise needs more than 1. Now the new weeks.',
      onSolved: () => { st.go = true; show('go'); render(); },
      focusAfter: () => canvas,
    });
    render();
  }

  street();
  promise();
})();
