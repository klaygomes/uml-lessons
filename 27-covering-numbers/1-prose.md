# Covering Numbers

## Can a handful stand in?

The review board liked your Rademacher certificate so much that it now wants one on every filter that ships.

This week’s filter gives each message a **score** built from two real-valued features, \(\psi_1\) and \(\psi_2\):

\[ s(x) = w_1 \psi_1(x) + w_2 \psi_2(x). \]
Tip: A message’s score is one weight times its first feature plus another weight times its second.

Any two weights are allowed, as long as every score stays between \(-1\) and \(1\). Junk should score high and keep low. Your users have labelled \(m\) messages, and the board asks the question you know from lesson 26: how well can this class follow coin flips on those messages?

Two weights sounds tiny, but that’s **infinitely many settings**. Lesson 26’s finite-list tool, Massart’s lemma, charges by the log of the list’s length. Infinite list, infinite price.

But watch what a setting really does. Turn a weight by a hair, and every score moves by a hair. So most settings are near copies of each other.

**Can a handful of them stand in for all the rest? And how big a handful?**

## Cover a line first

Start with one message. A setting gives it one score, somewhere between \(-1\) and \(1\). You want to pick a few stand-in scores so that *every* possible score is within a distance \(r\) of one of them. Each stand-in looks after a stretch of length \(2r\), like a shop with a delivery range.

::: pencil
How few stand-ins cover the line from \(-1\) to \(1\) when \(r = 0.5\)? When \(r = 0.25\)? When \(r = 0.1\)?

:::: answer Check your answer
The line has length 2, and each stand-in takes care of at most \(2r\). So you need **2**, **4** and **10**. For \(r = 0.5\), put them at \(-0.5\) and \(0.5\). Halve the reach and you need twice as many.
::::
:::

## Now cover a square

Two messages make it more interesting. A setting now gives a pair of scores, which is one point in a square. A stand-in looks after a whole circle of radius \(r\) around it. Cover the square.

[[lab]]

You just did the whole idea by hand: a map of infinitely many places, covered by a few circles. Big circles are cheap and sloppy. Small ones are exact and expensive.

## Give it a name

With \(m\) messages, a setting gives \(m\) scores: a list, which we call its **score vector**, a point of \(\mathbb R^m\). Two settings that give the same list are one point. The set of all the points the class can produce is the **score set** \(A\). It’s all your messages can see of the class.

“Within \(r\)” needs a distance: [lesson 19](../../19-nearest-neighbor/3-page/3-page.html)’s ruler, Pythagoras in \(m\) dimensions, written \(\|a - a'\|\).


**Definition (cover and covering number).** Let \(A \subset \mathbb R^m\) and \(r > 0\). A set \(A' \subset \mathbb R^m\) is an **\(r\)-cover** of \(A\) if for every \(a \in A\) there is an \(a' \in A'\) with \(\|a - a'\| \le r\). The **covering number** \(N(r, A)\) is the number of elements of the smallest \(r\)-cover, and \(+\infty\) if no finite one exists.

The members of \(A'\) are the stand-ins; from now on we call them **representatives**. Try it on a class of just six rules and two messages. Its six score vectors come in three clumps.

[[diagram:cover]]

Three representatives do it at \(r = 0.5\). Could two? Take one vector from each clump: \((0.9, 0.8)\), \((-0.9, -0.9)\) and \((-0.2, 0.1)\). Any two of them are more than 1 apart, so no circle of radius 0.5 holds two of them. So \(N(0.5, A) = 3\).


::: fold The distance and the covering number, read slowly
::: formula
\[ \part{dist}{\|a - a'\|} = \part{root}{\sqrt{\part{sum}{\sum_{i=1}^{m}} \part{square}{(\part{gap}{a_i - a'_i})^2}}} \]

```python
import math

a, b = (0.9, 0.8), (0.8, 0.85)
total = <<sum|sum(<<square|(<<gap|x - y>>) ** 2>> for x, y in zip(a, b))>>
<<dist|distance>> = <<root|math.sqrt(total)>>
print(round(distance, 3))
```

```text
0.112
```

- gap: How much the two vectors disagree on message \(i\).
  Here: \(0.1\) on the first message, \(-0.05\) on the second.
- square: Every disagreement counts as positive.
  Here: \(0.01\) and \(0.0025\).
- sum: Add them over all \(m\) messages.
  Here: \(0.0125\).
- root: Take the square root, to get back to score units.
  Here: \(0.112\).
- dist: The **Euclidean norm** of the difference, its straight-line length.
  Here: the two lists are \(0.112\) apart.
- all: **The distance between two score vectors is the length of a ruler laid between them.**
  Here: `0.112`.
:::

::: formula
\[ \part{n}{N(r, A)} = \part{min}{\min}\left\{ \part{size}{|A'|} : \part{cover}{A' \text{ is an } r\text{-cover of } A} \right\} \]

- cover: The condition: every score vector is within \(r\) of some representative.
  Here: the three clump middles pass at \(r = 0.5\).
- size: \(|A'|\) counts the representatives. The braces collect the size of every cover, and the colon reads “such that”.
  Here: sizes 3, 4, 5 and more work.
- min: Keep the smallest.
  Here: 3.
- n: The covering number at radius \(r\).
  Here: \(N(0.5, A) = 3\).
- all: **The covering number is the fewest representatives that put every score vector within \(r\) of one.**
  Here: \(N(0.5, A) = 3\).
:::
:::

Two facts come free. A smaller radius never needs fewer representatives. And if every score vector is within \(c\) of one point, that point alone is a cover at radius \(c\): \(N(c, A) = 1\). Keep that second one in your pocket.

And your circles in the lab showed that \(N\) is *at most* your count.

## A flat set fits in a grid

Back to two weights and all \(m\) messages, say ten thousand. Do we have to cover a space with ten thousand directions?

No. A score vector is \(w_1\) times the list of \(\psi_1\)-values plus \(w_2\) times the list of \(\psi_2\)-values. Only two knobs. So all the score vectors lie on one flat sheet inside \(\mathbb R^m\), like a sheet of paper floating in a room. Such a flat piece through the origin is a **subspace**, and the number of directions in it is its **dimension** \(d\). Here \(d\) is 2 (or less, if the two features happen to say the same thing).

On the sheet, distances are ordinary distances on paper. Every score is between \(-1\) and \(1\), so every score vector has length at most \(c = \sqrt m\). The whole score set fits in a disc of radius \(c\).

A disc you know how to cover: lay a grid over it.

[[diagram:grid]]

**Proposition (covering a flat set).** Let \(A \subset \mathbb R^m\) lie in a subspace of dimension \(d\), with \(\|a\| \le c\) for every \(a \in A\). Then for every \(r > 0\), \(N(r, A) \le \lceil c \sqrt d / r \rceil^{d}\), and, when \(r \le c\sqrt d\), this is at most \((2 c \sqrt d / r)^{d}\).

::: formula
\[ \part{n}{N(r, A)} \le \part{tight}{\left\lceil \frac{\part{size}{c \sqrt d}}{r} \right\rceil^{d}} \le \part{round}{\left( \frac{2 c \sqrt d}{r} \right)^{d}} \]

```python
import math

c, d, r = math.sqrt(2), 2, 0.6
size = <<size|c * math.sqrt(d)>>
grid = <<tight|math.ceil(size / r) ** d>>
rounder = <<round|(2 * size / r) ** d>>
print(<<n|grid>>, round(rounder))
```

```text
16 44
```

- size: The size of the set, \(c\), times \(\sqrt d\), because the rounding errors of \(d\) coordinates add up.
  Here: \(\sqrt 2 \cdot \sqrt 2 = 2\).
- tight: Grid points per axis, rounded up to a whole number (that is what \(\lceil\cdot\rceil\) does), to the power \(d\): one choice per axis.
  Here: \(\lceil 2 / 0.6 \rceil = 4\), so \(4^2 = 16\), the grid in the figure.
- round: A looser bound without the rounding up, easier to carry around.
  Here: \((4 / 0.6)^2 \approx 44\).
- n: The covering number: the smallest cover can only be smaller than the one we built.
  Here: at most 16.
- all: **A flat set of dimension \(d\) needs at most about \((c/r)^d\) representatives, up to a factor that depends only on \(d\).**
  Here: `16 44`.
:::

Look for \(m\) in that bound. It’s only there through \(c\). Measure the radius in units of \(c\), as in “\(r = c/8\)”, and ten messages or ten million need the same grid.

::: fold The proof: round each coordinate
Each coordinate of a score vector is at most its length, so it lies in \([-c, c]\). Cut that range into \(n\) equal cells and round to the middle of a cell: the error is at most half a cell, \(c/n\).

*Proof.* Let \(v_1, \dots, v_d\) be an **orthonormal basis** of the subspace (length 1, at right angles to each other), and write each \(a \in A\) as \(a = \sum_{i=1}^d \alpha_i v_i\). Because the \(v_i\) are orthonormal, \(\|a\|^2 = \sum_i \alpha_i^2\), so each \(|\alpha_i| \le \|a\| \le c\).

Let \(n = \lceil c\sqrt d / r \rceil\) and let \(G\) be the \(n\) midpoints of the cells of width \(2c/n\) in \([-c, c]\). Let \(A'\) be all vectors \(\sum_i \alpha'_i v_i\) with every \(\alpha'_i \in G\). It has \(n^d\) elements. Given \(a \in A\), pick for each \(i\) the midpoint \(\alpha'_i\) of the cell holding \(\alpha_i\), so \(|\alpha_i - \alpha'_i| \le c/n\). Then, with \(a' = \sum_i \alpha'_i v_i\),

\[ \|a - a'\|^2 = \sum_{i=1}^d (\alpha_i - \alpha'_i)^2 \le d \, \frac{c^2}{n^2} \le r^2. \]
Tip: The squared distance is the sum of the squared rounding errors, d of them, each at most (c/n)², and n was chosen large enough for the total to fit inside r².

So \(A'\) is an \(r\)-cover with \(n^d\) elements. For the second bound, when \(t = c\sqrt d / r \ge 1\) we have \(\lceil t \rceil < t + 1 \le 2t\). \(\blacksquare\)

The condition \(r \le c\sqrt d\) matters: for a huge radius the rounder formula drops below 1, and no nonempty set is covered by less than one representative.

A program that checks it on random points of the disc:

```python
import math, random

def grid_cover(c, d, r):
    n = math.ceil(c * math.sqrt(d) / r)
    width = 2 * c / n
    axis = [-c + width / 2 + j * width for j in range(n)]
    pts = [()]
    for _ in range(d):
        pts = [p + (t,) for p in pts for t in axis]
    return pts

c, d, r = math.sqrt(2), 2, 0.6
B = grid_cover(c, d, r)
rng = random.Random(0)
box = [(rng.uniform(-c, c), rng.uniform(-c, c))
       for _ in range(9000)]
A = [a for a in box if math.hypot(*a) <= c]
worst = max(min(math.dist(a, b) for b in B) for a in A)
print(len(B), round(worst, 3))
```

It prints `16 0.498`: the farthest of about 7,000 random points is 0.498 from its grid point, inside \(r = 0.6\).
:::

Covers also survive moving and resizing. Double every score of the six clump vectors, and the same three circles, doubled to radius 1, still cover. Slide every score by the same amount, and the circles slide along. And if you turn scores into losses with a function that never stretches a gap more than \(\rho\) times ([lesson 12a](../../12a-convexity/3-page/3-page.html)’s \(\rho\)-Lipschitz), the same circles cover the losses at radius \(\rho r\).

::: fold The two lemmas behind that, with proofs
**Lemma (shift and stretch).** For any \(A \subset \mathbb R^m\), any \(s > 0\) and any \(a_0 \in \mathbb R^m\),

\[ N\big(s r, \{ s a + a_0 : a \in A \}\big) \le N(r, A) \quad \text{for every } r > 0. \]
Tip: Stretch every score vector by s and shift it, and no more representatives are needed, at s times the radius.

*Proof.* Let \(A'\) be a smallest \(r\)-cover of \(A\) and \(B' = \{ s a' + a_0 : a' \in A' \}\), which has at most \(|A'|\) elements. A member of the new set is \(s a + a_0\); pick \(a' \in A'\) with \(\|a - a'\| \le r\). Then \(\|(s a + a_0) - (s a' + a_0)\| = s\|a - a'\| \le s r\). \(\blacksquare\)

So shifting never changes a covering number (apply it with \(a_0\), then with \(-a_0\)), and, writing \(sA = \{sa : a \in A\}\), \(N(r, sA) \le N(r/s, A)\).

A function \(\varphi\) on numbers is **\(\rho\)-Lipschitz** ([lesson 12a](../../12a-convexity/3-page/3-page.html)) when \(|\varphi(t) - \varphi(t')| \le \rho\, |t - t'|\) for all \(t, t'\). Give each message its own such function \(\varphi_i\), write \(\varphi(a) = (\varphi_1(a_1), \dots, \varphi_m(a_m))\), and \(\varphi \circ A\) for the set of all \(\varphi(a)\).

**Lemma (Lipschitz losses keep covers).** If every \(\varphi_i\) is \(\rho\)-Lipschitz, then

\[ N(\rho r, \varphi \circ A) \le N(r, A) \quad \text{for every } r > 0. \]
Tip: After a loss that stretches by at most ρ, the same number of representatives covers the loss vectors at ρ times the radius.

*Proof.* Let \(A'\) be a smallest \(r\)-cover of \(A\) and \(B' = \varphi \circ A'\). For \(a \in A\) pick \(a' \in A'\) with \(\|a - a'\| \le r\). Then

\[ \|\varphi(a) - \varphi(a')\|^2 = \sum_{i=1}^m \big(\varphi_i(a_i) - \varphi_i(a'_i)\big)^2 \le \rho^2 \sum_{i=1}^m (a_i - a'_i)^2 \le (\rho r)^2. \]
Tip: Each entry moves at most ρ times as far as before, so the whole distance does too.

So \(B'\) is a \(\rho r\)-cover of \(\varphi \circ A\) with at most \(|A'|\) elements. \(\blacksquare\)

Both on the six clump vectors. The loss is lesson 15b’s ramp, which is 1-Lipschitz, with labels junk (\(+1\)) for message 1 and keep (\(-1\)) for message 2.

```python
import math

A = [(0.9, 0.8), (0.7, 0.9), (-0.8, -0.6),
     (-0.9, -0.9), (0.1, -0.2), (-0.2, 0.1)]
B = [(0.8, 0.85), (-0.85, -0.75), (0.0, 0.0)]
def worst(A, B):
    return max(min(math.dist(a, b) for b in B) for a in A)

s, a0 = 0.5, (0.3, -0.1)
move = lambda v: tuple(s * x + o for x, o in zip(v, a0))
ramp = lambda t: min(1.0, max(0.0, 1 - t))
loss = lambda v: (ramp(v[0]), ramp(-v[1]))
for f in (lambda v: v, move, loss):
    print(round(worst([f(a) for a in A], [f(b) for b in B]), 3))
```

It prints `0.224`, `0.112` and `0.224`: the worst distance halves with the stretch, and the losses are no farther apart than the scores.
:::

## One cover, one bound

Time to cash in. Lesson 26’s Rademacher complexity of a score set is the average, over all coin flips \(\sigma\), of the best signed sum, per message:

::: formula
\[ \part{r}{R(A)} = \part{per}{\frac1m}\, \part{avg}{\mathbb E_{\sigma}}\left[ \part{sup}{\sup_{a \in A}} \part{sum}{\sum_{i=1}^m \sigma_i a_i} \right] \]

- sum: The signed sum, also written \(\langle \sigma, a \rangle\): large when the scores are high where the coin says \(+1\).
  Here: one number per vector and flip.
- sup: The best over the whole set (for an infinite set, the supremum).
  Here: 1.7, 1.8, 0.3 and 0.3 for the four flips.
- avg: \(\mathbb E_\sigma\) averages over the flips.
  Here: \(1.025\).
- per: Per message.
  Here: divide by 2.
- r: How well the class can follow coin flips.
  Here: 0.513.
- all: **Take the best follower of each flip, average, and divide by the number of messages.**
  Here: 0.513.
:::

For a finite set, Massart’s lemma bounds it. Lesson 26 measured each vector from the set’s average. We want to measure from zero, which the same proof allows: if \(A\) has \(N\) vectors,

\[ R(A) \le \max_{a \in A} \|a\| \; \frac{\sqrt{2 \log N}}{m}. \]
Tip: A finite set follows coins no better than its longest vector times the square root of twice the log of its size, per message.

::: fold Why that form of Massart’s lemma is right
*Proof.* Write \(L = \max_a \|a\|\). If \(N = 1\) or \(L = 0\), there is a single vector, its signed sum averages to 0, and both sides hold. Otherwise, for any \(\lambda > 0\),

\[ m R(A) \le \frac{1}{\lambda} \log \sum_{a \in A} \mathbb E\, e^{\lambda \langle \sigma, a \rangle} = \frac{1}{\lambda} \log \sum_{a \in A} \prod_{i=1}^m \frac{e^{\lambda a_i} + e^{-\lambda a_i}}{2}. \]
Tip: The maximum is at most the sum of exponentials, the average may move inside the log, and independent coins turn one average into a product.

The maximum of \(\lambda\langle\sigma, a\rangle\) is at most \(\log \sum_a e^{\lambda \langle \sigma, a\rangle}\), and Jensen’s inequality moves the average inside the logarithm, which can only raise it. Now \((e^t + e^{-t})/2 \le e^{t^2/2}\), so each product is at most \(e^{\lambda^2 \|a\|^2 / 2} \le e^{\lambda^2 L^2/2}\), and

\[ m R(A) \le \frac{\log N}{\lambda} + \frac{\lambda L^2}{2}. \]
Tip: One term shrinks as λ grows and the other grows with it.

Choose \(\lambda = \sqrt{2 \log N} / L\). Both terms become \(L\sqrt{\log N / 2}\), so \(mR(A) \le L\sqrt{2\log N}\). \(\blacksquare\)

On the six clump vectors the longest is \((-0.9, -0.9)\), of length 1.27, and the bound is 1.205, safely above the true 0.513.

```python
import math

A = [(0.9, 0.8), (0.7, 0.9), (-0.8, -0.6),
     (-0.9, -0.9), (0.1, -0.2), (-0.2, 0.1)]
longest = max(math.hypot(*a) for a in A)
print(round(longest * math.sqrt(2 * math.log(len(A))) / 2, 3))
```

It prints `1.205`.
:::

Now the infinite set. Take a cover. Whatever the flip, the best score vector \(a\) has a representative \(a'\) within \(r\), and its signed sum splits in two:

\[ \langle \sigma, a \rangle = \langle \sigma, a' \rangle + \langle \sigma, a - a' \rangle. \]
Tip: The best vector’s signed sum is its representative’s signed sum plus the signed sum of the small leftover.

Massart handles the first piece. The second comes from a leftover of length at most \(r\). A sign vector has length \(\sqrt m\), and by Cauchy–Schwarz a signed sum is at most the product of the two lengths: at most \(\sqrt m\, r\). Divide by \(m\), and you have a bound.

**Proposition (one-cover bound).** Let every \(a \in A\) have \(\|a\| \le c\). Then for every \(r > 0\),

::: formula
\[ \part{fit}{R(A)} \le \part{rounding}{\frac{r}{\sqrt m}} + \part{choose}{\part{long}{(c + r)} \, \frac{\part{log}{\sqrt{2 \log N(r, A)}}}{m}} \]

```python
import math

m = 10_000
c = math.sqrt(m)
r, N = c / 8, 144
rounding = <<rounding|r / math.sqrt(m)>>
long = <<long|c + r>>
choose = <<choose|long * <<log|math.sqrt(2 * math.log(N))>> / m>>
print(round(rounding, 4), round(choose, 4),
      <<fit|round(rounding + choose, 4)>>)
```

```text
0.125 0.0355 0.1605
```

- rounding: The price of swapping a vector for its representative.
  Here: \(12.5 / 100 = 0.125\).
- long: The longest a representative can be: within \(r\) of a vector no longer than \(c\).
  Here: \(100 + 12.5\).
- log: Massart’s price for choosing among \(N(r, A)\) of them.
  Here: \(\sqrt{2 \log 144} \approx 3.15\).
- choose: Length times price, per message.
  Here: 0.0355.
- fit: How well the whole infinite set can follow coins.
  Here: at most 0.1605.
- all: **The class follows coins no better than its representatives do, plus a rounding error that shrinks with the radius.**
  Here: `0.125 0.0355 0.1605`.
:::

::: fold The proof in full
*Proof.* Take a smallest \(r\)-cover and drop any representative farther than \(r\) from every \(a \in A\). It is still a cover, with at most \(N(r, A)\) elements, each of length at most \(c + r\) by the triangle inequality. Call it \(A'\), and for each \(a \in A\) let \(\pi(a) \in A'\) be within \(r\) of it. For a fixed \(\sigma\) and every \(a\),

\[ \langle \sigma, a \rangle = \langle \sigma, \pi(a) \rangle + \langle \sigma, a - \pi(a) \rangle \le \max_{a' \in A'} \langle \sigma, a' \rangle + \sqrt m \, r. \]
Tip: The representative’s part is at most the best representative’s, and the leftover is at most the two lengths multiplied.

The right side doesn’t depend on \(a\), so it bounds the supremum too. Average over \(\sigma\), divide by \(m\), and apply Massart’s lemma to \(A'\). (If \(N(r, A)\) is infinite there is nothing to prove.) \(\blacksquare\)
:::

Try it with \(m = 10{,}000\) labels and the grid’s count in place of \(N(r, A)\), which is allowed because a bigger count only makes the bound bigger.

| radius | reps | round | choose | total |
|---|---|---|---|---|
| \(c/2\) | 9 | 0.500 | 0.031 | 0.531 |
| \(c/8\) | 144 | 0.125 | 0.036 | 0.161 |
| \(c/64\) | 8,281 | 0.016 | 0.043 | 0.059 |
| \(c/1024\) | 2,099,601 | 0.001 | 0.054 | 0.055 |

Coarse circles are sloppy: the rounding dominates. Fine circles are exact, but the price of choosing keeps creeping up.

::: fold How loose is it? A world you can compute exactly
Take \(m = 10\) messages, a feature that is “on” for the first five and another for the last five, and as score set the whole disc of radius \(c = \sqrt{10}\) on that sheet. It holds every score vector of such a filter, so a bound for the disc is a bound for the filter. Its two perpendicular unit directions are \(v_1 = (1,1,1,1,1,0,0,0,0,0)/\sqrt 5\) and its mirror \(v_2\). For \(a\) on the sheet, \(\langle\sigma, a\rangle = \langle u, a\rangle\), where \(u = \langle\sigma, v_1\rangle v_1 + \langle\sigma, v_2\rangle v_2\) is \(\sigma\)’s shadow on the sheet. So the best signed sum is \(c\,\|u\|\), reached by the vector of length \(c\) along \(u\).

```python
import itertools, math

m, d = 10, 2
c = math.sqrt(m)
def shadow(s):
    return math.hypot(sum(s[:5]), sum(s[5:])) / math.sqrt(5)

flips = itertools.product([-1, 1], repeat=m)
R = c * sum(shadow(s) for s in flips) / 2 ** m / m
N = lambda r: math.ceil(c * math.sqrt(d) / r) ** d
one = lambda r: (r / math.sqrt(m)
                 + (c + r) * math.sqrt(2 * math.log(N(r))) / m)
best = min((one(i / 100), i / 100) for i in range(1, 400))
print(round(R, 3), round(best[0], 3), best[1])
```

It prints `0.404 1.233 0.32`: the true value is 0.404, and the best one-cover bound with grid counts, at radius 0.32, is 1.233. Loose, but proved, and nobody had to visit every setting.
:::

## The first filter gets signed

Lesson 26’s theorem, with a loss between 0 and 1, says that with probability at least \(1 - \delta\) over the labels, *every* setting has true risk at most its training risk plus

\[ 2\,\mathbb E_{S'}\big[R(\text{losses on } S')\big] + \sqrt{\frac{2\log(2/\delta)}{m}}. \]
Tip: Twice how well the losses follow coins, averaged over fresh batches S′ of m messages, plus a confidence term for having only one batch.

The loss is lesson 15b’s ramp (0 when safely right, 1 when wrong, a straight slope between). It never stretches a gap, so lesson 26’s contraction lemma lets the scores stand in for the losses. And \(c = \sqrt m\) on *any* \(m\) messages, so a bound that holds for every batch holds for the average. So the number added to the training risk, the **gap**, is at most this, with a cover at radius \(c/2^k\) of size \(N_k\):

::: formula
\[ \begin{aligned} \part{gap}{\text{gap}} \le{} & \part{two}{2} \Big( \part{round}{2^{-k}} + \part{list}{(1 + 2^{-k}) \sqrt{\tfrac{2 \log N_k}{m}}} \Big) \\ & + \part{conf}{\sqrt{\tfrac{2 \log(2/\delta)}{m}}} \end{aligned} \]

```python
import math

m, delta, k = 12_000, 0.05, 6
N = math.ceil(2 ** k * math.sqrt(2)) ** 2
rounding = <<round|2 ** -k>>
price = <<list|(1 + 2 ** -k) * math.sqrt(2 * math.log(N) / m)>>
conf = <<conf|math.sqrt(2 * math.log(2 / delta) / m)>>
print(<<gap|round(<<two|2 *>> (rounding + price) + conf, 4)>>)
```

```text
0.1348
```

- round: The rounding term \(r/\sqrt m\) of the one-cover bound, with \(r = c/2^k\).
  Here: \(1/64 \approx 0.0156\).
- list: Massart’s price for the list.
  Here: \(N_6 = 8{,}281\), so 0.0394.
- two: One helping for your messages, one for the fresh ones.
  Here: \(2 \cdot 0.0550\).
- conf: The price of having one batch of labels.
  Here: 0.0248.
- gap: What the certificate adds to the training risk.
  Here: 0.1348.
- all: **Except on an unlucky draw of labels, true risk minus training risk is at most twice the one-cover bound plus a confidence term.**
  Here: `0.1348`.
:::

The board signs a gap of 0.25 at \(\delta = 0.05\). You have 0.135 with 12,000 labels. **One cover, one radius, done.** Go and get a coffee.

## Then the curve arrives

The team comes back with a bolder filter: the score is **any curve** over lesson 19’s payment score, a number from 0 to 1. The curve stays between \(-1\) and \(1\) and can’t jump: a tenth more payment talk moves the score by at most 0.2.

Now there are no two knobs, and no flat sheet. Can we still count a cover? Draw it with stairs.

[[diagram:stair]]

Cut the payment axis into pieces and keep one height per piece, rounded to a few allowed values. Because the curve can’t jump, each step goes **down one, stays, or goes up one**. To be within \(1/2\) of the curve everywhere, four pieces and five heights do: \(5 \cdot 3 \cdot 3 \cdot 3 = 135\) staircases. Within \(1/4\): \(9 \cdot 3^7 = 19{,}683\). Within \(1/8\): \(17 \cdot 3^{15}\), over 243 million.

For the flat filter, cutting the radius in half multiplied the list by about 4. Here it roughly **squares** it. And Massart charges \(\sqrt{\log N}\) of that list on the whole length \(c\). Fine circles just got expensive.

::: fold The staircase count, proved
Let \(f\) take values in \([-1, 1]\) with \(|f(x) - f(x')| \le 2|x - x'|\), and let \(h = 2^{-k}\). Cut \([0, 1]\) into \(2^{k+1}\) pieces of width \(h/2\). On each piece, round the curve’s height at the middle to the nearest multiple of \(h\) (ties go down).

*Proof.* Every point of a piece is within \(h/4\) of its middle, so from there the curve moves at most \(h/2\), and the rounding adds at most \(h/2\). So the staircase is within \(h\) of the curve everywhere, and its score vector on \(m\) messages is within \(\sqrt m\, h = c\,h\) of the curve’s. Neighboring middles are \(h/2\) apart, so the curve’s heights there differ by at most \(h\), and their rounded values differ by at most one step. There are \(2^{k+1} + 1\) heights to start with and 3 choices for each later piece, so

\[ N(c 2^{-k}, A) \le (2^{k+1} + 1) \cdot 3^{2^{k+1} - 1}. \]
Tip: One free choice of starting height, then down, stay or up for each further piece.

\(\blacksquare\)
:::

## Take the road trip

How do you find one house among millions? Not from one giant list. You drive to the big city, then to the town, then to the street, then to the door. Short lists, and ever shorter legs.

Here it is on a line, with \(c = 1\). The one you’re after is the vector that follows this coin flip best. Call it \(a^*\), and here, on a line, say it is 0.7. There are covers at radius \(1/2\), \(1/4\), \(1/8\) and \(1/16\), and you hop to the nearest representative of each in turn.

[[diagram:trip]]

So \(0.7 = 0.5 + 0.25 - 0.125 + 0.0625 + 0.0125\). A rough value first, then ever smaller corrections, like a picture that arrives blurry and sharpens. This is **chaining**. Each hop \(b^{(k)} - b^{(k-1)}\) is a **link**, and \(M\) is the **depth**, the number of levels.

With covers at radii \(c/2, c/4, \dots, c/2^M\), a start at \(b^{(0)} = 0\), and \(b^{(k)}\) the representative nearest to \(a^*\) at level \(k\), the trip is an exact equation:

::: formula
\[ \part{a}{a^*} = \part{last}{\big(a^* - b^{(M)}\big)} + \part{sum}{\sum_{k=1}^{M}} \part{link}{\big(b^{(k)} - b^{(k-1)}\big)} + \part{start}{b^{(0)}} \]

- link: One leg: from the level \(k-1\) stop to the level \(k\) stop.
  Here: \(0.5\), \(0.25\), \(-0.125\), \(0.0625\).
- sum: All \(M\) legs in a row. The middle stops cancel in pairs, which is why it’s called a **telescoping sum**.
  Here: \(0.6875\).
- last: What’s left from the finest stop to the door.
  Here: \(0.0125\).
- start: Where the trip starts. One point, zero, covers everything at radius \(c\).
  Here: 0.
- a: The vector you wanted.
  Here: 0.7.
- all: **Any score vector is its last small error plus the legs that led there.**
  Here: 0.7.
:::

Why would this help with the curve? Look at one link.

**It’s short.** Both its ends are close to \(a^*\): within \(c/2^k\) and within \(c/2^{k-1}\). So it is at most \(3c/2^k\) long.

**It comes from a small list.** A link joins one representative at level \(k\) to one at level \(k-1\), so there are at most \(N_k^2\) possible links, where \(N_k = N(c/2^k, A)\).

::: guess
You flip the coins again. The best vector \(a^*\) changes. What else changes?

- The covers: The covers are built from the score set alone, before any coin is flipped.
- The list of possible links: That list is every pair of representatives, one from each of two levels, that are close enough. No coin in sight.
+ Only which links you drive: Yes. The road map is printed before the flip. The flip only picks your route.

---

That is the heart of it. Massart’s lemma needs a finite list **fixed before the coins are flipped**. At each level the possible links are such a list.
:::

So charge each level with Massart: length at most \(3c/2^k\), times \(\sqrt{2 \log (N_k^2)}\), over \(m\). Since \(\log(N^2) = 2 \log N\), that is \(6c\, 2^{-k} \sqrt{\log N_k} / m\). The huge lists, at the fine levels, are only ever multiplied by tiny lengths. For the curve, \(\log N_k\) about doubles with each level, so its root grows by about 1.4 while the length halves: each level is cheaper than the last.

The last error, from \(b^{(M)}\) to \(a^*\), is handled like before: \(c\,2^{-M}/\sqrt m\).

The trip may start from any center point, call it \(\bar a\). Ours starts at 0.

**Proposition (chaining bound).** Let \(A \subset \mathbb R^m\), \(c > 0\) and \(\bar a \in \mathbb R^m\) be such that \(\|a - \bar a\| \le c\) for every \(a \in A\). Then for every whole number \(M \ge 1\),

::: formula
\[ \part{fit}{R(A)} \le \part{last}{\frac{c \, 2^{-M}}{\sqrt m}} + \part{front}{\frac{6c}{m}} \part{sum}{\sum_{k=1}^{M}} \part{level}{\part{short}{2^{-k}} \sqrt{\log \part{n}{N\big(c 2^{-k}, A\big)}}} \]

```python
import math

m, d, M = 10_000, 2, 8
c = math.sqrt(m)
N = lambda r: <<n|math.ceil(c * math.sqrt(d) / r) ** d>>
levels = [<<level|<<short|2 ** -k>> * math.sqrt(math.log(N(c * 2 ** -k)))>>
          for k in range(1, M + 1)]
last = <<last|c * 2 ** -M / math.sqrt(m)>>
total = <<front|6 * c / m>> * <<sum|sum(levels)>>
print(<<fit|round(last + total, 4)>>)
```

```text
0.1132
```

- n: How many representatives level \(k\) needs. The program uses the grid’s count, which is allowed: it can only make the bound bigger.
  Here: 9, 36, 144, …, 131,769.
- short: Links halve at every level.
  Here: \(1/2, 1/4, \dots, 1/256\).
- level: Link length times the square root of the log of the list.
  Here: 0.74 at level 1, under 0.014 at level 8.
- sum: Add the levels.
  Here: \(1.82\).
- front: The constants: 3 from the link’s length, 2 from links being pairs.
  Here: \(6 \cdot 100 / 10{,}000 = 0.06\).
- last: The final rounding, from the finest representative to \(a^*\).
  Here: \(100 / 256 / 100 = 0.0039\).
- fit: The bound on how well the set can follow coins.
  Here: 0.1132.
- all: **A class follows coins no better than its last rounding error plus, level by level, a short link times a small price.**
  Here: `0.1132`.
:::

For your two-knob filter that is 0.113, about twice what one good radius gave (0.055). **On the small filter, the trip loses.**

::: talk
**Single Cover:** My number is smaller. Why is anyone driving through towns?

**Chaining:** There, stay home. Now name a staircase for the curve from one list.

**Single Cover:** A fine enough list.

**Chaining:** And that list is charged on your whole length. I pay the fine lists only on tiny hops.
:::

::: fold The proof in full, in nine steps
The trick: fix the covers first, write the best vector as a chain, and bound each level by a set of links that no coin can change.

*Proof.*

::: steps
**Center the set.** Shifting \(A\) by \(-\bar a\) changes no covering number (shift lemma) and no Rademacher complexity (lesson 26). So assume \(\bar a = 0\): every \(a \in A\) has \(\|a\| \le c\).

Why: a fixed shift adds \(\langle\sigma, -\bar a\rangle\) to every signed sum, and that averages to zero.

**Build the covers.** Let \(B_0 = \{0\}\), a \(c\)-cover of \(A\). For \(k = 1, \dots, M\) let \(B_k\) be a smallest \(c 2^{-k}\)-cover, so \(|B_k| = N(c2^{-k}, A)\).

Why: if one of them is infinite, the bound is \(+\infty\) and there is nothing to prove.

**Pick the best vector.** Fix \(\eta > 0\). For each \(\sigma\) choose \(a^* \in A\) with \(\langle \sigma, a^* \rangle \ge \sup_{a\in A} \langle \sigma, a\rangle - \eta\), and for each \(k\) let \(b^{(k)}\) be a member of \(B_k\) nearest to \(a^*\). So \(\|a^* - b^{(k)}\| \le c 2^{-k}\) and \(b^{(0)} = 0\).

Why: a supremum may not be attained, but we can get within \(\eta\) of it. All of \(a^*\) and \(b^{(k)}\) depend on \(\sigma\).

**The links are short.**

\[ \|b^{(k)} - b^{(k-1)}\| \le \|b^{(k)} - a^*\| + \|a^* - b^{(k-1)}\| \le c2^{-k} + c 2^{-(k-1)} = 3c\,2^{-k}. \]
Tip: Both ends of a link are near a*, so the link is at most the two distances added.

Why: the triangle inequality.

**The links come from a fixed set.** Let \(\hat B_k = \{ b - b' : b \in B_k,\ b' \in B_{k-1},\ \|b - b'\| \le 3c 2^{-k} \}\). Then \(b^{(k)} - b^{(k-1)} \in \hat B_k\) whatever \(\sigma\) is, and \(|\hat B_k| \le |B_k| \cdot |B_{k-1}| \le N(c2^{-k}, A)^2\).

Why: one element per pair at most, and a larger radius never needs more representatives.

**Telescope and split.** \(a^* = (a^* - b^{(M)}) + \sum_{k=1}^M (b^{(k)} - b^{(k-1)})\), so

\[ m R(A) \le \mathbb E \langle \sigma, a^* - b^{(M)} \rangle + \sum_{k=1}^M \mathbb E \langle \sigma, b^{(k)} - b^{(k-1)} \rangle + \eta. \]
Tip: The average best signed sum is at most the last rounding’s, plus one term per link, plus the slack η.

Why: the choice of \(a^*\), then linearity of the signed sum and of the average.

**The last rounding.** \(\langle \sigma, a^* - b^{(M)}\rangle \le \|\sigma\|\,\|a^* - b^{(M)}\| \le \sqrt m \, c 2^{-M}\).

Why: Cauchy–Schwarz, and \(\|\sigma\| = \sqrt m\).

**Each level, by Massart.** \(\langle \sigma, b^{(k)} - b^{(k-1)}\rangle \le \max_{u \in \hat B_k} \langle \sigma, u \rangle\), so

\[ \mathbb E \langle \sigma, b^{(k)} - b^{(k-1)}\rangle \le 3c 2^{-k} \sqrt{2 \log\big(N(c2^{-k}, A)^2\big)} = 6c 2^{-k} \sqrt{\log N(c2^{-k}, A)}. \]
Tip: Massart on the fixed set of links: their length times the price of at most N² of them.

Why: \(\hat B_k\) was fixed before \(\sigma\); and \(\log(N^2) = 2\log N\), \(\sqrt{2 \cdot 2} = 2\).

**Add up.**

\[ R(A) \le \frac{c\,2^{-M}}{\sqrt m} + \frac{6c}{m}\sum_{k=1}^M 2^{-k}\sqrt{\log N(c2^{-k}, A)} + \frac{\eta}{m}. \]
Tip: The pieces together, divided by m.

Why: it holds for every \(\eta > 0\), so it holds with \(\eta = 0\).
:::

\(\blacksquare\)

The smallest usable \(c\) is \(\min_{\bar a} \max_{a \in A} \|a - \bar a\|\), but any \(c\) and center that work are fine. And the proof used the covers only through their sizes, inside Massart’s lemma, whose bound grows with the size. So you may plug in the size of any cover you have actually built, such as a grid.
:::

::: fold One chain on the disc, drawn and computed
The ten-message world again: one fixed flip, its best vector \(a^*\), and grids at radius \(c/2\), \(c/4\), \(c/8\).

[[diagram:chain]]

```python
import math

m, c = 10, math.sqrt(10)
sigma = (1, 1, -1, 1, 1, -1, -1, 1, -1, -1)
u = (sum(sigma[:5]) / 5 ** 0.5, sum(sigma[5:]) / 5 ** 0.5)
a_star = tuple(c * t / math.hypot(*u) for t in u)
def b(k):
    n = math.ceil(c * math.sqrt(2) / (c * 2 ** -k))
    width = 2 * c / n
    j = lambda t: min(n - 1, int((t + c) // width))
    return tuple(-c + width / 2 + width * j(t) for t in a_star)

chain = [(0.0, 0.0)] + [b(k) for k in range(1, 6)]
links = [math.dist(chain[k], chain[k - 1]) for k in range(1, 6)]
print([round(t, 2) for t in links])
print([round(3 * c * 2 ** -k, 2) for k in range(1, 6)])
```

It prints the link lengths `[2.98, 0.75, 0.37, 0.24, 0.1]` and their limits `[4.74, 2.37, 1.19, 0.59, 0.3]`: every link is inside its limit. (The vectors are written in the sheet’s two coordinates, which keep every distance.)
:::

## Which tool, how many hops?

Two certificates are waiting. The two-knob filter is back with only 3,000 labels, and must show a gap of at most 0.25. The curve filter learns from the junk button’s 5,000,000 clicks ([lesson 6b](../../06b-growth-function/3-page/3-page.html)), so the board asks more of it: at most 0.03. Its promise is about what users click, since that’s what it was measured on.

For each one, pick the tool and how far to take it.

[[lab-act2]]

## What you’ve got

::: recap
- A class with infinitely many settings can be covered by a few representatives, because nearby settings give nearly the same scores. \(N(r, A)\) is the fewest you need at radius \(r\).
- A flat class is covered by a small grid. One cover then gives a bound, rounding plus Massart’s price, and that was enough to sign it.
- For a rich class, like free-form curves, the fine lists explode. Chaining hops from coarse to fine and pays each list only on a short link, fixed before the coins are flipped.
:::

Both certificates are signed. The board has one more wish: the company keeps buying labels, so it wants a promise of the form \(C/\sqrt m\), with a \(C\) nobody has to revise. The endless chain gives that, even for the curves: \(C \approx 22.4\). The one-cover bound can’t, because its \(C\) keeps growing with \(m\).

## The next bug

At the review, someone from the research team leans back. “Nice certificate. Remember the promise from lesson 6a?”

You do. A class is learnable exactly when its VC dimension is finite, with sample sizes of a precise order. You took the hard arrow on trust, and you were told you’d see the proof later on.

“And the auditor’s coming. She’ll want both ends: a floor, so many labels that no learner can manage with fewer, and a ceiling, so many that are enough.” You now hold uniform convergence, Rademacher complexity, Massart’s lemma and covers. **Can you prove the fundamental theorem, both directions, with the exact rates?**

## Still not tired?

Everything below is for a second sitting: where each tool wins, how far to drive, and some things to try.

### Who wins where

Multiply both bounds by \(\sqrt m\), so that a constant means “falls like \(1/\sqrt m\)”. For the two-knob filter:

| labels | best single cover | chain, any depth |
|---|---|---|
| \(10^2\) | 4.33 | 11.02 |
| \(10^4\) | 5.26 | 11.02 |
| \(10^6\) | 6.12 | 11.02 |
| \(10^{12}\) | 8.14 | 11.02 |

Both use the grid’s counts. For the gap of 0.25, one cover needs about 2,600 labels and the chain about 9,800. The single cover wins at every budget you’ll ever see. Its number does creep up, like \(\sqrt{\log m}\), but slowly.

::: fold The program behind the table
```python
import math

d = 2
def one_cover(m):
    c = math.sqrt(m)
    N = lambda r: math.ceil(c * math.sqrt(d) / r) ** d
    f = lambda r: r + (1 + r / c) * math.sqrt(2 * math.log(N(r)))
    return min(f(i / 100) for i in range(1, 400))

N_k = lambda k: math.ceil(2 ** k * math.sqrt(d)) ** d
chain = 6 * sum(2 ** -k * math.sqrt(math.log(N_k(k)))
                for k in range(1, 200))
for m in (10 ** 2, 10 ** 4, 10 ** 6, 10 ** 12):
    print(m, round(one_cover(m), 2), round(chain, 2))
```

It prints `100 4.33 11.02`, `10000 5.26 11.02`, `1000000 6.12 11.02` and `1000000000000 8.14 11.02`.
:::

For the curves it’s another story:

```python
import math

def logN(k):
    return (math.log(2 ** (k + 1) + 1)
            + (2 ** (k + 1) - 1) * math.log(3))

chain = 6 * sum(2 ** -k * math.sqrt(logN(k))
                for k in range(1, 60))
for m in (10 ** 4, 10 ** 5, 10 ** 6, 10 ** 8):
    one = min(math.sqrt(m) * 2 ** -k
              + (1 + 2 ** -k) * math.sqrt(2 * logN(k))
              for k in range(40))
    print(m, round(one, 1), round(chain, 1))
```

It prints `10000 15.5 22.4`, `100000 22.2 22.4`, `1000000 31.9 22.4` and `100000000 67.2 22.4`. The chain pulls ahead just past 100,000 labels and never looks back. The single cover’s number grows like \(m^{1/6}\): its bound falls like \(m^{-1/3}\), the chain’s like \(m^{-1/2}\).

Special classes sometimes have special shortcuts that do better still. For a flat class, lesson 26’s random-walk argument gives \(c\sqrt d/m\). For these curves, writing each one as its start plus a sum of small ramps brings back Massart on a short list. The chain needs no such luck, only the counts.

### How deep should you drive?

Each level halves the last rounding and adds one toll. Write \(f(M)\) for the right side of the chaining bound and \(N_M = N(c2^{-M}, A)\). Then going from depth \(M - 1\) to \(M\) changes it by

::: formula
\[ \part{change}{f(M) - f(M-1)} = \part{save}{\frac{c\,2^{-M}}{\sqrt m}} \Big( \part{toll}{\frac{6\sqrt{\log N_M}}{\sqrt m}} - \part{one}{1} \Big) \]

```python
import math

m, M = 100, 2
c = math.sqrt(m)
N_M = math.ceil(2 ** M * math.sqrt(2)) ** 2
save = <<save|c * 2 ** -M / math.sqrt(m)>>
toll = <<toll|6 * math.sqrt(math.log(N_M)) / math.sqrt(m)>>
print(<<change|round(save * (toll - <<one|1>>), 4)>>)
```

```text
0.034
```

- save: What the last rounding saves: it was twice this, and now it’s this.
  Here: \(0.25\).
- toll: The new level’s charge, measured in units of that saving.
  Here: \(6\sqrt{\log 36}/10 \approx 1.136\).
- one: The break-even mark.
  Here: the toll is above it.
- change: Negative means the level helped.
  Here: \(+0.034\), so level 2 hurt.
- all: **A level helps exactly when \(6\sqrt{\log N_M} \le \sqrt m\).**
  Here: `0.034`.
:::

So keep refining while the log of the next list is at most \(m/36\). Lists only grow, so once a level fails the test, all deeper ones fail too.

```python
import math

N_k = lambda k: math.ceil(2 ** k * math.sqrt(2)) ** 2
def best_depth(m):
    k = 0
    while 6 * math.sqrt(math.log(N_k(k + 1))) <= math.sqrt(m):
        k += 1
    return k

for m in (100, 400, 1_000, 10_000):
    print(m, best_depth(m))
```

It prints `100 1`, `400 7`, `1000 19` and `10000 199`. With 100 labels the theory pays for one level; with ten thousand, for more levels than make any visible difference.

### Let the chain run forever

If the price per level grows at a steady pace, you can let \(M\) go to infinity and get one clean formula.

::: fold The infinite chain, and the formula for flat classes
**Corollary (infinite chain).** Keep the assumptions of the chaining bound, and suppose there are numbers \(\alpha, \beta > 0\) with \(\sqrt{\log N(c2^{-k}, A)} \le \alpha + \beta k\) for every \(k \ge 1\). Then \(R(A) \le \frac{6c}{m}(\alpha + 2\beta)\).

::: formula
\[ \part{fit}{R(A)} \le \part{front}{\frac{6c}{m}}\,(\part{alpha}{\alpha} + \part{beta}{2\beta}) \]

```python
import math

c, m = 100.0, 10_000
alpha = math.sqrt(2 * math.log(2 * math.sqrt(2)))
beta = math.sqrt(2)
start = <<alpha|alpha>>
step = <<beta|2 * beta>>
print(<<fit|round(<<front|6 * c / m>> * (start + step), 4)>>)
```

```text
0.2562
```

- alpha: The starting price.
  Here: \(\alpha = 1.442\).
- beta: The extra price per halving, counted twice.
  Here: \(2 \cdot 1.414\).
- front: The constants of the chaining bound.
  Here: \(0.06\).
- fit: The bound for the endless chain.
  Here: \(0.2562\).
- all: **If each halving costs at most a fixed amount more, the whole endless chain costs \(6c/m\) times the start plus twice the step.**
  Here: `0.2562`.
:::

*Proof.* Put \(\alpha + \beta k\) in place of each root: \(R(A) \le c 2^{-M}/\sqrt m + (6c/m)\sum_{k=1}^M 2^{-k}(\alpha + \beta k)\) for every \(M\). As \(M \to \infty\) the first term goes to 0. The first series, \(1/2 + 1/4 + \dots\), is 1. Call the second \(T = \sum_k k 2^{-k}\). Then

\[ T - \frac T2 = \sum_{k \ge 1} k 2^{-k} - \sum_{k \ge 1} k 2^{-(k+1)} = \sum_{k\ge1} 2^{-k} = 1, \]
Tip: Line the series up against half of itself and each term leaves one plain power of one half behind.

so \(T = 2\). \(\blacksquare\)

**Example (a flat class).** Let \(A\) lie in a subspace of dimension \(d\) with \(\|a\| \le c\). At level \(k\) the radius is at most \(c/2 \le c\sqrt d\), so \(N(c2^{-k}, A) \le (2^{k+1}\sqrt d)^d\). Then, using \(\sqrt{x + y} \le \sqrt x + \sqrt y\), \(\log 2 < 1\) and \(\sqrt k \le k\),

\[ \sqrt{\log N(c2^{-k}, A)} \le \sqrt{d \log(2\sqrt d)} + \sqrt d \, k. \]
Tip: The root of the log splits into a fixed starting price and a price per halving.

So the corollary applies with \(\alpha = \sqrt{d \log(2 \sqrt d)}\) and \(\beta = \sqrt d\):

\[ R(A) \le \frac{6c}{m}\Big(\sqrt{d \log (2\sqrt d)} + 2 \sqrt d\Big). \]
Tip: A flat class follows coins no better than a number that depends only on d, times c over m.

For your filter, \(d = 2\) and \(c = \sqrt m\): \(R(A) \le 25.62/\sqrt m\).

```python
import math

d = 2
alpha = math.sqrt(d * math.log(2 * math.sqrt(d)))
beta = math.sqrt(d)
N_k = lambda k: (2 ** (k + 1) * math.sqrt(d)) ** d
ok = all(math.sqrt(math.log(N_k(k))) <= alpha + beta * k
         for k in range(1, 60))
const = 6 * (alpha + 2 * beta)
print(round(alpha, 3), round(beta, 3), ok, round(const, 2))
```

It prints `1.442 1.414 True 25.62`.
:::

The price of a tidy formula: at \(m = 10{,}000\) it bounds \(R(A)\) by 0.2562, more than twice the 0.1102 you get by chaining the grid’s real counts. To certify the two-knob filter’s gap of 0.25 with the formula you’d need 46,600 labels. When you need a number, use the covers you built.

### In code

::: fold Pseudocode, cost, and a build-it challenge
```
GridCover(c, d, r):
  n ← ceil(c · sqrt(d) / r)
  w ← 2c / n
  axis ← [−c + w/2 + j·w for j = 0..n−1]
  return every d-tuple of values from axis

CoveringRadius(A, B):
  worst ← 0
  for a in A:
    worst ← max(worst, min over b in B of ‖a − b‖)
  return worst

ChainingBound(m, c, sizes):
  M ← len(sizes)
  s ← sum over k = 1..M of 2^(−k) · sqrt(log sizes[k])
  return c · 2^(−M) / sqrt(m) + (6c / m) · s

BestDepth(m, sizes):
  k ← 0
  while k < len(sizes) and 6 · sqrt(log sizes[k+1]) ≤ sqrt(m):
    k ← k + 1
  return k
```

**Cost.** GridCover builds \(n^d\) points of \(d\) coordinates, so \(O(d\,n^d)\) time and space. The chain rarely needs the points: their count is a little arithmetic, and the nearest grid point to a given vector is a rounding of each coordinate, \(O(d)\) with nothing stored. That’s why a grid at level 199 costs nothing, though it has astronomically many points. CoveringRadius takes \(O(|A|\,|B|\,d)\) time and \(O(1)\) extra space, and it only tests a sample: the proof for the grid is the proposition. ChainingBound and BestDepth take \(O(M)\) time, given the sizes.

**Build it yourself.** Standard library only. Here `sizes[0]` is the size of the level-1 cover.

```python
import math

A = [(0.9, 0.8), (0.7, 0.9), (-0.8, -0.6),
     (-0.9, -0.9), (0.1, -0.2), (-0.2, 0.1)]
B = [(0.8, 0.85), (-0.85, -0.75), (0.0, 0.0)]

def grid_cover(c, d, r): ...
def covering_radius(A, B): ...
def chaining_bound(m, c, sizes): ...
def best_depth(m, sizes): ...

if __name__ == "__main__":
    assert len(grid_cover(math.sqrt(2), 2, 0.6)) == 16
    assert round(covering_radius(A, B), 3) == 0.224
    m = 10_000
    c = math.sqrt(m)
    sizes = [len(grid_cover(c, 2, c * 2 ** -k))
             for k in range(1, 9)]
    assert sizes[:3] == [9, 36, 144]
    assert round(chaining_bound(m, c, sizes), 4) == 0.1132
    assert best_depth(1_000, sizes) == 8
    assert best_depth(100, sizes) == 1
```

1. Implement the four functions. `best_depth` never goes deeper than the sizes you give it, which is why it returns 8, not 19, for \(m = 1{,}000\).
2. Reproduce the depth table from “How deep should you drive?”.
3. Replace `len(grid_cover(...))` by the formula \(\lceil 2^k\sqrt d\rceil^d\), push the depth to 200, and watch the bound settle at about \(11.02/\sqrt m\).
4. Repeat for \(d = 3\). Predict the constant from the flat-class formula first, then compare it with what the grid counts give.
5. Would a grid of only \(2^k\) points per axis do at radius \(c/2^k\), with \(d = 2\)?
:::

::: fold Answer to question 4
The flat-class formula predicts \(C \approx 32.37\). Chaining the grid counts \(\lceil 2^k \sqrt 3\rceil^3\) settles at about 14.4.
:::

::: fold Answer to question 5
No. Half a cell is \(c/2^k\) in *each* coordinate, so a corner of the cell is \(\sqrt 2\, c/2^k\) from its middle, farther than the radius. It needs \(\lceil 2^k \sqrt 2 \rceil\) per axis.
:::

### What people get wrong

::: questions
**Must the representatives be settings of the class?** No. The definition allows any vectors of \(\mathbb R^m\). The middle representative \((0, 0)\) of the clumps isn’t one of the six, and grid points outside the disc aren’t score vectors at all. If you insist on members of the set, you may need more of them.

**Do covering numbers grow with the number of messages?** For a flat set, only through \(c\). At radius \(c/8\), a disc on a sheet needs the same grid with ten messages or ten million.

**Is chaining always smaller than one cover?** No. For your flat filter one cover gives the smaller number. Chaining wins on how the bound behaves as \(m\) grows, and on rich classes.

**Can I just sample some flips and report the average?** Picture the ten-message world grown to 9,900 messages, each feature on for half of them. The true value for its disc is about 0.0126, and a sample of flips would likely land close. It still isn’t a proof: a random estimate can come out low, and the form asks for a ceiling.
:::

### Concept check

Write your answers down, with your reasoning, before opening them.

1. Let \(A\) be a finite set of \(N\) vectors within \(c\) of the origin. What is \(N(r, A)\) for very small \(r\)? What does the chaining bound give as \(M \to \infty\), and how does it compare with Massart’s lemma applied to \(A\) directly?

::: fold Answer to question 1
\(A\) covers itself at every radius, so \(N(r, A) \le N\), with equality once \(r\) is below half the smallest distance between members. So the chaining bound is at most \(\frac{6c}{m}\sqrt{\log N}\sum_k 2^{-k} = 6c\sqrt{\log N}/m\). Massart gives \(c\sqrt{2\log N}/m\), which is \(6/\sqrt2 \approx 4.2\) times smaller than that ceiling. No contradiction: both are ceilings, and when many members sit close together the chain can come out well under its own ceiling, even under Massart’s. Chaining pays constants so that it can handle sets where Massart can’t be applied at all.
:::

2. Why does the proof need the link to lie in a set fixed in advance? Isn’t it enough to know it’s short? And where does the 6 come from?

::: fold Answer to question 2
The link depends on \(\sigma\). Knowing only its length leaves Cauchy–Schwarz, which charges \(\sqrt m\) times the length at every level and throws away the gain. With all possible links in \(\hat B_k\), fixed before the flip, Massart bounds the average of the best one. The 6 is 3, from the link’s length \(c2^{-k} + c2^{-(k-1)}\), times 2, from \(\sqrt{2 \log N^2} = 2\sqrt{\log N}\).
:::

3. A three-feature filter has scores in \([-1, 1]\), so \(c = \sqrt m\). With the flat-class formula, which constant \(C\) gives \(R(A) \le C/\sqrt m\), and how many labels make that at most 0.1?

::: fold Answer to question 3
\(\alpha = \sqrt{3 \log(2\sqrt 3)} \approx 1.931\), \(\beta = \sqrt 3 \approx 1.732\), so \(C = 6(\alpha + 2\beta) \approx 32.37\), and \(32.37/\sqrt m \le 0.1\) needs \(m \ge 104{,}772\).
:::

### Problems

1. **Covers can’t be much smaller than the grid.** Let \(A\) be the whole disc of radius \(c\) in a \(d\)-dimensional subspace. Prove that \(N(r, A) \ge (c/r)^d\). How far is that from the grid’s count when \(d = 2\)?

::: fold First hint for problem 1
Everything within \(r\) of some representative must together contain the disc. Project the representatives onto the subspace first: that never increases a distance.
:::

::: fold Second hint for problem 1
Compare volumes in \(d\) dimensions.
:::

::: fold Solution to problem 1
Projected representatives still cover. The \(N\) round regions of radius \(r\) have total volume at most \(N r^d V_d\), with \(V_d\) the volume at radius 1, and that must be at least \(c^d V_d\). So \(N \ge (c/r)^d\). For \(d = 2\) the grid uses \(\lceil c\sqrt2/r\rceil^2\), about twice as many: at \(r = c/8\), 144 against a floor of 64.
:::

2. **Cover the losses directly.** Use the Lipschitz lemma and the flat-set proposition on the ramp-loss vectors of the two-feature filter, chain them (centered at the vector of all \(1/2\)), and compare the gap at \(m = 12{,}000\) with chaining the scores, which gives 0.226.

::: fold First hint for problem 2
Loss vectors lie in \([0, 1]^m\), within \(\sqrt m/2\) of the center. So the chain starts at \(c' = \sqrt m/2\).
:::

::: fold Second hint for problem 2
The ramp is 1-Lipschitz, so \(N(c'2^{-k}, \text{losses}) \le N(c'2^{-k}, A) \le \lceil 2^{k+1}\sqrt 2\rceil^2\).
:::

::: fold Solution to problem 2
The endless chain gives \(R \le \frac{3}{\sqrt m}\sum_k 2^{-k}\sqrt{\log \lceil 2^{k+1}\sqrt2\rceil^2} \approx 6.572/\sqrt m\). The gap at 12,000 is about 0.145, against 0.226 from chaining the scores: the loss set is only half as wide.
:::

3. **One feature.** For \(d = 1\), find the flat-class constant and the labels it needs for a gap of 0.25 at \(\delta = 0.05\). Then use the true covering numbers of a segment of length \(2c\) and do it again.

::: fold First hint for problem 3
\(\alpha = \sqrt{\log 2}\) and \(\beta = 1\).
:::

::: fold Second hint for problem 3
A segment of length \(2c\) needs \(N(r, A) = \lceil c/r\rceil\) points, as on your line.
:::

::: fold Solution to problem 3
The constant is \(6(\alpha + 2\beta) \approx 17.00\), and \((2 \cdot 17.00 + \sqrt{2\log 40})/\sqrt m \le 0.25\) needs \(m \ge 21{,}559\). With the true counts, \(N(c2^{-k}, A) = 2^k\), the chained constant is \(6\sum_k 2^{-k}\sqrt{k \log 2} \approx 6.73\), and about 4,187 labels are enough.
:::
