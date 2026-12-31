# Coverage, lesson 16 (kernel methods)

## Where a newcomer got lost in the old text

| Where | What happened | What the lesson does now |
|---|---|---|
| Opening | Bug, separability proof, pair features and binomial counts in one breath | The reader adds the columns by hand and finds the equal sums. Then the count. |
| The lift | Shown in a figure, then code, then a lab far below | The reader tries to cut the line first (best is 5 mistakes), then lifts it |
| Image distribution, formal definition, \(L_{\mathcal D_\psi}(h) = L_{\mathcal D}(h\circ\psi)\) | moved | fold, on the hours (1/12); the plain sentence stays on the path |
| Representer theorem | Abstract setting, Hilbert space, a long proof, the example last | Two vectors and two candidates by hand, then a picture, three lines of idea, then the statement. Proof folded. |
| Kernel trick | Several formulas in a row | One reader each, all on the same two vectors |
| Polynomial kernel | A general expansion with index tuples | 36 computed both ways by hand, then the square in nine tiles, then the formula |
| What the learner does with a kernel | Never seen at work before the code | The reader scores A to D by hand and all four come out right |
| Gaussian, strings, Mercer, SGD | Four long sections before the lab | Folded, or after the ending |
| First lab | Two labs in one, a gray chart behind a question | Three separate labs, one question each; before a guess only the question shows |

## Correction round

| Where the reviewers stopped | What changed |
|---|---|
| Representer theorem before the reward | “The same number, twice” comes first; then three moves with a picture; theorem, objective and proof folded |
| Why the square works was folded | On the path: two word counts, one product regrouped, nine tiles |
| Answers in sight | Follow-ups held behind each guess and behind the line lab |
| “Gaussian is hopeless” was false | A kernel has a price; σ = 1.5 is the cheapest one in the lab, degree 2 next |
| The win was plugging in | The reader compares prices; the lesson’s own favorite (degree 2) is refused with its reason |

## Every item of the old text

| Old item | Status | Where now |
|---|---|---|
| Filter of 15b, ±1 labels, phishing examples, why no single word is suspicious | kept | opening |
| Table A to D, halfspace recall, “try to find weights” | kept | opening, pencil |
| Equal column sums, the two added inequalities, approximation error | kept | pencil answer and the paragraph after it |
| Column-sum program | kept (shorter) | pencil answer |
| Pairs and triples, \(\binom{n+k}{k}\), 10 GB, 167 TB | kept | opening |
| Reading of “n plus k choose k”, the 21 products for five words | dropped | the count is read aloud once; the 21 adds nothing the two large counts don't |
| Line example on −10 to 10 | replaced | own example: night mail by the hour, \(\psi(x) = (x, x^2)\), height 42; line lab, reader |
| Lift figure | moved | fold after the line lab, redrawn for the hours |
| Embedding, feature space, four steps, image sequence | kept | Bend the line, retold as a paragraph |
| Image distribution, formal definition, \(L_{\mathcal D_\psi}(h) = L_{\mathcal D}(h\circ\psi)\), 2/21 | moved | fold; the plain sentence stays on the path |
| Lesson 9b embedding, polynomials, monomials, \(p(\mathbf x)\), \(2x_1x_2 - 1\) | moved | fold “Any degree” |
| Halfspaces over \(\psi\) are polynomial threshold rules | kept | same fold, and the polynomial kernel proof |
| Statistical and computational problem, VC dimension \(n+1\), small norm | kept | end of Pairs do the job |
| Three-word lines, junk rule, degree-2 embedding, \(\mathbf u\), score, margin 1, \(\|\mathbf u\|^2 = 5\) | kept | Pairs do the job |
| 56-line check, 81 and 2.5 billion coordinates | moved | fold |
| Directions no training vector sees | kept | Where does the weight vector live |
| General objective, \(f\), \(R\) nondecreasing, soft-SVM and hard-SVM instances | kept | reader; hard-SVM in the proof fold |
| Objective comparison on the line | moved | proof fold, on the night mail with new numbers |
| Hilbert space, completeness, norm | kept | short form on the path, full in the proof fold |
| Representer theorem and proof, remark on strictly increasing \(R\) | kept | statement on the path, proof in steps, folded |
| \(\mathbb R^3\) example, \(20 = 14 + 6\), cross product | kept | pencil, figure, fold |
| Scores and norm in \(\boldsymbol\alpha\), kernel, Gram matrix, prediction | kept | All you need are inner products |
| General problem in \(\boldsymbol\alpha\) | moved | fold |
| Soft-SVM in \(\boldsymbol\alpha\), transpose, QP, 2.9, new point scores 4 | kept | reader, figure |
| Kernel trick named | kept | after the polynomial kernel |
| Polynomial kernel, shared words 9, \(O(n)\), big-O | kept | The same number, twice |
| Expansion proof, \((n+1)^k\), seed-0 check | moved | fold |
| Gaussian series embedding, \(e^{xx'}\), partial sums | moved | fold |
| Gaussian kernel, RBF, \(2\sigma\) convention, \(a \triangle b\), \(\sigma\) table | kept | reader on the path, table in the fold |
| Many-variable Gaussian coordinates, any polynomial predictor | moved | fold |
| VC dimension infinite and no contradiction | moved | fold |
| Kernels as prior knowledge, three subject lines | kept | A kernel is a bet. The figure and its “can’t see” argument are dropped: degree 2 ties on the same pair, so they proved nothing |
| Ellipse | kept | end of that section |
| Signature strings, substring class, norm bound, kernel, program | moved | fold (retold with phishing links) |
| Positive semidefinite, max and product, figure, theorem | kept | Can you make up your own kernel (guess, reader) |
| Proof of the characterization, completion, reproducing property program | moved | fold, in steps |
| Degree-2 spot check | moved | own fold |
| SGD-SoftSVM, KernelSGD-SoftSVM, lemma, proof, \(\lambda/2\), exact-fraction run | moved | fold; the run is now on A to D. The 300-step remark is dropped with the old line run |
| Cost list, lazy average, 2 GB cache | moved | same fold |
| Build it yourself, five tasks | moved | fold, now with answers |
| Margin bound, AM-GM, \(\lambda\), \(\rho\), \(B\) through the kernel, certificate, VC contrast, caveat | kept | main path (result), fold (derivation) |
| Worked numbers at \(m = 16{,}000\) | moved | they give the lab away; the path uses \(m = 10{,}000\) (0.253), the fold after the lab has 16,000 |
| \(c_k\), \(B_k\), labels for degrees 2 to 4 | moved | fold after the lab |
| Lab act 1 (line and kernels) | moved, split | line lab on the path; seven kernels after the ending |
| Line lab: positive side, threshold, height | kept | line lab |
| Pin and compare (act 1) | dropped | one control per lab |
| Lab act 2 | kept | Fix the bug; messages corrected |
| “What people get wrong”, four items | kept | Questions you might still have |
| Recap, seven items | kept (five) | recap; boosting contrast moved to the questions; SGD is in its fold |
| Cliffhanger | kept | Recap and the next bug |
| Concept check 1 to 3 | kept | with answers folded |
| Problems 1 to 3 | kept | with hints and solutions folded |

## Formulas without a reader, and why

- Lines inside a proof that has steps with a “Why:” each.
- \(\psi(x)_n\), \(K(x,x') = \langle\psi(x),\psi(x')\rangle\): one definition with its words around it.
- The soft-SVM objective with \(\lambda/2\) in the SGD fold: the same as lesson 15b's.

## Fun check, screen by screen

| Screen | Worth reading because | The reader feels |
|---|---|---|
| Phishing, four messages | It looks easy and resists | “let me try” |
| Column sums | Two different pairs, one list | caught out, pleased |
| 167 TB, cake never baked | An impossible promise | curious |
| Night mail lab | No cut works, then the points fly up | delight |
| Pairs by hand | You write a working filter yourself | competent |
| 36 twice | Nine products against one squaring | the high point |
| Nine tiles | The magic has a floor plan | “oh, that’s why” |
| Talk | The two ideas quarrel | a smile |
| Two weight vectors, three moves | Same answers, one shorter | relief |
| \(\boldsymbol\alpha\) rewrite | The coordinates vanish | anticipation |
| A to D | The filter that couldn't, can | victory |
| A kernel is a bet | A belief that may or may not pay | suspicion |
| What it costs | A price tag you can compute before training | grounded |
| Lab | Shopping for a kernel, and the favorite loses | surprised |
| Folders | A survey nobody expected | “one more” |
