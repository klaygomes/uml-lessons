# No Free Lunch

## Theo’s filter that believes everything

You had no answer for Theo, and he didn’t wait for one. On Monday he shipped his own filter, and by noon a user had written in: “Why is FREE CRUISE, CLICK HERE in my inbox?”

Theo isn’t worried. “All your careful hypothesis classes,” he says, “you keep deciding in advance what the learner is allowed to believe. Mine rules nothing out. Every possible way of labelling every possible message is on the table. No bias at all! And don’t tell me it has to see every message there is. It’ll get by on far less mail than that.”

He calls it the **universal filter**, and you have to admit the pitch is good. Every class you’ve picked so far was a bet, and lesson 1 showed what a bad bet costs. A filter that makes no bet can’t lose one.

The cruise got through for a boring reason. Theo’s filter repeats the label of any message it has seen, and says keep to everything new. “Fine,” says Theo, “that guess was lazy. A cleverer learner would get it right.”

Would some learner get *every* task right? Call it a **universal learner**: one learner, and one number of labelled examples \(m\), far fewer than there are messages, that does well whatever the truth turns out to be. If there is one, Theo wins and you can stop fussing over classes. If there isn’t, you owe him a proof.

## A duel on four messages

Shrink the mail room until you can check everything by hand. Two features: F (the subject says “FREE”) and L (there’s a link). That makes four messages, 00, 01, 10 and 11, all equally likely to arrive. Your users label \(m = 2\) of them, picked at random, and the same one can come up twice.

Now a duel. Theo shows you his learner. Then **you** pick the **target** \(f\): the secret rule that says which of the four messages are junk. The target, together with how often each message arrives, is the learning **task**. You’re allowed to study his learner first. That’s the point: you’re hunting for a task where it fails.

His first learner is lesson 1’s memorizer: seen messages get their label back, unseen ones get keep.

::: guess
Which target hurts the memorizer most?

- Everything is keep: That’s a present. It says keep to everything, so it’s never wrong.
- Junk exactly when the subject says FREE: Good instinct, it now misses the FREE messages it hasn’t seen. But the other unseen ones it gets right for free. Can you take that away too?
+ Everything is junk: Yes. Every message it hasn’t seen is now a mistake.
- It makes no difference, it just hasn’t seen enough: How much it has seen is the same for every target. What its guess of keep costs isn’t.

---

With everything junk, the true risk is simply the share of the four messages it hasn’t seen. There are \(4 \times 4 = 16\) equally likely draws of two messages:

| the two draws | how many of the 16 | unseen messages | true risk |
|---|---|---|---|
| the same twice, like 01, 01 | 4 | 3 | 3/4 |
| two different, like 01, 10 | 12 | 2 | 2/4 |

Average over all 16 draws: \((4 \cdot \tfrac34 + 12 \cdot \tfrac24)/16 = 9/16 = 0.5625\). Worse than a coin.
:::

Average the true risk over every draw the learner might get, as you’d do here over all 16, and you have one number for the whole task: how wrong this learner is on new mail, lucky draws and unlucky ones together. It has a name you’ll use all lesson, the **expected true risk**.

Theo patches it. His second learner, **majority**, lets the labels vote: if most of the labels it saw say junk, unseen messages are junk, and otherwise keep. Against “everything is junk” it’s now perfect. So you change targets, to “junk exactly when the subject says FREE”, and count again:

| the two draws | how many of the 16 | majority says, for unseen | true risk |
|---|---|---|---|
| both junk | 4 | junk, wrong on both keep messages | 2/4 |
| both keep | 4 | keep, wrong on both junk messages | 2/4 |
| one of each | 8 | a tie, so keep, wrong on one junk message | 1/4 |

That’s an expected true risk of \((4 \cdot \tfrac24 + 4 \cdot \tfrac24 + 8 \cdot \tfrac14)/16 = 0.375\), and it’s the worst you can do to it. Better than the memorizer’s 0.5625, but you still found a task where it’s wrong more than a third of the time.

“Tougher to break,” says Theo, very pleased. “So on the whole it’s the better learner. Obviously.”

Obviously?

::: /guess

::: fold Rusty on “task”, “true risk” or “ERM”? The reminders, with their formulas
**The task.** A **learning task** is the way labelled mail arrives: a distribution \(\mathcal D\) over pairs \((x, y)\). Here \(x\) comes from the **domain** \(\mathcal X\), the set of every message that could ever arrive, and \(y\) is 1 for junk or 0 for keep.

**True risk.** The **true risk** of a hypothesis \(h\) is the chance that it mislabels the next pair to arrive. Counting a mistake as 1 and a right label as 0 is the **0-1 loss**, the only loss in this lesson.

::: formula
\[ \part{risk}{L_{\mathcal D}(h)} = \part{prob}{\mathbb P_{\part{draw}{(x,y) \sim \mathcal D}}\left[\part{wrong}{h(x) \neq y}\right]}. \]

```python
C = ["00", "01", "10", "11"]
f = dict(zip(C, (0, 0, 1, 1)))
h = dict(zip(C, (0, 1, 0, 1)))
<<risk|L_D>> = <<prob|sum(<<wrong|h[x] != f[x]>> <<draw|for x in C>>) / len(C)>>
print(L_D)
```

```text
0.5
```

- wrong: The mistake: the label \(h\) gives to message \(x\) differs from its true label \(y\).
  Here: \(h\) says junk when there’s a link, and 01 is keep. A mistake.
- draw: A fresh labelled message is drawn from \(\mathcal D\). The code draws nothing, it walks through all four.
  Here: each of 00, 01, 10, 11 with chance \(1/4\).
- prob: The probability of the mistake. Because the four are equally likely, it’s a count divided by 4.
  Here: \(h\) is wrong on 01 and 10, so \(2/4\).
- risk: The score over everything \(\mathcal D\) can send, not only over the examples you hold.
  Here: \(L_{\mathcal D}(h) = 0.5\).
- all: The chance that \(h\) gets a fresh, randomly drawn message wrong.
  Here: half the mail.
:::

**The training sequence** \(S = ((x_1, y_1), \dots, (x_m, y_m))\) holds \(m\) examples drawn **i.i.d.**, independently and identically distributed: each from the same \(\mathcal D\), none influencing another. We write \(S \sim \mathcal D^m\).

**ERM** (lesson 2) returns a hypothesis with the fewest mistakes on \(S\). Over a finite class that contains the truth, \(m \ge \log(|\mathcal H|/\delta)/\varepsilon\) examples bring its true risk to at most \(\varepsilon\) with probability at least \(1 - \delta\). Without the truth in the class, \(m \ge 2\log(2|\mathcal H|/\delta)/\varepsilon^2\) examples bring it within \(\varepsilon\) of the best in the class (lesson 4). Here \(|\mathcal H|\) counts the hypotheses and \(\log\) is the natural logarithm. For all 16 labellings of the four messages with \(\varepsilon = \delta = 0.1\):

```python
import math

size, eps, delta = 2 ** 4, 0.1, 0.1
print(math.ceil(math.log(size / delta) / eps),
      math.ceil(2 * math.log(2 * size / delta) / eps ** 2))
```

It prints `51 1154`. Both guarantees start with “fix a class”. Theo’s question is whether you have to. A class with a guarantee of this kind is what lesson 3 called **PAC learnable**.
:::

## Lab: beat the adversary

Find out, in a slightly bigger world: three features, so eight messages, and \(m = 4\) labels drawn at random. You pick how Theo’s filter labels the messages it hasn’t seen: always keep (that’s the memorizer), always junk, majority, or **nearest**, which copies the most similar message it has seen. There are \(2^8 = 256\) targets now. For each rule the lab scores every one of them exactly, over all \(8^4 = 4{,}096\) possible training sequences, and then averages the 256 scores. That average is what “on the whole” means.

Predict first: which rule has the lowest average?

[[lab]]

## The twins

They tie. Every rule averages 0.2931 over the 256 targets, and every rule has some target that pushes it well above a quarter. It was already happening in your duel. Score the two learners there on all 16 targets:

| learner | worst target | average over all 16 targets |
|---|---|---|
| memorizer | 0.5625 | 0.28125 |
| majority | 0.375 | 0.28125 |

Different weak spots, and the same average down to the last digit. Here’s why, and you’ve seen the trick before.

Go back to four messages. Say the two draws were 01 and 10, so 00 and 11 are unseen. Look at 11. Take any target and make its **twin**: the same labels everywhere, except that 11 is flipped. Now hand both of them to the learner.

[[diagram:pairing]]

The learner can’t tell the twins apart. They agree on every message it was shown, so it gets exactly the same examples and returns exactly the same hypothesis. That hypothesis says one thing about 11. One twin says junk there, the other says keep. **So on exactly one of the two, the learner is wrong at 11.**

Lesson 1 flipped an unseen label to pair up hypotheses. Here the same flip pairs up targets. The 16 targets split into 8 pairs, each pair catches the learner once, so **at an unseen message, exactly half of all targets catch it out**. And notice what the argument never asked: how the learner works. Majority, nearest neighbor, a neural network, a crystal ball. If its answer depends only on the examples it saw, the twins get it.

Now count. Two draws can show at most two different messages, so at least half of the four stay unseen. On those, half the targets catch the learner. Half of at least half is at least a quarter.

**Averaged over all targets, every learner’s expected true risk is at least \(1/4\).** A learner that also gets seen messages wrong only does worse. So the exact tie belongs to learners that repeat the labels they saw, as all of these do. And the lab’s 0.2931 sits a bit above the quarter for one reason: draws can repeat, which leaves more than half unseen.

::: fold Let Python score both learners on all 16 targets
A target is written as the tuple \((f(00), f(01), f(10), f(11))\), with 1 for junk. The program prints, for each learner, its average over the targets, its worst score, and the target that gets it.

```python
import itertools

C = ["00", "01", "10", "11"]
targets = list(itertools.product([0, 1], repeat=4))
sequences = list(itertools.product(C, repeat=2))

def memorizer(S):
    return lambda x: dict(S).get(x, 0)

def majority(S):
    vote = int(2 * sum(y for _, y in S) > len(S))
    return lambda x: dict(S).get(x, vote)

def expected_risk(A, f):
    g = dict(zip(C, f))
    return sum(A([(x, g[x]) for x in xs])(c) != g[c]
               for xs in sequences for c in C) / (16 * 4)

for A in (memorizer, majority):
    r = {f: expected_risk(A, f) for f in targets}
    worst = max(r, key=r.get)
    print(sum(r.values()) / 16, r[worst], worst)
```

It prints

```
0.28125 0.5625 (1, 1, 1, 1)
0.28125 0.375 (0, 0, 1, 1)
```
:::

::: fold Why the lab came out above 1/4
When a learner gets its seen messages right, its average over targets is half the expected share of messages it hasn’t seen. That share depends only on the draws, never on the learner, which is why every rule in the lab got the same number. With \(m\) draws from \(2m\) equally likely messages:

::: formula
\[ \part{all2}{\part{half}{\tfrac12} \part{never}{\left(\part{miss}{1 - \part{hit}{\tfrac{1}{2m}}}\right)^{m}}} \]

```python
m = 2
hit = <<hit|1 / (2 * m)>>
miss = <<miss|1 - hit>>
never = <<never|miss ** m>>
print(never, <<all2|<<half|0.5 *>> never>>)
```

```text
0.5625 0.28125
```

- hit: The chance that one draw lands on a given message.
  Here: \(1/4\).
- miss: The chance that this draw misses it.
  Here: \(3/4\).
- never: All \(m\) draws miss it. The draws are independent, so the chances multiply.
  Here: \((3/4)^2 = 9/16\).
- half: An unseen message is wrong for half of the targets.
  Here: half of \(9/16\).
- all2: The average, over all targets, of the learner’s expected true risk.
  Here: \(9/32 = 0.28125\), the duel’s number.
:::

The brute force agrees, here with the memorizer on domains of 2, 4, 6 and 8 messages:

```python
import itertools

def average_over_targets(m):
    C = range(2 * m)
    targets = list(itertools.product([0, 1], repeat=2 * m))
    sequences = list(itertools.product(C, repeat=m))
    wrong = sum(f[c] != (f[c] if c in xs else 0)
                for f in targets for xs in sequences for c in C)
    return wrong / (len(targets) * len(sequences) * len(C))

for m in (1, 2, 3, 4):
    formula = (1 - 1 / (2 * m)) ** m / 2
    print(m, round(average_over_targets(m), 4), round(formula, 4))
print(round(0.5 * 2.718281828 ** -0.5, 4))
```

It prints

```
1 0.25 0.25
2 0.2812 0.2812
3 0.2894 0.2894
4 0.2931 0.2931
0.3033
```

As \(m\) grows, the average climbs toward \(e^{-1/2}/2 \approx 0.3033\) and never drops below a quarter. The miss chance creeps toward 1 while its power grows just as fast, and \((1 - \frac{1}{2m})^m\) settles at \(e^{-1/2} = 1/\sqrt e \approx 0.6065\).
:::

## No learner wins everywhere

You have an average. Theo wants a task: one actual world where his filter fails. Getting from one to the other is the step people find slippery, because there are two averages stacked up, one over targets and one over training sequences. So make it small enough to see both at once.

Two messages, A and B. **One** label. There are four targets (keep or junk for each message), and two possible draws, A or B. Every pair of target and draw gives one true risk, so the whole story is a grid with eight cells.

::: pencil
Invent a learner: whatever it’s shown, say what it answers on the other message. (One choice: it repeats the label it saw.) Fill in the eight cells with its true risk. Then try to find a learner where all four rows average below \(1/4\).

:::: answer Check your answer
Here’s the learner that copies the label it saw onto the other message:

| target (A, B) | shown A | shown B | row average |
|---|---|---|---|
| keep, keep | 0 | 0 | 0 |
| keep, junk | 1/2 | 1/2 | 1/2 |
| junk, keep | 1/2 | 1/2 | 1/2 |
| junk, junk | 0 | 0 | 0 |
| **column average** | **1/4** | **1/4** | |

Two rows sit at 1/2. You can stop looking for a learner with every row under 1/4. In each column, the four targets are two pairs of twins at the unshown message, and each pair catches you once. So half the targets are wrong on half the mail, and every column averages at least 1/4, whatever you invented.
::::
:::

Read the grid two ways. **Down the columns:** fix what the learner was shown, average over targets, and the twins give at least 1/4. Every column. So the whole grid averages at least 1/4. **Across the rows:** fix a target and average over the draws, which is that task’s expected true risk. The four rows average the same grid, so they also average at least 1/4.

And four numbers that average at least 1/4 can’t all be below it. **Some row, some task, gives your learner an expected true risk of at least 1/4.** That’s the whole proof. The general one has a bigger grid and more bookkeeping.

The order matters. You hand over your learner first. Only then does somebody read it and pick the row.

One thing is left. An *expected* risk is an average over training sequences, and Theo will only ever get one. Could a quarter on average come from rare disasters, with nearly every run fine? Say a “bad run” is one where the true risk is at least \(1/8\).

::: guess
The average risk is at least 1/4 and no risk is above 1. How rare can bad runs be?

- As rare as you like, if they’re bad enough: They can only be so bad. A risk stops at 1.
+ At least 1 run in 7: Yes. Here are the seven.
- At least 1 run in 4: That would be so if a good run had risk exactly 0. A good run is allowed almost 1/8, which helps the average along.
- At least half of them: One disaster counts for a lot. You can get away with fewer.

---

Picture seven lottery tickets, one for each of seven equally likely runs: one total disaster with risk 1, and six with risk just under \(1/8\). Round those six up to \(1/8\) and the average is \((1 + 6 \cdot \tfrac18)/7 = \tfrac14\) exactly. Without the rounding it’s a hair short, so the disaster needs a hair more than its one ticket. Make it noticeably rarer and no average of a quarter is possible. So **bad runs happen at least one time in seven**.
:::

Put the two steps together and you have the **No-Free-Lunch theorem**, the one lesson 1 promised:

**Take any learner (any function from examples to rules), and give it fewer examples than half the number of messages there are. There is a task that one rule solves perfectly, and yet, with chance at least 1 in 7, your learner comes back wrong on at least 1/8 of the mail.**

::: /guess

::: talk
**Theo:** My filter has no bias. It rules nothing out!

**You:** Then what makes it say junk about a message it has never seen?

**Theo:** A tie-breaker. A clever one. I’ll pick a good one.

**You:** A tie-breaker is a guess about the world. That’s your bias.

**Theo:** Then I’ll guess well.

**You:** In which world? Majority is perfect when everything is junk, and poor when junk means FREE. Every guess has a world like that.

**Theo:** So you’re betting too.

**You:** Yes. I just write my bet down and call it a class.
:::

Notice what the theorem doesn’t say. It doesn’t say every learner is bad at every task: the memorizer is flawless when the answer is always keep. It doesn’t say the bad task is hard: a learner that expected it solves it with no examples at all. And it doesn’t say anything about *your* mail. It says that for each learner, separately, a bad task exists.

::: cauliflower
The next fold is the longest stretch of the lesson: the same proof for any domain and any \(m\), with every index. On a first reading you can skip it. You already have the three ideas: twins, two ways of averaging, seven tickets.
:::

::: fold The full proof, in seven steps
**The exact statement.**

**Theorem (No-Free-Lunch).** Take labels junk or keep, the 0-1 loss, a domain \(\mathcal X\), any learner \(A\), and any number of examples \(m\) below \(|\mathcal X|/2\). Some distribution \(\mathcal D\) over labelled messages does both of these: some labelling \(f: \mathcal X \to \{0,1\}\) has \(L_{\mathcal D}(f) = 0\), and yet, trained on \(S \sim \mathcal D^m\), the learner returns a hypothesis with \(L_{\mathcal D}(A(S)) \ge 1/8\) with probability at least \(1/7\).

Here a learner is a deterministic algorithm: it maps each training sequence \(S\) to a hypothesis \(A(S): \mathcal X \to \{0, 1\}\), a function from messages to labels, and the same \(S\) always gives the same one. \(|\mathcal X|\) counts the messages. \(L_{\mathcal D}(f) = 0\) says the task is **realizable**: one function solves it. A **universal learner** would be an \(A\) and an \(m\) below half the number of messages that give small true risk with high probability on every task.

The duel is this theorem in miniature, though its \(m = 2\) is exactly half of four, the edge case the proof itself works with. Against “everything is junk” the memorizer has true risk at least \(1/2\) on every draw, so the bad event has probability 1:

```python
import itertools

C, m = ["00", "01", "10", "11"], 2
f = dict(zip(C, (1, 1, 1, 1)))
hits = 0
for xs in itertools.product(C, repeat=m):
    seen = {x: f[x] for x in xs}
    risk = sum(seen.get(c, 0) != f[c] for c in C) / len(C)
    hits += risk >= 1 / 8
print(hits / len(C) ** m, hits / len(C) ** m >= 1 / 7)
```

It prints `1.0 True`.

*Proof.* Steps 1 and 2 build a family of tasks. Steps 3 to 6 show that some task in it gives an expected true risk of at least \(1/4\). Step 7 turns that into the probability.

**Step 1: a family of tasks on \(2m\) messages.** Because \(m < |\mathcal X|/2\), there’s room to set aside \(2m\) messages; call that set \(C\) (\(C \subseteq \mathcal X\), “\(C\) is a subset of \(\mathcal X\)”). Every way of labelling them is a target, and each of the \(2m\) messages has two choices, so there are \(T = 2^{2m}\) targets \(f_1, \dots, f_T\) (16 in the duel). Target \(f_i\) gives the task \(\mathcal D_i\), in which the messages of \(C\) arrive equally often and carry the labels \(f_i\) says.

::: formula
\[ \part{prob}{\mathcal D_i(\{(x, y)\})} = \begin{cases} \part{share}{1/|C|} & \text{if } \part{match}{y = f_i(x)}, \\ \part{other}{0} & \text{otherwise.} \end{cases} \]

```python
C = ["00", "01", "10", "11"]
f_i = dict(zip(C, (0, 0, 1, 1)))
<<prob|D_i>> = {(x, y): <<share|1 / len(C)>> if <<match|y == f_i[x]>> else <<other|0>>
       for x in C for y in (0, 1)}
print(D_i[("10", 1)], D_i[("10", 0)], sum(D_i.values()))
```

```text
0.25 0 1.0
```

- match: Does the pair carry the label that target \(i\) gives this message?
  Here: the target is “junk exactly when FREE”, so (10, junk) matches and (10, keep) doesn’t.
- share: A matching pair gets one message’s share.
  Here: \(1/4\).
- other: A pair with the wrong label never arrives.
  Here: (10, keep) has probability 0.
- prob: The probability that task \(i\) sends exactly the pair \((x, y)\). The big brace lists the two cases.
  Here: \(1/4\) for (10, junk).
- all: Task \(i\) sends every message of \(C\) equally often, always with the label \(f_i\) gives it.
  Here: four pairs of \(1/4\), which add up to 1.
:::

So \(L_{\mathcal D_i}(f_i) = 0\), and a hypothesis \(h\) is wrong exactly where it disagrees with \(f_i\):

::: formula
\[ \part{risk}{L_{\mathcal D_i}(h)} = \part{share}{\frac{1}{2m}} \part{sum}{\sum_{x \in C}} \part{ind}{\mathbb 1[\part{wrong}{h(x) \neq f_i(x)}]}. \]

```python
C, m = ["00", "01", "10", "11"], 2
f_i = dict(zip(C, (0, 0, 1, 1)))
h = dict(zip(C, (0, 1, 0, 1)))
<<risk|L>> = <<share|1 / (2 * m)>> * <<sum|sum(<<ind|int(<<wrong|h[x] != f_i[x]>>)>> for x in C)>>
print(L)
```

```text
0.5
```

- wrong: \(h\) and target \(i\) disagree on message \(x\).
  Here: \(h\) says junk when there’s a link, the target when FREE. They differ on 01 and 10.
- ind: The indicator \(\mathbb 1[\cdot]\) is 1 when the statement inside is true, else 0.
  Here: 1 on 01 and on 10.
- sum: Add it up over every message of \(C\): that counts the disagreements.
  Here: 2.
- share: Divide by how many messages there are, \(|C| = 2m\).
  Here: \(1/4\).
- risk: The true risk of \(h\) under task \(i\).
  Here: \(2/4 = 0.5\).
- all: Under task \(i\), the true risk is the share of \(C\) on which \(h\) and \(f_i\) disagree.
  Here: half.
:::

**Step 2: the expectation is an average over sequences.** Under any of these tasks, only the messages drawn differ from run to run. So list every possible run of \(m\) messages from \(C\): there are \(k = (2m)^m\) of them, \(S_1, \dots, S_k\), and under a uniform, independent draw each has probability \((1/2m)^m = 1/k\). Write \(S_j^i\) for the run \(S_j\) with target \(f_i\)’s label attached to each message (the \(i\) is a tag, not a power). That is the training sequence the learner gets. With equally likely runs, an expectation is a plain average:

::: formula
\[ \part{exp}{\mathbb E_{S \sim \mathcal D_i^m}\left[L_{\mathcal D_i}(A(S))\right]} = \part{avg}{\frac1k} \part{sum}{\sum_{j=1}^{k}} \part{risk}{L_{\mathcal D_i}(\part{learn}{A(S_j^i)})}. \]

```python
import itertools

C, m = ["00", "01", "10", "11"], 2
f_i = dict(zip(C, (1, 1, 1, 1)))
S = list(itertools.product(C, repeat=m))

def risk(xs):
    h = <<learn|{c: f_i[c] if c in xs else 0 for c in C}>>
    return sum(h[c] != f_i[c] for c in C) / len(C)

<<exp|E>> = <<avg|1 / len(S)>> * <<sum|sum(<<risk|risk(xs)>> for xs in S)>>
print(E)
```

```text
0.5625
```

- learn: The hypothesis the learner returns on the \(j\)-th sequence, labelled by target \(i\).
  Here: the memorizer on “everything is junk”: junk on what it saw, keep on the rest.
- risk: Its true risk under the same task.
  Here: \(3/4\) after a repeated draw, \(2/4\) after two different ones.
- sum: Add over every sequence once.
  Here: four risks of \(3/4\) and twelve of \(2/4\).
- avg: Divide by the number of sequences.
  Here: \(k = 4^2 = 16\).
- exp: The expected true risk on task \(i\): the bracket averaged over random training sequences.
  Here: \(9/16\), as in the duel.
- all: The expected true risk on task \(i\) is the plain average of the true risk over the \(k\) sequences.
  Here: 0.5625.
:::

**Step 3: maximum, average, minimum.** Write \([T]\) for \(\{1, \dots, T\}\), the target numbers, and \([k]\) likewise. \(\max_{i \in [T]}\) is the largest value as \(i\) runs over the targets, \(\min_{j \in [k]}\) the smallest as \(j\) runs over the sequences. A maximum is at least the average, an average is at least the minimum, and two finite sums can be swapped:

::: formula
\[ \begin{aligned} &\part{worst}{\max_{i \in [T]} \frac1k \sum_{j=1}^{k} \part{cell}{L_{\mathcal D_i}(A(S_j^i))}} \\ &\quad \ge \part{rows}{\frac1T \sum_{i=1}^{T} \frac1k \sum_{j=1}^{k} L_{\mathcal D_i}(A(S_j^i))} \\ &\quad = \part{cols}{\frac1k \sum_{j=1}^{k} \frac1T \sum_{i=1}^{T} L_{\mathcal D_i}(A(S_j^i))} \\ &\quad \ge \part{kind}{\min_{j \in [k]} \frac1T \sum_{i=1}^{T} L_{\mathcal D_i}(A(S_j^i))}. \end{aligned} \]

```python
import itertools

C, m = ["00", "01", "10", "11"], 2
F = list(itertools.product([0, 1], repeat=4))
Ss = list(itertools.product(C, repeat=m))

def L(f, xs):
    seen = {x: f[C.index(x)] for x in xs}
    return sum(seen.get(c, 0) != f[C.index(c)] for c in C) / 4

grid = <<cell|[[L(f, xs) for xs in Ss] for f in F]>>
by_target = [sum(row) / len(Ss) for row in grid]
by_seq = [sum(col) / len(F) for col in zip(*grid)]
print(<<worst|max(by_target)>>, <<rows|sum(by_target) / len(F)>>,
      <<cols|sum(by_seq) / len(Ss)>>, <<kind|min(by_seq)>>)
```

```text
0.5625 0.28125 0.28125 0.25
```

- cell: One cell of the grid: the true risk for one target and one sequence.
  Here: 16 rows by 16 columns for the memorizer.
- worst: Average each row, then take the largest: the worst task’s expected true risk.
  Here: “everything is junk”, 0.5625.
- rows: Average the row averages instead. It can’t be larger than the largest of them.
  Here: 0.28125.
- cols: The same \(T \cdot k\) numbers added in the other order, columns first.
  Here: 0.28125 again.
- kind: Keep only the kindest column. No average of columns can fall below it.
  Here: a sequence with two different messages, 0.25.
- all: The worst target is at least as bad as the average target, and the average is at least what you get at the kindest sequence.
  Here: \(0.5625 \ge 0.28125 \ge 0.25\).
:::

[[diagram:averaging]]

It remains to show that every column, the right-hand end for a fixed \(S_j\), averages at least \(1/4\).

**Step 4: keep only the unseen messages.** Fix \(j\), and let \(v_1, \dots, v_p\) be the messages of \(C\) that aren’t in \(S_j\). The sequence has \(m\) entries, so at most \(m\) distinct messages, and \(p \ge 2m - m = m\). Then for every \(h: C \to \{0,1\}\) and every \(i\):

::: formula
\[ \begin{aligned} \part{full}{L_{\mathcal D_i}(h)} &= \part{all2}{\frac{1}{2m} \sum_{x \in C} \mathbb 1[h(x) \neq f_i(x)]} \\ &\ge \part{unseen}{\frac{1}{2m} \sum_{r=1}^{p} \mathbb 1[h(v_r) \neq f_i(v_r)]} \\ &\ge \part{smaller}{\frac{1}{2p} \sum_{r=1}^{p} \mathbb 1[h(v_r) \neq f_i(v_r)]}. \end{aligned} \]

```python
C, m = ["00", "01", "10", "11"], 2
f_i = dict(zip(C, (1, 1, 1, 1)))
xs = ("01", "01")
h = {c: (f_i[c] if c in xs else 0) for c in C}
v = [c for c in C if c not in xs]
p = len(v)
full = <<all2|sum(h[x] != f_i[x] for x in C) / (2 * m)>>
wrong = sum(h[x] != f_i[x] for x in v)
print(p, <<full|full>>, <<unseen|wrong / (2 * m)>>, <<smaller|wrong / (2 * p)>>)
```

```text
3 0.75 0.75 0.5
```

- full: The true risk from step 1.
  Here: the memorizer after the draws 01, 01, on “everything is junk”.
- all2: Written out: disagreements over all of \(C\), divided by \(2m\).
  Here: \(3/4\).
- unseen: Count only the mistakes on unseen messages. Dropping terms that are 0 or 1 can only lower a sum.
  Here: all three mistakes were unseen, so still \(3/4\).
- smaller: Divide by \(2p\) instead. Since \(p \ge m\), this divides by at least as much.
  Here: \(p = 3\), so \(3/6\).
- all: The true risk is at least half the share of unseen messages that \(h\) gets wrong.
  Here: \(0.75 \ge 0.5\).
:::

**Step 5: from all unseen messages to one.** Put \(h = A(S_j^i)\) into step 4, average over \(i\), swap the two sums, and use “an average is at least the minimum” over \(r\). Here \(A(S_j^i)(v_r)\) is the label the learner guesses at \(v_r\). Call the share of targets that catch it wrong there its **catch rate** at \(v_r\).

::: formula
\[ \begin{aligned} &\part{avg}{\frac1T \sum_{i=1}^{T} L_{\mathcal D_i}(A(S_j^i))} \\ &\quad \ge \part{mid}{\frac{1}{2p} \sum_{r=1}^{p} \part{catch}{\frac1T \sum_{i=1}^{T} \mathbb 1[A(S_j^i)(v_r) \neq f_i(v_r)]}} \\ &\quad \ge \part{low}{\frac12 \cdot \min_{r \in [p]} \frac1T \sum_{i=1}^{T} \mathbb 1[A(S_j^i)(v_r) \neq f_i(v_r)]}. \end{aligned} \]

```python
import itertools

C, m, xs = ["00", "01", "10", "11"], 2, ("01", "01")
F = list(itertools.product([0, 1], repeat=4))
v = [c for c in C if c not in xs]

def wrong(f, c):
    g = dict(zip(C, f))
    h = {x: (g[x] if x in xs else 0) for x in C}
    return h[c] != g[c]

left = sum(sum(wrong(f, c) for c in C) / 4 for f in F) / 16
catch = <<catch|[sum(wrong(f, r) for f in F) / 16 for r in v]>>
print(<<avg|left>>, <<mid|sum(catch) / (2 * len(v))>>, <<low|0.5 * min(catch)>>)
```

```text
0.375 0.25 0.25
```

- avg: One column of the grid, averaged over the targets.
  Here: after the draws 01, 01 it’s \(3/8\).
- catch: The catch rate at one unseen message.
  Here: \(1/2\) at each of 00, 10 and 11.
- mid: \(\frac{1}{2p}\sum_r\) is half the average over the unseen messages, so this is half the average catch rate.
  Here: \(\frac12 \cdot \frac12\).
- low: Replace the average by the unseen message with the lowest catch rate.
  Here: \(\frac12 \cdot \frac12\) again.
- all: For a fixed sequence, the risk averaged over targets is at least half the lowest catch rate.
  Here: \(3/8 \ge 1/4 \ge 1/4\).
:::

**Step 6: the twins.** Fix \(r\). Pair each target \(f_i\) with the target \(f_{i'}\) that agrees with it everywhere on \(C\) except at \(v_r\). Flipping twice gives back the original, so the \(T\) targets split into \(T/2\) separate pairs. Since \(v_r\) isn’t in \(S_j\), the twins label all of \(S_j\) alike, so \(S_j^i = S_j^{i'}\), and since \(A\) is a function of its input, \(A(S_j^i) = A(S_j^{i'})\). Its guess at \(v_r\) equals exactly one of \(f_i(v_r)\) and \(f_{i'}(v_r)\), because those differ. So:

::: formula
\[ \part{pair}{\part{one}{\mathbb 1[A(S_j^i)(v_r) \neq f_i(v_r)]} + \part{twin}{\mathbb 1[A(S_j^{i'})(v_r) \neq f_{i'}(v_r)]}} = \part{total}{1}. \]

```python
C, xs, v = ["00", "01", "10", "11"], ("01", "01"), "00"
f = dict(zip(C, (1, 1, 1, 1)))
g = dict(zip(C, (0, 1, 1, 1)))

def A(S):
    return lambda x: dict(S).get(x, 0)

h = A([(x, f[x]) for x in xs])
h2 = A([(x, g[x]) for x in xs])
one = <<one|int(h(v) != f[v])>>
twin = <<twin|int(h2(v) != g[v])>>
print(one, twin, <<total|<<pair|one + twin>>>>)
```

```text
1 0 1
```

- one: Is the guess at \(v_r\) wrong for target \(f_i\)?
  Here: “everything is junk”, and the memorizer says keep at 00. Wrong: 1.
- twin: Is the same guess wrong for the twin? The prime on \(i'\) only marks its number.
  Here: the twin says 00 is keep. Right: 0.
- pair: The two together.
  Here: \(1 + 0\).
- total: Always one, never zero, never two.
  Here: 1.
- all: Of each pair of twins, exactly one catches the learner at \(v_r\).
  Here: the first one does.
:::

Summing over the \(T/2\) pairs gives \(T/2\), so \(\frac1T \sum_{i=1}^{T} \mathbb 1[A(S_j^i)(v_r) \neq f_i(v_r)] = \frac12\): every catch rate is one half. A check with a learner that follows no pattern at all, a coin seeded by the training sequence:

```python
import itertools, random

C = ["00", "01", "10", "11"]
targets = list(itertools.product([0, 1], repeat=4))

def A(S):
    rng = random.Random(str(S))
    return {c: rng.randint(0, 1) for c in C}

rates = set()
for xs in itertools.product(C, repeat=2):
    for v in set(C) - set(xs):
        wrong = [A([(x, f[C.index(x)]) for x in xs])[v]
                 != f[C.index(v)] for f in targets]
        rates.add(sum(wrong) / len(targets))
print(rates)
```

It prints `{0.5}`.

Chaining steps 2, 3, 5 and 6: for every \(j\) the column average is at least \(\frac12 \cdot \frac12 = \frac14\), so the minimum over \(j\) is too, and therefore \(\max_{i \in [T]} \mathbb E_{S \sim \mathcal D_i^m}[L_{\mathcal D_i}(A(S))] \ge \frac14\).

**From \(C\) back to all of \(\mathcal X\).** So far the learner returned functions on \(C\). Take any learner \(A'\) over \(\mathcal X\). Under \(\mathcal D_i\) every training sequence lies in \(C\), and the true risk of \(A'(S)\) depends only on its values on \(C\), because \(\mathcal D_i\) puts no probability elsewhere. So let \(A(S)\) be \(A'(S)\) restricted to \(C\): the bound applies to it, and the risks agree. Let \(i^\star\) achieve the maximum, set \(\mathcal D = \mathcal D_{i^\star}\), and extend \(f_{i^\star}\) to all of \(\mathcal X\) any way you like, say keep outside \(C\). Call it \(f\). Then \(L_{\mathcal D}(f) = 0\), which is the theorem’s perfect labelling, and \(\mathbb E_{S \sim \mathcal D^m}[L_{\mathcal D}(A'(S))] \ge \frac14\).

**Step 7: from the average to a probability.** Let \(\theta = L_{\mathcal D}(A'(S))\). It’s random because \(S\) is, it lies in \([0,1]\), and \(\mathbb E[\theta] \ge 1/4\). Let \(q = \mathbb P[\theta \ge 1/8]\). Bad runs contribute at most 1 each, good runs less than \(1/8\):

::: formula
\[ \part{floor}{\frac14} \le \part{mean}{\mathbb E[\theta]} \le \part{bad}{1 \cdot q} + \part{good}{\tfrac18 (1 - q)}. \]

```python
q = 1 / 7
bad = <<bad|1 * q>>
good = <<good|1 / 8 * (1 - q)>>
print(<<floor|1 / 4>>, round(<<mean|bad + good>>, 6))
```

```text
0.25 0.25
```

- bad: The most the bad runs can add: how often they happen, times the largest risk there is.
  Here: with \(q = 1/7\), that’s \(1/7\).
- good: The most the other runs can add: how often they happen, times an eighth.
  Here: \(\frac18 \cdot \frac67\).
- mean: The expected risk can’t exceed the two ceilings together.
  Here: the seven tickets with six rounded up, \(0.25\).
- floor: And it has to reach a quarter.
  Here: \(0.25\).
- all: The ceiling on the average must still reach a quarter, which forces \(q\) to be large enough.
  Here: \(q = 1/7\) only just does.
:::

Multiply by 8: \(2 \le 8q + 1 - q\), so \(7q \ge 1\) and \(q \ge 1/7\). That’s the \(1/7\) the theorem promised. \(\blacksquare\)

**The same step with Markov’s inequality.** It says that a random variable \(Z\) that is never negative has \(\mathbb P[Z \ge a] \le \mathbb E[Z]/a\) for every \(a > 0\): it can’t often be much bigger than its average. Take \(Z = 1 - \theta\) and \(a = 7/8\). Then \(\mathbb P[\theta \le 1/8] \le (3/4)/(7/8) = 6/7\). So \(\mathbb P[\theta \ge 1/8] \ge \mathbb P[\theta > 1/8] \ge 1/7\), the same answer.

And \(1/7\) can’t be raised from the average alone. A risk that is 1 with probability \(1/7\) and a hair under \(1/8\) otherwise has a mean a hair under a quarter, and a hair more probability on the 1 restores it.
:::

## Theo’s filter on real mail

“Cute,” says Theo, “but my filter doesn’t live on four messages. Real mail is text of any length. There are infinitely many messages.” And “consider everything” means his class is *every* function from messages to labels.

Infinitely many messages is the worst news he could have picked, for him. Name any number of labels. The domain has more than twice that many messages, so the theorem applies, and hands you a task, solved perfectly by one of Theo’s own hypotheses, on which his filter is wrong on at least an eighth of the mail at least one time in seven. **The class of all functions over an infinite domain is not PAC learnable.** There is no “enough labelled mail”.

::: fold The exact statement, and the proof by contradiction
Lesson 3’s definition: a class \(\mathcal H\) is **PAC learnable** if there are a function \(m_{\mathcal H}: (0,1)^2 \to \mathbb N\) and a learner such that for every \(\varepsilon, \delta \in (0,1)\), every distribution over \(\mathcal X\) and every labelling \(f\) for which some hypothesis in \(\mathcal H\) has zero true risk, the learner, run on \(m \ge m_{\mathcal H}(\varepsilon, \delta)\) i.i.d. examples, returns a hypothesis with true risk at most \(\varepsilon\), with probability at least \(1 - \delta\). In words: the number of examples may depend on the accuracy and the confidence you ask for, **never on the task**.

**Corollary.** When there are infinitely many messages, the class \(\mathcal H\) of every function from \(\mathcal X\) to \(\{0,1\}\) is not PAC learnable.

*Proof.* Assume it is, and ask the definition’s learner \(A\) for more than the theorem can give: \(\varepsilon = \delta = 0.1\), below \(1/8\) and \(1/7\). It names a number \(m = m_{\mathcal H}(\varepsilon, \delta)\). An infinite domain has more than \(2m\) messages, so the No-Free-Lunch theorem applies to this very \(A\) and \(m\) and produces a task \(\mathcal D\), solved with zero true risk by some \(f\). That \(f\) is in \(\mathcal H\), like every function, so the task is realizable and the definition’s promise covers it: \(L_{\mathcal D}(A(S)) > \varepsilon\) happens with probability at most \(\delta = 0.1\). But the theorem says that with probability at least \(1/7\), \(L_{\mathcal D}(A(S)) \ge 1/8 > \varepsilon\). One of the two is false, and it isn’t the theorem. \(\blacksquare\)
:::

The way out is what you’ve been doing all along. Use what you know about mail to rule some worlds out, and write that knowledge down as a smaller class. Which raises the real question. Everything is too rich. **How rich should a class be?**

## Two ways to be wrong

Start small. In the four-message world, let the truth be “junk when FREE or a link”, so only 00 is keep. Give your learner a class of three hypotheses:

- always keep,
- junk exactly when FREE,
- junk exactly when there’s a link *without* FREE (only 01).

The best of the three is “junk when FREE”: it’s wrong only on 01, a quarter of the mail. Now two examples arrive: (01, junk) and (00, keep). The third hypothesis gets both right, the other two get one wrong. So ERM picks the third, which is wrong on 10 and 11. Half the mail.

So half the mail is wrong. A quarter of that is the class’s fault, and a quarter is the two examples’.

[[diagram:decomposition]]

The first is the **approximation error** \(\varepsilon_{\mathrm{app}}\): what even the best hypothesis in the class gets wrong. It’s the price of the bet. The second is the **estimation error** \(\varepsilon_{\mathrm{est}}\): how far ERM’s pick falls short of that best one, because it judged from a few examples.

::: formula
\[ \begin{aligned} \part{risk}{L_{\mathcal D}(h_S)} &= \part{app}{\varepsilon_{\mathrm{app}}} + \part{est}{\varepsilon_{\mathrm{est}}}, \\ &\part{adef}{\varepsilon_{\mathrm{app}} = \min_{h \in \mathcal H} L_{\mathcal D}(h)}, \\ &\part{edef}{\varepsilon_{\mathrm{est}} = L_{\mathcal D}(h_S) - \varepsilon_{\mathrm{app}}}. \end{aligned} \]

```python
C = ["00", "01", "10", "11"]
f = dict(zip(C, (0, 1, 1, 1)))
H = {"keep": (0, 0, 0, 0), "F": (0, 0, 1, 1),
     "L only": (0, 1, 0, 0)}
S = [("01", 1), ("00", 0)]

def L_D(h):
    return sum(h[C.index(x)] != f[x] for x in C) / len(C)

def L_S(h):
    return sum(h[C.index(x)] != y for x, y in S) / len(S)

h_S = min(H, key=lambda n: L_S(H[n]))
app = <<adef|min(L_D(h) for h in H.values())>>
est = <<edef|L_D(H[h_S]) - app>>
print(h_S, <<risk|L_D(H[h_S])>>, <<app|app>>, <<est|est>>)
```

```text
L only 0.5 0.25 0.25
```

- risk: \(h_S\) is a hypothesis ERM picks on \(S\), one with the fewest mistakes there. This is its true risk.
  Here: ERM picks “L without FREE”, wrong on half the mail.
- adef: The smallest true risk any hypothesis in the class has.
  Here: “junk when FREE”, \(0.25\).
- app: That’s the approximation error.
  Here: \(0.25\).
- edef: Whatever ERM loses beyond that.
  Here: \(0.5 - 0.25\).
- est: That’s the estimation error.
  Here: \(0.25\).
- all: ERM’s true risk is the best true risk in the class, plus however far ERM’s pick falls short of it.
  Here: \(0.5 = 0.25 + 0.25\).
:::

The sum is just bookkeeping. It’s useful because the two parts have different cures.

**Approximation error** depends on the class and the task, and on nothing else. No number of examples changes it. It’s zero when the class holds a perfect rule. A bigger class that contains the old one can’t raise it, since every old candidate is still in the minimum. **Estimation error** is never negative: ERM’s pick is one of the class, so it can’t beat the class’s best. It depends on the luck of the draw, and you fight it with more examples, or with a smaller class (which lowers the worst it can be, though not always what it is). Lesson 4 already gave you a ceiling: with probability at least \(1 - \delta\), it’s at most \(\sqrt{2\log(2|\mathcal H|/\delta)/m}\). So the promise grows with the log of the class size and shrinks like \(1/\sqrt m\). The error itself often does much better than the promise.

::: fold The estimation error bound: statement, numbers and proof
**Proposition (estimation error of a finite class).** Let \(\mathcal H\) be finite, let \(\delta \in (0,1)\), and let \(S \sim \mathcal D^m\). Then with probability at least \(1 - \delta\), \(\varepsilon_{\mathrm{est}} \le \sqrt{2\log(2|\mathcal H|/\delta)/m}\).

Here it is for all 16 labellings of the four messages, \(\delta = 0.1\) and \(m = 50\):

::: formula
\[ \part{est}{\varepsilon_{\mathrm{est}}} \le \part{root}{\sqrt{\frac{\part{log}{2 \log(\part{inside}{2|\mathcal H|/\delta})}}{\part{m}{m}}}}. \]

```python
import math

size, delta, m = 2 ** 4, 0.1, <<m|50>>
inside = <<inside|2 * size / delta>>
log = <<log|2 * math.log(inside)>>
bound = <<root|math.sqrt(log / m)>>
print(round(inside), round(log, 2), round(<<est|bound>>, 2))
```

```text
320 11.54 0.48
```

- inside: Double the class size and divide by the failure chance.
  Here: \(2 \cdot 16 / 0.1 = 320\).
- log: Take the natural log and double it.
  Here: about 11.54.
- m: The number of examples.
  Here: 50.
- root: Divide by \(m\), take the square root.
  Here: about 0.48.
- est: ERM’s shortfall stays below this, except with probability \(\delta\).
  Here: at most 0.48.
- all: With probability at least \(1 - \delta\), ERM falls short of the best in its class by at most this.
  Here: 0.48.
:::

*Proof.* Set \(\varepsilon = \sqrt{2\log(2|\mathcal H|/\delta)/m}\), so \(m = 2\log(2|\mathcal H|/\delta)/\varepsilon^2\). Lesson 4 used **Hoeffding’s inequality**, which bounds the chance that one fixed hypothesis’s empirical risk \(L_S(h)\) (its share of mistakes on \(S\)) strays far from its true risk, and the **union bound**: the chance that at least one of several events happens is at most the sum of their chances. Together they give that the chance of some \(h \in \mathcal H\) having \(|L_S(h) - L_{\mathcal D}(h)| > \varepsilon/2\) is at most \(2|\mathcal H|\exp(-2m(\varepsilon/2)^2) = 2|\mathcal H|\exp(-m\varepsilon^2/2)\), where \(\exp(t)\) is \(e^t\). With our \(m\), \(m\varepsilon^2/2 = \log(2|\mathcal H|/\delta)\), so the bound equals \(\delta\). So with probability at least \(1 - \delta\) the sequence is \(\varepsilon/2\)-representative: every hypothesis scores within \(\varepsilon/2\) of its true risk. On that event, let \(h^\star\) be a best hypothesis in the class, so \(L_{\mathcal D}(h^\star) = \varepsilon_{\mathrm{app}}\):

::: formula
\[ \part{pick}{L_{\mathcal D}(h_S)} \le \part{score}{L_S(h_S) + \tfrac{\varepsilon}{2}} \le \part{best}{L_S(h^\star) + \tfrac{\varepsilon}{2}} \le \part{true}{L_{\mathcal D}(h^\star) + \varepsilon}. \]

```python
eps = 0.48
L_S_pick, L_S_best, L_D_pick, L_D_best = 0.3, 0.4, 0.5, 0.25
score = <<score|L_S_pick + eps / 2>>
best = <<best|L_S_best + eps / 2>>
true = <<true|L_D_best + eps>>
print(<<pick|L_D_pick>>, round(score, 2), round(best, 2), round(true, 2))
```

```text
0.5 0.54 0.64 0.73
```

- pick: The true risk of ERM’s pick.
  Here: take made-up scores from a representative sequence, with \(\varepsilon = 0.48\) and a pick whose true risk is 0.5.
- score: At most its score on \(S\) plus \(\varepsilon/2\), by representativeness.
  Here: it scored 0.3 on \(S\), so \(0.3 + 0.24\).
- best: ERM has the lowest score, so no worse than \(h^\star\)’s score.
  Here: \(h^\star\) scored 0.4, so \(0.4 + 0.24\).
- true: And \(h^\star\)’s score is at most \(\varepsilon/2\) above its true risk.
  Here: its true risk is 0.25, so \(0.25 + 0.48 = 0.73\).
- all: On a representative sequence, ERM’s pick is at most \(\varepsilon\) worse than the best in the class.
  Here: \(0.5 \le 0.54 \le 0.64 \le 0.73\).
:::

Subtracting \(\varepsilon_{\mathrm{app}}\) from both ends gives \(\varepsilon_{\mathrm{est}} \le \varepsilon\). \(\blacksquare\)
:::

## A ladder of classes

Time to watch the two errors fight, in a world where both can be computed exactly. Give each message eight features, so there are \(2^8 = 256\) messages, all equally likely. The first four are lesson 1’s. The truth, which the learner never sees: each feature carries points, and a message is junk when its points reach 26, half of the 52 on offer.

| feature | meaning | points |
|---|---|---|
| F | the subject says “FREE” | 16 |
| L | it has a link | 12 |
| U | the sender is unknown | 8 |
| N | it was sent at night | 6 |
| A | it has an attachment | 4 |
| R | the reply-to differs from the sender | 3 |
| M | it went to many people | 2 |
| I | it is mostly images | 1 |

Now build a ladder of classes. On rung \(k\), written \(\mathcal H_k\), live all the rules that look only at the first \(k\) features. Such a rule is a little table with one row, a **cell**, for each setting of those features, and a label in each cell.

| rung \(k\) | looks at | cells | rules in \(\mathcal H_k\) |
|---|---|---|---|
| 0 | nothing | 1 | 2: always keep, always junk |
| 1 | F | 2 | 4 |
| 2 | F, L | 4 | 16 |
| 3 | F, L, U | 8 | 256 |
| 8 | everything | 256 | \(2^{256}\) |

Each cell has two choices, so \(|\mathcal H_k| = 2^{2^k}\). Every rung contains the one below it (a table can always ignore a feature), and the top rung is every possible rule: Theo’s universal filter.

ERM on a rung is easy. Each cell can be decided on its own, so it takes a majority vote of the examples that landed in that cell. Cells with a tie, or with no example, say keep. Call it the **table learner**. On rung 8 every cell is one message, and it’s our old friend the memorizer.

::: fold The ladder in Python: counting rungs, and each rung’s approximation error
Written as a chain, \(\mathcal H_0 \subseteq \mathcal H_1 \subseteq \cdots \subseteq \mathcal H_8 = \{\text{all } h: \{0,1\}^8 \to \{0,1\}\}\), where \(\{0,1\}^8\) is the set of all strings of eight bits. The first three rungs on a two-feature world:

```python
import itertools

X = list(itertools.product([0, 1], repeat=2))

def H(k):
    tables = itertools.product([0, 1], repeat=2 ** k)
    cells = list(itertools.product([0, 1], repeat=k))
    return {tuple(dict(zip(cells, t))[x[:k]] for x in X)
            for t in tables}

print([len(H(k)) for k in range(3)])
print(H(0) <= H(1) <= H(2))
```

It prints `[2, 4, 16]` and `True`.

The best table on a rung puts the majority true label in each cell, and is wrong on each cell’s minority. Add up the minorities:

```python
import itertools

POINTS = (16, 12, 8, 6, 4, 3, 2, 1)
X = list(itertools.product([0, 1], repeat=8))

def f(x):
    return int(sum(p * b for p, b in zip(POINTS, x)) >= 26)

def approximation_error(k):
    cells = {}
    for x in X:
        cells.setdefault(x[:k], []).append(f(x))
    return sum(min(sum(c), len(c) - sum(c))
               for c in cells.values()) / len(X)

print(sum(map(f, X)))
print([approximation_error(k) * 256 for k in range(9)])
```

It prints `132` (132 of the 256 messages are junk) and `[124.0, 48.0, 48.0, 26.0, 18.0, 12.0, 8.0, 4.0, 0.0]`: how many of the 256 the best table on each rung gets wrong. From about 0.48 for the constant rules down to zero for rung 8, the only one that holds the truth. Adding L alone doesn’t help (48 stays 48); it pays off once U joins it.
:::

So rung 8 is the only one with no approximation error at all. Theo looks pleased.

## Fix the bug

Theo won’t be argued out of it. He wants to watch his filter lose, and he wants to be told what to ship instead.

Each round gives you a label budget. You choose a rung, train it on random labelled mail, and ship the one you believe has the lowest expected true risk. The lab shows you each rung’s approximation error, because it knows the truth. It doesn’t show the estimation error: you find that out by training, and watching the results scatter. Ship unlocks once your rung and both its neighbors have been trained, so you always have something to compare with, and one button trains all three.

[[lab-act2]]

## Two errors, one budget

What you juggle in that lab is the **bias-complexity tradeoff**. A richer class can lower the approximation error, but it lets the estimation error grow, because there’s room for rules that look as good as the best one on your examples, or better, and are worse on new mail: **overfitting**. A poorer class does the reverse, and may not hold anything close to the truth: **underfitting**. The rat, who has been quiet all lesson, puts it shortly: “If the truth isn’t on your list, more meals won’t put it there.”

[[diagram:tradeoff]]

And where the best rung sits depends on how much data you have. Play the four rounds first, and the exact answers open here.

At none of the four budgets does Theo’s filter win. It holds the truth and still loses, because a few dozen or a few hundred labels, sprinkled over 256 cells, leave too many of them with nothing to go on. Here is the best rung for each budget, computed exactly:

| label budget \(m\) | best \(k\) | its expected true risk |
|---|---|---|
| 20 | 3 | 0.162 |
| 50 | 4 | 0.105 |
| 100 | 5 | 0.079 |
| 300 | 6 | 0.040 |
| 500 | 7 | 0.026 |
| 1,000 | 8 | 0.010 |

Theo’s filter does win in the end, at 1,000 labels, nearly four for every message that exists. With 256 messages you can afford that. With text of any length, you never can.

::: fold Every rung at 50 labels: the numbers, a simulation, and the bound
Computed exactly, by summing over how many examples land in each cell and how their votes split:

| \(k\) | \(\lvert\mathcal H_k\rvert\) | \(\varepsilon_{\mathrm{app}}\) | expected true risk | expected \(\varepsilon_{\mathrm{est}}\) |
|---|---|---|---|---|
| 0 | \(2\) | 0.484 | 0.499 | 0.015 |
| 1 | \(2^2\) | 0.188 | 0.188 | 0.000 |
| 2 | \(2^4\) | 0.188 | 0.210 | 0.023 |
| 3 | \(2^8\) | 0.102 | 0.120 | 0.018 |
| 4 | \(2^{16}\) | 0.070 | **0.105** | 0.035 |
| 5 | \(2^{32}\) | 0.047 | 0.156 | 0.109 |
| 6 | \(2^{64}\) | 0.031 | 0.256 | 0.225 |
| 7 | \(2^{128}\) | 0.016 | 0.353 | 0.338 |
| 8 | \(2^{256}\) | 0 | 0.424 | 0.424 |

The same thing as an experiment, 4,000 training sequences per rung:

```python
import itertools, random

POINTS = (16, 12, 8, 6, 4, 3, 2, 1)
X = list(itertools.product([0, 1], repeat=8))
def f(x):
    return int(sum(p * b for p, b in zip(POINTS, x)) >= 26)

def table_erm(S, k):
    cells = {}
    for x, y in S:
        cells.setdefault(x[:k], []).append(y)
    return {c: int(2 * sum(ys) > len(ys))
            for c, ys in cells.items()}

rng, m, trials = random.Random(1), 50, 4000
for k in (1, 3, 4, 5, 8):
    total = 0
    for _ in range(trials):
        S = [(x, f(x)) for x in rng.choices(X, k=m)]
        h = table_erm(S, k)
        total += sum(h.get(x[:k], 0) != f(x) for x in X) / len(X)
    print(k, round(total / trials, 3))
```

It prints `1 0.188`, `3 0.119`, `4 0.105`, `5 0.155` and `8 0.424`, the exact column to within simulation noise.

What does the proposition’s bound say here? Since \(\log|\mathcal H_k| = 2^k \log 2\), and \(\log(2|\mathcal H|/\delta) = \log|\mathcal H| + \log(2/\delta)\):

```python
import math

def estimation_bound(k, m, delta=0.1):
    log_size = 2 ** k * math.log(2)
    return math.sqrt(2 * (log_size + math.log(2 / delta)) / m)

for m in (50, 5000):
    bounds = [estimation_bound(k, m) for k in (1, 4, 8)]
    print(m, [round(b, 3) for b in bounds])
```

It prints `50 [0.419, 0.751, 2.687]` and `5000 [0.042, 0.075, 0.269]`. At 50 labels it’s useless from \(k = 5\) up, since no risk exceeds 1. It holds for every distribution, which makes it cautious. It tells you which way the error moves; the exact numbers came from knowing \(\mathcal D\). For rung 8, \(\log|\mathcal H| = 256 \log 2 \approx 177.4\): the bound wants \(m\) large compared with the number of messages, which is No-Free-Lunch seen from the other side.
:::

Is there a perfect class? In principle, yes: the one holding only the Bayes optimal predictor from lesson 3, which gives each message its more likely label. Its approximation error is the Bayes risk, the floor no hypothesis can beat, and it has no estimation error, with nothing to choose. But writing it down takes knowing \(\mathcal D\), and then you wouldn’t need to learn. (Some authors count only the part above the Bayes risk as approximation error. We count all of it.) What you can do is use what you know about mail to build a class that is small *and* close to the truth. And in the real mail room nobody shows you the approximation error, so choosing the rung from data alone is a problem of its own. You’ll meet it later on.

## Recap

::: recap
- No learner wins everywhere: with fewer examples than half the messages, some solvable task leaves it wrong on at least 1/8 of the mail at least 1 time in 7.
- The reason: on a message it never saw, twin targets hand the learner the same examples and disagree about the answer.
- So on an infinite domain, “every possible rule” can’t be PAC learned. A bias isn’t optional.
- ERM’s true risk is approximation error (the class’s fault) plus estimation error (too few examples for that class).
- Which class is best depends on how many labels you have.
:::

## The next bug

You told Theo why no filter can believe everything, proved it, and then went after his with a ladder. He has gone quiet.

The team hasn’t. New idea: no more yes/no tables. The filter computes a **spam score** for each message, any real number, and learns one line: junk when the score is at least \(\theta\). Every real number \(\theta\) gives a rule \(h_\theta\), so the class \(\{h_\theta : \theta \in \mathbb R\}\) has one rule for every point on the number line.

That’s infinitely many rules. Every guarantee you own runs through \(\log|\mathcal H|\), which is now infinite, so all of them go silent. It looks like Theo’s filter all over again. And yet your teammate tries it with a few dozen labels, and it holds up on fresh mail. What do thresholds have that a count of rules can’t see?

## Still not tired?

Theo can wait. What follows is extra, in any order.

### Concept check

Write an answer with a reason before you open one.

**1. Ten messages, ten labels.** There are only \(|\mathcal X| = 10\) messages, and Theo gets \(m = 10\) labels drawn uniformly. Does the theorem apply? If not, does the memorizer now succeed on every task? Find a task and compute its expected true risk.

::: fold Check your answer to question 1
It doesn’t apply: it needs \(m < 5\). That isn’t the same as success. Take every message junk. The memorizer is wrong exactly on the messages it never drew, and each one is missed by all 10 draws with chance \(0.9^{10}\). So its expected true risk is \(0.9^{10} \approx 0.35\).
:::

**2. Spoiled twins.** Suppose the twins differ at a message the learner *was* shown. Which sentence of the twins argument stops being true? And if every training sequence happened to hold \(m\) different messages, out of \(2m\), what would the quarter become?

::: fold Check your answer to question 2
“It gets exactly the same examples.” The twins now label a shown message differently, so the learner may return two different rules, and pairing them proves nothing. A learner that copies seen labels is right on both. With \(m\) different messages, exactly half are unseen, and the bound is still \(1/4\): for a learner that gets seen messages right, exactly \(1/4\). The lab’s extra 0.04 came from repeats.
:::

**3. Price of a guarantee.** At \(m = 50\), rung 3 has approximation error \(26/256\) and expected true risk \(0.1196\). What’s its expected estimation error? How many examples does the bound \(\sqrt{2\log(2|\mathcal H|/\delta)/m}\) need before it promises \(\varepsilon_{\mathrm{est}} \le 0.05\) with \(\delta = 0.1\), for rung 3 and for rung 8?

::: fold Check your answer to question 3
\(0.1196 - 0.1016 = 0.018\). The bound needs \(m \ge 2(2^k \log 2 + \log 20)/0.05^2\): 6,833 for rung 3 and 144,354 for rung 8. For rung 3 the real shortfall at 50 examples was already 0.018, so the bound is very cautious there.
:::

### The two algorithms

One is the table learner. The other is the adversary from the proof, written as a program: hand it a learner, and it finds the task that defeats it.

::: fold Pseudocode and what it costs
```
TableERM(S, k):
  votes ← empty hash map: cell → (junk count, total)
  for i = 1..m:
    c ← first k features of x_i
    votes[c].junk += y_i;  votes[c].total += 1
  table ← for each cell c: 1 if 2·junk > total else 0
  return h(x) = table[first k features of x], else 0

Adversary(A, C, m):
  best ← none
  for each target f: C → {0, 1}:
    total ← 0
    for each sequence (x_1, ..., x_m) in C^m:
      h ← A(((x_1, f(x_1)), ..., (x_m, f(x_m))))
      total += (number of c in C with h(c) ≠ f(c)) / |C|
    if total / |C|^m > risk of best:
      best ← (f, total / |C|^m)
  return best
```

Recall \(O(\cdot)\) from lesson 2: growth at most a constant times what’s inside. **TableERM** takes \(O(mk)\) time and \(O(k \cdot \min(m, 2^k))\) space, and a prediction costs \(O(k)\) expected time. None of it grows with the class size \(2^{2^k}\): searching this class is easy, only the statistics are hard.

**Adversary** runs the learner on \(2^{2m} \cdot (2m)^m\) training sequences and scores each result on \(2m\) messages, so \(O(2^{2m}(2m)^m(t_A + m))\) time, where \(t_A\) is the learner’s own running time, and \(O(m)\) space beyond the learner’s. That count explodes:

```python
runs = [2 ** (2 * m) * (2 * m) ** m for m in (1, 2, 3, 4)]
print(runs)
```

It prints `[8, 256, 13824, 1048576]`. The 256 is the duel and the last one is the first lab. The proof never searches for the worst target. It shows the average is high, and that’s enough.
:::

::: fold Build it yourself
Only the standard library. A message is a string of eight bits.

```python
import itertools

POINTS = (16, 12, 8, 6, 4, 3, 2, 1)
MESSAGES = [
    "11010000", "11010000", "11010001", "00000000", "11000011",
    "01100101", "10101111", "10110010", "11011101", "00000111",
    "11011010", "01101101", "11000110", "00100111", "10001100",
    "01001100", "11010111", "11111001", "01100111", "01011111",
    "11001111", "11111111", "01110001", "11010111", "00010000",
    "10000010", "10011110", "00101111", "01010111", "10111100",
    "11000101", "01011110", "11111011", "11101111", "01001010",
    "01011010", "01101111", "00011110", "11100011", "00011111",
    "10110101", "11100111", "01000100", "01101100", "00001100",
    "01000001", "01001001", "01111100", "10101001", "10011100"]

def f(x):
    return int(sum(p * int(b) for p, b in zip(POINTS, x)) >= 26)

def memorizer(S):
    table = dict(S)
    return lambda x: table.get(x, 0)

S = [(x, f(x)) for x in MESSAGES]

def table_learner(S, k): ...
def true_risk(h, f): ...
def approximation_error(k, f): ...
def adversary(A, C, m): ...

if __name__ == "__main__":
    app = [approximation_error(k, f) * 256 for k in range(9)]
    assert app == [124, 48, 48, 26, 18, 12, 8, 4, 0]
    assert true_risk(table_learner(S, 4), f) == 20 / 256
    assert true_risk(table_learner(S, 8), f) == 102 / 256
    risks = [true_risk(table_learner(S, k), f) for k in range(9)]
    assert min(range(9), key=risks.__getitem__) == 4
    C2 = ["00", "01", "10", "11"]
    assert adversary(memorizer, C2, 2) == ((1, 1, 1, 1), 0.5625)
    C3 = ["000", "001", "010", "011", "100", "101"]
    assert adversary(memorizer, C3, 3)[1] >= 1 / 4
```

1. Implement the four functions. `table_learner` returns a function from messages to labels; `true_risk` averages mistakes over all 256 messages; `adversary` takes a learner (a function from a list of `(x, y)` pairs to a hypothesis), the list `C` and `m`, and returns the worst target (a tuple of labels in the order of `C`) with its expected true risk.
2. Print the true risk of `table_learner(S, k)` for every \(k\) and compare with the expected values at 50 labels. Which rungs did this one sequence treat kindly?
3. Run `adversary` on `table_learner` with \(k = 1\) over the four two-bit messages. Which target beats it, and is that approximation or estimation error?
4. Draw 2,000 training sequences for each of \(m\) = 20, 50, 100 and 300, and find the best \(k\) by simulation.
:::

::: fold Build it yourself: one solution and the answers
```python
import itertools

def table_learner(S, k):
    cells = {}
    for x, y in S:
        cells.setdefault(x[:k], []).append(y)
    t = {c: int(2 * sum(v) > len(v)) for c, v in cells.items()}
    return lambda x: t.get(x[:k], 0)

ALL = ["".join(b) for b in itertools.product("01", repeat=8)]

def true_risk(h, f):
    return sum(h(x) != f(x) for x in ALL) / len(ALL)

def approximation_error(k, f):
    best = table_learner([(x, f(x)) for x in ALL], k)
    return true_risk(best, f)

def adversary(A, C, m):
    best = (None, -1.0)
    for labels in itertools.product([0, 1], repeat=len(C)):
        g = dict(zip(C, labels))
        total = 0
        for xs in itertools.product(C, repeat=m):
            h = A([(x, g[x]) for x in xs])
            total += sum(h(c) != g[c] for c in C)
        risk = total / (len(C) ** m * len(C))
        if risk > best[1]:
            best = (labels, risk)
    return best
```

For task 2 the risks times 256, for \(k = 0\) to 8, are 124, 48, 48, 26, 20, 26, 46, 80, 102. Every rung came out at or below its expected value at 50 labels (rung 1 only barely), so this sequence was a kind one. For task 3, “junk exactly when there’s a link” beats it at 0.5: the table can’t see L, so it’s all approximation error. For task 4, you should land on 3, 4, 5 and 6.
:::

### What people get wrong

**“No free lunch means learning is impossible.”** Impossible *without prior knowledge*. Every task the theorem builds is easy for a learner that expected it.

**“So every learner is as good as any other.”** Only on messages they haven’t seen, and only on average over *all* targets, each counted once. Junk isn’t a random labelling of all text. It has structure, and a class that matches it beats Theo’s filter.

**“A bigger class is safer, it’s more likely to contain the truth.”** More likely, yes. It also holds more lucky impostors, and with few labels they can cost you more than the truth is worth.

**“Approximation error is bad luck with the data.”** It’s fixed by the class and the task before the first example arrives.
