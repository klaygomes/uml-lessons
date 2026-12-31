import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const CHROME = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(path => path && existsSync(path));
const args = process.argv.slice(2);
const option = (name, fallback) => { const at = args.indexOf(name); return at < 0 ? fallback : Number(args.splice(at, 2)[1]); };
const STEPS = option('--steps', 900);
const EPISODE = 150;
const LIMIT = option('--seconds', 40) * 1000;
const given = args[0] && resolve(args[0]);
const page = given && (existsSync(given) && statSync(given).isDirectory() ? join(given, '3-page', '3-page.html') : given);
if (!CHROME) { console.log('Set CHROME to the path of Chrome or Chromium.'); process.exit(1); }
if (!page || !existsSync(page)) { console.log('usage: node _kit/lab_states.mjs NN-slug [--steps 900] [--seconds 40]   (build the page first)'); process.exit(1); }

function labRoots() {
  const found = [...document.querySelectorAll('main .lab, main .act2')];
  return found.filter(node => !found.some(other => other !== node && other.contains(node)));
}

async function walk(index, steps, seed, millis) {
  let state = seed;
  const random = () => (state = (state * 48271) % 2147483647) / 2147483647;
  document.querySelectorAll('details').forEach(d => { d.open = true; });
  let lab = labRoots()[index];
  const clean = node => node.textContent.replace(/\s+/g, ' ').trim();
  const visible = node => node.getClientRects().length > 0 && getComputedStyle(node).visibility !== 'hidden';
  let changed = 0;
  new MutationObserver(() => { changed = performance.now(); }).observe(document.querySelector('main'), { subtree: true, childList: true, characterData: true, attributes: true });
  const settle = async () => {
    const started = performance.now();
    changed = started;
    while (performance.now() - changed < 60 && performance.now() - started < 4000) await new Promise(done => setTimeout(done, 15));
  };
  const nameOf = node => (node.getAttribute('aria-label') || (node.id && lab.querySelector(`label[for="${node.id}"]`)?.textContent) || node.closest('label')?.textContent
    || (node.matches('button') ? node.textContent : '') || node.name || node.id || node.tagName).replace(/\s+/g, ' ').trim().slice(0, 60);
  const current = () => (lab = labRoots()[index] || lab);
  const actions = () => [...current().querySelectorAll('button, input, select')].filter(node => !node.disabled && node.getAttribute('aria-disabled') !== 'true' && visible(node) && !node.closest('.k-runbox')).flatMap(node => {
    const name = nameOf(node);
    if (node.matches('input[type="range"]')) {
      const min = Number(node.min || 0), max = Number(node.max || 100), size = Number(node.step) || 1;
      const snap = v => Math.min(max, Math.max(min, min + Math.round((v - min) / size) * size));
      return [...new Set([min, min + size, snap(min + (max - min) / 4), snap((min + max) / 2), snap(min + 3 * (max - min) / 4), max - size, max, snap(min + random() * (max - min))])]
        .map(value => ({ key: `${name}=${value}`, label: `set “${name}” to ${value}`, run: () => { node.value = value; node.dispatchEvent(new Event('input', { bubbles: true })); node.dispatchEvent(new Event('change', { bubbles: true })); } }));
    }
    if (node.matches('select')) return [...node.options].filter(o => !o.disabled).map(o => ({ key: `${name}=${o.value}`, label: `choose “${o.textContent.trim()}” in “${name}”`, run: () => { node.value = o.value; node.dispatchEvent(new Event('input', { bubbles: true })); node.dispatchEvent(new Event('change', { bubbles: true })); } }));
    if (node.matches('input:not([type="checkbox"]):not([type="radio"])')) return [];
    return [{ key: `${node.closest('[id]')?.id || ''}/${name}`, label: `press “${name}”`, run: () => node.click() }];
  });
  const settings = () => [...lab.querySelectorAll('input[type="range"], select, input:checked, button[aria-pressed="true"]')].filter(visible)
    .map(node => (node.matches('button') || node.matches('input:checked') ? `${nameOf(node)}: on` : `${nameOf(node)} = ${node.matches('select') ? node.selectedOptions[0]?.textContent.trim() : node.value}`)).join('; ');
  const MESSAGE = 'p, output, li, figcaption, caption, [aria-live], [role="status"], .result, .note';
  const seen = new Map();
  const tried = new Map();
  const history = [];
  const read = () => {
    for (const node of current().querySelectorAll(MESSAGE)) {
      if (!visible(node) || node.querySelector(MESSAGE) || node.closest('.k-runbox, button, label')) continue;
      const text = clean(node);
      if (text.length < 8) continue;
      const shape = text.replace(/\d[\d,.]*/g, '#');
      const kept = seen.get(shape);
      if (kept) kept.values.add(text);
      else seen.set(shape, { text, values: new Set([text]), settings: settings(), after: history.slice(-4) });
    }
  };
  const pause = ms => new Promise(done => setTimeout(done, ms));
  const press = async (label, node) => { history.push(label); node.click(); await settle(); read(); };
  const answer = async () => {
    for (const ask of current().querySelectorAll('.k-ask')) {
      const options = [...ask.querySelectorAll('button:not(.quiet)')].filter(node => !node.disabled && visible(node));
      const turn = options.length ? seed % options.length : 0;
      for (const node of [...options.slice(turn), ...options.slice(0, turn)]) {
        if (!node.disabled && node.isConnected) await press(`press “${nameOf(node)}”`, node);
      }
    }
  };
  const until = performance.now() + millis;
  await settle();
  read();
  for (let step = 0; step < steps && performance.now() < until; step++) {
    if (step === 0 || step === 20) await answer();
    let choices = actions();
    for (let wait = 0; wait < 20 && !choices.length; wait++) { await pause(100); choices = actions(); }
    if (!choices.length) break;
    const counts = choices.map(c => tried.get(c.key) || 0);
    const weights = counts.map((n, i) => (/reset|try another|again/i.test(choices[i].label) ? 0.15 : 1) / (1 + n) ** 2);
    let pick = random() * weights.reduce((a, b) => a + b, 0), at = 0;
    while ((pick -= weights[at]) > 0 && at < choices.length - 1) at++;
    const chosen = choices[at];
    tried.set(chosen.key, counts[at] + 1);
    history.push(chosen.label);
    chosen.run();
    await settle();
    read();
  }
  return { messages: [...seen].map(([shape, v]) => ({ shape, text: v.text, count: v.values.size, settings: v.settings, after: v.after })), pressed: [...tried.keys()].length };
}

const profile = mkdtempSync(join(tmpdir(), 'labs-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--allow-file-access-from-files', '--hide-scrollbars', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', 'about:blank'], { stdio: 'ignore' });
const errors = new Set();
try {
  let socket;
  for (let i = 0; i < 200 && !socket; i++) {
    try {
      const { webSocketDebuggerUrl } = await (await fetch(`http://127.0.0.1:${readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]}/json/version`)).json();
      socket = new WebSocket(webSocketDebuggerUrl);
      await new Promise(done => { socket.onopen = done; });
    } catch { socket = undefined; await new Promise(done => setTimeout(done, 100)); }
  }
  const waiting = new Map(), listeners = new Map();
  let id = 0;
  socket.onmessage = ({ data }) => { const m = JSON.parse(data); if (m.id) waiting.get(m.id)(m.result ?? {}); else listeners.get(m.sessionId)?.(m); };
  const send = (method, params = {}, sessionId) => new Promise(done => { waiting.set(++id, done); socket.send(JSON.stringify({ id, method, params, sessionId })); });
  const open = async () => {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const loaded = new Promise(done => listeners.set(sessionId, ({ method, params }) => {
      if (method === 'Page.loadEventFired') done();
      if (method === 'Runtime.exceptionThrown') errors.add(params.exceptionDetails.exception?.description?.split('\n')[0]);
    }));
    await send('Page.enable', {}, sessionId);
    await send('Runtime.enable', {}, sessionId);
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false }, sessionId);
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }, sessionId);
    await send('Page.navigate', { url: pathToFileURL(page).href }, sessionId);
    await loaded;
    const evaluate = async expression => {
      const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, sessionId);
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description);
      return result.value;
    };
    return { evaluate, close: async () => { await evaluate('localStorage.clear()'); await send('Target.closeTarget', { targetId }); } };
  };
  const first = await open();
  const labs = await first.evaluate(`${labRoots}; labRoots().map(lab => lab.textContent.replace(/\\s+/g, ' ').trim().slice(0, 70))`);
  await first.close();
  if (!labs.length) console.log('No lab on this page.');
  await Promise.all(labs.map(async (title, index) => {
    const found = new Map();
    const episodes = Math.max(1, Math.round(STEPS / EPISODE));
    for (let episode = 0; episode < episodes; episode++) {
      const tab = await open();
      let timer;
      const late = new Promise(done => { timer = setTimeout(done, LIMIT + 20000); });
      const walked = await Promise.race([tab.evaluate(`${labRoots}; (${walk})(${index}, ${EPISODE}, ${episode * 7919 + index + 1}, ${LIMIT})`), late]);
      clearTimeout(timer);
      if (!walked) { errors.add(`Lab ${index + 1}: the page stopped answering`); break; }
      const { messages } = walked;
      for (const m of messages) {
        const kept = found.get(m.shape);
        if (kept) kept.count += m.count;
        else found.set(m.shape, m);
      }
      await tab.close();
    }
    const lines = [...found.values()].map(m => `- ${m.text}${m.count > 1 ? `   [numbers vary, ${m.count} seen]` : ''}\n    settings: ${m.settings || 'none'}\n    after: ${m.after.join(', then ') || 'the page opened'}`);
    labs[index] = `\n## Lab ${index + 1}: ${title}\n${lines.join('\n')}\n${lines.length} messages in ${episodes * EPISODE} actions.`;
  }));
  console.log(labs.join('\n'));
  socket.close();
} finally {
  chrome.kill();
  await new Promise(done => { chrome.once('exit', done); setTimeout(done, 1500); });
  rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
}
console.log(errors.size ? `\nScript errors:\n${[...errors].join('\n')}` : '\nNo script errors.');
process.exit(errors.size ? 1 : 0);
