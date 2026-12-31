# Coverage: lesson 11

## Where a newcomer got lost in the old text

| Lost at | What we did |
|---|---|
| Opening ends in a list of goals | Removed. The scene ends on the question |
| First section: a nine-row table with three risks, three symbols at once, then a simulation, a binomial argument and an expectation identity before the lab | Two coin rules and one message first. Table and identity folded. Symbols arrive later |
| The guess "before you read the table" had its answer under it | A real guess with buttons on the two-coin case |
| Lab 1: two sliders, four buttons, a pinned overlay, all gray before the guess | Only the question at first. Then one slider and two buttons; the second slider after the first run of 500; the pin became a small table of runs |
| SRM (uniform convergence, sample complexity, g(d), three logarithms) stood between the bug and the fix | Six lines of story with the two numbers that matter; all of the math folded |
| Hoeffding, definition, theorem and six proof steps on the main path, then a second theorem and proof | One sentence each on the main path; folds hold the rest; one formula reader for the margin |
| The week-1 split numbers were printed right above lab 2 | Moved into a closed fold; lab 2 no longer asks for typed sizes |
| Lab 2 was calculator work and made the third pile look like waste | Redesigned: the reader tinkers, signs the best score, and the month shows how much it flattered. Then one drag seals a pile |
| Curve, k-fold, decomposition, learning curves, code and myths between the win and nothing | Curve stays (lab 2's grids need it). The rest comes after the next bug |

## Every item of the old text

| Old item | Status |
|---|---|
| Boosting, stumps, T as a dial (lessons 10a, 10b) | kept, Stop peeking |
| 300 labels, 100/200, 60 rounds, 33 of 200, 16.5%, 21%, "nobody cheated" | kept, Stop peeking |
| Definition of test set | kept, Stop peeking |
| Definition of model selection | kept, Stop peeking |
| Goals paragraph | dropped: announces the lesson |
| Simulated mail room, Bayes risk 0.10 | kept, Stop peeking |
| h_T, L_S, L_D reminders | moved, fold "Nine of the sixty filters" |
| Nine-row table | moved, same fold |
| T = 9 best, tie at 11 and 23, plateau 0.200 to 0.249, test 0.165 to 0.235 | kept, Two coins |
| 2,000 test sets: 0.188, 0.210, 78% | kept, numbers now from the lab's 20,000 sets: 0.189, 0.211, 78% |
| Winner's curse (lesson 4) | kept, Two coins |
| Binomial count, sixty 20% rules, program, 0.137, 0.124, 0.9996 | kept, Two coins |
| Identity E[N] = sum of tails with its two-message example | moved, fold |
| Candidates not independent | kept |
| Figure winner | kept, caption corrected |
| Lab act 1 | kept, staged; pin replaced by a runs table |
| Two ways forward | kept, after lab 1 |
| H_T = L(B, T), polynomial example | moved, SRM fold |
| Uniform convergence, epsilon, delta, sample complexity, absolute value, "belongs to" | moved, SRM fold (absolute value and membership glosses dropped: earlier lessons and tips) |
| g(d), assumption, reading, 1,498, turn-around | kept, SRM fold, as a formula reader; the turn-around is the proof's first step |
| SRM proposition, weights 6/(pi^2 d^2), three proof steps, union bound | kept, SRM fold |
| SRM rule, figure srm | kept, main path |
| srm_term program and pessimism numbers | kept, fold; two numbers on the main path |
| Validation set definition, validation risk, loss, I.i.d., 0.165 program | kept, hold-out fold, formula reader |
| Validation, hold-out set, partition equals independent draw | kept, main path and fold |
| Hoeffding statement, 0.037, exact 3.2e-04 | kept, fold, formula reader |
| Hold-out theorem, six proof steps, "what is missing from the bound" | kept, fold; statement in words on the main path |
| 500-message exact check (0.0607, 0.0007) | kept, fold |
| VC comparison 0.155 against 0.043, factor sqrt(d) | kept, fold |
| Figure holdout; why the team broke step 2 | kept, main path |
| Candidate set, ERM on V, finite-candidate theorem, proof | kept, main path (idea, margin) and fold |
| 2-epsilon chain, team numbers, program | kept, fold; 0.478 corrected to 0.479 |
| Margin table r = 1, 7, 60, 1000; gentle growth and the trap | kept, guess reveal |
| Figure union | moved, finite-candidate fold |
| Curve definition, table, wobble, three grids, figure, zoom, count every candidate | kept, Look at the whole curve (table and grids folded) |
| Three parts, both guarantees, 1 - 2 delta | kept, Three piles |
| Size formula, 738 | kept as a formula reader with another example |
| Week-1 budget program (1,127, 635, 1,570, 192), figure split | moved, fold below the lab |
| Reuse subtlety, two reasons for a test set, "touch once" | kept, as the talk and the paragraph after it |
| Fix the bug, lab act 2 | redesigned twice: now tinker, sign, see the month, then seal a pile. Old lab numbers (2,500 labels, 0.05, 0.20) replaced by 1,200 training, 30 scoring, up to 1,100 sealed, ceiling 0.30; 95% kept. Grid choice stays in the curve section |
| k-fold, leave-one-out, pseudocode, reading, program, guarantee limits, Rogers and Wagner, stability | kept, after the next bug; figure kfold kept |
| Remedy list | kept |
| Approximation and estimation error, program 1 0.1 0.4 | kept; the three-line program dropped, its numbers are in the text |
| Decomposition, its program and table, underfit and overfit, figure | kept; program now a formula reader on T = 11, other rows in the figure |
| VC counterexample | kept |
| Large-empirical-risk proposition, proof, constant learner program | kept, formula reader |
| ERM escape hatch, optimality conditions, restarts | kept |
| Ambiguous small empirical risk, learning curves, program, figure, rise and fall, extrapolation | kept; program folded |
| Five-step procedure | kept |
| Algorithms, costs, build it, five tasks | kept, folds; answers to tasks 4 and 5 added |
| Four "what people get wrong" | all four kept as questions |
| Recap (six points) | kept, five before the next bug (the richest-candidate point restored); k-fold and diagnosis are their own sections |
| Next bug | kept, retold |
| Concept check 1 to 3 | kept, answers added in a fold |
| Problems 1 and 2 | kept, solutions added in folds; the "hints in chat" line dropped |

Formulas without a reader: the theorem statements whose meaning a reader above them already walked through (hold-out, finite candidates), and the single lines inside proofs, where the sentence beside them says what they do.

## Fun check, screen by screen

| Screen | Why read on | What you feel |
|---|---|---|
| Pull request with a number | Nobody cheated and it is still wrong | hooked |
| Two coins | A guess you can lose, then four rows that settle it | "oh" |
| Sixty 20% filters | 13.7% out of nowhere, runnable | surprised |
| All sixty filters | Find the best and the picked one | curious |
| Lab 1 | Predict, then watch the habit appear over 500 sets | in control |
| Ask a theorem | A sound bound that says next to nothing | amused, relieved to move on |
| Mail that chose nothing | The exact line the team crossed | clarity |
| Charge for all sixty | An honest sentence they could have written | satisfied |
| Guess on 1,000 filters | The margin barely moves | surprised |
| Curve | A grid that never knows what it missed | caution |
| Validation against Test | Two piles arguing for their jobs | smile |
| Lab 2 | The score creeps down, you sign it, the month says otherwise; seal a pile and sign that | progress, sting, win |
| The flat chart | A new mystery | wants lesson 12a |
| Extras | No labels to spare; why a number is bad | for the curious |
