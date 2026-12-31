# AdaBoost: weak rules, strong vote

## The best rule is not much of a rule

The mail room has moved on from yes/no features. The team now counts words: how many times a message says “free”, “click”, “prize”, “lunch” and six more, each count capped at 5. You have twenty thousand labelled messages and a deadline.

And lesson [8](../../08-runtime-of-learning/3-page/3-page.html) has told you what deadlines do. For many rich classes nobody knows a fast way to find the best hypothesis, and there are good reasons to doubt anybody will. So the team trained the kind of rule it can train in a second: look at **one** count, compare it with a number, decide. “Junk if ‘prize’ appears more than three times.”

The best of these one-question rules is right 63% of the time on your labelled mail. On fresh mail, the same: five in eight. The runner-up is about the same. So is the next one. The inbox is full of junk, and people have started forwarding it to you, with comments.

So here’s the question, and it sounds a bit like alchemy. You own a machine that makes, on demand, a rule a little better than a coin. Can you pile those rules up into one that’s nearly always right?

## Ten messages and one straight cut

Twenty thousand messages won’t fit in your head, so shrink them. Two counts only, “free” and “click”, and ten messages. In this little world a message is junk exactly when the two counts add up to at least 4. The learner doesn’t know that.

Draw each message as a dot, “free” across and “click” up. Here they are, numbered 1 to 10.

[[diagram:messages]]

 A one-question rule is then a straight cut across one of the axes: everything on one side is junk, everything on the other is keep. Its real name is a **decision stump**, a decision tree cut off after the first question.

From here on we write **junk as \(+1\) and keep as \(-1\)**. A rule is right on a message exactly when its answer times the label gives \(+1\), and you’ll use that product in every round.

::: guess
The junk in this world sits along a diagonal, and a stump cuts straight. How few of the ten messages can the best stump get wrong?

- None: A straight cut can’t follow a diagonal. Try it on the picture above and you’ll strand somebody.
- One: Closer. But every single cut strands at least two.
+ Two: Yes. Eight out of ten is the ceiling for one question.
- Five: That’s a coin. A decent cut does much better here.

---

Take “junk if free \(> 0.5\)”. It calls messages 4 to 10 junk, so it’s wrong on 4 and 5, which are keep. Two mistakes, and no other stump does better. (The fold below tries them all.) That’s the whole bug in miniature.

[[diagram:stump]]
:::

::: /guess

Now the stump as a formula. It needs a sign function that never answers 0: \(\operatorname{sign}(u)\) is \(+1\) when \(u > 0\), and \(-1\) otherwise, zero included. Then a stump is that sign with the threshold subtracted first.

::: formula
\[ \part{stump}{h_{j,\theta,b}(x)} = \part{dir}{b} \cdot \part{sign}{\operatorname{sign}}\big(\part{diff}{\part{count}{x_j} - \part{theta}{\theta}}\big) \]

```python
def sign(u):
    return 1 if u > 0 else -1

x = (1, 4)
j, theta, b = 1, 3.5, 1
h = <<dir|b>> * <<sign|sign>>(<<diff|<<count|x[j]>> - <<theta|theta>>>>)
print(<<stump|h>>)
```

```text
1
```

- count: \(x_j\) is the count of word number \(j\) in the message \(x\). Python counts words from 0, so \(j = 1\) is the second word, “click”.
  Here: the message has four “click”s.
- theta: \(\theta\) (theta) is the threshold.
  Here: 3.5.
- diff: Subtract. The result is positive exactly when the count is above the threshold.
  Here: \(4 - 3.5 = 0.5\).
- sign: Keep only the side: \(+1\) for above, \(-1\) for at or below.
  Here: \(+1\).
- dir: \(b\) is \(+1\) or \(-1\), the direction. With \(-1\) every answer flips.
  Here: \(b = 1\), so nothing flips.
- stump: The subscripts just say which stump we mean: which word, which threshold, which direction.
  Here: “junk if click \(> 3.5\)” calls the message junk.
- all: Look at one count, say \(b\) if it’s above \(\theta\), and say \(-b\) if it isn’t.
  Here: \(+1\), junk.
:::

**Definition (decision stumps).** Messages are lists of \(d\) real numbers, \(\mathcal X = \mathbb R^d\), and labels are \(\mathcal Y = \{-1, +1\}\). The class of decision stumps is \(\mathcal H_{DS} = \{h_{j,\theta,b} : j \in [d],\ \theta \in \mathbb R,\ b \in \{\pm 1\}\}\), where \([d] = \{1, \dots, d\}\).

::: fold Try every stump on the ten messages
Here are the stumps with \(b = +1\), one line per threshold: first the one on “free”, then the one on “click”, scored by the share of the ten messages each gets wrong.

```python
X = [(0, 0), (0, 1), (0, 3), (1, 1), (2, 0),
     (1, 4), (2, 4), (3, 4), (4, 0), (4, 1)]
y = [-1, -1, -1, -1, -1, 1, 1, 1, 1, 1]
D = [0.1] * 10

def stump(j, theta, b):
    return lambda x: b if x[j] > theta else -b

def weighted_risk(h):
    return sum(D[i] for i in range(10) if h(X[i]) != y[i])

for theta in (0.5, 1.5, 2.5, 3.5):
    risks = [weighted_risk(stump(j, theta, 1)) for j in (0, 1)]
    print(theta, [round(r, 1) for r in risks])
```

It prints

```
0.5 [0.2, 0.4]
1.5 [0.2, 0.3]
2.5 [0.2, 0.3]
3.5 [0.3, 0.2]
```

Four stumps tie at 0.2 and none does better. The directions with \(b = -1\) are the same stumps upside down, and none of them does better either.
:::

## Make the mistakes expensive

Your program found a best stump. You want a second one, to help it. So you run the program again, on the same ten messages.

::: guess
What comes back the second time?

+ The very same stump: Of course. Same question, same data, same answer.
- The second-best stump: A kind thought. The program has no memory of having answered.
- A stump that fixes 4 and 5: That’s what you want! Nothing you’ve done yet asks for it.

---

Useless. Unless you change the question. What if messages 4 and 5, the ones the first stump botched, **mattered more** the second time round?
:::

So give every message a share of one unit of importance, its **weight**. At the start all ten are equal: 0.1 each. Now score a stump not by how many messages it gets wrong, but by how much weight sits on its mistakes. That score is the **weighted risk**.

::: formula
\[ \part{risk}{L_D(h)} = \part{sum}{\sum_{i=1}^m} \part{weight}{D_i}\, \part{ind}{\mathbb 1[\part{wrong}{h(x_i) \neq y_i}]} \]

```python
X = [(0, 0), (0, 1), (0, 3), (1, 1), (2, 0),
     (1, 4), (2, 4), (3, 4), (4, 0), (4, 1)]
y = [-1] * 5 + [1] * 5
D = [0.1] * 10
h = [1 if x[0] > 0.5 else -1 for x in X]
<<risk|L_D>> = <<sum|sum(<<weight|D[i]>> * <<ind|(<<wrong|h[i] != y[i]>>)>>
          for i in range(10))>>
print(round(L_D, 4))
```

```text
0.2
```

- wrong: Does the stump miss message \(i\)? Here \(x_i\) is the message and \(y_i\) its label.
  Here: yes for messages 4 and 5, no for the other eight.
- ind: \(\mathbb 1[\dots]\) turns yes into 1 and no into 0. Python does it by itself when you multiply by `True`.
  Here: two ones and eight zeros.
- weight: \(D_i\) is the weight of message \(i\).
  Here: 0.1 each, for now.
- sum: Add over all \(m\) messages. Only the mistakes leave anything behind.
  Here: \(0.1 + 0.1\).
- risk: The letter \(D\) is the whole list of weights: none negative, adding up to 1.
  Here: 0.2.
- all: The total weight of the messages \(h\) gets wrong. With equal weights it’s just \(L_S(h)\), the fraction of mistakes from lesson 1.
  Here: \(L_D(h) = 0.2\).
:::

(The weights live on your \(m\) examples, not on all mail. The letter \(D\) fits anyway: \(L_D(h)\) is the true risk in a world that sends example \(i\) with probability \(D_i\).)

And here’s the program you run in each round: find the stump with the **smallest weighted risk**. Change the weights, and a different stump can win.

## Three rounds by hand

Call the first stump \(h_1\). The subscript is the round number, and so is the one on its weighted risk, \(\varepsilon_1 = 0.2\) (epsilon).

This stump is going to get a say in the final decision. How loud? It’s right on weight 0.8 and wrong on 0.2: right four times as often as wrong. AdaBoost (short for *adaptive boosting*) gives it a **vote** of half the logarithm of that four.

::: formula
\[ \part{vote}{w_t} = \part{half}{\frac12} \part{log}{\log}\Big(\part{odds}{\frac{1}{\part{eps}{\varepsilon_t}} - 1}\Big) \]

```python
import math

eps = 0.2
odds = <<odds|1 / <<eps|eps>> - 1>>
w = <<half|0.5 *>> <<log|math.log>>(odds)
print(odds, round(<<vote|w>>, 3))
```

```text
4.0 0.693
```

- eps: The weighted risk of this round’s stump.
  Here: 0.2.
- odds: The same as \((1 - \varepsilon_t)/\varepsilon_t\): the weight it gets right, over the weight it gets wrong.
  Here: \(0.8 / 0.2 = 4\).
- log: The natural logarithm (every \(\log\) in this course). It sends 1 to 0, so a coin gets no vote.
  Here: \(\log 4 \approx 1.386\).
- half: A scale. The proof will show you why it’s exactly a half.
  Here: 0.693, which happens to be \(\log 2\).
- vote: The better the stump, the bigger its vote.
  Here: \(w_1 \approx 0.693\).
- all: Half the log of how many times more often the stump is right than wrong, by weight.
  Here: 0.693.
:::

Careful with the letter: in lessons [9a](../../09a-halfspaces-perceptron/3-page/3-page.html) and [9b](../../09b-linear-regression/3-page/3-page.html), \(\mathbf w\) was a list of weights on words. Here \(w_t\) is stump \(t\)’s *vote*, and a *weight* belongs to a message.

The same number also says how to reweight. Here \(e^{w_1} = e^{\log 2} = 2\). So **double** the weight of every message the stump got wrong, **halve** the weight of every message it got right, and rescale so the total is 1 again.

::: pencil
Do it. Eight messages hold 0.1 and were right, two hold 0.1 and were wrong. What are the new weights? Then score the same stump, \(h_1\), under them.

:::: answer Check your answer
Right ones: \(0.05\) each, eight of them, \(0.4\). Wrong ones: \(0.2\) each, two of them, \(0.4\). The total is 0.8, so divide by 0.8: **\(1/16\) for the eight, \(1/4\) for messages 4 and 5.**

And \(h_1\)’s weighted risk is now \(1/4 + 1/4 = 1/2\).
::::
:::

In general, mistakes are multiplied by \(e^{w_t}\) and the rest by \(e^{-w_t}\), and one line writes both, because \(y_i h_t(x_i)\) is \(+1\) when right and \(-1\) when wrong.

::: formula
\[ \part{new}{D_i^{(t+1)}} = \frac{\part{old}{D_i^{(t)}}\, \part{factor}{e^{-w_t y_i h_t(x_i)}}}{\part{total}{\sum_{j=1}^m D_j^{(t)} e^{-w_t y_j h_t(x_j)}}} \]

```python
import math

y = [-1] * 5 + [1] * 5
h = [-1, -1, -1, 1, 1, 1, 1, 1, 1, 1]
D, w = [0.1] * 10, math.log(2)
u = [<<old|D[i]>> * <<factor|math.exp(-w * y[i] * h[i])>> for i in range(10)]
D = [<<new|ui>> / <<total|sum(u)>> for ui in u]
print(round(D[0], 4), round(D[3], 4))
```

```text
0.0625 0.25
```

- old: The weight message \(i\) has in this round. The \((t)\) upstairs is a round number, not a power.
  Here: 0.1.
- factor: \(y_i h_t(x_i)\) is \(+1\) or \(-1\), so this shrinks a right message by \(e^{-w_t}\) and grows a wrong one by \(e^{w_t}\). (\(e \approx 2.718\), Euler’s number.)
  Here: \(1/2\) for message 1, \(2\) for message 4.
- total: The same product added over all messages (with the letter \(j\), since \(i\) is taken).
  Here: \(8 \cdot 0.05 + 2 \cdot 0.2 = 0.8\).
- new: Dividing by the total makes the weights add up to 1 again.
  Here: \(1/16\) and \(1/4\).
- all: Turn down what you got right, turn up what you got wrong, rescale.
  Here: message 4 goes from 0.1 to 0.25.
:::

Now score \(h_1\) on the new weights: \(1/4 + 1/4 = 1/2\). Your champion of a minute ago is exactly a coin, and that’s no accident, since this update always does it to the latest stump. So round 2 has to bring somebody new.

**Round 2.** With 4 and 5 heavy, the best stump is now “junk if free \(> 2.5\)”. It gets both of them right. The price is messages 6 and 7, junk with few “free”s, at \(1/16\) each: \(\varepsilon_2 = 1/8\). It’s right seven times as often as wrong, so its vote is \(w_2 = \tfrac12 \log 7 \approx 0.973\).

**Round 3.** Reweight again. Now 6 and 7 carry \(1/4\) each, 4 and 5 carry \(1/7\), and the other six \(1/28\). The winner is “junk if click \(> 3.5\)”, which misses only 9 and 10, two featherweights: \(\varepsilon_3 = 1/14\), vote \(w_3 = \tfrac12 \log 13 \approx 1.282\).

[[diagram:reweight]]

Three stumps, each wrong on two messages. Now they vote: each says \(+1\) or \(-1\), you multiply by its vote, add up, and take the sign.

::: formula
\[ \part{out}{h_s(x)} = \part{sign}{\operatorname{sign}}\Big(\part{sum}{\sum_{t=1}^{T}} \part{vote}{w_t}\, \part{ans}{h_t(x)}\Big) \]

```python
import math

x = (1, 4)
w = [math.log(2), math.log(7) / 2, math.log(13) / 2]
h = [1 if x[0] > 0.5 else -1,
     1 if x[0] > 2.5 else -1,
     1 if x[1] > 3.5 else -1]
s = <<sum|sum(<<vote|w[t]>> * <<ans|h[t]>> for t in range(3))>>
print(h, round(s, 3), <<out|<<sign|1 if s > 0 else -1>>>>)
```

```text
[1, -1, 1] 1.003 1
```

- ans: What stump number \(t\) says about the message.
  Here: message 6, one “free” and four “click”s: junk, keep, junk.
- vote: How loudly it says it.
  Here: 0.693, 0.973, 1.282.
- sum: Add the signed votes over the \(T\) rounds. That’s a score.
  Here: \(0.693 - 0.973 + 1.282 = 1.003\).
- sign: The side with more total vote wins.
  Here: positive, so junk.
- out: \(h_s\) is the hypothesis AdaBoost hands back after \(T\) rounds.
  Here: it says junk, and message 6 is junk.
- all: Every stump votes junk or keep with its own strength, and the heavier side wins.
  Here: the second stump is outvoted by the other two. Message 4, one “free” and one “click”, gets junk, keep, keep and a score of \(-1.562\): keep.
:::

Check all ten and you get **ten out of ten**. No single stump could pass eight. The vote draws a staircase, and a staircase can follow a diagonal. Three weak rules, one strong one, and you did it with a pencil.

::: fold All three rounds in one program
Each line of the output is one round: the stump’s weighted risk, its vote, the empirical risk of the vote so far, and the weight of message 4 after the update.

```python
import math

X = [(0, 0), (0, 1), (0, 3), (1, 1), (2, 0),
     (1, 4), (2, 4), (3, 4), (4, 0), (4, 1)]
y = [1 if a + b >= 4 else -1 for a, b in X]
D, f = [0.1] * 10, [0.0] * 10
for j, theta in [(0, 0.5), (0, 2.5), (1, 3.5)]:
    h = [1 if x[j] > theta else -1 for x in X]
    eps = sum(d for d, hi, yi in zip(D, h, y) if hi != yi)
    w = 0.5 * math.log(1 / eps - 1)
    f = [fi + w * hi for fi, hi in zip(f, h)]
    u = [d * math.exp(-w * yi * hi) for d, yi, hi in zip(D, y, h)]
    D = [ui / sum(u) for ui in u]
    L_S = sum((1 if fi > 0 else -1) != yi for fi, yi in zip(f, y))
    print(round(eps, 3), round(w, 3), L_S / 10, round(D[3], 4))
```

It prints

```
0.2 0.693 0.2 0.25
0.125 0.973 0.2 0.1429
0.071 1.282 0.0 0.0769
```

Look at the third column. After two rounds the vote was still wrong on two messages out of ten: it now got 4 and 5 right and 6 and 7 wrong. **The empirical risk doesn’t have to fall every round.** Something else does, and it’s the hero of the proof further down.

The round 2 weights for all ten: \(1/28\) for messages 1, 2, 3, 8, 9, 10, \(1/7\) for 4 and 5, \(1/4\) for 6 and 7.
:::

::: fold What if AdaBoost doesn’t stop at three?
It doesn’t know it’s finished. Round 3 makes its mistakes, 9 and 10, heavy (\(1/4\) each), and round 4 returns round 1’s stump, “junk if free \(> 0.5\)”, again, with \(\varepsilon_4 = 2/13 \approx 0.154\) and vote \(\tfrac12 \log(11/2) \approx 0.852\). From there the three stumps take turns. The vote stays perfect through round 12, while the quantity \(Z_t\) from the proof keeps falling: 0.197 after round 4, 0.025 after round 12. A stump may vote more than once.
:::

## Let it loose on the mail

That recipe is all of AdaBoost: start with equal weights, then repeat. Find the stump with the smallest weighted risk, give it its vote, reweight. After \(T\) rounds, let them all vote.

Now the real thing: ten word counts, twenty thousand messages, one stump per round. Each new stump is barely better than a coin on the weights it gets.

[[lab]]

## Weak and strong have words

Your new machine has a job title now, and a rival. Meet two learners, **Weak** and **Strong**. Each makes you a promise about fresh mail.

::: talk
**Strong:** You name the error you can live with. 1%, 0.01%, anything. Give me enough mail and I’ll get under it.

**Weak:** I can’t do that. I promise to beat a coin, and that’s all.

**Strong:** By how much? A promise needs a number.

**Weak:** By \(\gamma\), gamma. My edge. It may be small, but it’s fixed before I see your mail.

**Strong:** And your training time?

**Weak:** With stumps, a second. Call me a hundred times.
:::

Strong you already know: it’s PAC learning from lesson [3](../../03-a-formal-learning-model/3-page/3-page.html). You choose the accuracy \(\varepsilon\) and the confidence \(\delta\), and it delivers true risk at most \(\varepsilon\) with probability at least \(1 - \delta\).

Weak’s promise has a condition first. Take a class of rules \(\mathcal H\), and a task where some rule in \(\mathcal H\) is never wrong. Then Weak returns a rule with true risk at most \(\tfrac12 - \gamma\), with probability at least \(1 - \delta\). The rule it returns can be much simpler than anything in \(\mathcal H\), a stump for instance. The only thing you gave up is choosing the accuracy.

On the mail as it arrives, the best stump has true risk 0.375: it beats a coin by 0.125. But that’s on the plain, equal weights. A weak learner has to promise one margin for *every* weighting, and on the reweighted mail of the lab the best stump sometimes beats a coin by only 0.046.

[[diagram:weak]]

::: fold The exact definition of a γ-weak learner
**Definition (\(\gamma\)-weak learnability).** Let \(\gamma > 0\).

- A learning algorithm \(A\) is a **\(\gamma\)-weak learner** for a class \(\mathcal H\) if some function \(m_{\mathcal H}: (0, 1) \to \mathbb N\) does the following job. Pick any \(\delta \in (0, 1)\), any distribution \(\mathcal D\) over \(\mathcal X\), and any labelling \(f: \mathcal X \to \{\pm 1\}\) for which realizability holds with respect to \(\mathcal H, \mathcal D, f\). Give \(A\) at least \(m_{\mathcal H}(\delta)\) i.i.d. examples from \(\mathcal D\), labelled by \(f\). Then with probability at least \(1 - \delta\) the hypothesis \(h\) it returns has \(L_{(\mathcal D, f)}(h) \le \tfrac12 - \gamma\).
- A class \(\mathcal H\) is **\(\gamma\)-weak learnable** if a \(\gamma\)-weak learner for it exists.

Realizability means that some hypothesis in \(\mathcal H\) has true risk 0, and \(\mathbb N\) is \(1, 2, 3, \dots\) The number \(\gamma\) is the learner’s **edge**. Compared with PAC learning, only one thing changed: the accuracy isn’t yours to choose.
:::

A modest promise doesn’t rescue a hopeless class: with infinite VC dimension there’s no weak learner either. What it can save is **time**, the thing lesson [8](../../08-runtime-of-learning/3-page/3-page.html) said you’d run out of. (The why is in the extras, under [is weak learning easier?](#fold-the-lower-bound-and-the-recipe-for-a-fast-weak-learner))

## Why the mistakes die out

Ten out of ten could have been luck. It wasn’t: if every round beats a coin by at least \(\gamma\), there is a ceiling on the share of labelled messages the vote gets wrong, and **every round pushes that ceiling down by a fixed factor.**

::: formula
\[ \part{risk}{L_S(h_s)} \le \part{ceil}{e^{-2 \part{edge}{\gamma}^2 \part{rounds}{T}}} \]

```python
import math

gamma = <<edge|0.3>>
L_S = <<risk|0 / 10>>
for T in <<rounds|(3, 13, 40)>>:
    ceiling = <<ceil|math.exp(-2 * gamma ** 2 * T)>>
    print(T, round(ceiling, 3), int(10 * ceiling), L_S)
```

```text
3 0.583 5 0.0
13 0.096 0 0.0
40 0.001 0 0.0
```

- edge: The margin over a coin that **every** round is assumed to have: \(\varepsilon_t \le \tfrac12 - \gamma\).
  Here: the worst of our three rounds had \(\varepsilon = 0.2\), so \(\gamma = 0.3\).
- rounds: The number of rounds. Rounds 13 and 40 are a what-if: they assume the edge holds up.
  Here: 3, 13 and 40.
- ceil: Multiply \(e^{-2\gamma^2}\), a number below 1, by itself \(T\) times.
  Here: \(0.835^3 \approx 0.583\).
- risk: \(L_S(h_s)\) is the empirical risk of the vote: the fraction of the training messages it gets wrong.
  Here: 0 out of 10, well under the ceiling.
- all: With an edge of \(\gamma\) every round, after \(T\) rounds the vote is wrong on at most this fraction of the labelled messages.
  Here: the ceiling leaves room for 5 wrong of 10 after three rounds, and for none by round 13.
:::

**Theorem (AdaBoost drives the empirical risk down exponentially).** Let \(S\) be a training sequence, and suppose that in every round of AdaBoost the weak learner returns a hypothesis with \(\varepsilon_t \le \tfrac12 - \gamma\). Then the hypothesis \(h_s\) that AdaBoost outputs after \(T\) rounds satisfies \(L_S(h_s) \le e^{-2\gamma^2 T}\).

The ceiling only gets lower, and the share of mistakes is a whole number of messages divided by \(m\). So once the ceiling drops below \(1/m\), the number of mistakes can only be **zero**. You’ll need that in a minute.

On the mail the edge isn’t fixed: the first stump beats a coin by 13 points, the hundredth by about 5. A ceiling worked out round by round still falls every time, but it sits far above what really happens: 29% after 40 rounds, against the 3% you saw. The reason is sound, the number is generous.

The trick of the proof: don’t count mistakes, which jump around. Take message 4 after round 1. The vote says junk with strength 0.69, and the truth is keep. Truth times vote total is the **signed score**, here \(-0.69\), and the message pays a penalty of \(e\) to the minus that: \(e^{0.69} = 2\). A message that’s right pays 0.5. The average over all ten is \((2 \cdot 2 + 8 \cdot 0.5)/10 = 0.8\). Call it \(Z_t\), after \(t\) rounds.

\(Z_t\) is never below the share of mistakes, and round \(t\) multiplies it by exactly \(2\sqrt{\varepsilon_t(1 - \varepsilon_t)}\), which is below 1 whenever the stump beats a coin.

::: cauliflower
The full proof is in the next fold, in five steps. On a first reading you can walk past it, straight to the desk.
:::

::: fold The full proof, in five steps
If some round has \(\varepsilon_t = 0\), the vote \(w_t\) would be infinite, but then that stump makes no mistakes at all, and AdaBoost stops and returns it. So assume \(0 < \varepsilon_t \le \tfrac12 - \gamma\): every vote is finite and positive.

Write \(f_t = \sum_{p \le t} w_p h_p\) for the running score after \(t\) rounds, with \(f_0 \equiv 0\) (the zero function). AdaBoost outputs \(h_s = \operatorname{sign}(f_T)\). The quantity we follow is

::: formula
\[ \part{z}{Z_t} = \part{avg}{\frac1m \sum_{i=1}^m} \part{pen}{e^{-\part{signed}{y_i f_t(x_i)}}} \]

```python
import math

y = [-1] * 5 + [1] * 5
h1 = [-1, -1, -1, 1, 1, 1, 1, 1, 1, 1]
f = [math.log(2) * h for h in h1]
Z = <<avg|sum(<<pen|math.exp(-<<signed|y[i] * f[i]>>)>> for i in range(10)) / 10>>
print(round(<<z|Z>>, 3))
```

```text
0.8
```

- signed: Positive when the score points the right way, negative when it points the wrong way.
  Here: after round 1, \(+0.693\) for eight messages and \(-0.693\) for 4 and 5.
- pen: The penalty: small for a confident right answer, above 1 for a wrong one.
  Here: 0.5 for the eight, 2 for the two.
- avg: Average over the messages.
  Here: \((8 \cdot 0.5 + 2 \cdot 2)/10\).
- z: \(Z_t\) after \(t\) rounds. \(Z_0 = 1\), since every penalty is \(e^0\).
  Here: \(Z_1 = 0.8\).
- all: The average penalty of the running score.
  Here: 0.8.
:::

[[diagram:telescope]]

**Step 1: the empirical risk is at most \(Z_T\).**

::: steps
If \(h_s\) is wrong on example \(i\), then \(y_i f_T(x_i) \le 0\), so \(e^{-y_i f_T(x_i)} \ge 1\).
Why: with \(y_i = +1\) a mistake means \(f_T(x_i) \le 0\), and with \(y_i = -1\) it means \(f_T(x_i) > 0\).

So \(\mathbb 1[h_s(x_i) \neq y_i] \le e^{-y_i f_T(x_i)}\) for every \(i\).
Why: if \(h_s\) is right the left side is 0, and an exponential is positive.

Averaging over \(i\) gives \(L_S(h_s) \le Z_T\).
Why: this holds however a tied score \(f_T = 0\) is labelled, since then the term is 1.
:::

**Step 2: a telescoping product.** It’s enough to bound each round’s ratio, because
\[ Z_T = \frac{Z_T}{Z_0} = \frac{Z_T}{Z_{T-1}} \cdot \frac{Z_{T-1}}{Z_{T-2}} \cdots \frac{Z_1}{Z_0}. \]
Tip: The final total is the first total, which is 1, multiplied by the change in each round, because every total in between cancels out.
Formal: Telescoping product, using \(Z_0 = 1\) and \(Z_t > 0\).
Everything in between cancels, and \(Z_0 = 1\). So we want \(Z_{t+1}/Z_t \le e^{-2\gamma^2}\) for every \(t\).

**Step 3: the weights are the penalties, rescaled.** We claim that for every \(t \ge 0\) and every \(i\),

::: formula
\[ \part{d}{D_i^{(t+1)}} = \frac{\part{mine}{e^{-y_i f_t(x_i)}}}{\part{all2}{\sum_{j=1}^m e^{-y_j f_t(x_j)}}} \]

```python
import math

y = [-1] * 5 + [1] * 5
f = [math.log(2) * h for h in
     [-1, -1, -1, 1, 1, 1, 1, 1, 1, 1]]
e = [math.exp(-y[i] * f[i]) for i in range(10)]
D = [<<mine|ei>> / <<all2|sum(e)>> for ei in e]
print(round(<<d|D[3]>>, 4), round(D[0], 4))
```

```text
0.25 0.0625
```

- mine: Message \(i\)’s penalty.
  Here: 2 for message 4.
- all2: Every message’s penalty, added up.
  Here: \(8 \cdot 0.5 + 2 \cdot 2 = 8\).
- d: The weight of message \(i\) in the next round.
  Here: \(2/8\), the same \(1/4\) you got by doubling and halving.
- all: A message’s next weight is its share of the total penalty.
  Here: 0.25 for message 4, 0.0625 for message 1.
:::

::: steps
For \(t = 0\) every penalty is 1, so the right side is \(1/m = D_i^{(1)}\).
Why: \(f_0 \equiv 0\).

Suppose \(D_i^{(t)} = e^{-y_i f_{t-1}(x_i)}/N\), where \(N\) is the sum in the denominator for \(t-1\). Then \(D_i^{(t)} e^{-w_t y_i h_t(x_i)} = e^{-y_i f_t(x_i)}/N\).
Why: \(f_t = f_{t-1} + w_t h_t\), and exponents add.

Rescaling to total 1 cancels \(N\) and gives the claim for \(t\).
Why: \(N\) is the same for every \(i\).
:::

**Step 4: compute one ratio exactly.** By \(f_{t+1} = f_t + w_{t+1}h_{t+1}\) and Step 3,
\[ \frac{Z_{t+1}}{Z_t} = \frac{\sum_i e^{-y_i f_t(x_i)}\, e^{-y_i w_{t+1} h_{t+1}(x_i)}}{\sum_j e^{-y_j f_t(x_j)}} = \sum_{i=1}^m D_i^{(t+1)} e^{-y_i w_{t+1} h_{t+1}(x_i)}. \]
Tip: How much the total shrinks in one round is the average, under that round’s weights, of the factor each message’s penalty is multiplied by.
The wrong examples weigh \(\varepsilon_{t+1}\) in total and the right ones \(1 - \varepsilon_{t+1}\). And \(e^{w} = \sqrt{(1-\varepsilon)/\varepsilon}\) by the definition of the vote. Writing \(\varepsilon\) for \(\varepsilon_{t+1}\) and \(w\) for \(w_{t+1}\):

::: formula
\[ \part{ratio}{\frac{Z_{t+1}}{Z_t}} = \part{right}{e^{-w}(1 - \varepsilon)} + \part{wrong}{e^{w}\varepsilon} = \part{root}{2\sqrt{\varepsilon(1 - \varepsilon)}} \]

```python
import math

eps = 0.2
w = 0.5 * math.log(1 / eps - 1)
right = <<right|math.exp(-w) * (1 - eps)>>
wrong = <<wrong|math.exp(w) * eps>>
root = <<root|2 * math.sqrt(eps * (1 - eps))>>
print(round(<<ratio|right + wrong>>, 4), round(root, 4))
```

```text
0.8 0.8
```

- right: The right examples’ weight, shrunk.
  Here: \(0.5 \cdot 0.8 = 0.4\).
- wrong: The wrong examples’ weight, grown.
  Here: \(2 \cdot 0.2 = 0.4\). The same! That’s the “exactly a coin” you found by hand.
- ratio: What this round multiplies \(Z_t\) by.
  Here: \(Z_1/Z_0 = 0.8\).
- root: The two halves are each \(\sqrt{\varepsilon(1-\varepsilon)}\), so the sum is twice that.
  Here: \(2\sqrt{0.16} = 0.8\).
- all: With AdaBoost’s vote, a round with weighted risk \(\varepsilon\) shrinks \(Z_t\) by exactly \(2\sqrt{\varepsilon(1-\varepsilon)}\).
  Here: 0.8.
:::

**Step 5: bound the ratio.**

::: steps
\(2\sqrt{\varepsilon_{t+1}(1-\varepsilon_{t+1})} \le 2\sqrt{(\tfrac12 - \gamma)(\tfrac12 + \gamma)} = \sqrt{1 - 4\gamma^2}\).
Why: \(a(1-a)\) increases on \([0, \tfrac12]\) (its derivative is \(1 - 2a \ge 0\)), and \(\varepsilon_{t+1} \le \tfrac12 - \gamma\).

\(\sqrt{1 - 4\gamma^2} \le \sqrt{e^{-4\gamma^2}} = e^{-2\gamma^2}\).
Why: \(1 - a \le e^{-a}\) for every real \(a\), since \(e^{-a} - 1 + a\) has its minimum, 0, at \(a = 0\).

So \(L_S(h_s) \le Z_T \le e^{-2\gamma^2 T}\). \(\blacksquare\)
Why: Steps 1 and 2.
:::
:::

::: fold How fast is exponentially?
For a few edges, here are the exact per-round factor \(\sqrt{1 - 4\gamma^2}\), the friendlier \(e^{-2\gamma^2}\) that replaced it, and the number of rounds that brings the ceiling to 1%.

```python
import math

for gamma in (0.05, 0.1, 0.2, 0.3, 0.45):
    per_round = math.sqrt(1 - 4 * gamma ** 2)
    bound = math.exp(-2 * gamma ** 2)
    assert per_round <= bound
    T = math.ceil(math.log(100) / (2 * gamma ** 2))
    print(gamma, round(per_round, 4), round(bound, 4), T)
```

It prints

```
0.05 0.995 0.995 922
0.1 0.9798 0.9802 231
0.2 0.9165 0.9231 58
0.3 0.8 0.8353 26
0.45 0.4359 0.667 12
```

A stump that’s right 60% of the time on every reweighting (\(\gamma = 0.1\)) gets the empirical risk down to 1% within 231 rounds.

For the desk, where \(\gamma = 1/6\), the exact factor is \(\sqrt{8/9} \approx 0.943\) and the friendlier one is \(e^{-1/18} \approx 0.946\). The friendly ceiling rules out a single mistake in 300 from round 103. A sharper count, with the exact factor, already does at round 97.
:::

::: fold A sharper bound, and why the vote is one half of a log
Step 4 is an equality, so without assuming any common edge the proof shows

::: formula
\[ \part{risk}{L_S(h_s)} \le \part{prod}{\prod_{t=1}^{T}} \part{factor}{2\sqrt{\varepsilon_t(1 - \varepsilon_t)}} \]

```python
import math

eps = [0.2, 0.125, 1 / 14]
Z = <<prod|math.prod(<<factor|2 * math.sqrt(e * (1 - e))>> for e in eps)>>
print(<<risk|0 / 10>>, round(Z, 3))
```

```text
0.0 0.273
```

- factor: Round \(t\)’s exact shrink factor.
  Here: 0.8, 0.6614, 0.5151.
- prod: \(\prod\) is to multiplication what \(\sum\) is to addition.
  Here: their product, \(Z_3 = 0.273\).
- risk: Still the fraction of training messages the vote gets wrong.
  Here: 0.
- all: The empirical risk is at most the product of every round’s own shrink factor.
  Here: at most 0.273 after three rounds, far better than 0.583.
:::

With \(\gamma_t = \tfrac12 - \varepsilon_t\), Step 5 applied round by round gives \(Z_T \le e^{-2\sum_t \gamma_t^2}\): each round contributes its own edge.

```python
import math

eps = [0.2, 0.125, 1 / 14]
Z = math.prod(2 * math.sqrt(e * (1 - e)) for e in eps)
g = [0.5 - e for e in eps]
print(round(Z, 3), round(math.exp(-2 * sum(v * v for v in g)), 3))
```

It prints `0.273 0.437`.

As for the vote: the ratio before plugging in is \(e^{-w}(1-\varepsilon) + e^{w}\varepsilon\). Its derivative in \(w\), \(-e^{-w}(1-\varepsilon) + e^{w}\varepsilon\), is zero exactly when \(e^{2w} = (1-\varepsilon)/\varepsilon\), and the second derivative is positive. So AdaBoost’s \(w_t = \tfrac12\log(1/\varepsilon_t - 1)\) is the vote that shrinks \(Z_t\) the most this round. That’s where the half comes from. A grid search agrees:

```python
import math

eps = 0.2
def ratio(w):
    return math.exp(-w) * (1 - eps) + math.exp(w) * eps

grid = [k / 1000 for k in range(3000)]
best_w = min(grid, key=ratio)
print(best_w, round(0.5 * math.log(1 / eps - 1), 3))
print(round(ratio(best_w), 4), 2 * math.sqrt(eps * (1 - eps)))
```

It prints `0.693 0.693` and `0.8 0.8`.
:::

::: fold Watch Steps 3 and 4 happen on the ten messages
This run never uses the double-and-halve update: the weights come straight from Step 3’s formula. Each line shows \(\varepsilon_t\), the ratio \(Z_t/Z_{t-1}\), and \(2\sqrt{\varepsilon_t(1-\varepsilon_t)}\).

```python
import math

X = [(0, 0), (0, 1), (0, 3), (1, 1), (2, 0),
     (1, 4), (2, 4), (3, 4), (4, 0), (4, 1)]
y = [1 if a + b >= 4 else -1 for a, b in X]
D, f, Z = [0.1] * 10, [0.0] * 10, 1.0
for j, theta in [(0, 0.5), (0, 2.5), (1, 3.5)]:
    h = [1 if x[j] > theta else -1 for x in X]
    eps = sum(d for d, hi, yi in zip(D, h, y) if hi != yi)
    w = 0.5 * math.log(1 / eps - 1)
    f = [fi + w * hi for fi, hi in zip(f, h)]
    e = [math.exp(-yi * fi) for yi, fi in zip(y, f)]
    D = [ei / sum(e) for ei in e]
    root = 2 * math.sqrt(eps * (1 - eps))
    Z, ratio = sum(e) / 10, sum(e) / 10 / Z
    print(round(eps, 3), round(ratio, 4), round(root, 4))
```

It prints

```
0.2 0.8 0.8
0.125 0.6614 0.6614
0.071 0.5151 0.5151
```
:::

## Fix the bug

Your users are delighted for almost a week. Then the support desk writes in. The junk that still gets through arrives at **odd hours**.

The desk’s genuine mail comes inside a window of working hours. Whatever arrives before the window opens, or after it closes, is junk. The trouble is that the window moves from week to week: it opens somewhere between 5 and 10 and closes somewhere between 16 and 22, and nobody tells the filter which.

So the team adds one number to every message: the hour it was sent, from 0 to 24. The truth on that number has two cuts and three pieces, junk, keep, junk. A stump has one cut. It can’t say that, however you place it.

The plan is a scheduled job. Every night, AdaBoost trains stumps on the hour, on that day’s 300 labelled messages, and nobody watches it. You write the number of rounds \(T\) into the schedule **once**. The manager wants a promise on it: *every night, whatever the window, the vote is right on all 300.*

To promise that, the theorem needs one number: the edge.

::: guess
On some night, after some reweighting, how bad can the **best** stump be?

- As bad as a coin, 1/2: Then there’d be no edge at all. Look for three particular stumps.
+ No worse than 1/3: Yes. Three stumps between them share out all the blame.
- Always under 0.2: Some nights, yes. A promise has to cover the worst one.

---

Cut the hours at the two ends of the window. For each of the three pieces there’s a stump that’s wrong on **that piece and nowhere else**:

[[diagram:desk]]

The three pieces share a total weight of 1, however AdaBoost has shuffled it. So they can’t all hold more than \(1/3\). The stump for the lightest piece has weighted risk at most \(1/3\), and the learner picks the best stump there is, so it does at least that well.
:::

That’s an edge of \(\gamma = \tfrac12 - \tfrac13 = \tfrac16\), in every round of every night, with no luck involved. (And if a stump ever gets everything right, AdaBoost stops there with a perfect answer.) Put it into the theorem and \(2\gamma^2 T\) becomes \(T/18\):

\[ L_S(h_s) \le e^{-T/18}. \]
Tip: The share of messages the final vote gets wrong has a ceiling that drops by the same factor with every round.
Formal: For the hours example, where every round has an edge of at least \(1/6\).

On any night, after \(T\) rounds, at most this share of the 300 messages is wrong. Where that ceiling leaves no room for even one mistake, there is none. Go and find the \(T\) where that happens.

::: /guess

[[lab-act2]]

## What you have now

::: recap
- A **decision stump** asks one question. Alone it’s weak.
- **AdaBoost** makes the last stump’s mistakes heavy, trains the next one, and lets them vote with \(w_t = \tfrac12\log(1/\varepsilon_t - 1)\).
- An edge of \(\gamma\) on **every** weighting gives \(L_S(h_s) \le e^{-2\gamma^2 T}\): run enough rounds and no training message is wrong.
- The empirical risk may bounce. The penalty \(Z_t\) above it only falls.
:::

## The next bug

The night job ships with its promise. The word filter ships beside it, a vote of 100 stumps, wrong on 0.9% of its twenty thousand labelled messages. The release note says so, proudly.

A week later a customer’s legal team wants that 0.9% in the contract. Their lawyer reads the line twice and asks: “0.9% of **which** mail?”

Of the mail it was trained on. Every guarantee AdaBoost gave you here is about those messages, and lesson 1’s memorizer was perfect on its own. Worse, a vote of 100 stumps lives in a far bigger class than one stump does. How big? And how many rounds can you run before the extra muscle costs more on fresh mail than it buys? Somebody has to put a number on that before anything gets signed.

## Still not tired?

The night job is scheduled, so everything from here is for the curious: a few questions to test yourself, the fast stump finder, two more arguments, the code, and a problem.

### Concept check

Write your answer and your reason before you open one.

**1.** A weak learner hands AdaBoost a stump with \(\varepsilon_t = 0.7\). What vote does it get? Does \(Z_t\) still shrink? And what happens at \(\varepsilon_t = 0.5\), or \(0\)?

::: fold Check your answer to question 1
At 0.7 the vote is \(\tfrac12\log(3/7) \approx -0.424\). A negative vote means the final vote listens to the stump backwards, and backwards it has risk 0.3. \(Z_t\) shrinks by \(2\sqrt{0.7 \cdot 0.3} \approx 0.917\): Step 4 never used \(\varepsilon \le \tfrac12\). At 0.5 the vote is 0, the weights don’t move, \(Z_t\) doesn’t shrink, and the same stump comes back forever. At 0 the vote would be infinite: stop and return that stump, which is wrong on nothing.
:::

**2.** Suppose AdaBoost gave every stump the vote \(w_t = 1\). For a round with \(\varepsilon_t = 0.25\), what would that round multiply \(Z_t\) by, and what does AdaBoost’s own vote give?

::: fold Check your answer to question 2
With \(w = 1\): \(e^{-1}(0.75) + e(0.25) \approx 0.956\). With AdaBoost’s vote: \(2\sqrt{0.25 \cdot 0.75} \approx 0.866\). The expression \(e^{-w}(1-\varepsilon) + e^{w}\varepsilon\) has its one minimum at AdaBoost’s vote, so in any single round no other vote shrinks \(Z_t\) more. (That’s a statement about one round, not about the best possible set of \(T\) votes.)
:::

**3.** The desk grows to a million labelled messages a night. How many rounds does the same ceiling ask for? Which part of the argument made it independent of the window?

::: fold Check your answer to question 3
You need \(e^{-T/18} < 10^{-6}\), so \(T > 18\log(10^6) \approx 248.7\): **249 rounds**, for more than three thousand times the mail. (That’s what this ceiling certifies, not the fewest that would work: the exact factor \(\sqrt{8/9}\) gets by with 235.) The independence comes from the three stumps: for any two cuts and any weights, one of them has weighted risk at most \(1/3\). The theorem asks nothing else about the night. (The truth does have to be three pieces. A desk with two windows would need its own argument.)
:::

### The stump finder, and why it’s fast

The whole plan leans on finding the best stump quickly. For one feature \(j\) and the direction \(b = +1\), a stump goes wrong in two ways: it lets junk through, or it flags mail to keep.

::: formula
\[ \part{f}{F_j(\theta)} = \part{miss}{\sum_{i : y_i = +1} D_i\, \mathbb 1[x_{i,j} \le \theta]} + \part{alarm}{\sum_{i : y_i = -1} D_i\, \mathbb 1[x_{i,j} > \theta]} \]

```python
X = [(0, 0), (0, 1), (0, 3), (1, 1), (2, 0),
     (1, 4), (2, 4), (3, 4), (4, 0), (4, 1)]
y = [-1] * 5 + [1] * 5
D = [1 / 16] * 3 + [1 / 4] * 2 + [1 / 16] * 5

def F(j, th):
    miss = <<miss|sum(d for x, l, d in zip(X, y, D)
               if l == 1 and x[j] <= th)>>
    alarm = <<alarm|sum(d for x, l, d in zip(X, y, D)
                if l == -1 and x[j] > th)>>
    return miss + alarm

print(<<f|F(0, 2.5)>>)
```

```text
0.125
```

- miss: Junk messages at or below the threshold, which the stump calls keep. \(x_{i,j}\) is count \(j\) of message \(i\).
  Here: messages 6 and 7, \(1/16\) each.
- alarm: Keep messages above it, which the stump calls junk.
  Here: none has more than two “free”s.
- f: The weighted risk of “junk if count \(j\) is above \(\theta\)”.
  Here: 0.125.
- all: The weight of the junk let through plus the weight of the good mail flagged.
  Here: 0.125, round 2’s stump.
:::

The stump with \(b = -1\) says the opposite everywhere, so its weighted risk is \(1 - F_j(\theta)\). One function covers both, and we want \(\min_{j} \min_{\theta} \min\{F_j(\theta), 1 - F_j(\theta)\}\): better direction, then best threshold, then best word.

```python
X = [(0, 0), (0, 1), (0, 3), (1, 1), (2, 0),
     (1, 4), (2, 4), (3, 4), (4, 0), (4, 1)]
y = [-1] * 5 + [1] * 5
D = [1 / 16] * 3 + [1 / 4] * 2 + [1 / 16] * 5

def F(j, th):
    let = sum(d for x, l, d in zip(X, y, D)
              if l == 1 and x[j] <= th)
    flag = sum(d for x, l, d in zip(X, y, D)
               if l == -1 and x[j] > th)
    return let + flag

print(F(0, 2.5), 1 - F(0, 2.5), F(0, 0.5), F(0, 1.5))
```

It prints `0.125 0.875 0.5 0.3125`.

**Only \(m + 1\) thresholds are worth trying.** Sort the examples by count \(j\), so \(x_{1,j} \le \dots \le x_{m,j}\). Two thresholds with the same messages below them make the same predictions, so one per gap is enough:

::: formula
\[ \part{all2}{\Theta_j} = \part{low}{\{x_{1,j} - 1\}} \cup \part{mids}{\Big\{ \tfrac{x_{i,j} + x_{i+1,j}}{2} : i \in [m-1] \Big\}} \cup \part{high}{\{x_{m,j} + 1\}} \]

```python
v = sorted([0, 0, 0, 1, 2, 1, 2, 3, 4, 4])
low = <<low|{v[0] - 1}>>
mids = <<mids|{(a + b) / 2 for a, b in zip(v, v[1:])}>>
high = <<high|{v[-1] + 1}>>
print(<<all2|sorted(low | mids | high)>>)
```

```text
[-1, 0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.5, 4.0, 5]
```

- low: One threshold below every count.
  Here: \(-1\).
- mids: The midpoint of each pair of neighbours in the sorted list. Equal neighbours only repeat a set of messages already covered.
  Here: 0, 0.5, 1 and so on.
- high: One above every count.
  Here: 5.
- all2: \(\cup\) puts the three sets together, and a set keeps each value once.
  Here: ten thresholds for the ten “free” counts.
:::

Trying them all from scratch costs \(O(dm^2)\), in lesson 2’s big-O notation. But when the threshold slides past example \(i\), and no other example has the same count, only that one changes sides:

\[ F_j(\theta') = F_j(\theta) + y_i D_i. \]
Tip: When the threshold moves past one example, the weighted risk changes by that example’s weight: up if it is junk, down if it is keep.
Formal: Here \(\theta < x_{i,j} \le \theta'\), and no other example lies between the two thresholds.

Its weight is added if it’s junk and subtracted if it’s keep. Start below everything, where \(F\) is the total weight of the keep mail, and walk up.

[[diagram:sweep]]

::: fold The sweep against brute force, in code
The line `F += ...` is the update, applied to a whole group of equal counts at once, since ties cross the threshold together.

```python
import itertools, random

def risk(th, X, y, D):
    return sum(d for x, l, d in zip(X, y, D)
               if (1 if x > th else -1) != l)

rng = random.Random(1)
X = [rng.randint(0, 9) for _ in range(200)]
y = [rng.choice((-1, 1)) for _ in X]
D = [1 / 200] * 200
brute = min(risk(th, X, y, D) for th in range(-1, 10))
F = best = risk(-1, X, y, D)
rows = sorted(zip(X, y, D))
for x, group in itertools.groupby(rows, key=lambda r: r[0]):
    F += sum(l * d for _, l, d in group)
    best = min(best, F)
print(round(brute, 3), round(best, 3))
```

It prints `0.44 0.44`. The labels are random, so the best stump with \(b = +1\) is barely better than a coin, and both methods find the same risk.
:::

::: fold Pseudocode, cost, and build it yourself
```
ERM-Stumps(S, D):
  input: training sequence S = (x_1, y_1), ..., (x_m, y_m)
         distribution vector D
  goal:  j*, θ*, b* minimizing the weighted risk
  F* ← ∞
  for j = 1, ..., d:
    sort S by coordinate j, so x_{1,j} ≤ ... ≤ x_{m,j},
      and set x_{m+1,j} ← x_{m,j} + 1
    F ← Σ_{i : y_i = −1} D_i
    if min(F, 1 − F) < F*:
      F* ← min(F, 1 − F), θ* ← x_{1,j} − 1, j* ← j
      b* ← +1 if F ≤ 1 − F else −1
    for i = 1, ..., m:
      F ← F + y_i D_i
      if min(F, 1 − F) < F* and x_{i,j} ≠ x_{i+1,j}:
        F* ← min(F, 1 − F)
        θ* ← (x_{i,j} + x_{i+1,j}) / 2, j* ← j
        b* ← +1 if F ≤ 1 − F else −1
  output j*, θ*, b*
```

Sorting costs \(O(m \log m)\) per feature, so one call costs \(O(dm \log m)\). The sorted order doesn’t depend on \(D\), though, so boosting sorts once, keeps the \(d\) index lists (\(O(dm)\) space), and every later call costs \(O(dm)\).

**Build it yourself (part 1).**

```python
X = [(0, 0), (0, 1), (0, 3), (1, 1), (2, 0),
     (1, 4), (2, 4), (3, 4), (4, 0), (4, 1)]
y = [1 if a + b >= 4 else -1 for a, b in X]

def erm_stump(X, y, D): ...

if __name__ == "__main__":
    eps, stump = erm_stump(X, y, [0.1] * 10)
    assert abs(eps - 0.2) < 1e-9 and stump == (0, 0.5, 1)
    D1 = [1 / 16] * 3 + [1 / 4] * 2 + [1 / 16] * 5
    eps, stump = erm_stump(X, y, D1)
    assert abs(eps - 0.125) < 1e-9 and stump == (0, 2.5, 1)
```

1. Implement `erm_stump`, returning the weighted risk and `(j, theta, b)`. Break ties by keeping the first candidate found, in the pseudocode’s order.
2. Write a brute-force version that tries every \(j\), every \(\theta \in \Theta_j\) and both directions, and assert that the two agree on 300 random examples with three features and counts from 0 to 9.
3. Time both on features that are random real numbers (counts from 0 to 9 give only about a dozen thresholds), for \(m\) = 1,000, 2,000 and 4,000. Predict the ratios before you run them.
:::

### Stumps as a weak learner for a richer class

The desk used a fact about finite samples. Here’s its big brother, about true risk on the whole line. Let \(\mathcal H\) be the **three-piece hypotheses**: two cuts \(\theta_1 < \theta_2\),

\[ h_{\theta_1, \theta_2, b}(x) = \begin{cases} +b & \text{if } x < \theta_1 \text{ or } x > \theta_2, \\ -b & \text{if } \theta_1 \le x \le \theta_2. \end{cases} \]
Tip: The rule gives one label to everything outside two cuts and the opposite label to everything between them, cuts included.

One label outside, the other inside, cuts included. Let the **base class** \(B\) be the stumps on the line, the functions \(x \mapsto b \cdot \operatorname{sign}(x - \theta)\), and let \(\mathrm{ERM}_B\) return the stump with the smallest empirical risk. No stump can express a three-piece rule. Yet:

**Claim.** \(\mathrm{ERM}_B\) is a \(\gamma\)-weak learner for \(\mathcal H\) with \(\gamma = 1/12\).

::: fold The proof: a lightest piece, a sliver, and ERM
[[diagram:three-piece]]

*Proof.* Fix \(\mathcal D\) and \(f\) with realizability. Some \(h^\star = h_{\theta_1, \theta_2, b}\) has true risk 0, so \(f = h^\star\) except on a set of probability zero, and for any stump \(g\), \(L_{(\mathcal D, f)}(g) = \mathcal D(\{x : g(x) \neq h^\star(x)\})\): the weight of the region where they disagree.

**Step 1: some stump is within \(1/3\) of perfect.** The pieces \(R_1 = (-\infty, \theta_1)\), \(R_2 = [\theta_1, \theta_2]\) and \(R_3 = (\theta_2, \infty)\) are disjoint and cover the line, so the lightest has \(\mathcal D(R_k) \le 1/3\). We show that for each \(k\) and each \(\eta > 0\) some stump disagrees with \(h^\star\) on a set of probability at most \(\mathcal D(R_k) + \eta\).

- \(R_1\): the stump \(b \cdot \operatorname{sign}(x - \theta_2)\) disagrees only on \(R_1\).
- \(R_3\): take \(-b \cdot \operatorname{sign}(x - \theta)\) with \(\theta < \theta_1\). It disagrees on \(R_3\) and on the sliver \((\theta, \theta_1)\). As \(\theta\) rises to \(\theta_1\) the slivers shrink to nothing, and by continuity of probability their weight tends to 0.
- \(R_2\): take \(b \cdot \operatorname{sign}(x - \theta)\) with \(\theta\) far left. It disagrees on \(R_2\) and on part of \((-\infty, \theta]\), whose weight tends to 0 as \(\theta \to -\infty\).

So for every \(\eta > 0\) there’s a stump with true risk at most \(\tfrac13 + \eta\). (On the whole line a stump is never constant, hence the \(\eta\). On a finite sample a threshold below every point is constant, and the \(\eta\) is gone: that’s what the desk used.)

**Step 2: ERM over stumps finds one nearly that good.** \(B\) has VC dimension 2. By lesson 6a’s fundamental theorem it is agnostic PAC learnable by ERM (agnostic: the labels needn’t come from \(B\), and here they don’t). So there is \(m_B(\varepsilon, \delta)\) such that on \(m \ge m_B(\varepsilon, \delta)\) examples, with probability at least \(1 - \delta\),
\[ L_{(\mathcal D, f)}(\mathrm{ERM}_B(S)) \le \min_{g \in B} L_{(\mathcal D, f)}(g) + \varepsilon. \]
Tip: The stump that does best on the examples is, on fresh points, at most \(\varepsilon\) worse than the best stump there is.
Formal: Holds with probability at least \(1 - \delta\) once \(m \ge m_B(\varepsilon, \delta)\).
The stump ERM finds is at most \(\varepsilon\) worse on fresh points than the best stump. Take \(\varepsilon = \eta = 1/24\):
\[ L_{(\mathcal D, f)}(\mathrm{ERM}_B(S)) \le \tfrac13 + \tfrac1{24} + \tfrac1{24} = \tfrac5{12} = \tfrac12 - \tfrac1{12}. \]
Tip: The best stump is wrong barely more than a third of the time at worst, learning from examples adds a little to that, and the total is still clearly better than a coin flip.
Formal: Uses \(\eta = \varepsilon = 1/24\), with probability at least \(1 - \delta\).
That’s a \(\tfrac1{12}\)-weak learner, with \(m_{\mathcal H}(\delta) = m_B(1/24, \delta)\). \(\blacksquare\)

The rule and its cuts in code, with the last line’s arithmetic:

```python
from fractions import Fraction as Fr

def three_piece(t1, t2, b):
    return lambda x: -b if t1 <= x <= t2 else b

h = three_piece(2, 5, 1)
print([h(x) for x in (1, 2, 3.5, 5, 6)])
print(Fr(1, 3) + Fr(1, 24) + Fr(1, 24), Fr(1, 2) - Fr(1, 12))
```

It prints `[1, -1, -1, -1, 1]`, the cuts belonging to the middle piece, and `5/12 5/12`.
:::

::: fold Watch 2,000 random worlds try to beat the one third
Each trial puts 30 random points on a line with random weights, labels them by a random three-piece rule, and finds the best stump by brute force.

```python
import random

rng, worst = random.Random(0), 0.0
for _ in range(2000):
    xs = sorted(rng.uniform(0, 10) for _ in range(30))
    D = [rng.random() for _ in xs]
    D = [d / sum(D) for d in D]
    t1, t2 = sorted(rng.uniform(0, 10) for _ in range(2))
    y = [-1 if t1 <= x <= t2 else 1 for x in xs]
    stumps = [(th, b) for th in [-1] + xs for b in (1, -1)]
    best = min(sum(d for x, d, l in zip(xs, D, y)
                   if (b if x > th else -b) != l)
               for th, b in stumps)
    worst = max(worst, best)
print(round(worst, 4))
```

It prints `0.3242`. The worst best stump in two thousand worlds still has weighted risk under a third.
:::

### Is weak learning easier?

In labels, not in any way that changes the verdict. In time, it can be.

::: fold The lower bound, and the recipe for a fast weak learner
Lesson 6a’s fundamental theorem says that, for small \(\varepsilon\) and \(\delta\), PAC learning a class of VC dimension \(d\) takes at least this many examples, for some fixed constant \(C_1\) (here \(d\) is not the number of words):

::: formula
\[ \part{m}{m_{\mathcal H}(\varepsilon, \delta)} \ge \part{c}{C_1}\, \frac{\part{vc}{d} + \part{conf}{\log(1/\delta)}}{\part{eps}{\varepsilon}} \]

```python
import math

C1, d, delta = 1, 3, 0.05
for eps in (0.1, 0.01):
    m = <<c|C1>> * (<<vc|d>> + <<conf|math.log(1 / delta)>>) / <<eps|eps>>
    print(eps, round(<<m|m>>, 1))
```

```text
0.1 60.0
0.01 599.6
```

- vc: The class’s VC dimension.
  Here: 3.
- conf: Grows slowly as you ask for more confidence.
  Here: \(\log 20 \approx 3\).
- eps: The accuracy. A finer one needs more examples.
  Here: 0.1 against 0.01.
- c: A constant that depends on nothing else. We set it to 1 to get numbers.
  Here: 1.
- m: A lower bound on the sample size.
  Here: about 60 against 600.
- all: You need at least about \((d + \log(1/\delta))/\varepsilon\) examples.
  Here: these are floors, so they don’t say how much a weaker target would really save.
:::

A weak learner’s target is coarse, so that formula doesn’t cover it, but a direct argument does when \(d = \infty\). Take far more shattered points than you have examples, equally likely, with coin-flip labels. On the points it never saw, any learner is guessing, so its expected risk is close to \(\tfrac12\), and no edge \(\gamma\) survives. So, ignoring computation, weak learning is characterized by the VC dimension, exactly like strong learning.

The hope is computation. Pick a simple base class \(B\) and use \(\mathrm{ERM}_B\) as the weak learner for a richer \(\mathcal H\). That works if \(\mathrm{ERM}_B\) is fast, and if, whenever the labels come from \(\mathcal H\), whichever stump it picks still beats a coin by \(\gamma\) on those examples. (With weights, \(\mathrm{ERM}_B\) minimizes the weighted risk.) The weak learner returns stumps, and the labels come from something richer. The question also runs backwards: if strong learning a class is computationally hard, so is weak learning it, since a weak learner could be boosted. Boosting is a tool for proving hardness too.
:::

### When the weak learner fails

A \(\gamma\)-weak learner only promises success with probability at least \(1 - \delta\), and AdaBoost calls it \(T\) times. By the union bound it fails at least once with probability at most \(\delta T\), so the theorem’s conclusion holds with probability at least \(1 - \delta T\): with \(\delta = 0.001\) and \(T = 100\), at least 0.9. That’s cheap to fix, since sample complexity can always be made to grow only like \(\log(1/\delta)\): run the learner on several independent chunks and keep the hypothesis that does best on a final chunk. It costs a little accuracy, so the edge shrinks slightly. And ERM over stumps on the weights themselves never fails at all.

The weak learner can’t promise an edge that isn’t there. Why hand it a distribution over \(S\) instead of fresh mail? Because a distribution over the examples is a perfectly good \(\mathcal D\): it could draw i.i.d. examples from it if it wanted, and its guarantee covers every distribution. On the twenty thousand messages the \(\varepsilon_t\) creep from 0.37 toward 0.5 (0.45 by round 100), so a bound with one common \(\gamma\) is gloomy there, and the product form is the honest one.

### AdaBoost as pseudocode and code

::: fold The algorithm, its cost, and build it yourself
```
AdaBoost(S, WL, T):
  input: training sequence S = (x_1, y_1), ..., (x_m, y_m)
         weak learner WL
         number of rounds T
  initialize D^(1) = (1/m, ..., 1/m)
  for t = 1, ..., T:
    h_t ← WL(D^(t), S)
    ε_t ← Σ_i D_i^(t) · 1[y_i ≠ h_t(x_i)]
    if ε_t = 0: stop and output h_t
    w_t ← (1/2) log(1/ε_t − 1)
    for i = 1, ..., m:
      D_i^(t+1) ← D_i^(t) exp(−w_t y_i h_t(x_i))
                  / Σ_j D_j^(t) exp(−w_t y_j h_t(x_j))
  output h_s(x) = sign(Σ_{t=1}^T w_t h_t(x))
```

Each round costs \(O(m)\) plus one call to the weak learner, so \(T\) rounds cost \(O(T(m + c_{WL}))\), with \(c_{WL}\) the cost of a call. With presorted stumps that’s \(O(dm \log m + Tdm)\) time in all, \(O(dm + m + T)\) space, and \(O(T)\) to label a fresh message. So a fast weak learner gives a fast way to drive the empirical risk down, with only a factor of \(T\) on top. (What happens on fresh mail is a question for later on.)

**Build it yourself (part 2).**

```python
import math

X = [(0, 0), (0, 1), (0, 3), (1, 1), (2, 0),
     (1, 4), (2, 4), (3, 4), (4, 0), (4, 1)]
y = [1 if a + b >= 4 else -1 for a, b in X]

def erm_stump(X, y, D): ...
def adaboost(X, y, T): ...
def predict(hypotheses, x): ...

if __name__ == "__main__":
    hs = adaboost(X, y, 3)
    votes = [round(w, 3) for w, _ in hs]
    assert votes == [0.693, 0.973, 1.282]
    assert all(predict(hs, x) == t for x, t in zip(X, y))
```

1. Paste in your `erm_stump` from part 1 and implement `adaboost`, returning a list of `(vote, stump)` pairs. Stop early at a perfect stump.
2. On the ten messages, print \(Z_t\) after every round and check that it never goes below the empirical risk of the vote.
3. Build the lab’s mail: ten counts, each uniform on 0 to 5, junk exactly when the first eight add up to at least 21. Train on 20,000 messages, then measure the error on 50,000 fresh ones. Before you look, predict how close the two will be.
:::

### What people get wrong

**“AdaBoost’s empirical risk goes down every round.”** It doesn’t have to. It stuck at 0.2 on the ten messages, and on the desk’s first night it was 0 after round 3 and back up to 48 wrong out of 300 after round 4. What goes down is \(Z_t\).

**“A weak learner is just a bad learner.”** It’s a bad learner with a strong promise: an edge on **every** weighting of the examples, not just the equal one. A stump that’s right 63% of the time on the original mail but can’t beat a coin once the weights move gives AdaBoost nothing to work with.

**“Tonight was perfect after three rounds, so three will do.”** In 2,000 simulated nights, every vote was perfect after round 3, about four in ten slipped back at round 4, and all were perfect again from round 5 on. Still not a promise: those nights are our guess at the desk. Tonight’s own product bound \(Z_T\) does drop below \(1/300\), between rounds 21 and 25 in those runs, and that certifies tonight, after it has run. Only the ceiling is known before any night.

### Where boosting came from

It began as a pure theory question. Kearns and Valiant asked, in the late 1980s, whether a weak learner that runs fast can always be turned into a strong one that runs fast. Robert Schapire, still a student at MIT, showed that it can, with a construction too clumsy to use much. Freund and Schapire’s AdaBoost followed in 1995, short enough to fit on half a screen, and it went to work everywhere.

### A problem to keep

**AdaBoost forgets its last hypothesis.** Show that for every round \(t\), the stump \(h_t\) has weighted risk exactly \(\tfrac12\) under the next round’s weights: \(\sum_{i=1}^m D_i^{(t+1)}\, \mathbb 1[y_i \neq h_t(x_i)] = \tfrac12\). You saw it happen once by hand.

::: fold Hint 1
Before rescaling, what does the update do to the total weight of the examples \(h_t\) gets right, and to the total of those it gets wrong? Write both with \(\varepsilon_t\) and \(w_t\).
:::

::: fold Hint 2
The two totals are \((1-\varepsilon_t)e^{-w_t}\) and \(\varepsilon_t e^{w_t}\). Substitute \(e^{w_t} = \sqrt{(1-\varepsilon_t)/\varepsilon_t}\).
:::

::: fold Check your proof
Both totals become \(\sqrt{\varepsilon_t(1-\varepsilon_t)}\). Rescaling divides each by their sum, so each side holds exactly half.
:::
