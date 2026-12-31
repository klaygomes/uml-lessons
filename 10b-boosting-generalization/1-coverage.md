# Coverage of the rewrite, lesson 10b

Main path (up to the next bug, folds and code not counted) about 2,150 words. That is under the 4,000 target on purpose: the lesson is a half lesson marked ● and the complaint was complexity. Total about 6,100.

## Where a first-time reader got lost, and what changed

| Old place | What goes wrong | What I did |
|---|---|---|
| Opening, then "What you need from lesson 10a" | Six dense bullets and a program before anything new | Opening scene, then three messages by hand; the reminders are a fold |
| "What the vote can express" | L(B,T), ψ, halfspaces, piecewise constant, indicator, staircase, VC dimension and parity in one stretch, before the reader knows why | Main path keeps L(B,T) and ψ only. The rest is "How far can a vote bend?", after the ending |
| "How big the class gets" | A long lemma proof, with its own lemma inside, on the main path | Folded, after the ending, announced as not needed for the certificate |
| Lab act 1 before the bug | Two tabs, a bloom grid, pin, log-log curves | Moved after the ending; one question; score plot and labelled chips; the second tab and pin are gone |
| "A promise about fresh mail" | Counting, finite-class bound, union bound, gap, run table, all at once | One stump first, then the vote; two formula readers; the count in a fold |
| Lab act 2 | Two win conditions (0.20 and within 0.01 of the lowest), four runs, weeks | One condition (0.20); runs are free because they were paid for; no weeks |
| Run table before the lab | Gave the answer above the lab, so it was locked in place | Moved after the ending |

## Point by point

| Point | Status | Where |
|---|---|---|
| Opening: 0.9%, legal team, which messages, memorizer, 95% and 0.20, more rounds | kept | Put it in writing |
| Recap of 10a: labels, sign, stumps, base class, AdaBoost, theorem and Z_T, mail | kept | Fold "Rusty on lesson 10a?" |
| Recap of the ten messages (stumps, votes, message 6 score 1.003) | kept | Reader for L(B,T); message 4 score −1.562 dropped as a number (the program still prints keep) |
| Three-stump snippet | kept | Same reader |
| Definition of L(B,T), ψ, halfspace on stumps | kept | What every extra round costs |
| Piecewise constant class G_r, g_r, its snippet | kept | How far can a vote bend? (reader) |
| Staircase vote, w_1 sign remark, θ_0 note, check program, figure | kept | Same section (reader) |
| VC ≥ T argument | kept | Same section |
| Parity: T+1 odd, T even | kept, completed | Fold "Why odd and even differ" (the old text did not prove the odd lower bound) |
| Approximation and estimation error, the dial | kept | What every extra round costs |
| VC lemma, both tools, full proof, the log fact, constants | kept | Fold "The size of the class of votes" |
| Numbers 307, 468, 523, 2756, 7990, program | kept | Same fold (reader) |
| "523" as d=3, T=10 snippet text; Sauer example 5,950 of 2^20 | 523 kept; Sauer example dropped | It illustrates lesson 6b, not a step here |
| Act 1 "how big" tab (count against 2^m, crossovers for other T) | dropped | The crossover numbers for T = 10 stay in the reader; the lemma values for 40 and 100 are printed. Crossovers 72, 135, 687, 1,518, 4,259 are gone |
| Finite domain 6^10, 102 stumps, count of L(B,T) | kept | Main path and proof fold; the fold adds the case of few distinct ψ lists |
| Finite-class bound, one stump 0.0144, bars remark | kept | Reader |
| δ/100 and union bound | kept | Main path and proof fold |
| gap(T), table of values, certified risk | kept | Reader, theorem |
| i.i.d. condition of the certificate | kept, now stated in the theorem | |
| Run table, figure, reading of it, fresh error, "not a prediction" | kept | The whole run |
| Fix the bug story | kept, simplified | Fix the bug |
| Three "what people get wrong" | kept | Questions under the run |
| Algorithm cost | added | How the run section ends |
| Faces: task, f∘g, rectangles, four types, counts, integral image, first two features, figure | kept, count corrected to "at most" | A vote that finds faces |
| Recap five items | moved | Items 1, 4, 5 in the recap; 2 and 3 (VC bounds) stay in their section, since the recap follows the lab |
| Cliffhanger | kept | Signed |
| Concept check 1 to 3 | kept, answers added | Check yourself |
| Problems 1 and 2 | kept, answers added (the sheet used to keep hints only) | Check yourself |

## Formulas without a reader

- The certificate inequality: two terms, read by the bold sentence after it.
- Lemma statement: one product, numbers in the fold's count reader.
- Inside proofs (m < a log m, the unpacked 2a log a): links in a chain, each with its reason.

## Fun check

| Screen | Worth reading because | The reader feels |
|---|---|---|
| Put it in writing | A contract wants a number you can't back | "uh oh" |
| Three messages | A guess with a surprising 7 | "oh, the two ends" |
| L(B,T) and two stages | The ten-message vote again, now as one of a crowd | recognition |
| One stump is honest, many are not | 0.0144, then the list climbing to 0.218 | the cost has a size |
| Talk | The two risks bargain | a smile |
| Think | Your shipped filter can't be signed at all | a jolt |
| Lab | Lose at 100, reason about the room left, sign | "I did that" |
| Signed | The manager reads the appendix | wants the next one |
| Whole run | Fresh error stays low anyway | curiosity settled |
| Vote bends | Chips to tap; why odd and even differ | play |
| Faces | Boosting finds eyes | delight |
| Check yourself | Perfect record, promises nothing | pride |

## After the two reviews

- "The class grows with every round" reworded everywhere: our count grows. The sharper count (51 stumps, 0.139, 0.147) is a moment after the win, locked until signed, with the closing numbers.
- Think and the closing guess replace nothing; all folds and definitions are unchanged apart from the corrections.
- The bug lab records the guess without a verdict and asks for under 0.18 after a signature. The four-message lab now comes before the staircase formula.
