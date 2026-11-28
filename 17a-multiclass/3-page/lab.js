/* Section and gate drawing adapted from the iwrzwr visual archive, Section Gate (Field Operations). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, D = window.LAB_DATA, MINUS = K.MINUS;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = u => 1 - (1 - u) ** 3;
  const num = v => v.toLocaleString('en-US');
  const f4 = v => v.toFixed(4);
  const pc = v => `${(v * 100).toFixed(1)}%`;
  const sgn = v => (v < 0 ? MINUS : '') + Math.abs(v).toFixed(1);

  const NAMES = ['personal', 'work', 'promotions'];
  const HOME = [[-5, 5], [0, 5], [5, 5]];
  const S2 = 1 / Math.sqrt(2);
  const W0 = [[-S2, S2], [0, 1], [S2, S2]];
  const VIEW = [-8, 8, -0.8, 9];
  const ARROW = 3;
  const NPTS = 600;
  const SUN = Array.from({ length: NPTS }, (_, i) => {
    const r = Math.sqrt((i + 0.5) / NPTS), a = i * 2.399963229728653;
    return [r * Math.cos(a), r * Math.sin(a)];
  });

  const g = t => (t <= -1 ? 0 : t >= 1 ? 1 : 1 - (Math.acos(t) - t * Math.sqrt(1 - t * t)) / Math.PI);

  function bestFilter(i, cs, ps, coarse) {
    let best = { kind: 'no', err: ps[i] };
    if (1 - ps[i] < best.err - 1e-9) best = { kind: 'yes', err: 1 - ps[i] };
    const ND = coarse ? 120 : 720, STEP = coarse ? 0.08 : 0.02;
    for (let k = 0; k < ND; k++) {
      const th = (2 * Math.PI * k) / ND, u = [Math.cos(th), Math.sin(th)];
      const proj = cs.map(c => u[0] * c[0] + u[1] * c[1]);
      const lo = Math.min(...proj) - 1, hi = Math.max(...proj) + 1;
      const cand = [];
      for (let s = lo; s <= hi; s += STEP) cand.push(s);
      const a = Math.max(...proj.filter((_, j) => j !== i)) + 1, b = proj[i] - 1;
      if (a <= b) cand.push((a + b) / 2);
      for (const s of cand) {
        const t = proj.map(p => p - s);
        if (t.every(v => v <= -1) || t.every(v => v >= 1)) continue;
        let err = 0;
        t.forEach((v, j) => { err += j === i ? ps[j] * (1 - g(v)) : ps[j] * g(v); });
        const margin = Math.min(...t.map(v => Math.abs(v) - 1));
        if (err < best.err - 1e-9 || (best.kind === 'line' && Math.abs(err - best.err) <= 1e-9 && margin > best.margin + 1e-9)) {
          best = { kind: 'line', err, margin, u, s };
        }
      }
    }
    return best;
  }

  const says = (f, x) => (f.kind === 'yes' ? true : f.kind === 'no' ? false : f.u[0] * x[0] + f.u[1] * x[1] > f.s);

  function world(st) {
    const p = st.share / 100, ps = [(1 - p) / 2, p, (1 - p) / 2];
    const key = JSON.stringify([st.cs, st.share, Boolean(st.coarse)]);
    if (st.cacheKey !== key) {
      st.cacheKey = key;
      st.filters = [0, 1, 2].map(i => bestFilter(i, st.cs, ps, st.coarse));
    }
    const perFolder = [0, 0, 0], yesShare = [0, 0, 0, 0], wrongPts = [];
    st.cs.forEach((c, y) => {
      let wrong = 0;
      SUN.forEach(([dx, dy], n) => {
        const x = [c[0] + dx, c[1] + dy];
        let miss;
        if (st.mode === 'ova') {
          const yes = [0, 1, 2].filter(i => says(st.filters[i], x));
          yesShare[yes.length] += ps[y] / NPTS;
          const tied = yes.length ? yes : [0, 1, 2];
          miss = st.tie === 'first' ? (tied[0] === y ? 0 : 1) : (tied.includes(y) ? 1 - 1 / tied.length : 1);
        } else {
          const sc = st.W.map(w => w[0] * x[0] + w[1] * x[1]);
          let top = 0;
          sc.forEach((v, j) => { if (v > sc[top] + 1e-12) top = j; });
          miss = top === y ? 0 : 1;
        }
        wrong += miss;
        if (miss > 0) wrongPts.push([y, n, miss]);
      });
      perFolder[y] = wrong / NPTS;
    });
    const overall = perFolder.reduce((a, e, y) => a + ps[y] * e, 0);
    return { ps, perFolder, overall, yesShare, wrongPts };
  }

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

  function label(s, text, x, y, { color, align = 'center', size: sz, weight = 400, font = 'mono', min = 4, max, plate = false } = {}) {
    const { ctx } = s, fam = getComputedStyle(root).getPropertyValue(font === 'mono' ? '--font-mono' : '--font-ui').trim();
    ctx.font = `${weight} ${sz}px ${fam}`;
    const w = ctx.measureText(text).width, hi = (max ?? s.w - 4);
    let left = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    left = Math.max(min, Math.min(left, hi - w));
    if (plate) s.pen.rect(left - 2, y - sz + 1, w + 4, sz + 3, s.c.paper, 0.85);
    s.pen.text(text, left, y, { align: 'left', color, size: sz, font, weight });
    return [left, left + w];
  }

  function clipLine(a, b, c, box) {
    const [x0, x1, y0, y1] = box, pts = [];
    if (Math.abs(b) > 1e-12) [x0, x1].forEach(x => { const y = (c - a * x) / b; if (y >= y0 - 1e-9 && y <= y1 + 1e-9) pts.push([x, y]); });
    if (Math.abs(a) > 1e-12) [y0, y1].forEach(y => { const x = (c - b * y) / a; if (x >= x0 - 1e-9 && x <= x1 + 1e-9) pts.push([x, y]); });
    if (pts.length < 2) return null;
    pts.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    return [pts[0], pts[pts.length - 1]];
  }

  function hatch(s, x, y, w, h, color) {
    const { ctx } = s;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    for (let k = -h; k < w; k += 5) s.pen.line([[x + k, y + h], [x + k + h, y]], color, 1, [], 0.7);
    ctx.restore();
  }

  function passChance(probs, m) {
    const units = [0, 2, 5, 10], top = Math.floor((D.target - margin(m)) * m * 10 + 1e-9);
    if (top < 0) return 0;
    let dp = new Float64Array(top + 1); dp[0] = 1;
    for (let n = 0; n < m; n++) {
      const nd = new Float64Array(top + 1);
      for (let s = 0; s <= top; s++) {
        const p = dp[s];
        if (p < 1e-15) continue;
        for (let k = 0; k < 4; k++) if (s + units[k] <= top) nd[s + units[k]] += p * probs[k];
      }
      dp = nd;
    }
    return dp.reduce((a, b) => a + b, 0);
  }
  const margin = m => Math.sqrt(Math.log(2 / D.delta) / (2 * m));
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const LEARNERS = ['One-versus-all, four yes/no filters', 'Multiclass SGD, zero-one cost', 'Multiclass SGD, users’ cost'];
  const SHORT = ['one-versus-all', 'multiclass, zero-one cost', 'multiclass, users’ cost'];
  const NUMBERS = [['cost', 'Users’ cost'], ['zo', 'Zero-one error']];
  const perMsg = (code, li, num) => Array.from(code, ch => { const v = (B64.indexOf(ch) >> [4, 2, 0][li]) & 3; return num === 'cost' ? D.levels[v] : v > 0 ? 1 : 0; });

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('folder-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const fresh = () => ({ cs: HOME.map(c => c.slice()), W: W0.map(w => w.slice()), share: 20, mode: 'ova', tie: 'first', sel: 1 });
    const st = explore
      ? { predicted: false, pinned: null, anim: null, cacheKey: null, filters: null, ...fresh() }
      : { predicted: false, wi: 0, li: 0, num: 'zo', tries: [], streak: 0, shipped: false, out: false, held: false, solved: false, ships: [], anim: null, won: 0, last: null };
    let W = null;

    function planeBox(s) {
      const wide = s.w >= 600, pw = wide ? Math.round(s.w * 0.58) : s.w - 20;
      const ph = Math.round(pw * (VIEW[3] - VIEW[2]) / (VIEW[1] - VIEW[0]));
      return { x: 10, y: 30, w: pw, h: ph, wide };
    }
    const toPx = B => [x => B.x + (x - VIEW[0]) / (VIEW[1] - VIEW[0]) * B.w, y => B.y + B.h - (y - VIEW[2]) / (VIEW[3] - VIEW[2]) * B.h];
    const gateX = () => (st.anim ? VIEW[0] + 0.5 + (st.cs[1][0] - VIEW[0] - 0.5) * ease(clamp(st.anim.u)) : st.cs[1][0]);

    function drawPlane(s) {
      const { pen, c, ctx } = s, fig = size('--text-fig'), micro = size('--text-micro'), B = planeBox(s), [px, py] = toPx(B);
      label(s, 'The three-disc world', B.x, 18, { color: c.ink, align: 'left', size: micro, font: 'ui', weight: 600 });
      pen.line([[px(VIEW[0]), py(0)], [px(VIEW[1]), py(0)]], c.rule, 1);
      pen.line([[px(0), py(VIEW[2])], [px(0), py(VIEW[3])]], c.rule, 1);
      [-5, 5].forEach(v => { pen.line([[px(v), py(0)], [px(v), py(0) + 4]], c.soft, 1); label(s, v < 0 ? `${MINUS}5` : '5', px(v), py(0) + 16, { color: c.soft, size: fig }); });
      label(s, 'x₁', px(VIEW[1]) - 2, py(0) - 6, { color: c.soft, size: fig, align: 'right' });
      label(s, 'x₂', px(0) + 6, B.y + 12, { color: c.soft, size: fig, align: 'left' });
      ctx.save(); ctx.beginPath(); ctx.rect(B.x, B.y, B.w, B.h); ctx.clip();
      const h = st.cs[1][1];
      pen.line([[px(VIEW[0]), py(h)], [px(VIEW[1]), py(h)]], c.soft, 1, [4, 4]);
      const r = World;
      const missAt = new Map();
      if (st.predicted) r.wrongPts.forEach(([y, n, m]) => missAt.set(y * NPTS + n, m));
      st.cs.forEach((cc, y) => {
        SUN.forEach(([dx, dy], n) => {
          const m = missAt.get(y * NPTS + n);
          if (m) pen.dot(px(cc[0] + dx), py(cc[1] + dy), 1.6, c.accent, 0.35 + 0.65 * m);
          else if (n % 3 === 0) pen.dot(px(cc[0] + dx), py(cc[1] + dy), 1, c.soft, 0.6);
        });
        pen.ring(px(cc[0]), py(cc[1]), (B.w / (VIEW[1] - VIEW[0])), c.ink, y === st.sel && document.activeElement === canvas ? 2.5 : 1.5);
      });
      if (st.pinned) drawRule(s, B, st.pinned, c.input, [6, 4], 0.9);
      drawRule(s, B, st, c.ink, [], 1);
      ctx.restore();
      if (st.mode === 'mc') {
        st.W.forEach((w, y) => {
          const tx = px(w[0] * ARROW), ty = py(w[1] * ARROW), ox = px(0), oy = py(0), ang = Math.atan2(ty - oy, tx - ox);
          pen.line([[ox, oy], [tx, ty]], c.input, 2);
          pen.line([[tx - 8 * Math.cos(ang - 0.4), ty - 8 * Math.sin(ang - 0.4)], [tx, ty], [tx - 8 * Math.cos(ang + 0.4), ty - 8 * Math.sin(ang + 0.4)]], c.input, 2);
          pen.ring(tx, ty, 7, c.input, y === st.sel && document.activeElement === canvas ? 2.5 : 1.25);
          const lx = tx + 14 * Math.cos(ang), ly = ty + 14 * Math.sin(ang) + 4;
          label(s, `w ${NAMES[y]}`, lx, ly, { color: c.input, size: fig, align: Math.cos(ang) < -0.3 ? 'right' : Math.cos(ang) > 0.3 ? 'left' : 'center', plate: true, min: B.x, max: B.x + B.w });
        });
      }
      st.cs.forEach((cc, y) => {
        label(s, `${NAMES[y]} ${Math.round(r.ps[y] * 100)}%`, px(cc[0]), py(cc[1] + 1) - 6, { color: c.ink, size: fig, plate: true, min: B.x, max: B.x + B.w });
      });
      if (st.predicted) {
        const gx = px(gateX());
        pen.line([[gx, B.y], [gx, B.y + B.h]], c.accent, 2);
        pen.rect(gx - 3, py(h) - 3, 6, 6, c.accent);
      }
      if (st.mode === 'ova') {
        const notes = st.filters.map((f, i) => (f.kind === 'line' ? null : `${NAMES[i]} filter: says ${f.kind} everywhere`)).filter(Boolean);
        notes.forEach((t, k) => label(s, t, B.x + 6, py(2.2) - 16 * k, { color: c.ink, size: fig, align: 'left', plate: true, max: B.x + B.w }));
      }
      if (!st.predicted) label(s, 'locked until you predict', B.x + B.w / 2, B.y + 26, { color: c.soft, size: fig, plate: true });
      return B;
    }

    function drawRule(s, B, w, color, dash, alpha) {
      const { pen } = s, [px, py] = toPx(B);
      if (w.mode === 'ova') {
        w.filters.forEach((f, i) => {
          if (f.kind !== 'line') return;
          const seg = clipLine(f.u[0], f.u[1], f.s, VIEW);
          if (!seg) return;
          pen.line(seg.map(([a, b]) => [px(a), py(b)]), color, 1.5, dash, alpha);
          if (color === s.c.ink) {
            const [p0, p1] = seg, mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
            const along = [p1[0] - p0[0], p1[1] - p0[1]], L = Math.hypot(...along);
            for (let q = 0.2; q < 0.95; q += 0.25) {
              const a = [p0[0] + along[0] * q, p0[1] + along[1] * q];
              pen.line([[px(a[0]), py(a[1])], [px(a[0] + f.u[0] * 0.35), py(a[1] + f.u[1] * 0.35)]], color, 1, [], 0.8);
            }
            const lx = mid[0] + (along[0] / L) * 1.4 + f.u[0] * 0.6, ly = Math.min(VIEW[3] - 0.6, mid[1] + (along[1] / L) * 1.4 + f.u[1] * 0.6 + 2.6);
            label(s, `${NAMES[i]}: yes`, px(lx), py(ly), { color, size: size('--text-fig'), plate: true, min: B.x, max: B.x + B.w });
          }
        });
      } else {
        for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) {
          const a = w.W[i][0] - w.W[j][0], b = w.W[i][1] - w.W[j][1];
          const seg = clipLine(a, b, 0, VIEW);
          if (!seg) continue;
          const k = 3 - i - j, N = 240;
          let run = [];
          const flush = () => { if (run.length > 1) pen.line(run, color, 1.5, dash.length ? dash : [5, 3], alpha); run = []; };
          for (let n = 0; n <= N; n++) {
            const x = seg[0][0] + (seg[1][0] - seg[0][0]) * n / N, y = seg[0][1] + (seg[1][1] - seg[0][1]) * n / N;
            const si = w.W[i][0] * x + w.W[i][1] * y, sk = w.W[k][0] * x + w.W[k][1] * y;
            if (si >= sk - 1e-9) run.push([px(x), py(y)]); else flush();
          }
          flush();
        }
      }
    }

    function drawSection(s, B) {
      const { pen, c } = s, fig = size('--text-fig'), micro = size('--text-micro'), wide = B.wide;
      const L = wide ? B.x + B.w + 30 : 14, R = s.w - 12, top = wide ? 30 : B.y + B.h + 52, H = wide ? B.h : 190;
      const h = st.cs[1][1], X = x => L + (x - VIEW[0]) / (VIEW[1] - VIEW[0]) * (R - L);
      label(s, `The section x₂ = ${h.toFixed(1)}`, L, top - 12, { color: c.ink, align: 'left', size: micro, font: 'ui', weight: 600, max: R });
      const chordY = top + H - 10;
      st.cs.forEach((cc, y) => {
        const d = Math.abs(cc[1] - h);
        if (d >= 1) return;
        const half = Math.sqrt(1 - d * d);
        pen.line([[X(cc[0] - half), chordY], [X(cc[0] + half), chordY]], c.ink, 4, [], 0.55);
        label(s, NAMES[y], X(cc[0]), chordY + 16, { color: c.soft, size: fig, min: L, max: R });
      });
      label(s, 'discs on the section', L, chordY - 8, { color: c.soft, size: fig, align: 'left', max: R });
      const gx = gateX();
      if (st.mode === 'ova') {
        const rh = (H - 44) / 3;
        st.filters.forEach((f, i) => {
          const y0 = top + 6 + i * rh, yes = y0 + 18, no = y0 + rh - 8;
          label(s, `${NAMES[i]} filter`, L, y0 + 10, { color: c.ink, size: fig, align: 'left', max: R });
          label(s, 'yes', R, yes + 4, { color: c.soft, size: fig, align: 'right' });
          label(s, 'no', R, no + 4, { color: c.soft, size: fig, align: 'right' });
          const pts = [];
          let prev = null;
          for (let n = 0; n <= 300; n++) {
            const x = VIEW[0] + (VIEW[1] - VIEW[0]) * n / 300, v = says(f, [x, h]) ? yes : no;
            if (prev !== null && v !== prev) pts.push([X(x), prev]);
            pts.push([X(x), v]); prev = v;
          }
          pen.line(pts.map(([a, b]) => [Math.min(a, R - 30), b]), c.ink, 1.75);
          if (st.predicted) pen.rect(X(gx) - 3, (says(f, [gx, h]) ? yes : no) - 3, 6, 6, c.accent);
        });
      } else {
        const xEnd = VIEW[1] - 84 / (R - L) * (VIEW[1] - VIEW[0]), score = (w, x) => w[0] * x + w[1] * h;
        const ends = st.W.flatMap(w => [score(w, VIEW[0]), score(w, xEnd)]);
        const lo = Math.min(...ends), hi = Math.max(...ends), y0 = top + 18, y1 = chordY - 26;
        const Y = v => y1 - (v - lo) / (hi - lo || 1) * (y1 - y0);
        const dash = [[], [6, 3], [2, 3]];
        label(s, 'score of each folder along the section', L, top + 4, { color: c.soft, size: fig, align: 'left', max: R });
        const placed = [];
        st.W.forEach((w, y) => {
          pen.line([[X(VIEW[0]), Y(score(w, VIEW[0]))], [X(xEnd), Y(score(w, xEnd))]], c.ink, 1.25, dash[y]);
          let ly = Y(score(w, xEnd)) + 4;
          placed.forEach(q => { if (Math.abs(q - ly) < 14) ly = q + 14; });
          placed.push(ly);
          label(s, NAMES[y], X(xEnd) + 6, ly, { color: c.ink, size: fig, align: 'left', max: R });
        });
        const env = [];
        let last = null;
        for (let n = 0; n <= 300; n++) {
          const x = VIEW[0] + (xEnd - VIEW[0]) * n / 300;
          const v = st.W.map(w => score(w, x)), t = v.indexOf(Math.max(...v));
          env.push([X(x), Y(v[t])]);
          if (last !== null && t !== last && st.predicted) pen.rect(X(x) - 3, Y(v[t]) - 3, 6, 6, c.accent);
          last = t;
        }
        pen.line(env, c.ink, 3, [], 0.5);
        if (st.predicted) {
          const v = st.W.map(w => w[0] * gx + w[1] * h);
          pen.rect(X(gx) - 3, Y(Math.max(...v)) - 3, 6, 6, c.accent);
        }
      }
      if (st.predicted) {
        pen.line([[X(gx), top], [X(gx), chordY + 4]], c.accent, 2);
        const at = gateText(gx, h, wide);
        label(s, at, L, top + H + 30, { color: c.ink, size: fig, align: 'left', max: R, weight: 600 });
      }
    }

    function gateText(gx, h, wide = true) {
      if (st.mode === 'ova') {
        const yes = [0, 1, 2].filter(i => says(st.filters[i], [gx, h]));
        const tied = yes.length ? yes : [0, 1, 2];
        const who = tied.length === 1 ? `filed ${NAMES[tied[0]]}` : st.tie === 'first' ? `${tied.length}-way tie${wide ? ', filed' : ' →'} ${NAMES[tied[0]]}` : `${tied.length}-way tie${wide ? ', filed' : ','} at random`;
        return `${wide ? 'gate at ' : ''}x₁ = ${sgn(gx)}: ${yes.length} yes${yes.length === 1 ? '' : 'es'}, ${who}`;
      }
      const v = st.W.map(w => w[0] * gx + w[1] * h);
      return `${wide ? 'gate at ' : ''}x₁ = ${sgn(gx)}: top score ${NAMES[v.indexOf(Math.max(...v))]}`;
    }

    function exploreHeight(w) {
      const wide = w >= 600, pw = wide ? Math.round(w * 0.58) : w - 20, ph = Math.round(pw * (VIEW[3] - VIEW[2]) / (VIEW[1] - VIEW[0]));
      return wide ? 30 + ph + 44 : 30 + ph + 52 + 190 + 40;
    }

    const week = () => D.weeks[st.wi];
    const bestLearner = Wk => [1, 2].reduce((a, b) => (Wk.train[b][0] < Wk.train[a][0] ? b : a));

    function drawFix(s) {
      const { pen, c } = s, fig = size('--text-fig'), micro = size('--text-micro'), wide = s.w >= 600;
      const L = 14, R = s.w - 14, p = st.tries[st.tries.length - 1];
      label(s, wide ? 'Fresh mail through the gate, the latest certificate' : 'Fresh mail through the gate', L, 18, { color: c.ink, align: 'left', size: micro, font: 'ui', weight: 600, max: R });
      const sTop = 32, sH = 70, base = sTop + sH;
      pen.line([[L, base], [R, base]], c.rule, 1);
      if (!st.predicted) label(s, 'locked until you predict', (L + R) / 2, sTop + 40, { color: c.soft, size: fig });
      else if (!p) label(s, 'press Certify on fresh mail to send the gate through it', L, sTop + 40, { color: c.soft, size: fig, align: 'left', max: R });
      else {
        const cols = wide ? 80 : 36, vals = p.vals, per = vals.length / cols, u = st.anim ? ease(clamp(st.anim.u / 0.85)) : 1;
        const cw = (R - L) / cols, SC = 0.25;
        let read = 0, sum = 0;
        for (let k = 0; k < cols; k++) {
          const a = Math.floor(k * per), b = Math.floor((k + 1) * per);
          if ((k + 1) / cols > u + 1e-9) break;
          let t = 0; for (let n = a; n < b; n++) t += vals[n];
          read = b; sum += t;
          const v = b > a ? t / (b - a) : 0, hgt = Math.min(v, SC) / SC * (sH - 8);
          pen.rect(L + k * cw + 1, base - hgt, Math.max(1, cw - 2), hgt, c.ink, 0.75);
        }
        const gx = L + (R - L) * u;
        pen.line([[gx, sTop - 4], [gx, base + 4]], c.accent, 2);
        const run = read ? sum / read : 0;
        label(s, `read ${num(read)} of ${num(vals.length)} · ${wide ? 'running ' : ''}${p.num === 'cost' ? 'cost' : 'error'} ${f4(run)}`, L, base + 18, { color: c.ink, size: fig, align: 'left', max: R });
        if (wide) label(s, `bar: average ${p.num === 'cost' ? 'cost' : 'error'} of a slice, 0 to 0.25`, R, base + 18, { color: c.soft, size: fig, align: 'right', min: L + 360 });
      }
      const rTop = base + 56, gap = 48, SCX = 0.12, X = v => L + (R - L) * Math.min(v, SCX) / SCX;
      label(s, wide ? 'Certificates this week: measured value plus margin' : 'Certificates this week', L, rTop - 16, { color: c.ink, align: 'left', size: micro, font: 'ui', weight: 600, max: R });
      const axisY = rTop + D.tries * gap + 4, tx = X(D.target);
      pen.line([[tx, rTop - 8], [tx, axisY]], c.ink, 1.5, [5, 3]);
      label(s, `target ${D.target}`, tx + 5, rTop + 2, { color: c.ink, size: fig, align: 'left', max: R });
      st.tries.forEach((q, k) => {
        const y = rTop + 14 + k * gap, latest = k === st.tries.length - 1;
        const u = latest && st.anim ? ease(clamp((st.anim.u - 0.75) / 0.25)) : 1;
        const xm = X(q.meas), xc = X(q.cert);
        pen.rect(L, y - 6, (xm - L) * u, 12, c.ink, latest ? 1 : 0.5);
        if (u >= 1) {
          pen.line([[xm, y - 6], [xc, y - 6], [xc, y + 6], [xm, y + 6], [xm, y - 6]], c.ink, 1.5, [], latest ? 1 : 0.5);
          hatch(s, xm, y - 6, xc - xm, 12, c.soft);
          const pass = q.ship, ex = R - 22;
          if (pass) { pen.dot(ex, y, 4, c.ok); pen.tick(ex + 14, y, c.ok); }
          else pen.rect(ex - 4, y - 4, 8, 8, c.accent, latest ? 1 : 0.6);
          const text = `${wide ? `${SHORT[q.li]}, certifying ` : ''}${q.num === 'cost' ? 'users’ cost' : 'zero-one error'}, m = ${num(q.m)}: ${f4(q.cert)}${q.cert > SCX ? ', past the bar' : ''}${q.ship ? ', shipped' : ''}`;
          label(s, text, L, y + 22, { color: pass ? c.ink : latest ? c.accentInk : c.soft, size: fig, align: 'left', max: R, weight: latest ? 600 : 400, plate: true });
        }
      });
      pen.line([[L, axisY], [R, axisY]], c.rule, 1);
      [0, 0.03, 0.06, 0.09, 0.12].forEach((v, k, arr) => { pen.line([[X(v), axisY], [X(v), axisY + 4]], c.soft, 1); label(s, String(v), X(v), axisY + 17, { color: c.soft, size: fig, align: k === 0 ? 'left' : k === arr.length - 1 ? 'right' : 'center' }); });
    }

    const heightFor = w => (explore ? exploreHeight(w) : 32 + 70 + 56 + D.tries * 48 + 4 + 28);
    let World = null;
    const stage = K.stage(canvas, s => { if (explore) { World = World || world(st); drawSection(s, drawPlane(s)); } else drawFix(s); }, { height: heightFor });
    const loop = K.loop(host, dt => {
      if (!st.anim) { loop.stop(); return; }
      st.anim.u = Math.min(1, st.anim.u + dt / (explore ? 2.4 : 2.2));
      stage.redraw();
      if (st.anim.u >= 1) { st.anim = null; loop.stop(); stage.redraw(); }
    });
    const animate = () => { if (K.reduced.matches) { st.anim = null; return; } st.anim = { u: 0 }; loop.start(); };

    function exploreWhy(r) {
      if (!st.predicted) return 'Answer the question above to open the lab. Until then nothing moves.';
      const parts = [], p = st.share, home = JSON.stringify(st.cs) === JSON.stringify(HOME);
      if (st.mode === 'ova') {
        const wf = st.filters[1];
        if (wf.kind === 'no') parts.push(`The best halfspace for work says no everywhere: its error, ${pc(wf.err)}, is the work share itself${home && p === 20 ? ', as the proof showed' : ''}.`);
        else if (wf.kind === 'yes') parts.push(`The best halfspace for work says yes everywhere, error ${pc(wf.err)}.`);
        else {
          const caught = [0, 1, 2].filter(y => wf.u[0] * st.cs[y][0] + wf.u[1] * st.cs[y][1] > wf.s).map(y => NAMES[y]);
          parts.push(`The best halfspace for work now says yes on ${caught.length ? caught.join(' and ') : 'a sliver of the plane'}, error ${pc(wf.err)}, below the work share ${p}%.`);
        }
        parts.push(`Share of mail with 0, 1, 2 or 3 yeses: ${r.yesShare.map(pc).join(', ')}.`);
        parts.push(st.tie === 'first' ? 'A tie goes to the tied folder with the smallest index: personal, then work, then promotions.' : 'A tie goes to one of the tied folders at random; the readout counts the expected share misfiled.');
      } else {
        const def = JSON.stringify(st.W) === JSON.stringify(W0);
        parts.push(`Each message goes to the folder whose arrow it reaches furthest along; the dashed lines are where two top scores tie.${def ? ' These are the worked example’s three vectors.' : ''}`);
        parts.push(r.overall === 0 ? 'Every disc lies in its own region: no mistakes.' : `Misfiled: ${pc(r.overall)} of the mail.`);
        parts.push('The shares only reweight the mistakes; the regions do not move with them.');
      }
      if (p === 5) parts.push('This is the left end of the slider: work is 5% of the mail.');
      if (p === 60) parts.push('This is the right end of the slider: work is 60% of the mail, personal and promotions 20% each.');
      return parts.join(' ');
    }

    function exploreRender() {
      const on = st.predicted;
      World = world(st);
      const r = World;
      host.querySelectorAll('[data-mode]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.mode === st.mode)); b.disabled = !on; });
      host.querySelectorAll('[data-tie]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.tie === st.tie)); b.disabled = !on || st.mode !== 'ova'; });
      $('share').disabled = !on; $('share').value = String(st.share); $('share-out').textContent = `${st.share}%`;
      ['pin', 'reset'].forEach(k => { $(k).disabled = !on; });
      $('key-pin').hidden = !st.pinned;
      const lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else {
        lines.push(div([`${st.mode === 'ova' ? `one-versus-all, ties: ${st.tie === 'first' ? 'smallest index' : 'random'}` : 'one weight vector per folder'} · misfiled `, ['span', pc(r.overall), r.overall > 0 ? 'changed' : ''], ' of all mail']));
        lines.push(div([`per folder: ${NAMES.map((n, y) => `${n} ${pc(r.perFolder[y])}`).join(' · ')}`]));
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = exploreWhy(r);
      $('compare').hidden = !st.pinned;
      if (st.pinned) {
        const q = st.pinned, same = q.overall === r.overall;
        $('compare').textContent = `Pinned: ${q.mode === 'ova' ? `one-versus-all, ${q.tie === 'first' ? 'smallest index' : 'random'} ties` : 'one weight vector per folder'}, work ${q.share}%, misfiled ${pc(q.overall)} (work ${pc(q.perFolder[1])}). Now: misfiled ${pc(r.overall)} (work ${pc(r.perFolder[1])}).${same ? ' The same error as the pin.' : r.overall < q.overall ? ' Fewer mistakes than the pin.' : ' More mistakes than the pin.'}`;
      }
      canvas.setAttribute('aria-label', !on ? 'The three-disc lab, waiting for your prediction.' : `${st.mode === 'ova' ? 'One-versus-all' : 'One weight vector per folder'}. Shares ${r.ps.map(q => Math.round(q * 100)).join(', ')} percent. Misfiled ${pc(r.overall)}: personal ${pc(r.perFolder[0])}, work ${pc(r.perFolder[1])}, promotions ${pc(r.perFolder[2])}. ${gateText(gateX(), st.cs[1][1])}.`);
    }

    function fixWhy(p) {
      if (p.kind === 'bad') return 'Type a whole number of fresh messages from 100 to 5,000.';
      const Wk = week(), T = D.target, best = bestLearner(Wk), plan = Wk.plan[p.li], top = plan ? Math.floor(plan * D.within) : 0;
      const body = `measured ${f4(p.meas)} plus margin ${f4(p.mar)} from ${num(p.m)} fresh messages`;
      if (p.num === 'zo') return `Certified zero-one error ${f4(p.cert)}: ${body}. Your users asked what the mistakes cost, not how many there are${p.cert > T ? ', and this number is above 0.06 anyway' : ''}.`;
      if (p.li === 0) return `Certified cost ${f4(p.cert)}: ${body}, above ${T}. Each yes/no filter was trained on its own question only, and together they misfile ${pc(Wk.miss[0][3])} of the junk, the folder squeezed between work and promotions with the smallest share. A positive margin only adds to a training cost of ${Wk.train[0][0].toFixed(4)}.`;
      if (p.cert > T) {
        if (p.li === best && p.m >= plan) return `Your plan was right: fresh mail measured ${f4(p.meas)} this time, above the training cost plus the cushion, which happens in ${chanceText(1 - p.chance)} of weeks at this size. No certificate this week, but the streak holds.`;
        return `Measured ${f4(p.meas)} is under ${T}, but the margin ${f4(p.mar)} from ${num(p.m)} fresh messages is too wide: the certificate is ${f4(p.cert)}.`;
      }
      if (p.li !== best) return `Certified ${f4(p.cert)} ≤ ${T}: ${body}. But another learner on the menu has a lower training cost, so its plan needs less fresh mail, and operations pays per fresh label.`;
      if (p.m < plan) return `Certified ${f4(p.cert)} ≤ ${T} this time, but with fewer fresh messages than your team’s plan: at ${num(p.m)}, a filter like this one certifies in only ${chanceText(p.chance)} of weeks. Plan the fresh set before you spend it.`;
      if (p.m > top) return `Certified ${f4(p.cert)} ≤ ${T}, but with ${num(p.m)} fresh messages: operations pays per fresh label and refuses more than 2% above the team’s plan.`;
      return `Certified ${f4(p.cert)} ≤ ${T}: ${body}, as the team planned.`;
    }
    const chanceText = v => (v < 0.01 ? 'under 1%' : v > 0.99 ? 'over 99%' : `${Math.round(v * 100)}%`);

    function submit() {
      if (!st.predicted || st.shipped || st.out) return;
      const raw = $('m2').value.trim().replace(/[,\s]/g, ''), m = Number(raw);
      if (!/^\d+$/.test(raw) || m < 100 || m > D.fresh) { st.last = { kind: 'bad' }; render(); return; }
      const Wk = week(), code = Wk.streams[st.tries.length], vals = perMsg(code.slice(0, m), st.li, st.num);
      const meas = vals.reduce((a, b) => a + b, 0) / m, mar = margin(m), cert = meas + mar;
      const best = bestLearner(Wk), plan = Wk.plan[st.li], top = plan ? Math.floor(plan * D.within) : 0;
      const ok = st.num === 'cost' && st.li === best && m >= plan && m <= top && cert <= D.target;
      const p = { kind: 'try', li: st.li, num: st.num, m, vals, meas, mar, cert, ship: ok, chance: 1 };
      if (st.num === 'cost' && st.li > 0 && (m < plan || cert > D.target)) p.chance = passChance(Wk.probs[st.li], m);
      st.tries.push(p); st.last = p;
      if (ok) {
        st.shipped = true; st.streak += 1;
        st.ships.push({ wk: st.wi + 1, m, cert, meas });
        if (st.streak >= 3) { st.solved = true; st.won += 1; }
      } else if (st.num === 'cost' && st.li === best && m >= plan && cert > D.target) {
        st.out = true; st.held = true;
      } else if (st.tries.length >= D.tries) { st.out = true; st.streak = 0; st.ships = []; }
      animate();
      render();
      if (st.solved) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
      (st.shipped ? (st.solved ? $('another') : $('advance')) : st.out ? (st.held ? $('advance') : $('another')) : $('submit')).focus();
    }

    let counting = 0;
    function countDown(el, from, to, id) {
      if (el.dataset.run === String(id)) return;
      el.dataset.run = String(id);
      cancelAnimationFrame(counting);
      if (K.reduced.matches) { el.textContent = String(to); return; }
      const t0 = performance.now(), span = 1200;
      const step = t => { const u = Math.min(1, (t - t0) / span); el.textContent = String(Math.round(from + (to - from) * ease(u))); if (u < 1) counting = requestAnimationFrame(step); };
      counting = requestAnimationFrame(step);
    }

    function fixRender() {
      const on = st.predicted, Wk = week(), done = st.shipped || st.out;
      $('task-text').textContent = `Week ${st.wi + 1}. This week’s folders were each trained on 10,000 labelled messages; the table shows how they did on that training mail. Your users want the certified folder cost, measured cost on fresh mail plus the margin with δ = 0.05, at most ${D.target}. Your team plans the fresh set as if fresh mail will measure ${D.cushion} worse than the training mail, and operations pays for at most 2% more fresh mail than that plan needs. Each certificate spends new fresh mail; three certificates a week, and the folders ship three weeks in a row.`;
      rich($('train'), []);
      const head = document.createElement('tr');
      ['Folder learner', 'users’ cost', 'zero-one error'].forEach(t => { const th = document.createElement('th'); th.textContent = t; head.append(th); });
      $('train').append(head);
      Wk.train.forEach(([cst, err], k) => {
        const tr = document.createElement('tr');
        [LEARNERS[k], cst.toFixed(4), err.toFixed(4)].forEach(t => { const td = document.createElement('td'); td.textContent = t; tr.append(td); });
        $('train').append(tr);
      });
      $('streak').textContent = `week ${st.wi + 1} · target ${D.target} · fresh budget ${num(D.fresh)} · certificate ${Math.min(st.tries.length + (done ? 0 : 1), D.tries)} of ${D.tries} · shipped in a row: ${st.streak} of 3`;
      $('learners').querySelectorAll('button').forEach((b, k) => { b.setAttribute('aria-pressed', String(k === st.li)); b.disabled = !on || done; });
      $('numbers').querySelectorAll('button').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.num === st.num)); b.disabled = !on || done; });
      ['m2', 'm2-slide', 'submit'].forEach(k => { $(k).disabled = !on || done; });
      $('advance').hidden = !((st.shipped && !st.solved) || st.held);
      $('advance').textContent = `Next week`;
      $('another').hidden = !((st.out && !st.held) || st.solved);
      const p = st.last, lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else if (!p || p.kind !== 'try') lines.push(div([`${SHORT[st.li]} · certify ${st.num === 'cost' ? 'users’ cost' : 'zero-one error'} · m = ${$('m2').value || '?'}: not certified yet`]));
      else {
        lines.push(div([`${SHORT[p.li]} · certify ${p.num === 'cost' ? 'users’ cost' : 'zero-one error'} · m = ${num(p.m)}`]));
        lines.push(div([`measured ${f4(p.meas)} + margin ${f4(p.mar)} = `, ['span', f4(p.cert), p.ship ? 'k-pass' : 'changed'], ` · target ${D.target}`]));
      }
      $('result').replaceChildren(...lines);
      let why;
      if (!on) why = 'Answer the question above to open the controls.';
      else if (!p) why = `Choose a learner, the number to certify and how many fresh messages to spend, then press Certify on fresh mail. Work out the fresh set from the table before you spend it: each certificate uses one of ${D.tries} this week.`;
      else {
        why = fixWhy(p);
        if (p.kind === 'try') {
          if (st.solved) why += ' Three weeks shipped in a row.';
          else if (st.shipped) why += ` Shipped in a row: ${st.streak} of 3.`;
          else if (st.held) why += ' Press Next week.';
          else if (st.out) why += ` That was certificate ${D.tries} of ${D.tries}: this week the folders do not ship, and the streak starts again.`;
          else why += ` Certificate ${st.tries.length} of ${D.tries}.`;
        }
      }
      $('why').textContent = why;
      $('win').hidden = !st.solved;
      if (st.solved) {
        const from = Math.round(1000 * 0.15 * Wk.miss[0][3]), to = Math.round(1000 * 0.15 * Wk.miss[2][3]);
        countDown($('win-now'), from, to, String(st.won));
        rich($('win-rounds'), st.ships.slice(-3).flatMap((q, k) => [`${k ? ' ' : ''}Week ${q.wk}: `, ['b', num(q.m)], ' fresh messages, certified cost ', ['b', f4(q.cert)], ` ≤ ${D.target}.`]));
        $('win-story').textContent = `One weight vector per folder, trained on what mistakes cost, stops losing the folder in the middle: with four yes/no filters, ${from} junk messages in every 1,000 messages landed in the wrong folder; now ${to} do, and every week ships with a certificate written before the fresh mail was read.`;
      }
      canvas.setAttribute('aria-label', `Week ${st.wi + 1}: target ${D.target}, ${st.tries.length} certificates.${p && p.kind === 'try' ? ` Last: ${SHORT[p.li]}, certified ${f4(p.cert)}.` : ''}`);
    }

    function render() { if (explore) exploreRender(); else fixRender(); stage.resize(); }

    function pointerData(e) {
      const B = planeBox(stage), rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left, y = e.clientY - rect.top;
      return [VIEW[0] + (x - B.x) / B.w * (VIEW[1] - VIEW[0]), VIEW[2] + (B.y + B.h - y) / B.h * (VIEW[3] - VIEW[2]), x, y, B];
    }

    if (explore) {
      $('key-fix').hidden = true;
      ['task', 'fix-controls', 'advance', 'another', 'win'].forEach(k => { $(k).hidden = true; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. Take the three filters the prose found: personal and promotions perfect, the work filter saying no everywhere. The team changes only the tie rule: when several folders tie, one of them is picked at random. What share of all mail does one-versus-all misfile now?',
        options: [['20', 'Still 20%: all the work mail'], ['13', 'About 13%'], ['7', 'About 7%'], ['0', 'About 0%: ties stop favouring personal']],
        right: '13',
        hints: {
          20: 'A work message is a three-way tie of noes. When one of the three folders is picked at random, how often is it work?',
          7: 'A random pick lands in work one time in three. Is the misfiled part of the work mail one third or two thirds?',
          0: 'The tie rule is fair now, but the three filters still say the same thing about every work message. How often does a fair three-way pick land in work?',
        },
        explain: 'Every work message still gets three noes. A random pick files it in work one time in three, so two thirds of the work mail is misfiled: 2/3 × 20% = 13.3% of all mail, exactly. Personal and promotions messages get one yes each and never tie. A fairer tie rule spreads the damage; it cannot recover what the work filter never learned. The lab now runs with random ties: watch the gate cross the work disc.',
        onSolved: () => { st.predicted = true; st.tie = 'random'; animate(); render(); },
        focusAfter: () => host.querySelector('[data-tie="first"]'),
      });
      const settle = () => { animate(); render(); };
      host.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { st.mode = b.dataset.mode; settle(); }));
      host.querySelectorAll('[data-tie]').forEach(b => b.addEventListener('click', () => { st.tie = b.dataset.tie; settle(); }));
      $('share').addEventListener('input', () => { st.share = Number($('share').value); st.coarse = true; render(); });
      $('share').addEventListener('change', () => { st.coarse = false; settle(); });
      let drag = null;
      canvas.addEventListener('pointerdown', e => {
        if (!st.predicted) return;
        const [x, y, cx, cy, B] = pointerData(e), [px, py] = toPx(B);
        let hit = null;
        if (st.mode === 'mc') st.W.forEach((w, k) => { if (Math.hypot(px(w[0] * ARROW) - cx, py(w[1] * ARROW) - cy) < 14) hit = { kind: 'w', k }; });
        if (!hit) st.cs.forEach((c, k) => { if (Math.hypot(c[0] - x, c[1] - y) <= 1.15) hit = { kind: 'c', k }; });
        if (!hit) return;
        drag = hit; st.sel = hit.k; canvas.setPointerCapture(e.pointerId); e.preventDefault();
      });
      canvas.addEventListener('pointermove', e => {
        if (!drag) return;
        const [x, y] = pointerData(e);
        st.coarse = true;
        if (drag.kind === 'c') st.cs[drag.k] = [clamp(Math.round(x * 4) / 4, -7.75, 7.75), clamp(Math.round(y * 4) / 4, 1.5, 8.5)];
        else {
          let w = [x / ARROW, y / ARROW];
          const L = Math.hypot(...w);
          if (L > 2.8) w = w.map(v => v * 2.8 / L);
          st.W[drag.k] = w.map(v => Math.round(v * 100) / 100);
        }
        st.anim = null; render();
      });
      const end = () => { if (drag) { drag = null; st.coarse = false; settle(); } };
      canvas.addEventListener('pointerup', end);
      canvas.addEventListener('pointercancel', end);
      canvas.addEventListener('keydown', e => {
        if (!st.predicted) return;
        if (['1', '2', '3'].includes(e.key)) { st.sel = Number(e.key) - 1; stage.redraw(); e.preventDefault(); return; }
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
        if (!d) return;
        e.preventDefault();
        if (st.mode === 'mc') {
          const w = st.W[st.sel];
          st.W[st.sel] = [Math.round((w[0] + d[0] * 0.1) * 100) / 100, Math.round((w[1] + d[1] * 0.1) * 100) / 100];
        } else {
          const c = st.cs[st.sel];
          st.cs[st.sel] = [clamp(c[0] + d[0] * 0.25, -7.75, 7.75), clamp(c[1] + d[1] * 0.25, 1.5, 8.5)];
        }
        settle();
      });
      canvas.addEventListener('focus', () => stage.redraw());
      canvas.addEventListener('blur', () => stage.redraw());
      $('pin').addEventListener('click', () => {
        const r = world(st);
        st.pinned = { mode: st.mode, tie: st.tie, share: st.share, filters: st.filters, W: st.W.map(w => w.slice()), overall: r.overall, perFolder: r.perFolder };
        render();
      });
      $('reset').addEventListener('click', () => {
        Object.assign(st, fresh(), { pinned: null, tie: 'random' });
        settle(); $('reset').focus();
      });
    } else {
      $('key-ex').hidden = true; $('key-fix').hidden = false;
      ['explore-controls', 'pin', 'jump', 'reset'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls'].forEach(k => { $(k).hidden = false; });
      canvas.tabIndex = -1;
      LEARNERS.forEach((t, k) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = t;
        b.addEventListener('click', () => { st.li = k; render(); });
        $('learners').append(b);
      });
      NUMBERS.forEach(([v, t]) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.dataset.num = v;
        b.addEventListener('click', () => { st.num = v; render(); });
        $('numbers').append(b);
      });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'One prediction before the first week. Suppose the four yes/no filters, combined by one-versus-all, measure a users’ cost of 0.065 on fresh mail, and you spend all 5,000 fresh messages on them. Can their cost be certified at or below 0.06?',
        options: [['easy', 'Yes, easily'], ['just', 'Yes, just'], ['no', 'No'], ['delta', 'Only if you accept δ = 0.5']],
        right: 'no',
        hints: {
          easy: 'With 5,000 fresh messages the margin is 0.0192. The certificate is the measured cost plus the margin: where does 0.065 plus 0.0192 land?',
          just: 'The certificate is 0.065 plus a margin. Can adding a positive margin to 0.065 give 0.06 or less?',
          delta: 'A larger δ shrinks the margin, but never below zero. What is 0.065 plus a margin that is still positive?',
        },
        explain: 'The certificate is the measured cost plus a positive margin, so it stays above 0.065 at any number of fresh messages and any δ. More fresh mail narrows the margin; it cannot lower what the filters actually cost. Now this week’s folders.',
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => $('learners').querySelector('button'),
      });
      $('m2').addEventListener('input', () => { const m = Number($('m2').value.replace(/[,\s]/g, '')); if (m >= 100 && m <= D.fresh) $('m2-slide').value = String(m); render(); });
      $('m2-slide').addEventListener('input', () => { $('m2').value = $('m2-slide').value; render(); });
      $('m2').addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });
      $('submit').addEventListener('click', submit);
      const next = () => {
        Object.assign(st, { wi: (st.wi + 1) % D.weeks.length, tries: [], shipped: false, out: false, held: false, last: null, anim: null });
        if (st.solved) { st.solved = false; st.streak = 0; st.ships = []; }
        render(); $('learners').querySelector('button').focus();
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
