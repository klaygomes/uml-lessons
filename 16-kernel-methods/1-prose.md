# Kernel Methods

## A billion features you never write down

Monday morning, and the phishing has changed. “You are a winner, claim your reward.” “Verify your password today.” [Lesson 15b](../../15b-soft-svm/3-page/3-page.html)’s soft-SVM filter, the one with the certificate, waves almost all of it into the inbox.

Read the words one at a time and you can see why. Facilities announces the “winner” of the office bake-off every month. People “claim” expenses all the time. IT asks you to “verify” your laptop, and the helpdesk resets passwords daily. No single word is suspicious. What marks the junk is a **pair**: “winner” together with “claim”, or “verify” together with “password”.

So what? A halfspace adds up evidence, so surely it can add up two words. Here are four messages, all of which mention lunch. A 1 means the word appears.

| word | A | B | C | D |
|---|---|---|---|---|
| winner | 1 | 0 | 1 | 0 |
| claim | 1 | 0 | 0 | 1 |
| verify | 0 | 1 | 1 | 0 |
| password | 0 | 1 | 0 | 1 |
| lunch | 1 | 1 | 1 | 1 |
| **label** | junk | junk | keep | keep |

Lesson 9a’s halfspace gives each word a weight, adds a bias term, and calls a message junk when the total score is above zero. You want A and B above zero, C and D at zero or below. Give “winner” a big weight and C becomes junk. Give “claim” a big weight and D does.

::: guess
Before you try a hundredth set of weights, do one small sum on paper. Add the two junk columns, A and B, word by word. Then add the two keep columns, C and D. How do the two lists compare?

- The junk list has more in it: Count again, word by word. Each word shows up as often on one side as on the other.
+ They’re identical: Yes. 1, 1, 1, 1, 2 on both sides.
- It depends on the weights: The sums use only the table. No weight has entered yet.

---

Both sums are 1, 1, 1, 1, 2. **The same list.** Now take any weights. The score of A plus the score of B is computed from the junk list (plus twice the bias term). The score of C plus the score of D is computed from the keep list (plus twice the bias term). Same list in, same number out. A halfspace that got all four right would need that one number to be above zero, and also at zero or below.

```python
junk = [[1, 1, 0, 0, 1], [0, 0, 1, 1, 1]]
keep = [[1, 0, 1, 0, 1], [0, 1, 0, 1, 1]]
for rows in (junk, keep):
    print([sum(column) for column in zip(*rows)])
```

It prints `[1, 1, 1, 1, 2]` twice.
:::

So no halfspace on single words gets these four right. Soft-SVM isn’t searching badly, and more labels won’t help: the class simply can’t say the rule. That’s the approximation error of [lesson 5](../../05-no-free-lunch/3-page/3-page.html), at its most stubborn.

::: /guess

Your colleague has the obvious fix. If junk is marked by pairs, give the filter pairs: one new yes/no feature for every two words. Then a halfspace can say “winner and claim” directly. And if next month’s junk uses three words, add triples.

It’s a good idea. Now count. With a vocabulary of 50,000 words, the number of products of at most \(k\) words (counting the empty product, a constant) is \(\binom{50{,}000 + k}{k}\), read “50,000 plus \(k\), choose \(k\)”.

```python
from math import comb

for k in (2, 3):
    features = comb(50_000 + k, k)
    size = 8 * features / 1e9
    print(k, f"{features:.3e}", f"{size:,.1f} GB")
```

It prints `2 1.250e+09 10.0 GB` and `3 2.084e+13 166,686.7 GB`. With pairs, the weight vector alone has 1.25 billion entries: 10 gigabytes that every training step would have to touch. With triples it has 21 trillion, about 167 terabytes. You can’t even store it.

**Can a filter use features that it never builds?** It sounds like asking to eat a cake you never baked. By the end of this lesson your filter does exactly that, and you’ll have checked the trick yourself, with nine multiplications.

## Bend the line

Let’s shrink the problem until you can see all of it. Forget words for a minute. In this mail room, junk likes the night. So describe each message by one number, \(x\): the hour it was sent, counted from noon, from \(-12\) (midnight) to \(11\) (11 p.m.). A message is junk, \(+1\), when \(|x| > 6\): before 6 in the morning or after 6 in the evening. Otherwise it’s keep, \(-1\).

The junk sits at both ends of the line, with the daytime mail in the middle. A halfspace on a line is a single cut: “\(+1\) to the right of \(t\)”, or to the left. Find a good one. When you’ve had enough, press Lift.

[[lab]]

Here’s what Lift does. Each hour \(x\) becomes the pair \(\psi(x) = (x, x^2)\) (read “psi of x”), a point in the plane, and all of them land on a parabola. The daytime points have \(x^2 \le 36\) and the night ones \(x^2 \ge 49\), so a level line between those heights passes cleanly between them. Put it at 42.

The rule in the plane is an ordinary halfspace. Its weight vector is \(\mathbf w = (0, 1)\), which means “look only at the height”, and it subtracts 42:

::: formula
\[ \part{rule}{h(x)} = \part{sign}{\operatorname{sign}} \big( \part{inner}{\langle \mathbf w, \part{lift}{\psi(x)} \rangle} - \part{cut}{42} \big) \]

```python
<<lift|psi = lambda x: (x, x * x)>>
w, cut = (0, 1), <<cut|42>>

def h(x):
    score = <<inner|sum(a * b for a, b in zip(w, psi(x)))>>
    <<sign|return 1 if score - cut > 0 else -1>>

hours = range(-12, 12)
print(<<rule|all(h(x) == (1 if abs(x) > 6 else -1) for x in hours)>>)
```

```text
True
```

- lift: The new coordinates of the point: the number itself, and its square.
  Here: \(\psi(8) = (8, 64)\), a message sent at 8 p.m.
- inner: The inner product: multiply matching entries and add. With \(\mathbf w = (0, 1)\) it’s simply the height.
  Here: \(0 \cdot 8 + 1 \cdot 64 = 64\).
- cut: The height of the separating line.
  Here: 42.
- sign: \(+1\) above the line, \(-1\) otherwise.
  Here: \(64 - 42 = 22\), so \(+1\). At \(x = 5\) it’s \(25 - 42 = -17\).
- rule: One rule on the original numbers: lift, then ask the halfspace.
  Here: right on all 24 hours.
- all: **A message is junk when its height on the parabola is above 42.**
  Here: `True`.
:::

It’s a straight cut in the plane and two cuts on the line. Nothing about the messages changed, only how we describe them.

That move has a name. A map \(\psi\) that takes each input and returns a list of numbers (or, more generally, a vector) is an **embedding**, and the space where those vectors live is the **feature space**. Each coordinate of \(\psi(x)\) is a new feature computed from the input, such as “winner and claim both appear”.

In the mail room you use it like this. Pick a \(\psi\) that suits what you know about the junk, from \(\mathcal X\), everything that can arrive, into a vector space \(\mathcal F\). Run your training mail through it, labels untouched: \(S = ((x_1, y_1), \dots, (x_m, y_m))\) turns into the **image sequence** \(\hat S = ((\psi(x_1), y_1), \dots, (\psi(x_m), y_m))\). Train a halfspace on that. And when new mail shows up, send it through \(\psi\) first, then ask the halfspace. Usually \(\mathcal F = \mathbb R^n\), though we’ll soon want infinitely many dimensions.

Nothing is lost in translation: **the halfspace’s error rate in feature space is exactly the filter’s error rate on messages.**

::: fold Why the error rate survives the trip, with the exact statement
A distribution \(\mathcal D\) over pairs of an input and a label induces an **image distribution** \(\mathcal D_\psi\) over feature vectors and labels: draw \((x, y) \sim \mathcal D\) and hand over \((\psi(x), y)\). Formally, \(\mathcal D_\psi(A) = \mathcal D(\{(x, y) : (\psi(x), y) \in A\})\) for every (measurable) set \(A\): a set of feature-space pairs gets the probability that its original pairs had.

**Claim (the true risk is preserved).** For every hypothesis \(h\) on the feature space,

::: formula
\[ \part{left}{L_{\mathcal D_\psi}(h)} = \part{prob}{\mathbb P_{(x, y) \sim \mathcal D}} \big[ \part{wrong}{h(\psi(x)) \ne y} \big] = \part{right}{L_{\mathcal D}(h \circ \psi)}. \]

```python
from fractions import Fraction

hours = range(-12, 12)
D = {(x, 1 if abs(x) > 6 else -1): Fraction(1, 24) for x in hours}
psi = lambda x: (x, x * x)
h = lambda z: 1 if z[1] - 30 > 0 else -1

D_psi = {(psi(x), y): p for (x, y), p in D.items()}
left = <<left|sum(p for (z, y), p in D_psi.items() if h(z) != y)>>
right = <<right|<<prob|sum(p for (x, y), p in D.items()
            if <<wrong|h(psi(x)) != y>>)>>>>
print(left, right)
```

```text
1/12 1/12
```

- wrong: The event “embed the input, let \(h\) label it, and get it wrong”.
  Here: with the line lowered to height 30, it happens at \(x = \pm 6\), which sit at height 36.
- prob: The probability of that event when the pair is drawn from \(\mathcal D\).
  Here: two hours out of 24 equally likely ones.
- left: The true risk of \(h\), scored in the feature space.
  Here: \(1/12\).
- right: The true risk of \(h \circ \psi\) (“\(h\) after \(\psi\)”), the filter that embeds first.
  Here: \(1/12\).
- all: **Both sides are the probability of one event, described in two spaces.**
  Here: `1/12 1/12`.
:::

That’s also the whole proof: by the definition of \(\mathcal D_\psi\), the pairs where \(h(z) \ne y\) have the probability of the pairs where \(h(\psi(x)) \ne y\). (The program can use a plain dictionary because this \(\psi\) sends no two points to the same place.)
:::

::: fold The lift, drawn once more
[[diagram:lift]]
:::

## Pairs do the job

Before we worry about cost, let’s make sure pairs really catch the phishing. Number the words: winner is 1, claim 2, verify 3, password 4, and \(x_j\) is 1 when word \(j\) appears, 0 when it doesn’t. To keep things countable, the team cuts every subject line down to exactly three key words. Junk is now precisely a line with \(x_1 = x_2 = 1\) or \(x_3 = x_4 = 1\).

For the embedding, glue on a constant \(x_0 = 1\) and make one coordinate \(x_a x_b\) for every ordered pair of positions \((a, b)\). Coordinate \((0, 0)\) is the constant 1, coordinate \((0, j)\) is just \(x_j\), and coordinate \((1, 2)\) is “winner and claim”.

Now you can write a working filter by hand. Put weight 1 on the coordinates \((1, 2), (2, 1), (3, 4), (4, 3)\), weight \(-1\) on \((0, 0)\), and 0 everywhere else. Call this weight vector \(\mathbf u\). Its score is short:

::: formula
\[ \part{score}{\langle \mathbf u, \psi(\mathbf x) \rangle} = \part{pair-a}{2 x_1 x_2} + \part{pair-b}{2 x_3 x_4} - \part{base}{1} \]

```python
def score(x1, x2, x3, x4):
    return <<score|(<<pair-a|2 * x1 * x2>>
            + <<pair-b|2 * x3 * x4>> - <<base|1>>)>>

# a junk line, then a keep line
print(score(1, 1, 0, 0), score(1, 0, 1, 0))
```

```text
1 -1
```

- pair-a: “Winner and claim”. It sits in two coordinates, \((1, 2)\) and \((2, 1)\), hence the 2.
  Here: 2 for “winner claim lunch”, 0 for “winner verify lunch”.
- pair-b: The same for “verify and password”.
  Here: 0 in both lines.
- base: The weight on the constant, which starts everybody at \(-1\).
  Here: 1.
- score: Positive for junk, negative for keep.
  Here: \(1\) and \(-1\).
- all: **The score is 1 when a junk pair is present, and \(-1\) otherwise.** (A line has only three words, so it can’t hold both pairs.)
  Here: `1 -1`.
:::

So the label times the score is at least 1 on every possible line: each one is on its correct side with room to spare, the condition lesson 9a used to certify a separator. And the sum of the squared weights is \(\|\mathbf u\|^2 = 4 \cdot 1 + 1 = 5\). **Remember that 5.** It comes back with interest.

::: fold Check all 56 subject lines from an eight-word vocabulary
This builds \(\psi\) coordinate by coordinate, the honest slow way.

```python
import itertools, math

d, per_line, k = 8, 3, 2
coords = list(itertools.product(range(d + 1), repeat=k))
u = {J: 0 for J in coords}
u[(0, 0)] = -1
for J in [(1, 2), (2, 1), (3, 4), (4, 3)]:
    u[J] = 1

def score(x):
    z = (1,) + x
    return sum(u[J] * math.prod(z[j] for j in J) for J in coords)

def y(x):
    return 1 if (x[0] and x[1]) or (x[2] and x[3]) else -1

lines = [tuple(int(i in c) for i in range(d))
         for c in itertools.combinations(range(d), per_line)]
print(len(lines), min(y(x) * score(x) for x in lines))
print(sum(v * v for v in u.values()), len(coords))
```

It prints `56 1` and `5 81`. All 56 lines have \(y \langle \mathbf u, \psi(\mathbf x) \rangle \ge 1\), \(\|\mathbf u\|^2 = 5\), and only 5 of the 81 coordinates carry any weight. With 50,000 words there would be \(50{,}001^2\), about 2.5 billion, coordinates, and still only 5 that matter.
:::

::: fold Any degree: polynomials are halfspaces in disguise
You’ve met an embedding before. In [lesson 9b](../../09b-linear-regression/3-page/3-page.html), polynomial regression was least squares on \(\psi(x) = (1, x, x^2, \dots, x^k)\). With many variables, a **polynomial of degree \(k\)** is a weighted sum of **monomials**, products of at most \(k\) of the coordinates:

::: formula
\[ \part{value}{p(\mathbf x)} = \part{lengths}{\sum_{r=0}^{k}} \; \part{lists}{\sum_{J \in [n]^r}} \part{weight}{w_J} \part{mono}{\prod_{i=1}^{r} x_{J_i}} \]

```python
from itertools import product
from math import prod

n, k = 2, 2
w = {(): -1, (1, 2): 1, (2, 1): 1}

def p(x):
    return sum(<<weight|w.get(J, 0)>> * <<mono|prod(x[j - 1] for j in J)>>
               <<lengths|for r in range(k + 1)>>
               <<lists|for J in product(range(1, n + 1), repeat=r)>>)

print(<<value|[p(x) for x in [(1, 1), (1, 0), (0, 1), (0, 0)]]>>)
```

```text
[1, -1, -1, -1]
```

- mono: One monomial. \(J\) is a list of positions, and the big pi \(\prod\) multiplies the coordinates at those positions. The empty product is 1.
  Here: for \(J = (1, 2)\) it’s \(x_1 x_2\).
- weight: The weight of that monomial.
  Here: 1 on \((1, 2)\) and \((2, 1)\), \(-1\) on the empty list, 0 elsewhere.
- lists: \([n]^r\) is all lists of \(r\) positions from \(1\) to \(n\), repeats allowed.
  Here: for \(r = 2\): \((1,1), (1,2), (2,1), (2,2)\).
- lengths: Do it for every length from 0 up to the degree.
  Here: 0, 1 and 2.
- value: The value of the polynomial at \(\mathbf x\).
  Here: \(2 x_1 x_2 - 1\).
- all: **A polynomial is a weighted sum of products of at most \(k\) coordinates.**
  Here: `[1, -1, -1, -1]`: 1 only when both words appear.
:::

Give \(\psi(\mathbf x)\) one coordinate for each list \(J\), equal to \(\prod_i x_{J_i}\), and then \(p(\mathbf x) = \langle \mathbf w, \psi(\mathbf x) \rangle\). So halfspaces over this \(\psi\) are exactly the polynomial threshold rules of degree \(k\).
:::

So the plan works on paper. It has two bills. The **statistical** one: halfspaces in \(\mathbb R^n\) have VC dimension \(n + 1\), so trillions of coordinates seem to demand trillions of labels. Lesson 15b already paid that one: with a large margin (a short weight vector), the number of labels needed doesn’t depend on the dimension. We’ll put numbers on it soon. The **computational** one is still open: \(\mathbf u\) used only five coordinates, but the learner doesn’t know which five, and it can’t hold a billion weights to find out.

## The same number, twice

The computer’s bill comes first. Before asking how a learner could *find* weights up there, ask something smaller: what does it cost just to compare two messages in feature space, with the inner product of their two long lists?

Find out by hand. Describe a message by two word counts: how often “winner” appears, and how often “claim” does. One message says “winner” once and “claim” twice, \(\mathbf x = (1, 2)\). Another says “winner” three times and “claim” once, \(\mathbf x' = (3, 1)\). Use the degree-2 embedding from before: glue a 1 in front, then take every ordered product of two entries. That’s \(3 \times 3 = 9\) coordinates.

**Route one, the long way.** For \(\mathbf x\), the list is \((1, 1, 2)\). Fill a \(3 \times 3\) multiplication table with it: that’s \(\psi(\mathbf x)\). Do the same for \(\mathbf x'\), from \((1, 3, 1)\). Then multiply the two tables cell by cell and add the nine products.

**Route two, the short way.** Take the ordinary inner product of the two messages, \(1 \cdot 3 + 2 \cdot 1\). Add 1. Square it.

::: guess
Work out both on paper before you pick. How does route two’s number compare with route one’s?

- Smaller: route two never looks at most of the nine coordinates: It never visits them, true. Count again before you conclude it missed them.
- Close, but not equal: one of them is an approximation: Neither route rounds or drops anything. Check your two sums.
+ It’s the same number: Yes. 36, both ways.

---

\(\psi(\mathbf x)\), row by row: \(1, 1, 2, \; 1, 1, 2, \; 2, 2, 4\). \(\psi(\mathbf x')\): \(1, 3, 1, \; 3, 9, 3, \; 1, 3, 1\). Cell by cell: \(1, 3, 2, \; 3, 9, 6, \; 2, 6, 4\), which add up to **36**. Route two: \(\langle \mathbf x, \mathbf x' \rangle = 5\), and \((1 + 5)^2 =\) **36**.
:::

Route one visited a nine-dimensional space. Route two never went there: one small inner product, one addition, one squaring.

**Why does it work?** Write route two as a sum before squaring it: \(1 + x_1 x'_1 + x_2 x'_2 = 1 + 3 + 2\). Squaring means multiplying that by itself, so every one of the three terms meets every one of the three. That’s nine products, and here is what one of them is. Take the second term times the third:

\[ (x_1 x'_1)(x_2 x'_2) = (x_1 x_2)(x'_1 x'_2) \]
Tip: The same four numbers, multiplied in another order: on the left, two terms of the short sum; on the right, one cell of the first table times the same cell of the second.

With numbers, \(3 \cdot 2 = 6\) on the left and \(2 \cdot 3 = 6\) on the right. Every one of the nine works the same way. **Squaring the short sum is the long sum, already added up.**

[[diagram:square]]

Nothing there depended on the numbers, or on there being two words. It’s called the **polynomial kernel of degree \(k\)**, and a **kernel** is exactly this: the inner product of two inputs after embedding them, \(K(\mathbf x, \mathbf x') = \langle \psi(\mathbf x), \psi(\mathbf x') \rangle\).

::: formula
\[ \part{kernel}{K(\mathbf x, \mathbf x')} = \part{power}{\big(} \part{one}{1} + \part{inner}{\langle \mathbf x, \mathbf x' \rangle} \part{power}{\big)^k} \]

```python
def K(x, xp, k):
    inner = <<inner|sum(a * b for a, b in zip(x, xp))>>
    return <<power|(<<one|1>> + inner) ** k>>

print(<<kernel|K((1, 2), (3, 1), 2)>>)
```

```text
36
```

- inner: The ordinary inner product of the two inputs.
  Here: \(3 + 2 = 5\). For word lists of 0s and 1s it counts the shared words.
- one: The glued constant. It’s what brings in the lower degrees: the single words and the constant.
  Here: \(1 + 5 = 6\).
- power: Raise to the degree.
  Here: \(6^2 = 36\).
- kernel: The inner product in the feature space.
  Here: 36, the nine products of route one.
- all: **Add 1 to the inner product and raise it to the power \(k\).**
  Here: `36`.
:::

Its feature space has \((n + 1)^k\) coordinates for inputs of \(n\) numbers, and it costs \(O(n)\) to compute (in [lesson 8](../../08-runtime-of-learning/3-page/3-page.html)’s big-O: time in proportion to \(n\)). For the mail with 50,000 words and triples, one side is more than the 167 terabytes of the opening (this embedding repeats products, so about 1,000). The other side is counting the words that two subject lines share.

::: fold The proof for every degree
*Proof.* Set \(x_0 = x'_0 = 1\), so that \(1 + \langle \mathbf x, \mathbf x' \rangle = \sum_{j=0}^n x_j x'_j\).

::: steps
**Write the power as \(k\) copies of the sum.** \((1 + \langle \mathbf x, \mathbf x' \rangle)^k = \big( \sum_{j=0}^n x_j x'_j \big) \cdots \big( \sum_{j=0}^n x_j x'_j \big)\).
Why: that is what a \(k\)-th power means.

**Multiply out.** Each term picks one index from each factor, that is, a list \(J = (J_1, \dots, J_k) \in \{0, \dots, n\}^k\), and contributes the product of its picks: \(\sum_J \prod_{i=1}^k x_{J_i} x'_{J_i}\).
Why: one term per list of picks. With \(n = 1\), \(k = 2\) the lists are \((0,0), (0,1), (1,0), (1,1)\).

**Regroup.** \(\sum_J \big( \prod_{i=1}^k x_{J_i} \big) \big( \prod_{i=1}^k x'_{J_i} \big)\).
Why: multiplication can be done in any order, so the \(\mathbf x\) factors go together.

**Name the embedding.** Let \(\psi(\mathbf x)\) have one coordinate per list \(J\), equal to \(\prod_{i=1}^k x_{J_i}\). The sum is then exactly \(\langle \psi(\mathbf x), \psi(\mathbf x') \rangle\). \(\blacksquare\)
Why: it is coordinate times coordinate, added up.
:::

Because \(x_0 = 1\), a list that contains zeros gives a monomial of lower degree. So \(\psi\) holds every monomial of degree at most \(k\) (several times over), and halfspaces over \(\psi\) are the polynomial threshold rules of degree \(k\).

A check with three inputs, both routes side by side:

```python
import itertools, math, random

def psi(x, k):
    z = (1,) + tuple(x)
    return [math.prod(z[j] for j in J)
            for J in itertools.product(range(len(z)), repeat=k)]

def K(x, xp, k):
    return (1 + sum(a * b for a, b in zip(x, xp))) ** k

rng = random.Random(0)
x = [rng.uniform(-1, 1) for _ in range(3)]
xp = [rng.uniform(-1, 1) for _ in range(3)]
for k in (2, 3):
    explicit = sum(a * b for a, b in zip(psi(x, k), psi(xp, k)))
    print(k, len(psi(x, k)), round(explicit, 6),
          round(K(x, xp, k), 6))
```

It prints `2 16 0.503674 0.503674` and `3 64 0.357457 0.357457`.
:::

::: talk
**Feature Map:** Look at me. A coordinate for winner and claim. A coordinate for verify and password. You can point at any of them.

**Kernel:** You can point at them. Can you store them?

**Feature Map:** Without me you’re a number out of nowhere. You’re *defined* as my inner product.

**Kernel:** Agreed. Without an embedding behind me, I’m no kernel at all.

**Feature Map:** So admit you need me.

**Kernel:** I need you to exist. I don’t need you to show up.
:::

::: /guess

## Can the learner stay down there?

You can compare two messages without going up. But a learner has to *find* a weight vector, and the weight vector lives up there, with its billion coordinates. This is the hardest stretch of the lesson. It comes down to three short moves.

Make it tiny. Two made-up training messages whose lists after embedding are \(\psi_1 = (1, 0, 2)\) and \(\psi_2 = (0, 1, 1)\). Somebody offers you two weight vectors, \(\mathbf w^\star = (0, -2, 4)\) and \(\mathbf w = (2, -1, 3)\).

::: guess
Score both messages with each vector, and compare the squared lengths, \(\|\mathbf w^\star\|^2\) and \(\|\mathbf w\|^2\). Which would soft-SVM rather have?

- The first one: its numbers are bigger, so it’s surer: Bigger entries, yes. Now look at what it says about the two messages it has seen.
+ The second one: Yes. It says the same things and costs less.
- No telling without more messages: For choosing between these two, the training messages are all soft-SVM ever looks at.

---

Both score 8 and 2. The squared lengths are \(0 + 4 + 16 = 20\) and \(4 + 1 + 9 = 14\). Same answers on every training message, and \(\mathbf w\) is shorter. Soft-SVM charges for length, so it takes \(\mathbf w\) over \(\mathbf w^\star\).
:::

Where did the difference go? \(\mathbf w^\star - \mathbf w = (-2, -1, 1)\), and that vector is perpendicular to both \(\psi_1\) and \(\psi_2\): its inner product with each is 0. Call it \(\mathbf r\), the rest. The training data can’t see it. It changes no score, and it only adds length. What’s left, \(\mathbf w\), happens to be \(2\psi_1 - \psi_2\): a mix of the training vectors.

[[diagram:representer]]

That’s no accident:

1. Split any best weight vector into a part made from the training vectors and a part perpendicular to all of them.
2. The perpendicular part changes no training score.
3. It only makes the vector longer. So throw it away, and you’ve lost nothing.

The moves used two things about the learner: it looks at the weights only through the training scores, and a longer vector never makes it happier. Soft-SVM is like that. So, for every such learner, when a best weight vector exists, **some best weight vector is a weighted sum of the embedded training messages**:

\[ \mathbf w = \sum_{i=1}^m \alpha_i \psi(x_i) \]
Tip: The weight vector is a mix of the embedded training messages, with one number \(\alpha_i\) (“alpha i”) saying how much of message \(i\) goes in.

In the tiny example \(\boldsymbol\alpha = (2, -1)\). This is the **representer theorem**.

::: fold The representer theorem, its exact statement and proof
::: formula
\[ \part{min}{\min_{\mathbf w}} \; \part{data}{f} \big( \part{scores}{\langle \mathbf w, \psi(x_1) \rangle, \dots, \langle \mathbf w, \psi(x_m) \rangle} \big) + \part{penalty}{R(\part{length}{\|\mathbf w\|})} \]

```python
psis, ys = [(1, 0, 2), (0, 1, 1)], [1, -1]

def objective(w):
    scores = <<scores|[sum(a * b for a, b in zip(w, p)) for p in psis]>>
    f = <<data|sum(max(0, 1 - y * s) for y, s in zip(ys, scores)) / 2>>
    R = <<penalty|0.1 * <<length|sum(a * a for a in w)>>>>
    return round(f + R, 4)

print(<<min|min(objective((0, -2, 4)), objective((2, -1, 3)))>>)
```

```text
2.9
```

- scores: One score per training message. This is all the data term ever learns about \(\mathbf w\).
  Here: 8 and 2, for both of the vectors above.
- data: \(f\) is any function at all of those \(m\) numbers (it may use the labels, which are fixed). It may even be \(\infty\).
  Here: the average hinge loss with labels \(+1\) and \(-1\): \((0 + 3)/2\).
- length: The length of \(\mathbf w\). (The program uses its square, \(\|\mathbf w\|^2\).)
  Here: \(\|\mathbf w\|^2 = 14\) for the short one, 20 for the long one.
- penalty: \(R\) is any function that never goes down when the length goes up: **nondecreasing**.
  Here: \(0.1 \|\mathbf w\|^2\), which is 1.4 or 2.
- min: The smallest total over all weight vectors.
  Here: the program only compares our two. The short one wins, \(1.5 + 1.4 = 2.9\) against \(3.5\).
- all: **Score the training messages, add a penalty for length, and make the total as small as possible.**
  Here: `2.9`.
:::

Soft-SVM is the case \(R(a) = \lambda a^2\) with \(f\) the average hinge loss (the hinge charges a message for how far its label times score falls short of 1).

**Theorem (representer theorem).** Let \(\psi\) map \(\mathcal X\) into a Hilbert space, let \(f: \mathbb R^m \to \mathbb R \cup \{\infty\}\) be any function and \(R: \mathbb R_+ \to \mathbb R\) nondecreasing, and suppose the problem above has an optimal solution. Then it has an optimal solution of the form \(\mathbf w = \sum_{i=1}^m \alpha_i \psi(x_i)\) for some \(\boldsymbol\alpha \in \mathbb R^m\).

The hard-SVM case fits the form too: \(R(a) = a^2\), and \(f(a_1, \dots, a_m) = 0\) if some \(b\) has \(y_i(a_i + b) \ge 1\) for every \(i\), and \(\infty\) otherwise.

A **Hilbert space** is a vector space with an inner product \(\langle \cdot, \cdot \rangle\) (symmetric, linear in each argument, and \(\langle \mathbf v, \mathbf v \rangle > 0\) for \(\mathbf v \ne 0\)) that is **complete**, meaning every Cauchy sequence (one whose terms eventually stay as close to each other as you like) converges to a point of the space. The norm is \(\|\mathbf v\| = \sqrt{\langle \mathbf v, \mathbf v \rangle}\); in \(\mathbb R^3\), \(\|(1, 0, 2)\| = \sqrt 5\).

*Proof.* Let \(\mathbf w^\star\) be an optimal solution, and \(M\) the **span** of \(\psi(x_1), \dots, \psi(x_m)\): the set of all their weighted sums, a subspace of some dimension \(s \le m\).

::: steps
**Split.** Run Gram–Schmidt on \(\psi(x_1), \dots, \psi(x_m)\), dropping any vector that depends on the earlier ones. It gives an **orthonormal basis** \(\mathbf e_1, \dots, \mathbf e_s\) of \(M\): vectors of length 1, perpendicular to each other, whose weighted sums are exactly \(M\). Set \(\mathbf p = \sum_{k=1}^s \langle \mathbf w^\star, \mathbf e_k \rangle \mathbf e_k\), the shadow of \(\mathbf w^\star\) on \(M\), and \(\mathbf r = \mathbf w^\star - \mathbf p\). For each \(k\), \(\langle \mathbf r, \mathbf e_k \rangle = \langle \mathbf w^\star, \mathbf e_k \rangle - \langle \mathbf w^\star, \mathbf e_k \rangle = 0\). So \(\mathbf r\) is perpendicular to everything in \(M\), and \(\mathbf p\) lies in \(M\): \(\mathbf p = \sum_i \alpha_i \psi(x_i)\) for some coefficients \(\alpha_i\). That is, \(\mathbf w^\star = \sum_i \alpha_i \psi(x_i) + \mathbf r\) with \(\langle \mathbf r, \psi(x_i) \rangle = 0\) for all \(i\).
Why: only a finite-dimensional subspace is involved, so the projection can be built by hand.

**The penalty doesn’t go up.** Let \(\mathbf w = \mathbf p\). Then \(\|\mathbf w^\star\|^2 = \langle \mathbf p + \mathbf r, \mathbf p + \mathbf r \rangle = \|\mathbf p\|^2 + 2 \langle \mathbf p, \mathbf r \rangle + \|\mathbf r\|^2 = \|\mathbf w\|^2 + \|\mathbf r\|^2\). So \(\|\mathbf w\| \le \|\mathbf w^\star\|\), and \(R(\|\mathbf w\|) \le R(\|\mathbf w^\star\|)\).
Why: \(\mathbf p\) and \(\mathbf r\) are perpendicular, so the cross term is 0 (Pythagoras: \(20 = 14 + 6\)), and \(R\) is nondecreasing.

**The data term doesn’t change.** For every \(i\), \(\langle \mathbf w, \psi(x_i) \rangle = \langle \mathbf w^\star - \mathbf r, \psi(x_i) \rangle = \langle \mathbf w^\star, \psi(x_i) \rangle - 0\).
Why: the inner product is linear and \(\mathbf r\) is perpendicular to every \(\psi(x_i)\). So \(f\) receives exactly the same \(m\) numbers.

**Conclude.** The objective at \(\mathbf w\) is at most the objective at \(\mathbf w^\star\). Since \(\mathbf w^\star\) is optimal, it can’t be smaller either. So \(\mathbf w = \sum_i \alpha_i \psi(x_i)\) is optimal too. \(\blacksquare\)
Why: a penalty that didn’t go up plus a data term that didn’t move.
:::

If \(R\) is *strictly* increasing, the same argument says more: a solution with \(\mathbf r \ne 0\) could be strictly improved, so **every** optimal solution lies in the span.

The tiny example, with \(\mathbf r\) built as a cross product, which is perpendicular to both training vectors:

```python
def dot(a, b):
    return sum(i * j for i, j in zip(a, b))

def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2],
            a[0] * b[1] - a[1] * b[0])

psi1, psi2 = (1, 0, 2), (0, 1, 1)
r = cross(psi1, psi2)
w_star = [2 * a - b + c for a, b, c in zip(psi1, psi2, r)]
w = [a - c for a, c in zip(w_star, r)]
print(r, w_star, w)
print([dot(w_star, p) for p in (psi1, psi2)])
print([dot(w, p) for p in (psi1, psi2)])
print(dot(w_star, w_star), dot(w, w), dot(r, r))
```

It prints `(-2, -1, 1) [0, -2, 4] [2, -1, 3]`, then `[8, 2]` twice, then `20 14 6`.

And the whole objective on the night mail, with \(\psi(x) = (1, x, x^2)\), the 24 hours and \(\lambda = 0.001\). The weight vector \((-42.5, 0, 1)\) scores \(x^2 - 42.5\) and clears every hour by far more than 1, so it pays no hinge loss. Shrink it to a tenth, and the four hours nearest the line start paying. The shorter vector wins anyway:

```python
S = [(x, 1 if abs(x) > 6 else -1) for x in range(-12, 12)]
psi = lambda x: (1, x, x * x)
dot = lambda a, b: sum(i * j for i, j in zip(a, b))
lam = 0.001

def objective(w):
    a = [dot(w, psi(x)) for x, _ in S]
    hinge = [max(0, 1 - y * ai) for (_, y), ai in zip(S, a)]
    f, R = sum(hinge) / len(S), lam * dot(w, w)
    return round(f, 4), round(R, 4), round(f + R, 4)

print(objective((-42.5, 0, 1)), objective((-4.25, 0, 0.1)))
```

It prints `(0.0, 1.8073, 1.8073) (0.0583, 0.0181, 0.0764)`: data term, penalty and total for each.
:::

::: /guess

## Comparisons are all it needs

So stop searching for \(\mathbf w\), with its billion coordinates, and search for \(\boldsymbol\alpha\), with its \(m\). Let’s rewrite everything and see what a computer then needs. Put \(\mathbf w = \sum_j \alpha_j \psi(x_j)\) into the score of training message \(i\). The inner product passes through a weighted sum, so:

::: formula
\[ \part{score}{\langle \mathbf w, \psi(x_i) \rangle} = \part{sum}{\sum_{j=1}^m} \part{alpha}{\alpha_j} \part{pair}{\langle \psi(x_j), \psi(x_i) \rangle} \]

```python
def dot(a, b):
    return sum(p * q for p, q in zip(a, b))

psis, alpha = [(1, 0, 2), (0, 1, 1)], [2, -1]
i = 0
print(<<score|<<sum|sum(<<alpha|alpha[j]>> * <<pair|dot(psis[j], psis[i])>>
          for j in range(2))>>>>)
```

```text
8
```

- pair: The inner product of two embedded training messages.
  Here: \(\langle \psi_1, \psi_1 \rangle = 5\) and \(\langle \psi_2, \psi_1 \rangle = 2\).
- alpha: The coefficient of message \(j\).
  Here: 2 and \(-1\).
- sum: Add over all \(m\) training messages.
  Here: \(2 \cdot 5 - 1 \cdot 2\).
- score: The same score that \(\mathbf w\) gives.
  Here: 8, as before.
- all: **A score is a weighted sum of inner products with the training messages.**
  Here: `8`.
:::

The squared length, which the penalty needs, goes the same way:

::: formula
\[ \part{norm}{\|\mathbf w\|^2} = \part{sum}{\sum_{i,j=1}^m} \part{weights}{\alpha_i \alpha_j} \part{pair}{\langle \psi(x_i), \psi(x_j) \rangle} \]

```python
def dot(a, b):
    return sum(p * q for p, q in zip(a, b))

psis, alpha = [(1, 0, 2), (0, 1, 1)], [2, -1]
print(<<norm|<<sum|sum(<<weights|alpha[i] * alpha[j]>> * <<pair|dot(psis[i], psis[j])>>
          for i in range(2) for j in range(2))>>>>)
```

```text
14
```

- pair: Again, only inner products between embedded training messages.
  Here: 5, 2, 2 and 2.
- weights: The two coefficients that go with that pair.
  Here: \(4, -2, -2, 1\).
- sum: \(\sum_{i,j=1}^m\) runs over every pair of positions, including \(i = j\).
  Here: \(20 - 4 - 4 + 2\).
- norm: The squared length of \(\mathbf w\).
  Here: 14, with no coordinate of \(\mathbf w\) in sight.
- all: **The squared length is a weighted sum over all pairs of training messages.**
  Here: `14`.
:::

Look at what survived. **Neither formula mentions a coordinate of \(\psi\).** Both use only inner products between pairs of embedded messages, and that’s the kernel, the thing you can compute by the short route. The \(m \times m\) table of its values on the training messages, \(G_{i,j} = K(x_i, x_j)\), is the **Gram matrix**. In the tiny example it has rows \((5, 2)\) and \((2, 2)\).

Classifying a new message needs nothing more either. Its score is its similarity to each training message, weighted and added up:

\[ \langle \mathbf w, \psi(x) \rangle = \sum_{j=1}^m \alpha_j K(x_j, x) \]
Tip: To score a new message \(x\), compare it with each training message \(x_j\), multiply by that message’s coefficient, and add.

Say the new message lands at \(\psi(x) = (1, 1, 1)\):

[[diagram:kernel-trick]]

And training? Soft-SVM, \(\min_{\mathbf w} \lambda \|\mathbf w\|^2 + \text{average hinge loss}\), turns into a problem about \(m\) numbers. Row \(i\) of \(G\boldsymbol\alpha\) is exactly the score of message \(i\), and \(\boldsymbol\alpha^\top G \boldsymbol\alpha\) (the double sum above) is the squared length:

::: formula
\[ \part{min}{\min_{\boldsymbol\alpha \in \mathbb R^m}} \; \part{pen}{\lambda \, \boldsymbol\alpha^\top G \boldsymbol\alpha} + \part{avg}{\frac{1}{m} \sum_{i=1}^m} \part{hinge}{\max\{0, 1 - y_i \part{row}{(G \boldsymbol\alpha)_i}\}} \]

```python
G, ys, lam = [[5, 2], [2, 2]], [1, -1], 0.1

def objective(alpha):
    Ga = <<row|[sum(g * a for g, a in zip(line, alpha)) for line in G]>>
    pen = <<pen|lam * sum(a * s for a, s in zip(alpha, Ga))>>
    hinge = <<hinge|[max(0, 1 - y * s) for y, s in zip(ys, Ga)]>>
    return round(pen + <<avg|sum(hinge) / len(ys)>>, 4)

print(<<min|objective([2, -1])>>)
```

```text
2.9
```

- row: \((G\boldsymbol\alpha)_i\) is row \(i\) of \(G\) times \(\boldsymbol\alpha\): the score of message \(i\).
  Here: 8 and 2.
- hinge: How far the label times the score falls short of 1.
  Here: 0 and 3.
- avg: The average over the training messages.
  Here: 1.5.
- pen: The penalty, \(\lambda\) times the squared length.
  Here: \(0.1 \cdot 14 = 1.4\).
- min: Try all \(\boldsymbol\alpha\) and keep the best. A quadratic-programming solver can.
  Here: the program only scores one, \(\boldsymbol\alpha = (2, -1)\).
- all: **The same soft-SVM, with every ingredient read off the Gram matrix.**
  Here: \(1.4 + 1.5 =\) `2.9`.
:::

The representer theorem says some best \(\mathbf w\) has this form, so searching over \(\boldsymbol\alpha\) loses nothing.

::: fold The same rewriting for any f and R
::: formula
\[ \part{min}{\min_{\boldsymbol\alpha \in \mathbb R^m}} \; \part{data}{f} \Big( \part{scores}{\sum_{j} \alpha_j K(x_j, x_1), \dots, \sum_j \alpha_j K(x_j, x_m)} \Big) + \part{penalty}{R} \Big( \part{length}{\sqrt{\textstyle\sum_{i,j} \alpha_i \alpha_j K(x_j, x_i)}} \Big) \]

```python
import math

G, ys = [[5, 2], [2, 2]], [1, -1]
f = lambda s: sum(max(0, 1 - y * v) for y, v in zip(ys, s)) / 2
R = lambda a: 0.1 * a * a

def total(alpha):
    scores = <<scores|[sum(alpha[j] * G[j][i] for j in range(2))
              for i in range(2)]>>
    length = <<length|math.sqrt(sum(alpha[i] * alpha[j] * G[j][i]
                  for i in range(2) for j in range(2)))>>
    return <<data|f(scores)>> + <<penalty|R(length)>>

print(<<min|round(total([2, -1]), 4)>>)
```

```text
2.9
```

- scores: The \(m\) scores, each written with kernel values.
  Here: 8 and 2.
- data: The data term, unchanged.
  Here: 1.5.
- length: \(\|\mathbf w\|\), written with kernel values.
  Here: \(\sqrt{14}\).
- penalty: The penalty, unchanged.
  Here: \(0.1 \cdot 14\).
- min: Now the search is over \(\mathbb R^m\).
  Here: one candidate.
- all: **The old problem, written with coefficients and kernel values.** To solve it you need the Gram matrix and nothing else about \(\psi\).
  Here: `2.9`.
:::
:::

So the learner runs on kernel values alone, and you know how to get those without going up. That’s the **kernel trick**: run a halfspace learner in the feature space without ever building it. The weight vector is stored implicitly, as \(m\) coefficients and the \(m\) training messages. The price moves to \(m\): with 10,000 training messages the Gram matrix has 100 million cells, and classifying one new message may touch all 10,000.

## Watch it catch the phishing

Back to A, B, C and D, the four that no halfspace on words can separate, and the degree-2 kernel. Each has three words, so the kernel is \((1 + \text{shared words})^2\).

::: pencil
Give the junk messages A and B the coefficient \(\alpha = +1\), and the keep messages C and D the coefficient \(\alpha = -1\). Nothing was trained: each message just votes for its own label, weighted by similarity. Compute the score \(\sum_j \alpha_j K(x_j, x)\) of each of the four.

Then do it once more with the plain kernel \(1 + \text{shared words}\).

:::: answer Check your answer
Shared words: each message shares 3 with itself, A and B share only “lunch”, so do C and D, and every junk-keep pair shares 2.

| | A | B | C | D | score with \(\alpha = (1, 1, -1, -1)\) |
|---|---|---|---|---|---|
| A | 16 | 4 | 9 | 9 | \(16 + 4 - 9 - 9 = 2\) |
| B | 4 | 16 | 9 | 9 | \(4 + 16 - 9 - 9 = 2\) |
| C | 9 | 9 | 16 | 4 | \(9 + 9 - 16 - 4 = -2\) |
| D | 9 | 9 | 4 | 16 | \(9 + 9 - 4 - 16 = -2\) |

**All four right**, with room to spare.

With \(1 + \text{shared}\) the rows are \((4, 2, 3, 3), (2, 4, 3, 3), (3, 3, 4, 2), (3, 3, 2, 4)\), and every score is exactly **0**. That’s your column sum from the opening, seen from the other side.
::::
:::

That table of sixteen numbers is the Gram matrix, and those four coefficients are a halfspace in a space you never wrote down.

## A kernel is a bet

Choosing a kernel is choosing an embedding, so it’s choosing a hypothesis class: an inductive bias, lesson 1’s word for what you believe before seeing data. The polynomial kernel believes that **combinations** of words matter.

Here’s a very different bet, the **Gaussian kernel**, with a scale \(\sigma > 0\) (“sigma”) that you choose:

::: formula
\[ \part{kernel}{K(\mathbf x, \mathbf x')} = \part{exp}{\exp} \Big( - \frac{\part{dist}{\|\mathbf x - \mathbf x'\|^2}}{\part{scale}{2 \sigma}} \Big) \]

```python
import math

def K(a, b, sigma):
    dist = <<dist|len(a ^ b)>>
    return <<exp|math.exp(-dist / <<scale|(2 * sigma)>>)>>

x = {"winner", "claim", "lunch"}
print(<<kernel|round(K(x, {"winner", "claim", "report"}, 1), 4)>>)
```

```text
0.3679
```

- dist: The squared distance. For word sets it counts the words in one line but not the other (Python’s `a ^ b`).
  Here: “lunch” and “report”, so 2.
- scale: What counts as close. Big \(\sigma\), generous; small \(\sigma\), picky.
  Here: \(2 \cdot 1\).
- exp: \(\exp(a)\) is \(e^a\). It turns distance 0 into 1 and large distances into almost 0.
  Here: \(e^{-1} \approx 0.3679\).
- kernel: The similarity of the two lines.
  Here: 0.3679.
- all: **1 for identical messages, falling off exponentially with their squared distance.**
  Here: `0.3679`.
:::

(It’s also called the **RBF** kernel, for radial basis function. Many books divide by \(2\sigma^2\) instead, which only renames the scale.) Its bet is that **nearby** messages deserve the same label.

Is that a good bet for pair-marked junk? Take three subject lines: {winner, claim, lunch}, {winner, claim, report} and {winner, verify, lunch}. To this kernel the first is exactly as close to the second, which is junk, as to the third, which is keep. So it is to degree 2: both neighbors share two words. One pair of similarities never decides. What counts is whether all of them together, with good coefficients, give a short separator. That has a number, and you’re about to compute it.

::: fold How nearness comes from a feature space: infinitely many coordinates
On the real line with \(\sigma = 1\), take one coordinate for every whole number \(n \ge 0\):

\[ \psi(x)_n = \frac{1}{\sqrt{n!}} \, e^{-x^2/2} \, x^n. \]
Tip: Coordinate number \(n\) of the list for the number \(x\): its \(n\)-th power, scaled down.

Here \(n!\) (“\(n\) factorial”) is \(1 \cdot 2 \cdots n\), with \(0! = 1\). At \(x = 0.7\), coordinate 0 is \(e^{-0.245} \approx 0.783\) and coordinate 1 is 0.7 times that, about 0.548. There are infinitely many coordinates. Can you even take an inner product?

::: formula
\[ \part{inner}{\langle \psi(x), \psi(x') \rangle} = \part{front}{e^{-\frac{x^2 + x'^2}{2}}} \part{series}{\sum_{n=0}^\infty} \part{term}{\frac{(x x')^n}{n!}} = \part{closed}{e^{-\frac{(x - x')^2}{2}}} \]

```python
import math

x, xp = 0.7, -0.4
front = <<front|math.exp(-(x * x + xp * xp) / 2)>>
series = <<series|sum(<<term|(x * xp) ** n / math.factorial(n)>>
             for n in range(20))>>
<<inner|print(round(front * series, 8))>>
print(round(<<closed|math.exp(-(x - xp) ** 2 / 2)>>, 8))
```

```text
0.54607443
0.54607443
```

- term: Coordinate \(n\) of one times coordinate \(n\) of the other, without the shared factor.
  Here: for \(n = 1\) it’s \(x x' = -0.28\).
- front: The factor \(e^{-x^2/2}\) doesn’t depend on \(n\), so it comes out of the sum, from both vectors.
  Here: \(e^{-0.325}\).
- series: The sum over every coordinate, without end. It’s the power series of the exponential, a fact from calculus, and equals \(e^{x x'}\).
  Here: 20 terms are far more than enough.
- inner: The inner product of two infinite lists.
  Here: 0.54607443.
- closed: Add the exponents: \(-\frac{x^2 + x'^2}{2} + x x' = -\frac{(x - x')^2}{2}\).
  Here: the same 0.54607443.
- all: **An infinite-dimensional inner product that costs one subtraction and one exponential.**
  Here: two equal lines.
:::

Built coordinate by coordinate, the partial sums close in fast:

```python
import math

def psi(x, terms):
    return [math.exp(-x * x / 2) * x ** n
            / math.sqrt(math.factorial(n)) for n in range(terms)]

x, xp = 0.7, -0.4
for terms in (2, 5, 10, 20):
    s = sum(a * b for a, b in zip(psi(x, terms), psi(xp, terms)))
    print(terms, round(s, 8))
```

It prints `2 0.52021969`, `5 0.54608432`, `10 0.54607443` and `20 0.54607443`.

With many input numbers, the same computation gives an embedding with a coordinate \(\frac{1}{\sqrt{n!}} e^{-\|\mathbf x\|^2/2} \prod_{i=1}^n x_{J_i}\) for every \(n\) and every list \(J\) of \(n\) positions. So a halfspace over it can express **any** polynomial threshold rule. For another \(\sigma\), divide the inputs by \(\sqrt\sigma\) first.

Wait. All polynomial threshold rules together have infinite VC dimension. Doesn’t lesson 6a forbid learning with them? No. What sets the price for a large-margin learner is how long the lists are and how short a separator can be, and neither of those counts coordinates. When the mail has a short separator here, few labels are enough. When it hasn’t, the bound asks for more than you’ll ever have. A short separator is something you hope for, or know about. The kernel doesn’t promise it.

How the set of words changes the verdict with \(\sigma\):

```python
import math

def K(a, b, sigma):
    return math.exp(-len(a ^ b) / (2 * sigma))

x = {"winner", "claim", "lunch"}
for other in ({"winner", "claim", "report"},
              {"verify", "password", "report"}):
    print(len(x ^ other),
          [round(K(x, other, s), 4) for s in (0.25, 1, 4)])
```

It prints `2 [0.0183, 0.3679, 0.7788]` and `6 [0.0, 0.0498, 0.4724]`. A small \(\sigma\) calls even a one-word swap far; a large one calls even lines with nothing in common fairly close.
:::

::: fold A kernel for strings, which aren’t vectors at all
Suppose a phishing kit leaves the same run of characters in every link it builds. A filter for that **signature** \(v\) is one line: junk, \(+1\), when \(v\) occurs somewhere inside the text \(x\), and keep, \(-1\), when it doesn’t. Call that rule \(h_v\). You don’t know which \(v\) the kit uses, only that it has at most \(d\) characters, so the class holds one \(h_v\) for each such string.

Can a halfspace say these rules? Give the text one coordinate for every string of at most \(d\) characters, set to 1 if that string occurs in the text and 0 if not. Call the list \(\psi(x)\). Now \(h_v\) is weight 2 on the coordinate of \(v\), 0 on all others, and bias term \(-1\): the score is \(2 - 1 = 1\) when \(v\) is there and \(0 - 1 = -1\) when it isn’t.

[[diagram:signature]]

A string of length at most \(d\) has at most \(d + (d-1) + \dots + 1 = d(d+1)/2\) nonempty substrings, plus the empty one. A 0/1 vector’s squared length counts its 1s, so \(\|\psi(x)\| \le \sqrt{d(d+1)/2 + 1} = O(d)\). Short weights and short vectors: by lesson 15b’s margin bound, the number of labels needed is polynomial in \(d\).

The feature space, though, is exponential in \(d\). The kernel saves you: it just asks how many substrings two strings share, which takes polynomial time.

```python
def subs(x):
    return {x[i:j] for i in range(len(x))
            for j in range(i + 1, len(x) + 1)}

def K(x, xp):
    return len(subs(x) & subs(xp))

a, b = "freeprize", "prizefree"
space = sorted(subs(a) | subs(b))
psi_a = [int(v in subs(a)) for v in space]
psi_b = [int(v in subs(b)) for v in space]
print(K(a, b), sum(p * q for p, q in zip(psi_a, psi_b)))
print(K(a, a), len(a) * (len(a) + 1) // 2)
print(f"{sum(26 ** n for n in range(1, 11)):.2e}")
```

It prints `22 22`, `42 45` and then `1.47e+14`. The two strings share 22 nonempty substrings, and the explicit inner product agrees. \(K(a, a) = \|\psi(a)\|^2\) is 42, under the 45 that nine letters allow, because some substrings, such as “e”, repeat. (The program leaves out the empty string, which would add 1 to every value.) The last number is the size of the feature space for 26 letters and \(d = 10\), without the empty string. So the machinery of halfspaces works on things that have no coordinates of their own.
:::

Other bets are possible. If you believe the junk is what falls inside some oval region of two scores, the degree-2 polynomial kernel says that: an ellipse is a degree-2 threshold rule.

## What does each kernel cost?

The trick paid the computer’s bill. Now for the labels. A feature space with a billion coordinates, and a budget of thousands of labels: is that safe?

Two things set the price, in plain words first. \(\rho\) (“rho”) is how long a message’s list can get in feature space: \(\|\psi(x)\| \le \rho\) for every message, the **radius**. \(B\) is how long a weight vector has to be to get every message right with room to spare: *some* \(\mathbf u\) of length \(B\) has \(y \langle \mathbf u, \psi(x) \rangle \ge 1\) on all of them. Both lengths small means few labels are enough. (The bound also has a knob, \(\lambda\), for how much soft-SVM dislikes a long vector. We’ll pick its best value.)

[Lesson 15b](../../15b-soft-svm/3-page/3-page.html)’s soft-SVM bound holds in feature space without changing a word, because it never mentions the dimension. Run soft-SVM with the right \(\lambda\) on \(m\) labels, and its expected error rate on fresh mail is at most

::: formula
\[ \part{risk}{\mathbb E_{S \sim \mathcal D^m} \big[ L^{0-1}_{\mathcal D}(A(S)) \big]} \le \sqrt{\frac{\part{eight}{8} \, \part{radius}{\rho^2} \, \part{norm}{B^2}}{\part{m}{m}}} \]

```python
import math

<<radius|rho2 = 16>>
<<norm|B2 = 5>>
<<m|m = 10_000>>
<<risk|bound>> = math.sqrt(<<eight|8>> * rho2 * B2 / m)
print(round(bound, 4))
```

```text
0.253
```

- radius: The largest squared length of an embedded message, \(\max_x K(x, x)\). You get it from the kernel.
  Here: \((1 + 3)^2 = 16\) for three-word lines and degree 2.
- norm: The squared length of a separator you can write down.
  Here: the 5 of your hand-built \(\mathbf u\).
- m: The number of labels.
  Here: 10,000.
- eight: It comes from the best choice of \(\lambda\): two equal terms, each with a 2 in it, under one root (the fold below does the sum).
  Here: 8.
- risk: \(A(S)\) is what soft-SVM returns on the training sequence \(S\); \(L^{0-1}_{\mathcal D}\) is its true risk, the chance it mislabels a fresh message; \(\mathbb E\) averages over the training sequences you might have drawn.
  Here: a ceiling on that average.
- all: **On average, the error on new mail is at most \(\sqrt{8\rho^2B^2/m}\).** No dimension anywhere.
  Here: `0.253`.
:::

Read the fine print. It’s a ceiling, on an average over training sequences, for the exact soft-SVM answer (your training run only approximates that), and it’s a loose one. But you can compute it **before training**. Ask for an expected error of at most \(\varepsilon\) (“epsilon”), solve for \(m\), and you get the price:

\[ m \ge \frac{8 \rho^2 B^2}{\varepsilon^2} \]
Tip: This many labels are enough to certify an expected error of \(\varepsilon\): eight, times the radius squared, times the separator’s length squared, divided by the error squared.

**That’s what a kernel costs.** \(\rho\) comes with the kernel. \(B\) depends on how short a separator the kernel allows, and this is where what you know about the mail pays off: you know junk is pairs, so you can write a separator down.

As in lesson 9a, a separator with margin 1 everywhere is a **certificate**. You don’t need the best one, only one you can check, and \(\mathbf u\) is one. Compare that with counting dimensions: over pairs of 50,000 words the VC route wants labels in proportion to 1.25 billion, while the certificate doesn’t mention the vocabulary at all.

::: fold Where the bound comes from, and the best λ
Lesson 15b proved this for soft-SVM, \(\min_{\mathbf w} \lambda \|\mathbf w\|^2 + L^{\text{hinge}}_S(\mathbf w)\), and every comparison vector \(\mathbf u\). Apply it on the image sequence:

::: formula
\[ \part{risk}{\mathbb E \big[ L^{0-1}_{\mathcal D}(A(S)) \big]} \le \part{hinge}{L^{\text{hinge}}_{\mathcal D}(\mathbf u)} + \part{pen}{\lambda \|\mathbf u\|^2} + \part{over}{\frac{2 \rho^2}{\lambda m}} \]

```python
rho2, B2, m, lam = 16, 5, 10_000, 0.025
<<hinge|hinge = 0.0>>
pen = <<pen|lam * B2>>
over = <<over|2 * rho2 / (lam * m)>>
print(<<risk|round(hinge + pen + over, 4)>>)
```

```text
0.253
```

- hinge: The comparison vector’s expected hinge loss on fresh mail.
  Here: 0, because \(\mathbf u\) clears every message by 1.
- pen: Its penalty.
  Here: \(0.025 \cdot 5 = 0.125\).
- over: The most the learner can overfit on average.
  Here: \(32 / 250 = 0.128\).
- risk: The filter’s expected true risk.
  Here: at most 0.253.
- all: **On average, no worse than any comparison vector’s hinge loss, plus its penalty, plus a term that shrinks with more labels.**
  Here: `0.253`.
:::

With \(\|\mathbf u\| \le B\) and no hinge loss, the right side is at most \(\lambda B^2 + \frac{2\rho^2}{\lambda m}\). Which \(\lambda\) is best? For positive \(a\) and \(c\), \(a + c \ge 2\sqrt{ac}\), because \(a + c - 2\sqrt{ac} = (\sqrt a - \sqrt c)^2 \ge 0\), with equality when \(a = c\). Here \(ac = \lambda B^2 \cdot \frac{2\rho^2}{\lambda m} = \frac{2 \rho^2 B^2}{m}\), whatever \(\lambda\) is. So the two terms are equal, and the sum smallest, at \(\lambda = \sqrt{2\rho^2/(B^2 m)}\), where it is \(2\sqrt{2\rho^2B^2/m} = \sqrt{8\rho^2B^2/m}\). In the program, the best \(\lambda\) is \(\sqrt{32/50{,}000} \approx 0.0253\).

To read both quantities through the kernel: \(\rho^2 = \max_x K(x, x)\), and a separator written as \(\mathbf u = \sum_i \gamma_i \psi(z_i)\) has \(B^2 = \sum_{i,j} \gamma_i \gamma_j K(z_i, z_j)\).

One more caveat. The bound is about the exact soft-SVM solution. An SGD run approximates it, with an optimization error that shrinks as the number of steps grows (lesson 14b). That gap isn’t part of the certificate.
:::

## Fix the bug

Time to ship. The filter reads three-word subject lines from a vocabulary of 1,000 words, and junk is winner with claim, or verify with password. You have an archive of 20,000 labels and you pick two things: a kernel, and how many labels to pay for. You have several kernels on the shelf, at different prices. A month ships when the bound certifies that month’s target \(\varepsilon\) without overpaying, and the measured error agrees. The target changes from month to month, so bring the price rule, not a number.

[[lab-act2]]

## Recap and the next bug

::: recap
1. An **embedding** \(\psi\) lifts inputs into a **feature space**, where a halfspace can say nonlinear things, such as “winner and claim”. The true risk is preserved.
2. **Representer theorem:** if the objective sees \(\mathbf w\) only through the training scores, plus a nondecreasing penalty on \(\|\mathbf w\|\), some best \(\mathbf w\) is \(\sum_i \alpha_i \psi(x_i)\). The perpendicular part is dead weight.
3. **Kernel trick:** so learning and prediction need only \(K(x, x') = \langle \psi(x), \psi(x') \rangle\), and \((1 + \langle \mathbf x, \mathbf x' \rangle)^k\) computes it without visiting the feature space.
4. A kernel is a **bet** about which messages are alike, and it has a **price**: \(8\rho^2B^2/\varepsilon^2\) labels, where \(B\) is the separator you can write down in it.
5. The margin bound \(\sqrt{8\rho^2B^2/m}\) doesn’t care about the dimension.
:::

Your filter catches the pair phishing again, and the certificate is pinned above your desk. Then the product team walks over with a survey. Users are grateful, they say, but junk or keep isn’t what they want. They want their mail in **folders**: work, personal, promotions and junk. And inside the inbox, the important messages first. A yes/no filter has two answers, and folders need four. What can halfspaces and kernels do with more than two? That’s next.

## Still not tired?

### Play with seven kernels

Twelve training lines, all 56 possible three-word lines from eight words, and a kernel of your choice. You can watch the Gram matrix change and see which lines each kernel gets wrong.

[[lab-kernels]]

### Can you make up your own kernel?

So far we started from an embedding and worked out its kernel. In practice you’d like to go the other way: dream up a similarity that encodes what you know, and use it. If no embedding stands behind it, though, everything above collapses.

::: guess
On the numbers 1 and 2, you propose \(K(x, x') = \max\{x, x'\}\) as a similarity. Is there an embedding whose inner product it is?

- Yes, any similarity will do: The derivation used \(K(x, x') = \langle \psi(x), \psi(x') \rangle\), and inner products have rules. Not every table of numbers obeys them.
+ No, and two points are enough to prove it: Right. Watch.
- Only in infinite dimensions: More dimensions don’t help here. The failure is visible in the two-by-two table itself.

---

The Gram matrix of max on 1 and 2 has rows \((1, 2)\) and \((2, 2)\). Weigh the points by \(\boldsymbol\alpha = (1, -1)\) and take the double sum that would be \(\|\mathbf w\|^2\): \(1 - 2 - 2 + 2 = -1\). A squared length of \(-1\). No embedding can do that.
:::

The test has a name. A symmetric function \(K\) is **positive semidefinite** when, for every choice of points \(x_1, \dots, x_m\) and every \(\boldsymbol\alpha \in \mathbb R^m\),

::: formula
\[ \part{quad}{\boldsymbol\alpha^\top G \boldsymbol\alpha} = \part{sum}{\sum_{i,j}} \part{term}{\alpha_i \alpha_j G_{i,j}} \ge \part{zero}{0}, \qquad \part{gram}{G_{i,j} = K(x_i, x_j)}. \]

```python
def quad(K, points, alpha):
    G = <<gram|[[K(p, q) for q in points] for p in points]>>
    n = len(points)
    return <<quad|<<sum|sum(<<term|alpha[i] * alpha[j] * G[i][j]>>
               for i in range(n) for j in range(n))>>>>

product = lambda p, q: p * q
for K in (product, max):
    value = quad(K, [1, 2], [1, -1])
    print(value, value >= <<zero|0>>)
```

```text
1 True
-1 False
```

- gram: The Gram matrix of the chosen points.
  Here: rows \((1, 2), (2, 4)\) for the product, \((1, 2), (2, 2)\) for max.
- term: One entry of \(G\), weighted by the two coefficients of its row and column.
  Here: for max: \(1, -2, -2, 2\).
- sum: Add over all pairs.
  Here: \(-1\) for max.
- quad: The same thing in matrix shorthand.
  Here: it’s what \(\|\mathbf w\|^2\) was.
- zero: It must never be negative.
  Here: max fails.
- all: **No choice of points and weights makes the double sum negative.**
  Here: `1 True`, then `-1 False`. One failure rules a kernel out. Passing at one \(\boldsymbol\alpha\) proves nothing.
:::

**Theorem (characterization of kernels).** A symmetric function \(K: \mathcal X \times \mathcal X \to \mathbb R\) is the inner product of some embedding into a Hilbert space if and only if it is positive semidefinite.

You may see this called **Mercer’s condition**, after the mathematician who studied it in 1909.

[[diagram:gram]]

::: /guess

::: fold The proof, both directions
*Proof, the easy direction.* Suppose \(K(x, x') = \langle \psi(x), \psi(x') \rangle\). Then \(K\) is symmetric because the inner product is. For any points and any \(\boldsymbol\alpha\), pull the sums inside:

\[ \boldsymbol\alpha^\top G \boldsymbol\alpha = \sum_{i,j} \alpha_i \alpha_j \langle \psi(x_i), \psi(x_j) \rangle = \Big\| \sum_i \alpha_i \psi(x_i) \Big\|^2 \ge 0. \]
Tip: The double sum is the squared length of one vector, the \(\alpha\)-weighted sum of the embedded points, so it can’t be negative.

The double sum is the squared length of a vector. For the product kernel on 1 and 2 with \(\boldsymbol\alpha = (1, -1)\), the vector is \(1 - 2 = -1\), and its square is the 1 above.

*Proof, the interesting direction.* Now \(K\) is symmetric and positive semidefinite, and we have to invent a space. The idea is bold: **represent each point by its own row of similarities.** Let \(\psi(x)\) be the function \(K(\cdot, x)\) (the dot is an empty slot), which sends \(x'\) to \(K(x', x)\). Let \(V\) be the set of finite weighted sums \(f = \sum_i \alpha_i K(\cdot, x_i)\), and define on \(V\)

::: formula
\[ \Big\langle \part{f}{\sum_i \alpha_i K(\cdot, x_i)}, \; \part{g}{\sum_j \beta_j K(\cdot, x'_j)} \Big\rangle = \part{double}{\sum_{i,j}} \part{coef}{\alpha_i \beta_j} \part{value}{K(x_i, x'_j)}. \]

```python
import math

K = lambda x, xp: math.exp(-(x - xp) ** 2 / 2)
<<f|alpha, xs = [1.0, -2.0, 0.5], [0.0, 1.0, 2.5]>>
<<g|beta, xps = [1.0], [1.7]>>

total = <<double|sum(<<coef|a * b>> * <<value|K(x, xp)>>
            for a, x in zip(alpha, xs)
            for b, xp in zip(beta, xps))>>
print(round(total, 10))
```

```text
-0.9665884814
```

- f: A function in \(V\): a weighted sum of similarity bumps.
  Here: three Gaussian bumps at 0, 1 and 2.5.
- g: A second one.
  Here: the single bump \(K(\cdot, 1.7)\).
- value: The kernel between one center of each.
  Here: \(K(0, 1.7), K(1, 1.7), K(2.5, 1.7)\).
- coef: The product of their coefficients.
  Here: \(1, -2, 0.5\).
- double: Sum over every pair.
  Here: three terms.
- all: **The inner product of two combinations is the kernel summed over every pair of their points, weighted by both coefficients.**
  Here: `-0.9665884814`.
:::

We must check that this is well defined, symmetric, bilinear and positive definite.

::: steps
**Well defined.** A function can be written as a combination in many ways. Using symmetry, \(f(x'_j) = \sum_i \alpha_i K(x'_j, x_i) = \sum_i \alpha_i K(x_i, x'_j)\), so the formula equals \(\sum_j \beta_j f(x'_j)\). With the roles swapped it also equals \(\sum_i \alpha_i g(x_i)\).
Why: the first form depends on \(f\) only through its values, the second on \(g\) only through its values. So no choice of representation matters.

**Symmetric and bilinear.** Swapping \(f\) and \(g\) swaps the arguments of \(K\), and each side is linear.
Why: \(K\) is symmetric, and the formula is linear in the \(\alpha_i\) and in the \(\beta_j\).

**Reproducing property.** Take \(g = K(\cdot, x)\), one term with coefficient 1: \(\langle f, K(\cdot, x) \rangle = \sum_i \alpha_i K(x_i, x) = f(x)\).
Why: that is the definition. **To evaluate \(f\) at \(x\), take its inner product with \(K(\cdot, x)\).**

**Never negative.** \(\langle f, f \rangle = \boldsymbol\alpha^\top G \boldsymbol\alpha \ge 0\).
Why: this is where positive semidefiniteness is used.

**Cauchy–Schwarz holds.** \(|\langle f, g \rangle| \le \sqrt{\langle f, f \rangle} \sqrt{\langle g, g \rangle}\).
Why: for every real \(t\), \(0 \le \langle f + tg, f + tg \rangle = \langle f, f \rangle + 2t \langle f, g \rangle + t^2 \langle g, g \rangle\). If \(\langle g, g \rangle > 0\), a quadratic that never goes negative has discriminant \(4 \langle f, g \rangle^2 - 4 \langle f, f \rangle \langle g, g \rangle \le 0\). If \(\langle g, g \rangle = 0\), the expression is linear in \(t\) and stays nonnegative only if \(\langle f, g \rangle = 0\).

**Positive definite.** \(|f(x)| = |\langle f, K(\cdot, x) \rangle| \le \sqrt{\langle f, f \rangle} \sqrt{K(x, x)}\). So \(\langle f, f \rangle = 0\) forces \(f(x) = 0\) for every \(x\).
Why: the reproducing property, then Cauchy–Schwarz. A function of length 0 is the zero function.

**Read off the kernel.** \(\langle \psi(x), \psi(x') \rangle = \langle K(\cdot, x), K(\cdot, x') \rangle = K(x, x')\). \(\blacksquare\)
Why: one term each, coefficient 1.
:::

To be a Hilbert space in the strict sense, \(V\) must also be complete. The standard completion adds the limits of its Cauchy sequences, extends the inner product to them, and changes none of the values above. Nothing in this lesson needs more: the representer theorem only ever projects onto the span of \(m\) training vectors, where completeness is automatic.

The reproducing property in numbers, with the same \(f\), and the Cauchy–Schwarz bound:

```python
import math

def K(x, xp):
    return math.exp(-(x - xp) ** 2 / 2)

centers, alpha = [0.0, 1.0, 2.5], [1.0, -2.0, 0.5]

def f(x):
    return sum(a * K(c, x) for a, c in zip(alpha, centers))

def inner(alpha, xs, beta, xps):
    return sum(a * b * K(x, xp) for a, x in zip(alpha, xs)
               for b, xp in zip(beta, xps))

x = 1.7
print(round(f(x), 10),
      round(inner(alpha, centers, [1.0], [x]), 10))
norm_f = math.sqrt(inner(alpha, centers, alpha, centers))
print(abs(f(x)) <= norm_f * math.sqrt(K(x, x)))
```

It prints `-0.9665884814 -0.9665884814` and `True`.
:::

::: fold A spot check of the degree-2 kernel
Six random points in \(\mathbb R^3\), 10,000 random \(\boldsymbol\alpha\). It’s a spot check, not a proof; the proof is the polynomial expansion together with the easy direction.

```python
import random

rng = random.Random(0)
xs = [[rng.uniform(-1, 1) for _ in range(3)] for _ in range(6)]
G = [[(1 + sum(a * b for a, b in zip(p, q))) ** 2 for q in xs]
     for p in xs]

def quad(a):
    return sum(a[i] * G[i][j] * a[j]
               for i in range(6) for j in range(6))

print(min(quad([rng.gauss(0, 1) for _ in xs])
          for _ in range(10_000)) >= 0)
```

It prints `True`.
:::

### Training without ever seeing w

A quadratic-programming solver can find \(\boldsymbol\alpha\). There’s a simpler road, and you built it already: lesson 15b’s SGD for soft-SVM. Look at the only thing it ever adds to its running vector \(\boldsymbol\theta\): a training message, times \(\pm 1\). So in feature space, \(\boldsymbol\theta\) is always a mix of \(\psi(x_1), \dots, \psi(x_m)\), and \(m\) numbers can store it. The representer theorem promised a solution in the span; SGD never even leaves it.

::: fold The kernel version of SGD, the proof that nothing changes, and its cost
Lesson 15b solved \(\min_{\mathbf w} \frac{\lambda}{2} \|\mathbf w\|^2 + \frac1m \sum_i \max\{0, 1 - y_i \langle \mathbf w, \mathbf x_i \rangle\}\). The \(\lambda/2\) is a convenience of SGD: it is our \(\lambda \|\mathbf w\|^2\) form with \(\lambda\) halved (so the two night-mail vectors of the representer fold cost \(0.9036\) and \(0.0674\) here). The algorithm, with \([m]\) the positions \(1, \dots, m\):

```
SGD-SoftSVM(S, λ, T):
  θ ← 0
  for t = 1..T:
    w⁽ᵗ⁾ ← θ / (λ t)
    choose i uniformly at random from [m]
    if y_i ⟨w⁽ᵗ⁾, x_i⟩ < 1:
      θ ← θ + y_i x_i
  return w̄ = (1/T) Σ_t w⁽ᵗ⁾
```

The kernel version keeps two vectors in \(\mathbb R^m\) (the superscript \((t)\) marks the value at step \(t\)): \(\boldsymbol\beta^{(t)}\), the coefficients of \(\boldsymbol\theta^{(t)}\), and \(\boldsymbol\alpha^{(t)}\), the coefficients of \(\mathbf w^{(t)}\).

```
KernelSGD-SoftSVM(S, K, λ, T):
  β ← 0 ∈ ℝᵐ;  ᾱ ← 0 ∈ ℝᵐ
  for t = 1..T:
    α ← β / (λ t)
    ᾱ ← ᾱ + α / T
    choose i uniformly at random from [m]
    if y_i Σ_j α_j K(x_j, x_i) < 1:
      β_i ← β_i + y_i
  return ᾱ      (predict on x by the sign of Σ_j ᾱ_j K(x_j, x))
```

[[diagram:kernel-sgd]]

**Claim (kernel SGD computes the same hypothesis).** Run SGD-SoftSVM on the image sequence and KernelSGD-SoftSVM on \(S\) with the kernel of \(\psi\), using the same random choices of \(i\). Then the output \(\hat{\mathbf w}\) of the first equals \(\bar{\mathbf w} = \sum_j \bar\alpha_j \psi(x_j)\).

*Proof.* By induction on \(t\), \(\boldsymbol\theta^{(t)} = \sum_j \beta_j^{(t)} \psi(x_j)\).

::: steps
**Start.** For \(t = 1\) both sides are 0.
Why: both start empty.

**Same weights.** Suppose it holds at step \(t\). Dividing by \(\lambda t\) gives \(\mathbf w^{(t)} = \sum_j \alpha_j^{(t)} \psi(x_j)\).
Why: the two algorithms set \(\mathbf w^{(t)} = \boldsymbol\theta^{(t)}/(\lambda t)\) and \(\boldsymbol\alpha^{(t)} = \boldsymbol\beta^{(t)}/(\lambda t)\).

**Same test.** Both pick the same \(i\), and \(y_i \langle \mathbf w^{(t)}, \psi(x_i) \rangle = y_i \sum_j \alpha_j^{(t)} K(x_j, x_i)\). So both take the same branch.
Why: the inner product passes through the sum, as in the kernel trick.

**Same update.** If neither updates, nothing changes. If both do, \(\boldsymbol\theta^{(t+1)} = \sum_j \beta_j^{(t)} \psi(x_j) + y_i \psi(x_i) = \sum_j \beta_j^{(t+1)} \psi(x_j)\).
Why: \(\boldsymbol\beta^{(t+1)}\) differs from \(\boldsymbol\beta^{(t)}\) only by \(y_i\) in coordinate \(i\).

**Average.** \(\hat{\mathbf w} = \frac1T \sum_t \mathbf w^{(t)} = \sum_j \bar\alpha_j \psi(x_j) = \bar{\mathbf w}\). \(\blacksquare\)
Why: averaging is linear, with \(\bar{\boldsymbol\alpha} = \frac1T \sum_t \boldsymbol\alpha^{(t)}\).
:::

The two runs side by side on A, B, C and D, with the degree-2 kernel on one side and its 36 explicit coordinates on the other. One detail matters: the test \(< 1\) is a knife edge, and floating-point rounding can push the two runs to different sides when a score lands exactly on 1. Exact fractions remove that doubt.

```python
import itertools, random
from fractions import Fraction

# A, B, C, D over winner, claim, verify, password, lunch
X = [(1, 1, 0, 0, 1), (0, 0, 1, 1, 1),
     (1, 0, 1, 0, 1), (0, 1, 0, 1, 1)]
ys = [1, 1, -1, -1]
dot = lambda a, b: sum(i * j for i, j in zip(a, b))
pairs = lambda z: itertools.product(z, repeat=2)
psi = lambda x: [a * b for a, b in pairs((1,) + x)]
K = lambda x, xp: (1 + dot(x, xp)) ** 2
lam, T, m, rng = Fraction(1, 10), 500, len(X), random.Random(0)
theta, beta, ws, alphas = [0] * 36, [0] * m, [], []
for t in range(1, T + 1):
    i = rng.randrange(m)
    x, y = X[i], ys[i]
    ws.append([v / (lam * t) for v in theta])
    alphas.append([v / (lam * t) for v in beta])
    if y * dot(ws[-1], psi(x)) < 1:
        theta = [p + y * q for p, q in zip(theta, psi(x))]
    if y * sum(a * K(xj, x) for a, xj in zip(alphas[-1], X)) < 1:
        beta[i] += y
wbar = [sum(c) / T for c in zip(*ws)]
abar = [sum(c) / T for c in zip(*alphas)]
back = [sum(a * psi(xj)[c] for a, xj in zip(abar, X))
        for c in range(36)]
print(wbar == back)
print([round(float(dot(wbar, psi(x))), 2) for x in X])
```

It prints `True` and `[0.95, 0.64, -1.23, -1.54]`. The explicit average weight vector and the one rebuilt from \(\bar{\boldsymbol\alpha}\) are exactly equal, and its four scores have the right signs: A and B junk, C and D keep.

**Cost.** Let \(c_K\) be the time of one kernel call: \(O(n)\) for the polynomial and Gaussian kernels on \(\mathbb R^n\), \(O(s)\) for lines of \(s\) words stored as sets.

- **A step.** Only coordinates with \(\beta_j \ne 0\) matter, at most \(\min(t, m)\) of them at step \(t\), so the test costs \(O(\min(t, m)\, c_K)\). Updating \(\bar{\boldsymbol\alpha}\) naively costs \(O(m)\). Or settle each coordinate only when it changes: since \(\bar\alpha_j = \frac{1}{\lambda T} \sum_t \beta_j^{(t)}/t\), add its old value times a difference of harmonic numbers (\(H_n = 1 + \frac12 + \dots + \frac1n\)), \(O(1)\) per update plus \(O(m)\) at the end. All \(T\) steps: \(O(T \min(T, m)\, c_K)\).
- **With a cached Gram matrix:** \(O(m^2 c_K)\) time and \(O(m^2)\) space up front, then \(O(m)\) per test. For \(m = 16{,}000\) that’s 256 million entries, about 2 GB at 8 bytes each.
- **Without it:** \(O(m)\) space for \(\boldsymbol\beta\) and \(\bar{\boldsymbol\alpha}\), plus the messages.
- **Prediction:** \(O(r\, c_K)\), where \(r \le m\) counts the nonzero \(\bar\alpha_j\).

The lazy average with numbers: one coordinate, \(T = 6\), \(\lambda = 0.1\), \(\beta_j\) equal to 0 at step 1, 1 at steps 2 to 4, and 2 at steps 5 and 6.

```python
from fractions import Fraction as F

lam, T = F(1, 10), 6
beta = [0, 1, 1, 1, 2, 2]
direct = sum(b / (lam * t) for t, b in enumerate(beta, 1)) / T
H = lambda a, b: sum(F(1, t) for t in range(a, b + 1))
lazy = (1 * H(2, 4) + 2 * H(5, 6)) / (lam * T)
print(direct, lazy)
```

It prints `109/36 109/36`.

Against SGD on explicit features of dimension \(D\) (\(O(D)\) per step and in space), the kernel wins whenever \(D\) is much larger than \(m\). The price it keeps: prediction grows with the number of training messages the hypothesis uses.
:::

::: fold Build it yourself: the whole kernel filter in Python
Subject lines are sets of word numbers: 0 winner, 1 claim, 2 verify, 3 password, 4 lunch, 5 meeting, 6 invoice, 7 report.

```python
import itertools
import math
import random

JUNK = [{0, 1, 4}, {2, 3, 4}, {0, 1, 5}, {2, 3, 7}, {0, 1, 2}]
KEEP = [{0, 2, 4}, {1, 3, 4}, {0, 3, 7}, {1, 2, 6},
        {4, 5, 7}, {0, 4, 5}, {3, 6, 7}]
S = ([(frozenset(x), 1) for x in JUNK]
     + [(frozenset(x), -1) for x in KEEP])
ALL = [frozenset(c) for c in itertools.combinations(range(8), 3)]

def label(x):
    return 1 if {0, 1} <= x or {2, 3} <= x else -1

def poly_kernel(a, b, k): ...
def gaussian_kernel(a, b, sigma): ...
def gram(xs, K): ...
def kernel_sgd_svm(S, K, lam, T, rng): ...
def predict(alpha, S, K, x): ...
def train_mistakes(alpha, S, K): ...

if __name__ == "__main__":
    K1 = lambda a, b: poly_kernel(a, b, 1)
    K2 = lambda a, b: poly_kernel(a, b, 2)
    assert K2(frozenset({0, 1}), frozenset({1, 2})) == 4
    assert math.isclose(gaussian_kernel(S[0][0], S[3][0], 1.0),
                        math.exp(-3))
    G = gram([x for x, _ in S], K2)
    assert all(G[i][j] == G[j][i]
               for i in range(12) for j in range(12))
    a2 = kernel_sgd_svm(S, K2, 0.0137, 2000, random.Random(0))
    a1 = kernel_sgd_svm(S, K1, 0.0137, 2000, random.Random(0))
    assert train_mistakes(a2, S, K2) == 0
    assert train_mistakes(a1, S, K1) >= 1
    assert round(sum(a2), 4) == -0.3
    unseen = [predict(a2, S, K2, x) != label(x) for x in ALL]
    assert sum(unseen) == 3
```

::: pencil
1. Write the six functions. `poly_kernel` is \((1 + |a \cap b|)^k\) and `gaussian_kernel` is \(e^{-|a \triangle b|/(2\sigma)}\), where \(\triangle\) is the symmetric difference. `kernel_sgd_svm` follows KernelSGD-SoftSVM exactly: at each step, compute \(\boldsymbol\alpha\), add \(\boldsymbol\alpha/T\) to \(\bar{\boldsymbol\alpha}\), then draw `i = rng.randrange(m)`, then test and update. It returns \(\bar{\boldsymbol\alpha}\) as a list. `predict` returns \(+1\) when the score is above 0 and \(-1\) otherwise.
2. The odd \(\lambda = 0.0137\) is on purpose. Try 0.1 and see whether your `sum(a2)` still comes out the same.
3. Why must `train_mistakes(a1, S, K1)` be at least 1, whatever the learner does?
4. Train with the Gaussian kernel for \(\sigma \in \{0.25, 1, 4\}\) and count mistakes on `ALL`. Which \(\sigma\) does worst, and why?
5. Without the cached Gram matrix, evaluate kernels only for the nonzero \(\beta_j\). For \(m = 2{,}000\) lines and \(T = m\), which version makes fewer kernel calls?

:::: answer Check your answer
**1.** One way to write them:

```python
import math

def poly_kernel(a, b, k):
    return (1 + len(a & b)) ** k

def gaussian_kernel(a, b, sigma):
    return math.exp(-len(a ^ b) / (2 * sigma))

def gram(xs, K):
    return [[K(a, b) for b in xs] for a in xs]

def kernel_sgd_svm(S, K, lam, T, rng):
    m = len(S)
    G = gram([x for x, _ in S], K)
    beta, abar = [0] * m, [0.0] * m
    for t in range(1, T + 1):
        alpha = [b / (lam * t) for b in beta]
        abar = [a + al / T for a, al in zip(abar, alpha)]
        i = rng.randrange(m)
        y = S[i][1]
        if y * sum(alpha[j] * G[j][i] for j in range(m)) < 1:
            beta[i] += y
    return abar

def predict(alpha, S, K, x):
    score = sum(a * K(xj, x) for a, (xj, _) in zip(alpha, S))
    return 1 if score > 0 else -1

def train_mistakes(alpha, S, K):
    return sum(predict(alpha, S, K, x) != y for x, y in S)
```

**2.** With a round \(\lambda\) some step lands exactly on \(y_i \sum_j \alpha_j K(x_j, x_i) = 1\), and then the order in which floating-point numbers are added decides the branch. Two correct programs can disagree.

**3.** The four lines \{0, 1, 4\}, \{2, 3, 4\}, \{0, 2, 4\} and \{1, 3, 4\} are in `S`. They are A, B, C and D, with equal column sums, so no halfspace on single words gets all four.

**4.** All three fit the training lines, and \(\sigma = 4\) does worst on all 56 (9 wrong, against 3 for each of the others): when every line looks fairly close to every other, the pair that matters counts for little.

**5.** The cached version, as written, computes all \(m^2 = 4{,}000{,}000\) values first. On demand, step \(t\) makes at most \(\min(t, m)\) calls, about 2,000,000 in total at most. So on demand makes fewer calls here; with many more steps than messages, the cache wins.
::::
:::
:::

::: fold The certificates for degrees 3 and 4
On 0/1 vectors a word times itself is itself, so the monomial \(x_1 x_2\) appears in every coordinate whose list uses the indices 1 and 2, padded with zeros or repeats. Counting the \(k\)-lists over \(\{0, 1, 2\}\) that contain both a 1 and a 2 gives \(c_k = 3^k - 2 \cdot 2^k + 1\): all \(3^k\) lists, minus the \(2^k\) that miss 1 and the \(2^k\) that miss 2, plus the all-zero list, which was taken away twice. For \(k = 2\) that’s \(9 - 8 + 1 = 2\).

Spread a weight of \(2/c_k\) over those coordinates, the same for \(x_3 x_4\), and put \(-1\) on the all-zero list. The score is still \(2x_1x_2 + 2x_3x_4 - 1\), and the squared length is \(1 + 2 c_k (2/c_k)^2 = 1 + 8/c_k\). Meanwhile \(\rho^2 = (1 + 3)^k\) grows.

With margin 1 everywhere, each of these is a certificate, and the labels it asks for at \(\varepsilon = 0.2\) are \(8 (\rho B)^2 / \varepsilon^2\):

```python
import math

for k in (2, 3, 4):
    c = 3 ** k - 2 * 2 ** k + 1
    B = math.sqrt(1 + 8 / c)
    rho = (1 + 3) ** (k / 2)
    labels = math.ceil(8 * (rho * B) ** 2 / 0.2 ** 2)
    print(k, c, round(B, 3), round(rho * B, 3), labels)
```

It prints `2 2 2.236 8.944 16000`, `3 12 1.291 10.328 21334` and `4 50 1.077 17.233 59392`. Higher degrees have shorter certificates and a longer radius, and the product \(\rho B\) grows. **A richer kernel is not a free upgrade.** And the vocabulary appears nowhere: 16,000 labels certify degree 2 for 1,000 words, 50,000 words or a million.
:::

::: fold Where the lab’s Gaussian certificates come from
The Gaussian kernel is built on distances, and your rule is built on pairs. On three-word lines the two meet. Two lines that share \(c\) words differ in \(6 - 2c\) words, so with \(q = e^{-1/\sigma}\) and \(t = e^{1/\sigma} - 1\):

\[ K(x, x') = e^{-\frac{6 - 2c}{2\sigma}} = q^3 (1 + t)^c = q^3 \sum_{T} t^{|T|} \]
Tip: The kernel depends only on the number of shared words, and \((1 + t)^c\) multiplies out to one term for every set \(T\) of words the two lines share, the empty set included.

So one feature map has a coordinate \(\sqrt{q^3 t^{|T|}}\) for every set \(T\) of words, switched on when the line holds all of \(T\). Your rule needs three of those coordinates: the empty set and the two junk pairs. To score \(-1, +2, +2\) through them, its weights are \(-1/\sqrt{q^3}\) and twice \(2/\sqrt{q^3 t^2}\), so

\[ B^2 = q^{-3} \Big( 1 + \frac{8}{t^2} \Big), \qquad \rho^2 = K(x, x) = 1. \]
Tip: The squared length of your rule in this kernel’s space: a narrow Gaussian makes \(q^{-3}\) huge, a wide one makes \(t\) tiny.

```python
import math

for sigma in (0.5, 1.5, 4, 32):
    q, t = math.exp(-1 / sigma), math.expm1(1 / sigma)
    B2 = q ** -3 * (1 + 8 / t ** 2)
    labels = math.ceil(8 * B2 / 0.2 ** 2)
    print(sigma, round(math.sqrt(B2), 2), labels)
```

It prints `0.5 21.97 96499`, `1.5 8.56 14641`, `4 14.56 42412` and `32 93.38 1744146`. The last number on each row is the labels needed at \(\varepsilon = 0.2\). At \(\sigma = 1.5\) the Gaussian is **cheaper** than degree 2’s 16,000. Too narrow or too wide and the same kernel is ruinous. These are prices for your rule; a shorter separator might lower any of them.
:::

### Questions you might still have

::: questions
**Does the kernel trick make the feature space smaller?** No. It’s exactly as large as before, possibly infinite. What shrinks is what you store and compute: \(m\) coefficients, \(m\) messages and kernel values. The bill moves to \(m\): the Gram matrix has \(m^2\) entries and a prediction may touch all \(m\) messages.

**Isn’t any similarity function a kernel?** Only the positive semidefinite ones. Feed soft-SVM something like max and the “squared length” \(\boldsymbol\alpha^\top G \boldsymbol\alpha\) can go negative. Then you’re no longer solving the problem you meant, and the guarantees are gone.

**A Gaussian with a tiny σ can separate anything. Isn’t it the safe default?** With a tiny enough \(\sigma\) the Gram matrix of different messages is nearly the identity, and any labelling is separable. That’s lesson 1’s memorizer in a new coat. The first concept-check question has you count what it costs.

**Didn’t boosting already handle a huge set of features?** [Lesson 10a](../../10a-adaboost/3-page/3-page.html) did it with a weak learner that hands over one good coordinate at a time. A kernel does it by never needing coordinates at all.

**So the solution uses only a few training messages?** The theorem says it’s a mix of the training messages, possibly all \(m\). Which coefficients are zero depends on the loss. For hard-SVM, lesson 15b’s support vectors are the ones that remain.
:::

### Concept check

Write your answers down first, reasons included.

**1.** Take the Gaussian kernel on all three-word subject lines of a 1,000-word vocabulary, and let \(\sigma \to 0\). What does the Gram matrix of \(N\) different lines tend to? Show that in the limit any labelling of them is separable, and find the shortest separator with \(y \langle \mathbf w, \psi(x) \rangle \ge 1\). If the \(N\) lines are the whole domain, how many labels does the margin bound ask for at \(\varepsilon = 0.2\)? Which learner from lesson 1 have you rebuilt?

::: fold Answer to question 1
\(K(x, x')\) tends to 1 when \(x = x'\) and to 0 otherwise, so \(G\) tends to the identity. With \(\boldsymbol\alpha = \mathbf y\) (the labels) we get \(G\boldsymbol\alpha = \mathbf y\), so every label times score is 1: separable, whatever the labels. By the representer theorem (hard-SVM is covered) a shortest separator is \(\sum_i \alpha_i \psi(x_i)\), with squared length \(\sum_i \alpha_i^2\) under the constraints \(y_i \alpha_i \ge 1\). The smallest is at \(\boldsymbol\alpha = \mathbf y\): \(B^2 = N\), \(B = \sqrt N\), and \(\rho = 1\). The bound asks for \(m \ge 8N/0.04 = 200N\) labels. With \(N = 166{,}167{,}000\) possible lines, that’s 33,233,400,000, two hundred times the number of lines. It’s the memorizer: lookup, no generalization.
:::

**2.** In the representer proof, which step uses “\(R\) is nondecreasing”, and which uses “the data term sees \(\mathbf w\) only through the training scores”? Then give an example in \(\mathbb R^2\), with one training vector \(\psi(x_1) = (1, 0)\), where \(R\) is not nondecreasing and no optimal solution lies in the span.

::: fold Answer to question 2
The second step turns \(\|\mathbf w\| \le \|\mathbf w^\star\|\) into \(R(\|\mathbf w\|) \le R(\|\mathbf w^\star\|)\): that needs \(R\) nondecreasing. The third step says \(f\) gets the same numbers: that needs \(f\) to see only the scores. Example: \(R(a) = (a - 1)^2\) and \(f(a_1) = a_1^2\). The objective \(\langle \mathbf w, (1, 0) \rangle^2 + (\|\mathbf w\| - 1)^2\) is 0 exactly at \(\mathbf w = (0, \pm 1)\), perpendicular to the training vector. Every vector in the span, \((a, 0)\), costs \(a^2 + (|a| - 1)^2 \ge 1/2\).
:::

**3.** A colleague proposes \(K(\mathbf x, \mathbf x') = \|\mathbf x - \mathbf x'\|^2\) as a kernel, “a similarity in reverse”. Compute its Gram matrix on \((0, 0)\) and \((1, 0)\), find an \(\boldsymbol\alpha\) with \(\boldsymbol\alpha^\top G \boldsymbol\alpha < 0\), and say what that means.

::: fold Answer to question 3
\(G\) has rows \((0, 1)\) and \((1, 0)\). With \(\boldsymbol\alpha = (1, -1)\) the double sum is \(0 - 1 - 1 + 0 = -2\). Not positive semidefinite, so no embedding into any Hilbert space has this as its inner product. You can also see it directly: \(K(\mathbf x_1, \mathbf x_1) = 0\) would force \(\psi(\mathbf x_1) = 0\), and then \(K(\mathbf x_1, \mathbf x_2)\) would be 0, not 1. The right way to turn distance into similarity is the Gaussian kernel.
:::

### Three problems

**1. The Perceptron goes up.** The team wants lesson 9a’s Perceptron to hunt pairs and triples, and it may only call a function `K(a, b)` on two messages. Which numbers does it keep, what happens on a mistake, and how does it label new mail?

::: fold A hint for problem 1
Write the weight vector after \(t\) updates as a sum of the things that were added to it.
:::

::: fold A solution for problem 1
Every update adds \(y_i \psi(x_i)\), so \(\mathbf w = \sum_j \alpha_j \psi(x_j)\) with whole numbers \(\alpha_j\): store those \(m\) numbers, all 0 at the start. The test for message \(i\) is \(y_i \sum_j \alpha_j K(x_j, x_i) \le 0\), and on a mistake \(\alpha_i\) grows by \(y_i\). A test costs at most \(m\) kernel calls, the update itself \(O(1)\). Predict with the sign of \(\sum_j \alpha_j K(x_j, x)\). By induction on the number of updates it does exactly what the Perceptron does on the image sequence, so lesson 9a’s mistake bound holds in feature space, with \(R^2 = \max_i K(x_i, x_i)\).
:::

**2. Counting links.** A message can carry from 1 to \(N\) links. A colleague scores how alike two messages are by the *smaller* of their two link counts, \(\min\{x, x'\}\). Is that a kernel? Settle it by finding a list of numbers for each count whose inner products give exactly these values. (Compare with max, which you saw fail.)

::: fold A hint for problem 2
How many whole numbers \(j \ge 1\) satisfy both \(j \le x\) and \(j \le x'\)?
:::

::: fold A solution for problem 2
Let \(\psi(x) \in \mathbb R^N\) have coordinate \(j\) equal to 1 when \(j \le x\) and 0 otherwise. Then \(\langle \psi(x), \psi(x') \rangle\) counts the \(j\) that satisfy both, which is \(\min\{x, x'\}\). The maximum would count the \(j\) that satisfy *either*, a union, and a union isn’t an inner product.
:::

**3. Which pile is closer?** Here’s a learner with no training loop at all. In feature space, take the average of the junk messages, \(\mathbf c_+\), and the average of the keep messages, \(\mathbf c_-\) (you have at least one of each). Call a new message junk when it lands strictly closer to \(\mathbf c_+\). Show that this is a halfspace, find its weight vector and bias term, and compute its verdict using only the kernel.

::: fold A hint for problem 3
Expand both squared distances. One term appears on both sides.
:::

::: fold A solution for problem 3
\(\|\psi(x) - \mathbf c_+\|^2 < \|\psi(x) - \mathbf c_-\|^2\) expands, after \(\|\psi(x)\|^2\) cancels, to \(2 \langle \psi(x), \mathbf c_+ - \mathbf c_- \rangle + \|\mathbf c_-\|^2 - \|\mathbf c_+\|^2 > 0\). Halve it: \(\langle \mathbf w, \psi(x) \rangle + b > 0\). A tie gives 0, and \(\operatorname{sign}(0) = -1\) matches the rule. With the kernel, \(\langle \mathbf w, \psi(x) \rangle = \frac{1}{m_+} \sum_{y_i = +1} K(x_i, x) - \frac{1}{m_-} \sum_{y_i = -1} K(x_i, x)\), and \(\|\mathbf c_+\|^2 = \frac{1}{m_+^2} \sum_{y_i = y_j = +1} K(x_i, x_j)\), the same for \(\mathbf c_-\). So \(b\) costs \(O(m^2)\) kernel calls once, and each prediction \(O(m)\).
:::
