# Model Selection and Validation

## Stop peeking

“I’ve got a pull request,” says your teammate, and this one comes with a number.

The boosted filter of lesson 10a learns one **decision stump**, a rule that looks at a single feature, in every round. After \(T\) rounds it’s a weighted vote of \(T\) stumps. Lesson 10b showed that \(T\) is a dial: too few rounds and the vote is too crude, too many and it starts learning the accidents of your training messages. So where do you set it?

Her answer is the sensible one. Users had labelled 300 messages. She trained on 100 of them and locked the other 200 away as a **test set**: messages the learner never sees while it trains. Then she ran 60 rounds of boosting, which gives you sixty filters, one after each round, and she scored all sixty on those 200.

The filter after 11 rounds did best, with 33 mistakes out of 200. “16.5% error on held-out mail.” Everybody nodded, and it shipped.

A month later the complaints add up to a filter that’s wrong on about 21% of the mail.

And here’s the strange part. Nobody trained on a test message. The 200 were picked at random, before training began. So where did four and a half points of error come from?

Picking a filter like this, among learners or among settings of one learner, using the data itself, is called **model selection**.

You can find out, because our mail room for this lesson is a simulation. Messages have 20 yes/no features. Seven of them are warning signs, and a message is junk when at least four of the seven are present, except that one label in ten is flipped, because people click carelessly. No filter at all can be wrong less than 10% of the time here (that floor is the **Bayes risk**). And for any filter we can compute the **true risk** exactly: the chance that it mislabels the next message to arrive.

## Two coins and one test message

Let’s shrink it until you can count it on your fingers. You have two rules, and each one is wrong on exactly half of all mail. Two coins, really, and their mistakes have nothing to do with each other. You have **one** test message. You keep whichever rule does better on it (either one, on a tie) and you report its score.

::: guess
On average, what error rate does your report show?

- 50%: That’s the truth about both rules. But you don’t report a rule you chose in advance, you report the winner.
+ 25%: Yes. Here are all the ways it can go.
- 0%: Often, but not always. Sometimes both rules miss.

---

There are four equally likely outcomes:

| rule A on the message | rule B on the message | winner’s test error |
|---|---|---|
| right | right | 0 |
| right | wrong | 0 |
| wrong | right | 0 |
| wrong | wrong | 1 |

The average is \(1/4\). Whichever rule wins, it’s wrong on **half** of new mail. Nobody cheated, and the report says a quarter.
:::

Toss in a third coin and the report is wrong only when all three miss: \(1/8\). Every rule you add makes the report look better, while no rule gets any better.

You’ve met this before. It’s the **winner’s curse** of lesson 4, where the best-looking rule on the dashboard was the most flattered one. Now scale it up to your teammate’s size: sixty rules, each truly wrong on 20% of mail, independent of each other, and 200 test messages. Python can work out exactly what the winner reports on average:

```python
from math import comb

def tail(k, n, p):
    """Chance that one rule makes k mistakes or more."""
    return sum(comb(n, i) * p**i * (1 - p)**(n - i)
               for i in range(k, n + 1))

n, p, r = 200, 0.2, 60
winner = sum(tail(k, n, p) ** r
             for k in range(1, n + 1)) / n
one_lucky = 1 - tail(34, n, p)
print(round(winner, 3))
print(round(one_lucky, 3),
      round(1 - (1 - one_lucky) ** r, 4))
```

It prints `0.137`, then `0.124 0.9996`. All sixty are 20% filters, and the winner reports 13.7% on average. One filter on its own makes 33 mistakes or fewer only 12.4% of the time. Among sixty, at least one does so 99.96% of the time.

The line for `winner` works like this. The smallest count is at least \(k\) only if **all** sixty counts are at least \(k\), so that chance is `tail` to the power 60. Adding those chances up over every \(k\) gives the average of the smallest count (the fold below shows why).

::: /guess

Your teammate’s sixty filters are nowhere near independent, since the filter after 11 rounds and the filter after 12 share eleven stumps. So her gap is milder. The machinery is the same. Here are all sixty of them:

[[diagram:winner]]

The truly best filter is \(T = 9\), with true risk 0.200. The test set picked \(T = 11\) (it tied with \(T = 23\), and she took fewer rounds). From \(T = 9\) on, the true risks lie close together, between 0.200 and 0.249, while the test errors of those same filters jump between 0.165 and 0.235.

Now look closer: **all sixty** filled dots sit below their true risk, by 0.028 on average. These 200 messages happened to be easy, for every filter at once. That’s one helping of luck. The filter she picked sits 0.043 below its truth: picking the lowest dot adds a second helping. Fresh test sets get rid of the first on average, and never the second.

Was it just that one test set? Keep the same sixty filters, hand them fresh test sets of 200 messages, thousands of them, and let her procedure pick a winner on each. The winner reports 0.189 on average, its true risk averages 0.211, and the truth is above the report on about 78% of the draws. That second helping isn’t bad luck. It’s the procedure.

::: fold Nine of the sixty filters, and how the average was computed
\(h_T\) is the filter after \(T\) rounds. Its **empirical risk** \(L_S(h_T)\) is the share of the 100 training messages it gets wrong, and \(L_{\mathcal D}(h_T)\) is its true risk, where \(\mathcal D\) is the distribution incoming mail is drawn from.

| rounds \(T\) | empirical risk \(L_S\) | test error | true risk \(L_{\mathcal D}\) |
|---|---|---|---|
| 1 | 0.27 | 0.355 | 0.375 |
| 4 | 0.23 | 0.290 | 0.300 |
| 8 | 0.14 | 0.225 | 0.238 |
| 9 | 0.12 | 0.180 | 0.200 |
| 11 | 0.15 | **0.165** | 0.208 |
| 16 | 0.13 | 0.205 | 0.231 |
| 23 | 0.13 | **0.165** | 0.227 |
| 32 | 0.13 | 0.220 | 0.239 |
| 60 | 0.15 | 0.220 | 0.247 |

**The identity in the code.** Let \(N\) be a count that takes values \(0, 1, \dots, n\). Then \(\mathbb E[N]\), its long-run average, equals \(\sum_{k \ge 1} \mathbb P[N \ge k]\): add up, over every level \(k\), the chance of reaching it. A count of 2 is reached at level 1 and at level 2, so it’s counted twice, which is what it should weigh. Check it on one rule of risk 0.2 and two messages: the average number of mistakes is \(2 \times 0.2 = 0.4\). The chance of at least one mistake is \(1 - 0.8^2 = 0.36\), the chance of two is \(0.2^2 = 0.04\), and \(0.36 + 0.04 = 0.4\).

For the winner, \(N\) is the smallest of 60 independent counts, and \(\mathbb P[N \ge k]\) is `tail(k, n, p) ** r`.
:::

The pigeon from lesson 1, for the record, would ship it. Now try the team’s procedure yourself.

[[lab]]

So the test set did two jobs at once: it chose the filter, and then it graded the filter it chose. There are two ways out. You can stop measuring, and let a theorem choose. Or you can keep measuring, but on messages that chose nothing.

## Could a theorem choose for you?

Couldn’t lesson 7a’s ladder pick \(T\) with no test set at all? Put the votes of \(d\) stumps on rung \(d\), and take the rule with the smallest **training error plus margin**, where richer rungs pay a wider margin: **structural risk minimization** (SRM). On paper it works. With 100 training messages, though, and generous constants, the margin for 5 rounds is 0.58, more than a coin gets wrong. True, and useless here.

::: fold The SRM bound: statement, proof, and the numbers above
**The setting.** The classes are \(\mathcal H_1, \mathcal H_2, \mathcal H_3, \dots\). For the boosted filter, \(\mathcal H_d\) is the class of weighted votes of \(d\) stumps, which lesson 10b wrote \(L(B, d)\). (For a polynomial fitted to points, \(\mathcal H_d\) would be the polynomials of degree at most \(d\).) Lesson 4’s **uniform convergence** says that with enough examples, whatever the distribution \(\mathcal D\), every \(h\) in a class has \(|L_S(h) - L_{\mathcal D}(h)| \le \varepsilon\) at the same time, except with probability at most \(\delta\). The number of examples it takes is the **sample complexity** \(m^{\mathrm{UC}}_{\mathcal H}(\varepsilon, \delta)\).

We assume that a single number \(g(d)\) says how rich class \(d\) is, where \(g: \mathbb N \to \mathbb R\) is increasing and \(\mathbb N = \{1, 2, 3, \dots\}\):

::: formula
\[ \part{need}{m^{\mathrm{UC}}_{\mathcal H_d}(\varepsilon, \delta)} \le \frac{\part{rich}{g(d)} \, \part{conf}{\log(1/\delta)}}{\part{acc}{\varepsilon^2}}. \]

```python
from math import log

g_d, eps, delta = 5, 0.1, 0.05
conf = <<conf|log(1 / delta)>>
ceiling = <<rich|g_d>> * <<conf|conf>> / <<acc|eps**2>>
print(round(conf, 1), <<need|round(ceiling)>>)
```

```text
3.0 1498
```

- conf: The price of confidence, a natural logarithm. It grows slowly.
  Here: \(\log 20 \approx 3.0\). Ten times less risk adds only 2.3.
- rich: The richness of class \(d\).
  Here: take \(g(d) = 5\).
- acc: The accuracy, squared. Half the \(\varepsilon\) costs four times the examples.
  Here: \(0.1^2 = 0.01\).
- need: The number of examples that class \(d\) needs. The \(\le\) says the right side is a ceiling: it may need fewer.
  Here: at most about 1,498.
- all: Class \(d\) is accurate to within \(\varepsilon\), except with probability \(\delta\), once it has this many examples.
  Here: \(5 \times 3.0 / 0.01 \approx 1{,}498\).
:::

For binary classification and \(\delta \le 1/e\), you can take \(g(d)\) to be a universal constant times \(\mathrm{VCdim}(\mathcal H_d) + 1\), from lesson 6a’s fundamental theorem. (Then keep \(\delta\) in the bound below under 0.6, so that every class’s share stays under \(1/e\).) For the boosting classes, \(g\) grows with \(d\).

**Proposition (the structural risk minimization bound).** Under that assumption, for every \(\delta \in (0, 1)\), with probability at least \(1 - \delta\) over \(S \sim \mathcal D^m\), for every \(d \in \mathbb N\) and every \(h \in \mathcal H_d\),

::: formula
\[ \begin{aligned} \part{true}{L_{\mathcal D}(h)} &\le \part{emp}{L_S(h)} \\ &\quad + \part{root}{\sqrt{\frac{\part{rich}{g(d)}\left(\part{conf}{\log(1/\delta)} + \part{rung}{2\log d} + \part{const}{\log(\pi^2/6)}\right)}{\part{m}{m}}}}. \end{aligned} \]

```python
from math import log, pi, sqrt

L_S, d, m, delta = 0.27, 1, 100, 0.05
g = d
conf = <<conf|log(1 / delta)>>
rung = <<rung|2 * log(d)>>
const = <<const|log(pi**2 / 6)>>
margin = <<root|sqrt(<<rich|g>> * (conf + rung + const) / <<m|m>>)>>
ceiling = <<emp|L_S>> + margin
print(round(margin, 2), <<true|round(ceiling, 2)>>)
```

```text
0.19 0.46
```

- conf: The confidence price from the assumption.
  Here: \(\log 20 \approx 3.0\).
- rung: The extra price of class \(d\) getting a smaller share of \(\delta\).
  Here: \(2 \log 1 = 0\).
- const: A small constant that comes from how the shares add up.
  Here: about 0.5.
- rich: The richness of the class.
  Here: \(g(1) = 1\).
- m: The number of training examples.
  Here: 100.
- root: The margin of class \(d\), also called its **complexity term**.
  Here: \(\sqrt{3.5/100} \approx 0.19\).
- emp: The empirical risk, the share of the training examples \(h\) gets wrong.
  Here: one stump, 0.27.
- true: The true risk, which the sum caps.
  Here: at most 0.46.
- all: Every rule in every class has a true risk no larger than its empirical risk plus a margin that grows with its class.
  Here: \(0.27 + 0.19 = 0.46\).
:::

*Proof.* Turn the sample complexity into an accuracy, give each class its own share of \(\delta\), and add the shares up.

::: steps
**The accuracy of one class.** Fix \(d\) and a confidence \(\delta_d\), and set \(\varepsilon_d = \sqrt{g(d)\log(1/\delta_d)/m}\). (If \(\varepsilon_d \ge 1\) there’s nothing to prove for this class, since losses lie between 0 and 1.) Rearranged, \(g(d)\log(1/\delta_d)/\varepsilon_d^2 = m\), so \(m^{\mathrm{UC}}_{\mathcal H_d}(\varepsilon_d, \delta_d) \le m\). Call \(F_d\) the bad event that some \(h \in \mathcal H_d\) has \(|L_S(h) - L_{\mathcal D}(h)| > \varepsilon_d\). Then \(\mathbb P[F_d] \le \delta_d\).
Why: \(m\) examples are enough for accuracy \(\varepsilon_d\), by the assumption.

**The shares.** Take \(\delta_d = w(d)\,\delta\) with weights \(w(d) = \frac{6}{\pi^2 d^2}\). Class 1 gets 0.0304 of \(\delta = 0.05\), class 2 gets 0.0076, class 3 gets 0.0034.
Why: there are infinitely many classes, so each can’t have all of \(\delta\). These weights add up to exactly 1, because \(\sum_{d \ge 1} 1/d^2 = \pi^2/6\).

**Add them up.** With \(\bigcup_d F_d\) the event that at least one class fails,
\[ \mathbb P\Big[\bigcup_{d} F_d\Big] \le \sum_{d} \mathbb P[F_d] \le \sum_d w(d)\,\delta = \delta. \]
Tip: The chance that at least one class goes wrong is no bigger than all their chances added up, and the shares of \(\delta\) were picked so that the total is \(\delta\).
Why: the union bound of lesson 2, then \(\mathbb P[F_d] \le w(d)\,\delta\), then the weights adding to 1.

**Write out the margin.** Outside that event, every class \(d\) and every \(h \in \mathcal H_d\) satisfy \(L_{\mathcal D}(h) \le L_S(h) + \varepsilon_d\). Since \(1/\delta_d = \pi^2 d^2/(6\delta)\), we get \(\log(1/\delta_d) = \log(1/\delta) + 2\log d + \log(\pi^2/6)\).
Why: the logarithm of a product is the sum of the logarithms.
:::

\(\blacksquare\)

SRM picks the pair \(d\), \(h \in \mathcal H_d\) with the smallest right-hand side:

[[diagram:srm]]

Here are the complexity terms with \(g(d) = d\) and \(\delta = 0.05\):

```python
from math import log, pi, sqrt

def srm_term(d, m, delta=0.05):
    return sqrt(d * (log(1 / delta) + 2 * log(d)
                     + log(pi**2 / 6)) / m)

for m in (100, 1000):
    print(m, [round(srm_term(d, m), 2) for d in (1, 5, 10, 20)])
```

It prints:

```
100 [0.19, 0.58, 0.9, 1.38]
1000 [0.06, 0.18, 0.28, 0.44]
```
:::

## Mail that chose nothing

So measure instead. The rule of the game is short: **to learn how good a filter is, show it messages it had no hand in, and count.** Had your teammate fixed the 11-round filter \(h_{11}\) before looking at any test message, its 33 mistakes in 200 would have been an honest measurement.

Fresh messages that you set aside for this are called a **validation set** \(V\), and the share of mistakes a rule makes on them is its **validation risk** \(L_V(h)\). In practice you shuffle your labelled messages and hold some out before training, which is why you’ll also hear **hold-out set**. Her 200 test messages were playing exactly this part.

How far off can such a count be? In this lesson a **margin** always means that: how far the measured number may be from the truth. For one rule fixed in advance, Hoeffding’s inequality from lesson 4 answers: **with probability at least \(1 - \delta\), its validation risk is within \(\sqrt{\log(2/\delta)/(2m_v)}\) of its true risk**, where \(m_v\) is the number of validation messages. With 200 messages and \(\delta = 0.05\), that margin is 0.096: about ten points either way.

Two conditions come with it. The loss of each message lies between 0 and 1 (ours is 1 for a mistake, 0 otherwise), and \(V\) is drawn **independently of \(h\)**. And notice what’s missing: the learner, the class, the size of the training sequence. A sixty-round vote and a lookup table get the same margin.

The second condition is the one the team broke. \(h_{11}\) wasn’t fixed before \(V\). It was picked **because of** \(V\). Those 200 messages are no longer a fresh draw for it: they’re a draw on which it’s known to have done at least as well as fifty-nine rivals.

[[diagram:holdout]]

::: fold The exact definition, Hoeffding, and the proof in six steps
**Definition (validation set).** A **validation set** is a sequence \(V = ((x_1, y_1), \dots, (x_{m_v}, y_{m_v}))\) of \(m_v\) examples drawn i.i.d. from \(\mathcal D\), independently of the training sequence \(S\). (I.i.d.: each from the same \(\mathcal D\), none influencing another. It’s really a sequence, but everyone says set. Shuffling one i.i.d. pool of labelled messages and cutting it in two is the same as drawing \(S\) and then an independent \(V\).) The **validation risk** of a hypothesis is its average loss on \(V\):

::: formula
\[ \part{risk}{L_{\part{who}{V}}(h)} = \part{div}{\frac{1}{m_v}} \part{sum}{\sum_{i=1}^{m_v}} \part{loss}{\ell\big(h, (x_i, y_i)\big)}. \]

```python
<<who|V = [(0, 1)] * 33 + [(0, 0)] * 167>>
h = lambda x: 0
total = <<sum|sum(<<loss|h(x) != y>> for x, y in V)>>
L_V = <<div|total / len(V)>>
print(len(V), <<risk|L_V>>)
```

```text
200 0.165
```

- loss: What \(h\) pays on one example. With the 0-1 loss of lesson 3, that’s 1 for a mistake and 0 otherwise.
  Here: \(h\) says keep, and 33 of the messages are junk.
- sum: Add the losses over all the validation examples.
  Here: 33.
- div: Divide by how many there are.
  Here: \(33 / 200\).
- who: The subscript says which messages are being scored. The code makes up 200 of them so that there are exactly 33 mistakes.
  Here: \(V\), with \(m_v = 200\).
- risk: The validation risk.
  Here: 0.165.
- all: The average loss of \(h\) on the held-out examples.
  Here: 0.165.
:::

Using \(L_V\) of the learner’s output to estimate its true risk is called **validation**.

**Hoeffding’s inequality** (lesson 4). An average of many independent, bounded numbers rarely strays far from its mean. Let \(\theta_1, \dots, \theta_n\) be i.i.d. random variables with values in \([a, b]\) and mean \(\mu\). Then for every \(\varepsilon > 0\),

::: formula
\[ \part{prob}{\mathbb P}\Big[\part{miss}{\Big|\part{avg}{\frac{1}{n}\sum_{i=1}^n \theta_i} - \mu\Big| > \varepsilon}\Big] \le \part{bound}{2\exp\Big(\part{power}{-\frac{2n\varepsilon^2}{(b - a)^2}}\Big)}. \]

```python
from math import comb, exp

n, mu, eps, a, b = 200, 0.2, 0.1, 0, 1
power = <<power|-2 * n * eps**2 / (b - a)**2>>
bound = <<bound|2 * exp(power)>>
exact = <<prob|sum(comb(n, k) * mu**k * (1 - mu)**(n - k)
            for k in range(n + 1)
            if <<miss|abs(<<avg|k / n>> - mu) > eps>>)>>
print(round(bound, 4), f"{exact:.1e}")
```

```text
0.0366 3.2e-04
```

- avg: The average of the \(n\) numbers \(\theta_i\) (theta). Here each is one test message’s loss, 0 or 1, so the average is the test error.
  Here: \(k\) mistakes in 200 give \(k/200\).
- miss: The bad event: the average misses the mean \(\mu\) (mu) by more than \(\varepsilon\).
  Here: a test error below 0.1 or above 0.3, when the truth is 0.2.
- prob: Its probability. For 0-or-1 losses the code can add it up exactly, with binomial chances.
  Here: 0.00032.
- power: More numbers or a looser \(\varepsilon\) make this more negative.
  Here: \(-2 \times 200 \times 0.01 = -4\).
- bound: \(\exp(x)\) means \(e^x\). This is the ceiling Hoeffding gives.
  Here: \(2e^{-4} \approx 0.037\).
- all: The chance of straying by more than \(\varepsilon\) is at most this, and it shrinks exponentially in \(n\).
  Here: at most 0.037, in truth far less.
:::

**Theorem (the hold-out guarantee).** Let \(h\) be a hypothesis and let the loss take values in \([0, 1]\). Let \(V\) be a validation set of size \(m_v\), drawn independently of \(h\). Then for every \(\delta \in (0, 1)\), with probability at least \(1 - \delta\) over the choice of \(V\),

\[ |L_V(h) - L_{\mathcal D}(h)| \le \sqrt{\frac{\log(2/\delta)}{2 m_v}}. \]
Tip: The error you measure on the validation set is close to the error on new mail, and the more validation examples you have, the closer it has to be. A very unlucky validation set can break this, but that's rare.
Formal: With probability at least \(1 - \delta\) over \(V\), for one hypothesis chosen without looking at \(V\) and a loss in \([0, 1]\).

*Proof.* The hypothesis usually comes out of a learner, \(h = A(S)\), so it’s random too. The whole proof is about handling that with care.

::: steps
**Freeze the hypothesis.** Condition on the training sequence, \(S = s\) (and on any coin flips the learner makes).
Why: given that, \(h = A(s)\) is one fixed function.

**The validation set doesn’t notice.** Given \(S = s\), the examples of \(V\) are still i.i.d. from \(\mathcal D\).
Why: \(V\) was drawn independently of \(S\). This is the only place independence is used, and it’s the step that matters most.

**Losses are i.i.d. with the right mean.** Set \(\theta_i = \ell(h, (x_i, y_i))\). They’re i.i.d., lie in \([0, 1]\), and their average is \(L_V(h)\).
Why: with \(h\) fixed, \(\theta_i\) depends on the \(i\)-th example only, and \(\mathbb E[\theta_i] = \mathbb E_{z \sim \mathcal D}[\ell(h, z)] = L_{\mathcal D}(h)\), the definition of true risk.

**Hoeffding, conditionally.** With \(a = 0\), \(b = 1\) and \(n = m_v\), and reading the bar as “given that”,
\[ \mathbb P\left[\,|L_V(h) - L_{\mathcal D}(h)| > \varepsilon \,\middle|\, S = s\right] \le 2 e^{-2 m_v \varepsilon^2}. \]
Tip: With the training data held fixed, a validation score that misses the true error by more than \(\varepsilon\) is unlikely, and it gets much more unlikely with each validation example you add.
Formal: Hoeffding’s inequality, conditioned on \(S = s\).
Why: step 3 gives exactly what Hoeffding asks for.

**Unfreeze.** The same bound holds without the condition.
Why: the bound doesn’t depend on \(s\). The unconditional probability is the average of the conditional ones over \(S\) (the law of total probability), and an average of numbers that are each at most \(2e^{-2m_v\varepsilon^2}\) is at most that.

**Solve for \(\varepsilon\).** Setting \(2e^{-2m_v\varepsilon^2} = \delta\) gives \(\varepsilon = \sqrt{\log(2/\delta)/(2m_v)}\).
Why: that is the margin that fails with probability at most \(\delta\).
:::

\(\blacksquare\)
:::

::: fold How sharp is it, against the exact chance and against lesson 6a?
For a rule of true risk 0.2 and 500 validation messages, compare the margin with the exact binomial chance of missing by more than it:

```python
from math import comb, log, sqrt

L_D, m_v, delta = 0.2, 500, 0.05
eps = sqrt(log(2 / delta) / (2 * m_v))
fail = sum(comb(m_v, k) * L_D**k * (1 - L_D)**(m_v - k)
           for k in range(m_v + 1)
           if abs(k / m_v - L_D) > eps)
print(round(eps, 4), round(fail, 4))
```

It prints `0.0607 0.0007`. The theorem allows a failure chance of 0.05, and the real one is 0.0007. Hoeffding is cautious, and it never lies.

Now against training data. Say \(h\) comes from ERM (lesson 2: return a rule of the class with the fewest training mistakes) over a class of VC dimension \(d\). Lesson 6a gives \(L_{\mathcal D}(h) \le L_S(h) + C\sqrt{(d + \log(1/\delta))/m}\) for a universal constant \(C\). The hold-out guarantee gives \(L_{\mathcal D}(h) \le L_V(h) + \sqrt{\log(2/\delta)/(2m_v)}\). Take 1,000 messages for each, halfspaces over our 20 features (\(d = 21\), lesson 9a), and, very generously, \(C = 1\):

```python
from math import log, sqrt

m, d, delta, C = 1000, 21, 0.05, 1
vc_term = C * sqrt((d + log(1 / delta)) / m)
holdout_term = sqrt(log(2 / delta) / (2 * m))
print(round(vc_term, 3), round(holdout_term, 3))
```

It prints `0.155 0.043`. With validation sets about as large as the training sequence, the estimate is sharper by a factor that grows like the square root of the VC dimension. The price: these are labels your users gave you that the learner doesn’t get to train on.
:::

## Charge for every filter you compared

Now the good news: **choosing on a validation set is fine**, as long as the list of filters you compare is fixed before you look at it. What wasn’t fine was printing the winner’s score as if that filter had been fixed in advance, when they had compared sixty.

Call the filters you compare the **candidates**, \(h_1, \dots, h_r\). Each one gets an equal share \(\delta/r\) of the failure chance, just as the rungs got shares on the ladder. The union bound adds the shares back up to \(\delta\). So **with probability at least \(1 - \delta\), all \(r\) validation risks are close to the truth at the same time**, and “close” means this:

::: formula
\[ \part{dist}{|L_{\mathcal D}(h) - L_V(h)|} \le \part{root}{\sqrt{\frac{\part{cost}{\log(\part{share}{2r/\delta})}}{\part{div}{2 m_v}}}}. \]

```python
from math import log, sqrt

r, delta, m_v = 60, 0.05, 200
share = <<share|2 * r / delta>>
cost = <<cost|log(share)>>
margin = <<root|sqrt(cost / <<div|(2 * m_v)>>)>>
print(round(share), round(cost, 2), round(margin, 3))
```

```text
2400 7.78 0.139
```

- share: The number of candidates \(r\), divided by the failure chance. The 2 is for missing high or missing low.
  Here: \(2 \times 60 / 0.05 = 2{,}400\).
- cost: The price of confidence. With \(r = 1\) you get the hold-out guarantee back.
  Here: \(\log 2400 \approx 7.78\).
- div: The validation messages that pay for it.
  Here: \(2 \times 200 = 400\).
- root: The margin.
  Here: \(\sqrt{7.78/400} \approx 0.139\).
- dist (no code): The distance between a candidate’s true risk and what you measured. It holds for every candidate at once, so it holds for the one you pick.
  Here: no filter of the sixty is off by more than 0.139, unless the draw was a bad one.
- all: Every candidate’s validation risk is within the margin of its true risk, with probability at least \(1 - \delta\).
  Here: sixty candidates on 200 messages pay 0.139.
:::

So here’s the sentence the team could have written honestly: “With probability at least 95%, the true risk of the filter we chose is at most \(0.165 + 0.139 = 0.304\).” The truth was 0.208, well inside. The bare score still leans low, as a winner’s score does. What you can stand behind is the score **plus** the margin for all sixty.

::: guess
A keen colleague compares 1,000 filters instead of 60, on the same 200 messages. What happens to the margin?

- It gets about 17 times wider: There are about 17 times more filters, but \(r\) sits inside a logarithm.
- It gets about 4 times wider: That would be the square root of 17. The logarithm comes first.
+ It gets a little wider: Yes. From 0.139 to 0.163.

---

Here’s the margin at \(\delta = 0.05\), for validation sets of 200 and of 2,000:

```python
from math import log, sqrt

def margin(r, m_v, delta=0.05):
    return sqrt(log(2 * r / delta) / (2 * m_v))

for r in (1, 7, 60, 1000):
    print(r, round(margin(r, 200), 3), round(margin(r, 2000), 3))
```

It prints:

```
1 0.096 0.03
7 0.119 0.038
60 0.139 0.044
1000 0.163 0.051
```

Going from one candidate to a thousand doesn’t even double it. That’s a gift, and also a trap: try enough things against a small validation set and you’re overfitting again, this time to \(V\).
:::

There’s a second promise hiding in the first. Since no candidate is off by more than the margin, the winner on \(V\) can’t be much worse than the best one: **the candidate you pick is within two margins of the best candidate.** One margin for how much the winner was flattered, one for how much the best was slandered.

::: fold The theorem, its proof, and the two-margin chain
**Theorem (validation over a finite candidate set).** Let \(H = \{h_1, \dots, h_r\}\) be a set of hypotheses and let the loss take values in \([0, 1]\). Let \(V\) be a validation set of size \(m_v\), drawn independently of \(H\). Then for every \(\delta \in (0, 1)\), with probability at least \(1 - \delta\) over the choice of \(V\),

\[ \forall h \in H: \quad |L_{\mathcal D}(h) - L_V(h)| \le \sqrt{\frac{\log(2|H|/\delta)}{2 m_v}}. \]
Tip: Every candidate's validation score is close to its error on new mail, all of them at the same time, except for rare bad draws. Trying many more candidates widens the allowed gap only slowly.
Formal: A finite set of candidates, independent of \(V\), and a loss in \([0, 1]\). With probability at least \(1 - \delta\) over \(V\).

Here \(\forall h \in H\) reads “for every \(h\) in \(H\)”, and \(|H| = r\) counts the candidates. The candidates may come from learners trained on \(S\): then \(H\) depends on \(S\), and that’s fine, because \(V\) doesn’t.

*Proof.* Condition on \(H\), as in the first two steps of the hold-out proof: given \(H\), its members are fixed functions, and \(V\) is still i.i.d. from \(\mathcal D\). Set \(\varepsilon = \sqrt{\log(2r/\delta)/(2m_v)}\) and let \(B_j\) be the event that \(|L_V(h_j) - L_{\mathcal D}(h_j)| > \varepsilon\). Hoeffding, for one fixed \(j\), gives

\[ \mathbb P[B_j \mid H] \le 2e^{-2 m_v \varepsilon^2} = 2e^{-\log(2r/\delta)} = \frac{\delta}{r}. \]
Tip: The margin \(\varepsilon\) was chosen so that each candidate, taken alone, misses it with a chance of at most \(\delta\) divided by the number of candidates.

The events \(B_1, \dots, B_r\) are far from independent, since they’re all about the same \(V\), and the union bound doesn’t care:

\[ \mathbb P\Big[\bigcup_{j=1}^r B_j \,\Big|\, H\Big] \le \sum_{j=1}^r \frac{\delta}{r} = \delta. \]
Tip: The chance that at least one candidate misses the margin is at most the single chances added up: \(r\) shares of \(\delta / r\), which make \(\delta\).
Formal: The union bound, which needs no independence between the events.

Outside that union every candidate is within \(\varepsilon\). The bound doesn’t depend on \(H\), so averaging over \(H\) keeps it. \(\blacksquare\)

**The chain.** Write \(\hat h\) for the candidate with the smallest validation risk (this is ERM over \(H\), on \(V\)) and \(h^\circ\) for the candidate with the smallest true risk. When the theorem’s event holds,

\[ L_{\mathcal D}(\hat h) \le L_V(\hat h) + \varepsilon \le L_V(h^\circ) + \varepsilon \le L_{\mathcal D}(h^\circ) + 2\varepsilon. \]
Tip: On new mail, the candidate that won on the validation set is at most two margins worse than the best candidate.
Formal: Holds whenever every candidate is within \(\varepsilon\) on \(V\), so with probability at least \(1 - \delta\).

The first and last steps are the theorem, applied to \(\hat h\) and to \(h^\circ\). The middle one holds because \(\hat h\) has the smallest validation risk. In the team’s case, reading their test set as \(V\), \(\hat h = h_{11}\), \(h^\circ = h_9\), and each number is at least the one before:

```python
from math import log, sqrt

eps = sqrt(log(2 * 60 / 0.05) / (2 * 200))
L_V = {11: 0.165, 9: 0.180}
L_D = {11: 0.208, 9: 0.200}
print(L_D[11], round(L_V[11] + eps, 3),
      round(L_V[9] + eps, 3), round(L_D[9] + 2 * eps, 3))
```

It prints `0.208 0.304 0.319 0.479`.

The same picture with just seven candidates, rounds 6 to 12. Pretend those seven were all you ever meant to try: had you zoomed in there after looking, you’d pay for all sixty.

[[diagram:union]]
:::

## Look at the whole curve

Before you trust any winner, look at all the candidates at once. The **model-selection curve** plots, against \(T\), the empirical risk on the training messages and the validation risk. The one below uses the team’s 100 training messages and a new validation set of 1,000.

[[diagram:selection-curve]]

The empirical risk drops and then flattens, with a little wobble. The validation risk drops too, bottoms out around \(T = 9\), and climbs again: past that point each new stump fits accidents of the 100 messages. Training error flat or falling while validation error rises is **overfitting**, caught in the act.

The curve also tells you whether you searched in the right place. The grid \(\{1, 30, 60\}\) picks \(T = 30\), with true risk 0.242, and never learns that there was something much better. So start with a rough grid, plot, and zoom in where the action is. This matters even more for settings that are real numbers, which you can’t try one by one.

One catch. If you zoom after looking at \(V\), your candidates depend on \(V\), and the theorem doesn’t cover that. The repair here is easy: every filter you could have compared is one of \(h_1, \dots, h_{64}\), a list fixed by the training messages alone, before any score. So charge for all 64. **Pay for every candidate you might have compared**, not only the ones in your last grid.

::: fold The curve’s numbers, and three grids
| rounds \(T\) | 1 | 2 | 4 | 8 | 9 | 10 | 11 | 16 | 32 | 64 |
|---|---|---|---|---|---|---|---|---|---|---|
| \(L_S\) | 0.27 | 0.27 | 0.23 | 0.14 | 0.12 | 0.14 | 0.15 | 0.13 | 0.13 | 0.15 |
| \(L_V\) | 0.351 | 0.351 | 0.284 | 0.237 | 0.191 | 0.205 | 0.194 | 0.206 | 0.221 | 0.231 |
| \(L_{\mathcal D}\) | 0.375 | 0.375 | 0.300 | 0.238 | 0.200 | 0.209 | 0.208 | 0.231 | 0.239 | 0.249 |

The empirical risk wobbles instead of falling at every round because boosting minimizes a smooth stand-in for the 0-1 loss, not the 0-1 loss itself.

| Grid | Picks | True risk |
|---|---|---|
| 1, 30, 60 | \(T = 30\) | 0.242 |
| 1, 2, 4, 8, 16, 32, 64 | \(T = 16\) | 0.231 |
| 6, 7, …, 12 | \(T = 9\) | 0.200, the best of all 64 |
:::

## Three piles of labels

In most real work you cut your labelled messages into three piles:

1. a **training sequence**, which trains every candidate;
2. a **validation set**, which chooses among the candidates;
3. a **test set**, used **once**, at the very end, to report the true risk of the chosen one.

Sounds like a luxury? The validation set thinks so.

::: talk
**Validation:** I compare all the candidates and pick one. If the whole list was fixed before anybody saw a score, my margin covers every one of them, winner included. What are you for?

**Test:** That’s a big “if”. I check one filter, so I pay for one.

**Validation:** A logarithm. You’d spend a whole pile of labels to save that?

**Test:** And for the list that grows. The feature added after a bad score, the setting nudged because the last one looked close. Counting them afterwards won’t help: each was shaped by the scores before it.

**Validation:** And nobody has looked at yours.

**Test:** Once. Look at me twice and I’m one of you.
:::

Both are right. **If your whole list of candidates was fixed before anyone saw a score, one set can choose and report**, with the margin for all of them. Reuse is allowed if you pay for it: the team reused and didn’t pay. The third pile is for the day your ideas follow your scores, and its margin is cheap: it pays for one filter.

So with three piles you hold two promises. From the validation set, as long as the list was fixed beforehand: your pick is within two of its margins of the best candidate. From the test set, whatever happened before, as long as nobody looked at it: the number you report is within one small margin of the truth. Each can fail 5% of the time, so both hold at least 90% of the time.

::: fold The two promises in symbols
The chosen filter \(\hat h\) is within \(2\varepsilon_v\) of the best candidate, where \(\varepsilon_v = \sqrt{\log(2r/\delta)/(2m_v)}\) is the margin for \(r\) candidates, fixed in advance, on \(m_v\) validation messages. The test set had no part in training or choosing, so its error \(L_{\text{test}}(\hat h)\) is within \(\varepsilon_t = \sqrt{\log(2/\delta)/(2m_t)}\) of \(L_{\mathcal D}(\hat h)\), where \(m_t\) is its size. Each fails with probability at most \(\delta\), so by the union bound both hold with probability at least \(1 - 2\delta\).
:::

To budget labels, turn the margin around. **How many messages buy a margin of \(\varepsilon\) over \(r\) candidates?**

::: formula
\[ \part{m}{m} \ge \frac{\part{cost}{\log(2r/\delta)}}{\part{acc}{2\varepsilon^2}}. \]

```python
from math import ceil, log

def size_for(margin, r, delta=0.05):
    cost = <<cost|log(2 * r / delta)>>
    return <<m|ceil(cost / <<acc|(2 * margin**2)>>)>>

print(size_for(0.1, 7))
```

```text
282
```

- cost: The same price of confidence as before. Use \(r = 1\) for a test set.
  Here: seven candidates, \(\log 280 \approx 5.63\).
- acc: Twice the margin, squared. Half the margin costs four times the labels.
  Here: \(2 \times 0.1^2 = 0.02\).
- m: The labels you need. Round up, since you can’t label part of a message.
  Here: \(5.63/0.02\), so 282.
- all: The price of confidence, divided by twice the squared margin, is a number of labels that is enough.
  Here: 282 messages for a margin of 0.1 over seven candidates.
:::

## Fix the bug

Your manager has read about the 21%. This time she wants a number she can hold you to.

And the team is at it again. Somebody sees a score on the quick pile, drops a feature or changes a setting, and tries again. Nobody writes it down, and lesson 10b ended on exactly that: the choices nobody wrote down can’t be paid for at all. Writing them down afterwards wouldn’t help either, because each try followed a score.

This time you’re the one at the keyboard. The team’s quick pile of 30 is a validation set. Anything you lock away before you start is a test set: opened once.

[[lab-act2]]

## Shipped

::: recap
- A set that **chose** a filter flatters it. The best score among many is part skill, part luck.
- Measured on messages that had no hand in it, one rule’s risk is off by at most \(\sqrt{\log(2/\delta)/(2m)}\), except with probability \(\delta\).
- Comparing \(r\) candidates on one set costs \(\log(2r/\delta)\) in place of \(\log(2/\delta)\), and the winner is within twice that margin of the best candidate.
- Picking by training error alone favors the richest candidate, so something else has to decide.
- Train on one pile, choose on a second. Report from the second only if your whole list of candidates was fixed before anyone looked at it, and you pay for all of them. Otherwise report once from a third.
:::

## The curve that won’t come down

Your teammate is back, and this time she’s brought a chart. It’s the halfspace filter from lesson 9a, the one that weighs word counts, and she has been watching its training error. It’s high, and it stays high.

“I’ve run it longer, I’ve restarted it, it won’t come down. And it’s not the mail: there’s every reason to think a much better halfspace exists.”

Then either the class isn’t what she thinks, or the learner isn’t doing ERM. It isn’t. No straight cut separates this mail perfectly, and finding the halfspace with the **fewest** training mistakes is computationally hard. So her code runs a shortcut and hopes.

What if, instead of counting mistakes, the learner minimized something shaped like a bowl, where you can walk to the bottom and **check** that you’re there? That’s the next lesson: convexity.

**That’s the end of this one.** What follows is for the day your labels run out, or the number comes back bad: two short stories, read either or neither.

## If you have no labels to spare

Three piles assume you can afford them. When labels are scarce, holding a fifth of them out means training on a fifth less. **k-fold cross validation** gets an estimate without giving any up.

Cut the training sequence \(S\), of \(m\) examples, into \(k\) equal parts \(S_1, \dots, S_k\) called **folds** (assume \(k\) divides \(m\)). For each fold \(i\), train on all the others and count the mistakes on fold \(i\). Then average the \(k\) errors. The extreme case, where every fold is a single message (\(k = m\)), is called **leave-one-out**.

[[diagram:kfold]]

To choose a setting, say the number of rounds, do that for every setting you’re considering, take the one with the smallest average, and **retrain it on all of** \(S\).

::: fold The procedure in pseudocode
\(\Theta\) is the list of settings, \(A(S'; \theta)\) is the learner run on the messages \(S'\) with setting \(\theta\), and \(S \setminus S_i\) is “\(S\) without fold \(i\)”. \(\operatorname{argmin}\) returns the setting with the smallest error, not the error.

```
KFoldSelect(S, Θ, A, k):
  partition S into S_1, S_2, ..., S_k
  for each θ in Θ:
    for i = 1..k:
      h_{i,θ} ← A(S \ S_i; θ)
    error(θ) ← (1/k) · Σ_{i=1..k} L_{S_i}(h_{i,θ})
  θ* ← argmin_{θ in Θ} error(θ)
  return θ*, A(S; θ*)
```
:::

Watch it on 100 messages from a plainer mail room, where a message is junk when feature 1 is present and 10% of the labels are flipped. Two learners from lesson 1 compete: ERM over the twenty one-feature rules, and the memorizer. With five folds, each holds 20 messages and each run trains on the other 80.

```python
import random

rng = random.Random(2)
S = []
for _ in range(100):
    x = tuple(rng.randint(0, 1) for _ in range(20))
    S.append((x, x[0] ^ (rng.random() < 0.1)))
def risk(h, T):
    return sum(h(x) != y for x, y in T) / len(T)
def one_feature(T):
    j = min(range(20), key=lambda j: risk(lambda x: x[j], T))
    return lambda x: x[j]
def memorize(T):
    return lambda x, table=dict(T): table.get(x, 0)

k = 5
folds = [S[i * 20:(i + 1) * 20] for i in range(k)]
for A in (one_feature, memorize):
    errs = []
    for f in folds:
        rest = [z for g in folds if g is not f for z in g]
        errs.append(risk(A(rest), f))
    print(A.__name__, [round(e, 2) for e in errs],
          round(sum(errs) / k, 2))
```

It prints:

```
one_feature [0.05, 0.05, 0.15, 0.15, 0.0] 0.08
memorize [0.55, 0.4, 0.45, 0.5, 0.65] 0.51
```

The one-feature learner wins, as it should. Its true risk is 0.10, so 0.08 is close. And every message did double duty: four times as training, once as a test.

Is there a guarantee? Each single fold is an honest hold-out measurement, because that rule never saw that fold. But it measures a rule trained on fewer messages, and the one you ship is a different one, \(A(S; \theta^*)\). Cross validation usually works well in practice, and in general it can fail: the first problem below builds a learner whose leave-one-out estimate is off by exactly \(1/2\), every time. When it works isn’t fully understood. It’s known to give good estimates for local rules such as nearest neighbours (a result of Rogers and Wagner), and for stable learners, whose output barely moves when one example changes. You’ll meet both later on.

## If the honest number is bad

Say you did everything right: tuned on a validation set, reported from an untouched test set. And the number is bad. Before you change anything, draw a picture. Train on growing slices of your training messages (the first 10%, then 20%, and so on), and for each slice plot two numbers: the error on the slice, and the validation risk. These are **learning curves**. Which one is yours?

[[diagram:learning-curves]]

First, the memorizer: training error 0 and validation risk near \(1/2\) at every size. Nothing is being learned. Second, the rule that picks one feature, on a plainer mail room where one feature holds the answer: it has found it with 25 messages, and from 100 on both numbers sit at 0.10, which no rule in its class can beat.

Two names for the two things that can be wrong, both from lesson 5. The **approximation error** is what even the best rule in your class gets wrong: the class’s fault. The **estimation error** is how much worse your learner’s pick is than that best rule: the data’s fault. More messages shrink the second and do nothing to the first. A bigger class shrinks the first and tends to feed the second.

So, in order:

1. Settings to tune? Plot the model-selection curve first, and check you searched in the right region.
2. **Training error high?** More messages won’t help. Enlarge the class, replace it, or describe the messages with better features.
3. **Training error low, validation high?** Look at the learning curves. If validation is still falling, get more messages, or use a simpler class if you can’t.
4. If validation is stuck near \(1/2\), you have no evidence that the class holds anything good. More data would settle it in the end, but labels are expensive: try a simpler class first.
5. If both curves head for the same number and it’s still too high, that’s the approximation error: change the class or the features.

And check one thing that isn’t data or class: the optimization algorithm. All of this assumes your learner really returns a rule with the fewest training mistakes (ERM, lesson 2). A bug, or a shortcut around a hard search, breaks that. Some problems come with a condition you can check, which certifies that the optimizer reached the minimum. When the answer depends on a random starting point, restarting from several is a cheap test.

In general, when the approximation error is above zero, expect the training error to **rise** with more messages, since they’re harder to explain all at once, and the validation risk to **fall**. With a finite VC dimension and ever more messages, both head for the approximation error, so by extending the two curves you can guess it, or at least bracket it.

::: fold The two errors in symbols, and three pieces you can measure
Write \(h^*\) for a rule with the smallest true risk in the class \(\mathcal H\), so \(h^* \in \operatorname{argmin}_{h \in \mathcal H} L_{\mathcal D}(h)\), and \(h_S\) for what your learner returned. The approximation error is \(L_{\mathcal D}(h^*)\) and the estimation error is \(L_{\mathcal D}(h_S) - L_{\mathcal D}(h^*)\). On the plainer mail room, \(h^*\) is feature 1, with true risk 0.10. If the learner picks feature 3, a coin flip, the class is to blame for 0.10 and the data for the other 0.4.

The trouble is that you never see \(h^*\) or \(\mathcal D\). So split the true risk into pieces you **can** measure, here for the 11-round filter with the 1,000 validation messages of the curve above:

::: formula
\[ \begin{aligned} \part{true}{L_{\mathcal D}(h_S)} &= \part{top}{\big(L_{\mathcal D}(h_S) - L_V(h_S)\big)} \\ &\quad + \part{gap}{\big(L_V(h_S) - L_S(h_S)\big)} \\ &\quad + \part{emp}{L_S(h_S)}. \end{aligned} \]

```python
L_S, L_V, L_D = 0.15, 0.194, 0.208
top = <<top|L_D - L_V>>
gap = <<gap|L_V - L_S>>
total = top + gap + <<emp|L_S>>
print(round(top, 3), round(gap, 3), <<true|round(total, 3)>>)
```

```text
0.014 0.044 0.208
```

- emp: The empirical risk. When it’s large, the learner **underfits**.
  Here: the 11-round filter, 0.15.
- gap: Validation risk minus empirical risk. When it’s large, the learner **overfits**.
  Here: \(0.194 - 0.15 = 0.044\).
- top: True minus validation. The hold-out guarantee keeps it small, as long as \(V\) didn’t choose \(h_S\).
  Here: 0.014.
- true: The terms cancel in pairs, so the three add back up to the true risk. It’s only adding and subtracting the same things.
  Here: 0.208.
- all: True risk = a small measuring error + the overfitting gap + the training error.
  Here: \(0.014 + 0.044 + 0.15 = 0.208\).
:::

[[diagram:decomposition]]

One stump underfits: its empirical risk alone is 0.27. Sixty-four rounds overfit: no better than 11 rounds on the training messages, with nearly twice the gap (0.081 against 0.044).

Careful, though. These measurable pieces are **not** the estimation and approximation errors, and they can be badly different. Take a class of VC dimension \(d\) with approximation error \(1/4\), and fewer than \(d\) training messages that the class can label in every possible way. ERM reaches \(L_S(h_S) = 0\), and the approximation error is still \(1/4\).
:::

::: fold A large training error proves something: the proposition
**Proposition (a large empirical risk means a large approximation error).** If \(h_S\) is an ERM hypothesis over \(\mathcal H\) and the loss lies in \([0, 1]\), then with probability at least \(1 - \delta\) over \(S \sim \mathcal D^m\),

::: formula
\[ \part{approx}{L_{\mathcal D}(h^*)} \ge \part{emp}{L_S(h_S)} - \part{margin}{\sqrt{\frac{\log(2/\delta)}{2m}}}. \]

```python
import random
from math import log, sqrt

rng = random.Random(1)
m, delta = 400, 0.05
ys = [rng.randint(0, 1) ^ (rng.random() < 0.1) for _ in range(m)]
emp = <<emp|min(sum(ys), m - sum(ys)) / m>>
margin = <<margin|sqrt(log(2 / delta) / (2 * m))>>
floor = emp - margin
print(round(emp, 3), round(margin, 3), <<approx|round(floor, 3)>>)
```

```text
0.485 0.068 0.417
```

- emp: The training error of the best rule in the class. The class here has only two rules, “always junk” and “always keep”, on mail that’s half junk.
  Here: 0.485.
- margin: The margin of one rule, with the training size \(m\).
  Here: 0.068 for 400 messages.
- approx: A floor under the approximation error.
  Here: at least 0.417. (The truth is 0.5.)
- all: The approximation error is at least the empirical risk minus the margin of one rule.
  Here: no amount of data will rescue this class.
:::

*Proof.* Split once more, around \(h^*\):

\[ \begin{aligned} L_S(h_S) &= \big(L_S(h_S) - L_S(h^*)\big) \\ &\quad + \big(L_S(h^*) - L_{\mathcal D}(h^*)\big) + L_{\mathcal D}(h^*). \end{aligned} \]
Tip: The training error of the learner's rule, cut into three pieces by adding and subtracting the same numbers: its lead over the class's best rule on the training mail, how far that best rule's training score is from its real error, and that real error.

The first bracket is at most 0, because ERM returns a rule with the smallest empirical risk and \(h^*\) is in the class. For the second, \(h^*\) is defined by \(\mathcal D\) and \(\mathcal H\) alone, so it doesn’t depend on \(S\): the training messages play the role of a validation set for it. The hold-out guarantee gives \(L_S(h^*) - L_{\mathcal D}(h^*) \le \sqrt{\log(2/\delta)/(2m)}\) with probability at least \(1 - \delta\). So \(L_S(h_S) \le \sqrt{\log(2/\delta)/(2m)} + L_{\mathcal D}(h^*)\). \(\blacksquare\)

One escape hatch is the word ERM. If your learner isn’t really returning one, because of a bug, or because finding one is computationally hard and it runs a heuristic, then a large \(L_S\) says nothing about the class. Sometimes you can tell: some problems come with a condition you can check, which certifies that the optimizer reached the minimum. When the answer depends on a random starting point, restarting from several and looking for better solutions is a cheap test.
:::

::: fold Why a small training error proves nothing
Picture ERM over a class of VC dimension \(d\), with \(L_S(h_S) = 0\), twice. Once with fewer than \(d\) examples that the class can label in every way, and a high approximation error. Once with more than \(2d\) examples and an approximation error of zero. The training error is 0 both times. Only the learning curves, or more data, tell them apart.
:::

::: fold Run the learning curves yourself
The plainer mail room again, with 2,000 validation messages. The memorizer’s class (every labelling of the \(2^{20}\) messages) has VC dimension \(2^{20}\). The one-feature class has 20 rules, so its VC dimension is at most 4. Each pair is (empirical risk, validation risk).

```python
import random

rng = random.Random(0)
def draw(m):
    xs = [[rng.randint(0, 1) for _ in range(20)]
          for _ in range(m)]
    return [(tuple(x), x[0] ^ (rng.random() < 0.1)) for x in xs]
def risk(h, S):
    return sum(h(x) != y for x, y in S) / len(S)
def memorize(S):
    return lambda x, table=dict(S): table.get(x, 0)
def one_feature(S):
    j = min(range(20), key=lambda j: risk(lambda x: x[j], S))
    return lambda x: x[j]

V = draw(2000)
for m in (25, 100, 400, 1600):
    S = draw(m)
    hs = [memorize(S), one_feature(S)]
    print(m, [(round(risk(h, S), 2), round(risk(h, V), 2))
              for h in hs])
```

It prints:

```
25 [(0.0, 0.48), (0.16, 0.1)]
100 [(0.0, 0.48), (0.1, 0.1)]
400 [(0.0, 0.48), (0.1, 0.1)]
1600 [(0.0, 0.48), (0.1, 0.1)]
```
:::

## Odds and ends

::: fold Budgeting 2,500 labels for a list of candidates fixed in advance
Say the report must be within 0.05 of the truth, and the chosen filter within 0.1 of the best candidate (a selection margin of 0.05), with a separate validation set and test set.

```python
from math import ceil, log

def size_for(margin, r, delta=0.05):
    return ceil(log(2 * r / delta) / (2 * margin**2))

m_t = size_for(0.05, 1)
for r in (7, 64):
    m_v = size_for(0.05, r)
    print(r, m_v, m_t, 2500 - m_v - m_t)
```

It prints:

```
7 1127 738 635
64 1570 738 192
```

[[diagram:split]]
:::

::: fold The procedures and what they cost
Write \(\mathrm{Train}(n)\) for the time the learner needs on \(n\) examples and \(c\) for the time to evaluate one rule on one example. \(|\Theta|\) is how many settings you try, and \(\lceil \cdot \rceil\) rounds up.

```
HoldOutSelect(S, V, Θ, A):
  for each θ in Θ:
    h_θ ← A(S; θ)
    err(θ) ← L_V(h_θ)
  θ̂ ← argmin_{θ in Θ} err(θ)
  return θ̂, h_θ̂, err(θ̂)

LearningCurve(S, V, A, fractions):
  for each f in fractions:
    P ← the first ⌈f·m⌉ examples of S
    h ← A(P)
    record (|P|, L_P(h), L_V(h))
  return the records
```

**HoldOutSelect** takes time \(O(|\Theta|(\mathrm{Train}(m) + m_v c))\), with space for one candidate at a time plus \(|\Theta|\) numbers. Some learners hand you many candidates for the price of one: boosting for \(T_{\max}\) rounds produces \(h_1, \dots, h_{T_{\max}}\) on the way, and each validation vote can be updated one stump at a time, so all the validation risks together cost \(O(T_{\max} m_v)\) stump evaluations.

**KFoldSelect** trains \(k\) times per setting on \(m(k-1)/k\) examples, evaluates on \(m/k\) each time, and retrains once: time \(O(|\Theta| k (\mathrm{Train}(m) + (m/k) c) + \mathrm{Train}(m))\). Three settings and five folds mean fifteen training runs plus one, and leave-one-out means \(m\) runs per setting. Space is \(O(m)\) for the folds, plus one rule at a time.

**LearningCurve** with prefixes of 10%, 20%, …, 100% trains on \(0.1m + 0.2m + \dots + m = 5.5m\) examples in all, about \(5.5\,\mathrm{Train}(m)\) for a learner that is linear in its input, and also evaluates on each prefix and on \(V\).
:::

::: fold Build it yourself
Standard library only, on the plainer mail room:

```python
import random

def make_data(m, seed):
    rng = random.Random(seed)
    S = []
    for _ in range(m):
        x = tuple(rng.randint(0, 1) for _ in range(20))
        S.append((x, x[0] ^ (rng.random() < 0.1)))
    return S

S, V = make_data(200, 7), make_data(1000, 8)
THETAS = ("constant", "one_feature", "memorize")

def risk(h, T): ...
def A(S, theta): ...
def hold_out_select(S, V, thetas, A): ...
def k_fold_select(S, thetas, A, k): ...
def learning_curve(S, V, A, theta, fractions): ...

if __name__ == "__main__":
    best, h, err = hold_out_select(S, V, THETAS, A)
    assert best == "one_feature"
    errs = [round(err[t], 3) for t in THETAS]
    assert errs == [0.516, 0.114, 0.484]
    best, h, err = k_fold_select(S, THETAS, A, 5)
    assert best == "one_feature"
    errs = [round(err[t], 3) for t in THETAS]
    assert errs == [0.465, 0.13, 0.535]
    curve = learning_curve(S, V, A, "one_feature",
                           (0.1, 0.25, 0.5, 1.0))
    pairs = [(round(a, 3), round(b, 3)) for a, b in curve]
    assert pairs == [(0.15, 0.114), (0.16, 0.114),
                     (0.16, 0.114), (0.13, 0.114)]
    curve = learning_curve(S, V, A, "memorize", (0.1, 1.0))
    assert [round(a, 3) for a, _ in curve] == [0.0, 0.0]
```

1. `A(S, theta)` returns a hypothesis: for `"constant"`, the majority label of `S` (a tie goes to 0); for `"one_feature"`, \(h_j(x) = x_j\) with the smallest empirical risk, the smallest \(j\) among ties; for `"memorize"`, a lookup table built with `dict(S)`, answering 0 for unseen messages.
2. `hold_out_select` returns the winning setting, its hypothesis, and a dictionary of validation risks; ties go to the earlier entry of `thetas`. `k_fold_select` returns the same three things, with the k-fold errors, using folds `S[i*n:(i+1)*n]` with `n = len(S) // k`, and retrains the winner on all of `S`.
3. `learning_curve` returns, for each fraction `f`, the pair (empirical risk on the prefix of `round(f * len(S))` examples, validation risk).
4. Run `k_fold_select` with `k = len(S)`, which is leave-one-out. Which setting wins, and how does its error compare with five folds?
5. Extend `learning_curve` to the boosted filter of lesson 10a and reproduce the shape of the model-selection curve.
:::

::: fold Answers to tasks 4 and 5
4. `one_feature` still wins. The three leave-one-out errors are 0.465, 0.13 and 0.535 (constant, one feature, memorizer), the same as with five folds here, for two hundred training runs per setting in place of five.
5. The model-selection curve puts the number of rounds on the horizontal axis, so train once on all of `S` and record both errors after each round. On the plainer mail room one stump is already the true rule, so later rounds have nothing left to find but flipped labels. With 200 training and 1,000 validation messages, the training error barely moves (0.13 after 1 round, 0.125 after 64) while the validation risk climbs from 0.114 to 0.154.
:::

::: questions
**Isn’t the test set clean, if we never trained on it?** Choosing is a kind of training. Once a set has picked among candidates, the winner’s score on it leans low, and the margin for one rule no longer applies.

**Can trying more candidates only help?** No. Each one widens the margin, \(\log(2r/\delta)\) grows with \(r\), and enough tries against a small validation set overfit it.

**Is the cross-validation error the true risk of what I ship?** Each fold measures a rule trained on fewer messages, not the final one. Usually the two are close, and in general nothing promises it.

**My empirical risk is zero. Is my class rich enough?** A class that can label any small training sequence perfectly gets 0 whatever its approximation error is. Only learning curves, or more data, tell you.
:::

## Check yourself

1. A teammate compares 1,000 candidate filters on a validation set of 500 messages and reports the winner’s validation risk. With \(\delta = 0.05\), what margin can she honestly attach to it? How many validation messages would give a margin of 0.03? And how many if she had only one candidate, fixed before seeing any data?
2. Each term \(L_{S_i}(h_{i,\theta})\) of the k-fold estimate is a hold-out measurement. Of which hypothesis, exactly? Why does each term on its own have a guarantee, and why doesn’t the average give the hold-out guarantee for \(A(S; \theta^*)\), the rule you ship?
3. Two filters, each trained by ERM, each with learning curves at 200, 400, 800 and 1,600 examples. Filter X: empirical risk 0.00 at every size, validation risk 0.49, 0.50, 0.48, 0.50. Filter Y: empirical risk 0.31, 0.33, 0.34, 0.34, validation risk 0.37, 0.36, 0.35, 0.35. What is each one’s likely problem, and what would you try first? For Y, what floor under the approximation error can you prove with 95% confidence from the last point?

::: fold Check your answers
1. \(\sqrt{\log(2 \times 1000/0.05)/(2 \times 500)} = \sqrt{10.60/1000} \approx 0.103\). For 0.03 she needs \(10.60/(2 \times 0.03^2)\), rounded up: 5,888 messages. With one candidate, \(\log 40/(2 \times 0.03^2)\), rounded up: 2,050.
2. Of \(h_{i,\theta} = A(S \setminus S_i; \theta)\). For a fixed \(\theta\), that rule doesn’t depend on fold \(S_i\), so the hold-out proof applies with \(S_i\) as the validation set. The average is about \(k\) different rules, none of them the one you ship. And \(\theta^*\) was chosen using every fold, while the shipped rule trained on all of \(S\): no message is left that had no hand in it.
3. X memorizes: nothing suggests its approximation error is small, so try a much simpler class, or different features. Y underfits: both numbers have met around 0.35, so change or enlarge the class, or the features. By the proposition, with \(m = 1600\), the approximation error of Y’s class is at least \(0.34 - \sqrt{\log 40/3200} \approx 0.34 - 0.034 = 0.306\).
:::

Two harder ones, if you want them.

**Problem 1 (when leave-one-out fails).** Labels are pure coin flips: whatever the message, \(\mathbb P[y = 1] = \mathbb P[y = 0] = 1/2\). A learner looks only at the labels of its training sequence: if their sum is odd it returns the rule that always says 1, and if it’s even, the rule that always says 0. Prove that the leave-one-out estimate and the true risk of the learner’s output always differ by exactly \(1/2\).

::: fold A solution to problem 1
Whatever the learner returns is a constant, and a constant is wrong on half of all coin-flip labels: its true risk is \(1/2\). Now leave out example \(i\). The rule trained on the rest says 1 exactly when the sum of the other labels is odd, that is, it says the parity of (total sum minus \(y_i\)).

If the total sum is odd: when \(y_i = 1\) the rest is even, so it says 0, which is wrong. When \(y_i = 0\) the rest is odd, so it says 1, wrong again. Every left-out example is a mistake: the estimate is 1.

If the total sum is even: when \(y_i = 1\) the rest is odd, so it says 1, right. When \(y_i = 0\) the rest is even, so it says 0, right. The estimate is 0.

Either way the estimate is \(1/2\) away from the truth.
:::

**Problem 2 (one big class or many small ones?).** You have classes \(\mathcal H_1, \dots, \mathcal H_k\) and \(m\) i.i.d. examples, and you want to learn their union. You can run ERM over the union on all \(m\) examples. Or you can train on \((1 - \alpha)m\) of them, for some \(\alpha\) between 0 and 1, run ERM in each \(\mathcal H_i\), and pick among the \(k\) results with ERM on the remaining \(\alpha m\). Describe a situation where the first is better, and one where the second is better.

::: fold A way to answer problem 2
**The union wins** when every class is tiny and there are many of them. In the extreme, each \(\mathcal H_i\) holds a single rule: training on \((1 - \alpha)m\) examples chooses nothing, and the choice among the \(k\) rules is made on only \(\alpha m\) examples, while ERM on the union uses all \(m\) for the same choice.

**Splitting wins** when the classes differ a lot in richness and a simple one already holds a very good rule. Say \(\mathcal H_1\) is small and contains a near-perfect rule, and \(\mathcal H_2\) is huge. ERM over the union can be fooled by the many rules of \(\mathcal H_2\) that fit the examples by luck, and its guarantee pays for the richness of the whole union. With splitting, ERM in \(\mathcal H_1\) finds a good rule, and picking among \(k\) results costs only about \(\sqrt{\log k/(\alpha m)}\).
:::
