# Online Regret

## Nobody is perfect, keep up anyway

[Lesson 21a](../../21a-online-mistake-bounds/3-page/3-page.html) ended with a filter that shipped with a proved mistake bound, and with a Wednesday. Message 0110, the design newsletter, comes back. Finance reports it as junk. An hour later design receives the very same message and keeps it.

Let’s replay that Wednesday on the smallest class we have. A message is four bits FLUN (says “FREE”, has a link, unknown sender, sent at night), and our four rules are \(\mathcal H_1 = \{h_F, h_L, h_U, h_N\}\): \(h_F\) says junk exactly when the F bit is 1, and so on. So 0110 has a link and an unknown sender, no “FREE”, and it arrived in daylight. The learner is **Halving**: the rules that have agreed with every label so far (the **version space**) vote, and a tie goes to junk.

By the time the newsletter shows up, only \(h_N\), “junk if it was sent at night”, is still standing. It says keep. Finance says junk.

::: guess
Design now keeps the same newsletter, and more ordinary mail follows. What does Halving do for the rest of the week?

- It carries on with \(h_N\), which was almost always right: \(h_N\) disagreed with finance’s label, so Halving already threw it out.
+ It calls everything junk: Yes. Nobody is left to vote, zero against zero is a tie, and ties go to junk.
- It stops and asks for help: It can’t. The rule was “a tie goes to junk”, and an empty vote is a tie.

---

Here’s the week, ten rounds of it. “Left” is who survives the round, and a dash means nobody.

| round | message | Halving says | label | left |
|---|---|---|---|---|
| 1 | 1100 | junk | keep | U, N |
| 2 | 0010 | junk | keep | N |
| 3, 4 | 1111, 0001 | junk, junk | junk, junk | N |
| 5 | 0110, finance | keep | **junk** | - |
| 6 | 0110, design | **junk** | keep | - |
| 7, 8, 9 | three daytime messages | **junk** | keep | - |
| 10 | 1001 | junk | junk | - |

Seven mistakes in ten rounds, against a proved bound of two. And it will go on: every keep message for the rest of time lands in the junk folder.
:::

::: /guess

The proof didn’t lie. It promised at most two mistakes on mail that some rule in \(\mathcal H_1\) labels perfectly. This week no rule does, and no rule in *any* class could: a function can’t call one message junk on Monday and keep on Tuesday. Real mail is like this all the time.

So here’s the bug. Every online promise you own rests on a perfect rule, and the mail room will never have one. With a fixed pile of labelled mail you already know how to live without one: [lesson 3](../../03-a-formal-learning-model/3-page/3-page.html)’s agnostic learning asks you to do nearly as well as the best rule. **What can a filter promise online, when the best rule makes mistakes too, and the adversary can still study every answer you’ve given?**

::: fold Run the week yourself, and see how SOA and Consistent cope
```python
H = "FLUN"
h = lambda name, x: int(x[H.index(name)])
halving = lambda V, x: int(2 * sum(h(n, x) for n in V)
                           >= len(V))
week = [("1100", 0), ("0010", 0), ("1111", 1), ("0001", 1),
        ("0110", 1), ("0110", 0), ("0100", 0), ("1000", 0),
        ("0010", 0), ("1001", 1)]
V, M = set(H), 0
for x, y in week:
    p = halving(V, x)
    M += p != y
    V = {n for n in V if h(n, x) == y}
    print(x, p, y, "".join(sorted(V, key=H.index)) or "-")
print(M, "mistakes")
```

It prints ten rows (message, prediction, label, who is left), from `1100 1 0 UN` through `0110 0 1 -` and `0110 1 0 -`, then `7 mistakes`.

The other learners of lesson 21a fare no better. **SOA** compares two empty sides, both of Littlestone dimension \(-1\), calls it a tie and says junk. **Consistent** has no survivor to follow at all, so it crashes.
:::

::: fold The words from lesson 21a, one line each
- **The round.** On round \(t\) a message \(x_t\) arrives, the learner announces a **prediction** \(p_t\) (1 for junk, 0 for keep), the true label \(y_t\) is revealed, and the learner may update. \(T\) is the number of rounds, and \([T] = \{1, \dots, T\}\) is the set of round numbers. A **mistake** is a round with \(p_t \neq y_t\).
- **The adversary** chooses each message and, after seeing your prediction, its label. Its **opening trick**: wait for the prediction and declare the opposite, which wins every round when nothing restricts it.
- **Realizability and the mistake bound.** A sequence is realizable by a class \(\mathcal H\) when some \(h^\star \in \mathcal H\) has \(y_t = h^\star(x_t)\) on every round. The mistake bound \(M_A(\mathcal H)\) is the most mistakes any adversary can force on learner \(A\) with realizable sequences. It’s a \(\sup\), the largest value, allowed to be infinite.
- **The version space** \(V_t\) holds the rules that agree with every label of rounds \(1, \dots, t - 1\). For a message \(x\) and a label \(r\), \(V^{(r)} = \{h \in V : h(x) = r\}\) is the part that says \(r\) on \(x\). The superscript names a label, not a power.
- **The Littlestone dimension** \(\mathrm{Ldim}(\mathcal H)\) is the depth of the deepest **shattered tree**: a complete binary tree of messages (left after label 0, right after label 1) in which every path of labels is followed by some rule. The empty class gets \(-1\).
- **The tree lower bound.** Every deterministic online learner can be forced into \(\mathrm{Ldim}(\mathcal H)\) mistakes: the adversary walks a shattered tree and always declares the opposite.
- **SOA** splits the version space by what it says on \(x_t\), predicts with the side of larger Littlestone dimension (ties go to 1), and keeps the side the label confirms. It makes at most \(\mathrm{Ldim}(\mathcal H)\) mistakes, so \(\mathcal H\) is online learnable exactly when \(\mathrm{Ldim}(\mathcal H) < \infty\).
- **Three classes.** \(\mathcal H_1\) has dimension 2. The **rogue sender** class (a message is just its sender, and \(h_j\) says junk exactly when the sender is \(j\)) has dimension 1 however many senders there are. **Thresholds** \(h_\theta(x) = \mathbb 1[x > \theta]\) on a score in \([0, 1]\) (the indicator \(\mathbb 1[\cdot]\) is 1 when the statement inside is true, and 0 when not) have VC dimension 1 but Littlestone dimension \(\infty\): the adversary plays binary search.
:::

## Stop counting mistakes, start counting regret

If no rule is perfect, “few mistakes” is too much to ask. Some weeks are just messy, and nobody does well on them. Here’s a fairer grade.

Suppose that after 1,000 messages your filter has made 130 mistakes. You look back, try every rule in your class on those same messages, and find that the best one would have made 100. You’re sorry about 30 mistakes. That 30 is your **regret**: not how often you were wrong, but how much more often than the best rule you *could* have followed from the start.

::: pencil
Back to the newsletter week. How many of the ten messages does each of the four rules get wrong? And how far behind the best one did Halving end?

:::: answer Check your answer
\(h_F\) gets 4 wrong, \(h_L\) 5, \(h_U\) 5, and \(h_N\) only 1 (finance’s newsletter). Halving made 7, so its regret on this week is \(7 - 1 = 6\). And the gap grows by one with every daytime keep message that follows.
::::
:::

A learner can only be proud of a promise that covers every week, so we take the worst one. In the formula, \(|p_t - y_t|\) is 1 when you’re wrong and 0 when you’re right. So one sum counts your mistakes, the other the rule’s, and regret is the difference, on the worst mail.

**Definition (regret).** For an online learner \(A\), a hypothesis \(h\) and a number of rounds \(T\),

::: formula
\[ \begin{aligned} &\mathrm{Regret}_A(h, T) = \\ &\quad \part{sup}{\sup_{(x_1, y_1), \dots, (x_T, y_T)}} \part{diff}{\Big[} \part{mine}{\sum_{t=1}^T |p_t - y_t|} \\ &\qquad\qquad \part{diff}{-} \part{theirs}{\sum_{t=1}^T |h(x_t) - y_t|} \part{diff}{\Big]}, \\ &\mathrm{Regret}_A(\mathcal H, T) = \part{best}{\sup_{h \in \mathcal H} \, \mathrm{Regret}_A(h, T)}. \end{aligned} \]

```python
from itertools import product

learner = lambda past: 1            # always says junk
rules = {"keep": 0, "junk": 1}      # two constant rules

def diff(h, ys):
    mine = <<mine|sum(abs(learner(ys[:t]) - y) for t, y in enumerate(ys))>>
    theirs = <<theirs|sum(abs(h - y) for y in ys)>>
    return <<diff|mine - theirs>>

worst = {name: <<sup|max(diff(h, ys)
                        for ys in product([0, 1], repeat=3))>>
         for name, h in rules.items()}
print(worst, <<best|max(worst.values())>>)
```

```text
{'keep': 3, 'junk': 0} 3
```

- mine: Your mistakes. With labels and predictions 0 or 1, \(|p_t - y_t|\) is 1 when you’re wrong and 0 when you’re right.
  Here: the learner always says junk, so it’s wrong on every keep label.
- theirs: The mistakes of one fixed rule \(h\) on the same messages.
  Here: “always keep” is wrong on every junk label.
- diff: How many more mistakes you made than \(h\).
  Here: on keep, keep, keep that’s \(3 - 0\).
- sup: The worst sequence of \(T\) rounds for you. Any labels at all: no perfect rule is assumed. (\(\sup\) is the largest value.)
  Here: the program tries all 8 labellings of 3 rounds. The messages don’t matter to these rules.
- best: Then the rule that makes you look worst, which is the best rule in hindsight.
  Here: 3 against “always keep”, 0 against “always junk”, so the regret is 3.
- all: **Your regret is how many more mistakes you make than the best rule in the class, on the worst sequence of \(T\) rounds.**
  Here: 3 out of 3. “Always junk” is a terrible learner.
:::

What’s a good regret? One that grows more slowly than the number of rounds, say like \(\sqrt T\). Then the regret *per round* goes to zero, and in the long run you’re as good as the best rule, on any mail at all. That’s called **sublinear** regret: \(\mathrm{Regret}_A(\mathcal H, T)/T \to 0\) as \(T \to \infty\).

## The flipper wins again

Is sublinear regret possible? Let’s make it as easy as we can. Two rules: **always keep** and **always junk**. You’re the filter, and the adversary (call him the flipper) still declares the opposite of whatever you say.

[[lab-flip]]

**Theorem (Cover’s impossibility).** No deterministic online learner has sublinear regret, not even for a class of two hypotheses: on some sequence of \(T\) rounds its regret is at least \(T/2\).

*Proof.* Take the two constant rules. The flipper waits for the learner’s prediction and declares the other label, so the learner makes \(T\) mistakes in \(T\) rounds. Of those \(T\) labels, either at least half are 0 or at least half are 1. The constant rule that says the more common one is wrong at most \(T/2\) times. So the regret is at least \(T - T/2 = T/2\), which is linear in \(T\). \(\blacksquare\)

**Deterministic** means: the same past always gives the same prediction. That’s exactly what lets the flipper know your answer before you give it.

::: fold The flipper against “follow the majority”, and against “follow the leader”
This learner predicts the label it has seen most often.

```python
def follow_the_majority(labels):
    return int(2 * sum(labels) > len(labels))

T, labels, mistakes = 1000, [], 0
for t in range(T):
    p = follow_the_majority(labels)
    y = 1 - p
    mistakes += p != y
    labels.append(y)
best = min(sum(labels), T - sum(labels))
print(mistakes, best, mistakes - best)
coin = sum(abs(0.5 - y) for y in labels)
print(coin, coin - best)
```

It prints `1000 500 500` and `500.0 0.0`. The learner makes 1,000 mistakes and the better constant rule 500: regret 500, half of \(T\). The second line is a hint. A learner that ignores everything and says junk with probability one half expects to lose 500 on those same labels, no more than the best rule.

More rules don’t help. Here ten **experts** (think of ten rules) are followed by the most natural strategy there is, **follow the leader**: do what the one with the fewest mistakes so far says. The adversary makes exactly that one wrong, every round.

```python
d, T = 10, 2000
totals, paid = [0] * d, 0
for t in range(T):
    pick = min(range(d), key=lambda i: totals[i])
    v = [int(i == pick) for i in range(d)]
    paid += v[pick]
    totals = [s + vi for s, vi in zip(totals, v)]
print(paid, min(totals), paid - min(totals))
```

It prints `2000 200 1800`. The learner pays on all 2,000 rounds, the blame is spread over ten experts so the best of them pays only 200, and the regret is \(0.9\,T\). The leader is the one the adversary eats first.
:::

## Flip a coin he can’t see

The flipper only has one trick, and it needs to know your answer. So don’t have one yet.

We give the learner a coin and change one line of the rules: **the adversary must choose the label \(y_t\) before this round’s coin lands.** He may know your code, your probabilities, and every coin you flipped before. Just not this one. For a mail filter that’s the normal state of things: the spammer has to send the message before the filter decides.

Now the learner announces a number \(p_t\) between 0 and 1, the chance that it will say junk, and then draws its actual answer \(\hat y_t\) (“y hat”). How often is it wrong? If the message is junk, it’s wrong when it draws keep: probability \(1 - p_t\). If the message is keep, it’s wrong when it draws junk: probability \(p_t\). One formula covers both:

\[ \mathbb P[\hat y_t \neq y_t] = |p_t - y_t|. \]
Tip: The chance your coin gets this message wrong is the distance from your chance of saying junk to the true label, 0 or 1.

**Say junk with probability \(p_t\), and your chance of being wrong is the distance from \(p_t\) to the true label.** With \(p_t = 0.3\): you miss junk with probability 0.7, and you wrongly junk real mail with probability 0.3. The \(\mathbb P\) is over your own coin only; the message and label are already fixed when it’s flipped.

So the regret formula doesn’t change at all. \(p_t\) may now be any number in \([0, 1]\), and \(\sum_t |p_t - y_t|\) is your **expected** number of mistakes, averaged over your own coins.

[[diagram:cover]]

::: talk
**Deterministic:** Same past, same answer. You can test me, debug me, explain me.

**Random:** And the flipper has tested you. Six rounds, six mistakes.

**Deterministic:** He can make you wrong too.

**Random:** About half the time, and he can’t choose which half.

**Deterministic:** So flip a fair coin and go home.

**Random:** If every message turned out to be junk, a fair coin would still miss half of them, while “always junk” misses none. My coin has to lean towards whoever has been right.
:::

::: fold Check the formula with 100,000 coin flips
```python
import random

rng, p, n = random.Random(4), 0.3, 100_000
for y in (1, 0):
    wrong = sum((rng.random() < p) != y for _ in range(n))
    print(y, round(wrong / n, 3), abs(p - y))
```

It prints `1 0.699 0.7` and `0 0.301 0.3`.
:::

## Trust, and cut it

How do you make a coin lean towards whoever’s been right? Give each rule some **trust**. Everybody starts with 1. After each message, a rule that was wrong keeps only a slice of its trust, and a rule that was right keeps all of it. Your chance of saying junk is the share of the trust that sits with rules saying junk.

Try it with our two, and choose the slice yourself.

[[lab]]

Now let’s write it for any number of **experts**, advisers whose advice you may follow (for us, rules). On round \(t\), each expert \(i\) has a **weight** \(w_i^{(t)}\), its share of the trust. The weights are never negative and add up to 1, and you follow expert \(i\) with probability \(w_i^{(t)}\). Then every expert gets a **cost** \(v_{t,i}\), a number from 0 to 1: for a mail rule, 1 if it was wrong and 0 if it was right. Your expected cost is the weighted average of theirs, \(\sum_i w_i^{(t)} v_{t,i}\), which is the inner product \(\langle \mathbf w^{(t)}, \mathbf v_t \rangle\) of lesson 9a.

The slice an expert keeps is \(e^{-\eta v_{t,i}}\). The number \(\eta\) (“eta”) is the **step size**: how hard one bad round is punished. A cost of 1 leaves \(e^{-\eta}\) of the trust, so your “keep 50%” was \(\eta = 0.69\). Written out, this learner is called **Weighted-Majority**:

::: formula
\[ \begin{aligned} &\part{new}{\tilde w_i^{(t+1)}} = \part{old}{\tilde w_i^{(t)}} \, \part{cut}{e^{-\eta v_{t,i}}}, \\ &\part{share}{w_i^{(t)} = \frac{\tilde w_i^{(t)}}{Z_t}}, \quad \part{total}{Z_t = \sum_{i=1}^d \tilde w_i^{(t)}}. \end{aligned} \]

```python
from math import exp, log

eta, v = log(2), [1, 0]      # expert 1 wrong, expert 2 right
trust = <<old|[1.0, 1.0]>>
Z = <<total|sum(trust)>>
w = <<share|[wi / Z for wi in trust]>>
<<new|trust_next>> = [wi * <<cut|exp(-eta * vi)>> for wi, vi in zip(trust, v)]
print(w, trust_next)
```

```text
[0.5, 0.5] [0.5, 1.0]
```

- old: \(\tilde w_i^{(t)}\) (“w tilde”) is expert \(i\)’s raw trust before round \(t\). It starts at 1.
  Here: two experts, 1 and 1.
- total: The total raw trust, \(d\) experts added up.
  Here: \(Z_1 = 2\).
- share: Divide by the total and the trusts become weights that add up to 1.
  Here: a half each.
- cut: The slice an expert keeps: all of it for cost 0, \(e^{-\eta}\) for cost 1.
  Here: \(e^{-\ln 2}\) is one half.
- new: The trust it takes into the next round.
  Here: 0.5 and 1, so next round’s weights are \(1/3\) and \(2/3\).
- all: **Multiply each expert’s trust by \(e^{-\eta}\) raised to its cost, and share out your vote in proportion to trust.**
:::

The theorem below picks \(\eta = \sqrt{2 \log(d)/T}\) for \(d\) experts and \(T\) rounds, where \(\log\) is the natural logarithm, as everywhere in this course.

## Why it can’t fall far behind

You’ve seen it work. Here’s why, in three moves, with the numbers from your own lab: two experts, a wrong one keeps 50%, the flipper writing. **Watch the total trust.** Your mistakes shrink it, and the best expert holds it up.

[[diagram:squeeze]]

### Move 1: your mistakes shrink the total

On message 1 you pay 0.50, and the total goes from 2 to 1.5. It lost a quarter: half (the slice you cut) of 0.50 (what you paid). On message 2 you pay 0.67, and the total loses a third: half of 0.67. With costs of 0 or 1 that’s no coincidence. Call the slice a wrong expert keeps \(\beta\) (“beta”), so \(\beta = e^{-\eta}\). Each round the total is multiplied by \(1 - (1 - \beta) \times (\text{what you paid})\).

A hundred factors like that are a pain to multiply. So trade each one up: \(1 - x\) is never more than \(e^{-x}\), and exponentials multiply by simply adding their exponents. For our two rounds, \(0.75 \times 0.667 = 0.50\), safely under \(e^{-0.25} \times e^{-0.333} = e^{-0.583} \approx 0.56\). After any number of rounds, then, the total is at most \(d\, e^{-(1-\beta) \times \mathrm{paid}}\), where \(d\) is where it started (1 for each of \(d\) experts) and “paid” is your total expected cost.

### Move 2: the best expert is a floor

Let \(M^\star\) (“M star”) be the number of mistakes of the best expert. It was cut that many times, so it still holds \(\beta^{M^\star}\) of trust. That’s part of the total, so the total can’t be smaller.

### Move 3: the floor is under the ceiling

::: formula
\[ \part{best}{\beta^{M^\star}} \le \part{total}{Z_{T+1}} \le \part{start}{d} \, \part{slices}{e^{-(1-\beta)\,\mathrm{paid}}}. \]

```python
from math import exp

beta, paid = 0.5, 0.0
trust = [1.0, 1.0]        # keep, junk
for t in range(100):
    p = trust[1] / sum(trust)
    y = int(p < 0.5)                         # the flipper
    paid += abs(p - y)
    trust = [tr * (beta if i != y else 1)
             for i, tr in enumerate(trust)]
print(round(paid, 2), <<best|beta ** 50>> <= <<total|sum(trust)>>
      <= <<start|2>> * <<slices|exp(-(1 - beta) * paid)>>)
```

```text
58.33 True
```

- best: The floor: what the best expert still holds.
  Here: after 100 flipper rounds each expert has erred 50 times, so \(0.5^{50}\).
- total: \(Z_{T+1}\) is the total trust after the last round, everybody’s added up.
  Here: twice \(0.5^{50}\).
- start: Where the total began.
  Here: 2.
- slices: The ceiling: every round took a slice in proportion to what you paid.
  Here: you paid 58.33.
- all: **The total is pinned between the best expert from below and your own payments from above.**
:::

The floor is under the ceiling, so your payments can’t have been much bigger than the best expert’s record. To read off how much bigger, take logarithms of the two ends and solve for “paid” (this needs \(0 < \beta < 1\)):

::: formula
\[ \mathrm{paid} \le \frac{\part{record}{M^\star \ln(1/\beta)} + \part{names}{\ln d}}{\part{cut}{1 - \beta}}. \]

- record: The best expert’s mistakes, times \(\ln(1/\beta) = \eta\).
  Here: \(50 \times 0.693\).
- names: The price of not knowing who is good: the logarithm of the number of experts.
  Here: \(\ln 2 = 0.693\).
- cut: How much of its trust a wrong expert loses.
  Here: \(1 - 0.5 = 0.5\).
- all: **You pay at most the best expert’s mistakes, stretched a little, plus a little for the number of experts.**
  Here: at most 70.7, and you paid 58.3.
:::

There’s the story to tell a friend: the total trust is a bar that your own mistakes shrink, the best expert’s share is a floor under it, so you can’t have made many more mistakes than that expert.

### Why a square root: two costs that pull apart

You’ve felt both of them in the lab. Cut too gently and you’re slow: at 100% you listen to a bad expert for ever, 50 behind. Cut too hard and you overreact: at 10% the flipper makes you pay for every jump, 20.5 behind.

Move 3 shows both. Take a gentle cut, \(\eta\) small. The stretch \(\ln(1/\beta)/(1-\beta)\) is then about \(1 + \eta/2\) (at \(\beta = 0.9\), \(\eta = 0.105\), it’s 1.054). So each of the best expert’s mistakes costs you about \(\eta/2\) extra, at most \(\eta T/2\) in \(T\) rounds: that’s overreacting. And the second part, about \((\ln d)/\eta\), is learning too slowly. The full proof below makes this exact, for any costs from 0 to 1 and every \(\eta\) between 0 and 1:

::: formula
\[ \part{gap}{\sum_{t=1}^T \langle \mathbf w^{(t)}, \mathbf v_t \rangle - \min_i \sum_{t=1}^T v_{t,i}} \le \part{slow}{\frac{\ln d}{\eta}} + \part{jumpy}{\frac{\eta T}{2}}. \]

- gap: Your expected cost minus the best expert’s. \(\langle \mathbf w^{(t)}, \mathbf v_t \rangle\) is what you expect to pay on one round.
- slow: Learning too slowly. It falls as you cut harder.
  Here: ten experts, 2,000 rounds, \(\eta = 0.01\): 230.
- jumpy: Overreacting. It rises as you cut harder.
  Here: at \(\eta = 0.5\): 500.
- all: **Regret is at most “learning too slowly” plus “overreacting”.**
:::

Try three step sizes on ten experts over 2,000 rounds. At 0.01 the ceiling is \(230 + 10 = 240\). At 0.5 it’s \(5 + 500 = 505\). At 0.048 the two parts are equal, \(48 + 48 = 96\), and that’s as low as it goes. It always works that way: the two parts multiply to the same number whatever \(\eta\) is, so their sum is smallest when they’re equal. That happens at \(\eta = \sqrt{2 \ln d / T}\), where each part is \(\sqrt{T \ln(d)/2}\). Add them and there’s your square root.

**Theorem (Weighted-Majority’s regret).** If \(T > 2 \log d\), Weighted-Majority with \(\eta = \sqrt{2 \log(d)/T}\) satisfies, for every sequence of cost vectors,

::: formula
\[ \part{mine}{\sum_{t=1}^T \langle \mathbf w^{(t)}, \mathbf v_t \rangle} - \part{best}{\min_{i \in [d]} \sum_{t=1}^T v_{t,i}} \le \part{bound}{\sqrt{2 \log(d) \, T}}. \]

- mine: Your expected cost, added over the rounds.
  Here: ten experts, and an adversary that charges cost 1 to the five you trust most, every round. You pay 1,012.
- best: The cheapest single expert, chosen afterwards.
  Here: it paid 1,000.
- bound: The ceiling on the difference. It grows like the square root of \(T\), and only like the square root of the *logarithm* of \(d\).
  Here: 96, and the real difference is 12.
- all: **Over any \(T\) rounds, Weighted-Majority expects to pay at most \(\sqrt{2 \log(d)\, T}\) more than the best expert, whatever the adversary does.**
:::

Read that 96 as a share: at most 4.8% of 2,000 rounds. At 200,000 rounds it’s under 0.5%. No adversary can change that, as long as he commits before your coin lands. (You do need to know \(T\) in advance to pick \(\eta\). Problem 1 shows how to manage without.)

::: fold The full proof, in six steps, with the programs
*Proof.* The plan: watch the total raw trust \(Z_t\). It must fall quickly when the learner pays a lot (an upper bound), and it can’t fall below the trust of the best expert (a lower bound). With one expert there is nothing to prove (the regret is 0), so take \(d \ge 2\), which makes \(\eta > 0\).

**Step 1: one round of shrinking.** Divide the new total by the old one:

\[ \log \frac{Z_{t+1}}{Z_t} = \log \sum_i \frac{\tilde w_i^{(t)}}{Z_t} e^{-\eta v_{t,i}} = \log \sum_i w_i^{(t)} e^{-\eta v_{t,i}}. \]
Tip: How much the total shrank this round, as a logarithm: it is the logarithm of the weighted average of the slices the experts keep.

The first equality writes \(Z_{t+1} = \sum_i \tilde w_i^{(t)} e^{-\eta v_{t,i}}\), which is the update, and divides each term by \(Z_t\). The second recognizes \(\tilde w_i^{(t)}/Z_t\) as the weight \(w_i^{(t)}\). In words: the log of how much the total shrank is the log of the weighted average of the slices. With ten experts, \(\eta = 0.048\) and five of them charged on round 1, that average is \(0.5 + 0.5 \cdot 0.953 = 0.977\).

**Step 2: a quadratic bound on the exponential.** For \(0 \le a \le 1\), \(e^{-a} \le 1 - a + a^2/2\). Why: the difference \(g(a) = 1 - a + a^2/2 - e^{-a}\) has \(g(0) = 0\) and slope \(g'(a) = -1 + a + e^{-a}\), which is at least 0 because \(e^{-a} \ge 1 - a\) (the exponential lies above its tangent line at 0, the convexity of lesson 12a). So \(g\) never goes down from 0. Apply it with \(a = \eta v_{t,i}\), which is in \([0, 1]\) because \(v_{t,i} \in [0, 1]\) and \(\eta < 1\) (that is what \(T > 2 \log d\) gives: \(\eta^2 = 2 \log(d)/T < 1\)). Since the weights add up to 1,

\[ \begin{aligned} \log \frac{Z_{t+1}}{Z_t} &\le \log \sum_i w_i^{(t)} \left( 1 - \eta v_{t,i} + \tfrac{\eta^2 v_{t,i}^2}{2} \right) \\ &= \log(1 - b), \\ b &= \sum_i w_i^{(t)} \left( \eta v_{t,i} - \tfrac{\eta^2 v_{t,i}^2}{2} \right). \end{aligned} \]
Tip: Each slice is replaced by a quadratic that is never smaller. What is left is the log of 1 minus \(b\), roughly \(\eta\) times your cost.

A bigger inside gives a bigger log, and \(\sum_i w_i^{(t)} \cdot 1 = 1\) pulled the 1 out front. The new name \(b\) is the weighted average of \(\eta v - \eta^2 v^2/2\): roughly \(\eta\) times your cost.

**Step 3: \(\log(1 - b) \le -b\).** This holds for every \(b < 1\), because \(1 - b \le e^{-b}\) (the same tangent-line fact) and \(\log\) is increasing. Our \(b\) is less than 1 since each term \(\eta v - \eta^2 v^2/2 \le \eta < 1\). So

\[ \begin{aligned} \log \frac{Z_{t+1}}{Z_t} &\le -\eta \langle \mathbf w^{(t)}, \mathbf v_t \rangle + \tfrac{\eta^2}{2} \sum_i w_i^{(t)} v_{t,i}^2 \\ &\le -\eta \langle \mathbf w^{(t)}, \mathbf v_t \rangle + \tfrac{\eta^2}{2}. \end{aligned} \]
Tip: The logarithm is gone, because \(\log(1-b)\) is at most \(-b\). Then \(b\) is split in two and each squared cost is replaced by 1.

The first inequality splits \(-b\) into its two parts. The second uses \(v_{t,i}^2 \le 1\) and weights that add up to 1. **Every round, the log of the total drops by at least \(\eta\) times what you paid, minus a small \(\eta^2/2\).** On that round 1 (you pay 0.5), the true value and the three bounds read \(-0.023705 \le -0.023696 \le -0.023417 \le -0.022841\).

```python
from math import exp, log

grid = [k / 1000 for k in range(1001)]
print(all(exp(-a) <= 1 - a + a * a / 2 for a in grid))
print(all(log(1 - b) <= -b for b in grid[:-1] + [-0.5, -3]))
print(round(1 - 1 + 1 / 2 - exp(-1), 3))
```

It prints `True`, `True` and `0.132`: both inequalities hold on a fine grid, and at \(a = 1\) the quadratic is 0.132 above \(e^{-1}\), so it isn’t tight but it’s never under.

**Step 4: add up the rounds.** Sum Step 3 over \(t = 1, \dots, T\). The left side telescopes: \(\log(Z_2/Z_1) + \log(Z_3/Z_2) + \dots = \log Z_{T+1} - \log Z_1\). And \(Z_1 = d\), since every raw trust starts at 1. So

\[ \log Z_{T+1} - \log d \le -\eta \sum_{t=1}^T \langle \mathbf w^{(t)}, \mathbf v_t \rangle + \frac{T \eta^2}{2}. \]
Tip: All rounds added: the total fell, in logs, by at least \(\eta\) times everything you paid, minus \(T\eta^2/2\). The ratios cancel in a chain.

**Step 5: the best expert holds the total up.** Unrolling the update, expert \(i\)’s raw trust after \(T\) rounds is \(\tilde w_i^{(T+1)} = e^{-\eta \sum_t v_{t,i}}\). The total is at least its largest term, so

\[ \begin{aligned} \log Z_{T+1} &= \log \sum_i e^{-\eta \sum_t v_{t,i}} \\ &\ge \log \max_i e^{-\eta \sum_t v_{t,i}} \\ &= -\eta \min_i \sum_t v_{t,i}. \end{aligned} \]
Tip: The total is at least its largest term, which belongs to the expert with the smallest total cost.

The largest \(e^{-\eta c}\) belongs to the smallest cost \(c\), and \(\log e^{-\eta c} = -\eta c\).

**Step 6: squeeze.** Steps 4 and 5 bound \(\log Z_{T+1}\) from both sides:

\[ -\eta \min_i \sum_t v_{t,i} - \log d \le -\eta \sum_t \langle \mathbf w^{(t)}, \mathbf v_t \rangle + \frac{T \eta^2}{2}. \]
Tip: The floor from the best expert, on the left, is under the ceiling from your payments, on the right.

Move your cost to the left and divide by \(\eta > 0\):

\[ \sum_t \langle \mathbf w^{(t)}, \mathbf v_t \rangle - \min_i \sum_t v_{t,i} \le \frac{\log d}{\eta} + \frac{\eta T}{2}. \]
Tip: Your cost moved to the left and everything divided by \(\eta\): the regret is at most “too slow” plus “overreacting”.

That holds for every \(\eta \in (0, 1)\). With \(\eta = \sqrt{2 \log(d)/T}\), the first term is \(\log d \cdot \sqrt{T/(2 \log d)} = \sqrt{T \log(d)/2}\), the second is \(\frac T2 \sqrt{2 \log(d)/T} = \sqrt{T \log(d)/2}\), and together they make \(2\sqrt{T \log(d)/2} = \sqrt{2 \log(d)\, T}\). \(\blacksquare\)

And if \(T \le 2 \log d\)? Then \(\sqrt{2 \log(d)\, T} \ge T\), and the bound is true for free: each round costs between 0 and 1, so no learner can pay more than \(T\) above anyone.

The theorem’s own run, against the adversary that charges your five favorites:

```python
from math import exp, log, sqrt

d, T = 10, 2000
eta = sqrt(2 * log(d) / T)
trust, paid, totals = [1.0] * d, 0.0, [0.0] * d
for t in range(T):
    w = [wi / sum(trust) for wi in trust]
    top = sorted(range(d), key=lambda i: -w[i])[:d // 2]
    v = [1.0 if i in top else 0.0 for i in range(d)]
    paid += sum(wi * vi for wi, vi in zip(w, v))
    totals = [s + vi for s, vi in zip(totals, v)]
    trust = [wi * exp(-eta * vi) for wi, vi in zip(trust, v)]
print(round(paid - min(totals), 1),
      round(sqrt(2 * log(d) * T), 1))
```

It prints `12.0 96.0`: the regret, and the bound.

Steps 3 to 5, checked on the same run:

```python
from math import exp, log, sqrt

d, T = 10, 2000
eta = sqrt(2 * log(d) / T)
trust, ok, paid, totals = [1.0] * d, True, 0.0, [0.0] * d
for t in range(T):
    Z = sum(trust)
    w = [wi / Z for wi in trust]
    top = sorted(range(d), key=lambda i: -w[i])[:d // 2]
    v = [1.0 if i in top else 0.0 for i in range(d)]
    wv = sum(wi * vi for wi, vi in zip(w, v))
    trust = [wi * exp(-eta * vi) for wi, vi in zip(trust, v)]
    ok &= log(sum(trust) / Z) <= -eta * wv + eta ** 2 / 2
    paid += wv
    totals = [s + vi for s, vi in zip(totals, v)]
log_Z = log(sum(trust))
print(ok, round(log_Z - log(d), 2),
      round(-eta * paid + T * eta ** 2 / 2, 2))
print(round(log_Z, 2), round(-eta * min(totals), 2))
```

It prints `True -47.99 -46.26` and `-45.68 -47.99`. Step 3 held on every round; the telescoped total \(-47.99\) sits below Step 4’s right side, \(-46.26\); and \(\log Z_{T+1} = -45.68\) sits above Step 5’s floor.

And the choice of \(\eta\) really does minimize the two-part bound:

```python
from math import log, sqrt

d, T = 10, 2000
bound = lambda eta: log(d) / eta + eta * T / 2
etas = [k / 10_000 for k in range(1, 10_000)]
best = min(etas, key=bound)
print(best, round(bound(best), 2))
print(round(sqrt(2 * log(d) / T), 4),
      round(sqrt(2 * log(d) * T), 2))
```

It prints `0.048 95.97` twice.
:::

::: fold Ten experts against an adversary that hunts your favorites
Here is the run inside the theorem’s program. On every round the adversary (call it the punisher) charges the five experts you trust most. Watch your weights see-saw: it can’t pin you down.

[[diagram:weights]]

And here are two opponents at once: the punisher, and a **steady** adversary under which expert 1 is never wrong and the other nine always are. Three step sizes:

```python
from math import exp

def regret(eta, adversary, d=10, T=2000):
    w, paid, totals = [1 / d] * d, 0.0, [0.0] * d
    for t in range(T):
        v = adversary(w)
        paid += sum(wi * vi for wi, vi in zip(w, v))
        totals = [s + vi for s, vi in zip(totals, v)]
        w = [wi * exp(-eta * vi) for wi, vi in zip(w, v)]
        w = [wi / sum(w) for wi in w]
    return round(paid - min(totals), 1)

def punisher(w):
    top = sorted(range(10), key=lambda i: -w[i])[:5]
    return [float(i in top) for i in range(10)]

steady = lambda w: [0.0] + [1.0] * 9
for eta in (0.01, 0.048, 0.5):
    print(eta, regret(eta, punisher), regret(eta, steady))
```

It prints `0.01 2.5 230.7`, `0.048 12.0 48.4` and `0.5 122.5 5.1`. A timid \(\eta = 0.01\) shrugs off the punisher but takes hundreds of rounds to notice that expert 1 never errs. A bold \(\eta = 0.5\) finds expert 1 at once but lurches after every charge. The theorem’s 0.048 wins neither match and loses neither badly. (Against just these two, something near 0.1 does a good deal better still. The bound has to cover *every* adversary, not two.)
:::

## From experts back to mail rules

Now make every rule an expert: \(\mathcal H = \{h_1, \dots, h_d\}\), expert \(i\) advises \(h_i(x_t)\), and its cost \(v_{t,i} = |h_i(x_t) - y_t|\) is 1 if it’s wrong. You say junk with the weighted vote, \(p_t = \sum_i w_i^{(t)} h_i(x_t)\). With weights 0.5, 0.3, 0.2 on three rules that say junk, keep, junk, you say junk with probability 0.7.

One thing needs checking. Is your expected mistake \(|p_t - y_t|\) the same as the expert cost \(\langle \mathbf w^{(t)}, \mathbf v_t \rangle\) that the theorem talks about? Yes, **because there are only two labels, every wrong rule pulls the vote the same way**: your vote’s distance from the label is exactly the share of trust sitting on wrong rules. If that message is keep, \(|0.7 - 0| = 0.7\), and the two wrong rules hold \(0.5 + 0.2 = 0.7\). And \(\sum_t v_{t,i}\) is just the mistake count of \(h_i\). So the theorem carries straight over.

**Corollary (finite classes).** For a finite \(\mathcal H\) and \(T > 2 \log |\mathcal H|\), the weighted-vote learner has, on every sequence,

::: formula
\[ \begin{aligned} &\part{mine}{\sum_{t=1}^T |p_t - y_t|} - \part{best}{\min_{h \in \mathcal H} \sum_{t=1}^T |h(x_t) - y_t|} \\ &\quad \le \part{bound}{\sqrt{2 \log(|\mathcal H|) \, T}}. \end{aligned} \]

```python
from math import exp, log, sqrt

week = [("1100", 0), ("0010", 0), ("1111", 1), ("0001", 1),
        ("0110", 1), ("0110", 0), ("0100", 0), ("1000", 0),
        ("0010", 0), ("1001", 1)]
d, T = 4, len(week)
eta = sqrt(2 * log(d) / T)
trust, paid, wrong = [1.0] * d, 0.0, [0] * d
for x, y in week:
    says = [int(b) for b in x]
    p = sum(t * s for t, s in zip(trust, says)) / sum(trust)
    paid += <<mine|abs(p - y)>>
    v = [abs(s - y) for s in says]
    wrong = [a + b for a, b in zip(wrong, v)]
    trust = [t * exp(-eta * c) for t, c in zip(trust, v)]
print(round(paid, 2), <<best|min(wrong)>>, round(<<bound|sqrt(2 * log(d) * T)>>, 2))
```

```text
3.39 1 5.27
```

- mine: Your expected mistakes. The four rules are the four bits, so `says` is just the message.
  Here: 3.39 over the week, newsletter and all.
- best: The mistakes of the best rule in hindsight.
  Here: \(h_N\), with 1.
- bound: The most you can be behind, on any week of ten messages.
  Here: 5.27. You’re 2.39 behind.
- all: **With a finite class, your expected mistakes exceed the best rule’s by at most \(\sqrt{2 \log(|\mathcal H|)\, T}\).**
  Here: 3.39 expected mistakes where Halving made 7.
:::

There it is: the week that emptied the vote, and nothing empties. No rule is ever thrown out, it only gets quieter.

::: fold The two-label step, proved
\[ \begin{aligned} |p_t - y_t| &= \Big| \sum_i w_i^{(t)} \big( h_i(x_t) - y_t \big) \Big| \\ &= \sum_i w_i^{(t)} \big| h_i(x_t) - y_t \big| \\ &= \langle \mathbf w^{(t)}, \mathbf v_t \rangle. \end{aligned} \]
Tip: Your vote’s distance from the label equals the share of weight on wrong rules, because all wrong rules pull the same way.

The first equality uses \(\sum_i w_i^{(t)} = 1\) to write \(y_t = \sum_i w_i^{(t)} y_t\). For the second: if \(y_t = 1\), every \(h_i(x_t) - y_t\) is 0 or \(-1\), all of one sign; if \(y_t = 0\), every one is 0 or \(+1\). The absolute value of a sum of terms of one sign is the sum of their absolute values.

```python
import random

rng = random.Random(3)
for trial in range(10_000):
    d = rng.randint(1, 6)
    w = [rng.random() for _ in range(d)]
    w = [wi / sum(w) for wi in w]
    h = [rng.randint(0, 1) for _ in range(d)]
    y = rng.randint(0, 1)
    p = sum(wi * hi for wi, hi in zip(w, h))
    rhs = sum(wi * abs(hi - y) for wi, hi in zip(w, h))
    assert abs(abs(p - y) - rhs) < 1e-12
print("identity holds in 10,000 random checks")
```

It prints `identity holds in 10,000 random checks`.
:::

### But the class is infinite

::: guess
The rogue sender class has one rule per sender address, and there’s no end of addresses, so \(\log |\mathcal H| = \infty\). Its Littlestone dimension is 1. Can Weighted-Majority still help?

- No, it needs a finite list of experts: It does need a finite list. But who says the experts must be the rules?
+ Yes, with experts we build ourselves: Right. A finite team of imitators, one of which copies whichever rule turns out best.
- Yes, keep trust only for senders seen so far: Nice instinct for senders. We want a way that works for any class of finite dimension.
:::

Here’s the trick. SOA, watching mail that some rule \(h\) labels, is wrong at most \(L = \mathrm{Ldim}(\mathcal H)\) times. If you knew *on which rounds*, you could reproduce \(h\) exactly: do what SOA says, except do the opposite on those rounds, and then, this is the point, learn from your own answer as if it were the label. The real labels never reach this expert. You don’t know the rounds. So hire one expert for **every** possible set of at most \(L\) rounds. One of them guessed right, and it’s a perfect copy of \(h\) on the mail that actually arrived.

How big is this team? For the rogue sender, \(L = 1\): over 10,000 rounds, one expert per round to disobey on, plus one that never disobeys, 10,001 experts in all. In general the count grows like \(T^L\), a polynomial. And Weighted-Majority only feels its *logarithm*, about \(L \log T\). So an infinite class costs a finite, modest amount.

**Theorem (online learnability with regret).** For every class \(\mathcal H\) and number of rounds \(T\) there is an online learner that predicts probabilities \(p_t \in [0, 1]\) and satisfies, for every \(h \in \mathcal H\) and every sequence,

::: formula
\[ \begin{aligned} &\part{mine}{\sum_{t=1}^T |p_t - y_t|} - \part{theirs}{\sum_{t=1}^T |h(x_t) - y_t|} \\ &\quad \le \part{bound}{\sqrt{2 \part{min}{\min\{\log |\mathcal H|, \; \mathrm{Ldim}(\mathcal H) \log(eT)\}} \, T}}. \end{aligned} \]

```python
from math import e, inf, log, sqrt

size, ldim, T = inf, 1, 10_000          # the rogue sender
price = <<min|min(log(size), ldim * log(e * T))>>
print(round(price, 1), round(<<bound|sqrt(2 * price * T)>>, 1))
```

```text
10.2 451.9
```

- mine (no code): Your expected mistakes.
- theirs (no code): The mistakes of any one rule you like, on the same mail.
- min: Two ways to build the team, so take the cheaper: the rules themselves, or the imitators.
  Here: infinitely many rules, so the imitators, \(1 \cdot \log(e \cdot 10{,}000) \approx 10.2\).
- bound: The usual square root.
  Here: at most 451.9 expected mistakes behind the best rule in 10,000 rounds, under 5%.
- all: **With a coin, every class of finite Littlestone dimension can be learned online on any sequence, with regret growing about like \(\sqrt T\).**
:::

And you can’t do much better:

**Theorem (the lower bound).** There is a constant \(c > 0\) such that for every class \(\mathcal H\), every \(T \ge \mathrm{Ldim}(\mathcal H)\) and every online learner, coin and all, there is a sequence of \(T\) rounds on which the learner’s expected regret is at least \(c \sqrt{\mathrm{Ldim}(\mathcal H)\, T}\).

We state it without proof (it’s a research result). It falls short of our ceiling only by a factor of about \(\sqrt{\log T}\). If \(\mathrm{Ldim}(\mathcal H)\) is infinite, the same holds with any depth up to \(T\) in its place, so the regret can be a fixed share of \(T\). So the Littlestone dimension decides online learnability with a perfect rule and without one, just as the VC dimension did for batch learning.

::: /guess

::: fold The imitators in detail: the algorithm, the lemma, and the count
```
Expert(i_1, ..., i_L), for rounds i_1 < ... < i_L:
  V_1 ← H
  for t = 1, 2, ..., T:
    receive x_t
    for r in {0, 1}: V_t^(r) ← {h in V_t : h(x_t) = r}
    guess ← argmax over r of Ldim(V_t^(r))   (ties: 0)
    if t is one of i_1, ..., i_L: predict 1 − guess
    else: predict guess
    V_{t+1} ← V_t^(prediction)
```

Each expert needs only the messages so far, never the labels, so it can advise in real time.

**Lemma (some expert copies each hypothesis).** Let \(\mathrm{Ldim}(\mathcal H) < \infty\) and fix any messages \(x_1, \dots, x_T\). For every \(h \in \mathcal H\) there are \(L \le \mathrm{Ldim}(\mathcal H)\) and rounds \(i_1 < \dots < i_L\) such that \(\mathrm{Expert}(i_1, \dots, i_L)\) predicts \(h(x_t)\) on every round \(t\).

*Proof.* Run SOA (with ties going to 0, as in the expert; the mistake bound holds with either tie rule) on the sequence \((x_1, h(x_1)), \dots, (x_T, h(x_T))\). It is realizable, labelled by \(h\), so SOA makes at most \(\mathrm{Ldim}(\mathcal H)\) mistakes; let \(L\) be their number and \(i_1, \dots, i_L\) the rounds where they happen. Now compare SOA with \(\mathrm{Expert}(i_1, \dots, i_L)\), round by round. Suppose both have the same version space at the start of round \(t\) (true at \(t = 1\)). They then compute the same guess. On a round in the list, SOA’s guess was wrong, so \(h(x_t) = 1 - \text{guess}\), which is what the expert predicts. On any other round SOA’s guess was right, so \(h(x_t) = \text{guess}\), which again is what the expert predicts. Either way the expert predicts \(h(x_t)\), and both then keep \(V_t^{(h(x_t))}\), so the version spaces agree at round \(t + 1\) too. By induction, the expert predicts \(h(x_t)\) on every round. \(\blacksquare\)

Here it is on \(\mathcal H_1\) with six messages. The function `run` is SOA when given `labels` (it records where its guess was wrong) and the expert when given `flips`.

```python
from functools import lru_cache
from itertools import product

X = ["".join(b) for b in product("01", repeat=4)]
H = frozenset(tuple(int(x[k]) for x in X) for k in range(4))
part = lambda V, i, r: frozenset(h for h in V if h[i] == r)

@lru_cache(None)
def ldim(V):
    splits = [(part(V, i, 0), part(V, i, 1)) for i in range(16)]
    return -1 if not V else max([1 + min(map(ldim, s))
                                 for s in splits if all(s)],
                                default=0)

def run(xs, flips=(), labels=None):
    V, out = H, []
    for t, x in enumerate(xs, 1):
        i = X.index(x)
        guess = int(ldim(part(V, i, 1)) > ldim(part(V, i, 0)))
        flip = t in flips
        out.append(labels[t - 1] if labels else guess ^ flip)
        flips = flips if out[-1] == guess else (*flips, t)
        V = part(V, i, out[-1])
    return out, flips

xs = ["1100", "0011", "1010", "0110", "1111", "0001"]
for h in sorted(H):
    labels = [h[X.index(x)] for x in xs]
    flips = run(xs, labels=labels)[1]
    print(flips, run(xs, flips)[0] == labels)
```

It prints `(1, 3) True`, `(1,) True`, `(3,) True` and `() True`: the four rules need flips at rounds 1 and 3, at 1, at 3, and nowhere, never more than \(\mathrm{Ldim}(\mathcal H_1) = 2\), and each expert copies its rule exactly.

Now the count. There is one expert for each set of at most \(L = \mathrm{Ldim}(\mathcal H)\) rounds out of \(T\):

::: formula
\[ \part{d}{d} = \part{sum}{\sum_{k=0}^{L} \part{choose}{\binom{T}{k}}} \le \part{poly}{\left( \frac{eT}{L} \right)^L} \quad (1 \le L \le T). \]

```python
from math import comb, e

T, L = 10_000, 1
d = <<d|experts>> = <<sum|sum(<<choose|comb(T, k)>> for k in range(L + 1))>>
print(experts, round(<<poly|(e * T / L) ** L>>))
```

```text
10001 27183
```

- choose: \(\binom{T}{k}\), “\(T\) choose \(k\)”, counts the ways to pick \(k\) rounds out of \(T\).
  Here: 1 way to pick none, 10,000 ways to pick one.
- sum: All the sets of size 0, 1, up to \(L\).
  Here: \(1 + 10{,}000\).
- poly: The polynomial ceiling from Sauer’s lemma in lesson 6b, with \(T\) in place of \(m\) and \(L\) in place of \(d\).
  Here: \(e \cdot 10{,}000\).
- d: The number of experts.
  Here: 10,001.
- all: **The team grows like \(T^L\), not like \(2^T\).**
:::

So \(\log d \le L \log(eT/L) \le L \log(eT)\). Run Weighted-Majority over these experts. For any \(h \in \mathcal H\) the lemma hands you an expert that copies \(h\) on the messages that arrived, so the best expert made at most as many mistakes as \(h\), and the regret against the best expert bounds the regret against \(h\): \(\sqrt{2 L \log(eT)\, T}\). For a finite class, you may use the rules themselves instead, whichever team is cheaper. Three small cases: if \(T \le 2 \log d\) or \(L > T\), the bound is at least \(T\) and holds for free, and if \(L = 0\) every rule in the class behaves the same, so copying it costs nothing.

```python
from math import comb, e, log, sqrt

T, L = 10_000, 1
experts = sum(comb(T, k) for k in range(L + 1))
regret = sqrt(2 * log(experts) * T)
print(round(regret, 1), round(regret / T, 4))
print(round(sqrt(2 * L * log(e * T) * T), 1))
```

It prints `429.2 0.0429` (with the exact expert count) and `451.9` (the slightly looser form in the theorem).
:::

## Fix the bug: certify three weeks of mail

The newsletter can come back now. Operations will ship a filter only with a **proved** regret, under a budget, for a week nobody has seen yet. A week that happens to go well against a lazy adversary earns nothing.

[[lab-act2]]

## What you’ve got, and an empty desk

::: recap
- One message with two labels empties the version space. Without a perfect rule, grade yourself by **regret**: your mistakes minus the best rule’s.
- A deterministic learner can be forced into regret \(T/2\). A coin the adversary can’t read takes away his aim.
- **Weighted-Majority** keeps trust in each expert and cuts it after each mistake. Its total trust is squeezed between your payments and the best expert’s record, so its expected regret is at most \(\sqrt{2 \log(d)\, T}\).
- With imitators built from SOA, every class of finite Littlestone dimension has sublinear regret.
:::

The filter holds its ground now, with a promise written down before each week starts. Then a different problem lands on your desk. The team that labels messages has quit, all of them, on the same day. Thousands of messages keep arriving and not one has a label: no junk, no keep, nothing to count mistakes against. And the company still wants the mail sorted into kinds, newsletters with newsletters, invoices with invoices, whatever the kinds turn out to be. Every learner in this course so far has needed labels. What can one possibly do with none? That’s the next lesson.

## Still not tired?

Weighted-Majority needs a list of experts, and those imitators are no way to filter millions of messages a day. Here are two learners that keep just one vector of numbers. Nothing here is needed to move on.

### Gradient steps that survive a liar

In [lesson 14a](../../14a-gradient-descent/3-page/3-page.html) you walked downhill by stepping against a subgradient, on fresh random examples. What if the examples aren’t random at all, but picked by someone who has seen your weights?

The new game is called **online convex optimization**. A class \(\mathcal H \subseteq \mathbb R^n\) of weight vectors that is a convex set (\(n\) counts coordinates, since \(d\) already counts experts), a domain \(Z\) of examples, and a loss \(\ell : \mathcal H \times Z \to \mathbb R\) with \(\ell(\cdot, z)\) convex for every \(z\). On each round \(t = 1, \dots, T\), you announce \(\mathbf w^{(t)} \in \mathcal H\), then the other side answers with \(z_t \in Z\), and you pay \(\ell(\mathbf w^{(t)}, z_t)\). Regret is measured against one fixed vector \(\mathbf w^\star\):

::: formula
\[ \begin{aligned} \mathrm{Regret}_A(\mathbf w^\star, T) &= \part{mine}{\sum_{t=1}^T \ell(\mathbf w^{(t)}, z_t)} - \part{fixed}{\sum_{t=1}^T \ell(\mathbf w^\star, z_t)}, \\ \mathrm{Regret}_A(\mathcal H, T) &= \part{sup}{\sup_{\mathbf w^\star \in \mathcal H}} \mathrm{Regret}_A(\mathbf w^\star, T). \end{aligned} \]

```python
loss = lambda w, z: abs(w - z)
ws, zs = [0.0, 0.5, -0.5], [1.0, -1.0, 1.0]
mine = <<mine|sum(loss(w, z) for w, z in zip(ws, zs))>>
fixed = lambda u: <<fixed|sum(loss(u, z) for z in zs)>>
grid = [k / 10 - 1 for k in range(21)]
print(mine, <<sup|max(mine - fixed(u) for u in grid)>>)
```

```text
4.0 2.0
```

- mine: Your losses, each with the vector you held that round.
  Here: \(1 + 1.5 + 1.5 = 4\).
- fixed: The losses of one vector held still for the whole run.
  Here: the best is \(u = 1\), which pays 2.
- sup: Compare with the fixed vector that makes you look worst, the best one in hindsight.
  Here: \(4 - 2 = 2\).
- all: **Your regret is how much more you paid than the best single vector you could have held all along.**
:::

The learner is **Online Gradient Descent**: lesson 14b’s gradient descent with projection, run on the losses as they arrive. A **subgradient** \(\mathbf v\) of a convex \(f\) at \(\mathbf w\) is the slope of a supporting plane, \(f(\mathbf u) \ge f(\mathbf w) + \langle \mathbf u - \mathbf w, \mathbf v \rangle\) for every \(\mathbf u\), and a convex \(f\) is **\(\rho\)-Lipschitz** exactly when it has subgradients of norm at most \(\rho\) everywhere.

```
OnlineGradientDescent(η):
  w^(1) ← 0
  for t = 1, 2, ..., T:
    predict w^(t)
    receive z_t; let f_t(w) = ℓ(w, z_t)
    choose a subgradient v_t of f_t at w^(t)
    w^(t+½) ← w^(t) − η v_t
    w^(t+1) ← the point of H closest to w^(t+½)
```

Step against the subgradient, and if that lands outside \(\mathcal H\), pull back to the closest point inside. (\(\mathcal H\) is assumed closed, so a closest point exists, and it contains \(\mathbf 0\), where we start.)

[[diagram:ogd]]

**Theorem (Online Gradient Descent’s regret).** For every \(\mathbf w^\star \in \mathcal H\),

\[ \mathrm{Regret}_A(\mathbf w^\star, T) \le \frac{\|\mathbf w^\star\|^2}{2\eta} + \frac{\eta}{2} \sum_{t=1}^T \|\mathbf v_t\|^2. \]
Tip: Your regret against one fixed vector is at most a price for its distance from the start, plus a price for the length of your steps.

**Corollary (two step sizes).** Suppose every loss \(\ell(\cdot, z)\) is convex and \(\rho\)-Lipschitz for all weights in \(\mathbb R^n\), and you know \(T\). With \(\eta = 1/\sqrt T\),

\[ \mathrm{Regret}_A(\mathbf w^\star, T) \le \tfrac12 \left( \|\mathbf w^\star\|^2 + \rho^2 \right) \sqrt T. \]
Tip: With steps of size one over root T, the regret against any fixed vector grows like the square root of T.

If moreover every vector in \(\mathcal H\) has norm at most \(B\) (it lies in the ball of radius \(B\)), then with \(\eta = B/(\rho \sqrt T)\),

\[ \mathrm{Regret}_A(\mathcal H, T) \le B \rho \sqrt T. \]
Tip: In a ball of radius B, with losses no steeper than rho and the matching step size, you fall at most B times rho times root T behind the best fixed vector.

\(\rho\)-Lipschitz means, as in lesson 14a, never steeper than \(\rho\), and then no subgradient is longer than \(\rho\). Here’s where the two halves of that last bound come from:

::: formula
\[ \part{regret}{\mathrm{Regret}_A(\mathcal H, T)} \le \part{start}{\frac{B^2}{2\eta}} + \part{steps}{\frac{\eta}{2} \, T \rho^2}. \]

```python
from math import sqrt

B, rho, T = 1.0, 1.0, 10_000
eta = B / (rho * sqrt(T))
start = <<start|B ** 2 / (2 * eta)>>
steps = <<steps|eta / 2 * T * rho ** 2>>
print(start, steps, <<regret|start + steps>>)
```

```text
50.0 50.0 100.0
```

- start: The price of the distance from where you started, \(\mathbf 0\), to the vector you’re compared with, at most \(B\).
  Here: \(B = 1\) and \(\eta = 0.01\), so 50.
- steps: The price of your own step lengths, each at most \(\rho\).
  Here: 10,000 steps of length at most 1, so 50.
- regret: The two add up to a ceiling on the regret.
  Here: at most 100, one hundredth of a loss per round.
- all: **If the vectors stay in the ball of radius \(B\), the losses are convex and \(\rho\)-Lipschitz, and \(\eta = B/(\rho\sqrt T)\), you stay within \(B\rho\sqrt T\) of the best fixed vector.**
:::

That’s the bound gradient descent had in lesson 14a, now with no distribution at all. The proof is lesson 14a’s step lemma: that lemma never asked where the \(\mathbf v_t\) came from, so a liar may as well supply them.

::: fold The proof, round by round
*Proof.* Fix \(\mathbf w^\star \in \mathcal H\). Track the squared distance to it, and see how much one round changes it. Add and subtract the half step:

\[ \begin{aligned} &\|\mathbf w^{(t+1)} - \mathbf w^\star\|^2 - \|\mathbf w^{(t)} - \mathbf w^\star\|^2 \\ &\quad = \Big( \|\mathbf w^{(t+1)} - \mathbf w^\star\|^2 - \|\mathbf w^{(t+\frac12)} - \mathbf w^\star\|^2 \Big) \\ &\qquad + \Big( \|\mathbf w^{(t+\frac12)} - \mathbf w^\star\|^2 - \|\mathbf w^{(t)} - \mathbf w^\star\|^2 \Big). \end{aligned} \]
Tip: How much one round changed your squared distance to the target, split into the projection and the step.

The first bracket is at most 0 by the projection lemma of lesson 14b (projecting onto a convex set never moves you further from any point of the set), since \(\mathbf w^\star \in \mathcal H\). For the second, \(\mathbf w^{(t+\frac12)} = \mathbf w^{(t)} - \eta \mathbf v_t\), and expanding \(\|\mathbf a - \eta\mathbf v\|^2 = \|\mathbf a\|^2 - 2\eta\langle \mathbf a, \mathbf v \rangle + \eta^2\|\mathbf v\|^2\) with \(\mathbf a = \mathbf w^{(t)} - \mathbf w^\star\) gives \(-2\eta \langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle + \eta^2 \|\mathbf v_t\|^2\). Finally, the subgradient inequality at \(\mathbf w^{(t)}\) with \(\mathbf u = \mathbf w^\star\) reads \(f_t(\mathbf w^\star) \ge f_t(\mathbf w^{(t)}) + \langle \mathbf w^\star - \mathbf w^{(t)}, \mathbf v_t \rangle\), that is, \(\langle \mathbf w^{(t)} - \mathbf w^\star, \mathbf v_t \rangle \ge f_t(\mathbf w^{(t)}) - f_t(\mathbf w^\star)\). Together:

\[ \begin{aligned} &\|\mathbf w^{(t+1)} - \mathbf w^\star\|^2 - \|\mathbf w^{(t)} - \mathbf w^\star\|^2 \\ &\quad \le -2\eta \big( f_t(\mathbf w^{(t)}) - f_t(\mathbf w^\star) \big) + \eta^2 \|\mathbf v_t\|^2. \end{aligned} \]
Tip: The projection never adds distance, and the slope inequality turns the step into this round’s regret, plus the step’s squared length.

So every round either brings you closer to \(\mathbf w^\star\), or you can bill its regret to the step size. Sum over \(t = 1, \dots, T\). The left side telescopes to \(\|\mathbf w^{(T+1)} - \mathbf w^\star\|^2 - \|\mathbf w^{(1)} - \mathbf w^\star\|^2\). With \(\mathbf w^{(1)} = \mathbf 0\), moving terms across and dividing by \(2\eta\):

\[ \begin{aligned} &\sum_{t=1}^T \big( f_t(\mathbf w^{(t)}) - f_t(\mathbf w^\star) \big) \\ &\quad \le \frac{\|\mathbf w^\star\|^2 - \|\mathbf w^{(T+1)} - \mathbf w^\star\|^2}{2\eta} + \frac{\eta}{2} \sum_{t=1}^T \|\mathbf v_t\|^2 \\ &\quad \le \frac{\|\mathbf w^\star\|^2}{2\eta} + \frac{\eta}{2} \sum_{t=1}^T \|\mathbf v_t\|^2. \end{aligned} \]
Tip: All rounds added: the distances cancel in a chain, leaving the first minus the last. Dropping the last only raises the ceiling.

The left side is the regret, since \(f_t(\mathbf w) = \ell(\mathbf w, z_t)\), and dropping the subtracted squared distance only makes the right side bigger. That is the first bound. If each \(\|\mathbf v_t\| \le \rho\), the sum is at most \(T\rho^2\): with \(\eta = 1/\sqrt T\) the bound is \(\frac{\sqrt T}{2}\|\mathbf w^\star\|^2 + \frac{\sqrt T}{2}\rho^2\), and with \(\|\mathbf w^\star\| \le B\) and \(\eta = B/(\rho\sqrt T)\) it is \(\frac{B\rho\sqrt T}{2} + \frac{B\rho\sqrt T}{2} = B\rho\sqrt T\). \(\blacksquare\)

A one-dimensional fight: \(\mathcal H = [-1, 1]\), the loss \(|w - z|\) (convex and 1-Lipschitz in \(w\)), and an adversary that always picks the end of the interval farthest from you.

```python
from math import sqrt

B, rho, T = 1.0, 1.0, 10_000
eta = B / (rho * sqrt(T))
w, paid, zs = 0.0, 0.0, []
for t in range(T):
    z = -1.0 if w > 0 else 1.0
    paid += abs(w - z)
    v = 1.0 if w > z else -1.0
    w = max(-B, min(B, w - eta * v))
    zs.append(z)
grid = [k / 100 - 1 for k in range(201)]
best = min(sum(abs(u - z) for z in zs) for u in grid)
print(round(paid, 1), round(best, 1), round(paid - best, 1),
      B * rho * sqrt(T))
```

It prints `10050.0 10000.0 50.0 100.0`: you pay 10,050, the best fixed point pays 10,000, and the regret of 50 is inside the promised 100. The line `w = max(-B, min(B, w - eta * v))` is the half step and the projection in one go. And the per-round inequality, checked against \(w^\star = 0.5\):

```python
from math import sqrt

B, T, w_star = 1.0, 10_000, 0.5
eta = B / sqrt(T)
w, ok, total = 0.0, True, 0.0
for t in range(T):
    z = -1.0 if w > 0 else 1.0
    v = 1.0 if w > z else -1.0
    w_next = max(-B, min(B, w - eta * v))
    drop = (w_next - w_star) ** 2 - (w - w_star) ** 2
    gap = abs(w - z) - abs(w_star - z)
    ok &= drop <= -2 * eta * gap + eta ** 2 * v * v + 1e-12
    total += gap
    w = w_next
print(ok, round(total, 1), round(w_star ** 2 / (2 * eta)
                                 + eta * T / 2, 1))
```

It prints `True 50.0 62.5`: the inequality held on all 10,000 rounds, and the regret of 50 against \(w^\star = 0.5\) sits under the first bound, \(12.5 + 50 = 62.5\).
:::

### The Perceptron comes back

Lessons 9a and 15a gave you a filter that’s a halfspace: a weight vector \(\mathbf w\) over word counts, junk when the score \(\langle \mathbf w, \mathbf x \rangle\) is positive. Labels switch to \(y \in \{-1, +1\}\), as back then, with \(+1\) for junk. Can it survive an adversary?

Not without help. In two or more dimensions, halfspaces hide the thresholds inside them: take messages \((s, 1, 0, \dots, 0)\) with a score \(s\), and weights \((-1, a, 0, \dots, 0)\). Then \(\langle \mathbf w, \mathbf x \rangle = a - s\), positive when \(s < a\): a threshold on \(s\). The adversary plays binary search, the Littlestone dimension is infinite, and every deterministic learner can be forced into a mistake on every round.

So assume more: a **margin**. If some \(\mathbf w^\star\) gives every message \(y_t \langle \mathbf w^\star, \mathbf x_t \rangle \ge 1\), all messages sit at distance at least \(1/\|\mathbf w^\star\|\) from its boundary. If also no message is longer than \(R\), nobody can binary-search for ever.

Online Gradient Descent wants convex losses, and counting mistakes isn’t one. Lesson 12b’s answer was a **convex surrogate loss**: the **hinge loss** \(\max\{0, 1 - y\langle \mathbf w, \mathbf x \rangle\}\) is convex and never below the 0-1 loss. And here’s a lovely move. Online Gradient Descent’s bound holds for *any* sequence of convex losses, so we may pick each one after seeing our own vector:

::: formula
\[ f_t(\mathbf w) = \begin{cases} \part{hinge}{\max\{0, 1 - y_t \langle \mathbf w, \mathbf x_t \rangle\}} & \text{if } \part{wrong}{y_t \langle \mathbf w^{(t)}, \mathbf x_t \rangle \le 0}, \\ \part{zero}{0} & \text{otherwise.} \end{cases} \]

```python
dot = lambda a, b: a[0] * b[0] + a[1] * b[1]
w_t, x, y = (0.4, 0.0), (-1.0, 0.0), 1
if <<wrong|y * dot(w_t, x) <= 0>>:
    f = lambda w: <<hinge|max(0, 1 - y * dot(w, x))>>
else:
    f = lambda w: <<zero|0>>
print(f(w_t))
```

```text
1.4
```

- wrong: The test looks at the vector you hold *now*: was this round a mistake?
  Here: junk with a score of \(-0.4\), so yes.
- hinge: On a mistake round, charge the hinge.
  Here: at your vector it’s 1.4, at least 1.
- zero: On a correct round, charge nothing.
- all: **Charge the hinge only on the rounds where the filter was wrong.** Both cases are convex, and \(f_t(\mathbf w^{(t)})\) is at least 1 on a mistake and 0 otherwise, so it’s never below your mistake count.
:::

[[diagram:surrogate]]

Now run Online Gradient Descent on these, with \(\mathcal H = \mathbb R^n\) (nothing to project). On a correct round \(f_t\) is zero, so \(\mathbf v_t = \mathbf 0\). On a mistake round the hinge is at least 1 at \(\mathbf w^{(t)}\), so the max is on its linear piece, whose gradient is \(-y_t \mathbf x_t\). The update becomes

\[ \mathbf w^{(t+1)} = \begin{cases} \mathbf w^{(t)} + \eta\, y_t \mathbf x_t & \text{if } y_t \langle \mathbf w^{(t)}, \mathbf x_t \rangle \le 0, \\ \mathbf w^{(t)} & \text{otherwise.} \end{cases} \]
Tip: On a mistake, add the message to the weights, signed by its label and scaled by the step size. Otherwise change nothing.

On a mistake, add the message to the weights, signed by its label. That’s lesson 9a’s Perceptron, with a step size.

Does the step size matter? Write \(\mathcal M\) for the set of rounds with an update. The weights start at \(\mathbf 0\), so they’re a sum of past updates, and the prediction on round \(t\) is

::: formula
\[ \part{pred}{\operatorname{sign}\langle \mathbf w^{(t)}, \mathbf x_t \rangle} = \operatorname{sign}\Big( \part{eta}{\eta} \part{past}{\sum_{i \in \mathcal M,\, i < t}} \part{vote}{y_i \langle \mathbf x_i, \mathbf x_t \rangle} \Big). \]

```python
dot = lambda a, b: a[0] * b[0] + a[1] * b[1]
M = [((1.0, 0.0), 1), ((0.5, 0.5), -1)]     # past mistakes
x, eta = (0.2, 0.9), 1.0
total = <<past|sum(<<vote|y * dot(xi, x)>> for xi, y in M)>>
print(<<pred|1 if <<eta|eta>> * total > 0 else -1>>)
```

```text
-1
```

- vote: One past mistake: how similar that message is to the new one, signed by its label.
  Here: \(0.2\) and \(-0.55\).
- past: Add the votes of all earlier mistake rounds.
  Here: \(-0.35\).
- eta: The step size multiplies every vote by the same positive number.
- pred: The sign of the total (\(+1\) if positive, \(-1\) otherwise).
  Here: keep.
- all: **The prediction is a vote of past mistakes, and \(\eta > 0\) can’t change who wins it.**
:::

So the mistake rounds are the same for every \(\eta > 0\), and we may as well take \(\eta = 1\). That’s the online **Perceptron**.

**Theorem (the online Perceptron’s mistake bound).** Run the Perceptron on any sequence \((\mathbf x_1, y_1), \dots, (\mathbf x_T, y_T)\), let \(R = \max_t \|\mathbf x_t\|\), and let \(\mathcal M\) be the rounds on which it updates. Then for every \(\mathbf w^\star\),

\[ \begin{aligned} |\mathcal M| &\le \sum_{t \in \mathcal M} [1 - y_t\langle \mathbf w^\star, \mathbf x_t \rangle]_+ \\ &\quad + R\|\mathbf w^\star\| \sqrt{\sum_{t \in \mathcal M} [1 - y_t\langle \mathbf w^\star, \mathbf x_t \rangle]_+} \\ &\quad + R^2\|\mathbf w^\star\|^2. \end{aligned} \]
Tip: Mistakes are at most the comparison’s shortfall, plus a mixed term, plus (message length times comparison length) squared.

In particular, if \(y_t \langle \mathbf w^\star, \mathbf x_t \rangle \ge 1\) for every \(t\), then \(|\mathcal M| \le R^2 \|\mathbf w^\star\|^2\).

Here \([a]_+ = \max\{0, a\}\), so each term of the sum is the hinge loss of \(\mathbf w^\star\) on that round: its **shortfall**, 0 when it clears the margin. Call the sum \(C\).

::: formula
\[ \part{count}{|\mathcal M|} \le \part{short}{C} + \part{fix}{R\|\mathbf w^\star\| \sqrt{C}} + \part{margin}{R^2\|\mathbf w^\star\|^2}. \]

```python
from math import sqrt

R, norm, C = 1.0, 6.0, 30.0
short = <<short|C>>
fix = <<fix|R * norm * sqrt(C)>>
margin = <<margin|R ** 2 * norm ** 2>>
print(round(fix, 1), <<count|round(short + fix + margin, 1)>>)
```

```text
32.9 98.9
```

- short: What \(\mathbf w^\star\) itself falls short by, added over your mistake rounds.
  Here: 30.
- margin: Lesson 9a’s \((RB)^2\): message size times comparison size, squared.
  Here: 36.
- fix: A correction that mixes the two.
  Here: 32.9.
- count: Your mistakes are under the sum.
  Here: at most 98.9, so at most 98.
- all: **The Perceptron’s mistakes are at most the comparison’s shortfall, plus a correction, plus \((R\|\mathbf w^\star\|)^2\). With a margin on every message only the last term is left, however the adversary orders them.**
:::

::: fold The proof: the regret bound, then a parabola
*Proof.* Apply Online Gradient Descent’s first bound to the surrogates \(f_t\), with \(\mathbf v_t = -y_t\mathbf x_t\) on update rounds and \(\mathbf 0\) otherwise:

\[ \sum_{t=1}^T f_t(\mathbf w^{(t)}) - \sum_{t=1}^T f_t(\mathbf w^\star) \le \frac{\|\mathbf w^\star\|^2}{2\eta} + \frac{\eta}{2} \sum_{t=1}^T \|\mathbf v_t\|^2. \]
Tip: Gradient descent’s first bound, applied to the surrogate losses.

Three substitutions. First, \(f_t(\mathbf w^{(t)}) \ge 1\) on each update round and 0 elsewhere, so the first sum is at least \(|\mathcal M|\). Second, \(f_t(\mathbf w^\star)\) is the hinge shortfall on update rounds and 0 elsewhere, so the second sum is \(C\). Third, \(\|\mathbf v_t\|^2 = \|\mathbf x_t\|^2 \le R^2\) on update rounds and 0 elsewhere, so the last sum is at most \(|\mathcal M| R^2\). So, for every \(\eta > 0\),

\[ |\mathcal M| - C \le \frac{\|\mathbf w^\star\|^2}{2\eta} + \frac{\eta}{2} |\mathcal M| R^2. \]
Tip: Three substitutions turned the regret bound into a statement about the number of mistake rounds.

The run, and therefore \(|\mathcal M|\), is the same for every \(\eta\), so we may choose \(\eta\) after the fact (if \(|\mathcal M| = 0\) there is nothing to prove). The choice \(\eta = \|\mathbf w^\star\|/(R\sqrt{|\mathcal M|})\) makes both terms equal to \(\frac12 R\|\mathbf w^\star\|\sqrt{|\mathcal M|}\), so

\[ |\mathcal M| - R\|\mathbf w^\star\| \sqrt{|\mathcal M|} - C \le 0. \]
Tip: With the best step size chosen afterwards, the mistakes minus a square-root term minus the shortfall can’t be positive.

Now solve for \(|\mathcal M|\). Write \(x = |\mathcal M|\), \(b = R\|\mathbf w^\star\|\), \(c = C\), all nonnegative, so \(x - b\sqrt x - c \le 0\). Put \(y = \sqrt x\): then \(y^2 - by - c \le 0\), and a parabola that opens upward is at most 0 only between its roots, so \(y \le \frac{b + \sqrt{b^2 + 4c}}{2}\). Squaring, \(x \le \frac{2b^2 + 4c + 2b\sqrt{b^2 + 4c}}{4} = \frac{b^2}{2} + c + \frac b2 \sqrt{b^2 + 4c}\). Finally \(\sqrt{b^2 + 4c} \le b + 2\sqrt c\) (square both sides: \(b^2 + 4c \le b^2 + 4b\sqrt c + 4c\)), so \(x \le \frac{b^2}{2} + c + \frac{b^2}{2} + b\sqrt c = c + b^2 + b\sqrt c\). If \(\mathbf w^\star\) has margin on every message, \(c = 0\) and \(x \le b^2 = R^2\|\mathbf w^\star\|^2\). \(\blacksquare\)

The last step on random numbers: the largest \(x\) with \(x - b\sqrt x - c \le 0\) is the square of the right root.

```python
import random
from math import sqrt

rng = random.Random(5)
for trial in range(10_000):
    b, c = rng.uniform(0, 10), rng.uniform(0, 10)
    root = ((b + sqrt(b * b + 4 * c)) / 2) ** 2
    assert abs(root - b * sqrt(root) - c) < 1e-9
    assert root <= c + b * b + b * sqrt(c) + 1e-9
print("x <= c + b^2 + b*sqrt(c) in 10,000 random checks")
```

It prints `x <= c + b^2 + b*sqrt(c) in 10,000 random checks`.
:::

Margin is what takes realizability’s place here. A halfspace that labels every message correctly but only by a hair still leaves the Perceptron open to a great many mistakes.

[[lab-act3]]

::: fold Three runs: the step size, a shortfall, and an adversary
The step size, on 200 random messages. The `assert` checks on every round that the score equals the vote over past mistakes.

```python
import random

dot = lambda a, b: sum(ai * bi for ai, bi in zip(a, b))
sign = lambda s: 1 if s > 0 else -1
for eta in (1.0, 0.01):
    rng, w, M, signs = random.Random(8), [0.0] * 3, [], []
    for t in range(200):
        x = [rng.uniform(-1, 1) for _ in range(3)]
        y = sign(x[0] - x[1] + 0.3 * x[2])
        dual = eta * sum(yi * dot(xi, x) for xi, yi in M)
        assert abs(dot(w, x) - dual) < 1e-9
        signs.append(sign(dot(w, x)))
        if y * dot(w, x) <= 0:
            M.append((x, y))
            w = [wi + eta * y * xi for wi, xi in zip(w, x)]
    print(eta, len(M), sum(signs))
```

It prints `1.0 19 -2` and `0.01 19 -2`: the same 19 updates and identical predictions.

The whole theorem on a run with no promised margin. Labels come from \(\mathbf u = (0.6, 0.8)\) and the comparison vector is \(\mathbf w^\star = \mathbf u / 0.1\), of norm 10:

```python
import random
from math import hypot, sqrt

rng, gamma, u = random.Random(2), 0.1, (0.6, 0.8)
dot = lambda a, b: a[0] * b[0] + a[1] * b[1]
w_star = (u[0] / gamma, u[1] / gamma)
w, M, R, hinge = (0.0, 0.0), 0, 0.0, 0.0
while M < 40:
    x = (rng.uniform(-1, 1), rng.uniform(-1, 1))
    y = 1 if dot(u, x) > 0 else -1
    if y * dot(w, x) <= 0:
        M, R = M + 1, max(R, hypot(*x))
        hinge += max(0.0, 1 - y * dot(w_star, x))
        w = (w[0] + y * x[0], w[1] + y * x[1])
norm = hypot(*w_star)
b, c = R * norm, hinge
print(M, round(c, 1), round(M - b * sqrt(M) - c, 1))
print(round(c + b * sqrt(c) + b * b, 1))
```

It prints `40 22.0 -66.3` and `261.9`: after 40 mistakes the shortfall is 22.0, the quantity \(|\mathcal M| - R\|\mathbf w^\star\|\sqrt{|\mathcal M|} - C\) is negative as the proof requires, and the bound is far above 40. (Here \(R\) is the longest message among the update rounds, which is all the proof uses.)

And an adversary that always sends the message you get most wrong, from 5,000 that \(\mathbf u\) separates with margin \(\gamma = 0.1\) (every \(|\langle \mathbf u, \mathbf x \rangle| \ge 0.1\), \(\|\mathbf x\| \le 1\)):

```python
import random
from math import hypot

rng, gamma, u = random.Random(2), 0.1, (0.6, 0.8)
dot = lambda a, b: a[0] * b[0] + a[1] * b[1]
pool = []
while len(pool) < 5000:
    x = (rng.uniform(-1, 1), rng.uniform(-1, 1))
    if hypot(*x) <= 1 and abs(dot(u, x)) >= gamma:
        pool.append((x, 1 if dot(u, x) > 0 else -1))

def perceptron(eta):
    w, M = (0.0, 0.0), 0
    while True:
        bad = [(y * dot(w, x), x, y) for x, y in pool
               if y * dot(w, x) <= 0]
        if not bad:
            return M
        s, x, y = min(bad)
        M += 1
        w = (w[0] + eta * y * x[0], w[1] + eta * y * x[1])

print(perceptron(1.0), perceptron(0.01), round(1 / gamma ** 2))
```

It prints `28 28 100`. With \(\mathbf w^\star = \mathbf u/\gamma\) every message has a signed score of at least 1 and \(R \le 1\), so the theorem allows at most \((R/\gamma)^2 \le 100\) mistakes. This adversary manages 28, at either step size.
:::

### What the learners cost, and building them

::: fold Pseudocode, time per round, and a build-it challenge
Write \(n\) for the number of features of a message and \(d\) for the number of experts.

```
WeightedMajority(d, T):
  η ← sqrt(2 log(d) / T); w̃ ← (1, ..., 1)
  each round: w ← w̃ / sum(w̃); follow expert i with prob. w_i
              receive costs v; w̃_i ← w̃_i · exp(−η v_i) for all i

OnlineGradientDescent(η):
  w ← 0
  each round: predict w; receive z
              v ← a subgradient of ℓ(·, z) at w
              w ← projection onto H of (w − η v)

Perceptron:
  w ← 0
  each round: receive x; predict sign⟨w, x⟩; receive y
              if y⟨w, x⟩ ≤ 0: w ← w + y x
```

**Weighted-Majority** stores \(d\) weights and spends \(O(d)\) time per round (plus \(d\) rule evaluations when the experts are rules). With the imitators, \(d\) is about \(T^L\) and each runs SOA, so that construction proves learnability but is not a practical filter. **Online Gradient Descent** and the **Perceptron** keep one vector: \(O(n)\) space and \(O(n)\) time per round (\(O(s)\) for a message with \(s\) nonzero word counts), plus the projection, which for a ball of radius \(B\) is a rescaling in \(O(n)\). These two are what a real mail system can afford. Compare lesson 21a’s learners, which keep the version space: \(O(|\mathcal H|)\) per round for Consistent and Halving, and a game-tree search for SOA.

**Build it yourself,** with only the standard library.

```python
from math import exp, log, sqrt

costs = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0]] * 50
points = [((1, 0), 1), ((0, 1), -1), ((1, 1), 1),
          ((-1, 0.5), -1), ((0.5, -1), 1), ((0.2, 0.9), -1)]

def weighted_majority(costs, eta): ...
def perceptron(points, eta=1.0): ...

if __name__ == "__main__":
    paid, best = weighted_majority(costs, sqrt(2 * log(3) / 200))
    assert paid - best <= sqrt(2 * log(3) * 200)
    assert round(paid, 2) == 61.48 and best == 50
    assert perceptron(points) == perceptron(points, 0.01) == 4
    print("all asserts pass")
```

1. `weighted_majority(costs, eta)` runs the algorithm on the list of cost vectors, three experts over 200 rounds, and returns your total expected cost and the best expert’s total. Before you run it, work out the best expert’s total by hand: in each block of four rounds, how much does each expert pay?
2. `perceptron(points, eta)` presents the points in order, over and over, until a full pass makes no update, and returns the number of updates. Check that `eta` doesn’t matter.
3. Then write the punisher and the steady adversary from the ten-expert fold as functions of the weights, and confirm that your `weighted_majority`, fed by them round by round, gives the regrets 12.0 and 48.4 at \(\eta = 0.048\) over 2,000 rounds.
:::

### What people get wrong

**“Randomizing just adds noise to the filter.”** Without it, no learner has sublinear regret even against two constant rules. The coin works because the label is committed before it lands, and the guarantee is about the expected number of mistakes.

**“The Weighted-Majority bound needs a random adversary.”** It holds for every sequence of costs, including ones chosen after studying your weights. The only expectation is over your own coin.

**“The Perceptron learns any separable stream with few mistakes.”** Only with a margin. Without one, an adversary can binary-search the boundary forever. For messages of a given size, the bound \(R^2\|\mathbf w^\star\|^2\) is large exactly when the margin \(1/\|\mathbf w^\star\|\) is small.

### Concept check

Write your answers down, with your reasoning, before you open the folds.

**1.** The proof of Weighted-Majority’s theorem assumes \(T > 2 \log d\). Where does Step 2 or 3 use it? Is it truly needed for those inequalities? And why is the final bound \(\sqrt{2 \log(d)\, T}\) still true when \(T \le 2 \log d\)?

::: fold Check your answer to question 1
It gives \(\eta < 1\). Step 2 uses that to put \(a = \eta v_{t,i}\) in \([0, 1]\), where it proved \(e^{-a} \le 1 - a + a^2/2\), and Step 3 uses it to get \(b < 1\), so that \(\log(1 - b)\) exists. Look closer, though, and neither is fragile: \(g'(a) \ge 0\) for every \(a \ge 0\), so the first inequality holds there too, and \(a - a^2/2\) is never above \(1/2\), so \(b \le 1/2\) whatever \(\eta\) is. The condition keeps the proof’s bookkeeping simple. For \(T \le 2 \log d\) the final bound needs no proof at all: then \(\sqrt{2 \log(d)\, T} \ge T\), and no regret can exceed \(T\), since each round costs between 0 and 1.
:::

**2.** A week of mail has 100 experts and 5,000 rounds. Which \(\eta\) does Weighted-Majority use, what regret does it guarantee, and what is that per round? In a later week the filter is a halfspace with messages of norm at most \(R = 1\), and a comparison vector with \(\|\mathbf w^\star\| = 4\) has total hinge shortfall 9 over the stream. At most how many mistakes can the Perceptron make?

::: fold Check your answer to question 2
\(\eta = \sqrt{2 \ln 100/5000} \approx 0.0429\), regret at most \(\sqrt{2 \ln(100) \cdot 5000} \approx 214.6\), about 0.043 per round. For the Perceptron, \(C = 9\) and \(R\|\mathbf w^\star\| = 4\): at most \(9 + 4 \cdot 3 + 16 = 37\) mistakes. (The shortfall over the whole stream is at least the shortfall over the mistake rounds, so using 9 is safe. \(R^2\|\mathbf w^\star\|^2 = 16\) alone would be wrong: \(\mathbf w^\star\) doesn’t clear the margin everywhere.)
:::

### One problem to chew on

**Problem 1 (not knowing the horizon).** Weighted-Majority and Online Gradient Descent both choose their step size from the number of rounds \(T\), which a mail filter running forever doesn’t know. Suppose an algorithm, told \(T\), has regret at most \(\alpha\sqrt T\), and keeps that bound if the game stops early. Run it afresh on round \(1\), then on rounds \(2, 3\), then on \(4, \dots, 7\), and in general on the \(2^m\) rounds \(t = 2^m, \dots, 2^{m+1} - 1\), each time telling it the length of the period. Show that the total regret after any \(T\) rounds is at most \(\frac{\sqrt 2}{\sqrt 2 - 1}\,\alpha\sqrt T\).

::: fold A hint for Problem 1
Regret against one fixed rule \(h\) over all rounds is a sum over periods. What can each period’s share be at most? Then you have a geometric series.
:::

::: fold The answer to Problem 1
Fix any \(h\). Your total loss minus \(h\)’s is the sum over periods of the same difference within the period, and each is at most that period’s regret, \(\alpha\sqrt{2^m}\), because \(h\) is one of the rules that regret covers. If round \(T\) falls in period \(M\), then \(2^M \le T\), and the last period may be cut short, which the bound allows. So the total is at most \(\alpha \sum_{m=0}^{M} (\sqrt 2)^m = \alpha\, \frac{(\sqrt2)^{M+1} - 1}{\sqrt2 - 1} \le \alpha\, \frac{\sqrt 2\,(\sqrt 2)^{M}}{\sqrt 2 - 1} \le \frac{\sqrt2}{\sqrt2 - 1}\,\alpha\sqrt T\). This is the **doubling trick**.
:::
