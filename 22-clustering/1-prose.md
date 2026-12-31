# Clustering

## The labellers quit

On Monday the whole labelling team quit, all at once, for a better-paid job with no prize draws in it. The mail didn’t quit. Thousands of messages still arrive every day, and not one of them says junk or keep, or which folder. The company wants what it always wanted: newsletters with newsletters, invoices with invoices, so that each pile can go to the right desk.

How hard can it be? You have two scores for every message, the **link share** (how much of it is links) and the **payment score** (how much it talks about paying). Both run from 0 to 1, and to keep the arithmetic clean we’ll write them in tenths: a link share of 3 means 0.3. You pick twelve messages, number them, and ask three engineers to split them into two groups. Here they are on the two scores:

```
payment 2:    7    8    9   10   11   12
payment 0:    1    2    3    4    5    6
link share:   0    1    2    3    4    5
```

Neighbors in a row are 1 apart, and the two rows are 2 apart.

::: guess
Before you hear from the engineers: how would you split these twelve into two groups?

- Bottom row and top row: You’re in good company, since every message’s closest neighbors are in its own row. Hold on to that thought.
- Left half and right half: Also popular. The two ends of a row are 5 apart, far more than the gap between the rows.
+ It depends on what the groups are for: An annoying answer, and the right one. Now watch how much that sentence costs.

---

The three engineers came back with three different splits, and every one of them can defend theirs.
:::

The **first engineer** says: two messages that are very close must end up together. Every message is 1 away from its neighbor in the row, and nothing in the other row is closer than 2. So the groups are the two rows.

The **second engineer** says: two messages that are far apart must not end up together. Message 1 and message 6 are 5 apart. So she cuts down the middle, into the left half (link share 0 to 2) and the right half (link share 3 to 5).

The **third engineer** hands in eight messages against four, and we’ll catch him at it in a moment.

[[diagram:two-answers]]

::: /guess

The first two are each following half of one sensible sentence: **similar things should share a group, and different things should not.** The trouble is that the two halves pull against each other.

Message 1 is like message 2, which is like message 3, and so on down the row. But message 1 is *not* like message 6. “Is similar to” doesn’t carry along a chain. “Shares a group with” does: if 1 is in a group with 2, and 2 is in a group with 3, then 1 is in a group with 3. So a long chain of close messages forces your hand. Keep every close pair together, and the two far ends land in one group. Separate the ends, and somewhere you cut between two close neighbors.

There’s a second problem, and it’s worse. Until now your users’ labels were an answer key. This is **unsupervised** learning, as lesson 1 called it: no labels to predict, only messages to organize. Even if you knew exactly how mail arrives, that wouldn’t tell you the right grouping. The same mail can be piled by who sent it, by what it’s about, or by how angry it sounds, and each pile might be exactly what some desk needs.

So when the manager looks at your three plots and asks which one is right, you have no error rate to show her. What makes a group a good group?

## Glue the closest ones together

The simplest recipe you could try: put every message in a group of its own, then glue the two closest groups together, and again, and again. Every round there is one group fewer. This is called **linkage** clustering.

All it needs is a number for how far apart two messages are.

**Definition (distance function).** A **distance function** on a finite set \(\mathcal X\) of messages is a function \(d : \mathcal X \times \mathcal X \to \mathbb R_+\) with \(d(x, y) = d(y, x)\) and \(d(x, x) = 0\) for every \(x, y \in \mathcal X\).

So \(d(x, y)\) is never negative, it’s the same in both directions, and a message is at 0 from itself. Ours is the straight-line distance between the two score lists, \(\|x - y\|\), so messages 1 and 7 are 2 apart.

::: fold Other things that can go in and come out
Often a distance also obeys the **triangle inequality**, \(d(x, z) \le d(x, y) + d(y, z)\): a detour is never shorter. The definition doesn’t ask for it.

Some methods are handed a **similarity function** instead, \(s : \mathcal X \times \mathcal X \to [0, 1]\), symmetric, with \(s(x, x) = 1\): large means alike. Some are also told \(k\), the number of groups wanted.

Two other kinds of output show up. A **soft clustering** gives each message a list of probabilities \((p_1(x), \dots, p_k(x))\), one per group. A **dendrogram** (Greek for “tree drawing”) is a whole family of groupings stacked into a tree: the single messages at the bottom, all of \(\mathcal X\) at the top, and every node in between is the union of its children. You’re about to draw one.
:::

Try it on five messages \(a, b, c, d, e\) on a single score, at 0, 6, 8, 11 and 13. The closest pairs are \(b, c\) and \(d, e\), each 2 apart. Glue them. Now you have \(\{a\}\), \(\{b, c\}\) and \(\{d, e\}\), and a new question: how far apart are two *groups*?

You could take their closest pair of messages, their farthest pair, or the average over all pairs. Those are **single linkage**, **max linkage** and **average linkage**. Call the two groups \(P\) and \(Q\):

::: formula
\[ \begin{aligned} \part{s}{\Delta_{\text{single}}(P, Q)} &= \part{min}{\min} \, \part{pairs}{\{ \part{d}{d(x, y)} : x \in P,\ y \in Q \}} \\ \part{m}{\Delta_{\text{max}}(P, Q)} &= \part{max}{\max} \, \{ d(x, y) : x \in P,\ y \in Q \} \\ \part{a}{\Delta_{\text{average}}(P, Q)} &= \part{avg}{\frac{1}{|P|\,|Q|} \sum_{x \in P,\ y \in Q} d(x, y)} \end{aligned} \]

```python
def d(x, y):
    return abs(x - y)

P, Q = [0], [6, 8]
<<pairs|cross = [<<d|d(x, y)>> for x in P for y in Q]>>
<<s|single>> = <<min|min(cross)>>
<<m|biggest>> = <<max|max(cross)>>
<<a|average>> = <<avg|sum(cross) / (len(P) * len(Q))>>
print(single, biggest, average)
```

```text
6 8 7.0
```

- d: The distance between one message \(x\) from the first group and one message \(y\) from the second.
  Here: from 0 to 6 is 6.
- pairs: All such cross distances, collected. “\(\in\)” reads “is in”, and the colon reads “for all”.
  Here: two of them, 6 and 8.
- min: Keep the smallest.
  Here: 6.
- s: That’s the single linkage distance between the groups. \(\Delta\) is a capital delta.
  Here: 6.
- max: Or keep the largest of the same list.
  Here: 8.
- m: The max linkage distance.
  Here: 8.
- avg: Or add them all up and divide by how many there are. \(|P|\) is the number of messages in \(P\), so \(|P|\,|Q|\) is the number of cross pairs.
  Here: \((6 + 8) / 2\).
- a: The average linkage distance.
  Here: 7.
- all: One list of cross distances, three ways to boil it down to one number.
  Here: 6, 8 and 7.
:::

Back to our five messages, with single linkage. From \(\{b, c\}\) to \(\{d, e\}\) the closest pair is \(c\) and \(d\), 3 apart, while \(a\) is 6 from its nearest. So round three glues the two pairs, and round four lets \(a\) in at 6.

| round | glued | single | average | max |
|---|---|---|---|---|
| 1 | \(\{b\}, \{c\}\) | 2 | 2 | 2 |
| 2 | \(\{d\}, \{e\}\) | 2 | 2 | 2 |
| 3 | \(\{b, c\}, \{d, e\}\) | 3 | 5 | 7 |
| 4 | \(\{a\}, \{b, c, d, e\}\) | 6 | 9.5 | 13 |

Here all three linkages happen to glue in the same order, only at different heights. Draw each glue as a fork at the height where it happened, and you have a **dendrogram**, Greek for “tree drawing”.

[[diagram:dendrogram]]

A tree isn’t a partition yet. To get one you need a **stopping rule**, and there are three common ones.

- **Fixed number of clusters:** stop when \(k\) are left. With \(k = 2\) you get \(\{a\}\) and \(\{b, c, d, e\}\).
- **Distance upper bound:** fix \(r > 0\) and stop when every distance between clusters is larger than \(r\). With single linkage and \(r = 2.5\): \(\{a\}, \{b, c\}, \{d, e\}\).
- **Scaled distance upper bound:** the same, with \(r = f \max\{ d(x, y) : x, y \in \mathcal X \}\), a fixed fraction \(f\), with \(0 < f < 1\), of the largest distance in the data. With \(f = 0.4\), the largest distance is 13, so \(r = 5.2\), and \(a\) is left out.

Now we can catch the third engineer. He ran max linkage down to two groups on the twelve messages. That input is full of ties, and breaking them in list order, he got eight messages against four. Here is his split, with a letter for each group:

```
payment 2:    A    A    A    A    B    B
payment 0:    A    A    A    A    B    B
link share:   0    1    2    3    4    5
```

The first engineer had run single linkage: each row is a chain of steps of 1, so it glues both rows completely before it ever jumps the gap of 2.

::: pencil
Five messages sit on one score at 0, 1, 3, 7 and 12. Run single linkage until two groups are left. Then start over with max linkage.

:::: answer Check your answer
Single linkage glues 0 and 1, then 3 (it is 2 from its nearest), then 7 (4 away, while 12 is 5 from 7). Result: \(\{0, 1, 3, 7\}\) and \(\{12\}\).

Max linkage glues 0 and 1, then 3 (its farthest member is 3 away). Now 7 would be 7 away from \(\{0, 1, 3\}\), measured from 0, but only 5 from 12. Result: \(\{0, 1, 3\}\) and \(\{7, 12\}\).

Same five messages, same \(k\). Single linkage follows the steps one after another. Max linkage looks at the whole width of a group before letting anyone in.
::::
:::

And that’s single linkage’s character. It takes the short steps first, so one chain of small steps can hold two far ends together. If you cut its tree into \(k\) groups, you undo the \(k - 1\) longest steps it took.

::: fold Single linkage is a famous algorithm wearing a hat
Draw every message as a dot, connect every pair, and write the distance on each line. A **spanning tree** is a set of \(m - 1\) of those lines that connects all \(m\) dots without a loop, and a **minimum spanning tree** has the smallest total length. **Kruskal’s algorithm** builds one: go through the lines from shortest to longest, and keep a line whenever its ends aren’t connected yet.

**Proposition (single linkage is Kruskal’s algorithm).** Run single linkage to the end, and for each merge of \(P\) and \(Q\) record a closest pair \(\{x, y\}\), \(x \in P\), \(y \in Q\). The recorded edges are exactly the edges Kruskal’s algorithm keeps (with ties broken the same way), so they form a minimum spanning tree.

So cutting the single linkage tree into \(k\) groups is the same as deleting the \(k - 1\) longest edges of a minimum spanning tree. The proof is next.
:::

::: fold The proof, by induction on the rounds
*Proof.* We show that after every round, the clusters are exactly the connected pieces of the edges recorded so far, and that each round records the edge Kruskal would keep next.

::: steps
At the start no edge is recorded, and every cluster is a single message: the pieces are the single dots.

Why: nothing has happened yet.

Suppose that before some round, the clusters are the connected pieces of the recorded edges. Then the edges Kruskal may still keep are exactly those whose ends are in different clusters.

Why: an edge inside one piece would close a loop, and an edge between two pieces would not.

Single linkage takes the two clusters with the smallest \(\Delta_{\text{single}}(P, Q)\), so it records the shortest edge whose ends lie in different pieces.

Why: \(\Delta_{\text{single}}\) is the smallest cross distance. This is Kruskal’s next edge.

Merging \(P\) and \(Q\) joins their two pieces with that edge, so after the round the clusters are again the connected pieces.

Why: one new edge between two pieces makes them one piece and changes nothing else.
:::

After \(m - 1\) rounds, the recorded edges are Kruskal’s. That Kruskal’s algorithm returns a minimum spanning tree is a standard fact from any algorithms course, proved by an exchange argument. \(\blacksquare\)
:::

::: fold The pseudocode, what it costs, and building it yourself
```
Linkage(X, d, Δ, stop):
  clusters ← [{x} for x in X]
  dendrogram ← empty list
  while |clusters| > 1:
    if stop is "k clusters" and |clusters| = k: break
    (P, Q) ← the pair of clusters with smallest Δ(P, Q)
    if stop is "bound r" and Δ(P, Q) > r: break
    append (Δ(P, Q), P, Q) to dendrogram
    replace P and Q in clusters by P ∪ Q
  return clusters, dendrogram
```

Computing every \(\Delta\) from scratch in every round is wasteful. Keep an \(m \times m\) table of current cluster distances instead. Finding its smallest entry costs \(O(m^2)\). After merging \(P\) and \(Q\), the distance from the new cluster to any other cluster \(E\) follows from the old ones in \(O(1)\): the smaller of the two for single linkage, the larger for max linkage, and \((|P| \Delta(P, E) + |Q| \Delta(Q, E))/(|P| + |Q|)\) for average linkage. There are at most \(m - 1\) rounds, so linkage takes \(O(m^3)\) time and \(O(m^2)\) space, after \(O(m^2 n)\) to compute the distances of \(m\) messages with \(n\) scores each. Single linkage alone does better: Prim’s algorithm, which grows one tree outward by always adding the shortest edge that goes out of it, finds a minimum spanning tree of a complete graph in \(O(m^2)\), and by the proposition that is the whole dendrogram.

Now build it. Write `linkage(points, how, k, r)`, with `how` one of `"single"`, `"average"`, `"max"`. Return the clusters (each a sorted list of indices, the list sorted) and the list of merges `(distance, P, Q)`. Break ties toward the pair that appears first in your list.

```python
import math

P = [(x, 0) for x in range(6)] + [(x, 2) for x in range(6)]
line = [(0,), (6,), (8,), (11,), (13,)]

def linkage(points, how, k=None, r=None): ...

if __name__ == "__main__":
    rows = [list(range(6)), list(range(6, 12))]
    assert linkage(P, "single", k=2)[0] == rows
    groups, merges = linkage(line, "single")
    assert [v for v, A, B in merges] == [2, 2, 3, 6]
    groups, merges = linkage(line, "average")
    assert [v for v, A, B in merges] == [2, 2, 5, 9.5]
    groups, merges = linkage(line, "max")
    assert [v for v, A, B in merges] == [2, 2, 7, 13]
    three = [[0], [1, 2], [3, 4]]
    assert linkage(line, "single", r=2.5)[0] == three
```

Then check the proposition: for many random sets of 9 points in a square, the merge distances of single linkage should add up to the length of the minimum spanning tree that Prim’s algorithm finds.
:::

::: fold One solution, with the check against Prim
```python
import math
import random

def linkage(points, how, k=None, r=None):
    d = [[math.dist(p, q) for q in points] for p in points]
    join = {"single": min, "max": max,
            "average": lambda v: sum(v) / len(v)}[how]
    groups = [[i] for i in range(len(points))]
    merges = []
    while len(groups) > 1 and len(groups) != k:
        def apart(i, j):
            return join([d[a][b] for a in groups[i]
                         for b in groups[j]])
        best, i, j = min((apart(i, j), i, j)
                         for i in range(len(groups))
                         for j in range(i + 1, len(groups)))
        if r is not None and best > r:
            break
        merges.append((best, groups[i], groups[j]))
        groups[i] = sorted(groups[i] + groups.pop(j))
    return groups, merges

def prim(points):
    far = {i: math.dist(points[0], p)
           for i, p in enumerate(points) if i}
    total = 0.0
    while far:
        i = min(far, key=far.get)
        total += far.pop(i)
        for j in far:
            far[j] = min(far[j], math.dist(points[i], points[j]))
    return total

rng = random.Random(0)
ok = True
for _ in range(200):
    pts = [(rng.random(), rng.random()) for _ in range(9)]
    merges = linkage(pts, "single")[1]
    ok = ok and math.isclose(sum(v for v, A, B in merges),
                             prim(pts))
print(ok)
```

It prints

```
True
```
:::

## Watch a chain at work

Here’s a fresh day of mail: about a hundred messages on the two scores. Behind the scenes they come from four kinds (newsletters, invoices, scams, personal mail), plus a few odd invoices that look half like scams. You don’t see the kinds unless you ask to peek. Make your prediction, then play: change the linkage, change \(k\), and try the twelve messages too.

[[lab]]

## Give every grouping a price

Linkage gives you groups, but no number that says whether one grouping is better than another. So let’s make one up, and be honest that we made it up.

To name what we’re pricing: a **clustering** is what every engineer handed you.

**Definition (clustering).** A **clustering** of \(\mathcal X\) is a partition \(C = (C_1, \dots, C_k)\): sets whose union is \(\mathcal X\), with \(C_i \cap C_j = \emptyset\) for all \(i \ne j\).

In words, **every message lands in exactly one group**, and each \(C_i\) is called a **cluster**.

Now give every group a **center**, a point that stands for it, and charge each message the *square* of its distance to its group’s center. A message 1.5 away pays 2.25, one that is 2.5 away pays 6.25. For the bottom row, put the center in the middle, at \((2.5, 0)\). The six messages pay 6.25, 2.25, 0.25, 0.25, 2.25 and 6.25, which makes 17.5.

The top row is the same, so the first engineer’s rows cost 35. The second engineer’s halves cost 10 each, 20 in total. At this price, she wins.

This price is the **k-means cost**. There’s a nice way to see it, as compression. Send, instead of each message’s two scores, just the number of its group, and let the receiver put the message at that group’s center. The k-means cost is the total squared error of that shortcut.

So now “which grouping is better?” has an answer. Notice the price of getting it: **you** chose the charge. There’s a second price too. Finding the grouping with the smallest k-means cost is NP-hard (lesson 8), and even getting within some constant factor of it is NP-hard. In practice, “k-means” usually means a quick algorithm that *tries* to lower this cost.

::: fold The cost’s relatives: k-medoids, k-median, and one with no center at all
Change where the centers may sit, or what a message pays, and you get other costs.

- **k-medoids:** the same formula, but every center has to be one of the messages: \(\mu_i \in \mathcal X\).
- **k-median:** centers among the messages, and a message pays its distance, not the square. Choosing where to put three coffee machines among the desks, so that the total walk to the nearest one is smallest, is a k-median problem.
- **Center-based** costs in general: pick any increasing function \(f : \mathbb R_+ \to \mathbb R_+\) and charge \(G_f = \min_{\mu_1, \dots, \mu_k \in \mathcal X'} \sum_{i=1}^k \sum_{x \in C_i} f(d(x, \mu_i))\), where \(\mathcal X'\) is either \(\mathcal X\) or a larger space. With \(f(u) = u^2\) and centers anywhere you get k-means. With \(f(u) = u\) and centers among the messages, k-median. Such a cost is decided by \(k\) centers, and every message goes to its closest one.

Not every cost has centers. The **sum of in-cluster distances** adds up how far apart the members of each group are:

\[ G_{\text{SOD}}(C_1, \dots, C_k) = \sum_{i=1}^k \sum_{x, y \in C_i} d(x, y). \]
Tip: In each group, add up the distance from every member to every other one, so each pair counts twice, then add the groups' totals. A small number means tight groups.
Formal: Ordered pairs, so each distance is counted twice.

The pairs are ordered, so each pair of messages is counted twice (and \(x = y\) adds 0). A group at 0, 6 and 8 costs \(2 \times (6 + 8 + 2) = 32\):

```python
from itertools import permutations

C1 = [0, 6, 8]
print(sum(abs(x - y) for x, y in permutations(C1, 2)))
```

It prints

```
32
```

For most of these, don’t expect a fast method that always finds the minimum, and for some not even one that always gets close. (That is NP-hardness again, stated here without proof.)
:::

## The best center is the average

For a fixed group, where should the center go? Try the bottom row. At its average \((2.5, 0)\) the group pays 17.5. Slide the center 1.5 to the left, to \((1, 0)\), and the bill is 31. The extra is 13.5, which is \(6 \times 1.5^2\): six messages, each charged the square of how far the center moved. That is not a coincidence.

**Proposition (the mean minimizes the squared spread).** Let \(C\) be a finite set of points in \(\mathbb R^n\), and let \(\bar x = \frac{1}{|C|} \sum_{x \in C} x\) be its mean. Then for every \(\mu \in \mathbb R^n\):

::: formula
\[ \part{left}{\sum_{x \in C} \|x - \mu\|^2} = \part{mean}{\sum_{x \in C} \|x - \bar x\|^2} + \part{pen}{\part{size}{|C|} \, \part{moved}{\|\bar x - \mu\|^2}} \]

```python
row = [(x, 0) for x in range(6)]

def sq(p, q):
    return (p[0] - q[0])**2 + (p[1] - q[1])**2

def spread(C, mu):
    return sum(sq(x, mu) for x in C)

x_bar = [sum(v) / len(row) for v in zip(*row)]
mu = (1, 0)
print(<<left|spread(row, mu)>>)
print(<<mean|spread(row, x_bar)>>)
print(<<pen|<<size|len(row)>> * <<moved|sq(x_bar, mu)>>>>)
```

```text
31
17.5
13.5
```

- left: The bill with the center at \(\mu\), anywhere you like. \(\|x - \mu\|^2\) is a squared straight-line distance.
  Here: \(\mu = (1, 0)\), and the bill is 31.
- mean: The bill with the center at the mean \(\bar x\) (“x bar”), the ordinary average point. It doesn’t depend on \(\mu\) at all.
  Here: \(\bar x = (2.5, 0)\), bill 17.5.
- moved: How far \(\mu\) is from the mean, squared.
  Here: \(1.5^2 = 2.25\).
- size: The number of points in \(C\).
  Here: 6.
- pen: The penalty for leaving the mean: that squared distance, paid once by every point.
  Here: \(6 \times 2.25 = 13.5\).
- all: Bill anywhere = bill at the mean + penalty for moving.
  Here: \(31 = 17.5 + 13.5\).
:::

The penalty is never negative, and it is zero only when \(\mu = \bar x\). So the mean is the one best center.

Now the price can be written down properly. It lets each center sit anywhere in a space \(\mathcal X'\) (for us, any pair of numbers) and takes the best places:

::: formula
\[ \part{cost}{G_{k\text{-means}}(C_1, \dots, C_k)} = \part{min}{\min_{\mu_1, \dots, \mu_k \in \mathcal X'}} \part{clusters}{\sum_{i=1}^{k}} \part{members}{\sum_{x \in C_i}} \part{sq}{d(x, \mu_i)^2} \]

```python
P = [(x, 0) for x in range(6)] + [(x, 2) for x in range(6)]

def middle(C):
    return [sum(v) / len(C) for v in zip(*C)]

def sq(p, q):
    return (p[0] - q[0])**2 + (p[1] - q[1])**2

def cost(clusters):
    <<min|centers = [middle(C) for C in clusters]>>
    pairs = zip(clusters, centers)
    return <<clusters|sum(<<members|sum(<<sq|sq(x, mu)>> for x in C)>>
               for C, mu in pairs)>>

rows = [P[:6], P[6:]]
halves = [[p for p in P if p[0] < 3], [p for p in P if p[0] >= 3]]
<<cost|print(cost(rows), cost(halves))>>
```

```text
35.0 20.0
```

- sq: One message \(x\) pays the squared distance to the center \(\mu_i\) (the Greek letter mu) of its group.
  Here: message 1 pays \(2.5^2 = 6.25\) to a center at \((2.5, 0)\).
- members: Add that up over the messages of one cluster \(C_i\).
  Here: the bottom row pays 17.5.
- clusters: Add up all \(k\) clusters.
  Here: two rows, 35.
- min: Among all places the \(k\) centers could go, take the cheapest. The code doesn’t search: it puts each center at the mean of its group, the winner we just proved.
  Here: \((2.5, 0)\) and \((2.5, 2)\).
- cost: The result is a property of the grouping alone.
  Here: 35 for the rows, 20 for the halves.
- all: The total squared distance from each message to its group’s center, with the centers placed as well as possible.
:::

And the best places are the means \(\mu(C_i)\) of the clusters, so the k-means cost of a grouping is \(\sum_{i=1}^k \sum_{x \in C_i} \|x - \mu(C_i)\|^2\).

::: fold The proof, which is one expanded square
*Proof.* The trick is to walk from \(x\) to \(\mu\) by way of the mean.

::: steps
Write \(x - \mu = (x - \bar x) + (\bar x - \mu)\) and expand the square: \(\|x - \mu\|^2 = \|x - \bar x\|^2 + 2 \langle x - \bar x,\ \bar x - \mu \rangle + \|\bar x - \mu\|^2\).

Why: \(\|u + v\|^2 = \|u\|^2 + 2\langle u, v \rangle + \|v\|^2\), where \(\langle u, v \rangle\) is the inner product (lesson 9a).

Add this over all \(x \in C\). The first terms give the spread around the mean, and the last one, which doesn’t depend on \(x\), is added \(|C|\) times.

Why: that is everything on the right side of the claim. Only the middle terms are left.

The middle terms add up to \(2 \langle \sum_{x \in C}(x - \bar x),\ \bar x - \mu \rangle\).

Why: \(\bar x - \mu\) is the same for every \(x\), and the inner product is linear in its first argument.

And \(\sum_{x \in C} (x - \bar x) = \sum_{x \in C} x - |C| \bar x = 0\), so the middle vanishes.

Why: that is the definition of \(\bar x\).
:::

\(\blacksquare\)
:::

## Two steps, over and over

Now you have two easy questions. Given the centers, which group is cheapest for each message? The nearest center’s. Given the groups, where is each center cheapest? At the mean. So do one, then the other, until nothing changes:

1. **Assignment step:** every message joins its nearest center.
2. **Update step:** every center moves to the mean of its messages.

This is the **k-means algorithm**, also called **Lloyd’s algorithm** for Stuart Lloyd, who came up with it in 1957. If two centers are exactly as near, our rule sends the message to the one with the smaller number. A group can come out empty. It has no mean, so its center stays where it was, and you can finish with fewer than \(k\) groups. It’s rare, but it happens.

Run it on the twelve messages with \(k = 2\), starting the two centers on messages 1 and 2. Watch two numbers: the **assignment cost**, right after the messages have chosen (old centers), and \(G\), right after the centers have moved.

| iteration | group 1 | cost after assign | centers | \(G\) |
|---|---|---|---|---|
| 1 | 0 | 84 | 0 and 3 | 32 |
| 2 | 0, 1 | 26 | 0.5, 3.5 | 23 |
| 3 | 0, 1, 2 | 23 | 1 and 4 | 20 |
| 4 | same | 20 | stay | stop |

The group and center columns give link shares. After the first move, both centers sit at payment score 1.

84, 32, 26, 23, 23, 20, 20. Down or level, never up, and it lands on the halves at 20, the best possible.

Now start on messages 1 and 7 instead. Each row joins the center in its own row, the centers slide to the row means, and nothing ever changes again. The run stops at cost 35 and has no idea that 20 exists.

[[diagram:zigzag]]

::: pencil
Look at iteration 3 again. The two messages with link share 2 are exactly as far from \((0.5, 1)\) as from \((3.5, 1)\). What happens if a tied message stays in the group it was already in?

:::: answer Check your answer
They stay in group 2, where iteration 2 left them. Nothing moves, so the run stops right there, at cost 23. That is also a place where neither step changes anything. A tie rule, of all things, decided whether you got 23 or 20.
::::
:::

Why can’t the number ever go up? Because each step is a choice that could have been “change nothing”. Messages only move to a center that is no farther away, and centers only move to a spot that is no more expensive. In the table: 32, then 26, then 23.

Here is the exact claim. Write \(C^{(t)}\) for the groups after the assignment step of iteration \(t\), with the little \((t)\) as a time stamp, and \(\mu_i^{(t-1)}\) for the centers that iteration starts with. From the second iteration on, those are the means of \(C^{(t-1)}\) (or, for an empty group, whatever center it kept).

**Proposition (k-means never increases its cost).** With \(G\) the k-means cost of a grouping,

::: formula
\[ \part{new}{G(C^{(t)})} \le \part{mid}{\sum_{i=1}^k \sum_{x \in C_i^{(t)}} \|x - \mu_i^{(t-1)}\|^2} \le \part{old}{G(C^{(t-1)})} \]

```python
P = [(x, 0) for x in range(6)] + [(x, 2) for x in range(6)]

def sq(p, q):
    return (p[0] - q[0])**2 + (p[1] - q[1])**2

def mean(C):
    return [sum(v) / len(C) for v in zip(*C)]

def G(groups):
    return sum(sq(x, mean(C)) for C in groups for x in C)

def nearest(x, centers):
    return min((0, 1), key=lambda j: sq(x, centers[j]))

before = [[x for x in P if x[0] < 1], [x for x in P if x[0] >= 1]]
centers = [mean(C) for C in before]
after = [[x for x in P if nearest(x, centers) == i]
         for i in (0, 1)]
middle = <<mid|sum(sq(x, mu)
             for C, mu in zip(after, centers) for x in C)>>
print(<<new|G(after)>>, middle, <<old|G(before)>>)
```

```text
23.0 26.0 32.0
```

- old: The cost where iteration \(t\) starts.
  Here: the start of iteration 2 in the table, 32.
- mid: The assignment cost: the new groups, still measured from the old centers.
  Here: 26.
- new: The cost of the new groups, each measured from its own new mean.
  Here: 23.
- all: Choosing can’t cost more than not choosing, and moving the centers can’t cost more than leaving them.
  Here: \(23 \le 26 \le 32\).
:::

::: fold The proof, both inequalities in full
*Proof.* One inequality for each step of the algorithm.

::: steps
The left one is about the update. \(G(C^{(t)})\) is the smallest value, over all choices of \(k\) centers, of \(\sum_i \sum_{x \in C_i^{(t)}} \|x - \mu_i\|^2\), and the old centers are one possible choice.

Why: a minimum is at most the value at any particular choice. By the previous proposition it is reached at the means, exactly where the update step puts the centers.

The right one is about the assignment. Each message \(x\) pays \(\|x - \mu_{j}^{(t-1)}\|^2\) for the group \(j\) it now joins, and that is at most \(\|x - \mu_i^{(t-1)}\|^2\) for the group \(i\) that held it before.

Why: it picked the nearest old center.

Adding these over all messages, \(\sum_i \sum_{x \in C_i^{(t)}} \|x - \mu_i^{(t-1)}\|^2 \le \sum_i \sum_{x \in C_i^{(t-1)}} \|x - \mu_i^{(t-1)}\|^2\).

Why: both sides add one term per message, and each term on the left is no larger.

The right-hand side is \(G(C^{(t-1)})\).

Why: it measures the old groups from their own means. An empty old group adds nothing to either side, so whatever center it kept does no harm.
:::

\(\blacksquare\)
:::

**Does it stop?** Yes, if tied messages stay put: then a message only moves for a strictly nearer center, so every change makes \(G\) strictly smaller, no grouping can come back, and there are only finitely many groupings. With our smaller-number rule, also stop when \(G\) fails to drop strictly, and the same argument works. It says nothing useful about *how many* iterations.

**Where does it stop?** At a **fixed point**: every message is with its nearest center, and every center is the mean of its group. Neither step can improve on its own. That’s the whole guarantee.

And a fixed point can be bad. Put four messages at the corners of a rectangle \(w\) wide and \(h\) tall, much wider than tall, and start the centers on the two left corners. k-means splits it into top and bottom, cost \(w^2\), while left and right would cost \(h^2\). Stretch the rectangle and the ratio grows as large as you like. (The first problem below shows something stranger still.)

The usual cure is cheap: run it several times from different random messages and keep the cheapest result. On the twelve messages there are 132 ways to pick a first and a second starting message. From 92 of them the run ends at 20, from 28 at 23, and from 12 at 35.

::: fold The pseudocode, what it costs, and building it yourself
```
KMeans(X ⊂ R^n, k):
  choose initial centers μ_1, ..., μ_k (say, k different random messages)
  repeat until the clusters stop changing:
    assign:  for each i in [k],
             C_i ← {x ∈ X : i = argmin_j ||x − μ_j||}
    update:  for each i in [k] with C_i not empty,
             μ_i ← (1 / |C_i|) · Σ_{x ∈ C_i} x
  return C_1, ..., C_k
```

\([k]\) is the list \(\{1, \dots, k\}\), and \(\operatorname{argmin}_j \|x - \mu_j\|\) is the number \(j\) of the nearest center (ties go to the smaller \(j\)).

One assignment step computes the distance from each of \(m\) messages to each of \(k\) centers, \(n\) scores each: \(O(mkn)\) time. An update costs \(O(mn)\). Space is \(O(mn)\) for the messages and \(O(kn)\) for the centers. With \(T\) iterations and \(R\) restarts, \(O(RTmkn)\) in total.

Now build it. `kmeans(points, centers)` returns the final labels, the final centers and the list of \(G\) after each update. Break ties toward the smaller number, keep the center of an empty group, and stop when an assignment changes nothing or \(G\) fails to drop strictly. `best_of` starts from `k` different random messages `restarts` times and returns the lowest final cost with its labels.

```python
import random

P = [(x, 0) for x in range(6)] + [(x, 2) for x in range(6)]

def kmeans(points, centers): ...
def best_of(points, k, restarts, rng): ...

if __name__ == "__main__":
    lab, mu, log = kmeans(P, [(0, 0), (1, 0)])
    assert log == [32, 23, 20]
    lab, mu, log = kmeans(P, [(0, 0), (0, 2)])
    assert log == [35] and lab == [0] * 6 + [1] * 6
    cost, lab = best_of(P, 2, 20, random.Random(0))
    assert cost == 20
```

Then add an assertion inside `kmeans` that checks both inequalities of the proposition at every iteration, and run it on many random point sets. It should never fire.
:::

::: fold One solution, with both inequalities asserted
```python
import random

def sq(p, q):
    return sum((a - b)**2 for a, b in zip(p, q))

def cost(points, lab, mu):
    return sum(sq(p, mu[j]) for p, j in zip(points, lab))

def kmeans(points, centers):
    mu, lab, log = list(centers), None, []
    while True:
        new = [min(range(len(mu)), key=lambda j: sq(p, mu[j]))
               for p in points]
        if new == lab:
            return lab, mu, log
        middle = cost(points, new, mu)
        assert not log or middle <= log[-1] + 1e-9
        lab = new
        for i in range(len(mu)):
            C = [p for p, j in zip(points, lab) if j == i]
            if C:
                mu[i] = tuple(sum(v) / len(C) for v in zip(*C))
        g = cost(points, lab, mu)
        assert g <= middle + 1e-9
        log.append(g)
        if len(log) > 1 and g >= log[-2]:
            return lab, mu, log

def best_of(points, k, restarts, rng):
    runs = [kmeans(points, rng.sample(points, k))
            for _ in range(restarts)]
    lab, mu, log = min(runs, key=lambda run: run[2][-1])
    return log[-1], lab

rng = random.Random(0)
for _ in range(1000):
    pts = [(rng.random(), rng.random()) for _ in range(15)]
    kmeans(pts, rng.sample(pts, 3))
print("both inequalities held on 1,000 point sets")

P = [(x, 0) for x in range(6)] + [(x, 2) for x in range(6)]
print(best_of(P, 2, 20, random.Random(0))[0])
line = [(x,) for x in (3, 26, 4, 25, 13, 15, 14)]
used = set(kmeans(line, line[:4])[0])
print(len(used), "groups from 4 centers")
```

It prints

```
both inequalities held on 1,000 point sets
20.0
3 groups from 4 centers
```

:::

## Chains against price tags

Two of your methods have now met, and they don’t get along.

::: talk
**Single Linkage:** I glue the closest pairs first, always. Give me a chain and I follow it to the end.

**k-means:** So one thread of odd messages, and two of your piles become one.

**Single Linkage:** If they really are one long strand, that’s the right pile. You’d chop it in the middle, between two messages that are nearly twins.

**k-means:** I might. My piles sit tight around a center, and I can tell you the price.

**Single Linkage:** A price that likes round piles. A long thin one is expensive, so you break it up.

**k-means:** Guilty. And what do your piles cost?

**Single Linkage:** I don’t deal in your costs. Ask for \(k\) piles, and nobody can keep the closest two piles further apart than I do.
:::

Both are telling the truth. Each one is good at exactly the thing it was built to care about.

## Could one method be right for everyone?

So stop comparing methods, and ask what *every* sensible method should do. Think of a method as a **clustering function** \(F\): you give it any finite set \(\mathcal X\) with a **dissimilarity** \(d\), and it hands back a partition \(F(\mathcal X, d)\). A dissimilarity is a distance function with one extra rule: \(d(x, y) > 0\) whenever \(x \ne y\). Now here are three requests that a manager would sign without blinking.

**Scale invariance: the units don’t matter.** Tenths or hundredths, the twelve messages are the same twelve messages. Exactly: \(F(\mathcal X, \alpha d) = F(\mathcal X, d)\) for every \(\mathcal X\), every \(d\) and every \(\alpha > 0\), where \(\alpha d\) is every dissimilarity multiplied by \(\alpha\).

**Richness: the data decides.** Any grouping at all can come out, if the distances call for it. Exactly: for every finite \(\mathcal X\) and every partition \(C\) of it into non-empty sets, some \(d\) has \(F(\mathcal X, d) = C\).

**Consistency: more of the same evidence gives the same answer.** Take the groups that \(F\) found, then move members of a group closer together, or leave them, and move members of different groups further apart, or leave them. The groups must not change. (Found the two rows? Then moving them from 2 apart to 4 apart must not change them.) Exactly: let \(d'(x, y) \le d(x, y)\) for every pair in the same cluster of \(F(\mathcal X, d)\), and \(d'(x, y) \ge d(x, y)\) for every pair in different clusters. Then \(F(\mathcal X, d') = F(\mathcal X, d)\). Such a \(d'\) is called a **consistent change** of \(d\).

::: guess
Three requests, each of which sounds like something nobody would refuse. Is there a clustering function that grants all three?

- Yes, linkage with a clever stopping rule: You can get any two that way, on three messages or more. The third keeps slipping out.
- Yes, but it would be far too slow to compute: Speed isn’t the trouble. The answer is the same if you let it run forever.
+ No, none at all: Right. And the reason fits in one picture.

---

It has a name: Kleinberg’s impossibility theorem.
:::

**Theorem (no clustering function has all three).** There is no clustering function \(F\) that satisfies scale invariance, richness and consistency.

Here is why, in one picture. Read \(F(d)\) as short for \(F(\mathcal X, d)\).

[[diagram:impossibility]]

Richness hands you a first set of distances, \(d_1\), where every message ends up alone, and a second, \(d_2\), where something else happens. Now blow up the second one, like zooming a map, until every pair is at least as far apart as in the first: that’s \(d_3 = \alpha d_2\). Look at it from both sides. It is the second set in other units, so scale invariance says the method still does the something else. It is also the first set with pairs pushed apart or left alone, and in the first set no two messages shared a group, so every one of those pushes is between different groups. Consistency says everyone stays alone. Same distances, two answers.

::: fold The full proof, and a real method caught in the act
*Proof.* Suppose \(F\) has all three. Pick a finite \(\mathcal X\) with at least two elements, so that it has at least two partitions: everything alone, and everything together.

::: steps
Richness gives a \(d_1\) with \(F(\mathcal X, d_1) = \{\{x\} : x \in \mathcal X\}\), every message alone, and a \(d_2\) with \(F(\mathcal X, d_2) \ne F(\mathcal X, d_1)\).

Why: ask for the all-alone partition, then for any other one.

Let \(\alpha = \max_{x \ne y} d_1(x, y) / d_2(x, y)\) and \(d_3 = \alpha d_2\). Then \(\alpha\) exists and is positive, and \(d_3(x, y) \ge d_1(x, y)\) for every pair.

Why: \(\mathcal X\) is finite and dissimilarities between distinct elements are positive (this is where that rule is needed). For each pair, \(\alpha\) is at least that pair’s ratio. For \(x = y\) both sides are 0.

\(F(\mathcal X, d_3) = F(\mathcal X, d_2)\).

Why: scale invariance.

\(d_3\) is a consistent change of \(d_1\), so \(F(\mathcal X, d_3) = F(\mathcal X, d_1)\).

Why: under \(F(\mathcal X, d_1)\) no two distinct messages share a cluster, so the only demand is that no pair came closer, which step 2 gave us. Then consistency.

So \(F(\mathcal X, d_2) = F(\mathcal X, d_3) = F(\mathcal X, d_1)\), although \(d_2\) was chosen to give something else.

Why: the last two steps. No such \(F\) exists.
:::

\(\blacksquare\)

The one formula in there, read slowly:

::: formula
\[ \part{alpha}{\alpha} = \part{max}{\max_{x \ne y}} \part{ratio}{\frac{\part{one}{d_1(x, y)}}{\part{two}{d_2(x, y)}}} \]

```python
d1 = {"ab": 2.0, "bc": 2.0, "ac": 2.0}
d2 = {"ab": 1.0, "bc": 1.6, "ac": 2.6}
alpha = <<max|max(<<ratio|<<one|d1[p]>> / <<two|d2[p]>>>> for p in d1)>>
d3 = {p: <<alpha|alpha>> * d2[p] for p in d2}
print(alpha, all(d3[p] >= d1[p] for p in d1))
```

```text
2.0 True
```

- one: The distance between two messages under \(d_1\).
  Here: 2 for every pair.
- two: The distance of the same pair under \(d_2\).
  Here: for \(a, b\) it is 1.
- ratio: How many times \(d_2\) would have to be stretched for this pair to catch up with \(d_1\).
  Here: \(2/1 = 2\), \(2/1.6 = 1.25\), \(2/2.6 \approx 0.77\).
- max: Take the neediest pair. A pair of a message with itself is left out, since that would divide by zero.
  Here: 2.
- alpha: Stretch everything by this factor, and no pair is left closer than under \(d_1\).
  Here: \(d_3\) puts the pairs at 2, 3.2 and 5.2.
- all: The smallest zoom that pushes every pair at least as far apart as before.
  Here: 2.
:::

Now run the proof against a real method. Take single linkage with a scaled bound, \(f = 0.5\): merge while the closest clusters are at most half the largest distance apart. Under \(d_1\) all three pairs are at 2, the bound is 1, nothing merges. Under \(d_2\) the bound is 1.3, so \(a\) and \(b\) merge.

```python
from itertools import combinations

def F(d, frac=0.5):
    r, C = frac * max(d.values()), [{x} for x in "abc"]
    while True:
        D = {(i, j): min(d["".join(sorted(x + y))]
                         for x in C[i] for y in C[j])
             for i, j in combinations(range(len(C)), 2)}
        if not D or min(D.values()) > r:
            return sorted("".join(sorted(c)) for c in C)
        i, j = min(D, key=D.get)
        C[i] |= C.pop(j)

d1 = {"ab": 2.0, "bc": 2.0, "ac": 2.0}
d2 = {"ab": 1.0, "bc": 1.6, "ac": 2.6}
d3 = {"ab": 2.0, "bc": 3.2, "ac": 5.2}
print(F(d1), F(d2), F(d3))
```

It prints

```
['a', 'b', 'c'] ['ab', 'c'] ['ab', 'c']
```

This method is scale invariant, and indeed \(d_3\) gives what \(d_2\) gave. But \(d_3\) is a consistent change of \(d_1\), and the answer changed. Consistency is what gave way: stretching the largest distance raised the bound, and that merged a pair that hadn’t moved at all.
:::

No single request is the villain. On sets of three messages or more, you can have any two of them, even with plain single linkage, by picking the right one of its three stopping rules. (On a set of two, scale invariance and richness already clash by themselves.) The third problem below asks you which rule gives which pair.

::: fold Who keeps what, and two ways out
One fact about costs, stated without proof. With two groups or more, and enough messages, a method that picks its centers among the messages and minimizes what they pay (the distance, as in k-median, or its square, as in k-medoids) fails consistency on some inputs. Minimizing the sum of in-cluster distances over a fixed number of groups keeps it.

The theorem is about three exact properties, so loosening one opens a door.

- A method that takes \(k\) as an input can never produce another number of groups, so plain richness is too much to ask. The natural replacement is **\(k\)-richness**: every partition into exactly \(k\) non-empty sets can come out. Scale invariance, \(k\)-richness and consistency can all hold at once.
- Or relax consistency. Call two clusterings **compatible** if, for any cluster of one and any cluster of the other, one sits inside the other or they share nothing. Two cuts of one dendrogram are like that. **Refinement consistency** asks only that after a consistent change the new clustering be compatible with the old.

On three messages or more, single linkage with the scaled bound has refinement consistency, scale invariance and richness. Why the first: its groups are the pieces connected by edges no longer than the bound. After a consistent change, edges inside old groups are no longer than before, and edges between them no shorter. If the bound didn’t go down, every old group is still connected, so old groups can only be glued together. If it went down, no edge between old groups is under it, so old groups can only split.
:::

So no clustering function is the right one for every job. Each gives up something that sounds desirable. It’s lesson 5’s No-Free-Lunch theorem in another coat: there, a learner had to bring prior knowledge as a hypothesis class. Here, whoever asks for groups has to say which properties, or which cost, they want.

So before picking an algorithm, you’d better ask the manager what she wants.

::: /guess

## Fix the bug

Instead of three plots, you bring her a question: what do the desks actually need? After some argument, the answer comes back in three lines.

1. Exactly four groups, one per desk.
2. No dependence on units: the scores are about to be rescaled, and nobody wants the desks reshuffled by that.
3. Tight groups. The desks pay for spread, so what’s judged is the total k-means cost: at most 5% above the cheapest four groups that the audit team found on each batch in a very long search. (That search takes all night, and the mail can’t wait.) If your method keeps a log of the cost, show it.

The lab runs your setting on five fresh batches and checks every line on every batch. Before anything is signed, it also has to hold on all thirty batches in the pool.

[[lab-act2]]

So what was kept, and what was only measured? Line 2 is a theorem when k-means starts on messages: multiply every score by 10, start on the *same messages*, and every distance is 10 times bigger, so every nearest center is the same, every mean is 10 times bigger too, and the run makes the same assignments, step by step. Line 1 has a catch: you asked for \(k = 4\), but a group can run empty on the way and leave you three. Line 3 is no theorem at all. Each run only goes down, and restarts keep the cheapest, which on this mail lands under the ceiling on all thirty batches with three runs or more. On other mail it might not, as the stretched rectangle shows. Average linkage never looks at the cost, so nothing holds it there, and it went over on 5 of the 30.

And nobody asked whether the four groups are the four kinds. Without labels nothing could promise that. Low cost isn’t even the same as groups a person would draw: on your twelve messages the cheapest split cuts both rows in half.

## Recap and the next bug

::: recap
- A clustering puts every message into exactly one group. With no labels, nothing scores it until you choose what to care about.
- Linkage merges the closest clusters, and a stopping rule turns the tree into groups. Single linkage takes the short steps first, so it follows chains.
- The k-means cost charges squared distance to the group’s mean. Minimizing it is NP-hard. The k-means algorithm never raises it, and stops at a fixed point that may be far from the best.
- No clustering function is scale invariant, rich and consistent at once. Choose the method from what the task needs.
:::

The desks are happy for a week. Then the data team, eager to help, swaps your two scores for something richer: for every message, the count of every word in a 50,000-word dictionary. Every message is now a point in 50,000 dimensions. Every distance takes 25,000 times as many terms to compute, the piles come out muddy, and most of those counts are zero or say the same thing as others. Can each message be squeezed into a handful of numbers without losing what makes messages different from each other?

## Still curious? Two other ways to group

The recap is complete without these. They are two good ideas that look at the problem from somewhere else: one draws a graph and cuts it, the other borrows from information theory.

::: fold Spectral clustering, part one: cutting a graph
The k-means cost cares about one half of the engineers’ sentence: messages in a group should be close. This family cares about the other half: messages in *different* groups should be unlike.

Put the \(m\) messages \(x_1, \dots, x_m\) at the corners (vertices) of a graph, and give the edge between \(x_r\) and \(x_s\) a weight \(W_{r,s} = s(x_r, x_s)\), their similarity (a number from 0 to 1, the same both ways, large when they are alike). The weights form a symmetric matrix \(W \in \mathbb R^{m, m}\), with zeros on the diagonal. A common choice turns distances into similarities:

::: formula
\[ \part{w}{W_{r,s}} = \part{exp}{\exp} \! \left( - \frac{\part{d}{d(x_r, x_s)^2}}{\part{sig}{\sigma^2}} \right) \]

```python
import math

def weight(p, q, sigma):
    d2 = <<d|(p[0] - q[0])**2 + (p[1] - q[1])**2>>
    return <<exp|math.exp(-d2 / <<sig|sigma**2>>)>>

<<w|print(round(weight((0, 0), (1, 0), 1), 3))>>
<<w|print(round(weight((0, 0), (0, 2), 1), 3))>>
```

```text
0.368
0.018
```

- d: The squared distance between messages \(r\) and \(s\).
  Here: 1 for row neighbors, 4 straight across the gap.
- sig: \(\sigma\) (sigma) is a length scale you choose. It says what counts as near.
  Here: \(\sigma = 1\).
- exp: \(\exp(-u) = e^{-u}\) is 1 when \(u = 0\) and falls toward 0 as \(u\) grows.
  Here: \(e^{-1}\) and \(e^{-4}\).
- w: The weight of the edge.
  Here: 0.368 for row neighbors, 0.018 across the gap.
- all: Near messages get weights near 1, far ones near 0, at a pace set by \(\sigma\).
:::

Now grouping is cutting. Here is a graph of seven messages: two triangles with edges of weight 1, a weak bridge of 0.2 between them, and a straggler, vertex 6, hanging by 0.15.

[[diagram:graph-cut]]

The **cut** of a grouping adds up the weight of every edge that goes out of a cluster. **RatioCut** divides that by the cluster’s size first:

::: formula
\[ \begin{aligned} \part{cut}{\operatorname{cut}(C_1, \dots, C_k)} &= \sum_{i=1}^k \part{out}{\sum_{r \in C_i,\ s \notin C_i} W_{r,s}} \\ \part{ratio}{\operatorname{RatioCut}(C_1, \dots, C_k)} &= \sum_{i=1}^k \part{per}{\frac{1}{|C_i|}} \sum_{r \in C_i,\ s \notin C_i} W_{r,s} \end{aligned} \]

```python
W = [[0] * 7 for _ in range(7)]
for r, s, w in [(0, 1, 1), (0, 2, 1), (1, 2, 1), (3, 4, 1),
                (3, 5, 1), (4, 5, 1), (2, 3, .2), (5, 6, .15)]:
    W[r][s] = W[s][r] = w

def going_out(C):
    return <<out|sum(W[r][s]
               for r in C for s in range(7) if s not in C)>>

def costs(*groups):
    cut = <<cut|sum(going_out(C) for C in groups)>>
    ratio = <<ratio|sum(going_out(C) <<per|/ len(C)>>
                for C in groups)>>
    return round(cut, 3), round(ratio, 3)

print(costs({6}, {0, 1, 2, 3, 4, 5}))
print(costs({0, 1, 2}, {3, 4, 5, 6}))
```

```text
(0.3, 0.175)
(0.4, 0.117)
```

- out: The edges with one end \(r\) inside the cluster and the other end \(s\) outside (\(\notin\) reads “is not in”).
  Here: from \(\{6\}\), one edge of 0.15.
- cut: Add that over all clusters. Every edge between two clusters is counted from both sides, which changes no comparison.
  Here: \(0.15 + 0.15 = 0.3\) to slice off the straggler, 0.4 to cut the bridge.
- per: The new ingredient: divide by the size of the cluster.
  Here: the lone straggler pays all of its 0.15, the six others pay a sixth.
- ratio: Now small clusters are charged for being small.
  Here: 0.175 for the straggler, \(0.2/3 + 0.2/4 \approx 0.117\) for the bridge.
- all: The cut is the similarity you throw away. RatioCut is the similarity each cluster throws away per member.
:::

Look at what minimizing the plain cut (**mincut**) does: it prefers 0.3 to 0.4, so it slices off the straggler, one message against six. That is an outlier report, not a sorting into kinds, and mincut does it often, although it has one virtue: for two clusters it can be computed efficiently. RatioCut picks the bridge. A search over all 63 ways to split seven vertices in two confirms that these are the best split under each cost. The catch: minimizing RatioCut is computationally hard.
:::

::: fold Spectral clustering, part two: the Laplacian, two proofs, and the algorithm
The way around the hardness goes through a matrix. The **degree** of a vertex is the total weight of its edges: \(D_{r,r} = \sum_{s=1}^m W_{r,s}\). The **degree matrix** \(D\) carries these on its diagonal, zeros elsewhere, and the **unnormalized graph Laplacian** is \(L = D - W\). (This \(L\) is a matrix, not a risk.) Vertex 6 has one edge, so \(L_{6,6} = 0.15\) and \(L_{6,5} = -0.15\). Every row of \(L\) adds to 0.

Why this matrix? Give every vertex a number. Each edge whose two ends got different numbers is a disagreement, and it is charged its weight times the squared difference. The Laplacian computes exactly that bill.

**Proposition (the Laplacian measures disagreement along edges).** For every vector \(v \in \mathbb R^m\),

::: formula
\[ \part{quad}{v^\top L v} = \part{half}{\frac12} \sum_{r, s} \part{w}{W_{r,s}} \part{diff}{(v_r - v_s)^2} \]

```python
W = [[0] * 7 for _ in range(7)]
for r, s, w in [(0, 1, 1), (0, 2, 1), (1, 2, 1), (3, 4, 1),
                (3, 5, 1), (4, 5, 1), (2, 3, .2), (5, 6, .15)]:
    W[r][s] = W[s][r] = w
n = range(7)
L = [[(sum(W[r]) if r == s else 0) - W[r][s] for s in n]
     for r in n]

v = [1, 1, 1, 0, 0, 0, 0]
left = <<quad|sum(v[r] * L[r][s] * v[s] for r in n for s in n)>>
right = sum(<<w|W[r][s]>> * <<diff|(v[r] - v[s])**2>>
            for r in n for s in n) <<half|/ 2>>
print(round(left, 3), round(right, 3))
```

```text
0.2 0.2
```

- diff: How much the numbers at the two ends of one edge disagree. \(v_r\) is the number at vertex \(r\).
  Here: 1 on the first triangle, 0 elsewhere, so only the bridge disagrees.
- w: Weighted by how similar the two messages are.
  Here: the bridge, 0.2.
- half: The sum runs over all ordered pairs, so it meets every edge twice.
  Here: \(\frac12 (0.2 + 0.2)\).
- quad: The same bill as one matrix expression, the quadratic form of \(L\). \(v^\top\) is \(v\) written as a row.
  Here: 0.2.
- all: Small exactly when strongly joined vertices get nearly equal numbers.
:::

*Proof.* Expand the square and collect the degrees.

::: steps
\(\frac12 \sum_{r,s} W_{r,s}(v_r - v_s)^2 = \frac12 \sum_{r,s} W_{r,s} v_r^2 - \sum_{r,s} W_{r,s} v_r v_s + \frac12 \sum_{r,s} W_{r,s} v_s^2\).

Why: \((v_r - v_s)^2 = v_r^2 - 2 v_r v_s + v_s^2\).

The first sum is \(\sum_r D_{r,r} v_r^2\), and the third is the same number.

Why: in the first, sum over \(s\) first: \(\sum_s W_{r,s} = D_{r,r}\). In the third, \(r\) and \(s\) swap roles, and \(W\) is symmetric.

So the whole thing is \(\sum_r D_{r,r} v_r^2 - \sum_{r,s} v_r W_{r,s} v_s = v^\top D v - v^\top W v = v^\top L v\).

Why: the two halves make one, \(D\) is diagonal, and \(L = D - W\).
:::

\(\blacksquare\)

Two facts fall out. The right side is a sum of non-negative terms, so \(v^\top L v \ge 0\). And \(L \mathbf 1 = 0\) for the all-ones vector \(\mathbf 1\), since every row adds to 0. Recall from lesson 9b that a nonzero vector \(u\) with \(L u = \lambda u\), for some number λ, is an **eigenvector**, and that number is its **eigenvalue**: so \(\mathbf 1\) is an eigenvector with eigenvalue 0. No eigenvalue is negative, because \(0 \le u^\top L u = \lambda \|u\|^2\).

Now turn a grouping into columns of numbers, one per cluster: \(1/\sqrt{|C_j|}\) on the members of cluster \(j\) and 0 elsewhere. The bill of the first triangle’s column is 0.2 divided by 3, which is that triangle’s share of RatioCut.

**Proposition (RatioCut as a trace).** Let \(C_1, \dots, C_k\) be a clustering of the \(m\) vertices and let \(H \in \mathbb R^{m, k}\) have the entries \(H_{i,j} = \mathbb 1[i \in C_j] / \sqrt{|C_j|}\). Then the columns of \(H\) are orthonormal (each of length 1, any two with inner product 0), and \(\operatorname{RatioCut}(C_1, \dots, C_k) = \operatorname{trace}(H^\top L H)\), where the **trace** is the sum of the diagonal entries.

*Proof.* Call the columns \(h_1, \dots, h_k\).

::: steps
Each column has length 1, and two different columns have inner product 0.

Why: \(h_j\) has \(|C_j|\) entries equal to \(1/\sqrt{|C_j|}\), so \(\|h_j\|^2 = 1\). Clusters don’t overlap, so two columns are never nonzero in the same row.

\(\operatorname{trace}(H^\top L H) = \sum_{j=1}^k h_j^\top L h_j\).

Why: the diagonal entry \((j, j)\) of \(H^\top L H\) is column \(j\), times \(L\), times column \(j\).

In the identity with \(v = h_j\), an edge with both ends inside \(C_j\), or both outside, costs nothing. An ordered pair with one end in and one out has \((v_r - v_s)^2 = 1/|C_j|\).

Why: the two entries are equal in the first case, and differ by \(1/\sqrt{|C_j|}\) in the second.

So \(h_j^\top L h_j = \frac{1}{|C_j|} \sum_{r \in C_j,\ s \notin C_j} W_{r,s}\), and adding over \(j\) gives RatioCut.

Why: each edge going out of \(C_j\) appears as two ordered pairs, which cancels the \(\frac12\).
:::

\(\blacksquare\)

So minimizing RatioCut means minimizing \(\operatorname{trace}(H^\top L H)\) over matrices with orthonormal columns whose entries are either 0 or \(1/\sqrt{|C_j|}\). That last condition is what makes the search hard. The **relaxation** drops it and allows any orthonormal columns. The easier problem has a clean answer, proved later on: take the eigenvectors of \(L\) for its \(k\) smallest eigenvalues. They are numbers, not a grouping, so one more step turns each vertex’s row into a point in \(\mathbb R^k\) and lets k-means group the points.

```
UnnormalizedSpectralClustering(W ∈ R^{m,m}, k):
  L ← D − W, with D the diagonal matrix of row sums of W
  U ← the m × k matrix of eigenvectors of L
      for its k smallest eigenvalues
  v_1, ..., v_m ← the rows of U
  run k-means on v_1, ..., v_m
  return the clusters, with vertex r in the cluster of v_r
```

Why should those rows be easy to group? In the ideal case, where the clusters don’t touch and each one hangs together (is connected), they sit on one point per cluster.

**Proposition (separate pieces are free).** Suppose no edge joins two different clusters: \(W_{r,s} = 0\) whenever \(r\) and \(s\) are in different ones. Then \(\operatorname{trace}(H^\top L H) = 0\), the smallest value any matrix with orthonormal columns can reach, and every column \(h_j\) is an eigenvector of \(L\) with eigenvalue 0.

*Proof.* RatioCut only adds weights between clusters, all 0, so the trace is 0 by the last proposition. For any orthonormal columns the trace is a sum of quadratic forms, each at least 0, so nothing goes lower. And \(h_j^\top L h_j = 0\) means that every term \(W_{r,s}(h_{r,j} - h_{s,j})^2\) of the identity is 0: wherever \(W_{r,s} > 0\), \(h_{r,j} = h_{s,j}\). Since \((L h_j)_r = D_{r,r} h_{r,j} - \sum_s W_{r,s} h_{s,j} = \sum_s W_{r,s}(h_{r,j} - h_{s,j})\), every entry of \(L h_j\) is 0. \(\blacksquare\)

With weak edges between the pieces, like our bridge, the second-smallest eigenvector is no longer a clean indicator, but here its signs still give the split. A few lines of power iteration show it: multiply again and again by \(cI - L\), where \(I\) is the identity matrix and \(c = 5\) is large enough to turn the smallest eigenvalues of \(L\) into the largest, each time removing the part along \(\mathbf 1\), which would otherwise win.

```python
import math

W = [[0] * 7 for _ in range(7)]
for r, s, w in [(0, 1, 1), (0, 2, 1), (1, 2, 1), (3, 4, 1),
                (3, 5, 1), (4, 5, 1), (2, 3, .2), (5, 6, .15)]:
    W[r][s] = W[s][r] = w
deg = [sum(row) for row in W]
v = [math.sin(r + 1) for r in range(7)]
for _ in range(3000):
    Lv = [deg[r] * v[r] - sum(W[r][s] * v[s] for s in range(7))
          for r in range(7)]
    v = [5 * v[r] - Lv[r] for r in range(7)]
    v = [x - sum(v) / 7 for x in v]
    v = [x / math.sqrt(sum(y * y for y in v)) for x in v]
print([round(x, 2) for x in v])
```

It prints

```
[0.42, 0.42, 0.38, -0.18, -0.22, -0.24, -0.6]
```

The first triangle is positive, everything else negative: the bridge is cut and the straggler stays where it hangs. (All signs flipped would describe the same split.)

The bill: building \(W\) takes \(O(m^2 n)\) time and \(O(m^2)\) space, a full eigendecomposition \(O(m^3)\) time, and k-means on \(m\) rows of length \(k\) then \(O(mk^2)\) per iteration. The \(m^2\) memory is what limits it in practice.
:::

::: fold The information bottleneck: forget the message, keep the words
Treat each message as a **bag of words**, the set of words in it. Four of them:

| message | words |
|---|---|
| \(n_1\) | news, unsubscribe |
| \(n_2\) | news, unsubscribe, link |
| \(i_1\) | invoice, pay |
| \(i_2\) | invoice, pay, due |

Pick a message \(x\) uniformly at random, then a word \(y\) uniformly from it. A clustering is a third random variable \(C\), the cluster of \(x\). It may be random itself: the method chooses the probabilities \(p(C \mid x)\).

To score it, we need to say how much one random quantity tells you about another. If \(C\) is the kind of the message, with two equally likely kinds, then knowing the message settles \(C\): one yes-or-no question’s worth, 1 bit. If \(C\) were a coin flip, the message would tell you nothing, 0 bits. That measure is the **mutual information**:

::: formula
\[ \part{info}{I(a; b)} = \part{sum}{\sum_{\alpha} \sum_{\beta}} \part{joint}{p(\alpha, \beta)} \part{log}{\log_2} \part{ratio}{\frac{p(\alpha, \beta)}{\part{alone}{p(\alpha) \, p(\beta)}}} \]

```python
from math import log2

kind = {"n1": "news", "n2": "news", "i1": "bill", "i2": "bill"}
joint = {(x, c): 1 / 4 for x, c in kind.items()}
p_x = {x: 1 / 4 for x in kind}
p_c = {"news": 1 / 2, "bill": 1 / 2}
<<info|I>> = <<sum|sum(
    <<joint|p>> * <<log|log2>>(<<ratio|p / <<alone|(p_x[x] * p_c[c])>>>>)
    for (x, c), p in joint.items())>>
print(I)
```

```text
1.0
```

- joint: The chance that \(a\) takes the value \(\alpha\) and \(b\) the value \(\beta\) together.
  Here: \(a\) is the message and \(b\) its kind, so \(p(n_1, \text{news}) = 1/4\).
- alone: What that chance would be if the two had nothing to do with each other.
  Here: \(1/4 \times 1/2 = 1/8\).
- ratio: How much more often they really come together. A ratio of 1 means “no connection”.
  Here: 2.
- log: In base 2, so the unit is the **bit**, as with entropy in lesson 18. \(\log_2 1 = 0\).
  Here: \(\log_2 2 = 1\).
- sum: Average over every pair of values. Pairs that never happen count as 0.
  Here: four pairs, each \(1/4 \times 1\). (The code lists only those that happen.)
- info: The mutual information.
  Here: 1 bit.
- all: How many bits knowing one variable tells you, on average, about the other.
:::

A good grouping forgets which message it was (that’s what grouping is) while remembering what the words were. One cluster for everything forgets all and says nothing about the words. A cluster per message remembers all and compresses nothing. The **information bottleneck** balances the two with a number \(\beta > 0\) that you choose (not the \(\beta\) that ran over values above):

::: formula
\[ \part{min}{\min_{p(C \mid x)}} \; \part{forget}{I(x; C)} - \part{beta}{\beta} \, \part{keep}{I(C; y)} \]

```python
from math import log2
from collections import Counter

docs = [["news", "unsubscribe"], ["news", "unsubscribe", "link"],
        ["invoice", "pay"], ["invoice", "pay", "due"]]

def mi(joint):
    pa, pb = Counter(), Counter()
    for (a, b), p in joint.items():
        pa[a] += p
        pb[b] += p
    return sum(p * log2(p / (pa[a] * pb[b]))
               for (a, b), p in joint.items())

beta = 2
<<min|for C in ("0000", "0011", "0101", "0123"):>>
    xc, cy = Counter(), Counter()
    for x, words in enumerate(docs):
        xc[x, C[x]] += 1 / 4
        for w in words:
            cy[C[x], w] += 1 / 4 / len(words)
    i_xc = <<forget|abs(round(mi(xc), 3))>>
    i_cy = <<keep|abs(round(mi(cy), 3))>>
    print(C, i_xc, i_cy, round(i_xc - <<beta|beta>> * i_cy, 3))
```

```text
0000 0.0 0.0 0.0
0011 1.0 1.0 -1.0
0101 1.0 0.191 0.618
0123 2.0 1.191 -0.382
```

- forget: How much the cluster still says about *which* message it was. Small is good: compression.
  Here: 0 bits for one big cluster, 2 bits when every message is alone.
- keep: How much the cluster says about the words. Large is good: relevance.
  Here: the two kinds keep 1 bit.
- beta: How many bits of compression you’ll pay for one bit of relevance.
  Here: 2.
- min: Choose the assignment with the smallest total. The real method searches over all the probabilities \(p(C \mid x)\). The code only compares four hard assignments, where each message goes to one cluster for certain: the four digits say which.
  Here: the two kinds, `0011`, win with \(-1\).
- all: Forget as much about the message as you can, while keeping as much as you can about the words.
:::

[[diagram:bottleneck]]

And once again a number somebody has to choose decides. Among these four, the kinds win at \(\beta = 2\). From \(\beta = 1/0.191 \approx 5.2\) on, every message alone beats them, and below \(\beta = 1\) one big cluster wins. The idea extends an old one from statistics, the **minimal sufficient statistic**: a summary that keeps everything relevant to the question and nothing else. Nobody has a fast way to do this minimization exactly in general. The practical recipes take turns, a bit like the EM loop that comes later on, and we won’t build one.
:::

## What people get wrong

**“k-means finds the best clustering.”** It finds a fixed point of two alternating steps. Restarts help, and certify nothing about the best.

**“If it looks right on the plot, the method is right.”** Looking right on this batch promises nothing about the next one. Average linkage got more than 95 of the 100 messages of the four kinds right on 25 of 30 practice batches, and still went over the desks’ cost ceiling on 5 of the 30 in the lab’s pool.

**“Single linkage is the natural choice: close things belong together.”** Close things do stay together, so one chain of close messages, like the odd invoices, can glue two kinds into one. On the lab’s mail, asked for four groups, single linkage put more than half of all messages into one group on 25 of 30 practice batches.

**“There must be a correct clustering, and we haven’t found the algorithm.”** Without labels, not even perfect knowledge of the mail singles out one grouping, and no method can have all of even three reasonable properties.

## Concept check

Answer each one on paper, with your reasons, before you open the answer.

1. Three messages sit on one score at 0, 2 and 10. You run k-means with \(k = 2\), but start the centers at 20 and 30. Trace it, keeping the center of an empty cluster where it was. Where does it stop, and at what cost? What is the best k-means cost here? Does the proposition that k-means never increases its cost survive the empty cluster, and which line of its proof has to treat the empty cluster with care?

::: fold Check your answer to question 1
Every message is nearer to 20, so cluster 2 is empty. The assignment cost is \(400 + 324 + 100 = 824\). The center of cluster 1 moves to the mean, 4, and the other stays at 30. Now all three are nearer to 4 than to 30, nothing changes, and it stops with cost \(16 + 4 + 36 = 56\). The best is \(\{0, 2\}, \{10\}\), cost 2.

The proposition holds. The line to be careful with is the last one. The left inequality only uses “a minimum is at most any value”. In the right one, the proof reads the old center as the mean of the old cluster, and an empty cluster has no mean. It also has no messages, so it adds 0 to both sides, whatever center it keeps.
:::

2. In the impossibility proof, \(d_1\) was chosen so that every message is alone. Suppose instead \(F(\mathcal X, d_1)\) had a cluster \(\{x, y\}\). What would \(d_3 = \alpha d_2\) now have to satisfy for that pair, and why can step 2 no longer promise it? And where does the proof use that dissimilarities between distinct messages are positive?

::: fold Check your answer to question 2
A consistent change may not move members of a cluster apart, so it needs \(d_3(x, y) \le d_1(x, y)\). Step 2 chose \(\alpha\) to get \(d_3 \ge d_1\) on every pair, so this pair would need exact equality, which nothing guarantees. One factor \(\alpha\) has to serve all pairs: it must be small enough for the pair inside the cluster and large enough for the pairs between clusters, and there may be no such number. With everyone alone, there is no pair inside a cluster to worry about.

Positivity is used in step 2: \(\alpha = \max d_1 / d_2\) divides by \(d_2(x, y)\). If some pair had \(d_2(x, y) = 0 < d_1(x, y)\), no factor would ever stretch it far enough.
:::

3. Four vertices in a path, 0 – 1 – 2 – 3, with weights \(W_{0,1} = 0.3\), \(W_{1,2} = 0.35\), \(W_{2,3} = 1\). (This one needs the two spectral folds.) Compute the cut and RatioCut of the three splits that cut one edge. Which does mincut choose, and which RatioCut? For the RatioCut winner, write \(H\) and check the trace.

::: fold Check your answer to question 3
| split | cut | RatioCut |
|---|---|---|
| \(\{0\}\), \(\{1, 2, 3\}\) | 0.6 | \(0.3 + 0.3/3 = 0.4\) |
| \(\{0, 1\}\), \(\{2, 3\}\) | 0.7 | \(0.35/2 + 0.35/2 = 0.35\) |
| \(\{0, 1, 2\}\), \(\{3\}\) | 2 | \(1/3 + 1 \approx 1.333\) |

Mincut takes \(\{0\}\) alone. RatioCut takes the middle split. There \(H\) has the columns \((1, 1, 0, 0)/\sqrt 2\) and \((0, 0, 1, 1)/\sqrt 2\). Each column has one disagreeing edge, of weight 0.35 and squared difference \(1/2\), so each quadratic form is 0.175 and the trace is 0.35. (If you counted each cut edge only once, your cuts are 0.3, 0.35 and 1, with the same winner.)
:::

## Problems

Three to chew on. Open a hint before you open a solution.

**Problem 1 (k-means can stop where there is no local minimum).** Take messages at 1, 2, 3 and 4 on one score, \(k = 2\), starting centers 2 and 4, ties to the first center. Run k-means to the end. Then show that the point where it stops is not a local minimum of the cost seen as a function of the two centers: find centers arbitrarily close to the final ones with strictly lower cost.

::: fold Hints for problem 1
First: which center does message 3 pick, and what are the new centers?

Second: look at \(f(\mu_1, \mu_2) = \sum_x \min_j (x - \mu_j)^2\). What happens to the term of message 3 if \(\mu_2\) moves a little toward it?
:::

::: fold Solution for problem 1
Messages 1 and 2 pick the center 2. Message 3 is 1 from both, a tie, so it picks the first. Message 4 picks 4. The means are 2 and 4 again: a fixed point, with cost \(1 + 0 + 1 + 0 = 2\).

Now take \(\mu_1 = 2\) and \(\mu_2 = 4 - \delta\) with \(0 < \delta < 1\). Message 3 now goes to \(\mu_2\), and \(f = 1 + 0 + (1 - \delta)^2 + \delta^2 = 2 - 2\delta + 2\delta^2 < 2\). So there are cheaper centers as close as you like. (The grouping \(\{1, 2\}, \{3, 4\}\) costs only 1.)
:::

**Problem 2 (a quick 2-approximation for the widest cluster).** Let \(d\) satisfy the triangle inequality, \(d(x, z) \le d(x, y) + d(y, z)\). The **k-diameter** cost of a clustering is \(\max_j \operatorname{diam}(C_j)\), where \(\operatorname{diam}(C_j) = \max_{x, x' \in C_j} d(x, x')\), and 0 for fewer than two messages. Minimizing it is NP-hard. **Farthest-first** picks any message as \(\mu_1\), then for \(j = 2, \dots, k\) picks as \(\mu_j\) a message farthest from its nearest chosen center, and puts each message with its nearest center. Prove that its cost is at most twice the smallest possible.

::: fold Hints for problem 2
First: imagine picking one more center, \(\mu_{k+1}\), and let \(r\) be its distance to the nearest of the others. How far can any message be from its center?

Second: how far apart are the \(k + 1\) chosen points from each other? And there are only \(k\) clusters.
:::

::: fold Solution for problem 2
If there are at most \(k\) messages, the best cost is 0 and farthest-first also gets 0. Otherwise let \(\mu_{k+1}\) be the next center it would pick, at distance \(r\) from the nearest chosen one. It was the farthest message, so every message is within \(r\) of its center. By the triangle inequality, two messages of one cluster are at most \(2r\) apart.

On the other side, \(\mu_1, \dots, \mu_{k+1}\) are pairwise at least \(r\) apart: each was farthest when picked, and the distance to the nearest chosen center only shrinks as centers are added. Any clustering into \(k\) groups puts two of these \(k + 1\) points together (pigeonhole), so its cost is at least \(r\). Hence farthest-first costs at most \(2r\), which is at most twice the best.
:::

**Problem 3 (single linkage under three stopping rules).** For single linkage with (a) a fixed number of clusters \(k \ge 1\) and (b) a fixed distance bound \(r > 0\), find which of scale invariance, richness and consistency hold, with proofs or counterexamples. Then (c) show that for each pair of the three properties there is a stopping rule under which single linkage has both, on sets of at least three messages.

::: fold Hints for problem 3
First: scaling all distances changes no comparison between two of them. Which rule compares a distance with something that doesn’t scale?

Second: for consistency under (a), use the proposition about Kruskal. Which edges come before every edge between two clusters?

Third: for (c) you have two rules already. Try the third on richness, with one group of everything.
:::

::: fold Solution for problem 3
**(a) Fixed \(k\).** Scale invariance holds: multiplying every distance by \(\alpha\) keeps their order, so the merges are the same. Richness fails: there are always \(\min(k, |\mathcal X|)\) clusters. Consistency holds. Break ties by a fixed order of the edges. The clusters are what the first \(m - k\) edges kept by Kruskal connect, and every edge between two clusters comes after all of them (an earlier one would have been kept, joining the clusters). A consistent change only shortens edges inside clusters and only lengthens edges between them, so those \(m - k\) edges still come before every edge between clusters. They are enough to connect each cluster, so the clusters are the same.

**(b) Fixed \(r\).** The clusters are the connected pieces of the graph with an edge wherever \(d(x, y) \le r\). Consistency holds: paths inside a cluster stay at most \(r\), edges between clusters stay above \(r\). Richness holds: put \(r/2\) inside the wanted groups and \(2r\) between them. Scale invariance fails: two messages at distance \(r\) form one cluster, and after doubling, two.

**(c)** Scale invariance and consistency: (a). Richness and consistency: (b). Scale invariance and richness: the scaled bound \(f \max d\) with \(0 < f < 1\). It is scale invariant because the bound stretches with the data. For richness with two or more wanted groups, put \(f/2\) inside groups and 1 between them. For one single group, set the distances from one message to all others to \(f/2\) and every other distance to 1, which needs at least three messages. (This rule is not consistent: with \(f = 0.5\), the three-message example under the theorem shows it.)
:::
