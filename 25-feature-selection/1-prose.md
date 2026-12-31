# Feature Selection and Generation

## What to keep, what to build

Three complaints about your mail filter landed on your desk in the same week.

The first is from operations: it’s slow. Last lesson’s **naive Bayes** filter went out with the company’s whole dictionary, 20,000 words. That’s 40,001 numbers to estimate, and twenty thousand factors to multiply for every message, even though a typical message uses about a hundred of the words.

The second is stranger. Now and then a perfectly ordinary message is flagged as junk, with near certainty. You trace one case to a few rare product codes that appeared once in your training sequence, each time in junk. A word seen once among 800 junk messages and never among 1,200 keep messages gets the smoothed estimates \(2/802\) and \(1/1202\). So it roughly triples the odds of junk, and three such words multiply them by 27.

The third is from a colleague. She tried a linear score for junk, trained with lesson 13a’s ridge regression, and added two numbers that looked obviously useful: the message length in bytes, and the sender’s monthly volume, which runs into the millions for bulk senders. Her filter got *worse*.

::: fold How common is the rare-word problem? A simulation where nothing means anything
Words are drawn with frequencies that fall off like \(1/r\) for the \(r\)-th most common word, about a hundred per message. The 2,000 training messages are 800 junk and 1,200 keep, all drawn from the same mix, so no word carries any signal: every message is junk with probability 0.4, whatever it says. The program trains naive Bayes with add-one pseudo-counts, \((k + 1)/(m + 2)\), and adds logs as lesson 24a did: `off[j]` is word \(j\)’s term when it’s absent, `on[j]` what changes when it’s there.

```python
import random
from math import exp, log

rng, d = random.Random(0), 20_000
weights = [1 / r for r in range(1, d + 1)]
draw = lambda n: [set(rng.choices(range(d), weights, k=100))
                  for _ in range(n)]
junk, keep, fresh = draw(800), draw(1200), draw(2000)
n1, n0 = [0] * d, [0] * d
for msgs, n in ((junk, n1), (keep, n0)):
    for x in msgs:
        for j in x: n[j] += 1
p1 = [(c + 1) / 802 for c in n1]
p0 = [(c + 1) / 1202 for c in n0]
off = [log((1 - a) / (1 - b)) for a, b in zip(p1, p0)]
on = [log(a / b) - o for a, b, o in zip(p1, p0, off)]
base = log(800 / 1200) + sum(off)
s = [base + sum(on[j] for j in x) for x in fresh]
prob = [1 / (1 + exp(-t)) for t in s]
only = sum(1 for a, b in zip(n1, n0) if a and not b)
print(only, sum(p > 0.5 for p in prob),
      sum(p > 0.99 for p in prob), sum(p < 0.01 for p in prob))
```

It prints `2637 237 22 976`. By chance alone, 2,637 words showed up in junk and never in keep. An honest filter would give every fresh message a junk probability of 0.4. This one calls 237 of the 2,000 junk, 22 of them with more than 99% certainty, and is more than 99% sure that 976 others are keep. It has memorized its rare words, the way lesson 1’s memorizer memorized whole messages. Smoothing only softened the memory.
:::

So the filter reads too many features, most of them noise, and a couple arrive in the wrong units. (A **feature** is any measurement of a message: does it say “winner”, how long is it, how many links has it. In other words, a function from messages to numbers, and \(d\) of them stacked make a **feature vector** in \(\mathbb R^d\).)

Wanting only \(k\) of the \(d\) features, with \(k\) much smaller than \(d\), is good sense four ways over. The filter needs less memory and runs faster. Some features cost something to measure (looking up a sender’s reputation is a network call, the way a medical test costs money). And a smaller class has a smaller estimation error (the part of the risk that comes from learning on a finite sample), so it overfits less.

**Which features stay, and which get built?** That’s today.

[[diagram:selection-map]]

## Alone, or together?

Let’s shrink the mail to eight messages and three features. The label \(y\) is \(+1\) for junk and \(-1\) for keep. **link** says whether there’s a link (\(+1\)) or not (\(-1\)). **bangs** is \(+1\) if there are exclamation marks. **old** is a hand-tuned score somebody built last year and nobody documented.

| message | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| label \(y\) | +1 | +1 | +1 | +1 | −1 | −1 | −1 | −1 |
| link | +1 | −1 | +1 | −1 | +1 | −1 | +1 | −1 |
| old | 0 | 1 | 0 | 1 | −1 | 0 | −1 | 0 |
| bangs | +1 | +1 | +1 | −1 | −1 | −1 | −1 | +1 |

Before you choose, meet the word this whole lesson runs on. A filter’s **error** here is its average square loss: take what it says for a message, subtract the label, square that, and average over the eight. Saying 0 to everything has error 1, and a perfect filter has error 0.

Here’s each feature working **alone**, with the best straight line through it, as in lesson 9b:

| feature | link | old | bangs |
|---|---|---|---|
| error of its best line | 1.00 | 0.50 | 0.75 |

::: guess
Your budget is two features. A linear filter will add them up with whatever weights fit best. Which two do you keep?

- old and bangs: The sensible pick: they’re the two that look good on their own. Hold on to that.
+ link and old: Yes! And look how little link promises on its own.
- link and bangs: Link alone does nothing, and bangs doesn’t rescue it. Look for a pair that adds up to something.

---

Take link and give old a weight of 2. In all eight columns, **link + 2·old is exactly the label**. No mistakes, not even small ones. (Last year’s engineer had built old as half the junk signal minus half the link indicator, because back then links mostly meant newsletters.)

[[diagram:filter-blind]]

Ranking them one at a time keeps old and bangs, and the best a filter can do with those two is an error of \(3/7 \approx 0.43\).

Then why does link look like pure noise on its own? Old was built with minus half a link in it. So when link goes from \(-1\) to \(+1\), the “link” in link + 2·old goes up by 2, and on average twice old goes down by 2. The label doesn’t budge.
:::

Ranking features one at a time has a name. A **filter method** gives every feature a score on its own, ignoring all the others, and keeps the \(k\) best (or every feature whose score passes a threshold). (The filter is your product. A filter method is one way to pick what it reads.)

With twenty thousand features you don’t want to fit twenty thousand lines. Luckily you don’t have to. **Ranking features by the error of their best line is the same as ranking them by their correlation with the label**, ignoring the sign. That number is **Pearson’s correlation coefficient**, \(\rho\) (the Greek “rho”): it compares how the feature and the label stray from their averages, together.

::: formula
\[ \part{rho}{\rho(\mathbf v, \mathbf y)} = \frac{\part{inner}{\langle \mathbf v - \bar v, \ \mathbf y - \bar y \rangle}}{\part{nv}{\|\mathbf v - \bar v\|} \, \part{ny}{\|\mathbf y - \bar y\|}} \]

```python
from math import sqrt
from statistics import fmean

v = [1, 1, 1, -1, -1, -1, -1, 1]    # bangs
y = [1, 1, 1, 1, -1, -1, -1, -1]
vc = [a - fmean(v) for a in v]
yc = [b - fmean(y) for b in y]
inner = <<inner|sum(a * b for a, b in zip(vc, yc))>>
nv = <<nv|sqrt(sum(a * a for a in vc))>>
ny = <<ny|sqrt(sum(b * b for b in yc))>>
rho = <<rho|inner / (nv * ny)>>
print(inner, round(rho, 2), round(1 - rho ** 2, 2))
```

```text
4.0 0.5 0.75
```

- inner: Subtract each list’s average from it, multiply entry by entry, add up. It’s large when the feature is high exactly where the label is high.
  Here: bangs and \(y\) both average 0, six entries agree and two don’t, so \(6 - 2 = 4\).
- nv: The length of the centered feature: how much the feature varies at all.
  Here: \(\sqrt 8\).
- ny: The same for the labels.
  Here: \(\sqrt 8\).
- rho: Divide, so that units cancel. The result is always between \(-1\) and \(1\).
  Here: \(4/8 = 0.5\).
- all: How closely the feature and the label move together, from \(-1\) to \(1\).
  Here: 0.5 for bangs, and \(1 - 0.5^2 = 0.75\) is its line’s error, as in the table.
:::

(That last line, error \(= 1 - \rho^2\), works because these labels vary by exactly 1. In general the error is the labels’ own variation times \(1 - \rho^2\), so a larger \(|\rho|\) always means a smaller error.) For old, \(\rho = 0.71\). For link, \(\rho = 0\), exactly.

The whole method is one pass over each feature’s \(m\) values, then a sort. Cheap enough for any dictionary. Other one-at-a-time scores exist (mutual information, the area under the ROC curve), and they share the blindness you just saw: **no score that looks at one feature at a time can see a feature whose value lies only in combination.**

::: fold The exact statement, and the proof that the best line is a correlation
**Proposition (the filter score is a correlation).** Suppose the labels aren’t all equal and no feature is constant. Ranking features by the training error of their best single-feature line, smallest first, is the same as ranking them by \(|\rho(\mathbf v, \mathbf y)|\), largest first. Moreover \(-1 \le \rho \le 1\), and \(|\rho| = 1\) exactly when some line in \(\mathbf v\) fits \(\mathbf y\) with zero error.

A feature’s values on the \(m\) messages form a vector \(\mathbf v = (v_1, \dots, v_m)\), and \(\bar v\) is their average. A line predicts \(a v_i + b\), and its score is the smallest average square loss any line reaches. Here is that score on a second example, where bangs counts the exclamation marks:

::: formula
\[ \part{min}{\min_{a, b \in \mathbb R}} \ \part{avg}{\frac{1}{m}} \part{miss}{\left\| a\mathbf v + b - \mathbf y \right\|^2} \]

```python
from statistics import fmean, linear_regression

v = [5, 3, 0, 4, 1, 0, 0, 2]     # number of bangs
y = [1, 1, 1, 1, -1, -1, -1, -1]
fit = <<min|linear_regression(v, y)>>
misses = <<miss|[fit.slope * p + fit.intercept - q for p, q in zip(v, y)]>>
print(round(<<avg|fmean>>(<<miss|e * e for e in misses>>), 4))
```

```text
0.6233
```

- miss: The line’s misses, one per message, squared and added up. Adding the number \(b\) to a vector adds it to every entry.
  Here: eight misses of the best line.
- avg: Divide by \(m\) to get an average: the empirical risk of the line.
  Here: the total divided by 8.
- min: Take the smallest value over every slope \(a\) and intercept \(b\). Python’s `linear_regression` finds that line exactly.
  Here: the flat line at 0 scores 1.0, the best line about 0.623.
- all: The training error of the best line that uses only this feature.
  Here: 0.6233.
:::

*Proof.* Two steps and a comparison.

::: steps
**Centering changes nothing.** \(\min_{a,b} \frac1m\|a\mathbf v + b - \mathbf y\|^2 = \min_{a,b} \frac1m\|a(\mathbf v - \bar v) + b - (\mathbf y - \bar y)\|^2\).

Why: a line can absorb any shift of \(\mathbf v\) or \(\mathbf y\) into its intercept. (Writing this out is Problem 1 at the end.)

Write \(\mathbf v' = \mathbf v - \bar v\) and \(\mathbf y' = \mathbf y - \bar y\). The derivative in \(b\) of \(\frac1m\|a\mathbf v' + b - \mathbf y'\|^2\) is \(\frac2m\big(a\sum_i v'_i + mb - \sum_i y'_i\big) = 2b\), so the best \(b\) is 0.

Why: centered entries add up to 0, and a convex quadratic (lesson 12a) is smallest where its derivatives vanish.

With \(b = 0\) the error is \(\frac1m\big(a^2\|\mathbf v'\|^2 - 2a\langle \mathbf v', \mathbf y'\rangle + \|\mathbf y'\|^2\big)\), smallest at \(a = \langle \mathbf v', \mathbf y'\rangle/\|\mathbf v'\|^2\).

Why: expand the square and set the derivative in \(a\) to zero. \(\|\mathbf v'\| > 0\) because the feature isn’t constant.

Putting that \(a\) back gives the best error, \(\frac1m\Big(\|\mathbf y'\|^2 - \frac{\langle \mathbf v', \mathbf y'\rangle^2}{\|\mathbf v'\|^2}\Big) = \frac1m\|\mathbf y'\|^2 (1 - \rho^2)\).

Why: the two terms with \(a\) combine into one negative term; then factor out \(\|\mathbf y'\|^2\).

Since \(\frac1m\|\mathbf y'\|^2\) is positive and the same for every feature, a smaller error means a larger \(|\rho|\).

Why: the labels aren’t all equal.

Finally \(|\rho| \le 1\), and \(|\rho| = 1\) exactly when the best error is 0.

Why: the Cauchy–Schwarz inequality, \(|\langle \mathbf p, \mathbf q\rangle| \le \|\mathbf p\|\,\|\mathbf q\|\), and the error formula.
:::

\(\blacksquare\)

In words, the best error is the labels’ total variation minus the part the feature explains. In this example the labels vary by \(\|\mathbf y - \bar y\|^2 = 8\), the inner product is 9 and \(\|\mathbf v - \bar v\|^2 = 26.875\), so the error is \((8 - 81/26.875)/8 \approx 0.6233\), with slope \(9/26.875 \approx 0.335\):

```python
from statistics import fmean, linear_regression

y = [1, 1, 1, 1, -1, -1, -1, -1]
v = [5, 3, 0, 4, 1, 0, 0, 2]
vc = [p - fmean(v) for p in v]
yc = [q - fmean(y) for q in y]

def best_loss(v, y):
    a, b = linear_regression(v, y)
    return fmean((a * p + b - q) ** 2 for p, q in zip(v, y))

inner = sum(p * q for p, q in zip(vc, yc))
norm2_v, norm2_y = sum(p * p for p in vc), sum(q * q for q in yc)
print(round(best_loss(v, y), 4), round(best_loss(vc, yc), 4))
b0 = linear_regression(vc, yc).intercept
print(b0, inner, norm2_v, norm2_y)
print(round((norm2_y - inner ** 2 / norm2_v) / len(y), 4))
```

It prints `0.6233 0.6233` (raw and centered data agree: step 1), then `0.0 9.0 26.875 8.0` (the centered intercept is 0, and the three pieces), then `0.6233`.

Divide the top and bottom of \(\rho\) by \(m\) and you see what it is made of:

\[ \rho(\mathbf v, \mathbf y) = \frac{\frac1m \langle \mathbf v - \bar v, \ \mathbf y - \bar y \rangle}{\sqrt{\frac1m \|\mathbf v - \bar v\|^2} \ \sqrt{\frac1m \|\mathbf y - \bar y\|^2}} \]
Tip: The covariance of the feature and the label, divided by the product of their standard deviations.
Formal: The empirical covariance over the two empirical standard deviations.

Two more features in that example, the number of links and whether it was sent at night:

```python
from statistics import correlation

y = [1, 1, 1, 1, -1, -1, -1, -1]
features = {"bangs": [5, 3, 0, 4, 1, 0, 0, 2],
            "links": [2, 1, 3, 0, 1, 2, 0, 1],
            "night": [1, 1, 0, 1, 0, 1, 0, 0]}
for name, v in features.items():
    rho = correlation(v, y)
    print(name, round(rho, 4), round(1 - rho ** 2, 4))
```

It prints `bangs 0.6138 0.6233`, `links 0.2582 0.9333`, `night 0.5 0.75`. With \(k = 1\) the filter method keeps bangs, with \(k = 2\) bangs and night. It costs \(O(dm)\) time, plus \(O(d \log d)\) to sort, and \(O(d)\) extra space.
:::

::: fold Zero correlation on the whole population, computed, and the other scores
Let link be a fair \(\pm1\) coin \(x_1\), let \(z\) be an independent fair \(\pm1\) coin (the junk signal), set \(x_2 = -\tfrac12 x_1 + \tfrac12 z\) (old) and \(y = x_1 + 2x_2\). All three average 0, so link’s correlation with \(y\) is zero exactly when \(\mathbb E[y x_1] = 0\).

::: formula
\[ \part{left}{\mathbb E[y x_1]} = \part{own}{\mathbb E[x_1^2]} + \part{via}{2\,\mathbb E[x_2 x_1]} = \part{own}{\mathbb E[x_1^2]} \part{via}{{} - \mathbb E[x_1^2] + \mathbb E[z x_1]} = 0 \]

```python
from itertools import product
from statistics import fmean

cases = list(product([-1, 1], [-1, 1]))     # (x1, z)
x2 = [(z - a) / 2 for a, z in cases]
y = [a + 2 * q for (a, z), q in zip(cases, x2)]
own = <<own|fmean(a * a for a, z in cases)>>
via = <<via|2 * fmean(q * a for (a, z), q in zip(cases, x2))>>
left = <<left|fmean(t * a for t, (a, z) in zip(y, cases))>>
print(own, via, left)
```

```text
1.0 -1.0 0.0
```

- left: The average of label times link, over the four equally likely cases.
  Here: substitute \(y = x_1 + 2x_2\) and split the average (linearity).
- own: Link’s direct part. \(x_1\) is \(\pm1\), so its square is always 1.
  Here: \(+1\).
- via: Its part through old. Multiply out \(x_2\): one piece is \(-\mathbb E[x_1^2] = -1\), and \(\mathbb E[zx_1] = \mathbb E[z]\,\mathbb E[x_1] = 0\) because the coins are independent and average 0.
  Here: \(-1\).
- all: The direct push and the push through old cancel, so on its own link looks unrelated.
  Here: \(1 - 1 = 0\).
:::

Old itself does correlate: \(\mathbb E[y x_2] = 0.5\). On a large training sequence link’s score will be close to zero. The **mutual information** between a feature and the label (lesson 24a’s relative entropy from the pair’s joint distribution to the product of the two separate ones) and the **area under the ROC curve** (the chance that a random junk message has a higher value than a random keep message, counting a tie as half) are just as blind to link: each looks at link and the label only, and those two are independent.
:::

Don’t take my word for the ranking. Here is that world with 30 noise words thrown in, and you can run the filter method yourself or pick by hand.

[[lab]]

## Why not just try every set?

A linear filter “uses only \(k\) features” when only \(k\) of its weights are not zero: a feature with weight 0 never changes the answer, so you needn’t even measure it. A weight vector with few nonzero entries is called **sparse**, and the count has a symbol, \(\|\mathbf w\|_0\). For \(\mathbf w = (0, 0.7, 0, -1.2, 0)\) it’s 2.

Now the wish can be written down.

::: formula
\[ \part{min}{\min_{\mathbf w \in \mathbb R^d}} \ \part{risk}{L_S(\mathbf w)} \quad \text{subject to} \quad \part{count}{\|\mathbf w\|_0} \part{budget}{{} \le k} \]

```python
from itertools import product

X = [(1, 0, 1), (-1, 1, 1), (1, 0, 1), (-1, 1, -1),   # link, old,
     (1, -1, -1), (-1, 0, -1), (1, -1, -1), (-1, 0, 1)]   # bangs
y = [1, 1, 1, 1, -1, -1, -1, -1]
dot = lambda w, x: sum(a * b for a, b in zip(w, x))
risk = lambda w: <<risk|sum((dot(w, x) - t) ** 2
                     for x, t in zip(X, y)) / 8>>
count = lambda w: <<count|sum(1 for a in w if a != 0)>>
grid = product([-2, -1, 0, 1, 2], repeat=3)
best = <<min|min>>((w for w in grid if <<budget|count(w) <= 2>>), key=risk)
print(best, risk(best), count(best))
```

```text
(1, 2, 0) 0.0 2
```

- risk: The empirical risk of the weights: the average loss on your training sequence.
  Here: the average square loss on the eight messages.
- count: The number of weights that aren’t zero. People call it the “\(\ell_0\) norm”, though it isn’t really a norm.
  Here: \((1, 2, 0)\) has 2.
- budget: Only vectors that use at most \(k\) features are allowed in.
  Here: \(k = 2\).
- min: Among those, find the smallest risk, over every real weight vector.
  Here: the code only tries a small grid of weights, and it already holds a perfect one.
- all: Among all weight vectors that use at most \(k\) features, find one with the smallest training loss.
  Here: link with weight 1, old with weight 2, no bangs.
:::

That is **feature selection**. With three features you can try all the pairs. With twenty thousand words there are over a *trillion* sets of three, and about \(3 \cdot 10^{36}\) sets of ten. Nor is this only a lack of imagination: in general the problem is known to be computationally hard (lesson 8 is where hardness of this kind lives). So we settle for methods that are cheap and often work, without a promise of finding the best set.

::: fold The counting, and why “ℓ0 norm” is only a nickname
The number of sets of \(k\) features is the binomial coefficient \(\binom dk\):

```python
from math import comb

for k in (1, 3, 10):
    print(k, f"{comb(20_000, k):.3g}")
```

It prints `1 2e+04`, `3 1.33e+12`, `10 2.82e+36`, and each set means a least-squares fit.

Written out, \(\|\mathbf w\|_0 = |\{i \in [d] : w_i \ne 0\}|\): collect the positions from \([d] = \{1, \dots, d\}\) whose weight isn’t zero, and count them. A norm must scale, so tripling a vector must triple its norm. Tripling \(\mathbf w\) leaves the count alone. The **\(\ell_1\) norm**, \(\|\mathbf w\|_1 = \sum_i |w_i|\), does scale:

```python
def l0(w):
    return len([i for i in range(len(w)) if w[i] != 0])

def l1(w):
    return sum(abs(wi) for wi in w)

w = [0, 0.7, 0, -1.2, 0]
print(l0(w), l0([3 * wi for wi in w]), 3 * l0(w))
print(round(l1(w), 2), round(l1([3 * wi for wi in w]), 2))
```

It prints `2 2 6` and `1.9 5.7`.
:::

## Add the one that helps most

The filter method judges each feature in isolation. That goes wrong a second way, too.

::: guess
Somebody adds a fourth column, **old2**, an exact copy of old. The filter method keeps the two best scores. What’s the error of the best filter on what it keeps?

- 0.43, as with old and bangs: That would need bangs to make the cut, and two features score higher than it now.
+ 0.50, as with old alone: Right. old and old2 tie for first place, and the second one brings nothing.
- 0, since two good features are better than one: Good, yes. Two copies of one thing, no.

---

The filter method keeps old and old2, both with \(\rho = 0.71\), and spends half its budget on an echo. The best filter on that pair is no better than on old alone: error 0.50.
:::

The fix for both mistakes is to judge each candidate *next to the features you already have*. That’s **forward greedy selection**. Start with nothing. Each round, try adding each unused feature, fit the filter on the chosen ones plus that candidate, and keep the candidate whose fit has the smallest error (on the training sequence, or better, on a validation set as in lesson 11). Stop when you have \(k\), or when the filter is accurate enough.

On our eight messages, round 1 asks exactly the filter method’s question, so old wins with 0.50. Round 2 asks a new one, “given old, who helps?”, and link takes the error to 0.

Here is one round written down, with the features as the columns \(X_1, \dots, X_d\) of a matrix (one row per message), \(X_I\) for just the columns in a set \(I\), and \(t\) for the number of the round.

::: formula
\[ \part{pick}{j_t} \in \part{argmin}{\operatorname*{argmin}_{j \notin I_{t-1}}} \ \part{fit}{\min_{\mathbf w \in \mathbb R^{t}}} \part{err}{\big\| \part{cols}{X_{I_{t-1} \cup \{j\}}} \mathbf w - \mathbf y \big\|^2} \]

```python
def dot(a, b):
    return sum(p * q for p, q in zip(a, b))

y     = [1, 1, 1, 1, -1, -1, -1, -1]
link  = [1, -1, 1, -1, 1, -1, 1, -1]
old   = [0, 1, 0, 1, -1, 0, -1, 0]
bangs = [1, 1, 1, -1, -1, -1, -1, 1]

def best(a, b):        # best fit on a, b
    aa, ab, bb = dot(a, a), dot(a, b), dot(b, b)
    ay, by = dot(a, y), dot(b, y)
    det = aa * bb - ab * ab
    u = (bb * ay - ab * by) / det
    v = (aa * by - ab * ay) / det
    return <<err|sum((u*p + v*q - t) ** 2
               for p, q, t in zip(a, b, y))>>

cands = {"link": link, "bangs": bangs}
errors = {j: <<fit|best>>(<<cols|old, c>>)
          for j, c in <<argmin|cands.items()>>}
pick = <<pick|min(errors, key=errors.get)>>
print(pick, {j: round(e / 8, 2)
             for j, e in errors.items()})
```

```text
link {'link': 0.0, 'bangs': 0.43}
```

- cols: The chosen columns with one candidate \(j\) added, \(t\) columns in all.
  Here: old plus one other, so \(t = 2\).
- err: The total square loss of a linear filter with weights \(\mathbf w\) on those columns.
  Here: eight squared misses.
- fit: Choose the weights that make it smallest: an ordinary least-squares fit, lesson 9b’s job.
  Here: solved by hand for two columns.
- argmin: Do that for every candidate not yet chosen.
  Here: link and bangs.
- pick: Keep a candidate with the smallest fitted loss. (“\(\in\)”, because several can tie.)
  Here: link.
- all: In each round, add the feature that, fitted together with the ones you have, gives the smallest training loss.
  Here: old, then link.
:::

Notice what made the copy useless: everything it can say, old already says. **A candidate can only help through the part of it that the chosen features can’t already build.** That sentence turns into a much faster algorithm, further down under “Still not tired?”.

Greedy is not magic. It commits to each choice and never takes it back, so it has no promise of finding the best set.

## A price that switches features off

Greedy selection decides one feature at a time. The third family changes the question instead, so that an ordinary optimizer answers it with zeros already in place.

The count \(\|\mathbf w\|_0\) is awkward because it isn’t convex: \((1, 0)\) and \((0, 1)\) each use one feature, and halfway between them uses two. Lesson 12a taught you that convexity is what makes walking downhill reliable. So replace the count by its convex stand-in, the total absolute weight \(\|\mathbf w\|_1 = \sum_i |w_i|\), and charge for it: **minimize the training loss plus \(\lambda\) times the total absolute weight.** The number \(\lambda\) is the price per unit, the regularization parameter of lesson 13a, on a different measure.

In the lab below the training loss is **half** the average square loss (a habit that tidies the algebra). Here is its table, a new small world of six messages and three features with no names:

| message | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| label \(y\) | 1 | 1 | 1 | −1 | −1 | −1 |
| feature 1 | 1 | 1 | 0 | 0 | −1 | 0 |
| feature 2 | 2 | 0 | 1 | −1 | 0 | −2 |
| feature 3 | 0 | 1 | 1 | 0 | 0 | −1 |

[[lab-price]]

Did you catch feature 2 *growing* at first? The three features share the work, so when the price squeezes features 1 and 3, some of their share moves to feature 2. Then its own turn comes.

::: talk
**ℓ1:** A weight costs me the same per unit whether it’s big or tiny. So a tiny one had better earn its keep, or it goes to zero.

**ℓ2:** I charge the square. Big weights frighten me, small ones are nearly free.

**ℓ1:** “Nearly free” is how you end up reading twenty thousand words.

**ℓ2:** And you throw things away. Two features that say the same thing? I share the weight between them and stay calm.

**ℓ1:** I may keep just one. Cheaper to read.
:::

::: fold A price or a budget? They’re two sides of one coin
There are two ways to use the \(\ell_1\) norm, a hard budget \(k_1\) on the total absolute weight, or a price \(\lambda > 0\):

::: formula
\[ \part{hard}{\min_{\mathbf w} L_S(\mathbf w) \ \text{ subject to } \ \|\mathbf w\|_1 \le k_1} \qquad\qquad \part{soft}{\min_{\mathbf w} \big( L_S(\mathbf w) + \lambda\|\mathbf w\|_1 \big)} \]

```python
grid = [i / 100 for i in range(-200, 201)]
loss = lambda w: (w - 1) ** 2            # L_S, one weight
lam = 0.5
priced = <<soft|min(grid, key=lambda w: loss(w) + lam * abs(w))>>
k1 = abs(priced)
budgeted = <<hard|min((w for w in grid if abs(w) <= k1), key=loss)>>
print(priced, budgeted)
```

```text
0.75 0.75
```

- soft: Fit while paying \(\lambda\) for every unit of weight you spend.
  Here: the best weight is 0.75.
- hard: Fit as well as you can while spending at most \(k_1\).
  Here: with \(k_1 = 0.75\), the same 0.75.
- all: Two ways to make weight scarce. If \(L_S\) is convex, both are convex problems.
  Here: they agree.
:::

Convex problems of this kind can be solved efficiently.

**Claim (a price gives a budget).** If \(\mathbf w_\lambda\) minimizes the priced problem, then it also solves the budgeted one with \(k_1 = \|\mathbf w_\lambda\|_1\).

*Proof.* Take any \(\mathbf w\) with \(\|\mathbf w\|_1 \le k_1\). Since \(\mathbf w_\lambda\) wins the priced problem, \(L_S(\mathbf w) + \lambda\|\mathbf w\|_1 \ge L_S(\mathbf w_\lambda) + \lambda k_1\). Rearranged, \(L_S(\mathbf w) \ge L_S(\mathbf w_\lambda) + \lambda(k_1 - \|\mathbf w\|_1) \ge L_S(\mathbf w_\lambda)\), because neither \(\lambda\) nor \(k_1 - \|\mathbf w\|_1\) is negative. And \(\mathbf w_\lambda\) itself meets the budget. \(\blacksquare\)

The other direction, that for convex losses every budget is matched by some price \(\lambda \ge 0\) (0 when the budget is too big to matter), is also true, but its proof needs Lagrange duality, which this course doesn’t develop. So think in budgets and compute with prices.
:::

### Why the zeros are exact

Take the smallest case: one weight. Call \(x\) the place where the weight would sit if it cost nothing. The training loss is a parabola with its bottom there, and it pulls \(w\) towards \(x\), more and more weakly as \(w\) gets close. The price pushes \(w\) towards 0 with a force of \(\lambda\) that never fades. Near zero the pull is about \(|x|\). So if \(|x| \le \lambda\), the push wins all the way, and \(w\) stops at exactly 0.

With the squared price \(\lambda w^2\) the push is \(2\lambda w\). It fades to nothing as \(w\) shrinks, so it never wins the last step.

[[diagram:soft-threshold]]

And if the pull is the stronger one? Then \(w\) gets part of the way: it stops \(\lambda\) short of \(x\). Both cases in one sentence: **shrink \(x\) towards zero by \(\lambda\), and if that would cross zero, stop at zero.** That’s called **soft thresholding**.

::: fold The exact statement, read step by step, and the proof in three cases
**Proposition (soft thresholding).** For \(x \in \mathbb R\) and \(\lambda > 0\), the objective \(\tfrac12 w^2 - xw + \lambda |w|\) (the parabola, up to a constant, plus the price) has one minimizer:

::: formula
\[ \operatorname*{argmin}_{w \in \mathbb R} \left( \tfrac12 w^2 - xw + \lambda|w| \right) = \part{sign}{\operatorname{sign}(x)} \,\part{clip}{\big[\, \part{shrink}{|x| - \lambda} \,\big]_+} \]

```python
def soft(x, lam):
    sign = <<sign|(x > 0) - (x < 0)>>
    size = <<clip|max(<<shrink|abs(x) - lam>>, 0.0)>>
    return sign * size + 0.0

for x in (-0.9, -0.2, 0.1, 0.25, 0.6):
    print(x, round(soft(x, 0.25), 3))
```

```text
-0.9 -0.65
-0.2 0.0
0.1 0.0
0.25 0.0
0.6 0.35
```

- shrink: Take the size of the evidence and subtract the price.
  Here: \(0.6 - 0.25 = 0.35\).
- clip: \([a]_+\) means \(\max\{a, 0\}\): if that went below zero, say zero.
  Here: for 0.1, \(-0.15\) becomes 0.
- sign: Give it back the sign of \(x\): \(+1\), \(-1\), or 0.
  Here: \(-0.9\) becomes \(-0.65\).
- all: Shrink \(x\) towards zero by \(\lambda\), and if that would cross zero, stop at zero. This is **soft thresholding**.
  Here: five inputs, three zeros.
:::

*Proof.* Write \(f(w) = \tfrac12 w^2 - xw + \lambda|w|\), and note \(f(0) = 0\).

*Case \(|x| \le \lambda\).* For \(w > 0\), \(f(w) = \tfrac12 w^2 + (\lambda - x)w\): the first term is positive and the second isn’t negative. For \(w < 0\), \(f(w) = \tfrac12 w^2 + (\lambda + x)|w| > 0\) too, since \(\lambda + x \ge 0\). So \(w = 0\) is the only minimizer, matching \([|x| - \lambda]_+ = 0\).

*Case \(x > \lambda\).* For \(w < 0\) the same computation gives \(f(w) > 0 = f(0)\). For \(w \ge 0\), \(f(w) = \tfrac12 w^2 - (x - \lambda)w = \tfrac12\big(w - (x - \lambda)\big)^2 - \tfrac12(x - \lambda)^2\), smallest exactly at \(w = x - \lambda > 0\), where it is negative. So the only minimizer is \(x - \lambda = \operatorname{sign}(x)(|x| - \lambda)\).

*Case \(x < -\lambda\).* Replacing \(w\) by \(-w\) and \(x\) by \(-x\) leaves \(f\) unchanged, so the previous case gives the minimizer \(-(-x - \lambda) = x + \lambda = \operatorname{sign}(x)(|x| - \lambda)\). \(\blacksquare\)

Brute force over a grid agrees with the formula:

```python
def objective(w, x, lam):
    return 0.5 * w * w - x * w + lam * abs(w)

def soft(x, lam):
    sign = (x > 0) - (x < 0)
    return sign * max(abs(x) - lam, 0.0) + 0.0

grid = [i / 1000 for i in range(-2000, 2001)]
for x in (-0.9, -0.2, 0.1, 0.25, 0.6):
    w_grid = min(grid, key=lambda w: objective(w, x, 0.25))
    print(x, round(w_grid, 3), round(soft(x, 0.25), 3))
```

It prints `-0.9 -0.65 -0.65`, `-0.2 0.0 0.0`, `0.1 0.0 0.0`, `0.25 0.0 0.0`, `0.6 0.35 0.35`.
:::

::: pencil
A word agrees with the label on 11 of 20 messages and disagrees on 9. Its values are \(\pm1\), so with no price its best weight would be \(x = (11 - 9)/20 = 0.1\). The price is \(\lambda = 0.15\). What weight does the \(\ell_1\) price give it? And the squared price \(\lambda w^2\), where the answer is \(x/(1 + 2\lambda)\)?

:::: answer Check your answer
\(\ell_1\): \(0.1 < 0.15\), so exactly **0**. The word is gone. Squared price: \(0.1/1.3 \approx\) **0.077**. Small, but still there, and still to be read on every message.
::::
:::

Multiply that by thousands of rare words, each with a little chance correlation, like the opening’s 2,637 junk-only words. The squared price keeps every one of them, a little. The \(\ell_1\) price drops the ones that can’t pay for themselves.

Linear regression with the square loss and the \(\ell_1\) price has a name, the **LASSO**, and it’s what you played with above. Under suitable assumptions on the data and on \(\lambda\), the LASSO is known to find the right sparse set of features (we won’t prove that here).

::: fold The one-feature LASSO, and the squared price beside it
Take one feature \(x_1, \dots, x_m\), labels \(y_1, \dots, y_m\), half the square loss, and scale the feature so that \(\frac1m\sum_i x_i^2 = 1\). Expanding, \(\frac1{2m}\sum_i (x_i w - y_i)^2 = \tfrac12 w^2 - \tfrac1m\langle \mathbf x, \mathbf y\rangle w + \tfrac1{2m}\sum_i y_i^2\), and the last term doesn’t depend on \(w\). So with the \(\ell_1\) price this is soft thresholding with \(\langle \mathbf x, \mathbf y\rangle/m\) in place of \(x\): the feature’s evidence. With the price \(\lambda w^2\) instead, set the derivative \(\frac1m\sum_i x_i(x_i w - y_i) + 2\lambda w\) to zero:

::: formula
\[ \part{one}{w_{\ell_1}} = \part{sign}{\operatorname{sign}(\langle \mathbf x, \mathbf y \rangle)}\Big[\part{ev}{\tfrac{|\langle \mathbf x, \mathbf y \rangle|}{m}} - \lambda\Big]_+ \qquad \part{two}{w_{\ell_2}} = \frac{\part{ev}{\langle \mathbf x, \mathbf y \rangle/m}}{\part{denom}{\|\mathbf x\|^2/m + 2\lambda}} \]

```python
x = [1, -1] * 10
y = [-t for t in x[:9]] + x[9:]     # agrees on 11, disagrees on 9
m, lam = len(x), 0.15
xy = sum(p * q for p, q in zip(x, y))
xx = sum(p * p for p in x)
ev = <<ev|abs(xy) / m>>
sign = <<sign|1 if xy > 0 else -1>>
w_l1 = <<one|sign * max(ev - lam, 0.0)>>
denom = <<denom|xx / m + 2 * lam>>
w_l2 = <<two|(xy / m) / denom>>
print(xx / m, xy / m, w_l1, round(w_l2, 4))
```

```text
1.0 0.1 0.0 0.0769
```

- ev: The average of feature times label: the feature’s evidence. With scaled, centered data it is its correlation with the label.
  Here: 0.1.
- sign: The direction of that evidence.
  Here: positive.
- one: Soft thresholding of the evidence at \(\lambda\).
  Here: \(0.1 - 0.15 < 0\), so 0.
- denom: With the squared price you divide instead of subtracting.
  Here: \(1 + 2 \cdot 0.15 = 1.3\).
- two: A shrink by a constant factor, never to zero.
  Here: 0.077.
- all: Under the \(\ell_1\) price a feature whose evidence is at most \(\lambda\) gets exactly 0. Under the squared price every feature with any evidence keeps some weight.
  Here: 0 against 0.077.
:::
:::

::: fold The LASSO, and solving it one coordinate at a time
::: formula
\[ \operatorname*{argmin}_{\mathbf w \in \mathbb R^d} \Big( \part{fit}{\frac{1}{2m}\|X\mathbf w - \mathbf y\|^2} + \part{price}{\lambda\|\mathbf w\|_1} \Big) \]

```python
y = [1, 1, 1, -1, -1, -1]
X = [[1, 1, 0, 0, -1, 0], [2, 0, 1, -1, 0, -2],
     [0, 1, 1, 0, 0, -1]]

def objective(w, lam):
    pred = [sum(wj * X[j][i] for j, wj in enumerate(w))
            for i in range(6)]
    fit = <<fit|sum((p - t) ** 2 for p, t in zip(pred, y)) / 12>>
    return fit + <<price|lam * sum(abs(wj) for wj in w)>>

print(round(objective([0, 0.24, 0], 0.6), 4),
      round(objective([0.1, 0.24, 0], 0.6), 4))
```

```text
0.452 0.4725
```

- fit: Half the average square loss of the predictions \(X\mathbf w\) over the \(m\) messages.
  Here: six messages, so divide by 12.
- price: \(\lambda\) for every unit of absolute weight.
  Here: \(\lambda = 0.6\).
- all: Least squares plus a price on weight, so that features not worth their price get weight zero.
  Here: adding some of feature 1 back costs more than it saves.
:::

The one-dimensional answer suggests an algorithm, the simplest of several: **coordinate descent**. Freeze every weight but \(w_j\) and solve for it exactly. Let \(\mathbf r_j = \mathbf y - \sum_{i \ne j} w_i X_i\) be what the other features leave unexplained. As a function of \(w_j\) alone, the objective is \(\tfrac12 z_j w_j^2 - c_j w_j + \lambda|w_j| + \text{const}\), with \(z_j = \|X_j\|^2/m\) and \(c_j = \langle X_j, \mathbf r_j\rangle/m\). Factor out \(z_j\): it’s the soft-thresholding objective with evidence \(c_j/z_j\) and price \(\lambda/z_j\). Writing \(\operatorname{soft}(x, \lambda)\) for the soft-thresholding answer, the best \(w_j\) is \(\operatorname{soft}(c_j/z_j, \lambda/z_j) = \operatorname{soft}(c_j, \lambda)/z_j\), since shrinking both numbers by one positive factor shrinks the answer by it too.

::: formula
\[ \part{new}{w_j} \leftarrow \frac{\part{soft}{\operatorname{soft}\big(\part{corr}{\langle X_j, \mathbf r_j \rangle/m}, \ \lambda\big)}}{\part{size}{\|X_j\|^2/m}} \]

```python
def dot(a, b): return sum(p * q for p, q in zip(a, b))
def soft(x, lam):
    return ((x > 0) - (x < 0)) * max(abs(x) - lam, 0.0)

y = [1, 1, 1, -1, -1, -1]
X = [[1, 1, 0, 0, -1, 0], [2, 0, 1, -1, 0, -2],
     [0, 1, 1, 0, 0, -1]]
m = len(y)
for lam in (0.01, 0.3, 0.6):
    w = [0.0] * len(X)
    for sweep in range(200):
        for j, Xj in enumerate(X):
            r = [yi - sum(w[k] * X[k][i] for k in range(len(X))
                          if k != j) for i, yi in enumerate(y)]
            corr = <<corr|dot(Xj, r) / m>>
            size = <<size|dot(Xj, Xj) / m>>
            w[j] = <<new|<<soft|soft(corr, lam)>> / size>>
    print(lam, [round(wj, 3) + 0.0 for wj in w])
```

```text
0.01 [0.607, 0.342, 0.436]
0.3 [0.138, 0.392, 0.0]
0.6 [0.0, 0.24, 0.0]
```

- corr: How this feature lines up with what the others have not explained.
  Here: recomputed before each update.
- soft: Shrink it by the price, stopping at zero.
  Here: at \(\lambda = 0.6\), features 1 and 3 stop at zero.
- size: How big the feature’s values are.
  Here: \(10/6\) for feature 2.
- new: Divide, and that is the best weight for this one coordinate.
  Here: 0.24 for feature 2 at \(\lambda = 0.6\).
- all: Set each weight to its feature’s correlation with what is still unexplained, shrunk by the price, then rescaled. Sweep over the features until nothing changes.
  Here: three prices, three, two and one feature.
:::

Each update lowers the convex objective or leaves it alone, and the sweeps converge to a minimizer (we take that on trust).

```
LassoCD(X, y, λ, sweeps):
  w ← 0 in R^d; r ← y           (r = y − Xw throughout)
  for s = 1..sweeps:
    for j = 1..d:
      r ← r + w_j X_j                (take out feature j)
      w_j ← soft(⟨X_j, r⟩/m, λ) / (‖X_j‖²/m)
      r ← r − w_j X_j
  return w
```

Keeping the residual \(\mathbf r\) up to date makes each update cost \(O(m)\), so a sweep costs \(O(dm)\) time. Space is \(O(dm)\) for the data and \(O(d + m)\) besides. (The program above recomputes the residual from scratch, which is slower and easier to read.)

Small total weight pays off a second time: it controls the estimation error directly, which a later lesson makes precise.
:::

## Good features, for which learner?

So far we’ve asked which features to keep. The third complaint asks something else: in what *form*?

::: guess
You want to predict a number \(y\) with a **straight line**, and you may keep one feature. The first, \(x_1\), is drawn evenly from \([-1, 1]\), and \(y = x_1^2\) exactly. The second is \(x_2 = y + z\), with a small noise \(z\) drawn evenly from \([-0.01, 0.01]\). Which one?

- x₁, which holds the answer exactly: It does hold it. Can a line get it out?
+ x₂, the noisy copy: Yes. Noise and all.
- Either would do: Draw \(y\) against \(x_1\) first. What shape is it?

---

On \(x_1\), \(y\) draws a parabola. It’s symmetric, so the best line through it is flat: average square loss 0.0888. On \(x_2\) the line is almost perfect: 0.000033. A learner that could fit parabolas would choose the other way round, with no error at all.

**How good a feature is depends on who is going to use it.**
:::

::: fold The two numbers, on 100,000 draws
```python
import random
from statistics import linear_regression, fmean

rng = random.Random(0)
x1 = [rng.uniform(-1, 1) for _ in range(100_000)]
y = [a * a for a in x1]
x2 = [b + rng.uniform(-0.01, 0.01) for b in y]

def best_line_risk(v, y):
    a, b = linear_regression(v, y)
    return fmean((a * vi + b - yi) ** 2 for vi, yi in zip(v, y))

print(round(best_line_risk(x1, y), 4))
print(round(best_line_risk(x2, y), 6))
```

It prints `0.0888` and `3.3e-05`. The first is the variance of \(x_1^2\), \(1/5 - 1/9 = 4/45 \approx 0.0889\), and the second is very nearly the variance of the noise, \(0.02^2/12 \approx 3.3 \times 10^{-5}\). Lesson 5’s no-free-lunch has a version here: no selector or feature builder is best for every problem and every learner. Each method works because of some assumption.
:::

So choosing the features is already a bet about the mail, made before any learning starts. Lesson 1’s four bits were already a choice of features. Lesson 16 bet on an embedding \(\psi\), and lesson 20 let a network learn its own.

Units are part of the bet too. Ridge regression likes short weight vectors, and a feature measured in tiny units needs a huge weight to matter. Ridge won’t pay. In the fold below, a feature that *is* the label, written in units of 0.0001, gets almost no weight, and ridge leans on a noisy one instead: true risk 0.1. Divide each feature by its largest value, and the same learner with the same \(\lambda\) has true risk about \(10^{-5}\). Putting features on comparable scales like this is **normalization**.

::: fold Ridge and units, computed: from 0.1 to 0.00001
Draw the label \(y\) as a fair \(\pm1\) coin, and another, independent, \(\alpha\). Feature 1 is \(x_1 = y + 0.5\alpha\): right in sign, noisy. Feature 2 is \(x_2 = 0.0001\,y\): the label itself in tiny units. The perfect predictor is \(\mathbf w^\star = (0, 10{,}000)\), with true risk 0 and squared length \(10^8\).

Ridge regression as lesson 13a wrote it, with the half square loss:

::: formula
\[ \operatorname*{argmin}_{\mathbf w} \Big( \part{price}{\lambda\|\mathbf w\|^2} + \part{fit}{\frac1m \sum_{i=1}^m \tfrac12\left(\langle \mathbf w, \mathbf x_i \rangle - y_i\right)^2} \Big) \]

```python
from itertools import product

pts = [(y + 0.5 * a, 1e-4 * y, y)
       for y, a in product([-1, 1], [-1, 1])]

def ridge_objective(w1, w2, lam):
    fit = <<fit|sum((w1 * u + w2 * v - y) ** 2 / 2
                    for u, v, y in pts) / len(pts)>>
    return fit + <<price|lam * (w1 ** 2 + w2 ** 2)>>

lam = 1e-3
print(ridge_objective(0, 1e4, lam), ridge_objective(1, 0, lam))
```

```text
100000.0 0.126
```

- fit: The average half square loss, here over the four equally likely messages.
  Here: 0 for \((0, 10^4)\), and 0.125 for \((1, 0)\), which always misses by \(0.5\).
- price: \(\lambda\) times the squared length of the weights.
  Here: \(\lambda \cdot 10^8\) against \(\lambda \cdot 1\).
- all: Pick the weights with the smallest fit plus price. The minimizer solves \((2\lambda m I + A)\mathbf w = \mathbf b\), with \(A = \sum_i \mathbf x_i \mathbf x_i^\top\) and \(\mathbf b = \sum_i y_i \mathbf x_i\).
  Here: the perfect predictor costs 100,000, the sloppy one an eighth.
:::

So \((1, 0)\) beats the perfect predictor whenever \(\lambda \cdot 10^8 > 0.125 + \lambda\), that is, whenever \(\lambda > 0.125/(10^8 - 1) \approx 1.25 \times 10^{-9}\). Lesson 13b’s analysis wants \(\lambda\) at least \(2\beta/m\), of order \(1/m\), so this happens unless you have hundreds of millions of examples.

Now divide each feature by the largest absolute value it takes. Feature 1 becomes \((y + 0.5\alpha)/1.5\) and feature 2 becomes \(y\). The perfect predictor is \((0, 1)\), of squared length 1. Here is ridge’s actual answer before and after on the four-point distribution (the limit of a long training sequence, where the system reads \((A/m + 2\lambda I)\mathbf w = \mathbf b/m\) with \(A/m\) and \(\mathbf b/m\) replaced by their expectations):

```python
from itertools import product

def ridge_and_risk(scale1, scale2, lam):
    pts = [((y + 0.5 * a) / scale1, 1e-4 * y / scale2, y)
           for y, a in product([-1, 1], [-1, 1])]
    E = lambda f: sum(f(*p) for p in pts) / len(pts)
    c11, c12 = E(lambda u, v, y: u * u), E(lambda u, v, y: u * v)
    c22 = E(lambda u, v, y: v * v)
    b1, b2 = E(lambda u, v, y: u * y), E(lambda u, v, y: v * y)
    a, d = c11 + 2 * lam, c22 + 2 * lam
    w1 = (d * b1 - c12 * b2) / (a * d - c12 * c12)
    w2 = (a * b2 - c12 * b1) / (a * d - c12 * c12)
    risk = E(lambda u, v, y: (w1 * u + w2 * v - y) ** 2 / 2)
    return round(w1, 4), round(w2, 4), f"{risk:.2g}"

print(ridge_and_risk(1, 1, 1e-3))
print(ridge_and_risk(1.5, 1e-4, 1e-3))
```

It prints `(0.7987, 0.0101, '0.1')` and `(0.0117, 0.9902, '9.5e-06')`.

[[diagram:scales]]

There’s a gain on the guarantee side too. Lesson 13b’s bounds for regularized loss minimization and lesson 14a’s iteration count for SGD grow with \(\|\mathbf w^\star\|^2\) times the largest \(\|\mathbf x\|^2\) (the half square loss is \(\|\mathbf x\|^2\)-smooth). Normalizing takes \(\|\mathbf w^\star\|^2\) from \(10^8\) to 1, while the largest \(\|\mathbf x\|\) stays about the same (1.5 before, 1.4 after). So both guarantees shrink by a factor of the order of a hundred million.
:::

Dividing by the largest value has a catch, and your mail has it. Here are six message lengths in bytes: 120, 450, 800, 2,300, 5,100, and one of 900,000 with an attachment. Watch what that last one does to the others.

[[diagram:transforms]]

Squeeze them between the smallest and the largest, and the five ordinary lengths, which differ by a factor of forty, all land next to 0. Other transformations keep them apart: **clipping** (cut everything above a threshold down to the threshold) and the **logarithm** (equal ratios become equal steps) are two. For a filter whose weights are fixed at ±1, like the one below, more labels wouldn’t cure this. It isn’t lesson 5’s estimation error but what the class is able to express at all, the **approximation error**, and changing a feature’s shape can change that.

::: fold Clipping: one line that takes the risk from 0.96 to 0
Let \(y\) be a fair \(\pm1\) coin. With probability \(1 - 1/a\) the feature is \(x = y\). With probability \(1/a\), for a large \(a\), it is \(x = ay\): a normal value, except when an attachment turns up. One weight \(w\), square loss.

::: formula
\[ \part{risk}{L_{\mathcal D}(w)} = \part{usual}{\left(1 - \tfrac1a\right)(w - 1)^2} + \part{rare}{\tfrac1a (aw - 1)^2} \]

```python
def risk(w, a):
    usual = <<usual|(1 - 1 / a) * (w - 1) ** 2>>
    rare = <<rare|(1 / a) * (a * w - 1) ** 2>>
    return <<risk|usual + rare>>

for a in (2, 10, 100):
    w_star = (2 * a - 1) / (a * a + a - 1)
    grid = min((i / 10000 for i in range(-20000, 20001)),
               key=lambda w: risk(w, a))
    print(a, round(w_star, 4), round(grid, 4),
          round(risk(w_star, a), 4))
clip = lambda x: (1 if x > 0 else -1) * min(1, abs(x))
print(clip(100), clip(-100), clip(1), clip(-1))
```

```text
2 0.6 0.6 0.1
10 0.1743 0.1743 0.6688
100 0.0197 0.0197 0.9608
1 -1 1 -1
```

- usual: The common case, where the miss is \(wy - y\), and \(y^2 = 1\). It wants \(w = 1\).
  Here: almost all the mail.
- rare: The rare case, where the miss is \(awy - y\). It wants \(w = 1/a\).
  Here: one message in \(a\).
- risk: The true risk, the expected loss on a fresh message.
  Here: the two cases added up.
- all: A tug of war between the common case and the rare huge one.
  Here: at \(a = 100\) the best raw weight is about 0.02 and its risk 0.96.
:::

Setting the derivative \(2(1 - \tfrac1a)(w - 1) + 2(aw - 1)\) to zero and multiplying by \(a/2\) gives \(w(a^2 + a - 1) = 2a - 1\), so \(w^\star = (2a - 1)/(a^2 + a - 1)\). It goes to 0 as \(a\) grows, and the risk at \(w^\star\) goes to 1, the risk of always answering 0. Now clip: \(x \mapsto \operatorname{sign}(x)\min\{1, |x|\}\). After clipping, \(x = y\) in both cases, \(w^\star = 1\), and the risk is 0.

Clipping can also hurt. If the huge values carried real information, cutting them off destroys it. Every transformation is a bet, good or bad only for a particular learner and problem.
:::

::: romanesco
A transformation whose constants you compute from the training messages (an average, a largest value) has looked at the data, so it’s part of the learner. Fix the constants before you look, and it’s simply part of the class. That matters in a moment.
:::

## A promise for the few

Back to the bug. A filter that looks good on your 2,000 labels is not enough, because the opening’s filter looked good too. You need a **certificate**: a bound on the true risk that holds with high probability.

How much can 2,000 labels fool you? Lesson 4’s answer: it depends on how many filters you had to choose from. So count. There are 20,002 features (the words, the length, the sender volume). How many ways are there to pick the ones a filter reads?

| features used | ways to pick them | margin |
|---|---|---|
| 1 | 20,002 | 0.070 |
| 2 | 200 million | 0.090 |
| 3 | 1.3 trillion | 0.105 |
| 4 | 6.7 thousand trillion | 0.118 |
| 5 | 27 million trillion | 0.129 |
| all 20,002 | just 1 | 3.7 |

The **margin**, as in lesson 11, is how far the training error may sit below the true risk, except on an unlucky draw of labels. The ways to pick explode, and the margin barely moves, because **you pay only for the logarithm of the number of filters you could have chosen.**

Why does the last row, with only one way to pick, cost the most? Because picking isn’t the only choice. Each feature a filter reads also gets one of four forms (raw, unit range, logarithm, clipped) and a sign, \(+1\) or \(-1\), and the filter gets a cut-off: it says junk when the signed sum is above it. With \(k\) features there are \(20k + 1\) cut-offs to try. So the number of filters is ways to pick \(\times\ 4^k \times 2^k \times (20k + 1)\), and at \(k = 20{,}002\) those factors are astronomical all by themselves.

Now your numbers. A filter reads 4 features and gets 6% of your 2,000 labels wrong. Its margin is 0.118, so you can promise a true risk of at most \(0.06 + 0.118 = 0.178\). Such a promise is a **certificate**. Written down, with \(N_k\) for the number of \(k\)-feature filters and \(\delta = 0.05\) for the chance you accept of being unlucky:

::: formula
\[ \part{true}{L_{\mathcal D}(h)} \ \le \ \part{train}{L_S(h)} + \part{root}{\sqrt{\frac{\part{log}{\log\left(2 \cdot 2^k N_k/\delta\right)}}{\part{two}{2m}}}} \]

```python
from math import comb, log, sqrt

d, m, delta, k = 20_002, 2_000, 0.05, 4
N = comb(d, k) * 4 ** k * 2 ** k * (20 * k + 1)
cost = <<log|log(2 * 2 ** k * N / delta)>>
margin = <<root|sqrt(cost / <<two|(2 * m)>>)>>
train = <<train|0.06>>
print(round(cost, 1), round(margin, 4), round(<<true|train + margin>>, 4))
```

```text
55.6 0.1179 0.1779
```

- log: The price of choice and confidence, in one logarithm. The \(2^k\) splits your \(\delta\), so that you may try several sizes \(k\).
  Here: about 55.6 for four features.
- two: Twice the number of labels.
  Here: 4,000.
- root: The margin: the most the training error can understate the true risk, for any filter in the count.
  Here: 0.118.
- train: The filter’s share of mistakes on your \(m\) labels.
  Here: say 6%.
- true: The chance that it mislabels the next message. The \(\le\) holds with probability at least \(1 - \delta\) over the \(m\) labels, for every size and every filter at once.
  Here: at most 0.178.
- all: A filter’s true risk is at most its training error plus a margin that grows with the logarithm of the number of filters you could have chosen.
  Here: \(0.06 + 0.118\).
:::

So **the margin pays in full for each feature you use, and only a logarithm for the number you have.** With all 20,002 in play it is 3.7, more than any risk can be: this bound then certifies nothing at all. That’s the opening bug, measured.

Notice what the bound doesn’t ask: *how* you picked. Filter method, greedy, LASSO, or staring at the table until something jumps out, the certificate still holds, because your list of candidates, the whole class, was fixed before anyone saw a score. What it does ask is exactly that: the menu of features, transformations and thresholds must not be changed after looking.

::: fold The class counted, the bound written out, and every margin
A filter in the class \(\mathcal H_k\) picks \(k\) of the \(d\) features, a form and a sign for each, and a threshold \(\theta\) from \(-k, -k + 0.1, \dots, k\). So \(|\mathcal H_k| \le \binom dk \cdot 4^k \cdot 2^k \cdot (20k + 1)\), the \(N_k\) above. Each picked feature gets one of four transformations with constants fixed in advance: raw; unit range on the fixed span \([0, 10^7]\); logarithm, \(\log_{10}(1 + \min\{f, 10^7\})/7\); or clipping, \(\min\{1, f/1000\}\). (A 0/1 word is used as it is, which only makes the count generous.)

For one fixed filter, Hoeffding’s inequality says that \(L_{\mathcal D}(h) - L_S(h) > \varepsilon\) has a small probability when \(S \sim \mathcal D^m\), that is, when \(S\) is \(m\) messages drawn independently from \(\mathcal D\). The union bound over \(\mathcal H_k\), with the share \(\delta_k = \delta/2^k\), gives the displayed inequality for all of \(\mathcal H_k\) at once, failing with probability at most \(\delta_k\). The shares add up to at most \(\delta\), so with probability at least \(1 - \delta\) it holds for every \(k\) and every \(h \in \mathcal H_k\) simultaneously. Here \(L\) is the 0-1 loss and \(\log\) the natural logarithm.

```python
from math import comb, log, sqrt

d, m, delta = 20_002, 2_000, 0.05

def log_H(k):
    subsets, transforms = comb(d, k), 4 ** k
    signs, thresholds = 2 ** k, 20 * k + 1
    return log(subsets * transforms * signs * thresholds)

def gap(k):
    log_two_over_delta_k = log(2 / delta) + k * log(2)
    return sqrt((log_H(k) + log_two_over_delta_k) / (2 * m))

for k in (1, 2, 3, 4, 5, d):
    print(k, round(log_H(k), 1), round(gap(k), 4))
```

It prints `1 15.0 0.0697`, `2 27.0 0.0895`, `3 38.3 0.1049`, `4 49.1 0.1179`, `5 59.7 0.1293` and `20002 41605.9 3.724`.
:::

## Fix the bug

Now the real mail: 20,000 words, the length in bytes, the sender volume, and 2,000 labelled messages a week. Spammers have been copying what honest newsletters look like, and some words always travel together. Six words are on your desk each week with their filter scores. Choose up to five features and a form for each number.

**Goal: a certificate of at most 0.19, three weeks in a row.** You get three fits a week, and they cost no extra margin: it already covers every filter you can build here. A filter that happens to do well on fresh mail, but whose certificate is above 0.19, doesn’t ship.

[[lab-act2]]

## What you have now

::: recap
- A feature is a measurement, and choosing how to present a message is prior knowledge. How good a feature is depends on the learner that uses it.
- Scoring features one at a time (a **filter method**, ranking by \(|\rho|\)) is cheap, and blind to features that only work together, or that repeat each other.
- **Forward greedy selection** judges each candidate next to what’s already chosen. An **\(\ell_1\) price** switches weak weights off exactly; a squared price only shrinks them.
- Units and outliers decide what a learner can afford: scale, clip, or take logarithms, with constants fixed in advance.
- With few features, the finite-class margin is small, roughly \(\sqrt{k \log d / m}\), so a \(k\)-feature filter can be certified with 2,000 labels.
:::

Your filter now reads a prize word, “unsubscribe” and a log-scaled length. Three to five features, instead of twenty thousand.

And look who’s in it. “Unsubscribe” scores next to nothing on its own, since spammers paste it as often as newsletters do. Yet no filter certifies without it. Each week’s two prize words score exactly alike because they always travel together, so the second is dead weight. That’s why the three best scores fail, even with the length in logarithms: they certify between 0.30 and 0.33. It isn’t only the bound being strict: on 20,000 fresh messages they’re wrong about one time in five, and your filter about one time in twenty. Greedy selection would have found the way: it takes the length, then “unsubscribe”, then a prize word.

So is ranking by score ever enough? It can be, when the features it ranks don’t repeat each other and nothing vital hides behind a low score. This mail broke both.

## The next bug

A colleague from the research team reads your certificate and frowns. “You counted every filter you *could* have built. On the mail you actually have, most of them behave identically. Your bound pays for richness your data never shows.”

She’s right, and the problem is older than this lesson. Every guarantee so far measured a class’s richness before seeing any data (its size in lesson 2, its VC dimension in lesson 6a, its description length in lesson 7b), as a worst case over all mail there could ever be. **Can richness be measured on the very data in hand?** That’s next.

## Still not tired?

::: cauliflower
Everything from here on can wait. The bug is fixed. These are the faster version of greedy, the other ways to search, the whole toolbox, and features that the data builds by itself.
:::

### Score only what’s new

Greedy refits the filter once for every candidate, every round. Do we have to? For the square loss, no. Remember that a candidate only helps through its new part. It turns out you can score that part directly, without refitting anything.

Take the six-message world of the price lab. In round 1, each column alone is best fitted by the weight \(\langle X_j, \mathbf y\rangle/\|X_j\|^2\), and their total square losses are 3.0, 2.4 and 3.0, down from \(\|\mathbf y\|^2 = 6\). So feature 2 goes in first.

```python
def dot(a, b): return sum(p * q for p, q in zip(a, b))

y = [1, 1, 1, -1, -1, -1]
X = {1: [1, 1, 0, 0, -1, 0],
     2: [2, 0, 1, -1, 0, -2],
     3: [0, 1, 1, 0, 0, -1]}
for j, Xj in X.items():
    w = dot(Xj, y) / dot(Xj, Xj)
    r = [w * p - q for p, q in zip(Xj, y)]
    print(j, round(w, 4), round(dot(r, r), 4))
```

It prints `1 1.0 3.0`, `2 0.6 2.4`, `3 1.0 3.0`. Refitting costs add up: round \(t\) solves up to \(d\) least-squares problems with \(t\) columns, about \(O(mt^2 + t^3)\) each, so \(k\) rounds cost about \(O(dk^3m)\) when \(k \le m\).

Now the new part. In round 2, the piece of feature 1 that feature 2 can already build is its shadow on feature 2. What’s left over, at a right angle, is new.

[[diagram:omp-projection]]

::: fold Orthogonal matching pursuit: the proposition, its proof, pseudocode and cost
Two vectors are **orthogonal** when their inner product is 0. A list is **orthonormal** when each vector has length 1 and every pair is orthogonal; if the columns of \(V\) are orthonormal then \(V^\top V = I\). An **orthonormal basis** of the chosen columns of \(X\) is such a list that can build exactly what they can build. The **projection** of \(\mathbf p\) onto it is \(VV^\top\mathbf p = \sum_a \langle \mathbf v_a, \mathbf p\rangle \mathbf v_a\), and the leftover \(\mathbf u = \mathbf p - VV^\top\mathbf p\) is orthogonal to every column of \(V\), because \(V^\top\mathbf u = V^\top\mathbf p - (V^\top V)V^\top\mathbf p = \mathbf 0\). That line is where \(V^\top V = I\) gets used, and the whole method rests on it.

In the example, \(\mathbf v_1 = X_2/\sqrt{10}\), and the new part of feature 1 is \(\mathbf u_1 = X_1 - \langle \mathbf v_1, X_1\rangle\mathbf v_1\).

**Orthogonal matching pursuit (OMP)** keeps such a basis \(V_{t-1}\) of the chosen columns, with the best coefficients \(\boldsymbol\theta_{t-1}\) on it, so that \(V_{t-1}\boldsymbol\theta_{t-1}\) is the best prediction the chosen features can make. It splits each candidate as \(X_j = V_{t-1}V_{t-1}^\top X_j + \mathbf u_j\).

**Proposition (OMP picks what forward greedy picks).** For every candidate \(j\) with \(\mathbf u_j \ne \mathbf 0\),

::: formula
\[ \part{left}{\min_{\mathbf w \in \mathbb R^{t}} \big\| X_{I_{t-1} \cup \{j\}} \mathbf w - \mathbf y \big\|^2} = \part{now}{\big\| V_{t-1}\boldsymbol\theta_{t-1} - \mathbf y \big\|^2} - \frac{\part{align}{\langle \mathbf u_j, \mathbf y \rangle^2}}{\part{len}{\|\mathbf u_j\|^2}}, \]

```python
def dot(a, b): return sum(p * q for p, q in zip(a, b))
def comb(s, a, b): return [s * p + q for p, q in zip(a, b)]

y = [1, 1, 1, -1, -1, -1]
X2 = [2, 0, 1, -1, 0, -2]
X = {1: [1, 1, 0, 0, -1, 0], 3: [0, 1, 1, 0, 0, -1]}
V = [p / dot(X2, X2) ** 0.5 for p in X2]
r = comb(-dot(V, y), V, y)          # what X2 leaves over
for j, Xj in X.items():
    u = comb(-dot(V, Xj), V, Xj)    # the new part of Xj
    a, b, c = dot(X2, X2), dot(X2, Xj), dot(Xj, Xj)
    p, q, det = dot(X2, y), dot(Xj, y), a * c - b * b
    w2, wj = (c * p - b * q) / det, (a * q - b * p) / det
    e = comb(-1, y, comb(wj, Xj, [w2 * t for t in X2]))
    print(j, round(<<left|dot(e, e)>>, 4),
          round(<<now|dot(r, r)>> - <<align|dot(u, y) ** 2>> / <<len|dot(u, u)>>, 4))
```

```text
1 1.1538 1.1538
3 1.7143 1.7143
```

- left: Forward greedy’s score for candidate \(j\): the loss after refitting.
  Here: computed by brute force, a two-by-two system.
- now: The loss of the current predictor. It’s the same for every candidate.
  Here: 2.4, using feature 2 alone.
- align: How much the new part lines up with the labels.
  Here: computed from \(\mathbf u_j\) only.
- len: Divided by the new part’s own length, the same shape as the filter method’s score.
  Here: the longer part counts for no more just by being longer.
- all: Adding a feature lowers the loss by exactly the squared alignment of its new part with the labels, divided by that part’s squared length.
  Here: feature 1 wins round 2, from 2.4 to about 1.15.
:::

so forward greedy’s choice is \(j_t \in \operatorname{argmax}_j \langle \mathbf u_j, \mathbf y\rangle^2/\|\mathbf u_j\|^2\) over the candidates with \(\mathbf u_j \ne \mathbf 0\). A candidate with \(\mathbf u_j = \mathbf 0\) can be built already, and adding it leaves the loss unchanged (that’s the copy from before).

*Proof.* Fix \(j\) with \(\mathbf u = \mathbf u_j \ne \mathbf 0\) and write \(V = V_{t-1}\). The trick: swap the candidate for its new part, and the fit falls into two separate problems.

::: steps
The columns of \(X_{I_{t-1} \cup \{j\}}\) can build exactly what the columns of \(V\) together with \(\mathbf u\) can build. So the left side is \(\min_{\boldsymbol\theta, \alpha}\|V\boldsymbol\theta + \alpha\mathbf u - \mathbf y\|^2\).

Why: chosen columns are combinations of \(V\); \(X_j = VV^\top X_j + \mathbf u\); and \(\mathbf u = X_j - VV^\top X_j\) is a combination of \(X_j\) and chosen columns.

\(\|V\boldsymbol\theta - \mathbf y + \alpha\mathbf u\|^2 = \|V\boldsymbol\theta - \mathbf y\|^2 + \alpha^2\|\mathbf u\|^2 + 2\alpha\langle \mathbf u, V\boldsymbol\theta - \mathbf y\rangle\).

Why: expand the square of a sum.

The cross term is \(-2\alpha\langle \mathbf u, \mathbf y\rangle\), with no \(\boldsymbol\theta\) in it.

Why: \(\langle \mathbf u, V\boldsymbol\theta\rangle = \langle V^\top\mathbf u, \boldsymbol\theta\rangle = 0\), since \(\mathbf u\) is orthogonal to every column of \(V\).

So the minimum is the sum of two separate minima: \(\|V\boldsymbol\theta - \mathbf y\|^2\), smallest at \(\boldsymbol\theta_{t-1}\), and \(\alpha^2\|\mathbf u\|^2 - 2\alpha\langle \mathbf u, \mathbf y\rangle\), smallest at \(\alpha = \langle \mathbf u, \mathbf y\rangle/\|\mathbf u\|^2\) with value \(-\langle \mathbf u, \mathbf y\rangle^2/\|\mathbf u\|^2\).

Why: one part depends only on \(\boldsymbol\theta\), the other only on \(\alpha\), and the second is the filter method’s parabola again.

The first term is the same for every candidate, so the smallest refitted loss belongs to the largest \(\langle \mathbf u_j, \mathbf y\rangle^2/\|\mathbf u_j\|^2\).

Why: subtracting more leaves less.
:::

\(\blacksquare\)

After choosing \(j_t\), append the unit vector \(\mathbf u_{j_t}/\|\mathbf u_{j_t}\|\) to the basis and its coefficient \(\langle \mathbf u_{j_t}, \mathbf y\rangle/\|\mathbf u_{j_t}\|\) to \(\boldsymbol\theta\). Since \(\langle \mathbf u, V\boldsymbol\theta_{t-1}\rangle = 0\), \(\langle \mathbf u_j, \mathbf y\rangle\) equals \(\langle \mathbf u_j, \mathbf y - V\boldsymbol\theta_{t-1}\rangle\), the alignment with the current **residual**, the part of the labels not yet explained. That’s where the name comes from: OMP *matches* the residual against each feature’s new part.

```
OMP(X, y, T):
  I ← empty; V ← empty list of basis vectors
  for t = 1..T:
    for each j not in I:
      u_j ← X_j − Σ_{v in V} ⟨v, X_j⟩ v
    j_t ← argmax over j ∉ I, u_j ≠ 0, of ⟨u_j, y⟩² / ‖u_j‖²
    append u_{j_t} / ‖u_{j_t}‖ to V; add j_t to I
  return I
```

As written, round \(t\) costs \(O(dmt)\). Keep each \(\mathbf u_j\) from the previous round and remove only its component along the newest basis vector, and a round costs \(O(dm)\), so \(T\) rounds cost \(O(Tdm)\) time, with \(O(dm)\) space for the stored new parts. Compare forward greedy’s \(O(dT^3m)\): the same choices (ties aside), far cheaper. Over many rounds the step-by-step subtraction can lose floating-point accuracy, so implementations often rebuild the basis more stably; the choices are the same.
:::

### Cheaper still, and an old friend

OMP is special to the square loss. For a general empirical risk \(R(\mathbf w)\), such as lesson 9b’s logistic loss, you can cut corners: keep the old weights frozen and optimize only the newcomer (pick the \(j\) for which \(\min_{\eta \in \mathbb R} R(\mathbf w_{t-1} + \eta\mathbf e_j)\) is smallest, where \(\mathbf e_j\) is 1 in position \(j\) and 0 elsewhere, a one-dimensional problem per candidate). Or cheaper still, pick the coordinate where the slope is steepest. Why should that work?

::: fold Why the steepest coordinate is a good bet, from smoothness
A \(\beta\)-smooth function (lesson 12a: its gradient can’t change faster than \(\beta\) times the distance) sits below a parabola that touches it. Along coordinate \(j\):

::: formula
\[ \part{new}{R(\mathbf w + \eta \mathbf e_j)} \le \part{old}{R(\mathbf w)} + \part{lin}{\eta \, \frac{\partial R(\mathbf w)}{\partial w_j}} + \part{curve}{\frac{\beta\eta^2}{2}}, \]

```python
beta, slope, R = 10 / 3, -2.0, 1.0
eta = -slope / beta
lin = <<lin|eta * slope>>
curve = <<curve|beta * eta ** 2 / 2>>
ceiling = <<old|R>> + lin + curve
print(round(eta, 1), round(<<new|ceiling>>, 1))
```

```text
0.6 0.4
```

- old: The risk where you stand.
  Here: 1.0, saying 0 to everything.
- lin: The first-order change of a step of size \(\eta\): \(\partial R/\partial w_j\) is how fast the risk moves as you nudge weight \(j\) alone.
  Here: \(0.6 \cdot (-2) = -1.2\).
- curve: The most that curvature can add on top.
  Here: \(+0.6\).
- new: The risk after the step is at most that.
  Here: at most 0.4.
- all: A smooth risk can’t end up higher than this parabola says.
  Here: \(1 - 1.2 + 0.6 = 0.4\).
:::

The parabola’s derivative \(\partial R/\partial w_j + \beta\eta\) vanishes at \(\eta = -\frac1\beta \partial R/\partial w_j\). Put that in and

\[ R(\mathbf w + \eta\mathbf e_j) \le R(\mathbf w) - \frac{1}{2\beta}\left(\frac{\partial R(\mathbf w)}{\partial w_j}\right)^2. \]
Tip: With the best step length, the risk drops by at least the slope along this coordinate, squared, over twice the smoothness.

So a step along \(j\) is guaranteed to lower the risk by at least the square of that slope divided by \(2\beta\), and the steepest coordinate has the best guarantee. For \(R(\mathbf w) = \frac1m\|X\mathbf w - \mathbf y\|^2\) at \(\mathbf w = \mathbf 0\), the slope along \(j\) is \(-\frac2m\langle X_j, \mathbf y\rangle\) and the curvature \(\frac2m\|X_j\|^2\), so \(\beta = \max_j \frac2m\|X_j\|^2\) works for every coordinate. On the six messages:

```python
def dot(a, b): return sum(p * q for p, q in zip(a, b))

y = [1, 1, 1, -1, -1, -1]
X = {1: [1, 1, 0, 0, -1, 0], 2: [2, 0, 1, -1, 0, -2],
     3: [0, 1, 1, 0, 0, -1]}
m = len(y)
R0 = dot(y, y) / m
beta = max(2 * dot(c, c) / m for c in X.values())
for j, Xj in X.items():
    g = -2 * dot(Xj, y) / m
    sure = g ** 2 / (2 * beta)
    best = dot(Xj, y) ** 2 / dot(Xj, Xj) / m
    print(j, round(g, 4), round(sure, 4), round(best, 4))
print(round(R0, 4), round(beta, 4))
```

It prints `1 -1.0 0.15 0.5`, `2 -2.0 0.6 0.6`, `3 -1.0 0.15 0.5`, then `1.0 3.3333`: the slope, the guaranteed decrease and the actual best decrease along each coordinate. The steepest is feature 2, the same pick as forward greedy, and for it the guarantee is tight. For features 1 and 3 it’s loose, because \(\beta\) was set by feature 2’s larger curvature. The rule costs one gradient, \(O(dm)\), per round.
:::

If “pick the best coordinate, then step” rings a bell, it should. **AdaBoost** from lesson 10a is exactly this (when the weak learner returns the best hypothesis), run over weak hypotheses \(h_1, \dots, h_d\) treated as features, on the risk \(R(\mathbf w) = \log\sum_{i=1}^m \exp\big(-y_i \sum_j w_j h_j(x_i)\big)\). It picks features as it goes: \(y_i\sum_j w_jh_j(x_i)\) is positive when the weighted vote is right on message \(i\), so its \(\exp\) term is below 1 when right and above 1 when wrong, and \(R\) is a smooth count of mistakes (at \(\mathbf w = \mathbf 0\) every term is 1, so \(R = \log m\)). Problem 2 walks you through it.

### Run it backwards

**Backward elimination** starts with all \(d\) features and removes one per round: try removing each \(i\) from the current set \(I\), fit on \(I \setminus \{i\}\) (the set without \(i\)), and drop the feature whose absence hurts least, on the training or a validation set. Stop at \(k\). In the eight-message world with a fourth, pure-noise feature, backward elimination with \(k = 2\) drops bangs and the noise and ends at link and old. At every round, removing either of those two would destroy the perfect fit, while the others cost nothing. It sees interactions from the start, since every feature is in the fit.

The price is steep. The first round fits \(d\) problems with \(d - 1\) columns, about \(O\big(d\,(md^2 + d^3)\big)\), which is \(O(d^4)\) when \(m\) is about \(d\), and there are up to \(d\) rounds: roughly \(O(d^5)\). Fine for fifty features, hopeless for twenty thousand. Many variants exist, some alternating forward and backward steps.

### The whole toolbox

A **feature transformation** is a function applied to one feature’s values. Write them on the \(m\) training messages as \(f_1, \dots, f_m\), with average \(\bar f\), largest \(f_{\max}\) and smallest \(f_{\min}\).

| transformation | new value of \(f_i\) |
|---|---|
| centering | \(f_i - \bar f\) |
| unit range | \(\dfrac{f_i - f_{\min}}{f_{\max} - f_{\min}}\) |
| standardization | \(\dfrac{f_i - \bar f}{\sqrt{\nu}}\) |
| clipping | \(\operatorname{sign}(f_i)\min\{b, \lvert f_i \rvert\}\) |
| sigmoidal | \(\dfrac{1}{1 + \exp(b f_i)}\) |
| logarithmic | \(\log(b + f_i)\) |

- **Centering** makes the average 0.
- **Unit range** says how far along \(f_i\) is, from the smallest value (0) to the largest (1). Use \(2 \cdot (\cdot) - 1\) for \([-1, 1]\).
- **Standardization** counts standard deviations from the average, where \(\nu = \frac1m \sum_i (f_i - \bar f)^2\) (Greek “nu”) is the empirical variance. The result has average 0 and variance 1.
- **Clipping** cuts values beyond \(\pm b\) back to \(\pm b\), for a threshold \(b > 0\) you choose.
- The **sigmoid** is a soft clipping: almost linear near 0, flat far out. \(b\) sets the steepness, and with \(b < 0\) the output grows with \(f_i\) from 0 to 1.
- The **logarithm** turns equal ratios into equal steps. \(b > 0\), often 1, keeps the argument positive when \(f_i = 0\). It suits **counting features**, such as how often a word appears: 0 against 1 matters far more than 1,000 against 1,001, and the base only rescales.

::: fold The six lengths through every row
Centering is shown in thousands of bytes, clipping at \(b = 5{,}000\), the sigmoid with \(b = -1/1000\), the logarithm in base 10 with \(b = 1\).

```python
from math import exp, log10

f = [120, 450, 800, 2300, 5100, 900_000]
m = len(f)
mean = sum(f) / m
nu = sum((fi - mean) ** 2 for fi in f) / m
lo, hi = min(f), max(f)
show = lambda name, g: print(name, [round(g(fi), 2) for fi in f])
show("center", lambda fi: (fi - mean) / 1000)
show("unit", lambda fi: (fi - lo) / (hi - lo))
show("standard", lambda fi: (fi - mean) / nu ** 0.5)
sign = lambda t: 1 if t > 0 else -1
show("clip", lambda fi: sign(fi) * min(5000, abs(fi)))
show("sigmoid", lambda fi: 1 / (1 + exp(-fi / 1000)))
show("log", lambda fi: log10(1 + fi))
```

It prints:

```
center [-151.34, -151.01, -150.66, -149.16, -146.36, 748.54]
unit [0.0, 0.0, 0.0, 0.0, 0.01, 1.0]
standard [-0.45, -0.45, -0.45, -0.45, -0.44, 2.24]
clip [120, 450, 800, 2300, 5000, 5000]
sigmoid [0.53, 0.61, 0.69, 0.91, 0.99, 1.0]
log [2.08, 2.65, 2.9, 3.36, 3.71, 5.95]
```

Unit range and standardization let the big message set the scale, so the ordinary five nearly coincide.
:::

These transform each feature using only its own values. Sometimes the constants should depend on all of them together: for instance, scale every feature vector so that the average of a norm, say \(\frac1m\sum_i\|\mathbf x_i\|\), becomes 1.

### Let the data build the features

Selection keeps some of the given features, and transformation reshapes them one at a time. **Feature learning** goes further: it learns a whole map \(\psi\) from messages (or images, or sounds) to vectors in \(\mathbb R^k\), so that something simple, usually a linear predictor, works on top. You’ve seen hand-built maps (lesson 9b’s polynomial features, lesson 16’s embeddings), and lesson 20’s networks learned one from labels. The methods here build \(\psi\) without labels, and no free lunch applies again: they can only succeed by assuming something about the distribution.

Your filter already uses the simplest representation, the **bag of words**: a vector in \(\{0,1\}^k\) with a 1 in position \(i\) exactly when word \(i\) of a dictionary of \(k\) words appears. But what’s a “word” in a photo of a face? Raw pixels serve a linear predictor badly. You’d like “there is an eye here”, and you’d like the data to tell you which visual words exist. That is **dictionary learning**.

A first idea is to use clustering (lesson 22): send each instance to one of \(k\) clusters and let \(\psi(x)\) have a single 1, in the cluster’s position. What can a linear predictor do then? Only one thing per cluster: **every instance in a cluster gets the same value.**

::: fold Why, and the auto-encoder with its k-means example
For any weights \(\mathbf w\), \(\langle \mathbf w, \psi(x)\rangle = \sum_{i=1}^k w_i \mathbb 1[c(x) = i] = w_{c(x)}\), where \(c(x)\) is the cluster of \(x\) and \(\mathbb 1[\cdot]\) is 1 when true: exactly one term survives. With k-means, which sends each instance to its nearest center, that’s a piecewise constant predictor over the regions nearest each center.

An **auto-encoder** is a pair of functions, an **encoder** \(\psi : \mathbb R^d \to \mathbb R^k\) that turns an instance into a code and a **decoder** \(\phi : \mathbb R^k \to \mathbb R^d\) that turns the code back, learned so that the trip gets you close to where you started:

::: formula
\[ \part{sum}{\sum_{i=1}^m} \part{miss}{\big\| \mathbf x_i - \part{rec}{\phi(\part{code}{\psi(\mathbf x_i)})} \big\|^2} \ \ \text{is small.} \]

```python
xs = [(2.1, 4), (2.4, 5), (2.0, 6), (3.6, 0), (3.9, 1), (3.5, 0)]
mus = [(2.2, 5.0), (3.7, 0.3)]
dist2 = lambda a, b: sum((p - q) ** 2 for p, q in zip(a, b))

def psi(x):
    c = min(range(len(mus)), key=lambda i: dist2(x, mus[i]))
    return [1 if i == c else 0 for i in range(len(mus))]

def phi(v):
    return tuple(sum(v[i] * mus[i][k] for i in range(len(mus)))
                 for k in range(2))

print([psi(x) for x in xs])
total = <<sum|sum>>(<<miss|dist2(x, <<rec|phi(<<code|psi(x)>>)>>)>> for x in xs)
print(round(total, 2))
w = [0.9, -0.8]
print([sum(wi * vi for wi, vi in zip(w, psi(x))) for x in xs])
```

```text
[[1, 0], [1, 0], [1, 0], [0, 1], [0, 1], [0, 1]]
2.85
[0.9, 0.9, 0.9, -0.8, -0.8, -0.8]
```

- code: The code of instance \(i\). Six messages here, each a base-10 logarithm of its length and its number of bangs, with two centers.
  Here: message 1 gets \([1, 0]\).
- rec: The reconstruction: decode the code.
  Here: the center itself.
- miss: The squared distance between an instance and its reconstruction.
  Here: from each message to its center.
- sum: Add this **reconstruction error** over the training instances.
  Here: 2.85 in all.
- all: An auto-encoder learns a code from which the instances can be rebuilt.
  Here: two centers rebuild six messages well, and the last line shows a linear predictor constant on each cluster.
:::

[[diagram:autoencoder]]

Without restrictions this is trivial: take \(k = d\), both maps the identity, and the error is 0 with nothing learned. So the pair must be restricted. **PCA** (lesson 23a) keeps \(k < d\) (it called it \(n\)) and makes both maps matrices: its compression matrix \(W\) is the encoder and its recovery matrix \(U\) the decoder, and the best pair has the top \(k\) principal components as the columns of \(U\), with \(W = U^\top\). **k-means** allows any \(k\), even \(k > d\): the encoder returns the indicator of the nearest of \(k\) centers \(\boldsymbol\mu_1, \dots, \boldsymbol\mu_k\), and the decoder \(\phi(\mathbf v) = \sum_i v_i\boldsymbol\mu_i\) returns that center. So the reconstruction error, with the centers chosen to make it smallest, is exactly lesson 22’s k-means cost. (That puts each center at the average of its group. The program’s centers are rounded, which is why it says 2.85 where the cost is 2.84.)
:::

What lets k-means use more centers than dimensions without becoming trivial is that its codes are **sparse**, with a single nonzero entry. Allow a few, and you have **sparse coding**: keep the centers as a fixed **dictionary** \(\boldsymbol\mu_1, \dots, \boldsymbol\mu_k\), decode with \(\phi(\mathbf v) = \sum_i v_i\boldsymbol\mu_i\), and describe each instance with at most \(s\) dictionary vectors.

::: fold Sparse coding, worked, and what’s hard about it
::: formula
\[ \psi(\mathbf x) = \part{best}{\operatorname*{argmin}_{\mathbf v \in \mathbb R^k}} \part{miss}{\big\| \mathbf x - \phi(\mathbf v) \big\|^2} \ \ \text{subject to} \ \ \part{few}{\|\mathbf v\|_0 \le s} \]

```python
mus = [(1.0, 0.0), (0.0, 1.0), (0.7, 0.7)]
x = (0.9, 0.5)
dot = lambda a, b: sum(p * q for p, q in zip(a, b))

def err(pair, coeffs):
    rec = [sum(c * mus[i][k] for c, i in zip(coeffs, pair))
           for k in range(2)]
    off = [p - q for p, q in zip(x, rec)]
    return <<miss|dot(off, off)>>

options = []
for i in range(3):                      # <<few|one vector>>
    c = dot(x, mus[i]) / dot(mus[i], mus[i])
    options.append((err((i,), (c,)), i + 1, round(c, 4)))
    print("s=1", i + 1, round(c, 4), round(err((i,), (c,)), 4))
print("best", <<best|min(options)>>[1:])
print("s=2", 1, 2, err((0, 1), (0.9, 0.5)))
```

```text
s=1 1 0.9 0.25
s=1 2 0.5 0.81
s=1 3 1.0 0.08
best (3, 1.0)
s=2 1 2 0.0
```

- miss: How far the described instance \(\phi(\mathbf v)\) is from \(\mathbf x\).
  Here: with one vector, its best coefficient is \(\langle \mathbf x, \boldsymbol\mu_i\rangle/\|\boldsymbol\mu_i\|^2\).
- few: \(\mathbf v\) may use at most \(s\) dictionary vectors.
  Here: \(s = 1\).
- best: Among those codes, take the closest description.
  Here: \(\boldsymbol\mu_3 = (0.7, 0.7)\), with error 0.08. With \(s = 2\), the first two vectors rebuild \(\mathbf x\) exactly.
- all: Describe each instance as well as you can with at most \(s\) dictionary vectors.
  Here: one leaves at least 0.08, two leave none.
:::

With \(s = 1\) and codes restricted to indicators (one entry equal to 1), this is the k-means encoder: the best single center is the nearest. For larger \(s\) the encoder faces the same hard problem as feature selection, once per instance (it *is* feature selection, with the dictionary vectors as columns). So in practice the constraint becomes the \(\ell_1\) price, \(\psi(\mathbf x) = \operatorname{argmin}_{\mathbf v}\big(\|\mathbf x - \phi(\mathbf v)\|^2 + \lambda\|\mathbf v\|_1\big)\): a LASSO per instance, sparse for the reason soft thresholding explains.

Learning the dictionary itself, choosing the \(\boldsymbol\mu_i\) to make the total reconstruction error small, stays hard, just as minimizing the k-means cost is NP-hard (lesson 22). In practice it’s attacked with heuristics that alternate, like k-means: fix the dictionary and find the codes, then fix the codes and refit the dictionary. An auto-encoder whose two maps are lesson 20’s neural networks, trained by SGD on the reconstruction error, is where much of the modern work on learned features lives.
:::

### Build the selectors yourself

Using only the standard library, implement these five. `X` is a list of rows (one per message), `y` the labels, and `ls_loss(X, y, I)` the total square loss of the least-squares fit on the columns in `I`, without intercept (put a constant column in `X` if you want one, as lesson 9a did). The data is the eight-message world, with a noise column added.

```python
y     = [1, 1, 1, 1, -1, -1, -1, -1]
link  = [1, -1, 1, -1, 1, -1, 1, -1]
old   = [0, 1, 0, 1, -1, 0, -1, 0]
bangs = [1, 1, 1, -1, -1, -1, -1, 1]
noise = [1, 1, -1, -1, -1, 1, 1, -1]
X = [list(row) for row in zip(link, old, bangs, noise)]

def ls_loss(X, y, I): ...
def pearson_filter(X, y, k): ...
def forward_greedy(X, y, k): ...
def omp(X, y, k): ...
def backward_elimination(X, y, k): ...
def lasso_cd(X, y, lam, sweeps=500): ...

if __name__ == "__main__":
    assert pearson_filter(X, y, 2) == [1, 2]
    assert forward_greedy(X, y, 2) == [1, 0]
    for k in (1, 2, 3):
        assert omp(X, y, k) == forward_greedy(X, y, k)
    assert sorted(backward_elimination(X, y, 2)) == [0, 1]
    assert ls_loss(X, y, [1, 2]) > 3.4
    assert ls_loss(X, y, [0, 1]) < 1e-9
    assert lasso_cd(X, y, 0.5) == [0.0, 0.0, 0.0, 0.0]
    w = lasso_cd(X, y, 0.2)
    assert w[3] == 0.0 and w[1] > w[0] > 0
    print("all asserts pass")
```

1. Implement `ls_loss` by solving lesson 9b’s normal equations with Gaussian elimination. Break ties in every selector by the smaller index, and return the filter method’s choice sorted.
2. Make all the asserts pass. Then explain the `lasso_cd(X, y, 0.5)` line: why is 0.5 exactly the price at which every weight dies? (Look at \(\langle X_j, \mathbf y\rangle/m\) for each feature.)
3. Time `forward_greedy` and `omp` on random data with \(m = 200\) and \(d = 50, 100, 200\), and see whether the ratio grows the way the costs predict.

::: broccoli
If `omp` and `forward_greedy` disagree, check that you divided each new basis vector by its length before you stored it. (Where two candidates tie at no gain at all, they may also differ: OMP skips a column with no new part.)
:::

::: fold One solution
```python
def dot(a, b): return sum(p * q for p, q in zip(a, b))
def col(X, j): return [row[j] for row in X]

def solve(A, b):
    n = len(b)
    M = [row + [v] for row, v in zip(A, b)]
    pivots, r = [], 0
    for c in range(n):
        p = max(range(r, n), key=lambda i: abs(M[i][c]),
                default=r)
        if r >= n or abs(M[p][c]) < 1e-10:
            continue
        M[r], M[p] = M[p], M[r]
        for i in range(n):
            if i != r:
                f = M[i][c] / M[r][c]
                M[i] = [a - f * q for a, q in zip(M[i], M[r])]
        pivots.append((r, c))
        r += 1
    w = [0.0] * n
    for r, c in pivots:
        w[c] = M[r][n] / M[r][c]
    return w

def ls_loss(X, y, I):
    cols = [col(X, j) for j in I]
    w = solve([[dot(a, b) for b in cols] for a in cols],
              [dot(a, y) for a in cols])
    return sum((sum(wj * c[i] for wj, c in zip(w, cols)) - t) ** 2
               for i, t in enumerate(y))

def rho(v, y):
    n = len(v)
    a = [p - sum(v) / n for p in v]
    b = [q - sum(y) / n for q in y]
    return dot(a, b) / (dot(a, a) * dot(b, b)) ** 0.5

def pearson_filter(X, y, k):
    order = sorted(range(len(X[0])),
                   key=lambda j: (
                       -round(abs(rho(col(X, j), y)), 9), j))
    return sorted(order[:k])

def forward_greedy(X, y, k):
    I = []
    for _ in range(k):
        rest = [j for j in range(len(X[0])) if j not in I]
        I.append(min(rest, key=lambda j:
                     (round(ls_loss(X, y, I + [j]), 9), j)))
    return I

def omp(X, y, k):
    I, V = [], []
    for _ in range(k):
        best = None
        for j in range(len(X[0])):
            if j in I:
                continue
            u = col(X, j)
            for v in V:
                s = dot(v, u)
                u = [a - s * b for a, b in zip(u, v)]
            n = dot(u, u)
            if n < 1e-10:
                continue
            score = round(dot(u, y) ** 2 / n, 9)
            if best is None or score > best[0]:
                best = (score, j, [a / n ** 0.5 for a in u])
        if best is None:
            break
        I.append(best[1])
        V.append(best[2])
    return I

def backward_elimination(X, y, k):
    I = list(range(len(X[0])))
    while len(I) > k:
        drop = min(I, key=lambda i:
                   (round(ls_loss(
                       X, y, [j for j in I if j != i]), 9), i))
        I.remove(drop)
    return I

def lasso_cd(X, y, lam, sweeps=500):
    m, d = len(y), len(X[0])
    cols = [col(X, j) for j in range(d)]
    w, r = [0.0] * d, y[:]
    for _ in range(sweeps):
        for j, c in enumerate(cols):
            r = [a + w[j] * b for a, b in zip(r, c)]
            corr = dot(c, r) / m
            shrunk = max(abs(corr) - lam, 0.0)
            sign = 1 if corr > 0 else -1
            w[j] = sign * shrunk / (dot(c, c) / m) + 0.0
            r = [a - w[j] * b for a, b in zip(r, c)]
    return w

y     = [1, 1, 1, 1, -1, -1, -1, -1]
link  = [1, -1, 1, -1, 1, -1, 1, -1]
old   = [0, 1, 0, 1, -1, 0, -1, 0]
bangs = [1, 1, 1, -1, -1, -1, -1, 1]
noise = [1, 1, -1, -1, -1, 1, 1, -1]
X = [list(row) for row in zip(link, old, bangs, noise)]

same = [omp(X, y, k) == forward_greedy(X, y, k)
        for k in (1, 2, 3)]
print(pearson_filter(X, y, 2), forward_greedy(X, y, 2), same)
print(sorted(backward_elimination(X, y, 2)),
      round(ls_loss(X, y, [1, 2]), 4),
      round(ls_loss(X, y, [0, 1]), 4))
w = lasso_cd(X, y, 0.2)
print(lasso_cd(X, y, 0.5), [round(v, 3) for v in w])
```

It prints `[1, 2] [1, 0] [True, True, True]`, `[0, 1] 3.4286 0.0` and `[0.0, 0.0, 0.0, 0.0] [0.133, 0.667, 0.133, 0.0]`.

The price 0.5 is the largest \(|\langle X_j, \mathbf y\rangle|/m\), reached by old and bangs (\(4/8\)). Concept check 1 proves why that’s the point where everything dies.
:::

### What people get wrong

**“A feature with zero correlation is useless.”** It says only that the best line in that feature *alone* is flat. Link has correlation exactly 0, and with old it predicts every label.

**“The squared price also selects features, just more gently.”** It shrinks weights and doesn’t zero them: at evidence 0.1 and \(\lambda = 0.15\) it keeps 0.077 where the \(\ell_1\) price gives exactly 0.

**“Normalization is cosmetic: the information is the same.”** For a learner with a fixed taste (ridge’s for short weight vectors, a filter class with fixed signs and thresholds), units decide what it can afford: ridge went from a true risk of 0.1 to about \(10^{-5}\), and clipping took a linear predictor from 0.96 to 0.

**“Unit range is the safe default.”** One outlier sets the range and squashes everything else next to 0. With heavy tails, clip or take the logarithm first.

**“99% training accuracy with all 20,000 words, so it’s good.”** With all the features in play, the margin is 3.7: that accuracy certifies nothing. Four well-chosen features with a worse training error can carry a real promise.

### Concept check

Write your answers down, with your reasoning, before you open them.

1. In the build-it challenge, `lasso_cd(X, y, 0.5)` returns all zeros, and 0.5 is the largest \(|\langle X_j, \mathbf y\rangle|/m\). Prove that for \(F(\mathbf w) = g(\mathbf w) + \lambda\|\mathbf w\|_1\), with \(g(\mathbf w) = \frac1{2m}\|X\mathbf w - \mathbf y\|^2\), the vector \(\mathbf 0\) is a minimizer whenever \(\lambda \ge \max_j |\langle X_j, \mathbf y\rangle|/m\). (Hint: use lesson 12a’s tangent inequality for the convex \(g\), and compute \(\nabla g(\mathbf 0)\).) What happens just below that price?

::: fold Check your answer to question 1
\(\nabla g(\mathbf 0) = -\frac1m X^\top\mathbf y\), so the \(j\)-th partial derivative is \(-\langle X_j, \mathbf y\rangle/m\). The tangent inequality gives \(g(\mathbf w) \ge g(\mathbf 0) + \langle \nabla g(\mathbf 0), \mathbf w\rangle\). So

\(F(\mathbf w) \ge g(\mathbf 0) + \sum_j \Big(\lambda|w_j| - \tfrac{\langle X_j, \mathbf y\rangle}{m}w_j\Big) \ge g(\mathbf 0) + \sum_j \Big(\lambda - \tfrac{|\langle X_j, \mathbf y\rangle|}{m}\Big)|w_j| \ge g(\mathbf 0) = F(\mathbf 0).\)

The bound has to hold for every coordinate at once. Just below the largest value (0.5 here, reached by old and bangs), moving those coordinates from 0 lowers \(F\): along \(+\mathbf e_j\) its one-sided derivative is \(\lambda - 0.5 < 0\), so \(\mathbf 0\) is no longer a minimizer.
:::

2. In the proof that OMP picks what forward greedy picks, find the exact step that uses \(V^\top V = I\). Suppose a buggy implementation keeps the chosen columns themselves as \(V\), without making them orthonormal, and computes \(\mathbf u_j = X_j - VV^\top X_j\). Which step breaks, and why can’t the cross term be dropped?

::: fold Check your answer to question 2
It’s the step where the cross term loses \(\boldsymbol\theta\): \(\langle \mathbf u, V\boldsymbol\theta\rangle = \langle V^\top\mathbf u, \boldsymbol\theta\rangle\), and \(V^\top\mathbf u = V^\top X_j - (V^\top V)V^\top X_j = \mathbf 0\) only if \(V^\top V = I\). With \(V = X_2\) and \(\|X_2\|^2 = 10\), \(VV^\top X_j\) is ten times the projection, so \(\mathbf u\) isn’t orthogonal to the chosen column. The term \(2\alpha\langle \mathbf u, V\boldsymbol\theta\rangle\) ties \(\alpha\) to \(\boldsymbol\theta\), the minimum doesn’t split, the score no longer equals the drop in loss, and the program can pick a different feature from forward greedy. (The first step, that both sets of columns build the same things, still holds.)
:::

3. Take the clipping example with \(a = 4\). Compute \(w^\star\) and \(L_{\mathcal D}(w^\star)\) on the raw feature, as fractions, and the risk after clipping. Then describe a distribution of the same shape where clipping at 1 makes the best linear predictor *worse*. What was clipping betting on?

::: fold Check your answer to question 3
\(w^\star = 7/19 \approx 0.368\) and \(L_{\mathcal D}(w^\star) = 27/76 \approx 0.355\) (square loss, no half). After clipping, 0. To hurt, let the size carry the answer: \(y = x\), with \(x = 1\) with probability \(3/4\) and \(x = 4\) with probability \(1/4\). The raw weight \(w = 1\) has risk 0. After clipping, \(x\) is always 1, the best \(w\) is \(\mathbb E[y] = 7/4\), and the risk is the variance of \(y\), \(27/16\). Clipping bets that values past the threshold say nothing more than the threshold itself.
:::

### Problems

Try each one for a while before you open a hint.

1. **Centering is free.** Prove that for any \(\mathbf v, \mathbf y \in \mathbb R^m\),
\(\min_{a, b \in \mathbb R} \frac1m\|a\mathbf v + b - \mathbf y\|^2 = \min_{a, b \in \mathbb R} \frac1m\|a(\mathbf v - \bar v) + b - (\mathbf y - \bar y)\|^2.\)

::: fold Hint for problem 1
Show each side is at most the other: from a minimizer of one, build a pair \((a, b)\) for the other with the same value. Keep the slope and let the intercept absorb the shifts.
:::

::: fold Solution to problem 1
Let \((a^*, b^*)\) minimize the left side, and take \(a = a^*\), \(b = b^* + a^*\bar v - \bar y\) on the right. Coordinate by coordinate, \(a^*(v_i - \bar v) + b - (y_i - \bar y) = a^* v_i + b^* - y_i\), so the right side’s minimum is at most the left’s. For the other direction, from a minimizer \((a', b')\) on the right take \(b = b' - a'\bar v + \bar y\). Both sides are convex quadratics bounded below, so their minima are attained (or argue with infima).
:::

2. **AdaBoost is a greedy selection.** Let \(h_1, \dots, h_d\) be hypotheses with values in \(\{\pm1\}\), and let \(f_{\mathbf w} = \sum_j w_jh_j\) and \(R(\mathbf w) = \log\sum_{i=1}^m\exp(-y_if_{\mathbf w}(x_i))\).
   - First show why a finite list is enough: if \(\mathcal H\) has finite VC dimension, then for fixed \(x_1, \dots, x_m\) there are \(d\) hypotheses \(h_1, \dots, h_d \in \mathcal H\) such that every \(h \in \mathcal H\) agrees on all \(m\) points with one of them.
   - With \(D_i = \exp(-y_if_{\mathbf w}(x_i))/Z\), where \(Z\) makes \(D\) sum to 1, show \(\partial R/\partial w_j = -\sum_iD_iy_ih_j(x_i)\), and that this is \(2\varepsilon_j - 1\), with \(\varepsilon_j = \sum_iD_i\mathbb 1[h_j(x_i) \ne y_i]\) the weighted error of \(h_j\). Conclude that if \(\varepsilon_j \le \tfrac12 - \gamma\), the slope along \(j\) has absolute value at least \(2\gamma\), so the steepest-coordinate rule picks a hypothesis with small weighted error, or one whose negation has, which is what AdaBoost asks of its weak learner.
   - Show that one round of AdaBoost, as in lesson 10a, lowers \(R\) by at least \(-\log\sqrt{1 - 4\gamma^2}\).

::: fold Hint for problem 2
For the first part, count the ways \(\mathcal H\) can label \(x_1, \dots, x_m\) (lesson 6b). For \(\pm1\) values, \(y_ih_j(x_i) = 1 - 2\,\mathbb 1[h_j(x_i) \ne y_i]\). For the last part, find the factor by which one round multiplies the sum inside the logarithm.
:::

::: fold Solution to problem 2
**Finite list.** By Sauer’s lemma (lesson 6b) the number of different labellings of \(x_1, \dots, x_m\) by \(\mathcal H\) is finite (at most \((em/\mathrm{VC})^{\mathrm{VC}}\) once \(m\) exceeds the VC dimension, and never more than \(2^m\)). Take one hypothesis per labelling.

**The slope.** Write \(Z = \sum_i e^{-y_if_{\mathbf w}(x_i)}\), so \(R = \log Z\). Each term of \(Z\) brings down a factor \(-y_ih_j(x_i)\) when you differentiate it in \(w_j\), and dividing by \(Z\) turns the terms into the \(D_i\). So \(\partial R/\partial w_j = -\sum_iD_iy_ih_j(x_i)\). Using \(y_ih_j(x_i) = 1 - 2\,\mathbb 1[h_j(x_i) \ne y_i]\) and \(\sum_iD_i = 1\), this is \(-(1 - 2\varepsilon_j) = 2\varepsilon_j - 1\). If \(\varepsilon_j \le \tfrac12 - \gamma\), it is at most \(-2\gamma\), so its size is at least \(2\gamma\).

**One round.** AdaBoost adds \(w_t = \frac12\log(1/\varepsilon_t - 1)\) to the chosen coordinate, with \(\varepsilon_t\) the weighted error of \(h_t\). Then \(R(\mathbf w^{(t+1)}) - R(\mathbf w^{(t)}) = \log\sum_iD_i^{(t)}e^{-w_ty_ih_t(x_i)} = \log\big(2\sqrt{\varepsilon_t(1 - \varepsilon_t)}\big)\), lesson 10a’s normalizer step. For \(\varepsilon_t \le \tfrac12 - \gamma\), \(2\sqrt{\varepsilon_t(1 - \varepsilon_t)} \le \sqrt{1 - 4\gamma^2}\).
:::
