import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(path => path && existsSync(path));
const DEMO = '_kit/demo/moments/3-page/3-page.html';
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.wasm': 'application/wasm', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const shots = process.env.SHOTS;
const asked = process.argv.slice(2).map(given => relative(ROOT, resolve(given)));
const lessons = (asked.length ? asked : readdirSync(ROOT).filter(name => /^\d\d[ab]?-/.test(name)).sort()).filter(name => existsSync(join(ROOT, name, '3-page', '3-page.html')));

if (!CHROME) { console.log('Runner NOT checked: set CHROME.'); process.exit(1); }
if (!asked.length && !existsSync(join(ROOT, DEMO))) { console.log(`Build the demo first: python3 ${DEMO.replace('3-page.html', 'build.py')}`); process.exit(1); }
if (asked.length && lessons.length !== asked.length) { console.log(`No built page for: ${asked.filter(name => !lessons.includes(name)).join(', ')}`); process.exit(1); }

const server = createServer((request, response) => {
  const path = join(ROOT, decodeURIComponent(new URL(request.url, 'http://x').pathname));
  if (!path.startsWith(ROOT) || !existsSync(path)) { response.writeHead(404); response.end(); return; }
  response.writeHead(200, { 'Content-Type': TYPES[extname(path)] || 'application/octet-stream' });
  response.end(readFileSync(path));
});
await new Promise(done => server.listen(0, '127.0.0.1', done));

async function press() {
  const problems = [];
  document.querySelectorAll('details').forEach(d => { d.open = true; });
  document.querySelectorAll('.k-concealed').forEach(node => node.classList.remove('k-concealed'));
  document.querySelectorAll('.k-working-body').forEach(node => { node.hidden = false; });
  const boxes = [...document.querySelectorAll('.k-runbox')];
  for (const [i, box] of boxes.entries()) {
    const button = box.querySelector('.k-run-bar button');
    const status = box.querySelector('.k-run-status'), result = box.querySelector('.k-run-result');
    const name = `program ${i + 1}, starting “${box.querySelector('pre').textContent.trim().split('\n')[0].slice(0, 50)}”`;
    button.click();
    for (let t = 0; t < 1800 && (button.hasAttribute('aria-disabled') || !(result.children.length || status.textContent)); t++) await new Promise(done => setTimeout(done, 50));
    const error = box.querySelector('.k-run-error');
    const unsolved = button.textContent === 'Check my work' && error && !/NameError|ImportError|ModuleNotFoundError|SyntaxError/.test(error.textContent);
    if (error && !unsolved) problems.push(`${name}: ${error.textContent}`);
    else if (button.hasAttribute('aria-disabled')) { problems.push(`${name}: no answer in a minute and a half`); box.querySelectorAll('.k-run-bar button')[1].click(); }
    else if (/can’t run/.test(status.textContent)) problems.push(`${name}: ${status.textContent}`);
    const printed = box.parentElement.classList.contains('k-reader-code') && box.parentElement.querySelector(':scope > pre.output');
    if (printed && result.querySelector('pre')?.textContent.trim() !== printed.textContent.trim()) problems.push(`${name}: prints something else than the page says`);
  }
  return { problems, count: boxes.length };
}

async function run() {
  const boxes = [...document.querySelectorAll('.k-runbox')];
  const box = start => boxes.find(b => b.querySelector('pre.code').textContent.startsWith(start));
  const button = (b, name) => [...b.querySelectorAll('button')].find(x => x.textContent === name);
  const until = async test => { for (let i = 0; i < 1200; i++) { if (test()) return true; await new Promise(done => setTimeout(done, 50)); } return false; };
  const problems = [];
  const expect = (ok, what) => { if (!ok) problems.push(what); };
  const idle = (b, name) => !button(b, name).hasAttribute('aria-disabled');

  const fine = box('print(sum(range(10)))');
  button(fine, 'Run').click();
  expect(await until(() => fine.querySelector('.k-run-result pre') && idle(fine, 'Run')), 'fine: nothing came back');
  expect(fine.querySelector('.k-run-result pre')?.textContent === '45', `fine: printed ${fine.querySelector('.k-run-result pre')?.textContent}`);

  const wrong = box('S = [1, 2, 3]');
  button(wrong, 'Run').click();
  expect(await until(() => wrong.querySelector('.k-run-error')), 'error: no error shown');
  expect(/^Line 3: NameError/.test(wrong.querySelector('.k-run-error')?.textContent), `error: says ${wrong.querySelector('.k-run-error')?.textContent}`);
  expect(wrong.querySelector('textarea') && wrong.querySelector('textarea').value.slice(wrong.querySelector('textarea').selectionStart, wrong.querySelector('textarea').selectionEnd) === 'print(total / len(T))', 'error: the line is not marked');

  const endless = box('while True');
  button(endless, 'Run').click();
  expect(await until(() => /Still counting/.test(endless.querySelector('.k-run-status').textContent)), 'endless: never says it is still counting');
  button(endless, 'Stop').click();
  expect(await until(() => /Stopped/.test(endless.querySelector('.k-run-status').textContent)), 'endless: Stop did not stop it');

  const stub = box('def double(x): ...');
  button(stub, 'Check my work').click();
  expect(await until(() => stub.querySelectorAll('.k-checks li').length === 3), 'stub: no list of checks');
  expect(stub.querySelectorAll('.k-checks li.passed').length === 0, 'stub: passes before anything is written');
  button(stub, 'Change it').click();
  const area = stub.querySelector('textarea');
  area.value = area.value.replace('def double(x): ...', 'def double(x): return 2 * x');
  area.dispatchEvent(new Event('input'));
  button(stub, 'Check my work').click();
  expect(await until(() => stub.querySelectorAll('.k-checks li.passed').length === 2 && idle(stub, 'Check my work')), 'stub: the written function is not counted');
  expect(Object.keys(localStorage).some(k => k.startsWith('mailroom.code:')), 'stub: what was typed is not saved');
  stub.scrollIntoView();
  if (document.documentElement.scrollWidth > innerWidth) problems.push('the page scrolls sideways');
  return problems;
}

const profile = mkdtempSync(join(tmpdir(), 'run-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--hide-scrollbars', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'about:blank'], { stdio: 'ignore' });
const problems = [];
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
  for (const [width, theme] of asked.length ? [] : [[1280, 'light'], [390, 'light']]) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const loaded = new Promise(done => listeners.set(sessionId, ({ method, params }) => {
      if (method === 'Page.loadEventFired') done();
      if (method === 'Runtime.exceptionThrown') problems.push(`${width}: ${params.exceptionDetails.exception?.description?.split('\n')[0]}`);
    }));
    await send('Page.enable', {}, sessionId);
    await send('Runtime.enable', {}, sessionId);
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 500 }, sessionId);
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: theme }] }, sessionId);
    await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/${DEMO}` }, sessionId);
    await loaded;
    const started = Date.now();
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression: `(${run})()`, awaitPromise: true, returnByValue: true }, sessionId);
    if (exceptionDetails) problems.push(`${width}: ${exceptionDetails.exception?.description?.split('\n')[0]}`);
    else problems.push(...result.value.map(p => `${width}: ${p}`));
    console.log(`${width} px, ${theme}: ${Math.round((Date.now() - started) / 100) / 10} s`);
    if (shots) {
      const picture = await send('Page.captureScreenshot', {}, sessionId);
      writeFileSync(`${shots}-${width}.png`, Buffer.from(picture.data, 'base64'));
    }
    await send('Runtime.evaluate', { expression: 'localStorage.clear()' }, sessionId);
    await send('Target.closeTarget', { targetId });
  }
  const queue = [...lessons];
  await Promise.all([0, 1, 2, 3].map(async () => {
    while (queue.length) {
      const lesson = queue.shift();
      const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
      const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
      const loaded = new Promise(done => listeners.set(sessionId, ({ method }) => { if (method === 'Page.loadEventFired') done(); }));
      await send('Page.enable', {}, sessionId);
      await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false }, sessionId);
      await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/${lesson}/3-page/3-page.html` }, sessionId);
      await loaded;
      const { result, exceptionDetails } = await send('Runtime.evaluate', { expression: `(${press})()`, awaitPromise: true, returnByValue: true }, sessionId);
      if (exceptionDetails) problems.push(`${lesson}: ${exceptionDetails.exception?.description?.split('\n')[0]}`);
      else { problems.push(...result.value.problems.map(p => `${lesson}: ${p}`)); console.log(`${lesson}: ${result.value.count} programs`); }
      await send('Runtime.evaluate', { expression: 'localStorage.clear()' }, sessionId);
      await send('Target.closeTarget', { targetId });
    }
  }));
  socket.close();
} finally {
  chrome.kill();
  await new Promise(done => { chrome.once('exit', done); setTimeout(done, 1500); });
  rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
  server.close();
}
console.log(problems.join('\n') || (asked.length ? 'Every program on these pages runs.' : 'The runner works: fine, error, endless loop, and stub, and every program of every page runs.'));
process.exit(problems.length ? 1 : 0);
