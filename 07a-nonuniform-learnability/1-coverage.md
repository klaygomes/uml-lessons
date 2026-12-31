# Lesson 7a: coverage

## Where a first reader got lost in the old text, and what was done

| Where | What was done |
|---|---|
| Opening: shattering, VC dimension, PAC and the fundamental theorem recalled in one long paragraph before the point | Three messages labelled by hand first, then the three words, one sentence each |
| "A mail room with no last feature": bits, tuple notation, case split, \(\mathcal H_n\), size, union, count formula and infinite VC in a row | One idea per paragraph, two formula readers, the nesting as its own picture, the "why size counts features" argument folded |
| The first figure showed a list, nested classes and shattering at once | Split: the list, the nesting. Shattering stays in prose and a fold |
| Symbol-by-symbol paragraphs after every formula | Replaced by formula readers |
| \(\delta\) split introduced with infinitely many sizes at once | Two sizes first, with numbers, then a pencil, then all sizes |
| Peeking rule told only in "What people get wrong" and a lab question | A guess at the moment the rule is born |
| Four definitions and four theorems between the SRM table and the lab | The lab comes first; the formal part follows, each result in one bold sentence, proofs folded |
| Act 1: two sliders, pin, compare line, resample | Pin and compare removed |
| Act 2: six sliders, five presets, a gap line, a slider and a button at once | Four preset buttons and the label slider; six sliders and the gap line behind a disclosure |

## Everything in the old text

| Old item | Fate |
|---|---|
| Pull request, decision list example, any length, growing catalogue | Kept, opening |
| Reviewer's block: shattering, VC dimension, PAC learnable, fundamental theorem | Kept, opening |
| Short lists easy to trust, long lists need evidence | Kept, opening |
| "By the end you will know..." | Dropped: it described the lesson |
| Features 1 to 6, messages as bit sequences, \(\mathcal X\) countable | Kept, mail room |
| List notation, case split, `predict` program | Kept, notation and formula reader (example message is the same) |
| The other two sample outputs of `predict` | Dropped: the reader's one message and the figure show the same |
| \(\mathcal H_n\), size, examples of size, nesting, union \(\mathcal H\) | Kept, mail room |
| `size` program | Dropped: two lines of Python restating the definition |
| Why tie features to size | Moved, fold under the union proof |
| \(|\mathcal H_n|\) formula, counts for n = 1, 2, sequence up to 151,946 | Kept, reader (n = 2). n = 3 terms (1, 6, 24, 48) and the brute-force count: dropped, the build-it asserts the brute-force count |
| \(d \le \log_2|\mathcal H_n|\) | Kept, one sentence. The \(\log_2\) column (2.58, 4.7, 7.3): dropped, sheet keeps it |
| Proof: union has infinite VC dimension | Kept, main path |
| 32 of 32 program | Moved, fold |
| Stream, \(f\), noise, \(0.1 + 0.8p\), everything junk 0.375 | Kept. The program that checks 0.34375 0.375: dropped, the arithmetic is in the sentence |
| ERM table at 30 labels, 720 ties | Kept, inside a guess |
| Hoeffding, union bound, gap formula, numbers for n = 3, gaps 0.096 to 0.161 | Kept, reader and one sentence |
| Lab act 1 | Kept |
| Confidence budget, shares, weight function, two standard weights, sums | Kept |
| Weights program | Moved, fold with the SRM table |
| Price inside the root, \(\log(1/w(n))\), 8.75 + 2.70, 0.121 to 0.138 | Kept, reader |
| SRM named; table at 300 labels; snippet; 1,000 and 30 labels | Kept; the table and snippet moved to a fold, the figure carries the numbers |
| Figures budget and srm-curve | Kept |
| Agnostic setting, 0-1 loss | Kept, one sentence after the definition |
| Agnostic PAC recap, its program (0.225 target) | Definition moved to a fold; program dropped: it compared three numbers |
| Uniform convergence recap, \(m^{\mathrm{UC}}\) finite bound, 1,751 | Recap kept in words; 1,751 kept under the price; the finite-class sample size formula appears in the NUL reader and the price fold; the 8.751 program dropped |
| Fundamental theorem statement | Kept in the opening as a link and used in the characterization |
| Competitive | Kept. Made-up 500 and 3,400 and the dictionary program: dropped, the real 1,196 / 2,290 / 3,371 replace them |
| Definition of nonuniform learnability | Kept, statement |
| PAC implies nonuniform | Kept, main path and fold |
| Gap function \(\varepsilon_n\), min remark, grid program, facts 1 and 2, finite formula allowed, \(\varepsilon_n(m,0) = \infty\) | Kept; definition reader in a fold, one bold sentence on the main path |
| SRM bound theorem, both displays, \(n(h)\) | Kept |
| The bound at \(n(h)\) (display) and "nothing is lost for lists" | Kept as one sentence after the theorem |
| Gaps 0.1381 to 0.1812 offered to the three-test list, dictionary program | Dropped: the same four numbers are in the SRM figure and table |
| Proof of the SRM bound, partial sums program | Kept, fold |
| SRM rule, argmin, ties | Kept, reader |
| Approximation and estimation | Kept, talk and one paragraph |
| SRM learner theorem, 2,290, sizes 1/3/5, list for \(\varepsilon = \delta = 0.1\) | Kept; the second list moved to the characterization fold |
| Four-step proof | Kept, fold |
| Countable union corollary | Kept |
| Characterization, both directions, NFL form, memorizer program, 1/5 < 1/4 | Kept, fold |
| Decision lists settled, polynomial classifiers | Kept |
| Price of nonuniformity, 539, VC version | Kept; derivation and program in a fold |
| All functions are not nonuniformly learnable; single functions | Kept |
| SRM pseudocode, stopping rule and proof, cost, six features | Kept, fold |
| Build-it and its five tasks | Kept, fold; a solution added (runs, all asserts pass) |
| Fix the bug conditions, prediction about peeking | Kept; the peeking question moved to a guess, the lab predicts "all on size 1" |
| Three misconceptions | Kept; "Draw again until it passes" added |
| Recap (4 items) | Kept, shorter |
| Next bug, 0.2381, 8.4 septillion | Kept |
| Concept check, 2 questions | Kept, answers folded |

## Formulas without a reader

Union of the \(\mathcal H_n\), the weight sum, the two weight functions, the two competitive and agnostic inequalities, the definition of \(\mathcal H_n\) by sample size, the expectation inequalities: three pieces or fewer. The two theorem statements: the SRM rule and sample size readers carry their pieces. Displays inside proof folds (union-bound chain, price subtraction): each is explained by its step's "Why".

## Fun check, screen by screen

| Screen | Worth reading because | The reader feels |
|---|---|---|
| Pull request | Two words from the reviewer, three messages that any list can fit | Curious who is right |
| The mail room, notation | Runs the list on one message | Oriented |
| Counting and the union | 6 lists by hand, then it explodes | "Every rung is fine, the ladder isn't" |
| 30 labels | Guess, then 720 lists tied for first | Caught out |
| Gap and lab 1 | Watch the ties collapse | In control |
| Two sizes | Half the budget costs almost nothing | Relief: that's the secret |
| Peeking | A tempting 0.183 | Caught, and remembers why |
| A share for every size, SRM | The valley at size 3, two voices arguing | "Oh, that's it" |
| Fix the bug | A bad plan first, then a signature | A win |
| Names and theorems | Each opens with what it buys; one question to chew on | Harder going; the folds keep it short |
| Recap and next bug | Two tests priced like a septillion lists | Wants the next one |
| The same thing, said properly (below the ending) | Three theorems, each with its point first; 539 labels as the price of not knowing | Optional, for the curious |

## After the two reviews

- Order now: opening, mail room, 30 labels, two sizes, all sizes, SRM (with "nonuniformly learnable" in plain words and the manager's question), Fix the bug, Recap, Next bug, then "The same thing, said properly" (definition, three theorems, price) and "Still not tired?".
- Fun there: the reader has already won; the heading says it is optional.
- Lab 2: batches drawn in the browser, never repeated; one batch per review; a later pass is refused with the union bound's number; presets are all on size 1, half on 1 and half on 2, and 6/(π²n²).
- Restored: the definition of uniform convergence and the fundamental theorem's equivalence, in a fold.
- Said: size is the highest feature number tested, with the reason on the main path.
