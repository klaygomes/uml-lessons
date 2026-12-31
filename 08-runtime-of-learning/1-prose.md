# The Runtime of Learning

## The job that never finishes

The filter from last time had everything: your teammate’s decision lists (chains of yes/no tests, each on one feature), priced by their size, and a certificate the reviewer signed. On Friday afternoon the operations team started the same training job on the real mail stream, where hundreds of features are in use.

On Monday it’s still running. Operations asks one polite question: “Should we wait?”

[Lesson 7b](../../07b-description-length/3-page/3-page.html) already did the sum, so let’s watch the job work. It uses structural risk minimization, SRM, which tries short lists first and longer ones after. At each size it runs ERM (keep the list with the fewest mistakes on the examples) and gives the winner a score: its share of mistakes plus a penalty for its size. The penalty is the **gap**, a ceiling on how far empirical and true risk differ at that size, good except with a small chance.

The job may stop only when the penalty alone is as bad as the best score it has found. With 1,000 labels that happens no earlier than size 22. It can stop there without searching it, so it has to get through every list up to size 21 first, about \(3.5 \times 10^{26}\) of them.

::: guess
Operations has a machine that does a billion checks a second, one check being one list on one message. There are 1,000 labelled messages. When does the job get through size 21?

- By Friday, if nobody touches it: A billion a second sounds like plenty. Count the lists first.
- Some time next year: Just getting through size 12 takes most of a season, and each size after it multiplies the work by more than twenty.
- In a few thousand years: Still far too hopeful.
+ Not in ten trillion years: Yes. About eleven trillion years.

---

Here are the days needed to finish every size up to \(n\). Size 10 is done in under four hours. Size 11 takes a long weekend. Size 21, the last one before the job is allowed to stop, needs \(4.19 \times 10^{15}\) days.

| \(n\) | lists of size at most \(n\) | days to finish |
|---|---|---|
| 10 | \(1.23 \times 10^{10}\) | 0.149 |
| 11 | \(2.7 \times 10^{11}\) | 3.27 |
| 12 | \(6.47 \times 10^{12}\) | 78.1 |
| 21 | \(3.53 \times 10^{26}\) | \(4.19 \times 10^{15}\) |

So tell operations: no, don’t wait.
:::

::: fold Where the numbers come from: counting decision lists
This is lesson 7a’s count, read from the inside out.

::: formula
\[ \part{size}{|\mathcal H_n|} = \part{default}{2} \part{sum}{\sum_{k=0}^{n}} \part{labels}{2^k} \, \part{order}{\frac{n!}{(n-k)!}} \]

```python
import math
n = 2
total = <<sum|sum(<<labels|2 ** k>> * <<order|math.perm(n, k)>> for k in range(n + 1))>>
print(<<size|<<default|2>> * total>>)
```

```text
26
```

- order: The number of ways to pick \(k\) different features in order: \(n\) choices for the first test, \(n - 1\) for the second, and so on. The exclamation mark is the factorial, \(n! = 1 \times 2 \times \dots \times n\).
  Here: with two features, 1 way for no test, 2 for one test, 2 for two.
- labels: Each of the \(k\) tests answers junk or keep when its feature is present.
  Here: 1, 2 and 4.
- sum: Add up the lists of every length \(k\), from 0 to \(n\).
  Here: \(1 + 4 + 8 = 13\).
- default: The label at the end of the list, when no test fires: two choices.
  Here: \(2 \times 13 = 26\).
- size: The bars mean “how many”: the number of lists in the class.
  Here: 26.
- all: Over every length, the ways to order the tests times the ways to label them, doubled for the default.
:::

And this is the cost table. The job finishes every size up to \(n\), checking each list on each of the 1,000 messages.

```python
import math
def size_H(n):
    return 2 * sum(2**k * math.perm(n, k) for k in range(n + 1))
m, rate, day = 1000, 1e9, 24 * 3600
for n in (10, 11, 12, 21):
    evals = m * sum(size_H(k) for k in range(1, n + 1))
    print(n, f"{size_H(n):.3g}", f"{evals / rate / day:.3g}")
```

It prints `10 1.23e+10 0.149`, `11 2.7e+11 3.27`, `12 6.47e+12 78.1` and `21 3.53e+26 4.19e+15`: the size, the number of lists, and the days.
:::

Now look at which number is the problem. It isn’t the labels: a thousand are enough, and [lesson 7a’s](../../07a-nonuniform-learnability/3-page/3-page.html) guarantee says so. Each extra size adds only a little to the gap, while the lists to check multiply by twenty or more.

Since lesson 2 you’ve been asking how many examples learning needs. Nobody asked **how long it takes to use them**. So let’s ask. Which problems can be learned quickly, which can’t, and is there anything you can do about the second kind?

## Two prices for every class

Every hypothesis class comes with two price tags.

- The **sample complexity**: how many examples the learner needs before its promise holds. You’ve been paying this one in labels.
- The **computational complexity**: how much work it takes to turn those examples into a hypothesis, and then to use it. This one you pay in time.

### Count steps, not seconds

A stopwatch is no good: a faster machine gives a smaller number for the same program. So we count **operations**, the basic steps of a machine, and ask how the count *grows* as the problem gets bigger. We write \(O(n^3)\), read “big O of n cubed”, for “at most a fixed multiple of \(n^3\), once \(n\) is large”. A faster machine changes the multiple. It never changes the \(n^3\).

The line that matters runs between **polynomial** growth, like \(n^3\) or \(5n^2 + n\), and exponential growth, like \(2^n\). A task is called **feasible**, or efficiently computable, when some algorithm does it in time \(O(p(n))\) for a polynomial \(p\). Why draw the line there? Double \(n\) from 10 to 20 and watch.

```python
n = 10
print((2 * n) ** 3 // n ** 3,
      2 ** (2 * n) // 2 ** n)
```

It prints `8 1024`. The polynomial gets 8 times more expensive. The exponential gets 1,024 times more expensive, and it’ll do that again for the next ten.

::: fold Big O read slowly, with merge sort counting its own work
When we say merge sort sorts \(n\) items in time \(O(n \log n)\), we mean this: on any machine that implements an accepted abstract model of computation, there are constants \(c\) and \(n_0\), which may depend on the machine, such that for every \(n > n_0\), sorting any \(n\) items takes at most \(c \, n \log n\) seconds.

- \(c\) is what a particular machine brings: large on a slow one, small on a fast one.
- \(n_0\) is where the promise starts: it only has to hold for inputs larger than that, because small inputs are cheap anyway.
- “Every \(n > n_0\)” and “any \(n\) items” mean every large size, in its worst arrangement.

```python
import math, random
def sort(a, count):
    if len(a) < 2:
        return a
    half = len(a) // 2
    left, right = sort(a[:half], count), sort(a[half:], count)
    out = []
    while left and right:
        count[0] += 1
        side = left if left[0] <= right[0] else right
        out.append(side.pop(0))
    return out + left + right
for n in (8, 1000, 10000):
    count = [0]
    sort(random.Random(0).sample(range(n), n), count)
    print(n, count[0], round(n * math.log2(n)))
```

It prints `8 15 24`, `1000 8709 9966` and `10000 120501 132877`: the size, the comparisons made, and \(n \log_2 n\). The count never passes the bound.
:::

### Grows with what?

For sorting, \(n\) is the length of the list. For learning, the tempting answer is \(m\), the number of training examples. It’s the wrong one. Once a learner has as many examples as its promise needs, it can throw the rest away. More data never makes learning harder, so a learner shouldn’t get a bigger time budget just because you handed it more of it.

Instead, runtime is measured against what makes the *problem* harder: the accuracy \(\varepsilon\) you ask for (the extra true risk you tolerate above the best in the class), the confidence \(\delta\) (the chance you allow the promise to break), the number of features, and the size of the class. To watch something grow, you line up a **sequence of problems**: the mail room with 2 features, then 3, then 4, with \(\varepsilon\) and \(\delta\) held still. Or the features held still and \(\varepsilon = 1/2, 1/3, \dots\)

### A learner that cheats

Here’s a learner that trains in constant time, on any class, on any amount of data. It doesn’t look at the data at all. It hands you a small program that stores the examples, and every time a new message arrives, *that program* runs ERM and applies the winner.

Training: instant. Every message in production: a full search. Nothing was saved, only moved. This is the **lazy learner**, and one rule stops it: whatever budget you claim for training, the hypothesis you return has to label a new message within that budget too. Claim “constant time” and every prediction must take constant time. No hiding the work inside the output.

[[diagram:lazy]]

Put it together and you have the definition. A learner solves a task in time \(O(f)\) when, whatever distribution the mail comes from and whatever \(\varepsilon\) and \(\delta\) you ask for:

- it **trains** in at most a constant times \(f(\varepsilon, \delta)\) operations;
- its hypothesis **labels** a message in at most as many;
- with probability at least \(1 - \delta\), that hypothesis is **within \(\varepsilon\)** of the best in the class.

Along a sequence of problems, a learner is **efficient** when one constant serves every \(n\) and the runtime is a polynomial in \(n\), \(1/\varepsilon\) and \(1/\delta\). “One constant” looks like fine print. It isn’t: let each \(n\) bring its own, and the constant for the \(n\)-th problem could quietly be \(2^n\). Trying every rule would then count as efficient, and the word would mean nothing.

One consequence is free. Reading an example takes at least one step, so a fast learner can only read polynomially many of them. Efficient learning implies a polynomial sample complexity. The other direction almost certainly fails (nobody can prove it outright), and that’s the story of this lesson.

::: fold The exact definition of runtime and efficiency, with a small case in Python
A learning task is a triple \((\mathcal Z, \mathcal H, \ell)\): \(\mathcal Z\) is the set of possible examples (here, a message with its label), \(\mathcal H\) the benchmark class, and \(\ell(h, z)\) the loss of \(h\) on example \(z\) (1 for a mistake, 0 otherwise, for the filter). Examples are i.i.d. from an unknown \(\mathcal D\), and \(L_{\mathcal D}(h)\) is the true risk.

**Definition (the runtime of a learner).**

1. Let \(f : (0,1)^2 \to \mathbb N\) be a function, \((\mathcal Z, \mathcal H, \ell)\) a learning task and \(A\) a learning algorithm. We say \(A\) **solves the learning task in time** \(O(f)\) if there is a constant \(c\) such that for every distribution \(\mathcal D\) over \(\mathcal Z\) and every \(\varepsilon, \delta \in (0, 1)\), when \(A\) has access to examples drawn i.i.d. from \(\mathcal D\):
   - \(A\) stops after at most \(c f(\varepsilon, \delta)\) operations;
   - the hypothesis \(h_A\) it returns can predict the label of a new example in at most \(c f(\varepsilon, \delta)\) operations;
   - with probability at least \(1 - \delta\) over the examples \(A\) receives, \(L_{\mathcal D}(h_A) \le \min_{h' \in \mathcal H} L_{\mathcal D}(h') + \varepsilon\).
2. Let \((\mathcal Z_n, \mathcal H_n, \ell_n)_{n=1}^\infty\) be a sequence of learning tasks, and \(A\) an algorithm designed for tasks of this form. Given \(g : \mathbb N \times (0,1)^2 \to \mathbb N\), we say the **runtime** of \(A\) with respect to the sequence is \(O(g)\) if there is one constant \(c\), the same for every \(n\), such that for every \(n\), \(A\) solves task \(n\) as in part 1 with \(f(\varepsilon, \delta) = g(n, \varepsilon, \delta)\) and that constant \(c\).

We call \(A\) **efficient** with respect to the sequence if its runtime is \(O(p(n, 1/\varepsilon, 1/\delta))\) for some polynomial \(p\).

Reading it: \(f\) takes an \(\varepsilon\) and a \(\delta\) and returns a count of operations, the budget. The constant \(c\) belongs to the machine and is the same for every \(\varepsilon\) and \(\delta\). \(h_A\) is the hypothesis \(A\) returns. We count operations of an abstract machine, such as a Turing machine (over the reals, when the inputs are real numbers). In part 2, \(n = 1, 2, 3, \dots\) numbers the tasks, \(g\) is a budget that may also depend on \(n\), and the constant may not. The third bullet is lesson 3’s agnostic PAC promise.

A small case. Take the 82 conjunctions over the four features FLUN (ANDs of features or their negations, coming up below), and suppose the best of them has true risk 0. The budget in this program is the work of checking all 82 rules on as many examples as lesson 2’s bound asks for, and three candidate hypotheses face the third bullet.

```python
import math
size = 82
def f(eps, delta):
    m = math.ceil(math.log(size / delta) / eps)
    return size * m
c = 1
risks = {"h1": 0.0, "h2": 0.125, "h3": 0.25}
best = min(risks.values())
for eps in (0.05, 0.2):
    ok = [h for h, r in risks.items() if r <= best + eps]
    print(eps, c * f(eps, 0.01), ok)
```

It prints `0.05 14842 ['h1']` and `0.2 3772 ['h1', 'h2']`: a looser \(\varepsilon\) buys a smaller budget and a wider set of acceptable answers.
:::

### Same class size, two very different bills

Lessons 2 and 4 gave the examples a finite class needs: about \(\log(|\mathcal H|/\delta)/\varepsilon\) when some rule is never wrong, with \(\varepsilon^2\) below when none is. The **logarithm** of the class size. A learner that simply tries every rule pays for the **size itself**. If the \(n\)-th class holds \(n\) rules, both bills are small. If it holds \(2^n\), the labels grow gently and the search explodes.

[[diagram:two-clocks]]

That’s what happened on Monday: few examples needed, far too many rules to try.

::: fold The two bills in numbers
\(m_{\mathcal H}(\varepsilon, \delta)\) is the number of examples that is enough for \(\mathcal H\). If checking one rule on one example takes constant time, trying every rule costs \(O(|\mathcal H| \, m_{\mathcal H}(\varepsilon, \delta))\): that many rules, each on that many examples. For one fixed finite class that is polynomial in \(1/\varepsilon\) and \(1/\delta\). With \(|\mathcal H| = 10\), \(\varepsilon = 0.05\) and \(\delta = 0.01\), the bound is \(\log(1000)/0.05 \approx 138.2\), so 139 examples and \(10 \times 139 = 1{,}390\) checks.

```python
import math
eps, delta = 0.05, 0.01
def m_H(size):
    return math.ceil(math.log(size / delta) / eps)
for n in (10, 20, 40, 80):
    m_small, m_big = m_H(n), m_H(2 ** n)
    print(n, m_small * n, m_big, f"{m_big * 2 ** n:.2g}")
```

It prints `10 1390 231 2.4e+05`, `20 3060 370 3.9e+08`, `40 6640 647 7.1e+14` and `80 14400 1202 1.5e+27`. The columns are \(n\), the search when \(|\mathcal H_n| = n\), the examples when \(|\mathcal H_n| = 2^n\), and the search for that class. From 10 to 80, the examples grow about fivefold. The last column grows by about \(10^{22}\).
:::

## Trying every rule

The learner that tries everything has a name, **exhaustive search**: compute \(L_S(h)\), the share of the training examples \(h\) gets wrong, for every \(h \in \mathcal H\), and return the smallest. You built it in lesson 2. It costs one check per rule per example, and that \(|\mathcal H|\) in the bill is the whole problem.

You might think only toy classes are finite. Not so. Every hypothesis a program of at most 10,000 bits can compute: finite. Any class set by a few numbers, each stored in finitely many bits: finite. And their sample complexity barely notices the size.

::: fold Exhaustive search as code, its cost, and a program of 10,000 bits
The rule \(\mathrm{ERM}_{\mathcal H}\): on a training sequence \(S\) of \(m\) examples, return some \(h \in \mathcal H\) with the smallest empirical risk \(L_S(h)\). The empirical risk is lesson 1’s average loss over the training examples. On the eight messages of “Cross it out”, the rule “junk exactly when F” wrongly junks 1001 and 1011, so \(L_S(h) = 2/8 = 0.25\). For binary classification, lesson 6a showed that if learning is possible at all, ERM does it, so “how fast can we learn?” starts as “how fast can we run ERM?”.

```
ExhaustiveERM(H, S):
  best ← none; best_errors ← m + 1
  for h in H:
    errors ← 0
    for i = 1..m:
      if h(x_i) ≠ y_i: errors ← errors + 1
    if errors < best_errors:
      best ← h; best_errors ← errors
  return best
```

**Time.** If one check costs \(k\), the loop takes \(k \, |\mathcal H| \, m\). With \(k = 1\), 82 rules and 181 examples, that’s 14,842 checks. **Space.** \(O(1)\) words beyond the input and one stored hypothesis, if \(\mathcal H\) can be listed one member at a time.

For programs of at most 10,000 bits, \(|\mathcal H| \le 2^{10{,}000}\), so \(\log |\mathcal H| \le 10{,}000 \log 2 \approx 6{,}931\) (natural logs). The examples needed are about that divided by \(\varepsilon\), perfectly reasonable. But take a sequence in which \(\log |\mathcal H_n|\) grows like \(n\), such as programs of at most \(n\) bits: the sample complexity grows like \(n\), the search like \(2^n\).
:::

That exhaustive search is slow tells you something about *exhaustive search*. It says nothing yet about the problem. Maybe there’s a smarter way to find the best rule. For some classes there is, and one of them you can run with a pencil.

## Cross it out

Make it small enough to count. The class is the ANDs. A **literal** is a feature or its negation: \(x_i\), true when feature \(i\) is 1, or \(\neg x_i\), true when it’s 0. A **conjunction** is an AND of literals. With the mail room’s four bits, FLUN (says “FREE”, has a link, unknown sender, sent at night), “F and not N” means: says “FREE” and was sent in the daytime.

::: formula
\[ h(x) = \part{on}{x_{i_1} \wedge \dots \wedge x_{i_k}} \part{and}{{} \wedge {}} \part{off}{\neg x_{j_1} \wedge \dots \wedge \neg x_{j_r}} \]

```python
names = "FLUN"
pos, neg = [names.index("F")], [names.index("N")]
def h(x):
    return int(<<on|all(x[i] == "1" for i in pos)>>
               <<and|and>> <<off|all(x[j] == "0" for j in neg)>>)
print(h("1010"), h("1011"), h("0010"))
```

```text
1 0 0
```

- on: The features that must be present. The little numbers under the indices only count them: \(i_1\) is the first, \(i_k\) the last.
  Here: just F.
- off: The features that must be absent. \(\neg\), “not”, flips a bit.
  Here: just N.
- and: \(\wedge\) is “and”. The whole thing is 1 only when every piece is.
  Here: “FREE”, and not at night.
- all: Say junk exactly when every listed feature is present and every negated one is absent.
  Here: 1010 is junk; 1011 was sent at night, so keep; 0010 has no “FREE”, so keep.
:::

How many are there? Each feature appears, appears negated, or doesn’t appear: three choices per feature, plus one formula that says keep to everything. **At most \(3^n + 1\) conjunctions over \(n\) features.** With 30 features that’s about \(2 \times 10^{14}\) rules, and for \(\varepsilon = 0.05\) and \(\delta = 0.01\) a mere 752 labels are enough. Cheap in examples, when some conjunction is never wrong. We’ll assume that for now.

::: fold Counting conjunctions, and why the labels stay cheap
With two features, F and L, the bound is \(3^2 + 1 = 10\): the empty conjunction, F, ¬F, L, ¬L, the four pairs such as F ∧ ¬L, and the all-negative formula, such as F ∧ ¬F. Write \(\mathcal H_C^n\) for the class; then \(|\mathcal H_C^n| \le 3^n + 1\).

```python
import itertools
n = 2
C = set()
for signs in itertools.product((None, 0, 1), repeat=n):
    C.add(frozenset((i, v) for i, v in enumerate(signs)
                    if v is not None))
print(len(C) + 1, 3 ** n + 1)
```

It prints `10 10`. Each feature gets one of three marks, `None` for absent, 0 for negated, 1 for present.

By lesson 2’s bound, ERM learns \(\mathcal H_C^n\) in the realizable case with \(m \ge \log(|\mathcal H_C^n|/\delta)/\varepsilon\) examples. When \(n \ge 2\) and \(\delta \le 1/2\), this is at most \(n \log(3/\delta)/\varepsilon\), a simpler expression worth having:

\[ \log\frac{3^n + 1}{\delta} \le \log\frac{2 \cdot 3^n}{\delta} = n \log 3 + \log 2 + \log\frac1\delta \le n \log 3 + 2 \log \frac 1\delta \le n \log 3 + n \log \frac1\delta. \]
Tip: Each step replaces something by a thing at least as big, ending with a simpler upper limit that is easy to read: a fixed amount for each feature.
Formal: For \(n \ge 2\) and \(\delta \le 1/2\).

In order: \(1 \le 3^n\); the logarithm of a product is a sum; \(\log 2 \le \log(1/\delta)\), which is exactly \(\delta \le 1/2\); and \(2 \le n\) with \(\log(1/\delta) \ge 0\). The right side is \(n \log(3/\delta)\). Divide by \(\varepsilon\).

```python
import math
n, delta, eps = 30, 0.01, 0.05
log = math.log
steps = [log((3 ** n + 1) / delta),
         log(2 * 3 ** n / delta),
         n * log(3) + log(2) + log(1 / delta),
         n * log(3) + 2 * log(1 / delta),
         n * log(3) + n * log(1 / delta)]
print([round(s, 2) for s in steps])
print(math.ceil(steps[0] / eps),
      round(n * log(3 / delta) / eps))
```

It prints `[37.56, 38.26, 38.26, 42.17, 171.11]` and `752 3422`: the values never go down, and the last step, which trades 2 for \(n = 30\), is where most of the looseness comes from. The simpler bound is safe and generous.
:::

### Start with the fussiest rule

Don’t try the rules one by one. Start with the fussiest rule there is: **all \(2n\) literals at once**, \(x_1 \wedge \neg x_1 \wedge \dots \wedge x_n \wedge \neg x_n\). No message can be both, so it says keep to everything.

Then read the junk. A junk message makes some of your literals false. The true rule says junk to that message, so the true rule can’t contain any of them. **Cross them out.** A keep message? Do nothing at all.

::: pencil
Your turn. Write down the eight literals: F, ¬F, L, ¬L, U, ¬U, N, ¬N. Now three messages arrive: **0111 junk**, then **1110 keep**, then **0110 junk**. What’s left, and what does it say in words?

:::: answer Check your answer
0111 keeps only what’s true of it: ¬F, L, U, N. The keep message does nothing. 0110 is true for ¬F, L, U and ¬N, so N goes. Left: **¬F, L, U**. No “FREE”, a link, an unknown sender. Two junk messages, and you’ve written a rule. Hold on to it: it’ll walk back in later, as one of the three kinds of junk.
::::
:::

Here’s a longer run, with the true rule “F and not N” hiding behind eight messages. Only the junk ones are drawn, because the others change nothing. The true risk next to each step counts all 16 messages as equally likely.

[[diagram:elimination]]

Notice which way it errs on the way: it says keep to junk it hasn’t understood yet, and never junk to something you’d keep.

::: fold The eight messages one at a time, in a table and in Python
| i | message FLUN | label | conjunction after the example | true risk |
|---|---|---|---|---|
| 0 | | | all eight literals | 0.25 |
| 1 | 1100 | junk | F, L, ¬U, ¬N | 0.1875 |
| 2 | 0110 | keep | F, L, ¬U, ¬N | 0.1875 |
| 3 | 1110 | junk | F, L, ¬N | 0.125 |
| 4 | 1001 | keep | F, L, ¬N | 0.125 |
| 5 | 0010 | keep | F, L, ¬N | 0.125 |
| 6 | 1010 | junk | F, ¬N | 0 |
| 7 | 0101 | keep | F, ¬N | 0 |
| 8 | 1011 | keep | F, ¬N | 0 |

```python
names = "FLUN"
S = [("1100", 1), ("0110", 0), ("1110", 1), ("1001", 0),
     ("0010", 0), ("1010", 1), ("0101", 0), ("1011", 0)]
h = {(i, v) for i in range(4) for v in "01"}
def show(h):
    return " ".join(("" if v == "1" else "not ") + names[i]
                    for i, v in sorted(h))
for x, y in S:
    if y == 1:
        h = {(i, v) for i, v in h if x[i] == v}
        print(x, show(h))
print(all(all(x[i] == v for i, v in h) == bool(y) for x, y in S))
```

It prints `1100 F L not U not N`, `1110 F L not N`, `1010 F not N` and `True`: one line per junk example, and the final conjunction is right on all eight.
:::

### Why it can’t go wrong

The trick is in one sentence: **after each step, you’re holding the fussiest conjunction that still says junk to every junk message seen so far.** The true rule says junk to all of those too, so whenever yours says junk, the truth does as well. Your rule can’t break a keep example, and it was built to get every junk one. No mistakes: it’s ERM. It reads each example once, so it takes \(O(nm)\) time and \(O(n)\) to label a message.

::: fold The full proof by induction, the pseudocode, and 2,000 random tests
Let \(v_1, \dots, v_{m_+}\) be the positive (junk) messages of \(S\), in order, where \(m_+\) (read “\(m\) plus”) counts them. Define \(h_0\) as the conjunction of all \(2n\) literals, and \(h_{i+1}\) as \(h_i\) with every literal that \(v_{i+1}\) does not satisfy deleted. The learner returns \(h_{m_+}\). In the figure, \(h_1\) is F L ¬U ¬N, \(h_2\) is F L ¬N and \(h_3\) is F ¬N.

**Claim (crossing out literals is an ERM in the realizable case).** If some conjunction is consistent with \(S\), then \(h_{m_+}\) is consistent with \(S\). It is computed in time \(O(nm)\).

*Proof.* We prove one thing by induction and then read off the claim.

The thing: for every \(i \le m_+\), \(h_i\) is the **most restrictive** conjunction that labels \(v_1, \dots, v_i\) positively. That is, \(h_i\) labels them 1, and every conjunction \(g\) that labels them 1 also labels 1 every message that \(h_i\) labels 1.

For \(i = 0\) there is nothing to label, and \(h_0\) labels no message 1 at all, so it is trivially the most restrictive.

Now suppose it holds for \(i\). Every literal left in \(h_{i+1}\) was satisfied by \(v_{i+1}\) (otherwise it would have been deleted), and by \(v_1, \dots, v_i\) (it survived those steps), so \(h_{i+1}\) labels \(v_1, \dots, v_{i+1}\) positively. Now take any conjunction \(g\) that labels \(v_1, \dots, v_{i+1}\) positively. If \(g\) is the all-negative formula it labels nothing 1, so it is not this \(g\); hence every literal of \(g\) is satisfied by each \(v_j\), for \(j \le i + 1\). A literal of \(g\) was never deleted, because deletion only removes literals some \(v_j\) falsifies. And every literal of \(g\) was in \(h_0\), which had them all. So the literals of \(g\) are a subset of the literals of \(h_{i+1}\). A message satisfying all of \(h_{i+1}\)’s literals satisfies all of \(g\)’s. That is the induction step.

Now the claim. By realizability, some conjunction \(f \in \mathcal H_C^n\) is consistent with \(S\), so it labels every positive message 1. By what we just proved with \(i = m_+\), every message \(h_{m_+}\) labels 1, \(f\) labels 1 too. Turn that around: every message \(f\) labels 0, \(h_{m_+}\) labels 0. The negative examples of \(S\) are labelled 0 by \(f\), so \(h_{m_+}\) labels them 0. The positive examples it labels 1 by construction. So \(L_S(h_{m_+}) = 0\), and \(h_{m_+}\) is a legal ERM hypothesis.

For the time: each example is read once, and for a positive one we check at most \(2n\) literals, so \(O(nm)\). \(\blacksquare\)

```
CrossOutLiterals(S, n):
  h ← { x_1, ¬x_1, ..., x_n, ¬x_n }
  for i = 1..m:
    if y_i = 1:
      remove from h every literal that x_i does not satisfy
  return the conjunction of the literals in h
```

**Time** \(O(nm)\) to train, \(O(n)\) to predict. **Space** \(O(n)\): one bit per literal.

The induction is worth testing on everything small. Below, two thousand random realizable training sequences in the four-feature world. Each time, the learner’s output must be consistent, and every consistent conjunction among all 82 must say junk wherever the output does.

```python
import itertools, random
rng = random.Random(0)
X = list(itertools.product((0, 1), repeat=4))
lits = [(i, v) for i in range(4) for v in (0, 1)]
C = [set(c) for k in range(5)
     for c in itertools.combinations(lits, k)
     if len({i for i, _ in c}) == k] + [set(lits)]
def h(c, x):
    return all(x[i] == v for i, v in c)
for _ in range(2000):
    f, m = rng.choice(C), rng.randint(0, 10)
    S = [(x, h(f, x)) for x in rng.choices(X, k=m)]
    out = set(lits)
    for x in (x for x, y in S if y):
        out = {(i, v) for i, v in out if x[i] == v}
    fits = [g for g in C if all(h(g, x) == y for x, y in S)]
    assert out in fits
    assert all(h(g, x) for g in fits for x in X if h(out, x))
print(len(C), "ok")
```

It prints `82 ok`.
:::

Now race the two learners. A hidden conjunction labels a stream of messages, you choose the number of features, and two counters run: the checks crossing out makes, and the evaluations exhaustive search would make on the very same examples.

[[lab]]

Shrink from the stream’s hundreds of features to the 30 you priced back in lesson 2, take the 752 examples the guarantee asks for, and the whole bill looks like this.

```python
import math
eps, delta, rate = 0.05, 0.01, 1e9
year = 365.25 * 24 * 3600
n = 30
size = 3 ** n + 1
m = math.ceil(math.log(size / delta) / eps)
print(m, f"{size * m:.3g}", round(size * m / rate / year, 1))
print(m * 2 * n)
```

It prints `752 1.55e+17 4.9` and `45120`. Trying every conjunction takes 4.9 years. Crossing out finds a rule that’s just as good in at most 45,120 literal checks. Same class, same examples, same promise. **The problem was never hard. The first algorithm was.**

## One wrong click

Now let one user click junk on a message that should be kept. There may be no conjunction that’s right on everything, and ERM has to find the one with the *fewest* mistakes. Crossing out still runs, but that one click deletes a literal of the truth for good. (Press “Flip a label” in the race above and watch a true literal die.)

Is there another fast trick? Almost certainly not. Finding the best conjunction for noisy labels is **NP-hard**, which means: if you had a polynomial algorithm for it, you’d have one for a huge family of problems that people have failed to solve quickly for decades. (**P** is the yes/no problems we can solve fast, **NP** those whose yes answers we can check fast, and almost everyone believes they differ.) So, unless \(P = NP\), no algorithm polynomial in both \(m\) and \(n\) is guaranteed to find it. We won’t prove it here.

Number-valued features have the same split, with a box around the junk instead of a list of literals: easy with clean labels, NP-hard with noisy ones. That’s in [the boxes](#still-not-tired), after the end.

::: fold P, NP and NP-hard, in the words we need
A **decision problem** asks a yes/no question about an input, such as “can this graph be coloured with three colours so that no edge joins two of the same?”. **P** holds the decision problems that some algorithm answers in time polynomial in the input size. **NP** holds those whose yes answers come with a certificate you can check in polynomial time (for the graph, the colouring itself). A problem is **NP-hard** when every problem in NP can be translated into it quickly, keeping the answer. So a polynomial algorithm for one NP-hard problem would put all of NP in P. Whether \(P = NP\) is the most famous open question in computer science, and almost everyone believes the answer is no.
:::

## Three kinds of junk

The conjunction filter ships and holds for a while. Then the security team walks in with a chart. There are now three kinds of junk:

- prize draws: “FREE” and a link;
- night blasts: unknown sender, sent at night;
- fake invoices: a link from an unknown sender, no “FREE” anywhere.

Each kind is a conjunction. Junk is **any** of them.

\[ h(x) = A_1(x) \vee A_2(x) \vee A_3(x). \]
Tip: The message is junk when at least one of the three conjunctions says so.

Each \(A_i\) is a conjunction, called a **term**, and \(\vee\) means “or”. Such a rule is a **3-term DNF formula** (disjunctive normal form: an OR of ANDs). The security team’s is \((F \wedge L) \vee (U \wedge N) \vee (L \wedge U \wedge \neg F)\). You can’t write it as one conjunction.

::: fold The three kinds, run on three messages
```python
def msg(bits):
    return dict(zip("FLUN", map(int, bits)))
A = [lambda x: x["F"] and x["L"],
     lambda x: x["U"] and x["N"],
     lambda x: x["L"] and x["U"] and not x["F"]]
for bits in ("0011", "0110", "1001"):
    x = msg(bits)
    print(bits, [int(bool(Ai(x))) for Ai in A],
          int(any(Ai(x) for Ai in A)))
```

It prints `0011 [0, 1, 0] 1`, `0110 [0, 0, 1] 1` and `1001 [0, 0, 0] 0`: the three terms, then their OR. 0011 is a night blast, 0110 a fake invoice, and 1001 is none of the three.
:::

Are three terms expensive in labels? Count the rules. Each term is one of \(3^n\) sensible conjunctions (every feature on, off, or ignored; a term that’s never true adds nothing). Three terms make at most \(3^{3n}\) rules, and that’s generous, since shuffling the terms changes nothing. So the logarithm of the class size is at most \(3n \log 3\), and

\[ m \ge \frac{3n \log 3 + \log(1/\delta)}{\varepsilon} \]
Tip: This many examples are enough, and the number grows in step with the number of features.
Formal: Realizable case, ERM over 3-term DNF formulas, accuracy \(\varepsilon\), failure chance \(\delta\). It counts labels, not running time.

examples are enough. With 30 features, \(\varepsilon = 0.05\) and \(\delta = 0.01\): \((98.9 + 4.6)/0.05\), so 2,070 labels.

::: talk
**Samples:** 2,070 labels! That’s an afternoon of clicking. Ship it.

**Seconds:** Ship what? You still have to pick the formula.

**Samples:** ERM picks it. The one with the fewest mistakes.

**Seconds:** Out of about \(3^{90}\) formulas. Crossing out worked for one AND. Which junk message belongs to which term?

**Samples:** …Does it matter?

**Seconds:** That’s the whole difficulty. Nobody told you.
:::

::: cauliflower
This is the hardest stretch of the lesson: a hardness result, then the trick that walks around it. On a first read, keep one sentence: **a fast learner (almost certainly) can’t hand you the three ANDs, but it can learn them written another way.** The folds can wait.
:::

A learner is **proper** if what it returns always belongs to the class it’s learning. And here’s the bad news. **Unless \(RP = NP\), no fast learner can always answer with a 3-term DNF, even when the labels are perfectly clean.** RP is P’s cousin that’s allowed to flip coins, so “unless \(RP = NP\)” reads, in practice, “forget it”.

::: fold The exact statement, what RP is, and how the hardness is shown
**Fact (proper learning of 3-term DNF is hard).** Let the \(n\)-th problem be learning 3-term DNF over \(n\) features, the class \(\mathcal H_{3DNF}^n\). If \(RP \ne NP\), no algorithm whose runtime is polynomial in \(n\), \(1/\varepsilon\) and \(1/\delta\) can always answer with a 3-term DNF and keep the promise, even only on distributions where some 3-term DNF is never wrong. \(\mathrm{ERM}_{\mathcal H_{3DNF}^n}\) answers with one by definition, so it has no polynomial implementation either.

**RP** (randomized polynomial time) holds the decision problems for which some algorithm that may flip coins runs in polynomial time on every input, always answers no when the right answer is no, and answers yes with probability at least \(1/2\) when the right answer is yes. Clearly \(P \subseteq RP\), and it is known that \(RP \subseteq NP\), where \(\subseteq\) reads “is contained in”. Nobody knows whether either inclusion is strict, but it is widely believed that NP is strictly larger than RP: NP-hard problems are believed to have no randomized polynomial algorithm.

The proof of the fact reduces graph 3-colouring, a classic NP-hard problem, to properly PAC learning 3-term DNF: an efficient proper learner would colour graphs. We won’t prove it here. [Problem 2](#still-not-tired) builds the same kind of reduction for a related class, so you can see the machinery work.
:::

Look how small the step was. One AND: a blink. Three ANDs joined by OR: hopeless, if you must answer in the same shape. So is that the end for the security team’s rule?

## Change the representation

Read the fact once more, slowly, like a lawyer. It forbids a fast learner that **returns a 3-term DNF**. Who said the filter has to return one? What you want is a small true risk. If a rule written some other way predicts as well, who cares?

A learner that may answer from outside the class is called **representation independent** (lesson 3 mentioned the idea in passing). The plan: find a bigger class that contains every 3-term DNF and is easy to search.

### Turn the ORs inside out

OR distributes over AND, the way multiplication distributes over addition. Smallest case, two terms, one of them a single letter:

\[ F \vee (L \wedge U) = (F \vee L) \wedge (F \vee U). \]
Tip: “\(F\), or else both \(L\) and \(U\)” says the same as “\(F\) or \(L\), and also \(F\) or \(U\)”.
Formal: OR distributes over AND.

Try 0100, a link and nothing else. On the left, F is false and so is “L and U”: keep. On the right, \(F \vee L\) is true but \(F \vee U\) is false, so the AND is false: keep. An OR of ANDs became an AND of ORs. Each little OR is called a **clause**.

With three terms, every clause takes one literal from each.

::: formula
\[ \part{dnf}{A_1 \vee A_2 \vee A_3} = \part{all}{\bigwedge_{\part{pick}{u \in A_1,\ v \in A_2,\ w \in A_3}}} \part{clause}{(u \vee v \vee w)} \]

```python
x = (1, 0, 0, 1)
A1, A2 = [(0, 1), (1, 1)], [(2, 1), (3, 1)]
A3 = [(1, 1), (2, 1), (0, 0)]
def sat(u):
    return x[u[0]] == u[1]
dnf = <<dnf|any(all(map(sat, A)) for A in (A1, A2, A3))>>
clauses = [<<clause|sat(u) or sat(v) or sat(w)>>
           <<pick|for u in A1 for v in A2 for w in A3>>]
print(len(clauses), dnf, <<all|all(clauses)>>)
```

```text
12 False False
```

- clause: One small OR of three literals: true when at least one of them holds.
  Here: \(L \vee U \vee L\) is false on 1001.
- pick: \(u \in A_1\) reads “\(u\) is one of the literals of \(A_1\)”. Make one clause for every way of picking one literal from each term.
  Here: the terms have 2, 2 and 3 literals, so \(2 \times 2 \times 3 = 12\) clauses.
- all: The big \(\bigwedge\) is an AND over all those clauses. One false clause sinks it.
  Here: false.
- dnf: The left side, the security team’s rule as they wrote it.
  Here: also false. 1001 is a keep.
:::

The right-hand side is a **3-CNF formula** (conjunctive normal form: an AND of ORs, three literals each). The two sides agree on every message, always.

The trick behind the proof: if one term is true, it puts a true literal into every clause. If all terms are false, pick the false literal from each, and you’ve built a false clause.

::: fold The proof in both directions, the empty-term corner, and 8,000 checks
**Claim (3-term DNF as 3-CNF).** For every message \(x\), the two sides agree.

*Proof.* If the left side is 1, some term is true, say \(A_1(x) = 1\). Then every literal \(u \in A_1\) is satisfied, so every clause \(u \vee v \vee w\) is satisfied through its \(u\), and the right side is 1. The same works for \(A_2\) through \(v\) and for \(A_3\) through \(w\).

If the left side is 0, every term is false, so each term has a literal that \(x\) does not satisfy: pick \(u^\star \in A_1\), \(v^\star \in A_2\), \(w^\star \in A_3\), all false at \(x\). The clause \(u^\star \vee v^\star \vee w^\star\) is one of the clauses on the right, and it is false, so the AND is 0. \(\blacksquare\)

There is one corner the proof steps around. A term with no literals at all is the empty conjunction, which is always true. Then the left side is always 1; on the right, the index set of the AND is empty, and an empty AND is 1 by convention. They still agree. The concept check asks you to make sure you believe this.

```python
import itertools, random
rng = random.Random(2)
X = list(itertools.product((0, 1), repeat=4))
lits = [(i, v) for i in range(4) for v in (0, 1)]
def sat(u, x):
    return x[u[0]] == u[1]
checked = 0
for _ in range(500):
    A = [rng.sample(lits, rng.randint(0, 3)) for _ in range(3)]
    for x in X:
        dnf = any(all(sat(u, x) for u in Ai) for Ai in A)
        cnf = all(sat(u, x) or sat(v, x) or sat(w, x)
                  for u in A[0] for v in A[1] for w in A[2])
        assert dnf == cnf
        checked += 1
print(checked)
```

It prints `8000`: 500 random triples of terms (some empty, some containing a feature and its negation), each checked on all 16 messages.
:::

### New features for old

An AND of clauses still isn’t a conjunction of *features*. So change the features. Stop describing a message by its \(n\) bits, and describe it by its answers to every possible clause. “A link, or an unknown sender, or no ‘FREE’?” That’s one question. 1001 answers no. “‘FREE’, or a link, or an unknown sender?” 1001 answers yes. Ask them all.

There are \(2n\) literals, so \((2n)^3\) ordered triples of them, and one new yes/no feature per triple. The map that does the asking is called \(\psi\), “psi”.

::: formula
\[ \part{psi}{\psi(x)}_{\part{idx}{(u,v,w)}} = \part{ind}{\mathbb 1\left[\, \part{sat}{x \text{ satisfies } u \vee v \vee w} \,\right]} \]

```python
lits = [(i, v) for i in range(4) for v in (0, 1)]
def psi(x):
    s = [x[i] == v for i, v in lits]
    return [<<ind|int(<<sat|a or b or c>>)>>
            <<idx|for a in s for b in s for c in s>>]
z = <<psi|psi((1, 0, 0, 1))>>
L, U = lits.index((1, 1)), lits.index((2, 1))
not_F = lits.index((0, 0))
print(len(z), sum(z), z[(L * 8 + U) * 8 + not_F])
```

```text
512 448 0
```

- sat: Does the message make at least one of the three literals true?
  Here: for \(L \vee U \vee \neg F\) on 1001, no.
- ind: \(\mathbb 1[\cdot]\) turns a statement into a bit: 1 if it’s true, 0 if not.
  Here: 0.
- idx: The little \((u, v, w)\) says which position of the new string this is, one per triple.
  Here: \(8 \times 8 \times 8\) positions.
- psi: The whole new description of the message.
  Here: 512 bits, 448 of them 1.
- all: Rewrite a message as one yes/no bit per clause.
:::

In the new features, the AND of clauses on the right is a plain **conjunction**: it says junk when those particular bits are all 1. So every 3-term DNF over the old bits is a conjunction over the new ones. And conjunctions you know how to learn.

::: guess
You map every example with \(\psi\) and run crossing out literals on the new bits. There are 512 of them instead of 4, or 216,000 instead of 30. What’s the price of this move?

- Nothing, it’s the same rule rewritten: The rule is the same, but the learner now picks from a much bigger class of conjunctions, and labels pay for that.
- Time grows exponentially again: \((2n)^3\) is a polynomial. It grows fast, but it isn’t \(2^n\).
+ More labels and more time, both polynomial: Yes.
- Fewer labels, because the rule is now a single AND: The learner doesn’t know which single AND. It has many more to choose from.

---

The learner is almost embarrassing to write: map each example \((x, y)\) to \((\psi(x), y)\), cross out literals to get a conjunction \(g\), and return \(x \mapsto g(\psi(x))\), the rule that answers \(g(\psi(x))\) on message \(x\). Clean labels stay clean, since some conjunction over the new bits is never wrong.
:::

[[diagram:nested]]

How much do you pay? There are now \(8n^3\) features to cross out instead of \(n\). So the label bill grows like \(n^3\) instead of \(n\), and so does the work on each message: \(O(n^3 m)\) operations to train and \(O(n^3)\) to label, which respects the lazy-learner rule. A lot more. Still polynomial.

And there it is. **3-term DNF can be learned efficiently when the labels are clean, by searching a bigger class.** No proper learner can do that unless \(RP = NP\), and this one walks straight past the problem. The bigger class is *easier* to search, because it has more structure, and it costs more labels, because it’s bigger. A hard search for one class doesn’t make the class hard to learn.

::: /guess

Does it work outside the proof? Give it the security team’s rule with four noise features added, so \(n = 8\) and 256 equally likely messages. After 100 random examples its true risk is **0** on all 256, including 175 it never saw. Lesson 1’s memorizer, on the same examples, is wrong on 0.324. But give the clause learner only 25 examples and it’s wrong on 0.402: a bigger class needs its examples.

::: fold Watch it learn in Python, with pseudocode and cost
```
Learn3TermDNF(S, n):
  g ← all literals over the (2n)^3 clause features
  for i = 1..m:
    if y_i = 1:
      z ← ψ(x_i)
      remove from g every literal that z does not satisfy
  return h(x) = g(ψ(x))
```

**Time** \(O(n^3 m)\) to train, \(O(n^3)\) to predict. **Space** \(O(n^3)\): the literals of \(g\), and one mapped message at a time.

The labels are those of conjunctions in dimension \(d = (2n)^3 = 8n^3\): \((d \log 3 + \log(1/\delta))/\varepsilon\) are enough. With four features, \(d = 512\):

```python
import math
n, eps, delta = 4, 0.05, 0.01
d = (2 * n) ** 3
print(d, math.ceil((d * math.log(3) + math.log(1 / delta)) / eps))
```

It prints `512 11342`.

And here is the learner on the eight-feature world.

```python
import itertools, random
n = 8
lits = [(i, v) for i in range(n) for v in (0, 1)]
def psi(x):
    s = [x[i] == v for i, v in lits]
    return [int(a or b or c) for a in s for b in s for c in s]
def junk(x):
    A1, A2 = x[0] and x[1], x[2] and x[3]
    return int(A1 or A2 or (x[1] and x[2] and not x[0]))
X = list(itertools.product((0, 1), repeat=n))
S = random.Random(1).choices(X, k=100)
h = {(j, v) for j in range((2 * n) ** 3) for v in (0, 1)}
for z in (psi(x) for x in S if junk(x)):
    h = {(j, v) for j, v in h if z[j] == v}
def h_S(x):
    z = psi(x)
    return int(all(z[j] == v for j, v in h))
print(len(h), len(set(S)))
print(sum(h_S(x) != junk(x) for x in X) / len(X))
```

It prints `942 81` and `0.0`: the conjunction keeps 942 of the 8,192 literals over the clause features, the 100 examples cover 81 distinct messages, and the true risk is 0.
:::

## Fix the bug

Back to lesson 2’s filter: 30 features, and now the security team’s three kinds of junk. Your manager wants the usual promise, true risk at most 0.05 with probability at least 0.99 (\(\varepsilon = 0.05\), \(\delta = 0.01\)). And now there are two budgets:

- **labels:** a year of junk and keep clicks, about five million;
- **time:** one week on the machine that does a billion operations a second.

You pick how the rule is written down, and how many labels to train on. There are four choices: the 3-term DNF itself by exhaustive search, the 3-CNF through clause features, any rule at all (lesson 1’s memorizer, or Theo’s “no bias”), and a single conjunction. You win with a filter the guarantee covers, inside both budgets. A lucky run doesn’t count.

[[lab-act2]]

## What you have now

::: recap
- A class has two prices: examples and runtime. Runtime is counted in operations, along a sequence of problems, against \(n\), \(1/\varepsilon\) and \(1/\delta\), and predicting is on the same budget.
- Trying every rule costs \(|\mathcal H| \times m\). A slow algorithm doesn’t make a problem hard: crossing out literals learns conjunctions in \(O(nm)\).
- Noisy labels change the picture: finding the best conjunction is NP-hard.
- No fast learner can always answer with a 3-term DNF unless \(RP = NP\). Through 3-CNF it takes \(O(n^3 m)\) time, with a label bill that grows like \(n^3\) instead of \(n\). Change the representation: pay more labels, get your time back.
:::

## The next bug

The filter learns all three kinds of junk in about half an hour. Operations is happy. The security team is happy.

Then facilities writes. On Friday there’s a free lunch, and nobody has signed up, because the invitation is in everyone’s junk folder. Of course it is. It says “FREE” and it has a sign-up link: a textbook prize draw. Your rule is doing exactly what it was asked.

One word decided. A person would have looked at all of them: “lunch”, “floor three”, “facilities”, “prize”, and weighed them against each other. A weighted vote of dozens of words is a huge, infinite class. Who can learn to weigh all those words, and do it *fast*? Boxes had numbers and geometry too, and their noisy case was NP-hard. Is there a rich class where, with clean labels, finding a perfect rule is quick? That’s next: every word gets a vote.

## Still not tired?

Lunch can wait a few minutes. Here’s what didn’t fit on the way: the bill for all four choices, how anyone proves a problem hard for *every* learner, the boxes, some code to write, and the questions to test yourself on.

### What each choice cost

Here is the whole price list, every row by the realizable bound \(\lceil \log(|\mathcal H|/\delta)/\varepsilon \rceil\), so you can check your filter against it.

```python
import math
n, eps, delta, rate = 30, 0.05, 0.01, 1e9
d = (2 * n) ** 3
classes = {"3-term DNF": (3 * n * math.log(3), 3 ** (3 * n)),
           "3-CNF": (d * math.log(3), 2 * d),
           "all rules": (2 ** n * math.log(2), n)}
for name, (log_size, work) in classes.items():
    m = math.ceil((log_size + math.log(1 / delta)) / eps)
    print(name, m, f"{m * work / rate:.2g}")
```

It prints `3-term DNF 2070 1.8e+37`, `3-CNF 4746098 2.1e+03` and `all rules 14885222452 4.5e+02`.

| representation | labels the guarantee needs | runtime |
|---|---|---|
| 3-term DNF, exhaustive search | 2,070 | \(1.8 \times 10^{37}\) s, about \(6 \times 10^{29}\) years |
| 3-CNF, crossing out literals | 4,746,098 | about 34 minutes |
| any rule (memorizer) | about \(1.5 \times 10^{10}\) | about 7 minutes |

The proper class is a bargain in labels and impossible in time. No bias at all is fast and impossible in labels. 3-CNF pays about two thousand times more labels than the proper class and gets a runtime you can wait for. Only one row fits both budgets.

### When no representation helps

The 3-CNF trick is a warning to anyone who wants to prove that learning something is hard. Ruling out proper learners isn’t enough: a clever learner may answer in some other language. How could you rule out all of them?

With cryptography. In a way it’s learning turned upside down. A learner tries to uncover the rule behind the examples it sees. A cryptographer tries to make sure nobody can uncover a secret, even after seeing plenty of its effects. So a secure system should give you an unlearnable task.

There’s a catch. A scheme that relies on the attacker running out of time has never been proved secure, not one. Even proving \(P \ne NP\) isn’t known to be enough, though for most of the usual schemes it would at least be needed. So cryptographers work from **assumptions**, trusted more the longer people fail to break them. Hardness of learning built this way stands on the same ground.

The ingredient is a **one-way function**: easy to compute, hard to undo.

::: fold One-way functions: the definition, read with an attacker in Python
**Definition (one-way function).** A one-way function is a function \(f : \{0,1\}^n \to \{0,1\}^n\) (formally a sequence of them, one for each \(n\)) that can be computed in time \(\mathrm{poly}(n)\), and such that for every randomized polynomial time algorithm \(A\) and every polynomial \(p(\cdot)\), for all large enough \(n\), the inequality below holds, where the probability is over \(x\) drawn uniformly from \(\{0,1\}^n\) and over the coins of \(A\).

::: formula
\[ \part{prob}{\mathbb P}\left[\, \part{win}{f(\part{guess}{A(\part{seen}{f(x)})}) = f(x)} \,\right] < \part{small}{\frac{1}{p(n)}} \]

```python
import random
N, e = 3233, 17
def f(x):
    return pow(x, e, N)
rng = random.Random(0)
def A(c):
    return rng.randrange(N)
wins = 0
for _ in range(100000):
    x = rng.randrange(N)
    wins += <<win|f(<<guess|A(<<seen|f(x)>>)>>) == f(x)>>
print(<<prob|wins / 100000>>, <<small|round(1 / N, 6)>>)
```

```text
0.00028 0.000309
```

- seen: The scrambled value. It’s all the attacker gets.
  Here: \(f(x) = x^{17} \bmod 3233\), the remainder after dividing by 3233.
- guess: The attacker’s try at an input.
  Here: the laziest attacker, a random number.
- win: Any input that scrambles to the same value counts, not only \(x\) itself.
  Here: this \(f\) gives each value exactly one input.
- prob: The chance of winning, over a random \(x\) and the attacker’s coins.
  Here: estimated by 100,000 tries, 0.00028.
- small (no code): One over a polynomial. Whatever polynomial you name, the chance falls below its reciprocal once \(n\) is large.
  Here: the code prints \(1/N\) beside it for comparison, the exact chance of a lucky guess.
- all: Every fast attacker’s chance of inverting \(f\) shrinks faster than one over any polynomial.
:::

At this toy size a search would win outright. A real one-way function is one where no fast attacker does much better than guessing.
:::

A **trapdoor function** is a one-way function with a back door: hard to undo, unless you hold a short secret key.

[[diagram:trapdoor]]

Now the punchline. Take the undoing maps as your class of rules. There are only as many as there are keys, so labels are cheap. But a fast learner, fed pairs you can make yourself, would undo the function **without the key**. So, if such functions exist, there is no fast learner, whatever language it answers in.

::: fold Trapdoor functions: the definition, a toy, and the unlearnability argument
**Definition (trapdoor one-way function).** A one-way function \(f\) is a trapdoor function if for some polynomial \(p\), for every \(n\) there is a bit string \(s_n\) of length at most \(p(n)\), the **secret key**, and a polynomial time algorithm that, for every \(n\) and every \(x \in \{0,1\}^n\), on input \((f(x), s_n)\) outputs \(x\). Such functions are parameterized by their keys.

Here is a toy, the textbook RSA function on tiny numbers (far too small to be secure, but the shape is right). \(N\) and \(e\) are public, and 2753 is the secret.

```python
N, e, key = 3233, 17, 2753
def f(x):
    return pow(x, e, N)
def invert_with_key(c):
    return pow(c, key, N)
def invert_by_search(c):
    for steps, x in enumerate(range(N), start=1):
        if f(x) == c:
            return x, steps
c = f(2024)
print(c, invert_with_key(c), invert_by_search(c))
```

It prints `1414 2024 (2024, 2025)`. The key inverts in one step; the search needed 2,025.

**Claim (trapdoor functions give an unlearnable class).** Let \(\mathcal F_n\) be a family of trapdoor functions over \(\{0,1\}^n\), computable by a fixed polynomial time algorithm from a public description of \(f\) and the input; a separate secret key undoes it. Take each \(f\) one-to-one, as the toy function is, so it has an inverse \(f^{-1}\), the map that undoes it. Consider the class of those inverses, \(\mathcal H_{\mathcal F_n} = \{ f^{-1} : f \in \mathcal F_n \}\), where the braces collect one inverse for every \(f\) in the family. Its sample complexity is polynomial in \(n\), yet no efficient learner exists for it, as long as the functions really are one-way.

*Argument.* The statistical half first. Each \(f^{-1}\) is determined by a secret key of at most \(p(n)\) bits, so the class can be parameterized by keys, and \(|\mathcal H_{\mathcal F_n}| \le 2^{p(n)}\) (counting keys up to that length gives at most \(2^{p(n)+1}\), the same order). By the finite-class bound, its sample complexity is of order \(p(n) + \log(1/\delta)\) over \(\varepsilon\): polynomial in \(n\). Information is not the obstacle. The toy key 2753 has 12 bits, so at most \(2^{12} = 4{,}096\) keys of that length, and with \(\varepsilon = \delta = 1/4\) the realizable bound asks for \(\log(4096 \cdot 4)/0.25 \approx 38.8\), so 39 examples.

```python
import math
bits = (2753).bit_length()
eps, delta = 0.25, 0.25
size = 2 ** bits
print(bits, size, math.ceil(math.log(size / delta) / eps))
```

It prints `12 4096 39`.

Now the computational half. Suppose, for contradiction, that \(L\) learns \(\mathcal H_{\mathcal F_n}\) efficiently. Here is how to invert some \(f \in \mathcal F_n\) without its key. Draw a polynomial number of strings \(x_1, \dots, x_m\) uniformly from \(\{0,1\}^n\), and compute \(f(x_1), \dots, f(x_m)\); that is polynomial time, because \(f\) is easy to compute. The pairs \((f(x_i), x_i)\) are a training sequence for the target \(f^{-1}\), drawn i.i.d. from the distribution of \(f(x)\) with \(x\) uniform. Feed them to \(L\) with, say, \(\varepsilon = \delta = 1/4\). With probability at least \(3/4\), it returns \(h\) with \(\mathbb P_x[h(f(x)) \ne x] \le 1/4\), where the subscript says the probability is over a uniform \(x\) alone: \(h\) is wrong on at most a quarter of the inputs. Now take the challenge \(f(x)\), with \(x\) fresh and uniform, and answer \(h(f(x))\). Both good things must happen, the learner succeeds and the challenge is not among its mistakes, so the chances multiply: with probability at least \(3/4 \cdot 3/4 = 9/16 = 0.5625\), the answer is \(x\) itself, and then \(f(h(f(x))) = f(x)\).

That procedure runs in polynomial time and inverts \(f\) with probability at least \(9/16\), for every \(n\). The one-way property, with the constant polynomial \(p(n) = 2\), says the probability must be below \(1/2\). Contradiction. So no efficient learner exists. \(\blacksquare\)

Two remarks keep this honest. First, the argument assumes trapdoor one-way functions exist, which is a cryptographic assumption, not a theorem. Second, notice what the key did: it never entered the inversion. It only guaranteed the class was small, so that the hardness is purely computational. The same trick, carried through reductions, rules out fast learning of small Boolean circuits too, clean labels and all, under the same kind of assumption.
:::

### Numbers instead of yes/no: boxes

Suppose two of the filter’s inputs are scores: \(x_1\), the share of capital letters in the subject, and \(x_2\), the share of the body taken up by links. This season’s junk sits in a middle band on both. A rule that fits is a box: junk when every score falls inside its own interval. These are [lesson 6a’s](../../06a-vc-dimension/3-page/3-page.html) rectangles, with VC dimension \(2n\) for \(n\) scores (the largest number of points the class can label in every possible way).

With clean labels there’s an almost lazy answer: draw the **tightest box** around the junk.

[[diagram:tight-box]]

::: fold Boxes with clean labels: definition, proof, pseudocode
The class of axis aligned rectangles in \(\mathbb R^n\), the lists of \(n\) real numbers:

::: formula
\[ \part{set}{\mathcal H_n = \{ h_{(a, b)} : \forall i,\ a_i \le b_i \}}, \qquad h_{(a, b)}(x) = \begin{cases} \part{one}{1} & \text{if } \part{all}{\forall i}, \ \part{in}{x_i \in [a_i, b_i]} \\ \part{zero}{0} & \text{otherwise.} \end{cases} \]

```python
box = [(0.3, 0.8), (0.2, 0.6)]
def h(x):
    inside = <<all|all(<<in|a <= xi <= b>> for (a, b), xi in zip(box, x))>>
    return <<one|1>> if inside else <<zero|0>>
legal = <<set|all(a <= b for a, b in box)>>
print(legal, h((0.5, 0.3)), h((0.9, 0.3)))
```

```text
True 1 0
```

- in: Is score \(i\) between the lower end \(a_i\) and the upper end \(b_i\), ends included?
  Here: capitals 0.5 lies in \([0.3, 0.8]\).
- all: \(\forall i\) reads “for every \(i\)”.
  Here: both scores.
- one: The first row of the brace: inside everywhere means junk.
  Here: capitals 0.5, links 0.3.
- zero: Otherwise keep.
  Here: capitals 0.9 is outside.
- set: The class: every choice of \(2n\) ends, as long as no interval is upside down. The colon reads “such that”.
  Here: \(0.3 \le 0.8\) and \(0.2 \le 0.6\).
:::

Assume realizability: some rectangle labels every example correctly. Eight examples:

| i | capitals \(x_1\) | links \(x_2\) | label |
|---|---|---|---|
| 1 | 0.35 | 0.25 | junk |
| 2 | 0.60 | 0.50 | junk |
| 3 | 0.50 | 0.30 | junk |
| 4 | 0.75 | 0.40 | junk |
| 5 | 0.10 | 0.30 | keep |
| 6 | 0.90 | 0.50 | keep |
| 7 | 0.50 | 0.80 | keep |
| 8 | 0.40 | 0.10 | keep |

The **tightest box** takes, for each score, the smallest and the largest value among the junk (so it needs at least one junk message):

\[ a_i = \min\{ x_i : (x, 1) \in S \}, \qquad b_i = \max\{ x_i : (x, 1) \in S \}. \]
Tip: For each score, the box starts at the lowest value seen among the junk and ends at the highest one.
Formal: Needs at least one junk message in \(S\).

\((x, 1) \in S\) reads “message \(x\) with label 1, junk, is in the training sequence”. The junk capitals are 0.35, 0.6, 0.5 and 0.75, so \(a_1 = 0.35\) and \(b_1 = 0.75\). The junk links give \(a_2 = 0.25\) and \(b_2 = 0.5\). The box is \([0.35, 0.75] \times [0.25, 0.5]\), where \(\times\) pairs a capitals value from the first interval with a links value from the second.

```python
S = [((0.35, 0.25), 1), ((0.6, 0.5), 1), ((0.5, 0.3), 1),
     ((0.75, 0.4), 1), ((0.1, 0.3), 0), ((0.9, 0.5), 0),
     ((0.5, 0.8), 0), ((0.4, 0.1), 0)]
pos = [x for x, y in S if y == 1]
box = [(min(p[i] for p in pos), max(p[i] for p in pos))
       for i in range(2)]
def h(x):
    return int(all(a <= xi <= b for (a, b), xi in zip(box, x)))
print(box)
print(sum(h(x) != y for x, y in S))
```

It prints `[(0.35, 0.75), (0.25, 0.5)]` and `0`.

**Claim (the tightest box is an ERM in the realizable case).** If some rectangle is consistent with \(S\) and \(S\) has at least one positive example, the tightest box has empirical risk 0, and it can be computed in time \(O(nm)\).

*Proof.* Junk examples first. Each positive \(x\) has \(a_i \le x_i \le b_i\) in every coordinate, because \(a_i\) and \(b_i\) are the smallest and largest \(i\)-th coordinates among the positives, and \(x\) is one of them. So the box labels every positive example 1.

Now keep examples. By realizability there is a rectangle \(h^\star = \prod_i [a_i^\star, b_i^\star]\) that labels every example correctly. (The capital pi \(\prod_i\) chains the intervals with \(\times\), one per coordinate, just as \([0.35, 0.75] \times [0.25, 0.5]\) did for two, and the star marks the true rectangle’s ends.) It labels every positive 1, so every positive lies in it: \(a_i^\star \le x_i \le b_i^\star\) for every positive \(x\) and every \(i\). Taking the minimum and the maximum over the positives gives \(a_i^\star \le a_i\) and \(b_i \le b_i^\star\). So the tightest box sits inside \(h^\star\). A negative example lies outside \(h^\star\), because \(h^\star\) labels it 0, so it lies outside the smaller box too, and the box labels it 0.

For the time, each \(a_i\) and \(b_i\) is a minimum or a maximum over at most \(m\) numbers, so \(O(m)\) each, and there are \(2n\) of them: \(O(nm)\) in all. \(\blacksquare\)

If \(S\) has no positive example at all, any rectangle that contains none of the training messages is consistent, for instance a single point away from them all. Code usually returns “nothing is junk” in that case.

```
TightestBox(S):
  P ← { x : (x, 1) in S }
  if P is empty: return the all-keep hypothesis
  for i = 1..n:
    a_i ← min over x in P of x_i
    b_i ← max over x in P of x_i
  return h(x) = 1 if a_i ≤ x_i ≤ b_i for all i, else 0
```

**Time** \(O(nm)\) to train, \(O(n)\) to predict. **Space** \(O(n)\) for the \(2n\) bounds.
:::

With noisy labels, finding the best box is NP-hard when the number of scores may grow. For a **fixed** number of scores it’s slow but polynomial: a tightest box is pinned down by at most \(2n\) messages, so try every small group of messages and keep the best box.

::: fold Boxes with noisy labels: the hardness fact, subset search and its proof, and the count
**Fact (agnostic ERM is NP-hard for rectangles).** Allow noise and many common classes turn hard, axis aligned rectangles among them: finding the best hypothesis is NP-hard. Usually it is even NP-hard to get within a fixed factor \(c > 1\) of the fewest mistakes. So unless \(P = NP\), nothing that runs in time polynomial in both \(m\) and \(n\) is sure to find an ERM hypothesis.

That one is a research result with a delicate reduction, and we won’t prove it. But for any *fixed* dimension \(n\) there is an agnostic learner whose runtime is polynomial in \(1/\varepsilon\) and \(1/\delta\). Its dependence on \(n\) is exponential, which is exactly what the hardness result allows.

[[diagram:subset-box]]

**Claim (subset search is an exact ERM).** Let \(S\) be any training sequence in \(\mathbb R^n\). Among the tightest boxes of all subsets of at most \(2n\) training messages, together with the all-keep hypothesis, there is one whose empirical risk is the minimum over all rectangles.

*Proof.* Take any rectangle \(h\). We will find a candidate on the list that labels every training message exactly as \(h\) does, so it has the same empirical risk. Apply this to an ERM rectangle and you are done.

Let \(T\) be the set of training messages that \(h\) labels 1 (whatever their labels in \(S\)). If \(T\) is empty, \(h\) labels every training message 0, just like the all-keep hypothesis.

Otherwise let \(B\) be the tightest box around \(T\). Every message in \(T\) lies in \(B\), by the same argument as before, so \(B\) labels it 1, like \(h\). Every message of \(T\) lies inside the rectangle \(h\), so the minimum and maximum of each coordinate over \(T\) lie inside \(h\)’s interval for that coordinate, which means \(B \subseteq h\): the box \(B\) lies inside the rectangle \(h\). A training message not in \(T\) lies outside \(h\), hence outside \(B\), so \(B\) labels it 0, like \(h\).

Finally, \(B\) is also the tightest box of a small subset. For each coordinate, pick one message of \(T\) that achieves the minimum and one that achieves the maximum. That is at most \(2n\) messages, call them \(T'\), and the tightest box around \(T'\) has the same \(2n\) bounds as \(B\), so it is \(B\). Since \(T'\) is a subset of the training messages with \(|T'| \le 2n\), \(B\) is on the list. \(\blacksquare\)

```
SubsetBoxERM(S):
  best ← all-keep hypothesis; best_errors ← number of junk in S
  for every subset T of S's messages with 1 ≤ |T| ≤ 2n:
    B ← TightestBox of T (every message in T treated as junk)
    if errors of B on S < best_errors:
      best ← B; best_errors ← errors of B on S
  return best
```

**Time** \(O(nm \, (m+1)^{2n})\). **Space** \(O(n)\) beyond the input, listing the subsets one at a time.

Here is the claim as an experiment: nine messages with random positions and random labels, subset search against brute force over every rectangle whose sides sit at data coordinates.

```python
import itertools, random
rng = random.Random(6)
S = [((rng.random(), rng.random()), rng.randint(0, 1))
     for _ in range(9)]
xs, empty = [x for x, _ in S], sum(y for _, y in S)
def errs(B):
    return sum(all(a <= v <= b for (a, b), v in zip(B, x)) != y
               for x, y in S)
subsets = [c for k in range(1, 5)
           for c in itertools.combinations(xs, k)]
tight = [[(min(c), max(c)) for c in zip(*T)] for T in subsets]
sides = [[(a, b) for a in c for b in c if a <= b]
         for c in zip(*xs)]
grid = list(itertools.product(*sides))
print(len(tight), len(grid))
print(min([empty] + [errs(B) for B in tight]),
      min([empty] + [errs(B) for B in grid]))
```

It prints `255 2025` and `2 2`: 255 candidate boxes from subsets, 2,025 from the grid, and the same best number of mistakes.

**How many subsets?** The number of subsets of at most \(K\) of the \(m\) messages is \(\sum_{k=0}^{K} \binom{m}{k}\), where \(\binom{m}{k}\), “\(m\) choose \(k\)”, counts the ways to pick \(k\) of them. For \(m = 3\) and \(K = 2\): \(1 + 3 + 3 = 7\). Write each subset as a sorted list of its indices, padded with zeros to length \(K\): \(K\) slots, each holding one of \(m + 1\) numbers. Different subsets give different lists, so there are at most \((m + 1)^K\) of them. Here \(7 \le 4^2 = 16\).

```python
import itertools
from math import comb
m, K = 3, 2
subsets = [s for k in range(K + 1)
           for s in itertools.combinations(range(1, m + 1), k)]
tuples = {s + (0,) * (K - len(s)) for s in subsets}
print(len(subsets), sum(comb(m, k) for k in range(K + 1)))
print(len(tuples), (m + 1) ** K)
```

It prints `7 7` and `7 16`. With \(K = 2n\) and \(O(nm)\) work to build and score each box, the runtime is

::: formula
\[ \part{big}{O}\!\left( \part{box}{nm} \, \part{count}{(m+1)^{2n}} \right) = \part{short}{m^{O(n)}} \]

```python
n, m = 2, 100
box = <<box|n * m>>
count = <<count|(m + 1) ** (2 * n)>>
work = <<big|box * count>>
print(f"{work:.3g}", <<short|work <= m ** (3 * n)>>)
```

```text
2.08e+10 True
```

- box: The work to build one box and count its mistakes.
  Here: \(2 \times 100\).
- count: No fewer than the number of boxes to try.
  Here: \(101^4\), about \(1.04 \times 10^8\).
- big: \(O\) hides a constant in front of the product.
  Here: about \(2.08 \times 10^{10}\).
- short: \(m\) raised to at most a constant times \(n\).
  Here: under \(100^{6} = 10^{12}\).
- all: For a fixed dimension, a polynomial in \(m\), but its degree grows with the dimension.
:::

The exact subset counts at real sizes:

```python
from math import comb
for m in (100, 1000):
    for n in (1, 2, 3):
        subsets = sum(comb(m, k) for k in range(2 * n + 1))
        bound = (m + 1) ** (2 * n)
        print(m, n, f"{subsets:.3g}", f"{bound:.3g}")
```

It prints six rows, \(m\), \(n\), the subsets and the bound, from `100 1 5.05e+03 1.02e+04` to `1000 3 1.38e+15 1.01e+18`: every count under its bound, and each step in \(n\) multiplies the count by hundreds at \(m = 100\), by tens of thousands at \(m = 1{,}000\).

For a fixed \(n\), the sample complexity of rectangles is polynomial in \(1/\varepsilon\) and \(\log(1/\delta)\) (lesson 6a’s fundamental theorem, with VC dimension \(2n\)), so this learner runs in time polynomial in \(1/\varepsilon\) and \(1/\delta\). No contradiction with the hardness fact: that one forbids a runtime polynomial in \(n\) as well.
:::

### Build it yourself

Four small programs, standard library only. Fill in the functions and press the button.

::: fold Four programs to write, from brute force to clause features
**1. Exhaustive search over conjunctions.** Write `all_conjunctions(n)`, returning every conjunction over \(n\) features as a frozenset of literals \((i, v)\) (satisfied when feature \(i\) equals \(v\)), plus the all-negative one holding every literal, and `exhaustive_erm(H, S)`, returning the best conjunction and the number of evaluations it made. The data is the eight-message run from “Cross it out”.

```python
import itertools

S = [((1, 1, 0, 0), 1), ((0, 1, 1, 0), 0), ((1, 1, 1, 0), 1),
     ((1, 0, 0, 1), 0), ((0, 0, 1, 0), 0), ((1, 0, 1, 0), 1),
     ((0, 1, 0, 1), 0), ((1, 0, 1, 1), 0)]

def predict(c, x):
    return int(all(x[i] == v for i, v in c))

def all_conjunctions(n): ...
def exhaustive_erm(H, S): ...

if __name__ == "__main__":
    H = all_conjunctions(4)
    assert len(H) == 82
    best, evaluations = exhaustive_erm(H, S)
    assert evaluations == 82 * 8
    assert best == {(0, 1), (3, 0)}
```

**2. Crossing out literals.** Write `eliminate(S, n)`, returning a frozenset of literals \((i, v)\). The data is the eight-message run again, where the answer is “F and not N”, followed by a thousand random sequences in a world of six features.

```python
import random

S = [((1, 1, 0, 0), 1), ((0, 1, 1, 0), 0), ((1, 1, 1, 0), 1),
     ((1, 0, 0, 1), 0), ((0, 0, 1, 0), 0), ((1, 0, 1, 0), 1),
     ((0, 1, 0, 1), 0), ((1, 0, 1, 1), 0)]

def predict(c, x):
    return int(all(x[i] == v for i, v in c))

def eliminate(S, n): ...

if __name__ == "__main__":
    assert eliminate(S, 4) == {(0, 1), (3, 0)}
    assert eliminate([], 3) == {(i, v) for i in range(3)
                                for v in (0, 1)}
    rng = random.Random(0)
    for _ in range(1000):
        feats = rng.sample(range(6), rng.randint(0, 6))
        f = {(i, rng.randint(0, 1)) for i in feats}
        xs = [tuple(rng.randint(0, 1) for _ in range(6))
              for _ in range(rng.randint(0, 30))]
        T = [(x, predict(f, x)) for x in xs]
        h = eliminate(T, 6)
        assert all(predict(h, x) == y for x, y in T)
```

**3. The tightest box and subset search.** Write `tight_box(S)` (return `None` when there is no junk) and `agnostic_box(S)`, returning the best box and its number of mistakes. The noisy sequence adds one far-away junk message and one keep message inside the band.

```python
import itertools

S = [((0.35, 0.25), 1), ((0.6, 0.5), 1), ((0.5, 0.3), 1),
     ((0.75, 0.4), 1), ((0.1, 0.3), 0), ((0.9, 0.5), 0),
     ((0.5, 0.8), 0), ((0.4, 0.1), 0)]
noisy = S + [((0.95, 0.95), 1), ((0.55, 0.35), 0)]

def predict(box, x):
    return int(box is not None and
               all(a <= v <= b for (a, b), v in zip(box, x)))

def errors(box, S):
    return sum(predict(box, x) != y for x, y in S)

def tight_box(S): ...
def agnostic_box(S): ...

if __name__ == "__main__":
    box = tight_box(S)
    assert box == [(0.35, 0.75), (0.25, 0.5)]
    assert errors(box, S) == 0
    assert tight_box([(x, 0) for x, _ in S]) is None
    assert errors(tight_box(noisy), noisy) == 3
    box, err = agnostic_box(noisy)
    assert err == 2 and errors(box, noisy) == 2
```

Notice the assert that expects 3 mistakes. With noise, the tightest box is no longer an ERM: one far-away junk label stretches it, and now three keep messages sit inside.

**4. Learning 3-term DNF through clause features.** Write `psi(x)` (ordered triples, with repetition, so \((2n)^3\) coordinates) and `learn_3dnf(S)`, returning the hypothesis and its set of literals over the clause features.

```python
import itertools, random

n = 8
X = list(itertools.product((0, 1), repeat=n))

def junk(x):
    return int((x[0] and x[1]) or (x[2] and x[3])
               or (x[1] and x[2] and not x[0]))

S = [(x, junk(x)) for x in random.Random(1).choices(X, k=100)]

def psi(x): ...
def learn_3dnf(S): ...

if __name__ == "__main__":
    assert len(psi(X[0])) == 4096
    h_S, h = learn_3dnf(S)
    assert len(h) == 942
    assert all(h_S(x) == y for x, y in S)
    assert sum(h_S(x) != junk(x) for x in X) == 0
    h_small, _ = learn_3dnf(S[:25])
    assert sum(h_small(x) != junk(x) for x in X) == 103
```
:::

### What people get wrong

**“ERM over this class is NP-hard, so the class can’t be learned fast.”** Hardness of ERM rules out fast *proper* learning (when \(RP \ne NP\)), nothing more. 3-term DNF is the counterexample.

**“Realizable or agnostic, it’s the same problem.”** In whether it can be learned at all, yes: both exactly when the VC dimension is finite (the noisy case just asks for more labels). In time, no: \(O(nm)\) against NP-hard, for boxes and for conjunctions.

**“A smaller class is always cheaper.”** Cheaper in labels. 3-term DNF is smaller than 3-CNF and far more expensive to search.

### Concept check

Write something down before you peek. A wrong answer with a reason beats a right one without.

**1. Nothing but keep.** You run crossing out literals on a training sequence with no junk at all. What does it return, what does that rule say, and is it consistent? Then suppose the whole sequence is 1100 twice, once labelled junk and once keep. Does the learner notice? What’s the empirical risk of what it returns?

::: fold Check your answer to question 1
Nothing is ever crossed out, so it returns all \(2n\) literals, which says keep to everything. It’s consistent, since every example is keep. (Its true risk is the chance of junk, which can be large: consistent isn’t correct.) With 1100 labelled both ways, the junk copy leaves F, L, ¬U, ¬N and the keep copy is never read. The learner doesn’t notice. Its rule says junk to 1100, so \(L_S = 1/2\). No rule can do better on those two, but in general, without realizability, the output can be far from an ERM.
:::

**2. Empty terms.** In the proof that a 3-term DNF equals its 3-CNF, the second direction picks a false literal from each term. What if one term is the empty conjunction? And what if it’s \(x_1 \wedge \neg x_1\)?

::: fold Check your answer to question 2
An empty term is always true, so the left side is never 0 and the step that needs a false literal from it never happens. On the right there’s no literal to pick from that term, so there are no clauses at all, and an AND of nothing is 1 by convention. Both sides are 1. The term \(x_1 \wedge \neg x_1\) is always false, and on every message one of \(x_1\), \(\neg x_1\) is false, so the false literal exists. The clauses with \(x_1\) and with \(\neg x_1\) together say exactly “\(v\) or \(w\)”, so the right side equals \(A_2 \vee A_3\), as it should.
:::

**3. Bigger isn’t always dearer.** The 3-CNF route has \(\log |\mathcal H| = (2n)^3 \log 3\), the memorizer \(2^n \log 2\). For \(n = 4\), which needs fewer examples by the guarantee? From which \(n\) on does 3-CNF need fewer? What does that say about the 0.402 after 25 examples with eight features?

::: fold Check your answer to question 3
At \(n = 4\) it’s \(512 \log 3 \approx 562.5\) against \(16 \log 2 \approx 11.1\): the memorizer needs far fewer. At \(n = 15\) it still does (29,663 against 22,713). From \(n = 16\) on, 3-CNF needs fewer (35,999 against 45,426). At \(n = 8\), \(4096 \log 3 \approx 4{,}500\) against \(256 \log 2 \approx 177\): the clause class is huge next to 256 messages, so 25 examples are far too few. The 0.402 isn’t a failure of the method. In a world that small, the clever route is simply the dearer one.
:::

### Problems

Three to chew on, each with a hint and then a solution.

**Problem 1: intervals with noise, in quadratic time.** Intervals on the line are boxes with \(n = 1\): \(h_{a,b}(x) = 1\) exactly when \(a \le x \le b\). Subset search over pairs gives an agnostic ERM in time \(O(m^3)\). Find one that runs in \(O(m^2)\).

::: fold Hint for problem 1
Sort the examples by \(x\). An interval picks a contiguous block. Can running counts give you a block’s mistakes in one step?
:::

::: fold Solution for problem 1
Sort by \(x\), and group equal values, which must be in or out together. Keep running counts of junk and of keep over the groups. For the block of groups \(i\) to \(j\), the mistakes are the keep inside plus the junk outside: two subtractions and one addition. There are \(O(m^2)\) blocks, plus the empty interval, whose mistakes are all the junk. Sorting costs \(O(m \log m)\), so the total is \(O(m^2)\). (One pass that looks for the block with the most junk minus keep does even better.)
:::

**Problem 2: intersections of halfspaces are hard to fit.** A halfspace in \(\mathbb R^n\) labels \(x\) by the sign of \(\langle w, x \rangle + b\), where \(\langle w, x \rangle = w_1 x_1 + \dots + w_n x_n\) (lesson 9a studies them). Let \(\mathcal H_k^n\) be the intersections of \(k\) halfspaces: positive when all \(k\) are. Given a graph with vertices \(v_1, \dots, v_n\), build a training sequence: for each vertex, the unit vector \(e_i\) (1 in coordinate \(i\), 0 elsewhere) labelled negative; for each edge \((v_i, v_j)\), the point \((e_i + e_j)/2\) labelled positive. Show that some \(h \in \mathcal H_k^n\) has empirical risk 0 exactly when the graph can be coloured with \(k\) colours with no edge joining two of the same colour. Conclude that ERM over \(\mathcal H_k^n\) is NP-hard for every \(k \ge 3\).

::: fold Hint for problem 2
If \(h\) has no mistakes, each \(e_i\) is rejected by at least one of the \(k\) halfspaces. Use that as its colour. What happens to the midpoint of two points that the same halfspace rejects?
:::

::: fold Solution for problem 2
**From a rule to a colouring.** Each \(e_i\) is negative, so some halfspace rejects it: colour \(v_i\) with the first one that does. Suppose an edge joins two vertices of colour \(t\). The points that halfspace \(t\) rejects form a convex set, so it rejects their midpoint too. Then \(h\) labels the edge point negative, but it’s labelled positive. So no such edge exists.

**From a colouring to a rule.** For each colour \(t\), let \(w_{t,i} = -1\) if \(v_i\) has colour \(t\) and 0 otherwise, with \(b = 0.6\). A vertex point of colour \(t\) gets \(-1 + 0.6 < 0\) from halfspace \(t\), so it’s negative. An edge point has at most one end of colour \(t\), so every halfspace gives it at least \(-0.5 + 0.6 > 0\): positive.

**Conclusion.** The sequence has \(|V| + |E|\) examples and is built in polynomial time. Running ERM on it and checking for zero mistakes would decide \(k\)-colouring, which is NP-hard for \(k \ge 3\).
:::

**Problem 3 (harder): efficient proper learning puts ERM in RP.** Suppose \(A\) properly PAC learns \(\mathcal H\) in time polynomial in \(n\), \(1/\varepsilon\) and \(1/\delta\). Show that “is there an \(h \in \mathcal H\) with no mistakes on this \(S\)?” is in RP. Conclude that if that question is NP-hard, there is no such learner unless \(NP = RP\).

::: fold Hint for problem 3
Invent a distribution: each example of \(S\) with equal chance. How small must \(\varepsilon\) be so that “true risk at most \(\varepsilon\)” means “no mistakes at all”?
:::

::: fold Solution for problem 3
Let \(\mathcal D\) pick one of the \(|S|\) examples uniformly, and run \(A\) on draws from it with \(\varepsilon = 1/(2|S|)\) and \(\delta = 1/2\). One mistake already costs \(1/|S| > \varepsilon\). So true risk at most \(\varepsilon\) under this \(\mathcal D\) means no mistakes on \(S\). Stop \(A\) if it runs past its time bound, then check the returned \(h\) on \(S\), which takes polynomial time. Answer yes exactly when it makes no mistakes.

If no rule in \(\mathcal H\) fits \(S\), we never say yes, because \(A\) is proper and its \(h\) is in \(\mathcal H\). If one does, \(\mathcal D\) is realizable and we say yes with probability at least \(1/2\). The time is polynomial in \(n\) and \(|S|\). That’s RP. So an NP-hard question of this kind would give \(NP \subseteq RP\), and since \(RP \subseteq NP\), \(NP = RP\).
:::
