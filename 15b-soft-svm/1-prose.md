# Soft-SVM and Support Vectors

## Some mail won’t fit

The facilities team got its lunch invitations, [lesson 15a](../../15a-hard-svm/3-page/3-page.html)’s promise held, and for a month nothing happened. Then the nightly job ran hard-SVM on the new labels, and in the morning there was no new filter. Just one line in the log: **no feasible point.** Last month’s weights are still running.

Two of the new labels stand out. I is a free consultation that asks you to book a meeting. J is Ana’s farewell, with free cake and free hugs, and she’d like people to come. Here they are with G, the lunch invitation from before, each as two word counts.

| message | label | “free” | “meeting” |
|---|---|---|---|
| I, consultation | junk | 1 | 2 |
| J, farewell | keep | 3 | 1 |
| G, lunch | keep | 1 | 2 |

Look at I and G. The same point. One is junk, one is keep.

Whatever line you draw, it gives that point one score, say \(t\). The signed score is the score times the label (\(+1\) for junk, \(-1\) for keep), so I’s is \(t\) and G’s is \(-t\). They can’t both be positive. No street, wide or narrow, separates this mail, and hard-SVM, asked for the widest of no streets, returns nothing.

J is a milder nuisance: some line could still get it right, but it sits well inside junk territory. I is the one that breaks the job.

Nobody made a mistake here. Two people looked at two different messages that happen to have the same counts. Real mail does this all the time, and a learner that gives up whenever it does is no learner at all.

So: **what does a learner that loves wide margins do when the mail only almost fits?** And there’s a second worry. Hard-SVM came with a promise that didn’t care how many words you count, and that promise assumed separable mail. Do we lose it too?

::: fold What you need from lesson 15a, on one page
- **The eight messages** of the quiet week. A message is a vector of counts, \(x_1\) for “free” and \(x_2\) for “meeting”; the label \(y\) is \(+1\) for junk and \(-1\) for keep.

| | \(x_1\) | \(x_2\) | \(y\) | gist |
|---|---|---|---|---|
| A | 5 | 2 | \(+1\) | FREE trial |
| B | 3 | 0 | \(+1\) | FREE gift |
| C | 4 | 1 | \(+1\) | free phone |
| D | 4 | 0 | \(+1\) | free cruise |
| E | 0 | 0 | \(-1\) | see you |
| F | 0 | 1 | \(-1\) | meeting moved |
| G | 1 | 2 | \(-1\) | free lunch |
| H | 1 | 3 | \(-1\) | free pizza |

- **Halfspace** \((\mathbf w, b)\): labels \(\mathbf x\) with \(\operatorname{sign}(\langle \mathbf w, \mathbf x \rangle + b)\). \(\mathbf w\) is the weight vector, \(b\) the bias term, \(\langle \mathbf w, \mathbf x \rangle = w_1x_1 + \dots + w_dx_d\) the inner product, \(\langle \mathbf w, \mathbf x \rangle + b\) the score, \(\|\mathbf w\|\) the length of \(\mathbf w\).
- **Signed score** \(y(\langle \mathbf w, \mathbf x \rangle + b)\): positive exactly when the message is right. A training sequence \(S\) of \(m\) messages is **separable** when some halfspace makes every signed score positive.
- **Distance and margin.** A message is \(|\langle \mathbf w, \mathbf x \rangle + b|/\|\mathbf w\|\) from the line; the margin of a separating line is the smallest of these over the training messages. With \(\|\mathbf w\| = 1\) it’s the smallest signed score. The line the Perceptron found on the eight was \(\mathbf w = (4, -1)\), \(b = -3\), with a margin of only 0.243.
- **Hard-SVM** solves “minimize \(\|\mathbf w\|^2\) such that \(y_i(\langle \mathbf w, \mathbf x_i \rangle + b) \ge 1\) for every \(i\)”, and the widest margin is \(1/\|\mathbf w_0\|\). On the eight: \(\mathbf w_0 = (\tfrac23, -\tfrac13)\), \(b_0 = -1\), margin \(3/\sqrt5 \approx 1.342\), with B, E and G exactly at signed score 1.
- **Homogeneous** halfspaces have no \(b\). **Lifting** a message to \((1, x_1, x_2)\) turns \(b\) into the first weight, and then \(b\) counts in the length (we say it’s **regularized**). The margin of the lifted eight is \(3/\sqrt{14} \approx 0.802\).
- **\((\gamma, \rho)\)-margin.** The source \(\mathcal D\) of labelled mail is separable with a \((\gamma, \rho)\)-margin when one unit separator keeps every message it can send at signed score at least \(\gamma\), and no message is longer than \(\rho\), the **radius**. Rescaling the mail scales \(\gamma\) and \(\rho\) together, so only the ratio \(\rho/\gamma\) means anything. For the lifted eight, \(\gamma \approx 0.8018\) and \(\rho = \sqrt{30} \approx 5.4772\).
- **Hard-SVM’s guarantee.** Under that assumption with a homogeneous halfspace, with probability at least \(1 - \delta\) over \(S \sim \mathcal D^m\) (\(m\) independent draws), homogeneous hard-SVM’s 0-1 true risk is at most \(\sqrt{4(\rho/\gamma)^2/m} + \sqrt{2\log(2/\delta)/m}\). No dimension in it. With \(\rho/\gamma = 10\), \(m = 1000\), \(\delta = 0.05\): about 0.718.
- **The VC route.** Homogeneous halfspaces over \(d\) words have VC dimension \(d\), and by [lesson 6a](../../06a-vc-dimension/3-page/3-page.html), with far fewer than \(d/\varepsilon\) labels no learner can promise true risk \(\varepsilon\) on every distribution.

```python
import math
from fractions import Fraction as Fr

S = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
     ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1)]
X = [(1,) + x for x, _ in S]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
w0 = (Fr(-1), Fr(2, 3), Fr(-1, 3))
signed = [y * dot(w0, x) for x, (_, y) in zip(X, S)]
print([str(s) for s in signed])
gamma = min(signed) / math.sqrt(dot(w0, w0))
rho = max(math.sqrt(dot(x, x)) for x in X)
ratio = (rho / gamma) ** 2
print(round(gamma, 4), round(rho, 4), round(ratio, 2))
```

It prints `['5/3', '1', '4/3', '5/3', '1', '4/3', '1', '4/3']`, then `0.8018 5.4772 46.67`.
:::

## Let a message pay

Hard-SVM’s rule is strict: every message must reach signed score 1. Keep last month’s street, the score \((2x_1 - x_2)/3 - 1\), and see who breaks the rule now. I scores \(-1\) and is junk, so its signed score is \(-1\): it falls short of 1 by 2. J scores \(\tfrac23\) and is keep: signed score \(-\tfrac23\), short by \(\tfrac53\). The other eight are fine.

The repair is to let a message fall short, and to charge for it. The shortfall below 1 is the message’s **slack**. Then ask for two small things at once: short weights (that’s the margin) and a small average slack (that’s the violations). A number \(\lambda > 0\) (lambda) says how dear length is compared with slack.

Here’s what that buys on the ten messages at one price, \(\lambda = 0.1\). (Which solver found the line comes later.)

[[diagram:slack]]

E is on its own side but inside the margin, and pays a little. I and J are on the wrong side and pay a lot. The other seven ride free.

Now in symbols. Each message gets its slack \(\xi_i \ge 0\) (xi), and instead of “signed score at least 1” we ask for “at least \(1 - \xi_i\)”.

**Definition (soft-SVM).** Given \(S\) and \(\lambda > 0\), **soft-SVM** solves

::: formula
\[ \begin{gathered} \part{min}{\min_{\mathbf w, b, \boldsymbol\xi}} \Big( \part{price}{\lambda\|\mathbf w\|^2} + \part{avg}{\frac1m \sum_{i=1}^m \xi_i} \Big) \\ \text{subject to } \part{rules}{\part{signed}{y_i(\langle \mathbf w, \mathbf x_i \rangle + b)} \ge 1 - \part{slack}{\xi_i}} \\ \part{rules}{\text{and } \xi_i \ge 0 \text{ for all } i,} \end{gathered} \]

```python
from fractions import Fraction as Fr

S10 = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
       ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1),
       ((1, 2), 1), ((3, 1), -1)]
w, b, lam = (Fr(2, 3), Fr(-1, 3)), Fr(-1), Fr(1, 10)
<<signed|s = [y * (w[0] * x[0] + w[1] * x[1] + b) for x, y in S10]>>
<<slack|xi = [max(Fr(0), 1 - si) for si in s]>>
<<rules|ok = all(si >= 1 - k and k >= 0 for si, k in zip(s, xi))>>
<<price|price = lam * (w[0] ** 2 + w[1] ** 2)>>
<<avg|average = sum(xi) / len(S10)>>
print([str(k) for k in xi], ok)
print(price, average, price + average)
```

```text
['0', '0', '0', '0', '0', '0', '0', '0', '2', '5/3'] True
1/18 11/30 19/45
```

- signed: The signed score of each message.
  Here: \(-1\) for I, \(-\tfrac23\) for J, at least 1 for the other eight.
- slack: One number per message: how much its rule is relaxed. The bold \(\boldsymbol\xi\) is the whole list of them. The program picks the smallest each rule allows.
  Here: 2 for I, \(\tfrac53\) for J, 0 for the rest.
- rules: Every message must reach 1 minus its own slack, and no slack is negative.
  Here: all ten rules hold, so this candidate is legal.
- price: \(\lambda\) times the squared length of \(\mathbf w\). The bias term \(b\) isn’t in it.
  Here: \(0.1 \cdot \tfrac59 = \tfrac1{18}\).
- avg: The slacks added up and divided by \(m\), the number of messages.
  Here: \((2 + \tfrac53)/10 = \tfrac{11}{30}\).
- min (no code): The solver may choose \(\mathbf w\), \(b\) and all the slacks, and returns the \((\mathbf w, b)\) with the smallest total.
  Here: the program only scores one candidate, last month’s street, at \(\tfrac{19}{45} \approx 0.42\).
- all: **Find the halfspace that best trades a short weight vector against a small average shortfall below signed score 1.**
  Here: every candidate pays something on I and J.
:::

Now, the solver would never pay more slack than it has to. For a given line, the cheapest legal slack is the shortfall below 1, or nothing if there’s no shortfall: \(\max\{0, 1 - \text{signed score}\}\), the larger of those two numbers. You’ve seen that expression. It’s lesson 12a’s **hinge loss**, the one [lesson 12b](../../12b-convex-learnability/3-page/3-page.html) used as a surrogate for counting mistakes.

**Claim (slack is hinge loss).** Soft-SVM is the same problem as

\[ \min_{\mathbf w, b} \Big( \lambda\|\mathbf w\|^2 + L_S^{\text{hinge}}((\mathbf w, b)) \Big), \]
Tip: Find the weights and bias term with the smallest total of two things: the price of their length, and the average amount by which training messages fall short of 1. No slacks left to choose.

where \(L_S^{\text{hinge}}\) is the average hinge loss on the training sequence.

So the slacks vanish from the problem, and what’s left is an old friend: **a penalty on the length of \(\mathbf w\) plus the average loss.** That’s the regularized loss minimization of [lesson 13a](../../13a-stability/3-page/3-page.html).

::: fold Why the two problems have the same answers
Written out, with \((\mathbf x_i, y_i)\) one training example:

::: formula
\[ \part{risk}{L_S^{\text{hinge}}((\mathbf w, b))} = \part{avg}{\frac1m\sum_{i=1}^m} \part{short}{\max\{0, \, 1 - \part{signed}{y_i(\langle \mathbf w, \mathbf x_i\rangle + b)}\}} \]

```python
S10 = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
       ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1),
       ((1, 2), 1), ((3, 1), -1)]
w, b = (2 / 3, -1 / 3), -1
<<signed|s = [y * (w[0] * x[0] + w[1] * x[1] + b) for x, y in S10]>>
<<short|hinge = [max(0.0, 1 - si) for si in s]>>
<<avg|risk = sum(hinge) / len(S10)>>
<<risk|print(round(risk, 4))>>
```

```text
0.3667
```

- signed: The signed score of one example.
  Here: \(-1\) for I.
- short: How far it falls short of 1, and 0 if it doesn’t.
  Here: 2 for I.
- avg: Add over the training sequence and divide by \(m\).
  Here: \((2 + \tfrac53)/10\).
- risk: The hinge risk: **the average amount by which messages fall short of signed score 1.**
  Here: 0.3667.
:::

*Proof.* Fix \((\mathbf w, b)\) and minimize the soft-SVM objective over the slacks alone. The objective is a sum, and each \(\xi_i\) appears in exactly one term and one pair of constraints, so we can minimize each \(\xi_i\) separately. Write \(s_i = y_i(\langle \mathbf w, \mathbf x_i\rangle + b)\). The constraints on \(\xi_i\) are \(\xi_i \ge 0\) and \(\xi_i \ge 1 - s_i\), so \(\xi_i \ge \max\{0, 1 - s_i\}\), and the smallest allowed value is exactly \(\max\{0, 1 - s_i\}\), the hinge loss of example \(i\). Plugging in the best slacks turns the objective into \(\lambda\|\mathbf w\|^2 + L_S^{\text{hinge}}((\mathbf w, b))\). Minimizing over \((\mathbf w, b, \boldsymbol\xi)\) is the same as first minimizing over \(\boldsymbol\xi\) for each \((\mathbf w, b)\) and then over \((\mathbf w, b)\), so the two problems have the same minimizers in \((\mathbf w, b)\) and the same optimal value. \(\blacksquare\)
:::

One more move. From here on we put a 1 in front of each message, so that \(b\) is just the first weight and the problem is \(\min_{\mathbf w}\big(\lambda\|\mathbf w\|^2 + L_S^{\text{hinge}}(\mathbf w)\big)\). That means \(b\) now counts in the length too. The numbers change a little, the idea doesn’t, and the picture above was already drawn that way: its line is the score \((x_1 - x_2 - 1)/2\), from \(\mathbf w = (-\tfrac12, \tfrac12, -\tfrac12)\). (The lab that throws mail away, further down, keeps \(b\) out, as last lesson did.)

::: pencil
Last month’s street ignores I and J completely. Glued and measured with \(b\) in the length, it’s \(\mathbf w = (-1, \tfrac23, -\tfrac13)\), and its hinge risk on the ten is \(\tfrac{11}{30}\). What does it cost at \(\lambda = 0.1\), and why did soft-SVM leave it?

:::: answer Check your answer
\(\|\mathbf w\|^2 = 1 + \tfrac49 + \tfrac19 = \tfrac{14}9\), so the cost is \(0.156 + 0.367 = 0.522\), more than the 0.475 in the picture. The new line lets E slide into the margin, pays a bit more slack, and buys a much shorter \(\mathbf w\) with it: a good trade at this price.
::::
:::

## What is a violation worth?

Everything now hangs on \(\lambda\), and no formula tells you what it does as well as your own thumb. Below are the ten messages and one slider. Guess first.

[[lab]]

When length is expensive (large \(\lambda\)), \(\mathbf w\) shrinks, the room \(1/\|\mathbf w\|\) grows, and so does the total slack. (The street in the picture can narrow for a stretch, because the picture measures it without \(b\).) When violations are expensive (small \(\lambda\)), the line fits harder, until from 0.03 down it’s last month’s street again, with I and J paying in full. **The price doesn’t decide whether I and J are trouble. It decides how much of everybody else’s room you’ll spend on them.**

The nightly job returns a filter again. Two things are still missing: knowing which messages it rests on, and a number you can sign.

## Which mail holds the street?

Last lesson found the widest street through the eight messages. How much of that mail does the street actually need? Throw some out and see.

[[lab-support]]

So most of the training mail did nothing but watch. That’s where the name **support vector machine** comes from: the answer is built out of the few messages that hold it up. And “built” is meant literally.

**Theorem (support vectors).** Let \(\mathbf w_0\) be the homogeneous hard-SVM solution on a separable \(S\) (the shortest \(\mathbf w\) with \(y_i\langle\mathbf w, \mathbf x_i\rangle \ge 1\) for every \(i\)), and let \(Q = \{i : |\langle \mathbf w_0, \mathbf x_i\rangle| = 1\}\), the messages on the curbs. Then there are numbers \(\alpha_i\), \(i \in Q\), with

::: formula
\[ \part{w}{\mathbf w_0} = \part{sum}{\sum_{i \in \part{set}{Q}}} \part{term}{\part{alpha}{\alpha_i} \mathbf x_i}. \]

```python
from fractions import Fraction as Fr

S = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
     ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1)]
X = [(1,) + x for x, _ in S]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
w0 = (Fr(-1), Fr(2, 3), Fr(-1, 3))
<<set|Q = [i for i, x in enumerate(X) if abs(dot(w0, x)) == 1]>>
<<alpha|alpha = {1: Fr(5, 18), 4: Fr(-10, 9), 6: Fr(-1, 6)}>>
<<sum|w = [sum(<<term|alpha[i] * X[i][k]>> for i in Q)>>
     <<sum|for k in range(3)]>>
<<w|print(["ABCDEFGH"[i] for i in Q], [str(c) for c in w])>>
```

```text
['B', 'E', 'G'] ['-1', '2/3', '-1/3']
```

- set: The positions whose message scores exactly \(+1\) or \(-1\) under \(\mathbf w_0\).
  Here: B, E and G.
- alpha: One number per curb message. Where these three come from is in the second fold below.
  Here: \(\tfrac5{18}\) for B, \(-\tfrac{10}9\) for E, \(-\tfrac16\) for G. The negative ones belong to keep mail.
- term: A message with its 1 in front, stretched or flipped by its number.
  Here: \(\tfrac5{18}(1, 3, 0)\) for B.
- sum: Add those over the curb messages only. Nobody else gets a term.
  Here: three terms.
- w: The sum is the hard-SVM weight vector.
  Here: \((-1, \tfrac23, -\tfrac13)\), last lesson’s street.
- all: **The hard-SVM weight vector is built from the messages on the margin and nothing else.**
  Here: B, E and G, and five messages with no say at all.
:::

The \(\mathbf x_i\) with \(i \in Q\), the messages on the margin, are called the **support vectors**.

The trick of the proof is worth retelling. Suppose \(\mathbf w_0\) had a leftover part that the curb messages can’t see, a piece at right angles to all of them. Shave a little of it off. The curb messages don’t notice. Everybody else had room to spare, so a small enough shave breaks no rule. And \(\mathbf w\) got shorter, which is impossible, because \(\mathbf w_0\) was already the shortest. So there was no leftover.

In the mail room it reads as a recipe: push towards B, which is junk, push away from E and G, which are keep, by just the right amounts, and you land exactly on the weights. A minus sign means “push away”.

[[diagram:support]]

::: fold The full proof, and why deleting the others changes nothing
First, \(\mathbf w_0\) is well defined when \(S\) is separable. It **exists**: take any feasible \(\mathbf w'\); the feasible vectors with \(\|\mathbf w\| \le \|\mathbf w'\|\) form a closed and bounded set (each constraint is a closed halfspace), it is nonempty, and a continuous function on a nonempty closed bounded set attains its minimum. It is **unique**: if \(\mathbf w\) and \(\mathbf w'\) were two different minimizers, both of norm \(r\), their midpoint would be feasible (average the two constraint inequalities) and, by the identity \(\|\tfrac{\mathbf w + \mathbf w'}2\|^2 = \tfrac12\|\mathbf w\|^2 + \tfrac12\|\mathbf w'\|^2 - \tfrac14\|\mathbf w - \mathbf w'\|^2\), it would have squared norm \(r^2 - \tfrac14\|\mathbf w - \mathbf w'\|^2 < r^2\), contradicting minimality.

Since \(\mathbf w_0\) is feasible, \(y_i\langle\mathbf w_0, \mathbf x_i\rangle \ge 1 > 0\) for every \(i\), so \(|\langle \mathbf w_0, \mathbf x_i\rangle| = y_i\langle\mathbf w_0, \mathbf x_i\rangle\). So \(Q\) is the set of examples whose constraint holds with equality, those at distance exactly \(1/\|\mathbf w_0\|\) from the hyperplane, and every other example has \(y_i\langle\mathbf w_0, \mathbf x_i\rangle > 1\).

*Proof.* Let \(V\) be the span of the support vectors, the set of all linear combinations of \(\{\mathbf x_i : i \in Q\}\).

::: steps
**Split the weights.** Write \(\mathbf w_0 = \mathbf p + \mathbf r\) with \(\mathbf p \in V\) and \(\langle \mathbf r, \mathbf x_i\rangle = 0\) for every \(i \in Q\). The theorem says exactly that \(\mathbf r = \mathbf 0\). Suppose it isn’t, and take \(\mathbf w_t = \mathbf w_0 - t\mathbf r\) with \(0 < t \le 1\).
Why: every vector splits into a part in \(V\) (its orthogonal projection) and a part perpendicular to all of \(V\).

**The support vectors don’t notice.** For \(i \in Q\), \(y_i\langle\mathbf w_t, \mathbf x_i\rangle = y_i\langle\mathbf w_0, \mathbf x_i\rangle - t\,y_i\langle\mathbf r, \mathbf x_i\rangle = 1 - 0 = 1\).
Why: \(\mathbf r\) is perpendicular to \(\mathbf x_i\), so their constraints still hold.

**The others have room to spare.** For \(i \notin Q\), \(y_i\langle\mathbf w_t, \mathbf x_i\rangle \ge y_i\langle\mathbf w_0, \mathbf x_i\rangle - t|\langle\mathbf r, \mathbf x_i\rangle|\), which is still at least 1 as long as \(t|\langle\mathbf r, \mathbf x_i\rangle| \le y_i\langle\mathbf w_0, \mathbf x_i\rangle - 1\), a positive number. So some \(t \in (0, 1]\) works for all of them at once, and \(\mathbf w_t\) is feasible.
Why: there are finitely many examples, so the smallest of finitely many allowed values of \(t\) is still positive.

**But it is shorter.** \(\|\mathbf w_t\|^2 = \|\mathbf w_0\|^2 - 2t\langle\mathbf w_0, \mathbf r\rangle + t^2\|\mathbf r\|^2\). Since \(\mathbf p \in V\) and \(\mathbf r\) is perpendicular to \(V\), \(\langle\mathbf p, \mathbf r\rangle = 0\), so \(\langle\mathbf w_0, \mathbf r\rangle = \|\mathbf r\|^2\). Hence \(\|\mathbf w_t\|^2 = \|\mathbf w_0\|^2 - (2t - t^2)\|\mathbf r\|^2 < \|\mathbf w_0\|^2\).
Why: the first line is \((a + c)^2\) for arrows, and \(2t - t^2 = t(2 - t) > 0\) when \(0 < t \le 1\).
:::

A feasible vector shorter than the minimizer is a contradiction, so \(\mathbf r = \mathbf 0\) and \(\mathbf w_0 = \mathbf p \in V\). \(\blacksquare\)

One edge case falls out for free: with at least one example, \(Q\) can’t be empty. If it were, \(V = \{\mathbf 0\}\) and the theorem would give \(\mathbf w_0 = \mathbf 0\), which violates every constraint.

The standard proof uses a general optimization tool instead, the **Fritz John conditions**: at a constrained minimum (under a mild condition on the constraints, which linear constraints like ours always meet) the gradient of the objective, here \(2\mathbf w_0\), is a combination of the gradients of the tight constraints, here \(-y_i\mathbf x_i\). We won’t prove that tool.

**And the deleting.** Remove a message with \(y_i\langle\mathbf w_0, \mathbf x_i\rangle > 1\), and suppose some \(\mathbf w'\) obeys all the other rules and is shorter than \(\mathbf w_0\). Walk a small step from \(\mathbf w_0\) towards \(\mathbf w'\): at \((1 - t)\mathbf w_0 + t\mathbf w'\) the other rules hold (both ends obey them), the removed message still has its rule (it had room, and \(t\) is small), and the length is at most \((1 - t)\|\mathbf w_0\| + t\|\mathbf w'\| < \|\mathbf w_0\|\). That would beat \(\mathbf w_0\) with all the mail, which nothing can. So \(\mathbf w_0\) is still the answer. The same walk works with a free bias term, as in the lab, as long as both labels remain (walk \(b\) along with \(\mathbf w\)). And the bias term is pinned too: with both labels present a shortest \(\mathbf w\) has only one \(b\), because if two values worked, the one halfway would leave every message room to spare, and \(\mathbf w\) could shrink. Repeat it all, one message at a time.
:::

Where do \(\tfrac5{18}\), \(-\tfrac{10}9\) and \(-\tfrac16\) come from? From a second problem, the **dual**, that finds one coefficient per message. It’s all in the next fold, and you can follow the lesson without it. Take one fact with you, though: **the dual only ever looks at inner products \(\langle \mathbf x_i, \mathbf x_j\rangle\) between messages.** You’ll want that soon.

::: fold Where the coefficients come from: the dual problem
This stretch is the hardest algebra in the lesson. It goes in five steps, for the homogeneous program.

**Step 1: hide the constraints inside a max.** Define

::: formula
\[ \part{g}{g(\mathbf w)} = \part{max}{\max_{\boldsymbol\alpha \in \mathbb R^m : \boldsymbol\alpha \ge \mathbf 0}} \; \part{sum}{\sum_{i=1}^m} \part{alpha}{\alpha_i} \part{short}{(1 - y_i\langle\mathbf w, \mathbf x_i\rangle)}. \]

```python
S = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
     ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1)]
X, Y = [(1,) + x for x, _ in S], [y for _, y in S]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))

def inner(w, alpha):
    <<short|short = [1 - y * dot(w, x) for x, y in zip(X, Y)]>>
    <<sum|return sum(<<alpha|a>> * s for a, s in zip(alpha, short))>>

for w in [(-1, 2 / 3, -1 / 3), (0, 0, 0)]:
    <<max|sums = [inner(w, <<alpha|[a] * 8>>) for a in (0, 1, 10, 100)]>>
    <<g|print([round(v, 2) for v in sums])>>
```

```text
[0.0, -2.33, -23.33, -233.33]
[0, 8, 80, 800]
```

- short: Example \(i\)’s shortfall below signed score 1. It is negative when the rule holds with room to spare.
  Here: at \(\mathbf w_0\) the eight shortfalls add to \(-\tfrac73\); at \(\mathbf w = \mathbf 0\) each is 1.
- alpha: A nonnegative weight on each shortfall. \(\boldsymbol\alpha \ge \mathbf 0\) means every entry of the list is at least 0.
  Here: the program tries equal weights \(a\).
- sum: The weighted sum of the shortfalls.
  Here: \(-\tfrac73 a\) at \(\mathbf w_0\), and \(8a\) at \(\mathbf 0\).
- max: An adversary picks the weights to make that sum as large as it can.
  Here: at \(\mathbf w_0\) the best is 0; at \(\mathbf 0\) there is no best.
- g: The value the adversary reaches.
  Here: the program only tries a few weights.
- all: **\(g\) is the largest penalty an adversary can charge for broken rules.**
  Here: nothing for a legal \(\mathbf w\), no limit for an illegal one.
:::

In general: if \(\mathbf w\) satisfies every constraint, each shortfall is at most 0, so every term with \(\alpha_i \ge 0\) is at most 0, and the maximum is 0, reached at \(\boldsymbol\alpha = \mathbf 0\). If some constraint fails, its shortfall is positive, and sending that \(\alpha_i\) to infinity (with the others at 0) makes the sum as large as you like, so \(g(\mathbf w) = \infty\). So hard-SVM is the unconstrained problem \(\min_{\mathbf w}\big(\|\mathbf w\|^2 + g(\mathbf w)\big)\).

**Step 2: a min of a max.** Halving the objective doesn’t change the minimizer, and \(\tfrac12 g = g\) because \(g\) only takes the values 0 and \(\infty\). So hard-SVM has the same solution as

\[ \min_{\mathbf w} \max_{\boldsymbol\alpha \ge \mathbf 0} \Big( \tfrac12\|\mathbf w\|^2 + \sum_{i=1}^m \alpha_i(1 - y_i\langle\mathbf w, \mathbf x_i\rangle) \Big). \]
Tip: First you pick the weights, then an adversary picks its α to punish every broken rule. You want the weights whose worst case costs least. Same answers as hard-SVM.

**Step 3: swap.** Exchanging the min and the max can only lower the value:

\[ \min_{\mathbf w}\max_{\boldsymbol\alpha \ge \mathbf 0}(\cdots) \;\ge\; \max_{\boldsymbol\alpha \ge \mathbf 0}\min_{\mathbf w}(\cdots). \]
Tip: The value when the minimizer commits first is at least the value when the maximizer commits first.

The dots stand for the same expression on both sides. On the left the minimizer moves first and the maximizer answers; on the right the maximizer must commit first. This inequality, true for any function of two variables, is **weak duality**, and proving it is one of this lesson’s problems. For hard-SVM something stronger holds, **strong duality**: the two sides are equal. We state it without proof; it is a standard result of convex optimization. The right-hand side is the **dual problem**.

[[diagram:duality]]

**Step 4: solve the inner minimization.** For fixed \(\boldsymbol\alpha\), the inner function of \(\mathbf w\) is \(\tfrac12\|\mathbf w\|^2\) plus a linear function: convex and differentiable, so it is minimized exactly where its gradient vanishes. The gradient is \(\mathbf w - \sum_i\alpha_i y_i\mathbf x_i\), so

\[ \mathbf w = \sum_{i=1}^m \alpha_i y_i \mathbf x_i. \]
Tip: The best weight vector is the sum of the training messages, each scaled by its dual weight and its label.

**For fixed weights, the best \(\mathbf w\) is the sum of the messages, each scaled by its weight and its label.** Here the \(\alpha_i\) are nonnegative and the label carries the sign; in the theorem above the sign was inside \(\alpha_i\), which is why E and G were negative there.

**Step 5: substitute.** Put that \(\mathbf w\) back in. Since \(\sum_i\alpha_i y_i\langle\mathbf w, \mathbf x_i\rangle = \langle\mathbf w, \sum_i\alpha_i y_i\mathbf x_i\rangle = \|\mathbf w\|^2\), the objective becomes \(\tfrac12\|\mathbf w\|^2 + \sum_i\alpha_i - \|\mathbf w\|^2\). Expanding \(\|\mathbf w\|^2\) one pair of terms at a time (the inner product of two sums is the sum of the inner products of their terms) gives the dual problem:

::: formula
\[ \part{max}{\max_{\boldsymbol\alpha \in \mathbb R^m : \boldsymbol\alpha \ge \mathbf 0}} \Big( \part{total}{\sum_{i=1}^m \alpha_i} - \part{half}{\frac12} \part{pairs}{\sum_{i=1}^m\sum_{j=1}^m \alpha_i\alpha_j y_i y_j \part{dot}{\langle\mathbf x_j, \mathbf x_i\rangle}} \Big). \]

```python
from fractions import Fraction as Fr

X = [(1, 3, 0), (1, 0, 0), (1, 1, 2)]      # B, E, G
Y = [1, -1, -1]
alpha = [Fr(5, 18), Fr(10, 9), Fr(1, 6)]
<<dot|K = [[sum(a * b for a, b in zip(u, v)) for v in X] for u in X]>>
<<pairs|pairs = sum(alpha[i] * alpha[j] * Y[i] * Y[j] * <<dot|K[i][j]>>>>
            <<pairs|for i in range(3) for j in range(3))>>
<<total|total = sum(alpha)>>
value = total - <<half|pairs / 2>>
print(total, pairs, value)
```

```text
14/9 14/9 7/9
```

- dot: The inner product of two messages. It is all the dual knows about them.
  Here: \(\langle B, E\rangle = 1\).
- pairs: Every pair of positions, weighted. It is \(\|\mathbf w\|^2\) written out pair by pair.
  Here: \(\tfrac{14}9\), the squared length of \(\mathbf w_0\). The messages left out have weight 0.
- total: The weights added up.
  Here: \(\tfrac{14}9\).
- half: Half of the pair sum comes off.
  Here: \(\tfrac{14}9 - \tfrac79 = \tfrac79\).
- max (no code): Try all nonnegative weights and keep the best.
  Here: the program scores the winning ones. The solver below finds them.
- all: **Choose nonnegative weights to make their total, minus half the squared length of the vector they build, as large as possible.**
  Here: \(\tfrac79\), which is also \(\tfrac12\|\mathbf w_0\|^2\).
:::

**A solver.** Fix every \(\alpha_j\) except \(\alpha_i\). Raising \(\alpha_i\) by a step \(s\) moves \(\mathbf w\) by \(s y_i\mathbf x_i\), so the dual value \(\sum_j\alpha_j - \tfrac12\|\mathbf w\|^2\) changes by \(s(1 - y_i\langle\mathbf w, \mathbf x_i\rangle) - \tfrac12 s^2\|\mathbf x_i\|^2\) (expand the square, using \(y_i^2 = 1\)). That is a downward parabola in \(s\), highest at \(s = (1 - y_i\langle\mathbf w, \mathbf x_i\rangle)/\|\mathbf x_i\|^2\), and clipping the new \(\alpha_i\) at 0 keeps it legal. Sweeping over the coordinates again and again climbs to the maximum. This is **dual coordinate ascent**, a standard solver.

Soft-SVM takes one change. Repeating the derivation with the slacks gives a dual whose only difference is a ceiling: each \(\alpha_i\) must stay between 0 and \(1/(2\lambda m)\), so the update clips at both ends. (With that dual, \(\mathbf w = \sum_i\alpha_i y_i\mathbf x_i\) still.) Here are both, on the eight and on the ten:

```python
S = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
     ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1),
     ((1, 2), 1), ((3, 1), -1)]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))

def ascend(S, ceiling):
    X, Y = [(1,) + x for x, _ in S], [y for _, y in S]
    alpha, w = [0.0] * len(S), [0.0] * 3
    for sweep in range(20000):
        for i in range(len(S)):
            gap = 1 - Y[i] * dot(w, X[i])
            new = alpha[i] + gap / dot(X[i], X[i])
            new = min(ceiling, max(0.0, new))
            step = (new - alpha[i]) * Y[i]
            w = [c + step * xk for c, xk in zip(w, X[i])]
            alpha[i] = new
    print([round(a, 4) for a in alpha])
    print([round(c, 4) for c in w], round(dot(w, w) / 2, 4),
          round(sum(alpha) - dot(w, w) / 2, 4))

ascend(S[:8], float("inf"))           # hard-SVM
ascend(S, 1 / (2 * 0.1 * 10))         # soft-SVM, lambda = 0.1
```

It prints

```
[0.0, 0.2778, 0.0, 0.0, 1.1111, 0.0, 0.1667, 0.0]
[-1.0, 0.6667, -0.3333] 0.7778 0.7778
[0.0, 0.5, 0.125, 0.0, 0.5, 0.125, 0.5, 0.0, 0.5, 0.5]
[-0.5, 0.5, -0.5] 0.375 2.375
```

The first two lines are hard-SVM: weight on B, E and G only, and primal and dual agree at \(\tfrac79\), as strong duality promises. The last two are soft-SVM at \(\lambda = 0.1\). Its dual value, 2.375, is the objective 0.475 divided by \(2\lambda\): the same problem measured in other units. (The 0.375 is half the squared length alone, without the slacks.)
:::

Soft-SVM builds its weights from messages too, and the crowd is bigger. At \(\lambda = 0.1\) on the ten, B, C, E, F, G, I and J carry weight. Call them the **carriers**. Carriers can only come from the mail on the margin or inside it, payers included, so the mail that breaks the rules has a say in the line. **Being there doesn’t force a say**, though. A sits exactly on the margin and carries nothing: delete it, run soft-SVM on the other nine, and the line doesn’t move. So keep three names apart: **support vectors** are the messages on hard-SVM’s curbs, soft-SVM’s **margin crowd** is everyone on or inside the margin, and the **carriers** are those whose number isn’t zero.

## A number you can sign

Operations wants its promise, in writing, before training. Hard-SVM’s needed separable mail. Is there anything left?

There is, and you already own it. Soft-SVM is regularized loss minimization, and [lesson 13b](../../13b-strong-convexity/3-page/3-page.html) signed a promise for that, the **oracle inequality**. It asks two things of the loss: that it be convex, and that it have a speed limit (be Lipschitz). The hinge passes both. It is the larger of two flat pieces, hence convex. And nudge \(\mathbf w\) by a distance \(t\) and a message’s hinge moves by at most \(t\) times the message’s length. So if no message is longer than \(\rho\), the radius of the mail does double duty: it is also the speed limit.

That gives the promise. Fix any weight vector \(\mathbf u\) before seeing data, a **comparator**. Then, on average over the training sequence, soft-SVM’s hinge risk on fresh mail is at most three things added up: **what the comparator’s violations cost, what you pay for its long weights, and what you pay for having few labels.** (The messages are no longer than \(\rho\), and there’s no bias term outside the weights.)

::: formula
\[ \part{left}{\mathbb E_{S \sim \mathcal D^m}\big[L^{\text{hinge}}_{\mathcal D}(A(S))\big]} \le \part{best}{L^{\text{hinge}}_{\mathcal D}(\mathbf u)} + \part{pen}{\lambda\|\mathbf u\|^2} + \part{est}{\frac{2\rho^2}{\lambda m}}. \]

```python
import math

hinge_u, norm2_u = 0.04, 4     # the comparator u, length 2
rho, m = 5, 10_000
lam = math.sqrt(2 * rho ** 2 / (norm2_u * m))
<<best|best = hinge_u>>
<<pen|penalty = lam * norm2_u>>
<<est|estimate = 2 * rho ** 2 / (lam * m)>>
<<left|print(round(lam, 4), best, round(penalty, 4),>>
      <<left|round(estimate, 4), round(best + penalty + estimate, 4))>>
```

```text
0.0354 0.04 0.1414 0.1414 0.3228
```

- left: \(A(S)\) is what soft-SVM returns on the training sequence \(S\). \(L^{\text{hinge}}_{\mathcal D}\) is its average hinge loss on fresh mail from \(\mathcal D\), and \(\mathbb E\) averages that over all the training sequences you might have drawn.
  Here: the number being promised.
- best: Your comparator’s violations: what \(\mathbf u\) itself loses on fresh mail.
  Here: 0.04.
- pen: Long weights: \(\lambda\) times the squared length of \(\mathbf u\). Grows with \(\lambda\).
  Here: \(0.0354 \cdot 4 \approx 0.141\).
- est: Few labels: the most the learner overfits, on average. Shrinks with a larger \(\lambda\) and with more labels.
  Here: \(50/354 \approx 0.141\).
- all: **On average, the learner is almost as good as \(\mathbf u\): you pay for \(\mathbf u\)’s length, plus a term that shrinks with more labels.**
  Here: at most 0.323 with 10,000 labels.
:::

The hinge never charges less than a mistake counts (that’s what made it a surrogate), so the same ceiling holds for the chance of a wrong label. And the two prices pull against each other: a large \(\lambda\) inflates the long weights, a small one the few labels. Say you’re willing to compare with any \(\mathbf u\) of length at most \(B\). Balance the two, with \(\lambda = \sqrt{2\rho^2/(B^2 m)}\) (that’s what the program above did), and you get

::: formula
\[ \part{risk}{\mathbb E_{S}\big[L^{0-1}_{\mathcal D}(A(S))\big]} \le \part{best}{\min_{\mathbf w : \|\mathbf w\| \le B} L^{\text{hinge}}_{\mathcal D}(\mathbf w)} + \part{cost}{\sqrt{\frac{8\rho^2 B^2}{m}}}. \]

```python
import math

rho, B, m = 5, 2, 10_000
<<best|best_hinge = 0.04>>             # best within length B
<<cost|cost = math.sqrt(8 * rho ** 2 * B ** 2 / m)>>
<<risk|print(round(cost, 4), round(best_hinge + cost, 4))>>
```

```text
0.2828 0.3228
```

- best: The lowest hinge risk any weight vector no longer than \(B\) reaches on fresh mail. You don’t get to see it; it is a property of the mail.
  Here: say 0.04.
- cost: Both prices together: it grows with the radius and the budget, and shrinks like one over the square root of \(m\).
  Here: \(\sqrt{8 \cdot 25 \cdot 4/10{,}000} \approx 0.283\).
- risk: The chance of a wrong label on fresh mail, averaged over training sequences.
  Here: at most 0.323.
- all: **On average, the error on new mail is at most the best hinge risk within your length budget, plus the cost of learning.**
  Here: the same 0.3228 as before.
:::

Look for \(d\), the number of words. It isn’t there. **So fifty thousand words cost no more labels than fifty, and you can tell a friend why in three moves.**

1. **One training message can only push the weights so far.** Swap it for another and \(\mathbf w\) moves a distance of at most \(2\rho/(\lambda m)\), as lesson 13b showed. More labels, or a stiffer \(\lambda\), and the push shrinks.
2. **A push is felt only through a message’s length.** The hinge changes by at most the push times that length, so on average the overfitting is at most \(2\rho^2/(\lambda m)\): the few-labels price.
3. **A message’s length doesn’t know how big the dictionary is.** Take a message using 25 words, each a yes or no. Its length is \(\sqrt{25} = 5\), whether the dictionary holds fifty words or fifty million: all the other entries are zeros, and zeros add nothing to a length.

So the number of labels the promise asks for grows with \((\rho B)^2\): the radius measured in margins, squared (a margin of \(1/B\) goes into \(\rho\) exactly \(\rho B\) times). The catch sits in \(B\). If the truth needs weight spread over thousands of words, \(B\) is large and the promise gets expensive.

Two cautions before you sign: this is a promise on average over training sequences, not “with probability \(1 - \delta\)” like hard-SVM’s, and it speaks of messages no longer than \(\rho\), with \(b\), if there is one, counted inside \(\mathbf w\) (and then the 1 in front counts inside \(\rho\) too).

::: fold The exact theorem, and its proof in three moves
**Theorem (soft-SVM’s sample complexity depends on the norm, not the dimension).** Let \(\mathcal X = \{\mathbf x \in \mathbb R^d : \|\mathbf x\| \le \rho\}\), let \(\mathcal D\) be a distribution over \(\mathcal X \times \{\pm1\}\), and let \(A(S)\) be the homogeneous soft-SVM solution on \(S \sim \mathcal D^m\) with parameter \(\lambda\). Then for every \(\mathbf u\),

\[ \mathop{\mathbb E}_{S\sim\mathcal D^m}\left[L_{\mathcal D}^{\text{hinge}}(A(S))\right] \le L_{\mathcal D}^{\text{hinge}}(\mathbf u) + \lambda\|\mathbf u\|^2 + \frac{2\rho^2}{\lambda m}, \]
Tip: Averaged over training sequences, the learner's hinge risk is at most the comparator's, plus the price of the comparator's length, plus the price of few labels.

and the same bound holds for the expected 0-1 true risk \(\mathbb E_S[L_{\mathcal D}^{0-1}(A(S))]\). Moreover, for every \(B > 0\), choosing \(\lambda = \sqrt{2\rho^2/(B^2m)}\) gives

\[ \mathop{\mathbb E}_{S\sim\mathcal D^m}\left[L_{\mathcal D}^{0-1}(A(S))\right] \le \mathop{\mathbb E}_{S\sim\mathcal D^m}\left[L_{\mathcal D}^{\text{hinge}}(A(S))\right] \le \min_{\mathbf w : \|\mathbf w\| \le B} L_{\mathcal D}^{\text{hinge}}(\mathbf w) + \sqrt{\frac{8\rho^2B^2}{m}}. \]
Tip: On average the error rate is at most the hinge risk, which is at most the best hinge risk within the length budget plus one cost that shrinks as labels are added.

*Proof.*

::: steps
**The oracle inequality.** Soft-SVM is regularized loss minimization with the hinge loss, which is convex and \(\rho\)-Lipschitz for every example in \(\mathcal X \times \{\pm1\}\) (next fold). Lesson 13b’s guarantee applies word for word with \(L_{\mathcal D} = L_{\mathcal D}^{\text{hinge}}\), and it is the first display.
Why: those are its only two conditions.

**From hinge to 0-1.** Write \(s = y\langle\mathbf w, \mathbf x\rangle\). If \(s \le 0\), the 0-1 loss is at most 1 and the hinge loss is \(1 - s \ge 1\). If \(s > 0\), the 0-1 loss is 0 and the hinge loss is nonnegative. So \(L_{\mathcal D}^{0-1}(\mathbf w) \le L_{\mathcal D}^{\text{hinge}}(\mathbf w)\) for every \(\mathbf w\).
Why: an inequality that holds on every example survives averaging, over \(\mathcal D\) and then over \(S\).

**Choose \(\lambda\).** For \(\|\mathbf u\| \le B\) we have \(\lambda\|\mathbf u\|^2 \le \lambda B^2\). With \(\lambda = \sqrt{2\rho^2/(B^2m)}\), both \(\lambda B^2\) and \(2\rho^2/(\lambda m)\) equal \(\sqrt{2\rho^2B^2/m}\), so their sum is \(\sqrt{8\rho^2B^2/m}\). The bound holds for every \(\mathbf u\) in the ball, so for the best one.
Why: \(c = \sqrt{c^2}\) for positive \(c\) moves the factors in and out of the roots. And for \(a\lambda + c/\lambda\) with \(a, c > 0\), the point where the two terms cross is the minimum, so no other \(\lambda\) does better for this \(B\). \(\blacksquare\)
:::

Markov’s inequality turns an average like this into a statement with probability \(1 - \delta\), but a blunt one: it divides the whole ceiling by \(\delta\). And notice what the bound is made of: \(\rho\), the budget \(B\) (it plays the part of \(1/\gamma\), since a separator of length \(B\) at score level 1 has margin \(1/B\)), and, when the mail isn’t separable, the best hinge risk within that length.

The formula’s \(\lambda\), a brute-force search over \(\lambda\) and the closed form agree, with \(\rho = 5\), \(B = 2\) and a hinge risk of 0.04:

```python
import math

rho, B, hinge_u = 5, 2, 0.04
for m in (10_000, 50_000):
    lam = math.sqrt(2 * rho ** 2 / (B ** 2 * m))
    def bound(l):
        return hinge_u + l * B ** 2 + 2 * rho ** 2 / (l * m)
    grid = min(bound(k / 1e5) for k in range(1, 10 ** 4))
    closed = hinge_u + math.sqrt(8 * rho ** 2 * B ** 2 / m)
    print(m, round(lam, 4), round(bound(lam), 4),
          round(grid, 4), round(closed, 4))
```

It prints `10000 0.0354 0.3228 0.3228 0.3228` and `50000 0.0158 0.1665 0.1665 0.1665`.
:::

::: fold The hinge is convex and never steeper than the message is long
A function \(f\) is **convex** when the value at a blend is at most the blend of the values: \(f(t\mathbf w + (1-t)\mathbf u) \le t f(\mathbf w) + (1-t)f(\mathbf u)\) for all \(\mathbf w, \mathbf u\) and \(t \in [0, 1]\). It is **\(\rho\)-Lipschitz** when \(|f(\mathbf w) - f(\mathbf u)| \le \rho\|\mathbf w - \mathbf u\|\) (both from lesson 12a).

**Convex.** For a fixed example, \(\mathbf w \mapsto 1 - y\langle\mathbf w, \mathbf x\rangle\) (read \(\mapsto\) as “sends \(\mathbf w\) to”) is a linear function plus a constant, and the hinge is the larger of it and the constant 0. A maximum of two convex functions is convex: at a blend, each of the two is at most the blend of its own values, and each of those is at most the blend of the maxima. E’s hinge, \(\max\{0, 1 + b\}\) with \(b\) the first weight, is 0.5 at the soft-SVM solution, 1 at \(\mathbf 0\), and 0.75 halfway: on its sloped part the hinge is a straight line.

**Claim (the hinge loss is Lipschitz).** For a fixed example \((\mathbf x, y)\) with \(y \in \{\pm1\}\), the function \(f(\mathbf w) = \max\{0, 1 - y\langle\mathbf w, \mathbf x\rangle\}\) is \(\|\mathbf x\|\)-Lipschitz.

*Proof.* First, for all real \(a\) and \(c\), \(|\max\{0,a\} - \max\{0,c\}| \le |a - c|\). If both are at most 0, the left side is 0. If both are positive, the two sides are equal. If \(a > 0 \ge c\), the left side is \(a\), and \(a \le a - c\) because \(c \le 0\); the case \(c > 0 \ge a\) is the same with the roles swapped. Now take \(a = 1 - y\langle\mathbf w, \mathbf x\rangle\) and \(c = 1 - y\langle\mathbf u, \mathbf x\rangle\), so that \(a - c = y\langle\mathbf u - \mathbf w, \mathbf x\rangle\). Then

\[ |f(\mathbf w) - f(\mathbf u)| \le |y|\,|\langle\mathbf u - \mathbf w, \mathbf x\rangle| \le \|\mathbf u - \mathbf w\|\,\|\mathbf x\|, \]
Tip: The change in the hinge is at most the size of an inner product, and by Cauchy and Schwarz that is at most the distance between the two weight vectors times the length of the message.

using \(|y| = 1\) and the Cauchy–Schwarz inequality of [lesson 9a](../../09a-halfspaces-perceptron/3-page/3-page.html), \(|\langle\mathbf a, \mathbf b\rangle| \le \|\mathbf a\|\,\|\mathbf b\|\). \(\blacksquare\)

A hundred thousand random tries at both facts. The first number printed says whether a blend ever cost more than allowed; the second is the largest slope seen, as a share of \(\|\mathbf x\|\):

```python
import math, random

rng = random.Random(0)
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
hinge = lambda w, x, y: max(0, 1 - y * dot(w, x))
worst, steepest = -1.0, 0.0
for _ in range(100_000):
    x, w, u = ([rng.uniform(-2, 2) for _ in "abc"] for _ in "xwu")
    y, t = rng.choice((1, -1)), rng.random()
    mix = [t * a + (1 - t) * c for a, c in zip(w, u)]
    ends = t * hinge(w, x, y) + (1 - t) * hinge(u, x, y)
    worst = max(worst, hinge(mix, x, y) - ends)
    gap = abs(hinge(w, x, y) - hinge(u, x, y))
    ratio = gap / (math.sqrt(dot(x, x)) * math.dist(w, u))
    steepest = max(steepest, ratio)
print(worst <= 1e-12, round(steepest, 4))
```

It prints `True 0.9998`.
:::

## Margin or dimension?

::: talk
**Dimension:** Fifty thousand words. I’m the number of them, and labels are billed by me.

**Margin:** By you, on the nastiest mail anybody can build. Short messages where a few dozen words decide aren’t that.

**Dimension:** My bound doesn’t need you to hope so.

**Margin:** No. Mine asks for short weights that lose little, and it doesn’t care how many of you there are.

**Dimension:** And if the truth needs very long weights?

**Margin:** Then you win. Preferring short ones is a bet.
:::

Let’s put numbers on it, with our kind of features: one yes or no per dictionary word, which is called a **bag of words**. Take long messages that use up to 100 different words, so \(\rho^2 = 100\), and a filter whose weights need to be no longer than 10, so \(B^2 = 100\). Then \(\rho^2B^2 = 10{,}000\). Now let the dictionary hold \(d = 100{,}000\) words.

The VC route’s estimation error shrinks like \(\sqrt{d/m}\), the margin route’s like \(\sqrt{\rho^2 B^2/m}\). The second is \(\sqrt{10}\) times smaller at every \(m\), so it reaches the same value with a tenth of the labels. That compares how two ceilings scale, constants aside, not how many labels the mail really needs. Grow the dictionary and the gap grows with it.

[[diagram:bounds]]

::: fold The same comparison as a program
```python
import math

d, rho2_B2 = 100_000, 10_000
for m in (10**5, 10**6, 10**7):
    print(m, round(math.sqrt(d / m), 3),
          round(math.sqrt(rho2_B2 / m), 3))
```

It prints `100000 1.0 0.316`, `1000000 0.316 0.1` and `10000000 0.1 0.032`.
:::

Lesson 5 warned you that nothing comes free. Some mail can only be split by a line that brushes past a lot of messages, and there the margin ceiling is the worse of the two. A taste for short weights is an **inductive bias**: you bet that the truth has a roomy line. When it doesn’t, the learner estimates well something that isn’t good enough. And the hinge can bill far more than the error rate, since a confident mistake costs it more than 1. (Why not cap the charge at 1? Good idea, with a catch; it’s further down.)

## Fix the bug

Time to ship. The production filter tracks a vocabulary of \(d = 50{,}000\) words, each a yes/no feature as in [lesson 1](../../01-learning-needs-a-bias/3-page/3-page.html). It has **no bias term**, so nothing is glued on: a message with at most 25 distinct vocabulary words has length at most \(\rho = 5\). The mail is almost separable: a few messages are mislabelled or look exactly like something else.

Operations wants a certificate, a written guarantee computed before training: expected 0-1 true risk at most 0.18, within 45,000 labels. The VC route can’t help: that budget is less than one label per word, and lesson 6a says that far fewer than \(d/\varepsilon\) labels can’t promise error \(\varepsilon\) on every distribution. The soft-SVM promise has no \(d\), so it can.

The team has measured three comparators on a large pool of labelled mail: a **wide** one (\(B = \sqrt2\), hinge risk 0.12), a **middle** one (\(B = 2\), hinge risk 0.04) and a **tight** one (\(B = 4\), hinge risk 0.01). The certificate is the promise’s three parts, with \(B^2\) in place of \(\|\mathbf u\|^2\):

\[ \text{certificate} = L^{\text{hinge}}_{\mathcal D}(\mathbf u) + \lambda B^2 + \frac{2\rho^2}{\lambda m}. \]
Tip: The comparator's violations, plus the price of long weights, plus the price of few labels.

You choose a comparator, \(\lambda\) and the number of labels \(m\), and the lab shows the three parts as you move. It can only be as good as the measured hinge risks, and it speaks of the average over training sequences. The inbox is one of three streams this month, each with its own radius, target, budget and comparators. When you ship, the lab also trains soft-SVM with your settings in a small simulated world; that run is a sanity check, not part of the certificate, because tomorrow’s training sequence will be different.

[[lab-act2]]

## After the filter ships

The nightly job no longer comes back empty, and the filter leaves with a number written before it saw a single training label.

::: recap
1. **Soft-SVM** lets a message break the margin and charges it the shortfall. That is a penalty on \(\|\mathbf w\|\) plus the average hinge loss, with \(\lambda\) setting the exchange rate.
2. The weight vector is built from a few messages. For hard-SVM they are **support vectors**, on the margin, and you can delete all the mail off the margin without moving the line.
3. Because the hinge is convex and Lipschitz, soft-SVM with \(\lambda = \sqrt{2\rho^2/(B^2m)}\) has expected error at most the best hinge risk within length \(B\) plus \(\sqrt{8\rho^2B^2/m}\), for messages no longer than \(\rho\). No number of words in it.
:::

Then the data team brings you something unsettling: a month of phishing that your new filter waves into the inbox. No single word gives it away. Facilities announces a bake-off “winner”, people “claim” expenses, IT asks you to “verify” your laptop, the helpdesk resets passwords. What marks the junk is a pair: “winner” together with “claim”, or “verify” together with “password”. Meanwhile “winner” with “verify” is ordinary mail, and so is “claim” with “password”.

No score with one weight per word can say that. The two junk pairs and the two innocent pairs use the same four words, once each, so their scores add up to the same total, and that total would have to be above zero and at or below zero at once. The obvious repair is a feature for every pair of words. With 50,000 words that’s about 1.25 billion pairs. One message is cheap to write down (25 words make 300 pairs), but the weight vector needs an entry for each of the 1.25 billion. The promise you just signed doesn’t count dimensions, and as long as \(\rho\) and \(B\) stay modest it would still be affordable (pairs take \(\rho^2\) from 25 to about 325). **But can a linear method work in that space without ever building it?** Next lesson.

## Still not tired?

### A loss that stops at 1

::: fold The ramp loss, and why nobody trains on it
The promise measures the comparator with the hinge. Could we have the nice \(\sqrt{\rho^2B^2/m}\) term with the 0-1 loss itself? No. The 0-1 loss is **scale insensitive**: multiply \(\mathbf w\) by any positive number and no label changes, so the length of \(\mathbf w\), and the margin, mean nothing to it. A norm-based bound needs a loss that notices scale. The **ramp loss** notices it, and stays close to the 0-1 loss:

::: formula
\[ \part{ramp}{\ell^{\text{ramp}}(\mathbf w, (\mathbf x, y))} = \part{cap}{\min\{1, \part{hinge}{\max\{0, 1 - \part{signed}{y\langle\mathbf w, \mathbf x\rangle}\}}\}}. \]

```python
<<signed|signed = [-2, -0.5, 0, 0.5, 1, 2]>>
<<hinge|hinge = [max(0.0, 1.0 - s) for s in signed]>>
<<cap|ramp = [min(1.0, h) for h in hinge]>>
zero_one = [1 if s <= 0 else 0 for s in signed]
print(hinge)
<<ramp|print(ramp)>>
print(zero_one)
```

```text
[3.0, 1.5, 1.0, 0.5, 0.0, 0.0]
[1.0, 1.0, 1.0, 0.5, 0.0, 0.0]
[1, 1, 1, 0, 0, 0]
```

- signed: The signed score of one message.
  Here: six of them, from badly wrong to comfortably right.
- hinge: The shortfall below 1.
  Here: it reaches 3 at signed score \(-2\).
- cap: Keep the smaller of that and 1.
  Here: every mistake now costs exactly 1.
- ramp: The ramp loss.
  Here: J under the soft-SVM line pays hinge 1.5 but ramp 1.
- all: **The ramp loss is the hinge loss, never more than 1.**
  Here: it differs from 0-1 only for signed scores between 0 and 1.
:::

[[diagram:hinge]]

On a mistake the ramp charges exactly 1, like the 0-1 loss. On a comfortable right answer (\(s \ge 1\)) both charge 0. They differ only on messages that are right but not by much, \(0 < s < 1\). Bounds for the ramp loss come later on.

So why does SVM use the hinge? Computation. The hinge is convex, so minimizing it is efficient: every local minimum is global. The ramp is flat, then sloped, then flat again. It isn’t convex, and minimizing it is computationally intractable.
:::

### Fifty thousand words, millions of messages

::: fold Training soft-SVM one message at a time, with its guarantee
Solvers for the whole program work, but there’s something much simpler, and you have it already: [lesson 14b](../../14b-sgd-variants/3-page/3-page.html)’s stochastic gradient descent for regularized loss minimization. Apply it to

\[ \min_{\mathbf w}\Big(\frac\lambda2\|\mathbf w\|^2 + \frac1m\sum_{i=1}^m\max\{0, 1 - y_i\langle\mathbf w, \mathbf x_i\rangle\}\Big). \]
Tip: Half of lambda times the squared length, plus the average hinge loss: the thing SGD will walk down.

Notice the \(\lambda/2\). It keeps the algebra clean, and it means: **to solve soft-SVM with parameter \(\lambda\) as we defined it, run this with \(2\lambda\).**

The objective \(f(\mathbf w) = \tfrac\lambda2\|\mathbf w\|^2 + L_S(\mathbf w)\) is **\(\lambda\)-strongly convex** (lesson 13b): it curves upward at least as much as the bowl \(\tfrac\lambda2\|\mathbf w\|^2\), which is what makes a step size shrinking like \(1/t\) safe. At step \(t\), pick an example uniformly at random and a subgradient \(\mathbf v_t\) of its loss at the current weights \(\mathbf w^{(t)}\) (the superscript counts steps; it is not a power). Then \(\lambda\mathbf w^{(t)} + \mathbf v_t\) is, in expectation, a subgradient of \(f\). Start from \(\mathbf w^{(1)} = \mathbf 0\), and take a step of size \(1/(\lambda t)\):

::: formula
\[ \part{next}{\mathbf w^{(t+1)}} = \mathbf w^{(t)} - \part{size}{\frac1{\lambda t}} \part{dir}{(\part{bowl}{\lambda\mathbf w^{(t)}} + \part{one}{\mathbf v_t})} = \part{short}{\Big(1 - \frac1t\Big)\mathbf w^{(t)} - \frac1{\lambda t}\mathbf v_t}. \]

```python
lam, t = 0.2, 4
w, v = [1.0, -2.0], [-3.0, 0.5]
<<bowl|bowl = [lam * wi for wi in w]>>
<<one|one = v>>
<<dir|g = [a + b for a, b in zip(bowl, one)]>>
<<size|size = 1 / (lam * t)>>
<<next|new = [wi - size * gi for wi, gi in zip(w, g)]>>
<<short|short = [(1 - 1 / t) * wi - size * vi for wi, vi in zip(w, v)]>>
print([round(c, 4) for c in new], [round(c, 4) for c in short])
```

```text
[4.5, -2.125] [4.5, -2.125]
```

- bowl: The slope of the bowl \(\tfrac\lambda2\|\mathbf w\|^2\).
  Here: \(0.2 \cdot (1, -2)\).
- one: The slope of one example’s loss.
  Here: \((-3, 0.5)\).
- dir: Their sum, the direction of the step.
  Here: a noisy slope of \(f\).
- size: The step size, shrinking as \(t\) grows.
  Here: \(1/0.8 = 1.25\).
- next: The new weights.
  Here: \((4.5, -2.125)\).
- short: The same thing expanded: shrink by \(1 - 1/t\), then step against \(\mathbf v_t\).
  Here: three quarters of the old weights, minus \(1.25\,\mathbf v_t\).
- all: **Shrink the current weights by the factor \(1 - 1/t\), then step against one example’s slope.**
  Here: at \(t = 1\) the factor is 0, at \(t = 2\) it halves.
:::

**The update in closed form.** We claim \(\mathbf w^{(t+1)} = -\frac1{\lambda t}\sum_{j=1}^t\mathbf v_j\) for every \(t \ge 1\). For \(t = 1\), the factor \(1 - 1/1 = 0\) kills \(\mathbf w^{(1)}\) and leaves \(-\mathbf v_1/\lambda\). If it holds for \(t - 1\), that is \(\mathbf w^{(t)} = -\frac1{\lambda(t-1)}\sum_{j<t}\mathbf v_j\), then

\[ \mathbf w^{(t+1)} = \frac{t-1}t\cdot\frac{-1}{\lambda(t-1)}\sum_{j<t}\mathbf v_j - \frac1{\lambda t}\mathbf v_t = -\frac1{\lambda t}\sum_{j\le t}\mathbf v_j. \]
Tip: The shrink factor turns the old divisor into the new one, so the old subgradients and the new one end up with the same weight in one sum.

So by induction it holds for every \(t\): the weights are just the running sum of the subgradients, scaled, with old and new ones weighted alike. Checked against fifty random subgradients:

```python
import random

rng, lam = random.Random(0), 0.2
v = [[rng.uniform(-1, 1) for _ in range(3)] for _ in range(50)]
w = [0.0, 0.0, 0.0]
for t in range(1, 51):
    g = [lam * wi + vi for wi, vi in zip(w, v[t - 1])]
    w = [wi - gi / (lam * t) for wi, gi in zip(w, g)]
closed = [-sum(col) / (lam * 50) for col in zip(*v)]
print([round(c, 6) for c in w])
print([round(c, 6) for c in closed])
```

Both lines print `[-0.685902, -0.263015, -0.231963]`.

**The subgradient of the hinge.** As in [lesson 14a](../../14a-gradient-descent/3-page/3-page.html): take \(\mathbf v = \mathbf 0\) if \(y\langle\mathbf w, \mathbf x\rangle \ge 1\) (the flat part) and \(\mathbf v = -y\mathbf x\) otherwise (the sloped part). Write \(\boldsymbol\theta^{(t)} = -\sum_{j<t}\mathbf v_j\) for the running sum. Then \(\boldsymbol\theta\) changes only on examples with signed score below 1, by adding \(y_i\mathbf x_i\), and the closed form gives \(\mathbf w^{(t)} = \boldsymbol\theta^{(t)}/(\lambda(t-1))\) for \(t \ge 2\). The standard form of the algorithm, below, divides by \(\lambda t\) instead: it is defined already at \(t = 1\), and the two differ by the factor \((t-1)/t\), which tends to 1. In step sizes, dividing by \(\lambda t\) is taking \(1/(\lambda(t+1))\) instead of \(1/(\lambda t)\). The ceiling below still holds for it: that shift adds at most \(\lambda\|\mathbf w^\star\|^2/(2T)\), with \(\mathbf w^\star\) the best weights and \(\|\mathbf w^\star\| \le \rho/\lambda\), and it fits inside.

```
SGD-SoftSVM(S, λ, T):
  θ ← (0, ..., 0) in R^d
  total ← (0, ..., 0) in R^d
  for t = 1..T:
    w ← θ / (λ t)
    total ← total + w
    choose i uniformly at random from {1, ..., m}
    if y_i ⟨w, x_i⟩ < 1:
      θ ← θ + y_i x_i
  return w̄ = total / T
```

The update \(\theta \leftarrow \theta + y_i\mathbf x_i\) is the Perceptron’s, triggered on every example with signed score below 1 and not only on mistakes: **a Perceptron that insists on a margin** and shrinks its weights as it goes.

[[diagram:sgd]]

**How good is \(\bar{\mathbf w}\)?** The hinge is convex and \(\rho\)-Lipschitz for all weights in \(\mathbb R^d\) when no message is longer than \(\rho\), so there’s no ball to project back onto. Lesson 14b’s analysis of this objective then gives

::: formula
\[ \part{gap}{\mathbb E[f(\bar{\mathbf w})] - \min_{\mathbf w} f(\mathbf w)} \le \part{scale}{\frac{2\rho^2}{\lambda T}} \part{log}{(1 + \log T)}. \]

```python
import math

rho2, lam, T = 30, 0.2, 100_000
<<scale|scale = 2 * rho2 / (lam * T)>>
<<log|slow = 1 + math.log(T)>>
<<gap|print(round(scale * slow, 4))>>
```

```text
0.0375
```

- gap: How far, on average, the averaged weights are from the best objective value. \(\mathbb E\) averages over the random picks.
  Here: the thing being bounded.
- scale: The radius and \(\lambda\) set the size; \(T\) in the denominator shrinks it.
  Here: \(60/20{,}000 = 0.003\), with \(\rho^2 = 30\), the longest lifted message, A.
- log: A very slowly growing factor.
  Here: \(1 + \log 100{,}000 \approx 12.5\).
- all: **After \(T\) steps the averaged weights are, on average, within about \(\log T/T\) of the best, scaled by \(2\rho^2/\lambda\).**
  Here: at most 0.0375.
:::

Run it on the ten, with \(\lambda = 0.2\), which solves soft-SVM with parameter 0.1, where the best is \((-\tfrac12, \tfrac12, -\tfrac12)\) with objective 0.475:

```python
import random

S10 = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
       ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1),
       ((1, 2), 1), ((3, 1), -1)]
X, Y = [(1,) + x for x, _ in S10], [y for _, y in S10]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
rng, lam, T = random.Random(0), 0.2, 100_000
theta, total = [0.0] * 3, [0.0] * 3
for t in range(1, T + 1):
    w = [c / (lam * t) for c in theta]
    total = [s + c for s, c in zip(total, w)]
    i = rng.randrange(len(X))
    if Y[i] * dot(w, X[i]) < 1:
        theta = [c + Y[i] * xi for c, xi in zip(theta, X[i])]
w_bar = [s / T for s in total]
hinge = sum(max(0, 1 - y * dot(w_bar, x)) for x, y in zip(X, Y))
print([round(c, 3) for c in w_bar])
print(round(lam / 2 * dot(w_bar, w_bar) + hinge / len(X), 4))
```

It prints `[-0.518, 0.502, -0.484]` and `0.4752`: within 0.0002 of the optimum, far better than the 0.0375 the worst case promised.

**Cost.** \(O(d)\) work per step: one inner product, at most one vector addition, one addition to the running total. That is \(O(Td)\) time and \(O(d)\) memory beyond the data, for any \(m\): the number of steps is set by the accuracy you want, not by the number of messages.
:::

### SVMs as code

::: fold Both learners side by side, and what they cost
```
HardSVM(S):
  w0 ← argmin ||w||^2 subject to y_i ⟨w, x_i⟩ ≥ 1, all i
  return h(x) = sign(⟨w0, x⟩)

SGD-SoftSVM(S, λ, T):
  as in the SGD section
  return h(x) = sign(⟨w̄, x⟩)
```

The messages are already glued if you want a bias term, so they live in \(\mathbb R^d\). **HardSVM** hands the work to a quadratic-program solver, polynomial in \(m\) and \(d\). Through the dual, one sweep of coordinate ascent costs \(O(md)\) time, with \(O(m + d)\) memory beyond the data for \(\boldsymbol\alpha\) and \(\mathbf w\). It needs separable data. **SGD-SoftSVM** costs \(O(Td)\) time and \(O(d)\) memory and never needs separability. Predicting a new message costs \(O(d)\) for either.
:::

::: fold Build it yourself, with the two questions answered
Using only the Python standard library:

```python
import math
import random

S8 = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
      ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1)]
S10 = S8 + [((1, 2), 1), ((3, 1), -1)]

def lift(x): ...
def hinge_risk(w, S): ...
def soft_svm_objective(w, S, lam): ...
def sgd_soft_svm(S, lam, T, rng): ...
def hard_svm(S, sweeps=5000): ...
def plane_margin(w, S): ...
def at_or_inside_margin(w, S, tol=1e-6): ...

if __name__ == "__main__":
    w, alpha = hard_svm(S8)
    assert all(abs(a - b) < 1e-3
               for a, b in zip(w, (-1, 2 / 3, -1 / 3)))
    assert at_or_inside_margin(w, S8) == [1, 4, 6]
    support = [i for i, a in enumerate(alpha) if a > 1e-6]
    assert support == [1, 4, 6]
    assert abs(plane_margin(w, S8) - 3 / math.sqrt(5)) < 1e-3
    gap = plane_margin((-3, 4, -1), S8) - 1 / math.sqrt(17)
    assert abs(gap) < 1e-9
    hinge = hinge_risk((-1, 2 / 3, -1 / 3), S10)
    assert abs(hinge - 11 / 30) < 1e-9
    w_soft = (-0.5, 0.5, -0.5)
    value = soft_svm_objective(w_soft, S10, 0.1)
    assert abs(value - 0.475) < 1e-9
    inside = at_or_inside_margin(w_soft, S10)
    assert inside == [0, 1, 2, 4, 5, 6, 8, 9]
    w = sgd_soft_svm(S10, 0.1, 200_000, random.Random(0))
    assert soft_svm_objective(w, S10, 0.1) < 0.48
```

1. `lift(x)` puts a constant 1 in front of the counts; every weight vector is \((b, w_1, w_2)\). `hinge_risk` averages the hinge loss over `S`, and `soft_svm_objective` returns \(\lambda\|\mathbf w\|^2\) plus it, with the bias term inside the norm.
2. `sgd_soft_svm(S, lam, T, rng)` must minimize `soft_svm_objective` with parameter `lam`, so it runs SGD with \(2\lambda\). It returns \(\bar{\mathbf w}\) as a list.
3. `hard_svm` runs dual coordinate ascent on the lifted messages and returns `(w, alpha)`. `plane_margin(w, S)` is the smallest signed distance in the count plane, \(\min_i y_i\langle\mathbf w, (1, \mathbf x_i)\rangle / \|(w_1, w_2)\|\). `at_or_inside_margin` lists the indices with \(y_i\langle\mathbf w, (1, \mathbf x_i)\rangle \le 1\) (up to `tol`).
4. On `S10`, `at_or_inside_margin` returns message A (index 0), whose signed score is exactly 1, but the dual coefficient of A is 0. Why are “on the margin” and “has a nonzero coefficient” not the same thing?
5. Run `sgd_soft_svm` on `S10` for \(\lambda\) from 0.001 to 1 and plot the lifted margin \(1/\|\mathbf w\|\), the hinge risk and the plane margin \(1/\|(w_1, w_2)\|\) against \(\lambda\). Which way does each move, and why?
:::

::: fold Answers to questions 4 and 5
**4.** A nonzero coefficient can only belong to a message on or inside the margin. The reverse isn’t promised: a message can sit exactly on the margin because the others already put the line there, and then the sum \(\sum\alpha_iy_i\mathbf x_i\) doesn’t need it.

**5.** With larger \(\lambda\) the lifted margin never shrinks and the hinge risk never falls. Take \(\lambda_1 < \lambda_2\) with exact solutions \(\mathbf w_1, \mathbf w_2\), hinge risks \(h_1, h_2\) and squared lengths \(n_1, n_2\). Each wins at its own price: \(h_1 + \lambda_1n_1 \le h_2 + \lambda_1n_2\) and \(h_2 + \lambda_2n_2 \le h_1 + \lambda_2n_1\). Add them: \((\lambda_2 - \lambda_1)(n_2 - n_1) \le 0\), so \(n_2 \le n_1\). Then the first gives \(h_1 \le h_2 + \lambda_1(n_2 - n_1) \le h_2\). (SGD’s outputs are close to the exact ones, not equal to them.) The plane margin moves both ways: along the exact solutions it is about 3.19 at \(\lambda = 1\), 1.41 at 0.1, 1.48 at 0.05 and 1.34 at 0.02. The program keeps \(\|(b, w_1, w_2)\|\) small, not \(\|(w_1, w_2)\|\), so nothing forces the second to move in step.
:::

### Three things people get wrong

**“The margin bound beats the VC bound.”** It scales better when \(\rho^2B^2\) is much smaller than \(d\). It can be worse on mail that only a narrow margin separates, and its hinge term can exceed the 0-1 error. Preferring a wide margin is a bias, with the usual price.

**“Every message on the margin pulls on the line.”** Only messages on or inside the margin can, but being there doesn’t oblige. A, at \(\lambda = 0.1\), is on it with coefficient 0.

**“Soft-SVM with a tiny \(\lambda\) is hard-SVM.”** On some samples it is: on the eight, soft-SVM (with the 1 in front) returns exactly hard-SVM’s line at \(\lambda = 0.05\) or below. But whether one well-chosen \(\lambda\) works for every separable sample is Problem 1, and the answer may surprise you.

### Check yourself

Write your answers down first, reasons included, then open the answers.

**1.** In the support-vector proof, \(\mathbf w_t = \mathbf w_0 - t\mathbf r\) must stay feasible. Why must \(t\) be small, and where exactly does the proof use that there are finitely many examples? Why \(t \le 1\) and not any positive \(t\)? And why can the set of support vectors never be empty?

::: fold Answer to question 1
A message off the curbs has only so much room, \(y_i\langle\mathbf w_0, \mathbf x_i\rangle - 1\), and the shave moves its score by up to \(t|\langle\mathbf r, \mathbf x_i\rangle|\), so \(t\) must be at most their ratio (when \(\langle\mathbf r, \mathbf x_i\rangle \ne 0\)). With finitely many messages the smallest ratio is positive; with infinitely many constraints it could be 0. The length drops when \(2t - t^2 > 0\), that is for \(0 < t < 2\), so \(t \le 1\) is just a comfortable choice inside that; at \(t = 2\) the length is unchanged, and beyond it grows. If \(Q\) were empty, \(V = \{\mathbf 0\}\), the argument would give \(\mathbf w_0 = \mathbf 0\), and that breaks every rule (given at least one message).
:::

**2.** Messages have radius \(\rho = 5\), and some separator of length \(B = 2\) has hinge risk 0.04. With \(m = 20{,}000\) labels, which \(\lambda\) does the theorem tell you to use, and what expected 0-1 true risk does it certify? How many labels certify 0.15 by this route?

::: fold Answer to question 2
\(\lambda = \sqrt{2\rho^2/(B^2m)} = \sqrt{50/80{,}000} = 0.025\). The ceiling is \(0.04 + \sqrt{8\cdot25\cdot4/20{,}000} = 0.04 + 0.2 = 0.24\), on average over training sequences. For 0.15 you need \(\sqrt{800/m} \le 0.11\), so \(m \ge 800/0.0121 \approx 66{,}115.7\): 66,116 labels.
:::

### Problem 1: one price for every week

Your colleague has a plan: pick a good \(\lambda\) once, tiny enough, and throw hard-SVM away. On any mail that hard-SVM can handle, soft-SVM will hand back the very same weights. Is there a \(\lambda > 0\) that makes this true for every separable sample of at least two messages (no bias term on either side)? Prove it, or build the week of mail that breaks it.

::: fold A hint: where to look
Try the smallest possible case: one dimension, two examples, \(x_1 = a\) with \(y_1 = +1\) and \(x_2 = -a\) with \(y_2 = -1\). Let \(a\) be small.
:::

::: fold A full solution
It’s false. Take any \(\lambda > 0\), and the two examples above with \(a > 0\) and \(a^2 < 2\lambda\). They are separable. Hard-SVM asks for the smallest \(w^2\) with \(wa \ge 1\): \(w = 1/a\). Both examples have \(yx = a\), so soft-SVM minimizes \(\lambda w^2 + \max\{0, 1 - aw\}\). For \(w \le 1/a\) that is \(\lambda w^2 + 1 - aw\), smallest at \(w = a/(2\lambda)\), which is below \(1/a\) because \(a^2 < 2\lambda\). The whole function is convex, so this local minimum is the global one. So soft-SVM returns \(a/(2\lambda) \ne 1/a\). Whatever \(\lambda\) you name, a small enough \(a\) breaks it.
:::

### Problem 2: why moving second helps

Two players choose numbers. The first picks \(x \in \mathcal X\) and wants \(f(x, y)\) small; the second picks \(y \in \mathcal Y\) and wants it large. Show that whatever \(f\) is (with the smallest and largest values attained), committing first never helps:

\[ \min_{x\in\mathcal X}\max_{y\in\mathcal Y} f(x, y) \ge \max_{y\in\mathcal Y}\min_{x\in\mathcal X} f(x, y). \]
Tip: On the left x is chosen first and y gets to answer it; on the right y is chosen first and x gets to answer. The left is never smaller.

::: fold A hint: where to start
Fix any \(x'\) and \(y'\). Compare \(f(x', y')\) with \(\min_x f(x, y')\) and with \(\max_y f(x', y)\).
:::

::: fold A full solution
For every \(x'\) and \(y'\), \(\min_x f(x, y') \le f(x', y') \le \max_y f(x', y)\). The left end depends only on \(y'\) and the right end only on \(x'\). So take the max over \(y'\) on the left: it is still at most \(\max_y f(x', y)\), for every \(x'\). Now take the min over \(x'\) on the right. If the extrema aren’t attained, the same lines work with inf and sup.
:::
