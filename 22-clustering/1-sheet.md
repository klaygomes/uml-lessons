# Clustering

Objective: after this, you can explain why clustering is ill-defined (non-transitive similarity, no ground truth); define a distance function, a clustering (partition), soft clusterings and dendrograms; run single, average and max linkage with the three stopping rules and prove single linkage is Kruskal's algorithm; define the k-means, k-medoids, k-median, center-based and SOD costs; prove the mean minimizes squared spread and that each k-means iteration does not increase the cost; explain cut, RatioCut, the unnormalized Laplacian, prove \(v^\top L v = \frac12\sum W_{r,s}(v_r - v_s)^2\) and RatioCut \(= \operatorname{trace}(H^\top L H)\), and state the spectral relaxation; compute mutual information and the information-bottleneck objective; state scale invariance, richness and consistency and prove that no clustering function has all three.

Book: Chapter 22, Clustering, PDF pp. 307 to 322: opening, the chain argument and the two-pictures examples, the clustering model pp. 307 to 310; 22.1 linkage pp. 310 to 311 (Kruskal remark and stopping criteria p. 311); 22.2 cost minimization pp. 311 to 313 (Equation 22.1 p. 312, k-medoids, k-median, center-based, SOD p. 313); 22.2.1 the k-means algorithm and Lemma 22.1 pp. 313 to 314; 22.3 spectral clustering p. 315 (graph cut, RatioCut), 22.3.2 Definition 22.2 and Lemma 22.3 pp. 315 to 316, 22.3.3 the algorithm p. 317; 22.4 information bottleneck pp. 317 to 318 (footnotes 1 and 2); 22.5 high-level view, the three properties and Theorem 22.4 pp. 318 to 320; 22.6 summary and 22.7 remarks p. 320 (Lloyd 1957); 22.8 exercises pp. 320 to 322. Uses the No-Free-Lunch theorem (Chapter 5, lesson 5), NP-hardness (Chapter 8, lesson 8), inner products and eigenvectors (lessons 9a and 9b), entropy in bits (lesson 18); defers the trace-minimization fact to Theorem 23.2 (lesson 23a).

Bug: the labelling team quit; thousands of unlabelled messages arrive every day; the company wants them grouped by kind; three engineers group the same twelve messages three ways.
Fix: act 2. The manager’s three lines: exactly four groups; unchanged when every score is multiplied by 10; k-means cost at most 5% above the cheapest four groups found by a long search. A setting is signed when it meets all three on five batches and on all thirty in the pool. What works: k-means from random messages, k = 4, three runs or more.

## Sections

The labellers quit; Glue the closest ones together; Watch a chain at work (act 1); Give every grouping a price; The best center is the average; Two steps, over and over; Chains against price tags; Could one method be right for everyone?; Fix the bug (act 2); Recap and the next bug; Still curious? (spectral clustering and the information bottleneck, in folds); What people get wrong; Concept check; Problems.

## Key words

message, link share and payment score (written in tenths), cluster (one group), clustering (the partition), distance function \(d\), dissimilarity (positive between distinct messages; only for the three properties), similarity and weight \(W_{r,s}\), dendrogram, linkage (single, average, max), stopping rule, scaled bound (fraction \(f\)), cluster distance \(\Delta(P, Q)\) (the letter \(D\) is kept for the degree matrix), center (American spelling), k-means cost against k-means algorithm, assignment step, update step, assignment cost, fixed point, restart, cut, RatioCut, Laplacian, mutual information, information bottleneck, clustering function \(F\), scale invariance, richness, consistency, consistent change, \(k\)-richness, refinement consistency.

## Terms

- distance function: \(d: \mathcal X \times \mathcal X \to \mathbb R_+\), symmetric, \(d(x,x) = 0\); often the triangle inequality.
- clustering: a partition \((C_1, \dots, C_k)\) of \(\mathcal X\).
- dendrogram: tree of subsets, singletons at the leaves, \(\mathcal X\) at the root.
- k-means cost: \(\sum_i \sum_{x \in C_i} \|x - \mu(C_i)\|^2\), \(\mu(C_i)\) the mean.
- RatioCut: \(\sum_i \frac{1}{|C_i|}\sum_{r \in C_i, s \notin C_i} W_{r,s}\).
- unnormalized Laplacian: \(L = D - W\), \(D\) diagonal with row sums of \(W\).
- mutual information \(I(a;b) = \sum p(\alpha,\beta)\log_2\frac{p(\alpha,\beta)}{p(\alpha)p(\beta)}\); information bottleneck \(\min_{p(C|x)} I(x;C) - \beta I(C;y)\).
- scale invariance, richness, consistency: as in the prose (Kleinberg's three properties).

## What people get wrong

- “k-means finds the best clustering.” It reaches a fixed point. On the twelve messages, of the 132 ordered pairs of starting messages 92 end at cost 20, 28 at 23 and 12 at 35 (all enumerated).
- “If it looks right on the plot, the method is right.” Average linkage got more than 95 of the 100 kind messages right on 25 of 30 practice batches, and went over the cost ceiling on 5 of the 30 batches of act 2.
- “Single linkage is the natural choice.” On the practice batches with four groups, one group holds more than half the messages on 25 of 30.
- “There must be a correct clustering.” No answer key, and no clustering function has all three properties.

## Numbers

- The twelve messages \((x, 0)\), \((x, 2)\), \(x = 0..5\): single linkage with two groups gives the rows (cost 35); the cheapest split is the halves (cost 20). Average and max linkage, ties in list order: eight (link share 0 to 3) against four.
- Five messages at 0, 6, 8, 11, 13: merge heights single 2, 2, 3, 6; average 2, 2, 5, 9.5; max 2, 2, 7, 13.
- Pencil, points 0, 1, 3, 7, 12: single {0,1,3,7}, {12}; max {0,1,3}, {7,12}.
- Run from messages 1 and 2: 84, 32, 26, 23, 23, 20, 20. With tied messages staying put it stops at 23: at iteration 3 they are equally far from (0.5, 1) and (3.5, 1), distance \(\sqrt{3.25}\).
- Empty cluster: seven messages at 3, 26, 4, 25, 13, 15, 14, started on the first four, end with three groups.
- Seven-vertex graph: cut and RatioCut 0.3 and 0.175 for the straggler, 0.4 and 0.117 for the bridge; best of all 63 splits. Laplacian eigenvalues 0, 0.0913, 0.226, 3, 3, 3.0885, 3.2942.
- Information bottleneck at \(\beta = 2\): 0, −1, 0.618, −0.382; the kinds beat the singletons below \(\beta \approx 5.24\) and one cluster above \(\beta = 1\).
- Impossibility example: \(d_1\) all 2; \(d_2\) = (1, 1.6, 2.6); \(\alpha = 2\); \(d_3\) = (2, 3.2, 5.2); scaled bound \(f = 0.5\).

## Proofs

- Single linkage is Kruskal’s algorithm: induction on the rounds; correctness of Kruskal is cited, not proved.
- Mean minimizes the squared spread: decomposition around the mean.
- k-means never increases its cost: one inequality per step; an empty old cluster adds nothing to either side.
- Termination: strict drop when tied messages stay put; with the smaller-number rule, also stop when the cost fails to drop. No bound on the number of iterations.
- Quadratic form of the Laplacian; RatioCut as a trace; separate connected pieces give eigenvectors with eigenvalue 0. The relaxation’s solution is stated and proved later in the course.
- Impossibility theorem: richness gives \(d_1\), \(d_2\); \(\alpha = \max d_1/d_2\) (needs positive dissimilarities); scale invariance and consistency give the contradiction.
- Scaled-bound single linkage has refinement consistency: a bound that does not go down only glues old clusters, one that goes down only splits them.

## Complexity

Linkage \(O(m^3)\) time and \(O(m^2)\) space, after \(O(m^2 n)\) for the distances; single linkage \(O(m^2)\) by Prim. k-means \(O(mkn)\) per iteration, \(O(RTmkn)\) in all. Spectral clustering \(O(m^2 n)\) to build the weights and \(O(m^3)\) for the eigenvectors. No information-bottleneck algorithm is built.

## Figures

- two-answers: the twelve messages split into rows and into halves.
- dendrogram (animated): the five messages, with the three linkages’ heights and two cuts.
- zigzag (animated): the cost of the two k-means runs, 84 down to 20 and 110 to 35.
- impossibility: the three boxes \(d_1\), \(d_2\), \(d_3\) of the proof, with the three-message example. On the main path.
- graph-cut: the seven vertices and the two cuts (in a fold).
- bottleneck: message, cluster, word, and the four clusterings (in a fold).

## Lab

- Data: `data/lab_data.py`. About 104 messages per batch: four kinds of 25, centers (2, 8), (8, 2), (8, 8), (2, 2), standard deviation 1.2, plus 4 odd invoices between invoices and scams. Act 2’s batches carry the cheapest four-group cost found by 200 k-means runs.
- Before the first guess each act shows only its question.
- Act 1: predict the biggest group of single linkage at four groups (77). Then method (single, average, max), groups 2 to 6, new batch, the twelve messages, peek.
- Act 2: predict which misses the cost ceiling more often over 30 batches, average linkage (5) or one k-means run (6): about as often. Methods: average (default), single, max, single with bound r, single with scaled bound, k-means (groups, restarts, start centers; fixed spots is the default).
  - Fixed spots: line 2 breaks on 2 of the first 5 batches and 7 of 30; line 3 holds.
  - One run: line 3 breaks on 2 of the first 5 and 6 of 30. Two runs: holds on the first five, breaks on 2 of 30, so it is not signed. Three or more: holds on all 30.
  - A signature also asks which of these k-means promises (cost never up, cheapest run kept).

## Concept check, answers (also folded in the lesson)

1. Points 0, 2, 10, centers 20, 30. Assignment: every point is nearer 20, so cluster 2 is empty; assignment cost \(400 + 324 + 100 = 824\). Update: \(\mu_1 = 4\), \(\mu_2\) keeps 30. Next assignment: 0, 2, 10 all nearer 4 (10 is 6 from 4, 20 from 30): no change, stop. Cost \(16 + 4 + 36 = 56\). Optimum: \(\{0, 2\}, \{10\}\), cost 2 (ratio 28). The lemma still holds: the left inequality uses only "a minimum is at most any value", and in the right inequality an empty old cluster contributes 0 to both sides; the rule matters where the proof identifies \(\mu_i^{(t-1)}\) with the mean of \(C_i^{(t-1)}\): for an empty cluster no mean exists, so the right-hand sum must be read as over non-empty clusters (an empty cluster contributes nothing whatever center it keeps). Look for: the empty cluster noticed, the stop at 56, the optimum 2.
2. If \(\{x, y\}\) were one cluster of \(F(d_1)\), a consistent change would require \(d_3(x, y) \le d_1(x, y)\) for that pair, while step 2 chose \(\alpha\) so that \(d_3 \ge d_1\) on every pair; scaling cannot shrink one pair and grow the others in general (one \(\alpha\) for all pairs), so both directions would be needed at once: \(\alpha d_2(x,y) \le d_1(x,y)\) and \(\alpha d_2 \ge d_1\) on between pairs, which may be incompatible. Singletons make the "same cluster" condition vacuous. Positivity is used in step 2: \(\alpha = \max d_1/d_2\) needs \(d_2(x, y) > 0\) for distinct pairs (if some \(d_2(x,y) = 0 < d_1(x,y)\), no \(\alpha\) gives \(\alpha d_2 \ge d_1\)).
3. Splits: \(\{0\}|\{1,2,3\}\): cut 0.6, RatioCut \(0.3(1 + 1/3) = 0.4\); \(\{0,1\}|\{2,3\}\): cut 0.7, RatioCut \(0.35(1/2 + 1/2) = 0.35\); \(\{0,1,2\}|\{3\}\): cut 2, RatioCut \(1(1/3 + 1) = 1.333\). Mincut chooses \(\{0\}\) alone (0.6); RatioCut chooses \(\{0,1\}|\{2,3\}\) (0.35), also the RatioCut optimum over all seven 2-splits (checked by script). \(H\) has columns \((1,1,0,0)/\sqrt2\) and \((0,0,1,1)/\sqrt2\); \(h_1^\top L h_1 = \frac12 \cdot 2 \cdot 0.35 \cdot \frac12 = 0.175\), same for \(h_2\), trace 0.35. Look for: the doubled cut convention (accept single-counted cut 0.3, 0.35, 1 with the same winner).


## End-of-chapter problems

Source: Section 22.8, PDF pp. 320 to 322. In the prose: Problem 1 = Exercise 2, Problem 2 = Exercise 3, Problem 3 = Exercise 5. The lesson folds hints and a solution under each.
- Exercise 2 (k-means need not stop at a local minimum).
  1. Run it: 1 and 2 go to center 2; 3 is at distance 1 from both centers, a tie, so it goes to index 1; 4 goes to center 4. New centers: mean of {1, 2, 3} = 2, and 4. Nothing changes: a fixed point, cost \(1 + 0 + 1 + 0 = 2\).
  2. View the cost as \(f(\mu_1, \mu_2) = \sum_x \min_j (x - \mu_j)^2\). What happens to point 3's term if \(\mu_2\) moves slightly toward it?
  3. Take \(\mu_1 = 2\), \(\mu_2 = 4 - \delta\) for small \(\delta > 0\): 3 now goes to \(\mu_2\), and \(f = 1 + 0 + (1 - \delta)^2 + \delta^2 = 2 - 2\delta + 2\delta^2 < 2\) for \(0 < \delta < 1\). So arbitrarily close points have lower cost. (The clustering {1, 2}, {3, 4} costs 1.)
- Exercise 3 (farthest-first is a 2-approximation for k-diameter).
  1. Let \(\mu_{k+1}\) be the next center you would pick and \(r = \min_{j \le k} d(\mu_j, \mu_{k+1})\). Why is every point within \(r\) of its nearest center?
  2. Upper bound: two points in one cluster \(\hat C_j\) are each within \(r\) of \(\mu_j\); triangle inequality gives diameter \(\le 2r\).
  3. Lower bound: the \(k + 1\) points \(\mu_1, \dots, \mu_{k+1}\) are pairwise at least \(r\) apart (each was farthest when chosen, and distances to chosen centers only shrink). Pigeonhole: any \(k\)-clustering puts two of them together, so its k-diameter is at least \(r\). Note: the book's statement writes \(\max_{j \in [d]}\); read \(j \in [k]\). If \(|\mathcal X| \le k\) the optimum is 0 and farthest-first also gets 0 (each point its own center); handle as an edge case.
- Exercise 5 (single linkage and the three properties).
  1. Fixed \(k\): scaling preserves the order of distances, so the same merges (SI holds). Never outputs a partition with \(\ne k\) parts, so richness fails (for \(|\mathcal X| > k\) or any \(\mathcal X\) with at least two partition sizes). Consistency holds: break ties by a fixed order of the edges; the clusters are the components after the \(m - k\) lightest Kruskal edges; every edge between two clusters comes after all of them; a consistent change only shortens edges inside clusters and only lengthens edges between them, so those edges still come first. (Kleinberg 2002.)
  2. Fixed bound \(r\): output = connected components of the graph with edges \(d \le r\). Consistency holds (within edges stay \(\le r\), between stay \(> r\)); richness holds (within \(r/2\), between \(2r\)); SI fails (two points at distance \(r\): one cluster; scale by 2: two).
  3. Pairs: fixed \(k\): SI + Co; fixed \(r\): Ri + Co; scaled bound \(f \max d\), \(0 < f < 1\): SI + Ri (richness needs \(|\mathcal X| \ge 3\) for the one-cluster partition, or a non-metric \(d\); with \(|\mathcal X| = 2\) the scaled rule always gives two singletons), Co fails (the three-message example under the theorem is a counterexample, which gives this part away; accept it as evidence and ask for the SI and Ri proofs).
- Not chosen: Exercise 1 (t·OPT; the rectangle \((0,0), (0,h), (w,0), (w,h)\) started at \((0,0), (0,h)\) gives \(w^2\) against \(h^2\); the prose states this construction and its conclusion in one sentence, so it is no longer a problem), Exercise 4 (k-diameter not center-based), Exercise 6 (SI, \(k\)-richness, Co; stated in the prose without proof as a way out).

## Next bug

Every message now comes with 50,000 word counts. Can it be squeezed into a handful of numbers without losing what makes messages different? Lessons 23a and 23b.

## Sources and choices

- J. Kleinberg, “An impossibility theorem for clustering”, NIPS 2002 (Advances in Neural Information Processing Systems 15). The theorem holds for two or more points. Any two of the three properties need three or more (on two points, scale invariance forces one output). Theorem 4.1: for two or more groups and enough points, choosing centers among the input points to minimize a continuous, non-decreasing, unbounded charge of the distance is not consistent. His refinement consistency allows only splitting, and with it the impossibility still holds; the lesson’s version, compatibility in either direction, is the one that escapes.
- Single linkage with k clusters leaves the widest possible gap between clusters: Kleinberg and Tardos, Algorithm Design, section 4.7.
- S. Lloyd’s method dates from a 1957 Bell Labs note, published in IEEE Transactions on Information Theory 28(2), 1982.
- The book states both that center-based objectives fail consistency and that k-means has it (p. 319). The lesson states only what Kleinberg proved, for centers among the messages.
- The book’s \(\max_{j \in [d]}\) in the k-diameter exercise (p. 321) is read as \(j \in [k]\).
- Ours, not the book’s: the twelve messages, the five points, the seven-vertex graph, the four-message bottleneck example, the impossibility example, the tie rules and termination argument, the complexity counts, the power iteration, and the mail world.
- Depends on: lesson 21b’s closing (the labelling team quits), eigenvectors from lesson 9b, entropy from lesson 18.

## Checks (2026-12-31)

Every complete program in the lesson runs with `python3 -I` and prints what the text says; the two build-it stubs pass their asserts with solutions. `3-page/lab_check.mjs` checks the lab’s claims on all batches.
