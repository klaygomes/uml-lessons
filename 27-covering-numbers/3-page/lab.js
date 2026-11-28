/* Overview with a magnifying loupe adapted from the iwrzwr visual archive, Slice Loupe (Selective Memory). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, C = window.CoverModel;
  const root = document.documentElement;
  const size = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = u => 1 - (1 - u) ** 3;
  const f1 = v => K.fmt(v, 1), f2 = v => K.fmt(v, 2), f3 = v => K.fmt(v, 3), f4 = v => K.fmt(v, 4);
  const int = v => Math.round(v).toLocaleString('en-US');
  const M_EXPLORE = 10000, CVAL = 100, TRIES = 3, START_SIGNS = 4;
  const SQRT = '√';
  const RULE_NAMES = { naive: '2ᵏ', min: '⌈2ᵏ√2⌉', round: '⌈2ᵏ⁺¹√2⌉' };
  const RULE_WORDS = { naive: '2ᵏ points per axis', min: '⌈2ᵏ√2⌉ points per axis', round: '⌈2ᵏ⁺¹√2⌉ points per axis' };
  const METHOD_NAMES = { chain: 'the chaining bound on your grids', closed: 'the closed formula 25.62/√m', measured: 'the measured estimate' };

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
    return [left, left + w];
  }

  function arrow(s, [x0, y0], [x1, y1], color, width = 3) {
    s.pen.line([[x0, y0], [x1, y1]], color, width);
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (len < 10) return;
    const ux = (x1 - x0) / len, uy = (y1 - y0) / len, h = 7;
    s.pen.line([[x1 - ux * h - uy * h * 0.6, y1 - uy * h + ux * h * 0.6], [x1, y1], [x1 - ux * h + uy * h * 0.6, y1 - uy * h - ux * h * 0.6]], color, 2);
  }

  const rc = j => 2 ** (-j / 10);
  const rName = j => j === 0 ? 'c' : j % 10 === 0 ? `c/${2 ** (j / 10)}` : `${f3(rc(j))}c`;
  const countAt = j => j === 0 ? 1 : C.perAxisAt(rc(j)) ** 2;
  const levelsAt = j => Math.floor(j / 10);

  const DISC = (() => {
    const pts = [];
    for (let i = 0; i < 16; i++) {
      const r = (i + 0.5) / 16, n = 4 + 6 * i;
      for (let a = 0; a < n; a++) pts.push([r * Math.cos((a + 0.5 * (i % 2)) / n * 2 * Math.PI), r * Math.sin((a + 0.5 * (i % 2)) / n * 2 * Math.PI)]);
    }
    return pts;
  })();
  const holes = (n, radius) => DISC.filter(([x, y]) => Math.hypot(x - C.nearest(x, n), y - C.nearest(y, n)) > radius + 1e-9);

  function grid(n) {
    const w = 2 / n, out = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) out.push([-1 + w / 2 + i * w, -1 + w / 2 + j * w]);
    return out;
  }

  function drawDisc(s, box, v) {
    const R = box.side / 2 - (v.loupe ? 22 : 10), cx = box.x + box.side / 2, cy = box.y + box.side / 2;
    const X = x => cx + x * R, Y = y => cy - y * R;
    const n = v.n, w = n ? 2 / n : 2;
    if (n && n <= 46) {
      for (let i = 0; i <= n; i++) {
        const t = -1 + i * w;
        s.pen.line([[X(t), Y(-1)], [X(t), Y(1)]], s.c.soft, 1, [], 0.22);
        s.pen.line([[X(-1), Y(t)], [X(1), Y(t)]], s.c.soft, 1, [], 0.22);
      }
    }
    if (v.pin && v.pin.n && v.pin.n <= 46 && v.pin.n !== n) {
      const pw = 2 / v.pin.n;
      for (let i = 0; i <= v.pin.n; i++) {
        const t = -1 + i * pw;
        s.pen.line([[X(t), Y(-1)], [X(t), Y(1)]], s.c.input, 1, [4, 3], 0.8);
        s.pen.line([[X(-1), Y(t)], [X(1), Y(t)]], s.c.input, 1, [4, 3], 0.8);
      }
    }
    if (v.holes) v.holes.forEach(([x, y]) => s.pen.dot(X(x), Y(y), 2, s.c.accent));
    if (n) {
      const dotR = n <= 12 ? 2.4 : n <= 24 ? 1.6 : 1;
      grid(n).forEach(([x, y]) => {
        const useless = Math.hypot(x, y) - 1 > v.radius;
        s.pen.dot(X(x), Y(y), dotR, s.c.ink, useless ? 0.3 : 1);
        if (v.circles && n <= 12) { s.ctx.globalAlpha = 0.55; s.pen.ring(X(x), Y(y), v.radius * R, s.c.soft, 1); s.ctx.globalAlpha = 1; }
      });
    } else {
      s.pen.dot(X(0), Y(0), 3, s.c.ink);
      if (v.circles) { s.ctx.globalAlpha = 0.55; s.pen.ring(X(0), Y(0), R, s.c.soft, 1); s.ctx.globalAlpha = 1; }
    }
    s.pen.ring(cx, cy, R, s.c.ink, 1.5);
    if (v.chain) {
      const pts = v.chain.map(([x, y]) => [X(x), Y(y)]);
      for (let i = 1; i < pts.length; i++) arrow(s, pts[i - 1], pts[i], i === pts.length - 1 && v.lastSoft ? s.c.soft : s.c.ink, i === pts.length - 1 && v.lastSoft ? 1.5 : 3);
    }
    if (v.aStar) {
      const ax = X(v.aStar[0]), ay = Y(v.aStar[1]);
      s.pen.dot(ax, ay, 3.5, s.c.ink);
      const out = v.aStar[0] >= 0 ? 'left' : 'right';
      label(s, 'a*', ax + (out === 'left' ? 8 : -8), ay + (v.aStar[1] >= 0 ? -6 : 16), { color: s.c.ink, align: out, plate: true });
    }
    if (v.loupe) {
      const hx = v.loupe.hw * R, ax = X(v.aStar[0]), ay = Y(v.aStar[1]);
      s.pen.line([[ax - hx, ay - hx], [ax + hx, ay - hx], [ax + hx, ay + hx], [ax - hx, ay + hx], [ax - hx, ay - hx]], s.c.ink, 1);
      v.loupe.box = [ax - hx, ay - hx, 2 * hx];
    }
    return { X, Y, R };
  }

  function drawLoupe(s, box, v) {
    const L = box.side, cx = box.x + L / 2, cy = box.y + L / 2, Z = (L / 2) / v.hw;
    const X = x => cx + (x - v.aStar[0]) * Z, Y = y => cy - (y - v.aStar[1]) * Z;
    s.ctx.save(); s.ctx.beginPath(); s.ctx.rect(box.x, box.y, L, L); s.ctx.clip();
    s.pen.rect(box.x, box.y, L, L, s.c.paper, 1);
    const n = v.n;
    if (n) {
      const w = 2 / n, lo = i => -1 + i * w;
      for (let i = 0; i <= n; i++) {
        const t = lo(i);
        if (Math.abs(t - v.aStar[0]) <= v.hw * 1.2) s.pen.line([[X(t), box.y], [X(t), box.y + L]], s.c.soft, 1, [], 0.3);
        if (Math.abs(t - v.aStar[1]) <= v.hw * 1.2) s.pen.line([[box.x, Y(t)], [box.x + L, Y(t)]], s.c.soft, 1, [], 0.3);
      }
      const near = p => Math.abs(p[0] - v.aStar[0]) <= v.hw + v.radius && Math.abs(p[1] - v.aStar[1]) <= v.hw + v.radius;
      const cols = [], w0 = -1 + w / 2;
      for (let i = 0; i < n; i++) { const t = w0 + i * w; if (Math.abs(t - v.aStar[0]) <= v.hw + v.radius) cols.push(t); }
      const rows = [];
      for (let i = 0; i < n; i++) { const t = w0 + i * w; if (Math.abs(t - v.aStar[1]) <= v.hw + v.radius) rows.push(t); }
      cols.forEach(x => rows.forEach(y => {
        if (!near([x, y])) return;
        if (v.circles) { s.ctx.globalAlpha = 0.55; s.pen.ring(X(x), Y(y), v.radius * Z, s.c.soft, 1); s.ctx.globalAlpha = 1; }
        s.pen.dot(X(x), Y(y), 3, s.c.ink, Math.hypot(x, y) - 1 > v.radius ? 0.3 : 1);
      }));
    } else {
      s.pen.dot(X(0), Y(0), 3.5, s.c.ink);
      if (v.circles) { s.ctx.globalAlpha = 0.55; s.pen.ring(X(0), Y(0), Z, s.c.soft, 1); s.ctx.globalAlpha = 1; }
    }
    s.ctx.beginPath(); s.ctx.strokeStyle = s.c.ink; s.ctx.lineWidth = 1.5; s.ctx.arc(X(0), Y(0), Z, 0, Math.PI * 2); s.ctx.stroke();
    if (v.chain) {
      const pts = v.chain.map(([x, y]) => [X(x), Y(y)]);
      for (let i = 1; i < pts.length; i++) arrow(s, pts[i - 1], pts[i], i === pts.length - 1 ? s.c.soft : s.c.ink, i === pts.length - 1 ? 1.5 : 3);
      if (v.chain.length > 1 && v.full) {
        const b = pts[pts.length - 2];
        s.pen.ring(b[0], b[1], 7, s.c.ink, 1.5);
      }
    }
    s.pen.dot(X(v.aStar[0]), Y(v.aStar[1]), 4, s.c.ink);
    s.ctx.restore();
    s.pen.line([[box.x, box.y], [box.x + L, box.y], [box.x + L, box.y + L], [box.x, box.y + L], [box.x, box.y]], s.c.ink, 1);
    label(s, `loupe ×${Z / v.R >= 10 ? Math.round(Z / v.R) : f1(Z / v.R)} around a*`, box.x + 6, box.y + 16, { color: s.c.soft, plate: true });
  }

  function connect(s, from, to) {
    if (!from) return;
    const [x, y, side] = from;
    const corners = to.top ? [[x, y], [x + side, y], [to.x, to.y + to.side], [to.x + to.side, to.y + to.side]] : [[x + side, y], [x + side, y + side], [to.x, to.y], [to.x, to.y + to.side]];
    s.pen.line([corners[0], corners[2]], s.c.soft, 1, [], 0.5);
    s.pen.line([corners[1], corners[3]], s.c.soft, 1, [], 0.5);
  }

  function gapBar(s, box, v) {
    const P = { x: box.x + 8, y: box.y + 126, w: box.w - 16, h: 20 };
    const D = { x: box.x + 8, y: box.y + 26, w: box.w - 16, h: 40 };
    const top = Math.ceil(Math.max(2 * v.eps, (v.total ?? 0) * 1.15, v.est * 1.15) * 10) / 10;
    const X = g => P.x + (g / top) * P.w;
    label(s, 'the gap, 0 to ' + f1(top), P.x, P.y - 8, { color: s.c.soft, font: 'ui' });
    s.pen.rect(P.x, P.y, P.w, P.h, s.c.paper2, 1);
    let at = 0;
    const seg = (len, color, alpha, text) => {
      const x0 = X(at), x1 = X(at + len);
      s.pen.rect(x0, P.y, Math.max(1, x1 - x0), P.h, color, alpha);
      if (text && x1 - x0 > 60) label(s, text, (x0 + x1) / 2, P.y + P.h - 5, { color: s.c.ink, align: 'center' });
      at += len;
    };
    seg(v.conf, s.c.soft, 0.35, 'confidence');
    if (v.segs) v.segs.forEach(([len, alpha, text]) => seg(len, v.pass ? s.c.ok : s.c.accent, alpha, text));
    s.pen.line([[X(v.eps), P.y - 4], [X(v.eps), P.y + P.h + 4]], s.c.ink, 1.5, [1.5, 3]);
    s.pen.line([[X(v.est), P.y - 2], [X(v.est), P.y + P.h + 2]], s.c.soft, 1.5, [4, 3]);
    label(s, `ε ${f2(v.eps)}`, X(v.eps), P.y + P.h + 16, { color: s.c.ink, align: 'center' });
    const lo = v.eps - 0.05, hi = v.eps + 0.05, xs = [X(Math.max(0, lo)), X(hi)];
    s.pen.line([[xs[0], P.y - 2], [xs[1], P.y - 2], [xs[1], P.y + P.h + 2], [xs[0], P.y + P.h + 2], [xs[0], P.y - 2]], s.c.ink, 1);
    s.pen.line([[xs[0], P.y - 2], [D.x, D.y + D.h]], s.c.soft, 1, [], 0.5);
    s.pen.line([[xs[1], P.y - 2], [D.x + D.w, D.y + D.h]], s.c.soft, 1, [], 0.5);
    const XD = g => D.x + ((g - lo) / (hi - lo)) * D.w;
    s.pen.line([[D.x, D.y], [D.x + D.w, D.y], [D.x + D.w, D.y + D.h], [D.x, D.y + D.h], [D.x, D.y]], s.c.ink, 1);
    label(s, `loupe ×${Math.round(top / (hi - lo))} around ε`, D.x, D.y - 8, { color: s.c.soft, font: 'ui' });
    for (let t = Math.ceil(lo * 100); t <= Math.floor(hi * 100); t++) {
      const g = t / 100, x = XD(g);
      s.pen.line([[x, D.y + D.h], [x, D.y + D.h - (t % 5 ? 4 : 8)]], s.c.soft, 1);
    }
    s.pen.line([[XD(v.eps), D.y], [XD(v.eps), D.y + D.h]], s.c.ink, 1.5, [1.5, 3]);
    if (v.est >= lo && v.est <= hi) s.pen.line([[XD(v.est), D.y], [XD(v.est), D.y + D.h]], s.c.soft, 1.5, [4, 3]);
    if (v.total != null) {
      const g = clamp(v.total, lo, hi), x = XD(g);
      s.pen.line([[x, D.y], [x, D.y + D.h]], v.pass ? s.c.ok : s.c.accent, 3);
      const text = v.total > hi ? `${f4(v.total)}, past the loupe` : v.total < lo ? `${f4(v.total)}, below the loupe` : f4(v.total);
      label(s, text, x + (x > D.x + D.w / 2 ? -6 : 6), D.y + 16, { color: v.pass ? s.c.ink : s.c.accentInk, align: x > D.x + D.w / 2 ? 'right' : 'left', plate: true });
    } else label(s, 'certified gap: shown when you sign', D.x + D.w / 2, D.y + D.h / 2 + 4, { color: s.c.soft, align: 'center', font: 'ui' });
    const B = { x: P.x, y: P.y + 74, w: P.w }, XB = m => B.x + (m / v.budget) * B.w;
    label(s, `labels m: ${int(v.m)} of the ${int(v.budget)} budget`, B.x, B.y - 10, { color: s.c.soft, font: 'ui' });
    s.pen.line([[B.x, B.y], [B.x + B.w, B.y]], s.c.soft, 1);
    [0, v.budget].forEach(t => s.pen.line([[XB(t), B.y - 4], [XB(t), B.y + 4]], s.c.soft, 1));
    s.pen.line([[B.x, B.y], [XB(v.m), B.y]], s.c.input, 3);
    s.pen.dot(XB(v.m), B.y, 5, s.c.input);
  }

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('cover-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    host.querySelectorAll('[data-for]').forEach(el => { el.htmlFor = uid + el.dataset.for; });
    const explore = mode === 'explore', canvas = $('stage');
    const fresh1 = () => ({ j: 30, circles: false, chain: false, seed: START_SIGNS });
    const fresh2 = () => ({ method: 'chain', rule: 'naive', m: 1000, M: 1, tries: [], last: null, done: false, out: false });
    const st = explore ? { predicted: false, pin: null, ...fresh1() } : { predicted: false, k: 0, solved: false, ledger: [], ...fresh2() };
    let grow = 1, anim = null;
    const measured = new Map();
    const estOf = m => { if (!measured.has(m)) measured.set(m, C.measuredR(m)); return measured.get(m); };
    const fewestOf = new Map();
    const caseOf = () => C.CASES[st.k % C.CASES.length];
    const fewest = () => { const c = caseOf(); if (!fewestOf.has(st.k)) fewestOf.set(st.k, C.fewest(c.eps, c.delta)); return fewestOf.get(st.k); };

    const same = p => p.method === st.method && p.rule === st.rule && p.m === st.m && p.M === st.M;

    function exploreScene() {
      const fit = C.bestFit(M_EXPLORE, st.seed), Kl = levelsAt(st.j);
      const pts = C.chainPoints(fit.aStar, Kl).concat([fit.aStar]);
      return { fit, Kl, pts, n: st.j === 0 ? 0 : C.perAxisAt(rc(st.j)) };
    }

    const stage = K.stage(canvas, s => {
      const wide = s.w >= 560;
      if (explore) {
        const sc = exploreScene(), on = st.predicted;
        const linksShown = st.chain && on ? (anim ? grow * (sc.pts.length - 1) : sc.pts.length - 1) : 0;
        let chain = null;
        if (linksShown > 0) {
          const whole = Math.floor(linksShown), part = linksShown - whole;
          chain = sc.pts.slice(0, whole + 1);
          if (part > 0 && whole + 1 < sc.pts.length) {
            const a = sc.pts[whole], b = sc.pts[whole + 1];
            chain.push([a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part]);
          }
        }
        const hw = sc.n ? 2.4 / sc.n : 1.15;
        const L = wide ? Math.min(s.w - (s.h - 40) - 60, s.h - 60) : Math.min(s.w - 16, 240);
        const S = wide ? s.h - 40 : Math.min(s.w - 16, 300);
        const overview = wide ? { x: 8, y: 30, side: S } : { x: (s.w - S) / 2, y: L + 66, side: S };
        const loupe = wide ? { x: s.w - L - 8, y: (s.h - L) / 2 + 8, side: L } : { x: (s.w - L) / 2, y: 28, side: L, top: true };
        const v = { n: sc.n, radius: rc(st.j), circles: st.circles && on, chain, aStar: sc.fit.aStar, lastSoft: true, pin: st.pin, loupe: { hw } };
        const geo = drawDisc(s, overview, v);
        connect(s, v.loupe.box, loupe);
        label(s, `${wide ? 'score set: disc of radius c · ' : ''}grid at r = ${rName(st.j)}: ${int(countAt(st.j))} ${countAt(st.j) === 1 ? 'representative' : 'representatives'}`, wide ? overview.x : s.w / 2, overview.y - 14, { color: s.c.soft, font: 'ui', align: wide ? 'left' : 'center', plate: true });
        drawLoupe(s, loupe, { n: sc.n, radius: rc(st.j), circles: st.circles && on, chain, aStar: sc.fit.aStar, hw, R: geo.R, full: !anim });
        if (!on) label(s, 'locked until you predict', s.w / 2, s.h - 8, { color: s.c.soft, align: 'center', font: 'ui', plate: true });
        return;
      }
      const c = caseOf(), n2 = C.perAxis(2, st.rule);
      const S = wide ? Math.min(s.h - 36, 300) : Math.min(s.w - 16, 280);
      const discBox = wide ? { x: 8, y: 28, side: S } : { x: (s.w - S) / 2, y: 28, side: S };
      label(s, `level 2 of your chain: ${n2} × ${n2} grid, radius c/4`, discBox.x, discBox.y - 10, { color: s.c.soft, font: 'ui' });
      drawDisc(s, discBox, { n: n2, radius: 0.25, circles: n2 <= 12, holes: holes(n2, 0.25), aStar: null });
      const gb = wide ? { x: S + 32, y: 24, w: s.w - S - 40, h: s.h - 40 } : { x: 0, y: S + 48, w: s.w, h: s.h - S - 56 };
      const est = 2 * estOf(st.m) + C.conf(st.m, c.delta), p = st.last && same(st.last) ? st.last : null;
      const view = { eps: c.eps, conf: C.conf(st.m, c.delta), est, m: st.m, budget: c.budget };
      if (p) {
        view.total = p.total; view.pass = p.total <= c.eps && !['measured', 'invalid'].includes(p.kind);
        view.segs = p.method === 'chain' ? [[2 * p.parts.links, 0.55, '2 × links'], [2 * p.parts.rounding, 0.85, '']]
          : p.method === 'closed' ? [[p.total - view.conf, 0.55, '2 × 25.62/√m']] : [[p.total - view.conf, 0.25, '2 × estimate']];
        if (p.method === 'measured') view.pass = false;
      }
      gapBar(s, gb, view);
    }, { height: w => explore ? (w < 560 ? 24 + Math.min(w - 16, 240) + 40 + Math.min(w - 16, 300) + 16 : 400) : (w < 560 ? 28 + Math.min(w - 16, 280) + 20 + 240 : 340) });

    const loop = K.loop(host, dt => {
      if (!anim) { loop.stop(); return; }
      anim.t = Math.min(1, anim.t + dt / anim.seconds);
      grow = ease(anim.t);
      if (anim.t >= 1) { anim = null; grow = 1; loop.stop(); stage.redraw(); return; }
      stage.redraw();
    });
    function animate(seconds) {
      if (K.reduced.matches) { anim = null; grow = 1; return; }
      anim = { t: 0, seconds }; grow = 0;
      loop.start();
    }

    function exploreWhy(sc) {
      if (!st.predicted) return 'Answer the question above to open the lab. Until then nothing moves.';
      const j = st.j, parts = [];
      if (j === 0) parts.push('At r = c one representative is enough, the origin, because every score vector has length at most c. This is level 0 of every chain. (The midpoint grid would use 4.)');
      else if (j % 10 === 0) {
        const k = j / 10, n = sc.n, raw = Math.SQRT2 * 2 ** k;
        parts.push(`At r = c/${2 ** k}: ⌈${SQRT}2 · ${2 ** k}⌉ = ⌈${f2(raw)}⌉ = ${n} points per axis, ${int(n * n)} representatives.`);
        if (k > 1) { const prev = C.perAxisAt(2 ** (1 - k)) ** 2; parts.push(n * n === 4 * prev ? `Halving from c/${2 ** (k - 1)} multiplied the count by exactly 4 this time: the ceiling gave ${Math.sqrt(prev)} points per axis there and exactly twice that here.` : `Halving from c/${2 ** (k - 1)} multiplied the count by ${f2(n * n / prev)}: about 4, as two dimensions predict, and not exactly 4 because of the ceiling.`); }
        parts.push('The number of messages never enters: r is measured in units of c.');
        if (j === 60) parts.push(`This is the finest radius here. No cover of the disc can use fewer than (c/r)² = ${int(4096)} representatives, so the grid’s ${int(n * n)} is about twice the least possible.`);
      } else {
        const n = sc.n;
        parts.push(`r = ${rName(j)} lies between two levels of the chain. The grid needs ⌈${SQRT}2 / ${f3(rc(j))}⌉ = ${n} points per axis, ${int(n * n)} in all. The chain uses only c, c/2, c/4, and so on: slide to one of them to see its level.`);
      }
      if (st.chain) {
        const Kl = sc.Kl, last = Math.hypot(sc.fit.aStar[0] - sc.pts[Kl][0], sc.fit.aStar[1] - sc.pts[Kl][1]) * CVAL;
        parts.push(Kl === 0 ? `With no level finer than c, the chain is one rounding: from 0 straight to a*, length ${f1(CVAL)}, which is c.` : `Chain through ${Kl} ${Kl === 1 ? 'level' : 'levels'}: every link within its limit 3c·2⁻ᵏ, and the last rounding, from b(${Kl}) to a*, is ${f1(last)} ≤ c/${2 ** Kl} = ${f1(CVAL / 2 ** Kl)}.`);
      }
      return parts.join(' ');
    }

    function exploreRender() {
      const on = st.predicted, sc = exploreScene();
      ['radius', 't-circles', 't-chain', 'signs', 'pin', 'reset'].forEach(k => { $(k).disabled = !on; });
      $('radius').value = String(st.j); $('radius-out').textContent = rName(st.j);
      $('t-circles').setAttribute('aria-pressed', String(st.circles));
      $('t-chain').setAttribute('aria-pressed', String(st.chain));
      $('key-pin').hidden = !st.pin;
      const lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else {
        const n = sc.n, count = countAt(st.j), rr = rc(st.j);
        lines.push(div([`r = ${rName(st.j)} · `, st.j === 0 ? ['span', 'one representative, the origin'] : ['span', `grid ${n} × ${n} = ${int(count)} representatives`]]));
        lines.push(div([`rounded bound (2c√2/r)² = ${int((2 * Math.SQRT2 / rr) ** 2)} · volume bound: at least (c/r)² = ${int(Math.ceil((1 / rr) ** 2 - 1e-9))}`]));
        if (st.chain) {
          const links = [];
          for (let k = 1; k <= sc.Kl; k++) links.push(`${f1(Math.hypot(sc.pts[k][0] - sc.pts[k - 1][0], sc.pts[k][1] - sc.pts[k - 1][1]) * CVAL)} ≤ ${f1(3 * CVAL * 2 ** -k)}`);
          const last = Math.hypot(sc.fit.aStar[0] - sc.pts[sc.Kl][0], sc.fit.aStar[1] - sc.pts[sc.Kl][1]) * CVAL;
          lines.push(div([`links at c = 100: ${links.length ? links.join(', ') : 'none'} · last rounding ${f1(last)} ≤ ${f1(CVAL * 2 ** -sc.Kl)}`]));
        }
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = exploreWhy(sc);
      $('compare').hidden = !st.pin;
      if (st.pin) {
        const now = countAt(st.j), ratio = now / st.pin.count;
        $('compare').textContent = `Pinned: r = ${st.pin.name}, ${int(st.pin.count)} ${st.pin.count === 1 ? 'representative' : 'representatives'}. Now: r = ${rName(st.j)}, ${int(now)}${now === st.pin.count ? ', the same as the pin.' : `, ${f2(ratio)} times the pinned count.`}`;
      }
      canvas.setAttribute('aria-label', on ? `Disc of radius c with the midpoint grid at r = ${rName(st.j)}: ${countAt(st.j)} representatives.${st.chain ? ` A chain from 0 to a* through ${sc.Kl} levels.` : ''}` : 'The cover lab, waiting for your prediction.');
    }

    function verdict(p) {
      const c = caseOf();
      if (p.method === 'measured') return 'measured';
      if (p.method === 'closed') return p.total <= c.eps ? 'closed-pass' : 'closed';
      if (!C.valid(p.rule)) return 'invalid';
      const best = C.bestM(p.m, p.rule);
      if (p.M < best) return 'shallow';
      if (p.M > best) return 'deep';
      if (p.rule === 'round') return p.total <= c.eps ? 'loose' : 'loose-short';
      if (p.total > c.eps) return 'short';
      if (p.m > Math.floor(fewest() * 1.02)) return 'wasteful';
      return 'ok';
    }

    function fixWhy(p) {
      const c = caseOf();
      if (!st.predicted) return 'Answer the question above to open the controls.';
      if (!p) return `Choose how to certify, the grids, m and the depth M, then sign. You have ${TRIES} signatures for this queue, so work the numbers out first, the way the worked example did.`;
      const m = int(p.m), eps = f2(c.eps), g = f4(p.total);
      const text = {
        measured: 'That is a measured estimate of R from 2,000 random sign vectors: a random guess at the quantity you were asked to bound, not a bound on it. The board signs only a proof.',
        closed: `The closed formula 25.62/√m rounds every level up. At m = ${m} it certifies a gap of ${g}, over ε = ${eps}; the covers you can build are smaller than the formula assumes.`,
        'closed-pass': `The closed formula certifies ${g}, but the board asked for the chaining bound on covers you built.`,
        invalid: `With 2ᵏ points per axis, level k’s grid leaves score vectors up to √2·c/2ᵏ from every representative, more than its radius c·2⁻ᵏ: the amber points on level 2. A level that is not a cover cannot be charged in the bound.`,
        shallow: `Level ${p.M + 1} still passes the refinement test, 6√(log N) ≤ √m, at m = ${m}: one more level would lower the bound, so ${p.M} is not the depth the theory justifies.`,
        deep: `Level ${p.M} fails the refinement test, 6√(log N) > √m, at m = ${m}: it raises the bound instead of lowering it. The justified depth stops before the first level that fails.`,
        loose: `Certified at ${g}, but each level’s grid has more points than a cover at that radius needs. Bigger covers cost labels: build the smallest grid the flat-set proposition allows.`,
        'loose-short': `Valid covers at their own best depth, but each level’s grid has more points than a cover at that radius needs, and the gap ${g} is over ε = ${eps}.`,
        short: `Valid covers at the depth the rule picks, but the certified gap is ${g}, over ε = ${eps}: m = ${m} labels are not enough for this queue.`,
        wasteful: `Certified: ${g} ≤ ${eps}. But every label costs money, and fewer labels also certify this queue at their own best depth. Ship the fewest that certify, within 2%.`,
        ok: `Certified: ${g} ≤ ${eps} with ${m} labels and a ${p.M}-level chain.`,
      }[p.kind];
      if (p.kind === 'ok') return text;
      return text + (st.out ? ` That was signature ${TRIES} of ${TRIES}: press Try a new case.` : ` Signature ${st.tries.length} of ${TRIES}.`);
    }

    function caseText() {
      const c = caseOf();
      return `${st.k ? 'Next' : 'This week'}: ${c.name} needs a certified gap of at most ε = ${f2(c.eps)} with δ = ${c.delta}, using at most ${int(c.budget)} labels. Ship the fewest labels that certify (within 2%), at the depth the refinement rule picks, with the chaining bound on grids you build. ${TRIES} signatures per queue.`;
    }

    function fixRender() {
      const on = st.predicted, closed = st.done || st.out, c = caseOf();
      $('task-text').textContent = caseText();
      $('streak').textContent = `${st.k ? `queue ${st.k + 1}` : 'first queue'} · signature ${Math.min(st.tries.length + (closed ? 0 : 1), TRIES)} of ${TRIES} · ε ${f2(c.eps)} · δ ${c.delta} · budget ${int(c.budget)}`;
      host.querySelectorAll('[data-method]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.method === st.method)); b.disabled = !on || closed; });
      host.querySelectorAll('[data-rule]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.rule === st.rule)); b.disabled = !on || closed; });
      ['m', 'm-num'].forEach(k => { $(k).max = String(c.budget); $(k).value = String(st.m); $(k).disabled = !on || closed; });
      $('m-out').textContent = int(st.m); $('m-end').textContent = `${int(c.budget)}, the budget`;
      ['depth', 'depth-num'].forEach(k => { $(k).value = String(st.M); $(k).disabled = !on || closed; });
      $('depth-out').textContent = String(st.M);
      $('check').disabled = !on || closed;
      $('retry').hidden = !(st.out && !st.done);
      $('another').hidden = !(st.solved && closed);
      const p = st.last && same(st.last) ? st.last : null, lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else {
        const n1 = C.perAxis(1, st.rule), n2 = C.perAxis(2, st.rule), ok = C.valid(st.rule);
        lines.push(div([`${METHOD_NAMES[st.method]} · ${RULE_WORDS[st.rule]} · m = ${int(st.m)} · M = ${st.M}`]));
        lines.push(div([`level 1: ${n1 * n1} points, covering radius ${f3(C.coverRadius(1, st.rule))}c against c/2 · level 2: ${n2 * n2} points, ${f3(C.coverRadius(2, st.rule))}c against c/4 · `, ['span', ok ? 'every level covers' : 'not every level covers', ok ? 'k-badge' : 'changed']]));
        lines.push(div([`confidence term √(2 log(2/δ)/m) = ${f4(C.conf(st.m, c.delta))}`]));
        lines.push(div([['span', `measured R ≈ ${f4(estOf(st.m))} from 2,000 random sign vectors: an estimate, not a certificate`, 'k-measured']]));
        if (p && p.kind === 'measured') lines.push(div(['gap from the estimate ', ['span', f4(p.total), 'changed'], ': refused, an estimate is not a certificate']));
        else if (p && p.kind === 'invalid') lines.push(div([['span', 'no certificate', 'changed'], ': the levels are not covers at their radii']));
        else if (p) lines.push(div(['certified gap ', ['span', f4(p.total), p.kind === 'ok' ? 'k-pass' : 'changed'], p.total <= c.eps ? ` ≤ ε = ${f2(c.eps)}` : ` > ε = ${f2(c.eps)}`]));
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = fixWhy(p);
      $('win').hidden = !st.solved;
      if (st.solved && st.ledger.length && $('win').dataset.done !== String(st.ledger.length)) {
        $('win').dataset.done = String(st.ledger.length);
        const e = st.ledger[st.ledger.length - 1], cc = C.CASES[e.k % C.CASES.length], ol = $('win-list');
        $('win-head').textContent = `Certified: ${cc.name} ships`;
        ol.replaceChildren();
        [['Labels: ', int(e.m), `, within 2% of the fewest that certify, ${int(e.fewest)}`],
          ['Depth: ', `${e.M} levels`, `, the refinement rule’s choice at m = ${int(e.m)}`],
          ['Gap: ', f4(e.total), ` ≤ ε = ${f2(cc.eps)} at δ = ${cc.delta}, from valid grid covers`],
        ].forEach(([a, b, z]) => { const li = document.createElement('li'); rich(li, [a, ['b', b], z]); ol.append(li); });
        countDown($('win-now'), C.gap(1000, 1, cc.delta, 'min'), e.total);
        $('win-story').textContent = `The board signs. ${cc.name[0].toUpperCase() + cc.name.slice(1)} ships with ${int(e.m)} labels and a ${e.M}-level chain on grids of 9, 36, 144, … points. The measured estimate said ${f4(2 * estOf(e.m) + C.conf(e.m, cc.delta))}; the certificate never needed it. ${st.ledger.length > 1 ? `Queues certified this session: ${st.ledger.length}.` : ''}`.trim();
      }
      canvas.setAttribute('aria-label', `Level 2 of a chain with ${RULE_WORDS[st.rule]}${C.valid(st.rule) ? ', a valid cover' : ', leaving amber score vectors uncovered'}; a gap bar against ε = ${f2(c.eps)}${p ? `, certified gap ${f4(p.total)}` : ''}.`);
    }

    function countDown(el, from, to) {
      if (K.reduced.matches) { el.textContent = f4(to); return; }
      const t0 = performance.now(), span = 1400;
      const step = t => { const u = Math.min(1, (t - t0) / span); el.textContent = f4(from + (to - from) * ease(u)); if (u < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }

    function check() {
      if (!st.predicted || st.done || st.out) return;
      const c = caseOf();
      const p = { method: st.method, rule: st.rule, m: st.m, M: st.M };
      if (p.method === 'chain') { p.parts = C.parts(p.m, p.M, p.rule); p.total = 2 * (p.parts.rounding + p.parts.links) + C.conf(p.m, c.delta); }
      else if (p.method === 'closed') p.total = C.closedGap(p.m, c.delta);
      else p.total = 2 * estOf(p.m) + C.conf(p.m, c.delta);
      p.kind = verdict(p);
      st.tries.push(p); st.last = p;
      if (p.kind === 'ok') {
        st.done = true;
        st.ledger.push({ m: p.m, M: p.M, total: p.total, k: st.k, fewest: fewest() });
        if (!st.solved) { st.solved = true; document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' })); }
      } else if (st.tries.length >= TRIES) st.out = true;
      render();
      (st.done ? $('another') : st.out ? $('retry') : $('check')).focus();
    }

    function goCase(k) {
      Object.assign(st, { k }, fresh2());
      render();
      host.querySelector('[data-method]').focus();
    }

    function render() { if (explore) exploreRender(); else fixRender(); stage.resize(); }

    function buttons(group, items, attr, onPick) {
      items.forEach(([v, t]) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.dataset[attr] = v;
        b.addEventListener('click', () => onPick(v));
        $(group).append(b);
      });
    }

    if (explore) {
      ['task', 'fix-controls', 'another', 'retry', 'win', 'key-fix'].forEach(k => { $(k).hidden = true; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. The midpoint grid covering the disc at radius c/8 has 12 points per axis, 144 representatives. Halve the radius to c/16. Exactly how many representatives does the midpoint grid need now?',
        options: [['288', '288'], ['529', '529'], ['576', '576'], ['m', 'It depends on m']],
        right: '529',
        hints: {
          288: 'Your 288 doubles the count. The grid has a number of points per axis and two axes: what happens to the points per axis when r halves, and what happens to its square?',
          576: 'Your 576 is 24 × 24, exactly twice the 12 points per axis. But the count per axis is a ceiling, ⌈c√2/r⌉, and at c/8 it rounded 11.31 up to 12. What does it round to at c/16?',
          m: 'Your answer says m matters. In the flat-set proposition the count ⌈c√d/r⌉ᵈ sees r only as a fraction of c. Does the number of messages appear anywhere else?',
        },
        explain: `⌈c√2/r⌉ = ⌈16√2⌉ = ⌈22.63⌉ = 23 points per axis, so 23² = 529: ${f2(529 / 144)} times 144. About 4 times, as two dimensions predict, but not exactly, because at c/8 the ceiling rounded 11.31 up to 12 while at c/16 it rounds 22.63 up only to 23. And m never enters: the radius is measured in units of c. Slide to c/16 to see it, then draw a chain.`,
        onSolved: () => { st.predicted = true; render(); document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' })); },
        focusAfter: () => $('radius'),
      });
      $('radius').addEventListener('input', () => { st.j = Number($('radius').value); render(); });
      $('t-circles').addEventListener('click', () => { st.circles = !st.circles; render(); });
      $('t-chain').addEventListener('click', () => { st.chain = !st.chain; render(); if (st.chain) animate(1.6); });
      $('signs').addEventListener('click', () => { st.seed += 1; render(); if (st.chain) animate(1.6); });
      $('pin').addEventListener('click', () => { st.pin = { j: st.j, n: st.j === 0 ? 0 : C.perAxisAt(rc(st.j)), count: countAt(st.j), name: rName(st.j) }; render(); });
      $('reset').addEventListener('click', () => { anim = null; grow = 1; Object.assign(st, fresh1(), { pin: null }); render(); $('reset').focus(); });
    } else {
      ['explore-controls', 'pin', 'jump', 'reset', 'key-explore'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls', 'key-fix'].forEach(k => { $(k).hidden = false; });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      const base = C.fewest(0.25, 0.05, 'min', 100), strict = C.fewest(0.25, 0.001, 'min', 100), b1 = C.fewest(0.25, 0.05), s1 = C.fewest(0.25, 0.001);
      K.ask(q, {
        question: `One prediction before the first signature. The worked example found that ${int(base)} labels, in steps of 100, certify ε = 0.25 at δ = 0.05. If the board wanted δ = 0.001 instead, fifty times stricter, with the same ε, about how many labels would the best chain need?`,
        options: [['same', 'About the same: under 1% more'], ['ten', 'About 10% more'], ['half', 'About 50% more'], ['fifty', 'About 50 times as many']],
        right: 'ten',
        hints: {
          same: 'Your “under 1%” says δ barely matters. δ sits in the confidence term √(2 log(2/δ)/m): how much does √(2 log(2/δ)) grow from δ = 0.05 to 0.001, next to what the chain contributes?',
          half: 'Your 50% puts much of the gap in the confidence term. At 9,900 labels the confidence term is 0.0273 of the 0.2488: what share is that, and how much can a logarithm change it?',
          fifty: 'Your “50 times” treats δ as if it entered like 1/δ. Where does δ appear in the gap, and inside which functions?',
        },
        explain: `Computed: ${int(strict)} labels in steps of 100 (${int(s1)} exactly, against ${int(b1)} at δ = 0.05), about ${Math.round((s1 / b1 - 1) * 100)}% more. δ enters only through √(2 log(2/δ)), which grows from ${f2(Math.sqrt(2 * Math.log(40)))} to ${f2(Math.sqrt(2 * Math.log(2000)))}, next to about 22 from the chain, so the whole constant grows by about 5% and m, which goes like its square, by about 10%. Confidence is cheap; the chain is what costs labels. Now certify the queues.`,
        onSolved: () => { st.predicted = true; render(); },
        focusAfter: () => host.querySelector('[data-method]'),
      });
      const pick = (key, v) => { if (st.done || st.out) return; st[key] = v; render(); };
      buttons('methods', Object.entries({ chain: 'Chaining bound on my grids', closed: 'Closed formula 25.62/√m', measured: 'Measured estimate' }), 'method', v => pick('method', v));
      buttons('rules', [['naive', '2ᵏ'], ['min', '⌈2ᵏ√2⌉'], ['round', '⌈2ᵏ⁺¹√2⌉']], 'rule', v => pick('rule', v));
      const setM = raw => { const c = caseOf(); const v = Math.round(Number(raw)); if (!Number.isFinite(v)) return; st.m = clamp(v, 100, c.budget); render(); };
      const setD = raw => { const v = Math.round(Number(raw)); if (!Number.isFinite(v)) return; st.M = clamp(v, 1, 400); render(); };
      $('m').addEventListener('input', () => { if (!st.done && !st.out) setM($('m').value); });
      $('m-num').addEventListener('change', () => { if (!st.done && !st.out) setM($('m-num').value); });
      $('depth').addEventListener('input', () => { if (!st.done && !st.out) setD($('depth').value); });
      $('depth-num').addEventListener('change', () => { if (!st.done && !st.out) setD($('depth-num').value); });
      $('check').addEventListener('click', check);
      $('retry').addEventListener('click', () => goCase(st.k + 1));
      $('another').addEventListener('click', () => goCase(st.k + 1));
    }
    render();
    return { host, st, check, goCase };
  }

  window.CoverLab = { act1: mount(document.getElementById('lab'), 'explore') };
  document.getElementById('start-act2').addEventListener('click', () => {
    const m = document.getElementById('act2-mount'), host = document.createElement('div');
    host.className = 'lab'; host.id = 'lab2';
    m.replaceWith(host);
    window.CoverLab.act2 = mount(host, 'fix');
    host.querySelector('.k-ask button').focus();
  });
})();
