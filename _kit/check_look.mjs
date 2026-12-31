import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(path => path && existsSync(path));
const SCREENS = { desktop: 1280, phone: 390 };
const THEMES = ['dark'];
const TABS = Number(process.env.TABS || 8);

const listing = process.argv.includes('--formulas');
const asked = process.argv.slice(2).filter(a => a !== '--formulas').map(given => {
  const path = resolve(given);
  const page = !existsSync(path) || !statSync(path).isDirectory() ? path
    : [join(path, '3-page', '3-page.html'), join(path, '3-page.html')].find(existsSync);
  if (page && page.endsWith('.html') && existsSync(page)) return page;
  console.log(`No built page at ${given}. Give a lesson folder that has 3-page/3-page.html (run its 3-page/build.py first) or an .html file.`);
  process.exit(1);
});
const pages = asked.length ? asked : [join(ROOT, 'index.html'), ...readdirSync(ROOT).filter(name => /^\d\d[ab]?-/.test(name)).sort()
  .map(name => join(ROOT, name, '3-page', '3-page.html')).filter(existsSync)];

async function measure(phone) {
  await document.fonts.ready;
  const broken = [];
  for (const box of document.querySelectorAll('[data-guess]')) {
    const tell = box.querySelector('.k-ask button.quiet');
    if (!tell) continue;
    const held = [...box.querySelectorAll(':scope > .k-guess-reveal'), ...document.querySelectorAll(`[data-held="${box.dataset.guess}"]`)];
    if (held.some(node => node.getClientRects().length)) broken.push(`${box.dataset.guess} shows its answer before the choice`);
    tell.click();
    if (held.some(node => node.classList.contains('k-concealed'))) broken.push(`${box.dataset.guess} does not open on “Just tell me”`);
  }
  document.querySelectorAll('.k-concealed').forEach(node => node.classList.remove('k-concealed'));
  document.querySelectorAll('details').forEach(d => { d.open = true; });
  for (const [number, box] of [...document.querySelectorAll('[data-reader]')].entries()) {
    const name = `formula ${number + 1}`;
    const open = box.querySelector('.k-reader-open');
    if (!open) { broken.push(`${name} has no “Read it with me”`); continue; }
    open.click();
    const list = box.querySelector('.k-reader-steps');
    const next = box.querySelectorAll('.k-reader-controls button')[1];
    const heights = new Set();
    for (const step of list.children) {
      heights.add(Math.round(box.getBoundingClientRect().height));
      const part = step.dataset.part;
      const math = box.dataset.reader ? document.querySelector(`[data-reader-math="${box.dataset.reader}"]`) : box;
      if (part !== 'all' && !math.querySelector('.katex .fp-lit')) broken.push(`${name}: step ${part} lights nothing in the formula`);
      if (part !== 'all' && !step.hasAttribute('data-nocode') && box.querySelector('pre.k-src') && !box.querySelector('pre.k-src .fp-lit')) broken.push(`${name}: step ${part} lights nothing in the code`);
      next.click();
    }
    if (heights.size > 1) broken.push(`${name} changes height between steps: ${[...heights].join(', ')}`);
    box.querySelectorAll('.k-reader-controls button')[2].click();
  }
  for (const [number, formula] of [...document.querySelectorAll('.k-reader-formula')].entries()) {
    const steps = document.querySelectorAll('[data-reader]')[number]?.querySelectorAll('.k-reader-steps > li') || [];
    const named = new Set([...steps].map(li => li.dataset.part));
    const silent = [];
    for (const leaf of formula.querySelectorAll('.katex-html span')) {
      const text = [...leaf.childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue.replace(/\u200b/g, '').trim()).join('');
      if (!/[\p{L}\p{N}∑∏∫√‖∥]/u.test(text) || leaf.closest('.mrel, .mbin, .mpunct, .mopen, .mclose')) continue;
      if (![...named].some(name => leaf.closest(`.fp-${name}`))) silent.push(text);
    }
    if (silent.length && named.size) broken.push(`note: formula ${number + 1}: pointing at “${silent.join(' ')}” says nothing`);
  }
  document.querySelectorAll('details.k-fold, details.k-more, details.k-answer, main > .toc details').forEach(d => { d.open = true; });
  document.querySelectorAll('.k-working-body').forEach(body => { body.hidden = false; });
  await new Promise(done => setTimeout(done, 120));
  const problems = broken;
  const html = document.documentElement;
  const light = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
  if (light !== '#FBFAF7') problems.push(`does not stay light on a system set to dark: --paper is ${light}; rebuild the page`);
  const main = document.querySelector('main.wrap');
  const name = e => e.tagName.toLowerCase() + (e.classList[0] ? `.${e.classList[0]}` : '') + ` "${e.textContent.trim().replace(/\s+/g, ' ').slice(0, 40)}"`;
  if (html.scrollWidth > innerWidth) problems.push(`scrolls sideways, ${html.scrollWidth} px`);
  if (!main) return [...problems, 'no story column (main.wrap)'];
  const style = getComputedStyle(main);
  const box = main.getBoundingClientRect();
  const left = box.left + parseFloat(style.paddingLeft), right = box.right - parseFloat(style.paddingRight);
  const shown = e => e.getClientRects().length && getComputedStyle(e).position !== 'absolute';
  for (const e of main.querySelectorAll(':scope > section > *, :scope > :not(section, script, style)')) {
    if (!shown(e)) continue;
    const r = e.getBoundingClientRect();
    if (Math.abs(r.right - right) > 1.5 || (!e.matches('.mascot') && Math.abs(r.left - left) > 1.5)) problems.push(`off the column (${Math.round(r.left - left)}, ${Math.round(r.right - right)}): ${name(e)}`);
  }
  const distance = (e, plain) => (e.matches('.moment, .mascot, .guess, .k-statement, figure, .lab') ? 43 : e.matches('pre, .k-runbox, .k-reader') ? 30 : plain);
  for (const section of main.querySelectorAll('section, .k-proof, .k-more-body, .k-fold-body, .k-guess-held')) {
    if (!shown(section)) continue;
    const gap = parseFloat(getComputedStyle(section).rowGap);
    const kids = [...section.children].filter(shown);
    for (let i = 1; i < kids.length; i++) {
      const [a, b] = [kids[i - 1], kids[i]];
      if (a.matches('h2') || (phone && b.matches('.mascot'))) continue;
      const space = b.getBoundingClientRect().top - a.getBoundingClientRect().bottom;
      if (space < -0.5) problems.push(`overlap: ${name(a)} and ${name(b)}`);
      const wanted = Math.max(distance(a, gap), distance(b, b.matches('h3') ? 25 : gap));
      if (space >= -0.5 && Math.abs(space - wanted) > 2) problems.push(`uneven spacing, ${Math.round(space)} instead of ${Math.round(wanted)} px, before ${name(b)}`);
    }
  }
  for (const svg of main.querySelectorAll('figure svg.k-fig, .lab svg')) {
    if (!shown(svg)) continue;
    const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim() && t.getClientRects().length && getComputedStyle(t).opacity !== '0' && !t.closest('[opacity="0"], .k-ghost, .k-a-flash'))
      .map(t => ({ t, r: t.getBoundingClientRect() }));
    const scale = svg.getBoundingClientRect().width / (svg.viewBox.baseVal.width || svg.getBoundingClientRect().width);
    for (let i = 0; i < texts.length; i++) {
      for (let j = i + 1; j < texts.length; j++) {
        const a = texts[i].r, b = texts[j].r;
        const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (texts[i].t.textContent !== texts[j].t.textContent && x > 3 * scale && y > Math.min(a.height, b.height) * 0.55) problems.push(`text over text in ${svg.closest('figure, .lab')?.id || 'a lab'}: "${texts[i].t.textContent}" and "${texts[j].t.textContent}"`);
      }
      const r = texts[i].r, out = svg.getBoundingClientRect();
      if (r.left < out.left - 2 || r.right > out.right + 2) problems.push(`text cut off in ${svg.closest('figure, .lab')?.id || 'a lab'}: "${texts[i].t.textContent}"`);
    }
  }
  const tips = new Map([...main.querySelectorAll('.term, a.lesson-link')].map(e => [e.dataset.term || e.dataset.title, e]));
  const links = [...tips].filter(([, e]) => e.matches('a'));
  for (const [term, target] of [...tips].filter(([, e]) => !e.matches('a')).concat(links.slice(0, 2))) {
    if (!target.getClientRects().length) continue;
    target.scrollIntoView({ block: 'center', behavior: 'instant' });
    if (target.matches('a')) {
      for (let i = 0; i < 100 && !document.querySelector('.tip-pop'); i++) {
        if (i % 25 === 0) target.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }));
        await new Promise(done => setTimeout(done, 20));
      }
    }
    else target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    const pop = document.querySelector('.tip-pop');
    if (!pop) { problems.push(`no tip opens for ${term}`); continue; }
    const r = pop.getBoundingClientRect();
    if (r.left < 0 || r.right > innerWidth + 0.5 || r.top < 0 || r.bottom > innerHeight + 0.5) problems.push(`tip leaves the screen: ${term}`);
    if (pop.scrollHeight > pop.clientHeight + 1) problems.push(`tip does not fit: ${term}`);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  }
  return problems;
}

async function formulas() {
  await document.fonts.ready;
  const clean = node => node.textContent.replace(/[\u200b\s,.;]/g, '');
  const every = { tex: null, tips: [...new Set([...document.querySelectorAll('main .term[data-term]')].map(t => t.dataset.term))] };
  return [every, ...[...document.querySelectorAll('main .katex')].filter(k => !k.closest('.lab, figure, .k-reader-formula, .k-reader-steps, .k-formals, .k-formula-tip')).map(k => {
    const html = k.querySelector('.katex-html');
    const terms = [...html.querySelectorAll('.term')];
    const rest = clean(html).length - terms.reduce((n, t) => n + clean(t).length, 0);
    const fold = k.closest('details');
    return { tex: k.querySelector('annotation').textContent.replace(/\s+/g, ' ').trim(), tips: [...new Set(terms.map(t => t.dataset.term))], whole: terms.length > 0 && rest <= 0,
      where: [k.closest('section')?.querySelector('h2')?.textContent, fold?.querySelector('summary')?.textContent].filter(Boolean).join(' / ') };
  })];
}

async function connect(profile) {
  for (let attempt = 0; attempt < 200; attempt++) {
    try {
      const { webSocketDebuggerUrl } = await (await fetch(`http://127.0.0.1:${readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]}/json/version`)).json();
      const socket = new WebSocket(webSocketDebuggerUrl);
      await new Promise(done => { socket.onopen = done; });
      return socket;
    } catch {
      await new Promise(done => setTimeout(done, 100));
    }
  }
  throw new Error('Chrome did not start');
}

if (!CHROME) {
  console.log('Look NOT checked: set CHROME to the path of Chrome or Chromium.');
  process.exit(1);
}

const profile = mkdtempSync(join(tmpdir(), 'look-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--allow-file-access-from-files', '--hide-scrollbars', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', 'about:blank'], { stdio: 'ignore' });
const problems = [];
const notes = [];
const found = [];
const offered = new Set();
const marked = new Set();
try {
  const socket = await connect(profile);
  const waiting = new Map();
  const listeners = new Map();
  let id = 0;
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) waiting.get(message.id)(message.result ?? {});
    else listeners.get(message.sessionId)?.(message);
  };
  const send = (method, params = {}, sessionId) => new Promise(done => {
    waiting.set(++id, done);
    socket.send(JSON.stringify({ id, method, params, sessionId }));
  });

  async function check({ page, screen, theme }) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const where = `${page.replace(`${ROOT}/`, '')} (${screen}, ${theme})`;
    const loaded = new Promise(done => {
      listeners.set(sessionId, ({ method, params }) => {
        if (method === 'Page.loadEventFired') done();
        if (method === 'Runtime.exceptionThrown') problems.push(`${where}: script error: ${params.exceptionDetails.exception?.description?.split('\n')[0]}`);
        if (method === 'Runtime.consoleAPICalled' && params.type === 'error') problems.push(`${where}: console error: ${params.args.map(a => a.value ?? a.description).join(' ')}`);
        if (method === 'Log.entryAdded' && params.entry.level === 'error') problems.push(`${where}: ${params.entry.text} ${params.entry.url || ''}`);
      });
    });
    await send('Page.enable', {}, sessionId);
    await send('Runtime.enable', {}, sessionId);
    await send('Log.enable', {}, sessionId);
    await send('Emulation.setDeviceMetricsOverride', { width: SCREENS[screen], height: 900, deviceScaleFactor: 1, mobile: screen === 'phone' }, sessionId);
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: theme }, { name: 'prefers-reduced-motion', value: 'reduce' }] }, sessionId);
    await send('Page.navigate', { url: pathToFileURL(page).href }, sessionId);
    await loaded;
    if (listing) {
      const { result: list } = await send('Runtime.evaluate', { expression: `(${formulas})()`, awaitPromise: true, returnByValue: true }, sessionId);
      found.push(...list.value.map(f => ({ page: page.replace(`${ROOT}/`, ''), ...f })));
      listeners.delete(sessionId);
      return send('Target.closeTarget', { targetId });
    }
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression: `(${measure})(${screen === 'phone'})`, awaitPromise: true, returnByValue: true }, sessionId);
    if (exceptionDetails) problems.push(`${where}: the check itself failed: ${exceptionDetails.exception?.description?.split('\n')[0]}`);
    else {
      const said = [...new Set(result.value)];
      problems.push(...said.filter(p => !p.startsWith('note: ')).slice(0, 8).map(p => `${where}: ${p}`));
      if (screen === 'desktop') notes.push(...said.filter(p => p.startsWith('note: ')).map(p => `note: ${page.replace(`${ROOT}/`, '')}: ${p.slice(6)}`));
    }
    const symbols = await send('Runtime.evaluate', { returnByValue: true, expression: `[JSON.parse(document.getElementById('symbol-tips')?.textContent || '[]').map(s => s.name), [...document.querySelectorAll('.term-symbol')].map(e => e.dataset.term)]` }, sessionId);
    symbols.result?.value[0].forEach(name => offered.add(name));
    symbols.result?.value[1].forEach(name => marked.add(name));
    listeners.delete(sessionId);
    await send('Target.closeTarget', { targetId });
  }

  const queue = listing ? pages.map(page => ({ page, screen: 'desktop', theme: 'light' }))
    : pages.flatMap(page => Object.keys(SCREENS).flatMap(screen => THEMES.map(theme => ({ page, screen, theme }))));
  await Promise.all(Array.from({ length: TABS }, async () => {
    while (queue.length) await check(queue.shift());
  }));
  socket.close();
  if (!asked.length && !listing) problems.push(...[...offered].filter(name => !marked.has(name)).map(name => `terms.yml: ${name} matches nothing on any page`));
} finally {
  chrome.kill();
  await new Promise(done => { chrome.once('exit', done); setTimeout(done, 1500); });
  rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
}
if (listing) {
  await new Promise(done => process.stdout.write(JSON.stringify(found), done));
  process.exit(0);
}
if (notes.length) console.log(notes.sort().join('\n'));
console.log(problems.sort().join('\n') || `The look holds on ${pages.length} pages, at ${Object.values(SCREENS).join(' and ')} px, always light.`);
process.exit(problems.length ? 1 : 0);
