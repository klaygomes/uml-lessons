# Coverage of the rewrite, lesson 1

Two layers: the main path (about 4,300 words, the extras after the cliffhanger included) is complete as a story; folds (about 3,600 words) hold proofs, readings, code, surveys and every answer. "Fold" below means a `::: fold` in the section named.

## Where a first-time reader gets lost, and what changed

| Place | What goes wrong | What I did |
|---|---|---|
| Two risks | Two scores, two symbols and "consistent" in one paragraph | Counts first (0 of 8, 4 of 16), then the names |
| Funnel figure | Two ideas at once; showed the bias before it was defined; log widths and a middle column to decode | Split: `funnel` (halving only, linear bars) and a new `bias` figure (three examples throw out three hypotheses, each with its reason) |
| The formal section | A third of the lesson, one wall of notation before the payoff | Removed as a section: scores in A world small enough, Proposition 1 in How many explanations fit?, Proposition 2 in its own short section; readings and proofs folded |
| Empirical risk formula | Set-builder, bars and `[m]` with nothing counted first | Three examples counted by hand, then the formula |
| Proposition 1 | General statement and a flip map cold | Point in one sentence, a two-unseen-messages table, then the proof in five steps with reasons |
| Flip figure | 96 squares, faint and solid, to decode | One pair of survivors on the eight unseen messages, in words |
| Proposition 2 | Hardest stretch, unannounced; independence bookkeeping | Says it is hard and what to skip; one impostor, then three on one message (7/8); six steps; bookkeeping stays in the fold with a one-line reason outside |
| 55 hypotheses | Two kinds of impostor argued in one paragraph | What a pair is, on one message; a four-row table (wrong 2 of 4 against 1 of 4); a table counting 9, 9 and 36 |
| `2^(2^d)` | Double exponent first | 65,536 at d = 4 first |
| Messages figure | Row and column headers, marks and words, five-item key | Words only, three-item key |
| Taxonomy figure | Ten boxes of small text repeating the prose | Names only, four questions in words |
| Lab, act 1 | Slider, sieve, grids, scale, readouts and buttons before the first touch | Only the question at first; then slider, picture and result; buttons, key and code after the first slider move; the risk scale only when a run is pinned |
| Lab, act 1, impostors | The impostors the text asked you to watch were gone at once | A chosen first draw: two impostors alive at m = 4, the learner returns one; the slider drops to 4 after the guess |
| Lab, act 2 | Bet about controls nobody had seen; the lab's chance disagreed with the text | The bet is self-contained; `guarantee()` is the union bound, shown as "at most" |
| Pairs triangle on a phone | Caption cut off; key about numbers it doesn't show | Two-line caption; that key entry hidden |

## Final order

Opening to Fix the bug as before, then Lost?, Recap, The next bug. After it, under "Still not tired?": concept check, code and build-it, what people get wrong, and three off-duty folds (why learn, kinds of learning with the taxonomy figure, where the theory sits). Points 54-58, 63, 65-69 and 71 below now live there. Proposition 2's statement and "may we multiply?" open its proof fold; the true-risk formula is in the formulas fold; the line-up table of impostors became two sentences; "Stop for a second" became a guess.

## Point by point

| # | Point | Status | Where |
|---|---|---|---|
| 1-4 | Mail room, version one, 100% against a coin, the opening question | kept | The filter that aced everything it had seen |
| 5-10 | Bait shyness, generalization, memorization, inductive reasoning, Skinner's pigeons, "generalized too, but from a coincidence", the question | kept | A rat, a pigeon, and a feeder |
| 11-15 | Features, domain and label sets, truth, example, training sequence, table, hypothesis, learner, memorizer | kept | A world small enough to hold in your hand |
| 16-17 | 4 of 8 unseen wrong; messages figure | moved | pencil and figure, same section |
| 18-19 | Empirical and true risk, uniform assumption, 0 and 0.25, consistent | kept | A world small enough |
| 20-23 | 65,536, halving, 256, 128/128, funnel | kept | How many explanations fit? |
| 24 | Lab intro, impostor | kept | How many explanations fit? |
| 25-31 | Garcia and Koelling, flaw or not, inductive bias, hypothesis class, memorizer as pigeon, price of a bias, No-Free-Lunch | kept | What the rat knows (talk) |
| 32-33 | H_1, h_j(x) = x_j, consistent-feature | kept | A bias, one example at a time |
| 34 | Survivor table and Python replay | moved | fold there |
| 35-37 | Only the truth left, U survives, two failures | kept | A bias, one example at a time |
| 38 | Examples were chosen on purpose | moved | How long does a coincidence last? |
| 39 | Setting: sets, f, D, z_i, S, A(S) | moved | fold "The setting on one page" in A world small enough |
| 39 | S ~ D^m, i.i.d. | moved | How long does a coincidence last? |
| 40-41 | Both formulas, bold sentence, small number | kept | A world small enough |
| 40 | [m], h(x_i) ≠ y_i, the braces and "such that", the bars, dividing by m, the subscript S | moved | steps of the empirical-risk formula reader (range, wrong, set, count, divide, sample) |
| 40 | The run with h_U: misses 7 (1101) and 8 (0010), set {7, 8}, 2/8 = 0.25 | moved | "Here" lines of the same reader |
| 41-43 | f, x ~ D, P[...], the event h(x) ≠ f(x), 1/16, 8/16 = 0.5 | moved | steps of the true-risk formula reader (wrong, draw, prob) |
| 41-43 | L_(D,f) and its short form, generalization error and true error | moved | steps "who" and "risk" of that reader |
| 43 | The two formulas look alike on purpose; h_U is wrong on half of all mail | moved | paragraph after the second reader |
| 43 | Python, printing [7, 8] 0.25 0.5 | moved | code of the second reader (the first runs its empirical half and prints [7, 8] 0.25) |
| 44 | Proposition 1 statement | kept | How many explanations fit? |
| 44-47 | Proof in five steps, what it does not say, brute force | moved | two folds there |
| 45 | Flip figure | kept | How many explanations fit? |
| 48-49 | 1/4, 7/8, Proposition 2 statement | kept | How long does a coincidence last? |
| 50-52 | Six-step proof, independence argument, 1.167% and 1.172%, simulation | moved | three folds there |
| 51, 53 | 4.6%, shape of the bound, union bound, what comes next | kept | How long does a coincidence last? |
| new | 3 impostors under 1%: m = 9 | added | same section, so concept check 3 is reachable |
| 54-56 | Pseudocode, costs, ERM remark, build-it | moved | two folds in The two learners as code (broccoli outside) |
| 57-58 | Why learn, adaptivity | kept | Why learn it at all? (one sentence also in Fix the bug) |
| 59-62 | Fix the bug, budget of 12, narrow and pair classes, bound, Python | kept; the lab comes first, the explanation after it | Fix the bug |
| 63-64 | Three misconceptions, "probably" | kept | What people get wrong; romanesco in the coincidence section |
| 65 | Four dimensions, reinforcement | kept, told as four plot twists | Four plot twists |
| 65-66 | Examples that followed the source’s lists | replaced | our own: mail-room twists, sarcasm, handwriting, odd logins, failing disks |
| 66-69 | Course focus, neighbors, AI, four differences with statistics | kept, new order and shape | Four plot twists; Where learning theory sits (one answer, no numbered list) |
| 70 | Recap points and next bug | kept | Recap; The next bug (win, then one cliffhanger; footer teaser removed) |
| 71 | Three concept checks | 1 and 2 are new questions, 3 reworded; all have folded answers. The old question 2’s flip argument is in the proof fold | Concept check |
| 56 | Build-it stub and four tasks | kept, with a solution fold | The two learners as code |

## Display formulas and their readers

| Formula | Reader | Reason when there is none |
|---|---|---|
| Empirical risk | yes | |
| True risk | yes | |
| \(2^{16-8} = 2^8 = 256\) | no | One calculation, in a guess answer whose sentences read it |
| \(\mathcal H_1 = \{\dots\}\), \(h_j(x) = x_j\) | no | Two short statements; the paragraph above reads both on an example |
| \(\mathbb P_{S \sim \mathcal D^m}[L_S(h_j) = 0] = 2^{-m}\) | no | Three pieces, each with a tip, built one by one in the first three proof steps |
| \(1 - (1 - 2^{-m})^3 \le 3 \cdot 2^{-m}\) | yes | |
| \(9 (3/4)^m + 45 \cdot 2^{-m}\) | yes | |

## Fun check, screen by screen

| Screen | What makes it worth reading | What the reader feels |
|---|---|---|
| Opening | 100%, then the phone | “Wait, what?” |
| Rat and pigeon | Poisoned bait; being the pigeon | Amused, hooked |
| Napkin world, pencil | A secret; four wrongs counted by hand | Small win |
| Two report cards | One card at a time, one formula | Still with it |
| Guess: how many others | Buttons before the number | “Hundreds?!” |
| Twins | Four paired by hand | “Oh, that’s why” |
| Lab 1 | Impostors to drag to death | Play |
| The busy spout, rat talk | Same sip, different blame; a quarrel | Curiosity, company |
| Bias figure | Suspects thrown out with reasons | Satisfaction |
| Suspects in the dock | A guess on coin luck, then the manager | Game, then a win |
| Fix the bug | Bet, lose, detective work, win | Daring, then pride |
| Recap, the next bug | Short, then the manager | Wants lesson 2 now |
| Still not tired? | Optional; answers folded; sarcasm dare | Free to leave, pleased to stay |
