/* Courier drawing adapted from the iwrzwr visual archive, Cell Courier (Plotter Logic). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, M = window.TreeModel, D = window.LAB_DATA;
  const root = document.documentElement;
  const px = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const num = v => v.toLocaleString('en-US');
  const f3 = v => v.toFixed(3);
  const pc = v => `${(v * 100).toFixed(1)}%`;
  const ease = u => 1 - (1 - u) ** 3;
  const mod = (a, b) => ((a % b) + b) % b;

  const GAIN_NAMES = [['err', 'Training error'], ['info', 'Information gain'], ['gini', 'Gini index']];
  const GAIN_SHORT = { err: 'training error', info: 'information gain', gini: 'Gini index' };
  const DEPTHS = [Infinity, 1, 2, 3, 4, 5, 6];
  const depthText = d => (d === Infinity ? 'no depth limit' : `depth limit ${d}`);
  const FORMS = [[[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]], [[0, 0], [2, 0], [1, 1], [2, 1], [1, 2]], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 2]], [[1, 0], [0, 1], [1, 1], [0, 2], [2, 2]]];
  const PHRASE = { 0: ['the subject says FREE', 'no FREE'], 1: ['there is a link', 'no link'], 2: ['the sender is unknown', 'the sender is known'], 3: ['sent at night', 'not at night'] };
  const phrase = (i, v) => (PHRASE[i] ? PHRASE[i][v ? 0 : 1] : `x${i + 1} ${v ? 'present' : 'absent'}`);
  const plan = n => Math.ceil(((n + 1) * M.B + Math.log(2 / D.delta)) / (2 * (D.target - D.cushion) ** 2));
  const planTop = n => Math.floor(plan(n) * D.within);
  const chanceText = v => (v < 0.01 ? 'under 1%' : v > 0.99 ? 'over 99%' : `${Math.round(v * 100)}%`);

  const worlds = new Map();
  const world = seed => { if (!worlds.has(seed)) worlds.set(seed, M.draw(D.budget, seed)); return worlds.get(seed); };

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

  function layout(T) {
    const out = [], edges = [];
    let leafIx = 0;
    const walk = (t, d, parent, side) => {
      const me = { t, d, leaf: typeof t === 'number' };
      out.push(me);
      if (parent) edges.push([parent, me, side]);
      if (me.leaf) me.x = leafIx++;
      else { walk(t[1], d + 1, me, 'yes'); walk(t[2], d + 1, me, 'no'); }
      return me;
    };
    const r = walk(T, 0, null, null);
    const fix = n => { if (n.leaf) return n.x; const kids = edges.filter(e => e[0] === n).map(e => fix(e[1])); n.x = (kids[0] + kids[1]) / 2; return n.x; };
    fix(r);
    return { nodes: out, edges, leaves: leafIx, depth: Math.max(...out.map(n => n.d)), root: r };
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('tree-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const fresh = () => ({ gname: 'info', depth: Infinity, m: 1000, seed: D.act1Seed });
    const st = explore
      ? { predicted: false, pinned: null, paused: false, ...fresh() }
      : { predicted: false, gname: 'info', depth: Infinity, pruned: false, m: 300, wi: 0, tries: [], shipped: false, out: false, held: false, solved: false, last: null, won: 0, paused: false };
    let run = null, view = null, couriers = [], clock = 0, spawn = 0;

    function current() {
      const seed = explore ? st.seed : D.weekSeeds[st.wi % D.weekSeeds.length];
      return { seed, W: world(seed) };
    }
    function compute() {
      const { W, seed } = current();
      if (explore) run = { ...M.grow(W, st.m, { gname: st.gname, depth: st.depth }), seed, gname: st.gname, dlim: st.depth };
      view = run ? layout(run.T) : null;
      couriers = [];
    }

    function treeBox(s) {
      const wide = s.w >= 560;
      return { x: 12, y: 30, w: s.w - 24, h: wide ? 200 : 180 };
    }
    function barsBox(s) { const t = treeBox(s); return { x: 12, y: t.y + t.h + 26, w: s.w - 24 }; }
    const rowH = w => (w >= 560 ? 30 : 40);
    function heightFor(w) { const wide = w >= 560; return 30 + (wide ? 200 : 180) + 26 + 3 * rowH(w) + 34; }

    function place(n, B) {
      const lw = B.w / view.leaves, lh = view.depth ? (B.h - 40) / view.depth : 0;
      return [B.x + (n.x + 0.5) * lw, B.y + 10 + n.d * lh];
    }
    const small = () => view && view.nodes.length <= 31;

    function drawGrid(s, B) {
      const step = 12;
      for (let x = B.x; x <= B.x + B.w; x += step) for (let y = B.y; y <= B.y + B.h; y += step) s.pen.rect(x, y, 1, 1, s.c.ink, 0.14);
    }

    function drawTree(s) {
      const B = treeBox(s), fs = px('--text-fig');
      drawGrid(s, B);
      if (!view) {
        s.pen.text(explore ? 'The tree appears once you have predicted.' : 'Train a tree to see it here.', s.w / 2, B.y + B.h / 2, { color: s.c.soft, size: fs + 1, font: 'ui' });
        return;
      }
      const head = small() ? `${run.n} nodes, ${run.leaves} leaves` : s.w < 560 ? `${num(run.n)} nodes: dark dots junk, pale dots keep` : `${num(run.n)} nodes, ${num(run.leaves)} leaves: too many to label; dark dots are junk leaves, pale dots keep leaves`;
      s.pen.text(head, B.x, 18, { align: 'left', color: s.c.soft, size: fs, font: 'ui' });
      const pos = new Map(view.nodes.map(n => [n, place(n, B)]));
      view.edges.forEach(([a, b, side]) => {
        const [x0, y0] = pos.get(a), [x1, y1] = pos.get(b);
        s.pen.line([[x0, y0], [x1, y1]], s.c.ink, small() ? 1.2 : 1, [], small() ? 0.7 : 0.32);
        if (small() && Math.abs(x1 - x0) >= 40) {
          const mx = (x0 + x1) / 2 + (side === 'yes' ? -10 : 10), my = (y0 + y1) / 2;
          s.pen.text(side, mx, my, { color: s.c.soft, size: fs, font: 'ui', align: side === 'yes' ? 'right' : 'left' });
        }
      });
      view.nodes.forEach(n => {
        const [x, y] = pos.get(n);
        if (small()) {
          if (n.leaf) {
            const r = 6;
            if (n.t === 1) s.pen.rect(x - r, y - r, 2 * r, 2 * r, s.c.ink);
            else { s.pen.rect(x - r, y - r, 2 * r, 2 * r, s.c.paper); s.ctx.strokeStyle = s.c.ink; s.ctx.lineWidth = 1.5; s.ctx.strokeRect(x - r + 0.75, y - r + 0.75, 2 * r - 1.5, 2 * r - 1.5); }
            if (view.leaves <= 8) s.pen.text(n.t ? 'junk' : 'keep', x, y + r + fs + 2, { color: s.c.soft, size: fs, font: 'mono' });
          } else {
            const label = M.name(n.t[0]);
            s.ctx.font = `500 ${fs + 1}px ${getComputedStyle(root).getPropertyValue('--font-mono').trim()}`;
            const w = Math.max(24, s.ctx.measureText(label).width + 12), h = fs + 9;
            s.pen.rect(x - w / 2, y - h / 2, w, h, s.c.paper);
            s.ctx.strokeStyle = s.c.ink; s.ctx.lineWidth = 1.5;
            s.ctx.beginPath(); s.ctx.roundRect(x - w / 2, y - h / 2, w, h, px('--radius-sm')); s.ctx.stroke();
            s.pen.text(label, x, y + fs / 2 - 1, { color: s.c.ink, size: fs + 1, font: 'mono', weight: 500 });
          }
        } else if (n.leaf) {
          s.pen.rect(x - 1.5, y - 1.5, 3, 3, s.c.ink, n.t ? 0.95 : 0.35);
        } else s.pen.rect(x - 1, y - 1, 2, 2, s.c.ink, 0.8);
      });
      if (!K.reduced.matches && !st.paused) couriers.forEach(c => drawCourier(s, c, pos));
    }

    function pathOf(k) {
      const { W } = current(), x = W.X[k], path = [view.root];
      let n = view.root;
      while (!n.leaf) {
        const side = x[n.t[0]] === 1 ? 'yes' : 'no';
        n = view.edges.find(e => e[0] === n && e[2] === side)[1];
        path.push(n);
      }
      return path;
    }
    function drawCourier(s, c, pos) {
      const pts = c.path.map(n => pos.get(n)), segs = pts.length - 1;
      const u = ease(Math.min(1, c.t)) * segs, i = Math.min(segs - 1, Math.floor(u)), r = u - i;
      const [x0, y0] = pts[i], [x1, y1] = pts[Math.min(segs, i + 1)];
      const x = x0 + (x1 - x0) * r, y = y0 + (y1 - y0) * r - 12;
      const shape = FORMS[mod(c.form + Math.floor(c.t * 6), 4)], color = c.flip ? s.c.accent : s.c.ink;
      shape.forEach(([cx, cy]) => s.pen.rect(x - 4 + cx * 3, y - 4 + cy * 3, 2, 2, color, c.t > 1 ? Math.max(0, 2 - c.t) : 0.9));
    }

    function drawBars(s) {
      const B = barsBox(s), fs = px('--text-fig'), wide = s.w >= 560, labelW = wide ? 124 : 0, valW = wide ? 112 : 0, rh = rowH(s.w), top = wide ? 0 : 16;
      const x0 = B.x + labelW, bw = B.w - labelW - valW, X = v => x0 + Math.min(1, Math.max(0, v)) * bw;
      const hideLD = !explore && !(st.last && st.last.shipped);
      const rows = run ? [['empirical risk', run.LS, s.c.soft], ['true risk', hideLD ? null : run.LD, s.c.accent], ['bound', run.bound, !explore && run.bound <= D.target && run.leaves <= D.leafLimit ? s.c.ok : s.c.ink]] : [['empirical risk', null], ['true risk', null], ['bound', null]];
      rows.forEach(([lab, v, color], k) => {
        const y = B.y + k * rh + top;
        s.pen.text(lab, B.x, wide ? y + 12 : y - 4, { align: 'left', color: s.c.ink, size: fs + 1, font: 'ui' });
        s.pen.rect(x0, y + 2, bw, 12, s.c.paper2);
        if (v !== null && v !== undefined) {
          s.pen.rect(x0, y + 2, X(v) - x0, 12, color, 0.9);
          s.pen.text(`${f3(v)}${v > 1 ? ' past the bar' : ''}`, B.x + B.w, wide ? y + 12 : y - 4, { align: 'right', color: s.c.ink, size: fs, font: 'mono' });
        } else s.pen.text(lab === 'true risk' && run ? 'hidden' : '?', B.x + B.w, wide ? y + 12 : y - 4, { align: 'right', color: s.c.soft, size: fs, font: 'mono' });
        if (explore && st.pinned) {
          const pv = [st.pinned.LS, st.pinned.LD, st.pinned.bound][k];
          s.pen.line([[X(pv), y - 2], [X(pv), y + 18]], s.c.input, 2, [3, 2]);
        }
      });
      const yA = B.y + 3 * rh + top - (wide ? 4 : 10);
      const ref = explore ? [0.1, s.c.soft] : [D.target, s.c.ink];
      s.pen.line([[X(ref[0]), wide ? B.y - 4 : B.y + top], [X(ref[0]), yA]], ref[1], 1.5, [4, 3]);
      [0, 0.5, 1].forEach(v => s.pen.text(v === 0 ? '0' : v === 1 ? '1' : '0.5', X(v), yA + 16, { color: s.c.soft, size: fs, font: 'mono', align: v === 0 ? 'left' : v === 1 ? 'right' : 'center' }));
    }

    const stage = K.stage(canvas, s => { drawTree(s); drawBars(s); }, { height: heightFor });
    const loop = K.loop(host, dt => {
      if (!view || st.paused) { loop.stop(); return; }
      clock += dt; spawn -= dt;
      if (spawn <= 0 && couriers.length < 6) {
        const { W } = current(), k = Math.floor(Math.random() * run.m);
        couriers.push({ path: pathOf(k), t: 0, form: k % 4, flip: W.Y[k] !== M.f(W.X[k]) });
        spawn = 0.45;
      }
      couriers.forEach(c => { c.t += dt / 1.8; });
      couriers = couriers.filter(c => c.t < 2);
      stage.redraw();
    });
    const animate = () => { if (view && !st.paused && !K.reduced.matches) loop.start(); };

    function exploreWhy(r) {
      if (!st.predicted) return 'Answer the question above to open the lab. Until then nothing moves.';
      const parts = [];
      const full = st.depth === Infinity;
      if (!full && st.depth <= 2) parts.push(`A tree with depth limit ${st.depth} asks at most ${st.depth} question${st.depth > 1 ? 's' : ''} per message, and the junk rule needs three on its longest path: unknown sender, then FREE, then link. Whatever the labels, it is wrong on part of the mail: true risk ${f3(r.LD)}.`);
      else if (r.LS === 0) parts.push(`Empirical risk 0: ${GAIN_SHORT[st.gname]} kept splitting until every leaf was pure, so each misclicked label grew its own branch${K.reduced.matches || st.paused ? '' : ' (watch the amber messages)'}. True risk ${f3(r.LD)} is ${r.LD > 0.2 ? 'more than twice' : 'well above'} the noise floor 0.1, and the bound charges for all ${num(r.n)} nodes: ${f3(r.bound)}.`);
      else if (Math.abs(r.LD - 0.1) < 1e-12) parts.push(`True risk exactly 0.100, the noise floor: this tree agrees with the auditor’s rule on every message. Its ${r.n} nodes cost a size term of ${f3(r.size)} at ${num(r.m)} labels.`);
      else parts.push(`With ${depthText(st.depth)} the tree stops early: ${num(r.n)} nodes, empirical risk ${f3(r.LS)}, true risk ${f3(r.LD)}, bound ${f3(r.bound)}.`);
      if (st.gname === 'err' && full) parts.push('Training error goes blind on splits that do not flip a majority, so its trees grow bigger.');
      if (r.bound > 1) parts.push('A bound above 1 promises nothing: every risk is at most 1.');
      if (st.m === 50) parts.push('This is the left end of the slider: 50 labels.');
      if (st.m === 2000) parts.push('This is the right end of the slider: the whole budget of 2,000 labels.');
      return parts.join(' ');
    }

    const describe = r => `${GAIN_SHORT[r.gname]}, ${depthText(r.dlim)}${r.pruned ? ', pruned' : ''}, ${num(r.m)} labels`;

    function exploreRender() {
      const on = st.predicted, r = run;
      host.querySelectorAll('[data-gain]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.gain === st.gname)); b.disabled = !on; });
      host.querySelectorAll('[data-depth]').forEach(b => { b.setAttribute('aria-pressed', String(Number(b.dataset.depth) === (st.depth === Infinity ? 0 : st.depth))); b.disabled = !on; });
      $('m').disabled = !on; $('m').value = String(st.m); $('m-out').textContent = num(st.m);
      ['pin', 'reset', 'resample', 'pause'].forEach(k => { $(k).disabled = !on; });
      $('pause').setAttribute('aria-pressed', String(st.paused));
      $('key-pin').hidden = !st.pinned;
      const lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else {
        lines.push(div([`${describe(r)} · draw ${st.seed + 1}`]));
        lines.push(div([`${num(r.n)} nodes · ${num(r.leaves)} leaves · depth ${r.depth}`]));
        lines.push(div([`empirical risk ${f3(r.LS)} · true risk `, ['span', f3(r.LD), r.LD > 0.1 + 1e-12 ? 'changed' : ''], ` · bound ${f3(r.bound)}`]));
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = exploreWhy(r);
      $('compare').hidden = !st.pinned;
      if (st.pinned && r) {
        const q = st.pinned;
        $('compare').textContent = `Pinned: ${q.text}: ${num(q.n)} nodes, empirical risk ${f3(q.LS)}, true risk ${f3(q.LD)}, bound ${f3(q.bound)}. Now: ${num(r.n)} nodes, true risk ${f3(r.LD)}, bound ${f3(r.bound)}.${Math.abs(q.LD - r.LD) < 1e-12 ? ' The same true risk as the pin.' : r.LD < q.LD ? ' Lower true risk than the pin.' : ' Higher true risk than the pin.'}${Math.abs(q.bound - r.bound) < 1e-12 ? '' : r.bound < q.bound ? ' A tighter certificate.' : ' A looser certificate.'}`;
      }
      canvas.setAttribute('aria-label', !on ? 'The tree lab, waiting for your prediction.' : `Tree grown with ${describe(r)}: ${r.n} nodes, ${r.leaves} leaves, empirical risk ${f3(r.LS)}, true risk ${f3(r.LD)}, bound ${f3(r.bound)}.`);
    }

    function verdict(r) {
      const T = D.target, p = plan(r.n), top = planTop(r.n);
      const cert = r.bound <= T, fits = r.leaves <= D.leafLimit;
      const chance = M.binomCdf(Math.floor((T - r.size) * r.m + 1e-9), r.m, r.LD);
      const v = { cert, fits, plan: p, top, chance, ship: false, held: false };
      if (!fits) v.text = `The auditors can’t sign ${num(r.leaves)} rules; their limit is ${D.leafLimit}.${cert ? '' : ` Its bound is ${f3(r.bound)} as well.`}`;
      else if (!cert) {
        if (r.LS < 0.05) v.text = `Empirical risk ${f3(r.LS)}, but at ${num(r.n)} nodes the size term alone is ${f3(r.size)}.`;
        else if (r.LS > 0.15) v.text = `This tree is small, but it is wrong on ${pc(r.LS)} of the labels: it can’t express the junk rule.`;
        else if (r.m >= p && r.m <= top) { v.held = true; v.text = `Your plan was right: this week’s tree came out at empirical risk ${f3(r.LS)}, above the ${D.cushion} your team planned for, which happens in ${chanceText(1 - chance)} of weeks at this size. No certificate this week, but nobody blames the plan.`; }
        else v.text = `Almost: the size term is ${f3(r.size)} at ${num(r.m)} labels, and with empirical risk ${f3(r.LS)} the bound is ${f3(r.bound)}.`;
      } else if (p > D.budget) v.text = `Certified ${f3(r.bound)} ≤ ${T} this time, but your team’s plan for a ${r.n}-node tree needs more labels than the ${num(D.budget)} budget: at ${num(r.m)} labels a tree like this certifies in only ${chanceText(chance)} of weeks.`;
      else if (r.m < p) v.text = `Certified ${f3(r.bound)} ≤ ${T} this time, but with fewer labels than your team’s plan: at ${num(r.m)} labels a tree like this one certifies in only ${chanceText(chance)} of weeks. Plan the labels before you buy them.`;
      else if (r.m > top) v.text = `Certified ${f3(r.bound)} ≤ ${T}, but with ${num(r.m)} labels: your users pay for every label, and operations refuses more than 2% above your team’s plan.`;
      else { v.ship = true; v.text = `Certified: true risk at most ${f3(r.bound)} with probability 0.95, in ${r.leaves} readable rules, from ${num(r.m)} labels, as your team planned.`; }
      return v;
    }

    function submit() {
      if (!st.predicted || st.shipped || st.out) return;
      const raw = $('m2').value.trim().replace(/[,\s]/g, ''), m = Number(raw);
      if (!/^\d+$/.test(raw) || m < 50 || m > D.budget) { st.last = { kind: 'bad' }; render(); return; }
      const { W, seed } = current();
      const r = { ...M.grow(W, m, { gname: st.gname, depth: st.depth, pruned: st.pruned }), seed, gname: st.gname, dlim: st.depth, pruned: st.pruned };
      const v = verdict(r);
      r.full = M.grow(W, m, { gname: st.gname }).leaves;
      Object.assign(r, v, { kind: 'try', shipped: v.ship });
      run = r; view = layout(r.T); couriers = [];
      st.tries.push(r); st.last = r;
      if (v.ship) { st.shipped = true; st.solved = true; st.won += 1; }
      else if (v.held) { st.out = true; st.held = true; }
      else if (st.tries.length >= D.tries) st.out = true;
      render(); animate();
      if (st.solved) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      (st.solved ? $('another') : st.out ? $('advance') : $('submit')).focus();
    }

    let counting = 0;
    function countDown(el, from, to, id) {
      if (el.dataset.run === String(id)) return;
      el.dataset.run = String(id);
      cancelAnimationFrame(counting);
      if (K.reduced.matches) { el.textContent = String(to); return; }
      const t0 = performance.now(), span = 1400;
      const step = t => { const u = Math.min(1, (t - t0) / span); el.textContent = String(Math.round(from + (to - from) * ease(u))); if (u < 1) counting = requestAnimationFrame(step); };
      counting = requestAnimationFrame(step);
    }

    function fixRender() {
      const on = st.predicted, done = st.shipped || st.out;
      $('task-text').textContent = `Week ${st.wi + 1}. The auditors sign a single tree with at most ${D.leafLimit} leaves whose description-length bound at δ = ${D.delta} is at most ${D.target}. Your users label this week’s mail in order, at most ${num(D.budget)} messages, and pay for every label, so your team plans before buying: as if the tree you ship will come out at empirical risk ${D.cushion} (the noise floor plus a cushion of 0.02), buy the fewest labels at which that tree’s bound reaches ${D.target}. Operations refuses more than 2% above that plan. Three submissions a week.`;
      $('streak').textContent = `week ${st.wi + 1} · submission ${Math.min(st.tries.length + (done ? 0 : 1), D.tries)} of ${D.tries} · target ${D.target} · at most ${D.leafLimit} leaves · budget ${num(D.budget)} labels`;
      host.querySelectorAll('[data-gain]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.gain === st.gname)); b.disabled = !on || done; });
      host.querySelectorAll('[data-depth]').forEach(b => { b.setAttribute('aria-pressed', String(Number(b.dataset.depth) === (st.depth === Infinity ? 0 : st.depth))); b.disabled = !on || done; });
      $('prune').setAttribute('aria-pressed', String(st.pruned));
      ['prune', 'm2', 'm2-slide', 'submit'].forEach(k => { $(k).disabled = !on || done; });
      $('pause').setAttribute('aria-pressed', String(st.paused)); $('pause').disabled = !view;
      $('advance').hidden = !(st.out && !st.solved);
      $('another').hidden = !st.solved;
      const p = st.last, lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else if (!p || p.kind !== 'try') lines.push(div([`${GAIN_SHORT[st.gname]}, ${depthText(st.depth)}${st.pruned ? ', pruned' : ''}, ${$('m2').value || '?'} labels: not trained yet`]));
      else {
        lines.push(div([`${describe(p)} · ${num(p.n)} nodes · `, ['span', `${num(p.leaves)} leaves`, p.fits ? '' : 'changed']]));
        lines.push(div([`empirical risk ${f3(p.LS)} + size term ${f3(p.size)} = bound `, ['span', f3(p.bound), p.ship ? 'k-pass' : p.cert && p.fits ? '' : 'changed'], ` · target ${D.target}`]));
        if (p.shipped) lines.push(div(['true risk, revealed now: ', ['span', f3(p.LD), 'k-pass']]));
      }
      $('result').replaceChildren(...lines);
      let why;
      if (!on) why = 'Answer the question above to open the controls.';
      else if (p && p.kind === 'bad') why = `Type a whole number of labels from 50 to ${num(D.budget)}.`;
      else if (!p) why = 'Choose the gain, a depth limit or none, whether to prune, and how many labels to buy, then press Train and submit. Work out the labels from the bound before you buy them: each submission is one of three this week.';
      else {
        why = p.text;
        if (st.solved) why += ` The exact true risk, which the auditors never needed, is ${f3(p.LD)}: below the certificate, as it should be.`;
        else if (st.held) why += ' Press Next week.';
        else if (st.out) why += ` That was submission ${D.tries} of ${D.tries}: this week the filter is not signed. Press Next week.`;
        else why += ` Submission ${st.tries.length} of ${D.tries}.`;
      }
      $('why').textContent = why;
      $('win').hidden = !st.solved;
      if (st.solved) {
        rich($('win-cert'), ['Certified: true risk at most ', ['b', f3(p.bound)], ' with probability 0.95, from ', ['b', num(p.m)], ' labels, in these rules:']);
        const ol = $('win-rules'); ol.replaceChildren();
        M.rules(p.T).forEach(rule => { const li = document.createElement('li'); li.textContent = `${rule.path.map(([i, v]) => phrase(i, v)).join(', ') || 'every message'}: ${rule.label ? 'junk' : 'keep'}.`; ol.append(li); });
        countDown($('win-now'), p.full, p.leaves, String(st.won));
        $('win-story').textContent = `Unpruned, ${GAIN_SHORT[p.gname]} on the same ${num(p.m)} labels grows ${num(p.full)} leaves, one rule each. Pruned with the bound, ${p.leaves} rules remain, and the compliance office can read every decision the filter makes.`;
      }
      canvas.setAttribute('aria-label', !p || p.kind !== 'try' ? `Week ${st.wi + 1}: no tree trained yet.` : `Week ${st.wi + 1}: ${describe(p)}, ${p.n} nodes, ${p.leaves} leaves, bound ${f3(p.bound)}.`);
    }

    function render() { if (explore) exploreRender(); else fixRender(); stage.resize(); }

    function buttons(group, items, attr, onPick) {
      items.forEach(([v, t]) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.dataset[attr] = v;
        b.addEventListener('click', () => onPick(v));
        $(group).append(b);
      });
    }
    const depthItems = DEPTHS.map(d => [d === Infinity ? 0 : d, d === Infinity ? 'None' : String(d)]);
    const toDepth = v => (Number(v) === 0 ? Infinity : Number(v));
    $('pause').addEventListener('click', () => { st.paused = !st.paused; if (st.paused) couriers = []; render(); animate(); });

    if (explore) {
      ['task', 'fix-controls', 'advance', 'another', 'win'].forEach(k => { $(k).hidden = true; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const r0 = D.act1;
      K.ask(q, {
        question: 'Predict first. ID3 with information gain is given 1,000 labelled messages and returns a tree with empirical risk 0. About what is its true risk?',
        options: [['0', 'About 0'], ['0.1', 'About 0.1'], ['0.2', 'About 0.2'], ['0.5', 'About 0.5']],
        right: '0.2',
        hints: {
          0: 'Empirical risk 0 means the tree agrees with every training label, misclicks included. A fresh message is misclicked one time in ten as well: can any filter avoid those?',
          0.1: '0.1 is the floor, and only a tree that matches the auditor’s rule everywhere reaches it. This tree also agrees with every misclicked training label. What happens to the fresh messages that follow those labels down the tree?',
          0.5: '0.5 is a coin toss. Near the root, the tree still asks the questions that decide most messages. Is it really guessing?',
        },
        explain: `On this draw the tree has ${r0.n} nodes and fits all 1,000 labels, but its true risk is ${f3(r0.LD)}: every misclicked label grew its own branch, and fresh messages that fall into those branches inherit the misclick. That is more than twice the noise floor of 0.1 that every filter pays. The lab now shows this tree: move the slider and watch its size and its two risks.`,
        onSolved: () => { st.predicted = true; compute(); render(); animate(); document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' })); },
        focusAfter: () => $('m'),
      });
      buttons('gains1', GAIN_NAMES, 'gain', v => { st.gname = v; compute(); render(); animate(); });
      buttons('depths', depthItems, 'depth', v => { st.depth = toDepth(v); compute(); render(); animate(); });
      $('m').addEventListener('input', () => { st.m = Number($('m').value); compute(); render(); animate(); });
      $('resample').addEventListener('click', () => { st.seed += 1; compute(); render(); animate(); });
      $('pin').addEventListener('click', () => { st.pinned = { text: `${describe(run)}, draw ${st.seed + 1}`, n: run.n, LS: run.LS, LD: run.LD, bound: run.bound }; render(); });
      $('reset').addEventListener('click', () => { Object.assign(st, fresh(), { pinned: null }); compute(); render(); animate(); $('reset').focus(); });
    } else {
      $('key-floor').hidden = true; $('key-target').hidden = false;
      ['explore-controls', 'pin', 'jump', 'reset', 'resample', 'world-note'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls'].forEach(k => { $(k).hidden = false; });
      buttons('gains2', GAIN_NAMES, 'gain', v => { st.gname = v; render(); });
      buttons('depths2', depthItems, 'depth', v => { st.depth = toDepth(v); render(); });
      $('prune').addEventListener('click', () => { st.pruned = !st.pruned; render(); });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'One prediction before the first week. Instead of pruning, you stop ID3 at depth 2: at most 4 leaves, well inside the auditors’ limit. You train it on all 2,000 labels. Can its bound reach 0.25?',
        options: [['room', 'Yes, with room to spare'], ['just', 'Yes, just'], ['lucky', 'Only on a lucky draw'], ['never', 'No, on no draw']],
        right: 'never',
        hints: {
          room: 'Depth 2 means two questions per message. Write the junk rule as a chain of questions: how many does its longest path ask?',
          just: 'Which messages can a tree with two questions not tell apart? What share of the mail is that, and what does the size term add at 2,000 labels?',
          lucky: 'Luck moves the empirical risk by about 0.01 at 2,000 labels. How far below its true risk would a depth-2 tree’s empirical risk have to fall?',
        },
        explain: `The junk rule needs three questions on its longest path: unknown sender, then FREE, then link. Every tree of depth 2 disagrees with it on at least 1/8 of the mail (for example, it must guess on unknown senders without FREE, half of whom have a link), so its true risk is at least 0.1 + 0.8 × 1/8 = ${f3(D.depth2BestTrueRisk)}. Its 7 nodes cost 40 bits, a size term of ${D.sizeTerm7At2000.toFixed(4)} at 2,000 labels, so the bound sits near 0.30: over 100 draws it never went below ${f3(D.depth2MinBound)}. A depth limit can’t buy expressiveness the tree lacks. Now this week’s mail.`,
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => host.querySelector('[data-gain]'),
      });
      const syncM = () => { const m = Number($('m2').value.replace(/[,\s]/g, '')); if (m >= 50 && m <= D.budget) $('m2-slide').value = String(m); if (!st.last || st.last.kind === 'bad') st.last = null; render(); };
      $('m2').addEventListener('input', syncM);
      $('m2-slide').addEventListener('input', () => { $('m2').value = $('m2-slide').value; render(); });
      $('m2').addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });
      $('submit').addEventListener('click', submit);
      const next = () => {
        Object.assign(st, { wi: st.wi + 1, tries: [], shipped: false, out: false, held: false, solved: false, last: null });
        run = null; view = null; couriers = [];
        render(); host.querySelector('[data-gain]').focus();
      };
      $('advance').addEventListener('click', next);
      $('another').addEventListener('click', next);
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
