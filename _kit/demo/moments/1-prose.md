# A lesson for trying the kit

## Every moment in one place

The filter met a new message, and it had no idea what to do. That’s the whole problem, and this page is only here to try the look of things. Ask the learner to keep its empirical risk small, and it will. Ask about the true risk, and it goes quiet. For example, the memorizer is consistent, which you can check against every example in the training sequence, as in lesson 1.

::: talk
**Empirical risk:** I’m zero. Perfect score.

**True risk:** On the eight messages you saw, \(L_S(h) = 0\). Now try a ninth.

**Empirical risk:** Why would I look at a ninth?

**True risk:** Because your users will.
:::

::: questions
**Isn’t a perfect score a good thing?**

It’s a good start. A hypothesis with \(L_S(h) = 0\) is consistent, and nothing more.

**Can I just collect more examples?**
Sometimes. It depends on the hypothesis class \(\mathcal H\) you picked, and on \(m\).
:::

::: pencil
Four yes/no features. How many different messages are there, and how many ways to label them all? Count on paper first.

- The messages.
- The labellings.

:::: answer Check your answer
There are \(2^4 = 16\) messages, and

\[ 2^{16} = 65{,}536 \]

ways to label them.

```python
print(2 ** 4, 2 ** 16)
```
::::
:::

::: guess
The memorizer has seen 8 of the 16 messages and says “keep” to the rest. On the 8 it hasn’t seen, about how many does it get wrong, if \(f(x)\) is a coin?

- None, it’s consistent: Consistent with what it **saw**. These it never saw.
+ About 4: Yes. On a fresh message it knows nothing, so it’s a coin.
- All \(8\): Then it would be a great filter, turned upside down.

---

It gets \(\tfrac12 \cdot 8 = 4\) wrong on average, and its true risk is \(L_{\mathcal D}(h) = 0.25\).
:::

This paragraph waits for your guess too, because it says the number: a quarter of all mail.

::: /guess

::: think
If the memorizer is wrong on half of the new messages, what would a learner that is wrong on **all** of them know?
:::

::: romanesco
Fix the class \(\mathcal H\) before you look at the examples, not after.
:::

::: broccoli
Your number doesn’t come out? Check that you divided by \(m\), with `len(S)`, and not by 16.
:::

::: cauliflower
The measure-theory footnote can wait. Nothing below needs it.
:::

[[diagram:steps]]

The figure above goes one step at a time. [Point here to peek at it](#figure-steps), from anywhere on the page.

## Statements, proofs, and output

**Definition (consistency).** A hypothesis \(h\) is **consistent** with \(S\) when

\[ L_S(h) = 0. \]

**Theorem (counting the survivors).** Let \(\mathcal X\) be finite, and let \(S\) label \(k\) different messages. Then the number of consistent hypotheses is

\[ 2^{|\mathcal X| - k}. \]

*Proof.* The trick is to count the free choices, one step at a time.

::: steps
A hypothesis picks one label for each of the \(|\mathcal X|\) messages.
Why: that is what a function on \(\mathcal X\) is.

On the \(k\) seen messages, the label is forced.

\[ h(x_i) = y_i \]

Why: otherwise \(L_S(h) > 0\).

That leaves \(|\mathcal X| - k\) free choices of two.
Why: nothing constrains an unseen message.
:::

Multiply the choices. \(\blacksquare\)

```python
print([2 ** (16 - k) for k in (0, 4, 8)])
```

It prints

```
[65536, 4096, 256]
```

The learner itself, in pseudocode, stays dark.

```
Memorize(S):
  table ← empty hash map
  return h(x) = table[x] if x in table, else 0
```

## A formula, read with you

::: formula
\[ \part{share}{\frac{\part{count}{\left| \part{set}{\{ x \in X : \part{wrong}{h(x) \neq f(x)} \}} \right|}}{|X|}} \]

```python
X = ["00", "01", "10", "11"]
h = lambda x: x[1]
f = lambda x: x[0]
print(<<share|<<count|len(<<set|[x for x in X if <<wrong|h(x) != f(x)>>]>>)>> / len(X)>>)
```

```text
0.5
```

- wrong: Does \(h\) miss this message?
  Here: on “01” it says 1, the truth says 0.
- set: Collect every message it misses.
  Here: “01” and “10”.
- count: Count them.
  Here: 2.
- share: Divide by how many there are.
  Here: \(2/4 = 0.5\).
- all: The share of all messages that \(h\) gets wrong.
:::

## A lab that waits

The lab keeps its second readout back until you’ve touched it once. Symbols get tips too: \(\varepsilon\), \(\delta\), \(m\), \(\mathcal X\), \(\mathcal H\) and \(L_{\mathcal D}(h)\).

[[lab]]

::: fold Why the count halves with each example
Each new message fixes one more label, so half of the survivors disagree with it.

**Proposition (halving).** One new message keeps exactly half of the survivors.

*Proof.* Flip the label at that message. It pairs the survivors off. \(\blacksquare\)

::: steps
Take a survivor.
Why: there is at least one.
:::

A quokka is only here so the search has something to find inside a fold.
:::

## Programs you can run

This one just works.

```python
print(sum(range(10)))
```

This one has a slip in it.

```python
S = [1, 2, 3]
total = sum(S)
print(total / len(T))
```

This one never ends, so there’s a Stop button.

```python
while True:
    pass
```

And this one waits for you to write the function.

```python
def double(x): ...
def half(x): ...

assert double(2) == 4
assert double(0) == 0
assert half(8) == 4
```

## A fold and a side road

This paragraph starts a side road that the story can do without.

And this is where the side road ends.
