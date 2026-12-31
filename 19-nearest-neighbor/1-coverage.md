# Coverage of the rewrite, lesson 19

Main path under 5,000 words up to the extras, formula readers included. “Fold” means a `::: fold` in the named section.

## Where a first-time reader got lost, and what changed

| Old place | What goes wrong | What I did |
|---|---|---|
| Opening | Four paragraphs of recap before the complaint | The complaint, the colleague, two numbers, the question |
| Metric | A function on \(\mathcal X \times \mathcal X\) before any dot | Two dots and a ruler, a new figure, then the reader; the general definition is in the rule fold |
| Table and rules | Eight invoices, six queries, \(\pi_i\), k-NN, regression and \(\phi\) in one run | One guess on q3, table, plain rule, picture, talk; the symbols are one fold |
| Voronoi figure | Six queries on top of eight points and eight cells | Only q3 and q5 |
| Secret world | \(\eta\), a clip, a snippet and two simulations before the lab | One reader, the two error rates, one guess about distance, lab |
| Lab 1 | Canvas, gray controls and legend before the question; five controls at once | Question only; then d; the rest after d moves |
| The proofs | Three long proofs in a row, on the main path | “A promise in four steps”; full proofs in two folds |
| Theorem | Arrives after five pages of bookkeeping | Same section as the four steps, with a reader |
| Curse | The lower bound’s grid and No-Free-Lunch on the main path | One bold sentence and the chart; theorem, grid figure and proof in a fold |
| Curse figure | Two ideas in one | Split: chart on the path, grid in the proof |
| Lab 2 | Type a label count, three requests, streak of three, “cheapest within 2%” | One rule: the certificate at your budget is at most the target; d first, then k; no typing |

## Correction round (mathematician and newcomer)

| Finding | What changed |
|---|---|
| Proof could not be retold | “A promise in four steps”: twin (0.42), not a twin (+0.04 at most c times distance), boxes, small boxes are often empty (balance table), then the theorem as their sum |
| Empty boxes | Main path counts with one extra message, \(r/(m+1)\); the lemma with \(r/(me)\) stays in the fold; constants still under 4 |
| Too many programs on the path | Only distance and two coins keep theirs; the rest are in “Check the numbers yourself” |
| Vote table on a phone | Three narrow columns; distances listed in the rule fold |
| Lab 2 decided by lab 1 | New first round (80,000 labels, 0.56), won with one score; voting appears at the third round |
| k-NN constants | Problem 3 now proves every \(m\) |
| Lost checks and links | 0.701, 0.458, 0.187 exact, the curse program, links to lessons 11 and 12a, the tie rule |

## Point by point

| Point of the old text | Status | Where |
|---|---|---|
| Earlier filters fixed a class first (9a, 10a, 18) | moved, shortened | Still a bet, without the list |
| Parcel and invoice kinds, 14% and 32%, “closer to a coin” | kept, the coin remark dropped | Opening; Thirty scores |
| Thirty scores, payment and sender score | kept | Opening |
| Metric, Euclidean distance, norm, 0.071, `math.dist` snippet | kept | Two dots (reader); rule fold |
| Domain \([0,1]^d\), label set, training sequence | kept | Rule fold |
| Eight labelled invoices, six queries, three nearest, q3 and q5 | kept | One neighbour, or three |
| \(\pi_i\) reordering, tie rule, snippet | kept | Rule fold (reader) |
| k-NN rule, 1-NN rule, odd k | kept | Plain on the path; exact in the fold |
| Voronoi tessellation, figure | kept | One neighbour, or three |
| 1-NN code on the table | kept | Rule fold |
| Regression average, \(\phi\) rule, weighted average, snippet | kept | Rule fold (reader) |
| 0-1 loss, indicator, q3 costs | kept | Rule fold |
| No class searched, memorizer contrast, bias in the distance | kept | Still a bet; the pigeon became lesson 1’s memorizer, the rat judges by likeness |
| \(\eta\), clip, three worked points | kept | Thirty scores (reader) |
| Reproduction of 14% and 32% | kept | Fold “Run it yourself” |
| 1/6 per score, 2/6 against 28/6 | kept | Guess reveal |
| Distribution, marginal, conditional probability | kept | Thirty scores; Close has to mean alike |
| 10,000 labels at one message (`0.7 0.701`) | dropped | It only showed that a probability is a frequency; lesson 3 did that |
| Bayes predictor, Bayes risk, 11/96, grid program | kept | Close has to mean alike (reader) |
| c-Lipschitz definition, nudge, figure | kept | Same (reader) |
| \(2\sqrt2\), Cauchy–Schwarz, clip, noise scores, brute force | kept | Fold under the figure |
| Average over training sequences, \(S \sim \mathcal D^m\) | kept | A promise in three moves |
| Error-through-distance lemma, Steps 1a to 1e, both rewrites | kept | Fold “Move 1 in full” |
| Coins 0.46 = 0.42 + 0.04, flip simulation | kept, the flip simulation dropped | Move 1 (guess, reader); the reader adds the two ways by hand |
| Grid check of the identity, 0.151 against 0.229, lemma simulation 0.152 and 0.275 | kept | Move 1 fold |
| Missed-mass lemma, three proof steps, 25/40 example, \(a e^{-ma}\) grid line | kept, the grid line dropped | Moves 2 and 3 fold (reader); the derivative argument carries the maximum |
| Dangerous sets of size about 1/m | kept | Move 3 |
| Boxes, \([T]^d\), \(C_\alpha\), diagonals, figure | kept | Move 2; fold (reader) |
| q2 in box (1, 2) | dropped | A second example of the same rounding |
| Fixed-S bound, union bound, averaged bound, choice of T, \(u < 2\), constant 4 | kept | Moves 2 and 3 fold (readers) |
| Real distances against both bounds, rates \(m^{-1/2}\) and \(m^{-1/3}\) | kept | End of that fold |
| 1-NN guarantee, invoice table 1.829, 0.574, 0.389, 0.303, limit at twice Bayes | kept | The promise (reader); the table and 0.389 moved below lab 2, which they answer |
| Constant 2 + 1/e | kept | Fold (reader) |
| k-NN intuition, theorem, comparison, 0.557, multiplier table | kept | Plain sentence before lab 2; fold in Still not tired (reader) |
| Sample size \((4c\sqrt d/\varepsilon)^{d+1}\), 1.4 million, table | kept | What one more score costs (reader, table) |
| Curse theorem, four proof steps, \(\tilde\eta\), snippet | kept | Fold (steps, reader) |
| Concentration table, “everything is far from everything” | kept | Guess and fold in Thirty scores; “a thousand times closer” corrected to “hundreds” |
| Prior knowledge: d and c not too high; reduce dimensions later | kept | End of the curse section |
| Pseudocode, costs, \(\Theta\), halfspace contrast | kept | Fold “The rule as code” |
| Faster search, r-approximate, kd-tree, ball tree, LSH | kept | Same fold |
| Build it yourself, asserts, four tasks | kept | Fold; a solution and counts added |
| Certificate story, data team constants, 39.9 and 0.515, snippet | kept | Fix the bug; fold under lab 2 |
| Old exercise “work out which d and k, and how many labels, before the lab” | moved | Lab 2: the reader searches, the lab shows the labels asked for |
| Lab 2 mechanics: typed m, three requests, streak, 2% rule, measured risk per request | dropped | Too much machinery around one idea; four kinds of mail, constants, targets, budgets and label counts are kept |
| 0.40 against 0.14, measuring is not certifying | kept | After lab 2 |
| Five misconceptions | kept | What people get wrong; the first now says what the grid proof shows |
| Recap (5 points), next bug | kept | Recap (4 points), Who invented those scores |
| Concept check 1 to 3 | kept, with answers | Concept check |
| Problems 1 to 3, majority fact, its snippet | kept | Problems (readers), with hints and solutions |

## Fun check

| Screen | What makes it worth reading | What the reader feels |
|---|---|---|
| Opening | A colleague with a trick that sounds too easy; more information, worse filter | curious |
| Two dots | A ruler, one number | this I can do |
| q3 | The closest says keep, the vote says junk | surprised |
| Talk | Two neighbourhoods arguing, each with a real point | amused, sees the dial |
| Still a bet | The memorizer and the rat come back | oh, that’s where the bias is |
| Thirty scores | A guess about how near “nearest” is | a small shock |
| Lab 1 | Dropping a needed score is worse than keeping 28 useless ones | wants to slide more |
| Close means alike | A nudge and an exchange rate | steady |
| Steps 1 and 2 | Even a perfect twin is a coin | clever |
| Steps 3 and 4 | Count who is alone in a box | I see why |
| The promise | Within twice the best anyone could do | earned it |
| One more score | \(10^{82}\), and no learner escapes | awe |
| Lab 2 | A bet in the millions; then January, where the habit from lab 1 fails | surprised, then pleased |
| Who invented those scores | The course’s next big step | one more |
| Extras | Optional, each closed | free to stop |
