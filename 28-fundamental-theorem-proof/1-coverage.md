# Coverage of the rewrite, lesson 28

Main path about 2,100 words up to the extras, formula reader steps not counted. “Fold” means a `::: fold` in the named section.

## Where a first-time reader got lost, and what changed

| Old place | What goes wrong | What I did |
|---|---|---|
| Opening | A long recap and three numbered promises before anything happens | The auditor, two numbers, one sentence in two halves; vocabulary in a fold |
| “What exactly must be proved” | Seven definitions in a row | The words are a fold; ceiling and floor are defined in the opening |
| Ceiling first | Lesson 26’s three tools, four steps and a lemma before any payoff | Order flipped: the detective game first, the hardest proof last |
| One message | Majority vote simulated before the reader has guessed anything | A guess, then a game played by hand |
| Overlap | Stated as an abstract inequality over all label vectors | Two labels, a table of four lists, “the second label bought nothing”, then the formula |
| d coins | A simulation, a risk identity and four steps on the path | The picture in words, the lab, the result, three sentences of proof; the rest folded |
| ε-nets | Definition, theorem and two claims in a row | Why clean is cheaper, picture, definition, theorem with a reader, ghost idea in one paragraph |
| Noisy ceiling | The longest stretch of symbols in the lesson | Told as one story with numbers (few lists, little luck, small gap); exact chain and figure folded |
| Lab 1 | Gray controls, empty chart and legend before the question; many controls | Only the question before the guess; extra dials behind “More dials” |
| Lab 2 | Copy a number from a program into a box | Stamp seven claims: sign, reject, can’t tell |
| Ending | Summary figure with the lab’s answers above the lab | Figure moved below the lab and locked until the certificate is signed |

## Every item of the old text

| Old item | Now |
|---|---|
| Auditor’s question, research team, filter of 6a, certificate 76 and 500, constants set to 1 | kept, opening; the research team is “the question from the review” |
| Code for the shapes (500, 76) | kept, opening fold |
| Three promises list | moved: the two halves sentence, and the sections themselves |
| Definitions: class, VC dimension, shatter, training sequence, risks, best in class, estimation error, miss, agnostic PAC, sample complexity, realizable, ceiling, floor, log and e | kept, opening fold (ceiling and floor also in the opening) |
| Ceiling and floor figure | moved, “What you’ve got”, locked until the stamps; a numberless picture, “meet”, sits before the lab |
| Plan: ε-representative implies ERM good | kept, “Step 4” fold, and the idea in the noisy section |
| Loss vectors, random signs, Rademacher complexity, its reading, the one-example value 1/2 | kept, “Lesson 26’s three tools” fold, now with a formula reader |
| “Mistakes on the + half minus the − half” reading of the sum | dropped: lesson 26 teaches it, and it is linked |
| Generalization bound, McDiarmid, radius snippet | kept, same fold (reader added) |
| Massart’s lemma | kept, same fold, now in lesson 27’s form (longest length instead of distance from the mean; both give √m) |
| Chain figure | kept, Step 4 fold, with an ε/2 box |
| Step 1: bijection, Sauer, 37/37/118.2 | kept, “Steps 1 to 3” fold |
| Step 2: √m bound, brute force 56/0.308/0.897/1.022 | kept, same fold |
| Step 3: both sides with −ℓ, union bound, table of gap bounds | kept, same fold |
| Step 4: tangent-line lemma with proof and picture numbers, solving, uniform convergence ceiling, noisy ceiling, snippet | kept, “Step 4” fold; noisy ceiling also on the path with a reader |
| What the ceiling does not prove (extra log, chaining, covering bound) | kept, noisy section and “What you’ve got” |
| Two worlds story, guess at 10 labels | kept as the detective case, guess at 100, lab |
| Simulation of the vote | kept, fold |
| Two-worlds figure | kept |
| Worlds, risk, risk gap, guessing rules, learners with coins | kept, confidence-floor proof fold |
| Step 1: max ≥ average ≥ overlap | kept, on the path (reader) and in the fold (steps) |
| Overlap lemma with three-step proof, B for m labels | kept, lemma fold (reader added) |
| Exact overlap check | kept, same fold |
| log(1−x) ≥ −2x and the exponential form | kept, same fold |
| Confidence floor theorem, ε′ strictness, last inequality, snippet | kept, statement on the path, proof fold |
| d coins story, balance beams | kept, “Ten coins at once” and the lab |
| d-coins figure and simulation, threshold 31.25 | moved, fold “The ten coins by simulation” |
| Worlds, risk identity with proof and check | kept, d-coins proof fold |
| Steps 1 to 4, majority optimal (256 rules), Jensen, bounded-average lemma | kept, same fold |
| Dimension floor, constant 512 remark | kept, on the path |
| Both floors, C₁ = 1/1024, snippet | kept, reader on the path, gluing fold; uniform-convergence floor added |
| Mistake region, symmetric difference, figure | kept |
| is_eps_net simulation | kept, fold |
| ε-net definition, theorem, figure | kept |
| Claims 1 and 2, Chebyshev, swap, figures, snippets, completion, failure bound | kept, proof fold (ghost-swap figure on the path) |
| Same VC dimension for mistake regions, clean ceiling and proof | kept, fold; the idea on the path |
| Majority vote pseudocode, cost, build-it, four tasks | kept, extras fold; task 4 has its answer |
| Fix the bug: all numbers in one program | kept, extras fold (it gives the lab away) |
| Lab act 1 | kept, simplified; a detective mini lab added |
| Lab act 2 (file two budgets) | replaced by the stamping lab: the same two ceilings and floor, as judgments |
| Four misconceptions | three kept in “What people get wrong”; the fourth (not the theorem as stated) is said in “What you’ve got” |
| Recap, five items | kept, four items |
| Next bug: hundreds of folders | kept, “300 folders” as in the story |
| Three concept questions, three problems | kept; answers, hints and solutions folded |

## Formulas without a reader

The displayed steps inside proofs are one line of a chain each, so they carry a `Tip:` instead. The detective’s bound ½(1 − √(1 − e^(−2mε²))) has a tip: its pieces are read in the lemma fold.

## Fun check

| Screen | What makes it worth reading | What the reader feels |
|---|---|---|
| Auditor | A deadline and two numbers somebody made up | caught out, curious |
| Detective case | A bet on a slightly bent coin | “easy” |
| Detective lab | Losing with 10 labels and with 100 | surprised |
| Why nobody does better | The second label buys nothing | “wait, really?” |
| 25 times the flips | 51 against 49 | gets the rate |
| Ten coins | The opponent gets ambitious; a prediction | wants to beat it |
| Clean mail | A net that only has to catch | relief, this is easier |
| Ghost | A batch nobody collects | amused |
| Noisy mail | Three moves, and an honest warning | braced, then through |
| Stamps | Seven claims, two of them traps | a judge, not a clerk |
| Folders | 300 labels break the tool | wants the next one |
