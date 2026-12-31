# From Gradient Descent to SGD

Objective: after this, you can run gradient and subgradient descent and prove the \(B\rho/\sqrt T\) guarantee through the step lemma; compute subgradients (absolute value, maxima, hinge); state and prove the SGD guarantee in expectation; explain why one fresh example’s subgradient is right on average for the true risk, so that SGD learns convex-Lipschitz-bounded problems from \(B^2\rho^2/\varepsilon^2\) examples; and find one step size that several filters can be certified with, or show that the ceiling certifies none.

Book: Chapter 14, PDF pp. 184 to 193 and 196 to 198, and exercise 3, p. 201. Gradient descent pp. 185 to 188 (Lemma 14.1, Corollary 14.2); subgradients pp. 188 to 190 (Lemma 14.3, Definition 14.4, Claims 14.5 and 14.6, Lemma 14.7); SGD pp. 191 to 193 (Theorem 14.8); SGD for \(L_{\mathcal D}\) pp. 196 to 198 (Corollary 14.12). The projection is proved in lesson 14b.

Bug: solving lesson 13b’s regularized hinge filter exactly takes about six hours on two million messages, so every filter ships a day behind.
Fix: SGD on the hinge loss, one fresh message per step, with \(\mathbb E[L_{\mathcal D}(\bar{\mathbf w})] - \min_{\mathcal H} L_{\mathcal D} \le B^2/(2\eta T) + \eta\rho^2/2\).

## Sections

One message at a time; Six messages and a lazy rule; Right on average; Walking downhill; A floor with creases; One message per step; Why the noise doesn’t ruin it (move 1, the bowl; move 2, a random arrow; move 3, the gains run out; the three together); Fresh mail, straight to the true risk; Fix the bug; Still not tired? (the two terms drawn, checks, code, problem). The theorem, step lemma and both corollaries are stated at the top of their proofs, in folds.

## Key words

Step size \(\eta\) (“learning rate” named once), iterate \(\mathbf w^{(t)}\), average \(\bar{\mathbf w}\), gradient, gradient descent (“exact descent” when it is set against the one-message rule), “lazy rule” (our name for SGD before it has one), subgradient, \(\partial f(\mathbf w)\), crease, supporting plane, step lemma, progress (\(\langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle\)), telescoping sum, stochastic gradient descent (SGD), unbiased, fresh example, certified gap, ball, projection.

## Misconceptions

- “SGD is a noisy gradient descent, so its guarantee is worse.” On fresh examples it goes after \(L_{\mathcal D}\) itself.
- “More passes make SGD better.” Reused examples are not independent of the weights; the guarantee for \(L_{\mathcal D}\) is lost. Drawing at random from the archive gives a guarantee about \(L_S\); looping in a fixed order is covered by nothing here.
- “The guarantee holds for each run.” It is in expectation. Markov needs a nonnegative excess, so weights kept in the class.
- “At a crease the method breaks.” Any subgradient works.
- “A bigger step gets there faster.” The noise term grows without limit.

## Numbers

- Six messages: A (0.8, 0.2) +1, B (0.6, 0.6) +1, C (0.9, 0.4) +1, D (0.1, 0.9) −1, E (0.4, 0.8) −1, F (0.7, 0.3) −1; uniform; \(\rho = 1\).
- Hinge: risk 1 at \(\mathbf 0\), 0.908 at (0.5, 0); slope at \(\mathbf 0\) (−0.1833, 0.1333); minimum \(163/336 \approx 0.4851\) at (15/7, −65/28), norm 3.16.
- `random.Random(1)`, \(\eta = 0.5\): draws B E A C A D D D. Step lemma over these eight: progress 9.05 ≤ 11.56. At \(\mathbf 0\) the average progress is 0.702 ≥ 0.515.
- Along the line from \(\mathbf 0\) to \(\mathbf w^\star\): height above target 0.515, drop of the slope 0.702. Progress of the six draws at \(\mathbf 0\): 1.25, −0.11, 1.00, 1.88, 1.00, −0.80.
- Fixed \(\eta = 0.5\), 1,000 walks: at 100 draws the average ends lower than the last point in 513; at 400 draws in 801 (mean excess 0.025 against 0.071). At \(\eta = 0.05\) the last point ended lower in all 1,000 walks at these lengths.
- A signed score of exactly 1 is not short of 1; the programs and labs that accumulate steps compare with \(1 - 10^{-9}\).
- Thousand runs, \(\eta = 5/\sqrt T\): 0.056, 0.024, 0.009 at \(T\) = 100, 400, 2,500.
- Logistic: \(\mathbf w^\star \approx (3.102, -3.393)\), \(f^\star = 0.474\); gaps 0.07, 0.032, 0.007.
- Certified gap at \(B = 5\), \(T = 10{,}000\): 0.13, 0.0625, 0.05, 0.0625, 0.1063 for \(\eta\) = 0.01, 0.025, 0.05, 0.1, 0.2.
- Work: \(4.0 \times 10^{12}\) against \(2.0 \times 10^6\) (200 nonzero counts per message, assumed); regularized loss minimization’s bound asks 80,000 examples against 10,000.
- Build-it, \(T\) = 2,500, 300 runs: measured excess 0.0905, 0.0242, 0.0092, 0.0179, 0.0342 for \(\eta\) = 0.01, 0.03, 0.1, 0.3, 1; cheat run \(L_S\) 0.369, \(L_{\mathcal D}\) 0.491; honest 0.380, 0.493.

## Algorithms

Gradient descent (\(O(md)\) per step on \(L_S\)); SGD, SGD-Risk, SGD-Hinge with optional projection (\(O(d)\) per step, \(O(s)\) sparse, \(O(d)\) space; \(T = \lceil B^2\rho^2/\varepsilon^2 \rceil\)).

## Figures and labs

Figures: sgd, subgradient (behind the guess), bowl (move 1), draws (move 2, behind the guess), telescope (move 3); in folds: descent, tradeoff, stream.

Lab 1: prediction (how many of the six first moves push “meeting” up: 3), then one draw at a time, the six possible moves and their average (drawn 3 times as long), then 100 draws, \(\eta\) = 0.05, 0.5, 5, and 1,000 walks of 100 or 400 draws that count who ends lower, the average or the last point.

Lab 2: prediction (\(\eta = 0.1\), \(T = 10^9\): about 0.05), then three rounds. One \(\eta\) for three filters; a filter is certified when \(B^2/(2\eta T) + \eta/2 \le \varepsilon\). Round 2 lets one filter wait 4 more hours. “No single \(\eta\)” is accepted only after each filter has been certified once, when no step size and no placing of the extra hours certifies all three, and with a pair that never shares one; otherwise the record is cleared.

| Round | Filters (\(B\), \(\varepsilon\), \(T\)) | Answer |
|---|---|---|
| Monday | (5, 0.08, 5,000), (3, 0.05, 4,000), (6, 0.11, 4,000) | \(\eta\) 0.055 to 0.065 |
| Tuesday | (4, 0.06, 6,000), (6, 0.07, 6,400), (5, 0.05, 12,000) | hours to filter 2 (9,600), then \(\eta\) 0.04 to 0.07 |
| Wednesday | (3, 0.045, 5,000), (8, 0.12, 5,000), (5, 0.08, 6,000) | no certificate; filters 1 and 2 clash. The measured excess at \(\eta = 0.07\) is still far under all three targets |

## Answers

1. \(\partial\ell = \{-\alpha y \mathbf x : \alpha \in [0, 1]\}\). Any member will do; the proof uses the supporting inequality and \(\|\mathbf v\| \le \rho\). A fixed rule of \((\mathbf w, z)\) makes the average a subgradient of \(L_{\mathcal D}\).
2. Step 3. On a second pass \(z_t\) is not independent of \(\mathbf w^{(t)}\), so \(\mathbb E[\mathbf v_t \mid \mathbf w^{(t)}] = \mathbb E_z[\nabla\ell(\mathbf w^{(t)}, z)]\) fails.
3. 6,400 and \(\eta = 0.025\); 0.125; about 0.113 at \(\eta \approx 0.028\); \(B = 10\) needs 40,000.

Problem 1 (Perceptron as subgradient descent): solution on the page. Look for the shrinking argument in (a), the worst example in (b), \(T > R^2\|\mathbf w^\star\|^2\) in (c).

## Next

The auditor will sign only a filter provably close to the minimum of the regularized objective on the audited messages. Lesson 14b: projection, decaying step sizes, the strongly convex rate, smooth losses, SGD for regularized loss minimization.

## Assumptions

- The mail world, its numbers, labelling rates, the six hours and the two million messages are story, not measurements.
- The learning corollary asks for a loss convex and \(\rho\)-Lipschitz on all of \(\mathbb R^d\), because unprojected iterates can leave \(\mathcal H\). With the property only on \(\mathcal H\), project onto the closest point of \(\mathcal H\) (lesson 14b), and pick subgradients of norm at most \(\rho\): at the edge of \(\mathcal H\) a subgradient can be longer.
- SGD’s requirement conditions on the whole past, which is what the proof uses; with fresh examples it is the same as conditioning on \(\mathbf w^{(t)}\).
- Swapping gradient and expectation is exact for finite \(\mathcal D\); otherwise it needs mild regularity.
- The supporting-plane direction “convex implies a subgradient everywhere” is used without proof.
- Not from the book: the smooth-point proof, the Jensen induction, the general-\(\eta\) form, the name “certified gap”, the projection example, the Markov remark, the multi-pass remark.
