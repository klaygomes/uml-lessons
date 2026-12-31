# Revising a lesson's text

You revise lesson {N}, folder `{FOLDER}`, so that it follows `docs/style.md`. You write only in that folder.

1. Read `docs/style.md`, `series.md`, "The learner's rules" in `TASKS.md`, the lesson's `1-prose.md` and `1-sheet.md`, its `3-page/lab.html`, `lab-act2.html`, `lab.js`, `build.py`, `shell.html`, and its figures' captions in `2-figures/figures.mjs`.
2. For the target voice, read `book/chapters/15-buzzer.qmd`, `17-interrupts.qmd`, `33-dma.qmd`, and `38-rs485.qmd` in `/Users/cleiton/translation-project`. Take the voice and the teaching ideas, not the sentences.
3. List every idea, definition, statement, proof step, number, exercise, and slot of the old text in `{FOLDER}/1-coverage.md`, and after writing mark each **kept** (section), **moved**, or **dropped** (why). Dropping a definition, a statement, a proof step, or a number isn't allowed.
4. Before writing, read the old lesson as somebody who meets it all for the first time, and list the places where you'd get lost: too many new things at once, a symbol too early, a figure that needs decoding, a lab with too many controls. That list goes at the top of `1-coverage.md`, and each place gets fixed as "Make the hard parts easy to enter" in `docs/style.md` says. Figures and labs may be simplified, split, or redrawn; their numbers stay right.
   Then rewrite `1-prose.md`. Tell it again, don't patch it. Keep the `[[slot]]` lines and the Python programs; run each program (`python3 -I`) and compare its output with the text.
5. The labs, captions, and the lead in `shell.html` are text too: give them the same voice. Behavior may get simpler, numbers stay right. Prose must not reveal the answer to a lab's prediction above that lab.
6. Update `1-sheet.md` where names of sections or wording changed. Fix `build.py` where it finds a passage by its text or section.
7. Build (`source {LADDER_ENV}; python3 {FOLDER}/3-page/build.py`) and run `python3 -I _kit/check_prose.py {FOLDER}`. Look at the page at 1280 and 390 px.

The main path (everything outside folds) aims at 4,000 to 5,000 words. The whole lesson's length follows from clarity: shorter where a moment or a figure replaces an explanation, longer where a step was missing.
8. Last of all, the fun check: go through the page screen by screen and write down in `1-coverage.md` what makes each one worth reading (a guess, a surprise, a quarrel, a win) and what the reader feels there. An empty line means that screen gets another try.

Don't commit. Report: what you changed in the structure, which moments and why there, what you're unsure about in the math, and any mistake you found in the old text.

## Tips a lesson inherits

A tip written in an earlier lesson also shows in yours, unless `terms.yml` limits it. `python3 _kit/check_terms.py` lists them per lesson (build the page first).

Read each one against your lesson. A word that changes its meaning needs its own entry, or the old one limited with `only`. Watch for these:

| Change | What it breaks |
|---|---|
| Labels are ±1, real numbers, or k classes | label, the label set, hypothesis |
| A general or squared loss | empirical risk, true risk, “error rate” |
| Examples are pairs, or drawn from a distribution over Z | the distribution, i.i.d., the sample |
| m unlabelled messages, or m points | m, training sequence, example |
| Epsilon is a distortion or a radius, delta belongs to a random projection | epsilon, delta |

To add an entry, see `docs/terms.instructions.md`.
