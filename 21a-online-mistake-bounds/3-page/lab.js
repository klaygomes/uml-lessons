/* Relay drawing adapted from the iwrzwr visual archive, Causal Relay (Causal Instruments). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, M = window.OnlineModel, CL = M.CLASSES;
  const root = document.documentElement;
  const px = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const ease = u => 1 - (1 - u) ** 3;
  const SUBS = '₀₁₂₃₄₅₆₇₈₉';
  const LEARNERS = ['consistent', 'halving', 'soa'];
  const NAME = { consistent: 'Consistent', halving: 'Halving', soa: 'SOA' };
  const word = y => (y ? 'junk (1)' : 'keep (0)');
  const s = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const AFTER = 200;

  const CLASS_ORDER = ['H1', 'ten', 'sing8', 'AB', 'thr15'];
  const CLASS_BUTTON = { H1: 'ℋ₁ (4)', ten: 'Ten one-feature (10)', sing8: 'Singletons (8)', AB: 'Parts A and B (9)', thr15: 'Thresholds, 15 scores (16)' };
  const NOTES = {
    H1: ['Messages are four bits FLUN, and h', ['sub', 'F'], ' says junk exactly when the F bit is 1, and so on: the class of the worked tables.'],
    ten: ['Lesson 1’s class: a message has ten yes/no features, and h', ['sub', 'j'], ' says junk exactly when feature j is present. Toggle the features a message has.'],
    sing8: ['One rogue sender, from “Three classes, three dimensions”: a message is just its sender, 1 to 8, and h', ['sub', 'j'], ' says junk exactly when the sender is j.'],
    AB: ['The class from “The Standard Optimal Algorithm”: eight messages x', ['sub', '0'], ', u, v, s', ['sub', '1'], ' to s', ['sub', '5'], '. A', ['sub', 'j'], ' says junk only on s', ['sub', 'j'], '. B', ['sub', 'uv'], ' says junk on x', ['sub', '0'], ', keep on every s', ['sub', 'j'], ', and its two digits are its labels on u and v.'],
    thr15: ['A message is a spam score from 0 to 14. Each cut-off θ = −1, 0, …, 14 is a hypothesis that says junk when the score is above θ: 16 hypotheses.'],
    thr7: ['A message is a spam score from 0 to 6, and each cut-off θ = −1, 0, …, 6 says junk when the score is above θ: 8 hypotheses.'],
  };
  const WEEKS = [
    { cls: 'ten', budget: 3, text: 'Week 1. The junk follows one of lesson 1’s ten one-feature hypotheses, h₁ to h₁₀. Mistake budget: 3, ever.' },
    { cls: 'AB', budget: 2, text: 'Week 2. The class is parts A and B together, the nine hypotheses of “The Standard Optimal Algorithm”. Mistake budget: 2, ever.' },
    { cls: 'thr15', budget: 4, text: 'Week 3. The junk is a threshold on a spam score with 15 grid values, 0 to 14: 16 cut-offs. Mistake budget: 4, ever.' },
  ];
  const EXTRA = [
    { cls: 'sing8', budget: 1, text: 'Extra week. One rogue sender among eight: the eight singletons. Mistake budget: 1, ever.' },
    { cls: 'thr7', budget: 3, text: 'Extra week. A threshold on a spam score with 7 grid values, 0 to 6: 8 cut-offs. Mistake budget: 3, ever.' },
    { cls: 'H1', budget: 2, text: 'Extra week. The four hypotheses of ℋ₁ from the worked tables. Mistake budget: 2, ever.' },
  ];

  const msgText = (C, m) => (C.key === 'AB' ? m.label.replace(/\d/, d => SUBS[d]) : m.label);
  function hypParts(C, h) {
    if (C.key === 'AB') return [h.id[0], ['sub', h.id.slice(1)]];
    if (C.key.startsWith('thr')) return [h.text];
    return ['h', ['sub', h.sub]];
  }
  const hypPlain = (C, h) => (C.key === 'AB' ? h.id[0] + h.id.slice(1).replace(/\d/g, d => SUBS[d]) : C.key.startsWith('thr') ? h.text : `h${h.sub}`);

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
  const survivors = (C, V) => C.hyps.filter((_, j) => V & (1 << j));

  function mount(host, mode) {
    host.replaceChildren(document.getElementById('adversary-lab').content.cloneNode(true));
    const uid = `${host.id}-`, $ = k => host.querySelector(`[data-k="${k}"]`);
    host.querySelectorAll('[data-k]').forEach(el => { el.id = uid + el.dataset.k; });
    const explore = mode === 'explore', canvas = $('stage');
    const lname = l => (l === 'soa' && explore ? 'the third learner' : NAME[l]);
    const Lname = l => (l === 'soa' && explore ? 'The third learner' : NAME[l]);

    const st = {
      predicted: false, cls: explore ? 'thr15' : WEEKS[0].cls, learner: explore ? 'halving' : 'consistent',
      game: null, traces: [], sel: null, forced: {}, best: {}, playing: 0, paused: false,
      wi: 0, extra: -1, week: WEEKS[0], entries: { consistent: '', halving: '', soa: '' }, ship: 'consistent',
      tries: 0, phase: 'plan', rows: {}, last: null, shipped: [], after: null, won: 0,
    };
    let anim = null, clock = 0;
    const cls = () => CL[st.cls];

    function newGame(keepTraces = true) {
      if (st.game && st.game.rounds.length && keepTraces) st.traces = [...st.traces, st.game].slice(-6);
      if (!keepTraces) st.traces = [];
      st.game = { rounds: [], V: cls().full, pending: null, learner: st.learner };
      anim = null;
    }
    const over = () => M.bits(st.game.V) === 1;
    const mistakes = g => g.rounds.filter(r => r.mistake).length;

    function treeGeom(sw, sh) {
      const top = 34, bottom = 46, pad = 16;
      const treeH = sh - top - bottom;
      return { pad, top, treeH, mid: top + treeH / 2, S: treeH / 4 };
    }
    function stations(g, G, dx) {
      const out = [[G.pad + 6, G.mid]];
      g.rounds.forEach((r, t) => {
        const [x, y] = out[t];
        out.push([x + dx, y + (r.y ? 1 : -1) * G.S * 0.5 ** t]);
      });
      return out;
    }
    const elbow = ([x0, y0], [x1, y1]) => { const knee = (x0 + x1) / 2; return [[x0 + 6, y0], [knee, y0], [knee, y1], [x1 - 6, y1]]; };
    function pointOn(path, u) {
      const segs = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]));
      let d = u * segs.reduce((a, b) => a + b, 0);
      for (let i = 0; i < segs.length; i++) {
        if (d <= segs[i] || i === segs.length - 1) { const r = segs[i] ? Math.min(1, d / segs[i]) : 1; return [path[i][0] + (path[i + 1][0] - path[i][0]) * r, path[i][1] + (path[i + 1][1] - path[i][1]) * r]; }
        d -= segs[i];
      }
      return path[path.length - 1];
    }

    function draw(sx) {
      const fs = px('--text-fig'), C = cls(), G = treeGeom(sx.w, sx.h), g = st.game, P = sx.pen;
      const mono = getComputedStyle(root).getPropertyValue('--font-mono').trim();
      const head = explore
        ? (st.predicted ? `${C.short} · ${lname(st.learner)}` : 'The game opens once you have predicted.')
        : (st.predicted ? `${st.extra >= 0 ? 'extra week' : `week ${st.wi + 1}`} · ${C.short} · budget ${st.week.budget}` : 'The weeks open once you have predicted.');
      P.text(head, G.pad, 18, { align: 'left', color: sx.c.soft, size: fs, font: 'ui' });
      if (!g || (!explore && st.phase === 'plan' && !g.rounds.length)) {
        if (!explore && st.predicted) P.text('The best adversary plays the week once your plan checks out.', sx.w / 2, G.mid, { color: sx.c.soft, size: fs + 1, font: 'ui' });
        drawTally(sx, G, 0);
        return;
      }
      const games = [...st.traces, g], len = Math.max(6, ...games.map(q => q.rounds.length + 1));
      const dx = (sx.w - 2 * G.pad - 16) / len;
      st.traces.forEach(q => {
        const pts = stations(q, G, dx);
        pts.slice(1).forEach((p, t) => P.line(elbow(pts[t], p), sx.c.rule, 1.5));
        pts.slice(0, -1).forEach(([x, y]) => P.rect(x - 3, y - 3, 6, 6, sx.c.soft, 0.35));
      });
      const pts = stations(g, G, dx), shown = anim ? g.rounds.length - 1 : g.rounds.length;
      for (let t = 0; t < shown; t++) {
        const path = elbow(pts[t], pts[t + 1]);
        P.line(path, sx.c.ink, 1.5, [], 0.75);
        if (dx >= 30 && Math.abs(pts[t + 1][1] - pts[t][1]) >= fs + 4) {
          const [kx] = path[1], ky = (pts[t][1] + pts[t + 1][1]) / 2;
          P.text(String(g.rounds[t].y), kx + 5, ky + fs / 2 - 2, { align: 'left', color: sx.c.soft, size: fs, font: 'mono' });
        }
      }
      if (anim) {
        const t = g.rounds.length - 1, path = elbow(pts[t], pts[t + 1]), u = ease(Math.min(1, anim.t));
        const cut = [];
        for (let k = 0; k <= 12; k++) cut.push(pointOn(path, (u * k) / 12));
        P.line(cut, sx.c.ink, 1.5, [], 0.75);
        const [mx, my] = pointOn(path, u);
        P.rect(mx - 2.5, my - 2.5, 5, 5, sx.c.ink);
      }
      const box = (x, y, filled, color) => {
        if (filled) P.rect(x - 5, y - 5, 10, 10, color);
        else { P.rect(x - 5, y - 5, 10, 10, sx.c.paper); sx.ctx.strokeStyle = color; sx.ctx.lineWidth = 1.5; sx.ctx.strokeRect(x - 4.25, y - 4.25, 8.5, 8.5); }
      };
      g.rounds.forEach((r, t) => {
        const [x, y] = pts[t];
        box(x, y, r.mistake, r.mistake ? sx.c.accent : sx.c.ink);
        if (r.mistake) P.cross(x, y, sx.c.paper);
      });
      if (g.pending) {
        const [x, y] = pts[g.rounds.length], pulse = K.reduced.matches || st.paused ? 1 : 0.55 + 0.45 * Math.abs(Math.sin(clock * 3));
        box(x, y, false, sx.c.ink);
        P.rect(x - 2, y - 2, 4, 4, sx.c.ink, pulse);
      } else if (over() && !anim) {
        const [x, y] = pts[g.rounds.length];
        sx.ctx.strokeStyle = sx.c.ink; sx.ctx.lineWidth = 1.5; sx.ctx.strokeRect(x - 3.25, y - 6.25, 6.5, 12.5);
      }
      sx.ctx.font = `400 ${fs}px ${mono}`;
      const labelled = [...g.rounds.map(r => r.msg), ...(g.pending ? [g.pending.msg] : [])];
      labelled.forEach((m, t) => {
        const text = msgText(C, m).replace('score ', '').replace('sender ', '');
        if (sx.ctx.measureText(text).width + 6 > dx && t < labelled.length - 1) return;
        const [x, y] = pts[t];
        P.text(text, x, y - 10, { color: sx.c.ink, size: fs, font: 'mono' });
      });
      drawTally(sx, G, mistakes(g));
    }

    function drawTally(sx, G, n) {
      const fs = px('--text-fig'), P = sx.pen, y = sx.h - 22, x0 = G.pad + 76;
      P.text('mistakes', G.pad, y + 5, { align: 'left', color: sx.c.ink, size: fs, font: 'ui' });
      const budget = explore ? 0 : st.week.budget, cells = Math.max(n, budget), step = Math.min(14, (sx.w - x0 - 90) / Math.max(1, cells));
      for (let i = 0; i < n; i++) P.rect(x0 + i * step, y - 5, Math.min(10, step - 2), 10, sx.c.accent);
      const xn = x0 + Math.max(n, 0) * step + (n ? 4 : 0);
      P.text(String(n), xn, y + 5, { align: 'left', color: sx.c.ink, size: fs, font: 'mono' });
      if (budget) {
        const xb = x0 + budget * step - 2;
        P.line([[xb, y - 10], [xb, y + 10]], sx.c.ink, 1.5, [3, 2]);
        P.text(`budget ${budget}`, sx.w - G.pad, y + 5, { align: 'right', color: sx.c.ink, size: fs, font: 'mono' });
      }
    }

    const stage = K.stage(canvas, draw, { height: w => (w < 560 ? 250 : 230) });
    const loop = K.loop(host, dt => {
      clock += dt;
      if (anim) { anim.t += dt / 0.55; if (anim.t >= 1) anim = null; }
      stage.redraw();
      if (!anim && !(st.game && st.game.pending)) loop.stop();
    });
    const motion = () => { if (!st.paused && !K.reduced.matches) loop.start(); else { anim = null; stage.redraw(); } };

    function send(msg) {
      const C = cls(), g = st.game;
      if (g.pending || over()) return;
      g.pending = { msg, p: M.predict(C, g.learner, g.V, msg.mask) };
      render(); motion();
    }
    function label(y) {
      const C = cls(), g = st.game, pd = g.pending;
      if (!pd) return;
      const W = M.after(g.V, pd.msg.mask, y);
      if (!W) return;
      g.rounds.push({ msg: pd.msg, p: pd.p, y, mistake: pd.p !== y, before: g.V, after: W });
      g.V = W; g.pending = null;
      anim = { t: 0 };
      if (explore && !st.playing) {
        const f = (st.forced[st.cls] = st.forced[st.cls] || {});
        f[g.learner] = Math.max(f[g.learner] || 0, mistakes(g));
      }
      render(); motion();
    }

    let playId = 0;
    function play(onDone) {
      const C = cls(), seq = M.attack(C, st.learner), id = ++playId;
      newGame(); st.playing = id; st.game.byAdversary = true;
      const finish = () => {
        if (playId !== id) return;
        st.playing = 0;
        if (explore) { const b = (st.best[st.cls] = st.best[st.cls] || {}); b[st.learner] = seq.filter(r => r.mistake).length; }
        render();
        if (onDone) onDone(seq);
      };
      const instant = () => K.reduced.matches || st.paused;
      if (instant()) { seq.forEach(r => { st.game.pending = { msg: r.msg, p: r.p }; label(r.y); }); anim = null; finish(); return; }
      let k = 0;
      const step = () => {
        if (playId !== id) return;
        if (k >= seq.length) { finish(); return; }
        if (instant()) { seq.slice(k).forEach(r => { st.game.pending = { msg: r.msg, p: r.p }; label(r.y); }); anim = null; k = seq.length; finish(); return; }
        const r = seq[k];
        send(r.msg);
        setTimeout(() => { if (playId !== id) return; label(r.y); k += 1; setTimeout(step, 520); }, 520);
      };
      render();
      step();
    }
    function skip() {
      if (!st.playing) return;
      const id = st.playing, C = cls(), seq = M.attack(C, st.game.learner);
      playId += 1;
      st.game = { rounds: [], V: C.full, pending: null, learner: st.learner, byAdversary: true };
      seq.forEach(r => { st.game.pending = { msg: r.msg, p: r.p }; label(r.y); });
      anim = null;
      st.playing = 0;
      if (explore) { const b = (st.best[st.cls] = st.best[st.cls] || {}); b[st.learner] = seq.filter(r => r.mistake).length; render(); }
      else if (onRunDone) onRunDone(seq);
      void id;
    }
    let onRunDone = null;

    function picker() {
      const C = cls(), box = $('picker');
      box.replaceChildren();
      if (C.picker === 'bits') {
        $('picker-head').textContent = C.key === 'H1' ? 'Bits set to 1' : 'Features present';
        if (!Array.isArray(st.sel) || st.sel.length !== C.bitNames.length) st.sel = C.bitNames.map(() => 0);
        C.bitNames.forEach((b, i) => {
          const el = document.createElement('button'); el.type = 'button'; el.textContent = b; el.dataset.bit = String(i);
          el.setAttribute('aria-label', C.key === 'H1' ? `${b} bit` : `feature ${b}`);
          el.addEventListener('click', () => { st.sel[i] = 1 - st.sel[i]; render(); });
          box.append(el);
        });
      } else {
        $('picker-head').textContent = C.key.startsWith('thr') ? 'Score' : C.key === 'sing8' ? 'Sender' : 'Message';
        if (typeof st.sel !== 'number' || st.sel >= C.msgs.length) st.sel = C.key.startsWith('thr') ? Math.floor(C.msgs.length / 2) : 0;
        C.msgs.forEach((m, i) => {
          const el = document.createElement('button'); el.type = 'button'; el.dataset.one = String(i);
          el.textContent = msgText(C, m).replace('score ', '').replace('sender ', '');
          el.setAttribute('aria-label', msgText(C, m));
          el.addEventListener('click', () => { st.sel = i; render(); });
          box.append(el);
        });
      }
    }
    function selected() {
      const C = cls();
      if (C.picker === 'bits') return C.msgs[parseInt(st.sel.join(''), 2)];
      return C.msgs[st.sel];
    }

    function tiles() {
      const C = cls(), g = st.game, ul = $('tiles');
      ul.replaceChildren();
      const last = g && g.rounds.length && !anim ? g.rounds[g.rounds.length - 1] : null;
      C.hyps.forEach((h, j) => {
        const li = document.createElement('li'), bit = 1 << j, alive = !g || (g.V & bit);
        rich(li, hypParts(C, h));
        if (!alive) {
          li.className = last && (last.before & bit) ? 'k-gone' : 'k-out';
          li.setAttribute('aria-label', `${hypPlain(C, h)}, out`);
        } else if (!explore && st.after && st.after.truth === j && st.phase === 'shipped') { li.className = 'k-truth'; li.setAttribute('aria-label', `${hypPlain(C, h)}, the truth this week`); }
        ul.append(li);
      });
      const n = g ? M.bits(g.V) : C.n;
      $('tiles-head').textContent = `Version space: ${s(n, 'hypothesis', 'hypotheses')} left of ${C.n}${last ? '; amber: just removed' : ''}${!explore && st.phase === 'shipped' && st.after ? '; green: the truth the week settled on' : ''}`;
    }

    function exploreWhy() {
      const C = cls(), g = st.game;
      if (!st.predicted) return 'Answer the question above to open the game. Until then nothing moves.';
      const n = M.bits(g.V), d = M.ldim(C, g.V), m = mistakes(g);
      if (st.playing) return `The best adversary is playing against ${lname(g.learner)}: it computes, before each label, which message and label leave ${lname(g.learner)} the most mistakes still to make.`;
      if (g.pending) {
        const opts = [0, 1].map(y => {
          const W = M.after(g.V, g.pending.msg.mask, y);
          if (!W) return `${word(y)} is switched off: no surviving hypothesis gives it`;
          return `${word(y)} would be ${g.pending.p !== y ? 'a mistake' : 'no mistake'} and leave ${s(M.bits(W), 'hypothesis', 'hypotheses')} (Ldim ${M.ldim(C, W)})`;
        });
        return `Now you announce the label: ${opts.join('; ')}.`;
      }
      if (n === 1) {
        const parts = [`Only ${hypPlain(C, survivors(C, g.V)[0])} is left, so every label from now on is forced and no learner can be wrong again. ${g.byAdversary ? 'The best adversary' : 'You'} forced ${s(m, 'mistake', 'mistakes')} on ${lname(g.learner)}.`];
        const best = st.best[st.cls] && st.best[st.cls][g.learner];
        if (best !== undefined) parts.push(best > m ? `The best adversary forces ${best} here: can you find its moves?` : `That is the most any adversary can force on ${lname(g.learner)} with this class.`);
        else if (!(st.cls === 'sing8' && g.learner === 'halving')) parts.push('Is that the most? Let the best adversary play and compare.');
        parts.push(`Every path down your moves is a branch of a tree; the deepest tree this class shatters has depth ${M.ldim(C, C.full)}.`);
        parts.push('Press New game for another game: your earlier paths stay as faint traces.');
        return parts.join(' ');
      }
      if (!g.rounds.length) return `Round 1. ${s(n, 'hypothesis', 'hypotheses')} agree with everything so far, and the Littlestone dimension of the version space is ${d}. Pick a message and send it; ${lname(g.learner)} predicts before you choose the label.`;
      const r = g.rounds[g.rounds.length - 1];
      const removed = M.bits(r.before) - M.bits(r.after);
      return `${r.mistake ? 'A mistake' : 'No mistake'}: ${lname(g.learner)} said ${word(r.p)}, you called it ${word(r.y)}, and ${s(removed, 'hypothesis', 'hypotheses')} left the version space${removed ? '' : ' (every survivor agreed, so this round taught nothing)'}. Now ${n} remain, with Ldim ${d}. Round ${g.rounds.length + 1}: send the next message.`;
    }

    function board() {
      const C = cls(), body = $('board-body');
      body.replaceChildren();
      $('board-cap').textContent = `Scores on ${C.short}`;
      LEARNERS.forEach(l => {
        const tr = document.createElement('tr');
        const f = st.forced[st.cls] && st.forced[st.cls][l], b = st.best[st.cls] && st.best[st.cls][l];
        const cells = [Lname(l), f === undefined ? 'not played' : String(f), st.cls === 'sing8' && l === 'halving' ? 'bonus problem: play it yourself' : b === undefined ? '?' : String(b)];
        cells.forEach((c, i) => { const td = document.createElement(i ? 'td' : 'th'); if (!i) td.scope = 'row'; td.textContent = c; tr.append(td); });
        body.append(tr);
      });
    }

    function exploreRender() {
      const C = cls(), on = st.predicted, g = st.game, busy = Boolean(st.playing);
      rich($('class-note'), NOTES[st.cls]);
      host.querySelectorAll('[data-cls]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.cls === st.cls)); b.disabled = !on || busy; });
      host.querySelectorAll('[data-learner]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.learner === st.learner)); b.disabled = !on || busy; });
      const locked = !on || busy || Boolean(g.pending) || over();
      host.querySelectorAll('[data-bit]').forEach(b => { b.setAttribute('aria-pressed', String(Boolean(st.sel[Number(b.dataset.bit)]))); b.disabled = locked; });
      host.querySelectorAll('[data-one]').forEach(b => { b.setAttribute('aria-pressed', String(Number(b.dataset.one) === st.sel)); b.disabled = locked; });
      $('send').disabled = locked;
      const msg = selected();
      $('send').textContent = on && !g.pending ? `Send ${msgText(C, msg)}` : 'Send this message';
      if (g.pending) rich($('said'), [`${Lname(g.learner)} predicts `, ['b', word(g.pending.p)], ` on ${msgText(C, g.pending.msg)}.`]);
      else $('said').textContent = on ? (over() ? 'The game is over: one hypothesis is left.' : 'Send a message to see the prediction.') : '';
      [0, 1].forEach(y => {
        const b = $(`y${y}`), ok = g.pending && M.after(g.V, g.pending.msg.mask, y);
        b.disabled = !on || busy || !ok;
        b.title = g.pending && !ok ? 'No hypothesis would agree' : '';
        b.textContent = g.pending && !ok ? `${y ? 'Junk' : 'Keep'}: no hypothesis would agree` : `Call it ${word(y)}`;
      });
      const halvSing = st.cls === 'sing8' && st.learner === 'halving';
      $('best').disabled = !on || halvSing;
      $('best').textContent = busy ? 'Skip to the end' : 'Let the best adversary play';
      $('reset').disabled = !on || busy;
      $('pause').disabled = !on;
      $('pause').setAttribute('aria-pressed', String(st.paused));
      const lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else {
        lines.push(div([`round ${g.rounds.length + (g.pending ? 1 : over() ? 0 : 1)} · ${s(M.bits(g.V), 'hypothesis', 'hypotheses')} left · Ldim of the version space ${M.ldim(C, g.V)} · mistakes `, ['span', String(mistakes(g)), mistakes(g) ? 'changed' : '']]));
        const r = g.rounds[g.rounds.length - 1];
        if (r) lines.push(div([`last round: ${msgText(C, r.msg)} · predicted ${word(r.p)} · labelled ${word(r.y)}`, r.mistake ? ['span', ' · a mistake', 'changed'] : ' · no mistake']));
      }
      $('result').replaceChildren(...lines);
      $('why').textContent = halvSing && on && !g.rounds.length && !g.pending
        ? 'How many mistakes can Halving be forced into on singletons? That is a bonus problem after this lesson, so the best adversary sits this one out. Play it yourself.'
        : exploreWhy();
      board();
      tiles();
      canvas.setAttribute('aria-label', !on ? 'The adversary game, waiting for your prediction.' : `Your moves so far on ${C.short} against ${lname(g.learner)}: ${g.rounds.map(r => `${msgText(C, r.msg)} labelled ${r.y}${r.mistake ? ', a mistake' : ''}`).join('; ') || 'none yet'}.`);
    }

    function rowCheck(C, l, raw) {
      const v = raw.trim();
      if (v === '') return { kind: 'empty' };
      if (/^\d+[.,]\d+$/.test(v)) return { kind: 'whole', text: l === 'halving' ? `${v} is not a count: a number of mistakes is a whole number, and Halving’s bound is log₂|ℋ| with |ℋ| = ${C.n}.` : `${v} is not a count: a number of mistakes is a whole number.` };
      if (!/^\d+$/.test(v)) return { kind: 'nan' };
      if (Number(v) === M.cert(C, l)) return { kind: 'ok', text: 'matches your proof ✓' };
      const text = {
        consistent: `${v} is not Consistent’s proved bound: it starts with |ℋ| = ${C.n} survivors, each mistake removes at least one, and the truth never leaves.`,
        halving: `${v} is not Halving’s proved bound: it is log₂|ℋ| with |ℋ| = ${C.n}, and a number of mistakes is a whole number.`,
        soa: `${v} is not SOA’s proved bound, which is the Littlestone dimension of this class: the depth of the deepest tree it shatters. The root split finds it, and so does the explore lab above.`,
      }[l];
      return { kind: 'wrong', text };
    }

    function submit() {
      if (!st.predicted || st.phase !== 'plan') return;
      const C = cls();
      LEARNERS.forEach(l => { st.entries[l] = host.querySelector(`[data-entry="${l}"]`).value; });
      const rows = Object.fromEntries(LEARNERS.map(l => [l, rowCheck(C, l, st.entries[l])]));
      if (LEARNERS.some(l => rows[l].kind === 'empty')) { st.last = { kind: 'empty' }; st.rows = rows; render(); return; }
      if (LEARNERS.some(l => rows[l].kind === 'nan')) { st.last = { kind: 'nan' }; st.rows = rows; render(); return; }
      st.rows = rows; st.tries += 1;
      const bad = LEARNERS.filter(l => rows[l].kind !== 'ok');
      const c = M.cert(C, st.ship), b = st.week.budget;
      if (bad.length) st.last = { kind: 'rows', n: bad.length };
      else if (c > b) {
        const hint = st.ship === 'consistent' ? 'Every mistake may remove only one hypothesis.'
          : st.ship === 'halving' ? (st.cls === 'AB' ? 'Halving counts hypotheses; is the count what the adversary needs?' : 'Halving counts hypotheses; the adversary needs a deep tree, not a big class.')
          : 'No learner can promise less than the Littlestone dimension.';
        st.last = { kind: 'over', text: `Your learner’s proved bound on this class is ${c}; the budget is ${b}. ${hint}` };
      } else {
        st.last = { kind: 'run' }; st.phase = 'running';
        onRunDone = seq => {
          onRunDone = null;
          const end = st.game.V;
          st.after = { ...M.aftermath(C, st.ship, end, AFTER, 1000 * st.wi + 17 * (st.extra + 2) + st.won), forced: seq.filter(r => r.mistake).length, cert: c };
          st.phase = 'shipped'; st.won += 1;
          if (st.extra < 0) st.shipped[st.wi] = { learner: st.ship, cert: c, budget: b, forced: st.after.forced, cls: st.cls };
          render();
          countUp($('win-now'), AFTER, `${st.wi}-${st.extra}-${st.won}`);
          if (st.extra < 0 && st.wi === WEEKS.length - 1) document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }));
          ($(st.extra < 0 && st.wi < WEEKS.length - 1 ? 'advance' : 'another')).focus();
        };
        st.learner = st.ship;
        play(seq => { if (onRunDone) onRunDone(seq); });
        return;
      }
      if (st.tries >= 3) st.phase = 'out';
      render();
      (st.phase === 'out' ? $('retry') : $('submit')).focus();
    }

    let counting = 0;
    function countUp(el, to, id) {
      if (el.dataset.run === id) return;
      el.dataset.run = id;
      cancelAnimationFrame(counting);
      if (K.reduced.matches || st.paused) { el.textContent = String(to); return; }
      const t0 = performance.now(), span = 1600;
      const tick = t => { const u = Math.min(1, (t - t0) / span); el.textContent = String(Math.round(to * ease(u))); if (u < 1) counting = requestAnimationFrame(tick); };
      counting = requestAnimationFrame(tick);
    }

    function fixRender() {
      const C = cls(), on = st.predicted, w = st.week, plan = st.phase === 'plan', g = st.game;
      $('task-text').textContent = w.text;
      $('ask').hidden = st.wi > 0 || st.extra >= 0;
      $('task-rule').textContent = 'Fill in the mistake bound you proved for each learner on this week’s class, choose the learner to ship, and press Check. The week ships only if every bound is the one you proved and the shipped learner’s bound is within the budget; then the best adversary plays the week against it. Three submissions a week.';
      rich($('class-note'), NOTES[st.cls]);
      $('streak').textContent = `${st.extra >= 0 ? 'extra week' : `week ${st.wi + 1} of ${WEEKS.length}`} · submission ${Math.min(st.tries + (plan ? 1 : 0), 3)} of 3 · |ℋ| = ${C.n} · budget ${w.budget}`;
      LEARNERS.forEach(l => {
        const input = host.querySelector(`[data-entry="${l}"]`), note = host.querySelector(`[data-note="${l}"]`), r = st.rows[l];
        input.disabled = !on || !plan;
        if (input.value !== st.entries[l] && document.activeElement !== input) input.value = st.entries[l];
        input.setAttribute('aria-invalid', String(Boolean(r && (r.kind === 'wrong' || r.kind === 'whole'))));
        note.className = `k-row-note${r && (r.kind === 'wrong' || r.kind === 'whole') ? ' k-bad' : ''}`;
        note.textContent = !r ? '' : r.kind === 'empty' ? 'not filled in' : r.kind === 'nan' ? 'type a whole number' : r.text;
      });
      host.querySelectorAll('[data-ship]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.ship === st.ship)); b.disabled = !on || !plan; });
      $('submit').disabled = !on || !plan;
      $('advance').hidden = !(st.phase === 'shipped' && st.extra < 0 && st.wi < WEEKS.length - 1);
      $('another').hidden = !(st.phase === 'shipped' && (st.extra >= 0 || st.wi === WEEKS.length - 1));
      $('retry').hidden = st.phase !== 'out';
      $('pause').disabled = !on;
      $('pause').setAttribute('aria-pressed', String(st.paused));
      $('best').hidden = st.phase !== 'running';
      $('best').textContent = 'Skip to the end';
      $('best').disabled = false;
      const lines = [];
      if (!on) lines.push(div(['locked until you predict']));
      else if (st.phase === 'running' || st.phase === 'shipped') {
        lines.push(div([`${NAME[st.ship]} shipped · proved bound ${M.cert(C, st.ship)} · budget ${w.budget} · best adversary: `, ['span', s(mistakes(g), 'mistake', 'mistakes'), st.phase === 'shipped' ? 'k-pass' : '']]));
      } else lines.push(div([`${C.short} · ship ${NAME[st.ship]} · ${s(st.tries, 'submission', 'submissions')} used`]));
      $('result').replaceChildren(...lines);
      let why;
      const L = st.last;
      if (!on) why = 'Answer the question above to open the controls.';
      else if (st.phase === 'running') why = `The best adversary is playing the week against ${NAME[st.ship]}, choosing each message and label to force as many mistakes as it can while some hypothesis agrees with every label.`;
      else if (st.phase === 'shipped') why = `The best adversary forced ${s(st.after.forced, 'mistake', 'mistakes')}, ${st.after.forced === st.after.cert ? 'exactly the proved bound' : 'within the proved bound'} of ${st.after.cert}, as the theorem says it must. Then it had nothing left: ${AFTER} more messages, ${s(st.after.mistakes, 'more mistake', 'more mistakes')}.`;
      else if (!L) why = 'Work out each learner’s bound on this class from what you proved, type the three numbers, choose the learner, and press Check.';
      else if (L.kind === 'empty') why = 'Fill in a bound for every learner: the plan is checked as a whole.';
      else if (L.kind === 'nan') why = 'Type each bound as a whole number of mistakes.';
      else if (L.kind === 'rows') why = `${L.n === 1 ? 'One of the three bounds is' : `${L.n} of the three bounds are`} not the one you proved for this class; the note beside each says what its proof starts from.`;
      else why = L.text;
      if (on && (st.phase === 'plan' || st.phase === 'out') && L && L.kind !== 'empty' && L.kind !== 'nan') why += st.phase === 'out' ? ` That was submission 3 of 3: this week the filter does not ship. Press Start this week again.` : ` Submission ${st.tries} of 3.`;
      $('why').textContent = why;
      $('win').hidden = st.phase !== 'shipped';
      $('key-budget').hidden = false;
      if (st.phase === 'shipped') {
        const final = st.extra < 0 && st.wi === WEEKS.length - 1;
        $('win-head').textContent = final ? 'Fixed: all three weeks ship with a proved mistake bound' : st.extra >= 0 ? 'The extra week ships' : `Week ${st.wi + 1} ships`;
        rich($('win-text'), [`${NAME[st.ship]}, with a proved bound of `, ['b', String(st.after.cert)], ` mistakes against a budget of ${w.budget}. The best adversary forced `, ['b', String(st.after.forced)], '.']);
        const ol = $('win-weeks');
        ol.hidden = !final;
        if (final) {
          ol.replaceChildren(...st.shipped.map((x, i) => { const li = document.createElement('li'); li.textContent = `Week ${i + 1}, ${CL[x.cls].short}: ${NAME[x.learner]}, bound ${x.cert} within budget ${x.budget}; the best adversary forced ${x.forced}.`; return li; }));
        }
        $('win-story').textContent = final
          ? 'The spammers still read every decision the filter makes, and it no longer matters: whatever they send, the mistakes stop at the proved bound.'
          : 'The spammers spent their best attack in the first rounds; after that, the version space left them no mistake to force.';
      }
      tiles();
      canvas.setAttribute('aria-label', !on ? 'The week, waiting for your prediction.' : !g.rounds.length ? `${st.extra >= 0 ? 'Extra week' : `Week ${st.wi + 1}`}: not played yet.` : `The best adversary against ${NAME[st.ship]}: ${g.rounds.map(r => `${msgText(C, r.msg)} labelled ${r.y}${r.mistake ? ', a mistake' : ''}`).join('; ')}.`);
    }

    function render() { if (explore) exploreRender(); else fixRender(); stage.redraw(); }

    $('pause').addEventListener('click', () => { st.paused = !st.paused; if (st.paused) { anim = null; loop.stop(); } render(); motion(); });

    if (explore) {
      ['task', 'fix-controls', 'advance', 'another', 'retry', 'win', 'key-budget'].forEach(k => { $(k).hidden = true; });
      CLASS_ORDER.forEach(k => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = CLASS_BUTTON[k]; b.dataset.cls = k;
        b.addEventListener('click', () => { if (st.cls === k) return; st.cls = k; st.sel = null; picker(); newGame(false); render(); });
        $('classes').append(b);
      });
      LEARNERS.forEach(l => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = l === 'soa' ? 'The third learner' : NAME[l]; b.dataset.learner = l;
        b.addEventListener('click', () => { if (st.learner === l) return; st.learner = l; newGame(); render(); });
        $('learners').append(b);
      });
      $('send').addEventListener('click', () => send(selected()));
      [0, 1].forEach(y => $(`y${y}`).addEventListener('click', () => { label(y); $('send').disabled ? $('reset').focus() : $('send').focus(); }));
      $('best').addEventListener('click', () => { if (st.playing) skip(); else play(); });
      $('reset').addEventListener('click', () => { newGame(); render(); $('reset').focus(); });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'Predict first. The class is thresholds on a spam score with 15 grid values, 0 to 14: 16 cut-offs θ = −1, 0, …, 14, each saying junk when the score is above θ. You are the adversary: you see every prediction before you announce the label, and some cut-off must agree with all your labels. How many mistakes can you force on every learner, however clever?',
        options: [['1', '1'], ['4', '4'], ['8', '8'], ['15', '15']],
        right: '4',
        hints: {
          1: 'Thresholds have VC dimension 1, but you choose each score after seeing the last label. After one forced mistake, how many cut-offs can still agree with you?',
          8: 'Eight forced mistakes against every learner would need a tree of depth 8: 256 label paths, each followed by a different cut-off. How many cut-offs are there?',
          15: 'You can force 15 on Consistent, which follows one survivor at a time. Halving loses every hypothesis on the wrong side of the vote: can each of your mistakes still cost it only one cut-off?',
        },
        explain: 'Binary search. Send score 7; whatever the learner says, announce the opposite. The cut-offs that still agree form an interval, and the next score splits it in half: 16, 8, 4, 2, 1. That is four forced mistakes, and the cut-off left at the end agrees with every label. A fifth would need 32 label paths, each with its own cut-off, and there are only 16. Your moves trace a tree of depth 4. The game is open on this class against Halving: play it, then let the best adversary play against Consistent.',
        onSolved: () => { st.predicted = true; picker(); newGame(false); render(); document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act1' })); },
        focusAfter: () => $('send'),
      });
      picker(); newGame(false);
    } else {
      ['explore-controls', 'play', 'jump', 'reset', 'world-note', 'board', 'key-trace'].forEach(k => { $(k).hidden = true; });
      ['task', 'fix-controls'].forEach(k => { $(k).hidden = false; });
      const exploreNote = document.createElement('p'); exploreNote.className = 'note'; exploreNote.dataset.k = 'class-note'; exploreNote.id = `${uid}class-note-fix`;
      $('task-text').after(exploreNote);
      $('explore-controls').querySelector('[data-k="class-note"]').remove();
      LEARNERS.forEach(l => {
        const lab = document.createElement('label'); lab.textContent = NAME[l]; lab.htmlFor = `${uid}entry-${l}`;
        const span = document.createElement('span'); span.append(lab);
        const input = document.createElement('input'); input.type = 'text'; input.inputMode = 'numeric'; input.autocomplete = 'off'; input.spellcheck = false;
        input.id = `${uid}entry-${l}`; input.dataset.entry = l; input.setAttribute('aria-describedby', `${uid}note-${l}`);
        input.addEventListener('input', () => { st.entries[l] = input.value; });
        input.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });
        const note = document.createElement('span'); note.className = 'k-row-note'; note.dataset.note = l; note.id = `${uid}note-${l}`;
        $('cert').append(span, input, note);
        const b = document.createElement('button'); b.type = 'button'; b.textContent = NAME[l]; b.dataset.ship = l;
        b.addEventListener('click', () => { st.ship = l; render(); });
        $('ship').append(b);
      });
      $('submit').addEventListener('click', submit);
      $('best').addEventListener('click', skip);
      const fresh = week => {
        playId += 1; onRunDone = null;
        Object.assign(st, { week, cls: week.cls, entries: { consistent: '', halving: '', soa: '' }, ship: 'consistent', tries: 0, phase: 'plan', rows: {}, last: null, after: null, playing: 0 });
        st.learner = 'consistent'; st.traces = []; newGame(false);
        render(); host.querySelector('[data-entry="consistent"]').focus();
      };
      $('advance').addEventListener('click', () => { st.wi += 1; fresh(WEEKS[st.wi]); });
      $('another').addEventListener('click', () => { st.extra = (st.extra + 1) % EXTRA.length; fresh(EXTRA[st.extra]); });
      $('retry').addEventListener('click', () => { if (st.phase !== 'out') return; Object.assign(st, { tries: 0, phase: 'plan', rows: {}, last: null }); render(); host.querySelector('[data-entry="consistent"]').focus(); });
      const q = document.createElement('div');
      $('ask').replaceChildren(q); $('ask').className = 'k-predict';
      K.ask(q, {
        question: 'One prediction before week 1. The class is lesson 1’s ten one-feature hypotheses, and you ship Halving. What is the most mistakes the best adversary can force on it?',
        options: [['1', '1'], ['3', '3'], ['4', '4'], ['9', '9']],
        right: '3',
        hints: {
          1: 'After a first forced mistake, at least how many of the ten can the adversary keep alive? Can it split them again?',
          4: 'Halving’s bound is log₂|ℋ|. Work it out for ten hypotheses: can a number of mistakes be above it?',
          9: '9 is |ℋ| − 1, what a learner that follows one survivor can be forced into. Each of Halving’s mistakes removes at least half the survivors.',
        },
        explain: 'Halving’s bound is log₂ 10 ≈ 3.32, and a number of mistakes is a whole number, so at most 3. The adversary reaches 3: the survivors go 10, 5, 2, 1, with a mistake each time. Now the weeks.',
        onSolved: () => { st.predicted = true; render(); host.querySelector('[data-entry="consistent"]').focus(); },
        focusAfter: () => host.querySelector('[data-entry="consistent"]'),
      });
      newGame(false);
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
