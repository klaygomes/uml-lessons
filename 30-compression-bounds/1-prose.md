# Compression Bounds

## Four messages are enough to rebuild it

“I only needed four,” says the auditor.

She has your tightest-box filter on her desk, the one from [lesson 8](../../08-runtime-of-learning/3-page/3-page.html). It reads two scores of a message, the share of capital letters in the subject and the share of the body taken up by links, and calls it junk when both fall inside a box. This quarter it learned from 10,000 labelled messages.

She has been deleting them and retraining, to see which ones matter. Nearly all of them don’t. Four are left: among the junk, the one with the fewest capitals, the one with the most, the one with the fewest links and the one with the most. Retrain on those four alone, and you get the very same box.

“So the other 9,996 never shaped it,” she says. “That makes them an exam it hasn’t seen. It passed. Is that a certificate?”

She’s asking for a ceiling on the true risk, the chance that the filter gets the next message wrong. [Lesson 6a](../../06a-vc-dimension/3-page/3-page.html) can give one by counting what all boxes can do, but that certificate never asks how your box was built. Do her four messages buy a certificate of their own? They do. There’s also a catch, and it’s a good one.

## Rebuild it with your own hands

Ten thousand is too many to watch, so here are the eight messages from lesson 8. Junk is 1, keep is 0.

| message | capitals | links | label |
|---|---|---|---|
| 1 | 0.35 | 0.25 | junk |
| 2 | 0.60 | 0.50 | junk |
| 3 | 0.50 | 0.30 | junk |
| 4 | 0.75 | 0.40 | junk |
| 5 | 0.10 | 0.30 | keep |
| 6 | 0.90 | 0.50 | keep |
| 7 | 0.50 | 0.80 | keep |
| 8 | 0.40 | 0.10 | keep |

Now play her game. You may keep **at most four** of the eight. The filter is rebuilt from those alone: it draws the smallest box around the junk you kept. Everything you threw out comes back as its exam.

[[lab]]

Look at what you just did, because it has two halves. First you **chose** a short list of positions in the training mail, and you could only choose well after looking at all of it. Then something much dumber **rebuilt** the filter from the examples at those positions, without ever seeing the rest.

Written out for the box, the chooser asks four questions and writes down who wins each one:

| place in the list | question, asked of the junk | winner |
|---|---|---|
| 1 | fewest capitals? | message 1 |
| 2 | most capitals? | message 4 |
| 3 | fewest links? | message 1 |
| 4 | most links? | message 2 |

The list is \((1, 4, 1, 2)\). Four places, three different messages, because message 1 wins twice. A chooser and a rebuilder that give back a rule with no mistakes on the whole training mail, every time some rule of the class could have, are called a **compression scheme**, and the length of the list is its **size**. Here the size is 4, whatever the repeats.

::: pencil
Message 1 does two jobs. Delete it from the table. Which four places come out now, does the size change, and does the new box pass the other messages?

:::: answer Check your answer
Among the junk that’s left (2, 3 and 4), message 3 has both the fewest capitals (0.50) and the fewest links (0.30), so it takes over both of message 1’s places: messages 3, 4, 3, 2. The size is still 4, with three different messages. The box shrinks to capitals 0.50 to 0.75 and links 0.30 to 0.50, and it makes no mistake on the seven messages that remain.
::::
:::

The box isn’t the only rule like this. The widest street of [lesson 15a](../../15a-hard-svm/3-page/3-page.html) stood on three of its eight messages, the ones on its curbs. Hand those three alone to the street builder and it paves the same street, and the five you held back are all on their correct sides. [Lesson 15b](../../15b-soft-svm/3-page/3-page.html) proved it, and called those three the support vectors.

## Who chose the four?

So the leftover messages passed. Before we sign anything, the auditor and you have something to settle.

::: talk
**Auditor:** Leftovers are a test set. The box never used them.

**You:** Who chose the four?

**Auditor:** Your code did.

**You:** After reading all the mail. A message is a leftover *because* it didn’t make the list.

**Auditor:** It still wasn’t used to draw the box.

**You:** It was used to decide which messages would draw it.
:::

Does that matter? Let’s build a world where the answer can’t hide.

::: guess
In this world the labels are coin flips, so **every** rule is wrong on half of all new mail. You have 20 messages with one score each. A learner keeps one message, and its rule is “junk when the score is at least that message’s score”. It tries all 20 choices, grades each on the other 19, and ships the best. What share of its exam does the winner typically get wrong?

- About half, like on new mail: Each single rule does, on average. But you didn’t ship a single rule. You shipped the best of twenty.
+ About a third: Yes. Typically 7 of 19 wrong, about 37%, for a rule that is wrong half the time.
- None at all: Twenty tries are nowhere near enough to get that lucky on 19 coin flips.

---

The leftovers flattered the winner: typically 37% wrong on the exam, against 50% on new mail. It’s the lucky row of [lesson 4](../../04-uniform-convergence/3-page/3-page.html) all over again. Each grade alone is honest. Choosing *by* the grade is what spoils it.
:::

::: fold Run the coin-flip world yourself
```python
import random
rng, m = random.Random(30), 20
best, first = [], []
for _ in range(10_000):
    S = [(rng.random(), rng.random() < 0.5) for _ in range(m)]
    grade = []
    for i, (t, _) in enumerate(S):
        rest = S[:i] + S[i + 1:]
        wrong = sum((x >= t) != y for x, y in rest)
        grade.append(wrong / (m - 1))
    best.append(min(grade))
    first.append(grade[0])
print(round(sum(first) / len(first), 3),
      round(sorted(best)[len(best) // 2], 3))
```

It prints `0.501 0.368`. The rule built from message 1, fixed before looking, is wrong on half its exam, as it should be. The typical best of twenty is wrong on 7 of 19.
:::

Your box learner didn’t go shopping for a grade. It kept the extremes. But a theorem that covers “rebuilt from four of its examples” can’t peek inside the code to see why those four were picked. It has to charge for the most that any chooser could have done.

::: /guess

## What the choosing costs

Start with the easy case: somebody names the positions **before** any mail arrives, say 1, 2, 3 and 4. The rule built from them is settled before it meets message 5, so messages 5 to 10,000 are a perfectly honest exam. Say its true risk is worse than some limit, \(\varepsilon\). It passes one fresh message with chance below \(1 - \varepsilon\), and all 9,996 with chance at most \((1-\varepsilon)^{9996}\). That’s the sum you did in [lesson 2](../../02-a-gentle-start/3-page/3-page.html), and it dies fast.

Now let the chooser look first. It can pick any list of four positions, and each entry can be any of \(m\) messages, so there are \(m^4\) lists. For 10,000 messages that’s \(10^{16}\) lists, each with its own rule (some of them alike) and its own leftovers. Here’s the trick: **every one of those lists could have been named in advance.** So each has that same small chance of fooling us. Whatever list the chooser ends up with is one of them, and the chance that *any* of them is bad and still passes is at most all those small chances added up. That adding up is the union bound.

[[diagram:union-over-indices]]

With lists of length \(k\), the chance of being fooled is then at most \(m^k (1-\varepsilon)^{m-k}\): the number of lists, times the chance for one bad rule, whose exam has at least \(m - k\) messages. We want that total to be at most \(\delta\), the share of unlucky training runs we put up with. Since \(1-\varepsilon \le e^{-\varepsilon}\), three lines do it:

\[ \begin{aligned} m^k e^{-\varepsilon (m-k)} &\le \delta \\ k \log m - \varepsilon (m-k) &\le \log \delta \\ \varepsilon &\ge \frac{k \log m + \log(1/\delta)}{m-k} \end{aligned} \]
Tip: We ask the total chance to be at most δ, take logarithms of both sides, and move ε to one side. Any ε this large does it.

**Claim (when every leftover passes).** Fix, before any mail, one rebuilder \(B\) that turns \(k\) examples into a rule. Draw \(m > k\) training examples independently from \(\mathcal D\), the distribution the mail comes from, and call them \(S\). Let the learner \(A\) pick a list \(I\) of \(k\) positions, such as \((1, 4, 1, 2)\), and return \(A(S) = B(S_I)\), where \(S_I\) means the examples sitting at those positions. Then, with probability at least \(1 - \delta\) over the draw of \(S\): if that rule is right on every example whose position isn’t in \(I\),

::: formula
\[ \part{risk}{L_{\mathcal D}(A(S))} \le \frac{\part{note}{k \log m} + \part{luck}{\log(1/\delta)}}{\part{exam}{m - k}} . \]

```python
from math import log
m, k, delta = 10_000, 4, 0.05
<<note|note = k * log(m)>>
<<luck|luck = log(1 / delta)>>
<<exam|exam = m - k>>
<<risk|ceiling>> = (<<note|note>> + <<luck|luck>>) / <<exam|exam>>
print(round(note, 1), round(luck, 1), exam, round(ceiling, 4))
```

```text
36.8 3.0 9996 0.004
```

- note: The price of choosing. \(\log m^k = k \log m\), where \(\log\) is the natural logarithm.
  Here: \(4 \log 10{,}000 \approx 36.8\).
- luck: The price of confidence, the same one you’ve been paying since lesson 2.
  Here: \(\log 20 \approx 3.0\).
- exam: How many messages are left to test the rule. Repeats in the list only leave more, so this is the fewest.
  Here: \(10{,}000 - 4 = 9{,}996\).
- risk: The true risk of the rule the learner returned.
  Here: at most 0.004, four mistakes in a thousand.
- all: The true risk is at most what you paid, spread over the messages that examined you.
  Here: \(39.8 / 9{,}996 \approx 0.004\).
:::

That’s the answer for the auditor, and it’s a yes. Her certificate says: **if the box labels every leftover right, its true risk is at most 0.004.** Hers does. The promise is a 95% one: on at most 5% of training draws could a worse box slip through.

Think of the filter as a note to a colleague: “keep positions 1003, 4750, 3348 and 5037”. Anyone holding the mail and the rebuilder can recreate it from that line, and you pay for the length of the line. It’s the bill of [lesson 7b](../../07b-description-length/3-page/3-page.html), where a rule paid for its description, and of [lesson 25](../../25-feature-selection/3-page/3-page.html), where picking a few features cost the logarithm of the ways to pick them.

::: fold Where those four positions come from: run the auditor’s experiment
Draw 10,000 messages, call junk the ones inside a true box (capitals 0.3 to 0.8, links 0.2 to 0.6), keep the four extreme junk positions, rebuild, and count mistakes on everything.

```python
import random
rng = random.Random(30)
a, b = (0.3, 0.2), (0.8, 0.6)
def inside(x, lo, hi):
    return all(l <= v <= u for v, l, u in zip(x, lo, hi))
xs = [(rng.random(), rng.random()) for _ in range(10_000)]
S = [(x, int(inside(x, a, b))) for x in xs]
P = [i for i, (x, y) in enumerate(S, 1) if y == 1]
I = [f(P, key=lambda i: S[i - 1][0][j]) for j in (0, 1)
     for f in (min, max)]
kept = [S[i - 1][0] for i in I]
lo = [min(x[j] for x in kept) for j in (0, 1)]
hi = [max(x[j] for x in kept) for j in (0, 1)]
errs = sum(int(inside(x, lo, hi)) != y for x, y in S)
print(len(S), len(P), I, errs)
```

It prints `10000 2010 [1003, 4750, 3348, 5037] 0`: ten thousand messages, 2,010 of them junk, the four kept positions, and a rebuilt box with no mistake on any of the ten thousand.
:::

::: think
The short proof used nothing about boxes. Where would it break if the list could be as long as the training mail?
:::

::: fold An answer
With \(k = m\) nothing need be left to examine: \((1-\varepsilon)^0 = 1\), so a bad rule survives for certain, and the formula has \(m - k = 0\) underneath. A learner that may keep everything can simply memorize.
:::

## When a leftover is wrong

The short bound has one weak spot: a single wrong leftover and it says nothing at all. Real mail has mistakes. Suppose a filter like hers, trained on messier mail, gets 1 leftover in 100 wrong. Its certificate at 10,000 messages is **0.063**, and it reads:

**true risk ≤ exam grade (0.010) + wobble (0.014) + fee (0.039).**

The grade, written \(L_V\), is the share of the leftovers \(V\) that the rule gets wrong. The wobble is the extra room a non-zero grade needs, and it vanishes when the grade is zero. The fee is what you pay for the list. This is the **compression bound**, and this time the certificate says how many leftovers were wrong.

Why is it so much dearer than 0.004? When no mistake is allowed, a bad rule is easy to catch: one miss and it is out. A rule allowed a few mistakes can hide among them, so ruling it out takes more messages. The proof has the same skeleton (one fixed list, then add up all lists), with a tool that copes with mistakes, Bernstein’s inequality: a rare mistake doesn’t swing an average much. Its constants are also rounded up, so even with a clean exam it says 0.039. Use the short bound when you can.

::: cauliflower
The folds below are the hardest stretch of the lesson: the theorem in full and its proof. You can use both ceilings without them.
:::

::: fold The theorem in full, read step by step
It needs a few old friends: \(\mathcal Z\) is the set of all possible examples, \(\mathcal H\) a class of rules, and the loss is what one mistake costs (here 1, and 0 for a right answer).

**Theorem (the compression bound).** Let \(k\) be a positive integer and \(B: \mathcal Z^k \to \mathcal H\) a function that turns any \(k\) examples into a hypothesis. Let \(m \ge 2k\), let the loss take values in \([0, 1]\), and let \(A\) be a learner that on every training sequence \(S\) of \(m\) examples returns \(A(S) = B(S_I)\) for some list of positions \(I = (i_1, \dots, i_k)\), each from 1 to \(m\). Let \(V\) be the examples of \(S\) whose positions are not in \(I\). Then for every \(\delta \in (0,1)\), with probability at least \(1 - \delta\) over \(S \sim \mathcal D^m\),

::: formula
\[ \begin{aligned} & \part{risk}{L_{\mathcal D}(A(S))} \le \part{grade}{L_V(A(S))} \\ &\quad + \part{wobble}{\sqrt{L_V(A(S)) \, \frac{4 \part{price}{k \log(m/\delta)}}{m}}} \\ &\quad + \part{fee}{\frac{8 \part{price}{k \log(m/\delta)}}{m}} . \end{aligned} \]

```python
from math import log, sqrt
def <<risk|ceiling>>(L_V, k=4, m=10_000, delta=0.05):
    price = <<price|k * log(m / delta)>> / m
    <<wobble|wobble = sqrt(L_V * 4 * price)>>
    <<fee|fee = 8 * price>>
    return <<grade|L_V>> + <<wobble|wobble>> + <<fee|fee>>
print(round(ceiling(0.0), 4), round(ceiling(0.01), 4))
```

```text
0.0391 0.063
```

- risk: The true risk of the rule the learner returned, the thing nobody can measure. The function computes its ceiling.
  Here: what the auditor wants a number for.
- price: The note and the luck of the short argument, rolled into one term.
  Here: \(4 \log(10{,}000 / 0.05) \approx 48.8\), then divided by \(m\).
- grade: What the auditor measured: the share of leftovers the rule gets wrong.
  Here: 0 for her box. Suppose 0.01 for a filter on messier mail.
- wobble: The extra room a non-zero grade needs. It has the grade under the root, so a clean exam makes it vanish.
  Here: 0 with a clean exam, about 0.014 with 1% wrong.
- fee: What you pay even with a perfect grade. It falls almost like \(1/m\).
  Here: \(8 \times 48.8 / 10{,}000 \approx 0.039\).
- all: True risk is at most exam grade, plus a wobble that shrinks with the grade, plus a fee for having chosen.
  Here: 0.039 with a clean exam, 0.063 with 1% wrong.
:::

When the leftovers are all correct, only the fee is left.

**Corollary (every leftover correct).** Under the conditions of the theorem, if also \(L_V(A(S)) = 0\), then with probability at least \(1 - \delta\) over \(S \sim \mathcal D^m\),

\[ L_{\mathcal D}(A(S)) \le \frac{8 k \log(m/\delta)}{m}. \]
Tip: A rule rebuilt from \(k\) examples that passes all the others has true risk at most this, except on an unlucky draw of training mail (chance at most δ). For the auditor’s box it is 0.039.

:::

::: fold Why averages of rare events are quiet, and Bernstein’s inequality
[Hoeffding’s inequality](../../04-uniform-convergence/3-page/3-page.html) says that the average of \(n\) independent numbers in \([0, 1]\) lies within \(\sqrt{\log(2/\delta)/(2n)}\) of its mean, with probability at least \(1 - \delta\). With \(n = 1{,}000\) and \(\delta = 0.05\) that slack is about 0.043, more than twice a true risk of 0.02. It has to cover the worst case, a number that is 0 half the time and 1 half the time. A mistake that happens 2% of the time is almost always 0.

The **variance** measures how much a number really swings. For a random number \(Z\) with mean 0 it is \(\mathbb E[Z^2]\), the average squared distance from the mean (\(\mathbb E\) is the average, weighted by probability). Let \(Z\) be “1 if the filter errs on this message, else 0”, minus the error rate 0.02, so that its mean is 0:

\[ \begin{aligned} \mathbb E[Z^2] &= 0.02 \cdot 0.98^2 + 0.98 \cdot 0.02^2 \\ &= 0.02 \cdot 0.98 = 0.0196. \end{aligned} \]
Tip: Z is 0.98 when the filter errs (2% of the time) and −0.02 otherwise. Square each, weigh by how often it happens, and add.

Over 1,000 independent messages the variances add to 19.6, so the count of mistakes, 20 on average, typically moves by \(\sqrt{19.6} \approx 4.4\). Compare 1,000 fair coins, the loudest 0 or 1 numbers there are and the case Hoeffding’s width allows for: variance \(1/4\) each, 250 in all, so their count moves about 16 around its mean of 500.

[[diagram:variance]]

**Bernstein’s inequality.** Let \(Z_1, \dots, Z_m\) be independent and identically distributed (i.i.d.) random numbers with mean zero, and suppose \(|Z_i| < M\) with probability 1 for every \(i\). Then for every \(t > 0\),

::: formula
\[ \part{event}{\mathbb P\left[ \sum_{i=1}^m Z_i > t \right]} \le \part{shape}{\exp}\left( - \frac{\part{reach}{t^2 / 2}}{\part{var}{\sum_{j=1}^m \mathbb E[Z_j^2]} + \part{jump}{M t / 3}} \right). \]

```python
from math import comb, exp
m, L_D, t, M = 1000, 0.02, 15, 1
<<var|var_sum = m * L_D * (1 - L_D)>>
bound = <<shape|exp>>(-(<<reach|t ** 2 / 2>>) / (<<var|var_sum>> + <<jump|M * t / 3>>))
<<event|exact = sum(comb(m, j) * L_D ** j * (1 - L_D) ** (m - j)
            for j in range(m + 1) if j - m * L_D > t)>>
print(round(var_sum, 1), round(bound, 4), round(exact, 4))
print(round(exp(-2 * t ** 2 / m), 4))
```

```text
19.6 0.0103 0.0007
0.6376
```

- event: The chance that the sum lands more than \(t\) above its mean, which is 0.
  Here: more than 15 mistakes above the usual 20. The exact binomial chance is 0.0007.
- shape: \(\exp(u)\) is \(e^u\). With a minus sign inside, a large fraction means a tiny chance.
  Here: \(e^{-4.57}\).
- reach: How far we fear the sum might go, squared and halved.
  Here: \(15^2/2 = 112.5\).
- var: The total variance of the \(m\) numbers.
  Here: 19.6.
- jump: A correction for a rare large jump. \(M\) is the largest size one number can have.
  Here: \(1 \times 15/3 = 5\).
- all: Overshooting by \(t\) gets exponentially unlikely, and faster when the numbers are quiet.
  Here: \(e^{-112.5/24.6} \approx 0.0103\). The last line of the program is Hoeffding on the same question: 0.64, almost useless.
:::

Read it in words: while \(t\) is small next to the total variance divided by \(M\), the chance of overshooting falls like \(e^{-t^2/(2 \cdot \text{variance})}\). Far beyond that, it falls like \(e^{-3t/(2M)}\).

We use Bernstein’s inequality without proving it. Its proof follows Hoeffding’s path (bound \(\mathbb E[e^{\lambda Z}]\), then apply Markov’s inequality) while keeping track of the variance.
:::

::: fold One rule fixed in advance, measured by Bernstein
Fix a hypothesis \(h\) before seeing data. A loss \(\ell(h, z)\) scores \(h\) on an example \(z\) from the set \(\mathcal Z\) of all examples; for the 0-1 loss it is 1 on a mistake and 0 otherwise. Then \(L_S(h) = \frac1m \sum_i \ell(h, z_i)\) and \(L_{\mathcal D}(h) = \mathbb E_{z \sim \mathcal D}[\ell(h, z)]\).

**Lemma (a fixed hypothesis).** Let \(\ell: \mathcal H \times \mathcal Z \to [0, 1]\) be a loss, \(\mathcal D\) any distribution over examples and \(h\) a fixed hypothesis. Then for every \(\delta \in (0, 1)\),

\[ \begin{aligned} \text{(1)} \quad & \mathbb P_{S \sim \mathcal D^m}\Big[ L_S(h) \ge L_{\mathcal D}(h) \\ &\quad + \sqrt{\frac{2 L_{\mathcal D}(h) \log(1/\delta)}{m}} \\ &\quad + \frac{2 \log(1/\delta)}{3m} \Big] \le \delta, \end{aligned} \]
Tip: The training error is rarely far above the true risk, by a margin that is small when the true risk is small.

::: formula
\[ \begin{aligned} \part{fail}{\text{(2)}} \quad & \part{fail}{\mathbb P_{S \sim \mathcal D^m}}\Big[ \part{truth}{L_{\mathcal D}(h)} \ge \part{seen}{L_S(h)} \\ &\quad + \part{root}{\sqrt{\frac{2 L_S(h) \log(1/\delta)}{m}}} \\ &\quad + \part{tail}{\frac{4 \log(1/\delta)}{m}} \Big] \le \part{fail}{\delta}. \end{aligned} \]

```python
import random
from math import log, sqrt
rng, m, delta, <<truth|L_D>> = random.Random(1), 1000, 0.05, 0.02
L = log(1 / delta)
bad = 0
for _ in range(20_000):
    <<seen|L_S = sum(rng.random() < L_D for _ in range(m)) / m>>
    <<root|root = sqrt(2 * L_S * L / m)>>
    <<tail|tail = 4 * L / m>>
    bad += L_D >= <<seen|L_S>> + <<root|root>> + <<tail|tail>>
<<fail|print(bad / 20_000 <= delta)>>
```

```text
True
```

- truth: The true risk of the fixed rule. The simulation knows it, and you normally don’t.
  Here: 0.02.
- seen: The error you can actually count, on your \(m\) examples.
  Here: around 0.02 in each simulated week.
- root: The slack that depends on how much the error swings. No training mistakes, no root.
  Here: about 0.011 when \(L_S = 0.02\).
- tail: The price of rare large jumps. It shrinks like \(1/m\).
  Here: \(4 \times 3.0/1000 \approx 0.012\).
- fail: How often we let the statement be wrong, over the draw of the training mail.
  Here: at most 5% of weeks. The simulation finds none.
- all: Except in a share \(\delta\) of weeks, the true risk is below the training error plus both slacks.
  Here: a slack of 0.023, where Hoeffding needs 0.043.
:::

*Proof of (1).* Let \(\alpha_i = \ell(h, z_i) - L_{\mathcal D}(h)\) for \(i\) from 1 to \(m\). Each \(\alpha_i\) depends on \(z_i\) alone, so the \(\alpha_i\) are i.i.d., and their mean is \(\mathbb E[\ell(h, z_i)] - L_{\mathcal D}(h) = 0\). Next, the variance:

\[ \begin{aligned} \mathbb E[\alpha_i^2] &= \mathbb E[\ell(h, z_i)^2] \\ &\quad - 2 L_{\mathcal D}(h)\, \mathbb E[\ell(h, z_i)] + L_{\mathcal D}(h)^2 \\ &= \mathbb E[\ell(h, z_i)^2] - L_{\mathcal D}(h)^2 \\ &\le \mathbb E[\ell(h, z_i)^2] \le L_{\mathcal D}(h). \end{aligned} \]
Tip: Expand the square, use that the loss averages to the true risk, drop a square (never negative), and use that a number in [0, 1] is at least its own square. So the variance is at most the true risk.

Also \(|\alpha_i| \le 1\), because \(\ell\) and \(L_{\mathcal D}(h)\) both lie in \([0, 1]\). So \(|\alpha_i| < M\) for every \(M > 1\), and Bernstein applies for each such \(M\). The probability on the left doesn’t depend on \(M\), so letting \(M\) shrink to 1 gives the bound with \(M = 1\). The total variance is at most \(m L_{\mathcal D}(h)\), and a larger denominator only loosens the bound:

\[ \mathbb P\left[ \sum_{i=1}^m \alpha_i > t \right] \le \exp\left( - \frac{t^2/2}{m L_{\mathcal D}(h) + t/3} \right). \]
Tip: Bernstein, with M = 1 and the total variance replaced by its ceiling, m times the true risk.

Now choose \(t\) so that the right side equals \(\delta\). Take logarithms:

\[ t^2 - \tfrac23 \log(1/\delta)\, t - 2 \log(1/\delta)\, m L_{\mathcal D}(h) = 0. \]
Tip: “Right side equals δ”, rearranged into a quadratic equation in t.

Its positive root is

\[ \begin{aligned} t &= \tfrac13 \log(1/\delta) \\ &\quad + \sqrt{\tfrac19 \log^2(1/\delta) + 2 \log(1/\delta)\, m L_{\mathcal D}(h)} \\ &\le \tfrac23 \log(1/\delta) + \sqrt{2 \log(1/\delta)\, m L_{\mathcal D}(h)}, \end{aligned} \]
Tip: The quadratic formula, then the root of a sum is at most the sum of the roots.

and we call the right side \(t'\). Since \(\frac1m \sum_i \alpha_i = L_S(h) - L_{\mathcal D}(h)\), the event “\(\sum_i \alpha_i \ge t'\)” is exactly the bad event in (1). If \(L_{\mathcal D}(h) = 0\), the loss is 0 with probability 1, so \(L_S(h) = 0\) and the bad event can’t happen. Otherwise \(t' > t\) (the root of a sum of two positive numbers is strictly less than the sum of the roots), so \(\{\sum_i \alpha_i \ge t'\}\) is contained in \(\{\sum_i \alpha_i > t\}\), whose probability is at most \(\delta\). That proves (1).

Both bad events, counted over 20,000 training sequences, with the two slacks of the worked example:

```python
import random
from math import log, sqrt
rng, m, delta, L_D = random.Random(1), 1000, 0.05, 0.02
L = log(1 / delta)
bad1 = bad2 = 0
for _ in range(20_000):
    L_S = sum(rng.random() < L_D for _ in range(m)) / m
    bad1 += L_S >= L_D + sqrt(2 * L_D * L / m) + 2 * L / (3 * m)
    bad2 += L_D >= L_S + sqrt(2 * L_S * L / m) + 4 * L / m
print(round(bad1 / 20_000, 4), round(bad2 / 20_000, 4))
print(round(sqrt(2 * 0.02 * L / m) + 4 * L / m, 4),
      round(sqrt(log(2 / delta) / (2 * m)), 4))
```

It prints `0.0037 0.0` and `0.0229 0.0429`: each event happens far less often than 5%, and Bernstein’s slack is about half of Hoeffding’s.

*Proof of (2).* Apply Bernstein to \(-\alpha_1, \dots, -\alpha_m\). They are still i.i.d. with mean zero, the same variances and size at most 1, so with the same \(t\), with probability at least \(1 - \delta\), \(\sum_i (-\alpha_i) \le t\). Divide by \(m\) and use the ceiling on \(t\):

\[ \begin{aligned} & L_{\mathcal D}(h) - L_S(h) \le a + \sqrt{b\, L_{\mathcal D}(h)}, \\ & a = \frac{2\log(1/\delta)}{3m}, \quad b = \frac{2 \log(1/\delta)}{m}. \end{aligned} \]
Tip: The true risk exceeds the training error by at most a small term and a root, but the root still contains the true risk.

To free it, write \(x = \sqrt{L_{\mathcal D}(h)}\) and \(c = L_S(h) + a\). The inequality reads \(x^2 - \sqrt b\, x - c \le 0\). An upward parabola is at most zero only between its roots, so \(x\) is at most the larger one:

\[ x \le \frac{\sqrt b + \sqrt{b + 4c}}{2}. \]
Tip: The larger root of the quadratic is the most that x can be.

Squaring,

\[ \begin{aligned} L_{\mathcal D}(h) = x^2 &\le \frac{2b + 4c + 2\sqrt{b^2 + 4bc}}{4} \\ &\le \frac{2b + 4c + 2(b + 2\sqrt{bc})}{4} \\ &= b + c + \sqrt{bc}, \end{aligned} \]
Tip: Square the root, then use that the root of b² + 4bc is at most b + 2√(bc), as squaring that shows.

Put back \(c = L_S(h) + a\) and split the root with \(\sqrt{bL_S + ab} \le \sqrt{bL_S} + \sqrt{ab}\):

\[ L_{\mathcal D}(h) \le L_S(h) + \sqrt{b\, L_S(h)} + \left(a + b + \sqrt{ab}\right). \]
Tip: Now the true risk is bounded by things you can compute: the training error, a root of it, and a constant over m.

With \(\lambda = \log(1/\delta)/m\) we have \(a = \frac23\lambda\), \(b = 2\lambda\) and \(\sqrt{ab} = \frac{2}{\sqrt3}\lambda\), so \(a + b + \sqrt{ab} = \left(\frac23 + 2 + \frac{2}{\sqrt 3}\right)\lambda \approx 3.82\,\lambda < 4\lambda\). And \(\sqrt{b L_S(h)} = \sqrt{2 L_S(h)\log(1/\delta)/m}\). So with probability at least \(1 - \delta\) the true risk is strictly below the right side inside (2), which is what (2) says. \(\blacksquare\)

The constant is easy to check by machine: compute \((a + b + \sqrt{ab})/\lambda\), then throw 100,000 random pairs at the starting inequality and record how far \(L_{\mathcal D}\) ever gets past \(L_S + \sqrt{bL_S}\).

```python
import random
from math import log, sqrt
m, L = 1000, log(1 / 0.05)
a, b = 2 * L / (3 * m), 2 * L / m
print(round((a + b + sqrt(a * b)) / (L / m), 3))
rng, worst = random.Random(5), 0.0
for _ in range(100_000):
    L_S, L_D = rng.random(), rng.random()
    if L_D - L_S <= a + sqrt(b * L_D):
        gap = L_D - L_S - sqrt(b * L_S)
        worst = max(worst, gap / (L / m))
print(round(worst, 3))
```

It prints `3.821` and `2.074`: the worst pair found stays below the 3.82 the proof allows.
:::

::: fold The hold-out lemma: a rule graded on mail it never saw
Build \(h_T\) from a sequence \(T\) of \(k\) examples, then grade it on a fresh sequence \(V\). Now \(h_T\) is random, but it is fixed *before* \(V\) is drawn, and that is all we need.

**Lemma (hold-out).** Let the loss take values in \([0, 1]\). Let \(T\) be a sequence of \(k\) examples, \(h_T\) any hypothesis computed from \(T\), and \(V\) a sequence of examples drawn i.i.d. from \(\mathcal D\), independently of \(T\). Then

::: formula
\[ \begin{aligned} \part{fail}{\mathbb P}\Big[ & \part{gap}{L_{\mathcal D}(h_T) - L_V(h_T)} \ge \\ & \part{root}{\sqrt{\frac{2 L_V(h_T) \log(1/\delta)}{|V|}}} \\ & + \part{tail}{\frac{4 \log(1/\delta)}{|V|}} \Big] \le \part{fail}{\delta}. \end{aligned} \]

```python
import random
from math import log, sqrt
rng, k, n, delta = random.Random(15), 4, 2000, 0.05
a, b = (0.3, 0.2), (0.8, 0.6)
def inside(x, lo, hi):
    return all(lo[j] <= x[j] <= hi[j] for j in (0, 1))
draw = lambda: (rng.random(), rng.random())
bad = 0
for _ in range(2000):
    P = [x for x in (draw() for _ in range(k)) if inside(x, a, b)]
    lo = [min((x[j] for x in P), default=1) for j in (0, 1)]
    hi = [max((x[j] for x in P), default=0) for j in (0, 1)]
    L_D = 0.2 - max(0, hi[0] - lo[0]) * max(0, hi[1] - lo[1])
    V = [draw() for _ in range(n)]
    L_V = sum(inside(x, a, b) != inside(x, lo, hi) for x in V) / n
    c = log(1 / delta) / n
    <<root|root = sqrt(2 * L_V * c)>>
    <<tail|tail = 4 * c>>
    bad += <<gap|L_D - L_V>> >= <<root|root>> + <<tail|tail>>
<<fail|print(bad / 2000)>>
```

```text
0.0005
```

- gap: How much worse the rule really is than its grade. In the program the true box has area 0.2 and every built box sits inside it, so the true risk is the difference of the areas.
  Here: draw \(k = 4\) messages, box their junk, grade on 2,000 more.
- root: The slack sized by the grade \(L_V\) and by how many examples were graded, \(|V|\).
  Here: \(|V| = 2{,}000\).
- tail: The part you pay even with a perfect grade.
  Here: \(4 \times 3.0/2000 = 0.006\).
- fail: Over both draws, \(T\) and \(V\).
  Here: one bad round in two thousand, well under 5%.
- all: A grade on unseen mail, plus Bernstein’s slack, is a ceiling on the true risk.
  Here: the line `bad +=` counts the rounds where it fails.
:::

*Proof.* Condition on \(T\). Once \(T\) is known, \(h_T\) is one fixed hypothesis. Because \(V\) is independent of \(T\), it is still \(|V|\) i.i.d. draws from \(\mathcal D\). So part (2) of the previous lemma applies, with \(V\) in the role of \(S\), and the chance of the bad event given \(T\) is at most \(\delta\). That holds for every value of \(T\). The overall chance is the average of those over \(T\), and an average of numbers that are each at most \(\delta\) is at most \(\delta\). \(\blacksquare\)

If the auditor had named her four positions before the mail arrived, this alone would certify her box: with 9,996 graded, no mistakes and \(\delta = 0.05\), the slack is \(4 \cdot 3.0 / 9{,}996 \approx 0.0012\).
:::

::: fold The proof of the compression bound, in five steps
*Proof.* For every list \(I\) of \(k\) positions (the set of all such lists is written \([m]^k\)), let \(h_I = B(S_I)\) be the hypothesis rebuilt from the examples at those positions, and let \(V_I\) be the examples at the other positions. Let \(n = m - k\).

::: steps
**One fixed list.** \(h_I\) depends only on the examples at the positions in \(I\), and \(V_I\) holds the examples at the other positions. The \(m\) examples are independent, so the two groups are, and the hold-out lemma applies with \(T = S_I\) and \(V = V_I\). A list with repeats leaves more than \(n\) leftovers, never fewer: \(|V_I| \ge n\). Both slack terms shrink as \(|V|\) grows, so computing the slack with \(n\) gives a threshold at least as large, and the event
\[ \begin{aligned} E_I = \Big\{ & L_{\mathcal D}(h_I) - L_{V_I}(h_I) \ge \\ & \sqrt{\frac{2 L_{V_I}(h_I) \log(1/\delta)}{n}} \\ & + \frac{4 \log(1/\delta)}{n} \Big\} \end{aligned} \]
Tip: The event “list I fools us”: its rule is much worse than its exam grade says.
has \(\mathbb P[E_I] \le \delta\).
Why: it is contained in the hold-out lemma’s bad event.

**All lists at once.**
\[ \mathbb P\left[ \exists I \in [m]^k : E_I \right] \le \sum_{I \in [m]^k} \mathbb P[E_I] \le m^k \delta. \]
Tip: The chance that at least one list fools us (∃ reads “there is”) is at most the number of lists times the chance for one.
Why: the union bound, over the \(m^k\) lists.

**The learner’s list is one of them.** Whatever \(S\) is, \(A(S) = h_I\) for the list \(I\) it chose, and then \(V = V_I\). So with probability at least \(1 - m^k \delta\),
\[ \begin{aligned} & L_{\mathcal D}(A(S)) \le L_V(A(S)) \\ &\quad + \sqrt{\frac{2 L_V(A(S)) \log(1/\delta)}{n}} \\ &\quad + \frac{4 \log(1/\delta)}{n}. \end{aligned} \]
Tip: If no list fools us, the learner’s own list doesn’t either.
Why: a choice that depends on \(S\) in any way still can’t escape an event that covers every choice.

**Rename the confidence.** Let \(\delta' = m^k \delta\), the failure chance we really end up with, and take \(\delta' < 1\). Then
\[ \begin{aligned} \log(1/\delta) &= k \log m + \log(1/\delta') \\ &\le k \log m + k \log(1/\delta') \\ &= k \log(m/\delta'). \end{aligned} \]
Tip: The logarithm of the tiny per-list δ is the price of the lists plus the price of the final confidence, which we round up by a factor k.
Why: \(k \ge 1\) and \(\log(1/\delta') > 0\).

**From \(n\) to \(m\).** Since \(m \ge 2k\), \(n = m - k \ge m/2\), so \(1/n \le 2/m\). Writing \(L_V\) for \(L_V(A(S))\),
\[ \begin{aligned} \sqrt{\frac{2 L_V \log(1/\delta)}{n}} &\le \sqrt{L_V \cdot \frac{4 k \log(m/\delta')}{m}}, \\ \frac{4 \log(1/\delta)}{n} &\le \frac{8 k \log(m/\delta')}{m}. \end{aligned} \]
Tip: Put the last two facts into both slack terms. This is where the constants 4 and 8 come from.
Why: put step 4 and \(1/n \le 2/m\) into step 3.
:::

So with probability at least \(1 - \delta'\) the theorem’s inequality holds with \(\delta'\) in place of \(\delta\). Since \(\delta'\) was any number in \((0, 1)\), renaming it \(\delta\) proves the theorem. The corollary is the case \(L_V(A(S)) = 0\), where the first two terms vanish. \(\blacksquare\)
:::

::: fold How loose is it, on real boxes?
Train the tightest box on 1,000 random training sequences of 2,000 messages each, work out every box’s exact true risk, and set the worst one against both ceilings.

```python
import random
from math import log
rng, m, k, delta = random.Random(7), 2000, 4, 0.05
a, b = (0.3, 0.2), (0.8, 0.6)
area = lambda lo, hi: (hi[0] - lo[0]) * (hi[1] - lo[1])
risks = []
for _ in range(1000):
    xs = [(rng.random(), rng.random()) for _ in range(m)]
    P = [x for x in xs
         if all(a[j] <= x[j] <= b[j] for j in (0, 1))]
    lo = [min(x[j] for x in P) for j in (0, 1)]
    hi = [max(x[j] for x in P) for j in (0, 1)]
    risks.append(area(a, b) - area(lo, hi))
eps = 8 * k * log(m / delta) / m
short = (k * log(m) + log(1 / delta)) / (m - k)
print(round(eps, 4), round(short, 4), round(max(risks), 4))
print(sum(r > eps for r in risks) / len(risks))
```

It prints `0.1695 0.0167 0.0062` and `0.0`. The worst of a thousand boxes had true risk 0.0062: under the short bound, and nearly thirty times under the corollary. The bound knows nothing about boxes except the number 4. It gives up sharpness to get generality.
:::

## Which classes can be rebuilt?

The theorem needs a learner whose output is rebuilt from \(k\) examples. A compression scheme promises that such a learner exists for a whole class of rules, whatever mail arrives. The chooser gets the letter \(\kappa\) (the Greek kappa, think “keep”) and the rebuilder keeps the letter \(B\). Remember that a training sequence is **realizable** by the class \(\mathcal H\) when some rule in it labels every example correctly.

**A class has a compression scheme of size \(k\) when every realizable training sequence, of any length, can be boiled down to \(k\) of its examples, from which a rule with no mistakes on the whole sequence can be rebuilt.** Such a rule passes every leftover, so the short bound applies at once: a class with a compression scheme is learnable whenever some rule of the class labels the mail perfectly. No VC dimension in sight.

With two labels, noisy mail needs no new scheme either: drop the mail that the best rule gets wrong, and compress the rest.

::: fold The definition in symbols
**Definition (compression scheme).** Let \(\mathcal H\) be a class of functions from the messages \(\mathcal X\) to the labels \(\mathcal Y\), and \(k\) a positive integer. \(\mathcal H\) has a compression scheme of size \(k\) if for every \(m\) there are functions \(\kappa: \mathcal Z^m \to [m]^k\) and \(B: \mathcal Z^k \to \mathcal H\) such that, for every \(h \in \mathcal H\) and every training sequence of the form \(S = ((x_1, h(x_1)), \dots, (x_m, h(x_m)))\), the hypothesis \(h' = B(S_I)\), with \(I = \kappa(S)\), has \(L_S(h') = 0\).

\(\kappa\) reads \(m\) examples and writes a list of \(k\) positions, repeats allowed. On the eight messages it wrote \((1, 4, 1, 2)\). Since \(L_V(h') = 0\) too, the theorem’s clean case applies as well: true risk at most \(8k\log(m/\delta)/m\) when \(m \ge 2k\).
:::

::: fold And when no rule is perfect?
Users mislabel, and then no box gets everything right. In that agnostic setting a scheme can’t promise zero mistakes. It promises to do at least as well as the best rule in the class.

**Definition (compression scheme for unrealizable sequences).** \(\mathcal H\) has a compression scheme of size \(k\) for unrealizable sequences if for every \(m\) there are \(\kappa: \mathcal Z^m \to [m]^k\) and \(B: \mathcal Z^k \to \mathcal H\) such that for every training sequence \(S = ((x_1, y_1), \dots, (x_m, y_m))\), with any labels at all, the hypothesis \(h' = B(S_{\kappa(S)})\) satisfies \(L_S(h') \le L_S(h)\) for every \(h \in \mathcal H\).

So \(h'\) is an ERM hypothesis, one with the smallest training error in the class. For two labels, this comes free.

**Lemma (noisy mail comes free).** With two labels, suppose \(k\) kept examples always do for the perfectly labelled sequences of \(\mathcal H\). Then \(k\) also do for any sequence at all, noisy ones included.

*Proof.* Given any \(S\), first find an ERM hypothesis \(h \in \mathcal H\). Second, discard every example that \(h\) gets wrong, and call what is left \(S'\). Every example in \(S'\) carries the label \(h\) gives it, so \(S'\) is realizable. Third, fill \(S'\) back up to length \(m\) by repeating some of its examples, run the realizable \(\kappa\) on it, and translate the \(k\) positions into positions in \(S\). The realizable \(B\) for length \(m\) is used unchanged.

The rebuilt \(h'\) is consistent with \(S'\), so it can only err on the discarded examples, and there are exactly \(m L_S(h)\) of those. So \(L_S(h') \le L_S(h) \le L_S(g)\) for every \(g \in \mathcal H\). If \(h\) errs on all \(m\) examples, \(L_S(h) = 1\) and any list will do. \(\blacksquare\)

The compression bound needs no change for this case, since it already allows \(L_V > 0\).

Here is the upgrade on thresholds, “junk when the capitals share is at least \(\theta\)” (the Greek theta). Its realizable scheme has size 1: keep the junk example with the smallest score, and rebuild \(\theta\) as that score. With no junk at all, keep the message with the largest score \(x\) and set \(\theta = x + 1\). The program draws 200 messages with true threshold 0.6, flips about 10% of the labels, finds an ERM threshold, discards its mistakes, keeps one example and rebuilds.

```python
import random
rng, m = random.Random(8), 200
xs = [rng.random() for _ in range(m)]
S = [(x, int(x >= 0.6) ^ (rng.random() < 0.1)) for x in xs]
errors = lambda th: sum(int(x >= th) != y for x, y in S)
erm = min(sorted(xs) + [2.0], key=errors)
clean = [i for i, (x, y) in enumerate(S, 1)
         if int(x >= erm) == y]
junk = [i for i in clean if S[i - 1][1] == 1]
i1 = min(junk, key=lambda i: S[i - 1][0])
th = S[i1 - 1][0]
print(errors(erm), len(clean), i1, errors(th))
```

It prints `13 187 186 13`: the ERM threshold makes 13 mistakes, 187 examples survive, the scheme keeps example 186, and the threshold rebuilt from that one example also makes 13.

[[diagram:agnostic-upgrade]]
:::

## Fix the bug: three scores

The auditor has a request. Next quarter the filter gets a third score, the share of misspelled words in the subject, so its boxes live in three scores. Compliance wants true risk at most 5%, with probability at least 95% (\(\delta = 0.05\)), and the budget is 12,000 labels.

First decide which junk messages the chooser keeps. Your list must rebuild a perfect box for **every** clean training sequence, not only for typical ones. Then see what happens when the mail isn’t clean.

[[lab-act2]]

## What you’ve got

You told the auditor yes, with a receipt.

::: recap
- If a rule can be rebuilt from \(k\) of its \(m\) training examples, the other examples can test it. A **compression scheme** is a chooser \(\kappa\) and a rebuilder \(B\) of that kind, and the list length \(k\) is its size.
- The chooser looked at everything, so you pay for every list it could have taken: \(\log m^k = k \log m\). Then add up one small failure chance per list.
- Every leftover right: **true risk ≤ \((k\log m + \log(1/\delta))/(m-k)\)**.
- Some leftovers wrong: exam grade, plus wobble, plus fee. Report the grade.
- With two labels, noisy mail needs no new scheme: keep the best rule, drop its mistakes, compress the rest.
- Boxes, halfspaces, polynomial rules and data with a margin compress, each on the conditions in its proof.
:::

Two certificates are signed. Then your team turns up with a request. They have junk-score thresholds they trusted long before this week’s mail arrived, some much more than others. They don’t want to pick one. For every message, they want to draw a threshold at random, more often the trusted ones, and let it decide.

“Certify *that*,” they say. Every bound you own speaks about one rule. What can you promise about a weighted mix, and what does the trust you had before seeing any mail have to do with it? That’s the next lesson.

## Still not tired?

Each class below keeps the same promise: show which examples to keep, how to rebuild, and why the rebuilt rule makes no mistake.

::: fold Boxes: two examples per score
The class of **axis aligned rectangles in \(\mathbb R^d\)** has one interval per score, and it is uncountably infinite. It counts the empty box, which says keep everywhere. It has a compression scheme of size \(2d\).

- \(\kappa\): for each score, keep the position of a junk example with the smallest value and one with the largest. With no junk at all, keep any \(2d\) positions.
- \(B\): draw the tightest box around the junk among the kept examples. If none of them is junk, return the empty box.

*Proof.* If \(S\) has junk, the kept junk includes both extremes of every score, so the rebuilt box has the same \(2d\) ends as the tightest box around all the junk. [Lesson 8](../../08-runtime-of-learning/3-page/3-page.html) proved that the tightest box is consistent with every realizable sequence. If \(S\) has no junk, the empty box is consistent. Either way \(L_S(B(S_{\kappa(S)})) = 0\). \(\blacksquare\)

[[diagram:compress-rebuild]]

A test by random mail is weaker than this proof. The program runs the scheme in three scores on 300 random true boxes with 500 messages each, and then again with the last slot (most misspellings) left out.

```python
import random
rng, d, fails, short = random.Random(16), 3, 0, 0
def inside(x, lo, hi):
    return all(a <= v <= b for v, a, b in zip(x, lo, hi))
for _ in range(300):
    lo = [rng.uniform(0, 0.5) for _ in range(d)]
    hi = [l + rng.uniform(0, 0.5) for l in lo]
    xs = [[rng.random() for _ in range(d)] for _ in range(500)]
    S = [(x, inside(x, lo, hi)) for x in xs]
    P = [i for i, (x, y) in enumerate(S) if y] or [0]
    I = [f(P, key=lambda i: S[i][0][j]) for j in range(d)
         for f in (min, max)]
    def wrong(kept):
        T = [S[i][0] for i in kept if S[i][1]]
        a = [min((x[j] for x in T), default=1) for j in range(d)]
        b = [max((x[j] for x in T), default=0) for j in range(d)]
        return any(inside(x, a, b) != y for x, y in S)
    fails += wrong(I)
    short += wrong(I[:-1])
print(fails, short)
```

It prints `0 89`. The full scheme never failed. The broken one failed in 89 runs and *passed 211*, which is why the lab didn’t test your scheme on random mail: it built the training sequence that breaks it.
:::

::: fold Halfspaces: the point of the hull nearest the origin
Here labels are \(y = +1\) for junk and \(-1\) for keep, as in [lesson 9a](../../09a-halfspaces-perceptron/3-page/3-page.html). A message is a vector \(\mathbf x \in \mathbb R^d\), and a **homogeneous halfspace** is \(\mathbf x \mapsto \operatorname{sign}(\langle \mathbf w, \mathbf x \rangle)\), with \(\langle \mathbf w, \mathbf x \rangle = \sum_j w_j x_j\) and \(\operatorname{sign}\) giving \(+1\) for a positive number and \(-1\) otherwise. We take sequences that some \(\mathbf w^\star\) separates with no message on its boundary: \(y_i \langle \mathbf w^\star, \mathbf x_i \rangle > 0\) for every \(i\). There is a compression scheme of size \(d\): in two dimensions, two examples rebuild a consistent halfspace, however many there are.

**Fold the labels in.** Since \(y_i \langle \mathbf w, \mathbf x_i \rangle = \langle \mathbf w, y_i \mathbf x_i \rangle\), example \(i\) is right exactly when \(\langle \mathbf w, \mathbf u_i \rangle > 0\), where \(\mathbf u_i = y_i \mathbf x_i\). So we may pretend every label is \(+1\).

A **convex combination** of points is a weighted average: \(\sum_i \lambda_i \mathbf u_i\) with weights \(\lambda_i \ge 0\) adding to 1. All of them together form the **convex hull**, the shape a rubber band makes around the points.

**The scheme.** \(\kappa\) finds the point \(\mathbf w\) of the hull with the smallest length \(\|\mathbf w\| = \sqrt{\langle \mathbf w, \mathbf w\rangle}\), writes it as a convex combination of at most \(d\) of the \(\mathbf u_i\), and keeps their positions. \(B\) forms the \(\mathbf u\)’s of the kept examples and returns the shortest point of *their* hull.

A small case first:

| message \(\mathbf x\) | label | \(\mathbf u = y\mathbf x\) |
|---|---|---|
| (1, 2) | +1 | (1, 2) |
| (3, 1) | +1 | (3, 1) |
| (2, 2) | +1 | (2, 2) |
| (−1, −0.5) | −1 | (1, 0.5) |
| (−2, 1) | −1 | (2, −1) |
| (0.5, −2) | −1 | (−0.5, 2) |

The point \((1, 0.5)\) is 1.12 from the origin, but the edge from \((2, -1)\) to \((-0.5, 2)\) passes closer. The nearest point is on that edge: \(\mathbf w = (42/61, 35/61)\), at distance 0.90. To compute nearest points we use Gilbert’s method: start at a hull point, find the data point with the smallest \(\langle \mathbf w, \mathbf u \rangle\), move to the nearest point of the segment toward it, and repeat.

```python
def dot(u, v): return sum(a * b for a, b in zip(u, v))
def min_norm(U, steps=20_000):
    w = list(U[0])
    for _ in range(steps):
        p = min(U, key=lambda u: dot(w, u))
        d = [wi - pi for wi, pi in zip(w, p)]
        if dot(d, d) == 0: break
        a = min(1.0, max(0.0, dot(w, d) / dot(d, d)))
        w = [wi - a * di for wi, di in zip(w, d)]
    return w
S = [((1, 2), 1), ((3, 1), 1), ((2, 2), 1),
     ((-1, -0.5), -1), ((-2, 1), -1), ((0.5, -2), -1)]
U = [tuple(y * xi for xi in x) for x, y in S]
w = min_norm(U)
face = [u for u in U if dot(w, u) - dot(w, w) < 1e-6]
print([round(c, 3) for c in w], face)
w2 = min_norm(face)
print([round(c, 3) for c in w2], min(dot(w2, u) for u in U) > 0)
```

It prints `[0.689, 0.574] [(2, -1), (-0.5, 2)]` and then `[0.689, 0.574] True`: the nearest point, the two points it rests on, the same point rebuilt from those two, and a positive product with all six \(\mathbf u_i\).

[[diagram:min-norm]]

Now the proof that this always works.

*Proof. Step 1: the origin is not in the hull.* For any convex combination, \(\langle \mathbf w^\star, \sum_i \lambda_i \mathbf u_i \rangle = \sum_i \lambda_i \langle \mathbf w^\star, \mathbf u_i \rangle > 0\): the weights are not negative, at least one is positive, and every product is positive. The origin gives 0.

*Step 2: the nearest point exists and is unique.* The hull of finitely many points is closed and bounded and the length is continuous, so there is a shortest point \(\mathbf w\), and by step 1 \(\mathbf w \ne \mathbf 0\). If \(\mathbf v \ne \mathbf w\) were another with the same length \(r\), their midpoint would be in the hull, and \(\left\|\frac{\mathbf v + \mathbf w}{2}\right\|^2 = \frac{\|\mathbf v\|^2 + \|\mathbf w\|^2}{2} - \frac{\|\mathbf v - \mathbf w\|^2}{4} < r^2\) (expand both sides to check), shorter than the shortest. (\(\mathbf w\) points the way of the widest-margin separator of [lesson 15a](../../15a-hard-svm/3-page/3-page.html), but we don’t need that.)

*Step 3: \(\mathbf w\) separates the data.* Suppose \(\langle \mathbf w, \mathbf u_i \rangle \le 0\) for some \(i\). Walk a little from \(\mathbf w\) toward \(\mathbf u_i\): let \(\mathbf w' = (1 - \alpha)\mathbf w + \alpha \mathbf u_i\) with

\[ \alpha = \frac{\|\mathbf w\|^2}{\|\mathbf u_i\|^2 + \|\mathbf w\|^2} \in (0, 1). \]
Tip: How far to walk toward the offending point: a share set by the two squared lengths.

(\(\mathbf u_i \ne \mathbf 0\), since it is in the hull.) \(\mathbf w'\) is between two hull points, so it is in the hull, and

\[ \begin{aligned} \|\mathbf w'\|^2 &= (1-\alpha)^2 \|\mathbf w\|^2 + \alpha^2 \|\mathbf u_i\|^2 \\ &\quad + 2\alpha(1-\alpha)\langle \mathbf w, \mathbf u_i \rangle \\ &\le (1-\alpha)^2 \|\mathbf w\|^2 + \alpha^2 \|\mathbf u_i\|^2. \end{aligned} \]
Tip: Expand the squared length. The cross term is zero or negative, so dropping it can only raise the right side.

Substitute \(\alpha\) and \(1 - \alpha = \|\mathbf u_i\|^2 / (\|\mathbf u_i\|^2 + \|\mathbf w\|^2)\):

\[ \begin{aligned} & (1-\alpha)^2 \|\mathbf w\|^2 + \alpha^2 \|\mathbf u_i\|^2 \\ &= \frac{\|\mathbf u_i\|^4 \|\mathbf w\|^2 + \|\mathbf w\|^4 \|\mathbf u_i\|^2}{(\|\mathbf w\|^2 + \|\mathbf u_i\|^2)^2} \\ &= \frac{\|\mathbf u_i\|^2 \|\mathbf w\|^2}{\|\mathbf w\|^2 + \|\mathbf u_i\|^2} \\ &= \frac{\|\mathbf w\|^2}{\|\mathbf w\|^2/\|\mathbf u_i\|^2 + 1} < \|\mathbf w\|^2. \end{aligned} \]
Tip: Factor the two squared lengths out, cancel once, and what remains is the old squared length times a number below 1.

So \(\mathbf w'\) is shorter than the shortest, which can’t be. Hence \(\langle \mathbf w, \mathbf u_i \rangle > 0\) for every \(i\): **the nearest point of the hull is a consistent halfspace.**

*Step 4: \(\mathbf w\) rests on at most \(d\) points.* The same walk toward any hull point \(\mathbf p\) shows \(\langle \mathbf w, \mathbf p \rangle \ge \|\mathbf w\|^2\). For \(\alpha \in (0, 1]\) the point \(\mathbf w + \alpha(\mathbf p - \mathbf w)\) is in the hull, so

\[ \|\mathbf w\|^2 + 2\alpha \langle \mathbf w, \mathbf p - \mathbf w \rangle + \alpha^2 \|\mathbf p - \mathbf w\|^2 \ge \|\mathbf w\|^2. \]
Tip: Any step from w toward another hull point can’t make it shorter.

Cancel \(\|\mathbf w\|^2\), divide by \(\alpha\), and let \(\alpha\) shrink to 0: \(\langle \mathbf w, \mathbf p - \mathbf w \rangle \ge 0\). So every hull point lies on or beyond the flat through \(\mathbf w\) at right angles to \(\mathbf w\). In the example, \(\langle \mathbf w, \mathbf u_i\rangle - \|\mathbf w\|^2\) is 1.033, 1.836, 1.721, 0.172, 0 and 0: never negative, zero on the two kept points.

```python
from fractions import Fraction as Fr
U = [(1, 2), (3, 1), (2, 2), (1, 0.5), (2, -1), (-0.5, 2)]
w = (Fr(42, 61), Fr(35, 61))
ww = w[0] ** 2 + w[1] ** 2
gaps = [w[0] * Fr(a) + w[1] * Fr(b) - ww for a, b in U]
print([round(float(g), 3) for g in gaps])
lam = Fr(29, 61)
mix = [lam * Fr(p) + (1 - lam) * Fr(q)
       for p, q in zip(U[4], U[5])]
print(mix == list(w))
```

It prints `[1.033, 1.836, 1.721, 0.172, 0.0, 0.0]` and `True`: in exact fractions, \(\mathbf w = \frac{29}{61}(2, -1) + \frac{32}{61}(-0.5, 2)\).

Write \(\mathbf w = \sum_i \lambda_i \mathbf u_i\). Then \(\|\mathbf w\|^2 = \sum_i \lambda_i \langle \mathbf w, \mathbf u_i \rangle\). Each product is at least \(\|\mathbf w\|^2\) and the weights add to 1, so the two sides can only be equal if \(\langle \mathbf w, \mathbf u_i \rangle = \|\mathbf w\|^2\) whenever \(\lambda_i > 0\). So \(\mathbf w\) is a convex combination of points on the flat \(F = \{\mathbf p : \langle \mathbf w, \mathbf p \rangle = \|\mathbf w\|^2\}\), which has dimension \(d - 1\). That is the precise sense of “\(\mathbf w\) lies on a face of the hull”. One classical fact finishes the job.

**Carathéodory’s theorem.** If a point is a convex combination of finitely many points of a flat of dimension \(D\), it is a convex combination of at most \(D + 1\) of them.

The centre of a square is the average of its four corners, but also the midpoint of one diagonal: two points are enough. The proof finds such shortcuts.

*Proof.* Let \(\mathbf w = \sum_{j=1}^q \lambda_j \mathbf p_j\) with all \(\lambda_j > 0\), \(\sum_j \lambda_j = 1\) and \(q \ge D + 2\). The \(q - 1 \ge D + 1\) differences \(\mathbf p_j - \mathbf p_1\) live in the \(D\) directions of the flat, so they are linearly dependent: \(\sum_{j \ge 2} c_j (\mathbf p_j - \mathbf p_1) = \mathbf 0\), with the \(c_j\) not all zero. Set \(\mu_j = c_j\) for \(j \ge 2\) and \(\mu_1 = -\sum_{j \ge 2} c_j\). Then \(\sum_j \mu_j \mathbf p_j = \mathbf 0\) and \(\sum_j \mu_j = 0\), so some \(\mu_j > 0\). Let \(\tau = \min\{\lambda_j / \mu_j : \mu_j > 0\}\) and \(\lambda'_j = \lambda_j - \tau \mu_j\). Every \(\lambda'_j \ge 0\), they still add to 1, they still give \(\mathbf w\), and at least one is 0. Drop it, and repeat until at most \(D + 1\) points remain. \(\blacksquare\)

On the square, \(\mu = (1, -1, -1, 1)\) and \(\tau = \frac14\):

```python
from fractions import Fraction as Fr
P = [(0, 0), (2, 0), (0, 2), (2, 2)]
lam = [Fr(1, 4)] * 4
mu = [1, -1, -1, 1]
print([sum(m * p[i] for m, p in zip(mu, P)) for i in (0, 1)],
      sum(mu))
t = min(l / m for l, m in zip(lam, mu) if m > 0)
lam2 = [l - t * m for l, m in zip(lam, mu)]
w = [sum(l * p[i] for l, p in zip(lam2, P)) for i in (0, 1)]
print([str(l) for l in lam2], [str(c) for c in w])
```

It prints `[0, 0] 0` and then `['0', '1/2', '1/2', '0'] ['1', '1']`: the same point, from two corners.

[[diagram:caratheodory]]

On the flat \(F\), with \(D = d - 1\), this gives at most \(d\) points, and those are the positions \(\kappa\) keeps. (With fewer than \(d\), repeat one.) In the whole space it would have given \(d + 1\): the face saves one.

*Step 5: \(B\) rebuilds exactly \(\mathbf w\).* The hull of the kept points sits inside the big hull, so its shortest point is no shorter than \(\mathbf w\). And \(\mathbf w\) is in it, by step 4. So \(\mathbf w\) is a shortest point of the small hull, and by step 2 the only one. By step 3 it is consistent with all of \(S\). \(\blacksquare\)

So homogeneous halfspaces in \(\mathbb R^d\) compress to \(d\) examples, on every sequence that one of them separates with no message on its boundary.
:::

::: fold Polynomial rules: halfspaces in disguise
Suppose a little shouting is junk but a subject that is all capitals is an automated alert people want. No threshold says “junk in a middle band”. A polynomial can: \(p(x) = c_0 + c_1 x + c_2 x^2\) with \(c_2 < 0\) and two real roots is positive exactly between them.

Write \(\psi(x) = (1, x, x^2)\) (the Greek psi). Then \(p(x) = \langle \mathbf c, \psi(x) \rangle\), a homogeneous halfspace on three lifted numbers, the lift of [lesson 16](../../16-kernel-methods/3-page/3-page.html). For \(\mathbf x \in \mathbb R^d\) and degree \(r\), let \(\psi(\mathbf x)\) list every **monomial** of degree at most \(r\): 1, and every product of at most \(r\) coordinates, such as \(x_1 x_3^2\). Every polynomial rule \(\operatorname{sign}(p(\mathbf x))\) of degree \(r\) is then a homogeneous halfspace in \(\mathbb R^{d'}\), where

\[ d' = \binom{d + r}{r} = O(d^r) \text{ for fixed } r. \]
Tip: The number of monomials, “d plus r choose r”. For a fixed degree it grows like d to the power r.

For 30 scores and degree 2 that is 496. So the scheme is the halfspace scheme on \(\mathbf u_i = y_i \psi(\mathbf x_i)\), of size \(d'\), for sequences that a degree-\(r\) polynomial separates with no message exactly on the boundary. Eight messages, junk in the middle of a centred capitals score:

```python
def dot(u, v): return sum(a * b for a, b in zip(u, v))
def min_norm(U):
    w = list(U[0])
    for _ in range(100_000):
        p = min(U, key=lambda u: dot(w, u))
        d = [a - b for a, b in zip(w, p)]
        if dot(d, d) < 1e-24: break
        s = min(1.0, max(0.0, dot(w, d) / dot(d, d)))
        w = [a - s * b for a, b in zip(w, d)]
    return w
S = [(-0.93, -1), (-0.68, -1), (-0.31, 1), (0.02, 1),
     (0.13, 1), (0.22, 1), (0.57, -1), (0.97, -1)]
U = [(y, y * x, y * x * x) for x, y in S]
w = min_norm(U)
I = sorted(range(8), key=lambda i: dot(w, U[i]))[:3]
w2 = min_norm([U[i] for i in I])
print([S[i][0] for i in I], [round(c, 3) for c in w2])
print(min(dot(w2, u) for u in U) > 0)
```

It prints `[0.22, -0.68, 0.57] [0.034, -0.016, -0.148]` and `True`. Three messages are kept, one junk and two keep, and \(p(x) = 0.034 - 0.016x - 0.148x^2\), rebuilt from them, labels all eight correctly. “Take the three smallest products” is a shortcut that works here because exactly three points sit on the face. With more, \(\kappa\) has to run Carathéodory’s reduction to choose.

[[diagram:lift]]
:::

::: fold A margin: keep what the Perceptron stumbled on
Suppose every message has \(\|\mathbf x_i\| \le 1\), and a unit vector \(\mathbf w^\star\) separates the data with **margin** \(\gamma > 0\) (gamma): \(y_i \langle \mathbf w^\star, \mathbf x_i \rangle \ge \gamma\) for every \(i\). [Lesson 9a](../../09a-halfspaces-perceptron/3-page/3-page.html) proved that the Perceptron then makes at most \(1/\gamma^2\) updates. It starts at \(\mathbf 0\), and each update adds \(y_i \mathbf x_i\) for a message it got wrong, so its answer is

\[ \mathbf w = \sum_{t=1}^{T} y_{i_t} \mathbf x_{i_t}, \]
Tip: The final weights are the sum of the examples the Perceptron stumbled on, each pointed along its label; i_t is the position used in update t.

That is a compression scheme. \(\kappa\) runs the Perceptron and writes down the update positions, repeats included. \(B\) adds up \(y\mathbf x\) over that list and gets the same \(\mathbf w\), which is right on all of \(S\) because the Perceptron only stops when nothing is wrong. Here repeats in a list really earn their keep.

```python
import math, random
rng, gamma, u = random.Random(2), 0.1, (math.cos(1), math.sin(1))
dot = lambda w, x: w[0] * x[0] + w[1] * x[1]
S = []
while len(S) < 200:
    x = (rng.uniform(-1, 1), rng.uniform(-1, 1))
    if math.hypot(*x) <= 1 and gamma <= abs(dot(u, x)) <= 0.2:
        S.append((x, 1 if dot(u, x) > 0 else -1))
w, I = [0.0, 0.0], []
while (i := next((i for i, (x, y) in enumerate(S, 1)
                  if y * dot(w, x) <= 0), None)):
    (x, y) = S[i - 1]
    w, I = [w[0] + y * x[0], w[1] + y * x[1]], I + [i]
v = [sum(S[i - 1][1] * S[i - 1][0][j] for i in I) for j in (0, 1)]
print(len(I), round(1 / gamma ** 2), len(set(I)))
print(sum(y * dot(v, x) <= 0 for x, y in S))
```

It prints `21 100 5` and `0`: 200 messages just outside margin 0.1, 21 updates (at most 100 allowed) on 5 different messages, and a replayed vector with no mistakes.

One wrinkle: the list has *at most* \(k = 1/\gamma^2\) entries (rounded down), and padding it would change the sum. So let the union in the proof run over all lists of every length from 1 to \(k\), and give \(B\) the length. There are \(\sum_{j=1}^k m^j \le 2m^k\) of them when \(m \ge 2\), each leaving at least \(m - k\) leftovers, and the same proof gives the bound with \(\log(2m/\delta)\) in place of \(\log(m/\delta)\).

[[diagram:replay]]
:::

::: fold The algorithms, their cost, and a build-it challenge
```
CompressBox(S):
  P ← positions i with y_i = 1
  if P is empty: return (1, 1, ..., 1)        (2d entries)
  I ← empty list
  for j = 1..d:
    append to I a position in P with the smallest x_{i,j}
    append to I a position in P with the largest x_{i,j}
  return I

RebuildBox(T):                                 (T = k examples)
  Q ← messages x in T with label 1
  if Q is empty: return the all-keep hypothesis
  for j = 1..d:
    a_j ← min of x_j over Q;  b_j ← max of x_j over Q
  return h(x) = 1 if a_j ≤ x_j ≤ b_j for all j, else 0

CompressPerceptron(S):
  w ← 0;  I ← empty list
  while some i has y_i ⟨w, x_i⟩ ≤ 0:
    w ← w + y_i x_i;  append i to I
  return I

Replay(T):
  return the halfspace of w = sum of y x over (x, y) in T
```

With \(m\) examples of \(d\) scores, **CompressBox** takes \(O(md)\) time and \(O(d)\) extra space, and **RebuildBox** takes \(O(d^2)\). **CompressPerceptron** takes \(O(md/\gamma^2)\) time on data with margin \(\gamma\) and radius 1, and \(O(d + 1/\gamma^2)\) space; **Replay** takes \(O(d/\gamma^2)\). The halfspace scheme costs more: finding the nearest point of a hull is a convex quadratic program (each Gilbert step costs \(O(md)\)), and the Carathéodory reduction removes one point per round, at most \(m\) rounds of Gaussian elimination at \(O(d^3)\) each, \(O(md^3)\) in all.

**Build it**, with the standard library only:

```python
from math import log

S = [((0.35, 0.25), 1), ((0.6, 0.5), 1), ((0.5, 0.3), 1),
     ((0.75, 0.4), 1), ((0.1, 0.3), 0), ((0.9, 0.5), 0),
     ((0.5, 0.8), 0), ((0.4, 0.1), 0)]
S3 = [((0.4, 0.5, 0.2), 1), ((0.7, 0.3, 0.6), 1),
      ((0.5, 0.45, 0.4), 1), ((0.2, 0.4, 0.3), 0),
      ((0.6, 0.9, 0.5), 0), ((0.55, 0.4, 0.95), 0)]

def compress_box(S, d): ...
def reconstruct_box(T): ...
def predict(box, x): ...
def certified_risk(k, m, delta): ...
def min_labels(k, eps, delta): ...

if __name__ == "__main__":
    I = compress_box(S, 2)
    assert I == [1, 4, 1, 2]
    box = reconstruct_box([S[i - 1] for i in I])
    assert box == [(0.35, 0.75), (0.25, 0.5)]
    assert all(predict(box, x) == y for x, y in S)
    I3 = compress_box(S3, 3)
    box3 = reconstruct_box([S3[i - 1] for i in I3])
    assert len(I3) == 6
    assert all(predict(box3, x) == y for x, y in S3)
    assert compress_box([((0.1, 0.1), 0)], 2) == [1, 1, 1, 1]
    empty = reconstruct_box([((0.1, 0.1), 0)] * 4)
    assert predict(empty, (0.1, 0.1)) == 0
    assert round(certified_risk(4, 10_000, 0.05), 4) == 0.004
    assert min_labels(4, 0.05, 0.05) == 572
    assert min_labels(6, 0.05, 0.05) == 880
```

1. Implement the five functions. Positions count from 1. `compress_box` returns \(2d\) of them, smallest then largest for each score, ties to the first position. `reconstruct_box` returns a list of \(d\) intervals, or `None` for the empty box. `certified_risk` is the short bound, and `min_labels` the smallest \(m > k\) whose certified risk is at most \(\varepsilon\).
2. Add `compress_perceptron(S)` and `replay(T)` for \(\pm 1\) labels, and check on random data with margin 0.1 that the list has at most 100 entries and the replay makes no mistake.
3. Take the 10,000 messages of the auditor’s experiment. Delete one unkept message and compress again, then one kept message. Which deletion can change the box?
:::

::: fold Which deletion can change the box?
Only a kept one. Deleting a message that isn’t on the list leaves every extreme where it was. Deleting a kept junk message shrinks the box, unless another junk message ties it for that extreme.
:::

::: fold What people get wrong, and where this sits
::: questions
**Aren’t the leftovers a fresh test set?** No. The kept examples were chosen after looking at all of them. The union over all \(m^k\) lists is what makes the exam count, and it is why the bound has \(k\log m + \log(1/\delta)\) where a fixed list would have \(\log(1/\delta)\).

**Is the size the number of different examples kept?** No, it’s the length \(k\) of the list, fixed in advance. On the eight messages three were kept and \(k = 4\), because the union counts lists.

**Does a small certified risk mean the bound is close to the truth?** No. It is a ceiling that knows only \(k\), \(m\) and \(\delta\).

**Does every class that can be learned compress like this?** A two-label class with a compression scheme is learnable, so by the theorem of [lesson 6a](../../06a-vc-dimension/3-page/3-page.html) its VC dimension is finite. The other way round is deeper. Moran and Yehudayoff showed that every class of VC dimension \(d\) has a scheme whose size depends only on \(d\), though it may be exponential in \(d\) (their rebuilder also gets a few extra bits). Whether a size of order \(d\) always suffices, a question of Manfred Warmuth, is still open.
:::

This is the third reason you have met for a learner to generalize: all training errors track their true errors at once (lesson 4), the learner barely moves when one example changes ([lesson 13a](../../13a-stability/3-page/3-page.html)), and now, the output can be written down as a few of the examples.
:::

### Concept check

Answer in writing, with your reasons, before you look.

**Question 1.** On the eight messages the box scheme returned \((1, 4, 1, 2)\). How many leftovers are there, and why may the bound divide by \(m - k\) instead? What do the short bound and the corollary give for \(m = 8\), \(k = 4\), \(\delta = 0.05\)?

::: fold Answer to question 1
Positions 3, 5, 6, 7 and 8, so five leftovers. Every list of four leaves at least \(m - k = 4\), and a shorter exam only makes the ceiling higher, so using 4 is safe for all lists at once. The short bound gives \((4\log 8 + \log 20)/4 \approx 2.8\) and the corollary \(8 \cdot 4 \cdot \log(160)/8 \approx 20.3\): ceilings above 1 on a probability, which say nothing. You need \(m\) far larger than \(k\log m\).
:::

**Question 2.** Why can’t you treat the learner’s own leftovers as a fresh test set, and why does paying for \(m^k\) lists cost only about \(k\log m\)?

::: fold Answer to question 2
The learner picked its list after seeing all of \(S\), so given the kept examples the leftovers are not an independent sample. (For boxes, every leftover junk message is inside the box by construction, whatever the true risk.) Each list fixed in advance does have an honest exam, and a failure on the learner’s list is a failure on one of those, so a union bound covers it. The number of lists enters only through its logarithm.
:::

**Question 3.** Boxes in \(d = 5\) scores, clean mail. What is the smallest \(m\) that certifies true risk at most 0.1 with confidence 0.99? Which \(k\), and why not smaller with this scheme?

::: fold Answer to question 3
\(k = 2d = 10\), and the smallest \(m\) with \((10\log m + \log 100)/(m - 10) \le 0.1\) is 713. (The corollary would ask for 11,139.) With this scheme each of the ten ends may be set by a different junk message, so dropping any slot can leave that message outside the rebuilt box. A cleverer scheme of another kind isn’t ruled out by this argument.
:::

### Problems

**Problem 1: lines.** Give compression schemes of size 1 for thresholds (\(h_\theta(x) = 1\) when \(x \ge \theta\)) and of size 2 for intervals (\(h_{a,b}(x) = 1\) when \(a \le x \le b\)), with proofs. How many labels do the two ceilings ask for at \(\varepsilon = \delta = 0.05\)? Lesson 6a showed that when the truth is an interval and no single score has positive probability, the tightest interval needs only \(2\log(2/\delta)/\varepsilon\) labels. Where does the compression bound lose?

::: fold A hint: the empty case
In a realizable sequence, one junk example settles the tightest threshold. With no junk at all, the rebuilder sees only what was kept, so think about which keep example to keep.
:::

::: fold A full solution
Thresholds: \(\kappa\) keeps the junk example with the smallest score, and \(B\) sets \(\theta\) to that score. All junk is at or above it, and every keep message is below the true threshold, which is at most \(\theta\). With no junk, \(\kappa\) keeps the example with the largest score \(x\), and \(B\), seeing a keep message, sets \(\theta = x + 1\). Intervals: keep the junk examples with the smallest and largest scores and rebuild the interval between them, which lies inside the true one. With no junk, keep the largest score \(x\) twice and return \([x + 1, x + 2]\). The short bound asks for 163 labels with \(k = 1\) and 289 with \(k = 2\) (the corollary for 1,667 and 3,577). Lesson 6a’s bound for intervals is 148. The compression bound pays for \(\log m\), because it uses only \(k\); the interval analysis uses the shape of the region where the rule can err.
:::

**Problem 2: noisy mail.** Show that with \(m \ge 2k\), \(L_V(h) \le \frac{m}{m-k} L_S(h) \le 2L_S(h)\). What does the compression bound then certify, at \(\delta = 0.05\), for the noisy thresholds that made 13 mistakes on 200 messages?

::: fold A hint: count mistakes
Every mistake on a leftover is a mistake on \(S\). And how small can \(|V|\) be?
:::

::: fold A full solution
\(|V| L_V \le m L_S\), since the leftovers are part of \(S\), and \(|V| \ge m - k \ge m/2\). The right side of the theorem grows with \(L_V\), so you may put \(\frac{m}{m-k}L_S\) in its place. Here \(L_S = 0.065\), \(L_V \le 13/199 \approx 0.0653\), and the ceiling is about 0.50: true, and weak. 200 messages are too few.
:::

**Problem 3: conjunctions.** [Lesson 8](../../08-runtime-of-learning/3-page/3-page.html)’s learner for conjunctions over \(d\) yes/no features starts with all \(2d\) literals and deletes every literal that some junk example violates. Find a compression scheme of size \(d + 1\).

::: fold A hint: who deletes what
The keep examples never delete anything. How many literals does the first junk example delete?
:::

::: fold A full solution
The first junk example violates exactly \(d\) literals, one per feature, so only \(d\) literals survive it. \(\kappa\) keeps that example, and for each of the survivors that the full learner later deletes, one junk example that violates it: at most \(d + 1\) in all, padded with repeats. \(B\) runs the same deletions on the kept junk and ends with the same conjunction, which is consistent in the realizable case. With no junk, keep anything: \(B\) returns all \(2d\) literals together, which is never true, so it says keep everywhere.
:::
