# Figure and lab book-check brief

Fill `{LESSONS}` (folders, e.g. `02-a-gentle-start 03-a-formal-learning-model`) before sending.

You audit lessons {LESSONS} of the course series in /Users/cleiton.loiola/personal/lessons/uml-shalev-shwartz against the book. You read and report; you edit nothing and run no git commands.

Source: the book PDF, `$HOME/Library/Mobile Documents/3L68KQB4HG~com~readdle~CommonDocuments/Documents/understanding-machine-learning-theory-algorithms.pdf`, read with `pdftotext -f FIRST -l LAST "<pdf>" -`. `book/map.md` gives each chapter's pages; each lesson's `1-sheet.md` names the sections it covers.

For each lesson, collect every piece of text a learner sees outside the prose:
- figure text in `2-figures/figures.mjs` and the captions in `2-figures/index.json`;
- lab text in `3-page/lab.html`, `3-page/lab-act2.html`, `3-page/lab.js` and any data or model script there (questions, options, hints, feedback, readouts, success panels).

From that text, list every claim about the subject the book covers: definitions, theorem statements and their conditions, constants in bounds, names of results, worked examples. Skip claims the lesson's `1-prose.md` already makes in the same words or meaning (the prose was checked against the book before). Skip numbers that come from the lesson's own story data.

Check each remaining claim against the PDF pages for that lesson and mark it:
- **correct**, with a short quote and the page;
- **not in the book**, with whether the lesson's own reasoning supports it;
- **wrong**, with the book's statement, the page, and the exact replacement text.

Find every way a figure or lab can disagree with the book, including conditions dropped from a theorem, a bound's constant or exponent changed, a name attached to the wrong result, and a definition narrowed or widened.

Report per lesson: the claims checked with their mark, then the list of wrong ones with file, line and exact replacement. Name temp files `bookcheck-<lesson>-<purpose>` inside your own scratchpad folder.
