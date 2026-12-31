# Coverage of the rewrite, lesson 5

Main path about 3,750 words up to the extras (4,100 with them), folds about 6,000. “Fold” means a `::: fold` in the named section.

## Where a first-time reader got lost, and what changed

| Old place | What goes wrong | What I did |
|---|---|---|
| Opening | Three long paragraphs before anything happens | A complaint, Theo’s answer, the question |
| “Where we stand” | A wall of recap, two sample-size formulas and code before the story | Gone from the path. Terms arrive where the duel needs them; the rest is a fold |
| Duel | Expected true risk, 16 targets, tuples and code at once | Guess the worst target, count 16 draws in a two-row table, then a two-row table of averages; code folded |
| Lab, act 1 | Four rules, a slider, pin and reset at once; long notes | Rules only; `m` and pin appear after a second rule is tried; notes and messages shortened |
| Twins | Figure on a new eight-message world, two targets of eight cells each | Redrawn on the duel’s four messages |
| Max, average, min | Two averages nested, met as a 16 by 16 grid inside step 3 | A 2 by 4 grid the reader fills in first; the big grid stays in the proof |
| 1/4 to 1/7 | Algebra and Markov’s inequality cold | A guess, then seven equally likely runs counted by hand |
| Theorem | “For every learner there exists” met as a formal statement | Point in one bold sentence, a talk with Theo about who moves first and why a tie-breaker is a bias; statement at the top of the proof fold |
| Seven-step proof | On the main path, the longest stretch | One fold, announced as skippable, a formula reader per formula |
| Ladder | Table of answers at 50 labels and the tradeoff figure before the lab | Lab first; the figure unlocks after the 50-label round, the budget table after all four |

## Point by point

| Point | Status | Where |
|---|---|---|
| Theo’s pitch, universal filter, lesson 1 rat | kept | Theo’s filter that believes everything (rat moved to Two errors, one budget) |
| Lesson 1 left a gap: a lucky or clever tie-breaker | moved | Theo’s “give me a cleverer way”, and the talk |
| Universal learner question | kept | Opening; restated in the proof fold |
| Task, domain, true risk, its formula and snippet, four-message example | kept | Fold “Rusty on…” (reader) |
| 0-1 loss, i.i.d., training sequence | kept | Same fold |
| ERM, both sample sizes, 51 and 1,154, PAC learnable | kept | Same fold |
| Duel setup, target | kept | A duel on four messages |
| Memorizer against “all junk”, 16 sequences, 9/16 | kept | Guess reveal |
| `expected_risk` as the average over sequences | kept | Code fold; reader in step 2 |
| Majority, 0.375 on FREE | kept | A duel |
| All-16-targets program and output | moved | Code fold under The twins |
| Both average 0.28125 | moved | Table at the top of The twins, after the lab’s prediction |
| Lab act 1 world, rules, 4,096 sequences, prediction | kept | Lab: beat the adversary |
| Tie at 0.2931, every rule has a bad target | kept | The twins (locked until the prediction) |
| Twins argument, lesson 1’s flip, any learner | kept | The twins |
| Seen-message errors only make it worse | kept | The twins |
| At most m distinct, at least 1/4, maximum at least average | kept | The twins; No learner wins everywhere |
| (1 − 1/2m)^m, 9/32, brute force, limit 0.3033, e^(−1/2) | kept | Fold “Why the lab said 0.2931” |
| Theorem, both parts, all conditions, determinism | kept | Proof fold, first block |
| Quantifier order, realizable, ERM over {f} with no examples | kept | Talk, the paragraph after it, proof fold. The name “ERM over {f}” became “a learner that expected it” on the path |
| Symbol-by-symbol reading of the theorem | dropped as a list | The bold sentence and the symbol paragraph in the fold carry it |
| Duel as the theorem in miniature, `1.0 True` | kept | Proof fold |
| Step 1: C, T, D_i, risk formula, both snippets | kept | Proof fold, two readers |
| Step 2: k, S_j^i, expectation | kept | Proof fold, reader |
| Step 3: max, average, min, grid program | kept | Proof fold, reader and the averaging figure |
| Step 4: p ≥ m, three expressions | kept | Proof fold, reader |
| Step 5: catch rate | kept | Proof fold, reader |
| Step 6: pairing, indicator sum, catch rate 1/2, random-learner check | kept | Proof fold |
| Restriction from X to C, extension of f | kept | Proof fold, “From C back to all of X” |
| Step 7, Markov, tightness of 1/7 | kept | Proof fold; the seven tickets on the path. Its snippet (q at equality) is now the reader of step 7 and the tickets |
| What the theorem does not say | kept | After the talk |
| Infinite domain, class of all functions, definition, corollary, proof | kept | Theo’s filter on real mail; fold |
| Prior knowledge is the way out; how rich should a class be | kept | Same section |
| Small decomposition case, 0.5 = 0.25 + 0.25 | kept | Two ways to be wrong |
| ERM, argmin, decomposition formula | kept | Reader. The argmin symbol became “a hypothesis ERM picks, one with the fewest mistakes” |
| What each error depends on, monotonicity, nonnegativity, Bayes floor, footnote on excess risk | kept | Two ways to be wrong; Two errors, one budget |
| Estimation bound, numbers, Hoeffding, union bound, chain, representativeness | kept | Fold “The estimation error bound”, two readers |
| Log of the class size, 256 log 2 | kept | Path (one sentence) and the two folds |
| Eight features, points, ladder, cells, 2^(2^k), chain, snippets | kept | A ladder of classes and its fold. The chain formula is inline in the fold, without a reader: it has one relation, repeated |
| Table learner, ties keep, memorizer at k = 8 | kept | A ladder of classes |
| Approximation errors per rung, “L alone doesn’t help” | kept | Fold; the lab shows the floors |
| Table at 50 labels, simulation, bound at 50 and 5,000 | kept | Fold “Every rung at 50 labels” |
| Tradeoff, overfitting, underfitting, budget table, 1,000 labels | kept | Two errors, one budget |
| Bayes optimal predictor, the lab knows the truth, lessons 7a and 11 | kept | Two errors, one budget (“later on”) |
| Lab act 2 | kept | Fix the bug |
| TableERM, Adversary, costs, run counts | kept | The two algorithms |
| Build it yourself, four tasks | kept | Extras, plus a new solution fold (run, asserts pass; task 4 gives 3, 4, 5, 6 for three seeds) |
| What people get wrong, four items | kept | Extras |
| Recap, five points | kept | Recap |
| Spam-score threshold, newsletter and prize claim example | kept, shortened | The next bug. The two-rule snippet (h_0.5, h_0.8) is dropped: lesson 6a builds that class from scratch |
| Concept check, three questions | kept | Extras, now with folded answers |

## Figures and labs

- `pairing`: redrawn on four messages. `decomposition`: the labels no longer name the pigeon and the rat. `tradeoff`: caption and step notes corrected (estimation error does not rise on every rung, and approximation error stays at 0.188 from rung 1 to 2). `averaging`: unchanged, now inside the proof fold.
- Lab act 1: `m` and pin wait for a second rule. Act 2: the 50-label win opens the tradeoff figure; Reset now also works after a win.

## Fun check, screen by screen

| Screen | What makes it worth reading | What the reader feels |
|---|---|---|
| Opening | The cruise in the inbox, Theo not worried | He might have a point |
| Duel, guess | You are the attacker | I found the hole |
| Majority and the two averages | Two different learners, same number | That can’t be chance |
| Lab 1 | Try to break the tie | It really is stuck there |
| Twins | One flipped box explains it | Oh, that’s why |
| Eight-cell grid | Invent your own learner and lose | I did the proof myself |
| Seven tickets | How rare can disaster be | Small win |
| Theorem and talk | Theo admits you both bet | Satisfaction |
| Real mail | His best argument backfires | Grin |
| Two ways to be wrong | Half the mail wrong, two culprits | Clear |
| Ladder and lab 2 | Four rounds against Theo | I want the next rung |
| Two errors, one budget | The rat’s line, the unlocked picture | I already knew this from the lab |
| Next bug | Infinitely many rules that still learn | One more |

## After the two reviews

- The duel holds everything after the first guess until it is answered, counts majority’s 0.375 in a three-row table, and ends on Theo’s claim that majority is better on the whole, which lab 1 then tests. The tie with the duel’s two learners is told after the prediction.
- The theorem waits behind the seven-runs guess; the seven runs are now introduced as lottery tickets.
- The end of the challenge (no win for Theo, best rung per budget) opens only after four rounds.
- Lab 2 asks about round 1’s 20 labels, and one button trains a rung with its neighbors.
- Theorem, steps 1 and 2, and the corollary retold away from the book’s sentences. Restored: zero approximation error when realizable, why a bigger class cannot raise it, why estimation error is nonnegative.
