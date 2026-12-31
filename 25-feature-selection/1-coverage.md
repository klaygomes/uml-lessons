# Coverage, lesson 25

## Where a newcomer got lost in the old text, and what was done

| Where | Done |
|---|---|
| The opening recapped naive Bayes in a dense block with a 25-line simulation before any question | Three short complaints, the question on the first screen; the simulation is in a fold |
| Representation, x₁ against x₂, a three-part map, four reasons, ℓ0 and its norm, all before any activity | The eight-message guess comes right after the opening |
| The correlation derivation (centering, derivatives, covariance) stood between the reader and the trap | Trap first (count, guess, figure), then ρ with a reader; proof in a fold |
| Act 1 showed its chart, with link “dropped”, before the guess; gray controls everywhere | Every lab shows only its question; the m slider and sampling buttons wait for the first use; “Pin this” removed |
| OMP (orthonormal bases, projections) right after the first lab | Main path keeps its one idea (only the new part helps); the rest is under “Still not tired?” |
| The ℓ1 idea arrived as statements first | A price lab to discover it, a talk, a picture of two forces, then the proposition |
| Ridge normal equations inside the units story | Two sentences on the main path, computation in a fold |
| The fix came at the very end of 16,000 words | Fix after about 4,100 main-path words; toolbox, other selectors and feature learning come after the ending |

## Every item of the old text

| Old item | Now |
|---|---|
| Naive Bayes recap, pseudo-counts, 40,001 parameters, 20,000 factors | kept, opening; the log form in the simulation fold |
| Three complaints: speed, rare codes (2/802, 1/1202, ×3, ×27), ridge with length and volume | kept, opening |
| Simulation `2637 237 22 976` | moved, fold in the opening |
| Feature, feature function, feature vector; representation as prior knowledge; lessons 1, 16, 20 | kept: definition in the opening, prior knowledge in “Good features, for which learner?” |
| x₁ = uniform, y = x₁², x₂ = y + z; 0.0888, 3.3e-05, 4/45; no free lunch for selectors | kept, guess and fold in the same section |
| Three parts and the map figure | kept, opening |
| Four reasons for few features; estimation error | kept, opening |
| Sparse linear predictors, ⟨w, x⟩, example (0, 0.7, 0, −1.2, 0), ‖w‖₀, the problem with L_S | kept, “Why not just try every set?”, formula reader |
| Set-builder reading of ‖w‖₀; not a norm; ℓ1; program `2 2 6`, `1.9 5.7` | moved, fold there |
| C(d, k): 2e4, 1.33e12, 2.82e36; hard in general, lesson 8 | kept; program in the fold |
| Filter methods, score each alone, keep k or pass a threshold | kept (“keep the k best”). The threshold variant: dropped from the sentence, the k rule covers the lesson’s uses |
| Eight-message table with bangs, links, night; best line; 0.623; flat line 1.0 | moved, proof fold |
| Centering equality, step 2 derivation, best loss formula, program `0.6233 …` | moved, proof fold (two readers) |
| Proposition (filter score is a correlation), both forms of ρ, Cauchy–Schwarz, proof | moved, proof fold; plain statement and ρ reader on the main path |
| Scores 0.6138, 0.2582, 0.5; costs O(dm), O(d log d), O(d) | moved, proof fold |
| Mutual information, ROC area | kept, main path one line, definitions in the population fold |
| Cancelling world table, old = (y − link)/2, y = link + 2·old, ρ values, 3/7 | kept, main path (3/7 in text, reproduced by the build-it) |
| Population computation E[yx₁] = 0, E[yx₂] = 0.5 | moved, fold |
| Forward greedy, the rounds, stop rule, training or validation risk | kept, main path |
| Greedy formula and six-message round 1 | formula kept (on the eight messages); the six-message round 1 is in “Score only what’s new” |
| Cost O(dk³m) | moved, “Score only what’s new” |
| Orthogonal, orthonormal, basis, projection, V⊤u = 0, OMP proposition, proof, update, residual, pseudocode, costs, stability note | moved, OMP fold; proof now in steps |
| Round 2 check `1.1538`, `1.7143` | moved, reader of the OMP proposition |
| Frozen-weights criterion; smoothness bound and derivation; β; program; AdaBoost as greedy; backward elimination and its cost | moved, “Still not tired?” |
| Non-convexity of the count; ℓ1 budget and price; λ as in lesson 13a; convex and efficient | kept and moved (budget form in a fold) |
| Claim (a price gives a budget), proof, Lagrange converse | moved, fold |
| Soft thresholding picture, proposition, proof, program, figure | kept; proof in a fold |
| One-feature LASSO against squared price, formulas, program 0 against 0.0769 | pencil on the main path; formulas in a fold |
| LASSO, support recovery, link to lesson 26, coordinate descent, programs, pseudocode, cost | name and recovery on the main path; the rest in a fold |
| Build it yourself: stub, asserts, three tasks | moved, extras; a folded solution is new |
| Ridge and units: w⋆, objective comparison, λ threshold, 13b, both programs, 0.1 and 9.5e-06, scales figure, guarantees shrink by 1e8 | moved, ridge fold |
| Clipping: distribution, risk, w⋆, programs, bet | moved, clipping fold; the idea on the main path |
| Toolbox table, row explanations, six lengths program and figure, vector-wide normalization, constants fixed in advance | table in extras, figure on the main path, program in a fold, the caution is the romanesco |
| Feature learning: bag of words, visual words, clustering ψ, constant per cluster, auto-encoder, PCA, k-means, program 2.85, figure, sparse coding, ℓ1 code, dictionary learning hardness, neural auto-encoders | moved to “Let the data build the features” (after the ending), details in folds |
| Certificate: class, menu, count, δ/2^k, bound, margins table, 3.7, any selection method allowed | kept, main path; class details and program in a fold. “Gap” is now “margin”, lesson 11’s word |
| Act 2 text and its three questions to think about | shortened; the three questions dropped (the lab’s own feedback answers them, and they pointed at the winner) |
| What people get wrong (5), recap, next bug, concept check (3), problems (2) | kept; answers, hints and solutions now folded |

New: the copy guess (old2), the price lab, the folded answers.

## Fun check, screen by screen

| Screen | What makes it worth reading | What the reader feels |
|---|---|---|
| Opening | three complaints, the last one makes things worse | “what went wrong?” |
| Eight messages | a guess where the sensible answer loses | caught out, curious |
| Filter method and ρ | a name and a shortcut for what was just done | relief |
| Act 1 | how often does the vital feature survive? | surprise at 6% |
| Every set | one line of wish, a trillion sets | “so we need tricks” |
| Copy guess and greedy | two good features that are one | a small “of course” |
| Price lab and talk | weights switch off one by one, two prices argue | playing |
| Two forces, soft thresholding | why zero is exactly zero | “oh, that’s why” |
| x₁ against x₂, one outlier | the feature with the answer is the useless one | surprise |
| Margin table | 0.118 against 3.7 | the pieces click |
| Act 2 | raw bytes wreck the filter, then the log saves it | a fight, then a win |
| Recap and researcher | a fair objection to the certificate | wants lesson 26 |

## Correction round (after the mathematician and the newcomer)

| Change | Why |
|---|---|
| Error defined, with the alone table, above the first guess; figure and explanation in the reveal; no held-back text | a wrong guess hid what later text used |
| Act 2 world rebuilt: “unsubscribe” with no score, two prize words that travel together, six unscreened seeds | the old weeks were screened, and the top three by score won |
| Certificate told as counting first (ways to pick, margin), then numbers, then the formula with N_k | it arrived all at once |
| Proposition of soft thresholding and its reader moved into the proof fold; main path keeps the two forces and one bold sentence | the newcomer tired there |
| Brought back: approximation error, the threshold variant of filter methods, the covariance form of ρ | listed as lost |
| Toolbox table in two columns, explanations as a list | the phone page panned sideways |
