# Hard-SVM and the Margin

## Give the lunch some room

Your colleague’s complaint from the end of lesson 14b comes with an example. On a quiet week the labelled mail could be split perfectly by a line, and yet the line ran so close to some messages that one added word flipped them. Here’s the message.

Monday: “free lunch at the meeting, meeting room 4”. It lands in everyone’s inbox, as it should. Tuesday: somebody sends it again as “free lunch and free parking at the meeting, meeting room 4”, and the filter files it under junk. One more “free”. Facilities writes in, not even annoyed this time, just puzzled.

So you pull up the training mail. To keep things small enough to draw, the filter counts two words only, as in lesson 9a: \(x_1\) is how often “free” appears, \(x_2\) how often “meeting” does. Junk is \(+1\), keep is \(-1\).

| | \(x_1\) | \(x_2\) | label | gist |
|---|---|---|---|---|
| A | 5 | 2 | junk | FREE ×5, meetings |
| B | 3 | 0 | junk | FREE gift, delivery |
| C | 4 | 1 | junk | free phone and case |
| D | 4 | 0 | junk | free prize, cruise |
| E | 0 | 0 | keep | see you tomorrow |
| F | 0 | 1 | keep | meeting moved |
| G | 1 | 2 | keep | the lunch invitation |
| H | 1 | 3 | keep | pizza after meeting |

On a week like this the retraining job takes the shortcut of lesson 9a: it runs the **Perceptron**, which stops at the first line that makes no training mistakes. Operations loves it, because of the mistake bound: once you have one line that separates, you know how long the job can take at most. On these eight it stops at the line \(4x_1 - x_2 - 3 = 0\), and every message is on its correct side.

::: fold Where that line came from: the Perceptron run
As in lesson 9a, glue a 1 onto each message, so the weights are \((b, w_1, w_2)\) with the bias term \(b\) first. Start from zeros. Take the first message in table order that’s wrong (a score of exactly 0 counts as wrong), add \(y_i \mathbf x_i\), and repeat.

```python
S = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
     ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1)]
score = lambda w, x: w[0] + w[1] * x[0] + w[2] * x[1]
w, updates = [0, 0, 0], ""
while True:
    bad = [i for i, (x, y) in enumerate(S)
           if y * score(w, x) <= 0]
    if not bad:
        break
    x, y = S[bad[0]]
    w = [w[0] + y, w[1] + y * x[0], w[2] + y * x[1]]
    updates += "ABCDEFGH"[bad[0]]
print(w, updates)
```

It prints `[-3, 4, -1] AEEFG`: five updates, on A, E twice, F and G.
:::

[[diagram:graze]]

There’s the lunch, G, with the line passing a hair away. And it isn’t alone. Add one “free” to E (“see you tomorrow, free for coffee?”) or to H (“free pizza and free drinks after the meeting”) and they go to junk too.

::: talk
**Accuracy:** Eight out of eight. What exactly is the complaint?

**Margin:** The lunch. It made it by a sliver.

**Accuracy:** It made it. There’s no partial credit.

**Margin:** Tomorrow’s lunch has one more “free” in it. That’s a whole step, and you left it about a quarter of one.

**Accuracy:** Messages I’ve never seen aren’t my department.

**Margin:** It’s the only department the users have.
:::

The learner did what we asked: it found a consistent halfspace. The trouble is that there are infinitely many of those, some roomy and some grazing, and the Perceptron returns whichever one its updates happen to land on. **So which one *should* a learner return?**

## Pave the widest street

Forget formulas for a minute and use your hands. Picture a street between the two kinds of mail. Its center line is the filter’s line, and it reaches the same distance out on both sides, until the first message stops it. Junk lives on one bank, keep on the other, and nobody lives on the road.

Drag the two round handles and make the street as wide as you can.

[[lab]]

What you’ve been widening has a name. The **margin** of a line that separates the mail is the distance from the line to the closest training message. The street is two margins wide. A wide margin means every message has room to change a little without crossing over.

## Why no street can be wider

Look at who touches the curbs on the widest street: B on the junk bank, E and G on the keep bank. Those three can settle the question for every line at once, the ones you never tried included. Step through the picture as you read.

[[diagram:margin-band]]

**The string.** Stretch a string straight from E, at \((0, 0)\), to G, at \((1, 2)\). Now take any street that separates the mail. A curb is straight, so if both ends of a string are on the keep bank, all of the string is.

**The ruler.** B, at \((3, 0)\), is on the junk bank. To get from B to any point of that string you have to cross the whole street. So no street is wider than the shortest way from B to the string.

**Where it lands.** A way from B that meets the string at a right angle is the shortest there is, because any slanted way is the long side of a right triangle. Here there is one, three fifths of the way from E to G, at \((0.6, 1.2)\). From there to B you go 2.4 across and 1.2 down, while the string goes 1 across and 2 up, and \(2.4 \cdot 1 + (-1.2) \cdot 2 = 0\): a right angle. Pythagoras gives the length of the ruler, \(\sqrt{2.4^2 + 1.2^2} = \sqrt{7.2} \approx 2.683\).

**The verdict.** No street that separates this mail is wider than 2.683, so no line has a margin above half of that, **1.342**. And one line gets there: \(2x_1 - x_2 - 3 = 0\), with B, E and G on its curbs.

So the argument has two halves: a street of one width, and a proof that none is wider. Both are read off the messages on its edges. Keep those three in mind: later on they get a name.

And the Perceptron? Maybe it was just unlucky with the order of the table.

::: guess
The Perceptron can scan eight messages in 40,320 different orders, and each order may end on a different line. Over all of them, what’s the widest margin it ever leaves?

- About 0.2, like ours: Ours is one of the grazing ones, but some orders do better.
+ About 0.8: Yes. The best order leaves 0.832.
- As wide as the widest street there is: Not one order gets there. Nothing in the Perceptron pushes on once every message is right.

---

The widest it ever leaves is 0.832, the narrowest 0.200, the average 0.377, and about 79% of orders leave less than 0.5. Reshuffling won’t get you there. You need a learner that *asks* for room.
:::

::: fold Check all 40,320 orders yourself
```python
import itertools
import math

S = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
     ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1)]

def perceptron(seq):
    w = [0, 0, 0]
    while True:
        for (a, b), y in seq:
            if y * (w[0] + w[1] * a + w[2] * b) <= 0:
                w = [w[0] + y, w[1] + y * a, w[2] + y * b]
                break
        else:
            return tuple(w)

def margin(w):
    low = min(y * (w[0] + w[1] * a + w[2] * b)
              for (a, b), y in S)
    return low / math.hypot(w[1], w[2])

m = [margin(perceptron(order))
     for order in itertools.permutations(S)]
print(len(m), round(min(m), 3), round(max(m), 3))
print(round(sum(m) / len(m), 3),
      round(sum(v < 0.5 for v in m) / len(m), 2))
```

It prints `40320 0.2 0.832`, then `0.377 0.79`.
:::

## How far is a message from a line?

Your eyes found the closest message. A machine has only numbers, so let’s do one message by hand: G, the lunch, under the Perceptron’s line \(4x_1 - x_2 - 3 = 0\).

Plug G, \((1, 2)\), into the left side: \(4 \cdot 1 - 1 \cdot 2 - 3 = -1\). That’s lesson 9a’s **score**. It’s negative, so the filter says keep.

A score isn’t a distance yet. The **distance** from a message to a line is the length of the shortest way there, and the shortest way goes straight at the line, at a right angle. That direction is \((4, -1)\), the two weights themselves. Walk one unit of length that way and the score changes by the length of \((4, -1)\), which is \(\sqrt{4^2 + 1^2} = \sqrt{17} \approx 4.123\). So to make up a score of 1 you walk \(1/4.123 \approx 0.243\). There’s the sliver.

[[diagram:distance]]

Now the names, all of them things you just used. The two weights form the **weight vector** \(\mathbf w = (4, -1)\), and \(b = -3\) is the **bias term**. A **halfspace** is such a pair \((\mathbf w, b)\): it computes the score \(\langle \mathbf w, \mathbf x \rangle + b\) (the angle brackets mean multiply matching entries and add up) and answers with its sign. \(\|\mathbf w\|\) is the length of \(\mathbf w\). The messages that score exactly 0 form the boundary, a **hyperplane**: a line with two words, a flat sheet with three.

**Claim (distance to a hyperplane).** For any \(\mathbf w \neq \mathbf 0\), the distance between \(\mathbf x\) and the hyperplane of \((\mathbf w, b)\) is the score without its sign, divided by the length of \(\mathbf w\):

::: formula
\[ \part{dist}{\operatorname{dist}(\mathbf x, (\mathbf w, b))} = \frac{ \part{abs}{|\part{score}{\langle \mathbf w, \mathbf x \rangle + b}|} }{ \part{norm}{\|\mathbf w\|} }. \]

```python
import math

w, b, x = (4, -1), -3, (1, 2)
<<score|score = w[0] * x[0] + w[1] * x[1] + b>>
<<norm|norm = math.sqrt(w[0] ** 2 + w[1] ** 2)>>
<<dist|dist>> = <<abs|abs(score)>> / norm
print(score, round(norm, 3), round(dist, 4))
```

```text
-1 4.123 0.2425
```

- score: The number the filter already computes.
  Here: \(-1\) for G.
- abs: The bars drop the sign. Distance doesn’t care which bank you’re on.
  Here: 1.
- norm: The length of the weight vector.
  Here: \(\sqrt{16 + 1} = \sqrt{17} \approx 4.123\).
- dist: The distance to the line.
  Here: \(1/4.123 \approx 0.2425\).
- all: Score, drop the sign, divide by the length of the weights.
  Here: `-1 4.123 0.2425`.
:::

The division matters. Ten times the numbers, \((40, -10)\) and \(-30\), give the same line with scores ten times bigger, and dividing by the length undoes it. We’re free to rescale, and the handy choice is \(\|\mathbf w\| = 1\), a **unit** vector: then the distance is simply \(|\langle \mathbf w, \mathbf x \rangle + b|\).

::: romanesco
Only the word weights go into that length. \(b\) slides the line: it doesn’t turn it or stretch the ruler. Lesson 9a measured with the 1 glued on, so \(b\) was in its length, and it warned you not to use a ruler on the picture. Today we do want the ruler.
:::

::: fold The distance as a smallest length, and why the claim is true
Written out, the distance is the smallest of the lengths to all the points of the hyperplane.

::: formula
\[ \part{dist}{\operatorname{dist}(\mathbf x, (\mathbf w, b))} = \part{min}{\min} \{ \part{length}{\|\mathbf x - \mathbf v\|} \; : \; \part{online}{\langle \mathbf w, \mathbf v \rangle + b = 0} \}. \]

```python
import math

w, b, x = (4, -1), -3, (1, 2)
<<online|line = [(t / 1000, 4 * t / 1000 - 3)>>
        <<online|for t in range(-5000, 5001)]>>
<<length|lengths = [math.dist(x, v) for v in line]>>
<<dist|dist>> = <<min|min(lengths)>>
print(round(dist, 4))
```

```text
0.2425
```

- online: The \(\mathbf v\) are the points of the boundary: score exactly 0. Read the colon as “such that”.
  Here: the points \((v_1, 4v_1 - 3)\). The program takes 10,001 of them on a fine grid. The math takes all of them.
- length: \(\mathbf x - \mathbf v\) is the arrow from such a point to the message, and the double bars give its length.
  Here: from \((1, 1)\), for instance, G is 1 away.
- min: Keep the smallest of all those lengths.
  Here: some point of the line is closer than every other.
- dist: That smallest length is the distance.
  Here: 0.2425, as the claim said.
- all: How far the message is from the nearest point of the line.
  Here: `0.2425`.
:::

*Proof.* Take \(\|\mathbf w\| = 1\) and let \(s = \langle \mathbf w, \mathbf x \rangle + b\).

::: steps
**A point of the hyperplane at distance \(|s|\).** Let \(\mathbf v = \mathbf x - s \mathbf w\). Its score is \(\langle \mathbf w, \mathbf x \rangle - s \|\mathbf w\|^2 + b = s - s = 0\). And \(\|\mathbf x - \mathbf v\| = \|s \mathbf w\| = |s|\).
Why: the inner product is linear and \(\langle \mathbf w, \mathbf w \rangle = \|\mathbf w\|^2 = 1\), so stepping back along \(\mathbf w\) by your own score lowers the score by exactly that much.

**No point of the hyperplane is closer.** Take any \(\mathbf u\) with score 0. Then \(\|\mathbf x - \mathbf u\|^2 = \|\mathbf x - \mathbf v\|^2 + \|\mathbf v - \mathbf u\|^2 + 2 \langle \mathbf x - \mathbf v, \mathbf v - \mathbf u \rangle\). The last term is \(2s (\langle \mathbf w, \mathbf v \rangle - \langle \mathbf w, \mathbf u \rangle) = 2s(-b - (-b)) = 0\). So \(\|\mathbf x - \mathbf u\|^2 \ge \|\mathbf x - \mathbf v\|^2 = s^2\). \(\blacksquare\)
Why: the first line is the vector form of \((a + c)^2\), the arrow \(\mathbf x - \mathbf v\) is \(s\mathbf w\), and both \(\mathbf v\) and \(\mathbf u\) have score 0. What we drop, \(\|\mathbf v - \mathbf u\|^2\), is never negative.
:::

For a \(\mathbf w\) of any other nonzero length, divide \(\mathbf w\) and \(b\) by \(\|\mathbf w\|\). The hyperplane stays put, and the unit case applies.
:::

::: pencil
How far is H, the pizza message \((1, 3)\), from the widest line, \(2x_1 - x_2 - 3 = 0\)?

:::: answer Check your answer
The score is \(2 - 3 - 3 = -4\), and \(\|\mathbf w\| = \sqrt{4 + 1} = \sqrt 5\). So the distance is \(4/\sqrt5 \approx 1.789\). Farther than the margin of 1.342, as it should be: H doesn’t touch the curb.
::::
:::

## A margin is a safety distance

Back to Tuesday. An **edit** is an arrow \(\mathbf e\) added to a message. One more “free” is the arrow \((1, 0)\): it carries G from \((1, 2)\) to \((2, 2)\). Its length \(\|\mathbf e\|\) says how big the edit is, and adding or removing one word has length exactly 1.

One more piece of notation. Multiply the score by the label, \(y (\langle \mathbf w, \mathbf x \rangle + b)\), and you get lesson 9a’s **signed score**: positive exactly when the message is on its correct side. With a unit \(\mathbf w\), it’s the distance to the line, with a minus sign if you’re on the wrong side.

**Claim (a margin is a safety distance).** Let \((\mathbf w, b)\) with \(\|\mathbf w\| = 1\) separate the training messages with margin \(\gamma > 0\). Then for every training message \((\mathbf x_i, y_i)\) and every edit \(\mathbf e\),

::: formula
\[ \part{after}{y_i (\langle \mathbf w, \part{edited}{\mathbf x_i + \mathbf e} \rangle + b)} \ge \part{floor}{\part{gamma}{\gamma} - \part{length}{\|\mathbf e\|}}. \]

```python
import math

w = (2 / math.sqrt(5), -1 / math.sqrt(5))
b = -3 / math.sqrt(5)
x, y, e = (1, 2), -1, (1, 0)
<<gamma|gamma = 3 / math.sqrt(5)>>
<<edited|edited = (x[0] + e[0], x[1] + e[1])>>
<<after|after = y * (w[0] * edited[0] + w[1] * edited[1] + b)>>
<<length|length = math.hypot(*e)>>
<<floor|floor = gamma - length>>
print(edited, round(after, 3), round(floor, 3), after >= floor)
```

```text
(2, 2) 0.447 0.342 True
```

- edited: The message after somebody changed it.
  Here: the lunch with one more “free”, \((2, 2)\).
- after: Its signed score under the same unit line. Positive means it’s still filed correctly.
  Here: \(0.447\) under the widest line. Still keep.
- gamma: \(\gamma\) (gamma) is the margin: the smallest signed score before any edit.
  Here: \(3/\sqrt5 \approx 1.342\).
- length: How big the edit is.
  Here: 1, one word.
- floor: A promise about how low the edited message can score.
  Here: \(1.342 - 1 = 0.342\). The real score, 0.447, is above it, because this arrow doesn’t point straight at the line.
- all: An edit can lower a signed score by at most its own length.
  Here: `(2, 2) 0.447 0.342 True`.
:::

**So every edit shorter than the margin leaves every training message on its own side.** The reason is short: with a unit \(\mathbf w\), moving a message by one unit of distance changes its score by at most one. And no promise about all edits can reach further, because an arrow of length \(\gamma\), aimed straight at the line from the closest message, lands exactly on it.

[[diagram:safety]]

::: fold The proof, and all eight messages with every one-word edit
*Proof.* The inner product is linear, so the edited signed score splits in two:

\[ y_i (\langle \mathbf w, \mathbf x_i + \mathbf e \rangle + b) = y_i (\langle \mathbf w, \mathbf x_i \rangle + b) + y_i \langle \mathbf w, \mathbf e \rangle. \]
Tip: The score after the edit is the score before it, plus whatever the edit adds on its own.
Formal: The inner product is linear.

The first term is at least \(\gamma\), the smallest signed score on the training messages. For the second, \(|y_i| = 1\), and the Cauchy–Schwarz inequality of lesson 9a gives \(|\langle \mathbf w, \mathbf e \rangle| \le \|\mathbf w\| \, \|\mathbf e\| = \|\mathbf e\|\). So the second term is at least \(-\|\mathbf e\|\), and the sum at least \(\gamma - \|\mathbf e\|\). When \(\|\mathbf e\| < \gamma\), that’s positive. \(\blacksquare\)

Now try all four one-word edits (one more or one fewer of either word) on all eight messages, under both lines.

```python
import math

S = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
     ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1)]
edits = [(1, 0), (-1, 0), (0, 1), (0, -1)]

def worst_after_edit(w, b):
    n = math.hypot(*w)
    s = lambda x: (w[0] * x[0] + w[1] * x[1] + b) / n
    gamma = min(y * s(x) for x, y in S)
    after = min(y * s((x[0] + e[0], x[1] + e[1]))
                for x, y in S for e in edits)
    return round(gamma, 3), round(after, 3)

print(worst_after_edit((2, -1), -3))
print(worst_after_edit((4, -1), -3))
```

It prints `(1.342, 0.447)` and `(0.243, -0.728)`. (Some edits remove a word the message doesn’t have, such as a “meeting” from B. They’re arrows in the plane all the same, and the claim covers them.) Under the widest line no one-word edit brings any message below 0.447. Under the Perceptron’s, the claim promises nothing for a step of 1, and sure enough one edit lands a message on the wrong side.
:::

## Let a machine pave it: hard-SVM

Your hands did it on eight messages. A filter with fifty thousand words needs a rule.

A training sequence \(S = ((\mathbf x_1, y_1), \dots, (\mathbf x_m, y_m))\), with \(\mathbf x_i \in \mathbb R^d\) and \(y_i \in \{\pm 1\}\), is **separable** when some halfspace gets every message right: some \((\mathbf w, b)\) has \(y_i (\langle \mathbf w, \mathbf x_i \rangle + b) > 0\) for every \(i \in [m]\), lesson 1’s shorthand for \(i = 1, \dots, m\). Each halfspace that does this has empirical risk 0, so **ERM** is equally happy with all of them.

So ask for more. How close does the nearest training message come to a hyperplane? That distance is the hyperplane’s **margin** on \(S\). For a separating one with \(\|\mathbf w\| = 1\) it’s \(\min_i y_i (\langle \mathbf w, \mathbf x_i \rangle + b)\), the signed score of the worst-placed message.

**Definition (hard-SVM).** **Hard-SVM** looks only at halfspaces that get all of \(S\) right, and picks one with the largest margin.

::: fold The same rule as a formula, in two forms
Among unit halfspaces, written out:

\[ \begin{gathered} \operatorname*{argmax}_{(\mathbf w, b) : \|\mathbf w\| = 1} \; \min_{i \in [m]} |\langle \mathbf w, \mathbf x_i \rangle + b| \\ \text{subject to } y_i (\langle \mathbf w, \mathbf x_i \rangle + b) > 0 \text{ for all } i \end{gathered} \]
Tip: Of all the unit lines that get every message right, take the one whose closest message is farthest away.
Formal: With \(\|\mathbf w\| = 1\), \(|\langle \mathbf w, \mathbf x_i \rangle + b|\) is the distance from \(\mathbf x_i\) to the line.

On separable \(S\) this is the same as dropping the condition and maximizing the smallest *signed* score:

::: formula
\[ \part{best}{\operatorname*{argmax}_{\part{unit}{(\mathbf w, b) : \|\mathbf w\| = 1}}} \; \part{worst}{\min_{i \in [m]}} \; \part{signed}{y_i (\langle \mathbf w, \mathbf x_i \rangle + b)}. \]

```python
import math

S = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
     ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1)]

def pair(k):
    t = 2 * math.pi * k / 36_000
    w = (math.cos(t), math.sin(t))
    p = [y * (w[0] * x[0] + w[1] * x[1]) for x, y in S]
    return w, (min(p[4:]) - min(p[:4])) / 2

<<unit|candidates = [pair(k) for k in range(36_000)]>>

def margin(c):
    w, b = c
    return <<worst|min(<<signed|y * (w[0] * x[0] + w[1] * x[1] + b)>>
               for x, y in S)>>

w, b = <<best|max(candidates, key=margin)>>
print([round(v, 2) for v in (*w, b)], round(margin((w, b)), 3))
```

```text
[0.89, -0.45, -1.34] 1.342
```

- signed: One message’s signed score under one candidate.
  Here: for G under the widest unit pair, \(+1.342\).
- worst: The smallest over all messages: that candidate’s margin.
  Here: the Perceptron’s unit pair scores 0.243 in this contest.
- unit: Who competes: every \(\mathbf w\) of length 1, with any \(b\).
  Here: 36,000 directions. For each, the program takes the \(b\) halfway between the two banks, which is the best one.
- best: \(\operatorname{argmax}\) returns the winning candidate, not the winning number.
  Here: \(\mathbf w \approx (0.89, -0.45)\), \(b \approx -1.34\).
- all: Among all unit halfspaces, return the one whose worst-placed message is farthest from the line.
  Here: margin `1.342`, what the string told you.
:::

That the two forms agree is the exercise at the end.
:::

“Make the smallest thing as big as possible” is awkward to hand to a computer. So we flip which number is pinned. Instead of fixing \(\|\mathbf w\| = 1\) and pushing the margin up, **fix the smallest signed score at 1 and push \(\|\mathbf w\|\) down.**

::: formula
\[ \begin{gathered} (\mathbf w_0, b_0) = \part{best}{\operatorname*{argmin}_{(\mathbf w, b)}} \; \part{short}{\|\mathbf w\|^2} \\ \text{subject to } \part{rules}{\part{signed}{y_i (\langle \mathbf w, \mathbf x_i \rangle + b)} \ge 1 \text{ for all } i} \end{gathered} \]

- signed: The same signed score as before, but \(\mathbf w\) can now be any length.
  Here: under \(\mathbf w = (4, -1)\), \(b = -3\), G gets exactly 1.
- rules: Only those \((\mathbf w, b)\) may compete where every message scores at least 1.
  Here: the Perceptron’s \((4, -1)\), \(-3\) passes, and so does \((2, -1)\), \(-3\), your widest street.
- short: The squared length of the weights. Squaring just avoids a square root.
  Here: 17 for the first, 5 for the second.
- best: The shortest of everything that passes, of any length and direction.
  Here: the street of \((2, -1)\) can be written shorter still, \(\mathbf w_0 = (\tfrac23, -\tfrac13)\), \(b_0 = -1\), with smallest score exactly 1 and \(\|\mathbf w_0\|^2 = \tfrac59\).
- all: Of all the weights that clear every message by at least 1, take the shortest.
  Here: \(\mathbf w_0 = (\tfrac23, -\tfrac13)\), \(b_0 = -1\).
:::

This is a **quadratic program**: minimize a convex quadratic function under linear inequalities. A machine solves it with a standard solver, in polynomial time, and all it needs is mail that’s separable, with both labels present. (It’s a bowl over a convex set, so what lesson 12a proved holds: there’s no false bottom to get stuck in.) Then shrink the answer back to unit length, \(\hat{\mathbf w} = \mathbf w_0 / \|\mathbf w_0\|\) and \(\hat b = b_0 / \|\mathbf w_0\|\). The hats mark what the learner returns.

Why should the *shortest* \(\mathbf w\) give the *widest* street? A score is the distance times \(\|\mathbf w\|\). A short \(\mathbf w\) can only give a message a score of 1 if that message is far away.

**Lemma (hard-SVM finds the widest separator).** Suppose \(S\) is separable and contains both labels, and let \((\mathbf w_0, b_0)\) solve the quadratic program. Then for every \((\mathbf w, b)\) with \(\|\mathbf w\| = 1\) and \(\gamma = \min_i y_i (\langle \mathbf w, \mathbf x_i \rangle + b) > 0\),

\[ \min_i \, y_i (\langle \hat{\mathbf w}, \mathbf x_i \rangle + \hat b) \ge \gamma. \]
Tip: No separating line keeps the mail farther away than hard-SVM's line does: the message closest to hard-SVM's line is at least as far from it as the closest message is from any other line.
Formal: \(\gamma\) is the margin of any unit halfspace that separates \(S\), and \(\|\hat{\mathbf w}\| = 1\).

In words: **no separating line has a wider margin than the one hard-SVM returns.** The whole proof is a trade. Take anybody’s unit line with margin \(\gamma\), and divide it by \(\gamma\). Now every message scores at least 1, so it’s a legal entry in the program, with length \(1/\gamma\). The program’s winner is the shortest legal entry, so its length is at most \(1/\gamma\). Shrink the winner back to length 1, and its scores of at least 1 become at least \(\gamma\).

You’ve seen this trade before: lesson 9a proved that the widest margin is \(1/B\), where \(B\) is the length of the shortest weights with all signed scores at least 1. There the bias term sat inside the length. Here \(b\) stays out of it, and the largest margin is \(1/\|\mathbf w_0\|\), for our eight \(3/\sqrt5 \approx 1.342\). The string and the program agree. And Tuesday’s lunch now scores \((4 - 2)/3 - 1 = -\tfrac13\): keep. So do the edited E and H, at \(-\tfrac13\) and \(-\tfrac23\).

::: fold The full proof of the lemma
*Proof.*

::: steps
**The output exists.** \(\mathbf w_0 \neq \mathbf 0\). If it were \(\mathbf 0\), the constraints would read \(y_i b_0 \ge 1\), so every \(y_i\) would have the sign of \(b_0\).
Why: \(S\) contains both labels, so that can’t be, and we may divide by \(\|\mathbf w_0\|\).

**Stretch the competitor.** From \(y_i (\langle \mathbf w, \mathbf x_i \rangle + b) \ge \gamma\) we get \(y_i (\langle \mathbf w / \gamma, \mathbf x_i \rangle + b / \gamma) \ge 1\) for all \(i\).
Why: dividing by a positive number keeps every inequality, and \(\gamma > 0\).

**Compare lengths.** \(\|\mathbf w_0\| \le \|\mathbf w / \gamma\| = 1/\gamma\).
Why: \((\mathbf w/\gamma, b/\gamma)\) satisfies the constraints, and \(\mathbf w_0\) is the shortest that does.

**Shrink the winner.** For every \(i\), \(y_i (\langle \hat{\mathbf w}, \mathbf x_i \rangle + \hat b) = y_i (\langle \mathbf w_0, \mathbf x_i \rangle + b_0) / \|\mathbf w_0\| \ge 1/\|\mathbf w_0\| \ge \gamma\). \(\blacksquare\)
Why: first the program’s constraint, then the step before.
:::
:::

::: fold The algorithm, its cost, and its two conditions
```
Hard-SVM(S):   # S separable, with both labels
  solve the quadratic program
    (w0, b0) = argmin ||w||^2
               over (w, b)
               subject to y_i (⟨w, x_i⟩ + b) ≥ 1 for all i
  return ŵ = w0 / ||w0||,  b̂ = b0 / ||w0||
```

The program has \(d + 1\) unknowns and \(m\) constraints, and a general solver for convex quadratic programs takes time polynomial in the size of the problem. Writing one that’s built for this job comes next time. We take for granted here that the program has a solution when \(S\) is separable. The brute force over directions above costs \(O(Nm)\) for \(N\) directions, and only works in the plane.

The condition “both labels” matters. With junk only, \(\mathbf w = \mathbf 0\) and \(b = 1\) satisfy every constraint, nothing is shorter than \(\mathbf 0\), and there’s no direction to return.
:::

One more gift, in plain words first. If the source of your mail keeps a wide street compared with how long the messages are, then the number of labels that’s *enough* doesn’t depend on how many words you count. Fifty thousand or two, same bill. The exact version is about hard-SVM with a line through the origin, and about an ideal such line that keeps every message the source can send at least \(\gamma\) on its correct side, with no message longer than \(\rho\). Then the bill grows with \((\rho/\gamma)^2\): the radius measured in margins, squared. With no such assumption, lesson 9a’s VC dimension \(d\), one per word, says the bill grows with the vocabulary.

::: fold Why fifty thousand words needn’t cost more: the assumption and the theorem
**First, drop the bias term.** A **homogeneous** halfspace has no \(b\): \(\mathbf x \mapsto \operatorname{sign}(\langle \mathbf w, \mathbf x \rangle)\). Its hard-SVM is the program you just read with \(b\) gone:

\[ \min_{\mathbf w} \|\mathbf w\|^2 \quad \text{subject to} \quad y_i \langle \mathbf w, \mathbf x_i \rangle \ge 1 \text{ for all } i. \]
Tip: Of all the weights that give every message a signed score of at least 1, take the shortest. With no \(b\), the line has to go through the origin.

As in lesson 9a, gluing a 1 onto each message turns the bias term into one more weight. There’s one difference, though. The program with \(b\) leaves \(b\) free. The homogeneous one on the glued messages minimizes \(b^2 + \|\mathbf w\|^2\): it **regularizes** \(b\) too, preferring it small. In general the two can return different halfspaces. In practice this usually makes no significant difference to the number of examples needed, and the homogeneous form is much easier to analyze. On our eight they agree, \((b, w_1, w_2) = (-1, \tfrac23, -\tfrac13)\) (next lesson’s solver will confirm it), but the ruler changes: with \(b\) in the length the margin is \(3/\sqrt{14} \approx 0.802\).

::: broccoli
Got 0.802 where you expected 1.342? Look at whether \(b\) went into your length.
:::

**Second, measure the margin against the size of the messages.** Multiply every (glued) message by 10. The same line separates, and every distance is ten times bigger, margin included. A difficulty measure that changes with your units is useless. So we compare the margin with the longest message.

[[diagram:scale]]

Call the source of labelled mail \(\mathcal D\), a distribution over \(\mathbb R^d \times \{\pm 1\}\). Read \((\mathbf x, y) \sim \mathcal D\) as “a message and its label, drawn from \(\mathcal D\)”.

**Definition (separability with a \((\gamma, \rho)\)-margin).** \(\mathcal D\) is **separable with a \((\gamma, \rho)\)-margin** when one unit halfspace \((\mathbf w^\star, b^\star)\) clears everything \(\mathcal D\) can send: with probability 1 over \((\mathbf x, y) \sim \mathcal D\), the signed score \(y (\langle \mathbf w^\star, \mathbf x \rangle + b^\star)\) is at least \(\gamma\) and \(\|\mathbf x\| \le \rho\). **Using a homogeneous halfspace** means that \(b^\star = 0\) will do.

The star marks an ideal separator that we never see. The **radius** \(\rho\) is what lesson 9a called \(R\) (it’s not the Lipschitz \(\rho\) of lesson 12a). If \(\mathcal D\) picks one of our eight glued messages at random, then \(\gamma \approx 0.8018\) and \(\rho = \sqrt{30} \approx 5.4772\), the length of A’s \((1, 5, 2)\).

```python
import math

S = [((5, 2), 1), ((3, 0), 1), ((4, 1), 1), ((4, 0), 1),
     ((0, 0), -1), ((0, 1), -1), ((1, 2), -1), ((1, 3), -1)]
X = [(1,) + x for x, _ in S]
w0 = (-1, 2 / 3, -1 / 3)
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
for alpha in (1, 10, 0.1):
    Xa = [[alpha * c for c in x] for x in X]
    gamma = min(y * dot(w0, x) for x, (_, y) in zip(Xa, S))
    gamma /= math.sqrt(dot(w0, w0))
    rho = max(math.sqrt(dot(x, x)) for x in Xa)
    print(alpha, round(gamma, 4), round(rho, 4),
          round((rho / gamma) ** 2, 2))
```

It prints `1 0.8018 5.4772 46.67`, `10 8.0178 54.7723 46.67` and `0.1 0.0802 0.5477 46.67`. Both grow and shrink together, and their ratio doesn’t move.

**Theorem (hard-SVM’s sample complexity depends on the margin, not the dimension).** Suppose \(\mathcal D\) is separable with a \((\gamma, \rho)\)-margin using a homogeneous halfspace, and you run homogeneous hard-SVM on \(S \sim \mathcal D^m\), which means \(m\) examples drawn independently from \(\mathcal D\). Then, except with probability at most \(\delta\) over that draw, the chance that the returned rule mislabels a fresh message from \(\mathcal D\) (its **0-1 true risk**) is at most

::: formula
\[ \part{bound}{\part{hard}{\sqrt{\frac{4 \part{ratio}{(\rho / \gamma)^2}}{m}}} + \part{luck}{\sqrt{\frac{2 \log(2/\delta)}{m}}}}. \]

```python
import math

def bound(rg, m, delta):
    hard = <<hard|math.sqrt(4 * <<ratio|rg ** 2>> / m)>>
    luck = <<luck|math.sqrt(2 * math.log(2 / delta) / m)>>
    return <<bound|hard + luck>>

for m in (1_000, 10_000, 100_000):
    print(m, round(bound(10, m, 0.05), 4))
```

```text
1000 0.7183
10000 0.2272
100000 0.0718
```

- ratio: How hard the mail is: the radius measured in margins, squared.
  Here: say the margin is a tenth of the radius, so \(10^2 = 100\).
- hard: The difficulty term. It shrinks like \(1/\sqrt m\).
  Here: at \(m = 1000\), \(\sqrt{400/1000} \approx 0.632\).
- luck: The price of confidence. \(\delta\) (delta) is the chance you allow of an unlucky training sequence, and \(\log\) is the natural logarithm.
  Here: with \(\delta = 0.05\) and \(m = 1000\), \(\sqrt{2 \log 40 / 1000} \approx 0.086\).
- bound: A ceiling on the true risk, the chance of mislabelling a fresh message.
  Here: \(0.632 + 0.086 \approx 0.718\). A loose promise at 1,000 labels, a useful one at 100,000.
- all: With high confidence, the error on new mail is at most a difficulty term plus a luck term.
  Here: 0.7183, 0.2272, 0.0718.
:::

No \(d\) anywhere. A filter over fifty thousand words gets the same ceiling as one over two, at the same \(\rho/\gamma\). By this bound, a number of labels of order \((\rho/\gamma)^2 / \varepsilon^2\) is enough for a true risk of \(\varepsilon\) (at a fixed \(\delta\)). The proof needs a tool we haven’t built yet, and comes later on.

**There’s no quarrel with lesson 6a.** Its lower bound says that whatever your learner, there’s *some* distribution on which it needs about \(d/\varepsilon\) labels. The margin assumption rules such distributions out.

**And the ratio is an old friend.** Lesson 9a’s mistake bound says the Perceptron makes at most \((R/\gamma)^2\) updates, with the margin of a separator through the origin on glued messages. That’s the same \((\rho/\gamma)^2\), 46.67 for our eight (it used 5). Wide, well-scaled margins make halfspaces easy, both to find and to trust.

::: pencil
Multiply every glued message by 10, the constant 1 too. What happens to \(\gamma\), \(\rho\) and the bound? And why does the definition need \(\rho\) at all?

:::: answer Check your answer
\(\gamma\) goes from 0.8018 to 8.018 and \(\rho\) from 5.477 to 54.77, so \((\rho/\gamma)^2\) stays 46.67 and the bound doesn’t move. Without \(\rho\), any separable data could be given any margin you like, just by changing units.
::::
:::
:::

## Ship it

Time to fix the bug for good. Facilities and operations agree on a written promise for the nightly filter: **every labelled message sits more than one word from the boundary.** More than 1, because a one-word edit has length 1.

It’s a promise about the messages you’ve labelled. About a message nobody has seen yet, it says nothing.

Why promise a distance, and not just test the edits? A real filter has fifty thousand words to add or remove, the shortest way to the boundary usually mixes many of them, and next week’s complaint will be about an edit nobody tested. The margin answers at once for every edit of those messages that is shorter than it. And hard-SVM takes the widest line anyway, so the promise never asks it to give anything up.

Three new weeks of mail. This time each message wears a circle of radius 1, one word. Drag your line so that it gets every message right and stays clear of every circle, then press Check. You have three checks a week, and three weeks in a row ship the filter.

[[lab-act2]]

## What you got, and the morning after

To keep the promise, any line with enough room will do. Hard-SVM, solving its program, doesn’t stop at enough: by the lemma no line has more room than its own, so whenever *some* line can keep the promise, hard-SVM’s does.

::: recap
1. The **margin** of a separating hyperplane is the distance to the closest training message. For a unit \(\mathbf w\), a distance is \(|\langle \mathbf w, \mathbf x \rangle + b|\), and an edit can lower a signed score by at most its own length.
2. **Hard-SVM** returns the separating halfspace with the largest margin. You find it by asking for the shortest \(\mathbf w\) with every signed score at least 1, and the margin is \(1/\|\mathbf w_0\|\).
3. Judge a margin against the radius \(\rho\) of the mail. If the source has a margin \(\gamma\) through the origin, the number of labels that’s enough for hard-SVM through the origin grows with \((\rho/\gamma)^2\), not with the number of words.
:::

The filter ships with its promise, and facilities gets both its lunch invitations. A month later the nightly job runs hard-SVM on the new labels, and in the morning there’s no new filter, only a line in the log: **no feasible point.** Among the new labels is a free consultation with exactly the counts of the lunch invitation, which your users called junk, and a farewell party full of free cake, which they called keep. No line separates this month’s mail, so hard-SVM has nothing to return. People disagree about junk, so this will happen again. What does a learner that loves wide margins do when the mail is only *almost* separable, and does its guarantee survive? That’s next.

## Still not tired?

### Three things people get wrong

**“Every consistent halfspace is as good as any other.”** They all have empirical risk 0, but one of ours left 0.243 of room and another 1.342. They don’t survive the same edits, and they don’t come with the same guarantee.

**“A bigger margin is always better, so rescale the data.”** Scaling multiplies the margin and the radius together and changes nothing real. What counts is \(\rho/\gamma\).

**“If none of the edits I tried flips a message, the line is safe.”** On our eight, point \(\mathbf w\) 50 degrees below the “free” axis and center the line between the two banks. No one-word edit of any message crosses it, yet A and E sit only 0.841 from it. The straight way to a line is rarely along one word. Only the margin covers the edits you didn’t think of.

### Concept check

Write your answers down first, reasons included, then open the answers.

**1.** A colleague counts every word ten times, so that each count is multiplied by 10, “to make the margin bigger”. For hard-SVM on our eight messages, what happens to the margin and to the verdicts? Is the filter any safer against one added word?

::: fold Answer to question 1
The margin goes from 1.342 to 13.42. The new program is solved by \(\mathbf w_0 / 10\) with the same \(b_0\) (every score comes out as before), so every message keeps its verdict. But one added word now adds 10 to a count: an arrow of length 10. So the margin is still \(13.42 / 10 = 1.342\) words, and nothing got safer. You changed the ruler, not the mail.
:::

**2.** The widest line has margin 1.342. Does the safety claim promise that B, “FREE gift, FREE delivery, FREE”, stays junk if one “FREE” is swapped for a “meeting”?

::: fold Answer to question 2
No. A swap is the edit \((-1, +1)\), of length \(\sqrt2 \approx 1.414\), longer than 1.342, so the claim is silent. And indeed: B becomes \((2, 1)\), with score \((4 - 1)/3 - 1 = 0\), exactly on the line, which counts as a mistake. A margin promises nothing about edits longer than itself, and this one is only 0.07 longer.
:::

**3.** The lemma asks for both labels. Give a separable training sequence with junk only, say what the quadratic program returns, and why hard-SVM’s output is then undefined. Where else does the proof need the competitor’s \(\gamma\) to be positive?

::: fold Answer to question 3
Take \(S = (((3, 0), +1))\). Then \(\mathbf w = \mathbf 0\), \(b = 1\) gives a signed score of 1, with length 0, the shortest possible. So \(\mathbf w_0 = \mathbf 0\), and \(\mathbf w_0 / \|\mathbf w_0\|\) divides by zero. (Sliding \(b\) makes a separator’s margin as large as you like, so there is no widest one.) The proof also needs \(\gamma > 0\) to divide the competitor’s inequalities by \(\gamma\) without flipping them. A competitor with \(\gamma \le 0\) doesn’t separate.
:::

### Problem: two forms of hard-SVM

Show that, on a separable training sequence, the rule

\[ \begin{gathered} \operatorname*{argmax}_{(\mathbf w, b) : \|\mathbf w\| = 1} \; \min_{i \in [m]} |\langle \mathbf w, \mathbf x_i \rangle + b| \\ \text{subject to } y_i (\langle \mathbf w, \mathbf x_i \rangle + b) > 0 \text{ for all } i \end{gathered} \]
Tip: Of all the unit lines that get every message right, take the one whose closest message is farthest away.
Formal: With \(\|\mathbf w\| = 1\), \(|\langle \mathbf w, \mathbf x_i \rangle + b|\) is the distance from \(\mathbf x_i\) to the line.

is the same as the rule

\[ \operatorname*{argmax}_{(\mathbf w, b) : \|\mathbf w\| = 1} \; \min_{i \in [m]} \, y_i (\langle \mathbf w, \mathbf x_i \rangle + b). \]
Tip: Of all the unit lines, take the one whose worst-placed message is as far as possible on its correct side. A message on the wrong side counts as a negative distance.
Formal: The same maximum margin, with no separate condition that every message is right.

Start from the unit halfspaces that separate, and call that set \(G\):

\[ G = \{(\mathbf w, b) : \|\mathbf w\| = 1, \; y_i (\langle \mathbf w, \mathbf x_i \rangle + b) > 0 \text{ for all } i\}. \]
Tip: All the lines, written with weights of length 1, that put every training message on its correct side.

::: fold A hint
What sign does the second rule’s best value have when \(S\) is separable? So where must its winners live? And inside \(G\), how does \(y_i s\) compare with \(|s|\), where \(s\) is the score?
:::

::: fold A full solution
Separability gives some pair in \(G\), whose smallest signed score is positive, so the second rule’s best value is positive. A unit pair outside \(G\) has smallest signed score at most 0, so it can’t win: every winner of the second rule lies in \(G\). On \(G\), \(y_i (\langle \mathbf w, \mathbf x_i \rangle + b)\) is positive and \(y_i = \pm 1\), so it equals \(|\langle \mathbf w, \mathbf x_i \rangle + b|\). So both rules maximize the same function over \(G\), the first by its condition and the second because its winners are there anyway. The sets of winners are equal.
:::
