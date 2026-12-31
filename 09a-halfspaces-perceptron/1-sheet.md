# Halfspaces and the Perceptron

Objective: after this, you can define affine and homogeneous linear functions and the bias-term trick, define halfspaces \(HS_d = \operatorname{sign} \circ L_d\), write ERM for separable data as a linear program (with the rescaling to \(y_i \langle \mathbf w, \mathbf x_i \rangle \ge 1\)), run the Perceptron and prove its \((RB)^2\) mistake bound, read \(B\) as one over the best margin and certify an update count with any separator, and prove that the VC dimension of homogeneous halfspaces is \(d\) and of halfspaces with a bias term is \(d + 1\), each with its time and space cost.

Split: first half of the former lesson 9. Retold 2026-12-31 as a story: human title “Every word gets a vote”; sections: Every word gets a vote; Let the words vote; Which weights?; Learn from one mistake at a time; Can it chase its tail?; Radius and margin; Operations wants a number (lab 2); What you have now; The next bug; Still not tired? Linear program, VC dimension, code and problems sit after the cliffhanger, proofs in folds. `1-coverage.md` maps every old item to its new place.

Book: Chapter 9, PDF pp. 117 to 122: opening (affine functions \(L_d\), bias term, homogeneous form, pp. 117 to 118), 9.1 Halfspaces (pp. 118 to 119), 9.1.1 Linear Programming (pp. 119 to 120), 9.1.2 Perceptron, Batch Perceptron, Theorem 9.1 and proof, Remark 9.1 (pp. 120 to 122), 9.1.3 VC dimension, Theorems 9.2 and 9.3 (pp. 122 to 123); exercises from 9.6 (pp. 128 to 129). Sections 9.2 to 9.4 are lesson 9b. Assumes lessons 1 to 8 (see Assumptions).

Bug: lesson 8’s rule junks the facilities team’s free-lunch invitation (it has “FREE” and a link); in the word-count world the purest such rule is “junk when “free” appears at least once”.
Fix: halfspaces learned by the Perceptron (or an LP) on separable mail. Lab 2: certify, before training, at most (R/γ)² updates for every order of a batch, within a budget.

Key words: message (not “email”), word count, junk / keep (labels \(+1\) / \(-1\); not “spam” / “ham”), example, training sequence, hypothesis (not “model”, “classifier”), hypothesis class (not “model class”, “family”), learner, halfspace (not “linear classifier”, “perceptron” for the hypothesis), weight vector, bias term (always with “term”; never bare “bias”, which is reserved for inductive bias), signed score, separable (not “linearly separable” after the definition; realizability of halfspaces implies it, not the reverse), update (one Perceptron step; not “iteration”, “mistake” for the step), radius \(R\), margin \(\gamma_{\mathbf u}\), best margin \(\gamma^\star\), certificate (a separator used to bound the updates), linear program (not “LP problem”; “LP” as abbreviation), Perceptron, mistake bound, VC dimension, shatter, single-feature rule (the lesson’s plain name; “decision stump” is kept for lesson 10a).

Terms:
- affine function \(h_{\mathbf w, b}(\mathbf x) = \langle \mathbf w, \mathbf x \rangle + b\); class \(L_d\).
- bias-term trick: \(\mathbf w' = (b, \mathbf w)\), \(\mathbf x' = (1, \mathbf x)\), \(\langle \mathbf w', \mathbf x' \rangle = \langle \mathbf w, \mathbf x \rangle + b\).
- halfspace: \(\mathbf x \mapsto \operatorname{sign}(\langle \mathbf w, \mathbf x \rangle + b)\); \(HS_d = \operatorname{sign} \circ L_d\); \(\operatorname{sign}(0) = -1\).
- signed score \(y \langle \mathbf w, \mathbf x \rangle\); separable: some weights have \(y_i \langle \mathbf w, \mathbf x_i \rangle > 0\) for all \(i\), with the constant 1 in \(\mathbf x_i\) (not the same as “classified correctly”, since \(\operatorname{sign}(0) = -1\)).
- linear program: \(\max \langle \mathbf u, \mathbf w \rangle\) s.t. \(A \mathbf w \ge \mathbf v\).
- Perceptron update: \(\mathbf w^{(t+1)} = \mathbf w^{(t)} + y_i \mathbf x_i\) on an example with \(y_i \langle \mathbf w^{(t)}, \mathbf x_i \rangle \le 0\).
- radius \(R = \max_i \|\mathbf x_i\|\); \(B = \min\{\|\mathbf w\| : y_i \langle \mathbf w, \mathbf x_i \rangle \ge 1 \ \forall i\}\); margin \(\gamma_{\mathbf u} = \min_i y_i \langle \mathbf u, \mathbf x_i \rangle\), \(\|\mathbf u\| = 1\); \(B = 1/\gamma^\star\).
- shatter, VC dimension (reminded from lesson 6a).

Misconception: “the Perceptron needs about \((RB)^2\) updates”. Why wrong: it is an upper bound over every order; on the eight messages the bound is 142.3 and the run takes 3.
Second misconception: “any separator certifies \((RB)^2\)”. Why wrong: a separator \(\mathbf u\) certifies \((R/\gamma_{\mathbf u})^2 \ge (RB)^2\); \((-1, 2, -2)\) certifies 189, \((-0.5, 1.5, -1)\) certifies 294.
Third misconception: “halfspaces are always easy to learn”. Why wrong: agnostic ERM for halfspaces is computationally hard (book p. 119, Ben-David and Simon 2001); hence surrogate losses (lesson 9b’s logistic regression).
Fourth misconception: “the bias term is the inductive bias”.

Worked examples (all from scripts in the scratchpad `lesson9/`: `ref.py`, `cc.py`, `bi_ref.py`; snippet outputs in `snippets.out` and `prose.out`):
1. Eight messages, \(x = (\text{“free”}, \text{“meeting”})\): A (3,0) +, B (2,1) +, C (4,2) +, D (1,0) +, E (1,2) −, F (0,1) −, G (2,3) −, H (0,0) −. Best single-feature rule: 2 mistakes (“free” \(> 0.5\), wrong on E and G); D and E share “free” = 1, A and H share “meeting” = 0. Score \(2x_1 - 2x_2 - 1\): 5, 1, 3, 1, −3, −3, −3, −1, zero mistakes, all \(|{\cdot}| \ge 1\). With the 1 appended: \(R^2 = 21\) (message C), \(\bar{\mathbf w} = (-1, 2, -2)\), \(\|\bar{\mathbf w}\| = 3\), certificate 189. Perceptron (first mistake in table order): 3 updates on A, E, H; weights \((1,3,0)\), \((0,2,-2)\), \((-1,2,-2)\); invariants \(\langle \bar{\mathbf w}, \mathbf w \rangle\) = 5, 8, 9 and \(\|\mathbf w\|^2\) = 10, 8, 9 against \(tR^2\) = 21, 42, 63; cosine 0.527, 0.943, 1.0. Exact \(B\): \(\mathbf w = (-1, 2, -4/3)\), \(B = 2.603\), \(\gamma^\star = 0.384\), \((RB)^2 = 142.33\) (active-set enumeration in `ref.py`; grid search in the prose agrees). Rescaling example \(\mathbf w^\star = (-0.5, 1.5, -1)\), \(\gamma = 0.5\), \(\bar{\mathbf w} = (-1, 3, -2)\).
2. LP puzzle: rows \((3, 0)\), \((-1, -2)\), \(\mathbf v = (1, 1)\), \(\mathbf u = (-1, 0)\); \(\mathbf w = (1, -1)\) gives \(A\mathbf w = (3, 1)\), feasible, objective \(-1\). Cauchy–Schwarz on \((-1, 2, -2)\), \((1, 4, 2)\): 3 against 13.748, ratio 0.218. Sample complexity fractions for \(d = 30\), \(\varepsilon = 0.1\), \(\delta = 0.05\): 340.0 and 743.8.

Derivation:
- Bias-term trick (pp. 117 to 118); halfspaces and geometry (p. 118); VC \(d + 1\) gives sample complexity (book: \(\Omega((d + \log(1/\delta))/\varepsilon)\), p. 118; the prose quotes the fundamental theorem’s two-sided realizable bound, Theorem 6.8, with VC dimension \(d + 1\)).
- LP: rescaling by \(\gamma = \min_i y_i \langle \mathbf w^\star, \mathbf x_i \rangle\) to (9.1), \(A_{i,j} = y_i x_{i,j}\), \(\mathbf v = \mathbf 1\), \(\mathbf u = \mathbf 0\) (pp. 119 to 120).
- Perceptron identity \(y_i \langle \mathbf w^{(t+1)}, \mathbf x_i \rangle = y_i \langle \mathbf w^{(t)}, \mathbf x_i \rangle + \|\mathbf x_i\|^2\); Theorem 9.1 via (9.2) to (9.5): telescoping \(\ge T\), \(\|\mathbf w\|^2 \le TR^2\), Cauchy–Schwarz (proved inline). The prose takes any feasible \(\mathbf w^\star\) and then the infimum, so existence of the minimizer is not needed.
- Theorems 9.2 and 9.3; linear dependence of \(d + 1\) vectors in \(\mathbb R^d\) (Appendix C level fact, stated, not proved).

Algorithms: HalfspaceLP (build \(A\) in \(O(mn)\), polynomial-time solver, book footnote p. 119); Perceptron (\(O(n)\) space, \(O(mn)\) per update scan, at most \((RB)^2\) updates, \(O(mn(RB)^2)\) total; never stops on non-separable data). Build-it challenge: `lift`, `lp_matrix`, `lp_vertex_solve` (vertex enumeration, \(\binom{m}{n}\) systems), `perceptron`, `certified_bound`. The starter’s asserts pass against the reference `bi_ref.py` (run by substituting its implementations; the LP vertex solver finds \((-1, 2, -2)\) on the eight messages and `None` on the ten).

Figures:
- counts (main path): eight messages, the best one-word line and the weighted line.
- halfspace (fold): w perpendicular to the boundary, b shifts it.
- perceptron (inside the pencil answer): the three updates.
- stretch (main path, schematic): on a mistake the added arrow y x leans against w.
- squeeze (main path): T against 3√(21T), crossing at 189, on the eight messages with w* = (−1, 2, −2).
- margin (main path, schematic on made-up points): narrow and widest separator.
- vc (fold): two points shattered, three not.

Labs:
- Lab 1: prediction “most updates over all 40,320 orders” (15, order D A B C H F G E). One button per update, shuffle, slowest order, start over.
- Lab 2: prediction “slowest of 20 random orders against the certificate” (under a fifth; largest ratio seen to (RB)² over 60 rounds is 0.136). Turn (−90° to 30°) and slide the line; w = (−s − 2.5(cos θ + sin θ), cos θ, sin θ). Six batches of 30 from `model.js`, budget ⌈2 (RB)²⌉ = 601, 782, 510, 1145, 797, 241. Three signed batches in a row win; a submitted certificate over budget resets the count. Run count in each signed message is `runs(S, 20, 11 + round)`.

Concept check, answers (never shown to the learner; critique against these):
1. H has signed score 0 for every \(\mathbf w\), so it is always a mistake to the learner, although \(\operatorname{sign}(0) = -1\) files it correctly. The update adds \(\mathbf 0\) and the loop never ends. No \(\mathbf w\) gives H a positive signed score, so the data is not separable in this form, \(B\) is over an empty set, and the theorem promises nothing: its assumption fails. Fix: keep the constant 1.
2. Step 2 uses \(y_i \langle \mathbf w^{(t)}, \mathbf x_i \rangle \le 0\) to drop the cross term. Step 1 never uses the mistake condition, so it holds for the variant: \(\langle \mathbf w^\star, \mathbf w^{(T+1)} \rangle \ge T\). In Step 2 the cross term is now \(< 2\), so \(\|\mathbf w^{(t+1)}\|^2 \le \|\mathbf w^{(t)}\|^2 + R^2 + 2\), giving \(\|\mathbf w^{(T+1)}\|^2 \le T(R^2 + 2)\). Step 3: \(T \le \|\mathbf w^\star\| \sqrt{T(R^2 + 2)}\), so \(T \le B^2(R^2 + 2)\). On the eight messages: \(B^2(R^2+2) = 155.9\) against \((RB)^2 = 142.3\); the variant also stops after 3 updates there, at \((-1, 2, -2)\) (`cc.py`). When it stops, every example has \(y_i \langle \mathbf w, \mathbf x_i \rangle \ge 1\). (Not in the book; the margin Perceptron is a common variant.)
3. Signed scores of \((-3, 5, -4)\): 12, 3, 9, 2, 6, 7, 5, 3, all positive, minimum 2 (message D). \(\|\mathbf w\|^2 = 50\), \(R^2 = 21\): bound \(21 \cdot 50 / 4 = 262.5\). Worse than 189 and than 142.3. Hand over \((-1, 2, -4/3)\) (142.3) if you can find it, else \((-1, 2, -2)\); the smaller certificate is a stronger promise and both are valid. Look for: scale invariance (dividing by the minimum score) and that every valid certificate is an upper bound, none is “wrong”.

End-of-chapter problems (Section 9.6, PDF pp. 128 to 129). In the prose: Problem 1 = Exercise 3, Problem 2 = Exercise 6 (part 2 starred), both reworded as mail-room puzzles, with hints and solutions folded. Exercise 1 (absolute loss as LP) went to lesson 9b. Hints and solutions are folded on the page.
- Exercise 3 (tightness of the mistake bound), standard.
  1. Try \(d = m\), \(\mathbf x_i = \mathbf e_i\), all labels \(+1\). What is \(R\)?
  2. Which \(\mathbf w^\star\) has \(\langle \mathbf w^\star, \mathbf e_i \rangle \ge 1\) for every \(i\) and \(\|\mathbf w^\star\|^2 = m\)? So \((RB)^2 \le m\).
  3. Run the Perceptron by hand: after updating on \(\mathbf e_1, \dots, \mathbf e_k\), what is \(\langle \mathbf w, \mathbf e_{k+1} \rangle\)? Why does every example need its own update? (Then \(T = m \ge (RB)^2\), so in fact \((RB)^2 = m\).)
- Exercise 6 (balls), part 1 standard, part 2 starred. Uses \(\operatorname{sign}(0) = +1\) as the book states for this exercise; the prose says so.
  1. Expand \(\|\mathbf x - \mathbf v\|^2 \le r^2\). Which terms involve \(\|\mathbf x\|^2\), which are linear in \(\mathbf x\), which are constant?
  2. Write it as \(\langle (2\mathbf v, -1), (\mathbf x, \|\mathbf x\|^2) \rangle + (r^2 - \|\mathbf v\|^2) \ge 0\): a halfspace with a bias term in \(\mathbb R^{d+1}\). So shattering by balls implies shattering of the lifted points by \(HS_{d+1}\), whose VC dimension is \(d + 2\).
  3. (Part 2) Put the points on the unit sphere. For \(\|\mathbf x\| = 1\), ball membership becomes \(\langle \mathbf v, \mathbf x \rangle \ge c\) with \(c = (\|\mathbf v\|^2 + 1 - r^2)/2\). Which \(c\) can you reach with \(r > 0\)?
  4. Choose \(d + 1\) affinely independent points on the sphere (for example the vertices of a regular simplex). Then \((1, \mathbf x_i)\) are linearly independent, so for any target values you can solve for \((-c, \mathbf v)\) exactly; pick targets \(\pm 1\) and scale \(\mathbf v\) up so \(r > 0\).
- Not chosen: Exercise 2 (lesson 9b’s pseudo-inverse proof essentially contains it), Exercise 4 (starred tight example in \(\mathbb R^3\); offer later), Exercise 5 (scaling the update by \(\eta\); good follow-up to concept check 2).

Next bug: the product manager wants a junk score (the percentage of recipients who report a message) and the designers a probability of junk; a halfspace only gives a sign. Can the same weighted sum give a number, and can you prove no line gives a better one? Lesson 9b: Sections 9.2 to 9.3 (least squares, polynomial regression, logistic regression).

Checks (2026-12-31): check_prose, check_terms, check_python, check_look pass; the only failing fence is the build-it starter, which passes its asserts with a reference solution. Numbers rerun with `model.js`: distribution of update counts over all fixed orders (3: 5,040 … 15: 1,260), lab batches, variant Perceptron (3 updates).
Facts from outside: Rosenblatt, “The perceptron: a probabilistic model for information storage and organization in the brain”, Psychological Review 65(6), 1958.

Assumptions:
- Not in the book (ours, true background): the margin \(\gamma_{\mathbf u}\), \(\gamma^\star\), the identity \(B = 1/\gamma^\star\) and the certificate \((R/\gamma_{\mathbf u})^2\) for any separator (margins arrive in Chapter 15); the observation that the bound has no \(m\) or \(d\); the proof of Cauchy–Schwarz; taking any feasible \(\mathbf w^\star\) then the infimum instead of assuming the minimizer exists; the sign convention \(\operatorname{sign}(0) = -1\) and the proof of Theorem 9.2 rewritten to handle it (the book leaves \(\operatorname{sign}(0)\) unspecified in 9.1 and uses strict inequalities on both sides); the explicit weights \(b = y_0/2\), \(w_i = y_i - y_0/2\) for Theorem 9.3 (the book says “easy to verify”); the vertex-enumeration LP solver and the fact that a nonempty pointed polyhedron has a vertex (standard LP theory, stated without proof); interior-point solvers are not named.
- The quoted two-sided sample-complexity bound comes from the fundamental theorem (Theorem 6.8, Chapter 6), with VC dimension \(d + 1\); Chapter 9 itself only writes \(\Omega((d + \log(1/\delta))/\varepsilon)\).
- The book writes labels \(\{-1, +1\}\) for halfspaces; the series convention (1 junk, 0 keep) is switched to \(+1\) / \(-1\) in this lesson, and the prose says so.
- All data (eight messages, two disputed messages in `S10`) are invented for the lesson.
- When lesson 9 was written, lessons 4 to 8 did not exist. The prose assumes: lesson 6a defined shattering, VC dimension and stated the fundamental theorem; lesson 8 discussed the runtime of learners (the opening says only that lesson 8 “taught you to count the runtime of a learner”). Lesson 3 introduced the agnostic setting. Re-check terms against those sheets.
- The prose says agnostic ERM for halfspaces is “known to be computationally hard”, as the book does (p. 119), without the reference.
- Notation: vectors bold, \(\mathbf w^{(t)}\) for iterates, \(\varepsilon\) for accuracy.
- Lesson numbering: the halves are “lesson 9a” and “lesson 9b”. References in other lessons were repointed to 9a (halfspaces, Perceptron, VC dimension) or 9b (least squares, logistic regression) on 2026-11-21.
