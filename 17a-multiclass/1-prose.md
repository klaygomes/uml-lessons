# Multiclass and Structured Prediction

## Four filters walk into a folder

The survey is in, and nobody wants “junk or keep” anymore. Your users want **folders**: personal, work, promotions, junk.

Your team doesn’t blink. You already have a good learner for yes/no questions, the [halfspace](../../09a-halfspaces-perceptron/3-page/3-page.html) trained with the [hinge loss](../../15b-soft-svm/3-page/3-page.html). So they train four of them over the weekend: “is it work?”, “is it personal?”, “is it a promotion?”, “is it junk?”. Each one learns from the same labelled mail, relabelled as “my folder” against “everything else”. A new message goes to the folder whose filter says yes.

Monday, 9:00. Ana forwards two of her messages, with one line: “Where did these go?”

::: talk
**Work filter:** “Team lunch Friday, 20% off with our code.” Team. Friday. Mine.

**Promotions filter:** Twenty percent off and a code. Also mine.

**Personal filter:** Fine, fight it out. What about her other one, “Status report, still on for Thursday?”

**Junk filter:** Not mine.

**Promotions filter:** Not mine.

**Work filter:** Sounds a bit personal. A bit like a newsletter. I’ll pass.

**Personal filter:** It’s from the office. I’ll pass too.
:::

One message with two owners, one with none. The code has to do something, so it takes the first folder in its list that said yes, and if nobody did, the first folder of all: personal. So the routine work mail, the status reports and meeting notes, keeps landing in personal, and another week of labels doesn’t change it.

This recipe has a name, **one-versus-all**: train one yes/no filter per folder, each against all the rest. Turning a question with many answers into several yes/no questions is called a **reduction**, and the question with many answers is **multiclass** prediction. In symbols, each filter \(h_i\) answers \(+1\) or \(-1\), and the message \(\mathbf x\), a list of word counts, is filed in a folder whose filter gave the largest answer. When several tie, something has to pick.

Each filter is good at its own question. So why are four good filters a bad sorter?

::: fold The two reductions, written out (and a cousin of one-versus-all)
There are \(k\) folders, numbered \(1\) to \(k\), and \(\mathcal Y = \{1, \dots, k\}\) is the set of them. You have the labelled mail \(S = ((\mathbf x_1, y_1), \dots, (\mathbf x_m, y_m))\). One-versus-all builds \(k\) copies of it, one for each filter, with only the labels changed:

::: formula
\[ \part{si}{S_i} = \part{list}{\left( (\mathbf x_1, \part{sign}{(-1)^{\part{ind}{\mathbb 1[y_1 \neq i]}}}), \dots, (\mathbf x_m, (-1)^{\mathbb 1[y_m \neq i]}) \right)}. \]

```python
folders = [1, 3, 1, 4]
for i in (1, 3):
    <<si|S_i>> = <<list|[(f"m{t}", <<sign|(-1) ** <<ind|int(y != i)>>>>)
           for t, y in enumerate(folders, 1)]>>
    print(i, S_i)
```

```text
1 [('m1', 1), ('m2', -1), ('m3', 1), ('m4', -1)]
3 [('m1', -1), ('m2', 1), ('m3', -1), ('m4', -1)]
```

- ind: Lesson 1’s indicator: 1 when the statement is true, 0 when it’s false. The statement is “example \(t\) is not in folder \(i\)”.
  Here: for \(i = 1\) and a message in folder 3, it’s 1.
- sign: \(-1\) to the power 0 is \(+1\), to the power 1 is \(-1\). A compact way to write yes or no.
  Here: in folder \(i\) gives \(+1\), elsewhere \(-1\).
- list: Every message stays as it was, in the same order. Only its label changes.
  Here: four messages in, four pairs out.
- si: The relabelled mail that filter \(i\) trains on.
  Here: \(S_1\) and \(S_3\).
- all: The same mail with every folder replaced by “mine” or “not mine”.
  Here: folders 1, 3, 1, 4 become \(+1, -1, +1, -1\) for filter 1.
:::

A binary learner \(A\) gives \(h_i = A(S_i)\) for every \(i\), and the prediction is

::: formula
\[ h(\mathbf x) \in \part{argmax}{\operatorname*{argmax}_{\part{range}{i \in [k]}}} \part{answer}{h_i(\mathbf x)}. \]

```python
<<answer|h = {1: -1, 2: 1, 3: 1, 4: -1}>>
top = max(h.values())
winners = <<argmax|[i <<range|for i in h>> if h[i] == top]>>
print(winners, min(winners))
```

```text
[2, 3] 2
```

- answer: Filter \(i\)’s verdict on the message.
  Here: filters 2 and 3 say yes.
- range: \([k]\) is short for \(\{1, \dots, k\}\): every folder gets a turn.
  Here: folders 1 to 4.
- argmax: Not the largest value but *where* it is: the set of folders that reach it. It’s a set, hence \(\in\) and not \(=\).
  Here: \(\{2, 3\}\). The smallest-index tie rule picks 2.
- all: File the message in a folder with the largest answer, and break ties somehow.
  Here: folder 2.
:::

When the filters are halfspaces, \(h_i(\mathbf x) = \operatorname{sign}(\langle \mathbf w_i, \mathbf x \rangle)\), where \(\langle \mathbf w_i, \mathbf x \rangle\) means “multiply matching entries and add”. You can also compare those raw scores before taking the sign, which rarely ties. Nobody trained the four scales to agree, though, so that may help or hurt. Everything proved below is about the yes/no version.

The cousin is **all-pairs**: one filter \(h_{i,j}\) for every pair of folders \(i < j\), trained only on the mail of those two, with \(+1\) meaning \(i\). That’s \(\binom k2\) filters, six for four folders. Every pair votes, and the folder with the best tally wins.

::: formula
\[ h(\mathbf x) \in \part{best}{\operatorname*{argmax}_{i \in \mathcal Y}} \part{sum}{\sum_{j \in \mathcal Y}} \part{flip}{\operatorname{sign}(j - i)}\, \part{vote}{h_{i,j}(\mathbf x)}. \]

```python
<<vote|h = {(1, 2): -1, (1, 3): 1, (2, 3): 1}>>
<<flip|sign = lambda a: (a > 0) - (a < 0)>>

def tally(i):
    return <<sum|sum(<<flip|sign(j - i)>> * <<vote|h[min(i, j), max(i, j)]>>
               for j in (1, 2, 3) if j != i)>>

t = [tally(i) for i in (1, 2, 3)]
print(t, <<best|t.index(max(t)) + 1>>)
```

```text
[0, 2, -2] 2
```

- vote: The pair filter’s answer. For \(i > j\), read \(h_{i,j}\) as \(h_{j,i}\), the same filter.
  Here: 2 beats 1, 1 beats 3, 2 beats 3.
- flip: \(+1\) if \(i\) is the lower number of the pair, \(-1\) if it’s the higher, 0 if \(j = i\). It turns “vote for the lower one” into “vote for \(i\)”.
  Here: for folder 2 against folder 1 it’s \(-1\).
- sum: Wins minus losses of folder \(i\).
  Here: 0, 2 and \(-2\).
- best: The folder with the best tally.
  Here: folder 2.
- all: File the message in the folder with the most pairwise wins minus losses.
  Here: folder 2.
:::

Both reductions reuse a learner you trust. One-versus-all runs it \(k\) times on all \(m\) messages, and predicting asks \(k\) filters. All-pairs runs it \(\binom k2\) times on \((k-1)m\) messages in total, and predicting asks \(\binom k2\). And both share one weakness: **no filter is ever told how its answer will be combined with the others.**
:::

## Try to be the work filter

Real mail is hard to picture, so shrink it until it fits on a screen. Each message is now a point, two invented scores. Personal mail fills a disc of radius 1 around \((-5, 5)\), work a disc around \((0, 5)\), promotions a disc around \((5, 5)\), spread evenly inside each. Of all mail, 40% is personal, 20% work, 40% promotions.

The personal and promotions filters have an easy life: one vertical line each, and no mistakes. You get the hard job. You’re the work filter: one straight line, “work” on one side, “not work” on the other. Saying no to everything gets 20% of the mail wrong, the work mail. Beat that.

[[lab]]

You couldn’t, and neither can anyone. **Against the rest, the best line for work is the one that says no to everything.**

Here’s the whole trick. The work disc sits exactly halfway between the other two. So a line can’t reach deeper into work than into *both* of its neighbors. Whatever share of the work mail a line catches, it catches at least that share of one neighbor, and that neighbor has twice as much mail. Every gain is paid for double.

**Proposition (the middle folder has no good halfspace).** In the three-disc world, every halfspace has error at least 20% on the question “work or not?”, and it can reach exactly 20% only by catching work mail with probability zero.

::: fold The proof, with its picture and its formula
[[diagram:ova-trap]]

*Proof.* The two constant filters, always yes and always no, have errors 80% and 20%, so they’re fine. Any other halfspace is \(H = \{\mathbf x : \langle \mathbf u, \mathbf x \rangle + b > 0\}\) with \(\mathbf u\) of length 1, and it says “work” inside \(H\). A message of folder \(i\) is its disc’s center \(\mathbf c_i\) plus a step \(\mathbf z\), uniform on the unit disc. It lands in \(H\) when \(\langle \mathbf u, \mathbf z \rangle + t_i > 0\), where \(t_i = \langle \mathbf u, \mathbf c_i \rangle + b\) is the signed distance from the center to the line. A uniform disc looks the same in every direction, so the chance of that depends only on \(t_i\). Call it \(g(t_i)\). A larger \(t\) only makes the event larger, so \(g\) never decreases, and \(0 \le g \le 1\). Now add up the mistakes:

::: formula
\[ \part{err}{\operatorname{err}(H)} = \part{left}{0.4\, \part{g}{g(t_1)}} + \part{right}{0.4\, g(t_3)} + \part{miss}{0.2\,\bigl(1 - g(t_2)\bigr)}. \]

```python
import math

cap = lambda t: math.acos(t) - t * math.sqrt(1 - t * t)
<<g|g = lambda t: 1 - cap(t) / math.pi>>
t1 = t2 = t3 = -0.5
<<err|err>> = <<left|0.4 * g(t1)>> + <<right|0.4 * g(t3)>> + <<miss|0.2 * (1 - g(t2))>>
print(round(g(-0.5), 3), round(err, 3))
```

```text
0.196 0.317
```

- g: The share of a folder’s disc that lies inside \(H\), when its center is \(t\) inside (negative: outside).
  Here: the line \(x_2 = 5.5\) with “yes” above it leaves every center 0.5 outside, and \(g(-0.5) = 0.196\).
- left: Personal mail wrongly called work: its 40% times the share inside.
  Here: \(0.4 \times 0.196\).
- right: The same for promotions.
  Here: \(0.4 \times 0.196\).
- miss: Work mail left outside.
  Here: \(0.2 \times 0.804\).
- err: The error of the halfspace.
  Here: 0.317, worse than saying no.
- all: What it wrongly lets in, plus the work mail it leaves out.
  Here: `0.196 0.317`.
:::

Now the geometry. The work center is the midpoint of the other two, \(\mathbf c_2 = (\mathbf c_1 + \mathbf c_3)/2\), and \(t\) depends on the center by a shift and an inner product, so \(t_2 = (t_1 + t_3)/2\). An average can’t exceed both numbers, so \(\max(t_1, t_3) \ge t_2\). And \(g\) never decreases, so \(g(t_1) + g(t_3) \ge g(\max(t_1, t_3)) \ge g(t_2)\). Put that into the error:

\[ \operatorname{err}(H) \ge 0.4\, g(t_2) + 0.2 - 0.2\, g(t_2) = 0.2 + 0.2\, g(t_2) \ge 0.2. \]
Tip: The two neighbor terms are at least 0.4 g(t₂). Collect the two g(t₂) terms (0.4 minus 0.2), then drop what’s left, which is never negative.

Equality forces \(g(t_2) = 0\): the halfspace catches work mail with probability zero. \(\blacksquare\)

With the line \(x_2 = 5.5\): the error 0.317 is at least \(0.2 + 0.2 \times 0.196 = 0.239\), which is at least 0.2.
:::

::: fold The same experiment with data: 360 directions, every threshold
```python
import math
import random

rng, centers = random.Random(1), [(-5, 5), (0, 5), (5, 5)]
def draw():
    y = rng.choices([0, 1, 2], weights=[4, 2, 4])[0]
    a, r = rng.uniform(0, 2 * math.pi), math.sqrt(rng.random())
    x = (centers[y][0] + r * math.cos(a),
         centers[y][1] + r * math.sin(a))
    return x, (1 if y == 1 else -1)
S = [draw() for _ in range(2_000)]
best = len(S)
for t in (math.radians(deg) for deg in range(360)):
    err = sum(y == -1 for _, y in S)
    c, s = math.cos(t), math.sin(t)
    for _, y in sorted((c * x[0] + s * x[1], y) for x, y in S):
        err += 1 if y == 1 else -1
        best = min(best, err)
work = sum(y == 1 for _, y in S)
print(f"{best / len(S):.3f} {work / len(S):.3f}")
```

It prints `0.210 0.210`: on this sample, the best line found errs on exactly the share that is work mail, which is what saying no costs.
:::

So put the three filters together. On a work message, personal says no, promotions says no, and the best work filter says no. A three-way tie of noes, and the “first folder” rule files it as personal. **With that tie rule, every work message is misfiled: 20% of all mail, from three filters that are each the best possible.**

Your colleague has a patch ready: “Break ties at random. That’s fair to everybody.”

::: guess
With random tie-breaking, what share of all mail does one-versus-all misfile?

- Still 20%: A work message is a tie between three folders. A random pick is right some of the time.
+ About 13%: Right. A random pick lands in work one time in three, so two thirds of the work mail is still lost.
- About 7%: That’s one third of the work mail. Is one third the share that’s lost, or the share that’s saved?
- Close to 0%: The three filters still say the same thing about every work message. How often does a fair three-way pick land on work?

---

\(\tfrac23 \times 20\% = 13.3\%\). Personal and promotions messages get one yes each and never tie. A fairer tie rule spreads the damage around: two work messages in three are still lost.
:::

Or be clever and send every triple no to work. On these discs that makes no mistakes at all! It’s luck of the picture: only one folder ever goes unclaimed, and you know which because you looked. Now put two small folders in the middle of the row, with 35%, 15%, 15% and 35% of the mail. The same argument makes both middle filters say no to everything. Both folders now get the same four noes, so whichever one your fallback names, the other is lost: at least 15% of all mail, whatever the tie rule. The filters have to change.

## One score per folder

Maybe straight lines just can’t sort this world? Stop asking four yes/no questions. Give each folder its own list of weights, \(\mathbf w_{\text{work}}\), \(\mathbf w_{\text{personal}}\) and so on, let each one **score** the message, and file it where the score is largest. In the picture, each list is an arrow. Get the misfiled share to 0%.

[[lab-arrows]]

With the right three arrows, every message lands where it belongs. The rules were there all along: in the language of lesson 5, the approximation error of “largest score wins” is zero here. One-versus-all, with a perfect binary learner and ties going to personal, never finds them. **The fault is in how the pieces are trained, not in what they can say.** Each filter was graded on its own question, and nobody graded the combination.

::: fold Three arrows that work, checked by hand and on 10,000 messages
\[ \mathbf w_{\text{personal}} = \left(-\tfrac{1}{\sqrt 2}, \tfrac{1}{\sqrt 2}\right), \quad \mathbf w_{\text{work}} = (0, 1), \quad \mathbf w_{\text{promotions}} = \left(\tfrac{1}{\sqrt 2}, \tfrac{1}{\sqrt 2}\right). \]
Tip: Three arrows of length 1: up and to the left, straight up, up and to the right.

A work message \((x_1, x_2)\) scores \(x_2\) for work, \((x_2 - x_1)/\sqrt 2\) for personal and \((x_1 + x_2)/\sqrt 2\) for promotions. Work wins both exactly when \((\sqrt 2 - 1)\, x_2 > |x_1|\). In the work disc \(x_2 \ge 4\) and \(|x_1| \le 1\), and \(0.414 \times 4 = 1.66 > 1\), so work always wins. A personal message has \(x_1 \le -4\) and \(x_2 \le 6\): it beats work because \(-x_1 \ge 4 > 0.414 \times 6\), and beats promotions because \(x_1 < 0\). Promotions is the mirror image. No mistakes.

Here are all three learners on the same 10,000 messages. The folders are 0, 1, 2 from left to right.

```python
import math
import random

rng, centers = random.Random(0), [(-5, 5), (0, 5), (5, 5)]
def draw():
    y = rng.choices([0, 1, 2], weights=[4, 2, 4])[0]
    a, r = rng.uniform(0, 2 * math.pi), math.sqrt(rng.random())
    return (centers[y][0] + r * math.cos(a),
            centers[y][1] + r * math.sin(a)), y
S = [draw() for _ in range(10_000)]
h = [lambda x: x[0] < -2.5, lambda x: False, lambda x: x[0] > 2.5]
ova = lambda x: max(range(3), key=lambda i: (h[i](x), -i))
pair = {(0, 1): -2.5, (0, 2): 0.0, (1, 2): 2.5}
wins = lambda x, i: sum((x[0] < c) == (i == a) for (a, b), c
                        in pair.items() if i in (a, b))
allpairs = lambda x: max(range(3), key=lambda i: wins(x, i))
s = 1 / math.sqrt(2)
W = [(-s, s), (0, 1), (s, s)]
mv = lambda x: max(range(3), key=lambda i: W[i][0] * x[0]
                   + W[i][1] * x[1])
for p in (ova, allpairs, mv):
    print(f"{sum(p(x) != y for x, y in S) / len(S):.3f}")
```

It prints `0.200`, `0.000` and `0.000`: one-versus-all, all-pairs, one arrow per folder. All-pairs survives this world because every pair of discs can be split by a line. It has the same blind spot in general: each of its filters sees two folders and never learns how its vote is counted.
:::

So the cure is to train all the lists **together**, with one goal: the right folder must have the largest score.

::: formula
\[ \part{h}{h_{\mathbf w}(\mathbf x)} = \part{argmax}{\operatorname*{argmax}_{y \in \mathcal Y}} \part{score}{\langle \mathbf w_y, \mathbf x \rangle}. \]

```python
w = [(2, 0, -1), (0, 3, 0), (-1, 0, 2), (-2, -1, 3)]
x = (1, 2, 0)
<<score|scores = [sum(a * b for a, b in zip(w_y, x)) for w_y in w]>>
<<h|folder>> = <<argmax|scores.index(max(scores)) + 1>>
print(scores, folder)
```

```text
[2, 6, -1, -4] 2
```

- score: Folder \(y\)’s own weights against the message: multiply matching entries and add. One number per folder.
  Here: folder 2 scores \(0 \cdot 1 + 3 \cdot 2 + 0 \cdot 0 = 6\).
- argmax: Which folder has the largest number.
  Here: the second.
- h: The sorter’s answer. The little \(\mathbf w\) says which weights it uses.
  Here: folder 2.
- all: Score every folder, take the best.
  Here: scores 2, 6, \(-1\), \(-4\), so folder 2.
:::

You already know the two-folder version of this: a halfspace picks \(+1\) or \(-1\), whichever scores higher. What’s new is that the scores get compared with each other, so the learner has to get them right *relative to each other*.

::: fold The general recipe: class-sensitive feature mappings
Stack the \(k\) lists into one long vector \(\mathbf w\), and it looks like this.

[[diagram:multivector]]

That picture has a neat description. **A class-sensitive feature mapping is a function \(\Psi: \mathcal X \times \mathcal Y \to \mathbb R^d\)**: it takes a message *and* a candidate folder and returns a list of \(d\) numbers that say how well that folder fits that message.

**Definition (linear multiclass predictor).** Given \(\Psi\) and a weight vector \(\mathbf w \in \mathbb R^d\), the linear multiclass predictor returns

::: formula
\[ h_{\mathbf w}(\mathbf x) = \part{argmax}{\operatorname*{argmax}_{y \in \mathcal Y}} \part{score}{\langle \mathbf w, \part{psi}{\Psi(\mathbf x, y)} \rangle}. \]

```python
<<psi|psi = {"work": (2, 0), "personal": (0, 1), "promotions": (1, 1)}>>
w = (1, 3)
<<score|score = {y: w[0] * v[0] + w[1] * v[1] for y, v in psi.items()}>>
print(score, <<argmax|max(score, key=score.get)>>)
```

```text
{'work': 2, 'personal': 3, 'promotions': 4} promotions
```

- psi: The numbers for one message paired with one candidate folder.
  Here: three candidates, two numbers each.
- score: The same \(\mathbf w\) turns every candidate’s list into one number.
  Here: 2, 3 and 4.
- argmax: The candidate with the largest score.
  Here: promotions.
- all: One score per folder, highest wins.
  Here: promotions.
:::

**The multivector construction.** Take \(\mathbf x \in \mathbb R^n\), folders \(1\) to \(k\), and \(d = nk\). Cut the \(d\) slots into \(k\) blocks of \(n\), copy the message into block \(y\) and put zeros everywhere else:

::: formula
\[ \Psi(\mathbf x, y) = [\, \part{before}{\underbrace{0, \dots, 0}_{(y-1)n}},\ \part{msg}{\underbrace{x_1, \dots, x_n}_{n}},\ \part{after}{\underbrace{0, \dots, 0}_{(k-y)n}} \,]. \]

```python
k, n, x, y = 4, 3, (1, 2, 0), 2
psi = <<before|[0] * ((y - 1) * n)>> + <<msg|list(x)>> + <<after|[0] * ((k - y) * n)>>
print(psi, len(psi))
```

```text
[0, 0, 0, 1, 2, 0, 0, 0, 0, 0, 0, 0] 12
```

- before: One block of \(n\) zeros for every folder before \(y\).
  Here: \(y = 2\), so one block of three.
- msg: The message itself.
  Here: \((1, 2, 0)\) in block 2.
- after: A block of zeros for every folder after \(y\).
  Here: two blocks.
- all: \(k\) slots, with the message in slot \(y\). Altogether \(kn\) numbers.
  Here: 12 numbers.
:::

Cut \(\mathbf w\) into the same blocks, \(\mathbf w = [\mathbf w_1; \dots; \mathbf w_k]\). Only block \(y\) meets anything that isn’t zero, so

\[ \langle \mathbf w, \Psi(\mathbf x, y) \rangle = \langle \mathbf w_y, \mathbf x \rangle. \]
Tip: The long inner product over all kn entries equals the short one between folder y’s own weights and the message, because every other entry of Ψ is zero.

That’s the “one list per folder” rule, and the name comes from the stack of vectors.

**A halfspace is the case with two labels.** With \(\mathcal Y = \{\pm 1\}\) and \(\Psi(\mathbf x, y) = y\mathbf x\):

::: formula
\[ h(\mathbf x) = \part{argmax}{\operatorname*{argmax}_{y \in \{\pm 1\}}} \part{score}{\langle \mathbf w, \part{flip}{y\mathbf x} \rangle}. \]

```python
w, x = (2, -1), (1, 1)
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
score = {y: <<score|dot(w, <<flip|[y * xi for xi in x]>>)>> for y in (1, -1)}
print(score, <<argmax|max(score, key=score.get)>>)
```

```text
{1: 1, -1: -1} 1
```

- flip: The message for \(+1\), its mirror image for \(-1\).
  Here: \((1, 1)\) and \((-1, -1)\).
- score: \(y \langle \mathbf w, \mathbf x \rangle\): the two scores are opposites.
  Here: 1 and \(-1\).
- argmax: The positive one wins, which is the sign of \(\langle \mathbf w, \mathbf x \rangle\). At a score of 0 the two tie, lesson 9a’s boundary case.
  Here: \(+1\).
- all: The halfspace, written as a contest between two labels.
  Here: 1.
:::

**The hypothesis class.** Allow the weights in a set \(W\), for instance the ball \(W = \{\mathbf w : \|\mathbf w\| \le B\}\) of vectors no longer than \(B\).

::: formula
\[ \part{class}{\mathcal H_{\Psi, W}} = \left\{ \part{pred}{\mathbf x \mapsto \operatorname*{argmax}_{y \in \mathcal Y} \langle \mathbf w, \Psi(\mathbf x, y) \rangle} \;:\; \part{allowed}{\mathbf w \in W} \right\}. \]

```python
import math

psi = {"work": (2, 0), "personal": (0, 1), "promotions": (1, 1)}
def predictor(w):
    <<pred|s = {y: w[0] * v[0] + w[1] * v[1] for y, v in psi.items()}>>
    <<pred|return max(s, key=s.get)>>
<<class|H>> = {w: predictor(w) for w in ((1, 0), (0, 1), (1, 3))
     <<allowed|if math.hypot(*w) <= 1>>}
print(H)
```

```text
{(1, 0): 'work', (0, 1): 'personal'}
```

- pred: The function that sends a message to its best-scoring folder. (\(\mapsto\) reads “is sent to”.)
  Here: one predictor per weight vector.
- allowed: Only weights in \(W\) count. The colon reads “such that”.
  Here: with \(B = 1\), \((1, 3)\) has length 3.16 and isn’t allowed.
- class: The set of all those predictors.
  Here: two of the three candidates. (\((0, 1)\) ties personal and promotions; the first wins.)
- all: Every sorter you get by plugging in allowed weights. With \(\Psi = y\mathbf x\) and \(W = \mathbb R^d\) it’s the homogeneous halfspaces.
  Here: two sorters.
:::

Choosing \(\Psi\) is where your prior knowledge goes in: lesson 1’s inductive bias in a new coat.
:::

::: fold A Ψ that knows about words: TF-IDF
The multivector map assumes nothing. Here’s one that knows text. Fix a dictionary. \(\mathrm{TF}(j, \mathbf x)\), the **term frequency**, is how many times word \(j\) occurs in the message. \(\mathrm{DF}(j, y)\), the **document frequency**, is how many times it occurs in the training messages that are *not* about topic \(y\). With \(m\) training messages, entry \(j\) of \(\Psi(\mathbf x, y)\) is

::: formula
\[ \part{psi}{\Psi_j(\mathbf x, y)} = \part{tf}{\mathrm{TF}(j, \mathbf x)} \part{idf}{\log\left( \frac{m}{\part{df}{\mathrm{DF}(j, y)}} \right)}. \]

```python
import math

S = [("meeting agenda meeting", "work"), ("agenda sale", "work"),
     ("dinner with mom", "personal"),
     ("dinner meeting", "personal"),
     ("sale sale agenda", "promo"), ("dinner sale", "promo")]
words, m = ["meeting", "agenda", "dinner", "sale"], len(S)
def DF(word, y):
    return <<df|sum(t.split().count(word) for t, c in S if c != y)>>
x = "agenda for the meeting about the meeting room"
for y in ("work", "personal", "promo"):
    print(y, <<psi|[round(<<tf|x.split().count(word)>>
                    * <<idf|math.log(m / DF(word, y))>>, 2)
              for word in words]>>)
```

```text
work [3.58, 1.79, 0.0, 0.0]
personal [2.2, 0.69, 0.0, 0.0]
promo [1.39, 1.1, 0.0, 0.0]
```

- tf: How often the word is in this message.
  Here: “meeting” twice.
- df: How common the word is outside topic \(y\).
  Here: “meeting” shows up once outside work, three times outside promotions.
- idf: Large when the word is rare outside \(y\). The natural logarithm keeps one rare word from taking over.
  Here: \(\log 6\) for work, \(\log 2\) for promotions.
- psi: One entry per dictionary word.
  Here: \(2 \log 6 = 3.58\) as evidence for work, \(2 \log 2 = 1.39\) for promotions.
- all: “How often the word is in this message” times “how rare it is outside this topic”.
  Here: with any positive weights, work wins.
:::

This is **term-frequency inverse-document-frequency**, TF-IDF. Its size is the dictionary’s, however many topics there are. The formula needs \(\mathrm{DF}(j, y) > 0\): a word that never occurs outside a topic would get an infinite entry, so real systems treat it separately.
:::

## A mistake with a price tag

So far a mistake is a mistake. Ana disagrees. A work message in personal is a nuisance. A work message in junk is a missed deadline. A newsletter in the wrong folder is a shrug.

So the users fill in a price list:

[[diagram:cost]]

**Definition (cost-sensitive loss).** A **cost** is a function \(\Delta(y', y) \ge 0\), the loss of predicting folder \(y'\) when the right one is \(y\), with \(\Delta(y, y) = 0\). Counting mistakes is the special case where every wrong folder costs 1.

(\(\Delta\) is the Greek capital delta.) Why bother? Take two sorters that each get 4 messages in 100 wrong. One drops four work messages into junk: a bill of 4. The other files four newsletters as personal: 0.8. Same number of mistakes, a fifth of the bill.

The empirical risk is now the **average cost** on your labelled mail, and the true risk is the average cost on the next message to arrive.

::: fold The two risks, written out
::: formula
\[ \part{emp}{L_S(h)} = \frac{1}{m} \sum_{i=1}^m \part{cost}{\Delta(h(\mathbf x_i), y_i)}, \qquad \part{true}{L^\Delta_{\mathcal D}(h)} = \part{expect}{\mathbb E_{(\mathbf x, y) \sim \mathcal D}}\left[ \Delta(h(\mathbf x), y) \right]. \]

```python
C = [[0, .5, .5, 1], [.5, 0, .5, 1], [.2, .2, 0, .2],
     [.5, .5, .2, 0]]
<<cost|delta = lambda yp, y: C[y][yp]>>
pairs = [(0, 0), (3, 0), (1, 2)]
<<emp|L_S>> = sum(delta(yp, y) for yp, y in pairs) / len(pairs)
D = [(0.5, (0, 0)), (0.3, (1, 2)), (0.2, (3, 0))]
<<true|L_D>> = <<expect|sum(p * delta(yp, y) for p, (yp, y) in D)>>
print(round(L_S, 3), round(L_D, 3))
```

```text
0.4 0.26
```

- cost: What \(h\)’s answer costs, given the right folder. Folders are 0 work, 1 personal, 2 promotions, 3 junk in the code, as (predicted, right) pairs.
  Here: work filed as junk costs 1.
- emp: Add the costs on your \(m\) labelled messages, divide by \(m\).
  Here: \((0 + 1 + 0.2)/3 = 0.4\).
- expect: The average over a fresh message, each possible one weighted by how often it arrives.
  Here: 50% filed right, 30% promotions filed as personal, 20% work filed as junk.
- true: What the users feel. The \(\Delta\) on top says which cost is averaged.
  Here: \(0.5 \times 0 + 0.3 \times 0.2 + 0.2 \times 1 = 0.26\).
- all: The same average, once over your mail and once over all future mail.
  Here: `0.4 0.26`.
:::
:::

## Make the right folder win by enough

This part is harder. It has one idea, and the folds can wait.

The obvious plan is ERM: pick the weights with the smallest average cost on the training mail. When no weights get every message right, finding those is computationally hard in general, just as for halfspaces. So do what [lesson 12b](../../12b-convex-learnability/3-page/3-page.html) did: minimize a friendlier **surrogate** that is never below the cost.

::: fold If some weights get everything right: a linear program, and a Perceptron
Say the weights may be any vector (\(W = \mathbb R^d\)), and some \(\mathbf w\) files every training message correctly, as the only winner. Finding one means solving these inequalities:

::: formula
\[ \part{every}{\forall i \in [m],\ \forall y \in \mathcal Y \setminus \{y_i\}}: \quad \part{right}{\langle \mathbf w, \Psi(\mathbf x_i, y_i) \rangle} > \part{other}{\langle \mathbf w, \Psi(\mathbf x_i, y) \rangle}. \]

```python
k, n = 4, 5
w = [int(i == y) for y in range(k) for i in range(n)]
sc = lambda x, y: sum(w[y * n + j] * x[j] for j in range(n))
for x, yi in [((2, 0, 0, 0, 1), 0), ((1, 1, 0, 0, 1), 1)]:
    print([<<right|sc(x, yi)>> > <<other|sc(x, y)>> <<every|for y in range(k) if y != yi>>])
print(12 * (k - 1))
```

```text
[True, True, True]
[False, True, True]
36
```

- every: \(\forall\) reads “for every”, and \(\mathcal Y \setminus \{y_i\}\) is “every folder but the right one”.
  Here: three rivals per message.
- right: The right folder’s score. Here \(\Psi\) is the multivector map, and each folder listens to its own word count.
  Here: 2 for the first message.
- other: A rival’s score.
  Here: on the second message, a personal one, work ties with personal at 1.
- all: Every message, every rival: the right folder scores strictly higher.
  Here: a set of twelve messages and four folders would make \(12 \times 3 = 36\) inequalities.
:::

That’s \(m(k - 1)\) linear inequalities. Strictness is harmless, by lesson 9a’s rescaling: if some \(\mathbf w\) satisfies them, let \(\gamma > 0\) be the smallest of the finitely many gaps, and \(\mathbf w / \gamma\) wins everywhere by at least 1. So it’s a **linear program**. There’s also a multiclass Perceptron with a mistake bound like lesson 9a’s: you’ll prove it in the problems.
:::

What should the surrogate ask for? More than “right folder first”. Ask the right folder to beat each rival **by at least what confusing them would cost**. Work must beat junk by 1. Promotions only has to beat the others by 0.2. That gap of score between the right folder and a rival is the **margin**, lesson 15a’s word.

What do the prices move? Take a newsletter where promotions scores 1, junk 0.5 and the others 0. If every confusion costs 1, the shortfall is \(1 + 0.5 - 1 = 0.5\), and training keeps pushing. With the price list it’s \(0.2 + 0.5 - 1\), below zero: training leaves it alone and spends its nudges elsewhere. A work message with that same lead over junk is charged 0.5 either way.

Prediction never looks at the prices: the largest score wins. They act in training and in the grade.

[[diagram:hinge-margin]]

When a rival gets too close, charge for the shortfall, and charge for the worst rival. That’s the **generalized hinge loss**. Here it is for one list of weights per folder, on a work message that mentions “prize” twice. It scores 1 for work, 0 for personal and promotions and 2 for junk.

::: formula
\[ \part{loss}{\ell(\mathbf w, (\mathbf x, y))} = \part{worst}{\max_{y' \in \mathcal Y}} \Bigl( \part{cost}{\Delta(y', y)} + \part{lead}{\langle \mathbf w_{y'}, \mathbf x \rangle - \langle \mathbf w_y, \mathbf x \rangle} \Bigr). \]

```python
C = [[0, .5, .5, 1], [.5, 0, .5, 1], [.2, .2, 0, .2],
     [.5, .5, .2, 0]]
scores = [1, 0, 0, 2]
y = 0
terms = [<<cost|C[y][yp]>> + <<lead|scores[yp] - scores[y]>>
         <<worst|for yp in range(4)>>]
<<loss|loss>> = <<worst|max(terms)>>
print(terms, loss)
```

```text
[0, -0.5, -0.5, 2] 2
```

- lead: How far rival \(y'\) outscores the right folder. Negative when it trails.
  Here: junk leads work by \(2 - 1 = 1\).
- cost: What filing it there would cost, from the price list.
  Here: 1 for junk, 0.5 for personal and promotions.
- worst: Try every folder, keep the largest. The right folder itself gives \(0 + 0\), so the loss is never negative.
  Here: the four terms are 0, \(-0.5\), \(-0.5\) and 2.
- loss: The generalized hinge loss on this message.
  Here: 2, while the cost of filing it as junk is 1.
- all: The worst rival’s cost plus its lead over the right folder.
  Here: `[0, -0.5, -0.5, 2] 2`.
:::

Why is that a safe thing to minimize? **The loss is never smaller than the cost of the folder the sorter actually picks.** The picked folder scores at least as high as the right one, so its own term is already at least its cost, and the max is at least that term. And the loss is zero exactly when every margin is wide enough.

It’s also convex in \(\mathbf w\), which is what lets you train it. So one-versus-all’s four separate questions become **one question, about all the folders at once**.

::: fold The general definition, and the proof that it bounds the cost
**Definition (generalized hinge loss).** For a class-sensitive map \(\Psi\) and a cost \(\Delta\):

::: formula
\[ \part{loss}{\ell(\mathbf w, (\mathbf x, y))} = \part{worst}{\max_{y' \in \mathcal Y}} \left( \part{cost}{\Delta(y', y)} + \part{lead}{\langle \mathbf w, \Psi(\mathbf x, y') - \Psi(\mathbf x, y) \rangle} \right). \]

```python
C = [[0, .5, .5, 1], [.5, 0, .5, 1], [.2, .2, 0, .2],
     [.5, .5, .2, 0]]
k, n = 4, 5
def psi(x, y):
    return [0] * (y * n) + list(x) + [0] * ((k - 1 - y) * n)
w = [int(i == y) for y in range(k) for i in range(n)]
x, y = (1, 0, 0, 2, 1), 0
def lead(yp):
    return <<lead|sum(a * (b - c) for a, b, c
               in zip(w, psi(x, yp), psi(x, y)))>>
<<loss|loss>> = <<worst|max(<<cost|C[y][yp]>> + lead(yp) for yp in range(k))>>
print(loss)
```

```text
2
```

- lead: The score of \(y'\) minus the score of \(y\), written as one inner product.
  Here: 1 for junk.
- cost: The price of answering \(y'\).
  Here: 1 for junk.
- worst: The largest over all folders.
  Here: junk’s term wins.
- loss: Call it \(\ell\).
  Here: 2, the same message as above.
- all: The same formula as above, for any \(\Psi\).
  Here: `2`.
:::

*Proof that \(\ell \ge \Delta(h_{\mathbf w}(\mathbf x), y)\).*

::: steps
**The pick outscores the truth.** \(\langle \mathbf w, \Psi(\mathbf x, y) \rangle \le \langle \mathbf w, \Psi(\mathbf x, h_{\mathbf w}(\mathbf x)) \rangle\).
Why: the predictor returns a folder with the largest score, whatever the tie rule.

**So adding the difference can only help.** \(\Delta(h_{\mathbf w}(\mathbf x), y) \le \Delta(h_{\mathbf w}(\mathbf x), y) + \langle \mathbf w, \Psi(\mathbf x, h_{\mathbf w}(\mathbf x)) - \Psi(\mathbf x, y) \rangle\).
Why: we added a number that step 1 says is not negative.

**The max is at least one of its terms.** The right side is the term \(y' = h_{\mathbf w}(\mathbf x)\), so it’s at most \(\ell(\mathbf w, (\mathbf x, y))\). \(\blacksquare\)
Why: a maximum over all folders includes that one.
:::

The term \(y' = y\) is \(0\), so \(\ell \ge 0\). And \(\ell = 0\) exactly when every other term is at most 0:

::: formula
\[ \part{every}{\forall y' \neq y}: \quad \part{right}{\langle \mathbf w, \Psi(\mathbf x, y) \rangle} \ge \part{rival}{\langle \mathbf w, \Psi(\mathbf x, y') \rangle} + \part{cost}{\Delta(y', y)}. \]

```python
C = [[0, .5, .5, 1], [.5, 0, .5, 1], [.2, .2, 0, .2],
     [.5, .5, .2, 0]]
scores, y = [2, 0, 0, 0], 0
ok = [<<right|scores[y]>> >= <<rival|scores[yp]>> + <<cost|C[y][yp]>>
      <<every|for yp in range(4) if yp != y>>]
print(ok)
```

```text
[True, True, True]
```

- every: Every rival folder.
  Here: personal, promotions, junk.
- right: The right folder’s score.
  Here: 2.
- rival: The rival’s score.
  Here: 0 each.
- cost: The margin that rival demands.
  Here: 0.5, 0.5 and 1.
- all: The right folder beats each rival by at least the cost of the confusion.
  Here: all three hold, so the loss is 0.
:::

Then the bound is tight too: \(0 \le \Delta(h_{\mathbf w}(\mathbf x), y) \le \ell = 0\). With a price list where every wrong folder costs something, as yours does, every margin is positive, so \(h_{\mathbf w}(\mathbf x) = y\).

A check on four messages, scored with each folder listening to its own word (counts of “meeting”, “mom”, “sale”, “prize” and a constant 1; folders 0 work, 1 personal, 2 promotions, 3 junk):

```python
C = [[0, .5, .5, 1], [.5, 0, .5, 1],
     [.2, .2, 0, .2], [.5, .5, .2, 0]]
k, n = 4, 5
w = [int(i == y) for y in range(k) for i in range(n)]
score = lambda x, y: sum(w[y * n + j] * x[j] for j in range(n))
h = lambda x: max(range(k), key=lambda y: score(x, y))
def hinge(x, y):
    return max(C[y][yp] + score(x, yp) - score(x, y)
               for yp in range(k))
S = [((2, 0, 0, 0, 1), 0), ((1, 1, 0, 0, 1), 1),
     ((0, 0, 1, 1, 1), 3), ((1, 0, 0, 2, 1), 0)]
for x, y in S:
    print(h(x), C[y][h(x)], round(hinge(x, y), 2))
```

Each line it prints is prediction, cost, loss: `0 0 0`, `0 0.5 0.5`, `2 0.2 0.2`, `3 1 2`. The second is a personal message that ties with work and goes to work. The last is a work message with “prize” twice, filed as junk: cost 1, loss 2, because the loss also counts how far junk got ahead.
:::

::: fold Convex and Lipschitz (what training needs), and why it’s called a hinge
From lesson 12a: a function is **convex** when the straight segment between two points of its graph never dips below the graph, and **\(\rho\)-Lipschitz** when moving its input some distance moves its output by at most \(\rho\) times that distance.

**Proposition (convex and Lipschitz).** For a fixed message and folder, \(\mathbf w \mapsto \ell(\mathbf w, (\mathbf x, y))\) is convex and \(\rho\)-Lipschitz with \(\rho = \max_{y' \in \mathcal Y} \|\Psi(\mathbf x, y') - \Psi(\mathbf x, y)\|\).

*Proof.* For each \(y'\), the term \(f_{y'}(\mathbf w) = \Delta(y', y) + \langle \mathbf w, \Psi(\mathbf x, y') - \Psi(\mathbf x, y) \rangle\) is affine in \(\mathbf w\) (a constant plus an inner product), hence convex. \(\ell\) is their maximum, and lesson 12a showed that a maximum of convex functions is convex.

For the Lipschitz part, each \(f_{y'}\) changes by at most \(\rho\) times the distance moved, by Cauchy–Schwarz. For the maximum, let \(y^*\) be a folder with \(\ell(\mathbf u) = f_{y^*}(\mathbf u)\). Then

\[ \ell(\mathbf u) - \ell(\mathbf v) \le f_{y^*}(\mathbf u) - f_{y^*}(\mathbf v) \le \rho\, \|\mathbf u - \mathbf v\|. \]
Tip: At v the maximum is at least as large as y*’s term, so subtracting that term instead can only enlarge the difference; then use the Lipschitz bound for that one affine term.

Swap \(\mathbf u\) and \(\mathbf v\) for the other direction. \(\blacksquare\)

For the multivector map, \(\Psi(\mathbf x, y') - \Psi(\mathbf x, y)\) has \(\mathbf x\) in one block and \(-\mathbf x\) in another, so \(\rho = \sqrt 2\, \|\mathbf x\|\). On the “prize” message that’s \(\sqrt{2 \times 6} = 3.464\). A spot check with two random weight vectors, printing the three numbers in the chain:

```python
import math
import random

rng, k, n = random.Random(1), 4, 5
x, y = (1, 0, 0, 2, 1), 0
sc = lambda w, yy: sum(w[yy * n + j] * x[j] for j in range(n))
f = lambda w, yp: int(yp != y) + sc(w, yp) - sc(w, y)
ell = lambda w: max(f(w, yp) for yp in range(k))
u, v = ([rng.gauss(0, 1) for _ in range(k * n)] for _ in "uv")
ys = max(range(k), key=lambda yp: f(u, yp))
rho = math.sqrt(2) * math.hypot(*x)
print(round(ell(u) - ell(v), 3), round(f(u, ys) - f(v, ys), 3),
      round(rho * math.dist(u, v), 3))
```

It prints `0.65 3.954 19.433`.

**The two-label case is lesson 15b’s hinge.** Take \(\mathcal Y = \{\pm 1\}\), cost 1 for a mistake, and \(\Psi(\mathbf x, y) = y\mathbf x / 2\). The term \(y' = y\) is 0. The term \(y' = -y\) is \(1 - y\langle \mathbf w, \mathbf x \rangle\). The larger of the two is \(\max\{0, 1 - y\langle \mathbf w, \mathbf x \rangle\}\). (The \(1/2\) keeps the gap between the two scores at \(y \langle \mathbf w, \mathbf x \rangle\) rather than twice that.)

```python
import random

rng = random.Random(0)
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
psi = lambda x, y: [y * xi / 2 for xi in x]
def g_hinge(w, x, y):
    s = lambda yp: dot(w, psi(x, yp))
    return max(int(yp != y) + s(yp) - s(y) for yp in (-1, 1))
gap = 0.0
for _ in range(10_000):
    w = [rng.gauss(0, 1) for _ in range(3)]
    x = [rng.gauss(0, 1) for _ in range(3)]
    y = rng.choice((-1, 1))
    hinge = max(0, 1 - y * dot(w, x))
    gap = max(gap, abs(g_hinge(w, x, y) - hinge))
print(f"{gap:.1e}")
```

It prints `8.9e-16`, floating-point dust: the two losses agree.
:::

## Train all the folders together

The loss is convex and Lipschitz, so lesson 14a’s [SGD](../../14a-gradient-descent/3-page/3-page.html) takes it from here, one message at a time:

1. Find the worst rival, the folder \(\hat y\) that wins the max.
2. If it’s the right folder, do nothing.
3. If not, nudge the right folder’s weights toward the message and \(\hat y\)’s weights away from it.

It’s the Perceptron’s instinct, with the price list deciding who the worst rival is. One nudge by hand, on the “prize” message (one “meeting”, two “prize”, the constant 1: squared length 6), with step 0.1. Junk is the worst rival, so work’s weights gain a tenth of the message and junk’s lose it. Work’s score climbs from 1 to 1.6, junk’s drops from 2 to 1.4, and the loss falls from 2 to \(1 + 1.4 - 1.6 = 0.8\).

And there’s a promise, as in lesson 14a, about the **average** of all the weights along the way: **with enough fresh messages, and a step size chosen to match, its expected cost on new mail, averaged over training runs, is at most a little above the best expected generalized hinge loss that weights up to a chosen length can reach. You choose how little.** With messages no longer than 1 and weights no longer than 5, 10,000 messages are enough to make that little 0.1. The number of folders isn’t in that count.

::: fold Watch it train on twelve messages
Three per folder, counts of “meeting”, “mom”, “sale”, “prize” and a constant 1 (the constant lets a folder have a head start):

```python
import random

X = [(2, 0, 0, 0), (3, 0, 1, 0), (1, 0, 0, 0), (0, 2, 0, 0),
     (1, 1, 0, 0), (0, 3, 1, 0), (0, 0, 2, 0), (0, 0, 3, 1),
     (1, 0, 2, 0), (0, 0, 0, 2), (0, 0, 1, 3), (0, 1, 0, 2)]
S = [(x + (1,), i // 3) for i, x in enumerate(X)]
C = [[0, .5, .5, 1], [.5, 0, .5, 1], [.2, .2, 0, .2],
     [.5, .5, .2, 0]]
k, n, eta, T = 4, 5, 0.05, 5_000
sc = lambda w, x, y: sum(w[y * n + j] * x[j] for j in range(n))
loss = lambda w, x, y, yp: C[y][yp] + sc(w, x, yp) - sc(w, x, y)
w, wbar, rng = [0.0] * (k * n), [0.0] * (k * n), random.Random(0)
for t in range(T):
    wbar = [a + b / T for a, b in zip(wbar, w)]
    x, y = rng.choice(S)
    yh = max(range(k), key=lambda yp: loss(w, x, y, yp))
    for j in range(n):
        w[yh * n + j] -= eta * x[j]
        w[y * n + j] += eta * x[j]
h = lambda x: max(range(k), key=lambda y: sc(wbar, x, y))
hinge = sum(max(loss(wbar, x, y, yp) for yp in range(k))
            for x, y in S) / len(S)
cost = sum(C[y][h(x)] for x, y in S) / len(S)
mistakes = sum(h(x) != y for x, y in S)
print(mistakes, round(cost, 3), round(hinge, 3))
```

It prints `0 0.0 0.0`: no mistakes, no cost, and every message wins by its full margin, on these twelve. (`wbar` is the average of all the weights along the way, lesson 14a’s habit.)


:::

::: fold The SGD algorithm, its guarantee and its cost
```
MulticlassSGD(η, T, Δ, Ψ):
  w(1) ← 0 in R^d
  for t = 1, ..., T:
    sample (x, y) ~ D
    ŷ ← argmax over y' of Δ(y', y) + <w(t), Ψ(x, y') − Ψ(x, y)>
    v_t ← Ψ(x, ŷ) − Ψ(x, y)
    w(t+1) ← w(t) − η v_t
  output w̄ = (1/T) Σ_{t=1..T} w(t)
```

A **subgradient** is the slope of a flat piece that touches the function at your point and stays below it everywhere. Lesson 14a showed that for a maximum, the gradient of any term that achieves the max is one. The term for \(y'\) has gradient \(\Psi(\mathbf x, y') - \Psi(\mathbf x, y)\), hence \(\mathbf v_t\).

**Theorem (multiclass SGD).** Let \(\|\Psi(\mathbf x, y)\| \le \rho/2\) for all \(\mathbf x, y\), let \(B > 0\) and \(\varepsilon > 0\), and write \(L^{\text{g-hinge}}_{\mathcal D}(\mathbf w)\) for the expected generalized hinge loss. Run MulticlassSGD with

::: formula
\[ \part{steps}{T \ge \frac{\part{size}{B^2 \rho^2}}{\part{acc}{\varepsilon^2}}} \quad \text{and} \quad \part{eta}{\eta = \sqrt{\frac{B^2}{\rho^2 T}}}. \]

```python
import math

<<size|B, rho = 5, 2>>
for <<acc|eps in (0.1, 0.05)>>:
    <<steps|T = math.ceil(B**2 * rho**2 / eps**2)>>
    <<eta|eta = math.sqrt(B**2 / (rho**2 * T))>>
    print(eps, T, round(eta, 4))
```

```text
0.1 10000 0.025
0.05 40000 0.0125
```

- size: A bigger ball of weights or bigger features need more steps.
  Here: \(B = 5\), \(\rho = 2\).
- acc: How far above the best you’ll accept.
  Here: 0.1, then 0.05.
- steps: The number of steps, one fresh message each.
  Here: 10,000, and four times that for half the \(\varepsilon\).
- eta: The step size, shrinking like \(1/\sqrt T\).
  Here: 0.025, then 0.0125.
- all: Enough steps, and the matching step size.
  Here: `0.1 10000 0.025`.
:::

Then \(\mathbb E\left[ L^\Delta_{\mathcal D}(h_{\bar{\mathbf w}}) \right] \le \mathbb E\left[ L^{\text{g-hinge}}_{\mathcal D}(\bar{\mathbf w}) \right] \le \min_{\|\mathbf u\| \le B} L^{\text{g-hinge}}_{\mathcal D}(\mathbf u) + \varepsilon\).

*Proof.* By the triangle inequality \(\|\Psi(\mathbf x, y') - \Psi(\mathbf x, y)\| \le \rho/2 + \rho/2\), so the loss is convex and \(\rho\)-Lipschitz by the proposition on the generalized hinge loss, and \(\mathbf v_t\) is a subgradient of it at \(\mathbf w^{(t)}\). Those are the conditions of lesson 14a’s guarantee for SGD on convex, Lipschitz, bounded problems, which gives the right inequality. The left one is \(\Delta \le \ell\), taken in expectation. \(\blacksquare\)

**Cost.** A step computes a score for every folder: \(O(|\mathcal Y|\, d)\) time for a general \(\Psi\), plus \(O(d)\) for the update. With the multivector map it’s \(O(kn)\) for the scores and \(O(n)\) for the update, which touches two blocks. Memory is \(O(d)\), and predicting is one argmax, \(O(|\mathcal Y|\, d)\).
:::

::: fold The other learner: multiclass SVM, and its guarantee
Lesson 13a’s regularized loss minimization, applied to this loss, is **multiclass SVM**:

```
MulticlassSVM(S, λ, Δ, Ψ):
  input: (x_1, y_1), ..., (x_m, y_m)
  parameters: λ > 0, cost Δ, class-sensitive map Ψ
  solve:
    w = argmin over w in R^d of
        λ ||w||^2 + (1/m) Σ_i max over y' of
            ( Δ(y', y_i) + <w, Ψ(x_i, y') − Ψ(x_i, y_i)> )
  output: h_w(x) = argmax over y of <w, Ψ(x, y)>
```

The goal is convex, so any convex optimizer solves it. For its quality, lesson 13b’s oracle inequality says that for a convex \(\rho\)-Lipschitz loss, the rule \(A\) that minimizes \(L_S(\mathbf w) + \lambda\|\mathbf w\|^2\) satisfies, for every fixed \(\mathbf w^*\),

::: formula
\[ \part{left}{\mathbb E_{S \sim \mathcal D^m}\left[ L_{\mathcal D}(A(S)) \right]} \le \part{best}{L_{\mathcal D}(\mathbf w^*)} + \part{len}{\lambda \|\mathbf w^*\|^2} + \part{data}{\frac{2\rho^2}{\lambda m}}. \]

```python
import math

L_star, norm, rho, m = 0.05, 5, 2, 10_000
lam = math.sqrt(2 * rho**2 / (norm**2 * m))
terms = [<<best|L_star>>, <<len|lam * norm**2>>, <<data|2 * rho**2 / (lam * m)>>]
<<left|bound>> = sum(terms)
print([round(t, 3) for t in terms], round(bound, 3))
```

```text
[0.05, 0.141, 0.141] 0.333
```

- best: The loss of any fixed weights you like, chosen before seeing data.
  Here: 0.05.
- len: The price of their length.
  Here: 0.141, with \(\lambda\) as the theorem below picks it.
- data: The price of having only \(m\) examples.
  Here: 0.141.
- left: The expected true loss of the learner, averaged over training samples.
  Here: at most 0.333.
- all: On average, as good as any fixed weights, up to a length penalty and a sample penalty.
  Here: 0.333.
:::

**Theorem (multiclass SVM).** Let \(\|\Psi(\mathbf x, y)\| \le \rho/2\) for all \(\mathbf x, y\), let \(B > 0\), and run multiclass SVM with \(\lambda = \sqrt{2\rho^2/(B^2 m)}\) on \(S \sim \mathcal D^m\), getting \(\mathbf w = A(S)\). Then

::: formula
\[ \part{cost}{\mathbb E_{S}\left[ L^\Delta_{\mathcal D}(h_{\mathbf w}) \right]} \le \part{hinge}{\mathbb E_{S}\left[ L^{\text{g-hinge}}_{\mathcal D}(\mathbf w) \right]} \le \part{best}{\min_{\mathbf u: \|\mathbf u\| \le B} L^{\text{g-hinge}}_{\mathcal D}(\mathbf u)} + \part{price}{\sqrt{\frac{8\rho^2 B^2}{m}}}. \]

```python
import math

rho, B, m, <<best|best>> = 2, 5, 10_000, 0.05
<<price|price = math.sqrt(8 * rho**2 * B**2 / m)>>
print(round(price, 3), round(best + price, 3))
```

```text
0.283 0.333
```

- cost (no code): What the users feel: the expected cost on fresh mail.
  Here: the number we want to cap.
- hinge (no code): The expected hinge loss of the same weights, what the learner works on.
  Here: it sits above the cost.
- best: The best hinge risk in the ball.
  Here: say 0.05.
- price: The price of learning from \(m\) examples.
  Here: 0.283, the two terms of 0.141 above.
- all: Expected cost at most expected hinge loss, at most the best in the ball plus the price.
  Here: at most 0.333.
:::

*Proof.* The loss is convex and \(\rho\)-Lipschitz, by the triangle inequality and the proposition above. **Left inequality:** \(\Delta(h_{\mathbf w}(\mathbf x), y) \le \ell\) on every message, so it holds after averaging over \(\mathcal D\), and then over \(S\). **Right inequality:** use the oracle inequality with any \(\mathbf u\) with \(\|\mathbf u\| \le B\) as \(\mathbf w^*\). Then \(\lambda\|\mathbf u\|^2 \le \lambda B^2\), and this \(\lambda\) makes the two penalties equal:

\[ \lambda B^2 = \sqrt{\frac{2\rho^2 B^2}{m}}, \qquad \frac{2\rho^2}{\lambda m} = \frac{2\rho^2}{m} \sqrt{\frac{B^2 m}{2\rho^2}} = \sqrt{\frac{2\rho^2 B^2}{m}}. \]
Tip: Put in λ. On the left, B² moves under the root and partly cancels; on the right, dividing by λ flips the fraction, and the same root comes out.

Their sum is \(\sqrt{8\rho^2 B^2/m}\), and it holds for every such \(\mathbf u\), so for the best one. \(\blacksquare\)

(The numbers fit messages scaled so that \(\|\mathbf x\| \le 1\): then the multivector map has \(\|\Psi\| \le 1\), so \(\rho = 2\).)
:::

## Fix the bug

Time to ship folders. This mail room is a bit more real than the discs: four overlapping clouds of points, two scores per message, with junk, the smallest folder, squeezed between work and promotions.

The team has also upgraded its one-versus-all: file by the loudest score instead of the first yes. You can ship that, or multiclass SGD trained to count mistakes, or multiclass SGD trained on the price list (in this mail the last two end up nearly tied: the prices buy very little here). Whatever you ship, the users want it in writing: **with 95% confidence, a cost of at most 0.06**. Your proof is fresh hand-labelled mail that the sorter never saw, and every label costs money.

You know how this works from [lesson 11](../../11-model-selection/3-page/3-page.html). Freeze the sorter, then test it. A cost is between 0 and 1, so with probability at least \(1 - \delta\), the true cost is at most

::: formula
\[ \part{cert}{\text{certificate}} = \part{meas}{\text{average cost on fresh mail}} + \part{margin}{\sqrt{\frac{\log(2/\part{delta}{\delta})}{2\, \part{m}{m_t}}}}. \]

```python
import math

<<delta|delta = 0.05>>
for <<m|m in (500, 2_000, 3_000)>>:
    <<margin|margin = math.sqrt(math.log(2 / delta) / (2 * m))>>
    print(m, round(margin, 4))
```

```text
500 0.0607
2000 0.0304
3000 0.0248
```

- delta: The chance you accept that the promise is wrong.
  Here: 0.05.
- m: How many fresh labels you buy. Choose it before looking at them.
  Here: 500, 2,000 or 3,000.
- margin: The safety strip, shrinking like one over the square root of \(m_t\). \(\log\) is the natural logarithm.
  Here: 0.030 at 2,000 labels.
- meas (no code): What the frozen sorter actually cost, on average, on those labels.
  Here: the lab measures it.
- cert (no code): The number you can sign.
  Here: it must be at most 0.06.
- all: Measured cost plus a margin that fresh labels shrink.
  Here: the code prints the margin for three sizes.
:::

[[lab-act2]]

## Recap and the next bug

When your certificate is signed, here’s what you carry out of the room.

::: recap
- One-versus-all grades each filter on its own question, so the team of filters can fail where a perfect sorter exists. The middle folder of three showed it.
- Give every folder its own weights and train them together: highest score wins.
- When mistakes cost differently, demand a margin as wide as the cost. The generalized hinge loss charges the worst shortfall, never undershoots the cost, and is convex, so SGD can train it.
- The number of folders doesn’t appear on its own in the guarantee.
:::

Once the folders ship, one request is left. Ana asked for it on the first day: the messages that matter, on top of the inbox. The team has already tried. They trained one more yes/no filter, “is this important?”, and put its yeses first. The report is glorious: **98% of its answers are right.** Then you notice that 2% of messages are important, and the filter has learned to say no to every single one. It’s useless, and it’s proud of it. What should an *order* be trained and judged by? That’s lesson 17b.

## Still not tired?

What follows is a new topic, big enough to come back to fresh.

### A folder for every line

The product team again: long messages should show with the greeting and signature folded away. So the filter must tag *every line* as greeting, body or signature. Now the label of a message with \(r\) lines is a whole sequence of \(r\) tags. With 3 tags, a 5-line message has 243 possible labels, and a 20-line one over three billion.

This is **structured output prediction**: multiclass prediction where \(\mathcal Y\) is huge but has a shape you can use. Three worries. Overfitting with billions of labels? Already handled: the guarantees never ask for \(|\mathcal Y|\), only that \(\Psi\) stays bounded and that weights of modest length can do well. Predicting and training, which both take an argmax over all those sequences? That needs a \(\Psi\), and a cost, built from **local** pieces. (Reading a handwritten word, one letter per image, is the textbook case of the same problem.)

Describe line \(t\) by \(n\) yes/no features (starts with “Hi”? ends with a comma?), column \(t\) of a table \(\mathbf x\). The label is \(\mathbf y = (y_1, \dots, y_r)\), each \(y_t\) one of \(q\) tags. The cost is the share of lines tagged wrong, \(\Delta(\mathbf y', \mathbf y) = \frac1r \sum_{t=1}^r \mathbb 1[y_t \neq y'_t]\).

Our running message has five lines: “Hi Ana,” / “The budget is attached.” / “Numbers are final.” / “Thanks,” / “Ben”. A small table finds its best tagging without trying all 243:

[[diagram:trellis]]

Check one cell: body on line 2. The best way in comes from “greeting” on line 1, worth 3. Line 2 as body adds 4 (2 because it has three words or more, 2 because body likes to follow a greeting), for 7.

::: fold What the features count
The map \(\Psi\) has \(nq + q^2\) entries of two types. **Type 1** adds up feature \(i\) over the lines tagged \(j\) (it can learn that “starts with Hi” suggests a greeting). **Type 2** counts how often tag \(i\) follows tag \(j\) (it can learn that a greeting never follows a signature). Both are divided by the number of lines:

::: formula
\[ \part{one}{\Psi_{i,j,1}(\mathbf x, \mathbf y)} = \frac{1}{r} \sum_{t=1}^r \part{feat}{x_{i,t}}\, \part{tag}{\mathbb 1[y_t = j]}, \qquad \part{two}{\Psi_{i,j,2}(\mathbf x, \mathbf y)} = \frac{1}{r} \sum_{t=2}^r \part{pair}{\mathbb 1[y_t = i]\, \mathbb 1[y_{t-1} = j]}. \]

```python
<<feat|comma = [1, 0, 0, 1, 0]>>
tags = [0, 1, 1, 2, 2]
r = len(tags)
<<one|type1>> = [sum(comma[t] * <<tag|(tags[t] == j)>> for t in range(r)) / r
         for j in range(3)]
<<pair|pairs = [(tags[t], tags[t - 1]) for t in range(1, r)]>>
<<two|print(type1, pairs.count((1, 1)) / r, pairs.count((2, 1)) / r)>>
```

```text
[0.2, 0.0, 0.2] 0.2 0.2
```

- feat: Feature \(i\) of line \(t\). Tags are 0 greeting, 1 body, 2 signature in the code.
  Here: “ends with a comma” holds on lines 1 and 4.
- tag: 1 when line \(t\) carries tag \(j\).
  Here: lines tagged greeting, body, body, signature, signature.
- one: How much of the feature sits on lines with that tag, per line.
  Here: 0.2 for greeting, 0 for body, 0.2 for signature.
- pair: 1 when line \(t\) has tag \(i\) and the line before it has tag \(j\). The sum starts at line 2.
  Here: body after body happens once.
- two: How often tag \(i\) follows tag \(j\), per line.
  Here: body after body 0.2, signature after body 0.2.
- all: What the tags get, and which tags follow which.
  Here: `[0.2, 0.0, 0.2] 0.2 0.2`.
:::

Every term looks at one line and, at most, the tag before it. Name that single-line piece \(\phi\), with \(y_0 = 0\) as a start symbol that isn’t a tag:

::: formula
\[ \part{one}{\phi_{i,j,1}(\mathbf x, y_t, y_{t-1}) = x_{i,t}\, \mathbb 1[y_t = j]}, \qquad \part{two}{\phi_{i,j,2}(\mathbf x, y_t, y_{t-1}) = \mathbb 1[y_t = i]\, \mathbb 1[y_{t-1} = j]}. \]

```python
comma, tags, r = [1, 0, 0, 1, 0], [0, 1, 1, 2, 2], 5
<<one|phi = [comma[t] * (tags[t] == 0) for t in range(r)]>>
<<two|follows = [int(t > 0 and tags[t] == 1 and tags[t - 1] == 1)
           for t in range(r)]>>
print(phi, sum(phi) / r, follows)
```

```text
[1, 0, 0, 0, 0] 0.2 [0, 0, 1, 0, 0]
```

- one: The share of one line in a type 1 entry.
  Here: the comma-on-greeting piece is 1 at line 1 only.
- two: The share of one line in a type 2 entry. At \(t = 1\) it’s 0, since no tag equals the start symbol.
  Here: body after body happens at line 3.
- all: What one line contributes. (\(\phi\) also needs to know which line \(t\) it’s looking at; we keep that unwritten.) Averaging over the lines gives \(\Psi\).
  Here: the sum over 5, 0.2, matches the entry above.
:::

So \(\Psi(\mathbf x, \mathbf y) = \frac1r \sum_{t=1}^r \phi(\mathbf x, y_t, y_{t-1})\), and since \(1/r\) doesn’t change who wins,

::: formula
\[ h_{\mathbf w}(\mathbf x) = \part{argmax}{\operatorname*{argmax}_{\mathbf y \in \mathcal Y}} \part{sum}{\sum_{t=1}^r} \part{line}{\langle \mathbf w, \phi(\mathbf x, y_t, y_{t-1}) \rangle}. \]

```python
import itertools

LINES = ["Hi Ana,", "The budget is attached.",
         "Numbers are final.", "Thanks,", "Ben"]
F = [lambda s: s.startswith(("Hi", "Dear")),
     lambda s: s.endswith(","), lambda s: len(s.split()) >= 3,
     lambda s: s.istitle() and len(s.split()) == 1]
x = [[int(f(s)) for s in LINES] for f in F]
w1 = [[2, -1, -1], [1, -1, 1], [-1, 2, -1], [-1, -1, 2]]
w2 = [[-2, -1, -3], [2, 1, -1], [-3, 1, 1]]
def line(t, s, p):
    <<line|emit = sum(w1[i][s] * x[i][t] for i in range(4))>>
    <<line|return emit + (w2[s][p] if t > 0 else 0)>>
total = lambda y: <<sum|sum(line(t, y[t], y[t - 1]) for t in range(5))>>
best = <<argmax|max(itertools.product(range(3), repeat=5), key=total)>>
print(best, total(best), total((1, 1, 1, 1, 1)))
```

```text
(0, 1, 1, 2, 2) 17 3
```

- line: One line’s score, given its tag and the tag before. `w1` scores features against tags, `w2` tag after tag.
  Here: the weights are set by hand for this example.
- sum: The score of a whole tag sequence.
  Here: all body scores 3.
- argmax: The best of all \(q^r\) sequences. The code tries all 243, which is what we want to avoid.
  Here: greeting, body, body, signature, signature, with 17.
- all: The tag sequence whose line scores add to the most.
  Here: `(0, 1, 1, 2, 2) 17 3`.
:::
:::

::: fold The table that finds the best tagging: dynamic programming
For a tag \(s\) and a line \(u\), let \(M_{s,u}\) be the best score of any way to tag the first \(u\) lines that ends in \(s\):

::: formula
\[ \part{m}{M_{s,u}} = \part{max}{\max_{(y_1, \dots, y_u):\, \part{last}{y_u = s}}} \part{sum}{\sum_{t=1}^u \langle \mathbf w, \phi(\mathbf x, y_t, y_{t-1}) \rangle}. \]

```python
x = [[1, 0, 0, 0, 0], [1, 0, 0, 1, 0], [0, 1, 1, 0, 0],
     [0, 0, 0, 1, 1]]
w1 = [[2, -1, -1], [1, -1, 1], [-1, 2, -1], [-1, -1, 2]]
w2 = [[-2, -1, -3], [2, 1, -1], [-3, 1, 1]]
emit = lambda t, s: sum(w1[i][s] * x[i][t] for i in range(4))
prefix = {y1: <<sum|emit(0, y1) + emit(1, 1) + w2[1][y1]>>
          <<max|for y1 in range(3)>>}
<<m|M>> = <<max|max(prefix.values())>>
<<last|print>>(prefix, M)
```

```text
{0: 7, 1: 1, 2: 1} 7
```

- sum: The score of the first \(u\) lines under one choice of tags.
  Here: \(u = 2\), one score for each tag of line 1.
- last: Only sequences whose last tag is \(s\) take part.
  Here: line 2 is fixed to body, and the printed dictionary is keyed by line 1’s tag.
- max: The best of them.
  Here: greeting then body, 7.
- m: One cell of the table.
  Here: \(M_{\text{body},2} = 7\).
- all: The best you can do on the first \(u\) lines if line \(u\) must be \(s\).
  Here: 7.
:::

The best full score is \(\max_s M_{s,r}\), and each column follows from the one before:

::: formula
\[ \part{m}{M_{s,u}} = \part{max}{\max_{s'}} \left( \part{prev}{M_{s',u-1}} + \part{step}{\langle \mathbf w, \phi(\mathbf x, s, s') \rangle} \right). \]

```python
<<prev|M1 = [3, -2, 0]>>
x2 = [0, 0, 1, 0]
w1 = [[2, -1, -1], [1, -1, 1], [-1, 2, -1], [-1, -1, 2]]
w2 = [[-2, -1, -3], [2, 1, -1], [-3, 1, 1]]
<<step|step = [sum(w1[i][1] * x2[i] for i in range(4)) + w2[1][p]
        for p in range(3)]>>
<<m|M>> = <<max|max(M1[p] + step[p] for p in range(3))>>
print(M1, step, M)
```

```text
[3, -2, 0] [4, 3, 1] 7
```

- prev: The best score of the lines before, ending in each tag.
  Here: column 1 is 3, \(-2\), 0.
- step: The score of this line with tag \(s\) after tag \(s'\).
  Here: into body: 4, 3 and 1.
- max: Try every previous tag.
  Here: \(3 + 4 = 7\) wins.
- m: The new cell, the same 7 as above, from three additions.
  Here: 7.
- all: Best way to end here: best way to end one line earlier, plus one step.
  Here: `[3, -2, 0] [4, 3, 1] 7`.
:::

*Why it holds.* Split a sequence ending in \(s\) into its first \(u - 1\) tags, ending in some \(s'\), and the last term \(\langle \mathbf w, \phi(\mathbf x, s, s') \rangle\). The last term depends on the earlier tags only through \(s'\). So for a fixed \(s'\), the best total is the best prefix ending in \(s'\), which is \(M_{s',u-1}\), plus the last term. The max over \(s'\) covers every sequence. For \(u = 1\) there’s no prefix: \(M_{s,1} = \langle \mathbf w, \phi(\mathbf x, s, 0) \rangle\). Remember which \(s'\) won, and you can walk the best sequence back from the end.

```
TagLines(x, w):
  for each tag s:  M[s, 1] ← <w, φ(x, s, 0)>
  for u = 2, ..., r:
    for each tag s:
      I[s, u] ← argmax over s' of M[s', u−1] + <w, φ(x, s, s')>
      M[s, u] ← M[I[s, u], u−1] + <w, φ(x, s, I[s, u])>
  y_r ← argmax over s of M[s, r]
  for u = r, r−1, ..., 2:  y_{u−1} ← I[y_u, u]
  return (y_1, ..., y_r)
```

**Cost.** \(qr\) cells, each a max over \(q\) previous tags: \(O(rq^2)\) evaluations. The feature part \(\sum_i w_{i,s,1} x_{i,t}\) costs \(O(n)\) once per cell, so \(O(rqn + rq^2)\) time and \(O(qr)\) memory, against \(O(q^r \, r(n+q))\) for trying every sequence. A check against brute force, on random weights:

```python
import itertools
import random

rng, q, r, n = random.Random(3), 3, 6, 4
x = [[rng.randint(0, 3) for _ in range(r)] for _ in range(n)]
w1 = [[rng.gauss(0, 1) for _ in range(q)] for _ in range(n)]
w2 = [[rng.gauss(0, 1) for _ in range(q)] for _ in range(q)]
def phi(t, s, sp):
    emit = sum(w1[i][s] * x[i][t] for i in range(n))
    return emit + (w2[s][sp] if t > 0 else 0)
score = lambda y: sum(phi(t, y[t], y[t - 1]) for t in range(r))
brute = max(itertools.product(range(q), repeat=r), key=score)
M, I = [[phi(0, s, None) for s in range(q)]], []
for t in range(1, r):
    via = lambda s, p: M[-1][p] + phi(t, s, p)
    arg = lambda s: max(range(q), key=lambda p: via(s, p))
    I.append([arg(s) for s in range(q)])
    M.append([via(s, I[-1][s]) for s in range(q)])
y = [max(range(q), key=lambda s: M[-1][s])]
for t in range(r - 2, -1, -1):
    y.insert(0, I[t][y[0]])
print(tuple(y) == brute, brute, round(score(brute), 3))
```

It prints `True (2, 1, 2, 1, 2, 1) 24.458`: after the first column, \(5 \times 3 \times 3\) small steps find the same winner as all 729 sequences.

**Training** needs the other argmax, the one inside SGD: \(\operatorname{argmax}_{\mathbf y'} \Delta(\mathbf y', \mathbf y) + \langle \mathbf w, \Psi(\mathbf x, \mathbf y') \rangle\). Our cost is also a sum over lines, so the same table does it with one extra term per cell.
:::

### Build it yourself

::: fold Challenge 1: the folders
```python
import math
import random

def draw(rng):
    centers = [(-5, 5), (0, 5), (5, 5)]
    y = rng.choices([0, 1, 2], weights=[4, 2, 4])[0]
    a, r = rng.uniform(0, 2 * math.pi), math.sqrt(rng.random())
    return (centers[y][0] + r * math.cos(a),
            centers[y][1] + r * math.sin(a)), y

X = [(2, 0, 0, 0), (3, 0, 1, 0), (1, 0, 0, 0), (0, 2, 0, 0),
     (1, 1, 0, 0), (0, 3, 1, 0), (0, 0, 2, 0), (0, 0, 3, 1),
     (1, 0, 2, 0), (0, 0, 0, 2), (0, 0, 1, 3), (0, 1, 0, 2)]
MAIL = [(x + (1,), i // 3) for i, x in enumerate(X)]
C = [[0, .5, .5, 1], [.5, 0, .5, 1], [.2, .2, 0, .2],
     [.5, .5, .2, 0]]
delta = lambda yp, y: C[y][yp]

def best_halfspace(S): ...
def one_versus_all(S, k, A): ...
def all_pairs(S, k, A): ...
def multivector_psi(x, y, k): ...
def predict(w, x, psi, k): ...
def generalized_hinge(w, x, y, psi, delta, k): ...
def multiclass_sgd(S, psi, delta, k, d, eta, T, rng): ...

if __name__ == "__main__":
    rng = random.Random(0)
    S = [draw(rng) for _ in range(600)]
    fresh = [draw(rng) for _ in range(3000)]
    err = lambda h: sum(h(x) != y for x, y in fresh) / len(fresh)
    assert 0.15 < err(one_versus_all(S, 3, best_halfspace)) < 0.25
    assert err(all_pairs(S, 3, best_halfspace)) < 0.01
    assert multivector_psi((1, 2), 1, 3) == [0, 0, 1, 2, 0, 0]
    psi = lambda x, y: multivector_psi(x, y, 4)
    w = [int(i == j) for j in range(4) for i in range(5)]
    four = [((2, 0, 0, 0, 1), 0), ((1, 1, 0, 0, 1), 1),
            ((0, 0, 1, 1, 1), 3), ((1, 0, 0, 2, 1), 0)]
    hinges = [generalized_hinge(w, x, y, psi, delta, 4)
              for x, y in four]
    assert [round(h, 9) for h in hinges] == [0, 0.5, 0.2, 2]
    wbar = multiclass_sgd(MAIL, psi, delta, 4, 20, 0.05, 5000,
                          random.Random(0))
    assert all(predict(wbar, x, psi, 4) == y for x, y in MAIL)
    avg = sum(generalized_hinge(wbar, x, y, psi, delta, 4)
              for x, y in MAIL) / len(MAIL)
    assert avg < 0.01
    print("ok")
```

- `best_halfspace(S)` takes points labelled \(\pm 1\), tries 360 directions and every threshold, and returns the filter with the fewest mistakes.
- `one_versus_all` and `all_pairs` follow the two reductions, ties to the smallest folder.
- `multiclass_sgd` follows MulticlassSGD from \(\mathbf w = \mathbf 0\), samples with `rng.choice`, and returns the average \(\bar{\mathbf w}\).

Then run your SGD on `MAIL` with every mistake costing 1 instead of the price list, and compare the margins it leaves between work and junk.
:::

::: fold Challenge 2: tagging lines
```python
import random

LINES = ["Hi Ana,", "The budget is attached.",
         "Numbers are final.", "Thanks,", "Ben"]
FEATURES = [lambda s: s.startswith(("Hi", "Dear")),
            lambda s: s.endswith(","),
            lambda s: len(s.split()) >= 3,
            lambda s: s.istitle() and len(s.split()) == 1]
x = [[int(f(s)) for s in LINES] for f in FEATURES]
w1 = [[2, -1, -1], [1, -1, 1], [-1, 2, -1], [-1, -1, 2]]
w2 = [[-2, -1, -3], [2, 1, -1], [-3, 1, 1]]

def score(y, x, w1, w2): ...
def brute_force(x, w1, w2, q): ...
def viterbi(x, w1, w2, q): ...

if __name__ == "__main__":
    assert viterbi(x, w1, w2, 3) == (0, 1, 1, 2, 2)
    assert viterbi(x, w1, w2, 3) == brute_force(x, w1, w2, 3)
    print(viterbi(x, w1, w2, 3))
    rng = random.Random(0)
    for _ in range(200):
        q, r, n = rng.randint(2, 4), rng.randint(1, 6), 3
        g = lambda rows, cols: [[rng.gauss(0, 1)
                                 for _ in range(cols)]
                                for _ in range(rows)]
        xs = [[rng.randint(0, 3) for _ in range(r)]
              for _ in range(n)]
        a, b = g(n, q), g(q, q)
        assert viterbi(xs, a, b, q) == brute_force(xs, a, b, q)
    print("ok")
```

Tags are 0 greeting, 1 body, 2 signature. `x[i][t]` is feature \(i\) of line \(t\), `w1[i][s]` the weight of feature \(i\) for tag \(s\), `w2[s][p]` the weight of tag \(s\) after tag \(p\). `score` adds the line scores, without the \(1/r\). (`viterbi` is the usual name of this table method.) Then write the version SGD needs: the cost is \(1/r\) per wrong line and these sums have no \(1/r\), so add 1 to a cell whose tag is wrong. Check it against brute force too.
:::

### Questions you might still have

::: questions
**If every yes/no filter is optimal, isn’t the combination?** No. In the disc world all three were the best halfspaces for their questions, and together, with ties going to personal, they lost every work message, while three arrows lost none.

**Aren’t ties a corner case?** With yes/no filters they were the main case: every work message was a three-way tie. Comparing scores makes ties rare, but the scores need to be trained to be compared.

**Is the generalized hinge one hinge per folder, added up?** No. It’s a single maximum over all folders, with a margin that grows with the cost of each confusion. That coupling is what one-versus-all lacks.

**Don’t many labels need many examples?** The two guarantees depend on how long Ψ’s lists can get and how long the weights must be, not on the number of labels by itself, which is why tag sequences are learnable at all. The price can still come in through either of those two.
:::

### Concept check

Write your answers first, reasons included.

**1.** Take \(\mathbf w = \mathbf 0\), with any \(\Psi\) and cost \(\Delta\). What does \(h_{\mathbf 0}\) predict, and what is \(\ell(\mathbf 0, (\mathbf x, y))\)? Why is it at least the cost of the prediction, however ties are broken? With your price list, what is it on a work message, and on a promotion?

::: fold Answer to question 1
Every score is 0, so all folders tie and \(h_{\mathbf 0}\) returns whatever the tie rule picks. Every lead is 0, so \(\ell = \max_{y'} \Delta(y', y)\), the worst cost for that right folder. It’s at least the cost of any pick, and the first step of the proof holds (with equality) for every folder. On a work message it’s 1, on a promotion 0.2. So SGD starts from a loss that charges every message its worst case.
:::

**2.** In the middle-folder proof (folded under the line you drew), the work disc was halfway between its neighbors and had 20% of the mail against their 40% each. (a) Move the work disc to \((-2, 5)\), still between them but off center. Which line of the proof changes, and does the conclusion survive? (b) Keep the positions, but give work 50% and the others 25% each. Find a halfspace for “work or not” with error below 50%. What does the proof really need from the three shares?

::: fold Answer to question 2
(a) \((-2, 5) = 0.7(-5, 5) + 0.3(5, 5)\), so \(t_2 = 0.7 t_1 + 0.3 t_3\). That’s still a weighted average, so \(\max(t_1, t_3) \ge t_2\) and the conclusion survives. The discs still don’t overlap (the centers are 3 apart). (b) Say yes when \(x_1 > -2.5\): it takes all of work and promotions, and errs only on promotions, 25%. The step that used the shares was \(0.4 (g(t_1) + g(t_3)) \ge 0.2\, g(t_2)\): it’s enough that *each* neighbor has at least as much mail as work.
:::

### Two problems

**1. Well separated folders.** Suppose there are points \(\boldsymbol\mu_1, \dots, \boldsymbol\mu_k\) with every message of folder \(y\) within distance \(r \ge 1\) of \(\boldsymbol\mu_y\), and \(\|\boldsymbol\mu_i - \boldsymbol\mu_j\| \ge 4r\) for \(i \ne j\). Append a 1 to each message and use the multivector map, with cost 1 per mistake. Show that some \(\mathbf w\) has zero generalized hinge loss on every message.

::: fold A hint for problem 1
Try \(\mathbf w_i = (\boldsymbol\mu_i, -\|\boldsymbol\mu_i\|^2/2)\) and complete the square.
:::

::: fold A solution for problem 1
\(\langle \mathbf w_i, (\mathbf x, 1) \rangle = \langle \boldsymbol\mu_i, \mathbf x \rangle - \|\boldsymbol\mu_i\|^2/2 = \tfrac12\|\mathbf x\|^2 - \tfrac12\|\mathbf x - \boldsymbol\mu_i\|^2\). So folder \(y\) leads folder \(i\) by \(\tfrac12 (\|\mathbf x - \boldsymbol\mu_i\|^2 - \|\mathbf x - \boldsymbol\mu_y\|^2)\). Now \(\|\mathbf x - \boldsymbol\mu_y\| \le r\), and by the triangle inequality \(\|\mathbf x - \boldsymbol\mu_i\| \ge 4r - r = 3r\). The lead is at least \((9r^2 - r^2)/2 = 4r^2 \ge 1\), which covers the cost 1. So every term of the max is at most 0, and the loss is 0.
:::

**2. The multiclass Perceptron.**

```
MulticlassPerceptron((x_1, y_1), ..., (x_m, y_m), Ψ):
  w(1) ← 0 in R^d
  for t = 1, 2, ...:
    if some i and y ≠ y_i have
       <w(t), Ψ(x_i, y_i)> ≤ <w(t), Ψ(x_i, y)>:
      w(t+1) ← w(t) + Ψ(x_i, y_i) − Ψ(x_i, y)
    else:
      output w(t)
```

Assume some \(\mathbf w^\star\) has \(\langle \mathbf w^\star, \Psi(\mathbf x_i, y_i) \rangle \ge \langle \mathbf w^\star, \Psi(\mathbf x_i, y) \rangle + 1\) for all \(i\) and \(y \ne y_i\), and let \(R = \max_{i,y} \|\Psi(\mathbf x_i, y_i) - \Psi(\mathbf x_i, y)\|\). Prove it stops after at most \((R\|\mathbf w^\star\|)^2\) updates, and that it then files every training message correctly.

::: fold A hint for problem 2
Follow lesson 9a: watch \(\langle \mathbf w^\star, \mathbf w^{(t)} \rangle\) grow and \(\|\mathbf w^{(t)}\|^2\) grow slowly.
:::

::: fold A solution for problem 2
Each update adds \(\langle \mathbf w^\star, \Psi(\mathbf x_i, y_i) - \Psi(\mathbf x_i, y) \rangle \ge 1\) to \(\langle \mathbf w^\star, \mathbf w \rangle\), so after \(T\) updates it’s at least \(T\). The squared length grows by the squared step, at most \(R^2\), plus twice \(\langle \mathbf w^{(t)}, \Psi(\mathbf x_i, y_i) - \Psi(\mathbf x_i, y) \rangle \le 0\) (that’s why we updated). So \(\|\mathbf w\|^2 \le TR^2\). By Cauchy–Schwarz, \(T \le \|\mathbf w^\star\| \sqrt T R\), so \(T \le (R \|\mathbf w^\star\|)^2\). When it stops, no rival reaches the right folder’s score, so \(y_i\) is the only argmax for every \(i\).
:::
