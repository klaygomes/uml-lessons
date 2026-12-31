# Coverage

## Where a first reader got lost in the old text

| Where | What I did |
|---|---|
| Ten words, a label change, a sign function and a five-bullet definition before any picture | Ten messages and a guess first; labels in two lines; the stump is one formula reader |
| Weights and weighted risk defined before anyone wants them | A guess first ("run it again"), then weights as the way out |
| Weak learnability, a sample bound, a 1/12 proof, a fast stump search and pseudocode, all before AdaBoost | AdaBoost is the third section; the rest moved after it or into the extras |
| Errors, votes and normalizers at once | One at a time: vote, then "double and halve" by hand, then the general update |
| Pseudocode before the hand run | Hand run first; pseudocode in a fold in the extras |
| A long proof between the lab and the fix | Proof in one fold before the desk; three sentences of trick on the path |
| Lab 1: tabs, slider, button, pin, reset, eight legend entries, a wall of text before the guess; guess about round 4 | Question only, then one slider and three legend entries. Round 4 moved to a fold |
| Lab 2: type a number, run, sign, three inboxes in a row, a log scale and a mistake strip | One slider and Sign; two curves on one linear chart; further inboxes optional |
| Three-piece figure needs slivers and eta to decode | New figure (desk): three stumps, three pieces, no sliver. The old one sits with the 1/12 proof |

## Everything in the old text

| Item | Status |
|---|---|
| Opening: ten words, 20,000 labels, deadline, 63%, true risk 0.375 | kept: first section (ten words: four named) |
| Stump, +1/-1 labels, sign with sign(0) = -1, definition, class H_DS | kept: Ten messages (reader, definition) |
| Stump code on x4, x6 (`1 -1 1`, `-1 -1`) | dropped: the stump reader runs the same function |
| Ten messages, table | moved: the stump figure and the programs hold the data |
| Weighted risk, distribution on examples, indicator, L_D = L_S | kept: Make the mistakes expensive |
| Table of all stumps with b = +1 | kept: fold "Try every stump" |
| AdaBoost rounds, epsilon_t, vote, update, final vote | kept: Three rounds by hand (readers) |
| Three rounds by hand, weights 1/16, 1/4, 1/7, 1/28, scores 1.003 and -1.562 | kept: text, readers, fold |
| Empirical risk stuck at 0.2; trace program | kept: fold "All three rounds" |
| Last mistakes weigh half | kept: pencil and Problem |
| Rounds 4 to 12, stumps take turns (was lab 1) | kept: fold |
| Why a distribution over S | kept: When the weak learner fails |
| Strong learning, gamma-weak learner definition, edge | kept: Weak and strong (talk, plain sentence, exact definition in a fold) |
| Lower bound C1 (d + log 1/delta)/epsilon, 16 vs 600, d infinite, ERM_B's two conditions | moved: extras, "Is weak learning easier?" |
| Three-piece class, base class B, claim gamma = 1/12, proof Steps 1 and 2, continuity, agnostic ERM, figure | moved: extras, claim and fold |
| 2,000 random worlds (0.3242) | moved: extras fold |
| F_j, both directions, Theta_j, O(dm^2), update F + yD, sweep figure, brute force check, pseudocode, O(dm) with presorting, build-it 1 | moved: extras, "The stump finder" |
| Theorem, conditions, epsilon_t = 0 | kept: statement on the path, Steps 1 to 5 in a fold |
| Ceiling 0.583, round 13 | kept: reader and text |
| Telescope figure, Z_t, steps, reasons, 1 - a <= e^{-a} | kept: proof fold |
| Product form, edges per round (0.273, 0.437), vote minimizes the ratio, grid search | kept: fold "A sharper bound" |
| Ratio check program (0.8, 0.6614, 0.5151) | kept: fold |
| Per-round factor table (922, 231, 58, 26, 12) | kept: fold "How fast is exponentially?" |
| Union bound, 1 - delta T, confidence boosting, creeping epsilon | kept: When the weak learner fails |
| AdaBoost pseudocode, cost, space, prediction cost, build-it 2 | kept: extras fold (build-it now defines X and y) |
| Desk story, three-piece truth, gamma = 1/6, e^{-T/18}, snippet 40 of 300 | kept: Fix the bug; the 0.0556 snippet dropped (the lab shows the numbers) |
| What people get wrong (three) | kept: extras |
| History, hardness reading | kept: extras |
| Recap, next bug, three concept questions, Problem 1 with hints | kept (question 3 now asks for a million messages, since the lab uses other inbox sizes) |
| Lab 1 tabs, pin, ten-message weight view, constant-edge ceiling curve, product bound | dropped from the lab: the reweight figure and folds carry them |
| Lab 2 streak of three inboxes, log-scale Z_t chart | dropped: one signature plus the question on log growth; Z_T is in "What people get wrong" |

Display formulas without a reader: e^{-T/18} (the theorem's reader with gamma = 1/6); the three-piece cases and ERM's agnostic bound (three pieces, read in prose); the sweep update (two pieces); the telescoping and Step 4 sums inside the proof (the readers around them cover every symbol).

## Fun check, screen by screen

| Screen | Worth reading because | The reader feels |
|---|---|---|
| Opening | a rule that is barely a rule, and a question that sounds like alchemy | curious |
| Ten messages, guess | they can lose | engaged |
| Stump reader | short, familiar as code | at ease |
| "Run it again" | the same stump comes back | amused, then wants the fix |
| Weights and vote | one number at a time | following |
| Double and halve | they compute a champion turning into a coin | surprised, clever |
| Three rounds, figure | 10 of 10 by pencil | pleased |
| Lab 1 | 37% to 3% under their own slider | delighted |
| Weak and Strong | a quarrel | a breather |
| Ceiling | why it was not luck | reassured |
| Desk, guess, figure | three stumps share the blame | the second aha |
| Lab 2 | tonight is perfect and the promise says 253 | suspicious, then in control |
| Next bug | "0.9% of which mail?" | wants lesson 10b |

## After the two reviews (correction round)

Numbered dots without a cut now come before the first guess (figure `messages`). "The old stump scores 1/2" is on the path after the update reader. Weak and Strong are introduced, then taken one promise at a time; the VC argument is only in its fold. The path says the mail's ceiling is 29% against a real 3%, and shows Z on message 4. 103 is worded everywhere as what the bound e^(-T/18) signs, with 97 and 235 where the exact factor is asked about.
