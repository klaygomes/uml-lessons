# Decision Trees

## Explain yourself

A user forwards you one message with a single line on top: “Why is this in my junk folder?” You’d love to have an answer. So would the auditor, because compliance has just ruled that every filtering decision must be explained: not “we’re right on average”, but *this* message, for *these* reasons, in words a person can check and dispute.

So you open your filter and look. The junk folder’s score beat the other folders’ scores by 0.12. Each score is a sum over thousands of word weights: 0.31 for “free”, minus 0.07 for “meeting”, 0.004 for “Tuesday”, minus 0.0009 for “regards”, and on, and on. You print it all and hand it over.

The auditor turns a few pages, politely. “So why was it junk?”

And there’s nothing to say. The filter is accurate, it even has a certificate, and not one person alive can read it. “I sign what I can check,” she says.

What could anybody check? Probably the thing you’d write if somebody asked you to code a filter by hand: “Unknown sender? Then look at the subject. Says FREE? Junk. No? Then is there a link…” A short cascade of yes/no questions.

Lovely to read. But you’ve been asked for more than readable since lesson 2. **Can a filter that reads like a checklist be learned from examples, and still come with a certificate?**

## A filter you can read aloud

Let’s take lesson 1’s four yes/no features, the bits FLUN: the subject says “FREE” (F), there’s a link (L), the sender is unknown (U), it was sent at night (N). Labels are 1 for junk and 0 for keep. Here’s a filter the auditor would enjoy.

[[diagram:tree]]

You start at the top, the **root**, and answer its question. You follow the matching branch and answer the next one. You stop at a box with a label and no question, a **leaf**. The boxes that ask are the **internal nodes**.

Now the good part: every trip from the root to a leaf is a sentence. “Unknown sender, no FREE, but there’s a link: junk.” That’s the whole explanation for that message, and your user can argue with any piece of it.

::: pencil
Take message 1110 (FREE, link, unknown sender, sent by day) and then 0010 (unknown sender, nothing else). Which boxes does each visit, and what are the two verdicts?

:::: answer Check your answer
1110: unknown? yes. FREE? yes. **Junk.** Two questions, and the link never gets asked about.

0010: unknown? yes. FREE? no. Link? no. **Keep.** Night never comes up for anybody: no box asks about it.
::::
:::

You already know what a decision tree is. Here it is written so that nobody can argue about it. Three pieces of notation first. \(\{0,1\}^d\) is the set of all strings of \(d\) bits, so with FLUN, \(d = 4\) and there are 16 possible messages. \([d]\) is short for the feature numbers \(1, \dots, d\). And \(x_i\) is bit number \(i\) of the message \(x\).

**Definition (decision tree).** A **decision tree** over \(\{0,1\}^d\) is a finite rooted binary tree in which every internal node is labelled by a feature index \(i \in [d]\) and has exactly two children, a “yes” child and a “no” child, and every leaf is labelled by a value in \(\{0, 1\}\). The hypothesis \(h: \{0,1\}^d \to \{0, 1\}\) it defines works like this: start at the root; at an internal node labelled \(i\), go to the “yes” child if \(x_i = 1\) and to the “no” child if \(x_i = 0\); when you reach a leaf, return its label.

The **size** \(n\) of a tree counts all its nodes, asking and answering, and its **depth** is the largest number of internal nodes on any path down from the root. Ours has \(n = 7\) and depth 3.

::: fold Splitting rules, the tree in Python, and why two children
The test at a node, \(\mathbb 1[x_i = 1]\), is its **splitting rule**. The **indicator** \(\mathbb 1[\cdot]\) is 1 when the statement inside is true and 0 when it isn’t.

A node is a triple (question, “yes” child, “no” child), and a leaf is a bare label.

```python
tree = ("U", ("F", 1, ("L", 1, 0)), 0)
idx = {"F": 0, "L": 1, "U": 2, "N": 3}

def h(t, x):
    while not isinstance(t, int):
        i, yes, no = t
        t = yes if x[idx[i]] == 1 else no
    return t

print(h(tree, (1, 1, 1, 0)), h(tree, (0, 1, 1, 1)),
      h(tree, (1, 1, 0, 0)), h(tree, (0, 0, 1, 0)))
```

It prints `1 1 0 0`: 1110 is junk by FREE, 0111 by its link, 1100 is kept because the sender is known, and 0010 has neither FREE nor a link.

Why does every internal node need two children? A node with one child asks a question and then ignores the answer. Replace it by that child and no prediction changes, so we lose nothing by forbidding it, and the counting later gets much cleaner.

A feature that’s a number, such as the hour a message was sent, gets a threshold question, \(\mathbb 1[x_i < \theta]\): “is the hour below 6?” That’s lesson 10a’s decision stump, used as one question inside a tree. It comes back [at the end](#numbers-thresholds); until then everything is yes/no.
:::

## One question at a time

You won’t write these trees by hand. You want a learner that reads labelled messages and builds one. The obvious way: start with a single leaf that gives the majority label. Then pick a leaf, ask “which question would help most *here*?”, and either split it on the best one or decide to leave it alone.

Make it small enough to count. Your users label one message of each of the 16 kinds FLUN, and the truth is the tree in the picture: junk exactly when the sender is unknown and the message says FREE or has a link. That makes 6 junk messages out of 16.

With no question at all, the best leaf says “keep” and gets those 6 wrong.

Now split the root on U. Eight messages go each way. On the unknown side 6 of 8 are junk, so that leaf says junk and misses 2. On the known side nothing is junk, so “keep” misses none. From 6 mistakes to 2: the training error falls from \(6/16\) to \(2/16\).

That drop, 0.25, is the **gain** of asking about U, measured by training error. In general: if a share \(a\) of the messages in a leaf are junk, the leaf mislabels the smaller group, a share \(C(a) = \min\{a, 1-a\}\). The gain is the leaf’s \(C\) before the split, minus the \(C\)s of the two new leaves, each counted by how many messages it receives. F, L and N get 0 at the root, so U wins.

So far, so sensible. Now stand at the unknown-sender leaf: 8 messages, 6 junk. Split it on F, and the FREE side holds 4 messages, all junk, while the other side holds 2 junk out of 4. Split it on N, the night bit, which has nothing to do with anything, and each side holds 3 junk out of 4.

::: guess
Count the mistakes each split leaves. Which question does training error prefer? (Answer, or press the button: the picture and the fix are behind this box.)

- F, of course: It looks far better, doesn’t it? Now count its mistakes: none on the FREE side, and two on the other side.
- N: N teaches nothing. But does it score any worse than F?
+ It can’t tell them apart: Yes. Both leave 2 mistakes, exactly as many as before. Both gains are 0.
:::

[[diagram:split]]

That’s a scandal. F just cleared half the leaf completely, and the next question (L) would finish the job. Training error only notices a split that **flips a majority** somewhere, and neither side here changed its mind.

We need a score that rewards a leaf for getting purer, even before any label flips. The way to see it is to draw the score \(C\) as a curve over the junk share \(a\). A split’s two children are two points on that curve. Join them with a straight line, a **chord**. The leaf you’re splitting has a junk share in between: the children’s average, each counted by its size. So at that spot, the curve shows the leaf’s score and the chord shows the average score of its children. **The gain is the height from the chord up to the curve.**

[[diagram:gain-curves]]

Training error is made of straight pieces, so a chord inside one half lies right on it: no room, no gain. A curve that bulges upward, like the dome, stands above every chord, so any split that changes the junk share shows a gap.

::: pencil
Use the picture, no formula. The night split gives two children with a junk share of 0.75 each. Where’s the chord, and how big is the gain under the dome?

:::: answer Check your answer
Both children sit at the same point, 0.75, and so does their parent. There’s no line to draw and no height to climb: gain 0, under the dome and under any other curve. A bulging score rewards purity, and still gives N nothing.
::::
:::

::: /guess

The first popular curve for the job is called **entropy**: how surprised you’d be, on average, by the label of a message picked from the leaf, counted in bits. A leaf that’s all junk or all keep holds no surprise (0). A half-and-half leaf is a fair coin (1).

::: formula
\[ \part{ent}{C(a)} = \part{junk}{-a \, \part{log}{\log_2 a}} \part{keep}{{} - (1 - a) \log_2 (1 - a)}, \]

```python
import math
a = 0.75
junk = <<junk|-a * <<log|math.log2(a)>>>>
keep = <<keep|-(1 - a) * math.log2(1 - a)>>
<<ent|C>> = junk + keep
print(round(junk, 3), round(keep, 3), round(C, 3))
```

```text
0.311 0.5 0.811
```

- log: \(\log_2\) asks which power of 2 gives \(a\). For a fraction it’s negative, so the minus sign in front turns it positive: a surprise. The rarer the outcome, the bigger the surprise.
  Here: \(-\log_2 0.75 \approx 0.415\), and for keep, \(-\log_2 0.25 = 2\).
- junk: The surprise of seeing junk, times how often you see it.
  Here: \(0.75 \times 0.415 \approx 0.311\).
- keep: The same for keep. When a leaf is pure, one of these would be \(0 \log_2 0\), which we agree to read as 0: what never happens adds nothing.
  Here: \(0.25 \times 2 = 0.5\).
- ent: The average surprise of the label, in bits.
  Here: 0.811 bits.
- all: Each outcome’s surprise, weighted by how often it happens.
:::

::: pencil
Your turn with real numbers. The root holds 6 junk of 16, entropy 0.954. Split on U: the unknown half has entropy 0.811, the known half is all keep. How much does U lower the entropy?

:::: answer Check your answer
The halves are equal, so the children average \(0.5 \times 0.811 + 0.5 \times 0 \approx 0.405\). The drop is \(0.954 - 0.405 = 0.549\). That’s U’s gain with entropy, and no other question comes close: F and L get 0.049, N gets 0.
::::
:::

With entropy as \(C\), the gain is called the **information gain**. What you just did works for any leaf and any question. Name the messages in the leaf \(S\) and the question’s feature \(i\). Then let \(q\) be the share of \(S\) that has feature \(i\), and \(p_1\), \(p_0\) the junk shares on the “yes” and “no” sides. The leaf’s own junk share is their weighted average, \(p = q p_1 + (1-q) p_0\).

::: formula
\[ \begin{aligned} \mathrm{Gain}(S, i) = {} & \part{before}{C\big(\part{avg}{q p_1 + (1 - q) p_0}\big)} \\ & - \part{after}{\big(q\, C(p_1) + (1 - q)\, C(p_0)\big)}. \end{aligned} \]

```python
import math

def C(a):
    return sum(-p * math.log2(p) for p in (a, 1 - a) if p > 0)

q, p1, p0 = 4 / 8, 4 / 4, 2 / 4
p = <<avg|q * p1 + (1 - q) * p0>>
before = <<before|C(p)>>
after = <<after|q * C(p1) + (1 - q) * C(p0)>>
print(p, round(before, 3), after, round(before - after, 3))
```

```text
0.75 0.811 0.5 0.311
```

- avg: The junk share of the leaf before splitting, rebuilt from its two halves.
  Here: split on F, \(0.5 \times 1 + 0.5 \times 0.5 = 0.75\), and indeed 6 of 8 are junk.
- before: The score of the parent: the curve at the average.
  Here: entropy at 0.75 is 0.811.
- after: The average score of the children, each counted by its size. If one side gets no message, its weight is 0 and we drop it.
  Here: \(0.5 \times 0 + 0.5 \times 1 = 0.5\).
- all: How much lower the children’s average is than the parent’s score: how much purer the split made things.
  Here: \(0.811 - 0.5 = 0.311\). With training error as \(C\), the same split gives \(0.25 - 0.25 = 0\).
:::

The other popular curve is the **Gini index**, \(C(a) = 2a(1-a)\): draw a message from the leaf, put it back, and draw again, independently. It’s the chance that the two labels differ. At \(a = 0.75\) that’s 0.375. It bulges too, so it works the same way.

::: fold The three gains on every question, in Python
At the root, and then at the unknown-sender node. Each line lists the gains of F, L, U, N.

```python
import itertools, math

def H(a):
    return sum(-p * math.log2(p) for p in (a, 1 - a) if p > 0)

C = {"err": lambda a: min(a, 1 - a), "info": H,
     "gini": lambda a: 2 * a * (1 - a)}
X = itertools.product([0, 1], repeat=4)
S = [(x, int(x[2] and (x[0] or x[1]))) for x in X]
P = lambda T: sum(y for _, y in T) / len(T)

def gain(S, i, c):
    parts = [[z for z in S if z[0][i] == v] for v in (1, 0)]
    after = sum(len(T) / len(S) * c(P(T)) for T in parts if T)
    return c(P(S)) - after

for T in (S, [z for z in S if z[0][2] == 1]):
    for name, c in C.items():
        print(name, [round(gain(T, i, c), 3) for i in range(4)])
```

It prints:

```
err [0.0, 0.0, 0.25, 0.0]
info [0.049, 0.049, 0.549, 0.0]
gini [0.031, 0.031, 0.281, 0.0]
err [0.0, 0.0, 0.0, 0.0]
info [0.311, 0.311, 0.0, 0.0]
gini [0.125, 0.125, 0.0, 0.0]
```

All three pick U at the root. One level down, training error sees nothing at all, and the other two see at once that F and L matter and N doesn’t. (Changing the base of the logarithm multiplies every information gain by the same constant, so it never changes which question wins. We use base 2.)
:::

::: cauliflower
The proof that the two curves never miss such a split is in the next fold. It needs a little calculus, and nothing later depends on the details, so it can wait for a second reading.
:::

::: fold The statement in full, and its proof
In the math, \(\mathbb P_S[\cdot]\) is the probability when an example is drawn uniformly from \(S\), which is just the fraction of the examples of \(S\) it holds for, and the bar in \(\mathbb P_S[y = 1 \mid x_i = 1]\) reads “among those with”. So \(q = \mathbb P_S[x_i = 1]\), \(p_1 = \mathbb P_S[y = 1 \mid x_i = 1]\), \(p_0 = \mathbb P_S[y = 1 \mid x_i = 0]\) and \(p = \mathbb P_S[y = 1] = q p_1 + (1-q) p_0\), by the law of total probability.

A function \(C\) on \([0,1]\) is **concave** if \(C(qa + (1-q)a') \ge q C(a) + (1-q) C(a')\) for all \(a, a', q \in [0,1]\): the chord between any two points of its graph lies on or below the graph. It’s **strictly concave** if the inequality is strict whenever \(a \ne a'\) and \(0 < q < 1\).

**Proposition (the three gain measures).**

1. Information gain and the Gini index use upper bounds of the training error: for every \(a \in [0, 1]\), \(2a(1-a) \ge \min\{a, 1-a\}\) and \(-a\log_2 a - (1-a)\log_2(1-a) \ge \min\{a, 1-a\}\).
2. All three gains are never negative.
3. The entropy and the Gini index are strictly concave, so their gains are strictly positive whenever \(0 < q < 1\) and \(p_1 \ne p_0\): whenever the split makes two groups with different junk fractions. The training-error gain is exactly 0 whenever \(p_1\) and \(p_0\) are on the same side of \(1/2\) (both at most \(1/2\), or both at least \(1/2\)), however different they are.

The trick: a gain is a chord test, so everything follows from the shape of the curve.

*Proof.* Part 1. All three functions are unchanged when \(a\) is replaced by \(1 - a\) (junk and keep swap roles), so take \(a \le 1/2\), where \(\min\{a, 1-a\} = a\). For the Gini index, \(1 - a \ge 1/2\), so \(2a(1-a) \ge a\). For the entropy \(H\), we use concavity, proved in part 3: \(H(0) = 0\), \(H(1/2) = 1\), and \(a = (1 - 2a) \cdot 0 + 2a \cdot \tfrac12\) is a weighted average of 0 and \(1/2\). So \(H(a) \ge (1 - 2a) H(0) + 2a H(1/2) = 2a \ge a\).

Part 3 first, since part 2 uses it. The second derivative measures how fast the slope changes; when it’s negative on all of \((0,1)\), the slope keeps falling, the graph bends downward, and the function is strictly concave there. The Gini index \(2a - 2a^2\) has second derivative \(-4\). For the entropy, the derivative of \(-a \log_2 a\) is \(-\log_2 a - 1/\ln 2\), where \(\ln 2 \approx 0.693\). Adding the mirror term for \(1 - a\), the \(1/\ln 2\)s cancel and the first derivative is \(\log_2\frac{1-a}{a}\). Differentiating once more gives \(-\frac{1}{a(1-a)\ln 2}\): about \(-7.7\) at \(a = 0.75\), and negative everywhere on \((0,1)\).

That covers chords inside \((0,1)\), but our F split has \(p_1 = 1\), an endpoint, so one more step. Take \(a < a'\) in \([0,1]\) and let \(\varphi\) (phi) be \(C\) minus the straight line through \((a, C(a))\) and \((a', C(a'))\). Then \(\varphi(a) = \varphi(a') = 0\), \(\varphi\) is continuous, and inside \((a, a')\) its second derivative is that of \(C\), negative. By Rolle’s theorem (an unbroken curve that has a slope at every point in between, and starts and ends at the same height, is flat somewhere in between), its slope is 0 at some \(s\) between \(a\) and \(a'\), and since the slope keeps falling, it’s positive before \(s\) and negative after. So \(\varphi\) climbs from 0 and comes back down to 0, strictly positive in between: the graph is strictly above the chord. With \(0 < q < 1\) and \(p_1 \ne p_0\), strict concavity says \(C(q p_1 + (1-q) p_0) > q C(p_1) + (1-q) C(p_0)\), which is exactly “gain \(> 0\)”.

For the training error, \(C(a) = \min\{a, 1-a\}\) is a minimum of two linear functions, and such a minimum is concave: for each of the two lines \(g\), \(g(qa + (1-q)a') = q g(a) + (1-q) g(a') \ge q C(a) + (1-q) C(a')\), so the smaller of the two lines is at least that too. But on \([0, 1/2]\) it’s the single line \(C(a) = a\). If \(p_1, p_0 \le 1/2\), then \(p \le 1/2\) too, and \(C(p) = p = q p_1 + (1-q) p_0 = q C(p_1) + (1-q) C(p_0)\): the gain is exactly 0. The case \(p_1, p_0 \ge 1/2\) is the same with the line \(1 - a\).

Part 2. Each \(C\) is concave, so \(C\) at the average is at least the average of \(C\): every gain is at least 0. When \(q \in \{0, 1\}\), one side is empty and the gain is \(C(p) - C(p) = 0\). \(\blacksquare\)

How often does training error go blind? Draw random splits and see.

```python
import math, random

def H(a):
    return sum(-p * math.log2(p) for p in (a, 1 - a) if p > 0)

err = lambda a: min(a, 1 - a)
gini = lambda a: 2 * a * (1 - a)
grid = [k / 1000 for k in range(1001)]
print(all(H(a) >= err(a) and gini(a) >= err(a) for a in grid))

rng, trials = random.Random(0), 100_000
for c in (err, H, gini):
    gains = []
    for _ in range(trials):
        q, p1, p0 = rng.random(), rng.random(), rng.random()
        p = q * p1 + (1 - q) * p0
        gains.append(c(p) - q * c(p1) - (1 - q) * c(p0))
    print(min(gains) > -1e-12, sum(g < 1e-12 for g in gains))
```

It prints `True`, then `True 49934`, `True 0` and `True 0`. Both curves sit above training error on the whole grid. No gain is ever negative. And training error scores 49,934 of 100,000 random splits as exactly worthless, about half, as you’d expect: \(p_1\) and \(p_0\) land on the same side of \(1/2\) half the time. The curvy scores never do.
:::

Put the pieces together and you have a famous recipe called **ID3**, short for “Iterative Dichotomizer 3”. In words: if every message in the leaf has the same label, stop there; if there’s no question left, take the majority; otherwise ask the question with the biggest information gain (the entropy one; Gini works the same way), and do it again on each side. When two questions tie and the first in FLUN order wins, it rebuilds the auditor’s tree on your 16 messages exactly, question for question. It’s cheap too: about \(md^2\) steps at most, for \(m\) messages and \(d\) features.

::: fold ID3 as pseudocode, three fine points, and what it costs
The first call is \(\mathrm{ID3}(S, [d])\): the whole training sequence and all features.

```
ID3(S, A)
  input: training sequence S, set of features A ⊆ [d]
  if every example in S has label 1: return a leaf 1
  if every example in S has label 0: return a leaf 0
  if A is empty: return a leaf labelled by the majority of S
  j ← argmax over i in A of Gain(S, i)
  T1 ← ID3({(x, y) in S : x_j = 1}, A \ {j})
  T2 ← ID3({(x, y) in S : x_j = 0}, A \ {j})
  return the tree whose root asks x_j = 1?,
         with T1 on the yes branch and T2 on the no branch
```

\(A \subseteq [d]\) is the set of questions still allowed. “argmax” returns the feature with the largest gain, not the gain: at the root of the tiny world that’s U. \(\{(x, y) \in S : x_j = 1\}\) is the examples that have feature \(j\), and \(A \setminus \{j\}\) is \(A\) without \(j\).

Three fine points. A feature used on a path is removed for the rest of that path, since every example below already has the same answer to it. If every example reaching a node has \(x_j = 1\), the “no” child gets an empty \(S\), and the first test passes vacuously, so it becomes a leaf 1 that no training example reaches. And ties need a rule: here the lowest feature index wins an argmax tie, and junk wins a majority tie.

**Ties can be expensive.** With training error, the unknown-sender node is a three-way tie between F, L and N. Break it toward N, as an unlucky rule could, and ID3 wastes a split on N and then has to ask F and L separately on both sides. It still ends with no training mistakes, but with 13 nodes instead of 7: 42 bits of description instead of 24, and every extra bit weakens the certificate.

**The score matters for size, too.** On 300 noisy labels of the lab’s mail (coming up), ID3 with information gain or with Gini grows 107 nodes. With training error it grows 173.

**Runtime.** \(\mathrm{Gain}(S, i)\) needs only four counts (how many examples have each combination of \(x_i\) and \(y\)), so it costs \(O(|S|)\), where \(|S|\) is the number of examples in \(S\) and \(O(\cdot)\) reads “at most in proportion to”. A node with sample \(S_v\) and feature set \(A\) costs \(O(|S_v| \cdot |A|)\) for all its gains, plus \(O(|S_v|)\) to split the sample. Nodes at the same depth get disjoint parts of \(S\), so one level costs \(O(md)\) in total. Every level removes a feature, so the depth is at most \(d\), and ID3 runs in \(O(md^2)\) time.

For space: every internal node’s sample holds both labels, so at least two examples, and internal nodes at one depth have disjoint samples. So there are at most \(m/2\) internal nodes per level and at most \(md/2\) in all, and storing tree and data takes \(O(md)\). Predicting one label walks one path, \(O(d)\).
:::

## Big trees say anything

Why not let ID3 keep splitting until it gets every label right? Because a tree that’s allowed to grow can say *anything*. Ask about feature 1, then feature 2 on both sides, and so on down to feature \(d\): you get \(2^d\) leaves, one per possible message, and you can write whatever you like in each.

So over \(\{0,1\}^d\), trees compute every function there is. They shatter the whole domain (lesson 6a: every labelling of the set is produced), and their VC dimension is \(2^d\). With the 29 features the auditor has approved, that’s \(2^{29} = 536{,}870{,}912\), and by lesson 6a’s fundamental theorem the labels needed to learn that class grow linearly with it. You’ve met this filter before. It’s lesson 1’s memorizer, wearing a tree costume.

::: fold With numeric features it’s worse: k leaves shatter k messages
Take \(k\) messages with different values on one numeric feature, say 1, 2, 3, 4, 5. Build a chain: the root asks “below 1.5?”, with a leaf on the “yes” side; on the “no” side, “below 2.5?”, and so on. Each message lands in its own leaf.

**Proposition (trees with \(k\) leaves shatter \(k\) points).** For every \(k \ge 1\), threshold trees with \(k\) leaves shatter some set of \(k\) messages. So the class of threshold trees of unrestricted size has infinite VC dimension, and by lesson 6a’s theorem it isn’t PAC learnable: no finite number of examples is enough, for every distribution, to guarantee a small true risk with high confidence.

*Proof.* Pick \(k\) messages whose values on one feature are distinct, and sort them: \(v_1 < v_2 < \dots < v_k\). Put the cuts \(\theta_j = (v_j + v_{j+1})/2\) for \(j = 1, \dots, k - 1\), halfway between neighbors. Build the chain whose \(j\)-th internal node asks \(\mathbb 1[x < \theta_j]\), with a leaf on its “yes” side and the next internal node (or, after \(\theta_{k-1}\), a final leaf) on its “no” side. Message \(j\) answers “no” to \(\theta_1, \dots, \theta_{j-1}\), since \(v_j\) is above each of them, and “yes” to \(\theta_j\). So it stops at the \(j\)-th leaf, and message \(k\) reaches the final one. The \(k\) messages land in \(k\) different leaves, and writing \(y_j\) into leaf \(j\) produces any labelling \((y_1, \dots, y_k)\) we want. This works for every \(k\), so no finite number bounds the VC dimension. \(\blacksquare\)

```python
import itertools

points = [1.0, 2.0, 3.0, 4.0, 5.0]
cuts = [1.5, 2.5, 3.5, 4.5]

def chain(labels):
    def h(x):
        for theta, y in zip(cuts, labels):
            if x < theta:
                return y
        return labels[-1]
    return h

k = len(points)
ok = all(tuple(chain(ys)(x) for x in points) == ys
         for ys in itertools.product([0, 1], repeat=k))
print(k, len(cuts) + 1, ok)
```

It prints `5 5 True`: with five leaves, all 32 labellings of the five messages.
:::

As a whole, then, the class is hopeless. But it’s built from small classes that aren’t: there are few small trees and a great many big ones. You’ve seen this shape before, and lesson 7b built the tool for it. **Let each tree pay for what it says.**

## Every leaf costs bits

Lesson 7b’s deal: fix a way of writing each hypothesis down in bits, before you see any label, so that no description is the beginning of another (**prefix-free**). Then a hypothesis pays for how long its own description is, and for nothing else.

So how do you write down a tree? Read its nodes in **preorder**: the root, then the whole “yes” side, then the whole “no” side. Write one fixed-size block of bits per node, and one last block that says “end”. A block has \(d + 3\) things to say: one of \(d\) questions, “leaf 1”, “leaf 0” or “end”.

[[diagram:code]]

::: formula
\[ \part{total}{|h|} = \part{blocks}{(n + 1)} \part{bits}{\lceil \log_2 (\part{options}{d + 3}) \rceil}. \]

```python
import math
d, n = 4, 7
options = <<options|d + 3>>
b = <<bits|math.ceil(math.log2(options))>>
blocks = <<blocks|n + 1>>
print(options, b, <<total|blocks * b>>)
```

```text
7 3 24
```

- options: The things one block must be able to say: any of the \(d\) questions, or leaf 1, or leaf 0, or end.
  Here: 4 questions plus 3, so 7.
- bits: With \(b\) bits you can write \(2^b\) different strings, so take the smallest \(b\) with \(2^b\) at least that many. The brackets \(\lceil \cdot \rceil\) round up to a whole number, the **ceiling**.
  Here: 2 bits give 4 strings, too few; 3 give 8.
- blocks: One block per node, plus the end block.
  Here: \(7 + 1 = 8\).
- total: \(|h|\), the description length. The bars mean “how many bits”.
  Here: \(8 \times 3 = 24\) bits.
- all: Each block gets just enough bits to name one option, and a tree with \(n\) nodes is \(n + 1\) blocks.
:::

Count in leaves and it gets friendlier. A tree with \(L\) leaves has \(L - 1\) internal nodes, so \(n + 1 = 2L\) blocks. With 29 features a block is 5 bits, so **every leaf costs 10 bits**. Fewer leaves, fewer rules to read, and fewer bits to pay for.

::: fold The 24 bits written out, and the proof that the code is prefix-free
Number F, L, U, N as 0 to 3, “leaf 1” as 4, “leaf 0” as 5 and “end” as 6.

```python
import math

d = 4
b = math.ceil(math.log2(d + 3))
F, L, U, N, LEAF1, LEAF0, END = range(d + 3)
tree = [U, F, LEAF1, L, LEAF1, LEAF0, LEAF0]
code = "".join(format(s, f"0{b}b") for s in tree + [END])
print(b, len(code))
print(code)
```

It prints `3 24` and `010000100001100101101110`.

**Lemma (the tree code is prefix-free).** For every \(d\), the preorder code with an end block assigns distinct trees distinct descriptions, and no description is a proper prefix of another.

*Proof.* The prefix part is quick. The end block appears in a description exactly once, as its last block. If a description \(c\) were a proper prefix of a longer one \(c'\), then \(c'\) would contain \(c\)’s end block before its own last block, which never happens.

For the other part, we show that a preorder can be read back in only one way. Read the blocks left to right and keep a counter of **open slots**, starting at 1 for the root. An internal node fills one slot and opens two, so the counter goes up by 1. A leaf fills one and opens none, so it goes down by 1. Claim: if we start reading a subtree when the counter is \(c_0 \ge 1\), the counter stays at least \(c_0\) until the subtree’s last block, and that block brings it to exactly \(c_0 - 1\).

We prove the claim by induction on the size of the subtree. A single leaf is one block taking \(c_0\) to \(c_0 - 1\). For an internal node, its own block takes the counter to \(c_0 + 1\). By induction, the “yes” subtree keeps it at least \(c_0 + 1\) and ends at \(c_0\). Then the “no” subtree starts at \(c_0\), stays at least \(c_0\) and ends at \(c_0 - 1\). Before the last block the counter never dropped below \(c_0\).

Now suppose two trees have the same description. Their first blocks agree, so their roots agree. If the root is a leaf, both trees are that leaf. If not, the claim says the “yes” subtree’s code ends the first time the counter falls back to 1 after the root block, the same moment in both, since the strings are the same. So the two “yes” subtrees have the same description, and so do the two “no” subtrees, which are what remains before the end block. By induction on size, the trees are equal. \(\blacksquare\)

The counter shows something a bit stronger: a preorder announces its own end, because the counter first hits 0 at the last node. The end block buys the one-line proof of the first part, for the price of one block.

The same lemma on a small case: every tree with at most 7 nodes over 2 features.

```python
import itertools

def trees(n, d):
    if n == 1:
        return [("1",), ("0",)]
    out = []
    for a in range(1, n - 1, 2):
        for l, r in itertools.product(trees(a, d),
                                      trees(n - 1 - a, d)):
            out += [(f"x{i}",) + l + r for i in range(1, d + 1)]
    return out

C = [t + ("end",) for n in (1, 3, 5, 7) for t in trees(n, 2)]
clash = any(a != b and b[:len(a)] == a for a in C for b in C)
print(len(C), clash, len(set(C)) == len(C))
```

It prints `714 False True`: 714 trees, no description a prefix of another, all different.
:::

Why is this code prefix-free? Every description has exactly one “end” block, the last, so none can stop partway into another. And two different trees never get the same string, because the blocks can be read back in only one way. That’s all lesson 7b asked for. Plug those bits into lesson 7b’s bound and you get your certificate, valid for **every tree at once**.

**Theorem (the description-length bound for trees).** Let \(\mathcal X = \{0,1\}^d\) and \(b = \lceil \log_2(d + 3) \rceil\). For every distribution \(\mathcal D\) over \(\mathcal X \times \{0,1\}\), every \(m\) and every \(\delta \in (0, 1)\), with probability at least \(1 - \delta\) over \(S \sim \mathcal D^m\), every decision tree \(h\) with \(n\) nodes satisfies

::: formula
\[ \part{true}{L_{\mathcal D}(h)} \le \part{fit}{L_S(h)} + \part{gap}{\sqrt{\frac{\part{bits}{(n + 1)\, b} + \part{conf}{\log(2/\delta)}}{\part{data}{2m}}}}. \]

```python
import math
LS, n, b, m, delta = 0.1, 7, 5, 1000, 0.05
bits = <<bits|(n + 1) * b>>
conf = <<conf|math.log(2 / delta)>>
gap = <<gap|math.sqrt((bits + conf) / <<data|(2 * m)>>)>>
print(bits, round(conf, 3), round(gap, 3))
print(<<true|round(<<fit|LS>> + gap, 3)>>)
```

```text
40 3.689 0.148
0.248
```

- fit: The empirical risk: the share of your \(m\) labelled messages that the tree gets wrong.
  Here: 10%, so 0.1.
- bits: The description length of the tree.
  Here: 7 nodes over 29 features: \(8 \times 5 = 40\).
- conf: The price of confidence. \(\delta\) is the chance you let the certificate fail, and \(\log\) is the natural logarithm.
  Here: \(\log 40 \approx 3.689\).
- data: More labels, smaller price.
  Here: 2,000.
- gap: The price of this tree at this many labels: bits plus confidence, shared over the labels, under a square root.
  Here: 0.148.
- true: The true risk: the chance of getting the next message wrong.
  Here: at most 0.248.
- all: True risk is at most the mistakes on the labels plus a price that grows with every node and shrinks with every label.
  Here: \(0.1 + 0.148 = 0.248\).
:::

That “probability at least \(1 - \delta\)” is about the draw of the labels. In all but at most an unlucky 5% of draws, the inequality holds for all trees together, including the one you pick after looking. No tree has to be perfect, and the labels may be noisy.

Now the tradeoff. A bigger tree fits the labels better and pays more. Our bet, the prior knowledge that makes this work, is that some tree is **both small and accurate**.

::: fold Two trees from one week of mail, priced
Take 29 features and 1,000 labels, at \(\delta = 0.05\). One tree has 321 nodes and fits every label. Another has 7 nodes and gets 9.6% wrong. Then the small one again with 1,500 labels, and last, the number of labels at which a 7-node tree’s square root drops to 0.15.

```python
import math

def tree_bound(LS, n, d, m, delta=0.05):
    bits = (n + 1) * math.ceil(math.log2(d + 3))
    return LS + math.sqrt((bits + math.log(2 / delta)) / (2 * m))

print(round(tree_bound(0.0, 321, 29, 1000), 3))
print(round(tree_bound(0.096, 7, 29, 1000), 3))
print(round(tree_bound(0.096, 7, 29, 1500), 3))
need = (8 * 5 + math.log(2 / 0.05)) / (2 * 0.15 ** 2)
print(math.ceil(need))
```

It prints `0.898`, `0.244`, `0.217` and `971`. The big tree is perfect on its labels and certified for almost nothing. The small one is wrong on almost one message in ten and certified at 0.244.
:::

::: fold The proof, which is mostly lesson 7b’s
One gap to close: a hypothesis is a function, and many trees compute the same function. So describe a function \(h\) by the code of a smallest tree that computes it, breaking ties by a rule fixed in advance. Different functions then get codes of different trees.

*Proof.* Let \(\mathcal H\) be the functions computed by decision trees over \(\{0,1\}^d\), described that way. By the lemma the language is prefix-free, and it depends only on \(d\), so it’s fixed before any data is seen. Lesson 7b’s MDL bound then says: with probability at least \(1 - \delta\), every \(h \in \mathcal H\) has \(L_{\mathcal D}(h) \le L_S(h) + \sqrt{(|h| + \log(2/\delta))/(2m)}\). Take any tree with \(n\) nodes and let \(h\) be its function. A smallest tree for \(h\) has \(n' \le n\) nodes, so \(|h| = (n' + 1) b \le (n + 1) b\). The square root grows with its numerator, so putting \((n+1)b\) there only loosens the bound. It holds for every tree at once, on the same event. \(\blacksquare\)
:::

## Watch a tree pay

Time to try it on the mail the lab uses from here on. There are 29 approved yes/no features, each present half the time. The truth is the auditor’s tree on F, L and U. And your users misclick: **one label in ten is flipped**, so no filter on earth gets below a true risk of 0.1.

You have 1,000 labels from one week of that mail. ID3 keeps splitting until it matches all of them. Guess first, then pull it back.

[[lab]]

::: talk
**Purity:** Every leaf of mine is spotless. Not one training message in the wrong box.

**Description Length:** You have 161 leaves. At 10 bits each.

**Purity:** You’d rather I got things *wrong*?

**Description Length:** On a few labels, yes. Some of them are typos. You gave each typo its own rule.

**Purity:** A rule for every typo is thorough.

**Description Length:** It’s a memorizer. Split more, pay more.
:::

## Cut it back

A depth limit can’t fix this: no depth in the lab got the certificate down to 0.25. It’s a blunt tool: it cuts every path at the same depth, whether that path was learning something or memorizing.

In a perfect world you’d skip all this and pick the tree with the smallest certificate, out of all trees. (That’s lesson 7b’s MDL rule.) Nobody knows a fast way to do that, and unless \(\mathrm P = \mathrm{NP}\) (lesson 8) there’s none that runs in time polynomial in the tree size, the features and the labels. So ID3 is **greedy**: best question now, never look back. It doesn’t promise the best tree. Luckily the certificate doesn’t care how you found yours.

So grow the big tree first, then **prune** it. Walk from the leaves up to the root. At each node, try replacing it by a leaf 1, by a leaf 0, by its “yes” subtree or by its “no” subtree, or leave it alone. Keep whichever gives the whole tree the smallest certificate.

Try it on a small week, only 300 labels. ID3 grows 107 nodes. It gets every label right, its certificate is a useless 0.952, and its true risk is 0.220. Pruning leaves 7 nodes: ten labels in a hundred wrong, certificate 0.370, true risk 0.100. That certificate is still over 0.25, but only because 300 labels make the price high. Look at what’s left. And those 7 nodes are U, then F, then L. **It threw away a hundred nodes of memorized typos and found the auditor’s tree underneath.**

::: questions
**Pruning looked at the labels to decide what to cut. Isn’t that cheating?** No. The certificate holds for every tree at once, so it covers whichever one you report. What would void it is changing the *code* after seeing the labels, for instance by shortening the blocks because some features never showed up in your trees.
:::

::: fold The pruning procedure, one step drawn, and its cost
Any yardstick \(f(T, m)\) that estimates or bounds the true risk of a tree learned from \(m\) examples will do. The description-length bound is a natural one.

```
Prune(T, f, m)
  input: a tree T, an estimate or bound f(T, m) of the
         true risk of a tree learned from m examples
  for each node j of T, in a bottom-up walk (leaves first):
    candidates:
      T with node j replaced by a leaf 1
      T with node j replaced by a leaf 0
      T with node j replaced by its yes subtree
      T with node j replaced by its no subtree
      T unchanged
    T ← the candidate with the smallest f(candidate, m)
  return T
```

Lifting a subtree means deleting the question at node \(j\) and letting every message that gets there continue into one chosen branch, whatever its answer. Sometimes the question at the top of a branch is noise and the useful ones are below it, and this move keeps them. Here is the last step of the walk above, at the root.

[[diagram:prune]]

The other common remedy is to stop early, by limiting the number of splits or the depth.

**Runtime.** The walk visits each of the \(n\) nodes once and tries five candidates there. Scoring one means sending all \(m\) examples down paths of at most \(d\) questions, plus counting nodes, so \(O(md + n)\). In all, \(O(n(md + n))\) time and \(O(n + md)\) space. ID3’s tree has \(n = O(md)\) nodes, so that’s polynomial, if not elegant.
:::

## Get it signed

Back to the auditor’s desk, with two conditions written down:

1. A tree a person can read: **at most 8 leaves**, so at most 8 rules.
2. A certificate: with probability at least 0.95, **true risk at most 0.25**, from the bound, not from a hopeful look at fresh mail.

Your users can label at most 2,000 messages in a week, and the manager pays for every one, so fewer is better. Choose how to grow the tree and how many labels to buy. The lab does one more check the auditor would approve of: it works out the odds that your recipe passes, and it has to be at least 9 times in 10, so a lucky week doesn’t count.

[[lab-act2]]

## What you take back to your desk

::: recap
- A **decision tree** answers with a path of yes/no questions, and every path is a rule a person can read.
- Big trees can say anything (VC dimension \(2^d\)), so size has to be paid for: a tree with \(n\) nodes takes \((n+1)\lceil \log_2(d+3)\rceil\) bits, and \(L_{\mathcal D}(h) \le L_S(h) + \sqrt{((n+1)b + \log(2/\delta))/(2m)}\) holds for all trees at once.
- **ID3** grows greedily, best gain first, in \(O(md^2)\) time. Entropy and Gini see any split that changes the junk share; training error misses those that flip no majority.
- **Pruning** with the bound trades a few training mistakes for many fewer leaves, and keeps its certificate.
- Numbers become yes/no questions with one threshold per gap, and a **forest** of voting trees buys accuracy with readability. Both are below, if you’re curious.
:::

## Mail that fits no rule

The auditor signs. The compliance office is delighted for exactly one month.

Then parcel notices and invoices start slipping by. Some are real and some are traps, and they look like nothing the tree was asked about, so they slide down to whatever leaf catches them. The certificate didn’t lie: it was about last month’s mail. You could write more questions, and next month there’d be more mail.

A colleague leans over. “Why ask anything? Find the old messages that look most like the new one, and copy their label.” No tree, no rules, no training at all. It sounds too simple to work. Does it? And when does it fall flat on its face? That’s the next lesson.

## Still curious?

Nothing here is needed for what comes next. Each fold stands on its own.

### Numbers: thresholds

The hour, the number of words, the number of links: how does a tree ask about those? Turn each into a handful of yes/no features, and run ID3 unchanged.

::: fold The reduction, its proof, and the fast search
A threshold has infinitely many settings, but your messages can’t tell most of them apart. So the plan is: find the gaps between the values you’ve seen, and ask one question per gap. Here are the hours of eight messages.

```python
hours = [23.5, 2.0, 14.25, 9.0, 2.0, 19.75, 9.0, 3.5]
inf = float("inf")
x = [-inf] + sorted(hours) + [inf]
m = len(hours)
gaps = [(x[j], x[j + 1]) for j in range(m + 1)
        if x[j] < x[j + 1]]
print(m + 1, len(gaps))
print(gaps[0], gaps[2])
```

It prints `9 7`, then `(-inf, 2.0) (3.5, 9.0)`: eight messages allow nine gaps, the two 2.0s and the two 9.0s close two, and 4, 7 and 8.99 all live in the third. One number per gap is enough, say the middle, plus one below everything and one above:

```python
hours = [23.5, 2.0, 14.25, 9.0, 2.0, 19.75, 9.0, 3.5]
v = sorted(set(hours))
mids = [(a + b) / 2 for a, b in zip(v, v[1:])]
thetas = [v[0] - 1] + mids + [v[-1] + 1]

def split(theta):
    return tuple(h < theta for h in hours)

built = {split(t) for t in thetas}
grid = [k / 100 for k in range(-100, 2600)]
print(len(thetas), len(built))
print(all(split(t) in built for t in grid))
```

It prints `7 7` and `True`: seven thresholds, seven different splits, and every threshold on a fine grid from \(-1\) to 26 gives one of them.

Now with names, to prove it. Call the training messages \(x_1, \dots, x_m\), and for one numeric feature \(i\) let \(x_{1,i} \le \dots \le x_{m,i}\) be its values in sorted order (\(x_{j,i}\) is the \(j\)-th smallest). Two stand-ins close the ends: \(x_{0,i} = -\infty\) and \(x_{m+1,i} = +\infty\). Wherever \(x_{j,i} < x_{j+1,i}\), for \(j = 0, \dots, m\), there’s a real gap: choose any \(\theta_{j,i}\) strictly inside it and add the yes/no feature \(\mathbb 1[x_i < \theta_{j,i}]\). Do that for every numeric feature, and you get at most \(m + 1\) new features for each, \(d(m+1)\) in all, about \(dm\).

**Proposition (thresholds reduce to yes/no features).** For every tree \(T\) whose splitting rules are thresholds \(\mathbb 1[x_i < \theta]\) on the original features, there is a tree \(T'\) over the constructed yes/no features with the same shape, the same number of nodes, and the same label on every training message. In particular, \(L_S(T') = L_S(T)\).

*Proof.* Take a node of \(T\) with rule \(\mathbb 1[x_i < \theta]\), and let \(j\) be the number of training messages whose feature \(i\) is below \(\theta\). In sorted order those are the first \(j\), so \(x_{j,i} < \theta \le x_{j+1,i}\). So \(x_{j,i} < x_{j+1,i}\), and \(\theta_{j,i}\) exists. Each training message \(x_t\) has either \(x_{t,i} \le x_{j,i}\), and then it’s below both \(\theta\) and \(\theta_{j,i}\), or \(x_{t,i} \ge x_{j+1,i}\), and then it’s at least \(\theta\) and above \(\theta_{j,i}\). So the two rules agree on every training message. Replace every node’s rule this way and keep all leaves. A training message answers every question of \(T'\) as it did in \(T\), follows the same path and reaches the same leaf. \(\blacksquare\)

**Runtime.** Done naively, there are about \(dm\) features and each gain costs \(O(m)\), so one node costs \(O(dm^2)\). Sorting and then sweeping, as with lesson 10a’s decision stump, brings it to \(O(dm \log m)\). Here \(x_{(t),i}\) is feature \(i\) of the \(t\)-th example after sorting, and \(y_{(t)}\) its label.

```
BestThreshold(S, i, C)
  sort the examples of S by feature i: x_(1),i ≤ ... ≤ x_(m),i
  left_n ← 0, left_junk ← 0, total_junk ← number of junk in S
  best ← (−∞, none)
  for t = 1..m−1:
    left_n ← left_n + 1
    left_junk ← left_junk + y_(t)
    if x_(t),i < x_(t+1),i:
      q ← left_n / m
      p1 ← left_junk / left_n
      p0 ← (total_junk − left_junk) / (m − left_n)
      g ← C(total_junk / m) − q·C(p1) − (1 − q)·C(p0)
      if g > best.gain: best ← (g, midpoint of the two values)
  return best
```

The gain line is the gain formula with \(q\), \(p_1\), \(p_0\) read off running counts, so each candidate costs \(O(1)\), a sweep \(O(m)\), and after the \(O(m \log m)\) sort the whole node \(O(dm \log m)\), with \(O(m)\) extra space. The thresholds below and above everything have gain 0, so the sweep skips them.
:::

### A whole forest

Grow many trees and let them vote. It’s often more accurate. Guess what it does to readability.

::: fold Random forests: what they are, what they cost, and what you lose
One tree is jumpy: change a few labels and it may ask quite different questions. So add chance on purpose, many times over, and let the results vote. That’s a **random forest**: a collection of decision trees that answers with the majority of its trees.

Where does each tree’s chance come from? Here is a popular mix of two sources. The data: each tree gets its own training sequence \(S'\) of \(m'\) examples, drawn from \(S\) uniformly **with replacement**, so some examples show up several times and others never. The questions: at every split, the tree may only choose among \(k\) features picked at random. With a small \(k\), trees are pushed to ask different questions, so they don’t all chase the same coincidence, and the vote can cancel some of their mistakes.

```
RandomForest(S, T, m', k)
  for t = 1..T:
    S' ← m' examples drawn from S uniformly with replacement
    tree_t ← ID3 on S', where each split picks the best feature
             among k features drawn uniformly at random from
             those still available on that path
  return h(x) = majority vote of tree_1(x), ..., tree_T(x)
```

Here \(T\) is the number of trees. In general terms: tree number \(t\) is what a learning algorithm \(A\) returns on \(S\) together with a random vector \(\theta_t\), fresh and independent for every tree. Here \(\theta\) means those random choices (the draws for \(S'\), and the sets \(I_1, I_2, \dots\) of \(k\) features, one per split), not a threshold. You get a different kind of forest by choosing another \(A\) or another distribution for \(\theta\).

How different are resamples? With \(m' = m\), one draw misses a given example with probability \(1 - 1/m\), and all \(m\) draws miss it with probability \((1 - 1/m)^m\). So a resample holds about \(1 - (1 - 1/m)^m \approx 1 - 1/e\) of the distinct examples, where \(e \approx 2.718\): **about 37% are left out**, and others repeat.

```python
import random

rng, m, trials = random.Random(0), 1000, 2000
seen = 0
for _ in range(trials):
    boot = [rng.randrange(m) for _ in range(m)]
    seen += len(set(boot)) / m
print(round(seen / trials, 3), round(1 - (1 - 1 / m) ** m, 3))
```

It prints `0.633 0.632`.

**Runtime.** The resample costs \(O(m')\). One tree is ID3 with \(k\) gains per node instead of up to \(d\): \(O(m'k)\) per level, at most \(d\) levels, so \(O(m'kd)\). The forest trains in \(O(Tm'kd)\), labels a message in \(O(Td)\), and stores up to \(O(Tm'd)\) nodes.

On one draw of the lab’s mail with 500 labels, the unpruned tree has 153 nodes and true risk 0.224. A forest of 25 trees, each grown with information gain on a resample of 500 and choosing among \(k = 10\) features per split, comes out at a true risk of about 0.11, close to the floor, with no pruning at all. It also has about 3,500 nodes. Hand *that* to the auditor. “Junk because 14 of 25 trees said so” isn’t a reason anybody can check.

In this world the trade buys nothing, since the pruned single tree reaches 0.100 with 7 nodes: the truth here is a small tree, and pruning finds it. When the truth isn’t a small tree, forests are often the more accurate choice, and then you have to decide which one compliance wants more.
:::

### Check yourself

::: pencil
1. Your training sequence holds just two examples: the same message 1011, once labelled junk and once keep, with \(d = 4\). Trace ID3 with information gain (ties toward the lowest feature, majority ties toward junk, and an empty branch becomes a leaf 1). What tree comes out, how many nodes, what empirical risk? What’s the smallest empirical risk any tree can have here, and what does pruning with the bound return?

:::: answer Answer 1
Every gain is 0, since both examples are the same message. The root asks F; both examples go “yes”, and the empty “no” side becomes a leaf 1. Then L (both go “no”, empty “yes” leaf 1), U, N, and with no feature left, a majority tie: junk. Result: 4 internal nodes and 5 leaves, all saying 1, so \(n = 9\) and empirical risk \(1/2\). No tree can beat \(1/2\): one message, two labels. Pruning returns a single leaf, \(n = 1\). Its bound is \(2.056\) against \(3.402\) for the big tree (two labels promise nothing either way).
::::

2. Lesson 7b warned that choosing a code after seeing the labels breaks the guarantee. Pruning chooses a tree after seeing them. Why is its certificate still fine? And which step of the theorem’s proof would break if you shortened the blocks, after seeing \(S\), by dropping the features no tree of yours ever asked about?

:::: answer Answer 2
The bound holds on one event of probability at least \(1 - \delta\), for every tree at once, so it holds for whatever tree any rule picks. The code depends only on \(d\), fixed beforehand. Dropping features after seeing \(S\) makes the code depend on \(S\). The step that breaks is “the language is fixed before any data”, which lesson 7b’s bound needs: the weights \(2^{-|h|}\) would be chosen after the data, so the bad events you add up aren’t the ones you budgeted for.
::::

3. With \(d = 29\), \(\delta = 0.05\) and \(m = 1{,}500\): one pruned tree has 11 nodes and empirical risk 0.08, another 7 nodes and empirical risk 0.10. Which bound is smaller, and by how much? If both risks stay put, from which \(m\) on does the bigger tree win?

:::: answer Answer 3
11 nodes: 12 blocks, 60 bits, \(0.08 + \sqrt{(60 + \log 40)/3000} \approx 0.2257\). 7 nodes: 40 bits, \(0.10 + \sqrt{(40 + \log 40)/3000} \approx 0.2207\). The small tree wins by 0.005. The big one wins once \((\sqrt{63.689} - \sqrt{43.689})/\sqrt{2m} < 0.02\), from \(m = 2{,}349\) on.
::::
:::

### Two problems

::: pencil
**No labelling is out of reach.** Pick any way at all of labelling the \(2^d\) messages. Build a tree that does exactly that and is no deeper than \(d\). Then say what the VC dimension of all decision trees over \(\{0,1\}^d\) is, and why it can’t be bigger. Stuck? Do \(d = 2\) on paper first.

:::: answer Check your answer
Use induction on \(d\). With \(d = 0\) there’s one message, so one leaf. Otherwise ask “is \(x_1 = 1\)?”. On each side \(x_1\) is now known, so what’s left to decide is a labelling of \(d - 1\) features, and by induction a tree of depth at most \(d - 1\) does it without asking about \(x_1\) again. Hang the two under the question: depth at most \(d\). So every labelling of \(\{0,1\}^d\) is produced, all \(2^d\) messages are shattered, and no class can shatter more points than there are. The VC dimension is exactly \(2^d\).
::::
:::

::: pencil
**Either, but never both.** Some spammers send “FREE” or a link, never the two together: junk means exactly one of F and L. Your users label eight messages.

| F | L | N (night) | label |
|---|---|---|---|
| 1 | 0 | 1 | junk |
| 1 | 0 | 1 | junk |
| 0 | 1 | 1 | junk |
| 0 | 1 | 0 | junk |
| 0 | 0 | 1 | keep |
| 0 | 0 | 0 | keep |
| 1 | 1 | 0 | keep |
| 1 | 1 | 0 | keep |

A tree may ask two questions per message. Which does ID3, with information gain, ask first, and how many of the eight can its tree get right at most? Then find a two-question tree that gets all eight.

:::: answer Check your answer
Split on F or on L and each side is half junk: gain 0 for both. N does better: at night 3 of 4 are junk, by day 1 of 4, a gain of about 0.189. So ID3 starts with N. On the night side (junk 101, 101, 011; keep 001) either F or L alone leaves one mistake, and the same on the day side (junk 010; keep 000, 110, 110). Whatever it picks there, it gets at most 6 of 8 right: training error at least \(1/4\).

Now ask F first, although it scored 0, and then L on both sides. Junk is F without L or L without F, so all eight come out right. N is never asked.

```python
import itertools, math
rows = ["1011", "1011", "0111", "0101",
        "0010", "0000", "1100", "1100"]
S = [(tuple(map(int, r[:3])), int(r[3])) for r in rows]

def H(a):
    return sum(-p * math.log2(p) for p in (a, 1 - a) if p > 0)

def side(T, i, v):
    return [z for z in T if z[0][i] == v]

def gain(T, i):
    P = lambda U: sum(y for _, y in U) / len(U)
    parts = [side(T, i, v) for v in (0, 1)]
    after = sum(len(U) / len(T) * H(P(U)) for U in parts if U)
    return H(P(T)) - after

def wrong(T):
    ones = sum(y for _, y in T)
    return min(ones, len(T) - ones)

def best(first):
    return sum(min(sum(wrong(side(side(S, first, v), i, w))
                       for w in (0, 1)) for i in range(3))
               for v in (0, 1))

print([round(gain(S, i), 3) for i in range(3)])
print([best(i) for i in range(3)])
```

It prints `[0.0, 0.0, 0.189]`, then `[0, 0, 2]`: the gains of F, L, N, and the fewest mistakes of any two-question tree that starts with each.
::::
:::

### Build it yourself

::: fold The whole pipeline from scratch, forest included
The starter has the lab’s mail (29 features, the auditor’s tree on features 0, 1, 2 as the truth, each label flipped with probability 0.1), the 16-message world and the eight hours. Replace each `...`.

```python
import itertools
import math
import random

d = 29

def f(x):
    return int(x[2] == 1 and (x[0] == 1 or x[1] == 1))

def draw(m, rng, eta=0.1):
    S = []
    for _ in range(m):
        x = tuple(int(rng.random() < 0.5) for _ in range(d))
        y = f(x) if rng.random() >= eta else 1 - f(x)
        S.append((x, y))
    return S

tiny = [(x, int(x[2] and (x[0] or x[1])))
        for x in itertools.product([0, 1], repeat=4)]
hours = [23.5, 2.0, 14.25, 9.0, 2.0, 19.75, 9.0, 3.5]
fresh = [x for x, _ in draw(4000, random.Random(1))]

def gain(S, i, C): ...
def id3(S, A, C): ...
def nodes(T): ...
def predict(T, x): ...
def encode(T, d): ...
def tree_bound(T, S, d, delta): ...
def prune(T, S, d, delta): ...
def thresholds(values): ...
def forest(S, d, C, trees, k, rng): ...
def vote(F, x): ...

def disagreement(h):
    return sum(h(x) != f(x) for x in fresh) / len(fresh)

if __name__ == "__main__":
    T = id3(tiny, list(range(4)), "info")
    assert nodes(T) == 7 and len(encode(T, 4)) == 24
    S = draw(300, random.Random(0))
    T = id3(S, list(range(d)), "info")
    assert nodes(T) == 107
    P = prune(T, S, d, 0.05)
    assert nodes(P) == 7
    assert round(tree_bound(P, S, d, 0.05), 2) == 0.37
    assert len(thresholds(hours)) == 7
    S = draw(500, random.Random(0))
    T = id3(S, list(range(d)), "info")
    F = forest(S, d, "info", 25, 10, random.Random(0))
    assert disagreement(lambda x: vote(F, x)) < 0.05
    assert disagreement(lambda x: predict(T, x)) > 0.1
```

1. Write `gain` for the measures named `"err"`, `"info"` and `"gini"`, and `id3` as in the pseudocode, with argmax ties to the lowest index and majority ties to 1. Represent a tree however you like.
2. Write `encode` with this lesson’s block code (feature \(i\) as the number \(i\), leaf 1 as \(d\), leaf 0 as \(d+1\), end as \(d+2\), preorder, “yes” first), `tree_bound`, and `prune` with the bound as \(f\) and the unchanged tree preferred on ties.
3. Write `thresholds`: one below all values, one per gap between distinct sorted values, one above.
4. Write `forest` and `vote`. A reference forest disagrees with the truth on about 0.01 of fresh messages, the single unpruned tree on about 0.15.

::: pencil
Two more, without asserts. Compute a tree’s true risk exactly, using \(L_{\mathcal D}(h) = 0.1 + 0.8\, \mathbb P[h(x) \ne f(x)]\) (why does that hold?) and the fact that a leaf at depth \(t\) catches a fraction \(2^{-t}\) of messages. Then rerun with training error as the gain: how big is the tree, and what does pruning return?

:::: answer Check your answer
The formula: on a message where \(h\) agrees with \(f\), it’s wrong when the label was flipped, chance 0.1; where it disagrees, it’s wrong when the label wasn’t, chance 0.9. So \(0.1 + 0.8\) times the chance of disagreeing. The true risks: about 0.22 unpruned, exactly 0.1 pruned. With training error, the 300-label tree has 173 nodes, and pruning still returns 7.
::::
:::
:::
