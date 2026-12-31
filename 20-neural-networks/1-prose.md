# Neural Networks

## Let it find its own clues

Your invoice filter from lesson 19 ships with its certificate, a proved ceiling on its mistakes on mail it hasn’t seen, and life is good for a while. Then a new kind of junk arrives, and every filter you own waves it through.

You pull a few hundred of the messages and read them. No word gives them away. No sender list catches them. So a colleague plots two numbers that the mail server writes down for every message anyway, before anybody designs anything: **what time it was sent** and **how long it is**. Stretch each one to run from −1 to 1, and a message becomes a point \(u = (u_1, u_2)\) in a square. Here \(u_1\) is the send time (−1 at the start of the day, 1 at its end) and \(u_2\) is the length (−1 for the shortest message, 1 for the longest). We’ll call these two numbers the **raw signals**.

And there’s the new junk, sitting in a slanted triangle with corners at \((-0.6, -0.6)\), \((0.6, -0.2)\) and \((-0.2, 0.6)\). The triangle covers 16% of the square. Inside it, everything is junk. Outside, everything is keep, apart from the 2% of messages that your users label carelessly.

Why does every old filter miss it? To begin with, none of them ever looked at these two numbers. (A tree or a vote of neighbors could learn something from them, but nobody had handed them over.) And the usual cure doesn’t help much: a hand-made feature such as “sent in the morning” cuts the square with an upright or a flat line. A halfspace, the tool of lesson 9a, cuts it with one slanted line. A triangle is what’s inside *three* lines at once.

Look back at every filter you’ve built. Somebody invented each feature it stood on: the four bits of lesson 1, the word counts, the scores of lesson 19. **Could a filter invent its own features**, straight from the raw signals, and learn the junk rule on top of them, all from labelled mail? That’s what a neural network does. Today you’ll build one by hand, train one with a pencil for exactly one step, and get a certificate for it: a ceiling on its mistakes on fresh mail, proved, which holds with 95% confidence.

## Three lines and one message

Smallest case first: one side of the triangle. Call it side 1. It’s the line where \(3u_1 - u_2 + 1.2\) equals 0, and the triangle lies where that number is positive. So here’s a tiny machine. Multiply the two signals by 3 and by −1, add 1.2, and answer +1 if the total is positive and −1 if it isn’t. On the message \((0.3, -0.1)\) the total is \(0.9 + 0.1 + 1.2 = 2.2\). Positive, so it says +1.

You’ve met this machine before: it’s a halfspace. But look at its answer in a new way. “This message is on the inner side of side 1” is a fact about the message that wasn’t in your data a moment ago. It’s a new feature, and nobody had to think up a name for it.

Build two more machines for the other two sides: weights −1 and 3 with a constant 1.2, then weights −1 and −1 with a constant 0.4. Now every message has three new features, and it’s in the triangle exactly when all three are +1. One last machine settles that. It adds the three features, subtracts 2, and takes the sign. All three +1 gives \(3 - 2 = 1\). Even a single −1 gives at most \(1 + 1 - 1 - 2 = -1\). It’s a logical AND.

[[diagram:hidden-features]]

::: pencil
A message arrives in the afternoon, a bit longer than average: \((0.5, 0.5)\). Run it through all four machines by hand. What are its three features, and what’s the verdict?

:::: answer Check your answer
The features are \(+1, +1, -1\), from the totals \(2.2\), \(2.2\) and \(-0.5 - 0.5 + 0.4 = -0.6\). The last machine gets \(1 + 1 - 1 - 2 = -1\): keep. The message is past the long side.
::::
:::

::: fold The same four machines in Python, on six messages
```python
def sign(a):
    return 1 if a > 0 else -1

hidden = [(3, -1, 1.2), (-1, 3, 1.2), (-1, -1, 0.4)]

def network(u1, u2):
    o = [sign(w1 * u1 + w2 * u2 + b) for w1, w2, b in hidden]
    return o, sign(sum(o) - 2)

for u in [(0, 0), (0.3, -0.1), (-0.4, -0.4),
          (0.5, 0.5), (-0.8, 0), (-0.9, -0.9)]:
    print(u, *network(*u))
```

It prints

```
(0, 0) [1, 1, 1] 1
(0.3, -0.1) [1, 1, 1] 1
(-0.4, -0.4) [1, 1, 1] 1
(0.5, 0.5) [1, 1, -1] -1
(-0.8, 0) [-1, 1, 1] -1
(-0.9, -0.9) [-1, -1, 1] -1
```

Each row is a message, its three new features, and the label (+1 junk, −1 keep). The message \((-0.8, 0)\), early and of middling length, fails side 1. The very early, very short \((-0.9, -0.9)\) fails two sides.
:::

Stop and look at what just happened. Four machines, none doing anything smarter than “weigh, add, take the sign”, did what no single halfspace can. Three of them turned two raw signals into three useful features, and the fourth combined them. And the features came out of nothing but weights. **If the weights could be learned from labelled mail, the features would build themselves.** Hold that thought, and go play with the lines.

[[lab]]

## What a layer does

Here’s the whole idea before any symbols. **Each neuron in the first layer draws one line across the square and answers one question: which side of my line is this message on? The next layer never sees the message. It only combines those answers into new ones.** A layer is a row of neurons, and each row turns the numbers below it into more useful numbers.

Now the names, only the ones you need. Each tiny machine is a **neuron**. It multiplies every number it receives by its own **weight**, adds them up, and passes the total through a fixed function, written \(\sigma\) (sigma) and called the **activation function**. You’ve used one already: **sign** answers +1 if the total \(a\) is positive and −1 otherwise, the yes or no of your triangle. The other one you’ll need is soft. The **sigmoid**, \(1/(1 + e^{-a})\), climbs from 0 to 1 and is \(1/2\) at \(a = 0\). At \(a = 0.4\) it says \(0.599\). From here on, a formula with \(\sigma\) in it means the sigmoid, and that softness will save us when we train.

Below the first layer sit the signals, plus a **constant neuron** that always says 1, so that a bias term is just one more weight. The number of layers above the signals is the network’s **depth**: your triangle detector has depth 2.

The wiring is fixed before you see any data, and **learning only picks the weights**. Same wires, different weights, different filter. With −2 on the last constant, your detector says junk inside the triangle. Make it +2, and it says junk when *any* side is satisfied.

::: fold The same thing, written properly: graph, forward pass and class
**Definition (feedforward network).** A **feedforward neural network** is a directed graph \(G = (V, E)\) with no cycles, a **weight function** \(w: E \to \mathbb R\), and an activation function \(\sigma: \mathbb R \to \mathbb R\).

The set \(V\) holds the neurons. The set \(E\) holds the arrows, called **edges**: the edge \((v, v')\) says that the output of \(v\) feeds \(v'\). The weight function gives every edge its own real number, and “no cycles” means that you can never follow arrows around a loop.

**Definition (layers).** In a layered network, \(V\) splits into disjoint, nonempty **layers** \(V_0, V_1, \dots, V_T\), and every edge goes from some layer \(V_{t-1}\) to the next one, \(V_t\).

- \(V_0\) is the **input layer**: one neuron per raw signal, which outputs that signal, plus one **constant neuron**, which always outputs 1. With \(n\) signals, \(V_0\) has \(n + 1\) neurons.
- \(V_1, \dots, V_{T-1}\) are the **hidden layers**, whose outputs are neither the input nor the answer. Each may have a constant neuron of its own.
- \(V_T\) is the **output layer**.

The constants 1.2, 1.2, 0.4 and −2 of your triangle detector are simply the weights on the edges that leave constant neurons. Three numbers describe a network’s shape: its **depth** \(T\), its **size** \(|V|\) (the bars count elements), and its **width** \(\max_t |V_t|\), the number of neurons in the widest layer. The detector has depth 2, size \(3 + 4 + 1 = 8\) and width 4.

A hidden constant neuron has no incoming edges. A neuron with no incoming edges receives the total 0, so by the definition it outputs \(\sigma(0)\): that’s −1 for sign and \(1/2\) for the sigmoid, not 1. For those two activations it makes no difference, since any nonzero constant does the job: you can scale or negate the weights on its outgoing edges. So we write every hidden constant neuron as outputting 1. (A threshold neuron has \(\sigma(0) = 0\), where this trick fails. We never put one in a network here.)

A third activation, the **threshold** \(\mathbb 1[a > 0]\), answers 1 if \(a > 0\) and 0 otherwise. The layers are numbered from the bottom, neuron \(i\) of layer \(t\) is \(v_{t,i}\), and they are computed one after another, from the bottom up, starting with \(o_{0,i}(x) = x_i\) for the signals and \(o_{0,n+1}(x) = 1\) for the constant.

::: formula
\[ \begin{aligned} \part{input}{a_{t+1,j}(x)} &= \part{sum}{\sum_{r \,:\, (v_{t,r},\, v_{t+1,j}) \in E}} \part{weight}{w\big((v_{t,r}, v_{t+1,j})\big)}\, \part{below}{o_{t,r}(x)}, \\ \part{out}{o_{t+1,j}(x)} &= \part{act}{\sigma}\big(a_{t+1,j}(x)\big). \end{aligned} \]

```python
import math

<<act|sigma = lambda a: 1 / (1 + math.exp(-a))>>
<<below|below = [0.5, -0.5, 1.0]>>
<<weight|weights = [1.0, -1.0, 0.0]>>
<<input|a>> = <<sum|sum(<<weight|w>> * <<below|o>> for w, o in zip(weights, below))>>
<<out|o>> = <<act|sigma>>(a)
print(a, round(o, 4))
```

```text
1.0 0.7311
```

- below: The output of neuron \(r\) in the layer underneath, already computed.
  Here: for \(v_{1,1}\), the two signals 0.5 and −0.5, then the constant 1.
- weight: The number on the edge from neuron \(r\) up to our neuron.
  Here: 1, −1 and 0.
- sum: Add over every \(r\) whose edge to our neuron is in the graph. Neurons that aren’t wired to it don’t count, which is why the code only lists the wired ones.
  Here: \(0.5 + 0.5 + 0\).
- input: The weighted sum that arrives at the neuron.
  Here: \(a_{1,1} = 1.0\).
- act: The activation function, applied to that one number.
  Here: the sigmoid.
- out: What the neuron passes on to the layer above.
  Here: \(o_{1,1} = 0.7311\).
- all: **A neuron adds up the outputs wired into it, each times the weight on its wire, and passes the total through the activation.**
  Here: 1.0 goes in, 0.7311 comes out.
:::

Once the graph, the activation and the weights are fixed, the network is a function \(h_{V,E,\sigma,w}\) from the \(n\) raw signals to the outputs of the top layer. The triple \((V, E, \sigma)\) is the **architecture**.

**Definition (the class of an architecture).** \(\mathcal H_{V,E,\sigma}\) is the set of all functions that the architecture computes as the weights vary:

::: formula
\[ \begin{aligned} \part{class}{\mathcal H_{V,E,\sigma}} = \{\, &\part{net}{h_{V,E,\sigma,w}} \;:\; \\ &\part{weights}{w \text{ is a mapping from } E \text{ to } \mathbb R} \,\}. \end{aligned} \]

```python
def sign(a):
    return 1 if a > 0 else -1

def <<net|h(w, u)>>:
    hidden, out = w
    o = [sign(a * u[0] + b * u[1] + c) for a, b, c in hidden]
    return sign(sum(v * x for v, x in zip(out, o + [1])))

sides = [(3, -1, 1.2), (-1, 3, 1.2), (-1, -1, 0.4)]
<<weights|w_and = (sides, (1, 1, 1, -2))>>
<<weights|w_or = (sides, (1, 1, 1, 2))>>
<<class|for u in [(0, 0), (0.5, 0.5), (-0.9, -0.9)]:>>
    print(u, h(w_and, u), h(w_or, u))
print(sum(len(r) for r in sides) + len(w_and[1]))
```

```text
(0, 0) 1 1
(0.5, 0.5) -1 1
(-0.9, -0.9) -1 1
13
```

- net: The function you get once every weight has a value.
  Here: `h`, for the triangle’s architecture.
- weights: One real number per edge. Each choice of numbers is one choice of \(w\).
  Here: two choices that share their first nine weights and differ in one number, the −2 or the +2.
- class: Collect the functions from all choices of \(w\). The colon reads “such that”.
  Here: the program can only try two members, `w_and` and `w_or`.
- all: **Every function you can get from one fixed wiring and one fixed activation by choosing the weights.**
  Here: a member of this class is named by 13 real numbers, the count of edges.
:::
:::

## One more layer, one new shape

Choosing a class is choosing an inductive bias, so lesson 5’s questions come due. How close can this kind of filter get to the truth? How many labels does it need? And can we find good weights? Let’s take them in order.

In the square of raw signals, each hidden sign neuron is a halfspace. An AND on top says +1 exactly on the region inside all of its lines. That region is a **convex polytope**, in the plane a polygon with no dents. So \(k\) line neurons plus a constant give you any convex polytope with \(k\) sides. Junk in two separate blobs, or in a shape with dents? Add a layer: one AND per polytope, and an OR on top. Now you have any **union of polytopes**, and with enough of them you can get close to any shape you can draw.

[[diagram:polytopes]]

::: fold Both gates are a single sign neuron: the lemma, checked on 510 inputs
**Lemma (one sign neuron is an AND gate or an OR gate).** Feed a sign neuron \(k\) values, each +1 or −1, along \(k\) edges, and add one edge from a constant neuron. One choice of weights makes it answer +1 only when all \(k\) values are +1; another makes it answer +1 as soon as one of them is:

::: formula
\[ \begin{aligned} \part{and}{\bigwedge_{i=1}^k x_i} &= \operatorname{sign}\Big( \part{andbar}{1 - k} + \part{sum}{\sum_{i=1}^k x_i} \Big), \\ \part{or}{\bigvee_{i=1}^k x_i} &= \operatorname{sign}\Big( \part{orbar}{k - 1} + \sum_{i=1}^k x_i \Big). \end{aligned} \]

```python
def sign(a):
    return 1 if a > 0 else -1

x = [1, 1, -1]
k = len(x)
<<sum|total = sum(x)>>
<<and|both = sign(<<andbar|1 - k>> + total)>>
<<or|either = sign(<<orbar|k - 1>> + total)>>
print(total, both, either)
```

```text
1 -1 1
```

- sum: The number of +1 inputs minus the number of −1 inputs.
  Here: \(1 + 1 - 1 = 1\).
- andbar: The AND sets the bar so high that only a full house clears it.
  Here: \(1 - 3 = -2\), the −2 of your triangle.
- and: \(\bigwedge\) means “all of them are +1”, with +1 as true.
  Here: \(\operatorname{sign}(-2 + 1) = -1\).
- orbar: The OR sets the bar so low that one +1 is enough.
  Here: \(3 - 1 = 2\).
- or: \(\bigvee\) means “at least one is +1”.
  Here: \(\operatorname{sign}(2 + 1) = 1\).
- all: **One −1 sinks an AND neuron; one +1 lifts an OR neuron.**
  Here: two +1 and one −1 give AND no, OR yes.
:::

*Proof.* If all inputs are +1, the sum is \(k\). If exactly \(j \ge 1\) of them are −1, the sum is \(k - 2j \le k - 2\). For the AND, all +1 gives \(1 - k + k = 1 > 0\), and any −1 gives at most \(1 - k + k - 2 = -1\). For the OR, it’s the mirror image: all −1 gives \(k - 1 - k = -1\), and any +1 gives at least \(k - 1 + (2 - k) = 1\). \(\blacksquare\)

A negation is a single weight of −1. And every input for \(k\) from 1 to 8:

```python
import itertools

def sign(a):
    return 1 if a > 0 else -1

checked = 0
for k in range(1, 9):
    for x in itertools.product([-1, 1], repeat=k):
        conj = 1 if all(v == 1 for v in x) else -1
        disj = 1 if any(v == 1 for v in x) else -1
        assert sign(1 - k + sum(x)) == conj
        assert sign(k - 1 + sum(x)) == disj
        checked += 1
print(checked)
```

It prints `510`.
:::

::: fold The depth 3 network for a six-pointed star, checked on 40,401 messages
Take the triangle and its mirror image through the center of the square (same three lines, signal weights negated). Layer 1 holds the six lines, layer 2 one AND per triangle, and the output is their OR.

```python
def sign(a):
    return 1 if a > 0 else -1

T1 = [(3, -1, 1.2), (-1, 3, 1.2), (-1, -1, 0.4)]
T2 = [(-w1, -w2, b) for w1, w2, b in T1]

def score(w, u):
    return w[0] * u[0] + w[1] * u[1] + w[2]

def inside(T, u):
    return all(score(w, u) > 0 for w in T)

def depth_three(u):
    o1 = [sign(score(w, u)) for w in T1 + T2]
    o2 = [sign(sum(o1[:3]) - 2), sign(sum(o1[3:]) - 2)]
    return sign(sum(o2) + 1)

grid = [(i / 100 - 1, j / 100 - 1)
        for i in range(201) for j in range(201)]
truth = [1 if inside(T1, u) or inside(T2, u) else -1
         for u in grid]
print(sum(depth_three(u) != t for u, t in zip(grid, truth)))
print(round(sum(t == 1 for t in truth) / len(grid), 2))
```

It prints `0` mistakes, then `0.22`: the star covers 22% of the square.
:::

Pictures are nice, but the mail room runs on bits, and here the news is even better. **A sign network with one hidden layer can compute every rule there is on \(n\) yes-or-no inputs.** The trick is almost cheating: give one hidden neuron to each input that should be labelled junk, let it fire on that input and nowhere else, and let the output OR them.

One neuron per junk input can mean close to \(2^n\) neurons. Is that just a lazy trick? Not if one wiring has to serve every rule: then it needs exponentially many neurons, however you wire it. The proof is folded further down, where we count.

And better still: **whatever a program can compute quickly, a network of modest size can compute too**, because a program that stops in time can be unrolled into AND, OR and NOT gates, and each gate is one neuron.

::: fold Every Boolean function in depth 2, and fast programs in small networks
A computer stores every number in \(b\) bits, so whatever it computes from \(n\) numbers is really computed from \(nb\) bits. A **Boolean function** takes \(n\) bits, each written as +1 or −1, and answers +1 or −1. There are \(2^{2^n}\) of them, 256 already for \(n = 3\). Which ones can a sign network compute?

**Claim (one hidden layer is enough for bits).** For each number of inputs \(n\) there is a wiring \((V, E)\) of depth 2 whose sign weights can be set to give any rule you like from \(\{\pm 1\}^n\) to \(\{\pm 1\}\): the class \(\mathcal H_{V,E,\operatorname{sign}}\) holds them all.

The trick in one line: give one hidden neuron to each input that should be labelled +1, and OR them. To recognize the pattern \(u = (1, 1, -1)\), a neuron counts agreements minus disagreements and demands a perfect score. On \(u\) itself the count is 3; anything else scores at most 1.

*Proof.* Take \(|V_0| = n + 1\), \(|V_1| = 2^n + 1\) and \(|V_2| = 1\), with every possible edge between neighboring layers. Fix a function \(f\), and let \(u_1, \dots, u_k\) be the inputs that it labels +1.

First, a fact about \(\pm 1\) vectors. The inner product \(\langle x, u \rangle = \sum_{i=1}^n x_i u_i\) adds \(n\) terms, each +1 where \(x\) and \(u\) agree and −1 where they differ. If \(x = u\), it equals \(n\). If \(x \neq u\), at least one term is −1, so it is at most \((n - 1) - 1 = n - 2\).

::: formula
\[ \begin{aligned} \part{g}{g_i(x)} &= \operatorname{sign}\big(\part{match}{\langle x, u_i \rangle} - \part{bar}{n + 1}\big), \\ \part{f}{f(x)} &= \operatorname{sign}\Big( \part{sum}{\sum_{i=1}^k g_i(x)} + \part{lift}{k - 1} \Big). \end{aligned} \]

```python
def sign(a):
    return 1 if a > 0 else -1

n, x = 3, (1, -1, 1)
us = [(1, 1, -1), (1, -1, 1), (-1, -1, -1)]
<<match|score = [sum(a * b for a, b in zip(x, u)) for u in us]>>
<<g|g = [sign(s <<bar|- n + 1>>) for s in score]>>
<<f|out = sign(<<sum|sum(g)>> <<lift|+ len(us) - 1>>)>>
print(score, g, out)
```

```text
[-1, 3, -1] [-1, 1, -1] 1
```

- match: How well the input agrees with the stored pattern \(u_i\).
  Here: a perfect 3 on the second pattern, −1 on the others.
- bar: Set just below a perfect score.
  Here: \(-3 + 1 = -2\).
- g: The detector for pattern \(i\). It says +1 only on its own pattern.
  Here: only the second one fires.
- sum: Add the \(k\) detectors.
  Here: \(-1 + 1 - 1 = -1\).
- lift: The OR’s constant: one +1 is enough.
  Here: \(3 - 1 = 2\).
- f: The output neuron.
  Here: \(\operatorname{sign}(-1 + 2) = 1\).
- all: **One neuron per junk input recognizes that input exactly, and the output says junk if any of them does.**
  Here: \(x\) is one of the three patterns, so junk.
:::

Why it works for every \(x\): the neuron \(g_i\) receives \(n - n + 1 = 1\) when \(x = u_i\), and at most \(n - 2 - n + 1 = -1\) otherwise, so it outputs +1 exactly on \(u_i\). Its weights are the coordinates of \(u_i\) on the edges from the signals and \(-n + 1\) on the edge from the constant. Give hidden neurons \(1, \dots, k\) these weights. Give the other hidden neurons harmless weights (all zero, so they output \(\operatorname{sign}(0) = -1\), with weight 0 on their edges into the output), and make the last hidden neuron a constant 1, with weight 1 on its edge from the input constant and 0 elsewhere.

At the output, if \(x\) is one of the \(u_i\), exactly one \(g_i\) is +1 and \(k - 1\) are −1, so the total is \(1 - (k - 1) + k - 1 = 1\): output +1. If \(x\) is none of them, all \(k\) are −1 and the total is \(-k + k - 1 = -1\): output −1. If \(k = 0\), the empty sum is 0 and the total is −1, which is right for the function that is always −1. The edge from each \(g_i\) to the output has weight 1, and the edge from the hidden constant has weight \(k - 1\). \(\blacksquare\)

[[diagram:boolean-depth-two]]

Python can build this network for all 256 functions on three bits and check each one on every input:

```python
import itertools

def sign(a):
    return 1 if a > 0 else -1

n = 3
cube = list(itertools.product([-1, 1], repeat=n))

def depth_two(f):
    us = [u for u in cube if f[u] == 1]
    def h(x):
        g = [sign(sum(a * b for a, b in zip(x, u)) - n + 1)
             for u in us]
        return sign(sum(g) + len(us) - 1)
    return h

count = 0
for labels in itertools.product([-1, 1], repeat=len(cube)):
    f = dict(zip(cube, labels))
    h = depth_two(f)
    count += all(h(x) == f[x] for x in cube)
print(count, 2 ** len(cube))
```

It prints `256 256`.

**Programs.** AND, OR and NOT are the gates of a **Boolean circuit**, and a program that finishes within a known number of steps can be unrolled into one, step after step.

**Fact (fast programs fit in small networks).** Take a program, formally a Turing machine, that on \(n\) input bits always answers within \(T(n)\) steps. Some sign network with at most \(c\,T(n)^2 + b\) neurons gives the same answers, where the numbers \(b\) and \(c\) are the same for every \(n\).

We won’t prove it: it’s a standard result about circuits, not about learning. So predictors that run in polynomial time all live in network classes of polynomial size.
:::

## One step backwards

So the weights exist. How do you find them? The sign is no help: nudge a weight a little, and the output doesn’t move at all, or it jumps. For training we switch to the sigmoid and to a loss that slopes gently. The label goes back to 1 for junk and 0 for keep, and an answer pays **half its squared miss**. What we care about in the end is the average of that over all mail.

The plan is SGD from lesson 14a: draw one example, find the slope of its loss for every weight, and take a small step downhill. The one new problem is the slope. So let’s get it by hand, on a network small enough to hold: two signals, two neurons in the middle, one on top.

[[diagram:layered-graph]]

Neuron \(i\) of layer \(t\) is \(v_{t,i}\), counting layers from the signals up. The total it receives is \(a_{t,i}\), and what it says is its output, \(o_{t,i} = \sigma(a_{t,i})\). So in the picture, \(v_{1,1}\) receives 1.0 and says 0.7311. Now take one junk message, \(x = (0.5, -0.5)\) with \(y = 1\), and run it all the way up.

[[diagram:forward]]

The network says 0.8299, and the loss is \(\tfrac12 (0.8299 - 1)^2 \approx 0.01448\). Not bad, but not 1. Which way should you turn the weight 2, on the edge from hidden neuron \(v_{1,1}\) to the output?

Ask three plain questions, each answered by a number from your own network.

1. **How wrong was the answer?** Output minus label: \(o_2 - y = -0.1701\). That’s exactly how fast half the squared miss changes when the output moves (the half is there to make it come out this clean). It’s negative: more output, less miss.
2. **How bendy is the output neuron right here?** How much its output moves when its total moves. For a sigmoid that’s value times one minus value (proved in a fold below): \(0.8299 \cdot 0.1701 = 0.1412\).
3. **What came down the wire?** The weight multiplies \(o_{1,1} = 0.7311\), so that’s how much the total moves for each unit of weight.

Rates along a chain multiply: \((-0.1701) \cdot 0.1412 \cdot 0.7311 = -0.0176\). **So turn the 2 up.** A negative slope says that raising this weight lowers the miss, and it makes sense: you want more output, and the wire carries a positive number. Take a small step against the slope, here half of it (how far to step is your choice), from 2 to 2.0088, and run the message again. The output goes from 0.8299 to 0.8308, and the loss from 0.01448 to 0.01432. The mistake got smaller.

Now give the pieces their names. How much the loss cares about a neuron’s output is that neuron’s **blame**, written \(\delta_{t,i}\): for the output neuron it’s just \(o - y\). And \(W\) is nothing new: the same weights, written as one table for each row of edges, where \(W_{t-1,i,j}\) sits on the wire from neuron \(j\) up to neuron \(i\) of row \(t\). The three questions become one line.

::: formula
\[ \part{slope}{\frac{\partial\, \text{loss}}{\partial W_{t-1,i,j}}} = \part{blame}{\delta_{t,i}}\; \part{bend}{\sigma'(a_{t,i})}\; \part{wire}{o_{t-1,j}}. \]

```python
<<blame|blame = -0.1701>>
o2 = 0.8299
<<bend|bend = o2 * (1 - o2)>>
<<wire|wire = 0.7311>>
<<slope|slope>> = blame * bend * wire
print(round(bend, 4), round(slope, 4))
```

```text
0.1412 -0.0176
```

- blame: The blame of the neuron that the weight feeds. At the top that’s simply \(o - y\).
  Here: −0.1701. Negative, since more output means less loss.
- bend: How bendy that neuron is right now: the sigmoid’s slope, \(\sigma(a)(1 - \sigma(a))\).
  Here: 0.1412.
- wire: The value travelling along the edge.
  Here: \(o_{1,1} = 0.7311\).
- slope: \(W_{t-1,i,j}\) is the weight on the edge from \(v_{t-1,j}\) up to \(v_{t,i}\), and \(\partial\) marks a partial derivative: nudge this one weight and hold all the others still.
  Here: −0.0176.
- all: **A weight’s slope is the blame of the neuron it feeds, times that neuron’s bend, times the value on the wire.**
  Here: the slope is negative, so turning the weight 2 up makes the loss go down.
:::

Now one step further down the same path, to the weights that feed \(v_{1,1}\). That neuron reaches the loss only through the output, over its weight 2. So its blame is the output’s blame, carried down the wire: weight times bend times blame, \(\delta_{1,1} = 2 \cdot 0.1412 \cdot (-0.1701) \approx -0.0480\). Handing blame down from the top like this is called **backpropagation**. (A neuron that feeds several others adds up what comes back from all of them.)

::: pencil
Finish the path yourself. The weight from the signal \(u_1 = 0.5\) into \(v_{1,1}\) is 1, and \(v_{1,1}\)’s bend is \(\sigma'(a_{1,1}) = 0.1966\). What’s the slope of that weight, and which way do you turn it?

:::: answer Check your answer
Blame times bend times wire: \((-0.048) \cdot 0.1966 \cdot 0.5 \approx -0.0047\). Negative, so turn it up from 1. You just backpropagated through a network.
::::
:::

Do that for all nine weights, subtract \(0.5\) times its slope from each, and run the message again. The output climbs from 0.8299 to 0.8332, and the loss drops from 0.01448 to 0.01391. **That’s a neural network learning.** It’s a tiny step, and training takes many thousands of them. Want to see them? Here are three feature neurons learning your triangle from 12,000 labelled messages. Nothing to prove yet, just watch.

[[lab-watch]]

::: broccoli
When your own backpropagation gives odd numbers, test it the dumb way: nudge one weight by a millionth, run the network again, and divide the change in loss by the nudge. It should match the slope. That’s also why nobody trains this way: nudging costs a forward pass per weight, while backpropagation gets all \(|E|\) slopes from one forward and one backward pass, in \(O(|V| + |E|)\) time.
:::

::: fold Backpropagation in full: Jacobians, the chain rule, and the recursion proved
Three tools from calculus, then the recursion.

**Partial derivatives and the Jacobian.** For \(f: \mathbb R^n \to \mathbb R\), the **partial derivative** with respect to coordinate \(i\) at \(\mathbf w\) is the ordinary derivative at 0 of \(g(a) = f(w_1, \dots, w_i + a, \dots, w_n)\). The **gradient** lists all \(n\) of them. For \(f: \mathbb R^n \to \mathbb R^m\), the **Jacobian** \(J_{\mathbf w}(f)\) is the \(m \times n\) table whose entry in row \(i\), column \(j\), is the partial derivative of output \(i\) with respect to input \(j\). With one output, it’s the gradient written as a row.

Two Jacobians we need. A linear map \(f(\mathbf w) = A\mathbf w\) has Jacobian \(A\): output \(i\) is \(\sum_j A_{ij} w_j\), whose derivative in \(w_j\) is \(A_{ij}\). And applying the sigmoid to each coordinate of a vector \(\boldsymbol\theta\) has a diagonal Jacobian, \(\operatorname{diag}(\sigma'(\boldsymbol\theta))\): output \(i\) depends on \(\theta_i\) alone. The sigmoid’s derivative has a neat form.

::: formula
\[ \part{slope}{\sigma'(a)} = \part{middle}{\frac{1}{(1 + e^{a})(1 + e^{-a})}} = \part{value}{\sigma(a)}\part{rest}{\big(1 - \sigma(a)\big)}. \]

```python
import math

a = 1.5846
<<value|s = 1 / (1 + math.exp(-a))>>
<<middle|middle = 1 / ((1 + math.exp(a)) * (1 + math.exp(-a)))>>
<<slope|numeric = (1 / (1 + math.exp(-a - 1e-6)) - s) / 1e-6>>
print(round(numeric, 4), round(middle, 4), round(s * <<rest|(1 - s)>>, 4))
```

```text
0.1412 0.1412 0.1412
```

- slope: The derivative of the sigmoid. The code measures it by nudging \(a\).
  Here: at \(a_2 = 1.5846\).
- middle: Differentiate \((1 + e^{-a})^{-1}\) to get \(e^{-a}/(1 + e^{-a})^2\), which is this.
  Here: 0.1412.
- value: The sigmoid itself.
  Here: 0.8299.
- rest: One minus it, equal to \(e^{-a}/(1 + e^{-a})\), so the product is \(e^{-a}/(1 + e^{-a})^2\) again.
  Here: 0.1701.
- all: **The sigmoid’s slope is its value times one minus its value**, largest (\(1/4\)) at \(a = 0\) and tiny far away.
  Here: 0.1412 three ways.
:::

**The chain rule.** For \(g: \mathbb R^k \to \mathbb R^n\) and \(f: \mathbb R^n \to \mathbb R^m\):

::: formula
\[ \part{whole}{J_{\mathbf w}(f \circ g)} = \part{outer}{J_{g(\mathbf w)}(f)}\; \part{inner}{J_{\mathbf w}(g)}. \]

```python
import math

sigma = lambda a: 1 / (1 + math.exp(-a))
A, w, h = [[1.0, -2.0], [0.5, 3.0]], [0.3, -0.1], 1e-6
g = lambda w: [r[0] * w[0] + r[1] * w[1] for r in A]
F = lambda w: [sigma(t) for t in g(w)]
<<outer|outer = [sigma(t) * (1 - sigma(t)) for t in g(w)]>>
<<inner|inner = A>>
chain = [[round(outer[i] * inner[i][j], 4) for j in (0, 1)]
         for i in (0, 1)]
up = lambda j: [w[0] + h * (j == 0), w[1] + h * (j == 1)]
<<whole|numeric = [[round((F(up(j))[i] - F(w)[i]) / h, 4)
            for j in (0, 1)] for i in (0, 1)]>>
print(chain)
print(numeric)
```

```text
[[0.235, -0.47], [0.1243, 0.7458]]
[[0.235, -0.47], [0.1243, 0.7458]]
```

- inner: The Jacobian of the first map, \(g(\mathbf w) = A\mathbf w\), at \(\mathbf w\).
  Here: \(A\) itself.
- outer: The Jacobian of the second map, taken where it’s actually evaluated, at \(g(\mathbf w)\). For the sigmoid it’s diagonal, so the code keeps only the diagonal.
  Here: two slopes.
- whole: The Jacobian of the two in a row, here measured by nudging each coordinate.
  Here: a 2 by 2 table.
- all: **Rates of change along a pipeline multiply**, as matrices.
  Here: \(J_{\mathbf w}(\sigma \circ g) = \operatorname{diag}(\sigma'(A\mathbf w))\, A\), twice over.
:::

**Matrices for the layers.** Let \(V_t = \{v_{t,1}, \dots, v_{t,k_t}\}\), so \(k_t = |V_t|\). Collect the weights between layers \(t\) and \(t + 1\) in a matrix \(W_t\) with \(k_{t+1}\) rows and \(k_t\) columns, where \(W_{t,i,j}\) is the weight of the edge from \(v_{t,j}\) to \(v_{t+1,i}\). Where there’s no edge, put a **phantom edge** of weight 0. It changes nothing: a partial derivative holds every other weight still, and a weight of 0 adds nothing to any sum. So we may treat every pair of neurons in neighboring layers as wired: a layer’s inputs are \(\mathbf a_t = W_{t-1} \mathbf o_{t-1}\), and its outputs are \(\mathbf o_t = \sigma(\mathbf a_t)\). Constant neurons receive no weights and need no slope; they sit in \(\mathbf o_{t-1}\) with value 1.

**The weights of one layer.** Freeze everything except \(W_{t-1}\), so \(\mathbf o_{t-1}\) is fixed. Let \(\ell_t\) be the loss as a function of the outputs of layer \(t\) (“push these through the rest of the network and score the result”). As a function of \(W_{t-1}\), the loss is \(\ell_t(\sigma(W_{t-1}\mathbf o_{t-1}))\). List the weights row by row as one vector \(\mathbf w_{t-1}\). Then \(W_{t-1}\mathbf o_{t-1} = O_{t-1}\mathbf w_{t-1}\), where row \(i\) of the matrix \(O_{t-1}\) holds \(\mathbf o_{t-1}\) in the columns of the weights into neuron \(i\), and zeros elsewhere. The chain rule, twice, gives

::: formula
\[ \part{all}{J_{\mathbf w_{t-1}}(\text{loss})} = \part{blames}{J_{\mathbf o_t}(\ell_t)}\, \part{bends}{\operatorname{diag}(\sigma'(\mathbf a_t))}\, \part{values}{O_{t-1}}. \]

```python
W0 = [[1.0, -1.0, 0.0], [0.5, 0.5, -0.5]]
o0 = [0.5, -0.5, 1.0]
<<blames|blames = [-0.048049, 0.024025]>>
<<bends|bends = [0.196612, 0.235004]>>
<<values|O = [o0 + [0, 0, 0], [0, 0, 0] + o0]>>
<<all|J = [sum(blames[i] * bends[i] * O[i][c] for i in (0, 1))
     for c in range(6)]>>
w = W0[0] + W0[1]
print([sum(p * q for p, q in zip(row, w)) for row in O])
print([round(x, 4) for x in J])
```

```text
[1.0, -0.5]
[-0.0047, 0.0047, -0.0094, 0.0028, -0.0028, 0.0056]
```

- values: Row \(i\) multiplies only neuron \(i\)’s weights, by the values on their wires.
  Here: two rows of six, and \(O_0 \mathbf w_0\) gives back \(\mathbf a_1 = (1.0, -0.5)\).
- blames: The row of blames \(\boldsymbol\delta_t = J_{\mathbf o_t}(\ell_t)\).
  Here: \(\boldsymbol\delta_1\).
- bends: The sigmoid slopes, on a diagonal. The code keeps only the diagonal.
  Here: at \(\mathbf a_1\).
- all: **Each weight’s entry picks up one blame, one bend and one wire value**, the slope formula you used by hand.
  Here: all six slopes into the hidden layer.
:::

**The blame, from the top down.** At the top, \(\ell_T(\mathbf u) = \tfrac12\|\mathbf u - y\|^2\), whose gradient is \(\mathbf u - y\), so \(\boldsymbol\delta_T = \mathbf o_T - y\). Below the top, what layer \(t\)’s outputs cost is what they produce one layer up: \(\ell_t(\mathbf u) = \ell_{t+1}(\sigma(W_t \mathbf u))\). The chain rule at \(\mathbf u = \mathbf o_t\), where \(W_t \mathbf o_t = \mathbf a_{t+1}\), gives \(\boldsymbol\delta_t = \boldsymbol\delta_{t+1}\operatorname{diag}(\sigma'(\mathbf a_{t+1}))\,W_t\). Written out one entry at a time, it says that a neuron’s blame is the sum, over the neurons it feeds, of weight times blame times bend. \(\blacksquare\)

::: formula
\[ \part{mine}{\delta_{t,i}} = \part{sum}{\sum_{j=1}^{k_{t+1}}} \part{weight}{W_{t,j,i}}\, \part{above}{\delta_{t+1,j}}\, \part{bend}{\sigma'(a_{t+1,j})}. \]

```python
<<weight|W = [[2.0]]>>
<<above|blame_above = [-0.1701]>>
<<bend|bend_above = [0.1412]>>
i = 0
<<mine|blame>> = <<sum|sum(<<weight|W[j][i]>> * <<above|blame_above[j]>> * <<bend|bend_above[j]>>
           for j in range(len(W)))>>
print(round(blame, 3))
```

```text
-0.048
```

- weight: The edge from our neuron up to neuron \(j\) of the layer above.
  Here: 2.
- above: The blame of that upper neuron, already computed, since we work from the top down.
  Here: −0.1701.
- bend: The sigmoid slope of that upper neuron.
  Here: 0.1412.
- sum: Add over all the \(k_{t+1}\) neurons of the layer above. (A neuron that ours doesn’t feed has weight 0 here.)
  Here: just one.
- mine: Our neuron’s blame.
  Here: −0.048.
- all: **A neuron’s blame is the sum, over the neurons it feeds, of weight times blame times bend.**
  Here: one upper neuron, so one product.
:::

Here are both passes and all nine slopes of the small network:

[[diagram:backprop]]

```python
import math

def sigma(a):
    return 1 / (1 + math.exp(-a))

def d_sigma(a):
    return sigma(a) * (1 - sigma(a))

W0 = [[1.0, -1.0, 0.0], [0.5, 0.5, -0.5]]
W1 = [2.0, -1.0, 0.5]
o0, y = [0.5, -0.5, 1.0], 1.0
a1 = [sum(w * o for w, o in zip(row, o0)) for row in W0]
o1 = [sigma(a) for a in a1] + [1.0]
a2 = sum(w * o for w, o in zip(W1, o1))
delta2 = sigma(a2) - y
delta1 = [W1[i] * delta2 * d_sigma(a2) for i in range(2)]
g1 = [delta2 * d_sigma(a2) * o for o in o1]
g0 = [[delta1[i] * d_sigma(a1[i]) * o for o in o0]
      for i in range(2)]
print(round(delta2, 4), [round(d, 4) for d in delta1])
print([round(g, 4) for g in g1])
print([[round(g, 4) for g in row] for row in g0])
```

It prints

```
-0.1701 [-0.048, 0.024]
[-0.0176, -0.0091, -0.024]
[[-0.0047, 0.0047, -0.0094], [0.0028, -0.0028, 0.0056]]
```
:::

What you watched is a loop: draw an example, run backpropagation, step, and again. Lesson 14a’s recipe needs four changes for networks.

- **Start at random, near zero, not at zero.** With all weights at 0, and every neuron of a layer wired to the same neighbors, the hidden neurons compute the same thing, receive the same slope, and stay twins forever. The whole layer acts like one neuron.
- **Let the step size \(\eta_i\) change** from step to step, as in lesson 14b. Without convexity the schedule matters more, and in practice it’s found by trial and error.
- **Keep the best weights**, judged on a validation set (lesson 11), instead of averaging them as in lesson 14a.
- If you like, **penalize large weights**, minimizing \(L_{\mathcal D}(\mathbf w) + \frac{\lambda}{2}\|\mathbf w\|^2\) as in lesson 13a.

The penalty’s gradient is \(\lambda \mathbf w\), so one step from the weights \(\mathbf w^{(i)}\), where \(\mathbf v_i\) is the gradient on the example drawn, is this.

::: formula
\[ \part{next}{\mathbf w^{(i+1)}} = \part{now}{\mathbf w^{(i)}} - \part{step}{\eta_i} \big( \part{grad}{\mathbf v_i} + \part{shrink}{\lambda \mathbf w^{(i)}} \big). \]

```python
<<now|w = [2.0, -1.0, 0.5]>>
<<grad|v = [-0.0176, -0.0091, -0.024]>>
<<step|eta>>, lam = 0.5, 0.01
<<next|w_next>> = [wi - eta * (vi + <<shrink|lam * wi>>) for wi, vi in zip(w, v)]
print([round(x, 4) for x in w_next])
```

```text
[1.9988, -0.9905, 0.5095]
```

- now: The weights before the step.
  Here: the three weights into the output.
- grad: The slopes that backpropagation just computed.
  Here: the ones for those three weights.
- shrink: The extra pull toward zero, from the penalty.
  Here: \(0.01 \cdot 2 = 0.02\) on the first weight.
- step: How far to go.
  Here: 0.5.
- next: The weights after the step.
  Here: three slightly different numbers.
- all: **Step against the example’s gradient, and also shrink every weight a little toward zero.**
  Here: the first weight went *down* although its slope says up, because the shrinking (0.01) beat the push (0.0088).
:::

::: fold The zero-start trap, run on three hidden neurons
Junk here means “inside the long side of the triangle”.

```python
import math, random

def sigma(a):
    return 1 / (1 + math.exp(-a))

def sgd(W0, W1, steps, rng, eta=0.5):
    for _ in range(steps):
        u = [rng.uniform(-1, 1), rng.uniform(-1, 1)]
        y = float(-u[0] - u[1] + 0.4 > 0)
        o0 = u + [1.0]
        a1 = [sum(w * o for w, o in zip(r, o0)) for r in W0]
        o1 = [sigma(a) for a in a1] + [1.0]
        o2 = sigma(sum(w * o for w, o in zip(W1, o1)))
        d2 = (o2 - y) * o2 * (1 - o2)
        for i in range(len(W0)):
            d1 = W1[i] * d2 * o1[i] * (1 - o1[i])
            W0[i] = [w - eta * d1 * o for w, o in zip(W0[i], o0)]
        W1[:] = [w - eta * d2 * o for w, o in zip(W1, o1)]
    return W0

rng = random.Random(0)
zero = sgd([[0.0] * 3 for _ in range(3)], [0.0] * 4, 2000, rng)
print([[round(w, 3) for w in r] for r in zero])
```

It prints `[[-2.46, -2.323, 0.377], [-2.46, -2.323, 0.377], [-2.46, -2.323, 0.377]]`: after 2,000 steps, three copies of one neuron. Here `d2` is the blame times the bend at the output, and `d1` the same for hidden neuron `i`.
:::

For the record, here is what SGD walks down, in symbols, with \(\mathbf w\) for all the weights listed as one long vector.

::: formula
\[ \begin{aligned} \part{loss}{\Delta(h_{\mathbf w}(x), y)} &= \part{half}{\tfrac12} \part{miss}{\|h_{\mathbf w}(x) - y\|^2}, \\ \part{risk}{L_{\mathcal D}(\mathbf w)} &= \part{mean}{\mathop{\mathbb E}_{(x,y) \sim \mathcal D}} \big[ \Delta(h_{\mathbf w}(x), y) \big]. \end{aligned} \]

```python
<<mean|mail = [(0.83, 1), (0.10, 0), (0.50, 1)]>>
losses = [<<half|0.5 *>> <<miss|(out - y) ** 2>> for out, y in mail]
<<risk|risk>> = <<mean|sum(losses) / len(mail)>>
print(<<loss|[round(d, 4) for d in losses]>>, round(risk, 4))
```

```text
[0.0145, 0.005, 0.125] 0.0481
```

- miss: The squared distance between what the network said and the label. For one output, it’s the difference squared.
  Here: 0.83 for a junk message misses by 0.17.
- half: A convenience: it cancels the 2 that the derivative brings down.
  Here: half of each squared miss.
- loss: The **squared loss** of one example, written with the capital delta.
  Here: three examples, three losses.
- mean: \((x, y) \sim \mathcal D\) reads “the example is drawn from \(\mathcal D\)”, and \(\mathbb E\) is the average over those draws.
  Here: three equally likely messages stand in for \(\mathcal D\).
- risk: The risk of the weights.
  Here: 0.0481.
- all: **The risk of a weight vector is the network’s average squared miss on a random message.**
  Here: most of it comes from the one shrug of 0.5.
:::

## Nobody promises the best weights

Time to let the two halves of this lesson meet.

::: talk
**Expressiveness:** Give me enough neurons and I’ll draw you anything. Triangles, stars, every function of bits.

**Training:** Draw it, sure. Can you find it?

**Expressiveness:** The weights exist. I can prove it.

**Training:** “Exist” is a lovely word. I have 12,000 labels and one afternoon.

**Expressiveness:** Then try every weight setting.

**Training:** Thirteen weights at 8 bits each? That’s \(2^{104}\) settings. You first.

**Expressiveness:** So what do you do?

**Training:** Start somewhere random, walk downhill, and see where I end up. No promises.
:::

Training is right to promise nothing. Take a sign network with one hidden layer of three or more feature neurons, every raw signal wired to each of them, and one output. **As the number of raw signals grows, finding the weights with the fewest training mistakes is NP-hard.** It’s the signals that grow; three neurons are already enough. So nobody knows a fast method that always finds those weights, and nobody expects one.

Couldn’t you dodge it? Asking only for *nearly* the fewest mistakes doesn’t rescue you: for some small networks even that is computationally out of reach. A bigger network? If the truth itself takes very many halfspaces, about a power of the number of signals \(n\), such as \(\sqrt n\), then under a widely believed assumption from cryptography no efficient learner of any kind can learn every such truth. For a truth made of just three halfspaces, that result says nothing either way.

::: fold The exact statement
**Fact (training three neurons is NP-hard).** Keep one hidden layer with \(k \ge 3\) feature neurons and a constant, every input wired to each feature neuron, and one output. Let the number of raw signals \(n\) be whatever the problem brings. Then a method that runs in polynomial time and always returns the sign network with the fewest training mistakes would solve every problem in NP in polynomial time.

For a fixed number of signals, such as your two, there is a slow but polynomial search. The [third problem](#problems) walks you through the proof.
:::

SGD, then, is a heuristic. Lesson 14a’s guarantee needs a convex loss, and a network’s loss is far from convex: SGD can stop in a **local minimum** (lesson 12a), weights where every small step raises the loss although weights far away do better. In practice it often finds good weights anyway, and you can run it several times from different random starts. Sometimes it gets stuck, and in the challenge below you can meet that in person. “Often” is not something to sign.

## What a trained network is worth

Here’s the escape. You don’t need to know that SGD found the best weights. You only need a certificate for the weights it did find. In words, a certificate is a ceiling on the share of fresh mail the filter will get wrong, proved from your labels, which holds with 95% confidence. Its shape is simple: **mistakes on fresh mail are at most the mistakes on your labels, plus a safety margin.**

Why a margin at all? A filter that can be set in very many ways can fit your labels by luck. So count the settings. Your triangle detector has 13 weights. Keep each one in 8 bits, so it takes one of 256 values, and there are \(256^{13} = 2^{104}\) detectors you could possibly end up with. A huge number, but a finite one, and that’s enough (lesson 4’s discretization trick). In general, \(b\) bits and \(|E|\) weights give at most \(2^{b|E|}\) networks, whatever the activation. **You pay for weights, not for neurons**, and you pay gently: only for the logarithm of that count.

Where the formula comes from, in short: your labelled messages are drawn independently from the same mail the filter will meet. So for one fixed network, the chance that its share of mistakes on your labels strays far from its share on all mail shrinks exponentially as labels are added. Add up that chance over all \(2^{b|E|}\) networks, and with enough margin the total still stays below \(\delta = 0.05\). So unless the draw is that unlucky, every one of them, \(h\), satisfies this.

::: formula
\[ \part{truth}{L_{\mathcal D}(h)} \;\le\; \part{train}{L_S(h)} + \sqrt{\frac{\part{count}{b\,|E| \ln 2} + \part{conf}{\ln(2/\delta)}}{\part{labels}{2m}}}. \]

```python
from math import log, sqrt

b, E, m, delta, train = 8, 13, 2000, 0.05, 0.03
<<count|count = b * E * log(2)>>
<<conf|conf = log(2 / delta)>>
margin = sqrt((count + conf) / <<labels|(2 * m)>>)
<<truth|ceiling>> = <<train|train>> + margin
print(round(count, 2), round(conf, 2),
      round(margin, 4), round(ceiling, 4))
```

```text
72.09 3.69 0.1376 0.1676
```

- count: The logarithm of the number of networks: what you pay for having so many to choose from.
  Here: \(8 \cdot 13 \ln 2 = 72.09\), the triangle’s shape at 8 bits.
- conf: What you pay for the confidence.
  Here: \(\ln 40 = 3.69\).
- labels: More labels shrink the margin, like \(1/\sqrt m\).
  Here: 2,000 labels give a margin of 0.1376.
- train: The fraction of your \(m\) labelled messages that \(h\) gets wrong, counted as mistakes, after rounding.
  Here: say it’s 0.03.
- truth: The chance that \(h\) mislabels the next message.
  Here: at most 0.1676.
- all: **A network’s true risk is at most its training error plus a margin that grows with its edges and shrinks with your labels.**
  Here: \(0.03 + 0.1376\), too loose for a manager who wants 0.10.
:::

The right-hand side is the network’s certificate. It holds for every network in the class at once, so it doesn’t care how you found the weights: clever algorithm, dumb heuristic, or the best of five runs.

::: romanesco
The certificate counts mistakes (junk or keep), not the squared loss you trained on. And it holds for one graph and one \(b\), chosen before the labels arrive.
:::

::: cauliflower
The folds below can wait for another day. They count in other ways, and only the concept check comes back to them.
:::

::: fold The same count as a VC dimension: at most b|E|
The VC dimension is the size of the largest set of messages a class can label in every possible way. A class of \(N\) hypotheses can do that for at most \(\log_2 N\) messages, because \(m\) messages need \(2^m\) different hypotheses. So with \(b\)-bit weights the VC dimension is at most \(b|E|\): at most 104 for your triangle. The labels that are enough grow with the number of weights.
:::

::: fold Without rounding: sign networks have VC dimension about |E| log |E|
The VC dimension is the size of the largest set of messages a class can label in every possible way. A halfspace described by \(d\) numbers has VC dimension \(d\), and a sign network is described by \(|E|\) weights, so the natural bet is about \(|E|\). It’s at most a constant times \(|E| \log |E|\), and the whole argument fits in your head.

[[diagram:growth-layers]]

1. **One neuron** with \(d\) incoming edges is a halfspace in \(d\) numbers. Sauer’s lemma says that on \(m\) messages it makes at most \((em)^d\) different labellings (\(e \approx 2.718\) is Euler’s number).
2. **Neurons side by side, and layers one after another, multiply their counts** at worst.
3. Multiplying powers of \(em\) adds the exponents, and every edge enters exactly one neuron. So the whole network makes at most \((em)^{|E|}\) labellings.
4. **Shattering \(m\) messages needs \(2^m\) labellings.** An exponential beats a polynomial in the end, so \(m\) can’t be much bigger than \(|E|\).

**Theorem (VC dimension of sign networks).** Take a layered wiring of sign neurons with one output neuron and at least one edge, and put \(\alpha = |E|/\ln 2\). No set of more than \(4\alpha \ln(2\alpha) + 2\alpha + 2\) messages can be labelled in every possible way. So the VC dimension of \(\mathcal H_{V,E,\operatorname{sign}}\) is \(O(|E| \log |E|)\).

(\(\ln\) is the natural logarithm, and \(O(\cdot)\) means “at most a constant times”.) The tool is the **growth function** of lesson 6b. For a set \(C\) of \(m\) points, \(\mathcal H_C\) is the set of distinct ways the hypotheses of \(\mathcal H\) label them.

::: formula
\[ \part{tau}{\tau_{\mathcal H}(m)} = \part{max}{\max_{C \subset \mathcal X \,:\, |C| = m}} \part{count}{|\mathcal H_C|}. \]

```python
from itertools import combinations

H = [lambda x, t=t: int(x > t) for t in range(-1, 10)]
m = 5
<<tau|tau>> = <<max|max(<<count|len({tuple(h(x) for x in C) for h in H})>>
          for C in combinations(range(10), m))>>
print(tau)
```

```text
6
```

- count: How many different rows of labels the class writes on the set \(C\).
  Here: thresholds on a line write 6 rows on 5 points.
- max: Try every set of \(m\) points and keep the largest count.
  Here: all sets of 5 points out of 10.
- tau: The growth function at \(m\).
  Here: \(\tau(5) = 6 = m + 1\).
- all: **The most labellings the class can produce on any \(m\) points.** It shatters some set of \(m\) points exactly when this equals \(2^m\).
  Here: 6 is far from \(2^5 = 32\).
:::

The layers of a network output vectors of \(\pm 1\), not single labels, so we let hypotheses take values in any finite set \(\mathcal Y\), with the same definition. Two conventions keep the counting honest: a set with fewer than \(m\) points gets at most \(\tau_{\mathcal H}(m)\) labellings, because adding points never reduces their number; and if the whole domain has fewer than \(m\) points, \(\tau_{\mathcal H}(m)\) means the count on the whole domain.

**Lemma (growth of a product).** For \(i = 1, 2\), let \(\mathcal F_i\) be a class of functions from \(\mathcal X\) to a finite set \(\mathcal Y_i\), and let \(\mathcal H = \mathcal F_1 \times \mathcal F_2\) be all functions \(h(x) = (f_1(x), f_2(x))\) with \(f_1 \in \mathcal F_1\) and \(f_2 \in \mathcal F_2\). Then \(\tau_{\mathcal H}(m) \le \tau_{\mathcal F_1}(m)\, \tau_{\mathcal F_2}(m)\).

*Proof.* Fix any \(C\) with \(|C| = m\). The labelling that \((f_1, f_2)\) produces on \(C\) is fully decided by the pair (labelling of \(f_1\) on \(C\), labelling of \(f_2\) on \(C\)). There are at most \(|\mathcal F_{1,C}|\) choices for the first and \(|\mathcal F_{2,C}|\) for the second, so \(|\mathcal H_C| \le |\mathcal F_{1,C}|\,|\mathcal F_{2,C}| \le \tau_{\mathcal F_1}(m)\,\tau_{\mathcal F_2}(m)\). This holds for every \(C\), so it holds for the maximum. \(\blacksquare\)

**Lemma (growth of a composition).** Let \(\mathcal F_1\) be a class of functions from \(\mathcal X\) to a finite set \(\mathcal Z\), \(\mathcal F_2\) a class from \(\mathcal Z\) to a finite set \(\mathcal Y\), and \(\mathcal H = \mathcal F_2 \circ \mathcal F_1\) all \(h(x) = f_2(f_1(x))\). Then \(\tau_{\mathcal H}(m) \le \tau_{\mathcal F_2}(m)\, \tau_{\mathcal F_1}(m)\).

*Proof.* Fix \(C = \{c_1, \dots, c_m\}\). Sort the functions \(f_2 \circ f_1\) into groups by the list \((f_1(c_1), \dots, f_1(c_m))\). There are at most \(\tau_{\mathcal F_1}(m)\) groups. Inside one group that list is fixed; let \(C'\) be the set of distinct points in it, a subset of \(\mathcal Z\) with at most \(m\) points. The labelling of \(f_2 \circ f_1\) on \(C\) is read off from the labelling of \(f_2\) on \(C'\), so one group gives at most \(|\mathcal F_{2,C'}| \le \tau_{\mathcal F_2}(m)\) labellings. Add over the groups. \(\blacksquare\)

Both are ceilings. On five points, with thresholds (six labellings each) and the four functions from \(\{0, 1\}\) to \(\{0, 1\}\) as a second stage:

```python
from itertools import product

C = range(5)
F1 = [lambda x, t=t: int(x > t) for t in range(-1, 5)]
F2 = [lambda z, a=a, b=b: (a, b)[z]
      for a, b in product([0, 1], repeat=2)]
pairs = {tuple((f(x), g(x)) for x in C) for f in F1 for g in F1}
comps = {tuple(g(f(x)) for x in C) for f in F1 for g in F2}
print(len(F1), len(pairs), len(F1) ** 2)
print(len(comps), len(F2) * len(F1))
```

It prints `6 36 36` and `10 24`. The product reaches its bound; the composition stays well under it.

*Proof of the theorem.* Write \(\mathcal H\) for the class.

**Step 1, cut the network into layers.** For each \(t \in \{1, \dots, T\}\), let \(\mathcal H^{(t)}\) be all maps from the outputs of layer \(t - 1\) to the outputs of layer \(t\) that the weights between them can give. The weights of different layers are chosen independently, so \(\mathcal H = \mathcal H^{(T)} \circ \cdots \circ \mathcal H^{(1)}\), and the composition lemma, used \(T - 1\) times, gives \(\tau_{\mathcal H}(m) \le \prod_{t=1}^T \tau_{\mathcal H^{(t)}}(m)\).

**Step 2, cut each layer into neurons.** The neurons of one layer work side by side, each with its own weights: \(\mathcal H^{(t)} = \mathcal H^{(t,1)} \times \cdots \times \mathcal H^{(t,|V_t|)}\), where \(\mathcal H^{(t,i)}\) holds the functions that neuron \(i\) can compute from the layer below. The product lemma gives \(\tau_{\mathcal H^{(t)}}(m) \le \prod_i \tau_{\mathcal H^{(t,i)}}(m)\).

**Step 3, one neuron.** Let \(d_{t,i}\) be the number of edges into \(v_{t,i}\), its **in-degree**. The neuron computes \(\operatorname{sign}(\langle w, z \rangle)\), where \(z\) lists the outputs wired into it: a homogeneous halfspace (no separate bias term) in \(\mathbb R^{d_{t,i}}\), whose VC dimension is \(d_{t,i}\) (lesson 9a). Three cases:

- \(1 \le d_{t,i} \le m\): Sauer’s lemma gives \(\tau \le (em/d_{t,i})^{d_{t,i}} \le (em)^{d_{t,i}}\).
- \(m < d_{t,i}\): the trivial bound gives \(\tau \le 2^m < e^m \le (em)^m \le (em)^{d_{t,i}}\), since \(em \ge e\).
- \(d_{t,i} = 0\), a constant neuron: one function, so \(\tau = 1 = (em)^0\).

In every case \(\tau_{\mathcal H^{(t,i)}}(m) \le (em)^{d_{t,i}}\).

**Step 4, multiply.** Every edge enters exactly one neuron, so the in-degrees add up to \(|E|\).

::: formula
\[ \part{tau}{\tau_{\mathcal H}(m)} \le \part{prod}{\prod_{t,i}} \part{one}{(em)^{d_{t,i}}} = (em)^{\part{add}{\sum_{t,i} d_{t,i}}} = \part{total}{(em)^{|E|}}. \]

```python
from math import e, prod

m, in_degrees = 20, [3, 3, 3, 0, 4]
<<one|per_neuron = [(e * m) ** d for d in in_degrees]>>
<<prod|product = prod(per_neuron)>>
<<total|total = (e * m) ** <<add|sum(in_degrees)>>>>
<<tau|print(sum(in_degrees), f"{product:.2e} {total:.2e}")>>
```

```text
13 3.62e+22 3.62e+22
```

- one: The ceiling for one neuron, from Step 3.
  Here: the triangle’s network has in-degrees 3, 3, 3, then 0 for the constant and 4 for the output.
- prod: Multiply over every neuron of every layer, from Steps 1 and 2.
  Here: five factors, one of them equal to 1.
- add: Powers of the same base multiply by adding exponents.
  Here: \(3 + 3 + 3 + 0 + 4 = 13\).
- total: One power of \(em\), with the number of edges on top.
  Here: \((em)^{13}\).
- tau: The growth function of the whole network is at most that.
  Here: at most \(3.6 \times 10^{22}\) at \(m = 20\).
- all: **A network with \(|E|\) edges labels \(m\) points in at most \((em)^{|E|}\) ways, a polynomial in \(m\) whose degree is the number of weights.**
  Here: still far above \(2^{20} \approx 10^6\), so at 20 points the ceiling rules out nothing. It bites further out.
:::

**Step 5, where the ceiling drops below \(2^m\).** Suppose that \(\mathcal H\) shatters a set of \(m\) points.

::: formula
\[ \part{need}{2^m} \le \part{have}{(em)^{|E|}} \quad\Longrightarrow\quad \part{m}{m} \le \part{edges}{|E|}\, \part{log}{\log_2(em)}. \]

```python
from math import e, log2

E = 13
for m in (106, 107):
    print(m, <<m|m>> <= <<edges|E>> * <<log|log2(e * m)>>,
          <<need|2 ** m>> <= <<have|(e * m) ** E>>)
```

```text
106 True True
107 False False
```

- need: Shattering means every one of the \(2^m\) labellings shows up, so \(\tau_{\mathcal H}(m) = 2^m\).
  Here: a number with 32 or 33 digits.
- have: But Step 4 caps the number of labellings.
  Here: \((em)^{13}\).
- m: Take \(\log_2\) of both sides. It’s increasing, so the inequality keeps its direction.
  Here: the number of messages.
- edges: \(\log_2(a^b) = b \log_2 a\), so the exponent comes down in front.
  Here: 13.
- log: What’s left grows very slowly with \(m\).
  Here: about 8 at \(m = 106\).
- all: **A set that the network shatters has at most about \(|E|\) times a logarithm many points.**
  Here: 106 passes the test and 107 doesn’t, and larger \(m\) fail too, so this network shatters no set of 107 messages or more.
:::

**Step 6, untie \(m\).** It still sits on both sides. Since \(\log_2(em) = (1 + \ln m)/\ln 2\), a shattered \(m\) satisfies \(m \le \alpha \ln m + \alpha\), with \(\alpha = |E|/\ln 2 \ge 1\). Lesson 6b’s **log lemma** says: if \(\alpha \ge 1\) and \(\beta \ge 0\), then \(m \ge 4\alpha \ln(2\alpha) + 2\beta\) implies \(m \ge \alpha \ln m + \beta\). Take \(\beta = \alpha + 1\). Then any \(m\) at least as large as the bound below has \(m \ge \alpha \ln m + \alpha + 1 > \alpha \ln m + \alpha\), so it can’t be shattered.

::: formula
\[ \begin{aligned} \part{vc}{\mathrm{VCdim}(\mathcal H_{V,E,\operatorname{sign}})} &< 4\part{alpha}{\alpha} \part{log}{\ln(2\alpha)} + \part{rest}{2\alpha + 2}, \\ \alpha &= |E|/\ln 2. \end{aligned} \]

```python
from math import log

E = 13
<<alpha|a = E / log(2)>>
<<vc|bound>> = 4 * a * <<log|log(2 * a)>> + <<rest|2 * a + 2>>
print(round(a, 2), round(bound))
```

```text
18.76 311
```

- alpha: The number of edges, rescaled by the change of logarithm.
  Here: \(13/\ln 2 = 18.76\).
- log: The logarithm that makes this \(|E| \log |E|\) instead of \(|E|\).
  Here: \(\ln 37.5 = 3.62\).
- rest: Lower-order terms.
  Here: about 39.5.
- vc: The ceiling on the VC dimension, which is \(O(|E| \log |E|)\).
  Here: 311, a ceiling that’s easy to quote. Step 5, solved exactly, already gave 106.
- all: **The VC dimension of a sign network grows barely faster than its number of weights.**
  Here: 13 weights, VC dimension at most 106.
:::

\(\blacksquare\)

How the ceilings compare as the network grows:

```python
from math import e, log, log2

def cap(N):
    m = 1
    while m <= N * log2(e * m):
        m += 1
    return m - 1

for N in (9, 13, 100, 1000):
    a = N / log(2)
    lemma = 4 * a * log(2 * a) + 2 * a + 2
    print(N, cap(N), round(N * log2(N)), round(lemma))
```

It prints `9 67 29 197`, `13 106 48 311`, `100 1162 664 3560` and `1000 15348 9966 48866`: the edges, the exact solution of Step 5, \(|E| \log_2 |E|\), and the closed form.
:::

::: fold Why a wiring that can do everything must be huge
A wiring that computes every rule on \(n\) bits labels all \(2^n\) inputs in every possible way. Put \(m = 2^n\) into the count of the fold above, and out comes a floor on the number of weights. At 20 bits it’s 48,902 weights and 222 neurons.

**Theorem (a do-everything wiring is huge).** Suppose a wiring \((V, E)\) is so rich that its sign weights give every rule from \(\{\pm 1\}^n\) to \(\{\pm 1\}\). Then even the smallest such wiring grows exponentially with \(n\): every one of them has

::: formula
\[ \part{edges}{|E|} \ge \frac{\part{points}{2^n}}{\part{price}{n + \log_2 e}} \qquad\text{and}\qquad \part{nodes}{|V|} \ge \part{root}{\sqrt{\frac{2^n}{n + \log_2 e}}}. \]

```python
from math import ceil, e, log2, sqrt

n = 20
<<points|m = 2 ** n>>
<<price|price = log2(e * m)>>
<<edges|edges = ceil(m / price)>>
<<nodes|nodes>> = <<root|ceil(sqrt(edges))>>
print(edges, nodes)
```

```text
48902 222
```

- points: A network that computes every function labels all inputs in every possible way: it shatters all of them.
  Here: \(2^{20}\), about a million points.
- price: The counting says that a shattered \(m\) has \(m \le |E| \log_2(em)\). With \(m = 2^n\), the logarithm is \(n + \log_2 e\).
  Here: about 21.4.
- edges: Divide, and you have the fewest edges that could possibly work.
  Here: 48,902.
- root: An edge is an ordered pair of neurons, so \(|E| \le |V|^2\).
  Here: so \(|V| \ge \sqrt{48{,}902}\).
- nodes: So the neurons number at least that square root.
  Here: 222.
- all: **A sign network that computes every function of \(n\) bits needs about \(2^n/n\) weights or more.**
  Here: at 20 bits, at least 48,902 of them.
:::

Every ten extra bits multiply the edge bound by more than 500.

```python
from math import ceil, e, log2, sqrt

for n in (10, 20, 30, 40):
    m = 2 ** n
    edges = ceil(m / log2(e * m))
    print(n, edges, ceil(sqrt(edges)), m + n + 3)
```

It prints `10 90 10 1037`, `20 48902 222 1048599`, `30 34149167 5844 1073741857` and `40 26530891070 162884 1099511627819`: \(n\), the fewest edges, the fewest neurons, and the size of the depth 2 construction, \((n + 1) + (2^n + 1) + 1\).

So there’s no free universal network. A wiring that can do everything is enormous, while the quickly computable functions get small ones. “One hidden layer can compute anything” is true, and says nothing about the price.
:::

::: fold Real-valued weights: a different story
The count above used the fact that each neuron says one of two things. A sigmoid says any number between 0 and 1, and the answer really changes: there are sigmoid networks whose VC dimension grows like \(|E|^2\). An upper bound of order \(|V|^2 |E|^2\) is also known, with a proof beyond this course. A real number can hide a lot.
:::

::: questions
**Isn’t picking the best of several runs cheating?**

Not here. The guarantee covers every network in the class simultaneously, including whichever one you picked.

**Does the price grow with the number of neurons?**

It grows with the number of edges. Two networks with the same neurons can have very different numbers of weights, and so very different margins.

**Why not use the measured error on a test set instead?**

You can, if the test messages are new and you use them once (lesson 11). The certificate needs no extra labels, and it holds however many runs you tried.
:::

## Fix the bug

Back to the new wave. Your manager wants at most 10% mistakes on fresh mail, with a certificate. Junk is 16% of the mail and about 2% of labels are careless, so a filter that keeps everything is wrong on about 17.4% of it.

You choose \(k\), the number of feature neurons, in a depth 2 sigmoid network with \(|E| = 4k + 1\) weights. The lab trains it, rounds the weights to 8 bits and computes the certificate. More neurons carve more shapes, and each one costs margin.

[[lab-act2]]

## Caught

::: recap
- Each first-layer neuron draws one line; the next layer combines the answers. The lines are learned: features nobody designed.
- Depth 2 gives convex polytopes, and every Boolean function at exponential size. Efficient programs fit in small networks.
- With \(b\)-bit weights there are at most \(2^{b|E|}\) networks: you pay for weights.
- Finding the best weights of a sign network is NP-hard as the number of signals grows. SGD with **backpropagation** is a heuristic that often works, and sometimes gets stuck.
- The certificate tells you what the result is worth, however you found it.
:::

## Then it changes by morning

Your new filter catches the triangle, with a certificate to show for it. Then the junk changes. And changes again the next morning. The spammers have noticed: they now send one message at a time, watch what your filter decides, and adjust after every single decision.

No fixed distribution describes mail like that, and your certificate, like most guarantees in this course, began with “draw the examples i.i.d. from \(\mathcal D\)”. Can any learner keep up when an adversary chooses the examples? That’s next.

## Still hungry?

Everything below is extra, in any order.

::: fold What each size costs, in margin
With 12,000 labels, 8 bits and \(\delta = 0.05\), here is the margin for \(k\) feature neurons, and the training error that still certifies 0.10.

```python
from math import log, sqrt

m, b, delta = 12_000, 8, 0.05
for k in (1, 2, 3, 4, 5, 8):
    E = 4 * k + 1
    gap = sqrt((b * E * log(2) + log(2 / delta)) / (2 * m))
    print(k, E, round(gap, 4), round(0.10 - gap, 4))
```

It prints

```
1 5 0.0362 0.0638
2 9 0.0473 0.0527
3 13 0.0562 0.0438
4 17 0.0639 0.0361
5 21 0.0708 0.0292
8 33 0.0882 0.0118
```

One or two neurons have a small margin, but can’t fit the triangle, so their training error stays large. With five or more, the room left for training error gets close to the 2% of careless labels, or below it. Three and four sit in between.
:::

::: fold The three algorithms as pseudocode, and what they cost
The network has layers \(V_0, \dots, V_T\) with \(k_t\) neurons each, and weight matrices \(W_0, \dots, W_{T-1}\). (Constant neurons keep the output 1.)

```
Forward(x, W):
  o_0 ← x
  for t = 1..T:
    for i = 1..k_t:
      a_{t,i} ← Σ_j W_{t-1,i,j} · o_{t-1,j}
      o_{t,i} ← σ(a_{t,i})
  return all a_t, o_t

Backpropagation(x, y, W):
  run Forward(x, W)
  δ_T ← o_T − y
  for t = T−1 down to 1:
    for i = 1..k_t:
      δ_{t,i} ← Σ_j W_{t,j,i} · δ_{t+1,j} · σ'(a_{t+1,j})
  for each edge (v_{t-1,j}, v_{t,i}) in E:
    partial derivative ← δ_{t,i} · σ'(a_{t,i}) · o_{t-1,j}
  return the vector of partial derivatives

SGDForNetworks(S, (V, E), σ, τ, η_1..η_τ, λ):
  w^(1) ← random, close to 0
  for i = 1..τ:
    draw (x, y) from S
    v_i ← Backpropagation(x, y, w^(i))
    w^(i+1) ← w^(i) − η_i (v_i + λ w^(i))
  return the w^(i) that does best on a validation set
```

The forward pass touches each edge once and applies \(\sigma\) once per neuron: \(O(|V| + |E|)\) time. The backward pass touches each edge once for the blames and once for the partial derivatives: also \(O(|V| + |E|)\). (With phantom edges and full matrices, read \(|E|\) as \(\sum_t k_t k_{t+1}\).) Space is \(O(|V|)\) for the stored \(\mathbf a_t\), \(\mathbf o_t\) and \(\boldsymbol\delta_t\), plus \(O(|E|)\) for weights and gradient. SGD for \(\tau\) steps costs \(O(\tau(|V| + |E|))\) time and \(O(|V| + |E|)\) space, plus scoring the iterates on the validation set. Nothing here is slow. What isn’t guaranteed is the result.
:::

::: fold Build it yourself: any number of layers, in plain Python
A network `Ws` is a list of weight matrices. `Ws[t][i]` lists the weights into neuron \(i\) of layer \(t + 1\), with the last entry for the constant neuron of layer \(t\). Every layer except the output gets a constant 1 appended to its outputs.

```python
import math, random

def sigma(a): ...
def forward(Ws, x): ...
def backprop(Ws, x, y): ...
def sgd(S, Ws, steps, eta0, rng): ...

def inside(u):
    s = [3 * u[0] - u[1] + 1.2, -u[0] + 3 * u[1] + 1.2]
    return min(s + [-u[0] - u[1] + 0.4]) > 0

def loss(Ws, x, y):
    o = forward(Ws, x)[1][-1]
    return sum((p - q) ** 2 for p, q in zip(o, y)) / 2

def init(sizes, rng):
    return [[[rng.uniform(-0.5, 0.5) for _ in range(n + 1)]
             for _ in range(k)] for n, k in zip(sizes, sizes[1:])]

def risk(Ws, S):
    return sum((forward(Ws, x)[1][-1][0] > 0.5) != y[0]
               for x, y in S) / len(S)

if __name__ == "__main__":
    WE2 = [[[1.0, -1.0, 0.0], [0.5, 0.5, -0.5]],
           [[2.0, -1.0, 0.5]]]
    out = forward(WE2, [0.5, -0.5])[1][-1][0]
    assert round(out, 4) == 0.8299
    Ws = init([2, 4, 3, 2], random.Random(7))
    x, y, h = [0.3, -0.8], [1.0, 0.0], 1e-6
    g = backprop(Ws, x, y)
    for t, W in enumerate(Ws):
        for i, row in enumerate(W):
            for j in range(len(row)):
                row[j] += h
                up = loss(Ws, x, y)
                row[j] -= h
                slope = (up - loss(Ws, x, y)) / h
                assert abs(slope - g[t][i][j]) < 1e-5
    rng = random.Random(0)
    S = []
    for _ in range(2000):
        u = (rng.uniform(-1, 1), rng.uniform(-1, 1))
        S.append((u, [float(inside(u))]))
    runs = [sgd(S, init([2, 3, 1], rng), 60_000, 1.0, rng)
            for _ in range(5)]
    best = min(risk(Ws, S) for Ws in runs)
    assert best <= 0.08
    print("all asserts pass", round(best, 3))
```

1. `forward(Ws, x)` returns two lists, the inputs \(\mathbf a_t\) and the outputs \(\mathbf o_t\) of every layer, with `o[0]` the input plus the constant.
2. `backprop(Ws, x, y)` returns gradients shaped like `Ws`, for the squared loss and any number of outputs. The second test checks every entry against nudging, on a network with two hidden layers and two outputs.
3. `sgd` draws a random example per step, uses the step size \(\eta_i = \eta_0/\sqrt{1 + i/m}\) with \(m = |S|\), updates `Ws` in place and returns it. The last test trains five networks with three feature neurons on 2,000 triangle messages and asks the best one to mislabel at most 8% of them.
4. Then swap the triangle for the six-pointed star. How many feature neurons does depth 2 need now, and does depth 3 need fewer?
:::

::: fold A solution to the build-it
```python
import math

def sigma(a):
    return 1 / (1 + math.exp(-a))

def forward(Ws, x):
    a, o = [None], [list(x) + [1.0]]
    for t, W in enumerate(Ws):
        a.append([sum(w * v for w, v in zip(r, o[-1]))
                  for r in W])
        last = t == len(Ws) - 1
        out = [sigma(s) for s in a[-1]]
        o.append(out if last else out + [1.0])
    return a, o

def backprop(Ws, x, y):
    a, o = forward(Ws, x)
    slope = lambda s: sigma(s) * (1 - sigma(s))
    delta = [p - q for p, q in zip(o[-1], y)]
    grads = [None] * len(Ws)
    for t in range(len(Ws) - 1, -1, -1):
        top = [d * slope(s) for d, s in zip(delta, a[t + 1])]
        grads[t] = [[c * v for v in o[t]] for c in top]
        delta = [sum(Ws[t][j][i] * c for j, c in enumerate(top))
                 for i in range(len(o[t]) - 1)]
    return grads

def sgd(S, Ws, steps, eta0, rng):
    for i in range(steps):
        x, y = S[rng.randrange(len(S))]
        eta = eta0 / math.sqrt(1 + i / len(S))
        for W, G in zip(Ws, backprop(Ws, x, y)):
            for row, g in zip(W, G):
                for j in range(len(row)):
                    row[j] -= eta * g[j]
    return Ws
```

`top[j]` is the blame times the bend of upper neuron \(j\). It gives the slopes of the weights into that neuron, and, summed over the outgoing edges, the blames one layer down.
:::

### Concept check

Write something down before you peek, with your reasoning.

**1. Twins.** Take a fully connected depth 2 sigmoid network with three feature neurons and every weight 0, and run SGD with backpropagation. Why do all three have identical incoming weights after any number of steps? And why can SGD not be run at all on a network with the sign activation?

::: fold Check your answer to question 1
With all weights 0, each feature neuron has input 0 and output \(1/2\), and all their outgoing weights are 0. Suppose that at some step the three have identical incoming weights and identical outgoing weights. Then they have identical \(a\) and \(o\). Each outgoing weight has slope \(\delta_{2} \sigma'(a_2)\, o_{1,i}\), the same for all three, so the outgoing weights stay identical. Each blame \(\delta_{1,i} = W_{1,1,i}\, \delta_2 \sigma'(a_2)\) is then identical too, so each incoming slope \(\delta_{1,i}\, \sigma'(a_{1,i})\, o_{0,j}\) is identical. By induction they never differ. (On the very first step the hidden slopes are exactly 0, since the outgoing weights are 0.)

The sign has derivative 0 wherever it has one, and none at 0, so no slope through a sign neuron ever moves a weight: SGD stands still.
:::

**2. Three cases.** In Step 3 of the VC proof, \(\tau \le (em)^d\) for one neuron is claimed for \(1 \le d \le m\), for \(m < d\), and for \(d = 0\). Justify each. Then name the step that breaks for sigmoid neurons with real weights, and say exactly why.

::: fold Check your answer to question 2
For \(1 \le d \le m\), Sauer gives \(\sum_{i \le d} \binom mi \le (em/d)^d \le (em)^d\), since \(d \ge 1\). For \(m < d\), \(\tau \le 2^m\), and \(2 < e \le em\), so \(2^m < e^m \le (em)^m \le (em)^d\). For \(d = 0\), there’s one function: \(\tau = 1 = (em)^0\).

For sigmoids, Steps 1 and 2 need finite sets of values, because the growth function counts distinct lists of values, and one sigmoid neuron with real weights already produces infinitely many. Step 3 also needs the neuron to be a halfspace.
:::

**3. Price a network.** A network has \(n = 10\) raw signals (plus the constant), one hidden layer of 20 sign neurons plus a constant, and one output, fully connected between neighboring layers. How many edges? What is the largest \(m\) with \(m \le |E| \log_2(em)\)? With 8-bit weights, what is the VC bound, and how many labels make the certificate’s margin at most 0.05 at \(\delta = 0.05\)?

::: fold Check your answer to question 3
\(|E| = 20 \cdot 11 + 21 = 241\). A search gives \(m = 3{,}148\). With 8 bits the VC dimension is at most \(8 \cdot 241 = 1{,}928\). The margin is at most 0.05 once \(m \ge (1928 \ln 2 + \ln 40)/(2 \cdot 0.05^2)\), which is 268,016 labels.

```python
from math import ceil, e, log, log2

E = 20 * 11 + 21
m = 1
while m + 1 <= E * log2(e * (m + 1)):
    m += 1
labels = ceil((8 * E * log(2) + log(40)) / (2 * 0.05 ** 2))
print(E, m, 8 * E, labels)
```

It prints `241 3148 1928 268016`.
:::

### Problems

Try each one before you open its solution. A sigmoid output lies between 0 and 1, so to approximate a function with values in \([-1, 1]\), read an output \(o\) as \(2o - 1\).

**Problem 1 (networks approximate every Lipschitz function).** A function \(f: [-1, 1]^n \to [-1, 1]\) is \(\rho\)-Lipschitz when \(|f(x) - f(x')| \le \rho \|x - x'\|\) for all \(x, x'\). Fix \(\varepsilon \in (0, 1)\). Build a sigmoid network \(N\) with \(|f(x) - N(x)| \le \varepsilon\) for every \(x \in [-1, 1]^n\).

::: fold Hint for problem 1
Cut the cube into small boxes and build a detector for each: a steep sigmoid is nearly a threshold, and an AND of \(2n\) thresholds is a box. The trouble is a message near a face of a box. Use many shifted copies of the grid and average them, so that any message is near a face in only a few of them.
:::

::: fold Solution to problem 1
**Aim.** Let \(g = (f+1)/2\), which lies in \([0,1]\). Let \(\eta = \varepsilon/8\), and let \(\bar h(x)\) be the number whose sigmoid is \(g(x)\) clipped to \([\eta, 1-\eta]\). Then \(|\bar h| \le H = \ln((1-\eta)/\eta)\), and \(\bar h\) is \(L\)-Lipschitz for \(L = \rho/(2\eta(1-\eta))\). The network will be \(N = 2\sigma(s) - 1\). Since \(\sigma\) is \(1/4\)-Lipschitz, \(|N - f| = 2|\sigma(s) - g| \le |s - \bar h|/2 + 2\eta\). So it’s enough to get \(|s(x) - \bar h(x)| \le \varepsilon\).

**Grids.** Take \(K\) grids of boxes of side \(w\). The first box of grid \(j\), for \(j = 0, \dots, K-1\), starts at \(-1 - jw/K\) on every axis, and each grid has \(P = \lceil 2/w \rceil + 1\) boxes per axis. So every grid covers the cube. Say \(x\) is *near* a face of grid \(j\) if some \(x_i\) is within \(\tau = w/(3K)\) of it. Along one axis, the faces of all grids together are \(w/K > 2\tau\) apart, so each coordinate is near a face of at most one grid. Hence \(x\) is near a face in at most \(n\) grids.

**Network.** Layer 1: for every face position \(a\) on axis \(i\), a neuron \(\sigma(M(x_i - a))\). If \(|x_i - a| \ge \tau\), it’s within \(\beta = \sigma(-M\tau)\) of \(\mathbb 1[x_i > a]\). Layer 2: for each box \(c\), a detector \(b_c = \sigma\big(M(S_c - 2n + \tfrac12)\big)\), where \(S_c\) adds, over the \(n\) axes, the neuron of the lower face and one minus the neuron of the upper face. Layer 3: \(s = \frac1K \sum_{j} \sum_{c} \bar h(c^*)\, b_c\), where \(c^*\) is the center of box \(c\), moved into the cube if it sticks out. Take \(M\) so large that \(\beta \le 1/(8n)\), and write \(\gamma = \sigma(-M/4)\).

**A grid where \(x\) is far from all faces.** The box holding \(x\) has \(S_c \ge 2n - 2n\beta\), so \(b_c \ge 1 - \gamma\). Every other box has one of its two conditions violated on some axis, so \(S_c \le 2n - 1 + 2n\beta\) and \(b_c \le \gamma\). The grid’s sum is within \(H P^n \gamma\) of \(\bar h(c^*)\), and \(\bar h(c^*)\) is within \(L w \sqrt n\) of \(\bar h(x)\), since moving a center into the cube brings it no farther from \(x\).

**A grid where \(x\) is near a face.** Only the boxes that touch \(x\) on both sides of those faces, at most \(2^n\), can have \(b_c > \gamma\): any other box has a face that \(x\) is on the wrong side of by at least \(\tau\). The grid’s sum is then within \(H(2^n + P^n\gamma) + H\) of \(\bar h(x)\).

**Add up.** \(|s - \bar h(x)| \le L w \sqrt n + H P^n \gamma + \frac nK H (2^n + 1)\). Choose \(w\) so the first term is at most \(\varepsilon/3\), then \(K\) so the third is, then \(M\) so that the second is and \(\beta \le 1/(8n)\). \(\blacksquare\)

The network has exponentially many neurons in \(n\), which problem 2 says can’t be helped.
:::

**Problem 2 (approximating everything also costs exponential size).** Fix \(\varepsilon\) between 0 and 1. Ask a sigmoid wiring to come within \(\varepsilon\) of any gently sloped function you name: 1-Lipschitz, on the cube \([-1, 1]^n\), with values in \([-1, 1]\). Show that the number of neurons this takes grows exponentially with \(n\). You may use the upper bound of order \(|V|^2|E|^2\) on the VC dimension of sigmoid networks.

::: fold Hint for problem 2
The corners \(\{\pm 1\}^n\) are far apart. Can a 1-Lipschitz function take any signs you like on them? What does a network close to it say there?
:::

::: fold Solution to problem 2
Take any \(b: \{\pm 1\}^n \to \{\pm 1\}\), and let \(g(x) = \sum_u b(u) \max(0, 1 - \|x - u\|)\), one cone of radius 1 around each corner. Corners are at least 2 apart, so the cones don’t overlap, \(g\) has values in \([-1, 1]\), and \(g(u) = b(u)\). It’s 1-Lipschitz: inside one cone that’s clear, and for \(x\) in the cone of \(u\) and \(y\) in the cone of \(u'\), \(|g(x) - g(y)| \le (1 - \|x - u\|) + (1 - \|y - u'\|) \le \|x - y\|\), since \(\|u - u'\| \ge 2\). A network in the class with \(|N - g| \le \varepsilon < 1\) has \(N(u)\) of the same sign as \(b(u)\). That is, the input of its output neuron is positive exactly on the corners with \(b(u) = 1\). So the yes-or-no class “sign of the output neuron’s input”, over the same graph, shatters all \(2^n\) corners. By the quoted bound and \(|E| \le |V|^2\), \(2^n \le C |V|^2 |E|^2 \le C|V|^6\) for a constant \(C\), so \(|V| \ge (2^n/C)^{1/6}\). \(\blacksquare\)
:::

**Problem 3 (training a tiny network is NP-hard).** Prove the Fact about ERM: for \(k \ge 3\), ERM for sign networks with one hidden layer of \(k\) neurons plus a constant, and one output, is NP-hard. Start from lesson 8’s second problem about intersections of halfspaces.

::: fold Hint for problem 3
Lesson 8 labels each vertex’s unit vector negative and each edge’s midpoint positive. The catch: your output neuron need not compute an AND. Add a few extra points in two new coordinates that force it to.
:::

::: fold Solution to problem 3
We decide whether a graph on \(n\) vertices can be colored with \(k\) colors, using ERM with \(n + 2\) inputs: \(n\) graph coordinates \(y\) and two more, \(p\). If some network in the class has no mistakes on the sample below, ERM returns one, so it’s enough to show that such a network exists exactly when the graph can be colored.

**The sample.** Vertex points \((e_i, q)\) labelled −1, and edge points \(((e_i + e_j)/2, q)\) labelled +1, where \(e_i\) is the \(i\)-th unit vector. Then a fixed gadget, the same for every graph. Take a \(k\)-gon in the plane of \(p\) with every corner sticking out, so that no two sides lie on one line, with \(q\) inside it. On each side pick three points, not at the corners, and for each such point \(z\) add the pair \((0, z + t n)\) labelled +1 and \((0, z - t n)\) labelled −1, where \(n\) points into the polygon. Take \(t > 0\) so small that every \(z + tn\) is inside the polygon and every \(z - tn\) outside, that no line meets three of these \(3k\) tiny segments unless all three belong to the same side, and that a line passing through all three segments of one side keeps every other side’s gadget points on the polygon’s side of it. That’s possible since no line meets the boundary of such a polygon in three points unless they’re on one side. The gadget has constant size, because \(k\) is fixed.

**Colorable gives a network.** Let \(d_r(p)\) be affine, positive inside the polygon and zero on side \(r\). Neuron \(r\) computes \(\operatorname{sign}\big(d_r(p) - M_r \sum_{i \text{ has color } r} y_i\big)\) with \(M_r = 1.5\, d_r(q)\), and the output is their AND. On the gadget this is the polygon: inside points +1, outside points −1. A vertex of color \(r\) gets \(d_r(q) - M_r < 0\) from neuron \(r\), so −1. An edge’s two ends have different colors, so each neuron sees at most one half: \(d_r(q) - M_r/2 > 0\), and the output is +1.

**A network with no mistakes gives a coloring.** First, lower each neuron’s constant by a hair, so that no sample point lies exactly on its line and no output changes. In each gadget pair the two labels differ, so some neuron’s line must pass between the two points. A line can do that for three pairs only if they’re on one side, and otherwise for at most two. With \(k \ge 3\) neurons and \(3k\) pairs, every neuron must take exactly three, and different neurons must take different sides. So neuron \(r\)’s line runs along side \(r\), within a hair of it, and all gadget points of the other sides lie on the polygon’s side of the line.

Negate a neuron (and its output weight \(v_r\)) if needed, so that +1 means “on the polygon’s side”. Now the inside points show all \(k\) bits +1, and the output there is +1. An outside point of side \(r\) shows −1 in bit \(r\) only, and the output is −1. So with output constant \(v_0\) and \(S = \sum_r v_r\), we have \(S + v_0 > 0\) and \(S - 2v_r + v_0 \le 0\), hence every \(v_r > 0\). The output can only fall when bits turn to −1, and one −1 already gives −1: **it is an AND**.

So each vertex point, being −1, is rejected by some neuron \(r\); color the vertex \(r\). If two neighbors had color \(r\), then neuron \(r\) would reject both, and so also their midpoint, since the points a halfspace rejects form a convex set. The edge point would get −1, but it’s labelled +1. So the coloring is valid. Coloring with \(k \ge 3\) colors is NP-hard, hence so is ERM. \(\blacksquare\)
:::
