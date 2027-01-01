/* Relay drawing adapted from the iwrzwr visual archive, Causal Relay (Causal Instruments). MIT License, Copyright (c) 2026 Kagan Yaldizkaya. */
(() => {
  const K = window.Kit, M = window.OnlineModel, CL = M.CLASSES;
  const root = document.documentElement;
  const px = k => parseFloat(getComputedStyle(root).getPropertyValue(k));
  const SUBS = '₀₁₂₃₄₅₆₇₈₉';
  const LEARNERS = ['consistent', 'halving', 'soa'];
  const NAME = { consistent: 'Consistent', halving: 'Halving', soa: 'SOA' };
  const word = y => (y ? 'junk' : 'keep');
  const many = (n, one, more) => `${n} ${n === 1 ? one : more}`;
  const AFTER = 200, BEAT = 450;

  const h = (tag, props = {}, ...kids) => {
    const el = document.createElement(tag);
    Object.entries(props).forEach(([k, v]) => { if (k in el) el[k] = v; else el.setAttribute(k, v); });
    el.append(...kids);
    return el;
  };
  const button = (text, onclick, props = {}) => h('button', { type: 'button', textContent: text, onclick, ...props });

  const msgText = (C, m) => m.label;
  const shortMsg = (C, m) => msgText(C, m).replace('score ', '').replace('sender ', '');
  const hypText = (C, hyp) => {
    if (C.key === 'AB') return hyp.id[0] + hyp.id.slice(1).replace(/\d/g, d => SUBS[d]);
    if (C.key.startsWith('thr')) return hyp.text;
    return /\d/.test(hyp.sub) ? `h${hyp.sub.replace(/\d/g, d => SUBS[d])}` : `the ${hyp.sub} rule`;
  };
  const hypNode = (C, hyp) => (C.key.startsWith('h') || C.key === 'AB' || C.key.startsWith('thr') ? [hypText(C, hyp)] : ['h', h('sub', { textContent: hyp.sub })]);
  const mistakes = game => game.rounds.filter(r => r.mistake).length;
  const newGame = (C, learner) => ({ C, learner, rounds: [], V: C.full, pending: null });
  const send = (game, msg) => { game.pending = { msg, p: M.predict(game.C, game.learner, game.V, msg.mask) }; };
  function label(game, y) {
    const { msg, p } = game.pending, W = M.after(game.V, msg.mask, y);
    game.rounds.push({ msg, p, y, mistake: p !== y, before: game.V, after: W });
    game.V = W;
    game.pending = null;
  }

  function relay(canvas, view) {
    return K.stage(canvas, sx => {
      const { game, traces = [], budget = 0 } = view();
      const fs = px('--text-fig'), P = sx.pen;
      const top = 24, bottom = 40, pad = 16, treeH = sx.h - top - bottom, mid = top + treeH / 2, S = treeH / 4;
      const all = [...traces, game];
      const dx = (sx.w - 2 * pad - 16) / Math.max(6, ...all.map(g => g.rounds.length + 1));
      const stations = g => g.rounds.reduce((pts, r, t) => {
        const [x, y] = pts[t];
        pts.push([x + dx, y + (r.y ? 1 : -1) * S * 0.5 ** t]);
        return pts;
      }, [[pad + 6, mid]]);
      const elbow = ([x0, y0], [x1, y1]) => { const knee = (x0 + x1) / 2; return [[x0 + 6, y0], [knee, y0], [knee, y1], [x1 - 6, y1]]; };
      traces.forEach(g => {
        const pts = stations(g);
        pts.slice(1).forEach((p, t) => P.line(elbow(pts[t], p), sx.c.rule, 1.5));
        pts.slice(0, -1).forEach(([x, y]) => P.rect(x - 3, y - 3, 6, 6, sx.c.soft, 0.35));
      });
      const pts = stations(game);
      game.rounds.forEach((r, t) => {
        const path = elbow(pts[t], pts[t + 1]);
        P.line(path, sx.c.ink, 1.5, [], 0.75);
        if (dx >= 30 && Math.abs(pts[t + 1][1] - pts[t][1]) >= fs + 4) {
          P.text(String(r.y), path[1][0] + 5, (pts[t][1] + pts[t + 1][1]) / 2 + fs / 2 - 2, { align: 'left', color: sx.c.soft, size: fs });
        }
      });
      const box = (x, y, filled) => {
        if (filled) { P.rect(x - 5, y - 5, 10, 10, sx.c.accent); P.cross(x, y, sx.c.paper); return; }
        P.rect(x - 5, y - 5, 10, 10, sx.c.paper);
        sx.ctx.strokeStyle = sx.c.ink; sx.ctx.lineWidth = 1.5; sx.ctx.strokeRect(x - 4.25, y - 4.25, 8.5, 8.5);
      };
      game.rounds.forEach((r, t) => box(...pts[t], r.mistake));
      if (game.pending) { const [x, y] = pts[game.rounds.length]; box(x, y, false); P.rect(x - 2, y - 2, 4, 4, sx.c.ink); }
      const labelled = [...game.rounds.map(r => r.msg), ...(game.pending ? [game.pending.msg] : [])];
      sx.ctx.font = `400 ${fs}px ${getComputedStyle(root).getPropertyValue('--font-mono').trim()}`;
      labelled.forEach((m, t) => {
        const text = shortMsg(game.C, m);
        if (sx.ctx.measureText(text).width + 6 > dx && t < labelled.length - 1) return;
        const half = sx.ctx.measureText(text).width / 2;
        P.text(text, Math.min(sx.w - half - 1, Math.max(half + 1, pts[t][0])), pts[t][1] - 10, { color: sx.c.ink, size: fs });
      });
      const n = mistakes(game), y = sx.h - 14, x0 = pad + 76, cells = Math.max(n, budget, 1), step = Math.min(14, (sx.w - x0 - 96) / cells);
      P.text('mistakes', pad, y + 5, { align: 'left', color: sx.c.ink, size: fs, font: 'ui' });
      for (let i = 0; i < n; i++) P.rect(x0 + i * step, y - 5, Math.min(10, step - 2), 10, sx.c.accent);
      P.text(String(n), x0 + n * step + (n ? 4 : 0), y + 5, { align: 'left', color: sx.c.ink, size: fs });
      if (budget) {
        const xb = x0 + budget * step - 2;
        P.line([[xb, y - 10], [xb, y + 10]], sx.c.ink, 1.5, [3, 2]);
        P.text(`budget ${budget}`, sx.w - pad, y + 5, { align: 'right', color: sx.c.ink, size: fs });
      }
    }, { height: w => (w < 560 ? 220 : 210) });
  }

  function tiles(ul, game, truth = -1) {
    const C = game.C, last = game.rounds[game.rounds.length - 1];
    ul.replaceChildren(...C.hyps.map((hyp, j) => {
      const li = h('li', {}, ...hypNode(C, hyp)), bit = 1 << j;
      if (!(game.V & bit)) {
        li.className = last && (last.before & bit) ? 'k-gone' : 'k-out';
        li.setAttribute('aria-label', `${hypText(C, hyp)}, out`);
      } else if (j === truth) { li.className = 'k-truth'; li.setAttribute('aria-label', `${hypText(C, hyp)}, the truth this week`); }
      return li;
    }));
  }

  function camps(el, game, followFirst) {
    const C = game.C, last = game.rounds[game.rounds.length - 1];
    const round = game.pending ? { before: game.V, msg: game.pending.msg } : last;
    const chips = (mask, out) => h('ul', { className: 'k-tiles' }, ...C.hyps.flatMap((hyp, j) => {
      if (!(mask & (1 << j))) return [];
      const li = h('li', {}, ...hypNode(C, hyp));
      if (out) { li.className = 'k-gone'; li.setAttribute('aria-label', `${hypText(C, hyp)}, out`); }
      else if (followFirst && game.pending && (game.V & -game.V) === 1 << j) { li.className = 'k-follow'; li.setAttribute('aria-label', `${hypText(C, hyp)}, the rule it follows`); }
      return [li];
    }));
    if (!round) { el.replaceChildren(h('p', { className: 'k-tiles-head', textContent: `Still standing: ${M.bits(game.V)} of ${C.n}` }), chips(game.V, false)); return; }
    el.replaceChildren(...[1, 0].map(y => {
      const mask = M.after(round.before, round.msg.mask, y), n = M.bits(mask);
      const out = !game.pending && y !== last.y;
      const head = game.pending ? `Say ${word(y)}: ${n}` : `Said ${word(y)}: ${n}, ${out ? 'all out' : 'still standing'}`;
      return h('div', { className: 'k-camp' }, h('p', { className: 'k-tiles-head', textContent: head }), chips(mask, out));
    }));
  }

  function player(game, seq, redraw, done) {
    let k = 0, timer = 0;
    const one = () => { send(game, seq[k].msg); label(game, seq[k].y); k += 1; };
    const end = () => { clearTimeout(timer); while (k < seq.length) one(); redraw(); done(); };
    const tick = () => {
      if (k >= seq.length) return done();
      one(); redraw();
      timer = setTimeout(tick, BEAT);
    };
    timer = setTimeout(K.reduced.matches ? end : tick, K.reduced.matches ? 0 : 80);
    return { skip: end, stop: () => clearTimeout(timer) };
  }

  const CLASS = {
    thr15: { button: 'Spam scores (16 cut-offs)', thing: 'score', head: 'Send a score', note: 'A message is a spam score from 0 to 14. A cut-off θ says junk when the score is above θ, and there are 16 of them: −1, 0, …, 14.' },
    H1: { button: 'Four one-feature rules', thing: 'message', head: 'Send a message (bits F, L, U, N)', note: 'The four rules of ℋ₁: h_F says junk when the F bit is 1, and so on for L, U, N.' },
    sing8: { button: 'One rogue sender (8 rules)', thing: 'sender', head: 'Send from a sender', note: 'A message is just its sender, 1 to 8. Rule j says junk exactly when the sender is j.' },
  };

  function explore(host) {
    let cls = 'thr15', learner = 'halving', game = newGame(CL.thr15, learner), traces = [], run = null, finished = 0, shown = false;
    const ask = h('div', { className: 'k-predict' });
    const goal = h('p', { className: 'story' });
    const classes = h('div', { className: 'k-group', role: 'group', 'aria-label': 'Class' }, h('span', { textContent: 'Class' }),
      ...Object.keys(CLASS).map(k => button(CLASS[k].button, () => { cls = k; restart(false); }, { value: k })));
    const learners = h('div', { className: 'k-group', role: 'group', 'aria-label': 'Learner' }, h('span', { textContent: 'Learner' }),
      ...['halving', 'consistent'].map(l => button(NAME[l], () => { learner = l; restart(false); }, { value: l })));
    const opponent = h('div', { className: 'k-opponent', hidden: true }, h('p', { textContent: 'Now change the opponent if you like.' }), classes, learners);
    const note = h('p', { className: 'note' });
    const head = h('span'), picker = h('div', { className: 'k-picker' });
    const sendGroup = h('div', { className: 'k-group k-send', role: 'group', 'aria-label': 'Message' }, head, picker);
    const said = h('p', { className: 'k-said' });
    const yes = [0, 1].map(y => button(`Call it ${word(y)}`, () => call(y), { className: 'k-primary' }));
    const labels = h('div', { className: 'k-labels', role: 'group', 'aria-label': 'Label' }, ...yes);
    const canvas = h('canvas', { className: 'stage', role: 'img' });
    const vote = h('div', { className: 'k-vs' });
    const legend = h('p', { className: 'note', textContent: 'The drawing is your path: up after “keep”, down after “junk”. A crossed box is a mistake; gray lines are earlier games.' });
    const why = h('p'), readout = h('div', { className: 'readout', 'aria-live': 'polite' }, why);
    const again = button('New game', () => { restart(true); picker.querySelector('button').focus(); });
    const best = button('Show me the best attack', () => (run ? run.skip() : attack()));
    const body = h('div', { className: 'k-body', hidden: true }, goal, opponent, note, sendGroup, said, labels, vote, readout, h('div', { className: 'row' }, again, best), canvas, legend);
    host.replaceChildren(ask, body);
    let stage = null;

    function restart(keep) {
      if (run) { run.stop(); run = null; }
      shown = false;
      if (keep && game.rounds.length) traces = [...traces, game].slice(-6); else traces = [];
      game = newGame(CL[cls], learner);
      picker.replaceChildren(...game.C.moves.map((m, i) => button(shortMsg(game.C, m), () => { send(game, m); render(); (yes[0].disabled ? yes[1] : yes[0]).focus(); }, { 'aria-label': msgText(game.C, m), value: String(i) })));
      render();
    }
    function call(y) {
      label(game, y);
      if (over()) finished += 1;
      render();
      (over() ? again : picker.querySelector('button')).focus();
    }
    const over = () => M.worst(game.C, game.learner, game.V) === 0 && M.bits(game.V) === 1;
    function attack() {
      restart(true);
      shown = true;
      const seq = M.attack(game.C, learner);
      run = player(game, seq, render, () => { run = null; finished += 1; render(); again.focus(); });
      render();
    }

    function message() {
      const C = game.C, info = CLASS[cls], n = M.bits(game.V), k = mistakes(game), L = NAME[learner];
      const most = M.worst(C, learner, C.full);
      const why1 = cls === 'sing8' && learner === 'halving' ? ' With three or more rules standing, one sender is outvoted, so Halving says keep and a mistake leaves one rule. With two it’s a tie, and a mistake leaves one.' : '';
      if (run) return `The best adversary is playing against ${L}.`;
      if (game.pending) {
        const can = [0, 1].filter(y => M.after(game.V, game.pending.msg.mask, y));
        return can.length === 2 ? 'Your turn: decide the label. You may pick the opposite of the prediction.' : `Only “${word(can[0])}” leaves a rule that agrees with all your labels, so this label is forced.`;
      }
      if (over()) {
        const who = `Only ${hypText(C, C.hyps.find((_, j) => game.V & (1 << j)))} is left, so every label from now on is forced and ${L} can’t be wrong again. This game cost ${L} ${many(k, 'mistake', 'mistakes')}.`;
        if (k === most) return `${who} That is the most any adversary can force on ${L} with this class, found by trying every possible game.${why1}${shown ? '' : ' Well played.'}`;
        const tip = learner === 'halving' ? 'Split the two sides as evenly as the messages allow, and call the opposite of what Halving says.' : `${L} follows the first rule standing: look for a message where that rule disagrees with the others, and call the opposite.`;
        return `${who} It can be made to err ${many(most, 'time', 'times')}. ${tip}`;
      }
      if (!game.rounds.length) return `${many(n, 'rule', 'rules')} to start with. Pick a ${info.thing}: ${L} predicts first, then you label it.`;
      const r = game.rounds[game.rounds.length - 1], gone = M.bits(r.before) - M.bits(r.after);
      return `${r.mistake ? 'A mistake' : 'No mistake'}: ${L} said ${word(r.p)} and you called it ${word(r.y)}. ${gone ? `${many(gone, 'rule', 'rules')} dropped out` : 'Every rule still standing agreed, so none dropped out'}${gone ? ',' : ' and'} ${n} ${n === 1 ? 'is' : 'are'} left.`;
    }

    function render() {
      const C = game.C, info = CLASS[cls], done = over();
      goal.textContent = `Make ${NAME[learner]} wrong as often as you can. You send, it predicts, you decide the label. One rule of the class must still agree with every label at the end.`;
      note.textContent = info.note;
      head.textContent = info.head;
      opponent.hidden = !finished;
      classes.querySelectorAll('button').forEach(b => { b.setAttribute('aria-pressed', String(b.value === cls)); b.disabled = Boolean(run); });
      learners.querySelectorAll('button').forEach(b => { b.setAttribute('aria-pressed', String(b.value === learner)); b.disabled = Boolean(run); });
      picker.querySelectorAll('button').forEach(b => { b.disabled = Boolean(run || game.pending || done); b.setAttribute('aria-pressed', String(Boolean(game.pending && game.pending.msg === C.moves[Number(b.value)]))); });
      said.hidden = !game.pending || Boolean(run);
      labels.hidden = said.hidden;
      if (game.pending) {
        const junk = M.bits(game.V & game.pending.msg.mask), keep = M.bits(game.V) - junk;
        const reason = learner === 'halving' ? '' : ` It follows ${hypText(C, C.hyps[Math.log2(game.V & -game.V)])}, whatever the count.`;
        said.textContent = `Vote on ${msgText(C, game.pending.msg)}: keep ${keep}, junk ${junk}. ${NAME[learner]} says ${word(game.pending.p)}.${reason}`;
        yes.forEach((b, y) => { b.disabled = !M.after(game.V, game.pending.msg.mask, y); });
      }
      why.textContent = message();
      again.disabled = Boolean(run) || !game.rounds.length && !game.pending;
      why.hidden = false;
      best.hidden = !finished;
      best.textContent = run ? 'Skip to the end' : 'Show me the best attack';
      camps(vote, game, learner === 'consistent');
      canvas.hidden = legend.hidden = !game.rounds.length && !traces.length;
      canvas.setAttribute('aria-label', `Your game against ${NAME[learner]}: ${game.rounds.map(r => `${msgText(C, r.msg)} labelled ${word(r.y)}${r.mistake ? ', a mistake' : ''}`).join('; ') || 'no rounds yet'}.`);
      if (stage) stage.redraw();
    }

    K.ask(ask, {
      question: 'Predict first. You’re the spammer. The filter runs Halving on spam scores 0 to 14, with 16 possible cut-offs: junk means “score above the cut-off”. You see each prediction before you announce the label, and at least one cut-off must agree with all your labels. What’s the most mistakes you can force?',
      options: [['1', '1'], ['4', '4'], ['8', '8'], ['15', '15']],
      right: '4',
      hints: {
        1: 'The labels only have to agree with one cut-off. After one forced mistake, are there really no cut-offs left to disagree about?',
        8: 'Halving has a promise for 16 rules. Every one of its mistakes removes at least half of them. How many times can you halve 16?',
        15: 'That would cost Halving only one cut-off per mistake. But when it’s wrong, everybody who voted with it leaves too.',
      },
      explain: 'Halving’s bound is log₂ 16 = 4, and you can reach it. Now do it: play until only one cut-off is left.',
      onSolved: () => { body.hidden = false; restart(false); stage = relay(canvas, () => ({ game, traces })); render(); },
      focusAfter: () => picker.querySelector('button'),
    });
  }

  const WEEKS = [
    { cls: 'ten', budget: 3, text: 'Week 1. The junk follows one of lesson 1’s ten one-feature rules.' },
    { cls: 'AB', budget: 2, text: 'Week 2. The class is the nine rules of the SOA game above: A1 to A5 and B00 to B11.' },
    { cls: 'thr15', budget: 4, text: 'Week 3. The junk is a cut-off on a spam score with 15 grid values, 0 to 14.' },
  ];
  const EXTRA = [
    { cls: 'sing8', budget: 1, text: 'Extra week. One rogue sender among eight.' },
    { cls: 'thr7', budget: 3, text: 'Extra week. A cut-off on a spam score with 7 grid values, 0 to 6.' },
    { cls: 'H1', budget: 2, text: 'Extra week. The four rules of ℋ₁.' },
  ];
  const NOTES = {
    ten: 'A message has ten yes/no features, and rule j says junk exactly when feature j is present: 10 rules.',
    AB: 'A1 to A5 say junk only on their own sender. B00 to B11 say junk on the prize draw and never on a sender; their two digits say whether the pitch and the survey are junk.',
    thr15: '16 cut-offs θ = −1, 0, …, 14, each saying junk when the score is above θ.',
    thr7: '8 cut-offs θ = −1, 0, …, 6, each saying junk when the score is above θ.',
    sing8: 'A message is just its sender, 1 to 8, and rule j says junk exactly when the sender is j: 8 rules.',
    H1: 'Rule h_F says junk when the F bit is 1, and so on for L, U, N: 4 rules.',
  };

  function fix(host) {
    let wi = 0, extra = -1, week = WEEKS[0], game, phase = 'plan', ship = 'consistent', tries = 0, total = 0, rows = {}, feedback = '', run = null, after = null;
    const shipped = [];
    const ask = h('div', { className: 'k-predict' });
    const task = h('p', { className: 'story' }), note = h('p', { className: 'note' }), streak = h('p', { className: 'k-streak' });
    const inputs = {}, notes = {}, picks = {};
    const cert = h('div', { className: 'k-cert', role: 'group', 'aria-label': 'Proved mistake bounds' });
    LEARNERS.forEach(l => {
      inputs[l] = h('input', { type: 'text', inputMode: 'numeric', autocomplete: 'off', id: `${host.id}-entry-${l}`, onkeydown: e => { if (e.key === 'Enter') submit(); } });
      notes[l] = h('span', { className: 'k-row-note', id: `${host.id}-note-${l}` });
      inputs[l].setAttribute('aria-describedby', notes[l].id);
      cert.append(h('label', { htmlFor: inputs[l].id, textContent: `${NAME[l]}: at most` }), inputs[l], notes[l]);
    });
    const shipGroup = h('div', { className: 'k-group', role: 'group', 'aria-label': 'Learner to ship' }, h('span', { textContent: 'Ship' }),
      ...LEARNERS.map(l => (picks[l] = button(NAME[l], () => { ship = l; render(); }))));
    const go = button('Run the week', () => submit(), { className: 'k-primary' });
    const why = h('p'), readout = h('div', { className: 'readout', 'aria-live': 'polite' }, why);
    const canvas = h('canvas', { className: 'stage', role: 'img' });
    const tilesHead = h('p', { className: 'k-tiles-head' }), list = h('ul', { className: 'k-tiles' });
    const stageBox = h('div', { className: 'k-run', hidden: true }, canvas, h('div', { className: 'k-vs' }, tilesHead, list));
    const winHead = h('p', { className: 'k-win-head' }), winText = h('p'), winWeeks = h('ol'), winStory = h('p', { className: 'k-story' });
    const win = h('div', { className: 'k-win', hidden: true }, winHead, winText, winWeeks, winStory);
    const skip = button('Skip to the end', () => run && run.skip());
    const next = button('Next week', () => { wi += 1; fresh(WEEKS[wi]); }, { className: 'k-primary' });
    const retry = button('Start this week again', () => fresh(week));
    const another = button('Try another week', () => { extra = (extra + 1) % EXTRA.length; fresh(EXTRA[extra]); }, { className: 'quiet' });
    const body = h('div', { className: 'k-body', hidden: true }, task, note,
      h('p', { textContent: 'For each learner, type a promise: a ceiling on its mistakes that is true, and at least as low as what its theorem gives on this class (|ℋ| − 1 for Consistent, log₂ |ℋ| for Halving, Ldim for SOA). Choose one to ship. It goes out only if all three hold and its own fits the budget. You get three tries.' }),
      cert, shipGroup, h('div', { className: 'row' }, go), streak, readout, stageBox, win, h('div', { className: 'row' }, skip, next, retry, another));
    host.replaceChildren(ask, body);
    let stage = null;

    function fresh(w) {
      if (run) { run.stop(); run = null; }
      week = w; phase = 'plan'; tries = 0; rows = {}; feedback = ''; after = null; ship = 'consistent';
      game = newGame(CL[w.cls], 'consistent');
      LEARNERS.forEach(l => { inputs[l].value = ''; });
      render();
      inputs.consistent.focus();
    }

    function check(C, l) {
      const v = inputs[l].value.trim();
      if (v === '') return { ok: false, blank: true, text: 'not filled in' };
      if (!/^\d+$/.test(v)) return { ok: false, blank: true, text: 'type a whole number' };
      const n = Number(v), cert = M.cert(C, l), most = M.worst(C, l, C.full);
      if (n === cert) return { ok: true, text: most < cert ? `true: the theorem’s number. Not the tightest: trying every game gives ${most} ✓` : 'true, and it matches the theorem ✓' };
      if (n >= most && n < cert) return { ok: true, text: C.key === 'sing8' && l === 'halving' ? 'true, and sharper than the theorem: with three senders or more one is outvoted, so a mistake leaves one rule ✓' : `true, and sharper than the theorem’s ${cert} ✓` };
      if (n > cert) return { ok: false, text: `true, but not tight enough: the theorem already promises less.` };
      return { ok: false, text: {
        consistent: `${v} is too low. It starts with ${C.n} rules, and a mistake may remove just one.`,
        halving: `${v} is too low to promise: each mistake removes at least half of ${C.n} rules. How often can that happen?`,
        soa: `${v} is too low: the adversary has a deeper tree than that.`,
      }[l] };
    }

    function submit() {
      if (phase !== 'plan') return;
      const C = game.C;
      rows = Object.fromEntries(LEARNERS.map(l => [l, check(C, l)]));
      if (Object.values(rows).some(r => r.blank)) { feedback = 'Put a whole number in all three boxes. That attempt didn’t count.'; render(); return; }
      tries += 1; total += 1;
      const bad = LEARNERS.filter(l => !rows[l].ok).length, c = Number(inputs[ship].value.trim()), b = week.budget;
      if (bad) feedback = `${bad === 1 ? 'One of the three promises doesn’t pass' : bad === 2 ? 'Two of the three promises don’t pass' : 'None of the three promises passes'}. Read the note beside each.`;
      else if (c > b) {
        const hint = { consistent: 'Every mistake may remove only one rule.', halving: 'Halving counts rules. Is the count what the adversary needs?', soa: 'No learner can promise less than the Littlestone dimension.' }[ship];
        feedback = `All three hold, but you promised ${c} for ${NAME[ship]}, and the budget is ${b}. ${week.cls === 'sing8' && ship === 'halving' ? 'Can you prove something sharper about eight senders than the theorem does?' : hint}`;
      } else {
        phase = 'running';
        feedback = '';
        game = newGame(C, ship);
        const seq = M.attack(C, ship);
        stageBox.hidden = false;
        if (!stage) stage = relay(canvas, () => ({ game, budget: week.budget }));
        run = player(game, seq, render, () => {
          run = null;
          after = { ...M.aftermath(C, ship, game.V, AFTER, 1000 * wi + 17 * (extra + 2)), forced: mistakes(game), cert: c };
          phase = 'shipped';
          if (extra < 0) shipped[wi] = { learner: ship, cert: c, budget: b, forced: after.forced };
          render();
          (extra < 0 && wi < WEEKS.length - 1 ? next : another).focus();
        });
        render();
        if (run) skip.focus();
        return;
      }
      if (tries >= 3) { phase = 'out'; feedback += ' That was try 3 of 3, so this week’s filter stays home.'; }
      render();
      (phase === 'out' ? retry : go).focus();
    }

    function render() {
      const C = game.C;
      task.textContent = `${week.text} Mistake budget: ${week.budget}, ever.`;
      note.textContent = NOTES[week.cls];
      LEARNERS.forEach(l => {
        const r = rows[l];
        inputs[l].disabled = phase !== 'plan';
        inputs[l].setAttribute('aria-invalid', String(Boolean(r && !r.ok)));
        notes[l].className = `k-row-note${r && !r.ok ? ' k-bad' : ''}`;
        notes[l].textContent = r ? r.text : '';
        picks[l].setAttribute('aria-pressed', String(l === ship));
        picks[l].disabled = phase !== 'plan';
      });
      go.disabled = phase !== 'plan';
      streak.textContent = `${extra >= 0 ? 'Extra week' : `Week ${wi + 1} of ${WEEKS.length}`} · tries used: ${tries} of 3`;
      why.textContent = phase === 'running' ? `${NAME[ship]} is out. The best adversary now plays against it, with every message and label chosen to cost as many mistakes as possible.` : phase === 'shipped' ? `The best adversary forced ${many(after.forced, 'mistake', 'mistakes')}, ${after.forced === after.cert ? 'exactly' : 'within'} your promise of ${after.cert}. Then ${AFTER} more messages from the surviving rule brought ${many(after.mistakes, 'more mistake', 'more mistakes')}.` : feedback;
      stageBox.hidden = phase !== 'running' && phase !== 'shipped';
      tiles(list, game, phase === 'shipped' ? after.truth : -1);
      tilesHead.textContent = `Rules still standing: ${M.bits(game.V)} of ${C.n}${phase === 'shipped' ? '. Green: the truth for the messages that followed' : ''}`;
      canvas.setAttribute('aria-label', `The best adversary against ${NAME[game.learner]}: ${game.rounds.map(r => `${msgText(C, r.msg)} labelled ${word(r.y)}${r.mistake ? ', a mistake' : ''}`).join('; ') || 'not started'}.`);
      skip.hidden = phase !== 'running';
      next.hidden = !(phase === 'shipped' && extra < 0 && wi < WEEKS.length - 1);
      retry.hidden = phase !== 'out';
      another.hidden = !(phase === 'shipped' && (extra >= 0 || wi === WEEKS.length - 1));
      win.hidden = phase !== 'shipped';
      if (phase === 'shipped') {
        const final = extra < 0 && wi === WEEKS.length - 1;
        winHead.textContent = final ? 'Fixed: all three weeks shipped with a proved mistake bound' : extra >= 0 ? 'The extra week ships' : `Week ${wi + 1} ships`;
        winText.textContent = `${NAME[ship]} promised at most ${after.cert} against a budget of ${week.budget}, on try ${tries}.`;
        winWeeks.hidden = !final;
        if (final) winWeeks.replaceChildren(...shipped.map((x, i) => h('li', { textContent: `Week ${i + 1}: ${NAME[x.learner]}, promise ${x.cert}, budget ${x.budget}, forced ${x.forced}.` })));
        winStory.textContent = final ? `It took ${many(total, 'try', 'tries')} in all. The spammers still read every decision, and it doesn’t matter: whatever they send that fits the class, the mistakes stop at the bound.` : 'The adversary spent its best attack in the first few rounds. After that it had no mistake left to force.';
      }
      if (stage && !stageBox.hidden) stage.redraw();
    }

    K.ask(ask, {
      question: 'One prediction before week 1. The class is lesson 1’s ten one-feature rules, and you ship Halving. What’s the most mistakes the best adversary can force on it?',
      options: [['1', '1'], ['3', '3'], ['4', '4'], ['9', '9']],
      right: '3',
      hints: {
        1: 'After one forced mistake, up to five of the ten rules are still alive. Can the adversary split them again?',
        4: 'Halving’s bound is log₂ of the number of rules. Work it out for ten: can a count of mistakes be above it?',
        9: '9 is what a learner that follows one rule at a time can be forced into. Halving throws out at least half on every mistake.',
      },
      explain: 'log₂ 10 is about 3.32, and mistakes come in whole numbers. The adversary reaches 3: the rules standing go 10, 5, 2, 1. Now the weeks.',
      onSolved: () => { body.hidden = false; render(); },
      focusAfter: () => inputs.consistent,
    });
    game = newGame(CL[week.cls], 'consistent');
  }

  explore(document.getElementById('lab'));
  fix(document.getElementById('lab2'));
})();
