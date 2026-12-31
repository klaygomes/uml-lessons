/* Group drawing adapted from the iwrzwr visual archive, Factor Constellation (Plotter Logic). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, M = window.ClusterModel, DATA = window.LAB_DATA;
  const root = document.documentElement;
  const px = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const ease = u => 1 - (1 - u) ** 3;
  const num = (v, d = 1) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const PULSE = 0.32, STEP = 0.42, BATCHES = 5, SLACK = 0.05;

  function check(seed, method, opt) {
    const b = DATA.batches[seed], r = M.spec(b.pts, method, opt, seed);
    const cost = M.kCost(b.pts, M.canon(r.run.lab)), over = cost / b.best - 1;
    return { seed, ...r, cost, over, line3: over <= SLACK };
  }
  const passes = r => r.line1 && r.line2 && r.line3;
  const howFar = over => (Math.abs(over) < 0.0005 ? 'as much as the cheapest found' : over >= 1 ? `${(1 + over).toFixed(1)} times the cheapest found` : over >= 0 ? `${(100 * over).toFixed(1)}% over the cheapest found` : `${(-100 * over).toFixed(1)}% under the cheapest four groups found`);

  const METHODS = {
    single: { name: 'Single linkage', short: 'single linkage', controls: ['k'] },
    average: { name: 'Average linkage', short: 'average linkage', controls: ['k'] },
    max: { name: 'Max linkage', short: 'max linkage', controls: ['k'] },
    bound: { name: 'Single linkage, bound r', short: 'single linkage with bound r', controls: ['r'] },
    scaled: { name: 'Single linkage, scaled bound', short: 'single linkage with a scaled bound', controls: ['frac'] },
    kmeans: { name: 'k-means', short: 'k-means', controls: ['k', 'restarts', 'init'] },
  };
  const EXPLORE_METHODS = ['single', 'average', 'max'];
  const FIX_METHODS = ['average', 'single', 'max', 'bound', 'scaled', 'kmeans'];
  const INITS = { messages: 'k random messages', grid: 'k fixed spots on the square' };
  const KIND_LABEL = ['newsletters', 'invoices', 'scams', 'personal'];

  function settingText(st) {
    const m = st.method;
    if (m === 'bound') return `r = ${st.r.toFixed(1)}`;
    if (m === 'scaled') return `fraction ${st.frac.toFixed(2)}`;
    if (m === 'kmeans') return st.init === 'grid' ? `k = ${st.k}, fixed spots` : `k = ${st.k}, ${plural(st.restarts, 'run', 'runs')}`;
    return `k = ${st.k}`;
  }

  function ranking(lab) {
    const c = new Map();
    lab.forEach(l => c.set(l, (c.get(l) || 0) + 1));
    const order = [...c.keys()].sort((a, b) => c.get(b) - c.get(a) || lab.indexOf(a) - lab.indexOf(b));
    return { rank: new Map(order.map((l, i) => [l, i])), sizes: order.map(l => c.get(l)) };
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('cluster-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('label[data-for]').forEach(l => { l.htmlFor = uid + l.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');

    const st = {
      predicted: false, method: explore ? 'single' : 'average', k: 4, r: 1, frac: 0.1, restarts: 1, init: 'grid',
      bi: 0, rows: false, peek: false, paused: false,
      group: 0, ran: null, view: 0, certified: false, routed: 0, busy: false,
    };
    let cur = null, shown = null, anim = null;
    const show = K.hold(host);

    const batchSeed = i => (explore ? DATA.act1[i % DATA.act1.length] : DATA.act2[(st.group * BATCHES + i) % DATA.act2.length]);
    function dataset() {
      if (explore && st.rows) return { pts: DATA.rows, kinds: null, seed: 0, name: 'the twelve messages' };
      const seed = explore ? batchSeed(st.bi) : batchSeed(st.view), b = DATA.batches[seed];
      return { pts: b.pts, kinds: b.kinds, seed, name: explore ? (st.bi === 0 ? 'today’s batch' : `batch ${st.bi + 1}`) : `batch ${st.view + 1} of ${BATCHES}` };
    }
    const opts = () => ({ k: st.k, r: st.r, frac: st.frac, restarts: st.restarts, init: st.init });

    function decorate(run, ds) {
      const { rank, sizes } = ranking(run.lab);
      return { ...run, rank, sizes, ds, cost: M.kCost(ds.pts, M.canon(run.lab)) };
    }

    function compute(animate = true) {
      const ds = dataset();
      const run = M.cluster(ds.pts, st.method, opts(), ds.seed);
      const next = decorate(run, ds);
      next.method = st.method; next.setting = settingText(st);
      const prev = shown && shown.ds.pts === ds.pts ? shown : null;
      cur = next;
      startAnim(prev, animate);
    }

    function startAnim(prev, animate) {
      if (!animate || st.paused || K.reduced.matches) { anim = null; shown = cur; stage.resize(); return; }
      if (cur.steps && cur.method === 'kmeans') anim = { kind: 'kmeans', t: 0, prev };
      else anim = { kind: 'groups', t: 0, prev };
      shown = cur;
      loop.start();
    }

    function view() {
      const ds = shown ? shown.ds : dataset();
      const xs = ds.pts.map(p => p[0]), ys = ds.pts.map(p => p[1]);
      const lo = Math.min(0, ...xs, ...ys) - 0.6, hi = Math.max(ds.kinds ? 10 : 5, ...xs, ...ys) + 0.6;
      if (!ds.kinds) return { x0: -0.8, x1: 5.8, y0: -2.3, y1: 4.3, ticks: [0, 1, 2, 3, 4, 5], yticks: [0, 2] };
      return { x0: lo, x1: hi, y0: lo, y1: hi, ticks: [0, 5, 10], yticks: [0, 5, 10] };
    }

    function geom(sx) {
      const wide = sx.w >= 560, fs = px('--text-fig');
      const size = wide ? Math.min(sx.h - 64, Math.round(sx.w * 0.48)) : sx.w - 56;
      const plot = { x: 44, y: 26, s: size };
      const tally = wide
        ? { x: plot.x + size + 36, y: 34, w: sx.w - (plot.x + size + 36) - 8 }
        : { x: 12, y: plot.y + size + 62, w: sx.w - 20 };
      return { wide, fs, plot, tally };
    }

    function marker(P, ctx, x, y, r, rank, color, alpha = 1) {
      ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.setLineDash([]);
      const s = r * 0.9;
      switch (rank) {
        case 0: ctx.fillRect(x - s, y - s, 2 * s, 2 * s); break;
        case 1: ctx.beginPath(); ctx.arc(x, y, r - 0.5, 0, Math.PI * 2); ctx.stroke(); break;
        case 2: ctx.beginPath(); ctx.moveTo(x, y - r - 0.5); ctx.lineTo(x + r, y + r * 0.8); ctx.lineTo(x - r, y + r * 0.8); ctx.closePath(); ctx.fill(); break;
        case 3: ctx.strokeRect(x - s + 0.5, y - s + 0.5, 2 * s - 1, 2 * s - 1); break;
        case 4: ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.lineWidth = 2; ctx.stroke(); break;
        case 5: ctx.beginPath(); ctx.moveTo(x, y - r - 0.5); ctx.lineTo(x + r + 0.5, y); ctx.lineTo(x, y + r + 0.5); ctx.lineTo(x - r - 0.5, y); ctx.closePath(); ctx.fill(); break;
        default: ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function displayState() {
      if (!shown) return null;
      const n = shown.lab.length;
      if (!anim) return { ranks: shown.lab.map(l => shown.rank.get(l)), alpha: new Array(n).fill(1), active: -1, centers: shown.mu || null, filled: shown.sizes.map(() => 1) };
      if (anim.kind === 'groups') {
        const g = Math.floor(anim.t / PULSE), u = (anim.t % PULSE) / PULSE;
        const prevRank = anim.prev ? anim.prev.lab.map(l => anim.prev.rank.get(l)) : new Array(n).fill(-1);
        const ranks = shown.lab.map((l, i) => (shown.rank.get(l) < g ? shown.rank.get(l) : shown.rank.get(l) === g ? (u > 0.5 ? g : prevRank[i]) : prevRank[i]));
        const alpha = shown.lab.map(l => (shown.rank.get(l) === g ? 0.95 : 0.65));
        const filled = shown.sizes.map((_, i) => (i < g ? 1 : i === g ? ease(u) : 0));
        return { ranks, alpha, active: g, centers: null, filled };
      }
      const steps = shown.steps, i = Math.min(steps.length - 1, Math.floor(anim.t / STEP)), u = Math.min(1, (anim.t % STEP) / STEP);
      const s = steps[i], before = i > 0 ? steps[i - 1] : null;
      const mu = s.kind === 'update' && before ? s.mu.map((m, j) => [before.mu[j][0] + (m[0] - before.mu[j][0]) * ease(u), before.mu[j][1] + (m[1] - before.mu[j][1]) * ease(u)]) : s.mu;
      const ranks = s.lab.map(l => shown.rank.get(l) ?? -1);
      return { ranks, alpha: new Array(n).fill(0.85), active: -1, centers: mu, filled: shown.sizes.map(() => 1), step: i, steps: steps.length };
    }

    function draw(sx = stage) {
      const c = sx.c, P = sx.pen, ctx = sx.ctx, G = geom(sx), fs = G.fs, V = view();
      const ds = shown ? shown.ds : dataset();
      const X = x => G.plot.x + ((x - V.x0) / (V.x1 - V.x0)) * G.plot.s;
      const Y = y => G.plot.y + G.plot.s - ((y - V.y0) / (V.y1 - V.y0)) * G.plot.s;
      ctx.strokeStyle = c.rule; ctx.lineWidth = 1; ctx.setLineDash([]);
      ctx.strokeRect(G.plot.x + 0.5, G.plot.y + 0.5, G.plot.s - 1, G.plot.s - 1);
      V.ticks.forEach(t => { P.line([[X(t), G.plot.y + G.plot.s], [X(t), G.plot.y + G.plot.s + 4]], c.soft, 1); P.text(String(t), X(t), G.plot.y + G.plot.s + 6 + fs, { color: c.soft, size: fs }); });
      V.yticks.forEach(t => { P.line([[G.plot.x - 4, Y(t)], [G.plot.x, Y(t)]], c.soft, 1); P.text(String(t), G.plot.x - 7, Y(t) + fs / 3, { align: 'right', color: c.soft, size: fs }); });
      P.text('link share', G.plot.x + G.plot.s, G.plot.y + G.plot.s + 8 + 2 * fs, { align: 'right', color: c.soft, size: fs, font: 'ui' });
      P.text('payment score', G.plot.x, G.plot.y - 9, { align: 'left', color: c.soft, size: fs, font: 'ui' });

      const D = displayState();
      const rings = ringSet();
      ds.pts.forEach((p, i) => {
        const x = X(p[0]), y = Y(p[1]);
        if (!D) { P.ring(x, y, 2.5, c.soft, 1); return; }
        marker(P, ctx, x, y, 3.6, D.ranks[i], c.ink, D.alpha[i]);
        if (rings && rings[i]) P.ring(x, y, 7, c.accent, 1.5);
      });
      if (D && D.centers) D.centers.forEach(m => {
        const x = X(m[0]), y = Y(m[1]);
        if (x < G.plot.x - 6 || x > G.plot.x + G.plot.s + 6 || y < G.plot.y - 6 || y > G.plot.y + G.plot.s + 6) return;
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4);
        ctx.fillStyle = c.paper; ctx.fillRect(-6, -6, 12, 12);
        ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.strokeRect(-5, -5, 10, 10);
        ctx.restore();
      });
      if (st.peek && ds.kinds && (explore || st.certified)) {
        DATA.kindCentres.forEach(([kx, ky], j) => {
          const label = KIND_LABEL[j], x = X(kx), y = Y(ky) - 18;
          ctx.font = `500 ${fs}px ${getComputedStyle(root).getPropertyValue('--font-ui').trim()}`;
          const w = ctx.measureText(label).width + 8;
          P.rect(x - w / 2, y - fs, w, fs + 5, c.paper, 0.85);
          P.text(label, x, y, { color: c.soft, size: fs, font: 'ui', weight: 500 });
        });
      }
      drawTally(sx, G, D);
    }

    function ringSet() {
      if (!shown || anim) return null;
      const ds = shown.ds;
      if (!explore && st.ran) {
        const r = st.ran.results[st.view];
        if (r && !r.unitFree && r.groups === r.groups10) return M.movers(r.run.lab, r.big.lab);
        if (!(st.peek && st.certified)) return null;
      }
      if (!st.peek || !ds.kinds) return null;
      const maj = M.majority(shown.lab, ds.kinds);
      return shown.lab.map((l, i) => ds.kinds[i] < 4 && maj.get(l) !== ds.kinds[i]);
    }

    function drawTally(sx, G, D) {
      const c = sx.c, P = sx.pen, ctx = sx.ctx, fs = G.fs, T = G.tally;
      const ds = shown ? shown.ds : dataset(), n = ds.pts.length;
      let head;
      if (!shown) head = explore ? (st.predicted ? '' : 'The groups appear once you have predicted.') : (st.predicted ? 'Five fresh batches wait. Choose a method and run it.' : 'The batches open once you have predicted.');
      else head = `${METHODS[shown.method].short} · ${shown.setting}`;
      P.text(ds.name, T.x, T.y - 12, { align: 'left', color: c.ink, size: fs + 1, font: 'ui', weight: 500 });
      P.text(head, T.x, T.y + fs + 2, { align: 'left', color: c.soft, size: fs, font: 'ui' });
      if (!shown || !D) return;
      const rowH = 22, x0 = T.x + 22, avail = T.w - 22 - 40, per = Math.max(1, avail / n), tick = Math.max(1, Math.min(2, per - 0.6));
      const top = T.y + fs + 22;
      shown.sizes.slice(0, 7).forEach((size, g) => {
        const y = top + g * rowH, a = D.active === -1 || D.active === g ? 0.95 : 0.6;
        marker(P, ctx, T.x + 6, y, 4, g, c.ink, a);
        const marks = Math.round(size * D.filled[g]);
        for (let m = 0; m < marks; m++) P.rect(x0 + m * per, y - 5, tick, 10, c.ink, a);
        if (D.filled[g] > 0) P.text(String(size), x0 + marks * per + 6, y + fs / 3, { align: 'left', color: c.ink, size: fs });
      });
      if (shown.sizes.length > 7) P.text(`and ${shown.sizes.length - 7} more groups`, T.x, top + 7 * rowH, { align: 'left', color: c.soft, size: fs, font: 'ui' });
      if (D.step !== undefined) P.text(`k-means step ${D.step + 1} of ${D.steps}`, T.x, top + Math.min(7, shown.sizes.length) * rowH + 6, { align: 'left', color: c.soft, size: fs, font: 'ui' });
    }

    const tallyRows = () => (shown ? Math.min(shown.sizes.length, 7) + (shown.sizes.length > 7 || shown.steps ? 1 : 0) : 0);
    const stage = K.stage(canvas, s => draw(s), { height: w => (w < 560 ? w + 96 + 22 * tallyRows() : 400) });
    const loop = K.loop(host, dt => {
      if (anim) {
        anim.t += dt;
        const end = anim.kind === 'groups' ? PULSE * shown.sizes.length : STEP * shown.steps.length;
        if (anim.t >= end) anim = null;
      }
      stage.redraw();
      if (!anim) loop.stop();
    });

    function describeKmeans(run) {
      const log = run.log, a = M.auditLog(run.ds.pts, run);
      const shownLog = log.length <= 6 ? log.map(v => num(v)).join(' → ') : `${log.slice(0, 3).map(v => num(v)).join(' → ')} → … → ${num(log[log.length - 1])}`;
      return `Cost log of the kept run: ${shownLog} (${plural(log.length, 'value', 'values')}${a.monotone ? ', never up' : ''}${a.fixed ? ', stopped at a fixed point' : ''}).`;
    }

    function kNote() {
      const k = st.k;
      if (st.rows) return k === 2 ? 'k = 2, the opening’s question: two groups for twelve messages.' : `k = ${k}: ${k === 6 ? 'the maximum, ' : ''}more groups than the opening asked for.`;
      if (k === 2) return 'k = 2, the minimum: two groups for four kinds, so at least two kinds must share a group.';
      if (k === 3) return 'k = 3: fewer groups than kinds, so two kinds must share a group.';
      if (k === 4) return 'k = 4: as many groups as kinds, if the method finds them.';
      return `k = ${k}${k === 6 ? ', the maximum' : ''}: more groups than kinds, so a kind splits or a few stray messages get a group of their own.`;
    }

    function methodNote() {
      switch (st.method) {
        case 'single': return 'Single linkage merges the two groups with the closest pair of messages, round after round, until k groups are left.';
        case 'average': return 'Average linkage merges the two groups whose cross pairs are closest on average, until k groups are left.';
        default: return 'Max linkage merges the two groups whose farthest pair is closest, until k groups are left.';
      }
    }

    function renderExplore() {
      const out = $('result'), why = $('why');
      out.replaceChildren(); why.replaceChildren();
      if (!st.predicted || !cur) return;
      const line = (...parts) => { const d = document.createElement('div'); parts.forEach(p => { if (typeof p === 'string') d.append(p); else { const b = document.createElement('b'); b.textContent = p[0]; if (p[1]) b.className = p[1]; d.append(b); } }); out.append(d); };
      const n = cur.ds.pts.length;
      line('Group sizes: ', [cur.sizes.join(' · ')], cur.sizes[0] > n / 2 && cur.sizes.length > 2 ? ` (the biggest holds ${Math.round((100 * cur.sizes[0]) / n)}% of the ${n} messages)` : '');
      if (st.peek && cur.ds.kinds) {
        const p = M.purity(cur.lab, cur.ds.kinds);
        line('Peek: ', [`${Math.round(p * 100)} of the 100`, p > 0.95 ? '' : 'changed'], ' messages from the four kinds sit in a group where their own kind is the majority (the 4 odd invoices are not counted).');
      }
      [kNote(), methodNote()].forEach(t => { const p = document.createElement('p'); p.textContent = t; why.append(p); });
      $('key-ring').hidden = !(st.peek && cur.ds.kinds);
    }

    function syncControls() {
      const list = METHODS[st.method].controls;
      ['k', 'r', 'frac', 'restarts'].forEach(c => { $(`c-${c}`).hidden = !list.includes(c) || (c === 'restarts' && st.init === 'grid'); });
      $('inits').hidden = !list.includes('init');
      $('out-k').textContent = String(st.k);
      $('out-r').textContent = st.r.toFixed(1);
      $('out-frac').textContent = st.frac.toFixed(2);
      $('out-restarts').textContent = String(st.restarts);
      $('methods').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.method === st.method)));
      $('inits').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.init === st.init)));
      const locked = !st.predicted || st.busy;
      host.querySelectorAll('[data-k="controls"] button, [data-k="controls"] input').forEach(e => { e.disabled = locked; });
      ['batch', 'rows', 'peek'].forEach(k => { $(k).disabled = !st.predicted; });
      $('rows').setAttribute('aria-pressed', String(st.rows));
      $('peek').setAttribute('aria-pressed', String(st.peek));
      $('pause').setAttribute('aria-pressed', String(st.paused));
      if (explore) $('peek').disabled = !st.predicted || st.rows;
      else $('run').disabled = !st.predicted || st.busy;
      canvas.setAttribute('aria-label', shown
        ? `${shown.ds.name}: ${METHODS[shown.method].short}, ${shown.setting}; group sizes ${shown.sizes.join(', ')}`
        : 'The messages of the batch, not yet grouped');
    }

    function render() { syncControls(); if (explore) renderExplore(); else renderFix(); stage.resize(); }

    function buildMethodButtons(list) {
      list.forEach(m => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = METHODS[m].name; b.dataset.method = m;
        b.addEventListener('click', () => { if (st.method === m) return; st.method = m; changed(); });
        $('methods').append(b);
      });
      Object.entries(INITS).forEach(([key, label]) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.dataset.init = key;
        b.addEventListener('click', () => { if (st.init === key) return; st.init = key; changed(); });
        $('inits').append(b);
      });
      [['k', v => Math.round(v)], ['r', v => Number(v)], ['frac', v => Number(v)], ['restarts', v => Math.round(v)]].forEach(([key, conv]) => {
        const input = $(`in-${key}`);
        input.value = String(st[key]);
        input.addEventListener('input', () => { st[key] = conv(input.value); changed(); });
      });
    }

    let pending = 0;
    function changed() {
      if (explore) {
        syncControls();
        clearTimeout(pending);
        pending = setTimeout(() => { compute(); render(); }, 0);
        return;
      }
      st.ran = null; cur = null; shown = null; anim = null; st.view = 0; st.peek = false;
      $('cert').hidden = true; $('win').hidden = true; $('peek').hidden = true;
      render();
    }

    $('pause').addEventListener('click', () => {
      st.paused = !st.paused;
      if (st.paused) { anim = null; loop.stop(); }
      render();
    });

    if (explore) {
      ['run', 'another'].forEach(k => { $(k).hidden = true; });
      buildMethodButtons(EXPLORE_METHODS);
      $('batch').addEventListener('click', () => { st.rows = false; st.bi = (st.bi + 1) % DATA.act1.length; shown = null; compute(); render(); });
      $('rows').addEventListener('click', () => {
        st.rows = !st.rows; shown = null;
        if (st.rows) { st.peek = false; st.k = 2; $('in-k').value = '2'; } else { st.k = 4; $('in-k').value = '4'; }
        compute(); render();
      });
      $('peek').addEventListener('click', () => { st.peek = !st.peek; render(); });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. Today’s batch holds 104 messages. You run single linkage and stop at four groups. How many messages land in its biggest group?',
        options: [['25', 'About 25'], ['54', 'About 54'], ['77', 'About 77'], ['101', 'About 101']],
        right: '77',
        hints: {
          25: 'That would be four clean kinds. But single linkage never skips a short step. Is there a chain of close messages from one kind to another?',
          54: 'That would be two kinds joined by one chain, and the other two left alone. Look for more than one bridge.',
          101: 'Not that lopsided. For 101, the other three groups would each be a lone stray. At least one gap between kinds is wider than some stray’s.',
        },
        explain: 'The biggest group holds 77 messages. The other three groups hold 25, 1 and 1. Stopping at four groups is like gluing everything and then undoing the three longest steps. Only one of those steps crosses between kinds. The other two cut off single strays at the edge of the cloud. The other gaps between kinds are bridged by chains of close messages, so three kinds end up in one group. Peek at the kinds to see which three, then try the other methods and other numbers of groups.',
        onSolved: () => { st.predicted = true; show('go'); document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' })); compute(); render(); },
        focusAfter: () => $('methods').querySelector('button'),
      });
    } else {
      ['batch', 'rows'].forEach(k => { $(k).hidden = true; });
      $('run').hidden = false;
      $('peek').hidden = true;
      $('task-text').textContent = 'This week: five fresh batches of mail, and on Monday the scores move from tenths to hundredths. The audit team ran a very long search on every batch and noted the cheapest split into four that it found: that sets the ceiling in line 3. To be signed, a setting must meet all three lines on these five batches and on all thirty in the pool, which the lab checks for you.';
      const before = host.querySelector('.readout');
      before.before($('actions'));
      $('board-cap').textContent = 'Each batch, each line. Line 2 compares the groups after multiplying every score by 10. Line 3 shows the cost above the cheapest found: up to +5% passes. Choose a batch to see its groups.';
      buildMethodButtons(FIX_METHODS);
      $('run').addEventListener('click', runFive);
      $('peek').addEventListener('click', () => { st.peek = !st.peek; renderFix(); stage.resize(); });
      $('another').addEventListener('click', () => {
        st.group = (st.group + 1) % (DATA.act2.length / BATCHES);
        st.ran = null; cur = null; shown = null; anim = null; st.view = 0; st.peek = false;
        $('win').hidden = true; $('cert').hidden = true; $('another').hidden = true; $('peek').hidden = true;
        render(); $('run').focus();
      });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'One prediction before the first run. Average linkage never computes the k-means cost. One run of k-means does nothing but lower it. Over thirty batches, which one ends more than 5% above the cheapest four groups found more often?',
        options: [['avg', 'Average linkage, far more often'], ['km', 'One run of k-means, far more often'], ['same', 'About as often as each other'], ['never', 'Neither ever does']],
        right: 'same',
        hints: {
          avg: 'It never computes the cost, true. But putting close messages together is often cheap anyway.',
          km: 'A run only goes down, from wherever it starts to the nearest fixed point. That can be bad. Does average linkage have any guarantee either?',
          never: 'Neither one promises to land near the cheapest four groups. Would you bet thirty batches on that?',
        },
        explain: 'Average linkage misses on 5 of the 30 batches, by 6 to 14%. One run of k-means misses on 6, and then by a factor of two or more. Now find a setting that holds.',
        onSolved: () => { st.predicted = true; show('go'); $('task').hidden = false; $('board-wrap').hidden = false; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2p' })); render(); $('methods').querySelector('button').focus(); },
        focusAfter: () => $('methods').querySelector('button'),
      });
    }

    function runFive() {
      if (!st.predicted || st.busy) return;
      st.busy = true; $('run').disabled = true; $('run').textContent = 'Running…';
      syncControls();
      setTimeout(() => {
        const results = [];
        for (let i = 0; i < BATCHES; i++) results.push(check(batchSeed(i), st.method, opts()));
        st.ran = { results, method: st.method, setting: settingText(st), opt: opts() };
        st.busy = false; $('run').disabled = false; $('run').textContent = 'Run on five batches';
        const firstBad = results.findIndex(r => !passes(r));
        showBatch(firstBad >= 0 ? firstBad : 0, true);
        afterRun();
      }, 30);
    }

    function showBatch(i, animate) {
      st.view = i;
      const r = st.ran.results[i], ds = dataset();
      const prev = shown && shown.ds.pts === ds.pts ? shown : null;
      cur = decorate(r.run, ds); cur.method = st.ran.method; cur.setting = st.ran.setting;
      startAnim(prev, animate);
      render();
    }

    function lineFailures(results) {
      const R = results, method = st.ran.method, o = st.ran.opt, out = [];
      const name = METHODS[method].short;
      const bad = key => R.map((r, i) => [r, i]).filter(([r]) => !r[key]);
      const tally = list => (list.length === BATCHES ? ` It happens on all ${BATCHES} batches.` : list.length > 1 ? ` It happens on ${list.length} of the ${BATCHES} batches.` : '');
      const bad1 = bad('line1');
      if (bad1.length && ['single', 'average', 'max', 'kmeans'].includes(method) && o.k !== 4) {
        out.push(`Line 1: you set k = ${o.k}, so you do not get four groups. The desks asked for exactly four.`);
      } else if (bad1.length) {
        const list = bad1.slice(0, 3).map(([r, i]) => `batch ${i + 1} has ${plural(r.groups, 'group', 'groups')}`).join(', ');
        const empty = method === 'kmeans' ? ' A k-means center can end up with no messages.' : '';
        out.push(`Line 1: ${list}${bad1.length > 3 ? `, and ${bad1.length - 3} more` : ''}. The desks asked for exactly four.${empty}`);
      }
      const bad2 = bad('line2');
      if (bad2.length) {
        const [r, i] = bad2[0];
        const what = r.groups !== r.groups10 ? `the same settings give ${plural(r.groups10, 'group', 'groups')} on batch ${i + 1} instead of ${r.groups}` : `${r.moved === 1 ? '1 message' : `${r.moved} messages`} of batch ${i + 1} ${r.moved === 1 ? 'changes' : 'change'} group (ringed in amber)`;
        let because = '';
        if (method === 'bound') because = ` The bound r = ${o.r.toFixed(1)} is in score units: after the change of units, it only reaches pairs that were a tenth as far apart before.`;
        if (method === 'kmeans' && o.init === 'grid') because = ' Your starting centers sit at fixed score values, so after the change of units they sit somewhere else among the messages.';
        out.push(`Line 2: multiply every score by 10 and ${what}.${because}${tally(bad2)}`);
      }
      const bad3 = bad('line3');
      if (bad3.length) {
        const [r, i] = bad3[0];
        let text = `Line 3: on batch ${i + 1}, the groups cost ${howFar(r.over)}. The ceiling is 5% over.`;
        if (method === 'kmeans') text += o.k < 4 ? ` Every run only went down, and with k = ${o.k} the groups still cost more than the ceiling for four.` : o.init !== 'grid' && o.restarts === 1 ? ' The one run only ever went down, and stopped at a fixed point all the same: a poor one.' : ' Every run only went down, and the one kept still stops above the ceiling.';
        else text += ` ${name[0].toUpperCase()}${name.slice(1)} never looks at this cost, so nothing steers it under.`;
        out.push(text + tally(bad3));
      }
      return out;
    }

    function poolMisses() {
      return DATA.act2.filter(seed => !passes(check(seed, st.ran.method, st.ran.opt))).length;
    }

    function afterRun() {
      if (st.ran.results.every(passes)) {
        st.ran.pool = poolMisses();
        if (!st.ran.pool) {
          if (st.certified) { win(); return; }
          askCertificate();
        }
      }
      renderFix();
    }

    function askCertificate() {
      const box = $('cert'), q = document.createElement('div');
      box.hidden = false; box.className = 'k-predict'; box.replaceChildren(q);
      K.ask(q, {
        question: 'All three lines held, here and on the whole pool. One question before you sign: which of these does k-means actually promise?',
        options: [
          ['ceiling', 'With enough restarts, its cost comes within 5% of the cheapest grouping.'],
          ['down', 'During a run its cost never goes up, and restarts keep the cheapest run tried.'],
          ['kinds', 'With four centers, its four groups are the four kinds.'],
          ['four', 'With k = 4, it always ends with four groups.'],
        ],
        right: 'down',
        hints: {
          ceiling: 'It did on these batches. Is there a proof? Think of the stretched rectangle, where a run stops far above the cheapest.',
          kinds: 'Nobody told it what the kinds are. It only ever sees two scores per message.',
          four: 'A center can end up with no messages, and then you have three groups.',
        },
        explain: 'That is all the method promises. The 5% ceiling held on every batch in this pool, which is a measurement, not a theorem. Line 2 is a theorem here: the runs start at the same messages, every distance is 10 times bigger, so every choice is the same.',
        onSolved: () => { st.certified = true; win(); },
        focusAfter: () => $('another'),
      });
    }

    function win() {
      const R = st.ran.results;
      $('win').hidden = false;
      $('win-text').textContent = `${METHODS[st.ran.method].name} with ${st.ran.setting}: all three lines on these five batches, and on all ${DATA.act2.length} in the pool. What the desks got on batch 1: ${ranking(R[0].run.lab).sizes.join(', ')} messages. Their k-means cost: ${howFar(R[0].over)}.`;
      $('win-story').textContent = 'You promised cheap groups. Are they the groups a person would draw? Peek at the kinds. Then remember your twelve messages, where the cheapest split cuts both rows in half.';
      $('peek').hidden = false; $('another').hidden = false;
      document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      const total = R.reduce((t, r) => t + r.run.lab.length, 0), el = $('win-now');
      if (K.reduced.matches || st.paused) { el.textContent = total.toLocaleString('en-US'); }
      else {
        const t0 = performance.now();
        const tick = now => { const u = Math.min(1, (now - t0) / 1400); el.textContent = Math.round(total * ease(u)).toLocaleString('en-US'); if (u < 1) requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      }
      renderFix(); stage.resize();
    }

    function renderFix() {
      const out = $('result'), why = $('why'), body = $('board-body');
      out.replaceChildren(); why.replaceChildren(); body.replaceChildren();
      host.querySelectorAll('[data-mark]').forEach(m => { m.textContent = ''; m.className = 'k-mark'; });
      $('key-center').hidden = !(shown && shown.method === 'kmeans');
      if (!st.ran) {
        $('key-ring').hidden = true;
        if (st.predicted) { const p = document.createElement('p'); p.textContent = `Ready: ${METHODS[st.method].short}, ${settingText(st)}. Press “Run on five batches”.`; why.append(p); }
        return;
      }
      const R = st.ran.results, method = st.ran.method;
      R.forEach((r, i) => {
        const tr = document.createElement('tr');
        const th = document.createElement('td'), b = document.createElement('button');
        b.type = 'button'; b.textContent = `Batch ${i + 1}`; b.setAttribute('aria-pressed', String(i === st.view));
        b.addEventListener('click', () => { showBatch(i, true); });
        th.append(b); tr.append(th);
        const cell = (ok, text) => { const td = document.createElement('td'); td.className = ok ? 'k-good' : 'k-bad'; td.textContent = `${ok ? '✓' : '✗'} ${text}`; tr.append(td); };
        cell(r.line1, plural(r.groups, 'group', 'groups'));
        cell(r.line2, r.line2 ? 'same' : r.groups !== r.groups10 ? `${r.groups10} groups` : `${r.moved} moved`);
        cell(r.line3, `${r.over > -0.0005 ? '+' : K.MINUS}${Math.abs(100 * r.over).toFixed(r.over >= 1 ? 0 : 1)}%`);
        body.append(tr);
      });
      [1, 2, 3].forEach(n => {
        const ok = R.every(r => r[`line${n}`]), m = host.querySelector(`[data-mark="${n}"]`);
        m.textContent = ok ? `✓ all ${BATCHES} batches` : `✗ fails on ${R.filter(r => !r[`line${n}`]).length} of ${BATCHES}`;
        m.className = `k-mark ${ok ? 'k-good' : 'k-bad'}`;
      });
      const v = R[st.view], ds = dataset();
      const line = text => { const d = document.createElement('div'); d.textContent = text; out.append(d); };
      line(`Batch ${st.view + 1}: ${METHODS[method].short}, ${st.ran.setting}. Group sizes ${ranking(v.run.lab).sizes.join(' · ')}.`);
      line(`k-means cost of these groups: ${num(v.cost)}, ${howFar(v.over)}.`);
      if (method === 'kmeans') line(describeKmeans({ ...v.run, ds }));
      if (!v.line2 && v.groups === v.groups10) line(`Amber rings: the ${plural(v.moved, 'message', 'messages')} that change group when every score is multiplied by 10.`);
      $('key-ring').hidden = !(!v.line2 && v.groups === v.groups10) && !(st.peek && st.certified);
      $('key-ring-text').textContent = !v.line2 && v.groups === v.groups10 ? 'changes group after multiplying by 10' : 'not in a group with its own kind';
      if (st.peek && st.certified) {
        const good = R.filter(r => M.purity(r.run.lab, DATA.batches[r.seed].kinds) > 0.95).length;
        const p = M.purity(v.run.lab, DATA.batches[v.seed].kinds);
        line(`Peek: on batch ${st.view + 1}, ${Math.round(p * 100)} of the 100 messages from the four kinds sit in a group where their own kind is the majority. More than 95 do on ${good} of the ${BATCHES} batches. Nothing promised that, one way or the other.`);
      }
      const fails = lineFailures(R);
      if (fails.length) {
        const ul = document.createElement('ul');
        fails.forEach(t => { const li = document.createElement('li'); li.textContent = t; li.className = 'k-bad'; ul.append(li); });
        const p = document.createElement('p'); p.textContent = 'Not signed.';
        why.append(p, ul);
      } else if (st.ran.pool) {
        const p = document.createElement('p');
        p.textContent = `All three lines held on these five batches. Before signing, the lab ran the same setting on all ${DATA.act2.length} batches in the pool, and on ${st.ran.pool} of them it breaks a line. These five were kind to you, so this is not signed.`;
        p.className = 'k-bad'; why.append(p);
      } else if (!st.certified) {
        const p = document.createElement('p'); p.textContent = 'Every line held on every batch. Answer the question below to sign.'; why.append(p);
      }
    }

    syncControls();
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
