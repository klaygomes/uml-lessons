# Online Mistake Bounds

Objective: after this, you can state the online protocol and explain why the guarantees about unseen mail from lessons 2 to 20 don’t survive an adaptive adversary (lesson 9a’s Perceptron ceiling, which needs no distribution, does); define mistake bounds and online learnability; prove the mistake bounds of Consistent (\(|\mathcal H| - 1\)) and Halving (\(\log_2|\mathcal H|\)); define shattered trees and the Littlestone dimension, prove the tree lower bound, the root split and SOA’s bound, and so the exact characterization \(M_{\text{SOA}}(\mathcal H) = \mathrm{Ldim}(\mathcal H)\); prove \(\mathrm{VCdim} \le \mathrm{Ldim}\) with an infinite gap; and give each learner’s time and space per round.

Book: Chapter 21, PDF pp. 287 to 293, and exercises pp. 305 to 306. Opening p. 287 (online vs batch, papaya rounds); §21.1 pp. 288 to 293 (protocol, adversary and the same-instance attack p. 288; realizability, Definition 21.1 mistake bounds and online learnability p. 288; Remark 21.1 computation ignored pp. 288 to 289; Consistent and version space, Corollary 21.2 p. 289; Halving p. 289, Theorem 21.3 p. 290); §21.1.1 pp. 290 to 293 (game view and tree strategy p. 290; node indices \(i_{t+1} = 2i_t + y_t\) and closed form p. 291; Definition 21.4 shattered tree, Figure 21.1, Definition 21.5 Ldim, Lemma 21.6 lower bound p. 291; Examples 21.2 finite, 21.3 singletons pp. 291 to 292, 21.4 thresholds p. 292; SOA p. 292; Lemma 21.7 p. 293, Corollary 21.8 p. 293; Theorem 21.9 VCdim \(\le\) Ldim p. 293). Exercises 1, 2, 3 and 5 (§21.7). Split from lesson 21 (`21-online-learning/`), which ended at “Littlestone dimension against VC dimension”; §21.2 to §21.4 are lesson 21b.

Bug: the spammers adapt after every decision the filter makes; mail arrives one message at a time with no fixed distribution, so every guarantee about unseen mail that assumes \(S \sim \mathcal D^m\) is void (lesson 9a’s Perceptron ceiling needs no distribution and stays), and the nightly retrain loses every morning.
Fix: online learning with a proved mistake bound. Act 2 of the lab: three realizable weeks, each with a class and a mistake budget; the reader types a true ceiling for each learner, chooses one, and the week ships only if the chosen ceiling is within the budget. The adversary then plays optimally and the realized count, never above the ceiling, is shown.

Key words: message, junk (1) / keep (0), round (not “step” or “iteration” for one pass of the protocol), prediction \(p_t\), label \(y_t\), mistake (\(p_t \neq y_t\); not “error” as a count), online learner, adversary (not “opponent” after its definition), realizable / realizability, mistake count \(M_A(S)\), mistake bound \(M_A(\mathcal H)\), online learnable, Consistent, version space (not “surviving set” as a term; “survivors” allowed as the plain word), Halving, vote, binary tree, root, depth, complete, shattered tree (shatter as in lesson 6a), Littlestone dimension \(\mathrm{Ldim}\), tree lower bound, root split (our name for the recursion), Standard Optimal Algorithm (SOA), VC dimension, mistake budget (the lab’s word for the week’s allowed mistakes). Notation: \(T\) rounds (never \(m\) for rounds; \(m\) stays the sample size and appears only in the opening), \(\varepsilon\) and \(\delta\) do not appear, \(\log_2\) written out.

Terms:
- round: one pass of receive \(x_t\), predict \(p_t\), see \(y_t\), update.
- online learner: an algorithm that predicts each round from the past rounds only.
- adversary: whoever chooses each message and, after seeing the current prediction, its label.
- realizable sequence: some \(h^\star \in \mathcal H\) has \(y_t = h^\star(x_t)\) for all \(t\).
- mistake bound: \(M_A(\mathcal H) = \sup_S |\{t : p_t \neq y_t\}| \le B < \infty\) over realizable \(S\); online learnable: some \(A\) has one. Learners here are deterministic.
- version space \(V_t\): the hypotheses consistent with rounds \(1, \dots, t-1\).
- shattered tree: complete binary tree of depth \(d\) of messages such that every label path is followed by some \(h \in \mathcal H\).
- Littlestone dimension: the largest depth of a shattered tree (\(\infty\) if unbounded).

Misconception: “online learning is batch learning one example at a time.” · Why wrong: what changes is who chooses the examples; thresholds have VC dimension 1 (easy in batch) and Littlestone dimension \(\infty\) (impossible online).
Second: “any consistent hypothesis will do.” · Consistent can be forced into \(|\mathcal H| - 1\) mistakes, Halving at most \(\log_2|\mathcal H|\).
Third: “the Littlestone dimension is the VC dimension renamed.” · It is at least the VC dimension and can be infinitely larger, because each next message may depend on the labels so far.

Worked examples (all computed; every program is in the prose and rerun by `_kit/check_python.mjs`):
0. A learner that always says junk: 3 mistakes on 1000 (junk), 0100, 0010, 0001 (keep), all labelled by \(h_F\); 100 on a hundred times 0000 keep. A majority-of-past-labels learner against the opposite-label attack: 100 of 100.
1. Consistent on \(\mathcal H_1\), order F, L, U, N: 1000, 0100, 0010 all keep, three mistakes, version spaces LUN, UN, N.
2. Halving on \(\mathcal H_1\): 1100 keep (2 : 2), 0010 keep (1 : 1), 1111 junk: two mistakes, sizes 4, 2, 1; \(4 \cdot 2^{-2} = 1\). A million hypotheses: 999,999 against 19.
3. Depth-2 shattered tree for \(\mathcal H_1\): root 1100, left 0010, right 1000. Depth 3 needs 8 rules. Node path for labels (1, 0): [1, 3].
4. Ldim: \(\mathcal H_1\) 2; 8 singletons 1; thresholds on 7 scores 3, on 15 scores 4; on \([0, 1]\) infinite (20 mistakes in 20 rounds with exact fractions).
5. The nine rules (A1 to A5: junk only on their sender; B00 to B11: junk on the prize draw, digits for pitch and survey): Ldim 2; worst case Consistent 7 (theorem 8), Halving 3, SOA 2. Both games are written out on the main path.
6. VC against Ldim: \(\{1100, 1010\}\) is shattered by \(\mathcal H_1\), and so is the level tree.

Derivation (every result proved in the prose):
- Consistent \(\le |\mathcal H| - 1\); Halving \(\le \log_2|\mathcal H|\) via \(1 \le |V_{T+1}| \le |\mathcal H|2^{-M}\).
- Tree lower bound (Lemma 21.6); finite classes \(\mathrm{Ldim} \le \log_2|\mathcal H|\); singletons 1; thresholds \(\infty\).
- Root split \(\mathrm{Ldim}(V) = \max_x (1 + \min\{\mathrm{Ldim}(V^{(0)}), \mathrm{Ldim}(V^{(1)})\})\) and monotonicity under subsets: stated and proved by us; the book’s proof of Lemma 21.7 uses the construction in one sentence. SOA’s bound (Lemma 21.7) then by contradiction; Corollary 21.8.
- VCdim \(\le\) Ldim (Theorem 21.9).

Algorithms: Consistent, Halving (\(O(|\mathcal H|)\) evaluations per round and space); SOA (two Ldim computations per round, exponential in general by the recursion). Build-it challenge: `consistent`, `halving`, `ldim`, `soa` on starter data (\(\mathcal H_1\) on 16 messages; a 6-round stream; 16 thresholds on 15 grid scores). The starter fails as a stub (first assert, exit 1) and passes with a reference solution. Asserts: Consistent 3, Halving 1, Ldim of \(\mathcal H_1\) 2, Ldim of the thresholds 4, SOA 1 (its one mistake is round 3, 0010, where \(\{h_U, h_N\}\) splits into two parts of dimension 0, a tie, junk). Step 4 (worst-case adversary) has no assert; expected 3, 2, 2.

Figures:
- protocol: one round as a system picture, with the batch setting faint below.
- version-space: Consistent (4, 3, 2, 1) beside Halving (4, 2, 1), mistake rounds only.
- shattered-tree: the depth-2 tree for \(\mathcal H_1\), shown with the names, after the reader has built it by hand.
- glue: two shattered trees of depth \(d\) under one message make depth \(d + 1\).

Labs (the drawing adapts the iwrzwr Causal Relay study; model in `3-page/model.js`, checked against a Python reference by `3-page/lab_check.py`):
- Act 1, the reader as adversary. Prediction: Halving on thresholds over 15 scores, answer 4. Then click a message, see the two camps and their counts, read the prediction, call the label; the losing camp is struck out. A label no surviving rule gives is off. After the first finished game, menus open: class (scores, \(\mathcal H_1\), eight senders) and learner (Halving, Consistent), plus “Show me the best attack”. “The most any adversary can force” comes from exhaustive search. On eight senders Halving’s worst case is 1 (with three or more rules one sender is outvoted, so a mistake leaves one rule; with two it is a tie), which answers book Exercise 3: don’t offer that exercise as a problem.
- Act 2. Prediction: Halving on ten one-feature rules, answer 3. Each week the reader types, for each learner, a ceiling that is true and at least as low as its theorem’s (\(|\mathcal H| - 1\), \(\lfloor \log_2 |\mathcal H| \rfloor\), Ldim); a sharper true number is accepted and said to be sharper, a looser true one is called true but not tight enough, and only a number below the exact worst case is called too low. Three tries. Theorem numbers (exact worst case where it differs): week 1 ten rules, budget 3: 9, 3, 3; week 2 the nine rules, budget 2: 8 (7), 3, 2; week 3 thresholds on 15 scores, budget 4: 15, 4, 4. Extra weeks: eight senders budget 1: 7, 3 (1), 1, so Halving ships too if the reader proves 1; thresholds on 7 scores budget 3; \(\mathcal H_1\) budget 2. After shipping, the best adversary forces its worst and 200 more messages bring no mistake.

Concept check, answers (folded on the page under each question; critique against these):
1. The prediction rule is used in exactly one place: “SOA predicted \(p_t\) because its side had the larger (or tied) dimension, so \(\mathrm{Ldim}(V^{(p_t)}) \ge \mathrm{Ldim}(V^{(y_t)}) = d\)”; this is what puts both parts at dimension \(d\) and lets the root split give \(d + 1\). For the smaller-side variant, a mistake leaves the larger part, whose dimension can equal \(\mathrm{Ldim}(V_t)\), so the potential need not drop. \(\mathcal H_1\) works (Ldim 2): 1000, 0100, 0010, all called keep, give 3 mistakes. So do the nine rules: on the prize draw the variant says keep, the adversary says junk and keeps the B side, which forces 2 more. An uneven split alone is not enough: at some round the bigger side has to be as deep as all the survivors together (for \(\mathcal H_1\), round 2: 0100 leaves U, N, still dimension 1).
2. Ldim 5 (the binary search depth, \(\lfloor\log_2 32\rfloor\)). Consistent’s bound: \(|\mathcal H| - 1 = 31\). Halving’s: \(\log_2 32 = 5\) (a ceiling). SOA: exactly 5, since the tree lower bound forces 5 on every learner and SOA makes at most \(\mathrm{Ldim} = 5\). Budget 5: Halving and SOA ship, Consistent does not (its bound 31 is over budget; the bound is the certificate, a lucky run does not count). On \([0, 1]\) the class is infinite, Halving’s bound is \(\infty\), and \(\mathrm{Ldim} = \infty\), so by the tree lower bound no learner has any mistake bound: nothing ships, whatever the budget. Look for the learner using the tree lower bound for “exactly”, not just SOA’s upper bound.

End-of-chapter problems (§21.7, PDF pp. 305 to 306). In the prose: Problem 1 = Exercise 2, Problem 2 = Exercise 5 (online-to-batch). In chat, hints one rung at a time.
- Exercise 2 (Halving tight), standard. Hint and answer are folded on the page.
  1. You want every mistake to remove exactly half the version space, so you want every vote to be a tie. Which class splits evenly on every new message?
  2. Take \(\mathcal X = \{1, \dots, k\}\) and \(\mathcal H\) = all \(2^k\) functions from \(\mathcal X\) to \(\{0,1\}\). After rounds on \(1, \dots, t-1\), the version space is all functions with those labels fixed: \(2^{k-t+1}\) of them.
  3. On message \(t\), exactly half say 1: a tie, so Halving predicts 1. Label it 0. Each round is a mistake; after \(k\) rounds one function remains, and it is in \(\mathcal H\), so the sequence is realizable. \(k = \log_2|\mathcal H|\) mistakes. Works for every power of two.
- Exercise 5 (online-to-batch), standard; hint in the book points at the SGD proof (Theorem 14.8).
  1. \(\mathbb E_r[L_{\mathcal D}(h_r)] = \frac1T\sum_t L_{\mathcal D}(h_t)\) for fixed messages. Take expectation over the messages too.
  2. \(h_t\) depends only on \(x_1, \dots, x_{t-1}\) (and their labels by \(h^\star\)); \(x_t\) is independent of them. So \(\mathbb E[\mathbb 1[h_t(x_t) \ne h^\star(x_t)] \mid x_1, \dots, x_{t-1}] = L_{\mathcal D}(h_t)\).
  3. Sum over \(t\): \(\sum_t \mathbb E[L_{\mathcal D}(h_t)] = \mathbb E[\text{number of mistakes}] \le M_A(\mathcal H)\), since the sequence is realizable. Divide by \(T\).
- Not chosen: Exercise 1 (solved by worked example 1 in the prose); Exercise 3 (Halving on singletons, answer 1 for every \(d \ge 2\)): not offered as a problem, because lab act 1 lets the reader find it. Exercise 4 (doubling trick) is lesson 21b’s problem.

Next bug: the weekly design newsletter of lesson 3, message 0110, is reported as junk by finance and kept by design an hour later. No hypothesis agrees with both labels, the version space is empty, and every learner of this lesson rests on it never being empty. What does Halving do with no one left to vote, and what can a filter promise once no hypothesis is perfect? Lesson 21b, regret.

Checks:
- All programs run and print what the page says (`check_python.mjs`); the build-it starter fails as a stub on purpose.
- Book check of the old text (2026-11-21, PDF pp. 287 to 293 and 305 to 306): every definition, theorem and constant matched. No statement changed since: the retelling reorders and folds them.

Assumptions:
- The opening assumes only that lesson 20 ends with a certified triangle filter that then meets spammers who react to each decision.
- The closing newsletter is message 0110 of lesson 3; lesson 21b should replay it with that message.
- Not in the book (ours, true background): the root split lemma and subset monotonicity (the book’s Lemma 21.7 proof uses the tree construction in one sentence); \(\mathrm{Ldim}(\emptyset) = -1\) and Ldim \(\ge 0\) for nonempty classes via the depth-0 tree; the nine-rule class showing SOA beating Halving; the rogue-sender story for singletons; the depth-2 tree for \(\mathcal H_1\); thresholds written \(\mathbb 1[x > \theta]\) as in lesson 6a (the book uses \(\mathbb 1[x < a]\), same Ldim); thresholds on finite grids having Ldim \(\lfloor\log_2(n+1)\rfloor\) (binary search reaches that depth, and no tree is deeper since it needs \(2^d \le n + 1\) cut-offs); the lab’s Halving ceiling \(\lfloor \log_2|\mathcal H|\rfloor\) (integer part of the theorem’s bound, valid because mistakes are counted).
- The book’s prose describing the tree strategy says a prediction of 1 sends the adversary to the right child, while Definition 21.4’s indexing \(i_{t+1} = 2i_t + y_t\) sends label 0 left and label 1 right (consistent with Figure 21.1). The lesson follows the definition. Book check: confirmed (p. 290 says \(p_t = 1\), so \(y_t = 0\), goes right; p. 291 says \(y_t = 0\) goes left).
- Book slip, confirmed: Definition 21.1 (p. 288) writes the sequence as \((x_1, h^\star(y_1)), \dots\); it should be \((x_t, h^\star(x_t))\). The prose writes \(y_t = h^\star(x_t)\).
- Book slip, confirmed: p. 290 defines depth as the number of edges and counts \(2^{T+1} - 1\) nodes, but Definition 21.4 and Lemma 21.6 use \(2^d - 1\) instances for depth \(d\), so depth there counts the levels of instances. The lesson uses the definition’s count (depth 1 is a single root).
- A choice, valid: thresholds \(\mathbb 1[x > \theta]\) instead of the book’s \(\mathbb 1[x < a]\); the binary-search tree is shattered either way, Ldim \(\infty\), VC dimension 1.
- Labels: \(\{0,1\}\) throughout (the book’s, for §21.1).
