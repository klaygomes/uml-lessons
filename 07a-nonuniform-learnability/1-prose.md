# Nonuniform Learnability

## Longer rules pay more

“I’ve got a pull request.”

Your teammate is pleased with it. The idea you heard at the end of [lesson 6b](../../06b-growth-function/3-page/3-page.html) is now code. Every filter so far was boxed into a class you picked in advance, and every junk message that slipped through would have been caught, she says, by one more test. So her filter learns a **decision list**: a chain of tests, read from the top. Each test looks at one feature of the message, and if the feature is there, it hands out a label on the spot. If no test fires, a default label applies. Like this:

```
if the sender is unknown:      junk
else if the subject says FREE: keep
else if it has a link:         junk
otherwise:                     keep
```

How long should the list be? Three tests? Twelve? Nobody knows, so she doesn’t say. Lists may be as long as they like, over any feature in the catalogue, and the catalogue grows most weeks. Whatever the junk looks like, some list will describe it.

The reviewer reads it and types two words: “Certified how?”

And the reviewer has a case. Take three messages, each with exactly one feature present: \(e_1\) has only feature 1, \(e_2\) only feature 2, \(e_3\) only feature 3. Label them any way you like, say keep, junk, junk. The list “feature 1, keep; feature 2, junk; feature 3, junk” gets all three right, because each message walks past the tests for features it lacks and stops at its own. Any of the 8 labellings works the same way, and nothing stops you at three.

In the words of [lesson 6a](../../06a-vc-dimension/3-page/3-page.html), lists of any length **shatter** sets of every size: they can produce every labelling of them. So their **VC dimension**, the size of the largest set they shatter, is infinite. And the fundamental theorem is blunt about that. The class is not **PAC learnable**: there is no number of labels, fixed before you see any data, that makes a learner nearly as good as the best list, with high probability, whatever the mail looks like. Request changes.

But your teammate isn’t wrong either, and that’s the bug. A three-test list that fits a thousand labelled messages deserves your trust. A forty-test list that fits thirty labelled messages perfectly deserves none. Short lists should be easy to trust, long ones should need more evidence, and nothing should be ruled out forever. And PAC learning asks for one label count for the whole class. There isn’t one.

Can the price of a guarantee depend on the list you ship? Can you learn, in some honest sense, a class whose VC dimension is infinite?

## A mail room with no last feature

Let’s set up the world. Features are numbered in the order the team added them. You know the first four from lesson 1: feature 1 is F (the subject says “FREE”), 2 is L (it has a link), 3 is U (the sender is unknown), 4 is N (sent at night). Then 5 is A (it has an attachment) and 6 is R (a reply in a thread you started). There is no last feature.

So a message is an endless row of bits, \(x = (x_1, x_2, x_3, \dots)\), with \(x_j = 1\) when feature \(j\) is present, and only finitely many bits set. The set \(\mathcal X\) of all messages is infinite, but you could still list them one after another.

A list with \(k\) tests is written \(h = ((j_1, b_1), \dots, (j_k, b_k); b_0)\): each pair is a feature number and a label (1 for junk, 0 for keep), and \(b_0\) is the default. The list in the pull request is \(((3, 1), (1, 0), (2, 1); 0)\).

::: formula
\[ h(x) = \part{cases}{\begin{cases} \part{label}{b_i} & \text{if } i \text{ is the first test with } \part{fires}{x_{j_i} = 1}, \\ \part{default}{b_0} & \text{if no test fires.} \end{cases}} \]

```python
h = [(3, 1), (1, 0), (2, 1)]

def predict(tests, default, x):
    <<cases|for j, b in tests:
        <<fires|if x[j - 1]:>>
            <<label|return b>>
    <<default|return default>>>>

print(predict(h, 0, (1, 1, 0)))
```

```text
0
```

- fires: The test number \(i\) looks at feature \(j_i\) of the message. “\(x_{j_i} = 1\)” says that feature is present. Python counts from 0, hence `x[j - 1]`.
  Here: the message says FREE and has a link, from a known sender. Test 1 asks about the sender, \(x_3 = 0\), and stays quiet.
- label: The first test that fires hands out its own label \(b_i\), and the list is done.
  Here: test 2 asks about FREE, \(x_1 = 1\). It fires with label 0.
- default: If every test stayed quiet, the default answers.
  Here: never reached. The link test below is never even asked.
- cases: The big brace is a case split: top row when its condition holds, bottom row otherwise. In the code, the loop is the top row and the last line is the bottom one.
  Here: the output is 0.
- all: Go down the tests. The first one whose feature is present decides. If none is, the default decides.
  Here: keep.
:::

[[diagram:decision-list]]

Now sort the lists by how big they are. Let \(\mathcal H_n\) be the lists with at most \(n\) tests, each on a different feature among features \(1, \dots, n\). The **size** of a list is the first \(n\) whose \(\mathcal H_n\) holds it. Watch out, it isn’t the length.

**A list’s size is the highest feature number it tests, and at least 1.** (The tests use different features, so a list can never have more tests than that number.) The pull request’s example has size 3. The one-test list “feature 7 present, junk; otherwise keep” has size 7: to pick its one feature you had to reach seven deep into the catalogue. “Everything is junk”, with no tests, has size 1.

Why count the reach and not only the tests? Because the catalogue never ends, and without that limit even the one-test lists would shatter sets of every size. So “longer lists pay more” really means: lists that reach further pay more.

How many lists are in \(\mathcal H_1\)? Either no tests and a default (2 lists), or one test on feature 1 with a label and a default (4 lists). That’s 6. For any \(n\):

::: formula
\[ \part{size}{|\mathcal H_n|} = \part{default}{2} \part{sum}{\sum_{k=0}^{n}} \part{labels}{2^k} \, \part{pick}{\frac{n!}{(n-k)!}} \]

```python
import math

n = 2
<<size|size>> = <<default|2>> * <<sum|sum(<<labels|2**k>> * <<pick|math.perm(n, k)>>
               for k in range(n + 1))>>
print(size)
```

```text
26
```

- pick: With \(k\) tests you choose \(k\) different features in order: \(n\) choices for the first, \(n-1\) for the second, and so on. The \(!\) is the factorial, \(n! = 1 \times 2 \times \cdots \times n\).
  Here: \(n = 2\) gives 1 way with no test, 2 with one test, 2 with two.
- labels: Each of the \(k\) tests says junk or keep.
  Here: times 1, 2 and 4, which makes 1, 4 and 8.
- sum: Add that up over every number of tests, from 0 to \(n\).
  Here: \(1 + 4 + 8 = 13\).
- default: And the default label doubles everything.
  Here: 26.
- size: The bars mean “how many elements”, so this is the number of lists.
  Here: \(|\mathcal H_2| = 26\).
- all: For each number of tests, count the ordered features times the labels, add them all up, and double for the default.
  Here: 26 lists of size at most 2.
:::

It grows fast: 6, 26, 158, 1,266, 12,662 and then 151,946 lists of size at most 6. But each \(\mathcal H_n\) is finite, and it sits inside the next. Your teammate’s class is all of them together,

\[ \mathcal H = \bigcup_{n \in \mathbb N} \mathcal H_n, \]
Tip: Your teammate’s class is every list of every finite size, all the smaller classes poured into one.

where the big cup \(\bigcup\) means “put together everything in any of these sets”, one for each \(n\) in \(\mathbb N = \{1, 2, 3, \dots\}\). **A list is in her class when it has some finite size.**

[[diagram:ladder]]

Shattering \(d\) messages takes at least \(2^d\) different lists, so \(\mathcal H_n\) has VC dimension at most \(\log_2 |\mathcal H_n|\), where \(\log_2\) asks “2 to what power?”. Every rung is finite and learnable. The whole ladder isn’t, and that’s the reviewer’s argument made exact.

**The union has infinite VC dimension.** *Proof.* Fix any \(k\), and let \(e_i\) be the message with only feature \(i\), for \(i = 1, \dots, k\). Take any labels \(y_1, \dots, y_k\). The list \(((1, y_1), \dots, (k, y_k); 0)\) is in \(\mathcal H_k\). On \(e_i\), tests 1 to \(i - 1\) don’t fire and test \(i\) does, so it answers \(y_i\). Every labelling is produced, so \(\mathcal H\) shatters \(k\) messages, for every \(k\). \(\blacksquare\)

::: fold Watch all 32 labellings get fitted, and why one test would be too many
Each of the 32 ways to label \(e_1, \dots, e_5\) gets its own list:

```python
import itertools

def predict(tests, default, x):
    for j, b in tests:
        if x[j - 1]:
            return b
    return default

k = 5
E = [tuple(int(i == j) for i in range(k)) for j in range(k)]
hits = 0
for y in itertools.product((0, 1), repeat=k):
    tests = list(zip(range(1, k + 1), y))
    hits += all(predict(tests, 0, x) == t for x, t in zip(E, y))
print(hits, 2**k)
```

It prints `32 32`.

Why would one-test lists be hopeless without a limit on the feature number? The catalogue is endless and a message may carry many features. So for any \(k\) messages, and any subset of them, there can be a feature that exactly that subset has, and the one test “that feature is present, junk” picks it out. Tying the features to the size keeps every \(\mathcal H_n\) finite.
:::

## Thirty labels, six sizes

Infinite VC dimension sounds final. Let’s see what it looks like on actual mail.

Here is the stream we’ll use all lesson. Each of features 1 to 6 is present with probability 1/2, independently. Features from 7 on happen never to appear, though the learner doesn’t know that. The junk your users mean follows the pull request’s example with two more tests:

\[ f = ((3, 1), (1, 0), (2, 1), (5, 0), (4, 1); 0). \]
Tip: This is the list that defines the true junk here: it asks about five features in order, and the first one that is present decides the label. If none is present, the message is kept.

Unknown sender, junk; “FREE”, keep; link, junk; attachment, keep; sent at night, junk; otherwise keep. And as in [lesson 3](../../03-a-formal-learning-model/3-page/3-page.html), users don’t always agree: 10% of the labels come out flipped.

So the **true risk** \(L_{\mathcal D}(h)\), the chance that \(h\) mislabels the next message of this stream \(\mathcal D\), can’t go below 0.10, and \(f\) reaches it. A list that disagrees with \(f\) on a fraction \(p\) of the mail is wrong with chance 0.1 where they agree and 0.9 where they don’t, which adds up to \(0.1 + 0.8p\). “Everything is junk” disagrees with \(f\) on 22 of the 64 combinations of features 1 to 6, so its true risk is 0.375.

Now your users label \(m = 30\) messages, drawn **i.i.d.** (independently, all from \(\mathcal D\)). For each size cap \(n\), you run **ERM**: search all of \(\mathcal H_n\) for the lists with the smallest **empirical risk** \(L_S(h)\), the fraction of the 30 labelled messages \(S\) that a list gets wrong.

::: guess
As the cap grows from 1 to 6, what happens?

- Both measured and true fall: The measured one can only fall, since each class holds the one before. The true one made no such promise.
- Fit improves, truth levels off: That’s the hope. It needs enough labels to tell good lists from lucky ones.
+ Fit improves, truth gets shaky: Yes. More lists means more chances to look good by accident.
- Neither moves, data is data: The data is the same, but the number of lists competing for it goes from 6 to 151,946.

---

Here is one draw of 30 labels, every list searched.

| cap \(n\) | lists | smallest \(L_S\) | lists tied at it | their true risks |
|---|---|---|---|---|
| 1 | 6 | 0.267 | 2 | 0.375 |
| 2 | 26 | 0.267 | 5 | 0.375 |
| 3 | 158 | 0.167 | 3 | 0.125 to 0.175 |
| 4 | 1,266 | 0.133 | 6 | 0.225 to 0.275 |
| 5 | 12,662 | 0.133 | 127 | 0.100 to 0.425 |
| 6 | 151,946 | 0.133 | 720 | 0.100 to 0.425 |
:::

At cap 3 ERM does fine. At cap 4 it fits the labels better and serves your users worse. At cap 6, **720 lists tie for first place**, and they run from the best possible, 0.100, to 0.425, which is worse than junking everything. Thirty labels can’t tell them apart. That’s lesson 1’s crowd of consistent rules, back on a much bigger stage.

::: /guess

Keep your eye on those ties. That’s where the trouble hides. So how much can labels certify, for one size? [Lesson 4](../../04-uniform-convergence/3-page/3-page.html) answered that for a finite class. **With probability at least \(1 - \delta\), every list in \(\mathcal H_n\) at once has a true risk within a certain distance of its empirical risk.** We’ll call that distance the **gap**. Here \(\delta\) is the chance you allow for the promise to fail, say 0.05.

::: formula
\[ \part{off}{|L_{\mathcal D}(h) - L_S(h)|} \le \part{root}{\sqrt{\part{half}{\frac{\part{log}{\log(\part{top}{2|\mathcal H_n|/\delta})}}{2m}}}} \]

```python
import math

size, delta, m = 158, 0.05, 300
top = <<top|2 * size / delta>>
<<root|gap = math.sqrt(<<half|<<log|math.log(top)>> / (2 * m)>>)>>
print(round(top), round(math.log(top), 3), round(gap, 3))
```

```text
6320 8.751 0.121
```

- top: Twice the number of lists, divided by the failure chance. More lists or more certainty makes it bigger.
  Here: \(\mathcal H_3\) has 158 lists and \(\delta = 0.05\), so 6,320.
- log: The natural logarithm (base \(e \approx 2.718\)) turns that big number into a small one.
  Here: 8.751.
- half: Dividing by \(2m\) shrinks it as labels come in.
  Here: 300 labels, so divide by 600.
- root: The square root puts the result on the same scale as a risk.
  Here: the gap is 0.121.
- off (no code): The left side: how far the score on your labels is from the truth, in either direction.
  Here: at most 0.121 for every one of the 158 lists, unless the draw was one of the unlucky 5%.
- all: No list’s score on the labels is off by more than the gap.
  Here: with 300 labels, size 3 is pinned down to within 0.121.
:::

At 300 labels the gaps for \(n = 1\) to 6 come out as 0.096, 0.108, 0.121, 0.134, 0.148 and 0.161. They grow slowly, only with the logarithm of the class size, but they never stop growing. A promise for the whole union would need the gap for \(n = \infty\), and there’s no such number. That is why the theorem said no.

Before we get you out of this, poke at the bug. The lab below runs the same stream with every list searched.

[[lab]]

## Two sizes share one budget

Slow down here: this is the hard part, and it’s one idea. Get this section and the next two and you have the lesson. Proofs sit in folds and can wait.

Look at the gap again. That \(\delta\) is a **budget**: the total probability you’re allowed for being fooled. Lesson 4 spent all of it on one class. Nothing says you must.

Forget the endless ladder for a moment and keep just two rungs, size 1 (6 lists) and size 3 (158 lists). Split the 0.05 in half. Run lesson 4’s bound on size 1 with a failure chance of 0.025, and on size 3 with the other 0.025. The chance that **either** promise breaks is at most the sum, 0.05. That’s the **union bound**, from [lesson 2](../../02-a-gentle-start/3-page/3-page.html). So both hold at once, on your original budget.

::: pencil
What did size 3 lose by getting only half? Work out its gap at 300 labels with a failure chance of 0.025 instead of 0.05.

:::: answer Check your answer
\(2 \times 158 / 0.025 = 12{,}640\), its logarithm is 9.445, divided by 600 that’s 0.01574, and the square root is **0.125**. It was 0.121. Half the budget cost you less than half a point, because the logarithm barely notices a factor of 2. (Size 1 gets 0.101.)
::::
:::

So splitting is cheap. You can cut a size’s share to a tiny slice and its gap only creeps up. That opens the door to giving *every* size a slice, forever, as long as the slices add up to no more than \(\delta\).

There’s one rule about when you cut them, and it’s easy to get wrong.

::: guess
Your teammate draws 1,000 labels with the whole budget on size 1. She sees that a size-5 list fits them best, moves the whole budget to size 5, and recomputes on the same labels. The bound comes out at 0.183, under the reviewer’s 0.20. Can the reviewer sign?

- Yes, 0.183 is under 0.20: The arithmetic is right. Ask what the 95% was a promise about.
- Yes, if that list’s true risk is low: The reviewer never sees the true risk. A certificate has to stand on the labels alone.
+ No, she picked the shares after seeing the labels: Yes. The share followed the luck of the draw, and no budget covers that.
- No, one size may not take the whole budget: It may. All on one size sums to 1, which is legal if it was decided in advance.

---

The union bound added up the failure chances of promises that were fixed **before the labels arrived**. Had the labels come out differently, she’d have backed a different size. So in effect she used a full budget on every size she might have picked. **The shares are chosen first, then the labels are drawn.**
:::

## A share for every size

Write the share of size \(n\) as \(w(n)\,\delta\), where \(w(n)\) is the fraction of the budget that size \(n\) gets. The function \(w\) is called the **weight function**. It takes a size and returns a number from 0 to 1, and all the weights together must add up to at most 1:

\[ w(1) + w(2) + w(3) + \cdots \le 1. \]
Tip: However many sizes there are, the fractions of the budget you hand out to them can never add up to more than the whole of it.
Formal: \(\sum_{n=1}^{\infty} w(n) \le 1\) with \(0 \le w(n) \le 1\).

With ten sizes you could give each a tenth, no favorites. With infinitely many you can’t: equal positive shares add up to infinity. **You have to lean towards some sizes**, and leaning towards short lists is what you wanted anyway. Two standard choices:

\[ w(n) = \frac{6}{\pi^2 n^2} \qquad \text{and} \qquad w(n) = 2^{-n}. \]
Tip: Two ways to share the budget over all sizes: one shrinks with the square of the size, the other halves at each step, and both add up to exactly 1.

The second halves at every step: 1/2, 1/4, 1/8, and these add to 1. The first shrinks like \(1/n^2\). The odd-looking \(6/\pi^2 \approx 0.608\) is only there to make it add to exactly 1, since \(1 + 1/4 + 1/9 + \cdots\) comes to \(\pi^2/6\) exactly. We’ll use the first. It’s gentler on long lists: the second leaves size 20 less than a millionth.

Now size \(n\) computes its gap with its own share:

::: formula
\[ \part{gap}{\text{gap}_n} = \sqrt{\frac{\log(2|\mathcal H_n| / (\part{share}{\part{w}{w(n)}\,\delta}))}{2m}} \]

```python
import math

n, size, delta, m = 3, 158, 0.05, 300
<<w|w>> = 6 / (math.pi**2 * n**2)
<<share|share = w * delta>>
<<gap|gap>> = math.sqrt(math.log(2 * size / share) / (2 * m))
print(round(w, 4), round(share, 5), round(gap, 4))
```

```text
0.0675 0.00338 0.1381
```

- w: The weight of this size: its fraction of the budget.
  Here: size 3 gets \(0.608 / 9 = 0.0675\).
- share: That fraction of \(\delta\) is the failure chance this size may use.
  Here: \(0.0675 \times 0.05 = 0.0034\), about a fifteenth of the budget.
- gap: The same gap as before, with the share where \(\delta\) used to be. Inside the logarithm that adds \(\log(1/w(n))\).
  Here: 8.751 becomes \(8.751 + 2.70\), and the gap goes from 0.121 to 0.138.
- all: Same bound, smaller failure chance, slightly wider gap.
  Here: 0.138 instead of 0.121.
:::

A fifteenth of the budget, and the gap grew by under two points. A long list has a tiny share, so it pays more, and that extra is the evidence it owes you.

[[diagram:budget]]

## Let the bound choose

Now every list, of every size, has a promise attached, good except on an unlucky draw (chance at most \(\delta\)): **true risk at most empirical risk plus the gap of its size**. Call that sum its **bound**. So ship the list whose bound is smallest. This learner is called **structural risk minimization**, or **SRM**.

Here it is at \(m = 300\) labels, on one draw from our stream. Longer lists fit better, gaps grow, and the sum of the two has a bottom.

[[diagram:srm-curve]]

Sizes 1 and 2 can’t fit the data. Sizes 5 and 6 fit it best, and their wider gaps eat the advantage. **The smallest bound is at size 3, so SRM ships the three-test list** from the pull request. Its true risk is 0.125.

With 1,000 labels the same procedure ships the five-test list \(f\), true risk 0.100, because now the evidence pays for the length. With 30 labels it ships “everything is junk” with a bound of 0.58, which is its way of telling you, honestly, that thirty labels certify almost nothing.

That’s your teammate’s wish, with a guarantee attached. Long lists are allowed. They just have to earn it.

And that answers the opening question. A class is **nonuniformly learnable** when, for each rule in it, some number of labels is enough to do about as well as that rule. The number may be different for different rules. That one concession lets a class with infinite VC dimension be learned.

::: pencil
Your manager asks: “How many labels until the filter is within 0.1 of the best list of any length?” Your learner is nonuniform. Can you give her a number?

:::: answer Check your answer
No. You can give her a number for any list she names. “The best list” is one you only know after learning, and its size is what sets the number.
::::
:::

::: fold The same table in numbers, and the program that prints it
| size \(n\) | \(w(n)\) | best \(L_S\) | gap | bound |
|---|---|---|---|---|
| 1 | 0.6079 | 0.37 | 0.0998 | 0.4698 |
| 2 | 0.152 | 0.37 | 0.1213 | 0.4913 |
| 3 | 0.0675 | 0.1333 | 0.1381 | **0.2714** |
| 4 | 0.038 | 0.1333 | 0.1533 | 0.2866 |
| 5 | 0.0243 | 0.1133 | 0.1676 | 0.2809 |
| 6 | 0.0169 | 0.1133 | 0.1812 | 0.2945 |

```python
import math

def size_H(n):
    return 2 * sum(2**k * math.perm(n, k) for k in range(n + 1))

def w(n):
    return 6 / (math.pi**2 * n**2)

def eps(n, m, delta):
    return math.sqrt(math.log(2 * size_H(n) / delta) / (2 * m))

LS = [0.37, 0.37, 0.1333, 0.1333, 0.1133, 0.1133]
for n, r in enumerate(LS, start=1):
    e = eps(n, 300, w(n) * 0.05)
    print(n, round(w(n), 4), r, round(e, 4), round(r + e, 4))
```

It prints the six rows of the table. The exact empirical risks are 111/300, 40/300 and 34/300, so with 40/300 the size-3 bound is 0.2715.

And the two weight functions side by side, with their sums:

```python
import math

def w_pi(n):
    return 6 / (math.pi**2 * n**2)

def w_two(n):
    return 2.0 ** -n

for n in (1, 2, 3, 6):
    share = w_pi(n) * 0.05
    print(n, round(w_pi(n), 4), w_two(n), round(share, 5))
print(round(sum(w_pi(n) for n in range(1, 10**6)), 6))
print(sum(w_two(n) for n in range(1, 60)))
```

It prints `1 0.6079 0.5 0.0304`, `2 0.152 0.25 0.0076`, `3 0.0675 0.125 0.00338` and `6 0.0169 0.015625 0.00084`, then `0.999999` and `1.0`.
:::

::: talk
**Approximation:** Give me long lists. The longer the list, the closer my best one gets to the truth.

**Estimation:** And the more lists there are, the easier it is to pick a lucky one. Your best one is great. Can you find it with 300 labels?

**Approximation:** So you’d stick to size 1 forever?

**Estimation:** No, then even your best list junks the wrong mail. I want a longer list when the labels can pay for it.

**Approximation:** Who decides?

**Estimation:** The bound. You get the size where what you gain in fit is worth what it costs in gap.
:::

Those are the two halves of the error from [lesson 5](../../05-no-free-lunch/3-page/3-page.html). SRM gives up some **approximation error** (a shorter list than it might use) to keep **estimation error** (a list picked by luck) under a ceiling it can certify.

## Fix the bug

Back to the pull request. The reviewer offers a deal. Lists of any length may ship, if:

- the shipped list has a certificate, an SRM bound at \(\delta = 0.05\), of at most **0.20**;
- the weights are written into the change before the labels are drawn;
- you buy **one batch** of labels, at most **1,000**.

The lab starts with all the budget on size 1 and only 100 labels. Every batch in it is freshly drawn, so nobody has seen it, not even you.

[[lab-act2]]

## Recap

::: recap
- **Nonuniformly learnable:** for each hypothesis \(h\), some number of labels \(m^{\mathrm{NUL}}(\varepsilon, \delta, h)\) makes the learner competitive with \(h\), on every distribution. Agnostic PAC learnable classes are nonuniformly learnable, not the other way round.
- Decision lists of any length are a countable union of learnable classes, one per size, and that’s enough (it’s also necessary, as shown below). Their VC dimension is infinite, so they are not PAC learnable.
- **The SRM bound** splits \(\delta\) with weights that sum to at most 1, fixed before the labels. Every hypothesis gets the gap of its class at that class’s share.
- **SRM** ships the smallest empirical risk plus gap. Longer lists are welcome, and they pay more.
:::

## The next bug

Look what you did. A class with infinite VC dimension, which the fundamental theorem had written off, now yields lists with certificates. Your teammate gets her lists of any length, and the reviewer signs them one honest batch at a time.

Then the help desk asks for the same filter. Its junk is phishing, and the team has just added the newest feature to the catalogue: feature 20, P, the message asks for a password. On the help desk’s mail, junk follows two tests: password, junk; unknown sender, junk; otherwise keep.

SRM, with the signed weights and the 1,500 labels the help desk can afford, finds the right list. The certificate comes back at **0.2381**. The bar is 0.20.

The list tests feature 20, so its size is 20, and SRM prices it like any list in \(\mathcal H_{20}\): about 8.4 septillion of them, a number with 25 digits. Two tests, priced like a septillion lists. Could the budget be shared out list by list, so that a list pays for what it says and not for the company it keeps? That’s the next lesson.

## The same thing, said properly

The story is over and the filter ships. Stay if you want to know exactly what you used, and for which classes it works: three theorems, each with its point in a sentence and its proof folded.

Start with the promise. A PAC guarantee names one number of labels that works against every rival in the class. We relax one thing: the number may depend on the rival. A learner is **competitive** with a list \(h'\), to within \(\varepsilon\), when, except on unlucky draws (chance \(\delta\)), what it returns is at most \(\varepsilon\) worse than \(h'\). Being competitive with “everything is junk” may take far fewer labels than being competitive with \(f\).

**Definition (nonuniform learnability).** A class \(\mathcal H\) is **nonuniformly learnable** if there are a learner \(A\) and a function \(m^{\mathrm{NUL}}_{\mathcal H}: (0,1)^2 \times \mathcal H \to \mathbb N\) such that for every \(\varepsilon, \delta \in (0, 1)\) and every \(h \in \mathcal H\), if \(m \ge m^{\mathrm{NUL}}_{\mathcal H}(\varepsilon, \delta, h)\), then for every distribution \(\mathcal D\), with probability at least \(1 - \delta\) over \(S \sim \mathcal D^m\),

\[ L_{\mathcal D}(A(S)) \le L_{\mathcal D}(h) + \varepsilon. \]
Tip: The filter the learner returns is wrong on fresh mail at most \(\varepsilon\) more often than the particular rival \(h\), except on an unlucky draw.
Formal: Required with probability at least \(1 - \delta\) when \(m \ge m^{\mathrm{NUL}}_{\mathcal H}(\varepsilon, \delta, h)\).

In words: the function \(m^{\mathrm{NUL}}\) (NUL for “nonuniform learnability”) takes the accuracy \(\varepsilon\), the failure chance \(\delta\) **and a hypothesis \(h\)**, and returns a number of labels. With that many, what the learner returns, \(A(S)\), is at most \(\varepsilon\) worse than \(h\). The number may grow with \(h\). It still may not depend on the mail stream \(\mathcal D\). Here \(\mathcal D\) is any distribution over pairs of a message and a label, so labels may be noisy (the **agnostic** setting of lesson 3), and risk counts wrong labels, the 0-1 loss.

The old promise implies the new one. If a class is **agnostic PAC learnable**, the learner gets within \(\varepsilon\) of the best in the class, and the best is never worse than any particular \(h\). So one \(m_{\mathcal H}(\varepsilon, \delta)\) serves as \(m^{\mathrm{NUL}}\) for every \(h\) alike. The converse fails, and decision lists are the proof.

::: fold The agnostic promise again, in symbols
A class \(\mathcal H\) is agnostic PAC learnable if there are a learner \(A\) and a function \(m_{\mathcal H}: (0,1)^2 \to \mathbb N\) such that for every \(\varepsilon, \delta \in (0, 1)\) and every \(\mathcal D\), if \(m \ge m_{\mathcal H}(\varepsilon, \delta)\), then with probability at least \(1 - \delta\) over \(S \sim \mathcal D^m\),

\[ L_{\mathcal D}(A(S)) \le \min_{h' \in \mathcal H} L_{\mathcal D}(h') + \varepsilon. \]
Tip: The filter the learner returns is wrong on fresh mail at most \(\varepsilon\) more often than the best rule in the whole class, except on an unlucky draw.
Formal: Required with probability at least \(1 - \delta\) when \(m \ge m_{\mathcal H}(\varepsilon, \delta)\).

The smallest risk in the class is at most the risk of any one \(h \in \mathcal H\), so the right side is at most \(L_{\mathcal D}(h) + \varepsilon\). That gives \(m^{\mathrm{NUL}}_{\mathcal H}(\varepsilon, \delta, h) = m_{\mathcal H}(\varepsilon, \delta)\).
:::

### The bound holds for every list at once

To state it for any ladder of classes, not only lists, turn lesson 4’s question around. **Uniform convergence** answered “how many labels bring every hypothesis within \(\varepsilon\) of its true risk?” It called that number \(m^{\mathrm{UC}}_{\mathcal H_n}(\varepsilon, \delta)\). Now you ask: with the \(m\) labels I have, how small an \(\varepsilon\) can I certify?

**\(\varepsilon_n(m, \delta)\) is the smallest gap that \(m\) examples can certify for \(\mathcal H_n\) at failure chance \(\delta\).** For three-test lists and 300 labels it’s the 0.121 you already met.

::: fold Uniform convergence again, in symbols
A class \(\mathcal H\) has the **uniform convergence property** if there is a function \(m^{\mathrm{UC}}_{\mathcal H}\) such that for every \(\varepsilon, \delta \in (0, 1)\) and every \(\mathcal D\), any \(m \ge m^{\mathrm{UC}}_{\mathcal H}(\varepsilon, \delta)\) i.i.d. examples make every \(h \in \mathcal H\) satisfy \(|L_S(h) - L_{\mathcal D}(h)| \le \varepsilon\), with probability at least \(1 - \delta\). A finite class has it, with

\[ m^{\mathrm{UC}}_{\mathcal H}(\varepsilon, \delta) \le \Big\lceil \frac{\log(2|\mathcal H|/\delta)}{2\varepsilon^2} \Big\rceil. \]
Tip: For a finite class, this many labels are enough to bring the score of every rule within \(\varepsilon\) of its true risk, except on unlucky draws.
Formal: For the 0-1 loss and i.i.d. examples; unlucky draws have probability at most \(\delta\).

For \(\mathcal H_3\) at \(\varepsilon = \delta = 0.05\) that is 1,751. And the fundamental theorem of lesson 6a says that, for two labels and the 0-1 loss, uniform convergence, agnostic PAC learnability, PAC learnability and a finite VC dimension all go together.
:::

::: fold The gap, defined exactly and searched by a program
::: formula
\[ \part{gap}{\varepsilon_n(m, \delta)} = \part{min}{\min} \part{set}{\{ \varepsilon \in (0, 1) : \part{enough}{m^{\mathrm{UC}}_{\mathcal H_n}(\varepsilon, \delta) \le m} \}} \]

```python
import math

def m_uc(eps, size=158, delta=0.05):
    return math.ceil(math.log(2 * size / delta) / (2 * eps**2))

grid = [i / 10000 for i in range(1, 10000)]
m = 300
ok = <<set|[e for e in grid if <<enough|m_uc(e) <= m>>]>>
<<gap|print(<<min|min(ok)>>)>>
```

```text
0.1208
```

- enough: One yes or no question about one accuracy \(\varepsilon\): do your \(m\) labels suffice for it?
  Here: are 300 labels enough for \(\varepsilon = 0.1\)? No. For 0.15? Yes.
- set: Collect every accuracy between 0 and 1 that gets a yes. The colon reads “such that”. The code tries a grid of steps of 0.0001.
  Here: everything on the grid from 0.1208 up.
- min: Take the smallest of them. (If it is only approached and never reached, read \(\min\) as the largest number below all of them. Nothing here changes.)
  Here: 0.1208.
- gap: That is the gap of \(\mathcal H_n\): \(\varepsilon_n(m, \delta)\).
  Here: the same 0.121 as the square root gave for size 3.
- all: The smallest distance that \(m\) examples can certify for \(\mathcal H_n\). If no \(\varepsilon\) gets a yes (few labels, a tiny share), read it as \(+\infty\): these labels certify nothing.
  Here: 0.121.
:::

:::

Two facts come straight from that definition, and the proofs need nothing else:

1. For every \(m\), \(\delta\) and \(\mathcal D\), with probability at least \(1 - \delta\), every \(h \in \mathcal H_n\) has \(|L_{\mathcal D}(h) - L_S(h)| \le \varepsilon_n(m, \delta)\).
2. If \(m \ge m^{\mathrm{UC}}_{\mathcal H_n}(\varepsilon, \delta)\), then \(\varepsilon_n(m, \delta) \le \varepsilon\).

For a finite class the square-root formula has both properties, so we may use it as \(\varepsilon_n\). If a weight is 0, or if the labels are too few for any \(\varepsilon\), read the gap as \(+\infty\): no promise.

**Split the budget by the weights, and every promise holds at the same time.** That’s the license to look at all the lists, pick one, and still sign.

**Theorem (the SRM bound).** Let \(w: \mathbb N \to [0, 1]\) with \(\sum_{n=1}^{\infty} w(n) \le 1\), and let \(\mathcal H = \bigcup_n \mathcal H_n\) with each \(\mathcal H_n\) having the uniform convergence property. Then for every \(\delta \in (0, 1)\) and every distribution \(\mathcal D\), with probability at least \(1 - \delta\) over \(S \sim \mathcal D^m\), the following holds simultaneously for every \(n \in \mathbb N\) and every \(h \in \mathcal H_n\):

\[ |L_{\mathcal D}(h) - L_S(h)| \le \varepsilon_n(m, w(n) \cdot \delta). \]
Tip: For every list of every size, the score on your labels is off from the true risk by no more than the gap that belongs to its size and that size’s share of the budget, except on an unlucky draw.
Formal: All of these hold together with probability at least \(1 - \delta\).

Consequently, with probability at least \(1 - \delta\),

::: formula
\[ \part{every}{\forall h \in \mathcal H}, \quad \part{true}{L_{\mathcal D}(h)} \le \part{train}{L_S(h)} + \part{min}{\min_{\part{set}{n : h \in \mathcal H_n}}} \part{gap}{\varepsilon_n(m, \part{share}{w(n) \cdot \delta})}. \]

```python
import math

def gap(n, share):
    size = 2 * sum(2**k * math.perm(n, k) for k in range(n + 1))
    return math.sqrt(math.log(2 * size / share) / (2 * 300))

train = 40 / 300
<<share|share = lambda n: 6 / (math.pi**2 * n**2) * 0.05>>
sizes = <<set|range(3, 7)>>
<<gap|gaps = [gap(n, share(n)) for n in sizes]>>
<<min|price = min(gaps)>>
print([round(g, 4) for g in gaps])
print(round(<<train|train>>, 4), round(price, 4))
print(round(train + price, 4), <<true|0.125>> <= train + price)
```

```text
[0.1381, 0.1533, 0.1676, 0.1812]
0.1333 0.1381
0.2715 True
```

- share: The slice of the failure budget that size \(n\) was given before the labels arrived.
  Here: size 3, the pull request’s list, gets \(0.0675 \times 0.05 \approx 0.0034\).
- gap: The price of a class: how far a score on your \(m\) labels can be from the truth, when the class may use only that share.
  Here: \(0.138\) for \(\mathcal H_3\) at 300 labels.
- set: All the sizes whose class contains your list.
  Here: 3, 4, 5 and so on forever. The program tries up to 6, and the gaps only grow.
- min: Every one of those classes offers your list a gap, and you may take the smallest.
  Here: \(0.138\), from the list’s own size.
- train: The list’s score on the labels you have.
  Here: it gets 40 of 300 wrong, \(0.1333\).
- true: Its risk on fresh mail, the number you care about and can’t see.
  Here: \(0.125\).
- every (no code): \(\forall\) reads “for every”: the promise covers all lists at the same time, so you may look at them all and then pick.
  Here: the pull request’s list, and every other list of every size.
- all: Every list is wrong on fresh mail no more often than its score on your labels plus the smallest price among the classes that contain it, for all lists at once, except on an unlucky draw (chance at most \(\delta\)).
  Here: \(0.125 \le 0.1333 + 0.1381\).
:::

The second line is the one you use. The upside-down A, \(\forall\), reads “for every”. A list of size 3 is also in \(\mathcal H_4\), \(\mathcal H_5\) and so on, each class offers it a gap, and it may take the smallest. With weights that never grow with \(n\), like ours, the gaps of our lists grow with \(n\), so the smallest is the one at the list’s own size, \(n(h) = \min\{n : h \in \mathcal H_n\}\). SRM always uses that one.

*The trick:* one bad event per class, each as unlikely as its share, and the union bound over infinitely many of them.

::: fold The proof, and a program that adds up the shares
*Proof.* For each \(n\), let \(B_n\) be the set of training sequences \(S\) on which some \(h \in \mathcal H_n\) has \(|L_{\mathcal D}(h) - L_S(h)| > \varepsilon_n(m, w(n)\delta)\). Those are the bad draws for class \(n\).

::: steps
**Each bad event is unlikely.** Writing \(\mathcal D^m(B)\) for the chance that \(S\) lands in \(B\), fact 1 with failure chance \(w(n)\delta\) says \(\mathcal D^m(B_n) \le w(n)\delta\). When \(w(n) = 0\), \(B_n\) is empty by our convention.
Why: each class was given exactly this share.

**Finitely many at once.** For any \(N\),
\[ \mathcal D^m\Big(\bigcup_{n \le N} B_n\Big) \le \sum_{n \le N} \mathcal D^m(B_n) \le \delta \sum_{n \le N} w(n) \le \delta. \]
Tip: The chance that at least one of the first \(N\) sizes gets a bad draw is at most the sum of their separate chances, and those shares never add up to more than \(\delta\).
Formal: Union bound, then \(\mathcal D^m(B_n) \le w(n)\delta\) and \(\sum_n w(n) \le 1\).
Why: the union bound, then each chance replaced by its share, then shares that never exceed the budget.

**All of them.** The sets \(\bigcup_{n \le N} B_n\) grow with \(N\), and together they make \(\bigcup_n B_n\). So \(\mathcal D^m(\bigcup_n B_n)\) is the limit of their probabilities, which is at most \(\delta\).
Why: probability is continuous along growing events, and a limit of numbers at most \(\delta\) is at most \(\delta\).

**Outside the union, everything holds.** If \(S\) is in no \(B_n\), every \(h\) in every \(\mathcal H_n\) is within \(\varepsilon_n(m, w(n)\delta)\). That happens with probability at least \(1 - \delta\). A hypothesis in several classes gets a valid upper bound from each, so the smallest is valid too. \(\blacksquare\)
Why: that is the first claim, and then the second.
:::

With \(\delta = 0.05\), here is how much of the budget the first 1, 6 and 1,000 classes have been handed:

```python
import math

delta = 0.05
for N in (1, 6, 1000):
    w = sum(6 / (math.pi**2 * n**2) for n in range(1, N + 1))
    print(N, round(delta * w, 4))
```

It prints `1 0.0304`, `6 0.0453` and `1000 0.05`.
:::

In symbols, the learner you just drove is this:

::: formula
\[ \mathrm{SRM}(S) \in \part{argmin}{\operatorname*{argmin}_{h \in \mathcal H}} \Big[ \part{fit}{L_S(h)} + \part{price}{\varepsilon_{n(h)}\big(m, w(n(h)) \cdot \delta\big)} \Big] \]

```python
fit = {1: 0.37, 2: 0.37, 3: 0.1333,
       4: 0.1333, 5: 0.1133, 6: 0.1133}
gap = {1: 0.0998, 2: 0.1213, 3: 0.1381,
       4: 0.1533, 5: 0.1676, 6: 0.1812}
n = <<argmin|min(fit, key=lambda n: <<fit|fit[n]>> + <<price|gap[n]>>)>>
print(n, round(fit[n] + gap[n], 4))
```

```text
3 0.2714
```

- fit: How badly the list does on your labels.
  Here: 0.1333 for the best list of size 3.
- price: The gap for the list’s own size, computed with that size’s share.
  Here: 0.1381.
- argmin: Not the smallest value, but **which** list reaches it. Several may tie, so it’s a set, and \(\in\) says SRM returns one of them. The code compares the best list of each size, which is enough.
  Here: size 3, with bound 0.2714.
- all: Return a list whose fit plus price is as small as possible.
  Here: the three-test list.
:::

### SRM is a nonuniform learner

**Now the payoff: against a list of size \(n\), SRM needs only as many labels as learning size \(n\) with half the accuracy and that size’s share.** Why half? The gap gets paid twice, once to vouch for the list SRM ships and once to vouch for the list it’s competing with.

**Theorem (SRM is a nonuniform learner).** Let \(\mathcal H = \bigcup_n \mathcal H_n\) with each \(\mathcal H_n\) having the uniform convergence property, and let \(w(n) = 6/(\pi^2 n^2)\). Then \(\mathcal H\) is nonuniformly learnable by the SRM rule, with

\[ m^{\mathrm{NUL}}_{\mathcal H}(\varepsilon, \delta, h) \le m^{\mathrm{UC}}_{\mathcal H_{n(h)}}\Big(\frac{\varepsilon}{2}, \frac{6\delta}{(\pi n(h))^2}\Big). \]
Tip: To keep up with a particular list, SRM needs no more labels than it takes to learn that list’s size alone, at half the tolerance and with that size’s share of the budget.
Formal: \(n(h)\) is the smallest \(n\) with \(h \in \mathcal H_n\), and the share is \(w(n(h))\,\delta\).

For the three-test list with \(\varepsilon = 0.1\) and \(\delta = 0.05\), a finite class gives a number you can compute:

::: formula
\[ \part{need}{m} = \part{ceil}{\Big\lceil} \frac{\part{log}{\log\big(2|\mathcal H_n| / \part{share}{(6\delta/(\pi n)^2)}\big)}}{\part{half}{2(\varepsilon/2)^2}} \part{ceil}{\Big\rceil} \]

```python
import math

n, size, eps, delta = 3, 158, 0.1, 0.05
share = <<share|6 * delta / (math.pi * n) ** 2>>
top = <<log|math.log(2 * size / share)>>
<<need|need>> = <<ceil|math.ceil(top / <<half|(2 * (eps / 2) ** 2)>>)>>
print(round(top, 2), need)
```

```text
11.45 2290
```

- share: \(w(n)\,\delta\), written out.
  Here: size 3 gets 0.00338.
- log: The top of the finite-class sample size, with the share as the failure chance.
  Here: \(\log(2 \times 158 / 0.00338) = 11.45\).
- half: Half the accuracy, squared and doubled.
  Here: \(2 \times 0.05^2 = 0.005\).
- ceil: The brackets \(\lceil \cdot \rceil\) round up, since you can’t label part of a message.
  Here: \(11.45 / 0.005\) comes to 2,290 labels.
- need: That many labels are enough.
  Here: with 2,290, SRM is within 0.1 of the three-test list, except with probability 0.05.
- all: Labels for uniform convergence on the list’s own size, at half the accuracy and its share.
  Here: 2,290.
:::

For sizes 1, 3 and 5 (“everything is junk”, the three-test list, \(f\)) the same formula gives 1,196, 2,290 and 3,371 labels. So the number does depend on who you want to compete with.

*The trick:* on one good event the bound holds for every list, so it holds for the one SRM picked and for the one you compare it with.

::: fold The proof, in four steps
*Proof.* Fix \(\varepsilon\), \(\delta\), a hypothesis \(h \in \mathcal H\) to compete with, and a distribution \(\mathcal D\). Let \(m \ge m^{\mathrm{UC}}_{\mathcal H_{n(h)}}(\varepsilon/2, w(n(h))\delta)\), and let \(A\) be the SRM rule. The weights sum to 1, so the SRM bound theorem applies. Let \(G\) be its good event, on which every \(h' \in \mathcal H\) has \(|L_{\mathcal D}(h') - L_S(h')| \le \varepsilon_{n(h')}(m, w(n(h'))\delta)\). It has probability at least \(1 - \delta\). Everything below happens on \(G\).

::: steps
**The list SRM returns.** \(L_{\mathcal D}(A(S)) \le L_S(A(S)) + \varepsilon_{n(A(S))}(m, w(n(A(S)))\delta)\).
Why: the bound holds for every list at once, so also for \(A(S)\), even though it was chosen after looking at \(S\). A promise about one fixed list would say nothing here.

**The choice.** \(L_{\mathcal D}(A(S)) \le L_S(h) + \varepsilon_{n(h)}(m, w(n(h))\delta)\).
Why: SRM minimizes that right-hand side, so its value at \(A(S)\) is at most its value at \(h\).

**Back to the true risk of \(h\).** \(L_{\mathcal D}(A(S)) \le L_{\mathcal D}(h) + 2\,\varepsilon_{n(h)}(m, w(n(h))\delta)\).
Why: on \(G\) the bound also works the other way for \(h\) itself: \(L_S(h) \le L_{\mathcal D}(h) + \varepsilon_{n(h)}\).

**The sample size.** \(L_{\mathcal D}(A(S)) \le L_{\mathcal D}(h) + \varepsilon\). \(\blacksquare\)
Why: \(m\) is large enough for fact 2 to give \(\varepsilon_{n(h)}(m, w(n(h))\delta) \le \varepsilon/2\). The number depends on \(h\) only through \(n(h)\), and not on \(\mathcal D\).
:::
:::

So **every countable union of classes with the uniform convergence property is nonuniformly learnable**. It’s lesson 4’s “uniform convergence is enough”, one level up.

### What not knowing the size costs

Suppose a little bird had told you the right list has size 3. You’d run ERM on \(\mathcal H_3\) with the whole \(\delta\), and our bound would ask for 1,751 labels for the same target. SRM, not knowing, is promised it with 2,290. These are ceilings (SRM often gets there much sooner), and for finite classes the two differ by exactly

::: formula
\[ \part{extra}{\frac{2 \part{log}{\log(\part{inv}{1/w(n)})}}{\part{eps}{\varepsilon^2}}} \]

```python
import math

n, eps = 3, 0.1
inv = <<inv|math.pi**2 * n**2 / 6>>
<<extra|extra>> = 2 * <<log|math.log(inv)>> / <<eps|eps**2>>
print(round(inv, 2), round(extra))
```

```text
14.8 539
```

- inv: One over the weight: how small a fraction of the budget this size got.
  Here: size 3 got about one part in 14.8.
- log: Only its logarithm counts.
  Here: \(\log 14.8 = 2.695\).
- eps: The finer the accuracy you want, the more each unit of that logarithm costs.
  Here: \(\varepsilon^2 = 0.01\).
- extra: The extra in the guarantee.
  Here: 539, which is \(2{,}290 - 1{,}751\).
- all: Not knowing the size adds this much to the guarantee, growing with the log of one over the weight.
  Here: 539 labels, what one piece of prior knowledge takes off the ceiling.
:::

With the weights \(6/(\pi^2 n^2)\) the extra is \(2\log(\pi^2 n^2/6)/\varepsilon^2\): it grows only with the logarithm of the size.

::: fold Where the formula comes from, and three sizes checked
Subtract the two finite-class sample sizes, at accuracy \(\varepsilon/2\), one with the share \(w(n)\delta\) and one with the whole budget:

\[ \frac{\log(2|\mathcal H_n|/(w(n)\delta))}{2(\varepsilon/2)^2} - \frac{\log(2|\mathcal H_n|/\delta)}{2(\varepsilon/2)^2} = \frac{2 \log(1/w(n))}{\varepsilon^2}. \]
Tip: Not knowing the right size in advance costs extra labels, and the cost depends only on how small a share that size was given and on how accurate you want to be.
Formal: Difference of the two finite-class bounds at accuracy \(\varepsilon/2\), before rounding up.

The logarithms differ by \(\log(1/w(n))\), and \(2(\varepsilon/2)^2 = \varepsilon^2/2\).

```python
import math

def size_H(n):
    return 2 * sum(2**k * math.perm(n, k) for k in range(n + 1))

def m_uc(n, eps, delta):
    return math.log(2 * size_H(n) / delta) / (2 * eps**2)

eps, delta = 0.1, 0.05
for n in (3, 5, 20):
    alone = m_uc(n, eps / 2, delta)
    w = 6 / (math.pi**2 * n**2)
    inside = m_uc(n, eps / 2, w * delta)
    print(n, math.ceil(alone), math.ceil(inside))
```

It prints `3 1751 2290`, `5 2628 3371` and `20 12217 13514`. For classes of VC dimension \(n\) in place of finite ones, the same calculation with lesson 6a’s quantitative bound gives a difference of order \(\log(2n)/\varepsilon^2\).
:::

### A countable union, and nothing else

A countable union of learnable classes is enough. Here’s the surprise: it’s also the only way.

**Theorem (characterization).** A class \(\mathcal H\) of binary classifiers is nonuniformly learnable if and only if it is a countable union of agnostic PAC learnable classes.

*The trick* for “only if”: sort the hypotheses by how many labels the learner needs to compete with them. Each pile must have finite VC dimension, or [No Free Lunch](../../05-no-free-lunch/3-page/3-page.html) would beat the learner on it.

::: fold The proof, both directions
*Proof, if.* Suppose \(\mathcal H = \bigcup_n \mathcal H_n\) with each \(\mathcal H_n\) agnostic PAC learnable. By the fundamental theorem each \(\mathcal H_n\) has the uniform convergence property, so SRM learns \(\mathcal H\) nonuniformly.

*Proof, only if.* Suppose \(A\) learns \(\mathcal H\) nonuniformly. For each \(n\), let

\[ \mathcal H_n = \{h \in \mathcal H : m^{\mathrm{NUL}}_{\mathcal H}(1/10, 1/10, h) \le n\}. \]
Tip: Put into one pile all the rules that the learner can keep up with using at most \(n\) examples.
Formal: Keeping up means within \(1/10\), with probability at least \(9/10\).

These are new classes: the hypotheses \(A\) can compete with, to within 1/10 and except with probability 1/10, using at most \(n\) examples. Every \(h\) has some finite \(m^{\mathrm{NUL}}\), so \(\mathcal H = \bigcup_n \mathcal H_n\). (If \(A\) were SRM on our lists, sizes 1 to 6 are the ones our theorem would ask 1,058, 1,628, 2,151, 2,682, 3,232 and 3,802 labels for, so \(\mathcal H_{2000}\) would hold every list of size at most 2, and \(\mathcal H_{4000}\) every list of size at most 6.) By the fundamental theorem it’s enough that each \(\mathcal H_n\) has finite VC dimension. We show it is less than \(2n\).

Suppose not. Then \(\mathcal H_n\) shatters a set \(C\) of \(2n\) messages (a subset of a shattered set is shattered). Lesson 5’s argument says: for any learner that sees \(m\) examples, and any \(C\) of size \(2m\), there is a labelling \(f_i: C \to \{0,1\}\) such that, for the distribution \(\mathcal D_i\) that picks a message of \(C\) uniformly and labels it by \(f_i\),

\[ \mathbb E_{S \sim \mathcal D_i^m}\big[L_{\mathcal D_i}(A(S))\big] \ge 1/4. \]
Tip: There is some way of labelling these messages that leaves the learner's filter wrong at least a quarter of the time, on average over the training sequences it could get.
Formal: No Free Lunch: \(|C| = 2m\), and \(\mathcal D_i\) is uniform on \(C\) with labels \(f_i\).

Here \(\mathbb E\) is the average over all training sequences. In words: some labelling of \(2m\) messages keeps the learner wrong a quarter of the time on average.

Apply it with \(m = n\). Since \(\mathcal H_n\) shatters \(C\), some \(h \in \mathcal H_n\) agrees with \(f_i\) on all of \(C\), so \(L_{\mathcal D_i}(h) = 0\). Since \(h \in \mathcal H_n\), \(n\) examples are enough to compete with it: with probability at least \(9/10\), \(L_{\mathcal D_i}(A(S)) \le 1/10\). Split the average over that event and its complement, and use that a risk is never above 1:

\[ \mathbb E\big[L_{\mathcal D_i}(A(S))\big] \le \tfrac{1}{10} \cdot 1 + 1 \cdot \tfrac{1}{10} = \tfrac{1}{5} < \tfrac{1}{4}. \]
Tip: The average risk is small because the learner nearly always does well, and on the rare bad draws the risk still can’t be more than 1.
Formal: Splits on the event \(L_{\mathcal D_i}(A(S)) \le 1/10\), which has probability at least \(9/10\).

That contradicts No Free Lunch. So the VC dimension of \(\mathcal H_n\) is less than \(2n\), and \(\mathcal H_n\) is agnostic PAC learnable. \(\blacksquare\)

You can watch the quarter happen with a memorizer that guesses keep on anything unseen, 5 examples from 10 messages, and random labellings. It misses about \(0.9^5 \approx 59\%\) of the messages, and half of those are junk:

```python
import random

rng = random.Random(0)
n, trials, total = 5, 20000, 0.0
C = range(2 * n)
for _ in range(trials):
    f = [rng.randint(0, 1) for _ in C]
    seen = {rng.choice(C) for _ in range(n)}
    wrong = sum(f[c] != 0 for c in C if c not in seen)
    total += wrong / len(C)
print(round(total / trials, 4), 1 / 10 * 1 + 1 * 1 / 10)
```

It prints `0.2967 0.2`: the average over random labellings is above 1/4, so some labelling is at least that bad. The 0.2 is the ceiling a nonuniform learner would force, and both can’t be true.
:::

**Decision lists, settled.** Her class is a countable union of finite classes, so it **is** nonuniformly learnable, by SRM. Its VC dimension is infinite, so it is **not** PAC learnable. So nonuniform learnability is a weaker promise than PAC, weak enough to cover her lists. (So do polynomial thresholds on the number line: degree at most \(n\) has VC dimension \(n + 1\), and all degrees together have none that’s finite.)

And not everything fits in the gap. Over an infinite domain, the class of **all** functions to \(\{0, 1\}\) is not a countable union of classes of finite VC dimension (the proof is a diagonal argument we’ll skip), so it isn’t even nonuniformly learnable. Each single function has a trivial learner of its own, but no one learner serves them all.

## Still not tired?

The help desk can wait until tomorrow. Everything below is extra helpings.

### Concept check

Write your answers down first, with your reasons.

**1. Generous weights.** Your teammate proposes \(w(n) = 1/n\): “longer lists are less likely, but nothing is ruled out.” Which step of the SRM bound’s proof breaks, and what does the theorem promise then? Separately she proposes \(w(7) = 0\) and \(w(n) = 6/(\pi^2 n^2)\) for every other \(n\). Is that legal, and what does it do to a list of size 7?

::: fold Check your answer to question 1
The sum \(1 + 1/2 + 1/3 + \cdots\) grows without end, so the step “finitely many at once” can no longer finish with “at most \(\delta\)”. The failure chances may add to more than 1, and the theorem promises nothing.

The second choice is legal: the weights still sum to at most 1. But \(\varepsilon_7(m, 0) = \infty\), so the SRM rule, which prices a list at its own size, never ships a list of size exactly 7. The theorem itself is kinder: that list is also in \(\mathcal H_8\), so it is still certified, at size 8’s price. (The stopping rule for SRM, below, assumes gaps that never shrink, so it would have to skip size 7 rather than stop there.)
:::

**2. Looser constants.** In the “only if” proof (folded under the characterization theorem) the classes were built from \(m^{\mathrm{NUL}}(1/10, 1/10, h)\). Redo the last step with accuracy 1/8 and a failure chance of 1/7. What ceiling on the average risk do you get, does the contradiction still go through, and what must the two numbers satisfy?

::: fold Check your answer to question 2
\(\tfrac18 \cdot 1 + 1 \cdot \tfrac17 = \tfrac{15}{56} \approx 0.268\). That isn’t below 1/4, so nothing contradicts No Free Lunch and the argument fails. In general the ceiling is \(\varepsilon + \delta\), and the argument works when \(\varepsilon + \delta < 1/4\), with the classes \(\mathcal H_n\) defined from that same pair.
:::

### What people get wrong

**“Nonuniformly learnable means PAC learnable, only slower.”** It’s a weaker promise, not a slower version of the same one. PAC tells you before you collect anything how many labels you need. Nonuniform tells you how many you need to compete with a particular \(h\), and you don’t know which \(h\) is best until you’ve learned. So your manager gets no single number for “the best list”, only a number for each list you name. Decision lists of any length are still not PAC learnable.

**“SRM picks the list with the smallest true risk.”** It picks the smallest certified bound. At 30 labels on our stream it ships “everything is junk”, true risk 0.375, while ERM on \(\mathcal H_3\) found lists at 0.125 to 0.175. SRM isn’t being silly: it can’t certify what 30 labels can’t tell apart.

**“Draw again until the certificate passes.”** Each batch has its own 5% chance of being misleading. Keep the one that passed out of five, and the union bound can only promise 75%. It’s lesson 4’s lucky row again. The lab lets you press Reset to learn the dials, but real projects don’t come with that button.

**“Choose the weights to match the data.”** Weights are prior knowledge, fixed before the training sequence is seen. Tune them on the labels and the union bound is void: the bad events \(B_n\) are no longer the ones whose shares you budgeted. Putting all the weight on size 3 is legal if you believed it in advance (and it ships a list with bound 0.1921 at 1,000 labels), but then a size-5 list can never ship, however much data arrives.

### SRM as code

::: fold Pseudocode, a stopping rule, and what it costs
```
SRM(S, δ):
  prior knowledge: H = H_1 ∪ H_2 ∪ ..., each with gap ε_n
                   weights w(1), w(2), ... with Σ w(n) ≤ 1
  return h in argmin over h ∈ H of
         L_S(h) + ε_{n(h)}(m, w(n(h)) · δ)
```

That is an argmin over an infinite class, so we need a way to stop. Suppose the classes are nested and the gap \(g_n = \varepsilon_n(m, w(n)\delta)\) never decreases with \(n\) (true for our lists: \(|\mathcal H_n|\) grows and \(w(n)\) shrinks). Then the SRM minimum equals \(\min_n \big[\min_{h \in \mathcal H_n} L_S(h) + g_n\big]\): for each \(n\), the best empirical risk in \(\mathcal H_n\) plus that class’s gap, then the smallest over \(n\). Indeed, for \(h \in \mathcal H_n\) we have \(n(h) \le n\), so \(L_S(h) + g_{n(h)} \le L_S(h) + g_n\): this is never smaller than the SRM minimum, and choosing \(n = n(h)\) for SRM’s minimizer shows it is never larger. And since \(L_S \ge 0\), once \(g_n\) reaches the best bound found, no larger \(n\) can win.

```
SRM-nested(S, δ):
  best ← +∞
  for n = 1, 2, 3, ...:
    g ← ε_n(m, w(n) · δ)
    if g ≥ best: stop
    h_n ← ERM over H_n on S
    if L_S(h_n) + g < best: best ← L_S(h_n) + g; ship ← h_n
  return ship
```

**Cost.** Brute-force ERM tries every list on every example, and a list of size at most \(n\) takes \(O(n)\) time per message (\(O(\cdot)\): grows at most in proportion to). Up to the stopping size \(N\) that is \(O(mN \sum_{n \le N} |\mathcal H_n|) = O(mN|\mathcal H_N|)\) time, since the last class dominates, and \(O(m + N)\) space if lists are generated one at a time. At 300 labels, stopping at size 6:

```python
m, N, last = 300, 6, 151946
print(m * N * last, 64 * N * last)
```

It prints `273502800 58347264`: about 270 million checks, or 58 million when the 300 messages are grouped into the 64 distinct ones.

On our stream only features 1 to 6 appear, so a longer list behaves on the data like one of size at most 6, with a wider gap, and stopping at 6 is exact. A learner that doesn’t know that has to keep going until the gap alone passes its best bound. How far that is, is a question we’ll come back to at the end of the next lesson, and the answer isn’t pretty.
:::

### Build it yourself

::: fold The starter code and the tasks
Only the standard library. `TRUTH` is there to make labels; your learners mustn’t read it.

```python
import itertools
import math
import random
from collections import Counter

TRUTH = (((3, 1), (1, 0), (2, 1), (5, 0), (4, 1)), 0)

def predict(h, x):
    tests, default = h
    for j, b in tests:
        if x[j - 1]:
            return b
    return default

def draw(m, seed, d=6, noise=0.1):
    rng = random.Random(seed)
    S = []
    for _ in range(m):
        x = tuple(int(rng.random() < 0.5) for _ in range(d))
        y = predict(TRUTH, x)
        if rng.random() < noise:
            y = 1 - y
        S.append((x, y))
    return S

def lists(n): ...
def size_H(n): ...
def eps(n, m, delta): ...
def erm(n, S): ...
def srm(S, delta=0.05, n_max=6): ...
def true_risk(h, d=6, noise=0.1): ...

if __name__ == "__main__":
    assert size_H(3) == 158 and size_H(6) == 151946
    assert sum(1 for _ in lists(3)) == size_H(3)
    bound, n, h = srm(draw(300, 7))
    assert n == 3 and round(bound, 4) == 0.2715
    assert round(true_risk(h), 3) == 0.125
    bound, n, h = srm(draw(1000, 7))
    assert n == 5 and true_risk(h) == 0.1
    print("all asserts pass")
```

1. `lists(n)` generates every list in \(\mathcal H_n\) as `(tests, default)`, with distinct features among `1..n`; `size_H(n)` is the count formula; `eps` is the finite-class gap.
2. `erm(n, S)` returns `(L_S, h)` for a best list in \(\mathcal H_n\). Group identical examples with `Counter` first: there are only 64 distinct messages.
3. `srm` is SRM-nested with \(w(n) = 6/(\pi^2 n^2)\), capped at `n_max`, and returns `(bound, n, h)`.
4. `true_risk` is exact: the share \(p\) of the 64 messages on which `h` and `TRUTH` disagree, then \(0.1 + 0.8p\).
5. Reproduce the 30-label table and the SRM table at 300 labels, including the 720 tied lists at cap 6.

Keep your solution: the next lesson builds on it.
:::

::: fold One solution
Try yours first. These are the six functions; `predict`, `draw`, `TRUTH` and the asserts stay as above.

```python
import itertools
import math
from collections import Counter

def lists(n):
    for k in range(n + 1):
        for feats in itertools.permutations(range(1, n + 1), k):
            for labs in itertools.product((0, 1), repeat=k):
                for default in (0, 1):
                    yield (tuple(zip(feats, labs)), default)

def size_H(n):
    return 2 * sum(2**k * math.perm(n, k) for k in range(n + 1))

def eps(n, m, delta):
    return math.sqrt(math.log(2 * size_H(n) / delta) / (2 * m))

def erm(n, S):
    seen = Counter(S).items()
    wrong, best = len(S) + 1, None
    for h in lists(n):
        w = sum(c for (x, y), c in seen if predict(h, x) != y)
        if w < wrong:
            wrong, best = w, h
    return wrong / len(S), best

def srm(S, delta=0.05, n_max=6):
    best = (float("inf"), None, None)
    for n in range(1, n_max + 1):
        gap = eps(n, len(S), 6 / (math.pi**2 * n**2) * delta)
        if gap >= best[0]:
            break
        LS, h = erm(n, S)
        if LS + gap < best[0]:
            best = (LS + gap, n, h)
    return best

def true_risk(h, d=6, noise=0.1):
    X = list(itertools.product((0, 1), repeat=d))
    off = sum(predict(h, x) != predict(TRUTH, x) for x in X)
    p = off / len(X)
    return noise + (1 - 2 * noise) * p
```

The search over 151,946 lists takes a few seconds in plain Python. `erm` keeps the first best list it meets, and `lists` yields short lists first.
:::
