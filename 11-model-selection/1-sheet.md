# Model Selection and Validation

Objective: after this, you can say why a test set that chose a hypothesis can no longer grade it, state and prove the hold-out guarantee and its finite-candidate version (and the \(2\varepsilon\) consequence for the chosen candidate), derive the SRM bound from uniform convergence with weights \(6/(\pi^2 d^2)\) and explain why it is pessimistic, read a model-selection curve and refine a parameter grid, run k-fold cross validation and say what it does and does not guarantee, size a train, validation and test split from a label budget, and diagnose a failed learner with the validation decomposition and learning curves.

Book: Chapter 11, PDF pp. 144 to 155 (PDF page = printed page). Opening (polynomial degree, AdaBoost's \(T\)), p. 144; §11.1 Model Selection Using SRM, pp. 145 to 146 (Equations 11.1, 11.2; from Theorem 7.4); §11.2 Validation, p. 146; §11.2.1 Hold Out Set, Theorem 11.1, pp. 146 to 147 (VC comparison with Theorem 6.8); §11.2.2 Validation for Model Selection, Theorem 11.2, pp. 147 to 148; §11.2.3 The Model-Selection Curve, pp. 148 to 149 (grid {1, 10, 20} warning); §11.2.4 k-Fold Cross Validation, pp. 149 to 150 (pseudocode; Rogers and Wagner 1978; stability, Ch. 13); §11.2.5 Train-Validation-Test Split, p. 150; §11.3 What to Do If Learning Fails, pp. 151 to 154 (remedies list, decomposition, Remark 11.1, Figure 11.1 learning curves, five-step summary); §11.4 Summary, p. 154; §11.5 Exercises 1 and 2, pp. 154 to 155. No bibliographic remarks. Uses Hoeffding (Lemma 4.5, Appendix B), uniform convergence (Definition 4.3), fundamental theorem (Theorem 6.8), SRM (Theorem 7.4), approximation and estimation error (§5.2).

Story: title "Stop peeking". Bug: the teammate tuned the number of boosting rounds \(T\) on the test set (100 training messages, 200 test, \(T = 1..60\)), reported 0.165 for \(T = 11\), whose true risk is 0.208. Fix: act 2 of the lab (the reader tinkers, then seals a pile). Next bug: the halfspace filter of lesson 9a has a training error that won't come down, because the learner is not doing ERM.

Key words: message, feature, junk / keep, example (not "data point"), training sequence (not "training set"; the book's "training set" not named), validation set (not "dev set", "validation sequence"; the prose notes it is a sequence), test set (not "holdout" for the third part), hold-out set (the synonym for a validation set, in one section heading and one sentence), hypothesis (not "model", "predictor", "classifier"; "model" only in the fixed names model selection and model-selection curve), candidate / candidate set \(H\) (the hypotheses compared on a validation set; not the hypothesis class \(\mathcal H\)), learner, hypothesis class, empirical risk \(L_S\) (not "training error"), validation risk \(L_V\) (not "validation error"), test error \(L_{\text{test}}\) (the story's word for the test-set score; only for the test set), true risk (not "generalization error"), Bayes risk, approximation error, estimation error, overfit / underfit (verbs, defined by the decomposition), uniform convergence, structural risk minimization (SRM), model-selection curve, fold, k-fold cross validation, leave-one-out, learning curve, winner's curse (lesson 4's name, reused), margin (the \(\varepsilon\) a guarantee attaches to a reported number), \(\varepsilon\) for accuracy (series convention), \(\delta\) confidence, \(m\) sample size, \(m_v\), \(m_t\).
 "Rule" and "filter" are the plain words for a hypothesis in the story.

Sections:
1. Stop peeking: the scene, model selection, the simulated mail room, Bayes risk.
2. Two coins and one test message: guess (25%), winner's curse, sixty 20% filters, the winner figure and its two helpings of luck, lab act 1.
3. Could a theorem choose for you?: SRM in words; fold with assumption, proposition, proof, figure, numbers.
4. Mail that chose nothing: hold-out margin; folds with definition, Hoeffding, theorem, proof, sharpness.
5. Charge for every filter you compared: margin over r; guess (1,000 candidates); fold with theorem, proof, chain, union figure.
6. Look at the whole curve.
7. Three piles of labels: talk, the honest case (whole list fixed before any score), two promises in words (symbols folded), size formula.
8. Fix the bug (lab act 2: tweak, sign, the month passes; then the sealed pile), Shipped (recap), The curve that won't come down, end line.
9. Extras: k-fold (pseudocode folded); if the honest number is bad (learning curves, five steps; algebra, proposition and proof, d and 2d case folded); odds and ends; Check yourself and two problems.

Numbers:
- Mail room: 20 binary features, junk when at least 4 of 7 are present, 10% label noise, Bayes risk 0.10. `data/sim.py`, `data/nums.py`, `data/rows.json`, `data/lab.py`.
- Two fair-coin rules, one test message: winner reports 1/4; three rules: 1/8.
- Sixty independent 20% rules on 200 messages: winner reports 0.137 on average; one rule makes 33 mistakes or fewer 12.4% of the time, the best of sixty 99.96%.
- The team's filters over 20,000 fresh test sets: reported 0.189, true 0.211, truth above the report in 77.6% (1,000 messages: gap 0.004, 62%).
- Margins at \(\delta = 0.05\), 200 messages: r = 1: 0.096; 7: 0.119; 60: 0.139; 1000: 0.163. Team's honest ceiling 0.304. Chain: 0.208, 0.304, 0.319, 0.479.
- SRM with \(g(d) = d\): m = 100 gives 0.19, 0.58, 0.90, 1.38 at d = 1, 5, 10, 20; m = 1000 gives 0.06, 0.18, 0.28, 0.44.
- Size formula example: margin 0.1 over 7 candidates needs 282.
- Split with a candidate list fixed in advance (margins 0.05): doubling 635 / 1,127 / 738; every round 192 / 1,570 / 738.
- Sixty filters on the team's test set: all below their true risk, by 0.028 on average; the picked one by 0.043.
- Boosting on the plainer mail room (200 train, 1,000 validation): training error 0.13 to 0.125, validation 0.114 to 0.154 over 64 rounds.

Lab:
- Act 1: question first, nothing else on screen. Prediction: the gap at 1,000 test messages shrinks and stays positive. Then test size and "Draw a test set" / "Draw 500"; the number-of-filters slider appears after the first run of 500; a table keeps the last four runs.
- Act 2, week 1: one button. Each tweak trains a real filter on a random 200 of 1,200 training messages (may leave out one feature or change the rounds: 8, 12, 16, 24, 32), starting from the best so far, and scores it on a quick pile of 30. The true risk stays hidden until a number is signed.
- Act 2, week 2 on: up to 1,100 of the 1,200 may be sealed before the first tweak. The sealed pile is opened after tinkering; its score plus sqrt(log 40 / 2s) is the signed ceiling. Tinkering on until the best filter changes, then opening again, spoils it.
- Verdict: the sealed score plus its margin, rounded up to three decimals, at 0.30 or lower wins. A refusal comes only from a number above 0.30 or from a signature that isn't from an unbroken seal. After the verdict the lab says how often that pile size comes in at 0.30 or lower with about 30 tries (`data/tweak.py`, 1,000 weeks per size); it is information, not a condition.
- A list of candidates fixed before anyone sees a score can be chosen and reported on one pile, with the margin for all of it.

Answers to "Check yourself":
1. 0.103; 5,888; 2,050.
2. Each term measures \(A(S \setminus S_i; \theta)\), which fold \(i\) never touched; the shipped rule trained on every fold and \(\theta^*\) was chosen with them.
3. X memorizes: simpler class or other features. Y underfits: change or enlarge the class; floor \(0.34 - 0.034 = 0.306\).
4. Problem 1 and problem 2: solved on the page.

Sources: no facts about the world beyond the course's book. The nearest-neighbour result of Rogers and Wagner is credited as in the book's chapter. All percentages come from the programs on the page, `data/lab.py` (lab 1) or `data/tweak.py` (lab 2).
