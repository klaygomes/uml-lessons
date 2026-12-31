# Discriminant Analysis and EM

## Guess softly

Ines’s filter has its certificate, and the certificate has small print: every message behind it carried a label. Your users labelled hundreds of messages of each kind, and the theorems did the rest. Users don’t work for free forever.

Meanwhile the product team has been sitting on an archive of **a million messages that nobody ever labelled**. Their hunch: two kinds of message are hiding in there, personal notes and newsletters, and the two tend to have different length scores (the logarithm of a message’s number of characters, shifted here so the numbers stay small). If a filter could learn from the archive alone, nobody would have to click anything.

Ines builds the obvious loop. Guess where each kind sits on the length score, and what share of the archive it makes up. Then do two things, over and over:

1. Give every message to whichever kind finds it more probable.
2. Move each kind’s centre to the average score of its messages, and set its share to the fraction of messages it got.

Her starting guess is a plain one: both kinds low, centres at 0 and 0.5, half the mail each. On her screen she keeps one number, the **log-likelihood** of the archive, from lesson 24a: how probable the current model finds all those messages, in natural logs (so the unit is the **nat**). Higher is better. A loop that keeps refitting to the data ought to push it up.

She tries it on a test archive she drew herself, so she knows the truth: 140 personal notes around a score of 1, and 60 newsletters around 4, with the kinds hidden from the loop. Round one takes the number from \(-711.7\) to \(-422.2\). Lovely. Round two: \(-423.2\). Round three: \(-424.3\). **After that first jump, every new round makes the fit worse.** By round nine it has slid to \(-433.7\) and stuck there, with one kind claiming 98% of all the mail.

A colleague changes one line of her loop. Same archive, same start, and the number climbs every single round.

[[diagram:downhill]]

What’s in that line? And how do you guess something you can’t see, without fooling yourself?

::: fold Four words from lesson 24a, if you want them fresh
A **generative** model describes how each kind of message gets written, with a few numbers called **parameters**. The **log-likelihood** adds up, over the messages, the log of the probability the model gave each one (for measured values, the **density**: the height of a curve). **Maximum likelihood** picks the parameters that make it largest. And **Bayes’ rule** turns “how likely is this message under each kind” into “how likely is each kind, given this message”: the kind’s share times its chance of writing the message, divided by the total over the kinds. Two more from the same lesson: maximum likelihood is ERM with the log loss, and **naive Bayes** is the generative model that takes the words to be independent given the label.
:::

## One round by hand

Shrink the archive to five messages. Each kind is a **Gaussian**, the bell from lesson 24a: highest at its centre, and today every bell has width 1, so only the centres and shares are unknown. Start with a guess: kind 1 is centred at 1, kind 2 at 3, and each has share one half.

[[diagram:five]]

A message doesn’t say which bell wrote it. But the bells have opinions. At a score of 1.45, the kind 1 bell is three times as high as the kind 2 bell.

::: guess
One of the five messages sits at exactly 2, halfway between the two centres. Both bells are equally high there. How should the refit count it?

- Give it to kind 1, somebody has to take it: That’s Ines’s rule, with ties going to the first kind. Remember who got it, because it matters in a minute.
- Leave it out, it tells us nothing: It says nothing about which kind it is. It still sits somewhere on the score line, and some bell wrote it.
+ Half a message to each: Yes, that’s the colleague’s line. A vote that’s split gets counted as split.

---

Here’s what each message gets under the two rules. Ines gives each one a whole vote for the taller bell. Her colleague shares each vote out in proportion to the bell heights, which with equal shares is just Bayes’ rule.

| message | score | soft: kind 1, kind 2 | hard: kind 1, kind 2 |
|---|---|---|---|
| a | 0 | 0.98, 0.02 | 1, 0 |
| b | 1.45 | 0.75, 0.25 | 1, 0 |
| c | 2 | 0.50, 0.50 | 1, 0 |
| d | 2.55 | 0.25, 0.75 | 0, 1 |
| e | 4 | 0.02, 0.98 | 0, 1 |

The left pair of numbers is a **soft assignment**. The right pair is a **hard assignment**: all or nothing.
:::

::: pencil
Now refit, both ways. A kind’s new centre is the **weighted** average of all five scores: multiply each score by the weight that kind got, add, and divide by the total weight. The new share is that total weight divided by 5.

:::: answer Check your answer
**Soft.** Each kind’s weights add to 2.5, so both shares stay 0.5. Kind 1: \((0.75 \cdot 1.45 + 0.5 \cdot 2 + 0.25 \cdot 2.55 + 0.02 \cdot 4)/2.5 \approx 1.12\). Kind 2 comes out at \(2.88\).

**Hard.** Kind 1 got a, b and c: centre \((0 + 1.45 + 2)/3 = 1.15\), share 0.6. Kind 2 got d and e: centre \(3.275\), share 0.4.
::::
:::

Did the refit help? Ask the number on Ines’s screen. This program runs one round each way and prints the centres, the shares, and the log-likelihood before and after.

```python
import math
xs = [0, 1.45, 2, 2.55, 4]
def bell(x, m):
    return math.exp(-(x - m)**2 / 2) / math.sqrt(2 * math.pi)
def L(c, mu):
    return sum(math.log(c[0] * bell(x, mu[0])
                        + c[1] * bell(x, mu[1])) for x in xs)
for hard in (False, True):
    c, mu = [0.5, 0.5], [1, 3]
    Q = []
    for x in xs:
        a = [c[y] * bell(x, mu[y]) for y in (0, 1)]
        q = [a[0] / sum(a), a[1] / sum(a)]
        if hard:
            q = [1, 0] if q[0] >= q[1] else [0, 1]
        Q.append(q)
    n = [sum(q[y] for q in Q) for y in (0, 1)]
    new_mu = [sum(q[y] * x for q, x in zip(Q, xs)) / n[y]
              for y in (0, 1)]
    new_c = [n[y] / 5 for y in (0, 1)]
    print("hard" if hard else "soft",
          [round(v, 3) for v in new_mu], new_c)
    print("    ", round(L(c, mu), 3), "->",
          round(L(new_c, new_mu), 3))
```

It prints:

```text
soft [1.119, 2.881] [0.5, 0.5]
     -8.459 -> -8.416
hard [1.15, 3.275] [0.6, 0.4]
     -8.459 -> -8.487
```

There it is, small enough to hold in your hand. **One round, five messages: the soft refit raised the log-likelihood, and Ines’s lowered it.** Her rule turns every opinion into a certainty. Message b leaned three to one, and counted as sure. Message c couldn’t tell the bells apart at all, and counted as sure too.

Now look at what moved.

[[diagram:moved]]

Her kind 2 is the average of d and e alone. The quarter of b and the half of c that leaned its way never reach it. So it slides out to 3.275, further from d than where it started, and d now fits worse than before the round (c does too, a little). Had kind 2 stopped at 2.88, with everything else as she had it, her round would have gone up.

::: talk
**Hard Assignment:** Somebody has to decide. A message is a newsletter or it isn’t.

**Soft Assignment:** It is one or the other. We just don’t know which, and I write that down.

**Hard Assignment:** 0.51 to 0.49. You’d really call that undecided?

**Soft Assignment:** Very. You’d call it certain.

**Hard Assignment:** I work like k-means, and k-means is famous for never getting worse.

**Soft Assignment:** Lesson 22’s k-means never worsens *its own* cost. Is your own score the number on Ines’s screen?

**Hard Assignment:** …It is not.
:::

::: /guess

## The loop has a name

What you just did, guess the hidden kinds from the numbers, get new numbers from the guesses, repeat, is called **EM**, for **Expectation-Maximization**, and it was named by Dempster, Laird and Rubin in 1977. The guessing is the **E step** and the refitting is the **M step**.

It should look familiar: lesson 22’s k-means also takes two steps, over and over. Every message joins its nearest centre, then every centre moves to the mean of its messages. **EM here is k-means with soft votes**, plus one extra: it also learns how common each kind is. Hold the shares equal and make every vote all-or-nothing, and you get k-means back exactly.

A message’s kind is a **latent variable**: part of the story of how the message was produced, but never observed. First a kind is picked, with probability equal to its **share**. Then that kind’s bell writes the score. Stack the bells, each shrunk by its share, and you have a **mixture of Gaussians**, the model whose log-likelihood sits on Ines’s screen.

::: fold The mixture and its log-likelihood, written out
With \(k\) kinds, shares \(c_y\) and width-1 bells centred at \(\mu_y\):

::: formula
\[ \part{p}{\mathbb P[X = x]} = \part{sum}{\sum_{y=1}^{k}} \part{share}{c_y}\, \part{bell}{\frac{1}{\sqrt{2\pi}}\exp\left(-\frac{(x - \mu_y)^2}{2}\right)}. \]

```python
import math
c, mu, x = (0.5, 0.5), (1, 3), 1.45        # message b
def bell(x, m):
    <<bell|return math.exp(-(x - m)**2 / 2) / math.sqrt(2 * math.pi)>>
<<p|p>> = <<sum|sum(<<share|c[y]>> * bell(x, mu[y]) for y in (0, 1))>>
print(round(p, 3))
```

```text
0.24
```

- bell: The height, at \(x\), of the bell centred at \(\mu_y\).
  Here: at message b, kind 1 is three times as high as kind 2.
- share: How much of all mail that kind writes.
  Here: one half each.
- sum: A message came from some kind, so add the chances over the kinds. This is the law of total probability.
  Here: two terms.
- p: The density of this score, whoever wrote it.
  Here: 0.24.
- all: Each kind’s bell, shrunk by its share, stacked on top of each other.
  Here: 0.24.
:::

In \(d\) measured scores, each kind gets its own centre \(\mu_y\) and its own shape \(\Sigma_y\) (a covariance matrix, which [the last part](#two-scores-that-move-together) draws). Collect every unknown number in one bag called \(\theta\). The log-likelihood of \(\theta\) on a sample \(S = (x_1, \dots, x_m)\) of independently drawn messages is

::: formula
\[ \part{ll}{L(\theta)} = \part{outer}{\sum_{i=1}^{m}} \part{log}{\log} \part{inner}{\left(\sum_{y=1}^{k}\mathbb P_\theta[X = x_i, Y = y]\right)}. \]

```python
import math
c, mu, xs = (0.5, 0.5), (1, 3), [0, 1.45, 2, 2.55, 4]
def joint(x, y):
    bell = math.exp(-(x - mu[y])**2 / 2) / math.sqrt(2 * math.pi)
    return c[y] * bell
<<ll|L>> = <<outer|sum(<<log|math.log>>(<<inner|joint(x, 0) + joint(x, 1)>>)
        for x in xs)>>
print(round(L, 3))
```

```text
-8.459
```

- inner: \(\mathbb P_\theta[X = x_i, Y = y]\) is the chance that the kind is \(y\) **and** the message is \(x_i\): share times bell. Summed over the kinds, it’s the total chance of the message.
  Here: 0.24 for message b.
- log: One log per message.
  Here: five logs.
- outer: Add them over all \(m\) messages.
  Here: a to e.
- ll: The log-likelihood of \(\theta\).
  Here: \(-8.459\), the number before the round.
- all: For each message, the log of its total chance over all the kinds that might have written it, added up.
  Here: \(-8.459\).
:::

Maximum likelihood wants the \(\theta\) that makes this largest.
:::

The catch: adding over kinds puts a sum **inside** the logarithm. So there’s no formula for the best numbers, and for many mixtures finding them is computationally hard. EM settles for a climb: take rounds until the number on the screen all but stops moving. Where you end up depends on where you began.

### The E step: share out the votes

For each message, ask Bayes’ rule how probable each kind is, now that you’ve seen the score. That probability is called the **posterior**, and it is the message’s vote: \(Q_{i,y}\) for message \(i\) and kind \(y\). The little \((t)\) is the round number.

::: formula
\[ \part{q}{Q^{(t+1)}_{i,y}} = \part{div}{\frac{1}{Z_i}}\, \part{share}{c^{(t)}_y} \part{near}{\exp\left(-\frac12\left\|x_i - \mu^{(t)}_y\right\|^2\right)}. \]

```python
import math
c, mu = (0.5, 0.5), (1, 3)
for x in [0, 1.45, 2, 2.55, 4]:              # a to e
    <<near|near = [math.exp(-(x - m)**2 / 2) for m in mu]>>
    a = [<<share|c[y]>> * near[y] for y in (0, 1)]
    <<q|Q>> = [<<div|v / sum(a)>> for v in a]
    print([round(q, 2) for q in Q])
```

```text
[0.98, 0.02]
[0.75, 0.25]
[0.5, 0.5]
[0.25, 0.75]
[0.02, 0.98]
```

- near: 1 right on the kind’s centre, falling fast with the squared distance. On one score \(\|\cdot\|\) is the plain difference.
  Here: equal for c.
- share: A common kind gets a head start.
  Here: none yet.
- div: \(Z_i\) is what the row is divided by so that it adds to 1.
  Here: every row does.
- q: Message \(i\)’s vote for kind \(y\), the posterior.
  Here: a row of two.
- all: Share times closeness, scaled to add to 1.
  Here: your soft column.
:::

### The M step: weighted averages

Now refit, counting each vote as a fraction of a real message.

::: formula
\[ \part{mu}{\mu_y} = \frac{\part{top}{\sum_{i=1}^{m} Q_{i,y}\,x_i}}{\part{count}{\sum_{i=1}^{m} Q_{i,y}}}, \qquad \part{c}{c_y} = \frac{\part{count2}{\sum_{i=1}^{m} Q_{i,y}}}{\part{all-votes}{\sum_{y'=1}^{k}\sum_{i=1}^{m} Q_{i,y'}}}. \]

```python
import math
xs = [0, 1.45, 2, 2.55, 4]
Q = []
for x in xs:
    a = [math.exp(-(x - m)**2 / 2) for m in (1, 3)]
    Q.append([v / sum(a) for v in a])
for y in (0, 1):
    <<count|count = sum(q[y] for q in Q)>>
    <<top|top = sum(q[y] * x for q, x in zip(Q, xs))>>
    <<mu|mu = top / count>>
    <<all-votes|total = sum(sum(q) for q in Q)>>
    <<c|c = <<count2|count>> / total>>
    print(round(mu, 3), round(c, 3))
```

```text
1.119 0.5
2.881 0.5
```

- count: The kind’s “soft count” of messages.
  Here: 2.5.
- top: Every score, counted as much as it voted for this kind.
  Here: about 2.80 for kind 1.
- mu: The weighted average over the **whole** sample.
  Here: 1.119.
- count2: The soft count again, on its way to a share.
  Here: 2.5.
- all-votes: All the votes. Each row adds to 1, so this is \(m\).
  Here: 5.
- c: This kind’s soft count over \(m\).
  Here: 0.5.
- all: Weighted averages for the centres, soft counts over \(m\) for the shares.
  Here: your soft refit.
:::

With every bell round and of width 1, this is called **soft k-means**. On all of her first archive, its votes look like this.

[[diagram:soft-kmeans]]

::: fold Why those averages are the best refit
With the votes \(Q\) frozen, the M step maximizes, over shares and centres,

\[ \sum_{i=1}^{m}\sum_{y=1}^{k} Q_{i,y}\left(\log c_y - \frac12\|x_i - \mu_y\|^2\right). \]
Tip: Every message rewards each kind in proportion to its vote: more for a large share, and for a centre close to the message.

Each bracket is \(\log\mathbb P_\theta[X = x_i, Y = y]\) without the constant \(-\frac d2\log 2\pi\), which doesn’t move the maximum. Shares and centres sit in separate terms, so each can be optimized on its own. For a centre, the slope of \(-\frac12\|x_i - \mu_y\|^2\) with respect to \(\mu_y\) is \(x_i - \mu_y\), so the flat point has \(\sum_i Q_{i,y}(x_i - \mu_y) = 0\), which is the weighted average. The function is a concave quadratic in \(\mu_y\) (an upside-down bowl), so the flat point is the maximum. The shares must also stay a probability list, which needs more care: that’s [Problem 1](#fold-solution-to-problem-1).
:::

::: fold Soft k-means: pseudocode, cost, and a warning about tiny numbers
```
SoftKMeans(x_1..x_m, k, T):
  choose initial c and μ_1..μ_k
  repeat T times (or until L stops improving):
    for i = 1..m:                      ▷ E step
      for y = 1..k:
        Q[i, y] ← c_y · exp(−½‖x_i − μ_y‖²)
      divide row i of Q by its sum
    for y = 1..k:                      ▷ M step
      n_y ← Σ_i Q[i, y]
      μ_y ← (Σ_i Q[i, y] x_i) / n_y
      c_y ← n_y / m
  return c, μ
```

**Cost.** Each E step computes \(mk\) squared distances in \(d\) dimensions, \(O(mkd)\) time, and each M step is another weighted pass, \(O(mkd)\). So one round costs \(O(mkd)\), like one k-means round, and the memory is \(O(mk + kd)\) for \(Q\) and the centres, not counting the data.

::: broccoli
Your loop printed `nan`? A message far from every centre makes every \(\exp\) underflow to 0, and then you divide 0 by 0. Work with the logs of the products, subtract each row’s largest one before calling \(\exp\), and the biggest term becomes exactly 1.
:::
:::

::: fold Build soft k-means yourself
In the standard library, for messages in \(\mathbb R^d\):

```python
import math

X = [(0.0, 0.0), (0.5, 0.2), (0.1, 0.6), (4.0, 4.1),
     (3.6, 4.4), (4.3, 3.8), (0.3, 0.1), (4.1, 4.0)]

def soft_kmeans(X, mu, c, iters): ...
def log_likelihood(X, mu, c): ...

if __name__ == "__main__":
    mu0, c0 = [(1.0, 0.0), (2.0, 3.0)], [0.5, 0.5]
    lls = []
    for t in range(1, 21):
        mu, c = soft_kmeans(X, mu0, c0, t)
        lls.append(log_likelihood(X, mu, c))
    assert all(b >= a - 1e-12 for a, b in zip(lls, lls[1:]))
    assert [round(v, 2) for v in sorted(c)] == [0.5, 0.5]
    assert round(lls[-1], 2) == -20.65
```

1. Implement `soft_kmeans` (run `iters` rounds from the given start, width 1) and `log_likelihood` (with the \((2\pi)^{d/2}\) constant included).
2. Start both centres at the same point. What happens?
3. Hold the shares at \(1/k\) and give each message wholly to its most probable kind. Which algorithm from lesson 22 have you built? Is the log-likelihood still promised not to fall?

:::

::: fold Check your answers to tasks 2 and 3
**2.** Every message gets the same votes, so both centres move to the average of all messages, and stay together for good. (On a computer, rounding can eventually break such a tie.)

**3.** With equal shares and round bells, the most probable kind is the one with the nearest centre, so you’ve built k-means. Its own cost never rises, but nothing promises the same for the log-likelihood. (If you let the shares change, the choice also leans toward the bigger kind, and it’s no longer plain k-means.)
:::

## Run both loops

Now run both loops on all 200 scores of her first archive, then on fresh ones. Both start from her guess, centres 0 and 0.5, half the mail each.

[[lab]]

On 200 archives drawn like her first one, from the story’s start (centres 0 and 0.5, shares one half each), Ines’s loop fell at least once on 133, and the soft loop on none. With both centres started on the same score, the two kinds never come apart, whichever loop runs, as long as the arithmetic is exact. And on her first archive the soft loop ends at \(-364.0\), with centres 1.18 and 3.98 and shares 0.72 and 0.28. The truth was 1 and 4, 0.7 and 0.3, and nobody labelled a thing.

::: fold The soft loop on her first archive, as a program
```python
import math, random
rng = random.Random(4)
xs = [rng.gauss(1, 1) for _ in range(140)]
xs += [rng.gauss(4, 1) for _ in range(60)]
c, mu, lls = [0.5, 0.5], [0.0, 0.5], []
def joint(x, y):
    g = math.exp(-(x - mu[y])**2 / 2) / math.sqrt(2 * math.pi)
    return c[y] * g
for t in range(40):
    tot = [joint(x, 0) + joint(x, 1) for x in xs]
    lls.append(sum(math.log(v) for v in tot))
    Q = [[joint(x, y) / v for y in (0, 1)]
         for x, v in zip(xs, tot)]
    n = [sum(q[y] for q in Q) for y in (0, 1)]
    mu = [sum(q[y] * x for q, x in zip(Q, xs)) / n[y]
          for y in (0, 1)]
    c = [n[y] / len(xs) for y in (0, 1)]
print([round(v, 1) for v in lls[:4]], round(lls[-1], 1))
print(all(b >= a - 1e-9 for a, b in zip(lls, lls[1:])))
print([round(v, 2) for v in mu], [round(v, 2) for v in c])
```

It prints:

```text
[-711.7, -414.6, -396.7, -387.4] -364.0
True
[1.18, 3.98] [0.72, 0.28]
```
:::

Winning on 200 archives isn’t a promise. Is the soft loop safe on **every** archive?

## Why soft never goes downhill

The log-likelihood \(L\) is hard to climb, so EM climbs a **floor** underneath it.

[[diagram:em]]

Here’s the whole argument in three lines. There’s a number \(G\), built from the votes and the parameters, that is **never above** \(L\). The E step chooses votes that lift \(G\) until it **touches** \(L\). The M step then **raises** \(G\). Since \(L\) can’t be below its own floor, it has been pushed up too.

Why can’t the floor be higher than the likelihood? Take the numbers 1 and 3. The average of their logs is 0.55. The log of their average, which is 2, is 0.69. **The log of an average is at least the average of the logs**, and the two are equal only when the numbers are.

Now take one message. Each kind you voted for offers a number: its share times its bell, divided by the vote you gave it. Average those numbers, using the votes as weights, and the votes cancel. What’s left is the message’s total chance, or only part of it if some kind got a vote of 0. So the log of the average is at most this message’s part of the likelihood, and the average of the logs, its part of the floor, is no higher still. Below, then. And if your votes are the posterior, every kind offers the same number and none is left out, so nothing is lost: the floor touches.

That floor, written down, is the average of the logs added over the messages (a vote of 0 is left out, by the rule \(0 \log 0 = 0\)):

::: formula
\[ \part{gee}{G(Q, \theta)} = \part{msgs}{\sum_{i=1}^{m}} \part{avg}{\sum_{y=1}^{k} Q_{i,y}} \part{ratio}{\log\frac{\mathbb P_\theta[X = x_i, Y = y]}{Q_{i,y}}}. \]

```python
import math
xs = [0, 1.45, 2, 2.55, 4]
def joint(x, y):
    m = (1, 3)[y]
    return 0.5*math.exp(-(x - m)**2 / 2) / math.sqrt(2 * math.pi)
def floor(Q):
    <<gee|return round(<<msgs|sum(>><<avg|q[y]>> * <<ratio|math.log(joint(x, y) / q[y])>>
               <<msgs|for x, q in zip(xs, Q)>>
               <<avg|for y in (0, 1) if q[y] > 0>><<msgs|)>>, 3)>>
soft = [[joint(x, y) / (joint(x, 0) + joint(x, 1))
         for y in (0, 1)] for x in xs]
hers = [[1, 0], [1, 0], [1, 0], [0, 1], [0, 1]]
print(floor(soft), floor(hers))
```

```text
-8.459 -9.763
```

- ratio: Kind \(y\)’s offer: share times bell, divided by its vote.
  Here: with the posterior, both offers are equal.
- avg: Their logs, averaged with the votes as weights.
  Here: her votes keep one offer.
- msgs: Added over the messages.
  Here: a to e.
- gee: The floor, for these votes and these numbers.
  Here: \(-8.459\) soft, which is the likelihood, and \(-9.763\) hers.
- all: For each message, a vote-weighted average of logs.
  Here: her floor sits well below.
:::

The certificate will use one more name. Split that log in two, and \(G\) is \(F = \sum_i\sum_y Q_{i,y}\log\mathbb P_\theta[X = x_i, Y = y]\), the only part the M step can change, plus the entropy of the votes, \(-\sum_i\sum_y Q_{i,y}\log Q_{i,y}\).

::: fold F, and one round of EM stated for any model
\(F\) is the **expected complete log-likelihood**: what each message would add if its kind were known, \(\log\mathbb P_\theta[X = x_i, Y = y]\), weighted by the vote for that kind.

::: formula
\[ \part{ef}{F(Q, \theta)} = \part{sum}{\sum_{i=1}^{m}\sum_{y=1}^{k}} \part{vote}{Q_{i,y}} \part{if}{\log \mathbb P_\theta[X = x_i, Y = y]}. \]

```python
import math
xs = [0, 1.45, 2, 2.55, 4]
def joint(x, y):
    m = (1, 3)[y]
    return 0.5*math.exp(-(x - m)**2 / 2) / math.sqrt(2 * math.pi)
hers = [[1, 0], [1, 0], [1, 0], [0, 1], [0, 1]]
<<ef|F>> = <<sum|sum(<<vote|q[y]>> * <<if|math.log(joint(x, y))>>
        for x, q in zip(xs, hers) for y in (0, 1))>>
print(round(F, 3))
```

```text
-9.763
```

- if: What message \(i\) would add to the log-likelihood if we knew its kind were \(y\).
  Here: log of share times bell.
- vote: How much we currently believe that.
  Here: her votes, all 1 or 0.
- sum: Over every message and every kind. The sum over kinds is now **outside** the log.
  Here: five messages, two kinds.
- ef: The log-likelihood with known kinds, averaged over our beliefs about them.
  Here: \(-9.763\), equal to her floor, because all-or-nothing votes have no entropy.
- all: Each “if the kind were \(y\)” log, weighted by the vote for \(y\), all added.
  Here: \(-9.763\).
:::

So one round of EM, for any model, is:

\[ \begin{gathered} \text{E:}\quad Q^{(t+1)}_{i,y} = \mathbb P_{\theta^{(t)}}[Y = y \mid X = x_i], \\ \text{M:}\quad \theta^{(t+1)} \in \operatorname*{argmax}_\theta F(Q^{(t+1)}, \theta). \end{gathered} \]
Tip: E: each vote is the probability of that kind given the message, under the current numbers. M: pick new numbers that make F, with those votes, as large as it gets.

One assumption comes with it: for any fixed votes, we can actually find a \(\theta\) that maximizes \(F\). With width-1 bells that’s the two weighted averages. (If the widths are free too, take care: a bell can shrink onto a single message and the likelihood then has no ceiling.)
:::

::: fold The two facts as a lemma, with its proof: below L, then touching it
**Lemma (EM is alternate maximization).** Let \(\mathcal Q\) be the set of all vote tables: \(m \times k\) matrices with entries in \([0, 1]\) whose rows add up to 1. The E step is \(Q^{(t+1)} \in \operatorname*{argmax}_{Q \in \mathcal Q} G(Q, \theta^{(t)})\), the M step is \(\theta^{(t+1)} \in \operatorname*{argmax}_\theta G(Q^{(t+1)}, \theta)\), and \(G(Q^{(t+1)}, \theta^{(t)}) = L(\theta^{(t)})\).

*Proof.* **The M step** first, because it’s free. The entropy part of \(G\) has no \(\theta\) in it, so for fixed votes, maximizing \(G\) over \(\theta\) is the same as maximizing \(F\). That’s the M step.

**The floor is below.** Fix any \(\theta\) and any \(Q \in \mathcal Q\), and look at one message \(i\). Write \(a_y = \mathbb P_\theta[X = x_i, Y = y]\) and \(A = \sum_y a_y = \mathbb P_\theta[X = x_i]\). Lesson 24a’s proof about relative entropy used \(\log t \le t - 1\). Use it again with \(t = a_y/(Q_{i,y}A)\), on the kinds with \(Q_{i,y} > 0\):

::: formula
\[ \begin{aligned} & \part{lhs}{\sum_{y : Q_{i,y} > 0} Q_{i,y}\log\frac{a_y}{Q_{i,y}A}} \\ \le{} & \part{mid}{\sum_{y : Q_{i,y} > 0} Q_{i,y}\left(\frac{a_y}{Q_{i,y}A} - 1\right)} \\ ={} & \part{end}{\sum_{y : Q_{i,y} > 0}\frac{a_y}{A} - 1 \le 0}. \end{aligned} \]

```python
import math
a, Q = [0.18026, 0.06], [0.5, 0.5]   # message b
A = sum(a)
<<lhs|left = sum(q * math.log(v / (q * A)) for q, v in zip(Q, a))>>
<<mid|middle = sum(q * (v / (q * A) - 1) for q, v in zip(Q, a))>>
<<end|end = sum(v / A for v in a) - 1>>
print(round(left, 3), round(middle, 3) + 0.0, round(end, 3) + 0.0)
```

```text
-0.144 0.0 0.0
```

- lhs: Message \(i\)’s part of \(G\), minus \(\log A\): the votes add to 1, so \(\sum_y Q_{i,y}\log A = \log A\).
  Here: \(-0.144\), what equal votes would lose on message b.
- mid: Every log replaced by something at least as big, because \(\log t \le t - 1\).
  Here: 0.
- end: Multiply out. Each \(Q_{i,y}\) cancels in the fraction, and the leftover \(-Q_{i,y}\) add to \(-1\). The \(a_y\) of some of the kinds add to at most \(A\), so this is at most 0.
  Here: all kinds are in, so exactly 0.
- all: Message \(i\)’s part of \(G\) is at most \(\log A\), its part of \(L\). This is Jensen’s inequality for the logarithm, in the form we need.
  Here: \(-0.144 \le 0\).
:::

Adding over the messages: \(G(Q, \theta) \le \sum_i \log\mathbb P_\theta[X = x_i] = L(\theta)\).

**It touches.** Now put \(Q_{i,y} = \mathbb P_\theta[Y = y \mid X = x_i]\). By the definition of conditional probability, \(a_y = Q_{i,y}A\), so the ratio \(a_y/Q_{i,y}\) inside the log of \(G\) is \(A\) for every kind, and

::: formula
\[ \begin{aligned} \part{gee}{G(Q, \theta)} &= \part{each}{\sum_{i=1}^{m}\log\mathbb P_\theta[X = x_i]} \\ &\qquad \times \part{one}{\sum_{y=1}^{k}\mathbb P_\theta[Y = y \mid X = x_i]} \\ &= \part{ll}{L(\theta)}. \end{aligned} \]

```python
import math
xs = [0, 1.45, 2, 2.55, 4]
a = [[0.5 * math.exp(-(x - m)**2 / 2) / math.sqrt(2 * math.pi)
      for m in (1, 3)] for x in xs]
<<each|logs = [math.log(sum(r)) for r in a]>>
<<one|ones = [sum(v / sum(r) for v in r) for r in a]>>
<<gee|G = sum(l * o for l, o in zip(logs, ones))>>
<<ll|L = sum(logs)>>
print(round(G, 3), round(L, 3))
```

```text
-8.459 -8.459
```

- each: The log of each message’s total chance. It doesn’t depend on \(y\), so it comes out of the inner sum.
  Here: five logs.
- one: Conditional probabilities over all kinds add to 1.
  Here: five ones.
- gee: So what’s left of \(G\) is the plain sum of the logs.
  Here: \(-8.459\).
- ll: Which is the log-likelihood.
  Here: \(-8.459\).
- all: With the E step’s votes, the floor is exactly at \(L\).
  Here: the two numbers agree.
:::

(For Gaussians every joint probability is positive, so no kind is left out.) So the posterior votes reach the upper bound \(L(\theta)\): they maximize \(G(\cdot, \theta)\) over \(\mathcal Q\), and \(G(Q^{(t+1)}, \theta^{(t)}) = L(\theta^{(t)})\). \(\blacksquare\)
:::

Now the promise.

**Theorem (EM never decreases the likelihood).** For every model whose M step we can solve, and every round \(t\) of EM, \(L(\theta^{(t+1)}) \ge L(\theta^{(t)})\).

*Proof.* Stand on the new parameters and walk back to the old ones.

::: formula
\[ \begin{aligned} \part{new}{L(\theta^{(t+1)})} &\ge \part{under}{G(Q^{(t+1)}, \theta^{(t+1)})} \\ &\ge \part{climb}{G(Q^{(t+1)}, \theta^{(t)})} \\ &= \part{old}{L(\theta^{(t)})}. \end{aligned} \]

```python
import math
xs = [0, 1.45, 2, 2.55, 4]
def joint(x, y, c, mu):
    bell = math.exp(-(x - mu[y])**2 / 2) / math.sqrt(2 * math.pi)
    return c[y] * bell
def L(c, mu):
    return sum(math.log(joint(x, 0, c, mu) + joint(x, 1, c, mu))
               for x in xs)
def G(Q, c, mu):
    return sum(q[y] * math.log(joint(x, y, c, mu) / q[y])
               for x, q in zip(xs, Q) for y in (0, 1))
c, mu, Q = [0.5, 0.5], [1, 3], []
for x in xs:
    a = [joint(x, y, c, mu) for y in (0, 1)]
    Q.append([v / sum(a) for v in a])
n = [sum(q[y] for q in Q) for y in (0, 1)]
new_mu = [sum(q[y] * x for q, x in zip(Q, xs)) / n[y]
          for y in (0, 1)]
new_c = [n[y] / 5 for y in (0, 1)]
print(<<new|round(L(new_c, new_mu), 3)>>,
      <<under|round(G(Q, new_c, new_mu), 3)>>,
      <<climb|round(G(Q, c, mu), 3)>>,
      <<old|round(L(c, mu), 3)>>)
```

```text
-8.416 -8.424 -8.459 -8.459
```

- old: Before the round, after the E step, the floor touches \(L\).
  Here: \(-8.459\).
- climb: The same number, seen as \(G\).
  Here: \(-8.459\).
- under: The M step didn’t lower the floor.
  Here: \(-8.424\).
- new: And \(L\) is never below the floor.
  Here: \(-8.416\).
- all: New \(L\), new floor, old floor, old \(L\), each at least the next.
  Here: one soft round.
:::

\(\blacksquare\)

Say it to a friend: **the E step raises the floor until it touches, the M step lifts the floor, and the likelihood rides on top.** The proof didn’t even need the best \(\theta\), only one that leaves \(F\) no lower. The E step is another matter: without the touch, the chain has a hole.

::: fold The chain with the next E step in it, and where the climb ends
The same proof is often written through the next round’s votes, with two equalities and two inequalities:

\[ \begin{aligned} L(\theta^{(t+1)}) &= G(Q^{(t+2)}, \theta^{(t+1)}) \\ &\ge G(Q^{(t+1)}, \theta^{(t+1)}) \\ &\ge G(Q^{(t+1)}, \theta^{(t)}) = L(\theta^{(t)}). \end{aligned} \]
Tip: The next E step puts the floor back against L, at least as high as the old votes left it. And under those old votes, the new parameters did at least as well as the old ones.

The first equality is the lemma at round \(t+1\). The first inequality holds because \(Q^{(t+2)}\) maximizes \(G(\cdot, \theta^{(t+1)})\), the second because \(\theta^{(t+1)}\) maximizes \(G(Q^{(t+1)}, \cdot)\), and the last equality is the lemma at round \(t\).

With width-1 bells the likelihood is bounded above, and a sequence that never decreases and is bounded converges. So the values \(L(\theta^{(t)})\) settle. The theorem does **not** say they settle at the best value there is.
:::

Never downhill isn’t the same as reaching the top: EM can stop on a smaller hill, or somewhere that isn’t a hill at all. Here’s one such stop. Start both centres on the same score and the two bells are one bell, every message votes exactly the shares, and the centres move together to the plain average and stay there.

::: fold Two bells on one spot: the argument, a run, and why your computer may disagree
With equal centres the two bells cancel in Bayes’ rule, so \(Q_{i,y} = c_y\) for every message. The M step moves each centre to \(\sum_i c_y x_i / \sum_i c_y\), the plain average of all the scores, and leaves each share as it was. **If the start can’t tell the kinds apart, no message can either.**

```python
import math, random
rng = random.Random(4)
xs = [rng.gauss(1, 1) for _ in range(140)]
xs += [rng.gauss(4, 1) for _ in range(60)]
c, mu = [0.6, 0.4], [2.0, 2.0]
def joint(x, y):
    g = math.exp(-(x - mu[y])**2 / 2) / math.sqrt(2 * math.pi)
    return c[y] * g
for t in range(3):
    tot = [joint(x, 0) + joint(x, 1) for x in xs]
    print(round(sum(math.log(v) for v in tot), 2),
          [round(v, 2) for v in mu], [round(v, 2) for v in c])
    Q = [[joint(x, y) / v for y in (0, 1)]
         for x, v in zip(xs, tot)]
    n = [sum(q[y] for q in Q) for y in (0, 1)]
    mu = [sum(q[y] * x for q, x in zip(Q, xs)) / n[y]
          for y in (0, 1)]
    c = [n[y] / len(xs) for y in (0, 1)]
```

It prints:

```text
-438.12 [2.0, 2.0] [0.6, 0.4]
-438.05 [1.98, 1.98] [0.6, 0.4]
-438.05 [1.98, 1.98] [0.6, 0.4]
```

The number rises by 0.06 as both centres move to the average of all scores, 1.98, and then it’s flat for good. In floating point the two centres can end up different in the last digit, and over many more rounds the loop may slowly pry them apart. Whether it does, and on which archives, depends on how the arithmetic rounds, so your Python may not agree with your friend’s. The lab does this case in exact arithmetic.
:::

## Where Ines’s loop fell

Each of her steps is doing its job, on the wrong score. Her floor, the \(G\) of her all-or-nothing votes, never goes down, just as the k-means cost never goes up. The trouble is that **her floor doesn’t touch.**

How big is the gap? For each message, exactly the model’s surprise at its own best guess.

::: formula
\[ \begin{aligned} \part{ll}{L(\theta)} &= \part{floor}{G(Q^{\mathrm{hard}}, \theta)} \\ &\quad + \part{tau}{\sum_{i=1}^{m}} \part{surprise}{\log\frac{1}{\max_{y}\,\mathbb P_\theta[Y = y \mid X = x_i]}}. \end{aligned} \]

```python
import math
floor, tax, L = 0, 0, 0
for x in [0, 1.45, 2, 2.55, 4]:
    a = [0.5 * math.exp(-(x - m)**2 / 2) / math.sqrt(2 * math.pi)
         for m in (1, 3)]
    <<floor|floor += math.log(max(a))>>
    <<surprise|surprise = math.log(1 / (max(a) / sum(a)))>>
    <<tau|tax += surprise>>
    <<ll|L += math.log(sum(a))>>
print(round(floor, 3), round(tax, 3), round(L, 3))
```

```text
-9.763 1.304 -8.459
```

- floor: Her floor. A single 1 per row has no entropy: log of share times bell for the chosen kind.
  Here: \(-9.763\).
- surprise: How surprised the model would be to find its best guess right: 0 if certain, \(\log 2\) on a fifty-fifty, never more with two kinds.
  Here: c alone costs 0.693.
- tau: The total, \(\tau\) (tau), is the **rounding tax**, never negative.
  Here: 1.304.
- ll: The log-likelihood.
  Here: \(-8.459\).
- all: Likelihood is her floor plus the tax.
  Here: \(-9.763 + 1.304\).
:::

::: fold Why the gap is exactly that
For an all-or-nothing row the entropy is 0, so message \(i\)’s part of \(G\) is \(\log\mathbb P_\theta[X = x_i, Y = \hat y_i]\), where \(\hat y_i\) is the kind it was given (the most probable one, ties to the first). By the definition of conditional probability, that equals \(\log\mathbb P_\theta[X = x_i] + \log\max_y\mathbb P_\theta[Y = y \mid X = x_i]\): the message’s part of \(L\), minus its part of the tax. One message at 2.5, with shares 0.7 and 0.3 and centres 1 and 4, pays \(\log(1/0.7) = 0.357\): \(L = -2.044\) over a floor of \(-2.401\).
:::

The soft E step pays no tax. A hard round starts that far below \(L\), and on the five messages her M step lifted the floor by only 0.210, against a tax of 1.304. **A hard round is only guaranteed not to fall when the gain covers the tax.** On her first archive, before round two, the tax was 22.37 and the gain 0.17: no promise worth having. That round fell by 1.06, and every round up to the ninth lost ground.

::: fold The chain for a hard round, and round two computed
Call the gain \(\gamma \ge 0\) (gamma; never negative, because keeping the old numbers was an option). And \(G \le L\) holds for any votes at all, hers included. Chain them:

::: formula
\[ \begin{aligned} \part{new}{L(\theta^{(t+1)})} &\ge \part{under}{G(Q^{\mathrm{hard}}, \theta^{(t+1)})} \\ &= \part{gain}{G(Q^{\mathrm{hard}}, \theta^{(t)}) + \gamma} \\ &= \part{promise}{L(\theta^{(t)}) - \tau(\theta^{(t)}) + \gamma}. \end{aligned} \]

```python
import math
xs = [0, 1.45, 2, 2.55, 4]
def joint(x, y, c, mu):
    bell = math.exp(-(x - mu[y])**2 / 2) / math.sqrt(2 * math.pi)
    return c[y] * bell
def L(c, mu):
    return sum(math.log(joint(x, 0, c, mu) + joint(x, 1, c, mu))
               for x in xs)
def G(hat, c, mu):
    return sum(math.log(joint(x, y, c, mu))
               for x, y in zip(xs, hat))
c, mu = [0.5, 0.5], [1, 3]
hat = [0, 0, 0, 1, 1]                  # her votes
new_c, new_mu = [0.6, 0.4], [1.15, 3.275]
tax = L(c, mu) - G(hat, c, mu)
<<gain|gain = G(hat, new_c, new_mu) - G(hat, c, mu)>>
print(<<new|round(L(new_c, new_mu), 3)>>,
      <<under|round(G(hat, new_c, new_mu), 3)>>,
      <<promise|round(L(c, mu) - tax + gain, 3)>>,
      round(tax, 3), <<gain|round(gain, 3)>>)
```

```text
-8.487 -9.553 -9.553 1.304 0.21
```

- under: The new log-likelihood is never below the new floor.
  Here: \(-8.487\) sits above \(-9.553\).
- gain: The new floor is the old floor plus what the M step gained.
  Here: a gain of 0.21 on top of \(-9.763\).
- promise: And the old floor was \(L\) minus the tax.
  Here: \(-8.459 - 1.304 + 0.210 = -9.553\).
- new: The real likelihood after her round.
  Here: \(-8.487\): below where it started, above what was promised.
- all: After a hard round, \(L\) is at least where it was, minus the tax, plus the gain.
  Here: a tax of 1.3 against a gain of 0.2, and she lost.
:::

Round two on her first archive:

```python
import math, random
rng = random.Random(4)
xs = [rng.gauss(1, 1) for _ in range(140)]
xs += [rng.gauss(4, 1) for _ in range(60)]
def joint(x, y, c, mu):
    g = math.exp(-(x - mu[y])**2 / 2) / math.sqrt(2 * math.pi)
    return c[y] * g
def hard_round(c, mu):
    hat = [int(joint(x, 1, c, mu) > joint(x, 0, c, mu))
           for x in xs]
    n = [hat.count(0), hat.count(1)]
    mu = [sum(x for x, h in zip(xs, hat) if h == y) / n[y]
          for y in (0, 1)]
    return [n[0] / len(xs), n[1] / len(xs)], mu, hat
def L(c, mu):
    return sum(math.log(joint(x, 0, c, mu) + joint(x, 1, c, mu))
               for x in xs)
def G(hat, c, mu):
    return sum(math.log(joint(x, h, c, mu))
               for x, h in zip(xs, hat))
c1, mu1, _ = hard_round([0.5, 0.5], [0.0, 0.5])
c2, mu2, hat = hard_round(c1, mu1)
tax = L(c1, mu1) - G(hat, c1, mu1)
gain = G(hat, c2, mu2) - G(hat, c1, mu1)
print(round(L(c1, mu1), 2), round(tax, 2), round(gain, 2))
print(round(L(c1, mu1) - tax + gain, 2), round(L(c2, mu2), 2))
```

It prints:

```text
-422.15 22.37 0.17
-444.35 -423.21
```
:::

## Fix the bug

Ines wants to ship a loop on the live archive. Your manager will take it only with a certificate, in three parts:

1. **Never worse:** every E step gives each message its exact posterior, and every M step leaves \(F\) at least as high as it found it. Then, by the theorem, the log-likelihood never falls, on any archive.
2. **Settled:** within 40 rounds, the last round raises the log-likelihood by less than 0.01, on each of 40 test archives.
3. **A real fit:** on each of those 40, the final log-likelihood is at most 1 below that of the true shares and centres. (The test archives come from a generator, so the truth is known. An honest fit usually scores a bit above it.)

The test archives are 200 scores each, drawn with seeds 0 to 39, and every run starts from centres 0 and 0.5, shares one half each. You choose the E step, the M step, and the number of rounds \(T\). Every round is a full pass over a million messages, so ship the fewest rounds that carry the certificate.

[[lab-act2]]

## Recap and the next bug

::: recap
- A **latent variable**, like a message’s kind, is never observed. A **mixture of Gaussians** adds one bell per kind, which puts a sum inside the log.
- **EM** shares out each message’s vote (E step), then refits to the votes (M step). For round bells that’s **soft k-means**.
- \(G\) is a floor under the log-likelihood. The E step makes it touch, the M step lifts it, so the likelihood **never decreases**. It can still stop short of the best.
- All-or-nothing votes leave a **rounding tax** between floor and likelihood, so a round can go downhill.
:::

Ines’s loop ships with its certificate. The word filter, though, went out with the company’s whole dictionary, 20,000 words: 40,001 numbers to estimate. Most of those words are noise, about as common in junk as in keep, and each one still adds its little random shove to every decision. Which features should a filter keep, and could it build better ones than it was given? That’s the next lesson.

Still here? Below is the labelled cousin of all this, **discriminant analysis**, where two tilted clouds of the same shape hand you a halfspace.

## Still hungry?

### The certificate, checked in code

This is the check the lab runs, for the settings you might have tried.

```python
import math, random
def bell(x, m):
    return math.exp(-(x - m)**2 / 2) / math.sqrt(2 * math.pi)
def archive(seed):
    rng = random.Random(seed)
    xs = [rng.gauss(1, 1) for _ in range(140)]
    return xs + [rng.gauss(4, 1) for _ in range(60)]
def L(xs, c, mu):
    f = lambda x: sum(c[y] * bell(x, mu[y]) for y in (0, 1))
    return sum(math.log(f(x)) for x in xs)
def run(xs, soft, half, share, T):
    c, mu, lls = [0.5, 0.5], [0.0, 0.5], []
    for t in range(T + 1):
        lls.append(L(xs, c, mu))
        Q = [[c[y] * bell(x, mu[y]) for y in (0, 1)] for x in xs]
        Q = [[v / sum(q) for v in q] for q in Q]
        if not soft:
            Q = [[float(q[0] >= q[1]), float(q[0] < q[1])]
                 for q in Q]
        n = [sum(q[y] for q in Q) for y in (0, 1)]
        new_mu = [sum(q[y] * x for q, x in zip(Q, xs)) / n[y]
                  for y in (0, 1)]
        new_c = [v / len(xs) for v in n] if share else c
        w = 0.5 if half else 1.0
        mu = [(1 - w) * a + w * b for a, b in zip(mu, new_mu)]
        c = [(1 - w) * a + w * b for a, b in zip(c, new_c)]
    return lls
def report(name, soft, half, share, T):
    falls, gain, fit = 0, 0.0, 1e9
    for seed in range(40):
        xs = archive(seed)
        lls = run(xs, soft, half, share, T)
        falls += any(b < a - 1e-9 for a, b in zip(lls, lls[1:]))
        gain = max(gain, lls[-1] - lls[-2])
        true = L(xs, [0.7, 0.3], [1, 4])
        fit = min(fit, lls[-1] - true)
    print(name, T, falls, round(gain, 4), round(fit, 2))
report("soft+exact", True, False, True, 18)
report("soft+exact", True, False, True, 19)
report("soft+half", True, True, True, 36)
report("soft+half", True, True, True, 37)
report("soft+centres", True, False, False, 40)
report("hard+exact", False, False, True, 40)
```

Each row names the E step and M step, then \(T\), how many of the 40 archives had a falling round, the worst last-round gain, and the worst fit against the truth:

```text
soft+exact 18 0 0.0129 0.05
soft+exact 19 0 0.0085 0.05
soft+half 36 0 0.0123 0.05
soft+half 37 0 0.0092 0.05
soft+centres 40 0 0.0 -15.5
hard+exact 40 22 0.0 -104.97
```

The exact steps need 19 rounds, and 18 aren’t enough. The half step is safe but needs 37. Keeping the shares frozen is safe, settles, and fits 15.5 worse than the truth. And her hard loop falls on 22 of the 40 archives. Being settled didn’t help it: it had settled on a bad answer.

::: fold Why half a step can’t lower F
With the votes frozen, \(F\) is a sum of \(\sum_y (\sum_i Q_{i,y}) \log c_y\), a concave function of the shares, and concave quadratics in the centres. A concave function at the midpoint of two settings is at least the average of its two values. The maximizer’s value is at least the old one, so the midpoint’s value is at least the old one too. (The midpoint of two share lists is still a share list.) Moving only the centres is safe for a simpler reason: among all centres with the old shares, you picked the best, and the old centres were among them.
:::

### Two scores that move together

The mail room also measures a **capitals score** \(x_1\) (how shouty the subject is) and a **link score** \(x_2\). The two rise together: a shouty message tends to have more links. Plot keep messages and they form a tilted oval cloud around \((1, 1)\). Junk forms a cloud of the same shape around \((3, 2)\).

A cloud like that is a Gaussian in \(d\) dimensions. It has a centre \(\mu \in \mathbb R^d\) and a **covariance matrix** \(\Sigma\), a \(d \times d\) table: each score’s variance (spread) on the diagonal, and off it the **covariance** of each pair, positive when the two rise together. Ours has 1, 1 on the diagonal and 0.5 off it.

**Linear discriminant analysis** (LDA) makes three assumptions: the two labels are equally likely; given the label \(y\), the message is Gaussian with centre \(\mu_y\); and \(\Sigma\) is the **same** for both labels. Now ask for the Bayes optimal predictor, the one that gives each message its more probable label.

::: guess
Junk’s centre is 2 higher on capitals and 1 higher on links. In the best possible rule, how much weight does the link score get?

- Half as much as capitals: That reads the two differences in centres as two separate pieces of evidence. The scores aren’t separate.
+ None at all: Yes. Given the capitals score, junk’s extra links are just what the cloud’s tilt predicts anyway.
- A negative weight: A good suspicion, and with a stronger tilt it would happen. At a covariance of 0.5 it lands on exactly zero.

---

**Under the LDA assumptions the best rule is a halfspace, the kind of rule from lesson 9a:** junk when \(\langle w, x\rangle + b > 0\), where \(\langle w, x\rangle = \sum_j w_j x_j\) is a weighted sum of the scores. For our clouds, \(w = (2, 0)\) and \(b = -4\). Junk exactly when the capitals score is above 2.
:::

::: /guess

[[diagram:lda]]

LDA doesn’t search for \(w\), as the lessons on halfspaces did. It estimates the centres and the covariance from labelled mail, and computes \(w\) from them.

::: fold The Gaussian in d dimensions, read step by step
::: formula
\[ \begin{aligned} \part{p}{\mathbb P[X = x]} &= \part{norm}{\frac{1}{(2\pi)^{d/2}\,|\Sigma|^{1/2}}} \\ &\quad \times \part{dist}{\exp\left(-\frac12 (x - \mu)^\top \Sigma^{-1}(x - \mu)\right)}. \end{aligned} \]

```python
import math
x, mu = (1, 1), (1, 1)
S = [[1, 0.5], [0.5, 1]]
det = S[0][0] * S[1][1] - S[0][1] * S[1][0]
inv = [[S[1][1] / det, -S[0][1] / det],
       [-S[1][0] / det, S[0][0] / det]]
v = [x[0] - mu[0], x[1] - mu[1]]
<<dist|dist = sum(v[i] * inv[i][j] * v[j]
           for i in (0, 1) for j in (0, 1))>>
<<norm|norm = 1 / (2 * math.pi * math.sqrt(det))>>
<<p|p = norm * math.exp(-dist / 2)>>
print(round(p, 3))
```

```text
0.184
```

- dist: Inside the exponential, \(x - \mu\) is the offset from the centre, \(\top\) writes it as a row, and \(\Sigma^{-1}\) is the matrix that undoes \(\Sigma\). That gives one number, a **stretched** squared distance: directions where the cloud is wide count less. With \(\Sigma = I\) it’s the plain \(\|x - \mu\|^2\).
  Here: 0, at the centre.
- norm: \(|\Sigma|\) is the determinant, a measure of the cloud’s size. This factor makes the total volume under the surface 1.
  Here: \(1/(2\pi\sqrt{0.75})\).
- p: The density at \(x\).
  Here: 0.184.
- all: A cloud is densest at its centre and thins out with the stretched distance from it. For \(d = 1\) it’s the familiar bell.
  Here: the top of the keep cloud.
:::
:::

::: fold Why it’s a halfspace: the whole derivation
*Proof.* The rule says junk when \(\mathbb P[Y = 1]\,\mathbb P[X = x \mid Y = 1] > \mathbb P[Y = 0]\,\mathbb P[X = x \mid Y = 0]\), that is, when the log of the ratio of the two sides is above 0. That’s the **log-likelihood ratio**.

::: formula
\[ \begin{aligned} & \part{llr}{\log\frac{\mathbb P[Y = 1]\,\mathbb P[x \mid Y = 1]}{\mathbb P[Y = 0]\,\mathbb P[x \mid Y = 0]}} \\ ={} & \part{keep}{\tfrac12(x - \mu_0)^\top\Sigma^{-1}(x - \mu_0)} \\ & {} - \part{junk}{\tfrac12(x - \mu_1)^\top\Sigma^{-1}(x - \mu_1)}. \end{aligned} \]

```python
inv = [[4/3, -2/3], [-2/3, 4/3]]
def stretched(x, mu):
    v = (x[0] - mu[0], x[1] - mu[1])
    return sum(v[i] * inv[i][j] * v[j]
               for i in (0, 1) for j in (0, 1))
x = (3, 2)
<<keep|keep = 0.5 * stretched(x, (1, 1))>>
<<junk|junk = 0.5 * stretched(x, (3, 2))>>
<<llr|print(round(keep - junk, 3))>>
```

```text
2.0
```

- keep: Half the stretched squared distance to the keep centre. The equal shares cancel, and so do the constants in front, because \(\Sigma\) is shared. What’s left is the difference of the exponents.
  Here: the message on junk’s centre is at stretched squared distance 4 from keep’s, so 2.
- junk: The same to the junk centre.
  Here: 0.
- llr: The evidence for junk.
  Here: 2, so junk is \(e^2 \approx 7.4\) times as likely.
- all: The evidence for junk is how much smaller the message’s stretched squared distance is to the junk centre than to the keep centre.
  Here: 2.
:::

Expand both distances. Each is \(x^\top\Sigma^{-1}x - 2\mu_y^\top\Sigma^{-1}x + \mu_y^\top\Sigma^{-1}\mu_y\): the two middle terms merge because \(\Sigma\), and so \(\Sigma^{-1}\), is symmetric. The \(x^\top\Sigma^{-1}x\) terms cancel between the two halves, because the shape is shared. What’s left is \(\langle w, x\rangle + b\), with

::: formula
\[ \begin{gathered} \part{w}{w = \Sigma^{-1}(\mu_1 - \mu_0)}, \\ \part{b}{b = \tfrac12\left(\mu_0^\top\Sigma^{-1}\mu_0 - \mu_1^\top\Sigma^{-1}\mu_1\right)}. \end{gathered} \]

```python
mu0, mu1 = (1, 1), (3, 2)
inv = [[1 / .75, -.5 / .75], [-.5 / .75, 1 / .75]]
def form(u, v):
    return sum(u[i] * inv[i][j] * v[j]
               for i in range(2) for j in range(2))
def stretched(x, mu):
    d = [x[i] - mu[i] for i in range(2)]
    return form(d, d)
dm = [mu1[i] - mu0[i] for i in range(2)]
<<w|w = [sum(inv[i][j] * dm[j] for j in range(2))
     for i in range(2)]>>
<<b|b = 0.5 * (form(mu0, mu0) - form(mu1, mu1))>>
pts = [(a / 4, c / 4)
       for a in range(-8, 24) for c in range(-8, 24)]
print([round(v, 6) for v in w], round(b, 6))
print(max(abs(0.5 * stretched(x, mu0) - 0.5 * stretched(x, mu1)
              - (w[0] * x[0] + w[1] * x[1] + b))
          for x in pts) < 1e-9)
```

```text
[2.0, 0.0] -4.0
True
```

- w: The direction from the keep centre to the junk centre, reshaped by \(\Sigma^{-1}\) to account for the correlation.
  Here: \((2, 1)\) becomes \((2, 0)\).
- b: A constant that puts the boundary halfway between the clouds, in stretched distance.
  Here: \(-4\).
- all: Weights and threshold of a halfspace, computed straight from the two centres and the shape. The program checks them on 1,024 points.
  Here: junk when \(2x_1 - 4 > 0\).
:::

\(\blacksquare\)
:::

::: fold Training it from data, and what it costs
The usual estimates are the maximum likelihood ones. Each centre is the average of its class, and the shared covariance is the average, over all \(m\) examples, of the **outer product** \(vv^\top\) of each example’s offset \(v = x_i - \mu_{y_i}\) from its own class centre (lesson 23a: the \(d \times d\) table with \(v_j v_k\) in row \(j\), column \(k\)).

```
LDATrain(S):
  for y in {0, 1}:
    μ[y] ← average of the x_i with y_i = y
  Σ ← (1/m) · sum over i of (x_i − μ[y_i])(x_i − μ[y_i])ᵀ
  w ← solve Σ w = μ[1] − μ[0]
  b ← ½ (μ[0]ᵀ Σ⁻¹ μ[0] − μ[1]ᵀ Σ⁻¹ μ[1])
  return (w, b)

LDAPredict(w, b, x):
  return 1 if ⟨w, x⟩ + b > 0 else 0
```

**Cost.** The centres take \(O(md)\) time, the covariance \(O(md^2)\), and solving the linear system \(O(d^3)\) by Gaussian elimination. Space is \(O(d^2)\) for \(\Sigma\), and prediction is \(O(d)\), like any halfspace. The solved system also gives \(b = -\tfrac12\langle w, \mu_0 + \mu_1\rangle\), by the symmetry of \(\Sigma^{-1}\).
:::

::: fold Build LDA yourself
```python
S = [((2, 2), 0), ((0, 0), 0), ((2, 1), 0), ((0, 1), 0),
     ((4, 3), 1), ((2, 1), 1), ((4, 2), 1), ((2, 2), 1)]

def lda_train(S): ...
def lda_predict(w, b, x): ...

if __name__ == "__main__":
    w, b = lda_train(S)
    assert [round(v, 6) for v in w] == [2.0, 0.0]
    assert round(b, 6) == -4.0
    assert lda_predict(w, b, (3, 2)) == 1
    assert lda_predict(w, b, (1, 1)) == 0
```

1. Implement `lda_train` (class means, pooled covariance, a 2 by 2 inverse) and `lda_predict`.
2. Draw 2,000 messages from the two clouds of this section (use `random.gauss` for independent \(z_1, z_2\), then \(z_1\) and \(0.5 z_1 + \sqrt{0.75}\, z_2\) have covariance 0.5) and check that the estimated \(w\) approaches \((2, 0)\).
3. Give junk a wider cloud, breaking the shared-shape assumption. Compare LDA’s error with that of the Bayes optimal predictor, computed from the true densities. What happens to the best rule?

:::

::: fold Check your answer to task 3
The \(x^\top\Sigma^{-1}x\) terms of the two classes no longer cancel, so the Bayes optimal boundary becomes a curve. LDA still draws a straight line, so on enough fresh messages it makes more mistakes than the rule built from the true densities. How many more depends on how different the two shapes are.
:::

### What people get wrong

::: questions
**So EM finds the maximum likelihood estimate?** The theorem only says it never goes downhill. It can stop short of the best, and from a bad start, such as two identical centres, it goes nowhere useful.

**Isn’t giving each message to its most probable kind just a cheaper version?** It’s a different loop, and the theorem doesn’t cover it. Only soft votes make \(G\) touch the likelihood.

**Doesn’t LDA weigh each score by how far apart its averages are?** The weights are \(\Sigma^{-1}(\mu_1 - \mu_0)\), not \(\mu_1 - \mu_0\). The link score averages one unit higher in junk and still gets weight 0.
:::

### Concept check

Write your answers down, with your reasons, before you open them.

1. Suppose your M step is only approximate: it returns parameters with \(F\) at least as high as before, but not the maximum. Does the theorem still hold? What if instead the E step is approximate?

::: fold Check your answer to question 1
The M step: yes. The proof used only \(G(Q^{(t+1)}, \theta^{(t+1)}) \ge G(Q^{(t+1)}, \theta^{(t)})\), and \(G\) and \(F\) differ by a term with no \(\theta\) in it. (This is often called generalized EM.) The E step: no. With other votes, \(G(Q^{(t+1)}, \theta^{(t)}) \le L(\theta^{(t)})\) instead of \(=\), the chain breaks, and the likelihood can decrease. Ines’s hard assignment is one such approximate E step.
:::

2. A colleague ignores the correlation between capitals and links, which is the same as putting \(\Sigma = I\) in the LDA formulas. (a) What \(w\) and \(b\) does she get? (b) A message has capitals score 2.3 and link score 0.5. What does each rule say, and which one agrees with the Bayes optimal predictor? (c) Which rule do you expect to make more mistakes?

::: fold Check your answer to question 2
(a) \(w = \mu_1 - \mu_0 = (2, 1)\) and \(b = -\frac12\langle w, \mu_0 + \mu_1\rangle = -5.5\). (b) Hers: \(2 \cdot 2.3 + 0.5 - 5.5 = -0.4\), keep. LDA: \(2 \cdot 2.3 - 4 = 0.6\), junk. Under these clouds LDA **is** the Bayes optimal rule. (c) Hers. It counts the extra links as new evidence, when the shoutiness had already said it. The exact error rates are about 0.1587 for LDA and 0.1724 for hers.
:::

3. A round of Ines’s loop has a rounding tax of 2, and its M step gains 0.5 in \(G\). What can you say about the change in the log-likelihood? What if the tax were 0.3? And why does a round of the soft loop never pay tax?

::: fold Check your answer to question 3
\(L\) after the round is at least \(L - 2 + 0.5 = L - 1.5\): it may fall by up to 1.5, or rise. With tax 0.3 it’s at least \(L + 0.2\), so it rises. The soft votes are the posterior, which makes \(G\) equal to \(L\), so there’s no gap to tax.
:::

### Problems

**Problem 1 (where should the shares go?).** When the M step picks the shares, it faces this. Each kind \(y\) has a soft count \(\nu_y \ge 0\), not all of them zero, and you want the shares \(c_y\) (each above 0, adding to 1) that make \(\sum_y \nu_y \log c_y\) as large as it can be. (a) Two kinds with counts 3 and 1: try a few values of \(c_1\) and guess the winner. (b) Check that the share part of the M step really is this, and say what \(\nu_y\) is. (c) Prove your guess for any number of kinds, by writing the gap between the winner’s value and any other list’s value as a relative entropy. (d) Which counts put the winner out of reach?

::: fold A hint
Call your guess \(c^\star\). Write each count as \(\nu_y = N c^\star_y\), where \(N\) is the total, then subtract the value at \(c\) from the value at \(c^\star\).
:::

::: fold Solution to problem 1
(a) The values at \(c_1 = 0.5\), 0.75 and 0.9 are about \(-2.77\), \(-2.25\) and \(-2.62\): the winner looks like \(3/4\), the share of the counts. So guess \(c^\star_y = \nu_y / N\) with \(N = \sum_y \nu_y\). (b) The terms of the M step objective that contain \(c\) are \(\sum_i\sum_y Q_{i,y}\log c_y = \sum_y \big(\sum_i Q_{i,y}\big)\log c_y\), so \(\nu_y = \sum_i Q_{i,y}\). (c) \(c^\star\) is nonnegative and adds to 1, and

\[ \sum_y \nu_y\log c^\star_y - \sum_y \nu_y\log c_y = N\sum_y c^\star_y\log\frac{c^\star_y}{c_y} = N\, D_{\mathrm{RE}}(c^\star\|c). \]
Tip: What any other list of shares loses against the winner is the total count times the relative entropy from the winner to that list.

Lesson 24a showed that relative entropy is at least 0, and 0 exactly when the two lists are equal. So no list beats \(c^\star\), and only \(c^\star\) matches it (terms with \(\nu_y = 0\) count as 0). (d) If some \(\nu_y = 0\), then \(c^\star_y = 0\), which isn’t allowed: the best value is approached and never reached. In soft k-means with Gaussians every vote is positive, so this doesn’t happen (in exact arithmetic). \(\blacksquare\)
:::
