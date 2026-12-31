# Generative Models and Maximum Likelihood

## Never say never

A user forwards you a message with one line on top: “Seriously?” The message says “free” and “click”, and near the bottom it mentions a meeting that doesn’t exist. Your new filter has looked at it and reported the chance that it’s junk: **0%**.

Not 2%. Not “probably fine”. Zero. The filter is certain.

The filter is new, and it’s Ines’s. She works on the statistics team, and she has had enough of the way you do things. You’ve spent the whole course drawing boundaries: a halfspace, a tree, a margin, the mail next door. “Stop drawing boundaries,” she says. “Junk is written by people who want something from you. Keep mail is written by colleagues who want lunch. Learn how each kind gets written, word by word. When a message arrives, ask which of the two writers more likely produced it.”

::: talk
**Ines:** Your rules know where the line is. They couldn’t tell you one thing about what junk looks like.

**Halfspace:** They don’t have to. I’m asked for a label, and I give a label.

**Ines:** Ask me for a label and I give one too. Ask which words junk likes, and I can answer that as well.

**Halfspace:** You’re promising to describe all the mail in the world in order to answer yes or no. That’s the harder job.

**Ines:** It is. To do it I have to assume what a message is like.

**Halfspace:** And if you assume wrong?

**Ines:** Then I’m wrong in a very orderly way.
:::

Both have a point, and both have a name. Every filter in this course so far was **discriminative**: it looks for a hypothesis that labels well, and never asks how likely a message is to arrive. That’s why lesson 3 could promise things for every distribution \(\mathcal D\), with no assumption about its shape: they were **distribution free**.

Ines’s filter is **generative**. It assumes \(\mathcal D\) has a particular shape, fixed by a handful of numbers called **parameters**, and it learns those numbers from the training sequence. (In the papers this is a **parametric model**, and estimating its parameters is **parametric density estimation**.)

[[diagram:generative]]

Why assume more than you have to? There’s an old warning against it, usually credited to Vladimir Vapnik: don’t solve a harder problem on the way to an easier one. Still, a learned distribution buys things. Get it right and you can predict with the Bayes optimal predictor of lesson 3, which gives each message its more probable label and can’t be beaten on true risk. Estimating a few parameters is sometimes far cheaper than searching for a good boundary. And you get a model you can read, and ask new questions later.

So it’s a fine idea. Why does it call that message impossible junk?

## Count it yourself

Let’s shrink the mail room until you can run Ines’s filter with a pencil. The dictionary has seven words, and a message is just which of them it contains. Your users labelled eight messages, four of each kind.

| message | words | label |
|---|---|---|
| 1 | free, prize, click | junk |
| 2 | free, click | junk |
| 3 | prize, click | junk |
| 4 | free, prize | junk |
| 5 | meeting, lunch | keep |
| 6 | invoice, meeting | keep |
| 7 | lunch, click | keep |
| 8 | free, lunch, meeting | keep |

The dictionary’s seven words are free, prize, click, invoice, meeting, lunch and winner. Look for “winner” in the table. Spammers love it, and your users haven’t labelled a single message that has it.

Ines wants one number per word and per kind: how often does a message of that kind contain this word?

::: pencil
Count for the three words in the complaint. In what share of the junk messages does “free” appear? “click”? “meeting”? And in what share of the keep messages?

:::: answer Check your answer
Here are those three, with the other four counted too.

| word | share of junk | share of keep |
|---|---|---|
| free | 3/4 | 1/4 |
| prize | 3/4 | 0 |
| click | 3/4 | 1/4 |
| invoice | 0 | 1/4 |
| meeting | 0 | 3/4 |
| lunch | 0 | 3/4 |
| winner | 0 | 0 |
::::
:::

Now her recipe for scoring a message. Picture the junk writer with one bent coin per dictionary word. Heads, the word goes in. Tails, it stays out. The coin for “free” shows heads 3 times in 4, because that’s what the junk pile did. The keep writer has its own seven coins.

So the chance that a writer produces exactly your message is seven factors multiplied together. For a word that’s **in** the message, take the share. For a word that’s **not** in it, take one minus the share, the chance the coin kept it out.

::: guess
Score “free, click, meeting” under the junk writer. It has two words junk loves and one word junk has never used. What does the junk side come to?

- Big, two good words beat one bad one: That’s how you’d weigh evidence. Multiplication doesn’t weigh that way.
- Small, but not nothing: A sensible thing to want. Look at what the coin for “meeting” actually says.
+ Exactly zero: Yes. One coin has no heads at all.

---

The junk writer’s coin for “meeting” never shows heads, because none of its four messages had the word. One factor of 0, and the other six don’t matter.
:::

[[diagram:scorecard]]

To turn the two products into a verdict, Ines also needs the share of junk in all mail before reading a word. Your users labelled four of each, so she takes one half. Then the chance of junk is the junk side divided by both sides together. Here that’s 0 divided by something positive. Zero, exactly as reported.

::: /guess

::: guess
One more bug report. “winner, click” never got filed at all. What did the filter do with it?

- Filed it as junk, thanks to “click”: That’s what “click” wants. It never gets to speak.
- Called it fifty-fifty, since nobody knows “winner”: A fair thing to say. The arithmetic doesn’t say it.
+ Crashed: Yes. Neither writer’s coin for “winner” ever shows heads, so both sides are 0, and 0 divided by 0 is no number at all.

---

“winner” appears in neither pile. Junk side 0, keep side 0, and Python raises a division error while the message sits in limbo.
:::

That’s both bugs, reproduced with eight messages. Notice that the arithmetic is fine and the counts are honest. What broke is the step from counts to probabilities. Four junk messages without “meeting” are weak evidence that junk rarely says it. Ines’s filter turned them into proof that junk **can’t** say it, and in a product, “can’t” overrules everything else.

::: /guess

## The recipe, written down

You’ve done it by hand, so the symbols are only spelling. Label 1 is junk, 0 is keep. A message \(x\) has one yes/no feature \(x_j\) per word, where \(j\) numbers the \(d\) words, and \(\theta_{j,y}\) (theta) is the parameter: the chance that a message of kind \(y\) contains word \(j\). Ines’s estimate of it from data wears a hat, \(\hat\theta_{j,y}\).

::: formula
\[ \part{prob}{\mathbb P[x \mid y]} = \part{prod}{\prod_{j=1}^{d}} \part{in}{\theta_{j,y}^{\,x_j}} \, \part{out}{(1 - \theta_{j,y})^{1 - x_j}}. \]

```python
W = ["free", "prize", "click", "invoice",
     "meeting", "lunch", "winner"]
junk = [3/4, 3/4, 3/4, 0, 0, 0, 0]
x = [1 if w in ("free", "click") else 0 for w in W]
<<prob|p>> = 1
<<prod|for th, xj in zip(junk, x):>>
    <<in|p *= th ** xj>>
    <<out|p *= (1 - th) ** (1 - xj)>>
print("free, click, under the junk writer:", p)
```

```text
free, click, under the junk writer: 0.140625
```

- in: If the word is in the message, \(x_j = 1\) and this factor is \(\theta_{j,y}\). If not, the exponent is 0 and the factor is 1, so it drops out.
  Here: “free” and “click” are in, each giving \(3/4\).
- out: The other case. If the word is missing, \(1 - x_j = 1\) and the factor is \(1 - \theta_{j,y}\), the chance the coin kept it out.
  Here: “prize” is missing and gives \(1/4\). The four words with share 0 are missing too, and give 1 each.
- prod: The big pi \(\prod\) means “multiply these, for \(j\) from 1 to \(d\)”. We may multiply because Ines’s coins are tossed independently.
  Here: seven rounds of the loop.
- prob: Read \(\mathbb P[x \mid y]\) as “the probability of \(x\) given \(y\)”: the chance of writing exactly this message, if the writer is of kind \(y\).
  Here: \(\tfrac34 \cdot \tfrac14 \cdot \tfrac34 = 9/64 \approx 0.1406\) for “free, click” as junk.
- all: One factor per dictionary word, saying how likely it was to go in, or stay out, as the message says.
  Here: 0.140625 for “free, click”.
:::

Turning “how likely is this message under each kind” into “how likely is each kind, given this message” is the job of **Bayes’ rule**.

::: formula
\[ \part{post}{\mathbb P[y = 1 \mid x]} = \frac{\part{top}{\mathbb P[y = 1]\, \mathbb P[x \mid y = 1]}}{\part{total}{\begin{gathered}\mathbb P[y = 1]\, \mathbb P[x \mid y = 1] \\ {} + \mathbb P[y = 0]\, \mathbb P[x \mid y = 0]\end{gathered}}}. \]

```python
def verdict(p_junk, p_keep, junk_share=0.5):
    <<top|top = junk_share * p_junk>>
    <<total|total = top + (1 - junk_share) * p_keep>>
    <<post|return round(top / total, 2)>>

print("free, click:", verdict(9/64, 3/1024))
print("free, click, meeting:", verdict(0, 9/1024))
try:
    print("winner, click:", verdict(0, 0))
except ZeroDivisionError:
    print("winner, click: crash")
```

```text
free, click: 0.98
free, click, meeting: 0.0
winner, click: crash
```

- top: The share of junk in all mail, times the chance junk writes this message. That’s the chance a random message is junk **and** reads like \(x\).
  Here: \(0.5 \cdot 9/64 \approx 0.0703\) for “free, click”.
- total: The same for keep, added on. Together they’re every way \(x\) could have come about.
  Here: \(0.0703 + 0.0015\).
- post: The junk way’s share of all the ways.
  Here: \(0.0703 / 0.0718 \approx 0.98\).
- all: The chance the message is junk, given that it reads exactly like \(x\).
  Here: 0.98 for “free, click”, a sensible answer. Then 0.0 and a crash, the two bug reports.
:::

Read those three lines again. **One extra word, “meeting”, took the same message from 98% junk to 0%.**

Why go through writers and coins at all? You could try to learn \(\mathbb P[y = 1 \mid x]\) directly, one number per possible message. With \(d\) yes/no words there are \(2^d\) of them: 128 for seven words, and about \(1.6 \times 10^{60}\) for two hundred. Most would never show up in any training sequence.

Ines’s coins cut that down with one bold assumption: **given the label, the words are independent.** Once you know a message is junk, finding “free” in it tells you nothing more about “click”. That’s the **naive Bayes** assumption, naive because it’s usually false. What’s left to learn is one number per word and kind, plus the share of junk: \(2d + 1\) numbers, or 401 for two hundred words.

[[diagram:naive-bayes]]

The filter that takes the shares exactly as counted, as Ines did, is the classic **naive Bayes classifier**. It’s the one that just crashed.

::: fold The classifier as one line, the way papers write it
The Bayes optimal predictor picks whichever label is more probable given the message, \(h_{\mathrm{Bayes}}(x) = \operatorname*{argmax}_{y} \mathbb P[Y = y \mid X = x]\), where \(X\) and \(Y\) are the random message and label. In Bayes’ rule both labels share the same denominator, so it can’t change the winner. Drop it, and put in the naive Bayes assumption.

::: formula
\[ \part{h}{h_{\mathrm{Bayes}}(x)} = \part{pick}{\operatorname*{argmax}_{y \in \{0,1\}}}\, \part{share}{\mathbb P[Y = y]} \part{prod}{\prod_{j=1}^{d}\mathbb P[X_j = x_j \mid Y = y]}. \]

```python
import math
junk = [3/4, 3/4, 3/4, 0, 0, 0, 0]
keep = [1/4, 0, 1/4, 1/4, 3/4, 3/4, 0]
x = [1, 0, 1, 0, 0, 0, 0]          # free, click
def score(th):
    return <<share|0.5>> * <<prod|math.prod(
        t if xj else 1 - t for t, xj in zip(th, x))>>
<<h|label>> = <<pick|max((0, 1), key=lambda y:
    score(junk if y else keep))>>
print(label)
```

```text
1
```

- prod: \(X_j\) is the random yes/no feature of word \(j\). The assumption is exactly what lets the probability of the whole message be this product.
  Here: \(9/64\) for junk, \(3/1024\) for keep.
- share: How common the label is before you read a word.
  Here: one half each.
- pick: \(\operatorname*{argmax}\) returns the label that makes the expression largest, not the largest value.
  Here: junk’s 0.0703 beats keep’s 0.0015.
- h: The predicted label.
  Here: 1, junk.
- all: Pick the label whose share times the product of its word probabilities is larger.
  Here: `1`.
:::
:::

## Two hundred words

Eight messages is a toy. Surely, with a hundred labelled messages of each kind, a word that never showed up is a freak event?

This mail room has 200 words. Each has its own true frequency in junk and in keep, and as in real language, many of them are rare.

[[lab]]

In the lab’s batch, with 100 labelled messages of each kind, more than a quarter of fresh messages crash the filter, and almost half get an answer of exactly 0 or exactly 1. Every rare word is a trap. More labels help, slowly. Did you move the slider? Then a second button showed up, and pretending a little clears every crash at once. That should make you suspicious. Why would inventing data fix anything, and how much should you invent? First we need to know what Ines was computing when she counted. It has a name.

## The world that makes your data likeliest

Forget the filter and look at one word in one pile: “prize” in the four junk messages. Message 1 has it, message 2 doesn’t, messages 3 and 4 do. Write that as 1, 0, 1, 1.

Now play a game. Suppose a junk message really contained “prize” with probability \(\theta\). How likely would you be to see exactly 1, 0, 1, 1? Independent messages, so it’s \(\theta\) for the first, times \(1 - \theta\) for the second, times \(\theta\) twice more.

| \(\theta\) | chance of 1, 0, 1, 1 |
|---|---|
| 0.25 | 0.0117 |
| 0.50 | 0.0625 |
| 0.75 | 0.1055 |
| 0.90 | 0.0729 |

A world where “prize” turns up in a quarter of junk would rarely show you three hits out of four. A world where it turns up in three quarters does it most often. **Pick the parameter under which what you saw was most likely.** That’s the whole principle, and \(3/4\) is exactly what Ines wrote down.

Here is the same game drawn for every \(\theta\) at once. Up the side is the logarithm of the chance, which peaks in the same place (why a logarithm, in a moment).

[[diagram:likelihood]]

Now the same game in symbols. One observation \(x\) is 0 or 1, and \(P_\theta[x]\) is its probability when the parameter is \(\theta\), any number from 0 to 1: \(P_\theta[x] = \theta^x (1 - \theta)^{1 - x}\), which is \(\theta\) for a 1 and \(1 - \theta\) for a 0. This is the **Bernoulli distribution**. The training sequence \(S = (x_1, \dots, x_m)\) is \(m\) such observations, i.i.d. as in lesson 1.

**Definition (likelihood).** The **likelihood** of \(\theta\) is \(P_\theta[S]\), the probability of the whole training sequence, read as a function of \(\theta\) with the data held fixed. The examples are independent, so it’s one factor per example, \(P_\theta[S] = \prod_{i=1}^{m} P_\theta[x_i]\).

A thousand factors of one half are still a number your computer can hold. Two thousand of them round to 0. So we take logarithms (natural ones, all lesson long), which turn the product into a sum. A logarithm always goes up when its input goes up, so the best \(\theta\) doesn’t move. The logarithm of the likelihood is the **log-likelihood** \(L(S; \theta)\).

::: formula
\[ \begin{aligned} \part{lik}{P_\theta[S]} &= \part{grouped}{\theta^{k} (1 - \theta)^{m - k}} \\ \part{ll}{L(S; \theta)} &= \part{ones}{k \log \theta} + \part{zeros}{(m - k) \log(1 - \theta)} \end{aligned} \]

```python
import math
S = [1, 0, 1, 1]
th = 0.75
k, m = sum(S), len(S)
<<lik|p>> = <<grouped|th**k * (1 - th)**(m - k)>>
<<ones|a = k * math.log(th)>>
<<zeros|b = (m - k) * math.log(1 - th)>>
print(round(p, 4), <<ll|round(a + b, 3)>>, round(math.log(p), 3))
print(0.5**1000 > 0, 0.5**2000)
```

```text
0.1055 -2.249 -2.249
True 0.0
```

- grouped: \(k\) is the number of 1s. Gather the equal factors: \(\theta\) appears \(k\) times and \(1 - \theta\) the other \(m - k\) times.
  Here: \(k = 3\), \(m = 4\).
- lik: The likelihood of \(\theta\).
  Here: \(0.1055\), the third row of the table.
- ones: \(\log\) of \(\theta^k\) is \(k \log \theta\).
  Here: \(3 \log 0.75 = -0.863\).
- zeros: The same for the \(m - k\) zeros.
  Here: \(\log 0.25 = -1.386\).
- ll: \(L(S; \theta)\): the data before the semicolon, the parameter after it. It has no subscript, unlike the risks \(L_S\) and \(L_{\mathcal D}\). Probabilities are at most 1, so here it’s never positive.
  Here: \(-2.249\), the peak in the picture.
- all: \(\theta\) once per 1 and \(1 - \theta\) once per 0, multiplied, or their logarithms added.
  Here: `0.1055 -2.249 -2.249`.
:::

**Definition (maximum likelihood estimator).** The **maximum likelihood estimator** (MLE) is a parameter that maximizes the log-likelihood, \(\hat\theta \in \operatorname*{argmax}_{\theta} L(S; \theta)\). The argmax is where the maximum happens, and the \(\in\) allows for ties.

**Proposition (the Bernoulli MLE is the average).** With \(k\) ones among \(m\) observations, \(\hat\theta = k/m\).

So counting **is** maximum likelihood. The reason fits in two sentences. Raising \(\theta\) pleases the ones and annoys the zeros, and the two pulls balance exactly at \(\theta = k/m\). If there are no ones at all, nothing pulls upward, so \(\theta\) slides all the way to 0.

::: fold The full proof, edge cases included
*Proof.* The trick is to follow the slope of \(L\).

::: steps
**The ends.** Take \(0 < k < m\). Then \(L(S; \theta)\) is finite for \(0 < \theta < 1\) and falls to \(-\infty\) at both ends, because \(\log \theta \to -\infty\) as \(\theta \to 0\) and \(\log(1 - \theta) \to -\infty\) as \(\theta \to 1\), each multiplied by a positive count. So the maximum is inside, where the derivative is 0.

Why: a differentiable curve that dives at both ends peaks in between.

**The slope.** The derivative of \(\log \theta\) is \(1/\theta\), and of \(\log(1 - \theta)\) it’s \(-1/(1 - \theta)\), so \(\frac{d}{d\theta} L(S; \theta) = \frac{k}{\theta} - \frac{m - k}{1 - \theta}\). Here \(\frac{d}{d\theta}\) means the rate at which \(L\) changes as \(\theta\) grows. At \(\theta = 0.5\) with \(k = 3\), \(m = 4\) it’s \(6 - 2 = 4\), still climbing.

Why: the ones pull up with strength \(k/\theta\), the zeros pull down with \((m - k)/(1 - \theta)\).

**The balance.** Setting the slope to 0 and multiplying by \(\theta(1 - \theta)\) gives \(k(1 - \theta) = (m - k)\theta\), that is \(k - k\theta = m\theta - k\theta\), so \(\theta = k/m\). It’s the only flat point.

Why: plain algebra.

**It’s a peak.** The second derivative, \(-k/\theta^2 - (m - k)/(1 - \theta)^2\), is negative everywhere, so the slope only decreases: positive before \(k/m\), negative after.

Why: a slope that changes from plus to minus marks a maximum.

**The edges.** If \(k = 0\), then \(L = m \log(1 - \theta)\), largest at \(\theta = 0\), where it equals 0 (the term \(k \log \theta\) is absent, by the convention \(0 \cdot \log 0 = 0\)). So \(\hat\theta = 0 = k/m\). If \(k = m\), in the same way \(\hat\theta = 1 = k/m\).

Why: with only one kind of observation, nothing pulls the other way.
:::

\(\blacksquare\)
:::

That last sentence is your bug. When “meeting” never appears in the junk pile, the most likely world, given only that pile, is one where junk never says it. Maximum likelihood made no arithmetic slip. It answered the question it was asked.

### And it’s accurate, too

Now the sneaky part. The counted share is a good estimate. It’s **unbiased**: averaged over all the training sequences you might have drawn, it equals the truth. And by Hoeffding’s inequality from lesson 4, **with probability at least \(1 - \delta\), the counted share is within \(\sqrt{\log(2/\delta)/(2m)}\) of the true one.** For 500 messages and \(\delta = 0.05\), that’s 0.061.

::: fold Unbiased and close: the two facts, with the bound read step by step
Unbiased, because expected values add: \(\mathbb E_S[\hat\theta] = \frac1m \sum_i \mathbb E[x_i] = \theta\), where \(\mathbb E\) is the expected value and the subscript says the randomness is in \(S\). For the distance, Hoeffding says that an average of \(m\) independent numbers between 0 and 1 misses its mean by more than \(\varepsilon\) with probability at most \(2e^{-2m\varepsilon^2}\). Set that equal to \(\delta\) and solve for \(\varepsilon\).

::: formula
\[ \part{miss}{|\hat\theta - \theta|} \le \sqrt{\frac{\part{conf}{\log(2/\delta)}}{\part{data}{2m}}}. \]

```python
import math, random
m, delta, theta = 500, 0.05, 0.3
eps = math.sqrt(<<conf|math.log(2 / delta)>> / <<data|(2 * m)>>)
rng, runs, misses = random.Random(0), 2000, 0
for _ in range(runs):
    k = sum(rng.random() < theta for _ in range(m))
    misses += <<miss|abs(k / m - theta)>> > eps
print(round(eps, 3), misses / runs)
```

```text
0.061 0.0035
```

- conf: \(\delta\) is the chance you allow for an unlucky training sequence. It sits inside a logarithm, so asking for more confidence costs little.
  Here: \(\log(2/0.05) = \log 40\).
- data: More examples, smaller bound.
  Here: \(2m = 1{,}000\), so the bound is \(0.061\).
- miss: The distance between the counted share and the truth \(\theta\).
  Here: the program draws 2,000 training sequences and counts how often this distance beats the bound.
- all: The counted share is close to the true one, except with probability at most \(\delta\).
  Here: the bound allows misses 5% of the time and the simulation saw 0.35%. Honest, and a little pessimistic.
:::
:::

So the estimate is close. How can a close estimate give a useless filter? To see that, we need to say what an estimate **costs**.

## What a zero costs

How badly did a model do on one message? Ask how surprised it was. If it gave probability near 1 to what happened, no surprise. If it gave a tiny probability, a big one.

**Definition (log loss).** The **log loss** of parameter \(\theta\) on observation \(x\) is \(\ell(\theta, x) = -\log P_\theta[x]\).

With \(\theta = 0.75\) for “prize”, a message that has it costs \(-\log 0.75 = 0.288\), and one that lacks it costs \(-\log 0.25 = 1.386\). The unit is the **nat**, the natural-logarithm cousin of lesson 18’s bit. A probability of 1 costs nothing.

And a probability of 0, for something that then happens, costs \(-\log 0 = \infty\).

[[diagram:veto]]

Now treat \(\theta\) as the rule you’re choosing, and this surprise as its loss. The empirical risk is the average surprise on \(S\). That’s the log-likelihood with a minus sign, divided by \(m\), so the smallest risk and the largest likelihood are found at the same \(\theta\).

::: fold The same search written both ways
::: formula
\[ \part{small}{\operatorname*{argmin}_{\theta}} \sum_{i=1}^{m} \part{loss}{\left(-\log P_\theta[x_i]\right)} = \part{big}{\operatorname*{argmax}_{\theta}} \sum_{i=1}^{m} \part{lik}{\log P_\theta[x_i]}. \]

```python
import math
S = [1, 0, 1, 1]
def lik(th, x):
    return math.log(th if x == 1 else 1 - th)
grid = [i / 1000 for i in range(1, 1000)]
a = <<small|min(grid, key=lambda t:
    sum(<<loss|-lik(t, x)>> for x in S))>>
b = <<big|max(grid, key=lambda t:
    sum(<<lik|lik(t, x)>> for x in S))>>
print(a, b)
```

```text
0.75 0.75
```

- loss: The log loss on example \(i\).
  Here: 0.288 for each 1 and 1.386 for the 0, at \(\theta = 0.75\).
- small: The parameter with the smallest total loss, which is \(m\) times the empirical risk. That’s ERM.
  Here: 0.75, with risk \(2.249/4 = 0.562\).
- lik: The same term without the minus sign.
  Here: they add up to the log-likelihood.
- big: The parameter with the largest log-likelihood: the MLE.
  Here: 0.75 again.
- all: Smallest total surprise and largest likelihood are one and the same search.
  Here: `0.75 0.75`.
:::
:::

**Maximum likelihood is ERM with the log loss.** You’ve been here before: lesson 9b’s logistic regression was maximum likelihood for the label given the message. And ERM, as lesson 2 showed, is only as good as the **true** risk of what it returns.

### The word you never saw

Take “winner” with a true frequency in junk of \(\theta^\star = 0.002\), one message in 500. (The star marks the truth.) You have \(m = 200\) labelled junk messages.

::: guess
What’s the chance that “winner” shows up in none of the 200?

- About 2%: It feels as if 200 messages should be plenty. One in 500 is rarer than it sounds.
- About 20%: Still too hopeful.
+ About two in three: Yes. Each message misses it with probability 0.998, and \(0.998^{200} \approx 0.67\).

---

Two times out of three, then, maximum likelihood sets \(\hat\theta = 0\) exactly. That’s a superb estimate by Hoeffding’s standards, off by only 0.002. But the next junk message contains “winner” with probability \(\theta^\star > 0\), and then the loss is infinite. Infinite with positive probability means **the true risk is infinite**.
:::

You don’t need the exact power to see when this happens. For \(0 \le \theta^\star \le 1/2\),

::: formula
\[ \part{all0}{(1 - \theta^\star)^m} \ge \part{bound}{e^{-2 \part{seen}{\theta^\star m}}}. \]

```python
import math
th, m = 0.002, 200
<<seen|seen = th * m>>
print(round(<<all0|(1 - th)**m>>, 3),
      round(<<bound|math.exp(-2 * seen)>>, 3))
```

```text
0.67 0.449
```

- seen: How many of the \(m\) messages you’d expect to contain the word.
  Here: 0.4.
- bound: Easier to work with than the power. It shrinks exponentially as the expected number of sightings grows.
  Here: \(e^{-0.8} \approx 0.449\).
- all0: The chance that all \(m\) observations are 0.
  Here: 0.67, safely above the bound.
- all: A rare word goes unseen at least this often.
  Here: \(0.67 \ge 0.449\).
:::

The bound is at least one half exactly when \(m \le \log 2/(2\theta^\star)\). So: **for \(0 < \theta^\star \le 1/2\), with at most \(\log 2/(2\theta^\star)\) examples, maximum likelihood has infinite true risk with probability at least one half.** For “winner”, that’s any \(m\) up to 173.

[[diagram:never-seen]]

::: fold Why the bound holds
*Proof.* Write \(\theta\) for \(\theta^\star\) and take logs. We need \(m\log(1 - \theta) \ge -2\theta m\), so it’s enough that \(g(\theta) = \log(1 - \theta) + 2\theta \ge 0\). At 0, \(g(0) = 0\). Its derivative, \(-1/(1 - \theta) + 2\), is nonnegative while \(1 - \theta \ge 1/2\), so \(g\) never goes down on \([0, 1/2]\). \(\blacksquare\)
:::

That’s Ines’s bug as a theorem. A dictionary has thousands of rare words, and each one has a fair chance of getting a 0 that can wipe out a whole writer. The filter makes its training data as likely as it can, and on fresh mail it can be as bad as it gets. That’s overfitting, exactly as in lesson 2.

::: /guess

### How much surprise is fair?

Not even a perfect model pays nothing, because mail is random. Say a word truly appears with probability 0.3. A model using \(\theta = 0.5\) pays 0.693 nats on average. The true \(\theta = 0.3\) pays 0.611, and no parameter can pay less. That floor is the **entropy** of the data. The extra 0.082 is the price of being wrong.

[[diagram:logloss]]

That extra is what we’ll keep score with. The papers call it the **excess risk**, \(\Delta(q)\): the true risk of your parameter \(q\) minus the true risk of the truth, \(\Delta(q) = \mathbb E_{x \sim \theta^\star}[\ell(q, x)] - \mathbb E_{x \sim \theta^\star}[\ell(\theta^\star, x)]\), where \(x \sim \theta^\star\) means a fresh observation that is 1 with probability \(\theta^\star\). Ines’s zero makes it infinite. We want it small.

::: fold Why the floor is a floor: entropy plus relative entropy
Let the observations come from any distribution \(P\), which needn’t be one of the \(P_\theta\). The true risk of \(\theta\), its expected log loss on a fresh \(x\), splits in two.

::: formula
\[ \part{risk}{\mathbb E_{x \sim P}\left[\ell(\theta, x)\right]} = \part{kl}{\sum_x P[x]\log\frac{P[x]}{P_\theta[x]}} + \part{ent}{\sum_x P[x]\log\frac{1}{P[x]}}. \]

```python
import math
P = {1: 0.3, 0: 0.7}
Pt = {1: 0.5, 0: 0.5}
<<risk|risk = sum(-P[x] * math.log(Pt[x]) for x in P)>>
<<kl|D = sum(P[x] * math.log(P[x] / Pt[x]) for x in P)>>
<<ent|H = sum(P[x] * math.log(1 / P[x]) for x in P)>>
print(round(risk, 3), round(D, 3), round(H, 3))
```

```text
0.693 0.082 0.611
```

- risk: Each possible \(x\), weighted by how often it really happens, costs what the model charges for it.
  Here: 0.693 with \(\theta = 0.5\).
- kl: The **relative entropy** \(D_{\mathrm{RE}}(P \,\|\, P_\theta)\), also called the Kullback–Leibler divergence: the extra surprise from believing \(P_\theta\) when the truth is \(P\). The order of the two matters.
  Here: 0.082.
- ent: The entropy \(H(P)\): how surprised the truth is by itself. No \(\theta\) appears in it.
  Here: 0.611.
- all: Write \(-\log P_\theta[x]\) as \(\log\frac{P[x]}{P_\theta[x]} + \log\frac{1}{P[x]}\) and average. Terms with \(P[x] = 0\) are left out, since they never happen.
  Here: \(0.693 = 0.082 + 0.611\).
:::

So the floor holds as long as the extra is never negative.

**Proposition (relative entropy is nonnegative).** For distributions \(P\) and \(Q\) on a finite set, \(D_{\mathrm{RE}}(P\|Q) \ge 0\), with equality exactly when \(Q = P\).

*Proof.* The engine is one inequality, \(\log t \le t - 1\).

::: steps
**The inequality.** Let \(g(t) = t - 1 - \log t\) for \(t > 0\). Its derivative \(1 - 1/t\) is negative below 1 and positive above, so \(g\) is smallest at \(t = 1\), where it’s 0, and positive everywhere else.

Why: it falls, then rises.

**The easy case.** If \(Q[x] = 0\) for some \(x\) with \(P[x] > 0\), the divergence is \(+\infty\) and there’s nothing to prove.

Why: \(\log(P[x]/0)\) is infinite.

**The sum.** Otherwise take \(t = Q[x]/P[x]\) and sum over the \(x\) with \(P[x] > 0\), written \(x : P[x] > 0\):
\[ \begin{aligned} -D_{\mathrm{RE}}(P\|Q) &= \sum_{x : P[x] > 0} P[x]\log\frac{Q[x]}{P[x]} \\ &\le \sum_{x : P[x] > 0} P[x]\left(\frac{Q[x]}{P[x]} - 1\right) \\ &= \sum_{x : P[x] > 0} Q[x] - 1 \le 0. \end{aligned} \]
Tip: Swap each logarithm for the number inside it minus 1, which is never smaller. What is left is \(Q\)’s total on those outcomes minus 1, which can't be above zero, so the divergence can't be negative.
Formal: Uses \(\log t \le t - 1\).

Why: the inequality, then \(P[x]\) cancels and the \(P[x]\) add to 1, and \(Q\)’s total on some outcomes is at most 1.

**Equality.** It needs both \(\le\) to be equalities: \(Q[x]/P[x] = 1\) wherever \(P[x] > 0\), and no mass of \(Q\) elsewhere. That’s \(Q = P\).

Why: \(g\) is zero only at 1.
:::

\(\blacksquare\)

So the true risk is smallest when \(P_\theta = P\). If the data really has the assumed shape, the right parameter brings the risk down to the entropy. If it doesn’t, even the best parameter pays a relative entropy forever, however much data you collect. That’s the inductive bias of a generative model, in the sense of lesson 1: the shape is chosen before any data, and it can miss the truth.
:::

## Pretend you’ve seen it

Lesson 13a tamed a jumpy learner with a penalty against extreme answers. Here the extreme answers are 0 and 1, and the lab’s second button was a cure of this kind. Before counting, pretend you’ve seen \(\alpha\) (alpha) messages with the word and \(\alpha\) without it. These are **pseudo-counts**.

::: pencil
Take \(\alpha = 1\). What’s the estimate for “invoice” among the four keep messages? And for “winner” if the junk pile grew to ten messages, still without a single one that has it?

:::: answer Check your answer
“invoice” is in 1 real message of 4. Add one with it and one without, and it’s \(2/6\). “winner” is in \(0 + 1\) of \(10 + 2\), so \(1/12\).
::::
:::

**Definition (the add-\(\alpha\) estimator).** For \(\alpha \ge 0\) and \(k\) ones among \(m\) observations,

::: formula
\[ \part{est}{\hat\theta_\alpha} = \frac{\part{top}{k + \alpha}}{\part{bottom}{m + 2\alpha}}. \]

```python
def theta(k, m, a):
    <<top|top = k + a>>
    <<bottom|bottom = m + 2 * a>>
    <<est|return round(top / bottom, 3)>>

print(theta(0, 4, 0), theta(0, 4, 1), theta(3, 4, 1))
```

```text
0.0 0.167 0.667
```

- top: Ones, real and pretend.
  Here: \(0 + 1\) for “winner”.
- bottom: Observations, real and pretend. You pretended \(\alpha\) of each, so \(2\alpha\) in all.
  Here: \(4 + 2\).
- est: The new estimate. With \(\alpha = 0\) it’s maximum likelihood again. With \(\alpha = 1\) it’s called **add-one smoothing**, or **Laplace’s rule**.
  Here: \(1/6 \approx 0.167\).
- all: Count as if you had also seen \(\alpha\) examples of each kind. For \(\alpha > 0\) the answer is never 0 or 1: it lies between \(\alpha/(m + 2\alpha)\) and \((m + \alpha)/(m + 2\alpha)\).
  Here: `0.0 0.167 0.667`.
:::

[[diagram:pseudocounts]]

Now rerun the message that started it all. With add-one, the junk writer’s coin for “meeting” shows heads 1 time in 6 instead of never. Multiply the seven factors again and take half: junk’s side is 0.0071, keep’s is 0.0057, so the message is junk with probability 0.556. A hedge, which is all that eight messages deserve. And “winner, click” gets filed, junk with probability 0.758. “winner” is equally unknown to both writers, so it cancels, and the other words (“click” in, “meeting” and “lunch” out) tip it.

The naive Bayes classifier with add-\(\alpha\) estimates, \(\alpha > 0\), is what we’ll call the **naive Bayes filter**.

Is inventing data cheating? No. It’s the same counting, with a fine for saying 0 or 1. (A Bayesian who starts with no preference gets the same numbers as \(\alpha = 1\) by another road, at the end of the lesson.)

::: fold Pseudo-counts are regularized maximum likelihood
Add to the empirical log loss a penalty that grows near either end.

::: formula
\[ \part{real}{\frac1m\sum_{i=1}^{m}\log\frac{1}{P_\theta[x_i]}} + \part{weight}{\frac{\alpha}{m}}\part{penalty}{\left(\log\frac1\theta + \log\frac{1}{1-\theta}\right)}. \]

```python
import math
k, m, alpha = 0, 4, 1
def objective(th):
    <<real|real = -(k * math.log(th)
             + (m - k) * math.log(1 - th)) / m>>
    <<penalty|pen = math.log(1 / th) + math.log(1 / (1 - th))>>
    return real + <<weight|alpha / m>> * pen
grid = [i / 1000 for i in range(1, 1000)]
print(min(grid, key=objective))
```

```text
0.167
```

- real: The empirical risk with the log loss, as before.
  Here: four messages without “winner”.
- penalty: The log loss on two pretend observations, one 1 and one 0. Huge near 0 and near 1.
  Here: at \(\theta = 1/6\), \(\log 6 + \log 1.2\).
- weight: How much the penalty counts, against one real example’s \(1/m\).
  Here: \(1/4\).
- all: The average over the real examples, plus the pretend ones at the same weight each.
  Here: the grid lands on 0.167.
:::

Multiply by \(m\) and you get \(-(k + \alpha)\log\theta - (m - k + \alpha)\log(1 - \theta)\): the negative log-likelihood of a sequence with \(k + \alpha\) ones and \(m - k + \alpha\) zeros. For \(\alpha > 0\) both counts are positive, and the Bernoulli proof above never needed them to be whole numbers. So the unique minimizer is \((k + \alpha)/(m + 2\alpha)\). That’s ERM with a regularizer, the pattern of lesson 13a.
:::

### What you can promise

Two messages came out right. What about the word nobody has seen? Take “winner” again, with 200 junk messages. With plain counts its average extra cost was infinite. With \(\alpha = 1\) it’s at most \((200/4 + 1)/(1 \cdot 201)\), about 0.25 nats.

That works for every word. **With pseudo-counts, the extra cost of any word, however rare, averaged over the training sequences you might draw, is at most this:**

::: formula
\[ \mathbb E_S\left[\Delta(\hat\theta)\right] \le \part{ceiling}{\frac{\part{top}{m/4 + \alpha^2}}{\part{bottom}{\alpha(m + \alpha)}}}. \]

- top: The most a word’s counts can jitter, \(m/4\), plus the pull of the pretend messages, squared.
  Here: \(50 + 1\) for 200 messages and \(\alpha = 1\).
- bottom: This is what pretending buys. At \(\alpha = 0\) it’s 0, and the ceiling is infinite.
  Here: \(1 \cdot 201\).
- ceiling: A ceiling on the average extra cost of one word, in nats. It isn’t a prediction: the real cost may be far lower.
  Here: \(51/201 \approx 0.25\).
- all: \(\mathbb E_S\) is the average over training sequences, and \(\Delta(\hat\theta)\) the extra cost of your estimate. With pseudo-counts that average can’t pass this number, for any word.
  Here: at most 0.25 nats for “winner”, where Ines had infinity.
:::

Why is it true? A miss hurts more the closer your estimate is to 0 or 1: the extra cost is at most the miss squared, divided by \(q(1 - q)\), where \(q\) is your estimate. Pretending keeps \(q\) away from both ends, so that divisor can’t collapse, and on average the miss is small.

The lab draws a bar for this, and another you’ve already met: how far an estimated word share can be from the true one. It’s Hoeffding’s distance from earlier, plus the pull of the pretend messages, at most \(\alpha/(m + 2\alpha)\), widened so that all the shares hold at once. With 200 words, 100 labelled messages of each kind and \(\alpha = 1\), no share is off by more than 0.23, except for at most 5 training sequences in 100. More labels shrink it. More pretending stretches it, because made-up messages drown real ones.

We’ll call these two ceilings the filter’s **certificates**. The full theorem and the arithmetic of the word-share bar are under “Still hungry?”.

## Fix the bug

Ines is back, with her 200 words and their long tail of rare ones. Your manager will ship the filter only with both certificates in writing, holding for every possible set of true frequencies, not just this week’s. Be clear about what they certify: how far the word shares can be from the truth, and what a word’s share can cost on average. Neither one says how much mail gets filed right. Users will label messages for you, and labels are the expensive part. You choose how many, and how much to pretend.

[[lab-act2]]

## Recap and the next bug

::: recap
- A **generative** model describes how each kind of message is written. **Naive Bayes** assumes the words are independent given the label, so \(2d + 1\) numbers replace \(2^d\).
- **Maximum likelihood** picks the parameter that makes your data most likely. For a yes/no word that’s the counted share, and it’s ERM with the log loss.
- A word you never saw gets 0, and in a product or a logarithm, **0 is a veto**. A word rare enough for your sample gets it at least half the time, and then the true risk is infinite.
- **Pseudo-counts** keep every estimate away from 0 and 1. They cost a small pull toward one half and buy a finite average extra cost for every word.
:::

Ines’s filter ships with a certificate, and it trains by counting. Then you read the small print. The certificate is about labelled messages, hundreds of each kind, and labels cost money. Meanwhile the product team has been sitting on an archive of **a million messages that nobody ever labelled**, with a hunch that two kinds of message are hiding in it. They’ve also added two measured scores, for capital letters and for links, that rise and fall together, so “independent given the label” is plainly false for them.

A model of how messages get written should be able to use that archive, because writing a message needs no label. But how do you count words per kind when nobody tells you the kind? There’s a loop that looks obvious. It improves for one round, and then it gets worse. That’s the next lesson.

## Still hungry?

Everything below is extra: the theorem behind the two bars, measured values, the Bayesian road, the code, and some questions to test yourself.

### The fine print of the promise

::: fold The guarantee, stated exactly, and proved
**Theorem (the pseudo-count guarantee).** Let \(x_1, \dots, x_m\) be i.i.d. Bernoulli with parameter \(\theta^\star \in [0, 1]\), and let \(\hat\theta = \hat\theta_\alpha\).

(a) For every \(\alpha \ge 0\) and \(\delta \in (0, 1)\), with probability at least \(1 - \delta\), \(|\hat\theta - \theta^\star| \le \sqrt{\log(2/\delta)/(2m)} + \alpha/(m + 2\alpha)\).

(b) For every \(\alpha > 0\),
\[ \mathbb E_S\left[\Delta(\hat\theta)\right] \le \frac{m\theta^\star(1-\theta^\star) + \alpha^2}{\alpha(m + \alpha)} \le \frac{m/4 + \alpha^2}{\alpha(m + \alpha)}. \]
Tip: On average over training samples, the extra cost of the estimate with pseudo-counts stays under the first cap. The second cap is looser, but you can use it without knowing how rare the word is.
Formal: For every \(\alpha > 0\).

(c) For \(\alpha = 0\) and \(0 < \theta^\star < 1\), \(\mathbb P_S[\Delta(\hat\theta) = \infty] \ge (1 - \theta^\star)^m > 0\), so \(\mathbb E_S[\Delta(\hat\theta)] = \infty\).

With \(m = 600\), \(\delta = 0.05\) and \(\alpha = 1\), part (a) reads \(0.0554 + 0.0017 = 0.0571\). Part (b)’s first ceiling is sharper than the one on the main path, if you know how rare the word is: for “winner”, one in 500, with \(m = 200\), it’s about 0.007 nats.

*Proof of (a).* Compare \(\hat\theta\) with its own average, then the average with the truth.

::: steps
**The pull.** Since \(\mathbb E[k] = m\theta^\star\), \(\mathbb E[\hat\theta] = (m\theta^\star + \alpha)/(m + 2\alpha)\), so \(\mathbb E[\hat\theta] - \theta^\star = \alpha(1 - 2\theta^\star)/(m + 2\alpha)\). This is the **bias**, and \(|1 - 2\theta^\star| \le 1\).

Why: pseudo-counts drag the average estimate toward \(1/2\), by at most \(\alpha/(m + 2\alpha)\). For “winner” with \(m = 200\), \(\alpha = 1\): \(0.996/202 \approx 0.0049\).

**The noise.** With \(\bar x = k/m\), \(\hat\theta - \mathbb E[\hat\theta] = \frac{m}{m + 2\alpha}(\bar x - \theta^\star)\). So \(|\hat\theta - \mathbb E\hat\theta| \le |\bar x - \theta^\star|\), at most \(\sqrt{\log(2/\delta)/(2m)}\) with probability at least \(1 - \delta\).

Why: the factor is at most 1, and Hoeffding covers the plain average.

**Add them.** \(\hat\theta - \theta^\star = (\hat\theta - \mathbb E\hat\theta) + (\mathbb E\hat\theta - \theta^\star)\).

Why: the triangle inequality, \(|a + b| \le |a| + |b|\).
:::

\(\blacksquare\)

*Proof of (b).* The excess risk is a relative entropy, that is at most a squared miss over \(q(1-q)\), and pseudo-counts keep \(q(1-q)\) away from 0.

::: steps
**It’s a relative entropy.** The true risk of \(q\) is \(H + D_{\mathrm{RE}}(\theta^\star\|q)\), and of \(\theta^\star\) it’s \(H + 0\). So \(\Delta(q) = D_{\mathrm{RE}}(\theta^\star \| q)\), writing parameters for the two yes/no distributions.

Why: the split into entropy and relative entropy, folded under “How much surprise is fair?”.

**The curve.** Fix \(p = \theta^\star\) and let \(f(q) = -p\log q - (1-p)\log(1-q)\) be the true risk of \(q\), for \(0 < q < 1\). Then \(f'(q) = -\frac{p}{q} + \frac{1-p}{1-q} = \frac{q - p}{q(1-q)}\), and \(f''(q) = \frac{p}{q^2} + \frac{1-p}{(1-q)^2} \ge 0\).

Why: over a common denominator the top is \(-p(1-q) + (1-p)q = q - p\). So the risk slopes toward the truth and curves upward: it’s convex.

**The tangent.** A differentiable convex function lies above its tangent lines (lesson 12a): \(f(p) \ge f(q) + f'(q)(p - q)\). Rearranged, \(\Delta(q) = f(q) - f(p) \le f'(q)(q - p) = \frac{(q - p)^2}{q(1 - q)}\).

Why: if \(p\) is 0 or 1, \(f\) is still defined there by continuity and the same holds. For \(p = 0.3\), \(q = 0.5\): the excess is 0.082, the bound \(0.04/0.25 = 0.16\).

**The floor under \(q\).** With pseudo-counts, \(q = \hat\theta\) lies between \(a = \alpha/(m + 2\alpha)\) and \(1 - a\). There \(q(1-q) \ge a(1-a) = \alpha(m + \alpha)/(m + 2\alpha)^2\). So for **every** training sequence, \(\Delta(\hat\theta) \le (\hat\theta - \theta^\star)^2 (m + 2\alpha)^2/(\alpha(m + \alpha))\).

Why: \(t(1-t)\) is an upside-down parabola, smallest at an end of any interval.

**Split the squared miss.** Write \(\hat\theta - \theta^\star = (\hat\theta - \mathbb E\hat\theta) + (\mathbb E\hat\theta - \theta^\star)\) and square. The cross term averages to 0. So \(\mathbb E_S(\hat\theta - \theta^\star)^2\) is the variance plus the squared bias.

Why: \(\mathbb E[\hat\theta - \mathbb E\hat\theta] = 0\).

**The variance.** \(\operatorname{Var}[\hat\theta] = \operatorname{Var}[k]/(m + 2\alpha)^2 = m\theta^\star(1 - \theta^\star)/(m + 2\alpha)^2\).

Why: variances of independent draws add (lesson 4), and one coin has variance \(\mathbb E[x^2] - (\theta^\star)^2 = \theta^\star - (\theta^\star)^2\), because \(x^2 = x\) for a 0 or 1.

**Together.** The squared bias is \(\alpha^2(1 - 2\theta^\star)^2/(m + 2\alpha)^2 \le \alpha^2/(m + 2\alpha)^2\). So \(\mathbb E_S(\hat\theta - \theta^\star)^2 \le (m\theta^\star(1-\theta^\star) + \alpha^2)/(m + 2\alpha)^2\). Multiply by \((m + 2\alpha)^2/(\alpha(m + \alpha))\).

Why: that gives the first bound, and \(\theta^\star(1-\theta^\star) \le 1/4\) gives the second. For “winner” the average squared miss is at most \(1.399/202^2 \approx 0.000034\).
:::

\(\blacksquare\)

*Proof of (c).* With \(\alpha = 0\), \(\hat\theta = 0\) whenever all \(m\) observations are 0, which has probability \((1 - \theta^\star)^m\), positive because \(\theta^\star < 1\). Then the true risk has the term \(\theta^\star \log(1/0)\), infinite because \(\theta^\star > 0\). An expectation that puts positive probability on \(+\infty\) is \(+\infty\). \(\blacksquare\)
:::

::: fold All the word shares at once, and the formula behind their bar
The filter has \(2d\) word frequencies, and you want every one of them close at the same time. Lesson 2’s union bound does it. Give each a failure chance of \(\delta/(2d)\) instead of \(\delta\), and the chance that any fails is at most \(\delta\). With \(m\) labelled messages of each kind, and the share of junk known from the traffic logs, **with probability at least \(1 - \delta\), every frequency is within this distance of the truth:**

::: formula
\[ \part{gap}{|\hat\theta_{j,y} - \theta^\star_{j,y}|} \le \sqrt{\frac{\part{union}{\log(4d/\delta)}}{2m}} + \part{pull}{\frac{\alpha}{m + 2\alpha}}. \]

```python
import math
d, delta, m, a = 200, 0.05, 100, 1
<<union|union = math.log(4 * d / delta)>>
<<pull|pull = a / (m + 2 * a)>>
<<gap|bound = math.sqrt(union / (2 * m)) + pull>>
print(round(union, 2), round(pull, 4), round(bound, 4))
```

```text
9.68 0.0098 0.2298
```

- union: The price of asking about all the words. It’s \(\log(2/\delta')\) with \(\delta' = \delta/(2d)\), so the number of words sits inside a logarithm.
  Here: \(\log 16{,}000 = 9.68\), against \(\log 40 = 3.69\) for one word.
- pull: The most the pseudo-counts can drag an estimate.
  Here: \(1/102\).
- gap: How far any estimate is from its true frequency, for every word \(j\) and both kinds \(y\) together.
  Here: at most 0.23.
- all: One ceiling for all \(2d\) frequencies.
  Here: with 100 labels of each kind, 0.23. That’s a loose promise, and more labels tighten it.
:::

The price is in the word-share distance: the pull is a bias toward one half. One pseudo-count is a whisper next to hundreds of real messages. A hundred would drown a rare word’s real frequency. Too few is dangerous the other way: as \(\alpha\) shrinks toward 0, the ceiling on a word’s average extra cost grows like \(1/(4\alpha)\). You need both.
:::

::: fold Check the cost ceiling exactly, for “winner”
Add up over every possible count \(k\), weighted by how likely it is.

```python
import math
def D(p, q):
    if q in (0, 1):
        return math.inf
    return (p * math.log(p / q)
            + (1 - p) * math.log((1 - p) / (1 - q)))
def expected_excess(p, m, a):
    w = [math.comb(m, k) * p**k * (1 - p)**(m - k)
         for k in range(m + 1)]
    return sum(w[k] * D(p, (k + a) / (m + 2 * a))
               for k in range(m + 1) if w[k] > 0)
p, m = 0.002, 200
for a in (0, 1):
    top = m * p * (1 - p) + a * a
    bound = top / (a * (m + a)) if a else math.inf
    print(a, round(expected_excess(p, m, a), 4), round(bound, 4))
```

It prints:

```text
0 inf inf
1 0.0026 0.007
```

No pseudo-counts, infinite risk. One each way, 0.0026 nats on average, safely under the bound of 0.007.
:::

::: fold The first ceiling as a line of code
```python
m, a = 200, 1
print(round((m / 4 + a * a) / (a * (m + a)), 4))
```

It prints:

```text
0.2537
```
:::

### Lengths aren’t words

The mail room also records numbers, such as a message’s **length score**, the natural logarithm of its number of characters. Maximum likelihood works on those too, with one change.

::: fold Densities and the bell curve: maximum likelihood for measured values
A score equals 3.1 exactly, to all decimals, with probability 0, so “the probability of the data” is 0 under every parameter. Use a **density** instead: a nonnegative function \(p\) whose area over an interval is the chance of landing there. Near \(x\), a tiny interval of width \(w\) has probability about \(p(x) \cdot w\). The log-likelihood of an i.i.d. sample \(S = (x_1, \dots, x_m)\) becomes \(L(S; \theta) = \log \prod_i P_\theta(x_i) = \sum_i \log P_\theta(x_i)\), and the MLE is again a maximizer. We write \(P_\theta[x]\) for a probability or a density alike.

The usual model for values that gather around a middle is the **Gaussian**, or normal, distribution, with \(\theta = (\mu, \sigma)\).

::: formula
\[ \part{dens}{P_\theta(x)} = \part{area}{\frac{1}{\sigma\sqrt{2\pi}}} \exp\left(-\frac{\part{dist}{(x - \mu)^2}}{\part{width}{2\sigma^2}}\right). \]

```python
import math
x, mu, sigma = 3.0, 3.0, 1.0
<<dist|dist = (x - mu)**2>>
<<width|width = 2 * sigma**2>>
<<area|c = 1 / (sigma * math.sqrt(2 * math.pi))>>
<<dens|print(round(c * math.exp(-dist / width), 3))>>
```

```text
0.399
```

- dist: The squared distance from the centre \(\mu\) (mu).
  Here: 0, we’re at the centre.
- width: \(\sigma\) (sigma) is the width, the standard deviation, and \(\sigma^2\) the variance. Dividing measures the distance in widths.
  Here: 2.
- area: The constant that makes the area under the curve equal 1.
  Here: about 0.399.
- dens: The density at \(x\). \(\exp(u)\) is \(e^u\).
  Here: 0.399, the top of the bell.
- all: A bell centred at \(\mu\), falling off with the squared distance.
  Here: the peak for \(\sigma = 1\).
:::

Add up the logs over the sample.

::: formula
\[ \part{ll}{L(S; \mu, \sigma)} = \part{fit}{-\frac{1}{2\sigma^2}\sum_{i=1}^{m} (x_i - \mu)^2} \part{wide}{- m\log\left(\sigma\sqrt{2\pi}\right)}. \]

```python
import math
xs = [3.1, 2.4, 4.0, 3.5, 2.0]
mu, sigma = 3, 1
<<fit|fit = -sum((x - mu)**2 for x in xs) / (2 * sigma**2)>>
<<wide|wide = -len(xs) * math.log(sigma * math.sqrt(2 * math.pi))>>
<<ll|print(round(fit + wide, 3))>>
```

```text
-5.905
```

- fit: A penalty for points far from the centre.
  Here: \(-1.31\).
- wide: A penalty for a wide bell, one copy of the constant per point.
  Here: \(-4.595\).
- ll: The log-likelihood of this bell.
  Here: \(-5.905\).
- all: A bell explains the data well when the points are near its centre and it’s no wider than needed.
  Here: five keep messages’ length scores.
:::

**Proposition (the Gaussian MLE).** If not all \(x_i\) are equal, the maximum likelihood estimates are the sample mean and the root of the average squared deviation.

::: formula
\[ \part{mu}{\hat\mu = \frac1m \sum_{i=1}^{m} x_i}, \qquad \part{sigma}{\hat\sigma = \sqrt{\frac1m \sum_{i=1}^{m} (x_i - \hat\mu)^2}}. \]

```python
import math
xs = [3.1, 2.4, 4.0, 3.5, 2.0]
<<mu|mu = sum(xs) / len(xs)>>
<<sigma|s = math.sqrt(sum((x - mu)**2 for x in xs) / len(xs))>>
print(mu, round(s, 3))
def L(a, b):
    return (-sum((x - a)**2 for x in xs) / (2 * b * b)
            - len(xs) * math.log(b * math.sqrt(2 * math.pi)))
best = max((L(mu + i / 100, s + j / 100), i, j)
           for i in range(-20, 21) for j in range(-20, 21))
print(round(best[0], 3), best[1:])
```

```text
3.0 0.724
-5.479 (0, 0)
```

- mu: The plain average.
  Here: \(15/5 = 3\).
- sigma: The typical distance from that average.
  Here: \(\hat\sigma^2 = 2.62/5 = 0.524\).
- all: Put the centre at the average and the width at the typical distance.
  Here: nudging either one by up to 0.2 only lowers the log-likelihood.
:::

*Proof.* First the centre, for any fixed width, then the width.

::: steps
**Split the distance.** Write \(x_i - \mu = (x_i - \hat\mu) + (\hat\mu - \mu)\) and square:
\[ \begin{aligned} \sum_{i} (x_i - \mu)^2 &= \sum_{i} (x_i - \hat\mu)^2 + m(\hat\mu - \mu)^2 \\ &\quad + 2(\hat\mu - \mu)\sum_{i}(x_i - \hat\mu). \end{aligned} \]
Tip: The squared distances to any centre split into the squared distances to the average, a part for how far the centre is from the average, and a mixed part.

Why: only the first term of \(L\) depends on \(\mu\), so this sum is what to shrink.

**The centre.** The last sum is \(\sum_i x_i - m\hat\mu = 0\). So the total squared distance to \(\mu\) is that to the average plus \(m\) gaps squared, smallest exactly at \(\mu = \hat\mu\).

Why: by the definition of \(\hat\mu\). With the five scores and \(\mu = 3.5\): \(2.62 + 5 \cdot 0.25 = 3.87\).

**The width.** Put \(\mu = \hat\mu\), and let \(A = \sum_i (x_i - \hat\mu)^2 > 0\). As a function of \(\sigma > 0\), \(L\) is \(g(\sigma) = -A/(2\sigma^2) - m\log\sigma - m\log\sqrt{2\pi}\), and \(g'(\sigma) = A/\sigma^3 - m/\sigma = (A - m\sigma^2)/\sigma^3\).

Why: \(A > 0\) because not all \(x_i\) are equal.

**The peak.** The slope is positive while \(\sigma^2 < A/m\) and negative after, so the maximum is at \(\sigma^2 = A/m = \hat\sigma^2\).

Why: up, then down.
:::

\(\blacksquare\)

Why “not all equal”? If every \(x_i\) is the same, \(A = 0\), and \(g\) grows without limit as \(\sigma \to 0\): an infinitely thin bell on a single point, and no maximum. It’s the measured cousin of the zero-probability bug.

The centre estimate is unbiased. The width is not: on average \(\hat\sigma^2\) comes out a little small. Problem 1 below asks you to prove it.
:::

::: fold How well does a fitted bell do on fresh mail?
Here maximum likelihood behaves beautifully. Suppose length scores really are Gaussian with width 1 and unknown centre \(\mu^\star\), and write \(\ell(\mu, x) = -\log P_\mu(x)\). What does using \(\hat\mu\) cost on a fresh score \(x\), drawn from \(N(\mu^\star, 1)\), the Gaussian with that centre and width?

::: formula
\[ \part{excess}{\mathbb E_{x}\left[\ell(\hat\mu, x) - \ell(\mu^\star, x)\right]} = \part{half}{\tfrac12(\hat\mu - \mu^\star)^2}. \]

```python
import random
rng, mu_star, mu_hat = random.Random(1), 3.0, 3.2
xs = [rng.gauss(mu_star, 1) for _ in range(200000)]
<<excess|extra = sum(0.5 * (x - mu_hat)**2
            - 0.5 * (x - mu_star)**2 for x in xs) / len(xs)>>
print(round(extra, 2), round(<<half|0.5 * (mu_hat - mu_star)**2>>, 2))
```

```text
0.02 0.02
```

- excess: The extra log loss of the estimate, averaged over fresh scores. \(\hat\mu\) is held fixed: it came from the training sequence, independent of \(x\).
  Here: estimated from 200,000 draws.
- half: Half the squared miss.
  Here: \(\tfrac12 \cdot 0.2^2 = 0.02\).
- all: A centre that’s off by some amount costs half the square of that amount.
  Here: both give 0.02.
:::

*Proof.* The constants \(1/\sqrt{2\pi}\) cancel, so the difference is \(-\tfrac12 (x - \mu^\star)^2 + \tfrac12 (x - \hat\mu)^2\). Expand: the \(x^2\) terms cancel, leaving \(x(\mu^\star - \hat\mu) + \tfrac12\hat\mu^2 - \tfrac12(\mu^\star)^2\). Only \(x\) is random and \(\mathbb E[x] = \mu^\star\), which gives \(\tfrac12\hat\mu^2 - \hat\mu\mu^\star + \tfrac12(\mu^\star)^2 = \tfrac12(\hat\mu - \mu^\star)^2\). \(\blacksquare\)

Now average over training sequences. \(\hat\mu\) is an average of \(m\) independent scores of variance 1, so its variance is \(1/m\) (lesson 4). It’s unbiased, so that variance is \(\mathbb E[(\hat\mu - \mu^\star)^2]\), and **the expected excess risk is exactly \(1/(2m)\).** Chebyshev’s inequality says a variable is at least \(a\) from its mean with probability at most its variance over \(a^2\). With \(a^2 = 1/(m\delta)\): \(\mathbb P[(\hat\mu - \mu^\star)^2 \ge 1/(m\delta)] \le \delta\). So with probability at least \(1 - \delta\) the excess is below \(1/(2m\delta)\).

```python
import random
rng, mu_star, m, runs = random.Random(1), 3.0, 10, 20000
total = 0.0
for _ in range(runs):
    mu_hat = sum(rng.gauss(mu_star, 1) for _ in range(m)) / m
    total += 0.5 * (mu_hat - mu_star)**2
print(round(total / runs, 3), 1 / (2 * m))
```

It prints:

```text
0.051 0.05
```

Twenty thousand simulated training sequences of ten messages land on \(1/(2m)\).
:::

### A second road: the Bayesian one

Add-one has another justification, from a different idea of what a parameter is. So far \(\theta\) was a fixed number we don’t know, the **frequentist** view. A **Bayesian** says: if you’re unsure about \(\theta\), describe the doubt with probabilities too.

::: fold Prior, posterior, and why a Bayesian says add one
Before any data, you choose a **prior distribution** \(\mathbb P[\theta]\): how plausible you find each value. The **uniform prior** says every value from 0 to 1 is equally plausible, with density 1. Then nature draws \(\theta\) from the prior, and observations \(X\) from \(\theta\), with \(\mathbb P[X = x \mid \theta] = \theta^x(1-\theta)^{1-x}\). Before any data, the chance of \(x\) is the model’s chance averaged over the prior.

::: formula
\[ \part{marg}{\mathbb P[X = x]} = \part{avg}{\int_0^1} \part{prior}{\mathbb P[\theta]}\, \part{model}{\mathbb P[X = x \mid \theta]}\,d\theta. \]

```python
n = 1000
grid = [(i + 0.5) / n for i in range(n)]
x = 1
<<prior|prior = lambda th: 1.0>>
<<model|model = lambda th: th**x * (1 - th)**(1 - x)>>
<<marg|p>> = <<avg|sum(prior(t) * model(t) for t in grid) / n>>
print(round(p, 3))
```

```text
0.5
```

- prior: How dense the prior is at \(\theta\). For a parameter with only a few possible values, it’s a probability, and the integral is a sum.
  Here: 1 everywhere.
- model: The chance of \(x\) if the parameter is \(\theta\). Times the prior, it’s the chance of “parameter \(\theta\) and observation \(x\)”.
  Here: \(\theta\) itself, for \(x = 1\).
- avg: The integral is the area under the curve. The code adds 1,000 thin slices.
  Here: the area under a diagonal line.
- marg: The chance of \(x\) with \(\theta\) unknown.
  Here: \(1/2\).
- all: The model’s answer, averaged over how plausible each parameter is.
  Here: 0.5.
:::

Here’s the twist. For a frequentist, the training sequence and a fresh observation are independent. For a Bayesian they aren’t, because both come from the same unknown \(\theta\): many 0s make a small \(\theta\) more plausible, so the next one is likelier to be 0. They’re independent only **given** \(\theta\). So the **predictive probability** of the next observation averages the model over the **posterior** \(\mathbb P[\theta \mid S]\), the plausibility after seeing \(S\).

::: formula
\[ \part{pred}{\mathbb P[X = x \mid S]} = \part{avg}{\sum_\theta} \part{model}{\mathbb P[X = x \mid \theta]}\,\part{post}{\mathbb P[\theta \mid S]}. \]

```python
thetas = [0.25, 0.75]          # only two possible worlds
weight = {t: (1 - t)**4 for t in thetas}   # saw four 0s
total = sum(weight.values())
<<post|post = {t: w / total for t, w in weight.items()}>>
<<pred|p>> = <<avg|sum(<<model|t>> * post[t] for t in thetas)>>
print(round(p, 3))
```

```text
0.256
```

- post: How plausible each world is after the data.
  Here: after four 0s, the world with \(\theta = 0.25\) has almost all of it.
- model: The model’s chance of a 1 in that world. Given \(\theta\), the past adds nothing, so \(\mathbb P[X = x \mid \theta, S] = \mathbb P[X = x \mid \theta]\).
  Here: 0.25 or 0.75.
- avg: Add over the possible parameters (an integral when \(\theta\) is continuous). This is the law of total probability.
  Here: two terms.
- pred: The chance of the next observation, knowing \(S\).
  Here: 0.256.
- all: The model’s prediction, averaged over how plausible each parameter is after the data.
  Here: near 0.25, since the data favored that world.
:::

The posterior comes from Bayes’ rule, the same one Ines used for labels, now for parameters.

::: formula
\[ \part{post}{\mathbb P[\theta \mid S]} = \frac{1}{\part{total}{\mathbb P[S]}}\,\part{lik}{\prod_{i=1}^{m}\mathbb P[X = x_i \mid \theta]}\;\part{prior}{\mathbb P[\theta]}. \]

```python
import math
S = [0, 0, 0, 0]
def upto(th):
    <<lik|lik = math.prod(th if x else 1 - th for x in S)>>
    <<prior|return lik * 1.0>>
<<total|Z = sum(upto((i + .5) / 1000) for i in range(1000)) / 1000>>
<<post|print(round(upto(0.1) / Z, 2), round(upto(0.5) / Z, 2))>>
```

```text
3.28 0.31
```

- lik: The likelihood, a product because the observations are independent given \(\theta\).
  Here: \((1 - \theta)^4\) for a word in none of four messages.
- prior: Times how plausible \(\theta\) was before.
  Here: 1.
- total: \(\mathbb P[S]\), the chance of the data averaged over the prior. It has no \(\theta\), it only rescales the posterior to total 1.
  Here: \(1/5\).
- post: How plausible \(\theta\) is now.
  Here: 0.1 is about 10.5 times as plausible as 0.5.
- all: Prior times likelihood, rescaled.
  Here: `3.28 0.31`.
:::

Now the payoff.

**Proposition (Laplace’s rule from a uniform prior).** Under the uniform prior, with \(k\) ones among \(m\), \(\mathbb P[X = 1 \mid S] = \dfrac{k + 1}{m + 2}\).

*Proof.* Put the last two formulas together with \(\mathbb P[\theta] = 1\):
\[ \begin{aligned} \mathbb P[X = 1 \mid S] &= \frac{\int_0^1 \theta \cdot \theta^k(1-\theta)^{m-k}\,d\theta}{\int_0^1 \theta^k(1-\theta)^{m-k}\,d\theta} \\ &= \frac{I(k + 1, m - k)}{I(k, m - k)}, \end{aligned} \]
Tip: The chance that the next one is a 1 is the average of all the values the coin’s bias could have, where values that explain the data better count more.
Formal: Uniform prior, \(k\) ones among \(m\).
where \(I(a, b) = \int_0^1 \theta^a(1 - \theta)^b\,d\theta\), and the denominator is \(\mathbb P[S]\). The prediction is the likelihood-weighted average of \(\theta\). So we need \(I\).

::: steps
**The claim.** \(I(a, b) = \dfrac{a!\,b!}{(a + b + 1)!}\), where \(n! = 1 \cdot 2 \cdots n\) and \(0! = 1\).

Why: check small cases. \(I(0, 0) = 1\), the unit square, and \(I(1, 1) = 1/6 = 1 \cdot 1/3!\).

**By parts.** \(\int_0^1 u\,dv = [uv]_0^1 - \int_0^1 v\,du\), where \([uv]_0^1\) is \(uv\) at 1 minus at 0. Take \(u = (1 - \theta)^b\) and \(dv = \theta^a d\theta\), so \(v = \theta^{a+1}/(a + 1)\). For \(b \ge 1\):
\[ \begin{aligned} I(a, b) &= \left[\frac{\theta^{a+1}}{a+1}(1-\theta)^b\right]_0^1 + \frac{b}{a + 1} I(a + 1, b - 1) \\ &= \frac{b}{a+1}\,I(a + 1, b - 1). \end{aligned} \]
Tip: Integrating by parts trades one power of \(1 - \theta\) for one more power of \(\theta\), with a factor in front. The edge term drops out because it is zero at both ends.
Formal: For \(b \ge 1\).

Why: it’s the product rule, integrated, and the bracket is 0 at both ends. Each step moves one power from \(1-\theta\) to \(\theta\).

**Repeat \(b\) times.** \(I(a, b) = \frac{b}{a+1}\cdot\frac{b-1}{a+2}\cdots\frac{1}{a+b}\,I(a + b, 0)\).

Why: until no power of \(1-\theta\) is left.

**Collect.** The tops multiply to \(b!\), the bottoms to \((a+b)!/a!\), and \(I(a+b, 0) = 1/(a+b+1)\). So the claim holds.

Why: the last integral is that of a pure power.

**Divide.** \(\dfrac{I(k+1, m-k)}{I(k, m-k)} = \dfrac{(k+1)!\,(m-k)!}{(m+2)!}\cdot\dfrac{(m+1)!}{k!\,(m-k)!} = \dfrac{k+1}{m+2}\).

Why: almost everything cancels.
:::

\(\blacksquare\)

That’s add-one, exactly. A word never seen in 200 junk messages gets \(1/202 \approx 0.00495\), not 0. The prior pulls the prediction toward its own average, \(1/2\), and data overwhelms it as \(m\) grows.

```python
import math
def I(a, b, n=100000):
    h = 1 / n
    return sum(((i + .5) * h)**a * (1 - (i + .5) * h)**b
               for i in range(n)) * h
print(round(I(1, 1), 5), round(1 / math.factorial(3), 5))
k, m = 0, 200
print(round(I(k + 1, m - k) / I(k, m - k), 5),
      round((k + 1) / (m + 2), 5))
```

It prints:

```text
0.16667 0.16667
0.00495 0.00495
```

A numerical integral, 100,000 thin slices, agrees with the formula.
:::

::: fold The shortcut: maximum a posteriori
Integrals like these rarely come out so neatly. A popular shortcut keeps one parameter, the one the posterior likes best: **maximum a posteriori**, or MAP.

::: formula
\[ \part{map}{\hat\theta_{\mathrm{MAP}}} \in \part{pick}{\operatorname*{argmax}_\theta} \left(\part{lik}{\log \mathbb P[S \mid \theta]} + \part{prior}{\log \mathbb P[\theta]}\right). \]

```python
import math
def score(th, k, m):
    <<lik|lik = k * math.log(th) + (m - k) * math.log(1 - th)>>
    <<prior|prior = math.log(1.6 if th >= 0.5 else 0.4)>>
    return lik + prior
grid = [i / 1000 for i in range(1, 1000)]
for k, m in ((3, 10), (30, 100)):
    <<map|best>> = <<pick|max(grid, key=lambda t: score(t, k, m))>>
    print(k, m, best)
```

```text
3 10 0.5
30 100 0.3
```

- lik: How well \(\theta\) fits the data.
  Here: 3 junk messages of 10.
- prior: A bonus for the values you believed in. The security team thinks junk is more than half of all mail, so their prior on the junk share has density 1.6 from 0.5 up and 0.4 below (total area 1).
  Here: four times as dense on the upper half.
- pick: Take the best \(\theta\). \(\mathbb P[S]\) has no \(\theta\), so we drop it, and logs keep the winner.
  Here: a grid of 999 values.
- map: The MAP estimate.
  Here: 0.5 from ten messages, though maximum likelihood says 0.3. With a hundred, the data wins.
- all: Maximum likelihood plus a bonus from the prior: a regularizer once more.
  Here: with a uniform prior the bonus is constant, and MAP is plain maximum likelihood.
:::
:::

[[diagram:bayes]]

### Naive Bayes as code

Training only counts. Prediction adds logarithms, so that 200 small factors don’t round to 0.

::: fold The algorithm, its cost, and a build-it challenge
```
NaiveBayesTrain(S, d, α):
  for y in {0, 1}:
    m_y ← number of examples in S with label y
    for j = 1..d:
      k ← number of examples with label y and x_j = 1
      θ[j, y] ← (k + α) / (m_y + 2α)
  return θ

NaiveBayesPredict(θ, π, x):
  for y in {0, 1}:
    s[y] ← log(π_y)
    for j = 1..d:
      s[y] ← s[y] + log(θ[j, y]) if x_j = 1
                    else log(1 − θ[j, y])
  return 1 if s[1] > s[0] else 0
```

Here \(\pi_1 = \mathbb P[Y = 1]\) and \(\pi_0 = 1 - \pi_1\) are the shares of the two kinds, known or counted. For the probability of junk instead of the label, take \(1/(1 + e^{s[0] - s[1]})\), which is Bayes’ rule divided through by its top.

**Training** reads every feature of every example once: \(O(md)\) time, and \(O(d)\) space for the \(2d\) counts. **Prediction** is \(O(d)\) per message. A message holds few dictionary words, so you can do better: compute \(B_y = \sum_j \log(1 - \theta_{j,y})\) once, then for each word present add \(\log\theta_{j,y} - \log(1 - \theta_{j,y})\). The time is then the number of words in the message. And with \(\alpha > 0\) every logarithm is finite, so the crash is impossible by construction. There’s no gradient, no iteration, nothing to converge: that’s the computational case for generative models.

Build it with the standard library.

```python
import math

W = ["free", "prize", "click", "invoice",
     "meeting", "lunch", "winner"]
S = [({"free", "prize", "click"}, 1), ({"free", "click"}, 1),
     ({"prize", "click"}, 1), ({"free", "prize"}, 1),
     ({"meeting", "lunch"}, 0), ({"invoice", "meeting"}, 0),
     ({"lunch", "click"}, 0), ({"free", "lunch", "meeting"}, 0)]

def train(S, words, alpha): ...
def junk_probability(theta, prior, x, words): ...

if __name__ == "__main__":
    theta = train(S, W, 1)
    assert theta[("winner", 1)] == 1 / 6
    assert theta[("free", 0)] == 2 / 6
    p = junk_probability(theta, 0.5, {"winner", "click"}, W)
    assert round(p, 3) == 0.758
    p = junk_probability(theta, 0.5, {"lunch", "meeting"}, W)
    assert round(p, 3) == 0.008
    theta0 = train(S, W, 0)
    p = junk_probability(theta0, 0.5, {"free", "click"}, W)
    assert round(p, 3) == 0.98
```

1. Write `train`, returning a dictionary keyed by `(word, label)`, and `junk_probability`, working in logarithms and returning \(\mathbb P[Y = 1 \mid x]\).
2. With `alpha = 0`, what should `junk_probability` do on “winner, click”? Raise a clear error? Return `None`? Write down why each choice is worse than smoothing.
3. Rebuild the lab’s 200-word world: word \(j\) (from 0), with rank \(r = j + 1\), has frequency \(0.6\,r^{-0.8}\) in junk and \(0.15\,r^{-0.8}\) in keep when \(j\) is even, the other way round when odd. Measure how often maximum likelihood crashes for \(m = 10, 30, 100, 300, 1000\) messages per kind.
4. Add the sparse prediction trick and check it gives the same probabilities.

:::

::: fold One answer to step 2 of the challenge
An error stops the mail: the message still isn’t filed. `None` pushes the problem onto whoever calls you, who now needs a rule for it, usually a worse one. And neither does anything about the certain answers, the 0s and 1s that come from a word unseen in one pile. Smoothing removes both at the source.
:::

::: fold The lab’s two certificates as one program
```python
import math
d, delta = 200, 0.05
def shares(m, a):
    return math.sqrt(math.log(4 * d / delta) / (2 * m)) \
        + a / (m + 2 * a)
def excess(m, a):
    return math.inf if a == 0 else (m / 4 + a * a) / (a * (m + a))
for m, a in ((600, 0), (600, 0.5), (600, 1), (400, 1), (600, 20)):
    print(m, a, round(shares(m, a), 4), round(excess(m, a), 4))
```

It prints:

```text
600 0 0.0898 inf
600 0.5 0.0906 0.5004
600 1 0.0915 0.2512
400 1 0.1125 0.2519
600 20 0.1211 0.0444
```

The first number is how far any word share may be from the truth (target 0.1), the second the ceiling on a word’s average extra cost (target 0.4). Plain counts keep the shares close and have no ceiling on unseen words. Half a pseudo-count isn’t enough. Too few labels break the first certificate, and so do too many pseudo-counts.
:::

### What people get wrong

::: questions
**Isn’t a probability of 0 just a very small probability?** In a product it’s a veto, and in a logarithm it’s minus infinity. For a rare word, maximum likelihood produces one with probability at least one half when the data is scarce enough, and the true risk is then infinite.

**Isn’t smoothing a hack that makes the numbers look nicer?** It’s regularized maximum likelihood, and add-one is a Bayesian’s prediction under a uniform prior. It comes with a theorem.

**Aren’t more pseudo-counts always safer?** Up to a point they lower the ceiling on a word’s average extra cost. Then they raise it again, and they always pull every estimate toward one half. With 600 labels per kind, 20 pseudo-counts break the word-share certificate of the fix.

**Does naive Bayes assume the words are independent?** Only **given the label**. “free” and “prize” go together across all mail, because both are common in junk. The assumption is that, within junk, one doesn’t make the other likelier. That’s usually still false, and naive Bayes often works anyway, because a classifier only needs the right side to win, not the right probabilities.

**Is maximum likelihood a different principle from ERM?** It’s ERM with the log loss. So it can overfit, and a regularizer helps.
:::

### Concept check

Write your answers down, with your reasons, before you open them.

1. The word “unsubscribe” appears in every one of the 300 junk messages your users labelled. What’s its maximum likelihood estimate in junk, and what happens to Ines’s filter on a junk message without it? What does add-one estimate instead? Which parts of the pseudo-count theorem cover this word, and does it matter whether its true frequency is near 0 or near 1?

::: fold Check your answer to question 1
The estimate is \(300/300 = 1\), so the factor for a missing “unsubscribe” is \(1 - 1 = 0\). A junk message without it gets junk probability exactly 0, or crashes the filter if keep’s side is 0 too. Add-one gives \(301/302 \approx 0.9967\). Parts (a) and (b) hold for every true frequency from 0 to 1, and part (c) says plain counting has infinite average cost whenever it’s strictly between. The theorem doesn’t care which end is near: swap 0 and 1 (that is, \(x\) with \(1 - x\) and \(\theta\) with \(1 - \theta\)) and nothing changes. Its ceiling rests on \(q(1-q)\), which collapses at either end, and pseudo-counts guard both.
:::

2. A word appears in junk with true frequency \(\theta^\star = 0.001\). (a) Up to what \(m\) does the rare-word result promise that maximum likelihood has infinite true risk with probability at least one half? (b) With \(m = 1{,}000\) and add-one, what’s the ceiling on the expected excess risk? (c) With \(m = 1{,}000\) and \(\delta = 0.05\), how far can the add-one estimate be from \(\theta^\star\), by part (a) of the theorem, and why is that so much more than the bias?

::: fold Check your answer to question 2
(a) \(m \le \log 2/0.002 \approx 346.6\), so up to 346. (b) \((1000 \cdot 0.001 \cdot 0.999 + 1)/1001 \approx 0.0020\) nats. (c) \(\sqrt{\log 40/2000} + 1/1002 \approx 0.0429 + 0.0010 = 0.0439\). The bias is at most 0.001. The rest is Hoeffding, which only knows that each observation lies between 0 and 1, not that this word’s variance is tiny.
:::

### Problems

**Problem 1 (a biased width).** Let \(x_1, \dots, x_m\) be i.i.d. Gaussian with centre \(\mu\) and variance \(\sigma^2\), and \(\hat\sigma^2 = \frac1m\sum_i(x_i - \hat\mu)^2\). Prove that \(\mathbb E[\hat\sigma^2] = \frac{m-1}{m}\sigma^2\), so the estimator is biased, and find a multiple of \(\hat\sigma^2\) that is unbiased. Try it before you open anything.

::: fold A hint
Split each \(x_i - \mu\) through \(\hat\mu\), as in the proof of the Gaussian MLE, then take expectations. What is the variance of \(\hat\mu\)?
:::

::: fold Solution to problem 1
The split, with the true \(\mu\) as the centre, says \(\sum_i (x_i - \hat\mu)^2 = \sum_i (x_i - \mu)^2 - m(\hat\mu - \mu)^2\). Take expectations. Each \(\mathbb E[(x_i - \mu)^2]\) is \(\sigma^2\), and \(\mathbb E[(\hat\mu - \mu)^2] = \operatorname{Var}[\hat\mu] = \sigma^2/m\) (lesson 4). So the sum averages to \(m\sigma^2 - \sigma^2\), and \(\mathbb E[\hat\sigma^2] = \frac{m-1}{m}\sigma^2\). For \(m \ge 2\), the unbiased multiple is \(\frac{m}{m-1}\hat\sigma^2\), which divides by \(m - 1\) instead of \(m\). \(\blacksquare\)
:::
