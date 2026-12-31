# Coverage, lesson 9a

## Where a newcomer got lost in the old text, and what changed

| Lost at | Now |
|---|---|
| Opening brings word counts, vectors, ℝ^d, ∈, 2^1984 and lesson 8 at once | Scene first, then word counts on two words, then a guess. ℝ and ∈ arrive with the class. 2^1984 waits until there is something to search for |
| L_d, composition and HS_d before the reader has learned anything | Halfspace is defined as “the sign of a score”; L_d and ∘ sit in a fold |
| Three definitions of “linear”, affine, homogeneous | One trick (glue a 1), the names in a fold |
| Linear program before the Perceptron: matrices, max, subject to | Perceptron first; LP after the cliffhanger |
| Snippet after nearly every sentence | Code only in formula readers, the learner itself and folds |
| Theorem stated with B before “margin” exists | Two counts on the run’s own numbers, then R and γ, then the theorem in margin form; B in the proof fold |
| Margin, unit vectors, sup, γ* in one stretch | Margin is “smallest signed score over length”; unit vectors and sup in the fold |
| Lab 1: three sliders, five buttons, pin, certificate readouts | One question, one main button |
| Lab 2: the formula, budget, and drag handles arrive together | Prediction alone first; two sliders; bound shown as code |
| Margin figure used γ_u and (RB)² | Words: little room, most room |
| Concept check without answers | Each folded under its question |

## Every item of the old text

| Old item | Status |
|---|---|
| Facilities lunch junked; production single-feature rule; definition of single-feature rule | kept, opening |
| “Claim your free prize” gets through or not by spelling | dropped: it was not used again, and the scene now continues lesson 8’s |
| Word counts, vocabulary, x ∈ ℝ^d, bold notation | kept (opening, “Let the words vote”, formula reader) |
| 2^{64(d+1)}, 1984 bits, 598 digits, code, lesson 8 runtime | kept, “Which weights?” |
| Preview of LP, five-line loop, score and probability for 9b | loop and LP kept in place; preview of score moved to the last lines |
| Eight messages, labels ±1 and why | kept; gists shortened in the table so it fits a phone |
| No single-feature rule; D and E, A and H; best rule wrong on E and G | kept, as a guess |
| Score 2x1 − 2x2 − 1, eight scores, all at least 1 in size | kept (vote, figure, LP fold and margin check the numbers) |
| Inner product, linear and affine functions, weight vector, bias term, name warning | kept; “linear/affine/homogeneous” names in the geometry fold |
| h_{w,b} formula | kept, formula reader |
| L_d and its three members | L_d kept in the fold (no reader: it is the set of the reader above, explained in words); the members (production rule, ours) in the HS_d reader; the constant-5 rule dropped, it added nothing |
| Bias-term trick, display and check | kept, “One small trick first”, told in numbers; the general display became a sentence |
| Domain and label sets, φ, sign, identity for regression | sign in the HS_d reader, identity in the fold, label set in tips |
| Definition of halfspaces, composition | kept; composition in the fold |
| Geometry: hyperplane, perpendicular, acute and obtuse, b shifts, points on the line | main path: line and hyperplane; rest in the fold with the figure |
| sign(0) = −1; signed score > 0 | kept (reader, “One small trick”) |
| ERM, empirical risk, 0-1 loss recap; rule has risk 0.25 | ERM in the LP fold; 0.25 is told as two of eight wrong |
| Statistical worry: VC d + 1, ε and δ, few hundred labels | one line after the recap, full statement under “How many labels” |
| Agnostic case is hard; surrogate loss, 9b, 12b | kept (“Which weights?”, misconceptions); lesson numbers dropped (“later on”) |
| Separable and realizability | kept, with the direction of the implication stated |
| Separable ERM condition for all i | kept (LP claim and proof fold) |
| LP definition, matrix, feasible, puzzle, polynomial time | kept, extras fold with reader. The general display has no reader: the reader is on the same shape with numbers |
| Rescaling claim, proof, A_{ij}, dummy objective, rescaling code | kept, LP fold |
| Perceptron: Rosenblatt, idea, w^(t), update, first step | kept, main path. The update display has no reader: three pieces |
| Why an update helps: identity and gain ‖x‖² | kept in words with E’s numbers; the chain of equalities is carried by the sentence “grows by the inner product of x_i with itself”. y² = 1 appears in proof step 3 |
| Length, norm | kept |
| Run on eight messages | kept, pencil plus code |
| Mistake bound: R, B, Cauchy–Schwarz with numbers and proof, theorem, four steps, telescoping, invariants, replay code | main path: two counts and margin form; fold: everything in the usual form. Proof displays are inline in steps, so no readers |
| Margin, unit vector, distance argument, γ_u, γ*, B = 1/γ*, both directions, grid search 0.384, 142.3 | kept, fold; 0.384 and 142 also on main path |
| No m or d in the bound; exponential B | kept, main path |
| VC: shatter, VC dimension, two theorems, both proofs, dependency example, random check, explicit weights, 16 labelings | kept, extras. The random-weights program is replaced by the reader for the dependency (it was not part of the proof) |
| Sample complexity two-sided bound, 340 and 743.8 | kept, extras, reader |
| Pseudocode, costs, build-it with five items | kept, extras; answers to its questions added |
| Lab 1: prediction (15), stepping, shuffling, both counts’ bars, sliders, pin, single-feature toggle, certificate readout | prediction, stepping, shuffle, slowest order kept. Dropped: sliders, pin, toggle, certificate and invariant bars (the figure counts, the text and lab 2 carry them; they made the first lab hard) |
| Lab 2: budget, three rounds, certificate, 20 orders | kept; factor 1.25 raised to 2, drag handles replaced by two sliders |
| Four misconceptions | kept, extras |
| Recap (four items) | kept; the VC item became one sentence after it |
| Product manager’s score | kept, “The next bug” |
| Three concept questions | kept, with answers |
| Problems 1 and 2 | kept, with hints and solutions folded |
| Figures counts, halfspace, perceptron, margin, vc | kept; squeeze added |

## Fun check, screen by screen

| Screen | Why read it, what the reader feels |
|---|---|
| Lunch on its way, empty sheet | Picks up last lesson’s cliffhanger. “Oh no” |
| Eight messages and guess | Sure a better threshold will do it; D and E say no |
| Words vote | Lunch scores −3 and is saved. Relief |
| Picture and halfspaces | The vote is a line. “Oh, that’s all” |
| 2^1984 | Brute force dies; a way in opens |
| Perceptron | “That’s the whole algorithm?” |
| Pencil | Reader finds the hand-made weights from mistakes alone. The best moment |
| Lab 1 | 3 in table order, can it be 15? Hunting |
| Can it chase its tail | A real worry; two numbers to watch |
| Squeeze figure | A line overtakes a root: 189 without running anything |
| Reach and room | The answer has no number of words in it. Surprise |
| Lab 2 | Widen the band, watch the bound drop, get signed |
| Recap and product manager | Done, and a new itch |
| Extras | A short quarrel first, so it does not open like homework |
