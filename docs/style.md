# How this course sounds and looks

It should feel like the sibling of the STM32 course (https://www.estacouveflor.com/stm32-lessons/): a friend at your desk who can't wait to show you something, not a lecturer. Same voice, same jokes on the side, same way of letting the reader do the work, same colors.

## What must not change

- The subject, the order of ideas, every definition, theorem, proof step, number, algorithm, lab, and exercise. The reader is an experienced engineer who's new to machine learning, and wants the full math. Playful isn't the same as shallow.
- Statements stay exact. A theorem keeps its assumptions and its quantifiers. A joke never sits inside a proof.
- The learner's rules in `TASKS.md`: concept before symbol, every formula read aloud from the inside out with one bold plain sentence and one small number, Python beside the hard parts, no mention of the book in the lesson.
- The mail room, its four features, and the words in the sheet's "Key words".

## The voice

| Stiff | Human |
|---|---|
| "Let's collect the definitions, then prove two facts." | "Time to write this down properly. You know both ideas already, so this is only about the spelling." |
| "This lesson is about that question." | Ask the question, and let the reader squirm a bit |
| "Two of the classes on offer are new." | "There are two newcomers on the menu, and one of them is a trap." |

- Say "you", "we", and "let's". Use contractions. Mix long and short sentences.
- Open with something that happens: a complaint, a graph that looks too good, a manager in the door. Never describe the lesson.
- Surprise first, explanation second. Let the reader guess wrong for a moment, without making fun of them.
- Admit what's strange or ugly. Before a long proof, say why it's worth it and what the trick is.
- Jokes come from the subject (the pigeon, the spammers, the manager's budget). One is enough, and never the same one twice in a lesson.
- A title sounds like something you'd say, and keeps the word that people search for.
- Give credit: the kit puts one line about the book at the end of every lesson. The story itself still never mentions it.
- Facts from outside (experiments, history, numbers about the world) are checked at a source other than the book, and the sheet says which one.
- Nothing taken from the book: no sentence, no list of examples in its order, no close paraphrase. Close the book, then tell it your way.
- Never invent an experience or a measurement of the author. The mail room is a story, and the reader knows it.
- Don't point ahead: "Later on" is enough. Only the last lines tease the next lesson. Links back are welcome.
- No em dashes. Curly quotes in the prose. American spelling, except "labelled" and "labelling", which every lab already uses.

Read only the paragraphs, top to bottom, and ask of each: does somebody say this to somebody? Three plain statements in a row are the warning sign.

## It has to be fun to read

The owner's own words: "don't forget the playfulness, the adaptation must be fun to read." Correct and clear is only half of the job.

- **The feeling we want is enjoyment.** Readers should enjoy themselves while reading, and leave each lesson pleased with themselves: "I worked that out", "oh, *that's* why", "one more". Ask of every section what the reader feels there, not only what they learn.
- Enjoyment comes from curiosity (a question they can't leave alone), from being let in on a secret, from small wins that they earned, and from good company. It dies from walls of symbols, from waiting too long for the point, and from feeling stupid. When something is hard, say so, and celebrate when they're through.
- End on a high note: the win in the lab, a short recap, and right away the scene that makes them want the next lesson. Everything else (concept check, code, build-it, surveys, neighbors) comes after that scene, under a friendly heading for readers who aren't tired yet. No homework between the win and the cliffhanger.
- A question is only a question if its answer isn't on the same screen. Use `::: guess` with buttons when a wrong guess is part of the fun.
- When a formal statement stops the story, tell it as a scene first, with its point in one bold sentence, and put the exact statement at the top of the proof's fold. The main path keeps the statement only when it's short enough to enjoy.
- Watch for favorite words. The same prop (lunch, the napkin) or the same phrase ("that's the whole trick") twice in a lesson is once too often. A heading must keep what it promises: "plot twists" need a twist.
- The fun is in the story, not sprinkled on top: animals that argue, spammers who fight back, a manager with a budget, a hypothesis that's proud of its record. The reader wants to know what happens next.
- Give every abstract thing somebody to be. Impostors get caught, survivors stand around, a bound is a promise from someone careful.
- Something happens on every screen: a guess, a surprise, a quarrel, a small win, a wrong turn. If a screen holds only explanation, it isn't finished.
- The middle and the end are as lively as the beginning. That's where lessons usually turn into lectures, folds included.
- After a correction, read the passage again. A fix that's right but dry gets told once more, with the joke back in and the condition still there.
- Fun never means forced: no puns for their own sake, no exclamation mark as a joke, no wink at the reader every second line, nothing that makes the math less exact.

## A metaphor introduces, then the real name takes over

General rule: a metaphor may introduce a new concept. Once the concept is explained, always use its real name, in text, titles, figures, and later lessons. A metaphor that stays too long hides the subject, and can make the reader wait for the wrong thing.

## Friendly means plain, not cute

The owner's rule, in their own example. A tip said "The training sequence: the examples in the order the learner sees them, repeats allowed." (a dictionary). The first rewrite said "Everything your users labelled, in the order it came in. Same message twice? It counts twice." (a show). The owner's version is the model:

> Everything your users labelled, in the order it came in, without removing duplicates.

- Use words a developer already uses: duplicates, list, function, input, output, count.
- One natural sentence, the way one programmer explains it to another. No question that you answer yourself just for effect.
- Humor only where it comes by itself. If a line shows off, make it plainer.
- The exact version goes into the tip's formal line, so the friendly one doesn't have to be a definition.

| Dictionary | Cute | Plain |
|---|---|---|
| "h takes any message (from X) and answers with a label (from Y)." | "Show h any message, and it shouts junk or keep." | "A function: a message goes in, a label comes out." |

This holds for tips, captions, labels, and lab messages. The story may play more, but it never plays at the cost of being clear.

## Make the hard parts easy to enter

The owner finds some lessons, figures, and labs very complex and hard to understand. A new voice alone doesn't fix that. Explaining better comes first, jokes second.

- **Two layers.** The main path is one sitting: about 4,000 to 5,000 words, and complete as a story. It holds the ideas, the smallest cases, each result in a plain bold sentence with its exact statement, the trick of each proof in two or three sentences, and the labs. One click away, in a `::: fold`, sits everything a careful reader wants: full proofs, long derivations, simulations, pseudocode with its cost, and the build-it challenge. Folding isn't dropping: what's in a fold is as well written and as complete as the rest. The main path never depends on something that only a fold says.
- **Say it once.** The same number or claim appears in the text, or in the figure, or in the code. Not in all three, and not again in "What people get wrong" and in the recap.
- **Every question has an answer on the page**, folded under it (`:::: answer Check your answer`), the concept check included. Somebody learning alone must be able to find out whether they got it. The sheet keeps the longer version for a teacher.
- **On a phone**, the point of a formula or a line of code is visible without scrolling: break long ones into two lines.
- **The payoff comes early.** The lab that fixes the bug follows as soon as the reader has what it takes, not after the formal part.
- **One new idea at a time.** If a paragraph, a figure, or a lab brings two, split it. Three new symbols in one formula are too many: meet them one by one before it.
- **Smallest case first.** Three messages and two rules, counted by hand, before anything with an m in it. Then let one thing grow.
- **Picture, then words, then formula, then proof.** The reader should be able to guess the formula before seeing it.
- **Say the point of a theorem in one plain sentence** before stating it, and what it lets you do in the mail room after it.
- **Proofs in steps with a reason each.** First the trick in one sentence, then the steps, each with its "because". Long bookkeeping goes into a fold, complete, with a line that says what it shows.
- **Say where it gets hard**, and what the reader may skip the first time and still follow the rest.
- **Figures:** the reader should get the point within ten seconds. At most five things to look at, words instead of symbols where possible, and what matters most is what the eye meets first. Split or redraw a figure that needs its caption to be understood.
- **Labs:** one question, one main control, one result to watch. Extra controls and readouts appear only when they're needed. The first touch must already do something visible.
- Simplifying never means dropping a condition or saying something that's only almost true. If you simplify, say so and give the exact version after it.

## Let the reader do the work

A moment replaces explanation. It never repeats it. Turn a paragraph into a scene, don't add a scene below it.

| Moment | When | Write |
|---|---|---|
| Talk | Two things that people mix up, or that disagree. Six to eight lines, everything they say is true, and somebody learns something | `::: talk`, paragraphs starting with `**Name:**` |
| Guess | A choice the reader can get wrong for a good reason, before the answer is on screen. Every option gets its own friendly reaction | `::: guess`: the question, `- label: reaction` lines with `+` on the right one, `---`, the reveal. `::: /guess` further down holds back what comes in between |
| Questions | What a newcomer would really ask here | `::: questions`, paragraphs starting with `**The question?**`, each followed by its answer |
| Your move | Something the reader can work out now, on paper or in Python | `::: pencil`, with the answer in `:::: answer Check your answer` … `::::` |
| Stop for a second | A question worth a thought, without an answer yet | `::: think` |
| Recap | Once, near the end: three to five things worth keeping | `::: recap` |
| Steps | A proof or derivation, one move at a time, each with a `Why:` line. May sit inside a fold | `::: steps`, see `_kit/README.md` |
| Formula | A display formula with more than about three pieces. The reader walks through it from the inside out, one piece and one sentence at a time, with the same piece of the Python lit beside it. It replaces a symbol-by-symbol fold and a separate program. This is the default for every display formula; one without a reader has its reason written in the lesson’s coverage file | `::: formula`, see `_kit/README.md`. Every step has a `Here:` line on the story’s small example, and says so where the code does not match the math one to one |
| Fold | See "Two layers". The title says what the reader finds inside, such as "The full proof, in five steps" | `::: fold Title`. May hold `[[slot]]`, code, tables, and statements |

A lesson has a recap and two to five other moments, where the idea is hard. Vary them, so that neighboring lessons don't have the same shape. The math inside a moment uses the same `\( \)`.

The cast, each at most once per lesson, and the lesson still makes sense without them:

| Who | Says | Write |
|---|---|---|
| Romanesco | A reminder that saves you later | `::: romanesco` |
| Broccoli | What to check when your code or your numbers don't come out | `::: broccoli` |
| Sleepy cauliflower | This part can wait, and why | `::: cauliflower` |

A closing `:::` stands alone on its line. Nothing else nests.

## The look

The colors, fonts, and spacing of the STM32 course, through `tokens.css`.

| Between | Distance |
|---|---|
| Paragraphs, lists, tables, and a heading and its text | 17 px |
| Code, or a formula with its steps, and what is around it | 30 px |
| A box, figure, or lab and what is around it | 43 px |
| The end of a section and the next heading | 77 px |

`check_look.mjs` holds these.

A number and its unit (Hz, s, ms, %, bits, bytes, labels) stay on one line; the build sees to it. A table never widens the page. Its text cells wrap; if it still does not fit, it scrolls and a shaded edge shows that there is more. Each kind of text has one look, on every page:

| Level | Look |
|---|---|
| Lead, under the title | Slightly larger serif |
| Story | Literata |
| Formula | Centered, on its own line, room around it |
| Statement (theorem, lemma, proposition, definition) and proof | Clearly set apart from the story, without a box in a box |
| Figure and lab | White panel, small caption |
| Code | Dark panel |
| Output | Light panel with a line around it |
| Moment | Sans serif, each kind with its own shape |
| Character | Colored bubble beside the avatar |

- One column for everything, same left and right edge. Figures and labs may use the wider breakout, all of them the same one.
- Nothing boxed inside a box. Same distance between blocks everywhere.
- Every number a lab lets the reader choose shows up in a line of code when a program would contain it.
- Never set a color or a size inside a lesson. Add it to `tokens.css` or `_kit/page.css`.

The course has one theme, light, like the STM32 course.

## The line under the title

At most 140 characters in either language, so it takes about three lines: one fact from the story, then the question. The rest of the scene belongs to the opening.
