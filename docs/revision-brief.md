# Revising a lesson's text

You revise lesson {N}, folder `{FOLDER}`, so that it follows `docs/style.md`. You write only in that folder.

1. Read `docs/style.md`, `series.md`, "The learner's rules" in `TASKS.md`, the lesson's `1-prose.md` and `1-sheet.md`, its `3-page/lab.html`, `lab-act2.html`, `lab.js`, `build.py`, `shell.html`, and its figures' captions in `2-figures/figures.mjs`.
2. For the target voice, read `book/chapters/15-buzzer.qmd`, `17-interrupts.qmd`, `33-dma.qmd`, and `38-rs485.qmd` in `/Users/cleiton/translation-project`. Take the voice and the teaching ideas, not the sentences.
3. List every idea, definition, statement, proof step, number, exercise, and slot of the old text in `{FOLDER}/1-coverage.md`, and after writing mark each **kept** (section), **moved**, or **dropped** (why). Dropping a definition, a statement, a proof step, or a number isn't allowed.
4. Rewrite `1-prose.md`. Tell it again, don't patch it. Keep the `[[slot]]` lines and the Python programs; run each program (`python3 -I`) and compare its output with the text.
5. The labs, captions, and the lead in `shell.html` are text too: give them the same voice. Change words, never behavior or numbers. Prose must not reveal the answer to a lab's prediction above that lab.
6. Update `1-sheet.md` where names of sections or wording changed. Fix `build.py` where it finds a passage by its text or section.
7. Build (`source {LADDER_ENV}; python3 {FOLDER}/3-page/build.py`) and run `python3 -I _kit/check_prose.py {FOLDER}`. Look at the page at 1280 and 390 px.

The length may shrink where a moment replaces an explanation, and must not grow by more than a tenth.
Don't commit. Report: what you changed in the structure, which moments and why there, what you're unsure about in the math, and any mistake you found in the old text.
