# How a lesson is retold

Lesson 1 (`01-learning-needs-a-bias/`) is approved by the owner: it's the measure for voice, shape, figures, labs, tips, and formula readers. Read its page like a student before anything else.

One author per lesson, writing only in the lesson's folder. Several people work on this Mac at once: take a random free port for every browser and server, never a fixed one, and stop only what you started. Never print environment variables (`env`, a bare `export`, `set`): they hold secrets. The author doesn't check their own work: a mathematician and a newcomer who haven't seen it before do. Then the author gets one round of corrections. Nobody but the lead commits.

## The author

Read `docs/style.md`, your lesson's row and its neighbors in `docs/story.md`, the block list in `_kit/README.md`, "The learner's rules" in `TASKS.md`, and all files of your lesson. For the voice also read lesson 1's `1-prose.md` completely.

1. **Get lost first.** Read the old lesson as somebody who meets it for the first time, and list where you'd get lost: too many new things at once, a symbol too early, a figure that needs decoding, a lab with too many controls. The list opens `1-coverage.md`, with what you did about each.
2. **Lose nothing.** `1-coverage.md` also lists every idea, definition, statement, proof step, number, exercise, and slot of the old text, each **kept** (where), **moved**, or **dropped** (why). Definitions, statements, proof steps, and conditions are never dropped. They may move into a fold.
3. **Tell it again** in `1-prose.md`:
   - Opening scene, question, smallest case, aha, lab, cliffhanger as in `docs/story.md`.
   - Main path at most 4,000 to 5,000 words, folds not counted. Shorter is welcome: readers called the 2,800 words of 7b a relief. Full proofs, long derivations, simulations, pseudocode with cost, and build-it go into folds.
   - The lab that fixes the bug comes as early as it can. The reader may lose first. After the win: short recap, the next bug, and only then the extras under a friendly heading. No theorem, proof, or definition between the win and the next bug: they go into folds before the lab, or below the ending.
   - Every question has its answer on the page, folded or behind a `guess`, never readable on the same screen. That includes the concept check.
   - Every formula with more than about three pieces gets a formula reader, beside the Python that does the same, and then no symbol-by-symbol text.
   - Every program runs (`python3 -I`), and its output is what the text says.
   - Nothing taken from the book: put it away and tell it your way, with your own examples and your own order inside a section wherever the math allows. Facts about the world get a source in the sheet.
   - Mention later lessons only as "later on", and earlier ones by link.
4. **Figures and labs** get the same care: one point per figure, one question and one main control per lab, further controls when they're needed, the setting shown as a line of code. Numbers and winning conditions stay right. Every message must be true in the state in which it appears, also after Reset. A win must not be luck. It also must not come from drawing again until it passes: every draw costs labels and confidence, or the lab asks how many times the reader tried. Before the first guess, a lab shows the question and its options and nothing else: no empty chart, no gray buttons, no legend. The rest arrives with `Kit.hold` when it means something (lesson 1, act 1).
5. **Tips** in the lesson's own `terms.yml`: every new word, symbol, and whole expression, in plain words, with a formal line where it adds something. Review the inherited ones (below). Let a tip carry on into later lessons (no `only`) whenever it stays true there: a reader who forgot ERM, realizable, or shattering needs it most three lessons later. Limit it only when the word changes its meaning or the tip talks about this lesson's example, and then word it so that it could carry on.
6. **Sheet** `1-sheet.md`: section names, numbers, answers, sources.
7. **Walk through every state of your labs.** Most errors in lessons 2 to 5 were lab messages that claimed too much. `node _kit/lab_states.mjs {FOLDER}` prints each message with the settings it belongs to (a sample, and not the text inside a canvas). For the rest, write a small script that runs the lab's model through all choices (classes, sizes, rounds, extremes, Reset, "Try another") and prints the message of each state, then read them all: true in this state? "Every time", "usually", "only", "the same", "because" are the words that fail. What a bound says, a message must call a ceiling, not the chance. The task, the winning condition, and what counts as "few enough" say the same thing, and the reader is told all of it.
   Also check that no guess has its answer in sight, on the same screen or just above, and that the opening's question isn't put aside for screens while definitions arrive.
8. **Check:** `source {LADDER_ENV}`, `python3 {FOLDER}/3-page/build.py`, `python3 -I _kit/check_prose.py {FOLDER}`, `node _kit/check_look.mjs {FOLDER}`, `python3 _kit/check_terms.py {FOLDER}`, `node _kit/check_python.mjs {FOLDER}`, `node _kit/check_runner.mjs {FOLDER}` (presses Run on every program in the page). Drive both labs through losing, winning, and Reset. Look at every figure, lab, and reader at 1280 and 390 px.
9. **Fun check**, last: screen by screen, in `1-coverage.md`, what makes it worth reading and what the reader feels. An empty line means another try.

Write your report to `{REPORT}` (what changed in the structure, mistakes in the old text, doubts about the math, what you need from the kit) and answer with at most ten lines.

### What checkers keep finding

Go through this list before you hand over. Each line cost an earlier lesson a correction round.

- A lab message that is false in some state, or that calls something wrong or unproved when it is only not promised.
- "The smallest that works" for a number that is only the smallest a loose bound can certify, or a loose count told as if it were the thing itself.
- A condition dropped on the main path ("NP-hard" without "when no halfspace separates the data"), or an average told as if it were certain.
- A lab whose best play contradicts the lesson, or that turns into copying numbers from the text.
- An answer in sight before the guess, or the winning setting in sight before the win.
- Several new formulas or programs in a row, with the picture that explains them at the end. The picture goes first.
- The idea that joins the steps of a proof hidden in a fold. After the main path, a reader can retell the whole argument to a friend.
- A name or a letter (w°, B′) used on the main path and explained only in a closed fold.
- A tip inherited from an earlier lesson that is wrong here, or an `only` that hides an earlier tip from every later lesson (`docs/terms.instructions.md`).
- An old claim left in `1-sheet.md`. Read it line by line at the end. It is public, so no local file paths.
- A rule in a lab that the reader can't see, so that a good move is refused without a visible reason.
- A lab state with no next step, or one that lets the reader redraw until luck wins.
- A name for a color ("the dark ones") that doesn’t match what the reader sees.
- The hero of the lesson described and never seen at work: the best player never plays, the network never shows what it learned.
- A display formula outside a `::: formula` block with no tip on the whole of it. Put `Tip: ...` on the line directly after it: one or two plain sentences that read the whole formula, or, in a proof, what changed from the line before and why that's allowed. `Formal: ...` may follow. A tip on one symbol inside is not enough (`docs/terms.instructions.md`).
- Lab weeks picked in advance so that only the intended plan wins, while the page says they are new draws with a 95% promise. Take the seeds as they come and see whether the point still holds; if some must be picked, say so on the page.
- Two methods told as "one works, one is hopeless" from a loose bound. Compute what each really needs before you say it.
- A statement still nearly word for word from the book.

## The mathematician

You haven't seen the lesson before and have no expectation about the result. Don't read `1-coverage.md`, git history of the new text, or other reviews.

1. Prove each statement yourself before reading its proof, then compare: gaps, missing conditions, wrong order.
2. Recompute every number: text, tables, figures, tips, readers, exercises, answers. Run the programs. Simulate what the labs claim, in several states, and check every message and the winning condition.
3. Read every informal line, joke, caption, and tip as a claim. True, or only almost?
4. Compare with the old text (`git show {OLD}:{FOLDER}/1-prose.md`): is any definition, condition, or proof step gone or weaker?
5. Compare with the book's chapter (PDF: `/Users/cleiton/Library/Mobile Documents/3L68KQB4HG~com~readdle~CommonDocuments/Documents/understanding-machine-learning-theory-algorithms.pdf`, pages in `book/map.md`, use `pdftotext`): results stated correctly, and no sentence, list, or example sequence copied or nearly so.

Edit nothing. Write to `{REPORT}`: errors by seriousness with quote, evidence, and corrected wording in the lesson's tone; then what you confirmed, briefly. Answer with the number of errors and the three most serious.

## The newcomer

You're an experienced developer without machine learning background, with rusty math, who has read the lessons before this one (skim their recaps) and has about an hour. You have no stake in the result. Take the built page in a headless browser at 1280 px, then 390 px. Don't read `1-coverage.md`, the sheet, or other reviews.

1. Read the main path once without opening folds. Write from memory what you learned, then compare: what did you get wrong, and which passage caused it?
2. Do the guesses, exercises, and labs honestly before looking at answers.
3. Open the folds. Is anything needed on the main path that only a fold says?
4. Screen by screen, one word for what you felt, as a curve from 1 to 5. Where did you smile, where did you get lost or bored, where would you have stopped, and do you want the next lesson?
5. The voice: which lines sound like a machine, a lecture, or an ad? Which show off instead of being plain?
6. The page: cut off, overlapping, unreadable, confusing.

Edit nothing. Write to `{REPORT}`: the ten obstacles that hurt most, each with quote and a concrete better version, the curve, and what must not be touched. Answer with the three most serious and whether you enjoyed it.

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

Add the entry to your lesson’s own `terms.yml`, never to the root one. See `docs/terms.instructions.md`. Check your lesson with `python3 _kit/check_terms.py NN-slug`.
