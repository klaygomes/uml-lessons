# Compression Bounds: the sheet

Objective: after this lesson you can say why a rule that can be rebuilt from a few of its training examples can be tested on the rest, prove the bound, give compression schemes for four classes, and compute the labels a scheme of size \(k\) needs.

Story: the auditor rebuilds the tightest-box filter from four of its 10,000 training messages and asks whether the others certify it.

## Sections

| Section | What happens |
|---|---|
| Four messages are enough to rebuild it | the auditor’s question |
| Rebuild it with your own hands | eight messages, first lab, the list (1, 4, 1, 2), a street rebuilt from three messages |
| Who chose the four? | a talk, then a coin-flip world where the best graded rule looks better than it is |
| What the choosing costs | union over all lists; the short bound for the case with no mistakes on the leftovers |
| When a leftover is wrong | the compression bound in words; the theorem, its corollary, Bernstein, the hold-out lemma and the proof in folds |
| Which classes can be rebuilt? | compression schemes, realizable and unrealizable |
| Fix the bug: three scores | second lab: a clean week, then a week with mistakes |
| What you’ve got | recap, next bug |
| Still not tired? | boxes, halfspaces, polynomials, margin, algorithms, questions, concept check, problems |

## Numbers

| Where | Value |
|---|---|
| Coin flips, 20 messages, 10,000 worlds | a rule fixed in advance: 0.501 wrong on its exam; typical best of 20: 7/19 = 0.368 |
| Short bound, \(m = 10{,}000\), \(k = 4\), \(\delta = 0.05\) | \((36.8 + 3.0)/9{,}996 \approx 0.004\) |
| Corollary, same numbers | 0.0391 |
| Theorem with \(L_V = 0.01\) | 0.063 |
| Auditor’s experiment | 2,010 junk of 10,000; positions 1003, 4750, 3348, 5037 |
| \(m = 2{,}000\): corollary, short bound, worst of 1,000 real boxes | 0.1695, 0.0167, 0.0062 |
| Second lab, clean week, \(m = 12{,}000\) (short bound) | \(k = 6\): 0.0050; \(k = 9\): 0.0073; \(k = 12\): 0.0097 (ceilings, rounded up) |
| Second lab, 1% of leftovers wrong (theorem) | \(k = 6\): 0.075 at 12,000, reaches 0.05 at 22,181 labels; \(k = 9\) at 34,394; \(k = 12\) at 46,918 |
| Labels for 0.05 on clean mail, \(k = 6\) | 880 |
| Box scheme in three scores, 300 random tests | no failures; with one slot left out, 89 failures |
| Bernstein, 1,000 messages at 0.02, 15 extra mistakes | bound 0.0103, exact 0.0007, Hoeffding 0.64 |
| Slack at true risk 0.02, \(m = 1{,}000\) | 0.023, Hoeffding 0.043 |
| Noisy thresholds | 13 mistakes of 200, 187 left, example 186 kept |

## Labs

First lab: the eight messages; the reader picks at most four. A pick passes every message left off exactly when it contains messages 1, 4 and 2.

Second lab, first week: four kinds of junk message per score (fewest, second fewest, second most, most), the same choice for all three scores. A choice works on every clean sequence exactly when it keeps the fewest and the most; otherwise the lab builds a sequence that breaks it. Every working choice passes the short bound at 12,000 labels, on the condition that some box labels the mail perfectly.

Second week: the best box gets 1 leftover in 100 wrong (assumed to stay at 1% as labels are added; the number of labels is named first and the certificate is computed on a fresh batch of that size). The reader predicts, then moves the labels slider from 12,000 to 30,000. With the fewest and the most (\(k = 6\)) the theorem signs from 23,000 on the slider; longer lists never sign there. \(k = 6\) is the smallest among the lab’s choices, which is not a proof that no other kind of scheme could be smaller.

## Answers

Concept check and problems are answered on the page, in folds.

| Question | Answer |
|---|---|
| 1 | five leftovers, \(m - k = 4\); short bound \(\approx 2.8\), corollary \(\approx 20.3\): both say nothing |
| 2 | the leftovers depend on the choice; union over fixed lists; the price is logarithmic |
| 3 | \(k = 10\), \(m = 713\) (corollary: 11,139) |
| Problem 1 | 163 and 289 labels (corollary: 1,667 and 3,577); lesson 6a’s interval bound asks 148 |
| Problem 2 | about 0.50 |
| Problem 3 | first junk example, plus at most one witness for each remaining literal |

## Sources and assumptions

- The formal results follow chapter 30 of the book credited at the end of the page (PDF pp. 410 to 414), with its appendix on concentration (pp. 427 to 428).
- Bernstein’s inequality is used without proof.
- Both parts of the fixed-hypothesis lemma are proved in full, including the constant \(2/3 + 2 + 2/\sqrt3 \approx 3.82 < 4\). In the first part the 3 sits under the last term, as its proof gives it.
- The short bound for the case with no mistakes on the leftovers is a direct union bound, added by this lesson. It needs one rebuilder fixed before the mail and independent examples.
- Halfspaces and polynomial rules assume that no message lies exactly on the separator’s boundary.
- In the upgrade to noisy labels, the cleaned sequence is filled back to length \(m\) with repeats, so that one rebuilder serves.
- Carathéodory’s theorem is standard and proved on the page. Gilbert’s method is used only to compute nearest points.
- Compression for every class of finite VC dimension: Shay Moran and Amir Yehudayoff, “Sample compression schemes for VC classes”, Journal of the ACM 63(3), 2016. The order-\(d\) question is Manfred Warmuth’s.
- The margin scheme handles lists of varying length by a union over lengths, which gives \(\log(2m/\delta)\).
- Lab drawing: the chosen list filled from the messages, after the Compression Atlas study of the iwrzwr visual archive (MIT).
