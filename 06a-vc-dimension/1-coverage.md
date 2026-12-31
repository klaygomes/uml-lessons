# Coverage, lesson 6a

## Where a first reader got lost, and what changed

| Old text | What happened |
|---|---|
| The opening had a formula, five bullets, two programs and the 64-bit argument before the question | One formula with a reader, the question on the first screens, the 64-bit escape in a fold |
| The threshold proof (strips, limits, union bound) came first, before the idea of the lesson | The count on two messages comes first. The strips come once the reader knows why they want a number |
| Restriction: symbol first, then the example | Guess "3 pairs, not 4" first, then the symbol, then the definition |
| Restriction, shattering, corollary, VC dimension in one run | One idea per section, a talk (Count, Shattering) between them, a pencil for intervals |
| Four classes, two more classes and six programs in a row | Intervals on the main path; rectangles, finite lists, knobs and sine in folds |
| Lab 1: four classes, a plane, pin, a table of records, four goals | One question, three classes on a line. Rectangles have their own lab in their fold. Pin, table and goals dropped |
| The lab that fixes the bug came after the theorem, the arrows, ERM pseudocode and build-it | Theorem stays (short), arrows and price folded, ERM and build-it after the next bug |
| Newsletter claim, proof and 148 sat locked above the lab | After the lab: a short plain “why”, recap and next bug, locked until the win (or “Just tell me how it ends”). The claim and proof are a fold under the ending. The panel no longer states the smallest certifying number |
| Second round: answers under both guesses; corollary and six-item list in one wall; lab opened as a grey panel | Each guess holds the rest of its section; the point first in plain words, the six in a fold; labs open with their question only |
| "Restriction figure" also showed the one-point set | One point per figure: 3 of 4 only |
| Interval proof had no picture | New figure `ends` |
| Theorem map said "next lesson" | "later on" |

## The old text, item by item

| Item | Fate | Where / why |
|---|---|---|
| Spam score in [0, 1], rule "junk if above t", works with few dozen labels | kept | opening, now the teammate's pull request |
| Launch review, finite-class guarantee, its symbols, 4 rules give 44 | kept | opening, formula reader |
| 10% risk, 5% unlucky sequences | kept | reader steps delta, eps |
| Infinite class: guarantee asks for infinitely many labels | kept | opening |
| Agnostic numbers 254, 2403, 4621 | corrected, moved | escape fold: 1,016, 9,611, 18,483 (learning needs 2 log(2H/δ)/ε²) |
| Program of realizable and agnostic columns | dropped | replaced by the reader's program and the numbers in the fold |
| 64-bit trick, 948, 128 bits doubles, reviewer's refusal | kept, moved | fold "The obvious escape" |
| Lesson 5: all functions not learnable | kept | opening |
| Domain, h_t, indicator, t = 0.6 examples 0.3/0.6/0.75, H_thr | kept | "Two messages, three answers" |
| Program printing [0, 0, 1] | dropped | the sentence gives the three answers |
| Realizability, true risk, S, i.i.d., ERM, h_S | kept | "How many labels, then?" |
| PAC learnable, sample complexity | kept | after the infinite-VC theorem; after the threshold claim |
| No single score has positive probability | kept | assumption before the strips, and in both claims |
| Claim m ≥ log(2/δ)/ε, ceiling, "two rules" comparison, 30 and 74 | kept | claim with reader |
| Strips figure, interval notation (a, b] | kept | figure on main path, notation in the proof fold |
| Probability-of-a-strip notation | dropped | said in words ("a share ε of the mail") |
| Proof: a0, a1, infinite ends, b0, b1, consistency, where wrong, two strips, (1-ε)^m, union bound | kept | fold, five steps |
| Display bound and program 0.0424 0.0498 0.0996 | kept | reader in the proof fold (prints 0.0498 0.0996; 0.042 in the text) |
| Worst-learner simulation 0.08507, exact 8.35% | kept | fold |
| Restriction definition, one threshold per gap, missing (1, 0) | kept | guess reveal, definition, reader |
| Restriction program over {0.3} and {0.3, 0.7} | replaced | reader program; one-point case in "Shattered, or not" |
| Shattering definition, one point yes, two no | kept | "Shattered, or not" |
| No-Free-Lunch recap, corollary, proof, sixteen-messages example | kept | "When a class can say anything"; proof and example folded |
| "An explanation that can explain anything" | reworded | same section |
| VC definition, name, infinite VC theorem and proof | kept | main path |
| "Discovered this characterization in 1970" | corrected | "studied this measure in the late 1960s" |
| Two-sided proof recipe | kept, extended | adds why larger sets then fail too |
| Intervals: definition, 2 yes 3 no, endpoints irrelevant | kept | main path and pencil answer |
| Values 0.3, 0.5, 0.9 through h_{0.4,0.8}; program "4 of 4" | dropped | the definition and band example carry it; pencil program kept for 3 points |
| Rectangles: definition, spam/reputation rule, 1 0 0, diamond, five points, figure, brute force True 0 | kept | fold, with its own lab |
| Finite classes ≤ log2, lesson 1's 4 rules, 17 1 4.09 | kept | fold |
| Unions, 4096, memorizer | kept | main path; program folded |
| VC vs parameters, sine class | kept, extended | fold, now with the full proof (binary digits) |
| Sines 0.84, 0.91, -0.76, -0.96 and its program | replaced | by the proof's program (256 of 256) |
| Lab 1 prediction, grid, point buttons, drag, keyboard | kept | `lab`, `lab-rect` |
| Lab 1 pin, records table, goals, jump link | dropped | too many controls for one question |
| ε-representative, lesson 1's 25%/50% gap, UC, 200 scores 0.035 | kept, moved | fold "Uniform convergence, seen on 200 scores" |
| 0-1 loss, agnostic PAC, ERM reminders | kept | theorem section |
| Fundamental theorem, six statements | kept, moved | point on the main path, exact list and map figure in “The full statement, all six faces” |
| "Six properties, one statistical, three learners, one combinatorial" | corrected | four statements are about learners |
| Quantitative theorem, constants, three bounds, 1598 80 120 | kept, moved | fold, with a reader |
| "The argument's 74 fits that picture" | dropped | unknown constants make any number "fit" |
| Later proof; next lesson's weaker bound | kept the first | the second is lesson 6b's business |
| Scope caveat | kept | price fold |
| Theorem map figure | kept, moved | in the full-statement fold |
| Arrows 1-2, 2-3, 3-4, 2-5, 4-6, 5-6; plan for 6-1, Sauer, effective size | kept, moved | fold "The six short arrows" |
| ERM pseudocode, both explanations, costs, lesson 2 comparison | kept, moved | "ERM on the score line" |
| Build-it challenge, three tasks | kept, extended | adds a solution fold |
| Fix the bug: newsletters, three classes, budget 160, certified | kept | "The newsletters take the top" |
| Interval claim, proof, risk formula, 148, simulation 0.00433, division of labour | kept | fold “The interval certificate”; the idea on the main path after the lab |
| Misconceptions (3) | kept | two listed, "parameters" is the knobs fold; one added ("bigger is safer") |
| Recap (5 items) | kept, shortened | ERM cost item lives in its fold |
| Next bug | kept | "The next bug" |
| Concept check 1, 2 | kept | with folded answers |
| Problems 1, 2 | kept | with folded answers; "hints in the chat" dropped |

Formulas without a reader, and why: h_t, h_{a,b}, |H_C| = 2^|C| (one comparison or count), VCdim ≤ log2|H| (two pieces), the sine (argued in words).

## Fun check

| Screen | What makes it worth reading | The reader feels |
|---|---|---|
| Pull request | "Certified how?" and an old formula that answers "infinitely many" | caught, curious |
| Two messages | guess: infinitely many rules, how many answers? | "oh, only three" |
| Shattered | Count and Shattering quarrel; three points by hand | clever |
| Lab | predict 11, hunt the missing labelling, drag dots | playing |
| Say anything | the class that never fails is the worst one | surprised |
| The theorem | six boxes, one property | impressed; dense, but short |
| How many labels | guess, then two strips trap the cut-off | "that's it?" |
| Newsletters | the truth moves, the manager has a budget, ship or lose | tense, then a win |
| After the win | why the winning number was 148, in one breath | satisfied |
| Next bug | five million careless clicks | wants 6b |
