# From Gradient Descent to SGD

## One message at a time

The retrain logs don’t leave much room for hope. Your regularized hinge filter from lesson 13b solves the right problem, and to solve it exactly it reads the whole archive: two million labelled messages, plus thousands more every day. One retrain takes about six hours. The spammers change their campaign every morning, and your filter hears about it in the evening. It’s always a day behind.

A teammate drops into the chair next to yours. “Why does it have to read everything? Look at **one** message. Nudge the weights so that message comes out a bit better. Next message. A few thousand of those and ship.”

It sounds far too lazy to work. One message can be weird. One message can be mislabelled. And yet lesson 12b made a promise on behalf of a learner just like this, one that looks at each example once: after \(m\) examples, its true risk is, on average, at most \(\rho B/\sqrt m\) above that of the best weights in the ball. Nobody proved it. Today it’s due.

**Can a learner that reads one message at a time come with a guarantee?**

## Six messages and a lazy rule

Let’s shrink the world until you can do it by hand. There are only six kinds of message, and each arrives equally often. A message is two scores built from its word counts: \(x_1\), how much it talks about “free”, and \(x_2\), how much it talks about “meeting”. Label \(+1\) is junk and \(-1\) is keep, as in lesson 9a.

| | \(x_1\) | \(x_2\) | \(y\) | gist |
|---|---|---|---|---|
| A | 0.8 | 0.2 | \(+1\) | FREE prize, FREE shipping |
| B | 0.6 | 0.6 | \(+1\) | free trial, book a meeting with sales |
| C | 0.9 | 0.4 | \(+1\) | free free crypto |
| D | 0.1 | 0.9 | \(-1\) | meeting notes |
| E | 0.4 | 0.8 | \(-1\) | free coffee at the meeting |
| F | 0.7 | 0.3 | \(-1\) | the newsletter: free webinar this week |

The filter is a weight vector \(\mathbf w = (w_1, w_2)\) with no bias term. Its score on a message is the inner product \(\langle \mathbf w, \mathbf x \rangle = w_1 x_1 + w_2 x_2\), positive meaning junk. The **signed score** \(y\langle \mathbf w, \mathbf x \rangle\) is positive when the filter is right. And the penalty is the one production uses, the hinge loss of lesson 12a: \(\max\{0, 1 - y\langle \mathbf w, \mathbf x \rangle\}\). Being right isn’t enough. You have to be right by a signed score of at least 1, and whatever you’re short of that, you pay.

Now the lazy rule. Draw one message. **If its signed score is below 1, move the weights a little towards \(y\mathbf x\): towards the message if it’s junk, away from it if it’s keep. Otherwise do nothing.** “A little” is a number you choose, the **step size** \(\eta\) (eta). Let’s take \(\eta = 0.5\).

Start at \(\mathbf w = (0, 0)\), the filter with no opinion. The first message drawn is B, junk. Its signed score is 0, short of 1, so add half of B’s scores: \(\mathbf w = (0.3, 0.3)\). The filter has just learned that “free” smells of junk. It has also learned that “meeting” smells of junk, which is nonsense.

The second draw is E, the coffee. The filter scores it \(0.3 \cdot 0.4 + 0.3 \cdot 0.8 = 0.36\), and it’s keep, so the signed score is \(-0.36\). Subtract half of E: \(\mathbf w = (0.1, -0.1)\). The nonsense is gone already.

::: pencil
The third draw is A, the FREE prize, junk. Where do the weights go?

:::: answer Check your answer
The score is \(0.1 \cdot 0.8 - 0.1 \cdot 0.2 = 0.06\), and \(y = +1\), so the signed score 0.06 is short of 1. Add half of A: \((0.1, -0.1) + (0.4, 0.1) = (0.5, 0)\).
::::
:::

One message taught a bad lesson, the next one corrected it. That’s either a learner or a weathervane. Try it, and find out which.

[[lab]]

## Right on average

Stand anywhere. Six messages could be drawn, so there are six moves you might make, and they have an average. That average is the whole secret, so let’s write it down. Give the thing you subtract a name. For a drawn message, \(\mathbf v = -y\mathbf x\) if the signed score is below 1, and \(\mathbf v = \mathbf 0\) if not. The lazy rule is then one line, \(\mathbf w \leftarrow \mathbf w - \eta \mathbf v\): the arrow \(\leftarrow\) reads “becomes”.

Which message you draw is chance, so \(\mathbf v\) is random. Its **expected value** \(\mathbb E[\mathbf v]\) is the average over the six possible draws, each with probability \(\frac16\):

::: formula
\[ \part{avg}{\mathbb E[\mathbf v]} = \part{sum}{\frac16 \sum_{i=1}^6} \part{one}{\mathbf v_{\text{message } i}}. \]

```python
S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]

def step(w, x, y):
    if y * dot(w, x) < 1:
        return (-y * x[0], -y * x[1])
    return (0, 0)

w = (0, 0)
<<avg|mean>> = [round(<<sum|sum(<<one|step(w, x, y)[j]>> for x, y in S) / 6>>, 4)
        for j in (0, 1)]
print(mean)
```

```text
[-0.1833, 0.1333]
```

- one: The \(\mathbf v\) you’d get if message \(i\) were drawn. Six messages, six arrows.
  Here: at \(\mathbf w = \mathbf 0\), B gives \((-0.6, -0.6)\) and E gives \((0.4, 0.8)\).
- sum: Add the six and divide by six.
  Here: the “free” parts add to \(-1.1\), the “meeting” parts to \(0.8\).
- avg: The average direction of the lazy rule from where you stand.
  Here: \((-0.1833, 0.1333)\). Subtracting it raises the weight on “free” and lowers the weight on “meeting”.
:::

So a single draw may push “meeting” the wrong way, and three of the six do. But on average the rule pushes it the right way. **A noisy step is right on average.**

Right compared with what, though? Compare with the thing you actually care about. The **true risk** \(L_{\mathcal D}(\mathbf w)\) is the expected loss on the next message to arrive, and here that’s the plain average of six hinge losses:

::: formula
\[ \part{risk}{L_{\mathcal D}(\mathbf w)} = \part{avg}{\frac16 \sum_{i=1}^6} \part{loss}{\max\{0,\; 1 - \part{signed}{y_i \langle \mathbf w, \mathbf x_i \rangle}\}}. \]

```python
S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
<<risk|L_D>> = lambda w: <<avg|sum(<<loss|max(0, 1 - <<signed|y * dot(w, x)>>)>>
                   for x, y in S) / 6>>
print(round(L_D((0, 0)), 3), round(L_D((0.5, 0)), 3))
```

```text
1.0 0.908
```

- signed: The signed score of message \(i\), for \(i = 1\) (A) up to 6 (F).
  Here: at \(\mathbf w = (0.5, 0)\), A has 0.4 and F has \(-0.35\).
- loss: How far that falls short of 1, and never below 0.
  Here: 0.6 for A, 1.35 for F.
- avg: Average over the six kinds, which arrive equally often.
  Here: \(0.908\) at \((0.5, 0)\).
- risk: The height of the landscape at \(\mathbf w\). Lower is better.
  Here: the filter with no opinion pays 1. After your three nudges it pays 0.908.
:::

Picture \(L_{\mathcal D}\) as a landscape: every weight vector is a point on the ground, and the risk is the height there. You want the lowest point. It’s at \(\mathbf w^\star = (15/7, -65/28)\), about \((2.14, -2.32)\), with height \(163/336 \approx 0.485\). It can’t be 0: the newsletter F leans towards “free” between two junk messages, A and C, so no straight cut through the origin gets all six right.

## Walking downhill

If you could see the whole landscape, you’d just go to the bottom. You can’t. What you can measure, where you stand, is the slope. Nudge only \(w_1\) up by 0.001 from \(\mathbf 0\), and the risk drops by 0.000183: a rate of \(-0.1833\) per unit. Nudge only \(w_2\), and it rises at a rate of \(0.1333\). Look familiar? It’s the average arrow. Those two rates, side by side, are the **gradient**.

**Definition (gradient).** The gradient of a differentiable function \(f: \mathbb R^d \to \mathbb R\) at \(\mathbf w\) is the vector of its partial derivatives, \(\nabla f(\mathbf w) = \left( \frac{\partial f(\mathbf w)}{\partial w_1}, \dots, \frac{\partial f(\mathbf w)}{\partial w_d} \right)\).

Read \(\nabla f\) as “grad f”. Here \(f: \mathbb R^d \to \mathbb R\) takes \(d\) weights and returns one number, and \(\partial f / \partial w_j\) is the rate at which it changes when only \(w_j\) moves. The gradient points where \(f\) climbs fastest. So go the other way.

**Gradient descent** starts at \(\mathbf w^{(1)} = \mathbf 0\) and repeats one update:

::: formula
\[ \part{next}{\mathbf w^{(t+1)}} = \part{here}{\mathbf w^{(t)}} - \part{eta}{\eta} \, \part{grad}{\nabla f(\mathbf w^{(t)})}. \]

```python
w = (0.0, 0.0)
eta = 0.5
g = (-0.1833, 0.1333)
<<next|w_next>> = tuple(<<here|w[j]>> - <<eta|eta>> * <<grad|g[j]>> for j in (0, 1))
print([round(c, 3) for c in w_next])
```

```text
[0.092, -0.067]
```

- here: Where you stand before step \(t\). The \((t)\) is a step counter, not a power, and each \(\mathbf w^{(t)}\) is called an **iterate**.
  Here: \(\mathbf w^{(1)} = (0, 0)\).
- grad: The slope at that very spot.
  Here: \((-0.1833, 0.1333)\).
- eta: The step size. Some people call it the learning rate. Steep ground gives a long step, flat ground a short one.
  Here: \(\eta = 0.5\).
- next: The new iterate. The minus sign sends you downhill.
  Here: \((0.092, -0.067)\).
:::

Exact descent doesn’t hand you the place where it stopped. After \(T\) steps it returns the **average** of the places it stood, \(\bar{\mathbf w} = \frac1T \sum_{t=1}^T \mathbf w^{(t)}\): add them up, coordinate by coordinate, and divide by how many there are. For your first three, \((0, 0)\), \((0.3, 0.3)\) and \((0.1, -0.1)\), that is \((0.133, 0.067)\).

Why not the last point? On a single walk, the last point may well be closer. In the lab above, run a thousand walks and count. With \(\eta = 0.5\) and 100 draws it’s about half each. With 400 draws the average wins about eight times in ten, because the last point goes on jumping for ever while the average settles. And the average is what the guarantee is about.

Here are exact descent and your lazy rule side by side. The left one reads all six messages at every step. The right one reads one.

[[diagram:sgd]]

::: fold Why against the slope? The tilted-plane view
Near \(\mathbf w^{(t)}\), a differentiable \(f\) is well described by its first-order Taylor approximation, \(f(\mathbf w) \approx f(\mathbf w^{(t)}) + \langle \mathbf w - \mathbf w^{(t)}, \nabla f(\mathbf w^{(t)}) \rangle\): a tilted plane, today’s height plus each rate times how far you moved in that direction. Minimizing the plane alone is hopeless, since it goes down forever. But you only trust it near \(\mathbf w^{(t)}\). So minimize the plane plus a charge for wandering off:

::: formula
\[ \part{next}{\mathbf w^{(t+1)}} = \part{arg}{\operatorname*{argmin}_{\mathbf w}} \; \part{stay}{\frac12 \|\mathbf w - \mathbf w^{(t)}\|^2} + \part{eta}{\eta} \part{plane}{\left( f(\mathbf w^{(t)}) + \langle \mathbf w - \mathbf w^{(t)}, \nabla f(\mathbf w^{(t)}) \rangle \right)}. \]

```python
import itertools

now, g, eta, height = (0, 0), (-0.1833, 0.1333), 0.5, 1.0

def objective(w):
    d = (w[0] - now[0], w[1] - now[1])
    plane = <<plane|height + d[0] * g[0] + d[1] * g[1]>>
    return <<stay|0.5 * (d[0] ** 2 + d[1] ** 2)>> + <<eta|eta>> * plane

grid = [k / 1000 for k in range(-200, 201)]
<<next|best>> = <<arg|min(itertools.product(grid, grid), key=objective)>>
print(best)
```

```text
(0.092, -0.067)
```

- plane: The tilted plane: height here, plus the change the slope predicts.
  Here: height 1, slope \((-0.1833, 0.1333)\).
- stay: Half the squared distance from where you stand. The charge for wandering.
  Here: the double bars are length, as in lesson 9a.
- eta: How much the plane counts against the charge.
  Here: 0.5.
- arg: argmin means the **place** where the whole thing is smallest, not the smallest value.
  Here: a search over 160,801 grid points.
- next: That place is the next iterate.
  Here: \((0.092, -0.067)\), the same as the update rule.
:::

To see why it matches exactly, take the gradient of the whole objective with respect to \(\mathbf w\): it is \((\mathbf w - \mathbf w^{(t)}) + \eta \nabla f(\mathbf w^{(t)})\). The objective is a convex quadratic, so its bottom is where that is zero, at \(\mathbf w = \mathbf w^{(t)} - \eta \nabla f(\mathbf w^{(t)})\). The step size is a dial between “trust the slope” and “stay where you are”.
:::

::: fold The same walk on a smooth loss, by the numbers
The hinge landscape has creases. For a walk with a slope everywhere, swap in the logistic loss of lesson 9b on the same six messages:

\[ f(\mathbf w) = \frac16 \sum_{i=1}^6 \log\left(1 + e^{-y_i \langle \mathbf w, \mathbf x_i \rangle}\right). \]
Tip: The risk of w with the smooth loss: take each of the six messages’ logistic loss and average them.

Here \(\log\) is the natural logarithm. At \(\mathbf w = \mathbf 0\) every loss is \(\log 2\), so \(f(\mathbf 0) = 0.693\). The gradient on one message is \(-y \mathbf x / (1 + e^{y \langle \mathbf w, \mathbf x \rangle})\), the arrow \(-y\mathbf x\) shrunk by a factor between 0 and 1, and \(\nabla f\) is the average of the six. This program prints the six losses at \((1, -1)\), then the two heights, then the two rates measured by nudging:

```python
import math

S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
loss = lambda w, x, y: math.log(1 + math.exp(-y * dot(w, x)))
f = lambda w: sum(loss(w, x, y) for x, y in S) / 6
w = (1.0, -1.0)
print([round(loss(w, x, y), 3) for x, y in S])
print(round(f((0.0, 0.0)), 3), round(f(w), 3))
h, w = 1e-6, (0.0, 0.0)
partials = [(f((w[0] + h, w[1])) - f(w)) / h,
            (f((w[0], w[1] + h)) - f(w)) / h]
print([round(p, 3) for p in partials])
```

It prints `[0.437, 0.693, 0.474, 0.371, 0.513, 0.913]`, then `0.693 0.567`, then `[-0.092, 0.067]`. The newsletter F, a keep message full of “free”, costs the most.

Gradient descent with \(\eta = 0.5\):

| \(t\) | \(\mathbf w^{(t)}\) | \(\nabla f(\mathbf w^{(t)})\) | \(f(\mathbf w^{(t)})\) |
|---|---|---|---|
| 1 | (0, 0) | (−0.092, 0.067) | 0.693 |
| 2 | (0.046, −0.033) | (−0.089, 0.067) | 0.687 |
| 3 | (0.090, −0.067) | (−0.087, 0.066) | 0.681 |
| 4 | (0.134, −0.100) | (−0.084, 0.066) | 0.675 |
| 5 | (0.176, −0.133) | (−0.082, 0.066) | 0.669 |
| 6 | (0.217, −0.166) | (−0.080, 0.066) | 0.664 |
| 7 | (0.257, −0.199) | (−0.078, 0.065) | 0.658 |

“free” becomes evidence for junk and “meeting” evidence for keep, without anybody saying so. The walk is timid, too: on this nearly flat ground each step is only about 0.06 long.

[[diagram:descent]]

The average of the first three iterates, from the table’s first two gradients (Python’s own two steps):

```python
grads = [(-0.092, 0.067), (-0.089, 0.067)]
eta, ws = 0.5, [(0.0, 0.0)]
for g in grads:
    w = ws[-1]
    ws.append((w[0] - eta * g[0], w[1] - eta * g[1]))
w_bar = tuple(sum(w[j] for w in ws) / len(ws) for j in (0, 1))
print(ws)
print([round(c, 4) for c in w_bar])
```

It prints `[(0.0, 0.0), (0.046, -0.0335), (0.0905, -0.067)]`, then `[0.0455, -0.0335]` (the table rounds the third iterate to 0.090).

And for longer runs, with the step size \(\eta = 5/\sqrt T\) that the guarantee further down recommends:

```python
import math

S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
f = lambda w: sum(math.log(1 + math.exp(-y * dot(w, x)))
                  for x, y in S) / len(S)
grad = lambda w: [sum(-y * x[j] / (1 + math.exp(y * dot(w, x)))
                      for x, y in S) / len(S) for j in (0, 1)]

def gd(eta, T):
    w, total = [0.0, 0.0], [0.0, 0.0]
    for _ in range(T):
        total = [a + b for a, b in zip(total, w)]
        w = [a - eta * b for a, b in zip(w, grad(w))]
    return [a / T for a in total], w

w_star = gd(1.0, 20000)[1]
f_star = f(w_star)
print([round(c, 3) for c in w_star], round(f_star, 3))
for T in (100, 400, 2500):
    w_bar = gd(5 / math.sqrt(T), T)[0]
    print(T, round(f(w_bar) - f_star, 3), 5 / math.sqrt(T))
```

It prints `[3.102, -3.393] 0.474`, the bottom of this smooth landscape and its height, then `100 0.07 0.5`, `400 0.032 0.25` and `2500 0.007 0.1`. The middle column is how far the average sits above the bottom. The last column is \(5/\sqrt T\), the ceiling you’re about to prove: every message here has \(\|\mathbf x\| < 1\), so \(f\) is 1-Lipschitz, and the bottom has length about 4.6, so \(B = 5\) covers it. On this gentle landscape the promise has plenty of room to spare.

Lipschitz, on numbers: the heights 0.693 at \(\mathbf 0\) and 0.567 at \((1, -1)\) differ by 0.126, well under 1 times the distance \(\sqrt 2 \approx 1.414\) between the two points. And the tangent inequality of lesson 12a, \(f(\mathbf u) \ge f(\mathbf w) + \langle \mathbf u - \mathbf w, \nabla f(\mathbf w) \rangle\), says a convex function never dips below its tangent planes: you’ll see it checked further down.
:::

## A floor with creases

The hinge risk isn’t smooth. Where a message’s signed score is exactly 1, its loss turns a corner, and at a corner there’s no gradient. Lesson 12a said kinks would get their turn. This is it. What does “downhill” mean on a crease?

Ask what the gradient was **for**. The proof you’re about to read uses one thing: the tangent plane never rises above a convex function. So at a crease, is there anything else that touches the graph and stays below it?

::: guess
Take \(f(x) = |x|\) at \(x = 0\), the V. Which straight lines through the bottom point never rise above it?

- None, there is no tangent there: No tangent, true. But “stays below” asks for less than “is tangent”.
- Only the flat one, slope 0: The flat line does it. Tilt it a little and check again.
+ Every slope from −1 to 1: Yes, a whole fan of them.
- Every slope at all: Try slope 3. Just right of zero the line is above the V.

---

A whole fan. Slope 1.1 already fails, just to the right of zero.
:::

[[diagram:subgradient]]

**Definition (subgradient).** A vector \(\mathbf v\) is a **subgradient** of \(f: A \to \mathbb R\) at \(\mathbf w \in A\) when \(f(\mathbf u) \ge f(\mathbf w) + \langle \mathbf u - \mathbf w, \mathbf v \rangle\) for all \(\mathbf u \in A\). The set of all of them is \(\partial f(\mathbf w)\).

In words: a flat plane with slope \(\mathbf v\), starting on the graph at \(\mathbf w\), that the function never dips below. For the V at 0, \(\partial f(0)\) is every number from \(-1\) to 1. Where a convex \(f\) is differentiable, nothing new happens: the gradient is the only subgradient. At a crease you have a choice, and any member will do.

So what’s “downhill” on a crease? A step against a subgradient isn’t promised to go downhill at all. It is promised something better for your purpose: if some point \(\mathbf u\) is lower than where you stand, the inequality says \(\langle \mathbf w - \mathbf u, \mathbf v \rangle \ge f(\mathbf w) - f(\mathbf u) > 0\), so the move \(-\mathbf v\) points partly towards it. That is all the proof needs.

::: /guess

Now the hinge loss on one message. It’s the larger of two flat pieces, the constant 0 and \(1 - y\langle \mathbf w, \mathbf x \rangle\), and **the gradient of whichever piece is on top is a subgradient.** The gradients are \(\mathbf 0\) and \(-y\mathbf x\), so

\[ \mathbf v = \begin{cases} \mathbf 0 & \text{if } y\langle \mathbf w, \mathbf x \rangle \ge 1, \\ -y\mathbf x & \text{if } y\langle \mathbf w, \mathbf x \rangle < 1. \end{cases} \]
Tip: A subgradient of one message’s hinge loss: nothing if the message is handled by a margin of 1, and otherwise the message itself, pointed against its label.

Look what you’ve got. **The lazy rule was a step against a subgradient all along.** It’s the Perceptron’s update from lesson 9a with a stricter idea of “handled”. That’s also why the kink never stopped you: nobody needs a gradient there, only one plane that stays below.

One more fact, and it needs lesson 12a’s speed limit: \(f\) is **\(\rho\)-Lipschitz** when \(|f(\mathbf u) - f(\mathbf w)| \le \rho\|\mathbf u - \mathbf w\|\), never steeper than \(\rho\). **On an open convex set, a convex function is \(\rho\)-Lipschitz exactly when none of its subgradients is longer than \(\rho\).** (The fold below has the proof.) For your hinge, \(\mathbf v\) is \(\mathbf 0\) or \(-y\mathbf x\), and no message here is longer than 1, so \(\rho = 1\): no step of the lazy rule is ever longer than \(\eta\).

So **subgradient descent** is exact descent with any \(\mathbf v_t \in \partial f(\mathbf w^{(t)})\) where the gradient was.

::: fold The subgradient facts, with proofs
The set \(\partial f(\mathbf w)\) is also called the differential set or subdifferential. Here is the V checked against six slopes.

::: formula
\[ \part{there}{f(\mathbf u)} \ge \part{here}{f(\mathbf w)} + \part{tilt}{\langle \mathbf u - \mathbf w, \mathbf v \rangle}. \]

```python
f = abs
w = 0
grid = [k / 100 for k in range(-300, 301)]
for v in (-1.0, -0.5, 0.0, 0.7, 1.0, 1.1):
    print(v, all(<<there|f(u)>> >= <<here|f(w)>> + <<tilt|v * (u - w)>> for u in grid))
```

```text
-1.0 True
-0.5 True
0.0 True
0.7 True
1.0 True
1.1 False
```

- tilt: A flat plane (here a line) with slope \(\mathbf v\): what it gains on the way from \(\mathbf w\) to \(\mathbf u\).
  Here: \(v \cdot u\), since \(w = 0\).
- here: The plane starts on the graph, at height \(f(\mathbf w)\).
  Here: \(|0| = 0\).
- there: And the function must be at least as high as the plane, everywhere.
  Here: 601 points checked. Slopes \(-1\) to 1 pass, 1.1 fails.
- all: \(\mathbf v\) is a subgradient when its supporting plane never pokes above the function.
  Here: \(\partial f(0) = [-1, 1]\), every number from \(-1\) to 1.
:::

An **open** set leaves every point a little room around it inside the set, as the whole plane \(\mathbb R^d\) does.

**Lemma (supporting planes).** Take \(f: A \to \mathbb R\) on an open convex set \(A\). Then \(f\) is convex exactly when \(\partial f(\mathbf w)\) is nonempty at every \(\mathbf w \in A\).

So a function is convex exactly when every point of its graph has a plane through it that stays below. That a convex function has such a plane everywhere is a standard result of convex analysis, used here without proof. The other direction takes three lines: put \(\mathbf w = \alpha \mathbf u_1 + (1 - \alpha)\mathbf u_2\) with \(\alpha \in [0, 1]\), write the inequality at \(\mathbf u_1\) and at \(\mathbf u_2\), and add them with weights \(\alpha\) and \(1 - \alpha\). The inner products cancel, leaving \(\alpha f(\mathbf u_1) + (1 - \alpha) f(\mathbf u_2) \ge f(\mathbf w)\).

**Claim (smooth points).** If \(f\) is convex and differentiable at \(\mathbf w\), then \(\partial f(\mathbf w) = \{\nabla f(\mathbf w)\}\).

*Proof.* The gradient is a subgradient: that is lesson 12a’s tangent inequality. For the converse, let \(\mathbf v \in \partial f(\mathbf w)\), pick any direction \(\mathbf e\), and use the subgradient inequality at \(\mathbf u = \mathbf w + s\mathbf e\) for small \(s > 0\): \(f(\mathbf w + s\mathbf e) - f(\mathbf w) \ge s \langle \mathbf e, \mathbf v \rangle\). Divide by \(s\) and let \(s \to 0\). The left side tends to the directional derivative \(\langle \mathbf e, \nabla f(\mathbf w) \rangle\), so \(\langle \mathbf e, \nabla f(\mathbf w) - \mathbf v \rangle \ge 0\). This holds for every \(\mathbf e\), including \(-\mathbf e\), so \(\langle \mathbf e, \nabla f(\mathbf w) - \mathbf v \rangle = 0\) for every \(\mathbf e\). Taking \(\mathbf e = \nabla f(\mathbf w) - \mathbf v\) gives \(\|\nabla f(\mathbf w) - \mathbf v\|^2 = 0\). \(\blacksquare\)

For \(f(x) = |x|\), the claim settles every point except the crease, and the fan settles the crease:

\[ \partial f(x) = \begin{cases} \{1\} & x > 0, \\ \{-1\} & x < 0, \\ [-1, 1] & x = 0. \end{cases} \]
Tip: All the slopes that support the V at x: just 1 on the right, just −1 on the left, and every number between them at the bottom.

**Claim (subgradient of a maximum).** Take several smooth convex pieces \(g_1, \dots, g_r\), and let \(g(\mathbf w) = \max_{i \in [r]} g_i(\mathbf w)\) be whichever is highest. At any \(\mathbf w\), pick a piece \(g_j\) that is on top there. Its gradient \(\nabla g_j(\mathbf w)\) is a subgradient of \(g\).

Here \([r]\) is the list \(\{1, \dots, r\}\), and “on top” is written \(j \in \operatorname{argmax}_i g_i(\mathbf w)\): the index of a piece that reaches the maximum.

*Proof.* Since \(g_j\) is convex and differentiable, \(g_j(\mathbf u) \ge g_j(\mathbf w) + \langle \mathbf u - \mathbf w, \nabla g_j(\mathbf w) \rangle\) for all \(\mathbf u\). On the left, \(g(\mathbf u) \ge g_j(\mathbf u)\) because \(g\) is the maximum. On the right, \(g_j(\mathbf w) = g(\mathbf w)\) because \(j\) is on top at \(\mathbf w\). So \(g(\mathbf u) \ge g(\mathbf w) + \langle \mathbf u - \mathbf w, \nabla g_j(\mathbf w) \rangle\) for all \(\mathbf u\). \(\blacksquare\)

A check on the hinge: the subgradients at a few points, then their average over the six messages at \(\mathbf 0\) beside the measured slope of the risk.

```python
S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
L_D = lambda w: sum(max(0, 1 - y * dot(w, x)) for x, y in S) / 6

def v(w, x, y):
    if 1 - y * dot(w, x) <= 1e-9:  # rounding: an exact 1 counts
        return (0.0, 0.0)
    return (-y * x[0], -y * x[1])

w, h = (0.0, 0.0), 1e-6
print(v((5.0, 0.0), *S[0]), [v(w, x, y) for x, y in S[:2]])
mean = [round(sum(v(w, x, y)[j] for x, y in S) / 6, 4)
        for j in (0, 1)]
slope = [round((L_D((h, 0)) - L_D(w)) / h, 4),
         round((L_D((0, h)) - L_D(w)) / h, 4)]
print(mean, slope)
```

It prints `(0.0, 0.0) [(-0.8, -0.2), (-0.6, -0.6)]`, then `[-0.1833, 0.1333] [-0.1833, 0.1333]`.
:::

::: fold Why the speed limit caps every subgradient
**Lemma (Lipschitz and subgradients).** Take a convex \(f: A \to \mathbb R\) on an open convex set \(A\). The speed limit \(\rho\) holds everywhere on \(A\) exactly when no subgradient anywhere on \(A\) is longer than \(\rho\): \(f\) is \(\rho\)-Lipschitz over \(A\) if and only if \(\|\mathbf v\| \le \rho\) for all \(\mathbf v \in \partial f(\mathbf w)\), \(\mathbf w \in A\).

*Proof.* First, suppose every subgradient has norm at most \(\rho\). Take \(\mathbf w, \mathbf u \in A\) and \(\mathbf v \in \partial f(\mathbf w)\) (there is one, by the supporting-plane lemma). The subgradient inequality, rearranged, says \(f(\mathbf w) - f(\mathbf u) \le \langle \mathbf v, \mathbf w - \mathbf u \rangle\). The Cauchy-Schwarz inequality of lesson 9a, \(\langle \mathbf a, \mathbf b \rangle \le \|\mathbf a\| \|\mathbf b\|\), bounds that by \(\|\mathbf v\| \|\mathbf w - \mathbf u\| \le \rho \|\mathbf w - \mathbf u\|\). The same argument with \(\mathbf w\) and \(\mathbf u\) swapped (using a subgradient at \(\mathbf u\)) gives \(f(\mathbf u) - f(\mathbf w) \le \rho \|\mathbf w - \mathbf u\|\). Together, \(|f(\mathbf w) - f(\mathbf u)| \le \rho\|\mathbf w - \mathbf u\|\).

Now suppose \(f\) is \(\rho\)-Lipschitz, and take \(\mathbf w \in A\) and \(\mathbf v \in \partial f(\mathbf w)\) with \(\mathbf v \ne \mathbf 0\) (the zero vector has norm \(0 \le \rho\) anyway). Because \(A\) is open, there is a small \(r > 0\) such that \(\mathbf u = \mathbf w + r \mathbf v / \|\mathbf v\|\) is still in \(A\). This \(\mathbf u\) is at distance \(r\) from \(\mathbf w\), in the direction of \(\mathbf v\), so \(\langle \mathbf u - \mathbf w, \mathbf v \rangle = r \|\mathbf v\|\). The subgradient inequality gives \(f(\mathbf u) - f(\mathbf w) \ge r \|\mathbf v\|\), and Lipschitzness gives \(f(\mathbf u) - f(\mathbf w) \le \rho r\). So \(r \|\mathbf v\| \le \rho r\), and dividing by \(r > 0\), \(\|\mathbf v\| \le \rho\). \(\blacksquare\)

So the hinge loss on a message with \(\|\mathbf x\| \le \rho\) is \(\rho\)-Lipschitz in \(\mathbf w\). Both sides of the story, checked at a hundred thousand random pairs of points for a keep message with \(\|\mathbf x\| = 1\):

```python
import math
import random

rng, x, y = random.Random(0), (0.6, 0.8), -1
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
loss = lambda w: max(0.0, 1 - y * dot(w, x))

def subgradient(w):
    if 1 - y * dot(w, x) <= 0:
        return (0.0, 0.0)
    return (-y * x[0], -y * x[1])

gaps, ratios = [], []
for _ in range(100000):
    w = (rng.uniform(-3, 3), rng.uniform(-3, 3))
    u = (rng.uniform(-3, 3), rng.uniform(-3, 3))
    d = (u[0] - w[0], u[1] - w[1])
    gaps.append(loss(u) - loss(w) - dot(d, subgradient(w)))
    ratios.append(abs(loss(u) - loss(w)) / math.hypot(*d))
print(min(gaps) > -1e-12, round(max(ratios), 4))
```

It prints `True 1.0`: the supporting plane never pokes above the loss, and the steepest slope found is \(\|\mathbf x\| = 1\).
:::

## One message per step

Time to give the lazy rule its real name and its exact terms. It’s **stochastic gradient descent**, **SGD** for short, and it minimizes a function \(f\) by stepping along random directions:

```
SGD(f, η, T):
  w(1) ← 0
  for t = 1, 2, ..., T:
    choose v_t at random so that
      E[v_t | v_1, ..., v_{t-1}]
        ∈ ∂f(w(t))
    w(t+1) ← w(t) − η v_t
  return w̄ = (1/T) Σ_{t=1..T} w(t)
```

Everything hangs on the line with \(\mathbb E\). The bar reads “given”: hold all the earlier choices fixed, so that you know where you stand, and average only over this step’s draw. **On average, given where you stand, the arrow is a subgradient there.** One draw may point anywhere.

::: fold The requirement, read piece by piece, at a second spot
::: formula
\[ \part{mean}{\mathbb E[\, \part{v}{\mathbf v_t} \mid \part{past}{\mathbf v_1, \dots, \mathbf v_{t-1}} ]} \in \part{set}{\partial f(\mathbf w^{(t)})}. \]

```python
S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
<<past|w = (0.5, 0.0)>>
steps = []
for x, y in S:
    short = y * (w[0] * x[0] + w[1] * x[1]) < 1
    <<v|steps.append((-y * x[0], -y * x[1]) if short else (0, 0))>>
<<mean|mean = [round(sum(v[j] for v in steps) / 6, 4) for j in (0, 1)]>>
<<set|print(mean)>>
```

```text
[-0.1833, 0.1333]
```

- past: The bar reads “given”. Hold all earlier choices fixed. Then \(\mathbf w^{(t)}\) is fixed too.
  Here: after your three draws, you stand at \((0.5, 0)\). All six messages are still short there, so the average is the same pair as at \(\mathbf 0\).
- v: The random direction of this step. One draw may point anywhere.
  Here: one of six arrows.
- mean: Average it over this step’s randomness only.
  Here: all six messages are still short of 1.
- set: That average must be a subgradient of \(f\) where you stand.
  Here: \((-0.1833, 0.1333)\), a subgradient of the true risk at \((0.5, 0)\).
- all: **Averaged over this step’s draw, with the past held fixed, the direction is a subgradient at the current point.**
  Here: single arrows may be badly wrong. Their average may not.
:::
:::

Your mail draws satisfy this: pick one of the six uniformly, take the subgradient of its hinge loss, and the average over the pick is the average of the six subgradients, which is a subgradient of the true risk.

Does the average iterate still land near the bottom? Run the lazy rule a thousand times for each \(T\), with \(\eta = 5/\sqrt T\), and average how far above 0.485 the outputs end up:

| steps \(T\) | step size \(\eta\) | average gap over 1,000 runs |
|---|---|---|
| 100 | 0.5 | 0.056 |
| 400 | 0.25 | 0.024 |
| 2,500 | 0.1 | 0.009 |

It shrinks. And each step read one message, never all six.

::: fold The thousand runs, as a program
```python
import math
import random

S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
L_D = lambda w: sum(max(0, 1 - y * dot(w, x)) for x, y in S) / 6

def sgd(T, rng, eta):
    w, ws = (0.0, 0.0), []
    for _ in range(T):
        ws.append(w)
        x, y = rng.choice(S)
        if y * dot(w, x) < 1 - 1e-9:  # an exact 1 is not short
            w = (w[0] + eta * y * x[0], w[1] + eta * y * x[1])
    return (sum(v[0] for v in ws) / T, sum(v[1] for v in ws) / T)

L_star, rng = L_D((15 / 7, -65 / 28)), random.Random(0)
for T in (100, 400, 2500):
    eta = 5 / math.sqrt(T)
    runs = [L_D(sgd(T, rng, eta)) for _ in range(1000)]
    print(T, round(sum(runs) / 1000 - L_star, 3), eta)
```

It prints `100 0.056 0.5`, then `400 0.024 0.25`, then `2500 0.009 0.1`. The lowest point \((15/7, -65/28)\) was found by checking every point where two of the six creases cross: the hinge risk is made of flat facets, so its minimum sits at such a corner.

The first eight draws of `random.Random(1)` are the ones in the figure above: B, E, A, C, A, D, D, D. They take the weights through (0, 0), (0.3, 0.3), (0.1, −0.1), (0.5, 0), (0.95, 0.2), (1.35, 0.3), (1.3, −0.15), (1.25, −0.6) to (1.2, −1.05), with signed scores 0, −0.36, 0.06, 0.45, 0.8, −0.405, 0.005 and 0.415. Step 5 is a nice one: A was already on the right side, with 0.8, but short of 1, so it still pulled.
:::

## Why the noise doesn’t ruin it

A thousand runs in a toy world is evidence, not a promise. The promise is about any convex \(f\) and any random arrows that are right on average and never too long, and you can carry its proof around in three moves.

Call the target \(\mathbf w^\star\): the best weights no longer than \(B\). All weights no longer than \(B\) form the **ball**, \(\{\mathbf w : \|\mathbf w\| \le B\}\). And for any step, ask one plain question: **how much of this move points at the target?** That number, \(\langle \mathbf w - \mathbf w^\star, \mathbf v \rangle\), is the step’s **progress**. Positive means towards, negative means away.

### Move 1: the bowl makes the slope lean your way

Stand at \(\mathbf 0\) and look along the straight line to the target. The risk along that line is a bowl, and the slope where you stand is its tangent.

[[diagram:bowl]]

Follow the slope all the way to the target and it promises a drop of 0.702. The bowl really drops only 0.515: the risk at the start, 1, minus the risk at the target, 0.485. A convex function never goes below that line, so the promise can’t be smaller than the real drop. The 0.702 is exactly the progress of the exact step from here. So for a subgradient \(\mathbf v\), with the target as \(\mathbf u\) in its definition,

\[ f(\mathbf w) - f(\mathbf w^\star) \le \langle \mathbf w - \mathbf w^\star, \mathbf v \rangle. \]
Tip: How far you stand above the target is at most how much of the exact step points at it.

**Your height above the target is at most the progress of the exact step.**

### Move 2: a random arrow leans your way on average

But you don’t take the exact step. You draw one message.

::: guess
You’re still at \(\mathbf 0\), 0.515 above the target. Two of the six draws, B and F, move you away from it. What is the average progress over the six draws?

- Below zero, two bad draws drag it down: B and F are real. Count how much the other four gain.
- Positive, but less than 0.515: The six arrows average to the exact arrow. What did move 1 say about that one?
+ At least 0.515: Yes, and you didn’t need to compute a thing. The bowl promised it.

---

It’s 0.702. From \(\mathbf 0\), a draw’s progress is the signed score that the best weights give that message (B and F are the two they get wrong).
:::

[[diagram:draws]]

::: /guess

Why is that no accident? Progress is an inner product with \(\mathbf v\), so the average of the six progresses is the progress of the average arrow. And the average arrow is a subgradient, which is move 1’s customer. Say it with its condition: **on average, given where you stand, a step’s progress is at least your height there.**

You don’t always stand in the same place, though. Where you are at step \(t\) depends on the earlier draws. But the sentence holds wherever you happen to be, so it still holds when you average over all the places you might be. Over the whole walk, on average over the draws: the height of your places is at most the progress you make per step.

### Move 3: you can’t keep gaining for ever

So if you stayed high, you’d keep making progress, step after step. Can you? Progress towards the target is paid from your distance to it, and you only started so far away. A step’s progress is exactly its drop in squared distance to the target over \(2\eta\), plus \(\frac\eta2\|\mathbf v_t\|^2\). The drop can be negative, as for your first draw B, whose progress was \(-0.11\). Add all the steps and the drops cancel in a chain, leaving the first distance minus the last:

[[diagram:telescope]]

That is the **step lemma**: whatever the arrows, the total progress towards any target is at most its squared distance from the start over \(2\eta\), plus \(\frac\eta2\) times the total squared length of the steps. For the eight draws of the figure further up, the total progress is 9.05, and the ceiling is 11.56.

### Put the moves together

On average over the draws, the height of your places is at most your progress per step (moves 1 and 2), and the progress is limited (move 3). So on average your places weren’t high. One last use of the bowl: a straight stick between two points of it lies above it, so the average **place** is no higher than your places are on average. That’s why you return it.

Tell a friend: the bowl makes the slope lean towards the target, a random arrow leans the same way on average, and you can’t keep gaining from a distance that runs out.

Divide what move 3 allows by the number of steps \(T\), with no arrow longer than \(\rho\) and a target no longer than \(B\), and you have your ceiling. There are two ways to lose. Steps too small, and you never get there: that’s the **timid** term. Steps too big, and you rattle around the target: that’s the **noise** term. Here is the most you are above the target, on average over the draws:

::: formula
\[ \part{gap}{\mathbb E[f(\bar{\mathbf w})] - f(\mathbf w^\star)} \le \part{timid}{\frac{B^2}{2\eta T}} + \part{noise}{\frac{\eta \rho^2}{2}}. \]

```python
B, rho, T, eta = 5, 1, 100, 0.5
timid = <<timid|B**2 / (2 * eta * T)>>
noise = <<noise|eta * rho**2 / 2>>
print(timid, noise, <<gap|timid + noise>>)
```

```text
0.25 0.25 0.5
```

- timid: The price of small steps. With a small \(\eta\) and few of them, you can’t cover the distance to \(\mathbf w^\star\), which is at most \(B\).
  Here: \(25/100 = 0.25\).
- noise: The price of bold steps. Each throws you up to \(\eta\rho\) away, wherever it points.
  Here: \(0.5 \cdot 1/2 = 0.25\).
- gap: How far the output sits above the best point of the ball, **averaged over all the random draws of a run**. It’s a ceiling.
  Here: at most 0.5. The thousand runs measured 0.056.
:::

The ceiling needs no data, only \(B\), \(\rho\), \(\eta\) and \(T\). In lesson 12a’s words, it isn’t a certificate about where you stopped. It’s a promise made before you set off, so **you fix the step size before the first message arrives**, for a given \(T\). And it is about the average over the draws: a single run can end higher.

::: fold The step lemma, proved
**Lemma (the step lemma).** Let \(\mathbf v_1, \dots, \mathbf v_T\) be **any** vectors, start at \(\mathbf w^{(1)} = \mathbf 0\), and update \(\mathbf w^{(t+1)} = \mathbf w^{(t)} - \eta \mathbf v_t\). Then for every \(\mathbf w^\star\), \(\sum_{t=1}^T \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle \le \frac{\|\mathbf w^\star\|^2}{2\eta} + \frac{\eta}{2} \sum_{t=1}^T \|\mathbf v_t\|^2\).

::: formula
\[ \part{progress}{\sum_{t=1}^T \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle} \le \part{start}{\frac{\|\mathbf w^\star\|^2}{2\eta}} + \part{bill}{\frac{\eta}{2} \sum_{t=1}^T \|\mathbf v_t\|^2}. \]

```python
eta, star = 0.5, (15 / 7, -65 / 28)
S = dict(A=(0.8, 0.2, 1), B=(0.6, 0.6, 1), C=(0.9, 0.4, 1),
         D=(0.1, 0.9, -1), E=(0.4, 0.8, -1), F=(0.7, 0.3, -1))
w, progress, lengths = (0, 0), 0, 0
for name in "BEACADDD":
    a, b, y = S[name]
    short = y * (w[0] * a + w[1] * b) < 1 - 1e-9
    v = (-y * a, -y * b) if short else (0, 0)
    <<progress|progress += (w[0] - star[0]) * v[0] + (w[1] - star[1]) * v[1]>>
    <<bill|lengths += v[0] ** 2 + v[1] ** 2>>
    w = (w[0] - eta * v[0], w[1] - eta * v[1])
bound = (<<start|(star[0] ** 2 + star[1] ** 2) / (2 * eta)>>
         + <<bill|eta / 2 * lengths>>)
print(round(progress, 2), round(bound, 2))
```

```text
9.05 11.56
```

- progress: Add up the progress of every step.
  Here: the eight draws of the figure give 9.05, the first one negative.
- start: All the progress you could ever bank by getting closer: the squared distance from the start to the target, over \(2\eta\).
  Here: \(9.98 / 1 = 9.98\).
- bill: The charge for the length of the steps.
  Here: \(0.25 \cdot 6.31 = 1.58\).
- all: **Total progress towards any target is at most what the start allows, plus the bill for the steps.**
  Here: \(9.05 \le 11.56\).
:::

The trick is to complete a square. For any \(\mathbf a, \mathbf b\), expanding \(\|\mathbf a - \mathbf b\|^2 = \|\mathbf a\|^2 - 2\langle \mathbf a, \mathbf b \rangle + \|\mathbf b\|^2\) gives \(\langle \mathbf a, \mathbf b \rangle = \frac12 \left( \|\mathbf a\|^2 + \|\mathbf b\|^2 - \|\mathbf a - \mathbf b\|^2 \right)\): an inner product written with lengths only.

*Proof.* Apply it with \(\mathbf a = \mathbf w^{(t)} - \mathbf w^\star\) and \(\mathbf b = \eta \mathbf v_t\), after pulling out a factor \(1/\eta\):

\[ \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle = \frac{1}{2\eta} \left( \|\mathbf w^{(t)} - \mathbf w^\star\|^2 + \eta^2 \|\mathbf v_t\|^2 - \|\mathbf w^{(t)} - \mathbf w^\star - \eta \mathbf v_t\|^2 \right). \]
Tip: A step’s progress, written with three squared lengths: from the target to where you are, the step itself, and from the target to where the step lands.

By the update rule, \(\mathbf w^{(t)} - \eta \mathbf v_t = \mathbf w^{(t+1)}\), so

\[ \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle = \frac{1}{2\eta} \left( \|\mathbf w^{(t)} - \mathbf w^\star\|^2 - \|\mathbf w^{(t+1)} - \mathbf w^\star\|^2 \right) + \frac\eta2 \|\mathbf v_t\|^2. \]
Tip: A step’s progress is exactly the drop in squared distance to the target, over 2η, plus a charge for the step’s length.

This is an equality, true for every \(t\). Sum over \(t = 1, \dots, T\). The first part is a **telescoping sum**: each squared distance appears once with a plus and once with a minus, except the first and the last. With squared distances 9, 7, 6 and 4, the drops \((9 - 7) + (7 - 6) + (6 - 4)\) add up to \(9 - 4 = 5\). Hence

\[ \sum_{t=1}^T \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle = \frac{1}{2\eta} \left( \|\mathbf w^{(1)} - \mathbf w^\star\|^2 - \|\mathbf w^{(T+1)} - \mathbf w^\star\|^2 \right) + \frac\eta2 \sum_{t=1}^T \|\mathbf v_t\|^2. \]
Tip: Added over all the steps, progress is the first squared distance minus the last, over 2η, plus all the length charges.

Dropping the term \(-\|\mathbf w^{(T+1)} - \mathbf w^\star\|^2\), which is never positive, can only make the right side larger, and \(\mathbf w^{(1)} = \mathbf 0\) turns the first distance into \(\|\mathbf w^\star\|^2\). That is the lemma.

In particular, with \(\|\mathbf w^\star\| \le B\), \(\|\mathbf v_t\| \le \rho\) and \(\eta = \sqrt{B^2/(\rho^2 T)} = B/(\rho\sqrt T)\), dividing by \(T\) gives \(\frac{B^2}{2\eta T} + \frac{\eta\rho^2}{2} = \frac{B\rho}{2\sqrt T} + \frac{B\rho}{2\sqrt T}\), so

\[ \frac1T \sum_{t=1}^T \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle \le \frac{B\rho}{\sqrt T}. \]
Tip: With the best step size, the average progress per step is at most B times ρ over the square root of the number of steps.

\(\blacksquare\)

Here it is with fifty random vectors in three dimensions: the equality before the last distance is dropped, and the bound after.

```python
import random

rng, eta, T, d = random.Random(0), 0.3, 50, 3
sq = lambda u: sum(c * c for c in u)
sub = lambda u, v: [a - b for a, b in zip(u, v)]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
w_star = [rng.uniform(-2, 2) for _ in range(d)]
vs = [[rng.gauss(0, 1) for _ in range(d)] for _ in range(T)]
w, lhs = [0.0] * d, 0.0
for v in vs:
    lhs += dot(sub(w, w_star), v)
    w = [a - eta * b for a, b in zip(w, v)]
exact = ((sq(w_star) - sq(sub(w, w_star))) / (2 * eta)
         + eta / 2 * sum(sq(v) for v in vs))
bound = sq(w_star) / (2 * eta) + eta / 2 * sum(sq(v) for v in vs)
print(round(lhs, 6), round(exact, 6), round(bound, 3))
```

It prints `26.350282 26.350282 30.413`.
:::

::: fold The theorem proved, randomness and all
**Theorem (the SGD guarantee).** Take a convex \(f: \mathbb R^d \to \mathbb R\) and a lowest point \(\mathbf w^\star\) of it in the ball of radius \(B > 0\), written \(\mathbf w^\star \in \operatorname{argmin}_{\{\mathbf w : \|\mathbf w\| \le B\}} f(\mathbf w)\). Suppose no direction SGD draws is ever longer than \(\rho > 0\) (that is, \(\|\mathbf v_t\| \le \rho\) with probability 1). After \(T\) steps of size \(\eta\),

\[ \mathbb E[f(\bar{\mathbf w})] - f(\mathbf w^\star) \le \frac{B^2}{2\eta T} + \frac{\eta \rho^2}{2}. \]
Tip: Averaged over the draws, the output is above the best point of the ball by at most the timid term plus the noise term.

With \(\eta = B/(\rho\sqrt T)\) the right side is \(B\rho/\sqrt T\), so \(T \ge B^2\rho^2/\varepsilon^2\) steps buy expected accuracy \(\varepsilon\).

Recall from lesson 12a that \(f\) is convex when \(f(\alpha \mathbf u + (1-\alpha)\mathbf w) \le \alpha f(\mathbf u) + (1-\alpha) f(\mathbf w)\) for all \(\mathbf u, \mathbf w\) and \(\alpha \in [0, 1]\). The expectation is over the random choices \(\mathbf v_1, \dots, \mathbf v_T\), and \(\mathbf v_{1:t}\) means the first \(t\) of them.

*Proof.* **Step 1, Jensen, inside an expectation.** Convexity extends from two points to \(T\): \(f\left(\frac1T \sum_t \mathbf w^{(t)}\right) \le \frac1T \sum_t f(\mathbf w^{(t)})\). This is **Jensen’s inequality** for finite averages, by induction on \(T\): write the average of \(T\) points as \(\frac{T-1}{T}\) times the average of the first \(T - 1\) plus \(\frac1T\) times the last, apply convexity with \(\alpha = \frac{T-1}{T}\), then the induction hypothesis. So for every outcome of the random choices, \(f(\bar{\mathbf w}) - f(\mathbf w^\star) \le \frac1T \sum_t (f(\mathbf w^{(t)}) - f(\mathbf w^\star))\), and an inequality that holds for every outcome survives taking expectations:

\[ \mathbb E_{\mathbf v_{1:T}}\left[ f(\bar{\mathbf w}) - f(\mathbf w^\star) \right] \le \mathbb E_{\mathbf v_{1:T}}\left[ \frac1T \sum_{t=1}^T \left( f(\mathbf w^{(t)}) - f(\mathbf w^\star) \right) \right]. \]
Tip: On average over the draws, the average point is no higher above the target than the iterates are on average.

**Step 2, the step lemma, for every outcome.** The lemma holds for any sequence of vectors, so it holds for whatever SGD happened to draw. With \(\|\mathbf w^\star\| \le B\) and \(\|\mathbf v_t\| \le \rho\),

\[ \frac1T \sum_{t=1}^T \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle \le \frac{B^2}{2\eta T} + \frac{\eta\rho^2}{2} \quad \text{for every outcome, hence also in expectation.} \]
Tip: Whatever SGD happened to draw, the average progress per step is at most the timid term plus the noise term.

**Step 3, the missing link.** It remains to show that for every \(t\),

\[ \mathbb E_{\mathbf v_{1:T}}\left[ \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle \right] \ge \mathbb E_{\mathbf v_{1:T}}\left[ f(\mathbf w^{(t)}) - f(\mathbf w^\star) \right]. \]
Tip: What is left to show: on average over the draws, a step’s progress is at least the height of the place it started from.

Summing over \(t\), dividing by \(T\) and using linearity of expectation then chains Steps 1 to 3 into the theorem.

The term at time \(t\) depends only on \(\mathbf v_{1:t}\) (because \(\mathbf w^{(t)}\) is built from \(\mathbf v_{1:t-1}\)), so its expectation over \(\mathbf v_{1:T}\) equals its expectation over \(\mathbf v_{1:t}\). Now use the **law of total expectation**: for random variables \(\alpha, \beta\) and a function \(g\), \(\mathbb E_\alpha[g(\alpha)] = \mathbb E_\beta\left[ \mathbb E_\alpha[g(\alpha) \mid \beta] \right]\). Average first over \(\mathbf v_t\) with the past held fixed, then over the past. Take \(\alpha = \mathbf v_{1:t}\) and \(\beta = \mathbf v_{1:t-1}\):

\[ \mathbb E_{\mathbf v_{1:t}}\left[ \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle \right] = \mathbb E_{\mathbf v_{1:t-1}}\left[ \mathbb E\left[ \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle \mid \mathbf v_{1:t-1} \right] \right]. \]
Tip: Averaging over the first t draws is the same as averaging over draw t with the past fixed, then averaging over the past.

Once the past \(\mathbf v_{1:t-1}\) is fixed, \(\mathbf w^{(t)}\) is fixed too. The inner product is linear in \(\mathbf v_t\) and expectation is linear, so the fixed vector comes out:

\[ \mathbb E\left[ \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle \mid \mathbf v_{1:t-1} \right] = \left\langle \mathbf w^{(t)} - \mathbf w^\star, \, \mathbb E[\mathbf v_t \mid \mathbf v_{1:t-1}] \right\rangle. \]
Tip: With the past fixed you know where you stand, so the average of the progress is the progress of the average arrow.

SGD’s requirement says \(\mathbb E[\mathbf v_t \mid \mathbf v_{1:t-1}] \in \partial f(\mathbf w^{(t)})\), so the subgradient inequality at \(\mathbf w^{(t)}\), with \(\mathbf u = \mathbf w^\star\), applies to that conditional mean:

\[ \left\langle \mathbf w^{(t)} - \mathbf w^\star, \, \mathbb E[\mathbf v_t \mid \mathbf v_{1:t-1}] \right\rangle \ge f(\mathbf w^{(t)}) - f(\mathbf w^\star). \]
Tip: The average arrow is a subgradient, so from where you stand its progress is at least your height above the target.

Take the outer expectation over \(\mathbf v_{1:t-1}\) of both sides. The left side is \(\mathbb E_{\mathbf v_{1:t}}[\langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle]\) by total expectation, and the right side is \(\mathbb E_{\mathbf v_{1:t-1}}[f(\mathbf w^{(t)}) - f(\mathbf w^\star)]\), which equals the expectation over \(\mathbf v_{1:T}\) since it depends only on the past. That is Step 3.

Chaining: the expected gap is at most the expected average of \(f(\mathbf w^{(t)}) - f(\mathbf w^\star)\) (Step 1), which is at most the expected average of the inner products (Step 3), which is at most \(B^2/(2\eta T) + \eta\rho^2/2\) (Step 2). \(\blacksquare\)

Take \(t = 2\) in the six-message world with \(\eta = 0.5\). The first draw gives one of six iterates \(\mathbf w^{(2)}\), the second draw one of six messages: 36 equally likely pairs. Averaging the progress over all 36 at once, or over the second draw first and then the first, gives the same number, and it is at least the expected gap at \(\mathbf w^{(2)}\):

```python
S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
L_D = lambda w: sum(max(0, 1 - y * dot(w, x)) for x, y in S) / 6
eta, w_star = 0.5, (15 / 7, -65 / 28)

def v(w, x, y):
    return (-y * x[0], -y * x[1]) if y * dot(w, x) < 1 else (0, 0)

term = lambda w, g: dot((w[0] - w_star[0], w[1] - w_star[1]), g)
W2 = [(eta * y * x[0], eta * y * x[1]) for x, y in S]
flat = sum(term(w, v(w, *z)) for w in W2 for z in S) / 36
nested = sum(sum(term(w, v(w, *z)) for z in S) / 6
             for w in W2) / 6
gap = sum(L_D(w) - L_D(w_star) for w in W2) / 6
print(round(flat, 4), round(nested, 4), round(gap, 4))
```

It prints `0.6767 0.6767 0.4892`. (`W2` uses that from \(\mathbf 0\) every message is short of 1, so the first step is \(\eta y\mathbf x\).)
:::

::: fold With no noise at all: the guarantee for exact descent
When \(\mathbf v_t\) simply **is** a subgradient, the same three moves give exact descent its guarantee.

**Corollary (gradient and subgradient descent).** Let \(f: \mathbb R^d \to \mathbb R\) be convex and \(\rho\)-Lipschitz, and let \(\mathbf w^\star \in \operatorname{argmin}_{\{\mathbf w : \|\mathbf w\| \le B\}} f(\mathbf w)\). If (sub)gradient descent runs for \(T\) steps with \(\eta = B/(\rho\sqrt T)\), then \(f(\bar{\mathbf w}) - f(\mathbf w^\star) \le B\rho/\sqrt T\). So for every \(\varepsilon > 0\), \(T \ge B^2\rho^2/\varepsilon^2\) steps suffice for a gap of at most \(\varepsilon\). With \(B = 5\), \(\rho = 1\) and \(\varepsilon = 0.1\), that is 2,500 steps.

And SGD with the same \(\eta\), on the same kind of \(f\) with \(\|\mathbf v_t\| \le \rho\), gets the same ceiling for the **expected** gap: \(T \ge B^2\rho^2/\varepsilon^2\) steps buy expected accuracy \(\varepsilon\). The noise cost you one word.

*Proof.* Jensen gives \(f(\bar{\mathbf w}) - f(\mathbf w^\star) \le \frac1T \sum_t (f(\mathbf w^{(t)}) - f(\mathbf w^\star))\). The subgradient inequality at \(\mathbf w^{(t)}\) with \(\mathbf u = \mathbf w^\star\) bounds each term by \(\langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle\). The Lipschitz lemma gives \(\|\mathbf v_t\| \le \rho\), so the step lemma bounds the average of those by \(B\rho/\sqrt T\). And \(B\rho/\sqrt T \le \varepsilon\) is the same as \(T \ge B^2\rho^2/\varepsilon^2\). \(\blacksquare\)

On the smooth (logistic) walk of the earlier fold, at \(\mathbf w = \mathbf 0\), with \(\mathbf w^\star \approx (3.102, -3.393)\): the height gap is \(0.693 - 0.474 = 0.219\), and \(\langle -\mathbf w^\star, (-0.092, 0.067) \rangle = 0.513\). The step lemma for that one step, with \(\eta = 0.5\): \(0.513 \le 21.14 + 0.25 \cdot 0.013\), true with room to spare. And the tangent inequality and Jensen, checked:

```python
import math

S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
f = lambda w: sum(math.log(1 + math.exp(-y * dot(w, x)))
                  for x, y in S) / 6
w, g, u = (0.0, 0.0), (-0.092, 0.067), (1.0, -1.0)
plane = f(w) + dot((u[0] - w[0], u[1] - w[1]), g)
print(round(f(u), 3), ">=", round(plane, 3))
ws = [(0.0, 0.0), (0.046, -0.0335), (0.0905, -0.067)]
w_bar = tuple(sum(v[j] for v in ws) / 3 for j in (0, 1))
print(f"{f(w_bar):.5f} <= {sum(map(f, ws)) / 3:.5f}")
```

It prints `0.567 >= 0.534`, then `0.68680 <= 0.68684`.
:::

## Fresh mail, straight to the true risk

So far \(f\) could be any convex function. Make it the true risk \(L_{\mathcal D}\), the one thing you really care about and can never compute. SGD doesn’t need its gradient. It needs a random arrow that is right on average, and **every fresh message from your users hands you one**: a subgradient of that message’s loss, at the weights you hold. Averaged over the draw, the supporting planes of the single losses make a supporting plane of the true risk. It’s what you did with six messages, and it works for any \(\mathcal D\).

Every step spends a new message, so steps are examples, \(T = m\), and the ceiling at the best step size is \(\rho B/\sqrt m\). For losses that keep their speed limit \(\rho\) for all weights, as the hinge does, that is lesson 12b’s promise, kept: on average, the true risk of \(\bar{\mathbf w}\) is at most that far above the best in the class. (And the error rate is at most the hinge risk.) If the limit holds only inside the class \(\mathcal H\), move the weights back to the closest point of \(\mathcal H\) after each step (when the class is the whole ball, that means scaling them back). That **projection** costs the guarantee nothing; the proof comes later on.

One warning hides in the word **fresh**. The proof needs the message to be independent of the weights it meets. Loop over an archive a second time and each message has already shaped them: the arrow is no longer right on average for \(L_{\mathcal D}\), and this guarantee is gone.

::: fold Why one fresh message points the right way: both proofs
An estimate is **unbiased** when its conditional expectation is the thing it estimates.

**Differentiable losses.** Draw \(z\) from \(\mathcal D\), independent of everything so far, and set \(\mathbf v_t = \nabla \ell(\mathbf w^{(t)}, z)\). Given the past, \(\mathbf w^{(t)}\) is fixed and only \(z\) is random, so

\[ \mathbb E[\mathbf v_t \mid \mathbf w^{(t)}] = \mathbb E_{z \sim \mathcal D}\left[ \nabla \ell(\mathbf w^{(t)}, z) \right] = \nabla \mathbb E_{z \sim \mathcal D}\left[ \ell(\mathbf w^{(t)}, z) \right] = \nabla L_{\mathcal D}(\mathbf w^{(t)}). \]
Tip: On average, the gradient on one fresh message is the gradient of the true risk at the weights you hold.

Here \(z \sim \mathcal D\) reads “\(z\) drawn from \(\mathcal D\)”. The middle step swaps gradient and expectation. That is linearity of the gradient, exact when \(\mathcal D\) has finitely many outcomes; for general \(\mathcal D\) it needs mild regularity conditions that hold for the losses in this course. Here it is on the logistic loss at \(\mathbf w = (1, -0.5)\): the exact gradient of the risk, a finite-difference estimate, and the average of 200,000 one-message gradients.

```python
import math
import random

S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
loss = lambda w, x, y: math.log(1 + math.exp(-y * dot(w, x)))
L_D = lambda w: sum(loss(w, x, y) for x, y in S) / 6
v = lambda w, x, y: [-y * c / (1 + math.exp(y * dot(w, x)))
                     for c in x]

w, h, rng = (1.0, -0.5), 1e-6, random.Random(0)
exact = [sum(v(w, x, y)[j] for x, y in S) / 6 for j in (0, 1)]
numeric = [(L_D((w[0] + h, w[1])) - L_D(w)) / h,
           (L_D((w[0], w[1] + h)) - L_D(w)) / h]
draws = [v(w, *rng.choice(S)) for _ in range(200000)]
mean = [sum(d[j] for d in draws) / len(draws) for j in (0, 1)]
for name, g in (("exact", exact), ("numeric", numeric),
                ("sampled", mean)):
    print(name, [round(c, 2) for c in g])
```

All three lines print `[-0.02, 0.08]`.

**Non-differentiable losses, like the hinge.** Let \(\mathbf v_t\) be a subgradient of \(\ell(\cdot, z)\) at \(\mathbf w^{(t)}\), chosen by a fixed rule (such as the hinge rule). For every \(\mathbf u\),

\[ \ell(\mathbf u, z) - \ell(\mathbf w^{(t)}, z) \ge \langle \mathbf u - \mathbf w^{(t)}, \mathbf v_t \rangle. \]
Tip: On the message you drew, the plane with slope vₜ stays below the loss at every other choice of weights.

Take the expectation of both sides over \(z \sim \mathcal D\), conditioned on \(\mathbf w^{(t)}\). Expectation preserves inequalities, and on the left it turns each loss into a risk:

\[ L_{\mathcal D}(\mathbf u) - L_{\mathcal D}(\mathbf w^{(t)}) \ge \mathbb E\left[ \langle \mathbf u - \mathbf w^{(t)}, \mathbf v_t \rangle \mid \mathbf w^{(t)} \right] = \langle \mathbf u - \mathbf w^{(t)}, \mathbb E[\mathbf v_t \mid \mathbf w^{(t)}] \rangle. \]
Tip: Averaged over the draw, the same plane stays below the true risk, with the average arrow as its slope.

The last step pulls the fixed vector out of the expectation. This holds for every \(\mathbf u\), so \(\mathbb E[\mathbf v_t \mid \mathbf w^{(t)}]\) is a subgradient of \(L_{\mathcal D}\) at \(\mathbf w^{(t)}\). No gradient of anything was needed. And because the fresh \(z\) is independent of the whole past, conditioning on \(\mathbf w^{(t)}\) or on \(\mathbf v_{1:t-1}\) gives the same answer, so SGD’s requirement holds.
:::

::: fold The exact statement for learning, its proof, and the work it saves
Recall from lesson 12b: a **convex-Lipschitz-bounded** problem has a convex class \(\mathcal H\) with \(\|\mathbf w\| \le B\) for all \(\mathbf w \in \mathcal H\), and a loss \(\ell(\cdot, z)\) that is convex and \(\rho\)-Lipschitz for every \(z\). The algorithm, under a name you’ll meet again:

```
SGD-Risk(η, T):
  w(1) ← 0
  for t = 1, 2, ..., T:
    receive a fresh example z_t ~ D
    pick v_t ∈ ∂ℓ(w(t), z_t)
    w(t+1) ← w(t) − η v_t
  return w̄ = (1/T) Σ_{t=1..T} w(t)
```

**Corollary (SGD learns convex-Lipschitz-bounded problems).** Take a convex-Lipschitz-bounded problem with parameters \(\rho, B\) whose loss is convex and \(\rho\)-Lipschitz for all weights \(\mathbf w \in \mathbb R^d\), as the hinge is. For every \(\varepsilon > 0\), run SGD on \(T \ge B^2\rho^2/\varepsilon^2\) fresh examples with \(\eta = B/(\rho\sqrt T)\). Then \(\mathbb E[L_{\mathcal D}(\bar{\mathbf w})] \le \min_{\mathbf w \in \mathcal H} L_{\mathcal D}(\mathbf w) + \varepsilon\).

::: formula
\[ \part{mine}{\mathbb E[L_{\mathcal D}(\bar{\mathbf w})]} \le \part{best}{\min_{\mathbf w \in \mathcal H} L_{\mathcal D}(\mathbf w)} + \part{extra}{\frac{\rho B}{\sqrt T}}. \]

```python
import math

rho, B, T = 1, 5, 10000
best = 163 / 336
extra = <<extra|rho * B / math.sqrt(T)>>
<<mine|print(round(<<best|best>> + extra, 3))>>
```

```text
0.535
```

- best: The smallest true risk of any weights in the class. No amount of data gets you under it.
  Here: \(163/336 \approx 0.485\) in the six-message world.
- extra: The most that learning from \(T\) examples can cost on top, on average.
  Here: \(5/100 = 0.05\).
- mine: The true risk of SGD’s output, averaged over training sequences.
  Here: at most 0.535.
:::

With the speed limit only inside \(\mathcal H\) and projection, also pick subgradients no longer than \(\rho\): at the very edge of \(\mathcal H\) some can be longer.

*Proof.* \(L_{\mathcal D}\) is an average of convex functions, so it is convex. Each \(\mathbf v_t\) is a subgradient of a \(\rho\)-Lipschitz convex function on \(\mathbb R^d\), so \(\|\mathbf v_t\| \le \rho\) by the Lipschitz lemma. The fresh draw gives \(\mathbb E[\mathbf v_t \mid \text{past}] \in \partial L_{\mathcal D}(\mathbf w^{(t)})\). Every \(\mathbf w \in \mathcal H\) lies in the ball \(\{\|\mathbf w\| \le B\}\), so the minimum of \(L_{\mathcal D}\) over the ball is at most its minimum over \(\mathcal H\). Apply the SGD guarantee with the ball: with \(\eta = B/(\rho\sqrt T)\) the gap to the ball’s best, and so to the class’s best, is at most \(B\rho/\sqrt T\), which is at most \(\varepsilon\). \(\blacksquare\)

Now count, with two million messages in the archive, about 200 nonzero word counts per message, \(B = 5\), \(\rho = 1\) and \(\varepsilon = 0.05\):

```python
import math

B, rho, eps = 5, 1, 0.05
m, nonzero = 2_000_000, 200
T = math.ceil(B**2 * rho**2 / eps**2)
gd_work = T * m * nonzero
sgd_work = T * nonzero
print(T, f"{gd_work:.1e}", f"{sgd_work:.1e}", gd_work // sgd_work)
print(math.ceil(8 * rho**2 * B**2 / eps**2))
```

It prints `10000 4.0e+12 2.0e+06 2000000`, then `80000`. Exact descent for 10,000 steps would spend \(4 \times 10^{12}\) operations, and would still only be minimizing \(L_S\), with a generalization argument owed on top. SGD spends \(2 \times 10^6\), two million times less, and its guarantee is already about the true risk. The second line is what lesson 13b’s ceiling for regularized loss minimization asks for, \(8\rho^2B^2/\varepsilon^2\): the same order, eight times as many examples, and an optimization problem still to solve.
:::

## Fix the bug

Back to the mail room, with a plan: retrain as mail arrives, with SGD on the hinge loss, one fresh message per step. Only messages your users label **after** the spammers’ latest change count, and they trickle in at a fixed rate, so the hours you have decide \(T\). Messages are scaled to length at most 1, so \(\rho = 1\), and the ceiling you just built is all you need: \(B^2/(2\eta T) + \eta/2\).

There’s a catch. Each morning three junk waves need three filters, and the deployment has one config file with **one** step size in it, promised before the first label. A filter ships when its ceiling is at most its target \(\varepsilon\). And sometimes the honest answer is that no ceiling gets you there. That is a statement about the promise: the filters might do fine, and you still couldn’t sign for them.

[[lab-act2]]

::: recap
1. A step against one random message’s subgradient is **right on average, given where you stand**: its expectation is a subgradient of the true risk there.
2. Gradient descent, or with creases subgradient descent, steps against the slope and returns the average iterate. A subgradient is the slope of a plane that stays below the function.
3. Total progress towards any target is at most \(\|\mathbf w^\star\|^2/(2\eta)\) plus \(\frac\eta2\sum\|\mathbf v_t\|^2\), whatever the vectors. That’s the engine.
4. So SGD’s expected gap is at most \(B^2/(2\eta T) + \eta\rho^2/2\), which is \(B\rho/\sqrt T\) at the best step size.
5. With one **fresh** example per step, that is a guarantee on the true risk, on average, from \(B^2\rho^2/\varepsilon^2\) examples, in \(O(d)\) time each.
:::

Then the auditor from lesson 13b walks in with the certificate she signed. “This is for the regularized filter,” she says: the weights that minimize lesson 13a’s penalized objective on the audited messages, the two million the team keeps on file. “That one I can check against the file. Your streaming filter is a different learner, and its guarantee is about a stream nobody kept.” She’ll sign a filter only if it’s provably close to the minimum of **that** objective, and the exact solver still takes six hours. **Can one message per step solve a fixed objective on a fixed training sequence, and say how close it got?** That’s the next lesson.

## Still not tired?

::: fold The two terms drawn, and the bill
[[diagram:tradeoff]]

Call \(B^2/(2\eta T) + \eta\rho^2/2\) the **certified gap**. For \(B = 5\), \(\rho = 1\), \(T = 10{,}000\):

```python
import math

B, rho, T = 5, 1, 10000
certificate = lambda eta: B**2 / (2 * eta * T) + eta * rho**2 / 2
for eta in (0.01, 0.025, 0.05, 0.1, 0.2):
    print(eta, round(certificate(eta), 4))
eta_best = B / (rho * math.sqrt(T))
print(eta_best, certificate(eta_best), B * rho / math.sqrt(T))
```

It prints `0.01 0.13`, `0.025 0.0625`, `0.05 0.05`, `0.1 0.0625` and `0.2 0.1063`, then `0.05 0.05 0.05`. Halving or doubling the best step size costs the same (both give 0.0625, a quarter more), because the two terms trade places. A factor of four away costs more than double the best gap.

And the other bill: a step of SGD reads one message, a step of exact descent reads the archive.

[[diagram:stream]]
:::

### Check yourself

::: pencil
1. A message sits exactly on the crease: \(y\langle \mathbf w, \mathbf x \rangle = 1\). What is the whole set \(\partial \ell(\mathbf w, (\mathbf x, y))\) there? Does it matter for the guarantee which member the algorithm picks?

:::: answer Check your answer
Both pieces of the max are 0 there, and \(\partial\ell = \{-\alpha y\mathbf x : \alpha \in [0, 1]\}\), the segment from \(\mathbf 0\) to \(-y\mathbf x\). Each such vector works: \(\ell(\mathbf u) \ge \alpha(1 - y\langle \mathbf u, \mathbf x \rangle) + (1 - \alpha) \cdot 0 = \langle \mathbf u - \mathbf w, -\alpha y\mathbf x \rangle\), using \(1 - y\langle \mathbf w, \mathbf x \rangle = 0\). Nothing else does: moving \(\mathbf u\) at right angles to \(\mathbf x\) leaves the loss unchanged, so a subgradient has no part in that direction, and along \(\mathbf x\) it is pinned between the two one-sided slopes. The pick doesn’t matter: the proofs use only the supporting inequality and \(\|\mathbf v\| \le \rho\). It should be a fixed rule of \((\mathbf w, z)\), so that its average is a subgradient of \(L_{\mathcal D}\).
::::
:::

::: pencil
2. Open the fold “The theorem proved, randomness and all” first. Which single step of it uses \(\mathbb E[\mathbf v_t \mid \mathbf v_{1:t-1}] \in \partial f(\mathbf w^{(t)})\)? And if the team runs a second pass over the same 10,000 messages, which equality fails in the fold “Why one fresh message points the right way” (open it first)?

:::: answer Check your answer
Step 3: with the past fixed, the subgradient inequality is applied to the conditional mean of \(\mathbf v_t\). On a second pass, \(z_t\) already helped build \(\mathbf w^{(t)}\), so given \(\mathbf w^{(t)}\) it isn’t distributed as \(\mathcal D\). The first equality, \(\mathbb E[\mathbf v_t \mid \mathbf w^{(t)}] = \mathbb E_{z \sim \mathcal D}[\nabla \ell(\mathbf w^{(t)}, z)]\), fails, and so does its subgradient version. The reason is the lost independence, not “noisy data”.
::::
:::

::: pencil
3. Messages now have norms up to \(\rho = 2\), the class has \(B = 4\), and the target is \(\varepsilon = 0.1\). How many fresh messages does the guarantee need, and with which \(\eta\)? A colleague doubles your \(\eta\) and keeps \(T\): what gap is certified now? If only 5,000 fresh messages arrive, what is the best \(\varepsilon\) you can certify? And back in the mail room: with \(\rho = 1\) and \(\varepsilon = 0.05\), \(B = 5\) needs 10,000 messages. What does \(B = 10\) need?

:::: answer Check your answer
\(T = B^2\rho^2/\varepsilon^2 = 16 \cdot 4/0.01 = 6{,}400\), and \(\eta = B/(\rho\sqrt T) = 4/(2 \cdot 80) = 0.025\). With \(\eta = 0.05\): \(16/(2 \cdot 0.05 \cdot 6400) + 0.05 \cdot 4/2 = 0.025 + 0.1 = 0.125\). With 5,000 messages the best certified \(\varepsilon\) is \(B\rho/\sqrt{5000} \approx 0.113\), at \(\eta \approx 0.028\). And \(B = 10\) needs \(100/0.0025 = 40{,}000\): \(B\) enters squared.
::::
:::

### What people get wrong

**“SGD is an approximation of gradient descent, so its guarantee must be worse.”** On a learning problem it’s the other way round. Gradient descent on \(L_S\) optimizes the empirical risk and still owes a generalization argument. SGD on fresh examples goes after \(L_{\mathcal D}\) itself.

**“The guarantee holds for every run.”** It holds on average over the draws. A single run can do worse. For a statement with probability, take weights kept inside the class: then the excess risk is never negative, and Markov’s inequality (lesson 4) says that if its expectation is at most \(\varepsilon\), it exceeds \(\varepsilon/\delta\) with probability at most \(\delta\). Crude, but free.

**“More passes over the archive make SGD better.”** Not for this guarantee. Draw at random from the same archive again and again, and the guarantee you get is about \(L_S\), not \(L_{\mathcal D}\). Loop over it in order, and nothing in this lesson covers you.

**“At a crease there is no slope, so the method breaks.”** Any subgradient will do.

**“A bigger step size gets there faster.”** The noise term \(\eta\rho^2/2\) grows without limit.

### The code

::: fold SGD for the hinge loss, with its cost
The learner the mail room runs, with an optional projection onto the ball: whenever a step carries the weights outside, scale them back onto its edge. With \(B = 1\), the weights \((3, 4)\), of length 5, become \((0.6, 0.8)\), and \((0.3, 0.4)\) stays put. Every iterate, and so the average, then stays in the ball.

```
SGD-Hinge(stream, T, η, B):
  w ← 0 in R^d;  total ← 0 in R^d
  for t = 1..T:
    total ← total + w
    (x, y) ← next fresh message from stream
    if y ⟨w, x⟩ < 1:
      w ← w + η · y · x
    if B is given and ‖w‖ > B:
      w ← (B / ‖w‖) · w
  return w̄ = total / T
```

**Cost.** Each step reads one message and does one inner product and at most one vector addition: \(O(d)\) time, or \(O(s)\) with sparse messages of \(s\) nonzero counts (keeping \(\|\mathbf w\|\) and the running total up to date sparsely needs a little bookkeeping). In total \(O(Td)\) time, and \(O(d)\) space for \(\mathbf w\) and the running total, whatever the size of the archive. One exact gradient step on \(L_S\) costs \(O(md)\), so \(T\) of them cost \(O(Tmd)\), and \(O(md)\) space to hold the archive. The guarantee is met with \(T = \lceil B^2\rho^2/\varepsilon^2 \rceil\) steps, with no \(m\) and no \(d\) in the count.
:::

::: fold Build it yourself
Using only the standard library:

```python
import math
import random

S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]

def hinge(w, x, y): ...
def hinge_subgradient(w, x, y): ...
def risk(w, S): ...
def steps_needed(B, rho, eps): ...
def certificate(B, rho, T, eta): ...
def project(w, B): ...
def sgd(sample, T, eta, B=None): ...

if __name__ == "__main__":
    v = hinge_subgradient((0, 0), (0.6, 0.6), 1)
    assert v == (-0.6, -0.6)
    assert hinge_subgradient((5, 0), (0.8, 0.2), 1) == (0, 0)
    assert steps_needed(5, 1, 0.05) == 10000
    assert steps_needed(4, 2, 0.1) == 6400
    assert abs(certificate(5, 1, 10000, 0.05) - 0.05) < 1e-12
    assert [round(c, 9) for c in project((3, 4), 1)] == [0.6, 0.8]
    assert project((0.3, 0.4), 1) == (0.3, 0.4)
    rng = random.Random(1)
    w_bar, w_last = sgd(lambda: rng.choice(S), 8, 0.5)
    assert [round(c, 9) for c in w_last] == [1.2, -1.05]
    L_star, rng = risk((15 / 7, -65 / 28), S), random.Random(0)
    runs = [risk(sgd(lambda: rng.choice(S), 400, 0.25)[0], S)
            for _ in range(300)]
    excess = sum(runs) / 300 - L_star
    assert excess <= certificate(5, 1, 400, 0.25)
    w_bar, w_last = sgd(lambda: rng.choice(S), 400, 2.0, B=1)
    assert math.hypot(*w_last) <= 1 + 1e-12
```

1. Implement the functions. `hinge_subgradient` returns `(0, 0)` when the signed score is at least 1 and \(-y\mathbf x\) otherwise (in floating point, treat anything from \(1 - 10^{-9}\) up as at least 1, or rounding will move you off a crease). `steps_needed` is \(\lceil B^2\rho^2/\varepsilon^2 \rceil\) (round away floating-point dust before the ceiling). `certificate` is the certified gap \(B^2/(2\eta T) + \eta\rho^2/2\). `project` scales \(\mathbf w\) back onto the ball when it is outside and leaves it alone otherwise.
2. `sgd` takes a function `sample()` that returns one fresh `(x, y)`, calls it exactly once per step, and returns `(w_bar, w_last)`: the average of \(\mathbf w^{(1)}, \dots, \mathbf w^{(T)}\) (add the current iterate to the total **before** the step) and the iterate after the last step.
3. With \(T = 2{,}500\), run \(\eta = 0.01, 0.03, 0.1, 0.3, 1\), 300 times each. Where is the average excess hinge risk smallest, and where is the certified gap for \(B = 5\) smallest?
4. Now cheat: draw 100 messages once, then run 2,500 steps cycling through those 100. Compare \(L_S\) and \(L_{\mathcal D}\) of the output with an honest one-pass run. Which risk did the cheating run minimize?
:::

::: fold One solution, and what you should see
```python
import math
import random

S = [((0.8, 0.2), 1), ((0.6, 0.6), 1), ((0.9, 0.4), 1),
     ((0.1, 0.9), -1), ((0.4, 0.8), -1), ((0.7, 0.3), -1)]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]

def hinge(w, x, y):
    return max(0.0, 1 - y * dot(w, x))

def hinge_subgradient(w, x, y):
    if y * dot(w, x) >= 1 - 1e-9:  # rounding: an exact 1 counts
        return (0, 0)
    return (-y * x[0], -y * x[1])

def risk(w, S):
    return sum(hinge(w, x, y) for x, y in S) / len(S)

def steps_needed(B, rho, eps):
    return math.ceil(round((B * rho / eps) ** 2, 6))

def certificate(B, rho, T, eta):
    return B * B / (2 * eta * T) + eta * rho * rho / 2

def project(w, B):
    n = math.hypot(*w)
    return tuple(w) if n <= B else (w[0] * B / n, w[1] * B / n)

def sgd(sample, T, eta, B=None):
    w, total = (0.0, 0.0), [0.0, 0.0]
    for _ in range(T):
        total[0] += w[0]
        total[1] += w[1]
        x, y = sample()
        v = hinge_subgradient(w, x, y)
        w = (w[0] - eta * v[0], w[1] - eta * v[1])
        if B is not None:
            w = project(w, B)
    return (total[0] / T, total[1] / T), w

L_star = risk((15 / 7, -65 / 28), S)
for eta in (0.01, 0.03, 0.1, 0.3, 1.0):
    rng = random.Random(0)
    runs = [risk(sgd(lambda: rng.choice(S), 2500, eta)[0], S)
            for _ in range(300)]
    print(eta, round(sum(runs) / 300 - L_star, 4),
          round(certificate(5, 1, 2500, eta), 4))

rng = random.Random(0)
few = [rng.choice(S) for _ in range(100)]
again = iter(few * 25)
cheat = sgd(lambda: next(again), 2500, 0.1)[0]
honest = sgd(lambda: rng.choice(S), 2500, 0.1)[0]
for name, w in (("cheat", cheat), ("honest", honest)):
    print(name, round(risk(w, few), 3), round(risk(w, S), 3))
```

It prints `0.01 0.0905 0.505`, `0.03 0.0242 0.1817`, `0.1 0.0092 0.1`, `0.3 0.0179 0.1667`, `1.0 0.0342 0.505`, then `cheat 0.369 0.491` and `honest 0.38 0.493`.

Both the measured excess and the certified gap are smallest at \(\eta = 0.1\) among these five, and the measured one is far below its ceiling. The cheating run only ever saw its 100 messages, so \(L_S\), the risk on them, is what it was pushing down, and it ends lower there than the honest run. On \(L_{\mathcal D}\) the two are nearly tied here, because a world with only six kinds of message is already well described by 100 of them. In a world with millions of kinds, don’t count on that.
:::

### One problem to chew on

**Problem 1 (the Perceptron, walking downhill).** You have \(m\) labelled messages \((\mathbf x_i, y_i)\) with \(y_i \in \{\pm 1\}\), and you’re promised that some weight vector gets a signed score of at least 1 on every one of them. Among all such vectors, \(\mathbf w^\star\) is the shortest. No message is longer than \(R\). Now grade a filter only by its worst message: \(f(\mathbf w) = \max_{i \in [m]} \left(1 - y_i\langle \mathbf w, \mathbf x_i \rangle\right)\).

- (a) Why is the lowest value of \(f\) among vectors no longer than \(\mathbf w^\star\) exactly 0? And why does \(f(\mathbf w) < 1\) mean that \(\mathbf w\) makes no mistake on these messages?
- (b) Find a subgradient of \(f\) at any \(\mathbf w\).
- (c) Walk downhill on \(f\). What does one step do, how many steps promise a filter with no mistakes, and how does this compare with the Perceptron of lesson 9a?

::: fold Three hints, one at a time
1. For (a): what is \(f(\mathbf w^\star)\)? Then suppose a vector no longer than \(\mathbf w^\star\) had \(f < 0\), and shrink it.
2. For (b): \(f\) is a maximum of affine functions. Which claim is about maxima?
3. For (c): you know a \(B\) and a \(\rho\). How large must \(T\) be to get \(f(\bar{\mathbf w}) < 1\)?
:::

::: fold Check your solution to problem 1
**(a)** \(f(\mathbf w^\star) \le 0\), since every signed score of \(\mathbf w^\star\) is at least 1. If some \(\mathbf w\) with \(\|\mathbf w\| \le \|\mathbf w^\star\|\) had \(f(\mathbf w) < 0\), all its signed scores would exceed 1. Scaling it by \(c = 1/\min_i y_i\langle \mathbf w, \mathbf x_i \rangle < 1\) would keep them all at least 1 with a norm below \(\|\mathbf w^\star\|\), against the choice of \(\mathbf w^\star\). So the minimum over the ball is 0. And \(f(\mathbf w) < 1\) means every \(y_i\langle \mathbf w, \mathbf x_i \rangle > 0\).

**(b)** Pick \(j\) with the smallest signed score. By the claim on maxima, \(-y_j\mathbf x_j\) is a subgradient, and \(f\) is convex and \(R\)-Lipschitz.

**(c)** The step is \(\mathbf w \leftarrow \mathbf w + \eta y_j\mathbf x_j\) on the worst example. With \(B = \|\mathbf w^\star\|\), \(\rho = R\) and \(\eta = B/(\rho\sqrt T)\), the corollary gives \(f(\bar{\mathbf w}) \le R\|\mathbf w^\star\|/\sqrt T < 1\) once \(T > R^2\|\mathbf w^\star\|^2\), so \(\bar{\mathbf w}\) separates \(S\). The Perceptron updates only on a mistake and stops after at most \((R\|\mathbf w^\star\|)^2\) updates. Here the update takes the worst example, even when nothing is wrong any more, and the guarantee is about the average. Starting from \(\mathbf 0\), \(\eta\) only rescales the iterates, so it doesn’t change which examples get picked. \(\blacksquare\)
:::
