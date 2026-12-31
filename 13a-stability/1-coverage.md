# 13a: coverage

## Where a newcomer got lost in the old lesson

| Where | What was done |
|---|---|
| Opening asked four questions at once, then announced the lesson | One scene, one question: can a learner sit still |
| World, loss, true risk and a proof of the true-risk formula arrived in one block with symbol lists | Two formula readers; the derivation and simulation are folded |
| “Curvature” appeared with a second-derivative formula before any picture | Told as walking on a landscape first, then a reader |
| Act 1 showed a λ slider before λ existed, and a locked, gray lab before the guess | Only the question before the guess; slider appears after the first move |
| Penalty, Tikhonov, argmin, SRM and stabilizer in one long section | Price story, statement, smallest case in one reader; SRM and stabilizer as two questions |
| Ridge gradient, invertibility and expansion on the main path | One reader for the system; derivation and proof folded |
| The identity arrived with S, z', i, U(m), S^(i) together, after a ridge computation | The reader first swaps by hand in a two-message world and fills 16 cells; the theorem then names what they did |
| Proof’s key step (exchanging two positions) was only text | Two-sentence trick and a figure; full proof in steps, folded |
| Definition, constant learner and fix ran together | Own section with a talk |

## Old text: kept, moved, dropped

| Item | Fate |
|---|---|
| Link to 12b, nightly retrain, 20 messages, 3 replaced, week’s numbers (2.2, −8.2, −2.2, −5.9, −0.3 to 11.8, 0.384, 0.632, 0.387) | kept, Sit still |
| “Junk score of 9b” | dropped: 9b’s junk score is a percentage of clicks, this filter has ±1 labels; the inherited tip would be wrong |
| Campaign world, draw rule, unit ball | kept, Five words |
| Half square loss, one-message example 0.612, 0.0753 | kept, reader |
| True risk formula, 0.32036, best 0.2994, 0.320, zero 0.5 | kept, reader |
| Expectations derivation, 4.008c² − 2.4c + 1, brute force 0.321 | moved, fold |
| ERM week table | kept; totals 1.62, 1.61, 1.58, 1.52 to 1.70 are the guess’s reveal |
| Curvature formula, 0.814, 0.0019, 400 times | kept, reader |
| Five-word direction estimate 0.89, 0.8 | kept in the reader (“about 0.9”, “about 0.8”) |
| q about 400 adds about 0.3; ERM average 0.427 | kept |
| Valley, penalty, replace-one figures | kept; replace-one moved into the fold with the ridge swap; its note about which weight saw z3 was reversed and is fixed; penalty now λ = 0.02 |
| Act 1 lab, its prediction | kept, “Pin this” dropped (a second readout with no question) |
| Price example with 0.1 (38.9, 0.045) | changed to 0.02 (7.8, 0.009), see sheet |
| RLM definition, R, Tikhonov, λ, norm, regularization parameter | kept |
| Prior belief, MDL comparison | kept, reworded |
| Three-example grid search 0.4967, 0.513, 0.4658 | kept, reader |
| Regularized objective f_S | kept |
| Penalty curvature (0.2019, 1.014 at λ = 0.1) | main path at 0.02; 0.1 values in last fold |
| SRM over nested balls; stabilizer reading | kept, questions block |
| Ridge definition, gradient, system, A and b, shared letter A | kept; gradient in fold with a reader |
| Claim: invertible, eigenvalues ≥ 2λm, unique; PSD proof; exact expansion; λ‖Δ‖²; pseudoinverse remark | statement and point kept on main path, proof in fold, nothing dropped |
| Week code (Gauss–Jordan) and λ = 0.1 table, average 0.338 | code folded (runs λ = 0 and 0.02); 0.1 table in last fold |
| Overfitting definition, gap, 0.202 vs 0.632, expected risks vs 1 − δ | kept; the pointer to the problem that converts expectation to probability dropped here (it is 13b’s problem) |
| S^(i), replace-one change, “at least 0 for a sensible learner” | first two kept; the remark dropped (the grid shows changes of 0 and no negative ones, and it is not a theorem) |
| Theorem, its assumptions, deterministic, expectations exist | kept; added “or finitely many possible examples”, since the half square loss is unbounded |
| Proof: true risk, swap, empirical risk, subtract | kept, fold, four steps |
| One-word world 0.128, 0.384, 0.256, program | moved, fold |
| Definition of on-average-replace-one stability; decreasing ε; rate example 2ρ²/(λm) = 0.32 | definition kept; example folded |
| Constant learner, fit and stable, λ as dial | kept, talk |
| Promises 0.03 and 0.34; split of the production error; 0.240, 0.184, 0.424, 0.425; program | kept, reader |
| Act 2 lab | kept |
| “Holds for the hinge filter and any learner” | kept, questions |
| Three misconceptions | kept, questions below the ending |
| Recap, auditor, next lesson | kept |
| Concept check 1 and 2 | kept, now with folded answers |
| Problem 1 | kept, with folded hints and answer |

## Formulas without a reader

Half of the display formulas with few pieces (the ridge objective, S^(i), the definition’s inequality inside its statement, which is the theorem’s right side again, and the three-bracket split in the problem’s answer, which is one add-and-subtract) have none.

## Fun check

| Screen | Why read it | Feeling |
|---|---|---|
| Sit still | a filter throwing its weights around | what is going on? |
| Five words | a whole world small enough to compute | I can hold this |
| Week guess | spot what stays still in a mess | I saw it |
| Valley | walking on the landscape | oh, that’s why |
| Act 1 | one message moves “free” how far? | surprise |
| Price | send the learner the bill | clever |
| Ridge and the calm week | before and after | relief, and a doubt |
| Swap grid | do it by hand, then two columns land on 0.5 | no way |
| Theorem | names what I just did | pride |
| Talk | the zero filter being smug | a smile |
| Act 2 | three campaigns, four measurements | a game to win |
| Auditor | your proof is about a simulator | one more |

## Correction round (after the mathematician and the newcomer)

| Change | Where |
|---|---|
| Opening names the learner that retrained (least squares, two weights, no bias term) | Sit still |
| Picture before the curvature reader; the rest of the guess’s section waits for a choice | Five words |
| Ridge shows the week first, then the system; claim with eigenvalues moved into the proof fold | Ridge regression |
| The swap argument is on the main path in three moves, picture first; holds for every learner; no uniform convergence | What a swap measures |
| Intuition “at least zero, large smells like overfitting” restored | Swap one message |
| Stability told in words before the definition; U(m) explained beside it | Steady isn’t the same as good |
| Split formula read on the two-message world; campaign program folded, numbers as a table; ties handled | Fix the bug |
| SRM reading folded (kept in full) | Put a price on size |
| Fan labels beside their own lines; no dead end in act 2; first prediction hidden after campaign 1, a second one for campaign 2; every message names the next step | labs |
