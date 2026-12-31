# Lesson 7b: coverage

## Where a newcomer got lost in the old text, and what was done

| Where | Why lost | Done |
|---|---|---|
| Opening | a 6-row table, a display formula, three logs and a program before the point | three rows, a three-line bill, one guess; formula and full table in a fold |
| "What you need from lesson 7a" | a screen of symbols before anything new | a fold, one card; the two words needed are said where they are used |
| Lists by the bit | Hoeffding, weights, argmin, two programs, then strings, Σ, d, \|h\| | price one list; write two lists by hand; write the help desk list (pencil); only then the definition |
| Feature code | floor of log2 before any example | a five-column table and "count the zeros"; the formula is in a fold |
| Kraft | lemma, program, long proof, interval picture, three sums | small set, lemma with reader, two-sentence trick, figure; proof and sums in folds |
| MDL bound | theorem, proof, rule, programs in a row | theorem with reader, proof in a fold, rule with reader on four lists |
| Lab 1 | list editor, slider, pin, resample, zoom ladder, readouts of 8 numbers | one list, two price bars, one goal |
| Lab 2 | canvas, gray controls before the prediction | only the prediction first; bars in rows; meter and win after a draw |
| MDL as code, consistency, four questions | between the win and the next bug | after the cliffhanger, in folds |
| two-prices figure | two lists, eight numbers, legends | one list, two bars |

## Every item of the old text

| Item | Fate | Where |
|---|---|---|
| Help desk, feature 20, features 7 to 19 dead, the two-test list | kept | opening, card fold |
| 1,500 labels, δ = 0.05, bar 0.20, certificate 0.2381 | kept | opening |
| SRM table, sizes 1 to 20 | kept | three rows on the page, all in the fold |
| Path of best list without feature 20 (0.3) | kept | gap fold |
| SRM gap formula, its reading, 58.085 / 6.489 / 2.996 / 67.57, 8.41e24, w(20) | kept | bill, gap fold with reader |
| Gap program (0.1501, 0.1427, 0.2381) | kept | reader prints 0.1501; 0.1427 and 0.2307 in the guess |
| About 3,300 labels with signed weights | kept | gap fold |
| Recap of 7a (lists, size, class size, streams, 0.1 + 0.8p, ERM, error split, Hoeffding, union, weights, SRM bound, 0.2715 and 0.1938, PAC, uniform convergence, nonuniform) | kept | card fold |
| One class per hypothesis, weight per list | kept | Forget sizes |
| Single-list Hoeffding, indicator, 2e^(-2mε²), 0.005 | kept | Forget sizes; indicator in the proof |
| Gap √(log(2/δ)/(2m)) | kept | proof fold |
| Gap 0.0784 at m = 300 and its program (0.00496) | dropped | the number 0.005 and the general gap stay; the second number added nothing |
| Per-list argmin with -log w(h), 4.852, 3.689, 0.3767 | kept | proof fold |
| Alphabet Σ, strings, \|σ\|, Σ*, d, \|h\|, prefix-free | kept; Σ as a letter dropped (written {0,1}) | definition, Kraft |
| List code, gamma code, 2⌊log2 j⌋+1 | kept | Write it down; formula in the fold |
| Code lengths 2, 7, 15, 29, 18 and program | kept | text, pencil, program |
| Why the code is prefix-free | kept | after the definition |
| Weights 2^-\|h\|, example set, Kraft lemma | kept, word for word | Each extra bit |
| Failing set {0, 01, 1}, 1.25 | kept | text, figure |
| Kraft program | kept | formula reader |
| Kraft proof (finite, disjoint events, sum, infinite), interval picture | kept | fold, as steps |
| Check on the list code (482 codewords, 0.78, about 0.87 over all lists; strings give exactly 1); program | kept | fold |
| MDL bound theorem, proof | kept, word for word (the condition unchanged) | certificate section, fold |
| 7-bit example 0.401 | kept | reader |
| MDL rule, 0.4012 against "everything is junk" | kept | reader over four lists |
| mdl_bound program: 0.2965, 0.4458 (60 bits), 6,538 labels | moved / dropped | 0.2965 is concept check 2; the 60-bit and 6,538 lines dropped (a third illustration of the same formula) |
| MDL staircase 2, 7, 15, 29 | kept | certificate section |
| Programs as a description language | kept | same |
| Lab act 1 prediction and answer | kept | lab 1 |
| Lab act 1 per-draw fit, label slider, pin, resample | dropped | the lab is now about prices, which read no labels; fits are in lab 2 |
| Gap comparison program (0.1501/0.085, 0.0749/0.1044) | dropped as a program | lab 1 and the figure say it |
| "Neither prior wins everywhere" | kept | after lab 1 |
| Occam's razor, Ockham, the quote | kept | razor section |
| Language puzzle (3 bits or 100,000), commitment before data, one hypothesis case | kept | talk and two paragraphs |
| SRM and MDL pseudocode, SRM-nested, MDL-ordered, cost | kept | search fold |
| Stopping rule: searches sizes up to 13, 21, 36 and codes up to 95 bits; programs | kept | search fold; 21 and 95 in The next bug |
| Build it yourself | kept, solution added | Still not tired? |
| Fix the bug deal, lab 2, its prediction, "Try another" | kept | Fix the bug |
| Three misconceptions | kept, shorter | What people get wrong |
| Consistency: warning, two streams, definition, universal, nonuniform implies it, Memorize, missing mass, 0.00049 / 0.033 / 0.004, programs, argument for vanishing | kept; the 0.004 and the three-message program dropped | fold |
| No-Free-Lunch revisited | kept | same fold |
| "You will prove Memorize in the problems" | replaced by the proof (average, Markov, Bayes for noisy labels) | consistency fold |
| Which notion: four questions and the consistency trick | kept, the trick's threshold now shrinks to 0 | fold |
| Recap, five points | four; consistency and the search cost live in folds | What you can do now |
| Cliffhanger | kept | The next bug |
| Concept check, two questions | kept, answers folded | Still not tired? |

## Display formulas without a reader

- The per-list argmin with -log w(h), in the proof fold: the same shape as the MDL rule's reader just below it.

## Fun check

| Screen | Why read it | What the reader feels |
|---|---|---|
| Opening | the right list is rejected | "that's unfair" |
| Bill and guess | the obvious fix fails | surprise |
| Forget sizes | one line leaves the bill | hope |
| Write it down | you write your list in bits | small win |
| Each extra bit | weights that cut a line in halves, nothing wasted | "neat" |
| Certificate | "your list pays for its own bits" | the payoff |
| Price tags | hunt for a list that breaks the pattern | play |
| Razor | the teammate tries to cheat | amusement, then "oh" |
| Fix the bug | find the cheapest plan | a game with a real win |
| Next bug | 10^26 lists | one more |
