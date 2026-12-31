(() => {
  const here = document.currentScript.src;
  const WORDS = Object.assign({"program": "Python program {number}", "check": "Check my work", "run": "Run", "stop": "Stop", "change": "Change it", "reset": "Reset", "copy": "Copy", "editor": "{label}, yours to change. Tab leaves the editor.", "forgotten": "Back to the lesson’s version. Yours is forgotten.", "copied": "Copied.", "copy_failed": "Copying did not work here.", "saved": "This is your version, saved in this browser.", "cant": "Python can’t run here ({why}). The program is still yours: copy it and run it with python3.", "why_file": "the page was opened from a file", "why_missing": "this browser is missing something Python needs", "why_load": "it did not load", "why_offline": "there is no connection", "stopped": "Stopped. Nothing is kept from that run.", "printed": "Your run printed", "all_pass": "{all} of {all} checks pass. You built it, and it works.", "some_pass": "{passed} of {all} checks pass so far. Keep going.", "passes": "✓ Passes", "not_yet": "✗ Not yet", "stopped_with": " It stopped with: {why}", "line": "Line {line}: ", "traceback": "The whole traceback", "nothing": "It ran, and printed nothing.", "waking": "Waking Python up…", "fetching": "Fetching Python, about 6 MB, only this once: {percent}%", "starting": "Starting Python…", "running": "Running…", "counting": "Still counting…", "counting_long": "Still counting… Some of these try thousands of cases. Stop works if you’d rather not wait."}, window.UI?.python);
  const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);
  let worker, waiting, queue = Promise.resolve();

  const supported = () => location.protocol !== 'file:' && typeof Worker === 'function' && typeof WebAssembly === 'object' && 'caches' in window;

  function stop(reason = 'stopped') {
    worker?.terminate();
    worker = null;
    waiting?.done({ stopped: reason, out: '', error: null, checks: [] });
    waiting = null;
  }

  function start(code, onStatus, exercise) {
    return new Promise(done => {
      if (!supported()) return done({ unavailable: location.protocol === 'file:' ? WORDS.why_file : WORDS.why_missing, out: '', error: null, checks: [] });
      if (!worker) {
        worker = new Worker(new URL('python-worker.js' + new URL(here).search, here), { type: 'module' });
        worker.onerror = () => { waiting?.done({ unavailable: WORDS.why_load, out: '', error: null, checks: [] }); waiting = null; worker = null; };
        worker.onmessage = ({ data }) => {
          if (!waiting) return;
          if (data.type === 'done') { waiting.done(data); waiting = null; }
          else if (data.type === 'unavailable') { waiting.done({ unavailable: navigator.onLine ? WORDS.why_load : WORDS.why_offline, out: '', error: null, checks: [] }); waiting = null; }
          else waiting.status(data);
        };
      }
      waiting = { done, status: onStatus };
      worker.postMessage({ id: 1, code, exercise });
    });
  }

  const Python = {
    run: (code, { onStatus = () => {}, exercise = false } = {}) => (queue = queue.then(() => start(code, onStatus, exercise))),
    stop,
    supported,
  };
  window.Python = Python;

  const make = (tag, props = {}, ...kids) => { const node = Object.assign(document.createElement(tag), props); node.append(...kids); return node; };
  const KEYWORDS = new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '));
  const BUILTINS = new Set('abs all any bin bool dict enumerate filter float format frozenset int isinstance len list map max min next pow print range repr reversed round set sorted str sum tuple type zip'.split(' '));
  const TOKEN = /(#[^\n]*)|([rbfRBF]{0,2}(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))|(\b\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?\b)|([A-Za-z_]\w*)/g;
  const colour = source => {
    const out = [];
    let at = 0, previous = '';
    for (const m of source.matchAll(TOKEN)) {
      const [text, comment, string, number, name] = m;
      const kind = comment ? 'comment' : string ? 'string' : number ? 'number'
        : KEYWORDS.has(name) ? 'keyword' : previous === 'def' || previous === 'class' ? 'function'
        : BUILTINS.has(name) ? 'builtin' : source[m.index + text.length] === '(' ? 'call' : '';
      out.push(source.slice(at, m.index), kind ? make('span', { className: `c-${kind}`, textContent: text }) : text);
      at = m.index + text.length;
      previous = name || '';
    }
    out.push(`${source.slice(at)}\n`);
    return out;
  };

  const store = {
    get: key => { try { return localStorage.getItem(key); } catch { return null; } },
    set: (key, value) => { try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch { } },
  };
  const hash = text => { let h = 5381; for (let i = 0; i < text.length; i++) h = (h * 33 ^ text.charCodeAt(i)) >>> 0; return h.toString(36); };

  let running = null;

  function attach(pre, number) {
    const original = pre.textContent.replace(/\n$/, '');
    const fixed = pre.classList.contains('k-src');
    const stub = /def [^\n]*:\s*\.\.\.\s*$/m.test(original) || /def [^\n]*:\n(\s+"""[\s\S]*?"""\n)?\s+\.\.\.\s*$/m.test(original);
    const key = `mailroom.code:${location.pathname}:${hash(original)}`;
    const label = fill(WORDS.program, { number });
    const runButton = make('button', { type: 'button', textContent: stub ? WORDS.check : WORDS.run });
    const stopButton = make('button', { type: 'button', textContent: WORDS.stop, hidden: true });
    const change = make('button', { type: 'button', className: 'quiet', textContent: WORDS.change, hidden: fixed });
    const reset = make('button', { type: 'button', className: 'quiet', textContent: WORDS.reset, hidden: true });
    pre.parentElement.querySelector(':scope > .k-copy')?.remove();
    const copy = make('button', { type: 'button', className: 'quiet', textContent: WORDS.copy, hidden: !navigator.clipboard });
    const status = make('p', { className: 'k-run-status' });
    status.setAttribute('role', 'status');
    const bar = make('div', { className: 'k-run-bar' }, runButton, stopButton, change, reset, copy);
    const result = make('div', { className: 'k-run-result' });
    const box = make('div', { className: 'k-runbox' });
    pre.before(box);
    box.append(pre, bar, status, result);

    let area = null, mirror = null;
    const bad = make('div', { className: 'k-bad-line', hidden: true });
    const current = () => (area ? area.value : original);
    const paint = () => { mirror.replaceChildren(...colour(area.value)); };
    const edit = text => {
      if (area) return;
      mirror = make('code');
      area = make('textarea', { value: text, wrap: 'off', spellcheck: false, rows: 1 });
      for (const [name, value] of [['autocapitalize', 'off'], ['autocomplete', 'off'], ['autocorrect', 'off'], ['aria-label', fill(WORDS.editor, { label })]]) area.setAttribute(name, value);
      const shown = make('pre', { className: 'code' }, mirror);
      shown.setAttribute('aria-hidden', 'true');
      pre.hidden = true;
      pre.after(make('div', { className: 'k-editor' }, shown, bad, area));
      area.addEventListener('input', () => { bad.hidden = true; paint(); store.set(key, area.value === original ? null : area.value); reset.hidden = area.value === original; });
      area.addEventListener('scroll', () => { shown.scrollLeft = area.scrollLeft; });
      area.addEventListener('keydown', e => {
        if (e.key === 'Escape') { runButton.focus(); return; }
        if (e.key !== 'Enter') return;
        if (e.ctrlKey || e.metaKey) { e.preventDefault(); runButton.click(); return; }
        const before = area.value.slice(0, area.selectionStart);
        const line = before.slice(before.lastIndexOf('\n') + 1);
        const indent = line.match(/^ */)[0] + (/:\s*$/.test(line) ? '    ' : '');
        if (!indent) return;
        e.preventDefault();
        area.setRangeText(`\n${indent}`, area.selectionStart, area.selectionEnd, 'end');
        area.dispatchEvent(new Event('input'));
      });
      paint();
      change.hidden = true;
      reset.hidden = text === original;
    };
    change.addEventListener('click', () => { edit(original); area.focus(); });
    reset.addEventListener('click', () => {
      store.set(key, null);
      area.value = original;
      bad.hidden = true;
      paint();
      reset.hidden = true;
      result.replaceChildren();
      status.textContent = WORDS.forgotten;
      area.focus();
    });
    copy.addEventListener('click', () => navigator.clipboard.writeText(`${current()}\n`).then(() => { status.textContent = WORDS.copied; }, () => { status.textContent = WORDS.copy_failed; }));
    const saved = fixed ? null : store.get(key);
    if (saved !== null) { edit(saved); status.textContent = WORDS.saved; }

    const markLine = line => {
      edit(current());
      const lines = area.value.split('\n');
      const start = lines.slice(0, line - 1).join('\n').length + (line > 1 ? 1 : 0);
      area.setSelectionRange(start, start + (lines[line - 1] || '').length);
      bad.style.setProperty('--line', line - 1);
      bad.hidden = false;
    };
    const report = answer => {
      result.replaceChildren();
      bad.hidden = true;
      if (answer.unavailable) {
        status.textContent = fill(WORDS.cant, { why: answer.unavailable });
        copy.hidden = !navigator.clipboard;
        return;
      }
      if (answer.stopped) { status.textContent = WORDS.stopped; return; }
      status.textContent = '';
      if (answer.out) result.append(make('p', { className: 'k-run-label', textContent: WORDS.printed }), make('pre', { className: 'output' }, make('code', { textContent: answer.out.replace(/\n$/, '') })));
      if (answer.checks.length) {
        const passed = answer.checks.filter(c => c.ok).length;
        const all = answer.checks.length;
        status.textContent = passed === all && !answer.error ? fill(WORDS.all_pass, { all }) : fill(WORDS.some_pass, { passed, all });
        result.append(make('ul', { className: 'k-checks' }, ...answer.checks.map(c => make('li', { className: c.ok ? 'passed' : 'failed' },
          make('b', { textContent: c.ok ? WORDS.passes : WORDS.not_yet }), ' ', make('code', { textContent: c.text }),
          c.why ? make('span', { textContent: fill(WORDS.stopped_with, c) }) : ''))));
      }
      if (answer.error) {
        const where = answer.error.line ? fill(WORDS.line, answer.error) : '';
        const full = make('details', {}, make('summary', { textContent: WORDS.traceback }), make('pre', { className: 'output' }, make('code', { textContent: answer.error.full.replace(/\n$/, '') })));
        result.append(make('p', { className: 'k-run-error' }, `${where}${answer.error.last}`), full);
        if (answer.error.line && !fixed) markLine(answer.error.line);
      }
      if (!answer.out && !answer.error && !answer.checks.length) status.textContent = WORDS.nothing;
    };

    stopButton.addEventListener('click', () => stop());
    runButton.addEventListener('click', async () => {
      if (running) { stop(); }
      running = box;
      runButton.setAttribute('aria-disabled', 'true');
      stopButton.hidden = false;
      result.replaceChildren();
      status.textContent = WORDS.waking;
      let timers = [];
      const answer = await Python.run(current(), {
        exercise: stub,
        onStatus: data => {
          if (data.type === 'progress') status.textContent = fill(WORDS.fetching, { percent: Math.round(data.share * 100) });
          if (data.type === 'starting') status.textContent = WORDS.starting;
          if (data.type === 'running') {
            status.textContent = WORDS.running;
            timers = [setTimeout(() => { status.textContent = WORDS.counting; }, 2000), setTimeout(() => { status.textContent = WORDS.counting_long; }, 10000)];
          }
        },
      });
      timers.forEach(clearTimeout);
      running = null;
      runButton.removeAttribute('aria-disabled');
      const focused = document.activeElement === stopButton;
      stopButton.hidden = true;
      report(answer);
      if (focused) runButton.focus({ preventScroll: true });
    });
  }

  document.querySelectorAll('main pre.code[data-lang="python"]').forEach((pre, i) => {
    if (!pre.closest('.lab')) attach(pre, i + 1);
  });
})();
