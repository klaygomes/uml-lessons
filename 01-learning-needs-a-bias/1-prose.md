# Learning Needs a Bias

## The filter that aced everything it had seen

Your new mail filter just sent in its first report, and it’s beautiful: **100%**. Every single message your users had labelled, it gets right. Not one mistake.

Then your phone starts buzzing. The inbox is full of junk! Prize draws, fake invoices, “FREE” in capital letters. You check the messages the filter had never seen before, and there it’s right about as often as a coin.

Welcome to the mail room. Your company gets thousands of messages a day, a good share of them junk, and you’re building the learner behind the filter. People label some messages by hand, “junk” or “keep”, and the learner has to label all the others.

You shipped version one last week, and you were rather proud of it. It remembers every message a user has ever labelled, and when one of them arrives again, it gives back the user’s label. When a message it has never seen arrives, it plays safe and says “keep”.

So how can a program be perfect on everything it was shown and useless on everything else? And what would it even mean to do better? That’s the first question of learning theory, and two animals have been working on it for us.

## A rat, a pigeon, and a feeder

First, the rat. Anyone who has tried to poison rats will tell you the annoying part: you rarely get a second go. A rat samples a crumb of anything unfamiliar, then waits to see how its stomach feels. A crumb that only makes it queasy teaches it exactly which bait to leave for you to clean up. This is called **bait shyness**.

Better still, the grudge isn’t about that one crumb. Serve the rat something it has never seen that smells and tastes the same, and it walks away. Judging the new by the old like this is **generalization**, the heart of learning.

Your version one can’t do that. It does **learning by memorization**: repeat a label for the exact message it stored, and shrug at everything else. Change one word of a junk mail and it sails through. You’d want a filter that asks what the junk messages share, and holds new mail up to that.

But leaping from a few cases to a rule, **inductive reasoning** by its proper name, comes with no warranty. To see what can go wrong, spend a minute as a pigeon.

You’re hungry, and you’re in a box with a food hopper that opens on a timer. Nothing you do will hurry it, but nobody told you that. It opens. What were you doing just then? Turning your head, as it happens. Interesting. You do it some more. Now that you’re turning your head so much, you’re very likely turning it when the hopper opens again. Proof! A few sessions later you’re a pigeon with a method, and lunch keeps arriving to confirm it.

The psychologist B. F. Skinner ran that box, watched most of his birds invent rituals of their own, and called it superstition. The pigeons generalized too, but from a coincidence.

So both animals learned from examples, and both ended up with a rule that fits what they saw. One rule is useful and the other is nonsense. Same trick, opposite results. Keep the puzzle in your pocket.

## A world small enough to hold in your hand

Real mail is too big to think about, so let’s shrink it until it fits on a napkin. Every message is described by just four yes/no **features**:

- F: the subject says “FREE”.
- L: the message has a link.
- U: the sender is unknown.
- N: it was sent at night.

We write a message as four bits, in that order. So 1011 means: says “FREE”, no link, unknown sender, sent at night. Four bits give exactly \(2^4 = 16\) possible messages. We’ll call the set of all of them \(\mathcal X\), the **domain set**. Every message gets a label from \(\mathcal Y = \{0, 1\}\), where 1 means junk and 0 means keep.

Now a secret that we know and the learner doesn’t: in this little world, a message is junk exactly when its subject says “FREE”. The rest is noise. We’ll call this true labelling \(f\), so \(f(x)\) is the first bit of \(x\).

Your users label eight messages. One labelled message is an **example**, written \(z = (x, y)\): a message \(x\) and its label \(y\). The examples, in the order the learner sees them, form the **training sequence** \(S = (z_1, \dots, z_8)\). (You’ll hear “training set”. We say sequence, because the same message may show up twice, and we keep track of which came when.) Here it is.

| i | message FLUN | label |
|---|---|---|
| 1 | 1111 | junk |
| 2 | 0000 | keep |
| 3 | 1110 | junk |
| 4 | 1011 | junk |
| 5 | 0001 | keep |
| 6 | 0100 | keep |
| 7 | 1101 | junk |
| 8 | 0010 | keep |

What the learner hands back is a **hypothesis**: a rule that gives a label to every possible message, not only to the ones it has seen. Formally, it’s a function \(h: \mathcal X \to \mathcal Y\). (You’ll also hear predictor or classifier; we’ll stick with hypothesis.) A **learner** is the algorithm that turns a training sequence into a hypothesis.

Version one is a learner we’ll call the **memorizer**. Its hypothesis says: if \(x\) is one of the training messages, return its label, and otherwise return 0. Time to grade it.

::: pencil
The memorizer has never seen these eight messages: 0011, 0101, 0110, 0111, 1000, 1001, 1010 and 1100. How many of them does it get wrong?

:::: answer Check your answer
Four. It says “keep” to all eight. The four that start with 0 really are keep messages, so it gets those right by pure luck. The other four, 1000, 1001, 1010 and 1100, say “FREE”. Wrong, wrong, wrong, wrong. On unseen messages it’s right exactly half the time, and there’s your coin.
::::
:::

[[diagram:messages]]

So that coin was its score on the mail it hadn’t seen. Count its mistakes over all the mail, seen and unseen, and it’s 4 out of 16.

That makes two report cards, and you should meet them one at a time.

The first is the one you can fill in today. The **empirical risk** \(L_S(h)\) is the share of the training examples that \(h\) gets wrong. Try it on “unknown sender means junk”, which we’ll call \(h_U\), with examples 6, 7 and 8 only. It’s right on 0100, wrong on 1101, wrong on 0010: \(2/3\). For any \(m\) examples, that count looks like this:

::: formula
\[ \part{risk}{L_{\part{sample}{S}}(h)} = \part{divide}{\frac{1}{m}} \part{count}{\left| \part{set}{\{ i \in \part{range}{[m]} : \part{wrong}{h(x_i) \neq y_i} \}} \right|}. \]

```python
h_U = lambda x: x[2]
bits = ["1111", "0000", "1110", "1011",
        "0001", "0100", "1101", "0010"]
<<sample|S = [(tuple(map(int, b)), int(b[0])) for b in bits]>>
<<set|mistakes = [i <<range|for i, (x, y) in enumerate(S, 1)>> if <<wrong|h_U(x) != y>>]>>
<<risk|L_S>> = <<count|len(mistakes)>> <<divide|/ len(S)>>
print(mistakes, L_S)
```

```text
[7, 8] 0.25
```

- wrong: One yes or no question about example \(i\): does the hypothesis’s label for message \(x_i\) differ from the label \(y_i\) your users gave it? “Yes” means a mistake.
  Here: example 7 is 1101, and it’s junk. \(h_U\) sees a known sender and says keep. Yes, a mistake.
- range: \([m]\) is shorthand for the list of positions \(\{1, 2, \dots, m\}\): example 1, example 2, up to example \(m\). Watch the start: the math counts from 1, so the code says `enumerate(S, 1)`.
  Here: \(m = 8\), so go through positions 1 to 8.
- set: The braces collect every position where the answer is yes. Read the colon as “such that”: the positions \(i\) such that \(h\) gets example \(i\) wrong. A set has no order, and the code keeps a list, which does no harm because no position shows up twice.
  Here: \(h_U\) is right on examples 1 to 6, then misses 7 (1101: known sender, but junk) and 8 (0010: unknown sender, but keep). The set is \(\{7, 8\}\).
- count: The vertical bars around a set mean “how many elements it has”. So this is the number of mistakes, `len` in the code.
  Here: 2.
- divide: Dividing by \(m\) turns the count into a fraction, so the result is always between 0 and 1. Multiplying by \(\frac1m\) and dividing by `len(S)` are the same thing.
  Here: \(2/8\).
- sample: The little \(S\) says which messages are being scored: the training sequence, and nothing else.
  Here: the eight messages your users labelled, the list `S`.
- risk: And that’s the empirical risk of \(h\). The math keeps a letter \(h\) for any hypothesis; the code has to pick one, `h_U`.
  Here: \(L_S(h_U) = 2/8 = 0.25\).
- all: Find the positions where \(h\) and your user disagree, count them, divide by \(m\).
  Here: `[7, 8]`, two of eight, 0.25.
:::

Read it from the inside: find the positions \(i\), from 1 to \(m\), where \(h\) and your user disagree, count them, divide by \(m\). **It’s the fraction of your labelled examples that \(h\) gets wrong.**

The second card is the one your users feel. **The true risk \(L_{\mathcal D}(h)\) is the chance that \(h\) mislabels the next message to arrive**, where \(\mathcal D\) says how often each message arrives. Here all 16 are equally likely, so it’s just “wrong ones out of 16”. The memorizer scores a spotless 0 on the first card and \(4/16 = 0.25\) on the second.

::: formula
\[ \part{risk}{L_{\part{who}{\mathcal D}}(h)} = \part{prob}{\mathbb P_{\part{draw}{x \sim \mathcal D}}\left[ \part{wrong}{h(x) \neq f(x)} \right]}. \]

```python
from itertools import product

<<who|f = lambda x: x[0]>>
h_U = lambda x: x[2]
<<who|X = list(product([0, 1], repeat=4))>>
<<risk|L_D>> = <<prob|sum(<<wrong|h_U(x) != f(x)>> <<draw|for x in X>>) / len(X)>>
print(L_D)
```

```text
0.5
```

- wrong: The event: \(h\) gets the message \(x\) wrong. \(f\) is the true labelling, the rule your users follow in their heads, so \(f(x)\) is the label that \(x\) really deserves.
  Here: on 0010, \(h_U\) says junk and the truth says keep. Wrong.
- draw: \(x \sim \mathcal D\) reads “\(x\) is drawn from \(\mathcal D\)”: a fresh message arrives at random, each one as likely as \(\mathcal D\) says. The code draws nothing: it walks through every possible message instead.
  Here: all 16 messages, `X`.
- prob: \(\mathbb P[\dots]\) is the probability of the event inside the brackets. In the code it turns into a count over all 16 messages, divided by 16. That works only because every message here has probability \(1/16\).
  Here: \(h_U\) disagrees with the truth on 8 of the 16 messages, so \(8/16\).
- who: The little \(\mathcal D\) says whose mail this is. Written in full it’s \(L_{(\mathcal D, f)}(h)\), because the score depends on both \(\mathcal D\) and \(f\). When \(f\) is clear from context, as it is throughout this lesson, we shorten it to \(L_{\mathcal D}(h)\).
  Here: `X` is only the list of the 16 messages. Dividing by `len(X)`, in the line for the probability, is what makes them equally likely. `f` is the F bit.
- risk: And that’s the true risk. You’ll also meet it under the names generalization error and true error.
  Here: \(L_{\mathcal D}(h_U) = 8/16 = 0.5\).
- all: The chance that \(h\) mislabels the next message to arrive.
  Here: 0.5, a coin toss.
:::

The two formulas look alike on purpose. One counts mistakes on the messages you happened to label, the other weighs mistakes over every message that could ever arrive. Everything ahead is about when you can trust the first to tell you about the second. And the two programs just caught \(h_U\) out: 0.25 on the examples, which looks only a little wrong, and 0.5 on all mail, which is a coin.

A hypothesis with empirical risk 0, one that agrees with every example, is called **consistent**. The memorizer is consistent. Lot of good that did us.

::: fold The setting on one page
- The domain set is \(\mathcal X = \{0,1\}^4\), the set of all strings of four bits, with \(|\mathcal X| = 16\) (bars around a set count its elements).
- The label set is \(\mathcal Y = \{0, 1\}\): keep or junk.
- The true labelling is \(f(x) = x_F\): the F bit decides.
- The distribution \(\mathcal D\) is uniform on \(\mathcal X\): all 16 messages equally likely.
- An example is \(z_i = (x_i, y_i)\) with \(y_i = f(x_i)\). Example 3 is (1110, junk).
- A training sequence is \(S = (z_1, \dots, z_m)\): \(m\) examples in a row. Ours had \(m = 8\).
- A learner is an algorithm \(A\), and \(A(S)\) is the hypothesis it returns on \(S\).

When \(S\) is random, we write \(S \sim \mathcal D^m\): the messages are drawn independently from the same \(\mathcal D\).
:::

## How many explanations fit?

Now for the question that gives the game away.

::: guess
Your memorizer gets all eight labels right. How many **other** hypotheses do too?

- None: It feels special. Flip its answer on one message nobody labelled, and you have a rival already.
- A handful: There are eight unlabelled messages, and each one is a free choice. Multiply.
- Dozens: Warmer, but choices multiply faster than that.
+ Hundreds: Yes, and it’s not even close.

---

A hypothesis picks a label for each of the 16 messages, so there are \(2^{16} = 65{,}536\) of them. Each new message throws out every hypothesis that disagrees with its label, which is exactly half of those still standing. After all eight, the survivors number

\[ 2^{16 - 8} = 2^8 = 256. \]
Tip: Every label you collect halves the number of hypotheses still standing, so after eight halvings, 256 of them still agree with everything you saw.
:::

So there are 255 others, and yours is not special. They agree on the eight seen messages, and between them they cover every possible way of labelling the other eight. One of them is the truth. One gets every unseen message exactly backwards, and it’s just as proud of its record as the rest.

[[diagram:funnel]]

::: /guess

Now poll them about a message nobody labelled, say 1000. Half say junk, half say keep, and it’s the same for every unseen message. Is that a fluke of these eight examples? Shrink it. Suppose your users had labelled 14 of the 16 messages, all but 1000 and 1100. Only two labels are open, so only four hypotheses fit:

| hypothesis | at 1000 | at 1100 |
|---|---|---|
| a | junk | junk |
| b | junk | keep |
| c | keep | junk |
| d | keep | keep |

At 1000, two say junk and two say keep. And look how they pair up: flip a’s answer at 1000 and you’ve got c. Flip b’s and you’ve got d. That flip is the whole trick, however big the world is.

Here’s the general statement. It needs three letters: \(|\mathcal X|\) is how many messages there are (the bars count), \(k\) is how many different ones your users labelled, and \(x'\) is a message they didn’t.

**Proposition 1 (the examples say nothing about unseen messages).** Let \(\mathcal X\) be any finite domain, with \(|\mathcal X|\) elements, and let \(S\) contain \(k\) distinct messages. Assume the labels in \(S\) don’t conflict: a message that appears more than once always carries the same label. Then exactly \(2^{|\mathcal X|-k}\) hypotheses \(h: \mathcal X \to \{0,1\}\) are consistent with \(S\). Moreover, for every message \(x'\) not in \(S\), exactly half of them have \(h(x') = 1\).

In the mail room, this means that if every hypothesis is allowed, the labels can never tell you what to do with a new message. Help has to come from somewhere else.

[[diagram:flip]]

The trick of the proof: every hypothesis that fits has a twin that differs from it only at \(x'\). The twin fits too, because \(x'\) isn’t among the examples. So they come in pairs, one saying junk and one saying keep.

::: fold The full proof, in five steps
*Proof.* Count the labels that are still free, then pair up the survivors with a flip.

::: steps
**Count.** A hypothesis is a free choice of one label for each of the \(|\mathcal X|\) messages. Being consistent forces the label of each of the \(k\) messages in \(S\). The other \(|\mathcal X| - k\) labels are still free, with two options each, so there are \(2^{|\mathcal X|-k}\) consistent hypotheses.
Why: a consistent hypothesis has to match every example, and since the labels don’t conflict, each forced label is well defined.

**Flip.** Fix an unseen \(x'\) and let \(\varphi\) (the Greek letter phi) be the map that flips a hypothesis’s label at \(x'\) and leaves every other label alone.
Why: \(x'\) is the message we want the survivors to vote on.

**A survivor stays a survivor.** \(\varphi\) sends consistent hypotheses to consistent hypotheses.
Why: \(x'\) is not in \(S\), so flipping it changes nothing on the examples.

**Nobody gets lost or counted twice.** \(\varphi\) is a bijection (a perfect one-to-one matching) from the consistent set to itself.
Why: applying \(\varphi\) twice gives back the original hypothesis, so \(\varphi\) is its own inverse.

**The halves are equal.** The two groups have the same size, \(2^{|\mathcal X|-k-1}\) each. \(\blacksquare\)
Why: \(\varphi\) sends every consistent hypothesis with \(h(x') = 1\) to one with \(h(x') = 0\) and vice versa, so a bijection pairs them off.
:::
Notice what the proposition does *not* say. It doesn’t say that every learner must fail: one whose tie-breaker happens to match the truth gets lucky. Turning “nothing to go on” into “for every learner with fewer examples than half the number of messages, there is a world where it has a real chance of failing” is the **No-Free-Lunch theorem**, and this counting is its seed.
:::

::: fold Check the count by brute force
Don’t take my word for the counting. Python can try all 65,536 hypotheses, keep the consistent ones, and ask them about 1000:

```python
import itertools

X = list(itertools.product([0, 1], repeat=4))
S = {(1, 1, 1, 1): 1, (0, 0, 0, 0): 0, (1, 1, 1, 0): 1,
     (1, 0, 1, 1): 1, (0, 0, 0, 1): 0, (0, 1, 0, 0): 0,
     (1, 1, 0, 1): 1, (0, 0, 1, 0): 0}

def consistent(h):
    return all(h[X.index(x)] == y for x, y in S.items())

every_h = itertools.product([0, 1], repeat=len(X))
H = [h for h in every_h if consistent(h)]
print(len(H))
print(sum(h[X.index((1, 0, 0, 0))] for h in H))
```

It prints 256 and 128. A hypothesis here is just a tuple of 16 labels, and the proposition is about how many tuples make it through the filter.
:::

Now a bigger world: ten features, 1,024 messages, all equally likely as before, and a secret junk feature. The memorizer races a learner that only believes ten simple stories, \(h_1, \dots, h_{10}\), where \(h_j\) says junk exactly when feature \(j\) is present. A wrong one that still fits every example is an **impostor**. Guess first, then drag the slider up and watch them get caught.

[[lab]]

## What the rat knows

Two psychologists, Garcia and Koelling, then gave some rats a very busy drinking spout. Every lick brought flavored water, and a flash, and a click: three clues for the price of one sip. Later, some rats were made sick (by a toxin or by X-rays) and others got an electric shock. The sick ones went off the flavor and didn’t care about the light show. The shocked ones did the opposite: they shied from the flash and click and stayed friends with the flavor. Same sip, same clues, and the kind of trouble picked which clue took the blame. A rat arrives with opinions about what can cause what.

Sounds like a defect, doesn’t it? Let’s ask the two animals.

::: talk
**Pigeon:** A sound, then a bellyache, again and again, and you shrug? That’s closed-minded. I consider *everything*.

**Rat:** I know. You turned your head once, food showed up, and you’ve been turning it ever since.

**Pigeon:** It fits the data!

**Rat:** So does a lot of nonsense. Where I live, sounds hardly ever give anybody a bellyache, so never blaming them costs me next to nothing. And no sound can ever fool me into thinking it made me sick.

**Pigeon:** And if one day a sound really does?

**Rat:** Then I’ll never find out. The surer I am before I start, the fewer meals I need, and the less I can change my mind.
:::

The rat was born knowing where to look, and that deserves a name. A learner’s **inductive bias** is the prior knowledge it brings before the first example: which explanations it’s even willing to consider. The pigeon has none to speak of, so whatever it happened to be doing becomes the explanation.

How do you put a bias into a program? You fix, in advance, a **hypothesis class** \(\mathcal H\): the set of hypotheses the learner is allowed to return. It looks at the examples, returns a hypothesis from \(\mathcal H\) that fits them, if one does, and never strays outside.

So your memorizer shares the pigeon’s problem: nothing was ruled out before the first example. It does make a choice, since it always says keep to a message it hasn’t seen. But that’s a tie-breaker, not knowledge: nothing in it has anything to do with junk. Its class was everything: all 65,536 hypotheses were on the table.

Opinions like that aren’t free. The more a learner has made up its mind, the less data it takes to teach it, and the less it can be taught. You can’t dodge the deal either. The precise version is the **No-Free-Lunch theorem**, and we’ll prove it later on.

## A bias, one example at a time

Let’s give your learner a bias and watch it work. It gets only four hypotheses, one per feature, and each one simply copies its feature as the label. “Unknown sender means junk” is \(h_U\): on 1011 it reads the U bit, sees 1, and says junk. In symbols, with \(x_j\) for the bit of feature \(j\) in message \(x\):

\[ \mathcal H_1 = \{ h_F, h_L, h_U, h_N \}, \qquad h_j(x) = x_j. \]
Tip: The class holds four hypotheses, one for each feature, and each of them answers a message with the value of its own feature bit.

(The little 1 is for “one feature”.)

**\(h_j\) answers with feature \(j\).** Our new learner, call it **consistent-feature**, keeps the ones that agree with every example and returns one of them at random. It has to pick blindly: it has no idea which feature is the real one. If every name ever got crossed off, it would hand back nothing and report FAIL. Here the truth \(h_F\) is in the class, so at least one always survives.

Feed it the same eight examples. A hypothesis is out the first time its bit and the label disagree.

[[diagram:bias]]

After eight examples there’s exactly one survivor, \(h_F\), the truth. Its true risk is 0 on all 16 messages, including the eight it never saw. Four hypotheses did what 65,536 couldn’t.

But look how long \(h_U\) hung on. If your users had stopped after six examples, the learner would have had two consistent hypotheses and a coin to choose between them. Half the time it would return \(h_U\), which is wrong whenever the U bit and the F bit differ: half of all messages. A superstition, alive and well inside a perfectly good bias! A bias makes learning possible. It doesn’t make coincidences impossible. More examples only make them rarer.

::: fold The run, example by example, with Python
| i | message FLUN | label | survivors in \(\mathcal H_1\) | survivors among all hypotheses |
|---|---|---|---|---|
| 1 | 1111 | junk | F, L, U, N | 32,768 |
| 2 | 0000 | keep | F, L, U, N | 16,384 |
| 3 | 1110 | junk | F, L, U | 8,192 |
| 4 | 1011 | junk | F, U | 4,096 |
| 5 | 0001 | keep | F, U | 2,048 |
| 6 | 0100 | keep | F, U | 1,024 |
| 7 | 1101 | junk | F | 512 |
| 8 | 0010 | keep | F | 256 |

Python can replay the table. Each example keeps only the features whose bit matches its label, and then really counts, filtering all 65,536 hypotheses.

```python
from itertools import product

bits = ["1111", "0000", "1110", "1011",
        "0001", "0100", "1101", "0010"]
S = [(tuple(map(int, b)), int(b[0])) for b in bits]
H_1 = {"F": 0, "L": 1, "U": 2, "N": 3}
alive = set(H_1)
every_h = list(product([0, 1], repeat=16))
for i, (x, y) in enumerate(S, 1):
    alive = {j for j in alive if x[H_1[j]] == y}
    at = int("".join(map(str, x)), 2)
    every_h = [h for h in every_h if h[at] == y]
    print(i, "".join(sorted(alive, key=H_1.get)),
          len(every_h))
```

It prints the two survivor columns row by row, from `1 FLUN 32768` down to `8 F 256`.
:::

So you can fail like the pigeon, or like the rat.

- **The pigeon’s failure: a class too large for the examples.** So many hypotheses fit that a coincidence can win. The extreme case is the memorizer’s class, which is everything. More examples, or a smaller class that still holds the truth, cure it (the memorizer would need to see nearly every message).
- **The rat’s failure: a class that misses the truth.** Drop our rat, the one that never blames sounds, into a world where sickness really is announced by a click, and it’ll never learn that. No number of examples helps, because the right hypothesis was never let in.

Later on, these two turn into a precise tradeoff.

## How long does a coincidence last?

I have a confession: I chose those eight examples so that the impostor would last. How long does one last when your users label whatever random messages come their way?

Put U in the dock. He swears that unknown senders are the real villains. Every label is a coin toss for him: heads, the message agrees with his story and he walks on; tails, he’s caught, for good. L and N are in the dock too, each tossing a coin of their own.

::: guess
After six random labels, how likely is it that **any** of the three is still at large?

- Under 1%: U alone needs six heads in a row, and that’s already 1 in 64. There are three suspects.
+ About 5%: Yes. Three suspects, each with a 1 in 64 run of luck.
- About 20%: Too kind to them. Six heads in a row is a rare thing.
- About 50%: That’s the odds after one toss for one suspect, not six for three.

---

One suspect needs six heads in a row: \(1/2^6 = 1/64\). Three suspects get at most three such chances, \(3/64\). The exact value is one minus the chance that all three are caught, \(1 - (63/64)^3 \approx 4.6\%\).
:::

**Each impostor survives \(m\) random labels with chance \(2^{-m}\), and the chance that any of the three is still at large is at most \(3 \cdot 2^{-m}\) (under 5% at \(m = 6\)).**

::: /guess

::: fold The exact statement, and the proof in six steps
Two signs first. \(S \sim \mathcal D^m\) means that the \(m\) messages are drawn **independently and identically distributed** (i.i.d.), each from the same \(\mathcal D\) and none influencing another. And \(\exists j\) reads “there exists a \(j\)”.

**Proposition 2 (how long a coincidence survives).** Let \(\mathcal D\) be uniform on the 16 messages of our tiny world, and let \(S \sim \mathcal D^m\). For each wrong hypothesis \(h_j \in \{h_L, h_U, h_N\}\),

\[ \mathbb P_{S \sim \mathcal D^m}\left[ L_S(h_j) = 0 \right] = 2^{-m}, \]
Tip: A wrong rule gets all \(m\) labels right exactly as often as a fair coin comes up heads \(m\) times in a row.
Formal: Holds for each of the three wrong \(h_j\) on its own, with \(\mathcal D\) uniform on the 16 messages and \(S \sim \mathcal D^m\).

and the probability that at least one of the three survives is

::: formula
\[ \begin{aligned} &\part{event}{\mathbb P\left[ \exists j \in \{L, U, N\} : L_S(h_j) = 0 \right]} \\ &\quad = \part{somebody}{1 - \part{three}{\left(\part{caught}{1 - \part{one}{2^{-m}}}\right)^3}} \\ &\quad \part{ceiling}{{} \le 3 \cdot 2^{-m}}. \end{aligned} \]

```python
for m in (6, 8):
    one = <<one|0.5**m>>
    caught = <<caught|1 - one>>
    print(m, round(<<somebody|1 - <<three|caught**3>>>>, 5), round(<<ceiling|3 * one>>, 5))
```

```text
6 0.04615 0.04688
8 0.01167 0.01172
```

- event (no code): The left side in words: the chance that at least one of the three wrong rules makes no mistake on \(S\). Read \(\exists j\) as “there is a \(j\)”. No line of the program draws an \(S\); it computes this number from the formula underneath.
  Here: with \(m = 6\), the chance that U, L or N is still at large after six labels.
- one: The chance that one wrong suspect gets through all \(m\) examples, which is a fair coin landing his way \(m\) times in a row.
  Here: with \(m = 6\) that’s \(1/64\).
- caught: One minus that is the chance he gets caught somewhere along the way.
  Here: \(63/64\).
- three: All three get caught. Their coins are independent, so the chances multiply.
  Here: \((63/64)^3\).
- somebody: “At least one is still at large” is the opposite of “all three are caught”, so subtract from 1.
  Here: \(1 - (63/64)^3 \approx 4.6\%\), and with eight examples \(1.167\%\).
- ceiling: A simpler number that is never smaller: add the three chances. A case where two suspects survive together is counted twice, which only makes the total bigger.
  Here: \(3/64 \approx 4.7\%\). With eight examples it’s \(3/256 \approx 1.172\%\), almost the exact value.
- all: The exact chance that some impostor survives, and then a ceiling you can work out in your head.
  Here: each extra example roughly halves the danger.
:::

One thing has to be earned: may we multiply across the three suspects, when all of them are compared with the same F bit? We may. Fix what F says. Then L matches it or not depending on L’s own coin, U on U’s, N on N’s: three coins that don’t talk to each other, and each stays fair whatever F says.

*Proof.* Each impostor is a run of coin flips, and the three runs don’t know anything about each other.

::: steps
**What surviving means.** On one message \(x\), the hypothesis \(h_j\) agrees with the truth exactly when \(x_j = x_F\).
Why: \(h_j\) says \(x_j\) and the truth is \(x_F\).

**One message is one coin flip.** Under the uniform \(\mathcal D\) the four bits of \(x\) are independent fair coins. Whatever \(x_F\) is, \(x_j\) matches it with chance \(1/2\), so \(\mathbb P[x_j = x_F] = 1/2\). Equivalently, \(L_{\mathcal D}(h_j) = 1/2\): 8 of the 16 messages.
Why: each of the 16 bit strings has probability \(1/16 = (1/2)^4\), which is exactly what four independent fair coins give.

**\(m\) messages are \(m\) flips.** \(h_j\) survives \(S\) exactly when it agrees on all \(m\) messages, so \(\mathbb P[L_S(h_j) = 0] = (1/2)^m = 2^{-m}\).
Why: the messages are independent, so the probabilities multiply.

**The three impostors are independent.** Whether L agrees with F on a message tells you nothing about whether U or N does. The careful version is in the next fold.
Why: each compares its own *fair* coin with F.

**Flip the question.** Each impostor fails to survive with chance \(1 - 2^{-m}\). The probability that none of them survives is \((1 - 2^{-m})^3\), and its complement is the probability that at least one survives.
Why: the three are independent.

**The simpler bound.** For \(0 \le a \le 1\) we have \((1 - a)^3 \ge 1 - 3a\), which with \(a = 2^{-m}\) gives \(3 \cdot 2^{-m}\). \(\blacksquare\)
Why: \((1-a)^3 - (1 - 3a) = 3a^2 - a^3 = a^2(3 - a) \ge 0\).
:::
:::

::: fold The independence argument, carefully
This shows why “L survives”, “U survives” and “N survives” are independent, although all three are compared with the same F bit. In plain words first: once you know what F says, each of the other three bits decides its own match, with its own fair coin. That holds when F says 0 and when it says 1, so knowing F or not makes no difference.

Now with every step shown.

First, within one message. Define three agreement bits, \(b_j = \mathbb 1[x_j = x_F]\), using indicator notation: \(\mathbb 1[\text{statement}]\) is 1 when the statement is true and 0 when it is false. Fix the value of \(x_F\). Then each \(b_j\) is a function of \(x_j\) alone, and \(x_L, x_U, x_N\) are independent fair coins, independent of \(x_F\), so \(b_L, b_U, b_N\) are independent fair coins. That is a statement about the case \(x_F = 0\) and, separately, the case \(x_F = 1\). The joint distribution (the chances of all eight yes/no combinations) is the same in both cases, so averaging over \(x_F\) gives it back unchanged: without knowing \(x_F\), \(b_L, b_U, b_N\) are independent fair coins.

Second, across messages. The \(m\) messages are drawn independently, so the bits of different messages are independent of each other. Together with the first step, all \(3m\) bits \(b_j^{(i)}\) (the agreement bit \(b_j\) of message \(i\)), for \(j \in \{L, U, N\}\) and \(i \in [m]\), are mutually independent. The event “\(h_j\) survives” is “\(b_j^{(i)} = 1\) for every \(i\)”, which depends only on the \(m\) bits in row \(j\). Events built from disjoint groups of independent bits are independent, so the three survival events are independent.

:::

::: fold Watch it happen: a simulation
Draw random training sequences, check whether any impostor survives, and compare with the exact formula and the bound.

```python
import itertools
import random

X = list(itertools.product([0, 1], repeat=4))

def impostor_survives(m, rng):
    S = [rng.choice(X) for _ in range(m)]
    return any(all(x[j] == x[0] for x in S) for j in (1, 2, 3))

rng, trials = random.Random(0), 100_000
for m in (6, 8):
    hits = sum(impostor_survives(m, rng) for _ in range(trials))
    seen = hits / trials
    exact = 1 - (1 - 2**-m) ** 3
    print(m, round(seen, 4), round(exact, 4), round(3 * 2**-m, 4))
```

It prints `6 0.0471 0.0461 0.0469` and `8 0.0118 0.0117 0.0117`: the simulation lands close to the exact value. Both times, random noise even pushes it a hair past the bound, which limits the true chance, not one experiment. Look at what `impostor_survives` checks: hypothesis \(h_j\) survives when bit \(j\) equals the F bit on every message, which is exactly the event \(L_S(h_j) = 0\).
:::

The ceiling \(3 \cdot 2^{-m}\) is the one to use in a meeting, and here comes your manager.

::: pencil
“I want the chance of any impostor, out of those three, under 1%,” says your manager. “And I’m paying per label.” What’s the smallest \(m\) for which \(3 \cdot 2^{-m}\) keeps that promise?

:::: answer Check your answer
You need \(3 \cdot 2^{-m} \le 0.01\), which is \(2^m \ge 300\). Double until you get there: \(2^8 = 256\) is too small, \(2^9 = 512\) will do. So \(m = 9\): nine clicks from your users, and your manager gets to feel generous.
::::
:::

That ceiling is the **union bound** at work: the chance that at least one of several things happens is at most the sum of their chances. So a small class is cheap: few impostors, and every label works against all of them at once.

::: romanesco
When somebody promises you a guarantee about learning from random examples, listen for the word “probably”. It’s in there, even when they mumble it.
:::

## Fix the bug

The spammers have been reading your release notes. This week some other feature marks junk, and they aren’t telling which. “Junk if it says FREE” is now a doorstop, but a learner can simply be trained again.

You choose its hypothesis class and how many messages get labelled, and **your budget is 12 labels**. Whichever feature they pick, you want true risk under 1%, and not by luck: the chance that a wrong hypothesis is still consistent must be under 1% too. (In the classes built from one or two features, every wrong one misses at least a quarter of the mail, so there “under 1%” means exactly the right one.)

Two new classes are on the menu. The small one has one feature, but only among the first three. The big one has the ten one-feature hypotheses **and** every pair \(h_j \wedge h_k\). The sign \(\wedge\) means “and”: the pair says junk only when features \(j\) and \(k\) are both present. So on 1010, “FREE and unknown sender” says junk, and “FREE and has a link” says keep. That’s \(10 + 45 = 55\) hypotheses, the 45 being \(\binom{10}{2} = 10 \cdot 9 / 2\), the number of ways to pick two features out of ten.

The big one can say everything the spammers can do. Surely it can’t lose? Place your bet, and then press the button.

[[lab-act2]]

### Lost? Here’s why

(Haven’t pressed it yet? Go on. Losing first is half the fun.) The big class does contain the truth. The trouble is that its impostors aren’t all alike, and some are much better liars. Take the smallest case. Say F marks junk, and put two suspects side by side: L on its own, and the pair “F and L”, which has the truth inside it.

| F | L | truth: F | impostor: L | impostor: F and L |
|---|---|---|---|---|
| 0 | 0 | keep | keep | keep |
| 0 | 1 | keep | junk, wrong | keep |
| 1 | 0 | junk | keep, wrong | keep, wrong |
| 1 | 1 | junk | junk | junk |

The loner is wrong in two rows of four. The pair is wrong in only one: it’s telling half the truth, so it’s much harder to catch. In general, say the junk feature is \(j^*\) and the pair is \(h_{j^*} \wedge h_k\). It disagrees with the truth only when \(j^*\) is present and \(k\) is absent, a quarter of the messages. So it survives each label with chance \(3/4\), not \(1/2\).

Now count the suspects. Ten features make 45 pairs. In 9 of them \(j^*\) is one of the two, and those are the slow ones. The other 36 pairs, and the 9 single features that are simply wrong, are all wrong half the time, like L.

These survivals aren’t independent, so we can’t multiply. The union bound doesn’t mind: add up every suspect’s own chance, which can only overcount. Writing \(\mathbb P[\dots]\) for the chance of what’s in the brackets, with 9 slow ones and \(9 + 36 = 45\) fast ones:

::: formula
\[ \part{event}{\mathbb P[\text{some impostor survives}]} \part{le}{{} \le {}} \part{ceiling}{\part{slow}{9 \left(\tfrac{3}{4}\right)^m} + \part{fast}{45 \cdot 2^{-m}}}. \]

```python
for m in (10, 20):
    slow = <<slow|9 * 0.75**m>>
    fast = <<fast|45 * 0.5**m>>
    print(m, round(<<ceiling|slow + fast>>, 4))
```

```text
10 0.5508
20 0.0286
```

- slow: The nine slow liars are the pairs that contain the true feature. Each gets through one label with chance \(3/4\), so through \(m\) labels with chance \((3/4)^m\), and there are nine of them.
  Here: at \(m = 10\) that’s \(9 \cdot 0.056 \approx 0.51\).
- fast: The forty-five fast ones are each wrong half the time, so each survives with chance \(2^{-m}\).
  Here: \(45/1024 \approx 0.044\).
- ceiling: Add the two crowds together.
  Here: \(0.5508\) at \(m = 10\).
- le (no code): It says “at most” because adding chances counts a run twice when two impostors survive it together. That overlap can only make the sum too big, and this is the union bound.
  Here: at \(m = 10\) the true chance is no more than \(0.5508\).
- event (no code): This is what you actually want to know: the chance that at least one impostor is still standing. The program doesn’t compute it, only its ceiling.
  Here: at most about \(55\%\) with 10 labels.
- all: The danger is at most the slow crowd plus the fast crowd.
  Here: \(0.5508\) with 10 labels and \(0.0286\) with 20.
:::

**Nine slow liars at \(3/4\), plus forty-five fast ones at \(1/2\), put a ceiling on the danger.**

Even at 20 labels, the ceiling still allows almost a 3% chance of a coincidence, and you have 12. Now you know who you’re up against, so [go back up to the lab](#challenge) and win. Count the suspects in each class before you spend a single label.

::: fold Stuck? How many labels each class needs
- **One feature of ten:** \(9 \cdot 2^{-m} \le 0.01\) first holds at \(m = 10\), inside your budget.
- **One or two features:** the ceiling \(9 (3/4)^m + 45 \cdot 2^{-m}\) first drops under 1% at \(m = 24\), twice your budget.
- **The first three:** no number of labels helps, if the spammers pick one of the other seven.
- **Anything goes:** only seeing the messages themselves tells it anything about them.
:::

## Recap

::: recap
- Acing the examples (empirical risk 0) says nothing by itself about new messages (true risk).
- Allow every hypothesis, and on each unseen message the survivors split half and half.
- A bias, a restricted hypothesis class fixed before you see data, is what breaks the tie. The rat has one; the pigeon doesn’t.
- Coincidences still happen. In a small class they die off exponentially fast as the examples come in.
:::

## The next bug

Count what you did. You shipped a filter that knew nothing, worked out why, saw that eight labels alone could never have saved it, and beat the spammers on a dozen clicks. The inbox is quiet.

It’s quiet for about a minute. Your manager is at the door, looking pleased, which is never good. “Loved the ten features. The real system has thirty. You can have a few hundred labels.” Behind the manager, the impostors are lining up again, and this time there are far more of them. Which hypothesis classes can you still afford? And when one of them hands you a perfect score, how will you know it isn’t a pigeon?

## Still not tired?

The inbox and the manager can wait. Everything below is extra helpings, in any order.

### Concept check

Write something down before you peek. A wrong answer with a reason beats a right one without.

**1. The rat meets the hoarder.** There are finitely many tastes, and sooner or later each one turns up both by day and by night. Food is bad exactly when it’s eaten at night. The rat judges by taste alone: one illness, and it refuses that taste for good. Its neighbor, the hoarder, remembers every meal (taste and time together) with what happened, and calls any meal it has never had safe. After a very long time, which meals does each still get wrong? Which failure is the rat’s?

::: fold Check your answer to question 1
The hoarder gets none wrong: with finitely many meals, it has eventually had them all. The rat ends up refusing every taste, since each has made it ill some night, so it’s wrong on every daytime meal, and very hungry. That’s the rat’s failure, a class that misses the truth: no taste means “night”, and more meals can’t add it.
:::

**2. A third button.** Your users now have “junk”, “keep” and “later”, so there are three labels. \(S\) has \(k\) different messages with labels that don’t conflict, and \(x'\) isn’t one of them. In the proof with two labels, survivors came in twins. What replaces the flip? How many survivors are there, and what share of them says “later” at \(x'\)? And what’s the count if the same message was labelled both junk and keep?

::: fold Check your answer to question 2
Instead of flipping the label at \(x'\), rotate it: junk to keep, keep to later, later to junk. The result still fits \(S\), and you can always rotate back, so nothing is lost or counted twice. The survivors come in triplets. There are \(3^{|\mathcal X| - k}\) of them, and exactly a third says “later” at \(x'\). With a message labelled both ways, no hypothesis fits: the count is 0.
:::

**3. Twenty features.** Now \(d = 20\), \(\mathcal D\) is uniform on \(\{0,1\}^{20}\), and the truth is one of the twenty one-feature hypotheses. Extend Proposition 2, the one about how long a coincidence survives. What’s the smallest \(m\) for which your bound guarantees that the chance **any** wrong one-feature hypothesis survives is at most 0.001? After that many examples, what fraction of all messages can the memorizer possibly have seen?

::: fold Check your answer to question 3
There are 19 impostors, each surviving with chance \(2^{-m}\) and independently, so the chance that any survives is \(1 - (1 - 2^{-m})^{19} \le 19 \cdot 2^{-m}\). You need \(2^m \ge 19{,}000\): \(2^{14} = 16{,}384\) falls short, so \(m = 15\). The memorizer has then seen at most 15 of \(2^{20} = 1{,}048{,}576\) messages, about 0.0014%. Fifteen labels against a million messages: that’s what a good bias buys.
:::

### The two learners as code

Both are tiny. One is a hash map. The other crosses names off a list, and you’ll be making that move, keeping from a fixed class whatever still fits, all course long.

::: fold Pseudocode and what it costs
Each learner takes a training sequence \(S\) of \(m\) examples over \(d\) features.

```
Memorize(S):
  table ← empty hash map
  for i = 1..m:
    table[x_i] ← y_i
  return h(x) = table[x] if x in table, else 0

ConsistentFeature(S):
  alive ← {1, ..., d}
  for i = 1..m:
    for j in alive:
      if x_{i,j} ≠ y_i: remove j from alive
  if alive is empty: return FAIL
  j ← a uniformly random element of alive
  return h(x) = x_j
```


Here \(x_{i,j}\) is feature \(j\) of the \(i\)-th message.

**Memorize** takes \(O(md)\) time to build, since hashing each \(d\)-bit message costs \(O(d)\), and \(O(md)\) space. Each prediction costs \(O(d)\) expected time. It’s fast, it’s cheap, and its failure has nothing to do with computation. With \(d = 4\) features, it’s choosing among \(2^{16} = 65{,}536\) hypotheses. With any \(d\), there are \(2^d\) messages with one free label each, so \(2^{2^d}\) hypotheses. And Proposition 1 says the examples leave every unseen label balanced among them. So whatever it says off the training sequence is decided by its tie-breaker, not by the data.

**ConsistentFeature** takes \(O(md)\) time and \(O(d)\) space for the set of survivors. It’s the simplest case of searching a fixed class \(\mathcal H\) for a hypothesis that does well on \(S\). Later on it gets a name, empirical risk minimization. For a finite class, the brute-force version costs \(O(m \cdot |\mathcal H|)\) hypothesis evaluations, which is fine for four hypotheses and hopeless for \(2^{2^d}\). A class can also be too big to search, however many labels you have. That fight comes later.

:::

::: fold Build it yourself
Only the Python standard library:

```python
import itertools
import random

S = [((1, 1, 1, 1), 1), ((0, 0, 0, 0), 0), ((1, 1, 1, 0), 1),
     ((1, 0, 1, 1), 1), ((0, 0, 0, 1), 0), ((0, 1, 0, 0), 0),
     ((1, 1, 0, 1), 1), ((0, 0, 1, 0), 0)]

def f(x):
    return x[0]

def memorize(S): ...
def consistent_feature(S, d, rng): ...
def true_risk(h, f, d): ...

if __name__ == "__main__":
    assert true_risk(memorize(S), f, 4) == 0.25
    assert memorize(S)((0, 0, 1, 1)) == 0
    h = consistent_feature(S, 4, random.Random(0))
    assert true_risk(h, f, 4) == 0.0
    h = consistent_feature(S[:6], 4, random.Random(1))
    assert true_risk(h, f, 4) in (0.0, 0.5)
```

1. Implement the three functions, where `S` is a list of `(x, y)` pairs, `x` is a tuple of `d` bits, and `true_risk` averages mistakes over all \(2^d\) messages.
2. Reproduce the survivor table from “A bias, one example at a time” and the memorizer’s true risk of 0.25.
3. For \(d = 4\), draw \(S\) at random 100,000 times for each \(m\) from 1 to 10, and measure how often some wrong one-feature hypothesis is still consistent. Plot it against \(1 - (1 - 2^{-m})^3\), or print the two side by side.
4. Repeat for \(d = 10\). Predict the formula first.
:::

::: fold Build it yourself: one solution
Try your own first. A solved assert feels much better than a copied one.

```python
import itertools

def memorize(S):
    table = dict(S)
    return lambda x: table.get(x, 0)

def consistent_feature(S, d, rng):
    alive = [j for j in range(d)
             if all(x[j] == y for x, y in S)]
    if not alive:
        return None
    j = rng.choice(alive)
    return lambda x: x[j]

def true_risk(h, f, d):
    X = list(itertools.product([0, 1], repeat=d))
    return sum(h(x) != f(x) for x in X) / len(X)
```

For task 2, loop over `S[:i]` and print the features still alive: you should get the table’s column back. For tasks 3 and 4, your measured frequencies should hug \(1 - (1 - 2^{-m})^{d-1}\), so the exponent is 3 for \(d = 4\) and 9 for \(d = 10\).
:::

::: broccoli
An assert fails? Read which one. The first two are the memorizer: its true risk, and then 0 for a message it has never seen (the risk alone can’t tell, since four unseen messages are junk and four aren’t). The other two test consistent-feature and `true_risk`. (Compare `x[j]` with the label `y`, not with `x[0]`. These asserts won’t catch that, because here the two are equal, but a learner doesn’t get to know which feature is real.)
:::

### What people get wrong

**“It’s right on all the training data, so ship it.”** “We did. Remember the phone?”

**“A bias is a flaw. Let’s remove it.”** “Then it learns nothing about a message until it has seen it.” The danger is a *wrong* bias, and the same one can be right in one world and wrong in another.

**“Our bias is good, so a few examples will do.”** “If they arrive at random: with high probability, never for certain.”

### Off duty

Why not skip all this and write the rule by hand? Try writing one for “this email is sarcastic”. I’ll wait.

::: cauliflower
Nothing below is needed for what comes next. Open whatever you’re nosy about.
:::

::: fold Why learn it at all?
When you know how to do something but can’t write it down as steps, as with that sarcastic email or with telling your handwriting from a friend’s, the job is **too complex to program**. Some jobs no human can even attempt, like spotting the one odd login among a billion, or guessing from a data center’s logs which disk dies tonight.

The other reason is **adaptivity**. Code does tomorrow exactly what it did yesterday, while the spammers, for one, don’t. A learner can be trained again on this week’s mail.
:::

::: fold The kinds of learning
Change one thing about your mail room and you get a different kind of learning.

**Your users stop clicking.** You have a mountain of mail and not one label. You can still pile up look-alikes (**clustering**) or fish out the oddballs (**anomaly detection**). That’s **unsupervised** learning. With the clicks, it was **supervised**: the examples carried an answer that new messages don’t. And there’s a middle case, **reinforcement learning**: your filter files mail all week, and on Friday somebody says “good week” or “bad week”. Which of its thousand decisions earned that?

**The spammers write your examples.** Now somebody hand-picks them to mislead you: an **adversarial** teacher. Nobody can pick a nastier sequence than one who is trying, so survive that and you’ve survived any order of mail. A **helpful** teacher picks examples that make your life easy. Plain indifferent nature just lets mail happen at random, which is the **statistical** setting: random draws, like the ones in our labs.

**The filter may ask.** It gets to tap a user on the shoulder about the one message that puzzles it, even a message it made up as a test. That’s an **active** learner. Yours takes what arrives: **passive**.

**There’s no time to study first.** Each message must be labelled as it lands, and the truth comes afterwards. That’s **online** learning, where every early mistake is paid for. Studying a pile first and answering later is **batch** learning.

[[diagram:taxonomy]]

Your filter, and most of this course, live in one corner: **supervised statistical batch learning with a passive learner**. Clustering and online learning get their turn later on.
:::

::: fold Where learning theory sits
It lives in computer science, with busy neighbors. Spammers who fight back bring in game theory. Hunting for the best hypothesis is optimization. “How many bits does it take to write this one down?” is information theory. And every “probably” is paid for by mathematics and statistics.

**Isn’t this just artificial intelligence?** You can file it there. But the old dream of AI was a machine that acts like a clever person, and this is after something else: getting a computer to dig out what no person could, like a pattern spread over a million messages.

**Isn’t it just statistics?** Close cousins. We try to assume as little as possible about where the data comes from (ideally nothing, a **distribution-free** guarantee). We want a promise for the number of labels you actually have, not for what happens as data piles up forever. The hunch is the learner’s job: nobody walks in with “night mail is junkier” to be tested. And it all has to run on a machine, before the next mail arrives.
:::
