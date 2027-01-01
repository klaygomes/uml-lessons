# Tasks

Where the course build stands, so work can resume in a new session on any day. Built with the `klay-learning-ladder` skill. Pages ship as files in this repo; never publish them as Artifacts. No videos in this series.

To resume: read **Session handoff** near the end first (every skill, tool, reference and rule the user gave), then continue from the first unticked box under **Status**. Work skipped on purpose (gates, reviews, judges) is collected under **Deferred (do later)** near the end: check it every session. Read `series.md` first (world, glossary, next bug) and update it last.

## Revision in the style of the STM32 course (since 2026-12-31, branch `course-style`)

Rules: `docs/style.md`. Story of the whole series: `docs/story.md`. How one lesson is made: `docs/revision-brief.md`.

Decided by the owner on 2026-12-31: lesson 1 is approved, do all the others the same way; then translate the course to Brazilian Portuguese; the page frame of the STM32 course (real titles on the previous and next cards, purple footer with a credits page); the credit line for the book stays; the license MITNC-1.1 stays, selling included. The owner sees lessons 2 to 5 as soon as they're done, but the work doesn't wait for that. Publish as you go (owner, 2026-12-31): every finished lesson goes to `main`, which is the live site.

- [x] Shared look, moments, folds, tips with a formal line, formula reader, Python in the page, search, start page
- [x] License, credit line
- [x] Lesson 1
- [x] Page frame and credits page; terms in a file per lesson
- [x] `docs/story.md`
- [x] Lessons 2 to 5 (2026-12-31)
- [x] Lessons 6a to 10b (2026-12-31)
- [x] Lessons 11 to 15b (2026-12-31)
- [x] Lessons 16 to 20 (2027-01-01)
- [x] Lessons 21a to 25 (2026-12-31)
- [x] Lessons 26 to 31 (2027-01-01)
- [x] Portuguese edition, all 43 lessons (rules for the language: `docs/translation.md`, and the STM32 course’s `book-pt/STYLE.md`)

## To do next (in order)

Last updated 2026-11-27. Tick here and in **Status** as each lands; commit and push after every step (user: "commit and push as you go").

- [x] Split lesson 23: done 2026-11-21 (23a, 23b)
- [x] Split lesson 24 the same way (done 2026-11-21: 24a, 24b)
- [x] Repoint "lesson N" references in every prose and sheet to the right half for the split lessons 6, 7, 9, 10, 12, 13, 14, 15, 17, 21, 23, 24 (done 2026-11-21: 566 references changed by two agents, reviewed by the lead; provenance notes like "split from lesson N" kept)
- [x] Book check and sheet resync (`docs/bookcheck-brief.md`) for unsplit lessons: done 2, 3, 4, 5, 8, 11, 16, 18, 19, 20, 22, 25, 26, 27, 28, 29, 30, 31 (2026-11-21)
- [x] Book check and sheet resync for every split half: 6a, 6b, 7a, 7b, 9a, 9b, 10a, 10b, 12a, 12b, 13a, 13b, 14a, 14b, 15a, 15b, 17a, 17b, 21a, 21b, 23a, 23b, 24a, 24b (all done 2026-11-21)
- [x] Decide where chapter 7 exercises 1 and 2 go: both set in 7b, with hints and two book notes (exercise 2 needs positive weights; exercise 1's factor 2 is loose) (2026-11-27)
- [ ] After each edit: `python3 -I _kit/read.py <folder>` then `python3 -I _kit/index.py`, commit, push
- [ ] Figures (diagram-design) and labs (named iwrzwr studies) lesson by lesson from lesson 2: `2-figures/`, `3-page/`, `build.py`, `fit.mjs`, impeccable pass
- [x] Commit the `klay-learning-ladder` skill changes in ~/dotfiles: done 2026-11-21 as dd6d3e4 (KaTeX `math.mjs`, `shot.mjs`, `prose.py` fixes, phases and rules in SKILL.md, series template synced with the kit)
- [ ] Waiting on the user: review of the prose (live index), lesson 1 concept-check answers

### Status 2026-11-28, end of day: every lesson has figures and a page

Steps 1, 2, 4 and 5 are done for all 31 lessons (lesson 1 also has steps 6 to 8), every page linked from the index, every builder report rechecked by the lead and committed. The PDF audit of figures and labs for lessons 2 to 10a is done; lessons 10b to 31 were built under the book-claim rule.

Still to do, in order: step 3 (the user's prose review) for lessons 3 to 31; step 6 (learner judge, ask first: CPU); step 7 (verification) and step 8 (delivery: `series.md` rows, glossary, next bug) for lessons 2 onward; steps 9 and 10 (concept check in chat, then problems) for every lesson, lesson 1 first; the series decisions and open lab questions below.

### Earlier status (kept for the record)

### Status 2026-11-28 (paused: the org's monthly spend limit was hit; resets 7am Europe/Stockholm)

Done through the page (figures and page, rechecked by the lead, pushed): lessons 1 to 17a. Figures done: 17b, 18. PDF audit of figures and labs for lessons 2 to 10a: done.

Stopped mid-work by the limit (uncommitted, resume each by messaging its builder, or restart from the brief):
- [x] Lesson 17b page (resumed and finished 2026-11-28)
- [x] Lesson 18 page (resumed and finished 2026-11-28)
- [x] Lesson 19 figures (resumed and finished 2026-11-28)

Then continue: lesson 19 page, lessons 20 to 31 figures and pages, and the open items below.

### What is missing (2026-11-27, after the user stopped the builders)

Done through the page (steps 1, 2, 4, 5): lessons 1 to 9b. Lessons 10a and 10b have figures. Lesson 1 also has steps 6 to 8.

Unfinished work committed as work in progress (`dc2f7af`), resume first:
- [ ] Lesson 10a page: resume from `docs/page-brief.md`; the builder had written `shell.html`, `lab-act2.html` and `build.py` and was writing `lab.html`. Giveaways to handle: act 1's 0.2 at prose lines 417, 441, 445
- [ ] Lesson 10b page: resume from `docs/page-brief.md`; `3-page/run.py` holds the new seeded boosting run. Then report its full replacement table and lowest-certified T and window, and the lead updates the prose table (lines ~219 to 232), the sheet and the `tradeoff` figure to that one run, since the original seed-7 scripts are gone
- [ ] Lesson 11 figures: all nine built (`winner`, `srm`, `holdout`, `union`, `selection-curve`, `kfold`, `split`, `decomposition`, `learning-curves`) but not rendered or checked: run `self_check.py`, `verify-geometry.py`, `verify-motion.py`, light and dark renders, the PDF rule, then the lead's recheck and sheet notes

Not started:
- [x] PDF audit of figures and labs for lessons 2 to 10a. Done 2 to 5 (2026-11-28): no wrong theorem, constant or name; fixed by the lead, who checked p. 36 directly: the memorizer says tasty only at tasted papayas that were tasty (lesson 2 overfit caption), ERM “may return” the memorizer (lesson 2 lab), the union-bound sum is an upper bound (lesson 2 lab), “more examples do not close it” instead of “no learner closes it” (lesson 3 ladder; learners outside the class can), Chebyshev covers a variance and Hoeffding a range (lesson 4 concentration), the union sum “can never be smaller” (lesson 4 union). Lesson 5: nothing wrong. Done 6a to 7b (2026-11-28): no book result stated wrongly (6b's lab uses the corrected 4 + 2√log τ form the prose and sheet already record). Fixed: 6a lab's six-dot rectangles message (false for some placements; now states VC dimension 4). 7a act 2 priced each size cap's best list at the cap, not at the list's own size as the book's SRM rule and the prose do; its page builder changed the lab to the book's rule (seed 7 outcomes unchanged; committed by the lead after the builder's commit was denied). Done 8 to 10a (2026-11-28): 9a and 9b clean. Fixed: lesson 8 flipped-label message (the book never says the output stops being an ERM; now “no longer guaranteed to be an ERM”, and it no longer prints empty lists), lesson 8 bound labels (≤ and ≈, as the book's class sizes are bounds); lesson 10a weak figure (strong learning also holds with probability 1 − δ, Definition p. 131; rendered wide and phone by the lead). Audit of lessons 2 to 10a complete (`docs/figure-lab-bookcheck-brief.md`, a few lessons per agent, load permitting); the lead applies the wrong-marked fixes
- [ ] Figures and pages for lessons 11 (page), 12a to 31: `docs/figures-brief.md` then `docs/page-brief.md` per lesson
- [ ] Step 3, the user's prose review, for lessons 3 to 31 (lesson 2 approved 2026-11-27; the user said "just keep working", so figures and pages went ahead)
- [ ] Step 6, learner judge, for lessons 2 onward: CPU heavy, ask the user first
- [ ] Step 7, verification (prose, figures and page tell one mental model), for lessons 2 onward
- [ ] Step 8, delivery, for lessons 2 onward: `series.md` lesson rows, glossary terms, next bug (only lesson 1 has a row)
- [ ] Steps 9 and 10 for every lesson: the learner answers the concept check in chat, then the end-of-chapter problems; lesson 1 first

Series decisions waiting on the user:
- [ ] Figure sizing (600 wide and 320 phone in lessons 3 onward, 720 and 360 in lessons 1 and 2) and lesson 1's inline `font-size` px
- [ ] A stroke-width token such as `--line-chart` for the raw stroke widths in `fig.css` and figures
- [ ] What hatching means: the kit README says "made by the system", lessons 3, 6b, 10a use it for error or disagreement, 10b uses its own lined pattern
- [ ] Move the tokenised `.katex` line-height override from each lesson's shell into `_kit/page.css`
- [ ] Builder git permissions: the permission system denied the lesson 8 builder's commit; allow `git commit` and `git push` for builders, or keep the lead committing

- [ ] Kit: the `check` mark in `_kit/fig.mjs` is drawn in `--input`, which is reserved for learner control; lessons 8 and 16 drew their own ink tick. Fix it in the kit for every lesson
- [ ] Lesson 18: the sheet lists a `thresholds` figure (hours 0 to 24) with no `[[diagram:thresholds]]` slot in the prose; decide whether the prose needs the slot or the sheet should drop it
- [ ] iwrzwr study collisions: lesson 14a's page uses Pursuit Orbit and Error Escrow, which the 24b and 24a sheets also plan; pick other studies for 24a and 24b when their pages are built

Open lab questions for a learner judge:
- [ ] Lesson 2 act 2: the class can be found by trying all four at 300 labels
- [ ] Lesson 6a act 2: the certificate panel shows 148, so only the class choice is earned
- [ ] Lesson 7a act 2: on week 1 the π preset at 1,000 labels passes
- [ ] Lesson 7b: act 1 at 300 labels shows 0.2701, act 2's answer
- [ ] Lesson 9a act 2: the live margin readout allows hill climbing
- [ ] Lesson 9b: act 2 practises the same expansion as concept check 1

## Source rule

Every claim about the book comes from the PDF, never from memory: `~/Library/Mobile Documents/3L68KQB4HG~com~readdle~CommonDocuments/Documents/understanding-machine-learning-theory-algorithms.pdf`. `book/map.md` gives each chapter's PDF pages, sections and exercises; `book/notation.md` gives the notation. Extract a range with `pdftotext -f FIRST -l LAST "<pdf>" -`. For each lesson, spawn parallel agents that each read one section range of the PDF and check the prose against it (step 2 below).

## Visual tools

All cloned locally under `~/.local/share/klay-learning-ladder/` (2026-11-20). Pick the tool by what the idea needs, and brief every figure or page builder with this table.

| Tool | Local path | Commit | Use it for |
|---|---|---|---|
| diagram-design | `diagram-design/` (skill in `skills/diagram-design/`) | 0cf73c3 | rule and relationship figures: charts, flows, geometric pictures, proof sketches (the default) |
| impeccable | `impeccable/` (skill in `skill/`, detector `skill/scripts/impeccable detect --json --scope type <page>`, then `--scope layout`) | b49177d | layout and typography passes on every page: Read mode, refinement of the series world (fonts and palette are committed); run the detector before and after |
| stack-diagram | `stack-diagram/` (skill in `skills/stack-diagram/SKILL.md`) | 5889b8e | system and pipeline pictures: the mail filter's architecture (users label, training sequence, learner, hypothesis, inbox), SGD and boosting loops drawn as systems, online learning as a service. Swap its JetBrains Mono for Geist Mono and its colors for `lesson.css` tokens. |
| iwrzwr visual archive | `iwrzwr-visual-archive/` | 794af32 | canvas drawing in labs (the kit's `lab.js` already adapts its Sample Hold Ladder study; MIT notice kept) |
| three.js | `threejs/` (sparse: `build`, `src`, `examples/jsm`, `manual`, `docs`) | 0245b6d | 3D only where the idea is 3D: halfspaces and margins in \(\mathbb R^3\) (ch. 9, 15), loss surfaces and gradient paths (ch. 12, 14), PCA projections (ch. 23), kernel feature maps lifting data (ch. 16). Load from a CDN with an exact version on the page; the clone is for reading examples and docs. |
| img2threejs | `img2threejs/` | 3e7099e | a physical object the learner must see in 3D (rare) |

## The learner's rules (from the syllabus prompt)

- Learner: experienced software engineer, learning ML theory from the ground up.
- Define every concept before using it. Full definitions, lemmas, theorems and step-by-step proofs, citing Appendices A, B and C where a step needs them.
- Connect each idea to an algorithm and its time and space cost.
- Notation of the book's Section 1.6: \(\mathcal X, \mathcal Y, \mathcal H\), \(S = (z_1, \dots, z_m) \sim \mathcal D^m\), \(\ell: \mathcal H \times Z \to \mathbb R_+\), \(L_{\mathcal D}(h)\), \(L_S(h)\), \(\|x\|\), \(O, \Theta, \tilde O\).
- Writing: clear and natural, a teacher talking. No robotic short-sentence style, no limited vocabulary. Easy to read, exact on concepts.
- Read every formula aloud for a learner meeting it for the first time (user, 2026-11-20: "everytime you show complex math, you have to explain as i'm learning it"). After each display formula, and any dense inline one: name every symbol and piece of notation in words (sets and set-builder braces, the colon as "such that", \(|\cdot|\), \([m]\), \(\sim\), \(\mathbb P\), \(\mathbb E\), subscripts, sums, sup, argmin, and so on), read it from the inside out, give the whole formula as one plain sentence in bold, work one tiny number from the story through it, and add a Python snippet that mirrors the formula term by term with its real output. A symbol explained in an earlier lesson still gets a one-line reminder the first time it appears in each lesson. Model: lesson 1, "The formal statements", the empirical and true risk.
- Concept before symbol (the klay-learning-ladder rule "every term defined before use", "show every idea working before you name it"): introduce each idea in words with a small number from the story before its formula appears, and never use a term, symbol or result, even inline, before it has been explained. The walkthrough after a formula reads the notation; it does not replace explaining the idea first.
- Make every class playful (user, 2026-11-20: "dont forget using the iwrzwr visual archive for lab drawing code and diagram-design to make classes playful"): every new concept gets a diagram-design figure (animated when the idea is a process, still under reduced motion), and every lab's drawing code adapts a named study from the iwrzwr visual archive (the sheet names the study, the code keeps its MIT notice). The learner should poke, drag and watch things move, not read static boxes.
- Never advance to the next unit until the learner has answered the concept check and confirmed mastery.

## How each lesson is made

Every lesson runs the same loop. Each lesson under **Status** has one checkbox per step; tick it, with the date, as soon as the step is done.

```mermaid
flowchart TD
  P[1. Prose + sheet] --> RV[1b. Clean-context reviewer: judge, then improve]
  RV --> G1[2. Read-aloud pass + fresh-reader judge]
  G1 --> R1{3. User reviews prose}
  R1 -->|changes| P
  R1 -->|ok| F[4. Figures: 2-figures/figures.mjs]
  F --> PG[5. Page: 3-page/ shell, lab, build.py]
  PG --> J[6. Learner judge until ready]
  J --> V[7. Cross-check prose, figures, page]
  V --> D[8. Deliver: series.md, index.html]
  D --> CC{9. Learner answers concept check in chat}
  CC -->|gaps| CC
  CC -->|mastery| X[10. End-of-chapter problems, hints only]
  X --> N[Next lesson]
```

1. **Prose and sheet.** `1-prose.md` follows the five-step loop: the problem and motivation (opened as a bug in the mail room), formal definitions and proofs, the algorithm with pseudocode, complexity and a build-it challenge, a concept check of 2 or 3 questions. `1-sheet.md` holds terms, numbers, the lab spec and the concept-check answers. Every number is computed by a script, never guessed.
1b. **Clean-context reviewer** (user, 2026-11-20: "include a reviewer with clean context to judge and improve"). A fresh agent with only `docs/reviewer-brief.md` reads the prose as the learner, lists every term or symbol used before it is explained, every formula without a walkthrough, every proof gap and every wrong number, then fixes them in `1-prose.md`. Runs after the writer and the formula-walkthrough pass, before the user's review. The lead reruns `_kit/check_prose.py` before ticking.
2. **Gates.** Book check: parallel agents, one per section range of the PDF, mark every claim correct, not in the book, or wrong; `agent-voice speak` read-aloud pass per section; a fresh-reader subagent with no context; grep the key words for synonyms; grep for em dashes.
3. **Review stop.** Show the user the prose and the sheet. Nothing else gets built before this.
4. **Figures.** One per new concept, through diagram-design (never hand-drawn SVG), animated when the idea is a process, colors from `lesson.css`. `node _kit/build-figures.mjs NN-slug/2-figures/figures.mjs`, then `self_check.py` and `verify-geometry.py`; render once per theme.
5. **Page.** Lab drawing code adapted from a named iwrzwr visual archive study (list them in `~/.local/share/klay-learning-ladder/iwrzwr-visual-archive/`, pick the one whose motion matches the idea, keep the MIT notice); `3-page/` shell, `lab.html`, `lab-act2.html`, `lab.js`, `build.py`; `python3 3-page/build.py` exits 0.
6. **Learner judge.** A fresh agent walks the page in its own Chrome; fix and judge again until "ready".
7. **Verification.** Prose, figures and page teach one mental model; fix each mismatch at the earliest rung that has it.
8. **Delivery.** Mark the row in `series.md`, add glossary terms and the next bug, run `python3 _kit/index.py`.
9. **Concept check.** The learner answers in chat; critique rigorously; repeat until mastery is confirmed.
10. **End-of-chapter problems.** Pick 2 or 3 of the book's exercises (standard and starred once ready). Hints only, never the solution.

## Status

Tick a box the moment its step is done, and add the date. The first unticked box in the file is where work resumes.

### 0. Series setup

- [x] folder, `_kit/` (copied from dsp-oppenheim, video parts removed), `lesson.css`, README, NOTICE, `.gitignore`, `series.md`, `TASKS.md`, git init (2026-11-20)
- [x] `book/notation.md`: the book's notation with page numbers (2026-11-20)
- [x] `book/map.md`: page, section and exercise map of all 31 chapters; PDF page equals printed page throughout; 122 exercises (2026-11-20)
- [ ] first commit (when the user asks)
- [x] index lists all 31 lessons with status (user asked, 2026-11-20): titles from the series.md "Course plan" table, status and n/10 steps read from this file's boxes; rerun `python3 -I _kit/index.py` after every tick (2026-11-20)
- [x] (2026-11-20, uncommitted in ~/dotfiles) update the `klay-learning-ladder` skill with this session's findings (user asked, 2026-11-20): source from the PDF with parallel agents, TASKS.md with tick boxes, design tokens, impeccable passes, fonts and palette, layout rules, lab guarantee rule

### 1. Ch. 1, §1.1 to 1.4: what learning is, inductive bias, when ML is needed, kinds of learning, related fields

Folder: `01-learning-needs-a-bias/`

- [x] 1 prose and sheet (2026-11-20)
- [x] 2 gates (2026-11-20)
  - [x] fresh reader: random-pick learner, Proposition 2 independence spelled out, failure modes named, overclaims softened
  - [x] book check, three PDF agents (§1.1; §1.2 to 1.4; notation and §1.5 to 1.6): five sections rewritten to the book
  - [x] read-aloud pass (`read-aloud.log`): long sentences split
  - [x] key-word and em-dash greps clean
- [x] 3 review stop: user said go ahead; kept as one lesson, since the user set §1.1 to 1.4 as the unit (2026-11-20)
- [x] 4 figures: built by agent, checks rerun by lead, all 8 files pass self_check and verify-geometry (2026-11-20)
  - [x] messages (16-message grid)
  - [x] funnel (65,536 to 256 vs bias to 1)
  - [x] flip (the map φ pairing hypotheses)
  - [x] taxonomy (the book's four dimensions)
- [x] 5 page: built by agent, rebuilt by lead, `build.py` exits 0, 183 formulas, 6 slots (2026-11-20)
  - [x] lab act 1: memorizer vs one-feature learner, slider for m
  - [x] lab act 2 (budget 20 labels; one feature of ten 99% at 10 labels, 55 class 97% at 20): spammers change feature, pick class and label budget
  - [x] `python3 3-page/build.py` exits 0
- [x] 5b typography pass with impeccable (Read mode, refinement): measure 35em (about 70 characters), serif section headings with more space above than below, eyebrow replaced by a breadcrumb, curly quotes, themed selection and focus, canvas and figure text at least 12px. Scan: 26 type findings down to 4 (3 are the series' committed fonts, kept; 1 is the funnel phone figure, sent back to the figure builder) (2026-11-20)
- [x] 5c layout: one centred reading column, figures and labs break out evenly, tables and formulas fit at 360 px, no sideways scroll at 1280, 390 or 360 (2026-11-20)
- [x] 5d design tokens: `tokens.css` holds every colour, font, size, spacing, layout and motion value; `lesson.css`, `_kit/page.css`, `_kit/fig.css`, `_kit/lab.js` and the shell read only tokens; documented in `docs/design-tokens.md` (2026-11-20)
- [x] 5e fonts: Literata (reading), Rubik (headings and interface), IBM Plex Mono (code, data, figure labels), chosen by the user (2026-11-20)
- [x] 5f impeccable critique, dual-agent: 28/40 (Good); priority issues listed in the open items (2026-11-20)
- [x] 5g code highlighting (build-time, Python via the standard tokenizer, pseudocode by keyword, colours as tokens), Python snippets beside Propositions 1 and 2 with their real output, all book references removed from the page, figures and index (2026-11-20)
- [x] 6 learner judge: three judges, every finding addressed; final rebuild passes fit.mjs, no em dashes, no book references, no raw colours (2026-11-20) (judge 1 and 2: ready with polish. Judge 2 fixes: prose done 2026-11-20 (55-class hint corrected with its own bound and snippet, first-three class introduced, impostor defined before act 1, varphi, quotes, 4.6% scoped to the tiny world); lab fixes with the page builder (budget back to 20, fix must be earned, act 1 text, class text, Try another reset, inbox visual, subscripts); dark --input-soft strengthened. Judge 3 (2026-11-20): ready with polish; prose, figure and CSS fixes done by the lead (|X| instead of N in Proposition 1, lesson numbers in the taxonomy figure, captions centred, no smooth scroll under reduced motion); lab fixes with the page builder (feature 7 as a hypothetical, no fix credit for a lucky narrow class, budget 12, m = 3 wording, hide the answer before the prediction, reduced-motion success). No further judges without asking.)
- [x] 7 verification: judges 2 and 3 cross-checked every number across prose, snippets, labs and figures; lead reran all snippets (2026-11-20)
- [x] 8 delivery: series.md row and next bug, index.html rebuilt (2026-11-20)
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems: Chapter 1 has none in the book; its problems come with lesson 2

### 2. Ch. 1 §1.6 notation and Chapter 1 problems; Ch. 2 a gentle start (statistical framework, ERM, overfitting, finite classes, realizability, i.i.d., union bound)

Folder: `02-a-gentle-start/`

- [x] 1 prose and sheet (8,134 words, all Python snippets run by the lead, no book references, 2026-11-20)
- [x] 2 gates: clean-context review; book check against the PDF (every definition and equation matches; one prose fix, the slack section's worst world) and sheet resync, 2026-11-20. Read-aloud and fresh reader not run (optional, CPU)
- [x] 3 review stop: user approved the prose and the sheet (2026-11-27: "i approve the prose and the sheet, just keep working")
- [x] 4 figures: framework, overfit, misleading (animated), tangent (animated), budget; 10 files pass self_check and verify-geometry, rerun by the lead (2026-11-27). Prose "blue square" now "inner square" (blue is the learner's input colour); sheet figure notes updated to the animations and the misleading side note
- [x] 5 page: lab adapts iwrzwr Marginal Print (per-oval tallies show the union bound's double counting); act 2 succeeds only when the guarantee is met (one or two features, 215 to 300 labels at the default target); `build.py` exits 0 (741 formulas, 7 slots), `fit.mjs` exits 0, impeccable layout clean, type scan's 28 findings are all KaTeX's own inline line-height (left alone); rerun by the lead (2026-11-27). Lead fixes: figure caption subscript in words, prose "thousands" now "a thousand at a time", sheet records the study, slider 1 to 400, and the too-few-labels hint that names the bound instead of N. Open: a learner can still find the class by trying all four at 300 labels; ask a learner judge (CPU, ask first)
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 3. Ch. 3 a formal learning model (PAC, sample complexity, agnostic PAC, Bayes optimal, general losses)

Folder: `03-a-formal-learning-model/`

- [x] 1 prose and sheet (7,576 words, all Python snippets run by the lead, no book references, 2026-11-20)
- [x] 2 gates: clean-context review; book check against the PDF (own Bayes-optimality proof valid; δ vs 1 − δ naming conflict in the book confirmed, prose now says the name moves; realizability recap aligned with lesson 2; key words aligned) and sheet resync, 2026-11-20. Read-aloud and fresh reader not run (optional, CPU)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: pac, joint, bayes, ladder, losses, all stills as the sheet says; 10 files pass self_check and verify-geometry, rerun by the lead (2026-11-27). Open: pac could animate the draws; light-mode 1/2 line in bayes vanishes over ink parts; series-wide proposals below
- [x] 5 page: lab adapts iwrzwr Confidence Fence; act 2 success from exact miss chances (`tables.js`), budget within 10% of the class minimum, lucky batches named as lucky; the table answering act 2 locks until success; `build.py` exits 0 (527 formulas, 7 slots), `fit.mjs` exits 0, impeccable layout clean, type 6 KaTeX findings (as lesson 1); rerun by the lead (2026-11-27). Lead fixes: prose 8.9% to exact 8.5%, sheet regions, percentile 0.155 (checked), budgets 23/63/115, slider 1 to 1,000, study named. Open: move the shell's `.katex` line-height override into `_kit/page.css` for every lesson
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done
- Figures and page builder agents started 2026-11-27, ahead of the review stop (user: "just keep working")

### 4. Ch. 4 uniform convergence (ε-representative samples, Hoeffding, discretization)

Folder: `04-uniform-convergence/`

- [x] 1 prose and sheet (7,479 words, 9 snippets run by the lead, the 9th is the build-it stub, no book references, 2026-11-20)
- [x] 2 gates: clean-context review; book check against the PDF (no book errors; five writer choices confirmed valid; one arithmetic fix 0.513; a slot sharing a line with text fixed by the lead) and sheet resync incl. LaTeX fixes, 2026-11-20. Read-aloud and fresh reader not run (optional, CPU)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: winners-curse (animated), representative, concentration, union (animated), discretization; 10 files pass self_check and verify-geometry, rerun by the lead (2026-11-27). Sheet notes record the as-built differences; the page builder locks the m_uc table that answers act 2
- [x] 5 page: lab adapts iwrzwr Exchange Tray (the winner curse as rows reordering) with Confidence Fence brackets; act 2 passes only within 2% above the certified count; m_uc passage and Time paragraph locked until solved; Hoeffding lemma proof folded; build.py exits 0 (712 formulas, 7 slots), fit.mjs exits 0, impeccable layout clean, browser-mode type scan 0 (static scan 26 are heading leading, a false positive); check_prose fails only fence 22, the build-it starter stub by design; rerun by the lead (2026-11-27)
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 5. Ch. 5 bias-complexity tradeoff (no free lunch, approximation vs estimation error)

Folder: `05-no-free-lunch/`

- [x] 1 prose and sheet (8,233 words, 8 snippets run by the lead, the failing fence is the build-it stub, no book references, 2026-11-20)
- [x] 2 gates: clean-context review; book check against the PDF (all statements correct; a book slip on p. 61 noted, 8 log(7|H|/6) should be 8 log(7|H|); one prose fix, the act-2 prediction question) and sheet resync, 2026-11-20. Read-aloud and fresh reader not run (optional, CPU)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: pairing (animated), averaging (animated), decomposition, tradeoff (animated); 8 files pass self_check and verify-geometry, rerun by the lead (2026-11-27). Sheet records the as-built differences
- [x] 5 page: lab adapts iwrzwr Moment Balance (every rule balances at the same average); act 2 Ship needs 200 runs on the rung and both neighbours, success on the exact expected risk within 0.01 of the best; act 2 prediction now counts cells seen at 50 labels (about 45; 45.5 checked by the lead), since the m = 50 table above the lab answered the old one; heading renamed The twins (it answered act 1); best-k table locked until solved; build.py exits 0 (629 formulas, 6 slots), fit.mjs exits 0, impeccable layout clean, type 7 KaTeX findings; check_prose fails only fence 21, the build-it stub by design; rerun by the lead (2026-11-27)
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 6a. The VC dimension

Folder: `06a-vc-dimension/`

- [x] 1 prose and sheet (split from lesson 6 on 2026-11-20; original in `_archive/06-vc-dimension`; clean-context review carried over)
- [x] 2 gates: book check (book-checked 2026-11-21; Lemma 6.1 no-atom gap in sheet)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: restriction, strips, rectangles (all three animated), theorem-map; 8 files pass self_check and verify-geometry, rerun by the lead (2026-11-27). Sheet records the as-built differences; the page builder locks the fix passage that answers act 2
- [x] 5 page: lab adapts iwrzwr Gate Register (labellings as bit columns) for both acts; act 1 predicts 11 labellings on four scores (counts checked by the lead); act 2 success needs intervals, 148 to 160 labels and true risk at most 5%, thresholds refused even in a threshold week; fix passage locked until solved; build.py exits 0 (530 formulas, 6 slots), fit.mjs exits 0, impeccable layout clean, type 9 KaTeX findings; check_prose fails only fence 17, the build-it stub by design; rerun by the lead (2026-11-27). Lead: prose line before the lab now states the choice itself; sheet records the as-built lab. Open: the certificate panel shows 148, so the earned part is the class choice
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 6b. The growth function

Folder: `06b-growth-function/`

- [x] 1 prose and sheet (split from lesson 6 on 2026-11-20; original in `_archive/06-vc-dimension`; clean-context review carried over)
- [x] 2 gates: book check (book-checked 2026-11-21; Hoeffding range factor in Thm 6.11 proof confirmed)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: growth, sauer-split, ghost-sample (animated), noisy-clicks; 8 files pass self_check and verify-geometry, rerun by the lead (2026-11-27). Sheet records the as-built differences; the page builder locks the 0.1035 passage that answers act 2
- [x] 5 page: lab adapts iwrzwr Branch Memory (labellings grow as a tree, ERM scans the clicks) for both acts; act 2 success needs intervals, a certified bound, at most 5,000,000 clicks and within 10% of the fewest certified, four rounds with δ 0.1 to 0.2; working and recap locked until solved; build.py exits 0 (752 formulas, 6 slots), fit.mjs exits 0, impeccable layout clean, type 7 heading-leading findings; check_prose clean; rerun by the lead (2026-11-27). Lead: plain-words sentence split from the locked working, lab intro states the rounds and the 10% rule, sheet records the as-built lab, day and a half, unions floor per δ (checked)
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 7a. Nonuniform learnability

Folder: `07a-nonuniform-learnability/`

- [x] 1 prose and sheet (split from lesson 7 on 2026-11-20; original in `_archive/07-nonuniform-learnability`; clean-context review carried over)
- [x] 2 gates: book check (book-checked 2026-11-21; SRM proof second-delta slip in sheet)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: decision-list, budget, srm-curve (all animated); 6 files pass self_check and verify-geometry, rerun by the lead (2026-11-27). Sheet records the as-built differences; the page builder handles prose that answers act 2 (lines 126, 239, 246)
- [x] 5 page: lab adapts iwrzwr Area Contract (the confidence budget as shares of δ) for both acts; both predictions reworded, since the prose above each lab answered the sheet's; act 2 weights lock on each draw and New week brings fresh labels, success on the exact bound at most 0.20; third misconception locked until solved; build.py exits 0 (594 formulas, 5 slots), fit.mjs exits 0, impeccable rendered scans 0; check_prose fails only fence 22, the build-it stub (also failing before this edit); rerun by the lead (2026-11-27). Open: on week 1 the π preset at 1,000 labels passes, so the earned part is why weights lock; week 2 needs thought
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 7b. Description length and Occam's razor

Folder: `07b-description-length/`

- [x] 1 prose and sheet (split from lesson 7 on 2026-11-20; original in `_archive/07-nonuniform-learnability`; clean-context review carried over)
- [x] 2 gates: book check (book-checked 2026-11-21; m^NUL vs m^CON slip in sheet; ch.7 exercises 1-2 set in neither half)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: kraft-tree (animated), two-prices, commit-order (animated), quantifiers (animated); 8 files pass self_check and verify-geometry, rerun by the lead (2026-11-27). Sheet records the as-built differences; the page builder makes act 2 earned beyond what lines 252 and 256 already show
- [x] 5 page: lab adapts iwrzwr Nested Span (each bit halves a stretch) for both acts; act 2 needs the cheapest MDL plan that clears 0.20 on 9 batches in 10 (exact binomial m*: 1,360 for 18 bits, 1,250 for 16), so the prose's MDL at 1,500 is not the answer; build.py exits 0 (320 formulas, 6 slots), fit.mjs exits 0, impeccable layout clean, type 10 KaTeX findings; check_prose fails only fence 15, the build-it stub; rerun by the lead (2026-11-27). Lead: prose states the cheapest-plan deal, sheet records the as-built lab. Open: act 1 at 300 labels shows act 2's 0.2701
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 8. Ch. 8 the runtime of learning

Folder: `08-runtime-of-learning/`

- [x] 1 prose and sheet (10,310 words, 12 snippets plus 4 build-it stubs run by the lead, no book references; opening aligned with lesson 7's cliffhanger (1.55e28 lists at size 22), rechecked by the lead, 2026-11-20)
- [x] 2 gates: clean-context review; book check (two book slips confirmed: conjunction bound fails at small n, 3-CNF bound wrong as a bound; two prose fixes) and sheet resync, 2026-11-20
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: lazy, two-clocks, tight-box (animated), subset-box (animated), elimination (animated), nested, trapdoor; 14 files pass self_check and verify-geometry, rerun by the lead (2026-11-27). Sheet records the as-built differences. For the page: act 1's answer (4.9 years) is in lines 196 to 209, 514, 608; act 2's (3-term DNF fewest labels) in lines 664, 761, 774, 800, 842 to 864
- [x] 5 page: lab adapts iwrzwr Perforation Logic (crossing out literals column by column) for both acts; both predictions reworded (the prose answers the originals in its core), answers 2.94 examples a week and ε = 114.64 at 2,070 labels, checked by the lead; act 2 success only for 3-CNF within 10% above the guarantee's need, budget and the week; prices snippet locked until solved; build.py exits 0 (824 formulas, 9 slots), fit.mjs exits 0, impeccable layout clean, type 12 heading-leading findings; check_prose fails fences 8, 16, 23, 30, the build-it stubs (same before this edit); rerun and committed by the lead, since the builder's commit was denied by the permission system (2026-11-27). Lead: lab paragraph states the meters and the 10% billing rule; sheet records the as-built lab
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 9a. Halfspaces and the Perceptron

Folder: `09a-halfspaces-perceptron/`

- [x] 1 prose and sheet (split from lesson 9 on 2026-11-20; original in `_archive/09-linear-predictors`; clean-context review carried over)
- [x] 2 gates: book check (book-checked 2026-11-21; no book slips, choices recorded)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: counts, halfspace, perceptron (animated), margin (schematic), vc; 10 files pass self_check and verify-geometry, rerun by the lead; committed by the builder as 6ab7169 (2026-11-27). Lead moved the counts slot below its puzzle; sheet records the as-built differences
- [x] 5 page: lab adapts iwrzwr Vector Closure (each update drawn head to tail) for both acts; both predictions reworded (prose answers the originals), act 1 answer 15 of 40,320 orders checked by the lead; act 2 needs three certified batches in a row under hidden truths, a certificate over budget breaks the streak; build.py exits 0 (682 formulas, 7 slots), fit.mjs exits 0, impeccable rendered scans 0; check_prose fails only fence 24, the build-it stub; committed by the builder as 9a7ca74, rerun by the lead (2026-11-27). Open: the live margin readout makes act 2 partly hill-climbable
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 9b. Linear and logistic regression

Folder: `09b-linear-regression/`

- [x] 1 prose and sheet (split from lesson 9 on 2026-11-20; original in `_archive/09-linear-predictors`; clean-context review carried over)
- [x] 2 gates: book check (book-checked 2026-11-21; logistic separable claim fixed, p.126 slip in sheet)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: least-squares, polynomial, logistic (all animated); 6 files pass self_check and verify-geometry, rerun by the lead; committed by the builder as 1d3ce9e (2026-11-27). Sheet records the as-built differences. For the page: act 1's answer (50.25) at prose lines 80, 91, 132, 174; act 2's (a zero gradient certifies every line) at 132, 507, 511
- [x] 5 page: lab adapts iwrzwr Registration Residual (remove the common shift) for both acts; both predictions reworded (prose answers the originals), act 1 answer 53 checked by the lead; act 2 shows risk only after Certify and ships after three first-try certifications in a row, twin rounds exercise the singular case; build.py exits 0 (501 formulas, 5 slots), fit.mjs exits 0, impeccable rendered scans 0; check_prose fails only fence 17, the build-it stub; committed by the builder as fe5f8d0, rerun by the lead (2026-11-27)
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 10a. AdaBoost

Folder: `10a-adaboost/`

- [x] 1 prose and sheet (split from lesson 10 on 2026-11-20; original in `_archive/10-boosting`; clean-context review carried over)
- [x] 2 gates: book check (book-checked 2026-11-21; Example 10.1 any-pair step slip confirmed; Act 1 bound 0.62)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: stump, weak, three-piece, sweep (animated), reweight (animated), telescope; 12 files pass self_check and verify-geometry, numbers checked by the lead; committed by the builder as b9ba32f (2026-11-27). Sheet records the as-built differences. For the page: act 1's answer (0.2 after round 2) at prose lines 417, 441, 445; act 2's is only set up above the lab (lines 662 to 686)
- [x] 5 page: lab adapts iwrzwr Series Product (one factor per round on a shrinking chain) for both acts; both predictions reworded (act 1: round 4 returns round 1's stump; act 2: T = 3 promises at most 253 of 300), act 2 signs the exact smallest T for three inboxes in a row on the first try (all answers checked by the lead as ceil(18 ln m)); mail world on seed 607, which matches every number the prose quotes; myth paragraph and recap locked until solved; build.py exits 0 (746 formulas, 8 slots), fit.mjs exits 0; check_prose fails only fences 11 and 24, the build-it stubs; committed by the builder as 9043335, pushed by the lead after the builder's push was denied (2026-11-28). Lead: lab paragraph says the ceiling is drawn after signing and names the three inboxes
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 10b. Boosting and fresh mail

Folder: `10b-boosting-generalization/`

- [x] 1 prose and sheet (split from lesson 10 on 2026-11-20; original in `_archive/10-boosting`; clean-context review carried over)
- [x] 2 gates: book check (book-checked 2026-11-21; Eq 10.5 and VC>=T+1 slips confirmed; best certified risk 0.170 at 39 rounds)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: staircase (animated), tradeoff, haar; 6 files pass self_check and verify-geometry, rerun by the lead; committed by the builder as ef88d13 (2026-11-27). Sheet records the as-built differences. For the page: the seed-7 boosting run behind the table cannot be reproduced (lab.py and labfull.py are in no git ref, branch, stash or worktree, nowhere on disk and in no session scratchpad; searched by the lead 2026-11-27), so the lab must compute its own run and the prose table may need regenerating from it; act 1's answer (7) at prose lines 95 and 153, act 2's (about 40) at 219 to 232
- [x] 5 page: lab adapts iwrzwr Parity Bloom for both acts; both predictions reworded (act 1: 11 of 16 labellings on four messages; act 2: the gap is the bigger part); act 2 signs a certified risk of at most 0.20 within 0.01 of the week's lowest, 4 runs a week, 6 seeded weeks; run table, misconceptions and recap locked until solved; build.py exits 0 (417 formulas, 5 slots), fit.mjs exits 0, impeccable rendered scans 0, check_prose clean; committed by the builder as f37f1b5 (2026-11-28). The lost seed-7 run is replaced by `3-page/run.py` (rerun by the lead, identical); prose table, sheet and lab now use it; the tradeoff figure was rebuilt from it with full curves (b042664, rechecked by the lead) Then (2026-11-28, `0e7cc5f`) run.py moved to lesson 10a's generator and seed 607 so both lessons share one mail run; the lead reran it (identical) and carried it into the prose (opening back to 0.9%, lowest 0.173 at 39, window 23 to 74 plus 76) and sheet.
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 11. Ch. 11 model selection and validation

Folder: `11-model-selection/`

- [x] 1 prose and sheet (8,580 words, 9 snippets plus the build-it stub run by the lead, no book references; check its boosting terms against lesson 10 when it lands, 2026-11-20)
- [x] 2 gates: writer's PDF self-check, scripts and greps done; book-check agents, read-aloud and fresh reader deferred (book check: all matches pp. 144 to 155, writer choices valid; one prose fix (10a to 10b); sheet resynced; 2026-11-21)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: winner, srm, holdout, union, selection-curve, kfold (animated), split, decomposition, learning-curves; 18 files pass self_check and verify-geometry, rerun by the lead; committed by the builder as 4f3ba5d (2026-11-28). Simulation moved into `data/` and reproduced by the lead. For the page: act 1's answer at prose lines 33, 35, 53 and the winner figure; act 2's (738) at lines 411, 426 and the split figure
- [x] 5 page: lab adapts iwrzwr Rank Sieve (the winner's curse as a sieve) for both acts; both predictions reworded (act 1: a bigger test set shrinks the gap but the report stays low; act 2: 1,373 labels left to train); act 2 margins shown only after shipping, smallest honest sets within 2% and a 95% certification rate, three first-try weeks in a row; build.py exits 0 (592 formulas, 11 slots), fit.mjs exits 0; check_prose fails only fence 21, the build-it stub; committed by the builder as b295669 (2026-11-28). Lead: prose 80% to about 78% (77.6% strictly above), lab paragraph states the manager's rules, sheet records the build
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 12a. Convexity

Folder: `12a-convexity/`

- [x] 1 prose and sheet (split from lesson 12 on 2026-11-20; original in `_archive/12-convex-learning`; clean-context review carried over)
- [x] 2 gates: book check (book-checked 2026-11-21; lesson pointers 9a/6b fixed, Act 1 signs fixed in sheet)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: staircase, convex-set, chord, tangent, lipschitz, sandwich (animated); 12 files pass self_check and verify-geometry, numbers checked by the lead; committed by the builder as ef4297d (2026-11-28). Sandwich slot moved below its paragraph; sheet records the as-built differences
- [x] 5 page: lab adapts iwrzwr Ricochet Register for both acts; act 1 predicts the hinge bowl's bottom (0.50); act 2 redesigned as inbox jobs where the learner picks loss and step and types the job's β, accepted only for logistic, step 1/β and β within 0.01, three first-report acceptances in a row; build.py exits 0 (793 formulas, 8 slots), fit.mjs exits 0, impeccable rendered scans 0, check_prose clean; committed by the builder as 958b572 (2026-11-28). Lead: lab paragraph, sigmoid sentence and concept check 2 match the built lab; sheet records the build
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 12b. Convex learnability and surrogates

Folder: `12b-convex-learnability/`

- [x] 1 prose and sheet (split from lesson 12 on 2026-11-20; original in `_archive/12-convex-learning`; clean-context review carried over)
- [x] 2 gates: book check (book-checked 2026-11-21; Example 12.11 radius slip confirmed; logistic floor 0.3675)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: two-worlds (animated), hinge, decomposition; 6 files pass self_check and verify-geometry, numbers checked by the lead; committed by the builder as 6883fbc (2026-11-28). Decomposition slot moved below the numbers it shows; sheet records the as-built differences
- [x] 5 page: lab adapts iwrzwr Compression Treaty for both acts; act 1 giveaway paragraphs locked until the prediction; act 2 has six weekly worlds where the learner picks surrogate and B, types the fewest labels within 2% and writes the certificate before the bound shows, three first-try weeks in a row; act 2 prediction reworded (B = 3 certifies 0.4135, checked by the lead); build.py exits 0 (499 formulas, 5 slots), fit.mjs exits 0, impeccable rendered scans 0; check_prose fails only fence 10, the build-it stub; numbers.py rerun by the lead (identical); committed by the builder as a8a2c71 (2026-11-28). Lead: lab paragraph and tradeoff paragraph match the built lab; sheet records the build and corrects five label counts
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 13a. Regularization and stability

Folder: `13a-stability/`

- [x] 1 prose and sheet (split from lesson 13 on 2026-11-20; original in `_archive/13-regularization-stability`; clean-context review carried over)
- [x] 2 gates: book check (book-checked 2026-11-21; Eq 13.6 parenthesis slip in sheet; 12a->12b pointer fixed)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: valley, penalty, replace-one (all animated); 6 files pass self_check and verify-geometry; data/figures.py rerun by the lead; committed by the builder as 1a6bbad, pushed by the lead after the builder's push was denied (2026-11-28). Sheet records the as-built differences and corrects the off-slice lengths
- [x] 5 page: lab adapts iwrzwr Flare Stem (a shared total fanning out to five uncertain weights) for both acts; both predictions reworded (one changed label moves free by 0.81; at λ = 1 the weights land near 0.10); act 2 has four campaigns with two promises each, four measurements, sign only a measured λ, three first-signature campaigns in a row; lab_data.py rerun by the lead (identical); build.py exits 0 (358 formulas, 5 slots), fit.mjs exits 0, impeccable rendered scans 0, check_prose clean; committed by the builder as 60a38c4, pushed by the lead after the builder's push was denied (2026-11-28). Lead: prose lab paragraphs and prediction match the build; sheet records it and the new gift table
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 13b. Strong convexity and the fitting-stability tradeoff

Folder: `13b-strong-convexity/`

- [x] 1 prose and sheet (split from lesson 13 on 2026-11-20; original in `_archive/13-regularization-stability`; clean-context review carried over)
- [x] 2 gates: book check (book-checked 2026-11-21; strong-convexity lemma part 3 and Cor 13.11 slips confirmed; norm 0.984)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: strong-convexity, tradeoff (stills); 4 files pass self_check and verify-geometry, numbers checked by the lead; committed by the builder as 1e0f38b (2026-11-28). Sheet records the as-built differences
- [x] 5 page: act 1 adapts iwrzwr Clipped Travel, act 2 Revision Strata; act 2 has four measured weeks per budget and targets 0.362 and 0.3468 set so neither the opening's old 0.18 nor lesson 13a's 0.1 passes both rounds; act 2 prediction reworded (doubling the budget lowers the best certificate by under 5%, 3.7% checked by the lead); recap locked until solved; build.py exits 0 (632 formulas, 4 slots), fit.mjs exits 0, impeccable rendered scans 0; check_prose fails only fence 14, the build-it stub; committed by the builder as 13ad98a (2026-11-28). Lead: opening now uses λ = 0.1 (280 swaps; 278 checked), lab paragraph and prediction match; sheet records the build
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 14a. From gradient descent to SGD

Folder: `14a-gradient-descent/`

- [x] 1 prose and sheet (split from lesson 14 on 2026-11-20; original in `_archive/14-stochastic-gradient-descent`; clean-context review carried over)
- [x] 2 gates: book check (book-checked 2026-11-21; p.193 conditioning step noted; 13a->13b pointer fixed)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: descent, telescope, sgd, stream (animated), subgradient, tradeoff; 12 files pass self_check and verify-geometry; data/figures_data.py rerun by the lead (identical); committed by the builder as 6ba9d25 (2026-11-28). Sheet records the as-built differences
- [x] 5 page: act 1 adapts iwrzwr Pursuit Orbit, act 2 Error Escrow; act 1 prediction kept with prose lines 148 to 176 locked until answered; act 2 has six waves where the learner types T and η, three proposals each, shipping only the earliest certified filter (T within 2% of ⌈B²/ε²⌉, all six checked by the lead), three waves in a row; act 2 prediction reworded (B = 10 needs 40,000); build.py exits 0 (758 formulas, 8 slots), fit.mjs exits 0; check_prose fails only fence 19, the build-it stub; committed by the builder as 1dcb5cf (2026-11-28). Lead: lab paragraph states the earliest-filter rule; sheet records the build
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 14b. SGD variants and faster rates

Folder: `14b-sgd-variants/`

- [x] 1 prose and sheet (split from lesson 14 on 2026-11-20; original in `_archive/14-stochastic-gradient-descent`; clean-context review carried over)
- [x] 2 gates: book check (book-checked 2026-11-21; telescoped remainder and t in [t] slips confirmed)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: projection (animated), rates; 4 files pass self_check and verify-geometry; data/figures.py rerun by the lead (identical), angle and halving point checked; committed by the builder as 49b4e6e (2026-11-28). Sheet records the as-built differences
- [x] 5 page: act 1 adapts iwrzwr Range Reduction, act 2 Delay Vernier; act 1 prediction kept (nothing above answers it); act 2 jobs ship only with 1/(λt), the slot, and T within 5% of the fewest certified steps, three nights per job, three jobs in a row (all four jobs checked by the lead); act 2 prediction options changed so the table no longer gives the answer; build-it block and auditor paragraph locked until solved; build.py exits 0 (498 formulas, 4 slots), fit.mjs exits 0, impeccable rendered scans 0; check_prose fails only fence 10, the build-it stub; committed by the builder as 55243d6 (2026-11-28). Lead: lab paragraphs match the build; lock anchor moved with the prose edit; sheet records the build and corrects 1.455 to 1.456
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 15a. Hard-SVM and the margin

Folder: `15a-hard-svm/`

- [x] 1 prose and sheet (split from lesson 15 on 2026-11-20; original in `_archive/15-support-vector-machines`; clean-context review carried over)
- [x] 2 gates: book check (book-checked 2026-11-21; no book slips, choices recorded)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: graze, distance, margin-band, scale, safety (animated); 10 files pass self_check and verify-geometry; data/figures.py rerun by the lead (identical), margins checked; committed by the builder as de05ada, pushed by the lead after the builder's push was denied (2026-11-28). Sheet records the as-built differences
- [x] 5 page: lab adapts iwrzwr Stepped Throat (jaws at ± the margin) for both acts; predictions as written; act 1 shows all 40,320 orders' margins after the prediction; act 2 shows the exact margin only on check, three checks a week, three weeks in a row; lab_data.py rerun by the lead (identical); build.py exits 0 (335 formulas, 7 slots), fit.mjs exits 0, impeccable rendered scans 0, check_prose clean; committed by the builder as cf4bd48 (2026-11-28). Lead: lab paragraph states the checks; sheet records the build
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 15b. Soft-SVM and support vectors

Folder: `15b-soft-svm/`

- [x] 1 prose and sheet (split from lesson 15 on 2026-11-20; original in `_archive/15-support-vector-machines`; clean-context review carried over)
- [x] 2 gates: book check (book-checked 2026-11-21; Cor 15.7 labels, Sec 15.5 step and Fritz John qualification slips confirmed)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: slack, bounds, hinge, support, duality, sgd (last three animated); 12 files pass self_check and verify-geometry; data/figures.py rerun by the lead (identical); committed by the builder as 13f7b32 (2026-11-28). Sheet records the as-built differences
- [x] 5 page: lab adapts iwrzwr Duration Receipt for both acts; act 2 has three streams, three submissions each, certificate shown only on submit, shipping only within 2% of the fewest certifying labels; build.py exits 0 (639 formulas, 8 slots), fit.mjs exits 0, impeccable rendered scans 0; check_prose fails only fence 17, the build-it stub; committed by the builder as 2fe32d7 (2026-11-28). Lead: lab paragraph states the rules and the stand-in world; sheet corrects the hard-SVM threshold to λ ≤ 0.03 (checked) and records the build
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 16. Ch. 16 kernel methods

Folder: `16-kernel-methods/`

- [x] 1 prose and sheet (about 10,100 words with code, 12 snippets run by the lead; the failing fence is the build-it stub; no book references, 2026-11-20). Writer's claims to verify: exercise 1's "norm 1, margin 1" looks unattainable with 0/1 substring features (prose uses norm 2); filled gaps in the kernel characterization proof. Align recaps with lessons 12 to 15
- [x] 2 gates: writer's PDF self-check, scripts and greps done; book-check agents, read-aloud and fresh reader deferred (book check: exercise 1 margin and characterization-proof gaps confirmed, two new book slips noted; two prose fixes; sheet resynced; 2026-11-21)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: lift, representer, kernel-trick, kernel-sgd (animated), prior, gram; 12 files pass self_check and verify-geometry; data/figures.py rerun by the lead (identical); committed by the builder as e30071b (2026-11-28). Sheet records the as-built differences
- [x] 5 page: lab adapts iwrzwr Folding Topology (the line folding onto the parabola) for both acts; both predictions reworded (act 1: linear mislabels 16 of 56; act 2: the best Gaussian certificate needs more labels than there are lines, checked by the lead); act 2 months ship only with degree 2 within 5% of the fewest labels, three checks a month, two months in a row; lab_data.py rerun by the lead (identical); build.py exits 0 (834 formulas, 8 slots), fit.mjs exits 0; check_prose fails only fence 20, the build-it stub; committed by the builder as 011fde4 (2026-11-28). Lead: lab paragraphs state the months and rules; sheet corrects the linear and Gaussian claims the build disproved. Open: verify the builder's linear hinge-floor 1/4 argument at the verification step
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 17a. Multiclass and structured prediction

Folder: `17a-multiclass/`

- [x] 1 prose and sheet (split from lesson 17 on 2026-11-20; original in `_archive/17-multiclass-ranking`; clean-context review carried over)
- [x] 2 gates: book check (book-checked 2026-11-21; Cor 17.1 lambda, DP pseudocode and TF-IDF slips confirmed)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: ova-trap, multivector, cost, hinge-margin, trellis (animated); 10 files pass self_check and verify-geometry; data/figures.py rerun by the lead (identical); committed by the builder as dcb1722 (2026-11-28). Sheet records the as-built differences
- [x] 5 page: lab adapts iwrzwr Section Gate for both acts; act 1 prediction reworded (random ties misfile 13.3%, checked by the lead); act 2 ships multiclass on the users' cost at the planned fresh-set size within 2%, three tries a week, three weeks in a row; lab_data.py rerun by the lead (identical); build.py exits 0 (835 formulas, 7 slots), fit.mjs exits 0; check_prose fails only fences 34 and 35, the build-it stubs; committed by the builder as 3814589 (2026-11-28). Lead: prose corrected (one-versus-all loses junk, not work, in act 2's world), lab paragraphs state the planning rule; sheet records the build
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 17b. Ranking

Folder: `17b-ranking/`

- [x] 1 prose and sheet (split from lesson 17 on 2026-11-20; original in `_archive/17-multiclass-ranking`; clean-context review carried over)
- [x] 2 gates: book check (book-checked 2026-11-21; Kendall rewrite, p.245 zero-one and Ex 5 slips confirmed; V>=k argmax fixed)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: ranking-losses, assignment, threshold (stills); 6 files pass self_check and verify-geometry; data/figures.py rerun by the lead (identical), NDCG, blend and measures checked; committed by the builder as 1dc5884 (2026-11-28). Sheet records the as-built differences
- [x] 5 page: lab adapts iwrzwr Voice Vacancy (seats filled in order) for both acts; both predictions reworded (act 1: precision stays 0.5 when message 6 is flagged, checked by the lead; act 2: the filter's certificate cannot reach 0.6); act 2 ships precision at 5 at the planned fresh-set size within 2%, three submissions per inbox, three inboxes in a row; lab_data.py rerun by the lead (identical); build.py exits 0 (524 formulas, 5 slots), fit.mjs exits 0, impeccable rendered scans 0; check_prose fails only fence 30, the build-it stub; committed by the builder as 61338f3 (2026-11-28). Lead: line 483 states what always holds on a step; lab paragraph states the planning rule; sheet records the build
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 18. Ch. 18 decision trees

Folder: `18-decision-trees/`

- [x] 1 prose and sheet (about 9,700 words with code, 10 snippets run by the lead; the 2 failing fences are build-it stubs, by design; no book references, 2026-11-20). Writer's claims to verify: the book's threshold indexing is off by one, and its ID3 pseudocode has a check that never triggers; opening still to align with lesson 17's cliffhanger
- [x] 2 gates: writer's PDF self-check, scripts and greps done; book-check agents, read-aloud and fresh reader deferred (book check: threshold off-by-one, dead ID3 check and missing ceiling confirmed; three prose fixes; sheet resynced; 2026-11-21)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: tree, code (animated), gain-curves, prune; 8 files pass self_check and verify-geometry; data/figures.py rerun by the lead (identical), entropy gain checked; committed by the builder as a0e4b29 (2026-11-28). Sheet records the as-built differences; the sheet's thresholds figure has no prose slot (open item)
- [x] 5 page: lab adapts iwrzwr Cell Courier (messages walking to their leaf) for both acts, running ID3, the bound and pruning live (lab_check.py all equal, rerun by the lead); act 1 prediction kept, later answer blocks locked until it; act 2 prediction reworded (depth 2 never reaches 0.25); act 2 ships the pruned tree at the planned 1,293 to 1,318 labels (checked), three submissions a week; build.py exits 0 (584 formulas, 6 slots), fit.mjs exits 0, impeccable rendered scans 0; check_prose fails only fences 18 and 21, by design; committed by the builder as 0aeb685 (2026-11-28). Lead: lab paragraph states the planning rule; sheet records the build and two corrections
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 19. Ch. 19 nearest neighbor

Folder: `19-nearest-neighbor/`

- [x] 1 prose and sheet (about 9,050 words with code, 13 snippets run by the lead; the failing fence is the build-it stub; no book references, 2026-11-20). Writer's claims to verify: the 1-NN proof's parameter choice made rigorous; a possible book error (exercise 4 gives 2k, not k, unless m^{1/(d+1)}/2 is whole); the weighted-average formula looks like a typo. Align opening with lesson 18's cliffhanger
- [x] 2 gates: writer's PDF self-check, scripts and greps done; book-check agents, read-aloud and fresh reader deferred (book check: 1-NN parameter and exercise 4 constant confirmed; Θ now introduced in the lesson; sheet resynced; 2026-11-21)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: voronoi, lipschitz, boxes, curse (stills); 8 files pass self_check and verify-geometry; data/figures.py rerun by the lead (identical); committed by the builder as 744a46b (2026-11-28). Sheet records the as-built differences
- [x] 5 page: lab adapts iwrzwr Euclidean Packing (links gliding to new neighbours) for both acts; act 1 prediction reworded (one score: 0.346); act 2 has four kinds of mail, each shipping only its cheapest (d, k) within 2% of the fewest labels, three requests each, three in a row; lab_data.py --check rerun by the lead; build.py exits 0 (651 formulas, 6 slots), fit.mjs exits 0; check_prose fails only fence 25, the build-it stub; committed by the builder as 461351c (2026-11-28). Lead: lab paragraphs state the picture and the rules; sheet records the build
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 20. Ch. 20 neural networks

Folder: `20-neural-networks/`

- [x] 1 prose and sheet (about 13,000 words with code, 20 snippets run by the lead; the failing fence is the build-it stub; no book references; written with the walkthrough and concept-before-symbol rules; 2026-11-20). Long: the sheet lists what could move to a 20b. Writer's claims to verify: a sharper exponential-size bound than the book's; own explicit VC constant; constant neurons output 1
- [x] 2 gates: writer's PDF self-check, scripts and greps done; book-check agents, read-aloud and fresh reader deferred (book check: three writer choices valid, two prose overclaims fixed; sheet resynced; 2026-11-21)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: hidden-features, layered-graph, boolean-depth-two, polytopes, growth-layers, backprop (animated); 12 files pass self_check and verify-geometry; data/figures.py rerun by the lead (identical), backprop values checked; committed by the builder as fa6d94d (2026-11-28). Sheet records the as-built differences
- [x] 5 page: lab adapts iwrzwr Coupled Nodes (markers along network edges) for both acts, training live in the browser; both predictions reworded (act 1: OR calls the whole square junk; act 2: k = 8 needs 19,049 labels, checked by the lead); act 2: one size and purchase a month, five runs, three certified months in a row; build.py exits 0 (695 formulas, 8 slots), fit.mjs exits 0, impeccable rendered scans 0; check_prose fails only fence 25, the build-it stub; committed by the builder as d1225e3 (2026-11-28). Lead: lab intro and paragraph match the build; sheet records it. Open: 4 of 36 simulated months were dropped to keep the plan stable
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 21a. Online mistake bounds

Folder: `21a-online-mistake-bounds/`

- [x] 1 prose and sheet (split from lesson 21 on 2026-11-20; original in `_archive/21-online-learning`; clean-context review carried over)
- [x] 2 gates: book check (book-checked 2026-11-21; tree-child, Def 21.1 and depth-count slips confirmed; depth wording fixed)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: protocol (animated), version-space (animated), shattered-tree; 6 files pass self_check and verify-geometry, rerun by the lead; committed by the builder as dd1f1e8 (its push was denied; carried to origin by the lead's next push) (2026-11-28). Sheet records the as-built differences
- [x] 5 page: lab adapts iwrzwr Causal Relay (the adversary's tree) for both acts; act 1 prediction reworded (thresholds on 15 scores: 4 forced mistakes, checked by the lead), later passages locked until it; act 2 asks for all three learners' bounds each week; lab_check.py all equal (rerun by the lead); build.py exits 0 (408 formulas, 5 slots), fit.mjs exits 0, impeccable rendered scans 0; check_prose fails only fence 12, the build-it stub; committed by the builder as 7d49929 (2026-11-28). Lead: lab paragraph names the all-three rule; sheet records the build
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 21b. Online regret

Folder: `21b-online-regret/`

- [x] 1 prose and sheet (split from lesson 21 on 2026-11-20; original in `_archive/21-online-learning`; clean-context review carried over)
- [x] 2 gates: book check (book-checked 2026-11-21; Expert/SOA tie-break and pp.296-297 range slips confirmed)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: cover, weights (animated), ogd, surrogate; 8 files pass self_check and verify-geometry; data/figures.py rerun by the lead (identical), the 96.0 bound checked; committed by the builder as 83d721d, pushed by the lead after the builder's push was denied (2026-11-28). Sheet records the as-built differences
- [x] 5 page: lab adapts iwrzwr Routed Emphasis (the adversary charging a set of experts) for both acts; act 1 prediction kept with its later passage locked; act 2 four weeks, certificate on submit, three tries a week; act 2 prediction reworded (week 3's certificate is √15 times week 1's, checked by the lead); lab_data.py --check matches (rerun by the lead); build.py exits 0 (572 formulas, 6 slots), fit.mjs exits 0, impeccable rendered scans 0; check_prose fails only fence 23, the build-it stub; committed by the builder as e8f015a, pushed by the lead after the builder's push was denied (2026-11-28). Lead: prose line 762 asks the new question; sheet records the build
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 22. Ch. 22 clustering

Folder: `22-clustering/`

- [x] 1 prose and sheet (about 13,400 words with code, 13 snippets run by the lead; the failing fences are build-it stubs; no book references; written with the walkthrough and concept-before-symbol rules; 2026-11-20). Writer's claims to verify: the book contradicts itself on whether k-means satisfies consistency (prose keeps 'fails', softened; no small counterexample found, the lab must not claim one); own termination proof and tie rules. Align opening with lesson 21's cliffhanger
- [x] 2 gates: writer's PDF self-check, scripts and greps done; book-check agents, read-aloud and fresh reader deferred (book check: k-means consistency contradiction and two book slips confirmed; one NP-hardness overclaim fixed; sheet resynced; 2026-11-21)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: two-answers, dendrogram (animated), zigzag (animated), graph-cut, bottleneck, impossibility; 12 files pass self_check and verify-geometry; data/figures.py rerun by the lead (identical), merge heights checked; committed by the builder as 72a0c56 (2026-11-28). Prose line 772 reworded so it no longer names act 2's answer; sheet records the as-built differences
- [x] 5 page: lab adapts iwrzwr Factor Constellation (groups re-forming one at a time) for both acts; act 1 prediction reworded (single linkage's biggest group holds 77); act 2 passes only k-means from random messages with k = 4, plus a certificate question on why it is unit-free; lab_check.mjs all checks pass (rerun by the lead); build.py exits 0 (680 formulas, 8 slots), fit.mjs exits 0, impeccable rendered scans 0; check_prose fails only fences 4 and 10, the build-it stubs; committed by the builder as 92d524a (2026-11-28). Sheet records the build
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 23a. PCA and random projections

Folder: `23a-pca-random-projections/`

- [x] 1 prose and sheet (split from lesson 23 on 2026-11-21; original in `_archive/23-dimensionality-reduction`; clean-context review carried over)
- [x] 2 gates: book check (book-checked 2026-11-21; Lemma B.12 upper tail false, Ex 6.1 and Ex 4 hint slips confirmed)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: squeeze (animated), pca, distortion (animated), jl; 8 files pass self_check and verify-geometry; data/figures.py rerun by the lead (identical); committed by the builder as b71b7d0 (2026-11-28). Sheet records the as-built differences
- [x] 5 page: lab adapts iwrzwr Bearing Fan (dials remembering the last angles) for both acts; act 1 prediction kept with its giveaway sentence locked; act 2 three weeks, certificate on submit, fewest n within 2%, three tries a week; data/lab_data.py --check matches (rerun by the lead); build.py exits 0 (803 formulas, 6 slots), fit.mjs exits 0, impeccable rendered scans 0; check_prose fails only fences 11 and 22, the build-it stubs; committed by the builder as 21d0e9e, pushed by the lead after the builder's push was denied (2026-11-28). Lead: line 114 split so only its last sentence is locked; lab paragraph states the storage rule and the three weeks; sheet records the build
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 23b. Compressed sensing

Folder: `23b-compressed-sensing/`

- [x] 1 prose and sheet (split from lesson 23 on 2026-11-21; original in `_archive/23-dimensionality-reduction`; clean-context review carried over)
- [x] 2 gates: book check (book-checked 2026-11-21; Lemma 23.11 heuristic, Thm 23.9 constant 216, Lemma 23.10, Claim 2, p.331 slips confirmed)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: smear, sparse, net (animated), rip; 8 files pass self_check and verify-geometry; data/figures.py rerun by the lead (identical), 0.447, 0.414 and 81 checked; committed by the builder as e3cf290, pushed by the lead after the builder's push was denied (2026-11-28). Sheet records the as-built differences
- [x] 5 page: lab adapts iwrzwr Transcode Window for both acts; all three predictions reworded (smear ℓ₁ total 4.045; ball touches at t = −2/3; simplex returns 0 of 30, all checked by the lead); act 2 has the learner type the constant from the dot table and cite a result, three certificates per desk, three disguised extra desks; check.mjs 21 of 21 (rerun by the lead); build.py exits 0 (622 formulas, 6 slots), fit.mjs exits 0, impeccable rendered scans 0; check_prose fails only fence 18, the build-it stub; committed by the builder as 21ae3fa (2026-11-28). Sheet records the build
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 24a. Generative models and maximum likelihood

Folder: `24a-maximum-likelihood/`

- [x] 1 prose and sheet (split from lesson 24 on 2026-11-21; original in `_archive/24-generative-models`; clean-context review carried over)
- [x] 2 gates: book check (book-checked 2026-11-21; Eq 24.15 prior, p.346 variance, p.354 equality slips confirmed)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: generative, likelihood, logloss, zero, pseudocounts (animated), bayes, naive-bayes; 14 files pass self_check and verify-geometry; data/figures.py rerun by the lead (identical), entropy, log-loss and the 173 threshold checked; committed by the builder as 0181e60, pushed by the lead after the builder's push was denied (2026-11-28). Sheet records the as-built differences
- [x] 5 page: lab adapts iwrzwr Raster Comb (combs of word estimates swept by a scan line) for both acts; act 1 prediction kept with line 128 locked; act 2 prediction reworded (250 million nats, checked by the lead); three weeks needing both certificates at the fewest labels within 2%, three tries a week; lab checks match (rerun by the lead); build.py exits 0 (817 formulas, 9 slots), fit.mjs exits 0; check_prose fails only fence 16, the build-it stub; committed by the builder as 69454f1 (2026-11-28). Lead: lab paragraph states the weekly rules; sheet records the build
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 24b. Discriminant analysis and EM

Folder: `24b-discriminant-em/`

- [x] 1 prose and sheet (split from lesson 24 on 2026-11-21; original in `_archive/24-generative-models`; clean-context review carried over)
- [x] 2 gates: book check (book-checked 2026-11-21; Ex 3 nu_y=0 slip confirmed; Eq 24.8 is a transpose, not a slip)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: lda, em (animated), soft-kmeans, downhill (animated); 8 files pass self_check and verify-geometry; data/figures.py rerun by the lead (identical); committed by the builder as 07c16e0 (2026-11-28). Sheet records the as-built differences
- [x] 5 page: lab adapts iwrzwr Reversible Detour (falling rounds drawn as detours) for both acts; act 1 prediction kept with line 359 locked; act 2 prediction reworded (the shares-ignoring loop falls on none of 40); act 2 ships exact E and M at the fewest rounds or one more, four certificates per case; certificate code locked until solved; check.mjs and lab_data.py --check match (rerun by the lead); build.py exits 0 (383 formulas, 6 slots), fit.mjs exits 0, impeccable rendered scans 0; check_prose fails only fences 3 and 7, the build-it stubs; committed by the builder as cb94394 (2026-11-28). Lead: prose qualifies the never-separate claim as exact arithmetic (floating point breaks the tie on 96 of 200), states the fewest-rounds rule and the locked code; sheet records the build
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 25. Ch. 25 feature selection and generation

Folder: `25-feature-selection/`

- [x] 1 prose and sheet (about 16,100 words with code, 24 snippets run by the lead; the failing fence is the build-it stub; no book references; written with both rules; 2026-11-20). Writer's claims to verify, six book slips: ridge 2λm should be λm; OMP update divides by ‖u‖² not ‖u‖; clipping max should be min; R^m should be R; '≥ γ/2' weaker than the 2γ that follows; 10^8 should be about 4×10^8. Align recaps of ridge, naive Bayes, k-means, PCA and neural networks with lessons 13 and 20 to 24 (now drafted)
- [x] 2 gates: writer's PDF self-check, scripts and greps done; book-check agents, read-aloud and fresh reader deferred (book check: prose needed no change; five of six book slips confirmed, one a loose but true bound; sheet resynced; 2026-11-21)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: selection-map, filter-blind, omp-projection (animated), soft-threshold, scales, transforms, autoencoder (animated); 14 files pass self_check and verify-geometry; data/figures.py rerun by the lead (identical); committed by the builder as 7df5558, pushed by the lead after the builder's push was denied (2026-11-28). Sheet records the as-built differences
- [x] 5 page: lab adapts iwrzwr Masked Recall for both acts; act 1 prediction reworded (link is kept with chance 2/31); act 2 six weekly draws where only three words + log length certifies, three fits a week, three weeks in a row; lab_check.mjs 7,140 fits, 0 failures (rerun by the lead); build.py exits 0 (810 formulas, 9 slots), fit.mjs exits 0; check_prose fails only fence 17, the build-it stub; committed by the builder as 47a3f4e, pushed by the lead after the builder's push was denied (2026-11-28). Lead: prose fixes a false claim about transforming 0/1 words (checked), states the weekly rules, and the recap's first sentence alone is locked; sheet records the build
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 26. Ch. 26 Rademacher complexities

Folder: `26-rademacher-complexity/`

- [x] 1 prose and sheet (about 13,000 words with code, 17 snippets run by the lead; the failing fence is the build-it stub; no book references; written with both rules; 2026-11-20). No exercises in the chapter: three problems written for the lesson. Writer's claims to verify: own McDiarmid proof; sharper constants than the book states (3c and 4c; hard-SVM bound without the (1+R‖w*‖) factor); learned-norm bound a factor 2 larger than the book's statement plus a ‖w‖ ≥ 2 condition. Check its assumptions that lesson 25 covers the ℓ1 penalty (it does) and lesson 20 two-layer networks
- [x] 2 gates: writer's PDF self-check, scripts and greps done; book-check agents, read-aloud and fresh reader deferred (book check: prose needed no change; three book slips confirmed, sharper constants valid; sheet resynced; 2026-11-21)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: split, fit-noise, ghost (animated), bounded-differences (animated), calculus, balls (animated), certificate; 14 files pass self_check and verify-geometry; data/figures.py rerun by the lead (identical), 19/9 and the certificate sum checked; committed by the builder as c32fb8d (2026-11-28). Sheet records the as-built differences
- [x] 5 page: lab adapts iwrzwr Step Weave (rows of random signs) for both acts, rebuilding the prose's draws exactly; act 2 five filters, one passing class each at its fewest labels within 2%, three certificates per filter; menu code and a myth locked until act 2; check.mjs all equal (rerun by the lead); build.py exits 0 (917 formulas, 9 slots), fit.mjs exits 0; check_prose fails only fence 19, the build-it stub; committed by the builder as 426e865 (2026-11-28). Lead: line 641's example moved to B = 3 (checked) so it no longer names the answer; lab paragraphs match the build; sheet records it and corrects the VC route range
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 27. Ch. 27 covering numbers

Folder: `27-covering-numbers/`

- [x] 1 prose and sheet (about 9,400 words, 13 snippets run by the lead; the failing fence is the build-it stub; no book references; written with both rules; 2026-11-20). No exercises in the chapter: three problems written for the lesson. Writer's claims to verify: a lemma's inequality reversed for stretch factors above 1; an example's grid count off; Massart reproved in uncentered form. Align terms with lesson 26 when it lands
- [x] 2 gates: writer's PDF self-check, scripts and greps done; book-check agents, read-aloud and fresh reader deferred (book check: prose needed no change; lemma 27.2 direction and example 27.1 grid count confirmed as slips; a wrong lab gap fixed in the sheet; 2026-11-21)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: cover, grid (animated), chain (animated); 6 files pass self_check and verify-geometry; data/figures.py rerun by the lead (identical), grid numbers checked; committed by the builder as 1fa6a9d (2026-11-28). Sheet records the as-built differences
- [x] 5 page: lab adapts iwrzwr Slice Loupe (a loupe zooming into the chain) for both acts; both predictions reworded (c/16 needs 529 representatives, checked by the lead; δ 0.001 needs about 10% more labels); act 2 six queues, chaining at the rule's depth with the fewest labels within 2%, three signatures each; check.mjs 72 of 72 (rerun by the lead); build.py exits 0 (718 formulas, 5 slots), fit.mjs exits 0, impeccable rendered scans 0; check_prose fails only fence 14, the build-it stub; committed by the builder as f87f6fe (2026-11-28). Lead: lab paragraphs match the build; sheet records it
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 28. Ch. 28 proof of the fundamental theorem

Folder: `28-fundamental-theorem-proof/`

- [x] 1 prose and sheet (about 12,600 words with code, 18 snippets run by the lead; the failing fence is the build-it stub; no book references; written with both rules; 2026-11-20). No exercises in the chapter: three problems written for the lesson. Writer's claims to verify: a lemma (A.2) needs b > 0, which fails for d ≥ 3, so a tangent-line lemma is used; the normal-tail lemma replaced by a Cauchy–Schwarz overlap lemma, fixing a tie mistake for even m; the dimension floor's proved constant is d/(512ε²) while the section heading says 8d/ε² (book/map.md quotes the heading verbatim, which is right as a map); the ε-net Chernoff chain is broken, Chebyshev used instead
- [x] 2 gates: writer's PDF self-check, scripts and greps done; book-check agents, read-aloud and fresh reader deferred (book-checked 2026-11-21; B.11 tie, p.395 typos, dimension floor, eps-net chain slips in sheet)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: ceiling-floor, ceiling-chain, two-worlds (animated), d-coins (animated), symmetric-difference, ghost-swap (animated), eps-net; 14 files pass self_check and verify-geometry; data/figures.py rerun by the lead (identical), the swap count checked; committed by the builder as 6964fbd (2026-11-28). Sheet records the as-built differences
- [x] 5 page: act 1 adapts iwrzwr State Boxes, act 2 Schmitt Memory; act 1 prediction kept (exact 0.369) with the d-coins passage locked until it; act 2 prediction reworded (δ = 0.01 floor 160.94, checked by the lead); eight cases filed at the fewest certified labels within 2%, three filings each, three in a row; check.mjs and lab_data.py --check match (rerun by the lead); build.py exits 0 (919 formulas, 9 slots), fit.mjs exits 0; check_prose fails only fence 25, the build-it stub; committed by the builder as 56cdcd3 (2026-11-28). Lead: lab paragraphs state the new question and filing rules; sheet records the build
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 29. Ch. 29 multiclass learnability

Folder: `29-multiclass-learnability/`

- [x] 1 prose and sheet (about 13,300 words with code, 16 snippets run by the lead; the failing fence is the build-it stub; no book references; written with both rules; 2026-11-20). Writer's claims to verify: the one-versus-all counting step uses |C|^d, false for d = 1, replaced by (|C|+1)^d with kd ≥ 4; the bad-ERM failure holds with probability 1 under the book's distribution, so the Chernoff step is not needed. Whether the conjecture the chapter mentions has since been resolved was not checked. Align its recaps of the binary lower bounds with lesson 28 (now drafted)
- [x] 2 gates: writer's PDF self-check, scripts and greps done; book-check agents, read-aloud and fresh reader deferred (book-checked 2026-11-21; Lemma 29.5 and bad-ERM wording slips in sheet)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: two-choices (animated), natarajan-split, theorem-bounds, disguise, ova-count, difference-vector (animated), good-bad-erm (animated); 14 files pass self_check and verify-geometry; data/figures.py rerun by the lead (identical); committed by the builder as 6be2c02, pushed by the lead after the builder's push was denied (2026-11-28). Sheet records the as-built differences
- [x] 5 page: lab adapts iwrzwr Impression Press for both acts; both predictions reworded (1 of 9 candidate choices achieves all mixtures; the team's ERM at 120 labels is at least 8.8% wrong, checked by the lead); act 2 twelve cases with their own ε and δ, the good ERM at the fewest labels plus up to 3, three in a row; lab_check.mjs all checks pass (rerun by the lead); build.py exits 0 (1,022 formulas, 9 slots), fit.mjs exits 0; check_prose fails only fence 21, the build-it stub; committed by the builder as e314d43 (2026-11-28). Lead: lab paragraphs match the build; sheet records it
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 30. Ch. 30 compression bounds

Folder: `30-compression-bounds/`

- [x] 1 prose and sheet (about 13,700 words with code, 18 snippets run by the lead; the failing fence is the build-it stub; no book references; written with both rules; 2026-11-20). No exercises in the chapter: three problems written for the lesson. Writer's own: proof of a Bernstein lemma part the book skips, Carathéodory with proof, Gilbert's algorithm, the Moran–Yehudayoff 2016 result (verify the citation)
- [x] 2 gates: writer's PDF self-check, scripts and greps done; book-check agents, read-aloud and fresh reader deferred (book-checked 2026-11-21; Lemma B.10 part 1 slip recorded in sheet)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: compress-rebuild, variance, union-over-indices, agnostic-upgrade, min-norm, caratheodory, lift, replay (five animated); 16 files pass self_check and verify-geometry; data/figures.py rerun by the lead (identical), spot values checked; committed by the builder as d81b0ca, pushed by the lead after the builder's push was denied (2026-11-28). Sheet records the as-built differences
- [x] 5 page: lab adapts iwrzwr Compression Atlas for both acts; both predictions reworded (deleting message 1 leaves 3 distinct kept messages; dropping one slot fails 89 of 300 runs); act 2 seven cases, a valid smallest scheme at the fewest labels within 2%, three filings each, three in a row; check.mjs and lab.py --check match (rerun by the lead); build.py exits 0 (834 formulas, 10 slots), fit.mjs exits 0; check_prose fails only fence 19, the build-it stub; committed by the builder as eb72533, pushed by the lead after the builder's push was denied (2026-11-28). Lead: both lab paragraphs match the build; sheet records it
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

### 31. Ch. 31 PAC-Bayes

Folder: `31-pac-bayes/`

- [x] 1 prose and sheet (about 11,600 words with code, 18 snippets run by the lead; the failing fence is the build-it stub; no book references; written with both rules; the series' closing look-back; 2026-11-20). Writer's claims to verify: the book's proof uses a one-sided Hoeffding tail for Δ², run on Δ⁺ instead; Equation 31.2's last '=' should be '≤'. Recheck the look-back paragraph on lessons 26 to 30 (now drafted)
- [x] 2 gates: writer's PDF self-check, scripts and greps done; book-check agents, read-aloud and fresh reader deferred (book-checked 2026-11-21; Exercise 1 counterexample and 31.2 slips in sheet)
- [ ] 3 review stop: user approved the prose
- [x] 4 figures: dial, gibbs (animated), prior-posterior (animated), relative-entropy, tradeoff (animated), proof-map, change-of-measure, special-cases, journey; 18 files pass self_check and verify-geometry; data/figures.py rerun by the lead (identical), D(Q‖P) and the Gibbs risk checked; committed by the builder as 2fe2bc0, pushed by the lead after the builder's push was denied (2026-11-28). Sheet records the as-built differences. All 31 lessons now have figures
- [x] 5 page: lab adapts iwrzwr Phase Aperture (a window's edges and log density) for both acts; act 1 prediction reworded (halving the window adds log 2: 1.6185, checked by the lead) with line 225 locked; act 2 six mail streams where the prior is written before the labels, pass on 19 of 20 weeks and 95% of 1,000, three runs each, three streams in a row; check.mjs all pass (rerun by the lead); build.py exits 0 (592 formulas, 11 slots), fit.mjs exits 0, impeccable rendered scans 0; check_prose fails only fence 20, the build-it stub; committed by the builder as 9153ef0 (2026-11-28). Lead: lab paragraphs match the build; sheet records it. All 31 lessons now have figures and pages
- [ ] 6 learner judge: ready
- [ ] 7 verification
- [ ] 8 delivery: series.md, index.html
- [ ] 9 concept check: mastery confirmed
- [ ] 10 end-of-chapter problems done

Appendices A (technical lemmas), B (measure concentration) and C (linear algebra) are not lessons of their own: each lesson cites and proves what it needs from them, the first time it needs it.

Lesson numbers match chapter numbers. A chapter too big for one lesson splits into `NNa-`, `NNb-` folders; record the split here.

## Session handoff (read this after any context reset)

**Sessions and their archive.** Every Claude Code session that built this series is copied, with its subagent transcripts and the phase 3 scratchpad (builders' number scripts and screenshots), to `~/personal/lessons/_sessions/uml-shalev-shwartz/` (private, outside this public repo; its `README.md` says what each session is and `agents.tsv` lists every subagent with its brief). Reopen one with `claude --resume <id>` from the folder it started in, while Claude Code still keeps it:

| Session | Start in | Work |
|---|---|---|
| `10412219-6ffb-4586-aa42-9a1b7eaa0636` | `~/personal` | 2026-11-20 to 21: setup, prose, reviews, splits, book checks |
| `74d7572a-75c8-4c5d-83fd-cb11de501d99` | `~/personal` | 2026-11-21: short follow-up |
| `6e75637c-1553-4aef-a231-46f1845e9e46` | `~` | 2026-11-27: figures and pages for lessons 2 to 10b, builder briefs, PDF rule |


Everything the user gave this series, so no session loses it:

- **Skills to load:** `klay-learning-ladder` (this series' method; skill folder `~/.claude/skills/klay-learning-ladder`, symlinked from `~/dotfiles/claude/skills/klay-learning-ladder`, changed this session and not yet committed). `artifact-design` only for the page contract. Never `klay-artifact-style` on lessons.
- **Source:** the book PDF (path in Source rule above), read with `pdftotext`; `book/map.md` (chapter pages, sections, all 122 exercises) and `book/notation.md`. Lessons never cite the book.
- **Visual tools, all cloned in `~/.local/share/klay-learning-ladder/` and pinned in the skill's `scripts/ensure.sh`:** diagram-design, stack-diagram (caru-ini), iwrzwr visual archive, three.js, impeccable (pbakaus; layout, typography and critique playbooks, `skill/scripts/impeccable detect`), anatomy, img2threejs.
- **Look:** `tokens.css` (single source of colours, fonts, sizes, spacing, layout), documented in `docs/design-tokens.md`. Fonts chosen by the user: Literata (reading) and Rubik (headings and interface), with IBM Plex Mono for code. Warm off-white palette, blue input, amber accent and wrong values, green success only. Avoid anything that looks like Claude's own interface.
- **Writing rules:** natural teacher voice, easy to read, no robotic style; every term defined first; rigorous proofs; Python snippets beside hard math (the user learns math through code), run and pasted; code lines at most 66 characters; `\varepsilon` for epsilon; no em dashes; curly quotes; no book references in anything the learner sees.
- **Process rules:** tick boxes here with dates as work is done; spawn writers freely; ask before judges, browsers or agent-voice (CPU); the user answers concept checks in chat; no videos in this series; commit only when the user asks.
- **Checks:** `python3 -I _kit/check_prose.py <lesson-folder>` (snippets run, book references, long code lines, em dashes, `\epsilon`), `node ~/.claude/skills/klay-learning-ladder/scripts/fit.mjs <page>` (no sideways scroll), the impeccable detector.
- **Writer brief:** `docs/writer-brief.md` with `{N}`, `{PREV}`, `{CHAPTER}`, `{STORY}`, `{FOLDER}` to fill; each lesson's story is fixed by the previous lesson's cliffhanger.
- **Memories saved:** lessons from the PDF, not memory; writers yes, judges no; the user learns math through Python.

## Deferred (do later)

Skipped on purpose to keep writing and save CPU (user, 2026-11-20: "keep writing, tick so we remember doing it later"). Tick each when done.

- [ ] Lesson 1: the learner's concept-check answers (step 9), then Chapter 1's problems come with lesson 2 (step 10)
- [ ] Lessons 2 to 19: read-aloud pass (`scripts/readaloud.py`), ask before running (CPU)
- [ ] Lessons 2 to 19: fresh-reader judge on the prose, ask before running (CPU)
- [ ] Lessons 2 to 19: book check by parallel agents per section range (writers self-checked against the PDF)
- [ ] Lessons 2 to 19: the user's review stop (step 3) before figures and pages
- [ ] Lessons 2 to 19: figures (step 4) and pages (step 5), then the impeccable pass and `fit.mjs`
- [ ] Lessons 2 to 19: learner judges (step 6), ask before running (CPU)
- [x] Lesson 3: key words aligned with lesson 2; its own Bayes-optimality proof verified step by step (2026-11-20)
- [ ] Lesson 6: decide whether to split into 06a/06b (about 10,400 words), and verify the claimed book error in the uniform-convergence proof's Hoeffding constant
- [ ] Lessons 2 to 19 (and any draft written before 2026-11-20 evening): formula walkthrough pass, every formula read aloud as in lesson 1's risks (the learner's rule above); revision writers, then rerun `_kit/check_prose.py`. Lesson 1 done 2026-11-20; every drafted lesson done or written with the rule (2026-11-20; 13, 17, 20 to 31 were written with it, brief in the session scratchpad as brief-walkthrough.md, a copy of the rule is in docs/writer-brief.md); lessons 5 to 19 next. Writers for 13 and 17, 20 to 25 were told the rule mid-draft
- [x] Lessons 1 to 31: clean-context reviewer (step 1b, `docs/reviewer-brief.md`), all 31 done 2026-11-20. Lesson 4 done 2026-11-20 (walkthrough 7,479 to 12,396; review: 11 findings fixed incl. a wrong 9% that is 6.6% (float error), verdict ready). Lesson 31 reviewed 2026-11-20 (7 findings fixed incl. a look-back that misdescribed lesson 29, an Occam claim lesson 7 rounds differently; look-back rewritten against lessons 26 to 30; verdict ready). Lesson 30 reviewed 2026-11-20 (12 findings fixed incl. the fresh-batch argument credited to lesson 2 instead of 11, and "15 or more" that is more than 15; recaps checked against lessons 2, 8, 9 and 15; verdict ready). Lesson 29 reviewed 2026-11-20 (12 findings fixed incl. overstated claims about what lesson 28 proved, "four strict steps" that are three; terms aligned with lessons 17 and 28; verdict ready). Lesson 28 reviewed 2026-11-20 (13 findings fixed incl. a false "chaining is beyond this course", McDiarmid never recapped, r used for two things; recaps rewritten in lesson 26's terms; opening picks up lesson 27; verdict ready). Lesson 19 reviewed 2026-11-20 (11 findings fixed incl. a false "exact at η = 1/2" claim and the 0-1 loss used 130 lines before its definition; closing leads into lesson 20; verdict ready). Lesson 16 reviewed 2026-11-20 (5 findings fixed incl. an opening that contradicted lesson 15, vocabulary now 50,000 words with the sheet updated by the lead, and a wrong lesson pointer; verdict ready). Lesson 25 reviewed 2026-11-20 (16 findings fixed incl. an opening that ignored lesson 24's smoothing, ridge rewritten in lesson 13's form with numbers updated, clustering credited to lesson 22; verdict ready). Lesson 17 reviewed 2026-11-20 (19 findings fixed incl. five passages broken by mid-sentence walkthrough insertions, a build-it starter that passed by accident, "20 groups" that are 24; verdict ready; split confirmed at "Ranking the inbox", 17a about 14,000 words, 17b about 9,000, with the reviewer's full list of what each half needs in its report). Lesson 14 reviewed 2026-11-20 (10 findings fixed incl. S reused for an open set, now A, and an unsourced w*; opening picks up lesson 13; verdict ready; split proposal 14a through "Fix the bug" about 11,800 words, 14b from "Variants" about 5,100 needing its own opening and concept check). Lesson 15 reviewed 2026-11-20 (4 findings fixed incl. an opening that contradicted lesson 14 and an underived dual update; cut to 15,953 words; verdict ready; split proposal at "Mail that is almost separable", 15a hard-SVM about 5,500 words, 15b about 10,450). Lesson 12 reviewed 2026-11-20 (19 findings fixed incl. a wrong chord-violation example for the step function and a build-it item that broke its own asserts; verdict ready; split proposal before "Is convexity enough?", 12a about 10,050 words with [[lab]], 12b about 7,050 with [[lab-act2]]). Lesson 13 reviewed 2026-11-20 (10 findings fixed incl. E used before explained, "three pieces" that are four; opening matches lesson 12; verdict ready; split proposal before "Strong convexity", 13a about 6,300 words with [[lab]], 13b about 8,400 with [[lab-act2]]). Lesson 18 reviewed 2026-11-20 (6 findings fixed incl. strict concavity at the endpoints via Rolle; lab numbers reproduced; verdict ready). Lesson 26 reviewed 2026-11-20 (12 findings fixed incl. an opening that did not follow lesson 25, and recaps of the ℓ1 penalty and depth 2 networks aligned with lessons 25 and 20; verdict ready). Lesson 27 reviewed 2026-11-20 (13 findings fixed incl. an "exact" 0.404 that was the whole disc, the filter gives 0.375; features renamed ψ to avoid lesson 26's φ; verdict ready). Lesson 21 reviewed 2026-11-20 (8 findings fixed incl. ℝ^d clashing with d experts, now ℝ^n; opening picks up from lesson 20; verdict ready; split proposal 21a realizable case through the VC comparison about 7,100 words with [[lab]], 21b from "When no hypothesis is perfect" about 10,900 with [[lab-act2]]). Lesson 23 reviewed 2026-11-20 (19 findings fixed incl. a wrong lesson pointer and the missing trace-equals-eigenvalue-sum step; opening aligned with lesson 22; verdict ready; split proposal 23a through "Random projection as code" plus "Fix the bug" about 11,000 words, 23b from "Sparse messages" about 6,500). Lesson 24 reviewed 2026-11-20 (16 findings fixed incl. a wrong table entry, invoice 2/4 should be 1/4; verdict ready; split confirmed before "Another assumption: Gaussian clouds", 24a about 12,800 words, 24b about 5,500 with no bug or lab of its own yet). Lesson 10 done 2026-11-20 (review: 13 findings fixed incl. a VC lower-bound proof that covered only one labelling pattern; verdict ready; split proposal 10a through build-it part 2 before "What the vote can express" about 10,800 words needing its own closing bug, 10b from there about 5,000). Lesson 9 done 2026-11-20 (review: 14 findings fixed incl. Cramer's rule unexplained and an underived logistic second derivative; verdict ready; split proposal 9a up to [[lab-act2]] about 11,500 words, 9b from "A junk score: linear regression" about 7,700, closing sections divided). Lesson 6 done 2026-11-20 (review: 13 findings fixed, 8 repeated walkthroughs merged; verdict ready; split proposal 6a sections 1 to 7 plus the ERM code and "Fix the bug" about 9,700 words, 6b growth function through "Closing the circle" about 7,500). Lesson 7 done 2026-11-20 (review: 11 findings fixed incl. a false "compressed source files are prefix-free"; verdict ready; split proposal 7a through "The formal statements" about 9,100 words, 7b from "Lists by the bit" about 6,700). Lesson 11 done 2026-11-20 (review: 12 findings fixed incl. two overstated claims, verdict ready). Lesson 22 reviewed 2026-11-20 (9 findings fixed incl. a false "no ties" note in the k-means trace, verdict ready). Lesson 8 done 2026-11-20 (review: 17 findings fixed incl. a one-to-one assumption missing from the trapdoor proof, verdict ready). Lesson 5 done 2026-11-20 (review: 9 findings fixed incl. two false claims about the ladder table, verdict ready). Lesson 20 reviewed 2026-11-20 (10 findings fixed, verdict ready). Walkthrough passes done: 19 (9,054 to 12,618 words, 11 snippets; opening aligned with lesson 18), 16 (10,127 to 13,373 words, 8 snippets), 14 (12,600 to 16,835 words, 9 snippets; terms aligned with lessons 12 and 13, sheet updated), 15 (12,659 to 16,543 words, 7 snippets; SGD bound aligned with lesson 14, 2ρ²/(λT), example guarantee 0.0375, sheet updated), 18 (9,672 to 12,387 words, 6 snippets; opening aligned with lesson 17), 12 (13,264 to 17,142 words, 9 snippets), 10 (10,918 to 15,924 words, 11 snippets), 9 (12,775 to 20,382 words, 22 snippets; split candidate), 11 (8,580 to 11,380 words, 7 snippets), 6 (10,439 to 17,275 words, 18 snippets), 7 (9,581 to 15,765 words, 19 snippets), 5 (8,233 to 13,021 words, 11 snippets) and 8 (10,346 to 14,624 words, 15 snippets); their reviews running. Lesson 2 done 2026-11-20 (walkthrough 8,156 to 13,102 words; review: 12 findings fixed, repeats cut to 12,790 words, verdict ready). Lesson 3 done 2026-11-20 (walkthrough pass 7,595 to 11,140 words; review: 6 findings fixed incl. the realizability definition, verdict ready). Lesson 1 done 2026-11-20 (13 findings fixed: 6 used before explained, 3 formulas without walkthrough, 3 proof gaps, 1 formula before intuition; page rebuilt, fit OK)
- [ ] After all splits land: repoint every "lesson N" reference in other lessons' prose and sheets to Na or Nb (one agent with the split list; `_kit/split_apply.py` folds each split into series.md, TASKS.md and `_archive/`)
- [ ] Resync every 1-sheet.md with its reviewed 1-prose.md before figures and pages: reviewers edit the prose only, so sheet numbers, story details and assumptions can lag (seen in lessons 16 and 25). One agent per lesson, after the user's review stop
- [x] Lessons 20 to 31: prose drafts (all 31 lessons drafted 2026-11-20) (12 to 19 drafting) (writers; the brief template is `docs/writer-brief.md`)
- [x] Commit the series repo and publish it: github.com/klaygomes/uml-lessons, Pages at http://www.estacouveflor.com/uml-lessons/ (user asked, 2026-11-20). Push with the klaygomes gh account (`gh auth switch -u klaygomes`), then switch back to cleiton-loiola
- [ ] Commit the skill changes in ~/dotfiles (when the user asks)

## Open items

- Figure sizing proposal (lesson 3 figures builder, 2026-11-27): use viewBox 600 wide and 320 phone so 12px text never renders smaller (lesson 1's 720/360 shrink to about 10 to 11px); lesson 1's `figures.mjs` uses inline `font-size:15px` (raw px); add a stroke-width token such as `--line-chart: 2px`; hatching in lesson 3 means "error or unreachable" while the kit README reserves it for "made by the system". Decide once for the series.

- Go-ahead 2026-11-20 (user: "great, you can go"), three phases. Phase 1: split lessons 6, 7, 9, 10, 12, 13, 14, 15, 17, 21, 23, 24 into a/b folders (`docs/split-brief.md`); originals move to `_archive/` once both halves check clean, and TASKS/series rows become 6a/6b etc. Done and folded in: 6, 7, 9, 10, 12, 13. Running (resume by message or rerun the brief `scratchpad/brief-split-N.md`, regenerable from docs/split-brief.md): none. Done: 14, 15, 17, 21. Not started: 23, 24. Phase 2: book check plus sheet resync for every lesson (`docs/bookcheck-brief.md`): done 2 to 5 and 8; then 11, 16, 18, 19, 20, 22, 25 to 31, then each split half. Phase 3: figures (diagram-design) and labs (iwrzwr studies), lesson by lesson from lesson 2.
- Math now renders with KaTeX 0.19.1 (user asked for nicer formulas, 2026-11-20): `math.mjs` defaults to KaTeX, CSS and woff2 fonts vendored in `katex/` (MIT, see katex/NOTICE). Pages pass `--css` to link it. Bold or italic that spans math now renders (prose.py protects math first).
- Every lesson's text and teacher's sheet render to `NN-slug/1-prose.html` and `1-sheet.html` via `python3 -I _kit/read.py` (user asked for sheet links, 2026-11-20); the index links both. Rerun after any prose or sheet edit, then `_kit/index.py`.

- Paused 2026-11-20 by the usage limit, resumed after reset in waves (load rule). Stopped mid-task and resumable by message: walkthrough passes 10 and 11; writers 20 to 27 (20, 22, 24 had partial prose on disk). Resumed first: reviews 2 and 4, walkthroughs 5 to 9. If a later session finds these unfinished, restart each from its brief (scratchpad briefs may be gone: rebuild from docs/writer-brief.md, docs/reviewer-brief.md and the walkthrough rule in the learner's rules).

- Stopped by the user 2026-11-27, work in progress committed unfinished and unchecked: 10a page (builder was writing `lab.html`), 10b page (was writing the lab template; `run.py` holds the new seeded boosting run, replacement table not yet reported), 11 figures (built, not yet rendered or checked). Resume each from `docs/page-brief.md` or `docs/figures-brief.md`; the figure and lab PDF audit for lessons 2 to 10a (`docs/figure-lab-bookcheck-brief.md`) has not started.

- Book-claim rule (user, 2026-11-27): any claim about the book in a figure or lab that the prose does not already state is checked in the PDF first, with its page in the builder's report; both builder briefs carry it. Catch-up: figures and labs built before the rule (lessons 2 to 10a) get a PDF audit, findings applied by the lead.


- Builders commit and push their own folder when their checks pass (user, 2026-11-27), following `docs/builder-git.md`: own folder only, push as klaygomes through a credential helper, never `gh auth switch` (parallel pushes). The lead still rechecks, applies prose and sheet changes, ticks TASKS.md and commits those.


- Load rule (user, 2026-11-20: "you can verify cpu load and manage as you go"): before spawning agents run `python3 -I _kit/load.py`; spawn only on OK (1-minute load under two thirds of the cores and at least 30% memory free), otherwise wait for a running agent to finish. Judges and reviewers are allowed under this rule.

- CPU budget (user, 2026-11-20): spawn writers freely, but no judge agents (learner, diagram or fresh-reader) and no agent-voice read-aloud without asking; they use too much CPU. Learner judge 3 on lesson 1 was already running when this was said.

- Lesson 1: prose and sheet done, all gates run (fresh reader, read-aloud, three PDF book checks, key-word and em-dash greps); findings applied. Approved 2026-11-20, kept as one lesson (about 6,000 words). Figures and page being built by two builder agents in parallel; then `build.py`, learner judge.
- `book/notation.md` and `book/map.md` done. Chapters 26, 27, 28 and 30 have no exercises in the book; for those lessons, step 10 uses problems written for the lesson, marked as such.
- Running in parallel (2026-11-20): lesson 1 figures builder, lesson 1 page builder, lesson 2 prose drafter, lesson 3 prose drafter. Lessons 2 and 3 are prepared ahead; the learner still sees lesson 2 only after lesson 1's concept check.
