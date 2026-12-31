# Rademacher Complexity

## Can your class fit noise?

Operations is at your desk, and they want something in writing.

The filter has grown up. It reads 50,000 words, so a message is a list \(\mathbf x\) of 50,000 yes/no features, one per word, and the filter is a **weight vector** \(\mathbf w\) with one weight per word. It says junk when the score \(\langle \mathbf w, \mathbf x \rangle\) is positive. The team never lets the length of \(\mathbf w\) pass a fixed budget \(B\), because short weight vectors are stable and leave wide margins ([lesson 13b](../../13b-strong-convexity/3-page/3-page.html), [lesson 15a](../../15a-hard-svm/3-page/3-page.html)). On a month of fresh mail it’s wrong about 3 times in 100.

The trouble is that the team doesn’t ship one learner. Some weeks they stop the optimizer early, some weeks they hand-tune a few weights, some weeks they try another solver. So the certificate of [lesson 15b](../../15b-soft-svm/3-page/3-page.html), which covered one learner and only on average, won’t do. Operations wants one promise that holds with probability 95%, computed from the 50,000 labels the users can afford:

> For **every** weight vector of length at most \(B\), true risk is at most training risk plus a number we can write down.

A promise for every hypothesis at once is [lesson 4](../../04-uniform-convergence/3-page/3-page.html)’s uniform convergence, and you already own three ways to pay for it. Counting the class is out: it’s infinite. The VC dimension says the number to add is **37.1**. The description length says **4.0**. A risk lives between 0 and 1, so both promises are worth exactly nothing, for a filter that plainly works.

::: fold Where 37.1 and 4.0 come from
The halfspaces over 50,000 words have VC dimension \(d = 50{,}000\). [Lesson 6b](../../06b-growth-function/3-page/3-page.html)’s bound says that with probability at least \(1 - \delta\) every hypothesis has \(|L_{\mathcal D}(h) - L_S(h)| \le (4 + 2\sqrt{d \log(2em/d)})/(\delta\sqrt{2m})\). [Lesson 7b](../../07b-description-length/3-page/3-page.html)’s adds \(\sqrt{(|h| + \log(2/\delta))/(2m)}\), with \(|h|\) the description length in bits, here 32 bits for each of 50,000 weights. As everywhere in the course, \(\log\) is the natural logarithm, \(L_{\mathcal D}\) the true risk and \(L_S\) the empirical risk.

```python
from math import e, log, sqrt

d, m, delta = 50_000, 50_000, 0.05
top = 4 + 2 * sqrt(d * log(2 * e * m / d))
vc = top / (delta * sqrt(2 * m))
bits = 32 * d
mdl = sqrt((bits + log(2 / delta)) / (2 * m))
print(round(vc, 1), round(mdl, 2))
```

It prints `37.1 4.0`.
:::

Remember the colleague who frowned at your last certificate? “Your bound pays for richness your data never shows.” Look at what both numbers have in common: they were worked out before a single message arrived. The VC dimension asks about the *worst* 50,000 messages the class could ever face. The description length asks about the *worst* weight vector. Neither looked at your mail: short messages, a couple of dozen words each.

So here’s the question. **Can you measure how rich a class is on the very messages in your hand?** You can, and the measuring instrument is a coin.

## Give it coin flips

Here’s an odd exam for a class of filters. Take your messages, throw the labels away, and give each message a new one by flipping a coin: junk or keep. A coin knows nothing about mail. Whatever a filter gets right now is luck.

Then cheat on the class’s behalf. Let it see all the flips first, and pick whichever of its filters agrees best with them. A filter’s **match** is the average over the messages of \(+1\) for each agreement and \(-1\) for each disagreement: 1 is perfect, 0 is half right.

How high can the best match get? Find out by hand, with three messages and two classes, one tiny and one huge.

[[lab-coin]]

The average you just worked out, best match over all the flips, has a name: it’s the class’s **Rademacher complexity** on these messages. You’ve now computed two of them by hand. The coin flips are called **random signs**, \(+1\) or \(-1\) (the statisticians’ name is Rademacher variables), and you met them in [lesson 6b](../../06b-growth-function/3-page/3-page.html).

Why should you care how well a class matches garbage? Hold that thought, and first see what more mail does to it.

::: guess
Give the same two classes 100 messages instead of 3. What happens to their Rademacher complexities?

- Both stay where they were: The big class does. But for “all junk” to match 100 flips as well as 3, the coins would have to keep coming up lopsided.
+ The tiny class falls to about 0.08, the huge one stays at 1: Yes. One verdict for everything can only exploit a lopsided run of flips, and long runs even out.
- Both fall towards 0: The tiny one does. The huge one has a filter for every possible set of flips, however many there are.

---

For the two filters, the best match on one flip is its lopsidedness, \(|\text{heads} - \text{tails}|/m\). On average that’s 0.375 on 4 messages, about 0.08 on 100, about 0.025 on 1,000. The class of every filter scores 1 at any size. **A class that can match any noise can also match the accidents of your training mail.** A class that stops matching noise is running out of ways to fool you.
:::

### The same thing in symbols

Nothing about the game needs answers of \(\pm 1\). Any set of lists of numbers will do: each list is one thing the class can “say” about your \(m\) messages. The lists that certificates are made of are **losses**: what each filter pays on each message. Here are three filters on six messages, with a 1 where the filter is wrong.

| filter | loss vector on messages 1 to 6 |
|---|---|
| \(h_1\) | 0 0 1 0 0 0 |
| \(h_2\) | 0 1 1 0 1 0 |
| \(h_3\) | 1 0 0 1 0 0 |

One warning before you compare numbers. Verdicts are \(-1\) or \(1\), two apart, while these losses are 0 or 1, only one apart, so the same every-filter class that scored 1 with verdicts scores exactly half, 0.5, with losses.

**Definition (Rademacher complexity of a set of vectors).** Let \(A \subset \mathbb R^m\). Draw \(\sigma = (\sigma_1, \dots, \sigma_m)\) with independent entries, each \(+1\) or \(-1\) with probability \(1/2\). The **Rademacher complexity** of \(A\) is

::: formula
\[ \part{r}{R(A)} = \part{per}{\frac{1}{m}}\, \part{avg}{\mathbb E_{\sigma}}\left[ \part{sup}{\sup_{\mathbf a \in A}} \part{sum}{\sum_{i=1}^{m} \part{one}{\sigma_i a_i}} \right] \]

```python
from itertools import product

A = [(0, 0, 1, 0, 0, 0), (0, 1, 1, 0, 1, 0), (1, 0, 0, 1, 0, 0)]
m = 6
<<avg|flips = list(product((-1, 1), repeat=m))>>
best = [<<sup|max(<<sum|sum(<<one|s * a>> for s, a in zip(sig, v))>>
            for v in A)>>
        for sig in flips]
<<r|R>> = <<avg|sum(best) / len(flips)>> <<per|/ m>>
print(round(R, 4))
```

```text
0.1823
```

- one: One entry of the list, with the coin’s sign stuck on it.
  Here: the set \(A\) holds the three lists of the table. A sign \(-1\) on a 1 gives \(-1\).
- sum: Add the signed entries. It’s large when the list is large where the coin says \(+1\) and small where it says \(-1\).
  Here: at most 3, when the three losses of \(h_2\) all meet a \(+1\).
- sup: The **supremum**: the largest value the class can reach, or, if none is the largest, the value it creeps up to. It picks the best list for *this* flip.
  Here: the largest of three sums.
- avg: \(\mathbb E_\sigma\) is the average over the coins. With \(m\) signs there are \(2^m\) equally likely flips.
  Here: 64 flips.
- per: Divide by \(m\), to get a number per message.
  Here: \(m = 6\).
- r: The Rademacher complexity of the set.
  Here: 0.1823.
- all: **How well the best member of the set lines up with random signs, on average.**
  Here: flip, pick the best list, add up, divide by 6, and average over the 64 flips.
:::

A set with one list has nothing to choose, and each \(\sigma_i\) averages to 0, so \(R = 0\). One filter fixed in advance can’t chase noise at all.

Give each hypothesis \(h\) its own loss function, \(f_h(z) = \ell(h, z)\), what it pays on an example \(z\), and call the whole collection the **loss class**, \(\mathcal F = \ell \circ \mathcal H = \{ z \mapsto \ell(h, z) : h \in \mathcal H \}\) (read \(\circ\) as “loss after hypothesis”). On your training sequence \(S = (z_1, \dots, z_m)\), each \(f \in \mathcal F\) leaves a **loss vector**, and together they make the set

\[ \mathcal F \circ S = \{ (f(z_1), \dots, f(z_m)) : f \in \mathcal F \}. \]
Tip: All the loss lists the class can produce on your messages: one list per loss function, and equal lists count once.

So \(R(\mathcal F \circ S)\), the complexity of that set, is **how well the class’s losses on your messages can follow coin flips.** We keep the old names for a loss function too: \(L_{\mathcal D}(f) = \mathbb E_{z \sim \mathcal D}[f(z)]\) is its true risk and \(L_S(f) = \frac1m \sum_i f(z_i)\) its empirical risk. Notice what \(R(\mathcal F \circ S)\) depends on: the class, and the messages you actually hold.

::: fold Six flips of those three filters, by hand
Six sign vectors drawn at random, each filter’s signed sum divided by 6, the best of the three, and, for comparison, the best over *every* loss vector in \(\{0, 1\}^6\), which puts a 1 exactly where the sign is \(+\).

| signs | \(h_1\) | \(h_2\) | \(h_3\) | best of three | best of every vector |
|---|---|---|---|---|---|
| − − − + − + | −1/6 | −1/2 | 0 | 0 | 1/3 |
| + − − − + + | −1/6 | −1/6 | 0 | 0 | 1/2 |
| + + + − − + | 1/6 | 1/6 | 0 | 1/6 | 2/3 |
| + + + + − − | 1/6 | 1/6 | 1/3 | 1/3 | 2/3 |
| − − − − + − | −1/6 | −1/6 | −1/3 | −1/6 | 1/6 |
| − + − + + + | −1/6 | 1/6 | 0 | 1/6 | 2/3 |

In row 5 even the best of the three is negative. Averaged over these six rows, the three filters score \(1/12 \approx 0.083\) and every vector \(1/2\). Six rows is a rough estimate. All 64 give 0.1823 for the three, and exactly \(1/2\) for every vector, the most that 0/1 lists can ever score, since on average half the signs are \(+\).

[[diagram:fit-noise]]

```python
from itertools import product

def rademacher(A, m):
    signs = list(product((-1, 1), repeat=m))
    best = [max(sum(s * a for s, a in zip(sig, v)) for v in A)
            for sig in signs]
    return sum(best) / (len(signs) * m)

A = [(0, 0, 1, 0, 0, 0), (0, 1, 1, 0, 1, 0), (1, 0, 0, 1, 0, 0)]
everything = list(product((0, 1), repeat=6))
print(round(rademacher(A[:1], 6), 4))
print(round(rademacher(A, 6), 4))
print(round(rademacher(everything, 6), 4))
```

It prints `0.0`, `0.1823` and `0.5`.
:::

::: pencil
Go back to your two filters, “all junk” and “all keep”, now with the 0-1 loss: entry \(i\) of a loss vector is 1 when the filter gets message \(i\) wrong. The true labels of your three messages are whatever they are. What is \(R(\mathcal F \circ S)\)?

:::: answer Check your answer
**0.25**, half of the 0.5 you got by hand. With labels \(y_i\) and verdict \(v\), the loss is \((1 - y_i v)/2\). The \(\tfrac12\) added to every list cancels over the coins. The factor \(-y_i\) on entry \(i\) only turns some fair coins upside down, and they stay fair. What’s left is the factor \(\tfrac12\). So it doesn’t matter what the true labels are.
::::
:::

::: talk
**Rademacher:** I ask one thing. How well can you follow coin flips on the mail we have?

**VC dimension:** And I ask for the largest set of messages you can label every possible way.

**Rademacher:** Any messages you like, real or not. So for halfspaces over 50,000 words you say 50,000, whatever arrived.

**VC dimension:** Which means I speak before the mail comes, and for every distribution. You have to be measured again on every new pile.

**Rademacher:** Gladly. If your class really can label my pile every way, I’ll report the maximum and we agree. If it can’t, I’ll notice.
:::

## Your pile and the ghost’s

Now the question you’ve been holding. Coins are noise. What do they have to do with fresh mail?

Your filter looks good on the mail it learned from. The worry is that it looks worse on mail it never saw. So picture a second pile of \(m\) messages, drawn from the same \(\mathcal D\) as yours, that nobody ever collects: the **ghost sample** of [lesson 6b](../../06b-growth-function/3-page/3-page.html). A filter’s true risk is what it would average on such piles. The quantity to fear is the largest amount, over the whole class, by which a filter looks better on your pile than it really is:

\[ \mathrm{Rep}_{\mathcal D}(\mathcal F, S) = \sup_{f \in \mathcal F} \left( L_{\mathcal D}(f) - L_S(f) \right). \]
Tip: The largest, over all loss functions in the class, of true risk minus risk on your sample: the most anyone flatters itself.

This is the **representativeness** of \(S\), in plain words **the worst self-flattery in the class**. (Lesson 4’s representative sample asked for the gap to be small both ways. Here one side is enough: a filter that looks *worse* than it is does no harm.) If it’s 0.02, every filter’s true risk is at most its training risk plus 0.02, which is exactly the sentence operations wants.

As a warm-up, forget the ghost and split six labelled messages into two halves. Take the three filters from before, and put messages 1, 3 and 4 in the first half.

[[diagram:split]]

Now write the split as signs: \(\sigma_i = +1\) puts message \(i\) in the first half, \(\sigma_i = -1\) in the second. The gap between the halves turns into something you’ve seen.

::: formula
\[ \part{first}{\frac{1}{m/2} \sum_{i : \sigma_i = +1} a_i} - \part{second}{\frac{1}{m/2} \sum_{i : \sigma_i = -1} a_i} = \part{signed}{\frac{2}{m} \sum_{i=1}^{m} \sigma_i a_i} \]

```python
a = (1, 0, 0, 1, 0, 0)          # losses of h3
sigma = (1, -1, 1, 1, -1, -1)   # +1 means first half
m = len(a)
first = <<first|sum(x for x, s in zip(a, sigma) if s == 1) / (m / 2)>>
second = <<second|sum(x for x, s in zip(a, sigma) if s == -1) / (m / 2)>>
signed = <<signed|2 / m * sum(s * x for s, x in zip(sigma, a))>>
print(round(first - second, 4), round(signed, 4))
```

```text
0.6667 0.6667
```

- first: The empirical risk on the first half (the colon reads “such that”: add the entries whose sign is \(+1\)).
  Here: \(h_3\) is wrong on two of messages 1, 3, 4, so \(2/3\).
- second: The same for the other half.
  Here: it’s right on messages 2, 5, 6, so 0.
- signed: Add every loss with its sign attached, then multiply by \(2/m\).
  Here: \(\tfrac26 \cdot (1 + 1) = 2/3\).
- all: **The gap between two halves is a signed sum of the losses, with the split written as signs.**
  Here: both sides are \(2/3\).
:::

So a random split is almost a flip of coins, and a class with a large gap between random halves is a class that follows coins well. All that’s left is to get from two halves of your mail to your mail and the ghost.

::: guess
Pair message 3 of your pile with message 3 of the ghost pile, and swap them before anyone looks. Over all the mail that could arrive, what happens to the average of the worst gap between the two piles?

- It goes up, because the piles are mixed now: Mixed compared with what? Message 3 of the ghost pile was drawn exactly the way yours was.
- It goes down: A particular gap may well go down. The question is about the average over everything that could have been drawn.
+ Nothing changes at all: Yes. The two messages are independent draws from the same \(\mathcal D\). Nobody can tell which one was “yours”.

---

This is the whole argument, and it’s [lesson 13a](../../13a-stability/3-page/3-page.html)’s swap again: exchange one example with a fresh one, and on average nobody can tell. Swapping pair \(j\) turns the term \(f(z'_j) - f(z_j)\) of the gap into its negative and leaves the average where it was. So you may as well let a coin decide every swap.
:::

[[diagram:ghost]]

Now you can tell the proof to a friend:

1. **Fresh mail is a second pile.** So self-flattery is at most, on average, the worst gap between your pile and a ghost pile. “At most”, because picking the worst filter after seeing both piles can only do better than picking it before the ghost arrives.
2. **Nobody can tell the piles apart.** So a coin may decide, pair by pair, which message goes where, and the gap becomes a signed sum.
3. **A signed sum over two piles is at most two games of coin matching**, one on each pile. Letting each pile choose its own best filter can only make the total bigger, and each game averages to \(R\). That’s the 2 in the lemma, one per pile. (The \(2/m\) of the halves was something else: each half had only \(m/2\) messages.)

::: /guess

**Lemma (symmetrization).** For every loss class \(\mathcal F\) and distribution \(\mathcal D\),

\[ \mathbb E_{S \sim \mathcal D^m}\left[ \mathrm{Rep}_{\mathcal D}(\mathcal F, S) \right] \le 2\, \mathbb E_{S \sim \mathcal D^m}\left[ R(\mathcal F \circ S) \right]. \]
Tip: Averaged over training sequences, the worst self-flattery is at most twice the average coin-following of the losses.

Don’t take it on faith. Here’s a world small enough to know the true risk exactly: a message is a score from 0 to 19, all equally likely, junk when the score is at least 12, and the class is the 21 thresholds.

::: formula
\[ \part{left}{\mathbb E_{S}\left[ \mathrm{Rep}_{\mathcal D}(\mathcal F, S) \right]} \le \part{two}{2}\, \part{right}{\mathbb E_{S}\left[ R(\mathcal F \circ S) \right]} \]

```python
import random

rng = random.Random(0)
X, T, m, runs = range(20), range(21), 30, 4000
f = lambda x: int(x >= 12)
loss = lambda t, x: int(int(x >= t) != f(x))
L_D = {t: sum(loss(t, x) for x in X) / 20 for t in T}
rep = rad = 0.0
for _ in range(runs):
    S = [rng.randrange(20) for _ in range(m)]
    <<left|rep += max(L_D[t] - sum(loss(t, x) for x in S) / m
               for t in T)>>
    sig = [rng.choice((-1, 1)) for _ in S]
    <<right|rad += max(sum(s * loss(t, x) for s, x in zip(sig, S))
               for t in T) / m>>
print(round(rep / runs, 3), round(<<two|2 *>> rad / runs, 3))
```

```text
0.111 0.242
```

- left: The worst self-flattery, averaged over training sequences of 30 messages.
  Here: 4,000 training sequences give 0.111.
- right: The complexity, averaged over training sequences. One coin flip per sequence is enough for an unbiased estimate.
  Here: about 0.121.
- two: One helping for your pile, one for the ghost.
  Here: 0.242.
- all: **On average, the worst self-flattery is at most twice the class’s ability to follow coins.**
  Here: \(0.111 \le 0.242\).
:::

::: fold The full proof of the lemma, in five steps
::: steps
**A ghost sample replaces the true risk.** Let \(S' = (z'_1, \dots, z'_m)\) be drawn i.i.d. from \(\mathcal D\), independently of \(S\). Each \(f(z'_i)\) has mean \(L_{\mathcal D}(f)\), so \(L_{\mathcal D}(f) = \mathbb E_{S'}[L_{S'}(f)]\), and for every \(f\),
\[ L_{\mathcal D}(f) - L_S(f) = \mathbb E_{S'}\left[ L_{S'}(f) - L_S(f) \right] \le \mathbb E_{S'}\left[ \sup_{g \in \mathcal F} \left( L_{S'}(g) - L_S(g) \right) \right]. \]
Tip: The true risk is the ghost sample’s risk averaged, and the gap of one function is at most the worst gap, on average.
The right side no longer depends on \(f\), so it bounds the supremum of the left side too. Averaging over \(S\),
\[ \mathbb E_S\left[ \mathrm{Rep}_{\mathcal D}(\mathcal F, S) \right] \le \mathbb E_{S, S'}\left[ \sup_{f \in \mathcal F} \frac1m \sum_{i=1}^m \left( f(z'_i) - f(z_i) \right) \right]. \]
Tip: The average self-flattery is at most the average worst gap between the ghost pile and yours.

Why: \(L_S(f)\) doesn’t depend on \(S'\), so it can move inside the average. For every outcome of \(S'\) the term for \(f\) is at most the largest term, and that survives averaging: the supremum of an average is at most the average of the supremum.

**Swapping a pair changes nothing.** Exchanging \(z_j\) and \(z'_j\) turns the \(j\)-th term \(f(z'_j) - f(z_j)\) into its negative and leaves the others alone, and the expectation above keeps its value.

Why: \(z_j\) and \(z'_j\) are two independent draws from \(\mathcal D\), so exchanging them leaves the joint distribution of all \(2m\) examples unchanged.

**So a random sign changes nothing either.** Put a fair sign \(\sigma_j\), independent of everything else, in front of term \(j\), for \(j = 1, 2, \dots, m\), one at a time:
\[ \mathbb E_{S, S'}\left[ \sup_{f} \sum_{i} \left( f(z'_i) - f(z_i) \right) \right] = \mathbb E_{S, S', \sigma}\left[ \sup_{f} \sum_{i} \sigma_i \left( f(z'_i) - f(z_i) \right) \right]. \]
Tip: A fair sign on each term leaves the average alone, because swapping a pair does.

Why: the average with \(\sigma_j\) is half the “\(+\)” case plus half the “\(-\)” case, and by the step above the two are equal.

**Split the supremum.** The right side is at most
\[ \mathbb E_{S', \sigma}\left[ \sup_{f} \sum_i \sigma_i f(z'_i) \right] + \mathbb E_{S, \sigma}\left[ \sup_{f} \sum_i (-\sigma_i) f(z_i) \right]. \]
Tip: One supremum over the difference is at most two suprema, one on each pile, each free to pick its own function.

Why: \(\sum_i \sigma_i f(z'_i) - \sum_i \sigma_i f(z_i)\) is at most \(\sup_g \sum_i \sigma_i g(z'_i) + \sup_g \sum_i (-\sigma_i) g(z_i)\), since each piece is at most its own supremum.

**Recognize the complexity twice.** Each of the two averages equals \(m\, \mathbb E_S[R(\mathcal F \circ S)]\). Dividing by \(m\),
\[ \mathbb E_S\left[ \mathrm{Rep}_{\mathcal D}(\mathcal F, S) \right] \le 2\, \mathbb E_S\left[ R(\mathcal F \circ S) \right]. \]
Tip: The lemma: the two halves of the last line are equal, so the bound is twice one of them.

Why: \(-\sigma\) has the same distribution as \(\sigma\) (flipping every fair coin gives fair coins), and \(S'\) has the same distribution as \(S\).
:::

\(\blacksquare\)
:::

## From average mail to your mail

The lemma talks about an average training sequence. You have exactly one.

Luckily the worst self-flattery is a calm quantity. Change one message in \(S\), and every filter’s training risk moves by at most \(2c/m\), when every loss lies between \(-c\) and \(c\). So the worst gap moves by at most \(2c/m\) too. A quantity built from many independent draws, none of which can push it far, stays close to its average: that’s **McDiarmid’s inequality**, and it turns the average into a promise about your pile. It costs a **confidence term** that shrinks like \(1/\sqrt m\) and grows only like \(\sqrt{\log(1/\delta)}\).

Put the two together. **With probability at least \(1 - \delta\), every hypothesis at once has: true risk at most training risk, plus twice the class’s ability to follow coins, plus a confidence term.** It’s even allowed to measure the coin-following on the very messages you trained on, for a somewhat bigger confidence term. That’s called a **data-dependent bound**.

::: fold McDiarmid’s inequality: why one pile is enough, with the proof
**Definition (bounded differences).** A function \(f: V^m \to \mathbb R\) of \(m\) variables has **bounded differences** with constant \(c\) if, for every \(i \in [m]\) and all \(x_1, \dots, x_m, x'_i \in V\),

\[ \left| f(x_1, \dots, x_m) - f(x_1, \dots, x_{i-1}, x'_i, x_{i+1}, \dots, x_m) \right| \le c. \]
Tip: Change input number i and nothing else: the output moves by at most c.

In words, changing any one input moves the output by at most \(c\). Here \(V\) is the set each input comes from and \([m] = \{1, \dots, m\}\). The fraction of junk in 50 messages has bounded differences with \(c = 1/50\).

**Theorem (McDiarmid’s inequality).** Let \(f\) have bounded differences with constant \(c\), and let \(X_1, \dots, X_m\) be independent random variables with values in \(V\). Then for every \(t > 0\),

\[ \mathbb P\left[ f(X_1, \dots, X_m) - \mathbb E[f] \ge t \right] \le e^{-2t^2/(m c^2)}, \]
Tip: The chance of landing at least t above the average is at most a number that falls like a bell curve’s tail as t grows.

the same holds for \(\mathbb E[f] - f\), and so, for every \(\delta \in (0, 1)\), with probability at least \(1 - \delta\), \(f\) is within this radius of its average:

::: formula
\[ \left| f(X_1, \dots, X_m) - \mathbb E[f] \right| \le \part{c}{c} \sqrt{\frac{\part{m}{m}\, \part{log}{\log(2/\delta)}}{2}} \]

```python
from math import log, sqrt

m, delta = 100, 0.05
<<c|c = 1 / m>>
radius = <<c|c>> * sqrt(<<m|m>> * <<log|log(2 / delta)>> / 2)
print(round(radius, 4))
```

```text
0.1358
```

- c: How far one input can push \(f\).
  Here: \(1/100\).
- m: How many inputs there are.
  Here: 100.
- log: The price of confidence.
  Here: \(\log 40 \approx 3.69\).
- all: **A function that no single input can move by more than \(c\) stays within this distance of its average, except with probability \(\delta\).**
  Here: 0.1358.
:::

For an average of \(m\) numbers in \([0, 1]\), \(c = 1/m\) and the radius is \(\sqrt{\log(2/\delta)/(2m)}\): Hoeffding’s inequality from lesson 4 is a special case.

Test it on a supremum. Draw 100 uniform scores in \([0, 1]\) and take the worst gap, over all thresholds \(t\), between the fraction of scores below \(t\) and its true value \(t\).

```python
import math
import random

rng, m, delta, runs = random.Random(1), 100, 0.05, 20_000

def worst_gap(u):
    u = sorted(u)
    return max(max((i + 1) / m - x, x - i / m)
               for i, x in enumerate(u))

vals = [worst_gap([rng.random() for _ in range(m)])
        for _ in range(runs)]
mean = sum(vals) / runs
t = (1 / m) * math.sqrt(math.log(2 / delta) * m / 2)
miss = sum(abs(v - mean) > t for v in vals) / runs
print(round(mean, 4), round(t, 4), miss)
```

It prints `0.0855 0.1358 0.00015`: the worst gap averages 0.0855, and only 0.015% of runs stray further than the radius, well under the 5% allowed.

[[diagram:bounded-differences]]

*Proof.* The idea: reveal the variables one at a time and watch our best guess of \(f\) move. Each move averages to zero and lies in a short interval, which is what Hoeffding’s lemma from lesson 4 handles: **if \(Y\) takes values in an interval of length \(L\) and \(\mathbb E[Y] = 0\), then \(\mathbb E[e^{\lambda Y}] \le e^{\lambda^2 L^2/8}\) for every \(\lambda > 0\).**

::: steps
**Guesses after \(k\) reveals.** For \(k = 0, \dots, m\) let \(g_k(x_1, \dots, x_k) = \mathbb E[ f(x_1, \dots, x_k, X_{k+1}, \dots, X_m) ]\). So \(g_0 = \mathbb E[f]\) and \(g_m = f\). With \(D_k = g_k(X_1, \dots, X_k) - g_{k-1}(X_1, \dots, X_{k-1})\),
\[ f(X_1, \dots, X_m) - \mathbb E[f] = g_m - g_0 = \sum_{k=1}^m D_k. \]
Tip: The distance from the average is the sum of the m moves of our guess, one per revealed input.

Why: the sum telescopes. Since the variables are independent, \(g_k\) is also the conditional expectation of \(f\) given the first \(k\) of them.

**Each step averages to zero.** With the first \(k - 1\) values fixed, \(D_k\) has mean 0.

Why: averaging \(g_k(x_1, \dots, x_{k-1}, X_k)\) over \(X_k\) averages \(f\) over \(X_k, \dots, X_m\), which is \(g_{k-1}\).

**Each step lies in a short interval.** For two possible values \(x, x'\) of the \(k\)-th variable,
\[ g_k(\dots, x) - g_k(\dots, x') = \mathbb E\left[ f(\dots, x, X_{k+1}, \dots) - f(\dots, x', X_{k+1}, \dots) \right] \le c. \]
Tip: Two values of input k change the guess by the average change of f, which is never more than c.
So \(D_k\), which is \(g_k\) minus a fixed number, stays in an interval of length at most \(c\).

Why: the two calls differ in input \(k\) only, so every outcome of the difference is at most \(c\).

**Multiply the exponential moments.** Fix \(\lambda > 0\). With \(X_1, \dots, X_{m-1}\) fixed,
\[ \mathbb E_{X_m}\left[ e^{\lambda \sum_{k \le m} D_k} \right] = e^{\lambda \sum_{k < m} D_k}\, \mathbb E_{X_m}\left[ e^{\lambda D_m} \right] \le e^{\lambda \sum_{k < m} D_k}\, e^{\lambda^2 c^2/8}. \]
Tip: Averaging over the last input, only the last move is random, and Hoeffding’s lemma prices it.
Peel off \(D_{m-1}\), then \(D_{m-2}\), down to \(D_1\). So \(\mathbb E[e^{\lambda(f - \mathbb E f)}] \le e^{m \lambda^2 c^2/8}\).

Why: the earlier steps are fixed numbers, and Hoeffding’s lemma applies to the last one.

**Markov, then the best \(\lambda\).**
\[ \mathbb P[f - \mathbb E f \ge t] = \mathbb P\left[ e^{\lambda(f - \mathbb E f)} \ge e^{\lambda t} \right] \le e^{-\lambda t}\, e^{m\lambda^2 c^2/8}. \]
Tip: Markov’s inequality on the exponential of the gap, with the moment bound just proved.
The exponent is smallest at \(\lambda = 4t/(mc^2)\), where it equals \(-2t^2/(mc^2)\). The same argument for \(-f\) and the union bound give \(\mathbb P[|f - \mathbb E f| \ge t] \le 2e^{-2t^2/(mc^2)}\). Set the right side to \(\delta\) and solve: \(t = c\sqrt{m\log(2/\delta)/2}\).

Why: \(e^{\lambda u}\) increases with \(u\), and \(-f\) has the same bounded differences as \(f\).
:::

\(\blacksquare\)

A program can check the two middle steps exhaustively for a small \(f\): three variables with values in \(\{0, 1, 2\}\) and \(f\) the number of distinct values, which has bounded differences with \(c = 1\).

```python
from itertools import product

V, m = (0, 1, 2), 3
f = lambda x: len(set(x))

def g(prefix):
    rest = list(product(V, repeat=m - len(prefix)))
    return sum(f(prefix + r) for r in rest) / len(rest)

widest = 0.0
for k in range(1, m + 1):
    for p in product(V, repeat=k - 1):
        vals = [g(p + (v,)) for v in V]
        mean_step = sum(vals) / len(V) - g(p)
        widest = max(widest, max(vals) - min(vals))
        assert abs(mean_step) < 1e-12
print(round(g(()), 4), round(widest, 4))
```

It prints `2.1111 1.0`: the starting guess is \(19/9\), every step has mean 0, and the widest interval is exactly \(c = 1\).
:::

::: fold The three general bounds in full, with proofs and the ERM version
Assume every loss is bounded: \(|\ell(h, z)| \le c\) for every \(h\) and \(z\). The complexity of the loss class on \(S\), written out, is

\[ R(\mathcal F \circ S) = \frac{1}{m}\, \mathbb E_{\sigma}\left[ \sup_{f \in \mathcal F} \sum_{i=1}^m \sigma_i f(z_i) \right]. \]
Tip: The same definition as before, with entry \(i\) of each list being what one loss function pays on your example \(i\).

**Theorem (Rademacher generalization bounds).** Let \(\delta \in (0, 1)\).

1. With probability at least \(1 - \delta\) over \(S \sim \mathcal D^m\), every \(h \in \mathcal H\) satisfies
\[ L_{\mathcal D}(h) - L_S(h) \le 2\, \mathbb E_{S' \sim \mathcal D^m}\left[ R(\ell \circ \mathcal H \circ S') \right] + c\sqrt{\frac{2\log(2/\delta)}{m}}. \]
Tip: Except on an unlucky draw of the sample, every hypothesis flatters itself by at most twice the average coin-following, plus a confidence term.
2. With probability at least \(1 - \delta\), every \(h \in \mathcal H\) satisfies
\[ L_{\mathcal D}(h) - L_S(h) \le 2\, R(\ell \circ \mathcal H \circ S) + 3c\sqrt{\frac{2\log(4/\delta)}{m}}. \]
Tip: Except on an unlucky draw, the same holds with the coin-following measured on your own sample, with a confidence term about three times as large.
3. For every fixed \(h^\star \in \mathcal H\), with probability at least \(1 - \delta\),
\[ L_{\mathcal D}(\mathrm{ERM}_{\mathcal H}(S)) - L_{\mathcal D}(h^\star) \le 2\, R(\ell \circ \mathcal H \circ S) + 4c\sqrt{\frac{2\log(8/\delta)}{m}}. \]
Tip: Except on an unlucky draw, ERM trails a rule fixed in advance by at most twice the measured coin-following, plus a confidence term.

The first uses the complexity averaged over fresh sequences \(S'\). The second uses the complexity measured on *your* \(S\), for a larger constant. Here’s the first one, piece by piece:

::: formula
\[ \part{gap}{L_{\mathcal D}(h) - L_S(h)} \le \part{fit}{2\, \mathbb E_{S'}\left[ R(\ell \circ \mathcal H \circ S') \right]} + \part{conf}{c\sqrt{\frac{2\log(2/\delta)}{m}}} \]

```python
from math import log, sqrt

c, m, delta, R_avg = 1.0, 50_000, 0.05, 0.045
fit = <<fit|2 * R_avg>>
conf = <<conf|c * sqrt(2 * log(2 / delta) / m)>>
print(<<gap|round(fit + conf, 4)>>)
```

```text
0.1021
```

- gap: How much one filter flatters itself on \(S\). The inequality holds for all of them at once.
  Here: the thing we’re bounding.
- fit: Twice the class’s ability to follow coins, averaged over sequences of \(m\) messages.
  Here: say the complexity is 0.045, so 0.09.
- conf: The price of having only one pile.
  Here: 0.0121 with \(c = 1\) and 50,000 labels.
- all: **True risk is at most training risk, plus twice the noise fit, plus a confidence term.**
  Here: 0.1021 on top of the training risk.
:::

*Proof of 1.* As a function of the \(m\) independent examples, \(\mathrm{Rep}_{\mathcal D}(\mathcal F, S)\) has bounded differences with constant \(2c/m\): changing one example moves each \(L_S(f)\), and so each term \(L_{\mathcal D}(f) - L_S(f)\), by at most \(2c/m\), and if every term goes up by at most \(t\), the largest goes up by at most \(t\). McDiarmid gives, with probability at least \(1 - \delta\), \(\mathrm{Rep} \le \mathbb E[\mathrm{Rep}] + c\sqrt{2\log(2/\delta)/m}\). Symmetrization bounds \(\mathbb E[\mathrm{Rep}]\) by \(2\,\mathbb E[R]\), and every \(h\) has \(L_{\mathcal D}(h) - L_S(h) \le \mathrm{Rep}\). \(\blacksquare\)

*Proof of 2.* \(R(\ell \circ \mathcal H \circ S)\) also has bounded differences with constant \(2c/m\): changing \(z_i\) changes only the term \(\sigma_i f(z_i)\), by at most \(2c\), for every \(\sigma\) and \(f\), so every supremum moves by at most \(2c\), and so does their average. Now spend half the confidence on each of two events. Part 1 with \(\delta/2\) has confidence term \(c\sqrt{2\log(4/\delta)/m}\). McDiarmid with \(\delta/2\) gives \(\mathbb E_{S'}[R] \le R(\ell \circ \mathcal H \circ S) + c\sqrt{2\log(4/\delta)/m}\). By the union bound both hold with probability at least \(1 - \delta\), and then the bound is \(2R(\ell \circ \mathcal H \circ S)\) plus \(2 + 1 = 3\) copies of that root. (You’ll also see it written with \(4c\), which is weaker and so also true.) \(\blacksquare\)

*Proof of 3.* Write \(h_S = \mathrm{ERM}_{\mathcal H}(S)\) and add and subtract empirical risks:

\[ L_{\mathcal D}(h_S) - L_{\mathcal D}(h^\star) = \big(L_{\mathcal D}(h_S) - L_S(h_S)\big) + \big(L_S(h_S) - L_S(h^\star)\big) + \big(L_S(h^\star) - L_{\mathcal D}(h^\star)\big). \]
Tip: The excess risk split in three: ERM’s self-flattery, its training lead over the competitor, and the competitor’s bad or good luck.

The middle bracket is at most 0, since ERM minimizes the empirical risk. Part 2 with \(\delta/2\) bounds the first by \(2R + 3c\sqrt{2\log(8/\delta)/m}\). In the last, \(h^\star\) is fixed before \(S\) is drawn, so \(L_S(h^\star)\) is an average of \(m\) i.i.d. losses in an interval of length \(2c\) with mean \(L_{\mathcal D}(h^\star)\), and Hoeffding with \(\delta/2\) gives \(L_S(h^\star) - L_{\mathcal D}(h^\star) \le 2c\sqrt{\log(4/\delta)/(2m)} = c\sqrt{2\log(4/\delta)/m}\), at most \(c\sqrt{2\log(8/\delta)/m}\). A union bound finishes it. \(\blacksquare\)

The measured version with 50,000 labels, \(c = 1\) and a complexity of 0.045:

```python
from math import log, sqrt

m, delta, c, R_hat = 50_000, 0.05, 1.0, 0.045
part1 = 2 * R_hat + c * sqrt(2 * log(2 / delta) / m)
part2 = 2 * R_hat + 3 * c * sqrt(2 * log(4 / delta) / m)
print(round(part1, 4), round(part2, 4))
```

It prints `0.1021 0.1297`.

**Theorem (ERM in expectation).** For every \(h^\star \in \mathcal H\),

\[ \mathbb E_{S}\left[ L_{\mathcal D}(\mathrm{ERM}_{\mathcal H}(S)) - L_{\mathcal D}(h^\star) \right] \le 2\, \mathbb E_{S}\left[ R(\ell \circ \mathcal H \circ S) \right], \]
Tip: On average over training sequences, ERM trails any fixed rule by at most twice the average coin-following.

and if \(h^\star\) is the best hypothesis in the class, then for every \(\delta \in (0, 1)\), with probability at least \(1 - \delta\) over \(S\), \(L_{\mathcal D}(\mathrm{ERM}_{\mathcal H}(S)) - L_{\mathcal D}(h^\star) \le 2\,\mathbb E_{S'}[R(\ell \circ \mathcal H \circ S')]/\delta\).

*Proof.* Write \(h_S = \mathrm{ERM}_{\mathcal H}(S)\) and \(R = R(\ell \circ \mathcal H \circ S)\). First, \(L_{\mathcal D}(h_S) - L_S(h_S) \le \mathrm{Rep}_{\mathcal D}(\mathcal F, S)\), so by symmetrization \(\mathbb E[L_{\mathcal D}(h_S) - L_S(h_S)] \le 2\,\mathbb E[R]\). Second, \(h^\star\) is fixed before \(S\), so \(\mathbb E[L_S(h^\star)] = L_{\mathcal D}(h^\star)\), and ERM has \(L_S(h_S) \le L_S(h^\star)\) for every \(S\), so \(\mathbb E[L_S(h_S)] \le L_{\mathcal D}(h^\star)\). Add the two. For the last claim, when \(h^\star\) is the best in the class, \(L_{\mathcal D}(h_S) - L_{\mathcal D}(h^\star)\) is never negative, so Markov’s inequality (\(\mathbb P[Z \ge a] \le \mathbb E[Z]/a\) for \(Z \ge 0\)) with \(a = 2\,\mathbb E[R]/\delta\) bounds the chance of exceeding it by \(\delta\). \(\blacksquare\)

(Lesson 4 took another road to ERM: on an \(\varepsilon/2\)-representative sequence, one whose gaps are small both ways, ERM is within \(\varepsilon\) of the best in the class.)

That \(1/\delta\) is expensive. In the threshold world, \(2\,\mathbb E[R] \approx 0.242\) on average, but at \(\delta = 0.05\) the promise becomes \(0.242/0.05 = 4.84\). That’s why the three bounds above use McDiarmid instead.
:::

So everything hangs on one number: how well can your class follow coins? For short weight vectors, go and find out.

## How well can short weight vectors follow coins?

The class now is every weight vector of length at most 1, and its lists are **scores** \(\langle \mathbf w, \mathbf x_i \rangle\), one per message. Scores, not losses: we’ll turn them into losses in a minute. There are infinitely many weight vectors, and the lab finds the best one for each flip exactly. A score isn’t a verdict: it can be larger than 1, so a fit can pass 1 too. Guess first.

[[lab]]

::: fold The same experiment as a program
400 messages of 5 to 25 words each, 300 flips, once with a vocabulary of 50 words and once with 50,000. It prints the measured complexity, a bound computed from the message lengths, and the bound from the longest message.

```python
import math
import random

rng, m, draws = random.Random(5), 400, 300
for d in (50, 50_000):
    S = [rng.sample(range(d), rng.randint(5, 25))
         for _ in range(m)]
    total = 0.0
    for _ in range(draws):
        v = {}
        for x in S:
            s = rng.choice((-1, 1))
            for j in x:
                v[j] = v.get(j, 0) + s
        total += math.sqrt(sum(c * c for c in v.values())) / m
    jensen = math.sqrt(sum(len(x) for x in S)) / m
    worst = max(math.sqrt(len(x)) for x in S) / math.sqrt(m)
    print(d, round(total / draws, 4), round(jensen, 4), worst)
```

It prints `50 0.19 0.1941 0.25` and `50000 0.1958 0.1958 0.25`. A thousand times the vocabulary, and the complexity hardly moves.
:::

Why does it fall as you add mail, and why doesn’t the vocabulary matter? For one flip, the best weight vector points along the sum of the messages, each with its sign: \(\mathbf v = \sum_i \sigma_i \mathbf x_i\). So the whole question is how long that sum is.

[[diagram:walk]]

A sum of \(m\) arrows can be as long as all of them laid end to end, but only if the signs conspire. With random signs it’s a random walk. Square its length and you get every arrow’s squared length, plus cross terms \(\sigma_i \sigma_j \langle \mathbf x_i, \mathbf x_j \rangle\) that are \(+\) as often as \(-\), so they cancel on average:

\[ \mathbb E_\sigma \Big\| \sum_{i} \sigma_i \mathbf x_i \Big\|^2 = \sum_{i} \|\mathbf x_i\|^2. \]
Tip: Average over the coins, the squared length of the signed sum is just the squared lengths of the messages added up.

The squared length grows like \(m\), so the length grows like \(\sqrt m\). Divide by \(m\) and the fit falls like \(1/\sqrt m\). The dimension never entered.

(Here’s a check you can do in your head: if the vocabulary is the single word “free” and every message says it, a weight of \(\pm 1\) is just “all junk” or “all keep”, and this is your coin game again.)

**Lemma (Euclidean ball).** Let \(\mathcal H_2 = \{ \mathbf x \mapsto \langle \mathbf w, \mathbf x\rangle : \|\mathbf w\|_2 \le 1 \}\). For any vectors \(\mathbf x_1, \dots, \mathbf x_m\), with \(S\) the list of them,

\[ R(\mathcal H_2 \circ S) \le \frac{\max_i \|\mathbf x_i\|_2}{\sqrt m}. \]
Tip: Weight vectors of length at most 1 follow coins no better than the longest message’s length over the root of the number of messages.

In words: **unit-length weights follow coins no better than the longest message’s length over \(\sqrt m\).** (\(\|\mathbf w\|_2 = \sqrt{\sum_j w_j^2}\) is the usual length, and \(\mathcal H_2 \circ S\) is the set of score vectors.) A message of 25 words has length 5, so on 50,000 such messages the complexity is at most \(5/223.6 = 0.0224\). Compare that with the VC dimension’s answer, which needed 50,000 of something.

::: fold The proof, in three steps
::: steps
**Find the best weight vector.** For each \(\sigma\), \(\sum_i \sigma_i\langle\mathbf w, \mathbf x_i\rangle = \langle \mathbf w, \mathbf v\rangle\) with \(\mathbf v = \sum_i \sigma_i\mathbf x_i\). The supremum over \(\|\mathbf w\| \le 1\) is exactly \(\|\mathbf v\|\), so \(m R(\mathcal H_2 \circ S) = \mathbb E_\sigma\|\mathbf v\|\).

Why: the inner product is linear, and by Cauchy–Schwarz (lesson 9a) \(\langle\mathbf w, \mathbf v\rangle \le \|\mathbf w\|\,\|\mathbf v\| \le \|\mathbf v\|\), which \(\mathbf w = \mathbf v/\|\mathbf v\|\) reaches.

**Move the average inside the square root.** \(\mathbb E\|\mathbf v\| \le \sqrt{\mathbb E\|\mathbf v\|^2}\).

Why: for any random \(Y\), \((\mathbb E Y)^2 \le \mathbb E[Y^2]\), since the difference is the variance, which is never negative. This is Jensen’s inequality.

**The cross terms vanish.** \(\|\mathbf v\|^2 = \sum_{i,j}\sigma_i\sigma_j\langle\mathbf x_i, \mathbf x_j\rangle\), so \(\mathbb E\|\mathbf v\|^2 = \sum_i\|\mathbf x_i\|^2 \le m\max_i\|\mathbf x_i\|^2\).

Why: for \(i \ne j\), \(\mathbb E[\sigma_i\sigma_j] = \mathbb E[\sigma_i]\,\mathbb E[\sigma_j] = 0\) by independence, and \(\sigma_i^2 = 1\).
:::

So \(m R \le \sqrt m \max_i\|\mathbf x_i\|\). Divide by \(m\). \(\blacksquare\)

The steps give something sharper on the way: \(R(\mathcal H_2 \circ S) \le \sqrt{\sum_i \|\mathbf x_i\|^2}/m\), which uses the average message length instead of the longest. That’s the middle number the program printed.
:::

## Fix the bug: write the certificate

Time to write operations its number. Take the weight vectors of length at most \(B = 3\), messages of at most 25 words (so of length at most \(R = 5\); this \(R\) is a length, and the coin complexity is always written with brackets, \(R(\cdot)\)) and 50,000 labels. You need three things.

1. **How well the class follows coins.** A budget of \(B\) stretches the lemma by \(B\): at most \(BR/\sqrt m = 15/223.6 = 0.067\).
2. **What turning scores into mistakes can add to that.** Nothing. We measured scores and we need mistakes, so we charge each score with [lesson 15b](../../15b-soft-svm/3-page/3-page.html)’s **ramp loss**: 0 when safely right, 1 when wrong, a straight ramp between. It’s never below the 0-1 loss, and it never changes faster than the score does, so by the **contraction lemma** the losses follow coins no better than the scores: still at most 0.067.
3. **What having only one draw of labels costs.** A confidence term, 0.012 here, for a promise that fails at most 5 times in 100.

The certificate is your training ramp risk, plus twice the first number, plus the third.

[[diagram:certificate]]

**Theorem (a certificate for short weight vectors).** Let \(\mathcal H = \{\mathbf w : \|\mathbf w\|_2 \le B\}\), with the ramp loss, and suppose \(\|\mathbf x\|_2 \le R\) with probability 1 under \(\mathcal D\). Then for every \(\delta \in (0, 1)\), with probability at least \(1 - \delta\) over \(S \sim \mathcal D^m\), every \(\mathbf w \in \mathcal H\) satisfies

::: formula
\[ \part{true}{L_{\mathcal D}(\mathbf w)} \le \part{train}{L_S(\mathbf w)} + \part{cx}{\frac{2 \part{ball}{B R}}{\sqrt m}} + \part{conf}{\sqrt{\frac{2\log(2/\delta)}{m}}} \]

```python
from math import log, sqrt

B, R = 3, 5               # weight budget, message length
m, delta = 50_000, 0.05
<<train|train = 0.02>>              # say, your training ramp risk
complexity = <<cx|2 * <<ball|B * R>> / sqrt(m)>>
confidence = <<conf|sqrt(2 * log(2 / delta) / m)>>
print(round(complexity, 4), round(confidence, 4))
print(<<true|round(train + complexity + confidence, 4)>>)
```

```text
0.1342 0.0121
0.1663
```

- train: The average ramp loss on your labels.
  Here: say 0.02.
- ball: The weight budget times the longest message length.
  Here: \(3 \cdot 5 = 15\).
- cx: The **complexity term**: twice what the class pays for following coins.
  Here: \(30/223.6 = 0.1342\).
- conf: The price of confidence.
  Here: 0.0121.
- true: The ramp risk on mail nobody has seen. It’s at least the share of messages the filter gets wrong.
  Here: at most 0.1663.
- all: **Every weight vector within the budget: true risk at most training risk, plus \(2BR/\sqrt m\), plus a confidence term. The number of features appears nowhere.**
  Here: 50,000 words, and they don’t matter.
:::

::: fold The general theorem, for any Lipschitz loss, with its proof
**Theorem (norm-bounded linear predictors).** Let \(\mathcal H = \{\mathbf w : \|\mathbf w\|_2 \le B\}\), and let the loss be \(\ell(\mathbf w, (\mathbf x, y)) = \phi(\langle\mathbf w, \mathbf x\rangle, y)\), where for every label \(y\) the function \(a \mapsto \phi(a, y)\) is \(\rho\)-Lipschitz. Suppose \(\|\mathbf x\|_2 \le R\) with probability 1 under \(\mathcal D\), and \(|\phi(a, y)| \le c\) for all \(a \in [-BR, BR]\). Then for every \(\delta \in (0, 1)\), with probability at least \(1 - \delta\) over \(S \sim \mathcal D^m\), every \(\mathbf w \in \mathcal H\) satisfies

\[ L_{\mathcal D}(\mathbf w) \le L_S(\mathbf w) + \frac{2\rho BR}{\sqrt m} + c\sqrt{\frac{2\log(2/\delta)}{m}}. \]
Tip: Except on an unlucky draw, true risk is at most training risk, plus twice the steepness of the loss times the budget times the message length over the root of \(m\), plus a confidence term sized by the largest loss. The ramp has \(\rho = c = 1\).

*Proof.* The loss vector of \(\mathbf w\) on \(S\) is its score vector with \(\phi_i(a) = \phi(a, y_i)\) applied to entry \(i\), and each \(\phi_i\) is \(\rho\)-Lipschitz, so contraction gives \(R(\mathcal F \circ S) \le \rho\, R(\mathcal H \circ S)\). The score vectors of the ball of radius \(B\) are \(B\) times those of the unit ball, so by scaling and the Euclidean-ball lemma, \(R(\mathcal H\circ S) = B\,R(\mathcal H_2 \circ S) \le BR/\sqrt m\). That holds for every \(S\) the distribution can produce, so also on average. Every score has \(|\langle\mathbf w, \mathbf x\rangle| \le BR\) by Cauchy–Schwarz, so every loss is at most \(c\) in absolute value, and part 1 of the Rademacher theorem applies. \(\blacksquare\)

The contraction lemma and its proof are in “Still not tired?”, with the other three rules for computing \(R\).
:::

Operations will sign if the certified error is at most 0.15, 15 messages in 100. The team offers a menu of eight classes: four Euclidean budgets and four of a second kind, the **\(\ell_1\) budget**, which caps \(\|\mathbf w\|_1 = \sum_j |w_j|\), the sum of the sizes of the weights, each with \(B\) equal to 1, 2, 4 or 8. For yes/no words the second kind has the same certificate with a different complexity term: \(2B\sqrt{2\log(2 \cdot 50{,}000)}/\sqrt m\), which is \(2B \cdot 4.8/\sqrt m\).

A bigger budget fits the training mail better and follows coins better too. And there’s one catch. You’ll choose **after** looking at the eight training risks, so all eight certificates have to hold at once: each gets \(\delta/8\), by the union bound, and the confidence term grows from 0.012 to 0.0152.

[[lab-act2]]

## What you’ve got

::: recap
- To find out how easily a class fools itself on your mail, give it coin flips for labels and see how well its best member matches them: that average is the Rademacher complexity.
- Self-flattery is, on average, at most twice that number’s average over the mail that could have arrived, because a second pile of mail is indistinguishable from yours, so a coin may decide which message goes where.
- With high probability, every hypothesis: true risk ≤ training risk + 2 × complexity + a confidence term, and the complexity may be measured on your own mail.
- For short weight vectors the complexity is at most \(BR/\sqrt m\), whatever the number of words.
:::

Operations has its written promise, and it holds for whatever weight vector the team ships from the class you certified.

## The next bug

The review board liked your certificate so much that it now wants one on every filter that ships. This week’s filter gives each message a score built from just two real features, \(\psi_1\) and \(\psi_2\): the score is \(w_1\psi_1(x) + w_2\psi_2(x)\), for any weights that keep it between \(-1\) and \(1\). Two features, and **infinitely many settings**.

Nobody hands you the best setting for each flip in one line this time, and the one tool that doesn’t care about a set’s shape, Massart’s lemma from the rules below (\(N\) lists follow coins like \(\sqrt{\log N}\)), wants the set to be finite. But surely most of those settings say nearly the same thing about your messages. **Can a handful of them stand in for all the rest?** And how big a handful?

## Still not tired?

Everything below is for a second sitting: the budget with the other norm, the four rules for computing \(R\), an old promise kept, the code, and some questions to try.

### The other budget: weights that add up to little

[[diagram:balls]]

Call the signed sum \(\mathbf u\). Over the disc of short weight vectors the best one points along \(\mathbf u\). Over the diamond \(\|\mathbf w\|_1 \le 1\), it sits at a corner: all the weight on one word.

::: fold The ℓ1 lemma, its proof and the certificate
**Lemma (\(\ell_1\) ball).** Let \(\mathcal H_1 = \{ \mathbf x \mapsto \langle \mathbf w, \mathbf x\rangle : \|\mathbf w\|_1 \le 1 \}\). For any \(\mathbf x_1, \dots, \mathbf x_m \in \mathbb R^d\),

\[ R(\mathcal H_1 \circ S) \le \max_i\|\mathbf x_i\|_\infty\sqrt{\frac{2\log(2d)}{m}}. \]
Tip: Weights whose sizes add to at most 1 follow coins no better than the largest feature value times the square root of 2 log(2d) over m.

*Proof.* Three steps: Hölder, a finite set, Massart.

::: steps
**The best weight vector is a corner.** \(\langle\mathbf w, \mathbf v\rangle = \sum_j w_jv_j \le \sum_j|w_j||v_j| \le \|\mathbf w\|_1\|\mathbf v\|_\infty\), and weight \(\pm 1\) on the largest entry reaches it. So \(m R(\mathcal H_1 \circ S) = \mathbb E_\sigma\|\sum_i\sigma_i\mathbf x_i\|_\infty\).

Why: this is Hölder’s inequality, for \(\mathbf v = \sum_i \sigma_i \mathbf x_i\).

**Rewrite as a finite set.** Let \(\mathbf v_j = (x_{1,j}, \dots, x_{m,j})\) be word \(j\)’s column across the messages. Entry \(j\) of \(\sum_i\sigma_i\mathbf x_i\) is \(\langle\sigma, \mathbf v_j\rangle\), so \(\|\sum_i\sigma_i\mathbf x_i\|_\infty = \max_{\mathbf v \in V}\langle\sigma, \mathbf v\rangle\) with \(V = \{\mathbf v_1, \dots, \mathbf v_d, -\mathbf v_1, \dots, -\mathbf v_d\}\).

Why: the largest absolute value is the largest of the numbers and their negatives. So \(m R(\mathcal H_1 \circ S) = m R(V)\).

**Apply Massart’s lemma (below) to \(2d\) vectors.** The mean of \(V\) is \(\mathbf 0\), and each column has \(\|\mathbf v_j\|_2 \le \sqrt m\max_i\|\mathbf x_i\|_\infty\). So \(R(V) \le \sqrt m\max_i\|\mathbf x_i\|_\infty\sqrt{2\log(2d)}/m\).

Why: every vector comes with its negative, and each column has \(m\) entries no larger than the largest feature value.
:::

\(\blacksquare\)

**Theorem (\(\ell_1\)-bounded linear predictors).** Let \(\mathcal H = \{\mathbf w \in \mathbb R^d : \|\mathbf w\|_1 \le B\}\), with the loss as before. Suppose \(\|\mathbf x\|_\infty \le R\) with probability 1 and \(|\phi(a, y)| \le c\) for \(a \in [-BR, BR]\). Then for every \(\delta \in (0, 1)\), with probability at least \(1 - \delta\), every \(\mathbf w \in \mathcal H\) satisfies

::: formula
\[ L_{\mathcal D}(\mathbf w) \le L_S(\mathbf w) + \part{cx}{2\rho BR\sqrt{\frac{\part{log}{2\log(2d)}}{m}}} + \part{conf}{c\sqrt{\frac{2\log(2/\delta)}{m}}} \]

```python
from math import log, sqrt

rho, c, B, R = 1, 1, 1, 1
d, m, delta = 50_000, 50_000, 0.05
complexity = <<cx|2 * rho * B * R * sqrt(<<log|2 * log(2 * d)>> / m)>>
confidence = <<conf|c * sqrt(2 * log(2 / delta) / m)>>
print(round(complexity, 4), round(confidence, 4))
```

```text
0.0429 0.0121
```

- log: The dimension, inside a logarithm.
  Here: \(2 \log 100{,}000 = 23.03\).
- cx: The complexity term for this budget.
  Here: 0.0429 for \(B = 1\).
- conf: The same confidence term as before.
  Here: 0.0121.
- all: **The same certificate with the \(\ell_1\) budget, the largest feature value, and a \(\sqrt{2\log(2d)}\).**
  Here: 50,000 words cost a factor of 4.8.
:::

*Proof.* The previous proof word for word, with the \(\ell_1\) lemma instead of the Euclidean one, and Hölder’s inequality \(|\langle\mathbf w, \mathbf x\rangle| \le \|\mathbf w\|_1\|\mathbf x\|_\infty \le BR\) for the bound on the loss. \(\blacksquare\)
:::

Which budget wins depends on your mail. An \(\ell_1\) budget asks more of the weights and less of the messages. Take a predictor with weight 0.5 on each of \(k\) key words, so \(\|\mathbf w\|_2 = 0.5\sqrt k\) and \(\|\mathbf w\|_1 = 0.5k\), and compare the two complexity terms at \(d = m = 50{,}000\):

```python
import math

d, m = 50_000, 50_000
for words, k in ((25, 1), (25, 10), (400, 10), (400, 40)):
    w2, w1 = 0.5 * math.sqrt(k), 0.5 * k
    l2 = 2 * w2 * math.sqrt(words) / math.sqrt(m)
    l1 = 2 * w1 * 1 * math.sqrt(2 * math.log(2 * d) / m)
    print(words, k, round(l2, 4), round(l1, 4))
```

It prints `25 1 0.0224 0.0215`, `25 10 0.0707 0.2146`, `400 10 0.2828 0.2146` and `400 40 0.5657 0.8584`. Short messages and ten key words: the Euclidean budget wins by a factor of three. Messages of 400 words and ten key words: \(\ell_1\) wins. Forty key words: Euclidean again.

That touches [lesson 25](../../25-feature-selection/3-page/3-page.html)’s \(\ell_1\) price, minimizing \(L_S(\mathbf w) + \lambda\|\mathbf w\|_1\). Careful with the budget. The length you read off the trained vector, \(\|\mathbf w_\lambda\|_1\), was chosen after looking at the labels, so the theorem doesn’t cover it as a budget. But there’s one you know before any label arrives. The minimizer does no worse than \(\mathbf w = 0\), and for a loss that’s never negative and costs at most 1 at score 0 (the ramp and the hinge do), that gives \(\lambda\|\mathbf w_\lambda\|_1 \le L_S(\mathbf 0) \le 1\). So \(\|\mathbf w_\lambda\|_1 \le 1/\lambda\), always, and the theorem applies with \(B = 1/\lambda\), for a loss meeting its conditions. For a certificate with the smaller number you’d have to pay for choosing it afterwards, the way the learned length is paid for further down.

Measuring instead of bounding holds one more surprise. With the program below, the \(\ell_1\) class follows coins *less* with 50,000 words than with 50: each word turns up in so few messages that no single column can line up with the noise.

::: fold The ℓ1 complexity, measured
```python
import math
import random

rng, m, draws = random.Random(5), 400, 300
for d in (50, 50_000):
    S = [rng.sample(range(d), rng.randint(5, 25))
         for _ in range(m)]
    total = 0.0
    for _ in range(draws):
        v = {}
        for x in S:
            s = rng.choice((-1, 1))
            for j in x:
                v[j] = v.get(j, 0) + s
        total += max(abs(c) for c in v.values()) / m
    bound = math.sqrt(2 * math.log(2 * d) / m)
    print(d, round(total / draws, 4), round(bound, 4))
```

It prints `50 0.0638 0.1517` and `50000 0.0075 0.2399`: the bound grows a little with the vocabulary, the measured value drops.
:::

### Four rules for computing R

Averaging a supremum over an infinite class sounds hopeless. You rarely do it from scratch.

[[diagram:calculus]]

::: fold Rule 1: moving adds nothing, stretching multiplies
**Lemma (shift and scale).** For every \(A \subset \mathbb R^m\), number \(c \in \mathbb R\) and vector \(\mathbf a_0 \in \mathbb R^m\),

\[ R(\{ c\,\mathbf a + \mathbf a_0 : \mathbf a \in A \}) = |c|\, R(A). \]
Tip: Stretching every list by c multiplies the complexity by the size of c, and shifting them all changes nothing.

*Proof.* For each \(\sigma\), \(\sum_i \sigma_i (c a_i + a_{0,i}) = c\sum_i \sigma_i a_i + \sum_i \sigma_i a_{0,i}\). The second sum doesn’t depend on \(\mathbf a\), so it leaves the supremum, and it averages to 0. If \(c \ge 0\), \(\sup_{\mathbf a} c\sum_i\sigma_i a_i = c\sup_{\mathbf a}\sum_i\sigma_i a_i\). If \(c < 0\), it’s \(|c|\sup_{\mathbf a}\sum_i(-\sigma_i)a_i\), and \(-\sigma\) has the same distribution as \(\sigma\), so it averages to \(|c|\,mR(A)\) again. \(\blacksquare\)

```python
from itertools import product

def rademacher(A, m):
    signs = list(product((-1, 1), repeat=m))
    best = [max(sum(s * a for s, a in zip(sig, v)) for v in A)
            for sig in signs]
    return sum(best) / (len(signs) * m)

A = [(0, 0, 1, 0, 0, 0), (0, 1, 1, 0, 1, 0), (1, 0, 0, 1, 0, 0)]
c, a0 = -3, (1, 2, 3, 4, 5, 6)
moved = [tuple(c * ai + bi for ai, bi in zip(a, a0)) for a in A]
print(round(rademacher(A, 6), 4), round(rademacher(moved, 6), 4))
```

It prints `0.1823 0.5469`: multiplying by \(-3\) and shifting multiplies the complexity by exactly 3.
:::

::: fold Rule 2: mixing adds nothing
A **convex combination** of \(\mathbf a^{(1)}, \dots, \mathbf a^{(N)}\) is \(\sum_j \alpha_j \mathbf a^{(j)}\) with weights \(\alpha_j \ge 0\) adding to 1. The **convex hull** of \(A\) is the set of all convex combinations of finitely many of its vectors. Averaging hypotheses, as boosting did in [lesson 10a](../../10a-adaboost/3-page/3-page.html), lands there.

**Lemma (convex hull).** Let \(A'\) be the convex hull of \(A\). Then \(R(A') = R(A)\).

*Proof.* For a fixed \(\sigma\), a mix scores \(\langle \sigma, \sum_j \alpha_j \mathbf a^{(j)} \rangle = \sum_j \alpha_j \langle \sigma, \mathbf a^{(j)} \rangle\), a weighted average of the members’ scores. A weighted average is never more than its largest entry, and all the weight on the best member reaches it. So \(\sup_{\mathbf a' \in A'} \langle \sigma, \mathbf a' \rangle = \sup_{\mathbf a \in A}\langle \sigma, \mathbf a \rangle\) for every \(\sigma\), and the averages are equal. \(\blacksquare\)

```python
import random
from itertools import product

def rademacher(A, m):
    signs = list(product((-1, 1), repeat=m))
    best = [max(sum(s * a for s, a in zip(sig, v)) for v in A)
            for sig in signs]
    return sum(best) / (len(signs) * m)

A = [(0, 0, 1, 0, 0, 0), (0, 1, 1, 0, 1, 0), (1, 0, 0, 1, 0, 0)]
rng, hull = random.Random(2), list(A)
for _ in range(200):
    w = [rng.random() for _ in A]
    alpha = [wi / sum(w) for wi in w]
    hull.append(tuple(sum(al * a[i] for al, a in zip(alpha, A))
                      for i in range(6)))
print(round(rademacher(A, 6), 4), round(rademacher(hull, 6), 4))
```

It prints `0.1823 0.1823`: 200 random mixes change nothing.
:::

::: fold Rule 3: Massart’s lemma, finite sets grow only logarithmically
Lesson 4 charged \(\log N\) for \(N\) hypotheses. Two small facts make that precise here.

First, for every real \(a\),

\[ \frac{e^{a} + e^{-a}}{2} \le e^{a^2/2}. \]
Tip: The average of the exponential over a fair sign is at most the exponential of half the square.

The left side is the average of \(e^{\sigma a}\) over a fair sign. At \(a = 1\): \(1.543 \le 1.649\). *Proof.* Expand both sides as power series. The odd powers cancel on the left, leaving \(\sum_{n \ge 0} a^{2n}/(2n)!\), and the right side is \(\sum_{n \ge 0} a^{2n}/(2^n n!)\). Term by term the left is smaller, since \((2n)! \ge 2^n n!\): dropping the odd factors of \((2n)!\), each at least 1, leaves the even factors, which multiply to \(2^n n!\). \(\blacksquare\)

Second, **Jensen’s inequality** for the logarithm. The logarithm is **concave**: its graph bends down, the mirror image of lesson 12a’s convex functions. So \(\mathbb E[\log Y] \le \log \mathbb E[Y]\) for a positive random \(Y\). If \(Y\) is 1 or 100 with equal chance, the average of the logs is 2.303 and the log of the average is 3.922.

```python
from math import exp, log

for a in (0.5, 1, 2, 4):
    left = (exp(a) + exp(-a)) / 2
    print(a, round(left, 3), round(exp(a * a / 2), 3))
Y = (1, 100)
avg_log = sum(log(y) for y in Y) / len(Y)
print(round(avg_log, 3), round(log(sum(Y) / len(Y)), 3))
```

It prints `0.5 1.128 1.133`, `1 1.543 1.649`, `2 3.762 7.389`, `4 27.308 2980.958` and then `2.303 3.922`.

**Lemma (Massart).** Let \(A = \{\mathbf a_1, \dots, \mathbf a_N\}\) be \(N \ge 2\) vectors in \(\mathbb R^m\), with mean \(\bar{\mathbf a} = \frac1N \sum_j \mathbf a_j\). Then

::: formula
\[ R(A) \le \part{spread}{\max_{\mathbf a \in A} \|\mathbf a - \bar{\mathbf a}\|} \, \frac{\part{log}{\sqrt{2\log N}}}{\part{m}{m}} \]

```python
from math import dist, log, sqrt

A = [(0, 0, 1, 0, 0, 0), (0, 1, 1, 0, 1, 0), (1, 0, 0, 1, 0, 0)]
N, m = len(A), 6
mean = [sum(a[i] for a in A) / N for i in range(m)]
spread = <<spread|max(dist(a, mean) for a in A)>>
bound = spread * <<log|sqrt(2 * log(N))>> / <<m|m>>
print(round(bound, 4))
```

```text
0.3081
```

- spread: How far the farthest vector sits from the middle of the set.
  Here: our three loss vectors around their mean.
- log: The price of having \(N\) of them.
  Here: \(\sqrt{2 \log 3} \approx 1.48\).
- m: Per message.
  Here: 6.
- all: **A finite set follows coins no better than its spread times \(\sqrt{2\log N}\), over \(m\).**
  Here: at most 0.3081, and the truth is 0.1823.
:::

For 0/1 loss vectors the spread is at most \(\sqrt m\), so \(R \le \sqrt{2\log N/m}\): a thousand hypotheses on 50,000 messages have at most about 0.017.

*Proof.* By the shift rule move the set by \(-\bar{\mathbf a}\), so assume \(\bar{\mathbf a} = \mathbf 0\), and write \(M = \max_{\mathbf a}\|\mathbf a\|\) (if \(M = 0\), the set is \(\{\mathbf 0\}\) and \(R = 0\)). Fix \(\lambda > 0\) and let \(A' = \lambda A\).

::: steps
**From a max to a sum of exponentials.** For each \(\sigma\), \(\max_{\mathbf a \in A'} \langle \sigma, \mathbf a\rangle \le \log \sum_{\mathbf a \in A'} e^{\langle \sigma, \mathbf a\rangle}\).

Why: the left side is \(\log \max e^{\langle \sigma, \mathbf a\rangle}\), the largest of positive numbers is at most their sum, and \(\log\) increases.

**Average over the signs.**
\[ m R(A') \le \log \sum_{\mathbf a \in A'} \mathbb E_\sigma\left[ e^{\sum_i \sigma_i a_i} \right] = \log \sum_{\mathbf a \in A'} \prod_{i=1}^m \mathbb E_{\sigma_i}\left[ e^{\sigma_i a_i} \right]. \]
Tip: The average of a log is at most the log of the average, and independent signs turn that average into a product.

Why: Jensen, and the expectation of a product of independent variables is the product of the expectations.

**Use the exponential inequality.** Each factor is at most \(e^{a_i^2/2}\), so
\[ m R(A') \le \log \sum_{\mathbf a \in A'} e^{\|\mathbf a\|^2/2} \le \log\left( N e^{\lambda^2 M^2/2} \right) = \log N + \frac{\lambda^2 M^2}{2}. \]
Tip: Each factor becomes an exponential of half a square, and there are N terms, none larger than the longest vector allows.

Why: the \(N\) vectors of \(A'\) have length at most \(\lambda M\).

**Undo the scaling and choose \(\lambda\).** By the scale rule \(R(A') = \lambda R(A)\), so \(R(A) \le (\log N + \lambda^2 M^2/2)/(\lambda m)\). Take \(\lambda = \sqrt{2\log N}/M\): the bound becomes \(M\sqrt{2\log N}/m\).

Why: that choice makes the two terms on top equal, each \(\log N\).
:::

\(\blacksquare\)

```python
import math
import random
from itertools import product

rng, m, N = random.Random(3), 10, 20
A = [tuple(rng.randint(0, 1) for _ in range(m)) for _ in range(N)]
signs = list(product((-1, 1), repeat=m))
exact = sum(max(sum(s * a for s, a in zip(sig, v)) for v in A)
            for sig in signs) / (len(signs) * m)
mean = [sum(v[i] for v in A) / N for i in range(m)]
spread = max(math.dist(v, mean) for v in A)
bound = spread * math.sqrt(2 * math.log(N)) / m
print(round(exact, 4), round(bound, 4))
```

It prints `0.2852 0.4229`: twenty random 0/1 vectors of length 10, under the bound.
:::

::: fold Rule 4: the contraction lemma, with its proof
A function \(\phi: \mathbb R \to \mathbb R\) is **\(\rho\)-Lipschitz** if \(|\phi(\alpha) - \phi(\beta)| \le \rho|\alpha - \beta|\) for all \(\alpha, \beta\) ([lesson 12a](../../12a-convexity/3-page/3-page.html)). The ramp has slope 0 or \(\pm 1\), so it’s 1-Lipschitz, and so is the hinge \(\max\{0, 1 - ya\}\) for \(y = \pm 1\).

**Lemma (contraction).** For each \(i \in [m]\) let \(\phi_i: \mathbb R \to \mathbb R\) be \(\rho\)-Lipschitz, and for \(\mathbf a \in \mathbb R^m\) write \(\phi(\mathbf a) = (\phi_1(a_1), \dots, \phi_m(a_m))\). Then

\[ R(\{\phi(\mathbf a) : \mathbf a \in A\}) \le \rho\, R(A). \]
Tip: Passing every entry through a function that stretches by at most ρ multiplies the complexity by at most ρ.

*Proof.* Take \(\rho = 1\) (for general \(\rho\), apply the result to \(\phi_i/\rho\), then the scale rule), and assume \(A\) is bounded, so every supremum is finite. Change one coordinate at a time: let \(A_1 = \{(\phi_1(a_1), a_2, \dots, a_m) : \mathbf a \in A\}\). If \(R(A_1) \le R(A)\), the same argument then does coordinate 2 of \(A_1\), and so on, and \(R\) never goes up. The trick is to average out one coin and pair up the two cases.

::: steps
**Average out the first sign.** Write \(G(\mathbf a) = \sum_{i=2}^m \sigma_i a_i\). Then
\[ m R(A_1) = \frac12\, \mathbb E_{\sigma_2, \dots, \sigma_m}\left[ \sup_{\mathbf a \in A}\big(\phi_1(a_1) + G(\mathbf a)\big) + \sup_{\mathbf a' \in A}\big(-\phi_1(a'_1) + G(\mathbf a')\big) \right]. \]
Tip: The first coin averaged by hand: one supremum for heads and one for tails.

Why: \(\sigma_1\) is \(+1\) or \(-1\), each with probability \(1/2\).

**Two suprema become one supremum over pairs.**
\[ \sup_{\mathbf a, \mathbf a' \in A}\big(\phi_1(a_1) - \phi_1(a'_1) + G(\mathbf a) + G(\mathbf a')\big). \]
Tip: Two independent choices are one choice of a pair.

Why: the two choices are independent of each other.

**Lipschitz.** The expression is at most \(|a_1 - a'_1| + G(\mathbf a) + G(\mathbf a')\).

Why: \(\phi_1(a_1) - \phi_1(a'_1) \le |a_1 - a'_1|\).

**Drop the absolute value.** The supremum over pairs is the same with \(a_1 - a'_1\) in place of \(|a_1 - a'_1|\).

Why: swapping \(\mathbf a\) and \(\mathbf a'\) leaves \(G(\mathbf a) + G(\mathbf a')\) alone. So each pair’s value with the absolute value is reached without it, at the pair or at the swapped pair, and without it is never larger.

**Run the first two steps backwards.** The supremum over pairs is \(\sup_{\mathbf a}(a_1 + G(\mathbf a)) + \sup_{\mathbf a'}(-a'_1 + G(\mathbf a'))\), and half its average is \(m R(A)\). So \(m R(A_1) \le m R(A)\).

Why: this is the first step, read for \(A\) instead of \(A_1\).
:::

\(\blacksquare\)

The program passes 30 random score vectors through the ramp with random labels, \(\phi_i(a) = \mathrm{ramp}(y_i a)\).

```python
import random
from itertools import product

rng, m = random.Random(4), 10
y = [rng.choice((-1, 1)) for _ in range(m)]
A = [tuple(rng.uniform(-2, 2) for _ in range(m))
     for _ in range(30)]
ramp = lambda s: min(1.0, max(0.0, 1.0 - s))
phiA = [tuple(ramp(yi * ai) for yi, ai in zip(y, a)) for a in A]

def rademacher(A):
    signs = list(product((-1, 1), repeat=m))
    return sum(max(sum(s * a for s, a in zip(sig, v)) for v in A)
               for sig in signs) / (len(signs) * m)

print(round(rademacher(phiA), 4), round(rademacher(A), 4))
```

It prints `0.2802 0.727`: the ramp losses follow coins less than half as well as the raw scores.
:::

### A promise from lesson 15a, kept

[Lesson 15a](../../15a-hard-svm/3-page/3-page.html) claimed that hard-SVM needs a number of labels that grows with the radius over the margin, squared, and not with the dimension. It didn’t prove it. You can now. (Its letter for the radius was \(\rho\). Here \(\rho\) is the Lipschitz constant, so the radius is \(R\), as in lesson 9a.)

::: fold Hard-SVM, proved
**Theorem (hard-SVM).** Suppose some \(\mathbf w^\star\) has \(y\langle\mathbf w^\star, \mathbf x\rangle \ge 1\) with probability 1 under \(\mathcal D\), and \(\|\mathbf x\| \le R\) with probability 1. Let \(\mathbf w_S\) be the homogeneous hard-SVM solution, the shortest \(\mathbf w\) with \(y_i\langle\mathbf w, \mathbf x_i\rangle \ge 1\) for every \(i\). Then with probability at least \(1 - \delta\),

::: formula
\[ \part{err}{\mathbb P\left[ y \ne \mathrm{sign}(\langle\mathbf w_S, \mathbf x\rangle) \right]} \le \part{cx}{\frac{2R\|\mathbf w^\star\|}{\sqrt m}} + \part{conf}{\sqrt{\frac{2\log(2/\delta)}{m}}} \]

```python
from math import log, sqrt

R_times_norm, m, delta = 10, 10_000, 0.05
complexity = <<cx|2 * R_times_norm / sqrt(m)>>
confidence = <<conf|sqrt(2 * log(2 / delta) / m)>>
print(<<err|round(complexity + confidence, 4)>>)
```

```text
0.2272
```

- err: The chance that hard-SVM mislabels a fresh message.
  Here: what we’re bounding.
- cx: Twice the radius times the length of the separator, over \(\sqrt m\).
  Here: \(20/100 = 0.2\).
- conf: The price of confidence.
  Here: 0.027.
- all: **Hard-SVM’s true risk is at most the complexity term plus a confidence term.**
  Here: at most 0.2272 with 10,000 labels.
:::

*Proof.* Use the ramp loss: 1-Lipschitz, values in \([0, 1]\) so \(c = 1\), and at least the 0-1 loss, so the 0-1 true risk is at most \(L_{\mathcal D}^{\text{ramp}}(\mathbf w_S)\). Take \(B = \|\mathbf w^\star\|\). With probability 1 every training example has \(y_i\langle\mathbf w^\star, \mathbf x_i\rangle \ge 1\), so \(\mathbf w^\star\) is feasible and the shortest feasible vector has \(\|\mathbf w_S\| \le B\): it’s in the class. Its signed score is at least 1 on every training example, so \(L_S^{\text{ramp}}(\mathbf w_S) = 0\). The norm-bounded theorem holds for every \(\mathbf w\) in the class at once, so for \(\mathbf w_S\) too. \(\blacksquare\)

If the mail is separable with margin \(\gamma\) by a unit vector \(\mathbf u\), then \(\mathbf w^\star = \mathbf u/\gamma\) has length \(1/\gamma\), and the first term is \(\sqrt{4(R/\gamma)^2/m}\): lesson 15a’s statement exactly.

```python
import math

def hard_svm_bound(R_times_norm, m, delta):
    complexity = 2 * R_times_norm / math.sqrt(m)
    confidence = math.sqrt(2 * math.log(2 / delta) / m)
    return complexity + confidence

for m in (1_000, 10_000, 100_000):
    print(m, round(hard_svm_bound(10, m, 0.05), 4))
```

It prints `1000 0.7183`, `10000 0.2272` and `100000 0.0718`, the very numbers lesson 15a quoted for a ratio of 10.
:::

::: fold The same bound with the length you actually got
The length of \(\mathbf w^\star\) is unknown. You can use the length of the vector you learned instead, by spending confidence across budgets, the trick of [lesson 7a](../../07a-nonuniform-learnability/3-page/3-page.html).

**Theorem (a bound from the learned norm).** Under the same assumptions, with probability at least \(1 - \delta\), if \(\|\mathbf w_S\| \ge 2\),

::: formula
\[ \mathbb P\left[ y \ne \mathrm{sign}(\langle\mathbf w_S, \mathbf x\rangle) \right] \le \part{cx}{\frac{4R\|\mathbf w_S\|}{\sqrt m}} + \part{conf}{2\sqrt{\frac{\part{level}{\log\left(4\log_2\|\mathbf w_S\|/\delta\right)}}{m}}} \]

```python
from math import log, log2, sqrt

R, w_norm, m, delta = 5, 2, 50_000, 0.05
complexity = <<cx|4 * R * w_norm / sqrt(m)>>
level = <<level|log(4 * log2(w_norm) / delta)>>
confidence = <<conf|2 * sqrt(level / m)>>
print(round(complexity + confidence, 4))
```

```text
0.1976
```

- cx: Twice the old complexity term: the price of not knowing the budget in advance.
  Here: \(40/223.6 = 0.179\).
- level: \(\log_2\) is the base-2 logarithm, so it counts doublings from 1 to the learned length.
  Here: \(\log 80 \approx 4.38\).
- conf: The confidence term, growing only like the log of the log of the length.
  Here: 0.019.
- all: **You pay twice the complexity for choosing the budget after looking.**
  Here: 0.1976 for a learned length of 2.
:::

*Proof.* For each integer \(i \ge 1\) let \(B_i = 2^i\), \(\mathcal H_i = \{\mathbf w : \|\mathbf w\| \le B_i\}\) and \(\delta_i = \delta/(2i^2)\). The norm-bounded theorem (ramp, \(c = \rho = 1\)) gives, for each \(i\), with probability at least \(1 - \delta_i\), \(L_{\mathcal D}(\mathbf w) \le L_S(\mathbf w) + 2B_iR/\sqrt m + \sqrt{2\log(2/\delta_i)/m}\) for every \(\mathbf w \in \mathcal H_i\). Since \(\sum_{i \ge 1} 1/i^2 = \pi^2/6\), the failure chances add to \(\delta\pi^2/12 < \delta\), and the union bound makes all hold at once. Given \(\|\mathbf w\| \ge 2\), take \(i = \lceil\log_2\|\mathbf w\|\rceil\) (\(\lceil\cdot\rceil\) rounds up). Then \(\mathbf w \in \mathcal H_i\), \(B_i < 2\|\mathbf w\|\), and \(i < \log_2\|\mathbf w\| + 1 \le 2\log_2\|\mathbf w\|\), so \(2/\delta_i = (2i)^2/\delta \le (4\log_2\|\mathbf w\|)^2/\delta\). Then \(2\log(2/\delta_i) \le 4\log(4\log_2\|\mathbf w\|) + 2\log(1/\delta) \le 4\log(4\log_2\|\mathbf w\|/\delta)\), and its root over \(m\) is the second term. Apply this to \(\mathbf w_S\), whose ramp training risk is 0. \(\blacksquare\)

```python
import math

def norm_bound(R, w_norm, m, delta):
    complexity = 4 * R * w_norm / math.sqrt(m)
    level = math.log(4 * math.log2(w_norm) / delta)
    return complexity + 2 * math.sqrt(level / m)

for w_norm in (2, 4, 8):
    print(w_norm, round(norm_bound(5, w_norm, 50_000, 0.05), 4))
```

It prints `2 0.1976`, `4 0.3779` and `8 0.7365`: a short separator gets a useful promise, a long one doesn’t.
:::

Notice that none of these bounds mentions the dimension of \(\mathbf w\). That’s why [lesson 16](../../16-kernel-methods/3-page/3-page.html) could run SVM with a billion coordinates, or infinitely many (a Hilbert space), and still expect it to generalize.

### Measuring R in code

For 50,000 messages nobody enumerates \(2^{50{,}000}\) flips, but averages are what random sampling is good at: draw \(T\) sign vectors, find the best fit for each, average.

::: fold Pseudocode, cost, how many draws, and a build-it challenge
```
EstimateRademacher(S, best_fit, T):
  total ← 0
  for t = 1..T:
    draw σ_1, ..., σ_m independent fair signs
    total ← total + best_fit(S, σ)
  return total / (T · m)

best_fit for a finite set A:  max over a in A of Σ_i σ_i a_i
best_fit for the l2 ball of radius B:  B · ‖Σ_i σ_i x_i‖_2
best_fit for the l1 ball of radius B:  B · ‖Σ_i σ_i x_i‖_∞
```

**Cost.** For a finite set of \(N\) vectors of length \(m\), each draw costs \(O(Nm)\), so \(O(TNm)\) time and \(O(m)\) extra space. For the two balls over sparse messages of at most \(s\) words, building \(\sum_i\sigma_i\mathbf x_i\) in a hash map costs \(O(ms)\) per draw, so \(O(Tms)\) time and \(O(\min(d, ms))\) space, whatever the vocabulary. Exact enumeration costs \(O(2^m Nm)\), fine for \(m = 10\) and hopeless beyond about 25.

**How many draws?** Each draw’s \(\frac1m\mathrm{best\_fit}\) lies in an interval of known length (for the \(\ell_2\) ball, \([0, BR]\)), and the draws are independent, so Hoeffding’s inequality says how large \(T\) must be for a given accuracy, and that error has to be added. A measured complexity goes into part 2 of the general bound (the one with \(3c\)), not into the \(BR/\sqrt m\) formula, and the estimate’s own chance of being off comes out of \(\delta\) too. With contraction you never need the loss class itself: estimate the linear class and multiply by \(\rho\).

```python
import random

A = [(0, 0, 1, 0, 0, 0), (0, 1, 1, 0, 1, 0), (1, 0, 0, 1, 0, 0)]
S = [[0, 1, 2], [1, 3], [2, 4, 5, 6], [0, 6], [7]]

def rademacher_exact(A): ...
def rademacher_mc(A, T, rng): ...
def l2_ball_mc(S, B, T, rng): ...
def massart_bound(A): ...
def certificate(ramp, B, R, m, delta): ...

if __name__ == "__main__":
    assert abs(rademacher_exact(A) - 0.1823) < 1e-4
    est = rademacher_mc(A, 20_000, random.Random(0))
    assert abs(est - 0.1823) < 0.01
    assert rademacher_exact(A) <= massart_bound(A)
    r = l2_ball_mc(S, 2.0, 20_000, random.Random(1))
    assert r <= 2.0 * 2.0 / len(S) ** 0.5
    c = certificate(0.035, 2, 5, 50_000, 0.05 / 8)
    assert abs(c - 0.1396) < 1e-4
```

1. Implement the five functions. `A` is a list of equal-length tuples; `S` is a list of messages, each the list of word indices present; `certificate` returns training ramp risk plus \(2BR/\sqrt m\) plus \(\sqrt{2\log(2/\delta)/m}\).
2. Reproduce 0.1823 for the three loss vectors, and check the random estimate against it for \(T = 100, 1{,}000, 10{,}000\).
3. Reproduce the Euclidean-ball experiment: 400 messages of 5 to 25 words, vocabularies of 50 and 50,000.
4. Use Hoeffding’s inequality to choose \(T\) so that the estimate of \(R(\mathcal H_2\circ S)\) is within 0.005 of the truth with probability 0.99, when \(B = 1\) and \(R = 5\).
:::

::: fold Answer to question 4
Each draw lies in \([0, 5]\). Hoeffding asks for \(T \ge (b-a)^2\log(2/\delta)/(2\varepsilon^2) = 25 \log 200/(2 \cdot 0.005^2)\), so \(T = 2{,}649{,}159\) draws will do. It’s a very cautious number: the draws of a long random walk bunch together far more than their range suggests.
:::

### What people get wrong

::: questions
**Is the Rademacher complexity a property of the class?** Of the class *on a training sequence*, and of what its lists are. Read as yes/no verdicts, halfspaces over 50,000 words can follow any coins at all on the lesson’s 400 short messages. Cap the length of \(\mathbf w\) and look at its scores, and they follow the coins only weakly.

**Then how can a class that follows every coin get a useful promise?** The promise isn’t about the bare verdicts. It covers only weight vectors no longer than \(B\), and it charges each one its ramp loss. A short vector can get the signs of 400 coin labels right only with scores close to 0, and the ramp charges almost a full mistake for those. To follow them with scores of 1 it would need a length of about 6 (if the messages shared no words). The certificate still covers the verdicts of every \(\mathbf w\) within the budget, since ramp risk is never below 0-1 risk. It just gives a weak promise to the ones that are right by a hair.

**Doesn’t a small training risk make a good certificate?** The certificate is a sum. In the menu of eight, \(B = 4\) with the Euclidean budget has a training ramp risk of just 0.008, but its complexity term is 0.179 and its certificate 0.2021.

**Can I choose the class after looking and keep the whole \(\delta\)?** The theorem holds for one class fixed in advance. Choosing among eight needs all eight bounds at once, hence \(\delta/8\).

**Is the \(\ell_1\) ball always right for sparse predictors?** Its term trades \(\|\mathbf x\|_2\) for \(\|\mathbf x\|_\infty\sqrt{2\log(2d)}\). On short messages the Euclidean budget can win even for a fairly sparse predictor.
:::

::: fold The eight certificates of the main filter, in code (gives away the lab)
```python
import math

m, delta, d, R2, Rinf = 50_000, 0.05, 50_000, 5, 1
menu = {("l2", 1): 0.25, ("l2", 2): 0.035, ("l2", 4): 0.008,
        ("l2", 8): 0.004, ("l1", 1): 0.40, ("l1", 2): 0.12,
        ("l1", 4): 0.03, ("l1", 8): 0.01}
conf = math.sqrt(2 * math.log(2 * len(menu) / delta) / m)
for (norm, B), ramp in menu.items():
    if norm == "l2":
        cx = 2 * B * R2 / math.sqrt(m)
    else:
        cx = 2 * B * Rinf * math.sqrt(2 * math.log(2 * d) / m)
    print(norm, B, round(ramp + cx + conf, 4))
```

It prints `l2 1 0.3099`, `l2 2 0.1396`, `l2 4 0.2021`, `l2 8 0.377`, `l1 1 0.4581`, `l1 2 0.221`, `l1 4 0.2169` and `l1 8 0.3685`.
:::

### Concept check

Write your answers down, with your reasoning, before opening them.

1. Two extreme classes on \(m\) distinct messages with the 0-1 loss. (a) One single hypothesis: what is \(R(\ell\circ\mathcal H\circ S)\), and what does part 1 of the general bound give? Compare it with Hoeffding’s inequality for one hypothesis from lesson 4. (b) Every labelling of the \(m\) messages: what is \(R(\ell\circ\mathcal H\circ S)\), and what does part 1 give at \(m = 1{,}000\), \(\delta = 0.05\)? Why should you expect that?

::: fold Answer to question 1
(a) \(R = 0\). Part 1 gives \(L_{\mathcal D}(h) - L_S(h) \le \sqrt{2\log(2/\delta)/m}\), with \(c = 1\). That’s twice Hoeffding’s \(\sqrt{\log(2/\delta)/(2m)}\): the theorem only assumes \(|\ell| \le c\), a range of \(2c\), while the 0-1 loss has range 1.

(b) Every 0/1 loss vector appears, so \(R = 1/2\) and part 1 gives \(1 + \sqrt{2\log 40/1000} \approx 1.086\), which says nothing. As it should: by the No-Free-Lunch argument of lesson 5, such a class can’t be learned from \(m\) examples.
:::

2. In the proof of the contraction lemma, the absolute value \(|a_1 - a'_1|\) is dropped. Explain why the supremum doesn’t change, and why the argument needs \(\mathbf a\) and \(\mathbf a'\) to range over the *same* set with the *same* signs \(\sigma_2, \dots, \sigma_m\).

::: fold Answer to question 2
For each pair, \(|a_1 - a'_1| + G(\mathbf a) + G(\mathbf a')\) equals the expression without the bars at \((\mathbf a, \mathbf a')\) or at \((\mathbf a', \mathbf a)\), and that expression is never larger. So the suprema agree. The swapped pair must be allowed (both from the same \(A\)), and the rest must not change under the swap (\(G(\mathbf a) + G(\mathbf a')\) uses the same signs in both). Note that nothing assumes \(\phi_1\) is increasing.
:::

3. One Euclidean class fixed in advance, no menu: \(R = 5\), \(B = 2\), \(\delta = 0.05\), and suppose the training ramp risk comes out at 0.035. What is the smallest number of labels for which the norm-bounded theorem certifies a 0-1 true risk of at most 0.10?

::: fold Answer to question 3
\(0.035 + 20/\sqrt m + \sqrt{2\log 40/m} \le 0.10\), so \((20 + 2.7162)/\sqrt m \le 0.065\). The smallest is \(m = 122{,}137\).
:::

### Problems

1. **Thresholds by Massart.** For thresholds on a score line with the 0-1 loss, show that on any \(m\) messages there are at most \(m + 1\) distinct loss vectors, and use Massart’s lemma to show \(R(\ell\circ\mathcal H\circ S) \le \sqrt{2\log(m + 1)/m}\). Evaluate it at \(m = 1{,}000\).

::: fold Hint for problem 1
Sort the scores. Does the loss vector change while the threshold moves between two neighbors?
:::

::: fold Solution to problem 1
Between two neighboring scores every threshold labels the messages the same way, so there are at most \(m + 1\) loss vectors, one per gap including both ends. Entries are in \([0, 1]\), and so is every entry of their mean, so \(\|\mathbf a - \bar{\mathbf a}\| \le \sqrt m\). Massart with \(N = m + 1\) gives \(\sqrt{2\log(m+1)/m}\), about 0.1175 at \(m = 1{,}000\).
:::

2. **One-sided confidence.** Part 1 of the general bound has \(\log(2/\delta)\) because it uses the two-sided form of McDiarmid. Show that it holds with \(\log(1/\delta)\).

::: fold Hint for problem 2
Which direction of deviation does part 1 actually use?
:::

::: fold Solution to problem 2
Only \(\mathrm{Rep} - \mathbb E[\mathrm{Rep}]\) being large hurts. The one-sided inequality with constant \(2c/m\) is \(e^{-2t^2/(m (2c/m)^2)} = \delta\), so \(t = c\sqrt{2\log(1/\delta)/m}\).
:::

3. **The Euclidean bound is tight.** Let \(\mathbf x_i = \mathbf e_i\), the \(i\)-th standard basis vector of \(\mathbb R^m\). Compute \(R(\mathcal H_2\circ S)\) exactly and compare it with the lemma.

::: fold Hint for problem 3
Write out \(\sum_i\sigma_i\mathbf e_i\). How long is it, for each \(\sigma\)?
:::

::: fold Solution to problem 3
Its length is \(\sqrt m\) for every \(\sigma\), so \(R = \sqrt m/m = 1/\sqrt m\), exactly \(\max_i\|\mathbf x_i\|/\sqrt m\). The lemma can’t be improved in general.
:::
