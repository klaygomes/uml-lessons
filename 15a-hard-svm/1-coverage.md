# Coverage of lesson 15a

## Where a first reader got lost in the old page, and what changed

| Lost at | Why | Now |
|---|---|---|
| The opening | the Perceptron’s trace, a program, then distances, before the question | the story, the eight messages, one figure; the trace is folded |
| “Margin” | arrived after notation, a claim, a proof and two programs | the reader builds the widest street by dragging, then gets the word |
| “Widest” | taken on trust from a solver and a 100,000-direction search | its own section right after the lab: a string from E to G and a ruler from B, drawn one step at a time |
| Distance section | five notations in a list, a grid search, a claim, a long proof | one message with numbers, then the names, then one formula; the smallest-length form and the proof folded |
| Hard-SVM | two argmax displays, a quadratic program, a lemma and its proof in a row | definition in words, the argmax forms and the angle search folded, one quadratic program, the lemma’s idea as a trade, proof folded |
| Why fewer labels | VC dimension, lower bound, scaling, definition, theorem, all on the path | three sentences on the path, the rest in one fold |
| Without the bias term | a whole section between the lab and the theorem, two margins (1.342 and 0.802) side by side | inside the theorem fold, with a “what to check” note |
| First lab | shuffle, toggle, “add one word”, pin, a histogram, a long message | two handles, one street |
| Second lab | two sliders, angle and offset | the same two handles, circles of radius 1 |
| Distance figure | a column of formulas to decode | words |

## Every item of the old text

| Old item | Status | Where now |
|---|---|---|
| Complaint from 14b, Perceptron shortcut on separable mail, mistake bound and operations | kept | opening |
| Monday and Tuesday lunch invitations | kept | opening |
| Infinitely many consistent halfspaces, which one to return | kept | end of the opening |
| Second worry (almost separable mail) | moved | the next bug |
| Name “support vector machine” | dropped | it belongs to 15b, which names the support vectors; “hard-SVM” is used here |
| Preview: a label count that doesn’t grow with the vocabulary | kept | end of the hard-SVM section |
| Eight messages table | kept | opening |
| Perceptron conventions, program, output | kept | fold “Where that line came from” |
| Distances 3.638 to 0.485 and the scores of the nudged messages | kept in part | 0.243 in the figure and readers; the other distances are in the sheet; the program now stops at weights and updates |
| Three keep messages one word from junk, figure | kept | opening |
| Notation: halfspace, w, b, inner product, score, sign, set-builder, norm | kept | “How far is a message from a line?”; braces and colon read in the first formula |
| Program 2, −1, −1, 4.123, −10 | kept in part | the numbers are in the text and the second reader |
| Scaling (w, b) keeps labels and hyperplane; unit vector | kept | same section |
| Distance definition, its reading, grid program | moved | in words on the path; formula and program in the distance fold |
| Claim (distance), both halves of the proof | kept | claim on the path, idea on the path, proof folded |
| Division by the norm | kept | in the claim and the second reader |
| Separable definition, [m], signed score, empirical risk 0, ERM | kept | “Let a machine pave it” (signed score first in the safety section) |
| Margin definition, min of signed scores for unit w | kept | first met after lab 1, stated in “Let a machine pave it” |
| Why care about the margin | kept | after lab 1 and in the safety section |
| Definition hard-SVM, constrained and unconstrained argmax | kept | definition in words; both argmax forms in a fold |
| “Maximize a minimum is awkward”, quadratic program, definition of QP, polynomial time | kept | QP reader and the paragraph after it |
| Pseudocode with the normalization | kept | fold “The algorithm…”, with cost added |
| Why the shortest w is the widest margin | kept | before the lemma |
| Lemma, proof with w0 ≠ 0, stretch, compare, shrink; 1/‖w0‖ | kept | statement and idea on the path, steps in a fold |
| Brute-force search program | moved | the argmax fold, over 36,000 directions |
| Check of every constraint with fractions | dropped as a program | the reader of the quadratic program gives the numbers; all eight signed scores in the sheet |
| B, E, G at score 1; Tuesday’s lunch, E′, H′ | kept | the “why” section and after the lemma |
| Lab act 1: orders, range, mean, share below 0.5 | moved | second guess and the 40,320-order program in a fold |
| Lab act 1: shuffle, pin, hard-SVM toggle, add one word | replaced | the street lab counts the one-word flips live |
| Homogeneous halfspaces, program, lifting, regularizing b, usually no big difference, same answer on the eight, 0.802 | kept | theorem fold |
| VC dimension d, lower bound d/ε, fifty thousand words, no contradiction | kept | bonus paragraph and theorem fold |
| Scaling argument, program, figure | kept | theorem fold |
| Definition separable with a (γ, ρ)-margin, homogeneous case, reading, radius and lesson 9a’s R | kept | theorem fold |
| Theorem, notation, 0.718, no d, (ρ/γ)²/ε², natural log, proof deferred, program | kept | theorem fold, with a reader; “labels needed” now “labels that are enough” |
| Link with the Perceptron’s bound, 46.67 and 5 updates | kept | theorem fold |
| Safety claim, reading, proof | kept | section, proof folded |
| G under the unit line: −0.894, 0.447, floor 0.342 | kept | reader and figure (the push of −0.894 is in the sheet) |
| Tightness of the margin | kept | main path |
| All one-word edits under both lines, removed words | kept | same fold as the proof |
| Promise, why a distance and not tests | kept | “Ship it”; “asking costs nothing on new mail” reworded (the theorem does not reward the threshold 1) |
| Lab act 2: prediction about x₁ = 2, three weeks, three checks | kept | lab 2; the old week 1 (the eight messages) is now lab 1, and a new week replaces it |
| Lab act 2: drawing the one-word edits | dropped | the circles show every edit of length 1 at once |
| Hard-SVM keeps the promise whenever some line can | kept | after lab 2 |
| Three misconceptions | kept | “Still not tired?” |
| Recap, three items | kept | recap |
| Next bug | kept | same |
| Concept check 1 to 3 | kept | with folded answers |
| Problem 1 (two forms) | kept | with a folded hint and solution |

## Formulas without a reader

- The quadratic program has a reader without code: a program over hand-picked candidates showed nothing about how a machine finds the answer.

- The definition of hard-SVM as a formula (in a fold): its reader is the unconstrained form just below, which the page shows is the same on separable data.
- The lemma’s inequality and the chain in its proof: one line each, read by the sentences after them and by the “Why” of each step.
- The homogeneous program: the program just read, with b removed.
- The proof formulas of the distance and safety claims: each step carries its reason.

## Fun check

| Screen | What makes it worth reading | What the reader feels |
|---|---|---|
| Opening | one added word junks lunch | “that’s silly, why?” |
| Figure and talk | Accuracy shrugs, Margin insists | takes a side |
| Lab 1 | a street widened by hand, curbs that snap to messages | play, then “can I get one more notch?” |
| Why nothing is wider | a string and a ruler settle infinitely many lines | surprise |
| Guess: 40,320 orders | luck is never enough | “so we need something that asks” |
| Distance | walk straight at it | relief: one short formula |
| Safety | the promise is now a number | “oh, that fixes Tuesday” |
| Hard-SVM | flip which number is pinned; a trade proves it | “I could explain that” |
| Bonus | the vocabulary drops out | curiosity, fold for the keen |
| Lab 2 | three weeks, three checks | a small win that was earned |
| Morning after | no filter, one line in the log | wants the next lesson |
