# Description Length and Occam’s Razor

Objective: after this, you can explain why weights by size price a short list on a late feature like its whole size class; define description languages and prefix-free codes; prove the Kraft inequality and the MDL bound and run MDL; say when MDL beats SRM and when it loses; explain Occam's razor with its language catch; state MDL's stopping rule and cost; define consistency and explain why Memorize meets it and why that does not contradict No-Free-Lunch.

Book: Chapter 7, Sections 7.3 to 7.6 (PDF pp. 89 to 96). Recaps Sections 7.1 and 7.2 (lesson 7a). Uses Lemma 4.5 Hoeffding (p. 56), Theorem 5.1 (p. 61), Theorem 7.2 (p. 84), Theorem 7.4 (pp. 86 to 87), Remark 7.2 (p. 88). This lesson is the second half of the original lesson 7, from "Lists by the bit" on, with a new opening bug.

Bug: the help desk's junk follows a two-test list, \(((20,1),(3,1);0)\): password request (feature 20, the newest), junk; unknown sender, junk; otherwise keep. Its size is 20, so the signed SRM weights price it as one of \(8.4 \times 10^{24}\) lists: at the 1,500 labels the help desk can afford, SRM ships the right list but certifies only 0.2381 against the bar of 0.20, and no weighting by size can reach 0.20 on that draw (all weight on size 20 gives 0.2307).
Fix: act 2 of the lab: the learner fixes, before labels are drawn, how to share the confidence budget, and switches from weights by size to MDL with the list code (weights by bits); within 1,500 labels MDL ships an 18-bit list with certificate at most 0.20 (0.1730 at 1,500 on seed 7).

Key words: decision list, test, size, \(\mathcal H_n\), \(n(h)\), message, feature, junk / keep, main inbox / help desk (the two streams; never "dataset"), help desk list, example, training sequence, hypothesis, learner, empirical risk, true risk, ERM, accuracy \(\varepsilon\) (never \(\epsilon\)), confidence \(\delta\), sample size \(m\), confidence budget, weight function \(w\) ("prior" as a noun only for a whole weighting compared with another, as in "two different priors"), gap (not "slack", "penalty"), bound, certificate, SRM, string, codeword, description language, description length \(|h|\) (not "complexity" for \(|h|\); "complexity term" is the square root), prefix-free, Kraft inequality, MDL, Occam's razor, consistency / consistent learning rule (distinct from lesson 1's consistent hypothesis; the prose flags the clash), universally consistent, Memorize (lesson 1's memorizer), missing mass.

Terms:
- decision list, size, \(\mathcal H_n\), \(n(h)\), \(|\mathcal H_n|\), SRM bound, SRM, nonuniformly learnable: as in lesson 7a, recapped in "What you need from lesson 7a".
- description language \(d: \mathcal H \to \{0,1\}^*\), \(|h| = |d(h)|\); prefix-free: no \(d(h)\) is a prefix of \(d(h')\), \(h \ne h'\) (p. 89).
- list code: feature \(j\) in the zero-padded binary code (`1`, `010`, `011`, `00100`, ...; \(2\lfloor\log_2 j\rfloor + 1\) bits); a test is flag `1`, feature code, label bit; the end is `0` then the default bit.
- Kraft inequality (Lemma 7.6, p. 90): prefix-free \(S\) gives \(\sum_{\sigma \in S} 2^{-|\sigma|} \le 1\).
- MDL bound (Thm 7.7, p. 90): w.p. \(\ge 1 - \delta\), \(\forall h\), \(L_{\mathcal D}(h) \le L_S(h) + \sqrt{(|h| + \log(2/\delta))/(2m)}\); MDL rule: its argmin (p. 90).
- consistency (Def. 7.8, p. 92): sample size \(m^{\mathrm{CON}}(\varepsilon, \delta, h, \mathcal D)\); universally consistent when \(\mathcal P\) is all distributions. (The book's definition writes \(m^{\mathrm{NUL}}\) in the condition, a typo; the lesson writes \(m^{\mathrm{CON}}\).)
- missing mass: \(\sum_x \mathcal D(x)\,\mathbb 1[x \notin S]\), with mean \(\sum_x \mathcal D(x)(1 - \mathcal D(x))^m\).

Misconception: "shorter is intrinsically truer". Why wrong: length is relative to a language chosen in advance.
Second misconception: "pick the language that makes the winner short". Why wrong: a language, like weights, must be independent of \(S\), or the union bound's events are not the budgeted ones (the Occam language puzzle, p. 91).
Third misconception: "MDL is always better than SRM". Why wrong: on the main inbox at 1,000 labels SRM with the signed weights certifies \(f\) at 0.1938 while MDL's best is 0.2227 (the 15-bit three-test list); \(f\)'s 29 bits cost more than its size-5 share. On the help desk it is the reverse. Two priors, each wins on the streams it fits.

Worked examples (all computed by scripts in the session scratchpad `split7/`: `streamb.py` (exact search over all lists on the live features by prefix recursion, about 2 s on the help desk), `runc.py`, `seed7.py`, `seeds20.py`, `thresh.py`, `act1b.py`, `act2.py`, `solution.py`, `asserts_b.py`; prose snippets run as printed):
- Main inbox stream (lesson 7a): features 1 to 6 i.i.d. Bernoulli(1/2), features 7+ never; labels by \(f = ((3,1),(1,0),(2,1),(5,0),(4,1); 0)\), each flipped with probability 0.1; draws from `random.Random(7)` using only `random()`.
- Help desk stream (new): features 1 to 6 and 20 i.i.d. Bernoulli(1/2), drawn in the order 1, ..., 6, 20 from one `random.Random(seed)` and then one `random()` for the label flip; features 7 to 19 never present; labels by \(g = ((20,1),(3,1);0)\), flipped with probability 0.1. \(L_{\mathcal D}(h) = 0.1 + 0.8\,\mathbb P[h \ne g]\); Bayes risk 0.1; best list without feature 20: 0.3 (\(((3,1);0)\) misses the quarter of messages with a password request from a known sender; "everything is junk" also 0.3).
1. Opening table, help desk, seed 7, \(m = 1{,}500\), signed weights \(6/(\pi^2n^2)\): size 1: best \(L_S\) 463/1500 = 0.3087, gap 0.0446, bound 0.3533; size 2: 0.3087, 0.0543, 0.3629; size 3: 426/1500 = 0.2840, 0.0618, 0.3458; size 4: 0.2820, 0.0686, 0.3506; size 5: 0.2767, 0.0749, 0.3516; size 6: 413/1500 = 0.2753, 0.0810, 0.3564; sizes 7 to 19: 0.2753, gaps 0.0869 to 0.1458, bounds 0.3622 to 0.4211; size 20: 132/1500 = 0.0880, 0.1501, 0.2381 (SRM ships a list equal to \(g\) as a function, \(L_{\mathcal D} = 0.1\)).
2. Gap arithmetic: \(|\mathcal H_{20}| = 8{,}412{,}048{,}476{,}937{,}667{,}917{,}029{,}042 \approx 8.412 \times 10^{24}\); \(w(20) = 0.00152\); \(\log(2|\mathcal H_{20}|) = 58.085\), \(\log(1/w(20)) = 6.489\), \(\log 20 = 2.996\), total 67.57, divided by 3,000 is 0.0225, root 0.1501. Full budget on size 20: gap 0.1427, bound 0.2307. On this draw (nested prefixes of seed 7, grid of 50 labels) the signed weights first certify 0.20 at 3,300 labels, all on size 20 at 3,000, MDL at 700 (0.1959).
3. Code lengths: \((();1)\) `01` 2 bits; \(((3,1);0)\) `1011100` 7; three-test prefix 15; \(f\) 29; \(g\) `100001010011011100` 18 (feature 20 is `000010100`, 9 bits); \(((20,1),(3,1),(1,0);0)\) 21. Kraft weights: \(2^{-2} = 0.25\), \(2^{-7} = 1/128\), \(2^{-18} = 3.815 \times 10^{-6}\).
4. Main inbox, single-list gap: \(2e^{-6} = 0.00496\), \(\sqrt{\log 40/600} = 0.0784\); weight 1/128: cost 4.852, \(\log 40 = 3.689\), bracket 0.3767 at \(L_S = 0.17\), \(m = 100\); MDL bound of the 7-bit list there 0.401 (0.4012 exact). Kraft check: 482 codewords (distinct features; limit over all lists about 0.871, the rest is strings that repeat a feature) (≤ 2 tests, features 1 to 8), no prefix clash, sum 0.7825; feature-code sum 0.999999 to \(2^{20}\), one-test factor 0.5, total 0.999999. MDL bound with \(L_S = 0.12\), \(m = 300\): 15 bits 0.2965, 60 bits 0.4458; 29-bit list needs 6,538 examples for a complexity term of 0.05.
5. MDL staircase, main inbox (seed 7): 30 → 2 bits, 0.5746, \(L_{\mathcal D}\) 0.375; 100 → 7 bits, 0.4012, 0.225; 300 → 15 bits, 0.3098, 0.125; 1,000 → 15 bits, 0.2227, 0.125; 3,000 → 29 bits, 0.1718, 0.1. SRM there: 300 → 0.2715; 1,000 → 0.1938.
6. Gap comparison at 1,500 labels: help desk list SRM (size 20, signed) 0.1501 vs MDL (18 bits) 0.085 (numerators 67.57 vs 21.69); \(f\) SRM (size 5) 0.0749 vs MDL (29 bits) 0.1044. At 300 labels: help desk list 0.3356 vs 0.1901.
7. Help desk, MDL by label count (seed 7; ships the 18-bit list every time, \(L_{\mathcal D} = 0.1\)): 30 → 0.6012 (\(L_S\) 0); 100 → 0.3993; 300 → 0.2701; 700 → 0.1959; 1,000 → 0.1771; 1,500 → 0.1730.
8. Robustness (seeds 1 to 30, `seeds20.py`): at 1,500 labels MDL certifies at most 0.20 on all 30 (bounds 0.1730 to 0.1944); all weight on size 20 on none (best 0.2307); signed weights on none (best 0.2381). At 1,000 labels MDL passes on 10 of 30, so the budget is 1,500.
9. Stopping (features 7+ unknown to be dead, main inbox): the rule stops at the first size whose gap reaches the best bound, so the last size searched is one less: m = 300 → 13 (1.68e14 lists), 1,000 → 21 (3.53e26), 3,000 → 36 (8.43e52). MDL at 1,000 stops at ℓ ≥ 95.5, so searches up to 95 bits, up to 2^96 ≈ 7.92e28 codewords.
10. Memorize missing mass: contributions at m = 10 of messages 1, 4, 8 (probability \(2^{-x}\)): 0.00049, 0.03278, 0.00376; geometric \(2^{-x}\): 0.1312, 0.0143, 0.0014 at m = 10, 100, 1,000; uniform over \(10^6\): 1.0, 0.9999, 0.999.

Derivation (proofs in the prose):
- Per-hypothesis SRM: singletons \(\{h_n\}\), Hoeffding gap \(\sqrt{\log(2/\delta)/(2m)}\), share \(w(h)\delta\) adds \(-\log w(h)\).
- Kraft (Lemma 7.6): the book's coin argument, made finite (toss \(L\) coins, events \(E_\sigma\) disjoint by prefix-freeness), then partial sums for infinite \(S\); the binary-interval picture (codeword \(\sigma\) owns a stretch of [0, 1) of width \(2^{-|\sigma|}\)) added for the lab.
- MDL bound (Thm 7.7): Kraft gives weights \(2^{-|h|}\); singleton gap from Hoeffding; \(|h|\log 2 < |h|\); uses the SRM bound theorem of lesson 7a.
- Occam (§7.3.1, p. 91): razor, language puzzle (3 bits vs 100,000), resolution by commitment before data.
- Consistency (§7.4, pp. 92 to 93), Memorize (Example 7.4), expected missing mass by linearity and independence (proved in full in the lesson's fold, noise-free and noisy), NFL revisited (§7.5.1, pp. 95 to 96), discussion (§7.5, pp. 93 to 95), consistency trick (p. 95).

Algorithms: SRM and MDL pseudocode as on pp. 87 and 90. MDL-ordered (enumerate by code length, stop when the gap alone reaches the best bound): at most \(2^{\ell^*+1}\) codewords, \(O(m\ell^*2^{\ell^*})\) time. Build-it challenge: `code_len` and `mdl` on top of lesson 7a's `predict`, `draw`, `lists`, `true_risk`; every assert run against `split7/solution.py` (all pass, 2.8 s). Item 4 (help desk, prefix recursion) checked with `split7/streamb.py`: seed 7, 1,500 labels, ships 18 bits.

Sections: Pay for what you say; Forget sizes: price each list; Write it down in bits; Each extra bit costs half; The certificate, by the bit; Two price tags; Occam’s razor, and its catch; Fix the bug; What you can do now; The next bug; Still not tired?

Figures:
- [[diagram:kraft-tree]] (animated): two trees over stretches of [0, 1), {0, 10, 110, 111} and {0, 01, 1}.
- [[diagram:two-prices]] (still): what sits under the root for the help desk list, by size (58.09 + 6.49 + 3.00 = 67.57, gap 0.1501) and by bits (18 bits + log(2/δ) 3.69 = 21.69, gap 0.085).
- [[diagram:commit-order]] (animated): language before or after the labels.
- [[diagram:quantifiers]] (animated, inside the consistency fold): where the sample size sits.

Labs (plain HTML controls; numbers from `3-page/model.js`):
- [[lab]]: prediction, then one list, two gaps at 1,500 labels, no data. Goal: find a list cheaper by size (f is one: 0.0749 against 0.1044). Presets at 1,500 labels, size gap / bits gap: everything junk 0.0446 / 0.0435; unknown sender 0.0618 / 0.0597; help desk 0.1501 / 0.0850; f 0.0749 / 0.1044.
- [[lab-act2]]: prediction (MDL at 300 labels: 0.0800 + 0.1901 = 0.2701 on seed 7), then plan (four weightings by size, or MDL), label count, draw. Win: MDL, a label count at which the true list clears 0.20 with chance at least 0.9 (exact binomial), at most 50 above the first such slider step, at most 1,500, and a certificate at most 0.20 on the batch. Window: 1,350 to 1,400 for an 18-bit truth, 1,250 to 1,300 for 16 bits. Seed 7, 1,500 labels: signed 0.2381 (the default fails).

Concept check, answers (never shown to the learner; critique against these):
1. The sentence "if they did, both strings would be beginnings of the same toss sequence, so the shorter one would be a prefix of the longer one" uses prefix-freeness to make the \(E_\sigma\) disjoint. \(\{0, 01, 1\}\): \(1/2 + 1/4 + 1/2 = 1.25\); \(E_0\) and \(E_{01}\) overlap (tosses beginning 01). Without the end flag: \((();1)\) is `1`, and any list starting with a test, e.g. \(((1,0); 0)\) = `1 1 0 0`, begins with `1`: prefix clash.
2. \(\log(2/0.05) = 3.689\). 15 bits: \(0.12 + \sqrt{18.689/600} = 0.2965\); 29 bits: \(0.10 + \sqrt{32.689/600} = 0.3334\); MDL prefers the 15-bit list by 0.0369. Crossover: \(0.02 = (\sqrt{32.689/2} - \sqrt{18.689/2})/\sqrt m\), \(\sqrt m = 49.30\), \(m = 2{,}430.3\), so the smallest integer is \(m = 2{,}431\) (computed by search).

End-of-chapter problems (hints only, never the solution; book pp. 97 to 99):
- Exercise 1. For a finite class with description language \(d\) and \(L = \max_h |d(h)|\): \(\mathrm{VCdim}(\mathcal H) \le 2L\), and \(\le L\) when \(d\) is prefix-free.
  1. Shattering \(k\) messages takes at least \(2^k\) distinct hypotheses, so \(\mathrm{VCdim}(\mathcal H) \le \log_2 |\mathcal H|\) (lesson 6a).
  2. Count the binary strings of length at most \(L\): \(1 + 2 + \cdots + 2^L\). How many hypotheses can share one description?
  3. Prefix-free: apply the Kraft inequality, with every \(2^{-|h|} \ge 2^{-L}\).
- Exercise 2. No summable weights on an infinite countable class are nondecreasing along its enumeration.
  1. Suppose \(w(h_j) = c > 0\) for some \(j\). What does nondecreasing say about every later weight, and what happens to the sum?
  2. Nonuniform learning through the weights needs \(w(h) > 0\) for every \(h\): a zero weight makes the cost \(\log(1/w(h))\) infinite.
- Exercise 4. Oracle inequality for MDL against \(h^*_B\), the best hypothesis of description length at most \(B\).
  1. Start from the MDL bound applied to the returned \(h_S\): it holds on a good event, simultaneously for all hypotheses.
  2. Compare the MDL objective at \(h_S\) with the objective at \(h^*_B\), and use \(|h^*_B| \le B\).
  3. You still need \(L_S(h^*_B)\) close to \(L_{\mathcal D}(h^*_B)\). Either use the same simultaneous event (two-sided) or a Hoeffding bound for the fixed \(h^*_B\) with part of the budget; account for the union.
  4. Aim for a bound of the form \(c\sqrt{(B + \log(c'/\delta))/m}\).
- Exercise 6 (now proved in the lesson, so no longer a problem for the reader). Memorize is consistent for every class of binary functions over a countable domain.
  1. Part 1: the tail of a convergent series of nonnegative terms goes to 0.
  2. Part 2: messages of tiny probability can only carry tiny total mass once you go far enough down the enumeration; choose the threshold from part 1.
  3. Part 3: a fixed message of probability above \(\eta\) is missed by \(m\) draws with probability at most \((1 - \eta)^m \le e^{-\eta m}\); there are at most \(n\) such messages; union bound.
  4. Parts 4 and 5: the unseen mass is the heavy unseen messages plus the light ones; bound each by \(\varepsilon/2\). Then relate Memorize's risk to the unseen mass (and, with noisy labels, to majority votes on the seen messages).
  Book slip in part 1 (p. 98): the enumeration is written with \(\mathcal D(\{x_i\}) \le \mathcal D(\{x_j\})\) for \(i \le j\), nondecreasing, which no infinite countable distribution allows; it should be nonincreasing. The hints do not depend on the order.
- Exercise 4 note: the book says "some fixed description language"; the MDL bound needs it prefix-free, so the hints assume a prefix-free language.
- Exercise 3 goes with lesson 7a. Exercises 1 and 2 are set here (decided 2026-11-27): both need description languages or weights on single hypotheses, which this half introduces. Exercise 5 is the deferred proof of lesson 7a's limit.
- Exercise 1 note: the claim needs \(d\) one-to-one when it is not prefix-free (prefix-free implies it); otherwise many hypotheses could share one short string. With \(d\) one-to-one, the string count alone already gives \(\mathrm{VCdim} \le L\), so the book's factor 2 is loose, not wrong.
- Exercise 2 slip (p. 97): as stated, \(w \equiv 0\) satisfies both bullets, since \(\sum_h w(h) = 0 \le 1\) and constant weights are nondecreasing. The intended claim adds \(w(h) > 0\) for all \(h\), which nonuniform learning through the weights needs; the hints state it.

Next bug: SRM's search over every size is far too slow on the real stream (SRM searches sizes up to 21 at 1,000 labels, \(3.5 \times 10^{26}\) lists; MDL codes up to 95 bits); the book's own version: ERM over C++ programs of at most 1,000 bits needs \(2^{1000}\) evaluations (p. 96). When is learning computationally hard, not just statistically? Chapter 8, the runtime of learning.

Assumptions (outside the book, or the lesson's own choices):
- The help desk, feature 20 ("asks for a password"), features 7 to 19 never appearing in its mail, the truth \(g\), the budget of 1,500 labels and every help desk number are the lesson's own, introduced for the split; the budget was chosen so that MDL passes on all of seeds 1 to 30 and no weighting by size passes on any.
- The claim "no way of sharing the budget across sizes reaches 0.20 on these labels" is exact for the seed-7 draw: size 20 with the whole budget gives 0.2307, and every smaller size has \(L_S \ge 0.2753\).
- The feature code is the Elias gamma code (not named in the prose; outside the book). Its Kraft sum of exactly 1 is computed in the prose.
- Hypotheses are taken to be the lists themselves; two lists computing the same function (for instance the help desk list with its two tests swapped, both 18 bits) are counted separately, which only enlarges the classes and keeps every bound valid.
- The MDL stopping rule, its complexity analysis and the stopping sizes are the lesson's own (correct under the stated conditions).
- The binary-interval picture of the Kraft proof is the lesson's addition (equivalent to the coin argument).
- The expected missing-mass formula and its numbers are an illustration for Memorize's consistency, not in the book; the proof is in the lesson's fold.
- The validation-set pointer goes to lesson 11 (book: Chapter 11), as the book says on p. 93.
- The split: "Lists by the bit" through "Which notion of learnability do you want?" kept from the reviewed lesson 7, with references to the main inbox's stream and to lesson 7a made explicit, the help desk code length added to the code snippet, the interval picture and the help desk gap comparison added; "MDL as code", "Fix the bug", "What people get wrong", the recap and the concept check are the original's MDL parts, with the SRM-nested reminder, the MDL-ordered pseudocode and the 95-bit snippet added. The opening bug, the recap of lesson 7a, the third misconception, the new lab and [[diagram:two-prices]] are new.
- Every claim about the book was read from the PDF text of pp. 54 to 58, 61 to 62, 72 to 73 and 83 to 99 by the original drafting agent.

Book check (step 2, against PDF pp. 86 to 99, 2026-11-21):
- Def. 7.8 writes \(m^{\mathrm{NUL}}\) in the condition after declaring \(m^{\mathrm{CON}}\) (p. 92): confirmed typo; the lesson's \(m^{\mathrm{CON}}\) is right.
- Exercise 6 part 1's enumeration order (p. 98): confirmed slip (see the hints).
- Thm 7.7 says "greater than \(1 - \delta\)" and "\(\delta > 0\)"; its proof goes through Thm 7.4, which gives "at least \(1 - \delta\)" for \(\delta \in (0, 1)\). The lesson states the version the proof gives: a choice, and the sound one.
- Kraft proof: the book tosses until the outcome is in \(S\); the lesson tosses a fixed \(L\) times and extends by partial sums. A choice, valid.
- Example 7.3 describes C++ programs by their gzip output; the lesson uses the source file preceded by its length in the feature code, which is prefix-free by construction. A choice, valid.
- Checked correct against the PDF: the per-hypothesis SRM rule (p. 89), description language and prefix-free definitions (p. 89), Kraft (Lemma 7.6), the MDL bound and rule (Thm 7.7, p. 90), Occam's razor and its language puzzle (p. 91), consistency and universal consistency (Def. 7.8), Memorize (Example 7.4), the strictness of the relaxation (p. 92), the four discussion questions and the consistency trick (pp. 93 to 95), No-Free-Lunch revisited (pp. 95 to 96), the \(2^{1000}\) runtime remark (p. 96). No prose change was needed.
- Every number in the prose and this sheet was rerun on 2026-11-21 (`split7/` scripts and every prose fence): opening table, gap arithmetic, the 3,300 / 3,000 / 700 thresholds, preset readouts, act-2 outcomes, MDL staircase, seeds 1 to 30 (MDL 30 of 30 at 1,500, 10 of 30 at 1,000, bounds 0.1730 to 0.1944; size weightings 0 of 30), concept-check crossover 2,431. All match.
