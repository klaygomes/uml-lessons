# Covering Numbers

Objective: after this, you can define an \(r\)-cover and the covering number \(N(r, A)\) of a set of score vectors, build a grid cover of a flat set and prove its size, prove the shift-and-stretch and Lipschitz-loss properties, turn one cover into a Rademacher bound with Massart's lemma, prove the chaining bound, derive the infinite chain and the flat-class formula, and choose the depth of a chain by the rule the bound implies.

Book: Chapter 27 (PDF pp. 388 to 391): Definition 27.1, Example 27.1, Lemmas 27.2 to 27.5, Example 27.2, Section 27.3 (Dudley 1987; Anthony and Bartlett 1999). Uses Chapter 26: \(R(A)\), Theorem 26.5, Massart (Lemma 26.8), contraction (Lemma 26.9). The chapter has no exercises.

## Sections

1. Can a handful stand in?
2. Cover a line first
3. Now cover a square (lab 1)
4. Give it a name
5. A flat set fits in a grid
6. One cover, one bound
7. The first filter gets signed
8. Then the curve arrives
9. Take the road trip
10. Which tool, how many hops? (lab 2)
11. What you've got, The next bug
12. Still not tired? Who wins where, how deep to drive, the infinite chain, code, misconceptions, concept check, problems

Bug: the board wants a Rademacher certificate for filters with infinitely many settings, and Massart needs a finite list. First filter: two features \(\psi_1, \psi_2\) with scores in \([-1, 1]\) (\(\varphi\) stays the per-message loss). Second: any curve from the payment score in \([0, 1]\) to \([-1, 1]\) that moves at most 2 per unit.
Fix: one cover signs the two-feature filter (lab 2: 3,000 labels, gap at most 0.25, radius \(c/2^k\) with \(k\) from 6 to 10). Chaining signs the curve (lab 2: 5,000,000 clicks, gap at most 0.03, 8 hops or more); no single radius does.

Key words: score, score vector, score set \(A\), radius \(r\), representative (not "centre", "prototype"), cover / \(r\)-cover (not "net"), covering number \(N(r, A)\), flat set / subspace of dimension \(d\), grid, chaining, level, link (hop), depth \(M\), coin flips / random signs \(\sigma\), certificate (a proved bound, never an estimate). \(\log\) is the natural logarithm.

## Numbers

- Line: 2, 4, 10 stand-ins for \(r = 0.5, 0.25, 0.1\).
- Square \([-1,1]^2\): neat grids of 4, 16, 64 at \(r = 0.8, 0.4, 0.2\). At \(r = 0.4\) no cover has fewer than 8 (area).
- Six clump vectors: \(N(0.5, A) = 3\), \(R(A) = 0.513\), Massart 1.205; shift and half stretch take the worst distance from 0.224 to 0.112.
- Disc, \(c = \sqrt 2\), \(r = 0.6\): 16 grid points, rounder bound 44.
- One cover, \(m = 10{,}000\): 0.531, 0.161, 0.059, 0.055 at \(c/2, c/8, c/64, c/1024\). At 12,000 labels and \(c/64\) the gap is 0.1348.
- Ten-message world: exact \(R = 0.404\) for the disc; best one-cover bound with grid counts 1.233 at \(r = 0.32\). Links 2.98, 0.75, 0.37, 0.24, 0.10 against limits 4.74, 2.37, 1.19, 0.59, 0.30.
- Chaining, two knobs, \(m = 10{,}000\): 0.1132 (\(M = 8\)), 0.1102 (\(M = 16\)). For a gap of 0.25 one cover needs about 2,600 labels, the chain about 9,800.
- Staircases: 135, 19,683, 243,931,419 within 1/2, 1/4, 1/8.
- Lab 2, two knobs at 3,000 labels: one cover passes for \(k = 6\) to 10 (best 0.2331 at 7); the chain levels off near 0.452. Curve at 5,000,000: best one cover 0.0384 (\(k = 7\)); chain 0.0352 at 7 hops, 0.0278 at 8.
- Endless chain for the curve: \(C \approx 22.4\) in \(R \le C/\sqrt m\).
- Best depth, two knobs: 1 at \(m = 100\), 7 at 400, 19 at 1,000, 199 at 10,000.
- Flat class, \(d = 2\): \(25.62/\sqrt m\); the formula needs 46,600 labels for the gap of 0.25.
- Times \(\sqrt m\), one cover against the endless chain. Two knobs: 4.33, 5.26, 6.12, 8.14 against 11.02 at \(10^2, 10^4, 10^6, 10^{12}\). Curve: 15.5, 22.2, 31.9, 67.2 against 22.4 at \(10^4, 10^5, 10^6, 10^8\).

## Answers

Lesson's own concept check and problems (the chapter has none); all answers are on the page, folded.

1. \(N(r, A) \le N\), equality for small \(r\); the chain gives \(6c\sqrt{\log N}/m\), Massart \(c\sqrt{2 \log N}/m\).
2. The link depends on \(\sigma\); Massart needs a set fixed before it. \(6 = 3 \cdot 2\).
3. \(C \approx 32.37\), \(m \ge 104{,}772\).

Problems: (1) \(N(r, A) \ge (c/r)^d\) by volume; 64 against the grid's 144 at \(r = c/8\). (2) Chaining the losses gives \(R \le 6.572/\sqrt m\), gap 0.145 at 12,000. (3) \(d = 1\): constant 17.00, 21,559 labels; with true counts 6.73 and 4,187.

Build-it item 4 (\(d = 3\)): the formula predicts 32.37; the grid counts settle at about 14.4.

Build-it question 5: \(2^k\) points per axis do not cover at radius \(c2^{-k}\) when \(d = 2\): half a cell per coordinate gives \(\sqrt 2\, c 2^{-k}\).

## Notes for a teacher

- Misconceptions: representatives need not belong to the class; chaining is not always smaller than one cover; a sampled estimate of \(R\) is not a certificate.
- For a flat set the direct argument \(R(A) \le \frac cm \mathbb E\|P\sigma\| \le c\sqrt d/m\) beats both covering bounds.
- For the curve class too there is a shortcut: a curve is its start plus an integral of ramps, so \(R \le (1 + 2\sqrt{2\log(2m+2)})/\sqrt m\), a gap of about 0.012 at 5,000,000. Chaining beats the one-cover bound, not every argument. What it removes is the logarithm of \(m\).
- A promise about clicks is about agreeing with clicks: the labels define the distribution.

## Differences from the book

- Lemma 27.2 is printed as \(N(r, \{ca + a_0\}) \le N(cr, A)\), which fails for \(c > 1\) (segment \([0,1]\), \(c = 2\), \(r = 0.5\): 2 against 1). The lesson states \(N(sr, sA + a_0) \le N(r, A)\).
- Example 27.1: the printed grid has one point per axis more than counted. The lesson uses cell midpoints, which gives \(\lceil c\sqrt d/r\rceil^d \le (2c\sqrt d/r)^d\) for \(r \le c\sqrt d\).
- The chaining proof applies Massart with \(\max\|a\|\), not the centered form of Lemma 26.8. The lesson reproves that form.
- The chaining bound is stated for any \(c\) and center that work, not only the minimizing ones.
- Not in the book: the one-cover bound, the depth rule, using the size of a built cover, the comparisons, the curve class and its staircase count, the problems and the story.
