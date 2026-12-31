# SGD Variants and Faster Rates

Objective: after this, you can take SGD steps of size \(1/(\lambda t)\) by hand and derive the closed form; state and prove the \(G^2(1 + \log T)/(2\lambda T)\) rate (\(G\) limits the whole step) for \(\lambda\)-strongly convex functions; add a projection step and prove, through the projection lemma, that the guarantees survive it; certify the number of steps that brings the regularized objective within a tolerance, with no \(m\) in the count; and state the smooth-loss bound with its \(12B^2\beta/\varepsilon^2\) sample complexity.

Book: Chapter 14, §14.4 (projection and Lemma 14.9, variable step size, other averaging, strongly convex: Claim 14.10, the algorithm, Theorem 14.11, Remark 14.3), §14.5.2 (Theorem 14.13, Corollary 14.14), §14.5.3 (the closed form and the regularized objective), exercises 1 and 4. Background: smoothness and self-boundedness (Chapter 12), Definitions 12.12 and 12.13, strong convexity (Lemma 13.5), Corollaries 13.9 and 13.11.

## Section names and order

1. The filter she didn’t sign (opening, the talk, the toolkit fold)
2. Her bowl, with six messages
3. Big steps first (guess, pencil, walk figure, closed form, lab 1)
4. Couldn’t we just fence it in? (projection; lemma and figure in a fold)
5. Why the bowl buys speed (three moves, the ledger, the theorem in a fold, rates)
6. Her filter, signed (certificate, lab 2, her own numbers, recap, cliffhanger)
7. Still not tired? (questions, the solver as code, shrinking steps without a bowl, smooth losses, concept check, two problems)

## Story and numbers

- Bug: the auditor of lesson 13b signed for the regularized filter, the minimizer of \(\frac\lambda2\|\mathbf w\|^2 + L_S(\mathbf w)\) with \(\lambda = 0.01\) on the file of two million messages. She will sign a filter whose objective is, on average, within 0.05 of the minimum. The exact solver takes six hours.
- Six-message objective, \(\lambda = 0.1\): 0.7833 at \((1, -1)\) (price 0.1, fit 0.6833). Lowest point \((11/7, -9/7)\), value 0.746599.
- Hand walk with \(\eta_t = 1/(\lambda t)\), draws B, E, A: \((0,0)\) (height 1), \((6,6)\) (7.3), \((1,-1)\) (0.78), \((10/3, 0)\) (1.72). Squared distances to the lowest point: 4.12, 72.69, 0.41, 4.76.
- Move 1 figure, at \(\mathbf 0\): progress 0.4595, real drop 0.2534, bonus \(\frac\lambda2\|\mathbf w^\star\|^2 = 0.2061\). Equality holds on that segment because every message stays on the sloped part of the hinge.
- Theorem at \(G = 1\), \(\lambda = 0.1\), \(T = 1{,}000\): 0.0395; at her \(G = 2\): 0.158. Certificate at \(\lambda = 0.01\), \(T = 10{,}000\): 0.2042. \(\rho = 1\) because messages are scaled to length at most 1.
- Her own job: \(T = 47{,}035\) (certificate 0.0500005 at 47,034, 0.0499996 at 47,035), about \(9.4 \times 10^6\) operations at 200 nonzero counts per message.

## The labs

Lab 1: a bet (fixed \(\eta = 0.2\) or \(1/(\lambda t)\) after 4,000 steps), then one slider for \(T\) and, after the first move, a choice of fixed step 0.05, 0.2 or 1. Each curve is the mean gap of the average iterate over 100 seeded walks. For teachers: the shrinking schedule starts worst (the wild first steps are in its average) and leads for good before \(T = 100\); a fixed step stalls at a level that grows with \(\eta\).

Lab 2: a bet (where the new certificate reaches 0.05 at \(\lambda = 0.1\): about 3,700, against 32,000 for the old one), then two jobs with one control, \(T\). Two certificates show live: the strongly convex one, \(2(1 + \log T)/(\lambda T)\), and last lesson’s with its best fixed step, \(2\sqrt{2/(\lambda T)}\). A job is signed when one of them is at most \(\varepsilon\), \(T\) fits the slot, and \(T\) is at most 5% above the fewest steps that could be signed.

| Job | \(\lambda\) | \(\varepsilon\) | slot | fewest steps | old certificate would need |
|---|---|---|---|---|---|
| Tuesday | 0.05 | 0.05 | 10,000 | 7,989 | 64,000 |
| Her own | 0.01 | 0.05 | 48,000 | 47,035 | 320,000 |

The old certificate is a fair one, not the only one possible: it takes \(B = \sqrt{2/\lambda}\) (her function is 1 at \(\mathbf 0\)) and whole steps at most 2 long. “Would need” means what that bound can promise, not what the walk needs.

## Answers

Concept check and both problems are answered on the page, in folds. What to look for:

1. A concrete counterexample with numbers, and the convexity line of the proof named.
2. The unrolled average of arrows as the reason \(\|\lambda\mathbf w^{(t)}\| \le \rho\), not only the numbers.
3. 10,234 steps; a factor of about 3.5 against exactly 2, explained by the \(\log T\).

Problem 1 is the book’s exercise 1 and Problem 2 its exercise 4. Give hints one at a time.

## Key words

Carried from lesson 14a: message, junk \(+1\) / keep \(-1\), training sequence, weight vector, step size \(\eta\) (not “learning rate”), step (not “iteration”), iterate, average \(\bar{\mathbf w}\), subgradient, signed score, progress, target, step lemma, SGD, SGD-Risk, timid and noise terms. New: her function or regularized objective, price, bowl, arrow (the message’s subgradient), schedule, \(\lambda\)-strongly convex, bonus, projection (not “clipping”), half-step, ceiling or certificate, tolerance, slot, \(\beta\)-smooth, self-bounded, convex-smooth-bounded.

## Sources and choices

- The opening story, the six-message objective, the hand walk, the figures and both labs are ours.
- The certificate for the regularized objective is \(2\rho^2(1 + \log T)/(\lambda T)\), from the theorem with whole steps at most \(2\rho\) long. The book prints the looser \(4\rho^2(1 + \log T)/(\lambda T)\).
- In the telescoping the remainder is \(-\frac{\lambda T}{2} a_{T+1}\); the book prints a different factor. Both are at most zero.
- The corollary for smooth losses is proved here (the book leaves it as an exercise). It adds \(\mathbf 0 \in \mathcal H\) and \(\varepsilon \le 1\), and smoothness for all weights in \(\mathbb R^d\), since the walk can leave \(\mathcal H\). The theorem needs \(\eta < 1/\beta\) for the same reason it divides by \(1 - \eta\beta\).
- That averaging the last half removes the \(\log T\), and the result for the last iterate, are stated from the book’s remark without proof.

## Next

On separable mail many weight vectors make no training mistakes, and the shipped one runs so close to some messages that one added word flips them. Which separator? Lesson 15a. Lesson 15b uses this lesson’s solver.
