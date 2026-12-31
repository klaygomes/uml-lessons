# Convex Learnability and Surrogates

## Count one thing, minimize another

Operations has sent your certificate back, unsigned.

“Your proof is about **ten training messages**,” they write. “We want a promise about **next month’s mail**. And we count **mistakes**, not logistic loss.”

Then come the terms. Before anybody trains anything, you hand over a written bound: the filter’s expected share of mistakes on fresh mail is at most **0.36**. And you may pay for at most **3,000 labels**.

Your colleague isn’t worried. “It’s convex. Of course it learns. Just add labels.”

Two questions, then. **Is convex enough to learn?** And what can you walk downhill on, when you’re judged on a loss that nobody can minimize?

::: fold Forgot the ten messages or a word from lesson 12a? They’re all here
Each message is \(\mathbf x = (1, \text{free}, \text{meeting})\): a constant 1 for the bias term, then two word counts. The label is \(+1\) for junk and \(-1\) for keep.

| message | \(\mathbf x = (1, \text{free}, \text{meeting})\) | label \(y\) |
|---|---|---|
| A | \((1, 3, 0)\) | \(+1\) |
| B | \((1, 2, 1)\) | \(+1\) |
| C | \((1, 4, 2)\) | \(+1\) |
| D | \((1, 1, 0)\) | \(+1\) |
| E | \((1, 1, 2)\) | \(-1\) |
| F | \((1, 0, 1)\) | \(-1\) |
| G | \((1, 2, 3)\) | \(-1\) |
| H | \((1, 0, 0)\) | \(-1\) |
| B′ | \((1, 2, 1)\) | \(-1\) |
| E′ | \((1, 1, 2)\) | \(+1\) |

- **Signed score** \(y\langle \mathbf w, \mathbf x \rangle\): positive when the filter agrees with the label. The **0-1 loss** is 1 for a mistake (a score of zero counts as one) and 0 otherwise. Lesson 9a’s \(\mathbf w^\circ = (-1, 2, -2)\) makes only the two forced mistakes, B′ and E′: its 0-1 risk is 0.2, the floor on these messages.
- **Length** \(\|\mathbf x\|\): the square root of the sum of the squared entries. The longest message is C, \(\sqrt{21} \approx 4.58\), and \(R\) is our name for a limit on every message’s length.
- **Convex set**: it contains the segment between any two of its points, like the ball \(\{\mathbf w : \|\mathbf w\| \le B\}\). **Convex function**: the graph never pokes above the chord, \(f(\alpha\mathbf u + (1 - \alpha)\mathbf v) \le \alpha f(\mathbf u) + (1 - \alpha) f(\mathbf v)\) for \(\alpha \in [0, 1]\). Then a local minimum is global, and every tangent is a floor, \(f(\mathbf u) \ge f(\mathbf w) + \langle \nabla f(\mathbf w), \mathbf u - \mathbf w \rangle\).
- **Convex losses** stay convex after a linear function, under maxima, and under sums with weights that aren’t negative. So the square loss, the logistic loss and the **hinge loss** \(\max\{0, 1 - y\langle \mathbf w, \mathbf x \rangle\}\) are convex in \(\mathbf w\).
- **\(\rho\)-Lipschitz**: the value never moves more than \(\rho\) times as far as the input. Constants multiply under composition, so the hinge loss on a message \(\mathbf x\) is \(\|\mathbf x\|\)-Lipschitz in \(\mathbf w\).
- **\(\beta\)-smooth**: the gradient is \(\beta\)-Lipschitz. A \(\beta\)-smooth curve of the score, fed through a message \(\mathbf x\), is \(\beta\|\mathbf x\|^2\)-smooth. A step of size \(1/\beta\) against the gradient lowers \(f\) by at least \(\|\nabla f\|^2/(2\beta)\), and a nonnegative smooth \(f\) is **self-bounded**, \(\|\nabla f(\mathbf w)\|^2 \le 2\beta f(\mathbf w)\). Softplus, \(\log(1 + e^x)\), is \(\frac14\)-smooth; through a message \(\mathbf x\) the square loss is \(2\|\mathbf x\|^2\)-smooth and the logistic loss \(\|\mathbf x\|^2/4\)-smooth.
- **Convex learning problem** \((\mathcal H, Z, \ell)\): the class \(\mathcal H\) is a convex set and every \(\ell(\cdot, z) \ge 0\), the loss as a function of the weights, is convex. ERM, which returns \(\operatorname{argmin}_{\mathbf w \in \mathcal H} L_S(\mathbf w)\), is then a convex optimization problem.
- **Certificate**: for convex differentiable \(f\) and every \(\mathbf u\) with \(\|\mathbf u\| \le B\), \(f(\mathbf w) - f(\mathbf u) \le \|\nabla f(\mathbf w)\|(\|\mathbf w\| + B)\).
:::

## Is convexity enough?

Let’s be fair to your colleague and write the bet down properly. **Learnable** is lesson 3’s promise: some learner, given enough labels, ends up within \(\varepsilon\) of the best true risk in the class, except with probability at most \(\delta\). “Enough” may depend on \(\varepsilon\) and \(\delta\), but not on which world the mail comes from. The long name is **agnostic PAC learnable**.

And it’s a reasonable bet. Halfspaces are learnable (lessons 6a and 9a). Lesson 4’s discretization trick says that a class described by \(d\) numbers needs labels in proportion to \(d\). So take the smallest case there is, a single number.

::: guess
One weight to learn. Square loss, a perfect bowl on every example. With enough labels, is it learnable?

- Yes, and easily: One number can’t need much. That’s the natural bet.
- Yes, but it takes a mountain of labels: A careful bet. Would any mountain do?
+ No, and that’s not a typo: Right, and it’s worth seeing why.

---

No. Neither of those reasons reaches this case. Lesson 6a was about yes-or-no labels, where the worst a mistake can cost is 1. The discretization trick assumed a loss with a ceiling, and a few bits per number. A square loss has no ceiling. Let’s build the trap.
:::

### Two worlds, one stack of labels

The filter has one weight. It reads one number \(x\) about a message, answers \(wx\), and should have answered \(y\). That costs \((wx - y)^2\). An **example** \(z = (x, y)\) is that pair of numbers.

Mail comes in two kinds: an everyday one, \(z_2 = (\mu, -1)\), and a rare one, \(z_1 = (1, 0)\). The \(\mu\) (“mu”) is a very small number. Now picture two worlds, one at a time.

**World 2**, \(\mathcal D_2\), is the dull one: the everyday message, every single time. Its cost \((w\mu + 1)^2\) is zero at \(w = -1/\mu\), so it wants a huge negative weight.

**World 1**, \(\mathcal D_1\), is the same, except that now and then, with probability \(\mu\), the rare message arrives. It charges \(w^2\). Answer world 2’s huge weight and that bill is enormous, too enormous for its rarity to save you. Answer \(w = -1\) instead: the rare message costs 1, almost never, and the everyday one costs about 1. World 1 can’t do much better than that, so it settles near \(-1\), with a risk of about 1.

You buy \(m\) labels, and here’s the nasty part. The one who builds the worlds knows \(m\), and makes \(\mu\) so small that your whole stack is the everyday message at least 99 times in 100, even in world 1. For 100 labels that’s \(\mu\) of about 1 in 20,000, which puts world 2’s favorite weight at about \(-19{,}900\). In world 2 the stack is certain. **In both worlds you’re handed the same stack of labels.**

[[diagram:two-worlds]]

::: pencil
Same numbers, \(m = 100\). You try to meet in the middle and answer \(\hat w = -10{,}000\) (“w hat” is the learner’s answer). Roughly what does each world charge you?

:::: answer Check your answer
World 2: \((\mu \hat w + 1)^2\) is about \((-0.5 + 1)^2\), so **0.25**. World 1: the rare message costs \(\hat w^2\), 100 million, once in 19,900 times: about **5,000**, against a best of about 1. So much for the middle.
::::
:::

What a world charges you *beyond its own best* is your **excess risk**. That’s what the promise is about: it has to be at most \(\varepsilon\). Say operations wants \(\varepsilon = 0.01\): you may be at most 0.01 worse than the best.

Now you know the trap, and you may answer anything you like. The catch: the adversary chooses the world **after** seeing your answer.

[[lab]]

More labels did not help. The lowest you can hold the adversary to is 0.956 with 10 labels, 0.986 with 100, 0.996 with 1,000 and 0.999 with 10,000. It creeps *up*, because more labels let the adversary hide a rarer message, while the chance that your whole stack is \(z_2\) stays at 0.995.

So your colleague’s bet is lost, and this is what you’ve just played:

**Claim (linear regression in one dimension is not learnable).** Let \(\mathcal H = \mathbb R\), examples \(z = (x, y) \in \mathbb R^2\), and the square loss \(\ell(w, (x, y)) = (wx - y)^2\) (no bias term). This problem is convex, and it is not agnostic PAC learnable by any deterministic algorithm.

A **deterministic** algorithm is one where the same training sequence always gives the same answer. The trick of the proof is short: **the learner sees the same stack in both worlds, so it answers the same, and one of the two worlds makes it pay.** (A slightly longer argument handles learners that flip coins.)

::: fold The full proof, in four steps, with its program
*Proof.* We’ll assume somebody has a winner and break it. So let \(A\) be a deterministic algorithm, and suppose it keeps the promise on this problem. That means it comes with a label count \(m(\varepsilon, \delta)\): pick any accuracy \(\varepsilon\), any risk of failure \(\delta\) and any distribution \(\mathcal D\), hand \(A\) at least that many examples, drawn i.i.d. from \(\mathcal D\) (independently, each from the same \(\mathcal D\)), and except with probability at most \(\delta\) its answer \(\hat w = A(S)\) satisfies

::: formula
\[ \part{excess}{\part{mine}{L_{\mathcal D}(\hat w)} - \part{best}{\min_w L_{\mathcal D}(w)}} \le \part{eps}{\varepsilon}. \]

```python
mine, best, eps = 1.004, 1.0, 1 / 100
excess = <<excess|<<mine|mine>> - <<best|best>>>>
print(round(excess, 3), excess <= <<eps|eps>>)
```

```text
0.004 True
```

- mine: The true risk of the weight the learner returned.
  Here: say 1.004.
- best: The smallest true risk any weight reaches, the best in the class.
  Here: say 1.
- excess: The difference is the excess risk.
  Here: 0.004.
- eps: The excess you said you would tolerate.
  Here: the \(1/100\) chosen below.
- all: **The learner’s true risk is within \(\varepsilon\) of the best possible.**
  Here: \(0.004 \le 0.01\), a pass.
:::

Choose \(\varepsilon = 1/100\) and \(\delta = 1/2\), take any \(m \ge m(\varepsilon, \delta)\), and set \(\mu = \log(100/99)/(2m)\).

**Step 1: two worlds.** \(\mathcal D_1\) puts probability \(\mu\) on \(z_1 = (1, 0)\) and probability \(1 - \mu\) on \(z_2 = (\mu, -1)\). \(\mathcal D_2\) puts all its probability on \(z_2\).

**Step 2: both worlds usually show the same training sequence.** Let \(E\) be the event that all \(m\) examples are \(z_2\). Under \(\mathcal D_2\) it has probability 1. Under \(\mathcal D_1\) the examples are independent and each is \(z_2\) with probability \(1 - \mu\). We need the inequality \(1 - x \ge e^{-2x}\) for \(x \in [0, 1/2]\). To see it, let \(q(x) = \log(1 - x) + 2x\). Then \(q(0) = 0\), \(q(1/2) = 1 - \log 2 > 0\), and \(q''(x) = -1/(1 - x)^2 < 0\), so \(q\) is concave (upside-down convex). A concave function lies above its chord, and this chord runs from 0 up to a positive value, so \(q \ge 0\). Here \(\mu \le \log(100/99)/2 < 0.006\), so

::: formula
\[ \part{left}{(1 - \mu)^m} \ge \part{mid}{e^{-2 \part{mm}{\mu m}}} = \part{end}{\frac{99}{100}}. \]

```python
import math

m = 100
mu = math.log(100 / 99) / (2 * m)
left = <<left|(1 - mu) ** m>>
mid = <<mid|math.exp(-2 * <<mm|mu * m>>)>>
print(f"{mu:.3g}", round(left, 4), round(mid, 4))
```

```text
5.03e-05 0.995 0.99
```

- left: One everyday draw has probability \(1 - \mu\). There are \(m\) independent draws, so multiply it by itself \(m\) times.
  Here: with \(m = 100\), 0.995.
- mm: The number \(\mu\) was chosen so that this product doesn’t depend on \(m\): \(2\mu m = \log(100/99)\).
  Here: \(\mu = 5.03 \times 10^{-5}\).
- mid: The inequality \(1 - x \ge e^{-2x}\), used on each of the \(m\) factors.
  Here: 0.99.
- end (no code): \(e\) to the power \(-\log t\) is \(1/t\).
  Here: \(t = 100/99\).
- all: **All \(m\) draws are the everyday example with probability at least 99%.**
  Here: \(0.995 \ge 0.99\).
:::

So under either distribution, with probability at least 0.99 the learner sees \(S_2 = (z_2, \dots, z_2)\). Because \(A\) is deterministic, on \(S_2\) it outputs one fixed number; call it \(\hat w\).

**Step 3: the adversary picks the world after seeing \(\hat w\).** There are two cases, split at \(-1/(2\mu)\).

*If \(\hat w < -1/(2\mu)\), pick \(\mathcal D_1\).* Keep only the rare example’s term of the risk (the other term is a square, so it can’t be negative): \(L_{\mathcal D_1}(\hat w) \ge \mu (\hat w \cdot 1 - 0)^2 = \mu \hat w^2 > \mu \cdot \frac{1}{4\mu^2} = \frac{1}{4\mu}\). The best in the class is no worse than \(w = 0\): \(\min_w L_{\mathcal D_1}(w) \le L_{\mathcal D_1}(0) = \mu \cdot 0 + (1 - \mu)(0 - (-1))^2 = 1 - \mu\). So

::: formula
\[ \part{excess}{L_{\mathcal D_1}(\hat w) - \min_w L_{\mathcal D_1}(w)} \ge \part{floor}{\part{rare}{\frac{1}{4\mu}} - \part{zero}{(1 - \mu)}} > \part{eps}{\varepsilon}. \]

```python
import math

mu = math.log(100 / 99) / 200
rare = <<rare|1 / (4 * mu)>>
zero = <<zero|1 - mu>>
floor = <<floor|rare - zero>>
print(round(floor), floor > <<eps|1 / 100>>)
```

```text
4974 True
```

- rare: What the learner pays at least, through the rare example alone.
  Here: about 4,975.
- zero: What \(w = 0\) pays. The best weight pays no more.
  Here: just under 1.
- floor: The learner’s risk minus the best is at least the difference.
  Here: about 4,974.
- excess (no code): So that is a floor under the excess risk.
  Here: the excess at the cut.
- eps: Since \(\mu < 0.006\), \(1/(4\mu) > 41\), far above \(\varepsilon\).
  Here: \(1/100\).
- all: **A very negative weight is wrecked by the rare example.**
  Here: `4974 True`.
:::

*If \(\hat w \ge -1/(2\mu)\), pick \(\mathcal D_2\).* Then \(\mu \hat w \ge -1/2\), so \(L_{\mathcal D_2}(\hat w) = (\mu \hat w + 1)^2 \ge (1/2)^2 = 1/4\), while \(w = -1/\mu\) has loss 0, so \(\min_w L_{\mathcal D_2}(w) = 0\). The excess is at least \(1/4 > \varepsilon\).

**Step 4: conclude.** In the chosen world, \(E\) has probability at least 0.99, and on \(E\) the learner’s excess risk exceeds \(\varepsilon\). So it fails with probability at least \(0.99 > \delta = 1/2\), against the assumption. Since \(A\) was any deterministic algorithm, none learns the problem. \(\square\)

The same numbers at \(m = 100\), and then, over a fine grid of every \(\hat w\) the learner might answer, the *smaller* of the two charges the adversary can make.

```python
import math

m = 100
mu = math.log(100 / 99) / (2 * m)
L1 = lambda w: mu * w ** 2 + (1 - mu) * (mu * w + 1) ** 2
L2 = lambda w: (mu * w + 1) ** 2
w1 = -(1 - mu) / (1 + mu - mu * mu)
print(round(w1, 4), round(L1(w1), 4))
cut = -1 / (2 * mu)
print(round(L1(cut) - L1(w1), 1), L2(cut))
grid = [-k / (10000 * mu) for k in range(-5000, 25001)]
print(round(min(max(L1(w) - L1(w1), L2(w)) for w in grid), 2))
```

It prints `-0.9999 0.9999`, then `4974.2 0.25`, then `0.99`. The best weight of world 1 is \(-0.9999\) (`w1` is where the derivative of its quadratic is zero), with risk 0.9999. At the cut the two worlds charge an excess of 4,974 and 0.25. And whatever the learner answers, one world charges about 0.99 (0.986 to be exact), almost a hundred times the \(\varepsilon\) we asked for.
:::

### “So bound the weights”

That’s the obvious repair. The trouble seemed to be that the learner had to choose between \(-1\) and \(-19{,}900\), so forbid the huge one. Fix a number \(B\) in advance and only allow \(\|\mathbf w\| \le B\).

::: guess
Keep the square loss, and allow only \(|w| \le 1\). A convex class, bounded, with a convex loss. Learnable now?

- Yes, the huge weights are gone: They are. The adversary still has the messages to play with.
- Yes, with enough labels: It waits to hear how many labels you bought, then builds the worlds.
+ No: Right. The damage just moves somewhere else.

---

The adversary moves it from the weight into the message. The rare one becomes \(z_1 = (1/\mu, 0)\), the everyday one \(z_2 = (1, -1)\). Now the rare message costs \((w/\mu)^2\), and a small change in \(w\) swings that cost wildly. Its slope \(2w/\mu^2\) reaches \(2/\mu^2\) on the class, about \(8 \times 10^8\) with 100 labels.
:::

::: fold The bounded proof and its program
Let \(\mathcal H = \{w : |w| \le 1\}\), \(z_1 = (1/\mu, 0)\), \(z_2 = (1, -1)\), \(\mathcal D_1\) with mass \(\mu\) on \(z_1\) and \(\mathcal D_2\) with all its mass on \(z_2\). Steps 2 and 4 of the proof above don’t change. In step 3, if the learner returns \(\hat w < -1/2\), pick \(\mathcal D_1\):

\[ \begin{aligned} L_{\mathcal D_1}(\hat w) - \min_w L_{\mathcal D_1}(w) &\ge \mu (\hat w / \mu)^2 - L_{\mathcal D_1}(0) \\ &\ge \frac{1}{4\mu} - (1 - \mu) > \varepsilon, \end{aligned} \]
Tip: If the learner answers below \(-1/2\), the rare message alone costs it so much that it ends up more than \(\varepsilon\) worse than the best weight for that world.
Formal: Uses \(\min_w L_{\mathcal D_1}(w) \le L_{\mathcal D_1}(0)\).

because the rare term is \(\mu (\hat w/\mu)^2 = \hat w^2/\mu > \frac{1}{4\mu}\) when \(\hat w^2 > \frac14\), and \(L_{\mathcal D_1}(0) = 1 - \mu\) as before. It’s the chain you read above, with a new rare term. If \(\hat w \ge -1/2\), pick \(\mathcal D_2\): \(L_{\mathcal D_2}(\hat w) - \min_w L_{\mathcal D_2}(w) \ge (-1/2 + 1)^2 - 0 > \varepsilon\), since \(w = -1\) is in the class and has loss 0.

For three values of \(\mu\), this finds the smallest excess the learner can hope for, on a fine grid of \(\hat w\) in \([-1, 1]\):

```python
for mu in (0.1, 0.01, 0.001):
    L1 = lambda w: mu * (w / mu) ** 2 + (1 - mu) * (w + 1) ** 2
    L2 = lambda w: (w + 1) ** 2
    grid = [-1 + k / 1000 for k in range(2001)]
    best1 = min(L1(w) for w in grid)
    worst = min(max(L1(w) - best1, L2(w)) for w in grid)
    print(mu, round(worst, 3))
```

It prints `0.1 0.497`, `0.01 0.812` and `0.001 0.939`. As \(\mu\) shrinks, which is what more labels let the adversary do, the charge climbs towards 1. With the \(\mu\) of 10, 100, 1,000 and 10,000 labels, the bounded game gives the same four numbers as the unbounded one. Only the steepness changes: \(2/\mu^2\) is \(7.92 \times 10^6\) at 10 labels and \(7.92 \times 10^{10}\) at 1,000.
:::

Both times something was left open until the adversary knew your label count: first how far the weights could go, then how **steep** the loss could get. So close both doors in advance.

## Two kinds you can learn

You have both speed limits from lesson 12a. **\(\rho\)-Lipschitz**: the loss never moves more than \(\rho\) times as far as \(\mathbf w\) does. **\(\beta\)-smooth**: its slope never changes more than \(\beta\) times as fast. We’ll use the first.

**Definition (convex-Lipschitz-bounded problem).** Call a learning problem \((\mathcal H, Z, \ell)\) **convex-Lipschitz-bounded**, with parameters \(\rho\) and \(B\), when both of these hold:

- you choose your weights from a convex set \(\mathcal H\), and none of them is longer than \(B\): \(\|\mathbf w\| \le B\) for every \(\mathbf w \in \mathcal H\);
- whichever example \(z \in Z\) turns up, its loss \(\ell(\cdot, z)\), read as a function of the weights, is convex and \(\rho\)-Lipschitz.

In plain words: **a ball of weights, and for every message a bowl with a speed limit.**

Your filter can be one. Take halfspaces with the hinge loss, weights in the ball \(\|\mathbf w\| \le B\), and messages no longer than \(R\). The ball is convex and bounded, and the hinge loss is convex and \(\|\mathbf x\|\)-Lipschitz, so \(R\)-Lipschitz. **The parameters are \(R\) and \(B\).** On the ten messages, \(R = \sqrt{21}\).

And the two traps? The first had no \(B\) at all. The second had \(B = 1\), but nobody had fixed a limit on the steepness in advance, so the adversary made it \(2/\mu^2\).

::: fold The smooth kind, and two more examples
**Definition (convex-smooth-bounded problem).** Call it **convex-smooth-bounded**, with parameters \(\beta\) and \(B\), when both of these hold:

- you choose your weights from a convex set \(\mathcal H\), and \(\|\mathbf w\| \le B\) for every \(\mathbf w \in \mathcal H\);
- whichever example \(z \in Z\) turns up, its loss \(\ell(\cdot, z)\) is convex, never negative, and \(\beta\)-smooth.

One warning about this kind. The promise that it can be learned asks for one more thing: **the all-zero weights never cost more than 1**, \(\ell(\mathbf 0, z) \le 1\) for every \(z \in Z\). The fold after this one shows why.

“Nonnegative” is there to make the loss self-bounded, \(\|\nabla \ell\|^2 \le 2\beta \ell\), which takes the place of the Lipschitz condition in the proofs to come.

**Smooth: guessing a number, squared miss.** A message is a vector \(\mathbf x \in \mathbb R^d\) no longer than \(\sqrt{\beta/2}\), its target \(y\) lies between \(-1\) and \(1\) (so zero weights pay at most 1), the weights fill the ball \(\|\mathbf w\| \le B\), and the cost is \((\langle \mathbf w, \mathbf x \rangle - y)^2\). It is convex and never negative, and \((2\|\mathbf x\|^2)\)-smooth. Since \(2\|\mathbf x\|^2 \le 2 \cdot \beta/2 = \beta\), the parameters are \(\beta\) and \(B\).

**Lipschitz: the same guesser, absolute miss.** Now let messages be no longer than \(\rho\) and charge \(|\langle \mathbf w, \mathbf x \rangle - y|\). The absolute value is convex and 1-Lipschitz, and it comes after the linear function \(\mathbf w \mapsto \langle \mathbf w, \mathbf x \rangle - y\). So the loss is convex and \(\|\mathbf x\|\)-Lipschitz, hence \(\rho\)-Lipschitz, and the parameters are \(\rho\) and \(B\).
:::

::: fold Why the smooth kind needs that extra promise
Take one weight with \(|w| \le 1\), messages that are always \(x = 1\), and the squared miss \((w - y)^2\). It’s convex and 2-smooth, so it is convex-smooth-bounded with \(\beta = 2\) and \(B = 1\). Now let the number \(y\) be as large as it likes, and build two worlds again.

- **Calm world:** \(y = 0\), always.
- **Spiky world:** \(y = 1/\mu\) with probability \(\mu\), otherwise 0, with \(\mu = \log(100/99)/(2m)\).

In both, your \(m\) examples all have \(y = 0\) with probability at least 0.99, so a deterministic learner answers the same \(\hat w\). The calm world’s best weight is 0, and you pay an excess of \(\hat w^2\). The spiky world’s risk is \((1 - \mu) w^2 + \mu (w - 1/\mu)^2 = w^2 - 2w + 1/\mu\), best at \(w = 1\), and you pay an excess of \((\hat w - 1)^2\). Whatever \(\hat w\) is, one of the two is at least \(1/4\).

The loss stayed smooth and the weights stayed short. The damage hides in the number to guess, where even the zero weight pays \(1/\mu^2\). The condition \(\ell(\mathbf 0, z) \le 1\) forbids exactly that.
:::

### The promise

**The Lipschitz kind is learnable. The smooth kind is too, with one more promise: the all-zero weights never cost more than 1, on any example.** You’ll prove both later on. Today you only need what comes out of the first. There is a simple learner, stochastic gradient descent (it nudges the weights a little after each example, then averages them), which looks at each example once. If the loss keeps its limit \(\rho\) for all weights, as the hinge does, its answer \(\bar{\mathbf w}\) (“w bar”) on \(m\) i.i.d. examples satisfies

::: formula
\[ \part{avg}{\mathbb E_S \left[ \part{mine}{L_{\mathcal D}(\bar{\mathbf w})} \right]} \le \part{best}{\min_{\mathbf w \in \mathcal H} L_{\mathcal D}(\mathbf w)} + \part{extra}{\frac{\part{rho}{\rho} \, \part{ball}{B}}{\part{root}{\sqrt m}}}. \]

```python
import math

rho, B, m = math.sqrt(21), 1.0, 3000
extra = <<extra|<<rho|rho>> * <<ball|B>> / <<root|math.sqrt(m)>>>>
print(round(extra, 4))
```

```text
0.0837
```

- rho: How steep a message’s loss can be.
  Here: the longest of the ten messages, \(\sqrt{21} \approx 4.58\).
- ball: How far from zero the weights may go.
  Here: \(B = 1\).
- root: More labels help, but slowly: four times the labels halve the charge.
  Here: \(\sqrt{3{,}000} \approx 54.8\).
- extra: A ceiling on the price of learning from \(m\) examples.
  Here: 0.0837.
- best (no code): The best true risk in the class. No amount of data gets you under it.
  Here: it depends on the mail.
- mine (no code): The true risk of the weights the learner returns.
  Here: it depends on the stack of labels it got.
- avg (no code): \(\mathbb E_S\) is the average over all the training sequences you might have drawn, each weighted by its probability.
  Here: not one stack of 3,000 labels, but all of them.
- all: **On average over training sequences, the learner is within \(\rho B/\sqrt m\) of the best in the class.**
  Here: at most 0.0837 above the best.
:::

Two things to notice. The number of words \(d\) appears nowhere, so your vocabulary can be as large as you like. And this promise is about an *average* over training sequences, not “with probability at least \(1 - \delta\)”. There are tools for that second kind, later on.

::: fold How many labels for an excess of ε?
Ask for \(\rho B / \sqrt m \le \varepsilon\) and solve for \(m\):

::: formula
\[ \part{m}{m} \ge \frac{\part{top}{\rho^2 B^2}}{\part{eps}{\varepsilon^2}}. \]

```python
import math

rho2, B, eps = 21, 1.0, 0.05
m = <<m|math.ceil(<<top|rho2 * B ** 2>> / <<eps|eps ** 2>>)>>
print(m)
```

```text
8400
```

- top: Steepness times radius, squared.
  Here: \(21 \cdot 1\).
- eps: The excess you tolerate, squared.
  Here: \(0.05^2 = 0.0025\).
- m: The labels that are enough.
  Here: 8,400.
- all: **This many examples bring the expected excess risk down to \(\varepsilon\).** Half the \(\varepsilon\) costs four times the labels.
  Here: 8,400 labels for 0.05.
:::
:::

## Surrogate losses: count one, minimize another

So the hinge loss comes with a promise. Operations counts mistakes. And the 0-1 loss isn’t convex, so none of this applies to it; when no halfspace gets everything right, finding the best one is NP-hard. The popular way out is to use a stand-in.

**Definition (convex surrogate loss).** Say \(\ell\) is the loss you’re judged on. Another loss is a **convex surrogate** for it when it passes two tests:

1. it’s convex in the weights, so you can walk down it;
2. whatever the weights and whatever the example, it charges at least as much as \(\ell\) does.

You already own one. **The hinge loss is a convex surrogate for the 0-1 loss.** Lesson 12a showed it’s convex. For the upper bound, take the signed score \(z = y\langle \mathbf w, \mathbf x \rangle\) and look at the two cases.

*Proof.* If \(z \le 0\), the 0-1 loss is 1, and the hinge loss \(\max\{0, 1 - z\}\) is at least \(1 - z \ge 1\). If \(z > 0\), the 0-1 loss is 0, and the hinge loss, a maximum with 0, is at least 0. Either way \(\ell^{0-1}(\mathbf w, (\mathbf x, y)) \le \ell^{\text{hinge}}(\mathbf w, (\mathbf x, y))\). \(\square\)

Two names in the picture, B′ and E′. They are the two of lesson 12a’s ten messages whose word counts match another message with the opposite label. Lesson 9a’s filter, \(\mathbf w^\circ = (-1, 2, -2)\), gets just those two wrong, which is as few as anyone can.

[[diagram:hinge]]

::: talk
**Zero-One:** Operations reads *my* number, one point per mistake. Why is a stand-in doing my job?

**Hinge:** Because nobody can walk on you. You’re flat almost everywhere.

**Zero-One:** Flat and fair. B′ is one mistake, and you charge it 2. You charge E′ 4.

**Hinge:** I’m never below you. Get my number low and yours is at least as low.

**Zero-One:** And when you pick the weights that suit you best, do they suit me best?

**Hinge:** Not always. And my ceiling sits higher than your best. You’re about to compute by how much.
:::

::: fold The ten messages under both losses
With lesson 9a’s \(\mathbf w^\circ\): the signed scores, the two losses, and a grid check of the upper bound.

```python
S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
     ((2, 1), -1), ((1, 2), 1)]
X, Y = [(1,) + x for x, _ in S], [y for _, y in S]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
w = (-1, 2, -2)
z = [y * dot(w, x) for x, y in zip(X, Y)]
zero_one = [int(t <= 0) for t in z]
hinge = [max(0, 1 - t) for t in z]
print(z)
print(zero_one, sum(zero_one) / 10)
print(hinge, sum(hinge) / 10)
grid = [k / 100 for k in range(-500, 501)]
print(all(max(0, 1 - t) >= (t <= 0) for t in grid))
```

It prints

```
[5, 1, 3, 1, 3, 3, 3, 1, -1, -3]
[0, 0, 0, 0, 0, 0, 0, 0, 1, 1] 0.2
[0, 0, 0, 0, 0, 0, 0, 0, 2, 4] 0.6
True
```

The hinge risk is 0.6 where the 0-1 risk is 0.2: never below, and harsher on confident mistakes.
:::

The hinge isn’t the only stand-in. The **logistic loss** of lesson 9b is convex but doesn’t qualify: at a score of 0 it’s \(\log 2 \approx 0.69\), below the 1 it has to cover. So lesson 12a’s proof was about the bowl, not about mistakes. Divide it by \(\log 2\) and you get the **base-2 logistic loss**, \(\log_2(1 + e^{-z})\), which does. The **square surrogate** \((1 - z)^2\) qualifies too. You’ll have all three in the lab.

::: fold Why those two qualify, and their speed limits
The base-2 logistic loss equals 1 at \(z = 0\), only decreases, and stays positive, so it is at least the 0-1 loss at every \(z\). As a function of the signed score it is convex, \((1/\log 2)\)-Lipschitz, and \((1/(4\log 2))\)-smooth. The square surrogate \((1 - z)^2\) is convex, never negative, and at least 1 when \(z \le 0\).
:::

### What the stand-in costs

Say a learner \(A\) keeps its promise on the hinge loss:

\[ L^{\text{hinge}}_{\mathcal D}(A(S)) \le \min_{\mathbf w \in \mathcal H} L^{\text{hinge}}_{\mathcal D}(\mathbf w) + \varepsilon. \]
Tip: On new mail, the learner's average hinge loss is at most \(\varepsilon\) above the smallest one that any allowed weights can get.

Here \(L^{\text{hinge}}_{\mathcal D}\) is the true risk measured with the hinge: the average hinge loss on a fresh example from \(\mathcal D\). The hinge is at least the 0-1 loss on every example, so its average is at least as big too. Shrink the left side to mistakes and the inequality still holds:

\[ L^{0-1}_{\mathcal D}(A(S)) \le \min_{\mathbf w \in \mathcal H} L^{\text{hinge}}_{\mathcal D}(\mathbf w) + \varepsilon. \]
Tip: The learner's rate of mistakes on new mail stays under the same ceiling, because counting mistakes never gives a bigger number than the hinge does.
Formal: The ceiling uses the best hinge risk in \(\mathcal H\), not the best 0-1 risk.

**A promise about mistakes, paid for in hinge loss.** To see what you’re paying, add and subtract the best 0-1 risk in the class.

Let’s do it on a world small enough to compute, the one your next lab runs on. Mail is one of eight types, A to H: the ten messages without B′ and E′, each with probability \(1/8\). Each comes with its usual label with probability 0.95 and the opposite one with probability 0.05 (your users misclick). No message is longer than \(\sqrt{21}\). No filter can do better than 0.05 here, and \(\mathbf w^\circ\) does exactly that. Shrinking \(\mathbf w^\circ\) changes no verdict, so it fits in any ball.

Try the ball \(B = 1\), with 3,000 labels. A computer search says the hinge risk is lowest there at \(\mathbf w^\circ/3\), where it is 0.3292. Add the price of the labels, \(\rho B/\sqrt m = 0.084\), and your first certificate reads 0.41. Here’s what it’s made of: **0.05 that nobody can avoid, 0.28 for using the hinge, and 0.08 for having only 3,000 labels.**

[[diagram:decomposition]]

The same three pieces in symbols. Here \(\varepsilon\) is \(\rho B/\sqrt m\), and since that promise was an average, read the left side as an average over training sequences too.

::: formula
\[ \begin{aligned} L^{0-1}_{\mathcal D}(A(S)) \le {} & \underbrace{\part{app}{\min_{\mathbf w \in \mathcal H} L^{0-1}_{\mathcal D}(\mathbf w)}}_{\text{approximation error}} \\ & + \underbrace{\part{opt}{\left( \part{bh}{\min_{\mathbf w \in \mathcal H} L^{\text{hinge}}_{\mathcal D}(\mathbf w)} - \min_{\mathbf w \in \mathcal H} L^{0-1}_{\mathcal D}(\mathbf w) \right)}}_{\text{optimization error}} \\ & + \underbrace{\part{est}{\varepsilon}}_{\text{estimation error}}. \end{aligned} \]

```python
import math

T = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1)]
w = (-1 / 3, 2 / 3, -2 / 3)
z = [y * (w[0] + w[1] * x[0] + w[2] * x[1]) for x, y in T]
h = lambda t: max(0.0, 1 - t)
<<app|approx = 0.05>>
<<bh|best_hinge = sum(0.95 * h(t) + 0.05 * h(-t) for t in z) / 8>>
<<opt|opt = best_hinge - approx>>
<<est|est = math.sqrt(21) * 1.0 / math.sqrt(3000)>>
print(round(best_hinge, 4), round(opt, 4), round(est, 4))
print(round(approx + opt + est, 4))
```

```text
0.3292 0.2792 0.0837
0.4128
```

- app: How well the class can do at all, if you knew the whole world.
  Here: 0.05, the misclicks.
- bh: The same question, asked of the hinge loss.
  Here: 0.3292.
- opt: What the stand-in adds to your ceiling, not always to your mistakes.
  Here: \(0.3292 - 0.05 = 0.2792\).
- est: The price of seeing only a training sequence, here as the ceiling on it.
  Here: \(\rho B / \sqrt m = 0.0837\), with the learner from the promise above.
- all: **Mistakes are at most the best possible mistakes, plus the price of the stand-in, plus the price of finite data.**
  Here: \(0.05 + 0.2792 + 0.0837\), which is 0.4128.
:::

You met the approximation and estimation errors in lesson 5. The middle one is new. The name **optimization error** is a bit odd, since no optimizer is involved: it’s the gap between the best hinge risk and the best 0-1 risk. It depends on the mail and on the stand-in you pick.

Operations asked for 0.36. Your first certificate is over the line, and you have two things left to choose: the stand-in and the ball.

## Fix the bug

Here’s the job. Pick a surrogate and a radius \(B\). The lab finds your **floor**, the best surrogate risk in that ball. The certificate is floor \(+ \rho B/\sqrt m\), where \(\rho\) is your surrogate’s Lipschitz constant. To find \(m\): the room left is the target minus the floor, and \(\rho B/\sqrt m\) has to fit in it, so \(m\) must be at least \((\rho B / \text{room})^2\). Operations pays for at most 2% more labels than the fewest that work.

One cheat, on purpose. You know the floor only because this world is ours. With real mail you’d know \(\rho\), \(B\) and \(m\) before training, but the floor would have to be estimated, with a margin of its own.

[[lab-act2]]

## Recap and the next bug

::: recap
- **Convex alone doesn’t learn**, not even with one weight. Adding a bound \(B\) on the weights doesn’t either.
- **Convex, a ball, and a Lipschitz limit fixed in advance** does learn: \(m \ge \rho^2 B^2/\varepsilon^2\) examples keep the expected excess within \(\varepsilon\). For the hinge, \(\rho = R\). A smooth limit works too, if zero weights never cost more than 1.
- **A convex surrogate** sits above the loss you’re judged on. Mistakes are at most the best possible mistakes, plus the optimization error, plus the estimation error.
- **The certificate** is best surrogate risk plus \(\rho B/\sqrt m\), a promise on average over training runs. A small ball raises the first part, a big ball the second (lesson 5’s bias-complexity tradeoff again). In week 1’s world only the hinge passes, with \(B\) from 1.4 to 1.9 (in steps of 0.1), best at 1.5.
- **Walking down a smooth surrogate** costs \(O(md)\) a step and can stop with a certificate, with no search through labellings.
:::

The hinge filter ships, with its certificate stapled to it. A week later a user writes in to correct one label, one message out of 3,000, and somebody retrains out of habit. They skip your careful walk and reach for lesson 9b’s least squares, which drives the squared error down as far as it goes, on a toy filter with just two weights, for “free” and “gift”, and no bias term. In 2,999 of the messages each word appears once, and their labels average about 0.6. One message says “free” alone, and that’s the one the user corrected from junk to keep. The weights on the two words go from about \(+1\) and \(-0.4\) to \(-1\) and \(+1.6\). **The new filter looks nothing like the old one.**

The bound isn’t broken: it was about your averaged walk, not this solver, and it never promised that any answer would sit still. But most of your guarantees about fresh mail so far came from uniform convergence: all the rules’ training scores staying close to their true risks at once. Could a learner generalize for another reason, *because* its answer barely moves when one example changes? That’s the next lesson.

## Still not tired?

### Is 0.349 any good?

::: fold The winning certificate of week 1, term by term
In the ball \(B = 1.5\) the hinge risk is lowest at \(\mathbf w = (-0.2, 1.1, -1.0)\), on the edge of the ball. Its hinge risk is 0.2238 and its 0-1 risk is the best possible, 0.05.

```python
import math

T = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1)]
noise, R, B, m = 0.05, math.sqrt(21), 1.5, 3000
dot = lambda u, v: sum(a * b for a, b in zip(u, v))

def risk(w, loss):
    z = [y * dot(w, (1,) + x) for x, y in T]
    return sum((1 - noise) * loss(t) + noise * loss(-t)
               for t in z) / len(T)

w = (-0.2, 1.1, -1.0)
L01 = risk(w, lambda t: float(t <= 0))
Lh = risk(w, lambda t: max(0.0, 1 - t))
print(round(math.sqrt(dot(w, w)), 3), round(L01, 3), round(Lh, 4))
est = R * B / math.sqrt(m)
print(round(est, 4), round(Lh + est, 3))
print(math.ceil((R * B / (0.36 - Lh)) ** 2))
print(math.ceil((R * B / 0.05) ** 2))
```

It prints `1.5 0.05 0.2238`, then `0.1255 0.349`, then `2546`, then `18900`.

So the three terms are \(0.05 + 0.1738 + 0.1255 = 0.349\). You need 2,546 labels to certify 0.36, and 18,900 to bring the estimation term down to 0.05.

Is 0.349 a letdown, when the best halfspace makes 5% mistakes? It’s a *bound*, and a loose one, like lesson 9a’s promise of at most 142 updates when the Perceptron used 3. The filter you actually train usually does far better. What the bound buys is something you can write down before training, with no NP-hard search anywhere, once you know the floor or have a safe estimate of it.

Why only the hinge? In week 1 the other two floors are already over the target before a single label is counted: 0.3675 for the base-2 logistic loss and 0.3644 for the square surrogate. In the other five weeks, too, the fewest labels sit at \(B = 1.4\) or 1.5.
:::

### Walk down a surrogate yourself

::: cauliflower
For the hands-on. A later lesson does this properly, for more losses. Here it is with only what lesson 12a proved.
:::

The recipe for a surrogate is short: swap the loss, then run ERM on the new one, which is now a convex problem. If the surrogate is also smooth, you can walk down it with a guaranteed step and stop with a certificate. On the ten messages with the base-2 logistic loss, 300 steps end with a proof that you’re within 0.0004 of the best in the ball of radius 3.

::: fold The two facts the walk needs
**Fact 1 (smoothness of an average).** If \(f_i\) is \(\beta_i\)-smooth for \(i = 1, \dots, m\), then \(f = \frac1m \sum_i f_i\) is \(\bar\beta\)-smooth with \(\bar\beta = \frac1m \sum_i \beta_i\). *Proof.* \(\nabla f = \frac1m \sum_i \nabla f_i\), so by the triangle inequality \(\|\nabla f(\mathbf v) - \nabla f(\mathbf w)\| \le \frac1m \sum_i \|\nabla f_i(\mathbf v) - \nabla f_i(\mathbf w)\| \le \frac1m \sum_i \beta_i \|\mathbf v - \mathbf w\|\). \(\square\)

For the base-2 logistic loss, the function \(a \mapsto \log_2(1 + e^{-a})\) has second derivative \(\frac{1}{\log 2} \cdot \frac{1}{(1 + e^{-a})(1 + e^{a})} \le \frac{1}{4 \log 2}\). Through a message \(\mathbf x_i\) the loss is then \(\|\mathbf x_i\|^2/(4\log 2)\)-smooth, so the empirical risk is \(\beta\)-smooth with \(\beta = \frac{1}{4\log 2} \cdot \frac1m \sum_i \|\mathbf x_i\|^2\). On the ten messages the squared lengths average 7.4, so \(\beta = 7.4/(4 \log 2) \approx 2.669\).

**Fact 2 (a certificate of near-optimality).** If \(f\) is convex and differentiable, then for every \(\mathbf w\) and every \(\mathbf u\) with \(\|\mathbf u\| \le B\), \(f(\mathbf w) - f(\mathbf u) \le \|\nabla f(\mathbf w)\| \, (\|\mathbf w\| + B)\). Lesson 12a reads this one slowly.

*Proof.* The tangent inequality at \(\mathbf w\) gives \(f(\mathbf u) \ge f(\mathbf w) + \langle \nabla f(\mathbf w), \mathbf u - \mathbf w \rangle\), so \(f(\mathbf w) - f(\mathbf u) \le \langle \nabla f(\mathbf w), \mathbf w - \mathbf u \rangle \le \|\nabla f(\mathbf w)\| \, \|\mathbf w - \mathbf u\|\) by Cauchy–Schwarz, and \(\|\mathbf w - \mathbf u\| \le \|\mathbf w\| + \|\mathbf u\| \le \|\mathbf w\| + B\). \(\square\)

It holds for the best \(\mathbf u\) in the ball, so \(f(\mathbf w) - \min_{\|\mathbf u\| \le B} f(\mathbf u)\) is at most the same quantity. A short gradient is a *proof* that you’re near the bottom, and the proof needs convexity: on the 0-1 terraces the gradient is zero wherever it exists and proves nothing.
:::

::: fold The pseudocode, and what it costs
```
SmoothSurrogateERM(S, β, B, tol):
  w ← 0 in R^d
  repeat:
    g ← ∇L_S(w)                        // O(md)
    if ‖g‖ · (‖w‖ + B) ≤ tol: return w  // certified
    w ← w − g / β

ZeroOneERM_BruteForce(S):
  for each labelling a halfspace induces on S:  // Σ_{i≤d} C(m,i)
    count its mistakes                          // O(md)
  return a halfspace with the fewest
```

One catch: the walk never pulls \(\mathbf w\) back into the ball, so it can end outside \(\mathcal H\) (with \(B = 1\) on the ten messages it heads for length 1.91). The certificate still compares it with every weight in the ball, but that isn’t ERM over \(\mathcal H\).

Each step of SmoothSurrogateERM computes one gradient, a sum over the \(m\) examples of a \(d\)-dimensional vector: \(O(md)\) time, and \(O(d)\) space beyond the training sequence. With \(T\) steps, \(O(Tmd)\) time. Each step lowers \(L_S\) by at least \(\|\mathbf g\|^2/(2\beta)\), and the stopping rule is correct by Fact 2. How many steps a tolerance takes is a question for later on; here you only know that every step helps and that the answer, when it comes, is certified. The brute-force 0-1 learner tries up to \(\sum_{i \le d} \binom{m}{i}\) labellings at \(O(md)\) each, which is the \(5 \times 10^{29}\) years of lesson 12a’s opening.
:::

::: fold Run it on the ten messages
Base-2 logistic loss, \(B = 3\), checking at every step that the guaranteed drop really happened.

```python
import math

S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
     ((2, 1), -1), ((1, 2), 1)]
X, Y, m = [(1,) + x for x, _ in S], [y for _, y in S], len(S)
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
f = lambda w: sum(math.log2(1 + math.exp(-y * dot(w, x)))
                  for x, y in zip(X, Y)) / m
grad = lambda w: [sum(-y * x[j] / (1 + math.exp(y * dot(w, x)))
                      for x, y in zip(X, Y)) / (m * math.log(2))
                  for j in range(3)]
beta = sum(dot(x, x) for x in X) / m / (4 * math.log(2))
w, ok = [0.0, 0.0, 0.0], True
for t in range(1, 301):
    g = grad(w)
    v = [a - b / beta for a, b in zip(w, g)]
    ok = ok and f(w) - f(v) >= dot(g, g) / (2 * beta) - 1e-12
    w = v
    if t in (1, 10, 100, 300):
        gn = math.sqrt(dot(grad(w), grad(w)))
        cert = gn * (math.sqrt(dot(w, w)) + 3)
        print(t, round(f(w), 4), round(gn, 4), round(cert, 4))
print(round(beta, 3), ok, [round(c, 2) for c in w])
```

It prints

```
1 0.9352 0.3397 1.0773
10 0.756 0.1381 0.5413
100 0.6966 0.0059 0.0286
300 0.6963 0.0001 0.0004
2.669 True [-0.92, 1.38, -0.95]
```

The columns are the step, the empirical risk, the gradient’s length and the certificate. From 1, the base-2 loss of a zero score, the risk falls to 0.6963. After 100 steps the gradient has length 0.0059 and the weights about 1.84, so the certificate is \(0.0059 \times 4.84 \approx 0.029\). Every step delivered its drop (`True`), and the weights end at lesson 9b’s, \((-0.92, 1.38, -0.95)\). No coincidence: dividing a loss by \(\log 2\) doesn’t move its minimizer, and \(0.6963 \times \log 2 \approx 0.483\) is lesson 9b’s logistic risk. It is also what lesson 12a’s walk does when it starts at \(\mathbf 0\): gradient and \(\beta\) are both divided by \(\log 2\), so every step is the same.
:::

### What people get wrong

**“The loss is convex, so the problem is learnable.”** Convexity spares you false bottoms. It says nothing about how many labels you need.

**“More labels always help.”** Not when nothing fixes the steepness in advance. In the two-worlds game the lowest charge rose from 0.956 to 0.999 as the labels went from 10 to 10,000.

**“Bounding the weights fixes it.”** Not by itself. One rare, huge message made the loss as steep as the adversary liked. Fix \(\rho\) in advance, or \(\beta\) together with a ceiling on the zero weights’ cost. In practice that means limiting the messages too, \(\|\mathbf x\| \le R\).

**“Minimizing the hinge loss minimizes the number of mistakes.”** It minimizes a ceiling on them. The two best weight vectors can differ. The optimization error is what the stand-in adds to your certificate: 0.17 at \(B = 1.5\), although there the hinge’s favorite weights make no more mistakes than the best.

**“Any convex loss is a surrogate for the 0-1 loss.”** It must also sit above it. The natural-log logistic loss doesn’t, at a score of zero.

**“A bigger \(B\) is always better, because the class is richer.”** A bigger ball lowers the floor and raises \(\rho B/\sqrt m\). In week 1’s world the hinge floor stops falling at about \(B = 2.7\), and past that, more \(B\) only costs labels.

### Concept check

Write your answers down, with your reasoning, before you open them.

1. The **squared hinge loss** is \((\max\{0, 1 - y\langle \mathbf w, \mathbf x \rangle\})^2\), with messages \(\|\mathbf x\| \le R\) and class \(\|\mathbf w\| \le B\). Is it convex in \(\mathbf w\)? A convex surrogate for the 0-1 loss? Is the problem convex-Lipschitz-bounded, and with which \(\rho\)? Convex-smooth-bounded, and with which \(\beta\)? Is the loss Lipschitz over all of \(\mathbb R^d\)?
2. In the proof that one-weight regression isn’t learnable, which sentence uses determinism? Why must the all-\(z_2\) sequence have probability above \(\delta\), and not just above zero? Which condition of a convex-Lipschitz-bounded problem does the bounded version (\(|w| \le 1\), \(z_1 = (1/\mu, 0)\)) break, and with which constant?
3. In week 1’s world (\(R = \sqrt{21}\)), the best hinge risk in the ball \(\|\mathbf w\| \le 1.9\) is 0.2003, and the best base-2 logistic risk in \(\|\mathbf w\| \le 4\) is 0.3675. For each, what is the certificate with 3,000 labels, and how many labels certify 0.36? Which do you hand to operations?

::: fold Check your answer to question 1
Convex: \(g(a) = (\max\{0, a\})^2\) has slope \(2\max\{0, a\}\), which never decreases, so \(g\) is convex (the step from 2 to 1 in lesson 12a’s one-variable lemma needs only one derivative), and \(g\) after \(1 - y\langle \mathbf w, \mathbf x\rangle\) stays convex. A surrogate: for \(z \le 0\), \((1 - z)^2 \ge 1\), and for \(z > 0\) it is at least 0. Lipschitz on the ball: every score satisfies \(|z| \le RB\), so the slope of \(g\) is at most \(2(1 + RB)\) and \(\rho = 2R(1 + RB)\). Smooth: the slope of \(g\) is 2-Lipschitz, so through a message \(\beta = 2\|\mathbf x\|^2 \le 2R^2\), and the loss is never negative. So it is both, with \((2R(1 + RB), B)\) and \((2R^2, B)\). Over all of \(\mathbb R^d\) it is not Lipschitz: it grows like a square.
:::

::: fold Check your answer to question 2
“Because \(A\) is deterministic, on \(S_2\) it outputs one fixed number.” The same \(\hat w\) appears in both worlds, so the adversary can pick the world after seeing it. The learner is allowed to fail with probability \(\delta = 1/2\). If the all-\(z_2\) sequence were rarer than that, it could fail on it and still keep its promise. The bounded version breaks the Lipschitz condition: \((w/\mu)^2\) has slope up to \(2/\mu^2\), so \(\rho = 2/\mu^2\), which grows with \(m\). No \(\rho\) fixed in advance works.
:::

::: fold Check your answer to question 3
Hinge, \(B = 1.9\): \(\rho B/\sqrt{3{,}000} = 4.583 \cdot 1.9/54.77 = 0.159\), certificate \(0.359 \le 0.36\), and 2,973 labels are enough. Base-2 logistic, \(B = 4\): \(\rho = R/\log 2 = 6.611\), the second term is 0.483, the certificate 0.850, and no number of labels certifies 0.36, because the floor 0.3675 is already above it. Hand over the hinge (and \(B = 1.5\) is better still). The higher Lipschitz constant and the higher floor both hurt the logistic loss here, and being smooth doesn’t help this bound.
:::

### Problems

**Problem 1 (your logistic filter, both kinds at once).** Suppose no message is longer than \(B > 0\), and you keep your weights no longer than \(B\) too, both in \(\mathbb R^d\). Labels are \(\pm 1\), and you charge the logistic loss \(\log(1 + e^{-y\langle \mathbf w, \mathbf x \rangle})\). Which \(\rho\) makes this convex-Lipschitz-bounded, and which \(\beta\) makes it convex-smooth-bounded? Prove both.

::: fold A hint for problem 1
The loss is softplus after the linear function \(\mathbf w \mapsto \langle \mathbf w, -y\mathbf x \rangle\). Which of lesson 12a’s claims apply to such a composition: for convexity, for the Lipschitz constant, for smoothness?
:::

::: fold Check your answer to problem 1
The ball is convex with norm bound \(B\). Softplus is convex, so the composition is. It is 1-Lipschitz and the linear map has \(\|\mathbf x\| \le B\), so \(\rho = B\): convex-Lipschitz-bounded with \((B, B)\). Softplus is \(\frac14\)-smooth and nonnegative, so the loss is \(\|\mathbf x\|^2/4\)-smooth: convex-smooth-bounded with \((B^2/4, B)\).
:::

**Problem 2 (harder: learnable isn’t the same as computable).** Labels aren’t the only thing that can run out. Here is a problem with a single weight \(h\) between 0 and 1, where each example is a Turing machine \(T\). Read \(h\) as your bet on “\(T\) halts on input 0”. If it does halt, you pay \(1 - h\). If it never halts, you pay \(h\). (So the sure bets \(h = 0\) and \(h = 1\) pay 1 when wrong and 0 when right.) (a) Show that the problem is convex-Lipschitz-bounded, so that enough examples learn it. (b) Show that no computer program can be its learner.

::: fold A hint for problem 2
For a fixed machine the cost is a straight line in \(h\). For (b), give the learner a world with only one machine in it, and see what its answer tells you about that machine.
:::

::: fold Check your answer to problem 2
(a) For each \(T\) the cost is affine on \([0, 1]\), so convex, with slope \(\pm 1\), so 1-Lipschitz, and \([0, 1]\) is convex with \(B = 1\). (b) Suppose a computable learner \(A\) exists, and let \(\mathcal D\) be a point mass on one machine \(T\). Here \(\min_h L_{\mathcal D}(h) = 0\): at \(h = 1\) if \(T\) halts and at \(h = 0\) if not. The training sequence is \(m\) copies of \(T\), which you can write down without knowing whether it halts. With \(\varepsilon < 1/2\), a good answer is above \(1/2\) exactly when \(T\) halts. For a deterministic learner and \(\delta < 1\) the answer is always good (it sees only one possible sequence), so thresholding it at \(1/2\) decides the halting problem, which is impossible. For a randomized learner, take \(\delta < 1/2\) and argue with probabilities. Statistically the problem is easy; the obstacle is purely computational.
:::

### Build it yourself

::: fold The starter file and four tasks
Fill in the functions and make every assert pass. The data are the ten messages and week 1’s world.

```python
import math

S10 = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
       ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
       ((2, 1), -1), ((1, 2), 1)]
TYPES = S10[:8]
NOISE = 0.05

def zero_one(z): ...
def hinge(z): ...
def logistic2(z): ...
def squared(z): ...
def risk(w, S, loss): ...
def world_risk(w, loss): ...
def grad_logistic2(w, S): ...
def smooth_descent(S, steps): ...
def certified_bound(floor, rho, B, m): ...
def labels_needed(floor, rho, B, target): ...

if __name__ == "__main__":
    W0, W15 = (-1, 2, -2), (-0.2, 1.1, -1.0)
    assert risk(W0, S10, zero_one) == 0.2
    assert risk(W0, S10, hinge) == 0.6
    grid = [k / 100 for k in range(-500, 501)]
    for loss in (hinge, logistic2, squared):
        assert all(loss(z) >= zero_one(z) for z in grid)
    assert math.log(1 + math.exp(0)) < zero_one(0)
    w = smooth_descent(S10, 300)
    assert round(risk(w, S10, logistic2), 4) == 0.6963
    assert round(world_risk(W15, zero_one), 3) == 0.05
    floor = world_risk(W15, hinge)
    assert round(floor, 4) == 0.2238
    R = math.sqrt(21)
    assert round(certified_bound(floor, R, 1.5, 3000), 3) == 0.349
    assert labels_needed(floor, R, 1.5, 0.36) == 2546
    rho2 = R / math.log(2)
    assert labels_needed(0.3675, rho2, 4.0, 0.36) is None
```

1. The losses take the signed score \(z\). `risk(w, S, loss)` puts the constant 1 in front of each message. `world_risk` averages over the eight types, weighting each type’s usual label by 0.95 and the flipped one by 0.05.
2. `smooth_descent` starts at \(\mathbf 0\), uses step \(1/\beta\) with \(\beta\) from Fact 1, and returns the final weights. Before returning, print the certificate of Fact 2 for \(B = 3\).
3. `labels_needed` returns the smallest \(m\) with `certified_bound(...) <= target`, or `None` when the floor is already above the target.
4. Harder: the hinge isn’t smooth, so `smooth_descent` can’t minimize it. Minimize the hinge risk of the world over \(\|\mathbf w\| \le B\) anyway. At step \(t\), move against a slope (for a term with signed score below 1 use \(-y\mathbf x\), otherwise \(\mathbf 0\)) with step \(B/(R\sqrt t)\), and rescale \(\mathbf w\) back onto the ball whenever \(\|\mathbf w\| > B\). Keep the best point seen. 3,000 steps are enough: you should get 0.2238 at \(B = 1.5\) and about 0.1625 for \(B \ge 2.7\). Why this works comes later on.
:::
