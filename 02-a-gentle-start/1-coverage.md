# Lesson 2, retold: coverage

## Where a newcomer got lost in the old text

| Lost at | What was wrong | What changed |
|---|---|---|
| "The language of the course", second section | Some thirty symbols (norms, big-O, infimum, loss) before the story began | One fold, "The notation, all of it". The main path meets each symbol when it needs it |
| Papayas, then squares, then the mail room | Three worlds for one memorizer | Mail room only; one fold with a continuous version |
| Papaya square of area 2 | A geometry puzzle inside the overfitting point | A count in the thirty-feature world; square figure redrawn (junk is the right half) and folded |
| Theorem's proof | Eight steps, each with a long walk through the notation, on the main path | One hypothesis by hand, then the ovals, then add them up, then the theorem. Full proof folded |
| \(\mathcal H_B\), \(M\), \(S\vert_x\) | Three new names in a row | First one bad hypothesis with numbers; then the two names, a formula reader and the figure |
| Act 1 lab | Showed the guarantee's bound and a sum before either existed; pin button | Only ovals, their sum, and the misleading count |
| "Problem 3 at the end of this lesson" | There was no problem 3 | Now "a story for later on" |
| Step 6 and union bound | Side lemmas interrupting the argument | Their own fold |
| Concept check | "Answer these in the chat", no answers on the page | Folded answers |

## Every item of the old text

| Old item | Fate | Where |
|---|---|---|
| Thirty features, five sample questions, label budget | kept, shorter (questions about features dropped: lesson 1 has them) | opening |
| Link to lesson 1's uniform calculation | kept | opening |
| Vectors, \(x_j\), \(x_{i,j}\), collections, \(\mathcal Z\), \(\mathcal D\), \(z \sim\), \(\mathbb P\), \(\mathbb E\), \([n]\), indicator, \(\log\), loss, four norms, five growth rates, inf and sup, with their programs and outputs | kept | notation fold |
| Extra walk-through of the \(\mathbb P\), loss, norm and big-O formulas | dropped as separate prose; each is explained once inside the fold | |
| Island story | dropped: the book's own example, and the mail room says the same | |
| Domain, label set, training sequence, hypothesis, \(A(S)\), \(\mathcal D\), \(f\), two-step generation | kept | "Who knows what" and its fold |
| Synonyms (instances, training set, sample, predictor, classifier, risk names) | kept | framework fold |
| True risk, both forms, program | kept | framework fold; in words on the main path, new weighted example (0.05) |
| Empirical risk formula | kept | framework fold (lesson 1 has the reader) |
| ERM definition, table of eight messages, \(h_F\) exercise | kept | "The learner that keeps the best"; exercise is a pencil |
| Ten-row score table | moved | fold under ERM |
| \(\mathcal H_{\le 2}\), \(h_{jk}\), \(\wedge\) | kept | same section |
| ERM snippet, argmin, ties, invisible last column | kept | formula reader, fold |
| Memorizer, \(h_S\) by cases, \(L_S = 0\), \(L_{\mathcal D} = 1/2\), measure zero | kept, retold with two real-valued shares | fold "A perfect memory" |
| Thirty-feature memorizer numbers | kept | "Perfect, and useless" |
| "Too well" person simile | dropped: the book's sentence | |
| Inductive bias, fundamental question, small against big class | kept | "Perfect, and useless" |
| Rectangles do not overfit | kept as a remark | "What people get wrong" |
| Finite classes: programs, stored floats | retold with model files of at most 100 MB and knobs stored in memory | "What people get wrong" |
| Menu of four classes and sizes | kept | "Fix the bug" |
| Counting on the tiny world, programs | moved | fold "Counting the classes" |
| Realizability definition and consequence \(L_S(h_S) = 0\), probability 1 | kept | "Two assumptions" |
| Snippet for smallest true risk per class | dropped: the same two numbers are in the ten-score table and the text | |
| i.i.d. definition, \(\mathcal D^m\) as product | kept | "Two assumptions" |
| \(\mathcal D^m\) snippet (1/256, 1/4096, 256) | dropped, except 1/256 in the text: independence is shown by the survival program | |
| Window picture | dropped: the book's image | |
| Unlucky sample (0.027) | retold with our own numbers (90% junk, two keepers, 0.01) | "Two assumptions" |
| \(\varepsilon\), \(\delta\), approximately correct, the promise sentence | kept | "Two assumptions" |
| \(\mathcal H_B\), misleading, \(M\), \(S\vert_x\), snippet | kept; formula and code moved to a fold, figure first | "Which training sequences can fool you?" |
| Figure and act 1 lab | kept, lab simplified | |
| Theorem statement, plain sentence, 35 and 215 | kept, stated from scratch; 215 is a "Your move" for the manager | "The theorem" |
| The bound \(\mathcal D^m(\ldots) \le \lvert\mathcal H\rvert e^{-\varepsilon m}\) | kept | "Adding up the ovals" |
| Proof steps 1 to 8, including ties, the sign check for \(1 - \varepsilon\), \(\varepsilon \ge 1\) | kept | proof fold |
| Union bound, its proof, induction, simulation | kept | borrowed-facts fold |
| \(1 - \varepsilon \le e^{-\varepsilon}\), calculus proof, figure, assert program | kept | borrowed-facts fold |
| Survival simulation for \(h_U\), \(m = 10\) | kept, shortened | main path (the \(e^{-2.5}\) line dropped: slack fold covers the exponential) |
| Step 8 snippet (215 True False) | kept | proof fold |
| Slack table, program, three observations, worst world | kept | slack fold |
| Cost table, program, doubling costs 14 | kept | "What a label costs" and class fold |
| Budget figure | kept | after the lab |
| Affordable is not safe; two halves of the decision | kept | "What a label costs" |
| Act 2 lab | kept | |
| Pseudocode, time, space, 99,975, \(1.5 \times 10^{17}\) | kept | extras |
| Build it yourself, five tasks | kept; a skeleton with asserts and a solution added; `true_risk_uniform` dropped (no task used it) | extras |
| Four misconceptions | three kept in extras; "bigger class needs proportionally more data" is now the cost section itself; "\(\varepsilon\) and \(\delta\) interchangeable" is now the talk | |
| Recap, newsletter cliffhanger | kept | |
| Concept check, three questions | kept, with answers | extras |

## Formula readers

Readers: ERM, \(M\) (in its fold), the failure bound, the label count. Without one, on purpose: true risk and empirical risk (lesson 1 reads both), \(\mathcal H_B\) (one inline set, a line of the \(M\) program), everything inside the proof folds (each step carries its own "Why"), the four norms (a list with a program).

## Fun check

| Screen | What makes it worth reading | What the reader feels |
|---|---|---|
| Opening | A manager with a number and a date; the impostors are back | "That's my week" |
| Who knows what | The curtain; same rule, different mail, different grade | Oriented, a small surprise |
| ERM | Grade a rule by hand; a tie between truth and superstition | "Ha, it can't tell" |
| Perfect, and useless | The search did exactly what was asked | Caught out |
| One impostor | Guess, then watch 200,000 runs agree | A bet won or lost, then "I can compute that" |
| Two assumptions | A bad week with three keepers; the manager grumbles | Honest, a bit uneasy |
| Misleading | "You have already been fooled", the picture, then draw the sequences yourself | Caught out, then play |
| Adding the ovals | Double counting becomes the tool | "Oh, that's why" |
| Theorem | Turn the bound around, then work out the manager's number | Pleased: "215, and I computed it" |
| Fix the bug | Bigger is safer, isn't it? | Loses, then wins |
| Cost, talk | Accuracy and Confidence argue over the bill | A grin |
| Recap, next bug | Two users, one newsletter, proof step 1 dies | "One more" |
| Extras | Answers one click away | Free to leave |
