# Decision Trees

Objective: after this, you can define a decision tree over yes/no features and read its paths as rules; prove that threshold trees with \(k\) leaves shatter \(k\) points (so unrestricted trees are not PAC learnable) and state why trees over \(\{0,1\}^d\) have VC dimension \(2^d\); build the prefix-free preorder code with \((n+1)\lceil\log_2(d+3)\rceil\) bits, prove it prefix-free, and derive the description-length bound for trees from lesson 7b's MDL bound; run ID3 with training-error, information-gain and Gini gains, state its cost, and prove that the smooth gains are concave upper bounds of the training error that never go blind the way training error does; prune a tree bottom-up with the bound; reduce real-valued threshold splits to yes/no features (with proof) and find the best threshold in \(O(dm\log m)\); define a random forest and say what it costs in time and in readability.

Book: Chapter 18, Decision Trees, PDF pp. 250 to 257: opening and the papaya tree p. 250; 18.1 sample complexity pp. 251 to 252 (Equation 18.1 p. 252); 18.2 algorithms and ID3 pp. 252 to 253 (hardness footnote 2 p. 252); 18.2.1 gain measures pp. 253 to 254; 18.2.2 pruning p. 254; 18.2.3 thresholds p. 255; 18.3 random forests pp. 255 to 256; 18.4 summary and 18.5 remarks p. 256; 18.6 exercises pp. 256 to 257. Uses Theorem 7.7 (MDL bound) and the prefix-free definition from Chapter 7 (lesson 7b), the VC dimension, shattering and the fundamental theorem from Chapter 6 (lesson 6a), the ERM for decision stumps of Section 10.1.1 (lesson 10a), and the hardness discussion of Chapter 8 (lesson 8).

Bug: compliance requires every filtering decision to be readable and auditable by a person; the shipped filter is a weight vector over a few thousand word counts, accurate and certified but unreadable.
Fix: act 2 of the lab: grow a tree with ID3 on the 29 approved yes/no features, prune it (or stop it early) and choose a label count from 200 to 2,000, so that the tree has at most 8 leaves, its description-length bound at \(\delta = 0.05\) is at most 0.25, and the recipe passes at least 9 times in 10. Fewer labels is better.

Key words: decision tree (short form "tree"; not "rule tree", "classifier"), root, internal node, leaf, splitting rule (the test \(\mathbb 1[x_i = 1]\) or \(\mathbb 1[x_i < \theta]\) at a node; not "condition", "test" as a term), "yes" child / "no" child (not "left" / "right"; the book says left and right), path (root to leaf; read as a rule), rule (plain word for a path read as a sentence; never for the hypothesis as a whole), size \(n\) (number of nodes, internal and leaves; not "complexity"), depth (internal nodes on the longest path; "levels" = depth + 1, used where the book says "height"), block (one \(\lceil\log_2(d+3)\rceil\)-bit unit of the code), preorder, open slots (the decoding counter), description language, description length \(|h|\), prefix-free, MDL (from lesson 7b, used as there), bound / certificate (bound = the right-hand side; "certificate" is the story word for a bound an auditor can rely on, as in lessons 10b and 11), gain (not "score", "impurity decrease"), training error (the book's "train error"; only as the name of the gain \(C(a) = \min\{a,1-a\}\), never for \(L_S\) of a hypothesis, which stays empirical risk), information gain, entropy, Gini index, concave / strictly concave, ID3, greedy, prune / pruning (not "trim"), threshold (not "cutoff"), random forest (not "ensemble" as a term; "vote" as in lesson 10a), resample (the book's "subsample with replacement"; not "bootstrap" in prose), message, feature, junk / keep (labels 1 / 0 again), example, training sequence (not "training set"), hypothesis, empirical risk, true risk, VC dimension, shatter, accuracy \(\varepsilon\) (never \(\epsilon\)), confidence \(\delta\), sample size \(m\).

Terms:
- decision tree: finite rooted binary tree, internal nodes labelled by \(i \in [d]\) with "yes" (\(x_i = 1\)) and "no" (\(x_i = 0\)) children, leaves labelled in \(\{0,1\}\); predicts by walking root to leaf (p. 250, p. 251).
- size \(n\) and depth: nodes; internal nodes on the longest root-to-leaf path. Every internal node has two children, without loss of generality (footnote 1, p. 252).
- threshold splitting rule: \(\mathbb 1[x_i < \theta]\), \(i \in [d]\), \(\theta \in \mathbb R\) (p. 251).
- tree code: \(n + 1\) blocks of \(b = \lceil\log_2(d+3)\rceil\) bits, nodes in preorder then an end block; block options: internal node \(\mathbb 1[x_i = 1]\) (\(d\) of them), leaf 1, leaf 0, end (pp. 251 to 252).
- \(\mathbb P_S\): probability under the uniform distribution over the examples of \(S\) (p. 253).
- Gain\((S, i) = C(\mathbb P_S[y=1]) - (\mathbb P_S[x_i=1]\,C(\mathbb P_S[y=1 \mid x_i=1]) + \mathbb P_S[x_i=0]\,C(\mathbb P_S[y=1 \mid x_i=0]))\), with \(C(a) = \min\{a, 1-a\}\) (training error), \(-a\log a - (1-a)\log(1-a)\) (information gain, entropy), \(2a(1-a)\) (Gini index) (pp. 253 to 254).
- ID3\((S, A)\) (p. 253); generic pruning procedure (p. 254); threshold features \(\mathbb 1[x_i < \theta_{j,i}]\), \(\theta_{j,i} \in (x_{j,i}, x_{j+1,i})\) (p. 255).
- random forest: majority vote over trees grown by \(A\) on \(S\) and i.i.d. random vectors \(\theta\); the book's choice: resample \(S'\) of size \(m'\) from \(S\) with replacement, subsets \(I_t \subseteq [d]\) of size \(k\), ID3 restricted at each split to \(I_t\) (pp. 255 to 256).

Misconception: "ID3 finds the best tree." Why wrong: it is greedy; minimizing the bound is NP-hard (if P ≠ NP), and the second end problem shows depth-2 ID3 stuck at training error 1/4 where a depth-2 tree has 0.
Second misconception: "zero empirical risk means a good tree." Why wrong: on noisy mail, full ID3 trees memorize the noise: true risk about 0.22 against a floor of 0.1, bound near 0.9.
Third misconception: "pruning with the bound uses the data twice, so the certificate is void." Why wrong: the bound holds for every tree simultaneously and the code is fixed before \(S\); only a data-dependent code would void it.
Fourth misconception: "training error is the natural gain." Why wrong: its gain is exactly 0 for every split that leaves both majorities on the same side; about half of random splits (49,934 of 100,000).

Worked examples (`data/figures.py` reproduces the lab-world numbers):
1. Tiny world: all 16 FLUN messages once, truth junk iff \(U \wedge (F \vee L)\), 6 junk. Gains (F, L, U, N) at the root: err 0, 0, 0.25, 0; info 0.049, 0.049, 0.549, 0; gini 0.031, 0.031, 0.281, 0. At the \(U = 1\) node (8 messages, 6 junk): err 0, 0, 0, 0; info 0.311, 0.311, 0, 0; gini 0.125, 0.125, 0, 0. ID3 with any gain (ties lowest index): U, then F (leaf 1), then L (leaf 1 / leaf 0), "no" of U leaf 0: 7 nodes; code `010 000 100 001 100 101 101 110`, 24 bits. Training error with ties toward the highest index: 13 nodes, empirical risk 0, 42 bits. (Information gain with ties toward the highest index picks L before F: still 7 nodes.)
2. Lab world, one draw (seed 0 of `draw`, \(m = 300\), \(\delta = 0.05\)): ID3 information gain 107 nodes, \(L_S = 0\), bound 0.952, \(L_{\mathcal D} = 0.220\); pruned 7 nodes, 4 leaves, \(L_S = 0.100\), bound 0.370 (0.3698), \(L_{\mathcal D} = 0.100\), the true tree. Gini: 107 nodes (\(L_{\mathcal D}\) 0.244), pruned 7; training error: 173 nodes (bound 1.207, \(L_{\mathcal D}\) 0.254), pruned 7, bound 0.37. Seed 0, \(m = 1{,}000\): 321 nodes, bound 0.898, \(L_{\mathcal D}\) 0.216; pruned 7 nodes, \(L_S = 0.096\), bound 0.244.

Derivation (all proofs are in the prose):
- Threshold trees with \(k\) leaves shatter \(k\) points: chain tree with midpoints (p. 251 states it; the chain construction is ours). Infinite VC dimension, not PAC learnable (lesson 6a).
- Trees over \(\{0,1\}^d\) express every function, VC dimension \(2^d\): stated in the prose, proved in the answer to the first end problem (p. 251 defers it to Exercise 1).
- Tree code prefix-free: end block appears only last (proper prefixes); open-slot counter for injectivity, by induction (the book says "it is not hard to show", p. 252; proof ours). Functions described by a smallest tree with a fixed tie rule (ours; the book treats trees as hypotheses directly).
- Description-length bound \(L_{\mathcal D}(h) \le L_S(h) + \sqrt{((n+1)b + \log(2/\delta))/(2m)}\) from Theorem 7.7 (Equation 18.1, p. 252, with \(\log_2(d+3)\) unrounded).
- Gain proposition: upper bounds (Gini by \(1 - a \ge 1/2\); entropy by concavity between \(H(0) = 0\) and \(H(1/2) = 1\)); all gains \(\ge 0\) by concavity and the law of total probability; strict positivity for entropy and Gini by strict concavity (second derivatives \(-4\) and \(-1/(a(1-a)\ln 2)\), about \(-7.7\) at \(a = 0.75\); chords reaching the endpoints 0 or 1 handled by Rolle's theorem on \(\varphi\) = \(C\) minus the chord); training-error gain exactly 0 when \(p_1, p_0\) on the same side of 1/2. The book only states "smooth and concave upper bounds" (p. 254); the proofs and the blindness statement are ours.
- Threshold reduction: same shape, nodes and training labels (p. 255 says "easy to verify"; proof ours).

Algorithms:
- ID3 (p. 253): \(O(md^2)\) time (gain by four counts, \(O(md)\) per level, depth \(\le d\)), \(O(md)\) space (at most \(m/2\) internal nodes per level), \(O(d)\) prediction. Ties: argmax toward lowest index, majority toward 1 (our convention; the book leaves ties open). Empty child: leaf 1 vacuously (the book's pseudocode, literally).
- Generic pruning (p. 254) with the bound as \(f\): \(O(n(md + n))\) time; the unchanged tree preferred on ties (ours). `data/figures.py` walks in postorder, "yes" subtree first.
- BestThreshold sort-and-sweep: \(O(m\log m)\) per feature, \(O(dm\log m)\) per node, against the naive \(O(dm^2)\) (p. 255 states both costs; the sweep pseudocode is ours, modeled on lesson 10a's stump ERM).
- Random forest (pp. 255 to 256): \(O(Tm'kd)\) training, \(O(Td)\) prediction.
- Build-it challenge: `gain`, `id3`, `nodes`, `predict`, `encode`, `tree_bound`, `prune`, `thresholds`, `forest`, `vote`. Asserts: tiny tree 7 nodes and 24 bits; seed-0 \(m = 300\) full tree 107 nodes, pruned 7, bound rounds to 0.37; 7 thresholds for the hours; forest disagreement with \(f\) below 0.05 and single tree above 0.1 on `draw(4000, Random(1))`. A reference solution gave forest 0.009 to 0.013 and single tree 0.15.

Figures (`2-figures/figures.mjs`, numbers from `data/figures.py`):
- tree (still): the auditor's tree, each leaf's path as a rule.
- split (still): the unknown-sender node (6 junk of 8) split on F (4 of 4, 2 of 4) and on N (3 of 4, 3 of 4); both leave 2 mistakes.
- gain-curves (still): entropy and training error with the chords of the F split; gaps 0.311 and 0. Gini left out on purpose.
- code (step by step, 8 steps): preorder blocks of the 7-node tree.
- prune (still, in a fold): the root step at m = 300, seed 0.

Labs (`3-page/lab.js`, `3-page/model.js`; `3-page/lab_check.py` compares the model with `data/figures.py`: all equal):
- Lab 1, one draw (seed 0, 1,000 labels). Prediction: true risk of the tree that fits every label (0.216). One control: depth limit 0 to 11. Certificate by depth 0 to 11: 0.481, 0.309, 0.334, 0.301, 0.382, 0.492, 0.607, 0.715, 0.814, 0.879, 0.896, 0.898. True risk: 0.400, 0.200, 0.200, 0.100 (depths 3 to 5), 0.125, 0.169, 0.219, 0.217, 0.216, 0.216.
- Lab 2, fix the bug. Prediction: depth 3 with 2,000 labels passes about 8 weeks in 10 (82 of 100 draws, seeds 1000 to 1099; 796 of 1,000 in the review). Controls: recipe (full, depth 2, depth 3, prune), labels 200 to 2,000 in steps of 100, one button; each press is a new draw (seed 1000 + week). Win: at most 8 leaves, certificate at most 0.25, and odds of passing at least 90% at that size. The odds are `binomCdf` on the true risk of the tree just grown: a calculation with the tree's shape held fixed, within 1.5 points of 1,000 real fresh weeks in the settings tried. Refusals name one cause: too many leaves; the depth limit (depth 2); too few labels (rule not found, or price so high that a week with 0.1 of mistakes fails); typos (otherwise). From week 2 the lab says what is still guaranteed across the weeks by the union bound, \(100 - 5k\) percent. Pruned passes on 0, 0, 32, 83, 93, 99, 100 of 100 draws at m = 200, 500, 900, 1,100, 1,200, 1,300, 2,000; depth 2 never. All four recipes, 19 label counts and 8 draws each were driven in the built page on 2026-12-31: no message named a wrong cause.

Concept check, answers (folded on the page; the longer version):
1. All gains are 0 at every node (both examples have the same message). Root: F (lowest index); "yes" (\(x_F = 1\)) gets both examples; "no" is empty, so a leaf 1 (vacuous first test). Next L: message has \(x_L = 0\), so the "yes" child is empty (leaf 1) and "no" gets both. Then U ("yes" both, "no" empty leaf 1), then N ("yes" both, "no" empty leaf 1), then \(A = \emptyset\): majority, a tie, leaf 1. Tree: 4 internal nodes and 5 leaves, all labelled 1: \(n = 9\), 30 bits, \(L_S = 1/2\). No tree can do better than 1/2: the two examples have the same message and different labels, and any hypothesis gives that message one label. Pruning with the bound returns a single leaf (the reference returns leaf 1; leaf 0 ties), 6 bits, bound 2.056 against 3.402 for the 9-node tree (both vacuous at \(m = 2\)). Look for: vacuous leaves, the irreducible 1/2, and that ID3 grows useless nodes when gains are all 0.
2. The description-length bound holds on one event of probability at least \(1 - \delta\) for every tree simultaneously, so it holds for the tree pruning picks, whatever rule picked it. The code depends only on \(d\), fixed before \(S\). Dropping unused features after seeing \(S\) makes the language a function of \(S\): the weights \(2^{-|h|}\) used in the MDL proof (via SRM over singletons with \(w(h) = 2^{-|h|}\)) would be chosen after the data, so the bad events in the union bound are not the ones budgeted, and the step "apply lesson 7b's MDL bound to a language fixed in advance" fails (lesson 7b's commit-order warning). Accept: "the union bound's events must be fixed before sampling".
3. 11 nodes: 12 blocks of 5 bits = 60 bits, bound \(0.08 + \sqrt{(60 + \log 40)/3000} = 0.2257\); 7 nodes: 40 bits, \(0.10 + \sqrt{(40 + \log 40)/3000} = 0.2207\). The 7-node tree wins by 0.005. The 11-node tree wins when \((\sqrt{63.689} - \sqrt{43.689})/\sqrt{2m} < 0.02\), i.e. \(m > 2{,}348.7\): from \(m = 2{,}349\) on (bounds 0.19643 each at that \(m\), 11-node strictly smaller). Look for: blocks = nodes + 1, natural log in \(\log(2/\delta)\).

End problems (answers folded on the page). They train what the chapter's two exercises train (Section 18.6, PDF pp. 256 to 257), with our own wording and data:
- No labelling is out of reach: induction on \(d\), asking \(x_1 = 1\); depth at most \(d\), so VC dimension exactly \(2^d\). Depth counts internal nodes; the book counts levels (\(d + 1\)).
- Either, but never both: junk is F xor L, eight labelled messages (F, L, N, label): 101 1, 101 1, 011 1, 010 1, 001 0, 000 0, 110 0, 110 0. Root gains F 0, L 0, N 0.189; after N, two more questions at most leave 2 mistakes of 8; F then L on both sides leaves none. A program on the page checks all of it.

Next bug: new kinds of mail keep arriving that match no existing rule and fall down the tree to arbitrary leaves; the simplest idea of all is to label a new message like the labelled messages most similar to it. Does that work, and when does it fail? Chapter 19, nearest neighbor.

Checks (2026-12-31, after the review round):
- `check_python`: 15 complete programs print the same in the page and in `python3`; the 16th is the build-it, unsolved by design. `check_runner`: every program runs. The old page's failing program was a bare `assert forest_disagreement ...` fragment with its own Run button; it is now part of the build-it program.

Forest numbers ("about 0.11", "about 3,500 nodes"). Setup: `draw(500, Random(0))`; 25 trees, each on a resample of 500 with replacement; information gain; 10 features offered per split, drawn among those still free; gain ties to the lowest index, majority ties to junk; true risk \(0.1 + 0.8\,\mathbb P[\text{forest} \ne f]\). One forest per seed: seeds 0 to 3 give 0.108 to 0.110 and 3,457 to 3,571 nodes; over 500 seeds the review got mean 0.107 (0.103 to 0.115) and 3,257 to 3,731 nodes. The measuring script, run with the number of seeds as its argument:

```python
import math, random, sys

def f(x):
    return int(x[2] and (x[0] or x[1]))

def draw(m, rng):
    S = []
    for _ in range(m):
        x = tuple(int(rng.random() < 0.5) for _ in range(29))
        S.append((x, f(x) if rng.random() >= 0.1 else 1 - f(x)))
    return S

def H(a):
    return sum(-p * math.log2(p) for p in (a, 1 - a) if p > 0)

def junk(T):
    return sum(y for _, y in T) / len(T)

def grow(S, free, k, rng):
    ones = sum(y for _, y in S)
    if ones == len(S):
        return 1
    if ones == 0:
        return 0
    if not free:
        return int(2 * ones >= len(S))
    offered = sorted(rng.sample(free, min(k, len(free))))
    def gain(i):
        parts = [[z for z in S if z[0][i] == v] for v in (1, 0)]
        return H(junk(S)) - sum(len(T) / len(S) * H(junk(T)) for T in parts if T)
    j = max(offered, key=lambda i: (gain(i), -i))
    rest = [i for i in free if i != j]
    return (j, grow([z for z in S if z[0][j]], rest, k, rng),
            grow([z for z in S if not z[0][j]], rest, k, rng))

def predict(T, x):
    while not isinstance(T, int):
        T = T[1] if x[T[0]] else T[2]
    return T

def nodes(T):
    return 1 if isinstance(T, int) else 1 + nodes(T[1]) + nodes(T[2])

S = draw(500, random.Random(0))
fresh = [x for x, _ in draw(20000, random.Random(1))]
for seed in range(int(sys.argv[1])):
    rng = random.Random(seed)
    F = [grow([rng.choice(S) for _ in S], list(range(29)), 10, rng) for _ in range(25)]
    d = sum(int(2 * sum(predict(t, x) for t in F) > 25) != f(x) for x in fresh) / len(fresh)
    print(seed, round(0.1 + 0.8 * d, 3), sum(map(nodes, F)))
```

Assumptions:
- Block length: the book writes \(\log_2(d+3)\) bits per block; a block must be a whole number of bits, so the lesson uses \(\lceil\log_2(d+3)\rceil\) (book check 2026-11-21: confirmed, pp. 251 to 252 write \(\log_2(d+3)\) unrounded in the block size and in Equation 18.1), and the lab chooses \(d = 29\) so that \(d + 3 = 32\) and the two agree (5 bits).
- The book's ID3 pseudocode has, after the argmax, a second test "if all examples in S have the same label, return a leaf whose value = majority of labels in S", which can never trigger (the first two lines already returned); the lesson omits it, which changes no output. Book check 2026-11-21: confirmed (p. 253; an empty \(S\) also returns at the first line, vacuously).
- The book indexes the constructed thresholds \(\theta_{0,i}, \dots, \theta_{m+1,i}\) with \(\theta_{j,i} \in (x_{j,i}, x_{j+1,i})\), which only defines \(j = 0..m\); the lesson uses \(j = 0..m\), skips empty gaps between tied values, and says "at most \(d(m+1)\), about \(dm\)" for the book's \(dm\). Book check 2026-11-21: confirmed (p. 255: \(\theta_{m+1,i}\) would need \(x_{m+2,i}\), which is undefined).
- The first end problem says depth \(d\) (\(d + 1\) levels) where the book says "height at most \(d + 1\)" (Exercise 1, p. 256) and "depth of \(d + 1\)" (p. 251): a choice, the same tree counted by internal nodes instead of levels; the lesson's definition of depth makes it exact.
- Random forests: the book draws each \(I_t\) from all of \([d]\); the lesson's pseudocode draws the \(k\) features among those still available on the path, so a split always has a candidate (a choice, valid: the book allows "many ways" to pick \(A\) and \(\theta\), p. 255). The \(1 - 1/e \approx 63\%\) resample fact, the forest numbers, and "when the truth is not a small tree, forests are often the more accurate choice" are not in the book (the book says only that a small \(k\) "may prevent overfitting"); the last is general background, marked as such in the prose by "often".
- Not in the book: the chain-tree construction; the proofs of prefix-freeness, of the gain proposition, and of the threshold reduction; the "smallest tree" description of a function; the training-error blindness statement and its 49,934-of-100,000 simulation; ID3's \(O(md^2)\) time and \(O(md)\) space analysis, the pruning cost \(O(n(md + n))\), the forest cost; the BestThreshold pseudocode; entropy in base 2 (the book writes \(\log\); the base does not change the argmax). The NP-hardness of minimizing the bound is the book's footnote (p. 252), citing Hyafil and Rivest 1976 (p. 256); the lesson states it without proof.
- "ID3" expanded as "Iterative Dichotomizer 3" is the book's (p. 252). The prose omits the book's attributions (Quinlan's ID3 and C4.5, Breiman et al.'s CART, Breiman 2001 for forests, Kearns and Mansour 1996 for the smooth gains) to keep the story moving; add a one-line history if wanted.
- The mail world (29 approved features, the auditor's tree as the truth, 10% misclicks, the 2,000-label budget, the 8-leaf limit, the 0.25 target) and the eight hours are invented for the lesson. The book's running example is a papaya tree (p. 250).
- The opening follows lesson 17b's cliffhanger (the compliance letter, and a weight vector with one block of word weights per folder), and lesson 19's opening picks up this lesson's next bug (mail that matches no rule).
- Labels return to \(\{0, 1\}\) (the book's Chapter 18 setting), after lesson 10a's \(\pm 1\).
