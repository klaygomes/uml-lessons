# Coverage of the rewrite, lesson 24a

The main path is Never say never up to the recap: under 5,000 words with the formula readers, folds not counted. “Fold” means a `::: fold` in the named section.

## Where a first-time reader got lost, and what changed

| Old place | What goes wrong | What I did |
|---|---|---|
| Opening | A recap of 23 lessons, then two bug reports at once | One forwarded message, “0% junk”; the crash is found later, by guessing |
| Two approaches | Four definitions and Vapnik before any mail | Ines and Halfspace argue first, the names follow |
| Ines by hand | Product formula, symbol list, Bayes formula and program before anything was counted | Count three words, multiply seven factors, guess, see the zero; symbols after |
| Lab 1 | Two new numbers in the text (log loss), gray controls, five controls | Question only; then one slider; the repair button after the first move; no log loss |
| Maximum likelihood | Seven formulas with symbol lists in a row | The game and table, then one reader per formula; the proof in a fold |
| Densities | A second data type in the middle of the word story | Fold under “Still hungry?” |
| Log loss section | Entropy decomposition and a proof between the bug and its cause | One paragraph with a figure; split and proof in a fold |
| Generalization | A Gaussian success story before the rare-word failure | The failure stays; the success is in a fold |
| Pseudo-counts | Three-part theorem, five pages of proof | One promise (a word’s average extra cost), with the reader’s numbers, one formula and its idea; the word-share bound in words; theorem, union bound and programs below the ending |
| Bayesian road | Integrals before the lab | After the recap |
| Zero figure | Two ideas in one picture | Split into “veto” and “never seen” |
| Lab 2 | Eight buttons, a number, three certificates a week, compute the answer first | The two certificates move as you choose; ship when both hold with few labels |

## Point by point

| Point of the old text | Status | Where |
|---|---|---|
| Earlier filters only draw boundaries; Ines’s idea | kept | Never say never |
| Discriminative, distribution free (lesson 3), generative, parameters, parametric model, density estimation | kept, “distribution free” as words | After the talk |
| Vapnik’s principle; reasons to go generative (Bayes optimal, computation, later queries, readable) | kept | After the figure |
| Seven words, eight messages, shares table | kept | Count it yourself (table in the pencil answer) |
| Bug reports: prize draw filed keep with probability 1; “winner” crash | kept | Opening (“free, click, meeting”), second guess |
| Exponent product formula, product sign, conditional bar | kept | The recipe (reader) |
| Bayes’ rule; 9/64, 0.0703, 0.0015, 0.98, 0.0044 | kept | The recipe (reader), scorecard |
| Three-message program | kept, split over two readers | The recipe |
| “Why the step from counts to probabilities fails” | kept | End of Count it yourself |
| Lab 1 and its numbers | kept, pin and jump link dropped (one comparison line replaces the pin) | Two hundred words |
| “Prize” pattern 1, 0, 1, 1 and likelihood table | kept | The world that makes your data likeliest |
| Bernoulli, likelihood, log-likelihood, underflow, natural log, MLE definition | kept | Same (two readers) |
| MLE grid program | kept in the argmin/argmax reader and the figure | What a zero costs, fold |
| Proposition and full proof with edge cases | kept | Fold “The full proof” |
| Unbiased, Hoeffding, 0.061, simulation | kept | “And it’s accurate, too”, fold |
| Densities, Gaussian, log-likelihood, MLE, proof by decomposition and sign, degenerate case, programs | kept | Still hungry, fold |
| Width estimate biased | kept | Same fold, Problem 1 |
| Log loss, nats, MLE = ERM, lesson 9b | kept | What a zero costs |
| Log loss program (0.288, 1.386, 0.75, 0.562) | numbers kept in text and reader, program merged | Same |
| Entropy, relative entropy, split, nonnegativity proof, program table | kept (the 0.1 row is in the figure) | Fold “Why the floor is a floor” |
| Parametric form may miss the truth (inductive bias) | kept | Same fold |
| Gaussian excess 1/(2m), Chebyshev, 0.05, simulation | kept | Still hungry, fold |
| Rare word 0.67, infinite risk, bound and proof, threshold 173, 71% | kept | The word you never saw; fold; figure |
| Pseudo-counts, add-one, Laplace, definition and range | kept | Pretend you’ve seen it |
| Regularized objective and its minimizer | kept | Fold |
| Theorem (a), (b), (c) and proofs; numbers | kept | Still hungry, fold “The guarantee, stated exactly” |
| Exact expected excess program | kept | Fold |
| Price of pseudo-counts, both halves | kept | After the folds |
| Frequentist, Bayesian, prior, marginal, conditional independence, predictive, posterior, 10.5 | kept | Still hungry, fold |
| Laplace’s rule, I(a, b) proof, numeric check | kept | Same fold, in steps |
| MAP, security team’s prior, program | kept | Fold “The shortcut” |
| Naive Bayes assumption, 2^d against 2d + 1, classifier and filter | kept | The recipe; filter named after pseudo-counts |
| Bayes predictor formulas | kept | Fold “The classifier as one line” |
| Rerun with add-one (0.556, 0.758) | numbers kept, program dropped (the build-it asserts them) | Pretend you’ve seen it |
| Union bound certificate, per-word excess | kept | Union bound: Still hungry, fold (reader). Per-word excess: What you can promise (reader without code, by the lead’s decision; its line of code is in a fold) |
| Pseudocode, costs, sparse prediction, build-it, four tasks | kept, one answer added | Still hungry |
| Fix story, certificates program, five rows | kept; program in a fold after the lab, so it does not give the answer away | Still hungry |
| Lab 2, three weeks and random weeks | kept; three-certificate limit dropped (nothing is drawn, so no win by luck) | Fix the bug |
| What people get wrong, five | kept | Still hungry |
| Recap, six items | shortened to four; Gaussian and union bound stay in their sections | Recap |
| Next bug: scores that rise together, a million unlabelled messages | kept | Recap and the next bug |
| Concept check 1 and 2 | kept, answers added | Still hungry |
| Problem 1 | kept, hint and solution added | Still hungry |

## Formulas without a reader

The ceiling on a word’s expected excess has a reader without code: the main path keeps one formula and no program there.



Formulas inside `::: steps` (nothing else nests there), the two short statements in the theorem, and the two-line chain in the Laplace proof. One-line expressions of up to about three pieces have none.

## Fun check

| Screen | Why read it | What the reader feels |
|---|---|---|
| Opening | “Seriously?” and a certain 0% | a puzzle |
| Talk | Halfspace against Ines | taking sides |
| Counting | eight messages, your own counts | I can do this |
| Two guesses | a zero, then a crash | caught out, then in on it |
| Recipe | symbols for what was just done | relief |
| Lab 1 | 73% broken; a button that fixes it | surprise, suspicion |
| Likelihood | a game of which world | oh, that is what she did |
| Zero cost | the word you never saw | the trap closes |
| Pretend | cheating that comes with a promise | the win begins |
| All the words | two numbers to sign | getting ready |
| Lab 2 | spend as few labels as you can | a game, three rounds |
| Next bug | a million messages, no labels | one more |
