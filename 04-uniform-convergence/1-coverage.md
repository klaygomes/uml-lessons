# Coverage of the rewrite, lesson 4

Main path about 4,200 words, the extras after the cliffhanger included; folds hold the long proofs, simulations, infinite classes, code and history. Every `::: fold` is complete on its own.

## Where a first-time reader got lost, and what I did

| Old place | What went wrong | Now |
|---|---|---|
| Opening | Team history, lesson 3 vocabulary and the class definition before anything happened | A user complaint, a promise of 18%, a result of 28% |
| The world | Thirty rows, noise rates and a subscripted formula as the first example | Two rules, two labels, 16 weeks counted by hand, then the thirty rows |
| One honest row | Two risk formulas, five bullets of notation and three programs before the bug | A bold sentence each for the two risks, eight mistake counts, one short formula; programs folded |
| Winner's curse | Proposition and proof cold | Guess, count, talk, table, then the statement with a formula reader on the two rules |
| Lab | All controls at once, then a second bug before the first fix | One question; controls appear after it |
| Representative | Definition with four conditions, then lemma, then uniform convergence, corollary, recall of agnostic PAC | One formula with a reader, lemma in three hops; corollary and recall folded |
| Hoeffding | Law of large numbers, variance, Markov, Chebyshev, variance of an average, a lemma and two proofs before the result (the steepest stretch) | A coin guess, the result for one row, the trick in three sentences; the whole ladder in one fold, announced as hard |
| Theorem | Statement first, then six steps | Fair coins: thirty rows are off 95% of weeks; pay with the union bound; solve for m; then the statement |
| Fix | The lab came after about 8,000 words, with the bill locked beside it | The lab comes right after the theorem; the numbers it asks for are not on the page above it |
| Infinite classes, code | Between the theorem and the fix | After the next bug, folded |
| Figure `representative` | The legend's last word was cut off | Legend in two rows |
| Figure subscripts | As large as the letters | Smaller |
| Lab verdict "false" | Said the note was false in every week with any row off | Says nothing backed it in those weeks, and how often it was really false |

## Point by point

| Old point | Status | Where |
|---|---|---|
| Since lesson 3: noise, agnostic promise | moved | the promise is recalled in the corollary fold; noise in the build-it |
| 30 one-feature hypotheses, h_j | kept | The lucky row |
| Monday dashboard, 60 labels, ship the top row (ERM) | kept | The lucky row |
| Production 28% against 18%, every week; all numbers correct | kept | The lucky row |
| World: fair labels, noisy features, r_j = 0.25 + 0.005(j−1) | kept, inline | Thirty rows, one lucky |
| Program printing 0.25 0.3 0.395 | dropped | the three numbers are in the sentence |
| h11 eight weeks, 144/480 = 0.300 | kept, table became a list | Thirty rows |
| Loss, L_D, L_S, indicator, i.i.d., S ~ D^m | kept | two bold sentences in Thirty rows; notation in the winner's fold |
| Their display formula with symbol bullets | dropped | taught with readers in lesson 1 |
| Week 1 of h11 program | moved | winner's fold |
| Unbiased, linearity of expectation, proof | kept; proof moved | Thirty rows; winner's fold |
| 10,000 weeks of one row (0.2995, 0.0635) | moved | winner's fold |
| Typical week table, luck | kept | Thirty rows |
| Winner's curse, auction | kept | Thirty rows |
| Figure winners-curse | kept | Thirty rows |
| Proposition and both halves of the proof | kept; proof moved | Thirty rows; fold |
| Three-terms program | moved | fold |
| Lab act 1 | kept | Would a bigger dashboard help? |
| ε, ε-representative definition with its four dependencies | kept | A promise about every row |
| Worst luck 0.132; h18 | kept | reader |
| Figure representative | kept | A promise |
| "Within 0.1: shipped ≤ 0.45" walk-through | replaced | the lemma reader's own numbers |
| argmin | kept | lemma and its reader |
| Lemma, both inequalities, three-step chain | kept | A promise (main path) |
| Chain program | moved | lemma reader |
| ε/2 and the factor 2 | kept | after the proof |
| δ, uniform convergence definition, two meanings of uniform | kept | A promise |
| Type (0,1)^2 → N, UC, minimal function | moved | fold "The definition piece by piece" |
| Agnostic PAC recall, corollary and proof | moved | same fold; the point in one sentence before the definition |
| Law of large numbers, measure concentration | kept | How far can one row stray? |
| Random variable, variance, Markov, Chebyshev, proofs, programs | moved | proof fold |
| Variance of an average, 1/m display | moved | proof fold (identity now in words) |
| Hoeffding's lemma, five proof steps, three programs | moved | proof fold, as steps plus a reader |
| Hoeffding's inequality (general a, b), six proof steps, independence program | moved | proof fold; the 0-1 range case on the main path |
| Exact, Chebyshev, Hoeffding table and its moral | moved | proof fold |
| Figure concentration | moved | proof fold |
| Theorem, both bounds | kept | Thirty rows at once |
| Reading of the bound (class, log, ε, ceiling) | moved | sample-size reader |
| Six-step proof | moved | fold, as steps; D^m(A), ∃, ⋃ explained there |
| Why not Hoeffding on the shipped row | kept | after the theorem and in the fold |
| Union simulation (0.952, 2.79, 18.07) | moved | proof fold; figure union keeps the numbers |
| Figure union | kept | Thirty rows at once |
| Bill for 30, 465, 4,525; 1,418.02; 0.0498; check at 1,419 | moved | fold "The bill" after the lab |
| Discretization trick, thresholds, 9,610, 13,538, 32-bit, figure | moved | fold after the cliffhanger |
| Pseudocode, time, space | moved | fold "The dashboard as code" |
| Build-it starter and four tasks | kept, with a new solution fold | Still hungry? |
| Lab act 2 | kept; rounds 1 and 2 certify 30 and 465 rows, the old round 3 (4,525 rows, 2,422) is the first "Try another"; up to 2% above the smallest passes and the goal says so | Fix the bug |
| Four misconceptions, Glivenko-Cantelli, Vapnik, necessity | moved | one fold at the end |
| Recap | kept, four points | after the lab |
| Next bug: universal filter, 149 billion | kept, now Theo's | Why choose at all? |
| Three concept checks | kept, answers folded on the page | Still hungry? |
| Page footer teaser | dropped | it repeated the cliffhanger |

## Display formulas without a reader

| Formula | Reason |
|---|---|
| E_S[L_S(h)] = L_D(h), short form and with the sum | two equal things, read in the sentence beside it |
| Chebyshev on an average (fold) | read by the sentences around it, checked by the program below |
| Formulas inside proof steps | inline, each read by its "Why" line |

## After the two reviews

| Was | Now |
|---|---|
| "Stop for a second", answered on the next line | A guess (where did the best row land), with the plot held back until it is answered |
| Guess answers visible below the guess | Both earlier guesses hold back what follows |
| Threshold on message length (the book's example) | Exclamation marks per word, cutoff 0.5; figure redrawn |
| Cliffhanger asked what the theorem had just answered | Theo claims a learner without a class needs far less mail than there are messages |

## Fun check

| Screen | What makes it worth reading | What the reader feels |
|---|---|---|
| The complaint, 18% and 28% | every number right, the answer wrong | "That can't be. Or can it?" |
| Two rules that know nothing | a guess, then 16 weeks you can count | surprise at 31% |
| One Row, Top Row | the winner admits how it got the job | a grin, and the idea sticks |
| Thirty rows | a real dashboard, a luck column, a bet on the best row, the pigeon | "Oh, that's my bug" |
| Winner's curse | the auction, the three numbers | satisfaction: it has a name |
| Lab 1 | bet against your teammate's pull request | caught out, or vindicated |
| A promise about every row | stop guessing which row lied | relief: a way out |
| Three hops | a proof you can follow without paper | "I could have done that" |
| One row of coin flips | a second guess; the steep part is announced and folded | safe to go on |
| Thirty at once | one in eleven becomes nearly every week | alarm, then the logarithm |
| Lab 2 | find the number yourself; 1,418 fails, 1,419 passes; then your own prediction put to the test | the win, twice and no more |
| Theo | a grand plan that the theorem technically covers, at a price nobody pays | wants lesson 5 |
