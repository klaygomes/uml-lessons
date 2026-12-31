# One story, many authors

For authors retelling lessons 2 to 31. `docs/style.md` says how to sound, lesson 1 is the model. This file keeps the lessons one story.

**Read:** sections 1 and 4, then your own rows in 2, 3, 5 and 6, plus the row before and after yours in section 2.

**Scenes may change. These may not:** your lesson's bug, fix, lab, numbers and math.

## 1. The world and its people

You (the reader) build the learner behind a company's mail filter. Every lesson starts when something goes wrong and ends when you fix it.

| Who | Wants | Talks like | Where |
|---|---|---|---|
| The users | their mail where it belongs | short complaints, about one real message | all |
| The manager (she) | a promise in writing, fewer paid labels | one number and one deadline: "95%. By Friday." | all |
| The spammers | to get through | never speak: they change their mail | all, live from 21a |
| Your teammate (she, no name) | to ship the clever thing today | "I've got a pull request." | 4 to 11, 23, 31 |
| The reviewer (no name) | proof before merge | "Certified how?" | 6a to 7b |
| Operations | jobs that finish on time | budgets in hours and steps | 9a, 12 to 16 |
| Theo, platform (he) | one grand shortcut | confident: "No bias at all!" | end of 4, 5 |
| The auditor (she) | to sign only what she can check | calm, exact questions: "Certified on which mail?" | 13b, 14b, 17b, 18, 28 to 30 |
| Ines (she) | to model how mail gets written | "Stop drawing boundaries." | end of 23b, 24a, 24b |
| Ana | is a user who gets mail | does not need lines | 15b, 17a |
| The rat | to be careful | dry, few words | guest, see section 4 |
| The pigeon | to believe every coincidence | cheerful, certain | guest, see section 4 |

Other teams (facilities, help desk, data, product, research, compliance) bring one problem each and leave. Don't name new people. The romanesco, broccoli and cauliflower are not part of the plot.

### The filter grows up

| Lessons | The filter | New in the mail room |
|---|---|---|
| 1 to 3 | a memorizer, then one-feature rules (4, then 10), then 30 features | labels conflict |
| 4 to 8 | dashboards of rules, a spam score, decision lists | free but careless junk clicks (6b), compute costs (8) |
| 9 to 11 | weighs word counts, then boosted stumps | labels move to ±1 (9a, 10, 12 to 17) |
| 12 to 16 | convex, steady, fast, wide margins, kernels | 50,000 words, retraining every night, an auditor |
| 17 to 20 | folders, ranking, trees, neighbours, a network | more than yes or no; labels back to 0/1 where the lesson has them |
| 21 to 25 | live adversary, no labels, compression, generative model, few features | the i.i.d. assumption goes, then the labels go |
| 26 to 31 | certificates and proofs, 300 folders, a weighted mix | the filter has to justify itself |

**Scale.** A lesson opens in production and then shrinks: "let's make it small enough to count". Small worlds with 2 or 5 features are models, not a downgrade. Hand labels are paid and scarce; "report junk" clicks are plentiful and sometimes wrong. Say which one your lesson uses.

### Words that make promises

A scene may only ask for what the theorem gives.

| The result says | The scene may not say |
|---|---|
| with probability at least 1 − δ | "guaranteed", "never" |
| in expectation, on average | "tonight's filter will" |
| about the training messages (empirical risk, optimization certificate) | "on next month's mail" |
| within ε of the best in the class | "within ε of perfect" |
| a sufficient number of labels | "you need" |
| there is a world where this learner fails | "it fails on our mail" |

## 2. The chain

Each row's last cell is the next row's opening. Tell it as a scene, not a summary. **\*** marks a joint that the current text gets wrong: write it as shown here.

| # | Opens with | Question that itches | Count by hand | Aha | Lab win | Leaves you with |
|---|---|---|---|---|---|---|
| 1 | 100% report, inbox full of junk | why a coin on new mail? | 16 messages, 8 labels | no bias, nothing to go on | beat the spammers with 12 labels | 30 features, a few hundred labels |
| 2 | manager: 30 features, paid labels | how sure is a perfect score? | one bad rule surviving m labels | labels pay for the log of the class size | pick class and m within 300 | a newsletter labelled junk and keep |
| 3 | two readers, one newsletter, two labels | what can you promise when no rule is perfect? | message 0110, both answers | aim at the best in the class, not zero | within 0.05 of the class's best, cheaply | Monday: the dashboard's best row disappoints |
| 4 | 18% on the dashboard, worse in production | why does the winner flatter? | two coin-like rules, two labels, keep the lower score | one row is honest, the picked row is lucky | size the weekly batch for every row | **\*** Theo: "why choose a class at all?" |
| 5 | Theo ships a "universal filter" | can one learner win everywhere? | duel: 4 messages, 2 labels | for every learner some task beats it | pick the right rung of the ladder | a threshold has infinitely many rules, yet learns |
| 6a | spam score: draw one line | why does an infinite class learn? | scores 0.3 and 0.7: 3 labellings, not 4 | count what a class can do on messages | certify the interval filter, 160 labels | five million careless clicks, no certificate |
| 6b | a junk button, 5 million clicks | do noisy labels still get a certificate? | 3 scores, intervals make 7 of 8 | past the VC dimension, growth turns polynomial | certify from clicks | teammate: lists of any length |
| 7a | pull request: no length cap | can you learn what has no VC dimension? | two sizes share δ | pay more only for the longer rule you use | weights first, ≤ 0.20 certified | a two-test list fails its certificate |
| 7b | two tests priced like a septillion lists | can a rule pay for what it says? | write two rules in bits | a fixed description language is a prior | cheapest plan that clears 0.20 | the training job never finishes |
| 8 | the job on hundreds of features hangs | learnable, but in what time? | cross out literals on 3 messages | a bigger class can be faster to search | representation inside both budgets | **\*** facilities: the lunch invite is junked. Who can weigh all words, fast? |
| 9a | "free lunch" in junk | how to learn a weighted vote of words? | 8 messages, two words, a few updates | each mistake turns the line toward a good one | certify the most updates for any order | product wants a score, not yes or no |
| 9b | 3 "free" shows 60, but users junk 70 in 100 | can you prove no line is better? | a line through 2 or 3 points | a zero gradient certifies (on these messages) | find and certify the line | teammate: let weak rules vote |
| 10a | best single rule: 63% right | can weak become strong? | 10 messages, 3 rounds | reweight toward the mistakes | choose the rounds for the night job | legal asks: 0.9% on which mail? |
| 10b | a number for the contract | what holds on fresh mail? | a vote of 2 or 3 stumps | more rounds, bigger class, looser promise | certify ≤ 0.20 by choosing T | how were all the knobs chosen? |
| 11 | test winner 0.165, true 0.208 | how to choose without fooling yourself? | several equal rules, one small test set | choosing on data uses it up | tinker, get fooled, then seal a pile and certify ≤ 0.30 | one filter's training error won't drop |
| 12a | exhaustive search quotes 5×10²⁹ years | which losses can we walk down? | 0-1 loss in one weight; a chord on a curve | in a bowl, local is global | certificate in 300 steps | "certified on which mail?" |
| 12b | operations returns the certificate | is convex enough to learn? | one-dimensional counterexample | bounds too; the hinge sits above mistakes | certify hinge ≤ 0.36 with 3,000 | one corrected label, very different weights |
| 13a | weight on "free" jumps night to night | can a learner sit still? | five twin words, a few nights | a penalty steadies, steady means no overfit on average | gap ≤ 0.03, error ≤ 0.34, on average | auditor: nights from a simulator |
| 13b | "a fact about the simulator" | stable for every distribution? | one weight, one swapped message | curvature limits how far one message can push | pick λ, certify expected error | solver takes 6 hours, filter a day late |
| 14a | yesterday's filter, today's junk | learn from one message at a time? | six message kinds, two steps | noisy steps are right on average | meet the target in the retrain window | auditor wants the other objective |
| 14b | she signed a different filter | fast and close on a fixed objective? | one step with step size 1/(λt) | curvature buys a faster rate | within tolerance of the minimum | a filter one word from flipping |
| 15a | one extra "free", lunch is junk | which of many separators? | 8 messages, distance to a line | the widest street | every training message more than one word away | the nightly job returns nothing |
| 15b | "no feasible point" | margins when mail conflicts? | two new messages, I and J | pay for violations; only some messages hold the line | a promise before training, 50,000 words | junk hides in word pairs |
| 16 | phishing: "winner" with "claim" | billions of features, unwritten? | 4 messages; points −10 to 10 | you only need inner products | pick kernel and labels | users want folders |
| 17a | work mail vanishes between four filters | why do good filters make a bad sorter? | three discs in a row | one score per folder, trained together | file fresh mail at certified low cost | a 98% "important?" filter |
| 17b | 98% right, says no to everything | how to grade an order? | one morning of three messages | train the measure the reader sees | certify precision at 5 | compliance: explain every decision |
| 18 | nobody can explain one junked message | can a readable rule be certified? | lesson 1's four bits, one split | a tree pays for its leaves | 8 leaves, certificate ≤ 0.25 | new mail matches no rule |
| 19 | parcel notices and invoices slip by | just copy the neighbour? | two dots, 0.071 apart | works when close means alike; dimensions hurt | certify invoices ≤ 0.40 | who invented those scores? |
| 20 | junk fills a triangle no score names | can the filter build features? | three lines, one point | layers make features, training is the hard part | certified ≤ 10% | spammers adapt after every decision |
| 21a | mail arrives one by one, adaptively | how few mistakes against an adversary? | 4 rules: keep the survivors, let them vote | the adversary's best plan is a tree | stay within each mistake budget | two labels, the vote is empty |
| 21b | the newsletter empties the vote | nearly as good as the best rule? | 2 experts, the flipping adversary | a private coin takes away the flipper’s aim | keep regret under budget | the labelling team quits |
| 22 | no labels; three engineers, three groupings | what is a good group? | 12 points in two rows | no clustering is right for every purpose | four unit-free tight groups, with a log | 50,000 counts per message |
| 23a | everything is slow | squeeze without losing distances? | 6 messages, 3 words | random directions keep distances, with high probability | fewest numbers for the promise | desk needs the words back |
| 23b | disputed message, only squeezed numbers | undo the unundoable? | 6 words from 3 numbers, one nonzero | sparsity makes it unique | exact words, certified, by linear program | Ines: model how mail is written |
| 24a | "0% junk" for obvious junk | why is counting so sure of nonsense? | 7 words, 8 messages | pseudo-counts: never say never | certify word frequencies | a million unlabelled messages |
| 24b | the loop's fit gets worse each round | how to guess hidden kinds safely? | a few lengths, soft against hard | soft assignments never lower the likelihood | never worse, and settled | 20,000 words, mostly noise |
| 25 | 40,001 parameters for one filter | which features stay, which get built? | a useless-looking score that is vital | alone useless is not useless | ≤ 0.19 certified with at most 5 features | researcher: you pay for richness the data never shows |
| 26 | operations: one promise for any weights; VC says 37.1 | measure richness on the data itself? | random signs on 2 or 3 messages | how well can the class fit noise | a class with certificate ≤ 0.15 | **\*** a score filter with infinitely many settings. Can a handful stand in? |
| 27 | board wants the certificate for two real features | how many representatives are enough? | a grid on a square | cover coarse, then fine | certify gap ≤ 0.25 | audit: prove the theorem from 6a |
| 28 | audit date; budgets look arbitrary | why can't fewer labels work? | one message, junk 55% or 45% | two worlds too alike to tell apart | budgets the proofs can stand behind | 300 folders, VC undefined |
| 29 | launch review: how many labels? | what replaces shattering with k labels? | two choices per message on 2 messages | with many labels, which ERM matters | hit ε, δ with 120 labels | four messages rebuild the box |
| 30 | auditor: "I only needed four" | does that certify it? | 8 examples, rebuild the box | what rebuilds the rule pays the price; the rest examine it | certificate for 3 scores, ≤ 12,000 | **\*** team: ship a weighted mix of thresholds by trust |
| 31 | a committee no certificate fits | a promise for a mix? | 5 thresholds, a flat prior | pay for how far belief moved from trust | write the prior first, clear the review | the end: rat and pigeon look back |

## 3. Who talks, and the other moments

Every talk is between two true positions. Names in italics are ideas with a voice. Moments: **G** guess, **P** pencil, **T** think, **Q** questions, **C** code worth running. Formula readers go on display formulas as `style.md` says. Put your talk where the two ideas collide, not always in the same place.

| # | Talk | Moments |
|---|---|---|
| 1 | Rat, Pigeon (bias, open mind) | G G P |
| 2 | *Confidence*, *Accuracy* (δ and ε are priced differently) | P G C |
| 3 | *Best in Class*, *Bayes* (what zero means) | G Q P |
| 4 | *One Row*, *Top Row* (unbiased, lucky) | G C |
| 5 | Theo, you (no bias, a bet) | G P |
| 6a | *Count*, *Shattering* (size is not richness) | P G |
| 6b | Reviewer, teammate (proven labels, needed labels) | Q P |
| 7a | *Approximation*, *Estimation* | G T |
| 7b | Teammate, reviewer (short is true, short in which language?) | P Q |
| 8 | *Samples*, *Seconds* | G P C |
| 9a | Perceptron, linear program | P T |
| 9b | *Zero Gradient*, *Perfect Fit* | G P |
| 10a | *Weak*, *Strong* | P G |
| 10b | *Empirical Risk*, *True Risk* | T Q |
| 11 | *Validation*, *Test* | G C |
| 12a | *Convex*, *Smooth* (not the same thing) | P G |
| 12b | *Hinge*, *Zero-One* | G P |
| 13a | *Stable*, *Accurate* (the constant rule is very stable) | G T |
| 13b | *Fit*, *Stability* | P Q |
| 14a | Gradient descent, SGD | G C |
| 14b | Auditor, you (distance to minimum, risk on fresh mail) | Q P |
| 15a | *Margin*, *Accuracy* | P G |
| 15b | *Margin*, *Dimension* | T P |
| 16 | *Feature Map*, *Kernel* | P G Q |
| 17a | the four yes/no filters argue | G P |
| 17b | *Accuracy*, *Precision at 5* | G P |
| 18 | *Purity*, *Description Length* (split more, pay more) | P G |
| 19 | *One Neighbour*, *Many Neighbours* (bias, variance) | G T |
| 20 | *Expressiveness*, *Training* | P Q |
| 21a | Adversary, Halving | G P |
| 21b | *Deterministic*, *Random* | G Q |
| 22 | *Single Linkage*, *k-means* | P T G |
| 23a | PCA, random projection | G P |
| 23b | *Impossible for all*, *Possible for sparse* | P Q |
| 24a | Ines, *Halfspace* (generative, discriminative) | G P |
| 24b | *Hard Assignment*, *Soft Assignment* | G C |
| 25 | *ℓ1*, *ℓ2* | P G |
| 26 | *Rademacher*, *VC* (this data, any data) | G P |
| 27 | *Single Cover*, *Chaining* | P T |
| 28 | Auditor, you (ceiling, floor) | P Q |
| 29 | *Good ERM*, *Bad ERM* | G P |
| 30 | Auditor, you ("leftovers are a test set", "who chose the four?") | T P |
| 31 | *Prior*, *Posterior* | G Q |

## 4. Running jokes: who owns what

**Used up by lesson 1:** the bait and the crumb, the pigeon's hopper ritual and its lunch, the napkin, "there's your coin", the hypothesis "proud of its record", impostors lined up as suspects, the manager "looking pleased, which is never good", the rule that's "a doorstop", "write a rule for sarcasm", "probably" as a promise. Don't retell Skinner or bait shyness.

| Prop | Owner | May return |
|---|---|---|
| Impostors | 1 | 2 only (lesson 1 hands them over). After that, "bad hypothesis" |
| Pigeon | 1 | 4 (believes the lucky row), 11 (believes the test set), 31 (farewell). One short line each |
| Rat | 1 | 5 (misses the truth), 19 (judges by likeness), 31 (farewell) |
| The newsletter 0110 | 3 | 6a in passing, 21a/21b (the fight comes back) |
| The Monday dashboard | 4 | 11 |
| Theo's universal filter | 5 | 8, one line |
| Septillion lists | 7b | 8 |
| The free lunch invitation | 9a | 15a, 15b. Nobody else serves lunch |
| Years-long job | 12a | 14a, as a memory |
| The simulator's coins | 13a | 13b |
| Six-hour solver | 14a | 14b |
| Farewell cake | 15b | no |
| The auditor's signature | 13b | 14b, 28, 30 |
| Watchlist | 23b | no |

The pigeon and rat get no other appearances. A lesson that already mentions them elsewhere turns it into a plain link back ("lesson 1's memorizer"). New jokes come from your own lesson's subject, once.

## 5. The hard lessons

The owner finds some lessons very hard. ●●● = rebuild the path, ●● = slow one stretch down, ● = mostly retelling. Everything listed under "folds" stays complete.

| # | | Why | Main path | Folds |
|---|---|---|---|---|
| 2 | ●● | the whole notation arrives at once | framework, ERM, one bad hypothesis, then all | notation table, full corollary proof |
| 3 | ●● | many definitions in a row | noise, Bayes, agnostic promise | general losses, the Bayes proof |
| 4 | ●● | Hoeffding lands cold | winner's curse, coins straying from half, one row to all rows | Hoeffding's proof, infinite classes by discretizing |
| 5 | ●●● | nested averages, "for every learner there exists" | the duel, twins, the tradeoff | averaging proof, Markov step, infinite domain |
| 6a | ●● | shattering's quantifiers | thresholds, intervals, one set shattered and one not | rectangles, finite classes, easy arrows |
| 6b | ●●● | Sauer plus ghost sample plus signs | growth function counted, Sauer's table, the certificate | both proofs |
| 7a | ●●● | per-hypothesis sample size, weights, SRM | thirty labels, six sizes, sharing δ | countable-union theorem |
| 7b | ●● | three notions of learnability at the end | bits, Kraft on a tree, MDL | consistency and the comparison |
| 8 | ●●● | complexity theory and many algorithms | two prices, conjunctions, the representation trick | formal definition, rectangles, hardness reductions |
| 9a | ●● | linear program, Perceptron, VC at once | Perceptron and its bound | linear program, VC proof |
| 9b | ● | matrices | line by hand, certificate, logistic | singular case, polynomials |
| 10a | ●● | weights, errors and normalizers together | three rounds by hand | exponential bound, fast stump search |
| 10b | ● | VC bound of votes | the dial T | the class-size lemma |
| 11 | ● | many procedures | holdout and validation | SRM, k-fold, the what-to-try list |
| 12a | ●●● | many definitions and lemmas (17 statements) | bowl, tangent, walk, certificate | Lipschitz and smooth calculus, lemmas |
| 12b | ●● | counterexample with tiny parameters | why bounds, surrogate, error decomposition | counterexample algebra, smooth case |
| 13a | ●● | expectation identity with a swapped example | wobble, penalty, swap idea | identity's proof, ridge algebra |
| 13b | ●●● | long inequality chains | curvature picture, rate, λ tradeoff | Lipschitz and smooth proofs |
| 14a | ●●● | subgradients, then stochastic, then risk | walk, one message per step, the guarantee | telescoping lemma, subgradient facts |
| 14b | ●● | a list of variants | strongly convex SGD for the auditor | projection, step sizes, averaging, smooth |
| 15a | ● | geometry then an optimization | distance, margin, safety | margin sample bound, no-bias case |
| 15b | ●●● | slack, ramp, duality, SGD | slack, support vectors, the promise | ramp loss, duality, SGD proof |
| 16 | ●●● | feature map, representer, kernels, Mercer | line to parabola, the trick, one kernel | representer proof, which functions are kernels, Gaussian map |
| 17a | ●●● | longest so far; structured output | one-vs-all fails, per-folder scores, costs | hinge analysis, sequences, build-it |
| 17b | ●●● | permutations and several measures | order, pairs, precision at 5 | NDCG, assignment program, proofs |
| 18 | ●● | many gain measures | read a tree, grow by one split, pay for leaves | pruning details, forests, thresholds |
| 19 | ●●● | a three-step geometric proof | copy the neighbour, curse of dimensionality | the three steps, k-NN bound |
| 20 | ●●● | five topics in one | hand-built triangle, layers, SGD with one backward step | VC, sign-network bits, hardness, lower bounds, full backpropagation |
| 21a | ●●● | Littlestone trees | Halving, adversary tree, one worked tree | optimal algorithm proof, VC comparison |
| 21b | ●●● | regret, then convex, then Perceptron | flipper, coin, weighted majority | potential proof, online convex, Perceptron |
| 22 | ●● | a tour of many methods | linkage, k-means, no free answer | spectral, information bottleneck |
| 23a | ●● | eigenvectors and concentration | squeeze, PCA picture, random distances | PCA proof, JL proof |
| 23b | ●●● | restricted isometry | smear, sparsity, linear program | isometry proofs, random matrices |
| 24a | ●●● | 40 formulas, several viewpoints | counts, zero veto, pseudo-counts, naive Bayes | densities, ERM view, Bayesian road, generalization |
| 24b | ●●● | Gaussians plus latent variables plus a free energy | two loops side by side, why soft is safe | the F and G proofs, discriminant analysis |
| 25 | ●●● | about ten methods (16,000 words) | correlation trap, greedy, ℓ1 | OMP, backward, normalization, learned features, guarantee |
| 26 | ●●● | 16 statements, supremum of an average | random signs, data certificate, linear class | McDiarmid, contraction, calculus, ℓ1 |
| 27 | ●●● | chaining | grid, one cover, idea of two scales | chaining sum and integral |
| 28 | ●●● | four proofs in a row | the two worlds, why clean is cheaper | noisy ceiling, d coins, ε-nets |
| 29 | ●●● | new dimension, counting lemma | two choices per message, good and bad ERM | Natarajan's lemma, calculating the dimension |
| 30 | ●● | Bernstein, then a union over index lists | rebuild the box, exam on the rest | Bernstein, halfspaces, polynomials |
| 31 | ●●● | randomized output and KL | five thresholds, trust, the price of moving | KL facts, the four-step proof |

For every ●●● lesson: say at the top of the hard stretch that it's hard, and what can be skipped the first time.

## 6. Titles

The lesson name stays for search; the line after it is the human title.

| # | Lesson name | Human title |
|---|---|---|
| 1 | Learning needs a bias | (keep) |
| 2 | A gentle start | How sure is a perfect score? |
| 3 | A formal learning model | When nobody agrees |
| 4 | Uniform convergence | The lucky row |
| 5 | No free lunch | Theo's filter that believes everything |
| 6a | The VC dimension | Infinitely many rules, and it still learns |
| 6b | The growth function | Five million careless clicks |
| 7a | Nonuniform learnability | Longer rules pay more |
| 7b | Description length and Occam's razor | Pay for what you say |
| 8 | The runtime of learning | The job that never finishes |
| 9a | Halfspaces and the Perceptron | Every word gets a vote |
| 9b | Linear and logistic regression | How junky is it? |
| 10a | AdaBoost | A crowd of bad rules |
| 10b | Boosting and fresh mail | Put it in writing |
| 11 | Model selection | Stop peeking |
| 12a | Convexity | Find the bottom, and prove it |
| 12b | Convex learnability and surrogates | Count one thing, minimize another |
| 13a | Regularization and stability | Sit still |
| 13b | Strong convexity and the fitting-stability tradeoff | No simulator required |
| 14a | From gradient descent to SGD | One message at a time |
| 14b | SGD variants and faster rates | The filter the auditor signed |
| 15a | Hard-SVM and the margin | Give the lunch some room |
| 15b | Soft-SVM and support vectors | Some mail won't fit |
| 16 | Kernel methods | A billion features you never write down |
| 17a | Multiclass and structured prediction | Four filters walk into a folder |
| 17b | Ranking | 98% right and useless |
| 18 | Decision trees | Explain yourself |
| 19 | Nearest neighbour | Ask the mail next door |
| 20 | Neural networks | Let it find its own clues |
| 21a | Online mistake bounds | The spammers are watching |
| 21b | Online regret | Nobody is perfect, keep up anyway |
| 22 | Clustering | The labellers quit |
| 23a | PCA and random projections | Squeeze the mail |
| 23b | Compressed sensing | Unsqueeze it |
| 24a | Generative models and maximum likelihood | Never say never |
| 24b | Discriminant analysis and EM | Guess softly |
| 25 | Feature selection and generation | What to keep, what to build |
| 26 | Rademacher complexity | Can your class fit noise? |
| 27 | Covering numbers | A few rules stand in for all |
| 28 | Proving the fundamental theorem | The promise from lesson 6a, kept |
| 29 | Multiclass learnability | Three hundred folders |
| 30 | Compression bounds | Four messages are enough to rebuild it |
| 31 | PAC-Bayes | Trust, then verify |
