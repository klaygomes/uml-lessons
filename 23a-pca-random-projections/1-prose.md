# PCA and Random Projections

## Squeeze the mail

The data team wanted to help. They swapped your two scores for something richer: for every message, how often each of 50,000 words appears in it. A 3 under “free”, a 1 under “prize”, and zeros almost everywhere else. Each of those numbers is a **word count**.

By Wednesday everything was slow. A message used to be two numbers and now it’s 50,000. [Lesson 19’s](../../19-nearest-neighbor/3-page/3-page.html) nearest-neighbour filter compares a new message with all 200,000 stored ones, which is now ten billion multiplications per arrival. Stored as plain lists at 4 bytes a number, the archive takes 40 gigabytes, and lesson 22’s piles come out muddy. Lesson 19 even warned that more numbers can make a filter worse.

A colleague has the obvious idea. “Squeeze every message into a few hundred numbers. Nobody needs fifty thousand.” (Yes, you could store only the nonzero counts. The squeeze is for when lists must be short and all the same length.)

Lovely. Which few hundred? And when you’re done, will two messages that were far apart still be far apart? Nearest neighbour and k-means run on distances, so if the squeeze bends those, you’ve built a fast filter that’s wrong.

This lesson has two answers, and they could hardly be more different. One studies your mail and keeps the best directions. The other never looks at a single message, rolls dice, and still keeps every distance, with high probability. Before you believe that, let’s squeeze a few messages by hand.

## Three words, two numbers

Shrink the vocabulary to “free”, “prize” and “meeting”. A message is now three counts, and you may store only two numbers. Try the obvious rule: the first number is free plus prize, the second is meeting.

::: pencil
Squeeze these three messages: A with counts (3, 2, 0), B with (2, 3, 0), and C with (0, 1, 3). Then look at how far apart they are, before and after. The distance between two lists is the square root of the sum of the squared differences.

:::: answer Check your answer
A becomes (5, 0), B becomes (5, 0), and C becomes (1, 3).

A and B were \(\sqrt{1 + 1} \approx 1.41\) apart. Now they’re 0 apart: identical. A and C were \(\sqrt{9 + 1 + 9} \approx 4.36\) apart, and now they’re \(\sqrt{16 + 9} = 5\) apart. One distance vanished and another grew.
::::
:::

What you just did by hand is a matrix. A **compression matrix** \(W\) has \(n\) rows, one per number you store, and \(d\) columns, one per word, with \(n < d\). The math writes that as \(W \in \mathbb R^{n,d}\). The stored list is \(y = Wx\): each entry is one row of \(W\) times the message, entry by entry, added up. Your rule is

\[ W = \begin{pmatrix} 1 & 1 & 0 \\ 0 & 0 & 1 \end{pmatrix}. \]
Tip: The top row adds the “free” and “prize” counts together, and the bottom row keeps the “meeting” count.

To get a message back, you use a second matrix, the **recovery matrix** \(U \in \mathbb R^{d,n}\). It turns \(y\) into the **recovered message** \(\tilde x = Uy\), with \(d\) entries again. For a stored (5, 0) a fair guess is to split the 5 in half: (2.5, 2.5, 0). The tilde says “roughly \(x\)”. The damage is the **squared error** \(\|x - \tilde x\|^2\), where \(\|v\|\) is the length of the list \(v\) and \(\|v\|^2\) is the sum of its squared entries. For A that’s \(0.5^2 + 0.5^2 = 0.5\).

B also comes back as (2.5, 2.5, 0). No cleverer \(U\), and no other procedure, can help, because A and B are stored as the same thing. They differ by \(v = (1, -1, 0)\), and \(Wv = 0\), so

\[ W(x + v) = Wx + Wv = Wx. \]
Tip: Adding the invisible difference \(v\) to a message changes nothing in what gets stored, because \(W\) turns \(v\) into zeros.

Whenever \(n < d\), there is such an invisible \(v \ne 0\): the equations \(Wv = 0\) are only \(n\) equations in \(d\) unknowns, and those always have a solution besides zero. The set of all \(v\) with \(Wv = 0\) is the **null space** of \(W\). **So no squeeze lets you recover every message.**

[[diagram:squeeze]]

Every squeeze loses something. The game is choosing what.

## Six messages, one number

Here’s a small archive with the same three words. The top three look like junk, the bottom three like meeting notes.

| message | free | prize | meeting |
|---|---|---|---|
| \(x_1\) | 3 | 2 | 0 |
| \(x_2\) | 2 | 2 | 1 |
| \(x_3\) | 4 | 3 | 0 |
| \(x_4\) | 0 | 1 | 3 |
| \(x_5\) | 1 | 0 | 4 |
| \(x_6\) | 0 | 0 | 2 |

Now you may store **one** number each. Picture the messages as six dots in space. Pick a line through the origin, and store how far along it each dot’s shadow falls. To recover, go back to the shadow. The total squared error is the sum, over the six dots, of the squared distance from each dot to its shadow.

[[diagram:shadow]]

A shadow splits a message into a part you keep and a part you lose, at right angles. So Pythagoras applies: squared length = kept + lost. The squared length doesn’t care which line you pick, so **losing the least is the same as keeping the most**.

- Pick the “free” axis: you keep the free count and lose the rest. Total squared error: 48.
- Pick the “meeting” axis: also 48, by coincidence.
- Pick the “junk direction”, halfway between free and prize: 32.

Can a tilted line beat 32? Turn it and see. Then allow yourself two numbers, which means a plane instead of a line.

[[lab]]

Now look at the line you found. The six dots make a stretched cloud, running from the junk messages to the meeting notes.

::: guess
Does your best line run along the direction in which that cloud is longest?

- Yes, the longest direction must keep the most: A natural guess, and that is the trap. Lines here must start at the origin. Set the sliders to 36.5° and −38.5°, close to the cloud’s long direction, and read the loss.
+ No, it heads from the origin out toward the middle of the cloud: Yes. Shadows are measured from the origin.

---

A line through the origin that points the way the cloud is stretched loses about 45, far worse than the junk direction’s 32. Your best line loses 28.13. The length of the cloud is only part of it. The line adds up how far each dot reaches along it, measured from the origin, and here most of that comes from getting out to where the dots are.
:::

A plane can do much better than a line. The best one loses 1.19, less than your hand-made rule of free plus prize and meeting, which loses 2.

## PCA: the directions that keep the most

You found a best line and a best plane by turning sliders. With 50,000 words there aren’t enough sliders in the world. The method that finds them is **principal component analysis**, or **PCA**, and every word it needs names something you’ve just seen.

First, the job written down. You have \(m\) messages. Choose one \(W\) and one \(U\), the same for every message, so that the total squared error is as small as it can be:

::: formula
\[ \part{best}{\operatorname*{argmin}_{W \in \mathbb R^{n,d},\, U \in \mathbb R^{d,n}}} \; \part{sum}{\sum_{i=1}^{m}} \part{err}{\| \part{msg}{x_i} - \part{trip}{U W x_i} \|^2} \]

```python
X = [(3, 2, 0), (2, 2, 1), (4, 3, 0),
     (0, 1, 3), (1, 0, 4), (0, 0, 2)]
def mul(M, v):
    return [sum(a * b for a, b in zip(row, v)) for row in M]
r = 0.5 ** 0.5
W, U = [[r, r, 0]], [[r], [r], [0]]

total = 0
for <<msg|x in X>>:
    back = <<trip|mul(U, mul(W, x))>>
    <<sum|total +=>> <<err|sum((a - b) ** 2 for a, b in zip(x, back))>>
print(round(total, 2))
```

```text
32.0
```

- msg: \(x_i\) is message number \(i\) of the \(m\).
  Here: the six rows of the table.
- trip: Squeeze it with \(W\), then recover with \(U\). This is the round trip.
  Here: along the junk direction, \(x_1 = (3, 2, 0)\) comes back as (2.5, 2.5, 0).
- err: The squared error of that one round trip.
  Here: 0.5 for \(x_1\).
- sum: Add it up over all messages.
  Here: 32.
- best (no code): “argmin” means the **pair** \((W, U)\) that makes the total smallest, not the smallest total itself. The program only scores one pair. Finding the best one is the work below.
  Here: with \(n = 1\), the line you found in the lab.
- all: Find the squeeze and unsqueeze that together lose the least on the archive.
:::

That’s an awful lot of matrices to search. Three moves shrink it to almost nothing, and you can retell each one in a sentence.

### 1. Recover with the shadow

Whatever \(U\) and \(W\) you pick, the recovered messages all lie on one line, plane, or bigger flat thing through the origin, with at most \(n\) dimensions. Which point of it should message \(x\) land on? The closest one. That is the shadow.

To write a shadow, take **orthonormal** columns \(u_1, \dots, u_n\) that span the flat thing: each of length 1, every two perpendicular. Put them side by side as \(U\). Then the stored numbers are \(U^\top x\), where the **transpose** \(U^\top\) is the same table with columns turned into rows, and the recovered message is \(UU^\top x\). **So there is always a best pair with orthonormal columns in \(U\), and \(W = U^\top\).** Half the search is gone.

::: fold The lemma and its proof
**Lemma (the best pair is a projection).** There is a pair that solves the PCA problem in which the columns of \(U\) are orthonormal, \(U^\top U = I\), and \(W = U^\top\). Here \(I\) is the identity matrix, ones on the diagonal and zeros elsewhere, and \(U^\top U\) collects all the dot products \(u_j \cdot u_k\).

*Proof.* Take any pair \((U, W)\). We’ll build a pair of the promised kind that does at least as well.

::: steps
**The round trips form a flat set.** Let \(R = \{UWx : x \in \mathbb R^d\}\), “all the vectors the round trip can produce”. It is a linear subspace (closed under adding and scaling) of dimension at most \(n\).
Why: every \(UWx\) is \(U\) times a list of \(n\) numbers.

**Give it an orthonormal basis.** Take \(V \in \mathbb R^{d,n}\) with \(V^\top V = I\) whose columns span \(R\). If \(R\) has fewer than \(n\) dimensions, add extra orthonormal columns.
Why: every subspace has an orthonormal basis, and a bigger subspace can only bring points closer.

**Write the distance.** For one message \(x\), take any point \(Vy\). Then \(\|x - Vy\|^2 = \|x\|^2 + y^\top V^\top V y - 2\,y^\top V^\top x = \|x\|^2 + \|y\|^2 - 2\,y \cdot (V^\top x)\).
Why: \(\|a - b\|^2 = \|a\|^2 + \|b\|^2 - 2\,a \cdot b\), and \(V^\top V = I\).

**The closest point is the shadow.** The right side is a bowl in \(y\). Its slope \(2y - 2V^\top x\) is zero exactly at \(y = V^\top x\), so the closest point is \(VV^\top x\).
Why: the term \(\|y\|^2\) makes the bowl curve upward, so the flat spot is the bottom.

**Compare.** The old round trip \(UWx\) is a point of \(R\), so \(\|x - UWx\|^2 \ge \|x - VV^\top x\|^2\). Add over all messages: \((V, V^\top)\) loses no more than \((U, W)\).
Why: the closest point is at least as close as any other.
:::

Start from an optimal pair, and the pair built from it is optimal too. That an optimal pair exists is settled by the theorem further down, which builds one. \(\blacksquare\)

So the problem is now a search over \(U\) alone, \(\operatorname{argmin}_{U \in \mathbb R^{d,n},\, U^\top U = I} \sum_{i=1}^m \|x_i - UU^\top x_i\|^2\), and by the next move it is the same as \(\operatorname{argmax}_{U^\top U = I} \operatorname{trace}\big(U^\top A U\big)\).

A number for it, on the archive. Squeeze with the clumsy rule \(0.3\,\text{free} + 0.2\,\text{prize} + 0.1\,\text{meeting}\) and recover by multiplying with (2, 1, 0). Then keep the same line but use the shadow:

```python
X = [(3, 2, 0), (2, 2, 1), (4, 3, 0),
     (0, 1, 3), (1, 0, 4), (0, 0, 2)]
dot = lambda a, b: sum(p * q for p, q in zip(a, b))

def error(u, w):
    return sum(sum((xi - ui * dot(w, x)) ** 2
                   for xi, ui in zip(x, u)) for x in X)

u, w = (2, 1, 0), (0.3, 0.2, 0.1)
v = [a / dot(u, u) ** 0.5 for a in u]
print(round(error(u, w), 2), round(error(v, v), 2))
```

It prints `35.2 32.8`.
:::

### 2. Losing least is keeping most

You saw it with one shadow. With \(n\) columns it reads the same way.

::: formula
\[ \part{lost}{\|x - UU^\top x\|^2} = \part{whole}{\|x\|^2} - \part{kept}{\|U^\top x\|^2} \]

```python
x = (3, 2, 0)
u = (0.5 ** 0.5, 0.5 ** 0.5, 0)
dot = lambda a, b: sum(p * q for p, q in zip(a, b))
y = dot(u, x)
back = [y * ui for ui in u]

<<whole|whole = dot(x, x)>>
<<kept|kept = y ** 2>>
<<lost|lost = sum((a - b) ** 2 for a, b in zip(x, back))>>
print(<<whole|whole>>, round(<<kept|kept>>, 2), round(<<lost|lost>>, 2))
```

```text
13 12.5 0.5
```

- whole: The squared length of the message. No squeeze can change it.
  Here: for \(x_1 = (3, 2, 0)\), \(9 + 4 = 13\).
- kept: The squared length of the \(n\) stored numbers \(U^\top x\). With one column, \(U^\top x\) is a single number.
  Here: on the junk direction, \((5/\sqrt 2)^2 = 12.5\).
- lost: The squared error of the round trip.
  Here: 0.5.
- all: What you lose is what you had minus what you kept.
:::

The first term doesn’t care which \(U\) you picked. So pick the \(U\) that keeps the most.

::: fold The one line of algebra behind it
Expand \(\|a - b\|^2\) with \(a = x\) and \(b = UU^\top x\): \(\|x - UU^\top x\|^2 = \|x\|^2 - 2\,x^\top UU^\top x + x^\top U (U^\top U) U^\top x\). Since \(U^\top U = I\), the last term is \(x^\top UU^\top x\), and \(-2 + 1 = -1\) of it remains. Finally \(x^\top UU^\top x = \|U^\top x\|^2\).
:::

### 3. The archive has its own axes

Here is what you found with the sliders, all in one picture.

[[diagram:pca]]

Three directions at right angles: your best line, a second one inside your best plane, and the one the plane throws away. How much does each keep, adding the squared shadows of all six messages? 49.87, 26.94 and 1.19. Together 78, the whole squared length of the archive.

Now the names. What a direction \(u\) of length 1 keeps, \(\sum_i (u \cdot x_i)^2\), can be read off one table, the **scatter matrix** \(A = \sum_i x_i x_i^\top\). Here \(x x^\top\) is the **outer product**, a \(d \times d\) table with \(x_j x_k\) in row \(j\), column \(k\). The kept part is \(u^\top A u\). With \(n\) columns you add \(n\) of these, and that sum is called the **trace** of \(U^\top A U\): the trace of a square table is the sum of its diagonal.

::: fold One table holds everything, with the program
For one message, \(\|U^\top x\|^2\) is the sum of the squares of the \(n\) stored numbers. Those squares are the diagonal of \((U^\top x)(U^\top x)^\top = U^\top x x^\top U\), so \(\|U^\top x\|^2 = \operatorname{trace}(U^\top x x^\top U)\). It looks like a detour, and it pays off at once: the trace of a sum is the sum of the traces, so adding over messages gives \(\operatorname{trace}\big(U^\top (\sum_i x_i x_i^\top) U\big)\).

::: formula
\[ \part{err}{\sum_{i=1}^m \|x_i - UU^\top x_i\|^2} = \part{whole}{\sum_{i=1}^m \|x_i\|^2} - \part{kept}{\operatorname{trace}\big(U^\top \part{scatter}{A}\, U\big)} \]

```python
X = [(3, 2, 0), (2, 2, 1), (4, 3, 0),
     (0, 1, 3), (1, 0, 4), (0, 0, 2)]
dot = lambda a, b: sum(p * q for p, q in zip(a, b))
u = (0.5 ** 0.5, 0.5 ** 0.5, 0)

<<scatter|A = [[sum(x[j] * x[k] for x in X) for k in range(3)]
     for j in range(3)]>>
<<whole|whole = sum(dot(x, x) for x in X)>>
<<kept|kept = dot(u, [dot(row, u) for row in A])>>
<<err|err = whole - kept>>
print(A)
print(<<whole|whole>>, round(<<kept|kept>>, 2), round(<<err|err>>, 2))
```

```text
[[30, 22, 6], [22, 18, 5], [6, 5, 30]]
78 46.0 32.0
```

- scatter: \(A\), built once from the whole archive.
  Here: the 30 in the corner is \(3^2 + 2^2 + 4^2 + 0 + 1^2 + 0\), the squared “free” counts.
- whole: All the squared lengths together.
  Here: 78.
- kept: \(U^\top A U\) is an \(n \times n\) table, and its trace adds what each of the \(n\) columns keeps. With one column it is one number, \(u^\top A u\).
  Here: 46.
- err: The total squared error.
  Here: \(78 - 46 = 32\), the junk direction’s number again.
- all: The error is what the archive had minus what your directions keep, and \(A\) is all you need to know about the archive.
:::

:::

And your three special directions are the ones that \(A\) only stretches: \(Au = \lambda u\). Such a \(u\) is an **eigenvector**, and the factor \(\lambda\), its **eigenvalue**, is exactly what that axis keeps. This isn’t luck of our six messages. \(A\) is symmetric, so linear algebra promises \(d\) eigenvectors of length 1, all at right angles: a full set of axes for any archive. Call them \(v_1, \dots, v_d\) and their eigenvalues \(D_{1,1} \ge D_{2,2} \ge \dots \ge D_{d,d}\). None is negative.

### Why nothing beats the top axes

Take the junk direction \(u = (0.707, 0.707, 0)\). It has length 1. Its shadows on the three axes are 0.923, 0.361 and \(-0.135\) long, and by Pythagoras their squares add to 1. Those squares, 0.852, 0.130 and 0.018, are how the direction splits itself over the axes. Think of them as one coin, cut into pieces. There are no mixed terms between axes that \(A\) only stretches, so the direction keeps \(49.87 \times 0.852 + 26.94 \times 0.130 + 1.19 \times 0.018 = 46\).

With \(n\) directions at right angles you have \(n\) coins, and \(\beta_j\) (beta) is how much lands on axis \(j\). Two facts, and both are plain:

- **All the coins together make \(n\).** Each of your directions has length 1, so its pieces add to 1.
- **No axis gets more than one.** \(\beta_j\) is the squared length of axis \(j\)’s shadow on the plane (or line, or bigger flat thing) you chose. A shadow is never longer than what casts it, and the axis has length 1.

::: formula
\[ \part{kept}{\operatorname{trace}(U^\top A U)} = \part{sum}{\sum_{j=1}^{d}} \part{spread}{D_{j,j}}\, \part{beta}{\beta_j}, \qquad \part{share}{\beta_j = \sum_{i=1}^n (u_i \cdot v_j)^2} \]

```python
V = [(0.738, 0.567, 0.366), (0.298, 0.212, -0.931),
     (0.605, -0.796, 0.012)]
D = [49.87, 26.94, 1.19]
U = [(0.5 ** 0.5, 0.5 ** 0.5, 0)]
dot = lambda a, b: sum(p * q for p, q in zip(a, b))

beta = <<share|[sum(dot(u, v) ** 2 for u in U) for v in V]>>
kept = <<sum|sum(>><<spread|d>> * <<beta|b>> <<sum|for d, b in zip(D, beta))>>
print([round(b, 3) for b in beta], round(sum(beta), 2))
print(<<kept|round(kept, 1)>>)
```

```text
[0.852, 0.13, 0.018] 1.0
46.0
```

- share: Lay each of your columns \(u_i\) on axis \(v_j\), square the shadow’s length, and add.
  Here: one column, the junk direction.
- beta: How much of axis \(j\) your directions take, between 0 and 1. This is the only thing your choice changes.
  Here: 0.852, 0.130, 0.018.
- spread: \(D_{j,j}\), what axis \(j\) keeps if you take all of it. The archive fixes it.
  Here: 49.87, 26.94, 1.19.
- sum: Each axis pays its spread times your share of it.
- kept: What your directions keep.
  Here: 46, the same as through the table \(A\).
- all: Drop \(n\) coins on the axes, at most one per axis, and axis \(j\) pays \(D_{j,j}\) per coin.
:::

Where do you put your coins? One whole coin on each of the \(n\) best-paying axes. And you can do exactly that: take your directions to be those axes. Nothing can keep more.

**Theorem (PCA).** Take any messages \(x_1, \dots, x_m\) in \(\mathbb R^d\). Find the \(n\) largest eigenvalues of their scatter matrix \(\sum_i x_i x_i^\top\), choose an eigenvector of length 1 for each, all at right angles, and stand them side by side as \(U\). No pair \((W, U)\) loses less on these messages than the pair \((U^\top, U)\).

Those columns are the **principal components** of the archive. **Store each message’s position along the axes that keep the most.** What’s lost is what the dropped axes would have kept, \(D_{n+1,n+1} + \dots + D_{d,d}\). With one number that’s \(26.94 + 1.19 = 28.13\). With two it’s 1.19. Your sliders were right.

In practice people often subtract the average message first. That is **centering**: the axes then go through the middle of the cloud, and the first one really is the direction in which the cloud is longest.

::: fold The capture argument in full: where the β come from, and why they obey the rules
*Proof.* By moves 1 and 2 it is enough to show that \(\operatorname{trace}(U^\top AU) \le \sum_{j=1}^n D_{j,j}\) for every \(U \in \mathbb R^{d,n}\) with orthonormal columns, and that the top eigenvectors reach it.

The fact from linear algebra is the **spectral decomposition**: a symmetric matrix can be written \(A = VDV^\top\), where the columns of the \(d \times d\) matrix \(V\) are orthonormal eigenvectors (\(V^\top V = VV^\top = I\)) and \(D\) is diagonal with the eigenvalues. And \(A\) is **positive semidefinite**, \(v^\top A v = \sum_i (v \cdot x_i)^2 \ge 0\) for every \(v\), so no eigenvalue is negative.

::: steps
**Change coordinates.** Let \(B = V^\top U\), so column \(i\) of \(B\) lists \(u_i\) in the new axes. Then \(VB = U\) and \(U^\top AU = B^\top V^\top (VDV^\top) VB = B^\top D B\).
Why: \(VV^\top = I\) and \(V^\top V = I\).

**Read off the trace.** Entry \((i, i)\) of \(B^\top DB\) is \(\sum_j D_{j,j} B_{j,i}^2\). Adding over \(i\) gives \(\sum_j D_{j,j} \beta_j\) with \(\beta_j = \sum_{i=1}^n B_{j,i}^2\).
Why: that is how the product with a diagonal matrix reads.

**The captures add up to \(n\).** \(\sum_j \beta_j = \sum_{i=1}^n \sum_j B_{j,i}^2 = n\).
Why: the columns of \(B\) are orthonormal, \(B^\top B = U^\top VV^\top U = U^\top U = I\), so each has length 1.

**No capture exceeds 1.** Extend the \(n\) columns of \(B\) to a full orthonormal basis, a square \(\tilde B\) with \(\tilde B^\top \tilde B = I\). Then also \(\tilde B \tilde B^\top = I\), so every row of \(\tilde B\) has squared length 1. Row \(j\) of \(B\) is part of that row.
Why: a square matrix’s inverse works on both sides, and dropping entries can only shorten a row.

**Spend the coins best.** Suppose some \(j \le n\) has \(\beta_j < 1\). If the total is below \(n\), raise \(\beta_j\). Otherwise some \(k > n\) has \(\beta_k > 0\): move \(t = \min(1 - \beta_j, \beta_k)\) from \(k\) to \(j\), which changes the value by \(t(D_{j,j} - D_{k,k}) \ge 0\). Each move fills an early axis or empties a late one, so we end at \(n\) ones followed by zeros, never having lost value.
Why: \(D_{j,j} \ge D_{k,k} \ge 0\) when \(j < k\). (The maximum is taken over totals of at most \(n\), which can only make it larger or equal.)

**The bound is reached.** With \(U = (u_1, \dots, u_n)\), the matrix \(B\) is the first \(n\) columns of \(I\), so \(\beta = (1, \dots, 1, 0, \dots, 0)\) and the trace is \(\sum_{j=1}^n D_{j,j}\).
Why: each eigenvector is one of the new axes.
:::

So no \(U\) keeps more than the top \(n\) eigenvalues, and the top eigenvectors keep exactly that. \(\blacksquare\)

The spending step, tried against 100,000 random captures with \(n = 2\):

```python
import random
D = [49.87, 26.94, 1.19]
rng = random.Random(0)
best = 0.0
for _ in range(100000):
    beta = [rng.random() for _ in D]
    if sum(beta) <= 2:
        best = max(best, sum(a * b for a, b in zip(D, beta)))
print(round(best, 2), round(sum(D[:2]), 2))
```

It prints `75.92 76.81`: close, never past.
:::

::: fold The leftover error, worked out
The diagonal of \(x_i x_i^\top\) holds the squared counts, so \(\operatorname{trace}(A) = \sum_i \|x_i\|^2\). The trace also equals the sum of all eigenvalues: diagonal entry \(i\) of \(VDV^\top\) is \(\sum_j V_{i,j}^2 D_{j,j}\), and each column of \(V\) has squared length 1. So the smallest total squared error is

\[ \sum_{i=1}^m \|x_i\|^2 - \sum_{j=1}^n D_{j,j} = \sum_{j=n+1}^{d} D_{j,j}. \]
Tip: What you lose is everything the messages had minus what the kept directions capture, and that comes to the eigenvalues you threw away, added up.
Formal: Eigenvalues sorted from largest to smallest, keeping the top \(n\).
:::

::: fold Find the eigenvalues yourself: power iteration
Multiply a starting vector by \(A\) again and again, rescaling to length 1. The stretch along the longest axis wins, so the vector turns toward \(u_1\). Then remove that axis, subtracting \(\lambda_1 u_1 u_1^\top\) (called **deflation**), and repeat. How fast it turns depends on the gap between neighboring eigenvalues.

```python
X = [(3, 2, 0), (2, 2, 1), (4, 3, 0),
     (0, 1, 3), (1, 0, 4), (0, 0, 2)]
dot = lambda a, b: sum(p * q for p, q in zip(a, b))
A = [[sum(x[i] * x[j] for x in X) for j in range(3)]
     for i in range(3)]
eigenvalues = []
for _ in range(3):
    u = [1.0, 0.5, 0.25]
    for _ in range(500):
        u = [dot(row, u) for row in A]
        u = [a / dot(u, u) ** 0.5 for a in u]
    lam = dot(u, [dot(row, u) for row in A])
    eigenvalues.append(lam)
    A = [[A[i][j] - lam * u[i] * u[j] for j in range(3)]
         for i in range(3)]
print([round(l, 2) for l in eigenvalues])
print(round(sum(eigenvalues[1:]), 2), round(eigenvalues[2], 2))
```

It prints `[49.87, 26.94, 1.19]` and `28.13 1.19`.
:::

::: fold Centering, and a line that PCA finds again
With the **mean** \(\mu = \frac1m \sum_i x_i\), run PCA on \(x_1 - \mu, \dots, x_m - \mu\). Store \(\mu\) once; a message is recovered as \(\mu + UU^\top(x - \mu)\).

Plant a line and see whether PCA digs it up. Draw points \((10 + t,\ 4 + 3t + e)\), with \(t\) uniform on \([-1, 1]\) and \(e\) a little Gaussian noise (standard deviation 0.2). The line’s own direction is \((1, 3)/\sqrt{10} \approx (0.316, 0.949)\), and it sits well away from the origin:

```python
import random
rng = random.Random(5)
pts = []
for _ in range(1000):
    t = rng.uniform(-1, 1)
    pts.append((10 + t, 4 + 3 * t + rng.gauss(0, 0.2)))

def top(points):
    a = sum(p[0] * p[0] for p in points)
    b = sum(p[0] * p[1] for p in points)
    d = sum(p[1] * p[1] for p in points)
    lam = (a + d) / 2 + (((a - d) / 2) ** 2 + b * b) ** 0.5
    u = (b, lam - a)
    size = (u[0] ** 2 + u[1] ** 2) ** 0.5
    return [round(c / size, 3) for c in u]

mu = [sum(p[k] for p in pts) / len(pts) for k in (0, 1)]
print(top(pts))
print(top([(p[0] - mu[0], p[1] - mu[1]) for p in pts]))
```

It prints `[0.925, 0.38]` and then `[0.312, 0.95]`. (A \(2 \times 2\) symmetric matrix has the closed form used for `lam`.) Without centering, the top component points out toward the cloud. With centering, it finds the line.
:::

::: fold The same argument upside down: the smallest eigenvalues (lesson 22 used this)
[Lesson 22](../../22-clustering/3-page/3-page.html) needed the opposite: orthonormal columns \(H\) that make \(\operatorname{trace}(H^\top L H)\) as **small** as possible, for a symmetric \(L\). The same change of coordinates gives \(\operatorname{trace}(H^\top L H) = \sum_j D_{j,j}\beta_j\), now with the eigenvalues of \(L\), with \(0 \le \beta_j \le 1\) and \(\sum_j \beta_j = k\). You want the coins on the cheapest axes. The total is exactly \(k\) here, so move capture from an expensive axis to a cheap one, which never raises the value. The minimum is the sum of the \(k\) smallest eigenvalues, reached by their eigenvectors.
:::

### When messages are fewer than words

For real mail, \(A\) is \(50{,}000 \times 50{,}000\). Fit on 2,000 messages and you can work with a \(2{,}000 \times 2{,}000\) table instead, the dot products of every pair of messages, called the **Gram matrix**. And notice what a principal component is made of. If \(\lambda > 0\), then \(u = Au/\lambda = \sum_i x_i\,(x_i \cdot u)/\lambda\): **every component that keeps anything is a mix of the archive’s own messages.** Remember that. It’s about to hurt.

::: fold The small table: why it works, the algorithm, its cost, and a run
Stack the messages as the rows of a table \(X\). Then \(A = X^\top X\), and the Gram matrix is \(B = XX^\top\), with entry \((i, j)\) equal to \(x_i \cdot x_j\). Suppose \(Bv = \lambda v\). Multiply both sides by \(X^\top\) and regroup:

\[ (X^\top X)(X^\top v) = \lambda\, (X^\top v). \]
Tip: Take an answer to the small problem, run it back through the table of messages, and you get an answer to the big one, with the same stretch number.
Formal: It is an eigenvector of \(A\) when \(X^\top v \ne 0\), which holds for \(\lambda > 0\).

So \(X^\top v = \sum_i v_i x_i\) is an eigenvector of \(A\) with the same eigenvalue. **Solve the small problem, then translate the answer into the big one.** The other way round works too: if \(Au = \lambda u\) with \(\lambda > 0\), then \(Xu\) is an eigenvector of \(B\) with that eigenvalue. So \(A\) and \(B\) have the same positive eigenvalues, and the top \(n\) of \(B\) give the top \(n\) of \(A\). Eigenvectors \(v\) at right angles give components at right angles, since \((X^\top v) \cdot (X^\top v') = v^\top B v' = 0\).

Rescale: \(u = X^\top v / \|X^\top v\|\). This needs \(X^\top v \ne 0\), which holds whenever \(\lambda > 0\), since \(\|X^\top v\|^2 = v^\top B v = \lambda \|v\|^2\).

```
components(X, n)      # X: one message per row, m rows, d columns
  if d < m:  table ← XᵀX          # word by word
  else:      table ← XXᵀ          # message by message
  pairs ← the n largest (λ, v) of table, each v of length 1
  if table is word by word:
      return every v
  for each pair with λ > 0:  u ← Xᵀv / √λ
  if fewer than n pairs had λ > 0:
      add any directions of length 1, at right angles to the rest
  return the u
```

Compressing a message is \(y = (u_1 \cdot x, \dots, u_n \cdot x)\), recovering is \(\tilde x = \sum_j y_j u_j\).

**Cost.** The big route is \(O(md^2)\) to build \(A\) plus \(O(d^3)\) for eigenvectors, with \(O(d^2)\) space. The small route is \(O(m^2 d)\) plus \(O(m^3)\), with \(O(m^2)\) space, then \(O(nmd)\) to form the components. For our sizes, about \(2 \times 10^{11}\) instead of more than \(10^{14}\). Storing components takes \(O(nd)\), and compressing or recovering one message takes \(O(nd)\), or \(O(ns)\) to compress a message with \(s\) nonzero counts. If you only want the top \(n\), power iteration with deflation costs \(O(k^2)\) per multiplication for a \(k \times k\) table, times the number of rounds, times \(n\).

Two tiny messages over six words, checking \(Au = \lambda u\) without ever building \(A\):

```python
X = [(1, 0, 2, 0, 0, 1),
     (0, 3, 0, 0, 1, 1)]
dot = lambda a, b: sum(p * q for p, q in zip(a, b))
B = [[dot(xi, xj) for xj in X] for xi in X]
a, b, d = B[0][0], B[0][1], B[1][1]
lam = (a + d) / 2 + (((a - d) / 2) ** 2 + b * b) ** 0.5
v = (b, lam - a)
Xt_v = [v[0] * p + v[1] * q for p, q in zip(*X)]
u = [t / dot(Xt_v, Xt_v) ** 0.5 for t in Xt_v]
Au = [sum(x[k] * dot(x, u) for x in X) for k in range(6)]
gap = max(abs(p - lam * q) for p, q in zip(Au, u))
print(B, round(lam, 3), [round(t, 3) for t in u])
print(gap < 1e-9)
```

It prints `[[6, 1], [1, 11]] 11.193 [0.057, 0.881, 0.113, 0.0, 0.294, 0.35]` and `True`.

Only dot products were needed to find the eigenvectors. So the same trick works when the messages live in a space too big to write down and a kernel gives you the dot products ([lesson 16](../../16-kernel-methods/3-page/3-page.html)). That is **kernel PCA**, and one of the problems at the end asks you to build it.
:::

## Where PCA breaks

PCA is the best linear squeeze on the mail it was fitted to. Now meet a mail it hates.

::: guess
Ten words and ten messages. Message 1 is just word 1, once. Message 2 is just word 2. And so on. You keep \(n = 3\) numbers per message. How much of this archive can PCA save?

- Nearly all of it, the messages are so simple: Simple for you: one word each. PCA doesn’t see that kind of simplicity, it only looks for a flat direction the messages share.
+ Three messages in ten: Yes. No direction is better than any other.
- About half: With three directions among ten equals, you do worse than that.

---

The scatter matrix is the identity: every eigenvalue is 1 and every axis is as good as every other. The leftover error is the sum of the seven dropped eigenvalues, 7, or 0.7 per message. In general it’s \((d - n)/d\) per message. PCA may keep words 1 to 3, and then seven messages in ten vanish without trace. Any other choice of three directions saves the same total, spread thinner.
:::

::: fold The same, in code
The ten messages are the **standard basis** vectors \(e_1, \dots, e_{10}\): all zeros except a single 1.

```python
d, n = 10, 3
E = [[int(i == j) for j in range(d)] for i in range(d)]
U = E[:n]
err = 0
for x in E:
    y = [sum(u[k] * x[k] for k in range(d)) for u in U]
    back = [sum(p * u[k] for p, u in zip(y, U)) for k in range(d)]
    err += sum((a - b) ** 2 for a, b in zip(x, back))
print(err / d, (d - n) / d)
```

It prints `0.7 0.7`. Whenever \(n \le d/2\), at least half of each message is lost on average.
:::

The second problem is worse. Next week’s mail uses words last week never saw. Every principal component is a mix of last week’s messages, so it has a zero on each new word. Whatever a message says with those words is gone. And the archive changes every day.

For nearest neighbour you want something else: a squeeze chosen **once**, before any mail arrives, that keeps the distances of whatever arrives. That sounds like asking too much.

::: talk
**PCA:** I studied your mail. No linear squeeze loses less on it than I do.

**Random projection:** On *it*. And on Monday’s?

**PCA:** Monday’s mail is probably like last week’s.

**Random projection:** Probably? I never looked at any mail, so every batch written without seeing me gets the same odds.

**PCA:** And when your mail lies near a plane, two of my numbers keep it almost whole. Two of yours would mangle it.

**Random projection:** True. I don’t find your plane. I don’t need one either.
:::

## A squeeze that never looks

Here is the other idea, small enough for a pencil. Take the difference between two messages, \((3, 2, 0) - (0, 1, 3) = (3, 1, -3)\). Its squared length, which is their squared distance, is 19.

Now store one number: flip a coin for each word, heads \(+1\), tails \(-1\), and add up the counts with those signs. Square it. That is your reading of the squared distance.

::: pencil
Do all four flips that start with heads: \((+,+,+)\), \((+,+,-)\), \((+,-,+)\), \((+,-,-)\). (A flip and its mirror image give the same square.) What are the four readings, and what is their average?

:::: answer Check your answer
The sums are 1, 7, \(-1\) and 5, so the readings are 1, 49, 1 and 25. The average is \(76/4 = 19\). Exactly the true value.
::::
:::

Look what happened. Not one reading is right, yet their **average** is dead right, and nobody looked at the message to choose the signs. This works for any message, because the mixed terms like \(3 \times 1\) cancel between the flips.

With 50,000 words you can’t try every flip. You don’t need to. Draw \(n\) of them at random, store the \(n\) sums, and average the \(n\) squares. How big must \(n\) be before the average is close enough? Go and see. The lab draws its weights from a bell curve rather than a coin, which averages the same way and is easier to prove things about.

[[lab-roll]]

## Why a blind squeeze works

Fill the whole of \(W\) with random numbers, before you see any message. A **standard normal** number, written \(N(0, 1)\), comes from the bell curve with mean 0 and variance 1; \(N(0, \sigma^2)\) is the same bell with variance \(\sigma^2\). We’ll need one fact about bell curves, used without proof: if \(w_1, \dots, w_d\) are independent \(N(0,1)\) and \(x\) is a fixed message, then \(w_1 x_1 + \dots + w_d x_d\) is again normal, with mean 0 and variance \(\|x\|^2\).

From here on the averaging is built into \(W\): every entry is independent \(N(0, 1/n)\), which is a standard normal divided by \(\sqrt n\). Such a squeeze \(x \mapsto Wx\) is a **random projection**. Each of the \(n\) rows then gives a noisy reading whose square is, on average, one \(n\)-th of the true squared length. So \(\|Wx\|^2\), the sum of the \(n\) squares, is the average of \(n\) independent full-size readings, and averages settle down, just as empirical risk settles on true risk in [lesson 4](../../04-uniform-convergence/3-page/3-page.html).

The squared length after, divided by the squared length before, is the **stretch**: 1 is perfect. The **distortion** is how far the stretch is from 1, so 0 is perfect. And because \(W x_1 - W x_2 = W(x_1 - x_2)\), keeping distances is the same as keeping lengths of differences. So we study one vector \(x\).

**Lemma (one vector survives a random squeeze).** Take any message \(x \ne 0\) in \(\mathbb R^d\), decided before the dice are rolled, and let \(W \in \mathbb R^{n,d}\) be a random projection. For any slack \(\varepsilon\) above 0 and at most \(1/2\), the chance that \(\|Wx\|^2/\|x\|^2\) lands more than \(\varepsilon\) away from 1 is at most \(2e^{-\varepsilon^2 n/6}\).

::: formula
\[ \part{prob}{\mathbb P\Big[} \part{off}{\Big| \part{ratio}{\frac{\|Wx\|^2}{\|x\|^2}} - 1 \Big| > \part{eps}{\varepsilon}} \part{prob}{\Big]} \le \part{bound}{2\, e^{-\varepsilon^2 n/6}} \]

```python
import math
import random
rng = random.Random(3)
n = 200
<<eps|eps = 0.3>>
trials, bad = 20000, 0
for _ in range(trials):
    readings = [rng.gauss(0, 1) for _ in range(n)]
    <<ratio|ratio = sum(r * r for r in readings) / n>>
    <<off|bad += abs(ratio - 1) > eps>>
<<bound|bound = 2 * math.exp(-eps ** 2 * n / 6)>>
print(<<prob|bad / trials>>, <<bound|round(bound, 4)>>)
```

```text
0.00375 0.0996
```

- ratio: The stretch. For a message of length 1, each row gives a standard normal reading divided by \(\sqrt n\), so the program averages the squared readings.
  Here: with \(n = 200\), each of 20,000 random squeezes gives one stretch.
- eps: \(\varepsilon\) is the slack you allow.
  Here: 0.3, so the band runs from 0.7 to 1.3.
- off: The bad event: the ratio leaves the band.
- prob: \(\mathbb P[\cdot]\) is the chance of that event, over the random draw of \(W\). The message \(x\) was fixed first.
  Here: it happened in 0.375% of the draws.
- bound: A ceiling on that chance. It shrinks exponentially in \(n\).
  Here: 0.0996.
- all: For any one message fixed in advance, a random projection has distortion above \(\varepsilon\) with probability at most \(2e^{-\varepsilon^2 n/6}\).
:::

Notice the room between 0.00375 and 0.0996. The bound is a promise from someone careful, not an estimate.

The proof has a short outline. With \(\|x\| = 1\), each row’s sum times \(\sqrt n\) is standard normal, so \(n\|Wx\|^2\) is a sum of \(n\) squared standard normals. That sum has a name, **chi-squared with \(n\) degrees of freedom**, \(\chi^2_n\), and its mean is \(n\). The only job left is to show it rarely strays from \(n\). The trick is **Chernoff’s method**: put the sum in an exponent, so that a sum becomes a product and the independent factors average one by one; apply Markov’s inequality (lesson 4); then pick the steepness of the exponential that gives the best bound.

[[diagram:distortion]]

::: cauliflower
The two folds below hold the whole proof. Skip them the first time. Nothing later in the lesson needs their insides.
:::

::: fold Chi-squared concentration, proved by Chernoff’s method
If \(X_1, \dots, X_k\) are independent standard normals, \(Z = X_1^2 + \dots + X_k^2\) has the chi-squared distribution with \(k\) degrees of freedom, written \(Z \sim \chi^2_k\). Each \(X_i^2\) has mean 1, so \(\mathbb E[Z] = k\), where \(\mathbb E\) is the expected value.

**Lemma (chi-squared concentration).** Let \(Z \sim \chi^2_k\). Then for every \(\varepsilon \in (0, 1)\) for the first inequality, and every \(\varepsilon \in (0, 1/2]\) for the second,

::: formula
\[ \part{low}{\mathbb P\big[Z \le (1 - \varepsilon)k\big]} \le \part{bound}{e^{-\varepsilon^2 k/6}}, \qquad \part{high}{\mathbb P\big[Z \ge (1 + \varepsilon)k\big]} \le \part{bound}{e^{-\varepsilon^2 k / 6}} \]

```python
import math
def above(k, t):
    term, total = math.exp(-t / 2), 0.0
    for j in range(k // 2):
        total += term
        term *= t / 2 / (j + 1)
    return total

k, eps = 200, 0.3
<<low|low = 1 - above(k, (1 - eps) * k)>>
<<high|high = above(k, (1 + eps) * k)>>
<<bound|bound = math.exp(-eps ** 2 * k / 6)>>
print(f"{<<low|low>>:.5f} {<<high|high>>:.5f} {<<bound|bound>>:.4f}")
```

```text
0.00043 0.00275 0.0498
```

- low: The chance that \(Z\) falls a fraction \(\varepsilon\) or more below its mean \(k\). The function `above` is the exact upper tail for even \(k\).
  Here: below 140, chance 0.00043.
- high: The chance it lands a fraction \(\varepsilon\) or more above.
  Here: above 260, chance 0.00275.
- bound: One ceiling for each side.
  Here: \(e^{-3} \approx 0.0498\).
- all: A sum of \(k\) squared standard normals strays from \(k\) by a fraction \(\varepsilon\) with a chance that shrinks like \(e^{-\varepsilon^2 k/6}\).
:::

*Proof.* Markov’s inequality says that \(Y \ge 0\) satisfies \(\mathbb P[Y \ge a] \le \mathbb E[Y]/a\) for every \(a > 0\).

*Lower tail.*

::: steps
**Exponentiate.** For \(\lambda > 0\), the event \(Z \le (1-\varepsilon)k\) is the event \(e^{-\lambda Z} \ge e^{-\lambda(1-\varepsilon)k}\), so Markov gives \(\mathbb P[Z \le (1-\varepsilon)k] \le e^{\lambda(1-\varepsilon)k}\, \mathbb E[e^{-\lambda Z}]\).
Why: \(t \mapsto e^{-\lambda t}\) is decreasing and positive.

**Split the sum.** \(\mathbb E[e^{-\lambda Z}] = \big(\mathbb E[e^{-\lambda X_1^2}]\big)^k\).
Why: the exponential of a sum is a product, independent factors have a product expectation, and all \(k\) look alike.

**Bound one factor.** \(\mathbb E[e^{-\lambda X_1^2}] \le 1 - \lambda + \tfrac32\lambda^2 \le e^{-\lambda + \frac32\lambda^2}\).
Why: \(e^{-a} \le 1 - a + a^2/2\) for \(a \ge 0\) (the difference is 0 at 0 and its slope \(-1 + a + e^{-a}\) is never negative), with \(\mathbb E X_1^2 = 1\), \(\mathbb E X_1^4 = 3\); and \(1 + t \le e^t\).

**Pick the best λ.** Together, \(\mathbb P[Z \le (1-\varepsilon)k] \le e^{-\varepsilon k\lambda + \frac32 k \lambda^2}\). At \(\lambda = \varepsilon/3\) the exponent is \(-\varepsilon^2 k/3 + \varepsilon^2 k/6 = -\varepsilon^2 k/6\).
Why: it holds for every \(\lambda > 0\), so take the one that gives the smallest bound.
:::

*Upper tail.*

::: steps
**One exact average.** For \(\lambda < 1/2\), \(\mathbb E[e^{\lambda X_1^2}] = \int e^{\lambda t^2} \frac{e^{-t^2/2}}{\sqrt{2\pi}}\,dt = \int \frac{e^{-(1-2\lambda)t^2/2}}{\sqrt{2\pi}}\,dt = (1 - 2\lambda)^{-1/2}\).
Why: \(e^{-t^2/2}/\sqrt{2\pi}\) is the bell curve; substituting \(s = t\sqrt{1 - 2\lambda}\) turns the last integral into the bell curve again, whose integral is 1, times \((1-2\lambda)^{-1/2}\).

**Same move as before.** For \(0 < \lambda < 1/2\), \(\mathbb P[Z \ge (1+\varepsilon)k] \le e^{-\lambda(1+\varepsilon)k}\,(1 - 2\lambda)^{-k/2}\).
Why: Markov on \(e^{\lambda Z}\), then independence.

**Pick λ.** With \(\lambda = \frac{\varepsilon}{2(1+\varepsilon)} < 1/2\), we get \(1 - 2\lambda = \frac{1}{1+\varepsilon}\) and \(\lambda(1+\varepsilon) = \varepsilon/2\), so the bound is \(\exp\big(-\frac k2 (\varepsilon - \ln(1+\varepsilon))\big)\).
Why: this \(\lambda\) makes the bound smallest.

**Clean up.** \(\ln(1+\varepsilon) \le \varepsilon - \varepsilon^2/2 + \varepsilon^3/3\), so \(\varepsilon - \ln(1+\varepsilon) \ge \varepsilon^2/2 - \varepsilon^3/3 \ge \varepsilon^2/3\), and the exponent is at most \(-\varepsilon^2 k/6\).
Why: the difference \(\varepsilon - \varepsilon^2/2 + \varepsilon^3/3 - \ln(1+\varepsilon)\) is 0 at 0 with slope \(\varepsilon^3/(1+\varepsilon) \ge 0\); and \(\varepsilon \le 1/2\) gives \(\varepsilon^3/3 \le \varepsilon^2/6\).
:::

\(\blacksquare\)

Both averages are easy to check by simulation:

```python
import math
import random
rng = random.Random(4)
lam = 0.2
xs = [rng.gauss(0, 1) for _ in range(400000)]
exp_moment = sum(math.exp(lam * x * x) for x in xs) / len(xs)
fourth = sum(x ** 4 for x in xs) / len(xs)
print(round(exp_moment, 3), round((1 - 2 * lam) ** -0.5, 3))
print(round(fourth, 2))
```

It prints `1.289 1.291` and `2.97`, against the exact values 1.291 and 3.

The limit \(\varepsilon \le 1/2\) is not fussiness. At \(\varepsilon = 1\) the inequality of the last step fails, and so does the clean bound:

```python
import math
eps, k = 1.0, 400
t = (1 + eps) * k / 2
tail, term = 0.0, math.exp(-t)
for j in range(k // 2):
    tail += term
    term *= t / (j + 1)
print(f"{tail:.1e} {math.exp(-eps ** 2 * k / 6):.1e}")
grid = [j / 1000 for j in range(1, 501)]
ok = all(e - math.log1p(e) >= e * e / 3 for e in grid)
print(ok, round(1 - math.log(2), 4), round(1 / 3, 4))
```

It prints `6.2e-29 1.1e-29` and `True 0.3069 0.3333`: the true chance is more than five times the would-be bound, while up to one half the step holds.
:::

::: fold The one-vector lemma, proved, with two more checks
*Proof.*

::: steps
**Make the length 1.** Divide \(x\) by \(\|x\|\).
Why: the ratio doesn’t change.

**One row, one standard normal.** With \(w_i\) row \(i\) of \(\sqrt n\, W\), whose entries are standard normals, \(w_i \cdot x\) is \(N(0, \|x\|^2) = N(0, 1)\), and the \(n\) rows are independent.
Why: the bell-curve fact above, and the entries of \(W\) are independent.

**So the squared length is chi-squared.** \(n\|Wx\|^2 = \sum_{i=1}^n (w_i \cdot x)^2 \sim \chi^2_n\), and the stretch in the lemma is that divided by \(n\).
Why: that is the definition of \(\chi^2_n\).

**Two tails, one union bound.** Leaving the band means \(n\|Wx\|^2 < (1-\varepsilon)n\) or \(> (1+\varepsilon)n\), so the chance is at most \(e^{-\varepsilon^2 n/6} + e^{-\varepsilon^2 n/6}\).
Why: the union bound of [lesson 2](../../02-a-gentle-start/3-page/3-page.html), and the chi-squared lemma for each tail.
:::

\(\blacksquare\)

The bell-curve fact, on a message with seven counts:

```python
import random
rng = random.Random(2)
x = [3, 0, 1, 2, 0, 4, 1]
draws = [sum(rng.gauss(0, 1) * t for t in x)
         for _ in range(100000)]
mean = sum(draws) / len(draws)
var = sum((t - mean) ** 2 for t in draws) / len(draws)
print(sum(t * t for t in x), round(mean, 2), round(var, 1))
```

It prints `31 0.01 30.8`. And one message of five words out of 50,000, squeezed to 400 numbers. Only five columns of \(W\) ever touch it, so the code makes just those, each from its own seed. It draws standard normals and divides by \(n\) at the end:

```python
import random
n = 400
x = {7: 3, 1205: 1, 4410: 2, 30001: 1, 49999: 4}

def column(j):
    rng = random.Random(j)
    return [rng.gauss(0, 1) for _ in range(n)]

Wx = [0.0] * n
for j, count in x.items():
    Wx = [a + count * b for a, b in zip(Wx, column(j))]
norm2 = sum(c * c for c in x.values())
print(norm2, round(sum(a * a for a in Wx) / n / norm2, 3))
```

It prints `31 1.127`. The squared length came out 12.7% too large, inside the band for \(\varepsilon = 0.3\), where the lemma’s bound is \(2e^{-6} \approx 0.005\).
:::

## Every distance at once

The filter doesn’t need one distance kept. It needs all of them. An archive of 30 messages has \(30 \cdot 29/2 = 435\) pairs, so there are 435 difference vectors to keep. Call that set \(Q\).

Easy. Each one fails with chance at most \(2e^{-\varepsilon^2 n/6}\), so by the union bound, **some** one fails with chance at most \(2|Q|\,e^{-\varepsilon^2 n/6}\), where \(|Q|\) counts them. Now turn it around. Set that equal to the failure chance \(\delta\) you can live with, and solve for \(n\):

::: formula
\[ \part{n}{n} \ge \part{six}{\frac{6 \part{log}{\ln\big(2 \part{q}{|Q|} / \part{delta}{\delta}\big)}}{\part{eps}{\varepsilon^2}}} \]

```python
import math
m = 30
<<q|Q = m * (m - 1) // 2>>
<<eps|eps = 0.3>>
<<delta|delta = 0.05>>
<<log|log = math.log(2 * Q / delta)>>
<<n|n = math.ceil(>><<six|6 * log / eps ** 2>><<n|)>>
print(Q, round(log, 2), n)
```

```text
435 9.76 651
```

- q: How many vectors you want kept. For all distances among \(m\) messages, it is the number of pairs.
  Here: 435.
- delta: The chance you accept of the promise failing, over the draw of \(W\).
  Here: 5%.
- log: The natural logarithm. A thousand times more pairs adds only about 7 to it.
  Here: 9.76.
- eps: The slack. It is squared, so halving it needs four times the rows.
  Here: 0.3.
- six: The number of rows the union bound asks for.
  Here: 650.9.
- n: Round up to a whole number of rows.
  Here: 651.
- all: For \(\varepsilon\) up to one half, and messages chosen without seeing \(W\): with this many random numbers each, every squared distance in your set stays within \(\varepsilon\), except with probability at most \(\delta\).
:::

So 651 numbers instead of 50,000, for all 435 distances at once.

::: guess
The vocabulary grows from 50,000 words to five million. How many numbers per message does the same promise ask for now?

- A hundred times more: That is how much longer the messages got. Look at the formula again: where is \(d\)?
- About twice as many: A logarithm of \(d\) would do something like that, but there isn’t even a logarithm of \(d\).
+ Exactly the same: Yes. \(d\) isn’t in the formula at all.

---

The dimension you need depends on how many distances you keep, how sharply, and how surely. The size of the vocabulary never enters. Still 651. Even doubling the archive adds only about \(6 \ln 4/\varepsilon^2\) rows, about 92 here (four, because twice the messages is about four times the pairs).
:::

[[diagram:jl]]

That is the **Johnson-Lindenstrauss lemma**.

**Lemma (Johnson-Lindenstrauss).** Let \(Q\) be a finite set of nonzero vectors in \(\mathbb R^d\), fixed before \(W\) is drawn, let \(\delta \in (0, 1)\), and let \(n\) be an integer such that \(\varepsilon = \sqrt{6 \ln(2|Q|/\delta)/n} \le \frac12\). Then, with probability at least \(1 - \delta\) over a random projection \(W \in \mathbb R^{n,d}\),

::: formula
\[ \part{sup}{\sup_{\part{set}{x \in Q}}} \part{off}{\left| \part{ratio}{\frac{\part{after}{\|Wx\|^2}}{\part{before}{\|x\|^2}}} - 1 \right|} \le \part{eps}{\varepsilon} . \]

```python
import math
import random
d, m, n = 50000, 30, 651
rng = random.Random(8)
msgs = [{rng.randrange(d): rng.randint(1, 5) for _ in range(20)}
        for _ in range(m)]
cols = {}
def col(j):
    if j not in cols:
        r = random.Random(j)
        cols[j] = [r.gauss(0, 1 / math.sqrt(n)) for _ in range(n)]
    return cols[j]
proj = [[sum(c * col(j)[i] for j, c in x.items())
         for i in range(n)] for x in msgs]
<<set|Q = [(i, j) for i in range(m) for j in range(i)]>>
def before(i, j):
    a, b = msgs[i], msgs[j]
    return <<before|sum((a.get(k, 0) - b.get(k, 0)) ** 2 for k in a | b)>>
def after(i, j):
    return <<after|math.dist(proj[i], proj[j]) ** 2>>
def ratio(p):
    return <<ratio|after(*p) / before(*p)>>
def off(p):
    return <<off|abs(ratio(p) - 1)>>
p = <<sup|max(Q, key=off)>>
print(len(Q), before(*p), round(after(*p), 1), round(ratio(p), 3))
print(round(off(p), 3), off(p) <= <<eps|0.3>>)
```

```text
435 492 596.3 1.212
0.212 True
```

- before: The true squared length of one vector \(x\), here the difference between two messages.
  Here: 492, for the pair that ends up worst.
- after: The squared length of the same vector once it is squeezed to \(n\) numbers.
  Here: 596.3, with \(n = 651\).
- ratio: After divided by before, the stretch: 1 is perfect.
  Here: 1.212.
- off: How far the stretch is from 1, too long or too short alike.
  Here: 0.212.
- set: The vectors you want kept, listed before \(W\) is drawn.
  Here: the 435 differences among 30 messages.
- sup: \(\sup\) over a finite list is just the largest value, so it picks the unluckiest vector.
  Here: no other pair is off by more than 0.212.
- eps: The slack the lemma promises for this \(n\), this many vectors and this \(\delta\).
  Here: 0.3, with \(\delta = 0.05\).
- all: After the random squeeze, even the unluckiest vector on your list has its squared length off by at most the fraction \(\varepsilon\). A bad roll of \(W\) can break this, with a chance of at most \(\delta\), as long as \(Q\) was fixed first and \(\varepsilon \le 1/2\).
  Here: \(0.212 \le 0.3\).
:::

Here \(\sup\) over a finite set just means the largest value. **The worst of all your distances is still within \(\varepsilon\).**

*Proof.* By the one-vector lemma, each \(x \in Q\) leaves the band with probability at most \(2e^{-\varepsilon^2 n/6}\) (this is where \(\varepsilon \le 1/2\) is needed). By the union bound, some \(x\) does with probability at most \(2|Q|e^{-\varepsilon^2 n/6}\). With \(\varepsilon\) as defined, \(\varepsilon^2 n/6 = \ln(2|Q|/\delta)\), so that is exactly \(\delta\). \(\blacksquare\)

::: fold Try it: 30 messages, 651 numbers each
Thirty messages of about 20 words out of 50,000, squeezed to 651 numbers. The program reports the worst of the 435 distortions of a squared distance.

```python
import math
import random
d, m, n = 50000, 30, 651
rng = random.Random(8)
msgs = [{rng.randrange(d): rng.randint(1, 5) for _ in range(20)}
        for _ in range(m)]
cols = {}
def col(j):
    if j not in cols:
        r = random.Random(j)
        cols[j] = [r.gauss(0, 1 / math.sqrt(n)) for _ in range(n)]
    return cols[j]
proj = [[sum(c * col(j)[i] for j, c in x.items())
         for i in range(n)] for x in msgs]
def sq(a, b):
    return sum((a.get(k, 0) - b.get(k, 0)) ** 2 for k in a | b)
worst = max(abs(math.dist(proj[i], proj[j]) ** 2
                / sq(msgs[i], msgs[j]) - 1)
            for i in range(m) for j in range(i))
print(round(worst, 3))
```

It prints `0.212`, inside the promised 0.3.

The guarantee is about squared lengths. For lengths themselves, take square roots: \(\sqrt{1-\varepsilon} \le \|Wx\|/\|x\| \le \sqrt{1+\varepsilon}\), a slightly tighter band.
:::

::: romanesco
Draw \(W\) before the mail, and don’t let senders see it. The lemma is about messages that don’t depend on \(W\). Somebody who knows \(W\) can write two different messages whose difference \(W\) all but wipes out. With real-valued lists, the squeezed distance is exactly zero.
:::

## Fix the bug

Back to the slow mail room. Your manager wants a promise in writing: every pairwise squared distance among this week’s 200 messages stays within 30% of its true value, with probability at least 95%, using at most 1,000 numbers per message. Storage bills every number, so she wants the fewest that our lemma can put that promise on. In the second week she has a surprise for you.

The house rule: the squeeze is chosen on Monday morning, before this week’s mail arrives. Your two candidates are PCA, fitted on last week’s 200 messages, and a random projection with the \(n\) you choose.

[[lab-act2]]

Measuring is not certifying. In the first week, at \(n = 500\) the lemma’s failure bound is \(2 \cdot 19{,}900\, e^{-0.09 \cdot 500/6} \approx 22\), and a probability bound above 1 says nothing. The draw you saw happened to be fine. Next Monday’s draw carries no such promise from this lemma.

The fewest numbers this lemma can promise there is 906. That is the price of an easy proof, not the truth: exact chi-squared tails, with the same union bound, certify week 1 at about 550.

And week 2 showed where to haggle. The failure chance \(\delta\) sits inside a logarithm, so giving it away buys little. The slack \(\varepsilon\) is squared, and the number of pairs you promise is yours to choose. For all pairs among the whole 200,000-message archive, the lemma asks for 1,828 numbers: over her budget, and still 27 times shorter than 50,000.

No theorem here certifies PCA at all. Its components are mixes of last week’s messages, which used about 10,700 of the 50,000 words, and on average almost four fifths of each new message’s squared length falls on the other words.

::: fold Check the exact-tail number yourself
The exact chance that a \(\chi^2_n\) variable leaves the band, for even \(n\), times 19,900 pairs:

```python
import math

def above(k, t):
    logs = (-t / 2 + j * math.log(t / 2) - math.lgamma(j + 1)
            for j in range(k // 2))
    return sum(math.exp(v) for v in logs)

def outside(n, eps):
    return above(n, (1 + eps) * n) + 1 - above(n, (1 - eps) * n)

n = 300
while 19900 * outside(n, 0.3) > 0.05:
    n += 2
print(n)
```

It prints `550`.
:::

## The desk writes in

::: recap
1. With \(n < d\), some nonzero \(v\) has \(Wv = 0\), so **no squeeze recovers every message**.
2. **PCA** loses the least squared error on the mail it saw: recover with the shadow (\(W = U^\top\)), losing least is keeping most, and the most is kept along the top \(n\) eigenvectors of the scatter matrix. The loss is the sum of the dropped eigenvalues.
3. A **random projection** looks at nothing. Each row gives a noisy reading of a squared length that is right on average, \(n\) rows average the noise away, and a union bound covers every pair: \(n = 6\ln(2|Q|/\delta)/\varepsilon^2\) numbers, for \(\varepsilon\) up to one half, with no \(d\) in it.
4. PCA promises nothing on mail it hasn’t seen. A random projection promises distances, with high probability, for any batch chosen without seeing \(W\). One lucky measurement is not that promise.
:::

The filter is fast again, and for a week nobody complains. Then the compliance desk writes in. A customer is disputing a quarantined message, and the desk has to show exactly which watchlist words it contained, and how often.

You open the archive. It holds the numbers you certified, several hundred per message, each a blend of all the counts. You try to run them backwards, and you know why you can’t: every squeeze with \(n < d\) has a null space, and this one was built to keep distances, not words.

And yet. Look at the message in dispute. It has about 60 nonzero counts out of 50,000. Does the null space really matter for a message that is almost all zeros? Could a cleverer decoder, using only that fact, read the words back exactly, from far fewer than 50,000 numbers? That’s the next lesson: compressed sensing.

## If you still have some appetite

Everything here is optional, and none of it is needed for the next lesson.

::: questions
**Isn’t PCA simply the best way to reduce dimension?** It is the best linear squeeze with a linear recovery, measured by squared error, on the archive it was fitted to. A decoder that isn’t linear can do far better on sparse messages (next lesson), and on unseen mail PCA promises nothing.

**A random matrix loses information at random. Surely it’s worse than a fitted one?** For keeping distances of mail it has never seen, it is the one with the guarantee. Its weak spot is different: the messages must not be chosen after seeing \(W\).

**My messages have 60 nonzero counts. Why not just store those?** For plain distances between sparse messages, that can be cheaper than several hundred numbers. The squeeze pays off when the vectors are dense, like lesson 22’s cluster centers, or when a tool wants short lists of one fixed length.
:::

### Check yourself

::: pencil
**1.** All six messages of a new archive have a “meeting” count of exactly 1, and they are not all on one line. Is PCA with \(n = 2\), without centering, exact (total error 0)? And after centering? What must you store besides the two numbers per message?

:::: answer Check your answer
Without centering, no. The messages lie on a plane that misses the origin, and three points of it that are not on one line are linearly independent. So \(A\) has three positive eigenvalues, and the leftover error \(D_{3,3}\) is positive. After centering, every \(x_i - \mu\) lies in a two-dimensional plane through the origin, so \(D_{3,3} = 0\) and the error is 0. Store the mean \(\mu\), three numbers, once.
::::
:::

::: pencil
**2.** Where does the Johnson-Lindenstrauss proof use that \(Q\) is fixed before \(W\) is drawn? Show that the conclusion can fail completely if a sender picks two messages after seeing \(W\), whatever \(n < d\) is.

:::: answer Check your answer
The one-vector lemma gives a probability over \(W\) for an \(x\) fixed in advance, and the union bound adds up \(|Q|\) such statements. Both need \(x\) not to depend on \(W\). A sender who sees \(W\) takes \(v \ne 0\) with \(Wv = 0\), any \(x_1\), and \(x_2 = x_1 + v\). Then \(\|Wx_1 - Wx_2\| = 0\) while \(\|x_1 - x_2\| = \|v\| > 0\): the ratio is 0. (This argues with real-valued vectors. Real word counts limit which \(v\) a sender can use, but the order “first the messages, then \(W\)” is what the proof needs.)
::::
:::

::: pencil
**3.** The archive grows to 1,000 messages, and you want all pairwise squared distances within 25% with probability at least 99%. How many numbers does the lemma ask for? What if the vocabulary grows to five million? A teammate ships \(n = 1{,}000\) because her one draw measured under 0.25. What does the failure bound say?

:::: answer Check your answer
\(|Q| = 499{,}500\) and \(n = \lceil 6\ln(2 \cdot 499{,}500/0.01)/0.25^2 \rceil = 1{,}769\). The vocabulary changes nothing. At \(n = 1{,}000\) the bound is \(2 \cdot 499{,}500\, e^{-0.0625 \cdot 1000/6} \approx 29.9\): above 1, so the lemma promises nothing. Her draw was measured, not certified.
::::
:::

### Code to build

::: fold Build PCA yourself
Standard library only.

```python
import random

X = [(3, 2, 0), (2, 2, 1), (4, 3, 0),
     (0, 1, 3), (1, 0, 4), (0, 0, 2)]

def draw(m, d, words, seed):
    rng = random.Random(seed)
    msgs = []
    for _ in range(m):
        x = [0] * d
        for _ in range(words):
            x[rng.randrange(d)] += 1
        msgs.append(x)
    return msgs

def top_eigen(M, n, iters=2000): ...
def pca(X, n, use_gram=None): ...
def compress(U, x): ...
def recover(U, y): ...
def objective(U, X): ...

if __name__ == "__main__":
    assert round(objective(pca(X, 1), X), 2) == 28.13
    assert round(objective(pca(X, 2), X), 2) == 1.19
    U = pca(X, 2, use_gram=True)
    assert round(objective(U, X), 2) == 1.19
    wide = draw(8, 3000, 40, 7)
    U = pca(wide, 3)
    assert round(objective(U, wide), 2) == 196.43
    for i in range(3):
        for j in range(3):
            assert abs(sum(a * b for a, b in zip(U[i], U[j]))
                       - (i == j)) < 1e-9
    print("all asserts pass")
```

1. `top_eigen(M, n)`: power iteration with deflation on a symmetric table, returning the \(n\) pairs \((\lambda, u)\), largest first. Start the \(t\)-th vector from \(u_i = 1/(i + 1 + t)\), so it isn’t perpendicular to the answer.
2. `pca(X, n, use_gram)`: build \(A = X^\top X\) when `use_gram` is false, \(B = XX^\top\) and the \(X^\top v\) step when it is true, and choose as the pseudocode does when it is `None`. Return the \(n\) components.
3. `compress`, `recover`, and `objective`, the total squared error.
4. The `wide` archive has 8 messages over 3,000 words, so `pca` must take the Gram route. Before running it, predict the error at \(n = 3\): the total squared length is 326 and the top three eigenvalues of \(B\) are 44.6, 43.18 and 41.79.
:::

::: fold Build a random projection yourself
```
RandomProjection(n, d, seed):
  W ← n × d table, entries drawn independently from N(0, 1/n)
  output: x ↦ W x

JLDimension(|Q|, ε, δ):
  requires: 0 < ε ≤ 1/2
  output: ⌈ 6 ln(2|Q|/δ) / ε² ⌉
```

**Cost.** Drawing \(W\) takes \(O(nd)\) time and space, or no stored space if each column is regenerated from its seed. Squeezing a message costs \(O(nd)\), or \(O(ns)\) with \(s\) nonzero counts. Comparing two squeezed messages costs \(O(n)\) instead of \(O(d)\). For 200 messages of about 60 words at \(n = 906\), squeezing them all is about \(200 \cdot 60 \cdot 906 \approx 10.9\) million multiplications, done once, with no fitting.

```python
import math
import random

def draw(m, d, words, seed):
    rng = random.Random(seed)
    return [{rng.randrange(d): rng.randint(1, 5)
             for _ in range(words)} for _ in range(m)]

def column(j, n):
    rng = random.Random(j)
    return [rng.gauss(0, 1 / math.sqrt(n)) for _ in range(n)]

def jl_dimension(size_Q, eps, delta): ...
def project(msgs, n): ...
def sq_dist(a, b): ...
def max_distortion(msgs, proj): ...

if __name__ == "__main__":
    assert jl_dimension(19900, 0.3, 0.05) == 906
    assert jl_dimension(435, 0.3, 0.05) == 651
    msgs = draw(30, 50000, 20, 8)
    proj = project(msgs, 651)
    assert round(max_distortion(msgs, proj), 3) == 0.212
    proj = project(msgs, 100)
    assert round(max_distortion(msgs, proj), 3) == 0.52
    print("all asserts pass")
```

1. `jl_dimension`, from the lemma.
2. `project(msgs, n)`: build each squeezed message from the columns `column(j, n)` of the words it uses, generating each column once.
3. `sq_dist` for two dictionaries, and `max_distortion`, the largest \(\big|\|Wx_i - Wx_j\|^2/\|x_i - x_j\|^2 - 1\big|\) over pairs.
4. Draw the matrix twenty times (for draw \(t\), seed column \(j\) with \(j + 100000\,t\)) and run `max_distortion` at \(n = 651\) each time. How many land under 0.3? How many does the lemma promise?
:::

### Problems

Three to chew on. Open a hint before you open a solution.

**Problem 1 (PCA chases variance).** Say the archive \(x_1, \dots, x_m \in \mathbb R^d\) is already centered, and you draw one of its messages \(x\) at random, each with probability \(1/m\), so that \(\mathbb E[x] = 0\). You store one number, \(\langle w, x\rangle\) (the dot product), with \(w\) of length 1. (a) Show that the number varies the most, meaning \(\operatorname{Var}[\langle w, x\rangle] = \frac1m \sum_i \langle w, x_i\rangle^2\) is largest, when \(w\) is the first principal component. (b) Call that one \(w_1\). Now you want a second number that says something new: among unit vectors \(w\) with \(\mathbb E[\langle w_1, x\rangle\langle w, x\rangle] = 0\), show that the second principal component varies the most.

::: fold Hints for problem 1
First: write the variance with the scatter matrix \(A\).

Second: write \(w\) in the eigenvector axes, \(w = \sum_j c_j v_j\). What do the weights \(c_j^2\) add up to?

Third, for (b): \(\mathbb E[\langle w_1, x\rangle\langle w, x\rangle] = \frac1m w_1^\top A w\), and \(w_1\) is an eigenvector.
:::

::: fold Solution for problem 1
(a) The variance is \(\frac1m w^\top Aw = \frac1m\sum_j D_{j,j}c_j^2\) with \(\sum_j c_j^2 = 1\). A weighted average of the \(D_{j,j}\) is at most \(D_{1,1}\), reached at \(w = v_1\). (b) The constraint is \(\frac1m w_1^\top Aw = \frac{D_{1,1}}{m}\langle w_1, w\rangle = 0\). If \(D_{1,1} > 0\), then \(c_1 = 0\), and the best of \(\sum_{j \ge 2} D_{j,j}c_j^2\) is \(D_{2,2}\), at \(w = v_2\). If \(D_{1,1} = 0\), every variance is 0.
:::

**Problem 2 (dot products survive too).** Some search tools compare messages by dot products instead of distances. Take a finite set \(Q \subset \mathbb R^d\), no vector in it longer than 1, fixed before the draw. Pick \(\delta \in (0, 1)\), and an \(n\) for which \(\varepsilon = \sqrt{6\ln(2|Q|^2/\delta)/n} \le 1/2\). Show that, with probability at least \(1 - \delta\), a random projection \(W \in \mathbb R^{n,d}\) changes no dot product \(\langle u, v\rangle\) with \(u, v \in Q\) by more than \(\varepsilon\).

::: fold Hints for problem 2
First: \(\langle a, b\rangle = \frac14\big(\|a + b\|^2 - \|a - b\|^2\big)\).

Second: which set of vectors must keep its lengths? Count it.
:::

::: fold Solution for problem 2
Apply Johnson-Lindenstrauss to the nonzero vectors \(u + v\) and \(u - v\) with \(u, v \in Q\): at most \(|Q|^2\) of them. With probability at least \(1 - \delta\), each keeps its squared length within a factor \(1 \pm \varepsilon\) (zero vectors trivially). Subtracting, \(|\langle Wu, Wv\rangle - \langle u, v\rangle| \le \frac\varepsilon4\big(\|u + v\|^2 + \|u - v\|^2\big) = \frac\varepsilon4 (2\|u\|^2 + 2\|v\|^2) \le \varepsilon\).
:::

**Problem 3 (PCA on features you never write down).** A kernel \(K(x, x') = \langle \psi(x), \psi(x')\rangle\) takes constant time to evaluate, while \(\psi\) may have infinitely many coordinates. You have points \(x_1, \dots, x_m\) from any domain, and you want the \(n\) numbers that PCA on \(\psi(x_1), \dots, \psi(x_m)\) would store for each one (this is kernel PCA). Get them in time polynomial in \(m\) and \(n\), calling only \(K\), and check that every table you build is finite.

::: fold Hints for problem 3
First: which of the two routes to PCA never needs the coordinates?

Second: don’t write the components down. Write the stored number of point \(k\) as a sum of kernel values.
:::

::: fold Solution for problem 3
Build \(B_{i,j} = K(x_i, x_j)\), \(m \times m\), with \(O(m^2)\) evaluations, and find its top \(n\) eigenpairs \((\lambda_j, v_j)\) with unit \(v_j\), in \(O(m^3)\). When \(\lambda_j > 0\), the component \(u_j = \sum_i v_{j,i}\psi(x_i)/\sqrt{\lambda_j}\) has length 1, since \(\|\sum_i v_{j,i}\psi(x_i)\|^2 = v_j^\top Bv_j = \lambda_j\). Never write it down. The \(j\)-th number of point \(k\) is \(\langle u_j, \psi(x_k)\rangle = (Bv_j)_k/\sqrt{\lambda_j} = \sqrt{\lambda_j}\,v_{j,k}\). If fewer than \(n\) eigenvalues are positive, the other stored numbers are 0. Total \(O(m^2 + m^3 + nm)\).
:::
