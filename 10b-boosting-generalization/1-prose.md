# Boosting and fresh mail

## Put it in writing

The word-count filter from lesson 10a shipped with a cheerful release note: “wrong on 0.9% of messages.” A week later a customer’s legal team wants that number in their contract, and their lawyer asks the awkward question: “0.9% of **which** mail?”

The twenty thousand the filter was trained on. That 0.9% is the empirical risk, and everything lesson 10a proved about that vote is about the empirical risk. None of it mentions the next message to arrive. You’ve met a spotless record like this before: lesson 1’s memorizer was right on every message it had seen and no better than a coin on the rest.

Your manager does the negotiating, and comes back with one number and one deadline: “**0.20. By Friday.**” In full: with probability at least 95%, the filter’s true risk on fresh mail is at most 0.20, computed from the labelled messages you hold, with nothing measured on mail you don’t have.

0.20 sounds easy after 0.009. The team’s plan is easier still: run more rounds, since more rounds pushed the errors down. But more rounds also let the filter be more different things, and lesson 4 showed what flexibility costs: the more rules you choose among, the more likely the winner only looks good.

So what does one more round cost you in what you can promise? And how many rounds can you sign for?

::: fold Rusty on lesson 10a? The five things you need
- **Labels.** Junk is \(+1\) and keep is \(-1\). The sign function answers only those two: \(\operatorname{sign}(u) = +1\) if \(u > 0\) and \(-1\) otherwise, so \(\operatorname{sign}(0) = -1\).
- **Decision stumps.** A stump looks at one word count and compares it with a threshold: \(h_{j, \theta, b}(x) = b \cdot \operatorname{sign}(x_j - \theta)\). On a line it is \(x \mapsto b \cdot \operatorname{sign}(x - \theta)\). The stumps are the **base class** \(B\), and finding the best one under any weights on the examples (ERM over \(B\)) is fast.
- **AdaBoost** runs \(T\) rounds. Round \(t\) picks a stump \(h_t\) with weighted error \(\varepsilon_t\) and gives it the vote \(w_t = \tfrac12 \log(1/\varepsilon_t - 1)\). The filter is \(h_s(x) = \operatorname{sign}\big(\sum_{t=1}^T w_t h_t(x)\big)\).
- **The theorem.** If every round has \(\varepsilon_t \le \tfrac12 - \gamma\), then \(L_S(h_s) \le Z_T \le e^{-2\gamma^2 T}\), where \(Z_T = \prod_{t=1}^T 2\sqrt{\varepsilon_t(1 - \varepsilon_t)}\). \(Z_T\) falls every round; the empirical risk need not.
- **The mail.** Ten word counts, each from 0 to 5: “free”, “win”, “click”, “offer”, “cash”, “now”, “prize”, “urgent”, “meeting”, “lunch”. A message is junk exactly when the first eight add up to at least 21. You train on 20,000 labelled messages, and the lab keeps 50,000 fresh ones aside.
:::

## Three messages, two stumps

Forget twenty thousand messages for a moment. Take three, and put them on a line by one word count: 1, 2 and 3. Each is junk or keep, so there are \(2^3 = 8\) ways to label them.

One stump cuts the line once, so along the line its answer changes at most once. That draws six of the eight labellings. The two troublemakers are keep, junk, keep and junk, keep, junk. Now give the vote a second stump.

::: guess
A vote of two stumps, with any cuts and any votes you like. How many of the 8 labellings of three messages can it draw?

- 6: That’s the single stump. A second one does buy something: give the two cuts opposite votes and see what happens between them.
+ 7: Yes. One of the two troublemakers falls, and the other one holds out.
- 8: Tempting, two cuts for two changes. But look at what the two ends of the line get.

---

Cut at 1.5 and at 2.5, and let each stump say \(+1\) above its cut. Vote \(+1\) for the first and \(-1\) for the second. The scores at 1, 2 and 3 are \(0\), \(2\) and \(0\), and a score of 0 counts as \(-1\), keep. So: keep, junk, keep. One troublemaker down.

The other is junk, keep, junk. To change twice it needs one cut in each gap, and we can let both stumps say \(+1\) above their cut, since the vote can carry the sign. Below both cuts, both stumps say \(-1\). Above both, both say \(+1\). So the score at message 3 is exactly minus the score at message 1, and they can’t both be positive. **Two stumps draw 7 of the 8.**

[[diagram:reach]]
:::

So a third of the story is already here. One stump: 6. Two: 7. Three: all 8. **Going from one stump to three bought the filter new shapes.** That’s good, because the real junk rule may need a shape that few rounds can’t make. It’s also bad, because a filter that can draw anything can draw your twenty thousand labels by coincidence.

::: /guess

## What every extra round costs

The thing AdaBoost hands you isn’t a stump. It’s a vote of \(T\) stumps, and it lives in a class of its own, called \(L(B, T)\): **every vote of \(T\) base hypotheses, with any votes you like.**

To see one, take a message with “free” once and “click” four times. The three stumps from lesson 10a’s ten messages ask whether “free” is above 0.5, whether “free” is above 2.5, and whether “click” is above 3.5, so they answer \(+1, -1, +1\). AdaBoost gave them the votes 0.693, 0.973 and 1.282 in those three rounds (the program writes them as logarithms).

::: formula
\[ \begin{aligned} \part{set}{L(B, T)} = \Big\{\, &x \mapsto \part{sign}{\operatorname{sign}\Big( \part{sum}{\sum_{t=1}^T \part{one}{w_t\, h_t(x)}} \Big)} : \\ &\part{w}{w \in \mathbb R^T},\ \part{h}{h_1, \dots, h_T \in B} \,\Big\} \end{aligned} \]

```python
import math

def sign(u):
    return 1 if u > 0 else -1

w = <<w|[math.log(2), math.log(7) / 2, math.log(13) / 2]>>
hs = <<h|[lambda x: 1 if x[0] > 0.5 else -1,
      lambda x: 1 if x[0] > 2.5 else -1,
      lambda x: 1 if x[1] > 3.5 else -1]>>

<<set|def vote(x):>>
    return <<sign|sign(<<sum|sum(<<one|wt * h(x)>>
                    for wt, h in zip(w, hs))>>)>>

print(vote((1, 4)), vote((1, 1)))
```

```text
1 -1
```

- h: \(T\) hypotheses from the base class, repeats allowed.
  Here: the three stumps from lesson 10a’s ten messages: “free” above 0.5, “free” above 2.5, “click” above 3.5.
- w: A list of \(T\) real numbers, one vote per stump.
  Here: 0.693, 0.973 and 1.282.
- one: Each stump answers \(+1\) or \(-1\), and its vote says how loud.
  Here: on the message with 1 “free” and 4 “click”, the answers are \(+1, -1, +1\).
- sum: Add up the three loud answers. This is the score.
  Here: \(0.693 - 0.973 + 1.282 = 1.003\).
- sign: A positive score is junk, anything else is keep.
  Here: junk.
- set: The braces collect every function of this shape, for every choice of stumps and votes. The code builds just one of them.
  Here: our vote is one member of \(L(B, 3)\).
- all: The class of everything a \(T\)-round filter could turn out to be.
  Here: this program prints junk for \((1, 4)\) and keep for \((1, 1)\).
:::

Read a vote in two stages. First the stumps turn a message \(x\) into a list of \(T\) answers, \(\psi(x) = (h_1(x), \dots, h_T(x))\) (that’s “psi”). That message became \((1, -1, 1)\). Then the votes weigh that list and take the sign, which is exactly a **halfspace** from lesson 9a, with no bias term. A vote of stumps is a halfspace standing on stumps.

A bigger class cuts both ways, as lesson 5 showed. Its best member can only get better (the **approximation error**), but your pick can end up further from that best one (the **estimation error**). That second one is a risk, not a certainty. The number of rounds \(T\) is your dial for both.

To sign anything, we need the second one as a number. And here the mail room does you a favor: there are only finitely many messages. Ten counts from 0 to 5 make \(6^{10} = 60{,}466{,}176\) of them. Two votes that agree on every one of those are the same filter, so we can count filters, and lesson 4 knows what to do with a finite class.

Start with single stumps: how many are there? A count from 0 to 5 can be cut in 5 places, each cut can be read in either direction, and there are 10 words. Add “always junk” and “always keep”: \(5 \cdot 2 \cdot 10 + 2 = 102\) different stumps.

With \(m\) labelled messages drawn independently from the same source as the fresh mail, with probability at least \(1 - \delta\), every hypothesis \(h\) in a finite class \(\mathcal H\) has

::: formula
\[ \part{off}{|L_{\mathcal D}(h) - L_S(h)|} \le \part{root}{\sqrt{\frac{\part{top}{\log(2 \part{size}{|\mathcal H|} / \delta)}}{\part{m}{2m}}}} \]

```python
import math

m, delta = 20_000, 0.05
size = <<size|102>>
top = <<top|math.log(2 * size / delta)>>
<<off|distance>> = <<root|math.sqrt(top / <<m|(2 * m)>>)>>
print(round(distance, 4))
```

```text
0.0144
```

- size: The number of different rules in the class.
  Here: the stumps. 10 words, 5 places to cut, 2 directions, plus “always junk” and “always keep”: 102.
- top: The logarithm of the class size, with the confidence \(\delta\) folded in. A class twice as big adds only \(\log 2\).
  Here: \(\log 4080 \approx 8.3\).
- m: Twice the number of labelled messages. More labels, smaller distance.
  Here: 40,000.
- root: The distance that no rule in the class exceeds.
  Here: 0.0144.
- off: How far apart a rule’s true risk and empirical risk are, whichever is bigger. (Bars around a number are its size without the sign; bars around a class count its members.)
  Here: about 1.4 points at most, for all 102 stumps at once.
- all: Every rule in the class looks about as good on your labels as it really is.
  Here: with 95% confidence, no single stump is off by more than 0.0144.
:::

A single stump is nearly honest. Now let it vote. How many different filters can \(T\) stumps make? First choose the stumps: at most \(102^T\) ways. Then count what the votes can do with them. The votes form a halfspace in \(T\) dimensions, one per stump, and its VC dimension is \(T\) (lesson 9a). So Sauer’s lemma (lesson 6b) allows at most \((e \cdot 6^{10}/T)^T\) different labellings of the \(6^{10}\) messages. Multiply the two.

::: cauliflower
The counting is short but fiddly. It’s folded under the theorem below, and you can sign a contract without it.
:::

Take the logarithm of that count and put it where \(\log |\mathcal H|\) was. There’s one more bill. You’re going to try several values of \(T\) and keep the one you like, so the promise has to hold for all of \(T = 1, \dots, 100\) at once. Give each value its own share \(\delta/100\) of the doubt, the trick from lesson 7a. The 2 from lesson 4 and your 100 tries give the \(200/\delta\) you’ll see below. What comes out is the price we charge for \(T\) rounds, called **gap**\((T)\):

::: formula
\[ \operatorname{gap}(T) = \part{root}{\sqrt{\frac{\begin{gathered} \part{size}{\part{stumps}{T \log 102} + \part{split}{T\,(1 + \log 6^{10} - \log T)}} \\ {} + \part{conf}{\log(200/\delta)} \end{gathered}}{\part{m}{2m}}}} \]

```python
import math

m, delta = 20_000, 0.05

def gap(T):
    stumps = <<stumps|T * math.log(102)>>
    split = <<split|T * (1 + 10 * math.log(6) - math.log(T))>>
    conf = <<conf|math.log(200 / delta)>>
    size = <<size|stumps + split>>
    return <<root|math.sqrt((size + conf) / <<m|(2 * m)>>)>>

for T in (1, 10, 20, 40, 60, 100):
    print(T, round(gap(T), 3))
```

```text
1 0.028
10 0.074
20 0.102
40 0.142
60 0.171
100 0.218
```

- stumps: Which stumps? At most 102 choices in each of \(T\) rounds.
  Here: about \(4.6\) per round.
- split: Which votes? Sauer’s count for the halfspace on top, as a logarithm.
  Here: about \(1 + 17.9 - \log T\) per round.
- size: Together they are a ceiling on \(\log |L(B, T)|\), the log of the number of different filters.
  Here: about 794 at \(T = 40\).
- conf: The confidence bill: \(2/\delta\), times 100 for the 100 values of \(T\).
  Here: \(\log 4000 \approx 8.3\).
- m: Twice the labels.
  Here: 40,000.
- root: The square root turns a count into a distance between risks.
  Here: \(\operatorname{gap}(40) \approx 0.142\).
- all: How much a \(T\)-round filter’s empirical risk might be flattering it.
  Here: from 3 points at one round to 22 points at a hundred.
:::

Look at the list it prints. Even \(\operatorname{gap}(1)\) is twice the 0.0144 from before: it also pays for the vote on top and for 100 tries. Our count of the votes grows with every round, and the gap with it, roughly like \(\sqrt{T}\). That gives us something to sign:

**Theorem (the certificate).** Let the \(m\) labelled messages be drawn i.i.d. from the source \(\mathcal D\) of the fresh mail. With probability at least \(1 - \delta\) over that draw, every vote \(h\) of \(T\) stumps, for every \(T \le 100\), satisfies
\[ L_{\mathcal D}(h) \le L_S(h) + \operatorname{gap}(T). \]
Tip: A vote is wrong on fresh mail no more often than it is on your labels, plus a price for how many rounds it has, except on an unlucky draw.
Formal: Holds for all votes of \(T \le 100\) stumps at once, with probability at least \(1 - \delta\) over the i.i.d. labelled messages.

**The true risk is at most the empirical risk plus a price that grows with \(T\).** We call the right-hand side the **certified risk**. You can compute it from your own labels, and it’s what goes in the contract.

::: fold Why the count is right, and why the certificate follows
We count the different functions in \(L(B, T)\) on \(\mathcal X = \{0, \dots, 5\}^{10}\).

::: steps
Count the base class. A count takes six values, so there are 5 places to cut it, in 2 directions, on 10 words, plus the two constant stumps: \(2 \cdot 10 \cdot 5 + 2 = 102\) different functions on \(\mathcal X\).
Why: two stumps that agree on every message have the same true risk and empirical risk, so only different functions matter.

Choose the \(T\) stumps, in order. There are at most \(102^T\) ways.
Why: each round picks one of 102.

Fix that choice. The lists \(\psi(x) \in \{\pm 1\}^T\) are now fixed, and the votes label them as a homogeneous halfspace in \(\mathbb R^T\) does. Such halfspaces have VC dimension \(T\) (lesson 9a), so they make at most \((e |\mathcal X| / T)^T\) labellings of \(|\mathcal X|\) points.
Why: this is Sauer’s lemma (lesson 6b). There may be fewer different lists than messages, at most \(2^T\). If there are more than \(T + 1\) of them, Sauer applies and its count only grows with the number of points; if not, there are at most \(2^{T+1}\) labellings, which is far below \((e|\mathcal X|/T)^T\) for \(T \le 100\).

Multiply: \(|L(B, T)| \le 102^T (e |\mathcal X| / T)^T\).
Why: every filter in the class comes from one choice of stumps followed by one labelling of the lists.
:::

*Proof of the certificate.* Lesson 4: for a finite class and \(m\) i.i.d. examples, Hoeffding’s inequality and the union bound give, with probability at least \(1 - \delta'\), \(|L_{\mathcal D}(h) - L_S(h)| \le \sqrt{\log(2 |\mathcal H| / \delta') / (2m)}\) for every \(h \in \mathcal H\). Apply it to \(\mathcal H = L(B, T)\) with \(\delta' = \delta/100\), so that \(2/\delta' = 200/\delta\), and use the count above, whose logarithm is \(T(\log 102 + 1 + \log 6^{10} - \log T)\). By the union bound over \(T = 1, \dots, 100\), all hundred statements hold together with probability at least \(1 - \delta\). Keep only the direction \(L_{\mathcal D}(h) - L_S(h) \le \operatorname{gap}(T)\). \(\blacksquare\)
:::

::: talk
**Empirical Risk:** I’m 0.009. Put me in the contract.

**True Risk:** You’re 0.009 on twenty thousand messages the filter has already studied.

**Empirical Risk:** I’m the only one of us anybody can compute.

**True Risk:** Fair. Nobody reads me off a screen. But I’m the one the customer’s inbox gets.

**Empirical Risk:** So how far apart can we be?

**True Risk:** It depends on how many filters you were picked from. From a huge crowd, you may just be the lucky one.

**Empirical Risk:** Then charge me for the crowd.

**True Risk:** That’s the gap. Add it to yourself and somebody can sign.
:::

::: questions
**Does the certificate care that AdaBoost found the filter?** No. It covers every vote of \(T\) stumps, however you got it. That’s why it can be used after you’ve looked at the labels.

**What is the 95% about?** The luck of the draw of your 20,000 messages. There’s at most a 5% chance that they’re so unrepresentative that some certified number is wrong. And it assumes the fresh mail comes from the same source.

**Why not set some labels aside and test on those?** That’s a good idea, and it has its own rules. Later on. This week the filter was built from all twenty thousand, so there’s no untouched mail left to test on.
:::

::: think
Before you touch anything: \(\operatorname{gap}(100)\) is 0.218. You shipped 100 rounds. What can our certificate say for that filter, even if it made no mistakes at all?
:::

## Fix the bug

It’s Friday. You have the twenty thousand labelled messages, the stump learner, and one dial: the number of rounds \(T\). The legal team signs when the certified risk, \(L_S + \operatorname{gap}(T)\), is **at most 0.20**.

You know \(\operatorname{gap}(T)\) before training anything. The empirical risk you only learn by training. Try as many values of \(T\) as you like: all hundred were paid for in the \(\delta/100\), so a second try doesn’t weaken the promise.

[[lab-act2]]

## Signed

Here is how it ends for your team. The contract goes out with a shorter filter than the release note did: 40 rounds, promised at most 0.174. On the fresh messages it’s wrong on 0.032, so the ceiling held with room to spare. The 100-round filter would have done better there, at 0.008. Our count couldn’t promise it.

::: guess
Our certificate said 0.227 for the 100-round filter. Could anyone have signed it under 0.20?

- No, the gap alone is over 0.20: That’s what our count says. Is our count the whole truth about the class?
+ Yes, somebody could: Yes. Here comes the confession.
- Only with more labels: More labels would do it. So would something that costs nothing.

---

On this mail there are only 51 different stumps, if a stump and its mirror image count as one (a negative vote turns one into the other): 10 words times 5 cuts, plus the constant. So a vote of any length is a way of weighing those 51, and past 51 rounds, extra rounds add no new filters at all.

Count that way instead. A halfspace in 51 dimensions makes at most \((e \cdot 6^{10}/51)^{51}\) labellings, there’s one class rather than a hundred, and one gap, **0.139**, covers every number of rounds. The 100-round filter gets a certificate of \(0.0088 + 0.1386 \approx\) **0.147**.

Our gap kept climbing because our count was generous, not because the class kept growing. The signed contract is still true, since a loose ceiling is still a ceiling. And counting better is worth something. (Pick your way of counting before you look at the results, like everything else.)
:::

::: recap
1. A \(T\)-round filter is one member of \(L(B, T)\), a halfspace standing on \(T\) stumps. More rounds can draw more shapes.
2. A bigger class can fit better, and its record on your labels means less. Our price for \(T\) rounds is \(\operatorname{gap}(T)\).
3. The **certified risk** \(L_S + \operatorname{gap}(T)\) is a ceiling on the true risk, not a forecast. It holds with probability at least \(1 - \delta\) for all \(T \le 100\) at once.
4. The empirical risk tends to fall while the gap rises, so the best promise sits in between.
:::

The contract is signed, the inbox is quiet, and then your manager reads the appendix. “Why stumps, and not little trees two questions deep? Why these ten words, and not fifty? Who picked them?”

The number of rounds is covered: you paid for all hundred values up front. But every other knob got turned while somebody watched the same twenty thousand labels and kept whatever looked best on them. Every choice made that way makes those labels flatter the filter a little more, and the certificate never heard about it. Some of those knobs make the class far bigger (fifty words push \(\operatorname{gap}(40)\) past 0.30), and the choices nobody wrote down can’t be paid for at all. So how do you choose the rounds, the depth and the words without fooling yourself?

## The whole run, now that it’s signed

This part is optional, like everything below. Here is one run of AdaBoost on the lab’s mail, \(T\) rounds per row. The last column is the error on the 50,000 fresh messages, which a real mail room wouldn’t have.

| \(T\) | \(L_S\) | \(Z_T\) | gap | certified | fresh |
|---|---|---|---|---|---|
| 1 | 0.370 | 0.966 | 0.028 | 0.398 | 0.377 |
| 10 | 0.157 | 0.598 | 0.074 | 0.231 | 0.158 |
| 20 | 0.103 | 0.446 | 0.102 | 0.206 | 0.105 |
| 30 | 0.065 | 0.349 | 0.124 | 0.189 | 0.066 |
| 40 | 0.033 | 0.289 | 0.142 | 0.174 | 0.032 |
| 60 | 0.023 | 0.227 | 0.171 | 0.194 | 0.024 |
| 80 | 0.006 | 0.191 | 0.196 | 0.202 | 0.006 |
| 100 | 0.009 | 0.168 | 0.218 | 0.227 | 0.008 |

[[diagram:tradeoff]]

The empirical risk falls fast, then crawls, and even goes up between 80 and 100 rounds, the same wobble lesson 10a saw on ten messages. \(Z_T\) sits above it and falls every time, as that lesson’s theorem promised. The certified risk bottoms out at about 0.173, at 39 rounds. Every \(T\) from 23 to 74, and by a hair 76, stays at or under 0.20.

And the fresh error? It’s still low at 100 rounds. On this mail the extra rounds didn’t hurt much, but the certificate can’t know that: it has to hold for every source of mail and every vote in the class, so it charges for its count of the class.

::: questions
**Doesn’t more rounds mean a better filter?** It means a lower empirical risk, usually, and a higher price in our certificate, for certain. Here 100 rounds beat 40 on the labels, and certify 0.227 against 0.174.

**Didn’t lesson 10a prove that AdaBoost learns?** It proved that AdaBoost drives down the empirical risk. Fresh mail needed one more ingredient: the size of \(L(B, T)\).

**So will the filter get 0.174 of fresh mail wrong?** No. That’s a ceiling, not a forecast. At 80 rounds the certified risk is 0.202 and the fresh error 0.006.
:::

The cost in time is small. AdaBoost with stumps takes \(O(dm \log m + Tdm)\) for \(d\) words (lesson 10a), the certificate takes one line of arithmetic per \(T\), and the shipped filter asks \(T\) stump questions per message.

## How far can a vote bend?

Three messages gave 6, 7 and 8. What about four? Your labels, your number of stumps.

[[lab]]

Now the reason behind what you just saw, for a line of any length. Cut the line at \(\theta_1 < \theta_2 < \dots < \theta_{r-1}\), set \(\theta_0 = -\infty\) and \(\theta_r = +\infty\), and give each piece \((\theta_{i-1}, \theta_i]\) its own label \(\alpha_i \in \{\pm 1\}\). That’s a **piecewise constant** hypothesis \(g_r\), and \(G_r\) is the class of those with at most \(r\) pieces.

::: formula
\[ g_r(x) = \part{sum}{\sum_{i=1}^r \part{label}{\alpha_i}\, \part{inside}{\mathbb 1[x \in (\theta_{i-1}, \theta_i]]}} \]

```python
import math

def g(x, thetas, alphas):
    th = [-math.inf] + thetas + [math.inf]
    return <<sum|sum(<<label|a>> for i, a in enumerate(alphas, 1)
               if <<inside|th[i - 1] < x <= th[i]>>)>>

print([g(x, [2, 4], [-1, 1, -1]) for x in (1, 2, 3, 4, 5)])
```

```text
[-1, -1, 1, 1, -1]
```

- inside: 1 if \(x\) lies in piece \(i\), past the cut on its left and up to the cut on its right, and 0 if not.
  Here: the point 3 is in \((2, 4]\), the second piece.
- label: The label of that piece.
  Here: \(+1\).
- sum: Only one piece contains \(x\), so only one term survives.
  Here: the other two terms are 0.
- all: Find the piece \(x\) falls in and return its label.
  Here: each cut belongs to the piece on its left, so 2 gets \(-1\) and 4 gets \(+1\).
:::

The busiest case alternates, \(\alpha_i = (-1)^i\): every cut flips the label. A vote of \(T\) stumps can draw any such staircase with \(T\) pieces:

::: formula
\[ \begin{gathered} h(x) = \part{sign}{\operatorname{sign}\Big( \part{sum}{\sum_{t=1}^T \part{vote}{w_t}\, \part{stump}{\operatorname{sign}(x - \theta_{t-1})}} \Big)} \\ \part{first}{w_1 = \tfrac{(-1)^T}{2}}, \quad \part{rest}{w_t = (-1)^t \ (t \ge 2)} \end{gathered} \]

```python
def sign(u):
    return 1 if u > 0 else -1

def staircase(T, thetas):
    w = [<<first|(-1) ** T / 2>>]
    w += <<rest|[(-1) ** t for t in range(2, T + 1)]>>
    th = [-1] + thetas
    return lambda x: <<sign|sign(<<sum|sum(<<vote|w[t]>> * <<stump|sign(x - th[t])>>
                              for t in range(T))>>)>>

for T in range(1, 8):
    thetas = [2 * t for t in range(1, T)]
    h = staircase(T, thetas)
    piece = lambda x: 1 + sum(x > th for th in thetas)
    assert all(h(x) == (-1) ** piece(x) for x in range(2 * T))
print("h equals g for T = 1, ..., 7")
```

```text
h equals g for T = 1, ..., 7
```

- stump: Stump \(t\) switches from \(-1\) to \(+1\) at the cut \(\theta_{t-1}\).
  Here: for \(T = 4\), stumps 2, 3 and 4 switch at three cuts.
- first: The first stump has \(\theta_0 = -\infty\), so it always says \(+1\). Its half vote is an offset.
  Here: for \(T = 4\) it is \(+\tfrac12\). The code puts a threshold at \(-1\), below every count.
- rest: The other votes alternate, so each cut you pass moves the score by 2, up, then down.
  Here: \(+1, -1, +1\).
- vote: Each answer times its vote.
  Here: the vote of stump 3 is \(-1\).
- sum: The score on each piece.
  Here: \(-0.5, 1.5, -0.5, 1.5\).
- sign: The score is never 0, and its sign flips at every cut.
  Here: \(-, +, -, +\).
- all: One stump per cut, alternating votes, and a half-vote offset.
  Here: the program checks it for one to seven stumps.
:::

[[diagram:staircase]]

That sign on \(w_1\) matters: with \(+\tfrac12\) for every \(T\), the vote would be right for even \(T\) and say \(+1\) everywhere for odd \(T\). And on the whole line no stump is constant, but on finitely many points a threshold below all of them does the job.

Now recall the VC dimension from lesson 6a, the size of the largest set of points a class can **shatter** (label in every possible way). Take any \(T\) different points on the line and any labelling of them. Cut between neighbors whose labels differ: at most \(T\) pieces, and the labels alternate. If the first piece is \(-1\), a staircase draws it (stumps you don’t need get vote 0). If it’s \(+1\), flip the sign of every vote. So every labelling is drawn, and \(\operatorname{VCdim}(L(B, T)) \ge T\). **On a line, where a cut can go anywhere, more rounds mean a richer class, with no ceiling.** (The mail’s counts are another story: with six values each, there are only those 51 stumps, counting a stump and its mirror image as one.)

The exact value depends on whether \(T\) is odd: it’s \(T + 1\) for odd \(T\) and \(T\) for even \(T\).

::: fold Why odd and even differ
Between two neighboring points the score changes only if a threshold sits there, so \(T\) stumps change sign at most \(T\) times. An alternating labelling of \(T + 2\) points needs \(T + 1\) changes, so the VC dimension is at most \(T + 1\).

On \(T + 1\) points, any labelling with fewer than \(T\) changes is a staircase with at most \(T\) pieces. Only the alternating ones need all \(T\) stumps as real cuts between the points. Fold each stump’s direction \(b\) into its vote, so each says \(+1\) above its threshold. Left of all cuts the score is \(-\sum_t w_t\), right of all cuts \(+\sum_t w_t\): the two ends are opposite numbers.

For odd \(T\), an alternating labelling starts and ends with different labels, which fits: votes \(\pm 1\) in alternation draw it. So \(T + 1\) points are shattered. For even \(T\) it starts and ends with the same label. If that label is \(-1\), votes \(+1, -1, +1, -1, \dots\) do it: they sum to 0, so both ends score 0 (keep), and the score between them goes 2, 0, 2, and so on. If it is \(+1\), both \(-\sum_t w_t\) and \(\sum_t w_t\) would have to be positive. Impossible, so the VC dimension is exactly \(T\). With \(T = 2\), that’s the junk, keep, junk from the start of the lesson.
:::

So on the line the class grows at least like \(T\). The other direction says it can’t grow much faster, for any base class of VC dimension at least 3: **up to a logarithm, the VC dimension of the vote is at most \(T\) times that of the base class.** Our certificate didn’t need this, since it could count filters on a finite set of messages. On the whole line, where there is nothing to count, this is the tool. (The stumps on a line have VC dimension 2. Sauer’s bound holds with any \(d\) at least the VC dimension, so there you use 3.)

::: fold The size of the class of votes: statement, proof and numbers
**Lemma (the VC dimension of a vote).** Let \(B\) be a base class with \(d = \operatorname{VCdim}(B)\), and assume \(T \ge 3\) and \(d \ge 3\). Then
\[ \operatorname{VCdim}(L(B, T)) \le T(d + 1)\big(3 \log(T(d + 1)) + 2\big). \]
Tip: Letting \(T\) rules vote lets you shatter only about \(T\) times as many points as the class those rules come from, give or take a logarithm.
Formal: For \(T \ge 3\) and \(d = \mathrm{VCdim}(B) \ge 3\).

(Here \(d\) is a VC dimension, not the number of words. The value \(d = 3\) below is for illustration.)

We use two tools. **Sauer’s lemma** (lesson 6b): a class of VC dimension \(d\) makes at most \((em/d)^d\) labellings of \(m > d + 1\) points. And **homogeneous halfspaces** in \(\mathbb R^T\) have VC dimension \(T\) (lesson 9a), so they make at most \((em/T)^T\) labellings of \(m > T + 1\) points.

*Proof.* Let \(C = \{x_1, \dots, x_m\}\) be a set that \(L(B, T)\) shatters.

**Small \(m\) is already fine.** With \(d, T \ge 3\) we have \(T(d+1) \ge 3(d + 1)\) and \(T(d+1) \ge 4T\), and \(3\log(T(d+1)) + 2 \ge 3 \log 12 + 2 > 1\). So the right side of the lemma exceeds both \(d + 1\) and \(T + 1\), and if \(m \le \max(d, T) + 1\) there is nothing to prove. From now on \(m > d + 1\) and \(m > T + 1\).

**Count the labellings.** A hypothesis in \(L(B, T)\) labels \(C\) in two stages. First it picks \(h_1, \dots, h_T \in B\). Only how each \(h_t\) labels \(C\) matters, and there are at most \((em/d)^d\) such labellings, so at most \((em/d)^{dT}\) choices of \(T\) of them. Then, with those fixed, the lists \(\psi(x_1), \dots, \psi(x_m)\) are fixed, and the halfspace labels them in at most \((em/T)^T\) ways. So \(C\) has at most \((em/d)^{dT} (em/T)^T\) labellings.

**Simplify.** Since \(d \ge 3 > e\), \(e/d < 1\) and \((em/d)^{dT} < m^{dT}\). Since \(T \ge 3\), \((em/T)^T < m^T\). So the count is less than \(m^{(d+1)T}\).

**Use the shattering.** All \(2^m\) labellings of \(C\) occur, so \(2^m < m^{(d+1)T}\). The left side doubles with each new point and the right side is only a power of \(m\), so this fails for large \(m\). Taking logarithms,
\[ m < a \log m, \qquad a = \frac{(d + 1)T}{\log 2}. \]
Tip: The number of shattered points is smaller than a fixed multiple of its own logarithm, which stops it from being large.
Formal: From \(2^m < m^{(d+1)T}\), taking logarithms.

**Turn it into a bound on \(m\).** Claim: for \(a > 0\) and \(x > 0\), if \(x \ge 2a \log a\) then \(x \ge a \log x\). If \(a \le \sqrt e\), the function \(x - a \log x\) is smallest at \(x = a\) (its derivative \(1 - a/x\) changes sign there), where it equals \(a(1 - \log a) \ge 0\), so \(x \ge a \log x\) for every \(x > 0\). If \(a > \sqrt e\), then \(2 \log a > 1\), so \(2a \log a > a\), and \(x - a \log x\) increases for \(x > a\). At \(x = 2a \log a\) it equals \(a \log\big(a / (2 \log a)\big)\), which is nonnegative because \(a - 2 \log a\) is smallest at \(a = 2\), where it is \(2 - 2 \log 2 > 0\). So the claim holds. Read it backwards: \(m < a \log m\), so \(m < 2a \log a\).

**Unpack \(a\).**
\[ 2a \log a = \frac{2}{\log 2}(d+1)T \Big( \log((d+1)T) + \log\frac{1}{\log 2} \Big). \]
Tip: This writes out the limit on the number of points with the short name replaced by what it stands for.
With \(2/\log 2 \approx 2.885\) and \(\log(1/\log 2) \approx 0.367\), this is at most \((d + 1)T\big(2.885 \log((d+1)T) + 1.06\big) \le (d + 1)T\big(3 \log((d+1)T) + 2\big)\). So every shattered set is smaller than the lemma’s bound. \(\blacksquare\)

**Numbers**, for \(d = 3\) and \(T = 10\). The program compares logarithms: it finds the largest \(m\) at which the count still allows \(2^m\) labellings, then the in-between bound \(2a \log a\), then the lemma’s bound, and the lemma again at \(T = 40\) and 100.

::: formula
\[ \part{need}{2^m} \le \part{count}{\part{base}{(em/d)^{dT}}\, \part{half}{(em/T)^{T}}} \]

```python
import math

def fits(m, d, T):
    base = <<base|d * T * math.log(math.e * m / d)>>
    half = <<half|T * math.log(math.e * m / T)>>
    return <<need|m * math.log(2)>> <= <<count|base + half>>

d, T = 3, 10
m = max(m for m in range(T + 2, 2000) if fits(m, d, T))
a = (d + 1) * T / math.log(2)
lemma = T * (d + 1) * (3 * math.log(T * (d + 1)) + 2)
print(m, round(2 * a * math.log(a)), round(lemma))
for T in (40, 100):
    print(T, round(T * 4 * (3 * math.log(T * 4) + 2)))
```

```text
307 468 523
40 2756
100 7990
```

- base: The choices of \(T\) base labellings: one Sauer count per round.
  Here: \(dT = 30\) factors of \(em/3\).
- half: Sauer’s count for the halfspace on top.
  Here: 10 factors of \(em/10\).
- count: Multiply the two, which in logarithms is a sum.
  Here: a ceiling on the labellings of \(m\) points.
- need: What shattering \(m\) points asks for.
  Here: \(2^{307}\) still fits under the ceiling, \(2^{308}\) doesn’t.
- all: Shattering needs the class to make every labelling, so \(2^m\) can’t pass the count.
  Here: no set of 308 points is shattered. The lemma’s simpler 523 is looser, and about linear in \(T\) too.
:::
:::

## A vote that finds faces

Counts, stumps and votes also built one of the best-known detectors in computer vision, Viola and Jones’s face detector. Is this small grey image, 24 by 24 pixels, a face? So \(\mathcal X\) is the set of \(24 \times 24\) matrices of grey levels, and the labels are \(\pm 1\).

Each base hypothesis is \(h(x) = f(g(x))\): a number \(g\) read off the image, then a stump \(f\) on that number. Each \(g\) is a rectangle \(R\) inside the image plus one of four masks. Stretch the mask over \(R\) and subtract some pixel sums from others: two halves side by side (A) or one above the other (B), three strips with the outer two subtracted from the middle (C), or four quarters, one diagonal against the other (D).

[[diagram:haar]]

A rectangle is fixed by two horizontal and two vertical sides, chosen from 25 grid lines each way:

```python
rectangles = (25 * 24 // 2) ** 2
print(rectangles, 24 ** 4, 4 * rectangles)
```

It prints `90000 331776 360000`: 90,000 rectangles, below the quick ceiling \(24^4\), so at most 360,000 choices of \(g\). (Fewer in practice, since a mask needs a rectangle it can split evenly: with these four, 134,736. The authors’ set differs a little, and they report over 180,000.) The weak learner is lesson 10a’s stump learner over all of them: compute each \(g\) on each training image once, then find the best stump for the current weights. The first step is fast thanks to a trick called the **integral image**, and Problem 2 asks you to invent it.

And what did boosting pick first? A measurement comparing the band across the eyes with the band over the upper cheeks, since eyes tend to be darker. Then one comparing the eyes with the bridge of the nose. Nobody told it that faces have eyes.

## Check yourself

::: pencil
Four messages at counts 1, 2, 3, 4. Three stumps cut at 1.5, 2.5, 3.5, each saying \(+1\) above its cut, with votes \(1, -1, 1\). What are the four scores and labels? Why can no vote of three stumps draw \(+, -, +, -, +\) on five messages? Why can no vote of two stumps draw your four labels?

:::: answer Check your answer
The scores are \(-1, 1, -1, 1\), so the labels are \(-, +, -, +\). Between two neighbors the score changes only where a threshold sits. Three stumps make at most 3 sign changes, and \(+, -, +, -, +\) needs 4. Your labelling \(-, +, -, +\) needs 3, one more than two stumps have.
::::
:::

::: pencil
The certificate shared \(\delta = 0.05\) over 100 values of \(T\). Share it over 1,000 instead. What happens to \(\operatorname{gap}(40)\), with \(m = 20{,}000\), and to the values of \(T\) that pass?

:::: answer Check your answer
\(\operatorname{gap}(40)\) goes from 0.1416 to 0.1418, and the certified risk at 40 from 0.1742 to 0.1744. The passing values stay 23 to 74, plus 76. Ten times as many choices adds only \(\log 10 \approx 2.3\) under the root, next to about 802. Choosing among more values of \(T\) is nearly free. Changing the class itself, with more words or deeper trees, is not: it changes the big term.
::::
:::

::: pencil
Your stumps have an edge of \(\gamma = 0.05\) on every reweighting, and \(m = 20{,}000\). After how many rounds does lesson 10a promise an empirical risk of exactly 0? Evaluate the lemma from the fold “The size of the class of votes” there, with \(d = 3\). What can it promise about fresh mail?

:::: answer Check your answer
You need \(e^{-2\gamma^2 T} < 1/m\), so \(T > \log(20{,}000)/0.005 \approx 1980.7\): take \(T = 1{,}981\). The empirical risk is a multiple of \(1/m\) below \(1/m\), so it is 0. The lemma gives about 229,265, more than the 20,000 labels, so this argument promises nothing here. That is the argument running out, not proof that the filter memorized: on this mail there are only 51 stumps, and counting with those still works.
::::
:::

::: pencil
**Problem 1.** Prove that the staircase vote \(h\) above equals \(g_T\) with \(\alpha_i = (-1)^i\).

:::: answer Check your answer
Take \(x\) in piece \(s\), \((\theta_{s-1}, \theta_s]\). Stumps \(t \le s\) say \(+1\) and the others \(-1\), so the score is \(2P_s - P_T\), where \(P_s = w_1 + \dots + w_s\). Here \(P_s = \tfrac{(-1)^T}{2} + \mathbb 1[s \text{ even}]\), because the later votes \(+1, -1, +1, \dots\) add to 1 after an odd number of them and to 0 after an even number. For even \(T\), \(P_T = \tfrac32\); for odd \(T\), \(P_T = -\tfrac12\). Either way the score is \(\tfrac32\) for even \(s\) and \(-\tfrac12\) for odd \(s\). Its sign is \((-1)^s\).
::::
:::

::: pencil
**Problem 2 (the integral image).** For a \(24 \times 24\) image \(A\), let \(I(A)\) be the matrix \(B\) with \(B_{i,j} = \sum_{i' \le i,\ j' \le j} A_{i',j'}\): everything above and to the left, inclusive. Show that \(B\) takes time linear in the size of \(A\), and that with it every \(g\) takes constant time.

:::: answer Check your answer
Fill \(B\) row by row with \(B_{i,j} = A_{i,j} + B_{i-1,j} + B_{i,j-1} - B_{i-1,j-1}\), taking entries outside the image as 0. That’s a fixed amount of work per pixel. The sum over rows \(a\) to \(b\) and columns \(c\) to \(d\) is \(B_{b,d} - B_{a-1,d} - B_{b,c-1} + B_{a-1,c-1}\): four lookups, whatever the size. Each \(g\) is a fixed combination of 2, 3 or 4 rectangle sums, so a fixed number of lookups (6, 8 or 9, since neighbors share corners).
::::
:::
