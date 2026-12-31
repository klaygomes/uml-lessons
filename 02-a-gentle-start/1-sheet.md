# A Gentle Start

Objective: after this, you can state the statistical learning framework and say what the learner does and does not know, define ERM and \(\mathrm{ERM}_{\mathcal H}\), explain overfitting with the memorizer, state realizability and the i.i.d. assumption, prove the finite-class guarantee step by step (union bound, independence, \(1 - \varepsilon \le e^{-\varepsilon}\)), and turn a target \((\varepsilon, \delta)\) and a class size into a number of labels. The notation of Section 1.6 is all in one fold, to consult.

Title: A Gentle Start, "How sure is a perfect score?".

Sections, in order (F marks a fold): How sure is a perfect score?; Who knows what (F framework, F notation); The learner that keeps the best (F ten scores); Perfect, and useless (F the exact coin); One impostor against your labels; Two assumptions, two numbers; Which training sequences can fool you? (lab act 1); Adding up the ovals; The theorem (F proof in eight steps, F the two borrowed facts, F slack); Fix the bug (lab act 2); What a label costs; Recap and the next bug; Still not tired? (concept check, what people get wrong, class counts, ERM as code, build it, one solution).

Moments: guess (one bad hypothesis, ten labels), three pencils (grade h_F; labels until h_U is under 1%; the manager’s number, 215), talk (Accuracy, Confidence), recap, cauliflower.

Book: Section 1.6 (Notation, pp. 27 to 29) and Chapter 2 (pp. 33 to 42): 2.1 the statistical learning framework (p. 33), 2.2 ERM (p. 35), 2.2.1 overfitting (p. 35), 2.3 ERM with inductive bias (p. 36), 2.3.1 finite hypothesis classes (p. 37), Definition 2.1 realizability (p. 38), i.i.d. assumption (p. 38), Lemma 2.2 union bound (p. 39), Corollary 2.3 (pp. 40 to 41), exercises (pp. 41 to 42). Chapter 2 cites no Appendix A or B lemma; the inequality \(1 - \varepsilon \le e^{-\varepsilon}\) is used without citation and is proved in the prose.

Bug: the real system has thirty features and a few hundred labels. Which classes are affordable, and how sure can you be that a consistent hypothesis has small true risk?
Fix: act 2 of the lab: the spammers' rule uses two of the thirty features. The reader picks a hypothesis class and a number of labels within a budget of 300 so that Corollary 2.3 guarantees true risk at most \(\varepsilon\) with confidence \(1 - \delta\). The answer is the class "one or two features" (465 hypotheses) with \(m\) at or above the corollary's number for that round's target.

Key words: message (not "email"), feature (not "attribute", "clue"), junk / keep (not "spam" / "ham", except "spam rule" in the concept check and "spammers"), example (not "data point"), training sequence (not "training set", "dataset", "sample" as the learner's input; the book's names "training set", "sample", "misleading samples" named once each), hypothesis (not "predictor", "classifier", "model"; synonyms named once), learner (not "model"), hypothesis class (not "model class"), empirical risk (not "training error"; named once as a book synonym), true risk (not "generalization error", "true error", "test error"; named once), consistent, ERM, overfitting, inductive bias, realizability, i.i.d., bad hypothesis (\(\mathcal H_B\)), misleading (a training sequence on which some bad hypothesis is consistent), union bound, the finite-class guarantee (the prose's name for Corollary 2.3), accuracy parameter \(\varepsilon\), confidence parameter \(1 - \delta\), label (what a user's click costs; "label budget").

Terms:
- examples domain \(\mathcal Z = \mathcal X \times \mathcal Y\): all message-and-label pairs.
- loss function \(\ell : \mathcal H \times \mathcal Z \to \mathbb R_+\): scores a hypothesis on one example; here \(\mathbb 1[h(x) \neq y]\). Only introduced; Chapter 3 uses it.
- statistical learning framework: input \(\mathcal X\), \(\mathcal Y\), \(S\); output \(h\); hidden \(\mathcal D\) over \(\mathcal X\) and labelling function \(f\); success measured by \(L_{(\mathcal D, f)}(h)\).
- labelling function \(f\): the unknown correct label of every message, \(y_i = f(x_i)\).
- ERM: return a hypothesis minimizing \(L_S(h)\). \(\mathrm{ERM}_{\mathcal H}(S) \in \operatorname{argmin}_{h \in \mathcal H} L_S(h)\).
- overfitting: small empirical risk, large true risk; the lesson's example is the memorizer on two real-valued shares (the book uses papayas in a square).
- realizability (Def. 2.1): some \(h^\star \in \mathcal H\) has \(L_{(\mathcal D, f)}(h^\star) = 0\).
- i.i.d., \(S \sim \mathcal D^m\): each \(x_i\) drawn freshly from \(\mathcal D\), independently, then labelled by \(f\).
- accuracy \(\varepsilon\), confidence \(1 - \delta\).
- bad hypotheses \(\mathcal H_B = \{h : L_{(\mathcal D, f)}(h) > \varepsilon\}\); misleading set \(M = \{S|_x : \exists h \in \mathcal H_B, L_S(h) = 0\}\).
- union bound (Lemma 2.2): \(\mathcal D(A \cup B) \le \mathcal D(A) + \mathcal D(B)\).

Misconceptions (all four in "What people get wrong"):
- "The corollary's \(m\) is necessary." Why wrong: it is sufficient; it must hold for the worst \(\mathcal D\). In act 1's uniform world, 0.88% of sequences are misleading at \(m = 30\), against 215 asked for at (0.05, 0.01).
- "Cost grows with \(|\mathcal H|\)." Why wrong: with \(\log |\mathcal H|\); 30 to 465 hypotheses moves 161 to 215.
- "The guarantee is about my hypothesis." Why wrong: the probability is over the draw of \(S\).
- "\(\varepsilon\) and \(\delta\) cost the same." Why wrong: \(m\) scales with \(1/\varepsilon\) but only with \(\log(1/\delta)\): 215 to 430 vs 215 to 261.

Worked examples (recomputed by running the programs on the page, and by `scratchpad` checks):
1. ERM in the tiny world. Features FLUN, truth \(h_{FU}\), class \(\mathcal H_{\le 2}\) (4 singles, 6 pairs). \(S\): 0001 k, 1010 j, 1111 j, 1100 k, 1000 k, 1001 k, 0101 k, 1110 j. Mistakes: \(h_F\) 4,5,6; \(h_L\) 2,4,7; \(h_U\) none; \(h_N\) 1,2,6,7,8; \(h_{FL}\) 2,4; \(h_{FU}\) none; \(h_{FN}\) 2,6,8; \(h_{LU}\) 2; \(h_{LN}\) 2,7,8; \(h_{UN}\) 2,8. True risks (uniform, out of 16): 4, 8, 4, 8, 4, 0, 4, 4, 6, 4. Argmin \(\{h_U, h_{FU}\}\).
2. Weighted mail: the four messages \(h_U\) gets wrong carrying 5% of the mass give true risk 0.05.
3. One bad hypothesis: \(0.75^{10} = 0.0563\) (program: 0.0558); \(0.75^m \le 0.01\) first at \(m = 17\) (0.01002 at 16, 0.0075 at 17).
4. Two keep labels when 90% of mail is junk: \(0.1^2 = 0.01\).
5. Slack table, \(\varepsilon = 0.2\): \(|\mathcal H_B| = 9\) (six at 0.25, one at 0.375, two at 0.5). Exact \(\mathcal D^m(M)\) by inclusion-exclusion. \(m = \lceil 34.54 \rceil = 35\); bound 0.0091, exact 0.00025.
6. Mail room memorizer, truth FREE and unknown sender, 300 labels: seen at most 0.000028% of messages, true risk at least 0.2499997.
7. Continuous memorizer (two shares in the unit square, junk when capitals exceed one half): \(L_S = 0\), \(L_{\mathcal D} = 1/2\) exactly; program prints 0.0 and 0.49968.

Derivation: Corollary 2.3 in eight steps: (1) failure \(\subseteq M\) via realizability, so monotonicity; (2) \(M\) as a union, eq. 2.5 and 2.6; (3) Lemma 2.2 with a one-line proof, extended to finitely many sets by induction, eq. 2.7; (4) i.i.d. gives the product, eq. 2.8; (5) each factor is \(1 - L \le 1 - \varepsilon\); (6) \(1 - \varepsilon \le e^{-\varepsilon}\) proved by \(g(a) = e^{-a} - 1 + a\), \(g(0) = 0\), sign of \(g'\); non-negativity of \(1 - \varepsilon\) checked before raising to the \(m\)-th power, eq. 2.9; (7) sum, \(|\mathcal H_B| \le |\mathcal H|\); (8) solve \(|\mathcal H| e^{-\varepsilon m} \le \delta\).

Algorithms: brute-force \(\mathrm{ERM}(\mathcal H, S)\): \(m |\mathcal H|\) evaluations, \(O(m |\mathcal H| T)\) time for evaluation cost \(T\), \(O(1)\) extra words plus one hypothesis when \(\mathcal H\) is enumerated lazily, \(O(|\mathcal H|)\) if stored. 465 × 215 = 99,975 evaluations; \((3^{30}+1) \times 752 \approx 1.55 \times 10^{17}\). Build-it: `erm(H, S)` (returns the whole argmin), `pair_class(d)` (465 members at \(d = 30\)), `true_risk_uniform(h, f, d)`, `labels_needed(size_H, eps, delta)`; five steps: (1) `erm`; (2) `pair_class`; (3) reproduce the tiny-world ERM table with the \(h_U\), \(h_{FU}\) tie; (4) estimate \(\mathcal D^m(M)\) by simulation at \(d = 4\), truth \(h_{FU}\), \(\varepsilon = 0.2\), \(m = 5, 10, \dots, 35\), against the slack table's exact column; (5) reproduce the label-cost table, then the simulation at \(d = 30\) with bitmasks, and find the smallest \(m\) with under 1% misleading (the sum \(\sum (1 - L)^m\) first falls to 0.01 at \(m = 31\)), against the guarantee's 215. Slack-table closing claim (worst world: almost every hypothesis bad, risk just above \(\varepsilon\), no two wrong on nearly the same messages; steps 3, 5, 7 nearly exact for large \(m\)): checked with 19 disjoint bad hypotheses at \(\varepsilon = 0.05\), \(m = 215\): exact 0.000309, step 5 0.000309, step 6 0.000407, step 7 0.000429 (`check2/worst.py`).

Figures (colors from `lesson.css`):
- [[diagram:framework]] (main path, still): hidden world, training sequence, learner `A(S)` with \(\mathcal H\) chosen before the data, its rule, the two scores.
- [[diagram:overfit]] (fold, still): a square of messages, right half junk, fourteen labelled points; truth against memorizer.
- [[diagram:misleading]] (main path, animated, 6 steps).
- [[diagram:tangent]] (fold, animated, 5 steps).
- [[diagram:budget]] (main path, still), after the win.

Lab:
- World for both acts: \(d = 30\), uniform \(\mathcal D\), messages as 30-bit integers, seeded generator. For conjunctions \(A, B\) with \(a, b\) required features and \(c\) in \(A \wedge B\), \(L = 2^{-a} + 2^{-b} - 2 \cdot 2^{-c}\).
- Drawing adapts the iwrzwr Marginal Print study.
- [[lab]] act 1: question about \(m = 30\) (answer about 1%), then one slider and "Draw 1,000 new". Tallies per group of ovals (58 wrong on 25%, 378 on 37.5%, 28 on 50%), their sum, and the misleading count. The setting shows as `m = 30`, `runs = 1000`. No formula or bound in the lab: the theorem comes after it. Simulated misleading share: 0.998 at m = 5, 0.849 at 10, 0.152 at 20, 0.0088 at 30, 0.0003 at 40. The sum \(\sum (1 - L)^m\) is 0.0106 at 30 and first at most 0.01 at 31.
- [[lab-act2]] act 2, fix the bug: rule is two of thirty features; class menu (30; 465; \(3^{30} + 1\); \(2^{2^{30}}\)) and labels 1 to 400, budget 300. Targets in order: (0.05, 0.01), the manager’s promise; (0.04, 0.01); (0.05, 0.001); (0.04, 0.05). Labels enough per class (one / one or two / conjunctions / anything goes): 161 / 215 / 752 / 1.49e10; 201 / 269 / 940 / 1.86e10; 207 / 261 / 798 / 1.49e10; 160 / 229 / 899 / 1.86e10. The question before week 1 asks what conjunctions cost: 752. Win: class "one or two features" with labels from its number to 300. Default (anything goes, 50) does not pass. The setting shows as three lines of code.

Concept check, answers (never shown to the learner; critique against these):
1. No promise: no one-feature hypothesis has true risk 0 under equally likely mail (\(h_F\) and \(h_U\) are wrong on a quarter, the other 28 on half), so ERM returns a rule wrong on at least 25% of the mail whatever \(m\) is. Another \(\mathcal D\) changes the numbers, and a lopsided one can save \(h_U\) (no unknown senders without "FREE"): realizability is about mass under \(\mathcal D\). Step 1 breaks: it needs \(L_S(h_S) = 0\). Diagnostic: the smallest empirical risk in the class is above 0. Accept also: the rat's failure from lesson 1.
2. i.i.d., specifically independence (and identical distribution, so each factor uses the same \(\mathcal D\)). If users pick messages, the \(x_i\) are not fresh draws from \(\mathcal D\): one newsletter-heavy sequence can keep a bad hypothesis consistent far more often than \((1 - \varepsilon)^m\) allows, and \(S\) need not reflect \(\mathcal D\) at all. Second part: \(|\mathcal H_B|\) depends on \(\mathcal D\) and \(f\), which are unknown, so a bound stated for every \(\mathcal D\) must use something the learner knows; \(|\mathcal H|\) is known and \(|\mathcal H_B| \le |\mathcal H|\).
3. \(\log(465/0.05)/0.02 = 456.9\), so 457, over 300. Relax \(\varepsilon\) to 0.05 (keeping \(\delta = 0.05\)): \(\log(9300)/0.05 = 182.8\), so 183, within budget. Relax \(\delta\) to 0.5 (keeping \(\varepsilon = 0.02\)): \(\log(930)/0.02 = 341.8\), so 342, still over. Relaxing \(\varepsilon\) is the effective one, because \(m\) is linear in \(1/\varepsilon\) and only logarithmic in \(1/\delta\).

End-of-chapter problems (the book's Chapter 2 has three, pp. 41 to 42; kept here for the teacher, not on the page):
- Exercise 2 (expected empirical risk equals true risk), warm-up.
- Exercise 1 (the memorizer as a thresholded polynomial).
- Exercise 3 (axis-aligned rectangles, realizable). The page only says that boxes around real-valued points are safe, "a story for later on".

Checks: all 19 Python blocks run with `python3 -I`; the 18 complete ones print what the page says, in `python3` and in Pyodide (`_kit/check_python.mjs`); the nineteenth is the build-it stub with asserts. Class sizes \(\binom{30}{2} = 435\), 465, \(3^{30} + 1 = 205{,}891{,}132{,}094{,}650\); logs 3.40, 6.14, 32.96, \(7.44 \times 10^8\); labels at (0.05, 0.01): 161, 215, 752, 14,885,222,452; (0.025, 0.01): 430; (0.05, 0.001): 261; \(\log 2 / 0.05 = 13.9\); model files of at most 100 MB (\(8 \times 10^8\) bits): \(\log |\mathcal H| \approx 5.5 \times 10^8\); \(465 e^{-0.05 m} < 1\) first at \(m = 123\); ERM cost 99,975 and about \(1.55 \times 10^{17}\); solution program prints 215, [0.7525, 0.021, 0.001], 0.009.

Next bug: users disagree about some messages (one person's newsletter is another's junk), so the same message appears with two labels and no hypothesis is consistent with every example; realizability fails and step 1 of the proof is gone. What should a learner return then, and what can be promised? Chapter 3: agnostic PAC learning, general losses, the Bayes optimal predictor.

Assumptions (anything not in the book, or a choice the lesson makes):
- Prose citation rule (learner's request): `1-prose.md` names no book sections, chapters, equations, figures or pages and never says "the book". Mapping of prose names to the book, for verification: the notation fold = §1.6 and Table 1.1 (pp. 27 to 29); "the statistical learning framework" = §2.1 (pp. 33 to 35), true risk = eq. 2.1 (p. 34), empirical risk = eq. 2.2 (p. 35); the memorizer = eq. 2.3 (p. 36); "a fundamental question" = p. 37; "Definition (the realizability assumption)" = Definition 2.1 (p. 38); the unlucky-sample example (retold with our own numbers), \(\varepsilon\) and \(\delta\) = p. 38 to 39; bad hypotheses and misleading set = p. 39; the misleading figure = Figure 2.1 (p. 40); "the union bound" = Lemma 2.2 (p. 39); proof steps 2 to 7 = eqs. 2.5 to 2.9 (pp. 39 to 40); "the finite-class guarantee" = Corollary 2.3 (pp. 40 to 41); "probably approximately correct" = p. 41; the remark that stored models are finite = p. 37. Other lessons are named "lesson N" (lesson N = chapter N): loss functions lesson 3, bias-complexity lesson 5, runtime lesson 8, linear predictors lesson 9a.
- Not in the book, added as standard mathematics: the one-line proof of Lemma 2.2 (the book states it without proof); the extension of the two-set union bound to finitely many sets by induction (the book applies it directly); the proof of \(1 - \varepsilon \le e^{-\varepsilon}\) (the book uses it without proof or citation, and Appendix A does not contain it); the check that \(1 - \varepsilon \ge 0\) before raising to the \(m\)-th power; the reason \(L_S(h^\star) = 0\) with probability 1 (each draw lands in a probability-zero set with probability 0).
- Not in the book: the thirty-feature mail room, the classes "one or two features" and "conjunctions of literals" with their sizes (the count \(3^d + 1\) is the subject of a Chapter 6 exercise and conjunctions of a Chapter 3 exercise; the prose only states the count), the tiny-world ERM table and slack table, the label-cost table, the mail-room memorizer numbers, the ERM pseudocode and its complexity, the probability \(0.1^2\) in the unlucky-week aside, and the "what people get wrong" items.
- The book writes \(L_{(\mathcal D, f)}\) and \(L_{\mathcal D, f}\) interchangeably; the prose uses \(L_{(\mathcal D, f)}\) in the formal parts and \(L_{\mathcal D}\) in the mail room, as lesson 1 did.
- The 0-1 loss \(\mathbb 1[h(x) \neq y]\) is written in the notation section as an example of \(\ell\); the book defines it in Chapter 3 (p. 48).
- The phrase "probably approximately correct" and the promise that Chapter 3 defines PAC are the book's (p. 41). The term "sample complexity" is not used, since the book introduces it in Chapter 3.
- The prose names Figure 2.1 and redraws its idea; the overfitting figure is drawn from the text's description, not copied.
- Act 2 grades the corollary's guarantee, not one ERM run, because the bug asks for a promise with confidence \(1 - \delta\); the ERM run is shown as illustration.
