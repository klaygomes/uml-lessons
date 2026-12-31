# Lesson kit

Shared figure primitives and the page build for every lesson in this series. Nothing here is lesson-specific: a lesson brings its own figures, lab and shell, and the kit turns them into `3-page/3-page.html`.

```mermaid
flowchart LR
  P[1-prose.md] --> MO[moments.py] --> PR[prose.py] --> B[page.py]
  F[2-figures/figures.mjs] --> BF[build-figures.mjs] --> H[NAME.html + index.json] --> B
  S[3-page/shell.html, lab.html, lab.js] --> B
  B --> BL[blocks.py, terms.py] --> CH[chrome.py] --> M[math.mjs] --> OUT[3-page.html]
  SM[series.md] --> CH
  SM --> IX[index.py] --> HOME[index.html]
  IX --> SE[search.py] --> IDX[site/search-index.js]
  TY[terms.yml] --> BL
```

`prose.py` comes from the klay-learning-ladder skill and is never edited from here. `math.mjs` is the kit’s copy of the skill’s renderer.

## A new lesson, on one page

Work only inside your lesson's folder. Building it writes nothing outside, so several people can build at once.

```sh
python3 NN-slug/3-page/build.py
python3 _kit/read.py NN-slug
node _kit/check_look.mjs NN-slug
python3 _kit/check_terms.py NN-slug
```

The course home, search, credits and the other lessons' cards are the lead's last step: every build, then `python3 _kit/index.py`, then the three checks without a folder.

Voice and limits are in `docs/style.md`; read it first. Blocks go in `1-prose.md`, each closed by `:::` on its own line.

| Block | One line of syntax | Use it when |
|---|---|---|
| Guess | `::: guess`, question, `- label: reaction` (`+` on the right one), `---`, reveal | The reader can be wrong for a good reason before seeing the answer. `::: /guess` further down holds back the text between |
| Pencil | `::: pencil`, task, `:::: answer Check your answer`, `::::` | There is something to work out by hand or in Python |
| Think | `::: think` | A question worth a moment, with no answer yet |
| Talk | `::: talk`, paragraphs `**Name:** ...` | Two things get mixed up, or disagree |
| Questions | `::: questions`, `**The question?**` then the answer | A newcomer would really ask it |
| Recap | `::: recap`, a short list | Once, near the end |
| Cast | `::: romanesco`, `broccoli`, `cauliflower` | A reminder, what to check, what can wait. Each once at most |
| Fold | `::: fold Title` | A proof or derivation a first reading can skip |
| Steps | `::: steps`, each step ending in `Why: ...` | A proof, one move at a time |
| Formula with code | `::: formula`, `\[ \part{a}{...} \]`, a python fence with `<<a\|...>>`, a text fence, `- a: sentence` and `Here: ...` | Every display formula with more than about three pieces |

| In figures and labs | One line of syntax | Use it when |
|---|---|---|
| Figure step by step | `notes: ['...', ...]` on a figure in `figures.mjs`, one per `k.step` | The animation goes too fast to follow |
| Controls that wait | `data-after="name"` in `lab.html`, `const show = Kit.hold(root); show('name')` | A readout means nothing before the first move |
| Code that follows a control | `const code = Kit.code(pre, 'm = {m}'); code({ m })` | A control sets a value a program would contain |
| Prediction in a lab | `Kit.ask(el, { question, options, right, hints, explain })` | Before the reader touches the main control |
| Tips | `NN-slug/terms.yml`, see `docs/terms.instructions.md` | A word or a symbol your lesson introduces or changes |

Links are written `[text](target)`: `#anchor`, `https://...`, or a path such as `../../02-a-gentle-start/3-page/3-page.html` (from your lesson or from its `3-page` folder). A broken one fails the build.

`working`, `more` and `::: /guess` take whole blocks. A passage that starts inside a fold, statement, steps or other block and ends outside it stops the build and says where.

Found by itself, with nothing to write: statements (`**Theorem`, `**Definition` and so on), proofs (`*Proof` up to `\blacksquare`), program output (a bare fence after "It prints"), links for "lesson N", Run buttons on Python, previous and next.

## Files

| File | Job |
|---|---|
| `fig.mjs` | SVG primitives as pure functions returning strings. Runs in node (figures) and in the browser (labs that want SVG). |
| `fig.css` | Figure styles, the CSS-only motion classes and the wide/phone switch. Colours come only from the series `tokens.css`. |
| `page.css` | Page components shared by every lesson: prose blocks, tables, questions, meters, the locked working. |
| `page.js` | Page runtime: holds each animated figure at its first frame until it is on screen, plays it once, adds "Replay"; unlocks the working when a lab reports it is solved. Plays nothing under reduced motion. |
| `lab.js` | `window.Kit` for labs: prediction questions, meters, canvas stage, pen, 30 fps loop, WAV parser, 8,000 samples/s player, tone sizes from a block of samples. |
| `build-figures.mjs` | Writes `NAME.html` (wide) and `NAME.phone.html` (phone) per figure, each a standalone diagram that passes diagram-design's `self_check.py` and `verify-geometry.py`, plus `index.json` with captions. |
| `page.py` | Builds the page and runs the build checks. |
| `moments.py` | Turns the `:::` blocks of the lesson text into HTML. |
| `numbers.js` | Brazilian numbers in the labs and figures of Portuguese pages. See `docs/translation.md`. |
| `stamp.py` | Versions the style and script links. See "Fresh files". |
| `localize.py` | The Portuguese edition. See `docs/translation.md`. |
| `reader.py` | The `::: formula` block. |
| `math.mjs` | Renders the math with KaTeX from `LEARNING_LADDER_HOME`. |
| `blocks.py` | Finds statements, proofs and program output, and links mentions of earlier lessons. |
| `terms.py` | Marks term mentions from `terms.yml` and lists the symbol tips of a page. |
| `chrome.py` | Top bar, chapter list, banner, page contents, previous and next, and the closing credit to the book (chapter number from the lesson number). |
| `ui.json`, `words.py` | Every word the kit itself writes. Edit `ui.json`, then run `python3 _kit/words.py`, which copies the words into `site/site.js`, `site/python.js`, `page.js` and `lab.js`. |
| `course.py` | Reads the course plan, the lessons' titles (their `#` heading) and the terms; names the parts of the course. |
| `markup.py` | Small HTML token helpers. |
| `read.py` | Renders `1-prose.md` and `1-sheet.md` to readable pages. |
| `index.py` | Writes the course home, the credits page and the search index. The lead runs it last. |
| `credits.py` | The credits and license page. |
| `check_look.mjs` | Opens built pages in headless Chrome at 1280 and 390 px, with the system set to dark, and fails if a page stops being light. |
| `check_terms.py` | Terms without a tip, tips in the wrong place, broken links; lists mentions of later lessons as notes. |
| `demo/moments/` | A sample lesson with every block, a stepped figure and a small lab. |

## A lesson's folder

```
NN-slug/
  1-prose.md                 [[diagram:NAME]], [[lab]], [[lab-act2]] slots on their own lines
  2-figures/figures.mjs      export default k => [ { name, w, h, title, desc, caption, steps, body } ]
  3-page/shell.html          head, header, footer, <!--BODY--> and the directives below
  3-page/lab.html            one file per non-figure slot, named after the slot
  3-page/lab.js              the lab's own script
  3-page/build.py            three lines, below
```

```python
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "_kit"))
import page

ok = page.build(
    Path(__file__).resolve().parents[1],
    append={"what-the-booster-breaks": "systems"},
    working=[{"section": "your-turn", "from": "Multiply 0.5 by 4", "through": 'id="figure-fix"', "unlock": "act2"}],
)
sys.exit(0 if ok else 1)
```

`more=[{"section", "from", "through", "button"}]` folds the blocks of a section, from the one containing `from` through the one containing `through`, into a closed `<details>` whose summary is `button` (default "Show more"). Use it for a side derivation the main thread can skip; unlike `working`, it is always open to click. `still_text={moving: resting}` swaps a prose phrase such as "watch the figure build" for its still wording under reduced motion. `append` adds `3-page/NAME.html` at the end of a section, for a mini-lab that must come after the terms it uses. `working` locks the blocks of a section, from the one containing `from` through the one containing `through`, behind "Show the working" until a lab fires `document.dispatchEvent(new CustomEvent('k:solved', { detail: 'act2' }))`. Use it whenever the prose works out a lab question's answer above the lab, and list every block that gives the answer away, including ones after the lab. Several entries can share one `unlock` key. Optional keys: `button`, the locked button's label (default "Show the working (opens after the lab)"), and `opened`, the note shown once it unlocks (default "You have fixed it, so this part is open to read."); set both when a question, not a fix, opens the box.

Run `python3 3-page/build.py`. It rebuilds the figures, fills the slots, renders the math, copies `lesson.css` next to the page and prints any problem: an em dash, an unfilled slot or directive, a duplicate id, a script that does not parse, a slot with no file. Exit code 1 means a problem.

Shell directives: `<!--BODY-->` the prose, `<!--KIT:fig.css-->`, `<!--KIT:page.css-->`, `<!--KIT:lab.js-->`, `<!--KIT:page.js-->` kit files, `<!--FILE:lab.js-->` a file in `3-page/`, `<!--BASE64:call-8k.wav-->` a file as base64. The shell has no doctype; the build adds `<!doctype html>` and `<html lang="en">` so the page opens from disk.

## Blocks in the lesson text

The writer's syntax and when to use each block are in `docs/style.md`. An unknown, unclosed or empty block stops the build with the file and line.

| Block | Notes |
|---|---|
| `::: talk`, `questions`, `pencil`, `think`, `recap` | `:::: answer TITLE` belongs inside `pencil`. |
| `::: romanesco`, `broccoli`, `cauliflower` | The cast. |
| `::: guess` | A question, two to five options as `- label: reaction` with `+` instead of `-` on the right one (the label ends at the first `: `), then optionally a line with `---` and the reveal. A later `::: /guess` in the same section also holds back everything in between. Uses `Kit.ask`, so the shell needs `lab.js` and `page.js`. Without them (plain text, no JavaScript) and in print, all of it shows. |
| `::: fold Title` | A closed `<details>`. May hold anything, other blocks included, but no `##` heading and no other fold. Opens when a link or a search result points inside it, and prints open. |
| `::: formula` | A formula read step by step. See below. |
| `::: steps` | Numbered steps; each step ends with a `Why: ...` line. For proofs; may sit between `*Proof.*` and `\blacksquare`. |

### A formula read step by step

````
::: formula
\[ \part{risk}{L_S(h)} = \frac{1}{m} \part{count}{| ... \part{wrong}{h(x_i) \neq y_i} ... |} \]

```python
<<risk|L_S>> = <<count|len([... if <<wrong|h(x) != y>>])>> / len(S)
print(L_S)
```

```text
0.25
```

- wrong: One sentence about the piece.
  Here: the same step on the small example.
- all: The whole formula in plain words.
:::
````

- `\part{name}{...}` names a piece of the formula, `<<name|...>>` the code that does the same job. Both may nest, and one name may mark several places. `all` lights everything.
- A step the program has no line for is written `- name (no code): ...`.
- The build stops when a step or a code mark names a part the formula does not have, when a step has no code, when the program fails, or when its output differs from the `text` fence. It runs with `python3 -I`.
- Code is optional: leave out both fences.
- The program is shown whole, with only the current piece lit: a program that grows step by step starts in its middle, because the steps go from the inside of the formula out.
- Pointing at, tapping, or arrowing to a piece of the formula lights its partner and shows that step’s sentence in a bubble; the innermost piece under the pointer wins, found by where its ink is. `check_look.mjs` notes glyphs that no step speaks for.
- Pointing at or tapping a piece lights its partner. Without JavaScript, in print and in `1-prose.html` the steps are a plain list.
- A statement stays whole in its box, and a sentence that a formula interrupts stays whole: the button, steps, code and output come after. Several readers there are labelled “Read the first formula with me” and so on. A sentence goes on when the formula does not end with a full stop and the next paragraph starts in lower case, or the formula ends with a comma.
- The formula gets no symbol tips. `_kit/math.mjs` is the skill's renderer with KaTeX `trust` limited to `\htmlClass`.

`[text](#figure-NAME)` and `[text](https://...)` become links. Pointing at a figure link shows the figure.

Found without any mark in the text:

- A paragraph starting with `**Theorem`, `**Proposition`, `**Lemma`, `**Corollary`, `**Definition`, `**Claim` or `**Fact` is a statement. It takes the following formulas and lists until it ends a sentence.
- `*Proof` up to `\blacksquare` or `\square` is a proof.
- A bare or `text` fence is program output when the paragraph before it says it prints, and it does not look like pseudocode. Everything else stays on the dark code panel.
- "lesson N" for an earlier lesson links to it.

## Terms

See `docs/terms.instructions.md`. Words are marked at build time (`terms.py`); symbols and sequences of symbols in the browser (`site/site.js`), on the rendered formula.

## Tips on formulas

A display formula takes its whole tip from the `Tip:` and `Formal:` lines written after it (`formulas.py`; syntax in `docs/terms.instructions.md`). Anywhere on a formula that has a tip opens it, by pointer, touch or keyboard. On a marked piece you get that piece's tip; elsewhere, the whole formula's, or all its pieces'. Small pieces have an invisible target of 24 px.

## Figures

```js
export default k => [{
  name: 'clip', w: 720, h: 340, phone: { w: 360, h: 560 }, steps: 3,
  title: 'The booster clips the loud caller',
  desc: 'One sentence about the content, for the screen reader.',
  caption: 'One or two sentences under the figure on the page.',
  body: (k, L) => {
    const P = L.phone ? k.plot({ x: 44, y: 76, w: 296, h: 170, xs: [-0.5, 7.5], ys: [-2.25, 2.25] })
                      : k.plot({ x: 70, y: 70, w: 260, h: 210, xs: [-0.5, 7.5], ys: [-2.25, 2.25] });
    return [k.band(P, -1, 1), k.step(1, 'the quiet caller grows by 4', k.stems(P, pts))];
  },
}];
```

Then `node _kit/build-figures.mjs NN-slug/2-figures/figures.mjs [name]`.

`body(k, L)` runs once per layout. `L` is `{ W, H, phone, slug }`; pass `L.slug` to `arrow` and `legend` and use `url(#${L.slug}-hatch)` so ids never clash. Figures scale to the column: there is no minimum width. Give every figure a `phone` layout (360 wide): stack side-by-side panels, shorten labels, drop numbers that would touch. On the page the phone layout shows when the column is 600 px or narrower, so nothing scrolls sideways. A figure with no `phone` scales down as one picture; only do that when its smallest text stays readable at 360 px.

Primitives: `plot` (data to pixels), `axes`, `band`, `curve`, `stems`, `bars`, `gainCurve`, `wheel` (unit circle with a dot turning counter-clockwise `stepDeg` per sample), `vectors` (arrows tip to tail), `arrow` (orthogonal connector), `legend` (a horizontal or stacked key), `box`, `text`, `masked` (text on a paper plate), `check`, `cross`, `line`, `rect`, `circle`, `path`, `g`, `step`. Helpers: `fmt` (true minus sign), `hz`, `deg`, `cosd`, `sind`, `range`.

### Step by step instead of an animation

Give a figure `notes`, one short sentence per `k.step`:

```js
{ name: 'clip', steps: 3, notes: ['The quiet caller fits.', 'The loud one does not.', 'So it gets cut.'], ... }
```

The page shows Back and Next (arrow keys too) instead of playing the animation. Without JavaScript the finished picture and the numbered sentences show.

## Visual code

Every lesson uses the same marks for the same meaning, so a reader who learned them once can read every figure.

| Mark | Means | Never |
|---|---|---|
| ink, solid | the signal or the value as it is | |
| `-soft`, dashed | context: the input, a reference, what was asked for | the result |
| `-input` (blue) | what the reader controls in a lab, or a given starting value | decoration |
| `-accent` (amber) | the one result to notice: the cut sample, the new tone | more than two things per figure |
| `-ok` (green) | a solved state: the truth, the fixed result | a value that is merely large |
| hatching | made by the system, not in the input | a tone the caller said, headroom, a highlight |
| tinted row or panel | the answer among options | a control |
| tick and cross | a rule passes or fails | alone: always with a word or number |

- One number precision per figure family: 2 decimals, unless the prose quotes more (1.207, 0.854); then use the prose's precision for that family throughout the figure. Leave tiny bars unlabelled and say so in one line.
- A meter says its full scale (`0%` to `40%` under the bar) and says "past the bar" when the value is beyond it.
- A static figure never looks like a control: no slider tracks, handles or button-shaped boxes. Show a setting as a label and value.
- When the prose says a figure does something ("the curve fades"), the animation does exactly that.
- Series never differ by color alone: each gets its own marker shape and line style, and every figure still reads in grayscale.
- One meaning per mark across the lesson; say in a label or legend what dashed means. Amber marks the result to notice and wrong values; success is green, never amber.
- One precision per quantity across all figures and the page, matching the prose (a gain is 0.70 or 70% everywhere, not both).
- Labels never sit on lines; legends draw marks exactly as plotted; every axis states its unit and where it starts.
- At most about seven primary elements; split a figure that carries two ideas. Use the lesson's defined words, not synonyms.
- An animation's reduced-motion still shows the claim (faint copies, a curved arrow, before and after ghosts).
- Time-aligned rows at different sample rates line up in time (sample n above m = 2n).

## Questions in a lab

`Kit.ask(el, { question, options: [[value, label], ...], right, hints: { value: hint }, explain, onSolved, focusAfter })`

- A wrong answer stays on the same question, greys that option out, says "Not quite.", gives its hint, and moves focus to the next option.
- The right answer, or "Show me the answer", shows the answer with `explain` next to the question, disables the options, and moves focus to `focusAfter()` or the feedback line. Focus never falls to the page body.
- Act 2 never asks the learner to compute the fix. Its prediction is about an outcome (what the fix will cost, which caller moves, what you will hear), and the learner finds the fix by acting on the control, guided by feedback that names each wrong setting. Every "Try another" case has its answer well inside the control's range, never at an end, so the learner can overshoot both ways.
- No question's answer may appear in the page above it. If the prose works it out first, lock that part with `working`, or put the lab before it with `append`.

`Kit.meter(el, value, { max = 0.4, known = true })` fills a `.k-meter` bar and writes its number.

### Motion

Any element can take `anim: { k, d, len, ...vars }`: `k` is `in`, `fade` (from `o0`), `flash` (visible only while it plays), `move` (from `dx`, `dy`), `scale` (from `sx`, `sy`), `turn` (from `r0`, in `steps`) or `draw` (stroke a path). `d` and `len` count steps of `--k-step` (650 ms). The source is the final frame, so reduced motion, print and no-JS show the finished picture with no extra work. Wrap the semantic parts in `k.step(n, label, ...)`: at most 8 steps, 12 items, two per step, which the build enforces to match diagram-design's motion budget.

## Labs

### Code that follows a control

```js
const code = Kit.code(root.querySelector('[data-code]'), 'm = {m}\nH = "{h}"');
code({ m: 20, h: 'one feature' });
```

The element is any empty `<pre>`. The values that a control set are highlighted.

### Controls and readouts that wait

```html
<div data-after="guess">...</div>
```

```js
const show = Kit.hold(root);
show('guess');
```

`Kit.hold` hides every `[data-after]` under `root`. Without JavaScript they stay visible.

### Canvas and audio

```js
const stage = Kit.stage(canvas, s => { s.pen.line(pts, s.c.ink, 1.5); }, { height: w => (w < 560 ? 320 : 260) });
const audio = Kit.player({ rate: 8000, gain: 0.3, onChange: on => { play.textContent = on ? 'Stop' : 'Play'; } });
audio.play(() => samplesAt8k);
audio.refresh();
const voice = Kit.wav(window.LESSON_CALL);
const sizes = Kit.tones(block, 8000);
```

`stage` redraws on resize and theme change and reads colors from the tokens. `player` builds an `AudioBuffer` at the lesson's rate, so no node resamples the lesson's own arithmetic; it loops, and `refresh` restarts at the same offset. Starting any player stops every other player on the page. Start it only from a click. `Kit.loop(root, tick)` gives a 30 fps loop that stops off screen, when the tab is hidden and under reduced motion.

## Checks

```sh
python3 _kit/check_terms.py
node _kit/check_look.mjs
node _kit/check_look.mjs NN-slug/3-page/3-page.html
node _kit/check_python.mjs
node _kit/check_runner.mjs
node _kit/lab_states.mjs NN-slug
```

`lab_states.mjs` plays with every lab of one page (buttons, sliders, menus, Reset, Try another) and prints each message it saw, with the control settings and the last actions that led to it. Numbers are folded together. It samples, it doesn't prove: `--steps N` looks longer, and text drawn on a canvas isn't seen. It first answers each opening question, and stops an episode after `--seconds` (40). Every `h3` on a page has an id made from its words (a translated page takes the English ones), so links can point at it.

`check_python.mjs` runs every complete program of every lesson in Pyodide and in `python3` and compares what they print. `check_runner.mjs` serves the built demo and presses the buttons (a program that works, one that fails, one that never ends, a stub), then presses Run on every program of every lesson page. `node _kit/check_runner.mjs NN-slug` presses one lesson's. An unsolved exercise may stop with an error; a missing name in it is still reported. Set `SHOTS=prefix` to keep pictures.

`check_look.mjs` fails on sideways scrolling, blocks off the column, space between blocks that differs from the house distances (`docs/style.md`), overlapping or cut off text in figures, a tip that leaves the screen, and console errors.

## Running Python in the page

Every `python` block on a lesson page gets Run, Change it and Copy by itself. Nothing is written in the lesson, and nothing is downloaded before the first press. The plain-text pages get no buttons.

```mermaid
sequenceDiagram
  participant P as page (python.js)
  participant W as worker (python-worker.js)
  participant C as Cache Storage
  P->>W: code (first press creates the worker)
  W->>C: Python already here?
  C-->>W: no: fetch from site/pyodide/, check SHA-384, keep
  W-->>P: progress, running, output, error, checks
  P--xW: Stop ends the worker; the next run starts a new one
```

The interface is small, so labs and the formula reader can use it: `await Python.run(code, { onStatus })` resolves to `{ out, error: { line, last, full }, checks }`, or `{ stopped }` or `{ unavailable }`; `Python.stop()`; `Python.supported()`.

- Each run has fresh globals and a freshly seeded `random`.
- A program with a function whose body is `...` is a "build it yourself": the button says Check my work, and every `assert` reports on its own instead of stopping at the first.
- What the reader types stays in `localStorage`, per page and per original program. Reset forgets it.
- It needs a web server: opened as a file, the page says so and offers Copy.

### Where Python comes from

Pyodide is served from our own site, in `site/pyodide/VERSION/`.

| | jsDelivr | Our own site (chosen) |
|---|---|---|
| Download, first time | about 6.2 MB (Brotli) | about 6.3 MB (gzip, which GitHub Pages applies to `.wasm` too) |
| Caching | a year | GitHub Pages says ten minutes, so the worker keeps the files in Cache Storage |
| Privacy | a third party sees every reader who presses Run | no third party |
| Integrity | the module script Pyodide imports cannot be checked | same origin as the page; the big files are also checked against `manifest.json` |
| Cost | none | 13 MB of binaries in the repository per version |

To move to another version: copy `pyodide.mjs`, `pyodide.asm.mjs`, `pyodide.asm.wasm`, `python_stdlib.zip` and `pyodide-lock.json` from the npm package into a new folder, rewrite `manifest.json` (size and base64 SHA-384 of the last three), change `site/pyodide/version.json` and `VERSION` in `python-worker.js`, then run both checks below.

## Site files

| File | Job |
|---|---|
| `site/site.css` | Layout and components shared by all pages. Values come from `tokens.css`. |
| `site/site.js` | Chapter drawer, page contents, search, tips, previews, folds. |
| `site/search-index.js` | Written by `index.py`. Loaded the first time search opens, so it works from disk and on GitHub Pages. |
| `site/python.js`, `site/python-worker.js` | Run buttons, editor, and the worker that holds Python. |
| `site/pyodide/` | Python for the page. See above and `NOTICE`. |
| `site/fonts/`, `site/art/` | Fonts and the characters. See `NOTICE`. |

## Credits

`lab.js` adapts the canvas grammar of the iwrzwr visual archive's Sample Hold Ladder study (MIT); keep its notice, and credit the study in the page footer.

## Three things every page does for the reader

| What | Where | How it behaves |
|---|---|---|
| Punctuation stays with its formula | `math.mjs`, `.k-glue` in `site.css` | An inline formula and the mark, hyphenated word, or bracket touching it are wrapped in one box. A formula that does not fit in the rest of the line moves to the next with its mark; one wider than the column still breaks between its own pieces. (Chrome breaks between a formula and a comma whatever `white-space` says, hence the box.) |
| "I’m stuck, show me anyway" | `page.js`, words `stuck` and `stuck_sure` in both `ui.json` | Under every locked block (`k-working`), a quiet text button. The first press only asks again; the second opens the block. Escape or leaving the button forgets the first press. No timer and no count of tries, so a reader in a hurry is never made to wait. The lab stays usable. |
| The verdict comes into view | `page.js` | On screens up to 720 px, after a button in a lab is pressed: if every message that changed (`aria-live`, `role="status"`, `output`, `.readout`, `.k-feedback`) is below the screen, the page scrolls just far enough to show the first. With reduced motion it jumps instead of gliding. Desktop never scrolls. A lab gets this by putting its verdict in a live region. |

## The look

The frame, type, colors and spacing are those of the STM32 course, measured on its live pages; the numbers live in `tokens.css`, `lesson.css` and `site/site.css`. There is one theme, light: no `prefers-color-scheme` or `data-theme` rules anywhere, in pages, figures or labs.

## Fresh files

Hosts let browsers keep style and script files for hours. Every page links them as `file.css?v=fingerprint`, made from the content, so a changed file is fetched at once and an unchanged one changes no page. `build.py`, `index.py` and `read.py` stamp what they write; `python.js` carries its version on to its worker; the search index is fetched afresh every hour. After changing a shared file, stamp the pages nobody rebuilt:

```sh
python3 _kit/stamp.py          # every page, both languages
python3 _kit/stamp.py --check  # fails when a page is behind: run before publishing
```
