# Ranking e ranking bipartido

## 98% certo e inútil

As pastas foram para o ar, e sobrou um pedido da Ana, do primeiro dia: as mensagens que importam têm que ficar no topo da caixa de entrada.

A resposta do time foi mais um filtro de sim ou não, “é importante?”, com os marcados “sim” na frente. O relatório diz que **98% das respostas dele estão certas**. Aí você lê as letras miúdas: só 2% das mensagens são importantes, e o filtro aprendeu a dizer não para cada uma delas. Ele erra em 2% das vezes, não acha nada, e a caixa de entrada fica ordenada por coisa nenhuma.

O time remendou. Treinaram de novo numa sala de correio mais movimentada, 100 mensagens por manhã com cerca de 15 importantes, e agora o filtro até diz sim, duas ou três vezes por manhã. Essas vão para o topo, e o resto vem na ordem de chegada. O relatório continua alegre: 87% de acerto, quando dizer não para tudo daria 85. Só que a Ana lê cinco mensagens junto com o primeiro café e, numa manhã média, só cerca de **metade** dessas cinco importa. (Esses números vêm das mensagens inventadas do laboratório do final.)

Ou seja, o filtro tira nota boa fazendo um serviço ruim, e isso quer dizer que o defeito está na nota, antes de estar no filtro. **Como se dá nota a uma ordem?** E, quando você souber, como treinar para a parte dela que alguém lê?

## Três mensagens, três pares

Comece pequeno, com três mensagens, e depois a Ana conta o quanto cada uma importava.

| mensagem | | o quanto importava | score de um ranqueador |
|---|---|---|---|
| 1 | “O servidor caiu” | 2 | 0,4 |
| 2 | “Almoço do time na sexta” | 1 | −0,3 |
| 3 | “Você ganhou um cruzeiro” | 0 | 0,9 |

Um ranqueador dá a cada mensagem um número, o **score**, e a caixa de entrada são as mensagens ordenadas por esse número, o maior no topo. Este ranqueador lê: cruzeiro, servidor, almoço. Dá para sentir que está ruim, mas ruim quanto?

Para pôr um número nisso, pegue as mensagens de duas em duas e pergunte: a que importava mais está por cima?

[[diagram:pairs]]

Servidor contra almoço: sim. Servidor contra cruzeiro: não. Almoço contra cruzeiro: não. Só um par em três está do lado certo, então essa ordem está dois terços errada.

::: pencil
Um segundo ranqueador dá às mesmas três mensagens os scores 0,5, 0,8 e −1,0. Escreva a caixa de entrada dele e conte os pares que estão do lado errado.

:::: answer Confira
A caixa dele é almoço, servidor, cruzeiro. Servidor e cruzeiro estão certos, almoço e cruzeiro estão certos, servidor e almoço estão trocados. É um par errado em três, então ele é bem melhor que o primeiro.
::::
:::

O que você acabou de avaliar é isto, para uma manhã de qualquer tamanho.

**Definição (hipótese de ranking).** Seja \(\mathcal X^*\) o conjunto das sequências finitas de mensagens, de qualquer comprimento. Uma **hipótese de ranking** recebe uma sequência \(\bar{\mathbf x} = (\mathbf x_1, \dots, \mathbf x_r)\) e devolve um vetor \(\mathbf y' \in \mathbb R^r\) com um score por mensagem; ordenar pelo score, o maior no topo, dá a ordem.

Um exemplo para aprender agora é uma manhã inteira, \((\bar{\mathbf x}, \mathbf y)\): a caixa de entrada e a **relevância** verdadeira \(y_i\) que os seus usuários deram a cada mensagem. Uma perda compara os scores \(\mathbf y'\) do ranqueador com \(\mathbf y\), e a gente escreve \(\Delta(\mathbf y', \mathbf y)\). A nota que você acabou de calcular na mão se chama **perda tau de Kendall**.

::: formula
\[ \begin{aligned} &\part{loss}{\Delta(\mathbf y', \mathbf y)} = \part{share}{\frac{2}{r(r-1)}} \part{pairs}{\sum_{i=1}^{r-1} \sum_{j=i+1}^{r}} \\ &\quad \cdot\, \part{wrong}{\mathbb 1\big[} \part{said}{\operatorname{sign}(y'_i - y'_j)} \part{wrong}{\neq} \part{true}{\operatorname{sign}(y_i - y_j)} \part{wrong}{\big]}. \end{aligned} \]

```python
sign = lambda a: (a > 0) - (a < 0)
y, yp = (2, 1, 0), (0.4, -0.3, 0.9)
r = len(y)
bad = [<<wrong|int(<<said|sign(yp[i] - yp[j])>> != <<true|sign(y[i] - y[j])>>)>>
       <<pairs|for i in range(r) for j in range(i + 1, r)>>]
loss = <<share|2 / (r * (r - 1))>> * sum(bad)
print(bad, round(<<loss|loss>>, 3))
```

```text
[0, 1, 1] 0.667
```

- said: Qual das mensagens \(i\) e \(j\) o ranqueador põe mais alto: \(+1\), \(-1\) ou 0 no empate.
  Here: para servidor e cruzeiro, \(\operatorname{sign}(0.4 - 0.9) = -1\).
- true: A mesma pergunta, respondida pela relevância verdadeira.
  Here: \(\operatorname{sign}(2 - 0) = +1\).
- wrong: A indicadora da lição 1: 1 quando as duas respostas diferem, 0 quando concordam.
  Here: diferem, então este par conta 1.
- pairs: As duas somas passam por cada par uma vez, com \(i\) antes de \(j\).
  Here: os pares (1, 2), (1, 3), (2, 3).
- share: São \(r(r-1)/2\) pares, então isso transforma a contagem numa fração.
  Here: \(2 / 6\).
- loss: A fração dos pares que estão do lado errado.
  Here: \(2/3\).
- all: Conte as discordâncias sobre quem vai por cima e divida pelo número de pares. (No Python, os decimais levam ponto no lugar da vírgula.)
  Here: `0.667`.
:::

Repare que \(\operatorname{sign}(0) = 0\): se duas mensagens importavam igual e o ranqueador dá scores diferentes a elas, isso também conta como discordância.

A contagem de pares dá nota parcial, e é essa a graça.

::: fold A perda de ranking 0-1, por extenso, com números de posição
A nota mais grosseira, a **perda de ranking 0-1**, vale 1 a não ser que a ordem inteira esteja exatamente certa, então trocar as duas mensagens menos importantes custa o mesmo que virar a caixa de entrada de ponta-cabeça. Ninguém aprende com isso.

Para falar de uma ordem sem os scores, numere as posições. Escreva \(\pi(\mathbf y)\) para a **permutação induzida por** \(\mathbf y\): \(\pi(\mathbf y)_i\) é a posição de \(y_i\) quando as entradas de \(\mathbf y\) estão em ordem **crescente**. Ou seja, a posição \(r\) é o topo da caixa de entrada, e a posição 1, o fundo. Parece de ponta-cabeça, mas compensa mais adiante, quando um número de posição maior deve render mais. Scores iguais mantêm a ordem da lista: a mensagem que vem antes ganha o número menor.

Pegue \(\mathbf y = (2, 1, 6, -1, 0.5)\). Em ordem, fica \((-1, 0.5, 1, 2, 6)\). O score 2 está em quarto, 1 em terceiro, 6 em quinto, \(-1\) em primeiro e 0,5 em segundo, então \(\pi(\mathbf y) = (4, 3, 5, 1, 2)\), e a mensagem 3 está no topo.

A **perda de ranking 0-1** é então

\[ \Delta(\mathbf y', \mathbf y) = \mathbb 1[\pi(\mathbf y') \neq \pi(\mathbf y)]. \]
Tip: 1 se as duas listas de posições diferem em qualquer lugar, 0 se são idênticas.

```python
def pi(y):
    order = sorted(range(len(y)), key=lambda i: y[i])
    return tuple(order.index(i) + 1 for i in range(len(y)))
print(pi((2, 1, 6, -1, 0.5)))
print(int(pi((0.4, -0.3, 0.9)) != pi((2, 1, 0))))
```

Ele imprime `(4, 3, 5, 1, 2)` e depois `1`.
:::

## Ninguém lê a mensagem 200

A Ana não distribui notas de 0 a 2. Ela marca uma mensagem com estrela ou não marca: importante, \(y_i = +1\), ou não, \(y_i = -1\). Ranking com rótulos assim, em que a meta é pôr as importantes primeiro, se chama **ranking bipartido**.

Para transformar scores em sim e não, trace uma linha. Um **limiar** \(\theta\) marca as mensagens com \(\operatorname{sign}(y'_i - \theta) = +1\). (Um score exatamente em cima da linha conta como não marcado.) Aqui está uma manhã de dez mensagens, três delas importantes, ordenadas pelo score:

| mensagem | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| score | 2,1 | 1,4 | 0,9 | 0,3 | −0,2 | −0,4 | −0,8 | −1,0 | −1,5 | −2,2 |
| importante | sim | não | sim | não | não | sim | não | não | não | não |

Com \(\theta = 0\), as mensagens de 1 a 4 são marcadas. Toda mensagem agora cai em exatamente um de quatro montes, e quase toda nota dessa área é feita com as quatro contagens: \(a\), marcadas e importantes; \(b\), marcadas e não importantes; \(c\), importantes que passaram batido; \(d\), sem importância e deixadas em paz.

[[diagram:threshold]]

::: fold As quatro contagens, por extenso
::: formula
\[ \begin{aligned} \part{a}{a} &= |\{i : \part{imp}{y_i = +1} \wedge \part{flag}{\operatorname{sign}(y'_i - \theta) = +1}\}|, \\ \part{b}{b} &= |\{i : \part{not}{y_i = -1} \wedge \operatorname{sign}(y'_i - \theta) = +1\}|, \\ \part{c}{c} &= |\{i : y_i = +1 \wedge \part{left}{\operatorname{sign}(y'_i - \theta) = -1}\}|, \\ \part{d}{d} &= |\{i : y_i = -1 \wedge \operatorname{sign}(y'_i - \theta) = -1\}|. \end{aligned} \]

```python
yp = [2.1, 1.4, 0.9, 0.3, -0.2, -0.4, -0.8, -1.0, -1.5, -2.2]
y = [1, -1, 1, -1, -1, 1, -1, -1, -1, -1]
flag = [<<flag|1 if s > 0 else -1>> for s in yp]
def count(label, said):
    return sum(t == label and f == said for t, f in zip(y, flag))
<<a|a = count(<<imp|1>>, 1)>>
<<b|b = count(<<not|-1>>, 1)>>
<<c|c = count(1, <<left|-1>>)>>
<<d|d = count(-1, -1)>>
print(a, b, c, d)
```

```text
2 2 1 5
```

- imp: “A mensagem \(i\) é importante.”
  Here: mensagens 1, 3 e 6.
- flag: “O score dela está acima do limiar.”
  Here: mensagens de 1 a 4.
- a: As chaves juntam as mensagens em que as duas coisas são verdade (\(\wedge\) quer dizer “e”), e as barras contam.
  Here: mensagens 1 e 3, então 2.
- not: “A mensagem \(i\) não é importante.”
  Here: as outras sete.
- b: Marcadas à toa.
  Here: mensagens 2 e 4.
- left: “Não marcada.”
  Here: mensagens de 5 a 10.
- c: Importante, e passou batido.
  Here: a mensagem 6.
- d: Deixada em paz com razão.
  Here: mensagens 5, 7, 8, 9 e 10.
- all: Duas perguntas de sim ou não sobre cada mensagem dão quatro montes.
  Here: 2, 2, 1 e 5, que somam 10.
:::
:::

Duas notas você vai usar o tempo todo. O **recall** (também chamado de sensibilidade), \(a/(a+c)\), é a fração das mensagens importantes que foram marcadas: aqui, \(2/3\). A **precisão**, \(a/(a+b)\), é a fração das marcadas que são importantes: aqui, \(1/2\).

E tem a que interessa à Ana. A **precisão em \(k\)** (*precision at k*) põe a linha logo abaixo do \(k\)-ésimo maior score, de modo que exatamente as \(k\) do topo fiquem marcadas, e pergunta quantas dessas \(k\) são importantes. Na manhã aí de cima, a precisão em 3 é \(2/3\).

::: guess
Baixe \(\theta\) de 0 só o bastante para marcar a mensagem 6, a importante com −0,4. O que acontece com a precisão?

- Sobe: Você pegou uma mensagem importante, é verdade, mas ela não veio sozinha.
+ Não se mexe: Isso. A mensagem 5 entra junto: 3 importantes em 6 marcadas, a mesma metade de antes.
- Desce: Baixar a linha muitas vezes custa precisão. Conte este passo.

---

Os montes viram \(a, b, c, d = 3, 3, 0, 4\). Baixar o limiar só pode aumentar \(a\) e \(b\), então o recall nunca cai. A precisão pode ir para qualquer lado.
:::

Agora conheça as duas notas que vão brigar pelo resto desta lição. A contagem de pares você já conhece. Com rótulos de sim ou não, só os pares formados por uma mensagem importante e uma sem importância são pergunta de verdade (a perda de Kendall também cobraria dois “sim” só por terem scores diferentes, o que é ruído). A fração desses pares mistos com a importante por cima se chama **AUC**. A precisão em \(k\) olha o topo e mais nada.

::: talk
**Contagem de pares:** O seu filtro acerta 87 respostas em 100, e você reclama. Eu sou mais justa que isso. Todo par conta.

**Precisão em 5:** Quem está lendo a mensagem 40?

**Contagem de pares:** Vai que alguém lê.

**Precisão em 5:** A Ana lê cinco linhas. Acerte a ordem de um par lá entre a 60 e a 61, e você fica radiante. Eu nem pisco.

**Contagem de pares:** Não pisca porque não enxerga. Se a sexta mensagem for parar no fundo, você também nem nota.

**Precisão em 5:** Verdade. Abaixo do quinto lugar eu sou cega, e de propósito.
:::

Será que as duas conseguem mesmo discordar sobre a mesma lista? Faça as duas discordarem.

[[lab]]

Nenhuma das duas notas está errada sobre o que ela mede. **Escolha a que combina com o que o seu leitor vê, porque é para ela que você vai trabalhar.**

::: fold O resto do cardápio: especificidade, F₁, F-beta, recall em k
Comece pela que destoa. A **perda zero-um**, a fração de respostas erradas, \((b+c)/(a+b+c+d)\), dá nota a cada mensagem sozinha e tira a média. Já as outras notas deste cardápio não dá para escrever assim: cada uma olha a lista inteira de uma vez, e por isso se chamam **medidas de desempenho multivariadas**.

- Quando a pessoa só consegue olhar \(k\) mensagens: o **recall em \(k\)** é o recall com no máximo \(k\) marcas, com \(\theta\) escolhido de modo que \(a + b \le k\). A **precisão em \(k\)** é, em geral, a precisão com pelo menos \(k\) marcas, \(a + b \ge k\); marcar exatamente as \(k\) do topo é a escolha natural, e a desta lição.
- Quando um número só tem que cobrir os dois tipos de erro, em \(\theta = 0\): a **medida F₁** é a média harmônica de precisão e recall, com perda \(1 - F_1\). A **medida F\(_\beta\)** dá ao recall \(\beta^2\) vezes o peso:

\[ F_\beta = \frac{1 + \beta^2}{1/\text{precisão} + \beta^2/\text{recall}} = \frac{(1 + \beta^2)\,a}{(1 + \beta^2)\,a + b + \beta^2 c}. \]
Tip: Uma média harmônica em que o termo do recall conta β ao quadrado vezes; o lado direito é a mesma coisa escrita com as contagens.

- Quando os dois tipos de mensagem devem contar igual, por mais raro que um seja: a **média de sensibilidade e especificidade**, \(\frac12\left( \frac{a}{a+c} + \frac{d}{d+b} \right)\), em \(\theta = 0\). A perda é 1 menos ela. (A **especificidade**, \(d/(d+b)\), é a fração das mensagens sem importância deixadas em paz, e baixar \(\theta\) nunca a aumenta.)

::: formula
\[ \part{f}{F_1} = \part{two}{\frac{2}{\part{ip}{1/\text{precisão}} + \part{ir}{1/\text{recall}}}} = \part{counts}{\frac{2a}{2a + b + c}}. \]

```python
a, b, c = 2, 2, 1
precision, recall = a / (a + b), a / (a + c)
F1 = <<two|2 / (<<ip|1 / precision>> + <<ir|1 / recall>>)>>
print(round(<<f|F1>>, 3), round(<<counts|2 * a / (2 * a + b + c)>>, 3))
```

```text
0.571 0.571
```

- ip: Grande quando a precisão é pequena.
  Here: \(1/0.5 = 2\).
- ir: Grande quando o recall é pequeno.
  Here: \(1/0.667 = 1.5\).
- two: A **média harmônica**, que é puxada para o menor dos dois.
  Here: \(2/3.5\).
- counts: O mesmo número depois de substituir \(a/(a+b)\) e \(a/(a+c)\) e limpar as frações.
  Here: \(4/7\).
- f: F₁ é 1 quando precisão e recall são 1, e 0 assim que um deles é 0.
  Here: 0,571.
- all: Alta só quando as marcadas são, na maioria, importantes e a maioria das importantes é marcada.
  Here: `0.571 0.571`.
:::

Na manhã de dez mensagens, F₂ é 0,625.

O nome AUC quer dizer “área sob a curva ROC”: desenhe o recall contra a fração das mensagens sem importância que foram marcadas enquanto \(\theta\) desliza, e, para scores sem empates, a área embaixo dessa linha é a fração dos pares mistos na ordem certa. Ela não sai de um limiar só. É um menos a perda tau de Kendall restrita aos pares com rótulos diferentes.

Aqui está a manhã inteira em código, em \(\theta = 0\) e para as três do topo:

```python
yp = [2.1, 1.4, 0.9, 0.3, -0.2, -0.4, -0.8, -1.0, -1.5, -2.2]
y = [1, -1, 1, -1, -1, 1, -1, -1, -1, -1]
def counts(theta):
    flag = [s > theta for s in yp]
    a = sum(f and t == 1 for f, t in zip(flag, y))
    b = sum(f and t == -1 for f, t in zip(flag, y))
    return a, b, y.count(1) - a, y.count(-1) - b
a, b, c, d = counts(0)
print(a, b, c, d, round(a / (a + c), 3), round(a / (a + b), 3),
      round(d / (d + b), 3), round(2 * a / (2 * a + b + c), 3))
a3, b3, _, _ = counts(sorted(yp)[-4])
pos = [s for s, t in zip(yp, y) if t == 1]
neg = [s for s, t in zip(yp, y) if t == -1]
auc = sum(p > q for p in pos for q in neg) / (len(pos) * len(neg))
print(round(a3 / (a3 + b3), 3), round(auc, 3), (b + c) / len(y))
```

Ele imprime `2 2 1 5 0.667 0.5 0.714 0.571` e depois `0.667 0.81 0.3`. Dos 21 pares mistos, 17 estão na ordem. E a perda zero-um é 0,3, exatamente o que um filtro que não marca nada tiraria aqui.

O filtro da abertura, em 1.000 mensagens com 20 importantes, tem \(a, b, c, d = 0, 0, 20, 980\): perda zero-um 0,02, recall 0 e \(F_1 = 0\).
:::

::: fold Uma versão com graus que olha o topo: NDCG
Volte à relevância com graus, de 0 a 5 estrelas, digamos. A contagem de pares trata um erro no fundo como um erro no topo. Para consertar isso, dê a cada posição um peso, um **desconto** (o nome é esse, mas é só o peso da posição) \(D : \mathbb N \to \mathbb R_+\) não decrescente (a posição \(r\) é o topo; veja os números de posição mais acima). Um desconto típico, com um parâmetro \(k < r\), dá peso 1 à posição do topo, um pouco menos a cada uma das \(k-1\) seguintes e nada a tudo o que está abaixo:

::: formula
\[ \part{dweight}{D(i)} = \begin{cases} \part{weight}{\dfrac{1}{\log_2(r - i + 2)}} & \text{se } \part{top}{i \in \{r - k + 1, \dots, r\}}, \\ \part{zero}{0} & \text{caso contrário.} \end{cases} \]

```python
import math

r, k = 6, 3
def D(i):
    if <<top|i > r - k>>:
        return <<weight|1 / math.log2(r - i + 2)>>
    return <<zero|0>>
print([round(<<dweight|D(i)>>, 2) for i in range(1, r + 1)])
```

```text
[0, 0, 0, 0.5, 0.63, 1.0]
```

- top: As \(k\) posições do topo.
  Here: 4, 5 e 6.
- weight: Um sobre o logaritmo na base 2, então o topo ganha \(1/\log_2 2 = 1\), e a seguinte, \(1/\log_2 3\).
  Here: 1, 0,63, 0,5.
- zero: Abaixo das \(k\) do topo, uma posição não vale nada.
  Here: posições 1, 2 e 3.
- dweight: O peso da posição \(i\).
  Here: a lista das seis.
- all: O topo conta inteiro, as seguintes um pouco menos, o resto nada.
  Here: a lista impressa.
:::

São seis mensagens, com relevâncias \(\mathbf y = (5, 1, 4, 0, 3, 2)\) e os scores de um ranqueador \(\mathbf y' = (0.9, 0.8, 0.1, -0.5, 0.7, 0.2)\), que as põem nas posições \(\pi(\mathbf y') = (6, 5, 2, 1, 4, 3)\). O **ganho acumulado com desconto** (*discounted cumulative gain*) soma a relevância, pesada pelo lugar em que o ranqueador a pôs:

::: formula
\[ \part{gain}{G(\mathbf y', \mathbf y)} = \part{sum}{\sum_{i=1}^r} \part{disc}{D(\part{pos}{\pi(\mathbf y')_i})}\, \part{rel}{y_i}. \]

```python
import math

r, k = 6, 3
D = lambda i: 1 / math.log2(r - i + 2) if i > r - k else 0
y, pos = (5, 1, 4, 0, 3, 2), (6, 5, 2, 1, 4, 3)
G = <<sum|sum(<<disc|D(<<pos|p>>)>> * <<rel|yi>> for p, yi in zip(pos, y))>>
print(round(<<gain|G>>, 2))
```

```text
7.13
```

- pos: A posição que o ranqueador deu à mensagem \(i\).
  Here: a mensagem 2 ficou na posição 5.
- disc: O peso dessa posição.
  Here: 0,63.
- rel: O quanto a mensagem importava.
  Here: 1.
- sum: Peso vezes relevância, somado nas mensagens.
  Here: \(5 + 0.63 + 1.5\).
- gain: O ganho dessa ordem.
  Here: 7,13.
- all: A relevância recolhida, pesada por quão bom foi o lugar que ela pegou.
  Here: `7.13`.
:::

Se as relevâncias são não negativas e pelo menos uma é positiva, então \(0 \le G(\mathbf y', \mathbf y) \le G(\mathbf y, \mathbf y)\): todo termo é não negativo e, para um \(D\) não decrescente, pôr as maiores relevâncias nos maiores descontos é o melhor que se pode fazer (é o problema do final). Aqui o ideal é \(5 + 4 \times 0.63 + 3 \times 0.5 = 9.02\). A **perda NDCG** (de *normalized discounted cumulative gain*, ganho acumulado com desconto normalizado) é a fração desse ideal que você jogou fora:

::: formula
\[ \begin{aligned} \part{loss}{\Delta(\mathbf y', \mathbf y)} &= \part{one}{1 - \frac{G(\mathbf y', \mathbf y)}{G(\mathbf y, \mathbf y)}} \\ &= \part{second}{\sum_{i=1}^r \frac{\big( D(\pi(\mathbf y)_i) - D(\pi(\mathbf y')_i) \big)\, y_i}{G(\mathbf y, \mathbf y)}}. \end{aligned} \]

```python
import math

r, k = 6, 3
D = lambda i: 1 / math.log2(r - i + 2) if i > r - k else 0
y = (5, 1, 4, 0, 3, 2)
ideal, got = (6, 2, 5, 1, 4, 3), (6, 5, 2, 1, 4, 3)
G = lambda pos: sum(D(p) * yi for p, yi in zip(pos, y))
first = <<one|1 - G(got) / G(ideal)>>
total = sum((D(a) - D(b)) * yi for a, b, yi in zip(ideal, got, y))
second = <<second|total / G(ideal)>>
print(round(<<loss|first>>, 2), round(second, 2))
```

```text
0.21 0.21
```

- one: A fração do ganho ideal que você conseguiu, tirada de 1.
  Here: \(1 - 7.13/9.02\).
- second: A mesma coisa, mensagem por mensagem: o peso que ela merecia menos o peso que levou, vezes a relevância.
  Here: os dois jeitos concordam.
- loss: Fica em \([0, 1]\), e é 0 quando \(\pi(\mathbf y') = \pi(\mathbf y)\).
  Here: 0,21.
- all: A fração do ganho ideal que essa ordem joga fora.
  Here: `0.21 0.21`.
:::

[[diagram:ranking-losses]]

Esse ranqueador tem cinco dos quinze pares do lado errado, uma perda tau de Kendall de \(1/3\), enquanto a NDCG, que só vê as três do topo, cobra 0,21. Ele acerta a mensagem do topo e põe em segundo a mensagem 2, de relevância 1, no lugar que era da mensagem 3, de relevância 4.

Uma confusão comum: menos pares errados não quer dizer perda NDCG menor. Trocar só as duas do topo tem perda tau de Kendall de \(1/15 = 0.067\) e perda NDCG de 0,041, enquanto manter as três do topo e inverter as três do fundo custa \(3/15 = 0.2\) em pares e 0 em NDCG.
:::

## Treine para as linhas que são lidas

Antes de treinar qualquer coisa nova, alguém tenta o conserto mais preguiçoso que existe.

::: guess
O filtro antigo calcula um score e depois espreme esse score em sim ou não. Guarde o score e ordene a caixa de entrada inteira por ele. Com os “sim” na frente, cerca de metade das cinco do topo importava. E ordenando pelo score?

- Mais ou menos igual: As marcas eram os maiores scores, é verdade. Mas o que preenchia os dois ou três lugares que elas deixavam vazios?
- Um pouco melhor: Mais que um pouco. Esses lugares vazios iam para quem tivesse chegado primeiro.
+ Cerca de quatro em cinco: Isso.

---

0,82 nas manhãs de treino, contra 0,53 de antes. O time tinha uma boa ordem o tempo todo e jogou fora para ficar com um sim ou um não. Então tente o barato primeiro.

Nada garantia isso, porque ninguém treina um filtro de sim ou não para pôr as mensagens mais certas na frente. Mesmo assim, aprenda a treinar um ranqueador, porque nas suas mensagens o score cru não tem obrigação nenhuma de ordenar bem.
:::

Fique no linear: toda mensagem ganha o score do mesmo vetor de pesos.

::: formula
\[ \part{h}{h_{\mathbf w}(\mathbf x_1, \dots, \mathbf x_r)} = \part{list}{\big( \part{one}{\langle \mathbf w, \mathbf x_1 \rangle}, \dots, \langle \mathbf w, \mathbf x_r \rangle \big)}. \]

```python
w = (1, -1)
xs = [(2, 0), (1, 3), (0, 1)]
scores = <<list|[<<one|w[0] * a + w[1] * b>> for a, b in xs]>>
print(<<h|scores>>)
```

```text
[2, -2, -1]
```

- one: O score de uma mensagem: multiplique as entradas que se correspondem e some.
  Here: \(1 \cdot 2 + (-1) \cdot 0 = 2\).
- list: Um score por mensagem, todos do mesmo \(\mathbf w\).
  Here: três deles.
- h: A saída do ranqueador; ordenando, sai a caixa de entrada.
  Here: mensagem 1, depois 3, depois 2.
- all: Dê score a toda mensagem com um vetor de pesos só.
  Here: `[2, -2, -1]`.
:::

Por que não procurar simplesmente o melhor \(\mathbf w\)? Porque cutucar \(\mathbf w\) não muda nada até duas mensagens trocarem de lugar, e aí a nota dá um pulo: não há ladeira para descer, e, para muitas perdas de ranking, a busca é computacionalmente difícil. Então, como na perda zero-um, empurre para baixo um substituto que nunca é menor que a perda de verdade.

### Primeiro, ponha um preço numa lista

**Uma lista de marcas custa os lugares que ela desperdiça: a fração das marcas que caíram em mensagem sem importância.** Se todas caíram em mensagem importante, ela custa 0. Se nenhuma caiu, custa 1.

Aqui está uma manhã de oito mensagens, quatro delas importantes, com os scores dos pesos atuais e três marcas para dar (a sala de correio tem cinco).

[[diagram:worst]]

- **A lista do ranqueador** marca os três maiores scores: mensagens 1, 2 e 3. A mensagem 2 é ruído, então a lista custa 1/3.
- **Uma lista que deixaria você satisfeito** marca três mensagens importantes, as três a que o ranqueador dá os maiores scores: 1, 3 e 6. Custa 0.
- **Toda lista possível** ganha dois números: o custo e a **vantagem**, o quanto o total de score dela passa do da lista boa. Um total soma os scores das mensagens marcadas e subtrai o resto, então a vantagem sai como o dobro da diferença entre os scores marcados.
- **O substituto** é o maior custo mais vantagem que alguma lista alcança.

O substituto não pode ser menor que o custo real do ranqueador: nenhuma lista tem total maior que o da lista do ranqueador, então a vantagem dessa lista sobre a boa não é negativa, e a maior soma é pelo menos a da própria lista do ranqueador.

Não precisa testar as 56 listas. Decida quantas marcas vão em mensagem importante: o custo fica então fixo, e aí pegue os maiores scores de cada tipo. Na figura, são quatro casos, de 0 a 3 marcas em mensagem importante, e a pior das quatro listas não é a do ranqueador.

Agora encolha o substituto. O SGD empurra os pesos para longe das mensagens 2 e 4, que só a pior lista marca, e para perto das mensagens 3 e 6, que só a lista boa marca.

### A mesma coisa em letras

Escreva \(\mu_i = \langle \mathbf w, \mathbf x_i \rangle\) para o score da mensagem \(i\), e \(\mathbf y\) para a verdade, \(+1\) importante e \(-1\) não. Uma lista de marcas é \(\mathbf v\), com \(v_i = +1\) marcada e \(-1\) não, e \(V\) guarda as listas permitidas: aqui, as de exatamente três marcas. \(\Delta(\mathbf v, \mathbf y)\) é o que a lista \(\mathbf v\) custa, e \(\sum_i v_i \mu_i\) é o total de score dela. A lista do ranqueador é \(\mathbf b\), a boa é \(\mathbf u\).

::: formula
\[ \part{loss}{\Delta(\mathbf b, \mathbf y)} \le \part{max}{\max_{\mathbf v \in V}} \Big[ \part{bad}{\Delta(\mathbf v, \mathbf y)} + \part{lead}{\sum_{i=1}^r (v_i - u_i)\, \mu_i} \Big]. \]

```python
from itertools import combinations

mu = [1.4, 1.2, 1.0, 0.9, 0.8, 0.1, 0.0, -0.5]
y = [1, -1, 1, -1, -1, 1, 1, -1]
def flags(top):
    return [1 if i in top else -1 for i in range(8)]
V = [flags(top) for top in combinations(range(8), 3)]
u = flags((0, 2, 5))
def cost(v):
    return sum(s == 1 and t == -1 for s, t in zip(v, y)) / 3
def total(v):
    return sum(s * m for s, m in zip(v, mu))
def lead(v):
    return <<lead|total(v) - total(u)>>
b = max(V, key=total)
bound = <<max|max(<<bad|cost(v)>> + lead(v) for v in V)>>
print(len(V), round(<<loss|cost(b)>>, 3), round(bound, 3))
```

```text
56 0.333 2.667
```

- bad: Quanto a lista candidata custa.
  Here: a lista com marcas em 1, 2 e 4 custa 2/3.
- lead: O total de score dela menos o da lista boa, que é a soma da fórmula.
  Here: \(2 \times (3.5 - 2.5) = 2\).
- max: O maior custo mais vantagem entre todas as listas permitidas.
  Here: essa mesma lista, \(2/3 + 2 = 2.667\).
- loss: Quanto custa a lista do próprio ranqueador.
  Here: 1/3.
- all: O custo do ranqueador é no máximo o pior custo mais vantagem.
  Here: \(0.333 \le 2.667\).
:::

Isso é a [perda hinge generalizada](../../17a-multiclass/3-page/3-page.html) da lição 17a, com as listas de marcas no papel das pastas.

Por que não usar a verdade como lista boa? Porque \(\mathbf y\) tem quatro “sim” e toda lista de \(V\) tem três. O argumento compara a lista do ranqueador com outra lista **permitida**, então, com \(\mathbf y\) ali, a cota podia não valer. Por isso \(\mathbf u\) fica com **as mensagens importantes que já têm os maiores scores** (se forem poucas, todas elas mais as melhores do resto). O preço é que \(\mathbf u\) se mexe junto com \(\mathbf w\), o substituto deixa de ser **convexo** e o SGD perde a garantia. Ele continua rodando, um passo por manhã de treino sorteada, e a gente confere o resultado em mensagens novas.

(Existe um caminho convexo: permita **pelo menos** cinco marcas e tome \(\mathbf u = \mathbf y\). Só que aí as marcas não são exatamente as cinco do topo, que é o que a Ana lê.)

Com cinco marcas e 100 mensagens há milhões de listas, mas só seis candidatas, \(a = 0, 1, \dots, 5\). Seis em vez de milhões.

::: fold O que a gente pega emprestado da lição 17a
- Uma mensagem é um vetor \(\mathbf x \in \mathbb R^n\) de contagens de palavras, e uma hipótese multiclasse escolhe um rótulo de um conjunto finito \(\mathcal Y\).
- \(\langle \mathbf u, \mathbf v \rangle\) multiplica as entradas que se correspondem e soma; \(\|\mathbf u\| = \sqrt{\langle \mathbf u, \mathbf u \rangle}\).
- \(\mathbb 1[\text{afirmação}]\) vale 1 quando a afirmação é verdadeira e 0 quando é falsa.
- \(\operatorname{argmax}_y f(y)\) não é o maior valor, é onde ele acontece: o conjunto dos \(y\) que chegam nele, um conjunto porque vários podem empatar.
- A **perda hinge** de um score com sinal \(z\) é \(\max\{0, 1 - z\}\): 0 quando \(z \ge 1\), e cresce 1 a cada unidade abaixo.
- Uma função é **convexa** quando o segmento de reta entre dois pontos do gráfico fica em cima do gráfico ou acima dele, e o máximo de funções convexas é convexo. Ela é **\(\rho\)-Lipschitz** quando mover a entrada de uma distância \(\delta\) muda a saída em no máximo \(\rho\delta\).
- Um **subgradiente** é a inclinação de um plano que passa pelo ponto atual e fica abaixo da função; para um máximo de funções afins, o gradiente de uma peça que alcança o máximo é um. O **SGD** dá um passo contra um subgradiente por exemplo e devolve a média dos seus vetores de pesos.
- A **garantia do conjunto separado** (*hold-out*) da lição 11: para uma hipótese fixada antes de \(m_t\) exemplos novos serem sorteados, e uma perda em \([0, 1]\), o risco verdadeiro fica a \(\sqrt{\log(2/\delta)/(2m_t)}\) da média nesses exemplos, a não ser com probabilidade \(\delta\).
- Um **mapeamento de features sensível à classe** \(\Psi(\mathbf x, y) \in \mathbb R^d\) descreve uma mensagem junto com um rótulo candidato, e \(\langle \mathbf w, \Psi(\mathbf x, y) \rangle\) é o score desse rótulo. \(\Delta(y', y) \ge 0\) é o custo de dizer \(y'\) quando a verdade é \(y\), com \(\Delta(y,y) = 0\).

O preditor linear multiclasse devolve o rótulo com o maior score:

::: formula
\[ \part{h}{h_{\mathbf w}(\mathbf x)} = \part{arg}{\operatorname*{argmax}_{y \in \mathcal Y}} \part{score}{\langle \mathbf w, \Psi(\mathbf x, y) \rangle}. \]

```python
psi = {"work": (2, 0), "personal": (0, 1), "promotions": (1, 1)}
w = (1, 3)
score = {y: <<score|w[0] * v[0] + w[1] * v[1]>> for y, v in psi.items()}
print(<<h|<<arg|max(score, key=score.get)>>>>)
```

```text
promotions
```

- score: Um número por rótulo candidato.
  Here: 2, 3 e 4.
- arg: Não é o maior score, é o rótulo onde ele acontece.
  Here: promoções.
- h: A predição.
  Here: promoções.
- all: Dê score a todo rótulo e devolva o vencedor.
  Here: `promotions`.
:::

O substituto convexo desse preditor é a **perda hinge generalizada**:

::: formula
\[ \begin{aligned} &\part{l}{\ell(\mathbf w, (\mathbf x, y))} = \\ &\quad \part{max}{\max_{y' \in \mathcal Y}} \big( \part{cost}{\Delta(y', y)} + \part{lead}{\langle \mathbf w, \Psi(\mathbf x, y') - \Psi(\mathbf x, y) \rangle} \big). \end{aligned} \]

```python
C = [[0, .5, .5, 1], [.5, 0, .5, 1], [.2, .2, 0, .2],
     [.5, .5, .2, 0]]
scores, y = [1, 0, 0, 2], 0
terms = [<<cost|C[y][yp]>> + <<lead|scores[yp] - scores[y]>> for yp in range(4)]
loss = <<max|max(terms)>>
print(terms, <<l|loss>>)
```

```text
[0, -0.5, -0.5, 2] 2
```

- lead: Quanto o rival \(y'\) passa da verdade; negativo se fica atrás.
  Here: spam passa trabalho por 1.
- cost: Quanto custaria responder \(y'\).
  Here: 1 para uma mensagem de trabalho mandada para o spam.
- max: O pior rival. O rival \(y' = y\) contribui com 0, então a perda nunca é negativa.
  Here: spam, com 2.
- l: A perda nesta mensagem.
  Here: 2.
- all: O custo do pior rival mais a vantagem dele sobre o rótulo certo.
  Here: `2`.
:::

A lição 17a provou quatro fatos, e esta lição usa os quatro. A perda é pelo menos o custo da predição, \(\ell(\mathbf w, (\mathbf x, y)) \ge \Delta(h_{\mathbf w}(\mathbf x), y)\). É convexa em \(\mathbf w\). É \(\rho\)-Lipschitz com \(\rho = \max_{y'} \|\Psi(\mathbf x, y') - \Psi(\mathbf x, y)\|\). E um passo de SGD precisa de um argmax: ache o rival \(\hat y\) que alcança o máximo e dê o passo contra \(\Psi(\mathbf x, \hat y) - \Psi(\mathbf x, y)\). As garantias dependem de \(\rho\) e de uma cota \(B\) no comprimento de \(\mathbf w\), e não explicitamente do número de rótulos.
:::

::: fold As listas de marcas por inteiro: todas as medidas, a prova e o algoritmo
A medida depende dos scores só pelas marcas que eles induzem:

::: formula
\[ \part{b}{b(\mathbf y')} = \big( \part{one}{\operatorname{sign}(\part{gap}{y'_1 - \theta})}, \dots, \operatorname{sign}(y'_r - \theta) \big) \in \part{set}{\{\pm 1\}^r}. \]

```python
yp, theta = (0.9, -0.2, 0.3), 0
b = tuple(<<one|1 if <<gap|s - theta>> > 0 else -1>> for s in yp)
print(<<b|b>>, all(f in <<set|(-1, 1)>> for f in b))
```

```text
(1, -1, 1) True
```

- gap: Quanto um score está acima do limiar.
  Here: 0,9.
- one: Marcada ou não.
  Here: \(+1\).
- set: Todas as listas de comprimento \(r\) feitas de \(+1\) e \(-1\).
  Here: uma das oito.
- b: As decisões que o limiar toma.
  Here: \((1, -1, 1)\).
- all: A lista de marcadas e não marcadas.
  Here: `(1, -1, 1)`.
:::

Para cada medida existe um conjunto \(V \subseteq \{\pm 1\}^r\) tal que as marcas são a vencedora de uma disputa:

::: formula
\[ \part{b}{b(\mathbf y')} = \part{arg}{\operatorname*{argmax}_{\mathbf v \in V}} \part{total}{\sum_{i=1}^r v_i\, y'_i}. \]

```python
from itertools import product

yp = (0.9, -0.2, 0.3)
V = list(product((-1, 1), repeat=3))
total = lambda v: <<total|sum(a * b for a, b in zip(v, yp))>>
best = <<arg|max(V, key=total)>>
V3 = [v for v in V if v.count(1) >= 3]
print(<<b|best>>, round(total(best), 2), max(V3, key=total))
```

```text
(1, -1, 1) 1.4 (1, 1, 1)
```

- total: Some os scores das marcadas e subtraia os do resto.
  Here: de \(-1.4\) a \(1.4\).
- arg: A lista permitida com o maior total.
  Here: entre todas as oito.
- b: São as próprias marcas.
  Here: \((1, -1, 1)\); se pelo menos três têm que ser marcadas, \((1, 1, 1)\).
- all: Aplicar um limiar é escolher a lista permitida que mais concorda com os scores.
  Here: `(1, -1, 1)`.
:::

Qual \(V\)? Para \(\theta = 0\), todo o \(\{\pm 1\}^r\): cada \(v_i\) é escolhido sozinho e pega o sinal de \(y'_i\). Para precisão em \(k\), \(V_{\ge k}\), as listas com pelo menos \(k\) entradas \(+1\): o argmax marca todo score positivo, e as \(k\) do topo se menos de \(k\) são positivos, então \(a + b \ge k\). Para recall em \(k\), \(V_{\le k}\), no máximo \(k\). Para marcar exatamente as \(k\) do topo, as listas com exatamente \(k\). (Conferir esses limiares é um bom exercício.)

(Um mapa de features no estilo da lição 16 pode entrar na frente do ranqueador; a gente deixa simples.) A classe de todos os ranqueadores lineares é \(\mathcal H_W = \{h_{\mathbf w} : \mathbf w \in W\}\), e o ERM nas manhãs de treino \((\bar{\mathbf x}_1, \mathbf y_1), \dots, (\bar{\mathbf x}_m, \mathbf y_m)\), cada uma com o próprio comprimento \(r_i\), minimizaria \(\sum_i \Delta(h_{\mathbf w}(\bar{\mathbf x}_i), \mathbf y_i)\).

**A cota convexa, quando a verdade é permitida.** Escreva \(\mathbf b = b(h_{\mathbf w}(\bar{\mathbf x}))\) para as marcas do ranqueador e \(\mu_i = \langle \mathbf w, \mathbf x_i \rangle\) para os scores, e suponha \(\mathbf y \in V\). Então

::: formula
\[ \begin{aligned} &\part{first}{\Delta(h_{\mathbf w}(\bar{\mathbf x}), \mathbf y)} = \Delta(\mathbf b, \mathbf y) \\ &\le \part{second}{\Delta(\mathbf b, \mathbf y) + \sum_{i=1}^r (b_i - y_i) \mu_i} \\ &\le \part{third}{\max_{\mathbf v \in V} \Big[ \Delta(\mathbf v, \mathbf y) + \sum_{i=1}^r (v_i - y_i) \mu_i \Big]}. \end{aligned} \]

```python
from itertools import product

mu, y = (0.9, -0.2, 0.3), (1, 1, -1)
def f1_loss(v):
    a = sum(s == 1 and t == 1 for s, t in zip(v, y))
    b = sum(s == 1 and t == -1 for s, t in zip(v, y))
    return 1 - 2 * a / (a + b + y.count(1))
lead = lambda v: sum((s - t) * m for s, t, m in zip(v, y, mu))
flags = tuple(1 if m > 0 else -1 for m in mu)
first = <<first|f1_loss(flags)>>
second = <<second|first + lead(flags)>>
V = list(product((-1, 1), repeat=3))
third = <<third|max(f1_loss(v) + lead(v) for v in V)>>
print(round(first, 2), round(second, 2), round(third, 2))
```

```text
0.5 1.5 1.5
```

- first: A perda das marcas do ranqueador. A medida só enxerga \(b\), e é por isso que a primeira linha é uma igualdade.
  Here: perda F₁ em \(\theta = 0\), com \(a = b = c = 1\): 0,5.
- second: Some um número que não pode ser negativo: \(b\) venceu a disputa em \(V\), e \(\mathbf y\) está em \(V\).
  Here: a vantagem é 1,0, o total 1,5.
- third: Pegue a pior lista permitida.
  Here: as próprias marcas são a pior, 1,5.
- all: Uma perda, depois um número maior, depois um convexo que é pelo menos tão grande.
  Here: `0.5 1.5 1.5`.
:::

O lado direito é um máximo de funções afins de \(\mathbf w\), então é convexo. (Sem \(\mathbf y \in V\), ponha qualquer \(\mathbf u \in V\) no lugar de \(\mathbf y\): as mesmas duas desigualdades valem.)

**Achando a pior lista.** Suponha que a medida seja uma função de \(a, b, c, d\), e que \(V\) sejam todas as listas cujos \(a\) e \(b\) satisfazem uma condição, como \(a + b \le k\). Agrupe as candidatas: \(\bar Y_{a,b}\) contém as listas com exatamente \(a\) mensagens importantes e \(b\) sem importância marcadas com \(+1\). Toda lista está em exatamente um grupo, e, como \(V\) é definido por \(a\) e \(b\), um grupo está inteiro dentro de \(V\) ou inteiro fora. Dentro de um grupo, \(c = P - a\) e \(d = N - b\) são fixos (\(P\) mensagens importantes e \(N\) sem importância), então \(\Delta\) é constante, e \(\sum_i y_i \mu_i\) nunca depende de \(\mathbf v\). Só falta maximizar \(\sum_i v_i \mu_i\), e

\[ \sum_{i} v_i \mu_i = \sum_{i:\, v_i = 1} \mu_i - \sum_{i:\, v_i = -1} \mu_i = 2\sum_{i:\, v_i = 1} \mu_i - \sum_i \mu_i. \]
Tip: Os scores marcados menos os outros é o dobro dos marcados menos todos, e “todos” não depende das marcas.

Com \(\mu = (2, -1, 0.5)\) e \(\mathbf v = (+1, -1, +1)\), as duas pontas dão 3,5: \(2 + 1 + 0.5\) e \(2 \cdot 2.5 - 1.5\).

Então ponha os \(+1\) nos maiores scores: as \(a\) importantes mais altas e as \(b\) sem importância mais altas. As duas escolhas não se atrapalham.

```
BipartiteArgmax(μ_1..μ_r, y_1..y_r, Δ, allowed):
  P ← número de i com y_i = +1;  N ← número com y_i = −1
  ordene as mensagens importantes por μ, maior primeiro: i_1, ..., i_P
  ordene as outras do mesmo jeito: j_1, ..., j_N
  best ← −∞
  for a = 0, 1, ..., P:
    c ← P − a
    for b = 0, 1, ..., N com allowed(a, b):
      d ← N − b
      v ← +1 em i_1..i_a e j_1..j_b, −1 no resto
      α ← Δ(a, b, c, d) + Σ_i v_i μ_i
      if α ≥ best:  best ← α;  v* ← v
  return v*
```

Ordenar custa \(O(r \log r)\), e há \((P+1)(N+1)\) grupos. Montar cada lista e a soma dela do zero custa \(O(r)\), então \(O(PNr)\) no total; com somas acumuladas das duas listas ordenadas, cada soma é \(O(1)\) e o total é \(O(r \log r + PN)\). O espaço é \(O(r)\). Aqui está contra todas as 256 listas, para a perda F₁:

```python
import itertools
import random

rng, r = random.Random(0), 8
mu = [rng.gauss(0, 1) for _ in range(r)]
y = [1, 1, -1, -1, -1, 1, -1, -1]
def delta(v):
    a = sum(s == 1 and t == 1 for s, t in zip(v, y))
    b = sum(s == 1 and t == -1 for s, t in zip(v, y))
    return 1 - 2 * a / (a + b + y.count(1))
def obj(v):
    lin = sum((s - t) * m for s, t, m in zip(v, y, mu))
    return delta(v) + lin
brute = max(map(obj, itertools.product((-1, 1), repeat=r)))
top = lambda lab: sorted((i for i in range(r) if y[i] == lab),
                         key=lambda i: -mu[i])
pos, neg = top(1), top(-1)
v = lambda a, b: [1 if i in pos[:a] + neg[:b] else -1
                  for i in range(r)]
best = max(obj(v(a, b)) for a in range(len(pos) + 1)
           for b in range(len(neg) + 1))
print(round(brute, 4), round(best, 4))
```

Ele imprime `4.7035 4.7035`: 24 grupos percorridos, o mesmo ótimo de 256 listas. (\(2a + b + c = a + b + P\), e é por isso que o código pode escrever F₁ daquele jeito.)
:::

::: fold O mesmo truque para a contagem de pares
Aqui não precisa de disputa, porque a perda de Kendall já é uma soma em pares. Pegue um par \(i < j\) e escreva \(s = \operatorname{sign}(y_i - y_j)\). Quando \(s \neq 0\), os scores discordam da verdade exatamente quando \(s\,(y'_i - y'_j) \le 0\). Quando \(s = 0\), o lado direito abaixo é 1, que é pelo menos o termo verdadeiro. Então, em todo caso,

\[ \mathbb 1\big[ \operatorname{sign}(y'_i - y'_j) \neq \operatorname{sign}(y_i - y_j) \big] \le \mathbb 1\big[ s\,(y'_i - y'_j) \le 0 \big]. \]
Tip: Um par que a perda de Kendall conta é sempre contado pelo teste de um número só da direita.

```python
sign = lambda a: (a > 0) - (a < 0)
for dy in (1, 0, -1):
    for dyp in (1.0, 0.0, -1.0):
        left = int(sign(dyp) != sign(dy))
        right = int(sign(dy) * dyp <= 0)
        if left != right:
            print(dy, dyp, left, right)
```

Ele imprime `0 0.0 0 1` e mais nada: dos nove casos, os dois lados só diferem quando os dois estão empatados, e aí o lado direito é o maior.

Num ranqueador linear, \(y'_i - y'_j = \langle \mathbf w, \mathbf x_i - \mathbf x_j \rangle\). E, para qualquer número \(z\), \(\mathbb 1[z \le 0] \le \max\{0, 1 - z\}\): se \(z \le 0\), o lado direito é pelo menos 1, senão o lado esquerdo é 0. Com \(z = s\langle \mathbf w, \mathbf x_i - \mathbf x_j \rangle\), a média nos pares dá

::: formula
\[ \begin{aligned} &\part{loss}{\Delta(h_{\mathbf w}(\bar{\mathbf x}), \mathbf y)} \le \\ &\part{avg}{\frac{2}{r(r-1)} \sum_{i=1}^{r-1} \sum_{j=i+1}^r} \\ &\quad \part{hinge}{\max\big\{0,\ 1 - \part{signed}{\operatorname{sign}(y_i - y_j) \langle \mathbf w, \mathbf x_i - \mathbf x_j \rangle}\big\}}. \end{aligned} \]

```python
sign = lambda a: (a > 0) - (a < 0)
w, xs, y = (1, -1), [(2, 0), (1, 3), (0, 1)], (2, 3, 1)
mu = [w[0] * a + w[1] * b for a, b in xs]
P = [(i, j) for i in range(3) for j in range(i + 1, 3)]
wrong = [sign(mu[i] - mu[j]) != sign(y[i] - y[j]) for i, j in P]
loss = <<loss|sum(wrong) / len(P)>>
bound = <<avg|sum(<<hinge|max(0, 1 - <<signed|sign(y[i] - y[j]) * (mu[i] - mu[j])>>)>>
            for i, j in P) / len(P)>>
print(round(loss, 3), round(bound, 3))
```

```text
0.667 2.333
```

- signed: A diferença de score do par, positiva quando a ordem está certa.
  Here: \(-4\), \(3\) e \(-1\).
- hinge: Zero só quando a diferença está certa e é de pelo menos 1.
  Here: 5, 0 e 2.
- avg: A média nos pares, como a própria perda.
  Here: \(7/3\).
- loss: A perda tau de Kendall.
  Here: dois dos três pares estão errados.
- all: A contagem de pares é no máximo a hinge média dos pares, que também cobra dos pares certos por menos de 1.
  Here: \(0.667 \le 2.333\).
:::

Cada termo é uma hinge em \(\mathbf w\), logo convexo, e é \(\|\mathbf x_i - \mathbf x_j\|\)-Lipschitz porque \(|s| \le 1\). Uma média de funções convexas e \(\rho\)-Lipschitz é convexa e \(\rho\)-Lipschitz, então esse substituto é convexo com \(\rho \le \max_{i,j} \|\mathbf x_i - \mathbf x_j\|\), e o SGD se aplica direto.

Isso resolve a AUC também. Com rótulos de sim ou não, um par com \(y_i = y_j\) tem \(s = 0\), então a hinge dele é \(\max\{0, 1 - 0\} = 1\), seja qual for \(\mathbf w\). O substituto é então uma constante mais a hinge só nos pares mistos.
:::

::: fold O mesmo truque para a NDCG: ordens inteiras como rótulos
A NDCG só enxerga os scores pela ordem, o que parece um caso perdido para um método de gradiente. A saída é que ordenar também é uma disputa. Seja \(V\) o conjunto de todas as permutações de \([r] = \{1, \dots, r\}\), escritas como vetores \(\mathbf v \in [r]^r\) com entradas distintas. Se as entradas de \(\mathbf y'\) são distintas, então

::: formula
\[ \part{pi}{\pi(\mathbf y')} = \part{arg}{\operatorname*{argmax}_{\mathbf v \in V}} \part{total}{\sum_{i=1}^r v_i\, y'_i}. \]

```python
import itertools
import random

rng, r = random.Random(0), 6
pi = lambda y: tuple(sorted(y).index(v) + 1 for v in y)
agree = 0
for _ in range(1_000):
    yp = [rng.gauss(0, 1) for _ in range(r)]
    V = itertools.permutations(range(1, r + 1))
    best = <<arg|max(V, key=lambda v: <<total|sum(a * b for a, b in zip(v, yp))>>)>>
    agree += best == <<pi|pi(yp)>>
print(agree)
```

```text
1000
```

- total: O número de posição de cada mensagem vezes o score dela, somados.
  Here: para os scores \((0.3, -1, 2)\) nas posições \((2, 1, 3)\), \(0.6 - 1 + 6 = 5.6\).
- arg: A melhor de todas as \(r!\) maneiras de distribuir as posições.
  Here: são 720 por vetor.
- pi: Ordenar.
  Here: bate todas as vezes.
- all: A ordem que os scores induzem é a distribuição de posições com o maior “posição vezes score”.
  Here: `1000` em 1000.
:::

A maior posição vai para o maior score, e assim por diante. Provar isso é o problema do final.

Agora defina \(\Psi(\bar{\mathbf x}, \mathbf v) = \sum_{i=1}^r v_i \mathbf x_i\). Então

\[ \begin{aligned} \pi(h_{\mathbf w}(\bar{\mathbf x})) &= \operatorname*{argmax}_{\mathbf v \in V} \sum_{i=1}^r v_i \langle \mathbf w, \mathbf x_i \rangle \\ &= \operatorname*{argmax}_{\mathbf v \in V} \Big\langle \mathbf w, \sum_{i=1}^r v_i \mathbf x_i \Big\rangle \\ &= \operatorname*{argmax}_{\mathbf v \in V} \langle \mathbf w, \Psi(\bar{\mathbf x}, \mathbf v) \rangle. \end{aligned} \]
Tip: Primeiro o fato da ordenação com os scores lineares; depois a soma entra no produto interno, que é linear; depois o vetor de dentro ganha um nome.

Ou seja, um ranqueador linear é um preditor linear multiclasse cujos rótulos são permutações. Escreva \(\Delta(\mathbf v, \mathbf y)\) para a perda NDCG da ordem \(\mathbf v\) (pode, já que \(\pi(\mathbf v) = \mathbf v\)). Chame a ordem prevista de \(\mathbf p = \pi(h_{\mathbf w}(\bar{\mathbf x}))\), a verdadeira de \(\mathbf t = \pi(\mathbf y)\) e os scores de \(\mu_i = \langle \mathbf w, \mathbf x_i \rangle\). A dedução da hinge generalizada vale palavra por palavra:

::: formula
\[ \begin{aligned} &\part{first}{\Delta(h_{\mathbf w}(\bar{\mathbf x}), \mathbf y)} \\ &\le \part{second}{\Delta(\mathbf p, \mathbf y) + \langle \mathbf w, \Psi(\bar{\mathbf x}, \mathbf p) - \Psi(\bar{\mathbf x}, \mathbf t) \rangle} \\ &\le \max_{\mathbf v \in V} \big[ \Delta(\mathbf v, \mathbf y) + \langle \mathbf w, \Psi(\bar{\mathbf x}, \mathbf v) - \Psi(\bar{\mathbf x}, \mathbf t) \rangle \big] \\ &= \part{third}{\max_{\mathbf v \in V} \Big[ \Delta(\mathbf v, \mathbf y) + \sum_{i=1}^r (v_i - t_i) \mu_i \Big]}. \end{aligned} \]

```python
import itertools
import math

r, k, y, mu = 3, 2, (2, 3, 1), [2, -2, -1]
D = lambda i: 1 / math.log2(r - i + 2) if i > r - k else 0
pos = lambda s: tuple(sorted(s).index(a) + 1 for a in s)
G = lambda v: sum(D(vi) * yi for vi, yi in zip(v, y))
loss = lambda v: 1 - G(v) / G(pos(y))
best = pos(y)
lead = lambda v: sum((vi - p) * m for vi, p, m in zip(v, best, mu))
first = <<first|loss(pos(mu))>>
second = <<second|first + lead(pos(mu))>>
third = <<third|max(loss(v) + lead(v)
            for v in itertools.permutations((1, 2, 3)))>>
print(round(first, 3), round(second, 3), round(third, 3))
```

```text
0.383 5.383 5.383
```

- first: A perda NDCG da ordem do ranqueador.
  Here: 0,383.
- second: A ordem prevista maximiza \(\langle \mathbf w, \Psi(\bar{\mathbf x}, \cdot) \rangle\), então a diferença somada não é negativa.
  Here: mais 5.
- third: A pior ordem de todas, com \(\Psi\) escrito como soma.
  Here: a própria ordem prevista.
- all: A perda NDCG é no máximo a pior “perda mais vantagem de score” entre todas as ordens.
  Here: \(0.383 \le 5.383\).
:::

O lado direito é um máximo de funções afins de \(\mathbf w\), logo convexo.
:::

::: fold A pior ordem da NDCG é um problema de atribuição, e um programa linear
Um passo de SGD precisa do \(\mathbf v\) que alcança esse máximo. Escreva \(\mu_i = \langle \mathbf w, \mathbf x_i \rangle\). O termo \(-\sum_i \pi(\mathbf y)_i \mu_i\) não depende de \(\mathbf v\), então jogue fora. O 1 em \(\Delta(\mathbf v, \mathbf y) = 1 - \sum_i D(v_i) y_i / G(\mathbf y, \mathbf y)\) também não depende. O que sobra é maximizar \(\sum_i ( \mu_i v_i - D(v_i)\, y_i / G(\mathbf y, \mathbf y) )\), que é o mesmo que

::: formula
\[ \begin{aligned} &\part{arg}{\operatorname*{argmin}_{\mathbf v \in V}} \sum_{i=1}^r \big( \part{alpha}{\alpha_i} v_i + \part{beta}{\beta_i} D(v_i) \big), \\ &\alpha_i = \part{alpha}{-\mu_i}, \quad \beta_i = \part{beta}{\frac{y_i}{G(\mathbf y, \mathbf y)}}. \end{aligned} \]

```python
import itertools
import math
import random

rng, r, k = random.Random(0), 5, 3
D = lambda i: 1 / math.log2(r - i + 2) if i > r - k else 0
y = [rng.randint(0, 3) for _ in range(r)]
mu = [rng.gauss(0, 1) for _ in range(r)]
pi_y = tuple(sorted(range(r), key=lambda i: y[i]).index(i) + 1
             for i in range(r))
G = lambda v: sum(D(vi) * yi for vi, yi in zip(v, y))
V = list(itertools.permutations(range(1, r + 1)))
hinge = lambda v: 1 - G(v) / G(pi_y) + sum(
    (vi - p) * m for vi, p, m in zip(v, pi_y, mu))
alpha = <<alpha|[-m for m in mu]>>
beta = <<beta|[yi / G(pi_y) for yi in y]>>
def cost(v):
    return sum(a * vi + b * D(vi) for a, vi, b in zip(alpha, v, beta))
print(y, max(V, key=hinge) == <<arg|min(V, key=cost)>>)
```

```text
[3, 3, 0, 2, 3] True
```

- alpha: Um score alto deixa isso muito negativo, o que premia uma posição alta.
  Here: \(\mu = (2, -2, -1)\) daria \(\alpha = (-2, 2, 1)\).
- beta: A fatia da mensagem no ganho ideal. Ela cobra por dar um desconto grande a uma mensagem relevante, porque o máximo caça ordens com perda grande.
  Here: relevâncias \((3,1,2)\) com \(k = 2\) dão ganho ideal 4,26 e \(\beta = (0.70, 0.23, 0.47)\).
- arg: O jeito mais barato de distribuir as posições.
  Here: é a pior ordem do substituto.
- all: A ordem que mais viola é a atribuição mais barata de posições.
  Here: `True`.
:::

Pense na mensagem \(i\) como uma tarefa e na posição \(j\) como um trabalhador, com \(A_{i,j} = j\alpha_i + D(j)\beta_i\) o custo de juntar os dois: o **problema de atribuição**. Ele tem algoritmos eficientes, entre eles o método húngaro, e é também um programa linear. Codifique uma atribuição como uma matriz \(B \in \{0,1\}^{r \times r}\) com \(B_{i,j} = 1\) quando a mensagem \(i\) pega a posição \(j\). Uma posição por mensagem e uma mensagem por posição quer dizer que toda linha e toda coluna somam 1: uma **matriz de permutação**. O problema é

::: formula
\[ \part{min}{\min_{B}} \part{cost}{\langle A, B \rangle} \quad \text{sujeito a } \part{perm}{B \text{ é uma matriz de permutação}}. \]

```python
A = [[1, 4], [3, 2]]
perms = <<perm|[[[1, 0], [0, 1]], [[0, 1], [1, 0]]]>>
cells = [(i, j) for i in range(2) for j in range(2)]
costs = [<<cost|sum(A[i][j] * B[i][j] for i, j in cells)>> for B in perms]
print(costs, <<min|min(costs)>>)
```

```text
[3, 7] 3
```

- cost: Some os custos das células escolhidas de fato: a versão em matriz do produto interno.
  Here: \(1 + 2\) ou \(4 + 3\).
- perm: Uma célula em cada linha e em cada coluna.
  Here: as duas maneiras para \(r = 2\).
- min: A mais barata delas.
  Here: 3.
- all: Escolha uma célula por linha e coluna de modo que o total seja o menor.
  Here: `[3, 7] 3`.
:::

É a regra do 0 ou 1 que impede isso de ser um programa linear. Tire essa regra: uma matriz de entradas não negativas em que cada linha e cada coluna somam 1 é **duplamente estocástica**, e o problema relaxado é

\[ \min_{B} \langle A, B \rangle \quad \text{sujeito a } B \text{ duplamente estocástica}. \]
Tip: O mesmo custo, mas agora cada linha pode espalhar o seu 1 por várias células: um programa linear.

No exemplo \(2 \times 2\), toda matriz duplamente estocástica é \(\begin{pmatrix} p & 1-p \\ 1-p & p \end{pmatrix}\), com custo \(3p + 7(1-p)\), mínimo em \(p = 1\). Não é por acaso, graças a um teorema clássico que a gente usa sem provar.

**Teorema (Birkhoff e von Neumann).** Pegue qualquer média ponderada de matrizes de permutação \(r \times r\), com pesos não negativos que somam 1: ela é duplamente estocástica. E toda matriz duplamente estocástica pode ser escrita assim. Em resumo, as matrizes duplamente estocásticas são a envoltória convexa das matrizes de permutação.

**Lema (a relaxação é exata).** Alguma solução ótima do problema relaxado é uma matriz de permutação, e ela é ótima também para o problema de atribuição.

A ideia numa linha: uma mistura custa a média ponderada dos ingredientes, então algum ingrediente sai pelo menos tão barato quanto a mistura.

*Prova.* Seja \(B\) uma solução ótima do problema relaxado. Pelo teorema, \(B = \sum_i \gamma_i C_i\), com cada \(C_i\) uma matriz de permutação, cada \(\gamma_i > 0\) e \(\sum_i \gamma_i = 1\). Cada \(C_i\) é duplamente estocástica, então é viável, e, como \(B\) é ótima, \(\langle A, B \rangle \le \langle A, C_i \rangle\) para todo \(i\). Suponha que a desigualdade fosse estrita para todo \(i\). Então

\[ \begin{aligned} \langle A, B \rangle &= \Big\langle A, \sum_i \gamma_i C_i \Big\rangle = \sum_i \gamma_i \langle A, C_i \rangle \\ &> \sum_i \gamma_i \langle A, B \rangle = \langle A, B \rangle, \end{aligned} \]
Tip: Escreva B como a mistura, tire os pesos para fora, use a suposta desigualdade estrita em cada termo (os pesos são positivos), e os pesos voltam a somar 1: B seria mais barata que ela mesma.

uma contradição. Então algum \(C_i\) tem \(\langle A, C_i \rangle = \langle A, B \rangle\). Ele é viável no problema relaxado com o valor ótimo, logo é ótimo ali. E toda matriz de permutação \(C\) é viável no problema relaxado, então \(\langle A, C_i \rangle = \langle A, B \rangle \le \langle A, C \rangle\): \(C_i\) é ótima também para o problema de atribuição. \(\blacksquare\)

[[diagram:assignment]]

A mistura da figura, numa tabela de custos \(4 \times 4\) aleatória:

```python
import itertools
import random

rng, r = random.Random(0), 4
A = [[rng.randint(0, 9) for _ in range(r)] for _ in range(r)]
perms = list(itertools.permutations(range(r)))
cost = lambda v: sum(A[i][v[i]] for i in range(r))
picks = rng.sample(perms, 3)
gamma = [0.5, 0.3, 0.2]
B = [[sum(g * (v[i] == j) for g, v in zip(gamma, picks))
      for j in range(r)] for i in range(r)]
AB = sum(A[i][j] * B[i][j] for i in range(r) for j in range(r))
print([sum(row) for row in B], [sum(col) for col in zip(*B)])
print(round(AB, 2), [cost(v) for v in picks])
print(min(map(cost, perms)))
```

Ele imprime `[1.0, 1.0, 1.0, 1.0] [1.0, 1.0, 1.0, 1.0]`, depois `19.6 [17, 23, 21]` e depois `13`. A mistura custa 19,6, a média ponderada de 17, 23 e 21, e nenhuma mistura sai mais barata que a melhor permutação de todas.

Uma confusão comum: “tirar a regra do 0 ou 1 dá uma ordem fracionária que não serve para nada”. O lema diz que alguma solução ótima do programa relaxado é uma matriz de permutação.
:::

## Conserte o bug

Hora de entregar. Cada manhã tem 100 mensagens, cerca de 15 importantes: uns poucos alertas gritantes e, em maior número, mensagens comuns de colegas que mal se distinguem do ruído. Cada mensagem são dois números, mais ou menos o quanto ela soa urgente e o quanto o remetente é conhecido. Essas mensagens são inventadas, e a gente escolheu este conjunto depois de testar outros em que os ranqueadores empatavam, então não espere essas diferenças nas suas mensagens.

Há quatro ranqueadores na mesa: o filtro com os “sim” no topo, o mesmo filtro ordenado pelo score cru, um ranqueador de pares e um ranqueador do top 5. O ranqueador de pares pede que cada mensagem importante tenha pelo menos 1 ponto de score a mais que cada mensagem sem importância da mesma manhã, paga uma hinge quando não passa e deixa o SGD descer isso.

A Ana quer por escrito, do jeito da [lição 11](../../11-model-selection/3-page/3-page.html): congele o ranqueador e depois teste em manhãs novas. A precisão em 5 de uma manhã fica entre 0 e 1, então, depois de \(n\) manhãs, o valor verdadeiro é pelo menos a média medida menos uma folga. Os seus três certificados repartem o risco \(\delta = 0.05\) por igual, como a cota da união da lição 1 reparte o risco entre as hipóteses suspeitas.

::: formula
\[ \part{cert}{\text{certificado}} = \part{meas}{\text{medido}} - \part{margin}{\sqrt{\frac{\log(2 \cdot 3/\part{delta}{\delta})}{2\,\part{n}{n}}}}. \]

```python
import math

<<delta|delta = 0.05>>
<<meas|measured = 0.60>>
for <<n|n in (50, 200)>>:
    <<margin|margin = math.sqrt(math.log(2 * 3 / delta) / (2 * n))>>
    print(n, round(margin, 3), round(<<cert|measured - margin>>, 3))
```

```text
50 0.219 0.381
200 0.109 0.491
```

- delta: A chance que você aceita de uma promessa estar errada, nos três certificados juntos.
  Here: 0,05.
- n: As manhãs novas por trás deste certificado. Escolha antes de olhar.
  Here: 50 ou 200.
- margin: A folga, que encolhe como um sobre a raiz quadrada de \(n\). \(\log\) é o logaritmo natural, e o 3 paga pelas três tentativas.
  Here: 0,219 e depois 0,109.
- meas: O que o ranqueador congelado tirou nessas manhãs.
  Here: 0,60, um valor inventado para o exemplo.
- cert: O que você pode assinar.
  Here: 0,491 com 200 manhãs.
- all: O valor medido, menos uma faixa que manhãs novas afinam.
  Here: as duas linhas impressas.
:::

[[lab-act2]]

Então o que o treino comprou? Aqui, menos do que você esperava: 0,83 contra o 0,82 do score cru, uma diferença que uma semana de mensagens não conseguiria separar. Já o ranqueador de pares, treinado com capricho para a coisa errada, ganha desse score cru nos pares e perde nas cinco do topo. **Um ranqueador treinado para uma nota não promete nada sobre outra**, em nenhum dos dois sentidos. Tente o barato primeiro e certifique o que você entregar.

## Resumindo, e o próximo bug

::: recap
- Uma ordem ganha nota na comparação com o que importava. A contagem de pares pesa todos os pares igual; a precisão em \(k\) olha só o topo.
- O treino usa um substituto: o custo das marcas do ranqueador é no máximo o pior “custo mais vantagem sobre uma lista que deixaria você satisfeito”. Se essa lista é a verdade, o substituto é convexo. Com cinco lugares e 15 mensagens importantes, a lista não tem como ser a verdade, então confira em mensagens novas.
- Tente o barato primeiro: um score que você já tem pode ordenar bem. Certifique o número que o seu leitor vê; um certificado de acurácia não diz nada sobre as cinco do topo.
:::

As mensagens importantes estavam no topo, com certificado, quando chegou uma carta do compliance. A partir do próximo trimestre, **toda decisão de filtragem tem que ser explicada**: uma pessoa precisa conseguir ler por que uma mensagem foi arquivada onde foi e conferir se o motivo é aceitável.

Você abriu o ranqueador de que tinha tanto orgulho. Ele é uma lista de pesos, milhares deles na sala de correio de verdade. “Por que isto está no spam?” “Porque esta soma de nove mil produtos ganhou daquela.” Ninguém vai assinar isso. Existe um tipo de filtro que uma pessoa consiga ler, uma sequência curta de perguntas de sim ou não, e que ainda dê para aprender?

## Ainda com fôlego?

### Onde o pessoal escorrega

**“98% de acurácia quer dizer que as mensagens importantes são achadas.”** Não: com 2% das mensagens importantes, dizer não para tudo tira 98%.

**“Precisão em 5 vem de graça com um bom classificador.”** Não: um classificador é treinado nas respostas de sim ou não. As marcas dele não têm ordem entre si, e nada promete que os scores ordenem bem o topo.

**“Menos pares errados quer dizer um topo melhor.”** Não: no primeiro laboratório, uma lista com 12 de 21 pares certos pode não ter nada importante nas três do topo, e uma lista com só 7 pode ter o servidor em primeiro.

### Teste o que ficou

Escreva as suas respostas, com os motivos, antes de abrir.

**1.** Na manhã de dez mensagens, a mensagem 6 (importante) passa do score \(-0.4\) para \(1.0\). Dos 21 pares mistos, 17 estavam na ordem. O que acontece com essa contagem e com a precisão em 3? Por que as duas não andam juntas?

::: fold Confira a resposta da pergunta 1
A mensagem 6 passa por cima das mensagens 4 e 5, as duas sem importância, então mais dois pares ficam na ordem: \(19/21\). A precisão em 3 continua em \(2/3\): a mensagem 6 tomou o terceiro lugar da mensagem 3, que também era importante. A contagem de pares enxerga toda subida; a precisão em 3 só enxerga quem está nos três lugares.
:::

**2.** Em 200 manhãs novas, um ranqueador mede 0,68 em precisão em 5. Com um certificado só, em \(\delta = 0.05\), dá para certificar 0,6? De quantas manhãs um 0,68 medido precisaria? E por que nenhum número de manhãs certifica 0,6 para um ranqueador cuja precisão em 5 medida fica perto de 0,55?

::: fold Confira a resposta da pergunta 2
A folga é \(\sqrt{\log 40 / 400} = 0.096\), então o certificado é 0,584: não dá. É preciso ter \(\sqrt{\log 40 / (2n)} \le 0.08\), logo \(n \ge 289\). Um certificado fica sempre abaixo do valor medido. Mais manhãs só encolhem a folga, então, enquanto a medida fica perto de 0,55, o certificado fica abaixo dela.
:::

Mais duas, se você abriu os blocos dobrados.

**3.** Com a mensagem 6 movida como na pergunta 1, recalcule \(a, b, c, d\) em \(\theta = 0\), F₁, recall em 3 e a perda zero-um.

::: fold Confira a resposta da pergunta 3
\(a, b, c, d = 3, 2, 0, 5\); F₁ é 0,75 (era 0,571); o recall em 3 continua em \(2/3\); zero-um 0,2 (era 0,3).
:::

**4.** Pegue as seis mensagens com relevâncias \((5, 1, 4, 0, 3, 2)\). A caixa de entrada ideal lista, do topo para baixo, as mensagens 1, 3, 5, 6, 2, 4. O ranqueador P troca as mensagens 5 e 6 (terceiro e quarto lugar). O ranqueador Q mantém as três do topo e inverte o resto: 1, 3, 5, 4, 2, 6. Ache as duas perdas dos dois, com \(k = 3\). Qual deles cada nota prefere? Depois ache uma troca de dois vizinhos na ordem ideal que custe pares, mas nenhuma NDCG.

::: fold Confira a resposta da pergunta 4
P tem um par errado: Kendall \(1/15 = 0.067\). A mensagem 6 (relevância 2) fica com o desconto 0,5, onde devia estar a mensagem 5 (relevância 3): perda NDCG \((3-2) \times 0.5 / 9.02 = 0.055\). Q tem três pares errados, Kendall 0,2, e perda NDCG 0, já que as posições abaixo das três do topo não pesam nada. A contagem de pares prefere P, a NDCG prefere Q. Trocar as mensagens 6 e 2, ou 2 e 4, custa um par e nenhuma NDCG.
:::

### Um problema

**Ordenar vence a disputa.** Seja \(V\) o conjunto das permutações de \([r]\), escritas como vetores com entradas distintas, e seja \(\mathbf y'\) com entradas distintas. Prove que \(\pi(\mathbf y') = \operatorname{argmax}_{\mathbf v \in V} \sum_i v_i y'_i\), e que esse é o único maximizador. Depois use a mesma ideia para provar \(G(\mathbf y', \mathbf y) \le G(\mathbf y, \mathbf y)\) com um desconto não decrescente e relevâncias não negativas.

::: fold Uma dica
Suponha que um maximizador dê o número de posição maior ao score menor. Troque os dois números e veja o que acontece com a soma.
:::

::: fold Uma solução
Pegue um maximizador \(\mathbf v\) com \(v_i > v_j\) e \(y'_i < y'_j\). Trocar \(v_i\) com \(v_j\) muda a soma em \((v_i - v_j)(y'_j - y'_i) > 0\), então ele não era maximizador. Logo um maximizador ordena as posições como os scores estão ordenados, e só \(\pi(\mathbf y')\) faz isso: qualquer outra permutação tem um par assim e pode ser melhorada de verdade.

Para o ganho, \(G(\mathbf v, \mathbf y) = \sum_i D(v_i) y_i\). Se \(v_i > v_j\) enquanto \(y_i < y_j\), trocar muda o ganho em \((D(v_i) - D(v_j))(y_j - y_i) \ge 0\), porque \(D\) é não decrescente. Trocar até não sobrar nenhum par assim nunca diminui \(G\) e termina numa ordem que segue a relevância, cujo ganho é \(G(\mathbf y, \mathbf y)\) (empates em \(\mathbf y\) não mudam esse valor). Com \(y_i \ge 0\) e \(D \ge 0\), também \(G \ge 0\).
:::

### Mão na massa

::: fold A caixa de entrada: medidas de ranking e BipartiteArgmax
O arquivo inicial roda os asserts contra o seu código.

```python
import itertools
import random

SCORES = [2.1, 1.4, 0.9, 0.3, -0.2, -0.4, -0.8, -1.0, -1.5, -2.2]
LABELS = [1, -1, 1, -1, -1, 1, -1, -1, -1, -1]

def pi(y): ...
def kendall_loss(yp, y): ...
def ndcg_loss(yp, y, k): ...
def counts(v, y): ...
def precision_at_k(yp, y, k): ...
def auc(yp, y): ...
def bipartite_argmax(mu, y, delta, allowed): ...

def objective(v, mu, y, delta):
    a, b, c, d = counts(v, y)
    lin = sum((s - t) * m for s, t, m in zip(v, y, mu))
    return delta(a, b, c, d) + lin

if __name__ == "__main__":
    assert pi((2, 1, 6, -1, 0.5)) == (4, 3, 5, 1, 2)
    y, yp = (5, 1, 4, 0, 3, 2), (0.9, 0.8, 0.1, -0.5, 0.7, 0.2)
    assert round(kendall_loss(yp, y), 3) == 0.333
    assert round(ndcg_loss(yp, y, 3), 3) == 0.21
    sign = [1 if s > 0 else -1 for s in SCORES]
    assert counts(sign, LABELS) == (2, 2, 1, 5)
    assert round(precision_at_k(SCORES, LABELS, 3), 3) == 0.667
    assert round(auc(SCORES, LABELS), 3) == 0.81
    f1_loss = lambda a, b, c, d: 1 - 2 * a / (2 * a + b + c)
    rng = random.Random(0)
    for _ in range(100):
        mu = [rng.gauss(0, 1) for _ in range(8)]
        lab = rng.sample([1, 1, 1, -1, -1, -1, -1, -1], 8)
        v = bipartite_argmax(mu, lab, f1_loss, lambda a, b: True)
        V = itertools.product((-1, 1), repeat=8)
        best = max(objective(u, mu, lab, f1_loss) for u in V)
        assert abs(objective(v, mu, lab, f1_loss) - best) < 1e-9
    rec = lambda a, b, c, d: 1 - a / (a + c)
    at_most_3 = lambda a, b: a + b <= 3
    for _ in range(100):
        mu = [rng.gauss(0, 1) for _ in range(8)]
        lab = rng.sample([1, 1, 1, -1, -1, -1, -1, -1], 8)
        v = bipartite_argmax(mu, lab, rec, at_most_3)
        V = [u for u in itertools.product((-1, 1), repeat=8)
             if u.count(1) <= 3]
        best = max(objective(u, mu, lab, rec) for u in V)
        assert abs(objective(v, mu, lab, rec) - best) < 1e-9
    print("ok")
```

`counts(v, y)` devolve \((a, b, c, d)\) para uma lista de sinais `v`; `bipartite_argmax` devolve a lista que maximiza. Depois use essa função dentro do SGD para treinar um ranqueador para precisão em 5 em manhãs que você mesmo gera: permita só \(a + b = 5\) e compare com as cinco mensagens importantes que já têm os maiores scores, e não com \(\mathbf y\). Compare o resultado com um ranqueador treinado numa perda hinge por mensagem, ordenado pelo score.
:::
