# Coverage of lesson 12b

## Where a first reader got lost in the old page, and what changed

| Lost at | Why | Now |
|---|---|---|
| The opening | a wall of 12a reminders before any story | the reminders are one fold; the story starts in eight lines |
| The counterexample | μ, two worlds, four steps of proof and a program before anything to do | two worlds as a scene, a figure, a two-line pencil exercise, the lab; the proof is folded |
| The formula for μ and the cut | symbols arrived before numbers | numbers first (1 in 20,000, −19,900) |
| First lab | two sliders, a toggle, pin, six readout lines, teeth that need a legend | one slider, two curves; label buttons appear after the first move; bounded case moved to the text |
| The bounded case | a second proof right after the first | a guess, two sentences, fold |
| Two definitions with an example each | four blocks in a row | one definition on the main path; the smooth one and the examples in a fold |
| Surrogates | three losses with constants at once | hinge first; the other two in one paragraph, constants folded |
| Decomposition | a long display, numbers elsewhere | formula reader with the program beside it, on B = 1 |
| Second lab | 40 floor bars, hanging bars, a streak rule | one bar, one signature |
| After the win | theory, code, build-it before the next bug | recap, next bug, then “Still not tired?” |

## Every item of the old text

| Old item | Status | Where now |
|---|---|---|
| Opening: certificate, operations’ two questions, colleague | kept | “Count one thing, minimize another” (12a’s 87 steps and 5×10^29 years not retold, the latter is in the pseudocode fold) |
| Requirement 0.36, 3,000 labels | kept | opening |
| Reminders from 12a (ten messages, signed score, 0-1, length, R, convex, losses, Lipschitz, smooth, self-bounded, convex learning problem, certificate) | moved | first fold |
| Learnable, agnostic PAC, ε, δ, true risk | kept | “Is convexity enough?” |
| Reasons for hope (6a, 9a, discretization) and why they don’t apply | kept | same, and the guess’s reveal |
| Claim: one-dimensional regression not learnable; deterministic; coin-flip note | kept | main path |
| Proof: ε = 1/100, δ = 1/2, μ, two worlds, event E, 1 − x ≥ e^(−2x) with its proof, (1 − μ)^m ≥ 99/100, step 3 both cases, step 4 | kept | fold “The full proof”, with readers |
| Excess display, plain meaning, 1.004 example | kept | reader in the fold; “excess risk” defined on the main path |
| Program: μ, 0.995, −0.9999, 4,974.2, 0.25, 0.99 | kept | fold |
| Bounded counterexample, chain, slope 2/μ², program 0.497, 0.812, 0.939 | kept | guess and fold |
| Table 0.956, 0.986, 0.996, 0.999; 0.995; 7.92e6 to 7.92e10 | kept | paragraph after the lab (locked), bounded fold |
| Bound the class, then fix ρ or β | kept | “So bound the weights”, “Two kinds” |
| Definition convex-Lipschitz-bounded | kept | main path, own wording |
| Absolute-loss example | moved | fold “The smooth kind” |
| Hinge halfspaces are (R, B) | kept | main path |
| Definition convex-smooth-bounded, nonnegativity note, square-loss example with √(β/2) | moved | same fold, own wording |
| SGD promise ρB/√m, each symbol, no d, in expectation | kept | “The promise” with a reader (B = 1: 0.0837) |
| m ≥ ρ²B²/ε² | kept | fold (B = 1: 8,400); 18,900 for B = 1.5 is in the week 1 fold |
| 0-1 not convex, NP-hard, definition of convex surrogate | kept | surrogate section, own wording |
| Hinge upper bound proof | kept | main path |
| Ten messages at w°: program, 0.2 against 0.6 | moved | fold |
| Logistic not a surrogate, base-2, square surrogate, constants | kept | main path, constants folded |
| Hinge guarantee, both displays, expectation preserves inequalities | kept | “What the stand-in costs” |
| Decomposition and the three errors | kept | reader; errors named after it |
| Lab world, best 0.05, w° | kept | before the reader |
| B = 1.5 example: (−0.2, 1.1, −1.0), 0.2238, 0.1738, 0.1255, 0.349, 2,546, program | moved | fold “The winning certificate of week 1” after the lab; the main path uses B = 1 so the lab’s answer is not on screen |
| “Is 0.349 disappointing”, 142 against 3 | kept | same fold |
| Algorithm section: Facts 1 and 2 with proofs, β = 2.669, pseudocode, cost, run, table, 0.483 | moved | “Walk down a surrogate yourself”, three folds |
| Build-it challenge, four tasks | kept | fold |
| Tradeoff paragraph | kept in part | recap item 4 (B 1.4 to 1.9, best 1.5, only the hinge); “other weeks keep the best B near 1.4 to 1.5” dropped, the lab shows other weeks |
| What people get wrong, six | kept | after the next bug (locked) |
| Recap, five items | kept, four now | the item on the walk is told in its own section |
| Next bug | kept | same |
| Concept check 1 to 3 | kept | with folded answers |
| Problems 1 and 2 | kept, with folded hint and answer | own wording; Problem 2’s swapped endpoints fixed |

## Formulas without a reader

- 12a’s formulas in the reminder fold (chord, tangent, certificate) and Fact 2: 12a reads them.
- Fact 1: a restatement in a fold.
- The bounded-proof chain: the chain of the step 3 reader with a new rare term.
- The two hinge-guarantee lines: two pieces each, read by the bold sentence after them.

## Fun check, screen by screen

| Screen | What makes it worth reading | The reader feels |
|---|---|---|
| Opening | the certificate comes back unsigned; “just add labels” | there is a bet to settle |
| Bet and guess | one number, what could go wrong? | sure, then curious |
| Two worlds | an opponent who builds the world after hearing your label count | wary |
| Pencil | 19,900 against 1 by hand | that is nasty |
| Lab 1 | try to escape; buy more labels and do worse | beaten, amused |
| Bound the weights | the obvious repair fails too | one more turn |
| Two kinds and the promise | the rule that closes the trap, and a number | relief |
| Hinge and talk | two losses argue | company |
| Decomposition | the first certificate is over the line | a job to do |
| Lab 2 | predict, then find the ball and the label count | earned win |
| Next bug | one label, all the weights change | one more lesson |

## Correction round (mathematician and newcomer)

- All 24 errors fixed. Restored: the β‖x‖² rule (12a fold), “non-separable”, lesson 5’s tradeoff, both surrogate floors and the other weeks’ best B (week 1 fold), and m ≥ ρ²B²/ε², R and B, the three-part split and the step cost (recap).
- Newcomer: floor honesty under “Fix the bug”; w°, B′, E′ introduced; two worlds one at a time; ε = 0.01 set before the lab; claim locked behind lab 1; bar before formula; m formula under “Fix the bug”.
