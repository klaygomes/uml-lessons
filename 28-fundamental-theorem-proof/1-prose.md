# Proving the Fundamental Theorem

## The auditor sets a date

The question from the review now has a date on it. The interval filter of [lesson 6a](../../06a-vc-dimension/3-page/3-page.html), which calls a message junk when its spam score falls inside a learned interval (VC dimension \(d = 2\)), gets its first outside audit on Friday. Its certificate has two lines, each promising a filter within \(\varepsilon = 0.1\) of the best interval, with confidence \(1 - \delta = 0.95\):

- the **clean line**, for mailboxes where one interval really does separate junk from keep: **76 labels**;
- the **noisy line**, for shared mailboxes, where users disagree: **500 labels**.

Somebody on your team got those numbers from the fundamental theorem of lesson 6a, which gives the shape of the answer and hides two constants. They set both constants to 1. The auditor reads the certificate twice and puts down her pen. “Where is the proof that 1 works? And how do you know that fewer labels couldn’t have done the job?”

Ouch. She’s asking for the two halves of one sentence: **with enough labels you’re safe, and with fewer nobody can be.** A number of labels that is proved to be enough is a **ceiling**. A number below which every learner is in trouble is a **floor**. Today you prove both, and you start with the half that sounds impossible. How can you prove anything about every learner there is, including the ones nobody has written yet?

::: fold Where 76 and 500 came from, and the words we’ll use
The class of intervals has **VC dimension** \(d = 2\): two messages can be labelled every possible way, three never can. Lesson 6a promises that, up to the constants, you need \((d + \log(1/\delta))/\varepsilon^2\) labels when they are noisy, and somewhere up to \((d \log(1/\varepsilon) + \log(1/\delta))/\varepsilon\) when some interval is perfect. Throughout, \(\log\) is the natural logarithm and \(e \approx 2.718\).

```python
from math import log

d, eps, delta = 2, 0.1, 0.05
agnostic_shape = (d + log(1 / delta)) / eps ** 2
realizable_shape = (d * log(1 / eps) + log(1 / delta)) / eps
print(round(agnostic_shape), round(realizable_shape))
```

It prints `500 76`.

The other words, from earlier lessons. A **hypothesis class** \(\mathcal H\) is a set of rules \(h: \mathcal X \to \{0, 1\}\), where \(\mathcal X\) holds the messages and 1 means junk. A class **shatters** a set \(C\) of messages when its rules label them in all \(2^{|C|}\) ways, and \(d\) is the size of the largest set it shatters. A **training sequence** \(S \sim \mathcal D^m\) is \(m\) examples \(z_i = (x_i, y_i)\) drawn i.i.d. from a distribution \(\mathcal D\). The **true risk** \(L_{\mathcal D}(h)\) is the chance that \(h\) mislabels a fresh example, the **empirical risk** \(L_S(h)\) is the share of \(S\) it gets wrong, and **ERM** returns a rule with the smallest empirical risk. A learner \(A\) returns the rule \(A(S)\), and how far that falls short of the best in the class is its **estimation error**:

\[ L_{\mathcal D}(A(S)) - \min_{h \in \mathcal H} L_{\mathcal D}(h) \]
Tip: How much worse the learner’s rule is than the best rule it could have picked, both judged on fresh mail.

If the best interval errs on 12% of noisy mail and yours on 15%, the estimation error is 0.03. A run is a **miss** when it exceeds \(\varepsilon\). The **sample complexity** \(m_{\mathcal H}(\varepsilon, \delta)\) is the smallest number of examples with which some learner misses with probability at most \(\delta\), for every \(\mathcal D\) (lesson 3). When some rule in \(\mathcal H\) is perfect (the **realizable** case), a miss means true risk above \(\varepsilon\). A ceiling is an upper bound on \(m_{\mathcal H}\), proved for one learner. A floor is a lower bound, and it has to beat all of them.
:::

## A case for a detective

Here is the smallest possible trouble. One message, call it \(c\), lands in a shared mailbox again and again. Users disagree about it. Exactly one of two things is true:

- the **junk world**: each user calls it junk with chance 55%;
- the **keep world**: each user calls it junk with chance 45%.

That’s a slightly bent coin, and you don’t know which way it’s bent. You get \(m\) flips (labels), and you name the world. Name the wrong one and your filter errs 55% of the time when 45% was possible: an estimation error of exactly \(0.55 - 0.45 = 0.1\).

::: guess
With 100 labels on this one message, how often is the best possible detective still wrong?

- Almost never, under 1%: A hundred sounds like plenty. But 55 and 45 are very close, and a run of 100 wanders by about 5 either way.
+ About 16%: Yes. One case in six, with a hundred labels on a single message.
- Nearly half the time: That would mean the labels teach nothing. They do teach, slowly.

---

About 16%. At 10 labels it’s 38%, and at 1,000 it has finally dropped below 0.1%. Now try the job yourself.
:::

[[detective]]

## Why no detective can do better

You probably played the obvious way: go with the majority, flip a coin on a tie. Could something cleverer help? Weigh the order of the labels, look for streaks?

Start with two labels, which is small enough to count. Two junk labels in a row, written JJ, show up with chance \(0.55^2 = 0.3025\) in the junk world and \(0.45^2 = 0.2025\) in the keep world.

| labels seen | JJ | JK | KJ | KK |
|---|---|---|---|---|
| chance in the junk world | 0.3025 | 0.2475 | 0.2475 | 0.2025 |
| chance in the keep world | 0.2025 | 0.2475 | 0.2475 | 0.3025 |

Whatever your rule says on seeing JJ, it’s wrong in one of those worlds, and in that world JJ happens with chance at least 0.2025, the **smaller** of the column’s two numbers. Every column charges you that toll.

::: pencil
Add up the smaller number of each column, and halve it (the two worlds are equally likely in your games). Then do the same for one label. What did the second label buy you?

:::: answer Check your answer
Two labels: \((0.2025 + 0.2475 + 0.2475 + 0.2025)/2 = 0.45\). One label: \((0.45 + 0.45)/2 = 0.45\). The second label bought **nothing**. When it agrees with the first you’d have said the same anyway, and when it disagrees you’re at a tie.
::::
:::

The sum of the smaller numbers is the **overlap** of the two worlds. Write \(y\) for a whole list of labels, \(P_1(y)\) for its chance in the junk world and \(P_0(y)\) for its chance in the keep world. A rule \(g\) reads \(y\) and names a world \(g(y)\). The unlucky world for this rule hurts at least as much as the average of the two, and that average is at least half the tolls:

::: formula
\[ \part{worst}{\max_{b \in \{0,1\}} P_b[g(y) \neq b]} \ge \part{half}{\frac12} \part{sum}{\sum_{y}} \part{small}{\min\big(P_1(y), P_0(y)\big)} \]

```python
P1 = [0.3025, 0.2475, 0.2475, 0.2025]    # JJ JK KJ KK
P0 = [0.2025, 0.2475, 0.2475, 0.3025]
g = [1, 1, 0, 0]                # a rule: trust the first
wrong1 = sum(p for p, say in zip(P1, g) if say != 1)
wrong0 = sum(p for p, say in zip(P0, g) if say != 0)
<<worst|worst = max(wrong1, wrong0)>>
tolls = <<small|[min(p, q) for p, q in zip(P1, P0)]>>
floor = <<half|0.5>> * <<sum|sum(tolls)>>
print(round(worst, 4), round(floor, 4))
```

```text
0.45 0.45
```

- small: One toll: the chance of this list in whichever world finds it rarer.
  Here: 0.2025 for JJ.
- sum: One toll for every possible list of \(m\) labels, \(2^m\) of them.
  Here: the four tolls add to 0.9.
- half: The two worlds share the bill.
  Here: 0.45.
- worst: \(P_b[g(y) \neq b]\) is the chance that the rule names the wrong world when world \(b\) is the real one. The \(\max\) takes the worse world.
  Here: “trust the first label” is wrong 45% of the time in both.
- all: **Whatever rule you write, one of the two worlds makes it wrong at least half the overlap of the time.**
  Here: and the majority vote pays exactly that, never a cent more.
:::

That last line is the heart of it. The majority names the world in which the list is more likely, so it pays only the toll. **No learner, however clever, beats it.** And the toll shrinks slowly, because the two worlds take a long time to look different:

[[diagram:two-worlds]]

How slowly? A short lemma about the overlap, folded below, gives a number. Write \(\varepsilon = 0.1\) for the gap between 55% and 45%. Every rule is wrong, in one world or the other, with probability at least

\[ \frac12 \left( 1 - \sqrt{1 - e^{-2m\varepsilon^2}} \right) \]
Tip: No rule can be wrong less often than this, and it depends only on m times epsilon squared: m labels, epsilon the gap between 55% and 45%.
Formal: Holds for \(\varepsilon^2 \le \frac12\).

Stare at \(m\varepsilon^2\), because the whole rate lives there. Make the coin 51 against 49 instead of 55 against 45: the difference shrinks five times, so you need **25 times** the flips. About 2,500 labels to be as sure as 100 made you before. That’s where the \(1/\varepsilon^2\) of the theorem comes from.

::: fold The overlap lemma, and how the exponential gets in
For two distributions on a finite set, add up the geometric means of the two probabilities: \(B = \sum_y \sqrt{P(y)Q(y)}\). This is the **Bhattacharyya coefficient**. It is 1 when the distributions are identical and 0 when they never overlap.

**The overlap lemma.** For any two probability distributions \(P, Q\) on a finite set,

::: formula
\[ \part{over}{\sum_y \min\big(P(y), Q(y)\big)} \ge 1 - \sqrt{1 - \part{b}{B}^2} \]

```python
from math import sqrt

P = [0.3025, 0.2475, 0.2475, 0.2025]
Q = [0.2025, 0.2475, 0.2475, 0.3025]
<<b|B = sum(sqrt(p * q) for p, q in zip(P, Q))>>
over = <<over|sum(min(p, q) for p, q in zip(P, Q))>>
print(round(over, 4), round(1 - sqrt(1 - B**2), 4))
```

```text
0.9 0.8589
```

- b: How alike the two worlds look, from 0 to 1.
  Here: \(B = 0.99\), very alike.
- over: The shared mass, the sum of the tolls.
  Here: 0.9 with two labels.
- all: **Two distributions that look alike in the square-root sense must share a lot of mass.**
  Here: at least 0.8589, and the truth is 0.9.
:::

*Proof.* Three short steps. First, \(\min(p, q) = \frac12(p + q - |p - q|)\), the average minus half the gap. Each distribution sums to 1, so \(\sum_y \min(P, Q) = 1 - \frac12 \sum_y |P(y) - Q(y)|\).

Second, factor each gap, \(|p - q| = |\sqrt p - \sqrt q| \, (\sqrt p + \sqrt q)\), and apply the **Cauchy–Schwarz inequality**, \(\sum_y u_y v_y \le \sqrt{\sum_y u_y^2} \, \sqrt{\sum_y v_y^2}\):

\[ \sum_y |P(y) - Q(y)| \le \sqrt{\sum_y \big(\sqrt{P(y)} - \sqrt{Q(y)}\big)^2} \, \sqrt{\sum_y \big(\sqrt{P(y)} + \sqrt{Q(y)}\big)^2} \]
Tip: The total gap between the two distributions is at most the product of two root sums, one of differences and one of sums of the square roots.

Third, \((\sqrt p - \sqrt q)^2 = p + q - 2\sqrt{pq}\) sums to \(2 - 2B\), and \((\sqrt p + \sqrt q)^2\) sums to \(2 + 2B\). So \(\sum_y |P - Q| \le \sqrt{(2 - 2B)(2 + 2B)} = 2\sqrt{1 - B^2}\). Put this into the first step. \(\blacksquare\)

**For our two worlds**, a sum over all lists of a product over labels factors into a product of sums over single labels:

\[ B = \prod_{i=1}^{m} \left( \sqrt{\tfrac{1 + \varepsilon}{2} \cdot \tfrac{1 - \varepsilon}{2}} + \sqrt{\tfrac{1 - \varepsilon}{2} \cdot \tfrac{1 + \varepsilon}{2}} \right) = (1 - \varepsilon^2)^{m/2} \]
Tip: Each label multiplies the likeness of the two worlds by the same number, a little under 1.

So every rule, in one of the worlds, is wrong with probability at least

\[ \frac12 \left( 1 - \sqrt{1 - (1 - \varepsilon^2)^m} \right) \]
Tip: Half the overlap, with the lemma and B to the power 2 put in.

**From a power to an exponential.** For \(0 \le x \le \frac12\),

\[ \log(1 - x) \ge -\frac{x}{1 - x} \ge -2x \]
Tip: For small x, the logarithm of one minus x is no lower than minus 2x.

The first step holds because \(\log \frac{1}{1 - x} = \log\left(1 + \frac{x}{1 - x}\right) \le \frac{x}{1 - x}\), using \(\log(1 + u) \le u\). The second holds because \(1 - x \ge \frac12\). So if \(\varepsilon^2 \le \frac12\), then \((1 - \varepsilon^2)^m \ge e^{-2m\varepsilon^2}\). The function \(u \mapsto \frac12(1 - \sqrt{1 - u})\) grows with \(u\), which gives the bound with the exponential.

**Check against exact numbers**, grouping lists by how many junk labels they hold:

```python
from math import comb, sqrt

def overlap(m, eps):
    hi, lo = (1 + eps) / 2, (1 - eps) / 2
    sum_min = bc = 0.0
    for k in range(m + 1):
        p1 = hi**k * lo**(m - k)
        p0 = lo**k * hi**(m - k)
        sum_min += comb(m, k) * min(p1, p0)
        bc += comb(m, k) * sqrt(p1 * p0)
    return sum_min, bc
for m in (10, 80):
    sum_min, bc = overlap(m, 0.1)
    print(m, round(sum_min / 2, 4), round(bc, 4),
          round((1 - 0.1**2) ** (m / 2), 4),
          round((1 - sqrt(1 - bc**2)) / 2, 4))
```

It prints `10 0.3786 0.951 0.951 0.3454` and `80 0.1857 0.669 0.669 0.1284`. After \(m\) comes half the overlap, the majority vote’s exact error rate. Then \(B\) by brute force and by formula, which agree. Last, the lemma’s floor, safely below.
:::

::: fold The same error rates by simulation
```python
import random
from math import comb

def vote_loss(k, m):
    return 1 if 2 * k > m else 0.5 if 2 * k == m else 0
def exact_fail(m, eps):
    p = (1 - eps) / 2
    return sum(comb(m, k) * p**k * (1 - p)**(m - k)
               * vote_loss(k, m) for k in range(m + 1))
rng, eps, trials = random.Random(1), 0.1, 20_000
for m in (10, 80, 300):
    wrong = [sum(rng.random() < (1 - eps) / 2 for _ in range(m))
             for _ in range(trials)]
    sim = sum(vote_loss(k, m) for k in wrong) / trials
    print(m, round(sim, 3), round(exact_fail(m, eps), 3))
```

It prints

```
10 0.376 0.379
80 0.185 0.186
300 0.04 0.041
```

Each line: labels, the error rate over 20,000 simulated games, and the exact one.
:::

Turn “can’t drop faster” around and you have a floor.

**The floor with noisy labels, confidence part.** Let \(\mathcal H\) have VC dimension at least 1, let \(0 < \varepsilon < 1/\sqrt2\) and \(0 < \delta < 1/4\). Then every learner needs, for some distribution,

::: formula
\[ \part{m}{m_{\mathcal H}(\varepsilon, \delta)} \ge \frac{\part{top}{\log\big(1/(4\delta)\big)}}{\part{bot}{2\varepsilon^2}} \]

```python
from math import log

eps, delta = 0.1, 0.05
top = <<top|log(1 / (4 * delta))>>
bot = <<bot|2 * eps**2>>
m = <<m|top / bot>>
print(round(m, 2))
```

```text
80.47
```

- top: The price of confidence. It grows only with the logarithm of \(1/\delta\).
  Here: \(\log 5 \approx 1.61\).
- bot: The price of accuracy, the square of the difference between the worlds.
  Here: \(2 \cdot 0.01 = 0.02\).
- m: With fewer labels than this, no learner can promise it. It doesn’t claim that this many are enough.
  Here: 80.47.
- all: **With fewer labels than this, every learner has a world in which it misses more than \(\delta\) of the time.**
  Here: 80 labels can’t do it. Your 500 are above the floor, which doesn’t yet make them enough.
:::

The class only has to be able to say both “junk” and “keep” about one message. Any class with a choice to make can.

::: fold The full proof, with the fine print about “more than epsilon”
The two worlds, formally. Pick a message \(c\) that some \(h^+ \in \mathcal H\) calls junk and some \(h^- \in \mathcal H\) calls keep. For \(b \in \{0, 1\}\), the world \(\mathcal D_b\) puts all its probability on two examples:

\[ \mathcal D_b\big((c, b)\big) = \frac{1 + \varepsilon}{2}, \qquad \mathcal D_b\big((c, 1 - b)\big) = \frac{1 - \varepsilon}{2} \]
Tip: In world b, message c carries label b a little more than half the time.

The true risk of \(h\) depends only on \(h(c)\): it is \((1 - \varepsilon)/2\) if \(h(c) = b\) and \((1 + \varepsilon)/2\) otherwise. Because \(h^+\) and \(h^-\) are both in \(\mathcal H\), the best in the class is \((1 - \varepsilon)/2\), so

\[ L_{\mathcal D_b}(A(S)) - \min_{h \in \mathcal H} L_{\mathcal D_b}(h) = \varepsilon \cdot \mathbb 1\big[A(S)(c) \neq b\big] \]
Tip: The learner pays epsilon if its rule names the wrong world at c, and nothing otherwise. The indicator, the blackboard 1, is 1 when the statement in the brackets is true.

A training sequence is \(m\) copies of \(c\) with labels \(y \in \{0,1\}^m\), so a learner is a guessing rule \(g(y) = A(S)(c)\). A learner that flips its own coins is a mixture of such rules. For each rule the average over the two worlds is at least half the overlap, so it is for the mixture too, and the worse world is at least the average. \(P_b(y)\) multiplies \((1+\varepsilon)/2\) for each label equal to \(b\) and \((1-\varepsilon)/2\) for each other. Then

::: steps
\[ \max_{b} P_b[g(y) \neq b] \ge \frac12 \Big( P_1[g(y) = 0] + P_0[g(y) = 1] \Big) \]
Tip: The worse of two numbers is at least their average.
Why: a maximum is never below the average.

\[ = \frac12 \sum_{y} \Big( P_1(y) \, \mathbb 1[g(y) = 0] + P_0(y) \, \mathbb 1[g(y) = 1] \Big) \ge \frac12 \sum_y \min\big(P_1(y), P_0(y)\big) \]
Tip: Written list by list: for each list exactly one indicator is 1, and the term it keeps is at least the smaller probability.
Why: each probability is a sum over all \(2^m\) lists on which \(g\) is wrong.
:::

**The strictness.** A miss means estimation error *greater than* \(\varepsilon\), and these worlds charge exactly \(\varepsilon\). So suppose

\[ m < \frac{\log\big(1/(4\delta)\big)}{2\varepsilon^2} \]
Tip: There are fewer labels than the floor asks for.

The right side shrinks continuously as \(\varepsilon\) grows and is strictly above \(m\), so there is an \(\varepsilon'\) with \(\varepsilon < \varepsilon' < 1/\sqrt2\) and still \(m < \log(1/(4\delta))/(2\varepsilon'^2)\). Build the two worlds with \(\varepsilon'\). A wrong guess now costs \(\varepsilon' > \varepsilon\), a genuine miss. Since \(\varepsilon'^2 < \frac12\), in one world the learner is wrong with probability at least \(\frac12(1 - \sqrt{1 - e^{-2m\varepsilon'^2}})\). The condition says \(2m\varepsilon'^2 < \log(1/(4\delta))\), so \(e^{-2m\varepsilon'^2} > 4\delta\), so that probability is strictly greater than \(\frac12(1 - \sqrt{1 - 4\delta})\). Finally \(\frac12(1 - \sqrt{1 - 4\delta}) \ge \delta\): rearranged, \(\sqrt{1 - 4\delta} \le 1 - 2\delta\), both sides nonnegative since \(\delta < 1/4\), and squaring gives \(1 - 4\delta \le 1 - 4\delta + 4\delta^2\), which is true. So the learner misses with probability greater than \(\delta\). \(\blacksquare\)

```python
from math import exp, log, sqrt

xs = [k / 1000 for k in range(0, 501)]
print(all(log(1 - x) >= -2 * x for x in xs))
deltas = [k / 1000 for k in range(1, 250)]
print(all((1 - sqrt(1 - 4 * dl)) / 2 >= dl for dl in deltas))
eps, delta = 0.1, 0.05
print(round(log(1 / (4 * delta)) / (2 * eps**2), 2))
m = 80
floor_bound = (1 - sqrt(1 - exp(-2 * m * eps**2))) / 2
print(round(floor_bound, 4), floor_bound > delta)
```

It prints `True`, `True`, `80.47`, then `0.0533 True`: both inequalities hold on a fine grid, and at 80 labels the proved error rate, 0.0533, is just above \(\delta = 0.05\). The best learner really errs 0.186 of the time there. The proof gives a lot away.
:::

## Ten coins at once

One message only made you pay for confidence, the \(\log(1/\delta)\). Where does \(d\) come in? The opponent gets ambitious. It takes \(d\) messages that the class shatters and hides a bent coin in **each**, with its own secret direction and a lean \(\rho\) (the Greek letter rho): the label goes that way with chance \((1 + \rho)/2\). Messages arrive at random, so your \(m\) labels are spread thin, about \(m/d\) per coin. Each coin you get wrong costs \(\rho/d\) of true risk.

Can one coin’s flips help you with another? No: the directions were tossed independently. So you have \(d\) separate detective cases, each with only its share of the labels.

[[lab]]

So the labels **per coin** are what count. You need about \(1/\rho^2\) for each of \(d\) coins, about \(d/\rho^2\) in all, and there is the \(d\) in the theorem.

**The floor with noisy labels, dimension part.** Let \(\mathcal H\) have VC dimension \(d \ge 1\), let \(0 < \varepsilon \le 1/(8\sqrt2)\) and \(0 < \delta < 1/7\). If \(m < d/(512\varepsilon^2)\), every learner misses with probability greater than \(1/7 > \delta\) on some distribution.

The proof in three sentences. If the average over all \(2^d\) secret settings is bad, at least one setting is bad. In that average the majority vote is the best learner, coin by coin, and with few labels it still calls many coins wrong. An error that can never exceed \(\rho\) can’t average that high by being huge once in a while, so it has to be large often.

::: fold The full proof for d coins, in four steps
Let \(C = \{c_1, \dots, c_d\}\) be shattered by \(\mathcal H\), let \([d] = \{1, \dots, d\}\), and let \(0 < \rho \le 1/\sqrt2\). For each \(b \in \{0, 1\}^d\), the world \(\mathcal D_b\) is

\[ \mathcal D_b\big((c_i, b_i)\big) = \frac1d \cdot \frac{1 + \rho}{2}, \qquad \mathcal D_b\big((c_i, 1 - b_i)\big) = \frac1d \cdot \frac{1 - \rho}{2}, \qquad i \in [d] \]
Tip: Pick one of the d messages at random, then label it in its own direction with chance one plus rho, over two.

**The risk identity.** For every \(f: \mathcal X \to \{0,1\}\),

\[ L_{\mathcal D_b}(f) - \min_{h \in \mathcal H} L_{\mathcal D_b}(h) = \rho \cdot \frac{\left| \{ i \in [d] : f(c_i) \neq b_i \} \right|}{d} \]
Tip: The estimation error is rho times the share of messages that f gets backwards.

*Proof.* On \(c_i\), \(f\) errs with chance \((1 - \rho)/2\) if \(f(c_i) = b_i\), and \((1 + \rho)/2\) otherwise. No rule does better than \((1-\rho)/2\) on any message, and because \(C\) is shattered, some \(h \in \mathcal H\) has \(h(c_i) = b_i\) for every \(i\). So each backwards message adds \(\frac1d\left(\frac{1+\rho}{2} - \frac{1-\rho}{2}\right) = \frac{\rho}{d}\). \(\blacksquare\)

```python
d, rho = 3, 0.2
b, f = (1, 0, 1), (1, 1, 0)

def risk(g):
    total = 0.0
    for i in range(d):
        for y in (0, 1):
            p_y = (1 + rho) / 2 if y == b[i] else (1 - rho) / 2
            total += p_y / d * (g[i] != y)
    return total
mismatches = sum(f_i != b_i for f_i, b_i in zip(f, b))
print(round(risk(b), 4), round(risk(f), 4))
print(round(risk(f) - risk(b), 4), round(rho * mismatches / d, 4))
```

It prints `0.4 0.5333` and `0.1333 0.1333`: the best rule errs 40% of the time, \(f\) has two of three backwards, and the difference is \(0.2 \cdot 2/3\).

**Step 1: average over the worlds.** Choose \(b\) uniformly at random from all \(2^d\). The worst world is at least the average one (lesson 5’s trick):

\[ \max_{b} \mathbb E_{S \sim \mathcal D_b^m}\left[ L_{\mathcal D_b}(A(S)) - \min_{h \in \mathcal H} L_{\mathcal D_b}(h) \right] \ge \frac{\rho}{d} \sum_{i=1}^{d} \mathbb E_{b} \, \mathbb E_{S} \, \mathbb 1\big[A(S)(c_i) \neq b_i\big] \]
Tip: The expected cost in the worst world is at least rho over d times the expected number of messages guessed backwards in a random world.
Formal: The risk identity, then linearity of expectation.

To draw \(S\), first choose which message each example is, \(j = (j_1, \dots, j_m)\) uniform on \([d]\), which does not depend on \(b\). Then draw each label toward \(b_{j_r}\).

**Step 2: one message at a time.** Fix \(j\) and one message \(i\). Let \(n_i\) examples land on \(c_i\), with labels \(y^I\), and call all the other labels \(y^{\neg I}\). The labels \(y^I\) depend only on \(b_i\), the others only on the other directions, and the coordinates of a uniform \(b\) are independent fair coins. So \((b_i, y^I)\) is independent of \(y^{\neg I}\): the other labels say nothing about \(b_i\). For each value of them, the learner faces the two-world game with \(n_i\) labels and lean \(\rho\), so

\[ \mathbb E_{b} \, \mathbb E_{y} \, \mathbb 1\big[A(S)(c_i) \neq b_i\big] \ge \frac12 \sum_{y^I} \min\big(P(y^I \mid b_i = 1), P(y^I \mid b_i = 0)\big) \ge \frac12\left(1 - \sqrt{1 - e^{-2\rho^2 n_i}}\right) \]
Tip: On message i, averaged over its two directions, any learner is wrong at least half the overlap of the time, and the overlap lemma bounds that from below. The bar inside P reads “given”.

With \(n_i = 0\), both sides are \(\frac12\). The first inequality is an equality for the **majority vote**, which at each message takes the direction most of its labels point to, with a coin on a tie (also called the **maximum-likelihood** rule, since it names the direction that makes the labels most likely). You can check “best” by brute force: three labels give 8 lists and \(2^8 = 256\) rules.

```python
from itertools import product

n, rho = 3, 0.2
ys = list(product([0, 1], repeat=n))
def p(y, b):
    hits = sum(t == b for t in y)
    return ((1 + rho) / 2)**hits * ((1 - rho) / 2)**(n - hits)
def error(g):
    return sum(0.5 * p(y, b) * (g[k] != b)
               for k, y in enumerate(ys) for b in (0, 1))
rules = list(product([0, 1], repeat=len(ys)))
best = min(error(g) for g in rules)
majority = tuple(int(2 * sum(y) > n) for y in ys)
print(len(rules), round(best, 4), round(error(majority), 4))
```

It prints `256 0.352 0.352`: the best of all 256 rules errs 35.2% of the time, and the majority vote is that best.

**Step 3: from \(n_i\) to \(m/d\).** First, \(1 - e^{-a} \le a\) for \(a \ge 0\), so the per-message bound is at least \(\frac12(1 - \sqrt{2\rho^2 n_i})\). Second, for a nonnegative random \(X\), \(\mathbb E[\sqrt X] \le \sqrt{\mathbb E[X]}\) (**Jensen’s inequality**; proof: the variance of \(\sqrt X\) is never negative, so \((\mathbb E \sqrt X)^2 \le \mathbb E[X]\)). Each example lands on \(c_i\) with chance \(\frac1d\), so \(\mathbb E_j[n_i] = m/d\), and

\[ \mathbb E_j \left[ \frac12\left(1 - \sqrt{2\rho^2 n_i}\right) \right] \ge \frac12\left(1 - \sqrt{\frac{2\rho^2 m}{d}}\right) \]
Tip: Averaged over where the labels land, the bound only needs the average number of labels per message, m over d.

```python
from math import comb, sqrt

d, m = 10, 30
p = 1 / d
mean_root = sum(comb(m, n) * p**n * (1 - p)**(m - n) * sqrt(n)
                for n in range(m + 1))
print(round(mean_root, 4), round(sqrt(m / d), 4))
```

It prints `1.6413 1.7321`: with 30 labels on 10 messages, the average of \(\sqrt{n_i}\) sits below \(\sqrt 3\). Summing the \(d\) messages of Step 1:

::: formula
\[ \part{err}{\max_{b} \mathbb E_{S}\left[ L_{\mathcal D_b}(A(S)) - \min_{h \in \mathcal H} L_{\mathcal D_b}(h) \right]} \ge \part{half}{\frac{\rho}{2}} \left( 1 - \part{root}{\sqrt{\frac{2\rho^2 m}{d}}} \right) \]

```python
from math import sqrt

rho, m, d = 0.2, 30, 10
half = <<half|rho / 2>>
root = <<root|sqrt(2 * rho**2 * m / d)>>
print(<<err|round(half * (1 - root), 4)>>)
```

```text
0.051
```

- half: What a learner that knows nothing pays on average: half the coins wrong, \(\rho/d\) each.
  Here: 0.1.
- root: How much the labels can buy back. It depends on labels per message times the squared lean.
  Here: \(\sqrt{0.24} \approx 0.49\).
- err: The expected estimation error in the worst of the \(2^d\) worlds.
  Here: at least 0.051.
- all: **Few labels per coin, and every learner pays a good part of what pure guessing would pay.**
  Here: at least half of it.
:::

So if \(m < d/(8\rho^2)\), the square root is below \(\frac12\) and the expected estimation error exceeds \(\rho/4\).

**Step 4: from an average to a probability.** The error could be huge rarely and tiny usually. But it can’t be huge: it is at most \(\rho\).

**A bounded-average lemma.** If \(Z\) takes values in \([0, 1]\) and \(0 < a < 1\), then \(\mathbb P[Z > a] \ge (\mathbb E[Z] - a)/(1 - a)\).

*Proof.* Let \(q = \mathbb P[Z > a]\). Then \(\mathbb E[Z] \le a(1 - q) + q\), which rearranges to the claim. \(\blacksquare\)

Take \(Z\) = estimation error over \(\rho\), in the worst world, so \(\mathbb E[Z] > \frac14\). Choose \(\rho = 8\varepsilon\) and \(a = \varepsilon/\rho = \frac18\):

\[ \mathbb P\left[ L_{\mathcal D_b}(A(S)) - \min_{h} L_{\mathcal D_b}(h) > \varepsilon \right] = \mathbb P\left[ Z > \tfrac18 \right] > \frac{\frac14 - \frac18}{1 - \frac18} = \frac17 \]
Tip: In the worst world, the learner misses more than one time in seven.

The condition \(\rho \le 1/\sqrt2\) becomes \(\varepsilon \le 1/(8\sqrt2) \approx 0.088\), and \(m < d/(8\rho^2)\) becomes \(m < d/(512\varepsilon^2)\). \(\blacksquare\)

The 512 is ugly: this proof spends constants freely. The shape \(d/\varepsilon^2\) is what matters.
:::

::: fold The ten coins by simulation, and the picture
[[diagram:d-coins]]

```python
import random
from math import sqrt

d, rho, trials = 10, 0.2, 4_000
rng = random.Random(2)
def wrong_fraction(m):
    b = [rng.randint(0, 1) for _ in range(d)]
    votes = [0] * d
    for _ in range(m):
        i = rng.randrange(d)
        y = b[i] if rng.random() < (1 + rho) / 2 else 1 - b[i]
        votes[i] += 1 if y == 1 else -1
    guess = [int(v > 0) if v else rng.randint(0, 1)
             for v in votes]
    return sum(g != t for g, t in zip(guess, b)) / d
for m in (10, 30, 100):
    sim = sum(wrong_fraction(m) for _ in range(trials)) / trials
    bound = (1 - sqrt(2 * rho**2 * m / d)) / 2
    print(m, round(sim, 3), round(bound, 3))
```

It prints

```
10 0.433 0.359
30 0.368 0.255
100 0.265 0.053
```

Each line: labels, the share of coins the majority vote gets wrong over 4,000 games, and the proved floor on that share, \(\frac12(1 - \sqrt{2\rho^2 m/d})\). The floor passes one quarter at \(m = d/(8\rho^2) = 31.25\).
:::

Glue the two floors together and you have the lower half of the fundamental theorem.

::: formula
\[ \part{m}{m_{\mathcal H}(\varepsilon, \delta)} \ge \frac{\part{d}{d} + \part{conf}{\log(1/\delta)}}{\part{bot}{1024\,\varepsilon^2}} \]

```python
from math import log

d, eps, delta = 100, 0.05, 0.05
conf = <<conf|log(1 / delta)>>
bot = <<bot|1024 * eps**2>>
m = (<<d|d>> + conf) / bot
print(<<m|round(m, 1)>>)
```

```text
40.2
```

- d: The number of coins the opponent can hide.
  Here: 100.
- conf: The one-coin part, the price of confidence.
  Here: \(\log 20 \approx 3\).
- bot: One tidy constant for both parts, and the square of the accuracy.
  Here: \(1024 \cdot 0.0025 = 2.56\).
- m: No learner gets by with fewer.
  Here: 40.2. Tidy costs something: the two separate floors give 322 and 78.
- all: **With noisy labels, for \(\varepsilon \le 1/(8\sqrt2)\) and \(\delta \le 1/8\), no learner can do with fewer than \((d + \log(1/\delta))/(1024\varepsilon^2)\) labels.**
  Here: that is lesson 6a’s lower constant for noisy learning: \(1/1024\).
:::

**Fewer, and nobody can be safe.** That’s half the sentence, proved.

::: fold Gluing the two floors, and the floor for uniform convergence
For \(\delta \le 1/8\) both parts apply, so \(m_{\mathcal H}\) is at least the larger floor, hence at least their average. Also \(\log(1/\delta) \ge 3 \log 2\), so \(\log 4 \le \frac23 \log(1/\delta)\) and \(\log(1/(4\delta)) \ge \frac13 \log(1/\delta)\). Then

\[ m_{\mathcal H}(\varepsilon, \delta) \ge \frac12 \left( \frac{\log(1/\delta)}{6\varepsilon^2} + \frac{d}{512\varepsilon^2} \right) \ge \frac{d + \log(1/\delta)}{1024\,\varepsilon^2} \]
Tip: The average of the two floors, then both pieces shrunk to the smaller constant.

```python
from math import log, sqrt

def floor_log(eps, delta):
    return log(1 / (4 * delta)) / (2 * eps**2)
def floor_d(eps, d):
    return d / (512 * eps**2)
markov = (1 / 4 - 1 / 8) / (1 - 1 / 8)
print(round(markov, 4), round(1 / (8 * sqrt(2)), 4))
eps, delta, d = 0.05, 0.05, 100
print(round(floor_log(eps, delta)), round(floor_d(eps, d)),
      round((d + log(1 / delta)) / (1024 * eps**2)))
```

It prints `0.1429 0.0884` (the \(1/7\), and the largest \(\varepsilon\) allowed), then `322 78 40`. For the certificate’s \(\varepsilon = 0.1\) the dimension part doesn’t apply, but the confidence part does.

Lesson 6a states the floor for uniform convergence too, and it follows. ERM learns with \(m^{\mathrm{UC}}(\varepsilon/2, \delta)\) examples (lesson 4), so \(m^{\mathrm{UC}}(\varepsilon, \delta) \ge m_{\mathcal H}(2\varepsilon, \delta)\), which is at least \((d + \log(1/\delta))/(4096\,\varepsilon^2)\) when \(2\varepsilon \le 1/(8\sqrt2)\) and \(\delta \le 1/8\).
:::

## Clean mail is cheaper

Now the other half: enough labels and you’re safe. On the clean line some interval \(c\) is perfect, so there is nothing to weigh: one training mistake and a rule is **out**. A bad rule survives only if no training message lands where it’s wrong.

That place is its **mistake region**, the messages where \(h\) and \(c\) disagree, written \(h \,\triangle\, c\). Its probability is exactly the true risk of \(h\).

[[diagram:symmetric-difference]]

So your training messages only have to **hit** every mistake region of probability \(\varepsilon\) or more. Points that do that are an **\(\varepsilon\)-net**: fine enough that no big fish swims through.

**Definition (\(\varepsilon\)-net).** Let \(\mathcal R\) be a class of subsets of \(\mathcal X\) and \(\mathcal D\) a distribution over \(\mathcal X\). A sequence of points \(S\) is an **\(\varepsilon\)-net** for \(\mathcal R\) with respect to \(\mathcal D\) when

\[ \forall r \in \mathcal R: \quad \mathcal D(r) \ge \varepsilon \;\Rightarrow\; r \cap S \neq \emptyset \]
Tip: Every set in the class that has probability epsilon or more contains at least one of the points.

[[diagram:eps-net]]

**The \(\varepsilon\)-net theorem.** Let \(\mathcal R\) have VC dimension \(d \ge 1\) (a set counts as the rule that says 1 on it), and let \(\varepsilon, \delta \in (0, 1)\). Then \(S \sim \mathcal D^m\) is an \(\varepsilon\)-net for \(\mathcal R\), with probability at least \(1 - \delta\), as soon as

::: formula
\[ \part{m}{m} \ge \part{front}{\frac{8}{\varepsilon}} \left( \part{rich}{2d \log\left(\frac{16e}{\varepsilon}\right)} + \part{conf}{\log\left(\frac{2}{\delta}\right)} \right) \]

```python
from math import e, log

d, eps, delta = 3, 0.2, 0.05
front = <<front|8 / eps>>
rich = <<rich|2 * d * log(16 * e / eps)>>
conf = <<conf|log(2 / delta)>>
m = front * (rich + conf)
print(<<m|round(m, 1)>>)
```

```text
1439.2
```

- rich: The price of the class: its VC dimension, times a logarithm.
  Here: \(6 \cdot 5.38 \approx 32.3\).
- conf: The price of confidence.
  Here: \(\log 40 \approx 3.69\).
- front: One over \(\varepsilon\), **not** squared. To hit a region is a much smaller job than to weigh a coin.
  Here: 40.
- m: The number of labels that is proved to be enough.
  Here: 1,439.2, so 1,440.
- all: **This many random points hit every big mistake region, except with probability \(\delta\).**
  Here: a class of VC dimension 3 at \(\varepsilon = 0.2\).
:::

How can a handful of points catch *infinitely many* regions? Lesson 6b’s trick: imagine a **ghost sample**, a second batch nobody collects. A big region your batch missed would very likely be hit often by the ghost. But shuffle the \(2m\) points, and such a lopsided split is very unlikely. And on \(2m\) points, VC dimension \(d\) allows only polynomially many different catches.

[[diagram:ghost-swap]]

Then the last step is short. Call \(\mathcal H_c\) the class of all mistake regions \(h \,\triangle\, c\). It has the same VC dimension as \(\mathcal H\). If your points are a net for it, every rule with true risk \(\varepsilon\) or more made a mistake on them, so ERM can’t pick it. **The clean ceiling is the net theorem’s \(m\).**

::: fold The net theorem, proved: ghost, swap, count
Let \(B\) be the bad event “some \(r \in \mathcal R\) has \(\mathcal D(r) \ge \varepsilon\) and contains no point of \(S\)”. Draw a ghost sample \(T \sim \mathcal D^m\), independent of \(S\), and let \(B'\) be “some \(r \in \mathcal R\) has \(\mathcal D(r) \ge \varepsilon\), contains no point of \(S\), and contains more than \(\varepsilon m/2\) points of \(T\)”, counted with repetition.

**Claim 1.** If \(\varepsilon m \ge 8\), then \(\mathbb P[B] \le 2\,\mathbb P[B']\).

*Proof.* \(B'\) only happens when \(B\) does, and \(S\) and \(T\) are independent, so

\[ \mathbb P[B'] = \mathbb E_{S}\Big[ \mathbb 1[S \in B] \cdot \mathbb P_{T}\big[(S, T) \in B'\big] \Big] \]
Tip: Fix the first batch first. Only the batches that already missed something can lead to the doubled bad event, and then the ghost decides.

Fix \(S\) in \(B\) and one witness \(r_S\), with \(p = \mathcal D(r_S) \ge \varepsilon\). The number \(X\) of points of \(T\) in \(r_S\) is a sum of \(m\) coins with chance \(p\): mean \(pm\), variance \(mp(1-p)\). Since \(pm/2 \ge \varepsilon m/2\), it suffices that \(X > pm/2\). By **Chebyshev’s inequality** (lesson 4),

\[ \mathbb P[X \le pm/2] \le \mathbb P\big[|X - pm| \ge pm/2\big] \le \frac{mp(1-p)}{(pm/2)^2} = \frac{4(1 - p)}{pm} < \frac{4}{\varepsilon m} \le \frac12 \]
Tip: The ghost catches less than half its fair share of a big region with probability below one half.

So \(\mathbb P_T[(S, T) \in B'] \ge \frac12\) for every \(S\) in \(B\). \(\blacksquare\)

```python
from math import comb

def lower_tail(m, p):
    return sum(comb(m, k) * p**k * (1 - p)**(m - k)
               for k in range(m + 1) if k <= p * m / 2)
for m, p in ((80, 0.1), (80, 0.3), (200, 0.1)):
    print(m, p, round(lower_tail(m, p), 4),
          round(4 * (1 - p) / (p * m), 4))
```

It prints

```
80 0.1 0.088 0.45
80 0.3 0.0015 0.1167
200 0.1 0.0081 0.18
```

The exact chance of at most half the fair share, beside Chebyshev’s bound. At \(\varepsilon m = 8\), the first row, the bound is 0.45, under one half, which is all Claim 1 needs.

**Claim 2 (the swap).** \(\mathbb P[B'] \le \tau_{\mathcal R}(2m) \, e^{-\varepsilon m/4}\), where \(\tau_{\mathcal R}\) is the growth function (lesson 6b): the most different catches the class makes on that many points.

*Proof.* Write the row of all points as \(U = (u_1, \dots, u_{2m})\), with \(S\) first, and let \(\alpha = \varepsilon m/2\). On \(B'\), some \(r\) misses the first half and holds more than \(\alpha\) points of the row. Forget the condition \(\mathcal D(r) \ge \varepsilon\), which only makes the event larger. What matters about \(r\) is which positions of the row it holds, its **pattern**, and there are at most \(\tau_{\mathcal R}(2m)\) patterns. By the union bound over them,

\[ \mathbb P[B'] \le \mathbb E_{U} \left[ \sum_{\text{patterns } P \text{ of } \mathcal R \text{ on } U} \mathbb 1\big[|P| \ge \alpha\big] \cdot \mathbb 1\big[P \text{ misses the first half}\big] \right] \]
Tip: The bad event needs some big pattern to dodge the first half completely, so add up that chance pattern by pattern.

**Now swap.** The entries of \(U\) are i.i.d., so permuting them gives a row with the same distribution, and patterns and their sizes don’t care about order. So “the first half” can be replaced by a uniformly random set \(J\) of \(m\) positions. For a fixed row and a pattern with \(n = |P| \ge \alpha\) positions, the chance that \(J\) avoids them all is

\[ \frac{\binom{2m - n}{m}}{\binom{2m}{m}} = \prod_{k=0}^{m-1} \frac{2m - n - k}{2m - k} \le \left(1 - \frac{n}{2m}\right)^m \le \left(1 - \frac{\varepsilon}{4}\right)^m \le e^{-\varepsilon m/4} \]
Tip: Draw m of the 2m positions one at a time: each draw avoids the n marked ones with chance at most one minus n over 2m.

The last steps use \(n/(2m) \ge \varepsilon/4\) and \(1 - x \le e^{-x}\). \(\blacksquare\)

```python
from math import comb, exp

def miss_all(m, n):
    return comb(2 * m - n, m) / comb(2 * m, m)
m, eps = 100, 0.1
n = round(eps * m / 2)
print(n, f"{miss_all(m, n):.4f}", f"{(1 - n / (2*m))**m:.4f}",
      f"{exp(-eps * m / 4):.4f}")
```

It prints `5 0.0297 0.0795 0.0821`: with 200 points and 5 marked, a random half dodges all five with chance 0.0297, under both bounds.

**Finishing.** Claims 1 and 2 and Sauer’s lemma, \(\tau_{\mathcal R}(2m) \le (2em/d)^d\), give

::: formula
\[ \part{fail}{\mathbb P[S \text{ is not a net}]} \le \part{two}{2} \part{count}{\left(\frac{2em}{d}\right)^d} \part{swap}{e^{-\varepsilon m/4}} \]

```python
from math import e, exp

d, eps, m = 2, 0.1, 1000
count = <<count|(2 * e * m / d)**d>>
swap = <<swap|exp(-eps * m / 4)>>
fail = <<two|2>> * count * swap
print(<<fail|f"{fail:.2g}">>)
```

```text
0.00021
```

- count: How many patterns there can be: polynomial in \(m\).
  Here: about 7.4 million.
- swap: The chance one pattern dodges half the row: exponential in \(m\).
  Here: about \(10^{-11}\).
- two: The price of the ghost, from Claim 1.
  Here: 2.
- fail: The chance your points leave a big set untouched.
  Here: 0.00021.
- all: **Exponential beats polynomial: with enough points, missing anything big is very unlikely.**
  Here: at 500 points the same bound says 14, which is no information at all.
:::

We need this at most \(\delta\), that is, \(\varepsilon m/4 \ge d \log(2em/d) + \log(2/\delta)\). The **tangent-line lemma** says that for \(x, t > 0\), \(\log x \le \log t + x/t - 1\) (proved in the noisy section below). With \(x = 2em/d\) and \(t = 16e/\varepsilon\): \(d\log(2em/d) \le d\log(16/\varepsilon) + \varepsilon m/8\). So \(m \ge \frac{8}{\varepsilon}(d \log(16/\varepsilon) + \log(2/\delta))\) is enough, and the theorem’s \(m\) is larger. It also gives \(\varepsilon m \ge 8\), as Claim 1 required. \(\blacksquare\)

```python
from math import e, exp, log

def failure_bound(m, eps, d):
    return 2 * (2 * e * m / d)**d * exp(-eps * m / 4)
def m_net(eps, delta, d):
    return 8 / eps * (2 * d * log(16 * e / eps) + log(2 / delta))
d, eps, delta = 2, 0.1, 0.05
print(round(m_net(eps, delta, d), 1))
for m in (500, 1_000, 2_240):
    print(m, f"{failure_bound(m, eps, d):.2g}")
```

It prints `2239.2`, then `500 14`, `1000 0.00021` and `2240 3.5e-17`.
:::

::: fold From nets to learning: mistake regions keep the same VC dimension
On a finite set \(C\), a pattern \(P\) of \(\mathcal H\) becomes the pattern \(P \,\triangle\, (c \cap C)\) of \(\mathcal H_c\): flip membership where \(c\) says junk. Flipping twice undoes it, so this is a bijection. The two classes make the same number of patterns on every set, shatter the same sets, and have the same VC dimension and growth function.

```python
m = 6
cuts = [c - 0.5 for c in range(m + 1)]
H_C = {tuple(int(a < x < b) for x in range(m))
       for a in cuts for b in cuts if a <= b}
c = (0, 1, 1, 1, 0, 0)
H_c = {tuple(h_i ^ c_i for h_i, c_i in zip(h, c)) for h in H_C}
print(len(H_C), len(H_c), (1, 0, 0, 0, 0, 0) in H_c)
```

It prints `22 22 True`. The operator `^` is exclusive or. A mistake region need not be an interval: `(1, 0, 0, 0, 0, 0)` is the region of the interval that overshoots \(c\) by one message.

**The ceiling with clean labels.** Let \(\mathcal H\) have VC dimension \(d \ge 1\), let \(\mathcal D\) be a distribution over \(\mathcal X\), let the labels come from some \(c \in \mathcal H\), and let \(\varepsilon, \delta \in (0,1)\). With \(m\) as in the net theorem, with probability at least \(1 - \delta\) every ERM rule has \(L_{\mathcal D}(h) < \varepsilon\). Hence

\[ m_{\mathcal H}(\varepsilon, \delta) \le \frac{8}{\varepsilon}\left( 2d \log\left(\frac{16e}{\varepsilon}\right) + \log\left(\frac{2}{\delta}\right) \right) \]
Tip: With clean labels, this many examples are enough for ERM.

*Proof.* With probability at least \(1 - \delta\), \(S\) is an \(\varepsilon\)-net for \(\mathcal H_c\). Then any \(h\) with \(\mathcal D(h \,\triangle\, c) \ge \varepsilon\) has a training message in \(h \,\triangle\, c\), so \(L_S(h) > 0\). But \(c\) has \(L_S(c) = 0\), so ERM’s rule has empirical risk 0 and is not such an \(h\). \(\blacksquare\)

For \(\varepsilon \le 1/2\) the constant \(\log(16e)\) is absorbed by \(\log(1/\varepsilon)\), and the shape is \((d\log(1/\varepsilon) + \log(1/\delta))/\varepsilon\), lesson 6a’s clean ceiling.
:::

::: fold Watch a random net form
```python
import random

def is_eps_net(points, eps):
    xs = [0.0] + sorted(points) + [1.0]
    return max(b - a for a, b in zip(xs, xs[1:])) < eps
rng, eps, trials = random.Random(3), 0.1, 10_000
for m in (20, 50, 100):
    hits = sum(is_eps_net([rng.random() for _ in range(m)], eps)
               for _ in range(trials))
    print(m, round(hits / trials, 3))
```

It prints `20 0.007`, `50 0.755` and `100 0.997`: with 100 uniform scores, no gap of length 0.1 or more is left in 99.7% of the trials.
:::

## Noisy mail: coin flips and a cover

This is the longest climb. Here is the story with numbers. The folds have the exact chain.

No single mistake throws a rule out now. ERM is safe if **every** rule’s training score is within \(\varepsilon/2 = 0.05\) of its true score ([lesson 4](../../04-uniform-convergence/3-page/3-page.html)). The danger: among infinitely many intervals, one gets lucky.

**There aren’t really infinitely many.** On your messages, two intervals with the same mistakes are one and the same. 8 messages allow 37 lists of mistakes, not \(2^8 = 256\). 1,000 messages allow 500,501, about \(m^d\) ([lesson 6b](../../06b-growth-function/3-page/3-page.html)). *That buys few chances to get lucky.*

**Few chances can’t get very lucky.** [Lesson 26](../../26-rademacher-complexity/3-page/3-page.html) swaps the labels for coin flips, where any success is pure luck, and asks how well the best list follows them. Few lists follow coins badly, worse as \(m\) grows. *That buys a cap on luck.*

**Luck is all that separates the two scores.** So for all intervals at once, except 5% of the time, the gap is at most twice that luck (your sample can be lucky, and so can the fresh mail), plus a little for confidence: at most 0.44 at 1,000 labels, which is useless, 0.053 at 100,000, and 0.05 at 112,648. *That buys the number.*

One formula for every \(d\), \(\varepsilon\) and \(\delta\) means rounding generously, so the theorem asks for more.

**The ceiling with noisy labels.** Let \(\mathcal H\) have VC dimension \(d \ge 1\) and \(\varepsilon, \delta \in (0,1)\). Then ERM learns \(\mathcal H\) agnostically, and

::: formula
\[ \part{m}{m_{\mathcal H}(\varepsilon, \delta)} \le \frac{\part{rich}{256 \, d \log(256/\varepsilon^2)} + \part{conf}{64 \log(4/\delta)}}{\part{bot}{\varepsilon^2}} \]

```python
from math import log

d, eps, delta = 3, 0.2, 0.05
rich = <<rich|256 * d * log(256 / eps**2)>>
conf = <<conf|64 * log(4 / delta)>>
bot = <<bot|eps**2>>
print(<<m|round((rich + conf) / bot)>>)
```

```text
175281
```

- rich: The price of the class: \(d\), a logarithm, and a big constant.
  Here: \(768 \cdot 8.76 \approx 6{,}731\).
- conf: The price of confidence.
  Here: \(64 \cdot 4.38 \approx 280\).
- bot: Weighing costs one over \(\varepsilon\) squared.
  Here: 0.04.
- m: Labels that are proved to be enough for ERM.
  Here: 175,281.
- all: **With this many labels, ERM is within \(\varepsilon\) of the best rule, with probability at least \(1 - \delta\), whatever the mail’s distribution.**
  Here: enormous, and proved.
:::

One confession for the auditor. Lesson 6a promises \(d + \log(1/\delta)\) on top, and ours has an extra \(\log(1/\varepsilon)\) beside the \(d\). It comes from measuring all the lists at one scale: that costs \(\log m\), and solving for \(m\) turns \(\log m\) into \(\log(1/\varepsilon)\). Removing it takes lesson 27’s chaining, plus a bound on covering numbers of VC classes that this course doesn’t prove.

::: fold Lesson 26’s three tools, restated
Fix \(S\). The **loss vector** of \(h\) lists its loss on each example: 1 for a mistake, 0 otherwise. Collect them in \(A \subseteq \mathbb R^m\). The **random signs** \(\sigma_i\) are independent, \(+1\) or \(-1\) with chance one half. The **Rademacher complexity** of \(A\) is

::: formula
\[ \part{r}{R(A)} = \part{avg}{\frac{1}{m} \, \mathbb E_{\sigma}} \left[ \part{sup}{\sup_{a \in A}} \part{fit}{\sum_{i=1}^{m} \sigma_i a_i} \right] \]

```python
from itertools import product

A, m = [(0,), (1,)], 1          # two lists, one message
signs = list(product([-1, 1], repeat=m))
fit = lambda s, a: <<fit|sum(x * y for x, y in zip(s, a))>>
best = [<<sup|max(fit(s, a) for a in A)>> for s in signs]
<<r|R>> = <<avg|sum(best) / len(signs) / m>>
print(R)
```

```text
0.5
```

- fit: Add up the list’s entries, each with a coin’s sign.
  Here: \(\sigma_1 a_1\).
- sup: Take the list that follows the coins best.
  Here: 1 when the sign is \(+1\), and 0 when it is \(-1\).
- avg: Average over all sign vectors, per message.
  Here: \((1 + 0)/2\).
- r: How well the class can fit pure noise on these messages.
  Here: \(\frac12\).
:::

**Lesson 26’s Rademacher generalization bound.** If \(|\ell(h, z)| \le c\) for every \(h\) and \(z\), then with probability at least \(1 - \delta\) over \(S\), every \(h \in \mathcal H\) satisfies

::: formula
\[ \part{gap}{L_{\mathcal D}(h) - L_S(h)} \le \part{fit}{2 \, \mathbb E_{S' \sim \mathcal D^m} \left[ R(\ell \circ \mathcal H \circ S') \right]} + \part{conf}{c \sqrt{\frac{2 \log(2/\delta)}{m}}} \]

```python
from math import log, sqrt

c, m, delta, R_avg = 1, 10_000, 0.05, 0.045
fit = <<fit|2 * R_avg>>
conf = <<conf|c * sqrt(2 * log(2 / delta) / m)>>
print(<<gap|round(fit + conf, 4)>>)
```

```text
0.1172
```

- gap: How much rule \(h\) flatters itself on \(S\).
  Here: the thing to bound.
- fit: Twice the complexity of the loss vectors \(\ell \circ \mathcal H \circ S'\), averaged over other sequences \(S'\). The 2 is lesson 26’s ghost sample: the gap compares two batches, and either can be lucky.
  Here: say the complexity is 0.045.
- conf: The price of having one sequence, from McDiarmid’s inequality.
  Here: 0.0272.
- all: **No rule looks better on \(S\) than it is by more than this.**
  Here: 0.1172.
:::

The confidence term comes from **McDiarmid’s inequality**: a function of \(m\) independent examples that no single one can move by more than \(c'\) stays within \(c'\sqrt{m \log(2/\delta)/2}\) of its average, except with probability \(\delta\). Here \(c' = 2c/m\):

```python
from math import log, sqrt

m, delta, c = 10_000, 0.05, 1
step = 2 * c / m
radius = step * sqrt(m * log(2 / delta) / 2)
term = c * sqrt(2 * log(2 / delta) / m)
print(round(radius, 4), round(term, 4))
```

It prints `0.0272 0.0272`.

**Massart’s lemma**, in lesson 27’s form: for a finite set \(A\) of \(N\) vectors,

::: formula
\[ R(A) \le \part{long}{\max_{a \in A} \|a\|} \, \frac{\part{log}{\sqrt{2 \log N}}}{\part{m}{m}} \]

```python
from math import log, sqrt

A = [(0, 0), (1, 0), (0, 1), (1, 1)]
m, N = 2, len(A)
long = <<long|max(sqrt(sum(x * x for x in a)) for a in A)>>
grow = <<log|sqrt(2 * log(N))>>
print(round(long * grow / <<m|m>>, 4))
```

```text
1.1774
```

- long: The length of the longest vector.
  Here: \(\sqrt 2\).
- log: The number of vectors only enters through a logarithm. A million of them cost about 5.3.
  Here: \(\sqrt{2 \log 4} \approx 1.67\).
- m: Per message.
  Here: 2.
- all: **A small set can’t follow coins well.**
  Here: at most 1.18. The truth is 0.5.
:::
:::

::: fold Steps 1 to 3: count the lists, flip the coins, bound both sides
**Step 1: as many mistake lists as labellings.** For a fixed \(S\), let

\[ A = \left\{ \left( \mathbb 1[h(x_1) \neq y_1], \dots, \mathbb 1[h(x_m) \neq y_m] \right) : h \in \mathcal H \right\} \]
Tip: All the different mistake lists the class can produce on this training sequence.

Going from the labels \(h(x_i)\) to the mistakes flips coordinate \(i\) exactly when \(y_i = 1\), and flipping twice undoes it. So it is a bijection, and \(|A|\) is the number of labellings of \(x_1, \dots, x_m\), at most the growth function \(\tau_{\mathcal H}(m)\). By Sauer’s lemma, for \(m \ge d\),

\[ |A| \le \tau_{\mathcal H}(m) \le \left( \frac{em}{d} \right)^d \]
Tip: There are polynomially many mistake lists, not 2 to the m.

On eight messages with junk at positions 2, 3 and 5:

```python
from math import e

m, d = 8, 2
y = (0, 0, 1, 1, 0, 1, 0, 0)
cuts = [c - 0.5 for c in range(m + 1)]
H_C = {tuple(int(a < x < b) for x in range(m))
       for a in cuts for b in cuts if a <= b}
A = {tuple(int(h_i != y_i) for h_i, y_i in zip(h, y))
     for h in H_C}
print(len(H_C), len(A), round((e * m / d) ** d, 1))
```

It prints `37 37 118.2`: 37 labellings, 37 mistake lists (against \(2^8 = 256\)), and Sauer’s bound above both.

**Step 2: Massart.** Entries are 0 or 1, so \(\|a\| \le \sqrt m\), and

\[ R(A) \le \sqrt m \cdot \frac{\sqrt{2 \log |A|}}{m} = \sqrt{\frac{2 \log |A|}{m}} \le \sqrt{\frac{2 d \log(em/d)}{m}} \]
Tip: The class follows coins at most like the square root of 2d log(em/d) over m, on every sequence, so also on average.

By brute force on ten messages, all 1,024 sign vectors:

```python
from itertools import product
from math import e, log, sqrt

m, d = 10, 2
y = (0, 0, 1, 1, 0, 1, 0, 0, 1, 0)
cuts = [c - 0.5 for c in range(m + 1)]
H_C = {tuple(int(a < x < b) for x in range(m))
       for a in cuts for b in cuts if a <= b}
A = {tuple(int(h != t) for h, t in zip(h_c, y)) for h_c in H_C}
signs = list(product([-1, 1], repeat=m))
R = sum(max(sum(s * a for s, a in zip(sig, v)) for v in A)
        for sig in signs) / len(signs) / m
massart = sqrt(2 * log(len(A)) / m)
sauer = sqrt(2 * d * log(e * m / d) / m)
print(len(A), round(R, 3), round(massart, 3), round(sauer, 3))
```

It prints `56 0.308 0.897 1.022`: exact complexity, Massart with the \(\sqrt m\) length, and Sauer’s count. Each step loosens the bound, which is the price of a proof for every class and every sequence.

**Step 3: both sides.** Use the generalization bound with \(c = 1\) and confidence \(\delta/2\):

\[ L_{\mathcal D}(h) - L_S(h) \le \sqrt{\frac{8 d \log(em/d)}{m}} + \sqrt{\frac{2 \log(4/\delta)}{m}} \]
Tip: Twice the bound of Step 2, plus the confidence term at half of delta.

That says no rule looks much better than it is. For “none looks much worse”, use the loss \(-\ell\). It is still at most 1 in size, its risks are \(-L_{\mathcal D}(h)\) and \(-L_S(h)\), and its loss vectors are \(-A\), with \(R(-A) = R(A)\) because \(\sigma\) and \(-\sigma\) are equally likely. By the union bound, both sides hold together with probability at least \(1 - \delta\):

\[ |L_{\mathcal D}(h) - L_S(h)| \le \sqrt{\frac{8 d \log(em/d)}{m}} + \sqrt{\frac{2 \log(4/\delta)}{m}} \le 2 \sqrt{\frac{8 d \log(em/d) + 2 \log(4/\delta)}{m}} \]
Tip: The gap between training score and true score, in either direction, for every rule at once.
Formal: Uses \(\sqrt a + \sqrt b \le 2\sqrt{a + b}\), true because each root is at most \(\sqrt{a + b}\).

```python
from math import e, log, sqrt

d, delta = 2, 0.05
def gap_bound(m):
    inside = 8 * d * log(e * m / d) + 2 * log(4 / delta)
    return 2 * sqrt(inside / m)
for m in (1_000, 10_000, 119_191, 547_743):
    print(m, round(gap_bound(m), 4))
```

It prints

```
1000 0.7048
10000 0.2538
119191 0.0821
547743 0.0405
```

At a thousand labels the bound is useless. It drops below 0.1 only near 78,000 labels.
:::

::: fold Step 4: solving for m with a straight line
[[diagram:ceiling-chain]]

We want the gap bound at most \(\varepsilon\), that is,

\[ \frac{m \varepsilon^2}{4} \ge 8 d \log\left(\frac{em}{d}\right) + 2 \log\left(\frac{4}{\delta}\right) \]
Tip: The same bound squared and rearranged. The trouble is that m sits on both sides, once inside a logarithm.

**The tangent-line lemma.** For all \(x > 0\) and \(t > 0\), \(\log x \le \log t + x/t - 1\). The log curve never rises above any of its tangent lines, and a straight line in \(m\) is easy to solve.

At \(x = 20\), \(\log 20 \approx 3.00\), while the line that touches the curve at 7 is already up at \(\log 7 + 20/7 - 1 \approx 3.80\).

*Proof.* Let \(g(x) = \log t + x/t - 1 - \log x\). Its derivative \(1/t - 1/x\) is negative for \(x < t\) and positive for \(x > t\), so \(g\) is smallest at \(x = t\), where \(g(t) = 0\). \(\blacksquare\)

Apply it with \(x = em/d\) and \(t = 64e/\varepsilon^2\), and multiply by \(8d\). Since \(\log e = 1\),

\[ 8d \log\left(\frac{em}{d}\right) \le 8d \log\left(\frac{64}{\varepsilon^2}\right) + \frac{m \varepsilon^2}{8} \]
Tip: The logarithm with m inside is traded for one without m, plus half of the left side we have to spend.

So it is enough that \(m\varepsilon^2/8 \ge 8d \log(64/\varepsilon^2) + 2\log(4/\delta)\). Multiply by \(8/\varepsilon^2\):

**The ceiling for uniform convergence.** For \(\mathcal H\) of VC dimension \(d \ge 1\), every \(\mathcal D\), every \(\varepsilon, \delta \in (0,1)\), a sequence \(S \sim \mathcal D^m\) is \(\varepsilon\)-representative with probability at least \(1 - \delta\) once

\[ m \ge \frac{64 \, d \log(64/\varepsilon^2) + 16 \log(4/\delta)}{\varepsilon^2} \]
Tip: With this many labels, every rule’s training score is within epsilon of its true score, except with probability delta.
Formal: Such an \(m\) is far above \(d\), so Sauer’s form applies.

ERM needs representativeness at level \(\varepsilon/2\) (lesson 4): \(L_{\mathcal D}(h_S) \le L_S(h_S) + \varepsilon/2 \le L_S(h^\star) + \varepsilon/2 \le L_{\mathcal D}(h^\star) + \varepsilon\), for ERM’s rule \(h_S\) and the best rule \(h^\star\). Putting \(\varepsilon/2\) for \(\varepsilon\) gives the ceiling with noisy labels. \(\blacksquare\)

```python
from math import log

def tangent(x, t):
    return log(t) + x / t - 1
xs = [k / 10 for k in range(1, 10_001)]
print(all(log(x) <= tangent(x, 7.0) + 1e-12 for x in xs))

def m_uc(eps, delta, d):
    return (64 * d * log(64 / eps**2)
            + 16 * log(4 / delta)) / eps**2
def m_agnostic(eps, delta, d):
    return m_uc(eps / 2, delta, d)
print(round(m_uc(0.1, 0.05, 2)), round(m_agnostic(0.1, 0.05, 2)))
```

It prints `True`, then two numbers: the labels for uniform convergence at \(\varepsilon = 0.1\), and for ERM at \(\varepsilon = 0.1\), which is uniform convergence at 0.05. They are the auditor’s case, so run it after you’ve filed, if you like surprises.
:::

## Where the floor meets the ceiling

With noisy mail and small \(\varepsilon\) and \(\delta\) (\(\varepsilon\) at most 0.088, \(\delta\) at most \(1/8\)), no learner manages below about \(d/\varepsilon^2\), and ERM manages above that times a logarithm. **Same \(d\), same \(\varepsilon^2\): that is why the VC dimension decides everything.** The numbers are far apart, the shape is settled. (The \(d\) in that floor doesn’t reach the auditor’s \(\varepsilon = 0.1\). There the one-message floor still holds.)

[[diagram:meet]]

## Fix the bug: sign the certificate

Colleagues have piled claims on the auditor’s desk. **Sign** what a theorem on this page covers, **reject** what an argument here shows nobody can do, and otherwise admit you **can’t tell**. Signing promises something about ERM’s filter.

[[lab-act2]]

## What you’ve got

::: recap
- **One coin, two worlds.** Every rule pays at least half the overlap in one of them, so telling the leans apart takes about \(1/\varepsilon^2\) labels.
- **\(d\) coins** in \(d\) shattered messages make that \(d/\varepsilon^2\).
- **Clean mail:** hit every big mistake region, about \(d/\varepsilon\) times a logarithm.
- **Noisy mail:** few behaviours, little luck, about \(d/\varepsilon^2\) times a logarithm.
:::

[[diagram:ceiling-floor]]

Two honest footnotes: the noisy ceiling has an extra \(\log(1/\varepsilon)\), and for clean mail only the confidence part of lesson 6a’s floor is proved here (problem 1). And one piece of luck: your 76 clean labels were already covered, by lesson 6a’s direct proof for the tightest interval (74 labels, when no single score has positive chance).

The certificate is barely filed when the product team walks in: the filter will sort each message into one of **300 folders**. VC dimension only counts labellings with 0 and 1. What replaces shattering? And which of those problems can be learned at all?

## Still not tired?

### What people get wrong

**“The ceiling is the number of labels you need.”** It’s the number this proof can vouch for. In the two-world game, an error rate of 5% really takes about 269 labels, while the noisy ceiling for intervals at \(\varepsilon = 0.1\) is far above a hundred thousand.

**“The floor only applies to bad learners.”** It applies to every learner, because the world is picked after the learner is fixed. Even the majority vote, the best there is on those worlds, misses more than \(\delta\) of the time below the floor.

**“Clean labels just make the same bound smaller.”** They change the rate. With noise you weigh every rule to within \(\varepsilon\), which costs \(1/\varepsilon^2\). Without it you only hit every big mistake region once, which costs \(1/\varepsilon\).

::: fold The re-audit in one program (it gives the lab away)
```python
from math import ceil, e, log

d, eps, delta = 2, 0.1, 0.05
floor = log(1 / (4 * delta)) / (2 * eps**2)
agnostic = (256 * d * log(256 / eps**2)
            + 64 * log(4 / delta)) / eps**2
realizable = 8 / eps * (2 * d * log(16 * e / eps)
                        + log(2 / delta))
print(ceil(floor), ceil(agnostic), ceil(realizable))
```

It prints `81 547743 2240`: the confidence floor, the noisy ceiling and the clean ceiling for the auditor’s case. So 500 noisy labels are above the floor but proved by nothing. Your 76 clean labels are safe after all, though not by today’s theorem: lesson 6a proved that the tightest interval needs only 74 (when no single score has positive chance).
:::

### The majority vote, as code

::: fold Pseudocode, cost, and build it yourself
```
MajorityVote(S, d):
  votes ← array of d zeros
  for each example (i, y) in S:
    votes[i] ← votes[i] + (1 if y = 1 else −1)
  for i = 1..d:
    if votes[i] > 0: guess[i] ← 1
    else if votes[i] < 0: guess[i] ← 0
    else: guess[i] ← a fair coin flip
  return guess

EstimationError(guess, b, ρ):
  wrong ← number of i with guess[i] ≠ b[i]
  return ρ · wrong / d
```

An example is \((i, y)\): which shattered message, and its label. **MajorityVote** keeps one counter per message, in \(O(m + d)\) time and \(O(d)\) space. **EstimationError** is \(O(d)\). The exact error rate of the vote on one message with \(n\) labels sums over the \(n + 1\) possible counts of wrong labels.

**Build it yourself.** Using only the standard library:

```python
import random
from math import comb, sqrt

S = [(0, 1), (2, 0), (0, 1), (1, 1), (2, 0),
     (0, 0), (1, 0), (2, 1), (1, 1)]
d, rho = 3, 0.2

def majority_vote(S, d, rng): ...
def estimation_error(guess, b, rho): ...
def exact_point_error(n, rho): ...
def coin_floor(n, rho): ...

if __name__ == "__main__":
    assert majority_vote(S, d, random.Random(0)) == [1, 1, 0]
    err = estimation_error([1, 1, 0], (1, 0, 1), rho)
    assert abs(err - rho * 2 / 3) < 1e-12
    assert exact_point_error(0, rho) == 0.5
    assert round(exact_point_error(3, rho), 4) == 0.352
    assert all(exact_point_error(n, r) >= coin_floor(n, r) - 1e-12
               for n in range(60) for r in (0.1, 0.3, 0.7))
```

1. Implement `majority_vote` (ties broken with `rng`), `estimation_error` (the risk identity), `exact_point_error(n, rho)` (the vote’s chance of getting one message wrong from \(n\) labels, a tie counting one half), and `coin_floor(n, rho)`, the lemma’s \(\frac12(1 - \sqrt{1 - (1 - \rho^2)^n})\).
2. Run the asserts. The last one checks the overlap lemma in 180 cases.
3. Reproduce the ten-coin table with your functions.
4. With \(\rho = 0.1\) on one message, find the smallest \(n\) for which the vote’s error rate is at most 0.05, and compare it with the floor of 80.47.
:::

::: fold Check your answer to task 4
\(n = 269\). The floor, 80.47, gives away a good factor in the lemma and in the exponential step.
:::

### Concept check

Write your answers down, with your reasons.

1. The confidence floor asks for \(\varepsilon < 1/\sqrt2\) and \(\delta < 1/4\), and its proof uses a gap \(\varepsilon'\) slightly larger than \(\varepsilon\). Which step breaks without each?

::: fold Check your answer to question 1
\(\varepsilon'^2 \le \frac12\) is needed for \(\log(1 - x) \ge -2x\), the step to the exponential (the overlap lemma itself still holds). With \(\delta \ge 1/4\), \(\log(1/(4\delta))\) is zero or negative, so the condition on \(m\) is empty. The larger gap is needed because a miss means error strictly above \(\varepsilon\), and a gap of exactly \(\varepsilon\) is not a miss.
:::

2. In the \(d\)-coin proof, why are the other messages’ labels useless for guessing \(b_i\)? Would the argument survive if the opponent always chose \(b = (1, 1, \dots, 1)\)?

::: fold Check your answer to question 2
Under a uniform \(b\) the directions are independent fair coins, and labels at \(c_k\) depend only on \(b_k\). So the other labels don’t change what you believe about \(b_i\). If \(b\) were always all ones, a learner could hard-code it and pay nothing: the floor is about the worst world, and the random \(b\) is how we find that one exists.
:::

3. For \(d = 2\), \(\varepsilon = 0.05\), \(\delta = 0.01\), compute the two noisy floors (confidence and dimension) and both ceilings (noisy and clean).

::: fold Check your answer to question 3
Confidence floor \(\log 25/(2 \cdot 0.0025) \approx 643.8\). Dimension floor \(2/(512 \cdot 0.0025) \approx 1.6\) (it applies here). Noisy ceiling about 2,516,086. Clean ceiling about 5,180. The confidence floor is the larger floor, and the noisy ceiling is about 486 times the clean one.
:::

### Problems

1. **A floor for clean labels.** Suppose \(\mathcal H\) has two rules that agree on a message \(x_0\) and disagree on \(x_1\). Put probability \(1 - 2\varepsilon\) on \(x_0\) and \(2\varepsilon\) on \(x_1\), and let either rule be the truth. Show that for \(\varepsilon \le 1/4\) and \(\delta < 1/2\), every learner needs \(m \ge \log(1/(2\delta))/(4\varepsilon)\) clean labels. Why \(1/\varepsilon\) and not \(1/\varepsilon^2\)?

::: fold Hint for problem 1
When no training message is \(x_1\), what does the learner know about the label of \(x_1\)?
:::

::: fold Solution to problem 1
With the truth picked by a fair coin, a learner that never saw \(x_1\) is wrong there with chance \(\frac12\), and then its true risk is \(2\varepsilon > \varepsilon\). It never sees \(x_1\) with chance \((1 - 2\varepsilon)^m\). So for one of the two truths it misses with probability at least \(\frac12(1 - 2\varepsilon)^m \ge \frac12 e^{-4\varepsilon m}\), which exceeds \(\delta\) when \(m < \log(1/(2\delta))/(4\varepsilon)\). The learner only has to *see* \(x_1\) once. There is no noise to average out.
:::

2. **A cheaper noisy ceiling.** Step 3 used \(\sqrt a + \sqrt b \le 2\sqrt{a + b}\). Prove the sharper \(\sqrt a + \sqrt b \le \sqrt{2(a + b)}\), redo Step 4, and recompute the noisy line. How many labels does the auditor save?

::: fold Hint for problem 2
Square both sides. Then apply the tangent-line lemma at \(t = 32e/\varepsilon^2\).
:::

::: fold Solution to problem 2
Squared, the inequality is \((\sqrt a - \sqrt b)^2 \ge 0\). The requirement becomes \(m\varepsilon^2/2 \ge 8d\log(em/d) + 2\log(4/\delta)\), and the lemma gives uniform convergence for \(m \ge (32d\log(32/\varepsilon^2) + 8\log(4/\delta))/\varepsilon^2\). ERM needs it at 0.05: with \(d = 2\), \(\delta = 0.05\) that is 256,127 labels, saving 291,616.
:::

3. **(Harder.) The floor is nearly tight for its own worlds.** In the \(d\)-coin worlds, use Hoeffding’s inequality on each message to show that, whatever the lean \(\rho\), order \(d/\varepsilon^2\) labels bring the majority vote’s expected estimation error to at most \(\varepsilon\).

::: fold Hint for problem 3
With \(n\) labels, the vote is wrong with probability at most \(e^{-n\rho^2/2}\). Now average that over \(n_i\), a sum of \(m\) coins with chance \(1/d\).
:::

::: fold Solution to problem 3
For \(\lambda \le 1\), \(\mathbb E[e^{-\lambda n_i}] = (1 - (1 - e^{-\lambda})/d)^m \le e^{-m\lambda/(2d)}\). With \(\lambda = \rho^2/2\), the expected estimation error is at most \(\rho \, e^{-m\rho^2/(4d)}\). The worst \(\rho\) is \(\sqrt{2d/m}\), giving \(\sqrt{2d/m} \, e^{-1/2}\), which is at most \(\varepsilon\) once \(m \ge 2d/(e\varepsilon^2)\).
:::
