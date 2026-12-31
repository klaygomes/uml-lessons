# A Brazilian Portuguese edition: proposal

No code yet. The aim: one source for figures, labs, programs, and numbers, so a fix lands in both languages, and words in one place per language. The English lesson is finished and checked first, then translated.

## Where text lives outside `1-prose.md`

| Place | Text | How much of it |
|---|---|---|
| `NN-slug/3-page/shell.html` | title, lead under it, footer lines, a few style labels | every lesson |
| `NN-slug/3-page/lab.html`, `lab-act2.html` | labels, instructions, button names | every lesson |
| `NN-slug/3-page/lab.js`, `lab-data.js` | questions, hints, feedback, readouts, text drawn on canvas | every lesson, the largest part |
| `NN-slug/3-page/build.py` | fold and lock button labels, locked notes | some |
| `NN-slug/2-figures/figures.mjs` | titles, descriptions, captions, notes, text inside the drawing | every lesson |
| `terms.yml`, `NN-slug/terms.yml` | word forms, tips, formal lines | per lesson |
| `series.md`, `_kit/course.py` | lesson leads and titles, part names | once |
| `_kit/ui.json` | everything the kit writes: home, credits, frame, block and tip labels, buttons, messages | once |
| `_kit/search.py` stop words, `check_terms.py` patterns | English grammar | once |
| Code inside `1-prose.md` | Python comments and printed words | some |

## How `pt/` gets built

```mermaid
flowchart LR
  EN[NN-slug: figures, labs, programs, numbers] --> L[localize.py]
  S[pt/NN-slug/strings.json: English text to Portuguese] --> L
  L --> G[pt/build/NN-slug: generated, not committed]
  P[pt/NN-slug/1-prose.md and terms.yml: written by hand] --> G
  UI[pt/ui.json: kit words] --> K[the same kit, with lang=pt-BR]
  G --> K --> OUT[pt/NN-slug/3-page.html]
```

It is the way of the STM32 course (`book/tools/localize.py` with `book-pt/strings/`):

1. **Prose and terms are translated as files.** `pt/NN-slug/1-prose.md` mirrors the English one, block for block. Its `terms.yml` carries the Portuguese forms of each word and new tips.
2. **Everything else is replaced, not copied.** `strings.json` maps each English string of a lesson's shell, labs, figures, and `build.py` to Portuguese. The tool writes the localized sources into a build folder and stops when an English string is no longer found, so a change in English can't slip through.
3. **The kit reads its own words from one table.** `_kit/ui.json` holds them for English. A `pt/ui.json` of the same shape is picked up through the `UI_JSON` variable by the Python side; the pages must then also hand its script sections to the browser as `window.UI`, which is the one step still to write.
4. **One site.** `pt/` shares `site/`, `katex/`, and Pyodide. Each page links to the same page in the other language. Search gets its own index.

## Rules for the translators

- English words that Brazilian engineers say stay in English; the list is agreed before the first lesson and kept in `docs/translation.md`.
- Numbers, formulas, code, and program output are not translated, so decimal points stay as in the programs.
- Printed words in a program stay as they are, so that output and checks match.

## Checks for the `pt/` build

- Same blocks, figures, formulas, and code fences as the English lesson, in the same order.
- Every English string in the generated folder that was not replaced is listed.
- `check_look.mjs` and `check_terms.py` run on `pt/` too. Portuguese is longer, so figure text is the first thing to overflow.

## To decide

- Whether translating waits for all 43 lessons or goes lesson by lesson.
- Who reviews the Portuguese: it is easy to translate a tip into a definition again.
