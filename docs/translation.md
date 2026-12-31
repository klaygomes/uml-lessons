# The Brazilian Portuguese edition

One source for figures, labs, programs, and numbers. Words are written by hand in `pt/`; everything else there is generated. English lessons and their authors are not touched by any of it.

The voice is that of the STM32 course: `book-pt/STYLE.md` in that repository (in short: rewrite, don't translate; "você"; Brazilian terms; keep in English what engineers say in English).

```mermaid
flowchart LR
  EN[NN-slug: prose, figures, labs, numbers] --> L[_kit/localize.py]
  W[pt/NN-slug: 1-prose.md, terms.yml, strings.json] --> L
  U[pt/ui.json, pt/terms.yml, pt/leads.json] --> L
  L --> OUT[pt/NN-slug/3-page/3-page.html and 1-prose.html]
  L --> IDX[pt/index.html, credits, search]
```

## Translating a lesson

```sh
python3 _kit/localize.py --start NN-slug
```

Then, in `pt/NN-slug/`:

1. **`1-prose.md`**: translate in place. Keep the same headings, blocks, `[[slots]]`, formulas, `\part` names, step names and code. Comments in code may be translated; printed words stay. `Why:`, `Here:` and `:::` lines keep their English keywords (the page shows them in Portuguese), and so does the word after `:::`.
2. **`terms.yml`**: the Portuguese word is the entry's name, its forms go in `also`, and `tip` and `formal` are rewritten. `symbol:` and `tex:` entries keep those keys. A word in bold in the prose marks where it is defined, as in English.
3. **`strings.json`**: every string of the shell, the labs, the figures and `build.py`, as `"file|English": "Português"`. `null` means leave it as it is (code, a name). An empty string means not done yet. In `build.py`, `from` and `through` quote the Portuguese prose. `${0}` and the like stay.

```sh
python3 _kit/localize.py NN-slug
node _kit/check_look.mjs pt/NN-slug
node _kit/lab_states.mjs pt/NN-slug
python3 _kit/localize.py --index
```

A build stops on a missing or unused string, or when the prose no longer has the same skeleton as the English one. Portuguese is longer: figure text is the first thing to overflow. To give it room, change the figure so that both languages fit.

## When the English changes

```sh
python3 _kit/localize.py --check
```

It lists, for every translated lesson, strings that are new or gone, differences in the skeleton, and whether `1-prose.md` or `terms.yml` changed since the last stamp. Carry the change over, run `--strings NN-slug` to add new empty strings, and record the state with `--stamp NN-slug`.

## What is where

| File | Holds |
|---|---|
| `pt/ui.json` | Everything the kit writes: home, credits, frame, block labels, buttons, messages |
| `pt/terms.yml` | Terms of the whole course |
| `pt/leads.json` | `{"1": "question under the title in the lists"}` for translated lessons |
| `pt/NN-slug/source.json` | Which English text the translation was made from |

A lesson not yet translated appears in the Portuguese lists with "(em inglês)" and links to the English page. Sections and folds keep their English anchors, so links work in both editions. Once a Portuguese page exists, the English page gets the language switch and `hreflang` at its next build. The teacher's sheet is not translated.

Build generated sources are ignored by git. Commit `1-prose.md`, `terms.yml`, `strings.json`, `source.json`, and the built `3-page.html`, `lesson.css`, `tokens.css`, `1-prose.html`.
