# Regularization and Stability

Objective: after this, you can explain why ERM is unstable when the empirical risk has a nearly flat valley; define regularized loss minimization and Tikhonov regularization and read RLM as SRM over nested norm balls; derive and solve ridge regression and prove its system is invertible and its solution unique; state and prove that the expected overfitting gap equals the expected replace-one change; define on-average-replace-one stability; split the expected production error into expected training loss plus expected replace-one change; and choose \(\lambda\) so that both averages meet a target.

Book: Chapter 13, PDF pp. 171 to 174 (PDF page = printed page). Opening, p. 171; §13.1 Regularized Loss Minimization, Equations 13.1, 13.2, Tikhonov, SRM reading with \(\mathcal H_i = \{\|\mathbf w\|^2 \le i\}\), pp. 171 to 172; §13.1.1 Ridge Regression, Equations 13.3 to 13.5, p. 172; Theorem 13.1 and Remark 13.1, p. 173 (the theorem itself is proved in lesson 13b); §13.2 Stable Rules Do Not Overfit, Theorem 13.2 (Equation 13.6), Definition 13.3, constant-learner remark, pp. 173 to 174; §13.4 Equation 13.15, p. 178 (the split of the expected risk, used in “Fix the bug”); §13.7 Exercise 3, p. 182. Uses least squares, Equation 9.6. Split from lesson 13 (`13-regularization-stability/`) at “Strong convexity”; lesson 13b covers §13.3 to §13.6.

Bug: the campaign filter (square loss, five near-twin words) is retrained every night on 20 messages with 3 replaced. ERM’s weights swing (free: 2.2, −8.2, −2.2, −5.9; offer: −0.3 to 11.8) and production error swings (0.384, 0.632, 0.387, 0.485, 0.448, 0.478), because the training loss has a nearly flat valley in the directions that shuffle weight among the twins.

Opening: the retrain at the end of lesson 12b used lesson 9b’s least squares on a toy filter with two weights and no bias term; each weight moved by 2.

Fix: act 2 of the lab. Choose \(\lambda\) so that, averaged over 20,000 simulated training sequences of 20 messages, the replace-one change (the overfitting gap, by the theorem) is at most 0.03 and the training loss plus the change (the expected production error) is at most 0.34.

Sections: Sit still; Five words that travel together (What the week agrees on); Put a price on size; Ridge regression (Where those numbers come from); Swap one message yourself; What a swap measures; Steady isn’t the same as good; Fix the bug; Signed; Still not tired?

Key words: message, word, junk \(+1\) / keep \(-1\), example, training sequence (not "training set"), hypothesis / weight vector \(\mathbf w\) (not "model"), learner, score \(\langle \mathbf w, \mathbf x \rangle\), half square loss (not "squared loss"; "square loss" is lesson 9b's without the half), empirical risk \(L_S\), true risk \(L_{\mathcal D}\), production error (the story's word for the true risk of the night's filter, computed exactly; never "test error"), training loss / expected training loss (\(\mathbb E[L_S(A(S))]\); not "training error"), regularized loss minimization (RLM), regularization function \(R\), Tikhonov regularization, regularization weight \(\lambda\) (not "regularization strength", "penalty parameter"; "regularization parameter" named once), penalty (plain word for \(\lambda\|\mathbf w\|^2\)), regularized objective \(f_S\), ridge regression, campaign world, one-word world, three-example world, valley (nearly flat direction of \(L_S\)), curvature, overfitting gap, replace-one sequence \(S^{(i)}\), replace-one change, on-average-replace-one-stable / stable with rate \(\varepsilon(m)\), promise (the manager's two targets in act 2), simulator (story word, introduced in the cliffhanger). Accuracy \(\varepsilon\), sample size \(m\).

Terms:
- RLM: \(A(S) \in \operatorname{argmin}_{\mathbf w}(L_S(\mathbf w) + R(\mathbf w))\); Tikhonov: \(R = \lambda\|\mathbf w\|^2\).
- ridge regression: RLM with Tikhonov and the half square loss; \(\mathbf w = (2\lambda m I + A)^{-1}\mathbf b\), \(A = \sum \mathbf x_i\mathbf x_i^\top\), \(\mathbf b = \sum y_i\mathbf x_i\).
- replace-one sequence \(S^{(i)}\): \(S\) with \(z_i\) replaced by an independent \(z' \sim \mathcal D\).
- replace-one change: \(\ell(A(S^{(i)}), z_i) - \ell(A(S), z_i)\).
- on-average-replace-one-stable with rate \(\varepsilon(m)\) (decreasing): \(\mathbb E[\ell(A(S^{(i)}), z_i) - \ell(A(S), z_i)] \le \varepsilon(m)\) for every \(\mathcal D\).
- split of the production error: \(\mathbb E_S[L_{\mathcal D}(A(S))] = \mathbb E_S[L_S(A(S))] + \mathbb E[\text{replace-one change}]\).

Three things people say: small weights are not the goal, stability is; a stable learner can be useless (the constant rule \(\mathbf 0\) has rate 0 and production error 0.5); the swap identity is no hint but an equality, on average, for every learner.

Numbers:
1. Campaign world: \(y = \pm1\) fair; \(f = 0.4y\) with probability 0.8, else \(-0.4y\); \(x_j = f \pm 0.04\), \(d = 5\). \(L_{\mathcal D}(\mathbf w) = \frac12(0.16s^2 + 0.0016q - 0.48s + 1)\); best weight 0.2994 on each word, risk 0.320. Week of ERM: totals 1.52 to 1.70, \(q\) = 78 and 389 on nights 1 and 2. Week at \(\lambda = 0.02\): production error 0.321 to 0.323. Week at \(\lambda = 0.1\) (last fold): 0.321, 0.328, 0.321, 0.321, 0.321, 0.321. Curvature on night 1: 0.814 (total), 0.0019 (shuffles); with \(\lambda = 0.02\): 0.854 and 0.0419; with 0.1: 1.014 and 0.2019. Averages over 3,000 training sequences: ERM about 0.43, ridge at 0.1 about 0.34.
2. Three-example world \(((0.4, 1), (-0.4, -1), (0.4, -1))\), \(\lambda = 0.05\): \(w = 0.5128\), objective 0.4658; with \(z_3\) replaced by \((0.4, 1)\), \(w = 1.5385\); losses on \(z_3\) 1.3047 and 0.7262, change 0.5786.
3. Two-message world (\(x = 1\), labels by a fair coin, \(m = 2\), ERM is the average label): changes over the 16 swaps average 0.5; gaps by \(S\) are 1, 0, 0, 1, average 0.5. Expected training loss 0.25, expected production error 0.75.
4. One-word world (only “free”, no jitter), ERM, \(m = 5\): \(\mathbb E[L_{\mathcal D}] = 0.384\), \(\mathbb E[L_S] = 0.256\), gap 0.128.
5. Campaign world, ERM, 20,000 training sequences (seed 1): training loss 0.240, change 0.184, sum 0.424, formula 0.425. Twenty messages leave a tie about once in 100,000 draws; the program then adds a vanishingly small \(\lambda\).

Lab, two messages: one hand-computed swap (change 1.5), then the 16 swaps and the gap column.

Lab, act 1 (the week): prediction first, how far one replaced message typically moves the weight on “free”: about 1 (median about 0.7; the swap shown moves it by 0.81, from 2.24 to 1.42). Then “Next night”, “Replace one message”, and a \(\lambda\) slider from 0 to 0.3 that appears after the first move.

Lab, act 2 (the fix): prediction first, the weights at \(\lambda = 1\) on night 1 (about 0.10 each; production error 0.400). Four measurements per campaign, \(\lambda = 0\) free; three campaigns in a row, each kept on the first signature. Winning values on the slider’s grid:

| Campaign | messages | agreement, jitter | gap at most | error at most | \(\lambda\) |
|---|---|---|---|---|---|
| gift | 20 | 0.8, 0.04 | 0.03 | 0.34 | 0.07, 0.1 |
| travel | 40 | 0.8, 0.04 | 0.017 | 0.3295 | 0.03, 0.05 |
| loyalty | 20 | 0.85, 0.05 | 0.021 | 0.29 | 0.15, 0.2 |
| outlet | 20 | 0.7, 0.03 | 0.026 | 0.45 | 0.3, 0.5 |

Gift campaign, measured: \(\lambda = 0\): training loss 0.2407, change 0.1840; \(\lambda = 0.1\): change 0.0268, sum 0.3380; \(\lambda = 1\): change 0.0094, sum 0.4133. The data come from `3-page/lab_data.py`. Lab drawing: both acts adapt the iwrzwr Flare Stem study (MIT, Copyright (c) 2026 Kagan Yaldizkaya).

Figures: valley (night 1’s contour lines and the six ERM nights), penalty (\(\lambda = 0.02\), along a shuffle direction), exchange (the two names trade places), replace-one (three-example world, in a fold). Numbers from `data/figures.py`.

Derivations: ridge gradient; invertibility by \(\mathbf v^\top(2\lambda mI + A)\mathbf v \ge 2\lambda m\|\mathbf v\|^2\); uniqueness by the exact expansion; the swap identity by conditioning on \(S\) and exchanging positions \(i\) and \(m+1\) of an i.i.d. sequence; the split of the production error by adding and subtracting \(L_S(A(S))\).

Concept check, answers (folded in the lesson):
1. The constant rule has rate 0, gap 0 and risk 0.5. As \(\lambda \to \infty\), ridge goes to \(\mathbf 0\), training loss to 0.5, change to 0: promise 1 holds, promise 2 fails.
2. The \(m+1\) examples are i.i.d., so exchanging positions \(i\) and \(m+1\) keeps the joint distribution. With \(z' \sim \mathcal D'\) the exchange fails and the right side no longer measures the overfitting gap.

Problem (§13.7, Exercise 3), with hints and solution folded in the lesson:
- Exercise 3 (stability + AERM ⇒ learning).
  1. Write \(L_{\mathcal D}(A(S)) - \min_h L_{\mathcal D}(h)\) as a sum of three differences through \(L_S(A(S))\) and \(\min_h L_S(h)\).
  2. The first has expectation at most \(\varepsilon_1(m)\) (stable rules do not overfit); the second at most \(\varepsilon_2(m)\) (definition).
  3. For the third: for any fixed \(h'\), \(\min_h L_S(h) \le L_S(h')\); take expectations and then the infimum over \(h'\): \(\mathbb E[\min_h L_S(h)] \le \min_h L_{\mathcal D}(h)\), so the third term has expectation at most 0.

Next bug: the promises were measured in a simulator that flips the campaign's own coins; the auditor asks what they say about the real campaign, or next month's. Can you prove stability for every distribution, from \(\lambda\) and \(m\) alone? Lesson 13b, strong convexity.

Assumptions:
- Book check (2026-11-21, against the PDF, pp. 171 to 174, 178, 181 to 183). Verdicts on what the prose states:
  - RLM (Eq. 13.1), Tikhonov (Eq. 13.2), \(\|\mathbf w\| = \sqrt{\sum w_i^2}\), the comparison of \(R\) with the description language of MDL: correct.
  - SRM reading, \(\mathcal H_i = \{\mathbf w : \|\mathbf w\|^2 \le i\}\): correct; the book says "if the sample complexity of each \(\mathcal H_i\) depends on \(i\)", the prose says "grows with \(i\)": a choice (the natural reading), kept.
  - Ridge (Eqs. 13.3 to 13.5): objective with \(\frac12\), \((2\lambda mI + A)\mathbf w = \mathbf b\), \(A\), \(\mathbf b\) as Eq. 9.6, eigenvalues at least \(2\lambda m\), \(\mathbf w = (2\lambda mI + A)^{-1}\mathbf b\): correct. Uniqueness via the exact expansion: sharper and valid (the book shows invertibility only).
  - Theorem 13.2 (Eq. 13.6): correct. The prose adds that \(i\) is independent of \((S, z')\), that the learner is deterministic and that the expectations exist (bounded loss, or finitely many possible examples): sharper and valid, the book leaves them implicit.
  - Definition 13.3 (monotonically decreasing \(\varepsilon\), for every \(\mathcal D\)): correct. "Does not overfit iff stable" and the constant-learner remark, p. 174: correct; the prose says "on average", as the book means.
  - Remark 13.1 (expected risk, Exercise 1 converts to high probability; Exercise 1 is lesson 13b's Problem 1): correct.
  - Rate \(2\rho^2/(\lambda m)\) quoted from lesson 13b (Corollary 13.6, p. 176): correct; \(2 \cdot 0.16/(0.05 \cdot 20) = 0.32\) checked in Python.
  - Equation 13.15 (expected risk = expected training loss + expected gap): correct.
  - Book slip, confirmed: Eq. 13.6 and Definition 13.3 print \(\ell(A(S^{(i)}, z_i))\), a misplaced parenthesis; the proof and the text on p. 173 use \(\ell(A(S^{(i)}), z_i)\), which the lesson writes.
  - Exercise 3 (Theorem 13.12, AERM and learning rates): Problem 1 matches it.
- Not in the book (ours, kept): the campaign world, the one-word world, the three-example world and all their numbers; the curvature/valley explanation; the exact expansion proof of ridge uniqueness; the explicit exchangeability argument; "production error" as story term; the act 2 promises and targets; the simulator and the auditor (story).
- The act 2 numbers are Monte Carlo averages over 20,000 sequences; the page uses a precomputed table so that pass or fail is reproducible.
- The square loss of lessons 9b and 12a has no \(\frac12\); this lesson uses the half square loss, as the book’s Equation 13.3 does.
