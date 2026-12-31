# Nearest Neighbour

## Ask the mail next door

The explainable tree made the compliance office happy for exactly one month. Now parcel-delivery notices arrive, half real and half phishing. So do supplier invoices, half real and half fraud. They match no rule anyone wrote. They wander down your tree, land in some leaf, and get a label for reasons that have nothing to do with them.

A colleague walks over. “Stop writing rules,” she says. “A new message comes in, you find the labelled message that looks most like it, and you copy that label. No class, no search, no training.”

It sounds too simple to be allowed. It’s also how you’d do it yourself: this looks like those, and those were junk.

By now every message in the mail room is described by thirty numbers, the team’s **scores**, each between 0 and 1. Two of them matter today. The **payment score** says how much a message talks about paying (0 for a lunch invitation, near 1 for “settle the attached invoice today”). The **sender score** says how unfamiliar the sender is (0 for your manager, near 1 for an address nobody has ever seen). The other twenty-eight measure whatever else the team could think of: link share, word counts, the hour it was sent.

The team tries the trick twice. For parcel notices, the filter compares messages on the two scores the parcel dashboard shows, payment and sender. For invoices, another engineer compares them on all thirty, because more information can’t hurt.

A month later, the parcel filter is wrong on 14% of messages. The invoice filter is wrong on 32%.

**Why would more information make the filter worse? And how many labels buy a promise that copying your neighbours works?** You’ll answer both. It takes two dots and a handful of little boxes.

## Two dots on a square

To copy the most similar message, you need to say how similar two messages are. Start with just payment and sender, so each message is a dot on a square.

A new invoice sits at payment 0.70, sender 0.70. A labelled one sits at 0.65, 0.65. They differ by 0.05 across and 0.05 up, and a ruler laid between the dots reads about 0.071. That ruler is the whole idea of “similar”: **the shorter the line between two dots, the more alike the messages.** We’ll write \(\mathcal X = [0, 1]^d\) for the set of all possible messages, every list of \(d\) scores between 0 and 1.

[[diagram:two-dots]]

With thirty scores there’s nothing to draw, but the ruler still works. A message is a list of \(d\) scores, and the **Euclidean distance** between two messages \(x\) and \(x'\) (read “x prime”) is

::: formula
\[ \part{rho}{\rho(x, x')} = \part{norm}{\|x - x'\|} = \part{root}{\sqrt{\textstyle \part{sum}{\sum_{i=1}^d} \part{square}{(\part{gap}{x_i - x'_i})^2}}}. \]

```python
import math

x, u = (0.70, 0.70), (0.65, 0.65)
total = <<sum|sum(<<square|(<<gap|a - b>>) ** 2>> for a, b in zip(x, u))>>
<<rho|rho>> = <<root|math.sqrt(total)>>
<<norm|length>> = math.dist(x, u)
print(round(total, 4), round(rho, 3), round(length, 3))
```

```text
0.005 0.071 0.071
```

- gap: \(x_i\) is score number \(i\) of the message \(x\), and \(x'_i\) is the same score of the other one. This is how far apart they are on that one score.
  Here: \(0.70 - 0.65 = 0.05\), on both scores.
- square: Squaring turns every gap into a size, whatever its sign.
  Here: \(0.0025\), twice.
- sum: Add the squares for \(i = 1, 2, \dots, d\), one per score.
  Here: \(0.005\).
- root: The square root undoes the squaring, so the answer is in score units again.
  Here: \(\sqrt{0.005} \approx 0.071\).
- norm: The double bars are the **norm** of the difference, its length. It’s a second name for the same number, and Python’s `math.dist` computes it.
  Here: `0.071`.
- rho: \(\rho\) (the Greek letter rho) is the name we give the distance: two messages go in, one number comes out.
  Here: \(\rho(x, x') \approx 0.071\).
- all: The straight-line length you’d measure with a ruler between the two dots.
  Here: `0.005 0.071 0.071`.
:::

A function like \(\rho\), from a pair of messages to a distance, is called a **metric**. Any metric would do for the trick. We’ll use the ruler.

## One neighbour, or three?

Here are eight invoices your users labelled, on the two scores.

| message | payment \(x_1\) | sender \(x_2\) | label |
|---|---|---|---|
| A | 0.90 | 0.80 | junk |
| B | 0.85 | 0.40 | junk |
| C | 0.70 | 0.90 | junk |
| D | 0.20 | 0.20 | keep |
| E | 0.30 | 0.70 | keep |
| F | 0.10 | 0.50 | keep |
| G | 0.65 | 0.65 | keep |
| H | 0.40 | 0.10 | keep |

A new one arrives, q3, at (0.70, 0.70). Its closest labelled invoice is G, a real invoice from a supplier you use, only 0.071 away. G says keep.

::: guess
Now let the two next closest invoices vote too, three in all. What happens to q3?

- Still keep, G is by far the closest: Closest, yes. In a vote, though, G gets one ballot like everybody else.
+ It flips to junk: Yes. The next two are C (0.200) and A (0.224), both junk. Two votes beat one.
- The vote ties: With three voters and two labels, somebody always wins.

---

Trust the single closest message and q3 is kept. Ask three and it’s junk. Here are six new invoices, each with its three nearest labelled ones, closest first. **1-NN** copies the first, **3-NN** takes the vote.

| new | three nearest | 1-NN | 3-NN |
|---|---|---|---|
| q1 | B, A, G | junk | junk |
| q2 | D, F, H | keep | keep |
| q3 | G, C, A | keep | junk |
| q4 | H, D, B | keep | keep |
| q5 | B, H, G | junk | keep |
| q6 | E, C, G | keep | keep |

Look at q5: it flips the other way. Its closest message is junk, and the second and third outvote it.
:::

What you just did has a name. **The k-NN rule, short for “k nearest neighbours”, gives a new message the majority label of the \(k\) labelled messages closest to it.** With \(k = 1\) it’s the **1-NN rule**: copy the single closest one.

The 1-NN rule quietly cuts the whole square into patches, one per labelled message. Every point in a patch is closer to that message than to any other, so it gets that message’s label. The picture is called a **Voronoi tessellation**, and the patches are its **cells**.

[[diagram:voronoi]]

::: talk
**One Neighbour:** I found the closest invoice there is, 0.071 away. Why would I ask anyone further off?

**Many Neighbours:** Because your closest one might be the single user who clicked “keep” on something everybody else calls junk. You repeat whatever that one person did.

**One Neighbour:** And you go wandering. Your third neighbour is more than three times as far from q3 as my first.

**Many Neighbours:** It is. On q5 the closest invoice said junk, and two far ones outvoted it.

**One Neighbour:** So neither of us is right everywhere?

**Many Neighbours:** Right. I’m steadier, you stay closer. How many of us to ask is a dial, and somebody has to set it.
:::

::: /guess

::: fold The rule written out: numbering the neighbours, 1-NN, k-NN, and numbers instead of labels
The **domain** \(\mathcal X\) is the set of all messages that could arrive. From here on it’s \(\mathcal X = [0, 1]^d\), all lists of \(d\) scores between 0 and 1, and \(\rho\) is the Euclidean distance. A metric in general is a function \(\rho: \mathcal X \times \mathcal X \to \mathbb R\): it takes a pair of messages and returns a number. The **training sequence** is \(S = ((x_1, y_1), \dots, (x_m, y_m))\): \(m\) messages \(x_i\) with their labels \(y_i\), where the **label set** \(\mathcal Y = \{0, 1\}\) has 0 for keep and 1 for junk.

For each message \(x\), let \(\pi_1(x), \dots, \pi_m(x)\) (the Greek letter pi) be the numbers \(1, \dots, m\) put in order of distance to \(x\), closest first:

::: formula
\[ \part{here}{\rho(x, x_{\pi_i(x)})} \le \part{next}{\rho(x, x_{\pi_{i+1}(x)})} \quad \part{all}{\text{for all } i < m}. \]

```python
import math

X = [(0.9, 0.8), (0.85, 0.4), (0.7, 0.9), (0.2, 0.2),
     (0.3, 0.7), (0.1, 0.5), (0.65, 0.65), (0.4, 0.1)]
x = (0.7, 0.7)
rho = lambda i: math.dist(x, X[i - 1])
pi = sorted(range(1, 9), key=lambda i: (rho(i), i))
print(pi)
print(<<all|all(<<here|rho(pi[i])>> <= <<next|rho(pi[i + 1])>> for i in range(7))>>)
```

```text
[7, 3, 1, 2, 5, 6, 8, 4]
True
```

- here: \(\pi_i(x)\) is a position in the training sequence, the number of the \(i\)-th closest message. So \(x_{\pi_i(x)}\), a subscript inside a subscript, is that message.
  Here: for q3, \(\pi_1 = 7\), which is G, at distance 0.071.
- next: The same for the one after it on the list.
  Here: \(\pi_2 = 3\), which is C, at 0.200.
- all: No message on the list is further from \(x\) than the next one.
  Here: `True`. The sort key `(rho(i), i)` is the tie rule: at exactly equal distances, the smaller number goes first, so the list is well defined.
:::

With the distances, the six new invoices look like this.

- q1 at (0.90, 0.55): B 0.158, A 0.250, G 0.269. 1-NN says junk, 3-NN says junk (2 of 3).
- q2 at (0.15, 0.30): D 0.112, F 0.206, H 0.320. 1-NN says keep, 3-NN says keep (0 of 3).
- q3 at (0.70, 0.70): G 0.071, C 0.200, A 0.224. 1-NN says keep, 3-NN says junk (2 of 3).
- q4 at (0.50, 0.30): H 0.224, D 0.316, B 0.364. 1-NN says keep, 3-NN says keep (1 of 3).
- q5 at (0.75, 0.20): B 0.224, H 0.364, G 0.461. 1-NN says junk, 3-NN says keep (1 of 3).
- q6 at (0.45, 0.85): E 0.212, C 0.255, G 0.283. 1-NN says keep, 3-NN says keep (1 of 3).

The brackets count the junk votes, and the numbers after each letter are distances.

So \(x_{\pi_1(x)}\) is the **nearest neighbour** of \(x\) in \(S\), and \(x_{\pi_1(x)}, \dots, x_{\pi_k(x)}\) are its \(k\) nearest neighbours.

**The k-NN rule.** Fix a number \(k\). Given \(x \in \mathcal X\) (read \(\in\) as “in”), look up the labels \(\{y_{\pi_i(x)} : i \le k\}\) of its \(k\) nearest neighbours and let the majority win. An odd \(k\) avoids tied votes. With \(k = 1\) it is the 1-NN rule,

\[ h_S(x) = y_{\pi_1(x)}. \]
Tip: To label a new message, find the labelled message closest to it and give the same answer.

Here \(h_S\) is the hypothesis built from \(S\), and in words it says: **copy the label of the closest labelled message.**

```python
import math

S = [((0.9, 0.8), 1), ((0.85, 0.4), 1), ((0.7, 0.9), 1),
     ((0.2, 0.2), 0), ((0.3, 0.7), 0), ((0.1, 0.5), 0),
     ((0.65, 0.65), 0), ((0.4, 0.1), 0)]
Q = [(0.9, 0.55), (0.15, 0.3), (0.7, 0.7),
     (0.5, 0.3), (0.75, 0.2), (0.45, 0.85)]

def knn(S, x, k):
    near = sorted(S, key=lambda z: math.dist(z[0], x))[:k]
    return int(sum(y for _, y in near) > k / 2)

print([knn(S, x, 1) for x in Q])
print([knn(S, x, 3) for x in Q])
```

It prints `[1, 0, 0, 0, 1, 0]` and `[1, 0, 1, 0, 0, 0]`: the last two columns of the table, with 1 for junk.

**Numbers instead of labels.** If \(\mathcal Y = \mathbb R\), the real numbers, say a spam rating you want to predict, the natural answer is the average over the neighbours, \(h_S(x) = \frac1k \sum_{i=1}^k y_{\pi_i(x)}\): add up the \(k\) values and divide by \(k\). If q1’s three neighbours B, A, G carry 1, 1 and 0, that’s \(2/3\).

**Any recipe at all.** Voting and averaging are two choices of a function \(\phi\) (the Greek letter phi), \(\phi: (\mathcal X \times \mathcal Y)^k \to \mathcal Y\), which takes \(k\) message-label pairs and returns a label. The k-NN rule with respect to \(\phi\) is

::: formula
\[ \part{h}{h_S(x)} = \part{phi}{\phi}\big( \part{first}{(x_{\pi_1(x)}, y_{\pi_1(x)})}, \dots, \part{last}{(x_{\pi_k(x)}, y_{\pi_k(x)})} \big). \]

```python
import math

S = [((0.9, 0.8), 1), ((0.85, 0.4), 1), ((0.7, 0.9), 1),
     ((0.2, 0.2), 0), ((0.3, 0.7), 0), ((0.1, 0.5), 0),
     ((0.65, 0.65), 0), ((0.4, 0.1), 0)]
x, k = (0.9, 0.55), 3
near = sorted(S, key=lambda z: math.dist(z[0], x))[:k]
mean = lambda pairs: sum(y for _, y in pairs) / len(pairs)
vote = lambda pairs: int(mean(pairs) > 1 / 2)
for <<phi|phi>> in (vote, mean):
    print(<<first|near[0][1]>>, <<last|near[-1][1]>>, round(<<h|phi(near)>>, 3))
```

```text
1 0 1
1 0 0.667
```

- first: The nearest example, as a pair: the message and its label. The program prints just the label.
  Here: B, junk.
- last: The \(k\)-th nearest, again with its label. The dots stand for the ones in between.
  Here: with \(k = 3\), the third is G, keep.
- phi: The fixed recipe that reads the \(k\) pairs.
  Here: first a majority vote, then a plain average.
- h: What the filter answers on \(x\).
  Here: 1 by vote, \(0.667\) by average.
- all: Find the \(k\) nearest labelled examples and let one fixed recipe turn them into a prediction.
  Here: the same three neighbours, two answers.
:::

A weighted average, with weights that depend on how far each neighbour is, is a third choice of \(\phi\).

**Scoring a filter.** For the rest of the lesson the labels are 0 and 1, and a wrong label costs 1. That’s the **0-1 loss**, \(\ell(h, (x, y)) = \mathbb 1[h(x) \neq y]\), where the **indicator** \(\mathbb 1[\cdot]\) is 1 when the statement inside is true and 0 when it isn’t. If q3 turns out to be junk, 1-NN’s “keep” costs 1 and 3-NN’s “junk” costs 0.
:::

## Still a bet

Something odd just happened. Almost every learner so far started by fixing a hypothesis class, the rules it was allowed to return, and then searched it. This one searched nothing. It keeps the labelled messages and looks things up when asked.

That should worry you. [Lesson 1’s](../../01-learning-needs-a-bias/3-page/3-page.html) memorizer also kept everything and looked things up, and it learned nothing. And [lesson 5](../../05-no-free-lunch/3-page/3-page.html) showed that a learner with no prior assumption at all has some world where it fails.

The difference is one word: *close*. The memorizer knows only the messages it has seen exactly, and says keep to all the rest. Nearest neighbour borrows the answer of one that’s nearly the same, the way lesson 1’s rat turns down a new food because it tastes like the one that made it ill. That borrowing is a bet: **close messages have nearly the same chance of being junk.** The bias hasn’t gone away. It moved out of the class and into the distance. If you measure distance on the wrong things, you bet wrong.

## Thirty scores, worse filter

Time to see what went wrong with the invoices. Here’s the secret behind the mail, which you, unlike the filter, are allowed to know.

Every one of the thirty scores of a message is drawn at random between 0 and 1, all values equally likely, each on its own. And users don’t all agree: show one invoice to ten people and maybe seven click “junk”. Call the chance that message \(x\) is labelled junk \(\eta(x)\), with the Greek letter eta:

\[ \eta(x) = \mathbb P[y = 1 \mid x], \]

read “the probability that the label is junk, given the message”. In this world it depends on the payment score \(x_1\) and the sender score \(x_2\) only:

::: formula
\[ \part{eta}{\eta(x)} = \part{cap}{\min\{1, \part{floor}{\max\{0,\; \part{raw}{2x_1 + 2x_2 - 1.5}\}}\}}. \]

- raw: A number that grows with both scores. It can fall below 0 or climb above 1, which no probability may.
  Here: \(1.2 + 1.0 - 1.5 = 0.7\). At (0.2, 0.3) it’s \(-0.5\), and at (0.9, 0.8) it’s \(1.9\).
- floor: Take the larger of 0 and that number, so anything negative becomes 0.
  Here: \(0.7\) stays, \(-0.5\) becomes 0.
- cap: Take the smaller of 1 and that, so anything above 1 becomes 1. The two together **clip** the number into \([0, 1]\).
  Here: \(1.9\) becomes 1.
- eta: The chance users call this message junk.
  Here: \(\eta = 0.7\).
- all: The chance of junk rises in a straight line with the two scores, held between 0 and 1.
  Here: 0.7.
:::

So low payment and sender scores (\(x_1 + x_2 \le 0.75\)) are always keep, high ones (\(x_1 + x_2 \ge 1.25\)) always junk, and in between lies a band where users disagree. The other twenty-eight scores say nothing about junk. Nothing at all.

Parcel notices and invoices both live in this world. The parcel team and the invoice team had the same kind of mail and the same rule. The only difference was which numbers went into the ruler.

::: guess
With all thirty scores and 1,000 labelled invoices, how close is a new invoice’s nearest neighbour, compared with a labelled invoice picked at random?

- About a hundredth as far: That’s what a thousand messages buy when there are only one or two scores: a thirtieth, or less. Thirty is another planet.
- About a tenth as far: Still hoping “nearest” means “near”. Count how many directions there are to be different in.
+ About two thirds as far: Yes. The nearest one is barely closer than a random one.

---

In thirty scores the nearest neighbour sits at about 1.47, and a random labelled invoice at about 2.22. “Nearest” has almost stopped meaning anything.

Here’s why. For two random scores, the squared gap averages \(1/6\). The two scores that matter add about \(2/6\) to the squared distance, and the twenty-eight that don’t add about \(28/6\). The nearest neighbour is picked mostly by noise.
:::

::: /guess

Your turn. The lab takes one bet, then hands you the slider: how many scores go into the ruler.

[[lab]]

## Close has to mean alike

Dropping the noise works, and you measured it. But a measurement is about one batch of mail, and your manager will ask for a promise. To prove anything, “close messages have similar labels” needs to be a sentence with numbers in it.

Take the invoice at (0.6, 0.5), where 70% of users say junk, and nudge it to (0.62, 0.52). The ruler says you moved about 0.028. The chance of junk moved from 0.70 to 0.78, a change of 0.08. That’s about 2.83 times the distance, and in this world it’s never more than that. Close messages, close chances of junk, at a fixed exchange rate.

**Definition (c-Lipschitz).** A function \(\eta: \mathcal X \to [0, 1]\) is **c-Lipschitz**, for a constant \(c > 0\), if for all messages \(x, x' \in \mathcal X\)

::: formula
\[ \part{change}{|\eta(x) - \eta(x')|} \le \part{c}{c}\, \part{dist}{\|x - x'\|}. \]

- change: How much the chance of junk differs between the two messages. The single bars are the absolute value: the size of a change, ignoring its sign.
  Here: \(|0.70 - 0.78| = 0.08\).
- dist: How far apart the two messages are.
  Here: about 0.028.
- c: The exchange rate. A small \(c\) means junk changes gently from message to message. A large \(c\) means a tiny change of scores can flip the odds.
  Here: \(c = 2\sqrt 2 \approx 2.83\).
- all: Move a distance \(r\), and the chance of junk changes by at most \(c \cdot r\).
  Here: a diagonal nudge uses the whole allowance, \(0.08\) out of \(0.08\).
:::

This is a property of the world, not something you choose. ([Lesson 12a](../../12a-convexity/3-page/3-page.html) used the same word for losses.)

[[diagram:lipschitz]]

::: fold Why this world’s c is 2√2, with a brute-force check
Before clipping, \(2x_1 + 2x_2 - 1.5\) changes by \(2(x'_1 - x_1) + 2(x'_2 - x_2)\). The **Cauchy–Schwarz inequality** says that a sum of products \(a_1 b_1 + a_2 b_2\) is, in size, at most the length of \(a\) times the length of \(b\). So the change is at most \(\|(2, 2)\| \cdot \|x' - x\| = 2\sqrt 2\, \|x' - x\|\). Clipping never moves two numbers further apart than they were, so it keeps the bound. The noise scores don’t enter \(\eta\) at all, so the same constant works with thirty scores.

```python
import math, random

def eta(x):
    return min(1.0, max(0.0, 2 * x[0] + 2 * x[1] - 1.5))

rng, worst = random.Random(0), 0.0
nudge = lambda t: t + rng.uniform(-0.01, 0.01)
for _ in range(200_000):
    x = (rng.random(), rng.random())
    u = (nudge(x[0]), nudge(x[1]))
    if math.dist(x, u) > 0:
        worst = max(worst, abs(eta(x) - eta(u)) / math.dist(x, u))
print(round(worst, 3), round(2 * math.sqrt(2), 3))
```

It prints `2.828 2.828`: the worst ratio found is the constant, reached by stepping diagonally inside the band.
:::

One more number. When users disagree, no filter gets everything right. On an invoice with \(\eta = 0.7\), saying junk is wrong 30% of the time, and saying keep 70%. So the best you can do there is say junk and accept being wrong 30% of the time. [Lesson 3](../../03-a-formal-learning-model/3-page/3-page.html) called the filter that always picks the likelier label (junk when \(\eta \ge 1/2\)) the **Bayes optimal predictor** \(f_{\mathcal D}\), where \(\mathcal D\) is the distribution that says how often each message and label arrive. Its error is the **Bayes risk**, the floor under every filter:

::: formula
\[ \part{risk}{L_{\mathcal D}(f_{\mathcal D})} = \part{avg}{\mathbb E_{\part{draw}{x \sim \mathcal D_x}}} \part{best}{\big[ \min\{\part{junk}{\eta(x)}, \part{keep}{1 - \eta(x)}\} \big]}. \]

- junk: How often “keep” is wrong on this message.
  Here: \(0.7\).
- keep: How often “junk” is wrong on it.
  Here: \(0.3\).
- best: The smaller of the two: the error of the best choice there.
  Here: \(0.3\).
- draw: \(x \sim \mathcal D_x\) reads “\(x\) is drawn from \(\mathcal D_x\)”, the distribution of the messages alone: a fresh message arrives. Here all scores are equally likely, so a fine grid of messages stands in for the draw.
  Here: \(400 \times 400\) messages.
- avg: \(\mathbb E\), the **expectation**, is the average over that random message.
  Here: a plain average over the grid.
- risk: The Bayes risk. \(L_{\mathcal D}(h)\) is the **true risk** of a filter \(h\), the chance it mislabels a fresh example.
  Here: \(11/96 \approx 0.115\).
- all: The error nobody can avoid, averaged over all messages.
  Here: `0.1146`.
:::

## A promise in four steps

This is the hardest part. Take the coins first, then the boxes. The proofs are in two folds, and you can skip both the first time.

One thing before we start. The filter depends on which invoices happened to get labelled. So the promise is about the average: draw the thousand labels again and again, and ask how often the filter is wrong.

### 1. Even a perfect twin is a coin

A new message is junk with chance \(p = 0.7\). Its label is one user’s click: a coin. Now give the filter the best luck there is, a labelled neighbour that is a **perfect twin**, junk with chance 0.7 too. The twin’s label is another click, another coin. The filter is wrong when the two coins come up different: junk then keep, or keep then junk, \(2 \times 0.7 \times 0.3 = 0.42\).

The best possible filter says junk and is wrong 0.3 of the time. So the twin costs 0.42, less than \(2 \times 0.3\). That holds for any \(p\), since \(2p(1-p)\) is never more than twice the smaller of \(p\) and \(1-p\). **Copying a perfect twin costs at most twice the best.**

### 2. Your neighbour isn’t a twin

The real neighbour is a slightly different message, junk with chance \(q = 0.6\).

::: guess
Two independent coins: the first says junk with probability 0.7, the second with probability 0.6. How often do they disagree?

- 0.10: That’s how far apart the two biases are. Even two coins with the same bias disagree a lot.
- 0.42: That’s the twin, with both biases 0.7. This neighbour is a bit different.
+ 0.46: Yes. Junk then keep is \(0.7 \times 0.4 = 0.28\), keep then junk is \(0.3 \times 0.6 = 0.18\).

---

\(0.28 + 0.18 = 0.46\). That is the twin’s 0.42, plus 0.04 for not being a twin.
:::

::: formula
\[ \begin{aligned} \part{differ}{\mathbb P[y \neq y']} &= \part{one}{q(1 - p)} + \part{two}{(1 - q)p} \\ &= \part{same}{2p(1 - p)} + \part{gap}{(p - q)(2p - 1)}. \end{aligned} \]

```python
p, q = 0.7, 0.6
<<one|one = q * (1 - p)>>
<<two|two = (1 - q) * p>>
<<differ|differ = one + two>>
<<same|same = 2 * p * (1 - p)>>
<<gap|gap = (p - q) * (2 * p - 1)>>
print(round(differ, 2), round(same, 2), round(gap, 2))
```

```text
0.46 0.42 0.04
```

- one: \(y'\), the neighbour’s label, is junk while \(y\), the new message’s label, is keep.
  Here: \(0.6 \times 0.3 = 0.18\).
- two: The other way round.
  Here: \(0.4 \times 0.7 = 0.28\).
- differ: \(\mathbb P[y \neq y']\), the chance the two coins disagree, which is when the filter is wrong.
  Here: \(0.46\).
- same: What you’d pay if the neighbour’s coin were exactly like yours, \(q = p\). Even a perfect twin is a coin.
  Here: \(2 \times 0.7 \times 0.3 = 0.42\).
- gap: The penalty for the neighbour being a different message. Since \(2p - 1\) is between \(-1\) and 1, it’s never bigger than the difference \(|p - q|\).
  Here: \(0.1 \times 0.4 = 0.04\), under \(0.1\).
- all: Two coins disagree as often as two twins would, plus a correction for how different they are.
  Here: \(0.46 = 0.42 + 0.04\).
:::

The extra 0.04 is never more than the difference between the two biases, here 0.1. And Lipschitz says that difference is at most \(c\) times the distance between the two messages. **Not being a twin costs at most \(c\) times the distance.**

So, on average: wrong at most twice the best, plus \(c\) times the distance to the nearest neighbour. All that’s left is to show the distance gets small.

::: /guess

::: fold Steps 1 and 2 in full: the lemma, its proof, and a simulation
**Lemma (error through distance).** Let \(\mathcal X = [0, 1]^d\), \(\mathcal Y = \{0, 1\}\), and let \(\mathcal D\) be a distribution over \(\mathcal X \times \mathcal Y\) whose conditional probability of junk \(\eta\) is c-Lipschitz. Let \(S \sim \mathcal D^m\) and let \(h_S\) be the 1-NN rule on \(S\). Then

::: formula
\[ \begin{aligned} &\part{risk}{\mathbb E_{S \sim \mathcal D^m}[L_{\mathcal D}(h_S)]} \\ &\quad \le \part{bayes}{2\, L_{\mathcal D}(f_{\mathcal D})} \\ &\qquad + \part{c}{c}\, \part{dist}{\mathbb E_{S, x}\big[ \|x - x_{\pi_1(x)}\| \big]}. \end{aligned} \]

```python
import math, random

def eta(x):
    return min(1.0, max(0.0, 2 * x[0] + 2 * x[1] - 1.5))
def point(rng):
    return (rng.random(), rng.random())

rng, m, runs = random.Random(2), 1000, 2000
err = dist = 0.0
for _ in range(runs):
    S = [point(rng) for _ in range(m)]
    x = point(rng)
    nn = min(S, key=lambda s: math.dist(s, x))
    p, q = eta(x), eta(nn)
    err += q * (1 - p) + (1 - q) * p
    <<dist|dist += math.dist(x, nn)>>
<<c|c = 2 * math.sqrt(2)>>
<<bayes|twice = 2 * 11 / 96>>
print(round(<<risk|err / runs>>, 3), round(twice + c * dist / runs, 3))
```

```text
0.152 0.275
```

- dist: Here \(S \sim \mathcal D^m\) and \(x \sim \mathcal D_x\) are both random. The distance from a fresh message \(x\) to its nearest neighbour \(x_{\pi_1(x)}\), averaged over both random things at once, the training sequence and the message.
  Here: about 0.016 with a thousand labels on two scores.
- c: The Lipschitz constant, which turns distance into a change of odds.
  Here: \(2\sqrt 2\).
- bayes: Twice the Bayes risk. The price of copying a coin.
  Here: \(2 \times 11/96 \approx 0.229\).
- risk: The average true risk of the 1-NN filter. The program doesn’t flip the coins, it adds up their chance to disagree.
  Here: about 0.152.
- all: The average risk is at most twice the unavoidable error, plus \(c\) times the average distance to the nearest neighbour.
  Here: \(0.152 \le 0.275\).
:::

*Proof.* We go in five steps.

::: steps
**The average risk is one probability.** For a fixed \(S\), \(L_{\mathcal D}(h_S) = \mathbb P_{(x, y) \sim \mathcal D}[h_S(x) \neq y]\), a probability over a fresh example drawn independently of \(S\). So \(\mathbb E_S[L_{\mathcal D}(h_S)]\) is the chance that, drawing both \(S\) and \((x, y)\), the label \(y\) differs from \(y_{\pi_1(x)}\).
Why: averaging a conditional probability over the thing it conditions on gives the joint probability (the law of total expectation, on the indicator \(\mathbb 1[h_S(x) \neq y]\)).

**Messages first, labels second.** Drawing \((x_i, y_i)\) from \(\mathcal D\) is the same as drawing \(x_i \sim \mathcal D_x\) and then \(y_i\) with \(\mathbb P[y_i = 1 \mid x_i] = \eta(x_i)\). So first draw the messages \(x_1, \dots, x_m\) and the fresh \(x\). That already fixes the nearest neighbour, call it \(x' = x_{\pi_1(x)}\). Then draw the labels.
Why: \(\pi_1(x)\) depends on distances only, never on labels.

**Two independent coins.** Given all the messages, \(y\) is 1 with probability \(\eta(x)\), the neighbour’s label \(y'\) is 1 with probability \(\eta(x')\), and the two are independent. So \(\mathbb E_S[L_{\mathcal D}(h_S)] = \mathbb E_{x_1, \dots, x_m, x}\big[\mathbb P_{y \sim \eta(x),\, y' \sim \eta(x')}[y \neq y']\big]\), where \(y \sim p\) means a label that is 1 with probability \(p\) and 0 otherwise. The inner \(\mathbb P\) tosses the two coins for fixed messages, and the outer \(\mathbb E\) averages over the messages.
Why: the \(m + 1\) examples are independent, so each label depends on its own message only.

**Lipschitz bounds the penalty.** Write \(p = \eta(x)\), \(q = \eta(x')\), and put \(q = p - (p - q)\) in the first term and \(1 - q = (1 - p) + (p - q)\) in the second: \(q(1-p) + (1-q)p = p(1-p) - (p - q)(1 - p) + (1 - p)p + (p - q)p = 2p(1-p) + (p - q)(2p - 1)\). Since \(|2p - 1| \le 1\) and \(|p - q| \le c\|x - x'\|\), this gives \(\mathbb P[y \neq y'] \le 2\eta(x)(1 - \eta(x)) + c\,\|x - x'\|\).
Why: \(0 \le p \le 1\), and \(\eta\) is c-Lipschitz.

**Compare with the Bayes risk.** Averaging the last line, and using linearity of expectation (the average of a sum is the sum of the averages), \(\mathbb E_S[L_{\mathcal D}(h_S)] \le \mathbb E_x[2\eta(x)(1 - \eta(x))] + c\, \mathbb E_{S, x}[\|x - x_{\pi_1(x)}\|]\). Then, for any \(p \in [0, 1]\), \(p(1 - p) \le \min\{p, 1 - p\}\), so the first term is at most \(2 L_{\mathcal D}(f_{\mathcal D})\). \(\blacksquare\)
Why: \(p(1-p)\) is \(\min\{p, 1-p\}\) times \(\max\{p, 1-p\}\), and the max is at most 1.
:::

Where does the room between 0.152 and 0.275 come from? Average \(2\eta(1-\eta)\) and \(2\min\{\eta, 1-\eta\}\) over the grid:

```python
def eta(x):
    return min(1.0, max(0.0, 2 * x[0] + 2 * x[1] - 1.5))

n = 400
grid = [((i + 0.5) / n, (j + 0.5) / n)
        for i in range(n) for j in range(n)]
coin = [2 * eta(x) * (1 - eta(x)) for x in grid]
bayes = [2 * min(eta(x), 1 - eta(x)) for x in grid]
print(round(sum(coin) / len(coin), 3),
      round(sum(bayes) / len(bayes), 3))
```

It prints `0.151 0.229`. So the 1-NN filter really pays about \(2\eta(1-\eta)\) per message: the 0.152 above is almost the 0.151 of a perfect twin. On the way to 0.275 the proof gives away two things. It charges \(c\) times the distance, about 0.046, where the neighbour not being a twin really cost about 0.001. And it swaps 0.151 for 0.229, twice the Bayes risk. The second is the bigger loss.

A sign slip in the algebra would sink the whole argument, so here it is checked on a grid of \(p\) and \(q\):

```python
grid = [i / 100 for i in range(101)]
gap = 0.0
for p in grid:
    for q in grid:
        differ = q * (1 - p) + (1 - q) * p
        split = 2 * p * (1 - p) + (p - q) * (2 * p - 1)
        gap = max(gap, abs(differ - split))
        assert differ <= 2 * p * (1 - p) + abs(p - q) + 1e-12
    assert min(p, 1 - p) >= p * (1 - p)
print(gap < 1e-12)
```

It prints `True`: the identity holds on all 10,201 pairs, and neither inequality ever fails.
:::

### 3. Boxes keep the neighbour close

Chop the square into a 5 by 5 grid: 25 boxes of side 0.2. If the new message lands in a box that holds a labelled one, its nearest neighbour is at most a box diagonal away, about 0.283. Our q3 at (0.70, 0.70) shares a box with G.

If it lands in a box with nobody in it, all bets are off: the neighbour could be as far as the diagonal of the whole square, about 1.414.

[[diagram:boxes]]

### 4. Small boxes are close, and often empty

So how often is your box empty? Here’s a neat way to count. Draw 1,001 messages instead of 1,000, and pick one of them at random to play the new one. Its box is empty of labelled messages exactly when it’s **alone** in its box. With 25 boxes, at most 25 messages can be alone, one per box. So the chance is at most \(25/1001\), about 2.5%. With \(r\) boxes and \(m\) labels it’s at most \(r/(m+1)\).

Now add the two cases: one box diagonal, plus 1.414 times the chance of an empty box. With 1,000 labels:

| box side | diagonal | for empty boxes | average distance, at most |
|---|---|---|---|
| 0.5 | 0.71 | 0.01 | 0.72 |
| 0.1 | 0.14 | 0.14 | 0.28 |
| 0.05 | 0.07 | 0.57 | 0.64 |

Boxes too big, and the neighbour may be far inside its own box. Too small, and there are holes everywhere. **There’s a best size in between.** More labels let you use smaller boxes. More scores work against you: halving the side gives \(2^d\) times as many boxes. Choose the side well, and in \([0,1]^d\) the average distance is at most \(4\sqrt d\, m^{-1/(d+1)}\).

::: fold Steps 3 and 4 in full: the distance bound, and a sharper missed-mass lemma
**The count, exactly.** Give every boundary point to one box, so the \(r\) boxes don’t overlap. Draw \(m + 1\) messages independently from \(\mathcal D_x\) and pick one of them at random to be the fresh \(x\); the other \(m\) are the training messages. That is the same experiment as before. The box of \(x\) is empty of training messages exactly when \(x\) is alone in it among all \(m + 1\). Each box holds at most one lonely message, so at most \(r\) of the \(m + 1\) are lonely, and the chance that the random one is lonely is at most \(r/(m+1)\). That chance is the expected missed mass. No calculus needed.

A closer look gives an even smaller ceiling, with \(me\) in place of \(m + 1\).

**Lemma (missed mass).** Let \(C_1, \dots, C_r\) be subsets of a domain \(\mathcal X\), and let \(S\) be a sequence of \(m\) points drawn i.i.d. (independently, each from the same distribution) from a distribution \(\mathcal D\) over \(\mathcal X\). Then

::: formula
\[ \part{exp}{\mathbb E_{S \sim \mathcal D^m}}\Big[ \part{sum}{\sum}_{\part{missed}{i \,:\, C_i \cap S = \emptyset}} \part{prob}{\mathbb P[C_i]} \Big] \le \part{bound}{\frac{r}{me}}. \]

```python
import math, random

r, m = 25, 40
<<prob|P = [1 / 40] * 10 + [0.05] * 15>>
rng, runs, total = random.Random(3), 20_000, 0.0
for _ in range(runs):
    hit = set(rng.choices(range(r), weights=P, k=m))
    <<sum|total += sum(p for i, p in enumerate(P) <<missed|if i not in hit>>)>>
<<exp|average = total / runs>>
exact = sum(p * (1 - p) ** m for p in P)
<<bound|limit = r / (m * math.e)>>
print(round(average, 3), round(exact, 3), round(limit, 3))
```

```text
0.187 0.187 0.23
```

- prob: \(\mathbb P[C_i]\) is the chance that one random point lands in set \(C_i\).
  Here: ten sets at \(1/40\) and fifteen at 0.05, adding up to 1.
- missed: \(C_i \cap S\) is the points of \(S\) inside \(C_i\) (read \(\cap\) as “and also in”), and \(\emptyset\) is the empty set. So this picks the sets that none of the \(m\) points landed in.
  Here: the indices that are not in `hit`.
- sum: Add their probabilities. This is the **missed mass**.
  Here: one number per draw of \(S\).
- exp: Average it over the random draw of \(S\).
  Here: over 20,000 draws, 0.187, the same as the exact value \(\sum_i \mathbb P[C_i](1 - \mathbb P[C_i])^m\).
- bound: The ceiling: the number of sets over \(m\) times \(e\).
  Here: \(25 / (40e) \approx 0.23\).
- all: On average, the sets a random sample misses carry at most \(r/(me)\) of the probability.
  Here: \(0.187 \le 0.23\).
:::

*Proof.*

::: steps
**One set at a time.** The missed mass is \(\sum_{i=1}^r \mathbb P[C_i] \cdot \mathbb 1[C_i \cap S = \emptyset]\), so its expectation is \(\sum_{i=1}^r \mathbb P[C_i] \cdot \mathbb P_S[C_i \cap S = \emptyset]\).
Why: the numbers \(\mathbb P[C_i]\) are fixed, and expectation is linear.

**The chance of a miss.** A single point misses \(C_i\) with probability \(1 - \mathbb P[C_i]\), so all \(m\) miss with probability \((1 - \mathbb P[C_i])^m \le e^{-\mathbb P[C_i]\, m}\). For a set of probability \(1/40\) and 40 points, that’s \((39/40)^{40} \approx 0.363 \le e^{-1} \approx 0.368\).
Why: the points are independent, and \(1 - a \le e^{-a}\) for every real \(a\) (\(e^{-a}\) is convex and \(1 - a\) is its tangent line at 0).

**The worst size of a set.** So each term is at most \(a e^{-ma}\), with \(a = \mathbb P[C_i]\). This is largest at \(a = 1/m\), where it equals \(\frac{1}{me}\). There are \(r\) terms. \(\blacksquare\)
Why: the derivative is \(e^{-ma}(1 - ma)\), positive for \(a < 1/m\) and negative after. A grid of values of \(a\) agrees: with \(m = 40\), the largest \(a e^{-40a}\) is \(1/(40e) \approx 0.0092\).
:::

Now the boxes. Pick a whole number \(T\) and let \(\varepsilon = 1/T\). Cut each of the \(d\) axes of \([0, 1]^d\) into \(T\) slices, and take all combinations. With \([T]\) for the list \(1, \dots, T\), the set \([T]^d\) holds all lists of \(d\) such numbers, and each list \(\alpha = (\alpha_1, \dots, \alpha_d) \in [T]^d\) (the Greek letter alpha) names a box:

::: formula
\[ \part{box}{C_\alpha} = \{ x : \part{every}{x_j} \in [\part{left}{(\alpha_j - 1)/T},\; \part{right}{\alpha_j/T}] \part{all}{\text{ for every } j} \}. \]

```python
import math

T, x = 5, (0.65, 0.65)
<<box|alpha>> = tuple(max(1, math.ceil(t * T)) for t in x)
inside = <<all|all(<<left|(a - 1) / T>> <= <<every|xj>> <= <<right|a / T>>
             for xj, a in zip(x, alpha))>>
print(alpha, inside, T ** 2, round(math.sqrt(2) / T, 3))
```

```text
(4, 4) True 25 0.283
```

- every: \(x_j\) is score \(j\) of the message.
  Here: G has 0.65 on both.
- left: The left edge of slice number \(\alpha_j\).
  Here: \(3/5 = 0.6\).
- right: Its right edge.
  Here: \(4/5 = 0.8\).
- all: Each score has to sit in its own slice.
  Here: both scores of G do, so `True`.
- box: The box holds every message that passes. There are \(r = T^d\) boxes, covering the whole cube.
  Here: \(\alpha = (4, 4)\), one of 25 boxes, the one q3 is in too.
:::

Two points in the same box differ by at most \(\varepsilon\) on each score, so they’re at most \(\sqrt{d\varepsilon^2} = \sqrt d\,\varepsilon\) apart, a box diagonal. Any two points of the cube are at most \(\sqrt d\) apart.

**For one fixed \(S\).** Draw a fresh \(x\). If a box containing \(x\) also holds a training message, the nearest neighbour is within \(\sqrt d\,\varepsilon\). Otherwise \(x\) lies in the union of the missed boxes, and the neighbour is still within \(\sqrt d\). So

::: formula
\[ \part{dist}{\mathbb E_x\big[\|x - x_{\pi_1(x)}\|\big]} \le \part{near}{\sqrt d\, \varepsilon} + \part{far}{\sqrt d} \sum_{\part{missed}{i : C_i \cap S = \emptyset}} \part{mass}{\mathbb P[C_i]}. \]

```python
import math, random

rng = random.Random(0)
S = [(rng.random(), rng.random()) for _ in range(40)]
hit = {(int(5 * a), int(5 * b)) for a, b in S}
<<missed|missed = [(i, j) for i in range(5) for j in range(5)
          if (i, j) not in hit]>>
<<mass|mass = len(missed) / 25>>
bound = <<near|math.sqrt(2) * 0.2>> + <<far|math.sqrt(2)>> * mass
fresh = [(rng.random(), rng.random()) for _ in range(2000)]
<<dist|dist = sum(min(math.dist(x, s) for s in S) for x in fresh) / 2000>>
print(len(missed), round(dist, 3), round(bound, 3))
```

```text
7 0.085 0.679
```

- missed: The boxes with no training message in them.
  Here: 7 of the 25, for this draw of 40 points.
- mass: Their share of the mail. Every box of this grid holds \(1/25\).
  Here: \(7/25 = 0.28\).
- near: The case where the fresh message shares a box: at most one box diagonal. We even count it with probability 1.
  Here: \(0.283\).
- far: The case where it doesn’t: at most the diagonal of the cube, times the chance of that case.
  Here: \(1.414 \times 0.28\).
- dist: The average distance to the nearest neighbour, with \(S\) held still.
  Here: 0.085, well under the bound.
- all: At most one box diagonal, plus a cube diagonal times the missed mass.
  Here: \(0.085 \le 0.679\).
:::

The chance of landing in the union of the missed boxes is at most the sum of their chances: that’s the **union bound** of [lesson 2](../../02-a-gentle-start/3-page/3-page.html).

**Averaging over \(S\).** The boxes are fixed sets and the training messages are i.i.d. from \(\mathcal D_x\), so the count applies with \(r = T^d\):

::: formula
\[ \part{dist}{\mathbb E_{S, x}\big[\|x - x_{\pi_1(x)}\|\big]} \le \part{diag}{\sqrt d} \Big( \part{box}{\varepsilon} + \part{miss}{\frac{T^d}{m + 1}} \Big). \]

```python
import math

d, m, T = 2, 1000, 5
<<box|eps = 1 / T>>
<<miss|missed = T ** d / (m + 1)>>
<<dist|bound>> = <<diag|math.sqrt(d)>> * (eps + missed)
print(round(missed, 4), round(bound, 3))
```

```text
0.025 0.318
```

- box: The box side.
  Here: \(0.2\).
- miss: The ceiling on the missed mass, with \(r = T^d\) boxes. The lemma’s \(T^d/(me)\) works too, and is smaller.
  Here: \(25 / 1001 \approx 0.025\).
- diag: Both cases are multiples of \(\sqrt d\).
  Here: \(1.414\).
- dist: The distance to the nearest neighbour, now averaged over the training sequence too.
  Here: at most 0.318 with a thousand labels.
- all: A box diagonal, plus a cube diagonal times the average missed mass.
  Here: `0.318`.
:::

**Choosing the box size.** Let \(u = m^{1/(d+1)}\), the \((d+1)\)-th root of \(m\), so \(u^{d+1} = m\). For \(m = 1{,}000\) and \(d = 2\), \(u = 10\).

If \(u \ge 2\), take \(T = \lceil u/2 \rceil\), where \(\lceil \cdot \rceil\) rounds up to a whole number. Then \(T \ge u/2\), so \(\varepsilon = 1/T \le 2/u\). Also \(T \le u/2 + 1 \le u\) (because \(u \ge 2\)), so \(T^d \le u^d\) and \(\frac{T^d}{m+1} \le \frac{u^d}{u^{d+1}} = \frac{1}{u}\). Since \(1/u = m^{-1/(d+1)}\), together:

::: formula
\[ \begin{aligned} \part{dist}{\mathbb E_{S, x}\big[\|x - x_{\pi_1(x)}\|\big]} &\le \sqrt d \Big(\part{two}{2} + \part{miss}{1}\Big) \part{shrink}{m^{-1/(d+1)}} \\ &\le \part{four}{4\sqrt d\, m^{-1/(d+1)}}. \end{aligned} \]

```python
import math

d, m = 2, 1000
<<shrink|shrink = m ** (-1 / (d + 1))>>
middle = math.sqrt(d) * (<<two|2>> + <<miss|1>>) * shrink
<<four|last = 4 * math.sqrt(d) * shrink>>
print(<<dist|round(middle, 3)>>, round(last, 3))
```

```text
0.424 0.566
```

- shrink: One over the \((d+1)\)-th root of \(m\): it gets smaller as labels pile up.
  Here: \(1000^{-1/3} = 0.1\).
- two: The box term, \(\varepsilon \le 2/u\).
  Here: 2.
- miss: The missed-mass term.
  Here: 1.
- four: \(2 + 1 = 3\), rounded up to 4 (with the lemma it’s \(2 + 1/e\)). We keep 4 because it’s the usual constant and every later number uses it.
  Here: \(0.566\).
- dist: So the distance we were after is at most this.
  Here: at most 0.424, and so at most 0.566.
- all: The average nearest-neighbour distance is at most \(4\sqrt d\) over the \((d+1)\)-th root of the number of labels.
  Here: `0.424 0.566`.
:::

If \(u < 2\), then \(m^{-1/(d+1)} > 1/2\), so \(4\sqrt d\, m^{-1/(d+1)} > 2\sqrt d\), and the inequality holds anyway, since nothing in the cube is further than \(\sqrt d\). \(\blacksquare\)

**Putting it together** proves the theorem below: insert this distance bound into the error-through-distance lemma of steps 1 and 2.

How loose is the box argument? Here’s the real average distance in two dimensions, next to the box bound and the final one:

```python
import math, random

def mean_nn_dist(m, d, rng, queries=300):
    S = [[rng.random() for _ in range(d)] for _ in range(m)]
    total = 0.0
    for _ in range(queries):
        x = [rng.random() for _ in range(d)]
        total += min(math.dist(s, x) for s in S)
    return total / queries

rng, d = random.Random(4), 2
for m in (100, 1000, 10000):
    T = math.ceil(m ** (1 / (d + 1)) / 2)
    boxes = math.sqrt(d) * (T ** d / (m + 1) + 1 / T)
    final = 4 * math.sqrt(d) * m ** (-1 / (d + 1))
    print(m, round(mean_nn_dist(m, d, rng), 4),
          round(boxes, 3), round(final, 3))
```

It prints `100 0.0549 0.597 1.219`, `1000 0.0159 0.318 0.566` and `10000 0.005 0.146 0.263`. In two dimensions the real distance shrinks roughly like \(m^{-1/2}\), the bound only like \(m^{-1/3}\). A box argument pays for boxes, not for the actual geometry.
:::

### The promise

Now just add up what you’ve seen: twice the best (step 1), plus \(c\) times the distance (step 2), where the average distance is at most \(4\sqrt d\, m^{-1/(d+1)}\) (steps 3 and 4).

To write it down, three names. \(S \sim \mathcal D^m\) means that the \(m\) labelled examples are drawn independently from \(\mathcal D\). \(h_S\) is the 1-NN filter built from them. And \(\mathbb E_{S \sim \mathcal D^m}[L_{\mathcal D}(h_S)]\) is its true risk, averaged over that draw.

**Theorem (the 1-NN guarantee).** Let \(\mathcal X = [0, 1]^d\), \(\mathcal Y = \{0, 1\}\), and let \(\mathcal D\) be a distribution over \(\mathcal X \times \mathcal Y\) whose conditional probability \(\eta\) is c-Lipschitz. Let \(h_S\) be the 1-NN rule on \(S \sim \mathcal D^m\). Then

::: formula
\[ \begin{aligned} &\part{risk}{\mathbb E_{S \sim \mathcal D^m}[L_{\mathcal D}(h_S)]} \\ &\quad \le \part{bayes}{2\, L_{\mathcal D}(f_{\mathcal D})} \\ &\qquad + \part{excess}{4 \part{c}{c} \part{root}{\sqrt d}\; \part{shrink}{m^{-1/(d+1)}}}. \end{aligned} \]

- shrink: One over the \((d+1)\)-th root of the number of labels. It shrinks as labels pile up, slowly when \(d\) is large.
  Here: with 100,000 labels on two scores, \(0.0215\).
- c: The Lipschitz constant of the world.
  Here: \(2\sqrt 2\).
- root: The square root of the number of scores.
  Here: \(\sqrt 2\).
- excess: Everything the neighbour costs for not being in exactly the right place.
  Here: \(4 \times 2.83 \times 1.414 \times 0.0215 \approx 0.345\).
- bayes: Twice the floor nobody can beat.
  Here: \(0.229\).
- risk: The average true risk of the 1-NN filter.
  Here: at most \(0.574\).
- all: At most twice the Bayes risk, plus an excess that shrinks like one over the \((d+1)\)-th root of the number of labels.
  Here: \(0.229 + 0.345 = 0.574\).
:::

Besides fair sampling and scores between 0 and 1, all we assumed about the mail is that the odds can’t change faster than \(c\) times the distance. No class was searched. And as labels pile up, the excess goes to zero: **the plainest learner there is ends up within twice the best anybody could do.**

Don’t expect a tight number. At 1,000 labels on two scores this ceiling is 1.829, and a ceiling above 1 promises nothing, though the filter you measured was wrong only 14% of the time. A guarantee has to hold for every world with this \(c\) and \(d\), including far nastier ones than ours.

## What one more score costs

Look at \(d\) in the exponent of \(m^{-1/(d+1)}\): the more scores, the less each new label helps. How much less? Say you’ll put up with an excess of 0.1, and call that number \(\varepsilon\). Solving \(4c\sqrt d\, m^{-1/(d+1)} \le \varepsilon\) for \(m\) gives

::: formula
\[ \part{m}{m} \ge \part{power}{\Big( \part{ratio}{\frac{\part{top}{4c\sqrt d}}{\part{eps}{\varepsilon}}} \Big)^{d+1}}. \]

- top: The constant in front of the excess.
  Here: with \(c = 2\) and two scores, \(11.31\).
- eps: The excess you’re willing to pay.
  Here: 0.1.
- ratio: How many times too big the constant is.
  Here: about 113.
- power: Multiply that by itself \(d + 1\) times.
  Here: \(113^3\).
- m: The number of labels that is enough for the theorem.
  Here: about 1.4 million.
- all: The labels the theorem asks for are a fixed ratio, raised to the number of scores plus one.
  Here: `1448155`.
:::

The number of scores is in the exponent. For \(c = 2\) and \(\varepsilon = 0.1\):

| scores \(d\) | 1 | 2 | 3 | 10 | 30 |
|---|---|---|---|---|---|
| labels the theorem asks for | 6,400 | 1.4 million | 370 million | \(10^{26}\) | \(10^{82}\) |

No mail room, and no planet, will label \(10^{82}\) messages. This explosion with the number of scores is called the **curse of dimensionality**.

::: think
A sceptic should object here. You just saw how loose that proof is. Maybe a cleverer proof, or a cleverer learner, gets out of this explosion?
:::

No. Picture points spread so far apart that knowing one label tells you nothing about the next. Junk can then be handed out to them any way at all, and the world still obeys the speed limit \(c\). With \(c = 2\) and \(d\) scores you can fit \(3^d\) such points. See labels for at most half of them, and on the others you’re guessing: wrong on at least a quarter of the mail, on average.

**So for a whole number \(c \ge 1\) and any learner, however clever, with at most \((c+1)^d/2\) labels there is a c-Lipschitz world, with no noise at all, where it’s wrong on at least a quarter of the mail on average.** At thirty scores with \(c = 2\) that’s about \(10^{14}\) labels. The floor and the ceiling disagree wildly about the number, and agree that it explodes with \(d\).

[[diagram:curse]]

::: fold The exact statement, and the proof: a grid and No-Free-Lunch
**Theorem (the curse is real).** Let \(c \ge 1\) be a whole number, and let \(A\) be any learner. For every training sequence size \(m \le (c+1)^d/2\), there is a distribution \(\mathcal D\) over \([0, 1]^d \times \{0, 1\}\) whose conditional probability \(\eta\) is c-Lipschitz and whose Bayes risk is 0, such that \(\mathbb E_{S \sim \mathcal D^m}[L_{\mathcal D}(A(S))] \ge 1/4\), and with probability at least \(1/7\), \(L_{\mathcal D}(A(S)) \ge 1/8\).

*Proof.* The idea: pick points so far apart that knowing one label says nothing about another.

[[diagram:grid]]

::: steps
**A grid of far-apart points.** Let \(G\) be the points of \([0, 1]^d\) whose coordinates all lie in \(\{0, 1/c, 2/c, \dots, 1\}\). Then \(|G| = (c+1)^d\), and two different points of \(G\) are at least \(1/c\) apart. For \(c = 2\) on the square, \(G\) is nine points.
Why: each coordinate has \(c + 1\) choices, and two different points differ by at least \(1/c\) in some coordinate.

**On the grid, every labelling is Lipschitz.** For any \(\eta: G \to [0, 1]\) and different \(g, g' \in G\), \(|\eta(g) - \eta(g')| \le 1 = c \cdot \frac1c \le c\|g - g'\|\).
Why: probabilities differ by at most 1, and the points are at least \(1/c\) apart.

**Run No-Free-Lunch on the grid.** The proof in [lesson 5](../../05-no-free-lunch/3-page/3-page.html) picks a set \(C\) of \(2m\) points and builds its hard tasks on it: all points of \(C\) equally likely, labelled by some function \(f_i: C \to \{0, 1\}\). Choose \(C \subseteq G\) (a subset of the grid). Each such task has Bayes risk 0 and \(\eta = f_i\) on \(C\). For any learner, one of them gives expected true risk at least \(1/4\), and true risk at least \(1/8\) with probability at least \(1/7\).
Why: \(2m \le (c+1)^d\), so the grid has room for \(C\).

**Extend \(\eta\) to the whole cube.** The theorem wants \(\eta\) on all of \([0, 1]^d\). The task puts no probability off \(C\), so any extension describes the same task, and the one below is c-Lipschitz and agrees with \(f_i\) on \(C\). \(\blacksquare\)
Why: see the formula and its checks just below.
:::

::: formula
\[ \part{ext}{\tilde\eta(x)} = \part{cap}{\min\Big\{1,} \part{lowest}{\min_{g \in C}} \big( \part{label}{f_i(g)} + \part{climb}{c\|x - g\|} \big) \part{cap}{\Big\}}. \]

```python
import itertools, math, random

c, d = 2, 2
G = list(itertools.product([i / c for i in range(c + 1)],
                           repeat=d))
rng = random.Random(8)
f = {g: rng.randint(0, 1) for g in G}

def ext(x):
    return <<cap|min(1, <<lowest|min(<<label|f[g]>> + <<climb|c * math.dist(x, g)>> for g in G)>>)>>

print(len(G), <<ext|all(ext(g) == f[g] for g in G)>>)
pt = lambda: (rng.random(), rng.random())
ratios = [abs(ext(x) - ext(u)) / math.dist(x, u)
          for x, u in ((pt(), pt()) for _ in range(5000))]
print(max(ratios) <= c)
```

```text
9 True
True
```

- label: Start at grid point \(g\) with its label.
  Here: 0 or 1.
- climb: Go up at rate \(c\) as \(x\) walks away from \(g\).
  Here: 2 per unit of distance.
- lowest: Over all grid points, take the lowest of these climbs.
  Here: nine grid points (the code takes \(C\) to be all of \(G\)).
- cap: Never go above 1, since this is a probability.
  Here: `min(1, ...)`.
- ext: \(\tilde\eta\) (read “eta tilde”). At a grid point \(g'\), the term for \(g'\) gives \(f_i(g')\), and every other term is at least \(c \cdot \frac1c = 1\), so \(\tilde\eta(g') = f_i(g')\).
  Here: `True` on all nine.
- all: Near a grid point labelled keep the chance of junk is low, and it rises at rate \(c\) as you walk away. It’s c-Lipschitz because each climb is, and taking minima keeps that.
  Here: no random pair changed faster than \(c\) times its distance.
:::
:::

And now the invoices make sense. The junk in that world depends on two scores, and \(c\) is \(2\sqrt 2\) with thirty scores exactly as with two. Nothing about the labels got harder. What got harder is the space the neighbours live in. **Choosing which scores to compare is choosing \(d\),** and that’s the prior knowledge this learner lives on. That’s why nearest neighbour usually runs after a step that shrinks the number of scores. You’ll learn a good one later on.

## Fix the bug: ship a certificate

Your manager wants the invoice filter fixed, with a **certificate**: a ceiling proven from a theorem, saying the expected true risk is at most 0.40. A test score won’t do. The promise has to hold for every world with the same Bayes risk and the same \(c\).

Your users’ clicks on “junk” and “not junk” pile up at about 80,000 labels a month, a million a year, on mail picked like the rest. The team has ranked the scores: payment first, sender second, then the other twenty-eight. You choose how many to keep, \(d\).

::: romanesco
A certificate says “at most”. The real error can be much lower.
:::

[[lab-act2]]

::: fold Stuck, or curious? The certificate as a program
With the data team’s constants (one score: Bayes risk \(25/96 \approx 0.260\), \(c = 2\); two or more: \(11/96 \approx 0.115\), \(c = 2\sqrt 2\), since the scores past the second carry nothing):

```python
import math

def certificate(d, k, m):
    bayes = 25 / 96 if d == 1 else 11 / 96
    c = 2.0 if d == 1 else 2 * math.sqrt(2)
    shrink = m ** (-1 / (d + 1))
    if k == 1:
        return 2 * bayes + 4 * c * math.sqrt(d) * shrink
    assert k >= 10
    slack = (6 * c * math.sqrt(d) + k) * shrink
    return (1 + math.sqrt(8 / k)) * bayes + slack

for d in (1, 2, 3, 30):
    print(d, round(certificate(d, 1, 10**6), 3))
print(round(certificate(1, 10, 10**6), 3))
for d in (1, 2):
    print(d, round(certificate(d, 1, 80_000), 3))
```

It prints `1 0.529`, `2 0.389`, `3 0.849`, `30 39.913`, `0.515`, then `1 0.549` and `2 0.601`. With a year of labels, only two scores and one neighbour get under 0.40: one score has too high a floor, a third score deepens the root, and voting reaches too far. With a month of labels, one score gives the lower ceiling.

The same theorem at other label budgets, two scores, one neighbour:

```python
import math

c, d, bayes = 2 * math.sqrt(2), 2, 11 / 96
for m in (10**3, 10**5, 10**6, 10**7):
    excess = 4 * c * math.sqrt(d) * m ** (-1 / (d + 1))
    print(m, round(2 * bayes, 3), round(excess, 3),
          round(2 * bayes + excess, 3))
```

It prints `1000 0.229 1.6 1.829`, `100000 0.229 0.345 0.574`, `1000000 0.229 0.16 0.389` and `10000000 0.229 0.074 0.303`.
:::

A certified 0.40 sounds poor next to the 14% you measured. That gap is the price of a worst-case promise. Some settings even measure better than the ones you can certify. Measuring is not certifying ([lesson 11](../../11-model-selection/3-page/3-page.html) has more on trusting measurements).

## Recap

::: recap
- **k-NN** copies the majority label of the \(k\) closest labelled messages. It searches no class. Its bet is in the distance: close messages, similar odds (\(\eta\) is c-Lipschitz).
- 1-NN’s average risk is at most twice the Bayes risk (a twin is a coin) plus \(4c\sqrt d\, m^{-1/(d+1)}\) (the neighbour isn’t a twin, and boxes show it is close).
- With \(k \ge 10\), voting lowers the multiplier to \(1 + \sqrt{8/k}\), and the excess gets a bigger constant: \(4c\sqrt d\) becomes \(6c\sqrt d + k\).
- In the worst c-Lipschitz world, every learner needs exponentially many labels in the number of scores. How many scores and neighbours to use depends on how many labels you have.
:::

## Who invented those scores?

The invoice filter ships with a certificate. But look at what it took. Somebody had to invent the payment score and the sender score. Then somebody had to rank thirty hand-made scores so you could throw most of them away.

Every filter you’ve built stands on numbers like these: word counts, sender reputations, link shares, each one a person’s guess about what might matter. And the next kind of junk may be something no score anyone invented can see. Could the system learn its own clues, straight from the raw message, and learn the filter on top of them at the same time? That’s next: neural networks.

## Still not tired?

Everything below is extra, in any order.

::: fold More neighbours: the k-NN guarantee, and what the vote costs
A 1-NN filter copies a single noisy coin, and pays \(2\eta(1-\eta)\) even when the neighbour is in exactly the right place. A majority of \(k\) coins with the same bias lands on the likelier label far more often than one coin does.

**Theorem (the k-NN guarantee).** Let \(\mathcal X = [0, 1]^d\), \(\mathcal Y = \{0, 1\}\), and let \(\mathcal D\) be a distribution over \(\mathcal X \times \mathcal Y\) whose conditional probability \(\eta\) is c-Lipschitz. Let \(h_S\) be the k-NN rule on \(S \sim \mathcal D^m\), with \(k \ge 10\). Then

::: formula
\[ \begin{aligned} &\part{risk}{\mathbb E_{S \sim \mathcal D^m}[L_{\mathcal D}(h_S)]} \\ &\quad \le \part{factor}{\Big(1 + \sqrt{8/k}\Big)} \part{bayes}{L_{\mathcal D}(f_{\mathcal D})} \\ &\qquad + \part{reach}{\big(6c\sqrt d + k\big)}\, \part{shrink}{m^{-1/(d+1)}}. \end{aligned} \]

```python
import math

d, m, k, c, bayes = 2, 10**6, 10, 2 * math.sqrt(2), 11 / 96
<<factor|factor = 1 + math.sqrt(8 / k)>>
<<reach|reach = 6 * c * math.sqrt(d) + k>>
<<shrink|shrink = m ** (-1 / (d + 1))>>
<<risk|bound>> = factor * <<bayes|bayes>> + reach * shrink
print(round(factor, 3), round(reach, 1),
      round(shrink, 2), round(bound, 3))
```

```text
1.894 34.0 0.01 0.557
```

- factor: The multiplier on the Bayes risk. It was 2 for one neighbour, and it slides towards 1 as \(k\) grows.
  Here: \(1.894\) at \(k = 10\).
- bayes: The floor nobody can beat.
  Here: \(11/96\).
- reach: The constant in the excess. It was \(4c\sqrt d\) for one neighbour, and is \(6c\sqrt d + k\) now.
  Here: \(24 + 10 = 34\).
- shrink: The same root of \(m\) as before.
  Here: \(0.01\).
- risk: The average true risk of the k-NN filter.
  Here: at most 0.557, worse than 1-NN’s 0.389 at this budget.
- all: Voting cuts the multiple of the Bayes risk you pay, and puts a bigger constant on the excess.
  Here: \(0.217 + 0.34 = 0.557\).
:::

The multiplier, and the whole bound, for several \(k\):

```python
import math

c, d, bayes = 2 * math.sqrt(2), 2, 11 / 96
shrink = (10**6) ** (-1 / (d + 1))
for k in (1, 10, 50, 100, 1000):
    factor = 2 if k == 1 else 1 + math.sqrt(8 / k)
    reach = 4 * c * math.sqrt(d) if k == 1 else (
        6 * c * math.sqrt(d) + k)
    bound = factor * bayes + reach * shrink
    print(k, round(factor, 3), round(bound, 3))
```

It prints `1 2 0.389`, `10 1.894 0.557`, `50 1.4 0.9`, `100 1.283 1.387` and `1000 1.089 10.365`. With enough data a k-NN filter with large \(k\) approaches the Bayes risk itself. At a fixed budget, the extra \(k\, m^{-1/(d+1)}\) soon takes over.

The proof follows the same path, with two changes. A box is now a problem when it holds fewer than \(k\) training messages, and the single coin becomes a majority vote. You can build it in the [problems](#problems).
:::

### The rule as code

::: fold Pseudocode, what it costs, and how to search faster
```
KNN-Train(S):
  store S

KNN-Predict(S, x, k):
  for i = 1..m:
    dist_i ← ρ(x, x_i)
  N ← the indices of the k smallest dist_i
      (ties broken by smaller index)
  return the majority label among {y_i : i ∈ N}
```

For numbers, return the average of \(\{y_i : i \in N\}\) instead, or any \(\phi\) of the \(k\) neighbours.

Recall that \(O(\cdot)\) means “at most a constant times”; \(\Theta(\cdot)\) means “a constant times, from above and from below”. Training just stores \(S\): \(O(md)\) space, and no time beyond copying. Prediction does the work: all \(m\) distances cost \(\Theta(md)\), picking the \(k\) smallest with a heap costs \(O(m \log k)\), and the vote \(O(k)\), so one prediction takes \(O(md + m\log k)\) time. The pseudocode keeps all \(m\) distances, \(O(m)\) space; computing them one by one and keeping only the heap needs \(O(k)\). For 1-NN it’s \(\Theta(md)\). A halfspace from lesson 9a predicts in \(O(d)\), however many examples trained it. Nearest neighbour moves all the cost to prediction, and every single message pays it.

**Faster search.** Do you have to measure all \(m\) distances? Say the best neighbour so far is 0.01 away, and a whole pile of messages has a payment score above 0.8 while yours is 0.3. None of them can be closer than 0.5, so skip the pile. A **kd-tree**, which you can build below, sets that up: it halves the messages by one score at a time. With two scores it pays hugely. With thirty it skips nothing, because almost everything is about equally far.

So past a few scores, people give up exactness. An **r-approximate search** promises a training message at most \(r\) times as far as the true nearest one. **Locality-sensitive hashing** drops messages into buckets so that close ones tend to share one, and looks only there. **Ball trees** wrap groups of messages in balls and skip the balls that are too far. Exact structures with query time polynomial in \(d\) times \(\log m\) exist too, but they need roughly \(m^{O(d)}\) space, which only small \(d\) can afford.
:::

::: fold Build it yourself
Only the Python standard library:

```python
import heapq
import math
import random

S = [((0.9, 0.8), 1), ((0.85, 0.4), 1), ((0.7, 0.9), 1),
     ((0.2, 0.2), 0), ((0.3, 0.7), 0), ((0.1, 0.5), 0),
     ((0.65, 0.65), 0), ((0.4, 0.1), 0)]
Q = [(0.9, 0.55), (0.15, 0.3), (0.7, 0.7),
     (0.5, 0.3), (0.75, 0.2), (0.45, 0.85)]

def eta(x):
    return min(1.0, max(0.0, 2 * x[0] + 2 * x[1] - 1.5))

def draw(m, d, seed):
    rng = random.Random(seed)
    xs = [tuple(rng.random() for _ in range(d)) for _ in range(m)]
    return [(x, int(rng.random() < eta(x))) for x in xs]

def knn(S, x, k): ...
def knn_regress(S, x, k): ...
def build_kd(points): ...
def nearest_kd(tree, x): ...

def test_risk(train, test, k):
    return sum(knn(train, x, k) != y for x, y in test) / len(test)

if __name__ == "__main__":
    assert [knn(S, x, 1) for x in Q] == [1, 0, 0, 0, 1, 0]
    assert [knn(S, x, 3) for x in Q] == [1, 0, 1, 0, 0, 0]
    assert round(knn_regress(S, Q[0], 3), 3) == 0.667
    train, test = draw(2000, 2, 1), draw(1000, 2, 2)
    assert round(test_risk(train, test, 1), 3) == 0.161
    assert round(test_risk(train, test, 15), 3) == 0.122
    wide_train, wide_test = draw(2000, 30, 1), draw(1000, 30, 2)
    assert round(test_risk(wide_train, wide_test, 1), 3) == 0.325
    tree = build_kd([x for x, _ in train])
    for x, _ in test[:300]:
        scan = min((p for p, _ in train),
                   key=lambda p: math.dist(p, x))
        assert nearest_kd(tree, x) == scan
    print("all asserts pass")
```

1. Write `knn` with `heapq.nsmallest`, and `knn_regress` as the average label of the \(k\) nearest. The first three asserts are the worked example, with q1’s average \(2/3\).
2. Run the risk asserts. With two scores, fifteen neighbours beat one (0.122 against 0.161). With thirty, one neighbour is wrong on almost a third of the mail.
3. Write `build_kd` (sort by score `depth % d`, put the median at the node, recurse on both halves) and an exact `nearest_kd` that goes towards the query first and visits the far half only when the splitting plane is closer than the best so far.
4. Count the distances `nearest_kd` computes per query on 2,000 points with \(d = 2\), and with \(d = 30\) (build the tree on `wide_train`). Predict both numbers first.

::: broccoli
If the kd assert fails, check the far half: you may skip it only when the gap to the splitting plane is at least your best distance so far.
:::
:::

::: fold Build it yourself: one solution and the counts
Put these in place of the four stubs.

```python
import heapq, math

def knn(S, x, k):
    near = heapq.nsmallest(k, S, key=lambda z: math.dist(z[0], x))
    return int(sum(y for _, y in near) > k / 2)

def knn_regress(S, x, k):
    near = heapq.nsmallest(k, S, key=lambda z: math.dist(z[0], x))
    return sum(y for _, y in near) / k

def build_kd(points, depth=0):
    if not points:
        return None
    axis = depth % len(points[0])
    points = sorted(points, key=lambda p: p[axis])
    mid = len(points) // 2
    return (points[mid], axis,
            build_kd(points[:mid], depth + 1),
            build_kd(points[mid + 1:], depth + 1))

def nearest_kd(tree, x, best=None, seen=None):
    if tree is None:
        return best
    point, axis, left, right = tree
    if seen is not None:
        seen.append(point)
    if best is None or math.dist(point, x) < math.dist(best, x):
        best = point
    gap = x[axis] - point[axis]
    first, other = (left, right) if gap < 0 else (right, left)
    best = nearest_kd(first, x, best, seen)
    if best is None or abs(gap) < math.dist(best, x):
        best = nearest_kd(other, x, best, seen)
    return best
```

With these, all asserts pass. For task 4, pass a list as `seen` and take its length. On the data above, a query with two scores computes about 17 distances out of 2,000, on average over 300 queries. With thirty scores it computes all 2,000: nothing gets skipped.
:::

### Check the numbers yourself

::: fold Every program behind the numbers above
The chance of junk, clipped, at (0.6, 0.5):

```python
x = (0.6, 0.5)
raw = 2 * x[0] + 2 * x[1] - 1.5
eta = min(1.0, max(0.0, raw))
print(round(raw, 2), round(eta, 2))
```

It prints `0.7 0.7`. And 10,000 users asked about that one invoice:

```python
import random

def eta(x):
    return min(1.0, max(0.0, 2 * x[0] + 2 * x[1] - 1.5))

rng, x = random.Random(6), (0.6, 0.5)
ys = [int(rng.random() < eta(x)) for _ in range(10_000)]
print(round(eta(x), 2), round(sum(ys) / len(ys), 3))
```

It prints `0.7 0.701`.

The two filters:

```python
import math, random

def eta(x):
    return min(1.0, max(0.0, 2 * x[0] + 2 * x[1] - 1.5))
def draw(m, rng):
    xs = [[rng.random() for _ in range(30)] for _ in range(m)]
    return [(x, int(rng.random() < eta(x))) for x in xs]
def nn_label(S, x, d):
    return min(S, key=lambda z: math.dist(z[0][:d], x[:d]))[1]

rng = random.Random(1)
S, test = draw(1000, rng), draw(1000, rng)
for d in (2, 30):
    err = sum(nn_label(S, x, d) != y for x, y in test) / 1000
    print(d, round(err, 2))
```

It prints `2 0.14` and `30 0.32`.

Now the distance from a fresh point to its nearest neighbour among 1,000 random points, next to its average distance to all of them:

```python
import math, random

rng, m = random.Random(5), 1000
for d in (1, 2, 10, 30):
    S = [[rng.random() for _ in range(d)] for _ in range(m)]
    near = far = 0.0
    for _ in range(200):
        x = [rng.random() for _ in range(d)]
        ds = [math.dist(s, x) for s in S]
        near += min(ds) / 200
        far += sum(ds) / m / 200
    print(d, round(near, 4), round(far, 3), round(near / far, 3))
```

It prints

```text
1 0.0005 0.336 0.001
2 0.0156 0.526 0.03
10 0.499 1.271 0.393
30 1.4726 2.224 0.662
```

With one score, the nearest of a thousand messages is hundreds of times closer than a typical one. With thirty, it’s two thirds as far.

The nudge to (0.62, 0.52), the change and the ceiling on it:

```python
import math

eta = lambda x: min(1.0, max(0.0, 2 * x[0] + 2 * x[1] - 1.5))
x, u = (0.6, 0.5), (0.62, 0.52)
change = abs(eta(x) - eta(u))
dist = math.dist(x, u)
c = 2 * math.sqrt(2)
print(round(change, 3), round(dist, 3), round(c * dist, 3))
```

It prints `0.08 0.028 0.08`.

The Bayes risk, as an average over a grid:

```python
def eta(x):
    return min(1.0, max(0.0, 2 * x[0] + 2 * x[1] - 1.5))

n = 400
grid = [((i + 0.5) / n, (j + 0.5) / n)
        for i in range(n) for j in range(n)]
errs = [min(eta(x), 1 - eta(x)) for x in grid]
bayes = sum(errs) / len(errs)
print(round(bayes, 4), round(11 / 96, 4))
```

It prints `0.1146 0.1146`.

The two coins of step 2, tossed 100,000 times:

```python
import random

p, q = 0.7, 0.6
rng, n = random.Random(7), 100_000
flips = sum((rng.random() < p) != (rng.random() < q)
            for _ in range(n))
print(round(flips / n, 3))
```

It prints `0.458`.

The 1-NN ceiling at 100,000 labels:

```python
import math

d, m, c, bayes = 2, 100_000, 2 * math.sqrt(2), 11 / 96
shrink = m ** (-1 / (d + 1))
excess = 4 * c * math.sqrt(d) * shrink
twice = 2 * bayes
bound = twice + excess
print(round(shrink, 4), round(excess, 3),
      round(twice, 3), round(bound, 3))
```

It prints `0.0215 0.345 0.229 0.574`.

The labels the guarantee asks for at two scores:

```python
import math

c, d = 2, 2
top = 4 * c * math.sqrt(d)
eps = 0.1
ratio = top / eps
labels = ratio ** (d + 1)
print(round(top, 2), round(ratio, 1), round(labels))
```

It prints `11.31 113.1 1448155`. And for more scores, next to the floor \((c+1)^d/2\):

```python
import math

c, eps = 2, 0.1
for d in (1, 2, 3, 5, 10, 30):
    upper = (4 * c * math.sqrt(d) / eps) ** (d + 1)
    print(d, f"{upper:.2g}", f"{(c + 1) ** d / 2:.2g}")
```

It prints

```text
1 6.4e+03 1.5
2 1.4e+06 4.5
3 3.7e+08 14
5 3.3e+13 1.2e+02
10 2.7e+26 3e+04
30 7.8e+81 1e+14
```
:::

### What people get wrong

**“Nearest neighbour has no inductive bias, since there’s no hypothesis class.”** The bias moved into the distance. The rule works when close messages have similar odds, in a space small enough for neighbours to be near.

**“The 1-NN rule converges to the Bayes risk.”** What’s guaranteed, as \(m\) grows, is at most twice the Bayes risk. Getting all the way down takes a vote of many neighbours, which is what the multiplier \(1 + \sqrt{8/k}\) describes.

**“\(m^{-1/(d+1)}\) is how fast the error really falls.”** It’s a ceiling from a box argument, and the measured distances fell faster. The explosion with \(d\) is real, though: the grid proof shows that in the worst case no learner escapes it.

**“A bigger \(k\) is always safer.”** A bigger \(k\) reaches further, and the certificate charges \(k\, m^{-1/(d+1)}\) for it. With a fixed budget there’s a best \(k\), and it can be 1.

### Concept check

Write something down before you peek, with your reasoning.

**1. No noise.** Suppose \(\eta(x)\) is 0 or 1 for every \(x \in [0, 1]^d\), and \(\eta\) is c-Lipschitz for some \(c\). What does that force \(\eta\) to be, and what does the 1-NN guarantee then say? The hard tasks of the curse theorem also have labels without noise and a c-Lipschitz \(\eta\). Why is that no contradiction?

::: fold Check your answer to question 1
A Lipschitz function is continuous, and on the cube, which is in one piece, a continuous function that only takes the values 0 and 1 is constant: on the straight line from a 0 to a 1 it would have to pass through \(1/2\). So every message has the same label. The Bayes risk is 0, the guarantee says the expected risk is at most \(4c\sqrt d\, m^{-1/(d+1)}\), and in fact it’s exactly 0, since every training label is the same. The hard tasks have labels without noise only where they put probability, on the grid points \(C\). Between them, \(\tilde\eta\) takes values strictly between 0 and 1, and no message ever arrives there.
:::

**2. Where independence is used.** Where in the proof of the error-through-distance lemma is independence used, and what breaks if the nearest neighbour is chosen by looking at the training labels? Then: in a world where \(\eta(x) = 0.1\) for every message, what is the Bayes risk, what does 1-NN pay, and what does the theorem allow as \(m\) grows?

::: fold Check your answer to question 2
The fresh example is independent of \(S\), so the average risk is one joint probability. The choice of neighbour uses messages only, so each label is still a coin with its own message’s bias. And different examples are independent, so the two coins are. If the neighbour were picked by its label (say, “nearest junk message”), its label wouldn’t be a coin with bias \(\eta(x')\) any more. With \(\eta = 0.1\) everywhere: the Bayes risk is 0.1, 1-NN pays \(2 \times 0.1 \times 0.9 = 0.18\) for every \(m\), and the theorem allows \(2 \times 0.1 = 0.2\) plus an excess that shrinks to 0.
:::

**3. Both ends.** Take \(c = 3\) and \(d = 8\). How many labels does the 1-NN guarantee ask for to make its excess at most 0.1? Up to what size does the curse theorem say that some 3-Lipschitz task defeats every learner? Why don’t the two numbers contradict each other?

::: fold Check your answer to question 3
\((4 \cdot 3 \cdot \sqrt 8 / 0.1)^9 \approx 6 \times 10^{22}\) labels are enough. Up to \(4^8/2 = 32{,}768\) labels, no learner is safe. One says how many surely suffice, the other how many surely don’t, and the truth for the worst world lies between. Both explode as \(d\) grows.
:::

### Problems

Three problems. The last two prove the k-NN guarantee, and the first is a heavier cousin of the box count. Try each before opening anything.

**Problem 1 (boxes with too few points).** Let \(C_1, \dots, C_r\) be subsets of a domain \(\mathcal X\), and \(S\) a sequence of \(m\) points drawn i.i.d. from a distribution \(\mathcal D\) over \(\mathcal X\). Prove that for every \(k \ge 2\), with \(|C_i \cap S|\) the number of points of \(S\) in \(C_i\),

::: formula
\[ \part{exp}{\mathbb E_{S \sim \mathcal D^m}}\Big[ \sum_{\part{few}{i \,:\, |C_i \cap S| < k}} \part{prob}{\mathbb P[C_i]} \Big] \le \part{bound}{\frac{2rk}{m}}. \]

```python
import random

r, m, k = 25, 1000, 2
<<prob|P = [1 / r] * r>>
rng, runs, total = random.Random(1), 200, 0.0
for _ in range(runs):
    draws = rng.choices(range(r), weights=P, k=m)
    total += sum(p for i, p in enumerate(P) <<few|if draws.count(i) < k>>)
<<exp|average = total / runs>>
<<bound|limit = 2 * r * k / m>>
print(round(average, 3), limit)
```

```text
0.0 0.1
```

- prob: The chance that a point lands in set \(i\).
  Here: \(1/25\) each.
- few: Only the sets holding fewer than \(k\) of the sample points count.
  Here: fewer than 2.
- exp: Average over the draw of \(S\).
  Here: with a thousand points in 25 sets, it’s practically 0.
- bound: The ceiling to prove.
  Here: \(2 \cdot 25 \cdot 2 / 1000 = 0.1\).
- all: On average, the sets holding fewer than \(k\) points carry at most \(2rk/m\) of the probability.
  Here: `0.0`, under `0.1`.
:::

::: fold Hint for problem 1
Write the expectation as \(\sum_i \mathbb P[C_i]\, \mathbb P_S[|C_i \cap S| < k]\), and treat a set differently according to whether \(k \ge \mathbb P[C_i] m / 2\) or not. In the second case you need the **Chernoff bound**: a sum \(Z\) of independent coins with mean \(\mu\) has \(\mathbb P[Z < (1 - \delta)\mu] \le e^{-\mu h(-\delta)}\), where \(h(a) = (1 + a)\log(1 + a) - a\).
:::

::: fold Solution to problem 1
By linearity, the expectation is \(\sum_{i=1}^r \mathbb P[C_i]\, \mathbb P_S[|C_i \cap S| < k]\). Take one set, with \(a = \mathbb P[C_i]\).

If \(k \ge am/2\), the term is at most \(a \le 2k/m\).

If \(k < am/2\), then \(|C_i \cap S|\) is a sum of \(m\) coins with mean \(\mu = am\), and \(|C_i \cap S| < k\) forces \(|C_i \cap S| < \mu/2\). Chernoff with \(\delta = 1/2\) and \(h(-1/2) \approx 0.153 \ge 1/8\) gives \(\mathbb P_S[|C_i \cap S| < k] \le e^{-am/8}\). The term is at most \(a e^{-am/8}\), largest at \(a = 8/m\), where it is \(8/(me)\).

Since \(k \ge 2\), \(8/(me) \le 2k/m\). So every term is at most \(2k/m\), and the \(r\) terms add to at most \(2rk/m\). \(\blacksquare\)
:::

**Problem 2 (moving a coin’s bias).** Fix \(p, p' \in [0, 1]\) and a label \(y' \in \{0, 1\}\). Show that \(\mathbb P_{y \sim p}[y \neq y'] \le \mathbb P_{y \sim p'}[y \neq y'] + |p - p'|\). For \(p = 0.7\), \(p' = 0.6\), \(y' = 1\), that reads \(0.3 \le 0.4 + 0.1\).

::: fold Solution to problem 2
If \(y' = 1\), the two sides’ probabilities are \(1 - p\) and \(1 - p'\), which differ by \(p' - p\). If \(y' = 0\), they are \(p\) and \(p'\), which differ by \(p - p'\). Either difference is at most \(|p - p'|\). \(\blacksquare\)
:::

**Problem 3 (the k-NN guarantee).** Prove the k-NN guarantee, for \(k \ge 10\). You may use this fact about majority votes without proving it. Let \(Z_1, \dots, Z_k\) be independent coins with \(\mathbb P[Z_i = 1] = p_i\), let \(p = \frac1k\sum_i p_i\) and \(p' = \frac1k \sum_i Z_i\), and let \(k \ge 10\). Then

::: formula
\[ \begin{aligned} &\part{exp}{\mathbb E_{Z_1, \dots, Z_k}}\, \part{miss}{\mathbb P_{y \sim p}\big[ y \neq \part{vote}{\mathbb 1[p' > 1/2]} \big]} \\ &\quad \le \part{factor}{\Big(1 + \sqrt{8/k}\Big)}\, \part{best}{\mathbb P_{y \sim p}\big[ y \neq \mathbb 1[p > 1/2] \big]}. \end{aligned} \]

```python
import math

k, p = 11, 0.3
pmf = [math.comb(k, j) * p**j * (1 - p)**(k - j)
       for j in range(k + 1)]
<<vote|junk = sum(pmf[j] for j in range(k + 1) if j / k > 1 / 2)>>
<<exp|<<miss|wrong = p * (1 - junk) + (1 - p) * junk>>>>
<<factor|factor = 1 + math.sqrt(8 / k)>>
<<best|floor = min(p, 1 - p)>>
print(round(junk, 3), round(wrong, 3), round(factor * floor, 3))
```

```text
0.078 0.331 0.556
```

- vote: \(p'\) is the fraction of the \(k\) coins that came up 1, so this is their majority vote.
  Here: eleven coins of bias 0.3 vote junk 7.8% of the time.
- miss: The chance that a fresh coin of bias \(p\) disagrees with the vote.
  Here: \(0.331\).
- exp: Averaged over how the \(k\) coins came up. The code does the average inside the line for `wrong`, by using the chance of each vote.
  Here: \(0.331\).
- factor: How much worse than the best fixed answer the vote may be.
  Here: \(1.853\).
- best: The miss rate of the best fixed answer for a coin of bias \(p\).
  Here: \(0.3\).
- all: A majority vote of \(k\) coins misses a fresh coin at most \(1 + \sqrt{8/k}\) times as often as the best fixed answer.
  Here: \(0.331 \le 0.556\).
:::

::: fold Hint for problem 3
First dispose of the case \(m^{1/(d+1)} \le k\). Then use boxes, and bound the chance that the fresh message’s box holds fewer than \(k\) training messages with the count of step 4: draw \(m + 1\) messages. In the other boxes all \(k\) neighbours are close: use Problem 2 to swap the coin at \(x\) for a coin with the neighbours’ average bias.
:::

::: fold Solution to problem 3
Let \(u = m^{1/(d+1)}\).

**Few labels: nothing to prove.** If \(u \le k\), then \(k\, m^{-1/(d+1)} = k/u \ge 1\), and a risk is never above 1. So from here on \(u > k \ge 10\).

**Boxes.** Let \(T\) be \(u/2\) rounded up, and \(\varepsilon = 1/T\), so \(\varepsilon \le 2/u\). Also \(T \le u/2 + 1 \le 0.6\,u\), since \(u \ge 10\). Cut the cube into \(r = T^d \le (0.6\,u)^d\) boxes, giving each boundary point to one box.

**Thin boxes, counted directly.** Call a box thin for \(x\) when it holds fewer than \(k\) training messages. Draw \(m + 1\) messages and pick one at random to be \(x\). Its box is thin exactly when it holds at most \(k\) of all \(m + 1\). Each box can have at most \(k\) messages like that, so at most \(rk\) of the \(m + 1\) sit that way. The chance is at most
\[ \frac{rk}{m+1} \le \frac{(0.6\,u)^d\, k}{u^{d+1}} \le \frac{k}{u} = k\, m^{-1/(d+1)}. \]
Tip: Each box can put only a few messages in that bad spot, so even over all the boxes they are a small share, and the share shrinks as the training set grows.
Formal: At most \(rk\) of the \(m + 1\) messages, with \(r \le (0.6\,u)^d\) and \(m = u^{d+1}\).

**The good case.** Fix all the messages so that \(x\)’s box holds at least \(k\) training ones. Then the \(k\) nearest, call them \(x_1, \dots, x_k\), are within \(\varepsilon\sqrt d\) of \(x\). Let \(p_i = \eta(x_i)\) and \(p = \frac1k\sum p_i\). Their labels are independent coins, and \(h_S(x)\) is their majority. By Problem 2 and then the majority fact,

\[ \begin{aligned} \mathbb P[h_S(x) \neq y] &\le \mathbb E\, \mathbb P_{y \sim p}[y \neq h_S(x)] + |p - \eta(x)| \\ &\le \Big(1 + \sqrt{8/k}\Big) \min\{p, 1 - p\} \\ &\quad + |p - \eta(x)|. \end{aligned} \]
Tip: The chance of a wrong answer is at most the best you could do against a coin with the neighbours' average bias, stretched by a factor that gets closer to 1 the more neighbours you ask, plus how far that average is from the true chance at \(x\).
Formal: Problem 2 first, then the majority fact, averaged over the neighbours' labels, for \(k \ge 10\).

**Back to \(x\).** Lipschitz gives \(|p - \eta(x)| \le c\varepsilon\sqrt d\), and \(\min\{p, 1-p\} \le \min\{\eta(x), 1 - \eta(x)\} + |p - \eta(x)|\). Since \(1 + \sqrt{8/k} \le 2\) for \(k \ge 10\), the error is at most \((1 + \sqrt{8/k}) \min\{\eta(x), 1 - \eta(x)\} + 3c\varepsilon\sqrt d\). Averaging over \(x\) gives \((1 + \sqrt{8/k}) L_{\mathcal D}(f_{\mathcal D}) + 3c\varepsilon\sqrt d\).

**Add up.** \(3c\varepsilon\sqrt d \le 6c\sqrt d\, m^{-1/(d+1)}\). With the thin boxes: \((1 + \sqrt{8/k}) L_{\mathcal D}(f_{\mathcal D}) + (6c\sqrt d + k)\, m^{-1/(d+1)}\). \(\blacksquare\)
:::
