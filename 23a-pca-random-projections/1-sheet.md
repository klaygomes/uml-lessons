# PCA and Random Projections

Objective: after this, you can define linear compression and recovery and explain why exact recovery of every vector is impossible when \(n < d\); state and prove that PCA (top eigenvectors of the scatter matrix, \(W = U^\top\)) minimizes the total squared reconstruction error, with leftover error equal to the discarded eigenvalues; compute PCA by the Gram-matrix route when \(d \gg m\) and give its costs; prove chi-squared concentration by Chernoff's method (for \(\varepsilon \le 1/2\)), the one-vector random-projection lemma and the Johnson-Lindenstrauss lemma, and compute the JL dimension; and choose between PCA and a random projection by their assumptions, certifying a squeeze rather than measuring one draw.

Book: Chapter 23, PDF pp. 323 to 330 (PDF page = printed page). Opening (reasons, linear maps, Exercise 1 pointer), p. 323; §23.1 PCA, pp. 324 to 326 (Equation 23.1, Lemma 23.1 with proof, Equations 23.2 to 23.4, Theorem 23.2 with proof, Remarks 23.1 and 23.2); §23.1.1 the case \(d \gg m\), p. 326 (Remark 23.3, kernel PCA); §23.1.2 implementation and demonstration, pp. 326 to 328 (pseudocode, rewritten; the \((x, x+y)\) example, replaced by a planted line of our own; Figure 23.1; the Yale faces and Figure 23.2 are not used); §23.2 random projections, pp. 329 to 330 (Lemma 23.3, Lemma 23.4 JL); §23.4, p. 338, first example only (the standard basis, PCA's average error \((d - n)/d\), used in "Where PCA breaks"); §23.5 summary, p. 338; §23.7 exercises, pp. 339 to 341 (all six belong to this half: Exercise 1 in the prose, Exercise 2 inside the PCA proof, Exercises 4, 6 part 1 and 3 as Problems 1 to 3). Uses: Appendix B.7, Lemma B.12 (\(\chi^2\) concentration), pp. 428 to 429; Appendix C, pp. 430 to 431 (definitions, spectral decomposition, Theorem C.1); union bound (lesson 2); Markov's inequality (lesson 4); kernels (lesson 16); nearest neighbour and the curse of dimensionality (lesson 19); k-means (lesson 22). The compressed-sensing half (§23.3 and the rest of §23.4) is lesson 23b.

Story: the data team replaces the two scores with 50,000 word counts and everything is slow. Question: can each message be squeezed into a few hundred numbers without bending the distances? Fix: certify two weeks of mail with a random projection. Next bug: compliance wants the words of a disputed message back.

Sections of the page:

1. Squeeze the mail (opening).
2. Three words, two numbers: hand squeeze (pencil), W, U, squared error, null space, figure `squeeze`.
3. Six messages, one number: the archive, figure `shadow` (kept and lost), three hand choices (48, 48, 32), lab 1, a guess about the longest direction.
4. PCA: the directions that keep the most: the problem; recover with the shadow; losing least is keeping most; the archive’s own axes (figure `pca`, scatter matrix, trace, eigenvectors); why nothing beats the top axes; PCA theorem; centering.
5. When messages are fewer than words (end of section 4): Gram matrix, with the algebra and algorithm folded.
6. Where PCA breaks: standard basis (guess), new words, talk.
7. A squeeze that never looks: coin flips by hand (1, 49, 1, 25, average 19), lab 2.
8. Why a blind squeeze works: one-vector lemma, chi-squared and Chernoff in folds, figure `distortion`.
9. Every distance at once: union bound, JL lemma, vocabulary guess, figure `jl`.
10. Fix the bug: lab 3. The desk writes in: recap and next bug.
11. Extras: questions, concept check, two build-its, three problems with hints and solutions.

Key words: message, word count, squeeze / compress, compression matrix \(W\), recovery matrix \(U\), recovered message \(\tilde x\), squared error, scatter matrix \(A\), Gram matrix \(B\), principal component, random projection (entries \(N(0, 1/n)\)), stretch (squared length after over before), distortion (how far the stretch is from 1), certified (a lemma covers it) against measured (these weights).

Numbers:

- Hand squeeze: (3, 2, 0) and (2, 3, 0) both give (5, 0), recovered as (2.5, 2.5, 0), error 0.5; (0, 1, 3) gives (1, 3). Distances 1.41 to 0 and 4.36 to 5.
- Archive: \(A = [[30,22,6],[22,18,5],[6,5,30]]\), trace 78, eigenvalues 49.87, 26.94, 1.19. One number: free axis 48, meeting axis 48, junk direction 32, best 28.13. Two numbers: hand-made 2.0, best 1.19. Axes (0.738, 0.567, 0.366), (0.298, 0.212, -0.931), (0.605, -0.796, 0.012). The junk direction’s shadows on them are 0.923, 0.361, -0.135, squared 0.852, 0.130, 0.018. A line through the origin along the centered cloud’s longest direction (0.63, 0.46, -0.62) loses 45.34. Clumsy pair 35.2, its shadow version 32.8. Random captures 75.92 against 76.81.
- Gram run: \(B = [[6,1],[1,11]]\), \(\lambda = 11.193\).
- Planted line \((10+t, 4+3t+e)\), seed 5: (0.925, 0.38) without centering, (0.312, 0.95) with it. Standard basis \(d=10\), \(n=3\): 0.7.
- Coins: difference (3, 1, -3), readings 1, 49, 1, 25, average 19.
- Chi-squared, \(k=200\), \(\varepsilon=0.3\): exact tails 0.00043 and 0.00275, bound 0.0498 each; simulation 0.00375 against 0.0996. Seven counts: 31, 0.01, 30.8. Five words at \(n=400\): 1.127. Moments 1.289 / 1.291 and 2.97 / 3. At \(\varepsilon=1\): 6.2e-29 against 1.1e-29.
- JL: 30 messages, \(n = 651\), worst 0.212 (0.52 at \(n=100\)); 200 messages, 906 (exact chi-squared tails with the same union bound: 550); all pairs of 200,000 messages, 1,828; 1,000 messages 1,121 (figure) and 1,769 at \(\varepsilon=0.25\), \(\delta=0.01\).

Labs (code in `3-page/`, draws from `3-page/model.js`, a Python-compatible generator checked by `data/lab_data.py --check`):

1. Prediction (the best line loses about 28), then a line or a plane steered by two sliders; readout of loss and of what is kept. A best state is one whose loss reads 28.13 or 1.19. The text that quotes those numbers opens when both have been reached.
2. Six messages of 20 words out of 50,000, 15 pairs, \(n\) in 1, 3, 10, 30, 100, 300, 1,000, new weights on demand, a tally of rolls with all pairs inside 30%. Prediction: at 1,000 all 15 are almost surely inside (ceiling on failure about 0.0009%). No winning condition.
3. Prediction at \(n=500\) (the bound is 22, so nothing is certified). Week 1: 200 messages, ε 0.3, δ 0.05, budget 1,000, fewest the lemma certifies 906. Week 2: the same requirements with a budget of 700, and the reader weakens one: ε = 0.35 (fewest 666, works), δ = 0.5 (fewest 753, over budget), batches of 40 messages (fewest 690, works). Accepted: from the fewest to 2% above, three certificates a week. After three misses or after the win, random extra weeks. PCA is never certified.

Figures (`2-figures/figures.mjs`, numbers from `data/figures.py`): `squeeze`, `shadow`, `pca`, `distortion`, `jl`.

“Check yourself” on the page, full answers (the page gives shorter ones, folded):
1. Uncentered: the messages lie on the affine plane "meeting = 1", which misses the origin; three non-collinear points on it are linearly independent (if \(ap_1 + bp_2 + cp_3 = 0\), the meeting coordinate gives \(a + b + c = 0\), so \(a(p_1 - p_3) + b(p_2 - p_3) = 0\) with independent differences, so \(a = b = c = 0\)). So \(A\) has rank 3, \(D_{3,3} > 0\), and the leftover error \(D_{3,3}\) is positive: not exact. Centered: \(x_i - \mu\) all lie in the 2-dimensional subspace parallel to the plane, so the centred scatter matrix has rank at most 2, \(D_{3,3} = 0\), error 0. Store the mean \(\mu\) (three numbers, once) plus two numbers per message; recovery is \(\mu + UU^\top(x - \mu)\). Look for use of the leftover-error formula, not just intuition.
2. The one-vector lemma's probability is over \(W\) for an \(x\) fixed in advance; the union bound adds \(|Q|\) such statements, each about a vector chosen independently of \(W\). If messages are chosen after \(W\): since \(n < d\), pick \(v \ne 0\) with \(Wv = 0\); for any \(x_1\) let \(x_2 = x_1 + v\). Then \(\|Wx_1 - Wx_2\| = 0\) while \(\|x_1 - x_2\| = \|v\| > 0\): squared ratio 0, distortion 1, for every \(n < d\). (With word counts, scale and round \(v\) or argue with real vectors; the point is the order of quantifiers.)
3. \(|Q| = 499{,}500\), \(n = \lceil 6\ln(2 \cdot 499{,}500/0.01)/0.0625 \rceil = 1{,}769\). Changing \(d\) changes nothing. At \(n = 1{,}000\) the failure bound is \(2 \cdot 499{,}500\, e^{-0.0625 \cdot 1000/6} = 29.9\): above 1, so the lemma promises nothing; one draw measuring under 0.25 is luck, not a certificate (at \(n = 1{,}769\) the bound is 0.0099, under 0.01). Accept "measured is not certified" with the computed bound.

Problems: PCA as maximizing variance; random projections keep dot products; kernel PCA. Hints and solutions are folded on the page.

Checks: every Python program of the page runs with `python3 -I` and prints what the page says; the two build-it starters fail until written.

Assumptions:
- Every claim was checked by the original writer against the PDF, and checked again for this half on 2026-11-21 (pp. 323 to 330, 338 to 341, Appendix B.7 pp. 428 to 429, Appendix C pp. 430 to 431). Verdicts below.
- Book error, confirmed by the 2026-11-21 check, verified numerically: the upper tail of Lemma B.12, \(\mathbb P[Z \ge (1+\varepsilon)k] \le e^{-\varepsilon^2k/6}\) for \(\varepsilon \in (0, 3)\), is false for large \(\varepsilon\) (exact \(\chi^2_{400}\) tail at \(\varepsilon = 1\): \(6.2 \times 10^{-29}\) against \(e^{-400/6} = 1.1 \times 10^{-29}\); also false at \(k = 100\), \(\varepsilon = 2\): exact tail \(7.4 \times 10^{-22}\) against \(1.1 \times 10^{-29}\)). The book's proof uses \((1 - 2\lambda)^{-k/2} \le e^{k\lambda}\), which is reversed, and its choice \(\lambda = \varepsilon/6\) yields \(e^{-\varepsilon k/6}\), not \(e^{-\varepsilon^2 k/6}\). The lesson proves the bound for \(\varepsilon \le 1/2\) (exact Chernoff bound plus \(\varepsilon - \ln(1+\varepsilon) \ge \varepsilon^2/3\)), and consequently states Lemma 23.3 and JL with \(\varepsilon \le 1/2\) instead of \((0, 3)\). (For the full range \((0, 3)\) the bound holds with \(\varepsilon^2k/12\), since \((\varepsilon - \ln(1+\varepsilon))/\varepsilon^2 \ge 0.179\) there; not used.)
- Facts used without proof: a fixed linear combination of independent normals is normal with variance \(\sum x_j^2\); \(\mathbb E X^4 = 3\) (simulated); the spectral theorem and positive semidefiniteness (Appendix C); every \(n\) equations in \(d > n\) unknowns have a nonzero solution; a square \(\tilde B\) with \(\tilde B^\top \tilde B = I\) has \(\tilde B\tilde B^\top = I\); the exact even-\(k\) \(\chi^2\) tail formula (one snippet).
- Problem 2, confirmed: the book's Exercise 6.1 uses \(\log(|Q|^2/\delta)\) and \(\varepsilon \le 3\); the union bound over at most \(|Q|^2\) vectors (\(u + v\) and \(u - v\)) needs \(\ln(2|Q|^2/\delta)\), and the corrected JL needs \(\varepsilon \le 1/2\).
- Problem 1, confirmed slip: Exercise 4's hint writes \(\mathbb E[\langle w_1, x\rangle\langle w, x\rangle] = m\,w_1^\top A w\); since \(\mathbb E[xx^\top] = A/m\), the factor is \(1/m\). Harmless for the constraint; the hint on the page uses \(1/m\).
- Sharper and valid, kept: Lemma 23.1's proof calls \(R\) "an \(n\) dimensional" subspace, but its dimension can be smaller (prose pads with extra orthonormal directions); Theorem 23.2 says "\(n\) eigenvectors", the prose says orthonormal ones (needed when eigenvalues repeat); the Gram step \(X^\top v / \|X^\top v\|\) needs \(X^\top v \ne 0\), which the prose shows from \(\lambda > 0\); JL's conclusion is "\(\le \varepsilon\)" where the book writes "\(< \varepsilon\)", because the proof bounds \(\mathbb P[\sup > \varepsilon]\) and so gives only \(\le\); \(Q\) is a set of nonzero vectors, so the ratio is defined.
- A choice, kept: the lower \(\chi^2\) tail is stated for \(\varepsilon \in (0, 1)\) where the book says every \(\varepsilon > 0\); for \(\varepsilon \ge 1\) the event \(Z \le (1 - \varepsilon)k\) has probability 0, so nothing is lost.
- Book slip not used by the prose: Exercise 1.1 writes \(u, v \in \mathbb R^n\) where \(\mathbb R^d\) is meant.
- The book’s Lemma 23.1 says every solution has orthonormal columns and \(W = U^\top\). That is false (\(U\) can be rescaled against \(W\)); the lesson claims that one solution has this form.
