# The VC Dimension

## Infinitely many rules, and it still learns

“I’ve got a pull request.” Your teammate is already turning her screen toward you.

The data team now boils every message down to one number between 0 and 1, its **spam score**. The higher the score, the more the message smells like junk. Her new filter is one line long:

> junk if the spam score is above \(t\).

No feature list, no table of rules. The learner looks at the labelled mail and picks the cut-off \(t\). She has already tried it: a few dozen labels, and the line lands almost exactly where your users would have put it. It holds up on fresh mail too.

The reviewer reads the diff, reads it again, and types two words: “Certified how?”

Easy, you think. Since lesson 2 you’ve had a promise for exactly this kind of job. Take a finite list of rules \(\mathcal H\) with one perfect rule on it, and let ERM learn: it returns a rule with the fewest mistakes on the training mail. With probability at least \(1 - \delta\), that rule’s true risk is at most \(\varepsilon\), provided you have this many labels:

::: formula
\[ \part{m}{m} \ge \frac{\part{log}{\log\left(\part{ratio}{\part{size}{|\mathcal H|}/\part{delta}{\delta}}\right)}}{\part{eps}{\varepsilon}} \]

```python
from math import ceil, log

for size in (4, 2 ** 64, 10 ** 100):
    <<m|m>> = ceil(<<log|log(<<ratio|<<size|size>> / <<delta|0.05>>>>)>> / <<eps|0.1>>)
    print(m)
```

```text
44
474
2333
```

- size: How many rules are on the list. The bars mean “how many elements”.
  Here: lesson 1’s four one-feature rules, then \(2^{64}\), then a 1 with a hundred zeros.
- delta: \(\delta\) (delta) is the failure chance you put up with. You’re betting on random labels, so you can’t ask for zero.
  Here: 0.05, one unlucky batch of labels in twenty.
- ratio: A longer list, or a smaller failure chance, makes this bigger.
  Here: \(4/0.05 = 80\).
- log: The natural logarithm, which turns a huge number into a modest one.
  Here: \(\log 80 \approx 4.38\).
- eps: \(\varepsilon\) (epsilon) is the true risk you put up with, the chance of mislabelling the next message. Halve it and you need twice the labels.
  Here: 0.1.
- m: The number of labelled examples. Any number at least this big will do, so the code rounds up with `ceil`.
  Here: \(4.38 / 0.1 = 43.8\), so 44.
- all: The labels you need grow with the logarithm of the size of your list, divided by the risk you tolerate.
  Here: 44 for four rules, and it keeps climbing as the list grows.
:::

**With a finite list that contains the truth, about \(\log(|\mathcal H|/\delta)/\varepsilon\) labels are enough for ERM to get true risk at most \(\varepsilon\), with probability at least \(1 - \delta\).** Now count your teammate’s list. There is one threshold rule for every real number \(t\). The list is infinite, its logarithm is infinite, and your formula solemnly asks for infinitely many labels. The version for mail that no rule fits perfectly, from lesson 4, has the same logarithm inside, so it asks for the same.

You try to wriggle out. A computer stores \(t\) in 64 bits, so you could count \(2^{64}\) thresholds and get away with 948 labels, at \(\varepsilon = \delta = 0.05\). The reviewer isn’t having it: buy a 128-bit machine and the bill nearly doubles, for the same rule and the same mail.

::: fold The 948, computed
That’s lesson 4’s discretization trick: with at most \(2^{64}\) different thresholds, the finite-list formula works again. For \(\varepsilon = \delta = 0.05\):

```python
from math import ceil, log

eps = delta = 0.05
for bits in (64, 128):
    top = bits * log(2) + log(1 / delta)
    print(bits, ceil(top / eps))
```

It prints `64 948`, then `128 1835`. (The formula is the one above, with \(\log 2^{64} = 64 \log 2\).)

“So your users label twice as much mail because of the hardware?” says the reviewer. A number that changes with the machine is measuring the machine.

For mail that no rule fits perfectly, getting within \(\varepsilon\) of the best rule, with probability \(1 - \delta\), is guaranteed by \(2 \log(2|\mathcal H|/\delta)/\varepsilon^2\) labels (lesson 4). At \(\varepsilon = 0.1\) and \(\delta = 0.05\) that’s 1,016 labels for four rules, 9,611 for \(2^{64}\) and 18,483 for \(2^{128}\). Same logarithm, same trouble.
:::

And you can’t wave infinity away. In lesson 5 you proved that the class of **all** yes/no rules on an infinite set of messages can’t be learned, by anyone, from any number of labels. That class is infinite too. So infinite *can* be fatal, and right now you have nothing that tells your teammate’s class apart from Theo’s.

Yet hers learns. You watched it. What does a threshold have that a count of rules can’t see?

## Two messages, infinitely many rules

First, your teammate’s rules, written down properly. There is one for each real number \(t\):

\[ h_t(x) = \mathbb 1[x > t]. \]
Tip: The rule with cutoff \(t\) answers 1, junk, when the score is above \(t\), and 0, keep, otherwise.

Here \(x\) is a score, and the **indicator** \(\mathbb 1[\cdot]\) turns “yes” into 1 and “no” into 0. With \(t = 0.6\), a score of 0.75 gets 1, junk, while 0.3 and 0.6 get 0, keep. All of them together are the class of **thresholds**, \(\mathcal H_{\mathrm{thr}} = \{h_t : t \in \mathbb R\}\).

Now forget the infinite for a minute and take two messages. One has a spam score of 0.3, the other 0.7. A threshold rule gives each of them a label: 1 for junk, 0 for keep. So one rule, on these two messages, comes down to a pair such as \((0, 1)\): keep the first, junk the second.

::: guess
There are infinitely many thresholds. How many **different pairs** can they produce on the scores 0.3 and 0.7?

- Infinitely many, one per threshold: Each threshold does give a pair. But a pair is two yes/no answers. How many different pairs even exist?
- All 4: That’s every pair there is, so it’s a fair ceiling. Now try to build each one. Is there one that fights back?
+ Only 3: Yes. Three, out of four.
- Only 2: “Keep both” and “junk both” are easy. Look for a cut-off between the two scores.

---

Slide the cut-off along the line and watch the pair. Below 0.3, both messages are above it: \((1, 1)\). From 0.3 up to just below 0.7: \((0, 1)\). From 0.7 up: \((0, 0)\). Nothing changes while the cut-off moves inside a gap, so that’s the whole list.

The missing pair is \((1, 0)\), junk at 0.3 and keep at 0.7. A threshold that calls 0.3 junk calls everything above 0.3 junk too.
:::

[[diagram:restriction]]

**Infinitely many rules, but seen from two messages they do only three different things.** Your training mail is all the learner ever sees, and on that mail, thousands of rules are the same rule wearing different numbers.

So let’s count what a class can *do*, not what it contains. The set of messages we test it on is \(C = \{c_1, \dots, c_m\}\), with \(m\) points taken from the **domain** \(\mathcal X\), the set of everything that could arrive. (\(m\) again, but these are any messages we pick to test the class on, not your training mail.) Here the domain is every score from 0 to 1.

**Definition (restriction).** Let \(\mathcal H\) be a class of functions from \(\mathcal X\) to \(\{0, 1\}\), and let \(C = \{c_1, \dots, c_m\} \subset \mathcal X\). The **restriction** of \(\mathcal H\) to \(C\) is the set of label vectors that the rules of \(\mathcal H\) produce on \(C\):

::: formula
\[ \part{set}{\mathcal H_C} = \{ \part{vector}{(h(c_1), \dots, h(c_m))} : \part{every}{h \in \mathcal H} \} \part{inside}{\subseteq \{0, 1\}^m}. \]

```python
def threshold(t):
    return lambda x: int(x > t)

H = [threshold(t) for t in (0.1, 0.5, 0.9)]
C = [0.3, 0.7]
<<set|H_C>> = {<<vector|tuple(h(c) for c in C)>> <<every|for h in H>>}
print(sorted(H_C), <<inside|len(H_C) <= 2 ** len(C)>>)
```

```text
[(0, 0), (0, 1), (1, 1)] True
```

- vector: One rule’s answers on the points, written in order.
  Here: cut-off 0.5 answers 0 at 0.3 and 1 at 0.7, so \((0, 1)\).
- every: Do that for every rule in the class. The code can’t try them all, so it takes one threshold per gap, which is enough.
  Here: three rules stand in for infinitely many.
- set: The braces collect the vectors, and the colon reads “such that”. A set keeps each vector once, so the repeats vanish.
  Here: three vectors.
- inside: \(\{0, 1\}^m\) is every vector of \(m\) zeros and ones, and \(\subseteq\) says ours are among them. So there are never more than \(2^m\).
  Here: at most \(2^2 = 4\).
- all: The list of different ways the class can label these points.
  Here: \(\{(0, 0), (0, 1), (1, 1)\}\).
:::

Each vector in \(\mathcal H_C\) is called a **labelling** of \(C\). **\(|\mathcal H_C|\), the number of labellings, is finite even when \(\mathcal H\) isn’t.** That’s the quantity to watch.

### Shattered, or not

Some classes manage every labelling there is.

**Definition (shattering).** A class \(\mathcal H\) **shatters** a finite set \(C \subset \mathcal X\) when \(\mathcal H_C\) contains every labelling of \(C\), that is, \(|\mathcal H_C| = 2^{|C|}\).

Here \(|C|\) is the number of points, and each point doubles the number of labellings. Thresholds shatter the single point \(\{0.3\}\): a cut-off below it says junk, one above it says keep. They don’t shatter the pair you just tried: one labelling of it never shows up.

::: talk
**Count:** I have infinitely many thresholds. Surely that makes me powerful.

**Shattering:** Show me what you do with two messages.

**Count:** Three different things.

**Shattering:** A list of four rules can manage four.

**Count:** But I’m *infinite*!

**Shattering:** Infinitely many of you, three different answers. I count the answers.
:::

So the question to ask a class is: how big a set can it still shatter?

**Definition (VC dimension).** The **VC dimension** of \(\mathcal H\), written \(\mathrm{VCdim}(\mathcal H)\), is the largest size of a set \(C \subset \mathcal X\) that \(\mathcal H\) shatters. If \(\mathcal H\) shatters sets of every finite size, its VC dimension is infinite, written \(\infty\).

In other words, **the VC dimension is the most points the class can label in every possible way.** The V and the C are Vladimir Vapnik and Alexey Chervonenkis, who studied this measure in the Soviet Union in the late 1960s.

To show that a VC dimension is exactly \(d\), you owe two things, and they aren’t alike:

1. **Some** set of \(d\) points is shattered. Pick a friendly one. One example settles it.
2. **Every** set of \(d + 1\) points fails. One example proves nothing here, you need an argument that works for any set. (Bigger sets then fail too: a shattered set of \(d + 2\) points would have shattered subsets of \(d + 1\).)

For thresholds, step 1 is any single point. Step 2: take any two points \(c_1 < c_2\), and junk at \(c_1\) with keep at \(c_2\) is impossible. So thresholds have VC dimension 1. An infinite class of dimension one.

Now you try a second class. Junk isn’t always “above a line”. It can be a band of scores, say from 0.4 to 0.8. The class of **intervals**, \(\mathcal H_{\mathrm{int}}\), has one rule \(h_{a,b}(x) = \mathbb 1[a \le x \le b]\) for every pair of ends \(a \le b\): junk exactly when the score is inside the band.

::: pencil
Intervals shatter two points: cover neither, one, or both. Now take three scores \(c_1 < c_2 < c_3\). How many of the \(2^3 = 8\) labellings can intervals produce, and what is the VC dimension of intervals?

:::: answer Check your answer
Seven. The missing one is \((1, 0, 1)\): an interval that holds \(c_1\) and \(c_3\) holds everything between them, \(c_2\) included. That works for **any** three points, so no three are shattered. Two are, so \(\mathrm{VCdim} = 2\). (Whether a band includes its own ends changes none of this.)

Python agrees. Ends at the points themselves, plus one end past the last point for “junk nowhere”, cover every case:

```python
def interval(a, b):
    return lambda x: int(a <= x <= b)

C = [1, 2, 3]
ends = C + [4]
H = [interval(a, b) for a in ends for b in ends if a <= b]
H_C = {tuple(h(c) for c in C) for h in H}
print(len(H_C), (1, 0, 1) in H_C)
```

It prints `7 False`.
::::
:::

::: /guess

## Hunt for the missing labelling

Your turn to poke at it. Each dot is a message on the score line, and you say which label you want each one to get. The class then tries to deliver. Make a prediction first, then hunt for something it can’t do.

[[lab]]

Try all three buttons, and add dots. Two of these classes hit a wall, wherever you drag things. The third never does, and it deserves a section of its own.

::: fold Finite lists: at most log2 of the size
If \(\mathcal H\) is finite, then \(|\mathcal H_C| \le |\mathcal H|\), since every labelling needs at least one rule to produce it. Shattering \(C\) takes \(2^{|C|}\) labellings, so it’s impossible once \(2^{|C|} > |\mathcal H|\). Hence

\[ \mathrm{VCdim}(\mathcal H) \le \log_2 |\mathcal H|, \]
Tip: A finite list of rules can only shatter as many points as the number of times you can halve the list, because each extra point doubles the labellings it has to produce.
Formal: Holds for every finite class \(\mathcal H\); it is an upper bound and can be far from the true VC dimension.

where \(\log_2 16 = 4\) because \(2^4 = 16\). Lesson 1’s four one-feature rules get \(\log_2 4 = 2\): four rules make at most four labellings, enough for two points, short of the eight that three need. **A list can’t shatter more points than the number of times its size can be halved.** The bound can be very loose. Take the scores \(1, 2, \dots, 16\) and the thresholds on them:

```python
from itertools import combinations
from math import log2

def vc_dim(H, X):
    d = 0
    for size in range(1, len(X) + 1):
        for C in combinations(X, size):
            if len({tuple(h(c) for c in C) for h in H}) == 2 ** size:
                d = size
    return d

X = list(range(1, 17))
H = [lambda x, t=t: int(x > t) for t in range(17)]
print(len(H), vc_dim(H, X), round(log2(len(H)), 2))
```

It prints `17 1 4.09`. Seventeen rules, VC dimension 1. With \(k\) scores there are \(k + 1\) rules and the dimension stays 1, so the gap grows without limit.
:::

::: fold Rectangles: four points yes, five points no
Give each message a second score, \(x_2\), for its sender’s reputation. A **rectangle** rule says junk when both scores fall in a range, with \(a_1 \le a_2\) and \(b_1 \le b_2\). The class of all such rules is \(\mathcal H_{\mathrm{rec}}\):

::: formula
\[ \part{rule}{h(x_1, x_2)} = \mathbb 1[\part{first}{a_1 \le x_1 \le a_2} \part{and}{\text{ and }} \part{second}{b_1 \le x_2 \le b_2}] \]

```python
def rect(a1, a2, b1, b2):
    return lambda x1, x2: int(<<first|a1 <= x1 <= a2>> <<and|and>> <<second|b1 <= x2 <= b2>>)

<<rule|h = rect(0.5, 1.0, 0.0, 0.3)>>
print(h(0.8, 0.2), h(0.8, 0.6), h(0.3, 0.2))
```

```text
1 0 0
```

- first: The spam score is in its range.
  Here: \(0.5 \le 0.8 \le 1\), yes.
- second: The reputation score is in its range.
  Here: \(0 \le 0.2 \le 0.3\), yes, a sender with a poor record.
- and: Both have to hold.
  Here: the same spammy text from a well-known sender, reputation 0.6, is kept.
- rule: \(\mathbb 1[\dots]\) is the **indicator**: 1 when the statement inside is true, 0 when it isn’t.
  Here: junk, keep, keep.
- all: It’s the interval rule twice, once per score, joined by “and”.
  Here: drawn on a plane, the junk region is a rectangle with sides parallel to the axes.
:::

**The VC dimension of this class is 4.**

*Four points are shattered.* Put them in a diamond: top, right, bottom, left. Choose any of them to be junk. A rectangle can wrap exactly those, because each point sticks out in its own direction and can be left out by pulling in one edge. (With nothing to wrap, park a tiny rectangle far away.)

*No five points are.* Take any five. Pick a leftmost one, a rightmost one, a lowest one and a highest one. That’s at most four, so at least one point, \(c_5\), wasn’t picked. Ask for junk on the picked ones and keep on \(c_5\). A rectangle holding the picked points spans from the leftmost to the rightmost and from the lowest to the highest, so both coordinates of \(c_5\) are inside, and \(c_5\) gets junk. That labelling is impossible. \(\blacksquare\)

[[diagram:rectangles]]

Drag the dots around and see whether you can find five that survive.

[[lab-rect]]

A brute-force check uses one fact: if any rectangle makes a labelling, so does the *tightest* rectangle around the junk points, because it sits inside the other one. (In the code, \((9, 9)\) is the far-away point for “no junk at all”.)

```python
from itertools import product
import random

def realizable(C, ys):
    pos = [c for c, y in zip(C, ys) if y] or [(9, 9)]
    xs, zs = [p[0] for p in pos], [p[1] for p in pos]
    return all((min(xs) <= x <= max(xs) and
                min(zs) <= z <= max(zs)) == bool(y)
               for (x, z), y in zip(C, ys))

def shatters(C):
    ys = product([0, 1], repeat=len(C))
    return all(realizable(C, y) for y in ys)

diamond = [(0, 1), (1, 0), (0, -1), (-1, 0)]
r = random.Random(0).random
fives = [[(r(), r()) for _ in range(5)] for _ in range(10**4)]
print(shatters(diamond), sum(map(shatters, fives)))
```

It prints `True 0`: the diamond is shattered, and none of ten thousand random five-point sets is. The random sets are only evidence. The proof is the argument above.
:::

::: fold Is it just the number of knobs? No
So far the VC dimension has matched the number of numbers in a rule: one for a threshold, two for an interval, four for a rectangle. It’s a handy first guess, and it isn’t a law.

Take one knob, \(\theta\) (theta), and the rule \(\mathbb 1[\sin(\theta x) > 0]\), for a message described by any real number \(x\): junk when the sine is positive.

**This class has infinite VC dimension.** For any \(n\), take the points \(1, 2, 4, \dots, 2^{n-1}\) and any labelling \(y_1, \dots, y_n\). Write a number \(c\) in binary, right after the point: its \(i\)-th digit is 0 if you want point \(i\) junk and 1 if you want it kept, and add one more 1 at the end. Set \(\theta = 2\pi c\). At point \(2^{i-1}\) the angle is \(2\pi \cdot 2^{i-1} c\). Multiplying by \(2^{i-1}\) shifts the digits, and whole turns don’t change a sine, so only the digits from the \(i\)-th on matter. If they start with 0, you’re in the first half of the turn, where the sine is positive. If they start with 1, you’re past the half, where it’s negative. (The extra 1 at the end keeps you off the exact 0 and half.) So every labelling comes out. \(\blacksquare\)

```python
from itertools import product
from math import pi, sin

def theta(ys):
    digits = [1 - y for y in ys] + [1]
    return 2 * pi * sum(d / 2 ** i for i, d in enumerate(digits, 1))

points = [2 ** i for i in range(8)]
made = sum(all((sin(theta(ys) * x) > 0) == y
               for x, y in zip(points, ys))
           for ys in product([0, 1], repeat=8))
print(made, 2 ** 8)
```

It prints `256 256`.
:::

## When a class can say anything

Meet the third button. The class of **unions of intervals**, \(\mathcal H_{\cup}\), says junk when the score falls in any one of finitely many bands, as many as you like. Ask it for any labelling of any set, and it wraps a tiny band around each junk point. Done. It shatters every finite set, so its VC dimension is infinite.

It sounds like a strength. It’s lesson 1’s memorizer, dressed up for the score line.

::: fold Watch it shatter twelve points
```python
from itertools import product
import random

def bands_around(points, w=1e-9):
    return lambda x: int(any(abs(x - p) <= w for p in points))

rng = random.Random(0)
C = sorted(rng.random() for _ in range(12))
made = set()
for ys in product([0, 1], repeat=len(C)):
    h = bands_around([c for c, y in zip(C, ys) if y])
    made.add(tuple(h(c) for c in C))
print(len(made), 2 ** len(C))
```

It prints `4096 4096`, all \(2^{12}\) labellings.
:::

Why should that hurt? Remember the trap from lesson 5. You took \(2m\) messages, let the learner see at most \(m\) labels, and chose the labels of the others to punish it. The only thing that could stop you was a class: the truth had to be one of its rules. But if the class shatters those \(2m\) messages, **every** labelling is one of its rules. The restriction restricts nothing.

Here’s the damage in one sentence. **If a class can label some \(2m\) messages in every way, then whatever learner you bring, there’s a world the class fits perfectly where \(m\) labels leave it wrong on at least one message in eight, at least one time in seven.**

**Corollary (shattering defeats every learner).** Suppose some set of \(2m\) messages is shattered by \(\mathcal H\), a class of rules from \(\mathcal X\) to \(\{0, 1\}\). Then for any learner \(A\) there is a world, a distribution \(\mathcal D\) over \(\mathcal X \times \{0, 1\}\), in which some \(h \in \mathcal H\) is never wrong, \(L_{\mathcal D}(h) = 0\), and yet after \(m\) labels \(L_{\mathcal D}(A(S)) \ge 1/8\) with probability at least \(1/7\) over \(S \sim \mathcal D^m\).

Here \(A(S)\) is whatever rule the learner returns after seeing the training sequence \(S\).

::: fold Why, in three lines
*Proof.* The No-Free-Lunch proof used only \(2m\) messages, so run it on \(C\). Each labelling of \(C\) that the adversary might pick is, because \(\mathcal H\) shatters \(C\), the behavior on \(C\) of some \(h \in \mathcal H\), and that \(h\) has true risk 0 in the world built from that labelling. So every world the adversary uses is one that \(\mathcal H\) fits perfectly, and the conclusion holds unchanged. \(\blacksquare\)

For example, the class of all rules on lesson 1’s sixteen messages labels those sixteen in every way, so with \(m = 8\) labels every learner can be caught.
:::

A class that can explain any labels has learned nothing from the ones it saw. And if it can do that with sets of every size, no number of labels is enough for every world. In lesson 3’s words, it isn’t **PAC learnable**: no learner can promise, from enough labels, true risk at most \(\varepsilon\) with probability at least \(1 - \delta\) on all mail that the class fits perfectly.

**Theorem (infinite VC dimension means not PAC learnable).** If \(\mathrm{VCdim}(\mathcal H) = \infty\), then \(\mathcal H\) is not PAC learnable.

*Proof.* Suppose a learner \(A\) PAC learns \(\mathcal H\). Pick \(\varepsilon < 1/8\) and \(\delta < 1/7\), and let \(m\) be the number of labels it asks for. The VC dimension is infinite, so \(\mathcal H\) shatters a set of size \(2m\). By the corollary there’s a world, fit perfectly by \(\mathcal H\), where with probability at least \(1/7 > \delta\) the learner’s true risk is at least \(1/8 > \varepsilon\). So the promise is broken. \(\blacksquare\)

So \(\mathcal H_{\cup}\) is finished. No budget will save it.

## The theorem that sorts them all

That was the bad news. Here’s the good news, and it’s the center of this whole part of the course. **For yes/no rules, “learnable” and “finite VC dimension” are the same thing, and plain ERM does the learning.**

So you never need a cleverer learner to make a class learnable. If anything can learn it, then “return the rule with the fewest mistakes on the training mail” can too. And with a finite VC dimension you even get lesson 4’s **uniform convergence**: with enough labels, every rule’s training score is close to its true score, all rules at once, except on rare unlucky batches.

The name of all this is the **fundamental theorem of statistical learning**. It takes six properties that look nothing alike and says that a class with one of them has all six.

::: fold The full statement, all six faces
Two words first. **ERM** (empirical risk minimization) returns a rule with the fewest mistakes on the training mail. **Agnostic** PAC learning (lesson 3) is the no-excuses version: no rule need be perfect, and with enough labels the learner gets within \(\varepsilon\) of the best one, with probability at least \(1 - \delta\).

**The fundamental theorem of statistical learning.** Take a class \(\mathcal H\) of rules from \(\mathcal X\) to \(\{0, 1\}\), scored with the 0-1 loss (a wrong label costs 1). These six are all true or all false together:

1. \(\mathcal H\) has uniform convergence.
2. Every ERM rule learns \(\mathcal H\) agnostically.
3. Something learns \(\mathcal H\) agnostically.
4. Something learns \(\mathcal H\) when a perfect rule exists (that’s PAC).
5. Every ERM rule does that.
6. \(\mathrm{VCdim}(\mathcal H)\) is finite.

A statement about averages, four about learners, and a puzzle about labelling dots: **one property**.

[[diagram:theorem-map]]

Six of those arrows are short steps, proved in the next fold. The dashed one, from a finite VC dimension back to uniform convergence, is hard. We’ll take it on trust for now and put it to work, and later on you get the proof.
:::

::: fold The short arrows between the six faces
**1 gives 2.** This is lesson 4. Suppose the training sequence \(S\) is \(\varepsilon/2\)-representative: every rule’s training score \(L_S(h)\) is within \(\varepsilon/2\) of its true score. Let \(h_S\) be what ERM returns and \(h\) any rule in the class.

::: steps
\(L_{\mathcal D}(h_S) \le L_S(h_S) + \varepsilon/2\)
Why: \(S\) is representative, so \(h_S\) looks at most \(\varepsilon/2\) better than it is.

\(L_S(h_S) + \varepsilon/2 \le L_S(h) + \varepsilon/2\)
Why: ERM has the fewest training mistakes.

\(L_S(h) + \varepsilon/2 \le L_{\mathcal D}(h) + \varepsilon\)
Why: representative again, this time for \(h\).
:::

So \(h_S\) is within \(\varepsilon\) of the best rule, and uniform convergence gives such an \(S\) with probability at least \(1 - \delta\) once there are enough labels.

**2 gives 3.** An ERM rule is a learner. If it succeeds, the class is agnostic PAC learnable.

**3 gives 4, and 2 gives 5.** PAC is the special case where some rule has true risk 0. Then “within \(\varepsilon\) of the best rule” means “true risk at most \(\varepsilon\)”. Same learner, same number of labels.

**4 gives 6, and 5 gives 6.** Read them backwards. With infinite VC dimension no learner PAC learns \(\mathcal H\), so 4 fails. A successful ERM rule would be a PAC learner, so 5 fails too.

**The hard arrow, 6 gives 1,** takes two ideas. First, a class of VC dimension \(d\) produces only polynomially many labellings of \(m\) points, roughly \(m^d\) instead of \(2^m\) (**Sauer’s lemma**). Second, a sharpened lesson 4: few labellings are enough for uniform convergence. We’ll call that a small **effective size**.
:::

::: fold Uniform convergence, seen on 200 scores
In lesson 1, “unknown sender means junk” got 25% of its examples wrong and 50% of all mail: a gap of 0.25 between how good it looked and how good it was. A training sequence \(S\) is **\(\varepsilon\)-representative** when no rule in the class has a gap above \(\varepsilon\): every \(h \in \mathcal H\) has \(|L_S(h) - L_{\mathcal D}(h)| \le \varepsilon\), where \(L_S\) is the share of \(S\) that \(h\) gets wrong. A class has uniform convergence when there is a number \(m^{\mathrm{UC}}_{\mathcal H}(\varepsilon, \delta)\), depending only on \(\varepsilon\) and \(\delta\), such that that many examples or more are \(\varepsilon\)-representative with probability at least \(1 - \delta\), for every \(\mathcal D\).

Here are thresholds on 200 uniform scores with \(t^\star = 0.6\), checked at the cut-offs \(0, 0.01, \dots, 1\). With uniform scores, the true risk of \(h_t\) is the distance \(|t - 0.6|\):

```python
import random

rng, t_star, m, eps = random.Random(0), 0.6, 200, 0.1
xs = [rng.random() for _ in range(m)]

def L_S(t):
    return sum((x > t) != (x > t_star) for x in xs) / m

ts = [i / 100 for i in range(101)]
gap = max(abs(L_S(t) - abs(t - t_star)) for t in ts)
print(round(gap, 4), gap <= eps)
```

It prints `0.035 True`: the worst gap over these 101 thresholds is 3.5 points. Checking every cut-off finds 4.4 at worst, so this sequence is 0.1-representative.
:::

The VC dimension doesn’t only say yes or no. Roughly, **\(d\), the VC dimension, takes over the job that \(\log |\mathcal H|\) had**: the labels you need grow with \(d\), up to constants nobody has told us (and, when some rule is perfect, maybe up to an extra \(\log(1/\varepsilon)\)).

::: fold The exact price, with its unknown constants
**The fundamental theorem, quantitative version.** Let \(\mathcal H\) be as above with \(\mathrm{VCdim}(\mathcal H) = d < \infty\). Then there are two fixed positive numbers \(C_1\) and \(C_2\), good for every such class, that fence in the labels needed for uniform convergence, agnostic PAC learning and PAC learning. For a class with at least two rules, and small \(\varepsilon\) and \(\delta\), those numbers \(m^{\mathrm{UC}}_{\mathcal H}\), \(m^{\mathrm{ag}}_{\mathcal H}\) and \(m_{\mathcal H}\) (each at \(\varepsilon, \delta\)) obey the bounds below. The floor for clean mail needs a little more: two of the rules must agree on one message and disagree on another. (If the only rules are “always junk” and “always keep”, one clean label tells you everything.)

Three shapes do all the work. Call them \(A\), \(B\) and \(D\):

::: formula
\[ \begin{gathered} \part{a}{A = \dfrac{d + \log(1/\delta)}{\varepsilon^2}} \\ \part{b}{B = \dfrac{d + \log(1/\delta)}{\varepsilon}} \\ \part{dd}{D = \dfrac{d \log(1/\varepsilon) + \log(1/\delta)}{\varepsilon}} \\ \part{uc}{C_1 A \le m^{\mathrm{UC}}_{\mathcal H} \le C_2 A} \\ \part{ag}{C_1 A \le m^{\mathrm{ag}}_{\mathcal H} \le C_2 A} \\ \part{pac}{C_1 B \le m_{\mathcal H} \le C_2 D} \end{gathered} \]

```python
from math import log

d, eps, delta = 1, 0.05, 0.05
<<a|A = (d + log(1 / delta)) / eps ** 2>>
<<b|B = (d + log(1 / delta)) / eps>>
<<dd|D = (d * log(1 / eps) + log(1 / delta)) / eps>>
<<uc|uc = A>>
<<ag|ag = A>>
<<pac|low, high = B, D>>
print(round(uc), round(ag), round(low), round(high))
```

```text
1598 1598 80 120
```

- a: \(d\) is the VC dimension and \(\log(1/\delta)\) is the price of confidence. Dividing by \(\varepsilon^2\) means that half the tolerance costs four times the labels.
  Here: for thresholds, \(d = 1\), so \(A\) is about 1,598.
- b: The same top, divided by \(\varepsilon\) only.
  Here: about 80.
- dd: Like \(B\), with an extra \(\log(1/\varepsilon)\) on \(d\).
  Here: about 120.
- uc: Uniform convergence has a floor and a ceiling of the same shape. \(C_1\) and \(C_2\) are **absolute constants**: fixed numbers, the same for every class and every world. The theorem says they exist, not what they are.
  Here: a constant times 1,598.
- ag: Agnostic learning costs the same, up to the constants.
  Here: a constant times 1,598 again.
- pac: When some rule is perfect, half the tolerance costs about twice the labels.
  Here: between a constant times 80 and a constant times 120.
- all: The labels a class needs grow with its VC dimension plus the log of one over the failure chance, divided by the tolerance squared, or roughly by the tolerance when some rule is perfect.
  Here: shapes, not label counts, because the constants are unknown.
:::

The proof of these bounds needs tools we don’t have yet. Later on.

One caution about scope: this is about yes/no labels and the 0-1 loss. Some other problems have similar theorems, such as regression with the absolute or squared loss. But not all: there are problems that can be learned without uniform convergence, and problems where ERM fails while another learner succeeds.
:::

## How many labels, then?

So thresholds are learnable. “Lovely,” says the reviewer. “How many labels?” And the theorem goes a bit quiet, because its constants are unknown. For your teammate’s filter you can get a real number, by hand.

::: guess
Target: true risk at most 5%, with probability at least 95%. The 64-bit trick asked for 948 labels. How many can an argument that never counts rules get by with?

- About 948: It would be a sad coincidence. The 948 was mostly the 64 bits talking.
+ Fewer than 100: Yes. 74.
- No finite number: That’s the fate of the unions, not of thresholds.

---

74 labels. Here’s why so few.
:::

Put the true cut-off, the one your users carry in their heads, at \(t^\star\) (“t star”). We assume there is one (that’s lesson 3’s **realizability**: some rule in the class is perfect), and that the mail is scored smoothly enough that no single score has a probability of its own.

The rest is as before. \(\mathcal D\) is how mail really arrives, the training sequence \(S\) is your \(m\) labelled messages, each drawn from \(\mathcal D\) independently of the others, and ERM hands back a rule \(h_S\) with the fewest mistakes on \(S\).

Now mark a strip of scores just left of \(t^\star\), wide enough that a share \(\varepsilon\) of all mail lands in it. Mark another just right of it.

[[diagram:strips]]

The whole trick is in the picture. **If your labelled mail has at least one message in each strip, the learned cut-off is trapped between them.** It can still be a bit off, but every message it gets wrong lies inside one strip, and a strip holds only \(\varepsilon\) of the mail. So the only way to fail is for a strip to get no label at all, and that becomes very unlikely very fast.

**Claim (thresholds are PAC learnable).** Assume that the true labelling is \(h_{t^\star}(x) = \mathbb 1[x > t^\star]\) and that no single score has positive probability, and let \(\varepsilon, \delta \in (0, 1)\). Then every ERM learner for thresholds, given \(m \ge \log(2/\delta)/\varepsilon\) examples, returns a rule \(h_S\) with \(L_{\mathcal D}(h_S) \le \varepsilon\) with probability at least \(1 - \delta\).

Here’s that number of labels, piece by piece.

::: formula
\[ \part{m}{m} \ge \frac{\part{log}{\log(\part{two}{2}/\part{delta}{\delta})}}{\part{eps}{\varepsilon}} \]

```python
from math import ceil, log

for eps, delta in ((0.1, 0.1), (0.05, 0.05)):
    <<m|m>> = ceil(<<log|log(<<two|2>> / <<delta|delta>>)>> / <<eps|eps>>)
    print(m)
```

```text
30
74
```

- two: One for each strip that could stay empty. It sits where the size of the list used to sit.
  Here: 2, although there are infinitely many thresholds.
- delta: The failure chance you put up with.
  Here: 0.1, then 0.05.
- log: The natural logarithm again.
  Here: \(\log 20 \approx 3.00\), then \(\log 40 \approx 3.69\).
- eps: The true risk you put up with. It’s also the share of mail in each strip.
  Here: 0.1, then 0.05.
- m: Round up to a whole label.
  Here: 30, then 74.
- all: When the truth is a threshold, about \(\log(2/\delta)/\varepsilon\) labels are enough, whichever threshold agreeing with them all you pick.
  Here: an infinite class, priced like a list of two rules.
:::

So the **sample complexity** \(m_{\mathcal H_{\mathrm{thr}}}(\varepsilon, \delta)\), the number of labels the class needs, is at most \(\lceil \log(2/\delta)/\varepsilon \rceil\), where \(\lceil \cdot \rceil\) rounds up.

Your teammate’s pull request gets a certificate: 74 labels for 5% and 95%. The reviewer signs.

::: fold The full proof, in five steps
*Proof.* The notation \((a, b]\) means every score above \(a\) and up to \(b\), with \(b\) included and \(a\) not.

::: steps
**The strips.** Choose \(a_0 < t^\star\) so that a share \(\varepsilon\) of the mail has its score in \((a_0, t^\star]\), and \(a_1 > t^\star\) so that a share \(\varepsilon\) lands in \((t^\star, a_1]\). If all the mail on one side amounts to \(\varepsilon\) or less, set \(a_0 = -\infty\), or \(a_1 = +\infty\).
Why: no single score has positive probability, so the share of \((a, t^\star]\) grows without jumps as \(a\) slides left.

**What ERM can return.** Let \(b_0\) be the largest score among the keep examples (\(-\infty\) if there are none) and \(b_1\) the smallest among the junk ones (\(+\infty\) if none). ERM returns an \(h_t\) with \(b_0 \le t < b_1\).
Why: \(h_{t^\star}\) makes no mistakes on \(S\), so the fewest mistakes is zero, and \(h_t\) makes none exactly when every keep score is at most \(t\) and every junk score is above it.

**Where it can be wrong.** \(h_t\) disagrees with the truth only between \(t\) and \(t^\star\).
Why: elsewhere both cut-offs are on the same side of the score.

**Two examples are enough.** If \(S\) has an example in each strip, then \(a_0 < b_0 \le t\) and \(t < b_1 \le a_1\), so the disagreement stays inside one strip and \(L_{\mathcal D}(h_S) \le \varepsilon\). A side set to infinity needs no example.
Why: an example in the left strip is a keep, one in the right strip is junk.

**An empty strip is rare.** One message misses a given strip with probability \(1 - \varepsilon\), so all \(m\) independent ones miss it with probability \((1 - \varepsilon)^m \le e^{-\varepsilon m}\). Two strips, so at most twice that, and \(2 e^{-\varepsilon m} \le \delta\) exactly when \(m \ge \log(2/\delta)/\varepsilon\). \(\blacksquare\)
Why: \(1 - \varepsilon \le e^{-\varepsilon}\) from lesson 2, and the union bound: the chance of either of two bad events is at most the sum of their chances.
:::

The last step in one line:

::: formula
\[ \part{chance}{\mathbb P_{\part{draw}{S \sim \mathcal D^m}}\left[ \part{bad}{L_{\mathcal D}(h_S) > \varepsilon} \right]} \le \part{two}{2}\, \part{one}{e^{-\varepsilon m}} \]

```python
from math import exp

eps, m = 0.1, 30
<<one|one_strip = exp(-eps * m)>>
<<chance|ceiling>> = <<two|2 *>> one_strip
print(round(one_strip, 4), round(ceiling, 4))
```

```text
0.0498 0.0996
```

- bad (no code): The bad event: the rule you got is worse than you tolerate.
  Here: wrong on more than 10% of the mail.
- draw (no code): The luck is in the training sequence, \(m\) messages drawn independently from \(\mathcal D\).
  Here: your 30 labels.
- one: A ceiling on the chance that one given strip stays empty. \(e \approx 2.718\).
  Here: about 5% (the exact value is \(0.9^{30} \approx 0.042\)).
- two: Either strip could be the empty one.
  Here: twice the 5%.
- chance: The chance of an unlucky training sequence is at most this.
  Here: just under \(\delta = 10\%\).
- all: You fail at most as often as twice the chance that one strip stays empty.
  Here: 9.96% at most.
:::
:::

::: fold Watch the worst learner try to break it
Among all the thresholds that agree with the labels, this learner always takes the one with the largest true risk. Here \(t^\star = 0.6\), scores are uniform and \(\varepsilon = \delta = 0.1\).

```python
import math
import random

eps, delta, t_star = 0.1, 0.1, 0.6
m = math.ceil(math.log(2 / delta) / eps)

def worst_risk(S):
    b0 = max([x for x, y in S if y == 0], default=0.0)
    b1 = min([x for x, y in S if y == 1], default=1.0)
    return max(t_star - b0, b1 - t_star)

rng, trials, fails = random.Random(0), 100_000, 0
for _ in range(trials):
    xs = [rng.random() for _ in range(m)]
    fails += worst_risk([(x, int(x > t_star)) for x in xs]) > eps
print(m, fails / trials)
```

It prints `30 0.08507`. Even the most unlucky choice fails about 8.5% of the time (the exact figure is \(2(0.9)^{30} - 0.8^{30} \approx 8.35\%\)), under the promised 10%.
:::

::: /guess

## The newsletters take the top

A week before launch, marketing starts sending the company’s own newsletters. They’re stuffed with links and the word “FREE”, the scoring service gives them the highest scores of all, and your users **keep** them.

Junk is no longer everything above a line. It’s a band, \([a^\star, b^\star]\), with harmless newsletters sitting above it. Your manager stops by. “160 labels,” she says. “By Friday.”

The reviewer’s terms haven’t moved: true risk at most 5%, **certified** with 95% confidence. Certified means proved before you look, not observed in one lucky run. You have three classes to choose from:

- **Thresholds**, VC dimension 1, the ones you just certified.
- **Intervals**, VC dimension 2.
- **Unions of intervals**, which can express any pattern of bands marketing could invent. VC dimension infinite.

Pick one, pick how many labels, and ship. The lab shows you, before you train, whether your choice carries a certificate. You may lose a round first. That’s allowed.

[[lab-act2]]

Why 148? The **unions** had no certificate at any budget: they can label any messages any way. **Thresholds** have one, but it starts with “if the truth is a threshold”, and this week it isn’t. **Intervals** can say the truth, and their VC dimension is finite, so some number of labels had to work.

Your learner takes the **tightest interval**, from the lowest junk score it saw to the highest, so it never calls a keep message junk. It can only miss junk at the two ends. Put a strip at each end. If both get a junk example, everything missed fits inside the strips. The two have to share your 5%, so each gets \(\varepsilon/2\), and a strip half as wide needs twice as many labels to be hit. Twice 74: 148.

[[diagram:ends]]

Two tools did two jobs here. **When the class can say the truth, the VC dimension says whether some budget works, and a direct argument then found the number.** The general theorem couldn’t: it keeps its constants to itself, and the ones its proof can deliver are far too generous for a budget of 160.

## Recap

::: recap
- What a class can **do** on \(m\) messages matters, not how many rules it has. \(\mathcal H_C\) lists its labellings, and it **shatters** \(C\) when it makes all \(2^{|C|}\).
- The **VC dimension** is the largest size it can shatter: thresholds 1, intervals 2, unions of intervals infinite.
- **Fundamental theorem** (yes/no labels, 0-1 loss): finite VC dimension, PAC learnability, agnostic PAC learnability, learning by ERM and uniform convergence are one property. One arrow is still owed.
- On the score line: 74 labels certify a threshold and 148 an interval, at 5% and 95%.
:::

## The next bug

The newsletters stay in the inbox (a tightest interval never calls a keep message junk), nearly all the junk goes to its folder, and the reviewer has signed twice. Look at what that signature leans on, though. The 148 came from two strips, and the strips need every label to be **right**: one honest junk example near each end pins the interval down.

Then the product team puts a junk button in every inbox. Labels used to cost somebody’s afternoon. Now five million clicks pour in every week, for free. Clicks are careless, though, and about one in twenty is wrong. One sleepy junk click on a newsletter at 0.97 stretches your tightest interval all the way up to 0.97. With five million clicks, no interval agrees with all of them, and the strips have nothing to say.

The fundamental theorem says a finite VC dimension is enough even now, for ERM on noisy labels. But only through the one arrow you took on trust. Is it true? And how many careless clicks does it take?

## Still not tired?

The clicks can wait. Below are extra helpings, in any order.

::: fold The interval certificate, stated and proved
**Claim (intervals, tightest-interval learner).** Assume the truth is an interval \([a^\star, b^\star]\) and no single score has positive probability. Then the tightest-interval learner, given \(m \ge 2\log(2/\delta)/\varepsilon\) examples, has \(L_{\mathcal D}(h_S) \le \varepsilon\) with probability at least \(1 - \delta\).

::: formula
\[ \part{m}{m} \ge \frac{\part{double}{2} \part{log}{\log(2/\delta)}}{\part{eps}{\varepsilon}} \]

```python
from math import ceil, log

eps = delta = 0.05
<<m|m>> = ceil(<<double|2 *>> <<log|log(2 / delta)>> / <<eps|eps>>)
print(m)
```

```text
148
```

- log: The same logarithm as for thresholds, with the same “2” for two strips that could stay empty.
  Here: \(\log 40 \approx 3.69\).
- eps: The true risk you put up with, for both ends together.
  Here: 0.05.
- double: Each strip holds only \(\varepsilon/2\), and dividing by half of \(\varepsilon\) is the same as doubling.
  Here: twice the threshold’s bill.
- m: Round up.
  Here: \(2 \times 3.69 / 0.05 \approx 147.6\), so 148.
- all: The interval certificate costs twice the threshold’s.
  Here: 148, with 12 to spare.
:::

*Proof.* The learner returns \([x_{\min}, x_{\max}]\), the smallest and largest junk scores in \(S\), or, if there are none, an interval \([a, a]\) that holds no example (and so, no single score having probability, no mail). The junk scores lie inside \([a^\star, b^\star]\), so it errs only on true junk that it leaves out. Write \(\mathcal D(I)\) for the share of mail whose score lands in \(I\), and \([a, x)\) for “from \(a\) up to but not including \(x\)”. When there is junk in \(S\):

::: formula
\[ \part{risk}{L_{\mathcal D}(h_S)} = \part{left}{\mathcal D([a^\star, x_{\min}))} + \part{right}{\mathcal D((x_{\max}, b^\star])} \]

```python
a, b = 0.55, 0.9
junk = [0.57, 0.66, 0.81, 0.88]
<<left|below = min(junk) - a>>
<<right|above = b - max(junk)>>
<<risk|risk = below + above>>
print(round(below, 2), round(above, 2), round(risk, 2))
```

```text
0.02 0.02 0.04
```

- left: The junk below the lowest junk you saw. With uniform scores, a strip’s share is its width.
  Here: from 0.55 to 0.57.
- right: The junk above the highest.
  Here: from 0.88 to 0.9.
- risk: Everything the learner gets wrong.
  Here: 4% of the mail.
- all: The tightest interval errs only at its two ends.
  Here: 0.02 plus 0.02.
:::

If \(\mathcal D([a^\star, b^\star]) \le \varepsilon\), even the empty answer has risk at most \(\varepsilon\). Otherwise take strips \([a^\star, a']\) and \([b', b^\star]\) at the two ends, each with share exactly \(\varepsilon/2\). They don’t overlap, since the whole band holds more than \(\varepsilon\). An example in the left strip is junk, so \(x_{\min} \le a'\) and the left error is at most \(\varepsilon/2\). The same holds on the right. So failing needs an empty strip. Each is empty with probability \((1 - \varepsilon/2)^m \le e^{-\varepsilon m/2}\), and the union bound gives \(\mathbb P[L_{\mathcal D}(h_S) > \varepsilon] \le 2e^{-\varepsilon m/2}\), which is at most \(\delta\) once \(m \ge 2\log(2/\delta)/\varepsilon\). \(\blacksquare\)

Python can try it on a hundred thousand batches.

```python
from math import ceil, log
import random

eps = delta = 0.05
m = ceil(2 * log(2 / delta) / eps)
a, b = 0.55, 0.9

def tightest_risk(xs):
    junk = [x for x in xs if a <= x <= b]
    if not junk:
        return b - a
    return (min(junk) - a) + (b - max(junk))

rng = random.Random(0)
runs = [tightest_risk([rng.random() for _ in range(m)])
        for _ in range(100_000)]
print(m, sum(r > eps for r in runs) / len(runs))
```

It prints `148 0.00433`. The certificate promises to fail at most 5% of the time, and here it fails 0.4% of the time. A ceiling, and a roomy one.
:::

### Concept check

Write down an answer with a reason before you open one.

**1. Two shy rules, and a short leash.** (a) A class has just two rules: always keep, and always junk. What is its VC dimension? (b) Now take thresholds \(\mathbb 1[x > t]\) on scores in \([0, 1]\), with \(t\) allowed only in \([0, 1]\). Which single points does this class shatter, and what is its VC dimension?

::: fold Check your answer to question 1
(a) On one point both labels occur, so it’s shattered. On two points only \((0,0)\) and \((1,1)\) occur, so no pair is. VC dimension 1, which equals \(\log_2 2\).

(b) The point 0 is **not** shattered: \(0 > t\) is false for every \(t \ge 0\). Every point \(c\) with \(0 < c \le 1\) is: \(t = 0\) says junk and \(t = c\) says keep. No pair is shattered, as before. So the dimension is still 1. One shattered set is enough for the lower half.
:::

**2. Two bands.** Let a rule say junk when the score lies in one of **at most two** intervals. Find the VC dimension, with both halves of the proof.

::: fold Check your answer to question 2
It’s 4. Any 4 points: along the line, the junk ones form at most two runs, and one interval per run does it. Any 5 points \(c_1 < \dots < c_5\): ask for \((1,0,1,0,1)\). Those are three runs. An interval that covers two junk points covers the keep point between them, so two intervals can’t cover three separate runs.
:::

### What people get wrong

**“An infinite class can’t be learned.”** Thresholds are infinite, and when the truth is a threshold 74 labels certify them at \(\varepsilon = \delta = 0.05\).

**“For VC dimension at least \(d\), every set of \(d\) points must be shattered.”** One is enough. “Every” belongs to the other half, where all sets of \(d + 1\) points must fail.

**“A bigger class is safer.”** The unions can express any pattern of bands marketing could invent, and certify none of them.

### ERM on the score line

Real labels are sometimes wrong, so no rule may fit them all. ERM still means “fewest training mistakes”, and on the score line it’s fast.

::: fold Pseudocode and what it costs
Each takes a training sequence \(S\) of \(m\) examples \((x_i, y_i)\).

```
ERM-Threshold(S):
  group S by score, sorted ascending: (x, junk count, keep count)
  t ← -∞;  errors ← number of keep examples;  best ← errors
  for each group (x, j, k) in order:
    errors ← errors + j - k
    if errors < best: best ← errors;  t ← x
  return h_t, best

ERM-Interval(S):
  group S by score, sorted ascending: (x, junk count, keep count)
  best_gain ← 0;  best ← empty interval
  run_gain ← 0;  run_start ← none
  for each group (x, j, k) in order:
    w ← j - k
    if run_start is none or run_gain ≤ 0:
      run_gain ← w;  run_start ← x
    else:
      run_gain ← run_gain + w
    if run_gain > best_gain:
      best_gain ← run_gain;  best ← [run_start, x]
  return best, (number of junk examples) - best_gain
```

**ERM-Threshold** starts below every score, where every keep example is a mistake, and slides up one score at a time. Passing a group turns its junk into mistakes and its keeps into right answers, so the count changes by \(j - k\). Equal scores go together, because no threshold can separate them.

**ERM-Interval** counts differently. An interval errs on the junk outside it and the keeps inside it, so its mistakes are (all junk) minus (junk inside minus keep inside). Give each group the weight \(j - k\) and find the run of neighbouring groups with the largest total, or nothing if every run is negative. That’s the classic maximum-subarray scan.

Recall \(O(\cdot)\) from lesson 2: growth at most a constant times what’s inside. Both take \(O(m \log m)\) time to sort and \(O(m)\) to scan, in \(O(m)\) space. When some interval is perfect, the tightest interval does the job in \(O(m)\) without sorting. Lesson 2’s brute force costs \(O(m |\mathcal H|)\). Here the class is infinite and the scan still finishes, for the same reason the theory works: only \(O(m^2)\) different labellings exist on your scores.
:::

::: fold Build it yourself
Only the standard library.

```python
import random

S = [(0.05, 0), (0.12, 0), (0.20, 0), (0.33, 0), (0.41, 1),
     (0.47, 0), (0.52, 1), (0.58, 1), (0.63, 1), (0.70, 1),
     (0.74, 0), (0.81, 1), (0.88, 1), (0.95, 0)]

def erm_threshold(S): ...
def erm_interval(S): ...

def errors(h, S):
    return sum(h(x) != y for x, y in S)

def brute_threshold(S):
    ts = [-1.0] + [x for x, _ in S]
    return min(errors(lambda x: x > t, S) for t in ts)

def brute_interval(S):
    xs = [x for x, _ in S]
    hs = [lambda x: False] + [lambda x, a=a, b=b: a <= x <= b
                              for a in xs for b in xs if a <= b]
    return min(errors(h, S) for h in hs)

if __name__ == "__main__":
    t, e = erm_threshold(S)
    assert e == 3 == errors(lambda x: x > t, S)
    (a, b), e = erm_interval(S)
    assert e == 2 == errors(lambda x: a <= x <= b, S)
    rng = random.Random(0)
    for _ in range(2000):
        R = [(round(rng.random(), 1), rng.randint(0, 1))
             for _ in range(rng.randint(1, 25))]
        assert erm_threshold(R)[1] == brute_threshold(R)
        assert erm_interval(R)[1] == brute_interval(R)
```

1. Implement `erm_threshold`, returning `(t, mistakes)`, and `erm_interval`, returning `((a, b), mistakes)`, or `(None, mistakes)` for the empty interval. Make both run in \(O(m \log m)\). The random tests round scores to one decimal on purpose, so ties are common.
2. Why is it enough for the brute-force versions to try only the training scores as ends?
3. Measure, over 10,000 random training sequences of 148 uniform scores with true interval \([0.55, 0.9]\), how often the tightest interval’s true risk exceeds 0.05.
:::

::: fold Build it yourself: one solution and the answers
```python
import random
from itertools import groupby

def groups(S):
    for x, g in groupby(sorted(S), key=lambda e: e[0]):
        ys = [y for _, y in g]
        yield x, sum(ys), len(ys) - sum(ys)

def erm_threshold(S):
    errors = sum(1 - y for _, y in S)
    best, t = errors, -1.0
    for x, j, k in groups(S):
        errors += j - k
        if errors < best:
            best, t = errors, x
    return t, best

def erm_interval(S):
    gain, best, run, start = 0, None, 0, None
    for x, j, k in groups(S):
        if start is None or run <= 0:
            run, start = j - k, x
        else:
            run += j - k
        if run > gain:
            gain, best = run, (start, x)
    return best, sum(y for _, y in S) - gain

def risk(xs, a=0.55, b=0.9):
    junk = [x for x in xs if a <= x <= b]
    return (min(junk) - a) + (b - max(junk)) if junk else b - a

rng = random.Random(1)
bad = sum(risk([rng.random() for _ in range(148)]) > 0.05
          for _ in range(10_000))
print(bad / 10_000)
```

It prints `0.0056`. For task 2: moving an end between two neighbouring scores changes no label on \(S\), so every labelling an interval can make is already made with its ends on training scores. The empty interval is added by hand.
:::

### Problems

::: pencil
**Boxes in more dimensions.** A message now carries \(n\) scores, and a box rule says junk when every score lies in its own range. Show that the VC dimension of these boxes is \(2n\).

:::: answer Check your answer
**Lower half.** Take the \(2n\) points with one coordinate \(+1\) or \(-1\) and the others 0. Each sticks out in its own direction, so for any choice of junk points, shrink the box \([-1, 1]^n\) on the faces of the others: an excluded \(+1\) on axis \(i\) gets upper limit 0 there, an excluded \(-1\) gets lower limit 0. With no junk, use a box far away.

**Upper half.** Take any \(2n + 1\) points. For each axis pick a point with the smallest and one with the largest coordinate. That’s at most \(2n\) picked, so one point is left. A box holding all the picked ones spans the whole range of every axis, so it holds the leftover too.
::::
:::

::: pencil
**Signed intervals.** A signed interval has ends \(a \le b\) and a sign \(s \in \{0, 1\}\): label \(s\) inside \([a, b]\) and \(1 - s\) outside. Find the VC dimension of this class, with both halves of the proof.

:::: answer Check your answer
It’s 3. Along sorted points, a signed interval gives one run of \(s\) surrounded by \(1 - s\), so the label changes at most twice. On 3 points every one of the 8 labellings changes at most twice, and each is such a shape, so they are all made: shattered. On any 4 sorted points, \((1,0,1,0)\) changes three times, so no 4 points are shattered.
::::
:::
