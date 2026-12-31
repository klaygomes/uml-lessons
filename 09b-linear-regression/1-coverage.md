# Coverage of the retold lesson 9b

## Where a newcomer got lost in the old text

| Lost at | What I did |
|---|---|
| Ten bullets of lesson 9a before anything happened | Folded as reminders. Each idea returns where it is first used. |
| Six messages, square loss, argmin, gradient and chain rule all arrive before the first thing to do | New smallest case with three messages, worked by hand. |
| “Partial derivative” and “gradient” defined through calculus | Met first as the two numbers in front of a nudge, by expanding a square. The chain rule is in a fold. |
| The expansion that certifies comes as three dense displays | Seen first for one knob, then in the lab's “last move” line, then one formula reader and three steps. |
| The singular case: eigenvalues, spectral theorem, projection, three-step proof in the middle of the story | Main path: both equations say the same thing, only the sum counts. Everything else is one fold. |
| Act 1 lab paragraph: handles, strip, common shift, all at once | One sentence with one goal. |
| Labs showed chart and gray buttons before the question | Only the question shows (`Kit.hold`). |
| Logistic regression: loss, convexity, second derivative, likelihood, gradient descent in one stretch | Main path: squash, probability of the truth, loss, guess, ERM, chord. Proof, likelihood and descent in folds. |

## Coverage of the old text

| Old | Kept, moved or dropped |
|---|---|
| Opening: score 20 per “free”, 60 vs 70, 20 vs 10, two questions, a hundred settings, certificate | Kept, How junky is it? |
| Recap of 9a: X, Y, word counts, inner product, L_d, bias term, constant 1, HS_d, sign, signed score, length | Moved to the reminders fold and to first use |
| Matrices and linear programs | A w at the A w = b reader; linear program at Problem 1 |
| ERM, 0-1 loss, separable, Perceptron update | Tips and first use. Perceptron named at gradient descent and convexity |
| The table of eight messages with gists | Dropped as a table: A, B and the empty message are quoted where used, the data is in the programs. The signed scores 5, 1, 3, 1, 3, 3, 3, 1 show as probabilities in the likelihood fold |
| Regression, Y = R, H_reg = L_d, why not 0-1 loss, square loss, L_S, mean squared error, risk 53 | Kept: L_S reader (three messages), Six messages. 53 in the lab and Set both to zero |
| Program printing six losses and 53.0 | Dropped: the L_S reader does the same on three messages; the lab and table give the six |
| Absolute loss | Kept |
| Sample size: VC does not apply, discretization 2^{64(d+1)}, bounded loss, later tools | Moved to Still not tired |
| Least squares as argmin, the program comparing three candidates (53, 76, 50.25) | The argmin reader is in the logistic part; least squares is stated as ERM in words. The three lines are the lab's presets |
| Partial derivative, gradient formula and derivation, value (0, −5.667), numeric check | Kept: Two nudges, chain rule fold (numeric check now on three messages) |
| Transpose, x x^T example, A, b, A w = b, inverse, determinant, Cramer's rule, det 105, solving program | Kept, Set both to zero |
| Exact expansion, its check (56.5), both directions of minimizer iff zero gradient | Kept, The line nobody tried. Now a theorem with a proof; “only if” proved by a small step against the gradient |
| Program checking the expansion on random weights | Dropped: the reader's program checks one step, and the lab checks every move |
| “First taste of convexity”, pointer to later lesson | Dropped: convexity gets its own paragraph further down |
| Fitted line, table of predictions and misses, pattern, figure | Kept |
| Twins: A, b, det 0, eigenvectors 28 and 0, spectral theorem, D+, A+, claim, projection, (a) (b) (c), program, non-uniqueness | Kept: main path the short version, fold the rest |
| Polynomial: p(x), psi, H_poly, reduction, solve program, cubic, 2.86, predictions | Kept: main path short, fold complete. The small program for psi(3) and 60.484 is dropped (the fold's program shows the line's predictions) |
| Degree 5 and six “free”s | Kept: talk, build-it |
| Logistic: request, H_sig, sigmoid and its program, agreement with halfspace, 1 − h identity, loss, probabilities of the truth, confident mistakes, ERM, at w = 0 is 0.693 | Kept |
| Convexity: chord picture, definition, program, g', g'', check 0.197, composition with linear, average | Kept (proof in a fold) |
| Maximum likelihood, 0.3195, 1.1408, program | Kept (fold) |
| Gradient descent, ten messages, weights, ten probabilities | Kept (fold); three probabilities on the main path |
| Pseudocode and costs, build-it, four tasks | Kept, plus answers for tasks 2 to 4 |
| Fix the bug, both labs | Kept |
| Three misconceptions | Kept, Still not tired |
| Order after the fix | Recap and next bug come first; polynomial, logistic, convexity and likelihood follow below the ending (no definition between the win and the next bug) |
| Lab preset for the best line | Dropped: it solved the lab and the exercise in one click |
| Inverse, Cramer's rule, solving program | Fold in Set both to zero |
| Convexity inequality and its program | Convexity fold; the stick picture stays outside |
| Recap, next bug | Kept; the colleague from search is now the teammate, as docs/story.md has it |
| Concept check, Problem 1 | Kept, now with folded answers |

## Formulas without a reader

- H_reg, H_sig, p(x) = ⟨a, ψ(x)⟩: definitions of a set or a rewriting, nothing to compute inside out. Written inline or in a fold.
- The two equations in Set both to zero: plain arithmetic.
- 1 − φ(z), A ŵ chain, the linear program's two conditions: derivation lines inside folds.

## Fun check, screen by screen

| Screen | What makes it worth reading | The reader feels |
|---|---|---|
| Opening | Screenshots, two questions, “I tried a hundred” | “How would I prove that?” |
| Three messages | Small numbers, the ruler looks unbeatable | Confident, then doubting |
| Guess | Spoiling two exact points pays | Surprise |
| Two nudges | Calculus turns out to be one square | Relief |
| Lab 1 | A prediction, then two arrows to kill | Hunting |
| Set both to zero | Two school equations solve it | “I did that” |
| The line nobody tried | The lab's odd coincidence gets explained | The click |
| Twin words | Cramer breaks, common sense rescues | Clever |
| Fix the bug | Three batches in a row | Stakes, then a win |
| Next bug | “I've got a pull request” | One more |
| Bad manners | Negative junk, and Perfect Fit brags and gets a quiet answer | Amused |
| Probability | A guess on what confidence costs | Curious |
