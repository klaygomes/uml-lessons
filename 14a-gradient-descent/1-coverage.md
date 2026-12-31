# Lesson 14a: what the retelling did with the old text

## Where a first reader got lost

| Obstacle in the old text | What was done |
|---|---|
| The idea of the lesson (noisy steps) arrives after two thirds of the page | The reader takes noisy steps by hand in the second section; the lab shows the average of the six moves |
| Six messages, logistic loss, gradient, partials, update, average, argmin and a table all before anything happens | One loss on the main path (the production hinge). The logistic walk is one fold |
| Two losses on the same six messages | Same |
| Proof (Jensen, step lemma, telescoping) before SGD | SGD first, then one argument in three moves that covers both |
| Subgradient claims and the Lipschitz lemma in a row | Picture and one bold fact on the main path; statements and proofs in two folds |
| Three expectations and subscripts in the SGD proof | One plain sentence on the main path; full proof in a fold |
| Act 1 asked to guess a gap of 0.07 that nobody can estimate | New question: how many of six messages push the wrong way |
| Act 2 was copying T = B²ρ²/ε² and η = B/(ρ√T) from the page | One η for three filters, so no formula gives it; big and small steps each fail somebody; one round has no answer |

## Every item of the old text

| Old item | Now |
|---|---|
| Opening: regularized hinge filter, two million messages, six hours, a day behind, the lazy idea | Kept, opening |
| Six-message world, table, scores, signed score, labels ±1, length ≤ 1 | Kept, "Six messages and a lazy rule" |
| Norm formula, length of A = 0.82 | Norm: lesson 9a tip. 0.82 dropped (nothing uses it) |
| Logistic loss, f, f(0)=0.693, f(1,−1)=0.567, per-message losses, snippet | Moved, fold "The same walk on a smooth loss" |
| Partial derivatives, finite differences (−0.092, 0.067), snippet | Moved, same fold; main path measures the hinge slope |
| Gradient definition; points uphill | Kept, "Walking downhill" |
| Step size, gradient descent update, iterate, average output, why the average | Kept |
| Update and average snippet (two steps) | Update: reader with hinge numbers. Old snippet in the fold |
| Taylor and proximal view, argmin, 160,801 grid | Moved, fold "Why against the slope?" |
| Gradient on one logistic message; GD table of seven rows; descent figure | Moved, smooth-loss fold |
| Longer run 0.07, 0.032, 0.007 against 0.5, 0.25, 0.1; w*, f* | Moved, smooth-loss fold |
| Convexity, tangent inequality, Lipschitz (recaps) | Kept: Move 1, "A floor with creases", smooth fold |
| Jensen, with induction | Move 1; induction in the theorem's proof fold |
| Step 2 (height at most inner product), 0.219 and 0.513 | Move 3; numbers in the deterministic-proof fold |
| Step lemma, both parts, proof, telescoping, 9-7-6-4, figure, random-vector snippet | Statement main path; second part and proof in fold |
| GD corollary and proof, 2,500 | Statement main path; proof in fold |
| Why the bound covers the tiny world (norm of gradient, 4.6, B = 5) | Smooth-loss fold |
| Hinge loss, crease; |x| fan; figure | Kept, "A floor with creases", now behind a guess |
| Supporting-plane lemma (stated) | Kept in fold, reworded; the easy direction now proved |
| Subgradient definition, set, smooth-point claim and proof, ∂|x|, max claim and proof, hinge rule | Definition and hinge rule main path; claims in fold |
| Perceptron remark | Kept |
| Fan snippet, hinge snippet, average (−0.1833, 0.1333) | Fan is the definition's reader; hinge snippet in fold |
| Lipschitz lemma and proof; 100,000-pair check | Fold; its point in bold on main path |
| Subgradient descent | Kept |
| Cost of an exact step | Stream figure, code fold |
| SGD algorithm, conditional expectation requirement, who gives such a vector | Kept, "One message per step" |
| Eight-row SGD table | Told in the first section and the thousand-runs fold; rows in the sgd figure |
| 1,000-run averages 0.056, 0.024, 0.009 and program | Table main path; program in fold |
| SGD theorem, general η, η = B/(ρ√T), T ≥ B²ρ²/ε² | Kept, "Why the noise doesn't ruin it" |
| Proof: Jensen in expectation, step lemma per outcome, total expectation, 36 pairs | Three moves on main path; full proof in fold |
| Certified gap, two terms, five η values, halving and doubling | Terms in the reader; values in fold; tradeoff figure |
| True risk, unbiasedness, differentiable and subgradient cases, 200,000 draws | One paragraph main path; both proofs in fold |
| SGD-Risk, CLB recap, learning corollary, proof, 10,000, 0.535, 0-1 ≤ hinge | Kept; proof in fold |
| Work count 4e12 against 2e6; 8ρ²B²/ε² = 80,000 | Fold with the corollary's proof |
| Fresh examples only | Kept |
| SGD-Hinge with projection, (3,4) example, cost | Moved, "The code" fold |
| Build-it (4 tasks) | Fold; a reference solution with its output added. Task 3 now names its η values |
| Act 1 lab (GD path, η and T) | Replaced: SGD by hand, then 100 draws, three step sizes, 1,000 walks |
| Act 2 lab, typed T and η, 2% rule, three tries, six waves | Replaced: three rounds, one η for three filters. 2% rule and tries dropped: they forced copying the formula, and computing a certificate costs no label |
| Act 2 question (B = 10 needs 40,000) | Moved, check yourself 3 |
| What people get wrong (5) | Kept, shortened; "eight times fewer" lives in the work fold |
| Recap (5), next bug | Kept |
| Concept check (3) | Kept, answers added |
| Problem 1, "hints in the chat" | Retold; three hints and a solution folded |

## After the two reviews

Main path now: the argument in three moves with a picture each and one guess, then the fix lab. Statements (theorem, lemma, corollaries) and most programs are at the top of their folds. New figures: bowl, draws.

## Display formulas without a reader

- Hinge subgradient and ∂|x|: two or three cases, each read by the sentence before it.
- Formulas inside proofs and folds other than the proximal one: each follows from the line above with its reason given.

## Screen by screen

| Screen | What makes it worth reading, what the reader feels |
|---|---|
| Opening | A lazy colleague and an unpaid promise: curiosity |
| Six messages | Moving the weights by hand, a wrong lesson corrected: "I can do this" |
| Lab 1 | A guess, then arrows that disagree and an average that doesn't: surprise |
| Right on average | The secret gets a name: "oh" |
| Walking downhill | "Look familiar?": the two walkers side by side |
| Creases | A guess about the V; the lazy rule was legitimate all along: relief |
| One message per step | The real name; a thousand runs that shrink |
| Move 1 | The bowl promises more than it delivers: a picture to carry |
| Move 2 | A guess won without computing: 'the bowl told me' |
| Move 3 | Drops cancelling, and three lines to tell a friend |
| Fresh mail | Every user label is a random arrow: the promise of 12b is kept |
| Fix the bug | Pushing one slider breaks somebody else's filter; refusing to sign wins |
| Auditor | She wants the other objective: one more |
