# 13b: coverage of the retelling

## Where a newcomer got lost in the old text, and what was done

| Lost here | Done |
|---|---|
| A page of toolkit (nine definitions and the identity with its program) before anything new | One paragraph on the main path, the whole toolkit in a fold |
| The definition of strong convexity arrived before any reason to want it | New smallest case first: three messages, one swap, two bowls (new figure) |
| The whole argument (floor, two objectives, one example) only appeared as four algebra steps | Said three times before the algebra: in numbers, in three lines, as one inequality with a reader |
| Two rates, two long proofs, in a row on the main path | Each rate has its idea and its statement; both proofs folded |
| Why a fraction of the fit is not yet a rate, and where lesson 12b’s condition enters | Its own paragraph after the smooth rate |
| Three corollaries and a theorem between the tradeoff and the lab | Moved below the ending, under “What lesson 12b was promised” |
| Act 1: a dozen controls and readouts, two drawings, a pin and a comparison line | One question, one button; dials appear after the first swap; one row per setting replaces Pin |
| Act 2: empty charts and locked controls before the prediction | Only the question until it is answered |
| “A certificate with no simulator behind it”, with a counter falling to 0, while the lab’s numbers came from 24,000 simulated retrains | The win says the bound needs no simulator; the lesson says what the lab stands in for and that one night’s loss wobbles by 0.01 |

## Every item of the old text

| Old item | Fate | Where |
|---|---|---|
| Opening: certificate from a simulator, the auditor, 280 swaps, what a certificate may use | kept, numbers from 13a’s current files | No simulator required |
| Toolkit: worlds, loss, risks, RLM, ridge system, three-example world, replace-one, stability | kept | fold in the opening (three-example world: Two bowls) |
| Stable rules do not overfit, inside-out reading, program `0.128 0.128` | kept, now a formula reader | same fold |
| Split: production error = fit + change | kept | opening, one sentence |
| Sag of 0.05w², widths 1 and 2 | kept | A bowl with a minimum steepness |
| Definition of σ-strong convexity, reading, example with equality | kept, formula reader with code | same |
| Figure strong-convexity | kept, floor parabola removed from the drawing (the new two-bowls figure shows a floor) | same |
| Lemma, three parts; kink numbers 4 against 1 | kept | same; numbers in the fold |
| Proofs of parts 1, 2, 3; random-point program; kink program; “no derivative” | kept | fold; the idea of part 3 on the main path |
| Penalty gives 2λ-strong convexity, floor | kept | same |
| At most one minimizer; a minimizer exists | kept | fold |
| Stability inequality, steps 1 to 4, reading | kept, formula reader | How far one message can push; steps in a fold |
| Three-example program `0.5128 1.5385 0.5786`, `0.0526 0.2735` | changed: the reader’s program prints `0.5128 1.5385`, `0.0526 0.2735`; 0.5786 and 0.2419 are in its “Here” lines | same |
| 10,000 swaps program | kept | fold |
| Act 1 lab | kept, simplified (Pin dropped: the rows compare settings; slack and λmΔ readouts dropped) | How far one message can push |
| Lipschitz definition, movement bound, change bound, corollary, reading | kept, formula reader | From a push to a rate; proof in fold |
| Absolute-loss ternary-search program and its numbers | kept | fold |
| Smoothness, quadratic ceiling, self-boundedness with its one-line proof | kept | idea on main path, facts in the proof fold |
| Half square loss: gradient, β = ‖x‖², 0.968, equality, program `0.84 0.1265 0.1265` | kept | fold “Is your filter smooth?” |
| Condition β ≤ λm/2, steps 1 to 4, corollary, reading | kept, formula reader | main path and fold |
| Remark ℓ(0, z) ≤ C, rate 24βC/(λm) | kept | main path and fold |
| Simulation `0.002 0.3451`, `0.1325`, factor 65 | kept | fold |
| Decomposition | kept | Fit pulls one way |
| Claim: more penalty, worse fit, with proof | kept, plus a talk (Fit, Stability) | same, on the main path |
| Fit ceiling by w*, its proof, one-word numbers, program | kept | statement on main path, proof in fold |
| Oracle inequality, Lipschitz | kept, formula reader | same |
| Oracle inequality, smooth; factor 1.192, 0.4463; λ = 24β/m | kept, formula reader | same |
| Tradeoff table and program; figure | kept | table in fold, figure on main path |
| Learnability, convex-Lipschitz-bounded, λ, ρB√(8/m), 8ρ²B²/ε², program, proof | kept, formula reader | Still not tired; proof in fold |
| “Half of 12b’s promise”, no uniform convergence | kept | same |
| Learnability, convex-smooth-bounded, 150βB²/ε², proof | kept | same |
| Theorem: ridge regression learns, proof | kept | same |
| Sample sizes table and program; 183,750 | kept | fold |
| Ridge pseudocode, cost, conditioning | kept | Ridge regression as code (fold) |
| Build-it, four tasks, starter | kept; the harness is now four separate asserts so each reports; answers for tasks 3 and 4 added | same |
| Fix the bug, certificate formula, factor 12.6, budgets | kept | Fix the bug |
| Act 2 lab | kept, slider returns to 0 in the second month; “Simulated nights … 0” counter dropped (misleading); repeated λ costs no week | same |
| Hinge filter gets the same fix | kept | after the lab |
| What people get wrong, four | kept, as questions | Still not tired |
| Recap, five items | kept in four; “when the budget doubles the best λ goes down” moved to the lab’s win message (it is a lab result, and the recap no longer needs a lock) | Signed; lab |
| Cliffhanger | kept, “about six hours” as in 14a | Signed |
| Concept check 1 to 3 | kept, answers folded; one easy exercise added | Check yourself |
| Problems 1 and 2 | kept, hints and solutions folded. Problem 1 gained the condition “answers lie in H” | Problems |

Added: the figure two-bowls, the guess about what stops the jump, the note that RLM restricted to H keeps every proof.

## Display formulas without a reader, and why

- Lemma part 3, the floor for f_S, the movement bound, the fit ceiling: two or three pieces.
- The decomposition: adds and subtracts one term.
- The certificate with 0.968: the same formula as the smooth oracle reader just above it.
- The corollary for smooth learnability and the ridge theorem: three pieces; their numbers are worked in the text and the table program.
- Formulas inside proofs: each step has its “because”.

## Fun check

| Screen | What makes it worth reading | What the reader feels |
|---|---|---|
| Opening | the auditor and the coins | caught out, curious |
| Two bowls | a guess, then three numbers that carry the whole proof | “oh, that’s why” |
| Strong convexity | a sag you can measure; the chord trick for part 3 | it is smaller than its name |
| One message pushes | the reader’s own three numbers as a formula; the lab | a prediction to win |
| Rates | square against line; smooth losses flat near zero; 12b’s promise paid | relief that the algebra can wait |
| Fit and stability | two characters haggle; the bound is wrong about the best λ | amused, a bit suspicious |
| Fix the bug | a target, four tries, a budget that doubles and barely helps | a small fight, won |
| Signed | the auditor signs; six hours | wants the next one |

## Correction round

| Item | Now |
|---|---|
| Both sides of λ | guess, then the valley figure (campaign world, m = 20), before the certificate figure; its program folded |
| Middle wall | main path keeps the movement bound, the two rates as sentences and the certificate; rate statements, proofs, claim, fit ceiling and both oracle corollaries are folded, nothing removed |
| One-word world | introduced on the main path before its first use |
| Two bowls | the subtraction written out; guess holds the rest of the section |
| Month two | slider returns to 0 |
| 12b | “learnable” in full: sentence on the main path, Markov step folded |
| ‖w*‖ remark | back, with the oracle inequality |
| Wording near the book | definition, lemma, corollaries, ridge theorem and problem 1 retold |
