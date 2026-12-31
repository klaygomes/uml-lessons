# SGD Variants and Faster Rates

## The filter she didn’t sign

The auditor lays two sheets on your desk: the certificate she signed in [lesson 13b](../../13b-strong-convexity/3-page/3-page.html), and a description of [last lesson](../../14a-gradient-descent/3-page/3-page.html)’s shiny streaming filter. “These,” she says, “are not the same learner.”

::: talk
**Auditor:** Your streaming filter. Certified on which mail?

**You:** On mail that hasn’t arrived yet. On average, its true risk ends close to the best in the class.

**Auditor:** From a stream nobody kept. I can’t rerun that. The team keeps two million labelled messages on file, and what I signed is the lowest point of one function of **those**: how badly the weights fit the file, plus a price for their length.

**You:** The lowest point of that isn’t the best possible filter for tomorrow’s mail either.

**Auditor:** No. But it’s what I signed. Show me how close you land to it: a number, on average, 0.05 or less.

**You:** So a height above the bottom of your bowl, not a risk on fresh mail.

**Auditor:** Exactly that.
:::

Her function is the **regularized objective** of [lesson 13a](../../13a-stability/3-page/3-page.html), with the price set at \(\lambda = 0.01\). The exact solver takes six hours. She’ll take any filter within 0.05 of the minimum, on average over your program’s random choices.

Looping over a file breaks last lesson’s promise about the true risk. Here you only want the bottom of one fixed function, and that’s a different game. **Can a walk that reads one message per step reach the bottom of her bowl, and can you put a ceiling on how far off it lands?**

It can, far faster than last lesson’s ceiling suggests, and the reason is the price.

::: fold The toolkit from last lesson, one line each
- **Messages and weights.** A message is two scores \(\mathbf x = (x_1, x_2)\), for “free” and “meeting”, and a label \(y\): \(+1\) junk, \(-1\) keep. A filter is a weight vector \(\mathbf w\). The **signed score** \(y\langle \mathbf w, \mathbf x \rangle\) is positive when the filter is right.
- **Hinge loss.** \(\max\{0, 1 - y\langle \mathbf w, \mathbf x \rangle\}\). Its average over a file \(S\) is the training loss \(L_S\); its expected value on the next message is the true risk \(L_{\mathcal D}\).
- **Speed limit.** \(f\) is **\(\rho\)-Lipschitz** when \(|f(\mathbf u) - f(\mathbf w)| \le \rho\|\mathbf u - \mathbf w\|\). A convex \(f\) on all of \(\mathbb R^d\) is \(\rho\)-Lipschitz exactly when no subgradient is longer than \(\rho\). Every message here has \(\|\mathbf x\| \le 1\), so the hinge has \(\rho = 1\).
- **Subgradient.** \(\mathbf v \in \partial f(\mathbf w)\) when \(f(\mathbf u) \ge f(\mathbf w) + \langle \mathbf u - \mathbf w, \mathbf v \rangle\) for every \(\mathbf u\). For the hinge: \(\mathbf 0\) if the signed score is at least 1, and \(-y\mathbf x\) otherwise.
- **SGD.** Start at \(\mathbf w^{(1)} = \mathbf 0\), update \(\mathbf w^{(t+1)} = \mathbf w^{(t)} - \eta \mathbf v_t\) with a random \(\mathbf v_t\) that is, on average given where you stand, a subgradient, and return the average iterate \(\bar{\mathbf w}\).
- **Jensen.** For convex \(f\), \(f(\bar{\mathbf w}) \le \frac1T \sum_t f(\mathbf w^{(t)})\).
- **The guarantee.** If \(f\) is convex, \(\|\mathbf v_t\| \le \rho\) and the target \(\mathbf w^\star\) is the best point with \(\|\mathbf w\| \le B\), then \(\mathbb E[f(\bar{\mathbf w})] - f(\mathbf w^\star) \le B^2/(2\eta T) + \eta\rho^2/2\), the timid term plus the noise term. That is \(B\rho/\sqrt T\) at \(\eta = B/(\rho\sqrt T)\).
- **Fresh mail.** A convex-Lipschitz-bounded problem ([lesson 12b](../../12b-convex-learnability/3-page/3-page.html)) whose loss is convex and \(\rho\)-Lipschitz for all weights in \(\mathbb R^d\), as the hinge is, is learned, on average, to within \(\varepsilon\) of the best in \(\mathcal H\) from \(T \ge B^2\rho^2/\varepsilon^2\) fresh examples with \(\eta = B/(\rho\sqrt T)\). With the limit only inside \(\mathcal H\), also project each step onto the closest point of \(\mathcal H\) and pick subgradients no longer than \(\rho\).

And the identity under the guarantee, which this lesson leans on again. A step’s **progress** \(\langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle\) is how much of the move points at the target:

\[ \begin{aligned} &\langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle \\ &\quad = \frac{1}{2\eta} \Big( \|\mathbf w^{(t)} - \mathbf w^\star\|^2 \\ &\qquad\quad - \|\mathbf w^{(t+1)} - \mathbf w^\star\|^2 \Big) \\ &\qquad + \frac\eta2 \|\mathbf v_t\|^2. \end{aligned} \]
Tip: A step’s progress is its drop in squared distance to the target, over twice the step size, plus a charge for the step’s length.

Here it is on the first noisy step of last lesson (junk message B, \(\eta = 0.5\), the hinge risk’s lowest point as the target):

```python
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
sub = lambda u, v: (u[0] - v[0], u[1] - v[1])
sq = lambda u: dot(u, u)
eta, w_star = 0.5, (15 / 7, -65 / 28)
w1, v1 = (0.0, 0.0), (-0.6, -0.6)
w2 = sub(w1, (eta * v1[0], eta * v1[1]))
a1, a2 = sq(sub(w1, w_star)), sq(sub(w2, w_star))
progress = dot(sub(w1, w_star), v1)
print(round(a1, 4), round(a2, 4))
print(round(progress, 4),
      round((a1 - a2) / (2 * eta) + eta / 2 * sq(v1), 4))
```

It prints `9.9809 10.268`, then `-0.1071 -0.1071`. That step moved away from the target, and the identity holds anyway.
:::

## Her bowl, with six messages

Shrink her file to the six kinds of message you already know, and set \(\lambda = 0.1\) to make the numbers friendly. (Hers is 0.01, and her nightly jobs try others. The shape of the function is the same.)

| | \(x_1\) | \(x_2\) | \(y\) |
|---|---|---|---|
| A | 0.8 | 0.2 | junk |
| B | 0.6 | 0.6 | junk |
| C | 0.9 | 0.4 | junk |
| D | 0.1 | 0.9 | keep |
| E | 0.4 | 0.8 | keep |
| F | 0.7 | 0.3 | keep |

The function she cares about has two parts. There’s the fit, and there’s a charge for long weights. Lesson 13a charged \(\lambda\|\mathbf w\|^2\); here we charge half of that, which only changes what we call \(\lambda\) and saves a factor of 2 all day.

::: formula
\[ \part{f}{f(\mathbf w)} = \part{price}{\frac\lambda2 \|\mathbf w\|^2} + \part{fit}{L_S(\mathbf w)}. \]

```python
S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
lam, w = 0.1, (1.0, -1.0)
<<fit|L_S = sum(max(0, 1 - y * dot(w, x)) for x, y in S) / 6>>
<<price|price = lam / 2 * dot(w, w)>>
<<f|print(round(price, 4), round(L_S, 4), round(price + L_S, 4))>>
```

```text
0.1 0.6833 0.7833
```

- fit: The training loss: the average hinge loss over the messages on file.
  Here: 0.6833 at \(\mathbf w = (1, -1)\).
- price: A bowl sitting at zero. \(\lambda\) (lambda) says how steep it is.
  Here: \(0.05 \cdot 2 = 0.1\).
- f: The height of her landscape at \(\mathbf w\). The bottom of it is what she wants.
  Here: \(0.7833\). The lowest point, \((11/7, -9/7)\), sits at about \(0.7466\).
- all: **Fit the file, and pay for the length of your weights.**
:::

Now the random arrow. A drawn message gives the hinge’s arrow \(\mathbf v\), as last time: \(\mathbf 0\) if the signed score is at least 1, and \(-y\mathbf x\) if not. The price’s slope, \(\lambda\mathbf w\), needs no draw. So the whole step follows \(\lambda\mathbf w + \mathbf v\).

**On average, given where you stand, \(\lambda\mathbf w + \mathbf v\) is a subgradient of her function.** That’s all a walk needs to be called SGD.

::: fold Why the average arrow is a subgradient of the whole function
Draw \(z\) uniformly from \(S = (z_1, \dots, z_m)\) and take \(\mathbf v_t \in \partial \ell(\mathbf w^{(t)}, z)\) by a fixed rule, such as the hinge rule. Given the past, \(\mathbf w^{(t)}\) is fixed, and the mean of the step is \(\lambda\mathbf w^{(t)} + \frac1m \sum_{i=1}^m \mathbf v^{(i)}\), where \(\mathbf v^{(i)}\) is the rule’s subgradient for example \(z_i\).

For every \(\mathbf u\), each example gives \(\ell(\mathbf u, z_i) \ge \ell(\mathbf w^{(t)}, z_i) + \langle \mathbf u - \mathbf w^{(t)}, \mathbf v^{(i)} \rangle\). Averaging over \(i\) says the same about \(L_S\) with the averaged subgradient. The price is convex and differentiable with gradient \(\lambda\mathbf w\), so \(\frac\lambda2\|\mathbf u\|^2 \ge \frac\lambda2\|\mathbf w^{(t)}\|^2 + \langle \mathbf u - \mathbf w^{(t)}, \lambda\mathbf w^{(t)} \rangle\). Add the two inequalities: the sum of the subgradients is a subgradient of the sum. \(\blacksquare\)
:::

## Big steps first

Last lesson used one step size, fixed before the first message. This walk uses a different one at every step:

\[ \eta_t = \frac{1}{\lambda t}. \]
Tip: The step size at step t: large at the start, then one half of that, one third, and so on. The price λ sets the scale.

The sequence of step sizes is called a **schedule**. With \(\lambda = 0.1\) this one goes 10, 5, 3.33, 2.5, and by step 1,000 it’s down to 0.01. You start at \(\mathbf w^{(1)} = \mathbf 0\), and the first draw is junk message B.

::: guess
B has signed score 0 at the start, so \(\mathbf v_1 = (-0.6, -0.6)\), and the price has no slope at \(\mathbf 0\). With \(\eta_1 = 10\), where does the first step put you?

- At \((0.3, 0.3)\), like last lesson: That was a step size of 0.5. This one is twenty times bigger.
+ At \((6, 6)\): Yes. Ten times \((0.6, 0.6)\).
- At \((0.06, 0.06)\): You multiplied by \(\lambda\). The step size is \(1/(\lambda t)\), with \(\lambda\) underneath.

---

You land at \((6, 6)\). Her function there is **7.3**. At the start it was 1. One message in, you’re seven times worse than a filter that does nothing at all.

:::

Would you ship that? Me neither. Stay with it for one more step.

::: pencil
The second draw is E, the coffee at the meeting: \((0.4, 0.8)\), keep. The step size is now 5. Where do you go from \((6, 6)\)? Remember the price’s own slope, \(\lambda\mathbf w\).

:::: answer Check your answer
E scores 7.2 and it’s keep, so \(\mathbf v_2 = (0.4, 0.8)\). The price adds \(0.1 \cdot (6, 6) = (0.6, 0.6)\). The whole arrow is \((1.0, 1.4)\), and \((6, 6) - 5 \cdot (1.0, 1.4) = (1, -1)\).

That’s the point from the last section, where her function is 0.783. Two messages, and you’re 0.037 above the bottom.
::::
:::

The third draw is A, the FREE prize, and it takes you to \((10/3, 0)\), which the picture writes as \((3.3, 0)\). A bit further out again: it still bounces, just less.

[[diagram:walk]]

Why doesn’t the wild jump have to be undone? Put \(\eta_t = 1/(\lambda t)\) into one update and tidy up:

\[ \begin{aligned} \mathbf w^{(t+1)} &= \mathbf w^{(t)} - \frac{1}{\lambda t}\left( \lambda \mathbf w^{(t)} + \mathbf v_t \right) \\ &= \frac{t-1}{t}\,\mathbf w^{(t)} - \frac{1}{\lambda t}\,\mathbf v_t. \end{aligned} \]
Tip: The price’s slope shrinks your old weights to a share (t−1)/t of what they were, and then the new message’s arrow comes in with weight 1 over λt.

**Keep most of the old average, and mix in one new voter.** The first step keeps nothing, the second keeps half, the hundredth keeps 99 parts in 100. Start at \(\mathbf 0\), and after \(t\) steps this gives:

::: formula
\[ \part{next}{\mathbf w^{(t+1)}} = -\part{scale}{\frac{1}{\lambda t}} \part{sum}{\sum_{i=1}^{t} \mathbf v_i}. \]

```python
lam = 0.1
arrows = [(-0.6, -0.6), (0.4, 0.8), (-0.8, -0.2)]  # B, E, A
t = len(arrows)
<<sum|total = [sum(v[j] for v in arrows) for j in (0, 1)]>>
<<next|w = [-<<scale|1 / (lam * t)>> * total[j] for j in (0, 1)]>>
print([round(c, 3) for c in w])
```

```text
[3.333, -0.0]
```

- sum: Add up every message arrow drawn so far. The price’s slope is not in it.
  Here: B, E and A add to \((-1, 0)\).
- scale: One over \(\lambda t\).
  Here: \(1/0.3\).
- next: Where you stand after \(t\) steps.
  Here: \((10/3, 0)\), the third step again. (Python writes the zero with a minus.)
- all: **You stand at minus the average message arrow, divided by \(\lambda\).** Every arrow ever drawn has the same vote.
:::

So \((6, 6)\) was the first vote, and then it had to share the floor.

The walk can’t run away, either. The loss’s speed limit \(\rho\) is 1, because messages are scaled to length at most 1, so no message arrow is longer than 1. Their average isn’t either, so \(\lambda\mathbf w^{(t)}\) is never longer than \(\rho\). Add a fresh arrow and **no whole step is longer than \(2\rho\)**, twice the loss’s limit. Keep that in your pocket.

::: fold The unrolling, line by line, and a check
Take the one-line update from above and do the same to \(\mathbf w^{(t)}\) inside it:

\[ \mathbf w^{(t+1)} = \frac{t-1}{t}\left( \frac{t-2}{t-1}\mathbf w^{(t-1)} - \frac{1}{\lambda(t-1)}\mathbf v_{t-1} \right) - \frac{1}{\lambda t}\mathbf v_t. \]
Tip: The same update, written one step further back.

The factor \(\frac{t-1}{t}\) turns \(\frac{1}{\lambda(t-1)}\) into \(\frac{1}{\lambda t}\). Each further unrolling does the same, so every past arrow ends up with the weight \(\frac{1}{\lambda t}\), and it stops at \(\frac01 \mathbf w^{(1)} = \mathbf 0\):

\[ \mathbf w^{(t+1)} = -\frac{1}{\lambda t}\sum_{i=1}^t \mathbf v_i. \]
Tip: All the arrows so far, added with equal weights and turned around.

**The length of a step.** If the loss is \(\rho\)-Lipschitz, every \(\|\mathbf v_i\| \le \rho\). So for \(t \ge 2\), \(\|\lambda\mathbf w^{(t)}\| \le \frac1{t-1}\sum_{i<t} \|\mathbf v_i\| \le \rho\), and \(\mathbf w^{(1)} = \mathbf 0\) is no problem either. Therefore

\[ \|\lambda\mathbf w^{(t)} + \mathbf v_t\| \le 2\rho. \]
Tip: A whole step vector is at most twice as long as the loss’s speed limit.

Here is the closed form checked against 1,000 steps taken one at a time, on the six messages:

```python
import math
import random

S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
lam, rho, T, rng = 0.1, 1.0, 1000, random.Random(0)
w, vs, biggest = (0.0, 0.0), [], 0.0
for t in range(1, T + 1):
    x, y = rng.choice(S)
    v = (-y * x[0], -y * x[1]) if y * dot(w, x) < 1 else (0, 0)
    vs.append(v)
    w = tuple(c - (lam * c + g) / (lam * t) for c, g in zip(w, v))
    biggest = max(biggest, lam * math.hypot(*w))
closed = [-sum(u[j] for u in vs) / (lam * T) for j in (0, 1)]
print([round(c, 6) for c in w], [round(c, 6) for c in closed])
print(round(biggest, 3), "<=", rho)
```

It prints `[1.517, -1.25] [1.517, -1.25]`, then `0.906 <= 1.0`.
:::

Three steps prove nothing. Which walk ends closer to the bottom, this one or last lesson’s steady one? Bet first, then drag.

[[lab]]

## Couldn’t we just fence it in?

The jump to \((6, 6)\) makes people nervous. So fence the walk into a class \(\mathcal H\): if a step lands outside, **move back to the closest point of the class.** That’s **projection**. It looks like cheating, and it costs the guarantee nothing, because **pulling back onto a convex set never takes you further from any point inside it**, your target included. Her problem needs no fence. Last lesson’s walk can use one.

::: fold The projection lemma, its picture and proof, and what a fence does to the walk
**Lemma (projection).** Let \(\mathcal H\) be a closed convex set and \(\mathbf v\) the point of \(\mathcal H\) closest to \(\mathbf w\). Then \(\|\mathbf v - \mathbf u\| \le \|\mathbf w - \mathbf u\|\) for every \(\mathbf u \in \mathcal H\).

[[diagram:projection]]

For the ball of radius \(B\), projection is the rescaling \(\mathbf w \mapsto \mathbf w \cdot \min(1, B/\|\mathbf w\|)\), where \(\mapsto\) reads “is sent to” (and \(\mathbf 0\) stays put). With \(B = 1\), the point \((3, 4)\) goes to \((0.6, 0.8)\). If the class is your bet about which filters make sense, you want the output to be in it.

*Proof.* Here \(\mathbf v = \operatorname{argmin}_{\mathbf x \in \mathcal H} \|\mathbf x - \mathbf w\|^2\), where argmin means the place that makes it smallest. Fix \(\mathbf u \in \mathcal H\). For every \(\alpha \in (0, 1)\), the point \(\mathbf v + \alpha(\mathbf u - \mathbf v)\) is on the segment between two points of \(\mathcal H\), so it is in \(\mathcal H\) by convexity. Since \(\mathbf v\) is the closest point of \(\mathcal H\) to \(\mathbf w\), and expanding the square of a sum,

\[ \begin{aligned} &\|\mathbf v - \mathbf w\|^2 \\ &\quad \le \|\mathbf v + \alpha(\mathbf u - \mathbf v) - \mathbf w\|^2 \\ &\quad = \|\mathbf v - \mathbf w\|^2 \\ &\qquad + 2\alpha \langle \mathbf v - \mathbf w, \mathbf u - \mathbf v \rangle \\ &\qquad + \alpha^2 \|\mathbf u - \mathbf v\|^2. \end{aligned} \]
Tip: Moving from the closest point towards u can’t bring you closer to w.

Cancel \(\|\mathbf v - \mathbf w\|^2\) and divide by \(\alpha > 0\): \(2\langle \mathbf v - \mathbf w, \mathbf u - \mathbf v \rangle \ge -\alpha \|\mathbf u - \mathbf v\|^2\). Let \(\alpha \to 0\): \(\langle \mathbf v - \mathbf w, \mathbf u - \mathbf v \rangle \ge 0\). The angle at \(\mathbf v\) between the way back to \(\mathbf w\) and the way to \(\mathbf u\) is at least a right angle. Now write \(\mathbf w - \mathbf u = (\mathbf w - \mathbf v) + (\mathbf v - \mathbf u)\) and expand:

\[ \begin{aligned} \|\mathbf w - \mathbf u\|^2 &= \|\mathbf w - \mathbf v\|^2 \\ &\quad + \|\mathbf v - \mathbf u\|^2 \\ &\quad + 2\langle \mathbf v - \mathbf w, \mathbf u - \mathbf v \rangle. \end{aligned} \]
Tip: The squared distance from w to u splits into the two legs through v and a cross term.

The first and last terms are never negative, so \(\|\mathbf w - \mathbf u\|^2 \ge \|\mathbf v - \mathbf u\|^2\). \(\blacksquare\)

A check with a hundred thousand random points and the unit ball:

```python
import math
import random

rng, B = random.Random(0), 1.0
norm = lambda u: math.hypot(*u)
dist2 = lambda a, b: (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2
project = lambda w: tuple(c * min(1, B / norm(w)) for c in w)
gaps = []
for _ in range(100000):
    w = (rng.uniform(-4, 4), rng.uniform(-4, 4))
    r = B * math.sqrt(rng.random())
    a = rng.uniform(0, 2 * math.pi)
    u = (r * math.cos(a), r * math.sin(a))
    gaps.append(dist2(w, u) - dist2(project(w), u))
print(min(gaps) >= 0)
```

It prints `True`.

**In the walk.** The update becomes two half moves: \(\mathbf w^{(t+\frac12)} = \mathbf w^{(t)} - \eta \mathbf v_t\), then \(\mathbf w^{(t+1)} = \operatorname{argmin}_{\mathbf w \in \mathcal H} \|\mathbf w - \mathbf w^{(t+\frac12)}\|\). The \(t + \frac12\) marks a halfway point, before any correction. Ask that \(\mathcal H\) holds \(\mathbf 0\), where the walk starts. Then every iterate is in \(\mathcal H\), and since \(\mathcal H\) is convex, so is their average.

The step lemma’s only use of the update rule was its identity, which now holds for the half-step. With \(\mathbf w^\star \in \mathcal H\), the lemma says \(\|\mathbf w^{(t+1)} - \mathbf w^\star\| \le \|\mathbf w^{(t+\frac12)} - \mathbf w^\star\|\), so putting \(\mathbf w^{(t+1)}\) in place of the half-step can only make the right side larger:

\[ \begin{aligned} &\langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle \\ &\quad \le \frac{1}{2\eta} \Big( \|\mathbf w^{(t)} - \mathbf w^\star\|^2 \\ &\qquad\quad - \|\mathbf w^{(t+1)} - \mathbf w^\star\|^2 \Big) \\ &\qquad + \frac\eta2 \|\mathbf v_t\|^2. \end{aligned} \]
Tip: With a fence, a step’s progress is at most its drop in squared distance over twice the step size, plus the charge for its length.

An equality became an inequality in the right direction. The drops still cancel in a chain, so the step lemma, the SGD guarantee and the learning corollary all hold with projection added.
:::

## Why the bowl buys speed

Hers does much better than last lesson’s \(1/\sqrt T\), for a reason that comes in three moves. The third is the fiddly one.

Two words first, both from last lesson. The target \(\mathbf w^\star\) is now the lowest point of her function. Your **height** is \(f(\mathbf w) - f(\mathbf w^\star)\), how far above the bottom you stand. A step’s **progress** is \(\langle \mathbf w - \mathbf w^\star, \mathbf v \rangle\): how much of the move, which goes along \(-\mathbf v\), points at the target.

### Move 1: a bowl makes the slope promise extra

[Lesson 13b](../../13b-strong-convexity/3-page/3-page.html) called a function that curves at least as much as a bowl **strongly convex**. Her price is \(\lambda\)-strongly convex, adding the convex \(L_S\) keeps that, and such a function (being continuous) has exactly one lowest point. (Lesson 13b wrote the strength as \(\sigma\).)

For any convex function, your height is at most the progress of the exact step. In a bowl, more is true.

[[diagram:bowl]]

At \(\mathbf 0\) the slope promises a drop of 0.4595 on the way to the target. The function really drops only 0.2534. The other 0.2061 is \(\frac\lambda2\) times the squared distance to the target (here exactly, because no message turns its corner on the way). Why: **a bowl stays above its slope line by at least \(\frac\lambda2\) times the squared distance.** Read that from \(\mathbf w\) to \(\mathbf u\) and turn the signs.

**Claim (strong convexity and subgradients).** Take a \(\lambda\)-strongly convex \(f\), any two points \(\mathbf w\) and \(\mathbf u\), and any \(\mathbf v \in \partial f(\mathbf w)\). The progress from \(\mathbf w\) towards \(\mathbf u\) then has this floor,

::: formula
\[ \part{left}{\langle \mathbf w - \mathbf u, \mathbf v \rangle} \ge \part{height}{f(\mathbf w) - f(\mathbf u)} + \part{bonus}{\frac\lambda2 \|\mathbf w - \mathbf u\|^2}. \]

```python
lam = 0.1
f = lambda w: lam / 2 * w * w      # the bare bowl, one weight
w, u, v = 1.0, -1.0, 0.1           # v is the slope at w
<<left|left = (w - u) * v>>
<<height|height = f(w) - f(u)>>
<<bonus|bonus = lam / 2 * (w - u) ** 2>>
print(round(left, 3), round(height + bonus, 3))
```

```text
0.2 0.2
```

- left: The progress: what the slope at \(\mathbf w\) says you’d gain by going to \(\mathbf u\).
  Here: \(2 \cdot 0.1 = 0.2\).
- height: What you really gain.
  Here: 0. Both sides of the bowl are equally high.
- bonus: The extra the bowl guarantees. It grows with the squared distance.
  Here: \(0.05 \cdot 4 = 0.2\).
- all: **In a bowl, progress covers your height above the target, plus a bonus for being far from it.**
:::

::: fold The definition with λ in it, and a random check
A function is **\(\lambda\)-strongly convex** when its graph hangs below every chord by at least a margin:

::: formula
\[ \begin{aligned} \part{left}{f(\alpha\mathbf w + (1-\alpha)\mathbf u)} &\le \part{chord}{\alpha f(\mathbf w) + (1-\alpha) f(\mathbf u)} \\ &\quad - \part{sag}{\frac\lambda2 \alpha(1-\alpha)\|\mathbf w - \mathbf u\|^2}. \end{aligned} \]

```python
lam = 0.1
f = lambda w: lam / 2 * w * w
w, u, a = 1.0, -1.0, 0.5
<<left|left = f(a * w + (1 - a) * u)>>
<<chord|chord = a * f(w) + (1 - a) * f(u)>>
<<sag|sag = lam / 2 * a * (1 - a) * (w - u) ** 2>>
print(round(left, 3), round(chord - sag, 3))
```

```text
0.0 0.0
```

- left: The function at a point a share \(\alpha\) of the way, with \(\alpha\) between 0 and 1.
  Here: the middle, \(w = 0\), height 0.
- chord: The straight line between the two ends, at the same spot.
  Here: 0.05.
- sag: The dip you demand. Largest at the middle, gone at the ends.
  Here: \(0.05 \cdot 0.25 \cdot 4 = 0.05\).
- all: **The graph sags below each chord at least as much as the bowl \(\frac\lambda2\|\mathbf w\|^2\) does.** The bare bowl only just makes it.
:::

The claim in the text, rearranged, says \(f(\mathbf u) \ge f(\mathbf w) + \langle \mathbf u - \mathbf w, \mathbf v \rangle + \frac\lambda2\|\mathbf w - \mathbf u\|^2\): the function rises above each supporting plane by at least \(\frac\lambda2\) times the squared distance. Its proof is Problem 1, further down, with hints. Here are both inequalities checked at random on a bowl with a crease, \(0.05w^2 + |w|\):

```python
import random

rng, lam = random.Random(0), 0.1
f = lambda w: lam / 2 * w * w + abs(w)
sub = lambda w: lam * w + (1 if w > 0 else -1 if w < 0 else 0)
chord, plane = [], []
for _ in range(100000):
    w, u, a = rng.uniform(-3, 3), rng.uniform(-3, 3), rng.random()
    sag = lam / 2 * a * (1 - a) * (w - u) ** 2
    mid = f(a * w + (1 - a) * u)
    chord.append(a * f(w) + (1 - a) * f(u) - sag - mid)
    plane.append((w - u) * sub(w) - (f(w) - f(u))
                 - lam / 2 * (w - u) ** 2)
print(min(chord) > -1e-12, min(plane) > -1e-12)
```

It prints `True True`.
:::

### Move 2: a random arrow leans your way on average

Progress is an inner product with the arrow, so its average over the draws is the progress of the average arrow, and that arrow is a subgradient. Write \(a_t\) for your squared distance to the target before step \(t\). **On average, given where you stand, a step’s progress is at least your height plus \(\frac\lambda2 a_t\).** That holds wherever you happen to stand, so it holds averaged over all the places you might be.

### Move 3: the bonus pays for the shrinking steps

So progress has a floor. It also has a price, the identity from last lesson: the drop in squared distance, \(a_t - a_{t+1}\), over \(2\eta_t\), plus \(\frac{\eta_t}{2}\) times the squared length of the step. With \(\eta_t = 1/(\lambda t)\) that reads

\[ \text{progress} = \frac{\lambda t}{2}\,(a_t - a_{t+1}) + \text{charge}. \]
Tip: What a step gains is its drop in squared distance, counted λt/2 times, plus a charge for how long the step was. The charge is the squared length over 2λt.

Move 2 is the floor under the same progress, on average:

\[ \text{progress} \ge \text{height} + \frac\lambda2\, a_t. \]
Tip: The bowl’s floor: your height, plus λ/2 times your squared distance.

Put the floor below the price, and move the bonus \(\frac\lambda2 a_t\) across:

\[ \begin{aligned} \text{height} &\le \frac{\lambda t}{2}(a_t - a_{t+1}) - \frac\lambda2 a_t + \text{charge} \\ &= \frac\lambda2 \Big( (t-1)\,a_t - t\,a_{t+1} \Big) + \text{charge}. \end{aligned} \]
Tip: The bonus takes one unit of the old distance away, so t units become t−1. All of it holds on average over the draws.

That \(t - 1\) is the whole point. Without the bonus, step \(t\) would hand over \(t\,a_{t+1}\) and the next step would claim \((t+1)\,a_{t+1}\): no cancelling. With it, they match. Try three rounds with made-up distances, \(a_1 = 4\), \(a_2 = 9\), \(a_3 = 1\), \(a_4 = 2\):

| \(t\) | \((t-1)\,a_t\) | \(-\,t\,a_{t+1}\) |
|---|---|---|
| 1 | \(0 \cdot 4\) | \(-1 \cdot 9\) |
| 2 | \(1 \cdot 9\) | \(-2 \cdot 1\) |
| 3 | \(2 \cdot 1\) | \(-3 \cdot 2\) |

The 9 goes out and comes back, so does the 2, and the total is \(-3 \cdot 2\). Here is the same on your three hand steps, wild jump included:

[[diagram:ledger]]

The enormous 72.69, from \((6, 6)\), is paid back on the very next line. All that survives of \(T\) steps is \(-\frac{\lambda T}{2} a_{T+1}\), never positive, so throw it away. Only the charges are left.

Say for now that no whole step is longer than \(G\). Then a charge is at most \(\frac{G^2}{2\lambda t}\), and adding them up you meet \(1 + \frac12 + \frac13 + \dots + \frac1T\), which never exceeds \(1 + \log T\). Divide by \(T\), and use the bowl once more (the average **place** is no higher than your places are on average):

::: formula
\[ \part{gap}{\mathbb E[f(\bar{\mathbf w})] - f(\mathbf w^\star)} \le \part{scale}{\frac{G^2}{2\lambda T}} \part{log}{(1 + \log T)}. \]

```python
import math

G, lam, T = 1, 0.1, 1000
scale = <<scale|G**2 / (2 * lam * T)>>
log = <<log|1 + math.log(T)>>
<<gap|print(round(scale, 4), round(log, 3), round(scale * log, 4))>>
```

```text
0.005 7.908 0.0395
```

- scale: The charge for the very last step. More steps or a steeper price make it smaller. \(G\) limits the length of a whole step.
  Here: \(1/200 = 0.005\).
- log: What the early, expensive steps add on top. \(\log\) is the natural logarithm.
  Here: \(\log 1000 \approx 6.9\), so about 7.9.
- gap: How far \(\bar{\mathbf w}\) is above the bottom, on average over the draws.
  Here: at most 0.0395, for whole steps no longer than 1. Hers can be 2 long, which makes it four times as much, 0.158.
- all: **With step sizes \(1/(\lambda t)\), the expected gap shrinks like \(\log T\) over \(T\).**
:::

Tell a friend: the bowl adds a bonus to every step’s progress, the bonus turns \(t\) into \(t - 1\) so that the distances cancel again, and only the small charges are left.

::: fold The algorithm and the theorem, proved in full
```
SGD-StronglyConvex(f, λ, T, H):   (H holds 0)
  w(1) ← 0
  for t = 1..T:
    choose v_t at random so that
      E[v_t | v_1, ..., v_{t-1}] ∈ ∂f(w(t))
    η_t ← 1 / (λ t)
    w(t+½) ← w(t) − η_t v_t
    w(t+1) ← argmin_{w ∈ H} ‖w − w(t+½)‖²
  return w̄ = (1/T) Σ_{t=1..T} w(t)
```

Here \(\mathbf v_t\) is the whole step vector (in her problem, \(\lambda\mathbf w^{(t)}\) plus the message’s arrow), and \(\mathcal H\) is a closed convex set that holds \(\mathbf 0\). For her problem \(\mathcal H = \mathbb R^d\), and the projection line does nothing.

**Theorem (SGD for strongly convex functions).** Suppose the steps have average squared length \(\mathbb E[\|\mathbf v_t\|^2] \le G^2\) at every \(t\), and \(f\) is \(\lambda\)-strongly convex. Then against a best point \(\mathbf w^\star \in \operatorname{argmin}_{\mathbf w \in \mathcal H} f(\mathbf w)\) the walk’s output has \(\mathbb E[f(\bar{\mathbf w})] - f(\mathbf w^\star) \le \frac{G^2}{2\lambda T}(1 + \log T)\).

Note that \(G\) limits the average squared length of the step vector, not every single one.

*Proof.* Let \(a_t = \|\mathbf w^{(t)} - \mathbf w^\star\|^2\), and let \(\nabla^{(t)} = \mathbb E[\mathbf v_t \mid \mathbf v_{1:t-1}]\), a subgradient of \(f\) at \(\mathbf w^{(t)}\) by the algorithm’s requirement. Here \(\mathbf v_{1:t-1}\) means the earlier choices, and expectations without a bar are over the whole run.

::: steps
The claim, at \(\mathbf w^{(t)}\) with \(\mathbf u = \mathbf w^\star\) and the subgradient \(\nabla^{(t)}\), holds for every outcome:

\[ \langle \mathbf w^{(t)} - \mathbf w^\star, \nabla^{(t)} \rangle \ge f(\mathbf w^{(t)}) - f(\mathbf w^\star) + \frac\lambda2 a_t. \]
Tip: The exact step’s progress covers your height plus the bonus.

Why: \(f\) is \(\lambda\)-strongly convex.

Expanding the half-step, \(\|\mathbf w^{(t+\frac12)} - \mathbf w^\star\|^2 = a_t - 2\eta_t\langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle + \eta_t^2 \|\mathbf v_t\|^2\), and \(a_{t+1}\) is at most that. So

\[ \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle \le \frac{a_t - a_{t+1}}{2\eta_t} + \frac{\eta_t}{2}\|\mathbf v_t\|^2. \]
Tip: A step’s progress is paid by its drop in squared distance and by its length.

Why: the projection lemma, with \(\mathbf w^\star \in \mathcal H\).

Take expectations. Fix the past, so that \(\mathbf w^{(t)} - \mathbf w^\star\) is a fixed vector that can be pulled out of the inner product, then average over the past. That gives \(\mathbb E\langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle = \mathbb E\langle \mathbf w^{(t)} - \mathbf w^\star, \nabla^{(t)} \rangle\), and so

\[ \mathbb E\langle \mathbf w^{(t)} - \mathbf w^\star, \nabla^{(t)} \rangle \le \frac{\mathbb E[a_t - a_{t+1}]}{2\eta_t} + \frac{\eta_t}{2}G^2. \]
Tip: The same accounting for the exact direction, on average over the run.

Why: the law of total expectation, as last lesson, and \(\mathbb E\|\mathbf v_t\|^2 \le G^2\).

Chain this with the first step:

\[ \begin{aligned} &\mathbb E[f(\mathbf w^{(t)})] - f(\mathbf w^\star) \\ &\quad \le \mathbb E\left[ \frac{a_t - a_{t+1}}{2\eta_t} - \frac\lambda2 a_t \right] \\ &\qquad + \frac{\eta_t}{2}G^2. \end{aligned} \]
Tip: Your average height is at most what the distances allow after the bonus, plus the charge.

Why: a lower and an upper bound on the same progress.

Since \(\frac{1}{2\eta_t} = \frac{\lambda t}{2}\), the bracket is \(\frac\lambda2( t a_t - t a_{t+1} - a_t ) = \frac\lambda2\big( (t-1)a_t - t\,a_{t+1} \big)\). Summed over \(t = 1, \dots, T\), the \(-t\,a_{t+1}\) of step \(t\) cancels the \(+t\,a_{t+1}\) of step \(t + 1\), the very first term is \(0 \cdot a_1\), and what remains is \(-\frac{\lambda T}{2} a_{T+1} \le 0\). So

\[ \begin{aligned} &\sum_{t=1}^T \big( \mathbb E[f(\mathbf w^{(t)})] - f(\mathbf w^\star) \big) \\ &\quad \le \frac{G^2}{2} \sum_{t=1}^T \eta_t = \frac{G^2}{2\lambda} \sum_{t=1}^T \frac1t. \end{aligned} \]
Tip: All the heights together are at most the sum of all the charges.

Why: the sum telescopes.

Finally \(\sum_{t=1}^T 1/t \le 1 + \int_1^T ds/s = 1 + \log T\), because each \(1/t\) with \(t \ge 2\) is at most the integral of \(1/s\) over \([t-1, t]\). Divide by \(T\) and apply Jensen, \(f(\bar{\mathbf w}) \le \frac1T\sum_t f(\mathbf w^{(t)})\), inside the expectation.

Why: \(f\) is convex.
:::

\(\blacksquare\)
:::

To halve a \(1/\sqrt T\) ceiling you need four times the steps. To halve this one, about twice.

[[diagram:rates]]

That \(\log T\) comes from the early, expensive steps. Forget the wild youth and average only the last \(T/2\) iterates, and sharper analyses remove it. Bounds are known even for the last iterate \(\mathbf w^{(T)}\) alone. We won’t prove those here.

## Her filter, signed

Time to put her numbers on it. Her messages are scaled to length at most 1, as in lesson 14a, so the loss’s limit is \(\rho = 1\). Her whole step is the price’s slope plus one message arrow, never longer than \(2\rho\). So the theorem applies with \(G = 2\rho\):

::: formula
\[ \part{gap}{\mathbb E[f(\bar{\mathbf w})] - f(\mathbf w^\star)} \le \part{scale}{\frac{2\rho^2}{\lambda T}} \part{log}{(1 + \log T)}. \]

```python
import math

rho, lam, T = 1, 0.01, 10000
scale = <<scale|2 * rho**2 / (lam * T)>>
log = <<log|1 + math.log(T)>>
<<gap|print(scale, round(log, 2), round(scale * log, 4))>>
```

```text
0.02 10.21 0.2042
```

- scale: \(G^2 = 4\rho^2\), over \(2\lambda T\). Here \(\rho\) is the speed limit of the message’s loss, 1.
  Here: with her own \(\lambda = 0.01\), \(2/100 = 0.02\).
- log: The price of the early steps.
  Here: \(1 + \log 10{,}000 \approx 10.21\).
- gap: Her number: how far the regularized objective is above its minimum, on average over the draws.
  Here: at most 0.2042, still above her 0.05.
- all: **After \(T\) one-message steps, the objective at the averaged weights is, on average, within \(2\rho^2(1 + \log T)/(\lambda T)\) of its minimum.**
:::

No number of messages on file appears: two million or six, scaled like that, same ceiling.

Now sign something. Each night’s job gets a slot with room for a fixed number of steps, and you need a ceiling at most her tolerance \(\varepsilon\). You have two: this new one, and last lesson’s \(BG/\sqrt T\) with a fixed step, which covers her function too. (Last lesson wrote \(\rho\) for the limit on a whole step, our \(G\).) There the target is no longer than \(B = \sqrt{2/\lambda}\) and \(G = 2\), so it reads \(2\sqrt{2/(\lambda T)}\).

::: fold Why last lesson’s ceiling covers her function too
It needs a radius for the target and a limit on the step vectors.

- **The radius.** Her function at \(\mathbf 0\) is 1, since every hinge loss there is 1 and the price is 0. The lowest point is no higher, and the training loss is never negative, so \(\frac\lambda2\|\mathbf w^\star\|^2 \le 1\). Take \(B = \sqrt{2/\lambda}\).
- **The steps.** With a fixed \(\eta \le 1/\lambda\), the update is \(\mathbf w \leftarrow (1 - \eta\lambda)\mathbf w - \eta\mathbf v\), and it keeps \(\|\lambda\mathbf w\| \le \rho\) if it held before. It holds at \(\mathbf 0\). So every step vector is at most \(2\rho\) long.

Here \(\rho = 1\), so last lesson’s ceiling, at its best fixed step \(\eta = B/(2\rho\sqrt T)\), is \(B \cdot 2\rho/\sqrt T = 2\sqrt{2/(\lambda T)}\). (That step is far below \(1/\lambda\) for every job here.)
:::

[[lab-act2]]

Her own job was the last one: \(\lambda = 0.01\), tolerance 0.05. This finds the smallest \(T\) that the new ceiling accepts, and counts the work at about 200 nonzero word counts per message:

```python
import math

lam, rho, eps = 0.01, 1.0, 0.05
cert = lambda T: 2 * rho**2 * (1 + math.log(T)) / (lam * T)
T = 1
while cert(T) > eps:
    T += 1
print(T, f"{cert(T - 1):.7f} {cert(T):.7f}")
print(f"{T * 200:.1e}")
```

It prints `47035 0.0500005 0.0499996`, then `9.4e+06`: a fraction of a second, against six hours. And last lesson’s “move back into the class” step now has a proof.

::: recap
1. One drawn message gives the step \(\lambda\mathbf w + \mathbf v\), right on average given where you stand.
2. With \(\eta_t = 1/(\lambda t)\) you stand at minus the average message arrow over \(\lambda\): big steps first, and every message gets the same vote.
3. A bowl with a minimum steepness makes progress cover your height **plus** \(\frac\lambda2\) times the squared distance. That bonus lets the distances cancel again, and with whole steps no longer than \(G\) the expected gap is at most \(G^2(1 + \log T)/(2\lambda T)\).
4. Her whole steps are at most \(2\rho\) long, so that is \(2\rho^2(1 + \log T)/(\lambda T)\). No \(m\) in it.
5. A fence costs nothing: projecting onto a closed convex set never takes you further from any point of it.
:::

With her jobs signed, the audited filter retrains in seconds. Then a colleague looks at the weights it shipped on a quiet week, when the junk and the keep messages could be split perfectly by a line. “Fine, it makes no mistakes on the labelled mail. But so do thousands of other weight vectors. And yours runs so close to some messages that adding a single word to one of them flips its label.” On separable mail, many weight vectors make no training mistakes. **Which separator should we pick, and why would that choice generalize better?** That’s the next lesson.

## Still not tired?

### Questions you’d be right to ask

::: questions
**The walk stops following its arrows. Doesn’t projecting break the guarantee?** No. Projecting onto a closed convex set never moves a point further from anything inside it, the target included. One equality turns into an inequality in the helpful direction.

**Does any shrinking step size get the \(\log(T)/T\) rate?** No. This proof needs both: a strongly convex function, **and** the schedule \(\eta_t = 1/(\lambda t)\) matched to its curve. Claim more curve than the function has, with a \(\lambda\) larger than the true one, and the bonus you really get is too small to pay for the schedule: positive terms are left over, and the proof no longer goes through.

**So SGD now needs fewer fresh messages?** No. The fast rate is about reaching the minimum of a strongly convex function, such as hers on a fixed file. How good that minimum is as a filter is lesson 13b’s question, with its own bill for the price. For the true risk of a convex-Lipschitz-bounded problem, last lesson’s count of \(B^2\rho^2/\varepsilon^2\) fresh messages is still what you have.

**The measured gap is far below the ceiling. Why not take fewer steps?** The measurement is one small world and 100 runs. The ceiling holds for every file she could hand you. She signs what you can prove.

**Why would anyone want her objective, when the streaming filter learns from as few examples?** Because somebody needs exactly that function, like an auditor with a file. And its answer can be the better filter on some kinds of mail, even though the worst-case counts favor the streaming walk.
:::

### The solver, as code you’d run

The closed form means the solver keeps one running sum of arrows, and the weights are that sum, turned around and divided by \(\lambda t\).

```
SGD-RLM(S, λ, T):
  w ← 0 in R^d;  sum ← 0 in R^d;  total ← 0 in R^d
  for t = 1..T:
    total ← total + w
    (x, y) ← a message drawn uniformly at random from S
    if y ⟨w, x⟩ < 1:
      sum ← sum − y · x
    w ← −sum / (λ t)
  return w̄ = total / T
```

**Cost.** Each step reads one message, takes one inner product, maybe adds one vector, and rescales: \(O(d)\) time, or \(O(s)\) with sparse messages of \(s\) nonzero counts if \(\mathbf w\) is kept as the sum together with the number \(-1/(\lambda t)\). (The running `total` needs the same care to stay sparse.) In total \(O(Td)\) time and \(O(d)\) working space, on top of the \(O(md)\) for keeping the file. The \(T\) comes from the ceiling, and it has no \(m\) in it.

The bound on the lab’s own schedule, as \(T\) grows, with the harmonic sum beside the \(1 + \log T\) that covers it:

```python
import math

lam, rho = 0.1, 1.0
for T in (10, 100, 1000, 10000):
    harmonic = sum(1 / t for t in range(1, T + 1))
    bound = (2 * rho) ** 2 / (2 * lam * T) * (1 + math.log(T))
    print(T, round(harmonic, 3), round(1 + math.log(T), 3),
          round(bound, 4))
```

It prints `10 2.929 3.303 6.6052`, `100 5.187 5.605 1.121`, `1000 7.485 7.908 0.1582` and `10000 9.788 10.21 0.0204`. At 10 steps the ceiling says almost nothing; by 10,000 it has fallen almost like \(1/T\).

**Build it yourself.** Using only the standard library:

```python
import math
import random

S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]

def objective(w, S, lam): ...
def rlm_certificate(lam, rho, T): ...
def steps_for(lam, rho, eps): ...
def project(w, B): ...
def sgd_rlm(S, lam, T, rng): ...

if __name__ == "__main__":
    assert round(objective((1, -1), S, 0.1), 4) == 0.7833
    assert round(rlm_certificate(0.1, 1, 10000), 4) == 0.0204
    assert steps_for(0.1, 1, 0.05) == 3685
    assert steps_for(0.01, 1, 0.05) == 47035
    assert [round(c, 9) for c in project((3, 4), 1)] == [0.6, 0.8]
    assert project((0.3, 0.4), 1) == (0.3, 0.4)
    w_bar, w_last = sgd_rlm(S, 0.1, 1000, random.Random(0))
    assert [round(c, 3) for c in w_last] == [1.517, -1.25]
    f_star = objective((11 / 7, -9 / 7), S, 0.1)
    rng = random.Random(1)
    gaps = [objective(sgd_rlm(S, 0.1, 1000, rng)[0], S, 0.1)
            - f_star for _ in range(100)]
    assert 0 <= sum(gaps) / 100 <= rlm_certificate(0.1, 1, 1000)
```

1. Implement the functions. `objective` is \(\frac\lambda2\|\mathbf w\|^2 + L_S(\mathbf w)\) with the hinge loss. `rlm_certificate` is \(2\rho^2(1 + \log T)/(\lambda T)\). `steps_for` returns the smallest \(T\) whose certificate is at most \(\varepsilon\) (it only falls as \(T\) grows, so doubling and then binary search works). `project` scales \(\mathbf w\) back onto the ball of radius \(B\) when it is outside and leaves it alone otherwise.
2. `sgd_rlm` follows the pseudocode, calls `rng.choice(S)` exactly once per step, and returns `(w_bar, w_last)`: the average of \(\mathbf w^{(1)}, \dots, \mathbf w^{(T)}\) and the iterate after the last step. With `random.Random(0)` it must reproduce the closed-form check above. The lowest point of this objective is \((11/7, -9/7)\); check it against a fine grid.
3. Add a constant step size to `sgd_rlm` as an option, with the plain update \(\mathbf w \leftarrow \mathbf w - \eta(\lambda\mathbf w + \mathbf v_t)\). For \(T = 1{,}000\) to \(10{,}000\), plot the average gap over 100 runs for a few values of \(\eta\) next to the \(1/(\lambda t)\) schedule. Which keeps falling?
4. Now replace the random draw by a fixed cycle through \(S\) in order. Is the step, given the past, still on average a subgradient at \(\mathbf w^{(t)}\)? Does the certificate still apply?

::: fold Answer to part 4
No, and no. Given the past, the next message is fixed, so there is nothing to average over: the step is the price’s slope plus that one message’s arrow, which need not be a subgradient of the whole function. The theorem says nothing about this walk.
:::

### No bowl? Shrink the steps anyway

Without a price there’s no curve to lean on, but the step size may still shrink: \(\eta_t = B/(\rho\sqrt t)\). Big steps while you’re probably far away, careful ones later. With projection onto the ball of radius \(B\), it gets a ceiling of the same order as last lesson’s, \(B\rho/\sqrt T\) up to a constant, and you don’t need to know \(T\) in advance. That’s Problem 2, further down.

Nothing forces the plain average, either. You could weight late steps more, keep only a final stretch of the walk (the last \(\alpha T\) steps, with \(\alpha\) between 0 and 1), or pick one step \(t\) by lot and ship \(\mathbf w^{(t)}\). With a bowl, some of these pay off.

### When the best filter is nearly perfect

Lesson 12b had a second family of problems besides the Lipschitz kind, built on [lesson 12a](../../12a-convexity/3-page/3-page.html)’s **\(\beta\)-smooth** losses: the slope itself has a speed limit, \(\|\nabla f(\mathbf v) - \nabla f(\mathbf w)\| \le \beta\|\mathbf v - \mathbf w\|\). The square loss and the logistic loss on bounded messages are examples. Such a loss that never goes below zero is **self-bounded**: \(\|\nabla f(\mathbf w)\|^2 \le 2\beta f(\mathbf w)\). Where the loss is small, the gradient has to be small too. (For \(f(w) = \frac12 w^2\), both sides equal \(w^2\).)

That changes the noise term. The price of noise was the squared length of the steps, and now that is at most a multiple of the loss itself. So **if the best filter is nearly perfect, the noise nearly vanishes.**

::: fold The theorem for smooth losses, and its proof
**Theorem (SGD on smooth losses).** Let every example’s loss be convex, never negative and \(\beta\)-smooth on all of \(\mathbb R^d\), and pick a step size \(\eta < 1/\beta\). Then SGD-Risk satisfies, for every fixed \(\mathbf w^\star\), \(\mathbb E[L_{\mathcal D}(\bar{\mathbf w})] \le \frac{1}{1 - \eta\beta}\left( L_{\mathcal D}(\mathbf w^\star) + \frac{\|\mathbf w^\star\|^2}{2\eta T} \right)\).

::: formula
\[ \part{mine}{\mathbb E[L_{\mathcal D}(\bar{\mathbf w})]} \le \part{blow}{\frac{1}{1 - \eta\beta}} \Big( \part{best}{L_{\mathcal D}(\mathbf w^\star)} + \part{dist}{\frac{\|\mathbf w^\star\|^2}{2\eta T}} \Big). \]

```python
beta, eta, T = 1, 0.25, 100
norm_star, best = 1.0, 0.5
blow = <<blow|1 / (1 - eta * beta)>>
dist = <<dist|norm_star**2 / (2 * eta * T)>>
<<mine|print(round(blow * (<<best|best>> + dist), 3))>>
```

```text
0.693
```

- best: The true risk of the filter you compare with.
  Here: 0.5.
- dist: The familiar timid term: how far away it is, against how far your steps reach.
  Here: \(1/50 = 0.02\).
- blow: A factor a little above 1 when \(\eta\) is small. It’s what the noise costs now.
  Here: \(1/0.75\).
- mine: SGD-Risk’s expected true risk.
  Here: at most 0.693.
- all: **SGD’s expected risk is at most the comparator’s risk plus the distance term, both inflated a little.**
:::

*Proof.* SGD-Risk draws fresh examples \(z_1, \dots, z_T\). Let \(f_t(\cdot) = \ell(\cdot, z_t)\), so \(\mathbf v_t = \nabla f_t(\mathbf w^{(t)})\). Each \(f_t\) is convex, so its tangent plane at \(\mathbf w^{(t)}\) gives \(f_t(\mathbf w^{(t)}) - f_t(\mathbf w^\star) \le \langle \mathbf v_t, \mathbf w^{(t)} - \mathbf w^\star \rangle\). Sum over \(t\) and apply the step lemma:

\[ \sum_{t=1}^T \big( f_t(\mathbf w^{(t)}) - f_t(\mathbf w^\star) \big) \le \frac{\|\mathbf w^\star\|^2}{2\eta} + \frac\eta2 \sum_{t=1}^T \|\mathbf v_t\|^2. \]
Tip: The total excess loss on the messages met is at most the distance term plus η/2 times the squared lengths of the steps.

Self-boundedness gives \(\|\mathbf v_t\|^2 \le 2\beta f_t(\mathbf w^{(t)})\), so the last term is at most \(\eta\beta\sum_t f_t(\mathbf w^{(t)})\). Divide by \(T\), move that term to the left, and divide by \(1 - \eta\beta > 0\):

\[ \begin{aligned} &\frac1T \sum_{t=1}^T f_t(\mathbf w^{(t)}) \\ &\quad \le \frac{1}{1 - \eta\beta}\Big( \frac1T \sum_{t=1}^T f_t(\mathbf w^\star) \\ &\qquad\qquad + \frac{\|\mathbf w^\star\|^2}{2\eta T} \Big). \end{aligned} \]
Tip: The average loss along the walk is at most the comparator’s average loss plus the distance term, inflated.

This holds for every outcome. Now take expectations over the examples. On the right, \(\mathbf w^\star\) is fixed, so \(\mathbb E[f_t(\mathbf w^\star)] = L_{\mathcal D}(\mathbf w^\star)\). On the left, \(\mathbf w^{(t)}\) depends only on \(z_1, \dots, z_{t-1}\), and \(z_t\) is independent of them, so conditioning on the past, \(\mathbb E[f_t(\mathbf w^{(t)}) \mid z_{1:t-1}] = L_{\mathcal D}(\mathbf w^{(t)})\), and \(\mathbb E[f_t(\mathbf w^{(t)})] = \mathbb E[L_{\mathcal D}(\mathbf w^{(t)})]\). Finally Jensen, for the convex \(L_{\mathcal D}\), gives \(\frac1T\sum_t L_{\mathcal D}(\mathbf w^{(t)}) \ge L_{\mathcal D}(\bar{\mathbf w})\). \(\blacksquare\)
:::

::: fold How many messages that buys, and its proof
**Corollary (SGD learns convex-smooth-bounded problems).** Take a convex-smooth-bounded problem with parameters \(\beta, B\) ([lesson 12b](../../12b-convex-learnability/3-page/3-page.html): a convex \(\mathcal H\) with \(\|\mathbf w\| \le B\), each \(\ell(\cdot, z)\) convex, nonnegative and \(\beta\)-smooth, here for all weights in \(\mathbb R^d\)), with \(\mathbf 0 \in \mathcal H\) and \(\ell(\mathbf 0, z) \le 1\) for every \(z\). For every \(\varepsilon \in (0, 1]\), set \(\eta = 1/(\beta(1 + 3/\varepsilon))\). Then SGD-Risk with \(T \ge 12B^2\beta/\varepsilon^2\) gives \(\mathbb E[L_{\mathcal D}(\bar{\mathbf w})] \le \min_{\mathbf w \in \mathcal H} L_{\mathcal D}(\mathbf w) + \varepsilon\).

The same promise as for the Lipschitz kind, bought with \(12B^2\beta/\varepsilon^2\) messages: with \(B = \beta = 1\) and \(\varepsilon = 0.1\), that is 1,200.

*Proof.* Let \(\mathbf w^\star\) minimize \(L_{\mathcal D}\) over \(\mathcal H\), and \(L^\star = L_{\mathcal D}(\mathbf w^\star)\). Since \(\mathbf 0 \in \mathcal H\), \(L^\star \le L_{\mathcal D}(\mathbf 0) \le 1\), and \(\|\mathbf w^\star\| \le B\). With this \(\eta\), \(\eta\beta = \varepsilon/(\varepsilon + 3)\), so \(1/(1 - \eta\beta) = 1 + \varepsilon/3\). And \(\|\mathbf w^\star\|^2/(2\eta T) \le B^2\beta(1 + 3/\varepsilon)/(2T) \le \varepsilon(\varepsilon + 3)/24\), using \(T \ge 12B^2\beta/\varepsilon^2\). The theorem gives

\[ \mathbb E[L_{\mathcal D}(\bar{\mathbf w})] - L^\star \le \frac\varepsilon3 L^\star + \left(1 + \frac\varepsilon3\right)\frac{\varepsilon(\varepsilon + 3)}{24}. \]
Tip: The excess risk is at most the inflation on the best risk plus the inflated distance term.

Now \(L^\star \le 1\), and \(\varepsilon \le 1\) gives \(1 + \varepsilon/3 \le 4/3\) and \(\varepsilon + 3 \le 4\). So the right side is at most \(\frac\varepsilon3 + \frac43 \cdot \frac{4\varepsilon}{24} = \frac{5\varepsilon}{9} \le \varepsilon\). \(\blacksquare\)

The arithmetic, for a few values of \(\varepsilon\) and \(L^\star\) of 0, 0.5 and 1, with \(\beta = B = 1\):

```python
beta, B = 1.0, 1.0
for eps in (1.0, 0.5, 0.1, 0.01):
    eta = 1 / (beta * (1 + 3 / eps))
    T = 12 * B**2 * beta / eps**2
    excess = [(L + B**2 / (2 * eta * T)) / (1 - eta * beta) - L
              for L in (0.0, 0.5, 1.0)]
    print(eps, [round(e, 4) for e in excess], max(excess) <= eps)
```

It prints `1.0 [0.2222, 0.3889, 0.5556] True`, then `0.5 [0.0851, 0.1684, 0.2517] True`, `0.1 [0.0133, 0.03, 0.0467] True` and `0.01 [0.0013, 0.0029, 0.0046] True`. The worst case, \(L^\star = 1\) at \(\varepsilon = 1\), is exactly \(5/9\). Lesson 13b’s regularized learner asked for \(150\beta B^2/\varepsilon^2\) examples for this guarantee; SGD asks for \(12\beta B^2/\varepsilon^2\). On the Lipschitz side it was \(8\rho^2B^2/\varepsilon^2\) against \(B^2\rho^2/\varepsilon^2\).
:::

### Concept check

Write your answers down, with your reasons, before you peek.

1. The projection lemma asks for a closed convex set. Find a set that is not convex, a point \(\mathbf w\), its projection \(\mathbf v\) and a point \(\mathbf u\) of the set for which projecting moves you **further** from \(\mathbf u\). Which line of the proof fails, and what would go wrong in the walk?
2. Run the walk on her six-message objective with \(\lambda = 0.1\). The first draw is keep message D, the second junk message A. Compute \(\mathbf w^{(2)}\) and \(\mathbf w^{(3)}\), step by step and from the closed form, and check \(\|\lambda\mathbf w^{(t)}\| \le \rho\) for both. Why does the theorem need that bound here, when last lesson’s hinge alone had short arrows for free?
3. With \(\lambda = 0.1\) and \(\rho = 1\), how many steps does \(2\rho^2(1 + \log T)/(\lambda T)\) need to reach 0.02? By what factor does it fall when \(T\) goes from 10,000 to 40,000, and by what factor would \(B\rho/\sqrt T\) fall over the same change?

::: fold Answers to the concept check
1. Take the two points \(\mathcal H = \{(1, 0), (-1, 0)\}\), \(\mathbf w = (0.1, 0)\), so \(\mathbf v = (1, 0)\), and \(\mathbf u = (-1, 0)\). Then \(\|\mathbf w - \mathbf u\| = 1.1\) but \(\|\mathbf v - \mathbf u\| = 2\). The proof fails at its first line: \(\mathbf v + \alpha(\mathbf u - \mathbf v)\) need not be in \(\mathcal H\). In the walk, projecting could move you away from the target, the per-step inequality would fail, and the guarantee with it.
2. D has signed score 0 at \(\mathbf 0\), so \(\mathbf v_1 = (0.1, 0.9)\) and \(\mathbf w^{(2)} = -10 \cdot (0.1, 0.9) = (-1, -9)\). There A has signed score \(-2.6\), so \(\mathbf v_2 = (-0.8, -0.2)\). Step by step, \(\mathbf w^{(3)} = (-1, -9) - 5\big((-0.1, -0.9) + (-0.8, -0.2)\big) = (3.5, -3.5)\). Closed form: \(-5\big((0.1, 0.9) + (-0.8, -0.2)\big) = (3.5, -3.5)\). The lengths \(\|\lambda\mathbf w^{(t)}\|\) are 0.906 and 0.495. The theorem needs a bound on the whole step, \(\lambda\mathbf w^{(t)} + \mathbf v_t\), and nothing projects \(\mathbf w^{(t)}\): only the closed form keeps the price’s slope short.
3. 10,234 steps. From 10,000 to 40,000 the ceiling falls from 0.0204 to 0.0058, a factor of about 3.5. It isn’t 4 because the \(\log T\) grows too. \(B\rho/\sqrt T\) falls by exactly 2.
:::

### Two problems

- **Problem 1 (strong convexity and subgradients).** Prove the claim of move 1: if \(f\) is \(\lambda\)-strongly convex and \(\mathbf v \in \partial f(\mathbf w)\), then \(\langle \mathbf w - \mathbf u, \mathbf v \rangle \ge f(\mathbf w) - f(\mathbf u) + \frac\lambda2\|\mathbf w - \mathbf u\|^2\) for every \(\mathbf u\).
- **Problem 2 (variable step size; harder).** For convex \(f\), step vectors with \(\|\mathbf v_t\| \le \rho\) that are right on average, a target \(\mathbf w^\star\) in the ball of radius \(B\), projection onto that ball and \(\eta_t = B/(\rho\sqrt t)\), prove a bound of order \(B\rho/\sqrt T\) on \(\mathbb E[f(\bar{\mathbf w})] - f(\mathbf w^\star)\).

::: fold Hints and solution for Problem 1
**Hint 1.** Use the definition of strong convexity at the point \(\mathbf w + \alpha(\mathbf u - \mathbf w)\).

**Hint 2.** Bound that same point from below with the subgradient inequality at \(\mathbf w\).

**Solution.** The two give \(f(\mathbf w) + \alpha\langle \mathbf u - \mathbf w, \mathbf v \rangle \le \alpha f(\mathbf u) + (1 - \alpha) f(\mathbf w) - \frac\lambda2\alpha(1 - \alpha)\|\mathbf w - \mathbf u\|^2\). Cancel \(f(\mathbf w)\), divide by \(\alpha > 0\), and let \(\alpha \to 0\): \(\langle \mathbf u - \mathbf w, \mathbf v \rangle \le f(\mathbf u) - f(\mathbf w) - \frac\lambda2\|\mathbf w - \mathbf u\|^2\). Multiply by \(-1\). \(\blacksquare\)
:::

::: fold Hints and solution for Problem 2
**Hint 1.** Redo the per-step inequality with \(\eta_t\). The sum no longer telescopes.

**Hint 2.** Regroup the sum by \(a_t = \|\mathbf w^{(t)} - \mathbf w^\star\|^2\). Where can a bound on \(a_t\) come from?

**Solution.** With projection, \(\langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle \le \frac{a_t - a_{t+1}}{2\eta_t} + \frac{\eta_t}{2}\|\mathbf v_t\|^2\). Regrouping,

\[ \sum_{t=1}^T \frac{a_t - a_{t+1}}{2\eta_t} \le \frac{a_1}{2\eta_1} + \sum_{t=2}^T a_t\left(\frac{1}{2\eta_t} - \frac{1}{2\eta_{t-1}}\right). \]
Tip: Instead of cancelling, each distance keeps the difference between two neighboring factors.

Every bracket is positive, and both points are in the ball, so \(a_t \le 4B^2\). The sum collapses to at most \(4B^2/(2\eta_T) = 2B\rho\sqrt T\). The other part is \(\sum_t \eta_t\rho^2/2 = \frac{B\rho}{2}\sum_t t^{-1/2} \le B\rho\sqrt T\). Total \(3B\rho\sqrt T\). Divide by \(T\), take expectations as in the SGD guarantee, and use Jensen: \(\mathbb E[f(\bar{\mathbf w})] - f(\mathbf w^\star) \le 3B\rho/\sqrt T\). \(\blacksquare\)
:::
