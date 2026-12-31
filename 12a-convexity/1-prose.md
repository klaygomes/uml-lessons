# Convexity

## Find the bottom, and prove it

The job started at nine. At lunch it was still running.

It seemed like such an honest plan. Your teammate’s halfspace filter, the one that weighs word counts (lesson 9a), has a training error that won’t come down, and [lesson 11](../../11-model-selection/3-page/3-page.html) traced it to the learner: it was running a shortcut and hoping. So this morning the team did it properly. Real ERM: try every way a halfspace can split the 300 labelled messages, count the mistakes of each, keep the best.

Then somebody did the arithmetic. Lesson 6b caps the number of ways, and with 30 words the cap is a number with 43 digits. On a machine doing a billion operations a second, trying them all could take as long as \(5 \times 10^{29}\) years, many billions of times the age of the universe. Operations asks, very politely, whether the report will be ready this week.

::: fold Where the 43 digits come from
Each message is 30 word counts plus a constant 1 for the bias term, so 31 numbers: a point of \(\mathbb R^{31}\), the space of all lists of 31 real numbers. Homogeneous halfspaces there have VC dimension 31 (lesson 9a): 31 is the most messages they can label in every possible way. [Sauer’s lemma](../../06b-growth-function/3-page/3-page.html) then caps the labellings of \(m\) messages:

::: formula
\[ \part{all}{\sum_{i=0}^{d} \part{choose}{\binom{m}{i}}} \]

```python
from math import comb

m, d = 300, 31
ways = <<all|sum(<<choose|comb(m, i)>> for i in range(d + 1))>>
seconds = ways * m * d / 1e9
print(len(str(ways)), f"{ways:.2e}", f"{seconds / 3.15e7:.1e}")
```

```text
43 1.70e+42 5.0e+29
```

- choose: “\(m\) choose \(i\)”: how many ways there are to pick \(i\) messages out of \(m\).
  Here: the first three terms are \(1\), \(300\) and \(44{,}850\), and they keep growing up to \(i = 31\).
- all: The big sigma adds those counts for \(i = 0, 1, \dots, d\). **The number of labellings is at most the number of ways to pick at most \(d\) of the messages.**
  Here: at most \(1.70 \times 10^{42}\) labellings. Scoring one costs about \(m \cdot d\) operations, which gives up to \(5 \times 10^{29}\) years.
:::

And that’s generous, because it pretends we already know how to list the labellings one by one.
:::

A faster machine won’t save you. On mail that no straight cut separates, finding the halfspace with the fewest mistakes is NP-hard, so nobody expects a clever shortcut to exist.

And yet. In lesson 9b you fitted weights to ten messages by simply walking downhill, and it took no time at all. The difference? You weren’t counting mistakes. You were walking down the **logistic loss**, a soft penalty that grows as a message lands further on the wrong side, and somebody promised you it was “convex”, and that a bowl like that has no false bottoms. That promise got one paragraph. It deserves a lesson.

So here’s the question. **What shape must a loss have so that walking downhill finds the bottom?** And the harder half: when the walk stops, **how can it prove** that it got there, to somebody who wasn’t watching?

## One knob, ten messages

Take the ten messages of lesson 9b. Each is \(\mathbf x = (1, \text{free}, \text{meeting})\), and the label \(y\) is \(+1\) for junk, \(-1\) for keep. The last two are your troublemakers: B′ has the same counts as B and the opposite label, and so does E′ with E.

| message | \(\mathbf x = (1, \text{free}, \text{meeting})\) | label \(y\) | signed score under \(\mathbf w^\circ\) |
|---|---|---|---|
| A | \((1, 3, 0)\) | \(+1\) | 5 |
| B | \((1, 2, 1)\) | \(+1\) | 1 |
| C | \((1, 4, 2)\) | \(+1\) | 3 |
| D | \((1, 1, 0)\) | \(+1\) | 1 |
| E | \((1, 1, 2)\) | \(-1\) | 3 |
| F | \((1, 0, 1)\) | \(-1\) | 3 |
| G | \((1, 2, 3)\) | \(-1\) | 3 |
| H | \((1, 0, 0)\) | \(-1\) | 1 |
| B′ | \((1, 2, 1)\) | \(-1\) | \(-1\) |
| E′ | \((1, 1, 2)\) | \(+1\) | \(-3\) |

The last column uses lesson 9a’s weights \(\mathbf w^\circ = (-1, 2, -2)\). The **signed score** is \(y \langle \mathbf w, \mathbf x \rangle\): multiply matching entries of the weights and the message, add them up, then multiply by the label. Positive means the filter agrees with the user. Zero or negative counts as a mistake. The **0-1 loss** charges 1 for a mistake and 0 otherwise, \(\ell^{0-1}(\mathbf w, (\mathbf x, y)) = \mathbb 1[\, y \langle \mathbf w, \mathbf x \rangle \le 0 \,]\), where \(\mathbb 1[\cdot]\) turns a yes into 1 and a no into 0. Its average over the messages is the **0-1 risk** \(L^{0-1}_S(\mathbf w)\), the share of mistakes, and for \(\mathbf w^\circ\) it’s 0.2. Nobody can beat that here, since B and B′ can’t both be right, and neither can E and E′.

Now put all three weights on a single knob \(t\): the filter is \(\mathbf w = t\,\mathbf w^\circ\). At \(t = 1\) it’s \(\mathbf w^\circ\). At \(t = -1\) it’s the mirror image, which says the opposite about everything. Every signed score is just \(t\) times the number in the last column, so you can do this whole landscape in your head.

::: guess
At \(t = 1\) the risk is 0.2. At \(t = -1\) it’s 0.8, since every verdict flips. What is it halfway, at \(t = 0\)?

- 0.5, the average of the two: That’s what a nice smooth slide from one end to the other would do. Check the scores at \(t = 0\).
- 0.8, same as the mirror image: Just left of zero it is 0.8. But what happens to all ten scores exactly at zero?
- 0.2, the good filter still wins: At \(t = 0\) there is no filter left to win. Every weight is zero.
+ 1.0, worse than both ends: Yes. All ten scores are zero, and a zero counts as a mistake.

---

At \(t = 0\) every weight is zero, every score is zero, and all ten messages count as mistakes: the risk is **1.0**. For every \(t\) below zero it’s 0.8, and for every \(t\) above zero it’s 0.2.
:::

[[diagram:staircase]]

Now imagine you’re a program standing at \(t = -1\), trying to improve. You try a little to the right: 0.8. A little to the left: 0.8. As far as you can feel, the world is perfectly flat, and you’re standing on a terrace, content and completely wrong. The 0.2 you want is on the other side of a wall.

::: /guess

It isn’t only along the knob. Nudge all three weights at once, in any direction, by less than 0.218, and the risk is still exactly 0.8. A spot where nothing nearby is lower is called a **local minimum**. A **global minimum** is a spot where nothing anywhere is lower. The mirror filter is the first and very far from the second.

::: fold Why nothing within 0.218 of \(-\mathbf w^\circ\) can do better
The length of a vector, \(\|\mathbf x\|\), is the square root of the sum of its squared entries. For message C, \(\|(1, 4, 2)\| = \sqrt{1 + 16 + 4} = \sqrt{21} \approx 4.58\), and no message is longer. At \(-\mathbf w^\circ\) every signed score is at least 1 in size (look at the last column of the table). Move the weights by \(\boldsymbol\Delta\). The Cauchy–Schwarz inequality says an inner product is never bigger in size than the product of the two lengths, \(|\langle \mathbf a, \mathbf b \rangle| \le \|\mathbf a\| \|\mathbf b\|\). So each score changes by \(|\langle \boldsymbol\Delta, \mathbf x \rangle| \le \|\boldsymbol\Delta\| \, \|\mathbf x\|\), which is below 1 when \(\|\boldsymbol\Delta\| < 1/\sqrt{21} \approx 0.218\). No score changes sign, and the risk stays 0.8.

The **ball** \(B(\mathbf u, r) = \{\mathbf v : \|\mathbf v - \mathbf u\| \le r\}\) is the set of points \(\mathbf v\) within distance \(r\) of \(\mathbf u\). In symbols, \(\mathbf u\) is a local minimum of \(f\) when there is some \(r > 0\) with \(f(\mathbf v) \ge f(\mathbf u)\) for every \(\mathbf v \in B(\mathbf u, r)\). Here 10,000 random points of a ball of radius 0.2 agree:

```python
import math, random

S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
     ((2, 1), -1), ((1, 2), 1)]
X, Y = [(1,) + x for x, _ in S], [y for _, y in S]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
risk01 = lambda w: sum(y * dot(w, x) <= 0
                       for x, y in zip(X, Y)) / 10
u, r = (1, -2, 2), 0.2
rng, seen = random.Random(3), set()
for _ in range(10000):
    d = [rng.gauss(0, 1) for _ in u]
    s = r * rng.random() / math.sqrt(dot(d, d))
    seen.add(risk01([a + s * b for a, b in zip(u, d)]))
print(seen)
```

It prints `{0.8}`.
:::

That’s why the search is hopeless: **the 0-1 loss gives a searcher no sense of direction.** Flat floors and cliffs, and no way to know which cliff to jump off.

## The stick test

What would a friendlier landscape look like? You saw one test in lesson 9b. Pick two points on a graph and join them with a straight stick. On a bowl, the graph never pokes above the stick.

The terraces fail it at once. Join \(t = -1\) (risk 0.8) to \(t = 1\) (risk 0.2). Halfway, the stick is at 0.5, and the graph is at 1.0, way above it.

Before turning the stick into a definition, one word about where the weights may live. A set is **convex** when you can walk in a straight line between any two of its points without leaving it.

[[diagram:convex-set]]

**Definition (convex set).** A set \(C\) in a vector space is **convex** if for any two vectors \(\mathbf u, \mathbf v \in C\) and every \(\alpha \in [0, 1]\),

\[ \alpha \mathbf u + (1 - \alpha) \mathbf v \in C. \]
Tip: Go any fraction of the way from one member of the set to another, in a straight line, and you're still inside the set.

Here \(\alpha\) (alpha) is a mixing knob between 0 and 1: at 1 you stand on \(\mathbf u\), at 0 on \(\mathbf v\), at one half in the middle. The mix is called a **convex combination** of the two points. In plain words: **every point on the segment between two members is also a member.** A disc is convex, so is the whole space, and so is the ball \(\{\mathbf w : \|\mathbf w\| \le B\}\) of all weights no longer than \(B\) (the length \(\|\mathbf w\|\) is the square root of the sum of the squared entries). You’ll meet that ball again soon.

::: fold Why the ball is convex
Take \(\|\mathbf u\| \le B\) and \(\|\mathbf v\| \le B\). The triangle inequality says the length of a sum is at most the sum of the lengths, so \(\|\alpha \mathbf u + (1 - \alpha)\mathbf v\| \le \alpha B + (1 - \alpha) B = B\). The mix is in the ball.
:::

Now the stick.

**Definition (convex function).** Let \(C\) be a convex set. A function \(f : C \to \mathbb R\) is **convex** if for every \(\mathbf u, \mathbf v \in C\) and \(\alpha \in [0, 1]\),

::: formula
\[ \part{graph}{f(\part{mix}{\alpha \mathbf u + (1 - \alpha)\mathbf v})} \le \part{stick}{\alpha f(\mathbf u) + (1 - \alpha) f(\mathbf v)}. \]

```python
f = lambda x: x * x
u, v, a = -2, 1, 0.25
point = <<mix|a * u + (1 - a) * v>>
curve = <<graph|f(point)>>
stick = <<stick|a * f(u) + (1 - a) * f(v)>>
print(point, curve, stick, curve <= stick)
```

```text
0.25 0.0625 1.75 True
```

- mix: A spot partway between \(\mathbf u\) and \(\mathbf v\).
  Here: with \(\alpha = 1/4\), \(u = -2\) and \(v = 1\), the spot is 0.25.
- graph: The height of the graph at that spot.
  Here: \(f(0.25) = 0.0625\).
- stick: The same mix, but of the two end heights. That is the height of the straight stick above the same spot.
  Here: a quarter of \(f(-2) = 4\) plus three quarters of \(f(1) = 1\) is 1.75.
- all: **Between any two points, the graph lies on or below the stick** (its proper name is the **chord**).
  Here: \(0.0625 \le 1.75\). One pair of points is an example, not yet a proof.
:::

[[diagram:chord]]

One pair of points that breaks it is enough to say “not convex”. The 0-1 risk has its pair, so it’s out.

::: fold The walk along the knob, in code
The risk at five spots between the mirror filter and \(\mathbf w^\circ\), with the stick beside it. Here \(\alpha = 0\) is \(t = -1\) and \(\alpha = 1\) is \(t = 1\).

```python
S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
     ((2, 1), -1), ((1, 2), 1)]
X, Y = [(1,) + x for x, _ in S], [y for _, y in S]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))

def risk01(w):
    return sum(y * dot(w, x) <= 0 for x, y in zip(X, Y)) / 10

u, v = (-1, 2, -2), (1, -2, 2)
for a in (0, 0.25, 0.5, 0.75, 1):
    w = tuple(a * p + (1 - a) * q for p, q in zip(u, v))
    stick = a * risk01(u) + (1 - a) * risk01(v)
    print(a, risk01(w), round(stick, 2))
```

It prints

```
0 0.8 0.8
0.25 0.8 0.65
0.5 1.0 0.5
0.75 0.2 0.35
1 0.2 0.2
```
:::

::: fold The same idea as a region: the epigraph
The **epigraph** of \(f\) collects everything on or above its graph, \(\operatorname{epigraph}(f) = \{ (\mathbf x, a) : f(\mathbf x) \le a \}\): all pairs of an input \(\mathbf x\) and a height \(a\) such that the graph at \(\mathbf x\) is no higher than \(a\). For \(f(x) = x^2\), the point \((1, 2)\) is in it, since \(1 \le 2\), and \((2, 3)\) isn’t, since \(4 > 3\).

[[diagram:epigraph]]

**Claim.** \(f\) is convex if and only if its epigraph is a convex set.

*Proof.* Suppose \(f\) is convex, and take two points of the epigraph, \((\mathbf u, a)\) and \((\mathbf v, b)\), so \(f(\mathbf u) \le a\) and \(f(\mathbf v) \le b\). Their convex combination is \((\alpha \mathbf u + (1 - \alpha)\mathbf v, \; \alpha a + (1 - \alpha) b)\), and convexity of \(f\) gives \(f(\alpha \mathbf u + (1 - \alpha)\mathbf v) \le \alpha f(\mathbf u) + (1 - \alpha) f(\mathbf v) \le \alpha a + (1 - \alpha) b\), where the second step uses \(\alpha, 1 - \alpha \ge 0\). So the combination is in the epigraph. Conversely, suppose the epigraph is convex. The points \((\mathbf u, f(\mathbf u))\) and \((\mathbf v, f(\mathbf v))\) are in it, so their combination \((\alpha \mathbf u + (1 - \alpha)\mathbf v, \; \alpha f(\mathbf u) + (1 - \alpha) f(\mathbf v))\) is too, which says precisely that \(f(\alpha \mathbf u + (1 - \alpha)\mathbf v) \le \alpha f(\mathbf u) + (1 - \alpha) f(\mathbf v)\). \(\square\)

A two-line check of one mix, halfway between \((1, 2)\) and \((-2, 5)\):

```python
f = lambda x: x * x
in_epi = lambda p: f(p[0]) <= p[1]
p, q, a = (1, 2), (-2, 5), 0.5
mix = (a * p[0] + (1 - a) * q[0], a * p[1] + (1 - a) * q[1])
print(in_epi(p), in_epi(q), in_epi((2, 3)))
print(mix, in_epi(mix))
```

It prints `True True False` and `(-0.5, 3.5) True`.
:::

::: fold Hunt for violations with 100,000 random sticks
The program tries random triples \((u, v, \alpha)\) on \([-3, 3]\) for four functions and prints the worst violation, the most the graph ever poked above the stick. The third curve, \(\log(1 + e^x)\), is called **softplus**, and you’ll see more of it. The fourth is the 0-1 loss as a function of the signed score.

```python
import math, random

tests = {"x^2": lambda x: x * x,
         "abs": abs,
         "softplus": lambda x: math.log(1 + math.exp(x)),
         "step": lambda x: 1.0 if x <= 0 else 0.0}
rng = random.Random(0)
for name, f in tests.items():
    worst = 0.0
    for _ in range(100000):
        u, v = rng.uniform(-3, 3), rng.uniform(-3, 3)
        a = rng.random()
        gap = f(a * u + (1 - a) * v) - (a * f(u) + (1 - a) * f(v))
        worst = max(worst, gap)
    print(name, round(worst, 2))
```

It prints `x^2 0.0`, `abs 0.0`, `softplus 0.0` and `step 0.99`. The step breaks the rule by nearly its full height. A random test can only find violations, though. That the first three never break it takes a proof.
:::

## One valley

Here’s the property that makes all this worth it, and it’s a lovely one. **On a convex function, every local minimum is a global minimum.**

Why? Suppose you’re standing at \(\mathbf u\), and somewhere far away there’s a point \(\mathbf v\) that’s lower. Stretch the stick from you to \(\mathbf v\). The stick runs downhill from the very first inch. The graph has to stay under it. So right next to you, in the direction of \(\mathbf v\), there’s something lower than where you stand, and you weren’t at a local minimum after all.

[[diagram:downhill]]

Read it as a promise to a searcher: **once you can’t improve by looking around, you’re done.** No hidden deeper valley over the hill. On the terraces the opposite happened, and now you know why: they aren’t convex.

::: fold The proof, line by line
**Claim.** If \(f\) is convex, every local minimum of \(f\) is a global minimum.

*Proof.* Let \(\mathbf u\) be a local minimum with radius \(r\), and let \(\mathbf v\) be any point, possibly far away. Walk a small fraction \(\alpha\) of the way from \(\mathbf u\) towards \(\mathbf v\). The point \(\mathbf u + \alpha(\mathbf v - \mathbf u)\) is at distance \(\alpha \|\mathbf v - \mathbf u\|\) from \(\mathbf u\), so for \(\alpha > 0\) small enough (any \(\alpha \le r / \|\mathbf v - \mathbf u\|\), and at most 1) it is inside \(B(\mathbf u, r)\). Local minimality then gives

\[ f(\mathbf u) \le f(\mathbf u + \alpha(\mathbf v - \mathbf u)). \]
Tip: A small enough step from \(\mathbf u\) towards \(\mathbf v\) doesn't take you any lower, because \(\mathbf u\) is the lowest point in its neighborhood.

But \(\mathbf u + \alpha(\mathbf v - \mathbf u) = \alpha \mathbf v + (1 - \alpha)\mathbf u\) is a convex combination, so convexity gives

\[ f(\mathbf u + \alpha(\mathbf v - \mathbf u)) \le (1 - \alpha) f(\mathbf u) + \alpha f(\mathbf v). \]
Tip: The graph never rises above the straight stick, so the height at that nearby point is at most the same mix of the heights at the two ends.

Chain the two: \(f(\mathbf u) \le (1 - \alpha) f(\mathbf u) + \alpha f(\mathbf v)\). Subtract \((1 - \alpha) f(\mathbf u)\) from both sides to get \(\alpha f(\mathbf u) \le \alpha f(\mathbf v)\), and divide by \(\alpha > 0\): \(f(\mathbf u) \le f(\mathbf v)\). Since \(\mathbf v\) was arbitrary, \(\mathbf u\) is a global minimum. \(\square\)
:::

## Swap the floors for a bowl

So here’s the move. Stop walking on mistakes. Pick a loss that is **convex**, ideally one that is never smaller than the 0-1 loss, and walk on that instead. Push such a bowl down and the mistakes underneath can’t rise above it.

The 0-1 loss charges B′ (signed score \(-1\)) and E′ (signed score \(-3\)) the same 1, though E′ is the far more confident mistake. Here is one bowl that does better. It charges **how far the signed score falls short of 1**, and nothing when it doesn’t. It’s called the **hinge loss**:

::: formula
\[ \part{loss}{\ell^{\text{hinge}}(\mathbf w, (\mathbf x, y))} = \part{max}{\max\{0, \; \part{short}{1 - \part{signed}{y \langle \mathbf w, \mathbf x \rangle}}\}}. \]

```python
w, x, y = (-1, 2, -2), (1, 2, 1), -1
z = <<signed|y * sum(a * b for a, b in zip(w, x))>>
short = <<short|1 - z>>
<<loss|cost>> = <<max|max(0, short)>>
print(z, short, cost)
```

```text
-1 2 2
```

- signed: The signed score of one message.
  Here: B′ under \(\mathbf w^\circ\) scores \(-1\).
- short: How far that falls below 1.
  Here: \(1 - (-1) = 2\).
- max: A negative shortfall means the message is right with room to spare, and costs nothing.
  Here: \(\max\{0, 2\} = 2\).
- loss: \(\ell\) is the usual letter for a loss, and it takes the weights and one labelled message.
  Here: B′ costs 2.
- all: **The hinge loss charges how far the signed score falls short of 1.**
  Here: A, with score 5, pays 0. E′, a confident mistake with score \(-3\), pays 4.
:::

The hinge asks for more than a right answer: a score of 0.5 is correct and still pays 0.5.

Hold on to a second bowl too, the one you walked in lesson 9b. You’ll need it at the end. It’s the **logistic loss**:

::: formula
\[ \part{loss}{\ell^{\text{log}}(\mathbf w, (\mathbf x, y))} = \part{log}{\log \big(\part{one}{1 + \part{exp}{\exp(-\part{signed}{y \langle \mathbf w, \mathbf x \rangle})}}\big)}. \]

```python
import math

w, x, y = (-1, 2, -2), (1, 2, 1), -1
z = <<signed|y * sum(a * b for a, b in zip(w, x))>>
e = <<exp|math.exp(-z)>>
inside = <<one|1 + e>>
<<loss|cost>> = <<log|math.log(inside)>>
print(z, round(e, 3), round(cost, 3))
```

```text
-1 2.718 1.313
```

- signed: The signed score again.
  Here: B′ scores \(-1\).
- exp: The sign is flipped first, so a message on the wrong side gives a big number.
  Here: \(e^{1} \approx 2.718\).
- one: Add 1.
  Here: 3.718.
- log: The natural logarithm.
  Here: 1.313.
- loss: What this one message costs.
  Here: B′ costs 1.313.
- all: **Small when the message is far on the right side, large when it’s far on the wrong side.** The curve \(\log(1 + e^{x})\) is called **softplus**, so this is softplus of *minus* the signed score.
  Here: A, with score 5, costs 0.007.
:::

One catch: at score 0 it reads 0.69, just under the 1 that a mistake costs, so a proof about this bowl isn’t yet a proof about mistakes (hold that thought until the next lesson).

Is the hinge convex? It’s built from convex pieces, and three rules let you check that without ever drawing a stick:

- **Feed a linear function into a convex one**, and the result is convex.
- **Take the maximum** of convex functions, and it’s convex.
- **Add them up with weights that aren’t negative**, and it’s convex.

The hinge is the maximum of two straight things, the constant 0 and \(1 - y\langle \mathbf w, \mathbf x\rangle\), so it’s convex. Its average over your messages adds them with weights \(1/10\), so the hinge risk is convex too. The logistic risk passes by the first rule and the third, and so does the **square loss** of lesson 9b.

::: fold The three rules, stated and proved
**Claim (composition with a linear function).** Take any curve \(g : \mathbb R \to \mathbb R\), any vector \(\mathbf x \in \mathbb R^d\) and any number \(y \in \mathbb R\), and let the weights feed the curve through one inner product: \(f(\mathbf w) = g(\langle \mathbf w, \mathbf x \rangle + y)\). When the curve \(g\) is convex, the function \(f\) of all \(d\) weights is convex too.

*Proof.* Let \(\mathbf w_1, \mathbf w_2 \in \mathbb R^d\) and \(\alpha \in [0, 1]\). The inner product is linear in its first argument, and \(y = \alpha y + (1 - \alpha) y\), so

\[
\begin{aligned}
f(\alpha \mathbf w_1 + (1 - \alpha)\mathbf w_2) &= g(\langle \alpha \mathbf w_1 + (1 - \alpha)\mathbf w_2, \mathbf x \rangle + y) \\
&= g(\alpha \langle \mathbf w_1, \mathbf x \rangle + (1 - \alpha)\langle \mathbf w_2, \mathbf x \rangle + y) \\
&= g(\alpha(\langle \mathbf w_1, \mathbf x \rangle + y) + (1 - \alpha)(\langle \mathbf w_2, \mathbf x \rangle + y)) \\
&\le \alpha g(\langle \mathbf w_1, \mathbf x \rangle + y) + (1 - \alpha) g(\langle \mathbf w_2, \mathbf x \rangle + y),
\end{aligned}
\]
Tip: Mixing the weights first amounts to mixing the two numbers that go into \(g\). Since \(g\) is convex, the result is no higher than the same mix of the two heights.

where the first three lines only rewrite the argument of \(g\), and the last step is convexity of \(g\) at the two numbers \(\langle \mathbf w_i, \mathbf x \rangle + y\). The last line is \(\alpha f(\mathbf w_1) + (1 - \alpha) f(\mathbf w_2)\). \(\square\)

So the logistic loss, for \(y \in \{\pm 1\}\), is convex: it’s softplus after \(\langle \mathbf w, -y\mathbf x \rangle\). (Softplus is shown convex in the next fold.) The square loss \((\langle \mathbf w, \mathbf x \rangle - y)^2\) is convex for the same reason, with \(g(a) = a^2\).

**Claim (maxima and nonnegative sums).** For \(i = 1, \dots, r\), let \(f_i : \mathbb R^d \to \mathbb R\) be convex. Then these are convex too: \(g(\mathbf x) = \max_{i \in [r]} f_i(\mathbf x)\), and \(g(\mathbf x) = \sum_{i=1}^r w_i f_i(\mathbf x)\), where \(w_i \ge 0\) for all \(i\).

Here \([r]\) is short for \(\{1, 2, \dots, r\}\): the first \(g\) keeps the largest of the \(r\) values, and the second multiplies each by its weight and adds.

*Proof.* For the maximum,

\[
\begin{aligned}
g(\alpha \mathbf u + (1 - \alpha)\mathbf v) &= \max_i f_i(\alpha \mathbf u + (1 - \alpha)\mathbf v) \\
&\le \max_i \left[ \alpha f_i(\mathbf u) + (1 - \alpha) f_i(\mathbf v) \right] \\
&\le \alpha \max_i f_i(\mathbf u) + (1 - \alpha) \max_i f_i(\mathbf v) \\
&= \alpha g(\mathbf u) + (1 - \alpha) g(\mathbf v).
\end{aligned}
\]
Tip: At a mix of two points, the biggest of the functions is no higher than the same mix of the biggest values at the two points. So taking the maximum keeps the bowl shape.

The first inequality applies convexity of each \(f_i\) inside the maximum. The second holds because, for each \(i\), \(\alpha f_i(\mathbf u) \le \alpha \max_j f_j(\mathbf u)\) and \((1 - \alpha) f_i(\mathbf v) \le (1 - \alpha)\max_j f_j(\mathbf v)\), so the bracket is at most the right side for every \(i\), and hence so is its maximum. For the weighted sum,

\[
\begin{aligned}
g(\alpha \mathbf u + (1 - \alpha)\mathbf v) &= \sum_i w_i f_i(\alpha \mathbf u + (1 - \alpha)\mathbf v) \\
&\le \sum_i w_i \left[ \alpha f_i(\mathbf u) + (1 - \alpha) f_i(\mathbf v) \right] \\
&= \alpha g(\mathbf u) + (1 - \alpha) g(\mathbf v),
\end{aligned}
\]
Tip: Each function stays under its own stick, and adding them with weights that aren't negative keeps that true, so the weighted sum stays under its stick too.
Formal: Needs every \(w_i \ge 0\), since a negative weight would flip the inequality.

where the inequality needs \(w_i \ge 0\): multiplying an inequality by a negative weight would flip it. \(\square\)

For example, \(|x| = \max\{x, -x\}\), and both \(x\) and \(-x\) are convex (a line meets its own stick exactly), so \(|x|\) is convex. An empirical risk \(L_S(\mathbf w) = \frac1m \sum_i \ell(\mathbf w, z_i)\), the average loss over the \(m\) examples \(z_1, \dots, z_m\), is a sum with weights \(1/m\), so it is convex whenever each \(\ell(\cdot, z_i)\) is. (The notation \(\ell(\cdot, z)\) means the loss as a function of the weights alone.)
:::

::: fold A test for one variable, and why softplus is convex
**Lemma (convexity in one variable).** For a curve \(f : \mathbb R \to \mathbb R\) that can be differentiated twice, three sentences say the same thing, so that any one of them gives you the other two: (1) the curve is convex; (2) its slope \(f'\) never goes down as you move right (it is monotonically nondecreasing); (3) its second derivative \(f''\) is nowhere below zero.

*Proof.* (1 ⇒ 2.) Take \(a < c\). The [tangent inequality](#a-floor-under-your-feet) at \(a\), with \(u = c\), gives \(f(c) \ge f(a) + f'(a)(c - a)\); at \(c\), with \(u = a\), it gives \(f(a) \ge f(c) + f'(c)(a - c)\). Add the two and cancel \(f(a) + f(c)\): \(0 \ge f'(a)(c - a) - f'(c)(c - a)\), that is, \((f'(c) - f'(a))(c - a) \ge 0\). Since \(c - a > 0\), \(f'(c) \ge f'(a)\).

(2 ⇒ 1.) Take \(u < v\), \(\alpha \in (0, 1)\) and \(x = \alpha u + (1 - \alpha) v\), so \(u < x < v\). The mean value theorem says that between two points a differentiable function somewhere has slope equal to its average slope, so there are points \(\xi_1 \in (u, x)\) and \(\xi_2 \in (x, v)\) with \(f(x) - f(u) = f'(\xi_1)(x - u)\) and \(f(v) - f(x) = f'(\xi_2)(v - x)\). Since \(\xi_1 < \xi_2\) and \(f'\) is nondecreasing, \(f'(\xi_1) \le f'(\xi_2)\). Now \(x - u = (1 - \alpha)(v - u)\) and \(v - x = \alpha(v - u)\), so

\[ \alpha\,(f(x) - f(u)) = \alpha (1 - \alpha)(v - u) f'(\xi_1) \le \alpha(1 - \alpha)(v - u) f'(\xi_2) = (1 - \alpha)(f(v) - f(x)). \]
Tip: The slope on the right stretch is at least the slope on the left one, so the change in height from \(u\) to \(x\), times \(\alpha\), is at most the change from \(x\) to \(v\), times \(1 - \alpha\).

Expand: \(\alpha f(x) - \alpha f(u) \le (1 - \alpha) f(v) - (1 - \alpha) f(x)\), so \(f(x) \le \alpha f(u) + (1 - \alpha) f(v)\). The cases \(u > v\) and \(\alpha \in \{0, 1\}\) follow by symmetry or are trivial.

(2 ⇔ 3.) A differentiable function, here \(f'\), is nondecreasing exactly when its derivative is nonnegative: if \(f'' \ge 0\), the mean value theorem gives \(f'(c) - f'(a) = f''(\xi)(c - a) \ge 0\) for \(a < c\); and if \(f'\) is nondecreasing, every difference quotient \((f'(a + t) - f'(a))/t\) with \(t > 0\) is nonnegative, so their limit \(f''(a)\) is too. \(\square\)

Two examples. \(f(x) = x^2\) has \(f'' = 2 > 0\), so it’s convex. **Softplus**, \(f(x) = \log(1 + \exp(x))\), has slope

\[ f'(x) = \frac{\exp(x)}{1 + \exp(x)} = \frac{1}{\exp(-x) + 1}. \]
Tip: The slope of softplus is always between 0 and 1, and it keeps climbing as \(x\) grows.
Formal: This slope is the logistic function.

The first fraction is the chain rule (the slope of \(\log(1 + t)\) is \(1/(1 + t)\), times the slope \(\exp(x)\) of the inside); the second divides top and bottom by \(\exp(x)\). The slope climbs from 0 towards 1 as \(x\) grows, so softplus is convex. Differentiating once more, \(f''(x) = f'(x) f'(-x)\), the logistic function of lesson 9b times its mirror image. A grid check of all of it, tangents included:

```python
import math

f = lambda x: math.log(1 + math.exp(x))
df = lambda x: 1 / (1 + math.exp(-x))
d2f = lambda x: df(x) * df(-x)
grid = [k / 10 for k in range(-60, 61)]
print(all(df(a) <= df(b) for a, b in zip(grid, grid[1:])))
print(round(min(d2f(x) for x in grid), 4),
      round(max(d2f(x) for x in grid), 4))
gaps = [f(u) - (f(w) + df(w) * (u - w))
        for w in grid for u in grid]
print(round(min(gaps), 6))
```

It prints `True`, then `0.0025 0.25`, then `0.0`: the slope never decreases, the second derivative peaks at \(1/4\), and over 14,641 pairs the graph is never below a tangent.
:::

A problem like this gets a name. In lesson 3 a learning problem was a hypothesis class \(\mathcal H\), a set of examples \(Z\), and a loss \(\ell(h, z) \ge 0\). From here on a hypothesis is its weight vector, so \(\mathcal H \subseteq \mathbb R^d\).

**Definition (convex learning problem).** A learning problem \((\mathcal H, Z, \ell)\) is **convex** if the hypothesis class \(\mathcal H\) is a convex set and, for every \(z \in Z\), the loss \(\ell(\cdot, z)\) is a convex function.

In plain words: **convex weights to choose from, and a bowl for every message.** Then ERM, finding the weights in \(\mathcal H\) with the smallest average loss, is the walk to the bottom of one bowl. Under mild conditions, general-purpose algorithms solve such problems efficiently.

::: fold ERM really is a convex optimization problem
**Lemma.** Suppose the weights must come from a convex set \(\mathcal H\), and the loss \(\ell(\cdot, z)\) of every example \(z\) is convex. Then looking for the smallest average training loss inside \(\mathcal H\), which is what ERM does, means walking down one bowl over a region with no holes or dents: it is a convex optimization problem.

*Proof.* ERM returns \(\operatorname{argmin}_{\mathbf w \in \mathcal H} L_S(\mathbf w)\), where \(\operatorname{argmin}\) is the weight vector that reaches the smallest value (\(\min\) would be the value). The average \(L_S(\mathbf w) = \frac1m \sum_{i=1}^m \ell(\mathbf w, z_i)\) is a sum of convex functions with nonnegative weights \(1/m\), so it is convex. The constraint \(\mathbf w \in \mathcal H\) is membership in a convex set. \(\square\)

Linear regression with the square loss is one: \(\mathcal H = \mathbb R^d\), examples \(z = (\mathbf x, y)\) in \(\mathbb R^{d+1}\), and \(\ell(\mathbf w, (\mathbf x, y)) = (\langle \mathbf w, \mathbf x \rangle - y)^2\). So are logistic regression and halfspaces with the hinge loss. Here is what `argmin` picks among four candidates (four loose points aren’t a convex set, so this only shows the word):

```python
S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
     ((2, 1), -1), ((1, 2), 1)]
X, Y = [(1,) + x for x, _ in S], [y for _, y in S]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
L_S = lambda w: sum(max(0, 1 - y * dot(w, x))
                    for x, y in zip(X, Y)) / len(S)
H = [(1, -2, 2), (0, 0, 0), (-1, 1, 0), (-1, 2, -2)]
print([L_S(w) for w in H], min(H, key=L_S))
```

It prints `[2.8, 1.0, 0.7, 0.6] (-1, 2, -2)`.
:::

Enough talk. Put the two landscapes side by side and let a walker loose on each.

[[lab]]

In the lab you saw the 0-1 walker stand still, because on a terrace there is no slope to follow, and the hinge walker slide down to hinge risk 0.50, where its halfspace makes only the two forced mistakes. That’s the whole strategy in one picture. But notice how you knew the walker had arrived: **you looked at the picture.** A program can’t look. It needs a proof.

## A floor under your feet

::: cauliflower
This is the steep part: a floor, a ceiling, and what they buy you. Read the pictures and the bold sentences, and leave the folds for a second visit. You’ll still follow everything.
:::

In lesson 9b, a zero **gradient** was your certificate: the list of slopes, one per weight, all zero, so no line was better. But a walker never lands on exactly zero. It gets to 0.001 and wonders. Is that good enough?

The answer starts with something a convex function does for free. Draw the tangent at any point, the straight line (in more dimensions, the flat plane) that touches the graph there and has the same slope.

[[diagram:tangent]]

**Claim (tangent inequality).** If \(f : \mathbb R^d \to \mathbb R\) is convex and differentiable, then for all \(\mathbf w, \mathbf u\),

::: formula
\[ \part{true}{f(\mathbf u)} \ge \part{floor}{\part{here}{f(\mathbf w)} + \part{climb}{\langle \part{grad}{\nabla f(\mathbf w)}, \part{step}{\mathbf u - \mathbf w} \rangle}}. \]

```python
import math

dot = lambda u, v: sum(a * b for a, b in zip(u, v))
w, u = (0, 0, 0), (-1, 2, -2)
f_w, f_u = math.log(2), 0.5503    # the logistic risk at w and u
g = <<grad|(0.0, -0.3, 0.1)>>
step = <<step|[a - b for a, b in zip(u, w)]>>
climb = <<climb|dot(g, step)>>
floor = <<floor|<<here|f_w>> + climb>>
print(round(<<true|f_u>>, 4), round(floor, 4))
```

```text
0.5503 -0.1069
```

- grad: The slopes of \(f\) at \(\mathbf w\), one per weight. \(\nabla\) is read “grad”.
  Here: this is the logistic risk on the ten messages, at all zeros. Nudging the bias does nothing, “free” lowers the risk at rate 0.3, “meeting” raises it at rate 0.1.
- step: How far \(\mathbf u\) is from \(\mathbf w\), weight by weight.
  Here: all the way to \(\mathbf w^\circ\).
- climb: Each slope times how far that weight moved, added up.
  Here: \(0 \cdot (-1) - 0.3 \cdot 2 + 0.1 \cdot (-2) = -0.8\).
- here: The height where you stand.
  Here: \(\log 2 \approx 0.6931\).
- floor: The tangent’s height at \(\mathbf u\).
  Here: \(0.6931 - 0.8 = -0.1069\).
- true: The real height at \(\mathbf u\).
  Here: 0.5503, comfortably above.
- all: **The tangent at any point is a floor under the whole graph.** Not just nearby: everywhere.
  Here: from one spot you learn that the risk at \(\mathbf w^\circ\) is at least \(-0.1069\). True, and not very exciting yet.
:::

The real risk at \(\mathbf w^\circ\), 0.55, sits above the floor, \(-0.11\). A weak floor (the risk can’t be negative anyway), but never broken.

::: fold Why the tangent is a floor, and the gradient spelled out
The trick: slide the stick’s far end back towards \(\mathbf w\) until the stick becomes the tangent.

*Proof.* For \(\alpha \in (0, 1]\), convexity with the points \(\mathbf u\) and \(\mathbf w\) gives \(f(\mathbf w + \alpha(\mathbf u - \mathbf w)) \le (1 - \alpha) f(\mathbf w) + \alpha f(\mathbf u)\). Subtract \(f(\mathbf w)\) and divide by \(\alpha\):

\[ \frac{f(\mathbf w + \alpha(\mathbf u - \mathbf w)) - f(\mathbf w)}{\alpha} \le f(\mathbf u) - f(\mathbf w). \]
Tip: Step part of the way from \(\mathbf w\) to \(\mathbf u\): the change in height, divided by the fraction you walked, is never more than the change for the whole trip.

The left side is how much \(f\) changes when you step a fraction \(\alpha\) of the way towards \(\mathbf u\), divided by \(\alpha\). As \(\alpha\) shrinks towards 0, it tends to the slope of \(\alpha \mapsto f(\mathbf w + \alpha(\mathbf u - \mathbf w))\) at 0 (the arrow \(\mapsto\) reads “sends \(\alpha\) to”), and the chain rule says that slope is each weight’s rate times how fast that weight moves, \(\langle \nabla f(\mathbf w), \mathbf u - \mathbf w \rangle\). The right side doesn’t depend on \(\alpha\), so the inequality survives the limit. Rearranging gives the claim. \(\square\)

The gradient is the vector of partial derivatives, \(\nabla f(\mathbf w) = \left( \frac{\partial f(\mathbf w)}{\partial w_1}, \dots, \frac{\partial f(\mathbf w)}{\partial w_d} \right)\): entry \(j\) is the rate at which \(f\) changes when only weight \(j\) moves. You can measure it with no calculus, by nudging each weight by a millionth:

```python
import math

S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
     ((2, 1), -1), ((1, 2), 1)]
X, Y = [(1,) + x for x, _ in S], [y for _, y in S]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
f = lambda w: sum(math.log(1 + math.exp(-y * dot(w, x)))
                  for x, y in zip(X, Y)) / 10
w, h, grad = [0.0, 0.0, 0.0], 1e-6, []
for j in range(3):
    up = [c + h * (k == j) for k, c in enumerate(w)]
    grad.append(round((f(up) - f(w)) / h, 4))
print(round(f(w), 4), grad)
```

It prints `0.6931 [0.0, -0.3, 0.1]`.
:::

Look at what falls out when the gradient is zero: the floor is flat, at exactly your height. Nothing anywhere is below it. **On a convex function, a flat spot is a global minimum.** That’s lesson 9b’s certificate again, now for every convex, differentiable function. (Functions with kinks, such as \(|x|\), have points with no gradient. They get their turn later on.)

## Nearly flat is nearly there

Now for the walker that stops at *almost* flat. The floor isn’t level any more, but it’s only slightly tilted. How far can it drop?

Only as far as you’re willing to look. Say you compare yourself with every weight vector in the ball of radius \(B\). The farthest one of them can be from you is your own distance back to zero, \(\|\mathbf w\|\), plus \(B\) more. The floor drops at most \(\|\nabla f(\mathbf w)\|\) for each unit you walk, and you walk at most \(\|\mathbf w\| + B\) units. Multiply the two: that is the most it can drop.

[[diagram:certificate]]

**Claim (a certificate of near-optimality).** If \(f\) is convex and differentiable, then for every \(\mathbf w\) and every \(\mathbf u\) with \(\|\mathbf u\| \le B\),

::: formula
\[ \part{gap}{f(\mathbf w) - f(\mathbf u)} \le \part{cert}{\part{tilt}{\|\nabla f(\mathbf w)\|} \, \part{far}{(\part{len}{\|\mathbf w\|} + B)}}. \]

```python
import math

norm = lambda u: math.sqrt(sum(a * a for a in u))
w, B = [-1, -2, 2], 3
g = [-0.1657, -0.7809, 0.0957]    # the gradient at w
f_w, f_u = 2.272, 0.5503          # risk at w, and at (-1, 2, -2)
tilt = <<tilt|norm(g)>>
far = <<far|<<len|norm(w)>> + B>>
cert = <<cert|tilt * far>>
gap = <<gap|f_w - f_u>>
print(round(tilt, 4), far, round(cert, 4), round(gap, 4))
```

```text
0.804 6.0 4.824 1.7217
```

- tilt: The length of the gradient: the steepest rate at which the floor can fall.
  Here: at the weights \((-1, -2, 2)\), where the logistic risk is 2.272, it’s 0.804.
- len: How far you are from zero.
  Here: \(\sqrt{1 + 4 + 4} = 3\).
- far: The farthest any competitor in the ball can be from you.
  Here: \(3 + 3 = 6\).
- cert: Tilt times distance. This is the **certificate**, and you can compute it knowing nothing about the competitors.
  Here: \(0.804 \times 6 \approx 4.82\).
- gap: How much worse you are than one competitor \(\mathbf u\) in the ball.
  Here: against \(\mathbf w^\circ\), whose length is exactly 3, you’re worse by 1.72. No surprise the certificate covers it.
- all: **A short gradient proves you’re close to the best in the ball.**
  Here: a weak promise, 4.82, because you’re far from the bottom. Walk down, the gradient shrinks, and the same promise gets strong.
:::

Those numbers come from \((-1, -2, 2)\), a deliberately bad filter, where both labs start. This is what the walker was missing: a number it can compute by itself, standing where it is, that says “nobody in the ball is more than this much better than me”.

::: fold The proof, in three lines, and where convexity hides
*Proof.* The tangent inequality at \(\mathbf w\) gives \(f(\mathbf u) \ge f(\mathbf w) + \langle \nabla f(\mathbf w), \mathbf u - \mathbf w \rangle\). Move the terms around: \(f(\mathbf w) - f(\mathbf u) \le \langle \nabla f(\mathbf w), \mathbf w - \mathbf u \rangle\). By Cauchy–Schwarz the inner product is at most \(\|\nabla f(\mathbf w)\| \, \|\mathbf w - \mathbf u\|\), and by the triangle inequality \(\|\mathbf w - \mathbf u\| \le \|\mathbf w\| + \|\mathbf u\| \le \|\mathbf w\| + B\). \(\square\)

It holds for every \(\mathbf u\) in the ball, so it holds for the best one. And look which step carries the weight: the very first. Without convexity there’s no floor. The formula still produces a number. It just doesn’t mean anything any more.

The same numbers, computed from the ten messages rather than typed in (`grad` is the chain rule on each message):

```python
import math

S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
     ((2, 1), -1), ((1, 2), 1)]
X, Y = [(1,) + x for x, _ in S], [y for _, y in S]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
norm = lambda u: math.sqrt(dot(u, u))
f = lambda w: sum(math.log(1 + math.exp(-y * dot(w, x)))
                  for x, y in zip(X, Y)) / 10
grad = lambda w: [sum(-y * x[j] / (1 + math.exp(y * dot(w, x)))
                      for x, y in zip(X, Y)) / 10
                  for j in range(3)]
B, w, best = 3, [-1, -2, 2], (-1, 2, -2)
tilt = norm(grad(w))
far = norm(w) + B
cert = tilt * far
gap = f(w) - f(best)
print(round(f(w), 4), round(tilt, 4), far)
print(round(cert, 4), round(gap, 4))
```

It prints `2.272 0.804 6.0` and then `4.8241 1.7217`.
:::

::: guess
Your colleague doesn’t walk at all. She types in weights at random until, on a convex risk, \(\|\nabla f(\mathbf w)\|(\|\mathbf w\| + B)\) happens to read below 0.01. Has she proved anything?

- No, a lucky hit isn’t a proof: Luck decided where she landed. Does the claim say anything about how you get to \(\mathbf w\)?
+ Yes, as much as a careful walk would: The claim holds for every \(\mathbf w\), however you found it.
- Only if she also checks a few neighbors: No neighbors needed. The floor already covers the whole ball.

---

**A certificate is a proof about where you stopped. It doesn’t care how you got there.** Her only problem is that she might be typing for a very long time. Getting there is a separate question, and it’s the next one.
:::

## A step you can trust

The walk itself is simple: compute the gradient, step against it, repeat. The only question is how long a step. Too short and operations pays for thousands of them. Too long and you leap across the valley and land higher than you started.

Convexity can’t tell you. It promises a floor and says nothing about how sharply the graph bends. For that you need the slope to change at a limited speed.

**Definition (smoothness).** A differentiable function \(f : \mathbb R^d \to \mathbb R\) is **\(\beta\)-smooth** if for all \(\mathbf v, \mathbf w\),

::: formula
\[ \part{change}{\|\part{gv}{\nabla f(\mathbf v)} - \part{gw}{\nabla f(\mathbf w)}\|} \le \part{limit}{\beta \part{dist}{\|\mathbf v - \mathbf w\|}}. \]

```python
import math

df = lambda x: 1 / (1 + math.exp(-x))
v, w, beta = 1.0, 0.0, 0.25
gv = <<gv|df(v)>>
gw = <<gw|df(w)>>
change = <<change|abs(gv - gw)>>
limit = <<limit|beta * <<dist|abs(v - w)>>>>
print(round(gv, 4), gw, round(change, 4), limit)
```

```text
0.7311 0.5 0.2311 0.25
```

- gv: The slope at one point.
  Here: softplus, \(\log(1 + e^x)\), has slope 0.7311 at 1.
- gw: The slope at another.
  Here: 0.5 at 0.
- change: How much the slope changed.
  Here: 0.2311.
- dist: How far you moved.
  Here: 1.
- limit: \(\beta\) (beta) is the speed limit on the slope.
  Here: softplus is \(\frac14\)-smooth, so at most 0.25.
- all: **The slope never changes more than \(\beta\) times as fast as the point moves.**
  Here: \(0.2311 \le 0.25\).
:::

And here’s the payoff. Convexity put a floor under the graph. Smoothness puts a **ceiling** over it: the tangent plus a bowl.

**Claim (quadratic upper bound).** If \(f\) is \(\beta\)-smooth, then for all \(\mathbf v, \mathbf w\),

::: formula
\[ \part{true}{f(\mathbf v)} \le \part{ceil}{\part{tan}{f(\mathbf w) + \langle \nabla f(\mathbf w), \mathbf v - \mathbf w \rangle} + \part{bowl}{\frac{\beta}{2} \|\mathbf v - \mathbf w\|^2}}. \]

```python
import math

f = lambda x: math.log(1 + math.exp(x))
df = lambda x: 1 / (1 + math.exp(-x))
w, beta = 2.0, 0.25
v = w - df(w) / beta
tan = <<tan|f(w) + df(w) * (v - w)>>
bowl = <<bowl|beta / 2 * (v - w) ** 2>>
ceil = <<ceil|tan + bowl>>
print(round(v, 4), round(tan, 4), round(bowl, 4))
print(round(<<true|f(v)>>, 4), round(ceil, 4))
```

```text
-1.5232 -0.9763 1.5516
0.1972 0.5753
```

- tan: The tangent at \(\mathbf w\), evaluated at \(\mathbf v\): the floor again.
  Here: softplus from \(w = 2\), looking at \(v = -1.5232\).
- bowl: \(\beta/2\) times the squared distance.
  Here: 1.5516.
- ceil: Floor plus bowl.
  Here: 0.5753.
- true: The real height.
  Here: 0.1972, between floor and ceiling.
- all: **The tangent plus a bowl of curvature \(\beta\) is a ceiling over the graph.**
  Here: and this \(v\) is not random. It’s the lowest point of the ceiling.
:::

[[diagram:sandwich]]

Why is the bottom of the ceiling special? Because wherever the ceiling is low, the function is at least that low. So jump straight to it. The bottom of that bowl is a step of size \(1/\beta\) against the gradient, \(\mathbf v = \mathbf w - \frac1\beta \nabla f(\mathbf w)\), and putting it into the ceiling gives

\[ f(\mathbf v) \le f(\mathbf w) - \frac{1}{2\beta}\|\nabla f(\mathbf w)\|^2. \]
Tip: One step of the right size against the gradient lowers \(f\) by at least a guaranteed amount, and the steeper the slope where you start, the bigger that amount.
Formal: For a \(\beta\)-smooth \(f\) and the step \(\mathbf v = \mathbf w - \nabla f(\mathbf w)/\beta\).

**One step of size \(1/\beta\) against the gradient is *guaranteed* to lower \(f\) by at least \(\|\nabla f(\mathbf w)\|^2/(2\beta)\).** In the figure, the guarantee is a drop of 1.5516, and the real drop is even better, 1.9297. A step of \(1/\beta\) can never go uphill.

::: fold Why the ceiling holds, and the step worked out
*Proof of the quadratic upper bound.* Walk from \(\mathbf w\) to \(\mathbf v\) along the segment and set \(h(t) = f(\mathbf w + t(\mathbf v - \mathbf w))\) for \(t \in [0, 1]\). By the chain rule, \(h'(t) = \langle \nabla f(\mathbf w + t(\mathbf v - \mathbf w)), \mathbf v - \mathbf w \rangle\), which is continuous in \(t\) because the gradient is Lipschitz. The fundamental theorem of calculus gives

\[ f(\mathbf v) - f(\mathbf w) = h(1) - h(0) = \int_0^1 \langle \nabla f(\mathbf w + t(\mathbf v - \mathbf w)), \mathbf v - \mathbf w \rangle \, dt. \]
Tip: The total change in height from \(\mathbf w\) to \(\mathbf v\) is all the little changes along the straight walk between them, added up.
Formal: The fundamental theorem of calculus.

The integral sign \(\int_0^1 \dots \, dt\) adds up the quantity inside over every \(t\) from 0 to 1, in infinitely thin slices of width \(dt\): **the total change along the segment is the sum of all the small changes along the way.** For \(f(x) = x^2\) from 1 to 3, \(h'(t) = 4 + 8t\), and adding it up gives \(4 + 4 = 8 = 9 - 1\). Now add and subtract \(\nabla f(\mathbf w)\) inside the inner product:

\[ f(\mathbf v) - f(\mathbf w) = \langle \nabla f(\mathbf w), \mathbf v - \mathbf w \rangle + \int_0^1 \langle \nabla f(\mathbf w + t(\mathbf v - \mathbf w)) - \nabla f(\mathbf w), \mathbf v - \mathbf w \rangle \, dt. \]
Tip: The change in height is what the slope at the start predicts, plus a correction for how much the slope changes along the way.

By Cauchy–Schwarz and then smoothness, the quantity under the integral is at most \(\beta t \|\mathbf v - \mathbf w\|^2\), since the two points where the gradient is taken are \(t\|\mathbf v - \mathbf w\|\) apart. Adding up \(\beta t\) from 0 to 1 gives \(\beta/2\) (the area of a triangle of width 1 and height \(\beta\)), so the integral is at most \(\frac\beta2 \|\mathbf v - \mathbf w\|^2\). \(\square\)

*The step.* With \(\mathbf v - \mathbf w = -\frac1\beta \nabla f(\mathbf w)\), the bound reads

\[ f(\mathbf v) \le f(\mathbf w) - \frac1\beta \|\nabla f(\mathbf w)\|^2 + \frac{\beta}{2} \cdot \frac{1}{\beta^2} \|\nabla f(\mathbf w)\|^2 = f(\mathbf w) - \frac{1}{2\beta}\|\nabla f(\mathbf w)\|^2. \]
Tip: Put the downhill step into the ceiling: the slope term takes away twice as much as the bowl term gives back, so half of it remains as a guaranteed drop.

And when \(f\) is convex and \(\beta\)-smooth, floor and ceiling together say

\[ 0 \le f(\mathbf v) - f(\mathbf w) - \langle \nabla f(\mathbf w), \mathbf v - \mathbf w \rangle \le \frac{\beta}{2}\|\mathbf v - \mathbf w\|^2. \]
Tip: The height of the graph above its tangent is never below zero and never above a bowl whose steepness is set by \(\beta\).
Formal: For a convex, \(\beta\)-smooth \(f\).

The middle is the height of the graph above its tangent. For softplus at \(w = 0\), \(v = 2\), it’s \(2.1269 - 1.6931 = 0.4338\), between 0 and the bowl’s 0.5.
:::

::: fold A bonus: low points are flat points
Rearranged, the step guarantee says \(\frac{1}{2\beta}\|\nabla f(\mathbf w)\|^2 \le f(\mathbf w) - f(\mathbf v)\). If in addition \(f\) is never negative, the right side is at most \(f(\mathbf w)\), and

\[ \|\nabla f(\mathbf w)\|^2 \le 2\beta f(\mathbf w). \]
Tip: Where the function's value is small, its slope has to be small too.
Formal: For a \(\beta\)-smooth \(f\) that is never negative.

A function with this property is called **self-bounded**: where its value is small, its gradient must be small too. For \(x^2\) (which is 2-smooth) at 3, \(36 = 2 \cdot 2 \cdot 9\), equality. A later lesson leans on this.

\(x^2\) is 2-smooth because its slope \(2x\) changes exactly twice as fast as \(x\), and for it floor-plus-bowl holds with equality: \(v^2 = w^2 + 2w(v - w) + (v - w)^2\). Softplus is \(\frac14\)-smooth because its second derivative is \(f'(x) f'(-x) = 1/((1 + e^{-x})(1 + e^{x}))\), and the bottom is \(2 + e^x + e^{-x} \ge 4\), since \(e^x + e^{-x} - 2 = (e^{x/2} - e^{-x/2})^2 \ge 0\). So the slope never changes faster than \(\frac14\) (mean value theorem). Checked on a grid:

```python
import math

f = lambda x: math.log(1 + math.exp(x))
df = lambda x: 1 / (1 + math.exp(-x))
beta = 1 / 4
grid = [k / 20 for k in range(-100, 101)]
print(round(max(abs(df(a) - df(b)) / (b - a)
                for a, b in zip(grid, grid[1:])), 4))
upper = min(f(w) + df(w) * (v - w) + beta / 2 * (v - w) ** 2
            - f(v) for w in grid for v in grid)
print(round(upper, 6))
print(round(min(2 * beta * f(w) - df(w) ** 2 for w in grid), 4))
w = 2.0
v = w - df(w) / beta
print(round(f(w) - f(v), 4), round(df(w) ** 2 / (2 * beta), 4))
```

It prints `0.2499`, `0.0`, `0.0033` and `1.9297 1.5516`: speed limit, ceiling, self-boundedness, and the step from 2 beating its guarantee.
:::

People mix up the two words, so let’s hear from them.

::: talk
**Convex:** I’m the floor. Every tangent of mine stays below me. One valley, no tricks.

**Smooth:** I’m the ceiling, and the speed limit on the slope. With me you know how far you can step.

**Convex:** You make it sound as if you don’t need me.

**Smooth:** To go downhill, I don’t. Take the **sigmoid loss**, \(1/(1 + e^{z})\) of the signed score \(z\): a soft version of the 0-1 step, as smooth as anyone could wish.

**Convex:** And it fails my stick test. At \(z = -4\) it’s 0.982, at \(z = 0\) it’s 0.5, so halfway the stick is at 0.741. The curve there is 0.881.

**Smooth:** So a walk on it goes down at every careful step.

**Convex:** Down to *where*? Without me, a flat spot proves nothing.
:::

Remember the hinge, too. It’s convex and **not** smooth: at signed score 1 it has a kink where the gradient jumps from \(-y\mathbf x\) to \(\mathbf 0\), so no \(\beta\) exists.

So now there are two things, and it pays to keep them apart. The **certificate** is a proof about where you stopped. The **step rule** is a promise made before you set off: this walk goes down. You can have either one without the other, and operations is going to want both.

## How smooth is your filter?

So which \(\beta\) does your filter’s risk have? The recipe has three lines. Here it is on message C, the longest, with \(\|\mathbf x\|^2 = 1 + 16 + 4 = 21\).

1. **The curve alone.** The logistic loss is \(\log(1 + e^{-z})\) of the signed score \(z\), softplus with the sign flipped. Flipping the sign doesn’t change how sharply a curve bends, so it is \(\frac14\)-smooth, like softplus.
2. **Through a message.** A \(\beta\)-smooth curve of the score becomes \(\beta \|\mathbf x\|^2\)-smooth in the weights. Longer messages bend the landscape harder. For C: \(\frac14 \cdot 21 = 5.25\).
3. **All the messages.** An average is as smooth as the average of its constants. So work out line 2 for each message and average.

::: fold Both facts, proved
**Claim (smoothness through a linear function).** Feed a \(\beta\)-smooth curve \(g : \mathbb R \to \mathbb R\) with one inner product plus a constant, \(f(\mathbf w) = g(\langle \mathbf w, \mathbf x \rangle + b)\), with \(\mathbf x \in \mathbb R^d\) and \(b \in \mathbb R\). The resulting function of the weights is smooth as well, and its speed limit is \(\beta\) stretched by the *squared* length of \(\mathbf x\): it is \((\beta \|\mathbf x\|^2)\)-smooth.

*Proof.* By the chain rule, \(\nabla f(\mathbf w) = g'(\langle \mathbf w, \mathbf x \rangle + b)\,\mathbf x\). So for any \(\mathbf v, \mathbf w\),

\[ \|\nabla f(\mathbf v) - \nabla f(\mathbf w)\| = |g'(\langle \mathbf v, \mathbf x \rangle + b) - g'(\langle \mathbf w, \mathbf x \rangle + b)| \, \|\mathbf x\| \le \beta \, |\langle \mathbf v - \mathbf w, \mathbf x \rangle| \, \|\mathbf x\| \le \beta \|\mathbf x\|^2 \|\mathbf v - \mathbf w\|, \]
Tip: Move the weights, and the gradient changes by at most \(\beta\), times the squared length of the message, times how far you moved.

using the chain rule for both gradients (they share the factor \(\mathbf x\), whose length comes out), the smoothness of \(g\), and then Cauchy–Schwarz. \(\square\)

So for \(y \in \{\pm 1\}\) the logistic loss is \((\|\mathbf x\|^2/4)\)-smooth, since \(\|-y\mathbf x\| = \|\mathbf x\|\), and the square loss \((\langle \mathbf w, \mathbf x \rangle - y)^2\) is \((2\|\mathbf x\|^2)\)-smooth. On message C the logistic constant is 5.25. Random pairs of weights get close and never pass it:

```python
import math, random

x, y = (1, 4, 2), 1
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
norm = lambda u: math.sqrt(dot(u, u))
dg = lambda a: -1 / (1 + math.exp(a))
grad = lambda w: [dg(y * dot(w, x)) * y * c for c in x]
rng, ratio = random.Random(4), 0.0
for _ in range(50000):
    v, w = ([rng.uniform(-0.2, 0.2) for _ in x] for _ in "vw")
    gap = [a - b for a, b in zip(grad(v), grad(w))]
    d = [a - b for a, b in zip(v, w)]
    ratio = max(ratio, norm(gap) / norm(d))
print(round(ratio, 2), dot(x, x) / 4)
```

It prints `5.21 5.25`.

**Claim (smoothness of an average).** If \(f_i\) is \(\beta_i\)-smooth for \(i = 1, \dots, m\), then \(f = \frac1m \sum_i f_i\) is \(\bar\beta\)-smooth with \(\bar\beta = \frac1m \sum_i \beta_i\) (“beta bar”, the plain average).

*Proof.* The gradient of an average is the average of the gradients, \(\nabla f = \frac1m \sum_i \nabla f_i\). So by the triangle inequality, \(\|\nabla f(\mathbf v) - \nabla f(\mathbf w)\| \le \frac1m \sum_i \|\nabla f_i(\mathbf v) - \nabla f_i(\mathbf w)\| \le \frac1m \sum_i \beta_i \|\mathbf v - \mathbf w\|\), using each \(f_i\)’s smoothness in the last step. \(\square\)
:::

::: pencil
Now run the three lines for the logistic risk on all ten messages. You need \(\|\mathbf x\|^2\) for each one, and one average.

:::: answer Check your answer
The squared lengths, A to E′, are 10, 6, 21, 2, 6, 2, 14, 1, 6, 6. Their average is \(74/10 = 7.4\), and a quarter of that is \(\beta = 1.85\). That’s a safe \(\beta\), the one these rules prove, not the smallest one that would do.
::::
:::

That’s the last piece. Step \(1/\beta\) so every step helps, and stop when the certificate is small enough. Each step is one pass over the messages: \(O(md)\) time, and \(O(d)\) space for the weights and the gradient. For the real filter, \(m = 300\) and \(d = 31\), that’s about 19,000 multiply-adds a step: 9,300 for the scores and as many for the gradient. Compare that with \(10^{42}\) labellings. (How *many* steps a given tolerance needs is a question for later on.)

## Fix the bug

Operations is ready to try again, with conditions, of course. They sign a job only if **its step is the one with the biggest promised drop**, chosen before it sets off, **and its certificate** reads 0.01 or less when it stops, within 300 steps. They pay per step. Your walker is ready. The choices are yours.

[[lab-act2]]

Only one setting earns the fix: the **logistic loss with step \(1/\beta\)**, with \(\beta\) the average squared message length over 4. It’s convex, so the certificate means something, and smooth, so every step is promised to help. On the ten messages that takes 87 steps from act 1’s point, and at most 173 from any of a grid of starting points across the slice.

The others fail in instructive ways. The 0-1 loss reads 0 at once, on a terrace, and proves nothing. The hinge loss is convex, but near its bottom the slope jumps instead of shrinking, so in 300 steps of the walker from act 1 its certificate never drops below 0.4271: true, and useless. It has no \(\beta\), so no step was promised either. The sigmoid is the nasty one: with its own constant, \(\beta = 0.7121\), and step \(3/\beta\), the formula reads 0.01 after 181 steps at a point where half the messages are wrong. A small number, and a lie, because there is no floor.

And \(3/\beta\) on the logistic loss? It reached 0.01 in only 27 steps, **and that certificate is as good as any**. But nothing promised the walk would get there: the ceiling allows a step that long to go up. Proof at the end, no promise at the start.

::: fold The winning walk as a program
```python
import math

S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
     ((2, 1), -1), ((1, 2), 1)]
X, Y = [(1,) + x for x, _ in S], [y for _, y in S]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
norm = lambda u: math.sqrt(dot(u, u))
f = lambda w: sum(math.log(1 + math.exp(-y * dot(w, x)))
                  for x, y in zip(X, Y)) / 10
grad = lambda w: [sum(-y * x[j] / (1 + math.exp(y * dot(w, x)))
                      for x, y in zip(X, Y)) / 10
                  for j in range(3)]
risk01 = lambda w: sum(y * dot(w, x) <= 0
                       for x, y in zip(X, Y)) / 10
beta, B, w, ok = 1.85, 3, [-1.0, -2.0, 2.0], True
for t in range(1, 301):
    g = grad(w)
    v = [a - b / beta for a, b in zip(w, g)]
    ok = ok and f(w) - f(v) >= dot(g, g) / (2 * beta) - 1e-12
    w = v
    cert = norm(grad(w)) * (norm(w) + B)
    if t in (1, 10, 50) or cert <= 0.01:
        print(t, round(f(w), 4), round(cert, 4), risk01(w))
    if cert <= 0.01:
        break
print(ok, [round(c, 2) for c in w])
```

It prints

```
1 1.9381 4.1654 0.7
10 0.7174 1.1867 0.5
50 0.4836 0.0651 0.2
87 0.4827 0.01 0.2
True [-0.9, 1.36, -0.93]
```

The columns are the step, the logistic risk, the certificate and the 0-1 risk. The certificate shrinks from 4.82 to 0.01 in 87 steps, every step delivered its guaranteed drop (`True`), and the walk stops close to lesson 9b’s weights \((-0.92, 1.38, -0.95)\).
:::

A walk that stops by itself and hands you its own proof. That’s what you came for.

## Recap and the next bug

::: recap
- **Convex:** the graph never pokes above the stick. Then every local minimum is global, and every tangent is a floor.
- **Smooth:** the slope has a speed limit \(\beta\). Then a step of \(1/\beta\) against the gradient never goes up.
- **Certificate:** on a convex risk, \(\|\nabla f(\mathbf w)\|(\|\mathbf w\| + B)\) proves how good the spot where you stopped is. The step rule promises, beforehand, that you’ll go down.
- **Without convexity**, the same number proves nothing.
:::

On your filter that means the logistic risk, step \(1/\beta\), and a stop when the certificate is small. The search for the fewest mistakes on 300 messages could have run \(10^{29}\) years. On the ten messages, walking down a bowl took 87 steps and came with a proof about the bowl, not about mistakes.

You send the report to operations feeling pretty good about yourself.

The reply is back within the hour. “**Certified on which mail?** Your proof is about the ten messages you trained on. We need a promise about next month’s mail, from the 3,000 labels we can pay for. And by the way, **we count mistakes**, not points on your bowl.”

A colleague reading over your shoulder shrugs. “It’s convex. Of course it learns. Just add labels.”

Is that true? Does walking to the bottom of a bowl on *these* messages say anything about the next ones? That’s the next lesson, and your colleague is in for a surprise.

## Still not tired?

### The other speed limit: Lipschitz

Smoothness limits how fast the slope changes. There’s an older cousin that limits how fast the *value* changes. You don’t need it for the fix, but the promise about next month’s mail will.

**Definition (Lipschitzness).** Let \(C \subseteq \mathbb R^d\). A function \(f : \mathbb R^d \to \mathbb R^k\) is **\(\rho\)-Lipschitz** over \(C\) if for every \(\mathbf w_1, \mathbf w_2 \in C\),

::: formula
\[ \part{out}{\| f(\mathbf w_1) - f(\mathbf w_2) \|} \le \part{limit}{\rho \, \part{in}{\| \mathbf w_1 - \mathbf w_2 \|}}. \]

```python
short = lambda a: max(0, 1 - a)
rho, w1, w2 = 1, 3, -1
out = <<out|abs(short(w1) - short(w2))>>
limit = <<limit|rho * <<in|abs(w1 - w2)>>>>
print(out, limit, out <= limit)
```

```text
2 4 True
```

- out: How far apart the two outputs are. The output may be a list of \(k\) numbers, hence a length.
  Here: the shortfall \(\max\{0, 1 - a\}\) at the scores 3 and \(-1\) gives 0 and 2.
- in: How far apart the two inputs are.
  Here: 4.
- limit: \(\rho\) (rho) is the speed limit.
  Here: \(1 \cdot 4\).
- all: **The output never moves more than \(\rho\) times as far as the input.**
  Here: \(2 \le 4\).
:::

[[diagram:lipschitz]]

For a differentiable \(f : \mathbb R \to \mathbb R\) there’s an easy sufficient test. The mean value theorem gives \(f(w_1) - f(w_2) = f'(u)(w_1 - w_2)\) for some \(u\) in between, so if \(|f'| \le \rho\) everywhere, \(f\) is \(\rho\)-Lipschitz. And the fact your filter cares about: **the hinge loss on a message \(\mathbf x\) is \(\|\mathbf x\|\)-Lipschitz in \(\mathbf w\).** So if no message is longer than \(R\), the hinge loss is \(R\)-Lipschitz on every one of them. For the ten messages, \(R = \sqrt{21} \approx 4.58\).

::: fold Four examples, the composition rule, and the hinge
- **A linear function \(f(\mathbf w) = \langle \mathbf v, \mathbf w \rangle + b\) is \(\|\mathbf v\|\)-Lipschitz.** By Cauchy–Schwarz, \(|f(\mathbf w_1) - f(\mathbf w_2)| = |\langle \mathbf v, \mathbf w_1 - \mathbf w_2 \rangle| \le \|\mathbf v\| \, \|\mathbf w_1 - \mathbf w_2\|\).
- **The shortfall \(\phi(a) = \max\{0, 1 - a\}\) is 1-Lipschitz over \(\mathbb R\).** Both pieces, \(0\) and \(1 - a\), are, and changing each argument of a maximum by at most \(t\) changes the maximum by at most \(t\).
- **The cube \(x^3\) is not \(\rho\)-Lipschitz over \(\mathbb R\) for any \(\rho > 0\).** Take \(x_1 = \sqrt\rho\) and \(x_2 = \sqrt\rho + 1\). Then \(x_2^3 - x_1^3 = 3\rho + 3\sqrt\rho + 1 > \rho = \rho |x_2 - x_1|\). It *is* \(\rho\)-Lipschitz on the bounded set \(\{x : |x| \le \sqrt{\rho/3}\}\): there \(|x_1^3 - x_2^3| = |x_1^2 + x_1 x_2 + x_2^2| \, |x_1 - x_2| \le \rho |x_1 - x_2|\).
- **Softplus is 1-Lipschitz over \(\mathbb R\).** Its slope \(1/(\exp(-x) + 1)\) lies strictly between 0 and 1.

The steepest slope between any two points of a fine grid is the smallest \(\rho\) that works there:

```python
import math

def max_slope(f, lo, hi, n=400):
    pts = [lo + (hi - lo) * k / n for k in range(n + 1)]
    return max(abs(f(a) - f(b)) / (b - a)
               for i, a in enumerate(pts) for b in pts[i + 1:])

rho = 3
print(round(max_slope(lambda a: max(0, 1 - a), -5, 5), 3))
print(round(max_slope(lambda x: x ** 3, -1, 1), 3))
print(round(max_slope(lambda x: math.log(1 + math.exp(x)),
                      -5, 5), 3))
x1, x2 = math.sqrt(rho), math.sqrt(rho) + 1
print(round(x2 ** 3 - x1 ** 3, 3), rho * (x2 - x1))
```

It prints `1.0`, `2.985`, `0.993` and `15.196 3.0`.

**Claim (composition).** Chain two functions, \(f(\mathbf x) = g_1(g_2(\mathbf x))\): first \(g_2\), which is \(\rho_2\)-Lipschitz, then \(g_1\), which is \(\rho_1\)-Lipschitz. The two speed limits multiply, and \(f\) is \((\rho_1 \rho_2)\)-Lipschitz. When the first step is an inner product plus a constant, \(g_2(\mathbf x) = \langle \mathbf v, \mathbf x \rangle + b\) with \(\mathbf v \in \mathbb R^d\) and \(b \in \mathbb R\), this makes \(f\) \((\rho_1 \|\mathbf v\|)\)-Lipschitz.

*Proof.* Apply the two conditions one after the other:

\[ |f(\mathbf w_1) - f(\mathbf w_2)| = |g_1(g_2(\mathbf w_1)) - g_1(g_2(\mathbf w_2))| \le \rho_1 \|g_2(\mathbf w_1) - g_2(\mathbf w_2)\| \le \rho_1 \rho_2 \|\mathbf w_1 - \mathbf w_2\|. \]
Tip: Chain two functions that each have a speed limit, and the chain's speed limit is the two limits multiplied.

The special case uses \(\rho_2 = \|\mathbf v\|\) from the linear example. \(\square\)

*The hinge.* As a function of the signed score it is the shortfall \(\phi\) from the examples, which is 1-Lipschitz. The signed score \(\mathbf w \mapsto \langle y \mathbf x, \mathbf w \rangle\) is linear with \(\|y \mathbf x\| = \|\mathbf x\|\). By composition, the hinge loss is \(\|\mathbf x\|\)-Lipschitz. On the longest message and the shortest, with random pairs of weights:

```python
import math, random

X = [(1, 3, 0), (1, 2, 1), (1, 4, 2), (1, 1, 0), (1, 1, 2),
     (1, 0, 1), (1, 2, 3), (1, 0, 0)]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
norm = lambda u: math.sqrt(dot(u, u))
hinge = lambda w, x, y: max(0, 1 - y * dot(w, x))
rng = random.Random(2)
for x in (X[2], X[7]):
    ratio = 0.0
    for _ in range(50000):
        w1, w2 = ([rng.uniform(-2, 2) for _ in x] for _ in "12")
        d = [a - b for a, b in zip(w1, w2)]
        ratio = max(ratio, abs(hinge(w1, x, 1) - hinge(w2, x, 1))
                    / norm(d))
    print(x, round(ratio, 2), round(norm(x), 2))
```

It prints `(1, 4, 2) 4.58 4.58` and `(1, 0, 0) 1.0 1.0`.
:::

### What people get wrong

**“A zero gradient means you’ve reached the bottom.”** Only on a convex function. On the terraces the gradient is zero wherever it exists, at 0.8 and at 0.2 alike.

**“Smooth means convex.”** Smoothness limits how fast the slope changes. It says nothing about which way the curve bends.

**“A bigger step gets there faster, so it’s better.”** It can. It can also go up. Problem 1 lets you watch that happen.

**“My random stick test found nothing, so it’s convex.”** A test can only find violations. To prove convexity, build the function from convex pieces with the three rules.

**“The hinge is convex, so the certificate will do for it.”** Away from the kinks it’s true, but useless: near the bottom the slope keeps jumping instead of shrinking, so the number never gets small.

### Concept check

Write your answers down, with your reasoning, before you open them.

1. Open the proof under “One valley” if you haven’t. Which of its inequalities uses convexity? Then take the 0-1 risk along the knob, with \(\mathbf u = -\mathbf w^\circ\) (risk 0.8) and \(\mathbf v = \mathbf w^\circ\) (risk 0.2). For a small \(\alpha > 0\), what would convexity force the risk at \(\mathbf u + \alpha(\mathbf v - \mathbf u)\) to be at most, and what is it really?
2. A walker on the sigmoid loss of the ten messages, with step \(3/\beta\), stopped where the certificate formula reads 0.01, at sigmoid risk 0.5011, with weights of length 5.38. Which step of the certificate’s proof fails? Find a weight vector in the ball of radius 3 that beats that point by more than 0.01. Does it matter that the walker’s weights lie outside the ball? And the logistic walk with step \(3/\beta\), which also stopped below 0.01: is its number a certificate?
3. On the logistic risk of the ten messages (\(\beta = 1.85\)), the walker stands where the gradient has length 0.02 and the weights length 1.8. With \(B = 3\), at most how far above the best risk in the ball can it be? And at least how much will its next step of size \(1/\beta\) lower the risk?

::: fold Check your answer to question 1
The one that bounds the graph by the stick, \(f(\alpha \mathbf v + (1 - \alpha)\mathbf u) \le (1 - \alpha) f(\mathbf u) + \alpha f(\mathbf v)\). Convexity would force the risk to be at most \((1 - \alpha) \cdot 0.8 + \alpha \cdot 0.2 = 0.8 - 0.6\alpha\), below 0.8. It is exactly 0.8 for every \(\alpha < 1/2\).
:::

::: fold Check your answer to question 2
The very first step, the tangent inequality: the sigmoid loss isn’t convex, so there is no floor. \(\mathbf w^\circ = (-1, 2, -2)\) has length exactly 3, and its sigmoid risk is 0.2687, far more than 0.01 below 0.5011. Where the walker’s weights are doesn’t matter: the claim allows any \(\mathbf w\), and only the competitor \(\mathbf u\) has to be in the ball. For the same reason the logistic walk’s number is a certificate, a perfectly good one: that risk is convex, and the claim never asks how the walker got there. What the walk lacked was a promise made in advance.

```python
import math

S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
     ((2, 1), -1), ((1, 2), 1)]
w = (-1, 2, -2)
score = lambda x, y: y * (w[0] + w[1] * x[0] + w[2] * x[1])
print(round(sum(1 / (1 + math.exp(score(x, y)))
                for x, y in S) / 10, 4))
```

It prints `0.2687`.
:::

::: fold Check your answer to question 3
At most \(0.02 \times (1.8 + 3) = 0.096\) above the best in the ball. The next step lowers the risk by at least \(0.02^2 / (2 \cdot 1.85) \approx 0.000108\).
:::

### A problem to chew on

**Problem 1 (how big a step is safe?).** (a) Let \(f\) be \(\beta\)-smooth and \(0 < \eta \le 1/\beta\). Use the quadratic upper bound to show that the step \(\mathbf v = \mathbf w - \eta \nabla f(\mathbf w)\) satisfies \(f(\mathbf v) \le f(\mathbf w) - \frac\eta2 \|\nabla f(\mathbf w)\|^2\). (b) Take \(f(x) = x^2\), which is 2-smooth, and run \(x \leftarrow x - \eta f'(x)\) from \(x = 1\) with \(\eta = 1/\beta\), \(2/\beta\) and \(3/\beta\). What happens in each case? Then say why operations signs a step of \(1/\beta\) and not \(3/\beta\), even on a run where \(3/\beta\) ended with a good certificate first.

::: fold A first hint
In (a), put \(\mathbf v - \mathbf w = -\eta \nabla f(\mathbf w)\) into the ceiling and collect the two multiples of \(\|\nabla f(\mathbf w)\|^2\). In (b), write each update as “\(x\) becomes something times \(x\)”.
:::

::: fold Check your answer
(a) The ceiling gives \(f(\mathbf v) \le f(\mathbf w) - \eta \|\nabla f(\mathbf w)\|^2 + \frac{\beta}{2}\eta^2 \|\nabla f(\mathbf w)\|^2 = f(\mathbf w) - \eta (1 - \frac{\beta\eta}{2}) \|\nabla f(\mathbf w)\|^2\), and \(\beta \eta \le 1\) makes the bracket at least one half.

(b) With \(\eta = 0.5\), \(x\) becomes \(x - x = 0\): one step to the bottom. With \(\eta = 1\), \(x\) becomes \(-x\): it bounces between 1 and \(-1\) forever. With \(\eta = 1.5\), \(x\) becomes \(-2x\): 1, \(-2\), 4, \(-8\), off to infinity. The certificate at the end of a \(3/\beta\) run is as good as any. What’s missing is the promise. By part (a)’s own algebra the ceiling promises a drop for every step below \(2/\beta\), and the biggest promised drop is at \(1/\beta\). From \(2/\beta\) on nothing is promised, and \(3/\beta\) is out there.
:::
