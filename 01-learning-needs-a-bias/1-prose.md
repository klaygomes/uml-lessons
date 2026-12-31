# Learning Needs a Bias

## The filter that learned nothing

Your new mail filter just sent in its first report, and it’s beautiful: **100%**. Every single message your users had labelled, it gets right. Not one mistake.

Then your phone starts buzzing. The inbox is full of junk! Prize draws, fake invoices, “FREE” in capital letters. You check the messages the filter had never seen before, and there it’s right about as often as a coin.

Welcome to the mail room. Your company gets thousands of messages a day, and a good share of them are junk. Your job, for this whole course, is to build the learner behind the mail filter: people in the company label some messages by hand, clicking “junk” or “keep”, and the learner looks at those and comes up with a way to label all the others.

You shipped version one last week, and you were rather proud of it. It remembers every message a user has ever labelled, and when one of them arrives again, it gives back the user’s label. When a message it has never seen arrives, it plays safe and says “keep”.

So how can a program be perfect on everything it was shown and useless on everything else? And what would it even mean to do better? Don’t answer yet. It’s the very first question of learning theory, and two animals have been working on it for us.

## A rat, a pigeon, and a feeder

First, the rat. Rats don’t trust food they don’t know. Offered something new, a rat nibbles a tiny bit and waits. If it gets ill, it will often pin the blame on that food and leave it alone from then on. One bad evening is enough. This is called **bait shyness**.

And it isn’t just remembering one meal. The rat will turn down pieces it has never met, as long as they smell and taste like the guilty one. Using past examples to label new ones is called **generalization**, and it’s the heart of learning.

Hold your version one up against that. A filter that stores what users marked as junk, and flags a new message only when it matches a stored one exactly, is **learning by memorization**. It does learn from experience, but it has nothing to say about a message it hasn’t seen. A smarter filter would notice what the junk has in common, say some words that keep showing up, and try those on new mail.

Guessing a general rule from particular cases has a catch, though. It’s called **inductive reasoning**, and it can lead you somewhere silly. Enter the pigeon.

The psychologist B. F. Skinner put hungry pigeons in a cage with a feeder that dropped food at regular intervals, whatever the birds were doing. When the first food dropped, each pigeon happened to be doing *something*: pecking, say, or turning its head. The bird tied the food to that action and did more of it. So it was probably doing it again when the next food arrived, which tied the knot even tighter. Skinner called this superstition. Picture a pigeon turning its head with great conviction, waiting for a lunch that was coming anyway.

The pigeons generalized too, but from a coincidence.

So both animals learned from examples, and both ended up with a rule that fits what they saw. One rule is useful and the other is nonsense. What did the rat have that the pigeon didn’t? Keep that question in your pocket, because your filter is in trouble of the same family.

## A world small enough to hold in your hand

The real mail room has far too many possible messages to think about, so let’s shrink it until it fits on a napkin. Every message is described by just four yes/no **features**:

- F: the subject says “FREE”.
- L: the message has a link.
- U: the sender is unknown.
- N: it was sent at night.

We write a message as four bits, in that order. So 1011 means: says “FREE”, no link, unknown sender, sent at night. Four bits give exactly \(2^4 = 16\) possible messages. We’ll call the set of all of them \(\mathcal X\), the **domain set**. Every message gets a label from \(\mathcal Y = \{0, 1\}\), where 1 means junk and 0 means keep.

Now a secret that we know and the learner doesn’t: in this little world, a message is junk exactly when its subject says “FREE”. The other three features are pure noise. We’ll call this true labelling \(f\), so \(f(x)\) is the first bit of \(x\).

Your users label eight messages. One labelled message is an **example**, written \(z = (x, y)\): a message \(x\) and its label \(y\). The examples, in the order the learner sees them, form the **training sequence** \(S = (z_1, \dots, z_8)\). (People often say “training set”, but it’s a sequence: order matters, and repeats are allowed.) Here it is.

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

So the memorizer has two very different report cards: one for the eight messages it was shown, and one for all sixteen. Both deserve a name.

The **empirical risk** \(L_S(h)\) is the fraction of the training examples that \(h\) gets wrong. Try it by hand on “unknown sender means junk”, which we’ll call \(h_U\), using only examples 6, 7 and 8. It’s right on 0100, wrong on 1101, wrong on 0010. So \(2/3\). In symbols, for any hypothesis and any \(m\) examples:

\[ L_S(h) = \frac{1}{m} \left| \{ i \in [m] : h(x_i) \neq y_i \} \right|. \]

Inside out: collect the positions \(i\), from 1 to \(m\), where the answer of \(h\) differs from your users’ label, count them (that’s the bars), and divide by \(m\). **It’s the fraction of your labelled examples that \(h\) gets wrong.**

The **true risk** \(L_{\mathcal D}(h)\) is the score you really care about:

\[ L_{\mathcal D}(h) = \mathbb P_{x \sim \mathcal D}\left[ h(x) \neq f(x) \right]. \]

Here \(\mathcal D\) says how often each message arrives, \(x \sim \mathcal D\) is a fresh message drawn that way, and \(\mathbb P[\dots]\) is the chance of what’s inside the brackets. **It’s the chance that \(h\) mislabels the next message to arrive.** On the napkin all 16 messages are equally likely, so it’s just “wrong ones out of 16”. For the memorizer that’s \(4/16 = 0.25\), while its empirical risk is a spotless 0.

A hypothesis with empirical risk 0, one that agrees with every example, is called **consistent**. The memorizer is consistent. Lot of good that did us.

::: fold Both formulas, symbol by symbol, with Python
**The empirical risk**, \(L_S(h) = \frac{1}{m} |\{ i \in [m] : h(x_i) \neq y_i \}|\), from the inside out.

- \([m]\) is shorthand for the list of positions \(\{1, 2, \dots, m\}\): example 1, example 2, up to example \(m\).
- \(h(x_i) \neq y_i\) asks one yes/no question about example \(i\): does the hypothesis’s label for message \(x_i\) differ from the label \(y_i\) your users gave it? “Yes” means a mistake.
- The braces \(\{ i \in [m] : \dots \}\) collect every position where the answer is yes. Read the colon as “such that”: the set of positions \(i\) such that \(h\) gets example \(i\) wrong.
- The vertical bars \(|\cdot|\) around a set mean “how many elements it has”. So \(|\{\dots\}|\) is the number of mistakes.
- Dividing by \(m\) turns that count into a fraction, so \(L_S(h)\) is always between 0 and 1.
- The subscript \(S\) in \(L_S\) says which messages are being scored: the training sequence and nothing else.

Take all eight examples and \(h_U\). It’s right on examples 1 to 6, then misses example 7 (1101: known sender, but junk) and example 8 (0010: unknown sender, but keep). The set of mistakes is \(\{7, 8\}\), its size is 2, and \(L_S(h_U) = 2/8 = 0.25\).

**The true risk.** Written in full it’s \(L_{(\mathcal D, f)}(h)\), because it depends on both.

- \(f\) is the true labelling, the rule your users follow in their heads; \(f(x)\) is the label that message \(x\) really deserves.
- The subscript \((\mathcal D, f)\) records that the score depends on both. When \(f\) is clear from context, as it is throughout this lesson, we shorten it to \(L_{\mathcal D}(h)\).
- \(x \sim \mathcal D\) reads “\(x\) is drawn from \(\mathcal D\)”: a fresh message arrives at random, with each message as likely as \(\mathcal D\) says.
- \(\mathbb P[\dots]\) is the probability of the event inside the brackets. Here the event is \(h(x) \neq f(x)\): \(h\) gets that fresh message wrong.

You’ll also meet it under the names generalization error and true error. On the napkin every message has probability \(1/16\), and \(h_U\) disagrees with the truth on 8 of the 16 messages, so its true risk is \(8/16 = 0.5\).

The two formulas look alike on purpose. One counts mistakes on the messages you happened to label, the other weighs mistakes over every message that could ever arrive. The whole course is about when you can trust the first to tell you about the second. Here they are side by side:

```python
from itertools import product

f = lambda x: x[0]
h_U = lambda x: x[2]
bits = ["1111", "0000", "1110", "1011",
        "0001", "0100", "1101", "0010"]
S = [(tuple(map(int, b)), int(b[0])) for b in bits]
mistakes = [i for i, (x, y) in enumerate(S, 1) if h_U(x) != y]
L_S = len(mistakes) / len(S)
X = list(product([0, 1], repeat=4))
L_D = sum(h_U(x) != f(x) for x in X) / len(X)
print(mistakes, L_S, L_D)
```

It prints `[7, 8] 0.25 0.5`: \(h_U\) looks only a little wrong on the examples, and is in fact wrong on half of all mail.

**The whole setting on one page.**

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

Here’s the question that cracks the whole thing open.

::: think
The memorizer’s hypothesis fits all eight labels. It’s one consistent hypothesis. How many others are there? A handful? Dozens? Make a guess before you count.
:::

A hypothesis on our tiny world picks a label for each of the 16 messages, so there are \(2^{16} = 65{,}536\) of them. Each example throws out every hypothesis that disagrees with it, which is exactly half of those still standing. After all eight, the survivors number

\[ 2^{16 - 8} = 2^8 = 256. \]

Two hundred and fifty-six! They agree on the eight seen messages, and between them they cover every possible way of labelling the other eight. One of them is the truth. One is your memorizer. One gets every unseen message exactly backwards, and it’s just as proud of its record as the others.

[[diagram:funnel]]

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
Notice what the proposition does *not* say. It doesn’t say that every learner must fail: one whose tie-breaker happens to match the truth gets lucky. Turning “nothing to go on” into “for every learner there is a world where it fails” is the **No-Free-Lunch theorem**, and this counting is its seed.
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

Play with it in a bigger world. The lab has ten features, so 1,024 possible messages, and a hidden junk feature that nobody tells you. You watch two learners: the memorizer, and one that only believes in ten simple hypotheses, \(h_1, \dots, h_{10}\), where \(h_j\) says junk exactly when feature \(j\) is present. A wrong hypothesis that still agrees with every example so far is an **impostor**. Make your guess, and the slider drops to 4 examples, where impostors are still alive. Then drag it up one step at a time and watch them die.

[[lab]]

## What the rat knows

The psychologists Garcia and Koelling went back to the rats, and what they found is wonderfully specific. Follow a new food with an electric shock instead of nausea, and the rats don’t learn to avoid the food, even after many tries. Follow a *sound* with nausea, and they don’t learn to avoid the sound. Taste and nausea? They connect those readily. Some other coincidences in time, like these two, they pass over, however often they repeat.

Sounds like a defect, doesn’t it? Let’s ask the two animals.

::: talk
**Pigeon:** A sound, then a bellyache, again and again, and you shrug? That’s closed-minded. I consider *everything*.

**Rat:** I know. You turned your head once, food showed up, and you’ve been turning it ever since.

**Pigeon:** It fits the data!

**Rat:** So does a lot of nonsense. Where I live, sounds hardly ever give anybody a bellyache, so never blaming them costs me nothing. And no sound can ever fool me into thinking it made me sick.

**Pigeon:** And if one day a sound really does?

**Rat:** Then I’ll never find out. The surer I am before I start, the fewer meals I need, and the less I can change my mind.
:::

The rat was born knowing where to look. That’s the whole lesson, so let’s give it its name. A learner’s **inductive bias** is the prior knowledge it brings before the first example: which explanations it’s even willing to consider. The pigeon has none to speak of, so whatever it happened to be doing becomes the explanation.

How do you put a bias into a program? You fix, in advance, a **hypothesis class** \(\mathcal H\): the set of hypotheses the learner is allowed to return. It looks at the examples, returns a hypothesis from \(\mathcal H\) that fits them, and never strays outside.

So your memorizer is the pigeon. It does make a choice, since it always says keep to a message it hasn’t seen. But that’s a tie-breaker, not knowledge: nothing in it has anything to do with junk. Its class was everything: all 65,536 hypotheses were on the table.

A bias has a price. The stronger it is, the fewer examples you need, and the less flexible your learner becomes. And you can’t dodge it: some bias is unavoidable. The precise version of that claim is the **No-Free-Lunch theorem**, and we’ll prove it later on.

## A bias, one example at a time

Let’s give your learner a bias and watch it work. It gets only four hypotheses, one per feature, and each one simply copies its feature as the label. “Unknown sender means junk” is \(h_U\): on 1011 it reads the U bit, sees 1, and says junk. In symbols, with \(x_j\) for the bit of feature \(j\) in message \(x\):

\[ \mathcal H_1 = \{ h_F, h_L, h_U, h_N \}, \qquad h_j(x) = x_j. \]

**\(h_j\) answers with feature \(j\).** Our new learner, call it **consistent-feature**, keeps the ones that agree with every example and returns one of them at random. It has to pick blindly: it has no idea which feature is the real one. Since the truth \(h_F\) is in the class, at least one always survives.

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

Python can replay the table. Each example keeps only the features whose bit matches its label, and each one also halves the count of all hypotheses.

```python
bits = ["1111", "0000", "1110", "1011",
        "0001", "0100", "1101", "0010"]
S = [(tuple(map(int, b)), int(b[0])) for b in bits]
H_1 = {"F": 0, "L": 1, "U": 2, "N": 3}
alive = set(H_1)
for i, (x, y) in enumerate(S, 1):
    alive = {j for j in alive if x[H_1[j]] == y}
    print(i, "".join(sorted(alive, key=H_1.get)),
          2 ** (16 - i))
```

It prints the two survivor columns row by row, from `1 FLUN 32768` down to `8 F 256`.
:::

So you can fail like the pigeon, or like the rat.

- **The pigeon’s failure: a class too large for the examples.** So many hypotheses fit that a coincidence can win. The memorizer is the extreme case. More examples, or a smaller class that still holds the truth, cure it (the memorizer would need to see nearly every message).
- **The rat’s failure: a class that misses the truth.** Drop the rat into a world where sickness really is announced by a click, and it’ll never learn that. No number of examples helps, because the right hypothesis was never let in.

Later on, these two turn into a precise tradeoff.

## How long does a coincidence last?

I have a confession. I chose those eight examples so that the impostor would last. If your users picked messages at random, how often would it happen? This one you can work out yourself, and it tells you how many labels buy how much safety.

Start with one impostor, U, and one random message. U agrees with F half the time. With two messages there are four equally likely stories (agree and agree, agree and miss, miss and agree, miss and miss), and U survives only the first: \(1/4\). With \(m\) messages, \(1/2^m\).

Now all three impostors, L, U and N, on one message. Each is caught with chance \(1/2\), all three at once with chance \(1/8\), so at least one is still standing with chance \(7/8\).

This is the steepest stretch of the page, so the first time through, the bold sentence under the formulas is all you need. For \(m\) messages the same moves give the next statement. Two signs in it: \(S \sim \mathcal D^m\) means that the \(m\) messages are drawn **independently and identically distributed** (i.i.d.), each from the same \(\mathcal D\) and none influencing another, and \(\exists j\) reads “there exists a \(j\)”.

**Proposition 2 (how long a coincidence survives).** Let \(S \sim \mathcal D^m\) in our tiny world. For each wrong hypothesis \(h_j \in \{h_L, h_U, h_N\}\),

\[ \mathbb P_{S \sim \mathcal D^m}\left[ L_S(h_j) = 0 \right] = 2^{-m}, \]

and the probability that at least one of the three survives is

\[ \mathbb P\left[ \exists j \in \{L, U, N\} : L_S(h_j) = 0 \right] = 1 - \left(1 - 2^{-m}\right)^3 \le 3 \cdot 2^{-m}. \]

**Each impostor survives \(m\) random examples with chance \(2^{-m}\), and the chance that any of the three survives is at most three times that.** At \(m = 6\) it’s about \(4.6\%\).

The trick of the proof: fix the F bit. L, U and N are three separate fair coins, so “matches F or not” is three separate fair coins too. That’s true when F is 0 and when F is 1, so it’s true always. Multiply across coins and across messages, and you’re done.

::: fold The full proof, in six steps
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
Put numbers in. With six random examples, the chance that some impostor is still consistent is \(1 - (63/64)^3 \approx 4.6\%\). With eight, it’s \(1.167\%\), and the bound \(3/256\) is \(1.172\%\), almost exactly the same. Each extra example roughly halves the danger.
:::

::: fold The independence argument, carefully
This shows why the three events “L survives”, “U survives” and “N survives” are independent, although all three compare against the same F bit.

First, within one message. Define three agreement bits, \(b_j = \mathbb 1[x_j = x_F]\), using indicator notation: \(\mathbb 1[\text{statement}]\) is 1 when the statement is true and 0 when it is false. Fix the value of \(x_F\). Then each \(b_j\) is a function of \(x_j\) alone, and \(x_L, x_U, x_N\) are independent fair coins, so \(b_L, b_U, b_N\) are independent fair coins. That is a statement about the case \(x_F = 0\) and, separately, the case \(x_F = 1\). But the answer is the same joint distribution in both cases, so it doesn’t depend on \(x_F\), and averaging over \(x_F\) gives it back unchanged: without any conditioning, \(b_L, b_U, b_N\) are independent fair coins.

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

It prints `6 0.0471 0.0461 0.0469` and `8 0.0118 0.0117 0.0117`: the simulation lands close to the exact value. At \(m = 6\), random noise even pushes it a hair past the bound, which limits the true chance, not one experiment. Look at what `impostor_survives` checks: hypothesis \(h_j\) survives when bit \(j\) equals the F bit on every message, which is exactly the event \(L_S(h_j) = 0\).
:::

The simple bound is the handy one. Want less than a 1% chance of any impostor among your three? You need \(3 \cdot 2^{-m} \le 0.01\), so \(2^m \ge 300\). Double until you get there: 256 is too small, 512 will do, so \(m = 9\).

The bound is just the number of wrong hypotheses, times a factor that halves with every example. That rests on the **union bound**: the chance that at least one of several events happens is at most the sum of their chances. So with more impostors, each wrong on half the messages, put their number where the 3 is. A smaller class has fewer impostors to get rid of, and needs fewer examples. The general version, for any finite class and any distribution, is the first real theorem of the course, and it comes next time.

::: romanesco
When somebody promises you a guarantee about learning from random examples, listen for the word “probably”. It’s in there, even when they mumble it.
:::

## Fix the bug

The spammers noticed. This week, junk no longer says “FREE”. Some other feature marks it, and nobody knows which. A hand-written “junk if it says FREE” would be dead in the water. A learner can chase them: you just train it again on fresh examples.

In the lab below you choose two things: the hypothesis class the learner searches, and how many messages your users label. Every label costs a real person a click, and **your budget this week is 12 labels**. You’re after a filter whose true risk is under 1% on fresh messages, and not by luck: the chance that a wrong hypothesis is still consistent must be under 1% too.

There are two newcomers on the menu. One is narrower: one feature, but only among the first three. Small is cheap. Is it safe?

The other is bigger. Besides the ten one-feature hypotheses, it has every pair \(h_j \wedge h_k\). The sign \(\wedge\) means “and”: the pair says junk only when features \(j\) and \(k\) are both present. On 1010, “FREE and unknown sender” says junk, and “FREE and has a link” says keep. That’s 10 singles plus \(\binom{10}{2} = 10 \cdot 9 / 2 = 45\) pairs (“10 choose 2”, the number of ways to pick two features), so 55 hypotheses.

It contains the truth. But its impostors aren’t all alike, and that’s the twist. Look at the smallest case. Say F is the junk feature, and compare a lonely impostor, L, with a pair that has the truth inside it, F and L.

| F | L | truth: F | impostor: L | impostor: F and L |
|---|---|---|---|---|
| 0 | 0 | keep | keep | keep |
| 0 | 1 | keep | junk, wrong | keep |
| 1 | 0 | junk | keep, wrong | keep, wrong |
| 1 | 1 | junk | junk | junk |

The lonely impostor is wrong in two rows of four. The pair is wrong in only one: it’s half right already, so it’s harder to catch. In general, say the junk feature is \(j^*\) and the pair is \(h_{j^*} \wedge h_k\). It disagrees with the truth only when \(j^*\) is present and \(k\) is absent, a quarter of the messages. So it survives each example with probability \(3/4\), not \(1/2\). (A pair *without* the junk feature is wrong on half the messages, like a single.) Here’s the whole zoo:

| impostor | how many | survives one example with chance |
|---|---|---|
| pair containing \(j^*\), the slow kind | 9 | \(3/4\) |
| wrong single feature, fast | 9 | \(1/2\) |
| pair without \(j^*\), fast | 36 | \(1/2\) |

These survival events aren’t independent, so we can’t multiply. The union bound still works: add up each impostor’s own survival chance, which can only overcount. That’s 9 slow ones and \(9 + 36 = 45\) fast ones:

\[ \mathbb P[\text{some impostor survives}] \le 9 \left(\tfrac{3}{4}\right)^m + 45 \cdot 2^{-m}. \]

**Nine slow impostors at \(3/4\), plus forty-five fast ones at \(1/2\), put a ceiling on the danger.** At \(m = 10\) the slow term alone is \(9 \cdot 0.056 \approx 0.51\).

```python
for m in (10, 20):
    print(m, round(9 * 0.75**m + 45 * 0.5**m, 4))
```

It prints `10 0.5508` and `20 0.0286`: even at 20 labels, the bound still allows almost a 3% chance of a coincidence. Before you train anything, work out how many labels each class needs to get under 1%, and hold that next to your budget.

[[lab-act2]]

## The two learners as code

Both are tiny. The memorizer is a hash map, fast and cheap, and it fails for reasons that have nothing to do with speed. Consistent-feature crosses names off a list, and that move, picking from a fixed class whatever fits, is most of the course.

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

**ConsistentFeature** takes \(O(md)\) time and \(O(d)\) space for the set of survivors. It’s the simplest case of searching a fixed class \(\mathcal H\) for a hypothesis that does well on \(S\). Later on it gets a name, empirical risk minimization. For a finite class, the brute-force version costs \(O(m \cdot |\mathcal H|)\) hypothesis evaluations, which is fine for four hypotheses and hopeless for \(2^{2^d}\). A class can be cheap in labels and awful in CPU. That fight comes later.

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

::: broccoli
An assert fails in the build-it challenge? Read which one. The first is the memorizer: a message it has never seen must get 0. The other two test consistent-feature and `true_risk`. (Compare `x[j]` with the label `y`, not with `x[0]`. These asserts won’t catch that, because here the two are equal, but a learner doesn’t get to know which feature is real.)
:::

## What people get wrong

**“It’s right on all the training data, so it works.”** You shipped the counterexample.

**“A bias is a flaw to remove.”** It’s the other way round. Without one you learn nothing about a message until you’ve seen it. The real danger is a *wrong* bias, a class with nothing close to the truth in it, and the very same bias can be right in one world and wrong in another.

**“With a good bias, a few examples are enough.”** Enough with high probability, never for certain.

## Recap

::: recap
- Acing the examples (empirical risk 0) says nothing about new messages (true risk) by itself.
- Allow every hypothesis, and on each unseen message the survivors split half and half.
- A bias, a hypothesis class fixed before you see data, is what breaks the tie. The rat has one; the pigeon doesn’t.
- Coincidences still happen. In a small class they die off exponentially fast as the examples come in.
:::

Your filter works again. The next three sections are for readers who still have coffee.

## Why learn it at all?

::: cauliflower
Nothing here to prove. It’s a map of the neighborhood, so put your feet up.
:::

You could write “junk if the subject says FREE”, ship it, and go to lunch. When is it worth making a program learn instead?

First, when the job is **too complex to program**. Try writing down how you spot a friend’s face in a crowd! You do it all day and can’t say how, and the same goes for understanding speech or driving a car. Then there are jobs no person could do at all, because the data is far too big and tangled to read: genomes, weather, hospital records, telescope images, web search, online shops.

Second, **adaptivity**. A program stays the way you wrote it, but the world doesn’t. Handwriting differs from writer to writer, voices from speaker to speaker, and junk changes the moment you block it. A learner can be trained again. Your hand-written rule will just sit there.

## Kinds of learning

Learning turns experience into expertise, and four questions sort out what kind you’re doing.

[[diagram:taxonomy]]

**Do the answers come with it?** In **supervised** learning the experience carries something the new messages lack, your users’ clicks, and the learner’s job is to fill in that blank. In **unsupervised** learning nobody clicks anything: you get a heap of mail and have to sum it up, say by flagging the odd ones out (anomaly detection) or grouping look-alikes (clustering). **Reinforcement learning** sits in between. You hear only who won a board game, and you’re expected to work out how good every position was.

**Can the learner ask?** A **passive** learner takes what arrives, like your filter. An **active** one can ask for the label of a message it picked, or even wrote itself.

**Is the teacher on your side?** A helpful one chooses examples to teach you. An indifferent one, nature, just lets them happen at random. That’s the **statistical** setting, and it’s what \(S \sim \mathcal D^m\) means. An adversarial one is trying to fool you, hello spammers. It’s also the worst case: whatever survives it can survive any teacher.

**All at once, or as you go?** A **batch** learner studies a pile of examples first and answers afterwards. An **online** learner has to answer while it’s still learning, and pays for its early mistakes.

This course mostly studies **supervised statistical batch learning with a passive learner**. Online learning and clustering come later on.

## Where learning theory sits

It’s a branch of computer science with good friends: mathematics, statistics, information theory, game theory and optimization.

::: questions
**Isn’t this just artificial intelligence?** It can be seen as a branch of it. But it isn’t traditional AI’s project of imitating clever behavior. It’s after the things computers are good at and we aren’t, like finding a pattern across a million messages.

**Isn’t it just statistics?** Close cousins, with different habits.
:::

1. A statistician may walk in with a hunch (“night mail is junkier”) and test it on data. A learner is supposed to come up with the hunch.
2. A learner is a program, so how long it runs matters as much as what it guarantees.
3. Classical statistics often asks what happens as the data grows without end. Here we want a bound for the \(m\) you actually have, like Proposition 2.
4. Statistics often assumes a particular family of distributions. We try to assume as little as possible about \(\mathcal D\), ideally nothing: a **distribution-free** guarantee. How far that can go is a story for later on.

## Concept check

Write your answers down before you move on, with your reasoning, not only the answer.

1. In a new world, food is bad exactly when it’s eaten at night, whatever it tastes like. The rat can only blame tastes. Next to it sits a learner with no bias: it remembers each exact meal (taste and time together) with what happened, and calls any meal it has never had safe. After a very long time, on which meals does each one still go wrong? Which failure is the rat’s, and why can’t more meals rescue it?
2. In the proof of Proposition 1, the map \(\varphi\) flips a hypothesis’s label at one unseen message \(x'\). Explain why \(\varphi\) sends consistent hypotheses to consistent hypotheses, and why it’s a bijection. Then: what happens to the count \(2^{|\mathcal X|-k}\) if \(S\) contains the same message twice, once labelled junk and once labelled keep?
3. Now there are \(d = 20\) features, \(\mathcal D\) is uniform on \(\{0,1\}^{20}\), and the truth is one of the twenty one-feature hypotheses. Extend Proposition 2 to this case. What is the smallest \(m\) for which your bound guarantees that some wrong one-feature hypothesis survives with probability at most 0.001? For comparison, after that many examples, what fraction of all possible messages can the memorizer possibly have seen?

## The next bug

Your manager is at the door. The real mail system has thirty features, not ten, and the people labelling messages are expensive: you can afford a few hundred labels, not thousands. Which hypothesis classes fit that budget? And when the learner hands you a hypothesis that fits all your examples, how sure can you be that its true risk is small? That’s the next lesson.
