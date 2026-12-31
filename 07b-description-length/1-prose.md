# Description Length and Occam’s Razor

## Pay for what you say

The help desk wants your filter. Its junk is phishing, and on the help desk’s mail two tests are all it takes:

```
if it asks for a password:     junk
else if the sender is unknown: junk
otherwise:                     keep
```

“Asks for a password” is the newest feature in the catalogue, number 20. You run SRM, the structural risk minimization of lesson 7a, on 1,500 labelled messages, which is all the help desk can afford. And it finds that list. The right one, out of everything it could have picked.

Then the reviewer asks her usual question. “Certified how?” She wants a certificate of at most 0.20: a number that the true risk, the chance of getting the next message wrong, stays under, except in an unlucky 5% of training runs (that’s the confidence \(\delta = 0.05\)). Yours says **0.2381**. Rejected.

So what went wrong? Lesson 7a sorted decision lists by **size**: the number of tests or the highest feature number, whichever is larger. SRM’s certificate for a list is its **empirical risk** \(L_S\), the share of your labelled messages it gets wrong, plus a **gap** that depends on its size. Here are three of the sizes.

| size \(n\) | best \(L_S\) at that size | gap | certificate |
|---|---|---|---|
| 3 | 0.2840 | 0.0618 | 0.3458 |
| 6 | 0.2753 | 0.0810 | 0.3564 |
| 20 | 0.0880 | 0.1501 | **0.2381** |

Look at the last row. The fit is excellent: 132 mistakes in 1,500, even less than the one label in ten that users flip on this stream, on average. The gap is what kills it. Your list uses feature 20, so its size is 20, and about \(8.41 \times 10^{24}\) lists have size 20 or less. That’s 8.4 septillion.

SRM also gave size 20 only a small share of the 5% it may spend on being wrong. Here is the bill that sits under the square root of the gap.

| what you pay for | natural log |
|---|---|
| the crowd | 58.09 |
| the share | 6.49 |
| the budget | 3.00 |
| **total** | **67.57** |

The crowd is \(\log(2 \cdot 8.41 \times 10^{24})\), the share is \(\log(1/w(20))\), and the budget is \(\log(1/\delta)\), the price of being wrong no more than 5% of the time.

Divide by twice the labels, 3,000, take the square root, and out comes the gap: 0.1501.

Your teammate has a fix ready. “I’ve got a pull request. We know it’s size 20. Put the *whole* budget there.”

::: guess
Suppose she could have bet everything on size 20 before seeing a single label. What certificate would the list get?

- Under 0.20, problem solved: The share is only 6.49 of the 67.57. Deleting it can’t do that much.
+ Still over 0.20: Yes. The crowd of 8.4 septillion is still on the bill, and it’s by far the biggest line.
- About 0.09, the fit alone: With a finite number of labels, a gap never vanishes.

---

The bill drops by 6.49, the gap to 0.1427, and the certificate to \(0.088 + 0.1427 = 0.2307\). Still rejected. And no other size can rescue you: the smaller ones can’t fit better than 0.2753, and the bigger ones fit no better than 0.088 with an even bigger crowd to pay for. **On these labels, no way of sharing the budget by size gets to 0.20.**
:::

That’s the bug. Your list says very little: two tests. But SRM charges it for the company it keeps, and its company is a septillion long monsters that happen to be no bigger.

So here’s today’s question. Can a rule pay only for what it says?

::: /guess

::: fold The gap formula, and SRM’s table for every size up to 20
From lesson 7a: \(\mathcal H_n\) is the class of lists of size at most \(n\), and \(w(n)\) is the fraction of the budget \(\delta\) that size \(n\) gets. The signed weights are \(w(n) = 6/(\pi^2 n^2)\).

::: formula
\[ \part{gap}{\varepsilon_n(m, w(n)\delta)} = \part{root}{\sqrt{\part{half}{\frac{\part{log}{\log\big(\part{crowd}{2|\mathcal H_n|}/\part{share}{(w(n)\delta)}\big)}}{2m}}}}. \]

```python
import math

def size_H(n):
    return 2 * sum(2**k * math.perm(n, k) for k in range(n + 1))

n, m, delta = 20, 1500, 0.05
share = <<share|6 / (math.pi**2 * n**2) * delta>>
crowd = <<crowd|2 * size_H(n)>>
log = <<log|math.log(crowd / share)>>
gap = <<root|math.sqrt(<<half|log / (2 * m)>>)>>
print(f"{size_H(n):.3e}", round(log, 2), <<gap|round(gap, 4)>>)
```

```text
8.412e+24 67.57 0.1501
```

- share: The part of your 5% that size \(n\) was given. A smaller share costs more.
  Here: \(w(20)\delta = 0.00152 \cdot 0.05\).
- crowd: \(|\mathcal H_n|\) counts the lists of size at most \(n\). The 2 pays for “too high or too low”.
  Here: twice \(8.41 \times 10^{24}\).
- log: The natural logarithm of crowd over share. It turns huge numbers into modest ones.
  Here: 67.57.
- half: More labels shrink it.
  Here: \(67.57 / 3000 = 0.0225\).
- root: The square root puts it on the same scale as a risk.
  Here: \(\sqrt{0.0225}\).
- gap: The distance SRM adds to the empirical risk.
  Here: 0.1501.
- all: A list’s gap is set by how many lists are its size or smaller, and how small its size’s share is. The list itself never enters.
:::

Now the table, on the same 1,500 labels. “Best \(L_S\)” is the smallest empirical risk among lists of at most that size.

| size \(n\) | best \(L_S\) | gap | certificate |
|---|---|---|---|
| 1 | 0.3087 | 0.0446 | 0.3533 |
| 2 | 0.3087 | 0.0543 | 0.3629 |
| 3 | 0.2840 | 0.0618 | 0.3458 |
| 4 | 0.2820 | 0.0686 | 0.3506 |
| 5 | 0.2767 | 0.0749 | 0.3516 |
| 6 | 0.2753 | 0.0810 | 0.3564 |
| 7 to 19 | 0.2753 | 0.0869 to 0.1458 | 0.3622 to 0.4211 |
| 20 | 0.0880 | 0.1501 | 0.2381 |

Sizes 1 to 19 can’t test feature 20. Without the password test, the best a list can do is a true risk of 0.3: “unknown sender, junk; otherwise keep”, for one, misses the quarter of messages that ask for a password from a known sender. Lists bigger than size 20 fit these messages no better, and their gaps are larger still. With the signed weights, this same stream of labels would first certify 0.20 at about 3,300 labels, more than twice the budget.
:::

::: fold Lesson 7a on one card, and this lesson’s two mail streams
- A **decision list** \(h = ((j_1, b_1), \dots, (j_k, b_k); b_0)\) is a chain of tests, each on a different feature, read from the top: at the first test whose feature \(j_i\) is present, answer \(b_i\) (1 is junk, 0 is keep). If no test fires, the default \(b_0\) answers. The help desk list is \(((20, 1), (3, 1); 0)\).
- Features 1 to 6 are F (“FREE”), L (a link), U (unknown sender), N (sent at night), A (an attachment) and R (a reply). Features 7 to 19 never show up in the help desk’s mail.
- The **size** \(n(h)\) is the larger of the number of tests and the highest feature number, at least 1. There are \(|\mathcal H_n| = 2\sum_{k=0}^{n} 2^k\, n!/(n-k)!\) lists of size at most \(n\): 158 for \(n = 3\), 151,946 for \(n = 6\).
- The **help desk’s stream**: features 1 to 6 and 20 are each present with probability 1/2, independently. Labels follow the help desk list, with each one flipped with probability 0.1.
- The **main inbox’s stream** is built the same way with features 1 to 6 only, and its labels follow \(f = ((3, 1), (1, 0), (2, 1), (5, 0), (4, 1); 0)\).
- On both, a list that disagrees with the truth on a fraction \(p\) of messages has true risk \(L_{\mathcal D}(h) = 0.1 + 0.8p\). **ERM** returns a list with the smallest empirical risk in its class. True risk splits into **approximation error** (the best in the class) plus **estimation error** (how far you fall short of it).
- **Hoeffding’s inequality** (lesson 4): the average of \(m\) independent numbers between 0 and 1 rarely strays far from its mean. **Union bound**: the chance that at least one bad event happens is at most the sum of their chances.
- A **weight function** gives each size a fraction \(w(n)\) of \(\delta\), with \(\sum_n w(n) \le 1\). **The SRM bound**: with probability at least \(1 - \delta\), every list has \(L_{\mathcal D}(h) \le L_S(h) + \varepsilon_{n(h)}(m, w(n(h))\delta)\). **SRM** ships a list with the smallest right-hand side. On the main inbox that is a three-test list at 300 labels (certificate 0.2715) and \(f\) at 1,000 (0.1938).
- A class is **agnostic PAC learnable** (lesson 3) when one number of labels, fixed before any data, brings the learner within \(\varepsilon\) of the best in the class with probability at least \(1 - \delta\), on every distribution. It has **uniform convergence** (lesson 4) when enough labels put every hypothesis within \(\varepsilon\) of its true risk at once. The fundamental theorem (lesson 6a) says that for yes/no labels both hold exactly when the VC dimension is finite.
- It is **nonuniformly learnable** (lesson 7a) when the number of labels may also depend on the hypothesis \(h\) you compete with, never on the distribution. SRM learns every countable union of uniform-convergence classes this way.
:::

## Forget sizes: price each list

SRM shares the budget among *classes*, one per size. Why stop there? Give every single list its own share.

That’s allowed. All the lists can be written in one long line, \(h_1, h_2, \dots\), and each one is then a tiny class of its own, with one member. Its share of the budget is \(w(h)\delta\), where \(w(h)\) is its weight, and all the weights together add up to at most 1.

And a class of one is the easiest class there is. No union bound, no crowd: Hoeffding alone says that one fixed list’s score on \(m\) labels is off by more than \(\varepsilon\) with chance at most \(2e^{-2m\varepsilon^2}\). At \(m = 300\) and \(\varepsilon = 0.1\), that’s under 0.005.

So the “crowd” line vanishes from the bill. All that’s left is the list’s own weight and the confidence you asked for. A big weight is a cheap list, a tiny weight an expensive one.

Lovely. Now who picks a weight for each of infinitely many lists?

## Write it down in bits

Here is a trick that picks them all at once: write every list down as a string of 0s and 1s, and charge each list for the length of its string.

You need a way to write a list so that a program can read it back. Start with a feature number. Write it in binary, and put one `0` in front for every digit after the first.

| feature | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| written | `1` | `010` | `011` | `00100` | `00101` |
| bits | 1 | 3 | 3 | 5 | 5 |

The zeros tell the reader how long the number is: count them, then read one more digit than that. No comma needed.

Now a whole list, test by test. A `1` means “a test follows”, then comes the feature, then the label bit (1 for junk, 0 for keep). At the end, a `0` means “no more tests”, then comes the default. Two lists, written by hand:

- “Everything is junk” has no tests: `0`, then default `1`. It’s `01`, **2 bits**.
- “Unknown sender, junk; otherwise keep” is `1` `011` `1`, then `0` `0`. It’s `1011100`, **7 bits**.

::: pencil
Your turn. Write the help desk list in bits: password (feature 20) → junk, unknown sender → junk, otherwise keep. How long is it?

:::: answer Check your answer
Feature 20 is `10100` in binary, five digits, so it gets four zeros in front: `000010100`. The list is `1` `000010100` `1`, then `1` `011` `1`, then `0` `0`: `100001010011011100`, **18 bits**. Half of them go on naming feature 20.
::::
:::

A way of writing hypotheses like this one has a name.

**Definition (description language).** A **description language** for \(\mathcal H\) is a function \(d: \mathcal H \to \{0,1\}^*\) that gives each hypothesis \(h\) a string \(d(h)\) of 0s and 1s, its description. The length of that string is the **description length** of \(h\), written \(|h|\). The language is **prefix-free** if, for every two different \(h, h'\), \(d(h)\) is not a prefix of \(d(h')\).

The star in \(\{0,1\}^*\) means strings of any length. Prefix-free is what you just saw at work: no description is the beginning of another one, so a reader always knows where one ends. Ours has it. Each flag says whether a test follows, each feature number announces its own length, and after the final `0` there is exactly one bit left.

```python
def gamma(j):
    b = bin(j)[2:]
    return "0" * (len(b) - 1) + b

def code(tests, default):
    out = ""
    for j, b in tests:
        out += "1" + gamma(j) + str(b)
    return out + "0" + str(default)

print(code([], 1), code([(3, 1)], 0))
f = [(3, 1), (1, 0), (2, 1),
     (5, 0), (4, 1)]
print(len(code(f[:3], 0)),
      len(code(f, 0)))
```

It prints `01 1011100`, then `15 29`: the three-test list of lesson 7a takes 15 bits, and the five-test list \(f\) takes 29.

## Each extra bit costs half

Now the weight. **A list described in \(|h|\) bits gets the weight \(2^{-|h|}\).** One half per bit. “Everything is junk” gets \(1/4\), the 7-bit list gets \(1/128\).

But weights must add up to at most 1, or you’re handing out more budget than you have. Do these? Try a small prefix-free set first: `0`, `10`, `110`, `111`. That’s \(\frac12 + \frac14 + \frac18 + \frac18 = 1\). Exactly the whole budget, and you can’t shorten any word without making it the beginning of another. It’s no accident.

**Lemma (Kraft inequality).** If \(S \subseteq \{0, 1\}^*\) is a prefix-free set of strings, then

::: formula
\[ \part{sum}{\sum_{\sigma \in S}} \part{weight}{\frac{1}{2^{\part{len}{|\sigma|}}}} \part{cap}{{} \le 1}. \]

```python
S = ["0", "10", "110", "111"]
lengths = [<<len|len(s)>> for s in S]
weights = [<<weight|1 / 2**n>> for n in lengths]
total = <<sum|sum(weights)>>
<<cap|print(total, total <= 1)>>
```

```text
1.0 True
```

- len: \(|\sigma|\) (sigma) is the length of one string.
  Here: 1, 2, 3 and 3.
- weight: Halve once for every symbol.
  Here: 0.5, 0.25, 0.125, 0.125.
- sum: Add the weights of all the strings in the set.
  Here: 1.0.
- cap: A prefix-free set never goes over.
  Here: it lands right on 1.
- all: In a prefix-free code, the weights add up to at most 1.
:::

(Here \(S\) is a set of strings, not your training sequence.)

The trick of the proof is to toss coins and see which string they spell. Take a 7-bit string: the first seven tosses spell exactly that with chance \(1/128\). And because the code is prefix-free, one run of tosses can’t match two different codewords. Chances of things that can’t happen together add up, and a chance is never over 1.

[[diagram:kraft-tree]]

Drop “prefix-free” and it breaks at once. In `0`, `01`, `1`, the word `0` begins `01`, and the sum is \(\frac12 + \frac14 + \frac12 = 1.25\).

::: fold The full proof, and what the picture means
*Proof.* Start with a finite \(S\), and let \(L\) be the length of its longest string. Toss a fair coin \(L\) times, with faces 0 and 1. For each \(\sigma \in S\), let \(E_\sigma\) be the event “the first \(|\sigma|\) tosses spell out \(\sigma\)”.

::: steps
**One string.** \(\mathbb P[E_\sigma] = 2^{-|\sigma|}\).
Why: the tosses are independent, and each matches its symbol with probability 1/2.

**Never two at once.** For two different \(\sigma, \sigma' \in S\), the events \(E_\sigma\) and \(E_{\sigma'}\) can’t both happen.
Why: if they did, both strings would be beginnings of the same toss sequence, so the shorter one would be a prefix of the longer one (or they would be equal). Prefix-freeness forbids that.

**Add up.** \(\sum_{\sigma \in S} 2^{-|\sigma|} = \mathbb P\big[\bigcup_{\sigma \in S} E_\sigma\big] \le 1\).
Why: probabilities of disjoint events add, and no probability is over 1.

**Infinite \(S\).** Every finite subset of \(S\) is prefix-free too, so every partial sum of the series is at most 1, and so is the series. \(\blacksquare\)
Why: a series of positive terms is the limit of its partial sums.
:::

The picture: read the tosses as the binary digits of a number between 0 and 1. The sequences that start with \(\sigma\) then fill a stretch of that line of width \(2^{-|\sigma|}\): `0` owns the first half, `10` the stretch from 0.5 to 0.75. Prefix-free words own stretches that never overlap, inside a line of length 1.
:::

::: fold Check it on the list code: is any budget left on the floor?
Take every list with at most two tests over features 1 to 8, each test on a different feature.

```python
import itertools

def gamma(j):
    b = bin(j)[2:]
    return "0" * (len(b) - 1) + b

def code(tests, default):
    body = "".join("1" + gamma(j) + str(b) for j, b in tests)
    return body + "0" + str(default)

C = [code(list(zip(js, bs)), d)
     for k in range(3)
     for js in itertools.permutations(range(1, 9), k)
     for bs in itertools.product((0, 1), repeat=k)
     for d in (0, 1)]
clash = any(a != b and b.startswith(a) for a in C for b in C)
print(len(C), clash, sum(2 ** -len(c) for c in C))
```

It prints `482 False 0.782470703125`: no codeword is the beginning of another, and the sum is about 0.78. Allow more features and more tests and it creeps up, but only to about 0.87. So yes, there’s budget on the floor!

Where did it go? Into strings such as “if U, junk; if U, keep”, which test a feature twice. They spell no list, so their share sits unused. Count those strings too and the sum is exactly 1, in three sums.

**Feature numbers.** A number with \(k + 1\) binary digits costs \(2k + 1\) bits, and there are \(2^k\) such numbers (1 alone, then 2 and 3, then 4 to 7). So each group adds \(2^k / 2^{2k+1} = 1/2^{k+1}\), and \(\frac12 + \frac14 + \frac18 + \cdots = 1\). In symbols, with \(\lfloor x \rfloor\) meaning “round \(x\) down”, feature \(j\) costs \(2\lfloor \log_2 j \rfloor + 1\) bits, and \(\sum_j 2^{-(2\lfloor \log_2 j \rfloor + 1)} = 1\).

**One test.** A flag bit, a feature number and a label bit, with two labels to choose from: \(2 \cdot \frac12 \cdot \frac12 \cdot 1 = \frac12\). The end (a flag and a default bit) adds up to \(2 \cdot \frac14 = \frac12\) too.

**Every length.** Strings with \(k\) tests add \((\frac12)^k \cdot \frac12\), and \(\sum_{k \ge 0} (\frac12)^k \cdot \frac12 = 1\).

```python
import math

feature = sum(2.0 ** -(2 * math.floor(math.log2(j)) + 1)
              for j in range(1, 2**20))
one_test = 2 * feature * 0.25
total = sum(one_test**k * 0.5 for k in range(200))
print(round(feature, 6), round(one_test, 6), round(total, 6))
```

It prints `0.999999 0.5 0.999999`. Nothing is wasted by the *strings*. The waste is only the ones no list uses, and it’s harmless: Kraft asks for at most 1.
:::

::: questions
**Every list has its own string anyway. Why insist on prefix-free?** Because without it the weights can add up to more than 1, and then the shares you hand out add up to more than your 5%. The certificate would promise something you haven’t paid for.
:::

So any prefix-free description language gives you the weights, all of them at once.

## The certificate, by the bit

Put the pieces together: one list, its own share \(2^{-|h|}\delta\), Hoeffding for that list, and a union bound over all the lists.

Try it on lesson 7a’s mail, which we’ll call the **main inbox** to tell it from the help desk’s. There, junk follows a five-test list called \(f\).

**Theorem (the MDL bound).** Let \(\mathcal H\) be a hypothesis class and \(d: \mathcal H \to \{0, 1\}^*\) a prefix-free description language for it. Then for every sample size \(m\), every \(\delta \in (0, 1)\) and every distribution \(\mathcal D\), with probability at least \(1 - \delta\) over \(S \sim \mathcal D^m\), for all \(h \in \mathcal H\),

::: formula
\[ \part{true}{L_{\mathcal D}(h)} \le \part{fit}{L_S(h)} + \part{root}{\sqrt{\part{half}{\frac{\part{bits}{|h|} + \part{budget}{\log(2/\delta)}}{2m}}}}. \]

```python
import math

LS, bits = 0.17, 7
m, delta = 100, 0.05
budget = <<budget|math.log(2 / delta)>>
top = <<bits|bits>> + budget
gap = <<root|math.sqrt(<<half|top / (2 * m)>>)>>
<<true|print(round(<<fit|LS>> + gap, 4))>>
```

```text
0.4012
```

- bits: The description length of this one list.
  Here: 7, for “unknown sender, junk” on the main inbox.
- budget: The price of the confidence you want. It doesn’t depend on the list.
  Here: \(\log 40 = 3.689\).
- half: More labels make every bit cheaper.
  Here: \(10.689 / 200\), with 100 labels.
- root: The gap.
  Here: 0.231.
- fit: The share of your labels the list gets wrong.
  Here: 0.17.
- true: What you’re after. Except on an unlucky draw of labels, it is at most fit plus gap.
  Here: at most 0.4012.
- all: Except on an unlucky 5% of draws, every list’s true risk is at most its fit plus a gap, and more bits mean a bigger gap.
:::

Read what’s *not* there. No class size, no other lists. **Your list pays for its own bits.**

Sharp eyes will object that a share of \(2^{-|h|}\) costs \(|h|\) times \(\log 2\), about 0.69 a bit, so 18 bits should cost 12.5. They do! The theorem rounds up to 18 to keep the formula clean, and a ceiling may always be rounded up. And the “budget” that cost 3.00 in the size bill is now \(\log(2/\delta) = 3.69\): the extra \(\log 2\) is Hoeffding’s “too high or too low”, which used to hide inside the crowd.

And \(\mathcal H\) can be enormous. The bound covers all its lists at the same time, so you may look at the labels, pick any list, and still sign.

::: fold The proof: it’s SRM with one list per class
*Proof.* Different hypotheses get different descriptions (a string is a prefix of itself, so equal descriptions would break prefix-freeness). So \(\{d(h) : h \in \mathcal H\}\) is a prefix-free set, and Kraft gives \(\sum_h 2^{-|h|} \le 1\). It also makes \(\mathcal H\) countable, since there are only countably many strings.

::: steps
**One list per class.** Write \(\mathcal H\) as \(h_1, h_2, \dots\), take \(\mathcal H_n = \{h_n\}\) and \(w(n) = 2^{-|h_n|}\).
Why: these weights add to at most 1, which is all SRM asks of them.

**Each class has uniform convergence.** A list’s mistakes on \(x_1, \dots, x_m\) are \(\mathbb 1[h(x_i) \ne y_i]\) (1 for a mistake, 0 otherwise), i.i.d. numbers in \([0, 1]\) with mean \(L_{\mathcal D}(h)\). So \(\mathbb P[|L_S(h) - L_{\mathcal D}(h)| > \varepsilon] \le 2e^{-2m\varepsilon^2}\), and its gap is \(\varepsilon_n(m, \delta) = \sqrt{\log(2/\delta)/(2m)}\).
Why: Hoeffding’s inequality, solved for \(\varepsilon\).

**Apply the SRM bound.** With probability at least \(1 - \delta\), every \(h\) has \(L_{\mathcal D}(h) \le L_S(h) + \sqrt{(\log(2^{|h|}) + \log(2/\delta))/(2m)}\).
Why: the SRM bound theorem of lesson 7a, with share \(w(n)\delta\). Dividing \(2/\delta\) by \(2^{-|h|}\) adds \(\log(2^{|h|}) = \log(1/w(n))\) to the logarithm.

**Round up.** \(\log(2^{|h|}) = |h| \log 2 \le |h|\). \(\blacksquare\)
Why: \(\log 2 \approx 0.693\), and a larger numerator only loosens the bound.
:::

With any weights you like, not only ones from codes, as long as they are positive, add up to at most 1 and were chosen before the labels, the third step reads: with probability at least \(1 - \delta\), every \(h\) has \(L_{\mathcal D}(h) \le L_S(h) + \sqrt{(-\log w(h) + \log(2/\delta))/(2m)}\), and SRM with one list per class returns

\[ \operatorname*{argmin}_{h \in \mathcal H} \bigg[ L_S(h) + \sqrt{\frac{-\log w(h) + \log(2/\delta)}{2m}} \bigg]. \]
Tip: Pick the rule with the lowest total of two things: how often it is wrong on your labels, and a price that is higher the smaller its weight is.
Formal: Needs \(w(h) > 0\), \(\sum_h w(h) \le 1\), and weights chosen before the labels.

A weight is at most 1, so \(-\log w(h)\) is a cost that is never negative, and the smaller the weight, the bigger the cost. For the 7-bit list it is \(\log 128 = 4.852\). The theorem rounds that up to 7, which is why this version gives 0.3767 where the theorem says 0.4012.

```python
import math

cost = -math.log(2.0 ** -7)
top = cost + math.log(2 / 0.05)
print(round(cost, 3), round(0.17 + math.sqrt(top / 200), 4))
```

It prints `4.852 0.3767`.
:::

The bound suggests its own learner: ship whatever has the smallest right-hand side. That’s the **minimum description length** rule, **MDL**.

Below, four lists meet the same 100 labels from the main inbox: “everything is junk”, “unknown sender, junk”, the three-test list and \(f\). Each is written as its codeword, next to its share of mistakes.

::: formula
\[ \part{mdl}{\mathrm{MDL}(S)} \in \part{argmin}{\operatorname*{argmin}_{h \in \mathcal H}} \bigg[ \part{fit}{L_S(h)} + \part{gap}{\sqrt{\frac{\part{bits}{|h|} + \log(2/\delta)}{2m}}} \bigg]. \]

```python
import math

m, delta = 100, 0.05
f = ("101111101010"
     "11001010100100100")
seen = {"01": 0.35,      # all junk
        "1011100": 0.17, # U: junk
        "101111101010100": 0.12,
        f: 0.11}

def bracket(h):
    top = <<bits|len(h)>>
    top += math.log(2 / delta)
    fit = <<fit|seen[h]>>
    <<gap|gap = math.sqrt(top / (2 * m))>>
    return fit + gap

for h in seen:
    value = round(bracket(h), 4)
    print(len(h), value)
best = <<argmin|min(seen, key=bracket)>>
<<mdl|print(best)>>
```

```text
2 0.5187
7 0.4012
15 0.4257
29 0.5143
1011100
```

- bits: The length of the list’s own codeword.
  Here: four candidates of 2, 7, 15 and 29 bits, each written as its codeword.
- fit: Its empirical risk on the labels.
  Here: 100 labels from the main inbox. Longer lists fit better: 0.35, 0.17, 0.12, 0.11.
- gap: Longer lists also pay more.
  Here: past 7 bits, the price grows faster than the fit improves.
- argmin: Not the smallest value, but the list that reaches it. There may be ties, so it’s a set.
  Here: the program tries four lists. MDL searches all of \(\mathcal H\).
- mdl: MDL returns one of the winners.
  Here: `1011100`, “unknown sender, junk”.
- all: Ship a list whose fit plus price for its bits is smallest.
:::

Give it more labels and it buys longer lists. On the main inbox it ships 2 bits at 30 labels (“everything is junk”), 7 bits at 100, the 15-bit three-test list at 300 and at 1,000, and the 29-bit \(f\) at 3,000.

And the language doesn’t have to be about lists. Take every filter you could write in some programming language, and describe each program by its source file in bits, with that file’s length written in front like a feature number. That’s prefix-free too. So the MDL bound covers every program you could ever write.

## Two price tags

Time to see what a list costs, by size and by bits. You need no labels for this: both prices can be read off before a single message arrives.

[[lab]]

::: fold What you should have found
Neither price is better everywhere. The help desk list is short to say but sits in a huge size class, so bits win by a mile. The list \(f\) has a small size and a long description, so size wins.

[[diagram:two-prices]]
:::

## Occam’s razor, and its catch

Look at the MDL bound again. Two lists fit your labels equally well, and the shorter one gets the better certificate. In words: **when two lists fit equally well, the one that takes fewer bits to say earns the stronger promise.**

That is **Occam’s razor**, named after William of Ockham, a fourteenth-century English logician. And here it isn’t a matter of taste: the longer the description, the more labels a list needs before its small empirical risk means a small true risk.

Your teammate and the reviewer have thoughts.

::: talk
**Teammate:** Great, short is true. So I’ll write a language where the list that fits my labels best is five bits long.

**Reviewer:** When will you write it?

**Teammate:** After the run, obviously. How else would I know which list?

**Reviewer:** Then your weights depend on the labels. The proof hands out the shares first and looks at the data second.

**Teammate:** Fine. So which language is the *right* one? Some list takes 5 bits in mine and 4,000 in yours.

**Reviewer:** Either is allowed. Just pick it before you look.
:::

The reviewer is right, and that’s the whole idea. **Description length is a property of the language, not of the list.** What makes a certificate honest is that the language, and so every list’s weight, was fixed before the training sequence was drawn.

Think of the simplest case. Commit to one hypothesis before seeing any data, however strange it is, and Hoeffding gives you \(L_{\mathcal D}(h) \le L_S(h) + \sqrt{\log(2/\delta)/(2m)}\). A description language hedges: a little of your 5% on every list, a lot on the short ones. Any split is legal, provided the money is down before the labels arrive. That advance bet is what lesson 1 called your bias, the knowledge you bring before the data.

[[diagram:commit-order]]

## Fix the bug

Back to the help desk, with the reviewer’s deal in writing:

- the shipped list needs a certificate of at most **0.20**, at \(\delta = 0.05\);
- the plan (how the budget is shared, and how many labels) is written down **before** any labels are drawn;
- a batch of labels may have at most 1,500 messages, and every message costs money.

The help desk wants the cheapest plan that clears the bar on at least 9 batches in 10. You won’t get to aim at one lucky batch: every draw in the lab is a fresh one.

[[lab-act2]]

## What you can do now

::: recap
- A description language is prefix-free when no description is the beginning of another. Then the weights \(2^{-|h|}\) add up to at most 1 (Kraft).
- So every list gets its own certificate, \(L_S(h) + \sqrt{(|h| + \log(2/\delta))/(2m)}\), and MDL ships the list whose certificate is smallest.
- The language must be written before the labels. Short is not “true” by itself.
- Sizes and bits are two different bets. The help desk list is cheap in bits, \(f\) is cheap by size.
:::

## The next bug

The reviewer signs the help desk’s change. Both filters now ship with certificates, and your teammate is very pleased with her 18 bits.

Then operations runs the main filter on the real mail stream, with hundreds of features in use, and the training job never finishes.

Of course it doesn’t. To be sure it has found the best list, SRM can’t stop until a size is so big that its gap alone is as bad as the best certificate so far. With 1,000 labels on the main inbox, that means searching lists up to size 21: about \(3.5 \times 10^{26}\) of them. MDL has the same problem, out to codes of 95 bits. A thousand labels are plenty for the statistics. The computing is hopeless.

So far you’ve only asked how many examples a learner needs. When is learning hard because of the *time*, not the data?

## Still not tired?

Operations can wait until morning. Everything below is extra helpings, in any order.

### Concept check

Write something down before you peek. A wrong answer with a reason beats a right one without.

**1. Break Kraft.** Which sentence of the proof (it’s in the fold under “Each extra bit costs half”) uses prefix-freeness? For the code `0`, `01`, `1`, name two of its events that overlap. And suppose the list code dropped its end flag, so a list is written as its tests followed by the default bit. Find two lists whose codes now clash.

::: fold Check your answer to question 1
The step “Never two at once”: two events could only both happen if one string were a prefix of the other. For `0`, `01`, `1`, the events for `0` and `01` both happen when the tosses start 01, and the sum is 1.25. Without the end flag, “everything is junk” is `1`, and any list that starts with a test also starts with `1`, for instance \(((1, 0); 0)\), which would be `1100`.
:::

**2. A short list against a better one.** On 300 labels, one list has 15 bits and empirical risk 0.12, and another has 29 bits and empirical risk 0.10. Which does MDL prefer at \(\delta = 0.05\), and by how much? If both empirical risks stay put, what is the smallest \(m\) at which MDL switches to the 29-bit list?

::: fold Check your answer to question 2
\(\log 40 = 3.689\). The 15-bit list scores \(0.12 + \sqrt{18.689/600} = 0.2965\), the 29-bit list \(0.10 + \sqrt{32.689/600} = 0.3334\). MDL takes the short one, by 0.037. The longer list wins once \(\sqrt{32.689/(2m)} - \sqrt{18.689/(2m)} < 0.02\), which first happens at \(m = 2{,}431\).
:::

### The search, and when it may stop

::: fold SRM and MDL as pseudocode, the stopping rule and its cost
```
SRM(S, δ):
  prior knowledge: H = H_1 ∪ H_2 ∪ ..., each with gap ε_n
                   weights w(1), w(2), ... with Σ w(n) ≤ 1
  return h in argmin over h ∈ H of
         L_S(h) + ε_{n(h)}(m, w(n(h)) · δ)

MDL(S, δ):
  prior knowledge: H countable, described by a prefix-free
                   language, |h| the length of d(h)
  return h in argmin over h ∈ H of
         L_S(h) + sqrt((|h| + log(2/δ)) / (2m))
```

Both take an argmin over an infinite class, so both need a way to stop. Lesson 7a stopped SRM with **SRM-nested**: when the classes are nested and the gap \(g_n = \varepsilon_n(m, w(n)\delta)\) doesn’t decrease with \(n\), run ERM in \(\mathcal H_1\), then in \(\mathcal H_2\), and so on, and stop as soon as \(g_n\) alone reaches the best bound so far. An empirical risk is never below 0, so from then on no larger size can win. MDL stops the same way, going through the hypotheses in order of length.

```
MDL-ordered(S, δ):
  best ← +∞
  for ℓ = 1, 2, 3, ...:
    g ← sqrt((ℓ + log(2/δ)) / (2m))
    if g ≥ best: stop
    for each h with |h| = ℓ:
      if L_S(h) + g < best: best ← L_S(h) + g; ship ← h
  return ship
```

**Cost.** There are at most \(2^\ell\) strings of length \(\ell\), so searching up to length \(\ell^*\) looks at fewer than \(2^{\ell^* + 1}\) codewords. Each is decoded and tried on \(m\) messages in \(O(\ell^*)\) time per message, so the search takes \(O(m \ell^* 2^{\ell^*})\) time (\(O(\cdot)\) means “grows at most in proportion to”). The longest length dominates. SRM-nested has the same shape, \(O(m N |\mathcal H_N|)\) up to the stopping size \(N\).

Lesson 7a could stop SRM at size 6 on the main inbox, because only features 1 to 6 ever appear there, so larger sizes behave the same on the data. A learner on the real stream can’t know that. How far must the stopping rule go when it doesn’t?

```python
import math

def size_H(n):
    return 2 * sum(2**k * math.perm(n, k) for k in range(n + 1))

def eps(n, m, delta):
    share = 6 / (math.pi**2 * n**2) * delta
    return math.sqrt(math.log(2 * size_H(n) / share) / (2 * m))

for m, best in ((300, 0.2715), (1000, 0.1938), (3000, 0.151)):
    n = 1
    while eps(n, m, 0.05) < best:
        n += 1
    print(m, n - 1, f"{size_H(n - 1):.2e}")
```

The loop stops at the first size whose gap alone is too big, so the last size searched is the one before. It prints `300 13 1.68e+14`, `1000 21 3.53e+26` and `3000 36 8.43e+52`. MDL is no better. At 1,000 labels its best bound on the main inbox is 0.2227, so it can’t stop before a length \(\ell\) with \(\ell \ge 2m \cdot 0.2227^2 - \log 40\).

```python
import math

m, best = 1000, 0.2227
ell = 2 * m * best**2 - math.log(40)
top = math.ceil(ell) - 1
print(round(ell, 1), top, f"{2.0 ** (top + 1):.2e}")
```

It prints `95.5 95 7.92e+28`: every code of up to 95 bits.
:::

### A weaker kind of learning

There is an even weaker promise than the one in lesson 7a, and your lesson 1 memorizer keeps it. Seriously.

::: fold Consistency, and why the memorizer passes
A warning about a name clash. In lesson 1, a *hypothesis* was consistent when it agreed with every example. Here **consistency** is a property of a *learning rule*, borrowed from statistics, and has nothing to do with that.

In words: given enough labels, a consistent rule gets within \(\varepsilon\) of any hypothesis you name, but “enough” may depend on the mail stream itself.

**Definition (consistency).** Let \(Z\) be a domain set, \(\mathcal P\) a set of probability distributions over \(Z\), and \(\mathcal H\) a hypothesis class. A learning rule \(A\) is **consistent** with respect to \(\mathcal H\) and \(\mathcal P\) if there is a function \(m^{\mathrm{CON}}_{\mathcal H}: (0,1)^2 \times \mathcal H \times \mathcal P \to \mathbb N\) such that for every \(\varepsilon, \delta \in (0, 1)\), every \(h \in \mathcal H\) and every \(\mathcal D \in \mathcal P\), if \(m \ge m^{\mathrm{CON}}_{\mathcal H}(\varepsilon, \delta, h, \mathcal D)\) then with probability at least \(1 - \delta\) over \(S \sim \mathcal D^m\), \(L_{\mathcal D}(A(S)) \le L_{\mathcal D}(h) + \varepsilon\). If \(\mathcal P\) is the set of all distributions, \(A\) is **universally consistent** with respect to \(\mathcal H\).

Here \(Z\) is the set of message and label pairs, \(\mathcal X \times \{0,1\}\). The only change from nonuniform learnability is the extra \(\times \mathcal P\): the sample size may read the distribution too. So a nonuniform learner for \(\mathcal H\) is universally consistent for it (let \(m^{\mathrm{CON}}\) ignore \(\mathcal D\)).

The converse fails. Let **Memorize** return, on a message \(x\), the majority label among the copies of \(x\) in the training sequence, and a fixed default label if \(x\) never appeared. Over any countable domain with a finite label set, Memorize is universally consistent for the class of all classifiers. Yet over an infinite domain that class isn’t even nonuniformly learnable, as lesson 7a showed. So consistency is strictly weaker, and lesson 1’s cautionary tale meets it.

Why does Memorize get there in the end? Take the noise-free case first. It can only err on messages it has never seen, so its true risk is at most the probability of the unseen ones, the **missing mass**. Its average is

::: formula
\[ \part{mean}{\mathbb E_{S}\Big[\sum_{x} \mathcal D(x)\, \mathbb 1[x \notin S]\Big]} = \part{sum}{\sum_x} \part{prob}{\mathcal D(x)} \part{missed}{\big(\part{once}{1 - \mathcal D(x)}\big)^{m}}. \]

```python
def missing(p, m):
    missed = [<<missed|<<once|(1 - q)>>**m>> for q in p]
    return <<sum|sum>>(<<prob|q>> * x for q, x in zip(p, missed))

geometric = [2.0 ** -x for x in range(1, 200)]
<<mean|print(round(missing(geometric, 10), 4))>>
```

```text
0.1312
```

- once: The chance one draw is not message \(x\).
  Here: \(1/2\) for the commonest message, which arrives half the time.
- missed: Missed on all \(m\) draws, which are independent.
  Here: \((1/2)^{10}\), about one in a thousand.
- prob: Weigh by how often the message arrives.
  Here: \(0.5 \times 0.5^{10} = 0.0005\). Message 4, at \(1/16\), adds 0.033.
- sum: Add up over every message.
  Here: messages 1 to 199 of a stream where message \(x\) has probability \(2^{-x}\).
- mean: The expected missing mass. \(\mathbb 1[x \notin S]\) is 1 when \(x\) is not among the training messages. The average of a sum is the sum of the averages, and the average of that indicator is the chance of missing \(x\).
  Here: 0.1312 after 10 labels.
- all: Unseen mail weighs, on average, each message’s probability times its chance of being missed \(m\) times in a row.
:::

On a countable domain this average goes to 0 as \(m\) grows: set aside finitely many messages that carry all but 0.01 of the probability. The rest add at most 0.01 whatever \(m\) is, and each of the finitely many terms left vanishes. But *how fast* depends entirely on \(\mathcal D\).

The definition asks for more than an average: “with probability at least \(1 - \delta\)”. That’s a short step. A risk is never negative, so if its average is tiny, it is rarely large (Markov’s inequality: \(\mathbb P[\text{risk} > \varepsilon] \le \text{average}/\varepsilon\)).

Noisy labels need one more thought. Compare Memorize with the Bayes optimal predictor of lesson 3, which no classifier beats. A message among those finitely many gets labelled again and again, so its majority vote settles on the most likely label (where two labels tie for most likely, either one is as good). The rest weigh at most 0.01. So the average of Memorize’s excess over the Bayes risk goes to 0. That excess is never negative either, so Markov finishes the job.

```python
def missing(p, m):
    return sum(q * (1 - q) ** m for q in p)

geometric = [2.0 ** -x for x in range(1, 200)]
for m in (10, 100, 1000):
    g = round(missing(geometric, m), 4)
    print(m, g, round((1 - 1e-6) ** m, 4))
```

It prints `10 0.1312 1.0`, `100 0.0143 0.9999` and `1000 0.0014 0.999`. The last column is a stream of a million equally likely messages: after 1,000 labels, Memorize has seen almost nothing. Consistency promises that every stream is conquered eventually, and never says when.

**Why doesn’t this break No-Free-Lunch?** Lesson 5 proved that no learner learns all classifiers over an infinite domain. Look at the order of the choices. No-Free-Lunch says: for every learner and every \(m\), there is a distribution and a labelling on which the learner, given \(m\) examples, is likely to fail. Consistency says: for every distribution and labelling, there is an \(m\), depending on both, beyond which Memorize is likely to succeed. One fixes \(m\) first and then picks a bad world. The other fixes the world first and then picks \(m\).

[[diagram:quantifiers]]
:::

::: fold Which of the three kinds of learning do you want?
Three promises are on the table. PAC names one number of labels for every hypothesis and distribution. Nonuniform lets it depend on the hypothesis, and consistency on the distribution too. Put each to work at the help desk.

**The filter flopped. Now what?** With a PAC learner you can bound the estimation error, so whatever is left over is the class’s fault: get a better class. With a nonuniform learner you go back to your weights. A consistent one just shrugs. More labels? How many? It can’t say.

**Can I sign for this filter today?** With PAC or nonuniform learning, yes: empirical risk plus a term you can compute. Consistency offers no such term. (Held-out labels, a validation set, can always estimate the risk, and that comes later on.)

**How many labels should the help desk budget for?** Only PAC names a number in advance for matching the best in the class, and that best may still be poor. The other two would need to know the best hypothesis, and consistency the mail stream too.

**Where does what I know go?** PAC: into the class, learned by ERM (and No-Free-Lunch says something has to go somewhere). Nonuniform: into weights, learned by SRM. That’s handy for **model selection**: with caps of 6 ERM overfits (lesson 7a’s 30-label table), with caps of 1 it underfits, and SRM lets the data choose, for a little extra estimation error. The price is that you no longer know in advance how many labels you need. Consistency has nowhere to put it. Memorize knows nothing.

**Isn’t a consistent learner safer, since it gets down to the Bayes risk in the end?** “In the end” may be longer than your mail lasts. And you can bolt consistency onto anything: over a countable domain with a finite label set, run a nonuniform learner, asking for more confidence as the labels pile up, and keep its answer only if its bound is below a threshold that shrinks to 0. (Let the failure chance shrink slowly enough that the bound still can.) Otherwise fall back to Memorize. The result is consistent for every classifier.
:::

### What people get wrong

**“Shorter descriptions are truer.”** “Shorter in which language?”

**“I’ll pick the language that makes my winner short.”** “Then pick it before the labels, or the union bound covers shares you never handed out.”

**“MDL is always better than SRM.”** On the help desk it is. On the main inbox at 1,000 labels, SRM with the signed weights certifies \(f\) at 0.1938, while MDL’s best certificate is 0.2227, for the three-test list: \(f\)’s 29 bits cost more than its share of size 5.

### Build it yourself

::: fold The challenge: MDL in the standard library
Start from your solution to lesson 7a’s build-it: `predict`, `draw`, `lists` and `true_risk` carry over unchanged.

```python
import itertools
import math
import random
from collections import Counter

TRUTH = (((3, 1), (1, 0), (2, 1), (5, 0), (4, 1)), 0)
HELP = (((20, 1), (3, 1)), 0)

def predict(h, x): ...
def draw(m, seed, d=6, noise=0.1): ...
def lists(n): ...
def true_risk(h, d=6, noise=0.1): ...
def code_len(h): ...
def mdl(S, delta=0.05, n_max=6): ...

if __name__ == "__main__":
    assert code_len(TRUTH) == 29 and code_len(HELP) == 18
    assert sum(2.0 ** -code_len(h) for h in lists(4)) <= 1
    value, h = mdl(draw(100, 7))
    assert code_len(h) == 7 and round(value, 4) == 0.4012
    value, h = mdl(draw(1000, 7))
    assert code_len(h) == 15 and round(value, 4) == 0.2227
    assert round(true_risk(h), 3) == 0.125
    print("all asserts pass")
```

1. `code_len` is the description length of the list code from “Write it down in bits”.
2. `mdl` searches all lists over features 1 to `n_max` and returns `(value, h)`. That is exact on this stream: a test on a later feature never fires, so it only adds bits.
3. Reproduce MDL’s staircase on the main inbox: 2 bits at 30 labels, 7 at 100, 15 at 300 and 1,000, and 29 at 3,000.
4. Harder: the help desk. Draw features 1 to 6 and then feature 20, in that order, from one generator, label by `HELP`, and search the lists on those seven features. Brute force is slow, with over two million lists, so share prefixes: recurse over the tests, carrying along the messages on which no test has fired yet. With seed 7 and 1,500 labels, MDL should ship an 18-bit list.
:::

::: fold One solution, and the help desk search
Try your own first. A solved assert feels much better than a copied one.

```python
import itertools
import math
import random

TRUTH = (((3, 1), (1, 0), (2, 1), (5, 0), (4, 1)), 0)

def predict(h, x):
    tests, default = h
    for j, b in tests:
        if x[j - 1]:
            return b
    return default

def draw(m, seed, d=6, noise=0.1):
    rng, S = random.Random(seed), []
    for _ in range(m):
        x = tuple(int(rng.random() < 0.5) for _ in range(d))
        flip = rng.random() < noise
        S.append((x, predict(TRUTH, x) ^ int(flip)))
    return S

def lists(n):
    for k in range(n + 1):
        for feats in itertools.permutations(range(1, n + 1), k):
            for labels in itertools.product((0, 1), repeat=k):
                for default in (0, 1):
                    yield tuple(zip(feats, labels)), default

def true_risk(h, d=6, noise=0.1):
    X = list(itertools.product((0, 1), repeat=d))
    off = sum(predict(h, x) != predict(TRUTH, x) for x in X)
    p = off / len(X)
    return noise + (1 - 2 * noise) * p

def code_len(h):
    tests, _ = h
    return sum(2 + 2 * j.bit_length() - 1 for j, b in tests) + 2

def mdl(S, delta=0.05, n_max=6):
    counts = {}
    for x, y in S:
        counts.setdefault(x, [0, 0])[y] += 1
    best = (math.inf, None)
    for h in lists(n_max):
        wrong = sum(c[1 - predict(h, x)]
                    for x, c in counts.items())
        top = code_len(h) + math.log(2 / delta)
        gap = math.sqrt(top / (2 * len(S)))
        value = wrong / len(S) + gap
        if value < best[0]:
            best = (value, h)
    return best

for m in (30, 100, 300, 1000, 3000):
    value, h = mdl(draw(m, 7))
    print(m, code_len(h), round(value, 4))
```

It prints `30 2 0.5746`, `100 7 0.4012`, `300 15 0.3098`, `1000 15 0.2227` and `3000 29 0.1718`: the staircase of bits.

For the help desk, carry along only the messages that no test has caught yet. Each new test settles the ones it fires on, once and for all.

```python
import math
import random

def help_desk(m, seed):
    rng, S = random.Random(seed), []
    for _ in range(m):
        x = {j: rng.random() < 0.5
             for j in (1, 2, 3, 4, 5, 6, 20)}
        y = int(x[20] or x[3])
        S.append((x, y ^ int(rng.random() < 0.1)))
    return S

def mdl_help(S, delta=0.05):
    best = (math.inf, 0, None)

    def search(left, tests, used, wrong, bits):
        nonlocal best
        junk = sum(y for x, y in left)
        for default, miss in ((0, junk), (1, len(left) - junk)):
            top = bits + 2 + math.log(2 / delta)
            fit = (wrong + miss) / len(S)
            value = fit + math.sqrt(top / (2 * len(S)))
            if value < best[0]:
                best = (value, bits + 2, (tests, default))
        for j in (20, 1, 2, 3, 4, 5, 6):
            if j in used:
                continue
            fired = [(x, y) for x, y in left if x[j]]
            rest = [(x, y) for x, y in left if not x[j]]
            ones = sum(y for x, y in fired)
            for b in (0, 1):
                miss = ones if b == 0 else len(fired) - ones
                search(rest, tests + ((j, b),), used | {j},
                       wrong + miss,
                       bits + 2 * j.bit_length() + 1)

    search(S, (), frozenset(), 0, 0)
    return best

print(mdl_help(help_desk(1500, 7)))
```

It prints `(0.17302721026062567, 18, (((20, 1), (3, 1)), 0))`: the 18-bit help desk list, certified at 0.1730.
:::
