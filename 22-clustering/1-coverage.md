# Coverage of lesson 22, retold 2026-12-31

## Where a first reader got lost in the old text

| Lost at | What was done |
|---|---|
| Opening: four long paragraphs and a table before anything happens, and a paragraph announcing what the lesson will do | Short scene, the twelve dots drawn as text, a guess, then the engineers |
| Distance function, partition, soft clustering, dendrogram, each with a symbol-by-symbol list | Two short definitions with one plain sentence each; symbols carried by tips |
| Linkage: three formulas plus four bullets plus a program | One formula reader |
| Kruskal proof between the dendrogram and the next idea | Statement and its use stay; proof, pseudocode, cost and build-it are folded |
| Five cost functions in a row (k-means, medoids, median, center-based, SOD) | Only k-means on the main path; the rest in one fold |
| The k-means lemma: heavy superscripts, proof in two dense paragraphs | Plain claim, formula reader on iteration 2 of the run, two-sentence trick, proof folded as steps |
| Spectral clustering and the information bottleneck in the middle of the story (two proofs, a matrix, a new measure) | Moved after the ending, into three folds |
| Lab: five methods, five sliders, pin, k-means and spectral before spectral was explained | Act 1 has the three linkages and k; act 2 dropped spectral |
| Impossibility theorem: three abstract definitions, then a proof | Each property has a plain headline, a guess, a three-sentence trick; the proof is folded |

## Every item of the old text

| Old item | Status | Where now |
|---|---|---|
| Labelling team quits; kinds named; desks | kept | The labellers quit |
| “This lesson is about” overview paragraph | dropped | the story does it |
| Twelve messages, two scores in tenths, table | kept | text picture instead of table |
| Three engineers: rows, halves, eight against four | kept | The labellers quit; third explained under linkage |
| Similarity not transitive, sharing a group is; the chain argument | kept | same section |
| No ground truth even knowing the distribution; unsupervised | kept | same section; old speech and painting examples replaced by mail |
| Distance function, triangle inequality, straight-line distance | kept | Glue the closest ones (triangle inequality in a fold, restated in problem 2) |
| Similarity function, k as input | moved | fold under linkage; similarity restated in the spectral fold |
| Clustering as partition | kept | Give every grouping a price |
| `is_partition` program | dropped | it checked a definition nothing else runs |
| Soft clustering, dendrogram definitions | kept | fold under linkage; dendrogram also named where it is drawn |
| Agglomerative; three linkage distances; example 0 and 6, 8 | kept | Glue the closest ones (word “agglomerative” dropped: not used again) |
| Five-point dendrogram, table of heights, figure | kept | same |
| Three stopping rules with examples | kept | same |
| Single linkage = Kruskal, proof, MST fact, deleting k − 1 edges, chains | kept | statement on main path, proof folded |
| Pseudocode, complexity, Prim, build-it with three tasks | kept | folded; a solution fold added |
| k-means cost, X′, reading, 17.5 / 35 / 20, program | kept | Give every grouping a price (program is the reader’s code) |
| Compression reading of the k-means cost | kept | Give every grouping a price |
| k-medoids, k-median, center-based, SOD, program | moved | fold; fire stations replaced by coffee machines |
| NP-hardness statements | kept | main path and fold |
| Mean minimizes spread: numbers, proposition, proof, program | kept | proof folded as steps; program is the reader’s code |
| Lloyd’s algorithm, 1957, tie rule, empty cluster, pseudocode | kept | rules on main path, pseudocode folded |
| Worked run table, zigzag, second start at 35, program printing the zigzag | kept / dropped | table and figure kept; the long program dropped (the figure shows the numbers, the build-it asserts them) |
| Tie at iteration 3 gives 23 | kept | pencil. Old “1.5 from both centers” was false; now “as far from one as from the other” |
| Lemma, both inequalities, proof | kept | reader and folded steps |
| Termination, fixed point, rectangle w, h; restarts | kept | main path; 1,000 sampled runs replaced by the exact 132 starting pairs |
| Cost O(mkn) etc.; build-it | kept | folded; solution fold added |
| Spectral: similarity graph, weight formula, cut, mincut, straggler, RatioCut, 63 splits, hardness | kept | fold one |
| Degree, Laplacian, identity and proof, nonnegative eigenvalues, L1 = 0, RatioCut as trace and proof, relaxation, algorithm, separate pieces, power iteration, cost | kept | fold two. The small trace program was dropped: the numbers are in the reader’s cost program and concept check |
| Information bottleneck: bag of words, mutual information, objective, four clusterings, β thresholds, sufficient statistic, EM | kept | fold three |
| Three properties, theorem, proof in five steps, figure, demo with single linkage | kept | statement and trick on main path, proof and demo folded |
| Every pair is possible; k-richness; refinement consistency; center-based fails consistency, SOD satisfies | kept | “three or more messages” added, which the pair claim needs |
| No-Free-Lunch link | kept | end of that section |
| Manager’s three lines, two labs, why the fix works | kept | Fix the bug |
| Four misconceptions | kept | What people get wrong (locks kept) |
| Recap of six points | kept, shorter | four points; spectral and bottleneck recap lines dropped with their move to folds |
| Next bug: 50,000 counts | kept | Recap and the next bug |
| Concept check 1 to 3 | kept | with folded answers |
| Problems 1 to 3 | kept | with folded hints and solutions |
| Lab: k-means and spectral in act 1, pin, cost readout, jump link; spectral in act 2 | dropped | one question, one main control; spectral is optional reading now |

## Formulas without a reader

Short definitions with at most three pieces, identities inside proofs (steps carry them), the SOD cost (in a fold, with its program beside it), the lemma’s summed inequality inside its proof.

## Fun check

| Screen | What makes it worth reading, what the reader feels |
|---|---|
| Opening | Twelve dots, pick your split before the engineers do. Curious |
| Chain argument | Why both cannot be right. “Oh” |
| Linkage by hand | Five points, glue them yourself. In control |
| Pencil | Single and max disagree on five numbers. Surprised |
| Kruskal | An old friend in disguise. Pleased |
| Lab 1 | A bet on the biggest group, then 77. Caught out, then playing |
| Price tags | You invent the score, and the halves win. A side taken |
| Mean | Six messages, six equal surcharges. Neat |
| Two steps | The zigzag, then a start that never learns about 20. Suspicious |
| Talk | Chain against price tag. Amused, sees both |
| Three requests | A guess with an answer nobody likes. Hooked |
| Act 2 | The sensible fixed start fails on two messages. Detective work |
| Win, recap, next bug | A certificate, then 50,000 dimensions. One more |
| Folds | A straggler that mincut picks; bits kept and paid. Optional treats |

## Second round (after the mathematician and the newcomer)

- Definitions now arrive where first used: distance function at linkage, clustering at the k-means cost; similarity, triangle inequality, soft clustering and k as input are in a fold.
- Single linkage as Kruskal (statement and proof) is folded; the main path says it takes short steps first.
- The general k-means cost (centers anywhere) is stated after the mean is proved best. The compression reading is back.
- The impossibility figure is on the main path, with the sentence that the zoom is also a consistent change of the first distances.
- Act 2 judges total cost against a ceiling; average linkage and k-means are both candidates.
- The rows-moved-apart example of consistency and concept check 1’s question about the proof line are back.
