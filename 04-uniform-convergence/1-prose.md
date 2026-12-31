# Uniform Convergence

## The lucky row

“Another prize draw in my inbox. I thought you’d fixed this.”

You thought so too. The dashboard said so.

Your team built it to keep everyone honest. Every Monday, users label 60 fresh messages by hand. The dashboard has one row for each of thirty one-feature hypotheses, \(h_1, \dots, h_{30}\), where \(h_j\) says junk exactly when feature \(j\) is present. Each row shows its empirical risk on this week’s labels, the share it gets wrong. Then you do the obvious thing, which is ERM by hand: you ship the top row, the one with the fewest mistakes.

And every week, production lets you down. Production counts the shipped hypothesis’s mistakes on the thousands of messages users label after it goes live, so many that its number is as good as the true risk. On average, the dashboard promises **18%**. Production reports **28%**.

So you check the code. The counting is right. The labels are drawn fairly, nobody peeks, and no row is computed on the wrong data. Every number on the dashboard is correct, and the one number you act on is wrong by ten points on average, nearly always in the same direction.

How can correct numbers mislead you every single week? Let’s catch it in a world small enough to count on your fingers.

## Two rules that know nothing

Take a dashboard with two rows. Rule A says junk when a message was sent at night. Rule B says junk when it has an attachment. In this little world neither has anything to do with junk: each is wrong on half of all mail, like a coin, and they make their mistakes independently of each other.

Your users label just two messages. So each row shows 0, 0.5 or 1: no mistakes, one, or two. You ship whichever shows less.

::: guess
Both rules are truly wrong half the time. Over many Mondays, what does the number next to the shipped rule average?

- 50%: That’s what each row averages on its own. But you don’t get a row on its own, you get the lower one of two.
+ 31%: Yes. Nineteen points of pure flattery, from two rules that know nothing at all.
- 25%: Lower is the right direction, but not that low. Count it below.

---

Count it. One rule on two labels has four equally likely stories (right right, right wrong, wrong right, wrong wrong), so it shows 0 once, 0.5 twice and 1 once. Two rules give \(4 \times 4 = 16\) equally likely Mondays:

| mistakes shown by the lower row | how that happens | Mondays out of 16 |
|---|---|---|
| 0 | at least one rule got both right | 7 |
| 1 | both rules made a mistake, but not both made two | 8 |
| 2 | both rules got both wrong | 1 |

The average shown is \((7 \times 0 + 8 \times 0.5 + 1 \times 1)/16 = 5/16\), a little over 0.31.
:::

Neither rule got any better. You just looked twice and kept the nicer answer.

::: talk
**One Row:** I don’t see the problem. Average what I show over all the Mondays and you get exactly my true risk, 50%.

**Top Row:** Average what *I* show and you get 31%.

**One Row:** You’re not even a different rule. Some weeks you’re me, some weeks you’re B.

**Top Row:** Exactly. I’m whoever had the better week. That’s how I got the job.

**One Row:** So on the Mondays when you’re me, I wasn’t having a typical Monday.

**Top Row:** Often you were having a lovely one. Production won’t.
:::

That’s the whole bug, in miniature: **each row is honest, and the row you pick for being smallest is not.** Now let’s watch it happen on your real dashboard.

::: /guess

## Thirty rows, one lucky

The team can’t see true risks. We can, if we build the world ourselves. Every message is junk or keep with equal chance. Feature \(j\) agrees with the label except on a fraction \(r_j\) of messages, independently of the other features, so the true risk of \(h_j\) is exactly \(r_j\). Row 1 is wrong on 25% of mail, and each row after it is wrong half a point more often: \(r_j = 0.25 + 0.005\,(j - 1)\). So \(h_1\) is the best in the class at 0.25, \(h_{11}\) has 0.30, and \(h_{30}\), the worst, has 0.395.

Two numbers will follow us around, both from lesson 3. The **empirical risk** \(L_S(h)\) is what a row shows: the average loss of \(h\) over the labelled examples in your training sequence \(S\). The **true risk** \(L_{\mathcal D}(h)\) is the average loss on a fresh example, drawn from the distribution \(\mathcal D\) that your mail comes from. The loss \(\ell(h, z)\) scores \(h\) on one example \(z\), a message with its label, and ours is the simplest there is: 1 for a mistake, 0 otherwise.

Now watch a single row. Over eight Mondays of 60 labels each, \(h_{11}\) made 17, 24, 18, 14, 19, 12, 20 and 20 mistakes. It wobbles a lot: one week it looked like a 20% hypothesis, another like a 40% one. But it wobbles both ways, and all together it made 144 mistakes on 480 labels, exactly 0.300.

That fairness has a name. For a hypothesis \(h\) that you fix before the labels arrive, the average of \(L_S(h)\) over all possible training sequences is its true risk:

\[ \mathbb E_S[L_S(h)] = L_{\mathcal D}(h). \]
Tip: If you choose a hypothesis before seeing any labels, its score on your examples is right on average: too high some weeks, too low others, with no lean either way.
Formal: \(L_S(h)\) is an unbiased estimator of \(L_{\mathcal D}(h)\) for a fixed \(h\) and i.i.d. examples.

Here \(\mathbb E_S\) means “averaged over every training sequence \(S\) that could arrive”. An estimate like this, right on average, is called **unbiased**.

Now sort one typical Monday the way the team sees it, lowest first. The last column is something only we can compute, the row’s **luck**: what it shows minus what it really is. Negative luck means the row looks better than it is.

| rank | row | mistakes of 60 | empirical risk | true risk | luck |
|---|---|---|---|---|---|
| 1 | \(h_7\) | 11 | 0.183 | 0.280 | −0.097 |
| 2 | \(h_2\) | 14 | 0.233 | 0.255 | −0.022 |
| 3 | \(h_6\) | 14 | 0.233 | 0.275 | −0.042 |
| 4 | \(h_{14}\) | 14 | 0.233 | 0.315 | −0.082 |
| 5 | \(h_{17}\) | 15 | 0.250 | 0.330 | −0.080 |
| 6 | \(h_5\) | 16 | 0.267 | 0.270 | −0.003 |
| 7 | \(h_{15}\) | 16 | 0.267 | 0.320 | −0.053 |
| 8 | \(h_3\) | 17 | 0.283 | 0.260 | +0.023 |

::: guess
The best hypothesis in the class, \(h_1\), truly wrong on only 25% of mail, didn’t make the top eight. Out of 30 rows, where did it land this Monday?

- 9th: Just off the screen would be bad luck of the mild sort. It was worse than that.
+ 14th: Yes. The best you own, buried in the middle of the pack with 19 mistakes, 0.317.
- 29th: Not that bad. Its week was unlucky, not a disaster.

---

Rank 14. Now read down the luck column: the top seven rows all have negative luck. The winner, \(h_7\), shows 18% and is really a 28% hypothesis. The pigeon from lesson 1 would like to ship it immediately.
:::

Sorting by empirical risk sorts by true risk *plus luck*, so the top of the list is where the lucky rows pile up. It’s called the **winner’s curse**. The name comes from auctions: among many bidders guessing what an oil lease is worth, the one who wins is usually the one who guessed too high.

[[diagram:winners-curse]]

::: /guess

It isn’t just this Monday, or this world. Write \(h_S\) for the hypothesis ERM returns on \(S\), the shipped row. Then for every finite class and every distribution, the three numbers below always come in this order.

**Proposition (the winner’s curse).** For a finite class \(\mathcal H\), any distribution \(\mathcal D\) and any ERM output \(h_S\) on \(S \sim \mathcal D^m\):

::: formula
\[ \part{shown}{\mathbb E_S\big[L_S(h_S)\big]} \;\le\; \part{best}{\min_{h \in \mathcal H} L_{\mathcal D}(h)} \;\le\; \part{found}{\mathbb E_S\big[L_{\mathcal D}(h_S)\big]} \]

```python
from itertools import product

true = [0.5, 0.5]
one = list(product([0, 1], repeat=2))
shown = found = 0
for week in product(one, one):
    L_S = [sum(w) / 2 for w in week]
    j = L_S.index(min(L_S))
    <<shown|shown += L_S[j] / 16>>
    <<found|found += true[j] / 16>>
<<best|best = min(true)>>
print(shown, best, found)
```

```text
0.3125 0.5 0.5
```

- best: The smallest true risk any row has. \(\min_{h \in \mathcal H}\) reads “the smallest value, over every \(h\) in \(\mathcal H\)”. It doesn’t change from week to week.
  Here: both rules are truly wrong half the time, so 0.5.
- shown: What the dashboard says about the shipped row, \(L_S(h_S)\), averaged over all weeks.
  Here: the 16 Mondays you counted, 5/16.
- found: What production finds for the shipped row, its true risk, averaged the same way.
  Here: whichever rule wins, it’s truly 0.5.
- all: On average the dashboard shows the winner at or below the best in the class, and production finds it at or above.
  Here: 0.31 shown, 0.5 and 0.5. In your thirty-row world it’s 0.18 shown, 0.25 best, 0.28 found.
:::

The trick of the proof fits in two sentences. The winner never shows more than any fixed row shows, and a fixed row is unbiased. And whatever wins is still a member of the class, so it can’t truly beat the best member.

::: fold The proof, and your dashboard over 10,000 Mondays
*Proof.* Start with the left inequality. Pick any fixed hypothesis \(h' \in \mathcal H\). Since \(h_S\) minimizes the empirical risk, \(L_S(h_S) \le L_S(h')\) for every training sequence \(S\). An inequality that holds for every outcome survives taking expectations, so \(\mathbb E[L_S(h_S)] \le \mathbb E[L_S(h')]\), and the right side is \(L_{\mathcal D}(h')\) because a fixed row is unbiased. This holds for every \(h'\), so it holds for the one with the smallest true risk.

For the right inequality: whatever \(S\) is, \(h_S\) is in \(\mathcal H\), so its true risk is at least the smallest true risk in \(\mathcal H\). Take expectations. \(\blacksquare\)

Notice where unbiasedness was used: only for a row chosen *before* the labels. The proof never says \(\mathbb E[L_S(h_S)] = \mathbb E[L_{\mathcal D}(h_S)]\), and that would be false, because \(h_S\) is chosen by looking at \(S\).

Why is a fixed row unbiased? Recall from lesson 3 that the loss \(\ell(h, z)\) scores \(h\) on one example \(z = (x, y)\), that the true risk is the expected loss on a fresh example, and that the empirical risk is the average loss on the \(m\) examples \(z_1, \dots, z_m\) you have. For junk filtering it’s the 0-1 loss, \(\mathbb 1[h(x) \ne y]\): 1 for a mistake, 0 otherwise. Each \(z_i\) is drawn from \(\mathcal D\), so each \(\ell(h, z_i)\) has expectation \(L_{\mathcal D}(h)\). The expectation of a sum is the sum of the expectations (**linearity of expectation**, which needs no independence), so

\[ \mathbb E_{S \sim \mathcal D^m}[L_S(h)] = \frac{1}{m} \sum_{i=1}^m \mathbb E[\ell(h, z_i)] = L_{\mathcal D}(h). \]
Tip: The empirical risk is an average of \(m\) losses, each of which is on average the true risk, so the whole average comes out to the true risk too.
Formal: Linearity of expectation; \(h\) is fixed before \(S\) is drawn.

The middle term moves the average inside the sum; each of the \(m\) pieces is \(L_{\mathcal D}(h)\), and dividing by \(m\) brings the total back to one of them.

Here is week 1 of \(h_{11}\), with each message shrunk to the one feature bit that \(h_{11}\) reads: 9 false alarms, 8 missed junk messages and 43 correct labels.

```python
def h(x):
    return x

def loss(h, z):
    x, y = z
    return int(h(x) != y)

S = ([(1, 0)] * 9 + [(0, 1)] * 8
     + [(1, 1)] * 25 + [(0, 0)] * 18)
L_S = sum(loss(h, z) for z in S) / len(S)
L_D = 1 * 0.30 + 0 * 0.70
print(len(S), round(L_S, 3), L_D)
```

It prints `60 0.283 0.3`.

And one row over 10,000 weeks instead of eight. A week’s mistake count is 60 coin flips that each say “mistake” with probability 0.30.

```python
import random

rng, r, m, weeks = random.Random(0), 0.30, 60, 10_000
k = [rng.binomialvariate(m, r) for _ in range(weeks)]
print(round(sum(k) / m / weeks, 4))
print(round(sum(abs(x - m * r) > 6 for x in k) / weeks, 4))
```

It prints `0.2995` and `0.0635`: the average sits on 0.30, and in about 6% of weeks this one row is off by more than 10 points.

Finally the three numbers of the proposition, for all thirty rows. `rng.random()` breaks ties, so a tie never quietly favors a better row.

```python
import random

rng, m, weeks = random.Random(0), 60, 10_000
r = [0.25 + 0.005 * j for j in range(30)]
shown = shipped = 0.0
for _ in range(weeks):
    L_S = [rng.binomialvariate(m, p) / m for p in r]
    h_S = min(range(30), key=lambda j: (L_S[j], rng.random()))
    shown += L_S[h_S]
    shipped += r[h_S]
print(round(shown / weeks, 4), min(r), round(shipped / weeks, 4))
```

It prints `0.1791 0.25 0.2755`.
:::

## Would a bigger dashboard help?

Your teammate has a pull request: add every two-feature hypothesis, so the dashboard grows from 30 rows to 465. More choice, better winner. Merge it?

[[lab]]

## A promise about every row

Give the lab more labels and watch: the luck shrinks all down the dashboard, and once all of it is small, the winner has nowhere to hide.

So here’s the way out. Don’t try to guess *which* row got lucky. Demand that **no row at all** is off by much. A promise about every row can’t be dodged by picking: whichever row ERM chooses, the promise was already made about it.

Call the tolerance \(\varepsilon\) (epsilon), the accuracy parameter of lesson 3.

**Definition (ε-representative sample).** A training sequence \(S\) is **\(\varepsilon\)-representative** (with respect to the domain \(Z\) of all possible examples, a hypothesis class \(\mathcal H\), a loss function \(\ell\) and a distribution \(\mathcal D\)) if

::: formula
\[ \part{all}{\forall h \in \mathcal H}, \quad \part{size}{\big|\part{luck}{L_S(h) - L_{\mathcal D}(h)}\big|} \part{small}{\le \varepsilon}. \]

```python
# row: (mistakes out of 60, true risk)
rows = {7: (11, 0.280), 14: (14, 0.315), 18: (28, 0.335)}
eps = 0.1
<<luck|luck = [k / 60 - r for k, r in rows.values()]>>
<<size|size = [abs(v) for v in luck]>>
ok = <<all|all(<<small|s <= eps>> for s in size)>>
print([round(s, 3) for s in size], ok)
```

```text
[0.097, 0.082, 0.132] False
```

- luck: One row’s luck: what it shows minus what it truly is.
  Here: three rows of the typical Monday, the lucky \(h_7\) and \(h_{14}\) and the unlucky \(h_{18}\).
- size: The bars around a number drop its sign. Lucky or unlucky, only the distance counts.
  Here: 0.097, 0.082 and 0.132.
- small: That distance may be at most \(\varepsilon\).
  Here: \(h_{18}\) breaks the limit of 0.1.
- all: \(\forall\) reads “for every”. One bad row spoils the whole week.
  Here: `False`. Those 60 labels were 0.132-representative (the worst of all thirty rows is \(h_{18}\)), but not 0.1-representative.
:::

[[diagram:representative]]

A good week is enough for both of your manager’s lines.

**Lemma (a representative sample makes ERM good).** If \(S\) is \(\varepsilon\)-representative, then every ERM output \(h_S \in \operatorname{argmin}_{h \in \mathcal H} L_S(h)\) satisfies both of these:

::: formula
\[ \begin{gathered} \part{prod}{L_{\mathcal D}(h_S)} \le \part{dash}{L_S(h_S) + \varepsilon} \\ L_{\mathcal D}(h_S) \le \part{best}{\min_{h \in \mathcal H} L_{\mathcal D}(h) + 2\varepsilon} \end{gathered} \]

```python
eps = 28 / 60 - 0.335
<<prod|found = 0.280>>
<<dash|promise_1 = 11 / 60 + eps>>
<<best|promise_2 = 0.25 + 2 * eps>>
print(found, round(promise_1, 3), round(promise_2, 3))
```

```text
0.28 0.315 0.513
```

- prod: What production will find for the shipped row. \(\operatorname{argmin}\) is the set of rows tied for the smallest empirical risk, and \(h_S\) is one of them.
  Here: \(h_7\), truly 0.280.
- dash: The dashboard’s number plus one \(\varepsilon\).
  Here: \(h_7\) showed 11 mistakes of 60, and the week’s \(\varepsilon\) is 0.132, so 0.315.
- best: The best true risk in the class plus two \(\varepsilon\).
  Here: \(0.25 + 2 \times 0.132\), about 0.513.
- all: The shipped row is at most \(\varepsilon\) worse than the dashboard says, and at most \(2\varepsilon\) worse than the best.
  Here: 0.280 is inside both.
:::

Those are the two lines your manager wants on the release note. And the proof is three small hops, each one a thing you already know.

*Proof.* The first promise is the definition applied to the row \(h_S\). That’s allowed although \(h_S\) depends on \(S\), because the definition covers every row. For the second, take any \(h \in \mathcal H\).

::: steps
From the shipped row’s truth to its dashboard number: \(L_{\mathcal D}(h_S) \le L_S(h_S) + \varepsilon\).
Why: the sample is representative, and \(h_S\) is a row.

From the shipped row to any other row: \(L_S(h_S) + \varepsilon \le L_S(h) + \varepsilon\).
Why: ERM picked \(h_S\), so no row shows less.

From that row’s dashboard number back to its truth: \(L_S(h) + \varepsilon \le L_{\mathcal D}(h) + 2\varepsilon\).
Why: representative again, this time for \(h\).
:::

The two ends hold for every \(h\), so also for the best one. \(\blacksquare\)

So to ship within \(\varepsilon\) of the best, you only need an \(\varepsilon/2\)-representative sample: for 0.05, every row accurate to 0.025. The 2 can’t be avoided. One half is the winner’s good luck, the other is the best row’s bad luck, and both can happen on the same Monday.

::: questions
**I can’t see the true risks. So how do I know whether this Monday’s labels are representative?**

You don’t, and you never will. What you *can* know, before a single label arrives, is that a batch of a given size comes out that way at least so often. That’s where we’re going.

**Does the lemma find me the best row?**

No, and it doesn’t need to. It promises a row nearly as good. Two rows at 0.250 and 0.255 can swap places every week and nobody’s inbox will notice.
:::

Now the catch. The labels are random, so no number of them makes a good week certain. The most you can ask for is a good week with probability at least \(1 - \delta\), where \(\delta\) (delta) is the share of bad Mondays you’re willing to live with. A class where enough labels always buy that, for any tolerance you name, is said to have this lesson’s title.

**Definition (uniform convergence).** \(\mathcal H\) has the **uniform convergence property** (with respect to \(Z\) and \(\ell\)) if there is a function \(m^{\mathrm{UC}}_{\mathcal H}: (0,1)^2 \to \mathbb N\) such that for every \(\varepsilon, \delta \in (0, 1)\) and every distribution \(\mathcal D\) over \(Z\), if \(S\) holds \(m \ge m^{\mathrm{UC}}_{\mathcal H}(\varepsilon, \delta)\) i.i.d. examples from \(\mathcal D\), then with probability at least \(1 - \delta\), \(S\) is \(\varepsilon\)-representative.

Read \(m^{\mathrm{UC}}_{\mathcal H}(\varepsilon, \delta)\) as a function: you pass in two numbers between 0 and 1, and it returns a number of labels. (UC is for uniform convergence.) In plain words: **there’s a recipe that takes your \(\varepsilon\) and \(\delta\) and returns a number of labels that’s enough, whatever the world is like.** “Uniform” works twice here: one number of labels covers all the rows together, and it covers every distribution, which nobody tells you in advance.

::: fold The definition piece by piece, and why it is enough for learning
The superscript UC stands for uniform convergence and the subscript names the class. \((0,1)^2 \to \mathbb N\) says the function takes a pair of numbers strictly between 0 and 1 and returns a count, one of \(1, 2, 3, \dots\). As in lesson 3, we take \(m^{\mathrm{UC}}_{\mathcal H}\) to be the smallest function that works.

Recall the goal from lesson 3. A class is **agnostic PAC learnable** with a loss \(\ell\) if some algorithm and some function \(m_{\mathcal H}\) satisfy: for every \(\varepsilon, \delta\) and every \(\mathcal D\) over \(Z\), on \(m \ge m_{\mathcal H}(\varepsilon, \delta)\) i.i.d. examples the algorithm returns \(h \in \mathcal H\) with \(L_{\mathcal D}(h) \le \min_{h' \in \mathcal H} L_{\mathcal D}(h') + \varepsilon\), with probability at least \(1 - \delta\).

**Corollary (uniform convergence is enough for learning).** If \(\mathcal H\) has the uniform convergence property with a function \(m^{\mathrm{UC}}_{\mathcal H}\), then \(\mathcal H\) is agnostic PAC learnable with sample complexity \(m_{\mathcal H}(\varepsilon, \delta) \le m^{\mathrm{UC}}_{\mathcal H}(\varepsilon/2, \delta)\), and ERM is a successful agnostic PAC learner for it.

*Proof.* Fix \(\varepsilon, \delta\) and draw \(m \ge m^{\mathrm{UC}}_{\mathcal H}(\varepsilon/2, \delta)\) examples. With probability at least \(1 - \delta\), \(S\) is \(\varepsilon/2\)-representative. Whenever it is, the lemma with \(\varepsilon/2\) gives \(L_{\mathcal D}(h_S) \le \min_{h \in \mathcal H} L_{\mathcal D}(h) + \varepsilon\). So the good outcome happens at least as often as the representative sample does. This holds for every \(\mathcal D\), with ERM as the algorithm. \(\blacksquare\)
:::

Learning is now a question about averages: how many labels until all the rows settle down at once? Two steps, the same two as in lesson 2’s proof. How far can one row stray? Then, what do thirty rows cost together?

## How far can one row stray?

This is the steepest stretch of the lesson. There’s one heavy proof behind it, and it’s folded away: you can use the result first and read the proof on a fresh cup of coffee.

Think of a row as coin flipping. A rule that’s wrong half the time, scored on 60 labels, is 60 tosses of a fair coin, and its empirical risk is the share of heads.

::: guess
You toss a fair coin 60 times. How often does the share of heads land more than 10 points away from half, that is, below 24 heads or above 36?

- About one time in three: Braver than the coin. Sixty tosses already pull the share in quite firmly.
+ About one time in eleven: Right, about 9%. Rare for one row. Keep that number for the next section.
- Less than one time in a hundred: That takes a few hundred tosses, not sixty.

---

A short program adds up the exact chances and gets 0.0925. You’ll find it in the formula below.
:::

The law of large numbers says that if you toss forever, the share goes to one half. Lovely, and useless on Monday. You need a ceiling that holds at the \(m\) you actually have, a **measure concentration inequality**. Here it is, for one row fixed before the labels arrive, with a loss between 0 and 1.

**Hoeffding’s inequality (for one row).**

::: formula
\[ \part{prob}{\mathbb P\Big[\,\part{gap}{\big|L_S(h) - L_{\mathcal D}(h)\big|} > \varepsilon\Big]} \le \part{bound}{2\,e^{\part{power}{-2m\varepsilon^2}}} \]

```python
from math import comb, exp

m, eps = 60, 0.1
far = [k for k in range(m + 1)
       if <<gap|abs(k - m / 2)>> > m * eps]
<<prob|exact = sum(comb(m, k) for k in far) / 2**m>>
<<power|power = -2 * m * eps**2>>
<<bound|bound = 2 * exp(power)>>
print(round(exact, 4), round(power, 2), round(bound, 2))
```

```text
0.0925 -1.2 0.6
```

- gap: How far the row’s number lands from its truth. The event is that this distance beats \(\varepsilon\).
  Here: 23 heads or fewer, or 37 or more.
- prob: \(\mathbb P[\dots]\) is the probability of that event, over the random draw of the labels.
  Here: for the fair coin, exactly 0.0925.
- power: The number upstairs. It grows with every label, and with the square of the tolerance.
  Here: \(-2 \times 60 \times 0.01 = -1.2\).
- bound: \(e \approx 2.718\), raised to that negative power, shrinks fast; the 2 covers both sides, too high and too low.
  Here: \(2e^{-1.2} \approx 0.60\).
- all: The chance that one row is off by more than \(\varepsilon\) is at most \(2e^{-2m\varepsilon^2}\).
  Here: the truth is 0.09 and the ceiling is 0.60.
:::

A ceiling of 0.60 over a truth of 0.09 looks feeble. Give it time: every extra label multiplies the ceiling by the same factor, \(e^{-2\varepsilon^2}\), so it falls *exponentially*. That shape is what will pay for a whole dashboard.

::: /guess

You don’t need the proof to use this. It’s folded below, idea first, for a day when you’re curious.

::: fold The full proof: Markov, Chebyshev, Hoeffding’s lemma, then Hoeffding
The trick, in three sentences. Instead of the gap itself, look at \(e\) raised to a multiple of it, because that turns a sum over labels into a product. Independent labels let you average each factor on its own. Then a small lemma says each factor can’t be much bigger than 1.

A **random variable** is a number that depends on chance, such as this week’s mistake count. We climb three inequalities, each built on the one before.

**Markov’s inequality.** If \(Z \ge 0\) and \(a > 0\), then \(\mathbb P[Z \ge a] \le \mathbb E[Z]/a\).

A variable that is never negative reaches \(a\) at most a fraction mean-over-\(a\) of the time. If \(h_{11}\) averages 18 mistakes, it can’t have 24 or more in more than three weeks out of four, or those weeks alone would push the average past 18.

*Proof.* Compare outcome by outcome: \(a \cdot \mathbb 1[Z \ge a] \le Z\). When \(Z \ge a\) the left side is \(a\), which is at most \(Z\); otherwise it is 0, and \(Z \ge 0\). Take expectations. The expectation of an indicator is the probability of its event, so \(a\,\mathbb P[Z \ge a] \le \mathbb E[Z]\). Divide by \(a\). \(\blacksquare\)

```python
from math import comb

m, p, a = 60, 0.3, 24
def pmf(k):
    return comb(m, k) * p**k * (1 - p)**(m - k)
EZ = sum(k * pmf(k) for k in range(m + 1))
tail = sum(pmf(k) for k in range(a, m + 1))
print(round(EZ, 6), round(tail, 4), round(EZ / a, 4))
```

It prints `18.0 0.0632 0.75`: the mean, the exact chance of 24 or more mistakes, and Markov’s crude ceiling.

The **variance** of \(Z\) is its average squared miss, \(\operatorname{Var}[Z] = \mathbb E[(Z - \mathbb E[Z])^2]\): take how far each outcome lands from the mean, square it, and average. One 0-1 loss of \(h_{11}\) is 1 with probability 0.3 and 0 with probability 0.7, so its variance is \(0.7^2 \times 0.3 + 0.3^2 \times 0.7 = 0.21\).

```python
p = 0.3
mean = 1 * p + 0 * (1 - p)
var = (1 - mean)**2 * p + (0 - mean)**2 * (1 - p)
print(round(mean, 2), round(var, 2))
```

It prints `0.3 0.21`.

**Chebyshev’s inequality.** For any \(Z\) with finite variance and any \(a > 0\), \(\mathbb P[|Z - \mathbb E Z| \ge a] \le \operatorname{Var}[Z]/a^2\).

*Proof.* The events \(|Z - \mathbb E Z| \ge a\) and \((Z - \mathbb E Z)^2 \ge a^2\) are the same. Apply Markov to \((Z - \mathbb E Z)^2\), which is never negative, with threshold \(a^2\). Its expectation is \(\operatorname{Var}[Z]\). \(\blacksquare\)

The week’s mistake count has variance \(60 \times 0.21 = 12.6\), so missing the mean of 18 by 6 or more has probability at most \(12.6/36 = 0.35\).

```python
from math import comb

m, p, a = 60, 0.3, 6
def pmf(k):
    return comb(m, k) * p**k * (1 - p)**(m - k)
mu = m * p
var = sum((k - mu)**2 * pmf(k) for k in range(m + 1))
tail = sum(pmf(k) for k in range(m + 1) if abs(k - mu) >= a)
print(round(var, 4), round(tail, 4), round(var / a**2, 4))
```

It prints `12.6 0.12 0.35`. Since 24 or more mistakes is one way of missing the mean by 6, the 0.35 covers Markov’s event too, and beats its 0.75 because it knows the spread.

Why 12.6? Take i.i.d. \(Z_1, \dots, Z_m\) with mean \(\mu\). Expanding the square, \(\operatorname{Var}[\sum_i Z_i] = \sum_{i,j} \mathbb E[(Z_i - \mu)(Z_j - \mu)]\). For \(i \ne j\) independence splits the expectation into \(\mathbb E[Z_i - \mu]\,\mathbb E[Z_j - \mu] = 0\), so only the \(m\) terms with \(i = j\) survive: the sum has variance \(m \operatorname{Var}[Z_1]\). The average is the sum over \(m\), so its variance is \(\operatorname{Var}[Z_1]/m\). Chebyshev on the average then gives

\[ \mathbb P\Big[\Big|\frac{1}{m}\sum_{i=1}^m Z_i - \mu\Big| \ge \varepsilon\Big] \le \frac{\operatorname{Var}[Z_1]}{m \varepsilon^2}. \]
Tip: Averaging more draws lowers the limit on how likely it is that the average lands \(\varepsilon\) or more away from the true mean.
Formal: Chebyshev’s inequality for the average of \(m\) i.i.d. variables with finite variance.

This ceiling falls like \(1/m\). For \(h_{11}\) with 60 labels and \(\varepsilon = 0.1\) it says \(0.21/0.6 = 0.35\), the same number as before, now read in empirical risk.

```python
import random

rng, m, p, weeks = random.Random(0), 60, 0.3, 100_000
avgs = [rng.binomialvariate(m, p) / m for _ in range(weeks)]
mean = sum(avgs) / weeks
var = sum((v - mean)**2 for v in avgs) / weeks
print(round(var, 5), round(p * (1 - p) / m, 5))
```

It prints `0.00351 0.0035`: simulated weekly averages against the formula.

For an exponential ceiling we need one lemma about a single bounded variable.

**Hoeffding’s lemma.** Let \(X\) take values in \([a, b]\) with \(\mathbb E[X] = 0\). Then for every \(\lambda > 0\):

::: formula
\[ \part{left}{\mathbb E\big[e^{\lambda X}\big]} \le \part{right}{e^{\lambda^2 \part{width}{(b - a)}^2 / 8}} \]

```python
from math import exp

p, lam = 0.3, 1.0
a, b = -p, 1 - p
<<left|left = (1 - p) * exp(lam * a) + p * exp(lam * b)>>
<<width|width = b - a>>
<<right|right = exp(lam**2 * width**2 / 8)>>
print(round(left, 4), round(width, 1), round(right, 4))
```

```text
1.1227 1.0 1.1331
```

- left: \(\lambda\) (lambda) is a positive dial we’ll tune later. Raise \(e\) to \(\lambda X\) and average over the outcomes of \(X\).
  Here: the loss of \(h_{11}\) minus its mean, which is −0.3 with probability 0.7 and +0.7 with probability 0.3.
- width: \(X\) is centered (mean 0) and lives in a range this wide.
  Here: 1.
- right: A ceiling that knows only the dial and the width, nothing else about \(X\).
  Here: \(e^{1/8}\).
- all: For a centered, bounded variable, the average of \(e^{\lambda X}\) stays under a number built from \(\lambda\) and the width.
  Here: 1.1227 is under 1.1331.
:::

*Proof.* If \(a = b\), then \(X = 0\) and both sides equal 1, so assume \(a < b\). Since \(X\) has mean 0, \(a \le 0 \le b\).

::: steps
The curve \(x \mapsto e^{\lambda x}\) is convex, so between \(a\) and \(b\) it stays below the straight line joining its ends: \(e^{\lambda x} \le \frac{b - x}{b - a}\, e^{\lambda a} + \frac{x - a}{b - a}\, e^{\lambda b}\).
Why: \(x = \alpha a + (1 - \alpha) b\) with \(\alpha = \frac{b - x}{b - a} \in [0, 1]\), and convexity bounds the curve at such a mix by the same mix of its end values.

Take expectations: \(\mathbb E[e^{\lambda X}] \le \frac{b}{b - a}\, e^{\lambda a} - \frac{a}{b - a}\, e^{\lambda b}\).
Why: the inequality holds for every value of \(X\), the right side is linear in \(x\), and \(\mathbb E[X] = 0\).

Let \(p = \frac{-a}{b - a} \in [0, 1]\) and \(h = \lambda (b - a)\) (a plain number here, not a hypothesis). The right side equals \(e^{L(h)}\), where \(L(h) = -hp + \log(1 - p + p e^{h})\) and \(\log\) is the natural logarithm.
Why: \(1 - p = \frac{b}{b - a}\) and \(\lambda a = -hp\), so the right side is \(e^{-hp}(1 - p + p e^h)\).

\(L(0) = 0\) and \(L'(0) = 0\).
Why: \(L'(h) = -p + q(h)\) with \(q(h) = \frac{p e^h}{1 - p + p e^h}\), and \(q(0) = p\).

\(L''(h) \le 1/4\) for every \(h\).
Why: the quotient rule gives \(q' = q(1 - q)\), and two non-negative numbers that add to 1 have a product of at most \(1/4\).

Therefore \(L(h) \le h^2/8\), so \(\mathbb E[e^{\lambda X}] \le e^{\lambda^2 (b - a)^2/8}\). \(\blacksquare\)
Why: Taylor’s theorem with the Lagrange remainder gives \(L(h) = L(0) + L'(0)h + \tfrac12 L''(\xi) h^2\) for some \(\xi\) (xi) between 0 and \(h\), and that is at most \(0 + 0 + h^2/8\).
:::

For the loss of \(h_{11}\), which only ever sits at an end of its range, step 2 is exact: 1.1227 on both sides. And at \(h = 1\), \(L(1) \approx 0.116\), under \(1/8\).

The chord of step 1, checked at \(a = -0.3\), \(b = 0.7\), \(\lambda = 1\):

```python
from math import exp

a, b, lam = -0.3, 0.7, 1.0
def chord(x):
    w = (b - x) / (b - a)
    return w * exp(lam * a) + (1 - w) * exp(lam * b)
for x in (-0.3, 0.0, 0.7):
    print(x, round(exp(lam * x), 4), round(chord(x), 4))
```

It prints `-0.3 0.7408 0.7408`, `0.0 1.0 1.1227` and `0.7 2.0138 2.0138`: they meet at the ends, and the line is above in between.

The lemma itself at five settings of the dial:

```python
from math import exp

p = 0.3
for lam in (0.5, 1, 2, 4, 8):
    mgf = (1 - p) * exp(-lam * p) + p * exp(lam * (1 - p))
    print(lam, round(mgf, 4), round(exp(lam**2 / 8), 4))
```

It prints `0.5 1.0282 1.0317`, `1 1.1227 1.1331`, `2 1.6007 1.6487`, `4 5.1442 7.3891` and `8 81.1914 2980.958`: tight for a small dial, loose for a large one, and for the small tolerances we care about, the proof only uses the small end. And the gap \(h^2/8 - L(h)\) over a grid:

```python
from math import exp, log

def L(h, p):
    return -h * p + log(1 - p + p * exp(h))

gap = min(h * h / 8 - L(h, p)
          for p in (0.1, 0.3, 0.5, 0.9)
          for h in (k / 10 for k in range(-80, 81)))
print(round(gap, 6))
```

It prints `0.0`: never negative, and zero only at \(h = 0\).

Now the full inequality.

**Hoeffding’s inequality.** Let \(Z_1, \dots, Z_m\) be i.i.d. random variables with \(\mathbb E[Z_i] = \mu\) and \(\mathbb P[a \le Z_i \le b] = 1\). Then for every \(\varepsilon > 0\), \(\mathbb P\big[\big|\frac{1}{m}\sum_{i=1}^m Z_i - \mu\big| > \varepsilon\big] \le 2 \exp\big(-2 m \varepsilon^2 / (b - a)^2\big)\).

Here \(\exp(t)\) is another way to write \(e^t\). With \(Z_i\) the loss of example \(i\) and a range of width 1, this is the one-row bound above.

*Proof.* Center the variables: \(X_i = Z_i - \mu\) and \(\bar X = \frac1m \sum_i X_i\). Each \(X_i\) has mean 0 and lives in an interval of the same width \(b - a\).

::: steps
For any \(\lambda > 0\): \(\mathbb P[\bar X \ge \varepsilon] = \mathbb P\big[e^{\lambda \bar X} \ge e^{\lambda \varepsilon}\big] \le e^{-\lambda \varepsilon}\, \mathbb E\big[e^{\lambda \bar X}\big]\).
Why: \(t \mapsto e^{\lambda t}\) is increasing, so both events are the same; then Markov, since an exponential is never negative.

\(\mathbb E\big[e^{\lambda \bar X}\big] = \prod_{i=1}^m \mathbb E\big[e^{(\lambda/m) X_i}\big]\), where \(\prod\) multiplies as \(\sum\) adds.
Why: a power of a sum is a product of powers, and functions of independent variables are independent, so the expectation of the product is the product of the expectations. This is the only step that uses independence.

\(\mathbb P[\bar X \ge \varepsilon] \le \exp\big(-\lambda \varepsilon + \frac{\lambda^2 (b - a)^2}{8m}\big)\).
Why: Hoeffding’s lemma with \(\lambda/m\) bounds each factor by \(e^{\lambda^2 (b - a)^2/(8 m^2)}\), and there are \(m\) of them.

Choose \(\lambda = 4 m \varepsilon/(b - a)^2\). The exponent becomes \(-2m\varepsilon^2/(b - a)^2\).
Why: the bound holds for every dial setting, so take the one at the bottom of this parabola in \(\lambda\).

Also \(\mathbb P[\bar X \le -\varepsilon] \le e^{-2m\varepsilon^2/(b-a)^2}\).
Why: repeat the four steps with \(-Z_i\), which are i.i.d. with mean \(-\mu\) and the same width.

So \(\mathbb P[|\bar X| > \varepsilon] \le 2e^{-2m\varepsilon^2/(b-a)^2}\). \(\blacksquare\)
Why: the event sits inside the union of \(\bar X \ge \varepsilon\) and \(\bar X \le -\varepsilon\), and the union bound of lesson 2 adds their chances.
:::

For \(h_{11}\) with \(m = 60\) and \(\varepsilon = 0.1\), the best dial is \(\lambda = 24\) and the exponent is \(-2.4 + 1.2 = -1.2\). The independence step, checked with two labels, four outcomes in all:

```python
from itertools import product
from math import exp

p, lam, m = 0.3, 1.0, 2
X = {1 - p: p, 0 - p: 1 - p}
one = sum(q * exp(lam / m * x) for x, q in X.items())
both = sum(X[x1] * X[x2] * exp(lam * (x1 + x2) / m)
           for x1, x2 in product(X, repeat=2))
print(round(both, 6), round(one**m, 6))
```

It prints `1.057228 1.057228`.

Finally, how do the two ceilings compare with the truth for \(h_{11}\)’s row?

```python
from fractions import Fraction
from math import comb, exp

p, eps = Fraction(3, 10), Fraction(1, 10)
def exact(m):
    return float(sum(comb(m, k) * p**k * (1 - p)**(m - k)
                     for k in range(m + 1)
                     if abs(Fraction(k, m) - p) > eps))
for m in (60, 200, 500):
    chebyshev = float(p * (1 - p) / (m * eps**2))
    hoeffding = 2 * exp(-2 * m * float(eps)**2)
    print(m, f"{exact(m):.1e} {chebyshev:.1e} {hoeffding:.1e}")
```

It prints

```
60 6.6e-02 3.5e-01 6.0e-01
200 1.5e-03 1.0e-01 3.7e-02
500 9.3e-07 4.2e-02 9.1e-05
```

At 60 labels Hoeffding is the *worse* ceiling, because it knows only the range while Chebyshev also knows the variance. But Chebyshev creeps and Hoeffding plunges.

[[diagram:concentration]]
:::

## Thirty rows at once

One row of coin flips is off by more than 10 points on about one Monday in eleven. You could live with that. Now run thirty such rows side by side. The chance that *at least one* of them is off is about 95%. Nearly every Monday, somebody on your dashboard is having a wild week, and whenever the wildness is flattering, ERM goes looking for exactly that somebody.

So we pay for all the rows. The tool is the union bound from lesson 2: the chance that at least one of several things happens is at most the sum of their chances. It doesn’t care how they overlap, which is lucky, since real rows are scored on the same messages.

::: formula
\[ \part{some}{\mathbb P\Big[\exists h \in \mathcal H:\ \big|L_S(h) - L_{\mathcal D}(h)\big| > \varepsilon\Big]} \le \part{sum}{2\,\part{rows}{|\mathcal H|}\,\part{one}{e^{-2m\varepsilon^2}}} \]

```python
from math import exp

m, eps = 60, 0.1
<<rows|rows = 30>>
<<one|one_row = exp(-2 * m * eps**2)>>
<<sum|ceiling = 2 * rows * one_row>>
print(rows, round(ceiling, 2))
```

```text
30 18.07
```

- some (no code): The chance of a bad week. \(\exists\) reads “there exists”: some row, any row, is off by more than \(\varepsilon\).
  Here: with 30 rows and 60 labels, a simulation finds it in 95% of weeks.
- one: Hoeffding’s factor for one row fixed in advance.
  Here: \(e^{-1.2}\), about 0.30.
- rows: The bars around a set count its elements.
  Here: 30.
- sum: One Hoeffding ceiling, \(2e^{-2m\varepsilon^2}\), for each row, added up.
  Here: \(30 \times 0.6024\), so 18.07.
- all: The chance that some row is off is at most twice the number of rows times \(e^{-2m\varepsilon^2}\).
  Here: a ceiling of 18 on a probability says nothing at all. Sixty labels are far too few for this proof.
:::

[[diagram:union]]

But you choose \(m\). Raise it until that right side drops to \(\delta\) or below. In other words, ask for \(2|\mathcal H|\,e^{-2m\varepsilon^2} \le \delta\), take logarithms of both sides, and solve for \(m\):

::: formula
\[ \part{m}{m} \ge \part{frac}{\frac{\part{top}{\log(2|\mathcal H|/\delta)}}{\part{bottom}{2\varepsilon^2}}} \]

```python
from math import ceil, log

rows, eps, delta = 4, 0.1, 0.05
<<top|top = log(2 * rows / delta)>>
<<bottom|bottom = 2 * eps**2>>
<<m|m = ceil(<<frac|top / bottom>>)>>
print(round(top, 3), round(bottom, 3), m)
```

```text
5.075 0.02 254
```

- top: The price of the class and of your confidence. \(\log\) is the natural logarithm, and it grows very slowly.
  Here: a dashboard of 4 rows with \(\delta = 0.05\) gives \(\log 160 \approx 5.075\).
- bottom: The price of accuracy. Halve \(\varepsilon\) and you pay four times as much.
  Here: \(2 \times 0.01\).
- frac: Divide.
  Here: about 253.8.
- m: Any whole number of labels from here up will do, so round up.
  Here: 254.
- all: Enough labels is the log of “twice the rows over \(\delta\)”, divided by twice the tolerance squared.
  Here: 254 labels make all four rows 0.1-accurate in at least 95 weeks of 100.
:::

Look where the number of rows ended up: *inside a logarithm*. That’s the reward. And the \(\log\) here is the natural one, `math.log` in Python. Reach for `log2` out of habit and you’d order over 40% more labels than you need.

**Theorem (finite classes have uniform convergence).** Let \(\mathcal H\) be a finite hypothesis class, \(Z\) a domain, and \(\ell: \mathcal H \times Z \to [0,1]\) a loss function. Then \(\mathcal H\) has the uniform convergence property, and the number of labels that makes every row accurate is at most

\[ m^{\mathrm{UC}}_{\mathcal H}(\varepsilon, \delta) \le \left\lceil \frac{\log(2|\mathcal H|/\delta)}{2\varepsilon^2} \right\rceil \]
Tip: This many labels are enough to make every hypothesis in the class score close to its true risk, all at the same time, except on an unlucky draw.
Formal: Close means within \(\varepsilon\), and the unlucky draws have probability at most \(\delta\). Finite \(\mathcal H\), losses in \([0, 1]\), i.i.d. examples.

Therefore \(\mathcal H\) is agnostic PAC learnable by ERM, which, with probability at least \(1 - \delta\), gets within \(\varepsilon\) of the best once it has

\[ \begin{gathered} m_{\mathcal H}(\varepsilon, \delta) \le m^{\mathrm{UC}}_{\mathcal H}(\varepsilon/2, \delta) \\ \le \left\lceil \frac{2\log(2|\mathcal H|/\delta)}{\varepsilon^2} \right\rceil \end{gathered} \]
Tip: This many labels are enough to get every score right to within half of \(\varepsilon\), so the hypothesis with the lowest score is at most \(\varepsilon\) worse than the best one, except on an unlucky draw.
Formal: Agnostic PAC sample complexity of a finite class with losses in \([0, 1]\), learned by ERM.

The brackets \(\lceil \cdot \rceil\) mean “round up”, and \(\ell\) may be any score from 0 to 1, the 0-1 loss included. The last bound is the first one with \(\varepsilon/2\) put in: four times the labels.

The proof is the path you just walked, with one rule that can’t be broken: Hoeffding is applied only to rows fixed *before* the labels, every one of them. Never to the winner. The labels that judge the winner also picked it.

::: fold The proof in six steps
*Proof.* Fix \(\varepsilon\), \(\delta\) and any distribution \(\mathcal D\) over \(Z\). Write \(\mathcal D^m(A)\) for the probability that \(S \sim \mathcal D^m\) lands in a set \(A\) of training sequences. We want \(\mathcal D^m(\{S : \forall h \in \mathcal H,\ |L_S(h) - L_{\mathcal D}(h)| \le \varepsilon\}) \ge 1 - \delta\), where the colon reads “such that”. So the sequences that are *not* representative may have probability at most \(\delta\).

::: steps
The bad sequences are a union, one set per row: \(\{S : \exists h \in \mathcal H,\ |L_S(h) - L_{\mathcal D}(h)| > \varepsilon\} = \bigcup_{h \in \mathcal H} \{S : |L_S(h) - L_{\mathcal D}(h)| > \varepsilon\}\).
Why: a week is bad exactly when it is bad for at least one row (your typical Monday is bad at \(\varepsilon = 0.1\) because of \(h_{18}\)). \(\bigcup\) collects everything in at least one of the sets.

The union bound: \(\mathcal D^m(\text{bad}) \le \sum_{h \in \mathcal H} \mathcal D^m\big(\{S : |L_S(h) - L_{\mathcal D}(h)| > \varepsilon\}\big)\).
Why: the class is finite, and the union bound needs nothing about how the events overlap.

Fix one \(h\) and set \(\theta_i = \ell(h, z_i)\) (theta). The \(\theta_i\) are i.i.d., each with mean \(L_{\mathcal D}(h)\) and each in \([0,1]\), and their average is \(L_S(h)\).
Why: \(h\) is fixed before the sample, so each \(\theta_i\) depends on \(z_i\) alone, and the \(z_i\) are i.i.d.

So \(\mathcal D^m\big(\{S : |L_S(h) - L_{\mathcal D}(h)| > \varepsilon\}\big) \le 2 e^{-2 m \varepsilon^2}\).
Why: Hoeffding with \(a = 0\), \(b = 1\) and \(\mu = L_{\mathcal D}(h)\).

Adding up, \(\mathcal D^m(\text{bad}) \le 2 |\mathcal H| e^{-2 m \varepsilon^2}\), which is at most \(\delta\) when \(m \ge \log(2|\mathcal H|/\delta)/(2\varepsilon^2)\).
Why: divide \(2|\mathcal H| e^{-2m\varepsilon^2} \le \delta\) by \(2|\mathcal H|\), take \(\log\) of both sides, and divide by \(-2\varepsilon^2\), which flips the inequality.

The learning bound follows. \(\blacksquare\)
Why: apply the corollary (uniform convergence is enough for learning) with \(\varepsilon/2\).
:::

Why couldn’t we apply Hoeffding straight to the shipped row, with \(\theta_i = \ell(h_S, z_i)\)? Because \(h_S\) was chosen by looking at all of \(z_1, \dots, z_m\). Those numbers are not independent draws with mean \(L_{\mathcal D}(h_S)\). The proof covers every row that could win instead, so no choice can escape it.

Step 2 loses something, too. Here are both sides in your world, at 60 labels:

```python
import random
from fractions import Fraction
from math import exp

rng, m, weeks = random.Random(0), 60, 10_000
r = [Fraction(50 + j, 200) for j in range(30)]
per_row, any_row = [0] * 30, 0
for _ in range(weeks):
    k = [rng.binomialvariate(m, float(p)) for p in r]
    bad = [abs(x - m * p) > 6 for x, p in zip(k, r)]
    per_row = [c + b for c, b in zip(per_row, bad)]
    any_row += any(bad)
print(round(any_row / weeks, 3), round(sum(per_row) / weeks, 3))
print(round(30 * 2 * exp(-2 * m * 0.1**2), 2))
```

It prints `0.952 2.792` and then `18.07`. Some row is bad in 95% of weeks, the thirty rows’ chances add up to 2.79, and Hoeffding’s total is 18. All true, and the last two useless at this \(m\): the union bound pays for overlaps it never looks at, and Hoeffding pays for distributions it never sees.
:::

## Fix the bug

Monday again. Your manager wants two lines on every release note, and wants them true: “production will find this hypothesis at most \(\varepsilon\) worse than the dashboard says”, and “it is at most \(2\varepsilon\) worse than the best hypothesis on the dashboard”, each with confidence \(1 - \delta\). The team agrees on \(\varepsilon = 0.05\) and \(\delta = 0.05\).

Labels are people’s time, and there’s a budget. You have the formula. Before each release note goes out, find the smallest number of labels a week that the theorem certifies, then run a few hundred weeks and watch production.

[[lab-act2]]

::: recap
- A row fixed before the labels is unbiased. The row picked for being smallest is not: on average it shows at most the best true risk in the class and delivers at least that. That’s the winner’s curse.
- A sample is \(\varepsilon\)-representative when *every* row is within \(\varepsilon\) of its truth. Then ERM ships a row at most \(\varepsilon\) worse than it says and at most \(2\varepsilon\) worse than the best.
- A class has uniform convergence when, for any \(\varepsilon\) and \(\delta\) you name, enough labels, the same number for every distribution, make that happen with probability at least \(1 - \delta\).
- For a finite class and a loss in \([0,1]\), \(\log(2|\mathcal H|/\delta)/(2\varepsilon^2)\) labels are enough, and four times as many to learn within \(\varepsilon\) of the best. The class size only enters through its logarithm.
:::

## Why choose at all?

Your dashboard is honest. You’re just sitting down when Theo from the platform team leans in. “Thirty rows. Then 465. Then 4,525. Why are you choosing at all? Put *every* possible way of labeling messages on the dashboard. No bias at all!”

You run his dashboard through your new formula. With thirty yes/no features there are \(2^{30}\) different messages, so \(2^{2^{30}}\) ways to label them. That’s a huge class but a finite one, so your theorem covers it. To make all those rows 0.05-representative, it asks for about 149 billion labels, and to ship within 0.05 of the best, about 600 billion.

“See?” says Theo. “It works.” Sure, if your users label every possible message more than five hundred times over. They’d like to go home at some point.

Case closed? Not quite.

Theo doesn’t blink. “That’s your proof being clumsy. A learner with no class can do it with far less mail than there are messages.” Can it? A ceiling that is too high shows nothing either way. Is there such a learner, or a reason, deeper than any bound, why there can’t be? That’s the next lesson.

## Still hungry?

Nothing below is needed for what comes next. It’s here for when you want more.

::: pencil
**One.** A teammate proposes a shortcut: “Skip the union bound. The shipped hypothesis’s empirical risk is an average of \(m\) losses in \([0,1]\), so Hoeffding alone gives \(\mathbb P[|L_S(h_S) - L_{\mathcal D}(h_S)| > \varepsilon] \le 2e^{-2m\varepsilon^2}\), however big the dashboard is.” Which assumption of Hoeffding’s fails? Then find a setting of the first lab where the shortcut’s promise is visibly broken.

:::: answer Check your answer
Hoeffding needs i.i.d. numbers whose mean is fixed in advance. With \(\theta_i = \ell(h_S, z_i)\), the hypothesis \(h_S\) depends on all the examples at once, so the \(\theta_i\) are not independent draws of one fixed variable, and their mean is not \(L_{\mathcal D}(h_S)\).

In the lab, take 465 rows and 200 labels. The shortcut promises that the shipped row is off by more than 0.05 with probability at most \(2e^{-1} \approx 0.74\). The lab finds its true risk more than 0.05 above its dashboard number in about 97% of weeks.
::::
:::

::: pencil
**Two.** (a) Build a dashboard of two hypotheses and a training sequence that is 0.05-representative, on which ERM may ship one that is exactly 0.10 worse than the best. (b) If the dashboard has a single row, what do the lemma and the theorem say? Is there a winner’s curse?

:::: answer Check your answer
(a) Let \(L_{\mathcal D}(A) = 0.25\) and \(L_{\mathcal D}(B) = 0.35\), and take 20 examples on which each makes 6 mistakes. Both show 0.30, off by exactly 0.05, so the sequence is 0.05-representative, and ERM may break the tie toward \(B\): \(0.35 = 0.25 + 2 \times 0.05\). The factor 2 is really reached.

(b) ERM always returns the one row, so nothing is selected and there is no curse. The second promise is trivial, since the row is the best in its class, and the first is just the row’s own concentration. The theorem asks for \(\log(2/\delta)/(2\varepsilon^2)\) labels, which is plain Hoeffding with no union bound.
::::
:::

::: pencil
**Three.** The dashboard has 4,525 rows and the team now wants \(\delta = 0.01\). How many labels make it 0.05-representative? How many does the theorem ask for to ship within 0.05 of the best? And with 9,050 rows, how many more would the first number need?

:::: answer Check your answer
\(\lceil \log(2 \cdot 4525/0.01)/(2 \cdot 0.05^2) \rceil = 2{,}744\). To be within 0.05 of the best, use 0.025 in its place: 10,973. Doubling the rows gives 2,882, which is 138 more: just \(\log 2/(2 \cdot 0.05^2) \approx 138.6\), up to the rounding.
::::
:::

::: fold The bill for three dashboards, and the promise put to the test
Three dashboards: the 30 one-feature hypotheses, the 465 that use one or two of the thirty features, and the 4,525 that use up to three. For the first, \(\log 1200 / 0.005 = 1418.02\), rounded up to 1,419, where the ceiling on a bad week is \(60\,e^{-7.095} \approx 0.0498\). Doubling a dashboard adds only \(\log 2/(2\varepsilon^2)\) labels.

The first number in each line is the uniform convergence count for \(\varepsilon = \delta = 0.05\), the second the agnostic PAC count, which asks for \(\varepsilon/2\).

```python
from math import ceil, log

def m_uc(size, eps, delta):
    return ceil(log(2 * size / delta) / (2 * eps**2))

for size in (30, 465, 4525):
    print(size, m_uc(size, 0.05, 0.05), m_uc(size, 0.025, 0.05))
```

It prints `30 1419 5673`, `465 1967 7865` and `4525 2422 9686`. Fifteen times more rows cost 1.4 times more labels, and 150 times more rows cost 1.7 times more.

Does the promise hold? Give the 30-row dashboard 1,419 labels a week for 10,000 weeks, and count how often some row is off by more than 0.05, and how often the shipped row is more than \(2\varepsilon = 0.1\) worse than the best.

```python
import random

rng, m, weeks, eps = random.Random(0), 1419, 10_000, 0.05
r = [0.25 + 0.005 * j for j in range(30)]
off = worse = 0
for _ in range(weeks):
    L_S = [rng.binomialvariate(m, p) / m for p in r]
    h_S = min(range(30), key=lambda j: (L_S[j], rng.random()))
    off += max(abs(a - b) for a, b in zip(L_S, r)) > eps
    worse += r[h_S] > min(r) + 2 * eps
print(off / weeks, worse / weeks)
```

It prints `0.0019 0.0`. The theorem allowed 5% of weeks to be unrepresentative, and your world used 0.19%. The bound is safe and also generous: Hoeffding has to hold for every distribution, so it charges each row far more than this world does. In this world a bit under 1,000 labels would have done. The theorem can’t know that, because it can’t see \(\mathcal D\).
:::

::: fold Infinitely many cutoffs: the discretization trick
The theorem needs a finite class. Suppose a message is boiled down to one real number \(x\), its exclamation marks per word, labels are \(\pm 1\), and the **threshold** hypotheses are \(h_\theta(x) = \operatorname{sign}(x - \theta)\): shoutier than the cutoff \(\theta\) is \(+1\) (junk), calmer is \(-1\). With \(\theta = 0.5\), a message with 0.62 gets \(+1\). One hypothesis for every real \(\theta\): infinitely many, so \(\log |\mathcal H|\) is infinite.

But your computer stores \(\theta\) as a 64-bit float, and there are at most \(2^{64}\) of those. In general a class described by \(d\) numbers is, in practice, a class of at most \(2^{64d}\) hypotheses. That’s the **discretization trick**: put \(2^{64d}\) into the agnostic PAC bound.

::: formula
\[ \part{log}{\frac{2 \log(2 \cdot \part{size}{2^{64d}}/\delta)}{\varepsilon^2}} \le \part{clean}{\frac{128\,d + 2\log(2/\delta)}{\varepsilon^2}} \]

```python
from math import log

d, eps, delta = 1, 0.1, 0.05
<<size|size = 2 ** (64 * d)>>
<<log|a = 2 * log(2 * size / delta) / eps**2>>
<<clean|b = (128*d + 2*log(2/delta)) / eps**2>>
print(round(a), round(b))
```

```text
9610 13538
```

- size: How many different settings \(d\) numbers of 64 bits can take. It stands in for \(|\mathcal H|\).
  Here: one threshold, so \(2^{64}\).
- log: The agnostic PAC bound with that size.
  Here: about 9,610 labels.
- clean: \(\log(2^{64d}) = 64d \log 2\), and \(\log 2 < 1\), which leaves a tidier and slightly larger number.
  Here: about 13,538.
- all: A class described by \(d\) floating-point numbers needs at most \((128d + 2\log(2/\delta))/\varepsilon^2\) labels, a cost that grows only linearly in \(d\).
  Here: one threshold, \(\varepsilon = 0.1\), \(\delta = 0.05\).
:::

Now the embarrassing part. Move the same filter to a 32-bit machine and it would “need” only about half as many labels, although nothing about the mail has changed. So take the number as a rough estimate of the class’s size. Later on a better measure arrives, one that doesn’t care about bits.

[[diagram:discretization]]
:::

::: fold The dashboard as code, with its costs
The new line is the first one: the number of labels is computed from the promise, before any data arrives.

```
ShipFromDashboard(H, ε, δ):
  m ← ⌈ log(2|H|/δ) / (2ε²) ⌉
  S ← m fresh labelled examples z_1, ..., z_m
  for each h in H:
    dashboard[h] ← (1/m) · Σ_{i=1..m} ℓ(h, z_i)
  h_S ← an h with the smallest dashboard[h]
  return h_S, with the promises
    L_D(h_S) ≤ dashboard[h_S] + ε
    L_D(h_S) ≤ min_{h ∈ H} L_D(h) + 2ε
    each holding with probability at least 1 − δ
```

**Time.** Filling the dashboard takes \(m |\mathcal H|\) loss evaluations. If one costs \(c\), that is \(O(m |\mathcal H| c)\), which is \(O\big(|\mathcal H| \log(|\mathcal H|/\delta)\, c / \varepsilon^2\big)\). The labels grow like \(\log |\mathcal H|\) but the computing grows like \(|\mathcal H|\): 30 rows at 1,419 labels are 42,570 evaluations, and 4,525 rows at 2,422 are 10,959,550. Big classes are cheap in labels and not in computing, and later on that gap gets a lesson of its own.

**Space.** \(O(m)\) for the examples and \(O(|\mathcal H|)\) for the dashboard. If you only need the winner, stream through \(\mathcal H\) keeping the best so far, and the dashboard shrinks to \(O(1)\). The team keeps every row because they like looking at the top one, which is how the winner’s curse got them.
:::

::: fold Build it yourself
The starter data is lesson 3’s noisy mail room: four features FLUN, every message equally likely, and a message is junk with probability 0.9 when it says “FREE”, 0.7 for the two newsletters 0110 and 0111, and 0.1 otherwise. The twelve examples are lesson 3’s. Write the six functions. `true_risk` averages, over the 16 messages, the chance that \(h\) is wrong there: \(\eta(x)\) when \(h\) says keep, \(1 - \eta(x)\) when it says junk. `erm` returns the index of a hypothesis with the smallest empirical risk, and `draw` returns \(m\) i.i.d. examples from the noisy mail room.

```python
import itertools
import random

S = [("1101", 1), ("0000", 0), ("0110", 1), ("1010", 1),
     ("0011", 0), ("0110", 0), ("1100", 0), ("0101", 0),
     ("1111", 1), ("0001", 0), ("0111", 1), ("1000", 1)]
X = ["".join(b) for b in itertools.product("01", repeat=4)]
H = [lambda x, j=j: int(x[j]) for j in range(4)]

def eta(x):
    if x[0] == "1":
        return 0.9
    return 0.7 if x in ("0110", "0111") else 0.1

def empirical_risk(h, S): ...
def true_risk(h): ...
def erm(H, S): ...
def is_representative(H, S, eps): ...
def m_uc(size, eps, delta): ...
def draw(m, rng): ...

if __name__ == "__main__":
    true = [round(true_risk(h), 3) for h in H]
    assert true == [0.175, 0.425, 0.425, 0.5]
    seen = [round(empirical_risk(h, S), 4) for h in H]
    assert seen == [0.25, 0.4167, 0.3333, 0.5]
    assert erm(H, S) == 0
    assert is_representative(H, S, 0.1)
    assert not is_representative(H, S, 0.09)
    assert m_uc(4, 0.1, 0.05) == 254
    assert m_uc(30, 0.05, 0.05) == 1419
```

Then three questions. Which row makes the twelve examples 0.1-representative but not 0.09-representative, and what is its luck? Of 2,000 training sequences of 254 examples, what fraction is not 0.1-representative (the theorem promises at most 5%, so guess first)? And can you reproduce the lucky-row table for the 30-row world: simulate a week, sort it, print the luck of the top rows?
:::

::: fold One solution, and the three answers
Paste these over the six stubs.

```python
import random
from math import ceil, log

def empirical_risk(h, S):
    return sum(h(x) != y for x, y in S) / len(S)

def true_risk(h):
    return sum(eta(x) if h(x) == 0 else 1 - eta(x)
               for x in X) / 16

def erm(H, S):
    return min(range(len(H)),
               key=lambda j: empirical_risk(H[j], S))

def is_representative(H, S, eps):
    return all(abs(empirical_risk(h, S) - true_risk(h)) <= eps
               for h in H)

def m_uc(size, eps, delta):
    return ceil(log(2 * size / delta) / (2 * eps**2))

def draw(m, rng):
    xs = (rng.choice(X) for _ in range(m))
    return [(x, int(rng.random() < eta(x))) for x in xs]
```

The row is \(h_U\): it shows 0.3333 against a true 0.425, a luck of −0.092. With `random.Random(0)`, 0.65% of the 2,000 sequences are not 0.1-representative, well inside the 5%. For the last one, draw each row’s count with `rng.binomialvariate(60, r)`, then sort by count: the top rows mostly have negative luck.
:::

::: fold What people get wrong, and where the name comes from
**“Every row is unbiased, so the winner’s row is too.”** Unbiasedness belongs to a row fixed before the data. The winner is chosen by the data.

**“More hypotheses can only help.”** More choice is also more chances for a lucky row. At 60 labels, going from 30 rows to 465 drags the winner’s empirical risk from about 0.18 to about 0.13 while its true risk stays near 0.27. The cure costs labels, though only through \(\log |\mathcal H|\).

**“The theorem says I need that many.”** It says that many are *enough*, for every distribution. It is a sufficient sample size, not a necessary one. In your world about 900 labels keep the bad weeks of the 30-row dashboard under 5%. You use the theorem because you can’t see \(\mathcal D\), not because it is tight.

**“Uniform convergence is just the law of large numbers.”** That law is about one average, in the limit. This is about all the averages in the class at once, at a finite \(m\), with a number attached.

**Where it comes from.** Mathematicians met this idea long before spam did. In the 1930s Valery Glivenko and Francesco Cantelli showed the first case of many averages settling down together, and such classes are named Glivenko-Cantelli after them. Vapnik later made it a tool for learning. Is it the only road to learning? For yes-or-no labels it turns out to be, as we’ll see later on. In other learning problems you can sometimes get there without it.
:::
