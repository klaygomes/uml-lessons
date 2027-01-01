#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const flag = name => { const i = args.indexOf(name); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const engine = flag('--engine') || process.env.LADDER_MATH || 'katex';
const css = flag('--css');
const [input, output] = args;
if (!input || !output || input === output) {
  console.error('usage: math.mjs <page.src.html> <page.html> [--engine katex|temml] [--css <href to katex.min.css>]');
  process.exit(1);
}

const home = process.env.LEARNING_LADDER_HOME || join(homedir(), '.local/share/klay-learning-ladder');
const lib = createRequire(join(home, 'node', 'package.json'))(engine);
const options = engine === 'katex'
  ? displayMode => ({ displayMode, throwOnError: true, output: 'htmlAndMathml', strict: 'ignore', trust: context => context.command === '\\htmlClass' })
  : displayMode => ({ displayMode, throwOnError: true, annotate: true });

const words = process.env.UI_JSON ? JSON.parse(readFileSync(process.env.UI_JSON, 'utf8')) : null;
const UNIT = String.raw`(?!\d|\s*(?:em|ex|pt|mu|cm|mm|px)\b)`;
const ENTRY = String.raw`(?:[-−+]?\d+(?:\.\d+)?|\\[lc]?dots|\\cdot)`;
const LIST = new RegExp(String.raw`([(\[]|\\\{)(\s*${ENTRY}(?:,(?:\\[,;: ]|\s)*${ENTRY})+\s*)(?=(?:\\[a-zA-Z]+\s*)?[)\]]|\\\})`, 'g');
const BARE = new RegExp(String.raw`${ENTRY}(?:,(?:\\[,;: ]|\s)+${ENTRY})+`, 'g');
const apart = (all, open, list) => (list.includes('.') ? open + list.replace(/,/g, ';') : all);
const numbers = words?.kit.decimal === ','
  ? tex => tex.replace(LIST, apart).replace(BARE, list => apart(list, '', list)).replace(/(\d)\{,\}(?=\d{3})/g, '$1\u0001').replace(new RegExp(String.raw`(\d)\.(\d+)${UNIT}`, 'g'), '$1{,}$2').replaceAll('\u0001', '{.}')
  : tex => tex;

let count = 0, failed = 0;
const SPECIAL = { script: { B: 'ℬ', E: 'ℰ', F: 'ℱ', H: 'ℋ', I: 'ℐ', L: 'ℒ', M: 'ℳ', R: 'ℛ' }, 'double-struck': { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ', 1: '𝟙' } };
const BASE = { script: { A: 0x1D49C }, 'double-struck': { A: 0x1D538, 0: 0x1D7D8 }, bold: { A: 0x1D400, a: 0x1D41A, 0: 0x1D7CE } };
const letter = (variant, c) => {
  const special = SPECIAL[variant]?.[c];
  if (special) return special;
  const from = /[0-9]/.test(c) ? '0' : /[a-z]/.test(c) ? 'a' : 'A';
  const start = BASE[variant]?.[from];
  return start === undefined || !/[A-Za-z0-9]/.test(c) ? c : String.fromCodePoint(start + c.codePointAt(0) - from.codePointAt(0));
};
const plain = math => math.replace(/<(mi|mn) mathvariant="(script|double-struck|bold)">([^<]*)<\/\1>/g,
  (_, tag, variant, text) => `<${tag} mathvariant="normal">${[...text].map(c => letter(variant, c)).join('')}</${tag}>`);
const render = (tex, displayMode, output) => {
  count++;
  try { return lib.renderToString(numbers(tex), { ...options(displayMode), ...(output && engine === 'katex' && { output }) }); }
  catch (err) { failed++; console.error(`math error in "${tex.slice(0, 60)}": ${err.message}`); return tex; }
};

const INLINE = /([(\[“‘"]*)\\\(([\s\S]+?)\\\)((?:-<span\b[^<>]*>[^<]*<\/span>|-[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*|[’'](?:s|th)\b)?[.,;:!?)\]”’"…%]*)/gu;

const convert = text => text
  .replace(/<!--formals-->[\s\S]*?<!--\/formals-->/g, block => block.replace(/\\\(([\s\S]+?)\\\)/g, (_, tex) => plain(render(tex.trim(), false, 'mathml'))))
  .replace(/\\\[([\s\S]+?)\\\]/g, (_, tex) => render(tex.trim(), true))
  .replace(INLINE, (_, before, tex, after) => (before || after
    ? `<span class="k-glue">${before}${render(tex.trim(), false)}${after}</span>`
    : render(tex.trim(), false)));

const sameNumbers = script => words?.kit.decimal !== ',' ? script : script.replace(/^(<script type="application\/json" id="symbol-tips">)([\s\S]*)(<\/script>)$/,
  (_, open, data, close) => open + JSON.stringify(JSON.parse(data).map(s => (s.tex ? { ...s, tex: numbers(s.tex) } : s))).replaceAll('<', '\\u003c') + close);

let html = readFileSync(input, 'utf8')
  .split(/(<(script|style)\b[\s\S]*?<\/\2>)/i)
  .map((part, i) => (i % 3 === 0 ? convert(part) : i % 3 === 1 ? sameNumbers(part) : ''))
  .join('');

if (engine === 'katex' && css && !html.includes(css)) {
  const link = `<link rel="stylesheet" href="${css}">\n`;
  html = /<style\b/i.test(html) ? html.replace(/<style\b/i, m => link + m) : link + html;
}

writeFileSync(output, html);
console.log(`${count} formulas, ${failed} failed (${engine}) -> ${output}`);
process.exit(failed ? 2 : 0);
