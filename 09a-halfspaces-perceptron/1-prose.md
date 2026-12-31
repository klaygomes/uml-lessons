# Halfspaces and the Perceptron

## Every word gets a vote

So, about that free lunch. It’s Friday at half past ten, facilities has food for forty on the way, and the sign-up sheet is still empty. The invitation reads “Free lunch at the meeting, meeting room 4. Sign up here.” It has a “FREE” and it has a link, and your filter needed to know nothing else.

The rule did exactly what it was asked. It’s also very nearly deaf. It looked at one or two things, found them, and stopped listening. A person would have read the whole invitation: “free”, yes, but also “meeting”, twice, and a room number. They’d have weighed it all.

Cheap rules that hear one thing are tempting, because they’re quick to learn and easy to explain. The purest case is a **single-feature rule**: read one **feature** (one number you can take off a message), compare it with a threshold, done. “Junk when the word ‘free’ shows up at least once” is one, and it junks the lunch all by itself.

The team has already done the first half of the fix. Instead of the yes/no features of lesson 1, a message is now a list of **word counts**: how many times each word of a fixed vocabulary appears in it. Take a vocabulary of just two words, “free” and “meeting”, so you can draw every message on paper. “Free trial, book a meeting” has one of each, so it becomes \((1, 1)\). The invitation has one “free” and two “meeting”, so it’s \((1, 2)\).

The labels change their spelling too. Junk is now \(+1\) and keep is \(-1\), where they used to be 1 and 0. You’ll see why very soon. Here are eight messages your users labelled.

| message | “free” | “meeting” | label |
|---|---|---|---|
| A: free gifts | 3 | 0 | junk, \(+1\) |
| B: a sales pitch | 2 | 1 | junk, \(+1\) |
| C: a pushy advisor | 4 | 2 | junk, \(+1\) |
| D: a prize | 1 | 0 | junk, \(+1\) |
| E: the lunch | 1 | 2 | keep, \(-1\) |
| F: a room change | 0 | 1 | keep, \(-1\) |
| G: coffee and cake | 2 | 3 | keep, \(-1\) |
| H: see you tomorrow | 0 | 0 | keep, \(-1\) |

::: guess
You may keep the rule simple: pick one of the two words, any threshold, and either direction (“junk above it” or “junk below it”). Can such a rule get all eight messages right?

- Yes, on “free”, with a better threshold: Look at D and E. Both say “free” exactly once, and they want different labels.
- Yes, on “meeting”: A and H both have zero meetings. One is a prize draw, the other says see you tomorrow.
+ No, not with either word: Right. Two pairs of messages make sure of it.

---

Any rule that reads only “free” has to give D and E the same label, so it’s wrong on one of them. Any rule that reads only “meeting” has the same trouble with A and H. The best you can do is what’s in production, and it gets two of the eight wrong: E and G, the free lunch and the free coffee.
:::

## Let the words vote

So stop letting one word decide. Give each word a say. “Free” pushes toward junk, say with strength 2 for each time it appears. “Meeting” pushes toward keep, with strength 2 each. Then add a small head start for keep, \(-1\), so that a message with no evidence at all is left alone.

The invitation: one “free” gives \(+2\), two “meeting” give \(-4\), the head start gives \(-1\). Total \(-3\). Below zero, so **keep**. Lunch is saved.

Message A, three times “free”: \(6 - 0 - 1 = 5\). Above zero, **junk**. That total is the message’s **score**, and the label is its sign. That’s why the labels became \(+1\) and \(-1\): the sign of the score *is* the label.

The strengths have names. The number for each word is its **weight**, and the list of them, \(\mathbf w = (2, -2)\), is the **weight vector**. A vector is just a list of numbers, and bold letters are vectors. The head start is the **bias term**, \(b = -1\). (The name is standard and unfortunate. It has nothing to do with the inductive bias of lesson 1.) The message is a vector too, \(\mathbf x = (1, 2)\), and \(x_2\) is its second entry.

“Multiply matching entries, then add” happens so often that it has its own name and sign. It’s the **inner product**, written \(\langle \mathbf w, \mathbf x \rangle\). For the invitation, \(\langle \mathbf w, \mathbf x \rangle = 2 \cdot 1 + (-2) \cdot 2 = -2\). Add the bias term and you have the score.

::: formula
\[ \part{score}{\operatorname{score}(\mathbf x)} = \part{inner}{\langle \mathbf w, \mathbf x \rangle} + \part{b}{b} = \part{sum}{\sum_{i=1}^{d} \part{one}{w_i x_i}} + b. \]

```python
w, b = (2, -2), -1
x = (1, 2)
inner = <<inner|<<sum|sum(<<one|wi * xi>> for wi, xi in zip(w, x))>>>>
score = <<score|inner + <<b|b>>>>
print(inner, score)
```

```text
-2 -3
```

- one: One word’s vote: its weight times how often it appears.
  Here: \(2 \cdot 1 = 2\) for “free”, \(-2 \cdot 2 = -4\) for “meeting”.
- sum: \(\sum_{i=1}^{d}\) means “let \(i\) run over all \(d\) words of the vocabulary and add up”.
  Here: \(d = 2\), so \(2 + (-4) = -2\).
- inner: The angle brackets are shorthand for that whole sum.
  Here: \(-2\).
- b: The bias term, the score of a message with none of the words.
  Here: \(-1\).
- score: The score this choice of \(\mathbf w\) and \(b\) gives to message \(\mathbf x\).
  Here: \(-3\).
- all: Each count times its weight, all added up, plus a constant.
  Here: the invitation scores \(-3\).
:::

Check the other six and every sign comes out matching its label. Zero mistakes, on mail where no single word could manage it. The lunch is safe. The harder part is next: find such weights automatically, and say how long that can take.

[[diagram:counts]]

Look at the picture. The messages that score exactly zero form a straight line, \(x_2 = x_1 - \tfrac12\), with junk on one side and keep on the other. With three words the dividing thing is a flat sheet, with \(d\) words a flat surface called a **hyperplane**, and it always cuts the space into two halves. Hence the name of the whole family of rules.

**Definition (halfspaces).** A **halfspace** is a rule that answers with the sign of a score. The class of all of them, for messages with \(d\) numbers each, is

::: formula
\[ \part{cls}{HS_d} = \{ \part{send}{\mathbf x \mapsto \part{sign}{\operatorname{sign}(\part{score}{\langle \mathbf w, \mathbf x \rangle + b})}} \; : \; \part{choose}{\mathbf w \in \mathbb R^d, \, b \in \mathbb R} \}. \]

```python
def sign(a):
    return 1 if a > 0 else -1

def halfspace(w, b):
    <<send|return lambda x: <<sign|sign(<<score|w[0] * x[0] + w[1] * x[1] + b>>)>>>>

choices = [((2, -2), -1), ((1, 0), 0)]
members = [halfspace(<<choose|w, b>>) for w, b in choices]
print(<<cls|[h((1, 2)) for h in members]>>)
```

```text
[-1, 1]
```

- score: The score from above.
  Here: \(-3\) for the invitation.
- sign: \(\operatorname{sign}(a)\) is \(+1\) if \(a\) is above zero, and \(-1\) otherwise. So a score of exactly 0 counts as keep.
  Here: \(\operatorname{sign}(-3) = -1\).
- send: The arrow \(\mapsto\) reads “is sent to”. This is one rule: message in, label out.
  Here: the invitation is sent to \(-1\).
- choose: After the colon, which choices are allowed. \(\mathbb R\) is the set of real numbers, \(\mathbb R^d\) all lists of \(d\) of them, and \(\in\) reads “is in”.
  Here: our \(((2,-2), -1)\) is one choice, the production rule \(((1, 0), 0)\) another.
- cls: The braces collect every rule you get that way. The code can only list two of them.
  Here: our rule says keep to the invitation, production says junk.
- all: Pick any weights and any bias term: score, take the sign, and you have one member of the class.
  Here: infinitely many members, and production’s rule is one of them.
:::

::: fold Why the boundary sits at right angles to the weights, and the names papers use
Take first the case with no bias term, \(b = 0\). The boundary is every \(\mathbf x\) with \(\langle \mathbf w, \mathbf x \rangle = 0\), a line (or hyperplane) through the origin. Two vectors with inner product zero are at right angles, so the boundary is **perpendicular to \(\mathbf w\)**. The sign of the inner product says whether the angle between \(\mathbf w\) and \(\mathbf x\) is acute (\(+1\)) or obtuse (\(-1\)). So \(\mathbf w\) points into the junk side. A bias term slides the same boundary off the origin without turning it.

[[diagram:halfspace]]

For our score: half a “free” and no “meeting”, \((0.5, 0)\), scores 0, and so do \((1.5, 1)\) and \((3.5, 3)\). Stepping from one to the next moves by a multiple of \((1, 1)\), and \(\langle (2,-2), (1,1) \rangle = 0\).

```python
w, b = (2, -2), -1
def score(x):
    return w[0] * x[0] + w[1] * x[1] + b

points = [(0.5, 0), (1.5, 1), (3.5, 3)]
print([score(x) for x in points])
print(w[0] * 1 + w[1] * 1)
```

It prints

```text
[0.0, 0.0, 0.0]
0
```

**The names.** A function \(\mathbf x \mapsto \langle \mathbf w, \mathbf x \rangle + b\) is called **affine**. Without the \(+ b\) it’s **linear** in the strict sense, or **homogeneous**, though people say “linear” for both. The class of all affine functions on \(\mathbb R^d\) is written \(L_d\). Then \(HS_d = \operatorname{sign} \circ L_d\), where the little circle means **composition**: do one function, then feed its answer to the next. In words, take any member of \(L_d\), compute its score, take the sign.

For real-valued answers (a number instead of junk or keep) you’d skip the sign: the second function is then the identity, which hands the score back unchanged. That’s for later on.
:::

## Which weights?

We found \((2, -2)\) and \(-1\) by staring at eight messages. A real vocabulary has thousands of words, and staring doesn’t scale. So how does a **learner**, the program that goes from labelled examples to a rule, find the weights by itself?

The obvious move is lesson 2’s: try every rule in the class and keep the one that makes the fewest mistakes on the examples. The class is infinite. Even if each weight is a 64-bit number, \(d\) words plus the bias term make \(d + 1\) numbers, so \(64(d+1)\) bits, and \(2^{64(d+1)}\) different settings of the weights. For thirty words:

```python
d = 30
bits = 64 * (d + 1)
print(bits, len(str(2 ** bits)))
```

It prints

```text
1984 598
```

A number of settings with 598 digits. Lesson 8 taught you to count a learner’s steps as well as its examples, and this job would still be running long after the sun has gone out.

So we need something cleverer, and our mail has a property that helps: there are weights that get all eight messages right. Two bits of housekeeping, and we can use it.

### One small trick first

The bias term is a bit of a nuisance, being a weight that doesn’t belong to any word. So give it a word. Glue a constant 1 onto the front of every message, and put \(b\) at the front of the weights. The invitation \((1, 2)\) becomes \((1, 1, 2)\), and our weights become \((-1, 2, -2)\). Multiply matching entries and add: \(-1 + 2 - 4 = -3\). Same score.

That works for every message and every choice of weights. **So from now on there’s no separate bias term.** When you see \(\mathbf x\), the 1 is already in it, \(\mathbf w\) already holds \(b\), and the score is just \(\langle \mathbf w, \mathbf x \rangle\).

And here’s the test a learner will run all day. For a message with label \(y\), multiply the label by the score. A junk message that scored 5 gives \((+1)(5)\), which is 5. A keep message that scored \(-3\) gives \((-1)(-3)\), which is 3. Right answers come out positive, and a wrong sign comes out negative. We call \(y \langle \mathbf w, \mathbf x \rangle\) the **signed score**, and in training we’re strict: **a message is right only if its signed score is above zero.** Zero counts as a mistake, even where the filter would happen to guess correctly.

Now the property has a name. A set of examples is **separable** when some weights give every one of them a signed score above zero: a hyperplane separates the junk from the keep, with nobody sitting on it. Ours is, and \((-1, 2, -2)\) proves it. On separable mail there’s a fast way in.

## Learn from one mistake at a time

In 1958 Frank Rosenblatt proposed a learner so simple that it sounds like a joke. He called it the **Perceptron**.

Here it is. Start with all weights at zero. Find a message you get wrong. If it’s junk, add it to the weights. If it’s keep, subtract it. Repeat until nothing is wrong.

That’s the whole algorithm. No solver, no calculus, no list of \(2^{1984}\) candidates.

Watch the first step. All weights are zero, so every message scores 0, so every message is wrong. Take the first one, A, which is junk and reads \((1, 3, 0)\) with the 1 glued on. Add it: the weights are now \((1, 3, 0)\).

In symbols, with a counter \(t\) for the steps: \(\mathbf w^{(1)} = (0, 0, 0)\) is where we start, and \(\mathbf w^{(t)}\) means the weights at step \(t\). The \(t\) is in brackets so that nobody takes it for a power. If example \(i\), with vector \(\mathbf x_i\) and label \(y_i\), has a signed score of 0 or less, we **update**:

\[ \mathbf w^{(t+1)} = \mathbf w^{(t)} + y_i \mathbf x_i. \]
Tip: On a mistake, add the message to the weights if it is junk, and subtract it if it is keep.
Formal: The Perceptron update, applied when \(y_i \langle \mathbf w^{(t)}, \mathbf x_i \rangle \le 0\).

Multiplying by \(y_i\) is what turns “add junk, subtract keep” into one line.

::: pencil
Do the rest yourself. The weights are \((1, 3, 0)\). Go through the eight messages from A downward, with the 1 glued on, until you meet a mistake. Update. Start again from A. How many updates before all eight are right?

:::: answer Check your answer
With \((1, 3, 0)\): A to D score 10, 7, 13 and 4, fine. E, the invitation \((1, 1, 2)\), scores 4, and it’s keep. Mistake. Subtract it: \((0, 2, -2)\).

With \((0, 2, -2)\): A to G are all right. H, the empty message \((1, 0, 0)\), scores 0. It’s keep, and the filter would even have said keep, but 0 is not above 0. Subtract it: \((-1, 2, -2)\).

Now all eight are right. **Three updates**, on A, E and H. And look at where you landed: \((-1, 2, -2)\) is bias term \(-1\), weight 2 on “free”, weight \(-2\) on “meeting”. That’s exactly the rule we made up by hand. The Perceptron found it from mistakes alone.

[[diagram:perceptron]]
::::
:::

Why does a mistake make the weights better? Look at your first update. Before it, A had a signed score of 0. After adding \((1, 3, 0)\), A scores \(1 + 9 + 0 = 10\). It gained its own entries, squared and added up.

That’s no accident. An update adds \(y_i \mathbf x_i\), so the signed score of that message grows by the inner product of \(\mathbf x_i\) with itself. The **length** of a vector, written \(\|\mathbf x\|\), is the square root of that sum of squares, so the gain is \(\|\mathbf x_i\|^2\). **Each update makes the message it came from less wrong, by its squared length.**

You fixed the first mistake in the table’s order every time. The algorithm doesn’t care which mistake you fix. Should you?

[[lab]]

::: fold The whole learner in Python
```python
S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1)]

def dot(u, v):
    return sum(a * b for a, b in zip(u, v))

def wrong(w):
    return [(x, y) for x, y in S
            if y * dot(w, (1,) + x) <= 0]

w, updates = [0, 0, 0], []
while wrong(w):
    x, y = wrong(w)[0]
    w = [wj + y * xj for wj, xj in zip(w, (1,) + x)]
    updates.append(x)
print(w, len(updates))
print(updates)
```

It prints

```text
[-1, 2, -2] 3
[(3, 0), (1, 2), (0, 0)]
```
:::

## Can it chase its tail?

Here’s what should bother you. An update helps one message and may well break three others. Help those, break some more. What stops this from going round forever?

On separable mail something does, and it’s my favorite argument in this lesson. **This is the hard part.** Take it slowly. It has exactly two counts in it.

**Count one: we keep agreeing more.** To keep score, we need weights we already know are good: \(\mathbf w^\star = (-1, 2, -2)\) gets every message right with a signed score of at least 1. (The star marks “known good”. The Perceptron never sees them.) How far do our weights agree with those? Take the inner product of the two. At the start it’s 0. Add A, and it goes up by A’s signed score under \(\mathbf w^\star\), which is 5. Every update does this, and every such score is at least 1. So after \(T\) updates the agreement is **at least \(T\)**.

**Count two: we don’t grow much.** Call the squared length of the weights their **size**: square the entries and add.

::: guess
After adding A, your weights are \((1, 3, 0)\), of size 10. Now the lunch \((1, 1, 2)\), of size 6, is wrong, and you subtract it. How big are the new weights?

- 16: That adds the two sizes. It’s what you’d get if the arrows met at a right angle, and these don’t.
- Somewhere from 10 to 16: A fair bet for adding two things. But this is a mistake we’re fixing.
+ Less than 10: Yes. They shrank.

---

The new weights are \((0, 2, -2)\), and \(4 + 4 = 8\). Every update obeys one piece of arithmetic: new size = old size, plus twice the message’s signed score, plus the message’s own size. Here,
\[ 8 = 10 + 2 \cdot (-4) + 6. \]
Tip: The new size of the weights is the old size, plus twice the message’s signed score, which is never above zero on a mistake, plus the size of the message.
Formal: Size means squared length.
:::

Now look at the middle term. We only update on a *mistake*, and a mistake means a signed score of 0 or less. So that term can never add anything. **An update raises the size by at most the size of the message**, and the biggest of our eight is C, \((1, 4, 2)\), with 21. After \(T\) updates the size is **at most \(21T\)**.

In arrows: what we add is the message times its label, and on a mistake that arrow points against the weights, or at best sideways.

[[diagram:stretch]]

Here are both counts on your three updates.

| after | agreement, at least \(T\) | size, at most \(21 T\) |
|---|---|---|
| start | 0 | 0 |
| adding A | 5 | 10 |
| subtracting the lunch | 8 | 8 |
| subtracting H | 9 | 9 |

Now put the two side by side. Two arrows can’t agree by more than their lengths multiplied. (That’s the **Cauchy–Schwarz inequality**, proved in a fold at the end of the next section.) The length of \(\mathbf w^\star\) is \(\sqrt{1 + 4 + 4} = 3\), and ours is at most \(\sqrt{21T}\). So
\[ T \le 3 \sqrt{21 T}. \]
Tip: The agreement, which is at least the number of updates, can never be larger than the two lengths multiplied together.
Formal: Cauchy–Schwarz, with \(\|\mathbf w^\star\| = 3\) and \(\|\mathbf w\| \le \sqrt{21T}\).

[[diagram:squeeze]]

The left side grows like \(T\), the right side only like \(\sqrt T\), and a straight line always overtakes a square root in the end. Divide by \(\sqrt T\) and square: \(T \le 9 \cdot 21 = 189\).

**The Perceptron cannot make more than 189 updates on these eight messages, in any order, ever.** We ran it once and saw three updates. This ceiling needed no run at all: it comes from the two counts, and it covers every order.

::: /guess

## Radius and margin

Where did 189 come from? Only two facts about the mail went in.

The 21 says how far the messages reach. The length of the longest one is the **radius** \(R\), so \(R^2 = 21\).

The 3 says how much room the good weights leave. Take their smallest signed score, 1, and divide by their length, 3. That’s the **margin**, \(\gamma\) (gamma): the distance from the closest message to the boundary. One warning. Because of the glued 1, that distance lives in three dimensions (1, “free”, “meeting”). The flat picture gives you the feel of it, empty room around a line, but don’t measure it with a ruler.

And \(189 = 21 \cdot 3^2\), which is \((R/\gamma)^2\).

**Theorem (mistake bound).** Let \(R\) be the length of the longest example, \(\mathbf w^\star\) any weights that give every example a positive signed score, and \(\gamma\) their margin. Then, whichever wrong message you pick at each step, the Perceptron makes at most \((R/\gamma)^2\) updates, and when it stops it has every example right.

::: formula
\[ \part{count}{T} \le \part{sq}{\left( \part{ratio}{\frac{\part{reach}{R}}{\part{gamma}{\min_i y_i \langle \mathbf w^\star, \mathbf x_i \rangle / \|\mathbf w^\star\|}}} \right)^2} \]

```python
X = [(1, 3, 0), (1, 2, 1), (1, 4, 2), (1, 1, 0),
     (1, 1, 2), (1, 0, 1), (1, 2, 3), (1, 0, 0)]
Y = [1, 1, 1, 1, -1, -1, -1, -1]
w_star = (-1, 2, -2)

def dot(u, v):
    return sum(a * b for a, b in zip(u, v))

R = <<reach|max(dot(x, x) ** 0.5 for x in X)>>
closest = min(y * dot(w_star, x) for x, y in zip(X, Y))
gamma = <<gamma|closest / dot(w_star, w_star) ** 0.5>>
bound = <<sq|(<<ratio|R / gamma>>) ** 2>>
print(round(R, 3), round(gamma, 3), round(bound, 1), <<count|3>> <= bound)
```

```text
4.583 0.333 189.0 True
```

- reach: The radius: the length of each message, and the largest of them.
  Here: \(\sqrt{21} \approx 4.58\).
- gamma: \(\min_i\) means “the smallest over all examples \(i\)”. The closest signed score, divided by the length of the weights.
  Here: \(1/3\).
- ratio: How far the mail reaches, compared with how much room there is.
  Here: \(4.58 / 0.333 \approx 13.7\).
- sq: Square it.
  Here: 189.
- count: The number of updates the Perceptron makes. The code puts in the 3 from our run.
  Here: \(3 \le 189\).
- all: Updates are at most (reach divided by room), squared.
  Here: a promise of 189, and a run of 3.
:::

Look at what *isn’t* in there. No number of examples. No number of words. Eight messages or a thousand, two words or fifty thousand: they matter only through what they do to the radius and the margin. Cleanly separated mail gets a low ceiling however much of it there is. Mail where junk and keep nearly touch gets a high one, and may be slow. There are even data sets where \(R/\gamma\) grows exponentially with the number of words, and then the ceiling is worthless and the Perceptron may really crawl.

And any separator gives a true ceiling. One with more room gives a lower one.

[[diagram:margin]]

On our eight messages the widest margin any separator can leave is about 0.384, which brings the ceiling down to about 142. That’s the best the theorem can say. The runs themselves stay far below it.

::: fold The full proof, the usual form with \(B\), and the widest separator
**The statement as it’s usually written.** Assume the examples \((\mathbf x_1, y_1), \dots, (\mathbf x_m, y_m)\) are separable, with the constant 1 already in each vector. Here \(m\) is the number of examples. Let \(R = \max_i \|\mathbf x_i\|\) and
\[ B = \min \{ \|\mathbf w\| \; : \; y_i \langle \mathbf w, \mathbf x_i \rangle \ge 1 \text{ for all } i \in [m] \}. \]
Tip: Of all the weight lists that give every example a signed score of at least 1, \(B\) is the length of the shortest.

In words: \([m]\) is lesson 1’s shorthand for \(\{1, \dots, m\}\); the braces collect the lengths of all weight vectors that give every example a signed score of at least 1; \(B\) is the smallest of those lengths. For our eight, \((-1, 2, -2)\) qualifies, so \(B \le 3\).

**Theorem.** The Perceptron stops after at most \((RB)^2\) updates, and when it stops, \(y_i \langle \mathbf w^{(t)}, \mathbf x_i \rangle > 0\) for every \(i \in [m]\).

**One inequality first (Cauchy–Schwarz).** For all vectors, \(\langle \mathbf u, \mathbf v \rangle \le \|\mathbf u\| \|\mathbf v\|\). For \(\mathbf u = (-1, 2, -2)\) and message C, \((1, 4, 2)\): 3 against \(3 \cdot 4.58 \approx 13.75\).

*Proof.* If \(\mathbf v = \mathbf 0\), both sides are 0. Otherwise a squared length is never negative, so for every number \(s\): \(0 \le \|\mathbf u - s \mathbf v\|^2 = \|\mathbf u\|^2 - 2s \langle \mathbf u, \mathbf v \rangle + s^2 \|\mathbf v\|^2\). Choose \(s = \langle \mathbf u, \mathbf v \rangle / \|\mathbf v\|^2\). That leaves \(0 \le \|\mathbf u\|^2 - \langle \mathbf u, \mathbf v \rangle^2 / \|\mathbf v\|^2\), so \(\langle \mathbf u, \mathbf v \rangle^2 \le \|\mathbf u\|^2 \|\mathbf v\|^2\), and we take square roots. \(\blacksquare\)

So \(\langle \mathbf u, \mathbf v \rangle / (\|\mathbf u\| \|\mathbf v\|)\) is never above 1. It’s the cosine of the angle between the two vectors.

*Proof of the theorem.* The last claim is free: the Perceptron stops only when no example has a signed score of 0 or less. The work is to show that it does stop. Fix any \(\mathbf w^\star\) with \(y_i \langle \mathbf w^\star, \mathbf x_i \rangle \ge 1\) for all \(i\). (One exists. Take any separator, and divide it by its smallest signed score, which is a minimum of finitely many positive numbers and so is positive. Dividing by a positive number changes no sign, and the smallest signed score becomes exactly 1.) Suppose there have been \(T \ge 1\) updates.

::: steps
The inner product with \(\mathbf w^\star\) grows by at least 1 at each update. If update \(t\) uses example \(i\), then \(\langle \mathbf w^\star, \mathbf w^{(t+1)} \rangle - \langle \mathbf w^\star, \mathbf w^{(t)} \rangle = \langle \mathbf w^\star, y_i \mathbf x_i \rangle = y_i \langle \mathbf w^\star, \mathbf x_i \rangle \ge 1\).

Why: the inner product is linear, and \(\mathbf w^\star\) was chosen to give every example at least 1.

So \(\langle \mathbf w^\star, \mathbf w^{(T+1)} \rangle \ge T\). Add the \(T\) differences: every middle value appears once with a plus and once with a minus and cancels, leaving the last value minus the first.

Why: the first value is \(\langle \mathbf w^\star, \mathbf 0 \rangle = 0\). This collapsing sum is called a telescoping sum.

The squared length grows by at most \(R^2\) per update: \(\|\mathbf w^{(t)} + y_i \mathbf x_i\|^2 = \|\mathbf w^{(t)}\|^2 + 2 y_i \langle \mathbf w^{(t)}, \mathbf x_i \rangle + y_i^2 \|\mathbf x_i\|^2 \le \|\mathbf w^{(t)}\|^2 + R^2\).

Why: example \(i\) was chosen *because* \(y_i \langle \mathbf w^{(t)}, \mathbf x_i \rangle \le 0\), so the middle term adds nothing positive. And \(y_i^2 = 1\), with \(\|\mathbf x_i\| \le R\). This is the one place the proof needs that we update only on mistakes.

So \(\|\mathbf w^{(T+1)}\|^2 \le T R^2\), that is, \(\|\mathbf w^{(T+1)}\| \le \sqrt T R\).

Why: we start at length 0 and apply the last step \(T\) times.

Combine: \(1 \ge \dfrac{\langle \mathbf w^\star, \mathbf w^{(T+1)} \rangle}{\|\mathbf w^\star\| \, \|\mathbf w^{(T+1)}\|} \ge \dfrac{T}{\|\mathbf w^\star\| \sqrt T R} = \dfrac{\sqrt T}{R \|\mathbf w^\star\|}\).

Why: the first inequality is Cauchy–Schwarz. The second makes the top smaller (at least \(T\)) and the bottom bigger (at most \(\|\mathbf w^\star\| \sqrt T R\)).

So \(T \le (R \|\mathbf w^\star\|)^2\). (If \(T = 0\) there’s nothing to prove.)

Why: rearrange the last line and square.

The bound holds for every such \(\mathbf w^\star\), and so for the shortest: \(T \le (RB)^2\). Every pass of the loop either updates or stops, so it stops.

Why: the set in the definition of \(B\) is closed and not empty, so it has a shortest member. (You can also skip this fact and take the greatest lower bound of the bounds.)
:::

\(\blacksquare\)

Watch the two counts and the cosine on our run, with \(R^2 = 21\):

```python
X = [(1, 3, 0), (1, 1, 2), (1, 0, 0)]
Y = [1, -1, -1]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
good, w = (-1, 2, -2), [0, 0, 0]
for t, (x, y) in enumerate(zip(X, Y), start=1):
    w = [wj + y * xj for wj, xj in zip(w, x)]
    cos = dot(good, w) / (dot(good, good) * dot(w, w)) ** 0.5
    print(t, dot(good, w), dot(w, w), t * 21, round(cos, 3))
```

It prints

```text
1 5 10 21 0.527
2 8 8 42 0.943
3 9 9 63 1.0
```

The second column never drops below \(t\), the third never passes \(21t\), and the cosine can never pass 1. Don’t expect steady progress, though. In the slowest order of the eight messages, five of the fifteen updates turn the weights *away* from \(\mathbf w^\star\). The two counts only promise the long run.

**The best margin.** A **unit vector** \(\mathbf u\) is one of length 1, and for it \(\gamma_{\mathbf u} = \min_i y_i \langle \mathbf u, \mathbf x_i \rangle\). Why is that a distance? For a unit \(\mathbf u\), the point \(\mathbf x - \langle \mathbf u, \mathbf x \rangle \mathbf u\) lies on the boundary (its score is 0), and the step from it to \(\mathbf x\) goes straight along \(\mathbf u\), at right angles to the boundary, so it’s the shortest way there. Its length is \(|\langle \mathbf u, \mathbf x \rangle|\), the size of the score without its sign. Let \(\gamma^\star = \sup_{\|\mathbf u\| = 1} \gamma_{\mathbf u}\), the largest margin over all unit vectors (\(\sup\) is the largest value, or the value approached if none reaches it).

**Claim.** \(B = 1/\gamma^\star\), so the bound reads \(T \le (R/\gamma^\star)^2\).

*Proof.* Take a unit \(\mathbf u\) with \(\gamma_{\mathbf u} > 0\). Then \(\mathbf u / \gamma_{\mathbf u}\) gives every example at least 1 and has length \(1/\gamma_{\mathbf u}\). So \(B \le 1/\gamma_{\mathbf u}\) (which is the margin form of the theorem, seen again), and taking the best \(\mathbf u\), \(B \le 1/\gamma^\star\). The other way: take any \(\mathbf w\) that gives every example at least 1, and let \(\mathbf u = \mathbf w / \|\mathbf w\|\). Then \(\gamma_{\mathbf u} \ge 1/\|\mathbf w\|\), so \(\gamma^\star \ge 1/\|\mathbf w\|\), that is, \(\|\mathbf w\| \ge 1/\gamma^\star\). So \(B \ge 1/\gamma^\star\). \(\blacksquare\)

A search over a fine grid finds it. Only the direction of the weights matters, and message H forces a negative bias term, so fix it at \(-1\):

```python
import math

S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1)]
X = [(1,) + x for x, _ in S]

def margin(w):
    n = math.sqrt(sum(c * c for c in w))
    return min(y * sum(a * b for a, b in zip(w, x)) / n
               for x, (_, y) in zip(X, S))

grid = [(-1, a / 30, b / 30) for a in range(-180, 181)
        for b in range(-180, 181)]
best = max(grid, key=margin)
g = margin(best)
print([round(c, 3) for c in best], round(g, 3))
print(round(1 / g, 3), round(21 / g ** 2, 1))
```

It prints

```text
[-1, 2.0, -1.333] 0.384
2.603 142.3
```

The widest separator is \((-1, 2, -\tfrac43)\), with margin about 0.384, so \(B \approx 2.603\) and \((RB)^2 \approx 142.3\). Solving the small optimization problem behind \(B\) exactly gives the same vector.
:::

## Operations wants a number

The facilities team is happy. Operations is not, or not yet. The Perceptron is going into the nightly job, and operations has one question before it signs: how long can it run? Not how long it ran when you tried it. The most it can *ever* take, for any order the messages happen to arrive in, written down before training starts.

One run proves nothing about tomorrow’s order. The theorem does. Find a line that separates tonight’s batch, and work out \((R/\gamma)^2\) for it. That number is your line’s **certificate**: the ceiling you put your name to. It holds for every order. It also holds for any other batch that reaches no farther than \(R\) and that your line clears with at least the same margin. It says nothing about mail your line gets wrong.

Below is a fresh batch of thirty messages, still on two words, so several of them land on the same dot. You move a line, the lab measures its margin and works out the certificate, and operations has a budget. A line that merely separates usually won’t fit. You need a roomy one. Judge by the number, not by eye, and get three batches in a row signed.

[[lab-act2]]

## What you have now

::: recap
- A **halfspace** scores a message as a weighted vote of its words plus a bias term, and answers with the sign. Gluing a 1 onto each message turns the bias term into one more weight.
- The **Perceptron** learns one by adding each wrongly scored junk message to the weights and subtracting each wrongly scored keep message.
- On separable mail it stops after at most \((R/\gamma)^2\) updates: radius over margin, squared, whatever the order. It’s a ceiling, not a forecast.
- The proof is two counts: agreement with a good separator grows at least like \(T\), the length of the weights at most like \(\sqrt T\).
:::

One thing we haven’t said: how many labelled messages does a halfspace need before you can trust it? If some halfspace is never wrong, roughly the number of words divided by the error you’ll accept, give or take a logarithm. The details are below, among the extra helpings.

## The next bug

The invitation arrives, the nightly job has a signed limit, and for once nobody is complaining. Then the product manager stops by with a mock-up of a new inbox. It sorts messages by how suspicious they look.

“Junk or keep is too blunt,” she says. “I want a number. What share of people would press ‘report junk’ on this one?”

Your halfspace computes a number, the score, and then throws everything away except its sign. Could it predict a percentage instead? And if you draw a line through the data to do that, can you prove that no other line does better? That’s next.

## Still not tired?

Extra helpings, in any order. Nothing here is needed to move on.

### The other way: hand it to a solver

There’s a second way to find a separating halfspace, and it starts with an argument.

::: talk
**Perceptron:** I learn from my mistakes. One at a time, five lines of code.

**Linear program:** I don’t make mistakes. You give me all the conditions at once and I find weights that satisfy them.

**Perceptron:** With somebody else’s code.

**Linear program:** With very good code. How long do you take?

**Perceptron:** At most \((RB)^2\) updates.

**Linear program:** And if \(B\) is astronomically large?

**Perceptron:** Then I’d rather not discuss it.
:::

A **linear program** asks you to make a weighted sum of unknowns as large as possible while a list of weighted sums stays at or above given numbers. Free solvers are fast in practice, and there are algorithms whose running time is polynomial in the number of conditions, the number of unknowns, and the bits used to write the numbers. Finding a separating halfspace fits the shape, after one rescaling.

::: fold Turning separable mail into a linear program, step by step
In general a linear program is
\[ \max_{\mathbf w \in \mathbb R^d} \; \langle \mathbf u, \mathbf w \rangle \quad \text{subject to} \quad A \mathbf w \ge \mathbf v. \]
Tip: Choose the unknowns that make the weighted sum as large as possible, while every one of the listed conditions still holds.

Here \(\mathbf w\) holds the unknowns, \(A\) is a **matrix** (a table of numbers) with \(m\) rows and \(d\) columns, and \(\mathbf v \in \mathbb R^m\), \(\mathbf u \in \mathbb R^d\) are fixed. A small one: find two weights with message A, \((3, 0)\), scoring at least 1 and the invitation \((1, 2)\) at most \(-1\), with \(w_1\) as small as you can.

::: formula
\[ \part{max}{\max_{\mathbf w}} \; \part{obj}{\langle \mathbf u, \mathbf w \rangle} \quad \text{subject to} \quad \part{cond}{\part{left}{A \mathbf w} \ge \part{right}{\mathbf v}}. \]

```python
A = [[3, 0], [-1, -2]]
v = [1, 1]
u = [-1, 0]

def value(w):
    Aw = <<left|[sum(a * c for a, c in zip(row, w)) for row in A]>>
    ok = <<cond|all(p >= q for p, q in zip(Aw, <<right|v>>))>>
    return <<obj|sum(p * q for p, q in zip(u, w))>> if ok else None

candidates = [(1, -1), (0.5, -1), (0.25, -1)]
print([value(w) for w in candidates])
print(<<max|max(value(w) for w in candidates[:2])>>)
```

```text
[-1, -0.5, None]
-0.5
```

- left: One number per row: that row’s inner product with \(\mathbf w\).
  Here: \((1, -1)\) gives \((3, 1)\).
- right: The right-hand sides.
  Here: \((1, 1)\).
- cond: \(\ge\) between lists compares entry by entry. A \(\mathbf w\) that passes is called **feasible**.
  Here: \((1,-1)\) passes, \((0.25, -1)\) doesn’t.
- obj: The thing to make large. With \(\mathbf u = (-1, 0)\) it’s \(-w_1\), so large means a small \(w_1\).
  Here: \(-1\) for \((1, -1)\).
- max: Over all feasible \(\mathbf w\), the largest value. The code only compares two candidates. A solver searches them all, and finds \(-\tfrac13\), for example at \(\mathbf w = (\tfrac13, -\tfrac23)\).
  Here: \(-0.5\) is merely the better of the two.
- all: Among the weights that pass every “at least” test, find one that makes the chosen sum largest.
  Here: two of three candidates pass, and a solver would do better than both.
:::

Our conditions, \(y_i \langle \mathbf w, \mathbf x_i \rangle > 0\), are strict, and a linear program wants \(\ge\). The fix is to rescale.

**Claim.** If \(S\) is separable, there’s a \(\bar{\mathbf w}\) with \(y_i \langle \bar{\mathbf w}, \mathbf x_i \rangle \ge 1\) for all \(i\). And any such vector is an ERM hypothesis, meaning one with the fewest possible mistakes on \(S\).

*Proof.* Take a separator \(\mathbf w^\star\) and let \(\gamma = \min_i y_i \langle \mathbf w^\star, \mathbf x_i \rangle\). It’s a minimum of finitely many positive numbers, so \(\gamma > 0\). Put \(\bar{\mathbf w} = \mathbf w^\star / \gamma\). For every \(i\), \(y_i \langle \bar{\mathbf w}, \mathbf x_i \rangle = y_i \langle \mathbf w^\star, \mathbf x_i \rangle / \gamma \ge \gamma / \gamma = 1\). The converse: a signed score of at least 1 is positive, so every example is right. \(\blacksquare\)

Multiplying weights by a positive number never changes a sign, so it never changes the rule. That freedom is what we spent.

So set \(A_{i,j} = y_i x_{i,j}\) (row \(i\), column \(j\): entry \(j\) of message \(i\), flipped if the message is keep), \(\mathbf v = (1, \dots, 1)\), and since every feasible point is equally good, \(\mathbf u = (0, \dots, 0)\). Here is the rescaling on our eight, starting from a separator whose smallest signed score is only 0.5:

```python
S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1)]
A = [[y * c for c in (1,) + x] for x, y in S]

def Aw(w):
    return [sum(a * wj for a, wj in zip(row, w)) for row in A]

w_star = (-0.5, 1.5, -1)
gamma = min(Aw(w_star))
w_bar = [wj / gamma for wj in w_star]
print(Aw(w_star))
print(gamma, w_bar)
print(Aw(w_bar))
```

It prints

```text
[4.0, 1.5, 3.5, 1.0, 1.0, 1.5, 0.5, 0.5]
0.5 [-1.0, 3.0, -2.0]
[8.0, 3.0, 7.0, 2.0, 2.0, 3.0, 1.0, 1.0]
```

**Cost.** Building \(A\) takes \(O(md)\) time and space (lesson 8’s big O: at most a constant times \(m\) times \(d\)), and a polynomial-time solver then needs time polynomial in \(m\), \(d\) and the number of bits. Which polynomial depends on the solver.
:::

The Perceptron’s bill, for comparison: it keeps one vector, so \(O(d)\) memory beyond the data. Each pass looks for a mistake in \(O(md)\) time, and there are at most \((RB)^2\) updates, so \(O(md(RB)^2)\) in total. On mail that isn’t separable it never stops, so real code caps the number of updates. Predicting one message costs \(O(d)\) either way.

### How many labels does a weighted vote need?

The weights are real numbers, so the class is infinite, and lesson 6a’s tool is the one to use. A class **shatters** a set of points when it can label them in every possible way, and its **VC dimension** is the size of the largest set it shatters.

**Theorem (homogeneous halfspaces).** The VC dimension of the halfspaces with no bias term in \(\mathbb R^d\) is \(d\).

**Theorem (halfspaces).** The VC dimension of \(HS_d\), with a bias term, is \(d + 1\).

::: fold Both proofs: a set that is shattered, and why a bigger one never is
*Proof of the first theorem.* **A shattered set of size \(d\).** Let \(\mathbf e_i\) be all zeros except a 1 in place \(i\). Given any labels \(y_1, \dots, y_d\), take \(\mathbf w = (y_1, \dots, y_d)\). Then \(\langle \mathbf w, \mathbf e_i \rangle = y_i\). Every labelling is achieved.

**No set of size \(d + 1\).** Take any \(d + 1\) vectors \(\mathbf x_1, \dots, \mathbf x_{d+1}\) in \(\mathbb R^d\). A fact of linear algebra: more than \(d\) vectors in \(\mathbb R^d\) are linearly dependent, so there are numbers \(a_i\), not all zero, with \(\sum_i a_i \mathbf x_i = \mathbf 0\). Flip all their signs if needed, so that some \(a_i\) is positive. Let \(I\) hold the positions with \(a_i > 0\) (not empty) and \(J\) those with \(a_j < 0\) (maybe empty). Move the negative terms to the other side:

::: formula
\[ \part{lhs}{\sum_{i \in I} \part{ai}{a_i \mathbf x_i}} = \part{rhs}{\sum_{j \in J} \part{aj}{|a_j| \mathbf x_j}}. \]

```python
X = [(1, 0, 0), (0, 1, 0), (0, 0, 1), (1, 1, 1)]
a = (1, 1, 1, -1)

def add(rows):
    return tuple(sum(col) for col in zip((0, 0, 0), *rows))

I = [i for i in range(4) if a[i] > 0]
J = [j for j in range(4) if a[j] < 0]
left = <<lhs|add(<<ai|tuple(a[i] * c for c in X[i])>> for i in I)>>
right = <<rhs|add(<<aj|tuple(abs(a[j]) * c for c in X[j])>> for j in J)>>
print(left, right)
```

```text
(1, 1, 1) (1, 1, 1)
```

- ai: A point times its positive weight.
  Here: \(\mathbf e_1\), \(\mathbf e_2\), \(\mathbf e_3\), each times 1.
- lhs: Add over the positions in \(I\) only.
  Here: \((1,1,1)\).
- aj: \(|a_j|\) is the size of \(a_j\) without its sign.
  Here: \(1 \cdot (1,1,1)\).
- rhs: Add over \(J\).
  Here: \((1,1,1)\).
- all: Some of the points, weighted positively, add up to the same vector as the others, weighted positively.
  Here: \(\mathbf e_1 + \mathbf e_2 + \mathbf e_3 = (1,1,1)\).
:::

Now ask for the labelling “\(+1\) on \(I\), \(-1\) everywhere else”, and suppose \(\mathbf w\) delivers it. So \(\langle \mathbf w, \mathbf x_i \rangle > 0\) on \(I\) and \(\langle \mathbf w, \mathbf x_j \rangle \le 0\) on \(J\). Take the inner product of both sides above with \(\mathbf w\):
\[ 0 < \sum_{i \in I} a_i \langle \mathbf x_i, \mathbf w \rangle = \sum_{j \in J} |a_j| \langle \mathbf x_j, \mathbf w \rangle \le 0. \]
Tip: The same quantity is positive when counted one way and zero or less when counted the other way, which can’t happen.
Formal: Inner product of \(\mathbf w\) with both sides of the dependence; \(I\) is not empty.

The left is positive because \(I\) has at least one term and all its terms are positive. The right is at most 0 (an empty sum is 0). So \(0 < 0\), which is absurd. That labelling can’t be had. \(\blacksquare\)

[[diagram:vc]]

*Proof of the second theorem.* **A shattered set of size \(d + 1\):** \(\mathbf 0, \mathbf e_1, \dots, \mathbf e_d\). Given labels \(y_0\) for \(\mathbf 0\) and \(y_i\) for \(\mathbf e_i\), take \(b = y_0/2\) and \(w_i = y_i - y_0/2\). The score at \(\mathbf 0\) is \(y_0/2\), with sign \(y_0\). At \(\mathbf e_i\) it’s \(w_i + b = y_i\).

**No set of size \(d + 2\):** if \(HS_d\) shattered \(d + 2\) points, glue a 1 onto each. Every \((\mathbf w, b)\) becomes a homogeneous halfspace \((b, \mathbf w)\) with the same scores. So homogeneous halfspaces in \(\mathbb R^{d+1}\) would shatter \(d + 2\) points, against the first theorem. \(\blacksquare\)

Python checks all 16 labellings for \(d = 3\):

```python
import itertools

d = 3
X = [(0,) * d] + [tuple(int(i == j) for j in range(d))
                  for i in range(d)]
sign = lambda a: 1 if a > 0 else -1
for y in itertools.product((1, -1), repeat=d + 1):
    b = y[0] / 2
    w = [yi - b for yi in y[1:]]
    h = [sign(sum(p * q for p, q in zip(w, x)) + b) for x in X]
    assert h == list(y)
print(2 ** (d + 1), "labellings, all achieved")
```

It prints `16 labellings, all achieved`.
:::

So thirty words give VC dimension 31, and lesson 6a’s theorem turns that into labels. Write \(\varepsilon\) for the true risk you’ll accept (the share of fresh mail the rule gets wrong) and \(\delta\) for the chance of an unlucky batch of examples. In the separable case there are constants \(C_1, C_2\) with

::: formula
\[ \part{low}{C_1 \frac{(d + 1) + \log(1/\delta)}{\varepsilon}} \le \part{m}{m_{HS_d}(\varepsilon, \delta)} \le \part{up}{C_2 \frac{(d + 1) \log(1/\varepsilon) + \log(1/\delta)}{\varepsilon}}. \]

```python
import math

d, eps, delta = 30, 0.1, 0.05
lower = <<low|((d + 1) + math.log(1 / delta)) / eps>>
upper = <<up|((d + 1) * math.log(1 / eps) + math.log(1 / delta)) / eps>>
<<m|print(round(lower, 1), round(upper, 1))>>
```

```text
340.0 743.8
```

- low: No learner at all gets by with fewer. \(\log\) is the natural logarithm.
  Here: \(C_1\) times 340.
- m: The **sample complexity** from lesson 3: the labelled examples needed so that, with probability at least \(1 - \delta\), the true risk is at most \(\varepsilon\). The code prints the two fractions that fence it in.
  Here: somewhere between the two.
- up: ERM never needs more. The Perceptron and the linear program are both ERM on separable mail.
  Here: \(C_2\) times 743.8.
- all: The labels needed are about the VC dimension over the accuracy, give or take a log and a constant.
  Here: hundreds of labels for thirty words, times constants the theorem doesn’t name.
:::

### What people get wrong

**“The Perceptron needs about \((RB)^2\) updates.”** It needs at most that. On our eight messages the best promise is 142, and the slowest of the 40,320 orders takes 15.

**“Any separator certifies \((RB)^2\).”** A separator you happen to have certifies \((R/\gamma)^2\) with *its* margin, which can be far bigger. \((-1, 2, -2)\) gives 189, \((-0.5, 1.5, -1)\) gives 294. Only the widest gives \((RB)^2\).

**“Halfspaces are easy to learn.”** Separable ones are, and if lesson 2’s realizability holds (some halfspace is never wrong on any mail), your examples are always separable. Without separability, finding the fewest-mistakes halfspace is computationally hard, and people change the thing they minimize. Later on we will too.

**“The bias term is the inductive bias.”** Same word, different ideas. The bias term is one weight. The inductive bias is your decision to search halfspaces at all.

### Concept check

Write an answer with a reason before you open one.

**1. A colleague drops the constant 1 “to save memory”.** The Perceptron now runs on the raw two-word counts, with no bias term. The empty message H, \((0, 0)\), labelled keep, is in the training data. What happens, and what does the mistake bound say?

::: fold Check your answer to question 1
H scores 0 under all weights, so its signed score is 0 forever and it’s always a mistake to the learner. Updating on it adds nothing, and the loop never ends, whatever order you use. The rule may even file H correctly, since a score of 0 counts as keep. Training doesn’t accept 0. No weights give H a signed score above zero, so the data isn’t separable, the set in the definition of \(B\) is empty, and the theorem promises nothing. It isn’t broken: its assumption is. Keep the 1.
:::

**2. A fussier Perceptron** also updates on messages it gets right but with a signed score below 1. Where does the proof use “update only on mistakes”, and what bound does the variant get?

::: fold Check your answer to question 2
Only in the step about the squared length, where the middle term \(2 y_i \langle \mathbf w, \mathbf x_i \rangle\) is dropped. The step about agreement with \(\mathbf w^\star\) never needs it. In the variant the middle term is below 2, so the squared length grows by at most \(R^2 + 2\). Then \(T \le \|\mathbf w^\star\| \sqrt{T (R^2 + 2)}\), giving \(T \le B^2 (R^2 + 2)\): about 155.9 here, against 142.3. In exchange, when it stops every example has a signed score of at least 1.
:::

**3. Someone proposes \((-3, 5, -4)\)** as the line to certify for the eight messages. Does it separate them? What does it certify, and would you hand it to operations?

::: fold Check your answer to question 3
The signed scores are 12, 3, 9, 2, 6, 7, 5, 3, all positive. The smallest is 2 and the squared length is 50, so it certifies \(21 \cdot 50 / 4 = 262.5\). That’s a true promise, only a loose one. Hand over \((-1, 2, -2)\), with 189, or the widest, with 142.3.
:::

### The code, and build it yourself

::: fold Write the two learners yourself
The pseudocode. Each vector already has the constant 1, so it has \(n = d + 1\) entries: the number of unknown weights.

```
HalfspaceLP(S):
  for i = 1..m:
    for j = 1..n:
      A[i][j] ← y_i · x_{i,j}
  v ← (1, ..., 1);  u ← (0, ..., 0)
  w ← LPSolve(maximize ⟨u, w⟩ subject to A w ≥ v)
  return h(x) = sign(⟨w, x⟩)

Perceptron(S):
  w ← (0, ..., 0)
  loop:
    if some i has y_i · ⟨w, x_i⟩ ≤ 0:
      w ← w + y_i · x_i
    else:
      return h(x) = sign(⟨w, x⟩)
```

Now fill in the functions, standard library only:

```python
import itertools

S8 = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
      ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1)]
S10 = S8 + [((2, 1), -1), ((1, 2), 1)]

def lift(x): ...
def lp_matrix(S): ...
def lp_vertex_solve(A, v): ...
def perceptron(S, max_updates=10_000): ...
def certified_bound(S, w): ...

if __name__ == "__main__":
    A, v, u = lp_matrix(S8)
    assert A[0] == [1, 3, 0] and A[4] == [-1, -1, -2]
    assert v == [1] * 8 and u == [0, 0, 0]
    w = lp_vertex_solve(A, v)
    assert all(sum(a * c for a, c in zip(r, w)) >= 1 - 1e-9
               for r in A)
    assert perceptron(S8) == ([-1, 2, -2], 3)
    assert abs(certified_bound(S8, (-1, 2, -2)) - 189) < 1e-9
    assert abs(certified_bound(S8, (-0.5, 1.5, -1)) - 294) < 1e-9
    assert perceptron(S10) is None
    assert lp_vertex_solve(*lp_matrix(S10)[:2]) is None
```

1. `lift(x)` puts the constant 1 in front. `lp_matrix(S)` returns \(A\), \(\mathbf v\) and \(\mathbf u\) as lists.
2. `perceptron` fixes the first mistake in list order, returns `(w, T)` with `w` a list, and returns `None` once it has made `max_updates` updates without separating. `S10` adds two messages your users disagree on.
3. `certified_bound(S, w)` returns \((R \|\mathbf w\| / \min_i y_i \langle \mathbf w, \mathbf x_i \rangle)^2\). Convince yourself that multiplying \(\mathbf w\) by a positive number doesn’t change it.
4. `lp_vertex_solve` is a tiny solver: if some \(\mathbf w\) satisfies all the conditions and the rows of \(A\) span the space, then some corner does, where \(n\) independent conditions hold with equality. Try every set of \(n\) rows, solve those \(n\) equations by Gaussian elimination, and return the first solution that passes all \(m\) conditions, or `None`. How many sets can it try, and why is that hopeless for thirty words?
5. Shuffle `S8` a hundred times and record the update counts. Does any order come near 142?
:::

::: fold Answers to the two questions in the list
Item 4: up to \(\binom{m}{n}\) sets, the number of ways to choose \(n\) rows out of \(m\). With thirty words \(n = 31\), and even 100 messages give about \(10^{25}\) sets. Item 5: no. Over all 40,320 orders the most is 15.
:::

### Problems

**Problem 1: make the ceiling bite.** On our eight messages the Perceptron never came near its ceiling. Can it ever? Pick any number \(m\). Invent a vocabulary of \(d\) words, \(m\) messages \(\mathbf x_i\) no longer than 1, with labels \(y_i\), and good weights \(\mathbf w^\star\) with \(\|\mathbf w^\star\|^2 = m\) and every \(y_i \langle \mathbf w^\star, \mathbf x_i \rangle\) at least 1. That makes \((RB)^2 \le m\). Now do it so that the Perceptron, run on these vectors as they are, needs all \(m\) updates.

::: fold Hint for problem 1
Give every example a direction of its own.
:::

::: fold Solution for problem 1
Take \(d = m\), let \(\mathbf x_i\) be all zeros except a 1 in place \(i\), all labels \(+1\), and \(\mathbf w^\star = (1, \dots, 1)\). Then \(R = 1\), \(\|\mathbf w^\star\|^2 = m\), and every signed score under \(\mathbf w^\star\) is 1. Starting from zero, an update on \(\mathbf x_i\) changes only place \(i\). So a message not yet used still scores 0, which is a mistake. Every example needs its own update, in any order: \(m\) updates, and then all scores are 1 and it stops. Since \(m \le (RB)^2 \le m\), the bound is met exactly.
:::

**Problem 2: the “looks like this one” filter (part b is harder).** Someone proposes a different rule: keep one template \(\mathbf v\), and junk (label 1) every message within distance \(r > 0\) of it, so when \(\|\mathbf x - \mathbf v\| \le r\). Everything else gets 0. Geometers call that a ball. How many messages can such rules shatter? (a) Give each message one extra number, its own squared length: \(\phi(\mathbf x) = (\mathbf x, \|\mathbf x\|^2)\). Show that whatever balls can shatter, halfspaces can shatter after \(\phi\), and get a ceiling on the VC dimension. (Here let a score of exactly 0 count as \(+1\).) (b) Find \(d + 1\) points that balls do shatter, so that \(d + 1 \le \mathrm{VCdim} \le d + 2\).

::: fold Hints for problem 2
(a) Square both sides of \(\|\mathbf x - \mathbf v\| \le r\) and sort the terms: which involve \(\|\mathbf x\|^2\), which are linear in \(\mathbf x\), which are constant? (b) Put all the points on the sphere of radius 1, where \(\|\mathbf x\|^2\) is always 1.
:::

::: fold Solution for problem 2
(a) \(\|\mathbf x - \mathbf v\|^2 \le r^2\) says \(\langle (2 \mathbf v, -1), \phi(\mathbf x) \rangle + (r^2 - \|\mathbf v\|^2) \ge 0\): a halfspace with a bias term in \(\mathbb R^{d+1}\). So every labelling a ball produces, a halfspace produces on the images. The choice \(\operatorname{sign}(0) = +1\) doesn’t change the VC dimension: flipping the weights and then every label turns one convention into the other, and flipping every label keeps a shattered set shattered. So the VC dimension of balls is at most that of \(HS_{d+1}\), which is \(d + 2\).

(b) Take the corners of a regular simplex, \(d + 1\) points of length 1 that don’t all lie on one hyperplane (for \(d = 2\), an equilateral triangle). For \(\|\mathbf x\| = 1\), being in the ball means \(\langle \mathbf v, \mathbf x \rangle \ge c\), where \(c = (1 + \|\mathbf v\|^2 - r^2)/2\). Give labels \(t_i = \pm 1\). The vectors \((1, \mathbf x_i)\) are independent, so we can solve \(\langle \mathbf v, \mathbf x_i \rangle - c = t_i\) exactly. Then \(r^2 = 1 + \|\mathbf v\|^2 - 2c\), and \(\|\mathbf x_i - \mathbf v\|^2 = r^2 - 2 t_i\). If some \(t_i = +1\), this gives \(r^2 \ge 2\), a real radius. If every \(t_i = -1\), take instead the ball of radius \(\tfrac12\) around the origin, which holds none of them. So all labellings are achieved: \(\mathrm{VCdim} \ge d + 1\).
:::
