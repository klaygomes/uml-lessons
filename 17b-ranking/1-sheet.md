# Ranking and Bipartite Ranking

Objective: after this, you can say why a yes/no filter with high accuracy can be a worthless sorter; count the wrong pairs of an order by hand; tell a grade that weighs every pair from one that reads only the top; train a linear ranker through a stand-in for the grade the reader sees; and certify precision at 5 on fresh mornings.

Book: Chapter 17, PDF pp. 238 to 249: 17.4 Ranking: \(\pi(\mathbf y)\), 0-1, Kendall tau, NDCG with discount (pp. 238 to 240); 17.4.1 Linear predictors for ranking (17.6), Kendall hinge, NDCG hinge (17.7), (17.8), assignment problem (17.9), (17.10), Claim 17.3 (Birkhoff, von Neumann), Lemma 17.4 (pp. 240 to 243); 17.5 Bipartite ranking and multivariate performance measures, (17.11) (pp. 243 to 245); 17.5.1 Linear predictors for bipartite ranking, (17.12), (17.13), (17.14), the “Solving Equation (17.14)” pseudocode (pp. 245 to 247); 17.6 Summary, 17.7 Bibliographic remarks (pp. 247 to 248); 17.8 Exercise 4 (p. 249). Recap of lesson 17a: 17.2 (class-sensitive feature mapping, linear multiclass predictor, cost, generalized hinge (17.3) and its properties, multiclass SVM and SGD, Remark 17.3), pp. 230 to 235. Uses from earlier chapters: Claim 12.5 (max of convex is convex, p. 160), Claim 14.6 (subgradient of a max, p. 189). Split from lesson 17 (`17-multiclass-ranking/`) at “Ranking the inbox”.

## Path

| Section | Main path | Folds |
|---|---|---|
| 98% right and useless | the 2% filter; the busier mail room | |
| Three messages, three pairs | count by hand, figure, pencil, ranking hypothesis, Kendall tau loss | the 0-1 loss and π(y) |
| Nobody reads message 200 | bipartite ranking, threshold, a, b, c, d, recall, precision, precision at k, guess, AUC, talk, lab 1 | the four counts written out; the other measures; NDCG |
| Train for the lines that get read | guess: sort by the filter’s raw score; linear ranker; cost of a list; one morning of eight, figure; the bound in letters; which happy list | recap of 17a; flag lists, proof and BipartiteArgmax; pair surrogate; NDCG surrogate; assignment and linear program |
| Fix the bug | the made-up mail, the pair ranker, margin formula, lab 2, verdict locked until the lab | |
| Recap and the next bug | compliance | |
| Still not tired? | misconceptions, concept check, problem | answers, hint, solution, build-it |

## Key words

message, morning, score, ranking hypothesis, ranker, relevance, permutation induced by y, 0-1 ranking loss, Kendall tau loss, pair count, discount, discounted cumulative gain, NDCG loss, linear ranker, stand-in (surrogate), generalized hinge loss, assignment problem, permutation matrix, doubly stochastic, bipartite ranking, flagged, threshold, a, b, c, d, recall, precision, specificity, F1, F-beta, recall at k, precision at k, AUC, multivariate performance measure, certificate, margin.

## Numbers

- Three messages: relevances (2, 1, 0), scores (0.4, −0.3, 0.9): pairs (1,3) and (2,3) wrong, loss 2/3. Pencil: scores (0.5, 0.8, −1.0), loss 1/3.
- π(2, 1, 6, −1, 0.5) = (4, 3, 5, 1, 2).
- Ten messages at θ = 0: a, b, c, d = 2, 2, 1, 5; recall 2/3, precision 1/2, specificity 5/7, F1 4/7, F2 0.625, precision at 3 2/3, AUC 17/21, zero-one 0.3. Just below −0.4: 3, 3, 0, 4, precision still 1/2.
- Lab 1: 3 important among 10, 21 mixed pairs. With nothing important in the top three the most is 12 (important on lines 4, 5, 6). With an important message on top the count can be as low as 7.
- Six messages: discounts 0, 0, 0, 0.5, 0.63, 1; gain 7.13 of 9.02; NDCG loss 0.21; Kendall 5/15.
- Bound example: scores (1.4, 1.2, 1.0, 0.9, 0.8, 0.1, 0.0, −0.5), important 1, 3, 6, 7, three flags, u on 1, 3, 6. By number of flags on important mail (0 to 3): cost 1, 2/3, 1/3, 0; lead 0.8, 2.0, 2.2, 0; sum 1.8, 2.67, 2.53, 0. Ranker’s cost 1/3, bound 2.667, 56 lists.
- Linear ranker on (2,0), (1,3), (0,1) with w = (1, −1): scores 2, −2, −1; with relevances (2, 3, 1): Kendall 2/3, pair surrogate 7/3; NDCG chain (k = 2) 0.383, 5.383, 5.383.
- Assignment: A = [[1,4],[3,2]] costs 3 and 7. Blend example 19.6 from 17, 23, 21; best permutation 13.
- Margin with three certificates at δ = 0.05: n = 50 gives 0.219, n = 200 gives 0.109.

## The lab world

Each morning: 100 messages; each is an alert with probability 0.05 (features from N((4, 0), I)), mail from a colleague with probability 0.10 (N((0, 1), I)), otherwise unimportant (N((0, 0), I)). 400 training mornings. Code: 3-page/lab_data.py.

| Sorter | Training | Precision at 5, training | Precision at 5, 4,000 other mornings | Mixed pairs in order, training |
|---|---|---|---|---|
| Team’s filter, yeses first | per-message hinge SGD, 30,000 steps; accuracy 0.87, 2.4 flags a morning | 0.53 | 0.55 | not graded |
| Same filter, sorted by score | nothing new | 0.82 | 0.83 | 0.75 |
| Pair ranker | hinge on mixed pairs, 30,000 steps | 0.71 | 0.71 | 0.79 |
| Top-five ranker | exactly-five flag lists, 4,000 SGD steps, each on one of the 400 training mornings | 0.83 | 0.83 | 0.71 |

- This mail was chosen after others in which the rankers reached the same precision at 5. The page says so.
- The top-five ranker and the raw score are a tie for practical purposes. The page says so.
- Over six training seeds, yeses first ranges from 0.33 to 0.64 and the sorted filter from 0.827 to 0.831: “about half” in the opening is this training set.
- The top-five ranker compares the worst list with the five important messages it currently scores highest (the rest filled up when a morning has fewer than five). The bound holds for any allowed comparison list; the stand-in is not convex, and SGD has no guarantee here. The page says so.
- The convex stand-in with all true labels as the comparison (at least five flags) is in the fold and named on the main path; it is not one of the lab’s sorters.
- Certificate: measured − sqrt(log(6/0.05)/(2n)), target 0.73, three certificates, n from 50 to 800. Pass rates shown by the lab come from the 4,000 other mornings (mean and spread of one morning, normal approximation): for the raw score and the top-five ranker about 20 to 30 in 100 at n = 200, 97 to 99 in 100 at n = 400. The other two sorters never pass.
- The mornings of each certificate come from a fixed seed, so Reset (or reloading the page) brings the same ones back. After Reset the lab calls it practice.

## Concept check, answers

1. Pairs in order go from 17 to 19 of 21; precision at 3 stays 2/3.
2. Margin 0.096, certificate 0.584: no; 289 mornings; a certificate is below its measurement, and more mornings only shrink the margin.
3. a, b, c, d = 3, 2, 0, 5; F1 0.75; recall at 3 unchanged at 2/3; zero-one 0.2.
4. P: Kendall 1/15 = 0.067, NDCG 0.055. Q: Kendall 0.2, NDCG 0. Swaps with a Kendall cost and no NDCG cost: messages 6 and 2, or 2 and 4.

## Problem

Sorting maximizes the matching sum and the gain G (Exercise 4 of the chapter, with the bound on G added). Hint and solution are folded on the page. Exercise 5 (the two definitions of b) is mentioned in a fold as a good exercise.

## Choices and slips

- Not in the book: the mail story and all data; AUC; the certificate; the exactly-five comparison list; the prefix-sum cost O(r log r + PN); the identity used to maximize the sum (the book calls it easy to verify).
- The Kendall indicator is bounded with ≤, because for a pair tied in both the left side is 0 and the right side 1.
- The book writes the zero-one loss of bipartite ranking as (b + d)/(a + b + c + d); it is (b + c)/(a + b + c + d).
- The sum identity for π is stated for distinct scores; with ties the argmax is a set.
- A score equal to θ counts as not flagged. Ties in π(y) are broken by index.
- The book defines the groups Y_{a,b} for a, b in [r]; a = 0 and b = 0 are needed.
- Flagging exactly the top k is our concrete choice; the book asks for a + b ≥ k.

## Next bug

Compliance requires every filtering decision to be explained to a person. A weight vector with thousands of entries explains nothing. Lesson 18: decision trees.
