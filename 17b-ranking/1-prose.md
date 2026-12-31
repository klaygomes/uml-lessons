# Ranking and Bipartite Ranking

## 98% right and useless

The folders ship, and Ana has one request left over from the first day: the messages that matter should sit on top of the inbox.

The team’s answer is one more yes/no filter, “is this important?”, with its yeses first. The report says **98% of its answers are right**. Then you read the fine print. Only 2% of messages are important, and the filter has learned to say no to every single one. It’s wrong 2% of the time, it finds nothing, and the inbox is sorted by nothing at all.

The team patches it. They retrain on a busier mail room, 100 messages a morning with about 15 important, and now the filter does say yes, two or three times a morning. Those go on top, and the rest follow in the order they arrived. The report is still cheerful: 87% right, where saying no to everything would get 85. But Ana reads five messages over her first coffee, and on an average morning only about **half** of those five matter. (These numbers come from the made-up mail of the lab at the end.)

So the filter gets a good grade for doing a bad job. Which means the grade is broken before the filter is. **How do you grade an order?** And once you can, how do you train for the part of it that somebody reads?

## Three messages, three pairs

Start small: three messages, and afterwards Ana tells you how much each one mattered.

| message | | how much it mattered | a ranker’s score |
|---|---|---|---|
| 1 | “The server is down” | 2 | 0.4 |
| 2 | “Team lunch on Friday” | 1 | −0.3 |
| 3 | “You won a cruise” | 0 | 0.9 |

A ranker gives each message a number, the **score**, and the inbox is the messages sorted by it, highest on top. This ranker reads: cruise, server, lunch. You already feel that’s bad. How bad?

To put a number on it, take the messages two at a time and ask: is the one that mattered more on top?

[[diagram:pairs]]

Server against lunch: yes. Server against cruise: no. Lunch against cruise: no. One pair of three stands the right way round, so this order is two thirds wrong.

::: pencil
A second ranker scores the same three messages 0.5, 0.8 and −1.0. Write down its inbox, then count the pairs that stand the wrong way round.

:::: answer Check your answer
Its inbox is lunch, server, cruise. Server and cruise are right, lunch and cruise are right, server and lunch are the wrong way round. One wrong pair of three, so it’s much better than the first ranker.
::::
:::

Here’s what you just graded, for a morning of any length.

**Definition (ranking hypothesis).** Let \(\mathcal X^*\) be the set of finite sequences of messages, of any length. A **ranking hypothesis** takes a sequence \(\bar{\mathbf x} = (\mathbf x_1, \dots, \mathbf x_r)\) and returns a vector \(\mathbf y' \in \mathbb R^r\) with one score per message; sorting by score, highest on top, gives the order.

An example to learn from is now a whole morning, \((\bar{\mathbf x}, \mathbf y)\): the inbox, and the true **relevance** \(y_i\) that your users gave each message. A loss compares the ranker’s scores \(\mathbf y'\) with \(\mathbf y\), and we write it \(\Delta(\mathbf y', \mathbf y)\). The grade you just computed by hand is called the **Kendall tau loss**.

::: formula
\[ \begin{aligned} &\part{loss}{\Delta(\mathbf y', \mathbf y)} = \part{share}{\frac{2}{r(r-1)}} \part{pairs}{\sum_{i=1}^{r-1} \sum_{j=i+1}^{r}} \\ &\quad \cdot\, \part{wrong}{\mathbb 1\big[} \part{said}{\operatorname{sign}(y'_i - y'_j)} \part{wrong}{\neq} \part{true}{\operatorname{sign}(y_i - y_j)} \part{wrong}{\big]}. \end{aligned} \]

```python
sign = lambda a: (a > 0) - (a < 0)
y, yp = (2, 1, 0), (0.4, -0.3, 0.9)
r = len(y)
bad = [<<wrong|int(<<said|sign(yp[i] - yp[j])>> != <<true|sign(y[i] - y[j])>>)>>
       <<pairs|for i in range(r) for j in range(i + 1, r)>>]
loss = <<share|2 / (r * (r - 1))>> * sum(bad)
print(bad, round(<<loss|loss>>, 3))
```

```text
[0, 1, 1] 0.667
```

- said: Which of messages \(i\) and \(j\) the ranker puts higher: \(+1\), \(-1\), or 0 for a tie.
  Here: for server and cruise, \(\operatorname{sign}(0.4 - 0.9) = -1\).
- true: The same question, answered by the true relevance.
  Here: \(\operatorname{sign}(2 - 0) = +1\).
- wrong: Lesson 1’s indicator: 1 when the two answers differ, 0 when they agree.
  Here: they differ, so this pair counts 1.
- pairs: The two sums visit every pair once, with \(i\) before \(j\).
  Here: the pairs (1, 2), (1, 3), (2, 3).
- share: There are \(r(r-1)/2\) pairs, so this turns the count into a fraction.
  Here: \(2 / 6\).
- loss: The fraction of pairs standing the wrong way round.
  Here: \(2/3\).
- all: Count the disagreements about who goes on top, and divide by the number of pairs.
  Here: `0.667`.
:::

Notice that \(\operatorname{sign}(0) = 0\): if two messages mattered equally and the ranker scores them differently, that counts as a disagreement too.

The pair count gives partial credit, which is the point.

::: fold The 0-1 ranking loss, written out, with position numbers
The bluntest grade, the **0-1 ranking loss**, is 1 unless the whole order is exactly right, so swapping your two least important messages costs as much as turning the inbox upside down. Nobody can learn from that.

To talk about an order without the scores, number the positions. Write \(\pi(\mathbf y)\) for the **permutation induced by** \(\mathbf y\): \(\pi(\mathbf y)_i\) is the position of \(y_i\) when the entries of \(\mathbf y\) are sorted in **increasing** order. So position \(r\) is the top of the inbox and position 1 the bottom. It looks upside down, and it pays off later, when a bigger position number should earn more. Equal scores keep their list order: the earlier message gets the smaller number.

Take \(\mathbf y = (2, 1, 6, -1, 0.5)\). Sorted, that’s \((-1, 0.5, 1, 2, 6)\). The score 2 sits fourth, 1 third, 6 fifth, \(-1\) first and 0.5 second, so \(\pi(\mathbf y) = (4, 3, 5, 1, 2)\), and message 3 is on top.

The **0-1 ranking loss** is then

\[ \Delta(\mathbf y', \mathbf y) = \mathbb 1[\pi(\mathbf y') \neq \pi(\mathbf y)]. \]
Tip: 1 if the two lists of positions differ anywhere at all, 0 if they are identical.

```python
def pi(y):
    order = sorted(range(len(y)), key=lambda i: y[i])
    return tuple(order.index(i) + 1 for i in range(len(y)))
print(pi((2, 1, 6, -1, 0.5)))
print(int(pi((0.4, -0.3, 0.9)) != pi((2, 1, 0))))
```

It prints `(4, 3, 5, 1, 2)`, then `1`.
:::

## Nobody reads message 200

Ana doesn’t hand out grades from 0 to 2. She stars a message or she doesn’t: important, \(y_i = +1\), or not, \(y_i = -1\). Ranking with labels like these, where the goal is to put the important ones first, is called **bipartite ranking**.

To turn scores into yes and no, draw a line. A **threshold** \(\theta\) flags the messages with \(\operatorname{sign}(y'_i - \theta) = +1\). (A score sitting exactly on the line counts as not flagged.) Here’s a morning of ten, three of them important, sorted by score:

| message | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| score | 2.1 | 1.4 | 0.9 | 0.3 | −0.2 | −0.4 | −0.8 | −1.0 | −1.5 | −2.2 |
| important | yes | no | yes | no | no | yes | no | no | no | no |

With \(\theta = 0\), messages 1 to 4 are flagged. Every message now falls in exactly one of four piles, and nearly every grade in this business is made from the four counts: \(a\), flagged and important; \(b\), flagged and not; \(c\), important and missed; \(d\), not important and left alone.

[[diagram:threshold]]


::: fold The four counts, written out
::: formula
\[ \begin{aligned} \part{a}{a} &= |\{i : \part{imp}{y_i = +1} \wedge \part{flag}{\operatorname{sign}(y'_i - \theta) = +1}\}|, \\ \part{b}{b} &= |\{i : \part{not}{y_i = -1} \wedge \operatorname{sign}(y'_i - \theta) = +1\}|, \\ \part{c}{c} &= |\{i : y_i = +1 \wedge \part{left}{\operatorname{sign}(y'_i - \theta) = -1}\}|, \\ \part{d}{d} &= |\{i : y_i = -1 \wedge \operatorname{sign}(y'_i - \theta) = -1\}|. \end{aligned} \]

```python
yp = [2.1, 1.4, 0.9, 0.3, -0.2, -0.4, -0.8, -1.0, -1.5, -2.2]
y = [1, -1, 1, -1, -1, 1, -1, -1, -1, -1]
flag = [<<flag|1 if s > 0 else -1>> for s in yp]
def count(label, said):
    return sum(t == label and f == said for t, f in zip(y, flag))
<<a|a = count(<<imp|1>>, 1)>>
<<b|b = count(<<not|-1>>, 1)>>
<<c|c = count(1, <<left|-1>>)>>
<<d|d = count(-1, -1)>>
print(a, b, c, d)
```

```text
2 2 1 5
```

- imp: “Message \(i\) is important.”
  Here: messages 1, 3 and 6.
- flag: “Its score is above the threshold.”
  Here: messages 1 to 4.
- a: The braces collect the messages where both are true (\(\wedge\) means “and”), and the bars count them.
  Here: messages 1 and 3, so 2.
- not: “Message \(i\) is not important.”
  Here: the other seven.
- b: Flagged for nothing.
  Here: messages 2 and 4.
- left: “Not flagged.”
  Here: messages 5 to 10.
- c: Important, and missed.
  Here: message 6.
- d: Correctly left alone.
  Here: messages 5, 7, 8, 9 and 10.
- all: Two yes/no questions about each message give four piles.
  Here: 2, 2, 1 and 5, which add up to 10.
:::
:::

Two grades you’ll use all the time. **Recall** (also called sensitivity), \(a/(a+c)\), is the share of the important messages that got flagged: here \(2/3\). **Precision**, \(a/(a+b)\), is the share of the flagged ones that are important: here \(1/2\).

And the one Ana cares about. **Precision at \(k\)** puts the line just under the \(k\)-th highest score, so that exactly the top \(k\) are flagged, and asks how many of those \(k\) are important. Above, precision at 3 is \(2/3\).

::: guess
Lower \(\theta\) from 0 just far enough to flag message 6, the important one at −0.4. What happens to precision?

- It goes up: You caught an important message, true. You didn’t catch it alone.
+ It doesn’t move: Yes. Message 5 comes in with it: 3 important out of 6 flagged, the same half as before.
- It goes down: Lowering the line often costs precision. Count this step.

---

The piles become \(a, b, c, d = 3, 3, 0, 4\). Lowering the threshold can only grow \(a\) and \(b\), so recall never falls. Precision is free to go either way.
:::

Now meet the two grades that will fight for the rest of this lesson. The pair count you know. On yes/no labels, only the pairs made of one important and one unimportant message are a real question (the Kendall loss would also charge two yeses just for having different scores, which is noise). The share of those mixed pairs with the important one on top is called the **AUC**. Precision at \(k\) looks at the top and nowhere else.

::: talk
**Pair count:** Your filter gets 87 of 100 answers right and you complain. I’m fairer than that. Every pair counts.

**Precision at 5:** Who’s reading message 40?

**Pair count:** Somebody might.

**Precision at 5:** Ana reads five lines. Fix a pair down at 60 and 61 and you’re thrilled. I don’t blink.

**Pair count:** Because you can’t. Drop the sixth message to the bottom and you don’t notice either.

**Precision at 5:** True. Below fifth place I’m blind. On purpose.
:::

Can they really disagree about the same list? Make them.

[[lab]]

Neither grade is wrong about what it measures. **Pick the one that matches what your reader sees, because that’s what you’ll be working towards.**

::: fold The rest of the card: specificity, F₁, F-beta, recall at k
Start with the odd one out. The **zero-one loss**, the share of wrong answers, \((b+c)/(a+b+c+d)\), grades each message alone and averages. The grades below it on this card can’t be written that way: each looks at the whole list at once, so they’re called **multivariate performance measures**.

- When a person can only look at \(k\) messages: **recall at \(k\)** is the recall with at most \(k\) flags, \(\theta\) chosen with \(a + b \le k\). **Precision at \(k\)** is, in general, the precision with at least \(k\) flags, \(a + b \ge k\); flagging exactly the top \(k\) is the natural choice, and this lesson’s.
- When one number must cover both kinds of mistake, at \(\theta = 0\): the **F₁ score** is the harmonic mean of precision and recall, with loss \(1 - F_1\). The **F\(_\beta\) score** gives recall \(\beta^2\) times the weight:

\[ F_\beta = \frac{1 + \beta^2}{1/\text{precision} + \beta^2/\text{recall}} = \frac{(1 + \beta^2)\,a}{(1 + \beta^2)\,a + b + \beta^2 c}. \]
Tip: A harmonic mean where the term for recall counts β squared times; the right side is the same thing written with the counts.

- When both kinds of mail should count equally, however rare one is: the **average of sensitivity and specificity**, \(\frac12\left( \frac{a}{a+c} + \frac{d}{d+b} \right)\), at \(\theta = 0\). The loss is 1 minus it. (**Specificity**, \(d/(d+b)\), is the share of unimportant messages left alone, and lowering \(\theta\) never raises it.)

::: formula
\[ \part{f}{F_1} = \part{two}{\frac{2}{\part{ip}{1/\text{precision}} + \part{ir}{1/\text{recall}}}} = \part{counts}{\frac{2a}{2a + b + c}}. \]

```python
a, b, c = 2, 2, 1
precision, recall = a / (a + b), a / (a + c)
F1 = <<two|2 / (<<ip|1 / precision>> + <<ir|1 / recall>>)>>
print(round(<<f|F1>>, 3), round(<<counts|2 * a / (2 * a + b + c)>>, 3))
```

```text
0.571 0.571
```

- ip: Large when precision is small.
  Here: \(1/0.5 = 2\).
- ir: Large when recall is small.
  Here: \(1/0.667 = 1.5\).
- two: The **harmonic mean**, which is pulled towards the smaller of the two.
  Here: \(2/3.5\).
- counts: The same number after substituting \(a/(a+b)\) and \(a/(a+c)\) and clearing fractions.
  Here: \(4/7\).
- f: F₁ is 1 when precision and recall are both 1, and 0 as soon as either is 0.
  Here: 0.571.
- all: High only when the flagged messages are mostly important and most important ones are flagged.
  Here: `0.571 0.571`.
:::

On the ten-message morning F₂ is 0.625.

The name AUC means “area under the ROC curve”: plot recall against the share of unimportant mail flagged while \(\theta\) slides, and for scores without ties the area under that line is the share of mixed pairs in order. It isn’t built from one threshold. It’s one minus the Kendall tau loss restricted to the pairs with different labels.

Here’s the whole morning in code, at \(\theta = 0\) and for the top three:

```python
yp = [2.1, 1.4, 0.9, 0.3, -0.2, -0.4, -0.8, -1.0, -1.5, -2.2]
y = [1, -1, 1, -1, -1, 1, -1, -1, -1, -1]
def counts(theta):
    flag = [s > theta for s in yp]
    a = sum(f and t == 1 for f, t in zip(flag, y))
    b = sum(f and t == -1 for f, t in zip(flag, y))
    return a, b, y.count(1) - a, y.count(-1) - b
a, b, c, d = counts(0)
print(a, b, c, d, round(a / (a + c), 3), round(a / (a + b), 3),
      round(d / (d + b), 3), round(2 * a / (2 * a + b + c), 3))
a3, b3, _, _ = counts(sorted(yp)[-4])
pos = [s for s, t in zip(yp, y) if t == 1]
neg = [s for s, t in zip(yp, y) if t == -1]
auc = sum(p > q for p in pos for q in neg) / (len(pos) * len(neg))
print(round(a3 / (a3 + b3), 3), round(auc, 3), (b + c) / len(y))
```

It prints `2 2 1 5 0.667 0.5 0.714 0.571`, then `0.667 0.81 0.3`. Of the 21 mixed pairs, 17 are in order. And the zero-one loss is 0.3, exactly what a filter that flags nothing would score here.

The opening’s filter, on 1,000 messages with 20 important, has \(a, b, c, d = 0, 0, 20, 980\): zero-one loss 0.02, recall 0, and \(F_1 = 0\).
:::

::: fold A graded version that looks at the top: NDCG
Back to graded relevance, 0 to 5 stars, say. The pair count treats a mistake at the bottom like a mistake at the top. To fix that, give every position a weight, a **discount** \(D : \mathbb N \to \mathbb R_+\) that is nondecreasing (position \(r\) is the top; see the position numbers above). A typical one, with a parameter \(k < r\), gives the top position weight 1, each of the next \(k-1\) a little less, and everything below nothing:

::: formula
\[ \part{dweight}{D(i)} = \begin{cases} \part{weight}{\dfrac{1}{\log_2(r - i + 2)}} & \text{if } \part{top}{i \in \{r - k + 1, \dots, r\}}, \\ \part{zero}{0} & \text{otherwise.} \end{cases} \]

```python
import math

r, k = 6, 3
def D(i):
    if <<top|i > r - k>>:
        return <<weight|1 / math.log2(r - i + 2)>>
    return <<zero|0>>
print([round(<<dweight|D(i)>>, 2) for i in range(1, r + 1)])
```

```text
[0, 0, 0, 0.5, 0.63, 1.0]
```

- top: The top \(k\) positions.
  Here: 4, 5 and 6.
- weight: One over the base-2 logarithm, so the top gets \(1/\log_2 2 = 1\) and the next \(1/\log_2 3\).
  Here: 1, 0.63, 0.5.
- zero: Below the top \(k\), a position is worth nothing.
  Here: positions 1, 2 and 3.
- dweight: The weight of position \(i\).
  Here: the list of six.
- all: The top counts fully, the next ones a bit less, the rest not at all.
  Here: the printed list.
:::

Six messages, with relevances \(\mathbf y = (5, 1, 4, 0, 3, 2)\) and a ranker’s scores \(\mathbf y' = (0.9, 0.8, 0.1, -0.5, 0.7, 0.2)\), which put them in positions \(\pi(\mathbf y') = (6, 5, 2, 1, 4, 3)\). The **discounted cumulative gain** adds up relevance, weighted by where the ranker put it:

::: formula
\[ \part{gain}{G(\mathbf y', \mathbf y)} = \part{sum}{\sum_{i=1}^r} \part{disc}{D(\part{pos}{\pi(\mathbf y')_i})}\, \part{rel}{y_i}. \]

```python
import math

r, k = 6, 3
D = lambda i: 1 / math.log2(r - i + 2) if i > r - k else 0
y, pos = (5, 1, 4, 0, 3, 2), (6, 5, 2, 1, 4, 3)
G = <<sum|sum(<<disc|D(<<pos|p>>)>> * <<rel|yi>> for p, yi in zip(pos, y))>>
print(round(<<gain|G>>, 2))
```

```text
7.13
```

- pos: The position the ranker gave message \(i\).
  Here: message 2 got position 5.
- disc: That position’s weight.
  Here: 0.63.
- rel: How much the message mattered.
  Here: 1.
- sum: Weight times relevance, added over the messages.
  Here: \(5 + 0.63 + 1.5\).
- gain: The gain of this order.
  Here: 7.13.
- all: Relevance collected, weighted by how good a seat it got.
  Here: `7.13`.
:::

If the relevances are nonnegative and at least one is positive, then \(0 \le G(\mathbf y', \mathbf y) \le G(\mathbf y, \mathbf y)\): every term is nonnegative, and for a nondecreasing \(D\), putting the largest relevances on the largest discounts is the best anyone can do (that’s the problem at the end). Here the ideal is \(5 + 4 \times 0.63 + 3 \times 0.5 = 9.02\). The **NDCG loss** (normalized discounted cumulative gain) is the share of that ideal you threw away:

::: formula
\[ \begin{aligned} \part{loss}{\Delta(\mathbf y', \mathbf y)} &= \part{one}{1 - \frac{G(\mathbf y', \mathbf y)}{G(\mathbf y, \mathbf y)}} \\ &= \part{second}{\sum_{i=1}^r \frac{\big( D(\pi(\mathbf y)_i) - D(\pi(\mathbf y')_i) \big)\, y_i}{G(\mathbf y, \mathbf y)}}. \end{aligned} \]

```python
import math

r, k = 6, 3
D = lambda i: 1 / math.log2(r - i + 2) if i > r - k else 0
y = (5, 1, 4, 0, 3, 2)
ideal, got = (6, 2, 5, 1, 4, 3), (6, 5, 2, 1, 4, 3)
G = lambda pos: sum(D(p) * yi for p, yi in zip(pos, y))
first = <<one|1 - G(got) / G(ideal)>>
total = sum((D(a) - D(b)) * yi for a, b, yi in zip(ideal, got, y))
second = <<second|total / G(ideal)>>
print(round(<<loss|first>>, 2), round(second, 2))
```

```text
0.21 0.21
```

- one: The share of the ideal gain you achieved, taken away from 1.
  Here: \(1 - 7.13/9.02\).
- second: The same, message by message: the weight it deserved minus the weight it got, times its relevance.
  Here: the two ways agree.
- loss: In \([0, 1]\), and 0 when \(\pi(\mathbf y') = \pi(\mathbf y)\).
  Here: 0.21.
- all: The fraction of the ideal gain that this order throws away.
  Here: `0.21 0.21`.
:::

[[diagram:ranking-losses]]

This ranker has five of the fifteen pairs the wrong way round, a Kendall tau loss of \(1/3\), while NDCG, which sees only the top three, charges 0.21. It gets the top message right and puts message 2, relevance 1, second, where message 3, relevance 4, belonged.

A common mix-up: fewer pairs wrong doesn’t mean a lower NDCG loss. Swapping only the top two has a Kendall tau loss of \(1/15 = 0.067\) and an NDCG loss of 0.041, while keeping the top three and reversing the bottom three costs \(3/15 = 0.2\) in pairs and 0 in NDCG.
:::

## Train for the lines that get read

Before anything new gets trained, somebody tries the laziest fix there is.

::: guess
The old filter computes a score and then squashes it into yes or no. Keep the score, and sort the whole inbox by it. With yeses first, about half of the top five mattered. Sorted by score?

- About the same: The flags were its highest scores, true. But what filled the two or three seats they left empty?
- A little better: More than a little. Those empty seats were going to whatever arrived first.
+ About four in five: Yes.

---

0.82 on the training mornings, up from 0.53. The team had a good order all along and threw it away to keep a yes or a no. So try the cheap thing first.

Nothing promised that: a yes/no filter isn’t trained to put the surest messages first. Learn to train a sorter anyway: in your mail the raw score owes you nothing.
:::

Keep it linear: every message gets its score from the same weight vector.

::: formula
\[ \part{h}{h_{\mathbf w}(\mathbf x_1, \dots, \mathbf x_r)} = \part{list}{\big( \part{one}{\langle \mathbf w, \mathbf x_1 \rangle}, \dots, \langle \mathbf w, \mathbf x_r \rangle \big)}. \]

```python
w = (1, -1)
xs = [(2, 0), (1, 3), (0, 1)]
scores = <<list|[<<one|w[0] * a + w[1] * b>> for a, b in xs]>>
print(<<h|scores>>)
```

```text
[2, -2, -1]
```

- one: The score of one message: multiply matching entries and add.
  Here: \(1 \cdot 2 + (-1) \cdot 0 = 2\).
- list: One score per message, all from the same \(\mathbf w\).
  Here: three of them.
- h: The ranker’s output; sorting it gives the inbox.
  Here: message 1, then 3, then 2.
- all: Score every message with one shared weight vector.
  Here: `[2, -2, -1]`.
:::

Why not just search for the best \(\mathbf w\)? Because nudging it changes nothing until two messages swap places, and then the grade jumps: no slope to walk down, and for many ranking losses the search is computationally hard. So, as with the zero-one loss, push down a stand-in that is never smaller than the real loss.

### First, put a price on a list

**A list of flags costs the seats it wastes: the share of its flags that landed on unimportant mail.** All on important mail, it costs 0. None, it costs 1.

Here’s one morning of eight messages, four of them important, scored by the current weights, with three flags to give (the mail room has five).

[[diagram:worst]]

- **The ranker’s list** flags its three highest scores: messages 1, 2 and 3. Message 2 is noise, so it costs 1/3.
- **A list you’d be happy with** flags three important messages, the three the ranker scores highest: 1, 3 and 6. It costs 0.
- **Every possible list** gets two numbers: its cost, and its **lead**, how far its score total is ahead of the happy list’s. A total adds the scores of flagged messages and subtracts the rest, so a lead comes out as twice the difference between the flagged scores.
- **The stand-in** is the largest cost plus lead that any list reaches.

It can’t be smaller than the ranker’s real cost: no list outscores the ranker’s, so the ranker’s lead isn’t negative, and the largest sum is at least the ranker’s own.

No need to try all 56 lists. Decide how many flags go on important mail: the cost is then fixed, so take the highest scores of each kind. In the picture the worst of those four isn’t the ranker’s own.

Now shrink it. SGD steps the weights away from messages 2 and 4, which only the worst list flags, and toward 3 and 6, which only the happy list flags.

### The same thing in letters

Write \(\mu_i = \langle \mathbf w, \mathbf x_i \rangle\) for the score of message \(i\), and \(\mathbf y\) for the truth, \(+1\) important and \(-1\) not. A list of flags is \(\mathbf v\), with \(v_i = +1\) flagged and \(-1\) not, and \(V\) holds the lists you’re allowed: here, those with exactly three flags. \(\Delta(\mathbf v, \mathbf y)\) is what list \(\mathbf v\) costs, and \(\sum_i v_i \mu_i\) is its score total. The ranker’s list is \(\mathbf b\), the happy one \(\mathbf u\).

::: formula
\[ \part{loss}{\Delta(\mathbf b, \mathbf y)} \le \part{max}{\max_{\mathbf v \in V}} \Big[ \part{bad}{\Delta(\mathbf v, \mathbf y)} + \part{lead}{\sum_{i=1}^r (v_i - u_i)\, \mu_i} \Big]. \]

```python
from itertools import combinations

mu = [1.4, 1.2, 1.0, 0.9, 0.8, 0.1, 0.0, -0.5]
y = [1, -1, 1, -1, -1, 1, 1, -1]
def flags(top):
    return [1 if i in top else -1 for i in range(8)]
V = [flags(top) for top in combinations(range(8), 3)]
u = flags((0, 2, 5))
def cost(v):
    return sum(s == 1 and t == -1 for s, t in zip(v, y)) / 3
def total(v):
    return sum(s * m for s, m in zip(v, mu))
def lead(v):
    return <<lead|total(v) - total(u)>>
b = max(V, key=total)
bound = <<max|max(<<bad|cost(v)>> + lead(v) for v in V)>>
print(len(V), round(<<loss|cost(b)>>, 3), round(bound, 3))
```

```text
56 0.333 2.667
```

- bad: What the candidate list costs.
  Here: the list with flags on 1, 2 and 4 costs 2/3.
- lead: Its score total minus the happy list’s, which is the sum in the formula.
  Here: \(2 \times (3.5 - 2.5) = 2\).
- max: The largest cost plus lead over every allowed list.
  Here: that same list, \(2/3 + 2 = 2.667\).
- loss: What the ranker’s own list costs.
  Here: 1/3.
- all: The ranker’s cost is at most the worst cost plus lead.
  Here: \(0.333 \le 2.667\).
:::

This is lesson 17a’s [generalized hinge loss](../../17a-multiclass/3-page/3-page.html), with flag lists playing the folders.

Why not use the truth as the happy list? Because \(\mathbf y\) has four yeses and every list in \(V\) has three. The argument compares the ranker’s list with another **allowed** list, so with \(\mathbf y\) there the bound could be false. So \(\mathbf u\) takes **the important messages the ranker already scores highest** (if there are too few, all of them plus the best of the rest). The price: \(\mathbf u\) moves with \(\mathbf w\), the stand-in is no longer **convex**, and SGD loses its guarantee. It still runs, one step per training morning drawn, and we check the result on fresh mail.

(A convex road exists: allow **at least** five flags and take \(\mathbf u = \mathbf y\). Its flags then aren’t exactly the top five, which is what Ana reads.)

With five flags and 100 messages there are millions of lists and still only six candidates, \(a = 0, 1, \dots, 5\). Six instead of millions.

::: fold What we borrow from lesson 17a
- A message is a vector \(\mathbf x \in \mathbb R^n\) of word counts, and a multiclass hypothesis picks one label from a finite set \(\mathcal Y\).
- \(\langle \mathbf u, \mathbf v \rangle\) multiplies matching entries and adds; \(\|\mathbf u\| = \sqrt{\langle \mathbf u, \mathbf u \rangle}\).
- \(\mathbb 1[\text{statement}]\) is 1 when the statement is true and 0 when it’s false.
- \(\operatorname{argmax}_y f(y)\) isn’t the largest value but where it occurs: the set of \(y\) that achieve it, a set because several can tie.
- The **hinge loss** of a signed score \(z\) is \(\max\{0, 1 - z\}\): 0 when \(z \ge 1\), and it grows by 1 for every unit below.
- A function is **convex** when the straight segment between two points of its graph lies on or above the graph, and a maximum of convex functions is convex. It’s **\(\rho\)-Lipschitz** when moving its input a distance \(\delta\) changes its output by at most \(\rho\delta\).
- A **subgradient** is the slope of a plane through the current point that stays below the function; for a maximum of affine functions, the gradient of a piece that attains the maximum is one. **SGD** steps against one subgradient per example and returns the average of its weight vectors.
- The **hold-out guarantee** of lesson 11: for a hypothesis fixed before \(m_t\) fresh examples are drawn, and a loss in \([0, 1]\), the true risk is within \(\sqrt{\log(2/\delta)/(2m_t)}\) of the average on those examples, except with probability \(\delta\).
- A **class-sensitive feature mapping** \(\Psi(\mathbf x, y) \in \mathbb R^d\) describes a message together with one candidate label, and \(\langle \mathbf w, \Psi(\mathbf x, y) \rangle\) is that label’s score. \(\Delta(y', y) \ge 0\) is the cost of saying \(y'\) when the truth is \(y\), with \(\Delta(y,y) = 0\).

The linear multiclass predictor returns the label with the highest score:

::: formula
\[ \part{h}{h_{\mathbf w}(\mathbf x)} = \part{arg}{\operatorname*{argmax}_{y \in \mathcal Y}} \part{score}{\langle \mathbf w, \Psi(\mathbf x, y) \rangle}. \]

```python
psi = {"work": (2, 0), "personal": (0, 1), "promotions": (1, 1)}
w = (1, 3)
score = {y: <<score|w[0] * v[0] + w[1] * v[1]>> for y, v in psi.items()}
print(<<h|<<arg|max(score, key=score.get)>>>>)
```

```text
promotions
```

- score: One number per candidate label.
  Here: 2, 3 and 4.
- arg: Not the largest score, but the label where it happens.
  Here: promotions.
- h: The prediction.
  Here: promotions.
- all: Score every label and return the winner.
  Here: `promotions`.
:::

Its convex stand-in is the **generalized hinge loss**:

::: formula
\[ \begin{aligned} &\part{l}{\ell(\mathbf w, (\mathbf x, y))} = \\ &\quad \part{max}{\max_{y' \in \mathcal Y}} \big( \part{cost}{\Delta(y', y)} + \part{lead}{\langle \mathbf w, \Psi(\mathbf x, y') - \Psi(\mathbf x, y) \rangle} \big). \end{aligned} \]

```python
C = [[0, .5, .5, 1], [.5, 0, .5, 1], [.2, .2, 0, .2],
     [.5, .5, .2, 0]]
scores, y = [1, 0, 0, 2], 0
terms = [<<cost|C[y][yp]>> + <<lead|scores[yp] - scores[y]>> for yp in range(4)]
loss = <<max|max(terms)>>
print(terms, <<l|loss>>)
```

```text
[0, -0.5, -0.5, 2] 2
```

- lead: How far the rival \(y'\) outscores the truth; negative if it trails.
  Here: junk leads work by 1.
- cost: What answering \(y'\) would cost.
  Here: 1 for a work message sent to junk.
- max: The worst rival. The rival \(y' = y\) contributes 0, so the loss is never negative.
  Here: junk, with 2.
- l: The loss on this message.
  Here: 2.
- all: The worst rival’s cost plus its lead over the right label.
  Here: `2`.
:::

Lesson 17a proved four facts, and this lesson uses all four. It is at least the cost of the prediction, \(\ell(\mathbf w, (\mathbf x, y)) \ge \Delta(h_{\mathbf w}(\mathbf x), y)\). It is convex in \(\mathbf w\). It is \(\rho\)-Lipschitz with \(\rho = \max_{y'} \|\Psi(\mathbf x, y') - \Psi(\mathbf x, y)\|\). And an SGD step needs one argmax: find the rival \(\hat y\) that attains the max and step against \(\Psi(\mathbf x, \hat y) - \Psi(\mathbf x, y)\). The guarantees depend on \(\rho\) and on a bound \(B\) on the length of \(\mathbf w\), not explicitly on the number of labels.
:::

::: fold The flag lists in full: every measure, the proof, and the algorithm
The measure depends on the scores only through the flags they induce:

::: formula
\[ \part{b}{b(\mathbf y')} = \big( \part{one}{\operatorname{sign}(\part{gap}{y'_1 - \theta})}, \dots, \operatorname{sign}(y'_r - \theta) \big) \in \part{set}{\{\pm 1\}^r}. \]

```python
yp, theta = (0.9, -0.2, 0.3), 0
b = tuple(<<one|1 if <<gap|s - theta>> > 0 else -1>> for s in yp)
print(<<b|b>>, all(f in <<set|(-1, 1)>> for f in b))
```

```text
(1, -1, 1) True
```

- gap: How far a score sits above the threshold.
  Here: 0.9.
- one: Flagged or not.
  Here: \(+1\).
- set: All lists of length \(r\) made of \(+1\) and \(-1\).
  Here: one of the eight.
- b: The decisions the threshold makes.
  Here: \((1, -1, 1)\).
- all: The list of flagged and not flagged.
  Here: `(1, -1, 1)`.
:::

For each measure there is a set \(V \subseteq \{\pm 1\}^r\) such that the flags are the winner of a contest:

::: formula
\[ \part{b}{b(\mathbf y')} = \part{arg}{\operatorname*{argmax}_{\mathbf v \in V}} \part{total}{\sum_{i=1}^r v_i\, y'_i}. \]

```python
from itertools import product

yp = (0.9, -0.2, 0.3)
V = list(product((-1, 1), repeat=3))
total = lambda v: <<total|sum(a * b for a, b in zip(v, yp))>>
best = <<arg|max(V, key=total)>>
V3 = [v for v in V if v.count(1) >= 3]
print(<<b|best>>, round(total(best), 2), max(V3, key=total))
```

```text
(1, -1, 1) 1.4 (1, 1, 1)
```

- total: Add the scores of the flagged, subtract the scores of the rest.
  Here: from \(-1.4\) to \(1.4\).
- arg: The allowed list with the largest total.
  Here: among all eight.
- b: It’s the flags themselves.
  Here: \((1, -1, 1)\); if at least three must be flagged, \((1, 1, 1)\).
- all: Thresholding is choosing the allowed list that agrees most with the scores.
  Here: `(1, -1, 1)`.
:::

Which \(V\)? For \(\theta = 0\), all of \(\{\pm 1\}^r\): each \(v_i\) is chosen alone and takes the sign of \(y'_i\). For precision at \(k\), \(V_{\ge k}\), the lists with at least \(k\) entries \(+1\): the argmax flags every positive score, and the top \(k\) if fewer than \(k\) are positive, so \(a + b \ge k\). For recall at \(k\), \(V_{\le k}\), at most \(k\). To flag exactly the top \(k\), the lists with exactly \(k\). (Checking these thresholds is a good exercise.)

(A feature map in the style of lesson 16 can go in front of the ranker; we keep it plain.) The class of all linear rankers is \(\mathcal H_W = \{h_{\mathbf w} : \mathbf w \in W\}\), and ERM over training mornings \((\bar{\mathbf x}_1, \mathbf y_1), \dots, (\bar{\mathbf x}_m, \mathbf y_m)\), each with its own length \(r_i\), would minimize \(\sum_i \Delta(h_{\mathbf w}(\bar{\mathbf x}_i), \mathbf y_i)\).

**The convex bound, when the truth is allowed.** Write \(\mathbf b = b(h_{\mathbf w}(\bar{\mathbf x}))\) for the ranker’s flags and \(\mu_i = \langle \mathbf w, \mathbf x_i \rangle\) for its scores, and assume \(\mathbf y \in V\). Then

::: formula
\[ \begin{aligned} &\part{first}{\Delta(h_{\mathbf w}(\bar{\mathbf x}), \mathbf y)} = \Delta(\mathbf b, \mathbf y) \\ &\le \part{second}{\Delta(\mathbf b, \mathbf y) + \sum_{i=1}^r (b_i - y_i) \mu_i} \\ &\le \part{third}{\max_{\mathbf v \in V} \Big[ \Delta(\mathbf v, \mathbf y) + \sum_{i=1}^r (v_i - y_i) \mu_i \Big]}. \end{aligned} \]

```python
from itertools import product

mu, y = (0.9, -0.2, 0.3), (1, 1, -1)
def f1_loss(v):
    a = sum(s == 1 and t == 1 for s, t in zip(v, y))
    b = sum(s == 1 and t == -1 for s, t in zip(v, y))
    return 1 - 2 * a / (a + b + y.count(1))
lead = lambda v: sum((s - t) * m for s, t, m in zip(v, y, mu))
flags = tuple(1 if m > 0 else -1 for m in mu)
first = <<first|f1_loss(flags)>>
second = <<second|first + lead(flags)>>
V = list(product((-1, 1), repeat=3))
third = <<third|max(f1_loss(v) + lead(v) for v in V)>>
print(round(first, 2), round(second, 2), round(third, 2))
```

```text
0.5 1.5 1.5
```

- first: The loss of the ranker’s flags. The measure only sees \(b\), which is why the first line is an equality.
  Here: F₁ loss at \(\theta = 0\), with \(a = b = c = 1\): 0.5.
- second: Add a number that can’t be negative: \(b\) won the contest over \(V\), and \(\mathbf y\) is in \(V\).
  Here: the lead is 1.0, total 1.5.
- third: Take the worst allowed list.
  Here: the flags themselves are the worst, 1.5.
- all: A loss, then a bigger number, then a convex one that is at least as big.
  Here: `0.5 1.5 1.5`.
:::

The right side is a maximum of affine functions of \(\mathbf w\), so it is convex. (Without \(\mathbf y \in V\), put any \(\mathbf u \in V\) in place of \(\mathbf y\): the same two inequalities hold.)

**Finding the worst list.** Suppose the measure is a function of \(a, b, c, d\), and \(V\) is all lists whose \(a\) and \(b\) satisfy a condition, like \(a + b \le k\). Group the candidates: \(\bar Y_{a,b}\) holds the lists with exactly \(a\) important and \(b\) unimportant messages set to \(+1\). Every list is in exactly one group, and since \(V\) is defined through \(a\) and \(b\), a group is entirely inside \(V\) or entirely outside. Inside a group, \(c = P - a\) and \(d = N - b\) are fixed (\(P\) important and \(N\) unimportant messages), so \(\Delta\) is constant, and \(\sum_i y_i \mu_i\) never depends on \(\mathbf v\). Only \(\sum_i v_i \mu_i\) is left to maximize, and

\[ \sum_{i} v_i \mu_i = \sum_{i:\, v_i = 1} \mu_i - \sum_{i:\, v_i = -1} \mu_i = 2\sum_{i:\, v_i = 1} \mu_i - \sum_i \mu_i. \]
Tip: The flagged scores minus the others equals twice the flagged ones minus everything, and “everything” doesn’t depend on the flags.

With \(\mu = (2, -1, 0.5)\) and \(\mathbf v = (+1, -1, +1)\), both ends give 3.5: \(2 + 1 + 0.5\) and \(2 \cdot 2.5 - 1.5\).

So put the \(+1\)s on the largest scores: the \(a\) highest important ones and the \(b\) highest unimportant ones. The two picks don’t interfere.

```
BipartiteArgmax(μ_1..μ_r, y_1..y_r, Δ, allowed):
  P ← number of i with y_i = +1;  N ← number with y_i = −1
  sort the important messages by μ, highest first: i_1, ..., i_P
  sort the others the same way: j_1, ..., j_N
  best ← −∞
  for a = 0, 1, ..., P:
    c ← P − a
    for b = 0, 1, ..., N with allowed(a, b):
      d ← N − b
      v ← +1 on i_1..i_a and j_1..j_b, −1 elsewhere
      α ← Δ(a, b, c, d) + Σ_i v_i μ_i
      if α ≥ best:  best ← α;  v* ← v
  return v*
```

Sorting costs \(O(r \log r)\), and there are \((P+1)(N+1)\) groups. Building each list and its sum from scratch costs \(O(r)\), so \(O(PNr)\) overall; with running prefix sums of the two sorted lists, each sum is \(O(1)\) and the total is \(O(r \log r + PN)\). Space is \(O(r)\). Here it is against all 256 lists, for the F₁ loss:

```python
import itertools
import random

rng, r = random.Random(0), 8
mu = [rng.gauss(0, 1) for _ in range(r)]
y = [1, 1, -1, -1, -1, 1, -1, -1]
def delta(v):
    a = sum(s == 1 and t == 1 for s, t in zip(v, y))
    b = sum(s == 1 and t == -1 for s, t in zip(v, y))
    return 1 - 2 * a / (a + b + y.count(1))
def obj(v):
    lin = sum((s - t) * m for s, t, m in zip(v, y, mu))
    return delta(v) + lin
brute = max(map(obj, itertools.product((-1, 1), repeat=r)))
top = lambda lab: sorted((i for i in range(r) if y[i] == lab),
                         key=lambda i: -mu[i])
pos, neg = top(1), top(-1)
v = lambda a, b: [1 if i in pos[:a] + neg[:b] else -1
                  for i in range(r)]
best = max(obj(v(a, b)) for a in range(len(pos) + 1)
           for b in range(len(neg) + 1))
print(round(brute, 4), round(best, 4))
```

It prints `4.7035 4.7035`: 24 groups searched, the same optimum as 256 lists. (\(2a + b + c = a + b + P\), which is why the code can write F₁ that way.)
:::

::: fold The same trick for the pair count
No contest needed here, because the Kendall loss is already a sum over pairs. Take a pair \(i < j\) and write \(s = \operatorname{sign}(y_i - y_j)\). When \(s \neq 0\), the scores disagree with the truth exactly when \(s\,(y'_i - y'_j) \le 0\). When \(s = 0\), the right side below is 1, which is at least the true term. So in every case

\[ \mathbb 1\big[ \operatorname{sign}(y'_i - y'_j) \neq \operatorname{sign}(y_i - y_j) \big] \le \mathbb 1\big[ s\,(y'_i - y'_j) \le 0 \big]. \]
Tip: A pair that the Kendall loss counts is always counted by the one-number test on the right.

```python
sign = lambda a: (a > 0) - (a < 0)
for dy in (1, 0, -1):
    for dyp in (1.0, 0.0, -1.0):
        left = int(sign(dyp) != sign(dy))
        right = int(sign(dy) * dyp <= 0)
        if left != right:
            print(dy, dyp, left, right)
```

It prints `0 0.0 0 1` and nothing else: of the nine cases, the two sides differ only when both are tied, and there the right side is the bigger one.

For a linear ranker, \(y'_i - y'_j = \langle \mathbf w, \mathbf x_i - \mathbf x_j \rangle\). And for any number \(z\), \(\mathbb 1[z \le 0] \le \max\{0, 1 - z\}\): if \(z \le 0\) the right side is at least 1, otherwise the left side is 0. With \(z = s\langle \mathbf w, \mathbf x_i - \mathbf x_j \rangle\), averaging over pairs gives

::: formula
\[ \begin{aligned} &\part{loss}{\Delta(h_{\mathbf w}(\bar{\mathbf x}), \mathbf y)} \le \\ &\part{avg}{\frac{2}{r(r-1)} \sum_{i=1}^{r-1} \sum_{j=i+1}^r} \\ &\quad \part{hinge}{\max\big\{0,\ 1 - \part{signed}{\operatorname{sign}(y_i - y_j) \langle \mathbf w, \mathbf x_i - \mathbf x_j \rangle}\big\}}. \end{aligned} \]

```python
sign = lambda a: (a > 0) - (a < 0)
w, xs, y = (1, -1), [(2, 0), (1, 3), (0, 1)], (2, 3, 1)
mu = [w[0] * a + w[1] * b for a, b in xs]
P = [(i, j) for i in range(3) for j in range(i + 1, 3)]
wrong = [sign(mu[i] - mu[j]) != sign(y[i] - y[j]) for i, j in P]
loss = <<loss|sum(wrong) / len(P)>>
bound = <<avg|sum(<<hinge|max(0, 1 - <<signed|sign(y[i] - y[j]) * (mu[i] - mu[j])>>)>>
            for i, j in P) / len(P)>>
print(round(loss, 3), round(bound, 3))
```

```text
0.667 2.333
```

- signed: The score gap of the pair, made positive when the order is right.
  Here: \(-4\), \(3\) and \(-1\).
- hinge: Zero only when the gap is right and at least 1.
  Here: 5, 0 and 2.
- avg: Averaged over the pairs, like the loss itself.
  Here: \(7/3\).
- loss: The Kendall tau loss.
  Here: two of the three pairs are wrong.
- all: The pair count is at most the average pairwise hinge, which also charges pairs that are right by less than 1.
  Here: \(0.667 \le 2.333\).
:::

Each term is a hinge in \(\mathbf w\), hence convex, and it’s \(\|\mathbf x_i - \mathbf x_j\|\)-Lipschitz because \(|s| \le 1\). An average of convex \(\rho\)-Lipschitz functions is convex and \(\rho\)-Lipschitz, so this surrogate is convex with \(\rho \le \max_{i,j} \|\mathbf x_i - \mathbf x_j\|\), and SGD applies directly.

This handles the AUC too. With yes/no labels, a pair with \(y_i = y_j\) has \(s = 0\), so its hinge is \(\max\{0, 1 - 0\} = 1\) whatever \(\mathbf w\) is. The surrogate is then a constant plus the hinge over the mixed pairs alone.
:::

::: fold The same trick for NDCG: whole orders as labels
NDCG sees the scores only through the order, which looks hopeless for a gradient method. The way out: sorting is a contest too. Let \(V\) be all permutations of \([r] = \{1, \dots, r\}\), written as vectors \(\mathbf v \in [r]^r\) with distinct entries. If the entries of \(\mathbf y'\) are distinct, then

::: formula
\[ \part{pi}{\pi(\mathbf y')} = \part{arg}{\operatorname*{argmax}_{\mathbf v \in V}} \part{total}{\sum_{i=1}^r v_i\, y'_i}. \]

```python
import itertools
import random

rng, r = random.Random(0), 6
pi = lambda y: tuple(sorted(y).index(v) + 1 for v in y)
agree = 0
for _ in range(1_000):
    yp = [rng.gauss(0, 1) for _ in range(r)]
    V = itertools.permutations(range(1, r + 1))
    best = <<arg|max(V, key=lambda v: <<total|sum(a * b for a, b in zip(v, yp))>>)>>
    agree += best == <<pi|pi(yp)>>
print(agree)
```

```text
1000
```

- total: Each message’s position number times its score, added up.
  Here: for scores \((0.3, -1, 2)\) in positions \((2, 1, 3)\), \(0.6 - 1 + 6 = 5.6\).
- arg: The best of all \(r!\) ways to hand out the positions.
  Here: 720 of them per vector.
- pi: Sorting.
  Here: it matches every time.
- all: The order the scores induce is the assignment of positions with the largest “position times score”.
  Here: `1000` out of 1000.
:::

The biggest position goes to the biggest score, and so on down. Proving it is the problem at the end.

Now define \(\Psi(\bar{\mathbf x}, \mathbf v) = \sum_{i=1}^r v_i \mathbf x_i\). Then

\[ \begin{aligned} \pi(h_{\mathbf w}(\bar{\mathbf x})) &= \operatorname*{argmax}_{\mathbf v \in V} \sum_{i=1}^r v_i \langle \mathbf w, \mathbf x_i \rangle \\ &= \operatorname*{argmax}_{\mathbf v \in V} \Big\langle \mathbf w, \sum_{i=1}^r v_i \mathbf x_i \Big\rangle \\ &= \operatorname*{argmax}_{\mathbf v \in V} \langle \mathbf w, \Psi(\bar{\mathbf x}, \mathbf v) \rangle. \end{aligned} \]
Tip: First the sorting fact with the linear scores; then the sum moves inside the inner product, which is linear; then the vector inside gets a name.

So a linear ranker is a linear multiclass predictor whose labels are permutations. Write \(\Delta(\mathbf v, \mathbf y)\) for the NDCG loss of the order \(\mathbf v\) (allowed, since \(\pi(\mathbf v) = \mathbf v\)). Call the predicted order \(\mathbf p = \pi(h_{\mathbf w}(\bar{\mathbf x}))\), the true one \(\mathbf t = \pi(\mathbf y)\), and the scores \(\mu_i = \langle \mathbf w, \mathbf x_i \rangle\). The generalized hinge derivation goes through word for word:

::: formula
\[ \begin{aligned} &\part{first}{\Delta(h_{\mathbf w}(\bar{\mathbf x}), \mathbf y)} \\ &\le \part{second}{\Delta(\mathbf p, \mathbf y) + \langle \mathbf w, \Psi(\bar{\mathbf x}, \mathbf p) - \Psi(\bar{\mathbf x}, \mathbf t) \rangle} \\ &\le \max_{\mathbf v \in V} \big[ \Delta(\mathbf v, \mathbf y) + \langle \mathbf w, \Psi(\bar{\mathbf x}, \mathbf v) - \Psi(\bar{\mathbf x}, \mathbf t) \rangle \big] \\ &= \part{third}{\max_{\mathbf v \in V} \Big[ \Delta(\mathbf v, \mathbf y) + \sum_{i=1}^r (v_i - t_i) \mu_i \Big]}. \end{aligned} \]

```python
import itertools
import math

r, k, y, mu = 3, 2, (2, 3, 1), [2, -2, -1]
D = lambda i: 1 / math.log2(r - i + 2) if i > r - k else 0
pos = lambda s: tuple(sorted(s).index(a) + 1 for a in s)
G = lambda v: sum(D(vi) * yi for vi, yi in zip(v, y))
loss = lambda v: 1 - G(v) / G(pos(y))
best = pos(y)
lead = lambda v: sum((vi - p) * m for vi, p, m in zip(v, best, mu))
first = <<first|loss(pos(mu))>>
second = <<second|first + lead(pos(mu))>>
third = <<third|max(loss(v) + lead(v)
            for v in itertools.permutations((1, 2, 3)))>>
print(round(first, 3), round(second, 3), round(third, 3))
```

```text
0.383 5.383 5.383
```

- first: The NDCG loss of the ranker’s order.
  Here: 0.383.
- second: The predicted order maximizes \(\langle \mathbf w, \Psi(\bar{\mathbf x}, \cdot) \rangle\), so the added difference isn’t negative.
  Here: plus 5.
- third: The worst order of all, with \(\Psi\) written out as a sum.
  Here: the predicted order itself.
- all: The NDCG loss is at most the worst “loss plus score lead” over all orders.
  Here: \(0.383 \le 5.383\).
:::

The right side is a maximum of affine functions of \(\mathbf w\), hence convex.
:::

::: fold The NDCG worst order is an assignment problem, and a linear program
An SGD step needs the \(\mathbf v\) that attains that max. Write \(\mu_i = \langle \mathbf w, \mathbf x_i \rangle\). The term \(-\sum_i \pi(\mathbf y)_i \mu_i\) doesn’t depend on \(\mathbf v\), so drop it. The 1 in \(\Delta(\mathbf v, \mathbf y) = 1 - \sum_i D(v_i) y_i / G(\mathbf y, \mathbf y)\) doesn’t either. What’s left is to maximize \(\sum_i ( \mu_i v_i - D(v_i)\, y_i / G(\mathbf y, \mathbf y) )\), which is the same as

::: formula
\[ \begin{aligned} &\part{arg}{\operatorname*{argmin}_{\mathbf v \in V}} \sum_{i=1}^r \big( \part{alpha}{\alpha_i} v_i + \part{beta}{\beta_i} D(v_i) \big), \\ &\alpha_i = \part{alpha}{-\mu_i}, \quad \beta_i = \part{beta}{\frac{y_i}{G(\mathbf y, \mathbf y)}}. \end{aligned} \]

```python
import itertools
import math
import random

rng, r, k = random.Random(0), 5, 3
D = lambda i: 1 / math.log2(r - i + 2) if i > r - k else 0
y = [rng.randint(0, 3) for _ in range(r)]
mu = [rng.gauss(0, 1) for _ in range(r)]
pi_y = tuple(sorted(range(r), key=lambda i: y[i]).index(i) + 1
             for i in range(r))
G = lambda v: sum(D(vi) * yi for vi, yi in zip(v, y))
V = list(itertools.permutations(range(1, r + 1)))
hinge = lambda v: 1 - G(v) / G(pi_y) + sum(
    (vi - p) * m for vi, p, m in zip(v, pi_y, mu))
alpha = <<alpha|[-m for m in mu]>>
beta = <<beta|[yi / G(pi_y) for yi in y]>>
def cost(v):
    return sum(a * vi + b * D(vi) for a, vi, b in zip(alpha, v, beta))
print(y, max(V, key=hinge) == <<arg|min(V, key=cost)>>)
```

```text
[3, 3, 0, 2, 3] True
```

- alpha: A high score makes this very negative, which rewards a high position.
  Here: \(\mu = (2, -2, -1)\) would give \(\alpha = (-2, 2, 1)\).
- beta: The message’s share of the ideal gain. It charges for giving a relevant message a big discount, because the max hunts for orders with a large loss.
  Here: relevances \((3,1,2)\) with \(k = 2\) give an ideal gain 4.26 and \(\beta = (0.70, 0.23, 0.47)\).
- arg: The cheapest way to hand out the positions.
  Here: it is the worst order of the surrogate.
- all: The most violating order is the cheapest assignment of positions.
  Here: `True`.
:::

Think of message \(i\) as a task and position \(j\) as a worker, with \(A_{i,j} = j\alpha_i + D(j)\beta_i\) the cost of pairing them: the **assignment problem**. It has efficient algorithms, the Hungarian method among them, and it is also a linear program. Encode an assignment as a matrix \(B \in \{0,1\}^{r \times r}\) with \(B_{i,j} = 1\) when message \(i\) gets position \(j\). One position per message and one message per position means every row and column sums to 1: a **permutation matrix**. The problem is

::: formula
\[ \part{min}{\min_{B}} \part{cost}{\langle A, B \rangle} \quad \text{subject to } \part{perm}{B \text{ a permutation matrix}}. \]

```python
A = [[1, 4], [3, 2]]
perms = <<perm|[[[1, 0], [0, 1]], [[0, 1], [1, 0]]]>>
cells = [(i, j) for i in range(2) for j in range(2)]
costs = [<<cost|sum(A[i][j] * B[i][j] for i, j in cells)>> for B in perms]
print(costs, <<min|min(costs)>>)
```

```text
[3, 7] 3
```

- cost: Add the costs of the cells actually chosen: the matrix version of the inner product.
  Here: \(1 + 2\) or \(4 + 3\).
- perm: One cell in every row and every column.
  Here: the two ways for \(r = 2\).
- min: The cheapest of them.
  Here: 3.
- all: Pick one cell per row and column so that the total is smallest.
  Here: `[3, 7] 3`.
:::

The 0/1 rule is what keeps this from being a linear program. Drop it: a matrix with nonnegative entries whose rows and columns each sum to 1 is **doubly stochastic**, and the relaxed problem is

\[ \min_{B} \langle A, B \rangle \quad \text{subject to } B \text{ doubly stochastic}. \]
Tip: The same cost, but each row may now spread its 1 over several cells: a linear program.

For the \(2 \times 2\) example, every doubly stochastic matrix is \(\begin{pmatrix} p & 1-p \\ 1-p & p \end{pmatrix}\), with cost \(3p + 7(1-p)\), smallest at \(p = 1\). That’s no accident, thanks to a classical theorem we use without proof.

**Theorem (Birkhoff and von Neumann).** Take any weighted average of \(r \times r\) permutation matrices, weights nonnegative and adding to 1: it is doubly stochastic. And every doubly stochastic matrix can be written that way. In short, the doubly stochastic matrices are the convex hull of the permutation matrices.

**Lemma (the relaxation is exact).** Some optimal solution of the relaxed problem is a permutation matrix, and it is optimal for the assignment problem too.

The idea in one line: a blend costs the weighted average of its ingredients, so one ingredient is at least as cheap as the blend.

*Proof.* Let \(B\) be an optimal solution of the relaxed problem. By the theorem, \(B = \sum_i \gamma_i C_i\) with each \(C_i\) a permutation matrix, each \(\gamma_i > 0\), and \(\sum_i \gamma_i = 1\). Each \(C_i\) is doubly stochastic, so it is feasible, and since \(B\) is optimal, \(\langle A, B \rangle \le \langle A, C_i \rangle\) for every \(i\). Suppose the inequality were strict for every \(i\). Then

\[ \begin{aligned} \langle A, B \rangle &= \Big\langle A, \sum_i \gamma_i C_i \Big\rangle = \sum_i \gamma_i \langle A, C_i \rangle \\ &> \sum_i \gamma_i \langle A, B \rangle = \langle A, B \rangle, \end{aligned} \]
Tip: Write B as the blend, pull the weights out, use the supposed strict inequality on each term (the weights are positive), and the weights add back to 1: B would be cheaper than itself.

a contradiction. So some \(C_i\) has \(\langle A, C_i \rangle = \langle A, B \rangle\). It is feasible for the relaxed problem with the optimal value, so optimal there. And every permutation matrix \(C\) is feasible for the relaxed problem, so \(\langle A, C_i \rangle = \langle A, B \rangle \le \langle A, C \rangle\): \(C_i\) is optimal for the assignment problem too. \(\blacksquare\)

[[diagram:assignment]]

The blend in the picture, on a random \(4 \times 4\) cost table:

```python
import itertools
import random

rng, r = random.Random(0), 4
A = [[rng.randint(0, 9) for _ in range(r)] for _ in range(r)]
perms = list(itertools.permutations(range(r)))
cost = lambda v: sum(A[i][v[i]] for i in range(r))
picks = rng.sample(perms, 3)
gamma = [0.5, 0.3, 0.2]
B = [[sum(g * (v[i] == j) for g, v in zip(gamma, picks))
      for j in range(r)] for i in range(r)]
AB = sum(A[i][j] * B[i][j] for i in range(r) for j in range(r))
print([sum(row) for row in B], [sum(col) for col in zip(*B)])
print(round(AB, 2), [cost(v) for v in picks])
print(min(map(cost, perms)))
```

It prints `[1.0, 1.0, 1.0, 1.0] [1.0, 1.0, 1.0, 1.0]`, then `19.6 [17, 23, 21]`, then `13`. The blend costs 19.6, the weighted average of 17, 23 and 21, and no blend is cheaper than the best permutation of all.

A common mix-up: “dropping the 0/1 rule gives a fractional order you can’t use”. The lemma says some optimal solution of the relaxed program is a permutation matrix.
:::

## Fix the bug

Time to ship. Each morning is 100 messages, about 15 important: a few loud alerts, and more ordinary mail from colleagues that barely differs from the noise. Each message is two numbers, roughly how urgent it sounds and how familiar the sender is. This mail is made up, and we picked it after trying others in which the rankers tied, so don’t expect these gaps in yours.

Four sorters are on the table: the filter with its yeses on top, the same filter sorted by raw score, a pair ranker, and a top-five ranker. The pair ranker asks each important message to outscore each unimportant one of its morning by at least 1, pays a hinge when it doesn’t, and lets SGD walk that down.

Ana wants it in writing, the [lesson 11](../../11-model-selection/3-page/3-page.html) way: freeze the sorter, then test it on fresh mornings. One morning’s precision at 5 lies between 0 and 1, so after \(n\) of them the true value is at least the measured average minus a margin. Your three certificates share the risk \(\delta = 0.05\) equally, as lesson 1’s union bound shares it among suspects.

::: formula
\[ \part{cert}{\text{certificate}} = \part{meas}{\text{measured}} - \part{margin}{\sqrt{\frac{\log(2 \cdot 3/\part{delta}{\delta})}{2\,\part{n}{n}}}}. \]

```python
import math

<<delta|delta = 0.05>>
<<meas|measured = 0.60>>
for <<n|n in (50, 200)>>:
    <<margin|margin = math.sqrt(math.log(2 * 3 / delta) / (2 * n))>>
    print(n, round(margin, 3), round(<<cert|measured - margin>>, 3))
```

```text
50 0.219 0.381
200 0.109 0.491
```

- delta: The chance you accept that a promise is wrong, over all three certificates.
  Here: 0.05.
- n: The fresh mornings behind this certificate. Choose before looking.
  Here: 50 or 200.
- margin: Shrinks like one over the square root of \(n\). \(\log\) is the natural logarithm, and the 3 pays for the three tries.
  Here: 0.219, then 0.109.
- meas: What the frozen sorter scored on those mornings.
  Here: 0.60, a made-up value for the example.
- cert: What you can sign.
  Here: 0.491 with 200 mornings.
- all: The measured value, minus a strip that fresh mornings make thinner.
  Here: the two lines printed.
:::

[[lab-act2]]

So what did the training buy? Here, less than you’d hope: 0.83 against the raw score’s 0.82, which a week of mail couldn’t tell apart. But the pair ranker, carefully trained for the wrong thing, beats that raw score on pairs and loses on the top five. **A sorter trained for one grade promises nothing about another**, in either direction. Try the cheap thing first, and certify whichever you ship.

## Recap and the next bug

::: recap
- An order is graded by comparing it with what mattered. The pair count weighs every pair alike; precision at \(k\) looks only at the top.
- Training uses a stand-in: the cost of the ranker’s flags is at most the worst “cost plus lead over a list you’d be happy with”. If that list is the truth, the stand-in is convex. With five seats and 15 important messages it can’t be, so check on fresh mail.
- Try the cheap thing first: a score you already have may sort well. Certify the number your reader sees; a certificate on accuracy says nothing about the top five.
:::

The important mail is on top, with a certificate. Then a letter arrives from compliance. From next quarter, **every filtering decision must be explained**: a person has to be able to read why a message was filed where it was, and check that the reason is acceptable.

You open the sorter you’re so proud of. It’s a list of weights, thousands of them in the real mail room. “Why is this in junk?” “Because this sum of nine thousand products beat that one.” Nobody will sign that. Is there a kind of filter a person can read, a short chain of yes/no questions, that can still be learned?

## Still not tired?

### What people get wrong

**“98% accuracy means the important messages are found.”** With 2% of messages important, saying no to everything scores 98%.

**“Precision at 5 comes free with a good classifier.”** A classifier is trained on its yes/no answers. Its flags carry no order among themselves, and nothing promises that its scores order the top well.

**“Fewer pairs wrong means a better top.”** In the first lab, a list with 12 of 21 pairs right can have nothing important in its top three, and a list with only 7 can have the server on top.

### Concept check

Write your answers down, with reasons, before opening them.

**1.** In the ten-message morning, message 6 (important) moves from score \(-0.4\) to \(1.0\). Of the 21 mixed pairs, 17 were in order. What happens to that count, and to precision at 3? Why don’t they move together?

::: fold Answer to question 1
Message 6 climbs over messages 4 and 5, both unimportant, so two more pairs are in order: \(19/21\). Precision at 3 stays at \(2/3\): message 6 took third place from message 3, which was important too. The pair count sees every climb; precision at 3 only sees who sits in the three seats.
:::

**2.** On 200 fresh mornings a ranker measures 0.68 in precision at 5. With one certificate at \(\delta = 0.05\), can you certify 0.6? How many mornings would a measured 0.68 need? And why can’t any number of mornings certify 0.6 for a ranker whose measured precision at 5 stays near 0.55?

::: fold Answer to question 2
The margin is \(\sqrt{\log 40 / 400} = 0.096\), so the certificate is 0.584: no. You need \(\sqrt{\log 40 / (2n)} \le 0.08\), so \(n \ge 289\). A certificate is always below its measurement. More mornings only shrink the margin, so while the measurement stays near 0.55, the certificate stays under it.
:::

Two more, if you opened the folds.

**3.** With message 6 moved as in question 1, recompute \(a, b, c, d\) at \(\theta = 0\), F₁, recall at 3 and the zero-one loss.

::: fold Answer to question 3
\(a, b, c, d = 3, 2, 0, 5\); F₁ is 0.75 (was 0.571); recall at 3 stays at \(2/3\); zero-one 0.2 (was 0.3).
:::

**4.** Take the six messages with relevances \((5, 1, 4, 0, 3, 2)\). The ideal inbox lists messages 1, 3, 5, 6, 2, 4 from the top. Ranker P swaps messages 5 and 6 (third and fourth place). Ranker Q keeps the top three and reverses the rest: 1, 3, 5, 4, 2, 6. Find both losses for both, with \(k = 3\). Which does each grade prefer? Then find a swap of two neighbors in the ideal order that costs pairs but no NDCG.

::: fold Answer to question 4
P has one pair wrong: Kendall \(1/15 = 0.067\). Message 6 (relevance 2) takes discount 0.5 where message 5 (relevance 3) belonged: NDCG loss \((3-2) \times 0.5 / 9.02 = 0.055\). Q has three pairs wrong, Kendall 0.2, and NDCG loss 0, since positions below the top three weigh nothing. The pair count prefers P, NDCG prefers Q. Swapping messages 6 and 2, or 2 and 4, costs one pair and no NDCG.
:::

### One problem

**Sorting wins the contest.** Let \(V\) be the permutations of \([r]\), written as vectors with distinct entries, and let \(\mathbf y'\) have distinct entries. Prove that \(\pi(\mathbf y') = \operatorname{argmax}_{\mathbf v \in V} \sum_i v_i y'_i\), and that it’s the only maximizer. Then use the same idea to prove \(G(\mathbf y', \mathbf y) \le G(\mathbf y, \mathbf y)\) for a nondecreasing discount and nonnegative relevances.

::: fold A hint
Suppose a maximizer gives the larger position number to the smaller score. Swap the two numbers and see what happens to the sum.
:::

::: fold A solution
Take a maximizer \(\mathbf v\) with \(v_i > v_j\) and \(y'_i < y'_j\). Swapping \(v_i\) and \(v_j\) changes the sum by \((v_i - v_j)(y'_j - y'_i) > 0\), so it wasn’t a maximizer. Hence a maximizer orders positions as the scores are ordered, and only \(\pi(\mathbf y')\) does: any other permutation has such a pair and can be strictly improved.

For the gain, \(G(\mathbf v, \mathbf y) = \sum_i D(v_i) y_i\). If \(v_i > v_j\) while \(y_i < y_j\), swapping changes it by \((D(v_i) - D(v_j))(y_j - y_i) \ge 0\), because \(D\) is nondecreasing. Swapping until no such pair is left never lowers \(G\) and ends at an order that sorts by relevance, whose gain is \(G(\mathbf y, \mathbf y)\) (ties in \(\mathbf y\) don’t change it). With \(y_i \ge 0\) and \(D \ge 0\), also \(G \ge 0\).
:::

### Build it yourself

::: fold The inbox: ranking measures and BipartiteArgmax
The starter runs its asserts against your code.

```python
import itertools
import random

SCORES = [2.1, 1.4, 0.9, 0.3, -0.2, -0.4, -0.8, -1.0, -1.5, -2.2]
LABELS = [1, -1, 1, -1, -1, 1, -1, -1, -1, -1]

def pi(y): ...
def kendall_loss(yp, y): ...
def ndcg_loss(yp, y, k): ...
def counts(v, y): ...
def precision_at_k(yp, y, k): ...
def auc(yp, y): ...
def bipartite_argmax(mu, y, delta, allowed): ...

def objective(v, mu, y, delta):
    a, b, c, d = counts(v, y)
    lin = sum((s - t) * m for s, t, m in zip(v, y, mu))
    return delta(a, b, c, d) + lin

if __name__ == "__main__":
    assert pi((2, 1, 6, -1, 0.5)) == (4, 3, 5, 1, 2)
    y, yp = (5, 1, 4, 0, 3, 2), (0.9, 0.8, 0.1, -0.5, 0.7, 0.2)
    assert round(kendall_loss(yp, y), 3) == 0.333
    assert round(ndcg_loss(yp, y, 3), 3) == 0.21
    sign = [1 if s > 0 else -1 for s in SCORES]
    assert counts(sign, LABELS) == (2, 2, 1, 5)
    assert round(precision_at_k(SCORES, LABELS, 3), 3) == 0.667
    assert round(auc(SCORES, LABELS), 3) == 0.81
    f1_loss = lambda a, b, c, d: 1 - 2 * a / (2 * a + b + c)
    rng = random.Random(0)
    for _ in range(100):
        mu = [rng.gauss(0, 1) for _ in range(8)]
        lab = rng.sample([1, 1, 1, -1, -1, -1, -1, -1], 8)
        v = bipartite_argmax(mu, lab, f1_loss, lambda a, b: True)
        V = itertools.product((-1, 1), repeat=8)
        best = max(objective(u, mu, lab, f1_loss) for u in V)
        assert abs(objective(v, mu, lab, f1_loss) - best) < 1e-9
    rec = lambda a, b, c, d: 1 - a / (a + c)
    at_most_3 = lambda a, b: a + b <= 3
    for _ in range(100):
        mu = [rng.gauss(0, 1) for _ in range(8)]
        lab = rng.sample([1, 1, 1, -1, -1, -1, -1, -1], 8)
        v = bipartite_argmax(mu, lab, rec, at_most_3)
        V = [u for u in itertools.product((-1, 1), repeat=8)
             if u.count(1) <= 3]
        best = max(objective(u, mu, lab, rec) for u in V)
        assert abs(objective(v, mu, lab, rec) - best) < 1e-9
    print("ok")
```

`counts(v, y)` returns \((a, b, c, d)\) for a list of signs `v`; `bipartite_argmax` returns the maximizing list. Then use it inside SGD to train a ranker for precision at 5 on mornings you generate: allow only \(a + b = 5\), and compare with the five important messages the ranker scores highest, not with \(\mathbf y\). Set it against one trained on a per-message hinge loss, sorted by its score.
:::
