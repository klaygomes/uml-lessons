# Métodos de kernel

## Um bilhão de features que você nunca escreve

Na segunda de manhã, o phishing tinha mudado. “Você foi o vencedor, resgate o seu prêmio.” “Verifique a sua senha hoje.” O filtro soft-SVM da [lição 15b](../../15b-soft-svm/3-page/3-page.html), aquele com certificado, deixou quase tudo passar para a caixa de entrada.

Quem lê uma palavra de cada vez entende o motivo. O pessoal de facilities anuncia o “vencedor” do concurso de bolo todo mês, todo mundo “resgata” despesas o tempo inteiro, a TI pede para você “verificar” o notebook e o suporte redefine senhas todo dia. Nenhuma palavra sozinha é suspeita, o que marca o spam é um **par**: “winner” (vencedor) junto com “claim” (resgatar), ou “verify” (verificar) junto com “password” (senha).

Mas espera: um semiespaço soma evidências, então deve conseguir somar duas palavras. Aqui estão quatro mensagens, todas falando de almoço (“lunch”). Um 1 quer dizer que a palavra aparece.

| palavra | A | B | C | D |
|---|---|---|---|---|
| winner | 1 | 0 | 1 | 0 |
| claim | 1 | 0 | 0 | 1 |
| verify | 0 | 1 | 1 | 0 |
| password | 0 | 1 | 0 | 1 |
| lunch | 1 | 1 | 1 | 1 |
| **rótulo** | spam | spam | ok | ok |

O semiespaço da lição 9a dá um peso a cada palavra, soma um termo de viés e chama a mensagem de spam quando o score total passa de zero. Você quer A e B acima de zero, e C e D em zero ou abaixo. Só que, se você der um peso grande a “winner”, C vira spam, e, se der um peso grande a “claim”, quem vira é D.

::: guess
Antes de tentar o centésimo conjunto de pesos, faça uma conta pequena no papel. Some as duas colunas de spam, A e B, palavra por palavra, e depois as duas colunas ok, C e D. Como ficam as duas listas?

- A lista do spam tem mais coisa: Conte de novo, palavra por palavra. Cada palavra aparece de um lado tantas vezes quanto do outro.
+ São idênticas: Isso. 1, 1, 1, 1, 2 dos dois lados.
- Depende dos pesos: As somas só usam a tabela. Nenhum peso entrou ainda.

---

As duas somas dão 1, 1, 1, 1, 2, ou seja, **a mesma lista**. Agora escolha pesos quaisquer. O score de A mais o score de B sai da lista do spam (mais duas vezes o termo de viés), e o score de C mais o de D sai da lista ok (mais duas vezes o termo de viés). Entra a mesma lista, sai o mesmo número. Um semiespaço que acertasse as quatro precisaria que esse número fosse maior que zero e, ao mesmo tempo, zero ou menos.

```python
junk = [[1, 1, 0, 0, 1], [0, 0, 1, 1, 1]]
keep = [[1, 0, 1, 0, 1], [0, 1, 0, 1, 1]]
for rows in (junk, keep):
    print([sum(column) for column in zip(*rows)])
```

Ele imprime `[1, 1, 1, 1, 2]` duas vezes.
:::

Então nenhum semiespaço sobre palavras soltas acerta essas quatro. O soft-SVM não está procurando mal, e mais rótulos não vão ajudar, porque a classe simplesmente não consegue dizer a regra. É o erro de aproximação da [lição 5](../../05-no-free-lunch/3-page/3-page.html), na versão mais teimosa.

::: /guess

A sua colega veio com o conserto óbvio. Se o spam é marcado por pares, dê pares ao filtro: uma feature nova de sim ou não para cada duas palavras. Aí um semiespaço consegue dizer “winner e claim” diretamente. E, se o spam do mês que vem usar três palavras, acrescente os trios.

A ideia é boa, mas agora conte. Com um vocabulário de 50.000 palavras, o número de produtos de no máximo \(k\) palavras (contando o produto vazio, uma constante) é \(\binom{50{,}000 + k}{k}\), que se lê “combinação de 50.000 mais \(k\), \(k\) a \(k\)”.

```python
from math import comb

for k in (2, 3):
    features = comb(50_000 + k, k)
    size = 8 * features / 1e9
    print(k, f"{features:.3e}", f"{size:,.1f} GB")
```

Ele imprime `2 1.250e+09 10.0 GB` e `3 2.084e+13 166,686.7 GB` (no Python, o ponto marca os decimais e a vírgula separa os milhares). Com pares, só o vetor de pesos já tem 1,25 bilhão de entradas, 10 gigabytes, e cada passo de treino teria que mexer neles. Com trios são 21 trilhões, cerca de 167 terabytes, que você não consegue nem guardar.

**Será que um filtro consegue usar features que ele nunca monta?** Parece o mesmo que querer comer um bolo que ninguém assou, mas até o fim desta lição o seu filtro vai fazer exatamente isso, e você vai ter conferido o truque com as próprias mãos, em nove multiplicações.

## Entorte a reta

Vamos encolher o problema até dar para ver tudo, esquecendo as palavras por um instante. Nesta sala de correio, o spam gosta da noite. Então descreva cada mensagem por um número só, \(x\): a hora em que ela foi enviada, contada a partir do meio-dia, de \(-12\) (meia-noite) a \(11\) (23 h). Uma mensagem é spam, \(+1\), quando \(|x| > 6\), ou seja, antes das 6 da manhã ou depois das 6 da tarde. Nas outras horas ela é ok, \(-1\).

O spam fica nas duas pontas da reta, com as mensagens do dia no meio. Um semiespaço numa reta é um corte só: “\(+1\) à direita de \(t\)”, ou à esquerda. Ache um bom corte e, quando cansar, aperte Levantar.

[[lab]]

O que o Levantar faz é o seguinte. Cada hora \(x\) vira o par \(\psi(x) = (x, x^2)\) (leia “psi de x”), um ponto no plano, e todos caem sobre uma parábola. Os pontos do dia têm \(x^2 \le 36\) e os da noite, \(x^2 \ge 49\), então uma linha horizontal entre essas alturas passa limpinha entre os dois grupos. Ponha a linha em 42.

A regra no plano é um semiespaço comum. O vetor de pesos é \(\mathbf w = (0, 1)\), que quer dizer “olhe só a altura”, e da altura ele subtrai 42:

::: formula
\[ \part{rule}{h(x)} = \part{sign}{\operatorname{sign}} \big( \part{inner}{\langle \mathbf w, \part{lift}{\psi(x)} \rangle} - \part{cut}{42} \big) \]

```python
<<lift|psi = lambda x: (x, x * x)>>
w, cut = (0, 1), <<cut|42>>

def h(x):
    score = <<inner|sum(a * b for a, b in zip(w, psi(x)))>>
    <<sign|return 1 if score - cut > 0 else -1>>

hours = range(-12, 12)
print(<<rule|all(h(x) == (1 if abs(x) > 6 else -1) for x in hours)>>)
```

```text
True
```

- lift: As coordenadas novas do ponto: o próprio número e o quadrado dele.
  Here: \(\psi(8) = (8, 64)\), uma mensagem enviada às 20 h.
- inner: O produto interno: multiplique as entradas que se correspondem e some. Com \(\mathbf w = (0, 1)\), é simplesmente a altura.
  Here: \(0 \cdot 8 + 1 \cdot 64 = 64\).
- cut: A altura da linha que separa.
  Here: 42.
- sign: \(+1\) acima da linha, \(-1\) no resto.
  Here: \(64 - 42 = 22\), então \(+1\). Em \(x = 5\), dá \(25 - 42 = -17\).
- rule: Uma regra sobre os números originais: leve o ponto para a parábola e depois pergunte ao semiespaço.
  Here: certa nas 24 horas.
- all: **Uma mensagem é spam quando a altura dela na parábola passa de 42.**
  Here: `True`.
:::

É um corte reto no plano e dois cortes na reta. Nada mudou nas mensagens, só o jeito de descrever cada uma.

Essa jogada tem nome. Um mapa \(\psi\) (isto é, uma função) que pega cada entrada e devolve uma lista de números (ou, de modo mais geral, um vetor) é um **embedding**, e o espaço onde esses vetores ficam é o **espaço de features**. Cada coordenada de \(\psi(x)\) é uma feature nova, calculada a partir da entrada, como “aparecem winner e claim”.

Na sala de correio, você usa o embedding assim. Escolha um \(\psi\) que combine com o que você sabe sobre o spam, levando \(\mathcal X\), tudo o que pode chegar, para um espaço vetorial \(\mathcal F\). Passe as mensagens de treino por ele, sem mexer nos rótulos: \(S = ((x_1, y_1), \dots, (x_m, y_m))\) vira a **sequência imagem** \(\hat S = ((\psi(x_1), y_1), \dots, (\psi(x_m), y_m))\). Treine um semiespaço nela e, quando chegar mensagem nova, passe por \(\psi\) primeiro e depois pergunte ao semiespaço. Em geral, \(\mathcal F = \mathbb R^n\), mas daqui a pouco a gente vai querer infinitas dimensões.

Nada se perde na tradução: **a taxa de erro do semiespaço no espaço de features é exatamente a taxa de erro do filtro nas mensagens.**

::: fold Por que a taxa de erro sobrevive à viagem, com o enunciado exato
Uma distribuição \(\mathcal D\) sobre pares de entrada e rótulo induz uma **distribuição imagem** \(\mathcal D_\psi\) sobre vetores de features e rótulos: sorteie \((x, y) \sim \mathcal D\) e entregue \((\psi(x), y)\). Formalmente, \(\mathcal D_\psi(A) = \mathcal D(\{(x, y) : (\psi(x), y) \in A\})\) para todo conjunto (mensurável) \(A\): um conjunto de pares no espaço de features recebe a probabilidade que os pares originais tinham.

**Afirmação (o risco verdadeiro se conserva).** Para toda hipótese \(h\) no espaço de features,

::: formula
\[ \part{left}{L_{\mathcal D_\psi}(h)} = \part{prob}{\mathbb P_{(x, y) \sim \mathcal D}} \big[ \part{wrong}{h(\psi(x)) \ne y} \big] = \part{right}{L_{\mathcal D}(h \circ \psi)}. \]

```python
from fractions import Fraction

hours = range(-12, 12)
D = {(x, 1 if abs(x) > 6 else -1): Fraction(1, 24) for x in hours}
psi = lambda x: (x, x * x)
h = lambda z: 1 if z[1] - 30 > 0 else -1

D_psi = {(psi(x), y): p for (x, y), p in D.items()}
left = <<left|sum(p for (z, y), p in D_psi.items() if h(z) != y)>>
right = <<right|<<prob|sum(p for (x, y), p in D.items()
            if <<wrong|h(psi(x)) != y>>)>>>>
print(left, right)
```

```text
1/12 1/12
```

- wrong: O evento “faça o embedding da entrada, deixe \(h\) dar o rótulo e erre”.
  Here: com a linha abaixada para a altura 30, isso acontece em \(x = \pm 6\), que ficam na altura 36.
- prob: A probabilidade desse evento quando o par é sorteado de \(\mathcal D\).
  Here: duas horas em 24, todas igualmente prováveis.
- left: O risco verdadeiro de \(h\), medido no espaço de features.
  Here: \(1/12\).
- right: O risco verdadeiro de \(h \circ \psi\) (“\(h\) depois de \(\psi\)”), o filtro que faz o embedding primeiro.
  Here: \(1/12\).
- all: **Os dois lados são a probabilidade de um mesmo evento, descrito em dois espaços.**
  Here: `1/12 1/12`.
:::

Essa é também a prova inteira: pela definição de \(\mathcal D_\psi\), os pares com \(h(z) \ne y\) têm a probabilidade dos pares com \(h(\psi(x)) \ne y\). (O programa pode usar um dicionário comum porque este \(\psi\) não manda dois pontos para o mesmo lugar.)
:::

::: fold A subida para a parábola, desenhada mais uma vez
[[diagram:lift]]
:::

## Os pares dão conta

Antes de se preocupar com o custo, vamos ver se os pares pegam mesmo o phishing. Numere as palavras: winner é 1, claim é 2, verify é 3, password é 4, e \(x_j\) vale 1 quando a palavra \(j\) aparece e 0 quando não aparece. Para a conta não fugir do controle, o time corta todo assunto para exatamente três palavras-chave. Agora spam é exatamente um assunto com \(x_1 = x_2 = 1\) ou \(x_3 = x_4 = 1\).

Para o embedding, ponha na frente uma constante \(x_0 = 1\) e crie uma coordenada \(x_a x_b\) para cada par ordenado de posições \((a, b)\). A coordenada \((0, 0)\) é a constante 1, a coordenada \((0, j)\) é só \(x_j\), e a coordenada \((1, 2)\) é “winner e claim”.

Agora dá para escrever na mão um filtro que funciona. Ponha peso 1 nas coordenadas \((1, 2), (2, 1), (3, 4), (4, 3)\), peso \(-1\) em \((0, 0)\) e 0 em todo o resto. Chame esse vetor de pesos de \(\mathbf u\). A conta do score fica curtinha:

::: formula
\[ \part{score}{\langle \mathbf u, \psi(\mathbf x) \rangle} = \part{pair-a}{2 x_1 x_2} + \part{pair-b}{2 x_3 x_4} - \part{base}{1} \]

```python
def score(x1, x2, x3, x4):
    return <<score|(<<pair-a|2 * x1 * x2>>
            + <<pair-b|2 * x3 * x4>> - <<base|1>>)>>

# um assunto spam, depois um ok
print(score(1, 1, 0, 0), score(1, 0, 1, 0))
```

```text
1 -1
```

- pair-a: “Winner e claim”. O par está em duas coordenadas, \((1, 2)\) e \((2, 1)\), daí o 2.
  Here: 2 para “winner claim lunch”, 0 para “winner verify lunch”.
- pair-b: O mesmo para “verify e password”.
  Here: 0 nos dois assuntos.
- base: O peso da constante, que faz todo mundo começar em \(-1\).
  Here: 1.
- score: Positivo para spam, negativo para ok.
  Here: \(1\) e \(-1\).
- all: **O score é 1 quando há um par de spam e \(-1\) caso contrário.** (Um assunto só tem três palavras, então não cabem os dois pares.)
  Here: `1 -1`.
:::

Ou seja, o rótulo vezes o score é pelo menos 1 em todo assunto possível: cada um fica do lado certo e com folga, que é a condição que a lição 9a usou para certificar um separador. E a soma dos quadrados dos pesos é \(\|\mathbf u\|^2 = 4 \cdot 1 + 1 = 5\). **Guarde esse 5**, porque ele volta com juros.

::: fold Confira os 56 assuntos de um vocabulário de oito palavras
Aqui \(\psi\) é montado coordenada por coordenada, do jeito lento e honesto.

```python
import itertools, math

d, per_line, k = 8, 3, 2
coords = list(itertools.product(range(d + 1), repeat=k))
u = {J: 0 for J in coords}
u[(0, 0)] = -1
for J in [(1, 2), (2, 1), (3, 4), (4, 3)]:
    u[J] = 1

def score(x):
    z = (1,) + x
    return sum(u[J] * math.prod(z[j] for j in J) for J in coords)

def y(x):
    return 1 if (x[0] and x[1]) or (x[2] and x[3]) else -1

lines = [tuple(int(i in c) for i in range(d))
         for c in itertools.combinations(range(d), per_line)]
print(len(lines), min(y(x) * score(x) for x in lines))
print(sum(v * v for v in u.values()), len(coords))
```

Ele imprime `56 1` e `5 81`. Todos os 56 assuntos têm \(y \langle \mathbf u, \psi(\mathbf x) \rangle \ge 1\), \(\|\mathbf u\|^2 = 5\), e só 5 das 81 coordenadas têm algum peso. Com 50.000 palavras seriam \(50{,}001^2\), cerca de 2,5 bilhões de coordenadas, e ainda só 5 que importam.
:::

::: fold Qualquer grau: polinômios são semiespaços disfarçados
Você já viu um embedding. Na [lição 9b](../../09b-linear-regression/3-page/3-page.html), a regressão polinomial era mínimos quadrados em \(\psi(x) = (1, x, x^2, \dots, x^k)\). Com muitas variáveis, um **polinômio de grau \(k\)** é uma soma ponderada de **monômios**, produtos de no máximo \(k\) das coordenadas:

::: formula
\[ \part{value}{p(\mathbf x)} = \part{lengths}{\sum_{r=0}^{k}} \; \part{lists}{\sum_{J \in [n]^r}} \part{weight}{w_J} \part{mono}{\prod_{i=1}^{r} x_{J_i}} \]

```python
from itertools import product
from math import prod

n, k = 2, 2
w = {(): -1, (1, 2): 1, (2, 1): 1}

def p(x):
    return sum(<<weight|w.get(J, 0)>> * <<mono|prod(x[j - 1] for j in J)>>
               <<lengths|for r in range(k + 1)>>
               <<lists|for J in product(range(1, n + 1), repeat=r)>>)

print(<<value|[p(x) for x in [(1, 1), (1, 0), (0, 1), (0, 0)]]>>)
```

```text
[1, -1, -1, -1]
```

- mono: Um monômio. \(J\) é uma lista de posições, e o pi grande \(\prod\) multiplica as coordenadas dessas posições. O produto vazio é 1.
  Here: para \(J = (1, 2)\), é \(x_1 x_2\).
- weight: O peso desse monômio.
  Here: 1 em \((1, 2)\) e \((2, 1)\), \(-1\) na lista vazia, 0 no resto.
- lists: \([n]^r\) são todas as listas de \(r\) posições, de \(1\) a \(n\), podendo repetir.
  Here: para \(r = 2\): \((1,1), (1,2), (2,1), (2,2)\).
- lengths: Faça isso para todo comprimento, de 0 até o grau.
  Here: 0, 1 e 2.
- value: O valor do polinômio em \(\mathbf x\).
  Here: \(2 x_1 x_2 - 1\).
- all: **Um polinômio é uma soma ponderada de produtos de no máximo \(k\) coordenadas.**
  Here: `[1, -1, -1, -1]`: 1 só quando as duas palavras aparecem.
:::

Dê a \(\psi(\mathbf x)\) uma coordenada para cada lista \(J\), igual a \(\prod_i x_{J_i}\), e então \(p(\mathbf x) = \langle \mathbf w, \psi(\mathbf x) \rangle\). Ou seja, os semiespaços sobre esse \(\psi\) são exatamente as regras de limiar polinomial de grau \(k\).
:::

No papel, então, o plano funciona, mas ele tem duas contas a pagar. A **estatística**: semiespaços em \(\mathbb R^n\) têm dimensão VC \(n + 1\), então trilhões de coordenadas parecem pedir trilhões de rótulos. Essa conta a lição 15b já pagou: com margem grande (um vetor de pesos curto), o número de rótulos necessários não depende da dimensão, e daqui a pouco a gente põe números nisso. A **computacional** continua aberta: \(\mathbf u\) usou só cinco coordenadas, mas o aprendiz (*learner*), o programa que aprende com os exemplos, não sabe quais são as cinco, e não tem como guardar um bilhão de pesos para descobrir.

## O mesmo número, duas vezes

A conta do computador vem primeiro. Antes de perguntar como um aprendiz poderia *achar* pesos lá em cima, pergunte uma coisa menor: quanto custa só comparar duas mensagens no espaço de features, com o produto interno das duas listas compridas?

Descubra na mão. Descreva uma mensagem por duas contagens de palavras: quantas vezes aparece “winner” e quantas vezes aparece “claim”. Uma mensagem diz “winner” uma vez e “claim” duas, \(\mathbf x = (1, 2)\). Outra diz “winner” três vezes e “claim” uma, \(\mathbf x' = (3, 1)\). Use o embedding de grau 2 de antes: cole um 1 na frente e depois pegue todo produto ordenado de duas entradas, o que dá \(3 \times 3 = 9\) coordenadas.

**Caminho um, o comprido.** Para \(\mathbf x\), a lista é \((1, 1, 2)\). Preencha com ela uma tabuada \(3 \times 3\), que é \(\psi(\mathbf x)\). Faça o mesmo para \(\mathbf x'\), a partir de \((1, 3, 1)\). Depois multiplique as duas tabelas célula por célula e some os nove produtos.

**Caminho dois, o curto.** Faça o produto interno comum das duas mensagens, \(1 \cdot 3 + 2 \cdot 1\), some 1 e eleve ao quadrado.

::: guess
Faça as duas contas no papel antes de escolher. Como o número do caminho dois se compara com o do caminho um?

- Menor: o caminho dois nem olha a maioria das nove coordenadas: Ele não visita essas coordenadas, é verdade. Conte de novo antes de concluir que elas ficaram de fora.
- Parecido, mas não igual: um dos dois é uma aproximação: Nenhum caminho arredonda nem joga nada fora. Confira as suas duas somas.
+ É o mesmo número: Isso. 36, dos dois jeitos.

---

\(\psi(\mathbf x)\), linha por linha: \(1, 1, 2, \; 1, 1, 2, \; 2, 2, 4\). \(\psi(\mathbf x')\): \(1, 3, 1, \; 3, 9, 3, \; 1, 3, 1\). Célula por célula: \(1, 3, 2, \; 3, 9, 6, \; 2, 6, 4\), que somam **36**. Caminho dois: \(\langle \mathbf x, \mathbf x' \rangle = 5\), e \((1 + 5)^2 =\) **36**.
:::

O caminho um passou por um espaço de nove dimensões, e o caminho dois nem chegou perto dele: um produto interno de dois números, uma soma e um quadrado.

**Por que funciona?** Escreva o caminho dois como uma soma antes de elevar ao quadrado: \(1 + x_1 x'_1 + x_2 x'_2 = 1 + 3 + 2\). Elevar ao quadrado é multiplicar essa soma por ela mesma, então cada um dos três termos encontra cada um dos três. São nove produtos, e um deles é este, o segundo termo vezes o terceiro:

\[ (x_1 x'_1)(x_2 x'_2) = (x_1 x_2)(x'_1 x'_2) \]
Tip: Os mesmos quatro números, multiplicados em outra ordem: à esquerda, dois termos da soma curta; à direita, uma célula da primeira tabela vezes a mesma célula da segunda.

Com números, \(3 \cdot 2 = 6\) à esquerda e \(2 \cdot 3 = 6\) à direita, e com os outros oito acontece a mesma coisa. **A soma curta ao quadrado é a soma comprida, já somada.**

[[diagram:square]]

Nada ali dependeu dos números, nem de serem duas palavras. Isso se chama **kernel polinomial de grau \(k\)**, e um **kernel** é exatamente isto: o produto interno de duas entradas depois do embedding, \(K(\mathbf x, \mathbf x') = \langle \psi(\mathbf x), \psi(\mathbf x') \rangle\).

::: formula
\[ \part{kernel}{K(\mathbf x, \mathbf x')} = \part{power}{\big(} \part{one}{1} + \part{inner}{\langle \mathbf x, \mathbf x' \rangle} \part{power}{\big)^k} \]

```python
def K(x, xp, k):
    inner = <<inner|sum(a * b for a, b in zip(x, xp))>>
    return <<power|(<<one|1>> + inner) ** k>>

print(<<kernel|K((1, 2), (3, 1), 2)>>)
```

```text
36
```

- inner: O produto interno comum das duas entradas.
  Here: \(3 + 2 = 5\). Em listas de palavras com 0 e 1, ele conta as palavras em comum.
- one: A constante que a gente acrescentou. É ela que traz os graus menores: as palavras sozinhas e a constante.
  Here: \(1 + 5 = 6\).
- power: Eleve ao grau.
  Here: \(6^2 = 36\).
- kernel: O produto interno no espaço de features.
  Here: 36, os nove produtos do caminho um.
- all: **Some 1 ao produto interno e eleve à potência \(k\).**
  Here: `36`.
:::

O espaço de features desse kernel tem \((n + 1)^k\) coordenadas para entradas de \(n\) números, mas o kernel custa \(O(n)\) para calcular (no O grande da [lição 8](../../08-runtime-of-learning/3-page/3-page.html): tempo proporcional a \(n\)). Nas mensagens com 50.000 palavras e trios, montar as coordenadas ocuparia ainda mais que os 167 terabytes da abertura (como este embedding repete produtos, são cerca de 1.000 TB), enquanto o kernel só conta as palavras que dois assuntos têm em comum.

::: fold A prova para qualquer grau
*Prova.* Faça \(x_0 = x'_0 = 1\), de modo que \(1 + \langle \mathbf x, \mathbf x' \rangle = \sum_{j=0}^n x_j x'_j\).

::: steps
**Escreva a potência como \(k\) cópias da soma.** \((1 + \langle \mathbf x, \mathbf x' \rangle)^k = \big( \sum_{j=0}^n x_j x'_j \big) \cdots \big( \sum_{j=0}^n x_j x'_j \big)\).
Why: é isso que uma potência \(k\) quer dizer.

**Faça a multiplicação.** Cada termo escolhe um índice em cada fator, ou seja, uma lista \(J = (J_1, \dots, J_k) \in \{0, \dots, n\}^k\), e contribui com o produto das escolhas: \(\sum_J \prod_{i=1}^k x_{J_i} x'_{J_i}\).
Why: um termo por lista de escolhas. Com \(n = 1\), \(k = 2\), as listas são \((0,0), (0,1), (1,0), (1,1)\).

**Reagrupe.** \(\sum_J \big( \prod_{i=1}^k x_{J_i} \big) \big( \prod_{i=1}^k x'_{J_i} \big)\).
Why: a multiplicação pode ser feita em qualquer ordem, então os fatores de \(\mathbf x\) vão juntos.

**Dê nome ao embedding.** Seja \(\psi(\mathbf x)\) com uma coordenada por lista \(J\), igual a \(\prod_{i=1}^k x_{J_i}\). A soma é então exatamente \(\langle \psi(\mathbf x), \psi(\mathbf x') \rangle\). \(\blacksquare\)
Why: é coordenada vezes coordenada, somado.
:::

Como \(x_0 = 1\), uma lista com zeros dá um monômio de grau menor. Então \(\psi\) contém todo monômio de grau no máximo \(k\) (várias vezes), e os semiespaços sobre \(\psi\) são as regras de limiar polinomial de grau \(k\).

Uma conferência com três entradas, os dois caminhos lado a lado:

```python
import itertools, math, random

def psi(x, k):
    z = (1,) + tuple(x)
    return [math.prod(z[j] for j in J)
            for J in itertools.product(range(len(z)), repeat=k)]

def K(x, xp, k):
    return (1 + sum(a * b for a, b in zip(x, xp))) ** k

rng = random.Random(0)
x = [rng.uniform(-1, 1) for _ in range(3)]
xp = [rng.uniform(-1, 1) for _ in range(3)]
for k in (2, 3):
    explicit = sum(a * b for a, b in zip(psi(x, k), psi(xp, k)))
    print(k, len(psi(x, k)), round(explicit, 6),
          round(K(x, xp, k), 6))
```

Ele imprime `2 16 0.503674 0.503674` e `3 64 0.357457 0.357457`.
:::

::: talk
**Mapa de Features:** Olha para mim. Uma coordenada para winner e claim. Uma coordenada para verify e password. Dá para apontar o dedo para qualquer uma.

**Kernel:** Apontar dá. E guardar, dá?

**Mapa de Features:** Sem mim você é um número que veio do nada. Você é *definido* como o meu produto interno.

**Kernel:** Concordo. Sem um embedding atrás de mim, eu não sou kernel coisa nenhuma.

**Mapa de Features:** Então admita que precisa de mim.

**Kernel:** Preciso que você exista, mas não preciso que você apareça.
:::

::: /guess

## Dá para o aprendiz ficar aqui embaixo?

Você consegue comparar duas mensagens sem subir, mas um aprendiz tem que *achar* um vetor de pesos, e o vetor de pesos mora lá em cima, com o bilhão de coordenadas. Este é o trecho mais puxado da lição, e ele se resume a três passos curtos.

Comece pequeno, com duas mensagens de treino inventadas que, depois do embedding, viram as listas \(\psi_1 = (1, 0, 2)\) e \(\psi_2 = (0, 1, 1)\). Alguém oferece a você dois vetores de pesos, \(\mathbf w^\star = (0, -2, 4)\) e \(\mathbf w = (2, -1, 3)\).

::: guess
Dê o score das duas mensagens com cada vetor e compare os comprimentos ao quadrado, \(\|\mathbf w^\star\|^2\) e \(\|\mathbf w\|^2\). Qual deles o soft-SVM prefere?

- O primeiro: os números são maiores, então ele tem mais certeza: As entradas são maiores, sim. Agora veja o que ele diz sobre as duas mensagens que viu.
+ O segundo: Isso. Ele diz as mesmas coisas e custa menos.
- Não dá para saber sem mais mensagens: Para escolher entre esses dois, o soft-SVM só olha mesmo as mensagens de treino.

---

Os dois dão scores 8 e 2. Os comprimentos ao quadrado são \(0 + 4 + 16 = 20\) e \(4 + 1 + 9 = 14\). As respostas são as mesmas em toda mensagem de treino, mas \(\mathbf w\) é mais curto, e, como o soft-SVM cobra pelo comprimento, ele fica com \(\mathbf w\) em vez de \(\mathbf w^\star\).
:::

Para onde foi a diferença? \(\mathbf w^\star - \mathbf w = (-2, -1, 1)\), e esse vetor é perpendicular a \(\psi_1\) e a \(\psi_2\): o produto interno com cada um é 0. Chame esse vetor de \(\mathbf r\), o resto. Os dados de treino não enxergam \(\mathbf r\), porque ele não muda score nenhum e só acrescenta comprimento. O que sobra, \(\mathbf w\), é por acaso \(2\psi_1 - \psi_2\), uma mistura dos vetores de treino.

[[diagram:representer]]

E isso não é coincidência:

1. Divida qualquer melhor vetor de pesos numa parte feita dos vetores de treino e numa parte perpendicular a todos eles.
2. A parte perpendicular não muda nenhum score de treino.
3. Ela só deixa o vetor mais comprido, então jogue fora, que você não perde nada.

Os passos usaram duas coisas sobre o aprendiz: ele só olha os pesos através dos scores de treino, e um vetor mais comprido nunca deixa o aprendiz mais satisfeito. O soft-SVM é assim. Então, para todo aprendiz desse tipo, quando existe um melhor vetor de pesos, **algum melhor vetor de pesos é uma soma ponderada das mensagens de treino com embedding**:

\[ \mathbf w = \sum_{i=1}^m \alpha_i \psi(x_i) \]
Tip: O vetor de pesos é uma mistura das mensagens de treino com embedding, e um número \(\alpha_i\) (“alfa i”) diz quanto da mensagem \(i\) entra.

No exemplo minúsculo, \(\boldsymbol\alpha = (2, -1)\). Esse é o **teorema do representante**.

::: fold O teorema do representante, enunciado exato e prova
::: formula
\[ \part{min}{\min_{\mathbf w}} \; \part{data}{f} \big( \part{scores}{\langle \mathbf w, \psi(x_1) \rangle, \dots, \langle \mathbf w, \psi(x_m) \rangle} \big) + \part{penalty}{R(\part{length}{\|\mathbf w\|})} \]

```python
psis, ys = [(1, 0, 2), (0, 1, 1)], [1, -1]

def objective(w):
    scores = <<scores|[sum(a * b for a, b in zip(w, p)) for p in psis]>>
    f = <<data|sum(max(0, 1 - y * s) for y, s in zip(ys, scores)) / 2>>
    R = <<penalty|0.1 * <<length|sum(a * a for a in w)>>>>
    return round(f + R, 4)

print(<<min|min(objective((0, -2, 4)), objective((2, -1, 3)))>>)
```

```text
2.9
```

- scores: Um score por mensagem de treino. É tudo o que o termo dos dados chega a saber sobre \(\mathbf w\).
  Here: 8 e 2, para os dois vetores de cima.
- data: \(f\) é uma função qualquer desses \(m\) números (ela pode usar os rótulos, que são fixos). Pode até valer \(\infty\).
  Here: a perda hinge média com rótulos \(+1\) e \(-1\): \((0 + 3)/2\).
- length: O comprimento de \(\mathbf w\). (O programa usa o quadrado dele, \(\|\mathbf w\|^2\).)
  Here: \(\|\mathbf w\|^2 = 14\) no curto, 20 no comprido.
- penalty: \(R\) é uma função qualquer que nunca desce quando o comprimento sobe: **não decrescente**.
  Here: \(0.1 \|\mathbf w\|^2\), que dá 1,4 ou 2.
- min: O menor total entre todos os vetores de pesos.
  Here: o programa só compara os nossos dois. O curto ganha, \(1.5 + 1.4 = 2.9\) contra \(3.5\).
- all: **Dê score às mensagens de treino, some uma multa pelo comprimento e deixe o total o menor possível.**
  Here: `2.9`.
:::

O soft-SVM é o caso \(R(a) = \lambda a^2\) com \(f\) igual à perda hinge média (a hinge cobra de uma mensagem o quanto o rótulo vezes o score ficou abaixo de 1).

**Teorema (teorema do representante).** Seja \(\psi\) um mapa de \(\mathcal X\) para um espaço de Hilbert, sejam \(f: \mathbb R^m \to \mathbb R \cup \{\infty\}\) uma função qualquer e \(R: \mathbb R_+ \to \mathbb R\) não decrescente, e suponha que o problema acima tenha uma solução ótima. Então ele tem uma solução ótima da forma \(\mathbf w = \sum_{i=1}^m \alpha_i \psi(x_i)\) para algum \(\boldsymbol\alpha \in \mathbb R^m\).

O caso do hard-SVM também cabe nessa forma: \(R(a) = a^2\), e \(f(a_1, \dots, a_m) = 0\) se algum \(b\) tem \(y_i(a_i + b) \ge 1\) para todo \(i\), e \(\infty\) caso contrário.

Um **espaço de Hilbert** é um espaço vetorial com um produto interno \(\langle \cdot, \cdot \rangle\) (simétrico, linear em cada argumento e com \(\langle \mathbf v, \mathbf v \rangle > 0\) para \(\mathbf v \ne 0\)) que é **completo**, ou seja, toda sequência de Cauchy (aquela cujos termos acabam ficando tão perto uns dos outros quanto você quiser) converge para um ponto do espaço. A norma é \(\|\mathbf v\| = \sqrt{\langle \mathbf v, \mathbf v \rangle}\); em \(\mathbb R^3\), \(\|(1, 0, 2)\| = \sqrt 5\).

*Prova.* Seja \(\mathbf w^\star\) uma solução ótima, e \(M\) o **espaço gerado** por \(\psi(x_1), \dots, \psi(x_m)\): o conjunto de todas as somas ponderadas deles, um subespaço de alguma dimensão \(s \le m\).

::: steps
**Divida.** Rode Gram-Schmidt em \(\psi(x_1), \dots, \psi(x_m)\), descartando todo vetor que depende dos anteriores. Sai uma **base ortonormal** \(\mathbf e_1, \dots, \mathbf e_s\) de \(M\): vetores de comprimento 1, perpendiculares entre si, cujas somas ponderadas são exatamente \(M\). Faça \(\mathbf p = \sum_{k=1}^s \langle \mathbf w^\star, \mathbf e_k \rangle \mathbf e_k\), a sombra de \(\mathbf w^\star\) em \(M\), e \(\mathbf r = \mathbf w^\star - \mathbf p\). Para cada \(k\), \(\langle \mathbf r, \mathbf e_k \rangle = \langle \mathbf w^\star, \mathbf e_k \rangle - \langle \mathbf w^\star, \mathbf e_k \rangle = 0\). Então \(\mathbf r\) é perpendicular a tudo em \(M\), e \(\mathbf p\) está em \(M\): \(\mathbf p = \sum_i \alpha_i \psi(x_i)\) para alguns coeficientes \(\alpha_i\). Ou seja, \(\mathbf w^\star = \sum_i \alpha_i \psi(x_i) + \mathbf r\), com \(\langle \mathbf r, \psi(x_i) \rangle = 0\) para todo \(i\).
Why: só um subespaço de dimensão finita está em jogo, então a projeção pode ser montada na mão.

**A multa não sobe.** Seja \(\mathbf w = \mathbf p\). Então \(\|\mathbf w^\star\|^2 = \langle \mathbf p + \mathbf r, \mathbf p + \mathbf r \rangle = \|\mathbf p\|^2 + 2 \langle \mathbf p, \mathbf r \rangle + \|\mathbf r\|^2 = \|\mathbf w\|^2 + \|\mathbf r\|^2\). Logo \(\|\mathbf w\| \le \|\mathbf w^\star\|\), e \(R(\|\mathbf w\|) \le R(\|\mathbf w^\star\|)\).
Why: \(\mathbf p\) e \(\mathbf r\) são perpendiculares, então o termo cruzado é 0 (Pitágoras: \(20 = 14 + 6\)), e \(R\) é não decrescente.

**O termo dos dados não muda.** Para todo \(i\), \(\langle \mathbf w, \psi(x_i) \rangle = \langle \mathbf w^\star - \mathbf r, \psi(x_i) \rangle = \langle \mathbf w^\star, \psi(x_i) \rangle - 0\).
Why: o produto interno é linear e \(\mathbf r\) é perpendicular a todo \(\psi(x_i)\). Então \(f\) recebe exatamente os mesmos \(m\) números.

**Conclua.** O objetivo em \(\mathbf w\) é no máximo o objetivo em \(\mathbf w^\star\). Como \(\mathbf w^\star\) é ótimo, também não pode ser menor. Então \(\mathbf w = \sum_i \alpha_i \psi(x_i)\) é ótimo também. \(\blacksquare\)
Why: uma multa que não subiu mais um termo dos dados que não se mexeu.
:::

Se \(R\) é *estritamente* crescente, o mesmo argumento diz mais: uma solução com \(\mathbf r \ne 0\) poderia ser melhorada de verdade, então **toda** solução ótima está no espaço gerado.

O exemplo minúsculo, com \(\mathbf r\) montado como um produto vetorial, que é perpendicular aos dois vetores de treino:

```python
def dot(a, b):
    return sum(i * j for i, j in zip(a, b))

def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2],
            a[0] * b[1] - a[1] * b[0])

psi1, psi2 = (1, 0, 2), (0, 1, 1)
r = cross(psi1, psi2)
w_star = [2 * a - b + c for a, b, c in zip(psi1, psi2, r)]
w = [a - c for a, c in zip(w_star, r)]
print(r, w_star, w)
print([dot(w_star, p) for p in (psi1, psi2)])
print([dot(w, p) for p in (psi1, psi2)])
print(dot(w_star, w_star), dot(w, w), dot(r, r))
```

Ele imprime `(-2, -1, 1) [0, -2, 4] [2, -1, 3]`, depois `[8, 2]` duas vezes, depois `20 14 6`.

E o objetivo inteiro nas mensagens da noite, com \(\psi(x) = (1, x, x^2)\), as 24 horas e \(\lambda = 0.001\). O vetor de pesos \((-42.5, 0, 1)\) dá score \(x^2 - 42.5\) e passa de 1 com muita folga em todas as horas, então não paga perda hinge nenhuma. Encolha o vetor para um décimo, e as quatro horas mais perto da linha começam a pagar. Mesmo assim, o vetor mais curto ganha:

```python
S = [(x, 1 if abs(x) > 6 else -1) for x in range(-12, 12)]
psi = lambda x: (1, x, x * x)
dot = lambda a, b: sum(i * j for i, j in zip(a, b))
lam = 0.001

def objective(w):
    a = [dot(w, psi(x)) for x, _ in S]
    hinge = [max(0, 1 - y * ai) for (_, y), ai in zip(S, a)]
    f, R = sum(hinge) / len(S), lam * dot(w, w)
    return round(f, 4), round(R, 4), round(f + R, 4)

print(objective((-42.5, 0, 1)), objective((-4.25, 0, 0.1)))
```

Ele imprime `(0.0, 1.8073, 1.8073) (0.0583, 0.0181, 0.0764)`: termo dos dados, multa e total de cada um.
:::

::: /guess

## Comparar é tudo de que ele precisa

Então pare de procurar \(\mathbf w\), com o bilhão de coordenadas, e procure \(\boldsymbol\alpha\), que tem \(m\). Vamos reescrever tudo e ver do que um computador passa a precisar. Ponha \(\mathbf w = \sum_j \alpha_j \psi(x_j)\) no score da mensagem de treino \(i\). O produto interno entra numa soma ponderada, termo por termo, então:

::: formula
\[ \part{score}{\langle \mathbf w, \psi(x_i) \rangle} = \part{sum}{\sum_{j=1}^m} \part{alpha}{\alpha_j} \part{pair}{\langle \psi(x_j), \psi(x_i) \rangle} \]

```python
def dot(a, b):
    return sum(p * q for p, q in zip(a, b))

psis, alpha = [(1, 0, 2), (0, 1, 1)], [2, -1]
i = 0
print(<<score|<<sum|sum(<<alpha|alpha[j]>> * <<pair|dot(psis[j], psis[i])>>
          for j in range(2))>>>>)
```

```text
8
```

- pair: O produto interno de duas mensagens de treino com embedding.
  Here: \(\langle \psi_1, \psi_1 \rangle = 5\) e \(\langle \psi_2, \psi_1 \rangle = 2\).
- alpha: O coeficiente da mensagem \(j\).
  Here: 2 e \(-1\).
- sum: Some nas \(m\) mensagens de treino.
  Here: \(2 \cdot 5 - 1 \cdot 2\).
- score: O mesmo score que \(\mathbf w\) dá.
  Here: 8, como antes.
- all: **Um score é uma soma ponderada de produtos internos com as mensagens de treino.**
  Here: `8`.
:::

O comprimento ao quadrado, que a multa pede, sai do mesmo jeito:

::: formula
\[ \part{norm}{\|\mathbf w\|^2} = \part{sum}{\sum_{i,j=1}^m} \part{weights}{\alpha_i \alpha_j} \part{pair}{\langle \psi(x_i), \psi(x_j) \rangle} \]

```python
def dot(a, b):
    return sum(p * q for p, q in zip(a, b))

psis, alpha = [(1, 0, 2), (0, 1, 1)], [2, -1]
print(<<norm|<<sum|sum(<<weights|alpha[i] * alpha[j]>> * <<pair|dot(psis[i], psis[j])>>
          for i in range(2) for j in range(2))>>>>)
```

```text
14
```

- pair: De novo, só produtos internos entre mensagens de treino com embedding.
  Here: 5, 2, 2 e 2.
- weights: Os dois coeficientes que vão com aquele par.
  Here: \(4, -2, -2, 1\).
- sum: \(\sum_{i,j=1}^m\) passa por todo par de posições, inclusive \(i = j\).
  Here: \(20 - 4 - 4 + 2\).
- norm: O comprimento de \(\mathbf w\) ao quadrado.
  Here: 14, sem nenhuma coordenada de \(\mathbf w\) à vista.
- all: **O comprimento ao quadrado é uma soma ponderada sobre todos os pares de mensagens de treino.**
  Here: `14`.
:::

Olhe o que sobrou. **Nenhuma das duas fórmulas fala de uma coordenada de \(\psi\).** As duas só usam produtos internos entre pares de mensagens com embedding, e isso é o kernel, que dá para calcular pelo caminho curto. A tabela \(m \times m\) dos valores do kernel nas mensagens de treino, \(G_{i,j} = K(x_i, x_j)\), é a **matriz de Gram**. No exemplo minúsculo, as linhas dela são \((5, 2)\) e \((2, 2)\).

Classificar uma mensagem nova também não precisa de mais nada. O score dela é a semelhança com cada mensagem de treino, pesada e somada:

\[ \langle \mathbf w, \psi(x) \rangle = \sum_{j=1}^m \alpha_j K(x_j, x) \]
Tip: Para dar score a uma mensagem nova \(x\), compare com cada mensagem de treino \(x_j\), multiplique pelo coeficiente daquela mensagem e some.

Digamos que a mensagem nova caia em \(\psi(x) = (1, 1, 1)\):

[[diagram:kernel-trick]]

E o treino? O soft-SVM, \(\min_{\mathbf w} \lambda \|\mathbf w\|^2 + \text{perda hinge média}\), vira um problema sobre \(m\) números. A linha \(i\) de \(G\boldsymbol\alpha\) é exatamente o score da mensagem \(i\), e \(\boldsymbol\alpha^\top G \boldsymbol\alpha\) (a soma dupla de cima) é o comprimento ao quadrado:

::: formula
\[ \part{min}{\min_{\boldsymbol\alpha \in \mathbb R^m}} \; \part{pen}{\lambda \, \boldsymbol\alpha^\top G \boldsymbol\alpha} + \part{avg}{\frac{1}{m} \sum_{i=1}^m} \part{hinge}{\max\{0, 1 - y_i \part{row}{(G \boldsymbol\alpha)_i}\}} \]

```python
G, ys, lam = [[5, 2], [2, 2]], [1, -1], 0.1

def objective(alpha):
    Ga = <<row|[sum(g * a for g, a in zip(line, alpha)) for line in G]>>
    pen = <<pen|lam * sum(a * s for a, s in zip(alpha, Ga))>>
    hinge = <<hinge|[max(0, 1 - y * s) for y, s in zip(ys, Ga)]>>
    return round(pen + <<avg|sum(hinge) / len(ys)>>, 4)

print(<<min|objective([2, -1])>>)
```

```text
2.9
```

- row: \((G\boldsymbol\alpha)_i\) é a linha \(i\) de \(G\) vezes \(\boldsymbol\alpha\): o score da mensagem \(i\).
  Here: 8 e 2.
- hinge: Quanto o rótulo vezes o score ficou abaixo de 1.
  Here: 0 e 3.
- avg: A média nas mensagens de treino.
  Here: 1,5.
- pen: A multa, \(\lambda\) vezes o comprimento ao quadrado.
  Here: \(0.1 \cdot 14 = 1.4\).
- min: Teste todo \(\boldsymbol\alpha\) e fique com o melhor. Um solver de programação quadrática faz isso.
  Here: o programa só avalia um, \(\boldsymbol\alpha = (2, -1)\).
- all: **O mesmo soft-SVM, com todos os ingredientes lidos da matriz de Gram.**
  Here: \(1.4 + 1.5 =\) `2.9`.
:::

O teorema do representante diz que algum melhor \(\mathbf w\) tem essa forma, então procurar só em \(\boldsymbol\alpha\) não perde nada.

::: fold A mesma reescrita para quaisquer f e R
::: formula
\[ \part{min}{\min_{\boldsymbol\alpha \in \mathbb R^m}} \; \part{data}{f} \Big( \part{scores}{\sum_{j} \alpha_j K(x_j, x_1), \dots, \sum_j \alpha_j K(x_j, x_m)} \Big) + \part{penalty}{R} \Big( \part{length}{\sqrt{\textstyle\sum_{i,j} \alpha_i \alpha_j K(x_j, x_i)}} \Big) \]

```python
import math

G, ys = [[5, 2], [2, 2]], [1, -1]
f = lambda s: sum(max(0, 1 - y * v) for y, v in zip(ys, s)) / 2
R = lambda a: 0.1 * a * a

def total(alpha):
    scores = <<scores|[sum(alpha[j] * G[j][i] for j in range(2))
              for i in range(2)]>>
    length = <<length|math.sqrt(sum(alpha[i] * alpha[j] * G[j][i]
                  for i in range(2) for j in range(2)))>>
    return <<data|f(scores)>> + <<penalty|R(length)>>

print(<<min|round(total([2, -1]), 4)>>)
```

```text
2.9
```

- scores: Os \(m\) scores, cada um escrito com valores do kernel.
  Here: 8 e 2.
- data: O termo dos dados, sem mudança.
  Here: 1,5.
- length: \(\|\mathbf w\|\), escrito com valores do kernel.
  Here: \(\sqrt{14}\).
- penalty: A multa, sem mudança.
  Here: \(0.1 \cdot 14\).
- min: Agora a busca é em \(\mathbb R^m\).
  Here: um candidato.
- all: **O problema antigo, escrito com coeficientes e valores do kernel.** Para resolver, você precisa da matriz de Gram e de mais nada sobre \(\psi\).
  Here: `2.9`.
:::
:::

Então o aprendiz funciona só com valores do kernel, e você sabe conseguir esses valores sem subir. Isso é o **truque do kernel** (*kernel trick*): rodar um aprendiz de semiespaços no espaço de features sem nunca montar o espaço. O vetor de pesos fica guardado de forma implícita, como \(m\) coeficientes e as \(m\) mensagens de treino. O preço passa para \(m\): com 10.000 mensagens de treino, a matriz de Gram tem 100 milhões de células, e classificar uma mensagem nova pode mexer nas 10.000.

## Veja o kernel pegar o phishing

De volta a A, B, C e D, as quatro que nenhum semiespaço sobre palavras consegue separar, e ao kernel de grau 2. Cada uma tem três palavras, então o kernel é \((1 + \text{palavras em comum})^2\).

::: pencil
Dê às mensagens de spam A e B o coeficiente \(\alpha = +1\), e às mensagens ok C e D o coeficiente \(\alpha = -1\). Nada foi treinado: cada mensagem só vota no próprio rótulo, e o voto pesa conforme a semelhança. Calcule o score \(\sum_j \alpha_j K(x_j, x)\) de cada uma das quatro.

Depois faça tudo de novo com o kernel simples, \(1 + \text{palavras em comum}\).

:::: answer Confira
Palavras em comum: cada mensagem tem 3 em comum com ela mesma, A e B só têm “lunch” em comum, C e D também, e todo par de spam com ok tem 2.

| | A | B | C | D | score com \(\alpha = (1, 1, -1, -1)\) |
|---|---|---|---|---|---|
| A | 16 | 4 | 9 | 9 | \(16 + 4 - 9 - 9 = 2\) |
| B | 4 | 16 | 9 | 9 | \(4 + 16 - 9 - 9 = 2\) |
| C | 9 | 9 | 16 | 4 | \(9 + 9 - 16 - 4 = -2\) |
| D | 9 | 9 | 4 | 16 | \(9 + 9 - 4 - 16 = -2\) |

**Acertou as quatro**, e com folga.

Com \(1 + \text{em comum}\), as linhas são \((4, 2, 3, 3), (2, 4, 3, 3), (3, 3, 4, 2), (3, 3, 2, 4)\), e todo score dá exatamente **0**. É a soma de colunas da abertura, vista do outro lado.
::::
:::

Essa tabela de dezesseis números é a matriz de Gram, e aqueles quatro coeficientes são um semiespaço num espaço que você nunca escreveu.

## Um kernel é uma aposta

Escolher um kernel é escolher um embedding, então é escolher uma classe de hipóteses: um viés indutivo, o nome que a lição 1 deu àquilo em que você acredita antes de ver os dados. O kernel polinomial acredita que **combinações** de palavras importam.

Aqui vai uma aposta bem diferente, o **kernel gaussiano**, com uma escala \(\sigma > 0\) (“sigma”) que você escolhe:

::: formula
\[ \part{kernel}{K(\mathbf x, \mathbf x')} = \part{exp}{\exp} \Big( - \frac{\part{dist}{\|\mathbf x - \mathbf x'\|^2}}{\part{scale}{2 \sigma}} \Big) \]

```python
import math

def K(a, b, sigma):
    dist = <<dist|len(a ^ b)>>
    return <<exp|math.exp(-dist / <<scale|(2 * sigma)>>)>>

x = {"winner", "claim", "lunch"}
print(<<kernel|round(K(x, {"winner", "claim", "report"}, 1), 4)>>)
```

```text
0.3679
```

- dist: A distância ao quadrado. Em conjuntos de palavras, ela conta as palavras que estão num assunto e não no outro (o `a ^ b` do Python).
  Here: “lunch” e “report”, então 2.
- scale: O que conta como perto. Com \(\sigma\) grande, o kernel é generoso; com \(\sigma\) pequeno, exigente.
  Here: \(2 \cdot 1\).
- exp: \(\exp(a)\) é \(e^a\). Ela transforma distância 0 em 1 e distâncias grandes em quase 0.
  Here: \(e^{-1} \approx 0.3679\).
- kernel: A semelhança dos dois assuntos.
  Here: 0,3679.
- all: **1 para mensagens idênticas, caindo exponencialmente com a distância ao quadrado.**
  Here: `0.3679`.
:::

(Ele também se chama kernel **RBF**, de *radial basis function*, função de base radial. Muito livro divide por \(2\sigma^2\), o que só muda o nome da escala.) A aposta dele é que mensagens **próximas** merecem o mesmo rótulo.

É uma boa aposta para spam marcado por pares? Pegue três assuntos: {winner, claim, lunch}, {winner, claim, report} e {winner, verify, lunch}. Para esse kernel, o primeiro está exatamente tão perto do segundo, que é spam, quanto do terceiro, que é ok. Para o de grau 2 também: os dois vizinhos têm duas palavras em comum com o primeiro. Duas semelhanças sozinhas nunca decidem nada. O que conta é se todas juntas, com bons coeficientes, dão um separador curto. Dá para medir isso, e você já vai calcular.

::: fold Como a proximidade sai de um espaço de features: infinitas coordenadas
Na reta real com \(\sigma = 1\), pegue uma coordenada para cada número inteiro \(n \ge 0\):

\[ \psi(x)_n = \frac{1}{\sqrt{n!}} \, e^{-x^2/2} \, x^n. \]
Tip: A coordenada número \(n\) da lista do número \(x\): a potência \(n\) dele, reduzida.

Aqui \(n!\) (“\(n\) fatorial”) é \(1 \cdot 2 \cdots n\), com \(0! = 1\). Em \(x = 0.7\), a coordenada 0 é \(e^{-0.245} \approx 0.783\) e a coordenada 1 é 0,7 vezes isso, cerca de 0,548. São infinitas coordenadas. Será que dá mesmo para fazer um produto interno?

::: formula
\[ \part{inner}{\langle \psi(x), \psi(x') \rangle} = \part{front}{e^{-\frac{x^2 + x'^2}{2}}} \part{series}{\sum_{n=0}^\infty} \part{term}{\frac{(x x')^n}{n!}} = \part{closed}{e^{-\frac{(x - x')^2}{2}}} \]

```python
import math

x, xp = 0.7, -0.4
front = <<front|math.exp(-(x * x + xp * xp) / 2)>>
series = <<series|sum(<<term|(x * xp) ** n / math.factorial(n)>>
             for n in range(20))>>
<<inner|print(round(front * series, 8))>>
print(round(<<closed|math.exp(-(x - xp) ** 2 / 2)>>, 8))
```

```text
0.54607443
0.54607443
```

- term: A coordenada \(n\) de um vezes a coordenada \(n\) do outro, sem o fator comum.
  Here: para \(n = 1\), é \(x x' = -0.28\).
- front: O fator \(e^{-x^2/2}\) não depende de \(n\), então sai para fora da soma, dos dois vetores.
  Here: \(e^{-0.325}\).
- series: A soma em todas as coordenadas, sem fim. É a série de potências da exponencial, um fato do cálculo, e vale \(e^{x x'}\).
  Here: 20 termos são mais que suficientes.
- inner: O produto interno de duas listas infinitas.
  Here: 0,54607443.
- closed: Some os expoentes: \(-\frac{x^2 + x'^2}{2} + x x' = -\frac{(x - x')^2}{2}\).
  Here: os mesmos 0,54607443.
- all: **Um produto interno de dimensão infinita que custa uma subtração e uma exponencial.**
  Here: duas linhas iguais.
:::

Montando coordenada por coordenada, as somas parciais chegam lá depressa:

```python
import math

def psi(x, terms):
    return [math.exp(-x * x / 2) * x ** n
            / math.sqrt(math.factorial(n)) for n in range(terms)]

x, xp = 0.7, -0.4
for terms in (2, 5, 10, 20):
    s = sum(a * b for a, b in zip(psi(x, terms), psi(xp, terms)))
    print(terms, round(s, 8))
```

Ele imprime `2 0.52021969`, `5 0.54608432`, `10 0.54607443` e `20 0.54607443`.

Com muitos números de entrada, a mesma conta dá um embedding com uma coordenada \(\frac{1}{\sqrt{n!}} e^{-\|\mathbf x\|^2/2} \prod_{i=1}^n x_{J_i}\) para todo \(n\) e toda lista \(J\) de \(n\) posições. Então um semiespaço sobre esse embedding consegue expressar **qualquer** regra de limiar polinomial. Para outro \(\sigma\), divida as entradas por \(\sqrt\sigma\) antes.

Peraí. Todas as regras de limiar polinomial juntas têm dimensão VC infinita. A lição 6a não proíbe aprender com elas? Não. O que define o preço para um aprendiz de margem grande é o tamanho das listas e o quão curto pode ser um separador, e nenhuma das duas coisas conta coordenadas. Quando as mensagens têm um separador curto aqui, poucos rótulos bastam. Quando não têm, a cota pede mais do que você vai ter na vida. Um separador curto é uma coisa que você torce para existir, ou sabe que existe. O kernel não promete.

Como o conjunto das palavras muda o veredito com \(\sigma\):

```python
import math

def K(a, b, sigma):
    return math.exp(-len(a ^ b) / (2 * sigma))

x = {"winner", "claim", "lunch"}
for other in ({"winner", "claim", "report"},
              {"verify", "password", "report"}):
    print(len(x ^ other),
          [round(K(x, other, s), 4) for s in (0.25, 1, 4)])
```

Ele imprime `2 [0.0183, 0.3679, 0.7788]` e `6 [0.0, 0.0498, 0.4724]`. Com \(\sigma\) pequeno, trocar uma palavra só já deixa longe; com \(\sigma\) grande, até assuntos sem nada em comum ficam bem perto.
:::

::: fold Um kernel para strings, que nem vetores são
Suponha que um kit de phishing deixe a mesma sequência de caracteres em todo link que ele monta. Um filtro para essa **assinatura** \(v\) é uma linha: spam, \(+1\), quando \(v\) aparece em algum lugar do texto \(x\), e ok, \(-1\), quando não aparece. Chame essa regra de \(h_v\). Você não sabe qual \(v\) o kit usa, só que tem no máximo \(d\) caracteres, então a classe tem uma \(h_v\) para cada string assim.

Um semiespaço consegue dizer essas regras? Dê ao texto uma coordenada para cada string de no máximo \(d\) caracteres, com 1 se a string aparece no texto e 0 se não. Chame a lista de \(\psi(x)\). Aí \(h_v\) é peso 2 na coordenada de \(v\), 0 em todas as outras e termo de viés \(-1\): o score é \(2 - 1 = 1\) quando \(v\) está lá e \(0 - 1 = -1\) quando não está.

[[diagram:signature]]

Uma string de comprimento no máximo \(d\) tem no máximo \(d + (d-1) + \dots + 1 = d(d+1)/2\) substrings não vazias, mais a vazia. O comprimento ao quadrado de um vetor de 0 e 1 conta os 1 dele, então \(\|\psi(x)\| \le \sqrt{d(d+1)/2 + 1} = O(d)\). Os pesos são curtos e os vetores também, então, pela cota de margem da lição 15b, o número de rótulos necessários é polinomial em \(d\).

O espaço de features, porém, é exponencial em \(d\). O kernel salva: ele só pergunta quantas substrings duas strings têm em comum, o que leva tempo polinomial.

```python
def subs(x):
    return {x[i:j] for i in range(len(x))
            for j in range(i + 1, len(x) + 1)}

def K(x, xp):
    return len(subs(x) & subs(xp))

a, b = "freeprize", "prizefree"
space = sorted(subs(a) | subs(b))
psi_a = [int(v in subs(a)) for v in space]
psi_b = [int(v in subs(b)) for v in space]
print(K(a, b), sum(p * q for p, q in zip(psi_a, psi_b)))
print(K(a, a), len(a) * (len(a) + 1) // 2)
print(f"{sum(26 ** n for n in range(1, 11)):.2e}")
```

Ele imprime `22 22`, `42 45` e depois `1.47e+14`. As duas strings têm 22 substrings não vazias em comum, e o produto interno explícito concorda. \(K(a, a) = \|\psi(a)\|^2\) vale 42, abaixo dos 45 que nove letras permitem, porque algumas substrings, como “e”, se repetem. (O programa deixa de fora a string vazia, que somaria 1 a todo valor.) O último número é o tamanho do espaço de features para 26 letras e \(d = 10\), sem a string vazia. Ou seja, o maquinário dos semiespaços funciona com coisas que não têm coordenadas próprias.
:::

Outras apostas são possíveis. Se você acredita que o spam é o que cai dentro de alguma região oval de dois scores, o kernel polinomial de grau 2 diz isso: uma elipse é uma regra de limiar de grau 2.

## Quanto custa cada kernel?

O truque pagou a conta do computador. Falta a conta dos rótulos. Um espaço de features com um bilhão de coordenadas e um orçamento de milhares de rótulos: isso é seguro?

Duas coisas definem o preço, primeiro em palavras. \(\rho\) (“rô”) é o quão comprida a lista de uma mensagem pode ficar no espaço de features: \(\|\psi(x)\| \le \rho\) para toda mensagem, o **raio**. \(B\) é o quão comprido um vetor de pesos precisa ser para acertar toda mensagem com folga: *algum* \(\mathbf u\) de comprimento \(B\) tem \(y \langle \mathbf u, \psi(x) \rangle \ge 1\) em todas elas. Com os dois comprimentos pequenos, poucos rótulos bastam. (A cota também tem um ajuste, \(\lambda\), que diz o quanto o soft-SVM desgosta de um vetor comprido. A gente vai usar o melhor valor dele.)

A cota do soft-SVM da [lição 15b](../../15b-soft-svm/3-page/3-page.html) vale no espaço de features sem mudar uma palavra, porque ela nunca fala da dimensão. Rode o soft-SVM com o \(\lambda\) certo em \(m\) rótulos, e a taxa de erro esperada dele nas mensagens novas é no máximo

::: formula
\[ \part{risk}{\mathbb E_{S \sim \mathcal D^m} \big[ L^{0-1}_{\mathcal D}(A(S)) \big]} \le \sqrt{\frac{\part{eight}{8} \, \part{radius}{\rho^2} \, \part{norm}{B^2}}{\part{m}{m}}} \]

```python
import math

<<radius|rho2 = 16>>
<<norm|B2 = 5>>
<<m|m = 10_000>>
<<risk|bound>> = math.sqrt(<<eight|8>> * rho2 * B2 / m)
print(round(bound, 4))
```

```text
0.253
```

- radius: O maior comprimento ao quadrado de uma mensagem com embedding, \(\max_x K(x, x)\). Você tira isso do kernel.
  Here: \((1 + 3)^2 = 16\) para assuntos de três palavras e grau 2.
- norm: O comprimento ao quadrado de um separador que você sabe escrever.
  Here: o 5 do seu \(\mathbf u\) montado na mão.
- m: O número de rótulos.
  Here: 10.000.
- eight: Ele vem da melhor escolha de \(\lambda\): dois termos iguais, cada um com um 2 dentro, sob uma raiz só (o bloco dobrado logo abaixo faz a conta).
  Here: 8.
- risk: \(A(S)\) é o que o soft-SVM devolve na sequência de treino \(S\); \(L^{0-1}_{\mathcal D}\) é o risco verdadeiro, a chance de rotular errado uma mensagem nova; \(\mathbb E\) tira a média nas sequências de treino que você poderia ter sorteado.
  Here: um teto para essa média.
- all: **Em média, o erro nas mensagens novas é no máximo \(\sqrt{8\rho^2B^2/m}\).** Sem dimensão nenhuma.
  Here: `0.253`.
:::

Leia as letras miúdas. É um teto, sobre uma média nas sequências de treino, para a resposta exata do soft-SVM (o seu treino só chega perto dela), e é um teto folgado. Mas dá para calcular **antes de treinar**. Peça um erro esperado de no máximo \(\varepsilon\) (“épsilon”), isole \(m\), e sai o preço:

\[ m \ge \frac{8 \rho^2 B^2}{\varepsilon^2} \]
Tip: Este número de rótulos basta para certificar um erro esperado de \(\varepsilon\): oito, vezes o raio ao quadrado, vezes o comprimento do separador ao quadrado, dividido pelo erro ao quadrado.

**Esse é o custo de um kernel.** \(\rho\) já vem com o kernel. \(B\) depende do quão curto é o separador que o kernel permite, e é aqui que você lucra com o que sabe sobre as mensagens: você sabe que spam são pares, então consegue escrever um separador.

Como na lição 9a, um separador com margem 1 em todo lugar é um **certificado**. Você não precisa do melhor, só de um que dê para conferir, e \(\mathbf u\) é um. Compare com contar dimensões: com pares de 50.000 palavras, o caminho VC pede um número de rótulos proporcional a 1,25 bilhão, enquanto o certificado nem fala do vocabulário.

::: fold De onde vem a cota, e o melhor λ
A lição 15b provou isto para o soft-SVM, \(\min_{\mathbf w} \lambda \|\mathbf w\|^2 + L^{\text{hinge}}_S(\mathbf w)\), e para todo vetor de comparação \(\mathbf u\). Aplique na sequência imagem:

::: formula
\[ \part{risk}{\mathbb E \big[ L^{0-1}_{\mathcal D}(A(S)) \big]} \le \part{hinge}{L^{\text{hinge}}_{\mathcal D}(\mathbf u)} + \part{pen}{\lambda \|\mathbf u\|^2} + \part{over}{\frac{2 \rho^2}{\lambda m}} \]

```python
rho2, B2, m, lam = 16, 5, 10_000, 0.025
<<hinge|hinge = 0.0>>
pen = <<pen|lam * B2>>
over = <<over|2 * rho2 / (lam * m)>>
print(<<risk|round(hinge + pen + over, 4)>>)
```

```text
0.253
```

- hinge: A perda hinge esperada do vetor de comparação nas mensagens novas.
  Here: 0, porque \(\mathbf u\) passa de 1 em toda mensagem.
- pen: A multa dele.
  Here: \(0.025 \cdot 5 = 0.125\).
- over: O máximo de overfitting que o aprendiz faz em média.
  Here: \(32 / 250 = 0.128\).
- risk: O risco verdadeiro esperado do filtro.
  Here: no máximo 0,253.
- all: **Em média, não é pior que a perda hinge de qualquer vetor de comparação, mais a multa dele, mais um termo que encolhe com mais rótulos.**
  Here: `0.253`.
:::

Com \(\|\mathbf u\| \le B\) e sem perda hinge, o lado direito é no máximo \(\lambda B^2 + \frac{2\rho^2}{\lambda m}\). Qual \(\lambda\) é o melhor? Para \(a\) e \(c\) positivos, \(a + c \ge 2\sqrt{ac}\), porque \(a + c - 2\sqrt{ac} = (\sqrt a - \sqrt c)^2 \ge 0\), com igualdade quando \(a = c\). Aqui \(ac = \lambda B^2 \cdot \frac{2\rho^2}{\lambda m} = \frac{2 \rho^2 B^2}{m}\), qualquer que seja \(\lambda\). Então a soma é a menor quando os dois termos são iguais, em \(\lambda = \sqrt{2\rho^2/(B^2 m)}\), onde ela vale \(2\sqrt{2\rho^2B^2/m} = \sqrt{8\rho^2B^2/m}\). No programa, o melhor \(\lambda\) é \(\sqrt{32/50{,}000} \approx 0.0253\).

Para ler as duas quantidades pelo kernel: \(\rho^2 = \max_x K(x, x)\), e um separador escrito como \(\mathbf u = \sum_i \gamma_i \psi(z_i)\) tem \(B^2 = \sum_{i,j} \gamma_i \gamma_j K(z_i, z_j)\).

Mais uma ressalva. A cota é sobre a solução exata do soft-SVM. Uma execução de SGD chega perto dela, com um erro de otimização que encolhe conforme o número de passos cresce (lição 14b). Essa diferença não faz parte do certificado.
:::

## Conserte o bug

Hora de entregar. O filtro lê assuntos de três palavras, de um vocabulário de 1.000 palavras, e spam é winner com claim, ou verify com password. Você tem um arquivo de 20.000 rótulos e escolhe duas coisas: um kernel e quantos rótulos pagar. Há vários kernels na prateleira, com preços diferentes. Um mês é aprovado quando a cota certifica o \(\varepsilon\) pedido naquele mês sem pagar demais, e o erro medido concorda. O alvo muda de mês para mês, então o que vale guardar é a regra de preço, e não um número.

[[lab-act2]]

## Resumindo, e o próximo bug

::: recap
1. Um **embedding** \(\psi\) levanta as entradas para um **espaço de features**, onde um semiespaço consegue dizer coisas não lineares, como “winner e claim”. O risco verdadeiro se conserva.
2. **Teorema do representante:** se o objetivo só enxerga \(\mathbf w\) pelos scores de treino, mais uma multa não decrescente sobre \(\|\mathbf w\|\), algum melhor \(\mathbf w\) é \(\sum_i \alpha_i \psi(x_i)\). A parte perpendicular é peso morto.
3. **Truque do kernel:** então aprender e prever só precisam de \(K(x, x') = \langle \psi(x), \psi(x') \rangle\), e \((1 + \langle \mathbf x, \mathbf x' \rangle)^k\) calcula isso sem passar pelo espaço de features.
4. Um kernel é uma **aposta** sobre quais mensagens se parecem, e tem um **preço**: \(8\rho^2B^2/\varepsilon^2\) rótulos, em que \(B\) é o separador que você consegue escrever nele.
5. A cota de margem \(\sqrt{8\rho^2B^2/m}\) não liga para a dimensão.
:::

O seu filtro voltou a pegar o phishing de pares, e o certificado foi parar na parede em cima da sua mesa. Aí o time de produto apareceu com uma pesquisa. Os usuários, dizia o time, estavam agradecidos, só que spam ou ok não é o que as pessoas querem. Elas querem as mensagens em **pastas**: trabalho, pessoal, promoções e spam. E, dentro da caixa de entrada, as importantes primeiro. Um filtro de sim ou não tem duas respostas, e as pastas pedem quatro. O que semiespaços e kernels conseguem fazer com mais de duas? É a próxima lição.

## Ainda com fôlego?

### Brinque com sete kernels

São doze assuntos de treino, todos os 56 assuntos de três palavras possíveis com oito palavras, e um kernel à sua escolha. Você vê a matriz de Gram mudar e quais assuntos cada kernel erra.

[[lab-kernels]]

### Dá para inventar o seu próprio kernel?

Até aqui a gente partiu de um embedding e calculou o kernel dele. Na prática, você ia querer fazer o contrário: imaginar uma medida de semelhança que guarde o que você sabe e usar. Só que, se não houver um embedding por trás, tudo o que veio antes desmorona.

::: guess
Nos números 1 e 2, você propõe \(K(x, x') = \max\{x, x'\}\) como semelhança. Existe um embedding que tenha isso como produto interno?

- Sim, qualquer semelhança serve: A dedução usou \(K(x, x') = \langle \psi(x), \psi(x') \rangle\), e produto interno tem regras. Não é qualquer tabela de números que obedece a elas.
+ Não, e dois pontos bastam para provar: Isso. Veja.
- Só em dimensão infinita: Mais dimensões não ajudam aqui. A falha aparece na própria tabela dois por dois.

---

A matriz de Gram do max em 1 e 2 tem linhas \((1, 2)\) e \((2, 2)\). Pese os pontos com \(\boldsymbol\alpha = (1, -1)\) e faça a soma dupla que seria \(\|\mathbf w\|^2\): \(1 - 2 - 2 + 2 = -1\). Um comprimento ao quadrado igual a \(-1\), e nenhum embedding consegue isso.
:::

O teste tem nome. Uma função simétrica \(K\) é **semidefinida positiva** quando, para qualquer escolha de pontos \(x_1, \dots, x_m\) e todo \(\boldsymbol\alpha \in \mathbb R^m\),

::: formula
\[ \part{quad}{\boldsymbol\alpha^\top G \boldsymbol\alpha} = \part{sum}{\sum_{i,j}} \part{term}{\alpha_i \alpha_j G_{i,j}} \ge \part{zero}{0}, \qquad \part{gram}{G_{i,j} = K(x_i, x_j)}. \]

```python
def quad(K, points, alpha):
    G = <<gram|[[K(p, q) for q in points] for p in points]>>
    n = len(points)
    return <<quad|<<sum|sum(<<term|alpha[i] * alpha[j] * G[i][j]>>
               for i in range(n) for j in range(n))>>>>

product = lambda p, q: p * q
for K in (product, max):
    value = quad(K, [1, 2], [1, -1])
    print(value, value >= <<zero|0>>)
```

```text
1 True
-1 False
```

- gram: A matriz de Gram dos pontos escolhidos.
  Here: linhas \((1, 2), (2, 4)\) no produto, \((1, 2), (2, 2)\) no max.
- term: Uma entrada de \(G\), pesada pelos dois coeficientes da linha e da coluna.
  Here: no max: \(1, -2, -2, 2\).
- sum: Some em todos os pares.
  Here: \(-1\) no max.
- quad: A mesma coisa em notação de matriz.
  Here: é o que \(\|\mathbf w\|^2\) era.
- zero: Nunca pode ser negativo.
  Here: o max não passa.
- all: **Nenhuma escolha de pontos e pesos deixa a soma dupla negativa.**
  Here: `1 True`, depois `-1 False`. Uma falha já elimina um kernel. Passar num \(\boldsymbol\alpha\) não prova nada.
:::

**Teorema (caracterização dos kernels).** Uma função simétrica \(K: \mathcal X \times \mathcal X \to \mathbb R\) é o produto interno de algum embedding num espaço de Hilbert se, e somente se, é semidefinida positiva.

Você pode ver isso com o nome de **condição de Mercer**, o matemático que estudou o assunto em 1909.

[[diagram:gram]]

::: /guess

::: fold A prova, nos dois sentidos
*Prova, o sentido fácil.* Suponha \(K(x, x') = \langle \psi(x), \psi(x') \rangle\). Então \(K\) é simétrica porque o produto interno é. Para quaisquer pontos e qualquer \(\boldsymbol\alpha\), ponha as somas para dentro:

\[ \boldsymbol\alpha^\top G \boldsymbol\alpha = \sum_{i,j} \alpha_i \alpha_j \langle \psi(x_i), \psi(x_j) \rangle = \Big\| \sum_i \alpha_i \psi(x_i) \Big\|^2 \ge 0. \]
Tip: A soma dupla é o comprimento ao quadrado de um vetor só, a soma dos pontos com embedding pesada por \(\alpha\), então não pode ser negativa.

A soma dupla é o comprimento ao quadrado de um vetor. No kernel do produto em 1 e 2 com \(\boldsymbol\alpha = (1, -1)\), o vetor é \(1 - 2 = -1\), e o quadrado dele é o 1 de cima.

*Prova, o sentido interessante.* Agora \(K\) é simétrica e semidefinida positiva, e a gente precisa inventar um espaço. A ideia é ousada: **representar cada ponto pela própria linha de semelhanças.** Seja \(\psi(x)\) a função \(K(\cdot, x)\) (o pontinho é a vaga onde entra o argumento), que leva \(x'\) para \(K(x', x)\). Seja \(V\) o conjunto das somas ponderadas finitas \(f = \sum_i \alpha_i K(\cdot, x_i)\), e defina em \(V\)

::: formula
\[ \Big\langle \part{f}{\sum_i \alpha_i K(\cdot, x_i)}, \; \part{g}{\sum_j \beta_j K(\cdot, x'_j)} \Big\rangle = \part{double}{\sum_{i,j}} \part{coef}{\alpha_i \beta_j} \part{value}{K(x_i, x'_j)}. \]

```python
import math

K = lambda x, xp: math.exp(-(x - xp) ** 2 / 2)
<<f|alpha, xs = [1.0, -2.0, 0.5], [0.0, 1.0, 2.5]>>
<<g|beta, xps = [1.0], [1.7]>>

total = <<double|sum(<<coef|a * b>> * <<value|K(x, xp)>>
            for a, x in zip(alpha, xs)
            for b, xp in zip(beta, xps))>>
print(round(total, 10))
```

```text
-0.9665884814
```

- f: Uma função de \(V\): uma soma ponderada de morrinhos de semelhança.
  Here: três morrinhos gaussianos em 0, 1 e 2,5.
- g: Uma segunda.
  Here: um morrinho só, \(K(\cdot, 1.7)\).
- value: O kernel entre um centro de cada uma.
  Here: \(K(0, 1.7), K(1, 1.7), K(2.5, 1.7)\).
- coef: O produto dos coeficientes.
  Here: \(1, -2, 0.5\).
- double: Some em todos os pares.
  Here: três termos.
- all: **O produto interno de duas combinações é o kernel somado em todos os pares de pontos das duas, pesado pelos dois coeficientes.**
  Here: `-0.9665884814`.
:::

É preciso conferir que isso está bem definido, é simétrico, bilinear e definido positivo.

::: steps
**Bem definido.** Uma função pode ser escrita como combinação de muitos jeitos. Pela simetria, \(f(x'_j) = \sum_i \alpha_i K(x'_j, x_i) = \sum_i \alpha_i K(x_i, x'_j)\), então a fórmula é igual a \(\sum_j \beta_j f(x'_j)\). Trocando os papéis, ela também é igual a \(\sum_i \alpha_i g(x_i)\).
Why: a primeira forma só depende de \(f\) pelos valores dela, e a segunda só depende de \(g\) pelos valores dela. Então a escolha da representação não importa.

**Simétrico e bilinear.** Trocar \(f\) com \(g\) troca os argumentos de \(K\), e cada lado é linear.
Why: \(K\) é simétrica, e a fórmula é linear nos \(\alpha_i\) e nos \(\beta_j\).

**Propriedade reprodutora.** Tome \(g = K(\cdot, x)\), um termo só com coeficiente 1: \(\langle f, K(\cdot, x) \rangle = \sum_i \alpha_i K(x_i, x) = f(x)\).
Why: é a definição. **Para calcular \(f\) em \(x\), faça o produto interno de \(f\) com \(K(\cdot, x)\).**

**Nunca negativo.** \(\langle f, f \rangle = \boldsymbol\alpha^\top G \boldsymbol\alpha \ge 0\).
Why: é aqui que se usa que \(K\) é semidefinida positiva.

**Vale Cauchy-Schwarz.** \(|\langle f, g \rangle| \le \sqrt{\langle f, f \rangle} \sqrt{\langle g, g \rangle}\).
Why: para todo real \(t\), \(0 \le \langle f + tg, f + tg \rangle = \langle f, f \rangle + 2t \langle f, g \rangle + t^2 \langle g, g \rangle\). Se \(\langle g, g \rangle > 0\), uma quadrática que nunca fica negativa tem discriminante \(4 \langle f, g \rangle^2 - 4 \langle f, f \rangle \langle g, g \rangle \le 0\). Se \(\langle g, g \rangle = 0\), a expressão é linear em \(t\) e só se mantém não negativa se \(\langle f, g \rangle = 0\).

**Definido positivo.** \(|f(x)| = |\langle f, K(\cdot, x) \rangle| \le \sqrt{\langle f, f \rangle} \sqrt{K(x, x)}\). Então \(\langle f, f \rangle = 0\) obriga \(f(x) = 0\) para todo \(x\).
Why: a propriedade reprodutora e depois Cauchy-Schwarz. Uma função de comprimento 0 é a função nula.

**Leia o kernel de volta.** \(\langle \psi(x), \psi(x') \rangle = \langle K(\cdot, x), K(\cdot, x') \rangle = K(x, x')\). \(\blacksquare\)
Why: um termo de cada, com coeficiente 1.
:::

Para ser um espaço de Hilbert no sentido estrito, \(V\) também precisa ser completo. O completamento padrão acrescenta os limites das sequências de Cauchy, estende o produto interno a eles e não muda nenhum dos valores de cima. Nada nesta lição precisa de mais: o teorema do representante só projeta no espaço gerado por \(m\) vetores de treino, onde a completude vem de graça.

A propriedade reprodutora em números, com o mesmo \(f\), e a cota de Cauchy-Schwarz:

```python
import math

def K(x, xp):
    return math.exp(-(x - xp) ** 2 / 2)

centers, alpha = [0.0, 1.0, 2.5], [1.0, -2.0, 0.5]

def f(x):
    return sum(a * K(c, x) for a, c in zip(alpha, centers))

def inner(alpha, xs, beta, xps):
    return sum(a * b * K(x, xp) for a, x in zip(alpha, xs)
               for b, xp in zip(beta, xps))

x = 1.7
print(round(f(x), 10),
      round(inner(alpha, centers, [1.0], [x]), 10))
norm_f = math.sqrt(inner(alpha, centers, alpha, centers))
print(abs(f(x)) <= norm_f * math.sqrt(K(x, x)))
```

Ele imprime `-0.9665884814 -0.9665884814` e `True`.
:::

::: fold Uma conferência por amostragem do kernel de grau 2
Seis pontos aleatórios em \(\mathbb R^3\) e 10.000 \(\boldsymbol\alpha\) aleatórios. É uma amostragem, e não uma prova; a prova é a expansão polinomial junto com o sentido fácil.

```python
import random

rng = random.Random(0)
xs = [[rng.uniform(-1, 1) for _ in range(3)] for _ in range(6)]
G = [[(1 + sum(a * b for a, b in zip(p, q))) ** 2 for q in xs]
     for p in xs]

def quad(a):
    return sum(a[i] * G[i][j] * a[j]
               for i in range(6) for j in range(6))

print(min(quad([rng.gauss(0, 1) for _ in xs])
          for _ in range(10_000)) >= 0)
```

Ele imprime `True`.
:::

### Treinando sem nunca ver w

Um solver de programação quadrática acha \(\boldsymbol\alpha\), mas existe um caminho mais simples, e você já o construiu: o SGD para soft-SVM da lição 15b. Olhe a única coisa que ele soma ao vetor acumulado \(\boldsymbol\theta\): uma mensagem de treino, vezes \(\pm 1\). Então, no espaço de features, \(\boldsymbol\theta\) é sempre uma mistura de \(\psi(x_1), \dots, \psi(x_m)\), e \(m\) números bastam para guardar esse vetor. O teorema do representante prometeu uma solução no espaço gerado, e o SGD nem chega a sair dele.

::: fold A versão kernel do SGD, a prova de que nada muda e o custo
A lição 15b resolveu \(\min_{\mathbf w} \frac{\lambda}{2} \|\mathbf w\|^2 + \frac1m \sum_i \max\{0, 1 - y_i \langle \mathbf w, \mathbf x_i \rangle\}\). O \(\lambda/2\) é uma conveniência do SGD: é a nossa forma \(\lambda \|\mathbf w\|^2\) com \(\lambda\) pela metade (então os dois vetores das mensagens da noite, da prova do representante, ali no bloco dobrado, custam \(0.9036\) e \(0.0674\) aqui). O algoritmo, com \([m]\) sendo as posições \(1, \dots, m\):

```
SGD-SoftSVM(S, λ, T):
  θ ← 0
  for t = 1..T:
    w⁽ᵗ⁾ ← θ / (λ t)
    sorteie i uniformemente em [m]
    if y_i ⟨w⁽ᵗ⁾, x_i⟩ < 1:
      θ ← θ + y_i x_i
  return w̄ = (1/T) Σ_t w⁽ᵗ⁾
```

A versão kernel guarda dois vetores em \(\mathbb R^m\) (o índice \((t)\) no alto marca o valor no passo \(t\)): \(\boldsymbol\beta^{(t)}\), os coeficientes de \(\boldsymbol\theta^{(t)}\), e \(\boldsymbol\alpha^{(t)}\), os coeficientes de \(\mathbf w^{(t)}\).

```
KernelSGD-SoftSVM(S, K, λ, T):
  β ← 0 ∈ ℝᵐ;  ᾱ ← 0 ∈ ℝᵐ
  for t = 1..T:
    α ← β / (λ t)
    ᾱ ← ᾱ + α / T
    sorteie i uniformemente em [m]
    if y_i Σ_j α_j K(x_j, x_i) < 1:
      β_i ← β_i + y_i
  return ᾱ     (a previsão em x é o sinal de Σ_j ᾱ_j K(x_j, x))
```

[[diagram:kernel-sgd]]

**Afirmação (o SGD com kernel calcula a mesma hipótese).** Rode SGD-SoftSVM na sequência imagem e KernelSGD-SoftSVM em \(S\) com o kernel de \(\psi\), usando as mesmas escolhas aleatórias de \(i\). Então a saída \(\hat{\mathbf w}\) do primeiro é igual a \(\bar{\mathbf w} = \sum_j \bar\alpha_j \psi(x_j)\).

*Prova.* Por indução em \(t\), \(\boldsymbol\theta^{(t)} = \sum_j \beta_j^{(t)} \psi(x_j)\).

::: steps
**Começo.** Em \(t = 1\), os dois lados são 0.
Why: os dois começam vazios.

**Mesmos pesos.** Suponha que valha no passo \(t\). Dividir por \(\lambda t\) dá \(\mathbf w^{(t)} = \sum_j \alpha_j^{(t)} \psi(x_j)\).
Why: os dois algoritmos fazem \(\mathbf w^{(t)} = \boldsymbol\theta^{(t)}/(\lambda t)\) e \(\boldsymbol\alpha^{(t)} = \boldsymbol\beta^{(t)}/(\lambda t)\).

**Mesmo teste.** Os dois escolhem o mesmo \(i\), e \(y_i \langle \mathbf w^{(t)}, \psi(x_i) \rangle = y_i \sum_j \alpha_j^{(t)} K(x_j, x_i)\). Então os dois entram no mesmo ramo.
Why: o produto interno entra na soma, termo por termo, como no truque do kernel.

**Mesma atualização.** Se nenhum atualiza, nada muda. Se os dois atualizam, \(\boldsymbol\theta^{(t+1)} = \sum_j \beta_j^{(t)} \psi(x_j) + y_i \psi(x_i) = \sum_j \beta_j^{(t+1)} \psi(x_j)\).
Why: \(\boldsymbol\beta^{(t+1)}\) só difere de \(\boldsymbol\beta^{(t)}\) por \(y_i\) na coordenada \(i\).

**Média.** \(\hat{\mathbf w} = \frac1T \sum_t \mathbf w^{(t)} = \sum_j \bar\alpha_j \psi(x_j) = \bar{\mathbf w}\). \(\blacksquare\)
Why: a média é linear, com \(\bar{\boldsymbol\alpha} = \frac1T \sum_t \boldsymbol\alpha^{(t)}\).
:::

As duas execuções lado a lado em A, B, C e D, com o kernel de grau 2 de um lado e as 36 coordenadas explícitas dele do outro. Um detalhe importa: o teste \(< 1\) é um fio de navalha, e o arredondamento de ponto flutuante pode jogar as duas execuções para lados diferentes quando um score cai exatamente em 1. Frações exatas tiram essa dúvida.

```python
import itertools, random
from fractions import Fraction

# A, B, C, D em winner, claim, verify, password, lunch
X = [(1, 1, 0, 0, 1), (0, 0, 1, 1, 1),
     (1, 0, 1, 0, 1), (0, 1, 0, 1, 1)]
ys = [1, 1, -1, -1]
dot = lambda a, b: sum(i * j for i, j in zip(a, b))
pairs = lambda z: itertools.product(z, repeat=2)
psi = lambda x: [a * b for a, b in pairs((1,) + x)]
K = lambda x, xp: (1 + dot(x, xp)) ** 2
lam, T, m, rng = Fraction(1, 10), 500, len(X), random.Random(0)
theta, beta, ws, alphas = [0] * 36, [0] * m, [], []
for t in range(1, T + 1):
    i = rng.randrange(m)
    x, y = X[i], ys[i]
    ws.append([v / (lam * t) for v in theta])
    alphas.append([v / (lam * t) for v in beta])
    if y * dot(ws[-1], psi(x)) < 1:
        theta = [p + y * q for p, q in zip(theta, psi(x))]
    if y * sum(a * K(xj, x) for a, xj in zip(alphas[-1], X)) < 1:
        beta[i] += y
wbar = [sum(c) / T for c in zip(*ws)]
abar = [sum(c) / T for c in zip(*alphas)]
back = [sum(a * psi(xj)[c] for a, xj in zip(abar, X))
        for c in range(36)]
print(wbar == back)
print([round(float(dot(wbar, psi(x))), 2) for x in X])
```

Ele imprime `True` e `[0.95, 0.64, -1.23, -1.54]`. O vetor de pesos médio explícito e o reconstruído a partir de \(\bar{\boldsymbol\alpha}\) são exatamente iguais, e os quatro scores dele têm os sinais certos: A e B spam, C e D ok.

**Custo.** Seja \(c_K\) o tempo de uma chamada do kernel: \(O(n)\) nos kernels polinomial e gaussiano em \(\mathbb R^n\), \(O(s)\) em assuntos de \(s\) palavras guardados como conjuntos.

- **Um passo.** Só importam as coordenadas com \(\beta_j \ne 0\), no máximo \(\min(t, m)\) delas no passo \(t\), então o teste custa \(O(\min(t, m)\, c_K)\). Atualizar \(\bar{\boldsymbol\alpha}\) do jeito ingênuo custa \(O(m)\). Ou então acerte cada coordenada só quando ela muda: como \(\bar\alpha_j = \frac{1}{\lambda T} \sum_t \beta_j^{(t)}/t\), some o valor antigo vezes uma diferença de números harmônicos (\(H_n = 1 + \frac12 + \dots + \frac1n\)), \(O(1)\) por atualização mais \(O(m)\) no final. Os \(T\) passos todos: \(O(T \min(T, m)\, c_K)\).
- **Com a matriz de Gram em cache:** \(O(m^2 c_K)\) de tempo e \(O(m^2)\) de espaço de saída, depois \(O(m)\) por teste. Com \(m = 16{,}000\), são 256 milhões de entradas, cerca de 2 GB a 8 bytes cada.
- **Sem ela:** \(O(m)\) de espaço para \(\boldsymbol\beta\) e \(\bar{\boldsymbol\alpha}\), mais as mensagens.
- **Previsão:** \(O(r\, c_K)\), em que \(r \le m\) conta os \(\bar\alpha_j\) diferentes de zero.

A média preguiçosa com números: uma coordenada, \(T = 6\), \(\lambda = 0.1\), \(\beta_j\) igual a 0 no passo 1, 1 nos passos de 2 a 4 e 2 nos passos 5 e 6.

```python
from fractions import Fraction as F

lam, T = F(1, 10), 6
beta = [0, 1, 1, 1, 2, 2]
direct = sum(b / (lam * t) for t, b in enumerate(beta, 1)) / T
H = lambda a, b: sum(F(1, t) for t in range(a, b + 1))
lazy = (1 * H(2, 4) + 2 * H(5, 6)) / (lam * T)
print(direct, lazy)
```

Ele imprime `109/36 109/36`.

Contra o SGD em features explícitas de dimensão \(D\) (\(O(D)\) por passo e em espaço), o kernel ganha sempre que \(D\) é muito maior que \(m\). Mas um preço continua lá: a previsão cresce com o número de mensagens de treino que a hipótese usa.
:::

::: fold Mão na massa: o filtro com kernel inteiro em Python
Os assuntos são conjuntos de números de palavras: 0 winner, 1 claim, 2 verify, 3 password, 4 lunch, 5 meeting, 6 invoice, 7 report.

```python
import itertools
import math
import random

JUNK = [{0, 1, 4}, {2, 3, 4}, {0, 1, 5}, {2, 3, 7}, {0, 1, 2}]
KEEP = [{0, 2, 4}, {1, 3, 4}, {0, 3, 7}, {1, 2, 6},
        {4, 5, 7}, {0, 4, 5}, {3, 6, 7}]
S = ([(frozenset(x), 1) for x in JUNK]
     + [(frozenset(x), -1) for x in KEEP])
ALL = [frozenset(c) for c in itertools.combinations(range(8), 3)]

def label(x):
    return 1 if {0, 1} <= x or {2, 3} <= x else -1

def poly_kernel(a, b, k): ...
def gaussian_kernel(a, b, sigma): ...
def gram(xs, K): ...
def kernel_sgd_svm(S, K, lam, T, rng): ...
def predict(alpha, S, K, x): ...
def train_mistakes(alpha, S, K): ...

if __name__ == "__main__":
    K1 = lambda a, b: poly_kernel(a, b, 1)
    K2 = lambda a, b: poly_kernel(a, b, 2)
    assert K2(frozenset({0, 1}), frozenset({1, 2})) == 4
    assert math.isclose(gaussian_kernel(S[0][0], S[3][0], 1.0),
                        math.exp(-3))
    G = gram([x for x, _ in S], K2)
    assert all(G[i][j] == G[j][i]
               for i in range(12) for j in range(12))
    a2 = kernel_sgd_svm(S, K2, 0.0137, 2000, random.Random(0))
    a1 = kernel_sgd_svm(S, K1, 0.0137, 2000, random.Random(0))
    assert train_mistakes(a2, S, K2) == 0
    assert train_mistakes(a1, S, K1) >= 1
    assert round(sum(a2), 4) == -0.3
    unseen = [predict(a2, S, K2, x) != label(x) for x in ALL]
    assert sum(unseen) == 3
```

::: pencil
1. Escreva as seis funções. `poly_kernel` é \((1 + |a \cap b|)^k\) e `gaussian_kernel` é \(e^{-|a \triangle b|/(2\sigma)}\), em que \(\triangle\) é a diferença simétrica. `kernel_sgd_svm` segue KernelSGD-SoftSVM à risca: a cada passo, calcule \(\boldsymbol\alpha\), some \(\boldsymbol\alpha/T\) em \(\bar{\boldsymbol\alpha}\), depois sorteie `i = rng.randrange(m)`, depois teste e atualize. Ela devolve \(\bar{\boldsymbol\alpha}\) como lista. `predict` devolve \(+1\) quando o score passa de 0 e \(-1\) caso contrário.
2. O \(\lambda = 0.0137\), esquisito, é de propósito. Tente 0,1 e veja se o seu `sum(a2)` continua saindo igual.
3. Por que `train_mistakes(a1, S, K1)` tem que ser pelo menos 1, faça o aprendiz o que fizer?
4. Treine com o kernel gaussiano para \(\sigma \in \{0.25, 1, 4\}\) e conte os erros em `ALL`. Qual \(\sigma\) se sai pior, e por quê?
5. Sem a matriz de Gram em cache, calcule o kernel só para os \(\beta_j\) diferentes de zero. Com \(m = 2{,}000\) assuntos e \(T = m\), qual versão faz menos chamadas do kernel?

:::: answer Confira
**1.** Um jeito de escrever:

```python
import math

def poly_kernel(a, b, k):
    return (1 + len(a & b)) ** k

def gaussian_kernel(a, b, sigma):
    return math.exp(-len(a ^ b) / (2 * sigma))

def gram(xs, K):
    return [[K(a, b) for b in xs] for a in xs]

def kernel_sgd_svm(S, K, lam, T, rng):
    m = len(S)
    G = gram([x for x, _ in S], K)
    beta, abar = [0] * m, [0.0] * m
    for t in range(1, T + 1):
        alpha = [b / (lam * t) for b in beta]
        abar = [a + al / T for a, al in zip(abar, alpha)]
        i = rng.randrange(m)
        y = S[i][1]
        if y * sum(alpha[j] * G[j][i] for j in range(m)) < 1:
            beta[i] += y
    return abar

def predict(alpha, S, K, x):
    score = sum(a * K(xj, x) for a, (xj, _) in zip(alpha, S))
    return 1 if score > 0 else -1

def train_mistakes(alpha, S, K):
    return sum(predict(alpha, S, K, x) != y for x, y in S)
```

**2.** Com um \(\lambda\) redondo, algum passo cai exatamente em \(y_i \sum_j \alpha_j K(x_j, x_i) = 1\), e aí a ordem em que os números de ponto flutuante são somados decide o ramo. Dois programas corretos podem discordar.

**3.** Os quatro assuntos \{0, 1, 4\}, \{2, 3, 4\}, \{0, 2, 4\} e \{1, 3, 4\} estão em `S`. São A, B, C e D, com somas de colunas iguais, então nenhum semiespaço sobre palavras soltas acerta os quatro.

**4.** Os três acertam os assuntos de treino, e \(\sigma = 4\) se sai pior nos 56 (9 erros, contra 3 de cada um dos outros): quando todo assunto parece bem perto de todos os outros, o par que importa pesa pouco.

**5.** A versão com cache, do jeito que está escrita, calcula antes todos os \(m^2 = 4{,}000{,}000\) valores. Sob demanda, o passo \(t\) faz no máximo \(\min(t, m)\) chamadas, cerca de 2.000.000 no total, no máximo. Então aqui a versão sob demanda faz menos chamadas; com muito mais passos que mensagens, o cache ganha.
::::
:::
:::

::: fold Os certificados dos graus 3 e 4
Em vetores de 0 e 1, uma palavra vezes ela mesma é ela mesma, então o monômio \(x_1 x_2\) aparece em toda coordenada cuja lista usa os índices 1 e 2, completada com zeros ou repetições. Contando as listas de tamanho \(k\) sobre \(\{0, 1, 2\}\) que têm um 1 e um 2, sai \(c_k = 3^k - 2 \cdot 2^k + 1\): todas as \(3^k\) listas, menos as \(2^k\) sem o 1 e as \(2^k\) sem o 2, mais a lista só de zeros, que foi descontada duas vezes. Para \(k = 2\), dá \(9 - 8 + 1 = 2\).

Espalhe um peso de \(2/c_k\) por essas coordenadas, faça o mesmo com \(x_3 x_4\) e ponha \(-1\) na lista só de zeros. O score continua sendo \(2x_1x_2 + 2x_3x_4 - 1\), e o comprimento ao quadrado é \(1 + 2 c_k (2/c_k)^2 = 1 + 8/c_k\). Enquanto isso, \(\rho^2 = (1 + 3)^k\) cresce.

Com margem 1 em todo lugar, cada um desses é um certificado, e os rótulos que ele pede com \(\varepsilon = 0.2\) são \(8 (\rho B)^2 / \varepsilon^2\):

```python
import math

for k in (2, 3, 4):
    c = 3 ** k - 2 * 2 ** k + 1
    B = math.sqrt(1 + 8 / c)
    rho = (1 + 3) ** (k / 2)
    labels = math.ceil(8 * (rho * B) ** 2 / 0.2 ** 2)
    print(k, c, round(B, 3), round(rho * B, 3), labels)
```

Ele imprime `2 2 2.236 8.944 16000`, `3 12 1.291 10.328 21334` e `4 50 1.077 17.233 59392`. Graus mais altos têm certificados mais curtos e um raio maior, e o produto \(\rho B\) cresce. **Um kernel mais rico não é uma melhoria de graça.** E o vocabulário não aparece em lugar nenhum: 16.000 rótulos certificam o grau 2 com 1.000 palavras, 50.000 palavras ou um milhão.
:::

::: fold De onde vêm os certificados gaussianos do laboratório
O kernel gaussiano é feito de distâncias, e a sua regra é feita de pares. Em assuntos de três palavras, os dois se encontram. Dois assuntos com \(c\) palavras em comum diferem em \(6 - 2c\) palavras, então, com \(q = e^{-1/\sigma}\) e \(t = e^{1/\sigma} - 1\):

\[ K(x, x') = e^{-\frac{6 - 2c}{2\sigma}} = q^3 (1 + t)^c = q^3 \sum_{T} t^{|T|} \]
Tip: O kernel só depende do número de palavras em comum, e \((1 + t)^c\) se abre num termo para cada conjunto \(T\) de palavras que os dois assuntos têm em comum, incluindo o conjunto vazio.

Então um mapa de features tem uma coordenada \(\sqrt{q^3 t^{|T|}}\) para cada conjunto \(T\) de palavras, ligada quando o assunto contém \(T\) inteiro. A sua regra precisa de três dessas coordenadas: o conjunto vazio e os dois pares de spam. Para dar os scores \(-1, +2, +2\) através delas, os pesos são \(-1/\sqrt{q^3}\) e duas vezes \(2/\sqrt{q^3 t^2}\), então

\[ B^2 = q^{-3} \Big( 1 + \frac{8}{t^2} \Big), \qquad \rho^2 = K(x, x) = 1. \]
Tip: O comprimento ao quadrado da sua regra no espaço desse kernel: uma gaussiana estreita deixa \(q^{-3}\) enorme, uma larga deixa \(t\) minúsculo.

```python
import math

for sigma in (0.5, 1.5, 4, 32):
    q, t = math.exp(-1 / sigma), math.expm1(1 / sigma)
    B2 = q ** -3 * (1 + 8 / t ** 2)
    labels = math.ceil(8 * B2 / 0.2 ** 2)
    print(sigma, round(math.sqrt(B2), 2), labels)
```

Ele imprime `0.5 21.97 96499`, `1.5 8.56 14641`, `4 14.56 42412` e `32 93.38 1744146`. O último número de cada linha são os rótulos necessários com \(\varepsilon = 0.2\). Em \(\sigma = 1.5\), a gaussiana sai **mais barata** que os 16.000 do grau 2. Estreita demais ou larga demais, o mesmo kernel é a ruína. Esses são preços para a sua regra; um separador mais curto poderia baixar qualquer um deles.
:::

### Perguntas que podem ter ficado

::: questions
**O truque do kernel deixa o espaço de features menor?** Não. Ele continua exatamente tão grande quanto antes, talvez infinito. O que encolhe é o que você guarda e calcula: \(m\) coeficientes, \(m\) mensagens e valores do kernel. A conta passa para \(m\): a matriz de Gram tem \(m^2\) entradas e uma previsão pode mexer nas \(m\) mensagens.

**Qualquer medida de semelhança não serve de kernel?** Só as semidefinidas positivas. Dê ao soft-SVM algo como o max, e o “comprimento ao quadrado” \(\boldsymbol\alpha^\top G \boldsymbol\alpha\) pode ficar negativo. Aí você não está mais resolvendo o problema que queria, e as garantias se foram.

**Uma gaussiana com σ minúsculo separa qualquer coisa. Não é o padrão seguro?** Com um \(\sigma\) pequeno o bastante, a matriz de Gram de mensagens diferentes é quase a identidade, e qualquer rotulagem é separável. É o memorizador da lição 1 de roupa nova. A primeira pergunta do “Teste o que ficou” faz você contar quanto isso custa.

**O boosting já não dava conta de um conjunto enorme de features?** A [lição 10a](../../10a-adaboost/3-page/3-page.html) deu conta com um aprendiz fraco que entrega uma coordenada boa de cada vez. Um kernel dá conta sem nunca precisar de coordenadas.

**Então a solução usa só algumas mensagens de treino?** O teorema diz que ela é uma mistura das mensagens de treino, possivelmente de todas as \(m\). Quais coeficientes são zero depende da perda. No hard-SVM, sobram os vetores de suporte da lição 15b.
:::

### Teste o que ficou

Escreva as suas respostas antes, com os motivos.

**1.** Pegue o kernel gaussiano em todos os assuntos de três palavras de um vocabulário de 1.000 palavras e faça \(\sigma \to 0\). Para o que tende a matriz de Gram de \(N\) assuntos diferentes? Mostre que no limite qualquer rotulagem deles é separável e ache o separador mais curto com \(y \langle \mathbf w, \psi(x) \rangle \ge 1\). Se os \(N\) assuntos são o domínio inteiro, quantos rótulos a cota de margem pede com \(\varepsilon = 0.2\)? Que aprendiz da lição 1 você reconstruiu?

::: fold Confira a resposta da pergunta 1
\(K(x, x')\) tende a 1 quando \(x = x'\) e a 0 caso contrário, então \(G\) tende à identidade. Com \(\boldsymbol\alpha = \mathbf y\) (os rótulos), sai \(G\boldsymbol\alpha = \mathbf y\), então todo rótulo vezes score vale 1: separável, sejam quais forem os rótulos. Pelo teorema do representante (o hard-SVM está coberto), um separador mais curto é \(\sum_i \alpha_i \psi(x_i)\), com comprimento ao quadrado \(\sum_i \alpha_i^2\) sob as restrições \(y_i \alpha_i \ge 1\). O menor está em \(\boldsymbol\alpha = \mathbf y\): \(B^2 = N\), \(B = \sqrt N\) e \(\rho = 1\). A cota pede \(m \ge 8N/0.04 = 200N\) rótulos. Com \(N = 166{,}167{,}000\) assuntos possíveis, são 33.233.400.000, duzentas vezes o número de assuntos. É o memorizador: ele só consulta, não generaliza.
:::

**2.** Na prova do representante, qual passo usa “\(R\) é não decrescente” e qual usa “o termo dos dados só enxerga \(\mathbf w\) pelos scores de treino”? Depois dê um exemplo em \(\mathbb R^2\), com um vetor de treino \(\psi(x_1) = (1, 0)\), em que \(R\) não é não decrescente e nenhuma solução ótima está no espaço gerado.

::: fold Confira a resposta da pergunta 2
O segundo passo transforma \(\|\mathbf w\| \le \|\mathbf w^\star\|\) em \(R(\|\mathbf w\|) \le R(\|\mathbf w^\star\|)\), e para isso \(R\) precisa ser não decrescente. O terceiro passo diz que \(f\) recebe os mesmos números, e para isso \(f\) precisa enxergar só os scores. Exemplo: \(R(a) = (a - 1)^2\) e \(f(a_1) = a_1^2\). O objetivo \(\langle \mathbf w, (1, 0) \rangle^2 + (\|\mathbf w\| - 1)^2\) vale 0 exatamente em \(\mathbf w = (0, \pm 1)\), perpendicular ao vetor de treino. Todo vetor do espaço gerado, \((a, 0)\), custa \(a^2 + (|a| - 1)^2 \ge 1/2\).
:::

**3.** Um colega propõe \(K(\mathbf x, \mathbf x') = \|\mathbf x - \mathbf x'\|^2\) como kernel, “uma semelhança ao contrário”. Calcule a matriz de Gram dele em \((0, 0)\) e \((1, 0)\), ache um \(\boldsymbol\alpha\) com \(\boldsymbol\alpha^\top G \boldsymbol\alpha < 0\) e diga o que isso quer dizer.

::: fold Confira a resposta da pergunta 3
\(G\) tem linhas \((0, 1)\) e \((1, 0)\). Com \(\boldsymbol\alpha = (1, -1)\), a soma dupla é \(0 - 1 - 1 + 0 = -2\). Não é semidefinida positiva, então nenhum embedding em nenhum espaço de Hilbert tem essa função como produto interno. Dá para ver também diretamente: \(K(\mathbf x_1, \mathbf x_1) = 0\) obrigaria \(\psi(\mathbf x_1) = 0\), e aí \(K(\mathbf x_1, \mathbf x_2)\) seria 0, e não 1. O jeito certo de transformar distância em semelhança é o kernel gaussiano.
:::

### Três problemas

**1. O Perceptron sobe.** O time quer que o Perceptron da lição 9a cace pares e trios, e ele só pode chamar uma função `K(a, b)` em duas mensagens. Que números ele guarda, o que acontece num erro e como ele rotula uma mensagem nova?

::: fold Uma dica para o problema 1
Escreva o vetor de pesos depois de \(t\) atualizações como a soma das coisas que foram somadas a ele.
:::

::: fold Uma solução para o problema 1
Toda atualização soma \(y_i \psi(x_i)\), então \(\mathbf w = \sum_j \alpha_j \psi(x_j)\) com números inteiros \(\alpha_j\): guarde esses \(m\) números, todos 0 no começo. O teste da mensagem \(i\) é \(y_i \sum_j \alpha_j K(x_j, x_i) \le 0\), e num erro \(\alpha_i\) cresce \(y_i\). Um teste custa no máximo \(m\) chamadas do kernel, e a atualização em si, \(O(1)\). A previsão é o sinal de \(\sum_j \alpha_j K(x_j, x)\). Por indução no número de atualizações, ele faz exatamente o que o Perceptron faz na sequência imagem, então a cota de erros da lição 9a vale no espaço de features, com \(R^2 = \max_i K(x_i, x_i)\).
:::

**2. Contando links.** Uma mensagem pode ter de 1 a \(N\) links. Um colega mede o quanto duas mensagens se parecem pela *menor* das duas contagens de links, \(\min\{x, x'\}\). Isso é um kernel? Resolva achando, para cada contagem, uma lista de números cujos produtos internos deem exatamente esses valores. (Compare com o max, que você viu falhar.)

::: fold Uma dica para o problema 2
Quantos números inteiros \(j \ge 1\) satisfazem ao mesmo tempo \(j \le x\) e \(j \le x'\)?
:::

::: fold Uma solução para o problema 2
Seja \(\psi(x) \in \mathbb R^N\) com a coordenada \(j\) igual a 1 quando \(j \le x\) e 0 caso contrário. Então \(\langle \psi(x), \psi(x') \rangle\) conta os \(j\) que satisfazem as duas, que dá \(\min\{x, x'\}\). O máximo contaria os \(j\) que satisfazem *uma ou outra*, uma união, e uma união não é um produto interno.
:::

**3. Qual monte está mais perto?** Aqui vai um aprendiz sem loop de treino nenhum. No espaço de features, tire a média das mensagens de spam, \(\mathbf c_+\), e a média das mensagens ok, \(\mathbf c_-\) (você tem pelo menos uma de cada). Chame uma mensagem nova de spam quando ela cai estritamente mais perto de \(\mathbf c_+\). Mostre que isso é um semiespaço, ache o vetor de pesos e o termo de viés e calcule o veredito usando só o kernel.

::: fold Uma dica para o problema 3
Abra as duas distâncias ao quadrado. Um termo aparece dos dois lados.
:::

::: fold Uma solução para o problema 3
\(\|\psi(x) - \mathbf c_+\|^2 < \|\psi(x) - \mathbf c_-\|^2\) se abre, depois que \(\|\psi(x)\|^2\) cancela, em \(2 \langle \psi(x), \mathbf c_+ - \mathbf c_- \rangle + \|\mathbf c_-\|^2 - \|\mathbf c_+\|^2 > 0\). Divida por 2: \(\langle \mathbf w, \psi(x) \rangle + b > 0\). Um empate dá 0, e \(\operatorname{sign}(0) = -1\) bate com a regra. Com o kernel, \(\langle \mathbf w, \psi(x) \rangle = \frac{1}{m_+} \sum_{y_i = +1} K(x_i, x) - \frac{1}{m_-} \sum_{y_i = -1} K(x_i, x)\), e \(\|\mathbf c_+\|^2 = \frac{1}{m_+^2} \sum_{y_i = y_j = +1} K(x_i, x_j)\), o mesmo para \(\mathbf c_-\). Então \(b\) custa \(O(m^2)\) chamadas do kernel uma vez só, e cada previsão, \(O(m)\).
:::
