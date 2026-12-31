# PAC-Bayes

## Trust, then verify

“Certify *that*,” says your team, and they’re pleased with themselves.

The filter gives every message a **junk score** between 0 and 1: the higher, the junkier it looks. Its last step picks a **threshold** \(t\) and says junk when the score reaches it. Thresholds are written with nine decimals, so there are a billion to choose from.

The team had favorites long before this week’s mail. Last year’s threshold was 0.60, and in all the years of records the right one has never drifted more than 0.05 in a year. So they wrote down, before a single new label, that 99% of their trust sits evenly on 0.55 to 0.65, and the last 1% evenly over the whole dial.

[[diagram:dial]]

Then 650 labelled messages arrived. The team looked, and now they don’t want to pick one threshold. For every message they draw one at random from the window 0.60 to 0.64, and let it decide. They call this **the committee**. A spammer who probes it learns nothing sharp, and each answer still comes from one readable rule.

The reviewer from [lesson 7a](../../07a-nonuniform-learnability/3-page/3-page.html) offers the same deal as ever. The filter ships only with a **certificate**: a ceiling on the **true risk**, the chance that the next message is mislabelled, that holds except on an unlucky draw of labels, at most 5 draws in 100. The ceiling must be 0.13 or less.

The two certificates closest to hand say no. Counting the class charges for all billion thresholds, and reaches 0.166. [Lesson 7b](../../07b-description-length/3-page/3-page.html)’s certificate does read the trust, but one threshold at a time, and each one holds less than a hundred-millionth of it: 0.147 at best.

::: fold The arithmetic behind those two numbers
[Lesson 4](../../04-uniform-convergence/3-page/3-page.html)’s certificate for a finite class adds the same margin to every hypothesis, \(\sqrt{\log(2|\mathcal H|/\delta)/(2m)}\). Here \(|\mathcal H|\) is a billion, \(m = 650\) labelled examples, \(\delta = 0.05\), and \(\log\) is the natural logarithm. The margin is the same for every threshold, so it also covers any average of them, the committee included. But it ignores the team’s trust completely.

Lesson 7b’s gives a hypothesis \(h\) with trust \(w(h)\) the margin \(\sqrt{(\log(1/w(h)) + \log(2/\delta))/(2m)}\), small when the trust is large. It certifies one hypothesis at a time, and each threshold in the band gets only \(0.99/10^8 + 0.01/10^9 \approx 9.9 \times 10^{-9}\).

On this week’s labels the committee errs on 2.94% of the examples, and the single best threshold on 1.69%.

```python
from math import log, sqrt
m, delta, N = 650, 0.05, 10**9
uc = sqrt(log(2 * N / delta) / (2 * m))
w = 0.99 / 10**8 + 0.01 / N
occam = sqrt((log(1 / w) + log(2 / delta)) / (2 * m))
print(round(uc, 3), round(0.0294 + uc, 3))
print(round(log(1 / w), 1), round(occam, 3))
print(round(0.0169 + occam, 3), round(0.0294 + occam, 3))
```

It prints `0.137 0.166`, then `18.4 0.13`, then `0.147 0.16`. Lesson 4’s margin is 0.137, so the committee gets a certificate of 0.166. A single threshold’s trust costs \(\log(1/w) = 18.4\) in lesson 7b’s formula, its margin is 0.130, and the best single threshold gets 0.147; averaging lesson 7b’s certificates over the committee gives 0.160. Every number is above 0.13.
:::

The last puzzle of the course: **How can trust you wrote down before the mail turn into a promise for a mix you chose after it?** Try the move yourself.

## Ten chips before the mail

Shrink the billion to five round thresholds: 0.50, 0.55, 0.60, 0.65 and 0.70. Your trust is **ten chips**: place them with no mail in sight, then move them once it arrives.

Moving isn’t free. Each chip looks at the pile it now sits on and asks how many times that pile grew. From 2 chips to 6 is 3 times, so each of those 6 chips pays \(\log 3 = 1.10\), the natural logarithm. A chip on a pile that shrank gets a little back. **The price of your move is the average over your ten chips.**

And how often is a spread of chips wrong? Each message picks one chip at random and asks its filter. So the mix’s share of mistakes is the average of the filters’ shares, chip by chip.

[[lab-chips]]

Three things fell out of your own hands. A mix that draws one filter per message is just an average, so it never makes fewer mistakes than its best filter. (A vote, as in boosting, is another animal, and this lesson’s promise isn’t about it.) Keeping several filters in play can be much cheaper than throwing everything onto one. And a filter that started with no chips can’t be bought at any price.

## The same game, with names

::: guess
Two people want a cheaper price. The first sees the mail, then moves her chips. The second sees the mail, then “corrects” where his chips were before it arrived. Whose certificate can still be trusted?

- Both, the price is computed the same way: The arithmetic is the same. What it means isn’t: his starting piles now know the answers.
+ Only the first one’s: Yes. Moving after you’ve looked is allowed, and you pay for it. The starting piles have to be innocent of the mail.
- Neither, both peeked: Peeking and then moving is exactly what learning is. Only one of them hid the move.

---

You’ve met this twice. In [lesson 1](../../01-learning-needs-a-bias/3-page/3-page.html), a class picked after seeing the labels could always be made to fit them. In [lesson 7a](../../07a-nonuniform-learnability/3-page/3-page.html), weights written before the labels were a commitment, weights tuned to them a wish. The theorem will lean on this at one precise move.
:::

Your starting chips are a **prior** \(P\): a probability distribution over the class \(\mathcal H\), a number \(P(h) \ge 0\) for each hypothesis, adding up to 1, **fixed before the labelled messages are drawn**. The number \(P(h)\) is the **prior score** of \(h\). Lesson 7b’s weights are almost priors already: they add to at most 1, and dividing each by their total only makes it larger.

Your chips after the mail are a **posterior** \(Q\): any distribution over \(\mathcal H\), chosen however you like, after looking or not. The name comes from Bayesian statistics, but no Bayes rule is used here.

::: /guess

The filter that draws a fresh \(h\) from \(Q\) for each message and answers \(h(x)\) is the **Gibbs predictor** of \(Q\). The team’s committee is one. So is the **small committee**: the team’s chips, 1, 2, 4, 2, 1, moved to 6 on 0.60 and 4 on 0.65.

Its risk is the average you met with the chips. Here \(L_S(h)\) is the **empirical risk** of \(h\), the share of the \(m\) labelled messages \(S\) it gets wrong, and \(L_{\mathcal D}(h)\) its true risk on mail from the distribution \(\mathcal D\).

\[ \begin{aligned} L_S(Q) &= \mathbb E_{h \sim Q}\big[L_S(h)\big], \\ L_{\mathcal D}(Q) &= \mathbb E_{h \sim Q}\big[L_{\mathcal D}(h)\big]. \end{aligned} \]
Tip: A randomized filter’s risk, on the labels or on fresh mail, is the average of its members’ risks, each weighted by its chance of being drawn.
Formal: \(\mathbb E_{h \sim Q}\) is the average over a hypothesis \(h\) drawn from \(Q\).

::: fold Where the averages come from, checked by rolling the die
To score any prediction, take the **loss** of [lesson 3](../../03-a-formal-learning-model/3-page/3-page.html): \(\ell(h, z)\), a number in \([0, 1]\) that says how badly \(h\) did on the example \(z = (x, y)\), a message and its label. Here it’s the 0-1 loss, 1 for a mistake. The loss of \(Q\) on \(z\) averages it over the draw:

\[ \ell(Q, z) = \mathbb E_{h \sim Q}\big[\ell(h, z)\big] = \sum_{h \in \mathcal H} Q(h)\, \ell(h, z). \]
Tip: The chance that the hypothesis the filter happens to draw gets this example wrong.

Say threshold \(h_t\) answers junk (1) when the score \(s\) is at least \(t\): \(h_t(s) = \mathbb 1[s \ge t]\), where \(\mathbb 1[\cdot]\) is 1 when the statement inside is true and 0 when it isn’t. A message scored 0.63 and labelled keep is judged wrongly by \(h_{0.60}\) and rightly by \(h_{0.65}\), so for the small committee \(\ell(Q, z) = 0.6 \times 1 + 0.4 \times 0 = 0.6\).

Average \(\ell(Q, z)\) over a fresh example and you get \(L_{\mathcal D}(Q)\); average it over \(S = (z_1, \dots, z_m)\) and you get \(L_S(Q)\). The two averages can be taken in either order (all terms are nonnegative, and \(Q\) doesn’t depend on the fresh example), and that gives the line above.

We can check it in a world where we know the truth. Scores are spread evenly over \([0, 1]\). A message is junk exactly when its score is at least 0.62, except that 2% of labels are flipped. The learner knows none of this. A threshold \(t\) disagrees with the true cut on a stretch of length \(|t - 0.62|\), where it is wrong with chance 0.98, and elsewhere it is wrong with chance 0.02:

\[ L_{\mathcal D}(h_t) = 0.02 + 0.96\,|t - 0.62|. \]
Tip: Every threshold pays the 2% of flipped labels, plus 96 points of error per unit of distance from the true cut.

| threshold \(t\) | 0.50 | 0.55 | 0.60 | 0.65 | 0.70 |
|---|---|---|---|---|---|
| true risk \(L_{\mathcal D}(h_t)\) | 0.1352 | 0.0872 | 0.0392 | 0.0488 | 0.0968 |
| team’s chips | 1 | 2 | 4 | 2 | 1 |
| empirical risk \(L_S(h_t)\), this week | 0.1446 | 0.0846 | 0.0415 | 0.0431 | 0.0985 |

So the small committee’s true risk is \(0.6 \times 0.0392 + 0.4 \times 0.0488 = 0.0430\), and its empirical risk \(0.6 \times 0.0415 + 0.4 \times 0.0431 = 0.0422\). The first program runs the die-rolling filter on 200,000 fresh messages.

```python
import random
rng = random.Random(1)
rules = [0.50, 0.55, 0.60, 0.65, 0.70]
Q = [0, 0, 0.6, 0.4, 0]
L_D = [0.02 + 0.96 * abs(t - 0.62) for t in rules]
mistakes, n = 0, 200_000
for _ in range(n):
    s = rng.random()
    y = int(s >= 0.62) ^ (rng.random() < 0.02)
    t = rng.choices(rules, Q)[0]
    mistakes += int(s >= t) != y
L_D_Q = sum(q * l for q, l in zip(Q, L_D))
print(round(mistakes / n, 4), round(L_D_Q, 4))
```

It prints `0.0426 0.043`: the filter that rolls a die per message makes mistakes at the rate the weighted average predicts, up to simulation noise. (The `^` flips the true cut’s label when the 2% coin comes up.) The second snippet draws this week’s 650 labels and computes the empirical risks of the table and of the committee.

```python
import random
rng = random.Random(2026)
S = []
for _ in range(650):
    s = rng.random()
    y = int(s >= 0.62) ^ (rng.random() < 0.02)
    S.append((s, y))
rules = [0.50, 0.55, 0.60, 0.65, 0.70]
Q = [0, 0, 0.6, 0.4, 0]
L_S = [sum((s >= t) != y for s, y in S) / len(S)
       for t in rules]
L_S_Q = sum(q * l for q, l in zip(Q, L_S))
print([round(l, 4) for l in L_S], round(L_S_Q, 4))
```

It prints `[0.1446, 0.0846, 0.0415, 0.0431, 0.0985] 0.0422`, the last row of the table and the small committee’s empirical risk.

[[diagram:gibbs]]

The committee’s true risk is above \(h_{0.60}\)’s 0.0392: an average is never below its smallest term. Mixing doesn’t lower the error. What it can lower is the price.
:::

Your average toll has a name too.

**Definition (relative entropy).** For distributions \(Q\) and \(P\) over a countable class \(\mathcal H\) (finite, or listable as \(h_1, h_2, \dots\)), the **relative entropy** of \(Q\) to \(P\) is

::: formula
\[ \part{all}{D(Q \| P)} = \part{sum}{\sum_{h \,:\, \part{support}{Q(h) > 0}}} \part{q}{Q(h)} \, \part{log}{\log \part{ratio}{\frac{Q(h)}{P(h)}}} \]

```python
from math import log
P = [0.1, 0.2, 0.4, 0.2, 0.1]
Q = [0, 0, 0.6, 0.4, 0]
D = <<sum|sum(
    <<q|q>> * <<log|log(<<ratio|q / p>>)>>
    for q, p in zip(Q, P)
    <<support|if q > 0>>)>>
print(round(D, 4))
```

```text
0.5205
```

- ratio: How many times the pile grew: your belief in \(h\) after, divided by before.
  Here: 0.6 over 0.4 is 1.5 for the threshold 0.60, and 0.4 over 0.2 is 2 for 0.65.
- log: The natural logarithm turns “times” into a toll. Growth gives a positive number, shrinking a negative one, no change zero.
  Here: \(\log 1.5 = 0.405\) and \(\log 2 = 0.693\).
- q: Weight each toll by the share of chips sitting on that pile.
  Here: \(0.6 \times 0.405\) and \(0.4 \times 0.693\).
- support: The colon reads “such that”: count only hypotheses the posterior uses.
  Here: the other three drop out.
- sum: Add them up: the average toll.
  Here: \(0.243 + 0.277\).
- all: The double bar separates the two distributions, and their order matters: you average under the first.
  Here: the small committee pays 0.5205.
:::

and \(D(Q \| P) = +\infty\) if some \(h\) has \(Q(h) > 0\) but \(P(h) = 0\): a threshold you gave no chips and now want, and no price pays for that.

In plain words, **the relative entropy is how far your belief moved from your trust.** You met it in [lesson 24a](../../24a-maximum-likelihood/3-page/3-page.html), written \(D_{\mathrm{RE}}\), as an extra surprise. It’s also called the Kullback–Leibler divergence.

::: fold The price is never negative, and you can estimate it by drawing
**It is at least 0, and 0 exactly when \(Q = P\).** Lesson 24a proved this for finite sets, and the proof carries over word for word to countable ones. Its engine is \(\log u \le u - 1\) for every \(u > 0\), with equality only at \(u = 1\): apply it to \(u = P(h)/Q(h)\) inside \(-D(Q\|P)\).

Being an average under \(Q\), the price can also be estimated like any average: draw many hypotheses from \(Q\), take \(\log(Q(h)/P(h))\) for each, and average.

```python
import random
from math import log
P = [0.1, 0.2, 0.4, 0.2, 0.1]
Q = [0, 0, 0.6, 0.4, 0]
D = sum(q * log(q / p) for q, p in zip(Q, P) if q > 0)
rng, n = random.Random(2), 100_000
draws = rng.choices(range(5), Q, k=n)
estimate = sum(log(Q[i] / P[i]) for i in draws) / n
print(round(D, 4), round(estimate, 4))
```

It prints `0.5205 0.5209`: the exact sum, and the average over 100,000 simulated draws from the committee.
:::

::: talk
**Prior:** I was written down before any mail. I know nothing about this week.

**Posterior:** And I’ve read all 650 labels. I can sit wherever I like.

**Prior:** You can. But every step away from me goes on the bill.

**Posterior:** So if I never move, I pay nothing.

**Prior:** Nothing for moving. You’re still stuck with my mistakes.
:::

## Why spreading is cheaper

Here’s the fact that makes the committee affordable. Suppose you keep only some of the hypotheses, a set \(A\), in the same proportions they had before, and drop the rest.

**Lemma (the restricted prior).** Let \(A \subseteq \mathcal H\) (read “\(A\) is a subset of \(\mathcal H\)”) have prior trust \(P(A) = \sum_{h \in A} P(h) > 0\), and let \(Q_A(h) = P(h)/P(A)\) on \(A\) and 0 outside. Then

\[ D(Q_A \| P) = \log \frac{1}{P(A)}. \]
Tip: Keep a set in its old proportions and the whole price is the log of one over the trust that set had.

*Proof.* Every \(h\) in \(A\) grew by the same factor, \(1/P(A)\). So every toll is \(\log(1/P(A))\), and the shares of chips add up to 1. \(\blacksquare\)

**Keep the old proportions, and you pay for how little of your old trust you’re still using.** Keep one hypothesis alone and the price is \(\log(1/P(h))\), which is exactly what lesson 7b charged it. Keep many, and their trust adds up first.

Now the billion. The team’s trust is flat inside the band, so “every threshold in the window equally often” is the prior restricted to the window. The window holds \(0.99 \times 0.04/0.1 + 0.01 \times 0.04 = 0.3964\) of the trust: price \(\log(1/0.3964) = 0.93\). One threshold in the band holds about a hundred-millionth: price 18.4.

[[diagram:relative-entropy]]

::: fold The lemma on the five round thresholds, in code
Keep \(\{h_{0.60}, h_{0.65}\}\), which had trust \(0.4 + 0.2 = 0.6\): the posterior is \((2/3, 1/3)\) on the two, and the price is \(\log(1/0.6) = 0.5108\). Keep \(h_{0.65}\) alone, with prior 0.2, and it is \(\log 5 = 1.6094\).

```python
from math import log
P = [0.1, 0.2, 0.4, 0.2, 0.1]
A = [2, 3]
P_A = sum(P[i] for i in A)
Q = [P[i] / P_A if i in A else 0 for i in range(5)]
D = sum(q * log(q / p) for q, p in zip(Q, P) if q > 0)
print([round(q, 4) for q in Q])
print(round(D, 4), round(log(1 / P_A), 4))
print(round(log(1 / P[3]), 4))
```

It prints `[0, 0, 0.6667, 0.3333, 0]`, then `0.5108 0.5108`, then `1.6094`.
:::

### Stretch the window

The window is your posterior, on all billion thresholds. Call your prediction first, then drag it around.

[[lab]]

On this week’s labels, the whole band has empirical risk 0.0471 and relative entropy 0.009. The window 0.04 wide has 0.0294 and 0.925, the window 0.01 wide has 0.0201 and 2.31, and a single threshold 0.0169 and 18.4. One number falls as you squeeze, the other rises. A certificate has to weigh both.

## The promise

Here it is. **Except on an unlucky draw of labels, a chance of at most \(\delta\), and for every posterior at once, true risk is at most empirical risk plus a margin that grows with the price.**

The program under the formula tries it first on the small committee, 6 chips on 0.60 and 4 on 0.65: wrong on 4.22% of the labels, price 0.5205. And we built this mail ourselves, scores spread evenly, junk from 0.62 up, 2% of labels flipped, so we can peek at true risks.

**Theorem (PAC-Bayes).** Let \(\mathcal D\) be any distribution over examples \(z\) from a set \(Z\), \(\mathcal H\) a countable hypothesis class, \(\ell: \mathcal H \times Z \to [0, 1]\) a loss (a hypothesis and an example go in, a number from 0 to 1 comes out), \(P\) a prior over \(\mathcal H\) fixed before the data, \(\delta \in (0, 1)\) and \(m \ge 2\). Then with probability at least \(1 - \delta\) over an i.i.d. training sequence \(S \sim \mathcal D^m\) (\(m\) independent draws from \(\mathcal D\)), every posterior \(Q\) over \(\mathcal H\), including any that depends on \(S\), satisfies

::: formula
\[ \part{true}{L_{\mathcal D}(Q)} \le \part{emp}{L_S(Q)} + \part{root}{\sqrt{\part{over}{\frac{\part{price}{D(Q \| P)} + \part{conf}{\log(m/\delta)}}{2(m - 1)}}}} \]

```python
from math import log, sqrt
m, delta = 650, 0.05
L_S_Q, D = 0.0422, 0.5205
total = <<price|D>> + <<conf|log(m / delta)>>
margin = <<root|sqrt(
    <<over|total / (2 * (m - 1))>>)>>
print(round(<<emp|L_S_Q>> + margin, 4))
```

```text
0.1299
```

- price: The price of your move, the number from the chips.
  Here: 0.5205 for the small committee.
- conf: A second price, for being sure. Ask for a smaller \(\delta\), the chance of an unlucky draw, and it grows.
  Here: \(\log(650/0.05) = 9.47\).
- over: Spread the total over the labels. More labels, less per label.
  Here: \(9.99 / 1298\).
- root: Take the square root: this is the margin. It shrinks roughly like one over the square root of \(m\).
  Here: 0.0877.
- emp: Add it to what you saw, the mix’s share of mistakes on the labels.
  Here: \(0.0422 + 0.0877\).
- true (no code): The sum is a ceiling on the mix’s true risk. The program can’t compute the left side: nobody outside our toy world knows \(\mathcal D\).
  Here: the small committee’s true risk is at most 0.1299, unless these 650 labels were an unlucky draw.
- all: Mistakes seen, plus a margin made of two prices, the move and the confidence.
  Here: just under the reviewer’s 0.13.
:::

Read “every posterior” twice: you may stare at the labels and pick your favorite.

Now the real committee. Its empirical risk is 0.0294 and its price 0.9253, so its certificate is **0.119**. The reviewer can sign. (In our toy world, where we can peek, its true risk is 0.0296.)

::: fold The committee’s certificate, computed
The snippet approximates the window’s empirical risk, an average over its thresholds, on a grid of 4,001 of them, and takes the price from the lemma. The average distance from a threshold in the window to 0.62 is 0.01, so the true risk is \(0.02 + 0.96 \times 0.01 = 0.0296\).

```python
import random
from math import log, sqrt
rng, S = random.Random(2026), []
for _ in range(650):
    s = rng.random()
    S.append((s, int(s >= 0.62) ^ (rng.random() < 0.02)))
def L_S(t):
    return sum((s >= t) != y for s, y in S) / len(S)
window = [0.60 + k / 100_000 for k in range(4001)]
L_S_Q = sum(map(L_S, window)) / len(window)
P_window = 0.99 * 0.04 / 0.1 + 0.01 * 0.04
D = log(1 / P_window)
gap = sqrt((D + log(650 / 0.05)) / (2 * 649))
print(round(L_S_Q, 4), round(D, 4), round(L_S_Q + gap, 4))
```

It prints `0.0294 0.9253 0.1189`.
:::

::: fold Watch the promise hold for 2,000 weeks
Each simulated week below draws 100 labels (a smaller budget, so margins are wider) and only then picks a posterior from the data: it tilts the prior towards thresholds with low empirical risk, \(Q(h) \propto P(h)e^{-50 L_S(h)}\), where \(\propto\) reads “proportional to” (rescale the weights to add up to 1). The week fails if the true risk exceeds the certificate.

```python
import random
from math import exp, log, sqrt
rules = [0.50, 0.55, 0.60, 0.65, 0.70]
P = [0.1, 0.2, 0.4, 0.2, 0.1]
L_D = [0.02 + 0.96 * abs(t - 0.62) for t in rules]
m, rng, worst, fails = 100, random.Random(3), 0.0, 0
for week in range(2000):
    xs = [rng.random() for _ in range(m)]
    S = [(s, int(s >= 0.62) ^ (rng.random() < 0.02)) for s in xs]
    L_S = [sum((s >= t) != y for s, y in S) / m for t in rules]
    w = [p * exp(-50 * l) for p, l in zip(P, L_S)]
    Q = [x / sum(w) for x in w]
    D = sum(q * log(q / p) for q, p in zip(Q, P))
    gap = sqrt((D + log(m / 0.05)) / (2 * (m - 1)))
    excess = sum(q * (a - b) for q, a, b in zip(Q, L_D, L_S))
    fails += excess > gap
    worst = max(worst, excess / gap)
print(fails / 2000, round(worst, 2))
```

It prints `0.0 0.26`. In 2,000 weeks the certificate never failed, and in the worst week the true risk used only about a quarter of the margin. The theorem allows failure on 5% of weeks; it uses far less. It has to hold for every distribution, and on a friendly one like this it is cautious.
:::

The finite-class and description-length certificates are inside this one: all chips on one hypothesis gives their shape back, a little looser.

::: fold The older certificates, recovered
With the posterior all on one hypothesis the price is \(\log(1/P(h))\).

[[diagram:special-cases]]

**A finite class with no preference.** Let \(\mathcal H\) be finite, the prior uniform, \(P(h) = 1/|\mathcal H|\), and the posterior all on the hypothesis \(h_S\) returned by any learner, say ERM, [lesson 2](../../02-a-gentle-start/3-page/3-page.html)’s empirical risk minimization. Then \(D = \log|\mathcal H|\), the Gibbs predictor is \(h_S\) itself, and with probability at least \(1 - \delta\)

\[ L_{\mathcal D}(h_S) \le L_S(h_S) + \sqrt{\frac{\log|\mathcal H| + \log(m/\delta)}{2(m-1)}}. \]
Tip: With no favorites, committing to one hypothesis costs the log of the class size, as in lessons 2 and 4.

This is lesson 4’s shape, \(\sqrt{\log(2|\mathcal H|/\delta)/(2m)}\), with \(\log(m/\delta)\) in place of \(\log(2/\delta)\) and \(m - 1\) in place of \(m\). For the billion thresholds at 650 labels the margins are 0.1525 and 0.137. PAC-Bayes pays a little more, the \(\log m\) that one generous lemma in the proof costs.

**Description length.** Let \(d\) be a prefix-free description language for \(\mathcal H\), as in lesson 7b, with \(|h|\) the length of \(h\)’s description in bits. By the Kraft inequality, \(K = \sum_h 2^{-|h|} \le 1\), so \(P(h) = 2^{-|h|}/K\) is a prior, and \(P(h) \ge 2^{-|h|}\). Put the posterior on any single \(h\): its price is \(\log(1/P(h)) \le |h| \log 2\), and the theorem gives, for every \(h \in \mathcal H\) at once,

\[ L_{\mathcal D}(h) \le L_S(h) + \sqrt{\frac{|h|\log 2 + \log(m/\delta)}{2(m-1)}}. \]
Tip: A hypothesis that takes more bits to write down pays more for being chosen: lesson 7b’s Occam’s razor.

Lesson 7b’s bound rounded \(|h|\log 2\) up to \(|h|\), so it charged its 7-bit decision list 7 rather than 4.85. That list, with empirical risk 0.17 at 100 labels, got 0.401 there; here it gets 0.421.

```python
from math import log, sqrt
def pac_bayes_gap(D, m, delta=0.05):
    return sqrt((D + log(m / delta)) / (2 * (m - 1)))
m, N = 650, 10**9
finite = sqrt(log(2 * N / 0.05) / (2 * m))
print(round(pac_bayes_gap(log(N), m), 4), round(finite, 4))
occam = sqrt((7 + log(2 / 0.05)) / (2 * 100))
print(round(0.17 + pac_bayes_gap(7 * log(2), 100), 3),
      round(0.17 + occam, 3))
```

It prints `0.1525 0.137`, then `0.421 0.401`.
:::

## Why it’s true

You can’t run [Hoeffding’s inequality](../../04-uniform-convergence/3-page/3-page.html) on your posterior: it needs a hypothesis chosen before the data, and your posterior wasn’t. So **test the prior instead, and let every posterior borrow the result.** Three moves.

**Move 1: score the draw of labels.** A threshold’s *flattery* is its true risk minus its risk on the labels. Count only flattery: where the labels were hard on it, write zero. (That’s the **positive part** of the gap.) Its score is \(2(m-1)\) times the flattery squared. Now raise \(e\) to each score and average with the prior’s shares, before anyone chooses anything.

**Move 2: that average is rarely big.** The prior was fixed first, so its shares are plain constants, and Hoeffding holds each \(e^{\text{score}}\) to at most \(m\), averaged over all draws of labels. So the prior’s average stays below \(m/\delta\), except on a fraction \(\delta\) of unlucky draws. (On this week’s draw, with the team’s chips, it’s about 1.01. The limit is 13,000.)

**Move 3: any posterior can borrow it.** No luck in this one, so try it with chips. Give the five thresholds any scores at all, say 1.0, 0.3, 2.0, 1.5, 0.2. Move the team’s chips to 6 on 0.60 and 4 on 0.65. Your chips now average \(0.6 \times 2.0 + 0.4 \times 1.5 = 1.80\) and the move cost 0.52, which leaves 1.28. From the old chips alone, take the log of the average of \(e^{\text{score}}\): it’s 1.51. And 1.28 is under 1.51. No way of moving gets over it (the figure’s bottom row, with chips cut into fractions, does best, and only touches):

\[ \mathbb E_{h \sim Q}\big[g(h)\big] - D(Q\|P) \le \log \mathbb E_{h \sim P}\big[e^{g(h)}\big]. \]
Tip: Your new chips’ average score g, minus the price of the move, is at most the log of the old chips’ average of e to the score.

The reason fits in three lines. One chip’s score minus its toll is a single logarithm, \(\log(e^{g} \times \text{before}/\text{after})\). An average of logs is at most the log of the average. Inside that average “after” cancels, and at most the old chips’ average of \(e^{g}\) is left.

[[diagram:change-of-measure]]

**Now put move 1’s score in as \(g\).** On a lucky draw the right side is below \(\log(m/\delta)\). So every posterior’s average score is below its price plus \(\log(m/\delta)\). Divide by \(2(m-1)\): that bounds its average *squared* flattery. Take the square root (the square of an average is at most the average of the squares), and its average flattery is below

\[ \sqrt{\frac{D(Q\|P) + \log(m/\delta)}{2(m-1)}}. \]
Tip: The theorem’s margin: move 3 brought the price, move 2 brought the log of m over delta.

True risk minus label risk is at most the average flattery, and that’s the theorem.

The folds justify every line. They’re the hardest stretch, and can wait.

::: fold Four tools: Markov, Jensen twice, Hoeffding, and the area under a tail
The proof uses four facts about averages. Two of them you met in lesson 4; the other two are new.

**Markov’s inequality** (lesson 4). For a random variable \(Z \ge 0\) and any \(a > 0\),

\[ \mathbb P[Z \ge a] \le \frac{\mathbb E[Z]}{a}. \]
Tip: The chance of being at least as large as a given level is at most the average divided by that level.

\(\mathbb P[\cdot]\) is the probability of the event in brackets and \(\mathbb E[Z]\) the average of \(Z\). In plain words: **a nonnegative quantity is rarely many times its own average.** If \(Z\) averages 2, it reaches 40 at most a twentieth of the time. (The proof: \(Z \ge a \cdot \mathbb 1[Z \ge a]\) for every outcome; take averages.)

**Jensen’s inequality, two forms.** [Lesson 14a](../../14a-gradient-descent/3-page/3-page.html) met Jensen’s inequality for convex functions of finite averages. We need two cases of it, for any random variable that averages over a countable set, and both have one-line proofs.

\[ \mathbb E[\log Y] \le \log \mathbb E[Y] \quad (Y > 0), \qquad \big(\mathbb E[X]\big)^2 \le \mathbb E[X^2]. \]
Tip: Averaging logs gives at most the log of the average, and the square of an average is at most the average of the squares.

On the left, \(Y\) is a positive random variable: the average of its logarithms is at most the logarithm of its average. On the right, \(X\) is any random variable with a finite average square: the square of its average is at most the average of its squares. In plain words: **taking the log after averaging gives more than averaging the logs, and squaring after averaging gives less than averaging the squares.** With \(Y\) equal to 3 with probability 0.6 and 0.5 with probability 0.4, the average of the logs is \(0.6\log 3 + 0.4 \log 0.5 = 0.3819\), and the log of the average is \(\log 2 = 0.6931\).

*Proof.* For the logarithm, let \(c = \mathbb E[Y]\), assumed finite (if it is infinite there is nothing to prove). For every \(y > 0\), lesson 24a’s inequality \(\log u \le u - 1\) with \(u = y/c\) gives \(\log y \le \log c + (y - c)/c\): the logarithm lies below its tangent line at \(c\). Put \(y = Y\) and average both sides: \(\mathbb E[\log Y] \le \log c + (\mathbb E[Y] - c)/c = \log c\). For the square, the average of a square is never negative, so \(0 \le \mathbb E[(X - \mathbb E[X])^2] = \mathbb E[X^2] - 2\mathbb E[X]\,\mathbb E[X] + (\mathbb E[X])^2 = \mathbb E[X^2] - (\mathbb E[X])^2\). \(\blacksquare\)

```python
from math import log
Q = [0.6, 0.4]
Y = [3.0, 0.5]
avg_log = sum(q * log(y) for q, y in zip(Q, Y))
log_avg = log(sum(q * y for q, y in zip(Q, Y)))
X = [0.03, 0.01]
sq_avg = sum(q * x for q, x in zip(Q, X)) ** 2
avg_sq = sum(q * x * x for q, x in zip(Q, X))
print(round(avg_log, 4), round(log_avg, 4))
print(round(sq_avg, 6), round(avg_sq, 6))
```

It prints `0.3819 0.6931`, then `0.000484 0.00058`: both inequalities, on a two-point distribution.

**Hoeffding’s inequality, one side** (lesson 4). Fix a hypothesis \(h\) before seeing any data. Its losses on the \(m\) examples, \(\ell(h, z_1), \dots, \ell(h, z_m)\), are i.i.d. numbers in \([0, 1]\) with average \(L_{\mathcal D}(h)\), and \(L_S(h)\) is their sample average. Lesson 4 proved each tail of Hoeffding’s inequality separately before adding them; the lower one says that for every \(\varepsilon > 0\),

\[ \mathbb P_{S \sim \mathcal D^m}\big[L_{\mathcal D}(h) - L_S(h) \ge \varepsilon\big] \le e^{-2m\varepsilon^2}. \]
Tip: For one hypothesis fixed in advance, the chance that the labels flatter it by epsilon or more falls exponentially in the number of labels.

Here \(\varepsilon\) (epsilon) is how far the empirical risk falls below the true risk, and the subscript on \(\mathbb P\) says the randomness is the draw of \(S\). In plain words: **the chance that a fixed hypothesis looks better on the examples than it really is, by at least \(\varepsilon\), shrinks exponentially in \(m \varepsilon^2\).** For \(h_{0.60}\) at \(m = 650\) and \(\varepsilon = 0.02\), the bound is \(e^{-0.52} = 0.595\); the exact binomial chance is much smaller.

```python
from math import comb, exp
m, p = 650, 0.0392
def tail(eps):
    return sum(comb(m, k) * p**k * (1 - p)**(m - k)
               for k in range(m + 1) if p - k / m >= eps)
for eps in (0.01, 0.02, 0.03):
    print(eps, f"{tail(eps):.2e}", f"{exp(-2 * m * eps**2):.2e}")
```

It prints `0.01 7.38e-02 8.78e-01`, `0.02 2.07e-03 5.95e-01` and `0.03 6.77e-07 3.10e-01`: the exact tail, from counting \(k\) mistakes out of 650, always below Hoeffding’s bound.

**The layer-cake formula.** For a random variable \(Y \ge 0\),

\[ \mathbb E[Y] = \int_0^\infty \mathbb P[Y > t]\, dt. \]
Tip: The average of a number that is never negative is the area under its tail.

The integral \(\int_0^\infty \dots\, dt\) is the area under the curve \(t \mapsto \mathbb P[Y > t]\), from \(t = 0\) to infinity. In plain words: **the average of a nonnegative quantity is the area under its tail.** Think of a staircase: \(Y\) is 1, 2 or 5 with probabilities 0.5, 0.3 and 0.2. Its average is \(0.5 + 0.6 + 1 = 2.1\). Its tail is 1 for \(t < 1\), then 0.5 up to 2, then 0.2 up to 5, then 0, and the area is \(1 + 0.5 + 0.2 \times 3 = 2.1\). Same area, sliced the other way. (In general: for every outcome, \(Y = \int_0^\infty \mathbb 1[Y > t]\, dt\), since the indicator is 1 exactly for \(t\) between 0 and \(Y\); averaging both sides and swapping the average with the integral, which is allowed because the integrand is nonnegative, gives the formula.)

```python
values, probs = [1.0, 2.0, 5.0], [0.5, 0.3, 0.2]
mean = sum(v * p for v, p in zip(values, probs))
dt, area = 0.001, 0.0
for k in range(6000):
    t = (k + 0.5) * dt
    area += dt * sum(p for v, p in zip(values, probs) if v > t)
print(round(mean, 3), round(area, 3))
```

It prints `2.1 2.1`.
:::

::: fold Move 2 in full: from one tail to a rarely large score
[[diagram:proof-map]]

Throughout, write the **gap** of a hypothesis as \(\Delta(h) = L_{\mathcal D}(h) - L_S(h)\), how much better it looks on the examples than it really is, and its **positive part** as \(\Delta^+(h) = \max\{\Delta(h), 0\}\), the gap when it is positive and 0 otherwise. For \(h_{0.65}\) on this week’s labels, \(\Delta = 0.0488 - 0.0431 = 0.0057\), so \(\Delta^+ = 0.0057\); for \(h_{0.50}\), \(\Delta = 0.1352 - 0.1446 < 0\), so \(\Delta^+ = 0\). We only need the upper side, because the theorem only bounds the true risk from above.

**2a. The positive gap of one fixed hypothesis has a Hoeffding tail.** Fix \(h\). For \(\varepsilon > 0\), the event \(\Delta^+(h) \ge \varepsilon\) is the same as \(\Delta(h) \ge \varepsilon\), because a positive part reaches a positive level exactly when the gap itself does. So the one-sided Hoeffding inequality gives \(\mathbb P_S[\Delta^+(h) \ge \varepsilon] \le e^{-2m\varepsilon^2}\) for every \(\varepsilon > 0\).

**2b. A moment bound.** The next step turns that tail into a bound on an average.

**Lemma (from tails to an exponential moment).** Let \(X \ge 0\) be a random variable with \(\mathbb P[X \ge \varepsilon] \le e^{-2m\varepsilon^2}\) for every \(\varepsilon > 0\), where \(m \ge 2\). Then

\[ \mathbb E\big[e^{2(m-1)X^2}\big] \le m. \]
Tip: Square the quantity, scale it, exponentiate it: on average the result is still at most the number of labels.

Read it from the inside out: \(X^2\) is the square of \(X\), multiplied by \(2(m - 1)\) and raised as a power of \(e\), so large values of \(X\) are blown up enormously; the claim is that the average of this blown-up quantity is still at most \(m\). In plain words: **a quantity whose tail falls like \(e^{-2m\varepsilon^2}\) can be squared, scaled by almost \(2m\) and exponentiated, and its average is still at most \(m\).** The exponent \(2(m-1)\) is just short of the \(2m\) in the tail, and that small slack is what keeps the average finite. For \(m = 650\), \(\Delta^+(h_{0.60})\) qualifies by 2a, and the lemma promises an average of at most 650.

*Proof.* Let \(Y = e^{2(m-1)X^2}\). Since \(X^2 \ge 0\), \(Y \ge 1\), so \(\mathbb P[Y > t] = 1\) for every \(t < 1\), and the layer-cake formula gives

\[ \mathbb E[Y] = 1 + \int_1^\infty \mathbb P[Y > t]\, dt. \]
Tip: The first unit of area is always there, and the rest is the tail above 1.

The 1 is the area of the first unit of the strip, where the tail is 1. Now change the variable of integration. Every \(t \ge 1\) can be written as \(t = e^{2(m-1)\varepsilon^2}\) for exactly one \(\varepsilon \ge 0\), and as \(\varepsilon\) runs from 0 to \(\infty\), \(t\) runs from 1 to \(\infty\), increasing. The derivative of \(t\) with respect to \(\varepsilon\) is \(4(m-1)\varepsilon\, e^{2(m-1)\varepsilon^2}\) (chain rule), so \(dt = 4(m-1)\varepsilon\, e^{2(m-1)\varepsilon^2} d\varepsilon\).

Next, the event. Since \(X \ge 0\) and squaring and exponentiating are increasing on nonnegative numbers, \(Y > t\) holds exactly when \(X > \varepsilon\). And \(\mathbb P[X > \varepsilon] \le \mathbb P[X \ge \varepsilon] \le e^{-2m\varepsilon^2}\) for \(\varepsilon > 0\), by the hypothesis. (The single point \(\varepsilon = 0\) has no width and does not affect the integral.) Putting the two together,

\[ \mathbb E[Y] \le 1 + \int_0^\infty 4(m-1)\varepsilon\, e^{2(m-1)\varepsilon^2} e^{-2m\varepsilon^2}\, d\varepsilon = 1 + (m-1) \int_0^\infty 4\varepsilon\, e^{-2\varepsilon^2}\, d\varepsilon. \]
Tip: Changing the variable to epsilon lets the tail bound go in: the two exponentials merge into one that shrinks, and the integral comes out to 1.

The exponents combine as \(2(m-1)\varepsilon^2 - 2m\varepsilon^2 = -2\varepsilon^2\): this is where the slack between \(2(m-1)\) and \(2m\) is spent. Finally, \(4\varepsilon e^{-2\varepsilon^2}\) is the derivative of \(-e^{-2\varepsilon^2}\), so its integral from 0 to \(\infty\) is \(0 - (-1) = 1\). Hence \(\mathbb E[Y] \le 1 + (m - 1) = m\). \(\blacksquare\)

Two snippets check the lemma. The first evaluates \(1 + \int_0^\infty 4(m-1)\varepsilon e^{-2\varepsilon^2} d\varepsilon\) numerically for \(m = 650\); the second computes \(\mathbb E[e^{2(m-1)\Delta^+(h)^2}]\) exactly, by summing over the possible numbers of mistakes, for hypotheses with true risk 0.0392 (like \(h_{0.60}\)), 0.2 and 0.5, at \(m = 50\) and \(m = 650\).

```python
from math import exp
m, de = 650, 0.0001
total = sum(4 * (m - 1) * e * exp(-2 * e * e) * de
            for e in ((k + 0.5) * de for k in range(60_000)))
print(round(1 + total, 3))
```

It prints `650.0`.

```python
from math import comb, exp
def moment(m, p):
    total = 0.0
    for k in range(m + 1):
        gap = max(p - k / m, 0)
        p_k = comb(m, k) * p**k * (1 - p)**(m - k)
        total += p_k * exp(2 * (m - 1) * gap**2)
    return total
for p in (0.0392, 0.2, 0.5):
    print(p, round(moment(50, p), 3), round(moment(650, p), 3))
```

It prints `0.0392 1.032 1.04`, `0.2 1.242 1.304` and `0.5 2.212 3.853`. Real hypotheses sit far below \(m\). The lemma has to hold for every variable with a Hoeffding tail, including the worst one imaginable, so it is generous; we will pay for that generosity with the \(\log m\) in the theorem.

**2c. Move 1’s score, averaged over the prior and then over the draws.** Define, for each training sequence \(S\), the number

\[ \Phi(S) = \mathbb E_{h \sim P}\Big[e^{2(m-1)\Delta^+(h)^2}\Big] = \sum_{h \in \mathcal H} P(h)\, e^{2(m-1)\Delta^+(h)^2}. \]
Tip: One number per draw of labels: how much the labels flatter the hypotheses, blown up and averaged with the prior’s shares.

\(\Phi\) (capital phi) is the prior-weighted average, over all hypotheses, of the blown-up gap of 2b; it depends on \(S\) through the empirical risks inside \(\Delta^+\). In plain words: **\(\Phi(S)\) measures how much the training sequence flatters the hypotheses the prior believes in.** Its average over training sequences is

\[ \mathbb E_S[\Phi(S)] = \sum_{h \in \mathcal H} P(h)\, \mathbb E_S\Big[e^{2(m-1)\Delta^+(h)^2}\Big] \le \sum_{h \in \mathcal H} P(h)\, m = m. \]
Tip: Averaged over all draws of labels the score is at most m: swap the two averages, which the fixed prior allows, then use the lemma on each hypothesis.

The equality moves the average over \(S\) inside the sum. This is the one place in the proof where the prior must be fixed before the data: each \(P(h)\) is a constant, not a random quantity, so it comes out of the average over \(S\) untouched, and the average of a sum of nonnegative terms is the sum of their averages (for a countable sum too, since the terms are nonnegative). The inequality applies 2b to each fixed \(h\), and the last step uses \(\sum_h P(h) = 1\). Had the weights depended on \(S\), they could not have been pulled out, and the bound would say nothing. In the small rulebook, the `moment` function above gives the five averages \(\mathbb E_S[e^{2(m-1)\Delta^+(h)^2}]\) as 1.172, 1.099, 1.04, 1.05 and 1.112 at \(m = 650\), so \(\mathbb E_S[\Phi(S)] = 1.074\), far below 650.

**2d. Markov.** \(\Phi(S)\) is nonnegative, so Markov’s inequality with \(a = m/\delta\) gives

\[ \mathbb P_S\Big[\Phi(S) \ge \frac{m}{\delta}\Big] \le \frac{\mathbb E_S[\Phi(S)]}{m/\delta} \le \frac{m}{m/\delta} = \delta. \]
Tip: By Markov, the score reaches m over delta on at most a fraction delta of the draws.

So the **good event** \(G = \{S : \Phi(S) < m/\delta\}\), the set of training sequences on which \(\Phi\) stays below \(m/\delta\), has probability at least \(1 - \delta\). With \(m = 650\) and \(\delta = 0.05\), the level is 13,000. Notice that no posterior has appeared yet. The good event is fixed before anyone chooses \(Q\).
:::

::: fold Move 3 in full: the change of measure, every posterior, back to the risks
**3a. The change of measure.** Now the transfer from the prior to every posterior. It is a fact about distributions, with no randomness in it at all. The idea: a posterior can raise the average of some score \(g\) only by moving belief towards hypotheses where \(g\) is large, and moving belief costs relative entropy, so gain minus cost is capped by a number that depends on the prior alone.

**Lemma (change of measure).** Let \(P\) and \(Q\) be distributions over a countable \(\mathcal H\), and \(g: \mathcal H \to \mathbb R\) a bounded function. Then

\[ \mathbb E_{h \sim Q}\big[g(h)\big] - D(Q \| P) \le \log \mathbb E_{h \sim P}\big[e^{g(h)}\big]. \]
Tip: What a posterior averages on any score, minus its price, is at most the log of the prior’s exponential average of that score.

Read it from the inside out. \(g\) assigns a number \(g(h)\) to each hypothesis (\(\mathbb R\) is the set of real numbers). On the left, \(\mathbb E_{h \sim Q}[g(h)]\) is \(g\)’s average under the posterior, and from it we subtract the posterior’s price. On the right, \(e^{g(h)}\) is averaged under the prior, and the logarithm brings it back to the scale of \(g\). In plain words: **whatever a posterior averages on the score, minus what it paid in relative entropy, is at most the log of the prior’s exponential average.** The right side does not mention \(Q\) at all, so one bound on it bounds every posterior at once. Take \(g = (1.0, 0.3, 2.0, 1.5, 0.2)\) on the five thresholds and the committee: the left side is \(0.6 \times 2.0 + 0.4 \times 1.5 - 0.5205 = 1.2795\), and the right side is \(\log(0.1e^{1} + 0.2e^{0.3} + 0.4e^{2} + 0.2e^{1.5} + 0.1e^{0.2}) = 1.5076\).

*Proof.* If \(D(Q\|P) = +\infty\), the left side is \(-\infty\) and there is nothing to prove. Otherwise every \(h\) with \(Q(h) > 0\) has \(P(h) > 0\). Write \(A = \{h : Q(h) > 0\}\). Put both terms on the left into one sum over \(A\), and use \(g(h) = \log e^{g(h)}\) and \(\log a - \log b = \log(a/b)\):

\[ \mathbb E_{Q}[g] - D(Q\|P) = \sum_{h \in A} Q(h)\Big[g(h) - \log\frac{Q(h)}{P(h)}\Big] = \sum_{h \in A} Q(h) \log\frac{e^{g(h)} P(h)}{Q(h)}. \]
Tip: The score and the price fit into one logarithm for each hypothesis the posterior uses.

The right side is \(\mathbb E_{h \sim Q}[\log Y(h)]\) for the positive quantity \(Y(h) = e^{g(h)}P(h)/Q(h)\). By Jensen’s inequality for the logarithm, it is at most \(\log \mathbb E_{h \sim Q}[Y(h)]\), and in that average the \(Q(h)\) cancels:

\[ \sum_{h \in A} Q(h) \log Y(h) \le \log \sum_{h \in A} Q(h)\, \frac{e^{g(h)}P(h)}{Q(h)} = \log \sum_{h \in A} P(h)\, e^{g(h)} \le \log \sum_{h \in \mathcal H} P(h)\, e^{g(h)}. \]
Tip: Jensen moves the logarithm outside the average, the posterior’s shares cancel, and adding the unused hypotheses back can only make the sum larger.

The last step adds back the hypotheses outside \(A\), whose terms are nonnegative, and uses that \(\log\) is increasing. The final sum is \(\mathbb E_{h \sim P}[e^{g(h)}]\), finite because \(g\) is bounded. \(\blacksquare\)

The inequality cannot be improved: the posterior \(Q^\star(h) = P(h)e^{g(h)}/\mathbb E_P[e^g]\), which tilts the prior towards hypotheses where \(g\) is large, makes \(Y\) constant, so Jensen’s step is an equality, and \(A\) is the whole support of \(P\), so the last step is too.

```python
from math import exp, log
P = [0.1, 0.2, 0.4, 0.2, 0.1]
g = [1.0, 0.3, 2.0, 1.5, 0.2]
def lhs(Q):
    D = sum(q * log(q / p) for q, p in zip(Q, P) if q > 0)
    return sum(q * x for q, x in zip(Q, g)) - D
rhs = log(sum(p * exp(x) for p, x in zip(P, g)))
Z = sum(p * exp(x) for p, x in zip(P, g))
tilted = [p * exp(x) / Z for p, x in zip(P, g)]
print(round(lhs([0, 0, 0.6, 0.4, 0]), 4), round(rhs, 4))
print(round(lhs(tilted), 4), [round(q, 3) for q in tilted])
```

It prints `1.2795 1.5076`, then `1.5076 [0.06, 0.06, 0.654, 0.198, 0.027]`: the committee stays below the bound, and the tilted posterior reaches it exactly.

**3b. Every posterior at once.** Fix any \(S\) in the good event \(G\), and apply the change of measure with \(g(h) = 2(m-1)\Delta^+(h)^2\), which is bounded (between 0 and \(2(m-1)\), since a gap between risks in \([0, 1]\) is at most 1). Its right side is exactly \(\log \Phi(S)\), which is below \(\log(m/\delta)\) on \(G\). So for every posterior \(Q\),

\[ 2(m-1)\, \mathbb E_{h \sim Q}\big[\Delta^+(h)^2\big] - D(Q\|P) \le \log \Phi(S) < \log\frac{m}{\delta}. \]
Tip: On a lucky draw, each posterior’s scaled squared gap exceeds its price by less than the log of m over delta.

In plain words: **on a good training sequence, the posterior-average of the scaled squared gap exceeds the posterior’s price by less than \(\log(m/\delta)\).** This is where “every posterior, even one chosen after seeing \(S\)” is earned. The event \(G\) was fixed in 2d, before any \(Q\). 3a holds for every \(Q\) and every \(S\), with no probability in it. So whatever posterior you choose after looking at \(S\), even one chosen by an adversary who sees everything, it satisfies the inequality whenever \(S \in G\). For the small committee on this week’s labels, \(h_{0.60}\) has a negative gap (\(0.0392 - 0.0415\)), so \(\Delta^+ = 0\), and \(h_{0.65}\) has \(\Delta^+ = 0.0488 - 0.0431 = 0.0057\); the left side is \(1298 \times 0.4 \times 0.0057^2 - 0.5205 \approx -0.50\), comfortably below \(\log 13{,}000 = 9.47\). (If \(D(Q\|P) = \infty\), the theorem’s right side is infinite and there is nothing to prove; from here on assume it is finite.)

**3c. Back to the risks.** Divide by \(2(m-1)\) and move the price to the right: \(\mathbb E_Q[\Delta^+(h)^2] < (D(Q\|P) + \log(m/\delta))/(2(m-1))\). Jensen’s inequality for the square gives \((\mathbb E_Q[\Delta^+(h)])^2 \le \mathbb E_Q[\Delta^+(h)^2]\), and taking square roots of two nonnegative numbers keeps the order, so

\[ \mathbb E_{h \sim Q}\big[\Delta^+(h)\big] < \sqrt{\frac{D(Q\|P) + \log(m/\delta)}{2(m-1)}}. \]
Tip: The posterior’s average flattery is below the margin of the theorem.

Finally, a gap is at most its positive part, \(\Delta(h) \le \Delta^+(h)\), and by the formulas for the Gibbs predictor’s risks, \(L_{\mathcal D}(Q) - L_S(Q) = \mathbb E_Q[L_{\mathcal D}(h) - L_S(h)] = \mathbb E_Q[\Delta(h)] \le \mathbb E_Q[\Delta^+(h)]\). For the committee, \(\mathbb E_Q[\Delta^+(h)] = 0.4 \times 0.0057 = 0.0023\), against a margin of 0.0877. Combining the two lines gives the theorem on \(G\), and \(G\) has probability at least \(1 - \delta\). \(\blacksquare\)
:::

## The certificate can choose for you

If the promise covers every posterior, why not ask for the one with the smallest certificate? That’s a learner: **keep the mistakes low, and don’t stray far from your prior.** You’ve met it. It’s [lesson 13a](../../13a-stability/3-page/3-page.html)’s regularization, error plus a penalty, with the penalty now measuring distance from the prior instead of the size of the weights. And the answer it returns keeps its certificate, though it was picked by looking.

::: fold The PAC-Bayes rule, the Gibbs posterior, pseudocode, cost and a build-it
The theorem holds for every posterior simultaneously, so it suggests a learner: choose the posterior with the smallest certificate.

**The PAC-Bayes rule.** Given a prior \(P\) fixed in advance and a training sequence \(S\), return

\[ Q_S \in \operatorname*{argmin}_{Q} \bigg[ L_S(Q) + \sqrt{\frac{D(Q\|P) + \log(m/\delta)}{2(m-1)}} \bigg], \]
Tip: Return a posterior whose certificate is as low as any.

and predict with its Gibbs predictor. Here \(\operatorname{argmin}_Q\) is the set of posteriors where the bracket is smallest, and \(\in\) says we return one of them. In plain words: **pick the randomized filter whose certificate is lowest, trading empirical risk against the price of moving away from the prior.** It is the regularized risk minimization of lesson 13a in another guise: empirical risk plus a penalty, where the penalty measures distance from the prior instead of the size of a weight vector. And the certificate of the returned posterior is valid, even though the posterior was chosen by looking at \(S\), because the theorem covered every posterior in advance.

Searching over every distribution is a lot, so in practice you search a family. A natural one tilts the prior towards hypotheses with low empirical risk. For a number \(\lambda \ge 0\) (lambda, the **sharpness dial**), the **Gibbs posterior** is

\[ Q_\lambda(h) = \frac{P(h)\, e^{-\lambda L_S(h)}}{Z_\lambda}, \qquad Z_\lambda = \sum_{h \in \mathcal H} P(h)\, e^{-\lambda L_S(h)}. \]
Tip: Each prior share shrinks by more the more mistakes its hypothesis made, and the total is rescaled to 1.

- \(e^{-\lambda L_S(h)}\) shrinks the prior score of \(h\) by a factor that is smaller the more mistakes \(h\) makes on \(S\).
- \(Z_\lambda\) is the total after shrinking, and dividing by it makes the posterior add up to 1.
- \(\lambda = 0\) gives back the prior; as \(\lambda\) grows, the posterior concentrates on the hypotheses with the lowest empirical risk.

In plain words: **the Gibbs posterior is the prior reweighted by an exponential penalty on empirical risk.** With \(\lambda = 30\) and this week’s risks, \(h_{0.60}\)’s score \(0.4\) becomes \(0.4 e^{-30 \times 0.0415} = 0.115\) before rescaling, and \(h_{0.50}\)’s \(0.1\) becomes \(0.1e^{-30 \times 0.1446} = 0.0013\).

Why this family? Because each of its members is the best possible at its own exchange rate between error and price.

**Proposition (the Gibbs posterior is optimal).** For every \(\lambda \ge 0\) and every posterior \(Q\),

\[ \lambda L_S(Q) + D(Q\|P) = D(Q\|Q_\lambda) - \log Z_\lambda \ge -\log Z_\lambda, \]
Tip: Error times lambda, plus price, equals the distance to the Gibbs posterior plus a number that does not depend on the posterior.

with equality exactly when \(Q = Q_\lambda\).

On the left, \(\lambda L_S(Q)\) is the posterior’s empirical risk, converted into the units of the price by the exchange rate \(\lambda\), plus its price. In the middle, \(D(Q\|Q_\lambda)\) is how far \(Q\) is from the Gibbs posterior, and \(\log Z_\lambda\) does not depend on \(Q\). In plain words: **among all posteriors, \(Q_\lambda\) minimizes empirical risk times \(\lambda\) plus relative entropy, and any other posterior pays extra exactly its distance to \(Q_\lambda\).** So no posterior has both a lower empirical risk and a lower price than a Gibbs posterior: if it did, its left side would be smaller, which the proposition forbids.

*Proof.* Assume \(D(Q\|P) < \infty\) (otherwise both sides are infinite). Expand \(D(Q\|Q_\lambda)\) using \(\log(Q_\lambda(h)) = \log P(h) - \lambda L_S(h) - \log Z_\lambda\):

\[ D(Q\|Q_\lambda) = \sum_{h \,:\, Q(h) > 0} Q(h)\Big[\log\frac{Q(h)}{P(h)} + \lambda L_S(h) + \log Z_\lambda\Big] = D(Q\|P) + \lambda L_S(Q) + \log Z_\lambda, \]
Tip: Writing out the Gibbs posterior inside the logarithm splits the distance into price, scaled error, and the log of the total.

because the weights \(Q(h)\) add up to 1 and \(\sum_h Q(h)L_S(h) = L_S(Q)\). Rearranging gives the equality. The relative entropy is never negative and is 0 exactly when \(Q = Q_\lambda\). \(\blacksquare\)

This is the change of measure again, with \(g = -\lambda L_S\): the tilted posterior that made it an equality is the Gibbs posterior.

```python
from math import exp, log
P = [0.1, 0.2, 0.4, 0.2, 0.1]
L_S = [0.1446, 0.0846, 0.0415, 0.0431, 0.0985]
lam = 30
def kl(A, B):
    return sum(a * log(a / b) for a, b in zip(A, B) if a > 0)
Z = sum(p * exp(-lam * l) for p, l in zip(P, L_S))
Q_lam = [p * exp(-lam * l) / Z for p, l in zip(P, L_S)]
def objective(Q):
    return lam * sum(q * l for q, l in zip(Q, L_S)) + kl(Q, P)
Q = [0, 0, 0.6, 0.4, 0]
print(round(objective(Q), 4), round(kl(Q, Q_lam) - log(Z), 4))
print(round(objective(Q_lam), 4), round(-log(Z), 4))
```

It prints `1.7847 1.7847`, then `1.6483 1.6483`: the identity for the committee, and the minimum reached by \(Q_{30}\).

Here is the learner, scanning the dial \(\lambda\) over a grid and keeping the posterior with the lowest certificate, followed by the Gibbs predictor.

```
PACBayesRule(S, H, P, δ, Λ):
  m ← |S|
  for each h in H:
    L_S[h] ← (1/m) · Σ_i ℓ(h, z_i)
  best ← none
  for each λ in Λ:
    w[h] ← P(h) · exp(−λ · L_S[h])   for each h in H
    Q[h] ← w[h] / Σ_h' w[h']          for each h in H
    D ← Σ_{h : Q[h] > 0} Q[h] · log(Q[h] / P(h))
    c ← Σ_h Q[h] · L_S[h] + sqrt((D + log(m/δ)) / (2(m−1)))
    if best is none or c < best.c: best ← (λ, Q, c)
  return best

GibbsPredict(Q, x):
  draw h from H with probability Q[h]
  return h(x)
```

**Cost.** The empirical risks take \(O(m|\mathcal H|)\) loss evaluations, the dominant cost when the class is small. Each value of \(\lambda\) then costs \(O(|\mathcal H|)\) arithmetic, so a grid of \(G\) values costs \(O(G|\mathcal H|)\), and the whole rule \(O(m|\mathcal H| + G|\mathcal H|)\) time. Space is \(O(|\mathcal H|)\) for the risks and one posterior, plus the sequence itself. A Gibbs prediction draws from \(Q\) in \(O(|\mathcal H|)\) time by walking the cumulative sums; if you precompute those sums once, in \(O(|\mathcal H|)\), each draw is a binary search, \(O(\log|\mathcal H|)\), then one hypothesis evaluation. Choosing \(\lambda\) by looking at the certificates is legal: every \(Q_\lambda\) is a posterior, and the theorem covers all of them at once.

For a billion thresholds, a sum over the class is out of the question, but the dial has structure. With windows as posteriors, the empirical risk \(L_S(h_t)\) only changes when \(t\) crosses one of the \(m\) scores, so after sorting the scores in \(O(m\log m)\) time, the average over any window is a sum over at most \(m + 1\) flat pieces, \(O(m)\) per window, and the window’s price is one logarithm. A Gibbs prediction draws one number uniformly from the window, \(O(1)\). That is what the lab computes.

On the small rulebook, the scan over \(\lambda = 0, 10, \dots, 3000\) gives:

```python
from math import exp, log, sqrt
P = [0.1, 0.2, 0.4, 0.2, 0.1]
L_S = [0.1446, 0.0846, 0.0415, 0.0431, 0.0985]
m = 650
def certificate(lam):
    w = [p * exp(-lam * l) for p, l in zip(P, L_S)]
    Q = [x / sum(w) for x in w]
    D = sum(q * log(q / p) for q, p in zip(Q, P) if q > 0)
    L = sum(q * l for q, l in zip(Q, L_S))
    return L + sqrt((D + log(m / 0.05)) / (2 * (m - 1))), Q
lams = range(0, 3001, 10)
best = min(lams, key=lambda lam: certificate(lam)[0])
c, Q = certificate(best)
print(best, round(c, 4), [round(q, 3) for q in Q])
print(round(certificate(0)[0], 4), round(certificate(3000)[0], 4))
```

It prints `230 0.1297 [0.0, 0.0, 0.743, 0.257, 0.0]`, then `0.1519 0.1309`. The best posterior puts about three quarters on \(h_{0.60}\) and a quarter on \(h_{0.65}\), with certificate 0.1297. The prior itself (\(\lambda = 0\)) certifies only 0.1519; nearly all belief on \(h_{0.60}\) (\(\lambda = 3000\)) certifies 0.1309. The middle wins, a little, even in a rulebook of five.

**Build it yourself.** Using only the Python standard library:

```python
import random
from math import exp, log, sqrt

rng, S = random.Random(2026), []
for _ in range(650):
    s = rng.random()
    S.append((s, int(s >= 0.62) ^ (rng.random() < 0.02)))
rules = [0.50, 0.55, 0.60, 0.65, 0.70]
P = [0.1, 0.2, 0.4, 0.2, 0.1]

def empirical_risks(S, rules): ...
def kl(Q, P): ...
def gibbs_posterior(P, L_S, lam): ...
def certificate(Q, P, L_S, m, delta): ...
def pac_bayes_rule(P, L_S, m, delta, lams): ...
def gibbs_predict(Q, rules, s, rng): ...

if __name__ == "__main__":
    L_S = empirical_risks(S, rules)
    assert [round(l, 4) for l in L_S] == [
        0.1446, 0.0846, 0.0415, 0.0431, 0.0985]
    assert round(kl([0, 0, 0.6, 0.4, 0], P), 4) == 0.5205
    blind = [0, 0.5, 0.5, 0, 0]
    assert kl([0.5, 0.5, 0, 0, 0], blind) == float("inf")
    c = certificate([0, 0, 0.6, 0.4, 0], P, L_S, 650, 0.05)
    assert round(c, 4) == 0.1299
    lam, Q, c = pac_bayes_rule(P, L_S, 650, 0.05,
                               range(0, 3001, 10))
    assert lam == 230 and round(c, 4) == 0.1297
    r = random.Random(0)
    wrong = sum(gibbs_predict(Q, rules, s, r) != y for s, y in S)
    assert abs(wrong / len(S) - sum(
        q * l for q, l in zip(Q, L_S))) < 0.01
```

1. Implement the six functions. `kl` returns `float("inf")` when \(Q\) uses a hypothesis that \(P\) rules out; `pac_bayes_rule` returns `(lam, Q, c)` for the first \(\lambda\) in `lams` with the lowest certificate; `gibbs_predict` draws a threshold with probabilities `Q` and labels the score `s`.
2. Run the asserts. The last one checks that your Gibbs predictor’s mistake rate on the labels is close to \(L_S(Q)\).
3. Add the dial: a function that takes a window \([a, b]\) and the band prior and returns the window’s empirical risk (by sorting the scores) and its price \(\log(1/P([a, b]))\). Check it against the committee’s 0.0294 and 0.9253.
4. Predict before you run: if you double the budget to 1,300 labels and keep the same posterior, by roughly what factor does the margin shrink?
:::

::: fold Check your answer to step 4 of the build-it
About 0.73 for the small committee. Twice the labels would give \(1/\sqrt2 \approx 0.707\), but \(\log(m/\delta)\) grows a little too.
:::

## Fix the bug: write the prior first

Now the whole job is yours, on three streams of mail in a row. A prior and a window width pass when they certify at most 0.13 on 19 of 20 fresh weeks, and on 95% of 1,000 more run out of sight.

[[lab-act2]]

::: recap
- A **prior** before any label, a **posterior** after, drawn from once per message.
- The **relative entropy** is the price: cheap if much of your trust stays in play in its old proportions.
- With probability at least \(1-\delta\), for all posteriors at once: **true risk ≤ empirical risk + \(\sqrt{(D(Q\|P) + \log(m/\delta))/(2(m-1))}\)** (prior fixed before the i.i.d. labels, losses in \([0,1]\)).
- The proof tests the prior, then every posterior borrows the result.
:::

## The mail room tonight

The committee ships with a certificate. Ask why a message was junked and there’s one threshold to read. Next week the posterior moves, and the prior stays where you wrote it.

Remember day one? A filter that scored 100% on every message it had seen, and did about as well as a coin on the rest.

Today you can:

- say what your learner assumes before it sees a label, and why one that assumes nothing learns nothing;
- put a ceiling on the gap between a score on your pile and the risk on fresh mail;
- choose between models without fooling yourself;
- keep working while senders change their mail, or when nobody labels it;
- read a promise and ask what was fixed first, what is random, and whether it holds on average or with high probability.

[[diagram:journey]]

One shape kept coming back along that road: commit to something before the data, then pay for it. [No learner gets to skip the first part](../../05-no-free-lunch/3-page/3-page.html).

The two who started it came to see you off.

**Pigeon:** “I put all my chips on head-turning. I wrote that down the moment the food arrived.”

**Rat:** “After.”

The course ends here. At the start, 100% on the dashboard would have made your day. Today your first questions would be: on which mail, and chosen when?

## Still not tired?

Three questions to check yourself, three traps, and three problems.

### Concept check

**Question 1.** After seeing the week’s labels, a teammate adds a new threshold, 0.30, to the class. It was not in the prior, so its prior trust is 0. She puts 10% of the committee on it. What does the certificate say? She then proposes to rewrite the prior so that 0.30 gets 1% of the trust. Which move of the proof does that break?

::: fold Check your answer to question 1
\(Q(h_{0.30}) = 0.1\) and \(P(h_{0.30}) = 0\), so \(D(Q\|P) = +\infty\) and the certificate says nothing. A prior rewritten after seeing \(S\) depends on \(S\), so in move 2 its weights can no longer be pulled out of the average over \(S\). Then nothing says \(\mathbb E_S[\Phi(S)] \le m\). Honest fixes: give every hypothesis some trust in advance, as the team’s 1% over the whole dial does, or write the new prior and draw new labels.
:::

**Question 2.** Why is Markov’s inequality applied to an average over the prior and not over the posterior? And why does the proof use the positive part of the gap, not the gap itself?

::: fold Check your answer to question 2
Hoeffding, and the swap of the two averages in move 2, need weights and hypotheses fixed before \(S\). A posterior’s weights may depend on \(S\). The transfer to every \(Q\) comes later, in move 3, through an inequality with no chance in it. As for the positive part: the moment lemma needs a variable that is never negative and whose upper tail we control. \(\Delta(h)^2\) is also large when \(\Delta(h)\) is very negative, which the one-sided Hoeffding bound says nothing about. Since \(\Delta \le \Delta^+\), the ceiling survives.
:::

**Question 3.** On the five round thresholds, use a flat prior, \(1/5\) each, and put half the posterior on 0.60 and half on 0.65. With this week’s 650 labels (\(L_S\) is 0.0415 and 0.0431) and \(\delta = 0.05\), compute \(D(Q\|P)\), \(L_S(Q)\) and the certificate. Then do the same posterior under the team’s prior, 1, 2, 4, 2, 1 chips out of 10.

::: fold Check your answer to question 3
Flat: \(D = \log(0.5/0.2) = 0.9163\), \(L_S(Q) = 0.0423\), margin \(\sqrt{(0.9163 + 9.4727)/1298} = 0.0895\), certificate 0.1318. Team: \(D = 0.5\log(0.5/0.4) + 0.5\log(0.5/0.2) = 0.5697\), certificate 0.1303. The team had already given those two thresholds 0.6 of its trust, against 0.4, so less belief had to move.
:::

### What people get wrong

**“The posterior has to be Bayes’ posterior.”** It doesn’t. The theorem holds for every distribution over the class, and Bayes’ rule appears nowhere in the proof. The guarantee is pure PAC.

**“A mix that draws one rule per message makes fewer mistakes than its best member.”** Its true risk is an average of theirs, so it never does. The committee’s 0.0296 is above 0.02, the risk of the perfect threshold. What such a mix can lower is the certificate.

**“If the data show the prior was wrong, fix the prior.”** Then it is no longer a prior, and move 2 breaks. Keep it, move the posterior, and pay.

Two more, that you’ve already seen in folds: PAC-Bayes doesn’t always beat the older bounds (against a bound on a single hypothesis with the same trust, it is slightly looser), and a hypothesis with zero prior trust isn’t expensive, it’s unusable.

::: fold A picture of the trade: accurate against cheap
Squeezing the window lowers the empirical risk and raises the margin, so their sum, the certificate, is lowest somewhere in between. The prior as its own posterior pays nothing and certifies 0.1348; the single best threshold pays 18.4 and certifies 0.1635; the window under a flat prior pays \(\log 25 = 3.22\) and certifies 0.1283.

[[diagram:tradeoff]]

```python
from math import log, sqrt
def certificate(L, D, m=650, delta=0.05):
    return L + sqrt((D + log(m / delta)) / (2 * (m - 1)))
w = 0.99 / 10**8 + 0.01 / 10**9
print(round(certificate(0.0294, log(1 / 0.3964)), 4))
print(round(certificate(0.0294, log(1 / 0.04)), 4))
print(round(certificate(0.0169, log(1 / w)), 4))
print(round(certificate(0.0494, 0), 4))
```

It prints `0.1189`, `0.1283`, `0.1635` and `0.1348`.

[[diagram:prior-posterior]]
:::

### The course’s last problems

Pencil and Python. Try each before you open it.

**Problem 1: a two-sided certificate.** The proof bounded the true risk from above only. Let \(X\) be a random variable, of either sign, with \(\mathbb P[|X| \ge \varepsilon] \le 2e^{-2m\varepsilon^2}\) for every \(\varepsilon > 0\), with \(m \ge 2\). Show that \(\mathbb E[e^{2(m-1)X^2}] \le 2m - 1\). Use it to prove that with probability at least \(1 - \delta\), every posterior satisfies

\[ \big|L_{\mathcal D}(Q) - L_S(Q)\big| \le \sqrt{\frac{D(Q\|P) + \log\frac{2m-1}{\delta}}{2(m-1)}}. \]
Tip: The true risk and the label risk are within this margin of each other, in both directions.

::: fold Check your answer to problem 1
Copy the moment lemma with \(Y = e^{2(m-1)X^2}\): now \(Y > t\) exactly when \(|X| > \varepsilon\), the tail has an extra 2, and the integral gives \(1 + 2(m-1) = 2m - 1\). Two-sided Hoeffding gives each gap \(\Delta(h)\) that tail. So with \(\Phi = \mathbb E_{h\sim P}[e^{2(m-1)\Delta(h)^2}]\) we get \(\mathbb E_S \Phi \le 2m - 1\), and by Markov \(\Phi < (2m-1)/\delta\) with probability at least \(1 - \delta\). Change of measure with \(g = 2(m-1)\Delta^2\) (bounded, since \(|\Delta| \le 1\)) covers every \(Q\). If \(D(Q\|P)\) is infinite there is nothing to prove. Otherwise finish with \(|\mathbb E_Q \Delta| \le \mathbb E_Q |\Delta|\) and Jensen for the square, \((\mathbb E_Q|\Delta|)^2 \le \mathbb E_Q[\Delta^2]\).
:::

**Problem 2: a single hypothesis, compared.** Take a finite class, the uniform prior, and all the posterior on the hypothesis \(h_S\) a learner returns. Compare the theorem’s certificate with lesson 4’s, \(L_S(h_S) + \sqrt{\log(2|\mathcal H|/\delta)/(2m)}\). Prove that for every \(m \ge 2\) the PAC-Bayes margin is at least as large, and find out when the two are close.

::: fold Check your answer to problem 2
The squared margins are \((\log|\mathcal H| + \log(m/\delta))/(2(m-1))\) and \((\log|\mathcal H| + \log(2/\delta))/(2m)\). For \(m \ge 2\) the first has the larger top and the smaller bottom. The two are close when \(\log(m/2)\) is small next to \(\log|\mathcal H| + \log(2/\delta)\). The ratio of margins for a billion hypotheses is 1.11 at \(m = 650\) and 1.24 at a million; for 5 hypotheses it is 1.45 at 650. For a fixed class it never tends to 1.
:::

**Problem 3: Occam for a committee.** Take a prefix-free description language and the prior \(P(h) = 2^{-|h|}/K\) from the older certificates. Let \(A\) be any nonempty set of hypotheses, chosen after seeing the labels, and \(Q_A\) the prior restricted to \(A\). Prove a certificate for \(Q_A\) whose price is at most \(\log 2\) times the bits of the *shortest* member of \(A\). What happens when you add long hypotheses to a committee that already holds a short one?

::: fold Check your answer to problem 3
By Kraft \(K \le 1\), so \(P(h) \ge 2^{-|h|}\). The lemma gives \(D(Q_A\|P) = \log(1/P(A))\), and \(P(A) \ge P(h)\) for every \(h\) in \(A\). So the price is at most \(\min_{h \in A} |h| \log 2\), and the certificate holds for every such \(A\) at once. Adding long hypotheses never raises the price, since \(P(A)\) only grows. It barely moves \(Q_A\) when their prior weight is tiny next to \(P(A)\), and whether it helps depends on their empirical risk.
:::
