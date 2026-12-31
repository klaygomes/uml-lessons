# Multiclass Learnability

## Three hundred folders

The certificate is barely filed when the product team walks in. The filter will no longer answer junk or keep. It will file every message into one of **300 folders**: invoices, newsletters, travel, receipts, one for each project, and junk. It’s [lesson 17a](../../17a-multiclass/3-page/3-page.html)’s four-folder filter grown up, with one list of weights per folder, on messages described by 30 numbers.

It works. Then the launch review asks: “How many labelled messages does it need, and how sure can you be?”

You reach for the theorem of [lesson 28](../../28-fundamental-theorem-proof/3-page/3-page.html): the labels a class needs grow with its VC dimension. Then you reread the definition: a set counts when the class can label it *in every possible way*, with two labels. Your filter says “folder 17” or “folder 243”. The VC dimension isn’t even defined for it.

**What replaces shattering when there are hundreds of answers?**

## Two folders per message

Let’s shrink the mail room until it fits in your hand. The scoring service of [lesson 6a](../../06a-vc-dimension/3-page/3-page.html) now returns an **urgency score** between 0 and 1, and there are three folders: low, normal, urgent. A rule picks two **cut points**, \(t_1 \le t_2\). A message is low when its score is at most \(t_1\), urgent when it’s above \(t_2\), and normal in between. Call these rules **urgency levels**.

Take two messages, scoring 0.3 and 0.7. By analogy with junk or keep, you’d ask for every way of filing the two: \(3 \times 3 = 9\). These rules will never manage it, because a higher score never gets a lower folder. With \(k\) folders and a set \(C\) of messages there are \(k^{|C|}\) filings (\(|C|\) counts the messages), and hardly any sensible class manages them all.

So ask for less. For each message, you choose just **two** folders, a first choice and a second. Then the rules have to produce **every mix**: any message can get its first choice or its second, whatever the others get. On each message it’s a yes-or-no question again.

Your turn. Which two folders would you choose for each?

[[lab]]

Notice that picking the folders was part of the game: a class chooses its most flattering pairs, and then has no excuses.

## The Natarajan dimension

Time to write the game down. The folders are now the numbers \([k] = \{1, 2, \dots, k\}\), so \(k\) is how many there are. A rule is a function \(h: \mathcal X \to [k]\): a message from \(\mathcal X\) goes in, a folder number comes out. All such functions together are written \([k]^{\mathcal X}\), and \(\mathcal H \subseteq [k]^{\mathcal X}\) says that your class \(\mathcal H\) is some of them.

**Definition (shattering, many labels).** A finite set of messages \(C \subseteq \mathcal X\) is **shattered** by \(\mathcal H \subseteq [k]^{\mathcal X}\) if there are two functions \(f_0, f_1: C \to [k]\) (your first and second choice for each message), with \(f_0(x) \ne f_1(x)\) for every \(x \in C\), such that for every subset \(B \subseteq C\) some rule \(h \in \mathcal H\) satisfies

::: formula
\[ \part{all}{h(x) = \begin{cases} \part{first}{f_0(x)} & \text{if } \part{inb}{x \in B}, \\ \part{second}{f_1(x)} & \text{if } \part{out}{x \in C \setminus B}. \end{cases}} \]

```python
from itertools import combinations_with_replacement, product

C = [0.3, 0.7]                    # your two messages
cuts = combinations_with_replacement([0, 0.5, 1], 3)
H = [tuple(1 + sum(x > t for t in c) for x in C) for c in cuts]
f0, f1 = [1, 3], [2, 4]           # two folders per message
found = []
for in_B in product([True, False], repeat=2):
    mix = tuple(<<first|f0[i]>> <<inb|if in_B[i]>>
                <<out|else>> <<second|f1[i]>> for i in range(2))
    found.append(<<all|mix in H>>)
print(found)
```

```text
[True, True, True, True]
```

- first: The first choice for message \(x\).
  Here: urgency levels again, now with a fourth folder, “critical”. First choices: folder 1 for 0.3, folder 3 for 0.7.
- second: The second choice, always a different folder.
  Here: folder 2 for 0.3, folder 4 for 0.7.
- inb: \(B\) is the set of messages that get their first choice. It’s only a name for one mix.
  Here: \(B = \{0.3\}\) asks for folder 1 on 0.3 and folder 4 on 0.7.
- out: \(C \setminus B\), “\(C\) minus \(B\)”, is the other messages of \(C\).
  Here: with that \(B\), the message scoring 0.7.
- all: **One rule of the class produces exactly this mix.** And every \(B\) needs one.
  Here: four subsets, and each has its rule.
:::

**Definition (Natarajan dimension).** The **Natarajan dimension** of \(\mathcal H\), written \(\mathrm{Ndim}(\mathcal H)\), is the largest size of a set \(C \subseteq \mathcal X\) that \(\mathcal H\) shatters in this sense, and \(\infty\) if there are shattered sets of every finite size.

Natarajan introduced it in 1989. In plain words: **the most messages on which the class can play every mix of two folders, with folders of your choosing.**

For urgency levels with \(k\) folders it’s \(k - 1\).

And with two folders? The two choices have to be both labels, so “every mix” is “every labelling”. **With two labels, the Natarajan dimension is the VC dimension.** Nothing old was thrown away.

::: fold Urgency levels: why it is exactly k − 1
[[diagram:two-choices]]

**Proposition (urgency levels).** For \(k \ge 2\) urgency folders on scores in \([0, 1]\), \(\mathrm{Ndim} = k - 1\).

The class is \(\{h_{\mathbf t}\}\) over all cut points \(t_1 \le \dots \le t_{k-1}\), with

::: formula
\[ \part{h}{h_{\mathbf t}(x)} = \part{one}{1} + \part{count}{\left|\part{set}{\{ j \in [k-1] : \part{above}{x > t_j} \}}\right|} \]

```python
t, x = [0.5, 1.0], 0.7
above = [j for j, tj in enumerate(t, 1) if <<above|x > tj>>]
<<h|folder>> = <<one|1>> + <<count|len(<<set|above>>)>>
print(folder)
```

```text
2
```

- above: Is the score above this cut point?
  Here: \(0.7 > 0.5\) yes, \(0.7 > 1.0\) no.
- set: All the cut points the score is above (the colon reads “such that”).
  Here: \(\{1\}\).
- count: The bars count them.
  Here: 1.
- one: Above no cut point means folder 1.
  Here: \(1 + 1 = 2\).
- h: The folder of message \(x\).
  Here: 2, normal.
- all: **A message’s folder is one more than the number of cut points below its score.**
  Here: folder 2.
:::

*Proof.* Lower bound: take scores \(0 < c_1 < \dots < c_{k-1}\) and the choices \(f_0(c_i) = i\), \(f_1(c_i) = i + 1\). Any mix gives \(c_i\) a folder in \(\{i, i+1\}\), so the folders never go down as the score goes up: message \(i\) gets at most \(i + 1\) and message \(i + 1\) gets at least \(i + 1\). And every non-decreasing filing \(\ell_1 \le \dots \le \ell_r\) of scores \(c_1 < \dots < c_r\) is some urgency level: put the cut point \(t_j\) at the largest score whose folder is at most \(j\), or at 0, below all the scores, if there is none. A score \(c_i\) with folder \(\ell_i\) is then above exactly the cut points \(t_1, \dots, t_{\ell_i - 1}\) (for \(j < \ell_i\), the score at \(t_j\) has a smaller folder, so it is lower; for \(j \ge \ell_i\), \(t_j\) is at or above \(c_i\)), and the formula gives \(1 + (\ell_i - 1) = \ell_i\). So a set of \(k - 1\) messages is shattered.

Upper bound: suppose \(r\) scores \(c_1 < \dots < c_r\) are shattered, and call message \(i\)’s two choices \(\mathrm{lo}_i < \mathrm{hi}_i\). For each \(i < r\), the mix taking \(\mathrm{hi}_i\) on \(c_i\) and \(\mathrm{lo}_{i+1}\) on \(c_{i+1}\) is achieved by some urgency level, which never files a higher score lower, so \(\mathrm{hi}_i \le \mathrm{lo}_{i+1}\). Put end to end, \(1 \le \mathrm{lo}_1 < \mathrm{hi}_1 \le \mathrm{lo}_2 < \dots < \mathrm{hi}_r\), which is \(r\) strict steps, so \(\mathrm{hi}_r \ge r + 1\). Since \(\mathrm{hi}_r \le k\), we get \(r \le k - 1\). \(\blacksquare\)

With \(k = 2\) folders, urgency levels are lesson 6a’s thresholds, whose VC dimension is 1. To show that a dimension is at least \(r\), you need one set of \(r\) messages and one good choice of pairs. To show it’s no more than \(r\), you must defeat every set of \(r + 1\) messages and every choice.

A brute-force checker agrees for two, three and four folders. It stores each rule as the tuple of folders it gives to five scores, tries every set \(C\) and every unordered pair of folders per message (swapping the two choices only renames \(B\)), and tests all the mixes:

```python
from itertools import combinations, product

def shatters(H, C, k):
    H_C = {tuple(h[x] for x in C) for h in H}
    pairs = list(combinations(range(1, k + 1), 2))
    return any(all(tuple(p[b] for p, b in zip(fs, B)) in H_C
                   for B in product([0, 1], repeat=len(C)))
               for fs in product(pairs, repeat=len(C)))

def ndim(H, X, k):
    sizes = range(len(X) + 1)
    return max(r for r in sizes if any(
        shatters(H, C, k) for C in combinations(X, r)))

def levels(n, k):
    return [h for h in product(range(1, k + 1), repeat=n)
            if list(h) == sorted(h)]

print([ndim(levels(5, k), range(5), k) for k in (2, 3, 4)])
```

It prints `[1, 2, 3]`.
:::

::: fold Two labels: the proof, and a check on 300 random classes
**Proposition (two labels).** If \(k = 2\), then \(\mathrm{Ndim}(\mathcal H) = \mathrm{VCdim}(\mathcal H)\).

*Proof.* With only two labels, \(f_0(x) \ne f_1(x)\) means that \(\{f_0(x), f_1(x)\}\) is the whole label set at every point. So the mixes are exactly all \(2^{|C|}\) labellings of \(C\), and a set shattered in the new sense is shattered in lesson 6a’s sense. Conversely, if \(\mathcal H\) shatters \(C\) in lesson 6a’s sense, take \(f_0\) constantly the first label and \(f_1\) constantly the second. The two notions of shattering coincide, so their largest shattered sets do too. \(\blacksquare\)

In the code, \(\mathcal H_C\) is lesson 6a’s **restriction** of the class to \(C = \{c_1, \dots, c_r\}\), the list of different answers it gives there:

\[ \mathcal H_C = \{ (h(c_1), \dots, h(c_r)) : h \in \mathcal H \}. \]
Tip: One list of answers per rule, on the messages of C, with duplicates kept once.

```python
import random
from itertools import combinations, product

def shatters(H, C, k):
    H_C = {tuple(h[x] for x in C) for h in H}
    pairs = list(combinations(range(1, k + 1), 2))
    return any(all(tuple(p[b] for p, b in zip(fs, B)) in H_C
                   for B in product([0, 1], repeat=len(C)))
               for fs in product(pairs, repeat=len(C)))

def vc_shatters(H, C):
    return len({tuple(h[x] for x in C) for h in H}) == 2 ** len(C)

rng, every = random.Random(1), list(product([1, 2], repeat=4))
sets = [C for r in range(5) for C in combinations(range(4), r)]
classes = [rng.sample(every, rng.randint(1, 16))
           for _ in range(300)]
print(all(shatters(H, C, 2) == vc_shatters(H, C)
          for H in classes for C in sets))
```

It prints `True`.
:::

## A short list of rules

Why would this number buy anything? [Lesson 6b](../../06b-growth-function/3-page/3-page.html) worked because a class with a small VC dimension can produce only *polynomially* many labellings of \(m\) messages, not all \(2^m\). Does a small Natarajan dimension do the same?

Count a small case. Four messages can be filed into three folders in \(3^4 = 81\) ways, and the class of all of them has Natarajan dimension 4. A class of dimension 1 on those messages has 36 rules at most:

**Natarajan’s lemma.** Let the set of messages \(\mathcal X\) be finite and \(\mathcal H \subseteq [k]^{\mathcal X}\). Then

::: formula
\[ \part{size}{|\mathcal H|} \le \part{msgs}{|\mathcal X|^{\part{d}{\mathrm{Ndim}(\mathcal H)}}} \cdot \part{pairs}{k^{2\,\mathrm{Ndim}(\mathcal H)}} \]

```python
n, k, d = 4, 3, 1
<<d|dim = d>>
<<msgs|by_messages = n ** dim>>
<<pairs|by_folders = k ** (2 * dim)>>
<<size|at_most>> = by_messages * by_folders
print(at_most, k ** n)
```

```text
36 81
```

- d: The Natarajan dimension, \(d\) for short. It sits in both exponents.
  Here: \(d = 1\).
- msgs: The number of messages, to the power \(d\).
  Here: \(4^1 = 4\).
- pairs: The number of folders, to the power \(2d\): one factor \(k^2\), more than the number of folder pairs, per dimension.
  Here: \(3^2 = 9\).
- size: The number of rules in the class.
  Here: at most 36, against 81 filings.
- all: **A class of dimension \(d\) on \(n\) messages has at most \(n^d k^{2d}\) rules: a polynomial in \(n\), not \(k^n\).**
  Here: \(36 < 81\).
:::

**Why it’s true.** Hide one message and call it \(x_0\). Many rules now look the same. What’s left of a rule on the other messages is its **trace**.

[[diagram:natarajan-split]]

Count each trace once, and once more for every pair of folders it can take at \(x_0\). A trace with one possible folder was one rule, counted once. A trace with three was three rules, and it’s counted four times: once, plus its pairs \(\{1,2\}\), \(\{1,3\}\), \(\{2,3\}\). Never too few. So the rules are at most the traces plus, for each pair of folders, the pile of traces that can take both. (The figure writes \(\mathcal H_{\mathcal X'}\) for the traces and \(\mathcal H_{ij}\) for a pile.)

Each of these is a smaller problem. The traces live on one message fewer, with dimension at most \(d\). A pile has dimension at most \(d - 1\): whatever it shatters, put \(x_0\) back with the pair as its two choices, and the whole class shatters one message more. Keep hiding messages until none are left to hide, add up, and you stay under \(n^d k^{2d}\) for \(n\) messages.

Try it with three messages and \(d = 1\). Each pile has dimension 0, so it holds one trace at most. With three folders there are three piles: at most 3 rules more than there are traces.

::: fold The full proof of Natarajan’s lemma: the splitting step, then induction
Fix one message \(x_0\), and let \(\mathcal X' = \mathcal X \setminus \{x_0\}\). Write \(\mathcal H_{\mathcal X'}\) for the set of traces, the functions on \(\mathcal X'\) that rules leave behind. For two folders \(i < j\), let \(\mathcal H_{ij}\) be the traces that can be completed *both* with \(x_0 \mapsto i\) and with \(x_0 \mapsto j\) inside \(\mathcal H\) (\(x_0 \mapsto i\) reads “\(x_0\) is filed in folder \(i\)”).

**Splitting step.**

::: formula
\[ \part{all}{|\mathcal H|} \le \part{traces}{|\mathcal H_{\mathcal X'}|} + \part{sum}{\sum_{1 \le i < j \le k}} \part{both}{|\mathcal H_{ij}|} \]

```python
from itertools import combinations

H = [(1, 1), (2, 1), (3, 1), (1, 2)]   # x0 comes first
<<traces|traces = {h[1:] for h in H}>>
ends = {i: {h[1:] for h in H if h[0] == i} for i in (1, 2, 3)}
extra = <<sum|sum(<<both|len(ends[i] & ends[j])>>
            for i, j in combinations((1, 2, 3), 2))>>
print(<<all|len(H)>>, len(traces), extra)
```

```text
4 2 3
```

- traces: The rules with \(x_0\) cut off, duplicates kept once.
  Here: two traces, (1) and (2).
- both: The traces that can end in folder \(i\) and also in folder \(j\).
  Here: trace (1) can do it for each of the three pairs.
- sum: Add that up over every pair of folders.
  Here: 3.
- all: **The class is no bigger than its traces, plus one for every trace and every pair of folders it can take at \(x_0\).**
  Here: \(4 \le 2 + 3\).
:::

Why it holds: take a trace that the class completes in \(t\) ways, with \(t\) different folders at \(x_0\). It contributes \(t\) on the left. On the right it contributes 1 among the traces, plus 1 for each of the \(t(t-1)/2\) pairs among its folders. And \(t \le 1 + t(t-1)/2\) for every whole number \(t \ge 1\), because the difference is \((t-1)(t-2)/2\), which is 0 for \(t = 1\) and \(t = 2\) and positive beyond. Summing over all traces gives the inequality.

*Proof of the lemma.* We prove a slightly more flexible statement: for every whole number \(d \ge 0\), every class on \(n \ge 1\) messages with \(\mathrm{Ndim} \le d\) has at most \(n^d k^{2d}\) members. The lemma is the case \(d = \mathrm{Ndim}(\mathcal H)\). (If \(\mathcal X\) is empty, there is only one function on it, and the lemma reads \(1 \le 1\) with the convention \(0^0 = 1\).)

*Case \(d = 0\).* If two rules differed at some message \(x\), the single message \(\{x\}\) would be shattered, with the two folders they give it as its choices. So all rules agree everywhere, \(|\mathcal H| \le 1 = n^0 k^0\).

*Case \(n = 1\), \(d \ge 1\).* A class on one message has at most \(k\) members, and \(k \le k^{2d}\).

*Induction step, \(n \ge 2\), \(d \ge 1\).* Assume the statement for all classes on \(n - 1\) messages, and apply the splitting step. Two facts about the pieces:

1. \(\mathrm{Ndim}(\mathcal H_{\mathcal X'}) \le d\). A set \(C \subseteq \mathcal X'\) shattered by the traces is shattered by \(\mathcal H\) with the same choices, because each trace comes from a rule that agrees with it on \(C\).
2. \(\mathrm{Ndim}(\mathcal H_{ij}) \le d - 1\). Suppose \(\mathcal H_{ij}\) shatters \(C \subseteq \mathcal X'\) with choices \(f_0, f_1\). Extend them to \(C \cup \{x_0\}\) by \(f_0(x_0) = i\) and \(f_1(x_0) = j\), which differ. Take any \(B \subseteq C \cup \{x_0\}\). Some trace \(g \in \mathcal H_{ij}\) gives the required mix on \(C\) (for the set \(B \setminus \{x_0\}\)). Since \(g\) is in \(\mathcal H_{ij}\), both completions, \(g\) with \(x_0 \mapsto i\) and \(g\) with \(x_0 \mapsto j\), are in \(\mathcal H\): use the first if \(x_0 \in B\) and the second otherwise. So \(\mathcal H\) shatters \(C \cup \{x_0\}\), one message more than \(C\). Since \(\mathcal H\) shatters nothing larger than \(d\), \(|C| + 1 \le d\).

By the induction hypothesis, \(|\mathcal H_{\mathcal X'}| \le (n-1)^d k^{2d}\) and each \(|\mathcal H_{ij}| \le (n-1)^{d-1} k^{2(d-1)}\). There are \(k(k-1)/2 \le k^2\) pairs \(i < j\). So

::: formula
\[ \begin{gathered} |\mathcal H| \le \part{tr}{(n-1)^d k^{2d}} + \part{pr}{k^2 (n-1)^{d-1} k^{2d-2}} \\ = \part{fac}{k^{2d} (n-1)^{d-1} \big( (n - 1) + 1 \big)} \\ = \part{n}{k^{2d}\, n\, (n-1)^{d-1}} \le \part{end}{k^{2d} n^d} \end{gathered} \]

```python
n, k, d = 5, 3, 2
traces = <<tr|(n - 1) ** d * k ** (2 * d)>>
pairs = <<pr|k**2 * (n - 1) ** (d - 1) * k ** (2 * d - 2)>>
factored = <<fac|k ** (2 * d) * (n - 1) ** (d - 1) * ((n - 1) + 1)>>
tidy = <<n|k ** (2 * d) * n * (n - 1) ** (d - 1)>>
end = <<end|k ** (2 * d) * n ** d>>
print(traces + pairs, factored, tidy, end)
```

```text
1620 1620 1620 2025
```

- tr: The induction’s bound for the traces.
  Here: \(16 \cdot 81 = 1296\).
- pr: At most \(k^2\) pairs, times the bound for each \(\mathcal H_{ij}\).
  Here: \(9 \cdot 4 \cdot 9 = 324\).
- fac: Both terms share \(k^{2d}(n-1)^{d-1}\). Take it out.
  Here: still 1620.
- n: What is left in the bracket is \(n\).
  Here: \(81 \cdot 5 \cdot 4 = 1620\).
- end: And \((n-1)^{d-1} \le n^{d-1}\).
  Here: \(1620 \le 2025\).
- all: **The traces and the pairs together never outgrow \(n^d k^{2d}\).**
  Here: the induction closes.
:::

\(\blacksquare\)

Two checks in Python. The splitting step on 1,000 random classes of filings of four messages into three folders:

```python
import random
from itertools import combinations, product

rng, n, k = random.Random(2), 4, 3
every = list(product(range(1, k + 1), repeat=n))
holds = []
for _ in range(1000):
    H = set(rng.sample(every, rng.randint(1, 40)))
    rest = {h[1:] for h in H}
    tails = {i: {h[1:] for h in H if h[0] == i}
             for i in range(1, k + 1)}
    both = sum(len(tails[i] & tails[j])
               for i, j in combinations(range(1, k + 1), 2))
    holds.append(len(H) <= len(rest) + both)
print(all(holds), len(holds))
```

It prints `True 1000`. And the lemma itself on 200 random classes, with the dimension found by brute force, keeping the worst ratio \(|\mathcal H| / (n^d k^{2d})\) for each \(d\):

```python
import random
from itertools import combinations as comb, product

def ndim(H, n, k):
    pairs = list(comb(range(1, k + 1), 2))
    def sh(C):
        H_C = {tuple(h[x] for x in C) for h in H}
        return any(all(tuple(p[b] for p, b in zip(fs, B)) in H_C
                       for B in product((0, 1), repeat=len(C)))
                   for fs in product(pairs, repeat=len(C)))
    return max(r for r in range(n + 1)
               if any(sh(C) for C in comb(range(n), r)))

rng, n, k = random.Random(2), 4, 3
every = list(product(range(1, k + 1), repeat=n))
worst = {}
for _ in range(200):
    H = rng.sample(every, rng.randint(1, 30))
    d = ndim(H, n, k)
    r = len(H) / (n ** d * k ** (2 * d))
    worst[d] = round(max(worst.get(d, 0), r), 4)
print(sorted(worst.items()))
```

It prints `[(0, 1.0), (1, 0.1667), (2, 0.017), (3, 0.0006)]`. No ratio goes above 1. The 1 at \(d = 0\) is a one-rule class, where the lemma is exact. For urgency levels with three folders on five scores it allows \(5^2 \cdot 3^4 = 2{,}025\) rules, and there are 21.
:::

## What the launch review gets

With a dimension and a count, the fundamental theorem of lesson 6a comes back. In one sentence: **the labels a class needs grow with its Natarajan dimension \(d\), the ceiling carries an extra logarithm with the number of folders \(k\) inside, and floor and ceiling are each multiplied by a fixed number nobody has told us.** Here are both ends for your 300 folders.

[[diagram:theorem-bounds]]

The review’s labels are clean, so here is that half exactly.

**The multiclass fundamental theorem, clean labels.** There are fixed numbers \(C_1, C_2 > 0\), the same for every class, such that the following holds. Take any class \(\mathcal H\) of rules into \(k \ge 2\) folders with \(\mathrm{Ndim}(\mathcal H) = d\), where \(1 \le d < \infty\), a small enough error \(\varepsilon > 0\) that you accept, and a small enough chance of failure \(\delta > 0\). If some rule in \(\mathcal H\) is perfect, the labels needed, \(m_{\mathcal H}(\varepsilon, \delta)\), satisfy the bounds below. The floor needs \(d \ge 2\).

::: formula
\[ \begin{gathered} \part{floor}{C_1 \frac{d + \log(1/\delta)}{\varepsilon}} \le m_{\mathcal H}(\varepsilon, \delta) \\ \le \part{ceil}{C_2 \frac{\part{dl}{d \log\left( \part{inside}{kd/\varepsilon} \right)} + \log(1/\delta)}{\part{eps}{\varepsilon}}} \end{gathered} \]

```python
from math import log

k, eps, delta = 300, 0.05, 0.05
d_low, d_high = 8671, 9000        # your filter's d is in between
inside = <<inside|k * d_high / eps>>
dl = <<dl|d_high * log(inside)>>
<<floor|floor = (d_low + log(1 / delta)) / eps>>
<<ceil|ceiling = (dl + log(1 / delta)) / <<eps|eps>>>>
print(round(floor), round(ceiling))   # times C1 and C2
```

```text
173480 3204869
```

- inside: Folders times dimension over tolerance, inside the logarithm.
  Here: 54 million.
- dl: The dimension times that logarithm.
  Here: \(9{,}000 \times 17.8\), with the largest \(d\) your filter can have.
- eps: With a perfect rule around, you divide by \(\varepsilon\), not \(\varepsilon^2\).
  Here: 0.05.
- floor: No learner can promise with fewer, times \(C_1\).
  Here: about 170,000, with the smallest \(d\) your filter can have.
- ceil: Any ERM manages with this many, times \(C_2\).
  Here: about 3.2 million.
- all: **The labels needed grow with \(d\), and the ceiling carries one extra logarithm.**
  Here: neither number is a label count until you know \(C_1\) and \(C_2\).
:::

That last condition is real. If the only rules are the constant ones, then \(d = 1\), and a single clean label tells you the folder.

::: fold The whole theorem: noisy labels and uniform convergence too
**The multiclass fundamental theorem.** There are absolute constants \(C_1, C_2 > 0\) such that, for every class \(\mathcal H \subseteq [k]^{\mathcal X}\) with \(k \ge 2\) folders and \(\mathrm{Ndim}(\mathcal H) = d\), where \(1 \le d < \infty\), and all small enough \(\varepsilon, \delta > 0\), the following hold.

*Uniform convergence:* \(\mathcal H\) has the uniform convergence property, with

\[ C_1 \frac{d + \log(1/\delta)}{\varepsilon^2} \le m^{\mathrm{UC}}_{\mathcal H}(\varepsilon, \delta) \le C_2 \frac{d \log k + \log(1/\delta)}{\varepsilon^2}. \]
Tip: The labels needed for every rule’s training score to be close to its true score: at least the dimension’s worth, at most that with log k, both over epsilon squared.

*Agnostic PAC learning* (no rule need be perfect): \(\mathcal H\) is agnostic PAC learnable, with

::: formula
\[ \part{floor}{C_1 \frac{d + \log(1/\delta)}{\varepsilon^2}} \le \part{m}{m_{\mathcal H}(\varepsilon, \delta)} \le \part{ceil}{C_2 \frac{\part{dk}{d \log k} + \part{conf}{\log(1/\delta)}}{\part{eps}{\varepsilon^2}}} \]

```python
from math import log

k, eps, delta = 300, 0.05, 0.05
d_low, d_high = 8671, 9000
dk = <<dk|d_high * log(k)>>
conf = <<conf|log(1 / delta)>>
eps2 = <<eps|eps ** 2>>
<<floor|floor = (d_low + conf) / eps2>>
<<ceil|ceiling = (dk + conf) / eps2>>
print(<<m|round(floor), round(ceiling)>>)
```

```text
3469598 20534815
```

- dk: The dimension, times the logarithm of the number of folders.
  Here: \(9{,}000 \times \log 300\), with the largest \(d\) your filter can have.
- conf: The price of confidence. \(\log\) is the natural logarithm.
  Here: \(\log 20 \approx 3\).
- eps: Halve the tolerance and the labels go up four times.
  Here: \(0.0025\).
- floor: No learner manages with fewer, times an unknown \(C_1\).
  Here: about 3.5 million times \(C_1\), with the smallest \(d\).
- ceil: Any ERM manages with this many, times an unknown \(C_2\).
  Here: about 20.5 million, times \(C_2\).
- m: The labels really needed sit between the two.
  Here: we only know the two shapes.
- all: **The labels needed grow with the dimension. Between floor and ceiling there is only a \(\log k\).**
  Here: a gap of about 6, before the constants.
:::

*PAC learning* (some rule in \(\mathcal H\) is perfect): \(\mathcal H\) is PAC learnable, with

\[ \begin{gathered} C_1 \frac{d + \log(1/\delta)}{\varepsilon} \le m_{\mathcal H}(\varepsilon, \delta) \\ \le C_2 \frac{d \log(kd/\varepsilon) + \log(1/\delta)}{\varepsilon}, \end{gathered} \]
Tip: The clean-label bounds again: both over epsilon, not epsilon squared.

where the floor needs \(d \ge 2\).

Here \(m^{\mathrm{UC}}_{\mathcal H}\) is lesson 4’s sample size, enough for *every* rule’s training score to be within \(\varepsilon\) of its true score, and \(m_{\mathcal H}\) is the labels the best learner needs, both with probability at least \(1 - \delta\). \(C_1\) and \(C_2\) are fixed numbers, the same for every class; the theorem doesn’t say what they are.
:::

So, with finitely many folders, **a class can be learned exactly when its Natarajan dimension is finite, and every ERM learns it.** At the same \(d\), ten times the folders, 3,000 instead of 300, multiplies \(\log k\) by only 1.4. But your filter doesn’t keep the same \(d\). It has a list of weights for every folder, so ten times the folders is about ten times the dimension, and about ten times the labels, up to a logarithm.

**Why the ceilings hold.** Lesson 6b’s proof only looks at which of your messages a rule gets right, and Natarajan’s lemma says there are polynomially few ways to answer them.

**Why the floors hold.** A yes-or-no problem hides inside the folder problem. On a shattered set, let “yes” mean “the first choice” and “no” mean “the second”. A learner for your folders can then pose as a learner for *all* yes/no labellings of those \(d\) messages, and lesson 28 proved that nothing learns those cheaply.

Both proofs are folded below. One honest note: the exact logarithms of the ceilings, and the \(d/\varepsilon\) part of the clean-label floor, are stated here and not proved.

::: fold The ceilings: uniform convergence from Natarajan’s count
Lesson 6b proved a weaker form of the two-label theorem, with \(1/\delta\) where \(\log(1/\delta)\) belongs: with probability at least \(1 - \delta\), every \(h\) has \(|L_{\mathcal D}(h) - L_S(h)| \le (4 + 2\sqrt{\log \tau_{\mathcal H}(2m)})/(\delta\sqrt{2m})\), where the **growth function** \(\tau_{\mathcal H}(2m)\) is the largest \(|\mathcal H_C|\) over sets \(C\) of \(2m\) points. Look back at Step 4 of its proof. The only thing it used about the class was that, once the \(2m\) training and ghost examples are fixed, each example’s 0-1 loss depends on \(h\) only through \(h\)’s label on that example’s message, so the number of distinct loss vectors is at most \(|\mathcal H_C|\). That is just as true with 300 folders: whether \(h\) files message \(x_i\) correctly depends only on \(h(x_i)\). So the same theorem holds for multiclass classes.

The restriction \(\mathcal H_C\) is a class on at most \(2m\) messages that can’t shatter more than \(\mathcal H\) does, so Natarajan’s lemma gives \(|\mathcal H_C| \le (2m)^d k^{2d}\). Taking logs, with probability at least \(1 - \delta\), for every \(h \in \mathcal H\),

::: formula
\[ \part{gap}{|L_{\mathcal D}(h) - L_S(h)|} \le \frac{4 + 2\sqrt{\part{count}{d \log(2m) + 2d \log k}}}{\part{bottom}{\delta\sqrt{2m}}} \]

```python
from math import log, sqrt

d, k, delta = 2, 3, 0.1
for m in (10**3, 10**5, 10**7):
    count = <<count|d * log(2 * m) + 2 * d * log(k)>>
    bottom = <<bottom|delta * sqrt(2 * m)>>
    print(m, <<gap|round((4 + 2 * sqrt(count)) / bottom, 4)>>)
```

```text
1000 2.8741
100000 0.3295
10000000 0.0365
```

- count: The log of Natarajan’s count on \(2m\) messages.
  Here: \(d = 2\), \(k = 3\), three urgency folders.
- bottom: It grows like \(\sqrt m\), so the bound shrinks.
  Here: \(0.1\sqrt{2m}\).
- gap: How far any rule’s training score can be from its true score.
  Here: 2.87 at a thousand labels, 0.037 at ten million.
- all: **The gap shrinks like \(\sqrt{d(\log m + \log k)/m}\), for every rule at once.**
  Here: useless at first, but it goes to zero.
:::

Going to zero is all a uniform convergence property needs: for any \(\varepsilon\) there is an \(m\) beyond which the bound is under \(\varepsilon\). So finite Natarajan dimension and finitely many folders give uniform convergence, and by [lesson 4](../../04-uniform-convergence/3-page/3-page.html) any ERM is then a successful agnostic learner.

The sharper rates of the theorem come from running lesson 28’s proofs with Natarajan’s \((2m)^d k^{2d}\) in the place of Sauer’s \((2em/d)^d\): its \(\varepsilon\)-net argument gives the realizable ceiling, \(d\log(kd/\varepsilon)\) and all, and its Rademacher argument gives an agnostic ceiling with \(d\log(kd/\varepsilon)\) where the theorem has \(d\log k\) (Problem 3). Removing that extra \(\log(d/\varepsilon)\) needs the chaining that lesson 28 left unproved for two labels too.
:::

::: fold The floors: the disguise, with its proof
Suppose \(\mathrm{Ndim}(\mathcal H) = d\), shown by a set \(C\) of \(d\) messages and choices \(f_0, f_1\). Picture a two-label problem on \(C\): label 1 means “it belongs in its first choice”, label 0 “in its second”. The class of *all* yes/no functions on \(C\) has VC dimension \(d\), and lesson 28’s floor says it can’t be learned agnostically with fewer than \((d + \log(1/\delta))/(1024\,\varepsilon^2)\) labels, for \(\varepsilon \le 1/(8\sqrt2)\) and \(\delta \le 1/8\).

[[diagram:disguise]]

**Proposition (the disguise).** Fix \(C, f_0, f_1\) as above and let \(A\) be any multiclass learner. Define a two-label learner \(A'\): given yes/no examples \((x, b)\) with \(x \in C\), relabel each as \((x, f_0(x))\) if \(b = 1\) and \((x, f_1(x))\) if \(b = 0\), run \(A\) to get \(h\), and return \(g(x) = \mathbb 1[h(x) = f_0(x)]\) (the **indicator** \(\mathbb 1[\cdot]\) is 1 when the statement inside holds and 0 otherwise). Then for every distribution \(\mathcal D'\) on \(C \times \{0, 1\}\), with \(\mathcal D\) the relabelled distribution, \(L_{\mathcal D'}(g) - \min_{b'} L_{\mathcal D'}(b') \le L_{\mathcal D}(h) - \min_{h' \in \mathcal H} L_{\mathcal D}(h')\), where \(b'\) ranges over all yes/no functions on \(C\).

In plain words: **the disguised learner is never further from the best than the multiclass one.**

*Proof.* Two facts. First, \(g\) errs only where \(h\) errs. On an example whose label is the first choice, \(g\) is wrong exactly when \(h(x) \ne f_0(x)\), that is, exactly when \(h\) is wrong. On an example whose label is the second choice, \(g\) is wrong when \(h(x) = f_0(x)\), and then \(h(x) \ne f_1(x)\), so \(h\) is wrong too. Taking expectations, \(L_{\mathcal D'}(g) \le L_{\mathcal D}(h)\).

Second, the best yes/no function is no better than the best rule in \(\mathcal H\). For each yes/no function \(b'\) on \(C\), shattering gives an \(h' \in \mathcal H\) taking \(f_0\) where \(b' = 1\) and \(f_1\) where \(b' = 0\). Since \(h'(x)\) is always one of the two choices, \(h'\) is wrong on an example exactly when \(b'\) is, so \(L_{\mathcal D}(h') = L_{\mathcal D'}(b')\), and therefore \(\min_{h'} L_{\mathcal D}(h') \le \min_{b'} L_{\mathcal D'}(b')\). Subtracting the second fact from the first gives the claim. \(\blacksquare\)

Both facts on 100,000 random examples with five folders:

```python
import random

rng, k, n = random.Random(0), 5, 100_000
g_errs = h_errs = g_only = 0
for _ in range(n):
    f0, f1 = rng.sample(range(1, k + 1), 2)
    y, h = rng.choice([f0, f1]), rng.randint(1, k)
    g_wrong = (h == f0) != (y == f0)
    g_errs, h_errs = g_errs + g_wrong, h_errs + (h != y)
    g_only += g_wrong and h == y
print(round(g_errs / n, 4), round(h_errs / n, 4), g_only)
```

It prints `0.5014 0.8014 0`: the disguised learner errs on about half the examples, the multiclass one on about 80%, and no example has \(g\) wrong while \(h\) is right.

So if \(A\) agnostically learns \(\mathcal H\) with \(m\) examples, then \(A'\) agnostically learns a two-label class of VC dimension \(d\) with \(m\) examples, and lesson 28’s floor forces \(m \ge (d + \log(1/\delta))/(1024\,\varepsilon^2)\): \(C_1 = 1/1024\) works. In the realizable case the same disguise works: if \(\mathcal D'\) is labelled by some \(b'\), then \(\mathcal D\) is labelled by the matching \(h'\), and \(L_{\mathcal D'}(g) \le L_{\mathcal D}(h)\), so any two-label realizable floor on those \(d \ge 2\) messages carries over. The one lesson 6a stated has \(\varepsilon\) in place of \(\varepsilon^2\) (lesson 28 proved only its \(\log(1/\delta)\) part, as a problem). For uniform convergence, remember from lesson 4 that an \(\varepsilon/2\)-representative sample makes any ERM \(\varepsilon\)-accurate, so \(m_{\mathcal H}(\varepsilon, \delta) \le m^{\mathrm{UC}}_{\mathcal H}(\varepsilon/2, \delta)\). Writing \(\varepsilon'\) for \(\varepsilon/2\), \(m^{\mathrm{UC}}_{\mathcal H}(\varepsilon', \delta) \ge m_{\mathcal H}(2\varepsilon', \delta) \ge C_1 (d + \log(1/\delta))/(4\varepsilon'^2)\): the first floor, with the constant divided by 4.

And if the dimension is infinite, there is a shattered set of every size \(d\), each hiding all yes/no functions on \(d\) messages, so no sample size is enough: the class isn’t learnable.
:::

### And the dimension of your filter?

The review still needs \(d\). The rule of thumb: **the Natarajan dimension is about the number of weights.** Your filter keeps 30 weights for each of 300 folders, 9,000 in all, and its dimension is between 8,671 and 9,000, as long as the 30 numbers describing a message can be any real numbers.

So the honest answer to the review is not a number but a rule: ten times the weights, about ten times the labels. The shapes, about 170,000 and 3.2 million, still wait for \(C_1\) and \(C_2\), and that floor is mostly the part we didn’t prove.

Why at most 9,000? For each shattered message, subtract the features of its second choice from those of its first. The first choice beats the second when the weights score that difference above zero. So the weights act as a yes/no rule on those difference vectors, and such a rule in 9,000 dimensions can’t give every yes/no pattern to 9,001 of them.

::: fold Linear multiclass predictors: the theorem and its proof
Your filter is lesson 17a’s **linear multiclass predictor** with every weight vector allowed. In this fold, as there, \(d\) is the length of the feature vectors. A **class-sensitive feature mapping** \(\Psi: \mathcal X \times [k] \to \mathbb R^d\) turns a message \(x\) and a folder \(i\) into a vector \(\Psi(x, i)\), a weight vector \(\mathbf w\) scores the pair by the inner product \(\langle \mathbf w, \Psi(x, i) \rangle\), and the message goes to the folder with the highest score. The class is

::: formula
\[ \part{cls}{\mathcal H_\Psi} = \left\{ \part{map}{x \mapsto} \part{arg}{\operatorname*{argmax}_{i \in [k]}} \part{score}{\langle \mathbf w, \Psi(x, i) \rangle} \;:\; \part{any}{\mathbf w \in \mathbb R^d} \right\} \]

```python
psi = {1: (1, 0), 2: (0, 1), 3: (-1, -1)}   # one message
w = (0.2, 0.9)                              # one rule
score = {i: <<score|w[0] * a + w[1] * b>> for i, (a, b) in psi.items()}
print(<<arg|max(score, key=score.get)>>)
```

```text
2
```

- score: Weights times features, added up, for one folder.
  Here: 0.2, 0.9 and −1.1.
- arg: The folder with the largest score; a tie goes to the smallest folder number.
  Here: folder 2.
- map (no code): “\(x\) goes to …” names the function that does this for every message.
  Here: the program does it for one message.
- any (no code): Any vector of \(d\) real numbers may be the weights.
  Here: we tried one.
- cls (no code): One function for each weight vector.
  Here: \(d = 2\).
- all: **One rule per weight vector, each filing a message in its highest-scoring folder.**
  Here: this \(\mathbf w\) says folder 2.
:::

**Theorem (linear multiclass predictors).** \(\mathrm{Ndim}(\mathcal H_\Psi) \le d\).

**Lemma (no \(d + 1\) vectors).** No \(d + 1\) vectors \(\mathbf u_1, \dots, \mathbf u_{d+1} \in \mathbb R^d\) are shattered by the class of yes/no rules \(\mathbf v \mapsto \mathbb 1[\langle \mathbf w, \mathbf v \rangle \ge 0]\), \(\mathbf w \in \mathbb R^d\).

*Proof.* Any \(d + 1\) vectors in \(\mathbb R^d\) are linearly dependent: there are numbers \(a_1, \dots, a_{d+1}\), not all zero, with \(\sum_i a_i \mathbf u_i = \mathbf 0\). Flipping the signs of all the \(a_i\) if necessary, the set \(I = \{i : a_i > 0\}\) is not empty; let \(J = \{i : a_i < 0\}\). Suppose some \(\mathbf w\) labels every \(\mathbf u_i\) with \(i \in I\) as 0 (so \(\langle \mathbf w, \mathbf u_i \rangle < 0\)) and every \(\mathbf u_j\) with \(j \in J\) as 1 (so \(\langle \mathbf w, \mathbf u_j \rangle \ge 0\)). Then

::: formula
\[ \begin{gathered} \part{zero}{0} = \Big\langle \mathbf w, \part{dep}{\sum_i a_i \mathbf u_i} \Big\rangle \\ = \part{pos}{\sum_{i \in I} a_i \langle \mathbf w, \mathbf u_i \rangle} + \part{neg}{\sum_{j \in J} a_j \langle \mathbf w, \mathbf u_j \rangle} < 0 \end{gathered} \]

```python
u, a = [(1, 0), (0, 1), (1, 1)], [1, 1, -1]
w = (-2, -3)          # says no to u1, u2: they are I
dot = lambda v: w[0] * v[0] + w[1] * v[1]
dep = <<dep|[sum(c * v[t] for c, v in zip(a, u)) for t in (0, 1)]>>
pos = <<pos|sum(c * dot(v) for c, v in zip(a, u) if c > 0)>>
neg = <<neg|sum(c * dot(v) for c, v in zip(a, u) if c < 0)>>
print(dep, pos, neg, dot(u[2]) >= 0)
```

```text
[0, 0] -5 5 False
```

- dep: The dependency: this mix of the vectors is the zero vector.
  Here: \(\mathbf u_1 + \mathbf u_2 - \mathbf u_3 = \mathbf 0\).
- zero (no code): So its inner product with anything is 0.
  Here: the left end of the chain.
- pos: Positive numbers times negative scores: below zero, and there is at least one term.
  Here: \(-2 - 3 = -5\).
- neg: Negative numbers times scores of at least zero: zero or below.
  Here: \(\mathbf w\) says no to \(\mathbf u_3\) too, so this sum is \(+5\) and the total is 0. To say yes to \(\mathbf u_3\) it would have to make this \(\le 0\), and no \(\mathbf w\) can.
- all: **If all of \(I\) got “no” and all of \(J\) got “yes”, zero would be smaller than zero.**
  Here: the labelling “0, 0, 1” can’t happen.
:::

The first sum has at least one term, each positive times negative, and the second has negative times non-negative terms, so the total is below 0. That’s impossible: the dependency forbids one labelling, so the vectors are not shattered. \(\blacksquare\)

A hundred thousand random \(\mathbf w\) on those three vectors agree:

```python
import random

u = [(1, 0), (0, 1), (1, 1)]
rng, seen = random.Random(0), set()
for _ in range(100_000):
    w = (rng.uniform(-1, 1), rng.uniform(-1, 1))
    seen.add(tuple(int(w[0] * a + w[1] * b >= 0) for a, b in u))
print(len(seen), sorted(set(
    (a, b, c) for a in (0, 1) for b in (0, 1) for c in (0, 1))
    - seen))
```

It prints `6 [(0, 0, 1), (1, 1, 0)]`: the two missing labellings are the forbidden one and its mirror, from the same dependency with the signs flipped.

*Proof of the theorem.* Let \(C\) be shattered by \(\mathcal H_\Psi\) with choices \(f_0, f_1\). For each \(x \in C\) define the **difference vector**

\[ \rho(x) = \Psi(x, f_0(x)) - \Psi(x, f_1(x)). \]
Tip: The features of the first choice minus those of the second, so its score is the first choice’s lead.

[[diagram:difference-vector]]

Now the ties. Split \(C\) into \(C_<\), the messages whose first choice has the smaller folder number, and \(C_>\), the rest. Take weights \(\mathbf w\) that pick one of the two choices at \(x\).

- If \(x \in C_<\): picking \(f_0(x)\) means its score is the largest, so \(\langle \mathbf w, \rho(x) \rangle \ge 0\). Picking \(f_1(x)\) means \(f_1(x)\) has the largest score and no smaller folder number ties it; \(f_0(x)\) has a smaller number, so its score is strictly lower: \(\langle \mathbf w, \rho(x) \rangle < 0\).
- If \(x \in C_>\): by the same reasoning with the roles swapped, picking \(f_1(x)\) means \(\langle \mathbf w, -\rho(x) \rangle \ge 0\), and picking \(f_0(x)\) means \(\langle \mathbf w, -\rho(x) \rangle < 0\).

So set \(\mathbf u(x) = \rho(x)\) on \(C_<\) and \(\mathbf u(x) = -\rho(x)\) on \(C_>\). The rule \(\mathbb 1[\langle \mathbf w, \mathbf u(x) \rangle \ge 0]\) says yes exactly on the messages of \(C_<\) where \(f_0\) was picked and the messages of \(C_>\) where \(f_1\) was picked. As \(B\) runs over all subsets of \(C\), that yes-set, \((B \cap C_<) \cup (C_> \setminus B)\), also runs over all subsets of \(C\) (the map flips membership on \(C_>\) and keeps it on \(C_<\), and doing it twice gives \(B\) back). So the vectors \(\mathbf u(x)\) are shattered. They are also all different: two messages with the same vector would always get the same answer and could not be split. By the lemma there are at most \(d\) of them, so \(|C| \le d\). \(\blacksquare\)
:::

::: fold One list of weights per folder: the floor of 8,671
This is lesson 17a’s **multivector construction**: with messages \(\mathbf x \in \mathbb R^n\) and \(k\) folders, \(\Psi(\mathbf x, y) \in \mathbb R^{kn}\) is \(k\) blocks of \(n\) entries, all zero except block \(y\), which holds \(\mathbf x\):

::: formula
\[ \part{psi}{\Psi(\mathbf x, y)} = \big[\, \part{before}{\underbrace{0, \dots, 0}_{(y-1)n}},\ \part{x}{\underbrace{x_1, \dots, x_n}_{n}},\ \part{after}{\underbrace{0, \dots, 0}_{(k-y)n}} \,\big] \]

```python
x, y, k = [5, 7], 2, 3
n = len(x)
<<psi|psi>> = <<before|[0] * ((y - 1) * n)>> + <<x|x>> + <<after|[0] * ((k - y) * n)>>
print(psi)
```

```text
[0, 0, 5, 7, 0, 0]
```

- before: One block of zeros for each folder before \(y\).
  Here: two zeros.
- x: The message’s own \(n\) numbers, in block \(y\).
  Here: 5, 7.
- after: Zeros for the folders after.
  Here: two zeros.
- psi: A vector of \(kn\) entries.
  Here: 6 entries.
- all: **One weight list per folder, and each folder scores the message with its own.**
  Here: folder 2 reads entries 3 and 4.
:::

**Corollary (multivector).** For the multivector construction with \(n\) features and \(k\) folders,

\[ (k - 1)(n - 1) \le \mathrm{Ndim}(\mathcal H_\Psi) \le kn. \]
Tip: The dimension is at least about, and at most exactly, the number of weights.

For your filter, between \(299 \times 29 = 8{,}671\) and \(300 \times 30 = 9{,}000\).

*Proof.* The upper bound is the theorem with \(d = kn\). For the lower bound we shatter \((k-1)(n-1)\) messages explicitly. Use the message \(\mathbf x(i, j)\), for \(i \in [k-1]\) and \(j \in [n-1]\), with a 1 in feature \(j\), the number \(i\) in the last feature, and zeros elsewhere. Choices: \(f_0 = i\) and \(f_1 = i + 1\).

Fix a column \(j\) and look at the scores of \(\mathbf x(1, j), \dots, \mathbf x(k-1, j)\). Folder \(y\) scores \(\mathbf x(i, j)\) as \(w_{y,j} + i\, w_{y,n}\): a straight line in \(i\), with intercept \(a_y = w_{y,j}\) and slope \(w_{y,n}\). Set every slope to \(w_{y,n} = y\), shared by all columns. Lines \(y\) and \(y + 1\) cross where \(a_y + iy = a_{y+1} + i(y+1)\), at \(i = a_y - a_{y+1}\); call that crossing \(s_y\). For \(i < s_y\) line \(y\) is strictly higher, for \(i > s_y\) line \(y + 1\) is. Now choose, for each \(i\), \(s_i = i + 0.4\) if the mix wants folder \(i\) at \(\mathbf x(i, j)\), and \(s_i = i - 0.4\) if it wants \(i + 1\); then set \(a_1 = 0\) and \(a_{y+1} = a_y - s_y\). The crossings increase strictly, \(s_i \le i + 0.4 < i + 0.6 \le s_{i+1}\).

Take the message \(\mathbf x(i, j)\) and suppose the mix wants folder \(i\), so \(i < s_i\); also \(s_{i-1} \le i - 0.6 < i\). Comparing neighbors, line \(i\) beats \(i + 1\) (as \(i < s_i\)), which beats \(i + 2\) (as \(i < s_{i+1}\)), and so on up; and line \(i\) beats \(i - 1\) (as \(i > s_{i-1}\)), which beats \(i - 2\), and so on down. All strictly, so folder \(i\) wins with no tie. The case where the mix wants \(i + 1\) is the same argument with \(s_i < i < s_{i+1}\). Each column’s intercepts are chosen on their own, through the entries \(w_{y,j}\), so every mix over all \((k-1)(n-1)\) messages is achieved. \(\blacksquare\)

Python builds the weights for every one of the \(2^6\) mixes with \(k = 4\) folders and \(n = 3\) features:

```python
from itertools import product

k, n = 4, 3
pts = [(i, j) for i in range(1, k) for j in range(1, n)]

def x(i, j):
    return [int(c == j) for c in range(1, n)] + [i]

def realize(want):
    w = {y: [0.0] * (n - 1) + [y] for y in range(1, k + 1)}
    for (i, j), label in want.items():
        t = i + 0.4 if label == i else i - 0.4
        w[i + 1][j - 1] = w[i][j - 1] - t
    return w

ok = 0
for B in product([0, 1], repeat=len(pts)):
    want = {p: p[0] + b for p, b in zip(pts, B)}
    w = realize(dict(sorted(want.items())))
    s = {p: [sum(a * b for a, b in zip(w[y], x(*p)))
             for y in range(1, k + 1)] for p in pts}
    ok += all(s[p].index(max(s[p])) + 1 == want[p]
              and s[p].count(max(s[p])) == 1 for p in pts)
print(len(pts), ok, 2 ** len(pts))
```

It prints `6 64 64`: six messages, all 64 mixes achieved, each with a single winner.
:::

::: fold Filters built from yes-or-no filters: one-versus-all and every reduction
Lesson 17a’s **one-versus-all** trains one yes/no filter per folder and files a message in a folder whose filter says yes, breaking ties (several yeses, or none) by the smallest folder number. (Lesson 17a wrote the answers as \(+1\) and \(-1\); here yes is 1 and no is 0, which picks the same folder.) If each filter comes from a class \(\mathcal H_{\mathrm{bin}}\) of VC dimension \(d\), the multiclass class is

::: formula
\[ \begin{gathered} \mathcal H^{\mathrm{OvA}, k}_{\mathrm{bin}} = \big\{ \part{build}{T(h_1, \dots, h_k)} : \\ \part{from}{h_1, \dots, h_k \in \mathcal H_{\mathrm{bin}}} \big\} \\ T(h_1, \dots, h_k)(x) = \part{arg}{\operatorname*{argmax}_{i \in [k]}} \part{ans}{h_i(x)} \end{gathered} \]

```python
from itertools import product

H_bin = [lambda x, t=t: int(x > t) for t in (0.2, 0.8)]
rules = <<from|list(product(H_bin, repeat=3))>>

def <<build|T>>(hs, x):
    answers = <<ans|[h(x) for h in hs]>>
    return <<arg|1 + answers.index(max(answers))>>

print(len(rules), T((H_bin[1], H_bin[0], H_bin[0]), 0.5))
```

```text
8 2
```

- ans: Each filter’s yes (1) or no (0).
  Here: 0, 1, 1.
- arg: The folder with the largest answer, ties to the smallest number.
  Here: folders 2 and 3 tie, so 2.
- build: The folder rule built from the \(k\) filters.
  Here: one of the rules.
- from: Every choice of \(k\) filters.
  Here: \(2^3 = 8\).
- all: **Every filer you can assemble from \(k\) yes/no filters, one per folder.**
  Here: 8 choices.
:::

One-versus-all is one of many **multiclass-to-binary reductions**: train \(l\) yes/no filters and let a fixed rule \(r: \{0,1\}^l \to [k]\) turn their answers into a folder. All-pairs from lesson 17a is another, with \(l = \binom{k}{2}\). The class is

::: formula
\[ \begin{gathered} \mathcal H^{r}_{\mathrm{bin}} = \big\{ R(h_1, \dots, h_l) : \\ h_1, \dots, h_l \in \mathcal H_{\mathrm{bin}} \big\} \\ R(h_1, \dots, h_l)(x) = \part{r}{r}\big(\part{ans}{h_1(x), \dots, h_l(x)}\big) \end{gathered} \]

```python
def r(bits):                  # first yes wins, else folder 1
    return 1 + bits.index(1) if 1 in bits else 1

filters = [lambda x, t=t: int(x > t) for t in (0.8, 0.2, 0.2)]
x = 0.5
answers = <<ans|[h(x) for h in filters]>>
print(answers, <<r|r(answers)>>)
```

```text
[0, 1, 1] 2
```

- ans: The \(l\) filters answer.
  Here: 0, 1, 1.
- r: The fixed rule reads the answers and names a folder.
  Here: folder 2.
- all: **Every filer you can build by asking \(l\) yes/no filters and combining their answers with a fixed rule.**
  Here: with \(r\) the position of the first 1, this is one-versus-all, \(l = k\).
:::

**Lemma (reductions).** If \(\mathrm{VCdim}(\mathcal H_{\mathrm{bin}}) = d\) and \(ld \ge 4\), then \(\mathrm{Ndim}(\mathcal H^{r}_{\mathrm{bin}}) \le 3\, l d \log(l d)\). In particular, \(\mathrm{Ndim}(\mathcal H^{\mathrm{OvA},k}_{\mathrm{bin}}) \le 3kd\log(kd)\) when \(kd \ge 4\).

For 300 one-versus-all filters from a class with \(d = 30\), that is about 245,800.

*Proof.* We use Sauer’s lemma in a form that holds for every \(c\), not only \(c \ge d\): a class of VC dimension \(d\) produces at most \(\sum_{i \le d}\binom{c}{i} \le (c + 1)^d\) labellings of \(c\) points. (Each \(\binom{c}{i} \le c^i \le \binom{d}{i} c^i\), and the binomial theorem sums \(\sum_{i \le d} \binom{d}{i} c^i\) to \((c + 1)^d\).)

Let \(C\) be shattered, and count the folder vectors \(|(\mathcal H^r_{\mathrm{bin}})_C|\) two ways. From below: the \(2^{|C|}\) mixes are all different vectors on \(C\), because \(f_0(x) \ne f_1(x)\) at every message. Each is achieved, so \(|(\mathcal H^r_{\mathrm{bin}})_C| \ge 2^{|C|}\). From above: a rule’s folders on \(C\) are determined by its \(l\) filters’ answers on \(C\), which are \(l\) labellings from \((\mathcal H_{\mathrm{bin}})_C\). There are at most \(|(\mathcal H_{\mathrm{bin}})_C|^l\) ways to choose them, and Sauer gives \(|(\mathcal H_{\mathrm{bin}})_C| \le (|C| + 1)^d\). Together,

::: formula
\[ \part{mix}{2^{|C|}} \le \part{vec}{\left|(\mathcal H^r_{\mathrm{bin}})_C\right|} \le \part{lab}{\left|(\mathcal H_{\mathrm{bin}})_C\right|^{l}} \le \part{sauer}{(|C| + 1)^{ld}} \]

```python
c, l, d = 4, 4, 1            # 4 threshold filters on 4 scores
mixes = <<mix|2 ** c>>
labellings = <<lab|(c + 1) ** l>>     # thresholds: exactly c + 1 each
top = <<sauer|(c + 1) ** (l * d)>>
print(mixes, labellings, top)
```

```text
16 625 625
```

- mix: What a shattered set needs.
  Here: 16.
- vec (no code): The folder vectors the reduction really produces on \(C\): at least the mixes, at most what the filters can do.
  Here: somewhere between 16 and 625.
- lab: One labelling per filter, \(l\) of them.
  Here: \(5^4 = 625\).
- sauer: Sauer’s bound, raised to the \(l\)-th power.
  Here: \(5^4\), the same, since thresholds have \(d = 1\).
- all: **A shattered set needs \(2^{|C|}\) folder vectors, but \(l\) filters can only make polynomially many.**
  Here: fine at \(c = 4\). It stops being fine as \(c\) grows.
:::

Write \(c = |C|\) and \(D = ld\); taking logs, \(c \log 2 \le D \log(c + 1)\). It remains to see that this forces \(c \le 3D\log D\) when \(D \ge 4\). Let \(\phi(c) = c\log 2 - D\log(c+1)\); we know \(\phi(c) \le 0\), and we show \(\phi(c) > 0\) for every \(c > 3D\log D\). The slope of \(\phi\) is \(\log 2 - D/(c + 1)\), positive once \(c + 1 > D/\log 2 \approx 1.44D\); and \(3D\log D \ge 3D\log 4 > 4D\), so \(\phi\) is increasing beyond \(c_0 = 3D\log D\). At \(c_0\), \(\phi(c_0) \ge 0\) says \(2^{c_0} \ge (c_0 + 1)^D\). The left side is \(e^{3D\log D \cdot \log 2} = (D^{3\log 2})^D\), so taking \(D\)-th roots it is the inequality \(D^{3\log 2} \ge 3D\log D + 1\). With \(3\log 2 \approx 2.079\), at \(D = 4\) the left side is 17.9 and the right side 17.6; and the left side’s slope, \(2.079 D^{1.079}\), beats the right side’s, \(3\log D + 3\), for every \(D \ge 4\): at \(D = 4\) it is 9.3 against 7.2, and from there the left slope rises faster, since the slopes’ own rates of change are \(2.24 D^{0.079} \ge 2.24\) against \(3/D \le 0.75\). So \(\phi(c) > 0\) for \(c > c_0\), hence \(c \le 3D \log D\). \(\blacksquare\)

The condition \(D \ge 4\) is real, not decoration: at \(D = 1, 2, 3\) the counting allows sets larger than \(3D\log D\). The largest \(c\) it allows, next to \(3D\log D\), and the last step checked numerically:

```python
from math import log

def largest_c(D):
    c = 0
    while (c + 1) * log(2) <= D * log(c + 2):
        c += 1
    return c

for D in (1, 2, 3, 4, 10, 300, 9000):
    print(D, largest_c(D), round(3 * D * log(D), 1))
print(all(D ** (3 * log(2)) >= 3 * D * log(D) + 1
          for D in range(4, 10 ** 5)))
```

It prints

```
1 1 0.0
2 5 4.2
3 10 9.9
4 16 16.6
10 59 69.1
300 3536 5133.4
9000 155193 245834.5
True
```

How tight is it? Take one-versus-all with \(k = 4\) folders over lesson 6a’s thresholds (VC dimension 1) on six scores, every rule built and the dimension found by brute force:

```python
from itertools import combinations as comb, product

def ndim(H, n, k):
    pairs = list(comb(range(1, k + 1), 2))
    def sh(C):
        H_C = {tuple(h[x] for x in C) for h in H}
        return any(all(tuple(p[b] for p, b in zip(fs, B)) in H_C
                       for B in product((0, 1), repeat=len(C)))
                   for fs in product(pairs, repeat=len(C)))
    return max(r for r in range(n + 1)
               if any(sh(C) for C in comb(range(n), r)))

n, k = 6, 4
H_bin = [tuple(int(x > t) for x in range(n))
         for t in range(-1, n)]

def T(hs):
    return tuple(1 + max(range(k), key=lambda i: (hs[i][x], -i))
                 for x in range(n))

H_ova = {T(hs) for hs in product(H_bin, repeat=k)}
print(len(H_bin), len(H_bin) ** k, len(H_ova), ndim(H_ova, n, k))
```

It prints `7 2401 204 4`: seven threshold labellings, \(7^4 = 2{,}401\) ways to choose four filters, only 204 different folder rules. The dimension is 4, equal to \(kd\), well under the lemma’s 16.6. For some binary classes one-versus-all is far smaller than \(kd\) (Problem 1), and for halfspaces it really is of order \(kd\) (Problem 2).

[[diagram:ova-count]]
:::

## Two learners, no mistakes

The theorem’s ceiling speaks for *every* ERM at once, and the price of that is the \(\log k\) in it. Watch what happens when \(k\) gets silly.

This week the team ships **auto-folders**. A user picks a group of senders, and their mail goes into a folder named after that group. Everyone else’s mail stays in the inbox. Each rule is one group \(A\):

\[ h_A(x) = \begin{cases} A & \text{if } x \in A, \\ \ast & \text{if } x \notin A. \end{cases} \]
Tip: Mail from a sender in the group goes to the folder named after the group; anything else gets the star, the inbox.

With 1,000 senders there are \(2^{1000}\) possible groups, and so that many folder names, counting the inbox. Yet the class is tiny in Natarajan’s sense: **its dimension is 1.** A rule can name only one group, so two messages can never be switched independently.

::: fold The class in full, and why its dimension is 1
The domain \(\mathcal X\) is the set of senders, finite or infinite. If it’s infinite, a group must be **finite or cofinite**: either \(A\) is finite or everything outside \(A\) is. Write \(\mathcal P_f(\mathcal X)\) for the collection of such groups (with a finite \(\mathcal X\), every group qualifies). The labels are the groups themselves, plus the special label \(\ast\), “inbox”. The class is \(\mathcal H_{\mathrm{auto}} = \{h_A : A \in \mathcal P_f(\mathcal X)\}\), and \(h_\emptyset\), with the empty group, keeps everything in the inbox.

**Proposition.** If \(\mathcal X\) has at least one sender, \(\mathrm{Ndim}(\mathcal H_{\mathrm{auto}}) = 1\).

*Proof.* One sender \(x\) is shattered with choices \(\{x\}\) and \(\ast\): use \(h_{\{x\}}\) and \(h_\emptyset\). Now suppose two senders \(x_1, x_2\) were shattered. Every rule gives each sender either the inbox or the name of its own group, and a rule that names a group at both senders names the *same* group at both. At least one choice at \(x_1\) is a group name, say \(A\) (the two choices differ, so they are not both \(\ast\)). Likewise \(x_2\) has a group-name choice \(A'\). The mix taking \(A\) at \(x_1\) and \(A'\) at \(x_2\) needs a rule naming two groups at once, so \(A = A'\), and the rule is \(h_A\) with both senders in \(A\). But then the mix taking \(A\) at \(x_1\) and the *other* choice at \(x_2\) needs a rule naming \(A\) at \(x_1\), which must be \(h_A\), and \(h_A\) gives \(x_2\) the label \(A\) too, not the other choice. No rule achieves it, so no two senders are shattered. \(\blacksquare\)

A brute-force check with four senders and all 16 groups:

```python
from itertools import combinations as comb, product

n = 4
groups = [frozenset(g) for r in range(1, n + 1)
          for g in comb(range(n), r)] + [frozenset()]
H = [tuple(A if x in A else "*" for x in range(n))
     for A in groups]
labels = list(groups[:-1]) + ["*"]

def shatters(C):
    H_C = {tuple(h[x] for x in C) for h in H}
    return any(all(tuple(p[b] for p, b in zip(fs, B)) in H_C
                   for B in product((0, 1), repeat=len(C)))
               for fs in product(comb(labels, 2), repeat=len(C)))

sizes = [r for r in (1, 2)
         if any(shatters(C) for C in comb(range(n), r))]
print(len(H), len(labels), sizes)
```

It prints `16 16 [1]`: 16 rules, 16 labels in use, and the only shattered size among 1 and 2 is 1.
:::

Today nobody has made a folder yet, so the truth is “everything in the inbox”, and your 120 labelled messages all say *inbox*. Any group made of senders you didn’t see fits every one of them.

::: talk
**Good ERM:** Every label says inbox. When I don’t know a sender, their mail stays in the inbox.

**Bad ERM:** Why? I got every label right too. All the senders I never saw can share a folder of their own.

**Good ERM:** Nobody made that folder.

**Bad ERM:** Nobody said they didn’t. Zero training mistakes. I’m an ERM, you’re an ERM.

**Good ERM:** Lesson 6a said that for junk or keep, every ERM learns if anything does.

**Bad ERM:** Exactly. Same class, same labels, same theorem. We’re twins.
:::

Your teammate shipped Bad ERM. And the mail is lopsided: one all-staff sender writes 90% of it, and 999 quiet senders share the rest evenly. The review wants this promise: **at most 5% of new mail misfiled, with 95% confidence, on at most 120 labels.** And your manager pays for every label.

[[lab-act2]]

### Why one of them drowns

**Good ERM**, the cautious learner, can only go wrong when a user’s folder holds more than a share \(\varepsilon\) of the mail and none of your \(m\) messages came from it. One message misses it with probability below \(1 - \varepsilon\), all \(m\) with probability below \((1 - \varepsilon)^m\). Neither the number of senders nor the number of folders appears. About \(\log(1/\delta)/\varepsilon\) labels are enough: **60** here, 59 to be exact.

**Bad ERM**, the eager learner, hides everyone it hasn’t seen. With \(m\) labels it has seen at most \(m\) of the 999 quiet senders, so for \(m\) up to 499, at least half of them are hidden, and that’s 5% of the mail or more. Not bad luck: every training sequence does it. To end under 5% in 95 runs out of 100, it needs about **7,400** labels on this mail, since only one message in ten comes from a quiet sender.

The theorem didn’t lie to Bad ERM. The folder names number \(2^{1000}\), so \(\log k = 1000 \log 2 \approx 693\), and a ceiling for every ERM has to pay for the worst one.

So here is what breaks, compared with junk or keep, even though this class has dimension 1:

- **Two ERMs can need wildly different numbers of labels.** Which one you ship is now part of the learner.
- **With infinitely many senders, one ERM learns and another never does.** Then the class is learnable but has no uniform convergence, something finitely many folders never allow.

::: fold The two claims, stated and proved, with their simulations
Suppose the truth is \(h_A\), and the training sequence \(S\) contains a message labelled with a group name. The only group name a rule can output is its own, so that name must be \(A\), and only \(h_A\) outputs it: *every* ERM returns the truth. ERMs can differ only when every label is \(\ast\):

\[ S = \big( (x_1, \ast), \dots, (x_m, \ast) \big). \]
Tip: A training sequence in which every message stayed in the inbox.

Then any \(h_B\) whose group \(B\) avoids every training sender is consistent. Two choices:

- \(A_{\mathrm{good}}(S) = h_\emptyset\): keep everything in the inbox.
- \(A_{\mathrm{bad}}(S) = h_{\{x_1, \dots, x_m\}^c}\): one folder for every sender not seen. Here \({}^c\) is the **complement**, everyone else. It is cofinite, so the rule is in the class.

Both return \(h_A\) when a group name shows up, so both are ERMs.

Here they are on one training sequence of 60 labels, from 1,000 senders of whom one writes 90% of the mail:

```python
import random

rng, n, m = random.Random(0), 1000, 60
p = [0.9] + [0.1 / (n - 1)] * (n - 1)
senders = rng.choices(range(n), weights=p, k=m)
seen = set(senders)
L_bad = sum(p[x] for x in range(n) if x not in seen)
L_good = 0.0
print(len(seen), round(L_bad, 4), L_good)
```

It prints `9 0.0992 0.0`: 60 labels showed only 9 senders, and the bad ERM hides the mail of the other 991.

**Claim (the good ERM).** Let \(\varepsilon, \delta \in (0, 1)\), let \(\mathcal D\) be any distribution over senders, and let the truth be any \(h_A \in \mathcal H_{\mathrm{auto}}\). If

\[ m \ge \frac{\log(1/\delta)}{\varepsilon}, \]
Tip: The labels are at least the log of one over the failure chance, divided by the tolerance: nothing about senders or folders.

then with probability at least \(1 - \delta\) over \(S \sim \mathcal D^m\), \(L_{\mathcal D}(A_{\mathrm{good}}(S)) \le \varepsilon\).

*Proof.* \(A_{\mathrm{good}}\) returns either \(h_A\) (true risk 0) or \(h_\emptyset\). It returns \(h_\emptyset\) only when no training sender is in \(A\), and \(h_\emptyset\) errs exactly on mail from \(A\), so \(L_{\mathcal D}(h_\emptyset) = \mathcal D(A)\), the chance that a message comes from \(A\). So a failure needs two things: \(\mathcal D(A) > \varepsilon\), and all \(m\) independent draws outside \(A\). If \(\mathcal D(A) \le \varepsilon\), failure is impossible. Otherwise each draw lands outside \(A\) with probability \(1 - \mathcal D(A) < 1 - \varepsilon\), and by independence all \(m\) do with probability less than \((1 - \varepsilon)^m\). Finally \(1 - \varepsilon \le e^{-\varepsilon}\) (the line \(1 - u\) lies below the curve \(e^{-u}\), touching at \(u = 0\)), so

::: formula
\[ \part{p}{(1 - \varepsilon)^m} \le \part{e}{e^{-\varepsilon m}} \le \part{l}{e^{-\log(1/\delta)}} = \part{d}{\delta} \]

```python
from math import exp, log

eps, delta, m = 0.05, 0.05, 60
p = <<p|(1 - eps) ** m>>
e = <<e|exp(-eps * m)>>
last = <<l|exp(-log(1 / delta))>>
print(round(p, 4), round(e, 4), round(last, 4), <<d|delta>>)
```

```text
0.0461 0.0498 0.05 0.05
```

- p: All \(m\) draws miss the group.
  Here: 0.0461.
- e: The same, rounded up with \(1 - \varepsilon \le e^{-\varepsilon}\).
  Here: \(e^{-3} = 0.0498\).
- l: Since \(\varepsilon m \ge \log(1/\delta)\).
  Here: \(e^{-\log 20}\).
- d: Which is just \(\delta\).
  Here: 0.05.
- all: **The chance that every draw misses the group is at most \(\delta\).**
  Here: \(0.046 \le 0.05\).
:::

\(\blacksquare\)

The worst case puts just over \(\varepsilon\) of the mail on the true group. Simulated at \(\varepsilon = \delta = 0.05\):

```python
import random
from math import ceil, exp, log

eps, delta = 0.05, 0.05
m = ceil(log(1 / delta) / eps)
rng, trials = random.Random(0), 100_000
fails = sum(all(rng.random() >= eps for _ in range(m))
            for _ in range(trials))
print(m, round((1 - eps) ** m, 4), round(exp(-eps * m), 4),
      round(fails / trials, 4))
```

It prints `60 0.0461 0.0498 0.046`: with 60 labels, 100,000 simulated training sequences fail 4.6% of the time.

**Claim (the bad ERM).** Let \(\mathcal X = \{x_0, x_1, \dots, x_{n-1}\}\) have \(n \ge 2\) senders and let \(0 < \varepsilon \le 1/2\). Give the first sender most of the mail and spread the rest evenly:

\[ \begin{gathered} \mathcal D(x_0) = 1 - 2\varepsilon, \\ \mathcal D(x_i) = \frac{2\varepsilon}{n - 1} \ \text{ for } 1 \le i \le n - 1, \end{gathered} \]
Tip: One sender writes all but a share 2ε of the mail, and the others split that share equally.

and let the truth be \(h_\emptyset\). Then for every \(m \le (n-1)/2\), *every* training sequence of size \(m\) leads \(A_{\mathrm{bad}}\) to a true risk of at least \(\varepsilon\). With \(m \le (n-1)/6\) it is at least \(5\varepsilon/3\).

*Proof.* With truth \(h_\emptyset\) every label is \(\ast\), so \(A_{\mathrm{bad}}\) errs on every message from an unseen sender. At most \(m\) of \(x_1, \dots, x_{n-1}\) can appear in \(m\) examples, so at least \(n - 1 - m\) are unseen, and

::: formula
\[ \part{risk}{L_{\mathcal D}(A_{\mathrm{bad}}(S))} \ge \part{unseen}{(n - 1 - m)} \part{each}{\frac{2\varepsilon}{n - 1}} = \part{tidy}{2\varepsilon - \frac{2\varepsilon m}{n-1}} \]

```python
n, m, eps = 1000, 499, 0.05
unseen = <<unseen|n - 1 - m>>
each = <<each|2 * eps / (n - 1)>>
<<risk|floor>> = unseen * each
tidy = <<tidy|2 * eps - 2 * eps * m / (n - 1)>>
print(unseen, round(floor, 4), round(tidy, 4))
```

```text
500 0.0501 0.0501
```

- unseen: Quiet senders that no training message can have shown.
  Here: at least 500.
- each: The share of mail of one quiet sender.
  Here: about 0.01%.
- risk: Every hidden sender’s mail is misfiled.
  Here: at least 5.005%.
- tidy: The same product, multiplied out.
  Here: the same.
- all: **The eager learner misfiles at least the mail of the senders it could not have seen.**
  Here: still 5% with 499 labels.
:::

With \(m \le (n-1)/2\) the right side is at least \(\varepsilon\); with \(m \le (n-1)/6\) it is at least \(2\varepsilon - \varepsilon/3 = 5\varepsilon/3\). This holds for every training sequence, so with probability 1. \(\blacksquare\)

With 1,000 senders and \(m = 166\), the largest whole number below \(999/6\), over 2,000 random training sequences:

```python
import random

n, eps = 1000, 0.05
p = [1 - 2 * eps] + [2 * eps / (n - 1)] * (n - 1)
m_max = (n - 1) // 6
rng, worst = random.Random(0), 1.0
for _ in range(2000):
    seen = set(rng.choices(range(n), weights=p, k=m_max))
    L_bad = sum(p[x] for x in range(n) if x not in seen)
    worst = min(worst, L_bad)
print(m_max, round(worst, 4), round(5 * eps / 3, 4))
```

It prints `166 0.0969 0.0833`: the best the bad ERM ever did was 9.7%, above the floor of 8.3%.

**What it really takes.** The claim says how long the bad ERM is *sure* to fail. When does it usually succeed? It needs to have seen 500 of the 999 quiet senders. This follows the chance of every count of seen senders, one message at a time:

```python
n, m, chance = 999, 0, [1.0] + [0.0] * 999
while sum(chance[500:]) < 0.95:
    new = [0.0] * 1000
    for s in range(1000):
        fresh = 0.1 * (n - s) / n
        new[s] += chance[s] * (1 - fresh)
        if s < n:
            new[s + 1] += chance[s] * fresh
    chance, m = new, m + 1
print(m)
```

It prints `7439`.

**Learnable, but not by every ERM, and without uniform convergence.** Let \(\mathcal X\) be infinite, say all email addresses. The good ERM still learns with \(\lceil \log(1/\delta)/\varepsilon \rceil\) labels (the brackets round up), so the class is PAC learnable. But for any \(m\), pick \(n\) senders with \((n-1)/6 \ge m\) and the distribution of the claim on them: the bad ERM fails on every training sequence of size \(m\). So no number of labels makes it a learner. Uniform convergence would make *every* ERM a learner (lesson 4), so this class has none. And the label set is infinite, \(\log k = \infty\), so the theorem says nothing about it, which is just as well.

The same story with 60 labels, drawn:

[[diagram:good-bad-erm]]
:::

::: recap
- With many labels, **shattered** means: two different folders per message, and every mix of the two shows up. The largest such set is the **Natarajan dimension**; with two labels it’s the VC dimension.
- A class of dimension \(d\) on \(n\) messages has at most \(n^d k^{2d}\) rules (**Natarajan’s lemma**), so with finitely many folders, finite \(d\) means learnable, and at the same \(d\), more folders cost about \(\log k\).
- Your 300-folder filter has \(d\) between 8,671 and 9,000: about the number of weights.
- **Which ERM matters.** Two learners with no training mistakes can need very different numbers of labels. A ceiling for every ERM pays \(\log k\), here about 693.
:::

The review signs off, and the cautious learner ships. On your way out you pass the auditor’s desk. She has your old tightest-box filter from [lesson 8](../../08-runtime-of-learning/3-page/3-page.html) open, the one that draws the smallest box around the junk. She is deleting its training messages one by one and retraining after each, and so far the box hasn’t moved. How few can she leave? And would the ones she threw away count as an exam?

## Still not tired?

Everything below is for a second sitting: an idea that didn’t survive, a certificate for any ERM at all, the code, and some questions to try.

### Could a good ERM always skip the log k?

Here’s a tempting guess, made about exactly this gap: every class \(\mathcal H \subseteq [k]^{\mathcal X}\) has realizable sample complexity

\[ m_{\mathcal H}(\varepsilon, \delta) = \tilde O\!\left( \frac{\mathrm{Ndim}(\mathcal H)}{\varepsilon} \right), \]
Tip: The guess: some learner needs only about the dimension over the tolerance, however many folders there are.
Formal: \(\tilde O\) (“soft O”) hides constants and powers of logarithms of \(1/\varepsilon\), \(1/\delta\) and \(\mathrm{Ndim}(\mathcal H)\), and no factor of \(k\).

For auto-folders it holds: the good ERM’s 60 labels fit it. In general it’s now known to be **false, even with finitely many folders**. In 2022, Brukhim, Carmon, Dinur, Moran and Yehudayoff built classes of Natarajan dimension 1, each with finitely many folders, that need as many labels as you like once there are enough folders. Glued together they make a class that isn’t PAC learnable at all. So the Natarajan dimension settles *whether* a class can be learned when the folders are finitely many, not beyond, and even there some price for \(k\) is real.

### A certificate for every ERM

Suppose you don’t want to care which ERM got shipped. With \(n\) senders the class is finite, so lesson 2’s **finite-class guarantee** applies: in the realizable case every ERM is within \(\varepsilon\) with probability at least \(1 - \delta\) once \(m \ge \log(|\mathcal H|/\delta)/\varepsilon\). Natarajan’s lemma bounds \(|\mathcal H|\), so it’s enough that

::: formula
\[ \part{m}{m} \ge \frac{\part{count}{d \log n + 2d \log k} + \part{conf}{\log(1/\delta)}}{\part{eps}{\varepsilon}} \]

```python
from math import ceil, log

n, d, eps, delta = 1000, 1, 0.05, 0.05
log_k = n * log(2)
count = <<count|d * log(n) + 2 * d * log_k>>
conf = <<conf|log(1 / delta)>>
<<m|need>> = ceil((count + conf) / <<eps|eps>>)
print(round(count, 1), need)
```

```text
1393.2 27924
```

- count: The log of Natarajan’s \(n^d k^{2d}\).
  Here: 1,393.2.
- conf: The price of confidence.
  Here: \(\log 20\).
- eps: Divide by the tolerance.
  Here: 0.05.
- m: Labels that certify any ERM.
  Here: 27,924.
- all: **Natarajan’s count, put into the finite-class guarantee, certifies any ERM at all.**
  Here: 27,924 labels, against 60 for the good ERM.
:::

With the exact count \(|\mathcal H| = 2^{1000}\) instead, it’s 13,923. The difference between either number and 60 is what it costs, with these proofs, not to choose your ERM.

::: fold All three numbers in one program
```python
from math import ceil, log

n, d, eps, delta = 1000, 1, 0.05, 0.05
log_k = n * log(2)
natarajan = d * log(n) + 2 * d * log_k
every_erm = ceil((natarajan + log(1 / delta)) / eps)
direct = ceil((n * log(2) + log(1 / delta)) / eps)
good = ceil(log(1 / delta) / eps)
print(round(natarajan, 1), every_erm, direct, good)
```

It prints `1393.2 27924 13923 60`.
:::

### The algorithms as code

::: fold Pseudocode, cost, and a build-it challenge
```
Shatters(H, C, labels):
  H_C ← { (h(x) for x in C) : h in H }
  for each choice of one unordered pair {a_x, b_x}
        of labels per message x in C:
    if every B ⊆ C has (a_x if x in B else b_x)_x in H_C:
      return true
  return false

Ndim(H, X, labels):
  d ← 0
  for r = 1, 2, ..., |X|:
    if no C ⊆ X with |C| = r has Shatters(H, C, labels):
      return d
    d ← r
  return d

GoodERM(S):
  if some (x, y) in S has y ≠ *: return h_y
  return h_∅

BadERM(S):
  if some (x, y) in S has y ≠ *: return h_y
  return h_A with A = senders not in S
```

Stopping at the first size with no shattered set is safe: a subset of a shattered set is shattered with the same choices, so if no set of size \(r\) is shattered, none larger is either.

**Cost of Shatters.** Building \(\mathcal H_C\) takes \(O(|\mathcal H|\, r)\) time and space for a set of \(r\) messages. There are \(\binom{k}{2}\) unordered pairs of folders per message, so \(\binom{k}{2}^r\) choices, each checked against \(2^r\) mixes at \(O(r)\) per lookup: \(O(|\mathcal H|\, r + \binom{k}{2}^r 2^r r)\) time in the worst case. **Ndim** calls it for every set of each size up to \(d + 1\): \(\sum_{r \le d+1} \binom{n}{r}\) sets, exponential in \(d\). Fine for the tiny classes here, hopeless for your 300-folder filter, which is why for real classes we find the dimension by proof, not by search.

**Cost of the ERMs.** Both scan \(S\) once, \(O(m)\) time. GoodERM stores nothing beyond the answer; BadERM stores the seen senders, \(O(m)\) space. Same cost, same training error, very different futures.

**Build it yourself.** Only the standard library:

```python
from itertools import combinations, product

def levels(n, k):
    return [h for h in product(range(1, k + 1), repeat=n)
            if list(h) == sorted(h)]

def auto_folders(n):
    groups = [frozenset(g) for r in range(n + 1)
              for g in combinations(range(n), r)]
    return [tuple(A if x in A else "*" for x in range(n))
            for A in groups]

def shatters(H, C, labels): ...
def ndim(H, n, labels): ...
def good_erm(S, n): ...
def bad_erm(S, n): ...

if __name__ == "__main__":
    assert shatters(levels(3, 3), (0, 2), [1, 2, 3])
    assert not shatters(levels(3, 3), (0, 1, 2), [1, 2, 3])
    assert ndim(levels(5, 3), 5, [1, 2, 3]) == 2
    assert ndim(levels(5, 2), 5, [1, 2]) == 1
    H = auto_folders(4)
    labels = sorted({v for h in H for v in h}, key=str)
    assert ndim(H, 4, labels) == 1
    A = frozenset({1, 3})
    S = [(0, "*"), (2, "*"), (0, "*")]
    assert good_erm(S, 4) == ("*",) * 4
    assert bad_erm(S, 4) == ("*", A, "*", A)
    assert good_erm(S + [(3, A)], 4) == ("*", A, "*", A)
    assert bad_erm(S + [(3, A)], 4) == ("*", A, "*", A)
    print("ok")
```

1. Implement `shatters`, `ndim` (labels passed explicitly), `good_erm` and `bad_erm`. A hypothesis is a tuple of labels, one per message; a group label is a `frozenset`; `"*"` is the inbox. The ERMs return the rule as a tuple over senders `0..n-1`.
2. Reproduce the dimensions 1, 2, 3 of urgency levels with two, three and four folders, and 1 for auto-folders on four senders.
3. Simulate both ERMs with 1,000 senders and the distribution of the bad-ERM claim at \(\varepsilon = 0.05\), for \(m = 60, 166, 500, 2{,}000\). At what \(m\) does the bad ERM get under true risk \(\varepsilon\)? Compare with \((n-1)/2\).
4. Build one-versus-all over thresholds for \(k = 3\) on seven scores and compute its dimension. Is it \(kd\)?

For task 3: the claim only guarantees failure up to 499, and in most runs the bad ERM gets under 5% at about 7,000.
:::

### What people get wrong

**“With \(k\) labels, shattering means producing all \(k^{|C|}\) filings.”** Far too strict: urgency levels never achieve “high score, low folder”, yet they learn perfectly well. Shattering asks for every mix of *two* folders per message, folders you choose.

**“More folders means proportionally more labels.”** At the same dimension, more folders cost only about \(\log k\). But the dimension may grow with the folders: your filter’s does.

**“Any ERM will do.”** With two labels, every ERM learns whenever anything does. With many labels, two ERMs with the same training error can need very different numbers of labels.

**“If a class is learnable, it has uniform convergence.”** Auto-folders over infinitely many senders are learnable and have none. That equivalence holds with finitely many folders and breaks with infinitely many.

### Concept check

Write your answers down, with your reasoning, before opening them.

::: pencil
Let \(\mathcal X\) have at least two messages and \(k \ge 2\). What is the Natarajan dimension of the class of *constant* rules, which file every message in the same folder? Which mix fails for two messages? And what about *all* functions \(\mathcal X \to [k]\) with \(|\mathcal X| = n\)?

:::: answer Check your answer
**Constant rules: 1.** One message with choices 1 and 2 is handled by the constants 1 and 2. For two messages, two mixes that differ only at \(x_1\) keep \(x_2\)’s folder, so a constant rule would have to give \(x_1\) that same folder both times. But the two choices at \(x_1\) differ. **All functions: \(n\)**, with \(f_0 \equiv 1\) and \(f_1 \equiv 2\).
::::
:::

::: pencil
In the proof of Natarajan’s lemma, why is \(\mathrm{Ndim}(\mathcal H_{ij}) \le d - 1\)? Which two choices does the added message \(x_0\) get? What breaks if \(\mathcal H_{ij}\) holds the traces completable with \(i\) *or* with \(j\)?

:::: answer Check your answer
\(x_0\) gets \(i\) and \(j\), which differ because \(i < j\). A trace that realizes a mix on \(C\) can be completed either way, so \(\mathcal H\) shatters \(C \cup \{x_0\}\) and \(|C| + 1 \le d\). With “or”, a trace might complete only with \(i\), the mix that needs \(j\) at \(x_0\) would have no rule, and the dimension of \(\mathcal H_{ij}\) need not drop, so the induction would not close.
::::
:::

::: pencil
The company acquires a smaller one: now 600 senders, \(\varepsilon = 0.05\), \(\delta = 0.01\). Nobody has made a folder, one sender writes \(1 - 2\varepsilon\) of the mail, and the rest is spread evenly over the others. (a) How many labels does the good-ERM claim ask for? (b) Up to how many labels is the bad learner *sure* to misfile at least \(5\varepsilon/3\)? (c) How many labels certify every ERM, with the exact count \(|\mathcal H| = 2^{600}\)?

:::: answer Check your answer
(a) \(\lceil \log 100 / 0.05 \rceil = 93\). (b) \(m \le 599/6\), so up to 99. (c) \(\lceil (600 \log 2 + \log 100)/0.05 \rceil = 8{,}410\).
::::
:::

### Problems

Hints come one at a time, and no full solutions.

**Problem 1 (when a filter per folder buys nothing).** You have \(k \ge 2\) folders and a number \(d > 0\). Invent a class of yes/no filters of VC dimension \(d\) so that giving every folder its own filter from it leaves the folder class with Natarajan dimension \(d\), not \(kd\).

::: fold Hints for problem 1
1. Let the filters be able to say yes only on a fixed set \(D\) of \(d\) messages. What is that class’s VC dimension?
2. What does one-versus-all do to a message outside \(D\)? Can it sit in a shattered set?
3. On \(D\), which filings can one-versus-all produce?
:::

**Problem 2 (and when it buys everything).** Arrange messages on a grid: a level \(i \in [k-1]\) and a column \(j \in [d-1]\). A grid filter picks one cut level \(i_0\). It says yes everywhere below it, no everywhere above it, and on level \(i_0\) itself answers as it likes, column by column. (a) Show that one-versus-all over grid filters has Natarajan dimension \((d-1)(k-1)\). (b) Place each grid point in \(\mathbb R^d\) so that a (non-homogeneous) halfspace can copy any grid filter on the whole grid. (c) Conclude that one-versus-all over halfspaces in \(\mathbb R^d\) has Natarajan dimension at least \((d-1)(k-1)\).

::: fold Hints for problem 2
1. For (a), use the choices \(f_0(i, j) = i\), \(f_1(i, j) = i + 1\), as in the multivector floor, and ask which filter fires first.
2. The upper bound in (a) is just the size of the domain.
3. For (b), call your placement \(\psi(i, j)\), and let it have a 1 in coordinate \(j\) and the value \(i\) in the last one.
4. For (c), a shattered set for a smaller class, carried through \(\psi\), is still shattered.
:::

**Problem 3 (the agnostic ceiling).** Adapt lesson 28’s proof of the two-label theorem, with Natarajan’s lemma in place of Sauer’s, to show that for some universal \(C > 0\) and every class of Natarajan dimension \(d\), \(m_{\mathcal H}(\varepsilon, \delta) \le C \big(d\log(kd/\varepsilon) + \log(1/\delta)\big)/\varepsilon^2\) in the agnostic case.

::: fold Hints for problem 3
1. Find the single place where Sauer’s lemma bounds \(|\mathcal H_C|\).
2. Put \(\log|\mathcal H_C| \le d\log(2m) + 2d\log k\) there.
3. Untie \(m\) from \(\log m\) with lesson 6b’s log lemma: \(m \ge 4a\log(2a) + 2b\) implies \(m \ge a\log m + b\).
:::
