# Compressed Sensing

## Unsqueeze it

The compliance desk is still waiting. A customer is disputing a quarantined message, and the desk has to show exactly which watchlist words it contained, and how often. All the archive kept is a few squeezed numbers.

Let’s shrink their problem until it fits on a sticky note. The watchlist has six words. A message is six counts, none below zero, and you may keep only three numbers. Think of three boxes, A, B and C. Each time a word shows up in a message, it drops a 1 into the boxes listed next to it:

| word | boxes |
|---|---|
| free | A |
| prize | B |
| winner | C |
| urgent | A and B |
| claim | A and C |
| wire | B and C |

So a message that says “claim” twice stores 2 in A, nothing in B and 2 in C, which we write as (2, 0, 2). You get the three totals. You don’t get the message. Your move, detective.

::: pencil
The desk hands you (0, 4, 4), and one clue: **only one watchlist word was used**. Which word, and how often?

:::: answer Check your answer
“wire”, four times. It’s the only word that fills B and C and leaves A empty. You just ran a squeeze backwards, three numbers into six counts.
::::
:::

Too easy? Here is the next file.

::: guess
The boxes read (5, 3, 0), and now the clue is weaker: the message used **one or two** of the words. How many messages fit?

- Exactly one: You probably found one suspect and stopped looking. Box C is empty, so only “free”, “prize” and “urgent” can be involved. Try each pair of them.
+ Two: Yes, and both are perfectly good alibis.
- None: Start with “free” and “prize” only, and count what lands in A and B.

---

“free” 5 times and “prize” 3 times gives (5, 3, 0). So does “free” twice and “urgent” 3 times. (The third pair, “prize” and “urgent”, would need “prize” −2 times.) Three boxes settled every one-word case, and they can’t settle this two-word one.

Now subtract one suspect from the other, word by word: “free” 3, “prize” 3, “urgent” −3. Feed that into the boxes and all three stay at zero. You met this in [lesson 23a](../../23a-pca-random-projections/3-page/3-page.html): a list in the **null space**, a change the squeeze can’t see. Hold on to it, because it comes back.
:::

Look at what you did. You never turned the boxes around with some reverse table. You asked: **which short list of suspects explains these totals?** That question is this whole lesson. It has a name, **compressed sensing**, and it raises three more questions. When is the short list the only one? Can a computer find it without trying every set of words? And which squeezes can you trust, rather than hope about?

## The decoder that smears

First, meet the decoder the desk already has. Its engineer didn’t use your box table. She squeezes each message \(x\) with a **compression matrix** \(W\), a table with three rows and six columns, and stores \({y = Wx}\): three weighted sums of the six counts, one column of \(W\) per word.

Why not your boxes? Two words whose columns look alike are hard to tell apart, so she wanted six columns that point as differently as possible. In three dimensions, the most spread-out six directions run from the center of an icosahedron (the twenty-sided solid) to six of its corners, one from each opposite pair. The numbers are ugly, each column has length 1, and you never compute with them by hand.

To get a message back, she does what [lesson 23a](../../23a-pca-random-projections/3-page/3-page.html) suggests: among all messages that squeeze to the stored \(y\), return the one with the least length, \(\|x\| = \sqrt{x_1^2 + \dots + x_6^2}\). There’s a one-line formula for it (in the fold below). We’ll call it the **least-length decoder**, and its answer \(\tilde x\), the recovered message.

Try it on a message that says “urgent” two and a half times and nothing else.

[[diagram:smear]]

Six words. Three of them a negative number of times. And the maddening part is that the decoder isn’t sloppy.

::: talk
**Engineer:** Squeeze my answer again and you get the stored numbers back, to the last decimal. My decoder agrees with all the data it was given.

**Auditor:** It also says the customer wrote “prize” minus half a time.

**Engineer:** The numbers allow it.

**Auditor:** The numbers allow lots of things. I have to sign one.
:::

::: fold The smear in code, if you want to run it
For this \(W\), the matching message of least length is \({\tilde x = \tfrac12 W^\top y}\), where \(W^\top\) is the table turned on its side, rows into columns. The \(\tfrac12\) is there because each of the three rows of \(W\) has squared length 2. The last line of the program checks the engineer’s claim.

```python
phi = (1 + 5 ** 0.5) / 2
raw = [(0, 1, phi), (0, -1, phi), (1, phi, 0),
       (-1, phi, 0), (phi, 0, 1), (phi, 0, -1)]
cols = [[t / (1 + phi ** 2) ** 0.5 for t in c] for c in raw]
words = ["free", "prize", "winner", "urgent", "claim", "wire"]
x = [0, 0, 0, 2.5, 0, 0]
y = [sum(cols[j][r] * x[j] for j in range(6)) for r in range(3)]
x_back = [sum(cols[j][r] * y[r] for r in range(3)) / 2
          for j in range(6)]
back = [sum(cols[j][r] * x_back[j] for j in range(6))
        for r in range(3)]
print([round(t, 3) for t in y])
for w, t in zip(words, x_back):
    print(w, round(t, 3))
print(max(abs(a - b) for a, b in zip(back, y)) < 1e-9)
```

It prints

```
[-1.314, 2.127, 0.0]
free 0.559
prize -0.559
winner 0.559
urgent 1.25
claim -0.559
wire -0.559
True
```
:::

## No table can undo a squeeze

Maybe she just picked a poor way back. Is there a better **recovery matrix** \(U\), a table that turns the three numbers into the right six counts, \(\tilde x = Uy\), at least for messages with a single word?

Say you found one: \({UWx = x}\) for every one-word message. Among those are the six messages with a single count of 1, one per word. Every message at all is a sum of multiples of those six, and a matrix respects sums and multiples. So \(UWx = x\) would hold for **every** message.

And that can’t happen. With \(n\) stored numbers for \(d\) words and \(n < d\) (here 3 and 6), some nonzero list \(v\) has \(Wv = 0\). Then \(UWv = U0 = 0\), which isn’t \(v\). For the engineer’s \(W\), one such invisible list is \({v = (1, -\varphi, -\varphi, 0, 1, 0)}\), where \(\varphi \approx 1.618\) is the golden ratio.

**So a table that’s right on every one-word message would be right on every message, and the null space forbids that. The decoder you want can’t be a matrix at all.**

::: fold Watch the invisible message vanish
The program prints the largest entry of \(Wv\), then the sizes of the entries of \(UWv\) for the engineer’s decoder.

```python
phi = (1 + 5 ** 0.5) / 2
raw = [(0, 1, phi), (0, -1, phi), (1, phi, 0),
       (-1, phi, 0), (phi, 0, 1), (phi, 0, -1)]
cols = [[t / (1 + phi ** 2) ** 0.5 for t in c] for c in raw]
v = [1, -phi, -phi, 0, 1, 0]
Wv = [sum(cols[j][r] * v[j] for j in range(6)) for r in range(3)]
UWv = [sum(cols[j][r] * Wv[r] for r in range(3)) / 2
       for j in range(6)]
print(round(max(abs(t) for t in Wv), 9))
print([round(abs(t), 9) for t in UWv])
```

It prints

```
0.0
[0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
```
:::

Yet you solved two cases a minute ago. You’re not a matrix: you used a fact the matrix ignores, that hardly any words were in play.

::: fold Six things from lesson 23a, if you want a refresher
- **Squeezing.** A message is a vector \(x \in \mathbb R^d\) of word counts, and a compression matrix \(W \in \mathbb R^{n,d}\) (a table with \(n\) rows and \(d\) columns) squeezes it into \({y = Wx}\). With the desk’s six words and three numbers, \(d = 6\) and \(n = 3\).
- **Length.** \(\|v\|\) is the Euclidean length \(\sqrt{v_1^2 + \dots + v_d^2}\), and \(\|v\|^2\) is the sum of the squared entries. The vector \((3, 4)\) has length 5.
- **The null space.** With \(n < d\), some nonzero \(v\) has \(Wv = 0\), and then \(x\) and \(x + v\) squeeze to the same \(y\). In lesson 23a, \((3, 2, 0)\) and \((2, 3, 0)\) both became \((5, 0)\), because \(v = (1, -1, 0)\) is invisible.
- **Orthonormal.** Vectors are orthonormal when each has length 1 and every two are perpendicular. If the columns of a matrix \(U\) are orthonormal, then \(U\alpha\) has the same length as \(\alpha\): the matrix with columns \((1, 0)\) and \((0, 1)\) sends \((3, 4)\) to itself, and a turn of the axes sends it to another vector of length 5.
- **The union bound** ([lesson 2](../../02-a-gentle-start/3-page/3-page.html)). The chance that at least one of several bad events happens is at most the sum of their chances: two events of chance 0.01 each leave at most 0.02.
- **Random projections and the Johnson-Lindenstrauss lemma.** A random projection is the squeeze \(x \mapsto Wx\) where every entry of \(W\) is drawn independently from \(N(0, 1/n)\), a bell curve with mean 0 and variance \(1/n\). The lemma says: let \(Q\) be a finite set of nonzero vectors fixed before \(W\) is drawn, let \(\delta \in (0, 1)\), and let \(n\) be such that \(\varepsilon = \sqrt{6 \ln(2|Q|/\delta)/n} \le \tfrac12\). Then with probability at least \(1 - \delta\),

::: formula
\[ \part{sup}{\sup_{x \in Q}} \part{dist}{\left| \part{ratio}{\frac{\|Wx\|^2}{\|x\|^2}} - 1 \right|} \le \part{eps}{\varepsilon} \]

```python
import math
import random
rng = random.Random(1)
n, d, delta = 2000, 50, 0.05
W = [[rng.gauss(0, n ** -0.5) for _ in range(d)]
     for _ in range(n)]
Q = [[1] + [0] * 49, [0] * 48 + [3, 4], [1] * 50]
sq = lambda v: sum(t * t for t in v)
<<eps|eps = math.sqrt(6 * math.log(2 * len(Q) / delta) / n)>>
apply = lambda x: [sum(a * b for a, b in zip(row, x)) for row in W]
worst = <<sup|max(>><<dist|abs(>><<ratio|sq(apply(x)) / sq(x)>> <<dist|- 1)>>
            <<sup|for x in Q)>>
print(round(eps, 3), worst <= eps)
```

```text
0.12 True
```

- ratio: How much the squeeze stretches the squared length of \(x\). Call it the stretch.
  Here: one number for each of the three vectors.
- dist: How far that stretch is from a perfect 1, whichever side.
  Here: a stretch of 0.9 and one of 1.1 are both 0.1 away.
- sup: The worst case over all the vectors in \(Q\).
  Here: the largest of three.
- eps: The bar, \(\sqrt{6\ln(2|Q|/\delta)/n}\), where \(|Q|\) counts the vectors and \(\delta\) is the chance you accept that the whole promise fails.
  Here: three vectors, \(n = 2{,}000\), \(\delta = 0.05\), and the bar is 0.12.
- all: With probability at least \(1 - \delta\) over the draw of \(W\), every squared length in a fixed finite set stays within a fraction \(\varepsilon\), whatever \(d\) is.
:::

With lesson 23a’s numbers, \(|Q| = 19{,}900\), \(\delta = 0.05\) and \(n = 906\), the bar is \(\varepsilon = 0.3\).
:::

## The fewest words win

Your method has a precise form, and we need one piece of notation for “how many words were used”. For \(x \in \mathbb R^d\),

\[ \|x\|_0 = \big|\{\, i : x_i \neq 0 \,\}\big| \]
Tip: Collect the positions whose count isn’t zero, then count them: the number of different words in the message.

For counts \((3, 1, 0, 2, 0, 0)\) it’s 3.

A message is **s-sparse** when \(\|x\|_0 \le s\): it uses at most \(s\) different words. (The small 0 is a convention. This isn’t a true length, since doubling a message doesn’t double it.) The watchlist case is 1-sparse. In the real mail, a message uses maybe 60 of the 50,000 words, so it’s 60-sparse, and writing down 50,000 counts to record 60 of them is silly.

So why not store the 60 pairs (word, count)? You can, if you see the whole message before deciding what to keep. That isn’t a squeeze. Compressed sensing asks for something stranger: fix **one** \(W\) before any message exists, store \({y = Wx}\), and still recover every s-sparse \(x\) exactly.

[[diagram:sparse]]

A fixed linear squeeze can be computed on the fly: the parser reads a word and adds its column of \(W\) to a running total. A camera or a medical scanner can do the same trick in hardware, measuring a few weighted sums instead of recording everything and throwing most of it away.

::: fold Messages that are sparse in another basis
The same works for a message that is sparse only after a fixed change of basis, \(x = B\alpha\) with \(B\) orthonormal and \(\alpha\) sparse, because \(Wx = (WB)\alpha\): squeezing \(x\) with \(W\) is squeezing the sparse \(\alpha\) with \(WB\).
:::

And your method, written as a decoder: among all messages that squeeze to the stored numbers, take one with the fewest words. Call it the **fewest-words decoder**. Here’s that sentence in symbols.

::: formula
\[ \part{out}{\tilde x} \in \part{argmin}{\operatorname*{argmin}_{\part{match}{v \,:\, Wv = y}}} \part{zero}{\|v\|_0} \]

```python
phi = (1 + 5 ** 0.5) / 2
raw = [(0, 1, phi), (0, -1, phi), (1, phi, 0),
       (-1, phi, 0), (phi, 0, 1), (phi, 0, -1)]
cols = [[t / (1 + phi ** 2) ** 0.5 for t in c] for c in raw]
y = [2.5 * t for t in cols[3]]
def fits(w):
    c = sum(a * b for a, b in zip(y, w))
    <<match|ok = max(abs(a - c * b) for a, b in zip(y, w)) < 1e-9>>
    return ok, c

lists = [(0, None, 0.0)] if max(map(abs, y)) < 1e-9 else []
for j, w in enumerate(cols):
    ok, c = fits(w)
    if ok:
        lists.append((<<zero|1>>, j, round(c, 6)))
<<out|best>> = <<argmin|min(lists, key=lambda item: item[0])>>
print(best)
```

```text
(1, 3, 2.5)
```

- match: The candidates: every list \(v\) that squeezes to exactly the stored \(y\). The colon reads “such that”.
  Here: each single word, with whatever count fits (the empty list only counts when \(y\) is all zeros).
- zero: Score each candidate by its number of words.
  Here: 0 for the empty list, 1 for a single word.
- argmin: Pick the candidate where the score is smallest. \(\operatorname{argmin}\) returns the list itself, not the score.
  Here: one candidate fits.
- out: The recovered message. The \(\in\) says there may be a tie, and \(\tilde x\) is any one of the winners.
  Here: word 3, “urgent”, 2.5 times. The smear is gone.
- all: Of all the messages that match the stored numbers, return one with the fewest words.
:::

When can this go wrong? Exactly when you got two suspects: two lists of few words with the same totals. Their difference squeezes to zero, and it uses at most \(s + s = 2s\) words. So the squeeze must not wipe out any list of \(2s\) words. For the next result we ask a bit more than that: the squeeze should keep the length of every such list roughly right. A random projection keeps the lengths of a finite set of vectors. This asks for **every** sparse vector, infinitely many of them.

**Definition (restricted isometry property).** A matrix \(W \in \mathbb R^{n,d}\) is \((\varepsilon, s)\)-RIP if for every \(x \neq 0\) with \(\|x\|_0 \le s\),

::: formula
\[ \part{dist}{\left| \part{ratio}{\frac{\part{after}{\|Wx\|^2}}{\part{before}{\|x\|^2}}} - 1 \right|} \le \part{eps}{\varepsilon} . \]

- before: The squared length of the message.
  Here: “urgent” once and “claim” once, so 2.
- after: The squared length of the stored numbers.
  Here: about 1.106.
- ratio: The stretch, as in Johnson-Lindenstrauss.
  Here: 0.553, so this pair got squashed.
- dist: How far the stretch is from 1.
  Here: 0.447.
- eps: The allowance. It must hold for every nonzero s-sparse \(x\), not only for the one you tried. This example checks one.
  Here: 0.448 is enough for this pair.
- all: \(W\) is \((\varepsilon, s)\)-RIP when it gets the squared length of every s-sparse vector right within a fraction \(\varepsilon\).
:::

::: fold Check that one pair in code
```python
phi = (1 + 5 ** 0.5) / 2
raw = [(0, 1, phi), (0, -1, phi), (1, phi, 0),
       (-1, phi, 0), (phi, 0, 1), (phi, 0, -1)]
cols = [[t / (1 + phi ** 2) ** 0.5 for t in c] for c in raw]
x = [0, 0, 0, 1, 1, 0]
sq = lambda v: sum(t * t for t in v)
y = [sum(c[r] * t for c, t in zip(cols, x)) for r in range(3)]
after = sq(y)
before = sq(x)
ratio = after / before
eps = 0.448
off = abs(ratio - 1)
print(round(ratio, 3), round(off, 3), off <= eps)
```

It prints

```
0.553 0.447 True
```
:::

An **isometry** keeps all lengths. “Restricted” means we ask only about sparse vectors, and only up to \(\varepsilon\). The smallest \(\varepsilon\) that works for a given \(W\) and \(s\) is the **RIP constant**.

To pin down one-word messages, the theorem coming up needs this constant for lists of **two** words (\(2s = 2\)). With columns of length 1, like the engineer’s, you can read it straight off the matrix. Take words \(i\) and \(j\), whose columns \(w_i\) and \(w_j\) have dot product \(c\). The table of dot products of the pair is

\[ \begin{pmatrix} 1 & c \\ c & 1 \end{pmatrix}, \]
Tip: Each column with itself gives 1 on the diagonal; the two columns with each other give \(c\) off it.

with eigenvalues \(1 + |c|\) and \(1 - |c|\) (eigenvectors \((1, 1)\) and \((1, -1)\)). So every message on those two words has a stretch between those two numbers. Over all pairs:

::: formula
\[ \part{const}{\varepsilon} = \part{max}{\max_{i \neq j}} \part{abs}{|\part{dot}{w_i \cdot w_j}|} \]

- dot: How much two columns point the same way.
  Here: for any two of the engineer’s columns, about ±0.447.
- abs: The sign doesn’t matter, because a count can be taken with either sign.
  Here: 0.447 every time.
- max: The worst pair decides.
  Here: all 15 pairs are equally bad.
- const: The RIP constant for \(2s = 2\), for columns of length 1.
  Here: 0.447.
- all: For unit columns, the constant you need for one-word messages (the one for lists of two words) is the largest dot product, ignoring sign, between two different columns.
:::

::: fold All 15 pairs in code
```python
from itertools import combinations
phi = (1 + 5 ** 0.5) / 2
raw = [(0, 1, phi), (0, -1, phi), (1, phi, 0),
       (-1, phi, 0), (phi, 0, 1), (phi, 0, -1)]
cols = [[t / (1 + phi ** 2) ** 0.5 for t in c] for c in raw]
dot = lambda a, b: sum(p * q for p, q in zip(a, b))
eps = max(abs(dot(u, v)) for u, v in combinations(cols, 2))
print(round(eps, 3))
```

It prints

```
0.447
```
:::

Every icosahedron pair meets at the same angle, so the engineer’s matrix is \({(0.447, 2)}\)-RIP.

And your boxes? Shrink each two-box column to length 1 (divide by \(\sqrt 2\), which only changes the units the count is measured in, not which words are used). The most alike pair is then “free” and “urgent”, at \(1/\sqrt 2 \approx 0.707\). That’s below 1. Keep the number in mind, and now watch your detective work get a proof.

**Theorem (sparse messages are determined by their squeeze).** Take any s-sparse \(x\) and keep only \({y = Wx}\). If \(W\) is \({(\varepsilon, 2s)}\)-RIP with \(\varepsilon < 1\), then every \({\tilde x \in \operatorname{argmin}_{v : Wv = y} \|v\|_0}\), every matching message with the fewest words, is \(x\) itself.

In words: **if \(W\) is RIP for twice the sparsity, the matching message with the fewest words is the message itself.**

*Proof.* Two suspects again.

::: steps
**Suppose the decoder is wrong:** \(\tilde x \ne x\).
Why: we’ll show this is impossible.

**The winner is short:** \(\|\tilde x\|_0 \le \|x\|_0 \le s\).
Why: the true \(x\) has \(Wx = y\), so it was a candidate, and the winner can’t use more words than it.

**The difference is short too:** \(\|x - \tilde x\|_0 \le 2s\), and it isn’t zero.
Why: it can be nonzero only where \(x\) or \(\tilde x\) is.

**Yet it vanishes:** \(W(x - \tilde x) = y - y = 0\).
Why: both suspects match the stored numbers.

**Contradiction.** The stretch of \(x - \tilde x\) is 0, and RIP says \(|0 - 1| \le \varepsilon\), so \(1 \le \varepsilon\).
Why: we assumed \(\varepsilon < 1\).
:::

\(\blacksquare\)

So the engineer’s matrix was never the problem: with \(\varepsilon = 0.447 < 1\) and \(s = 1\), every one-word message is pinned down by its three numbers. The disputed “urgent” can be recovered. The decoder was the problem.

There’s a catch, and it’s a big one. To find the list with the fewest words you try sets of words: none, then every single word, then every pair, and so on. With six words and one of them used, that’s six tries. In the real mail it’s every set of 60 words out of 50,000, \({\binom{50000}{60}}\) of them (“50,000 choose 60”), about \(10^{200}\).

::: fold Count the sets yourself
```python
import math
print(math.comb(6, 1), f"{math.comb(50000, 60):.1e}")
```

It prints

```
6 1.0e+200
```
:::

No computer will finish that. You need a decoder that still finds those few words without searching for them.

## Add the counts instead

Here is the surprising part. Don’t count the words. **Add up the counts**, ignoring signs, and take the matching message with the smallest total. That total is the **\(\ell_1\) norm**, \({\|v\|_1 = \sum_{i=1}^d |v_i|}\). For the message with counts 3, 1 and 2 it’s 6, while \(\|v\|_0 = 3\) and the ordinary length \(\|v\|\) (also written \(\|v\|_2\)) is \(\sqrt{14}\).

Why should a sum find a message with few words, when the squared length smeared? Picture three words and two stored numbers. All the messages that match one stored \(y\) lie on a line in space. Blow up a balloon around the origin until it first touches that line. If the balloon measures length with squares, it’s a round ball, and it can touch anywhere, usually at a point where all three words are in use. If it measures the \(\ell_1\) total, it has corners, and every corner sits on an axis: one word, the other two at zero. Which of the two hits a sparse point? Go and see.

Unlike counting words, adding counts is something a computer does quickly, because it can be written as a **linear program** ([lesson 9a](../../09a-halfspaces-perceptron/3-page/3-page.html) used one to find a separating halfspace): a smallest or largest value of a weighted sum, under equalities and inequalities. The absolute value isn’t linear, so give each word a second number \(t_i\), a ceiling over its count:

::: formula
\[ \begin{gathered} \part{min}{\min_{v,\, t \in \mathbb R^d}} \; \part{total}{\sum_{i=1}^d t_i} \quad\text{such that}\\ \part{match}{Wv = y},\;\; \part{ceil}{-t_i \le v_i \le t_i} \text{ for every } i \end{gathered} \]

- match: The message still has to squeeze to the stored numbers.
  Here: take one \(v = (3, -1, 2)\) that matches, and watch what the ceilings do.
- ceil: Each ceiling \(t_i\) must cover the count from both sides, so \(t_i \ge |v_i|\).
  Here: at least 3, 1 and 2.
- total: The thing to make small is the sum of the ceilings, which is linear.
  Here: \(3 + 1 + 2 = 6\).
- min: Pushed down as far as they go, the ceilings rest on \(|v_i|\), and their sum is \(\|v\|_1\). The linear program lets \(v\) move too, over everything that matches \(y\).
  Here: the best ceilings are (3, 1, 2).
- all: Minimizing the \(\ell_1\) total over all matching messages is a linear program, solvable in polynomial time.
:::

Now play. The balloon comes first. Then you can poke at the engineer’s smear, and pit the fewest words against the smallest total.

[[lab]]

Did you see where the smallest total landed, detective? On an axis, at the sparse message, while the round ball stopped somewhere in between. In the picture it’s a corner that reaches the line first. A picture isn’t a promise, though: tilt the line another way and it could lie flat against an edge of the cornered shape, with many winners. Whether the smallest total is the true message depends on what the matrix keeps.

### When adding counts can’t be fooled

Adding up counts sounds too simple to come with a guarantee. It does come with one, and you can carry the reason around in three moves. The true message \(x\) uses at most \(s\) words. The linear program answers \(x^\star\). Call the mistake \(h = x^\star - x\), one number per word. We want it to be all zeros.

[[diagram:moves]]

**Move 1: a wrong answer has to pay for itself.** \(x^\star\) has the smallest total, so it’s no more expensive than the truth. On the words \(x\) never used, every bit of \(h\) is pure extra cost. The only way to pay for that is to save on \(x\)’s own words, and you can’t save more there than you change there. So **the total of \(h\) on all the words \(x\) doesn’t use is at most its total on \(x\)’s words.** (A total means signs ignored, \(\ell_1\).)

**Move 2: the mistake is invisible.** \(x^\star\) and \(x\) store the same numbers, so \(Wh = 0\). Call \(x\)’s words, plus the \(s\) other words where \(h\) is biggest, the important ones. What their part of \(h\) stores has to be canceled exactly by what all the rest stores. But an RIP squeeze can’t shrink the important part much, and it keeps lists on separate words nearly at right angles, and things at right angles are bad at canceling each other. Cut the rest into groups of \(s\), biggest first, add up what each group can cancel, and out comes: **the length of \(h\) on the important words is at most \(\rho/\sqrt s\) times the total of \(h\) on all the words \(x\) doesn’t use**, where \(\rho = \sqrt 2\, \varepsilon / (1 - \varepsilon)\) is small when \(\varepsilon\) is small.

**Move 3: put them together.** By move 1, the total on the words \(x\) doesn’t use is at most the total on \(x\)’s \(s\) words. A total over \(s\) words is at most \(\sqrt s\) times their length, and their length is at most the length on all the important words. Feed that into move 2 and the \(\sqrt s\) cancels: **the length of \(h\) on the important words is at most \(\rho\) times itself.** With \(\varepsilon = 0.3\), \(\rho\) is about 0.606. So a length of 1 would be at most 0.606, therefore at most 0.37, therefore at most 0.22, and on down to nothing. Those words are clean, and then move 1 empties all the others.

That works whenever \(\rho < 1\), which is the same as \(\varepsilon < 1/(1 + \sqrt 2) \approx 0.414\). So here is the promise: **if \(W\) is \({(\varepsilon, 2s)}\)-RIP with \(\varepsilon\) below 0.414, the linear program returns every s-sparse message exactly.** And if a message is only *nearly* s-sparse, the small stuff adds a little to move 1, and the error comes out at most a constant times that small stuff. The exact statement, with its constants, is in the first fold below, and the full bookkeeping in the second. You can skip both on a first read.

::: fold The theorem, for nearly sparse messages too
Let \(x_s\) keep the \(s\) entries of \(x\) that are largest in size and set the rest to 0: the best s-sparse approximation of \(x\). Then \(\|x - x_s\|_1\) is the total of the small stuff you threw away. For counts \((3, 1, 2)\) and \(s = 2\), \(x_s\) keeps the 3 and the 2, and \(\|x - x_s\|_1 = 1\).

**Theorem (\(\ell_1\) recovery).** Take any message \(x\), sparse or not, and keep only \({y = Wx}\). Suppose \(W\) is \({(\varepsilon, 2s)}\)-RIP with \({\varepsilon < \frac{1}{1 + \sqrt 2}}\), and let \(x^\star\) be a matching message with the smallest total, \({x^\star \in \operatorname{argmin}_{v : Wv = y} \|v\|_1}\). Then

::: formula
\[ \begin{gathered} \part{err}{\|x^\star - x\|_2} \le \part{const}{2\, \frac{1 + \part{rho}{\rho}}{1 - \part{rho}{\rho}}}\, \part{root}{s^{-1/2}}\, \part{tail}{\|x - x_s\|_1}, \\ \part{rho}{\rho = \frac{\sqrt 2\, \varepsilon}{1 - \varepsilon}}. \end{gathered} \]

```python
x, s, eps = [3, 1, 2], 2, 0.3
<<rho|rho = 2 ** 0.5 * eps / (1 - eps)>>
<<const|C = 2 * (1 + rho) / (1 - rho)>>
kept = sorted(x, key=abs, reverse=True)[:s]
<<tail|tail = sum(map(abs, x)) - sum(map(abs, kept))>>
<<root|bound = C * s ** -0.5 * tail>>
print(round(rho, 3), round(C, 2), tail, round(bound, 2))
```

```text
0.606 8.15 1 5.77
```

- err (no code): The ordinary length of the recovery error, between the linear program’s output \(x^\star\) and the truth. It’s the thing being promised, so the program computes only its ceiling.
  Here: at most what comes next.
- tail: The total of the small entries, how far \(x\) is from being s-sparse.
  Here: 1, the count we dropped.
- rho: A number built from \(\varepsilon\). The condition \(\varepsilon < 1/(1+\sqrt 2)\) is exactly \(\rho < 1\), since \(\sqrt 2 \varepsilon < 1 - \varepsilon\) says \(\varepsilon(1 + \sqrt 2) < 1\).
  Here: 0.606 for \(\varepsilon = 0.3\).
- const: The price factor. It blows up as \(\rho\) approaches 1.
  Here: 8.15.
- root: One over \(\sqrt s\).
  Here: \(8.15 \cdot 1 / \sqrt 2 \approx 5.8\).
- all: The linear program’s error is at most a constant times the small stuff, divided by \(\sqrt s\).
:::

**On such a matrix, the linear program recovers any message up to an error proportional to the part of it that isn’t s-sparse. So it recovers every s-sparse message exactly**, because then \(x = x_s\) and the right side is 0.
:::

::: fold The full proof, in two claims

Write \(h = x^\star - x\) for the error. Split the \(d\) positions into blocks of \(s\). Show that the part of \(h\) outside the two most important blocks is small, using only the fact that \(x^\star\) has the smallest \(\ell_1\) norm (Claim 1). Show that the part inside those two blocks is small, using the RIP (Claim 2). Add.

**Notation.** For a vector \(v\) and a set of positions \(I\), \(v_I\) is the vector equal to \(v\) on \(I\) and 0 elsewhere. \([d] = \{1, \dots, d\}\) is the set of all positions, and \(I^c = [d] \setminus I\) is the set of positions not in \(I\). For \(v = (5, -1, 2)\) and \(I = \{1, 3\}\), \(v_I = (5, 0, 2)\) and \(v_{I^c} = (0, -1, 0)\). We assume \(d/s\) is a whole number to keep the blocks equal; nothing changes otherwise except that the last block is smaller.

**The blocks.** Let \(T_0\) be the \(s\) positions where \(|x_i|\) is largest (ties broken arbitrarily), so \(x_{T_0} = x_s\) and \(x_{T_0^c} = x - x_s\). Let \(T_1\) be the \(s\) positions outside \(T_0\) where \(|h_i|\) is largest, \(T_2\) the next \(s\) positions by \(|h_i|\) outside \(T_0 \cup T_1\), and so on until every position is used. Write \(T_{0,1} = T_0 \cup T_1\).

**Lemma (RIP makes disjoint sparse vectors nearly perpendicular).** Let \(W\) be \({(\varepsilon, 2s)}\)-RIP. For any two disjoint sets \(I, J\) of at most \(s\) positions each, and any vector \(u\),

\[ |\langle W u_I, W u_J \rangle| \le \varepsilon\, \|u_I\|\, \|u_J\| . \]
Tip: After the squeeze, the two pieces can overlap by at most ε times the product of their lengths.

Here \(\langle a, b \rangle = a \cdot b\) is the dot product. Before the squeeze, \(u_I\) and \(u_J\) are exactly perpendicular, because they have no position in common. In one sentence: **after an RIP squeeze, vectors on disjoint sets of words stay nearly perpendicular, with a cosine at most \(\varepsilon\).**

*Proof.* Both sides scale the same way, so assume \(\|u_I\| = \|u_J\| = 1\). For any vectors, \(\langle a, b \rangle = \frac14 \big(\|a + b\|^2 - \|a - b\|^2\big)\) (expand both squares; the \(\|a\|^2\) and \(\|b\|^2\) terms cancel). With \(a = Wu_I\) and \(b = Wu_J\), and since \(u_I \pm u_J\) uses at most \(2s\) positions and has squared length \(\|u_I\|^2 + \|u_J\|^2 = 2\) (disjoint supports, so Pythagoras), the RIP gives \(2(1 - \varepsilon) \le \|W(u_I \pm u_J)\|^2 \le 2(1 + \varepsilon)\). So

\[ \begin{gathered} \langle Wu_I, Wu_J\rangle \le \tfrac14\big(2(1 + \varepsilon) - 2(1 - \varepsilon)\big) = \varepsilon, \\ \langle Wu_I, Wu_J\rangle \ge \tfrac14\big(2(1 - \varepsilon) - 2(1 + \varepsilon)\big) = -\varepsilon. \end{gathered} \]
Tip: Put the two RIP limits into the identity above, once taking the larger and once the smaller: the dot product is trapped between −ε and ε.

\(\blacksquare\)

On the icosahedron matrix (\(s = 1\), \(\varepsilon = 0.447\)), two words’ columns have a cosine of exactly ±0.447, so the bound is met with equality.

**The split.** By the triangle inequality, \(\|h\| = \|h_{T_{0,1}} + h_{T_{0,1}^c}\| \le \|h_{T_{0,1}}\| + \|h_{T_{0,1}^c}\|\). We will show

- Claim 1: \(\|h_{T_{0,1}^c}\| \le \|h_{T_0}\| + 2 s^{-1/2}\|x - x_s\|_1\);
- Claim 2: \(\|h_{T_{0,1}}\| \le \frac{2\rho}{1 - \rho}\, s^{-1/2} \|x - x_s\|_1\).

Granting them, and using \(\|h_{T_0}\| \le \|h_{T_{0,1}}\|\) (a vector restricted to fewer positions is no longer),

\[ \begin{aligned} \|h\| &\le 2\|h_{T_{0,1}}\| + 2 s^{-1/2}\|x - x_s\|_1 \\ &\le \Big(\frac{4\rho}{1 - \rho} + 2\Big) s^{-1/2}\|x - x_s\|_1 \\ &= 2\,\frac{1 + \rho}{1 - \rho}\, s^{-1/2}\|x - x_s\|_1, \end{aligned} \]
Tip: The two claims go in: first the tail is traded for the head plus the small stuff, then the head for its bound, and the fractions are added up.

which is the theorem. (The first step uses Claim 1 and \(\|h_{T_0}\| \le \|h_{T_{0,1}}\|\), the second Claim 2, and the last puts \(4\rho + 2(1 - \rho) = 2(1 + \rho)\) over \(1 - \rho\).)

**Claim 1, the tail is small.** This uses no RIP at all, only that \(x^\star\) has the smallest \(\ell_1\) norm.

*Step 1a: each block is bounded by the previous one.* Take \(j \ge 2\). Every entry of \(h\) on \(T_j\) is at most, in absolute value, every entry on \(T_{j-1}\), because the blocks were filled in decreasing order. So the largest entry on \(T_j\) is at most the average absolute entry on \(T_{j-1}\): \(\|h_{T_j}\|_\infty \le \|h_{T_{j-1}}\|_1 / s\), where \(\|v\|_\infty = \max_i |v_i|\) is the largest absolute entry. A vector with at most \(s\) entries, each at most \(M\) in absolute value, has length at most \(\sqrt s\, M\). Together:

\[ \|h_{T_j}\| \le s^{1/2}\, \|h_{T_j}\|_\infty \le s^{-1/2}\, \|h_{T_{j-1}}\|_1 . \]
Tip: A block is no longer than √s times its largest entry, and that entry is no bigger than the average of the block before.

*Step 1b: add the blocks.* By the triangle inequality and Step 1a,

\[ \|h_{T_{0,1}^c}\| \le \sum_{j \ge 2} \|h_{T_j}\| \le s^{-1/2} \sum_{j \ge 1} \|h_{T_j}\|_1 = s^{-1/2}\, \|h_{T_0^c}\|_1 . \]
Tip: The whole tail is at most the sum of its blocks, and each block is paid for by the total of the block before it.

The last equality holds because \(T_1, T_2, \dots\) split \(T_0^c\). In one sentence: **the length of everything past the first two blocks is at most the \(\ell_1\) total outside \(T_0\), divided by \(\sqrt s\).** Here is this inequality tested on 10,000 random vectors with \(d = 12\), \(s = 3\) (the code takes the first three positions as \(T_0\) and sorts the rest into blocks). The number printed is the largest ratio of the left side to the right side, so it must be at most 1.

```python
import random
rng = random.Random(6)
d, s = 12, 3
norm2 = lambda v: sum(t * t for t in v) ** 0.5
worst = 0.0
for _ in range(10000):
    h = [rng.gauss(0, 1) for _ in range(d)]
    rest = sorted(h[s:], key=abs, reverse=True)
    blocks = [rest[k:k + s] for k in range(0, len(rest), s)]
    tail = norm2([t for b in blocks[1:] for t in b])
    l1 = sum(abs(t) for t in rest)
    worst = max(worst, tail / (l1 / s ** 0.5))
print(round(worst, 3))
```

It prints

```
0.453
```

*Step 1c: \(\ell_1\) minimality controls \(h\) outside \(T_0\).* Since \(x\) itself satisfies \(Wx = y\), the minimizer has \(\|x\|_1 \ge \|x^\star\|_1 = \|x + h\|_1\). Split the sum by \(T_0\) and use \(|a + b| \ge |a| - |b|\) on \(T_0\) and \(|a + b| \ge |b| - |a|\) on \(T_0^c\):

\[ \begin{aligned} \|x\|_1 &\ge \sum_{i \in T_0} |x_i + h_i| + \sum_{i \in T_0^c} |x_i + h_i| \\ &\ge \|x_{T_0}\|_1 - \|h_{T_0}\|_1 \\ &\quad + \|h_{T_0^c}\|_1 - \|x_{T_0^c}\|_1 . \end{aligned} \]
Tip: The truth’s total is at least the winner’s. On x’s big words h can save at most its own size; elsewhere it costs its size, less whatever x had there.

The left side is \(\|x_{T_0}\|_1 + \|x_{T_0^c}\|_1\). Cancel \(\|x_{T_0}\|_1\) and rearrange:

\[ \|h_{T_0^c}\|_1 \le \|h_{T_0}\|_1 + 2\,\|x_{T_0^c}\|_1 = \|h_{T_0}\|_1 + 2\,\|x - x_s\|_1 . \]
Tip: Cancel what both sides share: the mistake off the big words is at most the mistake on them plus twice the small entries.

In one sentence: **the error outside the big entries of \(x\) is at most the error on them, plus twice the small entries of \(x\).**

*Step 1d: combine.* Put Step 1c into Step 1b, and use \(\|h_{T_0}\|_1 \le \sqrt s\,\|h_{T_0}\|\) (Cauchy-Schwarz for a vector with \(s\) entries: \(\sum |v_i| \cdot 1 \le \sqrt{\sum v_i^2}\,\sqrt{s}\)):

\[ \begin{aligned} \|h_{T_{0,1}^c}\| &\le s^{-1/2}\big(\|h_{T_0}\|_1 + 2\|x - x_s\|_1\big) \\ &\le \|h_{T_0}\| + 2 s^{-1/2}\|x - x_s\|_1 . \end{aligned} \]
Tip: Step 1c goes into Step 1b, and the total over s words becomes at most √s times their length.

That is Claim 1.

**Claim 2, the head is small.** Now the RIP enters.

*Step 2a: the head’s squeeze equals minus the tail’s.* \(Wh = Wx^\star - Wx = y - y = 0\), and \(h = h_{T_{0,1}} + \sum_{j \ge 2} h_{T_j}\), so \(Wh_{T_{0,1}} = -\sum_{j \ge 2} W h_{T_j}\). Therefore

\[ \begin{aligned} \|Wh_{T_{0,1}}\|^2 &= \Big\langle W h_{T_{0,1}},\; -\sum_{j \ge 2} W h_{T_j} \Big\rangle \\ &= -\sum_{j \ge 2} \big\langle W h_{T_0} + W h_{T_1},\; W h_{T_j} \big\rangle . \end{aligned} \]
Tip: The head’s squeeze is minus the tail’s, so its squared length is a dot product with every tail block, one at a time.

*Step 2b: near-perpendicularity bounds each term.* For \(i \in \{0, 1\}\) and \(j \ge 2\), the sets \(T_i\) and \(T_j\) are disjoint with at most \(s\) positions each, so the lemma gives \(|\langle W h_{T_i}, W h_{T_j}\rangle| \le \varepsilon \|h_{T_i}\|\|h_{T_j}\|\). Also \(\|h_{T_0}\| + \|h_{T_1}\| \le \sqrt 2\, \|h_{T_{0,1}}\|\), because \((a + b)^2 \le 2(a^2 + b^2)\) and \(\|h_{T_0}\|^2 + \|h_{T_1}\|^2 = \|h_{T_{0,1}}\|^2\). So

\[ \begin{aligned} \|Wh_{T_{0,1}}\|^2 &\le \varepsilon\,\big(\|h_{T_0}\| + \|h_{T_1}\|\big) \sum_{j\ge 2}\|h_{T_j}\| \\ &\le \sqrt 2\,\varepsilon\, \|h_{T_{0,1}}\| \sum_{j \ge 2} \|h_{T_j}\| \\ &\le \sqrt 2\,\varepsilon\,\|h_{T_{0,1}}\|\, s^{-1/2}\|h_{T_0^c}\|_1, \end{aligned} \]
Tip: Each dot product is small by the lemma, the two head halves combine at a cost of √2, and Step 1b adds up the blocks.

the last step by Step 1b.

*Step 2c: the RIP from below.* \(h_{T_{0,1}}\) uses at most \(2s\) positions, so \((1 - \varepsilon)\|h_{T_{0,1}}\|^2 \le \|Wh_{T_{0,1}}\|^2\). Combine with Step 2b and divide by \((1-\varepsilon)\|h_{T_{0,1}}\|\) (if it is 0, Claim 2 holds trivially):

\[ \|h_{T_{0,1}}\| \le \frac{\sqrt 2\, \varepsilon}{1 - \varepsilon}\, s^{-1/2}\, \|h_{T_0^c}\|_1 = \rho\, s^{-1/2}\, \|h_{T_0^c}\|_1 . \]
Tip: RIP says the head can’t be squeezed much shorter than it is. Divide, and the head is at most ρ over √s times the total of h off x’s words.

*Step 2d: close the loop.* By Step 1c and Cauchy-Schwarz again,

\[ \begin{aligned} \|h_{T_{0,1}}\| &\le \rho\, s^{-1/2}\big(\|h_{T_0}\|_1 + 2\|x - x_s\|_1\big) \\ &\le \rho\,\|h_{T_0}\| + 2\rho\, s^{-1/2}\|x - x_s\|_1 \\ &\le \rho\,\|h_{T_{0,1}}\| + 2\rho\, s^{-1/2}\|x - x_s\|_1 . \end{aligned} \]
Tip: Put the tail bound in: the head shows up again on the right, now multiplied by ρ.

The head appears on both sides. Since \(\rho < 1\), move it to the left: \((1 - \rho)\|h_{T_{0,1}}\| \le 2\rho\, s^{-1/2}\|x - x_s\|_1\). That is Claim 2, and the theorem is proved. \(\blacksquare\)

Step 2d is where \(\varepsilon < 1/(1 + \sqrt 2)\) is needed: with \(\rho \ge 1\) the inequality says nothing.
:::

The engineer’s matrix, at 0.447, sits just above the threshold 0.414. The first theorem covers it (0.447 is below 1), and this promise doesn’t. Your boxes, at 0.707, are the same story.

[[diagram:rip]]

A condition like this is sufficient, not necessary: the linear program may still get messages right on a matrix it can’t vouch for. And where would a good matrix come from? Roll dice. A random projection with a constant times \({s \ln(d/\varepsilon)/\varepsilon^2}\) rows is RIP with high probability. Here is what that shape means. Twice as many words per message, and you need about twice the rows. A dictionary a hundred times bigger than 50,000, with 60 words per message, adds only about 30%. That shape is what you keep. The constant in front is large because the proof is careful. Statement and proof are after the ending, for when you want them.

## Fix the bug

The manager has come down to the compliance desk, and she wants a promise, not a hope. Today every quarantined message uses at most one watchlist word. The desk must get that word and its count back exactly, with a guarantee that comes from a result in this lesson, not from a pile of test messages. There are two house rules. Later the list will grow to thousands of words, and messages will use dozens of them, so build with a decoder that will survive that: the linear program. Nobody will search every set of 60. And storage is tight, at most four numbers per message.

The lab offers three squeezes of the six words and three decoders. The squeezes are the icosahedron with three numbers; a **four-row design**, whose columns are \((0, 1, 1, 1)/\sqrt 3\), \((0, 1, 1, -1)/\sqrt 3\), \((0, 1, -1, 1)/\sqrt 3\), \((0, 1, -1, -1)/\sqrt 3\), \((1, 1, 0, 0)/\sqrt 2\) and \((1, -1, 0, 0)/\sqrt 2\); and a five-row **simplex**, whose six columns point at the corners of a regular simplex. The decoders are least length (today’s smear), fewest words, and the linear program.

A one-word message has \(s = 1\), so both results need the matrix to be \({(\varepsilon, 2)}\)-RIP, the constant for lists of two words. Every column here has length 1, so that constant is the largest dot product. Read it off the lab’s table and ship something you can defend.

[[lab-act2]]

Measuring is not certifying. The icosahedron with the program recovers all 30 test messages, but the program’s theorem needs a constant below 0.414, and the icosahedron’s is 0.447. Six lines in three dimensions cannot be spread further apart than the icosahedron spreads them (a known fact, which we do not prove), so no three-number squeeze of six words is certified for the program, however you choose its columns. The fewest-words decoder is certified for it (0.447 is below 1), but the house rules forbid it: it tries every set of words, six here and about \(10^{200}\) in the real mail. The four-row design has constant 0.408, below the threshold, so the program recovers every one-word message exactly, from four numbers, with a result to point at. The five-row simplex has constant 0.2 and is certified with room to spare, but it is over the storage budget.

::: fold Read the three constants in code
```python
from itertools import combinations
phi = (1 + 5 ** 0.5) / 2
raw = [(0, 1, phi), (0, -1, phi), (1, phi, 0),
       (-1, phi, 0), (phi, 0, 1), (phi, 0, -1)]
cols = [[t / (1 + phi ** 2) ** 0.5 for t in c] for c in raw]
a, b = 3 ** -0.5, 2 ** -0.5
four = [(0, a, s * a, t * a) for s in (1, -1) for t in (1, -1)]
four += [(b, b, 0, 0), (b, -b, 0, 0)]
dot = lambda u, v: sum(p * q for p, q in zip(u, v))

def constant(cols):
    return max(abs(dot(u, v)) for u, v in combinations(cols, 2))

limit = 1 / (1 + 2 ** 0.5)
for name, W in [("three", cols), ("four", four)]:
    print(name, round(constant(W), 3), constant(W) < limit)
print("five", 1 / 5, 1 / 5 < limit)
print(round(limit, 3))
```

It prints

```
three 0.447 False
four 0.408 True
five 0.2 True
0.414
```

Every two columns of the simplex have dot product \(-1/5\), so its line needs no computing.
:::

Be honest about how far this reaches. The certificate covers messages of one word, and the four-row design has no promise for two: its first four columns lie in a three-dimensional space, so they are dependent, and the first check question asks what that costs. The guarantee for nearly sparse messages is also weak this close to the threshold, as the second one shows with numbers. And at the real mail’s size, with 60 words per message, the constants of the random-matrix theorem say nothing a mail room could certify. What you have is the shape of the answer, \(s \ln d\) rather than \(d\), and a way to check a small desk exactly.

## The desk gets its words back

::: recap
1. No recovery matrix can undo a squeeze, not even on one-word messages. The decoder has to use sparsity, and so it isn’t a matrix.
2. If \(W\) is \({(\varepsilon, 2s)}\)-RIP with \(\varepsilon < 1\), the matching message with the fewest words is the message itself. Finding it means searching every set of words.
3. If \({\varepsilon < 1/(1+\sqrt 2)}\), the linear program that minimizes the \(\ell_1\) total finds every s-sparse message exactly, and misses a nearly sparse one by at most a constant times its small stuff over \(\sqrt s\).
4. A random matrix with order \(s \ln(d/\varepsilon)/\varepsilon^2\) rows is RIP with high probability, with constants too large to certify a mail room.
5. Tests aren’t certificates. The desk’s certificate came from a constant under 0.414, not from thirty test messages that came back.
6. PCA bets that messages lie near a small subspace, compressed sensing that they’re sparse. Word counts are sparse.
:::

The desk can read its words back, and the filter is fast. At the Friday review, though, Ines from the statistics team looks at everything you’ve built this term and frowns. “Every learner so far,” she says, “draws a boundary between junk and keep: a halfspace, a tree, a neighborhood. None of them says how a junk message gets **written**. Stop drawing boundaries. Describe how junk is produced, word by word, and how normal mail is produced, learn both descriptions from the archive, and ask which of the two more likely wrote the new message.”

Is that better than a boundary, or worse? That’s the next lesson: generative models.

## If you’ve still got some appetite

Everything here is optional for the next lesson. It holds the last big result, so come back to it on a fresh day.

### Where good squeezes come from: roll dice

Checking whether a given matrix is RIP means checking every set of \(2s\) columns, which is the same impossible search as before. So don’t check. Draw \(W\) at random and prove that it comes out right with high probability.

The trick goes like this. Johnson-Lindenstrauss handles a finite set of vectors, but the messages on one fixed set of \(s\) words form a whole \(s\)-dimensional space. So pick a finite **net** of unit vectors, so dense that every unit vector of the space is close to one of them. Keep the lengths of the net points, then argue that whatever holds on the net holds everywhere. Finally, add up the failure chances over all the sets of \(s\) words.

[[diagram:net]]

**Lemma (a finite net of the sphere).** For every \(\varepsilon \in (0, 1]\) and every \(s\), there is a set \(N\) of unit vectors in \(\mathbb R^s\) with \(|N| \le (1 + 2/\varepsilon)^s\) such that every unit vector of \(\mathbb R^s\) is within distance \(\varepsilon\) of some point of \(N\).

In words: **about \((3/\varepsilon)^s\) points come within \(\varepsilon\) of every direction.** In two dimensions with \(\varepsilon = 0.25\), the bound allows 81.

::: fold Why that few points are enough

*Proof.* Build \(N\) greedily: keep adding a unit vector at distance more than \(\varepsilon\) from all points chosen so far, until none is left. If some unit vector were farther than \(\varepsilon\) from every point of \(N\), we could have added it, so when the process stops, \(N\) has the covering property. It does stop, and the count is bounded, by a volume argument: points of \(N\) are more than \(\varepsilon\) apart, so the balls of radius \(\varepsilon/2\) around them do not overlap; and since the centers have length 1, all these balls lie inside the ball of radius \(1 + \varepsilon/2\) around the origin. A ball of radius \(r\) in \(\mathbb R^s\) has volume \(c_s r^s\) for a constant \(c_s\). Comparing volumes, \(|N|\, c_s (\varepsilon/2)^s \le c_s (1 + \varepsilon/2)^s\), so \(|N| \le (1 + 2/\varepsilon)^s\). \(\blacksquare\)

The greedy construction on the circle:

```python
import math
eps = 0.25
net = []
for k in range(100000):
    t = 2 * math.pi * k / 100000
    p = (math.cos(t), math.sin(t))
    if all(math.dist(p, q) > eps for q in net):
        net.append(p)
far = max(min(math.dist((math.cos(t), math.sin(t)), q)
              for q in net)
          for t in [2 * math.pi * k / 997 for k in range(997)])
print(len(net), round((1 + 2 / eps) ** 2), far <= eps)
```

It prints

```
25 81 True
```

25 points cover the circle to within 0.25, well under the bound of 81.

:::

**Lemma (one sparse subspace).** Let \(B\) be an orthonormal \(d \times d\) matrix, let \(I\) be a set of \(s\) positions, and let \(S\) be the span of the columns \(B_i\), \(i \in I\) (every vector \(B_I\alpha\) with \(\alpha \in \mathbb R^s\), where \(B_I\) holds just those columns; with \(B\) the identity, the messages that use only the words in \(I\)). Let \(\delta, \varepsilon \in (0, 1)\). Then, with probability at least \(1 - \delta\) over a random projection \(W \in \mathbb R^{n,d}\), every nonzero \(x \in S\) has \(\big|\, \|Wx\|/\|x\| - 1 \big| \le \varepsilon\). All this holds provided that

::: formula
\[ n \ge \part{front}{24}\, \frac{\part{conf}{\ln(2/\delta)} + \part{net}{s \ln(12/\varepsilon)}}{\part{acc}{\varepsilon^2}} . \]

```python
import math
s, eps, delta = 2, 0.5, 0.01
<<conf|conf = math.log(2 / delta)>>
<<net|net = s * math.log(12 / eps)>>
<<acc|acc = eps ** 2>>
n = <<front|24>> * (conf + net) / acc
print(math.ceil(n))
```

```text
1119
```

- conf: The price of confidence: a smaller failure chance \(\delta\) costs rows, but only through a logarithm.
  Here: \(\ln 200 \approx 5.3\).
- net: The price of the net: it has at most \((12/\varepsilon)^s\) points, and Johnson-Lindenstrauss pays the logarithm of that count.
  Here: \(2 \ln 24 \approx 6.4\).
- acc: A tighter accuracy costs its inverse square.
  Here: 0.25.
- front: The constant. It’s 6 from Johnson-Lindenstrauss times 4, because the net is checked at accuracy \(\varepsilon/2\).
  Here: about 1,119 rows.
- all: A few times \(s \ln(1/\varepsilon)/\varepsilon^2\) rows keep every length in one fixed \(s\)-dimensional space.
:::


So about eleven hundred rows pin down one plane of messages, at \(\varepsilon = 0.5\) and \(\delta = 0.01\).

::: fold The proof: net first, then everything

*Proof.* It is enough to treat unit vectors, \(x = B_I\alpha\) with \(\|\alpha\| = 1\); note \(\|B_I \alpha\| = \|\alpha\|\) because the columns of \(B_I\) are orthonormal.

*The net.* Take a net \(N\) of the unit sphere of \(\mathbb R^s\) at distance \(\varepsilon/4\). By the previous lemma, \(|N| \le (1 + 8/\varepsilon)^s \le (9/\varepsilon)^s \le (12/\varepsilon)^s\), using \(\varepsilon \le 1\). Because \(B_I\) keeps lengths, every unit \(x \in S\) is within \(\varepsilon/4\) of some point \(B_I v\), \(v \in N\).

*The net survives.* Apply the Johnson-Lindenstrauss lemma to the finite set \(\{B_I v : v \in N\}\) with confidence \(\delta\). The hypothesis on \(n\) makes its accuracy \(\sqrt{6\ln(2|N|/\delta)/n}\) at most \(\varepsilon/2 \le 1/2\). So, with probability at least \(1 - \delta\), every net point has \(\big|\|WB_Iv\|^2 - 1\big| \le \varepsilon/2\). For a number \(t \in [0, 1]\), \(\sqrt{1 + t} \le 1 + t\) and \(\sqrt{1 - t} \ge 1 - t\), so also \(1 - \varepsilon/2 \le \|WB_Iv\| \le 1 + \varepsilon/2\).

*The bootstrap.* How much longer can \(W\) make a vector of \(S\)? Write \(1 + a\) for the largest factor: \(a\) is the least number with \(\|Wx\| \le (1 + a)\|x\|\) everywhere on \(S\). It is finite because \(W\) restricted to \(S\) is a linear map on a finite-dimensional space. Take a unit \(x \in S\) and a net point with \(\|x - B_Iv\| \le \varepsilon/4\). The difference \(x - B_I v\) is also in \(S\), so

\[ \begin{aligned} \|Wx\| &\le \|WB_Iv\| + \|W(x - B_Iv)\| \\ &\le 1 + \frac\varepsilon2 + (1 + a)\frac\varepsilon4 . \end{aligned} \]
Tip: Go to the nearest net point, and pay for the leftover step with the worst growth on the subspace.

This holds for every unit \(x \in S\), and \(a\) was the smallest number that works, so \(a \le \frac\varepsilon2 + (1 + a)\frac\varepsilon4\). Solve for \(a\): \(a\,(1 - \varepsilon/4) \le 3\varepsilon/4\), so \(a \le \frac{3\varepsilon/4}{1 - \varepsilon/4} \le \varepsilon\), where the last step is \(3/4 \le 1 - \varepsilon/4\), true for \(\varepsilon \le 1\). In one sentence: **the growth \(a\) on the whole subspace is at most the growth on the net plus \(\varepsilon/4\) times \((1 + a)\), which pins \(a\) at \(\varepsilon\) or less.** Now that no length grows by more than \(\varepsilon\), the lower side is quick:

\[ \begin{aligned} \|Wx\| &\ge \|WB_Iv\| - \|W(x - B_Iv)\| \\ &\ge 1 - \frac\varepsilon2 - (1 + \varepsilon)\frac\varepsilon4 \ge 1 - \varepsilon, \end{aligned} \]
Tip: The net point’s length, minus what the leftover step can take away, is still at least 1 − ε.

the last step because \(\frac\varepsilon2 + \frac\varepsilon4 + \frac{\varepsilon^2}4 \le \varepsilon\) is \(\varepsilon^2 \le \varepsilon\). \(\blacksquare\)

The bootstrap’s last inequality, checked on a fine grid of \(\varepsilon\) in \((0, 1]\):

```python
grid = [k / 1000 for k in range(1, 1001)]
ok = all((3 * e / 4) / (1 - e / 4) <= e for e in grid)
print(ok)
```

It prints

```
True
```

:::

**Theorem (random matrices are RIP).** Let \(B\) be a fixed orthonormal \(d \times d\) matrix, let \(\varepsilon, \delta \in (0, 1)\), and let \(s \in [d] = \{1, \dots, d\}\). Then, with probability at least \(1 - \delta\) over a random projection \(W \in \mathbb R^{n,d}\), the matrix \(WB\) is \((\varepsilon, s)\)-RIP. All this holds provided that

::: formula
\[ n \ge \part{front}{216}\, \frac{\part{conf}{\ln(2/\delta)} + \part{sets}{s\ln(36\, d/\varepsilon)}}{\part{acc}{\varepsilon^2}} . \]

```python
import math
d, s, eps, delta = 50000, 120, 0.4, 0.01
<<conf|conf = math.log(2 / delta)>>
<<sets|sets = s * math.log(36 * d / eps)>>
<<acc|acc = eps ** 2>>
n = <<front|216>> * (conf + sets) / acc
print(f"{n:.2e}", round(n / d))
```

```text
2.49e+06 50
```

- conf: The price of confidence.
  Here: \(\ln 200 \approx 5.3\), tiny next to the rest.
- sets: The price of not knowing which \(s\) words are in use. The vocabulary \(d\) sits inside the logarithm.
  Here: \(120 \cdot \ln(4{,}500{,}000) \approx 1{,}838\).
- acc: Accuracy, squared, downstairs.
  Here: 0.16.
- front: The constant: the subspace lemma’s 24, times 9 because it runs at accuracy \(\varepsilon/3\).
  Here: two and a half million rows.
- all: Rows of order \(s \ln d\), not \(d\).
:::


In words: **a random projection with a constant times \(s \ln(d/\varepsilon)/\varepsilon^2\) rows is RIP for sparsity \(s\), in the standard basis and in any other fixed orthonormal basis.** To recover messages of 60 words with the linear program you need \({(\varepsilon, 2s)}\)-RIP with \(\varepsilon < 0.414\), so the theorem’s \(s\) is 120. The reader inside the theorem runs exactly this case.

Two and a half million rows, fifty times more than the 50,000 counts you started with. Ouch. The shape, \(s \ln d\), is the real phenomenon. The 216 is the price of a proof built from a crude net and a union bound over about \(10^{365}\) sets of 120 words, and it’s far too large to certify anything at this size. Sharper analyses with much smaller constants exist, beyond this lesson. That’s why the fix ran on a desk small enough to check exactly.

::: fold The proof: one lemma per set of words, then add up

*Proof.* Apply the subspace lemma to every set \(I\) of exactly \(s\) positions, with accuracy \(\varepsilon/3\) and confidence \(\delta/\binom ds\). There are \(\binom ds \le d^s\) such sets, so the lemma needs \(n \ge 24 \cdot 9\, \big(\ln(2\binom ds/\delta) + s\ln(36/\varepsilon)\big)/\varepsilon^2\), and since \(\ln \binom ds \le s\ln d\), the hypothesis is enough. By the union bound, with probability at least \(1 - \delta\) all the subspaces succeed at once. Every s-sparse \(\alpha \ne 0\) has its nonzero entries inside some \(I\) of size \(s\), so \(WB\alpha\) lies in that subspace and \(1 - \varepsilon/3 \le \|WB\alpha\|/\|\alpha\| \le 1 + \varepsilon/3\). Squaring, the squared ratio lies between \(1 - 2\varepsilon/3 + \varepsilon^2/9 \ge 1 - \varepsilon\) and \(1 + 2\varepsilon/3 + \varepsilon^2/9 \le 1 + \varepsilon\) (the last because \(\varepsilon^2/9 \le \varepsilon/3\)). That is the RIP. \(\blacksquare\)

:::

### PCA or compressed sensing?

You now have two ways to squeeze with a promise of recovery, and they bet on different things.

| | PCA (lesson 23a) | Compressed sensing |
|---|---|---|
| Assumes | messages lie near a low-dimensional subspace | messages are sparse in a known basis |
| Recovers perfectly | an archive lying exactly in an \(n\)-dimensional subspace | every s-sparse message, from about \(s \ln d\) numbers |
| Decoder | linear | not linear |

PCA is also the best linear squeeze with linear recovery for the archive you fit it on. Each wins where the other’s assumption fails. The one-word messages are 1-sparse, so compressed sensing recovers them all from order \(\ln d\) numbers, where PCA, with so few numbers, loses most of them on average. In the other direction, take messages that lie exactly in an \(n\)-dimensional subspace. PCA recovers them with \(n\) numbers. Pick an orthonormal basis that starts with \(n\) vectors spanning that subspace: in it each message has at most \(n\) nonzero entries, so compressed sensing applies too. But it needs on the order of \(n \ln d\) numbers, and with exactly \(n\) it can fail. In the mail room, word counts are sparse and don’t lie near a small subspace, so compressed sensing is the right one for getting messages back, and a random projection for keeping distances. If all you want is the best summary of a fixed archive, to plot it or find its main themes, use PCA.

::: questions
**Couldn’t a cleverer recovery matrix fix the smear?** No matrix can. Right on every one-word message means right on every message, and the null space forbids that.

**So is exact recovery of a squeezed message impossible, or not?** Impossible for every message. Possible for every sparse one, when the squeeze wipes out no list of \(2s\) words, which RIP for \(2s\) with \(\varepsilon\) below 1 guarantees.

**The linear program got all my test messages back. Isn’t the matrix fine?** Fine on those. In the build-it below, the program recovers one two-word message from three numbers, yet other two-word messages are indistinguishable at that size, so no decoder can get them all.

**Do the constants in the theorem say how many numbers I need?** They say a number that suffices except with probability \(\delta\) over the draw, from a crude proof. Keep the \(s \ln d\), not the 216.
:::

### Code and cost

::: fold The pseudocode, and what it costs

```
Encode(W, x):
  W is n × d, drawn once
  output: y ← W x

DecodeFewestWords(W, y, s):
  exact when W is (ε, 2s)-RIP with ε < 1
  for k = 0, 1, …, s:
    for every set I of k positions:
      if some v supported on I has W v = y: output v

DecodeL1(W, y):
  exact when W is (ε, 2s)-RIP with ε < 1/(1+√2)
  solve the linear program
    minimize Σ_i t_i  over v, t ∈ ℝ^d
    subject to W v = y,  −t_i ≤ v_i ≤ t_i  for every i
  output: v
```

**Cost.** Encoding costs \(O(nd)\), or \(O(ns)\) for an s-sparse message. `DecodeFewestWords` tries up to \(\sum_{k \le s}\binom dk\) supports, each a small least-squares solve of cost \(O(nk^2)\): exponential in \(s\). `DecodeL1` is a linear program with \(2d\) variables and \(n + 2d\) constraints, solvable in time polynomial in \(n\) and \(d\). So squeezing is as cheap as a random projection and all the price is in the decoder, a trade that pays when you squeeze far more often than you decode.

:::

::: fold Build it yourself: six words, three numbers

The icosahedron matrix, six words, three stored numbers. For `decode_l1`, use a fact from the theory of linear programs: when the minimum exists, it is reached at a solution with at most \(n\) nonzero entries whose columns are linearly independent. So for this tiny problem you may enumerate every set of \(n = 3\) columns, solve the \(3 \times 3\) system, and keep the solution with the smallest \(\ell_1\) norm.

```python
from itertools import combinations

phi = (1 + 5 ** 0.5) / 2
raw = [(0, 1, phi), (0, -1, phi), (1, phi, 0),
       (-1, phi, 0), (phi, 0, 1), (phi, 0, -1)]
cols = [[t / (1 + phi ** 2) ** 0.5 for t in c] for c in raw]

def measure(cols, x):
    return [sum(cols[j][r] * x[j] for j in range(len(cols)))
            for r in range(len(cols[0]))]

def l0_norm(x): ...
def rip_constant_pairs(cols): ...
def solve(M, y): ...
def decode_l0(cols, y, s): ...
def decode_l1(cols, y): ...

def close(a, b):
    return max(abs(p - q) for p, q in zip(a, b)) < 1e-9

if __name__ == "__main__":
    assert l0_norm([0, 2.5, 0, -1, 0, 0]) == 2
    assert round(rip_constant_pairs(cols), 3) == 0.447
    for j in range(6):
        for c in (2.5, -1, 7):
            x = [0.0] * 6
            x[j] = c
            y = measure(cols, x)
            assert close(decode_l0(cols, y, 1), x)
            assert close(decode_l1(cols, y), x)
    print("all asserts pass")
```

1. Implement `l0_norm` and `rip_constant_pairs`, the RIP constant for \(2s = 2\), from the eigenvalues of each \(2 \times 2\) table of column dot products.
2. Implement `solve(M, y)`, Gaussian elimination with partial pivoting that returns `None` for a singular system.
3. Implement `decode_l0` (try supports of size 1 up to \(s\), solve least squares on each, accept an exact match) and `decode_l1` (the enumeration above). The asserts check all 18 one-word messages.
4. Now take a two-word message, \(x = (1, 0, 0, 2, 0, 0)\). Is the matrix \((\varepsilon, 4)\)-RIP for any \(\varepsilon < 1\)? (Think about four vectors in \(\mathbb R^3\).) Find two different two-word messages with the same three stored numbers, and then see what `decode_l1` returns for \(x\). What does that tell you about recovery that works on one message but has no guarantee?

:::

### Check yourself

::: pencil
**1.** The four-row design’s constant for \(2s = 2\) is the one you read in the lab, below 1. For which sparsity \(s\) does the fewest-words theorem promise exact recovery from it? What would \(s = 2\) need, and does the design have it? In the order free, prize, winner, urgent, claim, wire, find two different two-word messages, each word used once, that give the same four stored numbers. What does that do to any decoder?

:::: answer Check your answer
It promises \(s = 1\). For \(s = 2\) it needs \((\varepsilon, 4)\)-RIP with \(\varepsilon < 1\). The first four columns all start with 0, so they live in three dimensions and are dependent: with \(w_1, \dots, w_4\) for those columns, \(w_1 - w_2 - w_3 + w_4 = 0\). So \(v = (1, -1, -1, 1, 0, 0)\) is squeezed to nothing and the constant for four words is exactly 1. “free” and “urgent” once each, and “prize” and “winner” once each, both store \((0, 2/\sqrt 3, 0, 0)\). A decoder sees only the stored numbers, so it gives one answer for both and is wrong on at least one.
::::
:::

::: pencil
**2.** A message uses “free” once and “urgent” five times. Take \(s = 1\): what are \(x_s\) and \(\|x - x_s\|_1\)? What does the \(\ell_1\) theorem promise about \(\|x^\star - x\|_2\) for a matrix with constant 0.408, and for one with 0.2? Is the first promise any use?

:::: answer Check your answer
\(x_s\) keeps the 5 of “urgent”, and \(\|x - x_s\|_1 = 1\). With \(\varepsilon = 0.408\), \(\rho \approx 0.975\) and the factor \(2(1+\rho)/(1-\rho)\) is about 156 (about 162 with the unrounded \(1/\sqrt 6\): near the threshold it’s touchy). The message has length \(\sqrt{26} \approx 5.1\), so the promise is true and useless. With \(\varepsilon = 0.2\), \(\rho \approx 0.354\) and the factor is about 4.19: still weak, but it says something.
::::
:::

::: pencil
**3.** A teammate runs the icosahedron matrix with the linear program on 2,000 random one-word messages and sees no errors. Another says this lesson’s result doesn’t cover that matrix. What’s true in each claim, and what would you change to ship with a certificate?

:::: answer Check your answer
Both are true. The tests show the program worked on what was tried. The \(\ell_1\) theorem needs \((\varepsilon, 2)\)-RIP with \(\varepsilon < 0.414\), and the icosahedron has 0.447, so the theorem says nothing either way, however many messages you test. It doesn’t say the matrix fails. For two-word messages some pairs share their stored numbers, so no decoder is exact there. To ship with a certificate, use a matrix with a constant below 0.414, such as the four-row design.
::::
:::

### One problem

**Problem 1 (how many numbers does sparse recovery need?).** Let \(W \in \mathbb R^{n,d}\) with \(n < 2s \le d\). Show that there are two different s-sparse vectors with the same stored numbers \(Wx\), so that no decoder can recover every s-sparse message from \(W\). Check it against the icosahedron matrix, where \(n = 3\) and \(s = 2\).

::: fold Hints for problem 1
First: look at any \(2s\) columns of \(W\). How many dimensions do they live in?

Second: they are dependent, so some nonzero \(v\) on those positions has \(Wv = 0\).

Third: cut \(v\) into two halves of \(s\) positions each, \(v = v_I + v_J\). What do \(v_I\) and \(-v_J\) store?
:::

::: fold Solution for problem 1
Take any \(2s\) positions. Their columns are \(2s > n\) vectors in \(\mathbb R^n\), hence dependent: some \(v \ne 0\) supported there has \(Wv = 0\). Split the positions into sets \(I\) and \(J\) of size \(s\) and put \(a = v_I\), \(b = -v_J\). Both are s-sparse, and \(Wa - Wb = Wv = 0\). They differ: their supports are disjoint, so \(a = b\) would make both zero and \(v = 0\). A decoder returns one vector for the stored \(Wa = Wb\), wrong on \(a\) or on \(b\). For the icosahedron, “free” once plus “claim” once, and “prize” \(\varphi\) times plus “winner” \(\varphi\) times, store the same three numbers.
:::
