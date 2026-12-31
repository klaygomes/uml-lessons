# Online Mistake Bounds

## The spammers are watching

[Lesson 20](../../20-neural-networks/3-page/3-page.html)’s filter caught the triangle, with a certificate to prove it. The very next morning it’s losing again.

This time the spammers aren’t blasting out one big batch of junk. They send a single message, watch what your filter does with it, and only then write the next one. “FREE” in the subject got caught? The next one says “F.R.E.E”. A message with a link slipped through? The next hundred all have links. Retrain every night if you like: whatever the filter learned is exactly what they stop doing.

Here’s the part that hurts. Nearly every guarantee you’ve earned about mail you haven’t seen, from lesson 2 to lesson 20, began with the same promise: messages are drawn independently from one fixed distribution \(\mathcal D\), and you get a whole training sequence \(S \sim \mathcal D^m\) before you have to say anything. An opponent who reads your answers and reacts is about as far from that as it gets. Those certificates are void.

One survivor: the Perceptron’s ceiling of [lesson 9a](../../09a-halfspaces-perceptron/3-page/3-page.html) never mentioned a distribution. As long as some weights separate the mail with room to spare, it updates at most \((R/\gamma)^2\) times, in any order. That’s the kind of promise we’re after.

So what can a filter still promise, when the mail is written by someone who’s watching it?

## One message at a time

Let’s pin down the new game. Messages arrive one by one. The filter must decide on the spot, junk or keep, and only afterwards does a user open the message and settle it. Each turn of this loop is a **round**. On round \(t\):

1. a message \(x_t\) arrives;
2. the learner announces its **prediction** \(p_t\), with 1 for junk and 0 for keep;
3. the true label \(y_t\) is revealed;
4. the learner may update itself before the next round.

A learner that works like this is an **online learner**; [lesson 1](../../01-learning-needs-a-bias/3-page/3-page.html) called the setting **online learning**. There’s no separate training phase. Every message is first an exam and then a textbook. Your score is the number of **mistakes**, the rounds where \(p_t \neq y_t\): each one is junk in somebody’s inbox, or real mail in the junk folder.

[[diagram:protocol]]

Notice what’s missing: there’s no \(\mathcal D\). Messages may be fixed in advance, random, or picked by somebody who studies your every move. We’ll assume the worst and call that somebody the **adversary**: in the worst case it picks the label too, after seeing your prediction. A promise that holds against the adversary holds against anything.

::: guess
Suppose the adversary may send any message and announce any label it likes, after seeing your prediction. Can a clever enough learner promise to be right sometimes?

- Yes, if it’s smart enough: Smart about what? The label hasn’t been chosen yet when you predict.
- Yes, by following the majority of past labels: That can work well on mail that doesn’t care what you say. This mail cares.
+ No, it can be wrong every single time: Yes. Whatever you say, the answer is “the other one”.

---

The attack fits in one line: wait for \(p_t\), then announce \(y_t = 1 - p_t\). It can even send the same message every round. So with no restriction at all, nobody can promise anything.
:::

::: fold The attack as a program, against a perfectly sensible learner
This learner predicts whatever label the message got most often in the past. The adversary reads `p` and answers with the opposite.

```python
def learner(history, x):
    past = [y for (u, y) in history if u == x]
    return int(2 * sum(past) >= len(past)) if past else 0

history, mistakes, T = [], 0, 100
for t in range(T):
    x = (1, 0, 1, 1)
    p = learner(history, x)
    y = 1 - p
    mistakes += p != y
    history.append((x, y))
print(mistakes, "mistakes in", T, "rounds")
```

It prints `100 mistakes in 100 rounds`. Swap in any `learner` you like that returns 0 or 1, and the count stays at 100.
:::

::: /guess

## Keep the adversary honest

If the labels can be anything at all, the same message can be junk on one round and keep on the next, and there’s nothing to learn. Suppose instead that there’s a real rule behind the junk. You’ve met this assumption in [lesson 2](../../02-a-gentle-start/3-page/3-page.html): **realizability**, the labels come from some hypothesis in a class \(\mathcal H\) that the learner knows in advance.

The adversary still picks every message, in any order, with any amount of cunning. It may even put off deciding which hypothesis is the true one. But at the end, some single \(h^\star \in \mathcal H\) must agree with every label it gave.

Notice the price. The spammers may change what they send as much as they like, but not what makes it junk: “F.R.E.E” is a new message, and the one true rule has to call it too. Later on we’ll drop even that.

Our test class is small enough to hold in your head. A message is four bits FLUN (says “FREE”, has a link, unknown sender, sent at night), and \(\mathcal H_1 = \{h_F, h_L, h_U, h_N\}\): \(h_F\) says junk exactly when the F bit is 1, and likewise for the other three. One of them is the truth. How often can the adversary make you wrong?

That question is the new way to grade a learner. Count your mistakes in one game. Then take the worst game an honest adversary can find. That number is your grade.

**Definition (mistake bound, online learnability).** A game \(S = ((x_1, y_1), \dots, (x_T, y_T))\) is **realizable** by \(\mathcal H\) when some \(h^\star \in \mathcal H\) has \(y_t = h^\star(x_t)\) on every round. \(M_A(S)\) is the number of rounds where learner \(A\) is wrong, and \(M_A(\mathcal H)\) is the supremum (the largest value, possibly infinite) of \(M_A(S)\) over all realizable \(S\). A bound \(M_A(\mathcal H) \le B \lt \infty\) is a **mistake bound**, and \(\mathcal H\) is **online learnable** if some online learner has one.

(\(B\) is just a number here, not the norm limit of the convex lessons.) Running time doesn’t count for now: a slow learner with a small bound is a good learner.

A mistake bound is the kind of promise you can sign: *send whatever you like; as long as one rule in my class fits your labels, I’ll be wrong at most this many times, ever.*

::: fold Read the two formulas with me, beside a program
::: formula
\[ \part{mistakes}{M_A(\part{seq}{S})} = \part{count}{\left| \part{set}{\{ t \in \part{range}{[T]} : \part{wrong}{p_t \neq y_t} \}} \right|}, \qquad \part{bound}{M_A(\mathcal H)} = \part{sup}{\sup_{S}} \, M_A(S). \]

```python
A = lambda past, x: 1          # a learner: always junk

def M(S):
    p = [A(S[:t], x) for t, (x, y) in enumerate(S)]
    wrong = <<set|[t <<range|for t in range(len(S))>>
             if <<wrong|p[t] != S[t][1]>>]>>
    return <<count|len(wrong)>>

<<seq|S1 = [("1000", 1), ("0100", 0), ("0010", 0), ("0001", 0)]>>
<<seq|S2 = [("0000", 0)] * 100>>
<<mistakes|print(M(S1), M(S2))>>
<<bound|print(<<sup|max(M(S1), M(S2))>>)>>
```

```text
3 100
100
```

- wrong: One yes or no question about round \(t\): did the prediction differ from the label revealed afterwards?
  Here: on 0100 the learner said junk and the label was keep. A mistake.
- range: \([T]\) is the set of round numbers \(\{1, 2, \dots, T\}\), where \(T\) is how many rounds there were. The code counts from 0.
  Here: four rounds in `S1`.
- set: The braces collect the rounds where the answer is yes. The colon reads “such that”.
  Here: rounds 2, 3 and 4 (the program lists them as 1, 2, 3).
- count: The bars mean “how many”. No dividing this time: online, we count mistakes instead of averaging them.
  Here: 3.
- seq: \(S\) is one whole game, the messages and labels \((x_1, y_1), \dots, (x_T, y_T)\). Both are honest: \(h_F\) agrees with every label of the first, and of the second.
  Here: `S2` is one keep message, a hundred times over.
- mistakes: \(M_A(S)\) is the number of mistakes learner \(A\) makes on the game \(S\).
  Here: 3 on `S1`, 100 on `S2`.
- sup: \(\sup_S\), read “supremum over \(S\)”, is the largest value over every honest game, of any length. It’s a maximum that’s allowed to be infinite.
  Here: the program can only try the two games it was given. The real \(\sup\) tries them all.
- bound: \(M_A(\mathcal H)\) is the worst \(A\) can be made to do while the labels follow some hypothesis in \(\mathcal H\).
  Here: a longer `S2` costs more, without end, so for “always junk” it’s infinite. The 100 is only what these two games show.
- all: **\(M_A(S)\) counts the mistakes in one game. \(M_A(\mathcal H)\) is the most any honest adversary can force.**
  Here: a learner that never learns has no limit at all.
:::
:::

## Follow one survivor

The obvious learner comes straight from lesson 2. Keep every hypothesis that has agreed with all the labels so far. That set is called the **version space**, written \(V_t\) at the start of round \(t\). At first it’s the whole class, \(V_1 = \mathcal H\), and after each round you throw out whoever got it wrong:

\[ V_{t+1} = \{ h \in V_t : h(x_t) = y_t \}. \]

In words: the hypotheses in \(V_t\) that agree with the newest label. To predict, pick any survivor and do what it says. That learner is called **Consistent**. Ours always picks the first survivor in the order F, L, U, N.

::: pencil
You’re the adversary now, and you know how Consistent picks (only the truth is your secret). Find three messages that make it wrong three times in a row, with labels that \(h_N\) agrees with.

:::: answer Check your answer
Each time, send a message on which only the rule it follows says junk, then call it keep.

| \(t\) | message | it follows | it says | label | left |
|---|---|---|---|---|---|
| 1 | 1000 | \(h_F\) | junk | keep | L, U, N |
| 2 | 0100 | \(h_L\) | junk | keep | U, N |
| 3 | 0010 | \(h_U\) | junk | keep | N |

After that only \(h_N\) is left, and Consistent is never wrong again. Three mistakes, and each one removed exactly one hypothesis.
::::
:::

Could the adversary have squeezed out a fourth? No. Every mistake throws out at least the hypothesis Consistent listened to, and the truth is never thrown out, because it’s never wrong. Four hypotheses, at most three removals.

**Claim (Consistent’s mistake bound).** For a finite class, \(M_{\text{Consistent}}(\mathcal H) \le |\mathcal H| - 1\).

::: fold The proof in full, and the whole game in Python
*Proof.* Run Consistent on any realizable sequence and let \(M\) be its number of mistakes. On a mistake round, the hypothesis \(h\) it used had \(h(x_t) = p_t \neq y_t\), so \(h \notin V_{t+1}\): the version space shrinks by at least one. On other rounds it doesn’t grow, since \(V_{t+1} \subseteq V_t\). So after all \(T\) rounds, \(|V_{T+1}| \le |\mathcal H| - M\). The truth \(h^\star\) has \(h^\star(x_t) = y_t\) on every round, so by induction it is in every \(V_t\), and \(|V_{T+1}| \ge 1\). Together, \(1 \le |\mathcal H| - M\), that is, \(M \le |\mathcal H| - 1\). The sequence was arbitrary, so the supremum obeys the same bound. \(\blacksquare\)

```python
H = "FLUN"
h = lambda name, x: int(x[H.index(name)])
consistent = lambda V, x: h(min(V, key=H.index), x)

def play(learn, stream):
    V, M = set(H), 0
    for x, y in stream:
        p = learn(V, x)
        M += p != y
        V = {n for n in V if h(n, x) == y}
        print(x, p, y, "".join(sorted(V, key=H.index)))
    return M

s1 = [("1000", 0), ("0100", 0), ("0010", 0), ("0001", 1),
      ("1111", 1), ("0000", 0)]
print(play(consistent, s1))
```

It prints six rows, `1000 1 0 LUN`, `0100 1 0 UN`, `0010 1 0 N`, `0001 1 1 N`, `1111 1 1 N` and `0000 0 0 N`, then `3`.
:::

Three is fine for a class of four. For a class of a million, the same bound says 999,999 mistakes. Would you sign that?

## Let the survivors vote

Here’s a better idea. Why listen to one survivor? Ask all of them, and go with the majority. That learner is called **Halving**, and when the vote is tied it says junk.

::: guess
You’re the adversary against Halving on the four rules F, L, U, N. All four are still standing. What do you send first?

- 1000: Three rules say keep, so Halving says keep. Call it keep and you’ve wasted the round. Call it junk and you get your mistake, but only one rule survives: game over after one.
- 1111: All four say junk. Calling it keep would leave no rule standing, and that isn’t honest.
+ 1100: Two against two. Halving has to pick a side, and whatever you answer, you give up only two rules.

---

The adversary wants the camps even. Here’s its best game, round by round:

| \(t\) | message | junk : keep votes | it says | label | left |
|---|---|---|---|---|---|
| 1 | 1100 | 2 : 2 | junk | keep | U, N |
| 2 | 0010 | 1 : 1 | junk | keep | N |
| 3 | 1111 | 1 : 0 | junk | junk | N |

Two mistakes, then nothing. The survivors go 4, 2, 1.
:::

[[diagram:version-space]]

::: /guess

The name tells you why it works. When Halving is wrong, the side it followed was wrong, and that side held at least half the votes. All of it leaves. **Every mistake throws out at least half of the survivors, and the truth never leaves.** You can only halve a pile so many times before one thing is left.

**Theorem (Halving’s mistake bound).** For a finite class, \(M_{\text{Halving}}(\mathcal H) \le \log_2 |\mathcal H|\).

::: fold The vote as a formula, read with me
::: formula
\[ \part{pred}{p_t} = \part{argmax}{\operatorname*{argmax}_{r \in \{0, 1\}}} \part{count}{\left| \part{camp}{\{ h \in V_t : \part{says}{h(x_t) = r} \}} \right|} \qquad (\text{ties go to } 1). \]

```python
H, V, x = "FLUN", "FLUN", "1100"
<<argmax|votes = {r: <<count|len(<<camp|[h for h in V
                if <<says|int(x[H.index(h)]) == r>>]>>)>>
         for r in (1, 0)}>>
<<pred|p>> = <<argmax|max(votes, key=votes.get)>>
print(votes, p)
```

```text
{1: 2, 0: 2} 1
```

- says: Does hypothesis \(h\) give this message the label \(r\)?
  Here: \(h_F\) says 1 on 1100.
- camp: All the survivors that say \(r\).
  Here: F and L say 1; U and N say 0.
- count: How big that camp is: the votes for \(r\).
  Here: 2 and 2.
- argmax: \(\operatorname{argmax}\) asks *which* \(r\) has the most votes, not how many votes it has.
  Here: a tie. The code lists 1 first, so `max` picks it.
- pred: The winning label is the prediction.
  Here: junk.
- all: **Predict the label that most survivors give this message.**
  Here: \(p_1 = 1\).
:::
:::

So for a million hypotheses, Halving promises at most 19 mistakes, where Consistent could only promise 999,999. Same class, same mail. All that changed is who you listen to.

::: fold The proof, with the one inequality that does the work
*Proof.* Take any realizable sequence and suppose Halving errs on round \(t\). The hypotheses that said \(p_t\) on \(x_t\) were wrong, so all of them leave; what remains, \(V_{t+1}\), is the set that said \(y_t = 1 - p_t\). Since \(p_t\) won the vote or tied it, that other side had at most half the votes: \(|V_{t+1}| \le |V_t| / 2\). On rounds without a mistake, \(|V_{t+1}| \le |V_t|\). So if there are \(M\) mistakes in \(T\) rounds, the size has been at least halved \(M\) times, and the truth is still in there:

::: formula
\[ \part{one}{1} \le \part{left}{|V_{T+1}|} \le \part{size}{|\mathcal H|} \, \part{half}{2^{-M}}. \]

```python
size, M, left = 4, 2, 1       # the game in the table
print(<<one|1>> <= <<left|left>> <= <<size|size>> * <<half|2 ** -M>>)
```

```text
True
```

- left: How many hypotheses survive all \(T\) rounds.
  Here: one, \(h_N\).
- one: The truth is one of them, so there’s at least one.
  Here: \(1 \le 1\).
- size: How many we started with.
  Here: 4.
- half: \(2^{-M} = 1/2^M\): multiply by one half, \(M\) times.
  Here: \(M = 2\), so a quarter.
- all: **The survivors never run out, and every mistake at least halves them.**
  Here: \(1 \le 1 \le 4 \cdot \frac14\). No slack at all.
:::

Multiply \(1 \le |\mathcal H| \, 2^{-M}\) by \(2^M\) to get \(2^M \le |\mathcal H|\), and take \(\log_2\) of both sides: \(M \le \log_2 |\mathcal H|\). \(\blacksquare\)
:::

::: fold Don’t trust the table: let Python play every possible adversary
The function `worst` is the adversary. From version space `V` it tries every message `x` and every label `y` that keeps some hypothesis alive (`if W`), adds one if the learner got that round wrong, and recurses. Rounds where every survivor agrees change nothing, so it skips them (`W != V`). Its `max` is the \(\sup\) of the definition.

```python
from functools import lru_cache
from itertools import product

X, H = list(product([0, 1], repeat=4)), "FLUN"
consistent = lambda V, x: x[H.index(min(V, key=H.index))]
halving = lambda V, x: int(2 * sum(x[H.index(h)] for h in V)
                           >= len(V))

@lru_cache(None)
def worst(V, learn):
    games = [(learn(V, x) != y) + worst(W, learn)
             for x in X for y in (0, 1)
             for W in [frozenset(h for h in V
                                 if x[H.index(h)] == y)]
             if W and W != V]
    return max(games, default=0)

print(worst(frozenset(H), consistent),
      worst(frozenset(H), halving))
```

It prints `3 2`, the two games you’ve seen.

And here is Halving on a longer stream that starts like the table and keeps going:

```python
H = "FLUN"
h = lambda name, x: int(x[H.index(name)])
halving = lambda V, x: int(2 * sum(h(n, x) for n in V)
                           >= len(V))
V, M = set(H), 0
s2 = [("1100", 0), ("0010", 0), ("1111", 1), ("0001", 1),
      ("0000", 0), ("1001", 1)]
for x, y in s2:
    p = halving(V, x)
    M += p != y
    V = {n for n in V if h(n, x) == y}
    print(x, p, y, len(V))
print(M)
```

It prints `1100 1 0 2`, `0010 1 0 1`, then four rows with no mistake and one survivor, and finally `2`. In lesson 2 any consistent hypothesis was a fine answer. Online, picking an arbitrary one can cost exponentially more mistakes than picking well.
:::

::: talk
**Halving:** Do your worst. Every time you fool me, you lose at least half your rules.

**Adversary:** You have four. Half, half again, and I’m finished at two.

**Halving:** Glad we agree.

**Adversary:** And if the class were every cut-off on a spam score, as finely spaced as you like?

**Halving:** Then I’d have… infinitely many to halve.

**Adversary:** So counting your rules won’t settle this. What I want to know is how many times in a row I can make you wrong and stay honest.
:::

## Build the trap yourself

Let’s answer that from the adversary’s chair. Making the learner wrong is easy: wait for the prediction, say the opposite. Staying honest is the hard part, because at the end some hypothesis must agree with everything you said.

And there’s a catch. Which message should you send second? That depends on what you said on round 1, which depends on the learner. So you can’t write a list of messages in advance. You need a plan with branches.

::: pencil
Make that plan for the four rules F, L, U, N, two rounds deep. Pick a first message. Then pick a second message for the case where you called the first one keep, and another for the case where you called it junk. It must work whatever the learner predicts: all four ways of labelling the two rounds have to leave some rule standing.

:::: answer Check your answer
Start with 1100, which splits the rules two against two.

- You said **keep**: U and N are left. Send 0010, which only \(h_U\) of the two calls junk.
- You said **junk**: F and L are left. Send 1000, which only \(h_F\) of the two calls junk.

| labels | a rule that agrees |
|---|---|
| keep, keep | \(h_N\) |
| keep, junk | \(h_U\) |
| junk, keep | \(h_L\) |
| junk, junk | \(h_F\) |

All four paths are covered. So whatever any learner says, you say the opposite twice, and you can point at a rule that agrees. Other plans work too: any first message that splits them two against two, then one that splits each pair.
::::
:::

A plan like that beats every learner there is, twice, on paper. Want a third time?

::: guess
Can some other plan make every learner wrong three times on these four rules?

- Yes, with cleverer messages: Count the ways three labels can come out, and then count the rules.
+ No, whatever the messages are: Right. There are more endings than rules.

---

Three rounds can be labelled in \(2^3 = 8\) ways, and each way needs its own rule: two different paths part company at some message, and no rule answers both ways there. Four rules can’t cover eight paths.
:::

Now the names. Your plan is a **binary tree**: each node holds a message. You start at the top one, the **root**, go left after the label 0 (keep) and right after 1 (junk). The **depth** is the number of rounds the plan covers. A **complete** tree of depth \(d\) has a message for every situation in all \(d\) rounds, \(2^d - 1\) of them. Here’s the plan you just made, depth 2, with its four endings:

[[diagram:shattered-tree]]

::: /guess

**Definition (shattered tree, Littlestone dimension).** A complete binary tree of messages of depth \(d\) is **shattered** by \(\mathcal H\) if for every sequence of labels \((y_1, \dots, y_d)\) some \(h \in \mathcal H\) agrees with all of them on the messages that those labels lead through. The **Littlestone dimension** \(\mathrm{Ldim}(\mathcal H)\) is the largest depth of a tree shattered by \(\mathcal H\). If there are shattered trees of every depth, \(\mathrm{Ldim}(\mathcal H) = \infty\).

You built a shattered tree of depth 2, and counting paths shows that none of depth 3 exists, so \(\mathrm{Ldim}(\mathcal H_1) = 2\). The word “shattered” is borrowed from [lesson 6a](../../06a-vc-dimension/3-page/3-page.html), with a twist: there a fixed set of messages got every labelling, and here the next message may depend on the labels so far.

::: fold The same definition with node numbers, as papers write it
Number the nodes like a heap: the root is node 1, and node \(i\) has left child \(2i\) and right child \(2i + 1\). The messages are \(v_1, v_2, \dots, v_{2^d - 1}\). If \(i_t\) is the node used on round \(t\), then \(i_1 = 1\) and \(i_{t+1} = 2 i_t + y_t\): double to go down a level, add the label to go right on a 1. The tree is shattered when for every \((y_1, \dots, y_d) \in \{0, 1\}^d\) some \(h \in \mathcal H\) has \(h(v_{i_t}) = y_t\) for every \(t \in [d]\).

The tree of depth 0 has no nodes, and its one empty label sequence is matched by any hypothesis at all, so every nonempty class has \(\mathrm{Ldim} \ge 0\). For the empty class we write \(-1\).

```python
from itertools import product

def path(ys):
    i = [1]
    for y in ys[:-1]:
        i.append(2 * i[-1] + y)
    return i

print(path((1, 0)))
v = {1: "1100", 2: "0010", 3: "1000"}
h = [lambda x, k=k: int(x[k]) for k in range(4)]
print(all(any(all(g(v[i]) == y for i, y in zip(path(ys), ys))
              for g in h) for ys in product([0, 1], repeat=2)))
```

It prints `[1, 3]` (the nodes used when the labels are 1, then 0) and `True` (your tree is shattered).
:::

## Now you’re the spammer

Time to do it live, against a learner that answers back, in a class with more room in it. Each game draws one path down a tree, and new games add branches.

[[lab]]

## No learner beats the tree

What you did by hand works on every class. It’s the first half of the answer.

**Lemma (the tree lower bound).** For every online learner \(A\), \(M_A(\mathcal H) \ge \mathrm{Ldim}(\mathcal H)\).

*Proof.* Take a shattered tree of depth \(d\). The adversary sends the root, waits for the prediction, announces the opposite label, moves down that branch, and repeats. That’s \(d\) rounds and \(d\) mistakes. It’s honest, because the tree is shattered: some \(h \in \mathcal H\) agrees with the whole path that was walked. So \(M_A(\mathcal H) \ge d\). Take \(d = \mathrm{Ldim}(\mathcal H)\), or, if the dimension is infinite, any \(d\) you like. \(\blacksquare\)

The learner may be a genius. It may even have a copy of your tree. It still has to speak first.

(Every learner in this lesson is deterministic: same past, same guess. One that flips coins is a different story, later on.)

## Two surprises

First, the unsurprising case. A finite class can’t have a deep tree: a shattered tree of depth \(d\) has \(2^d\) paths that each need their own hypothesis, so \(\mathrm{Ldim}(\mathcal H) \le \log_2 |\mathcal H|\). Halving’s theorem says the same from the other side, since \(\mathrm{Ldim}(\mathcal H) \le M_{\text{Halving}}(\mathcal H)\). And when the messages let you cut any group of rules down the middle, you get all the way there: each round keeps half, for as long as two rules are left.

**One rogue sender** is the first surprise. This week’s junk comes from one sender out of a thousand, and you don’t know which. A message is just its sender, and \(h_j\) says junk exactly when the sender is \(j\). Counting alone allows a tree of depth 9. The dimension is **1**. Put sender 7 at the root: on the junk branch only \(h_7\) is left, and a single rule can’t be split again. The same goes for any root.

**Cut-offs on a score** are the second. Lesson 6a met them as thresholds: \(h_\theta(x) = \mathbb 1[x > \theta]\) says junk when the spam score \(x\) in \([0, 1]\) is above \(\theta\) (“theta”). The indicator \(\mathbb 1[\cdot]\) is 1 when the statement inside is true and 0 when it’s false. Their VC dimension is 1, so in the batch world a handful of labels pins them down. Online, the adversary plays binary search, as you may have in the lab. It sends \(\frac12\), says the opposite, then sends the middle of whatever range of cut-offs is still possible.

On a grid of scores that ends: 16 cut-offs can be halved four times, so the dimension is 4. On a continuous score the range never runs out. So \(\mathrm{Ldim} = \infty\), and **no online learner has any mistake bound** for them. Easy with random mail, impossible against mail that watches you.

::: fold Twenty mistakes in twenty rounds, with exact fractions
The learner here predicts with a cut-off one third of the way into the current range. Swap in any rule you like.

```python
from fractions import Fraction

def learner(x, lo, hi):
    return int(x > (2 * lo + hi) / 3)

lo, hi, stream, mistakes = Fraction(0), Fraction(1), [], 0
for t in range(20):
    x = (lo + hi) / 2
    p = learner(x, lo, hi)
    y = 1 - p
    mistakes += p != y
    stream.append((x, y))
    lo, hi = (lo, x) if y == 1 else (x, hi)
t_star = (lo + hi) / 2
print(mistakes, all(int(x > t_star) == y for x, y in stream))
```

It prints `20 True`: twenty mistakes, and the cut-off `t_star`, in the middle of the final range, agrees with every label.
:::

::: fold Compute these dimensions yourself
This program uses the root split, a recursion proved in a fold further down. Each hypothesis is stored as the tuple of its labels on all messages.

```python
from functools import lru_cache
from itertools import product

@lru_cache(None)
def ldim(V):
    if not V:
        return -1
    n = len(next(iter(V)))
    splits = [[frozenset(h for h in V if h[x] == r)
               for r in (0, 1)] for x in range(n)]
    return max([1 + min(map(ldim, s)) for s in splits
                if all(s)], default=0)

X = list(product([0, 1], repeat=4))
one_feature = {tuple(x[j] for x in X) for j in range(4)}
senders = {tuple(int(x == j) for x in range(8))
           for j in range(8)}
cutoffs = lambda n: {tuple(int(x > t) for x in range(n))
                     for t in range(-1, n)}
print(ldim(frozenset(one_feature)), ldim(frozenset(senders)),
      ldim(frozenset(cutoffs(7))),
      ldim(frozenset(cutoffs(15))))
```

It prints `2 1 3 4`. On a grid of scores the dimension is finite: 3 with 7 possible scores, 4 with 15. It’s the number of steps binary search takes.
:::

## Heads or depth?

So every learner can be forced into \(\mathrm{Ldim}(\mathcal H)\) mistakes. Is there one that never makes more? Halving isn’t quite it, because it counts heads, and the adversary doesn’t need a big crowd. It needs a deep tree.

Here’s the thing to look at instead. The survivors are a class too, so they have their own deepest tree. When a message arrives, they split into two **sides**: the rules that say keep and the rules that say junk. Each side has a dimension of its own. **“This side has dimension 1” means: if the truth is one of these rules, the adversary has a plan that forces 1 more mistake, and no longer plan.**

So when the two sides disagree, which should a learner take: the one with more rules in it, or the one with the deeper tree? Try it on real rules.

## One game, two learners

Here’s a class built to tell them apart. There are eight kinds of message: a prize draw, a sales pitch, a survey, and mail from each of five senders. And there are nine rules.

| rules | say junk on |
|---|---|
| A1 to A5 | only their own sender, 1 to 5 |
| B00 | the prize draw |
| B01 | the prize draw and the survey |
| B10 | the prize draw and the pitch |
| B11 | the prize draw, the pitch and the survey |

A prize draw arrives first. The five A rules say keep and the four B rules say junk. The A side is five rogue senders, so its dimension is 1. The B side has dimension 2: send the pitch, then the survey, and all four ways of labelling them have a rule.

::: guess
Five rules say keep, with dimension 1. Four say junk, with dimension 2. The adversary waits to hear you and then picks the label. Whose side are you on?

- Keep, with the five: That’s Halving’s choice. The adversary says junk, and you’re left facing the side that still has a plan two rounds long.
+ Junk, with the four: Right. If you’re wrong now, what’s left is the side with only one more mistake in it.

---

That choice is a learner. **Side with the larger Littlestone dimension, not the larger crowd** (ties go to junk). This is the **Standard Optimal Algorithm**, **SOA** for short. Halving is the other choice. Here are both games, with the adversary playing its best. First Halving, which follows the crowd:

| round | message | keep : junk | Halving says | label | left |
|---|---|---|---|---|---|
| 1 | prize draw | 5 : 4 | keep | junk | the four B rules |
| 2 | sales pitch | 2 : 2 | junk | keep | B00, B01 |
| 3 | survey | 1 : 1 | junk | keep | B00 |

Three mistakes. Now SOA, which follows the depth:

| round | message | dimension keep : junk | SOA says | label | left |
|---|---|---|---|---|---|
| 1 | prize draw | 1 : 2 | junk | keep | the five A rules |
| 2 | sender 1 | 1 : 0 | keep | junk | A1 |

Two mistakes, and only one rule is left, so there can’t be a third.
:::

::: pencil
Be fair to the adversary. Suppose it calls the prize draw junk instead, so SOA is right in round 1. Can it still squeeze three mistakes out of what’s left?

:::: answer Check your answer
No. The four B rules are left. On the pitch both sides have dimension 1, so SOA says junk, and the adversary says keep: B00 and B01 are left. On the survey it’s a tie again, junk, keep: B00. That’s two mistakes, the same as before. Right answers cost the adversary a round and earn it nothing.
::::
:::

So is 2 the best anybody can promise for all nine rules? A tree of depth 3 would need a first message where *both* sides have dimension 2. On a sender’s message, the junk side is one rule. On the pitch or the survey, the junk side is two rules. On the prize draw, the keep side is the rogue senders, dimension 1. No message will do, and the B rules already give depth 2. So the dimension of the nine is **2**, and SOA reached it.

::: /guess

::: fold Check both learners by brute force
In the program the prize draw is message 0, the pitch 1, the survey 2, and the senders 3 to 7. Part A is the five rules A1 to A5, part B the four B rules.

```python
from functools import lru_cache

A = [(0, 0, 0) + tuple(int(i == j) for i in range(5))
     for j in range(5)]
B = [(1, u, v) + (0,) * 5 for u in (0, 1) for v in (0, 1)]
part = lambda V, x, r: frozenset(h for h in V if h[x] == r)
moves = lambda V: [(x, y, W) for x in range(8) for y in (0, 1)
                   for W in [part(V, x, y)] if W and W != V]

@lru_cache(None)
def ldim(V):
    return max([1 + min(ldim(W), ldim(V - W))
                for x, y, W in moves(V)], default=0)

@lru_cache(None)
def worst(V, learn):
    return max([(learn(V, x) != y) + worst(W, learn)
                for x, y, W in moves(V)], default=0)

big = lambda f, V, x: int(f(part(V, x, 1)) >= f(part(V, x, 0)))
halving = lambda V, x: big(len, V, x)
soa = lambda V, x: big(ldim, V, x)
H = frozenset(A + B)
print(len(H), ldim(H), worst(H, halving), worst(H, soa))
```

It prints `9 2 3 2`: nine hypotheses, dimension 2, three mistakes forced on Halving and two on SOA. The two learners differ only in what `big` compares: `len` or `ldim`.
:::

## Why it can’t lose a round for nothing

That was one game. Here’s why it goes that way for every class, in three steps. Say the survivors have dimension \(d\), SOA predicts, and it’s wrong.

1. Suppose the side that’s left *still* has dimension \(d\). (It can’t have more, since rules only ever leave.)
2. SOA picked the other side because it was at least as deep. So *both* sides carry a shattered tree of depth \(d\).
3. Hang the two trees under this message. That’s a shattered tree of depth \(d + 1\), for survivors whose dimension was only \(d\).

[[diagram:glue]]

That can’t be. So **every mistake SOA makes costs the adversary at least one level of tree**, and there are only \(\mathrm{Ldim}(\mathcal H)\) levels.

**Theorem (the Littlestone dimension decides online learnability).** For every class, \(M_{\text{SOA}}(\mathcal H) = \mathrm{Ldim}(\mathcal H)\), and no online learner has \(M_A(\mathcal H) \lt \mathrm{Ldim}(\mathcal H)\). So \(\mathcal H\) is online learnable exactly when \(\mathrm{Ldim}(\mathcal H) \lt \infty\).

Try telling it to a friend. The adversary walks the deepest tree and always says the opposite, so no learner can do better than \(\mathrm{Ldim}\). SOA sides with the deeper half, so it never does worse.

One honest warning. SOA is optimal in mistakes, not in time. Computing those dimensions means searching a game tree that can be exponentially large.

::: fold The full proof: the root split, then SOA’s bound
Pick a message \(x\) and split a class \(V\) by what its hypotheses say on it: \(V^{(r)} = \{ h \in V : h(x) = r \}\) for \(r \in \{0, 1\}\). The superscript names a label, not a power.

**Lemma (the root split).** For any class \(V\) with \(\mathrm{Ldim}(V) \ge 1\),

::: formula
\[ \begin{aligned} \part{whole}{\mathrm{Ldim}(V)} = \part{max}{\max_{x}} \, \Big( & \part{root}{1 +} \\ & \part{min}{\min\big\{ \part{parts}{\mathrm{Ldim}(V^{(0)}), \mathrm{Ldim}(V^{(1)})} \big\}} \Big), \end{aligned} \]

```python
from functools import lru_cache
from itertools import product

X = list(product([0, 1], repeat=4))
V = frozenset(tuple(x[j] for x in X) for j in range(4))

@lru_cache(None)
def ldim(V):
    if not V:
        return -1
    splits = [[frozenset(h for h in V if h[x] == r)
               for r in (0, 1)]
              for x in range(len(next(iter(V))))]
    return <<max|max([>><<root|1 +>> <<min|min(<<parts|ldim(V0), ldim(V1)>>)>>
                <<max|for V0, V1 in splits if V0 and V1], default=0)>>

print(<<whole|ldim(V)>>)
```

```text
2
```

- parts: The two dimensions, keep side and junk side, for one message \(x\).
  Here: for 1100 each side has two rules and dimension 1.
- min: A tree of depth \(d\) needs *both* subtrees to reach \(d - 1\), so the weaker side decides.
  Here: \(\min\{1, 1\} = 1\).
- root: Add the root itself.
  Here: \(1 + 1 = 2\).
- max: The adversary picks the best root, among the messages that leave both sides nonempty.
  Here: 1100 is as good as it gets. (`default=0` covers a class that no message splits.)
- whole: The dimension of the class before the split.
  Here: \(\mathrm{Ldim}(\mathcal H_1) = 2\).
- all: **The deepest tree puts at its root the message whose poorer side is as rich as possible.**
  Here: 2, as your pencil found.
:::

where the maximum runs over messages \(x\) on which both parts are nonempty. (If the dimension is infinite, read the maximum as a supremum: the values have no ceiling.)

*Proof.* Take a shattered tree of depth \(d \ge 1\) with root \(x\). The paths that start with 0 go into the left subtree, and they must be matched by hypotheses that also say 0 on \(x\), that is, by \(V^{(0)}\). So the left subtree is a tree of depth \(d - 1\) shattered by \(V^{(0)}\), and the right one is shattered by \(V^{(1)}\). Hence the bracket for \(x\) is at least \(d\). Conversely, put \(x\) at a root and hang a tree shattered by \(V^{(0)}\) on the left and one shattered by \(V^{(1)}\) on the right, both of depth \(d - 1\) (cut the deeper one down: the top of a shattered tree is still shattered). The result is a tree of depth \(d\) shattered by \(V\). So the deepest depth equals the largest bracket. \(\blacksquare\)

A subset can only lose dimension: if \(V' \subseteq V\), every tree shattered by \(V'\) is shattered by \(V\), so \(\mathrm{Ldim}(V') \le \mathrm{Ldim}(V)\).

```
SOA(H):
  V_1 ← H
  for t = 1, 2, ...:
    receive x_t
    for r in {0, 1}: V_t^(r) ← {h in V_t : h(x_t) = r}
    predict p_t ← argmax over r of Ldim(V_t^(r))   (ties: 1)
    receive y_t
    V_{t+1} ← V_t^(y_t)
```

**Lemma (SOA’s mistake bound).** \(M_{\text{SOA}}(\mathcal H) \le \mathrm{Ldim}(\mathcal H)\).

*Proof.* If \(\mathrm{Ldim}(\mathcal H) = \infty\) there is nothing to prove. Otherwise it is enough to show that \(\mathrm{Ldim}(V_{t+1}) \le \mathrm{Ldim}(V_t) - 1\) on every mistake round. The truth \(h^\star\) is always in the version space, so the dimension never drops below 0, and it never rises, because the version space only shrinks. So it can drop at most \(\mathrm{Ldim}(\mathcal H)\) times.

Suppose round \(t\) is a mistake and, for contradiction, the dimension did not drop. Write \(d = \mathrm{Ldim}(V_t)\). Since \(V_{t+1} = V_t^{(y_t)} \subseteq V_t\), its dimension is at most \(d\), so not dropping means \(\mathrm{Ldim}(V_t^{(y_t)}) = d\). SOA predicted \(p_t\) because its side had the larger or tied dimension, so \(\mathrm{Ldim}(V_t^{(p_t)}) \ge d\), and as a subset it is also at most \(d\). Since \(p_t \neq y_t\), these are the two sides \(V_t^{(0)}\) and \(V_t^{(1)}\), both of dimension \(d \ge 0\) and so both nonempty. Hanging their shattered trees under the root \(x_t\) gives a tree of depth \(d + 1\) shattered by \(V_t\) (the root split). That contradicts \(\mathrm{Ldim}(V_t) = d\). \(\blacksquare\)

Together with the tree lower bound, this proves the theorem.
:::

## Fix the bug: ship this week’s filter

Back to the mail room. You now have promises that don’t care where the mail comes from, and this is how one gets signed. Each week has a class and a **mistake budget**, the most mistakes the filter may make, ever. A lucky run earns nothing. You ship what you can prove, and then an adversary that plays perfectly tries to break it.

[[lab-act2]]

## What you’ve got, and Wednesday morning

::: recap
- Against an adversary with no restrictions, nothing can be promised. With **realizability**, a learner is graded by its **mistake bound** \(M_A(\mathcal H)\).
- Following one survivor costs up to \(|\mathcal H| - 1\) mistakes. **Halving** takes a vote and pays at most \(\log_2 |\mathcal H|\).
- The adversary’s plan is a tree. \(\mathrm{Ldim}(\mathcal H)\) is the depth of the deepest one the class shatters, and every learner can be forced into that many mistakes.
- **SOA** predicts with the deeper side and never makes more. Online learnable means finite Littlestone dimension.
:::

The filter ships with a proved bound, and for a few days the spammers get nowhere. Then on Wednesday message 0110 is back: the weekly design newsletter of [lesson 3](../../03-a-formal-learning-model/3-page/3-page.html), with its link, its unknown sender, no “FREE”, sent in daylight. Finance reports it as junk. An hour later design receives the very same message and keeps it.

One message, two labels. No hypothesis in any class can agree with both, so the version space is now **empty**, and every learner you just met assumed that would never happen. What does Halving do when there’s nobody left to vote? And what can a filter promise once no hypothesis is perfect? That’s lesson 21b.

## Still not tired?

Extra helpings, in any order. Nothing here is needed to move on.

### Is online ever easier than batch?

Cut-offs showed that it can be far harder. The other way round never happens, and the proof is a picture.

::: fold The VC dimension is never bigger than the Littlestone dimension
**Theorem.** For every class, \(\mathrm{VCdim}(\mathcal H) \le \mathrm{Ldim}(\mathcal H)\), and the gap can be arbitrarily large.

*Proof.* Recall from lesson 6a that a set \(\{x_1, \dots, x_d\}\) is shattered when every one of its \(2^d\) labellings is given by some hypothesis, and \(\mathrm{VCdim}(\mathcal H)\) is the largest such \(d\). Take a shattered set of size \(d\) and build a complete tree of depth \(d\) in which every node on level \(i\) holds \(x_i\). Whatever the label path, the messages visited are \(x_1, \dots, x_d\), and the set is shattered, so some \(h\) gives \(h(x_i) = y_i\) for all \(i\). The tree is shattered, so \(\mathrm{Ldim}(\mathcal H) \ge d\). (If there are shattered sets of every size, there are shattered trees of every depth.) For the gap: cut-offs on \([0, 1]\) have VC dimension 1 and Littlestone dimension \(\infty\). \(\blacksquare\)

For \(\mathcal H_1\), the set \(\{1100, 1010\}\) is shattered: \(h_F, h_L, h_U, h_N\) give it the labels (1, 1), (1, 0), (0, 1), (0, 0). So the tree with 1100 at the root and 1010 at both children is shattered too.

```python
from itertools import product

h = [lambda x, k=k: int(x[k]) for k in range(4)]
x1, x2 = "1100", "1010"
print(sorted((g(x1), g(x2)) for g in h))
tree = {1: x1, 2: x2, 3: x2}
path = lambda ys: [1, 2 + ys[0]]
print(all(any(all(g(tree[i]) == y
                  for i, y in zip(path(ys), ys)) for g in h)
          for ys in product([0, 1], repeat=2)))
```

It prints `[(0, 0), (0, 1), (1, 0), (1, 1)]` and `True`. A shattered set is a tree whose messages don’t depend on the labels. Letting them depend is exactly the extra power an adversary has.
:::

### What people get wrong

**“Online learning is batch learning, one example at a time.”** The difference isn’t the order, it’s who chooses. Lesson 14a’s SGD also sees one example per step, but each is a fresh draw from \(\mathcal D\). Here nothing is assumed about where they come from, and that’s why cut-offs, easy in batch, become impossible.

**“Any consistent hypothesis will do.”** It did in lesson 2. Online, which survivor you follow can matter exponentially: \(|\mathcal H| - 1\) mistakes against \(\log_2 |\mathcal H|\).

**“The Littlestone dimension is the VC dimension with a new name.”** It’s at least as large, and can be infinitely larger.

### The three learners: cost, and building them

::: fold Pseudocode and cost per round
```
Consistent(H):
  V ← H
  each round: receive x; h ← any member of V; predict h(x)
              receive y; V ← {h in V : h(x) = y}

Halving(H):
  V ← H
  each round: receive x; predict 1 if at least half of V says 1,
              else 0; receive y; V ← {h in V : h(x) = y}

SOA(H):
  V ← H
  each round: receive x; split V into V^(0), V^(1) by h(x);
              predict the r with larger Ldim(V^(r)) (ties: 1)
              receive y; V ← V^(y)
```

**Consistent** and **Halving** store the version space: \(O(|\mathcal H|)\) space, and \(O(|\mathcal H|)\) hypothesis evaluations per round, \(O(T |\mathcal H|)\) in total. For ten one-feature rules that’s nothing. For millions of rules it’s heavy, and for infinitely many you can’t even write the list. **SOA** stores the same and also needs two Littlestone dimensions per round, a game-tree search that can grow exponentially with \(|\mathcal H|\) and the number of messages. These are learners for finding out the truth about a small class, not for filtering millions of messages a day. The cheap ones come later.
:::

::: fold Build it yourself, with only the standard library
```python
from itertools import product

X = list(product([0, 1], repeat=4))
H = {name: tuple(x[j] for x in X)
     for j, name in enumerate("FLUN")}
stream = [((1, 0, 0, 0), 0), ((0, 1, 0, 0), 0), ((0, 0, 1, 0), 0),
          ((0, 0, 0, 1), 1), ((1, 1, 1, 1), 1), ((0, 0, 0, 0), 0)]
scores = list(range(15))
thresholds = {t: tuple(int(x > t) for x in scores)
              for t in range(-1, 15)}

def consistent(H, X, stream): ...
def halving(H, X, stream): ...
def ldim(V, X): ...
def soa(H, X, stream): ...

if __name__ == "__main__":
    assert consistent(H, X, stream) == 3
    assert halving(H, X, stream) == 1
    assert ldim(frozenset(H.values()), X) == 2
    assert ldim(frozenset(thresholds.values()), scores) == 4
    assert soa(H, X, stream) == 1
    print("all asserts pass")
```

1. A hypothesis is the tuple of its labels on the messages of `X`, in order, and `H` maps the names F, L, U, N to those tuples. `consistent` predicts with the first survivor in the order F, L, U, N and returns its number of mistakes on `stream`. `halving` votes, ties going to junk, and returns its number of mistakes.
2. `ldim(V, X)` returns the Littlestone dimension of a set of label tuples, through the root split, with \(-1\) for the empty set. The second `ldim` assert runs it on 16 cut-offs over 15 scores, where each message is its position in `scores`.
3. `soa` predicts with the side of larger dimension, ties going to junk, and returns its number of mistakes. Before you run it, work out by hand on which round its one mistake falls.
4. Then play adversary: write `worst(V, learner)`, as in the fold under Halving, and check that it returns 3 for Consistent, 2 for Halving and 2 for SOA on \(\mathcal H_1\).
:::

### Concept check

Write your answers down, with your reasoning, before you open the folds.

**1.** Where exactly does the proof of SOA’s bound use the prediction rule? Suppose a variant predicts with the side of *smaller* Littlestone dimension. Which step breaks? Find a class from this lesson on which an adversary forces the variant into more than \(\mathrm{Ldim}(\mathcal H)\) mistakes.

::: fold Check your answer to question 1
It’s used once: “SOA predicted \(p_t\) because its side had the larger or tied dimension”, which puts *both* sides at dimension \(d\). With the smaller side, a mistake leaves the larger side, whose dimension can still be \(d\), and nothing contradicts that. You need a moment where the survivors split unevenly and the bigger side is as deep as all of them together. \(\mathcal H_1\) gets there on round 2. First 1000 puts \(h_F\) alone against three. The variant sides with the loner and says junk, you say keep, and L, U and N are left, with dimension 1. Then 0100 puts \(h_L\) alone, and after another mistake U and N are left, *still* with dimension 1. Then 0010. All called keep: three mistakes, against a dimension of 2. The nine rules work too: on the prize draw the variant sides with the rogue senders and says keep, you say junk, and the B side still holds two more mistakes: 3.
:::

**2.** The spam score now takes 31 grid values, and the class is the 32 cut-offs on them. What is its Littlestone dimension? What do Consistent’s and Halving’s bounds promise, and what can the best adversary force on SOA? With a budget of 5, which learners can you ship? What changes on the whole interval \([0, 1]\)?

::: fold Check your answer to question 2
The dimension is 5, the depth of binary search: \(32 = 2^5\), so no tree can be deeper, and halving the range gives one of depth 5. Consistent’s bound is 31, Halving’s is 5, and the adversary forces exactly 5 on SOA (the tree lower bound forces 5 on anybody, SOA never exceeds 5). Halving and SOA ship; Consistent doesn’t, whatever a lucky run shows. On \([0, 1]\) the dimension is infinite, so by the tree lower bound no learner has any mistake bound, and nothing ships.
:::

### Problems

**Problem 1 (Halving can be pushed to its bound).** Find a class and a realizable sequence on which Halving makes exactly \(\log_2 |\mathcal H|\) mistakes. Can you do it for every power of two?

::: fold A hint for Problem 1
You want every vote to be a tie. Which class splits evenly on every new message?
:::

::: fold The answer to Problem 1
Let the messages be \(1, \dots, k\) and \(\mathcal H\) all \(2^k\) functions from them to \(\{0, 1\}\). Send message \(t\) on round \(t\). The survivors are the functions with the earlier labels fixed, and exactly half say 1: a tie, so Halving predicts 1. Label it 0. After \(k\) rounds one function is left, so the sequence is realizable, and there were \(k = \log_2 |\mathcal H|\) mistakes.
:::

**Problem 2 (from online to batch).** An online learner \(A\) has a mistake bound \(M_A(\mathcal H) < \infty\), and on round \(t\) it predicts with a hypothesis \(h_t\) built from the earlier rounds. Feed it \(T\) messages drawn i.i.d. from \(\mathcal D\) and labelled by some \(h^\star \in \mathcal H\), then pick a round \(r\) uniformly at random from \([T]\). Show that \(\mathbb E[L_{\mathcal D}(h_r)] \le M_A(\mathcal H) / T\), where the expectation is over the messages and over \(r\).

::: fold A hint for Problem 2
The hypothesis \(h_t\) was built without seeing \(x_t\). So what is the chance, given the earlier messages, that \(h_t\) gets \(x_t\) wrong?
:::

::: fold The answer to Problem 2
\(h_t\) depends only on \(x_1, \dots, x_{t-1}\) and their labels, and \(x_t\) is a fresh draw. So the chance of a mistake on round \(t\), given the earlier messages, is \(L_{\mathcal D}(h_t)\). Averaging over everything and adding up the rounds, \(\sum_t \mathbb E[L_{\mathcal D}(h_t)]\) is the expected number of mistakes, which is at most \(M_A(\mathcal H)\) because the sequence is realizable. Picking \(r\) at random averages the \(T\) terms, so \(\mathbb E[L_{\mathcal D}(h_r)] \le M_A(\mathcal H) / T\).
:::
