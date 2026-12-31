# Nearest Neighbour

Objective: after this, you can define the k-NN rule (and its regression and general-\(\phi\) forms) and run it by hand, explain where its inductive bias lives, state and prove the 1-NN guarantee \(\mathbb E_S[L_{\mathcal D}(h_S)] \le 2L_{\mathcal D}(f_{\mathcal D}) + 4c\sqrt d\, m^{-1/(d+1)}\) under a c-Lipschitz \(\eta\) (error-through-distance lemma, box cover, the count with one extra message, and the sharper missed-mass lemma), state the k-NN guarantee, derive the sample size \((4c\sqrt d/\varepsilon)^{d+1}\) and prove the lower bound, exponential in \(d\), \((c+1)^d/2\) from the No-Free-Lunch theorem, give the time and space cost of k-NN prediction and name the faster search structures, and choose \(d\) and \(k\) so that a label budget certifies a filter.

Book: Chapter 19, PDF pp. 258 to 267 (PDF page = printed page). Opening (memorize and look up; no hypothesis class), p. 258; §19.1 k Nearest Neighbors, pp. 258 to 259 (metric \(\rho\), reordering \(\pi_i(x)\), k-NN pseudocode, 1-NN, Figure 19.1 Voronoi tessellation, regression average, Equation 19.1 general \(\phi\), weighted average); §19.2 Analysis, pp. 259 to 260 (finite-sample analysis, \(2L_{\mathcal D}(h^\star) + \varepsilon\)); §19.2.1 A Generalization Bound for the 1-NN Rule, pp. 260 to 263 (setting \(\mathcal X = [0,1]^d\), \(\eta\), \(h^\star\), c-Lipschitz; Lemma 19.1 with proof, pp. 260 to 261, Equation 19.2; Lemma 19.2 with proof, pp. 261 to 262; Theorem 19.3 with proof, pp. 262 to 263; convergence to twice the Bayes error; pointer to Theorem 19.5); §19.2.2 The “Curse of Dimensionality”, pp. 263 to 264 (\(m \ge (4c\sqrt d/\varepsilon)^{d+1}\); Theorem 19.4 with proof via Theorem 5.1; the 1-NN rule still relies on prior knowledge); §19.3 Efficient Implementation, p. 264 (\(\Theta(dm)\) per query, computational geometry structures with space \(m^{O(d)}\), r-approximate search, kd-trees, balltrees, LSH); §19.4 Summary, p. 264 (dimensionality reduction first, Chapter 23); §19.5 Bibliographic Remarks, pp. 264 to 265 (Cover and Hart 1967, not used in the prose); §19.6 Exercises 1 to 4, pp. 265 to 267 (Theorem 19.5 and Lemmas 19.6, 19.7). Uses: Bayes optimal predictor (§3.2.1, lesson 3), No-Free-Lunch (Theorem 5.1, lesson 5), union bound (lesson 2), Chernoff (Appendix B.3, Lemmas B.3 and B.5, pp. 423 to 425, for the problems only).

Bug: new kinds of mail match no rule, so the team labels each new message like its nearest labelled messages. Parcel notices, compared on two scores: 14% wrong. Invoices, compared on all thirty scores: 32% wrong. Both follow the same \(\eta\), which depends on two scores only.
Fix: lab 2: certify invoices at most 0.40 with 1,000,000 labels. Only \(d = 2\), \(k = 1\) does it; the guarantee asks for 821,566 labels there, and adding scores makes that number explode. The round before it (80,000 labels, at most 0.56) is won with \(d = 1\).

Key words: message (not “email”), domain \(\mathcal X\), score (one real-valued feature in \([0,1]\); the series’ “feature” is the general word, “score” the story word for these scaled ones; payment score, sender score), junk / keep, example, training sequence (not “training set”), hypothesis, learner, hypothesis class, true risk \(L_{\mathcal D}\), Bayes optimal predictor \(f_{\mathcal D}\) and Bayes risk (lesson 3’s names; the book’s \(h^\star\) not used), conditional probability of junk \(\eta\), metric \(\rho\), Euclidean distance, norm, nearest neighbour (British spelling, as the series; not “closest match”), k-NN rule, 1-NN rule (not “k-NN classifier”, “k-NN model”), neighbour, Voronoi tessellation, 0-1 loss, indicator \(\mathbb 1[\cdot]\), clip, distribution \(\mathcal D\) and marginal \(\mathcal D_x\), expectation, c-Lipschitz (not “smooth”), box (not “cell” for the cover; “cell” is reserved for the Voronoi picture), missed mass (the probability carried by boxes that \(S\) misses), union, certificate (the guarantee’s value for a chosen \(d\), \(k\), \(m\); not “bound” in the story, “bound” in the math), measured risk (a simulation estimate, never called the true risk itself), curse of dimensionality, r-approximate search, kd-tree, ball tree, locality-sensitive hashing. Accuracy \(\varepsilon\), sample size \(m\). Note: on the main path \(\varepsilon\) is only the accepted excess (the box side is called “side”); inside the proof folds \(\varepsilon\) is the box side, as in the book.

Terms:
- metric \(\rho: \mathcal X \times \mathcal X \to \mathbb R\): distance between two messages; here Euclidean on \([0,1]^d\).
- reordering \(\pi_1(x), \dots, \pi_m(x)\): training indices sorted by distance to \(x\), ties to the smaller index.
- k-NN rule: majority label of the \(k\) nearest training messages; 1-NN: \(h_S(x) = y_{\pi_1(x)}\); regression: average target; general: \(\phi\) of the \(k\) nearest examples.
- Voronoi tessellation: the cells of the 1-NN rule, one per training message.
- c-Lipschitz \(\eta\): \(|\eta(x) - \eta(x')| \le c\|x - x'\|\).
- missed mass: \(\sum_{i : C_i \cap S = \emptyset} \mathbb P[C_i]\); expectation at most \(r/(m+1)\) by the count with one extra message, and at most \(r/(me)\) by the lemma.
- curse of dimensionality: in the worst case, the sample size any learner needs grows exponentially with \(d\).
- r-approximate search: returns a training message within \(r\) times the nearest distance.

Misconception: “nearest neighbour has no inductive bias”. Why wrong: its bias is the metric, low dimension and a small Lipschitz constant; the lower bound shows that even with a c-Lipschitz \(\eta\), in the worst world no learner succeeds with at most \((c+1)^d/2\) labels.
Second: “more scores can only help”. Why wrong: on invoices 30 scores give 0.32 against 0.14 for 2, with \(\eta\) and the Bayes risk unchanged.
Third: “1-NN converges to the Bayes risk”. Why wrong: the guarantee is \(2\times\); the measured limit is \(\mathbb E[2\eta(1-\eta)]\) (0.151 here, Bayes 0.115).
Fourth: “\(m^{-1/(d+1)}\) is the real rate”. Why wrong: box argument; in 2D the measured distance falls like \(m^{-1/2}\). The explosion with \(d\) is real in the worst case (lower bound).
Fifth: “larger \(k\) is always safer”. Why wrong: voting puts \(6c\sqrt d + k\) in front of \(m^{-1/(d+1)}\) instead of \(4c\sqrt d\). On invoices the only certified setting uses \(k = 1\) (although \(k = 15\) measures better); charity appeals need voting.

Worked examples (every program is on the page and prints what the page says):
1. Hand table. Labelled A (0.9, 0.8) j, B (0.85, 0.4) j, C (0.7, 0.9) j, D (0.2, 0.2) k, E (0.3, 0.7) k, F (0.1, 0.5) k, G (0.65, 0.65) k, H (0.4, 0.1) k. Queries q1 to q6 and their three nearest are listed in the rule fold; 1-NN [1, 0, 0, 0, 1, 0]; 3-NN [1, 0, 1, 0, 0, 0]. q3 and q5 flip in opposite directions. No ties among the top three.
2. Invoice world: \(x\) uniform on \([0,1]^{30}\), \(\eta(x) = \mathrm{clip}(2x_1 + 2x_2 - 1.5)\). Seed 1, \(m = 1000\), 1,000 test: 1-NN error 0.14 on 2 scores, 0.32 on 30. Ten thousand labels at (0.6, 0.5): 0.701.
3. Constants: Bayes risk with 2 or more scores \(11/96\) (analytic: \(2\int_{0.75}^{1}(2s - 1.5)s\,ds\)), with 1 score \(25/96\) (numeric). Lipschitz \(2\sqrt2\), and 2 for one score. \(\mathbb E[2\eta(1-\eta)] = 0.151\).
4. Coins: twin 0.42, pair 0.46 = 0.42 + 0.04; 100,000 tosses give 0.458. Lemma check: \(m = 1000\), 2,000 runs, 1-NN risk 0.152, lemma bound 0.275. Of the room between them, the Lipschitz step charges about 0.046 where the true penalty is about 0.001, and \(\eta(1-\eta) \le \min\) gives away 0.229 − 0.151.
5. Missed mass: \(r = 25\), \(m = 40\), ten sets at \(1/40\), fifteen at 0.05: simulated 0.187, exact 0.187, lemma 0.23.
6. Balance table, \(d = 2\), \(m = 1000\), box diagonal plus \(\sqrt2 \cdot r/(m+1)\): side 0.5: 0.71 + 0.01; side 0.1: 0.14 + 0.14; side 0.05: 0.07 + 0.57. Distance in 2D for \(m\) = 100, 1000, 10000: measured 0.0549, 0.0159, 0.005; box bound with \(T = \lceil m^{1/3}/2 \rceil\) 0.597, 0.318, 0.146; final bound 1.219, 0.566, 0.263.
7. Theorem in the invoice world: \(2L^* = 0.229\); totals 1.829, 0.574, 0.389, 0.303 at \(10^3, 10^5, 10^6, 10^7\).
8. k-NN, \(d = 2\), \(m = 10^6\): k = 1, 10, 50, 100, 1000: 0.389, 0.557, 0.9, 1.387, 10.365.
9. Curse table, \(c = 2\), \(\varepsilon = 0.1\), d = 1, 2, 3, 5, 10, 30: 6.4e3, 1.4e6, 3.7e8, 3.3e13, 2.7e26, 7.8e81; floor \(3^d/2\): 1.5, 4.5, 14, 1.2e2, 3e4, 1e14.
10. Distances in 1, 2, 10, 30 scores, nearest against average: ratios 0.001, 0.03, 0.393, 0.662.
11. Build-it: with the printed solution all asserts pass; 17.3 distances per query with 2 scores, 2,000 with 30, over 300 queries.

Derivation:
- Error-through-distance lemma (Lemma 19.1): total expectation; messages first, labels second; disagreement \(q(1-p) + (1-q)p = 2p(1-p) + (p-q)(2p-1)\); \(|2p - 1| \le 1\) and Lipschitz; \(p(1-p) \le \min\{p, 1-p\}\). On the main path: the twin first, then the extra.
- Count with one extra message (main path, not in the book): among \(m + 1\) i.i.d. messages pick the fresh one at random; its box is empty of the others when it is alone in it, and at most \(r\) messages can be alone, so the expected missed mass is at most \(r/(m+1)\). Boxes are made disjoint.
- Missed-mass lemma (Lemma 19.2), in the fold: \((1 - P)^m \le e^{-Pm}\), \(\max_a a e^{-ma} = 1/(me)\).
- 1-NN guarantee (Theorem 19.3): \(T = \lceil u/2 \rceil\), \(u = m^{1/(d+1)}\); \(\varepsilon \le 2/u\) and \(T^d/(m+1) \le 1/u\), so the distance is at most \(3\sqrt d\, m^{-1/(d+1)}\) (with the lemma, \(2 + 1/e\)); both are under 4. Trivial case \(u < 2\).
- k-NN guarantee (Theorem 19.5): stated; proved in the solution to Problem 3 for every \(m\).
- Curse: rearrangement to \((4c\sqrt d/\varepsilon)^{d+1}\); lower bound (Theorem 19.4) via the grid, No-Free-Lunch tasks on \(C \subseteq G\), extension to the cube.

Algorithms: KNN-Train (store, \(O(md)\) space) and KNN-Predict (distances \(\Theta(md)\), heap selection \(O(m\log k)\), vote \(O(k)\); 1-NN \(\Theta(md)\)), the book’s \(\Theta(dm)\). Faster search: the kd-tree first (what the reader builds), then r-approximate search, locality-sensitive hashing, ball trees, and exact structures with query time poly(\(d\))\(\cdot\log m\) and space \(m^{O(d)}\). Build-it challenge: `knn` (heap), `knn_regress`, `build_kd`, `nearest_kd` (exact); starter data = worked example 1 and `draw(m, d, seed)` of the invoice world. Asserted values: 1-NN [1, 0, 0, 0, 1, 0], 3-NN [1, 0, 1, 0, 0, 0], q1 3-NN average 0.667, `draw(2000, 2, 1)` vs `draw(1000, 2, 2)`: k = 1 risk 0.161, k = 15 risk 0.122; 30 scores, k = 1: 0.325; kd-tree equals scan on 300 queries. Task 4 (distance-computation counts) has no assert; the solution fold gives the numbers.

Sections, in page order: Ask the mail next door; Two dots on a square; One neighbour, or three?; Still a bet; Thirty scores, worse filter (lab 1); Close has to mean alike; A promise in four steps; What one more score costs; Fix the bug: ship a certificate (lab 2); Recap; Who invented those scores?; Still not tired?

Figures: two-dots, voronoi (q3 and q5 only), lipschitz (the walk from (0.6, 0.5) to (0.62, 0.52)), boxes, curse (chart), grid (inside the lower-bound fold). Numbers from `data/figures.py`.

Lab 1 (d, the number of scores in the distance): prediction first (d = 1, answer 34.6%), then d alone; m, k, Pin, Resample and Reset appear after d moves. Seed 1, m = 1,000, k = 1 gives 0.140 at d = 2 and 0.316 at d = 30.

Lab 2 (certify at the whole budget): prediction first (d = 3, k = 1 asks for 173,129,865 labels), then d. Win: certificate at the budget at most the target; no limit on tries, since it is arithmetic on the data team’s constants. Five rounds (constants in `3-page/lab_data.py`); voting (k in {1, 10, 20, 50, 100}) appears at the third, where one neighbour is not enough:

| round | world η | target | budget | settings that win | guarantee asks for |
|---|---|---|---|---|---|
| invoices, one month in | clip(2x₁ + 2x₂ − 1.5) | 0.56 | 80,000 | d = 1, k = 1 | 41,721 |
| invoices, a year in | the same | 0.40 | 1,000,000 | d = 2, k = 1 | 821,566 |
| charity appeals | clip(1.5x₁ + 1.5x₂ − 1.5) | 0.44 | 150,000 | d = 1, k = 20 | 98,616 |
| refund notices | clip(3x₁ − 1.5) | 0.31 | 50,000 | d = 1 with k = 1, 10 or 20 | 7,010 (k = 1) |
| prize-draw letters | clip(3x₁ + 3x₂ − 3.5) | 0.30 | 3,000,000 | d = 2, k = 1 | 2,051,231 |

The first round is where the reader has to weigh: with few labels one score gives the lower certificate, although lab 1 measured it as the worse filter.

Concept check, answers (the page has short versions, folded):
1. A c-Lipschitz \(\eta\) is continuous; on the connected cube a continuous function with values in \(\{0, 1\}\) is constant (along the segment between a 0-point and a 1-point it would have to pass through 1/2). So every message has the same label, the Bayes risk is 0, and the guarantee says \(\mathbb E[L_{\mathcal D}(h_S)] \le 4c\sqrt d\, m^{-1/(d+1)}\); in fact the 1-NN rule’s risk is exactly 0, since every training label is the same. The lower-bound tasks are not a contradiction because their labels are deterministic only on the support \(C\) (a finite grid subset); the c-Lipschitz \(\eta\) on the cube is the extension \(\tilde\eta\), which takes values strictly between 0 and 1 off the grid, where the task puts no probability. Look for: continuity plus connectedness, and the support distinction.
2. Independence enters three times: the fresh example is independent of \(S\) (so \(\mathbb E_S L_{\mathcal D}(h_S)\) is one joint probability, and \(x\) is a fresh draw from \(\mathcal D_x\)); \(\pi_1(x)\) is a function of the messages only, so conditioning on messages leaves each label distributed as \(\eta\) of its own message; labels of distinct examples are independent given the messages, so \(y\) and \(y'\) are independent coins. If \(\pi_1\) used labels (say, “nearest junk message”), the neighbour’s label would be selected, not a coin with bias \(\eta(x')\), and the two-coins step fails. With \(\eta \equiv 0.1\): Bayes risk 0.1; 1-NN pays \(2 \cdot 0.1 \cdot 0.9 = 0.18\) for every \(m\) (\(q = p\) always); the theorem’s first term allows 0.2, and since a constant \(\eta\) is c-Lipschitz for every \(c > 0\), the second term can be made arbitrarily small, so the bound is 0.2 in the limit (the inequality \(0.09 \le 0.1\) in the last step of the lemma is the only slack).
3. \(m \ge (4 \cdot 3 \cdot \sqrt 8/0.1)^9 \approx 5.98 \times 10^{22}\). Lower bound: for every \(m \le 4^8/2 = 32{,}768\) some 3-Lipschitz task with Bayes risk 0 gives every learner expected risk at least 1/4. No contradiction: the lower bound says below 32,768 labels no learner is safe; the upper bound says \(6 \times 10^{22}\) suffice for the 1-NN term to fall to 0.1; the truth for the worst case is in between, and both grow at least exponentially in \(d\).

End-of-chapter problems (§19.6, PDF pp. 265 to 267). The page now carries a hint and a full solution for each, folded. In the prose: Problem 1 = Exercise 1 (Lemma 19.6), Problem 2 = Exercise 3, Problem 3 = Exercise 4 (conclude Theorem 19.5), with Exercise 2’s Lemma 19.7 given without proof inside Problem 3. In chat, hints one rung at a time.
- Problem 1 hint ladder:
  1. Write the sum with indicators and use linearity: the expectation is \(\sum_i \mathbb P[C_i]\,\mathbb P_S[|C_i \cap S| < k]\).
  2. Treat each \(i\) separately and split into two cases: \(k \ge \mathbb P[C_i]m/2\) and \(k < \mathbb P[C_i]m/2\).
  3. First case: the term is at most \(\mathbb P[C_i] \le 2k/m\).
  4. Second case: \(|C_i \cap S|\) is a sum of \(m\) independent coins with mean \(\mu = \mathbb P[C_i] m\), and \(\{|C_i \cap S| < k\} \subseteq \{|C_i \cap S| < \mu/2\}\). Apply the lower-tail Chernoff bound \(\mathbb P[Z < (1 - \delta)\mu] \le e^{-\mu h(-\delta)}\) with \(\delta = 1/2\), \(h(a) = (1 + a)\log(1 + a) - a\), and check \(h(-1/2) \approx 0.153 \ge 1/8\).
  5. Then the term is at most \(a e^{-am/8}\) with \(a = \mathbb P[C_i]\); maximize over \(a\) (at \(a = 8/m\)) to get \(8/(me)\).
  6. Both cases give at most \(\max\{2k/m, 8/(me)\} = 2k/m\) because \(k \ge 2 > 4/e\); sum over \(r\) sets.
- Problem 2 hint ladder:
  1. \(\mathbb P_{y \sim p}[y \neq y']\) is \(1 - p\) if \(y' = 1\) and \(p\) if \(y' = 0\).
  2. Subtract the same expression with \(p'\): the difference is \(p' - p\) or \(p - p'\).
  3. Each is at most \(|p - p'|\).
- Problem 3 hint ladder:
  1. If \(u = m^{1/(d+1)} \le k\), the bound is at least 1: nothing to prove.
  2. Take \(T = \lceil u/2 \rceil\), so \(\varepsilon = 1/T \le 2/u\) and \(T \le 0.6u\). Split the error by whether the fresh box holds at least \(k\) training messages.
  3. Thin boxes: draw \(m + 1\) messages and pick the fresh one at random. At most \(k\) messages per box can be “thin”, so the chance is at most \(rk/(m+1) \le k/u\). (Problem 1’s \(2rk/m\) is too weak for \(d = 1\).)
  4. Other boxes: Problem 2 swaps the coin at \(x\) for the neighbours’ average bias, then the majority-vote fact.
  5. \(\min\{p, 1-p\} \le \min\{\eta(x), 1-\eta(x)\} + |p - \eta(x)|\), and \(1 + \sqrt{8/k} \le 2\).
  6. Add: \(3c\varepsilon\sqrt d \le 6c\sqrt d/u\), plus \(k/u\).

Next bug: every filter so far uses features people designed by hand (word counts, senders, scores); the payment and sender scores had to be invented and the other 28 ranked and discarded. Can the system learn its own features from raw messages, and the filter on top of them? Lesson 20, neural networks.

Assumptions and book check (PDF pp. 258 to 267 and 423 to 425):
- Notation: lesson 3’s \(f_{\mathcal D}\) (junk when \(\eta \ge 1/2\)) and “Bayes risk” for the book’s \(h^\star\). The book’s footnote defining \(\eta\) as a limit over balls is omitted.
- 1-NN proof: the book takes \(\varepsilon = 1/T\) with \(T\) whole and then sets \(\varepsilon = 2m^{-1/(d+1)}\), generally not of that form. The lesson uses \(T = \lceil u/2 \rceil\) with a trivial case, and makes boxes disjoint.
- k-NN constants: the book leaves Theorem 19.5 as an exercise, and its own steps give \(2k\), not \(k\): with \(r = (2/\varepsilon)^d\) and Lemma 19.6’s \(2rk/m\) the box term is \(2k\,m^{-1/(d+1)}\), not the \(\frac{2k}{e}m^{-1/(d+1)}\) printed (p. 267). The statement with \(6c\sqrt d + k\) holds for every \(m\); the lesson’s proof counts thin boxes with one extra message, which is not in the book.
- The book’s “otherwise \(\|x - x'\| \le 2\sqrt d\)” is true but loose; \(\sqrt d\) suffices.
- Lower bound: the book states it for \(c > 1\) with “true error greater than 1/4”. The grid needs whole \(c\), and No-Free-Lunch gives expected risk at least 1/4, and at least 1/8 with probability at least 1/7. The extension \(\tilde\eta\) to the cube is added.
- Problem 1’s Chernoff step: \(h(-1/2) = 0.153 \ge 1/8\) (the weaker form of Lemma B.5 gives only \(3/28\)).
- Majority-vote fact (Lemma 19.7): used without proof, for \(k \ge 10\).
- The book’s distance weights in the weighted average give farther neighbours more weight; the lesson mentions distance weighting without a formula.
- Query time is paraphrased as polynomial in \(d\) times \(\log m\). The kd-tree description, heap selection cost and halfspace comparison are standard, outside the book. The build-it kd-tree is exact, while the book lists kd-trees among approximate methods.
- The invoice world, the targets, budgets and simulations are the lesson’s own.
- Lessons relied on: 3 (Bayes predictor), 5 (No-Free-Lunch, with \(2m\) points to choose from), 2 (union bound). The opening picks up lesson 18’s ending. Lesson 8 defines \(O(\cdot)\) only, so the prose introduces \(\Theta\).
