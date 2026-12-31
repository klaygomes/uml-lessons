# Coverage: Convexity

## Where a newcomer got lost in the old text

| Lost | What was done |
|---|---|
| The opening packed Sauer’s sum, VC dimension and a program before the question | The story keeps one sentence and the number; the sum is a fold with a formula reader |
| Worked example 1 reminded inner product, signed score, loss, indicator, empirical risk, ran two programs and a walk at once | One table with the scores already worked out, one knob t, one guess |
| Eight definitions and claims before any lab | Main path keeps the statements a walk needs; proofs and side claims are folds |
| Epigraph, ball, one-variable lemma, mean value theorem on the way to the aha | All folded; the aha is a stick and a picture first |
| "Every local minimum is global" arrived as a chain of inequalities | Three plain sentences and a figure; the chain is folded |
| Lipschitz and smoothness back to back, two similar speed limits | Lipschitz moved below the cliffhanger (the fix never uses it) |
| Smoothness seemed to come from nowhere | It now opens with "how long a step is safe?" |
| Nothing said what the tangent inequality was for | It opens with lesson 9b’s zero gradient and "is 0.001 good enough?" |
| Certificate: a formula with no picture | New figure, then the claim, then a reader |
| Lab 1 showed two maps, gray buttons and a key before the question | Only the question before the guess; chord test and pin appear after the first walk |
| Lab 2 asked to work out ten squared lengths three times | The table has a squared-length row; the reader computes β once by hand in "Your move" |
| The winning program stood above the lab that asks for its settings | Moved below the lab, locked until solved |
| The epigraph used β for a height, then β became the smoothness constant | The height is now a |

## Everything in the old text

| Item | Where now |
|---|---|
| Lesson 11’s stuck training error; heuristic, not ERM; brute-force plan, 300 messages, 31 numbers, job cancelled | kept, opening (the job is still running) |
| Points of R^31, homogeneous halfspaces, VC dimension 31, Sauer’s sum and its reading, m·d per labelling, 43 digits, 1.70e+42, 5.0e+29, the program | kept, fold "Where the 43 digits come from" |
| "Generous: we cannot even list them"; NP-hard | kept, fold and opening |
| Lesson 9b’s logistic walk and the word convex; bowls; loss never below 0-1; a bound on the new loss bounds mistakes | kept, opening and "Swap the floors" |
| What lesson 12b asks next | moved to "Recap and the next bug" as "the next lesson" |
| Ten messages table, two contradictory pairs, w°, floor 0.2 | kept, "One knob" (with a score column) |
| Inner product and signed score reminders, B′ example | kept, "One knob"; the B′ program is dropped (the score column shows the result) |
| 0-1 loss formula, indicator, empirical risk | kept, "One knob" |
| Walk from −w° to w°: 0.8, 0.8, 1.0, 0.2, 0.2 against the chord, program | kept, guess, figure, and fold "The walk along the knob" |
| Plateau: scores at least 1, norm, Cauchy–Schwarz, 0.218, 10,000 samples | kept, fold "Why nothing within 0.218" |
| No sense of direction | kept, "One knob" |
| Convex set definition, convex combination, the walk as an instance, disc, ball proof, whole space, crescent and ring | kept, "The stick test" and fold "Why the ball is convex"; the walk-as-instance remark is in the walk fold |
| Convex function definition, chord, reading | kept, "The stick test", with a formula reader |
| Epigraph definition, x² points, program, claim and both directions of the proof | kept, fold "The same idea as a region" |
| Brute-force chord test, four functions, what a test cannot show | kept, fold "Hunt for violations" |
| Ball B(u, r), local and global minimum, the −w° program | kept, "One knob" and its fold |
| Claim: local is global, full proof | kept, "One valley" and fold |
| Gradient, partial derivatives, the nudge program, rates 0, −0.3, 0.1 | kept, tangent reader and fold "Why the tangent is a floor" |
| Tangent plane, tangent inequality, example −0.1069 vs 0.5503, proof | kept, "A floor under your feet" and fold |
| Zero gradient means global minimum; kinks come later | kept, same section |
| One-variable lemma with all implications, x² and softplus, derivative forms, grid program | kept, fold "A test for one variable" |
| Composition with linear (with proof), square and logistic losses | kept, bold rule and fold |
| Maxima and nonnegative sums (with proofs), [r], three-function example, abs, empirical risk | kept, bold rules and fold; the three-function numeric example and program are dropped (the hinge is the example) |
| Hinge loss, B′ pays 2, E′ 4, A 0, narrow 0.5 | kept, "Swap the floors", formula reader; the eleven-score program is dropped (same numbers in the reader) |
| Act 1 lab and its summary | kept, same section, summary locked until the guess |
| "A program cannot look" | kept, end of that section |
| Lipschitz definition, mean value test, four examples, program, composition claim and proof, hinge is ‖x‖-Lipschitz, R = 4.58, ratios program | kept, "Still not tired?" with a reader and a fold; the examples are now linear, max(0, 1 − a), x³, softplus (|x| and x² dropped) |
| Smoothness definition, softplus 0.2311 | kept, "A step you can trust", formula reader |
| Quadratic upper bound, full proof with integral, x² example | kept, reader and fold; example at w = 2 (the figure’s), the w = 0, v = 2 numbers are in the fold |
| Floor and ceiling together, 0.4338 | kept, fold |
| Step 1/β guarantee, derivation, softplus 1.5516 and 1.9297 | kept, main path and fold |
| Self-bounded, x² equality, softplus 1/4-smooth proof, grid program | kept, two folds |
| Smoothness through a linear function, proof, square and logistic constants, 5.21 vs 5.25 program | kept, bold sentence and fold |
| Smoothness of an average, β bar, proof, guess 2.75 | kept, bold sentence and fold; the 2.75 two-message guess is dropped (the pencil does the average) |
| Hinge not smooth: kink, gradient jumps | kept, after the talk |
| Convex learning problem, ℓ(·, z), H as weights | kept, "Swap the floors" |
| Linear regression, logistic regression, hinge as examples; ERM lemma, argmin reading, program; efficient solving | kept, fold and main path |
| Certificate claim, reading, numbers 2.272, 0.804, 3, 4.82, program, proof, where convexity is used | kept, "Nearly flat", reader and fold (the program from data is in the fold) |
| β = 1.85, squared lengths program | moved to "Your move" (the program is dropped, the answer lists the lengths) |
| Certified walk program, 87 steps, table, weights | kept, fold under lab 2, locked |
| Cost O(md), O(d), 9,300 | kept, end of "A step you can trust" |
| Lab 2 rules: budget 300, certificate 0.01 as a proof, pays per step, three in a row, four losses, two steps | kept, "Fix the bug" and the lab’s task text |
| What each setting does: 0.4271, 0.7121, 181, 27, 87, at most 173 | kept, locked outcome |
| Five misconceptions | kept, "What people get wrong" |
| Recap, six points | kept, four bullets; composition rules, Lipschitz constants, averages and convex learning problem stay in their sections |
| Next bug: certified on which mail, we count mistakes, colleague | kept |
| Concept check, three questions | kept, with new folded answers |
| Problem 1 | kept, with a new folded hint and answer |

## Formula readers

Every main-path display formula with more than about three pieces has one: 0-1 cap (in a fold), hinge, chord inequality, tangent inequality, certificate, smoothness, quadratic ceiling, Lipschitz. Without: the convex set and the step guarantee (three pieces, each read in one sentence), and the lines inside folded proofs (each proof says its step in words).

## Fun check

| Screen | What makes it worth reading | The reader feels |
|---|---|---|
| Opening | a job still running at lunch, a number bigger than the universe is old | "oh no", then "so how did 9b do it?" |
| One knob | they can compute the whole landscape in their head; the guess | surprised: the middle is worse than both ends |
| Terraces | a program standing content and wrong | amused, and sees the problem |
| Stick test | a stick anybody can hold against a graph | "I knew this from 9b, now it’s exact" |
| One valley | the whole idea in three sentences | the click |
| Swap the floors, lab 1 | predict, then watch one walker stand still | a small win |
| Floor | "is 0.001 good enough?" | curious |
| Nearly flat | two pictures, one short and one long orange bar | "that’s clever, I could have found it" |
| Step | Convex and Smooth argue | relieved the two words are now two things |
| Your move | ten sums, one number they will type into the lab | ownership |
| Lab 2 | three jobs, one lying certificate waiting | earned the win |
| Next bug | "certified on which mail?" | wants the next lesson |

## After the two reviews

| Change | Where |
|---|---|
| Certificate (proof about where you stopped) kept apart from the step rule (promise made in advance) | guess before "A step you can trust", end of that section, lab 2 task, messages and prediction, outcome, recap, concept check 2, Problem 1(b) |
| Logistic loss written, with a formula reader, and the one line that it dips under the mistake count | "Swap the floors for a bowl" |
| β recipe with its own heading and message C worked | "How smooth is your filter?" |
| The winning setting and the 87 steps locked until the jobs are accepted | recap section |
| Statements of the one-variable lemma, both composition claims, smoothness through a linear function and the ERM lemma reworded; Lipschitz and smooth example order changed | folds, "Still not tired?" |
| Problem 1(b)’s second question restored | "A problem to chew on" |
