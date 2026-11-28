/* Group drawing adapted from the iwrzwr visual archive, Factor Constellation (Plotter Logic). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, M = window.ClusterModel, DATA = window.LAB_DATA;
  const root = document.documentElement;
  const px = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const ease = u => 1 - (1 - u) ** 3;
  const num = (v, d = 1) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const PULSE = 0.32, STEP = 0.42, BATCHES = 5;

  const METHODS = {
    single: { name: 'Single linkage', short: 'single linkage', controls: ['k'] },
    average: { name: 'Average linkage', short: 'average linkage', controls: ['k'] },
    max: { name: 'Max linkage', short: 'max linkage', controls: ['k'] },
    bound: { name: 'Single linkage, bound r', short: 'single linkage with bound r', controls: ['r'] },
    scaled: { name: 'Single linkage, scaled bound', short: 'single linkage with a scaled bound', controls: ['frac'] },
    spectral: { name: 'Spectral', short: 'spectral clustering', controls: ['k', 'sigma'] },
    kmeans: { name: 'k-means', short: 'k-means', controls: ['k', 'restarts', 'init'] },
  };
  const EXPLORE_METHODS = ['single', 'average', 'max', 'kmeans', 'spectral'];
  const FIX_METHODS = ['single', 'average', 'max', 'bound', 'scaled', 'spectral', 'kmeans'];
  const INITS = { messages: 'k random messages', grid: 'k fixed spots on the square' };
  const KIND_LABEL = ['newsletters', 'invoices', 'scams', 'personal'];

  function settingText(st) {
    const m = st.method;
    if (m === 'bound') return `r = ${st.r.toFixed(1)}`;
    if (m === 'scaled') return `fraction ${st.frac.toFixed(2)}`;
    if (m === 'spectral') return `k = ${st.k}, σ = ${st.sigma.toFixed(1)}`;
    if (m === 'kmeans') return st.init === 'grid' ? `k = ${st.k}, fixed spots` : `k = ${st.k}, ${plural(st.restarts, 'run', 'runs')}`;
    return `k = ${st.k}`;
  }

  function ranking(lab) {
    const c = new Map();
    lab.forEach(l => c.set(l, (c.get(l) || 0) + 1));
    const order = [...c.keys()].sort((a, b) => c.get(b) - c.get(a) || lab.indexOf(a) - lab.indexOf(b));
    return { rank: new Map(order.map((l, i) => [l, i])), sizes: order.map(l => c.get(l)) };
  }

  function hull(points) {
    const p = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (p.length < 3) return p;
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], hi = [];
    p.forEach(q => { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); });
    p.slice().reverse().forEach(q => { while (hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); });
    return lo.slice(0, -1).concat(hi.slice(0, -1));
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('cluster-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('label[data-for]').forEach(l => { l.htmlFor = uid + l.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');

    const st = {
      predicted: false, method: explore ? 'single' : 'average', k: 4, r: 1, frac: 0.1, sigma: 1.5, restarts: 1, init: 'messages',
      bi: 0, rows: false, peek: false, pin: null, paused: false,
      group: 0, ran: null, view: 0, certified: false, routed: 0, busy: false,
    };
    let cur = null, shown = null, anim = null;

    const batchSeed = i => (explore ? DATA.act1[i % DATA.act1.length] : DATA.act2[(st.group * BATCHES + i) % DATA.act2.length]);
    function dataset() {
      if (explore && st.rows) return { pts: DATA.rows, kinds: null, seed: 0, name: 'the twelve messages' };
      const seed = explore ? batchSeed(st.bi) : batchSeed(st.view), b = DATA.batches[seed];
      return { pts: b.pts, kinds: b.kinds, seed, name: explore ? (st.bi === 0 ? 'today’s batch' : `batch ${st.bi + 1}`) : `batch ${st.view + 1} of ${BATCHES}` };
    }
    const opts = () => ({ k: st.k, r: st.r, frac: st.frac, sigma: st.sigma, restarts: st.restarts, init: st.init });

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
      if (!anim) return { ranks: shown.lab.map(l => shown.rank.get(l)), alpha: new Array(n).fill(1), active: -1, centres: shown.mu || null, filled: shown.sizes.map(() => 1) };
      if (anim.kind === 'groups') {
        const g = Math.floor(anim.t / PULSE), u = (anim.t % PULSE) / PULSE;
        const prevRank = anim.prev ? anim.prev.lab.map(l => anim.prev.rank.get(l)) : new Array(n).fill(-1);
        const ranks = shown.lab.map((l, i) => (shown.rank.get(l) < g ? shown.rank.get(l) : shown.rank.get(l) === g ? (u > 0.5 ? g : prevRank[i]) : prevRank[i]));
        const alpha = shown.lab.map(l => (shown.rank.get(l) === g ? 0.95 : 0.65));
        const filled = shown.sizes.map((_, i) => (i < g ? 1 : i === g ? ease(u) : 0));
        return { ranks, alpha, active: g, centres: null, filled };
      }
      const steps = shown.steps, i = Math.min(steps.length - 1, Math.floor(anim.t / STEP)), u = Math.min(1, (anim.t % STEP) / STEP);
      const s = steps[i], before = i > 0 ? steps[i - 1] : null;
      const mu = s.kind === 'update' && before ? s.mu.map((m, j) => [before.mu[j][0] + (m[0] - before.mu[j][0]) * ease(u), before.mu[j][1] + (m[1] - before.mu[j][1]) * ease(u)]) : s.mu;
      const ranks = s.lab.map(l => shown.rank.get(l) ?? -1);
      return { ranks, alpha: new Array(n).fill(0.85), active: -1, centres: mu, filled: shown.sizes.map(() => 1), step: i, steps: steps.length };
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
      if (st.pin && shown && st.pin.pts === ds.pts) {
        const groups = new Map();
        st.pin.lab.forEach((l, i) => { if (!groups.has(l)) groups.set(l, []); groups.get(l).push([X(ds.pts[i][0]), Y(ds.pts[i][1])]); });
        groups.forEach(g => {
          if (g.length === 1) { ctx.strokeStyle = c.input; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(g[0][0], g[0][1], 7, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); return; }
          const h = hull(g);
          P.line([...h, h[0]], c.input, 1.5, [5, 4]);
        });
      }
      const rings = ringSet();
      ds.pts.forEach((p, i) => {
        const x = X(p[0]), y = Y(p[1]);
        if (!D) { P.ring(x, y, 2.5, c.soft, 1); return; }
        marker(P, ctx, x, y, 3.6, D.ranks[i], c.ink, D.alpha[i]);
        if (rings && rings[i]) P.ring(x, y, 7, c.accent, 1.5);
      });
      if (D && D.centres) D.centres.forEach(m => {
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
      if (st.method === 'bound' || st.method === 'scaled') return '';
      const k = st.k, kinds = st.rows && explore ? 2 : 4;
      if (st.rows && explore) {
        if (k === 2) return 'k = 2, the opening’s question: two groups for twelve messages.';
        return `k = ${k}: ${k === 6 ? 'the maximum: ' : ''}more groups than the opening asked for.`;
      }
      if (k === 2) return 'k = 2, the minimum: two groups for four kinds, so at least two kinds must share a group.';
      if (k < kinds) return 'k = 3: fewer groups than kinds, so two kinds must share a group.';
      if (k === kinds) return 'k = 4: as many groups as kinds, if the method finds them.';
      return `k = ${k}${k === 6 ? ', the maximum' : ''}: more groups than kinds, so a kind splits or a stray message gets a group of its own.`;
    }

    function methodNote() {
      switch (st.method) {
        case 'single': return 'Single linkage merges the two groups with the closest pair of messages, round after round, until k groups are left.';
        case 'average': return 'Average linkage merges the two groups whose cross pairs are closest on average, until k groups are left.';
        case 'max': return 'Max linkage merges the two groups whose farthest pair is closest, until k groups are left.';
        case 'kmeans': return st.init === 'grid'
          ? 'k-means from k fixed spots on a circle around the middle of the 0 to 10 square, the same spots for every batch.'
          : st.restarts === 1 ? 'k-means from k random messages, one run.' : `k-means from k random messages, ${st.restarts} runs; the run with the lowest final cost is kept.`;
        case 'spectral': return `Spectral clustering: similarity weights with σ = ${st.sigma.toFixed(1)}, the eigenvectors of the Laplacian for its k smallest eigenvalues, then k-means on their rows.`;
        default: return '';
      }
    }

    function renderExplore() {
      const out = $('result'), why = $('why');
      out.replaceChildren(); why.replaceChildren();
      if (!st.predicted || !cur) return;
      const line = (...parts) => { const d = document.createElement('div'); parts.forEach(p => { if (typeof p === 'string') d.append(p); else { const b = document.createElement('b'); b.textContent = p[0]; if (p[1]) b.className = p[1]; d.append(b); } }); out.append(d); };
      const n = cur.ds.pts.length;
      line('Group sizes: ', [cur.sizes.join(' · ')], cur.sizes[0] > n / 2 && cur.sizes.length > 2 ? ` (the biggest holds ${Math.round((100 * cur.sizes[0]) / n)}% of the ${n} messages)` : '');
      line('k-means cost of this grouping: ', [num(cur.cost)]);
      if (cur.method === 'kmeans') line(describeKmeans(cur));
      if (st.peek && cur.ds.kinds) {
        const p = M.purity(cur.lab, cur.ds.kinds);
        line('Peek: ', [`${Math.round(p * 100)}%`, p > 0.95 ? '' : 'changed'], ' of the 100 kind messages share a group whose majority is their own kind (the 4 odd invoices are not counted).');
      }
      if (st.pin && st.pin.pts === cur.ds.pts) {
        const mv = M.moved(st.pin.lab, cur.lab);
        line(`Pinned: ${st.pin.label}. `, mv ? [`${mv} of ${n}`, 'changed'] : ['Same grouping'], mv ? ' messages sit in a different group from the pin.' : ' as the pin.');
      }
      [kNote(), methodNote()].filter(Boolean).forEach(t => { const p = document.createElement('p'); p.textContent = t; why.append(p); });
      $('key-centre').hidden = cur.method !== 'kmeans';
      $('key-pin').hidden = !(st.pin && st.pin.pts === cur.ds.pts);
      $('key-ring').hidden = !(st.peek && cur.ds.kinds);
    }

    function syncControls() {
      const list = METHODS[st.method].controls;
      ['k', 'r', 'frac', 'sigma', 'restarts'].forEach(c => { $(`c-${c}`).hidden = !list.includes(c) || (c === 'restarts' && st.init === 'grid'); });
      $('inits').hidden = !list.includes('init');
      $('out-k').textContent = String(st.k);
      $('out-r').textContent = st.r.toFixed(1);
      $('out-frac').textContent = st.frac.toFixed(2);
      $('out-sigma').textContent = st.sigma.toFixed(1);
      $('out-restarts').textContent = String(st.restarts);
      $('methods').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.method === st.method)));
      $('inits').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.init === st.init)));
      const locked = !st.predicted || st.busy;
      host.querySelectorAll('[data-k="controls"] button, [data-k="controls"] input').forEach(e => { e.disabled = locked; });
      ['batch', 'rows', 'peek', 'pin'].forEach(k => { $(k).disabled = !st.predicted; });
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
      [['k', v => Math.round(v)], ['r', v => Number(v)], ['frac', v => Number(v)], ['sigma', v => Number(v)], ['restarts', v => Math.round(v)]].forEach(([key, conv]) => {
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
        pending = setTimeout(() => { compute(); render(); }, st.method === 'spectral' ? 160 : 0);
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
      $('batch').addEventListener('click', () => { st.rows = false; st.bi = (st.bi + 1) % DATA.act1.length; st.pin = null; shown = null; compute(); render(); });
      $('rows').addEventListener('click', () => {
        st.rows = !st.rows; st.pin = null; shown = null;
        if (st.rows) { st.peek = false; st.k = 2; $('in-k').value = '2'; } else { st.k = 4; $('in-k').value = '4'; }
        compute(); render();
      });
      $('peek').addEventListener('click', () => { st.peek = !st.peek; render(); });
      $('pin').addEventListener('click', () => { if (!cur) return; st.pin = { lab: cur.lab.slice(), pts: cur.ds.pts, label: `${METHODS[cur.method].short}, ${cur.setting}` }; render(); });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. Today’s batch holds 104 messages. You run single linkage and stop at four groups. How many messages land in its biggest group?',
        options: [['25', 'About 25'], ['54', 'About 54'], ['77', 'About 77'], ['101', 'About 101']],
        right: '77',
        hints: {
          25: 'About 25 in the biggest group means four groups of about 25: four clean kinds. Single linkage never refuses a light edge. Is there a chain of close messages from one kind to another?',
          54: 'About 54 would be two kinds glued together by one chain, with the other two kinds left as they are. Single linkage spends its three cuts on the three longest edges of a minimum spanning tree. Are the gaps between kinds the longest edges, or do some strays sit even farther out?',
          101: 'About 101 would leave three groups of one message each, so all three cuts would go to strays. Is every gap between kinds bridged by messages closer together than the farthest stray?',
        },
        explain: 'The biggest group holds 77 messages. The other three groups hold 25, 1 and 1. Single linkage cuts the three longest edges of the minimum spanning tree. Only one of them crosses a gap between kinds; the other two cut off single stray messages at the edge of the cloud. Every other gap is bridged by a chain of close messages, so three kinds end up glued into one group. Peek at the kinds to see which three, then try the other methods and other numbers of groups.',
        onSolved: () => { st.predicted = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' })); compute(); render(); },
        focusAfter: () => $('methods').querySelector('button'),
      });
    } else {
      ['batch', 'rows', 'pin', 'jump', 'world-note'].forEach(k => { $(k).hidden = true; });
      ['task', 'run', 'board-wrap'].forEach(k => { $(k).hidden = false; });
      $('peek').hidden = true;
      $('task-text').textContent = 'This week: five fresh batches of mail, and on Monday the scores move from tenths to hundredths. Choose a method and its settings. The lab runs it on all five batches and checks each line of the manager’s spec on each one.';
      $('board-cap').textContent = 'Each batch, each line of the spec: line 2 compares the groups after multiplying every score by 10, line 3 counts the logged costs. Choose a batch to see its groups.';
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
        question: 'One prediction before the first run. Average linkage with k = 4 often draws four groups that look exactly like the four kinds. Does it meet every line of the spec?',
        options: [['yes', 'Yes, all three lines'], ['1', 'No: it fails line 1'], ['2', 'No: it fails line 2'], ['3', 'No: it fails line 3']],
        right: '3',
        hints: {
          yes: 'Go down the list line by line. Line 3 asks for a log of one particular cost, step by step. Which number does average linkage lower at each merge, and is there a proof that it never goes up?',
          1: 'With a fixed number of groups as its stopping rule, where does linkage stop?',
          2: 'Average linkage only compares averages of distances. Multiply every distance by 10: does any comparison change, and so any merge?',
        },
        explain: 'It fails line 3. Average linkage meets line 1 (it stops at k = 4) and line 2 (multiplying every distance by 10 changes no comparison, so no merge). But it minimizes no stated cost, so it has no log of the k-means cost to audit, however good its picture looks. Now find a method that meets all three lines on all five batches.',
        onSolved: () => { st.predicted = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2p' })); render(); $('methods').querySelector('button').focus(); },
        focusAfter: () => $('methods').querySelector('button'),
      });
    }

    function runFive() {
      if (!st.predicted || st.busy) return;
      st.busy = true; $('run').disabled = true; $('run').textContent = 'Running…';
      syncControls();
      setTimeout(() => {
        const results = [];
        for (let i = 0; i < BATCHES; i++) {
          const seed = batchSeed(i), b = DATA.batches[seed];
          results.push({ seed, ...M.spec(b.pts, st.method, opts(), seed) });
        }
        st.ran = { results, method: st.method, setting: settingText(st), opt: opts() };
        st.busy = false; $('run').disabled = false; $('run').textContent = 'Run on five batches';
        const firstBad = results.findIndex(r => !(r.line1 && r.line2 && r.line3));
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
      const bad1 = R.map((r, i) => [r, i]).filter(([r]) => !r.line1);
      if (bad1.length && ['single', 'average', 'max', 'spectral', 'kmeans'].includes(method) && o.k !== 4) {
        out.push(`Line 1: you set k = ${o.k}, so the batches come out with ${o.k} groups. The desks asked for exactly four.`);
      } else if (bad1.length) {
        const list = bad1.slice(0, 3).map(([r, i]) => `batch ${i + 1} has ${plural(r.groups, 'group', 'groups')}`).join(', ');
        out.push(`Line 1: ${list}${bad1.length > 3 ? `, and ${bad1.length - 3} more` : ''}. The desks asked for exactly four.`);
      }
      const bad2 = R.map((r, i) => [r, i]).filter(([r]) => !r.line2);
      if (bad2.length) {
        const [r, i] = bad2[0];
        const what = r.groups !== r.groups10 ? `the same settings give ${plural(r.groups10, 'group', 'groups')} on batch ${i + 1} instead of ${r.groups}` : `${plural(r.moved, 'message', 'messages')} of batch ${i + 1} change group (ringed in amber)`;
        let because = '';
        if (method === 'bound') because = ` The bound r = ${o.r.toFixed(1)} is in score units: after the change of units, almost no pair of messages is that close.`;
        if (method === 'spectral') because = ` σ = ${o.sigma.toFixed(1)} is in score units, so after the change of units almost every similarity fades to 0.`;
        if (method === 'kmeans' && o.init === 'grid') because = ' Your starting centres sit at fixed score values, so after the change of units they no longer sit among the messages.';
        out.push(`Line 2: multiply every score by 10 and ${what}.${because}${bad2.length === BATCHES ? ` It happens on all ${BATCHES} batches.` : bad2.length > 1 ? ` It happens on ${bad2.length} of the ${BATCHES} batches.` : ''}`);
      }
      if (R.some(r => !r.line3)) {
        if (method === 'spectral') out.push('Line 3: spectral clustering keeps a k-means log, but it is about the rows of the eigenvectors, not about the messages’ k-means cost the desks asked for.');
        else if (method !== 'kmeans') out.push(`Line 3: ${METHODS[method].short} minimizes no stated cost, so there is no log of the k-means cost to audit, on any batch.`);
        else out.push('Line 3: the log went up, or the run did not end at a fixed point.');
      }
      return out;
    }

    function afterRun() {
      const R = st.ran.results, pass = R.every(r => r.line1 && r.line2 && r.line3);
      if (!pass) { renderFix(); return; }
      if (st.ran.method === 'kmeans' && st.ran.opt.init === 'grid') { st.ran.lucky = luckyCount(); renderFix(); return; }
      if (st.certified) { win(); return; }
      askCertificate();
      renderFix();
    }

    function luckyCount() {
      let bad = 0;
      DATA.act2.forEach(seed => { const b = DATA.batches[seed]; if (!M.spec(b.pts, 'kmeans', { k: st.ran.opt.k, init: 'grid' }, seed).line2) bad += 1; });
      return bad;
    }

    function askCertificate() {
      const box = $('cert'), q = document.createElement('div');
      box.hidden = false; box.className = 'k-predict'; box.replaceChildren(q);
      K.ask(q, {
        question: 'All three lines held on all five batches. One question before you sign the certificate: what makes line 2 hold on every batch, not only on these five?',
        options: [
          ['msg', 'Every run starts its centres at messages, so multiplying the scores by 10 multiplies every distance and every mean by 10, and no nearest-centre choice changes.'],
          ['restarts', 'With restarts, k-means finds the four kinds whatever the units.'],
          ['mono', 'The k-means cost never goes up, so the run cannot drift.'],
          ['k', 'k-means always returns exactly k groups.'],
        ],
        right: 'msg',
        hints: {
          restarts: 'Restarts choose which fixed point you keep. Line 2 asks whether the units change the groups, and the spec never promised the kinds.',
          mono: 'That is line 3’s guarantee. Does it say what happens when every score is multiplied by 10?',
          k: 'That is about line 1, and a cluster can even come out empty. What would make the run on the multiplied scores make the same choice at every step?',
        },
        explain: 'Every distance in the multiplied run is 10 times the original one, so every nearest centre is the same, every mean moves to 10 times its old place, and the run makes exactly the same assignments, step by step. That holds on any batch, as long as the start is the same messages.',
        onSolved: () => { st.certified = true; win(); },
        focusAfter: () => $('another'),
      });
    }

    function win() {
      const R = st.ran.results;
      $('win').hidden = false;
      $('win-text').textContent = `${METHODS[st.ran.method].name} with ${st.ran.setting}: four groups on every batch, the same groups after multiplying every score by 10, and a cost log that never went up and stopped at a fixed point, ${R.map(r => r.audit.values.length).join(', ')} logged values on the five batches.`;
      $('win-story').textContent = 'On Monday the scores move to hundredths, and not one message changes desk. The certificate says nothing about the four kinds: that was never promised.';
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
      $('key-pin').hidden = true; $('key-centre').hidden = !(shown && shown.method === 'kmeans');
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
        cell(r.line3, method === 'kmeans' ? (r.line3 ? `${r.audit.values.length} values` : 'went up') : method === 'spectral' ? 'wrong cost' : 'no log');
        body.append(tr);
      });
      [1, 2, 3].forEach(n => {
        const ok = R.every(r => r[`line${n}`]), m = host.querySelector(`[data-mark="${n}"]`);
        m.textContent = ok ? `✓ all ${BATCHES} batches` : `✗ fails on ${R.filter(r => !r[`line${n}`]).length} of ${BATCHES}`;
        m.className = `k-mark ${ok ? 'k-good' : 'k-bad'}`;
      });
      const v = R[st.view];
      const line = text => { const d = document.createElement('div'); d.textContent = text; out.append(d); };
      line(`Batch ${st.view + 1}: ${METHODS[method].short}, ${st.ran.setting}. Group sizes ${v.run.lab && ranking(v.run.lab).sizes.join(' · ')}.`);
      if (!v.line2 && v.groups === v.groups10) line(`Amber rings: the ${plural(v.moved, 'message', 'messages')} that change group when every score is multiplied by 10.`);
      $('key-ring').hidden = !(!v.line2 && v.groups === v.groups10) && !(st.peek && st.certified);
      $('key-ring-text').textContent = !v.line2 && v.groups === v.groups10 ? 'changes group after multiplying by 10' : 'not in a group with its own kind';
      if (st.peek && st.certified) {
        const good = R.filter(r => M.purity(r.run.lab, DATA.batches[r.seed].kinds) > 0.95).length;
        const p = M.purity(v.run.lab, DATA.batches[v.seed].kinds);
        line(`Peek: on batch ${st.view + 1}, ${Math.round(p * 100)}% of the 100 kind messages share a group whose majority is their own kind. The groups match the kinds (above 95%) on ${good} of the ${BATCHES} batches. That was never promised: it is a pleasant fact about this mail.`);
      }
      const fails = lineFailures(R);
      if (fails.length) {
        const ul = document.createElement('ul');
        fails.forEach(t => { const li = document.createElement('li'); li.textContent = t; li.className = 'k-bad'; ul.append(li); });
        const p = document.createElement('p'); p.textContent = 'Not certified.';
        why.append(p, ul);
      } else if (st.ran.lucky !== undefined) {
        const p = document.createElement('p');
        p.textContent = `All three lines held on these five batches, but line 2 held by luck. The fixed spots sit at the same score values whatever the units, so after multiplying by 10 the run starts somewhere else. Across this week’s pool of ${DATA.act2.length} batches, the same setting changes the groups on ${st.ran.lucky} of them. A certificate has to hold on every batch, so this one is not signed.`;
        p.className = 'k-bad'; why.append(p);
      } else if (!st.certified) {
        const p = document.createElement('p'); p.textContent = 'Every line held on every batch. Answer the question below to sign the certificate.'; why.append(p);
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
