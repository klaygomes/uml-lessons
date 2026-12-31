# Coverage of the rewrite, lesson 23a

Main path about 5,000 words (folds, code, math and the extras not counted). “Fold” means a `::: fold` in the named section.

## Where a first-time reader got lost, and what changed

| Old place | What goes wrong | What I did |
|---|---|---|
| Opening | Three questions and three method names before any example | One complaint, one question, two methods as characters |
| Squeeze | Matrix notation first, numbers second; a program before the collision is felt | A hand squeeze first; the collision is the reader’s own |
| Six messages | Both answers (28.13, 1.19) stated just above the lab | Prediction in the lab, the answers locked below it |
| Lab 1 | Canvas, two dials, two sliders, pin, gray controls before the question | Question only; then line or plane and two sliders |
| PCA | Argmin, a lemma with a long proof, trace, outer product, eigenvalues, a β proof, all in a row | Three moves (shadow, most kept, one table) and the coins; proofs in folds |
| Costs and kernel | Pseudocode and complexity between the idea and its limit | Fold |
| Random projections | The idea arrives as “Gaussian fact, chi-squared, Chernoff” | Four coin flips by hand, then a lab, then the lemma |
| Surprise | Never touched: the reader only reads that distances survive | Lab 2 rolls new weights and turns n down |
| Proofs | Chernoff on the main path | Four-sentence outline on the path, full steps in folds |
| Text before the fix lab | The first week’s 906 computed in the prose and marked in a figure | Text and figure use 30 and 1,000 messages; 906 appears after the lab |
| Lab 3 | A canvas with a histogram, a number line, try markers and a key | Histogram only, shown after the first certificate |
| PCA middle (second round) | Scatter, trace, eigenvector, coins in a row, the picture last | Shadow figure and lab first; figure of the three axes before the words; coins explained on the path |
| Fix, weeks 2 and 3 (second round) | The same formula typed three times | Week 2: 700 numbers only, choose what to weaken |

## Point by point

| Point of the old text | Status | Where |
|---|---|---|
| New parser, 50,000 word counts, sparse | kept, the parser became the data team (lesson 22’s cliffhanger) | Opening |
| k-means and nearest-neighbour cost, 10 billion, 40 GB, curse of dimensionality | kept, shorter; per-comparison count of d operations dropped (lesson 22 said it) | Opening |
| Three questions, three methods | moved | Opening names two; compressed sensing is the cliffhanger |
| Compression matrix, recovery matrix, tilde, squared error, norm | kept | Three words |
| Collision program | dropped: the pencil does it by hand | Three words |
| Null space, impossibility, x + v | kept | Three words |
| What each method loses (PCA, RP, compressed sensing) | kept, shorter | “Every squeeze loses something”, the talk, the cliffhanger |
| Six messages, table, 48, 48, 32, 2.0 | kept | Six messages |
| Total squared error program | kept | Argmin reader and error reader |
| 28.13, 1.19 | kept | Lab 1, then text, opened once both are found |
| PCA problem, argmin | kept (reader) | PCA |
| Orthonormal, transpose, identity | kept | Move 1 and its fold |
| Clumsy pair, 35.2 and 32.8 | kept | Lemma fold |
| Lemma 23.1 and proof, padding when dim R < n | kept, in steps; restated as “there is a solving pair of this form”, which is what the proof gives | Fold |
| Pythagoras, trace identity | kept (reader, two folds) | Move 2 |
| Outer product, scatter matrix, linearity of trace, A check program | kept (reader) | Move 3 |
| Eigenvector, 2 by 2 example | definition kept; the 2 by 2 example dropped (lesson 9b has the tip) | Natural axes |
| Symmetric, spectral decomposition, semidefinite | kept | Natural axes; fold |
| Theorem PCA, principal components | kept, on the main path | PCA |
| β proof: B, β at most 1, sum n, exchange, attained | kept, in steps | Fold |
| Random β program | kept | Fold |
| Leftover error and its derivation | kept | Text; fold |
| Power iteration, deflation | kept | Fold |
| Centering | kept | Text; fold |
| Gram trick, proof, two tiny messages, B entries | kept; algebra and program in a fold, with why the top n agree | When messages are fewer than words |
| Kernel PCA remark | kept | Fold; problem 3 |
| Pseudocode, costs | kept, pseudocode rewritten, zero eigenvalues handled | Gram fold |
| (x, x + y) demonstration | replaced by our own planted line, which also shows why centering matters | Fold |
| The problem over U with orthonormal columns, argmax of the trace | kept | Lemma fold |
| Standard basis vectors by name | kept | Fold in Where PCA breaks |
| Build PCA | kept | Extras |
| Standard basis, (d − n)/d | kept (guess, program in a fold) | Where PCA breaks |
| New words are lost; archive changes daily | kept | Where PCA breaks |
| Idea of random projection, rows as noisy readings, lesson 4 | kept | Coins; why it works |
| Distortion, linearity to one vector | kept | Why it works |
| Gaussian fact, N(0, σ²), simulation | kept | Text; fold |
| n = 400 message, 1.127 | kept | Fold |
| Chi-squared definition and lemma | kept (reader) | Fold |
| Chernoff proof, both tails, moments, inequality, grid check | kept, in steps | Fold |
| Exponential moment simulation | kept | Fold |
| ε ≤ 1/2 counterexample | kept | Fold |
| One-vector lemma and proof, union bound | kept (reader; steps) | Text; fold |
| 20,000-draw simulation | kept | The reader’s program |
| Union bound to JL, |Q| pairs, solve for n | kept (reader) | Every distance |
| 200 messages, 906 program | changed to 30 messages, 651; 906 is lab 3 and the locked paragraph | Every distance; Fix |
| N(0, 1/n), JL lemma, proof, sup | kept | Every distance |
| 30-message program, 0.212; lengths band | kept | Fold |
| Q fixed before W | kept | Statement; romanesco; concept check 2 |
| RandomProjection, JLDimension, costs, 10.9 million | kept | Build fold |
| Build random projection | kept | Extras |
| Fix the bug, PCA fails, n = 500, 906 | kept; old weeks 2 and 3 (100 and 300 messages) dropped for the budget week | Fix the bug |
| Three misconceptions | kept; “grows with words” also a guess | Extras |
| Recap (4), compliance desk | kept | The desk writes in |
| Concept check (3) | kept, now with folded answers | Extras |
| Problems 1 to 3 | kept, now with folded hints and solutions | Extras |
| New | coin flips, lab 2, shadow figure, the longest-direction guess, exact-tail check, a fold on smallest eigenvalues (lesson 22 relies on it), a question on sparse storage | |

## Formulas without a reader

The matrix \(W\) example and \(y = Wx\) (shown by hand), the Gram line (two symbols, explained in the sentence above), \(W(x+v)\) (one step), the leftover error sum (in words next to it), the JL statement (the one-vector reader and the solve-for-n reader read every piece of it), and intermediate lines inside proofs (each has its “Why”).

## Fun check

| Screen | What makes it worth reading | What the reader feels |
|---|---|---|
| Opening | Two methods, one of which never looks | “That can’t work” |
| Hand squeeze | Two messages become one | Caught it myself |
| Six messages, lab 1 | Turn until the loss bottoms out | I found it |
| Longest direction guess | The natural answer loses 45 | Caught out, pleasantly |
| Shadow, keep most | Each move is one sentence | I can follow |
| The three axes, coins | The directions found by hand get names | Oh, that is what an eigenvector is |
| Gram | 2,000 instead of 50,000 | Clever |
| Ten words | PCA saves three in ten | Surprise |
| Talk | The two methods bicker | Smile |
| Coin flips | 1, 49, 1, 25 average to 19 | “Oh” |
| Lab 2 | Roll, watch dots, break it | Play |
| Lemma, distortion picture | The band tightens | Calm |
| Vocabulary guess | 100 times more words, zero extra numbers | Surprise |
| Lab 3 | A measured pass that doesn’t count, then a budget that forces a trade | Careful, then deciding |
| Desk writes in | Words wanted back | One more |
