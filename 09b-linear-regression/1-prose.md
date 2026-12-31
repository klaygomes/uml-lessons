# Linear and Logistic Regression

## How junky is it?

The facilities team gets its invitations again. Your halfspace filter from lesson 9a is running, and then the product manager walks in with the new inbox design. She doesn’t want “junk” or “keep”. She wants the mail sorted by how suspicious it is, with a number beside each message: a **junk score**, the percentage of recipients who click “report junk” on it.

There was a launch date, so your teammate shipped a score in an afternoon: **20 points for each “free”**.

On Monday the screenshots arrive. A message with one “free” shows a junk score of 20, and only 10% of its recipients reported it. A message with three shows 60, and 70% did. Not wildly off. Not right either.

The product manager has two questions. The first is easy to ask: “Is there a better rule than this one?” The second comes before you can answer: “And if you hand me one, how do I know there isn’t an even better one?”

Your teammate has a defense ready. “I tried a hundred settings,” she says, “and this one had the smallest average miss.”

A hundred settings, out of infinitely many. That says nothing about number one hundred and one. You’ve met this wall before: in lesson 9a you couldn’t try every set of weights either, and what saved you was a **certificate**, something you could check on the labelled messages you already had. Today you’ll find one for a score.

::: fold Rusty on vectors and weights from lesson 9a? The reminders
- A message can be a list of word counts \(\mathbf x\). On the vocabulary (“free”, “meeting”), “free trial, book a meeting” is \((1, 1)\). With several messages, \(\mathbf x_i\) is message number \(i\), \(x_{i,j}\) is its count of word \(j\), and \(y_i\) is its label.
- The **inner product** \(\langle \mathbf w, \mathbf x \rangle = \sum_j w_j x_j\) multiplies matching entries and adds them. For \(\mathbf w = (2, -2)\) and \(\mathbf x = (1, 2)\) it is \(2 - 4 = -2\).
- An **affine function** is an inner product plus one constant \(b\), the **bias term** (no relation to the inductive bias of lesson 1). \(L_d\) is the set of all of them on \(d\) words.
- Gluing a 1 onto the front of every message turns the bias term into one more weight, so we can write just \(\langle \mathbf w, \mathbf x \rangle\). That is the **homogeneous** form.
- The **length** of a vector is \(\|\mathbf x\| = \sqrt{x_1^2 + \dots + x_d^2}\), so \(\|\mathbf x\|^2 = \langle \mathbf x, \mathbf x \rangle\).
- A halfspace takes the sign of the score. With labels \(+1\) for junk and \(-1\) for keep, the **signed score** \(y \langle \mathbf w, \mathbf x \rangle\) is positive exactly when the halfspace is right.
:::

## Three messages and a ruler

Shrink the inbox until you can do everything by hand. One word to count, and three messages:

| “free” count \(x\) | 1 | 2 | 3 |
|---|---|---|---|
| junk score \(y\), % | 10 | 35 | 70 |

Your teammate’s rule is a straight line: score \(= 20 \times\) count. Any line can be written \(h(x) = w_0 + w_1 x\), where \(w_0\) is the score at zero “free”s (that’s the bias term) and \(w_1\) is the points per “free”. She picked \(w_0 = 0\) and \(w_1 = 20\). We’ll write a line as the pair \((w_0, w_1)\), so hers is \((0, 20)\).

How wrong is it? It says 20, 40 and 60 where the truth is 10, 35 and 70. The **misses**, prediction minus truth, are \(+10\), \(+5\) and \(-10\). Don’t just add them up: they nearly cancel, which is a lovely way to fool yourself. Square each one first, and you get 100, 25 and 100. Squares never cancel, and one big miss costs far more than two small ones. Their average is 75.

You know these two things by name. What one miss costs is the **square loss** of lesson 3, \((h(x) - y)^2\). The average cost over your labelled messages is the **empirical risk** \(L_S(h)\), where \(S\) is the training sequence. Here the label \(y\) is no longer junk or keep but a number, and so the risk is no longer a share of mistakes:

::: formula
\[ \part{risk}{L_S(h)} = \part{avg}{\frac1m \sum_{i=1}^m} \part{square}{\big( \part{miss}{h(\mathbf x_i) - y_i} \big)^2} \]

```python
xs, ys = [1, 2, 3], [10, 35, 70]
h = lambda x: 20 * x
<<miss|misses = [h(x) - y for x, y in zip(xs, ys)]>>
<<square|squares = [e ** 2 for e in misses]>>
<<risk|L_S>> = <<avg|sum(squares) / len(xs)>>
print(misses, squares, L_S)
```

```text
[10, 5, -10] [100, 25, 100] 75.0
```

- miss: How far the prediction for message \(i\) landed from its real score, with its sign.
  Here: the third message gets \(60 - 70 = -10\).
- square: Squaring drops the sign and punishes big misses hard.
  Here: 100, 25 and 100.
- avg: Add the squares of all \(m\) messages and divide by \(m\).
  Here: \(225 / 3\).
- risk: The empirical risk of \(h\) on \(S\), often called the mean squared error.
  Here: 75.
- all: The empirical risk is the average squared miss over the labelled messages.
  Here: your teammate’s line scores 75.
:::

Why not count mistakes, as before? Say a message scores 30. One rule says 31, another says 90, and a mistake counter shrugs: one mistake each. (Other prices for a miss exist. The **absolute loss**, the miss without its sign, is in Problem 1 at the end.)

Now improve on 75. The obvious move is to lay a ruler through the two end points, 10 at one “free” and 70 at three. That line is \(h(x) = -20 + 30x\). It’s exact on both ends and misses only the middle, predicting 40 where the truth is 35. Its risk is \(25/3 \approx 8.33\). From 75 down to 8 with a ruler!

::: guess
Can some straight line have a smaller risk than 8.33 on these three messages?

- No, exact on two out of three can’t be beaten: It feels that way. But the price of a miss is squared, so one miss of 5 costs more than you’d think. What if you shared it out?
- Yes, a line through all three: There’s no such line. From one “free” to two the score climbs 25, and from two to three it climbs 35.
+ Yes, the same line moved down a little: It then misses all three messages, and costs less.
- Yes, the same line made steeper: Steeper makes it worse here. Is there another way to move it?

---

Move the line down by 1. The misses go from 0, 5, 0 to \(-1\), 4, \(-1\). Their squares go from 0, 25, 0 to 1, 16, 1, and the average drops from 8.33 to 6. You paid 2 points of new misses and got 9 back from the big one.

Keep going. Down by 2 costs 5.67. Down by 3 costs 7.33, too far. The bottom is at exactly \(5/3\), where the line is \(h(x) = -65/3 + 30x\), the misses are \(-5/3\), \(10/3\), \(-5/3\), and the risk is \(50/9 \approx 5.56\).

**The best line doesn’t have to touch a single message.** And look at those three misses: they add up to zero. That’s no accident.
:::

[[diagram:three-points]]

::: /guess

## Two nudges, two numbers

Here is a trick that works on any line. Move it up by some amount \(t\). Every miss grows by \(t\). A miss \(e\) becomes \(e + t\), and its square \((e + t)^2\) is \(e^2 + 2et + t^2\). Average that over the messages:

**new risk = old risk + 2 × (average miss) × \(t\) + \(t^2\).**

On the ruler line the old risk is 8.33 and the average miss is \(5/3\). With \(t = -1\) you get \(8.33 - 3.33 + 1 = 6\). Slide it down by \(5/3\) instead, and you land on \(h(x) = -65/3 + 30x\), with risk 5.56. Its misses are \(-5/3\), \(10/3\) and \(-5/3\), and they add up to zero. That isn’t luck.

For a tiny \(t\) the last piece is crumbs (\(t = 0.001\) gives \(t^2 = 0.000001\)), so the middle piece decides. If the average miss is positive, move down. If it’s negative, move up. Only when the average miss is zero does sliding the whole line stop helping.

But a line has two knobs. Turn the slope up by \(s\), and the miss on message \(i\) grows by \(s x_i\): messages far to the right move more, like the far end of a seesaw. The same algebra gives

**new risk = old risk + 2 × (average of miss × count) × \(s\) + \(s^2\) × (average of count²).**

So there is a second number to watch, the average of miss times count.

Twice the average miss, and twice the average of miss times count: these are the two numbers in front of the nudges, and they have a name. The rate at which the risk changes when you nudge one weight and hold the others still is a **partial derivative**. The list of them, one per weight, is the **gradient**, written \(\nabla L_S(\mathbf w)\) (say “grad”). If you were dreading the calculus, you just did all you need of it.

On the ruler line the misses are 0, 5, 0. Their average is \(5/3\). Times their counts they are 0, 10, 0, with average \(10/3\). So the gradient is \((10/3, 20/3)\): both numbers are positive, so both knobs want to go down. On that lower line, the misses \(-5/3\), \(10/3\), \(-5/3\) average 0, and times their counts, \(-5/3\), \(20/3\), \(-5\), they average 0 too. **At the best line, both numbers are zero.**

One formula computes both at once. Write each message as \(\mathbf x_i = (1, \text{count})\), with the constant 1 in front, so that the line’s prediction is \(\langle \mathbf w, \mathbf x_i \rangle\) with \(\mathbf w = (w_0, w_1)\):

::: formula
\[ \part{grad}{\nabla L_S(\mathbf w)} = \part{avg}{\frac{2}{m} \sum_{i=1}^m} \part{pull}{\part{miss}{\big( \langle \mathbf w, \mathbf x_i \rangle - y_i \big)} \, \mathbf x_i} \]

```python
X, ys = [(1, 1), (1, 2), (1, 3)], [10, 35, 70]
w = (-20, 30)
<<miss|misses = [w[0] * a + w[1] * b - y for (a, b), y in zip(X, ys)]>>
<<pull|pulls = [(e * a, e * b) for e, (a, b) in zip(misses, X)]>>
<<grad|g>> = <<avg|[2 / len(X) * sum(col) for col in zip(*pulls)]>>
print(misses, pulls, [round(v, 3) for v in g])
```

```text
[0, 5, 0] [(0, 0), (5, 10), (0, 0)] [3.333, 6.667]
```

- miss: Prediction minus truth for message \(i\).
  Here: on the ruler line, 0, 5 and 0.
- pull: Multiply the message’s vector \((1, x_i)\) by its miss. The first entry is the miss, the second is miss times count.
  Here: only the middle message pulls, with \((5, 10)\).
- avg: Add the pulls entry by entry, divide by \(m\), and double. The 2 is the one from \((e + t)^2\).
  Here: \(\tfrac23 (5, 10)\).
- grad: One rate per weight, first for \(w_0\), then for \(w_1\).
  Here: \((3.333, 6.667)\).
- all: The gradient is twice the average of each message’s vector weighted by its miss.
  Here: it says to lower both weights.
:::

::: fold The same gradient by the chain rule, for any number of words
::: steps
One term of the risk is \(u^2\), with \(u = \langle \mathbf w, \mathbf x_i \rangle - y_i\). Its rate of change in \(w_j\) is \(2u\) times the rate of change of \(u\).
Why: the chain rule, since the slope of \(u^2\) is \(2u\).

Nudging \(w_j\) changes \(u\) at the rate \(x_{i,j}\), so the term changes at the rate \(2 (\langle \mathbf w, \mathbf x_i \rangle - y_i) \, x_{i,j}\).
Why: \(w_j\) enters \(\langle \mathbf w, \mathbf x_i \rangle\) only as \(w_j x_{i,j}\).

Collect all \(j\) into one vector and average over \(i\): that is the formula above.
Why: the risk is the average of its terms, and rates of change average the same way.
:::

You can check the formula with no calculus at all: nudge each weight by a millionth and watch the risk.

```python
X, ys = [(1, 1), (1, 2), (1, 3)], [10, 35, 70]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
L = lambda w: sum((dot(w, x) - y) ** 2 for x, y in zip(X, ys)) / 3
w, h = (-20, 30), 1e-6
nudged = [(w[0] + h, w[1]), (w[0], w[1] + h)]
print([round((L(n) - L(w)) / h, 3) for n in nudged])
```

It prints `[3.333, 6.667]`, the same two numbers.
:::

## Six messages, and your turn

Now the data that came with the screenshots:

| “free” count \(x\) | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| junk score \(y\), % | 2 | 10 | 35 | 70 | 88 | 95 |

The scores climb slowly, then steeply, then flatten near 100: past a point, one more “free” convinces hardly anyone new.

What you’re doing has a name, **linear regression**. **Regression** means the label is a number, any real number (\(\mathcal Y = \mathbb R\)). The class is every line (with \(d\) words, every weighted sum plus a constant), and ERM picks the one with the smallest average square loss.

::: fold Linear regression, in symbols
The hypothesis class is every affine function, \(\mathcal H_{\text{reg}} = L_d = \{ \mathbf x \mapsto \langle \mathbf w, \mathbf x \rangle + b \;:\; \mathbf w \in \mathbb R^d, \, b \in \mathbb R \}\): the weighted sum plus the constant is the prediction, with no sign on top. Linear regression with the square loss is ERM over this class.
:::

In the lab, the two entries of the gradient are drawn as arrows under the plot. Your goal is to get both to zero. But first, one question about your teammate’s line.

[[lab]]

## Set both to zero

Hunting for two zeros with sliders is fiddly. Let algebra do it. “Both numbers are zero” means the misses add up to 0, and the misses times their counts add up to 0. Write each miss as \(w_0 + w_1 x - y\), collect the unknowns on the left, and the six messages give you

\[ 6 w_0 + 15 w_1 = 300 \]
Tip: The first condition for the best line: the misses on the six messages, added up, come to zero.
Formal: One of the two normal equations of least squares.

\[ 15 w_0 + 55 w_1 = 1117 \]
Tip: The second condition for the best line: the misses, each multiplied by that message’s count, also add up to zero.
Formal: The other normal equation.

where 6 is the number of messages, 15 the total count, 55 the total of the squared counts, 300 the total score and 1117 the total of count times score.

::: pencil
Two equations, two unknowns. Solve them.

:::: answer Check your answer
Multiply the first by 2.5 to get \(15 w_0 + 37.5 w_1 = 750\), and subtract it from the second: \(17.5 w_1 = 367\), so \(w_1 = 734/35 \approx 20.971\). Then \(w_0 = (300 - 15 w_1)/6 = -17/7 \approx -2.429\).
::::
:::

This is **least squares**, the algorithm that runs ERM for the square loss. Now the same two equations in a shorter spelling, the one that still works with 50,000 words. Put the four numbers on the left in a square, and the two on the right in a list:

\[ A = \begin{pmatrix} 6 & 15 \\ 15 & 55 \end{pmatrix}, \qquad \mathbf b = (300, 1117). \]
Tip: The same two equations, with the numbers that multiply the unknowns gathered into a square and the right sides into a list.

A square of numbers like \(A\) is a **matrix**, and \(A \mathbf w\) means: take each row of \(A\) in turn, and take its inner product with \(\mathbf w\) (multiply matching entries, add). The first row gives \(6 w_0 + 15 w_1\). So \(A \mathbf w = \mathbf b\) is nothing but your two equations, written once. With \(d\) words there are \(d + 1\) equations (the extra one is the bias term’s), and the same three letters.

Where does the square come from? Each message brings a little one of its own. The small \(\top\) is the **transpose**: it lays a column down into a row. A column times a row, \(\mathbf x \mathbf x^\top\), is the square whose entry \((j, k)\) is \(x_j x_k\). For \(\mathbf x = (1, 3)\) it is \(\begin{pmatrix} 1 & 3 \\ 3 & 9 \end{pmatrix}\). Add them all up:

::: formula
\[ \part{system}{A \mathbf w = \mathbf b}, \qquad A = \part{tables}{\sum_{i=1}^m \part{table}{\mathbf x_i \mathbf x_i^\top}}, \qquad \mathbf b = \part{sums}{\sum_{i=1}^m y_i \mathbf x_i} \]

```python
xs, ys = [0, 1, 2, 3, 4, 5], [2, 10, 35, 70, 88, 95]
X = [(1, x) for x in xs]
<<table|outer = lambda x: [[a * b for b in x] for a in x]>>
A = <<tables|[[sum(outer(x)[j][k] for x in X) for k in (0, 1)]
     for j in (0, 1)]>>
b = <<sums|[sum(y * x[j] for x, y in zip(X, ys)) for j in (0, 1)]>>
print(A, b)
```

```text
[[6, 15], [15, 55]] [300, 1117]
```

- table: Each message makes a small table out of its own vector.
  Here: the message with three “free”s makes \(\begin{pmatrix} 1 & 3 \\ 3 & 9 \end{pmatrix}\).
- tables: Add the tables of all messages, entry by entry. (\(A\) depends on the counts only.)
  Here: \(\begin{pmatrix} 6 & 15 \\ 15 & 55 \end{pmatrix}\).
- sums: Add the message vectors, each weighted by its score. This \(\mathbf b\) is a vector of the system, not the bias term, which now sits inside \(\mathbf w\).
  Here: \((300, 1117)\).
- system (no code): Find the weights \(\mathbf w\) that the table \(A\) sends to \(\mathbf b\). \(A \mathbf w\) lists the inner products of the rows of \(A\) with \(\mathbf w\).
  Here: the two equations you just solved.
- all: The best weights solve one linear system, built by adding a table and a vector per message.
  Here: two equations, whatever the number of messages.
:::

And this is still “gradient zero”. Set the gradient formula to zero, multiply by \(m/2\) and split the sum: \(\sum_i \mathbf x_i \langle \mathbf x_i, \mathbf w \rangle = \sum_i y_i \mathbf x_i\). And \(\mathbf x_i \langle \mathbf x_i, \mathbf w \rangle\) is the table \(\mathbf x_i \mathbf x_i^\top\) times \(\mathbf w\), because entry \(j\) of both is \(x_{i,j} \sum_k x_{i,k} w_k\).

::: fold Let the computer solve it: the inverse, Cramer’s rule and a program
To solve \(A \mathbf w = \mathbf b\) in general you need the **inverse** \(A^{-1}\), the matrix that undoes \(A\) the way dividing undoes multiplying. When it exists, \(\mathbf w = A^{-1} \mathbf b\). For a \(2 \times 2\) table \(\begin{pmatrix} p & q \\ r & s \end{pmatrix}\) there is a recipe called **Cramer’s rule**. Compute the **determinant** \(\det = ps - qr\). If it isn’t 0, then \(\mathbf w = \big( (s b_1 - q b_2)/\det, \; (p b_2 - r b_1)/\det \big)\). Cross-multiply, subtract, divide:

```python
xs, ys = [0, 1, 2, 3, 4, 5], [2, 10, 35, 70, 88, 95]
X, R = [(1, x) for x in xs], (0, 1)
A = [[sum(x[i] * x[j] for x in X) for j in R] for i in R]
b = [sum(y * x[i] for x, y in zip(X, ys)) for i in R]
det = A[0][0] * A[1][1] - A[0][1] * A[1][0]
w = [(A[1][1] * b[0] - A[0][1] * b[1]) / det,
     (A[0][0] * b[1] - A[1][0] * b[0]) / det]
res = [w[0] + w[1] * x - y for x, y in zip(xs, ys)]
grad = [2 * sum(r * x[i] for r, x in zip(res, X)) / len(X)
        for i in R]
mse = sum(r * r for r in res) / len(X)
print(A, b, det)
print([round(c, 3) for c in w], round(mse, 2))
print([round(g, 9) + 0 for g in grad])
```

It prints

```
[[6, 15], [15, 55]] [300, 1117] 105
[-2.429, 20.971] 50.25
[0.0, 0.0]
```
:::

So the line is \(\hat y = -2.429 + 20.971 x\) (the hat on \(\hat y\) marks a prediction). Each “free” adds about 21 points. The empirical risk is 50.25, down from your teammate’s 53, and both gradient entries are zero.

| \(x\) | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| \(y\) | 2 | 10 | 35 | 70 | 88 | 95 |
| line \(\hat y\) | −2.4 | 18.5 | 39.5 | 60.5 | 81.5 | 102.4 |
| miss \(\hat y - y\) | −4.4 | 8.5 | 4.5 | −9.5 | −6.5 | 7.4 |

[[diagram:least-squares]]

## The line nobody tried

The product manager’s second question is still open. Two zeros say that no tiny nudge helps. But what about a big jump, somewhere far away? A landscape can have a dip right here and a much deeper valley over the hill.

Not this landscape. In the lab, move a slider and read the line that starts “last move”: the old risk, plus the gradient’s share, plus the average squared change in prediction, comes to the new risk. Not roughly: the two are equal. Here’s why. Write \(\boldsymbol\Delta\) (capital delta) for **any** change to the weights, big or small:

::: formula
\[ \part{new}{L_S(\mathbf w + \boldsymbol\Delta)} = \part{old}{L_S(\mathbf w)} + \part{slope}{\langle \nabla L_S(\mathbf w), \boldsymbol\Delta \rangle} + \part{square}{\frac1m \sum_{i=1}^m \langle \boldsymbol\Delta, \mathbf x_i \rangle^2} \]

```python
X = [(1, x) for x in range(6)]
ys = [2, 10, 35, 70, 88, 95]
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
L = lambda w: sum((dot(w, x) - y) ** 2 for x, y in zip(X, ys)) / 6
w, D = (0, 20), (0, 1)
<<old|old = L(w)>>
g = [sum(2 * (dot(w, x) - y) * x[j] for x, y in zip(X, ys)) / 6
     for j in (0, 1)]
<<slope|slope = dot(g, D)>>
<<square|square = sum(dot(D, x) ** 2 for x in X) / 6>>
<<new|new = L((w[0] + D[0], w[1] + D[1]))>>
print(round(old, 3), round(slope, 3), round(square, 3))
print(round(old + slope + square, 3), round(new, 3))
```

```text
53.0 -5.667 9.167
56.5 56.5
```

- old: The risk where you stand.
  Here: the teammate’s line, 53.
- slope: The gradient times the step, entry by entry. It’s what the two nudge rules of this lesson had in front.
  Here: the step raises the slope by 1, and the second entry is \(-5.667\).
- square: \(\langle \boldsymbol\Delta, \mathbf x_i \rangle\) is how much the step changes the prediction for message \(i\). Square and average.
  Here: the predictions change by 0, 1, 2, 3, 4, 5, and the average of the squares is \(55/6 = 9.167\).
- new: The risk after the step.
  Here: \(53 - 5.667 + 9.167 = 56.5\).
- all: The new risk is the old risk, plus the gradient times the step, plus the average squared change in prediction.
  Here: exact, not an approximation.
:::

::: steps
On one message, call the old miss \(e\) and the change in its prediction \(c = \langle \boldsymbol\Delta, \mathbf x_i \rangle\). The new square is \((e + c)^2 = e^2 + 2ec + c^2\).
Why: the prediction is an inner product, so changing \(\mathbf w\) by \(\boldsymbol\Delta\) changes it by \(c\).

Average over the messages. The \(e^2\) give \(L_S(\mathbf w)\), and the \(2ec\) give \(\langle \nabla L_S(\mathbf w), \boldsymbol\Delta \rangle\).
Why: that is the gradient formula, read with \(\boldsymbol\Delta\) on the side.

What is left, the average of the \(c^2\), is never negative.
Why: a square never is.
:::

Look what happens when the gradient is zero. The middle piece vanishes, whatever \(\boldsymbol\Delta\) is, and all that any step can do is **add** an average of squares. No step goes down. Not a tiny one, not an enormous one.

**Theorem (a zero gradient is a certificate).** For every training sequence \(S\), the weights \(\mathbf w\) have the smallest empirical risk of all weights exactly when \(\nabla L_S(\mathbf w) = \mathbf 0\), that is, when \(A \mathbf w = \mathbf b\).

*Proof.* If the gradient is zero, the identity says \(L_S(\mathbf w + \boldsymbol\Delta) \ge L_S(\mathbf w)\) for every \(\boldsymbol\Delta\). If it isn’t zero, call it \(\mathbf g\) and step a little against it, \(\boldsymbol\Delta = -\eta \mathbf g\) for a small positive number \(\eta\) (eta). The risk changes by \(-\eta \|\mathbf g\|^2 + \eta^2 \cdot \tfrac1m \sum_i \langle \mathbf g, \mathbf x_i \rangle^2\). For small enough \(\eta\) the first piece wins, so the risk goes down, and \(\mathbf w\) was not the best. \(\blacksquare\)

So ERM for least squares is exactly solving \(A \mathbf w = \mathbf b\). Your line with two zeros beats the hundred-and-first setting, the millionth, and every one nobody will ever type in.

::: romanesco
Read the small print of this certificate. It says no line has a lower empirical risk **on these labelled messages**. About next week’s mail it says nothing at all.
:::

## Two words that travel together

Marketing has templates that always pair “free” with “gift”, so every message has the same count of both. Take three of them, with counts 1, 2 and 3 and junk scores 10, 35 and 70 (no constant 1 this time, to keep the numbers small). The weights are now \(w_1\) on “free” and \(w_2\) on “gift”. Then \(A = \begin{pmatrix} 14 & 14 \\ 14 & 14 \end{pmatrix}\) and \(\mathbf b = (290, 290)\).

Try to solve it as before: subtract one equation from the other, and you get \(0 = 0\). Are you stuck?

Read the two equations. Both say \(14 w_1 + 14 w_2 = 290\). Only the **sum** matters, which makes sense: the two words can’t be told apart. Split it evenly, \((10.357, 10.357)\), or give everything to “free”, \((20.714, 0)\). Both solve the system, both have a zero gradient, both are certified, with the same risk of 72.619. The theorem never asked for only one solution.

When a matrix can’t be undone, as here, we say \(A\) is **singular**. A singular system might have had no solution at all, but this kind always has one, for every training sequence. The proof is in the fold, together with a way to compute a solution for any number of words.

::: cauliflower
Skip the fold the first time. “Any solution of \(A \mathbf w = \mathbf b\) is certified” is all the rest of this lesson needs.
:::

::: fold When A can’t be inverted: the pseudo-inverse, and why a solution always exists
**Two special directions.** Look at what the twins’ \(A\) does. It sends \((1, 1)\) to \((28, 28)\), the same direction stretched by 28, and it sends \((1, -1)\) to \((0, 0)\), squashed to nothing. A direction that \(A\) only stretches is an **eigenvector**, and the stretch factor is its **eigenvalue**: 28 for \((1, 1)\), 0 for \((1, -1)\). The eigenvalue 0 is why \(A\) can’t be undone: it flattens a whole direction. The way out is to undo \(A\) along the directions it stretches and leave the flattened one alone.

**The one fact we borrow.** The **spectral theorem** of linear algebra says that a real symmetric matrix (one equal to its own transpose) can be written \(A = V D V^\top\). Here \(D\) is **diagonal** (zero everywhere off the main diagonal) and holds the eigenvalues, and \(V\) is **orthonormal**: its columns \(\mathbf v_1, \dots, \mathbf v_d\) are eigenvectors of length 1, mutually perpendicular, so \(V^\top V\) is the identity \(I\), the matrix that changes nothing. Read \(V D V^\top\) from right to left: measure how much of a vector lies along each eigenvector, stretch each amount by its eigenvalue, put the pieces back together. For the twins, \(\mathbf v_1 = (1, 1)/\sqrt 2\), \(\mathbf v_2 = (1, -1)/\sqrt 2\), and \(D\) has 28 and 0. Our \(A\) is symmetric because each \(\mathbf x_i \mathbf x_i^\top\) is.

**The pseudo-inverse.** Let \(D^+\) be the diagonal matrix with \(D^+_{i,i} = 1/D_{i,i}\) where \(D_{i,i} \ne 0\), and \(D^+_{i,i} = 0\) otherwise.

::: formula
\[ \part{what}{\hat{\mathbf w}} = \part{plus}{A^+} \mathbf b, \qquad \part{plus}{A^+} = \part{back}{V} \part{inv}{D^+} \part{out}{V^\top} \]

```python
r = 2 ** -0.5
V = [[r, r], [r, -r]]
<<inv|D_plus = [1 / 28, 0]>>
<<plus|A_plus = [[sum(<<back|V[i][k]>> * D_plus[k] * <<out|V[j][k]>>
               for k in (0, 1)) for j in (0, 1)] for i in (0, 1)]>>
b = [290, 290]
<<what|w_hat = [sum(a * c for a, c in zip(row, b)) for row in A_plus]>>
print([[round(56 * a, 6) for a in row] for row in A_plus])
print([round(c, 3) for c in w_hat])
```

```text
[[1.0, 1.0], [1.0, 1.0]]
[10.357, 10.357]
```

- out: Measure how much of a vector lies along each eigenvector.
  Here: the columns of \(V\) are the even direction and the uneven one.
- inv: Divide each amount by its eigenvalue, and set it to 0 where the eigenvalue is 0.
  Here: \(1/28\) and \(0\).
- back: Put the pieces back together.
  Here: the same \(V\).
- plus: The three together are the **pseudo-inverse** of \(A\).
  Here: \(56 A^+\) is the table of ones, so \(A^+ = \tfrac1{56} \begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}\).
- what: The weights it produces, marked with a hat.
  Here: \((580/56, 580/56) \approx (10.357, 10.357)\), the even split.
- all: Undo \(A\) along every direction it stretches, and ignore the direction it flattens.
  Here: the even split of the twin weights.
:::

**Claim.** \(A \hat{\mathbf w} = \mathbf b\), for every training sequence. So a solution always exists.

*Proof.* Using \(V^\top V = I\),

\[ A \hat{\mathbf w} = V D V^\top V D^+ V^\top \mathbf b = V D D^+ V^\top \mathbf b = \sum_{i \,:\, D_{i,i} \ne 0} \mathbf v_i \mathbf v_i^\top \mathbf b, \]
Tip: Multiplying \(A\) by the proposed solution leaves only the parts of \(\mathbf b\) that point along the directions \(A\) stretches.
Formal: Uses \(V^\top V = I\).

because \(D D^+\) has a 1 where \(D_{i,i} \ne 0\) and a 0 elsewhere (the colon under the \(\sum\) reads “such that”). So applying \(A\) after \(A^+\) keeps the part of \(\mathbf b\) along the stretched directions and drops the rest. The **span** of some vectors is every combination of them with real weights. The right-hand side is the orthogonal projection of \(\mathbf b\) onto \(U = \operatorname{span}\{ \mathbf v_i : D_{i,i} \ne 0 \}\), the closest point to \(\mathbf b\) in \(U\), and a projection leaves a vector of \(U\) unchanged: if \(\mathbf b = \sum_k c_k \mathbf v_k\) over those \(k\), then \(\mathbf v_i^\top \mathbf b = c_i\) by orthonormality. So it is enough to show \(\mathbf b \in U\), in three steps.

*(a) \(U\) is the range of \(A\)*, the set \(\{ A \mathbf v \}\). Indeed \(A \mathbf v = \sum_i D_{i,i} \mathbf v_i \langle \mathbf v_i, \mathbf v \rangle\) only involves the \(\mathbf v_i\) with \(D_{i,i} \ne 0\), and each such \(\mathbf v_i = A (\mathbf v_i / D_{i,i})\) is in the range.

*(b) The range of \(A\) is the span of the messages \(\mathbf x_1, \dots, \mathbf x_m\).* One direction: \(A \mathbf v = \sum_i \mathbf x_i \langle \mathbf x_i, \mathbf v \rangle\) is a combination of messages. For the other, look at the **null space**, the vectors with \(A \mathbf v = \mathbf 0\). For such \(\mathbf v\), \(0 = \langle \mathbf v, A \mathbf v \rangle = \sum_i \langle \mathbf x_i, \mathbf v \rangle^2\), so \(\mathbf v\) is perpendicular to every message. And since \(A\) is symmetric, \(\langle \mathbf v, A \mathbf u \rangle = \langle A \mathbf v, \mathbf u \rangle\) for all \(\mathbf u\), and the null space is exactly the set of vectors perpendicular to the range: if \(A \mathbf v = \mathbf 0\), every \(\langle \mathbf v, A \mathbf u \rangle\) is 0, and if \(\mathbf v\) is perpendicular to the range, then \(\|A \mathbf v\|^2 = \langle \mathbf v, A (A \mathbf v) \rangle = 0\). So every message is perpendicular to every vector that is perpendicular to the range, which in finite dimensions means that every message lies in the range.

*(c) \(\mathbf b = \sum_i y_i \mathbf x_i\) is a combination of messages*, so by (b) and (a) it lies in \(U\). \(\blacksquare\)

**The claim on the twins.** \(\mathbf v_1\) is the only direction that survives, and \(\mathbf v_1 \mathbf v_1^\top \mathbf b = (290, 290)\): all of \(\mathbf b\), nothing dropped. This program compares \(\hat{\mathbf w}\) with the weights that put everything on “free”:

```python
cs, ys = [1, 2, 3], [10, 35, 70]
X, R = [(c, c) for c in cs], (0, 1)
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
A = [[sum(x[i] * x[j] for x in X) for j in R] for i in R]
b = [sum(y * x[i] for x, y in zip(X, ys)) for i in R]
s = A[0][0]
A_plus = [[1 / (4 * s)] * 2, [1 / (4 * s)] * 2]
w_hat, w_other = [dot(row, b) for row in A_plus], [b[0] / s, 0]
L = lambda w: sum((dot(w, x) - y) ** 2 for x, y in zip(X, ys)) / 3
print(A, b, A[0][0] * A[1][1] - A[0][1] * A[1][0])
for w in (w_hat, w_other):
    Aw = [round(dot(row, w), 6) for row in A]
    print([round(c, 3) for c in w], Aw, round(L(w), 3))
```

It prints

```
[[14, 14], [14, 14]] [290, 290] 0
[10.357, 10.357] [290.0, 290.0] 72.619
[20.714, 0] [290.0, 290.0] 72.619
```

When \(A\) is singular the minimizer is not unique, and \(A^+\) picks one.
:::

## Fix the bug

You can now answer both questions. A better line than your teammate’s exists: solve \(A \mathbf w = \mathbf b\). And no line beats yours on those messages: its gradient is zero. Hers fails the check, with gradient \((0, -5.667)\). The second entry says that raising the slope lowers the risk.

The product manager likes this so much that three more teams want a score, and she’ll sign off only on certified weights.

[[lab-act2]]

## Recap

::: recap
- Regression predicts a number. With the square loss, the empirical risk is the average squared miss.
- Least squares is ERM for that: solve \(A \mathbf w = \mathbf b\). Any solution is certified, and one always exists, even when \(A\) is singular.
- A zero gradient is a certificate, because every step \(\boldsymbol\Delta\) then adds an average of squares. It speaks about the labelled messages, not about new mail.
:::

## The next bug

The product manager signs off, the junk score is live, and you’re about to close the laptop when your teammate turns her screen toward you. “I’ve got a pull request.”

It’s full of rules that look at one word and one threshold each: “two or more ‘free’s means junk”. “Your halfspace is fine,” she says, “but these are absurdly cheap. One sorted pass per word finds the best one. Each is barely better than a coin, sure. So train a few hundred, make each one pay attention to the messages the others got wrong, and **let them vote**.”

Can a crowd of weak rules, each only slightly better than guessing, add up to a strong one? That’s the next lesson.

## The line has bad manners

Her pull request can wait until morning. This lesson has a second name to earn, and your shiny certified line has a confession to make. Your line is the best line, and it still predicts \(-2.4\%\) junk for a message with no “free” and 102.4% for one with five. Going left to right, it runs below the scores, then above two of them, then below two, then above: it cuts straight across an S. Two fixes: bend the line, or squash it.

**One fix is to bend it.** Turn each count \(x\) into the list \(\psi(x) = (1, x, x^2, x^3)\) (psi) and run least squares on those lists. A **polynomial** \(a_0 + a_1 x + a_2 x^2 + a_3 x^3\) is a weighted sum of the powers of \(x\), so its weights solve \(A \mathbf w = \mathbf b\) like any others, and the certificate holds as it stands. On the six messages, the cubic \(1.75 - 4.12x + 14.76x^2 - 2.05x^3\) cuts the empirical risk from 50.25 to 2.86.

[[diagram:polynomial]]

So why stop at three?

::: talk
**Perfect Fit:** Give me degree 5. Six weights, six messages, I go through every one of them. Empirical risk zero.

**Zero Gradient:** Correct, and I’d sign it. No polynomial of degree 5 does better on these six.

**Perfect Fit:** So I’m the best there is.

**Zero Gradient:** The best on these six. You’d also go through all six if someone had typed their scores at random.

**Perfect Fit:** And what’s wrong with that?

**Zero Gradient:** Ask what you’d say about a message with six “free”s. My certificate is silent about it, and so is your zero.
:::

That’s lesson 2’s warning about a class that’s too rich, wearing new clothes.

::: fold Polynomial regression, written out, with code
A one-dimensional polynomial of degree \(n\) is \(p(x) = a_0 + a_1 x + a_2 x^2 + \dots + a_n x^n\), named by its coefficient vector \(\mathbf a = (a_0, \dots, a_n)\). The class of **polynomial regression** predictors of degree \(n\) is \(\mathcal H^n_{\text{poly}} = \{ x \mapsto p(x) \}\), every such polynomial, with \(\mathcal X = \mathcal Y = \mathbb R\). With \(\psi(x) = (1, x, x^2, \dots, x^n)\), a map from \(\mathbb R\) to \(\mathbb R^{n+1}\),

\[ p(x) = \langle \mathbf a, \psi(x) \rangle. \]
Tip: A polynomial is a weighted sum of the powers of \(x\), so it is a linear predictor on the list of those powers.

So turn each example \((x_i, y_i)\) into \((\psi(x_i), y_i)\), run least squares, and the weights that come out are the coefficients.

```python
xs, ys = [0, 1, 2, 3, 4, 5], [2, 10, 35, 70, 88, 95]
dot = lambda u, v: sum(p * q for p, q in zip(u, v))
def solve(M):
    n = len(M)
    for c in range(n):
        for r in set(range(n)) - {c}:
            f = M[r][c] / M[c][c]
            M[r] = [a - f * q for a, q in zip(M[r], M[c])]
    return [M[i][n] / M[i][i] for i in range(n)]
for n in (1, 3):
    P = [[x ** k for k in range(n + 1)] for x in xs]
    col = lambda i: [p[i] for p in P]
    M = [[dot(col(i), col(j)) for j in range(n + 1)]
         + [dot(col(i), ys)] for i in range(n + 1)]
    a = solve(M)
    e = [dot(a, p) - y for p, y in zip(P, ys)]
    print(n, [round(c, 2) for c in a], round(dot(e, e) / 6, 2))
    print([round(dot(a, p), 1) for p in P])
```

It prints

```
1 [-2.43, 20.97] 50.25
[-2.4, 18.5, 39.5, 60.5, 81.5, 102.4]
3 [1.75, -4.12, 14.76, -2.05] 2.86
[1.7, 10.3, 36.2, 67.0, 90.4, 94.3]
```

`solve` is Gauss–Jordan elimination on the table \(A\) with \(\mathbf b\) glued on as a last column. It skips row swaps, which is safe here because these \(A\) have positive pivots.
:::

## A probability, not a verdict

The other fix is to squash it, and it comes with a customer. The inbox designers have their own request: grey out the messages that are **probably** junk, and show the confidence on hover. A halfspace says \(+1\) or \(-1\), just as firmly for a score of 0.001 as for a score of 5. Can a linear learner say “junk, with probability 0.73”?

For this we’re back to the labels of lesson 9a, \(+1\) for junk and \(-1\) for keep, and to its filter, which weighs two counts, “free” and “meeting”, with \(\mathbf w = (-1, 2, -2)\), bias term first. Message A, “FREE gift, FREE delivery, FREE”, scores 5. Message B, a sales pitch for a free trial and a meeting, has two “free”s and one “meeting” and scores 1. The empty message scores \(-1\).

We want to feed a score \(z\) into a function and get back a number between 0 and 1: near 1 for big positive scores, near 0 for big negative ones, and exactly one half at 0, where the halfspace can’t decide. The S-shaped function for the job is the **logistic function**, also called the sigmoid:

::: formula
\[ \part{phi}{\varphi_{\text{sig}}(z)} = \part{over}{\frac{1}{\part{bottom}{1 + \part{exp}{\exp(\part{neg}{-z})}}}} \]

```python
import math

z = 1
<<neg|flipped = -z>>
<<exp|e = math.exp(flipped)>>
<<bottom|bottom = 1 + e>>
<<phi|p>> = <<over|1 / bottom>>
print(round(e, 3), round(bottom, 3), round(p, 3))
```

```text
0.368 1.368 0.731
```

- neg: Flip the sign of the score.
  Here: message B, \(z = 1\), gives \(-1\).
- exp: \(\exp(u)\) is \(e^u\), with \(e \approx 2.718\). It’s huge for big positive \(u\) and tiny for big negative \(u\).
  Here: \(e^{-1} \approx 0.368\).
- bottom: Add 1, so the bottom is always bigger than 1.
  Here: 1.368.
- over: One over the bottom, always between 0 and 1.
  Here: \(1/1.368\).
- phi: The logistic function of the score.
  Here: 0.731.
- all: It squashes any score into a probability, and score 0 lands on one half.
  Here: the filter says B is junk with probability 0.731.
:::

At scores \(-3\), 0, 1 and 5 it gives 0.047, 0.5, 0.731 and 0.993. **Logistic regression** takes the hypothesis class \(H_{\text{sig}} = \varphi_{\text{sig}} \circ L_d\): score the message, then squash the score (the circle \(\circ\) means “then feed the answer to”). The number \(h_{\mathbf w}(\mathbf x) = \varphi_{\text{sig}}(\langle \mathbf w, \mathbf x \rangle)\) is read as the probability that the label is \(+1\). The 1 is inside \(\mathbf x\) again.

[[diagram:logistic]]

Far from score 0, the logistic hypothesis and the halfspace with the same weights agree. Near 0 the halfspace still says a flat \(\pm 1\), and the logistic one says “maybe”.

### What should a wrong probability cost?

If the label is \(+1\), we want \(h_{\mathbf w}(\mathbf x)\) large. If it’s \(-1\), we want \(1 - h_{\mathbf w}(\mathbf x)\) large, the probability left over for keep. It turns out that the leftover equals the logistic function of the *negated* score, \(1 - \varphi_{\text{sig}}(z) = \varphi_{\text{sig}}(-z)\). So for both labels, **the probability given to the true label is \(\varphi_{\text{sig}}(y \langle \mathbf w, \mathbf x \rangle)\)**, the logistic function of the signed score. One formula, thanks to the \(\pm 1\) labels once more. For B it gives 0.731 to junk and 0.269 to keep.

::: fold The one line of algebra behind it
\[ 1 - \frac{1}{1 + \exp(-z)} = \frac{\exp(-z)}{1 + \exp(-z)} = \frac{1}{1 + \exp(z)} \]
Tip: The probability left over after the logistic function of a score is the logistic function of the same score with its sign flipped.

The first step writes 1 as \((1 + \exp(-z))\) over itself and subtracts the tops. The second multiplies top and bottom by \(\exp(z)\).
:::

The less probability the true label gets, the more the hypothesis should pay. That’s the **logistic loss**:

::: formula
\[ \part{loss}{\ell(h_{\mathbf w}, (\mathbf x, y))} = \part{log}{\log} \Big( \part{one}{1 + \part{exp}{\exp \big( -\part{signed}{y \langle \mathbf w, \mathbf x \rangle} \big)}} \Big) \]

```python
import math

w, x, y = (-1, 2, -2), (1, 2, 1), 1
<<signed|z = y * sum(a * b for a, b in zip(w, x))>>
<<exp|e = math.exp(-z)>>
<<one|bottom = 1 + e>>
<<loss|cost>> = <<log|math.log(bottom)>>
print(z, round(bottom, 3), round(cost, 3))
```

```text
1 1.368 0.313
```

- signed: The signed score of lesson 9a, positive when the side is right.
  Here: B, with its 1 in front, scores \(+1\) and is junk, so 1.
- exp: Tiny when the signed score is large, huge when it’s very negative.
  Here: 0.368.
- one: The bottom of the probability given to the true label.
  Here: 1.368.
- log: \(\log\) is the natural logarithm, the inverse of \(\exp\).
  Here: \(\log 1.368 \approx 0.313\).
- loss: \(\ell\) names a loss. It takes a hypothesis and one labelled message.
  Here: B costs 0.313.
- all: The loss is minus the log of the probability that the hypothesis gave to the right answer, since that probability is one over the bottom.
  Here: \(-\log 0.731 = 0.313\).
:::

::: guess
A signed score of 0 is a shrug, 50:50, and costs \(\log 2 \approx 0.69\). A signed score of \(-3\) is a confident mistake, about 95% sure of the wrong answer. What does it cost?

- About 0.95, the probability of being wrong: The loss isn’t the probability of being wrong. It’s minus the log of the probability of being right.
- About 1.4, twice the shrug: It costs more than that. The log of a small probability grows fast.
+ About 3, more than four times the shrug: \(\log(1 + e^3) \approx 3.05\).
- Infinitely much: Only a hypothesis that gives the truth no chance at all would pay that, and \(\varphi_{\text{sig}}\) never reaches 0.

---

It costs 3.049. A message with signed score 5, like A, costs 0.007. **The loss punishes confidence in the wrong direction much more than hesitation.**
:::

Now run ERM with this loss. It picks the weights with the smallest average. There’s no \(A \mathbf w = \mathbf b\) to solve this time. A computer walks downhill from all zeros, a thousand small steps (the program is in the first fold below), and lands on \((-0.92, 1.38, -0.95)\). The code here compares that spot with knowing nothing:

::: formula
\[ \part{best}{\operatorname*{argmin}_{\mathbf w \in \mathbb R^d}} \; \part{avg}{\frac1m \sum_{i=1}^m} \part{loss}{\log \big( 1 + \exp(-y_i \langle \mathbf w, \mathbf x_i \rangle) \big)} \]

```python
import math

S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
     ((2, 1), -1), ((1, 2), 1)]
<<loss|loss = lambda w, x, y: math.log(1 + math.exp(
    -y * (w[0] + w[1] * x[0] + w[2] * x[1])))>>
<<avg|risk = lambda w: sum(loss(w, x, y) for x, y in S) / len(S)>>
cands = [(0, 0, 0), (-0.92, 1.38, -0.95)]
print([round(risk(w), 3) for w in cands])
<<best|print(min(cands, key=risk))>>
```

```text
[0.693, 0.483]
(-0.92, 1.38, -0.95)
```

- loss: What one labelled message costs under the weights \(\mathbf w\).
  Here: with all weights 0, every message is a shrug and costs 0.693.
- avg: The average over the \(m\) messages, the logistic risk.
  Here: ten messages, lesson 9a’s eight and two more that contradict two of them.
- best: \(\operatorname{argmin}\) returns the weights that reach the smallest value, where \(\min\) would return the value.
  Here: the code only compares two candidates. The real argmin looks at all weights.
- all: Find the weights with the smallest average logistic loss.
  Here: the second candidate is where the thousand steps ended.
:::

::: fold How those weights are found: gradient descent
No formula like \(A \mathbf w = \mathbf b\) solves this one. Instead, start at \(\mathbf w = \mathbf 0\) and keep stepping against the gradient, which is **gradient descent** (later lessons study it properly). By the chain rule, and because the slope of \(\log(1 + e^{-z})\) is \(-\varphi_{\text{sig}}(-z)\) (worked out in the convexity fold below), the gradient is \(\frac1m \sum_i -y_i \mathbf x_i \, \varphi_{\text{sig}}(-y_i \langle \mathbf w, \mathbf x_i \rangle)\). Here \(\varphi_{\text{sig}}(-y_i \langle \mathbf w, \mathbf x_i \rangle)\) is the probability the current weights give to the **wrong** label. So each message pulls the weights toward its own label, harder the more they currently doubt it. At \(\mathbf w = \mathbf 0\) every doubt is one half, so junk message A contributes \(-\tfrac12 (1, 3, 0)\) before averaging, and the step moves the weights toward A by \(\tfrac{1}{2m}\) of its vector: a soft Perceptron update. In the code `g` is the gradient and the step size is 1.

```python
import math

S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
     ((2, 1), -1), ((1, 2), 1)]
X, Y = [(1,) + x for x, _ in S], [y for _, y in S]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
sigma = lambda z: 1 / (1 + math.exp(-z))
risk = lambda w: sum(math.log(1 + math.exp(-y * dot(w, x)))
                     for x, y in zip(X, Y)) / len(X)
w = [0.0, 0.0, 0.0]
for step in range(1000):
    g = [sum(-y * x[j] * sigma(-y * dot(w, x))
             for x, y in zip(X, Y)) / len(X) for j in range(3)]
    w = [wj - gj for wj, gj in zip(w, g)]
print(round(risk([0, 0, 0]), 3), round(risk(w), 3))
print([round(c, 2) for c in w])
print([round(sigma(dot(w, x)), 2) for x in X])
```

It prints

```
0.693 0.483
[-0.92, 1.38, -0.95]
[0.96, 0.71, 0.94, 0.61, 0.19, 0.13, 0.27, 0.28, 0.71, 0.19]
```

The risk falls from \(\log 2\) to 0.483. The weights tell the halfspace’s story (a negative bias term, “free” pushes up, “meeting” pushes down), and every message gets a probability.
:::

Two of those ten messages are troublemakers. A second message with B’s counts, two “free”s and one “meeting”, was marked keep. And one with E’s counts, one “free” and two “meeting”s, was marked junk. Same counts, both labels: no halfspace can be right on all ten. The logistic fit doesn’t care. It gives message A 0.96, the empty message 0.28, and the two disputed pairs of counts 0.71 and 0.19. Not a flat verdict but a leaning, which is something the designers can grey out.

**Good news: this one is easy to solve.** The average logistic loss is a **convex** function of the weights. Picture the loss as a curve over the signed score and pick two points on it: score \(-3\) with loss 3.049, and score 1 with loss 0.313. Join them with a straight stick. Halfway, at score \(-1\), the curve sits at 1.313 and the stick at 1.681. A curve that never rises above any such stick is convex.

A bowl like that has no false bottoms, so standard methods can solve the problem efficiently. And unlike the Perceptron, they don’t need the data to be separable. (Separable data is the odd case, in fact. If some halfspace gets every message right, making its weights longer always shaves off a little more loss, so there is no smallest. You stop when the loss is small enough.)

::: fold Convexity: the definition, and why the logistic risk has it
In symbols, the stick picture says:

::: formula
\[ \part{mid}{f(\theta \mathbf u + (1 - \theta) \mathbf v)} \le \part{chord}{\theta f(\mathbf u) + (1 - \theta) f(\mathbf v)} \]

```python
import math

f = lambda z: math.log(1 + math.exp(-z))
u, v, theta = -3, 1, 0.5
<<mid|mid = f(theta * u + (1 - theta) * v)>>
<<chord|chord = theta * f(u) + (1 - theta) * f(v)>>
print(round(mid, 3), round(chord, 3), mid <= chord)
```

```text
1.313 1.681 True
```

- mid: Mix two points with weights \(\theta\) (theta, between 0 and 1) and \(1 - \theta\), then evaluate \(f\).
  Here: halfway between \(-3\) and 1 is \(-1\), where the loss is 1.313.
- chord: Evaluate \(f\) at both ends, then mix the two values the same way. That is the height of the stick.
  Here: \((3.049 + 0.313)/2 = 1.681\).
- all: A function is convex when this holds for all \(\mathbf u\), \(\mathbf v\) and \(\theta\): the chord lies on or above the graph.
  Here: one pair of points, an example and not yet a proof.
:::

Let \(g(z) = \log(1 + e^{-z})\). Write \(g'\) for its slope and \(g''\) for how fast the slope changes.

::: steps
The slope is \(g'(z) = -e^{-z}/(1 + e^{-z}) = -1/(e^z + 1) = -\varphi_{\text{sig}}(-z)\).
Why: the slope of \(\log u\) is \(1/u\) times the slope of \(u\), then multiply top and bottom by \(e^z\).

The logistic function’s own slope is \(\varphi_{\text{sig}}'(z) = e^{-z}/(1 + e^{-z})^2 = \varphi_{\text{sig}}(z) \, \varphi_{\text{sig}}(-z)\).
Why: the same two rules.

So \(g''(z) = \varphi_{\text{sig}}(z) \, \varphi_{\text{sig}}(-z) > 0\), and \(g\) is convex.
Why: a function of one variable whose second derivative is never negative is convex.

One term of the risk is \(g\) applied to \(z_i(\mathbf w) = y_i \langle \mathbf w, \mathbf x_i \rangle\), which is linear in \(\mathbf w\): \(z_i(\theta \mathbf u + (1 - \theta) \mathbf v) = \theta z_i(\mathbf u) + (1 - \theta) z_i(\mathbf v)\). So each term is convex in \(\mathbf w\).
Why: mixing the weights mixes the scores the same way, and then \(g\)’s chord inequality applies.

The risk is convex.
Why: an average of convex functions is convex.
:::

At \(z = 1\) the formula says \(g'' = 0.731 \cdot 0.269 \approx 0.197\). Measuring the change of slope over steps of a thousandth agrees:

```python
import math

g = lambda z: math.log(1 + math.exp(-z))
sigma = lambda z: 1 / (1 + math.exp(-z))
z, h = 1, 1e-3
numeric = (g(z + h) - 2 * g(z) + g(z - h)) / h ** 2
print(round(numeric, 3), round(sigma(z) * sigma(-z), 3))
```

It prints `0.197 0.197`.
:::

::: fold The same weights make your data most probable
Suppose the labels really were drawn by the logistic model: a message \(\mathbf x\) is junk with probability \(\mathbb P[y = +1 \mid \mathbf x] = \varphi_{\text{sig}}(\langle \mathbf w, \mathbf x \rangle)\), where the bar reads “given”. Then the label you observed has probability \(\varphi_{\text{sig}}(y \langle \mathbf w, \mathbf x \rangle)\) in both cases.

::: steps
The probability of the whole training sequence is \(\prod_i \varphi_{\text{sig}}(y_i \langle \mathbf w, \mathbf x_i \rangle)\), where \(\prod_i\) is like \(\sum_i\) but multiplies.
Why: the examples are independent, so their probabilities multiply.

Its negative logarithm is \(\sum_i \log(1 + \exp(-y_i \langle \mathbf w, \mathbf x_i \rangle))\).
Why: \(\log(ab) = \log a + \log b\) turns the product into a sum.

That sum is \(m\) times the logistic risk. So the weights with the smallest risk are the weights under which the data is most probable.
Why: \(-\log\) falls as the probability rises.
:::

Choosing weights this way is called **maximum likelihood**, and it gets a lesson of its own later on. On lesson 9a’s eight messages:

```python
import math

S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1)]
w = (-1, 2, -2)
sigma = lambda z: 1 / (1 + math.exp(-z))
z = [y * (w[0] + w[1] * x[0] + w[2] * x[1]) for x, y in S]
like = math.prod(sigma(zi) for zi in z)
risk = sum(math.log(1 + math.exp(-zi)) for zi in z) / len(S)
print([round(sigma(zi), 3) for zi in z])
print(round(like, 4), round(-math.log(like), 4))
print(round(len(S) * risk, 4))
```

It prints

```
[0.993, 0.731, 0.953, 0.731, 0.953, 0.953, 0.953, 0.731]
0.3195 1.1408
1.1408
```
:::

So your line has two ways out of its bad manners. Bend it, and it’s still least squares, on the powers \(\psi(x)\), where a perfect fit with a rich class promises nothing. Squash it, and you get a probability, a loss that is minus the log of the probability of the truth, and a convex risk.

## Still not tired?

What follows is extra, in any order.

### Concept check

Write an answer with a reason before you open one.

**1. Without refitting.** The fitted line has gradient zero and risk 50.25, and \(A = \begin{pmatrix} 6 & 15 \\ 15 & 55 \end{pmatrix}\). Without looking at the scores again, find the risk of the line whose bias term is 1 larger, and of the line whose slope is 1 larger. Why is \(A\) all you need?

::: fold Check your answer to question 1
The gradient is zero, so a step \(\boldsymbol\Delta\) adds only \(\frac1m \sum_i \langle \boldsymbol\Delta, \mathbf x_i \rangle^2\). That sum equals \(\boldsymbol\Delta^\top A \boldsymbol\Delta\), since \(A\) is the sum of the tables \(\mathbf x_i \mathbf x_i^\top\). For \(\boldsymbol\Delta = (1, 0)\) it is 6, so the risk is \(50.25 + 6/6 = 51.25\). For \(\boldsymbol\Delta = (0, 1)\) it is 55, so the risk is \(50.248 + 55/6 \approx 59.41\). The scores only enter through the zero gradient.
:::

**2. A ceiling on mistakes.** The 0-1 loss of a signed score \(z\) is 1 when \(z \le 0\) and 0 otherwise. Show that \(\log(1 + e^{-z}) / \log 2\) is at least the 0-1 loss for every \(z\). What does that tell you about weights whose average logistic loss on the training sequence is 0.1?

::: fold Check your answer to question 2
If \(z \le 0\), then \(e^{-z} \ge 1\), so \(\log(1 + e^{-z}) \ge \log 2\) and the ratio is at least 1. If \(z > 0\), the ratio is positive and the 0-1 loss is 0. Average over the training sequence: the share of training mistakes is at most \(0.1 / \log 2 \approx 0.144\). So the halfspace with those weights gets under 14.5% of the training messages wrong.
:::

**3. Which of the twins’ solutions?** Every \((w_1, w_2)\) with \(w_1 + w_2 = 290/14\) solves the twins’ system. Which one does \(A^+ \mathbf b\) pick, and what makes it special? Use step (b) of the proof in the pseudo-inverse fold: what is the null space of this \(A\)?

::: fold Check your answer to question 3
It picks the even split \((10.357, 10.357)\). The null space is the multiples of \((1, -1)\), and every message \((c, c)\) is perpendicular to them. All solutions differ by a null-space vector, and \(A^+ \mathbf b\) is the one with no part along it, so it is the shortest solution: length 14.647, against 20.714 for \((20.714, 0)\).
:::

### A problem to chew on

**Problem 1 (absolute loss as a linear program).** A **linear program** makes a weighted sum of unknowns as large as possible subject to “at least” conditions (lesson 9a). Show how to cast ERM for linear regression with the absolute loss, \(\min_{\mathbf w} \sum_{i=1}^m |\langle \mathbf w, \mathbf x_i \rangle - y_i|\), as one. Start by proving that for any real \(c\), \(|c|\) is the smallest \(a \ge 0\) with \(c \le a\) and \(c \ge -a\).

::: fold A first hint
Give every example its own new unknown \(s_i\), meant to end up equal to its miss without the sign. Which two linear conditions force \(s_i\) to be at least that large?
:::

::: fold Check your linear program
For the start: \(c \le a\) and \(-c \le a\) say exactly \(a \ge |c|\), and \(a = |c|\) is allowed. So introduce \(s_1, \dots, s_m\) and require, for every \(i\),

\[ s_i - \langle \mathbf w, \mathbf x_i \rangle \ge -y_i, \qquad s_i + \langle \mathbf w, \mathbf x_i \rangle \ge y_i. \]
Tip: The two conditions together force each \(s_i\) to be at least as large as the size of the miss on example \(i\).

Then maximize \(-\sum_i s_i\) over \((\mathbf w, \mathbf s) \in \mathbb R^{d+m}\). The two conditions say \(s_i \ge |\langle \mathbf w, \mathbf x_i \rangle - y_i|\), and at the optimum each \(s_i\) is pushed down until it is equal, or the sum could still shrink.
:::

### How many labelled messages does this take?

Lesson 6a doesn’t say: the VC dimension is defined for classes with two labels. One honest route is the discretization trick of lesson 4. If every weight and the bias term are stored as 64-bit floats, the class is finite, with at most \(2^{64(d+1)}\) members, and the finite-class bounds apply, as long as the loss is bounded (scores between 0 and 100, with predictions clipped to that range, would do). Later lessons have sharper tools for regression.

### The algorithms and their cost

::: fold Pseudocode and what it costs
```
LeastSquares(S):
  A ← d × d zero matrix;  b ← zero vector in R^d
  for i = 1..m:
    A ← A + x_i x_iᵀ
    b ← b + y_i · x_i
  if A is invertible: return w = solve(A, b)
  else:               return w = A⁺ b

PolynomialRegression(S, n):
  ψ(x) = (1, x, ..., x^n)
  S' ← ((ψ(x_1), y_1), ..., (ψ(x_m), y_m))
  a ← LeastSquares(S')
  return p(x) = ⟨a, ψ(x)⟩

LogisticRegression(S, steps, η):
  w ← 0 in R^d
  repeat steps times:
    g ← (1/m) Σ_i  −y_i · x_i · φ_sig(−y_i ⟨w, x_i⟩)
    w ← w − η · g
  return h(x) = φ_sig(⟨w, x⟩)
```

**LeastSquares** spends \(O(md^2)\) time building \(A\) (each table has \(d^2\) entries) and \(O(md)\) building \(\mathbf b\), then \(O(d^3)\) solving the \(d \times d\) system by Gaussian elimination, or computing \(A^+\) from an eigendecomposition. Total \(O(md^2 + d^3)\) time and \(O(d^2)\) space, independent of \(m\), so you can stream the examples.

**PolynomialRegression** adds \(O(mn)\) to compute the powers, then runs least squares in dimension \(n + 1\): \(O(mn^2 + n^3)\).

**LogisticRegression** costs \(O(md)\) per gradient step and \(O(d)\) space. How many steps it needs, and how to choose the step size \(\eta\), is a question for later; the loop above is a preview.
:::

### Build it yourself

::: fold The starter file and four tasks
```python
import math

XS, YS = [0, 1, 2, 3, 4, 5], [2, 10, 35, 70, 88, 95]
S10 = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
       ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
       ((2, 1), -1), ((1, 2), 1)]

def solve(A, b): ...
def least_squares(X, y): ...
def poly_features(x, n): ...
def mse(w, X, y): ...
def logistic_risk(w, S): ...
def logistic_grad(w, S): ...
def fit_logistic(S, steps=1000, eta=1.0): ...

if __name__ == "__main__":
    L1 = [(1, x) for x in XS]
    w1 = least_squares(L1, YS)
    assert [round(c, 3) for c in w1] == [-2.429, 20.971]
    P3 = [poly_features(x, 3) for x in XS]
    assert round(mse(least_squares(P3, YS), P3, YS), 2) == 2.86
    P5 = [poly_features(x, 5) for x in XS]
    assert mse(least_squares(P5, YS), P5, YS) < 1e-6
    twins = [(c, c) for c in (1, 2, 3)]
    assert least_squares(twins, [10, 35, 70]) is None
    zero = (0, 0, 0)
    assert abs(logistic_risk(zero, S10) - math.log(2)) < 1e-12
    w = fit_logistic(S10)
    assert round(logistic_risk(w, S10), 3) == 0.483
    assert max(abs(g) for g in logistic_grad(w, S10)) < 1e-6
```

1. `solve` is Gaussian elimination with row swaps (pick the largest pivot); it returns `None` when a pivot is below `1e-9`. `least_squares` builds \(A\) and \(\mathbf b\) and calls it.
2. `poly_features(x, n)` returns \(\psi(x)\). The degree-5 fit has empirical risk essentially 0. Predict a message with six “free”s using the line, the cubic and the degree-5 polynomial. Which do you believe, and what does lesson 2 call the degree-5 behavior?
3. Extend `least_squares` to return \(A^+ \mathbf b\) for the `twins` data instead of `None`. For a \(2 \times 2\) symmetric matrix you can find the eigenvalues from the trace and determinant.
4. `logistic_risk` and `logistic_grad` take `w` with the bias term first and messages without the 1. Run `fit_logistic` on lesson 9a’s eight messages, the first eight of `S10`, for 100, 1,000 and 10,000 steps and print \(\|\mathbf w\|\) and the risk each time. What is happening, and why can’t it happen on `S10`?
:::

::: fold Check your results for tasks 2 to 4
**Task 2.** The line says 123.4, the cubic 66.3 and the degree-5 polynomial 183.0. None of the three has seen such a message. The line and the degree 5 even leave the range of a percentage, and the degree-5 behavior is **overfitting**: a perfect record on \(S\) and no reason to trust it elsewhere.

**Task 3.** When the determinant is 0 and the trace \(t = A_{11} + A_{22}\) is not, one eigenvalue is 0 and the other is \(t\), and \(A^+ = A / t^2\). For the twins that is \(A/784\), and \(A^+ \mathbf b = (10.357, 10.357)\).

**Task 4.** The length grows, 5.45, 10.41 and 16.05, while the risk falls, 0.045, 0.0059 and 0.0006. The eight messages are separable, so making the weights of a separator longer always lowers the loss: there is no minimizer. In `S10` two pairs carry both labels. Growing the weights would hurt one message of a pair, unless both pairs sit on the boundary, and the only weights that do that, multiples of \((3, -1, -1)\), get C or D wrong whichever way they point.
:::

### What people get wrong

**“A flat point might only be a local dip.”** For many losses, yes. For the square loss, no: at a zero gradient every step adds an average of squares, so every flat point is a global minimum.

**“The perfect fit is the best fit.”** A polynomial of degree 5 passes through any six points with different counts, whatever their scores are. That’s the memorizer’s trick from lesson 1.

**“A logistic probability of 0.71 means 71% of such messages are junk.”** Only if the data really follow the logistic model. The number is what the fitted hypothesis says. Whether it matches how often it happens (whether it is **calibrated**) is a separate question.
