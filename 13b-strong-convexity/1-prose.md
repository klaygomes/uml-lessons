# Strong Convexity and the Fitting-Stability Tradeoff

## No simulator required

Lesson 13a ended with a filter that sits still and a certificate you were rather proud of. Say you signed \(\lambda = 0.1\). Over 20,000 simulated nights of twenty labels each, its training loss was 0.311 and its replace-one change 0.027, so its production error came to 0.338. Both promises kept.

Then the auditor read it and asked one question. “Where did the 20,000 nights come from?”

From the simulator, the little program that flips the campaign’s own coins. “So your certificate is a fact about the simulator,” she said. “The real campaign doesn’t hand out its coins.”

Fine, measure on real mail! Each swap costs one fresh labelled message and one full retrain. The label budget has just grown to 2,000 a night, where one swap changes the loss by about 0.00027 on average and single swaps scatter by about 0.00045. To know that average to within a tenth of itself you’d need about 280 swaps: 280 extra labels and 280 retrains, just to check the filter. And next month’s campaign would have new coins anyway.

So here’s the bug. The fix works, and your only evidence for it comes from a world you made up. The auditor will sign something else: a bound that holds **for every distribution**, computed from things you really have, like \(\lambda\), the number of labels \(m\), and the training loss you see every night.

For that you have to *prove* that the penalty makes the learner stable, whatever the mail does. **How can anybody know how much one message moves a filter, without knowing the messages?**

You carry one thing over from lesson 13a, and it does half the work. On average, a filter’s error on fresh mail is its training loss plus its **replace-one change**: how much more it pays on a message once you swap that message out and retrain. You can see the training loss. So all you need is a ceiling on the change.

::: fold Forgot something from lesson 13a? The whole toolkit is here
- **The campaign world.** Five near-twin words; a message is \(\mathbf x \in \mathbb R^5\) with \(x_j = f + e_j\), where the shared signal \(f\) is \(\pm 0.4\) and points the right way 80% of the time, and each private jitter \(e_j\) is \(\pm 0.04\). Every message has \(\|\mathbf x\| \le 0.984\), and the best weight vector, 0.2994 on every word, has production error 0.320.
- **The one-word world.** The same campaign with only the word “free”: \(x = 0.4\,y\) with probability 0.8 and \(-0.4\,y\) otherwise, with true risk \(L_{\mathcal D}(w) = \tfrac12(0.16 w^2 - 0.48 w + 1)\).
- **The half square loss.** \(\ell(\mathbf w, z) = \tfrac12(\langle \mathbf w, \mathbf x \rangle - y)^2\) for one example \(z = (\mathbf x, y)\).
- **The two risks.** \(L_S(\mathbf w)\), the empirical risk or training loss, is the average loss over the training sequence \(S = (z_1, \dots, z_m)\). \(L_{\mathcal D}(\mathbf w)\), the true risk, is the loss averaged over the distribution \(\mathcal D\). The true risk of the night’s filter is its **production error**.
- **The regularized learner.** \(f_S(\mathbf w) = L_S(\mathbf w) + \lambda\|\mathbf w\|^2\) with \(\lambda > 0\), and the RLM rule returns \(A(S) = \operatorname{argmin}_{\mathbf w} f_S(\mathbf w)\), where \(f_S\) is smallest. With the half square loss this is **ridge regression**, and its weights solve \((2\lambda m I + A)\mathbf w = \mathbf b\), with \(A = \sum_i \mathbf x_i \mathbf x_i^\top\) and \(\mathbf b = \sum_i y_i \mathbf x_i\). (The matrix \(A\) and the learner \(A(S)\) share a letter. The learner always carries its argument.)
- **The replace-one sequence.** \(S^{(i)}\) is \(S\) with its \(i\)th example \(z_i\) replaced by a fresh example \(z' \sim \mathcal D\), drawn independently of \(S\). The **replace-one change** is \(\ell(A(S^{(i)}), z_i) - \ell(A(S), z_i)\).
- **Stability.** A learner is **on-average-replace-one-stable with rate \(\varepsilon(m)\)** when, for every distribution, the expected replace-one change is at most \(\varepsilon(m)\), a number that never grows as \(m\) grows.

And the identity that holds it together, the theorem that **stable rules do not overfit**. For every learner \(A\) and every distribution \(\mathcal D\), with \(S \sim \mathcal D^m\), \(z' \sim \mathcal D\) and \(i\) uniform on \([m] = \{1, \dots, m\}\), all independent:

::: formula
\[ \part{gap}{\mathbb E_{S}} \big[ \part{true}{L_{\mathcal D}(A(S))} - \part{train}{L_S(A(S))} \big] = \part{avg}{\mathbb E_{S, z', i}} \big[ \part{without}{\ell(A(S^{(i)}), z_i)} - \part{with}{\ell(A(S), z_i)} \big] \]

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
    <<gap|gap += <<true|L_D(w)>> - <<train|sum(loss(w, s) for s in S) / m>>>>
    <<avg|swap += <<without|loss(w_i, S[i])>> - <<with|loss(w, S[i])>>>>
print(round(gap / N, 3), round(swap / N, 3))
```

```text
0.128 0.128
```

- true: The true risk of the trained weight, its loss on fresh mail.
  Here: ERM in the one-word world, trained on five messages.
- train: Its average loss on its own five messages.
  Here: smaller on average, since it was fitted to them.
- gap: How much too good the learner looks on its own training sequence, averaged over sequences.
  Here: 0.128.
- without: What the learner that never saw \(z_i\) pays on it.
  Here: trained with the fresh message in its place.
- with: What the learner that trained on \(z_i\) pays on it.
  Here: the same message, the first learner.
- avg: The difference, averaged over sequences, fresh examples and positions.
  Here: 0.128 again.
- all: **The expected overfitting gap equals the expected replace-one change.**
  Here: two different computations, one number.
:::
:::

## Two bowls, one message apart

Start with a world you can hold in your hand: one word, one weight, three messages. The messages are \((0.4, +1)\), \((-0.4, -1)\), and \((0.4, -1)\), a junk-looking one that a user kept. The price is \(\lambda = 0.05\).

The training loss plus price is a bowl in \(w\), and ridge sits at the bottom, \(u = 0.5128\). Now the user changes their mind about that third message: it was junk after all. That’s a swap. You get a new bowl, and its bottom is at \(v = 1.5385\).

::: guess
The weight tripled. What stops one message from throwing it to 100?

- The price keeps the weight small, and small weights can’t move far: It does keep \(w\) under 3.2 here. But that fence would be the same with three messages or three million, and one message should count for less among millions.
+ The price makes the bowl curve, so walking away from its bottom costs something: Yes. Hold on to that.
- The new message is almost the old one: Not this one. Its label flipped, which is about as different as it gets.

---

It’s the **curvature**. A price of \(\lambda w^2\) guarantees that the bowl climbs at least \(\lambda (v - u)^2\) when you walk from its bottom \(u\) to any other point \(v\). And one message can only change the bowl so much. Put those two side by side and \(v\) can’t be far.
:::

Here are both bowls. Watch what happens when you walk from \(u\) to \(v\).

[[diagram:two-bowls]]

Say it in three lines, and you have the whole argument:

1. On the old bowl, walking from \(u\) to \(v\) climbs at least \(\lambda(v - u)^2 = 0.053\). That’s the floor, and it’s yours, because you chose \(\lambda\).
2. On the old bowl the climb turns out to be 0.137. On the new bowl, the same walk goes down, since \(v\) is its bottom.
3. Now subtract one walk from the other. The price and the two messages both bowls share are in both, so they cancel. What’s left is how much worse \(v\) does than \(u\) on the old third message, plus how much worse \(u\) does than \(v\) on the new one, each divided by 3: \(0.193 + 0.081 = 0.274\).

So \(0.053 \le 0.137 \le 0.274\): floor, climb, and climb plus drop. A big jump would force a big climb, and one message can’t pay for it. (Climb and drop are equal here because these two bowls happen to have the same shape. The argument never needs that.)

To turn this into a proof for every distribution, you need two things: that the floor is always there, and a limit on what one message can do.

::: /guess

## A bowl with a minimum steepness

First, the floor. Lesson 12a called a function convex when its graph lies below every chord, the straight segment between two points of the graph. Convex still allows a flat stretch, where the graph runs right along its chord. That’s the valley that let ERM slide.

Look at the little parabola \(0.05\,w^2\). Between \(w = 0\) and \(w = 1\), the middle of the chord is at height 0.025, and the parabola there is at 0.0125. It **sags** 0.0125 below its chord. Make the chord twice as wide, from \(-1\) to 1, and the sag is 0.05, four times as much. A sag of at least a fixed multiple of the width squared is what “strongly” means.

Here is a bumpier one, \(f(w) = 0.25\,w^2 + |w - 1|\), a parabola plus a corner. It is 0.5-strongly convex (the lemma below says why). At the middle of the chord from \(-2\) to 3 it has to sag at least 1.5625, and it sags 3.5625.

[[diagram:strong-convexity]]

**Definition (strongly convex function).** Take \(\sigma \ge 0\). We call \(f\) **\(\sigma\)-strongly convex** when every chord clears the graph by at least the margin below, whichever two ends \(\mathbf w, \mathbf u\) you pick and whatever share \(\alpha \in (0, 1)\) of the way you stop:

::: formula
\[ \begin{aligned} \part{left}{f(\part{point}{\alpha \mathbf w + (1 - \alpha)\mathbf u})} &\le \part{chord}{\alpha f(\mathbf w) + (1 - \alpha) f(\mathbf u)} \\ &\quad - \part{margin}{\frac{\sigma}{2}\,\alpha(1 - \alpha)\,\|\mathbf w - \mathbf u\|^2}. \end{aligned} \]

```python
f = lambda w: 0.05 * w * w
w, u, a, sigma = 1, 0, 0.5, 0.1
<<point|p = a * w + (1 - a) * u>>
<<left|left = f(p)>>
<<chord|chord = a * f(w) + (1 - a) * f(u)>>
<<margin|margin = sigma / 2 * a * (1 - a) * (w - u) ** 2>>
print(round(left, 4), round(chord - margin, 4))
```

```text
0.0125 0.0125
```

- point: A point on the segment from \(\mathbf u\) to \(\mathbf w\), a share \(\alpha\) of the way. The \(\alpha\) stays strictly between 0 and 1.
  Here: halfway, at 0.5.
- left: The function’s height there.
  Here: 0.0125.
- chord: The height of the straight line between the two ends of the graph, at the same spot.
  Here: 0.025.
- margin: The sag you demand. It fades to zero at the ends, is largest in the middle, and grows with the squared distance.
  Here: \(0.05 \cdot 0.25 \cdot 1 = 0.0125\).
- all: **The graph sags below each of its chords by at least a fixed multiple of the chord’s squared length.**
  Here: both sides are 0.0125, so the parabola meets the demand exactly.
:::

Every convex function is \(0\)-strongly convex, so this is convexity with a demand added. We write \(\sigma\) for the strength and keep \(\lambda\) for the price.

Three facts turn this into your floor.

**Lemma (strong convexity).**

1. The price sags by itself: \(\lambda \|\mathbf w\|^2\) is \(2\lambda\)-strongly convex.
2. Adding a convex function keeps the sag: if \(f\) is \(\sigma\)-strongly convex and \(g\) is convex, then \(f + g\) is still \(\sigma\)-strongly convex.
3. From a lowest point \(\mathbf u\) of a \(\sigma\)-strongly convex \(f\), climbing to any \(\mathbf w\) costs at least a parabola:
\[ f(\mathbf w) - f(\mathbf u) \ge \frac{\sigma}{2}\|\mathbf w - \mathbf u\|^2. \]
Tip: Walk away from the lowest point in any direction, and the function goes up at least as fast as a bowl.
Formal: For a \(\sigma\)-strongly convex \(f\) with minimizer \(\mathbf u\).

The third one is your floor: **from its lowest point, a strongly convex function climbs at least like \(\frac\sigma2\|\mathbf w - \mathbf u\|^2\).**

The idea behind 3 is short. Draw a chord from the bottom to anywhere. Just past the bottom the graph can’t be lower than the bottom, yet it has to hang a margin below the chord. So the chord must rise steeply enough to leave room. No slope or derivative is involved, so kinks are fine, which matters for the hinge and absolute losses.

::: fold Proofs of the three parts, with a check at a kink
*Proof of 1.* Expand the squared norm of a mixture. With \(\mathbf p = \alpha \mathbf w + (1 - \alpha)\mathbf u\),

\[ \|\mathbf p\|^2 = \alpha^2\|\mathbf w\|^2 + 2\alpha(1 - \alpha)\langle \mathbf w, \mathbf u \rangle + (1 - \alpha)^2\|\mathbf u\|^2. \]
Tip: The squared length of the mix, multiplied out the way you would expand \((a + b)^2\).

Now compute \(\alpha\|\mathbf w\|^2 + (1 - \alpha)\|\mathbf u\|^2 - \|\mathbf p\|^2\). The coefficient of \(\|\mathbf w\|^2\) is \(\alpha - \alpha^2 = \alpha(1 - \alpha)\), that of \(\|\mathbf u\|^2\) is \((1 - \alpha) - (1 - \alpha)^2 = \alpha(1 - \alpha)\), and the cross term is \(-2\alpha(1 - \alpha)\langle \mathbf w, \mathbf u \rangle\). Together,

\[ \begin{aligned} &\alpha\|\mathbf w\|^2 + (1 - \alpha)\|\mathbf u\|^2 - \|\mathbf p\|^2 \\ &\quad = \alpha(1 - \alpha)\left(\|\mathbf w\|^2 - 2\langle \mathbf w, \mathbf u \rangle + \|\mathbf u\|^2\right) \\ &\quad = \alpha(1 - \alpha)\|\mathbf w - \mathbf u\|^2. \end{aligned} \]
Tip: Mixing the two squared lengths gives more than the squared length of the mixed point, and the extra is set exactly by how far apart the two points are and where you stop between them.

Multiply by \(\lambda\): the chord of \(\lambda\|\cdot\|^2\) lies above the function by exactly \(\lambda\,\alpha(1 - \alpha)\|\mathbf w - \mathbf u\|^2 = \frac{2\lambda}{2}\alpha(1 - \alpha)\|\mathbf w - \mathbf u\|^2\). The definition holds with \(\sigma = 2\lambda\), with equality.

*Proof of 2.* Write the strong convexity inequality for \(f\) and the convexity inequality for \(g\) at the same \(\mathbf w, \mathbf u, \alpha\), and add them. The right sides add to \(\alpha(f + g)(\mathbf w) + (1 - \alpha)(f + g)(\mathbf u) - \frac\sigma2\alpha(1 - \alpha)\|\mathbf w - \mathbf u\|^2\), since \(g\) contributes no margin term.

*Proof of 3.* Write the definition with the mixture \(\mathbf u + \alpha(\mathbf w - \mathbf u) = \alpha\mathbf w + (1 - \alpha)\mathbf u\), subtract \(f(\mathbf u)\) from both sides, and divide by \(\alpha > 0\):

\[ \frac{f(\mathbf u + \alpha(\mathbf w - \mathbf u)) - f(\mathbf u)}{\alpha} \le f(\mathbf w) - f(\mathbf u) - \frac{\sigma}{2}(1 - \alpha)\|\mathbf w - \mathbf u\|^2. \]
Tip: Walk a fraction of the way from the bottom towards \(\mathbf w\): the climb, divided by that fraction, is at most the climb for the whole trip minus the sag.
Formal: The definition of strong convexity, with \(f(\mathbf u)\) subtracted and both sides divided by \(\alpha > 0\).

(The \(f(\mathbf u)\) terms: \(\alpha f(\mathbf w) + (1 - \alpha)f(\mathbf u) - f(\mathbf u) = \alpha(f(\mathbf w) - f(\mathbf u))\).) Since \(\mathbf u\) is a minimizer, the numerator on the left is at least 0, so the left side is at least 0. Therefore \(f(\mathbf w) - f(\mathbf u) \ge \frac\sigma2(1 - \alpha)\|\mathbf w - \mathbf u\|^2\) for every \(\alpha \in (0, 1)\). Let \(\alpha \to 0\). \(\blacksquare\)

The same proof works when \(\mathbf u\) is a minimizer over a convex set, such as a ball, and \(\mathbf w\) is in that set: the segment never leaves it.

**Check part 1 by machine.** At random points in \(\mathbb R^4\), the chord of \(\lambda\|\cdot\|^2\) sits above the function by exactly the margin.

```python
import random

rng, lam = random.Random(0), 0.3
f = lambda w: lam * sum(v * v for v in w)
sq = lambda w, u: sum((p - q) ** 2 for p, q in zip(w, u))
for _ in range(3):
    w = [rng.uniform(-5, 5) for _ in range(4)]
    u = [rng.uniform(-5, 5) for _ in range(4)]
    a = rng.random()
    mix = [a * p + (1 - a) * q for p, q in zip(w, u)]
    chord = a * f(w) + (1 - a) * f(u)
    dip = (2 * lam / 2) * a * (1 - a) * sq(w, u)
    print(round(chord - f(mix), 6), round(dip, 6))
```

It prints `2.765292 2.765292`, `0.290599 0.290599` and `3.51921 3.51921`: equality, every time.

**Now part 3 at a kink.** The function \(f(w) = 0.25\,w^2 + |w - 1|\) is a \(0.5\)-strongly convex function plus a convex one, so it is \(0.5\)-strongly convex, and part 3 promises \(f(w) - f(u) \ge 0.25\,(w - u)^2\) around its minimizer \(u\), though it has no derivative at \(w = 1\). At \(w = 3\), for instance, it climbs \(4.25 - 0.25 = 4\) where the floor asks for only 1.

```python
lam = 0.25
f = lambda w: lam * w * w + abs(w - 1)
grid = [i / 100 for i in range(-1000, 1001)]
u = min(grid, key=f)
ratios = [(f(w) - f(u)) / (w - u) ** 2 for w in grid if w != u]
print(u, round(min(ratios), 4))
```

It prints `1.0 0.2955`. The minimizer sits right on the kink, and across the grid the climb is never less than 0.2955 times the squared distance, above the promised 0.25.
:::

Now apply it. If every loss \(\ell(\cdot, z)\) is convex, their average \(L_S\) is convex, so by parts 1 and 2 the objective \(f_S = L_S + \lambda\|\cdot\|^2\) is **\(2\lambda\)-strongly convex**, on any data at all. By part 3, for every \(\mathbf v\),

\[ f_S(\mathbf v) - f_S(A(S)) \ge \lambda \|\mathbf v - A(S)\|^2. \]
Tip: Any other weights cost more than the winner, by at least \(\lambda\) times their squared distance from it.
Formal: \(f_S\) is \(2\lambda\)-strongly convex and \(A(S)\) is its minimizer.

There’s your floor, \(\lambda\) times the squared distance. Lesson 13a showed it for ridge. Now it holds for every convex loss.

::: fold Why the minimizer exists and there is only one
*At most one.* If \(\mathbf u\) and \(\mathbf u'\) both minimize \(f_S\), part 3 gives \(0 = f_S(\mathbf u') - f_S(\mathbf u) \ge \lambda\|\mathbf u' - \mathbf u\|^2\), so \(\mathbf u' = \mathbf u\). So \(A(S)\) is well defined, as soon as a minimizer exists.

*At least one.* Losses are nonnegative, so \(f_S(\mathbf w) \ge \lambda\|\mathbf w\|^2\), while \(f_S(\mathbf 0) = L_S(\mathbf 0)\). Every \(\mathbf w\) with \(\lambda\|\mathbf w\|^2 > L_S(\mathbf 0)\) is worse than \(\mathbf 0\), so we may search the closed ball \(\|\mathbf w\|^2 \le L_S(\mathbf 0)/\lambda\). A convex function on \(\mathbb R^d\) is continuous, and a continuous function on a closed bounded set attains its minimum.
:::

## How far one message can push

Second thing: what one message can do. You saw it with three messages, and the argument doesn’t care that there were three. Take any \(S\), any fresh \(z'\), any position \(i\), with convex losses. Let \(u = A(S)\) and \(v = A(S^{(i)})\). Climb from \(u\) to \(v\) on the old objective, note that the same walk goes down on the new one, and only the swapped pair is left over, divided by \(m\):

::: formula
\[ \begin{aligned} \part{floor}{\lambda \|A(S^{(i)}) - A(S)\|^2} &\le \part{old}{\frac{\ell(A(S^{(i)}), z_i) - \ell(A(S), z_i)}{m}} \\ &\quad + \part{new}{\frac{\ell(A(S), z') - \ell(A(S^{(i)}), z')}{m}}. \end{aligned} \]

```python
S, lam, z_new, i = [(.4, 1), (-.4, -1), (.4, -1)], .05, (.4, 1), 2
loss = lambda w, z: (w * z[0] - z[1]) ** 2 / 2
def A(S):
    a, b = sum(x * x for x, _ in S), sum(x * y for x, y in S)
    return b / (a + 2 * lam * len(S))
S_i = S[:i] + [z_new] + S[i + 1:]
w, v, z_i, m = A(S), A(S_i), S[i], len(S)
<<floor|floor = lam * (v - w) ** 2>>
<<old|old = (loss(v, z_i) - loss(w, z_i)) / m>>
<<new|new = (loss(w, z_new) - loss(v, z_new)) / m>>
print(round(w, 4), round(v, 4))
print(round(floor, 4), round(old + new, 4))
```

```text
0.5128 1.5385
0.0526 0.2735
```

- floor: \(\lambda\) times the squared distance between the two outputs: the climb you are sure of.
  Here: \(0.05 \cdot (1.5385 - 0.5128)^2 \approx 0.0526\).
- old: The replace-one change on \(z_i\), divided by \(m\): how much worse the new weights do on the message that left.
  Here: \(0.5786 / 3\).
- new: The same story backwards, on the message that arrived: the old weights never trained on \(z'\), and they pay more on it.
  Here: \(0.2419 / 3\).
- all: **\(\lambda\) times the squared movement is at most what the two swapped messages disagree about, divided by \(m\).**
  Here: \(0.0526 \le 0.2735\), with room to spare.
:::

We’ll call it the **stability inequality**. Read the right side again: no distribution in sight, just two messages and \(m\).

::: fold The stability inequality in four steps, and 10,000 random swaps
Fix \(S\), \(z'\) and \(i\), assume every loss \(\ell(\cdot, z)\) is convex, and let \(A(S) = \operatorname{argmin}_{\mathbf w} f_S(\mathbf w)\).

*Proof.*
::: steps
**The floor.** For every \(\mathbf v\): \(f_S(\mathbf v) - f_S(A(S)) \ge \lambda \|\mathbf v - A(S)\|^2\).
Why: \(f_S\) is \(2\lambda\)-strongly convex and \(A(S)\) minimizes it, so this is part 3 of the lemma with \(\sigma = 2\lambda\).
**Two objectives, one example apart.** For every \(\mathbf w\): \(L_S(\mathbf w) = L_{S^{(i)}}(\mathbf w) + \frac{\ell(\mathbf w, z_i) - \ell(\mathbf w, z')}{m}\).
Why: the two empirical risks share \(m - 1\) terms. Where \(S\) has \(\ell(\cdot, z_i)/m\), \(S^{(i)}\) has \(\ell(\cdot, z')/m\).
**Subtract at two points.** \(f_S(\mathbf v) - f_S(\mathbf u) = f_{S^{(i)}}(\mathbf v) - f_{S^{(i)}}(\mathbf u) + \frac{\ell(\mathbf v, z_i) - \ell(\mathbf u, z_i)}{m} + \frac{\ell(\mathbf u, z') - \ell(\mathbf v, z')}{m}\).
Why: use the line above at \(\mathbf v\) and at \(\mathbf u\), add the same penalty to both sides, and subtract.
**Pick the two bottoms.** Take \(\mathbf v = A(S^{(i)})\) and \(\mathbf u = A(S)\), drop \(f_{S^{(i)}}(\mathbf v) - f_{S^{(i)}}(\mathbf u)\), and bound the left side from below by the floor. \(\blacksquare\)
Why: \(\mathbf v\) minimizes \(f_{S^{(i)}}\), so the dropped difference is at most 0.
:::

Now try it on random swaps. In the one-word world ridge is \(w = \sum_i x_i y_i / ((0.16 + 2\lambda)m)\). The program prints the smallest and largest slack, right side minus left side.

```python
import random

def draw(rng):
    y = rng.choice((1, -1))
    return .4 * y * rng.choice((1, 1, 1, 1, -1)), y

loss = lambda w, z: (w * z[0] - z[1]) ** 2 / 2
lam, m, rng, slack = 0.05, 10, random.Random(2), []
A = lambda S: sum(x * y for x, y in S) / ((.16 + 2 * lam) * m)
for _ in range(10_000):
    S = [draw(rng) for _ in range(m + 1)]
    z, i = S.pop(), rng.randrange(m)
    u, v = A(S), A(S[:i] + [z] + S[i + 1:])
    d_i = loss(v, S[i]) - loss(u, S[i])
    d_z = loss(u, z) - loss(v, z)
    slack.append((d_i + d_z) / m - lam * (v - u) ** 2)
print(round(min(slack), 6), round(max(slack), 4))
```

It prints `0.0 0.0199`. Never negative. The 0 comes from swaps where \(z'\) gives the same product \(xy\) as \(z_i\): the two losses are then the same function, and nothing moves.
:::

Go and push a filter yourself. The lab trains ridge on \(m\) campaign messages, five weights this time, swaps one and retrains. It also works out the limit the stability inequality sets for that swap, \(\sqrt{\text{right side}/\lambda}\). The limit uses both sets of weights, so here it checks the inequality and doesn’t predict it.

[[lab]]

## From a push to a rate

The inequality still has the two filters on its right side. To get a number you can know in advance, you need to say how fast a loss can change. Lesson 12a gave you two speed limits, and each gives a rate.

For numbers in this part you need one more small world. Not the three messages above, which were one fixed handful, but a whole stream: mail where the only word is “free”, junk or keep by a fair coin, and the word’s number points the right way 8 times in 10 (\(x = 0.4\,y\), otherwise \(x = -0.4\,y\)). This is the **one-word world** from lesson 13a.

### When the loss has a speed limit

A loss is **\(\rho\)-Lipschitz** when moving the weights a distance \(\Delta\) changes it by at most \(\rho\Delta\). The hinge and absolute losses are, on messages no longer than \(\rho\).

Call the movement \(\Delta = \|A(S^{(i)}) - A(S)\|\). Each of the two differences on the right is at most \(\rho\Delta\), so \(\lambda\Delta^2 \le 2\rho\Delta/m\). One side grows with \(\Delta^2\), the other only with \(\Delta\), and the square wins unless \(\Delta\) is small:

\[ \Delta \le \frac{2\rho}{\lambda m}. \]
Tip: Swapping one message can move the weights only so far, and a heavier price or more messages make that distance smaller.
Formal: For convex, \(\rho\)-Lipschitz losses, with \(\Delta = \|A(S^{(i)}) - A(S)\|\).

The change in loss is at most \(\rho\) times that, so **for convex \(\rho\)-Lipschitz losses the learner is stable with rate \(2\rho^2/(\lambda m)\)**. In words: double the labels, and you halve that ceiling. In the one-word world with the absolute loss, \(\rho = 0.4\); with \(\lambda = 0.05\) and \(m = 20\) the ceiling is 0.32.

::: fold The Lipschitz rate as a statement, its proof, and 2,000 real swaps
**Corollary (Lipschitz rate).** Take losses \(\ell(\cdot, z)\) that are all convex and \(\rho\)-Lipschitz, and charge \(\lambda\|\mathbf w\|^2\) with \(\lambda > 0\). Then swapping one of \(m\) examples costs the RLM learner at most \(2\rho^2/(\lambda m)\) on average, on every distribution. That is its on-average-replace-one stability rate, and so also a ceiling on its expected overfitting gap:

::: formula
\[ \part{gap}{\mathbb E_{S \sim \mathcal D^m}\left[ L_{\mathcal D}(A(S)) - L_S(A(S)) \right]} \le \frac{\part{steep}{2\rho^2}}{\part{price}{\lambda}\, \part{data}{m}}. \]

```python
<<steep|rho = 0.4>>
<<price|lam = 0.05>>
<<data|m = 20>>
print(round(2 * rho / (lam * m), 2))
<<gap|print(round(<<steep|2 * rho ** 2>> / (<<price|lam>> * <<data|m>>), 2))>>
```

```text
0.8
0.32
```

- steep: A steeper loss hurts, and squared: once through the movement, once through the loss.
  Here: the absolute loss in the one-word world, \(\rho = 0.4\).
- price: A heavier price means a steeper bowl and less movement.
  Here: \(\lambda = 0.05\).
- data: One message out of more counts for less.
  Here: \(m = 20\), so \(\Delta \le 0.8\).
- gap: The overfitting gap, averaged over training sequences.
  Here: at most 0.32.
- all: **With a convex, \(\rho\)-Lipschitz loss, the regularized learner overfits, on average, by at most \(2\rho^2/(\lambda m)\).**
  Here: 0.32, on any distribution with \(|x| \le 0.4\).
:::

*Proof.* By Lipschitzness,

\[ \ell(A(S^{(i)}), z_i) - \ell(A(S), z_i) \le \rho\,\Delta, \qquad \ell(A(S), z') - \ell(A(S^{(i)}), z') \le \rho\,\Delta. \]
Tip: The loss has a speed limit, so moving the weights by \(\Delta\) can change the loss on either swapped message by at most \(\rho\) times \(\Delta\).

So the stability inequality gives \(\lambda\Delta^2 \le 2\rho\Delta/m\). If \(\Delta = 0\) there is nothing to prove. Otherwise divide by \(\lambda\Delta\) to get \(\Delta \le 2\rho/(\lambda m)\). Put that back into the first bound:

\[ \ell(A(S^{(i)}), z_i) - \ell(A(S), z_i) \le \rho\,\Delta \le \frac{2\rho^2}{\lambda m}. \]
Tip: Now that the distance the weights move has a limit, so does the rise in loss on the message that was taken out.

This holds for every \(S\), \(z'\) and \(i\), so it holds in expectation. The theorem that stable rules do not overfit turns it into the bound on the gap. \(\blacksquare\)

The absolute loss \(|wx - y|\) has a kink, so there’s no formula for the minimizer. A ternary search finds it: it works on any function of one variable with a single dip.

```python
import random

def draw(rng):
    y = rng.choice((1, -1))
    return .4 * y * rng.choice((1, 1, 1, 1, -1)), y

loss = lambda w, z: abs(w * z[0] - z[1])
rho, lam, m, rng, gaps = .4, .05, 20, random.Random(3), []
def rlm(S, lo=-20.0, hi=20.0):
    F = lambda w: lam * w * w + sum(loss(w, z) for z in S) / m
    for _ in range(100):
        a, b = lo + (hi - lo) / 3, hi - (hi - lo) / 3
        lo, hi = (lo, b) if F(a) <= F(b) else (a, hi)
    return lo
for _ in range(2000):
    S = [draw(rng) for _ in range(m + 1)]
    z, i = S.pop(), rng.randrange(m)
    w, w_i = rlm(S), rlm(S[:i] + [z] + S[i + 1:])
    gaps.append(loss(w_i, S[i]) - loss(w, S[i]))
print(round(sum(gaps) / 2000, 4), round(max(gaps), 4),
      round(2 * rho ** 2 / (lam * m), 4))
```

It prints `0.0305 0.16 0.32`. The average change is 0.0305, and even the worst swap out of 2,000, 0.16, stays under 0.32, as it must: the proof holds swap by swap.
:::

### When the slope has a speed limit

Your campaign filter pays the half square loss, and that has no speed limit: the further the score misses, the steeper it gets. What it does have is \(\beta\)-**smoothness**, a limit \(\beta\) on how fast the *slope* changes. For this loss \(\beta\) is just the squared length of the message. A campaign message has at most \(5 \cdot 0.44^2 = 0.968\).

A smooth loss that never goes below zero is nearly flat wherever it is small. It has to be: a steep slope right next to zero would carry it underneath. So if the two filters fit their own messages well, the swapped losses can’t change much, and the change comes out as a **share of the training loss**.

One catch: a single message’s loss also curves upward, by as much as \(\beta\), and it weighs \(1/m\) in the average. Your price has to curve harder than that: \(\lambda \ge 2\beta/m\).

So here is the second rate. **For convex, never-negative, \(\beta\)-smooth losses with \(\lambda \ge 2\beta/m\), the expected replace-one change is at most \(\frac{24\beta}{\lambda m}\) times the expected training loss**, which is the training loss of the learner’s own answer averaged over training sequences. The proof is the harder one, so it waits in the folds.

A share of the training loss isn’t yet one number for *every* distribution, because that loss could be huge. This is where lesson 12b’s extra promise does its job: **the all-zero weights never cost more than 1, on any example.** Ridge does at least as well as zero on its own objective, so its training loss is at most 1, and the rate is at most \(24\beta/(\lambda m)\) on every distribution. More generally, if \(\ell(\mathbf 0, z) \le C\) for every \(z\), the rate is at most \(24\beta C/(\lambda m)\).

::: fold The smooth rate as a statement, and its proof in four steps
**Corollary (smooth rate).** Now let every loss be convex, never negative and \(\beta\)-smooth, and let the price be heavy enough, \(\lambda \ge 2\beta/m\). Then the RLM learner with price \(\lambda\|\mathbf w\|^2\) has an expected replace-one change of at most a share of its expected training loss:

::: formula
\[ \part{change}{\mathbb E\left[ \ell(A(S^{(i)}), z_i) - \ell(A(S), z_i) \right]} \le \part{fraction}{\frac{24\beta}{\lambda m}}\,\part{fit}{\mathbb E_S\left[L_S(A(S))\right]}. \]

```python
from math import comb

beta, lam, m = 0.16, 0.05, 200
fit = 0
for k in range(m + 1):
    p = comb(m, k) * .8 ** k * .2 ** (m - k)
    w = .4 * (2 * k - m) / ((.16 + 2 * lam) * m)
    sq = k * (.4 * w - 1) ** 2 + (m - k) * (.4 * w + 1) ** 2
    <<fit|fit += p * sq / (2 * m)>>
<<fraction|fraction = 24 * beta / (lam * m)>>
<<change|print(round(fit, 4), round(fraction, 3), round(fraction * fit, 4))>>
```

```text
0.3453 0.384 0.1326
```

- fit: The **expected training loss**: the loss of the learner’s own answer on its own messages, averaged over training sequences.
  Here: the one-word world, counted exactly over how many of the 200 messages point the right way: 0.3453.
- fraction: The share of it that a swap can cost. It shrinks with \(\lambda\) and \(m\), and grows with \(\beta\).
  Here: \(24 \cdot 0.16 / 10 = 0.384\).
- change: The expected replace-one change.
  Here: at most 0.1326.
- all: **With a convex, smooth, nonnegative loss and enough price, the replace-one change is, on average, at most a fraction \(24\beta/(\lambda m)\) of the expected training loss.**
  Here: at most 38% of it.
:::

Lesson 12a proved two facts about these losses.

- *The quadratic ceiling.* If \(f\) is \(\beta\)-smooth, then \(f(\mathbf v) \le f(\mathbf w) + \langle \nabla f(\mathbf w), \mathbf v - \mathbf w \rangle + \frac\beta2\|\mathbf v - \mathbf w\|^2\).
- *Self-boundedness.* If \(f\) is \(\beta\)-smooth and nonnegative, then \(\|\nabla f(\mathbf w)\|^2 \le 2\beta f(\mathbf w)\). (Set \(\mathbf v = \mathbf w - \nabla f(\mathbf w)/\beta\) in the ceiling and use \(f(\mathbf v) \ge 0\).) Where the loss is small, its gradient is small.

Keep \(\Delta = \|A(S^{(i)}) - A(S)\|\), and write \(a = \ell(A(S), z_i)\) and \(b = \ell(A(S^{(i)}), z')\) for the loss of each output on the example it was trained on.

*Proof.* **Step 1: each swapped loss changes by little.** Apply the ceiling to \(\ell(\cdot, z_i)\) at \(\mathbf w = A(S)\), then Cauchy–Schwarz, then self-boundedness:

\[ \ell(A(S^{(i)}), z_i) - a \le \langle \nabla\ell(A(S), z_i), A(S^{(i)}) - A(S) \rangle + \frac\beta2\Delta^2 \le \sqrt{2\beta a}\;\Delta + \frac\beta2\Delta^2. \]
Tip: The loss on the removed message can rise by at most a slope part plus a bowl part, and the slope part is small when that loss was already small.

The same with the roles of \(S\) and \(S^{(i)}\) exchanged, for \(\ell(\cdot, z')\) at \(A(S^{(i)})\), gives

\[ \ell(A(S), z') - b \le \sqrt{2\beta b}\;\Delta + \frac\beta2\Delta^2. \]
Tip: The same bound from the other side: how much more the old weights can lose on the new message than the new weights do.

**Step 2: the minimizer moves by little.** Put both into the stability inequality:

\[ \lambda\Delta^2 \le \frac{\sqrt{2\beta}\,(\sqrt a + \sqrt b)\,\Delta + \beta\Delta^2}{m}. \]
Tip: Moving costs the learner at least \(\lambda\Delta^2\), and that cost can't be more than what the two bounds above allow, divided by \(m\).
Formal: The stability inequality with both bounds from step 1.

If \(\Delta = 0\) the change is 0 and we’re done. Otherwise multiply by \(m\), move \(\beta\Delta^2\) to the left, and divide by \(\Delta\): \((\lambda m - \beta)\Delta \le \sqrt{2\beta}(\sqrt a + \sqrt b)\). The assumption \(\beta \le \lambda m/2\) gives \(\lambda m - \beta \ge \lambda m/2 > 0\), so

\[ \Delta \le \frac{2\sqrt{2\beta}}{\lambda m}\left(\sqrt a + \sqrt b\right) = \frac{\sqrt{8\beta}}{\lambda m}\left(\sqrt a + \sqrt b\right). \]
Tip: Solved for the distance: the weights move little when both training losses were small, or when a heavy price or lots of messages hold them in place.
Formal: Needs \(\beta \le \lambda m / 2\).

**Step 3: back into step 1.** Substitute this for \(\Delta\) in the first inequality of step 1:

\[ \begin{aligned} &\ell(A(S^{(i)}), z_i) - a \\ &\quad \le \sqrt{2\beta a}\,\frac{\sqrt{8\beta}}{\lambda m}(\sqrt a + \sqrt b) + \frac\beta2\cdot\frac{8\beta}{(\lambda m)^2}(\sqrt a + \sqrt b)^2 \\ &\quad = \frac{4\beta}{\lambda m}\sqrt a(\sqrt a + \sqrt b) + \frac{4\beta^2}{(\lambda m)^2}(\sqrt a + \sqrt b)^2. \end{aligned} \]
Tip: Putting that limit on the movement back into the first bound leaves the rise in loss written only with the two training losses, \(a\) and \(b\).

Three small inequalities tidy it up. First, \(\sqrt a(\sqrt a + \sqrt b) \le (\sqrt a + \sqrt b)^2\), since \(\sqrt b \ge 0\). Second, \(\beta/(\lambda m) \le 1/2\) by assumption, so \(4\beta^2/(\lambda m)^2 \le 2\beta/(\lambda m)\). That makes the right side at most \(\frac{6\beta}{\lambda m}(\sqrt a + \sqrt b)^2\). Third, \((p + q)^2 \le 2(p^2 + q^2)\), because \(2(p^2 + q^2) - (p + q)^2 = (p - q)^2 \ge 0\). With \(p = \sqrt a\), \(q = \sqrt b\),

\[ \ell(A(S^{(i)}), z_i) - \ell(A(S), z_i) \le \frac{12\beta}{\lambda m}\left(\ell(A(S), z_i) + \ell(A(S^{(i)}), z')\right). \]
Tip: The loss on the removed message rises by at most the two training losses added together, times a factor that shrinks as the price or the number of messages grows.
Formal: For convex, nonnegative, \(\beta\)-smooth losses with \(\lambda \ge 2\beta/m\).

**Step 4: take expectations** over \(S, z', i\). The first term on the right has mean \(\mathbb E[L_S(A(S))]\), since \(i\) is uniform. So does the second: \(S^{(i)}\) is itself an i.i.d. sequence of \(m\) examples whose \(i\)th entry is \(z'\), so \(\ell(A(S^{(i)}), z')\) is distributed exactly like \(\ell(A(S), z_i)\). The right side therefore has mean \(\frac{24\beta}{\lambda m}\mathbb E[L_S(A(S))]\). \(\blacksquare\)

*The remark about \(C\).* If \(\ell(\mathbf 0, z) \le C\) for every \(z\), then for every \(S\), \(L_S(A(S)) \le L_S(A(S)) + \lambda\|A(S)\|^2 \le L_S(\mathbf 0) + \lambda\|\mathbf 0\|^2 \le C\), because \(A(S)\) minimizes the regularized objective.
:::

::: fold Is your filter smooth? Check it, and see how loose the bound is
For the half square loss, \(\nabla_{\mathbf w}\ell = (\langle \mathbf w, \mathbf x \rangle - y)\,\mathbf x\), so \(\|\nabla\ell(\mathbf v) - \nabla\ell(\mathbf w)\| = |\langle \mathbf v - \mathbf w, \mathbf x \rangle|\,\|\mathbf x\| \le \|\mathbf x\|^2\|\mathbf v - \mathbf w\|\), by Cauchy–Schwarz. So it is \(\beta\)-smooth with \(\beta = \|\mathbf x\|^2\), and in the campaign world \(\beta = 5 \cdot 0.44^2 = 0.968\) covers every message.

Here self-boundedness holds with equality. Since \(\|\nabla\ell\|^2 = (\langle \mathbf w, \mathbf x \rangle - y)^2\|\mathbf x\|^2 = 2\|\mathbf x\|^2\,\ell\), **the squared gradient is exactly \(2\|\mathbf x\|^2\) times the loss**:

```python
w, x, y = [0.3] * 5, [0.44, 0.36, 0.44, 0.44, 0.36], 1
miss = sum(a * b for a, b in zip(w, x)) - y
beta = sum(v * v for v in x)
grad = [miss * v for v in x]
loss = miss ** 2 / 2
print(round(beta, 4), round(sum(g * g for g in grad), 4),
      round(2 * beta * loss, 4))
```

It prints `0.84 0.1265 0.1265`.

And the bound next to the truth, in the one-word world with the half square loss, where \(\beta = 0.4^2 = 0.16\), with \(\lambda = 0.05\), \(m = 200\) (the condition holds easily, since \(2\beta/m = 0.0016\)). This time by simulation:

```python
import random

def draw(rng):
    y = rng.choice((1, -1))
    return .4 * y * rng.choice((1, 1, 1, 1, -1)), y

loss = lambda w, z: (w * z[0] - z[1]) ** 2 / 2
beta, lam, m, N = .16, .05, 200, 20_000
A = lambda S: sum(x * y for x, y in S) / ((.16 + 2 * lam) * m)
rng, swap, fit = random.Random(4), 0, 0
for _ in range(N):
    S = [draw(rng) for _ in range(m + 1)]
    z, i = S.pop(), rng.randrange(m)
    w, w_i = A(S), A(S[:i] + [z] + S[i + 1:])
    swap += loss(w_i, S[i]) - loss(w, S[i])
    fit += sum(loss(w, s) for s in S) / m
print(round(swap / N, 4), round(fit / N, 4))
print(round(24 * beta / (lam * m) * fit / N, 4))
```

It prints `0.002 0.3451`, then `0.1325`. The simulated change is 0.002 and the bound says 0.1325: true, and about 65 times too generous. A bound that has to hold for every distribution can’t be snug on a friendly one. Still, a loose bound you can prove beats a snug guess you can’t.
:::

## Fit pulls one way, stability the other

Put the two halves together. The expected true risk is the expected training loss plus the expected overfitting gap:

\[ \begin{aligned} \mathbb E_S[L_{\mathcal D}(A(S))] &= \mathbb E_S[L_S(A(S))] \\ &\quad + \mathbb E_S[L_{\mathcal D}(A(S)) - L_S(A(S))]. \end{aligned} \]
Tip: The average error on new mail is the average training error plus the average overfitting gap, because the training error was added and then taken away.

The second term is the replace-one change, which you’ve just bounded. A heavier \(\lambda\) shrinks the share \(24\beta/(\lambda m)\), and the whole Lipschitz bound. So turn \(\lambda\) up forever?

::: talk
**Stability:** More \(\lambda\), please. Every unit of it shrinks my share.

**Fit:** And drags the weights toward zero. My training loss goes up.

**Stability:** Sometimes, maybe.

**Fit:** Up, or at best flat. On any training sequence, a heavier price never gives you a better training loss.

**Stability:** Fine. And your favorite, \(\lambda\) near nothing, comes with no promise from me at all.

**Fit:** So we haggle.
:::

Fit is right about the training loss, on every training sequence. But you care about fresh mail.

::: guess
Twenty campaign messages a night, five twin words. Turn \(\lambda\) from almost nothing up to 100. What happens to the expected error on *fresh* mail?

- It falls all the way, because a steadier filter is a better one: Steadier, yes. Ask what a filter that never moves has learned.
- It rises all the way, because the price spoils the fit: It does spoil the fit to the training messages. Lesson 13a showed what happens with no price at all.
+ It falls, then rises again: Yes. Both of them are right, each at one end.
:::

[[diagram:valley]]

::: /guess

That’s the whole story of \(\lambda\), in the campaign world of lesson 13a. **On the left the bowl is too flat.** A few new messages throw the weights across the room, and fresh mail pays: 0.426 with no price at all. **On the right the bowl is too steep.** The weights can’t leave zero, the filter stops listening to the mail, and the error climbs to 0.499, next to the 0.5 of a filter that always says 0. In between, around \(\lambda = 0.03\), it’s 0.335. The best any weights can do here is 0.320.

::: fold The program behind the curve
It draws 3,000 training sequences of 20 messages, solves ridge for each \(\lambda\), and prints \(\lambda\), the average error on fresh mail and the average training loss. With no price the system can be singular on a rare sequence; this seed meets none.

```python
import random

def draw(rng):
    y = rng.choice((1, -1))
    f = .4 * y * rng.choice((1, 1, 1, 1, -1))
    return [f + rng.choice((.04, -.04)) for _ in range(5)], y

def fit(M, k):
    M = [row[:] for row in M]
    for i in range(5):
        M[i][i] += k
    for c in range(5):
        M[c] = [v / M[c][c] for v in M[c]]
        for r in set(range(5)) - {c}:
            M[r] = [v - M[r][c] * p for v, p in zip(M[r], M[c])]
    return [row[5] for row in M]

L_D = lambda w: (.16 * sum(w) ** 2 + .0016 * sum(v * v for v in w)
                 - .48 * sum(w) + 1) / 2
lams = (0, .001, .003, .01, .03, .1, .3, 1, 3, 10, 100)
rng, m, N = random.Random(5), 20, 3000
fresh, train = [0] * len(lams), [0] * len(lams)
for _ in range(N):
    S = [x + [y] for x, y in (draw(rng) for _ in range(m))]
    M = [[sum(r[i] * r[j] for r in S) for j in range(6)]
         for i in range(5)]
    for k, lam in enumerate(lams):
        w = fit(M, 2 * lam * m)
        fresh[k] += L_D(w) / N
        miss = [sum(a * b for a, b in zip(w, r)) - r[5]
                for r in S]
        train[k] += sum(e * e for e in miss) / (2 * m * N)
for lam, f, t in zip(lams, fresh, train):
    print(lam, round(f, 3), round(t, 3))
```

It prints:

```text
0 0.426 0.239
0.001 0.349 0.262
0.003 0.339 0.281
0.01 0.336 0.295
0.03 0.335 0.301
0.1 0.338 0.31
0.3 0.358 0.339
1 0.413 0.403
3 0.46 0.456
10 0.486 0.485
100 0.499 0.498
```
:::

This is the **fitting-stability tradeoff**, a cousin of lesson 5’s bias-complexity tradeoff and of lesson 12b’s choice of the ball radius \(B\).

You can’t draw that curve on real mail: it needs the distribution. What you *can* work out is the bound, the training loss plus the share a swap can cost. It has a low point of its own. Here it is in the one-word world with \(m = 200\), everything computed exactly.

[[diagram:tradeoff]]

Notice the awkward part. The one-word world has next to no valley in its *true* risk: one word has nothing to slide between, ERM is already steady, and from \(\lambda = 0.002\) up the true risk only rises. The bound can’t see that. **The bound picks the \(\lambda\) it can prove things about, not the truly best one.**

::: fold The table behind the figure, and the program
Each line shows \(\lambda\), the expected training loss, the expected true risk and the certified bound, summing over how many of the 200 messages point the right way, a binomial count.

```python
from math import comb

beta, m = .16, 200
L_D = lambda w: (.16 * w * w - .48 * w + 1) / 2
for lam in (.002, .005, .01, .02, .05, .1, .2):
    fit = risk = 0
    for k in range(m + 1):
        p = comb(m, k) * .8 ** k * .2 ** (m - k)
        w = .4 * (2 * k - m) / ((.16 + 2 * lam) * m)
        sq = k * (.4 * w - 1) ** 2 + (m - k) * (.4 * w + 1) ** 2
        fit += p * sq / (2 * m)
        risk += p * L_D(w)
    bound = (1 + 24 * beta / (lam * m)) * fit
    print(lam, round(fit, 4), round(risk, 4), round(bound, 4))
```

| \(\lambda\) | expected training loss | expected true risk | certified bound |
|---|---|---|---|
| 0.002 | 0.3185 | 0.3216 | 3.3762 |
| 0.005 | 0.3190 | 0.3220 | 1.5441 |
| 0.01 | 0.3206 | 0.3235 | 0.9363 |
| 0.02 | 0.3257 | 0.3282 | 0.6383 |
| 0.05 | 0.3453 | 0.3472 | 0.4778 |
| 0.1 | 0.3744 | 0.3759 | 0.4463 |
| 0.2 | 0.4111 | 0.4120 | 0.4505 |
:::

**Corollary (the certificate).** If every loss is convex, never negative and \(\beta\)-smooth, and \(\lambda \ge 2\beta/m\), then

::: formula
\[ \part{risk}{\mathbb E_S[L_{\mathcal D}(A(S))]} \le \part{factor}{\left(1 + \frac{24\beta}{\lambda m}\right)} \part{fit}{\mathbb E_S[L_S(A(S))]}. \]

```python
beta, lam, m = 0.16, 0.1, 200
<<fit|loss = 0.3744>>
<<factor|factor = 1 + 24 * beta / (lam * m)>>
<<risk|print(round(factor, 3), round(factor * loss, 4))>>
```

```text
1.192 0.4463
```

- fit: The expected training loss, something you can measure.
  Here: 0.3744 in the one-word world with \(m = 200\).
- factor: 1 for the training loss itself, plus the share a swap can cost.
  Here: \(1 + 3.84/20 = 1.192\).
- risk: The expected production error.
  Here: certified at 0.4463.
- all: **Expected production error is at most the expected training loss, inflated by \(1 + 24\beta/(\lambda m)\).**
  Here: 19% on top of it.
:::

There’s a second kind of promise, for when you haven’t measured anything. Compare yourself with any fixed vector \(\mathbf w^*\): on average you’re at most what it loses on fresh mail, plus its price \(\lambda\|\mathbf w^*\|^2\), plus the stability part. That’s an **oracle inequality**. It says how many examples make you almost as good as \(\mathbf w^*\), if you know how long \(\mathbf w^*\) is to set \(\lambda\). You usually don’t, so in practice you tune \(\lambda\) on a validation set (lesson 11). A known ceiling \(B\) on the length is the case where \(\lambda\) can be computed.

::: fold Why a heavier price never gives a better training loss
**Claim (more penalty, worse fit).** For a fixed \(S\) and \(0 < \lambda_1 < \lambda_2\), let \(\mathbf w_1\) and \(\mathbf w_2\) be the RLM outputs. Then \(\|\mathbf w_1\| \ge \|\mathbf w_2\|\) and \(L_S(\mathbf w_1) \le L_S(\mathbf w_2)\).

*Proof.* Each output beats the other on its own objective: \(L_S(\mathbf w_1) + \lambda_1\|\mathbf w_1\|^2 \le L_S(\mathbf w_2) + \lambda_1\|\mathbf w_2\|^2\) and \(L_S(\mathbf w_2) + \lambda_2\|\mathbf w_2\|^2 \le L_S(\mathbf w_1) + \lambda_2\|\mathbf w_1\|^2\). Add the two: the \(L_S\) terms cancel, leaving \((\lambda_2 - \lambda_1)(\|\mathbf w_2\|^2 - \|\mathbf w_1\|^2) \le 0\), so \(\|\mathbf w_2\| \le \|\mathbf w_1\|\). Put this into the first inequality: \(L_S(\mathbf w_1) - L_S(\mathbf w_2) \le \lambda_1(\|\mathbf w_2\|^2 - \|\mathbf w_1\|^2) \le 0\). \(\blacksquare\)
:::

::: fold The ceiling on the training loss, and the two oracle inequalities
The ceiling is this:

\[ \mathbb E_S[L_S(A(S))] \le L_{\mathcal D}(\mathbf w^*) + \lambda\|\mathbf w^*\|^2. \]
Tip: On average, the learner's training loss is no worse than what any fixed weights lose on new mail plus the price of those weights.
Formal: \(\mathbf w^*\) is chosen without looking at \(S\).

*Proof.* \(A(S)\) minimizes the regularized objective and the penalty is never negative, so

\[ L_S(A(S)) \le L_S(A(S)) + \lambda\|A(S)\|^2 \le L_S(\mathbf w^*) + \lambda\|\mathbf w^*\|^2. \]
Tip: Adding the price can only make the learner's loss bigger, and even that total is no more than the total for \(\mathbf w^*\), because the learner picked the smallest total there is.

Take expectations. Since \(\mathbf w^*\) is fixed, \(\mathbb E_S[L_S(\mathbf w^*)] = \frac1m\sum_i \mathbb E[\ell(\mathbf w^*, z_i)] = L_{\mathcal D}(\mathbf w^*)\), because each \(z_i \sim \mathcal D\). So \(\mathbb E_S[L_S(A(S))] \le L_{\mathcal D}(\mathbf w^*) + \lambda\|\mathbf w^*\|^2\). Adding the Lipschitz rate \(2\rho^2/(\lambda m)\) on the gap gives the Lipschitz oracle inequality. In the smooth case the gap is at most \(\frac{24\beta}{\lambda m}\mathbb E_S[L_S(A(S))]\), so the true risk is at most \((1 + \frac{24\beta}{\lambda m})\) times the expected training loss, and then the ceiling applies. \(\blacksquare\)

In the one-word world with the half square loss, the best fixed weight is the bottom of the parabola, \(w^* = 0.48/0.32 = 1.5\), with \(L_{\mathcal D}(1.5) = 0.32\). With \(\lambda = 0.1\) its price is \(0.1 \cdot 2.25 = 0.225\), so the ceiling on the expected training loss is 0.545. The exact expected training loss is 0.3744, comfortably below.

```python
L_D = lambda w: (.16 * w * w - .48 * w + 1) / 2
lam, w_star = .1, 0.48 / 0.32
print(w_star, round(L_D(w_star), 4), round(lam * w_star ** 2, 4),
      round(L_D(w_star) + lam * w_star ** 2, 4))
```

It prints `1.5 0.32 0.225 0.545`.

**Corollary (oracle inequality, Lipschitz case).** Pick any vector \(\mathbf w^*\) before seeing data. With convex, \(\rho\)-Lipschitz losses and price \(\lambda\|\mathbf w\|^2\), the expected true risk of RLM stays below that vector’s true risk, plus its price, plus the stability rate:

::: formula
\[ \part{risk}{\mathbb E_S[L_{\mathcal D}(A(S))]} \le \part{best}{L_{\mathcal D}(\mathbf w^*)} + \part{price}{\lambda\|\mathbf w^*\|^2} + \part{stab}{\frac{2\rho^2}{\lambda m}}. \]

```python
rho, lam, m, w_star = 0.4, 0.01, 2000, 2.5
<<best|best = .8 * abs(.4 * w_star - 1) + .2 * abs(.4 * w_star + 1)>>
<<price|price = lam * w_star ** 2>>
<<stab|stab = 2 * rho ** 2 / (lam * m)>>
print(round(best, 4), round(price, 4), round(stab, 4))
<<risk|print(round(best + price + stab, 4))>>
```

```text
0.4 0.0625 0.016
0.4785
```

- best: How good the comparison vector is on fresh mail.
  Here: absolute loss in the one-word world, where the best weight is 2.5, with risk 0.4.
- price: What being near \(\mathbf w^*\) costs you. This is the fit side, and it grows with \(\lambda\).
  Here: \(0.01 \cdot 6.25 = 0.0625\).
- stab: The overfitting allowance. It shrinks as \(\lambda\) grows.
  Here: \(2 \cdot 0.16 / 20 = 0.016\).
- risk: The production error, averaged over training sequences.
  Here: at most 0.4785.
- all: **At most the comparison vector’s true risk, plus its price, plus the stability allowance.**
  Here: \(0.4 + 0.0625 + 0.016\).
:::

**Corollary (oracle inequality, smooth case).** With convex, never-negative, \(\beta\)-smooth losses and \(\lambda \ge 2\beta/m\), the same vector \(\mathbf w^*\), whichever you picked, gives this chain:

::: formula
\[ \begin{aligned} \part{risk}{\mathbb E_S[L_{\mathcal D}(A(S))]} &\le \part{factor}{\left(1 + \frac{24\beta}{\lambda m}\right)}\part{fit}{\mathbb E_S[L_S(A(S))]} \\ &\le \part{factor}{\left(1 + \frac{24\beta}{\lambda m}\right)}\part{ceiling}{\left(L_{\mathcal D}(\mathbf w^*) + \lambda\|\mathbf w^*\|^2\right)}. \end{aligned} \]

```python
beta, lam, m, fit = 0.16, 0.1, 200, 0.3744
<<factor|factor = 1 + 24 * beta / (lam * m)>>
<<ceiling|ceiling = 0.32 + lam * 1.5 ** 2>>
<<fit|measured = factor * fit>>
<<risk|print(round(factor, 3), round(measured, 4))>>
print(round(factor * ceiling, 4))
```

```text
1.192 0.4463
0.6496
```

- factor: 1 for the training loss itself, plus the share a swap can cost.
  Here: \(1 + 3.84/20 = 1.192\).
- fit: The expected training loss, something you can measure.
  Here: 0.3744 in the one-word world with \(m = 200\).
- ceiling: A limit on that loss, from a comparison vector. Useful on paper, looser in practice.
  Here: \(\mathbf w^* = 1.5\) gives \(0.32 + 0.225 = 0.545\).
- risk: The expected production error.
  Here: certified at 0.4463 with the measured loss, at 0.6496 with the ceiling.
- all: **Expected production error is at most the expected training loss, inflated by \(1 + 24\beta/(\lambda m)\).**
  Here: 19% on top of it.
:::

For example, \(\lambda = 24\beta/m\) makes the factor 2: the expected true risk is at most twice the expected training loss, and that loss is at most \(L_{\mathcal D}(\mathbf w^*) + \frac{24\beta}{m}\|\mathbf w^*\|^2\).
:::

## Fix the bug

Time to face the auditor. In the campaign world the half square loss is convex, never negative and \(0.968\)-smooth, a number you know from how long a message can be. So for any \(\lambda \ge 2\beta/m\) you can put this in front of her:

\[ \begin{gathered} \text{expected production error} \\ \le \left(1 + \frac{24 \cdot 0.968}{\lambda m}\right) \times \text{expected training loss}. \end{gathered} \]
Tip: On average over training sets, the error on new mail is at most the training loss plus a percentage on top, and that percentage shrinks with more data or a higher price.
Formal: Needs \(\lambda \ge 2\beta/m\), here with \(\beta = 0.968\).

The bound needs no simulator. The one thing to measure is the training loss, and real mail hands you that with every night’s training: no extra labels, no swaps. The game below does use one, only to save you weeks of waiting.

Read the fine print with her. It’s about the average over training sequences, not about tonight. It assumes the messages are independent draws from one distribution, so a new campaign means measuring again. And one night’s training loss wobbles by about 0.01, so on real mail you’d average a good number of nights and sign with some room to spare. In the lab, 24,000 simulated retrains stand in for those nights, so its average is very close to exact.

Twenty labels a night was never going to certify anything: at \(m = 20\) and \(\lambda = 0.1\), the factor alone is about 12.6. So the manager has paid for 2,000. She has a target, and you choose \(\lambda\).

[[lab-act2]]

The hinge filter of lesson 12b gets a promise the same way. It isn’t smooth, but it is Lipschitz, so the same price makes it stable with rate \(2\rho^2/(\lambda m)\). One corrected label can only move its weights by \(2\rho/(\lambda m)\). Now you can say why.

And lesson 12b’s promise is kept in full: both of its kinds are **learnable** in lesson 3’s sense, within \(\varepsilon\) of the best with probability at least \(1 - \delta\), the smooth kind with its condition that all-zero weights never cost more than 1. The step from “on average” to “with probability” is short, and it’s under “Still not tired?”.

## Signed, for every distribution

::: recap
1. A price \(\lambda\|\mathbf w\|^2\) makes the objective \(2\lambda\)-**strongly convex**: leaving its bottom by a distance \(\Delta\) costs at least \(\lambda\Delta^2\).
2. Swapping one message changes the objective only through two losses divided by \(m\). So the minimizer can’t move far: that’s the **stability inequality**.
3. For convex losses, speed limits turn it into rates: \(2\rho^2/(\lambda m)\) if they are \(\rho\)-Lipschitz, and \(24\beta/(\lambda m)\) times the expected training loss if they are never negative and \(\beta\)-smooth, with \(\lambda \ge 2\beta/m\).
4. Too little \(\lambda\) and the learner jumps. Too much and it stops listening to the mail. Training loss plus stability is a promise about fresh mail, for every distribution, on average.
:::

Put that in front of the auditor. She asks what \(\beta\) is, asks where the training loss comes from, and signs. The filters ship and finally sit still. The manager is pleased for about a day.

Then she opens the retrain logs. The regularized hinge filter solves the right problem, but solving it exactly means reading the whole archive, two million messages and thousands more every day. One exact retrain now takes about six hours. The spammers change their campaign every morning, and your filter learns about it in the evening.

Every method you know reads all \(m\) examples before it says anything. **Could a learner look at a single message, nudge the weights, move on, and still come with a guarantee?** That’s the next lesson.

## Still not tired?

### What lesson 12b was promised

Lesson 12b said both of its kinds of problems can be learned and that the proof came later. Here it is, first about the average. The trick is to set \(\lambda\) from the numbers that describe the kind.

**Corollary (the Lipschitz kind, on average).** Your problem \((\mathcal H, Z, \ell)\) is convex-Lipschitz-bounded with numbers \(\rho\) and \(B\), and you have \(m\) examples. Charge \(\lambda = \sqrt{2\rho^2/(B^2 m)}\). The expected true risk of RLM then exceeds that of the best in \(\mathcal H\) by at most \(\rho B\sqrt{8/m}\):

::: formula
\[ \part{risk}{\mathbb E_S[L_{\mathcal D}(A(S))]} \le \part{best}{\min_{\mathbf w \in \mathcal H} L_{\mathcal D}(\mathbf w)} + \part{excess}{\rho B\sqrt{\frac8m}}. \]

```python
rho, B, m = 1, .7, 1568
excess = lambda lam: lam * B ** 2 + 2 * rho ** 2 / (lam * m)
grid = [k / 10000 for k in range(1, 5000)]
lam = min(grid, key=excess)
closed = (2 * rho ** 2 / (B ** 2 * m)) ** .5
print(lam, round(closed, 4))
<<excess|print(round(excess(lam), 4), round(rho * B * (8 / m) ** .5, 4))>>
```

```text
0.051 0.051
0.05 0.05
```

- best (no code): The true risk of the best vector in the class, lesson 12b’s ball of radius \(B\).
  Here: it depends on the mail.
- excess: How far above that best you can end up. It shrinks like one over the square root of \(m\).
  Here: \(0.7 \sqrt{8/1568} = 0.05\), and a grid search over \(\lambda\) finds the same.
- risk (no code): The expected production error of RLM with that \(\lambda\).
  Here: \(\lambda \approx 0.051\).
- all: **With \(\lambda\) set from \(\rho\), \(B\) and \(m\), RLM gets within \(\rho B\sqrt{8/m}\) of the best in the ball, on average.**
  Here: within 0.05.
:::

To be within \(\varepsilon > 0\) on average, then, \(m \ge 8\rho^2B^2/\varepsilon^2\) examples are enough, whatever the distribution. Halfspaces with the hinge loss are in. (The hinge keeps its limit \(\rho\) everywhere. If a loss keeps it only inside \(\mathcal H\), let RLM search inside \(\mathcal H\), and the same proof goes through.) The proof never used uniform convergence, and some problems of this kind don’t even have it, so this is a new road and not a detour.

::: fold The proof, and a note on staying inside the ball
*Proof.* Take \(\mathbf w^*\) a minimizer of \(L_{\mathcal D}\) over \(\mathcal H\) (if the minimum is not attained, take a near-minimizer and let the slack go to 0). It has \(\|\mathbf w^*\| \le B\), so the oracle inequality gives an excess of at most \(\lambda B^2 + 2\rho^2/(\lambda m)\). With \(c = 2\rho^2/m\), the function \(\lambda \mapsto \lambda B^2 + c/\lambda\) is smallest at \(\lambda = \sqrt{c/B^2}\), where both terms equal \(\sqrt{cB^2}\), so the sum is \(2B\sqrt c = 2B\sqrt{2\rho^2/m} = \rho B\sqrt{8/m}\). Finally, \(\rho B\sqrt{8/m} \le \varepsilon\) exactly when \(m \ge 8\rho^2B^2/\varepsilon^2\). \(\blacksquare\)

As stated, \(A(S)\) searches all of \(\mathbb R^d\) and may end up longer than \(B\). If you want a learner whose answer is always in \(\mathcal H\), minimize \(f_S\) over \(\mathcal H\) only. Every proof here goes through unchanged: part 3 of the lemma holds over a convex set, and \(\mathbf w^*\) is in it.
:::

**Corollary (the smooth kind, on average).** Now the problem is convex-smooth-bounded with numbers \(\beta\) and \(B\), its losses are \(\beta\)-smooth on all of \(\mathbb R^d\), and all-zero weights never cost more than 1: \(\ell(\mathbf 0, z) \le 1\) for every \(z\). Choose an accuracy \(\varepsilon \in (0, 1)\), collect \(m \ge 150\beta B^2/\varepsilon^2\) examples and charge \(\lambda = \varepsilon/(3B^2)\). Whatever the distribution,

\[ \mathbb E_S[L_{\mathcal D}(A(S))] \le \min_{\mathbf w \in \mathcal H} L_{\mathcal D}(\mathbf w) + \varepsilon. \]
Tip: With that many examples and that price, the learner's error on new mail is, on average, within \(\varepsilon\) of the best weights allowed.
Formal: For every \(\mathcal D\) in the convex-smooth-bounded problem described above.

With \(\beta = 1\), \(B = 0.7\) and \(\varepsilon = 0.05\) the theorem asks for 29,400 examples and \(\lambda \approx 0.034\).

::: fold The proof
*Proof.* First check that the smooth stability bound applies: \(\lambda m = \varepsilon m/(3B^2) \ge 150\beta B^2/(3B^2\varepsilon) = 50\beta/\varepsilon \ge 50\beta \ge 2\beta\), using \(\varepsilon < 1\). So \(\lambda \ge 2\beta/m\), and with \(C = 1\),

\[ \mathbb E_S[L_{\mathcal D}(A(S))] = \mathbb E_S[L_S(A(S))] + \text{expected gap} \le \left(L_{\mathcal D}(\mathbf w^*) + \lambda\|\mathbf w^*\|^2\right) + \frac{24\beta}{\lambda m}, \]
Tip: Error on new mail is training loss plus gap. The training loss is capped by what \(\mathbf w^*\) pays, price included, and the gap by \(24\beta/(\lambda m)\), since here the training loss is at most 1.

for every \(\mathbf w^*\). Take \(\mathbf w^*\) a minimizer of \(L_{\mathcal D}\) over \(\mathcal H\) (or a near-minimizer, as before). Then \(\lambda\|\mathbf w^*\|^2 \le \lambda B^2 = \varepsilon/3\), and \(\frac{24\beta}{\lambda m} = \frac{72\beta B^2}{\varepsilon m} \le \frac{72\varepsilon}{150} = 0.48\,\varepsilon\). The excess is at most \(\varepsilon/3 + 0.48\,\varepsilon < 0.82\,\varepsilon \le \varepsilon\). \(\blacksquare\)
:::

And the filter you’ve been running all along gets its theorem.

**Theorem (ridge regression learns).** Take messages \(\mathbf x \in \mathbb R^d\) no longer than 1, labels anywhere in \([-1, 1]\), and any distribution \(\mathcal D\) over such pairs. You want to do nearly as well as the best weights in the ball \(\mathcal H = \{\mathbf w : \|\mathbf w\| \le B\}\). Pick \(\varepsilon \in (0, 1)\), gather \(m \ge 150B^2/\varepsilon^2\) examples and run ridge with \(\lambda = \varepsilon/(3B^2)\). Then

\[ \mathbb E_{S \sim \mathcal D^m}[L_{\mathcal D}(A(S))] \le \min_{\mathbf w \in \mathcal H} L_{\mathcal D}(\mathbf w) + \varepsilon. \]
Tip: With enough messages and the price set as above, ridge regression ends up, on average, within \(\varepsilon\) of the best weights in the ball, whatever mix of mail it gets.
Formal: Needs \(\|\mathbf x\| \le 1\) and labels in \([-1, 1]\).

::: fold The proof, and what it costs in the campaign world
*Proof.* The half square loss is convex and nonnegative, and \(\beta\)-smooth with \(\beta = \|\mathbf x\|^2 \le 1\). The ball \(\mathcal H\) is convex with norms at most \(B\). And \(\ell(\mathbf 0, (\mathbf x, y)) = y^2/2 \le 1/2 \le 1\). So the problem is convex-smooth-bounded with \(\beta = 1\), and the previous corollary applies. \(\blacksquare\)

Every campaign message has \(\|\mathbf x\| \le 0.984 \le 1\) and \(y \in \{\pm 1\}\), and the best vector has length \(0.2994\sqrt5 \approx 0.67\), so \(B = 0.7\) contains it. Here are the sample sizes, next to the Lipschitz corollary for a 1-Lipschitz loss such as the absolute loss on messages in the unit ball:

```python
from math import ceil

B, rho, beta = .7, 1, 1
for eps in (.1, .05, .02):
    m_lip = ceil(8 * rho ** 2 * B ** 2 / eps ** 2)
    lam_lip = (2 * rho ** 2 / (B ** 2 * m_lip)) ** .5
    m_ridge = ceil(150 * beta * B ** 2 / eps ** 2)
    lam_ridge = eps / (3 * B ** 2)
    a = 24 * beta / (lam_ridge * m_ridge)
    extra = lam_ridge * B ** 2 + a
    print(eps, m_lip, round(lam_lip, 4), m_ridge,
          round(lam_ridge, 4), round(extra, 4))
```

| \(\varepsilon\) | Lipschitz: \(m\) | Lipschitz: \(\lambda\) | ridge: \(m\) | ridge: \(\lambda\) | ridge: proved excess |
|---|---|---|---|---|---|
| 0.1 | 392 | 0.102 | 7,350 | 0.068 | 0.0813 |
| 0.05 | 1,568 | 0.051 | 29,400 | 0.034 | 0.0407 |
| 0.02 | 9,800 | 0.0204 | 183,750 | 0.0136 | 0.0163 |

Each ridge row proves an excess of about \(0.81\,\varepsilon\), inside the promised \(\varepsilon\). These are archive sizes, not nightly ones: for this theorem to promise you’re within 0.02 of the best, it asks for 183,750 labelled messages. That is what the bound asks, not what the mail needs.
:::

::: fold From “on average” to “learnable”, with probability 1 − δ
Lesson 3 asks for a learner that answers inside \(\mathcal H\), and for a number of examples \(m_{\mathcal H}(\varepsilon, \delta)\) after which, on every distribution, \(L_{\mathcal D}(A(S)) \le \min_{\mathbf w \in \mathcal H} L_{\mathcal D}(\mathbf w) + \varepsilon\) with probability at least \(1 - \delta\). Take \(\varepsilon, \delta \in (0, 1)\).

Let the learner be RLM searching \(\mathcal H\) only (here \(\mathcal H\) is closed, such as the whole ball; for the smooth kind it must also hold \(\mathbf 0\), as the ball does, and the losses must be smooth on all of \(\mathbb R^d\)). The corollaries above still hold for it. Now the excess \(X = L_{\mathcal D}(A(S)) - \min_{\mathbf w \in \mathcal H} L_{\mathcal D}(\mathbf w)\) is never negative, so Markov’s inequality applies: \(\mathbb P[X > \varepsilon] \le \mathbb E[X]/\varepsilon\). Ask the corollaries for an average excess of \(\varepsilon\delta\), and the right side is at most \(\delta\).

- **Lipschitz kind.** \(m \ge 8\rho^2B^2/(\varepsilon\delta)^2\), with \(\lambda = \sqrt{2\rho^2/(B^2 m)}\).
- **Smooth kind, with \(\ell(\mathbf 0, z) \le 1\).** \(m \ge 150\beta B^2/(\varepsilon\delta)^2\). A learner isn’t told \(\varepsilon\) or \(\delta\), so set the price from \(m\): \(\lambda = \sqrt{50\beta/(3B^2 m)}\). That is \(\varepsilon_m/(3B^2)\) for the accuracy \(\varepsilon_m = \sqrt{150\beta B^2/m} \le \varepsilon\delta\), so the smooth corollary gives an average excess of at most \(\varepsilon_m\).

Both kinds are agnostic PAC learnable. \(\blacksquare\)
:::

### Ridge regression as code

It takes a training sequence of \(m\) examples with \(d\) features and the regularization weight \(\lambda\).

::: fold The algorithm, what it costs, and a build-it
```
Ridge(S, λ):
  A ← d×d matrix of zeros;  b ← vector of d zeros
  for i = 1..m:
    for j = 1..d:
      b[j] ← b[j] + y_i · x_{i,j}
      for k = 1..d:
        A[j][k] ← A[j][k] + x_{i,j} · x_{i,k}
  for j = 1..d:
    A[j][j] ← A[j][j] + 2λm
  solve A w = b by Gaussian elimination
  return w
```

**Cost.** Building \(A\) takes \(O(md^2)\) time and building \(\mathbf b\) takes \(O(md)\). Gaussian elimination on a \(d \times d\) system takes \(O(d^3)\). So ridge costs \(O(md^2 + d^3)\) time, and \(O(d^2)\) space beyond the data, since \(A\) and \(\mathbf b\) can be accumulated one example at a time. All eigenvalues of \(2\lambda m I + A\) are at least \(2\lambda m\), so elimination never meets a zero pivot in exact arithmetic, and the system is well conditioned when \(\lambda m\) is not tiny next to the largest eigenvalue of \(A\). Notice the factor \(m\): every retrain reads every example. That’s the six-hour problem in one letter.

**Build it yourself,** with only the standard library. The starter data has three words: “free” and “gift”, which are exact twins in every message, and “meeting”.

```python
S = [((0.4, 0.4, 0.0), 1), ((0.4, 0.4, 0.2), 1),
     ((0.4, 0.4, 0.6), -1), ((-0.4, -0.4, 0.6), -1),
     ((-0.4, -0.4, 0.2), -1), ((0.4, 0.4, 0.4), 1),
     ((-0.4, -0.4, 0.0), 1), ((-0.4, -0.4, 0.4), -1)]
lam, z = 0.05, ((0.4, 0.4, 0.6), 1)

def loss(w, z): ...
def ridge(S, lam): ...
def gradient(S, w, lam): ...

def singular_without_price():
    try:
        ridge(S, 0)
    except ZeroDivisionError:
        return True
    return False

def every_swap_obeys():
    w = ridge(S, lam)
    for i in range(len(S)):
        v = ridge(S[:i] + [z] + S[i + 1:], lam)
        lhs = lam * sum((a - b) ** 2 for a, b in zip(v, w))
        rhs = (loss(v, S[i]) - loss(w, S[i])
               + loss(w, z) - loss(v, z)) / len(S)
        if lhs > rhs + 1e-12:
            return False
    return True

assert singular_without_price()
assert ([round(v, 4) for v in ridge(S, lam)]
        == [0.4762, 0.4762, -0.625])
assert max(map(abs, gradient(S, ridge(S, lam), lam))) < 1e-9
assert every_swap_obeys()
```

1. Implement `loss` (the half square loss), `gradient` (the gradient of the ridge objective \(f_S\)) and `ridge`, which builds \(2\lambda m I + A\) and \(\mathbf b\) and solves by Gaussian elimination with partial pivoting. Raise `ZeroDivisionError` when the largest available pivot has absolute value below \(10^{-12}\). The four checks say that ERM fails on the twins, that ridge succeeds and splits the weight evenly between them, that the gradient vanishes at your solution, and that the stability inequality holds for every swap. Until you write the functions, they fail.
2. Rerun lesson 13a’s campaign week with your `ridge` in place of its `fit` and reproduce both of its tables.
3. Shrink \(\lambda\) toward 0 (0.01, 0.001, \(10^{-6}\)) on the starter data. What happens to the twin weights? Compare with lesson 9b’s pseudoinverse solution.
4. Measure the average replace-one change in the campaign world for \(\lambda \in \{0, 0.01, 0.1, 0.5\}\) with \(m = 20\), and check it against the true overfitting gap. Predict first which \(\lambda\) has the smallest gap, and whether that \(\lambda\) has the smallest production error.

:::

::: fold What you should see in tasks 3 and 4
Task 3: the twins stay equal. The three weights go to about \((0.588, 0.588, -0.938)\), \((0.621, 0.621, -1.056)\) and \((0.625, 0.625, -1.071)\). The last is the pseudoinverse solution, which splits the weight of two always-together words evenly.

Task 4: the change is about 0.18, 0.040, 0.027 and 0.015, and the production error about 0.425, 0.336, 0.338 and 0.379. So the heaviest price has the smallest gap, and it doesn’t have the smallest error: it fits worse.
:::

### What people get wrong

::: questions
**Isn’t strong convexity just convexity with a fancier name?** Convexity lets the graph run along a chord over a flat stretch, and that’s exactly the valley ERM slid along. Strong convexity forbids it. The price supplies the sag even when the loss has none.

**Isn’t more regularization always safer?** It shrinks the share a swap can cost, and it never fits the training sequence better. In the one-word table the certificate bottoms out near \(\lambda = 0.1\) and climbs again.

**Is the bound’s best \(\lambda\) the best \(\lambda\)?** No. The bound is a worst case over distributions. Use it to certify, and a validation set (lesson 11) to tune.

**So tonight’s filter is guaranteed?** No. These are bounds on the *expected* true risk over training sequences. Any single night can be worse. Problem 1 shows how to get a statement “with probability at least \(1 - \delta\)”.
:::

### Check yourself

::: pencil
Messages have length at most 1, the loss is the hinge, \(\lambda = 0.1\). How far can swapping one message move the weights when \(m = 1{,}000\), and how large can the expected overfitting gap be? What if you want that ceiling ten times lower without touching \(\lambda\)?

:::: answer Check your answer
\(\rho = 1\), so the movement is at most \(2/(0.1 \cdot 1000) = 0.02\) and the gap at most \(2/100 = 0.02\). To lower the ceiling tenfold at the same \(\lambda\), buy ten times the labels: \(m = 10{,}000\). Raising \(\lambda\) tenfold would do the same to the ceiling and could hurt the fit.
::::
:::

::: pencil
Take ridge regression on a fixed training sequence in the campaign world and let \(\lambda \to \infty\). What does \(A(S)\) tend to, and what happens to the training loss, to the stability part of the smooth bound, and to the certificate? Why can the certificate never fall below the expected training loss?

:::: answer Check your answer
The ridge solution \((2\lambda m I + A)^{-1}\mathbf b\) from lesson 13a goes to \(\mathbf 0\), so the training loss tends to \(L_S(\mathbf 0) = \tfrac12\) (since \(y^2 = 1\)). The stability part \(\frac{24\beta}{\lambda m}\mathbb E[L_S]\) tends to 0, so the certificate tends to 0.5. It is \((1 + \text{a positive number})\) times the expected training loss, so no \(\lambda\) certifies less than what the learner loses on its own messages. Perfectly stable, and it fits nothing.
::::
:::

::: pencil
Is a single half square loss \(\ell(\mathbf w, (\mathbf x, y)) = \tfrac12(\langle \mathbf w, \mathbf x \rangle - y)^2\), as a function of \(\mathbf w \in \mathbb R^5\), strongly convex? If yes, with which \(\sigma\); if not, name a direction along which it fails. What changes in the one-word world, where \(w\) is a single number and \(x = \pm 0.4\)? Why does the stability proof take its floor from the price and not from the loss?

:::: answer Check your answer
Not for any \(\sigma > 0\). Along a direction \(\mathbf u\) with \(\langle \mathbf u, \mathbf x \rangle = 0\) the loss doesn’t change at all, so the chord lies on the graph: \(\sigma = 0\). With one weight and \(x = \pm0.4\) it’s a parabola with second derivative \(x^2 = 0.16\), so it is 0.16-strongly convex. An average of losses is only as strongly convex as its flattest direction, which can be almost or exactly flat, depending on the data. The price adds \(2\lambda\) in every direction whatever the data, which is what a proof for every distribution needs.
::::
:::

::: pencil
Messages lie in the unit ball and labels in \([-1, 1]\). For the absolute loss with \(\mathcal H = \{\|\mathbf w\| \le 2\}\) and \(\varepsilon = 0.1\), how many examples does the Lipschitz corollary ask for, and with which \(\lambda\)? For ridge regression with the same \(B\) and \(\varepsilon\)? Check that the ridge choice satisfies \(\lambda \ge 2\beta/m\).

:::: answer Check your answer
Absolute loss: \(\rho = 1\), so \(m \ge 8 \cdot 4/0.01 = 3{,}200\) and \(\lambda = \sqrt{2/(4 \cdot 3200)} = 0.0125\). Ridge: \(\beta = 1\), so \(m \ge 150 \cdot 4/0.01 = 60{,}000\) and \(\lambda = 0.1/12 \approx 0.0083\), far above \(2/60{,}000\).
::::
:::

### Problems

::: pencil
**Problem 1 (from “on average” to “almost always”).** Someone hands you a learner \(A\) that always answers with a member of \(\mathcal H\), and a function \(m_{\mathcal H}\). With at least \(m_{\mathcal H}(\varepsilon)\) examples, on every distribution, its true risk averaged over training sequences is at most \(\varepsilon\) above the best in \(\mathcal H\). (a) Turn that into a promise about your one training sequence: show that \(m_{\mathcal H}(\varepsilon\delta)\) examples give an excess of at most \(\varepsilon\), except with probability at most \(\delta \in (0, 1)\). (b) Now the loss is between 0 and 1. Build a procedure whose need for data grows far more slowly as \(\delta\) shrinks: aim for about \(m_{\mathcal H}(\varepsilon/2)\lceil\log_2(1/\delta)\rceil + \frac{\log(4/\delta) + \log\lceil\log_2(1/\delta)\rceil}{\varepsilon^2}\) examples, constants aside. (Lesson 11 has the tool.)
:::

::: fold Three hints for problem 1, one at a time
1. Let \(X = L_{\mathcal D}(A(S)) - \min_h L_{\mathcal D}(h)\). Why is \(X \ge 0\), and what does Markov’s inequality say about it?
2. For (b), use Markov on several independent chunks, each with a failure chance of one half.
3. Then pick among the candidates on a validation set.
:::

::: fold Check your solution to problem 1
**(a)** \(A(S) \in \mathcal H\), so \(X \ge 0\). Feed \(A\) the accuracy \(\varepsilon\delta\): then \(\mathbb E[X] \le \varepsilon\delta\), and Markov gives \(\mathbb P[X > \varepsilon] \le \mathbb E[X]/\varepsilon \le \delta\).

**(b)** Take \(k = \lceil\log_2(2/\delta)\rceil\) chunks of \(m_{\mathcal H}(\varepsilon/2)\) examples each and run \(A\) on each. By Markov, a chunk’s answer has excess above \(\varepsilon\) with probability at most 1/2. The chunks are independent, so all are that bad with probability at most \(2^{-k} \le \delta/2\). Then choose the answer with the smallest risk on \(n = \lceil(\log(4/\delta) + \log k)/\varepsilon^2\rceil\) fresh examples. By Hoeffding and the union bound (lesson 11), except with probability \(\delta/2\), all \(k\) estimates are within \(\varepsilon/\sqrt2\) of the truth, so choosing costs at most \(\sqrt2\,\varepsilon\). With probability at least \(1 - \delta\) the excess is at most \((1 + \sqrt2)\varepsilon\). Run the same procedure with \(\varepsilon/3\) in place of \(\varepsilon\) and the excess is below \(\varepsilon\), with the constants in the sample size changed. \(\blacksquare\)
:::

::: pencil
**Problem 2 (other norms).** Replace \(\|\cdot\|\) everywhere by an arbitrary norm, and define strong convexity with respect to it by the same inequality. (a) Show that parts 2 and 3 of the strong convexity lemma still hold. (b) Let \(R\) be \(2\lambda\)-strongly convex with respect to this norm, let \(A(S) = \operatorname{argmin}_{\mathbf w}(L_S(\mathbf w) + R(\mathbf w))\), and assume every loss is convex and \(\rho\)-Lipschitz with respect to the same norm: \(\ell(\mathbf w, z) - \ell(\mathbf v, z) \le \rho\|\mathbf w - \mathbf v\|\). Prove that \(A\) is on-average-replace-one-stable with rate \(2\rho^2/(\lambda m)\).
:::

::: fold Three hints for problem 2, one at a time
1. For part 2, did the proof use anything about the Euclidean norm?
2. For part 3, check that it never used an inner product.
3. For (b), redo the floor, the decomposition and the Lipschitz step in order.
:::

::: fold Check your solution to problem 2
**(a)** Part 2 adds two inequalities, and part 3 only rearranges, divides by \(\alpha\), uses that \(\mathbf u\) is a minimizer and lets \(\alpha \to 0\). Neither looks inside the norm. **(b)** \(L_S\) is convex and \(R\) is \(2\lambda\)-strongly convex, so \(f_S = L_S + R\) is too (part 2), and \(f_S(\mathbf v) - f_S(A(S)) \ge \lambda\|\mathbf v - A(S)\|^2\) (part 3). Splitting \(f_S - f_{S^{(i)}}\) into the two swapped losses uses no norm, so the stability inequality holds. Lipschitzness gives \(\lambda\Delta^2 \le 2\rho\Delta/m\), so \(\Delta \le 2\rho/(\lambda m)\) and the change is at most \(\rho\Delta \le 2\rho^2/(\lambda m)\). \(\blacksquare\)
:::
