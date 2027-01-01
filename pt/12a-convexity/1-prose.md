# Convexidade

## Ache o fundo, e prove

O programa começou a rodar às nove, e na hora do almoço ainda estava rodando.

O plano parecia tão honesto. O filtro de semiespaço da sua colega, aquele que pesa contagens de palavras (lição 9a), tinha um erro de treino que não descia, e a [lição 11](../../11-model-selection/3-page/3-page.html) descobriu que a culpa era do aprendiz (o programa que aprende com os exemplos), porque ele pegava um atalho e torcia. Então hoje de manhã a equipe fez direito, com ERM de verdade: testar todos os jeitos de um semiespaço dividir as 300 mensagens rotuladas, contar os erros de cada um e ficar com o melhor.

Aí alguém fez a conta. A lição 6b põe um teto no número de jeitos, e com 30 palavras esse teto é um número de 43 dígitos. Numa máquina que faz um bilhão de operações por segundo, testar todos podia levar até \(5 \times 10^{29}\) anos, muitos bilhões de vezes a idade do universo. O pessoal de operações perguntou, com toda a educação, se o relatório sai ainda nesta semana.

::: fold De onde saem os 43 dígitos
Cada mensagem são 30 contagens de palavras mais um 1 constante para o termo de viés (que não é o viés indutivo), então são 31 números, um ponto de \(\mathbb R^{31}\), que é o espaço de todas as listas de 31 números reais. Os semiespaços homogêneos ali têm dimensão VC 31 (lição 9a), ou seja, 31 é o máximo de mensagens que eles conseguem rotular de todos os jeitos possíveis. Aí o [lema de Sauer](../../06b-growth-function/3-page/3-page.html) limita as rotulagens de \(m\) mensagens:

::: formula
\[ \part{all}{\sum_{i=0}^{d} \part{choose}{\binom{m}{i}}} \]

```python
from math import comb

m, d = 300, 31
ways = <<all|sum(<<choose|comb(m, i)>> for i in range(d + 1))>>
seconds = ways * m * d / 1e9
print(len(str(ways)), f"{ways:.2e}", f"{seconds / 3.15e7:.1e}")
```

```text
43 1.70e+42 5.0e+29
```

- choose: “\(m\) escolhe \(i\)” é de quantos jeitos dá para pegar \(i\) mensagens entre \(m\).
  Here: os três primeiros termos são \(1\), \(300\) e \(44{,}850\), e eles continuam crescendo até \(i = 31\).
- all: O sigma grandão soma essas contagens para \(i = 0, 1, \dots, d\). **O número de rotulagens é no máximo o número de jeitos de escolher no máximo \(d\) das mensagens.**
  Here: no máximo \(1.70 \times 10^{42}\) rotulagens. Dar nota a uma rotulagem custa cerca de \(m \cdot d\) operações, o que dá até \(5 \times 10^{29}\) anos.
:::

E essa conta ainda é generosa, porque faz de conta que a gente já sabe listar as rotulagens uma por uma.
:::

Máquina mais rápida não salva você, porque, em e-mail que nenhum corte reto separa, achar o semiespaço com o menor número de erros é NP-difícil, então ninguém espera que exista um atalho esperto.

E, no entanto, na lição 9b você ajustou pesos a dez mensagens simplesmente descendo a ladeira, e não levou tempo nenhum. Qual foi a diferença? Você não estava contando erros, estava descendo a **perda logística**, que é uma penalidade suave que cresce conforme a mensagem cai mais longe do lado errado, e alguém prometeu que essa perda era “convexa” e que uma tigela dessas não tem fundo falso. Essa promessa ganhou um parágrafo só, mas merece uma lição.

Então a pergunta é esta: **que formato uma perda precisa ter para que descer a ladeira ache o fundo?** E tem uma metade mais difícil: quando a caminhada para, **como a caminhada prova** que chegou lá, para alguém que não estava olhando?

## Um botão, dez mensagens

Pegue as dez mensagens da lição 9b. Cada uma é \(\mathbf x = (1, \text{free}, \text{meeting})\), e o rótulo \(y\) é \(+1\) para spam e \(-1\) para ok. As duas últimas são as suas encrenqueiras, porque a B′ tem as mesmas contagens da B com o rótulo oposto, e a E′ faz o mesmo com a E.

| mensagem | \(\mathbf x = (1, \text{free}, \text{meeting})\) | rótulo \(y\) | score com sinal em \(\mathbf w^\circ\) |
|---|---|---|---|
| A | \((1, 3, 0)\) | \(+1\) | 5 |
| B | \((1, 2, 1)\) | \(+1\) | 1 |
| C | \((1, 4, 2)\) | \(+1\) | 3 |
| D | \((1, 1, 0)\) | \(+1\) | 1 |
| E | \((1, 1, 2)\) | \(-1\) | 3 |
| F | \((1, 0, 1)\) | \(-1\) | 3 |
| G | \((1, 2, 3)\) | \(-1\) | 3 |
| H | \((1, 0, 0)\) | \(-1\) | 1 |
| B′ | \((1, 2, 1)\) | \(-1\) | \(-1\) |
| E′ | \((1, 1, 2)\) | \(+1\) | \(-3\) |

A última coluna usa os pesos \(\mathbf w^\circ = (-1, 2, -2)\) da lição 9a. O **score com sinal** é \(y \langle \mathbf w, \mathbf x \rangle\): multiplique entrada por entrada os pesos e a mensagem, some tudo e depois multiplique pelo rótulo. Positivo quer dizer que o filtro concorda com o usuário, e zero ou negativo conta como erro. A **perda 0-1** cobra 1 por um erro e 0 caso contrário, \(\ell^{0-1}(\mathbf w, (\mathbf x, y)) = \mathbb 1[\, y \langle \mathbf w, \mathbf x \rangle \le 0 \,]\), em que \(\mathbb 1[\cdot]\) transforma um sim em 1 e um não em 0. A média dessa perda nas mensagens é o **risco 0-1** \(L^{0-1}_S(\mathbf w)\), que é a fração de erros, e para \(\mathbf w^\circ\) esse risco é 0,2. Ninguém faz melhor que isso aqui, já que B e B′ não podem estar as duas certas, nem E e E′.

Agora ponha os três pesos num botão giratório só, \(t\), de modo que o filtro é \(\mathbf w = t\,\mathbf w^\circ\). Em \(t = 1\), o filtro é o próprio \(\mathbf w^\circ\), e em \(t = -1\) é a imagem no espelho, que diz o contrário sobre tudo. Cada score com sinal é só \(t\) vezes o número da última coluna, então dá para fazer essa paisagem inteira de cabeça.

::: guess
Em \(t = 1\) o risco é 0,2, e em \(t = -1\) é 0,8, já que todo veredito se inverte. Quanto é o risco no meio do caminho, em \(t = 0\)?

- 0,5, a média dos dois: Isso é o que aconteceria se a descida de uma ponta à outra fosse lisinha. Confira os scores em \(t = 0\).
- 0,8, igual à imagem no espelho: Um tiquinho à esquerda do zero o risco é 0,8 mesmo, mas o que acontece com os dez scores exatamente no zero?
- 0,2, o filtro bom ainda ganha: Em \(t = 0\) não sobrou filtro nenhum para ganhar, porque todo peso é zero.
+ 1,0, pior que as duas pontas: Isso, os dez scores são zero, e zero conta como erro.

---

Em \(t = 0\), todo peso é zero, todo score é zero, e as dez mensagens contam como erro, então o risco é **1,0**. Para todo \(t\) abaixo de zero o risco é 0,8, e para todo \(t\) acima de zero é 0,2.
:::

[[diagram:staircase]]

Agora imagine que você é um programa parado em \(t = -1\), tentando melhorar. Você tenta um pouquinho para a direita e dá 0,8, tenta um pouquinho para a esquerda e dá 0,8. Até onde a sua mão alcança o mundo é perfeitamente plano, e você está num patamar, feliz da vida e completamente errado, porque o 0,2 que você quer está do outro lado de um paredão.

::: /guess

E não é só ao longo do botão. Mexa nos três pesos de uma vez, em qualquer direção, menos de 0,218, e o risco continua exatamente 0,8. Um ponto em que nada ali perto é mais baixo se chama **mínimo local**, e um **mínimo global** é um ponto em que nada, em lugar nenhum, é mais baixo. O filtro do espelho é um mínimo local, mas passa muito longe de ser um mínimo global.

::: fold Por que nada a menos de 0,218 de \(-\mathbf w^\circ\) consegue melhorar
O comprimento de um vetor, \(\|\mathbf x\|\), é a raiz quadrada da soma dos quadrados das entradas. Para a mensagem C, \(\|(1, 4, 2)\| = \sqrt{1 + 16 + 4} = \sqrt{21} \approx 4.58\), e nenhuma mensagem é mais comprida. Em \(-\mathbf w^\circ\), todo score com sinal tem tamanho de pelo menos 1 (olhe a última coluna da tabela). Mova os pesos em \(\boldsymbol\Delta\). A desigualdade de Cauchy–Schwarz diz que um produto interno nunca é maior, em tamanho, que o produto dos dois comprimentos, \(|\langle \mathbf a, \mathbf b \rangle| \le \|\mathbf a\| \|\mathbf b\|\). Então cada score muda em \(|\langle \boldsymbol\Delta, \mathbf x \rangle| \le \|\boldsymbol\Delta\| \, \|\mathbf x\|\), que fica abaixo de 1 quando \(\|\boldsymbol\Delta\| < 1/\sqrt{21} \approx 0.218\). Nenhum score troca de sinal, e o risco fica em 0,8.

A **bola** \(B(\mathbf u, r) = \{\mathbf v : \|\mathbf v - \mathbf u\| \le r\}\) é o conjunto dos pontos \(\mathbf v\) a uma distância de no máximo \(r\) de \(\mathbf u\). Em símbolos, \(\mathbf u\) é um mínimo local de \(f\) quando existe algum \(r > 0\) com \(f(\mathbf v) \ge f(\mathbf u)\) para todo \(\mathbf v \in B(\mathbf u, r)\). Aqui, 10.000 pontos sorteados numa bola de raio 0,2 concordam (no Python, os decimais levam ponto no lugar da vírgula):

```python
import math, random

S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
     ((2, 1), -1), ((1, 2), 1)]
X, Y = [(1,) + x for x, _ in S], [y for _, y in S]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
risk01 = lambda w: sum(y * dot(w, x) <= 0
                       for x, y in zip(X, Y)) / 10
u, r = (1, -2, 2), 0.2
rng, seen = random.Random(3), set()
for _ in range(10000):
    d = [rng.gauss(0, 1) for _ in u]
    s = r * rng.random() / math.sqrt(dot(d, d))
    seen.add(risk01([a + s * b for a, b in zip(u, d)]))
print(seen)
```

Ele imprime `{0.8}`.
:::

É por isso que descer a ladeira no risco 0-1 não tem futuro: **a perda 0-1 não dá a quem procura nenhuma noção de direção.** É só piso plano e penhasco, sem nenhum jeito de saber de qual penhasco pular.

## O teste da vareta

Como seria uma paisagem mais camarada? Você já viu um teste na lição 9b: escolha dois pontos num gráfico e ligue um ao outro com uma vareta reta. Numa tigela, o gráfico nunca fura a vareta para cima.

Os patamares reprovam na hora. Ligue \(t = -1\) (risco 0,8) a \(t = 1\) (risco 0,2), e no meio do caminho a vareta está em 0,5, mas o gráfico está em 1,0, muito acima dela.

Antes de transformar a vareta numa definição, vale uma palavra sobre onde os pesos podem ficar. Um conjunto é **convexo** quando dá para andar em linha reta entre quaisquer dois pontos dele sem sair do conjunto.

[[diagram:convex-set]]

**Definição (conjunto convexo).** Um conjunto \(C\) num espaço vetorial é **convexo** se, para quaisquer dois vetores \(\mathbf u, \mathbf v \in C\) e todo \(\alpha \in [0, 1]\),

\[ \alpha \mathbf u + (1 - \alpha) \mathbf v \in C. \]
Tip: Ande qualquer fração do caminho de um membro do conjunto até outro, em linha reta, e você continua dentro do conjunto.

Aqui, \(\alpha\) (alfa) é um botão de mistura entre 0 e 1: em 1 você está em \(\mathbf u\), em 0 está em \(\mathbf v\), e em um meio está bem no meio. A mistura se chama **combinação convexa** dos dois pontos. Em português claro, **todo ponto do segmento entre dois membros também é membro.** Um disco é convexo, o espaço inteiro também, e também a bola \(\{\mathbf w : \|\mathbf w\| \le B\}\) de todos os pesos de comprimento no máximo \(B\) (o comprimento \(\|\mathbf w\|\) é a raiz quadrada da soma dos quadrados das entradas). A gente já volta a essa bola.

::: fold Por que a bola é convexa
Tome \(\|\mathbf u\| \le B\) e \(\|\mathbf v\| \le B\). A desigualdade triangular diz que o comprimento de uma soma é no máximo a soma dos comprimentos, então \(\|\alpha \mathbf u + (1 - \alpha)\mathbf v\| \le \alpha B + (1 - \alpha) B = B\), e a mistura está na bola.
:::

Agora, a vareta.

**Definição (função convexa).** Seja \(C\) um conjunto convexo. Uma função \(f : C \to \mathbb R\) é **convexa** se, para quaisquer \(\mathbf u, \mathbf v \in C\) e \(\alpha \in [0, 1]\),

::: formula
\[ \part{graph}{f(\part{mix}{\alpha \mathbf u + (1 - \alpha)\mathbf v})} \le \part{stick}{\alpha f(\mathbf u) + (1 - \alpha) f(\mathbf v)}. \]

```python
f = lambda x: x * x
u, v, a = -2, 1, 0.25
point = <<mix|a * u + (1 - a) * v>>
curve = <<graph|f(point)>>
stick = <<stick|a * f(u) + (1 - a) * f(v)>>
print(point, curve, stick, curve <= stick)
```

```text
0.25 0.0625 1.75 True
```

- mix: Um ponto no meio do caminho entre \(\mathbf u\) e \(\mathbf v\).
  Here: com \(\alpha = 1/4\), \(u = -2\) e \(v = 1\), o ponto é 0,25.
- graph: A altura do gráfico nesse ponto.
  Here: \(f(0.25) = 0.0625\).
- stick: A mesma mistura, só que das duas alturas das pontas, que é a altura da vareta reta em cima do mesmo ponto.
  Here: um quarto de \(f(-2) = 4\) mais três quartos de \(f(1) = 1\) dá 1,75.
- all: **Entre quaisquer dois pontos, o gráfico fica na vareta ou abaixo dela** (o nome de batismo da vareta é **corda**).
  Here: \(0.0625 \le 1.75\). Um par de pontos é um exemplo, mas ainda não é uma prova.
:::

[[diagram:chord]]

Um par de pontos que fure a regra já basta para dizer “não é convexa”. O risco 0-1 tem um par assim, então está fora.

::: fold A caminhada pelo botão, em código
Este é o risco em cinco pontos entre o filtro do espelho e \(\mathbf w^\circ\), com a vareta ao lado. Aqui, \(\alpha = 0\) é \(t = -1\), e \(\alpha = 1\) é \(t = 1\).

```python
S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
     ((2, 1), -1), ((1, 2), 1)]
X, Y = [(1,) + x for x, _ in S], [y for _, y in S]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))

def risk01(w):
    return sum(y * dot(w, x) <= 0 for x, y in zip(X, Y)) / 10

u, v = (-1, 2, -2), (1, -2, 2)
for a in (0, 0.25, 0.5, 0.75, 1):
    w = tuple(a * p + (1 - a) * q for p, q in zip(u, v))
    stick = a * risk01(u) + (1 - a) * risk01(v)
    print(a, risk01(w), round(stick, 2))
```

Ele imprime

```
0 0.8 0.8
0.25 0.8 0.65
0.5 1.0 0.5
0.75 0.2 0.35
1 0.2 0.2
```
:::

::: fold A mesma ideia como região: o epígrafo
O **epígrafo** de \(f\) junta tudo o que está no gráfico ou acima dele, \(\operatorname{epigraph}(f) = \{ (\mathbf x, a) : f(\mathbf x) \le a \}\): são todos os pares de uma entrada \(\mathbf x\) e uma altura \(a\) tais que o gráfico em \(\mathbf x\) não passa de \(a\). Para \(f(x) = x^2\), o ponto \((1, 2)\) está no epígrafo, já que \(1 \le 2\), mas o \((2, 3)\) não está, já que \(4 > 3\).

[[diagram:epigraph]]

**Afirmação.** \(f\) é convexa se e somente se o epígrafo dela é um conjunto convexo.

*Prova.* Suponha que \(f\) é convexa e pegue dois pontos do epígrafo, \((\mathbf u, a)\) e \((\mathbf v, b)\), de modo que \(f(\mathbf u) \le a\) e \(f(\mathbf v) \le b\). A combinação convexa dos dois é \((\alpha \mathbf u + (1 - \alpha)\mathbf v, \; \alpha a + (1 - \alpha) b)\), e a convexidade de \(f\) dá \(f(\alpha \mathbf u + (1 - \alpha)\mathbf v) \le \alpha f(\mathbf u) + (1 - \alpha) f(\mathbf v) \le \alpha a + (1 - \alpha) b\), em que o segundo passo usa \(\alpha, 1 - \alpha \ge 0\). Então a combinação está no epígrafo. Na volta, suponha que o epígrafo é convexo. Os pontos \((\mathbf u, f(\mathbf u))\) e \((\mathbf v, f(\mathbf v))\) estão no epígrafo, então a combinação \((\alpha \mathbf u + (1 - \alpha)\mathbf v, \; \alpha f(\mathbf u) + (1 - \alpha) f(\mathbf v))\) também está, o que diz exatamente que \(f(\alpha \mathbf u + (1 - \alpha)\mathbf v) \le \alpha f(\mathbf u) + (1 - \alpha) f(\mathbf v)\). \(\square\)

Dá para conferir uma mistura em duas linhas, no meio do caminho entre \((1, 2)\) e \((-2, 5)\):

```python
f = lambda x: x * x
in_epi = lambda p: f(p[0]) <= p[1]
p, q, a = (1, 2), (-2, 5), 0.5
mix = (a * p[0] + (1 - a) * q[0], a * p[1] + (1 - a) * q[1])
print(in_epi(p), in_epi(q), in_epi((2, 3)))
print(mix, in_epi(mix))
```

Ele imprime `True True False` e `(-0.5, 3.5) True`.
:::

::: fold Cace violações com 100.000 varetas ao acaso
O programa testa trincas \((u, v, \alpha)\) ao acaso em \([-3, 3]\) para quatro funções e imprime a pior violação, que é o máximo que o gráfico furou a vareta para cima. A terceira curva, \(\log(1 + e^x)\), se chama **softplus**, e você vai ver mais dela. A quarta é a perda 0-1 em função do score com sinal.

```python
import math, random

tests = {"x^2": lambda x: x * x,
         "abs": abs,
         "softplus": lambda x: math.log(1 + math.exp(x)),
         "step": lambda x: 1.0 if x <= 0 else 0.0}
rng = random.Random(0)
for name, f in tests.items():
    worst = 0.0
    for _ in range(100000):
        u, v = rng.uniform(-3, 3), rng.uniform(-3, 3)
        a = rng.random()
        gap = f(a * u + (1 - a) * v) - (a * f(u) + (1 - a) * f(v))
        worst = max(worst, gap)
    print(name, round(worst, 2))
```

Ele imprime `x^2 0.0`, `abs 0.0`, `softplus 0.0` e `step 0.99`. O degrau quebra a regra por quase a altura inteira dele. Só que um teste ao acaso só consegue achar violações, e para saber que as três primeiras funções nunca quebram a regra é preciso uma prova.
:::

## Um vale só

Aqui está a propriedade que faz tudo isso valer a pena, e ela é uma beleza: **numa função convexa, todo mínimo local é um mínimo global.**

Por quê? Suponha que você está em \(\mathbf u\) e que, lá longe, tem um ponto \(\mathbf v\) mais baixo. Estique a vareta de você até \(\mathbf v\). A vareta já desce desde o primeiro centímetro, e o gráfico tem que ficar embaixo dela. Então bem do seu lado, na direção de \(\mathbf v\), existe um lugar mais baixo que o seu, ou seja, você não estava num mínimo local coisa nenhuma.

[[diagram:downhill]]

Para quem está procurando, isso é uma promessa: **quando olhar em volta não melhora mais, acabou.** Não tem vale mais fundo escondido atrás do morro. Nos patamares aconteceu o contrário, e agora você sabe por quê: os patamares não são convexos.

::: fold A prova, linha por linha
**Afirmação.** Se \(f\) é convexa, todo mínimo local de \(f\) é um mínimo global.

*Prova.* Seja \(\mathbf u\) um mínimo local com raio \(r\) e seja \(\mathbf v\) um ponto qualquer, que pode estar bem longe. Ande uma pequena fração \(\alpha\) do caminho de \(\mathbf u\) até \(\mathbf v\). O ponto \(\mathbf u + \alpha(\mathbf v - \mathbf u)\) está a uma distância \(\alpha \|\mathbf v - \mathbf u\|\) de \(\mathbf u\), então, para \(\alpha > 0\) pequeno o bastante (qualquer \(\alpha \le r / \|\mathbf v - \mathbf u\|\), e no máximo 1), esse ponto fica dentro de \(B(\mathbf u, r)\). Como \(\mathbf u\) é mínimo local,

\[ f(\mathbf u) \le f(\mathbf u + \alpha(\mathbf v - \mathbf u)). \]
Tip: Um passo pequeno o bastante de \(\mathbf u\) na direção de \(\mathbf v\) não leva você mais para baixo, porque \(\mathbf u\) é o ponto mais baixo da vizinhança.

Mas \(\mathbf u + \alpha(\mathbf v - \mathbf u) = \alpha \mathbf v + (1 - \alpha)\mathbf u\) é uma combinação convexa, então a convexidade dá

\[ f(\mathbf u + \alpha(\mathbf v - \mathbf u)) \le (1 - \alpha) f(\mathbf u) + \alpha f(\mathbf v). \]
Tip: O gráfico nunca sobe acima da vareta reta, então a altura nesse ponto ali perto é no máximo a mesma mistura das alturas das duas pontas.

Encadeie as duas: \(f(\mathbf u) \le (1 - \alpha) f(\mathbf u) + \alpha f(\mathbf v)\). Subtraia \((1 - \alpha) f(\mathbf u)\) dos dois lados para chegar a \(\alpha f(\mathbf u) \le \alpha f(\mathbf v)\) e divida por \(\alpha > 0\): \(f(\mathbf u) \le f(\mathbf v)\). Como \(\mathbf v\) era um ponto qualquer, \(\mathbf u\) é um mínimo global. \(\square\)
:::

## Troque os pisos por uma tigela

Então a jogada é parar de andar em cima de erros, escolher uma perda que seja **convexa**, de preferência uma que nunca fique abaixo da perda 0-1, e andar em cima dessa perda. Como a tigela fica sempre por cima dos erros, quando você empurra a tigela para baixo os erros são obrigados a descer junto, porque não passam dela.

A perda 0-1 cobra o mesmo 1 da B′ (score com sinal \(-1\)) e da E′ (score com sinal \(-3\)), apesar de a E′ ser um erro muito mais convicto. Aqui está uma tigela que faz melhor: ela cobra **o quanto falta para o score com sinal chegar a 1**, e não cobra nada quando não falta. O nome dela é **perda hinge** (*hinge loss*, a perda da dobradiça):

::: formula
\[ \part{loss}{\ell^{\text{hinge}}(\mathbf w, (\mathbf x, y))} = \part{max}{\max\{0, \; \part{short}{1 - \part{signed}{y \langle \mathbf w, \mathbf x \rangle}}\}}. \]

```python
w, x, y = (-1, 2, -2), (1, 2, 1), -1
z = <<signed|y * sum(a * b for a, b in zip(w, x))>>
short = <<short|1 - z>>
<<loss|cost>> = <<max|max(0, short)>>
print(z, short, cost)
```

```text
-1 2 2
```

- signed: O score com sinal de uma mensagem.
  Here: a B′ em \(\mathbf w^\circ\) tira \(-1\).
- short: Quanto esse score fica abaixo de 1.
  Here: \(1 - (-1) = 2\).
- max: Uma falta negativa quer dizer que a mensagem está certa com folga, e aí não custa nada.
  Here: \(\max\{0, 2\} = 2\).
- loss: \(\ell\) é a letra de sempre para uma perda, e a perda recebe os pesos e uma mensagem rotulada.
  Here: a B′ custa 2.
- all: **A perda hinge cobra o quanto falta para o score com sinal chegar a 1.**
  Here: a A, com score 5, paga 0, e a E′, um erro convicto com score \(-3\), paga 4.
:::

A hinge pede mais que uma resposta certa, porque um score de 0,5 está certo e mesmo assim paga 0,5.

Guarde também uma segunda tigela, aquela em que você andou na lição 9b, porque você vai precisar dela no final. É a **perda logística**:

::: formula
\[ \part{loss}{\ell^{\text{log}}(\mathbf w, (\mathbf x, y))} = \part{log}{\log \big(\part{one}{1 + \part{exp}{\exp(-\part{signed}{y \langle \mathbf w, \mathbf x \rangle})}}\big)}. \]

```python
import math

w, x, y = (-1, 2, -2), (1, 2, 1), -1
z = <<signed|y * sum(a * b for a, b in zip(w, x))>>
e = <<exp|math.exp(-z)>>
inside = <<one|1 + e>>
<<loss|cost>> = <<log|math.log(inside)>>
print(z, round(e, 3), round(cost, 3))
```

```text
-1 2.718 1.313
```

- signed: O score com sinal de novo.
  Here: a B′ tira \(-1\).
- exp: O sinal é invertido primeiro, então uma mensagem do lado errado dá um número grande.
  Here: \(e^{1} \approx 2.718\).
- one: Some 1.
  Here: 3,718.
- log: O logaritmo natural.
  Here: 1,313.
- loss: O que esta mensagem custa.
  Here: a B′ custa 1,313.
- all: **A perda é pequena quando a mensagem está bem do lado certo e grande quando está bem do lado errado.** A curva \(\log(1 + e^{x})\) se chama **softplus**, então esta é a softplus de *menos* o score com sinal.
  Here: a A, com score 5, custa 0,007.
:::

Só que tem um porém: no score 0 a perda logística marca 0,69, um pouco abaixo do 1 que um erro custa, então uma prova sobre esta tigela ainda não é uma prova sobre erros (guarde essa ideia até a próxima lição).

A hinge é convexa? Ela é feita de peças convexas, e três regras deixam você conferir isso sem esticar vareta nenhuma:

- **Coloque uma função linear dentro de uma convexa**, e o resultado é convexo.
- **Tire o máximo** de funções convexas, e o máximo é convexo.
- **Some funções convexas com pesos não negativos**, e a soma é convexa.

A hinge é o máximo de duas coisas retas, a constante 0 e \(1 - y\langle \mathbf w, \mathbf x\rangle\), então é convexa. O risco hinge é a média dessa perda nas suas mensagens, que soma as perdas com pesos \(1/10\), então também é convexo. O risco logístico passa pela primeira regra e pela terceira, e a **perda quadrática** da lição 9b também.

::: fold As três regras, enunciadas e provadas
**Afirmação (composição com uma função linear).** Pegue qualquer curva \(g : \mathbb R \to \mathbb R\), qualquer vetor \(\mathbf x \in \mathbb R^d\) e qualquer número \(y \in \mathbb R\), e deixe os pesos alimentarem a curva por um produto interno: \(f(\mathbf w) = g(\langle \mathbf w, \mathbf x \rangle + y)\). Quando a curva \(g\) é convexa, a função \(f\) de todos os \(d\) pesos também é convexa.

*Prova.* Sejam \(\mathbf w_1, \mathbf w_2 \in \mathbb R^d\) e \(\alpha \in [0, 1]\). O produto interno é linear no primeiro argumento, e \(y = \alpha y + (1 - \alpha) y\), então

\[
\begin{aligned}
f(\alpha \mathbf w_1 + (1 - \alpha)\mathbf w_2) &= g(\langle \alpha \mathbf w_1 + (1 - \alpha)\mathbf w_2, \mathbf x \rangle + y) \\
&= g(\alpha \langle \mathbf w_1, \mathbf x \rangle + (1 - \alpha)\langle \mathbf w_2, \mathbf x \rangle + y) \\
&= g(\alpha(\langle \mathbf w_1, \mathbf x \rangle + y) + (1 - \alpha)(\langle \mathbf w_2, \mathbf x \rangle + y)) \\
&\le \alpha g(\langle \mathbf w_1, \mathbf x \rangle + y) + (1 - \alpha) g(\langle \mathbf w_2, \mathbf x \rangle + y),
\end{aligned}
\]
Tip: Misturar os pesos primeiro dá no mesmo que misturar os dois números que entram em \(g\). Como \(g\) é convexa, o resultado não passa da mesma mistura das duas alturas.

em que as três primeiras linhas só reescrevem o argumento de \(g\), e o último passo é a convexidade de \(g\) nos dois números \(\langle \mathbf w_i, \mathbf x \rangle + y\). A última linha é \(\alpha f(\mathbf w_1) + (1 - \alpha) f(\mathbf w_2)\). \(\square\)

Então a perda logística, para \(y \in \{\pm 1\}\), é convexa, porque é a softplus depois de \(\langle \mathbf w, -y\mathbf x \rangle\). (Que a softplus é convexa fica provado no próximo bloco.) A perda quadrática \((\langle \mathbf w, \mathbf x \rangle - y)^2\) é convexa pelo mesmo motivo, com \(g(a) = a^2\).

**Afirmação (máximos e somas não negativas).** Para \(i = 1, \dots, r\), seja \(f_i : \mathbb R^d \to \mathbb R\) convexa. Então estas também são: \(g(\mathbf x) = \max_{i \in [r]} f_i(\mathbf x)\) e \(g(\mathbf x) = \sum_{i=1}^r w_i f_i(\mathbf x)\), em que \(w_i \ge 0\) para todo \(i\).

Aqui, \([r]\) é a abreviação de \(\{1, 2, \dots, r\}\): a primeira \(g\) fica com o maior dos \(r\) valores, e a segunda multiplica cada valor pelo peso dele e soma.

*Prova.* Para o máximo,

\[
\begin{aligned}
g(\alpha \mathbf u + (1 - \alpha)\mathbf v) &= \max_i f_i(\alpha \mathbf u + (1 - \alpha)\mathbf v) \\
&\le \max_i \left[ \alpha f_i(\mathbf u) + (1 - \alpha) f_i(\mathbf v) \right] \\
&\le \alpha \max_i f_i(\mathbf u) + (1 - \alpha) \max_i f_i(\mathbf v) \\
&= \alpha g(\mathbf u) + (1 - \alpha) g(\mathbf v).
\end{aligned}
\]
Tip: Numa mistura de dois pontos, a maior das funções não passa da mesma mistura dos maiores valores nos dois pontos. Então tirar o máximo mantém o formato de tigela.

A primeira desigualdade aplica a convexidade de cada \(f_i\) dentro do máximo. A segunda vale porque, para cada \(i\), \(\alpha f_i(\mathbf u) \le \alpha \max_j f_j(\mathbf u)\) e \((1 - \alpha) f_i(\mathbf v) \le (1 - \alpha)\max_j f_j(\mathbf v)\), então o colchete é no máximo o lado direito para todo \(i\), e portanto o máximo dos colchetes também. Para a soma com pesos,

\[
\begin{aligned}
g(\alpha \mathbf u + (1 - \alpha)\mathbf v) &= \sum_i w_i f_i(\alpha \mathbf u + (1 - \alpha)\mathbf v) \\
&\le \sum_i w_i \left[ \alpha f_i(\mathbf u) + (1 - \alpha) f_i(\mathbf v) \right] \\
&= \alpha g(\mathbf u) + (1 - \alpha) g(\mathbf v),
\end{aligned}
\]
Tip: Cada função fica embaixo da própria vareta, e somar com pesos não negativos mantém isso, então a soma também fica embaixo da vareta dela.
Formal: Precisa de todo \(w_i \ge 0\), porque um peso negativo inverteria a desigualdade.

em que a desigualdade precisa de \(w_i \ge 0\), porque multiplicar uma desigualdade por um peso negativo a inverteria. \(\square\)

Por exemplo, \(|x| = \max\{x, -x\}\), e tanto \(x\) quanto \(-x\) são convexas (uma reta coincide exatamente com a própria vareta), então \(|x|\) é convexa. Um risco empírico \(L_S(\mathbf w) = \frac1m \sum_i \ell(\mathbf w, z_i)\), que é a perda média nos \(m\) exemplos \(z_1, \dots, z_m\), é uma soma com pesos \(1/m\), então é convexo sempre que cada \(\ell(\cdot, z_i)\) for convexa. (A notação \(\ell(\cdot, z)\) quer dizer a perda como função só dos pesos.)
:::

::: fold Um teste para uma variável, e por que a softplus é convexa
**Lema (convexidade em uma variável).** Para uma curva \(f : \mathbb R \to \mathbb R\) que pode ser derivada duas vezes, três frases dizem a mesma coisa, de modo que qualquer uma delas entrega as outras duas: (1) a curva é convexa; (2) a inclinação \(f'\) nunca cai conforme você vai para a direita (ela é monotonicamente não decrescente); (3) a segunda derivada \(f''\) não fica abaixo de zero em lugar nenhum.

*Prova.* (1 ⇒ 2.) Tome \(a < c\). A [desigualdade da tangente](#a-floor-under-your-feet) em \(a\), com \(u = c\), dá \(f(c) \ge f(a) + f'(a)(c - a)\); em \(c\), com \(u = a\), dá \(f(a) \ge f(c) + f'(c)(a - c)\). Some as duas e cancele \(f(a) + f(c)\): \(0 \ge f'(a)(c - a) - f'(c)(c - a)\), ou seja, \((f'(c) - f'(a))(c - a) \ge 0\). Como \(c - a > 0\), \(f'(c) \ge f'(a)\).

(2 ⇒ 1.) Tome \(u < v\), \(\alpha \in (0, 1)\) e \(x = \alpha u + (1 - \alpha) v\), de modo que \(u < x < v\). O teorema do valor médio diz que, entre dois pontos, uma função derivável tem em algum lugar a inclinação igual à inclinação média, então existem pontos \(\xi_1 \in (u, x)\) e \(\xi_2 \in (x, v)\) com \(f(x) - f(u) = f'(\xi_1)(x - u)\) e \(f(v) - f(x) = f'(\xi_2)(v - x)\). Como \(\xi_1 < \xi_2\) e \(f'\) não decresce, \(f'(\xi_1) \le f'(\xi_2)\). Ora, \(x - u = (1 - \alpha)(v - u)\) e \(v - x = \alpha(v - u)\), então

\[ \alpha\,(f(x) - f(u)) = \alpha (1 - \alpha)(v - u) f'(\xi_1) \le \alpha(1 - \alpha)(v - u) f'(\xi_2) = (1 - \alpha)(f(v) - f(x)). \]
Tip: A inclinação no trecho da direita é pelo menos a do trecho da esquerda, então a mudança de altura de \(u\) até \(x\), vezes \(\alpha\), é no máximo a mudança de \(x\) até \(v\), vezes \(1 - \alpha\).

Abra: \(\alpha f(x) - \alpha f(u) \le (1 - \alpha) f(v) - (1 - \alpha) f(x)\), então \(f(x) \le \alpha f(u) + (1 - \alpha) f(v)\). Os casos \(u > v\) e \(\alpha \in \{0, 1\}\) saem por simetria ou são triviais.

(2 ⇔ 3.) Uma função derivável, aqui \(f'\), não decresce exatamente quando a derivada dela é não negativa: se \(f'' \ge 0\), o teorema do valor médio dá \(f'(c) - f'(a) = f''(\xi)(c - a) \ge 0\) para \(a < c\); e, se \(f'\) não decresce, todo quociente de diferenças \((f'(a + t) - f'(a))/t\) com \(t > 0\) é não negativo, então o limite desses quocientes, \(f''(a)\), também é. \(\square\)

Dois exemplos. \(f(x) = x^2\) tem \(f'' = 2 > 0\), então é convexa. A **softplus**, \(f(x) = \log(1 + \exp(x))\), tem inclinação

\[ f'(x) = \frac{\exp(x)}{1 + \exp(x)} = \frac{1}{\exp(-x) + 1}. \]
Tip: A inclinação da softplus está sempre entre 0 e 1, e continua subindo conforme \(x\) cresce.
Formal: Essa inclinação é a função logística.

A primeira fração é a regra da cadeia (a inclinação de \(\log(1 + t)\) é \(1/(1 + t)\), vezes a inclinação \(\exp(x)\) do que está dentro), e a segunda divide em cima e embaixo por \(\exp(x)\). A inclinação sobe de 0 rumo a 1 conforme \(x\) cresce, então a softplus é convexa. Derivando mais uma vez, \(f''(x) = f'(x) f'(-x)\), que é a função logística da lição 9b vezes a imagem dela no espelho. Conferindo numa grade de pontos, com as tangentes e tudo:

```python
import math

f = lambda x: math.log(1 + math.exp(x))
df = lambda x: 1 / (1 + math.exp(-x))
d2f = lambda x: df(x) * df(-x)
grid = [k / 10 for k in range(-60, 61)]
print(all(df(a) <= df(b) for a, b in zip(grid, grid[1:])))
print(round(min(d2f(x) for x in grid), 4),
      round(max(d2f(x) for x in grid), 4))
gaps = [f(u) - (f(w) + df(w) * (u - w))
        for w in grid for u in grid]
print(round(min(gaps), 6))
```

Ele imprime `True`, depois `0.0025 0.25`, depois `0.0`: a inclinação nunca cai, a segunda derivada tem o pico em \(1/4\) e, em 14.641 pares, o gráfico nunca fica abaixo de uma tangente.
:::

Um problema assim ganha um nome. Na lição 3, um problema de aprendizado era uma classe de hipóteses \(\mathcal H\), um conjunto de exemplos \(Z\) e uma perda \(\ell(h, z) \ge 0\). Daqui em diante, uma hipótese é o vetor de pesos dela, então \(\mathcal H \subseteq \mathbb R^d\).

**Definição (problema de aprendizado convexo).** Um problema de aprendizado \((\mathcal H, Z, \ell)\) é **convexo** se a classe de hipóteses \(\mathcal H\) é um conjunto convexo e, para cada \(z \in Z\), a perda \(\ell(\cdot, z)\) é uma função convexa.

Em português claro, são **pesos para escolher num conjunto convexo, e uma tigela para cada mensagem.** Aí o ERM, que é achar em \(\mathcal H\) os pesos com a menor perda média, é a caminhada até o fundo de uma tigela só. Com poucas exigências a mais, algoritmos de uso geral resolvem problemas assim com eficiência.

::: fold O ERM é mesmo um problema de otimização convexa
**Lema.** Suponha que os pesos têm que vir de um conjunto convexo \(\mathcal H\) e que a perda \(\ell(\cdot, z)\) de todo exemplo \(z\) é convexa. Então procurar a menor perda média de treino dentro de \(\mathcal H\), que é o que o ERM faz, quer dizer descer uma tigela só sobre uma região sem buracos nem reentrâncias, ou seja, é um problema de otimização convexa.

*Prova.* O ERM devolve \(\operatorname{argmin}_{\mathbf w \in \mathcal H} L_S(\mathbf w)\), em que \(\operatorname{argmin}\) é o vetor de pesos que atinge o menor valor (\(\min\) seria o valor). A média \(L_S(\mathbf w) = \frac1m \sum_{i=1}^m \ell(\mathbf w, z_i)\) é uma soma de funções convexas com pesos não negativos \(1/m\), então é convexa. A restrição \(\mathbf w \in \mathcal H\) é pertencer a um conjunto convexo. \(\square\)

A regressão linear com perda quadrática é um problema desses: \(\mathcal H = \mathbb R^d\), exemplos \(z = (\mathbf x, y)\) em \(\mathbb R^{d+1}\) e \(\ell(\mathbf w, (\mathbf x, y)) = (\langle \mathbf w, \mathbf x \rangle - y)^2\). A regressão logística e os semiespaços com perda hinge também são. Aqui está o que o `argmin` escolhe entre quatro candidatos (quatro pontos soltos não formam um conjunto convexo, então isto só mostra o que a palavra quer dizer):

```python
S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
     ((2, 1), -1), ((1, 2), 1)]
X, Y = [(1,) + x for x, _ in S], [y for _, y in S]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
L_S = lambda w: sum(max(0, 1 - y * dot(w, x))
                    for x, y in zip(X, Y)) / len(S)
H = [(1, -2, 2), (0, 0, 0), (-1, 1, 0), (-1, 2, -2)]
print([L_S(w) for w in H], min(H, key=L_S))
```

Ele imprime `[2.8, 1.0, 0.7, 0.6] (-1, 2, -2)`.
:::

Chega de conversa, coloque as duas paisagens lado a lado e solte um caminhante em cada uma.

[[lab]]

No laboratório, você viu o caminhante do 0-1 parado no lugar, porque num patamar não tem inclinação para seguir, e o caminhante da hinge escorregar até o risco hinge 0,50, onde o semiespaço dele comete só os dois erros obrigatórios. Essa é a estratégia inteira numa imagem. Mas repare em como você soube que o caminhante tinha chegado: **você olhou o desenho.** Um programa não tem como olhar, ele precisa de uma prova.

## Um piso embaixo dos pés

::: cauliflower
Este é o trecho puxado, com um piso, um teto e para que os dois servem. Leia as figuras e as frases em negrito e deixe os blocos dobrados para uma segunda visita, que dá para acompanhar o resto sem eles.
:::

Na lição 9b, um **gradiente** zero era o seu certificado: a lista de inclinações, uma por peso, estava toda em zero, então nenhuma reta era melhor. Só que um caminhante nunca cai exatamente no zero, ele chega a 0,001 e fica na dúvida se isso já basta.

A resposta começa com uma coisa que uma função convexa faz de graça. Trace a tangente em qualquer ponto, que é a reta (em mais dimensões, o plano) que encosta no gráfico ali e tem a mesma inclinação.

[[diagram:tangent]]

**Afirmação (desigualdade da tangente).** Se \(f : \mathbb R^d \to \mathbb R\) é convexa e derivável, então, para quaisquer \(\mathbf w, \mathbf u\),

::: formula
\[ \part{true}{f(\mathbf u)} \ge \part{floor}{\part{here}{f(\mathbf w)} + \part{climb}{\langle \part{grad}{\nabla f(\mathbf w)}, \part{step}{\mathbf u - \mathbf w} \rangle}}. \]

```python
import math

dot = lambda u, v: sum(a * b for a, b in zip(u, v))
w, u = (0, 0, 0), (-1, 2, -2)
f_w, f_u = math.log(2), 0.5503    # o risco logístico em w e em u
g = <<grad|(0.0, -0.3, 0.1)>>
step = <<step|[a - b for a, b in zip(u, w)]>>
climb = <<climb|dot(g, step)>>
floor = <<floor|<<here|f_w>> + climb>>
print(round(<<true|f_u>>, 4), round(floor, 4))
```

```text
0.5503 -0.1069
```

- grad: As inclinações de \(f\) em \(\mathbf w\), uma por peso. \(\nabla\) se lê “grad”.
  Here: este é o risco logístico nas dez mensagens, com tudo zerado. Mexer no viés não faz nada, o peso de “free” abaixa o risco na taxa 0,3, e o de “meeting” aumenta o risco na taxa 0,1.
- step: A distância de \(\mathbf w\) até \(\mathbf u\), peso por peso.
  Here: o caminho todo até \(\mathbf w^\circ\).
- climb: Cada inclinação vezes o quanto aquele peso andou, tudo somado.
  Here: \(0 \cdot (-1) - 0.3 \cdot 2 + 0.1 \cdot (-2) = -0.8\).
- here: A altura onde você está.
  Here: \(\log 2 \approx 0.6931\).
- floor: A altura da tangente em \(\mathbf u\).
  Here: \(0.6931 - 0.8 = -0.1069\).
- true: A altura de verdade em \(\mathbf u\).
  Here: 0,5503, bem acima.
- all: **A tangente em qualquer ponto é um piso embaixo do gráfico inteiro**, e não só ali perto.
  Here: de um ponto só, você fica sabendo que o risco em \(\mathbf w^\circ\) é pelo menos \(-0.1069\). É verdade, mas por enquanto não muito emocionante.
:::

O risco de verdade em \(\mathbf w^\circ\), 0,55, fica acima do piso, \(-0.11\). É um piso fraco (até porque risco nunca é negativo mesmo), mas nunca fura.

::: fold Por que a tangente é um piso, e o gradiente por extenso
O truque é puxar a ponta de lá da vareta de volta para \(\mathbf w\), até a vareta virar a tangente.

*Prova.* Para \(\alpha \in (0, 1]\), a convexidade com os pontos \(\mathbf u\) e \(\mathbf w\) dá \(f(\mathbf w + \alpha(\mathbf u - \mathbf w)) \le (1 - \alpha) f(\mathbf w) + \alpha f(\mathbf u)\). Subtraia \(f(\mathbf w)\) e divida por \(\alpha\):

\[ \frac{f(\mathbf w + \alpha(\mathbf u - \mathbf w)) - f(\mathbf w)}{\alpha} \le f(\mathbf u) - f(\mathbf w). \]
Tip: Ande parte do caminho de \(\mathbf w\) até \(\mathbf u\): a mudança de altura, dividida pela fração que você andou, nunca passa da mudança da viagem inteira.

O lado esquerdo é o quanto \(f\) muda quando você anda uma fração \(\alpha\) do caminho até \(\mathbf u\), dividido por \(\alpha\). Conforme \(\alpha\) encolhe rumo a 0, esse quociente tende à inclinação de \(\alpha \mapsto f(\mathbf w + \alpha(\mathbf u - \mathbf w))\) em 0 (a seta \(\mapsto\) se lê “leva \(\alpha\) em”), e a regra da cadeia diz que essa inclinação é a taxa de cada peso vezes a velocidade com que aquele peso anda, \(\langle \nabla f(\mathbf w), \mathbf u - \mathbf w \rangle\). O lado direito não depende de \(\alpha\), então a desigualdade sobrevive ao limite. Reorganizando, sai a afirmação. \(\square\)

O gradiente é o vetor das derivadas parciais, \(\nabla f(\mathbf w) = \left( \frac{\partial f(\mathbf w)}{\partial w_1}, \dots, \frac{\partial f(\mathbf w)}{\partial w_d} \right)\): a entrada \(j\) é a taxa com que \(f\) muda quando só o peso \(j\) se mexe. Dá para medir o gradiente sem cálculo nenhum, cutucando cada peso em um milionésimo:

```python
import math

S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
     ((2, 1), -1), ((1, 2), 1)]
X, Y = [(1,) + x for x, _ in S], [y for _, y in S]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
f = lambda w: sum(math.log(1 + math.exp(-y * dot(w, x)))
                  for x, y in zip(X, Y)) / 10
w, h, grad = [0.0, 0.0, 0.0], 1e-6, []
for j in range(3):
    up = [c + h * (k == j) for k, c in enumerate(w)]
    grad.append(round((f(up) - f(w)) / h, 4))
print(round(f(w), 4), grad)
```

Ele imprime `0.6931 [0.0, -0.3, 0.1]`.
:::

Olhe o que aparece quando o gradiente é zero: o piso fica plano, exatamente na sua altura, então nada, em lugar nenhum, está abaixo dele. **Numa função convexa, um ponto plano é um mínimo global.** É o certificado da lição 9b de novo, agora para toda função convexa e derivável. (Funções com quinas, como \(|x|\), têm pontos sem gradiente, e a vez delas chega mais adiante.)

## Quase plano é quase lá

Agora vamos ao caminhante que para no *quase* plano. O piso não está mais nivelado, mas está só um pouco inclinado. Até onde o piso pode cair?

Depende de até onde você quer olhar. Digamos que você se compare com todos os vetores de pesos da bola de raio \(B\). O mais distante deles está, no máximo, à sua própria distância de volta até o zero, \(\|\mathbf w\|\), mais \(B\). O piso cai no máximo \(\|\nabla f(\mathbf w)\|\) a cada unidade que você anda, e você anda no máximo \(\|\mathbf w\| + B\) unidades. Multiplique os dois, e esse é o máximo que o piso consegue cair.

[[diagram:certificate]]

**Afirmação (um certificado de quase ótimo).** Se \(f\) é convexa e derivável, então, para todo \(\mathbf w\) e todo \(\mathbf u\) com \(\|\mathbf u\| \le B\),

::: formula
\[ \part{gap}{f(\mathbf w) - f(\mathbf u)} \le \part{cert}{\part{tilt}{\|\nabla f(\mathbf w)\|} \, \part{far}{(\part{len}{\|\mathbf w\|} + B)}}. \]

```python
import math

norm = lambda u: math.sqrt(sum(a * a for a in u))
w, B = [-1, -2, 2], 3
g = [-0.1657, -0.7809, 0.0957]    # o gradiente em w
f_w, f_u = 2.272, 0.5503          # risco em w, e em (-1, 2, -2)
tilt = <<tilt|norm(g)>>
far = <<far|<<len|norm(w)>> + B>>
cert = <<cert|tilt * far>>
gap = <<gap|f_w - f_u>>
print(round(tilt, 4), far, round(cert, 4), round(gap, 4))
```

```text
0.804 6.0 4.824 1.7217
```

- tilt: O comprimento do gradiente, que é a taxa mais íngreme com que o piso pode cair.
  Here: nos pesos \((-1, -2, 2)\), onde o risco logístico é 2,272, o gradiente tem comprimento 0,804.
- len: A que distância do zero você está.
  Here: \(\sqrt{1 + 4 + 4} = 3\).
- far: O mais longe que um concorrente da bola pode estar de você.
  Here: \(3 + 3 = 6\).
- cert: Inclinação vezes distância. Este é o **certificado**, e você calcula o certificado sem saber nada sobre os concorrentes.
  Here: \(0.804 \times 6 \approx 4.82\).
- gap: O quanto você é pior que um concorrente \(\mathbf u\) da bola.
  Here: contra \(\mathbf w^\circ\), que tem comprimento exatamente 3, você é pior por 1,72. Não espanta que o certificado cubra essa diferença.
- all: **Um gradiente curto prova que você está perto do melhor da bola.**
  Here: é uma promessa fraca, 4,82, porque você está longe do fundo. Vá descendo, que o gradiente encolhe e a mesma promessa fica forte.
:::

Esses números vêm de \((-1, -2, 2)\), um filtro ruim de propósito, de onde os dois laboratórios partem. Era isso que faltava ao caminhante: um número que ele consegue calcular sozinho, parado onde está, e que diz “ninguém na bola é mais que tanto melhor que eu”.

::: fold A prova, em três linhas, e onde a convexidade se esconde
*Prova.* A desigualdade da tangente em \(\mathbf w\) dá \(f(\mathbf u) \ge f(\mathbf w) + \langle \nabla f(\mathbf w), \mathbf u - \mathbf w \rangle\). Passe os termos de lado: \(f(\mathbf w) - f(\mathbf u) \le \langle \nabla f(\mathbf w), \mathbf w - \mathbf u \rangle\). Por Cauchy–Schwarz, o produto interno é no máximo \(\|\nabla f(\mathbf w)\| \, \|\mathbf w - \mathbf u\|\), e, pela desigualdade triangular, \(\|\mathbf w - \mathbf u\| \le \|\mathbf w\| + \|\mathbf u\| \le \|\mathbf w\| + B\). \(\square\)

Vale para todo \(\mathbf u\) da bola, portanto vale para o melhor. E veja qual passo carrega o peso: o primeirinho. Sem convexidade não tem piso, e aí a fórmula ainda dá um número, só que o número não quer dizer mais nada.

Estes são os mesmos números, calculados a partir das dez mensagens em vez de digitados (o `grad` é a regra da cadeia em cada mensagem):

```python
import math

S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
     ((2, 1), -1), ((1, 2), 1)]
X, Y = [(1,) + x for x, _ in S], [y for _, y in S]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
norm = lambda u: math.sqrt(dot(u, u))
f = lambda w: sum(math.log(1 + math.exp(-y * dot(w, x)))
                  for x, y in zip(X, Y)) / 10
grad = lambda w: [sum(-y * x[j] / (1 + math.exp(y * dot(w, x)))
                      for x, y in zip(X, Y)) / 10
                  for j in range(3)]
B, w, best = 3, [-1, -2, 2], (-1, 2, -2)
tilt = norm(grad(w))
far = norm(w) + B
cert = tilt * far
gap = f(w) - f(best)
print(round(f(w), 4), round(tilt, 4), far)
print(round(cert, 4), round(gap, 4))
```

Ele imprime `2.272 0.804 6.0` e depois `4.8241 1.7217`.
:::

::: guess
Alguém da equipe nem caminha. Ela digita pesos ao acaso até que, num risco convexo, \(\|\nabla f(\mathbf w)\|(\|\mathbf w\| + B)\) calhe de marcar menos de 0,01. Ela provou alguma coisa?

- Não, um acerto de sorte não é prova: Foi a sorte que decidiu onde ela caiu, mas a afirmação diz alguma coisa sobre como você chega a \(\mathbf w\)?
+ Sim, tanto quanto uma caminhada caprichada: A afirmação vale para todo \(\mathbf w\), não importa como você achou esse \(\mathbf w\).
- Só se ela também conferir alguns vizinhos: Não precisa de vizinho, porque o piso já cobre a bola inteira.

---

**Um certificado é uma prova sobre onde você parou, e não liga para como você chegou lá.** O único problema dessa pessoa é que ela pode passar um tempão digitando. Chegar lá é outra pergunta, e é a próxima.
:::

## Um passo em que dá para confiar

A caminhada em si é simples: calcule o gradiente, dê um passo contra o gradiente e repita. A única pergunta é o tamanho do passo. Se o passo é curto demais, o pessoal de operações paga milhares de passos, e se é longo demais, você pula o vale e cai mais alto do que começou.

A convexidade não tem como dizer qual é o tamanho, porque ela promete um piso e não fala nada sobre o quanto o gráfico entorta. Para isso, a inclinação precisa mudar com velocidade limitada.

**Definição (suavidade).** Uma função derivável \(f : \mathbb R^d \to \mathbb R\) é **\(\beta\)-suave** (*\(\beta\)-smooth*) se, para quaisquer \(\mathbf v, \mathbf w\),

::: formula
\[ \part{change}{\|\part{gv}{\nabla f(\mathbf v)} - \part{gw}{\nabla f(\mathbf w)}\|} \le \part{limit}{\beta \part{dist}{\|\mathbf v - \mathbf w\|}}. \]

```python
import math

df = lambda x: 1 / (1 + math.exp(-x))
v, w, beta = 1.0, 0.0, 0.25
gv = <<gv|df(v)>>
gw = <<gw|df(w)>>
change = <<change|abs(gv - gw)>>
limit = <<limit|beta * <<dist|abs(v - w)>>>>
print(round(gv, 4), gw, round(change, 4), limit)
```

```text
0.7311 0.5 0.2311 0.25
```

- gv: A inclinação num ponto.
  Here: a softplus, \(\log(1 + e^x)\), tem inclinação 0,7311 em 1.
- gw: A inclinação em outro.
  Here: 0,5 em 0.
- change: O quanto a inclinação mudou.
  Here: 0,2311.
- dist: O quanto você andou.
  Here: 1.
- limit: \(\beta\) (beta) é o limite de velocidade da inclinação.
  Here: a softplus é \(\frac14\)-suave, então o limite é 0,25.
- all: **A inclinação nunca muda mais que \(\beta\) vezes a velocidade com que o ponto anda.**
  Here: \(0.2311 \le 0.25\).
:::

E agora vem a parte boa. A convexidade pôs um piso embaixo do gráfico, e a suavidade põe um **teto** em cima dele, que é a tangente mais uma tigela.

**Afirmação (cota superior quadrática).** Se \(f\) é \(\beta\)-suave, então, para quaisquer \(\mathbf v, \mathbf w\),

::: formula
\[ \part{true}{f(\mathbf v)} \le \part{ceil}{\part{tan}{f(\mathbf w) + \langle \nabla f(\mathbf w), \mathbf v - \mathbf w \rangle} + \part{bowl}{\frac{\beta}{2} \|\mathbf v - \mathbf w\|^2}}. \]

```python
import math

f = lambda x: math.log(1 + math.exp(x))
df = lambda x: 1 / (1 + math.exp(-x))
w, beta = 2.0, 0.25
v = w - df(w) / beta
tan = <<tan|f(w) + df(w) * (v - w)>>
bowl = <<bowl|beta / 2 * (v - w) ** 2>>
ceil = <<ceil|tan + bowl>>
print(round(v, 4), round(tan, 4), round(bowl, 4))
print(round(<<true|f(v)>>, 4), round(ceil, 4))
```

```text
-1.5232 -0.9763 1.5516
0.1972 0.5753
```

- tan: A tangente em \(\mathbf w\), calculada em \(\mathbf v\), que é o piso de novo.
  Here: a softplus a partir de \(w = 2\), olhando para \(v = -1.5232\).
- bowl: \(\beta/2\) vezes a distância ao quadrado.
  Here: 1,5516.
- ceil: Piso mais tigela.
  Here: 0,5753.
- true: A altura de verdade.
  Here: 0,1972, entre o piso e o teto.
- all: **A tangente mais uma tigela de curvatura \(\beta\) é um teto em cima do gráfico.**
  Here: e este \(v\) não é um qualquer, é o ponto mais baixo do teto.
:::

[[diagram:sandwich]]

Por que o fundo do teto é especial? Porque, onde o teto é baixo, a função é pelo menos tão baixa quanto o teto, então o negócio é pular direto para lá. O fundo daquela tigela é um passo de tamanho \(1/\beta\) contra o gradiente, \(\mathbf v = \mathbf w - \frac1\beta \nabla f(\mathbf w)\), e, colocando esse passo no teto, sai

\[ f(\mathbf v) \le f(\mathbf w) - \frac{1}{2\beta}\|\nabla f(\mathbf w)\|^2. \]
Tip: Um passo do tamanho certo contra o gradiente abaixa \(f\) pelo menos um tanto garantido, e, quanto mais íngreme a inclinação de onde você sai, maior esse tanto.
Formal: Para uma \(f\) \(\beta\)-suave e o passo \(\mathbf v = \mathbf w - \nabla f(\mathbf w)/\beta\).

**Um passo de tamanho \(1/\beta\) contra o gradiente *garante* que \(f\) cai pelo menos \(\|\nabla f(\mathbf w)\|^2/(2\beta)\).** Na figura, a garantia é uma queda de 1,5516, e a queda de verdade é ainda melhor, 1,9297. Um passo de \(1/\beta\) nunca sobe a ladeira.

::: fold Por que o teto vale, e o passo feito na conta
*Prova da cota superior quadrática.* Ande de \(\mathbf w\) até \(\mathbf v\) pelo segmento e faça \(h(t) = f(\mathbf w + t(\mathbf v - \mathbf w))\) para \(t \in [0, 1]\). Pela regra da cadeia, \(h'(t) = \langle \nabla f(\mathbf w + t(\mathbf v - \mathbf w)), \mathbf v - \mathbf w \rangle\), que é contínua em \(t\) porque o gradiente é Lipschitz. O teorema fundamental do cálculo dá

\[ f(\mathbf v) - f(\mathbf w) = h(1) - h(0) = \int_0^1 \langle \nabla f(\mathbf w + t(\mathbf v - \mathbf w)), \mathbf v - \mathbf w \rangle \, dt. \]
Tip: A mudança total de altura de \(\mathbf w\) até \(\mathbf v\) são todas as mudancinhas ao longo da caminhada reta entre os dois, somadas.
Formal: O teorema fundamental do cálculo.

O sinal de integral \(\int_0^1 \dots \, dt\) soma a quantidade de dentro para todo \(t\) de 0 a 1, em fatias infinitamente finas de largura \(dt\): **a mudança total ao longo do segmento é a soma de todas as mudanças pequenas pelo caminho.** Para \(f(x) = x^2\) de 1 a 3, \(h'(t) = 4 + 8t\), e somando dá \(4 + 4 = 8 = 9 - 1\). Agora some e subtraia \(\nabla f(\mathbf w)\) dentro do produto interno:

\[ f(\mathbf v) - f(\mathbf w) = \langle \nabla f(\mathbf w), \mathbf v - \mathbf w \rangle + \int_0^1 \langle \nabla f(\mathbf w + t(\mathbf v - \mathbf w)) - \nabla f(\mathbf w), \mathbf v - \mathbf w \rangle \, dt. \]
Tip: A mudança de altura é o que a inclinação do começo prevê, mais uma correção pelo quanto a inclinação muda pelo caminho.

Por Cauchy–Schwarz e depois pela suavidade, a quantidade dentro da integral é no máximo \(\beta t \|\mathbf v - \mathbf w\|^2\), já que os dois pontos em que o gradiente é tomado estão a \(t\|\mathbf v - \mathbf w\|\) um do outro. Somando \(\beta t\) de 0 a 1, dá \(\beta/2\) (a área de um triângulo de largura 1 e altura \(\beta\)), então a integral é no máximo \(\frac\beta2 \|\mathbf v - \mathbf w\|^2\). \(\square\)

*O passo.* Com \(\mathbf v - \mathbf w = -\frac1\beta \nabla f(\mathbf w)\), a cota fica

\[ f(\mathbf v) \le f(\mathbf w) - \frac1\beta \|\nabla f(\mathbf w)\|^2 + \frac{\beta}{2} \cdot \frac{1}{\beta^2} \|\nabla f(\mathbf w)\|^2 = f(\mathbf w) - \frac{1}{2\beta}\|\nabla f(\mathbf w)\|^2. \]
Tip: Ponha o passo ladeira abaixo dentro do teto: o termo da inclinação tira o dobro do que o termo da tigela devolve, então metade fica como queda garantida.

E, quando \(f\) é convexa e \(\beta\)-suave, piso e teto juntos dizem

\[ 0 \le f(\mathbf v) - f(\mathbf w) - \langle \nabla f(\mathbf w), \mathbf v - \mathbf w \rangle \le \frac{\beta}{2}\|\mathbf v - \mathbf w\|^2. \]
Tip: A altura do gráfico acima da tangente nunca é menor que zero e nunca passa de uma tigela cuja curvatura é dada por \(\beta\).
Formal: Para uma \(f\) convexa e \(\beta\)-suave.

O meio é a altura do gráfico acima da tangente. Para a softplus em \(w = 0\), \(v = 2\), essa altura é \(2.1269 - 1.6931 = 0.4338\), entre 0 e o 0,5 da tigela.
:::

::: fold Um bônus: pontos baixos são pontos planos
Reorganizada, a garantia do passo diz \(\frac{1}{2\beta}\|\nabla f(\mathbf w)\|^2 \le f(\mathbf w) - f(\mathbf v)\). Se, além disso, \(f\) nunca é negativa, o lado direito é no máximo \(f(\mathbf w)\), e

\[ \|\nabla f(\mathbf w)\|^2 \le 2\beta f(\mathbf w). \]
Tip: Onde o valor da função é pequeno, a inclinação dela também tem que ser pequena.
Formal: Para uma \(f\) \(\beta\)-suave que nunca é negativa.

Uma função com essa propriedade se chama **autolimitada** (*self-bounded*): onde o valor é pequeno, o gradiente tem que ser pequeno também. Para \(x^2\) (que é 2-suave) em 3, \(36 = 2 \cdot 2 \cdot 9\), com igualdade. Uma lição mais adiante se apoia nisso.

\(x^2\) é 2-suave porque a inclinação \(2x\) muda exatamente duas vezes mais depressa que \(x\), e para essa função o piso mais a tigela vale com igualdade: \(v^2 = w^2 + 2w(v - w) + (v - w)^2\). A softplus é \(\frac14\)-suave porque a segunda derivada dela é \(f'(x) f'(-x) = 1/((1 + e^{-x})(1 + e^{x}))\), e o denominador é \(2 + e^x + e^{-x} \ge 4\), já que \(e^x + e^{-x} - 2 = (e^{x/2} - e^{-x/2})^2 \ge 0\). Então a inclinação nunca muda mais depressa que \(\frac14\) (teorema do valor médio). Conferindo numa grade:

```python
import math

f = lambda x: math.log(1 + math.exp(x))
df = lambda x: 1 / (1 + math.exp(-x))
beta = 1 / 4
grid = [k / 20 for k in range(-100, 101)]
print(round(max(abs(df(a) - df(b)) / (b - a)
                for a, b in zip(grid, grid[1:])), 4))
upper = min(f(w) + df(w) * (v - w) + beta / 2 * (v - w) ** 2
            - f(v) for w in grid for v in grid)
print(round(upper, 6))
print(round(min(2 * beta * f(w) - df(w) ** 2 for w in grid), 4))
w = 2.0
v = w - df(w) / beta
print(round(f(w) - f(v), 4), round(df(w) ** 2 / (2 * beta), 4))
```

Ele imprime `0.2499`, `0.0`, `0.0033` e `1.9297 1.5516`: o limite de velocidade, o teto, a autolimitação e o passo a partir de 2 superando a própria garantia.
:::

O pessoal confunde as duas palavras, então vamos ouvir as duas.

::: talk
**Convexa:** Eu sou o piso, e toda tangente minha fica embaixo de mim. É um vale só, sem truque.

**Suave:** Eu sou o teto e o limite de velocidade da inclinação. Comigo você sabe até onde pode dar o passo.

**Convexa:** Você fala como se não precisasse de mim.

**Suave:** Para descer a ladeira não preciso mesmo. Veja a **perda sigmoide**, \(1/(1 + e^{z})\) do score com sinal \(z\), que é uma versão macia do degrau 0-1, suave como ninguém.

**Convexa:** Mas reprova no meu teste da vareta. Em \(z = -4\) ela é 0,982, em \(z = 0\) é 0,5, então no meio do caminho a vareta está em 0,741, e a curva ali está em 0,881.

**Suave:** Então uma caminhada nela desce a cada passo cuidadoso.

**Convexa:** Desce até *onde*? Sem mim, um ponto plano não prova nada.
:::

Lembre também da hinge. Ela é convexa, mas **não** é suave: no score com sinal 1 ela tem uma quina em que o gradiente pula de \(-y\mathbf x\) para \(\mathbf 0\), então não existe \(\beta\) nenhum.

São duas coisas diferentes, e é bom não misturar. O **certificado** é uma prova sobre onde você parou, e a **regra do passo** é uma promessa feita antes de sair, de que a caminhada desce. Dá para ter uma sem a outra, e o pessoal de operações vai querer as duas.

## O seu filtro é suave até que ponto?

Então qual é o \(\beta\) do risco do seu filtro? A receita tem três linhas, e aqui está a receita na mensagem C, a mais comprida, com \(\|\mathbf x\|^2 = 1 + 16 + 4 = 21\).

1. **A curva sozinha.** A perda logística é \(\log(1 + e^{-z})\) do score com sinal \(z\), ou seja, a softplus com o sinal invertido. Inverter o sinal não muda o quanto uma curva entorta, então essa perda é \(\frac14\)-suave, como a softplus.
2. **Passando por uma mensagem.** Uma curva \(\beta\)-suave do score vira \(\beta \|\mathbf x\|^2\)-suave nos pesos, porque mensagens mais compridas entortam mais a paisagem. Para a C, dá \(\frac14 \cdot 21 = 5.25\).
3. **Todas as mensagens.** Uma média é tão suave quanto a média das constantes. Então faça a linha 2 para cada mensagem e tire a média.

::: fold Os dois fatos, provados
**Afirmação (suavidade através de uma função linear).** Alimente uma curva \(\beta\)-suave \(g : \mathbb R \to \mathbb R\) com um produto interno mais uma constante, \(f(\mathbf w) = g(\langle \mathbf w, \mathbf x \rangle + b)\), com \(\mathbf x \in \mathbb R^d\) e \(b \in \mathbb R\). A função dos pesos que resulta também é suave, e o limite de velocidade dela é o \(\beta\) esticado pelo comprimento de \(\mathbf x\) *ao quadrado*, ou seja, ela é \((\beta \|\mathbf x\|^2)\)-suave.

*Prova.* Pela regra da cadeia, \(\nabla f(\mathbf w) = g'(\langle \mathbf w, \mathbf x \rangle + b)\,\mathbf x\). Então, para quaisquer \(\mathbf v, \mathbf w\),

\[ \|\nabla f(\mathbf v) - \nabla f(\mathbf w)\| = |g'(\langle \mathbf v, \mathbf x \rangle + b) - g'(\langle \mathbf w, \mathbf x \rangle + b)| \, \|\mathbf x\| \le \beta \, |\langle \mathbf v - \mathbf w, \mathbf x \rangle| \, \|\mathbf x\| \le \beta \|\mathbf x\|^2 \|\mathbf v - \mathbf w\|, \]
Tip: Mova os pesos, e o gradiente muda no máximo \(\beta\), vezes o comprimento da mensagem ao quadrado, vezes o quanto você se moveu.

usando a regra da cadeia nos dois gradientes (eles têm em comum o fator \(\mathbf x\), cujo comprimento sai para fora), a suavidade de \(g\) e depois Cauchy–Schwarz. \(\square\)

Então, para \(y \in \{\pm 1\}\), a perda logística é \((\|\mathbf x\|^2/4)\)-suave, já que \(\|-y\mathbf x\| = \|\mathbf x\|\), e a perda quadrática \((\langle \mathbf w, \mathbf x \rangle - y)^2\) é \((2\|\mathbf x\|^2)\)-suave. Na mensagem C, a constante logística é 5,25, e pares de pesos sorteados chegam perto dela e nunca passam:

```python
import math, random

x, y = (1, 4, 2), 1
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
norm = lambda u: math.sqrt(dot(u, u))
dg = lambda a: -1 / (1 + math.exp(a))
grad = lambda w: [dg(y * dot(w, x)) * y * c for c in x]
rng, ratio = random.Random(4), 0.0
for _ in range(50000):
    v, w = ([rng.uniform(-0.2, 0.2) for _ in x] for _ in "vw")
    gap = [a - b for a, b in zip(grad(v), grad(w))]
    d = [a - b for a, b in zip(v, w)]
    ratio = max(ratio, norm(gap) / norm(d))
print(round(ratio, 2), dot(x, x) / 4)
```

Ele imprime `5.21 5.25`.

**Afirmação (suavidade de uma média).** Se \(f_i\) é \(\beta_i\)-suave para \(i = 1, \dots, m\), então \(f = \frac1m \sum_i f_i\) é \(\bar\beta\)-suave, com \(\bar\beta = \frac1m \sum_i \beta_i\) (“beta barra”, a média simples).

*Prova.* O gradiente de uma média é a média dos gradientes, \(\nabla f = \frac1m \sum_i \nabla f_i\). Então, pela desigualdade triangular, \(\|\nabla f(\mathbf v) - \nabla f(\mathbf w)\| \le \frac1m \sum_i \|\nabla f_i(\mathbf v) - \nabla f_i(\mathbf w)\| \le \frac1m \sum_i \beta_i \|\mathbf v - \mathbf w\|\), usando no último passo a suavidade de cada \(f_i\). \(\square\)
:::

::: pencil
Agora faça as três linhas para o risco logístico nas dez mensagens. Você precisa de \(\|\mathbf x\|^2\) de cada mensagem e de uma média.

:::: answer Confira
Os comprimentos ao quadrado, da A à E′, são 10, 6, 21, 2, 6, 2, 14, 1, 6, 6. A média é \(74/10 = 7.4\), e um quarto disso é \(\beta = 1.85\). Esse é um \(\beta\) seguro, o que estas regras provam, mas não é o menor que serviria.
::::
:::

Essa era a última peça. Dê passos de \(1/\beta\), para todo passo ajudar, e pare quando o certificado ficar pequeno o bastante. Cada passo é uma passada pelas mensagens, com tempo \(O(md)\) e espaço \(O(d)\) para os pesos e o gradiente. No filtro de verdade, \(m = 300\) e \(d = 31\), são cerca de 19.000 multiplicações com soma por passo, 9.300 para os scores e outro tanto para o gradiente. Compare com \(10^{42}\) rotulagens. (*Quantos* passos uma certa tolerância pede é pergunta para mais adiante.)

## Conserte o bug

O pessoal de operações topou tentar de novo, com condições, claro. Eles só assinam um serviço se **o passo for o de maior queda prometida**, escolhido antes de sair, **e se o certificado** marcar 0,01 ou menos quando a caminhada parar, em no máximo 300 passos, porque eles pagam por passo. O seu caminhante está pronto, e as escolhas são suas.

[[lab-act2]]

Só uma combinação resolve: a **perda logística com passo \(1/\beta\)**, com \(\beta\) igual à média do comprimento das mensagens ao quadrado, dividida por 4. A perda logística é convexa, então o certificado quer dizer alguma coisa, e é suave, então todo passo tem a garantia de ajudar. Nas dez mensagens, essa combinação leva 87 passos a partir do ponto do primeiro laboratório, e no máximo 173 a partir de qualquer ponto de uma grade de largadas espalhadas pela fatia.

As outras opções fracassam de jeitos instrutivos. A perda 0-1 marca 0 de cara, num patamar, e não prova nada. A perda hinge é convexa, mas perto do fundo a inclinação pula em vez de encolher, então em 300 passos do caminhante do primeiro laboratório o certificado dela nunca cai abaixo de 0,4271, o que é verdade, mas não serve para nada. A hinge não tem \(\beta\), então nenhum passo tinha garantia. A sigmoide é a traiçoeira: com a constante dela, \(\beta = 0.7121\), e passo \(3/\beta\), a fórmula marca 0,01 depois de 181 passos num ponto em que metade das mensagens está errada. É um número pequeno e é uma mentira, porque não tem piso.

E o \(3/\beta\) na perda logística? Chegou a 0,01 em só 27 passos, **e esse certificado vale tanto quanto qualquer outro**. Só que nada prometia que a caminhada ia chegar lá, porque o teto deixa um passo desse tamanho subir. Teve prova no fim, mas nenhuma promessa no começo.

::: fold A caminhada vencedora em forma de programa
```python
import math

S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
     ((2, 1), -1), ((1, 2), 1)]
X, Y = [(1,) + x for x, _ in S], [y for _, y in S]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
norm = lambda u: math.sqrt(dot(u, u))
f = lambda w: sum(math.log(1 + math.exp(-y * dot(w, x)))
                  for x, y in zip(X, Y)) / 10
grad = lambda w: [sum(-y * x[j] / (1 + math.exp(y * dot(w, x)))
                      for x, y in zip(X, Y)) / 10
                  for j in range(3)]
risk01 = lambda w: sum(y * dot(w, x) <= 0
                       for x, y in zip(X, Y)) / 10
beta, B, w, ok = 1.85, 3, [-1.0, -2.0, 2.0], True
for t in range(1, 301):
    g = grad(w)
    v = [a - b / beta for a, b in zip(w, g)]
    ok = ok and f(w) - f(v) >= dot(g, g) / (2 * beta) - 1e-12
    w = v
    cert = norm(grad(w)) * (norm(w) + B)
    if t in (1, 10, 50) or cert <= 0.01:
        print(t, round(f(w), 4), round(cert, 4), risk01(w))
    if cert <= 0.01:
        break
print(ok, [round(c, 2) for c in w])
```

Ele imprime

```
1 1.9381 4.1654 0.7
10 0.7174 1.1867 0.5
50 0.4836 0.0651 0.2
87 0.4827 0.01 0.2
True [-0.9, 1.36, -0.93]
```

As colunas são o passo, o risco logístico, o certificado e o risco 0-1. O certificado encolhe de 4,82 até 0,01 em 87 passos, todo passo entregou a queda garantida (`True`), e a caminhada para perto dos pesos da lição 9b, \((-0.92, 1.38, -0.95)\).
:::

Uma caminhada que para sozinha e ainda entrega a própria prova. Era isso que você veio buscar.

## Resumindo, e o próximo bug

::: recap
- **Convexa:** o gráfico nunca fura a vareta para cima. Aí todo mínimo local é global, e toda tangente é um piso.
- **Suave:** a inclinação tem um limite de velocidade, \(\beta\). Aí um passo de \(1/\beta\) contra o gradiente nunca sobe.
- **Certificado:** num risco convexo, \(\|\nabla f(\mathbf w)\|(\|\mathbf w\| + B)\) prova o quanto é bom o ponto onde você parou. E a regra do passo promete, de antemão, que você vai descer.
- **Sem convexidade**, o mesmo número não prova nada.
:::

No seu filtro, isso quer dizer usar o risco logístico, dar passos de \(1/\beta\) e parar quando o certificado ficar pequeno. A busca pelo menor número de erros em 300 mensagens podia ter rodado por \(10^{29}\) anos. Nas dez mensagens, descer uma tigela levou 87 passos e veio com uma prova sobre a tigela, mas não sobre os erros.

Você manda o relatório para o pessoal de operações se achando.

A resposta volta em menos de uma hora: “**Com certificado em qual e-mail?** A sua prova é sobre as dez mensagens com que você treinou, mas a gente precisa de uma promessa sobre o e-mail do mês que vem, a partir dos 3.000 rótulos que dá para pagar. E, por falar nisso, **a gente conta erros**, não pontos na sua tigela.”

Um colega, lendo por cima do seu ombro, deu de ombros: “É convexo, claro que aprende. É só botar mais rótulos.”

Será? Descer até o fundo de uma tigela *nestas* mensagens diz alguma coisa sobre as próximas? Essa é a próxima lição, e a sua colega vai ter uma surpresa.

## Ainda com fôlego?

### O outro limite de velocidade: Lipschitz

A suavidade limita a velocidade com que a inclinação muda, mas existe um primo mais velho que limita a velocidade com que o *valor* muda. Para o conserto você não precisa desse primo, mas a promessa sobre o e-mail do mês que vem vai precisar.

**Definição (função de Lipschitz).** Seja \(C \subseteq \mathbb R^d\). Uma função \(f : \mathbb R^d \to \mathbb R^k\) é **\(\rho\)-Lipschitz** em \(C\) se, para quaisquer \(\mathbf w_1, \mathbf w_2 \in C\),

::: formula
\[ \part{out}{\| f(\mathbf w_1) - f(\mathbf w_2) \|} \le \part{limit}{\rho \, \part{in}{\| \mathbf w_1 - \mathbf w_2 \|}}. \]

```python
short = lambda a: max(0, 1 - a)
rho, w1, w2 = 1, 3, -1
out = <<out|abs(short(w1) - short(w2))>>
limit = <<limit|rho * <<in|abs(w1 - w2)>>>>
print(out, limit, out <= limit)
```

```text
2 4 True
```

- out: A distância entre as duas saídas. A saída pode ser uma lista de \(k\) números, por isso é um comprimento.
  Here: a falta \(\max\{0, 1 - a\}\) nos scores 3 e \(-1\) dá 0 e 2.
- in: A distância entre as duas entradas.
  Here: 4.
- limit: \(\rho\) (rô) é o limite de velocidade.
  Here: \(1 \cdot 4\).
- all: **A saída nunca anda mais que \(\rho\) vezes o que a entrada andou.**
  Here: \(2 \le 4\).
:::

[[diagram:lipschitz]]

Para uma \(f : \mathbb R \to \mathbb R\) derivável tem uma condição suficiente fácil de testar. O teorema do valor médio dá \(f(w_1) - f(w_2) = f'(u)(w_1 - w_2)\) para algum \(u\) no meio, então, se \(|f'| \le \rho\) em todo lugar, \(f\) é \(\rho\)-Lipschitz. E o fato que interessa ao seu filtro é este: **a perda hinge numa mensagem \(\mathbf x\) é \(\|\mathbf x\|\)-Lipschitz em \(\mathbf w\).** Então, se nenhuma mensagem é mais comprida que \(R\), a perda hinge é \(R\)-Lipschitz em todas as mensagens. Para as dez mensagens, \(R = \sqrt{21} \approx 4.58\).

::: fold Quatro exemplos, a regra da composição e a hinge
- **Uma função linear \(f(\mathbf w) = \langle \mathbf v, \mathbf w \rangle + b\) é \(\|\mathbf v\|\)-Lipschitz.** Por Cauchy–Schwarz, \(|f(\mathbf w_1) - f(\mathbf w_2)| = |\langle \mathbf v, \mathbf w_1 - \mathbf w_2 \rangle| \le \|\mathbf v\| \, \|\mathbf w_1 - \mathbf w_2\|\).
- **A falta \(\phi(a) = \max\{0, 1 - a\}\) é 1-Lipschitz em \(\mathbb R\).** Os dois pedaços, \(0\) e \(1 - a\), são 1-Lipschitz, e mudar cada argumento de um máximo em no máximo \(t\) muda o máximo em no máximo \(t\).
- **O cubo \(x^3\) não é \(\rho\)-Lipschitz em \(\mathbb R\) para nenhum \(\rho > 0\).** Tome \(x_1 = \sqrt\rho\) e \(x_2 = \sqrt\rho + 1\). Aí \(x_2^3 - x_1^3 = 3\rho + 3\sqrt\rho + 1 > \rho = \rho |x_2 - x_1|\). O cubo *é* \(\rho\)-Lipschitz no conjunto limitado \(\{x : |x| \le \sqrt{\rho/3}\}\), porque ali \(|x_1^3 - x_2^3| = |x_1^2 + x_1 x_2 + x_2^2| \, |x_1 - x_2| \le \rho |x_1 - x_2|\).
- **A softplus é 1-Lipschitz em \(\mathbb R\).** A inclinação dela, \(1/(\exp(-x) + 1)\), fica estritamente entre 0 e 1.

A inclinação mais íngreme entre dois pontos quaisquer de uma grade fina é o menor \(\rho\) que funciona ali:

```python
import math

def max_slope(f, lo, hi, n=400):
    pts = [lo + (hi - lo) * k / n for k in range(n + 1)]
    return max(abs(f(a) - f(b)) / (b - a)
               for i, a in enumerate(pts) for b in pts[i + 1:])

rho = 3
print(round(max_slope(lambda a: max(0, 1 - a), -5, 5), 3))
print(round(max_slope(lambda x: x ** 3, -1, 1), 3))
print(round(max_slope(lambda x: math.log(1 + math.exp(x)),
                      -5, 5), 3))
x1, x2 = math.sqrt(rho), math.sqrt(rho) + 1
print(round(x2 ** 3 - x1 ** 3, 3), rho * (x2 - x1))
```

Ele imprime `1.0`, `2.985`, `0.993` e `15.196 3.0`.

**Afirmação (composição).** Encadeie duas funções, \(f(\mathbf x) = g_1(g_2(\mathbf x))\): primeiro \(g_2\), que é \(\rho_2\)-Lipschitz, depois \(g_1\), que é \(\rho_1\)-Lipschitz. Os dois limites de velocidade se multiplicam, e \(f\) é \((\rho_1 \rho_2)\)-Lipschitz. Quando o primeiro passo é um produto interno mais uma constante, \(g_2(\mathbf x) = \langle \mathbf v, \mathbf x \rangle + b\), com \(\mathbf v \in \mathbb R^d\) e \(b \in \mathbb R\), isso faz de \(f\) uma função \((\rho_1 \|\mathbf v\|)\)-Lipschitz.

*Prova.* Aplique as duas condições, uma depois da outra:

\[ |f(\mathbf w_1) - f(\mathbf w_2)| = |g_1(g_2(\mathbf w_1)) - g_1(g_2(\mathbf w_2))| \le \rho_1 \|g_2(\mathbf w_1) - g_2(\mathbf w_2)\| \le \rho_1 \rho_2 \|\mathbf w_1 - \mathbf w_2\|. \]
Tip: Encadeie duas funções que têm cada uma um limite de velocidade, e o limite do conjunto encadeado é um vezes o outro.

O caso especial usa \(\rho_2 = \|\mathbf v\|\), do exemplo linear. \(\square\)

*A hinge.* Em função do score com sinal, a hinge é aquela falta \(\phi\) do segundo exemplo acima, que é 1-Lipschitz. O score com sinal \(\mathbf w \mapsto \langle y \mathbf x, \mathbf w \rangle\) é linear, com \(\|y \mathbf x\| = \|\mathbf x\|\). Pela composição, a perda hinge é \(\|\mathbf x\|\)-Lipschitz. Veja na mensagem mais comprida e na mais curta, com pares de pesos sorteados:

```python
import math, random

X = [(1, 3, 0), (1, 2, 1), (1, 4, 2), (1, 1, 0), (1, 1, 2),
     (1, 0, 1), (1, 2, 3), (1, 0, 0)]
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
norm = lambda u: math.sqrt(dot(u, u))
hinge = lambda w, x, y: max(0, 1 - y * dot(w, x))
rng = random.Random(2)
for x in (X[2], X[7]):
    ratio = 0.0
    for _ in range(50000):
        w1, w2 = ([rng.uniform(-2, 2) for _ in x] for _ in "12")
        d = [a - b for a, b in zip(w1, w2)]
        ratio = max(ratio, abs(hinge(w1, x, 1) - hinge(w2, x, 1))
                    / norm(d))
    print(x, round(ratio, 2), round(norm(x), 2))
```

Ele imprime `(1, 4, 2) 4.58 4.58` e `(1, 0, 0) 1.0 1.0`.
:::

### Onde o pessoal escorrega

**“Gradiente zero quer dizer que você chegou ao fundo.”** Só numa função convexa. Nos patamares, o gradiente é zero em todo lugar onde existe, tanto no 0,8 quanto no 0,2.

**“Suave quer dizer convexa.”** A suavidade limita a velocidade com que a inclinação muda, mas não diz nada sobre o lado para onde a curva entorta.

**“Passo maior chega mais rápido, então é melhor.”** Pode chegar, mas também pode subir. O Problema 1 deixa você ver isso acontecer.

**“O meu teste de varetas ao acaso não achou nada, então é convexa.”** Um teste só consegue achar violações. Para provar que uma função é convexa, monte a função com peças convexas e as três regras.

**“A hinge é convexa, então o certificado resolve para ela.”** Longe das quinas o certificado é verdadeiro, mas não serve para nada, porque perto do fundo a inclinação fica pulando em vez de encolher, e o número nunca fica pequeno.

### Teste o que ficou

Escreva as respostas, com o raciocínio, antes de abrir.

1. Abra a prova de “Um vale só”, se ainda não abriu. Qual das desigualdades dessa prova usa a convexidade? Depois pegue o risco 0-1 ao longo do botão, com \(\mathbf u = -\mathbf w^\circ\) (risco 0,8) e \(\mathbf v = \mathbf w^\circ\) (risco 0,2). Para um \(\alpha > 0\) pequeno, a convexidade obrigaria o risco em \(\mathbf u + \alpha(\mathbf v - \mathbf u)\) a ser no máximo quanto, e quanto esse risco é de verdade?
2. Um caminhante na perda sigmoide das dez mensagens, com passo \(3/\beta\), parou onde a fórmula do certificado marca 0,01, com risco sigmoide 0,5011 e pesos de comprimento 5,38. Qual passo da prova do certificado falha? Ache um vetor de pesos na bola de raio 3 que ganhe desse ponto por mais de 0,01. Importa que os pesos do caminhante estejam fora da bola? E a caminhada logística com passo \(3/\beta\), que também parou abaixo de 0,01: o número dela é um certificado?
3. No risco logístico das dez mensagens (\(\beta = 1.85\)), o caminhante está num ponto em que o gradiente tem comprimento 0,02 e os pesos têm comprimento 1,8. Com \(B = 3\), o risco ali pode estar no máximo quanto acima do melhor risco da bola? E o próximo passo de tamanho \(1/\beta\) vai abaixar o risco em pelo menos quanto?

::: fold Confira a resposta da pergunta 1
É a que limita o gráfico pela vareta, \(f(\alpha \mathbf v + (1 - \alpha)\mathbf u) \le (1 - \alpha) f(\mathbf u) + \alpha f(\mathbf v)\). A convexidade obrigaria o risco a ser no máximo \((1 - \alpha) \cdot 0.8 + \alpha \cdot 0.2 = 0.8 - 0.6\alpha\), abaixo de 0,8, mas o risco é exatamente 0,8 para todo \(\alpha < 1/2\).
:::

::: fold Confira a resposta da pergunta 2
Falha o primeirinho, a desigualdade da tangente, porque a perda sigmoide não é convexa, então não tem piso. \(\mathbf w^\circ = (-1, 2, -2)\) tem comprimento exatamente 3, e o risco sigmoide de \(\mathbf w^\circ\) é 0,2687, muito mais que 0,01 abaixo de 0,5011. Onde estão os pesos do caminhante não importa, porque a afirmação aceita qualquer \(\mathbf w\), e só o concorrente \(\mathbf u\) tem que estar na bola. Pelo mesmo motivo, o número da caminhada logística é um certificado, e dos bons: o risco logístico é convexo, e a afirmação nunca pergunta como o caminhante chegou lá. O que faltou a essa caminhada foi uma promessa feita de antemão.

```python
import math

S = [((3, 0), 1), ((2, 1), 1), ((4, 2), 1), ((1, 0), 1),
     ((1, 2), -1), ((0, 1), -1), ((2, 3), -1), ((0, 0), -1),
     ((2, 1), -1), ((1, 2), 1)]
w = (-1, 2, -2)
score = lambda x, y: y * (w[0] + w[1] * x[0] + w[2] * x[1])
print(round(sum(1 / (1 + math.exp(score(x, y)))
                for x, y in S) / 10, 4))
```

Ele imprime `0.2687`.
:::

::: fold Confira a resposta da pergunta 3
O risco pode estar no máximo \(0.02 \times (1.8 + 3) = 0.096\) acima do melhor da bola, e o próximo passo abaixa o risco em pelo menos \(0.02^2 / (2 \cdot 1.85) \approx 0.000108\).
:::

### Um problema para mastigar

**Problema 1 (até que tamanho o passo é seguro?).** (a) Seja \(f\) \(\beta\)-suave e \(0 < \eta \le 1/\beta\). Use a cota superior quadrática para mostrar que o passo \(\mathbf v = \mathbf w - \eta \nabla f(\mathbf w)\) satisfaz \(f(\mathbf v) \le f(\mathbf w) - \frac\eta2 \|\nabla f(\mathbf w)\|^2\). (b) Pegue \(f(x) = x^2\), que é 2-suave, e rode \(x \leftarrow x - \eta f'(x)\) a partir de \(x = 1\) com \(\eta = 1/\beta\), \(2/\beta\) e \(3/\beta\). O que acontece em cada caso? Depois diga por que o pessoal de operações assina um passo de \(1/\beta\) e não um de \(3/\beta\), mesmo numa rodada em que o \(3/\beta\) terminou primeiro com um bom certificado.

::: fold Uma primeira dica
Em (a), coloque \(\mathbf v - \mathbf w = -\eta \nabla f(\mathbf w)\) no teto e junte os dois múltiplos de \(\|\nabla f(\mathbf w)\|^2\). Em (b), escreva cada atualização como “\(x\) vira alguma coisa vezes \(x\)”.
:::

::: fold Confira
(a) O teto dá \(f(\mathbf v) \le f(\mathbf w) - \eta \|\nabla f(\mathbf w)\|^2 + \frac{\beta}{2}\eta^2 \|\nabla f(\mathbf w)\|^2 = f(\mathbf w) - \eta (1 - \frac{\beta\eta}{2}) \|\nabla f(\mathbf w)\|^2\), e \(\beta \eta \le 1\) faz o parêntese ser pelo menos um meio.

(b) Com \(\eta = 0.5\), \(x\) vira \(x - x = 0\), um passo até o fundo. Com \(\eta = 1\), \(x\) vira \(-x\) e fica quicando entre 1 e \(-1\) para sempre. Com \(\eta = 1.5\), \(x\) vira \(-2x\): 1, \(-2\), 4, \(-8\), rumo ao infinito. O certificado no fim de uma caminhada com \(3/\beta\) vale tanto quanto qualquer outro, o que falta é a promessa. Pela própria álgebra do item (a), o teto promete uma queda para todo passo menor que \(2/\beta\), e a maior queda prometida é em \(1/\beta\). De \(2/\beta\) em diante nada é prometido, e o \(3/\beta\) cai nessa faixa.
:::
