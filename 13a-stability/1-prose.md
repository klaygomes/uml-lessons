# Regularization and Stability

## Sit still

Lesson 12b left you with a bad feeling. A user corrected one label out of 3,000, somebody retrained a toy filter of two weights (“free” and “gift”, no bias term) with lesson 9b’s least squares, and each weight moved by 2. That wasn’t the filter you certified, but within the week the feeling has a ticket number.

Every convex filter is now retrained every night. The newest one gives each message of a marketing campaign a score \(\langle \mathbf w, \mathbf x \rangle\), one weight per word, and pays the square loss of lesson 9b for missing. Each night it trains on the twenty latest labelled campaign messages: three old ones drop out, three new ones come in.

Here’s one week. The weight on “free” went 2.2, then −8.2, then −2.2, then −5.9. The weight on “offer” jumped from −0.3 to 11.8. The **production error**, the filter’s average loss on fresh campaign mail, swung from 0.384 to 0.632 and back to 0.387.

Nothing is broken. The problem is convex, and the solver finds a true minimum of the training loss every night. Still, three messages out of twenty throw the weights across the room, and the quality goes with them.

So: **can a learner sit still?** And if it could, would it generalize for that very reason?

## Five words that travel together

Let’s shrink the mail room until everything in it can be computed. Call it the **campaign world**. The campaign has five words that always travel together: “free”, “gift”, “prize”, “bonus” and “offer”. A message is a list \(\mathbf x\) of five numbers, one per word, and its label is \(y = +1\) for junk or \(-1\) for keep. A message is drawn like this:

1. Flip a fair coin for the label \(y\).
2. Draw the campaign signal \(f\): \(0.4\,y\) with probability 0.8, and \(-0.4\,y\) with probability 0.2. So the words point the right way 80% of the time.
3. Give each word the signal plus its own tiny jitter, \(x_j = f + e_j\), where \(e_j\) is \(+0.04\) or \(-0.04\), by five more fair coins.

The five words are near-twins: they all carry \(f\), plus a little noise that says nothing about the label. (No message is longer than \(0.985\), so every one fits in the unit ball.)

The loss is the **half square loss**: lesson 9b’s square loss with a \(\tfrac12\) in front, which changes no winner when nothing else is charged, and cancels a 2 later.

::: formula
\[ \part{loss}{\ell(\mathbf w, (\mathbf x, y))} = \part{half}{\tfrac12}\, \part{square}{\big(} \part{miss}{\part{score}{\langle \mathbf w, \mathbf x \rangle} - y} \part{square}{\big)^2} \]

```python
w, y = [0.3] * 5, 1
x = [0.44, 0.36, 0.44, 0.44, 0.36]
<<score|score = sum(a * b for a, b in zip(w, x))>>
<<miss|miss = score - y>>
<<loss|loss>> = <<square|miss ** 2>> <<half|/ 2>>
print(round(score, 3), round(loss, 4))
```

```text
0.612 0.0753
```

- score: Multiply each word’s number by its weight and add. That’s the inner product from lesson 9a.
  Here: a junk message, scored with 0.3 on every word, gets 0.612.
- miss: How far the score lands from the label.
  Here: \(0.612 - 1 = -0.388\).
- square: Squaring makes every miss count as a cost, and big misses cost much more.
  Here: \(0.388^2 \approx 0.151\).
- half: And half of that.
  Here: 0.0753.
- loss: What the weights \(\mathbf w\) pay on this one example, the pair \((\mathbf x, y)\).
  Here: 0.0753.
- all: **Half the squared distance between the score and the label.**
  Here: \(\tfrac12 (0.612 - 1)^2\).
:::

In a world this small the true risk, the production error, has a formula. It needs only two summaries of the weights: the **total** \(s = \sum_j w_j\), the five weights added up, and the squared length \(q = \|\mathbf w\|^2 = \sum_j w_j^2\).

::: formula
\[ \part{risk}{L_{\mathcal D}(\mathbf w)} = \part{half}{\tfrac12} \big( \part{signal}{0.16\, s^2} + \part{noise}{0.0016\, q} - \part{agree}{0.48\, s} + \part{one}{1} \big) \]

```python
w = [0.3] * 5
s, q = sum(w), sum(v * v for v in w)
<<signal|signal = 0.16 * s * s>>
<<noise|noise = 0.0016 * q>>
<<agree|agree = 0.48 * s>>
<<one|one = 1>>
<<risk|L_D>> = (signal + noise - agree + one) <<half|/ 2>>
print(round(L_D, 5))
```

```text
0.32036
```

- signal: The average squared score that comes from the shared signal.
  Here: \(s = 1.5\), so 0.36.
- noise: The extra squared score that comes from the five private jitters. It grows with the length of the weights.
  Here: \(q = 0.45\), so 0.00072.
- agree: Twice the average of score times label. Agreeing with the labels lowers the cost.
  Here: 0.72.
- one: The average of \(y^2\), which is always 1.
  Here: 1.
- half: The half of the half square loss.
  Here: half of 0.64072.
- risk: The loss averaged over every message that could arrive.
  Here: 0.32036.
- all: **The production error is a parabola in the total, plus a small charge for length.**
  Here: \(\tfrac12(0.36 + 0.00072 - 0.72 + 1)\).
:::

The best you can do is about 0.2994 on every word, with production error 0.320. All zeros, a filter that always scores 0, costs 0.5.

::: fold Where the formula comes from, and a check by brute force
Expand the square and average term by term, writing \(\mathbb E\) for “the average over random messages”. For two different words, \(\mathbb E[x_j x_k] = \mathbb E[f^2] = 0.16\), since the jitters have mean 0 and are independent of each other and of \(f\). For one word with itself, \(\mathbb E[x_j^2] = 0.16 + 0.04^2 = 0.1616\). With the label, \(\mathbb E[y x_j] = \mathbb E[y f] = 0.4 \cdot (0.8 - 0.2) = 0.24\). So the average squared score is \(0.16 s^2 + 0.0016 q\), the average of score times label is \(0.24 s\), and \(L_{\mathcal D}(\mathbf w) = \tfrac12 (0.16 s^2 + 0.0016 q - 0.48 s + 1)\).

The best weights put the same \(c\) on every word. Then \(s = 5c\), \(q = 5c^2\), and the bracket is \(4.008c^2 - 2.4c + 1\), lowest at \(c = 2.4/8.016 \approx 0.2994\).

Now don’t trust the algebra. Draw 200,000 messages and average the loss:

```python
import random

def draw(rng):
    y = rng.choice((1, -1))
    f = .4 * y * rng.choice((1, 1, 1, 1, -1))
    return [f + rng.choice((.04, -.04)) for _ in range(5)], y

def L_D(w):
    s, q = sum(w), sum(v * v for v in w)
    return (.16 * s * s + .0016 * q - .48 * s + 1) / 2

rng, w, N, total = random.Random(0), [0.3] * 5, 200_000, 0
for _ in range(N):
    x, y = draw(rng)
    total += (sum(a * b for a, b in zip(w, x)) - y) ** 2 / 2
print(round(total / N, 3), round(L_D(w), 3))
print(round(L_D([0.2994] * 5), 3), round(L_D([0] * 5), 3))
```

It prints `0.321 0.32`, then `0.32 0.5`.
:::

### What the week agrees on

The nightly job runs ERM, which here is plain least squares from lesson 9b. Here is the whole week.

| night | error | weights (free, gift, prize, bonus, offer) |
|---|---|---|
| 1 | 0.384 | 2.2, 5.7, −6.4, 0.4, −0.3 |
| 2 | 0.632 | −8.2, −3.3, −8.6, 9.9, 11.8 |
| 3 | 0.387 | −2.2, 2.7, −6.1, 1.5, 5.7 |
| 4 | 0.485 | −5.9, −5.4, −2.6, 5.5, 10.1 |
| 5 | 0.448 | −5.0, −4.8, −2.5, 5.7, 8.3 |
| 6 | 0.478 | −6.1, −4.7, −2.9, 4.9, 10.3 |

::: guess
These weights look like noise, many of them ten to forty times the best value of 0.3. Yet one thing about them hardly moves all week. What is it?

- The sign of “free”: Check night 1 against night 2.
+ The total of the five: Yes. Add up any row.
- Their squared length: Night 1’s is about 78 and night 2’s about 389. Not that.

---

Look back at the formula for the production error: it cares mostly about that total \(s\), and the split shows up only in the tiny term \(0.0016\,q\). Night 1 adds up to 1.62, night 2 to 1.61, night 3 to 1.58, and all six nights stay between 1.52 and 1.70. **The learner knows how junky the campaign is. What it can’t decide is how to split the blame** among five words that always show up together.
:::

Why would twenty messages leave the split open? Picture the training loss \(L_S(\mathbf w)\) as a landscape over the weights. Walk in a direction \(\mathbf u\) of length 1, and ask how sharply the ground curves upward under your feet. That **curvature** is the second derivative of the loss along the walk. Here’s what night 1’s ground looks like from above, with contour lines as on a hiking map:

[[diagram:valley]]

::: formula
\[ \part{curv}{\text{curvature along } \mathbf u} = \part{avg}{\frac{1}{m} \sum_{i=1}^m} \part{square}{\big(} \part{dot}{\langle \mathbf u, \mathbf x_i \rangle} \part{square}{\big)^2} \]

```python
import random

def draw(rng):
    y = rng.choice((1, -1))
    f = .4 * y * rng.choice((1, 1, 1, 1, -1))
    return [f + rng.choice((.04, -.04)) for _ in range(5)], y

rng = random.Random(16)
S = [draw(rng) for _ in range(20)]

def curvature(u):
    length = sum(a * a for a in u) ** 0.5
    u = [a / length for a in u]
    <<dot|dots = [sum(a * b for a, b in zip(u, x)) for x, _ in S]>>
    return <<avg|sum(<<square|t * t>> for t in dots) / len(S)>>

<<curv|print(round(curvature([1, 1, 1, 1, 1]), 3))
print(round(curvature([1, -1, 0, 0, 0]), 4))
print(round(curvature([0, 0, 1, 1, -2]), 4))>>
```

```text
0.814
0.0019
0.0019
```

- dot: How much message \(i\)’s score changes when you move the weights one step along \(\mathbf u\).
  Here: raising all five words together moves every score by about 0.9. Moving weight from “gift” to “free” barely moves any score.
- square: Square that change.
  Here: about 0.8 for “all together”.
- avg: Average over the \(m\) training messages.
  Here: night 1’s twenty.
- curv: How steeply the training loss bends along \(\mathbf u\). (Each message’s loss is a parabola along the walk, with second derivative \(\langle \mathbf u, \mathbf x_i \rangle^2\).)
  Here: 0.814 for the total, 0.0019 for two ways of shuffling weight around.
- all: **The average squared effect that a direction has on the training scores.**
  Here: 400 times more for the total than for a shuffle.
:::

Along the total, the ground climbs steeply. Along the shuffles it’s a long, almost flat **valley**. Sliding the weight from “free” over to “bonus” hardly changes the training loss, so whatever tiny tilt the jitter happens to give the valley floor decides where the bottom is. Three new messages give it a new tilt, and the minimum slides from one end to the other.

::: /guess

Production pays for it because fresh messages have their own jitter. Huge weights of opposite signs turn that jitter into big random swings of the score: on night 2, \(q\) is about 389, and \(\tfrac12 \cdot 0.0016\,q\) alone adds about 0.3 to the error. Over 3,000 separate training sequences of twenty, ERM’s production error averages about 0.43, against a best possible of 0.320.

Now go and shake it yourself.

[[lab]]

## Put a price on size

How do you stop a learner from sliding along the valley? Lesson 12b kept the weights inside a ball, \(\|\mathbf w\| \le B\). Here’s a softer fence: let the learner go anywhere, and send it the bill.

Night 2’s weights have squared length about 389. The best weights have about 0.45. Charge 0.02 for every unit, on top of the training loss: night 2’s answer now owes about 7.8, more than any sensible training loss here, and the best weights owe 0.009. The learner still minimizes. It just can’t hand you night 2’s monster any more.

**Definition (regularized loss minimization).** Pick a function \(R : \mathbb R^d \to \mathbb R\) that puts a price on each weight vector: a **regularization function**. **Regularized loss minimization**, **RLM** for short, answers with a \(\mathbf w\) that makes \(L_S(\mathbf w) + R(\mathbf w)\) as small as it can be, written \(A(S) \in \operatorname*{argmin}_{\mathbf w} \big( L_S(\mathbf w) + R(\mathbf w) \big)\).

So \(R\) is a price list. It says which answers you find suspicious before seeing any data: you might charge for length, or for the number of weights that aren’t zero, much as lesson 7b charged for long descriptions. We’ll use the simplest price, \(R(\mathbf w) = \lambda \|\mathbf w\|^2\) with \(\lambda > 0\), called **Tikhonov regularization**. The number \(\lambda\) (“lambda”) is the **regularization weight**, or regularization parameter. And \(\|\mathbf w\| = \sqrt{\sum_{i=1}^d w_i^2}\) is the length from lesson 9a.

The smallest case that shows the trade has one word and three messages: \((0.4, +1)\), \((-0.4, -1)\), and \((0.4, -1)\), a junk-looking one that a user kept. Take \(\lambda = 0.05\).

::: formula
\[ \part{out}{A(S)} = \part{argmin}{\operatorname*{argmin}_{w}} \big( \part{fit}{L_S(w)} + \part{price}{\lambda w^2} \big) \]

```python
S, lam = [(0.4, 1), (-0.4, -1), (0.4, -1)], 0.05
loss = lambda w, z: (w * z[0] - z[1]) ** 2 / 2
<<fit|L_S = lambda w: sum(loss(w, z) for z in S) / len(S)>>
<<price|price = lambda w: lam * w * w>>
grid = [i / 1000 for i in range(-3000, 3001)]
<<out|best>> = <<argmin|min(grid, key=lambda w: L_S(w) + price(w))>>
for w in (0.0, 1.0, best):
    print(w, round(L_S(w), 4), round(price(w), 4),
          round(L_S(w) + price(w), 4))
```

```text
0.0 0.5 0.0 0.5
1.0 0.4467 0.05 0.4967
0.513 0.4527 0.0132 0.4658
```

- fit: The average loss on the training sequence \(S\). With any loss, \(L_S(\mathbf w) = \frac1m \sum_{i=1}^m \ell(\mathbf w, z_i)\).
  Here: at \(w = 1\) the three losses are 0.18, 0.18 and 0.98, so 0.4467.
- price: What the size of the weight costs.
  Here: at \(w = 1\), 0.05.
- argmin: Not the smallest value: the \(w\) where the smallest value happens. The code tries a fine grid.
  Here: the totals are 0.5 at \(w = 0\), 0.4967 at \(w = 1\), and 0.4658 at \(w = 0.513\).
- out: What the learner hands back.
  Here: 0.513.
- all: **The weight with the best trade between fitting and staying small.**
  Here: it pays a little of each, 0.4527 of loss and 0.0132 of price.
:::

The sum \(f_S(\mathbf w) = L_S(\mathbf w) + \lambda \|\mathbf w\|^2\) is the **regularized objective**.

Now the valley. Along any direction of length 1, the price \(\lambda \|\mathbf w\|^2\) is a parabola with second derivative \(2\lambda\). So it adds \(2\lambda\) of curvature in **every** direction. On night 1’s messages with \(\lambda = 0.02\), the flat shuffles go from 0.0019 to 0.0419, and the steep total from 0.814 to 0.854. The steep direction hardly notices. The flat one gets a real bottom, one that the jitter can’t push around so easily.

[[diagram:penalty]]

The price also makes the minimizer **stable**: it moves less when the data move a little. That’s the reading we’ll follow, and for the right kind of loss it will prove that the learner can’t overfit by much, on average.

::: fold Isn’t this just structural risk minimization again?
Close. Take the nested classes \(\mathcal H_1 \subset \mathcal H_2 \subset \dots\) with \(\mathcal H_i = \{\mathbf w : \|\mathbf w\|^2 \le i\}\). If the number of examples each class needs grows with \(i\), then charging \(\lambda\|\mathbf w\|^2\) is a sliding-scale version of lesson 7a’s “pay more for a bigger class”, and RLM behaves like SRM over that sequence.
:::

## Ridge regression

Tikhonov regularization plus linear regression with the half square loss is called **ridge regression**:

\[ A(S) = \operatorname*{argmin}_{\mathbf w \in \mathbb R^d} \big( \lambda \|\mathbf w\|^2 + L_S(\mathbf w) \big). \]
Tip: Choose the weights that keep two things small together: the error on your training mail and the size of the weights, with \(\lambda\) as the price of size.

Before any algebra, here’s what it does. Same week, same messages, same replacements, \(\lambda = 0.02\):

| night | ERM error | ridge error | ridge weights (free, gift, prize, bonus, offer) |
|---|---|---|---|
| 1 | 0.384 | 0.322 | 0.37, 0.48, 0.07, 0.42, 0.30 |
| 2 | 0.632 | 0.321 | 0.18, 0.47, −0.05, 0.44, 0.38 |
| 3 | 0.387 | 0.322 | 0.23, 0.48, 0.04, 0.42, 0.48 |
| 4 | 0.485 | 0.323 | 0.16, 0.26, 0.20, 0.42, 0.62 |
| 5 | 0.448 | 0.323 | 0.16, 0.25, 0.23, 0.42, 0.61 |
| 6 | 0.478 | 0.323 | 0.15, 0.24, 0.22, 0.38, 0.67 |

The wild swings are gone. The weights still drift, but by a few tenths instead of by ten or so, and the production error stays next to the best 0.320. It worked this week, with a \(\lambda\) that came out of nowhere. A promise about an ordinary night needs something that averages over nights, and that’s coming.

### Where those numbers come from

You solve it like lesson 9b’s least squares, by setting the gradient to zero, and you get a linear system with the same \(A = \sum_i \mathbf x_i \mathbf x_i^\top\) and \(\mathbf b = \sum_i y_i \mathbf x_i\). (The matrix \(A\) and the learner \(A(S)\) share a letter. The learner always carries its argument.)

::: formula
\[ \big( \part{price}{2 \lambda m I} + \part{a}{A} \big)\, \part{w}{\mathbf w} = \part{b}{\mathbf b} \]

```python
S, lam = [(0.4, 1), (-0.4, -1), (0.4, -1)], 0.05
m = len(S)
<<a|A = sum(x * x for x, _ in S)>>
<<b|b = sum(y * x for x, y in S)>>
<<price|price = 2 * lam * m>>
<<w|w = b / (price + A)>>
print(round(A, 2), round(b, 2), round(price, 2))
print(round(w, 4))
```

```text
0.48 0.4 0.3
0.5128
```

- a: A table of how often words \(j\) and \(k\) light up together, \(\sum_i x_{i,j} x_{i,k}\). With one word it’s a single number.
  Here: \(0.16 \cdot 3 = 0.48\).
- b: How much each word leans toward junk: the messages added up, each signed by its label.
  Here: \(0.4 + 0.4 - 0.4 = 0.4\).
- price: \(I\) is the identity matrix, 1 on the diagonal and 0 elsewhere. So this adds \(2\lambda m\) to each diagonal entry of \(A\).
  Here: \(2 \cdot 0.05 \cdot 3 = 0.3\).
- w: Solve the system. With one word that’s a division.
  Here: \(0.4 / 0.78 \approx 0.5128\), the point the grid search found.
- all: **Least squares’ system, with \(2\lambda m\) added to the diagonal.**
  Here: \(0.78\,w = 0.4\).
:::

That \(2\lambda m\) on the diagonal also means there is **always exactly one answer**, even for twin words: \(\mathbf w = (2\lambda m I + A)^{-1} \mathbf b\), for every \(\lambda > 0\). Lesson 9b needed the pseudoinverse there. Ridge never does.

::: romanesco
Step away from ridge’s answer by any \(\boldsymbol\Delta\), and the objective rises by at least \(\lambda \|\boldsymbol\Delta\|^2\). The bowl has a minimum steepness that you chose. Later on, that one line becomes the whole stability argument.
:::

::: fold The full statement, derivation and proof
**Claim (ridge always has one solution).** For every \(\lambda > 0\), the matrix \(2\lambda m I + A\) is invertible, all its eigenvalues are at least \(2\lambda m\), and \(\mathbf w = (2\lambda m I + A)^{-1} \mathbf b\) is the unique minimizer of the ridge objective.

The trick: \(A\) can’t push any eigenvalue below zero, so the \(2\lambda m\) lifts every one of them off zero.

**The gradient.** The gradient of \(\lambda\|\mathbf w\|^2\) is \(2\lambda \mathbf w\). By the chain rule, the gradient of one loss term is \((\langle \mathbf w, \mathbf x_i \rangle - y_i)\, \mathbf x_i\), where the half has cancelled the 2.

::: formula
\[ \part{grad}{\nabla f_S(\mathbf w)} = \part{price}{2 \lambda \mathbf w} + \part{avg}{\frac1m \sum_{i=1}^m} \part{term}{(\part{miss}{\langle \mathbf w, \mathbf x_i \rangle - y_i})\, \mathbf x_i} \]

```python
S, lam, w = [(0.4, 1), (-0.4, -1), (0.4, -1)], 0.05, 1.0
<<miss|misses = [w * x - y for x, y in S]>>
<<term|terms = [e * x for e, (x, _) in zip(misses, S)]>>
<<price|price = 2 * lam * w>>
<<grad|grad>> = price + <<avg|sum(terms) / len(S)>>
print(round(grad, 4))
```

```text
0.1267
```

- miss: How far message \(i\)’s score is from its label.
  Here: at \(w = 1\): \(-0.6\), \(0.6\) and \(1.4\).
- term: The miss times the message itself.
  Here: \(-0.24\), \(-0.24\) and \(0.56\).
- avg: Average them.
  Here: \(0.08 / 3 \approx 0.0267\).
- price: The price’s own slope, pointing away from zero.
  Here: \(2 \cdot 0.05 \cdot 1 = 0.1\).
- grad: One partial derivative per weight, pointing uphill.
  Here: 0.1267, so \(w = 1\) is too high.
- all: **The slope of the price plus the average slope of the losses.**
  Here: \(0.1 + 0.0267\).
:::

Multiply \(\nabla f_S(\mathbf w) = \mathbf 0\) by \(m\). Since \(\sum_i \mathbf x_i \langle \mathbf x_i, \mathbf w \rangle = A\mathbf w\), what’s left is \((2\lambda m I + A)\,\mathbf w = \mathbf b\).

*Proof of the claim.* First invertibility, then that the solution really is the minimum.
::: steps
**\(A\) is positive semidefinite**, which means \(\mathbf v^\top A \mathbf v \ge 0\) for every \(\mathbf v\).
Why: \(\mathbf v^\top A \mathbf v = \sum_i \mathbf v^\top \mathbf x_i \mathbf x_i^\top \mathbf v = \sum_i \langle \mathbf v, \mathbf x_i \rangle^2\), a sum of squares.
**So \(\mathbf v^\top (2\lambda m I + A)\, \mathbf v \ge 2\lambda m \|\mathbf v\|^2\).**
Why: the left side is \(2\lambda m \|\mathbf v\|^2 + \mathbf v^\top A \mathbf v\).
**The matrix is invertible.**
Why: if \((2\lambda m I + A)\mathbf v = \mathbf 0\), the left side above is 0, so \(2\lambda m \|\mathbf v\|^2 \le 0\) and \(\mathbf v = \mathbf 0\). A square matrix that sends only \(\mathbf 0\) to \(\mathbf 0\) is invertible.
**Every eigenvalue \(\mu\) is at least \(2\lambda m\).**
Why: for a unit eigenvector \(\mathbf v\), \(\mu = \mathbf v^\top (2\lambda m I + A) \mathbf v \ge 2\lambda m\).
:::

Now step away from any point \(\mathbf w\) by \(\boldsymbol\Delta\), as lesson 9b did:

::: formula
\[ \part{new}{f_S(\mathbf w + \boldsymbol\Delta)} = \part{old}{f_S(\mathbf w)} + \part{slope}{\langle \nabla f_S(\mathbf w), \boldsymbol\Delta \rangle} + \part{bend}{\frac{1}{2m} \sum_{i=1}^m \langle \boldsymbol\Delta, \mathbf x_i \rangle^2} + \part{price}{\lambda \|\boldsymbol\Delta\|^2} \]

```python
S, lam = [(0.4, 1), (-0.4, -1), (0.4, -1)], 0.05
m = len(S)
f = lambda w: (sum((w * x - y) ** 2 for x, y in S) / 2 / m
               + lam * w * w)
w, d = 1.0, -0.5
<<old|old = f(w)>>
grad = 2 * lam * w + sum((w * x - y) * x for x, y in S) / m
<<slope|slope = grad * d>>
<<bend|bend = sum((d * x) ** 2 for x, _ in S) / (2 * m)>>
<<price|price = lam * d * d>>
<<new|new = f(w + d)>>
print(round(new, 4), round(old + slope + bend + price, 4))
```

```text
0.4658 0.4658
```

- old: Where you stand.
  Here: \(f_S(1) = 0.4967\).
- slope: The first-order change: slope times step.
  Here: \(0.1267 \cdot (-0.5) \approx -0.063\).
- bend: The losses curving upward. It’s never negative.
  Here: \(0.25 \cdot 0.08 = 0.02\).
- price: The price curving upward.
  Here: \(0.05 \cdot 0.25 = 0.0125\).
- new: Where you land.
  Here: \(f_S(0.5) = 0.4658\).
- all: **New value = old value + slope term + two terms that only go up.**
  Here: both sides give 0.4658.
:::

This is an equality, not an approximation: \(\lambda\|\mathbf w + \boldsymbol\Delta\|^2 = \lambda\|\mathbf w\|^2 + 2\lambda \langle \mathbf w, \boldsymbol\Delta \rangle + \lambda\|\boldsymbol\Delta\|^2\), and each loss is a parabola with nothing beyond the square term. At the solution of the system the gradient is zero, so \(f_S(\mathbf w + \boldsymbol\Delta) - f_S(\mathbf w) \ge \lambda \|\boldsymbol\Delta\|^2\), which is strictly positive for every \(\boldsymbol\Delta \ne \mathbf 0\). So it is the one and only minimizer. \(\blacksquare\)
:::

::: fold The program behind both tables
`fit` appends each label to its message, builds the system \([\,2\lambda m I + A \mid \mathbf b\,]\), and solves it by Gauss–Jordan elimination: divide a row by its diagonal entry, subtract multiples of it from the others to clear that column, and repeat for every column. With `lam = 0` it is plain least squares.

```python
import random

def draw(rng):
    y = rng.choice((1, -1))
    f = .4 * y * rng.choice((1, 1, 1, 1, -1))
    return [f + rng.choice((.04, -.04)) for _ in range(5)], y

def fit(S, lam):
    X, k = [x + [y] for x, y in S], 2 * lam * len(S)
    M = [[sum(r[i] * r[j] for r in X) + k * (i == j)
          for j in range(6)] for i in range(5)]
    for c in range(5):
        M[c] = [v / M[c][c] for v in M[c]]
        for r in set(range(5)) - {c}:
            M[r] = [v - M[r][c] * p for v, p in zip(M[r], M[c])]
    return [row[5] for row in M]

L_D = lambda w: (.16 * sum(w) ** 2 + .0016 * sum(v * v for v in w)
                 - .48 * sum(w) + 1) / 2
rng = random.Random(16)
S = [draw(rng) for _ in range(20)]
for night in range(1, 7):
    for lam in (0, 0.02):
        w = fit(S, lam)
        print(night, [round(v, 2) for v in w], round(L_D(w), 3))
    for i in rng.sample(range(20), 3):
        S[i] = draw(rng)
```
:::

## Swap one message yourself

Time to say what went wrong on night 2, precisely. ERM’s weights cost 0.202 on their own twenty messages and 0.632 on fresh ones. A learner **overfits** when its true risk \(L_{\mathcal D}(A(S))\) is much larger than its empirical risk \(L_S(A(S))\). From here on we look at that difference averaged over all the training sequences the mail could have sent: the **overfitting gap**, \(\mathbb E_{S \sim \mathcal D^m}[L_{\mathcal D}(A(S)) - L_S(A(S))]\). (\(S \sim \mathcal D^m\) is lesson 2’s “\(m\) independent examples from \(\mathcal D\)”.)

It’s about averages, not about tonight. And it takes the whole distribution to compute, which you don’t have. So here’s a different-looking question, one you can count by hand: **how much does the learner change its mind about one message when it trains without it?**

Take a training sequence \(S = (z_1, \dots, z_m)\) and one more fresh example \(z'\). The **replace-one sequence** is \(S\) with its \(i\)th example swapped for the fresh one:

\[ S^{(i)} = (z_1, \dots, z_{i-1}, z', z_{i+1}, \dots, z_m). \]

Train on both, and look at the message that was thrown out, \(z_i\). The **replace-one change** is \(\ell(A(S^{(i)}), z_i) - \ell(A(S), z_i)\): what the learner that never saw \(z_i\) pays on it, minus what the learner that trained on it pays. (In the first lab you watched weights travel. What counts here is different: how much more you pay on the message you took away.)

You’d expect that to be zero or more, since seeing a message should help on that message. And a big one means the answer about \(z_i\) hangs on having seen it, which smells like overfitting.

Now do it by hand, in the smallest world there is. One newsletter goes to everybody, the same words every time. Half the readers call it junk (\(+1\)) and half call it keep (\(-1\)): a fair coin. The message is just \(x = 1\), so the filter is a single weight, and least squares makes it the average of the training labels. Train on \(m = 2\) of them.

[[lab-swap]]

## What a swap measures

You counted one side of an equation by swapping. The other side, the gap, needed the true risk. They came out equal, and here’s why, in three moves.

[[diagram:exchange]]

**One: a fresh message and the swapped-out message are strangers in the same way.** \(S\) and \(z'\) are \(m + 1\) independent draws from one source, so it can’t matter which of them we call the spare. The top row, “train on \(S\), test on a fresh message”, has the same average as the bottom row, “train on \(S^{(i)}\), test on \(z_i\)”. The top row averages to the true risk.

**Two: the training loss is the loss on message \(i\), left in, averaged over \(i\).** That’s all an average over the training sequence is.

**Three: subtract.** On average, true risk minus training loss is the loss on \(z_i\) taken out minus the loss on \(z_i\) left in. So **the average change under a swap is exactly the average overfitting.**

Nothing in those moves asked the learner to be stable. It holds for every learner, a jumpy one included. Stability is what makes the number small. Here it is exactly:

**Theorem (the swap identity: stable rules do not overfit).** Let \(\mathcal D\) be a distribution, let \(S = (z_1, \dots, z_m) \sim \mathcal D^m\), let \(z' \sim \mathcal D\) be independent of \(S\), and let \(i\) be drawn uniformly from \([m] = \{1, \dots, m\}\), independently of both. Then for every deterministic learner \(A\), whenever the expectations exist,

::: formula
\[ \begin{aligned} &\part{gap}{\mathbb E_{S}} \big[ \part{true}{L_{\mathcal D}(A(S))} - \part{train}{L_S(A(S))} \big] \\ &= \part{avg}{\mathbb E_{S, z', i}} \big[ \part{without}{\ell(A(S^{(i)}), z_i)} - \part{with}{\ell(A(S), z_i)} \big] \end{aligned} \]

```python
from itertools import product

A = lambda S: sum(S) / len(S)
loss = lambda w, y: (w - y) ** 2 / 2
<<true|L_D = lambda w: (loss(w, 1) + loss(w, -1)) / 2>>
<<train|L_S = lambda w, S: sum(loss(w, y) for y in S) / len(S)>>
m, gap, changes = 2, [], []
for S in product((1, -1), repeat=m):
    <<gap|gap.append(L_D(A(S)) - L_S(A(S), S))>>
    for z_new, i in product((1, -1), range(m)):
        S_i = S[:i] + (z_new,) + S[i + 1:]
        <<without|without = loss(A(S_i), S[i])>>
        <<with|with_it = loss(A(S), S[i])>>
        <<avg|changes.append(without - with_it)>>
print(sum(gap) / len(gap), sum(changes) / len(changes))
```

```text
0.5 0.5
```

- true: The true risk of the trained weight: its loss on a fresh message.
  Here: a fresh label is \(+1\) or \(-1\), half each.
- train: The training loss of the same weight.
  Here: for \(S\) = (junk, junk), \(w = 1\) and \(L_S = 0\).
- gap: True minus training, averaged over every training sequence.
  Here: the four gaps are 1, 0, 0 and 1.
- without: What the learner that trained on \(S^{(i)}\), without \(z_i\), pays on \(z_i\).
  Here: the “after” number in your grid.
- with: What the learner that trained on \(z_i\) pays on it.
  Here: the “before” number.
- avg: The difference, averaged over the training sequence, the fresh example and the position.
  Here: your sixteen cells.
- all: **On average, true risk exceeds training loss by exactly what an example’s loss grows when you swap it out.**
  Here: 0.5 on both sides.
:::

Notice what never showed up: no class size, no VC dimension, no uniform convergence. That answers the question lesson 12b left open. Yes, a learner can generalize because it sits still: if swapping one message barely changes what it pays on that message, its gap is small, on average.

::: fold The full proof, in four steps
*Proof.* Rewrite each of the two terms on the left, then subtract.
For a randomized learner, condition on its random bits. The expectations exist when the loss is bounded, or when there are only finitely many possible examples (and the learner picks one answer for each training sequence).

::: steps
**The true risk is a loss on the fresh example.** \(\mathbb E_S[L_{\mathcal D}(A(S))] = \mathbb E_{S, z'}[\ell(A(S), z')]\).
Why: fix \(S\), so \(A(S)\) is one fixed hypothesis. \(z'\) is independent of \(S\), so it is still a draw from \(\mathcal D\), and \(\mathbb E_{z'}[\ell(A(S), z')] = L_{\mathcal D}(A(S))\) by the definition of the true risk. Then average over \(S\).
**Trade places.** For every fixed \(i\), \(\mathbb E_{S, z'}[\ell(A(S), z')] = \mathbb E_{S, z'}[\ell(A(S^{(i)}), z_i)]\).
Why: the joint distribution of \((z_1, \dots, z_m, z')\) is a product of \(m + 1\) identical factors, so it doesn’t change when positions \(i\) and \(m + 1\) are exchanged. The exchange turns \(S\) into \(S^{(i)}\) and \(z'\) into \(z_i\). So \((S^{(i)}, z_i)\) is distributed exactly like \((S, z')\). It holds for each \(i\), so it holds on average over \(i \sim U(m)\), where \(U(m)\) is the uniform distribution on \([m]\).
**The empirical risk is a loss on example \(i\).** \(\mathbb E_S[L_S(A(S))] = \mathbb E_{S, i}[\ell(A(S), z_i)]\).
Why: \(L_S(A(S)) = \frac1m \sum_{i=1}^m \ell(A(S), z_i)\), and an average over \(i\) with weights \(1/m\) is an expectation over \(i \sim U(m)\). Adding \(z'\) to the average changes nothing, since it isn’t used.
**Subtract.** The gap equals \(\mathbb E_{S, z', i}[\ell(A(S^{(i)}), z_i) - \ell(A(S), z_i)]\). \(\blacksquare\)
Why: the difference of two expectations is the expectation of the difference.
:::
:::

::: fold The same swap with a ridge learner, and a bigger check
In the three-message world with \(\lambda = 0.05\), swap the kept message \(z_3 = (0.4, -1)\) for \(z' = (0.4, +1)\). Ridge moves from \(w = 0.5128\) to \(w = 1.5385\), and on \(z_3\) the loss goes from 0.7262 to 1.3047, a change of 0.5786.

[[diagram:replace-one]]

```python
S, lam, z_new, i = [(.4, 1), (-.4, -1), (.4, -1)], .05, (.4, 1), 2
loss = lambda w, z: (w * z[0] - z[1]) ** 2 / 2

def A(S):
    a, b = sum(x * x for x, _ in S), sum(x * y for x, y in S)
    return b / (a + 2 * lam * len(S))

S_i = S[:i] + [z_new] + S[i + 1:]
w, w_i, z_i = A(S), A(S_i), S[i]
print(round(w, 4), round(w_i, 4))
print(round(loss(w_i, z_i), 4), round(loss(w, z_i), 4),
      round(loss(w_i, z_i) - loss(w, z_i), 4))
```

It prints `0.5128 1.5385`, then `1.3047 0.7262 0.5786`.

Now the theorem itself on a learner that overfits. The **one-word world** is the campaign world with only “free” and no jitter: \(x = 0.4\,y\) with probability 0.8 and \(-0.4\,y\) otherwise. There \(L_{\mathcal D}(w) = \tfrac12 (0.16 w^2 - 0.48 w + 1)\), and since \(x^2 = 0.16\) always, ERM is \(w = \sum_i x_i y_i / (0.16\, m)\). Take \(m = 5\) and measure both sides:

```python
import random

def draw(rng):
    y = rng.choice((1, -1))
    return .4 * y * rng.choice((1, 1, 1, 1, -1)), y

loss = lambda w, z: (w * z[0] - z[1]) ** 2 / 2
L_D = lambda w: (.16 * w * w - .48 * w + 1) / 2
A = lambda S: sum(x * y for x, y in S) / (.16 * len(S))
rng, m, N, gap, swap = random.Random(1), 5, 200_000, 0, 0
for _ in range(N):
    S, z = [draw(rng) for _ in range(m)], draw(rng)
    i = rng.randrange(m)
    w, w_i = A(S), A(S[:i] + [z] + S[i + 1:])
    gap += L_D(w) - sum(loss(w, s) for s in S) / m
    swap += loss(w_i, S[i]) - loss(w, S[i])
print(round(gap / N, 3), round(swap / N, 3))
```

It prints `0.128 0.128`. An exact count over the number of messages that point the right way gives \(\mathbb E[L_{\mathcal D}] = 0.384\) and \(\mathbb E[L_S] = 0.256\), a gap of exactly 0.128.
:::

## Steady isn’t the same as good

When the right side is small, the learner deserves a name. **Stable** means: swapping one message costs, on average, at most a small number, and that number doesn’t grow as you get more mail. In the campaign world with twenty messages, ERM’s number is about 0.18.

**Definition (on-average-replace-one stability).** A learner \(A\) is **on-average-replace-one-stable with rate \(\varepsilon(m)\)** when, whatever the distribution \(\mathcal D\), the expected replace-one change stays within \(\varepsilon(m)\):

::: formula
\[ \begin{aligned} &\part{avg}{\mathbb E_{\part{draw}{(S, z') \sim \mathcal D^{m+1},\; i \sim U(m)}}} \big[ \part{without}{\ell(A(S^{(i)}), z_i)} \\ &\qquad\qquad - \part{with}{\ell(A(S), z_i)} \big] \le \part{rate}{\varepsilon(m)}. \end{aligned} \]

- with: What the learner pays on message \(z_i\) after training on it.
  Here: ridge in the three-message world pays 0.7262 on \(z_3\).
- without: What it pays on the same message after you swap it for the fresh one, \(z'\), and train again.
  Here: 1.3047, so this one swap costs 0.5786.
- draw: Everything left to luck: \(m\) training messages and one spare from the same mail, and which position you swap.
  Here: in the campaign world, \(m = 20\) training messages, one spare, and one of 20 positions.
- avg: One swap can be lucky or unlucky, so average the change over all of that.
  Here: for ERM on the campaign, about 0.18.
- rate: The allowance you promise for \(m\) messages, which never grows as \(m\) does.
  Here: ERM’s \(\varepsilon(20)\) can’t be smaller than about 0.18, because the campaign is one of the distributions it has to cover.
- all: Swap one training message for a fresh one, train again, and check the message you took out: on average, the loss on it gets worse by at most \(\varepsilon(m)\), whatever the distribution \(\mathcal D\).
:::

Here \(i \sim U(m)\) says that the position \(i\) is picked uniformly from 1 to \(m\), and the rate \(\varepsilon : \mathbb N \to \mathbb R\) has to be monotonically decreasing: more messages never raise the allowance.

We’ll just say **stable**. By the theorem, a stable learner’s overfitting gap is at most \(\varepsilon(m)\): on average, being stable and not overfitting are the same thing.

::: talk
**Stable:** I always answer \(\mathbf w = \mathbf 0\). Swap any message you like: my replace-one change is exactly zero.

**Accurate:** You score every message 0. In the campaign world that’s a production error of 0.5.

**Stable:** Every single night. No swings, no surprises, and no overfitting gap at all.

**Accurate:** No learning either. My last ERM filter at least fitted its twenty messages.

**Stable:** And then told your manager 0.202 and delivered 0.632.

**Accurate:** Fine. Neither of us is much use alone.
:::

A good learner has to **fit**, meaning low training loss, and be **stable**. The price \(\lambda\) is the dial between the two. Now set it.

::: fold What a rate can look like
Later on you’ll see rates like \(2\rho^2/(\lambda m)\), where \(\rho\) is the speed limit on the loss from lesson 12b. With \(\rho = 0.4\), \(\lambda = 0.05\) and \(m = 20\) that is \(2 \cdot 0.16 / 1 = 0.32\), and doubling \(m\) halves it.
:::

## Fix the bug

The manager wants two promises before a \(\lambda\) goes into the nightly job, both about the average night:

1. On an average morning, the training loss you show her may flatter the filter by at most 0.03: an expected overfitting gap of at most 0.03.
2. The expected production error should be at most 0.34.

Neither can be read off one night. But the theorem gives you both, by turning the expected production error into two things you can measure from training messages and swapped-in ones. Your newsletter world is small enough to check it whole:

::: formula
\[ \begin{aligned} &\part{prod}{\mathbb E_S[L_{\mathcal D}(A(S))]} \\ &= \part{fit}{\mathbb E_S[L_S(A(S))]} \\ &\quad + \mathbb E_{S, z', i}\big[ \part{change}{\ell(A(S^{(i)}), z_i)} \\ &\qquad\qquad\qquad \part{change}{-\, \ell(A(S), z_i)} \big] \end{aligned} \]

```python
from itertools import product

A = lambda S: sum(S) / len(S)
loss = lambda w, y: (w - y) ** 2 / 2
fit, change, prod = [], [], []
for S in product((1, -1), repeat=2):
    w = A(S)
    <<prod|prod.append((loss(w, 1) + loss(w, -1)) / 2)>>
    <<fit|fit.append(sum(loss(w, y) for y in S) / 2)>>
    for z, i in product((1, -1), (0, 1)):
        S_i = S[:i] + (z,) + S[i + 1:]
        <<change|change.append(loss(A(S_i), S[i]) - loss(w, S[i]))>>
mean = lambda v: sum(v) / len(v)
print(mean(fit), mean(change), mean(fit) + mean(change))
print(mean(prod))
```

```text
0.25 0.5 0.75
0.75
```

- fit: The **expected training loss**: the loss of the learner’s own answer on its own messages, averaged over training sequences.
  Here: 0, 0.5, 0.5 and 0, so 0.25.
- change: The expected replace-one change, which by the theorem is the expected gap.
  Here: your sixteen cells, 0.5.
- prod: The expected production error: the true risk of the trained filter, averaged over training sequences. The code can compute it only because it built the world.
  Here: 1, 0.5, 0.5 and 1, so 0.75.
- all: **Expected production error = expected training loss + expected replace-one change.** It’s the theorem with the training loss moved to the other side.
  Here: \(0.25 + 0.5 = 0.75\).
:::

The same measurement on the campaign, for ERM, over 20,000 simulated training sequences of twenty:

| training loss | replace-one change | the two added | production error, by the formula |
|---|---|---|---|
| 0.240 | 0.184 | 0.424 | 0.425 |

So ERM breaks both promises: its gap is six times the allowance, and its production error is far above 0.34. (The last two columns differ by simulation noise.)

::: fold The program behind the campaign numbers
Very rarely, about once in 100,000 draws, twenty messages leave a tie: many weight vectors fit them equally well. ERM needs a rule for that, and the theorem holds with any fixed one. This program adds a vanishingly small price, which picks just about the shortest of the tied answers.

```python
import random

def draw(rng):
    y = rng.choice((1, -1))
    f = .4 * y * rng.choice((1, 1, 1, 1, -1))
    return [f + rng.choice((.04, -.04)) for _ in range(5)], y

def train(S, lam):
    X, k = [x + [y] for x, y in S], 2 * lam * len(S)
    M = [[sum(r[i] * r[j] for r in X) + k * (i == j)
          for j in range(6)] for i in range(5)]
    for c in range(5):
        if abs(M[c][c]) < 1e-9:
            return train(S, 1e-8)
        M[c] = [v / M[c][c] for v in M[c]]
        for r in set(range(5)) - {c}:
            M[r] = [v - M[r][c] * p for v, p in zip(M[r], M[c])]
    return [row[5] for row in M]

loss = lambda w, z: (sum(a * b for a, b in zip(w, z[0]))
                     - z[1]) ** 2 / 2
L_D = lambda w: (.16 * sum(w) ** 2 + .0016 * sum(v * v for v in w)
                 - .48 * sum(w) + 1) / 2
rng, m, N, lam = random.Random(1), 20, 20_000, 0
fit = change = prod = 0
for _ in range(N):
    S, z = [draw(rng) for _ in range(m)], draw(rng)
    i = rng.randrange(m)
    w, w_i = train(S, lam), train(S[:i] + [z] + S[i + 1:], lam)
    fit += sum(loss(w, s) for s in S) / m / N
    change += (loss(w_i, S[i]) - loss(w, S[i])) / N
    prod += L_D(w) / N
print(round(fit, 3), round(change, 3))
print(round(fit + change, 3), round(prod, 3))
```

It prints `0.24 0.184`, then `0.424 0.425`.
:::

Now it’s yours. The lab runs this measurement for any \(\lambda\) you pick, on 20,000 simulated nights. Simulator time is shared, so each campaign gets four measurements, and then you sign one. A campaign counts only if your first signature keeps both of its promises. Three campaigns in a row, and the filter ships.

[[lab-act2]]

## Signed

::: recap
1. ERM can be **unstable**: where the training loss has a nearly flat valley, a few new messages move the minimum far, and production pays for the huge weights.
2. **RLM** minimizes \(L_S(\mathbf w) + R(\mathbf w)\). With \(R = \lambda\|\mathbf w\|^2\) and the half square loss it’s **ridge regression**, \((2\lambda m I + A)\mathbf w = \mathbf b\), always solvable, and the objective rises at least \(\lambda\|\boldsymbol\Delta\|^2\) away from its answer.
3. For every learner, the expected gap *equals* the expected replace-one change. **Stable with rate \(\varepsilon(m)\)** means that change is at most \(\varepsilon(m)\), whatever the distribution.
4. So expected production error is expected training loss plus expected change, and \(\lambda\) is the dial between them: too small and the learner jumps, too large and it stops fitting.
:::

The filter ships and the weights calm down. Then the auditor reads your certificate. “Certified on which mail?” she asks. “Where did those 20,000 nights come from?”

From the simulator, a program that flips the campaign’s own coins. **Your promises are facts about the simulator.** The mail room gets one real night at a time, the real campaign doesn’t hand over its coins, and next month’s campaign will be different anyway. Is there a way to know that the price makes a learner stable *before* seeing the distribution, for every distribution at once, from numbers you actually know? That’s the next lesson.

## Still not tired?

### Three things people say

::: questions
**Does regularization work because small weights are good?** No, small isn’t the goal. The price adds curvature \(2\lambda\) in every direction, which matters in the flat directions the data can’t settle and hardly matters elsewhere. What you buy is stability.

**Is a stable learner a good learner?** Not by itself. You’ve met the filter that always answers zero. Stability limits the gap. The training loss still has to be small.

**Is stability only a hint that a learner generalizes?** On average it’s no hint. It’s an identity, for any learner and any distribution: the hinge filter of lesson 12b included.
:::

### Check yourself

::: pencil
The constant learner always returns \(\mathbf w = \mathbf 0\). What is its stability rate, its expected overfitting gap, and its true risk in the campaign world? Now run ridge on one fixed training sequence and let \(\lambda \to \infty\). Where does \(A(S)\) go, what happens to the training loss and to the replace-one change, and which of the two promises fails?

:::: answer Check your answer
Its replace-one change is exactly 0, so its rate is 0 and its gap is 0, and its true risk in the campaign world is 0.5. As \(\lambda \to \infty\), \((2\lambda m I + A)^{-1}\mathbf b \to \mathbf 0\). The training loss goes to \(L_S(\mathbf 0) = \tfrac12\) (since \(y^2 = 1\)), and the replace-one change goes to 0, because both outputs go to \(\mathbf 0\). Promise 1 holds and promise 2 fails: 0.5 is above 0.34. Perfectly stable, and it fits nothing.
::::
:::

::: pencil
Which property of the \(m + 1\) examples makes \(\mathbb E[\ell(A(S), z')] = \mathbb E[\ell(A(S^{(i)}), z_i)]\) true? Now suppose \(z'\) came from another distribution \(\mathcal D'\), say junk only, while \(S \sim \mathcal D^m\). Which step of the proof breaks, and what does the right-hand side measure then?

:::: answer Check your answer
They are independent and identically distributed, so their joint distribution is a product of identical factors and doesn’t change when positions \(i\) and \(m + 1\) are exchanged. With \(z' \sim \mathcal D'\), the first step gives \(\mathbb E[L_{\mathcal D'}(A(S))]\), not the true risk under \(\mathcal D\), and the trade fails, because \(S^{(i)}\) is no longer distributed like \(\mathcal D^m\). The right-hand side then measures how much inserting one example from \(\mathcal D'\) moves the learner, not its overfitting gap.
::::
:::

### A problem

::: pencil
**Stability plus nearly minimizing the empirical risk is enough.** A learner is an **asymptotic empirical risk minimizer** with rate \(\varepsilon_2(m)\) if for every \(\mathcal D\), \(\mathbb E_{S \sim \mathcal D^m}[L_S(A(S)) - \min_{h \in \mathcal H} L_S(h)] \le \varepsilon_2(m)\). It **learns** \(\mathcal H\) with rate \(\varepsilon(m)\) if \(\mathbb E_{S \sim \mathcal D^m}[L_{\mathcal D}(A(S)) - \min_{h \in \mathcal H} L_{\mathcal D}(h)] \le \varepsilon(m)\) for every \(\mathcal D\). Prove: if \(A\) is stable with rate \(\varepsilon_1(m)\) and an asymptotic empirical risk minimizer with rate \(\varepsilon_2(m)\), then it learns \(\mathcal H\) with rate \(\varepsilon_1(m) + \varepsilon_2(m)\).
:::

::: fold Three hints, one at a time
1. Write \(L_{\mathcal D}(A(S)) - \min_h L_{\mathcal D}(h)\) as a sum of three differences, passing through \(L_S(A(S))\) and \(\min_h L_S(h)\).
2. The theorem handles the first one and the new definition handles the second.
3. For the third, \(\min_h L_S(h) \le L_S(h')\) for any fixed \(h'\).
:::

::: fold Check your proof
Split:

\[ \begin{aligned} L_{\mathcal D}(A(S)) - \min_h L_{\mathcal D}(h) &= \big[ L_{\mathcal D}(A(S)) - L_S(A(S)) \big] + \big[ L_S(A(S)) - \min_h L_S(h) \big] \\ &\quad + \big[ \min_h L_S(h) - \min_h L_{\mathcal D}(h) \big]. \end{aligned} \]
Tip: The distance to the best rule, cut into three pieces by adding and subtracting the same terms: the overfitting, how far the learner is from the best training score, and how that best score compares with the best real error.

Take expectations over \(S\). The first bracket is the overfitting gap, at most \(\varepsilon_1(m)\) because stable rules do not overfit. The second is at most \(\varepsilon_2(m)\) by definition. For the third, fix any \(h'\). Then \(\min_h L_S(h) \le L_S(h')\), and \(\mathbb E_S[L_S(h')] = L_{\mathcal D}(h')\) because \(h'\) doesn’t depend on \(S\). So \(\mathbb E_S[\min_h L_S(h)] \le L_{\mathcal D}(h')\) for every \(h'\), hence at most \(\min_h L_{\mathcal D}(h)\), and the third bracket has expectation at most 0. \(\blacksquare\)
:::

### The same week at a heavier price

::: fold Ridge with λ = 0.1
| night | error | weights (free, gift, prize, bonus, offer) |
|---|---|---|
| 1 | 0.321 | 0.29, 0.31, 0.22, 0.29, 0.27 |
| 2 | 0.328 | 0.22, 0.28, 0.17, 0.27, 0.26 |
| 3 | 0.321 | 0.26, 0.31, 0.22, 0.29, 0.31 |
| 4 | 0.321 | 0.24, 0.27, 0.25, 0.30, 0.34 |
| 5 | 0.321 | 0.24, 0.27, 0.26, 0.30, 0.34 |
| 6 | 0.321 | 0.24, 0.26, 0.26, 0.29, 0.35 |

The weights sit near 0.3 and move by a few hundredths a night. The flat directions went from curvature 0.0019 to 0.2019, the total from 0.814 to 1.014. Over 3,000 separate training sequences of twenty, the production error averages about 0.34, against ERM’s 0.43.
:::
