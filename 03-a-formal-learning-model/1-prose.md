# A Formal Learning Model

## When nobody agrees

Two tickets land on the same Monday, both about the company’s weekly design newsletter. It has a link, it comes from a sender nobody has in their contacts, it never says “FREE”, and it arrives in daylight. In lesson 1’s four bits, FLUN (says “FREE”, has a link, unknown sender, sent at night), that makes it message 0110.

The first ticket is from finance: “Why is this junk in my inbox?” The second is from design: “My newsletter is gone. Where did you put it?”

You count the clicks on it. Out of every ten readers, seven press junk and three press keep. Finance has the numbers. Design has a point.

::: guess
Your filter gives message 0110 one label. What’s the smallest share of those readers that any rule, however clever, can disappoint?

- None, if the rule is clever enough: Cleverness doesn’t help. A rule gets the message and nothing else, and finance and design get the same message.
+ 3 in 10: Yes. Say junk, and design is the unhappy side. Nothing does better.
- 5 in 10: That’s a coin. You can do better by taking a side.
- 7 in 10: That’s what you get by siding with design. Legal, but not your best.

---

A hypothesis is a function from messages to labels: one message in, one label out. Say keep and you disappoint seven. Say junk and you disappoint three. On this message **every rule ever written makes mistakes**, not only the rules in your class.
:::

The newsletter isn’t the only troublemaker. People label in a hurry. Somebody marks a “FREE” prize draw as keep while scrolling past it with coffee in the other hand. Nobody is lying. They’re people.

Now think about what you’ve shipped so far. Lesson 1’s learner looks for a rule that agrees with every example, a **consistent** one. With finance and design both in your examples there is no such thing, so it crosses off every candidate and reports FAIL. Lesson 2’s ERM still hands you something, the rule with the fewest mistakes, but its guarantee assumed that some rule never gets anything wrong.

That leaves two questions. What *should* a learner return when the labels disagree with each other? And the harder one: what on earth can you still promise about it?

## Twelve labels and no winner

Start with what you can do today. Here are twelve labelled messages from the mail room, both newsletter clicks among them. The four columns on the right grade the one-feature hypotheses: \(h_F\) says junk exactly when the F bit is 1, \(h_L\) when the L bit is 1, and so on. A cross is a mistake.

| i | FLUN | label | \(h_F\) | \(h_L\) | \(h_U\) | \(h_N\) |
|---|---|---|---|---|---|---|
| 1 | 1101 | junk | | | ✗ | |
| 2 | 0000 | keep | | | | |
| 3 | 0110 | junk (finance) | ✗ | | | ✗ |
| 4 | 1010 | junk | | ✗ | | ✗ |
| 5 | 0011 | keep | | | ✗ | ✗ |
| 6 | 0110 | keep (design) | | ✗ | ✗ | |
| 7 | 1100 | keep (coffee) | ✗ | ✗ | | |
| 8 | 0101 | keep | | ✗ | | ✗ |
| 9 | 1111 | junk | | | | |
| 10 | 0001 | keep | | | | ✗ |
| 11 | 0111 | junk | ✗ | | | |
| 12 | 1000 | junk | | ✗ | ✗ | ✗ |

The empirical risk \(L_S(h)\) is the share of the examples that \(h\) gets wrong, so it’s the crosses in a column divided by 12: 0.25 for \(h_F\), about 0.33 for \(h_U\), about 0.42 for \(h_L\), and 0.5 for \(h_N\). No column is empty. And because of rows 3 and 6, no function of any kind can get below \(1/12\). Realizability isn’t just false for your little class. It’s false for every class.

Here’s the good news. ERM, empirical risk minimization, never asked for a perfect hypothesis, only for the one in your class with the smallest \(L_S\). That still makes sense, and it picks \(h_F\). The code fix is one line: instead of “return a hypothesis with no mistakes, or fail”, write “return the one with the fewest”.

The bad news is the promise. Lesson 2’s guarantee assumed **realizability**: some rule in your class has true risk 0. Its proof went like this. ERM returns a hypothesis with \(L_S = 0\), so if it’s bad, some bad hypothesis looked perfect, and that’s unlikely. Your winner has \(L_S = 0.25\). The first link of the chain is gone.

## Every label is a coin toss

In lesson 2 one function \(f\) gave every message its one true label. No function can give 0110 both of its labels. So where do labels come from? The fix is to **let the label be random too.**

An example is now drawn in two steps. First a message arrives. Then somebody labels it, and that’s a draw as well. For the newsletter, the draw lands on finance’s side seven times in ten and on design’s side three times. What comes out is a pair, such as (0110, junk).

So from now on, \(\mathcal D\) is a distribution over pairs: a **joint distribution** over \(\mathcal X \times \mathcal Y\), where \(\mathcal Y = \{0,1\}\) holds the two labels and \(\times\) means “paired with”. Sixteen messages times two labels makes 32 possible pairs. The two steps of the draw have names:

- the **marginal distribution** \(\mathcal D_x\): how often each message arrives;
- the **conditional probability**: once message \(x\) has arrived, how likely each label is.

With two labels, one number per message covers the second step:

\[ \eta(x) = \mathbb P[\, y = 1 \mid x \,]. \]
Tip: For each message, this number is the chance that it gets labelled junk, given that this is the message that arrived.
Formal: \(\eta\) is the conditional probability of label 1 given \(x\).

Read the bar as “given”. **\(\eta(x)\) (eta) is the chance that message \(x\), once it’s here, gets labelled junk.** For the newsletter, \(\eta = 0.7\): a coin that lands on junk seven times in ten.

Here’s the noisy mail room we’ll live in for the rest of the lesson. All 16 messages arrive equally often, and there are three kinds.

| Messages | How many | \(\eta(x)\) |
|---|---|---|
| start with 1 | 8 | 0.9 |
| 0110, 0111 | 2 | 0.7 |
| all others | 6 | 0.1 |

The first row is “FREE” mail. The second is the newsletter, by day and by night, and it’s a real disagreement. Everywhere else, one click in ten simply slips.

[[diagram:joint]]

Lesson 2’s world is still in here: it’s the case where \(\eta\) is always exactly 0 or exactly 1, so the coin never surprises anybody. (Realizability asks for one thing more: that some hypothesis in your class matches that \(f\).)

With no \(f\) left to compare with, true risk needs a new definition. It’s the chance that \(h\) disagrees with the label of a fresh pair, message and label drawn together.

::: formula
\[ \begin{aligned} \part{risk}{L_{\mathcal D}(h)} &= \part{prob}{\mathbb P_{\part{draw}{(x, y) \sim \mathcal D}}\left[\, \part{wrong}{h(x) \ne y} \,\right]} \\ &= \part{set}{\mathcal D(\{(x, y) : h(x) \ne y\})}. \end{aligned} \]

```python
from itertools import product

X = list(product((0, 1), repeat=4))

def eta(x):
    return 0.9 if x[0] else (0.7 if x[1] and x[2] else 0.1)

def D(x, y):
    return (eta(x) if y == 1 else 1 - eta(x)) / 16

h_F = lambda x: x[0]
pairs = <<draw|[(x, y) for x in X for y in (0, 1)]>>
wrong = [(x, y) for x, y in pairs if <<wrong|h_F(x) != y>>]
total = <<prob|<<set|sum(D(x, y) for x, y in wrong)>>>>
print(len(pairs), len(wrong), <<risk|round(total, 3)>>)
```

```text
32 16 0.175
```

- wrong: The event “the rule’s label differs from the label that was actually drawn”.
  Here: \(h_F\) says keep to the newsletter, so the pair (0110, junk) is a mistake.
- draw: The pair is drawn from \(\mathcal D\). Two things are random now: which message, and which click.
  Here: 32 possible pairs.
- prob: The probability of that event.
  Here: add up the chances of all the pairs where \(h_F\) is wrong.
- set: The same thing said with a set. The braces collect every pair \((x,y)\) such that \(h\) gets it wrong, and \(\mathcal D(\dots)\) is the total probability of the collection.
  Here: 16 of the 32 pairs.
- risk: The subscript is only \(\mathcal D\) now, because \(\mathcal D\) carries the labels too.
  Here: \(L_{\mathcal D}(h_F) = 0.175\).
- all: The chance that \(h\) disagrees with the label a fresh message actually gets.
  Here: 0.175.
:::

You can get the same number by hand. \(h_F\) errs with chance 0.1 on each of the 8 “FREE” messages, 0.7 on each newsletter and 0.1 on each of the other six. The average over 16 messages is \(2.8/16 = 0.175\). The other three rules score much worse: \(h_L\) and \(h_U\) get 0.425, and \(h_N\) gets 0.5.

So \(h_F\) is the best of your four, and even the best one is wrong 17.5% of the time. On the twelve examples it scored 0.25. The empirical risk \(L_S\) is still the plain share of mistakes on your examples, and it’s only an estimate. With twelve examples, a rough one.

::: fold All four true risks, and a neat fact about the empirical risk
```python
from itertools import product

X = list(product((0, 1), repeat=4))

def eta(x):
    return 0.9 if x[0] else (0.7 if x[1] and x[2] else 0.1)

def true_risk(h):
    risks = [(1 - eta(x)) if h(x) else eta(x) for x in X]
    return sum(risks) / len(risks)

for j, name in enumerate("FLUN"):
    print(name, round(true_risk(lambda x: x[j]), 3))
```

It prints 0.175, 0.425, 0.425 and 0.5.

Now the neat fact. In symbols, the empirical risk is \(L_S(h) = |\{i \in [m] : h(x_i) \ne y_i\}| / m\), with \([m]\) the positions 1 to \(m\). Suppose a tiny world picks one of your \(m\) examples at random, each with chance \(1/m\). The true risk of \(h\) in that world is exactly \(L_S(h)\). On the table above, each row has chance \(1/12\), and \(h_F\) is wrong on three rows: 0.25. So **the empirical risk is a true risk**, for a lopsided little world made of your training sequence.
:::

Now draw some examples yourself. Every draw in the lab is a new training sequence from the noisy mail room, and you watch the four empirical risks move around their true values.

[[lab]]

## The best anyone can do

Forget learning for a minute. Suppose an oracle handed you \(\mathcal D\), every probability in it. Could you get every label right?

No. You found that out on Monday: whatever you say about the newsletter, finance or design disagrees. So what’s the least you can be wrong over all the mail?

Take one message at a time. On the newsletter, saying junk is wrong with chance 0.3, saying keep with chance 0.7. Easy choice. On a “FREE” message, say junk and be wrong 0.1 of the time. On the rest, say keep. **Every time, pick the more likely label, and you pay only the smaller of the two chances.** That rule has a name.

**Definition (Bayes optimal predictor).** For a distribution \(\mathcal D\) over \(\mathcal X \times \{0, 1\}\), it is the hypothesis

::: formula
\[ \part{f}{f_{\mathcal D}(x)} = \begin{cases} \part{junk}{1} & \text{if } \part{test}{\part{eta}{\mathbb P[y = 1 \mid x]} \ge 1/2}, \\ \part{keep}{0} & \text{otherwise.} \end{cases} \]

- eta: The chance of junk, given the message. That’s \(\eta(x)\) again.
  Here: 0.7 for the newsletter.
- test: Is junk at least as likely as keep?
  Here: \(0.7 \ge 0.5\), yes.
- junk: If yes, say junk. An exact tie also lands here, and either answer would be as good.
  Here: the newsletter goes to the junk folder.
- keep: In every other case, say keep.
  Here: 0011 has \(\eta = 0.1\), so it stays.
- f: The subscript says this rule is built from \(\mathcal D\). Change the world and the rule changes.
  Here: it junks “FREE” messages and newsletters, and keeps the rest.
- all: For each message, predict the label most labellers would give it.
:::

::: fold Show it in Python
```python
def eta(x):
    return 0.9 if x[0] else (0.7 if x[1] and x[2] else 0.1)

def f_D(x):
    if eta(x) >= 0.5:
        return 1
    return 0

for x in ((1, 0, 0, 0), (0, 1, 1, 0), (0, 0, 1, 1)):
    print(x, eta(x), f_D(x))
```

It prints `(1, 0, 0, 0) 0.9 1`, `(0, 1, 1, 0) 0.7 1` and `(0, 0, 1, 1) 0.1 0`, one message of each kind.
:::

Its true risk, \(L_{\mathcal D}(f_{\mathcal D})\), is called the **Bayes risk**. It’s the chance that even this best guess mislabels a fresh message.

::: formula
\[ \part{risk}{L_{\mathcal D}(f_{\mathcal D})} = \part{sum}{\sum_{x \in \mathcal X}} \part{arrive}{\mathcal D_x(x)} \, \part{min}{\min\{\part{a}{\eta(x)},\ \part{b}{1 - \eta(x)}\}}. \]

```python
from itertools import product

X = list(product((0, 1), repeat=4))

def eta(x):
    return 0.9 if x[0] else (0.7 if x[1] and x[2] else 0.1)

bayes = <<sum|sum(<<arrive|1 / 16>> * <<min|min(<<a|eta(x)>>, <<b|1 - eta(x)>>)>> for x in X)>>
print(<<risk|round(bayes, 3)>>)
```

```text
0.125
```

- a: One way to be wrong: say keep, and the click is junk.
  Here: 0.7 on the newsletter.
- b: The other way: say junk, and the click is keep.
  Here: 0.3 on the newsletter.
- min: \(\min\) takes the smaller of the two. That’s what the best answer costs.
  Here: 0.3.
- arrive: Weigh each message by how often it arrives.
  Here: \(1/16\) each.
- sum: \(\sum\) means “add up”, one term for every message \(x\) in \(\mathcal X\).
  Here: \((8 \cdot 0.1 + 2 \cdot 0.3 + 6 \cdot 0.1)/16\).
- risk: The total is the Bayes risk.
  Here: \(2/16 = 0.125\).
- all: Average, over the messages, the smaller of the two ways to be wrong.
:::

[[diagram:bayes]]

So the Bayes optimal predictor junks a message that says “FREE”, or that has both a link and an unknown sender. That second half is a rule about *two* features. Your four one-feature hypotheses can’t say it, and \(h_F\) pays for that on the newsletters: 0.175 against 0.125.

Can any other rule beat it?

**Claim.** For every distribution \(\mathcal D\) over \(\mathcal X \times \{0, 1\}\) and every \(g: \mathcal X \to \{0, 1\}\), \(L_{\mathcal D}(f_{\mathcal D}) \le L_{\mathcal D}(g)\).

The trick: there’s no clever global argument. Look at one message at a time. Whatever \(g\) says there, it’s wrong with chance \(\eta(x)\) or \(1 - \eta(x)\), and \(f_{\mathcal D}\) always gets the smaller one. Win every message and you’ve won the average.

::: fold The full proof, in four steps, and a brute-force check
*Proof.* We do it for a finite \(\mathcal X\), like ours, where every probability is a sum. The general case is the same argument with integrals.

::: steps
**Split by message.** For any \(g\), \(L_{\mathcal D}(g) = \sum_{x \in \mathcal X} \mathcal D_x(x) \, \mathbb P[y \ne g(x) \mid x]\): each message’s chance of arriving, times the chance that \(g\) is wrong once it has.
Why: the law of total probability. First draw \(x\), then its label.

**One message, two possible costs.** If \(g(x) = 1\), it’s wrong when \(y = 0\), with chance \(1 - \eta(x)\). If \(g(x) = 0\), it’s wrong when \(y = 1\), with chance \(\eta(x)\). Either way \(\mathbb P[y \ne g(x) \mid x] \ge \min\{\eta(x), 1 - \eta(x)\}\).
Why: a number that is one of two numbers is at least the smaller one.

**\(f_{\mathcal D}\) pays exactly the smaller one.** If \(\eta(x) \ge 1/2\), it says 1 and pays \(1 - \eta(x) \le 1/2 \le \eta(x)\). If \(\eta(x) < 1/2\), it says 0 and pays \(\eta(x) < 1/2 < 1 - \eta(x)\).
Why: that’s how it was defined. So on every message, \(\mathbb P[y \ne f_{\mathcal D}(x) \mid x] \le \mathbb P[y \ne g(x) \mid x]\).

**Add it all up.** Multiply both sides by \(\mathcal D_x(x)\) and sum over \(x\). The left side becomes \(L_{\mathcal D}(f_{\mathcal D})\) and the right side \(L_{\mathcal D}(g)\). \(\blacksquare\)
Why: \(\mathcal D_x(x) \ge 0\), so multiplying keeps the inequality. A message that never arrives adds 0, whatever we call its \(\eta\).
:::

The proof covers every distribution at once. For our one distribution, you can also just try all \(2^{16} = 65{,}536\) rules.

```python
from itertools import product

X = list(product((0, 1), repeat=4))

def eta(x):
    return 0.9 if x[0] else (0.7 if x[1] and x[2] else 0.1)

def true_risk(g):
    risks = [(1 - eta(x)) if g[x] else eta(x) for x in X]
    return sum(risks) / len(risks)

bayes = true_risk({x: int(eta(x) >= 0.5) for x in X})
every_g = (dict(zip(X, labels))
           for labels in product((0, 1), repeat=16))
best = min(true_risk(g) for g in every_g)
print(round(bayes, 3), round(best, 3))
assert abs(best - bayes) < 1e-12
```

It prints 0.125 twice. Not one of the 65,536 rules beats it.
:::

So the Bayes risk is a floor under every rule. It’s zero only when every message that can arrive has a certain label.

Then why not ship \(f_{\mathcal D}\) and go home? Because building it takes \(\eta\), and \(\eta\) is part of \(\mathcal D\), and nobody hands you \(\mathcal D\). All you ever get is examples.

## A promise you can keep

Before changing the promise, write the old one down properly. The new one is built in its image.

In lesson 2, messages arrived from a distribution \(\mathcal D\) over \(\mathcal X\), the set of all possible messages. A labelling function \(f\) labelled them, 1 for junk and 0 for keep. The learner saw \(S\), a training sequence of \(m\) examples drawn independently from \(\mathcal D\), written \(S \sim \mathcal D^m\). It was judged by its true risk \(L_{(\mathcal D, f)}(h)\): the chance that \(h\) disagrees with \(f\) on a fresh message.

The promise had two dials.

- **\(\varepsilon\)** (epsilon), the **accuracy parameter**: the true risk you’re willing to live with. The learner doesn’t have to be perfect, only *approximately correct*.
- **\(\delta\)** (delta), the **confidence parameter**: the chance you accept of an unlucky training sequence that breaks the first promise. The learner doesn’t have to succeed every time, only *probably*. (Lesson 2 gave this name to \(1 - \delta\). Same promise, other end.)

Probably approximately correct: **PAC**. The question is whether you can say, before you see any mail, how many labels will buy that.

**Definition (PAC learnability).** A hypothesis class \(\mathcal H\) is **PAC learnable** if two things can be fixed ahead of time:

- a function \(m_{\mathcal H}: (0, 1)^2 \to \mathbb N\), which turns an \(\varepsilon\) and a \(\delta\) into a number of examples;
- a learning algorithm;

and the two pass this test for every \(\varepsilon, \delta \in (0, 1)\), every distribution \(\mathcal D\) over \(\mathcal X\), and every labelling function \(f: \mathcal X \to \{0, 1\}\) for which the realizability assumption holds with respect to \(\mathcal H\), \(\mathcal D\), \(f\):

- the algorithm gets \(m \ge m_{\mathcal H}(\varepsilon, \delta)\) i.i.d. examples, drawn from \(\mathcal D\) and labelled by \(f\);
- it returns a hypothesis \(h\);
- with probability at least \(1 - \delta\) over the choice of those examples, \(L_{(\mathcal D, f)}(h) \le \varepsilon\).

Read the order of events. The function \(m_{\mathcal H}\) gets \(\varepsilon\) and \(\delta\) and nothing else, so it names its number before anyone says what \(\mathcal D\) or \(f\) is. One number has to work for any mail that passes that test. That’s called **distribution-free**.

[[diagram:pac]]

::: questions
**Why can’t I set \(\delta\) to 0 and always succeed?** Because the training sequence is random. It might be one message, drawn over and over. That’s very unlikely, but it can happen, and no learner can do much with it.

**Then why not \(\varepsilon = 0\), perfection when I do succeed?** Because the sequence is finite. Some rare corner of \(\mathcal D\) can be missing from it, and the learner may get that corner wrong.
:::

Many functions may pass the test, since any bigger number of labels passes too. The smallest number of examples that keeps the promise, for each \(\varepsilon\) and \(\delta\), is the **sample complexity** of \(\mathcal H\). That smallest number is what \(m_{\mathcal H}(\varepsilon, \delta)\) means from now on. With that word in hand, lesson 2’s whole result fits on one line.

**Theorem (the finite-class guarantee).** Every finite hypothesis class is PAC learnable (the promise covers mail on which some rule in it is never wrong), and its sample complexity satisfies

::: formula
\[ \part{m}{m_{\mathcal H}(\varepsilon, \delta)} \le \part{up}{\left\lceil \part{div}{\frac{\part{log}{\log}\left(\part{ratio}{\part{size}{|\mathcal H|}/\delta}\right)}{\varepsilon}} \right\rceil} \]

```python
import math

H, eps, delta = <<size|4>>, 0.1, 0.05
ratio = <<ratio|H / delta>>
size_log = <<log|math.log(ratio)>>
labels = <<up|math.ceil(<<div|size_log / eps>>)>>
<<m|print(labels)>>
```

```text
44
```

- size: The bars around a set mean “how many elements”.
  Here: 4 hypotheses.
- ratio: Divide by the failure chance you allow. A stricter \(\delta\) makes this bigger.
  Here: \(4 / 0.05 = 80\).
- log: The natural logarithm. It keeps things gentle: ten times the ratio adds only about 2.3.
  Here: \(\log 80 \approx 4.38\).
- div: Dividing by \(\varepsilon\): an \(\varepsilon\) ten times smaller costs about ten times the labels.
  Here: \(4.38 / 0.1 = 43.8\).
- up: Round up, since nobody can label 0.8 of a message.
  Here: 44.
- m: The \(\le\) says this many is enough. The smallest number that works may be lower.
  Here: at most 44 labels.
- all: Log of “class size over failure chance”, divided by the accuracy, rounded up.
  Here: 44.
:::

*Proof.* Use ERM over \(\mathcal H\). Lesson 2 showed that every whole number \(m \ge \log(|\mathcal H|/\delta)/\varepsilon\) is enough. The smallest such number is that fraction rounded up, and the true minimum can only be smaller. \(\blacksquare\)

The half-brackets \(\lceil\ \rceil\) mean “round up”: 43.8 labels is 44 labels.

::: pencil
The real mail system has 30 features, so the one-feature class has 30 hypotheses. That’s more than seven times as many. How many labels do you need now, with the same \(\varepsilon\) and \(\delta\)?

:::: answer Check your answer
\(\lceil \log(30/0.05)/0.1 \rceil = \lceil 63.97 \rceil = 64\). The class grew more than sevenfold and the bill grew by 20 labels. That’s the logarithm working for you.
::::
:::

::: fold Put the guarantee on trial: 20,000 runs in Python
This is lesson 1’s world: four features, all 16 messages equally likely, junk exactly when the message says “FREE”. ERM picks one of its consistent hypotheses at random. A miss is a run whose true risk is above \(\varepsilon\). Every wrong feature disagrees with “FREE” half the time, so here an impostor that wins is always a miss.

```python
import math, random

eps, delta = 0.1, 0.05
for H in (4, 30):
    print(H, math.ceil(math.log(H / delta) / eps))

rng = random.Random(1)

def erm(S):
    H = [j for j in range(4) if all(x[j] == y for x, y in S)]
    return rng.choice(H)

for m in (6, 44):
    misses = 0
    for _ in range(20000):
        xs = [rng.choices((0, 1), k=4) for _ in range(m)]
        S = [(x, x[0]) for x in xs]
        misses += (0.0 if erm(S) == 0 else 0.5) > eps
    print(m, round(misses / 20000, 3))
assert misses / 20000 <= delta
```

It prints 44 and 64, then the share of misses: 0.023 with only 6 examples, and 0.0 with 44. The bound is safe, and here it’s very generous: a wrong feature survives 44 examples with chance \(2^{-44}\), about one in 18 trillion, and there are only three of them.
:::

::: cauliflower
Finite isn’t the only way to be learnable. “Junk when the spam score is above \(t\)” is one rule for every number \(t\), infinitely many, and it’s PAC learnable too. What really decides it is a measure called the VC dimension. That can wait until later on.
:::

### Now change it

That promise needs a rule that’s never wrong, and finance and design have seen to it that there isn’t one. So what should the new promise say? Try the obvious candidates.

**“True risk at most \(\varepsilon\).”** That can’t be kept. In the noisy mail room every rule has true risk at least 0.125. Ask for \(\varepsilon = 0.1\) and no pile of labels will ever deliver it.

**“True risk within \(\varepsilon\) of the Bayes risk.”** Better, but still too much to ask in general. In a world with 16 messages you can get there with enough labels: the common messages get labelled many times, and the rare ones barely count. With infinitely many possible messages and no assumption at all about \(\mathcal D\), no learner can promise it from a number of labels fixed in advance. (That theorem is called No-Free-Lunch, and it comes later on.)

What’s left? Let’s hear the two candidates for “as good as it gets”.

::: talk
**Bayes:** I’m the real floor. In this mail room, nobody goes below 0.125.

**Best in Class:** And who can write you down? Your rule looks at three features at once. I’m \(h_F\), 0.175, and the learner can actually pick me.

**Bayes:** You leave 0.05 on the table.

**Best in Class:** That’s the price of choosing this class before seeing any mail. And lesson 1 says we have to choose one.

**Bayes:** So the learner gets judged against you? Choose a silly class and anyone looks good.

**Best in Class:** Yes. Judged against me, the promise is only as good as I am.
:::

That’s the deal. **Don’t aim for zero. Aim for the best rule in your class, and get within \(\varepsilon\) of it.**

**Definition (Agnostic PAC learnability).** A hypothesis class \(\mathcal H\) is **agnostic PAC learnable** if the same two things can be fixed ahead of time, a function \(m_{\mathcal H}: (0, 1)^2 \to \mathbb N\) and a learning algorithm, and they pass this test for every \(\varepsilon, \delta \in (0, 1)\) and **every distribution \(\mathcal D\) over \(\mathcal X \times \mathcal Y\)**, with no \(f\) and no realizability:

- the algorithm gets \(m \ge m_{\mathcal H}(\varepsilon, \delta)\) i.i.d. examples drawn from \(\mathcal D\);
- it returns a hypothesis \(h\);
- with probability at least \(1 - \delta\) over the choice of those \(m\) examples, **\(h\) is within \(\varepsilon\) of the best in the class**, which means

::: formula
\[ \part{mine}{L_{\mathcal D}(h)} \le \part{best}{\min_{h' \in \mathcal H} \part{each}{L_{\mathcal D}(h')}} \part{slack}{{} + \varepsilon}. \]

- each: The true risk of each hypothesis \(h'\) in the class. (“h prime” is just a second name, so it doesn’t clash with \(h\).)
  Here: 0.175, 0.425, 0.425, 0.5.
- best: The smallest of them as \(h'\) runs over the whole class.
  Here: 0.175, the best in the class.
- slack: The extra you forgive.
  Here: \(0.175 + 0.05 = 0.225\).
- mine: The true risk of the hypothesis the learner returned. It must not go over that limit.
  Here: only \(h_F\) gets under 0.225.
- all: The returned hypothesis is at most \(\varepsilon\) worse than the best one in the class.
:::

::: fold Show it in Python
```python
eps = 0.05
risks = {"F": 0.175, "L": 0.425, "U": 0.425, "N": 0.5}
best = min(risks.values())
limit = best + eps
passing = [j for j, mine in risks.items() if mine <= limit]
print(round(limit, 3), passing)
```

It prints `0.225 ['F']`: only the “FREE” rule gets under the limit.
:::

“Agnostic” means the learner no longer believes that its class contains a perfect rule, or anything else about \(\mathcal D\). If it happens that one does, the best in the class has true risk 0, and the promise shrinks back to the old one: \(L_{\mathcal D}(h) \le \varepsilon\).

[[diagram:ladder]]

::: romanesco
Whenever someone says “within 5%”, ask: of what? Here it’s of the best rule in a class that a human chose.
:::

::: fold Does ERM keep this promise here? A simulation
```python
import random
from itertools import product

X = list(product((0, 1), repeat=4))

def eta(x):
    return 0.9 if x[0] else (0.7 if x[1] and x[2] else 0.1)

true_risk = [sum((1 - eta(x)) if x[j] else eta(x) for x in X) / 16
             for j in range(4)]
eps, delta, m = 0.05, 0.05, 50
rng = random.Random(3)
misses = 0
for _ in range(20000):
    xs = rng.choices(X, k=m)
    S = [(x, int(rng.random() < eta(x))) for x in xs]
    j = min(range(4), key=lambda j: sum(x[j] != y for x, y in S))
    misses += true_risk[j] > min(true_risk) + eps
print(round(min(true_risk), 3), round(misses / 20000, 3))
assert misses / 20000 <= delta
```

It prints 0.175 and 0.006: with 50 examples, about 6 runs in 1,000 miss. Look at what a miss is measured against: the best in the class, never zero and never the Bayes risk.
:::

## Fix the bug

The newsletter fight isn’t going away, and neither are the hurried clicks. Your manager wants it in writing anyway: **with probability at least 95%, the filter’s true risk is at most 0.05 above the best rule in its class.** That’s \(\varepsilon = 0.05\) and \(\delta = 0.05\).

Labels cost people’s time, so buy few. You also get to choose the class, and each class has its own cheapest budget that keeps the promise. You win by landing within 10% of it. The classes:

| Class | Rules in it | Best true risk |
|---|---|---|
| one feature | 4 | 0.175 |
| any rule on F, L, U | \(2^8 = 256\) | 0.125 |
| anything goes | \(2^{16} = 65{,}536\) | 0.125 |

The middle class may give any answer for each combination of F, L and U, and ignores the night bit. “Anything goes” gives any answer to any message.

We built this world ourselves, so the lab can do what you never could at work: draw the training sequence again and again, and count how often your choice misses.

[[lab-act2]]

Once you’ve kept the promise, come and see what you bought. Each cell has two numbers: the average true risk of the filter ERM ships, then how often it misses its own target, \(\min_{h \in \mathcal H} L_{\mathcal D}(h) + 0.05\). In the two bigger classes, ties and unseen messages go to keep. With one feature, a tie goes to the first of F, L, U, N.

| \(m\) | one feature | F, L, U | anything |
|---|---|---|---|
| 20 | .191, 6% | .215, 55% | .308, 97% |
| 50 | .176, 0.6% | .146, 10% | .194, 50% |
| 100 | .175, 0.01% | .130, 0.6% | .146, 8.5% |
| 200 | .175, ≈0% | .126, ≈0% | .130, 0.2% |

At 20 labels the tiny class wins outright. By 50 the middle class has passed it, and by 100 even “anything goes” is ahead. But the tiny class never gets below 0.175: no number of labels buys back what its bias left out. A small class finds its best quickly, and its best may be poor. A big class has a better best and takes longer to find it. Two classes can reach 0.125. The one whose bias is *right* gets there first: it ignores the one feature that tells you nothing.

## What you have now

::: recap
- When labels disagree, no rule is perfect. Model the label as random: \(\mathcal D\) is a distribution over message and label pairs.
- The Bayes optimal predictor, the more likely label for each message, has the smallest true risk possible. It needs \(\mathcal D\), so nobody can build it from the definition.
- Agnostic PAC learning promises, with probability at least \(1 - \delta\), a true risk within \(\varepsilon\) of the best in the class.
- With no noise and a class that holds the truth, this is the old PAC promise.
- Later on, “PAC” means this promise with any loss function, not only wrong labels. The first part below shows it.
:::

## The next bug

You shipped a promise with a straight face, and in this mail room it’s true. But look at how you checked it. The lab knew \(\mathcal D\), so it could draw a thousand training sequences and count. At work you get one training sequence, and \(\mathcal D\) never shows itself. Lesson 2 didn’t need it, because it had a proof. You don’t have one for this promise yet.

Meanwhile the team has built something helpful: a dashboard. One row per rule, each with its empirical risk on this week’s labels. Every Monday you ship the top row. This Monday the top row says 18% wrong. By Friday, production disagrees, and not in your favor. Every number on the dashboard was counted correctly. So why does the winner flatter?

## Still not tired?

The dashboard can wait. What follows fills in the rest of the model, and later lessons lean on the first part, so read that one before you go on.

### One price tag for every job

So far a rule answers junk or keep, and a mistake is a mistake. What if the mail room wants folders, or wants to predict how long a message will sit unread? One idea covers them all: **put a price on using rule \(h\) on example \(z\)**. That price is the **loss**, and both risks become averages of it.

::: fold Folders and waiting times: two jobs beyond junk and keep
**Multiclass classification.** The mail room adds folders: keep, junk, invoices, travel. Now \(\mathcal Y\) has four labels. An example is still a pair \((x, y)\), a hypothesis is still a function from \(\mathcal X\) to \(\mathcal Y\), and the risk can still be the chance of a wrong label.

**Regression.** Now predict how many minutes a message sits unread. The labels are real numbers, and \(\mathcal Y\) is often called the **target set**. “Wrong or right” is the wrong question here: 41 minutes for a message read after 40 is nearly right. So square the gap: 41 against 40 costs 1, and 41 against 50 costs 81. Big misses hurt much more than small ones.

The label is random here too. Say one message waits 40 minutes for half its readers and 50 for the other half. Then we score a rule by its **expected** squared gap, \(L_{\mathcal D}(h) = \mathbb E_{(x,y) \sim \mathcal D}[(h(x) - y)^2]\). The \(\mathbb E\) is an average over all pairs, each weighted by its probability.

```python
outcomes = [(40, 0.5), (50, 0.5)]

def expected_loss(c):
    return sum(p * (c - y) ** 2 for y, p in outcomes)

for c in (41, 45):
    print(c, expected_loss(c))
```

It prints `41 41.0` and `45 25.0`. Answering 45, right in the middle, beats answering 41.
:::

::: fold The loss function, and the two risks it gives you
Take your hypotheses \(\mathcal H\) and a set \(Z\) of examples. A **loss function** is any function

\[ \ell: \mathcal H \times Z \to \mathbb R_+. \]
Tip: A loss function takes a hypothesis and one example, and returns a cost that is zero or more.

A hypothesis and an example go in, a cost of 0 or more comes out. For prediction, \(Z = \mathcal X \times \mathcal Y\). We allow any set \(Z\), because in some problems, such as grouping messages nobody labelled, an example isn’t a pair at all.

The **true risk** is the expected loss on a fresh example, \(L_{\mathcal D}(h) = \mathbb E_{z \sim \mathcal D}[\ell(h, z)]\). The **empirical risk** is the average loss on \(S = (z_1, \dots, z_m)\).

::: formula
\[ \part{risk}{L_S(h)} = \part{avg}{\frac{1}{m}} \part{sum}{\sum_{i=1}^{m}} \part{loss}{\ell(h, z_i)}. \]

```python
S = [("1101", 1), ("0000", 0), ("0110", 1), ("1010", 1),
     ("0011", 0), ("0110", 0), ("1100", 0), ("0101", 0),
     ("1111", 1), ("0001", 0), ("0111", 1), ("1000", 1)]

def loss(h, z):
    x, y = z
    return int(h(x) != y)

h_F = lambda x: int(x[0])
total = <<sum|sum(<<loss|loss(h_F, z)>> for z in S)>>
print(<<risk|<<avg|total / len(S)>>>>)
```

```text
0.25
```

- loss: The price of using \(h\) on the \(i\)-th example.
  Here: 1 on rows 3, 7 and 11, and 0 on the other nine.
- sum: Add the prices of all \(m\) examples, \(i\) running from 1 to \(m\).
  Here: 3.
- avg: Divide by how many there are.
  Here: \(3/12\).
- risk: The average price on the examples you have.
  Here: 0.25.
- all: Price every example, add, divide by \(m\).
:::

Two price lists cover everything so far.

- The **0-1 loss**, for classification: \(\ell_{0-1}(h, (x,y))\) is 0 if \(h(x) = y\) and 1 if not.
- The **square loss**, for regression: \(\ell_{sq}(h, (x,y)) = (h(x) - y)^2\).

[[diagram:losses]]

Does the new true risk agree with the old one? With the 0-1 loss, yes. A random number \(\alpha\) that is only ever 0 or 1 has \(\mathbb E[\alpha] = 0 \cdot \mathbb P[\alpha = 0] + 1 \cdot \mathbb P[\alpha = 1] = \mathbb P[\alpha = 1]\). The 0-1 loss is such a number, so its expected value is the chance of a mistake. On the newsletter, \(h_F\) loses 1 with chance 0.7, so its expected loss there is 0.7.
:::

::: fold The most general definition, the one later lessons mean by “PAC”
**Definition (Agnostic PAC learnability for general loss functions).** Fix a set \(Z\) and a loss \(\ell: \mathcal H \times Z \to \mathbb R_+\), and let the true risk be the expected loss, \(L_{\mathcal D}(h) = \mathbb E_{z \sim \mathcal D}[\ell(h, z)]\). Then \(\mathcal H\) is agnostic PAC learnable with respect to \(Z\) and \(\ell\) if a function \(m_{\mathcal H}: (0, 1)^2 \to \mathbb N\) and a learning algorithm can be fixed ahead of time that pass this test for every \(\varepsilon, \delta \in (0, 1)\) and every distribution \(\mathcal D\) over \(Z\):

- the algorithm gets \(m \ge m_{\mathcal H}(\varepsilon, \delta)\) i.i.d. examples drawn from \(\mathcal D\);
- it returns \(h \in \mathcal H\);
- with probability at least \(1 - \delta\) over the choice of those \(m\) examples,

\[ L_{\mathcal D}(h) \le \min_{h' \in \mathcal H} L_{\mathcal D}(h') + \varepsilon. \]
Tip: On fresh examples, the returned hypothesis costs on average at most \(\varepsilon\) more than the best the class could have done.
Formal: Required with probability at least \(1 - \delta\) over the \(m \ge m_{\mathcal H}(\varepsilon, \delta)\) examples, for every distribution \(\mathcal D\) over \(Z\).

It’s the same promise, at most \(\varepsilon\) worse than the best in the class, with risk now meaning expected loss.

**A fine point about measurability.** For that expectation to exist, \(\ell(h, z)\) has to be a random variable for each \(h\): the function \(z \mapsto \ell(h, z)\) must be measurable for the \(\sigma\)-algebra (the collection of events that have a probability) on which \(\mathcal D\) is defined. On a finite set like ours this is automatic.

**Proper or not.** The definition makes the learner return a member of \(\mathcal H\). That is **proper** learning. Sometimes we let it answer from a bigger class \(\mathcal H' \supseteq \mathcal H\), as long as the loss can price its members too and \(L_{\mathcal D}(h') \le \min_{h \in \mathcal H} L_{\mathcal D}(h) + \varepsilon\). That is **representation-independent** learning, sometimes called “improper”, though there’s nothing rude about it.
:::

### What people get wrong

**“Agnostic PAC with \(\varepsilon = 0.01\) means at most 1% wrong.”** “At most one point worse than the best in my class. Here that could be 18.5% wrong.”

**“Enough data gets true risk to zero.”** “Not while three readers in ten want their newsletter.”

**“The goal is the smallest empirical risk.”** “That’s the method. The goal is a small true risk.” The fold below has a learner that shows the difference painfully well.

**“PAC learnable means it finds the best hypothesis.”** “Probably, and approximately.” Both words stay.

### The learner as code

::: fold Pseudocode, what it costs, and the memorizer’s comeback
A PAC learner ships as two things: an algorithm \(A\) that turns a training sequence into a hypothesis, and the function \(m_{\mathcal H}\) that says how much to label. You pick \(\varepsilon\) and \(\delta\), collect \(m_{\mathcal H}(\varepsilon, \delta)\) labelled messages as they arrive, run \(A\), and ship. \(A\) never sees \(\varepsilon\) or \(\delta\). They only decide how much data it gets.

```
ERM(H, loss, S):
  best ← +infinity
  for h in H:
    total ← 0
    for i = 1..m:
      total ← total + loss(h, z_i)
    if total < best:
      best ← total
      h_best ← h
  return h_best
```

Comparing totals picks the same winner as comparing averages. Ties go to the first found, which is allowed: ERM may return any of the tied hypotheses.

**Cost.** If one loss evaluation takes time \(c\), the loop takes \(O(m \cdot |\mathcal H| \cdot c)\) (the big \(O\) reads “at most in proportion to”) and \(O(1)\) extra space beyond the input.

```python
rows = ("1101 1 0000 0 0110 1 1010 1 0011 0 0110 0 "
        "1100 0 0101 0 1111 1 0001 0 0111 1 1000 1").split()
S = [(rows[i], int(rows[i + 1])) for i in range(0, 24, 2)]
calls = 0

def loss(j, z):
    global calls
    calls += 1
    return int(int(z[0][j]) != z[1])

best = min(range(4), key=lambda j: sum(loss(j, z) for z in S))
print(len(S), calls, "FLUN"[best])
```

It prints `12 48 F`: 48 loss evaluations, and ERM picks \(h_F\). For \(d\) one-feature rules, \(c = O(1)\), so the cost is \(O(md)\).

**Anything goes, without the loop.** Looping over 65,536 rules would be silly. With the 0-1 loss, each message’s label can be chosen separately, so just count junk and keep votes for each message and take the majority, with a default for ties and unseen messages. That is \(O(m)\) expected time with a hash map. It’s lesson 1’s memorizer, taught to cope with disagreement. On the twelve examples it reaches \(L_S = 1/12\), the lowest possible, and its true risk is 0.35, twice that of \(h_F\). It learned the coffee-in-hand click as gospel, and it says keep to the three “FREE” messages it never saw.

**The Bayes optimal predictor as code** would be a lookup table: \(O(|\mathcal X|)\) to fill, \(O(1)\) per message. Computing isn’t the problem. Knowing \(\eta\) is.
:::

::: fold Build it yourself
Standard library only. Fill in the four functions and press the button.

```python
from itertools import product

X = list(product((0, 1), repeat=4))
BITS = ("1101 0000 0110 1010 0011 0110 "
        "1100 0101 1111 0001 0111 1000").split()
LABELS = (1, 0, 1, 1, 0, 0, 0, 0, 1, 0, 1, 1)
S = [(tuple(map(int, b)), y) for b, y in zip(BITS, LABELS)]
H = [lambda x, j=j: x[j] for j in range(4)]

def eta(x): ...            # 0.9, 0.7 or 0.1
def true_risk(h): ...      # exact, over all 16 messages
def erm(H, S): ...         # 0-1 loss, ties to the first
def tally(S): ...          # majority per message, else keep

assert abs(true_risk(erm(H, S)) - 0.175) < 1e-9
assert sum(tally(S)(x) != y for x, y in S) == 1
assert abs(true_risk(tally(S)) - 0.35) < 1e-9
```

Then one more. For \(m\) = 10, 20, 50, 100 and 200, draw 20,000 training sequences and estimate how often ERM over the one-feature class returns a rule with true risk above \(0.175 + 0.05\). Guess the shape first. Why can’t the finite-class guarantee predict these numbers?
:::

::: fold Build it yourself: one solution
```python
from itertools import product
import random

X = list(product((0, 1), repeat=4))
H = [lambda x, j=j: x[j] for j in range(4)]

def eta(x):
    return 0.9 if x[0] else (0.7 if x[1] and x[2] else 0.1)

def true_risk(h):
    return sum((1 - eta(x)) if h(x) else eta(x) for x in X) / 16

def erm(H, S):
    return min(H, key=lambda h: sum(h(x) != y for x, y in S))

def tally(S):
    votes = {}
    for x, y in S:
        votes[x] = votes.get(x, 0) + (1 if y else -1)
    return lambda x: int(votes.get(x, 0) > 0)

risks = [true_risk(h) for h in H]
rng = random.Random(0)
for m in (10, 20, 50, 100, 200):
    misses = 0
    for _ in range(20000):
        xs = rng.choices(X, k=m)
        S = [(x, int(rng.random() < eta(x))) for x in xs]
        best = min(range(4),
                   key=lambda j: sum(x[j] != y for x, y in S))
        misses += risks[best] > 0.225
    print(m, misses / 20000)
```

The shares fall fast, roughly exponentially, from about 14% at 10 examples to practically none at 100. The finite-class guarantee can’t predict them because it assumes realizability, and no rule here has true risk 0.
:::

### Concept check

Write something down before you peek. A wrong answer with a reason beats a right one without.

**1. Total disagreement.** Suppose \(\eta(x) = 1/2\) for every message. What is the Bayes risk? Which rules are Bayes optimal? What does an agnostic PAC learner for the one-feature class promise here, and is the promise worth anything?

::: fold Check your answer to question 1
Every rule is wrong half the time on every message, so the Bayes risk is 0.5 and *every* rule is Bayes optimal (\(f_{\mathcal D}\) itself says junk everywhere, by its tie rule). The best in the class is 0.5, so the promise \(L_{\mathcal D}(h) \le 0.5 + \varepsilon\) holds for every rule and every training sequence. Kept without effort, and worthless as a filter. The features say nothing about the labels, so there is nothing to learn.
:::

**2. A generous colleague.** “Our learner is agnostic PAC for the one-feature class with \(\varepsilon = 0.02\) and \(\delta = 0.01\). So with enough examples, at most 2% of messages will be mislabelled, guaranteed.” Find every mistake, and give the correct statement for the noisy mail room.

::: fold Check your answer to question 2
The 2% is measured from the best in the class, not from zero. “Guaranteed” should be “with probability at least 0.99 over the draw of the training sequence”. “Enough” means \(m \ge m_{\mathcal H}(0.02, 0.01)\), a number fixed before anyone sees \(\mathcal D\). And the risk is about fresh messages, not a count of the inbox. Correct: with probability at least 0.99, the returned rule has \(L_{\mathcal D}(h) \le 0.175 + 0.02 = 0.195\).
:::

**3. A shrug as an answer.** Now a rule may answer any number \(c\) from 0 to 1, scored by the square loss, the gap to the label, squared. For the newsletter, \(\eta = 0.7\), which \(c\) has the smallest expected loss? With the 0-1 loss and answers 0 or 1, which answer wins? Why do they differ?

::: fold Check your answer to question 3
The expected square loss is \(0.7 (1-c)^2 + 0.3 c^2 = (c - 0.7)^2 + 0.21\). The smallest is at \(c = 0.7\), where it’s 0.21. With the 0-1 loss, say junk and pay 0.3. The square loss rewards reporting the probability itself. The 0-1 loss only cares which side of 1/2 you’re on.
:::

### Problems

Three to chew on. Each has a hint and then a solution.

**Problem 1: stricter costs more.** Show that \(m_{\mathcal H}(\varepsilon, \delta)\) never increases when \(\varepsilon\) grows, or when \(\delta\) grows.

::: fold Hint and solution for problem 1
Hint: if a number of examples keeps a strict promise, does it keep a looser one?

Take \(\varepsilon_1 \le \varepsilon_2\) and let \(m_1 = m_{\mathcal H}(\varepsilon_1, \delta)\). Some learner keeps the promise \((\varepsilon_1, \delta)\) from \(m_1\) examples on. Take that one. For every \(m \ge m_1\), the event \(L \le \varepsilon_1\) has probability at least \(1 - \delta\). That event is contained in \(L \le \varepsilon_2\), which is therefore at least as likely. So \(m_1\) also meets the requirement at \((\varepsilon_2, \delta)\), and the *smallest* number that does, \(m_{\mathcal H}(\varepsilon_2, \delta)\), is at most \(m_1\). For \(\delta_1 \le \delta_2\), a probability of at least \(1 - \delta_1\) is also at least \(1 - \delta_2\), and the same argument applies, again starting from a learner that keeps the stricter promise.
:::

**Problem 2: rules made of “and”.** Messages are \(d\) bits, and a rule is an AND of features or their negations, such as “F and not N”. Include one rule that always says keep. Under realizability, show that the class is PAC learnable and say how many labels are enough. Then write a learner that finds a rule with no mistakes on the examples without trying all the rules one by one. How long does it take?

::: fold Hint and solution for problem 2
Hint: start with the fussiest rule there is, and let each junk example relax it.

Each feature appears as itself, negated, or not at all, which gives \(3^d\) rules, plus the always-keep rule: \(|\mathcal H| = 3^d + 1\). The class is finite, so \(m_{\mathcal H}(\varepsilon, \delta) \le \lceil \log((3^d + 1)/\delta)/\varepsilon \rceil\). With \(\varepsilon = 0.1\), \(\delta = 0.05\): 75 labels for \(d = 4\), and 360 for \(d = 30\).

Algorithm: begin with the AND of all \(2d\) literals (every feature and its negation), which says keep to everything. For each junk example, delete the literals that are false on it. A literal of the true rule is true on every junk message, so it’s never deleted. So your rule is at least as fussy as the truth: it says junk only when the truth does, and every keep example is safe. Each junk example is matched by construction. The empirical risk is 0, so this is ERM, in time \(O(dm)\). If no junk example ever arrives, you still have the always-keep rule.
:::

**Problem 3: can hedging beat Bayes?** A probabilistic rule says junk with probability \(h(x) \in [0, 1]\), and its loss is \(|h(x) - y|\). Show that the Bayes optimal predictor still has the smallest risk.

::: fold Hint and solution for problem 3
Hint: fix one message and draw its expected loss as a function of \(h(x)\).

On one message, the expected loss is \(\eta (1 - h) + (1 - \eta) h = \eta + h (1 - 2\eta)\), writing \(h\) for \(h(x)\). That’s a straight line in \(h\), so its minimum over \([0,1]\) sits at an end: \(h = 1\) costs \(1 - \eta\), and \(h = 0\) costs \(\eta\). The minimum is \(\min\{\eta, 1 - \eta\}\), exactly what \(f_{\mathcal D}\) pays. Average over messages and no hedger does better.
:::

### Where this came from

::: fold Who wrote these definitions down
The name and the two dials are Leslie Valiant’s, from 1984, and they were part of why he received the Turing Award in 2010. He was strict about the clock as well: the learner had to be fast, and its appetite for examples modest, meaning polynomial in \(1/\varepsilon\), \(1/\delta\) and the length of the rules. We keep the two questions apart, labels now and running time later on.

The agnostic version, which drops the perfect rule, got a general form from David Haussler in 1992. The general setting here, any loss on any kind of example, follows work by Vladimir Vapnik and Alexey Chervonenkis that starts around 1971.

One habit to carry with you: from here on, “PAC learnable” means the general, agnostic version, with whatever loss the context gives. When we mean the realizable one, we’ll say so.
:::
