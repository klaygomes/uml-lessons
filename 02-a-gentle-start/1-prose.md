# A Gentle Start

## How sure is a perfect score?

Your manager drops by with a number, a date and a budget. “The real system doesn’t have ten features. It has **thirty**. I want it wrong on at most 5% of new mail, and I want that in writing by Friday. Your users will label a few hundred messages. Not thousands.”

Thirty yes/no features make \(2^{30}\) different messages, a bit over a billion. A few hundred labels show your learner almost none of them. And behind your manager, the impostors from lesson 1 are lining up: hypotheses that agree with every label you bought and are wrong out in the world.

So suppose the learner hands you a hypothesis with a perfect score on the labelled examples. How sure can you be that it isn’t one of them?

In lesson 1 you answered that for a toy: one feature was the secret, and all messages were equally likely. Real mail isn’t that polite. Today you get an answer for any finite class that holds the truth, and any way the mail might arrive, with a formula that turns a label budget into a promise. It’s the first guarantee here that works for any mail, and you’ll have built every piece of it by hand before you meet it.

## Who knows what

Before you promise anything, get one thing straight: what does your learner actually get to see?

Your learner gets one thing: the training sequence \(S = ((x_1, y_1), \dots, (x_m, y_m))\), the \(m\) messages your users labelled, in order, repeats and all. It hands back one thing: a hypothesis \(h: \mathcal X \to \mathcal Y\), a rule that says junk (1) or keep (0) for any message. The names are lesson 1’s: \(\mathcal X\) is every message that could arrive, \(\mathcal Y = \{0, 1\}\) the two labels.

Behind a curtain sit two things the learner never sees.

- A **distribution** \(\mathcal D\) over \(\mathcal X\): how often each message arrives. It can be anything at all.
- A **labelling function** \(f: \mathcal X \to \mathcal Y\): the correct label of every message.

Each example is made in two steps. A message \(x_i\) is drawn from \(\mathcal D\) (in symbols \(x_i \sim \mathcal D\)), then \(f\) labels it, so \(y_i = f(x_i)\). Finding \(f\) is the whole job, and \(S\) is all the learner has to do it with.

[[diagram:framework]]

That gives the two report cards from lesson 1. The empirical risk \(L_S(h)\) is the share of your labelled examples that \(h\) gets wrong, and the learner can compute it. The true risk \(L_{(\mathcal D, f)}(h)\) is the chance that \(h\) mislabels the next message to arrive, and the learner can’t. (The little \((\mathcal D, f)\) says which two hidden things the number depends on. When \(f\) is clear we write just \(L_{\mathcal D}(h)\).)

What’s new is that \(\mathcal D\) need not be fair. Shrink to lesson 1’s tiny world of four features, F, L, U, N (says “FREE”, has a link, unknown sender, sent at night), with a new secret: a message is junk exactly when it says “FREE” **and** the sender is unknown. Take the lazy hypothesis \(h_U\), “unknown sender means junk”. It’s wrong on unknown senders who didn’t say “FREE”: 4 of the 16 messages. If all 16 are equally likely, its true risk is \(4/16 = 0.25\). If those four hardly ever arrive, say 5% of the mail between them, the same hypothesis has true risk 0.05. Same rule, different mail, different grade.

::: fold The framework on one page, with the two risks written out
- **Domain set** \(\mathcal X\), whose elements are also called **instances**. **Label set** \(\mathcal Y = \{0, 1\}\).
- **Training sequence** \(S = ((x_1, y_1), \dots, (x_m, y_m))\). Many texts say training set or sample. It’s a sequence: an example can appear twice, and some learners care about the order.
- **Hypothesis** \(h: \mathcal X \to \mathcal Y\), also called a predictor or classifier. \(A(S)\) is the one that learner \(A\) returns on \(S\).
- **Hidden:** the distribution \(\mathcal D\) over \(\mathcal X\), and the labelling function \(f\), with \(y_i = f(x_i)\).

The true risk is the mass that \(\mathcal D\) puts on the messages \(h\) gets wrong:

\[ L_{(\mathcal D, f)}(h) = \mathbb P_{x \sim \mathcal D}\left[ h(x) \neq f(x) \right] = \mathcal D(\{ x : h(x) \neq f(x) \}). \]
Tip: The true risk of a filter is the chance that the next message to arrive is one where its answer differs from the right one.
Formal: It is the probability, under \(\mathcal D\), of the set of messages where \(h\) and \(f\) disagree.

The empirical risk is the fraction of the positions \(i\) in \([m] = \{1, \dots, m\}\) where \(h\) misses:

\[ L_S(h) = \frac{\left| \{ i \in [m] : h(x_i) \neq y_i \} \right|}{m}. \]
Tip: The empirical risk is the number of your labelled examples that the filter gets wrong, divided by how many examples there are.

You read both formulas piece by piece in lesson 1. Here is the true risk on the tiny world, with the new secret and all messages equally likely:

```python
from fractions import Fraction
X = [format(v, "04b") for v in range(16)]
D = {x: Fraction(1, 16) for x in X}
f = lambda x: x[0] == x[2] == "1"
h_U = lambda x: x[2] == "1"
wrong = [x for x in X if h_U(x) != f(x)]
print(wrong, sum(D[x] for x in wrong))
```

It prints `['0010', '0011', '0110', '0111'] 1/4`. Shift mass in `D` from a message `h_U` gets right to one it gets wrong, and the risk moves, which is why a learner that can’t see `D` can’t compute it. Other names you’ll meet: for true risk, generalization error, true error or just risk; for empirical risk, training error or empirical error. The \(L\) stands for loss.
:::

::: fold The notation, all of it, for when you need it
Nothing here is needed to follow the story. Come back when a symbol bites.

**Vectors and their entries.** A message with thirty features is a list of thirty answers, each 0 or 1: a vector \(x \in \{0,1\}^{30}\). Read \(\in\) as “belongs to”, \(\{0,1\}\) as the set of the two answers, and the 30 as “a list of 30 of them”. We write a plain \(x\), although many texts use boldface for vectors. Entry \(j\) is \(x_j\), so \(x_1 = 1\) means the subject says “FREE”. With a sequence of messages \(x_1, \dots, x_m\), feature \(j\) of message \(i\) is \(x_{i,j}\).

**Collections.** Capital letters are sets, sequences or matrices, and context says which. Curly capitals name the big sets: \(\mathcal X\), \(\mathcal Y\), and the **examples domain** \(\mathcal Z = \mathcal X \times \mathcal Y\), where \(\times\) means “pair any of these with any of those”. In the tiny world that’s \(16 \times 2 = 32\) pairs. An example \(z = (x, y)\) is one of them.

**Probability and averages.** \(z \sim \mathcal D\) says \(z\) is drawn according to \(\mathcal D\). For a yes/no question \(q\) about \(z\), \(\mathbb P_{z \sim \mathcal D}[q(z)] = \mathcal D(\{ z : q(z) = \text{true} \})\): collect every \(z\) that answers yes (the colon reads “such that”) and add up their mass. All masses together make 1. For a number \(g(z)\), the expected value \(\mathbb E_{z \sim \mathcal D}[g(z)]\) is its long-run average: each value weighted by its mass, then summed. And \(S \sim \mathcal D^m\) means \(m\) independent draws from \(\mathcal D\).

```python
from fractions import Fraction
X = [format(v, "04b") for v in range(16)]
D = {x: Fraction(1, 16) for x in X}
q = lambda z: z[0] == "1"
P = sum(D[z] for z in X if q(z))
E = sum(D[z] * z.count("1") for z in X)
print(P, E)
```

It prints `1/2 2`: half the messages say “FREE”, and a message has 2 features on, on average.

**Shorthand.** \([n]\) is the list of positions \(\{1, \dots, n\}\). The indicator \(\mathbb 1[\text{statement}]\) is 1 when the statement is true and 0 when it’s false. And \(\log\) is always the natural logarithm, “\(e\) to what power gives this?”, with \(e \approx 2.718\).

**The loss function** \(\ell : \mathcal H \times \mathcal Z \to \mathbb R_+\) scores one hypothesis on one example: in goes the pair, out comes a number that is 0 or more (\(\mathbb R_+\) is the non-negative reals). For junk or keep it’s one point per mistake, \(\ell(h, (x, y)) = \mathbb 1[h(x) \neq y]\), and the empirical risk is its average over \(S\). The next lesson lets the loss be other things, such as a squared distance.

```python
import math
one = lambda s: 1 if s else 0
h_F = lambda x: one(x[0] == "1")
loss = lambda h, z: one(h(z[0]) != z[1])
print(list(range(1, 5)))
print(loss(h_F, ("1100", 0)), loss(h_F, ("1010", 1)))
print(round(math.log(465), 2), round(math.exp(6.14), 1))
```

It prints `[1, 2, 3, 4]`, then `1 0`, then `6.14 464.1`. Here \(h_F\) is “FREE means junk”: it scores 1 point on 1100 labelled keep and 0 on 1010 labelled junk.

**Norms** say how big a vector is, and there’s more than one fair answer.

- \(\|x\| = \sqrt{\sum_j x_j^2}\): the straight-line length (square each entry, add over every \(j\), take the root).
- \(\|x\|_1 = \sum_j |x_j|\): the sizes of the entries, added up.
- \(\|x\|_\infty = \max_j |x_j|\): only the biggest.
- \(\|x\|_0\): how many entries aren’t zero.

```python
x = [1, 1, 0, 1]
print(round(sum(v * v for v in x) ** 0.5, 4))
print(sum(abs(v) for v in x), max(abs(v) for v in x))
print(sum(v != 0 for v in x))
```

It prints `1.7321`, then `3 1`, then `3`. They matter once messages become vectors of real numbers.

**Growth rates**, the ones you know from algorithms. For \(f, g : \mathbb R \to \mathbb R_+\):

- \(f = O(g)\) if there are \(x_0 \ge 0\) and \(\alpha > 0\) with \(f(x) \le \alpha g(x)\) for all \(x > x_0\): past some point, \(f\) stays under \(g\) stretched by \(\alpha\).
- \(f = \Omega(g)\) is the same with \(\ge\).
- \(f = o(g)\) if for every \(\alpha > 0\) there is an \(x_0\) beyond which \(f(x) \le \alpha g(x)\), and \(\omega\) is the same with \(\ge\).
- \(f = \Theta(g)\) means \(f = O(g)\) and \(g = O(f)\).
- \(f = \tilde O(g)\) means \(f = O(g \log^k g)\) for some \(k \in \mathbb N\): big-O that may hide log factors.

A learner that makes \(465m + 10\) evaluations is \(O(m)\), with \(\alpha = 466\) and \(x_0 = 10\).

```python
f = lambda m: 465 * m + 10
g = lambda m: m
alpha, m0 = 466, 10
print(all(f(m) <= alpha * g(m) for m in range(m0 + 1, 10**5)))
print([round(f(m) / g(m), 2) for m in (10, 100, 1000, 10**4)])
```

It prints `True`, then `[466.0, 465.1, 465.01, 465.0]`.

**Infimum and supremum.** The numbers \(1/2, 1/4, 1/8, \dots\) have no smallest member, but they clearly have a floor, 0. The largest number that is at or below every member is the infimum, \(\inf\). The smallest one at or above every member is the supremum, \(\sup\). When a minimum exists, it is the infimum. We’ll write \(\min\) and \(\max\) even where a mathematician would insist on \(\inf\) and \(\sup\), so look twice when a “minimum” seems suspicious.
:::

## The learner that keeps the best

Your learner can’t see true risk. It can see mistakes on \(S\). So the obvious plan is: try hypotheses, count mistakes, keep the best. This plan has a serious name, **empirical risk minimization**, or **ERM**, and you’ll meet it in almost every lesson from here on.

Run it by hand. The spammers’ secret is “FREE and unknown sender”, so one feature can’t say it. You give the learner a bigger class, \(\mathcal H_{\le 2}\): the four one-feature hypotheses \(h_j\), plus all six pairs \(h_{jk}(x) = x_j \wedge x_k\). The \(\wedge\) means “and”: \(h_{FU}\) says junk on 1010, where F and U are both on, and keep on 1100, where U is off. Ten hypotheses, and the truth, \(h_{FU}\), is one of them. Then your users label eight messages.

| i | message FLUN | label |
|---|---|---|
| 1 | 0001 | keep |
| 2 | 1010 | junk |
| 3 | 1111 | junk |
| 4 | 1100 | keep |
| 5 | 1000 | keep |
| 6 | 1001 | keep |
| 7 | 0101 | keep |
| 8 | 1110 | junk |

::: pencil
Grade one yourself. \(h_F\) says junk whenever F is on. Which of the eight does it get wrong, and what is \(L_S(h_F)\)?

:::: answer Check your answer
Examples 4, 5 and 6 (1100, 1000 and 1001): “FREE”, but from a known sender, so your users kept them. That’s \(L_S(h_F) = 3/8\).
::::
:::

Grade all ten that way and two come out spotless, with \(L_S = 0\): the truth, \(h_{FU}\), and our old friend \(h_U\). ERM returns one of the winners. Which one? Any one.

::: formula
\[ \part{out}{\mathrm{ERM}_{\part{cls}{\mathcal H}}(S)} \part{any}{{} \in {}} \part{argmin}{\operatorname*{argmin}_{h \in \mathcal H}} \, \part{risk}{L_S(h)}. \]

```python
S = [("0001", 0), ("1010", 1), ("1111", 1), ("1100", 0),
     ("1000", 0), ("1001", 0), ("0101", 0), ("1110", 1)]
<<cls|H = "F L U N FL FU FN LU LN UN".split()>>

def h(name, x):
    return int(all(x["FLUN".index(c)] == "1" for c in name))

def L_S(name):
    return <<risk|sum(h(name, x) != y for x, y in S) / len(S)>>

<<out|best>> = <<argmin|[n for n in H
        if L_S(n) == min(map(L_S, H))]>>
<<any|print(best)>>
```

```text
['U', 'FU']
```

- risk: The empirical risk of one hypothesis: its share of mistakes on \(S\).
  Here: \(h_F\) scores 3/8, and \(h_U\) scores 0.
- cls: The class \(\mathcal H\) is the list of hypotheses allowed to compete, written down before any label arrives.
  Here: four singles and six pairs.
- argmin: Read \(\operatorname{argmin}\) as “the arguments that minimize”. It hands back not the smallest score but **every hypothesis that reaches it**.
  Here: `['U', 'FU']`.
- any: \(\in\) says ERM returns some member of that set, and nobody says which. The program shows you the whole set.
  Here: either of the two.
- out: ERM over \(\mathcal H\), run on \(S\).
  Here: you get \(h_U\) or \(h_{FU}\).
- all: ERM over \(\mathcal H\) returns one of the hypotheses in \(\mathcal H\) with the fewest training mistakes.
  Here: the truth or a superstition, and nothing in \(S\) says which.
:::

If it returns \(h_U\), the true risk is 0.25 under equally likely mail. Why couldn’t the examples tell the two apart? Because every unknown sender in \(S\) also happened to say “FREE”.

So keep this in mind: there can be **several** winners, and a promise about ERM has to cover every one of them, not just the lucky one.

::: fold All ten hypotheses, graded
| hypothesis | wrong on examples | \(L_S(h)\) | true risk, uniform \(\mathcal D\) |
|---|---|---|---|
| \(h_F\) | 4, 5, 6 | 3/8 | 4/16 |
| \(h_L\) | 2, 4, 7 | 3/8 | 8/16 |
| \(h_U\) | none | 0 | 4/16 |
| \(h_N\) | 1, 2, 6, 7, 8 | 5/8 | 8/16 |
| \(h_{FL}\) | 2, 4 | 2/8 | 4/16 |
| \(h_{FU}\) | none | 0 | 0 |
| \(h_{FN}\) | 2, 6, 8 | 3/8 | 4/16 |
| \(h_{LU}\) | 2 | 1/8 | 4/16 |
| \(h_{LN}\) | 2, 7, 8 | 3/8 | 6/16 |
| \(h_{UN}\) | 2, 8 | 2/8 | 4/16 |

The last column is invisible to the learner. You can fill it in only because you built this world yourself.
:::

## Perfect, and useless

“Keep whatever makes the fewest mistakes” sounds hard to argue with. Let it loose on **every** possible hypothesis and watch.

Lesson 1’s memorizer is in there: it repeats the label of any message it has seen and says keep to everything else. It makes zero mistakes on \(S\), always. Nothing can beat zero, so ERM is perfectly entitled to return it.

Now price it in the mail room. Thirty features, all messages equally likely, junk means “FREE” and unknown sender, which is a quarter of the mail. After 300 labels the memorizer has seen at most 0.00003% of all messages, so it’s wrong on almost all the junk. Its true risk is at least 0.2499997: a hair under the 0.25 you’d get by keeping everything.

A hypothesis that does splendidly on the training sequence and badly on the world is **overfitting** it. Nothing went wrong with the search. The search did exactly what you asked.

The cure is the one you know: pick the hypothesis class **before** seeing any data, and let ERM search only inside it. That choice is your inductive bias, the thing the rat of lesson 1 was born with. The open question is which classes are safe. A small one guards you against coincidences but may leave the truth out; a big one is likelier to hold the truth, and brings a crowd of impostors.

::: fold A perfect memory that is exactly a coin
Describe a message by two real numbers from 0 to 1 instead of yes/no bits: the share of its letters that are capitals, and the share of its words that are links. Say every point of that square is equally likely, and junk means “more than half capitals”. So half of all mail is junk.

[[diagram:overfit]]

The memorizer says junk at the junk points it has seen, finitely many of them. A finite set of points has area zero, so a fresh message lands on one with probability zero. On essentially all mail it says keep: \(L_S(h_S) = 0\) and \(L_{\mathcal D}(h_S) = 1/2\). Here \(h_S\) means “the hypothesis built from \(S\)”: it returns \(y_i\) if \(x = x_i\) for some \(i\) in \([m]\), and 0 otherwise.

```python
import random
r = random.Random(0)
f = lambda x: int(x[0] > 0.5)
draw = lambda: (r.random(), r.random())
S = {x: f(x) for x in (draw() for _ in range(1000))}
h_S = lambda x: S.get(x, 0)
print(sum(h_S(x) != y for x, y in S.items()) / len(S))
test = [draw() for _ in range(100000)]
print(sum(h_S(x) != f(x) for x in test) / len(test))
```

It prints `0.0`, then `0.49968`: flawless on the examples, a coin on everything else. A class holding every hypothesis of the form “junk on this finite list of points” is far too big for ERM to be safe.
:::

## One impostor against your labels

So which classes can you trust? Don’t start with a class. Start with **one** bad hypothesis and watch it try to survive.

It’s \(h_U\) again, wrong on a quarter of the equally likely messages. It stays in the race only as long as every label happens to agree with it.

::: guess
Your users label 10 random messages. What’s the chance that \(h_U\) gets all ten right and is still standing?

- Practically zero: It’s wrong only one time in four. That gives it plenty of room to get lucky.
+ About 6%: Yes. Small, but you’d notice it: about one week in eighteen.
- About 25%: That’s the chance that one label catches it. You have ten.
- About 75%: That’s its chance of getting past a single label. It has to do that ten times running.

---

One label lets it through with chance \(1 - 0.25 = 0.75\). The messages are drawn independently, so ten in a row means multiplying ten times:

\[ 0.75^{10} \approx 0.056. \]
Tip: The rule has to get past ten independent labels, each with a 75% chance, and all of that together happens about 6 times in 100.
:::

Don’t take the arithmetic’s word for it. Draw 200,000 training sequences of ten messages each, and count how often \(h_U\) walks through unharmed:

```python
import random
r = random.Random(1)
X = [format(v, "04b") for v in range(16)]
f = lambda x: x[0] == x[2] == "1"
h_U = lambda x: x[2] == "1"
runs = 200000
hits = 0
for _ in range(runs):
    S = r.choices(X, k=10)
    hits += all(h_U(x) == f(x)
                for x in S)
print(round(hits / runs, 4),
      round(0.75 ** 10, 4))
```

It prints `0.0558 0.0563`. There’s your 0.75, ten times over, and nothing fancier than that sits under today’s theorem.

::: pencil
How many labels until \(h_U\)’s chance of surviving drops under 1%?

:::: answer Check your answer
You need \(0.75^m \le 0.01\). At \(m = 16\) it’s still a hair over (0.01002). At \(m = 17\) it’s 0.0075. So 17 labels.
::::
:::

## Two assumptions, two numbers

Before you write anything down for your manager, you have to say what you’re assuming. Two things.

**First: the class can get it right.** In the tiny world, \(\mathcal H_{\le 2}\) contains the truth. The one-feature class doesn’t: with equally likely mail its best member still has true risk 0.25.

**Definition (the realizability assumption).** There exists \(h^\star \in \mathcal H\) with \(L_{(\mathcal D, f)}(h^\star) = 0\).

The star just marks “the good one”. It has a handy consequence. Since \(h^\star\) errs only on a set of probability zero, and each of your \(m\) messages is drawn from \(\mathcal D\), the chance that any of them lands there is at most \(m \times 0 = 0\). So, with probability 1, \(h^\star\) makes no mistakes on \(S\). The smallest empirical risk in the class is then 0, and **every** hypothesis ERM might return has \(L_S(h_S) = 0\). From here on \(h_S\) means whichever one it returns, and we stop repeating “with probability 1”.

**Second: the examples are honest draws.** If your users only ever labelled mail from their friends, \(S\) would tell you nothing about junk.

**Definition (the i.i.d. assumption).** The messages are **independently and identically distributed**: each \(x_i\) is drawn freshly from \(\mathcal D\), independently of the others, and then labelled by \(f\). We write \(S \sim \mathcal D^m\).

Independent means chances multiply. In the tiny world, drawing 1010 twice running has chance \(1/16 \times 1/16 = 1/256\). So \(\mathcal D^m\) is not a number raised to a power: it gives the chance of a whole list of \(m\) messages, the product of the chances of its entries.

Now the uncomfortable part. \(S\) is random, so \(h_S\) is random too, and no amount of cleverness makes a good one certain. Picture a week when 90% of the mail is junk, and the only two messages your users bother to label are both keepers. “Never junk” fits them perfectly, ships, and lets through nine messages in ten of pure rubbish. The chance of a week like that is \(0.1^2 = 0.01\). Small, and not zero.

So an honest promise needs two numbers, and these are what you take to your manager.

- The **accuracy parameter** \(\varepsilon\): how wrong you’re allowed to be. If \(L_{(\mathcal D, f)}(h_S) \le \varepsilon\), the hypothesis is approximately correct. Above \(\varepsilon\), the learner has failed.
- The **confidence parameter** \(1 - \delta\): how often the promise holds. Here \(\delta\) caps the chance of drawing a training sequence that leads to failure.

The sentence you want to sign reads: **with probability at least \(1 - \delta\) over the draw of \(S\), the true risk of \(h_S\) is at most \(\varepsilon\).** “Wrong on at most 5%” is \(\varepsilon = 0.05\). You offer \(\delta = 0.01\), and your manager, who wanted “always”, takes it grumbling.

## Which training sequences can fool you?

Awkward fact: you’ve already been fooled once. Your own eight messages, from that table up there, let \(h_U\) walk straight through, wrong on a quarter of the mail and grinning. So which other lists would do that to you? Picture every possible list of \(m\) messages as one point.

[[diagram:misleading]]

Now name what you see. A **bad hypothesis** is one with true risk above \(\varepsilon\), and \(\mathcal H_B\) is the set of all of them in your class. Each oval holds the lists on which one bad hypothesis makes no mistakes. A list caught by at least one oval is **misleading**, and \(M\) is all the ovals together.

A list outside every oval is safe: nothing bad survives it, so ERM can’t hand you anything bad. And back to that rare mail: a hypothesis that survives only because its mistakes almost never arrive isn’t bad. Ship it, and your promise still holds.

::: fold \(M\) as a formula, and as code
The labels are fixed by \(f\), so only the messages are random. We write them \(S|_x = (x_1, \dots, x_m)\), which is \(S\) with the labels peeled off. The bad hypotheses are \(\mathcal H_B = \{ h \in \mathcal H : L_{(\mathcal D, f)}(h) > \varepsilon \}\).

::: formula
\[ \part{m}{M} = \{ \part{tuple}{S|_x} : \part{exists}{\exists h \in \part{bad}{\mathcal H_B}}, \ \part{fits}{L_S(h) = 0} \}. \]

```python
X = [format(v, "04b") for v in range(16)]
f = lambda x: x[0] == x[2] == "1"
H = "F L U N FL FU FN LU LN UN".split()

def h(name, x):
    return all(x["FLUN".index(c)] == "1" for c in name)

def risk(name):
    return sum(h(name, x) != f(x) for x in X) / 16

<<bad|H_B = [n for n in H if risk(n) > 0.2]>>
<<tuple|S_x = ["0001", "1010", "1111", "1100",
       "1000", "1001", "0101", "1110"]>>

def fits(n):
    return <<fits|all(h(n, x) == f(x) for x in S_x)>>

<<m|in_M>> = <<exists|any(fits(n) for n in H_B)>>
print(len(H_B), in_M, [n for n in H_B if fits(n)])
```

```text
9 True ['U']
```

- bad: The bad hypotheses at \(\varepsilon = 0.2\).
  Here: all nine wrong ones, since each has true risk 0.25 or more.
- tuple: One possible list of messages, labels peeled off.
  Here: the eight messages your users labelled.
- fits: “This \(h\) makes no mistake on \(S\).” The code compares it with \(f\) message by message.
  Here: true for \(h_U\).
- exists: \(\exists\) reads “there is at least one”. One bad survivor is enough.
  Here: `any` finds \(h_U\).
- m: \(M\) collects every message list that passes that test.
  Here: our eight messages are in it.
- all: \(M\) is the set of message lists on which at least one bad hypothesis makes no mistakes.
  Here: ask it about your own list and get yes or no.
:::
:::

So how big is \(M\)? Go and see. The lab has all thirty features, with every message equally likely. You choose \(m\), and it draws a thousand training sequences at a time and counts the misleading ones.

[[lab]]

## Adding up the ovals

Now drag \(m\) down to 15 and compare the last two bars. The three group tallies add up to roughly 550, yet only about 430 sequences are misleading. A sequence that sits in two groups got counted twice, and adding oval by oval would count even more. That sloppiness turns out to be very useful.

The exact size of \(M\) depends on how the ovals overlap, which is a mess. But an **upper limit** is easy: add up the oval sizes. Overlaps only make the sum too big, never too small. It’s lesson 1’s union bound: if one thing has chance 0.3 and another 0.2, the chance of at least one is at most 0.5.

In the tiny world at \(\varepsilon = 0.2\) and \(m = 20\) there are nine ovals. The real chance of a misleading sequence is 0.0184. The sum of the nine oval chances is 0.0191. That’s very close, and you never had to work out a single overlap.

Now make it cruder still, so it works when you know nothing about \(\mathcal D\). Keep the two promises from above: the truth is in the class, and the labels are honest draws. Each bad hypothesis is wrong more than \(\varepsilon\) of the time, so it gets past one label with chance below \(1 - \varepsilon\), and past \(m\) labels with chance below \((1 - \varepsilon)^m\). That is at most \(e^{-\varepsilon m}\), which is far easier to solve for \(m\). And you don’t know how many hypotheses are bad, but there can’t be more than \(|\mathcal H|\), the size of the class. Put it together:

::: formula
\[ \part{fail}{\mathcal D^m(\{ S|_x : L_{(\mathcal D, f)}(h_S) > \varepsilon \})} \part{le}{{} \le {}} \part{size}{|\mathcal H|} \, \part{one}{e^{-\varepsilon m}}. \]

```python
import math

H_size = 10
eps, m = 0.2, 20
one = <<one|math.exp(-eps * m)>>
ceiling = <<size|H_size>> * one
print(round(one, 4), round(ceiling, 4))
```

```text
0.0183 0.1832
```

- one: A ceiling on the chance that **one** bad hypothesis survives all \(m\) labels. It shrinks exponentially.
  Here: \(e^{-4} = 0.0183\).
- size: One such ceiling for each hypothesis in the class, added up. It counts the good ones too, which only makes the total bigger.
  Here: ten of them, 0.1832.
- fail (no code): The chance of drawing a list of \(m\) messages that leads ERM to a hypothesis with true risk above \(\varepsilon\). The program doesn’t compute it, only its ceiling.
  Here: the real value is at most 0.0184.
- le (no code): “At most”. Every shortcut on the way could only push the number up.
  Here: 0.0184 against 0.1832, ten times too generous.
- all: The chance of failing is at most the class size times a factor that decays exponentially with the number of labels.
  Here: at most 0.1832, about 18%.
:::

Generous? Very. But look what it **doesn’t** mention: \(\mathcal D\). Or \(f\). Or which of the winners ERM picked. You can compute it on Friday knowing only your class, your \(m\) and your \(\varepsilon\). What you can’t compute is whether the truth is in your class. That one you have to argue.

## The theorem

Your manager doesn’t want a ceiling on a failure chance. Your manager wants to know how many labels to pay for. So turn it around: ask for the ceiling to be at most \(\delta\), and solve for \(m\).

**Theorem (the finite-class guarantee).** Take a finite class \(\mathcal H\), an error you can live with, \(\varepsilon > 0\), and a failure chance you can live with, \(\delta \in (0, 1)\). Label any whole number \(m \ge \log(|\mathcal H| / \delta) / \varepsilon\) of messages, drawn i.i.d. Then, whatever \(f\) and \(\mathcal D\) are, as long as some member of \(\mathcal H\) has true risk 0: with probability at least \(1 - \delta\) over the draw of \(S\), no hypothesis that ERM could return has true risk above \(\varepsilon\).

In words: **if the truth is in your finite class and your labels are honest random draws, enough of them make ERM probably approximately correct.** “Probably” is the \(1 - \delta\), “approximately” is the \(\varepsilon\). The next lesson makes a definition out of that phrase.

::: formula
\[ \part{m}{m} \part{ge}{{} \ge {}} \frac{\part{log}{\log(\part{ratio}{\part{size}{|\mathcal H|} / \part{delta}{\delta}})}}{\part{eps}{\varepsilon}}. \]

```python
import math

H_size = <<size|10>>
delta = <<delta|0.01>>
eps = <<eps|0.2>>
ratio = <<ratio|H_size / delta>>
need = <<log|math.log(ratio)>> / eps
m = <<m|math.ceil(need)>>
print(round(need, 2), m)
```

```text
34.54 35
```

- size: How many hypotheses are in the class.
  Here: the 10 of \(\mathcal H_{\le 2}\) in the tiny world.
- delta: The failure chance you accept, strictly between 0 and 1.
  Here: 0.01.
- ratio: It grows when the class grows, and when you demand more confidence.
  Here: \(10 / 0.01 = 1000\).
- log: The natural logarithm squeezes a huge ratio into a small number.
  Here: \(\log 1000 \approx 6.91\).
- eps: The error you accept. Dividing by it makes a stricter target cost more.
  Here: \(6.91 / 0.2 = 34.54\).
- ge (no code): **At least** this many. It’s enough, and nothing says fewer would fail.
  Here: 34.54 or more.
- m: Labels come whole, so round up.
  Here: 35.
- all: This many labels is enough: the logarithm of class size over failure chance, divided by the error you’ll tolerate.
  Here: 35 labels buy a 99% promise of at most 20% error.
:::

You’ve just proved most of this. The trick, in three sentences: a failure can only happen on a misleading sequence; a sequence is misleading only if one of the ovals catches it; and each oval has probability at most \(e^{-\varepsilon m}\), because \(m\) independent labels each let a bad hypothesis through with chance at most \(1 - \varepsilon\). Add up, set at most \(\delta\), take logarithms.

::: pencil
Your manager is waiting. Thirty features, and say the spammers’ rule uses one or two of them: 465 hypotheses. She wants at most 5% wrong, and you offered 99% confidence. What number of labels do you hand her?

:::: answer Check your answer
\(\log(465 / 0.01) / 0.05 = \log(46{,}500) / 0.05 \approx 214.9\), so **215 labels**. A few hundred, as budgeted. You may look pleased.
::::
:::

::: cauliflower
The careful versions are folded below. You’ve seen every idea already, so they can wait if you’re itching for the lab.
:::

::: fold The full proof, in eight steps
*Proof.* Fix \(f\), \(\mathcal D\), \(\varepsilon\) and \(m\), and assume realizability and i.i.d. draws. We first show that \(\mathcal D^m(\{ S|_x : L_{(\mathcal D, f)}(h_S) > \varepsilon \}) \le |\mathcal H| e^{-\varepsilon m}\).

::: steps
**Every failure happens on a misleading sequence.** Call a list of messages a failure if at least one hypothesis ERM could return on it has true risk above \(\varepsilon\), and take that one as \(h_S\). Then \(h_S \in \mathcal H_B\), and realizability gives \(L_S(h_S) = 0\). So \(S|_x \in M\), which shows \(\{ S|_x : L_{(\mathcal D, f)}(h_S) > \varepsilon \} \subseteq M\). (\(\subseteq\) reads “is contained in”.) Hence the failure probability is at most \(\mathcal D^m(M)\).
Why: a set can’t have more probability than a set that contains it. \(M\) doesn’t care which winner was the bad one, so all winners are covered at once.

**Split \(M\) by hypothesis.** \(M = \bigcup_{h \in \mathcal H_B} \{ S|_x : L_S(h) = 0 \}\), one set per oval.
Why: a list is misleading exactly when at least one bad hypothesis survives it. The big cup is \(\cup\), “union”, taken over every bad \(h\).

**Union bound.** \(\mathcal D^m(M) \le \sum_{h \in \mathcal H_B} \mathcal D^m(\{ S|_x : L_S(h) = 0 \})\).
Why: the lemma in the next fold, applied once per extra set.

**One hypothesis, through independence.** Fix \(h \in \mathcal H_B\). Then \(\mathcal D^m(\{ S|_x : L_S(h) = 0 \}) = \mathcal D^m(\{ S|_x : \forall i, \ h(x_i) = f(x_i) \}) = \prod_{i=1}^m \mathcal D(\{ x_i : h(x_i) = f(x_i) \})\). (\(\forall i\) reads “for all \(i\)”, and \(\prod\) multiplies one factor for each \(i\).)
Why: the draws are independent, so the chances of the \(m\) agreements multiply. This is where i.i.d. does its work.

**Each factor is small because \(h\) is bad.** \(\mathcal D(\{ x : h(x) = f(x) \}) = 1 - L_{(\mathcal D, f)}(h) \le 1 - \varepsilon\).
Why: agreeing is the opposite of being wrong, and bad means wrong with probability above \(\varepsilon\). So the product is at most \((1 - \varepsilon)^m\).

**Trade the power for an exponential.** \((1 - \varepsilon)^m \le (e^{-\varepsilon})^m = e^{-\varepsilon m}\).
Why: \(1 - \varepsilon \le e^{-\varepsilon}\) (next fold). Raising to the power \(m\) keeps the order because both sides are non-negative: if \(\mathcal H_B\) has a member, \(\varepsilon < L_{(\mathcal D, f)}(h) \le 1\), so \(1 - \varepsilon > 0\). If \(\varepsilon \ge 1\), there are no bad hypotheses and nothing can fail.

**Add up.** The failure probability is at most \(|\mathcal H_B| e^{-\varepsilon m} \le |\mathcal H| e^{-\varepsilon m}\).
Why: each of the \(|\mathcal H_B|\) terms is at most \(e^{-\varepsilon m}\), and \(\mathcal H_B \subseteq \mathcal H\). We can’t know \(|\mathcal H_B|\), which depends on \(\mathcal D\).

**Solve for \(m\).** \(|\mathcal H| e^{-\varepsilon m} \le \delta \iff \log|\mathcal H| - \varepsilon m \le \log \delta \iff m \ge \dfrac{\log(|\mathcal H| / \delta)}{\varepsilon}\).
Why: taking logarithms preserves order, the log of a product is the sum of the logs, \(\log e^t = t\), and \(\log a - \log b = \log(a / b)\). (\(\iff\) reads “exactly when”.)
:::

So when \(m\) meets the condition, failure has probability at most \(\delta\), and with probability at least \(1 - \delta\), \(L_{(\mathcal D, f)}(h_S) \le \varepsilon\). \(\blacksquare\)

With the mail room’s 465 hypotheses, \(\varepsilon = 0.05\) and \(\delta = 0.01\), step 8 reads \(6.14 - 0.05m \le -4.61\), so \(m \ge 214.9\):

```python
import math
H, eps, delta = 465, 0.05, 0.01
m = math.ceil(math.log(H / delta) / eps)
bound = lambda m: H * math.exp(-eps * m)
print(m, bound(m) <= delta, bound(m - 1) <= delta)
```

It prints `215 True False`: at 215 the bound is down to \(\delta\), and at 214 it isn’t yet.
:::

::: fold The two borrowed facts, proved
**The union bound.** For any two sets \(A, B\) and any distribution \(\mathcal D\): \(\mathcal D(A \cup B) \le \mathcal D(A) + \mathcal D(B)\).

*Proof.* Let \(B \setminus A\) be the part of \(B\) outside \(A\). Then \(A \cup B\) splits into \(A\) and \(B \setminus A\), which don’t overlap, so \(\mathcal D(A \cup B) = \mathcal D(A) + \mathcal D(B \setminus A)\). And \(\mathcal D(B \setminus A) \le \mathcal D(B)\), because \(B \setminus A\) sits inside \(B\). \(\square\)

For \(k\) sets, peel them off one at a time: \(\mathcal D(A_1 \cup \dots \cup A_k) \le \mathcal D(A_1 \cup \dots \cup A_{k-1}) + \mathcal D(A_k)\), and so on down to one.

Here are two real ovals, for sequences of 5 messages: \(A\), where \(h_U\) survives, and \(B\), where \(h_F\) does.

```python
import random
r = random.Random(2)
X = [format(v, "04b") for v in range(16)]
f = lambda x: x[0] == x[2] == "1"
h_U = lambda x: x[2] == "1"
h_F = lambda x: x[0] == "1"
m, runs = 5, 200000
A = B = AorB = 0
for _ in range(runs):
    S = r.choices(X, k=m)
    a = all(h_U(x) == f(x) for x in S)
    b = all(h_F(x) == f(x) for x in S)
    A, B, AorB = A + a, B + b, AorB + (a or b)
print(round(AorB / runs, 4), round((A + B) / runs, 4))
```

It prints `0.4439 0.475`. The exact values are 0.4434 and 0.4746, and the gap, 0.0313, is the overlap \(\mathcal D^m(A \cap B) = 0.5^5\) (\(\cap\) keeps what’s in both), which the sum counts twice.

**The exponential.** For every real \(\varepsilon\): \(1 - \varepsilon \le e^{-\varepsilon}\).

*Proof.* Let \(g(a) = e^{-a} - (1 - a)\), the gap between the two sides. Then \(g(0) = 0\), and the slope is \(g'(a) = 1 - e^{-a}\): negative for \(a < 0\), positive for \(a > 0\). So \(g\) falls until 0, rises after it, and never goes below \(g(0) = 0\). \(\square\)

[[diagram:tangent]]

```python
import math
for eps in [-0.5, 0, 0.05, 0.2, 0.5, 1, 2]:
    assert 1 - eps <= math.exp(-eps)
    print(eps, round(1 - eps, 4), round(math.exp(-eps), 4))
```

At \(\varepsilon = 0.05\) it prints 0.95 against 0.9512, and at 0.5 it prints 0.5 against 0.6065.
:::

::: fold Where the slack goes, shortcut by shortcut
The ceiling was generous. How generous, at each shortcut? The tiny world lets you compute everything exactly: \(\mathcal D\) uniform, truth \(h_{FU}\), \(|\mathcal H| = 10\), \(\varepsilon = 0.2\), and nine bad hypotheses (six with true risk 0.25, one with 0.375, two with 0.5). Read a row from left to right and watch the number swell.

| \(m\) | exact \(\mathcal D^m(M)\) | \(\sum_{\mathcal H_B} (1 - L_{\mathcal D}(h))^m\) | \(\lvert\mathcal H_B\rvert (1 - \varepsilon)^m\) | \(\lvert\mathcal H_B\rvert e^{-\varepsilon m}\) | \(\lvert\mathcal H\rvert e^{-\varepsilon m}\) |
|---|---|---|---|---|---|
| 5 | 0.7514 | 1.5817 | 2.9491 | 3.3109 | 3.6788 |
| 10 | 0.2692 | 0.3489 | 0.9664 | 1.2180 | 1.3534 |
| 15 | 0.0737 | 0.0811 | 0.3167 | 0.4481 | 0.4979 |
| 20 | 0.0184 | 0.0191 | 0.1038 | 0.1648 | 0.1832 |
| 25 | 0.0045 | 0.0045 | 0.0340 | 0.0606 | 0.0674 |
| 30 | 0.0011 | 0.0011 | 0.0111 | 0.0223 | 0.0248 |
| 35 | 0.0003 | 0.0003 | 0.0037 | 0.0082 | 0.0091 |

```python
import math, random
r = random.Random(3)
X = [format(v, "04b") for v in range(16)]
f = lambda x: x[0] == x[2] == "1"
H = [(a,) for a in range(4)]
H += [(a, b) for a in range(4) for b in range(a + 1, 4)]
h = lambda c, x: all(x[j] == "1" for j in c)
L = {c: sum(h(c, x) != f(x) for x in X) / 16 for c in H}
eps, m, runs = 0.2, 20, 100000
H_B = [c for c in H if L[c] > eps]
ok = lambda c, S: all(h(c, x) == f(x) for x in S)
draws = (r.choices(X, k=m) for _ in range(runs))
M = sum(any(ok(c, S) for c in H_B) for S in draws)
print(len(H_B), round(M / runs, 4))
print(round(sum((1 - L[c]) ** m for c in H_B), 4),
      round(len(H_B) * (1 - eps) ** m, 4),
      round(len(H) * math.exp(-eps * m), 4))
```

It prints `9 0.0184`, then `0.0191 0.1038 0.1832`: the row for \(m = 20\).

Three things to notice. The union bound costs a lot when \(m\) is small, because the ovals overlap heavily (at \(m = 5\) it says “at most 1.58”, which is no news about a probability), and almost nothing once \(m\) is large. From there on the biggest loss is pretending every bad hypothesis has true risk exactly \(\varepsilon = 0.2\): the real ones are wrong at least 25% of the time and die faster. And at the guarantee’s own \(m = 35\) the bound says 0.0091 while the truth is 0.00025.

It has to be loose here, because it must also hold in the worst world: one where almost every hypothesis is bad, each with true risk just above \(\varepsilon\), and no two wrong on nearly the same messages. There, once \(m\) is large, two of them hardly ever survive together, so adding up is nearly exact, and the exponential is the only shortcut that still costs.
:::

## Fix the bug

The spammers have moved again. This week a message is junk exactly when two of the thirty features are both on, and nobody is telling you which two. You have a budget of **300 labels**.

The target is the one you wrote down: wrong on at most 5% of mail, with 99% confidence. You get to choose two things: the class your learner searches, and how many labels to buy. There are four classes on the menu.

- **One feature:** \(h_j(x) = x_j\). 30 hypotheses.
- **One or two features:** the singles and all the pairs. There are \(\binom{30}{2} = 435\) pairs (“30 choose 2”, the ways to pick two out of thirty), so 465 hypotheses.
- **Conjunctions of literals:** rules such as “FREE and a link and **not** sent at night”, where each feature is required on, required off, or ignored. That’s \(3^{30} + 1\), about 206 trillion.
- **Anything goes:** every way of labelling every message, \(2^{2^{30}}\) hypotheses. The memorizer lives here.

The last two can say anything the small ones can say, and more. Surely bigger is safer? Press the button and find out. You win when the guarantee backs your choice, within budget.

[[lab-act2]]

## What a label costs

Look at what you paid. In the formula, the class size sits **inside a logarithm**. Here is the whole menu at \(\varepsilon = 0.05\) and \(\delta = 0.01\):

| class | \(\lvert\mathcal H\rvert\) | \(\log \lvert\mathcal H\rvert\) | labels enough for the guarantee |
|---|---|---|---|
| one feature | 30 | 3.40 | 161 |
| one or two features | 465 | 6.14 | 215 |
| conjunctions of literals | \(3^{30} + 1\) | 32.96 | 752 |
| anything goes | \(2^{2^{30}}\) | about \(7.44 \times 10^8\) | about \(1.49 \times 10^{10}\) |

From 30 hypotheses to 465, more than fifteen times as many, and the price goes from 161 to 215. **Labels pay for the logarithm of the class size.** Doubling a class costs only \(\log 2 / \varepsilon\), about 14 labels. A class gets expensive when its size grows exponentially with the number of features, and anything goes asks for about fifteen billion labels, more than ten times the number of messages that exist.

[[diagram:budget]]

Cheap isn’t the same as safe, though. The one-feature class is the cheapest of all, and this week it was worthless: the rule wasn’t in it, realizability failed, and the guarantee promised nothing. No pile of labels rescues a class that can’t say the truth. So first pick a class you have good reason to think contains it, and then the smallest such class.

::: talk
**Accuracy:** She might ask me to be twice as strict, 0.025 instead of 0.05.

**Confidence:** Then she buys 430 labels instead of 215. Double the strictness, double the bill.

**Accuracy:** And if she wants you ten times stricter, \(\delta\) down from 0.01 to 0.001?

**Confidence:** 261 labels. Forty-six more, for a tenth of the risk.

**Accuracy:** Why do you get the discount?

**Confidence:** I sit inside the logarithm. You sit under the fraction line, dividing everything.
:::

## Recap and the next bug

::: recap
- The learner sees only \(S\). The distribution \(\mathcal D\) and the labelling \(f\) stay hidden, and it’s judged on true risk.
- ERM keeps a hypothesis with the fewest mistakes on \(S\). Let loose on everything, it can overfit.
- With a finite class that contains the truth and i.i.d. draws, ERM fails only on misleading sequences, and \(m \ge \log(|\mathcal H| / \delta) / \varepsilon\) labels make those rare.
- Accuracy is expensive, confidence is cheap, and a bigger class costs only its logarithm.
:::

On Friday you hand your manager the number 215 and a sentence with “probability” in it. The filter ships, and for a while it’s quiet.

Then a complaint arrives about the weekly newsletter. One user marks it junk. Another user, reading the very same message, marks it keep. Both are right, for themselves. So your training sequence now holds one message twice with two different labels, and **no** hypothesis in any class can agree with both. Realizability is dead, and the very first step of your proof dies with it. What should a learner return when nothing fits, and what can anyone still promise about it? That’s next.

## Still not tired?

The newsletter can wait. Everything below is extra helpings, in any order.

### Concept check

Write something down before you peek.

**1. Cheap class, honest labels.** Your class is the thirty one-feature hypotheses, and the junk rule is “FREE and unknown sender”. You buy 161 labels, exactly what the formula asks for at \(\varepsilon = 0.05\), \(\delta = 0.01\). What can you say about the true risk of the hypothesis ERM returns? What does the guarantee promise, which step of the proof breaks, and how could you notice from \(S\) alone?

::: fold Check your answer to question 1
It promises nothing. Under equally likely mail no one-feature hypothesis is right: \(h_F\) and \(h_U\) are wrong on a quarter of it, the other 28 on half. So whatever \(m\) is, ERM hands you a rule that is wrong on at least 25% of the mail, and realizability fails. (Another \(\mathcal D\) changes the numbers. Only a lopsided one, say where unknown senders always shout “FREE”, would save \(h_U\).) Step 1 of the proof breaks, because it needs \(L_S(h_S) = 0\). You’d notice: the smallest empirical risk in the class comes out above 0. With 161 labels that’s practically certain, since each label contradicts \(h_F\) with chance \(1/4\), and \(h_U\) too.
:::

**2. Helpful users.** The proof multiplies \(m\) chances together. Which assumption allows that, and what goes wrong if your users label only mail from a newsletter they like? And it swaps \(|\mathcal H_B|\), the number of bad hypotheses, for \(|\mathcal H|\): why not keep \(|\mathcal H_B|\)?

::: fold Check your answer to question 2
The i.i.d. assumption. Hand-picked messages are not fresh draws from \(\mathcal D\), so a bad hypothesis that is right about newsletters can survive far more often than \((1 - \varepsilon)^m\) allows, and \(S\) need not look like your mail at all. As for \(|\mathcal H_B|\): it depends on \(\mathcal D\) and \(f\), which you don’t know. A promise made for every \(\mathcal D\) has to be written with something you do know, and \(|\mathcal H_B| \le |\mathcal H|\).
:::

**3. A stricter Friday.** With \(\mathcal H_{\le 2}\) (465 hypotheses), how many labels does the guarantee ask for at \(\varepsilon = 0.02\), \(\delta = 0.05\)? If that’s over 300, which gets you back under budget: relaxing \(\varepsilon\) to 0.05, or relaxing \(\delta\) to 0.5?

::: fold Check your answer to question 3
\(\log(465 / 0.05) / 0.02 = 456.9\), so 457: over budget. With \(\varepsilon = 0.05\) instead: \(\log(9300) / 0.05 = 182.8\), so 183, well within. With \(\delta = 0.5\) instead: \(\log(930) / 0.02 = 341.8\), so 342, still over, and you’d be promising a coin toss. Loosen the accuracy.
:::

### What people get wrong

**“The guarantee says 215, so with 200 labels the learner fails.”** “It says 215 is enough. Below that it’s silent.” In the lab’s world, misleading sequences were already rare at 30 or 40 labels, while the ceiling \(465 e^{-0.05 m}\) doesn’t even drop below 1 until \(m = 123\). The 215 buys a promise for **every** distribution, including ones you’d never guess.

**“So my hypothesis is 99% likely to be good.”** “The 99% belongs to the procedure.” Think of all the training sequences your users might have labelled: at most a \(\delta\) share of them lead ERM to a hypothesis with true risk above \(\varepsilon\). Once you hold one particular \(h_S\), the theorem can’t tell you whether your week was one of those.

**“Finite classes are toys.”** Your computer only has finite ones. There are only so many model files of at most 100 MB, and only so many ways to set a rule’s knobs when each knob is a number in memory. Finite doesn’t mean cheap, though: for those files \(\log |\mathcal H|\) is about \(5.5 \times 10^8\), nearly as hopeless as anything goes. And some infinite classes, such as boxes drawn around points with real coordinates, turn out to be safe too. That’s a story for later on.

### Counting the classes

::: fold Where the four sizes come from, tiny world first
With four features there are \(\binom{4}{2} = 6\) pairs. For conjunctions, each feature gets one of three choices, so \(3 \times 3 \times 3 \times 3 = 81\) rules, plus the one that never says junk. For anything goes, each of the \(2^4 = 16\) messages gets one of two labels: \(2^{16}\) hypotheses, the tower \(2^{2^4}\) read from the top down.

```python
import math
print(math.comb(4, 2), math.comb(30, 2))
print(3 ** 4 + 1, 3 ** 30 + 1)
print(2 ** 2 ** 4)
```

It prints `6 435`, then `82 205891132094650`, then `65536`. With thirty features the tower is too large to write down, so the program below works with its logarithm:

```python
import math
def m_needed(log_H, eps, delta):
    return math.ceil((log_H + math.log(1 / delta)) / eps)
log_H = {"one feature": math.log(30),
         "one or two features": math.log(30 + math.comb(30, 2)),
         "conjunctions of literals": math.log(3 ** 30 + 1),
         "anything goes": 2 ** 30 * math.log(2)}
for name, v in log_H.items():
    print(name, round(v, 2), m_needed(v, 0.05, 0.01))
```

It prints the table’s rows, ending in 161, 215, 752 and 14885222452.
:::

### ERM as code

::: fold Pseudocode and what it costs
```
ERM(H, S):
  best ← none
  best_errors ← m + 1
  for h in H:
    errors ← 0
    for i = 1..m:
      if h(x_i) ≠ y_i: errors ← errors + 1
    if errors < best_errors:
      best ← h
      best_errors ← errors
  return best
```

Ties go to the first hypothesis found, a legitimate member of the argmin. Under realizability the loop could stop at the first \(h\) with no errors.

**Time:** \(m \cdot |\mathcal H|\) evaluations, so \(O(m \, |\mathcal H| \, T)\) when one costs \(T\). A pair reads two bits, so \(T = O(1)\), and 465 hypotheses on 215 examples make 99,975 evaluations: nothing. Conjunctions of literals on 752 examples would make about \(1.5 \times 10^{17}\): hopeless by brute force. For conjunctions there is a shortcut, the one the lab used: keep every literal your junk examples share. No such luck is promised for other classes. That fight comes later on.

**Space:** one best hypothesis and one counter, \(O(1)\) words plus one hypothesis, if the class can be listed one at a time (two nested loops do it for singles and pairs). Storing all of \(\mathcal H\) costs \(O(|\mathcal H|)\).
:::

::: fold Build it yourself
Only the Python standard library.

1. `erm(H, S)`: `H` is a list of functions, `S` a list of `(x, y)` pairs with `x` a tuple of bits. Return **every** member of the argmin.
2. `pair_class(d)`: the singles and pairs. Check that \(d = 30\) gives 465.
3. Reproduce the ten scores of the tiny world, with the tie between \(h_U\) and \(h_{FU}\).
4. For \(d = 4\), truth \(h_{FU}\), \(\varepsilon = 0.2\): estimate \(\mathcal D^m(M)\) by simulation for \(m = 5, 10, \dots, 35\), and compare with the exact column in “Where the slack goes”.
5. `labels_needed(size_H, eps, delta)`, and reproduce the cost table. Then run step 4’s simulation at \(d = 30\) (a message fits in one integer, and a pair is a two-bit mask) and find the smallest \(m\) with under 1% misleading. Compare it with 215.

```python
def erm(H, S): ...
def pair_class(d): ...
def labels_needed(size_H, eps, delta): ...

if __name__ == "__main__":
    assert len(pair_class(30)) == 465
    assert labels_needed(465, 0.05, 0.01) == 215
    S = [((1, 0, 1, 0), 1), ((1, 1, 0, 0), 0)]
    best = erm(pair_class(4), S)
    assert best and all(h(x) == y for h in best for x, y in S)
```
:::

::: fold Build it yourself: one solution
Try your own first.

```python
import math
import random
from itertools import combinations

def erm(H, S):
    score = [sum(h(x) != y for x, y in S) for h in H]
    low = min(score)
    return [h for h, s in zip(H, score) if s == low]

def pair_class(d):
    def rule(c):
        return lambda x: int(all(x[j] for j in c))
    singles = [(j,) for j in range(d)]
    pairs = list(combinations(range(d), 2))
    return [rule(c) for c in singles + pairs]

def labels_needed(size_H, eps, delta):
    return math.ceil(math.log(size_H / delta) / eps)

def misleading_share(d, m, runs, rng):
    truth = 0b101
    masks = [1 << j for j in range(d)]
    masks += [a | b for a, b in combinations(masks, 2)]
    wrong = [k for k in masks if k != truth]
    hits = 0
    for _ in range(runs):
        S = [rng.getrandbits(d) for _ in range(m)]
        ys = [x & truth == truth for x in S]
        hits += any(all((x & k == k) == y for x, y in zip(S, ys))
                    for k in wrong)
    return hits / runs

rng = random.Random(0)
print(labels_needed(465, 0.05, 0.01))
print([misleading_share(4, m, 2000, rng) for m in (5, 20, 35)])
print(misleading_share(30, 31, 1000, rng))
```

It prints `215`, then `[0.7525, 0.021, 0.001]`, then `0.009`. In the thirty-feature world the share drops under 1% at about \(m = 30\), seven times fewer labels than the guarantee asks for, because the guarantee has to cover every possible world and this is only one of them. (The tiny world’s truth is the same mask: bits 0 and 2 are F and U.)

For the ten scores, print `score` inside `erm`.
:::
