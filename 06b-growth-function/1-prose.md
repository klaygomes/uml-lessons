# The Growth Function

## Five million careless clicks

The product team put a junk button in every inbox, and suddenly you’re rich. Labels used to cost a reviewer’s afternoon. Now five million clicks land every week, for free.

They’re careless, though. About one click in twenty is wrong: a newsletter marked junk in a hurry, a scam kept by mistake. And marketing has doubled its newsletters, which now fill every spam score above 0.8. So the junk your users *mean* is a band, the scores from 0.55 to 0.8, and their clicks agree with that band 95% of the time. Scores still spread evenly from 0 to 1, so a stretch’s share of the mail is simply its width.

You feed the clicks to ERM for intervals, the interval scan from lesson 6a. The interval it hands back sits almost exactly on \([0.55, 0.8]\). Lovely. You take the good news to the reviewer.

“Certified how?”

Not the old way. Lesson 6a’s strip argument needs every label to be right, and one hurried click on a newsletter at 0.97 drags the tightest interval all the way up there. Ah, but there’s the fundamental theorem: intervals have VC dimension 2, so ERM learns them even from noisy labels. “Did you prove that part?” asks the reviewer. Not the part you need. It leans on a finite VC dimension giving uniform convergence (every rule’s training score close to its true risk), and lesson 6a asked you to take that on trust. “Then prove it. And tell me how many clicks buy a true risk within 10 points of the best interval, with confidence 90%. You get five million a week.”

So there are two questions on your desk. **Can a class with infinitely many rules be certified on labels that are sometimes wrong? And does the price fit in a week?**

You’ll answer both. First you’ll count something you can count on your fingers. Then you’ll see why a short count is enough for a promise, and at the end you’ll walk back to the reviewer with a number.

::: fold The words from lesson 6a, one line each
- A **threshold** \(h_t(x) = \mathbb 1[x > t]\) says junk (1) when the spam score \(x\) is above the cut-off \(t\), and keep (0) otherwise. The **indicator** \(\mathbb 1[\cdot]\) turns “yes” into 1 and “no” into 0. All thresholds together form the class \(\mathcal H_{\mathrm{thr}}\). An **interval** rule \(h_{a,b}\) says junk when \(a \le x \le b\). **Unions of intervals**, \(\mathcal H_{\cup}\), say junk inside any of finitely many bands.
- The **restriction** \(\mathcal H_C\) of a class \(\mathcal H\) to a finite set of points \(C\) is the set of distinct label vectors, the **labellings**, that the class produces on \(C\). Thresholds on the scores \(\{0.3, 0.7\}\) produce \((0, 0)\), \((0, 1)\) and \((1, 1)\), never \((1, 0)\).
- A class **shatters** \(C\) when it produces all \(2^{|C|}\) labellings, where \(|C|\) is how many points \(C\) has. Thresholds shatter \(\{0.3\}\) but not \(\{0.3, 0.7\}\).
- The **VC dimension** \(\mathrm{VCdim}(\mathcal H)\) is the size of the largest set the class shatters: 1 for thresholds, 2 for intervals, infinite for unions of intervals.
- The **true risk** \(L_{\mathcal D}(h)\) is the chance that \(h\) mislabels a fresh message drawn from \(\mathcal D\), the distribution of arriving mail. The **empirical risk** \(L_S(h)\) is the share of the training sequence \(S\) that \(h\) gets wrong. \(S \sim \mathcal D^m\) says its \(m\) examples are drawn i.i.d., independently and each from \(\mathcal D\). The **0-1 loss** charges 1 for a wrong label and 0 for a right one. ERM returns a rule \(h_S\) with the fewest training mistakes.
- A training sequence is **\(\varepsilon\)-representative** when every rule’s gap between training and true risk, \(|L_S(h) - L_{\mathcal D}(h)|\), is at most \(\varepsilon\). A class has the **uniform convergence property** when there is a number of examples, \(m^{\mathrm{UC}}_{\mathcal H}(\varepsilon, \delta)\), so that for every \(\mathcal D\) at least that many are \(\varepsilon\)-representative with probability at least \(1 - \delta\). Here \(\delta\) is the failure chance you tolerate.
- A class is **agnostic PAC learnable** when, with no assumption that any rule is perfect, some learner gets within \(\varepsilon\) of the best rule in the class, \(\min_{h \in \mathcal H} L_{\mathcal D}(h)\), with probability at least \(1 - \delta\).
- **The fundamental theorem** says six properties of a class are one property: 1, uniform convergence; 2, any ERM rule is a successful agnostic PAC learner; 3, agnostic PAC learnable; 4, PAC learnable; 5, any ERM rule is a successful PAC learner; 6, a finite VC dimension. Lesson 6a proved every arrow but 6 implies 1.
- The arrow 1 implies 2 comes from lesson 4: on an \(\varepsilon/2\)-representative training sequence, ERM’s true risk is within \(\varepsilon\) of the best in the class.
- The **union bound**: the chance that at least one of several bad events happens is at most the sum of their chances.

The plan for 6 implies 1 has two parts. **Sauer’s lemma**: a class of VC dimension \(d\), however large, produces only polynomially many labellings of \(m\) points, roughly \(m^d\) instead of \(2^m\). Then a generalization of lesson 4: uniform convergence holds whenever a class has few labellings in this sense, a small **effective size**.
:::

## Count before you prove

Forget five million for a moment. Take three messages, with spam scores 0.2, 0.5 and 0.8. There are infinitely many intervals, but on these three messages an interval can only *do* so much: each message gets junk (1) or keep (0). Write the answers in score order, so 011 means keep, junk, junk. That’s one **labelling**.

Three messages have \(2^3 = 8\) labellings on paper. An interval can produce seven of them. The missing one is your old friend from lesson 6a, 101: junk at both ends, keep in the middle, and one band can’t jump over anybody.

[[diagram:three-scores]]

So an infinite class, seen through three messages, is a list of seven. A threshold, on the same three, manages only four: 000, 001, 011, 111.

::: guess
Add a fourth message. Of the 16 labellings on paper, how many can one interval produce?

- 8: Too stingy. An interval can grab any block of neighbors, or nothing at all. Count the blocks.
+ 11: Yes. Nothing (1), one message (4), two neighbors (3), three neighbors (2), all four (1).
- 14: Count the ones with a hole in the junk, like 1010 or 1101. There are more than two of them.
- 15: One forbidden labelling was enough for three messages. With four, holes have more places to hide.

---

The junk has to be one unbroken block. So count blocks: \(1 + 4 + 3 + 2 + 1 = 11\), out of 16. With three messages the class was missing one labelling. With four it’s missing five. Keep an eye on that.
:::

The number we’re after is this count, “how many labellings of \(m\) points”. Some classes are more flexible on one set of points than on another, so we take the set on which the class shows off the most.

**Definition (growth function).** The **growth function** of \(\mathcal H\) is \(\tau_{\mathcal H}: \mathbb N \to \mathbb N\), from a number of points to a number of labellings, given by

::: formula
\[ \part{tau}{\tau_{\mathcal H}(m)} = \part{max}{\max_{C \subset \mathcal X : |C| = m}} \part{count}{|\mathcal H_C|}. \]

```python
from itertools import combinations

scores = [0.1, 0.3, 0.5, 0.7, 0.9]
cuts = [0.0, 0.2, 0.4, 0.6, 0.8, 1.0]
H = [lambda x, a=a, b=b: a < x < b
     for a in cuts for b in cuts if a < b]

def labellings(C):
    return {tuple(h(x) for x in C) for h in H}

<<tau|tau_3>> = <<max|max(<<count|len(labellings(C))>>
            for C in combinations(scores, 3))>>
print(tau_3)
```

```text
7
```

- count: How many distinct labellings the class produces on one set \(C\). The set \(\{\dots\}\) in the code drops repeats, just as \(\mathcal H_C\) does.
  Here: intervals on three scores give 7.
- max: Try every set \(C\) of \(m\) points of the domain \(\mathcal X\) (the colon reads “such that \(C\) has \(m\) points”), and keep the biggest count. The code tries only the sets of three scores out of five, which is enough here: on a line, only the order of the points matters.
  Here: every three scores give 7, so the biggest is 7.
- tau: \(\tau\) is the Greek letter tau. \(\tau_{\mathcal H}(m)\) is the answer for \(m\) points.
  Here: \(\tau_{\mathrm{int}}(3) = 7\), and you just saw \(\tau_{\mathrm{int}}(4) = 11\).
- all: The most ways the class can label any \(m\) points.
  Here: `7`.
:::

In plain words: **\(\tau_{\mathcal H}(m)\) is the largest number of distinct labellings that \(\mathcal H\) produces on any set of \(m\) points.** It can never pass \(2^m\). And while \(m\) is at most the VC dimension, some set of \(m\) points is shattered, so \(\tau_{\mathcal H}(m) = 2^m\) exactly. (For thresholds, \(\tau(1) = 2\), but \(\tau(2) = 3\) already.)

The mystery is what happens *after* the VC dimension. The count can’t be everything any more. But “not everything” could still mean “everything except one”, which would be huge. Which is it?

## Grow the tree yourself

Here’s a place to find out. First a prediction, about intervals on 20 scores. You have the small cases, so you can reason your way there. Then the lab grows a tree, one message at a time: every path through it is one labelling, and a branch splits only where the class can go both ways.

[[lab]]

Now line the counts up. The program below also prints one more column, built from the **binomial coefficient** \(\binom{m}{i}\), read “\(m\) choose \(i\)”: the number of ways to pick \(i\) of \(m\) points. From four messages you can pick two in \(\binom{4}{2} = 6\) ways. `sauer(m, d)` adds up the ways to pick none, one, and so on up to \(d\).

```python
from math import comb

def tau(H, m):
    C = list(range(m))
    return len({tuple(h(c) for c in C) for h in H})

def sauer(m, d):
    return sum(comb(m, i) for i in range(d + 1))

for m in range(1, 9):
    cuts = [c - 0.5 for c in range(m + 2)]
    thr = [lambda x, t=t: x > t for t in cuts]
    itv = [lambda x, a=a, b=b: a < x < b
           for a in cuts for b in cuts if a < b]
    print(m, tau(thr, m), sauer(m, 1),
          tau(itv, m), sauer(m, 2), 2 ** m)
```

It prints

```
1 2 2 2 2 2
2 3 3 4 4 4
3 4 4 7 7 8
4 5 5 11 11 16
5 6 6 16 16 32
6 7 7 22 22 64
7 8 8 29 29 128
8 9 9 37 37 256
```

The columns are \(m\), then thresholds and their sum with \(d = 1\), then intervals and their sum with \(d = 2\), then \(2^m\). Thresholds give \(m + 1\): the place where keep turns into junk can sit in \(m + 1\) spots. Intervals give \(\binom{m}{2} + m + 1\): a block chosen by its two ends, or a single message, or nothing. Past the VC dimension, both crawl like a polynomial while \(2^m\) sprints off.

[[diagram:growth]]

Look at the table once more. In both classes, the count and the binomial sum agree in *every row*, with the VC dimension as \(d\). That’s no coincidence.

## Sauer’s lemma

Here’s what the table is showing. **A class that shatters no more than \(d\) points can label \(m\) points in no more ways than there are ways to choose at most \(d\) of them.** Once a class fails to shatter anything of size \(d + 1\), it doesn’t just miss a labelling or two. Its whole count collapses to a polynomial.

**Sauer’s lemma.** Let \(\mathcal H\) be a class with \(\mathrm{VCdim}(\mathcal H) \le d < \infty\). Then for every \(m\),

::: formula
\[ \part{tau}{\tau_{\mathcal H}(m)} \part{le}{\le} \part{sum}{\sum_{i=0}^{d}} \part{pick}{\binom{m}{i}}. \]

```python
from math import comb

m, d = 8, 2
C = range(m)
cuts = [c - 0.5 for c in range(m + 2)]
<<tau|count = len({tuple(a < c < b for c in C)
             for a in cuts for b in cuts if a < b})>>
ceiling = <<sum|sum(<<pick|comb(m, i)>> for i in range(d + 1))>>
print(count, ceiling, <<le|count <= ceiling>>)
```

```text
37 37 True
```

- pick: The number of ways to pick exactly \(i\) of the \(m\) points.
  Here: with \(m = 8\): 1 way to pick none, 8 to pick one, 28 to pick two.
- sum: \(\sum_{i=0}^{d}\) adds those for \(i = 0, 1, \dots, d\): the number of ways to pick *at most* \(d\) points.
  Here: \(1 + 8 + 28 = 37\).
- tau: The growth function of the class, its largest count of labellings.
  Here: intervals on 8 points, \(\tau(8) = 37\).
- le: At most. A class may label fewer ways than this, never more.
  Here: intervals hit the ceiling exactly.
- all: The labellings of \(m\) points are at most the ways to pick \(d\) or fewer of them.
  Here: `37 37 True`, against \(2^8 = 256\) on paper.
:::

Want to see the ceiling over your own trees? Press “Add Sauer’s ceiling” in the lab above. (It appears once you’ve changed the class or the number of points.)

There’s a rounder version to carry in your head. If \(1 \le d \le m\), then

\[ \tau_{\mathcal H}(m) \le \left(\frac{em}{d}\right)^d, \]
Tip: The number of labellings the class can make on \(m\) points grows at most like \(m\) raised to the VC dimension, times a constant.
Formal: For \(d = \mathrm{VCdim}(\mathcal H)\) with \(1 \le d \le m\).

with \(e \approx 2.718\) again. That’s \(m\) to the fixed power \(d\), times a constant. At \(m = 8\) and \(d = 2\) it says \((4e)^2 \approx 118\), looser than 37 and still far below 256. The gap gets silly fast: at \(m = 1{,}000\), a class of VC dimension 2 has at most 500,501 labellings, while \(2^{1000}\) is a number with 302 digits.

The lemma is often called Sauer-Shelah-Perles: it was found more than once, independently, by Sauer, by Shelah with Perles, and by Vapnik and Chervonenkis.

Why would it be true? The proof’s trick is to prove something *stronger*, which sounds like a bad plan and is a great one. Don’t compare the labellings with a formula. Compare them with the shattered subsets. Try it first.

::: pencil
Intervals make seven labellings on the scores \(\{0.2, 0.5, 0.8\}\). The set has eight subsets, counting the empty set \(\emptyset\), the one with no points (it has just the empty labelling, which any rule produces, so it counts as shattered). How many of the eight subsets do intervals shatter?

:::: answer Check your answer
Seven: the empty set, the three single points and the three pairs. Only the full triple escapes, because of 101. Seven labellings, seven shattered subsets.
::::
:::

Put your number next to the number of labellings. Now the claim, tried on lesson 6a’s smallest case, thresholds on two scores.

**Stronger claim.** For every non-empty class \(\mathcal H\) and every finite set \(C = \{c_1, \dots, c_m\}\),

::: formula
\[ \part{left}{|\mathcal H_C|} \le \part{right}{\left| \part{set}{\{ B \subseteq C : \part{sh}{\mathcal H \text{ shatters } B} \}} \right|}. \]

```python
from itertools import combinations

C = [0.3, 0.7]
H = [lambda x, t=t: x > t for t in (0.0, 0.5, 1.0)]

def labels(B):
    return {tuple(h(x) for x in B) for h in H}

<<sh|def shatters(B):
    return len(labels(B)) == 2 ** len(B)>>

shattered = <<set|[B for k in range(len(C) + 1)
             for B in combinations(C, k) if shatters(B)]>>
print(<<left|len(labels(C))>>, <<right|len(shattered)>>)
```

```text
3 3
```

- sh: The class shatters \(B\) when it produces all \(2^{|B|}\) labellings of \(B\).
  Here: it shatters each single score, but not the pair.
- set: Every subset \(B\) of \(C\) (\(\subseteq\) lets \(B\) be empty, or all of \(C\)) such that the class shatters it.
  Here: the empty set and the two singles.
- right: The outer bars count them.
  Here: 3.
- left: How many labellings of \(C\) itself the class produces.
  Here: 3.
- all: A class labels a set in at most as many ways as the set has shattered subsets.
  Here: `3 3`.
:::

*Why the stronger claim gives Sauer’s lemma.* If \(\mathrm{VCdim}(\mathcal H) \le d\), no subset with more than \(d\) points is shattered. So the shattered subsets of \(C\) are among the subsets with at most \(d\) points, and there are exactly \(\sum_{i=0}^{d} \binom{m}{i}\) of those. Apply this to the set \(C\) where the count is largest, and you’re done.

And why would the stronger claim itself be true? Here are five labellings of three messages: 000, 100, 001, 101, 011. **Cover the first digit.** Three different tails are left: 00, 01 and 11. Two of them, 00 and 01, came with both a 0 and a 1 in front. So count every tail once, and those two a second time: \(3 + 2 = 5\), nothing missed and nothing counted twice. Call the pile of all tails \(Y_0\) and the pile of doubled ones \(Y_1\).

[[diagram:sauer-split]]

Now shattered sets have to pay for both piles. Call the three messages \(c_1, c_2, c_3\). Each pile is a smaller problem, about \(c_2\) and \(c_3\) only, so you may take the claim as true for it (that’s induction). The 3 tails are covered by three shattered sets that leave \(c_1\) out: \(\emptyset\), \(\{c_2\}\) and \(\{c_3\}\).

The 2 doubled tails are the good part. They come from rules that have a **twin**: the same on \(c_2\) and \(c_3\), the opposite on \(c_1\). Those rules shatter two sets, \(\emptyset\) and \(\{c_3\}\). And whatever they shatter, you can throw \(c_1\) in and it’s *still* shattered, because between a rule and its twin you get both answers there. So the doubles are covered by \(\{c_1\}\) and \(\{c_1, c_3\}\). Five labellings, and \(3 + 2 = 5\) shattered sets to cover them, none used twice. That’s the whole proof in one small case.

The lab draws these piles on any tree: after “Add Sauer’s ceiling”, a second button appears, “Split off c1”.

::: fold The full proof of the stronger claim, and of the rounder bound
*Proof of the stronger claim,* by induction on \(m\), for all classes at once.

*Base case, \(m = 1\).* Either every hypothesis gives \(c_1\) the same label, so \(|\mathcal H_C| = 1\) and the only shattered subset is \(\emptyset\); or both labels occur, so \(|\mathcal H_C| = 2\) and both \(\emptyset\) and \(\{c_1\}\) are shattered. Equality either way.

*Inductive step.* Assume the claim for every class and every set of fewer than \(m\) points. Fix \(\mathcal H\) and \(C = \{c_1, \dots, c_m\}\), and let \(C' = \{c_2, \dots, c_m\}\), the set without its first point. Split the labellings in \(\mathcal H_C\) by their tail, the labels on \(C'\). Our running example is thresholds on \(\{0.3, 0.7\}\), with \(c_1 = 0.3\) and the cut-offs 0.0, 0.5 and 1.0, one per gap. Its labellings are \((1, 1)\), \((0, 1)\) and \((0, 0)\). Write a tail as \(\vec y = (y_2, \dots, y_m)\), and \((0, \vec y)\) for the labelling that puts a 0 in front of it. Define two piles of tails:

::: formula
\[ \begin{aligned}
\part{yz}{Y_0} &= \{ \vec y : \part{zero}{(0, \vec y) \in \mathcal H_C} \part{or}{\text{ or }} \part{one}{(1, \vec y) \in \mathcal H_C} \}, \\
\part{yo}{Y_1} &= \{ \vec y : \part{zero}{(0, \vec y) \in \mathcal H_C} \part{and}{\text{ and }} \part{one}{(1, \vec y) \in \mathcal H_C} \}.
\end{aligned} \]

```python
HC = {(0, 0), (0, 1), (1, 1)}
tails = {v[1:] for v in HC}
<<yz|Y0>> = {t for t in tails
      if <<zero|(0,) + t in HC>> <<or|or>> <<one|(1,) + t in HC>>}
<<yo|Y1>> = {t for t in tails
      if <<zero|(0,) + t in HC>> <<and|and>> <<one|(1,) + t in HC>>}
print(sorted(Y0), sorted(Y1), len(Y0) + len(Y1))
```

```text
[(0,), (1,)] [(1,)] 3
```

- zero: This tail, with a 0 put in front, is one of the labellings.
  Here: \((0, 1)\) and \((0, 0)\) are.
- one: The same tail with a 1 in front is one of them.
  Here: only \((1, 1)\).
- or: \(Y_0\) asks for at least one of the two.
  Here: tails \((0)\) and \((1)\) both qualify.
- and: \(Y_1\) asks for both.
  Here: only the tail \((1)\), from \((0, 1)\) and \((1, 1)\).
- yz: So \(Y_0\) is every tail that occurs.
  Here: two tails.
- yo: And \(Y_1\) is the tails that occur with both labels on \(c_1\).
  Here: one tail.
- all: Every tail, then the doubled ones.
  Here: \(2 + 1 = 3\), the number of labellings.
:::

*Step 1: \(|\mathcal H_C| = |Y_0| + |Y_1|\).* Group the labellings in \(\mathcal H_C\) by tail. A tail in \(Y_0\) but not \(Y_1\) occurs with exactly one label on \(c_1\), so it accounts for one labelling. A tail in \(Y_1\) accounts for two. Since \(Y_1 \subseteq Y_0\), the total is \(|Y_0 \setminus Y_1| + 2|Y_1| = |Y_0| + |Y_1|\), where \(Y_0 \setminus Y_1\) (“\(Y_0\) minus \(Y_1\)”) holds the tails in \(Y_0\) but not in \(Y_1\).

*Step 2: bound \(Y_0\).* \(Y_0\) is exactly the restriction of \(\mathcal H\) to \(C'\): the tails that occur are the labellings of \(C'\). By the induction hypothesis on \(C'\),

\[ \begin{aligned} |Y_0| = |\mathcal H_{C'}| &\le |\{ B \subseteq C' : \mathcal H \text{ shatters } B \}| \\ &= |\{ B \subseteq C : c_1 \notin B,\ \mathcal H \text{ shatters } B \}|. \end{aligned} \]
Tip: There are no more tails than there are sets the class shatters without using the first point, because the claim is already true for the smaller group of points that leaves it out.
Formal: Induction hypothesis on \(C' = C \setminus \{c_1\}\).

The last equality only renames the subsets of \(C'\) as the subsets of \(C\) that leave \(c_1\) out (\(\notin\) reads “is not in”). In the example, \(C' = \{0.7\}\) has two shattered subsets, \(\emptyset\) and \(\{0.7\}\), against \(|Y_0| = 2\).

*Step 3: bound \(Y_1\) through a smaller class.* Let \(\mathcal H'\) be the hypotheses that have a **partner**: another hypothesis in \(\mathcal H\) that agrees with it on \(C'\) and disagrees on \(c_1\).

::: formula
\[ \begin{aligned} \part{sub}{\mathcal H'} = \{ h \in \mathcal H : {} & \part{some}{\exists h' \in \mathcal H,} \\ & \part{flip}{h'(c_1) = 1 - h(c_1)}, \\ & \part{same}{h'(c_i) = h(c_i) \text{ for } i \ge 2} \}. \end{aligned} \]

```python
C = [0.3, 0.7]
ts = (0.0, 0.5, 1.0)
lab = {t: tuple(int(c > t) for c in C) for t in ts}

H1 = [t for t in ts
      if <<some|any(>><<flip|lab[u][0] == 1 - lab[t][0]>>
             and <<same|lab[u][1:] == lab[t][1:]>>
             <<some|for u in ts)>>]
<<sub|print(H1, {lab[t][1:] for t in H1})>>
```

```text
[0.0, 0.5] {(1,)}
```

- flip: \(h'\) gives \(c_1\) the other label, since \(1 - 0 = 1\) and \(1 - 1 = 0\).
  Here: 0.0 says junk at 0.3, 0.5 says keep.
- same: And it copies \(h\) on every other point.
  Here: both say junk at 0.7.
- some: \(\exists h'\) reads “there is some \(h'\) in the class” that does both. That’s the `any`.
  Here: 0.0 and 0.5 are each other’s partner. The cut-off 1.0 labels \((0, 0)\), and nothing labels \((1, 0)\), so it has none.
- sub: \(\mathcal H'\) is the rules that have a twin differing only at \(c_1\). The program prints them and their tails.
  Here: two cut-offs, whose tails make exactly \(Y_1\).
- all: Keep only the rules that come in flip pairs at the first point.
  Here: `[0.0, 0.5] {(1,)}`.
:::

A tail is in \(Y_1\) exactly when it is the tail of a hypothesis with a partner, so \(Y_1 = \mathcal H'_{C'}\). If no hypothesis has a partner, \(Y_1\) is empty and there is nothing to bound. Otherwise, by the induction hypothesis, now applied to the class \(\mathcal H'\) on \(C'\),

\[ |Y_1| = |\mathcal H'_{C'}| \le |\{ B \subseteq C' : \mathcal H' \text{ shatters } B \}|. \]
Tip: The tails that show up with both labels are counted by the same claim, applied this time to the smaller class of hypotheses that have a partner.
Formal: Induction hypothesis for \(\mathcal H'\) on \(C'\), when \(\mathcal H'\) is not empty.

In the example, \(\mathcal H'\) labels 0.7 only as junk, so it shatters only \(\emptyset\): one subset, against \(|Y_1| = 1\).

*Step 4: each set shattered by \(\mathcal H'\) grows by \(c_1\).* Suppose \(\mathcal H'\) shatters \(B \subseteq C'\). Take any labelling of \(B \cup \{c_1\}\), the set \(B\) with the point \(c_1\) added (\(\cup\) reads “together with”). Some \(g \in \mathcal H'\) produces its part on \(B\). The partner \(g'\) of \(g\) agrees with \(g\) on all of \(C'\), hence on \(B\), and gives \(c_1\) the other label; and \(g'\) is itself in \(\mathcal H'\), with \(g\) as its partner. One of \(g, g'\) gives \(c_1\) the label we want. So \(\mathcal H'\) shatters \(B \cup \{c_1\}\), and since \(\mathcal H' \subseteq \mathcal H\), so does \(\mathcal H\). The map \(B \mapsto B \cup \{c_1\}\), which sends each \(B\) to the bigger set, is one-to-one from subsets of \(C'\) to subsets of \(C\) that contain \(c_1\), so

\[ |Y_1| \le |\{ B \subseteq C : c_1 \in B,\ \mathcal H \text{ shatters } B \}|. \]
Tip: Adding the first point to each set the partner class shatters gives a different set that the whole class shatters, so there are at least as many of those as there are doubled tails.

In the example, \(\mathcal H'\) shatters \(\emptyset\), which grows into \(\{0.3\}\), and thresholds do shatter \(\{0.3\}\).

*Step 5: add.* The shattered subsets of \(C\) split into those without \(c_1\) (Step 2) and those with it (Step 4), so

\[ |\mathcal H_C| = |Y_0| + |Y_1| \le |\{ B \subseteq C : \mathcal H \text{ shatters } B \}|. \qquad \blacksquare \]
Tip: Put the two counts together: the class makes no more labellings on these points than the number of subsets of them that it shatters.

In the example that is \(3 = 2 + 1 \le 2 + 1 = 3\).

Why does Step 3 switch to \(\mathcal H'\) instead of using \(\mathcal H\) again? Because \(\mathcal H\) may shatter sets inside \(C'\) that it can’t extend by \(c_1\). The partner class keeps only the hypotheses that come in flip pairs at \(c_1\), and those can always extend.

The stronger claim speaks about every set of labellings, not only the tidy classes, so you can throw random ones at it. Each trial picks a random set of labellings of five points and checks Step 1 and the claim:

```python
from itertools import combinations, product
import random

def shattered(HC, B):
    patterns = {tuple(v[i] for i in B) for v in HC}
    return len(patterns) == 2 ** len(B)

rng, cube = random.Random(1), list(product([0, 1], repeat=5))
for trial in range(2000):
    HC = set(rng.sample(cube, rng.randint(1, 32)))
    Y0 = {v[1:] for v in HC}
    Y1 = {v[1:] for v in HC if (1 - v[0],) + v[1:] in HC}
    n_sh = sum(shattered(HC, B) for k in range(6)
               for B in combinations(range(5), k))
    assert len(HC) == len(Y0) + len(Y1) <= n_sh
print(len(HC), len(Y0), len(Y1), n_sh)
```

It prints `23 14 9 26` for the last trial: 23 labellings, split into 14 tails plus 9 doubled ones, against 26 shattered subsets. All 2,000 assertions hold.

**The rounder bound.** It remains to show \(\sum_{i=0}^{d} \binom{m}{i} \le (em/d)^d\) when \(1 \le d \le m\). Since \(d/m \le 1\), a smaller power of it is bigger, so \((d/m)^d \le (d/m)^i\) for every \(i \le d\). Hence

\[ \begin{aligned} \left(\frac{d}{m}\right)^d \sum_{i=0}^{d} \binom{m}{i} &\le \sum_{i=0}^{d} \binom{m}{i} \left(\frac{d}{m}\right)^i \\ &\le \sum_{i=0}^{m} \binom{m}{i} \left(\frac{d}{m}\right)^i \\ &= \left(1 + \frac{d}{m}\right)^m \le e^d. \end{aligned} \]
Tip: The sum, shrunk by one common factor, is no bigger than a longer sum that folds into a single power, and that power is never bigger than \(e^d\).
Formal: Uses \(d/m \le 1\), the binomial theorem and \(1 + q \le e^q\).

Link by link, with \(q = d/m\). The first expression is Sauer’s sum shrunk by \(q^d\). The second gives each term its own, larger, factor \(q^i\). The third lets \(i\) run on to \(m\), which only adds non-negative terms. The **binomial theorem** says that sum is exactly \((1 + q)^m\): multiply out \(m\) copies of \(1 + q\), and you can choose \(q\) from \(i\) of the brackets in \(\binom{m}{i}\) ways. Finally \(1 + q \le e^q\), raised to the power \(m\), gives \(e^{qm} = e^d\). Multiply both ends by \((m/d)^d\). \(\blacksquare\)

With \(m = 8\) and \(d = 2\):

```python
from math import comb, e

m, d = 8, 2
q = d / m
left = q ** d * sum(comb(m, i) for i in range(d + 1))
mid = sum(comb(m, i) * q ** i for i in range(d + 1))
full = sum(comb(m, i) * q ** i for i in range(m + 1))
print(round(left, 4), mid, round(full, 4),
      round((1 + q) ** m, 4), round(e ** d, 4))
```

It prints `2.3125 4.75 5.9605 5.9605 7.3891`: the links in order, the third and fourth equal as the binomial theorem promises. And over every \(1 \le d \le m < 200\), with a look at the sizes for \(d = 2\):

```python
from math import comb, e

def sauer(m, d):
    return sum(comb(m, i) for i in range(d + 1))

ratio = max(sauer(m, d) / (e * m / d) ** d
            for m in range(1, 200) for d in range(1, m + 1))
print(round(ratio, 4))
for m in (10, 100, 1000):
    poly = round((e * m / 2) ** 2)
    print(m, sauer(m, 2), poly, len(str(2 ** m)))
```

It prints `0.7358`, so the sum never passes the bound there, and then `10 56 185 4`, `100 5051 18473 31`, `1000 500501 1847264 302`: \(m\), the sum, the bound, and the number of digits in \(2^m\).
:::

## From a short list to a promise

::: cauliflower
This is the slowest stretch of the lesson. On a first reading, take the bold sentences and the picture, leave the folds closed, and you’ll still follow everything after it.
:::

Lesson 4 gave a promise for a finite class: add up one failure chance per rule with the union bound, and pay \(\log |\mathcal H|\) for the class. You have infinitely many intervals, so that bill is infinite. But you’ve just seen that on any handful of messages, infinitely many intervals collapse into a short list. So the plan is to **pay for the labellings instead of the rules**: \(\log \tau_{\mathcal H}\) where \(\log |\mathcal H|\) used to be.

How do you compare a training score with a true risk that nobody can compute? In three moves.

**Move one: invent a second sample.** Picture another \(m\) examples from the same \(\mathcal D\), a **ghost sample** that nobody ever collects. The true risk is what a ghost score comes to on average, so if the real score stays close to ghost scores, it stays close to the truth. Now both sides of the comparison are scores on a list of examples.

**Move two: shuffle real and ghost.** Both lists come from the same place, so at any position the real example and its ghost could have traded places and nobody could tell. So let a coin decide, position by position: stay or swap. Why bother? In a moment you’ll freeze all the examples, to get a short list of labellings. A promise needs some chance left in it, and the coins are that chance. They don’t change the odds of anything.

**Move three: count.** Freeze all \(2m\) examples, so only the coins are still random. A rule now matters only through how it labels those \(2m\) points, so your infinitely many rules are at most \(\tau_{\mathcal H}(2m)\) different ones. For any one of them, the coins rarely leave a big difference between its scores on the two sides (that’s Hoeffding’s inequality), and the union bound pays for the whole list.

[[diagram:ghost-sample]]

All that bounds the worst gap *on average*. One blunt last step, Markov’s inequality (a gap can’t often be many times its own average), turns the average into “with probability at least \(1 - \delta\)”, and that’s how \(\delta\) ends up downstairs.

Here’s what the three moves buy. One setup line first: \(\mathcal D\) is now a distribution over examples \(z = (x, y)\), a score with its label, and the labels may be careless. The loss \(\ell(h, z) = \mathbb 1[h(x) \ne y]\) is the 0-1 loss: the example \((0.55, \text{keep})\) costs a rule 1 if it says junk. We also assume the domain has at least \(2m\) points, which a score line has to spare. And don’t decode the box all at once: only one thing in it depends on your class, \(\tau_{\mathcal H}(2m)\).

**Theorem (uniform convergence from a small growth function).** For every class \(\mathcal H\), every distribution \(\mathcal D\) and every \(\delta \in (0, 1)\), with probability at least \(1 - \delta\) over \(S \sim \mathcal D^m\), every \(h \in \mathcal H\) satisfies

::: formula
\[ \part{gap}{|L_{\mathcal D}(h) - L_S(h)|} \le \frac{\part{top}{4 + 2\sqrt{\part{log}{\log \part{tau}{\tau_{\mathcal H}(2m)}}}}}{\part{bottom}{\delta \sqrt{2m}}}. \]

```python
from math import log, sqrt

m, delta = 200, 0.1
<<tau|tau = 2 * m + 1>>
bound = <<top|(4 + 2 * sqrt(<<log|log(tau)>>))>> / <<bottom|(delta * sqrt(2 * m))>>
<<gap|print(tau, round(bound, 4))>>
```

```text
401 4.4483
```

- tau: The labellings of \(2m\) points, twice the training size. Twice, because the ghosts need labels too.
  Here: thresholds give \(\tau(400) = 401\).
- log: The natural logarithm of that count. This is the price of the class.
  Here: \(\log 401 \approx 5.99\).
- top: Its square root, doubled, plus 4. The 4 and the 2 come from the proof.
  Here: about 8.9.
- bottom: More labels shrink the bound, through \(\sqrt{2m}\). Asking to be surer (a smaller \(\delta\)) inflates it.
  Here: \(0.1 \times \sqrt{400} = 2\).
- gap: The distance between one rule’s training score and its true risk. “Every \(h\)” makes the bound hold for the worst of them.
  Here: at 200 labels, at most 4.45.
- all: Every rule’s training score is close to its true risk, within a number that sees the class only through \(\tau\).
  Here: `401 4.4483`.
:::

In plain words: **with probability at least \(1 - \delta\), no rule’s training score is off by more than an amount that depends on the class only through how many ways it labels \(2m\) points.**

4.45? A gap between two risks can never pass 1, so at 200 labels this says nothing at all. Don’t throw it out. For thresholds, the top grows like the square root of a logarithm and the bottom like \(\sqrt{m}\), so the bound does shrink, and you have millions of clicks.

::: romanesco
The theorem gives a ceiling on the gap, not the gap. A ceiling of 4.45 doesn’t mean anything is off by 4.45. It means this argument can’t tell you yet.
:::

::: questions
**Isn’t the ghost sample cheating, when we don’t have it?**
You never need it. It lives only inside the proof, like a variable you introduce to solve an equation. The theorem’s bound mentions only the \(m\) real labels.

**Where did the infinite class go?**
It was never a problem once the points were fixed. Intervals on 400 given scores are one short list, however many pairs of ends you could write down.

**Why \(2m\) and not \(m\)?**
The real examples and the ghosts both have to be labelled, and together they cover up to \(2m\) points.
:::

::: fold The full proof, in seven steps
Two more symbols from lesson 2. \(\mathbb E[\cdot]\) is the **expected value**, the long-run average of a random number; a subscript says which draw is averaged over. \(\sup_{h \in \mathcal H}\), the **supremum**, is the largest value over all rules in the class, or, when no rule attains it, the value they creep up to. Read it as “the worst case over the class”.

The proof bounds the average worst gap, \(\mathbb E_{S \sim \mathcal D^m}\left[\sup_{h \in \mathcal H} |L_{\mathcal D}(h) - L_S(h)|\right]\), by \((4 + 2\sqrt{\log \tau_{\mathcal H}(2m)})/\sqrt{2m}\), and then turns that average into a probability.

*Step 1: from average to probability.* Let \(Z = \sup_{h} |L_{\mathcal D}(h) - L_S(h)|\), a non-negative random number. **Markov’s inequality** says that for such a \(Z\) and any \(a > 0\), \(\mathbb P[Z \ge a] \le \mathbb E[Z]/a\). (Proof: \(a \cdot \mathbb 1[Z \ge a] \le Z\) always; take averages.) With \(a = \mathbb E[Z]/\delta\), the chance that \(Z \ge \mathbb E[Z]/\delta\) is at most \(\delta\). So a bound on \(\mathbb E[Z]\), divided by \(\delta\), holds with probability at least \(1 - \delta\). (If \(\mathbb E[Z] = 0\), then \(Z = 0\) with probability 1 and there is nothing to prove.) It remains to bound \(\mathbb E[Z]\).

Markov in one breath: a non-negative number can rarely be many times its own average. Watch one rule’s gap, for the threshold \(h_{0.5}\) when the truth cuts at \(t^\star = 0.6\) (true risk 0.1), over 20,000 training sequences of 30 uniform scores:

```python
import random

rng, m, delta = random.Random(0), 30, 0.1
Z = [abs(sum(0.5 < rng.random() <= 0.6 for _ in range(m)) / m
         - 0.1) for _ in range(20_000)]
EZ = sum(Z) / len(Z)
share = sum(z >= EZ / delta for z in Z) / len(Z)
print(round(EZ, 4), round(EZ / delta, 4), share)
```

It prints `0.0427 0.4273 0.0`. The gap averages 0.043, Markov allows it to reach ten times that at most 10% of the time, and here it never did. Safe and generous.

*Step 2: the ghost sample.* Let \(S' = (z'_1, \dots, z'_m) \sim \mathcal D^m\), independent of \(S\). Each \(\ell(h, z'_i)\) has mean \(L_{\mathcal D}(h)\), so by linearity of expectation \(L_{\mathcal D}(h) = \mathbb E_{S'}[L_{S'}(h)]\). Then

\[ \begin{aligned} |L_{\mathcal D}(h) - L_S(h)| &= \left| \mathbb E_{S'}\left[ L_{S'}(h) - L_S(h) \right] \right| \\ &\le \mathbb E_{S'}\left| L_{S'}(h) - L_S(h) \right| \\ &\le \mathbb E_{S'}\left[ \sup_{h' \in \mathcal H} |L_{S'}(h') - L_S(h')| \right]. \end{aligned} \]
Tip: Your score misses the true risk by no more than this: draw a second, imaginary sample, take the biggest difference any hypothesis shows between its two scores, and average that over all the second samples you could draw.
Formal: The ghost sample \(S'\) is i.i.d. from \(\mathcal D\) and independent of \(S\).

Left to right: the gap we care about; the true risk rewritten as the average ghost score; “the size of an average is at most the average of the sizes”; and the inside can only grow when replaced by its worst case over the class (the prime in \(h'\) just gives that worst rule its own name). The right side no longer depends on \(h\), so it also bounds the supremum of the left side. For the threshold \(h_{0.5}\) and one real sample of 30 scores:

```python
import random

rng, m = random.Random(0), 30
wrong = lambda x: 0.5 < x <= 0.6
L = lambda xs: sum(map(wrong, xs)) / m
S = [rng.random() for _ in range(m)]
ghosts = [L([rng.random() for _ in range(m)])
          for _ in range(20_000)]
mean = sum(ghosts) / len(ghosts)
spread = sum(abs(g - L(S)) for g in ghosts) / len(ghosts)
print(L(S), round(mean, 4), round(abs(mean - L(S)), 4),
      round(spread, 4))
```

It prints `0.1 0.1001 0.0001 0.0427`. The ghost scores average the true risk, as promised. This real sample happens to have no gap at all, and the average distance to a ghost, 0.043, is larger, as the first inequality allows.

Taking \(\mathbb E_S\) of both sides, and writing each score as an average of losses,

\[ \begin{aligned} \Delta_i(h) &= \ell(h, z'_i) - \ell(h, z_i), \\ \mathbb E_S[Z] &\le \mathbb E_{S, S'}\left[ \sup_{h \in \mathcal H} \left| \frac{1}{m} \sum_{i=1}^{m} \Delta_i(h) \right| \right]. \end{aligned} \]
Tip: On average, the biggest gap between a score and the true risk is at most the biggest gap between the scores on two samples of the same size.
Formal: Here \(Z = \sup_{h \in \mathcal H} |L_{\mathcal D}(h) - L_S(h)|\).

Here \(\Delta_i(h)\) (Delta) is just a short name for ghost loss minus real loss at position \(i\), so the inside is \(L_{S'}(h) - L_S(h)\) written position by position, and \(\mathbb E_{S, S'}\) averages over both samples.

*Step 3: random signs.* The \(2m\) examples \(z_1, \dots, z_m, z'_1, \dots, z'_m\) are i.i.d. So swapping \(z_i\) with \(z'_i\) for some indices \(i\) doesn’t change their joint distribution, nor the average of any function of them. A swap at position \(i\) flips the sign of the \(i\)-th term. So for every sign vector \(\sigma \in \{\pm 1\}^m\),

\[ \begin{aligned} & \mathbb E_{S, S'}\left[ \sup_{h} \left| \frac{1}{m} \sum_{i} \Delta_i(h) \right| \right] \\ &\quad = \mathbb E_{S, S'}\left[ \sup_{h} \left| \frac{1}{m} \sum_{i} \sigma_i \Delta_i(h) \right| \right]. \end{aligned} \]
Tip: Flipping the sign of some differences changes nothing once you average over all possible samples, because a flip is the same as swapping a real example with its ghost, and both came from the same source.
Formal: Holds for every fixed \(\sigma\), since the \(2m\) examples are i.i.d.

Here \(\sigma\) (sigma) is a list of \(m\) signs, each \(+1\) or \(-1\); \(\{\pm 1\}^m\) is the set of all \(2^m\) such lists; and \(\sigma_i = -1\) means “swap position \(i\)”. A world small enough to average exactly: scores 0.55, 0.65 or 0.9, equally likely, \(t^\star = 0.6\), two rules (\(t = 0.5\) and \(t = 0.7\)) and \(m = 2\), so there are four sign vectors:

```python
from itertools import product

pts, t_star, m = (0.55, 0.65, 0.9), 0.6, 2
H = [lambda x, t=t: (x > t) != (x > t_star) for t in (0.5, 0.7)]

def value(sigma):
    total = 0
    for z in product(pts, repeat=2 * m):
        S, G = z[:m], z[m:]
        total += max(abs(sum(s * (h(g) - h(x))
                             for s, x, g in zip(sigma, S, G))) / m
                     for h in H)
    return round(total / len(pts) ** (2 * m), 4)

print([value(s) for s in product((1, -1), repeat=m)])
```

It prints `[0.4938, 0.4938, 0.4938, 0.4938]`: the same value for every sign vector. Each `h` returns the loss itself, `max` is the supremum over the two rules, and the loop over all \(3^4\) equally likely draws is \(\mathbb E_{S, S'}\).

Since all \(2^m\) sign vectors give the same value, so does their average. Draw each \(\sigma_i\) as an independent fair \(\pm 1\) coin, and swap the order of the two averages (there are finitely many \(\sigma\), so linearity allows it):

\[ \mathbb E_S[Z] \le \mathbb E_{S, S'}\, \mathbb E_{\sigma}\left[ \sup_{h \in \mathcal H} \left| \frac{1}{m} \sum_{i=1}^{m} \sigma_i \Delta_i(h) \right| \right]. \]
Tip: Since any fixed choice of signs gives the same average, you can pick the signs by tossing fair coins and average over the tosses too.

\(\mathbb E_\sigma\) is the average over the coins, taken inside the average over the samples.

*Step 4: the infinite class becomes finite.* Now fix \(S\) and \(S'\), and let \(C\) be the set of instances (scores) appearing in them, at most \(2m\) points. Each loss \(\ell(h, z_i)\) depends on \(h\) only through its labels on \(C\). So the supremum over the infinite class is a maximum over at most \(|\mathcal H_C|\) different values. How large can \(|\mathcal H_C|\) be? If \(C\) has fewer than \(2m\) points, add points of \(\mathcal X\) to reach a set \(C^+\) of exactly \(2m\). Each labelling of \(C\) is the shortening of some labelling of \(C^+\), so \(|\mathcal H_C| \le |\mathcal H_{C^+}| \le \tau_{\mathcal H}(2m)\). This is where the growth function enters.

*Step 5: Hoeffding and the union bound.* For each labelling, pick one hypothesis \(h\) that produces it, and write \(c_i = \ell(h, z'_i) - \ell(h, z_i)\), which is 1 if \(h\) is wrong on the ghost and right on the real example, \(-1\) the other way round, and 0 if it does the same on both. Then

::: formula
\[ \part{theta}{\theta_h} = \part{avg}{\frac{1}{m} \sum_{i=1}^{m}} \part{term}{\part{sign}{\sigma_i}\, \part{diff}{c_i}}. \]

```python
c = (1, 0, -1, 1)
sigma = (1, -1, -1, 1)
<<theta|theta>> = <<avg|sum(<<term|<<sign|s>> * <<diff|ci>>>> for s, ci in zip(sigma, c)) / len(c)>>
print(theta)
```

```text
0.75
```

- diff: Ghost loss minus real loss at position \(i\).
  Here: \(c = (1, 0, -1, 1)\).
- sign: The coin for position \(i\).
  Here: \((+1, -1, -1, +1)\).
- term: The coin decides which of the two examples counts as the ghost.
  Here: \(1, 0, 1, 1\).
- avg: Average over the \(m\) positions.
  Here: \(3/4\).
- theta: \(\theta_h\) (theta) is \(h\)’s ghost-minus-real gap after the coins have shuffled.
  Here: 0.75.
- all: The signed gap of one rule.
  Here: `0.75`.
:::

With \(S\) and \(S'\) fixed, the \(c_i\) are fixed numbers and only the signs are random. The terms \(\sigma_i c_i\) are independent, each has mean 0, and each lies in \([-1, 1]\). **Hoeffding’s inequality** from lesson 4 says that an average of \(m\) independent variables, each confined to a range of width \(w\), is more than \(\rho\) (rho, a level you choose) from its mean with probability at most \(2\exp(-2m\rho^2/w^2)\), where \(\exp(u)\) is \(e^u\). Lesson 4 stated it for identically distributed variables, but its proof multiplies one bound per variable and never uses that they share a distribution. Here the width is \(w = 2\), and \(2\rho^2/4 = \rho^2/2\), so

\[ \mathbb P_\sigma\left[ |\theta_h| > \rho \right] \le 2 \exp\left( -\frac{m \rho^2}{2} \right). \]
Tip: For one rule with the two samples held still, the random signs rarely push its average gap far from zero, and the chance drops very fast as the number of examples grows.
Formal: Hoeffding’s inequality for independent terms in \([-1, 1]\) with mean 0, for every \(\rho > 0\).

The subscript says only the coins are random, and this holds for every \(\rho > 0\). A union bound over the at most \(|\mathcal H_C|\) chosen hypotheses gives

\[ \mathbb P_\sigma\left[ \max_{h} |\theta_h| > \rho \right] \le 2 |\mathcal H_C| \exp\left( -\frac{m \rho^2}{2} \right). \]
Tip: The chance that any one of the rules goes too far is at most the chances for all the rules that behave differently on these points, added up.
Formal: Union bound over at most \(|\mathcal H_C|\) rules.

For thresholds on 400 scores, \(|\mathcal H_C| = 401\), with \(m = 200\), in the widest-spread case where every \(c_i = 1\):

```python
import math
import random

rng, m, n_labellings = random.Random(0), 200, 401
c = [1] * m
theta = lambda: sum(rng.choice((-1, 1)) * ci for ci in c) / m
draws = [abs(theta()) for _ in range(20_000)]
for rho in (0.2, 0.35):
    one = 2 * math.exp(-m * rho ** 2 / 2)
    seen = sum(x > rho for x in draws) / len(draws)
    print(rho, seen, f"{one:.2g}", f"{n_labellings * one:.2g}")
```

It prints `0.2 0.0032 0.037 15`, then `0.35 0.0 9.6e-06 0.0038`. At \(\rho = 0.2\), one rule overshoots 0.3% of the time, under Hoeffding’s 3.7%, but 401 times that ceiling is 15, which says nothing. At \(\rho = 0.35\) the union bound is down to 0.4%. Paying for 401 labellings costs only a modestly higher level, because the exponential falls so fast.

*Step 6: from a tail bound to an average.* We need \(\mathbb E_\sigma[\max_h |\theta_h|]\). A **tail bound** says how rarely a number passes each level \(\rho\). If that chance collapses past some point, the number can’t average much more than that point. The next fold proves it:

**Tail lemma.** Let \(X \ge 0\) be a random variable, and suppose \(\mathbb P[X > \rho] \le 2b\, e^{-\rho^2/a^2}\) for all \(\rho \ge 0\), with \(a > 0\) and \(b \ge e\). Then \(\mathbb E[X] \le a(1 + \sqrt{\log b})\).

Apply it with \(a^2 = 2/m\) and \(b = \max(|\mathcal H_C|, e)\); the tail bound of Step 5 still holds with this possibly larger \(b\). Then \(\sqrt{\log b} \le 1 + \sqrt{\log |\mathcal H_C|}\), and \(a = \sqrt{2/m} = 2/\sqrt{2m}\), so

\[ \begin{aligned} \mathbb E_\sigma\left[ \max_h |\theta_h| \right] &\le \frac{2}{\sqrt{2m}} \left( 2 + \sqrt{\log |\mathcal H_C|} \right) \\ &\le \frac{4 + 2\sqrt{\log \tau_{\mathcal H}(2m)}}{\sqrt{2m}}. \end{aligned} \]
Tip: On average over the coin tosses, the worst gap is small when there are many examples, and having more different labellings raises its limit only very slowly.
Formal: The tail lemma, then \(|\mathcal H_C| \le \tau_{\mathcal H}(2m)\).

The second \(\le\) is Step 4’s \(|\mathcal H_C| \le \tau_{\mathcal H}(2m)\).

*Step 7: put it together.* The bound of Step 6 holds for every fixed \(S, S'\), so it survives the outer average in Step 3: \(\mathbb E_S[Z] \le (4 + 2\sqrt{\log \tau_{\mathcal H}(2m)})/\sqrt{2m}\). Step 1 divides by \(\delta\). \(\blacksquare\)
:::

::: fold The tail lemma, and its proof
For a non-negative variable, \(\mathbb E[X] = \int_0^\infty \mathbb P[X > \rho]\, d\rho\). The integral sign \(\int_0^\infty \dots d\rho\) is the area under the curve of \(\mathbb P[X > \rho]\) as \(\rho\) runs from 0 upward: you add the chance of passing each tiny level step. A die shows why that gives the average. It passes level 0 for sure, level 1 with chance \(5/6\), and so on, and \(1 + 5/6 + 4/6 + 3/6 + 2/6 + 1/6 = 3.5\), the average roll.

*Proof.* Split at \(\rho_0 = a\sqrt{\log b}\). Below \(\rho_0\), bound the probability by 1, which contributes \(\rho_0\). Above \(\rho_0\), use the tail bound together with \(1 \le \rho/\rho_0\):

\[ \begin{aligned} \int_{\rho_0}^\infty 2b\, e^{-\rho^2/a^2}\, d\rho &\le \frac{2b}{\rho_0} \int_{\rho_0}^\infty \rho\, e^{-\rho^2/a^2}\, d\rho \\ &= \frac{2b}{\rho_0} \cdot \frac{a^2}{2} e^{-\rho_0^2/a^2} \\ &= \frac{2b}{\rho_0} \cdot \frac{a^2}{2b} = \frac{a}{\sqrt{\log b}} \le a, \end{aligned} \]
Tip: What is left of the area past the splitting point is at most \(a\). The trick is to slip in a factor that is never below 1, which gives an area you can work out exactly.
Formal: Uses \(\rho/\rho_0 \ge 1\), then \(\log b \ge 1\).

where the last step uses \(\log b \ge 1\). Adding the two parts gives \(a\sqrt{\log b} + a\). \(\blacksquare\)

Link by link: the extra factor \(\rho/\rho_0 \ge 1\) makes the area exactly computable; \(-\tfrac{a^2}{2} e^{-\rho^2/a^2}\) has slope \(\rho\, e^{-\rho^2/a^2}\) and fades to 0 as \(\rho\) grows, which gives the area; and \(e^{-\rho_0^2/a^2} = e^{-\log b} = 1/b\). So past \(\rho_0\) so little chance is left that the whole area is at most \(a\). With \(a = 0.1\) and \(b = 401\), adding up thin slices:

```python
from math import exp, log, sqrt

a, b, step = 0.1, 401, 1e-5
rho0 = a * sqrt(log(b))
tail = sum(2 * b * exp(-((rho0 + k * step) / a) ** 2) * step
           for k in range(100_000))
print(round(rho0, 4), round(tail, 4), round(a / sqrt(log(b)), 4),
      round(rho0 + a, 4))
```

It prints `0.2448 0.0381 0.0408 0.3448`: the split point, the area past it, the ceiling \(a/\sqrt{\log b}\) on that area, and the lemma’s \(\rho_0 + a\) on the whole average.
:::

::: fold Watch Steps 4 to 6 run on 400 scores
Draw 400 uniform scores, label them with \(t^\star = 0.6\), split them into \(S\) and \(S'\), and estimate \(\mathbb E_\sigma[\max_h |\theta_h|]\) with random signs:

```python
import math
import random

rng, m, t_star = random.Random(0), 200, 0.6
x = [rng.random() for _ in range(2 * m)]
loss_at = lambda t: [int((xi > t) != (xi > t_star)) for xi in x]
HC = {tuple(loss_at(t)) for t in sorted(x) + [-1.0]}

def max_theta(sigma):
    return max(abs(sum(s * (v[m + i] - v[i])
                       for i, s in enumerate(sigma))) / m
               for v in HC)

draws = [max_theta([rng.choice((-1, 1)) for _ in range(m)])
         for _ in range(300)]
bound = math.sqrt(2 / m) * (2 + math.sqrt(math.log(len(HC))))
mean = sum(draws) / len(draws)
print(len(HC), round(mean, 4), round(bound, 4))
```

It prints `401 0.0845 0.4448`. An infinite class, and on these scores only \(401 = \tau_{\mathrm{thr}}(400)\) different loss vectors, as Step 4 promised. The largest \(|\theta_h|\) averages about 0.085, comfortably under the ceiling of 0.445.
:::

## Is any number of clicks enough?

Now snap the two halves together. Say \(\mathrm{VCdim}(\mathcal H) = d\), with \(d \ge 1\). Sauer’s lemma says the count at \(2m\) points is at most \((2em/d)^d\) (once \(2m \ge d\)). The theorem wants the log of that count, and the log of a \(d\)-th power is \(d\) times a log:

::: formula
\[ \part{gap}{|L_S(h) - L_{\mathcal D}(h)|} \le \frac{4 + 2\sqrt{\part{logtau}{d \log(2em/d)}}}{\part{bottom}{\delta \sqrt{2m}}}. \]

```python
from math import e, log, sqrt

d, delta = 1, 0.1
for m in (200, 20_000, 2_000_000):
    top = 4 + 2 * sqrt(<<logtau|d * log(2 * e * m / d)>>)
    bound = top / <<bottom|(delta * sqrt(2 * m))>>
    <<gap|print(m, round(bound, 4))>>
```

```text
200 4.6441
20000 0.5405
2000000 0.0603
```

- logtau: Sauer’s share: \(d\) copies of \(\log(2em/d)\). It grows, but very slowly.
  Here: thresholds, \(d = 1\), so it is just \(\log(2em)\).
- bottom: Grows like the square root of \(m\), which beats any logarithm.
  Here: 100 times more labels, 10 times bigger.
- gap: So the ceiling on every rule’s gap sinks towards 0.
  Here: 4.64, then 0.54, then 0.06.
- all: With probability at least \(1 - \delta\), for every rule at once, the gap is at most this.
  Here: slightly above the 4.45 you saw at 200, because Sauer’s rounder count is looser than the exact one.
:::

Pick any tolerance you like, and past some \(m\) the ceiling is under it. **A finite VC dimension gives uniform convergence.** (The case \(d = 0\) is a freebie: nothing is shattered, not even one point, so all rules agree everywhere, the class is one function, and lesson 4 covers it. A domain with only finitely many points has only finitely many different rules, so lesson 4 covers that too, and the theorem’s “at least \(2m\) points” costs you nothing.)

That’s the arrow you owed. The circle of the fundamental theorem is closed, noisy labels and all, because nothing here ever asked for a perfect rule. So yes, reviewer: **some number of clicks is enough.**

::: fold How many labels the proof asks for, exactly
Write \(u = d \log(2em/d)\). When \(u \ge 4\), we have \(4 \le 2\sqrt u\), so the numerator is at most \(4\sqrt u\) and the bound is at most \(\frac{1}{\delta}\sqrt{8u/m}\). This is at most \(\varepsilon\) when

\[ \begin{aligned} m &\ge \frac{8 d \log(2em/d)}{(\delta\varepsilon)^2} \\ &= \alpha \log m + \alpha \log(2e/d), \quad \alpha = \frac{8d}{(\delta\varepsilon)^2}. \end{aligned} \]
Tip: There are enough labels once their number is at least a multiple of its own logarithm, plus a constant.
Formal: A sufficient condition, derived for \(u = d \log(2em/d) \ge 4\).

The left side is “\(\sqrt{8u/m}/\delta \le \varepsilon\)”, squared and solved for \(m\); \(\alpha\) (alpha) is just a name for the coefficient. So enough labels means that \(m\) beats a multiple of its own logarithm plus a constant. The unknown sits on both sides, and a small inequality unties it.

**The log lemma.** If \(\alpha \ge 1\) and \(\beta \ge 0\), then \(m \ge 4\alpha \log(2\alpha) + 2\beta\) implies \(m \ge \alpha \log m + \beta\). (\(\beta\), beta, stands for the constant term.) With \(\alpha = 2\) and \(\beta = 1\): \(8 \log 4 + 2 \approx 13.1\), and indeed \(13.1 \ge 2 \log 13.1 + 1 \approx 6.1\).

*Proof.* First, for any \(\gamma > 0\), \(x \ge 2\gamma \log \gamma\) (with \(x > 0\)) implies \(x \ge \gamma \log x\). If \(\gamma \le e\), then \(x - \gamma \log x\) is smallest at \(x = \gamma\), where it equals \(\gamma(1 - \log \gamma) \ge 0\), so the conclusion holds for every \(x > 0\). If \(\gamma > e\), then \(x - \gamma \log x\) increases for \(x > \gamma\), and \(2\gamma\log\gamma > \gamma\). At \(x = 2\gamma \log \gamma\) it equals \(\gamma(\log \gamma - \log(2\log\gamma)) \ge 0\), because \(\gamma \ge 2 \log \gamma\) for every \(\gamma > 0\). Now apply this with \(\gamma = 2\alpha\): \(m \ge 4\alpha \log(2\alpha)\) gives \(m \ge 2\alpha \log m\), that is, \(m/2 \ge \alpha \log m\). Also \(m \ge 2\beta\), because \(4\alpha\log(2\alpha) \ge 0\) when \(\alpha \ge 1\); that is, \(m/2 \ge \beta\). Add the two halves. \(\blacksquare\)

Take \(\beta = \alpha \log(2e/d)\) when \(d \le 5\), and \(\beta = 0\) when \(d \ge 6\) (then \(\log(2e/d) < 0\), and that term only helps). The result:

::: formula
\[ \begin{aligned} \part{need}{m^{\mathrm{UC}}_{\mathcal H}(\varepsilon, \delta)} \le {} & \part{main}{\frac{32 d}{(\delta\varepsilon)^2} \log\left( \frac{16 d}{(\delta\varepsilon)^2} \right)} \\ & + \part{extra}{\frac{16 d}{(\delta\varepsilon)^2} \part{pos}{\max\left\{ \log\tfrac{2e}{d},\, 0 \right\}}}. \end{aligned} \]

```python
from math import e, log, sqrt

d, eps, delta = 1, 0.1, 0.1

def bound(m):
    u = d * log(2 * e * m / d)
    return (4 + 2 * sqrt(u)) / (delta * sqrt(2 * m))

alpha = 8 * d / (delta * eps) ** 2
<<main|main = 4 * alpha * log(2 * alpha)>>
<<extra|extra = 2 * alpha * <<pos|max(log(2 * e / d), 0)>>>>
<<need|m = main + extra>>
print(round(alpha), round(m), round(bound(m), 4))
```

```text
80000 4105441 0.0427
```

- main: \(4\alpha \log(2\alpha)\) written out: \(4\alpha = 32d/(\delta\varepsilon)^2\).
  Here: \(\alpha = 80{,}000\).
- pos: Keep the log when it’s positive, else use 0.
  Here: \(\log(2e) \approx 1.69\).
- extra: Twice \(\beta\).
  Here: about 271,000.
- need: So this many labels are always enough for uniform convergence.
  Here: about 4.1 million, where the bound is down to 0.043, under \(\varepsilon = 0.1\).
- all: About \(d \log(d/(\delta\varepsilon)^2)/(\delta\varepsilon)^2\) labels, times a constant.
  Here: `80000 4105441 0.0427`.
:::

Two loose ends, with \(\varepsilon\) and \(\delta\) below 1. Such an \(m\) is far larger than \(d\), so \(2m \ge d\) holds. And \(m/d \ge 32 \log 16 > 88\), so \(2em/d > 478\), \(\log(2em/d) > 6\), and \(u \ge 4\) holds too. So \(6 \Rightarrow 1\), with a number attached. \(\blacksquare\)
:::

How good is that number in practice? Thresholds give a fair test, since you know their count exactly, \(\tau(2m) = 2m + 1\). The smallest \(m\) at which the theorem’s ceiling drops to \(\varepsilon = 0.1\), with \(\delta = 0.1\), is **662,296**. With clean labels and a threshold for a truth, ERM makes no training mistakes, so that ceiling is also a ceiling on its true risk. Lesson 6a’s two-strip argument does that same job with 30 labels.

::: fold The search that finds 662,296
```python
from math import log, sqrt

def theorem_bound(m, delta, tau_2m):
    return (4 + 2 * sqrt(log(tau_2m))) / (delta * sqrt(2 * m))

eps = delta = 0.1
m = 1
while theorem_bound(m, delta, 2 * m + 1) > eps:
    m *= 2
lo, hi = m // 2, m
while hi - lo > 1:
    mid = (lo + hi) // 2
    ok = theorem_bound(mid, delta, 2 * mid + 1) <= eps
    lo, hi = (lo, mid) if ok else (mid, hi)
print(hi)
```

It prints `662296`. Double until the ceiling is low enough, then halve the gap.
:::

::: talk
**Teammate:** Six hundred thousand labels, for one threshold? We’ve had a proof for thirty since last week.

**Reviewer:** A proof that starts “if every label is right”. Are yours?

**Teammate:** They’re clicks. But the big number is silly. The filter is fine long before that, I’ve watched it.

**Reviewer:** It probably is. What you watched is a run. What I sign is a statement about every distribution, before the run.

**Teammate:** So your number is how many labels we need.

**Reviewer:** No. It’s how many this proof needs to say yes. A sharper proof could say yes sooner.
:::

The proof pays for its generality twice: Markov puts \(1/\delta\) where a \(\log(1/\delta)\) would do, and the ghost and the coins give away constant factors. The sharper, quantitative version of the fundamental theorem, stated in lesson 6a, is proved later on. This one still answers yes or no, and with patience it even gives a number. Time to get yours.

## Fix the bug

First, what does a rule really cost when clicks are careless? Say it disagrees with the junk your users mean, \([0.55, 0.8]\), on a share \(w\) of the arriving mail. Where it agrees, it’s wrong only when the click is wrong. Where it disagrees, it’s wrong whenever the click is right:

::: formula
\[ \part{risk}{L_{\mathcal D}(h)} = \part{agree}{0.05\,(1 - w)} + \part{differ}{0.95\, w} = \part{short}{0.05 + 0.9\, w}. \]

```python
def risk(w):
    <<risk|return>> <<agree|0.05 * (1 - w)>> + <<differ|0.95 * w>>

for w in (0.0, 0.2, 0.25):
    print(w, round(risk(w), 4), <<short|round(0.05 + 0.9 * w, 4)>>)
```

```text
0.0 0.05 0.05
0.2 0.23 0.23
0.25 0.275 0.275
```

- agree: On the share \(1 - w\) where rule and users agree, the click contradicts the rule 5% of the time.
  Here: with \(w = 0.2\), that’s \(0.04\).
- differ: On the share \(w\) where they differ, the click contradicts it 95% of the time.
  Here: \(0.19\).
- short: Collect the terms: \(0.05 - 0.05w + 0.95w\).
  Here: \(0.05 + 0.18\).
- risk: The chance that the rule is contradicted by a fresh click.
  Here: 0.23.
- all: 5% for the careless clicks, plus 0.9 for every unit of \(w\).
  Here: the three rows are three kinds of rule, drawn below.
:::

The best interval is \([0.55, 0.8]\) itself: \(w = 0\), true risk 0.05. The best threshold says junk above 0.55 and trips over the newsletters, \(w = 0.2\). No threshold does better: with its cut-off below 0.8 it calls every newsletter junk (\(w \ge 0.2\)), and with its cut-off at 0.8 or above it keeps all of \([0.55, 0.8]\) (\(w \ge 0.25\)). And an ERM for unions of intervals can wrap a tiny band around every junk click and keep everything else. No training mistakes, and it disagrees with nearly the whole band, \(w = 0.25\). Other unions would do better. But a certificate has to cover whichever rule ERM hands you, this one included.

[[diagram:noisy-clicks]]

So the reviewer’s target, within \(\varepsilon = 0.1\) of the best interval, means a true risk of at most 0.15, with confidence \(1 - \delta = 90\%\).

And here is how you certify it. Get the theorem’s ceiling down to \(\varepsilon/2 = 0.05\). Then the clicks are 0.05-representative, and lesson 4 takes it from there: ERM lands within 0.1 of the best rule in the class. Half the tolerance, because ERM can lose it twice: once when its own score flatters it, once when the best rule’s score is unlucky. For intervals:

::: formula
\[ \frac{\part{top}{4 + 2\sqrt{\log \part{tau}{\left(\binom{2m}{2} + 2m + 1\right)}}}}{\part{bottom}{\delta \sqrt{2m}}} \part{half}{\le \frac{\varepsilon}{2}} \]

```python
from math import comb, log, sqrt

m, eps, delta = 10_000, 0.1, 0.1
<<tau|tau = comb(2 * m, 2) + 2 * m + 1>>
bound = <<top|(4 + 2 * sqrt(log(tau)))>> / <<bottom|(delta * sqrt(2 * m))>>
print(round(bound, 4), <<half|bound <= eps / 2>>)
```

```text
0.9011 False
```

- tau: The interval count from the table, \(\binom{m}{2} + m + 1\), with \(2m\) points in place of \(m\).
  Here: about 200 million labellings of 20,000 points.
- top: The theorem’s numerator.
  Here: about 12.7.
- bottom: Its denominator.
  Here: \(0.1 \times \sqrt{20{,}000} \approx 14.1\).
- half: The test: the ceiling must be at most half the tolerance.
  Here: 0.9 is nowhere near 0.05.
- all: Certify a number of clicks when the ceiling, with the exact interval count, is at most \(\varepsilon/2\).
  Here: ten thousand clicks are not enough.
:::

Your turn. The reviewer is waiting, the log holds five million clicks a week, and you choose the class and the number of clicks. One rule of the game: the launch waits for every click you ask for, so the reviewer signs only for a log within 10% of the fewest certified clicks. Losing first is allowed.

[[lab-act2]]

Try a million clicks. Then \(2m = 2{,}000{,}000\), the interval count is \(2{,}000{,}001{,}000{,}001\), its log is about 28.32 and the square root of that about 5.32, so the top is \(4 + 10.64 = 14.64\). The bottom is \(0.1 \times \sqrt{2{,}000{,}000} \approx 141.42\). The ceiling is about 0.1035, twice what you need. A program can search for the smallest certified number, for thresholds (whose count at \(n\) points is \(n + 1\)) and for intervals:

```python
from math import comb, log, sqrt

def bound(m, delta, tau_2m):
    return (4 + 2 * sqrt(log(tau_2m))) / (delta * sqrt(2 * m))

tau = {"thresholds": lambda n: n + 1,
       "intervals": lambda n: comb(n, 2) + n + 1}
eps = delta = 0.1
m = 10 ** 6
print(round(bound(m, delta, tau["intervals"](2 * m)), 4))
for name, t in tau.items():
    lo, hi = 1, 2 ** 23
    while hi - lo > 1:
        mid = (lo + hi) // 2
        ok = bound(mid, delta, t(2 * mid)) <= eps / 2
        lo, hi = (lo, mid) if ok else (mid, hi)
    print(name, hi)
print(round(2 * sqrt(log(2)) / delta, 4))
```

It prints `0.1035`, then `thresholds 2825554`, `intervals 4623683`, and `16.6511`. That last number belongs to unions of intervals. They shatter every set, so \(\tau_{\cup}(2m) = 2^{2m}\) and its log is \(2m \log 2\). Put that into the bound and the \(\sqrt{2m}\) cancels in the second part: you get \(4/(\delta\sqrt{2m}) + 2\sqrt{\log 2}/\delta\), and the second term alone is 16.65, whatever \(m\) is.

::: broccoli
Your number doesn’t match? Check two things: the logarithm is the natural one, and the count is taken at \(2m\) points while the square root downstairs is \(\sqrt{2m}\), not \(\sqrt{m}\).
:::

So the three classes sort themselves, just as their VC dimensions said they would.

- **Unions of intervals**, infinite: no certificate from this theorem, ever. And the band-wrapping ERM sits at true risk 0.275.
- **Thresholds**, 1: certified at 2,825,554 clicks. Certified *what*? That ERM lands within 0.1 of the best threshold, whose risk is 0.23, so at most 0.33. A class that misses the truth stays wrong, however well it’s certified, as in lesson 1.
- **Intervals**, 2: certified at 4,623,683 clicks, inside the week’s five million. With probability at least 90%, ERM’s true risk is at most \(0.05 + 0.1 = 0.15\).

::: fold One run of ERM at the certified size
ERM for intervals is lesson 6a’s maximum-subarray scan: a junk click weighs \(+1\), a keep click \(-1\), and the best run of neighbors wins. Sorting costs \(O(m \log m)\) time, the scan \(O(m)\), and the clicks take \(O(m)\) space. A click says junk when “inside \([0.55, 0.8]\)” and “careless” disagree, which is what the `!=` says.

```python
import random

rng, m, a, b, flip = random.Random(0), 4_623_683, 0.55, 0.8, 0.05
xs = sorted(rng.random() for _ in range(m))
best, lo, hi, run, start = 0, None, None, 0, 0.0
for x in xs:
    w = 1 if (a <= x <= b) != (rng.random() < flip) else -1
    run, start = (run + w, start) if run > 0 else (w, x)
    if run > best:
        best, lo, hi = run, start, x
w = abs(lo - a) + abs(hi - b)
print(f"{lo:.6f} {hi:.6f} {0.05 + 0.9 * w:.6f}")
```

It prints `0.550000 0.800000 0.050000`: the learned ends match the true ones to six decimals.

And with only a thousand clicks? Run it 2,000 times and look at the middle run, the worst one, and how many end above 0.06:

```python
import random

def true_risk(seed, m=1000, a=0.55, b=0.8):
    rng = random.Random(seed)
    xs = sorted(rng.random() for _ in range(m))
    best, lo, hi, run, start = 0, a, b, 0, 0.0
    for x in xs:
        w = 1 if (a <= x <= b) != (rng.random() < 0.05) else -1
        run, start = (run + w, start) if run > 0 else (w, x)
        if run > best:
            best, lo, hi = run, start, x
    return 0.05 + 0.9 * (abs(lo - a) + abs(hi - b))

risks = sorted(true_risk(seed) for seed in range(2000))
print(round(risks[1000], 3), round(risks[-1], 3),
      sum(r > 0.06 for r in risks))
```

It prints `0.052 0.065 6`.
:::

The certificate promises at most 0.15, and this kind of run does far better, even with a thousand clicks: in 2,000 runs of that size, the worst true risk was 0.065. But a good run is not a certificate. You ask for 4,623,683 clicks because that’s what this proof can stand behind, and this time the reviewer signs.

## Recap and the next bug

::: recap
- The **growth function** \(\tau_{\mathcal H}(m)\) counts the most labellings a class produces on \(m\) points. It is \(2^m\) up to the VC dimension, and then thresholds give \(m + 1\), intervals \(\binom{m}{2} + m + 1\).
- **Sauer’s lemma**: VC dimension \(d\) means \(\tau_{\mathcal H}(m) \le \sum_{i \le d} \binom{m}{i}\), a polynomial. The reason: labellings never outnumber shattered subsets.
- A short list is enough for a promise: with probability at least \(1 - \delta\), every rule’s gap is at most \((4 + 2\sqrt{\log \tau_{\mathcal H}(2m)})/(\delta\sqrt{2m})\). The route: ghost sample, coin swaps, count.
- So a finite VC dimension gives uniform convergence, and the fundamental theorem’s circle is closed.
- On the click log, intervals get the certificate you wanted, inside one week of clicks. Thresholds can only be certified near a wrong rule, and unions not at all. The numbers are generous ceilings.
:::

The inbox is clean and the certificate is signed. You’ve barely sat down when your teammate turns up. “I’ve got a pull request.” Scores are blunt, she says. What you want are **decision lists**: “if the score is above 0.9 and the sender is unknown, junk; else if there’s no link, keep; else if …; else keep”. Short lists for quiet weeks, long ones when the spammers get clever, and no cap on the length.

You check. Lists of length at most \(k\) have a finite VC dimension, for each \(k\). But the class of *all* lists, of every length, shatters sets of every size. Infinite VC dimension: by the fundamental theorem, no learner PAC learns it. And yet a learner that prefers short lists, and takes a long one only when the data insist, sounds perfectly sensible. Can a class like that be learned at all, in some weaker but still honest sense?

## Still not tired?

Everything below is extra, in any order.

### What people get wrong

**“The proven number is how many labels to buy.”** It’s a number that is sure to work, and it can be wildly more than enough: 662,296 for thresholds where a direct argument uses 30. Use the direct argument when you have one.

**“Uniform convergence needs a finite class.”** Thresholds are infinite. On 400 fixed scores they leave 401 loss vectors, and the proof never needs more. What a class costs is how many ways it labels \(2m\) points, not how many rules it lists.

### Concept check

Write something down before you peek, with your reasoning.

**1. The two piles.** Why does counting every tail once, and the doubled ones again, give exactly the number of labellings? And why must the sets that cover the doubled tails be shattered by the rules that have a twin (the proof calls them \(\mathcal H'\)), not by just any rules in \(\mathcal H\)?

::: fold Check your answer to question 1
A tail that occurs with one first label gives one labelling, a tail with both gives two, and \(Y_1 \subseteq Y_0\), so the total is \(|Y_0| + |Y_1|\). To shatter \(B \cup \{c_1\}\): take \(g \in \mathcal H'\) with the wanted labels on \(B\); its partner agrees on \(B\) and flips \(c_1\); one of the two is what you want. With \(\mathcal H\), a rule that fits \(B\) may have no partner, so \(c_1\) is stuck. For labellings \(\{(0, 0), (0, 1)\}\), the class shatters \(\{c_2\}\) but not \(\{c_1, c_2\}\). Also, \(Y_1\) is the restriction of \(\mathcal H'\), not of \(\mathcal H\), so the induction has to run on \(\mathcal H'\).
:::

**2. Two bands.** Let \(\mathcal H_2\) be “junk if the score lies in one of at most two intervals”. Its VC dimension is 4. Find \(\tau_{\mathcal H_2}(5)\) and \(\tau_{\mathcal H_2}(10)\), and compare them with Sauer’s sum and with \((em/d)^d\).

::: fold Check your answer to question 2
On 5 points, every labelling except 10101, so \(\tau(5) = 31\). On 10 points, the junk is at most two blocks, chosen by their edges among 11 gaps: \(\tau(10) = 1 + \binom{11}{2} + \binom{11}{4} = 386\). Sauer’s sum \(\sum_{i \le 4} \binom{m}{i}\) gives 31 and 386, tight both times. The rounder bound gives about 133 and 2,133: valid, and much looser.
:::

**3. A useless ceiling.** For unions of intervals the theorem’s ceiling never drops below about 16.65 at \(\delta = 0.1\). Does that prove they lack uniform convergence? If not, what does?

::: fold Check your answer to question 3
No. A ceiling that says nothing proves nothing about the true gap. What proves it: unions of intervals have infinite VC dimension, so they are not PAC learnable (lesson 6a), and since uniform convergence would make them PAC learnable (through ERM, as in lesson 6a), they lack uniform convergence too.
:::

### One more puzzle: when are the counts tight?

For a finite set \(A\), you met a chain of two inequalities: the number of labellings \(|\mathcal H_A|\) is at most the number of subsets of \(A\) that \(\mathcal H\) shatters, which is at most \(\sum_{i \le d} \binom{|A|}{i}\), with \(d\) the VC dimension. Find a class for each of the four cases: both equalities, only the first strict, only the second strict, both strict.

::: fold Two hints
You may take the domain to be \(A\) itself and write a class as a set of 0-1 vectors. For a strict first inequality, try two labellings that disagree on both of two points. For a strict second one, try a point that is never labelled junk.
:::

::: fold One answer for each case
Writing each case as labellings, shattered subsets, Sauer’s sum:

- Both equal: thresholds on three points, \(\{000, 001, 011, 111\}\): 4, 4, 4.
- Only the first strict: \(\{00, 11\}\): 2, 3, 3.
- Only the second strict: \(\{00, 10\}\): 2, 2, 3.
- Both strict: \(\{000, 110\}\): 2, 3, 4.
:::
