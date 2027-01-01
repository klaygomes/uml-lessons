# Seleção e geração de features

## O que guardar, o que construir

Três reclamações sobre o filtro de e-mail caíram na sua mesa na mesma semana.

A primeira veio do pessoal de operações: o filtro está lento. O **naive Bayes** da lição passada foi para o ar com o dicionário inteiro da empresa, 20.000 palavras. São 40.001 números para estimar e vinte mil fatores para multiplicar em cada mensagem, mesmo que uma mensagem típica use umas cem palavras, mais ou menos.

A segunda é mais esquisita. De vez em quando uma mensagem perfeitamente comum é marcada como spam, quase com certeza. Você rastreia um caso até uns códigos de produto raros que apareceram uma vez na sequência de treino, sempre em spam. Uma palavra vista uma vez entre 800 mensagens de spam e nunca entre 1.200 ok fica com as estimativas suavizadas \(2/802\) e \(1/1202\). Ou seja, ela mais ou menos triplica as chances de spam, e três palavras dessas multiplicam as chances por 27.

A terceira é de uma colega. Ela testou um score linear de spam, treinado com a regressão ridge da lição 13a, e acrescentou dois números que pareciam obviamente úteis: o tamanho da mensagem em bytes e o volume mensal do remetente, que chega aos milhões em quem dispara em massa. O filtro dela ficou *pior*.

::: fold Quão comum é o problema da palavra rara? Uma simulação em que nada quer dizer nada
As palavras são sorteadas com frequências que caem como \(1/r\) na \(r\)-ésima palavra mais comum, cerca de cem por mensagem. As 2.000 mensagens de treino são 800 de spam e 1.200 ok, todas sorteadas da mesma mistura, então palavra nenhuma carrega sinal: toda mensagem é spam com probabilidade 0,4, diga o que disser. O programa treina o naive Bayes com pseudo-contagens de um, \((k + 1)/(m + 2)\), e soma logs como na lição 24a: `off[j]` é o termo da palavra \(j\) quando ela está ausente, `on[j]` o que muda quando ela está presente.

```python
import random
from math import exp, log

rng, d = random.Random(0), 20_000
weights = [1 / r for r in range(1, d + 1)]
draw = lambda n: [set(rng.choices(range(d), weights, k=100))
                  for _ in range(n)]
junk, keep, fresh = draw(800), draw(1200), draw(2000)
n1, n0 = [0] * d, [0] * d
for msgs, n in ((junk, n1), (keep, n0)):
    for x in msgs:
        for j in x: n[j] += 1
p1 = [(c + 1) / 802 for c in n1]
p0 = [(c + 1) / 1202 for c in n0]
off = [log((1 - a) / (1 - b)) for a, b in zip(p1, p0)]
on = [log(a / b) - o for a, b, o in zip(p1, p0, off)]
base = log(800 / 1200) + sum(off)
s = [base + sum(on[j] for j in x) for x in fresh]
prob = [1 / (1 + exp(-t)) for t in s]
only = sum(1 for a, b in zip(n1, n0) if a and not b)
print(only, sum(p > 0.5 for p in prob),
      sum(p > 0.99 for p in prob), sum(p < 0.01 for p in prob))
```

O programa imprime `2637 237 22 976`. Por puro acaso, 2.637 palavras apareceram em spam e nunca em ok. Um filtro honesto daria a toda mensagem nova 0,4 de probabilidade de ser spam. Este chama de spam 237 das 2.000, 22 delas com mais de 99% de certeza, e tem mais de 99% de certeza de que outras 976 são ok. Ele decorou as palavras raras, do mesmo jeito que o memorizador da lição 1 decorava mensagens inteiras. A suavização só amaciou a memória.
:::

Então o filtro lê features demais, a maioria delas ruído, e duas delas chegam nas unidades erradas. (Uma **feature** é qualquer medida de uma mensagem: se diz “winner”, qual é o tamanho, quantos links tem. Em outras palavras, uma função de mensagens em números, e \(d\) delas empilhadas formam um **vetor de features** em \(\mathbb R^d\).)

Querer só \(k\) das \(d\) features, com \(k\) bem menor que \(d\), é bom senso por quatro motivos. O filtro precisa de menos memória e roda mais rápido. Algumas features custam alguma coisa para medir (consultar a reputação de um remetente é uma chamada de rede, como um exame médico custa dinheiro). E uma classe menor tem um erro de estimação menor (a parte do risco que vem de aprender com uma amostra finita), então faz menos overfitting.

**Que features ficam, e quais a gente constrói?** É o assunto de hoje.

[[diagram:selection-map]]

## Sozinha, ou acompanhada?

Vamos encolher o e-mail para oito mensagens e três features. O rótulo \(y\) é \(+1\) para spam e \(-1\) para ok. **link** diz se há um link (\(+1\)) ou não (\(-1\)). **bangs** é \(+1\) se há pontos de exclamação. **old** é um score ajustado à mão que alguém montou no ano passado e ninguém documentou.

| mensagem | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| rótulo \(y\) | +1 | +1 | +1 | +1 | −1 | −1 | −1 | −1 |
| link | +1 | −1 | +1 | −1 | +1 | −1 | +1 | −1 |
| old | 0 | 1 | 0 | 1 | −1 | 0 | −1 | 0 |
| bangs | +1 | +1 | +1 | −1 | −1 | −1 | −1 | +1 |

Antes de escolher, conheça a palavra que a lição inteira usa. O **erro** de um filtro aqui é a perda quadrática média: pegue o que ele diz para uma mensagem, subtraia o rótulo, eleve ao quadrado e tire a média nas oito. Dizer 0 para tudo dá erro 1, e um filtro perfeito tem erro 0.

Veja cada feature trabalhando **sozinha**, com a melhor reta que passa por ela, como na lição 9b:

| feature | link | old | bangs |
|---|---|---|---|
| erro da melhor reta | 1,00 | 0,50 | 0,75 |

::: guess
O orçamento é de duas features, e um filtro linear vai somar as duas com os pesos que melhor ajustarem. Quais você guarda?

- old e bangs: A escolha sensata, porque são as duas que parecem boas sozinhas. Guarde essa.
+ link e old: Isso! E olha como o link promete pouco sozinho.
- link e bangs: O link sozinho não faz nada, e o bangs não salva. Procure um par que some alguma coisa.
---
Pegue link e dê peso 2 a old. Nas oito colunas, **link + 2·old é exatamente o rótulo**, sem nenhum erro, nem pequeno. (O engenheiro do ano passado montou o old como metade do sinal de spam menos metade do indicador de link, porque na época link queria dizer quase sempre newsletter.)

[[diagram:filter-blind]]

Quem classifica uma de cada vez fica com old e bangs, e o melhor que um filtro consegue com essas duas é um erro de \(3/7 \approx 0.43\).

Então por que o link parece ruído puro sozinho? O old foi construído com menos meio link dentro. Quando o link vai de \(-1\) para \(+1\), a parcela link de link + 2·old sobe 2, e a parcela 2·old desce, na média, os mesmos 2. O rótulo não se mexe.
:::

Classificar as features uma de cada vez tem nome. Um **método de filtro** (*filter method*) dá a cada feature uma nota sozinha, ignorando as outras, e guarda as \(k\) melhores (ou toda feature cuja nota passe de um limiar). (O filtro é o seu produto, e um método de filtro é um dos jeitos de escolher o que ele lê.)

Com vinte mil features, você não quer ajustar vinte mil retas, e por sorte não precisa. **Ordenar as features pelo erro da melhor reta é o mesmo que ordenar pela correlação com o rótulo**, sem ligar para o sinal. Esse número é o **coeficiente de correlação de Pearson**, \(\rho\) (a letra grega “rô”): ele compara o quanto a feature e o rótulo se afastam das próprias médias, juntos.

::: formula
\[ \part{rho}{\rho(\mathbf v, \mathbf y)} = \frac{\part{inner}{\langle \mathbf v - \bar v, \ \mathbf y - \bar y \rangle}}{\part{nv}{\|\mathbf v - \bar v\|} \, \part{ny}{\|\mathbf y - \bar y\|}} \]

```python
from math import sqrt
from statistics import fmean

v = [1, 1, 1, -1, -1, -1, -1, 1]    # bangs
y = [1, 1, 1, 1, -1, -1, -1, -1]
vc = [a - fmean(v) for a in v]
yc = [b - fmean(y) for b in y]
inner = <<inner|sum(a * b for a, b in zip(vc, yc))>>
nv = <<nv|sqrt(sum(a * a for a in vc))>>
ny = <<ny|sqrt(sum(b * b for b in yc))>>
rho = <<rho|inner / (nv * ny)>>
print(inner, round(rho, 2), round(1 - rho ** 2, 2))
```

```text
4.0 0.5 0.75
```

- inner: Subtraia de cada lista a média dela, multiplique entrada por entrada e some. Fica grande quando a feature é alta exatamente onde o rótulo é alto.
  Here: bangs e \(y\) têm média 0, seis entradas concordam e duas não, então \(6 - 2 = 4\).
- nv: O comprimento da feature centrada: o quanto a feature varia.
  Here: \(\sqrt 8\).
- ny: O mesmo para os rótulos.
  Here: \(\sqrt 8\).
- rho: Divida, para as unidades se cancelarem. O resultado fica sempre entre \(-1\) e \(1\).
  Here: \(4/8 = 0.5\).
- all: O quanto a feature e o rótulo andam juntos, de \(-1\) a \(1\).
  Here: 0,5 para bangs, e \(1 - 0.5^2 = 0.75\) é o erro da reta dela, como na tabela.
:::

(Essa última linha, erro \(= 1 - \rho^2\), funciona porque a variância destes rótulos é exatamente 1. Em geral, o erro é a variação dos próprios rótulos vezes \(1 - \rho^2\), então um \(|\rho|\) maior sempre quer dizer um erro menor.) Para o old, \(\rho = 0.71\). Para o link, \(\rho = 0\), cravado.

O método inteiro é uma passada pelos \(m\) valores de cada feature e depois uma ordenação, barato o bastante para qualquer dicionário. Existem outras notas de uma feature por vez (informação mútua, a área sob a curva ROC), e todas têm a cegueira que você acabou de ver: **nota que olha uma feature de cada vez não enxerga uma feature que só vale acompanhada.**

::: fold O enunciado exato, e a prova de que a melhor reta é uma correlação
**Proposição (a nota do filtro é uma correlação).** Suponha que os rótulos não são todos iguais e que nenhuma feature é constante. Ordenar as features pelo erro de treino da melhor reta de uma feature só, do menor para o maior, é o mesmo que ordenar por \(|\rho(\mathbf v, \mathbf y)|\), do maior para o menor. Além disso, \(-1 \le \rho \le 1\), e \(|\rho| = 1\) exatamente quando alguma reta em \(\mathbf v\) ajusta \(\mathbf y\) com erro zero.

Os valores de uma feature nas \(m\) mensagens formam um vetor \(\mathbf v = (v_1, \dots, v_m)\), e \(\bar v\) é a média deles. Uma reta prevê \(a v_i + b\), e a nota dela é a menor perda quadrática média que alguma reta alcança. Aqui está essa nota num segundo exemplo, em que bangs conta os pontos de exclamação:

::: formula
\[ \part{min}{\min_{a, b \in \mathbb R}} \ \part{avg}{\frac{1}{m}} \part{miss}{\left\| a\mathbf v + b - \mathbf y \right\|^2} \]

```python
from statistics import fmean, linear_regression

v = [5, 3, 0, 4, 1, 0, 0, 2]     # número de exclamações
y = [1, 1, 1, 1, -1, -1, -1, -1]
fit = <<min|linear_regression(v, y)>>
misses = <<miss|[fit.slope * p + fit.intercept - q for p, q in zip(v, y)]>>
print(round(<<avg|fmean>>(<<miss|e * e for e in misses>>), 4))
```

```text
0.6233
```

- miss: Os desvios da reta, um por mensagem, elevados ao quadrado e somados. Somar o número \(b\) a um vetor é somar \(b\) a cada entrada.
  Here: oito desvios da melhor reta.
- avg: Divida por \(m\) para ter uma média: o risco empírico da reta.
  Here: o total dividido por 8.
- min: Pegue o menor valor em toda inclinação \(a\) e todo intercepto \(b\). O `linear_regression` do Python acha essa reta exatamente.
  Here: a reta plana em 0 tira 1,0, e a melhor reta, cerca de 0,623.
- all: O erro de treino da melhor reta que usa só esta feature.
  Here: 0,6233.
:::

*Prova.* Dois passos e uma comparação.

::: steps
**Centrar não muda nada.** \(\min_{a,b} \frac1m\|a\mathbf v + b - \mathbf y\|^2 = \min_{a,b} \frac1m\|a(\mathbf v - \bar v) + b - (\mathbf y - \bar y)\|^2\).
Why: uma reta consegue absorver qualquer deslocamento de \(\mathbf v\) ou de \(\mathbf y\) no intercepto. (Escrever isso por extenso é o Problema 1, no final.)

Escreva \(\mathbf v' = \mathbf v - \bar v\) e \(\mathbf y' = \mathbf y - \bar y\). A derivada em \(b\) de \(\frac1m\|a\mathbf v' + b - \mathbf y'\|^2\) é \(\frac2m\big(a\sum_i v'_i + mb - \sum_i y'_i\big) = 2b\), então o melhor \(b\) é 0.
Why: as entradas centradas somam 0, e uma quadrática convexa (lição 12a) é mínima onde as derivadas se anulam.

Com \(b = 0\), o erro é \(\frac1m\big(a^2\|\mathbf v'\|^2 - 2a\langle \mathbf v', \mathbf y'\rangle + \|\mathbf y'\|^2\big)\), mínimo em \(a = \langle \mathbf v', \mathbf y'\rangle/\|\mathbf v'\|^2\).
Why: desenvolva o quadrado e iguale a zero a derivada em \(a\). \(\|\mathbf v'\| > 0\) porque a feature não é constante.

Pondo esse \(a\) de volta, sai o melhor erro, \(\frac1m\Big(\|\mathbf y'\|^2 - \frac{\langle \mathbf v', \mathbf y'\rangle^2}{\|\mathbf v'\|^2}\Big) = \frac1m\|\mathbf y'\|^2 (1 - \rho^2)\).
Why: os dois termos com \(a\) se juntam num termo negativo só, e depois é pôr \(\|\mathbf y'\|^2\) em evidência.

Como \(\frac1m\|\mathbf y'\|^2\) é positivo e igual para toda feature, um erro menor quer dizer um \(|\rho|\) maior.
Why: os rótulos não são todos iguais.

Por fim, \(|\rho| \le 1\), e \(|\rho| = 1\) exatamente quando o melhor erro é 0.
Why: a desigualdade de Cauchy-Schwarz, \(|\langle \mathbf p, \mathbf q\rangle| \le \|\mathbf p\|\,\|\mathbf q\|\), e a fórmula do erro.
:::

\(\blacksquare\)

Em palavras, o melhor erro é a variação total dos rótulos menos a parte que a feature explica. Neste exemplo, os rótulos variam \(\|\mathbf y - \bar y\|^2 = 8\), o produto interno é 9 e \(\|\mathbf v - \bar v\|^2 = 26.875\), então o erro é \((8 - 81/26.875)/8 \approx 0.6233\), com inclinação \(9/26.875 \approx 0.335\):

```python
from statistics import fmean, linear_regression

y = [1, 1, 1, 1, -1, -1, -1, -1]
v = [5, 3, 0, 4, 1, 0, 0, 2]
vc = [p - fmean(v) for p in v]
yc = [q - fmean(y) for q in y]

def best_loss(v, y):
    a, b = linear_regression(v, y)
    return fmean((a * p + b - q) ** 2 for p, q in zip(v, y))

inner = sum(p * q for p, q in zip(vc, yc))
norm2_v, norm2_y = sum(p * p for p in vc), sum(q * q for q in yc)
print(round(best_loss(v, y), 4), round(best_loss(vc, yc), 4))
b0 = linear_regression(vc, yc).intercept
print(b0, inner, norm2_v, norm2_y)
print(round((norm2_y - inner ** 2 / norm2_v) / len(y), 4))
```

O programa imprime `0.6233 0.6233` (dados crus e centrados concordam: passo 1), depois `0.0 9.0 26.875 8.0` (o intercepto centrado é 0, e as três peças), depois `0.6233`.

Divida o numerador e o denominador de \(\rho\) por \(m\) e dá para ver do que ele é feito:

\[ \rho(\mathbf v, \mathbf y) = \frac{\frac1m \langle \mathbf v - \bar v, \ \mathbf y - \bar y \rangle}{\sqrt{\frac1m \|\mathbf v - \bar v\|^2} \ \sqrt{\frac1m \|\mathbf y - \bar y\|^2}} \]
Tip: A covariância da feature com o rótulo, dividida pelo produto dos desvios padrão.
Formal: A covariância empírica sobre os dois desvios padrão empíricos.

Mais duas features nesse exemplo, o número de links e se a mensagem foi enviada à noite:

```python
from statistics import correlation

y = [1, 1, 1, 1, -1, -1, -1, -1]
features = {"bangs": [5, 3, 0, 4, 1, 0, 0, 2],
            "links": [2, 1, 3, 0, 1, 2, 0, 1],
            "night": [1, 1, 0, 1, 0, 1, 0, 0]}
for name, v in features.items():
    rho = correlation(v, y)
    print(name, round(rho, 4), round(1 - rho ** 2, 4))
```

O programa imprime `bangs 0.6138 0.6233`, `links 0.2582 0.9333`, `night 0.5 0.75`. Com \(k = 1\), o método de filtro fica com bangs; com \(k = 2\), com bangs e night. Custa tempo \(O(dm)\), mais \(O(d \log d)\) para ordenar, e espaço extra \(O(d)\).
:::

::: fold Correlação zero na população inteira, calculada, e as outras notas
Seja link uma moeda honesta \(\pm1\), \(x_1\), seja \(z\) outra moeda honesta \(\pm1\), independente (o sinal de spam), faça \(x_2 = -\tfrac12 x_1 + \tfrac12 z\) (o old) e \(y = x_1 + 2x_2\). Os três têm média 0, então a correlação do link com \(y\) é zero exatamente quando \(\mathbb E[y x_1] = 0\).

::: formula
\[ \part{left}{\mathbb E[y x_1]} = \part{own}{\mathbb E[x_1^2]} + \part{via}{2\,\mathbb E[x_2 x_1]} = \part{own}{\mathbb E[x_1^2]} \part{via}{{} - \mathbb E[x_1^2] + \mathbb E[z x_1]} = 0 \]

```python
from itertools import product
from statistics import fmean

cases = list(product([-1, 1], [-1, 1]))     # (x1, z)
x2 = [(z - a) / 2 for a, z in cases]
y = [a + 2 * q for (a, z), q in zip(cases, x2)]
own = <<own|fmean(a * a for a, z in cases)>>
via = <<via|2 * fmean(q * a for (a, z), q in zip(cases, x2))>>
left = <<left|fmean(t * a for t, (a, z) in zip(y, cases))>>
print(own, via, left)
```

```text
1.0 -1.0 0.0
```

- left: A média de rótulo vezes link, nos quatro casos igualmente prováveis.
  Here: troque \(y = x_1 + 2x_2\) e separe a média (linearidade).
- own: A parte direta do link. \(x_1\) é \(\pm1\), então o quadrado dele é sempre 1.
  Here: \(+1\).
- via: A parte que passa pelo old. Desenvolva \(x_2\): um pedaço é \(-\mathbb E[x_1^2] = -1\), e \(\mathbb E[zx_1] = \mathbb E[z]\,\mathbb E[x_1] = 0\) porque as moedas são independentes e têm média 0.
  Here: \(-1\).
- all: O empurrão direto e o empurrão pelo old se cancelam, então, sozinho, o link parece não ter nada a ver.
  Here: \(1 - 1 = 0\).
:::

O old sozinho tem correlação: \(\mathbb E[y x_2] = 0.5\). Numa sequência de treino grande, a nota do link vai ficar perto de zero. A **informação mútua** entre uma feature e o rótulo (a entropia relativa da lição 24a, da distribuição conjunta do par para o produto das duas separadas) e a **área sob a curva ROC** (a chance de uma mensagem de spam sorteada ter um valor maior que uma ok sorteada, com o empate contando meio) são igualmente cegas ao link: cada uma olha só o link e o rótulo, e esses dois são independentes.
:::

Não precisa acreditar em mim. Aqui está esse mundo com 30 palavras de ruído jogadas dentro, e você pode rodar o método de filtro ou escolher na mão.

[[lab]]

## Por que não testar todos os conjuntos?

Um filtro linear “usa só \(k\) features” quando só \(k\) dos pesos não são zero: uma feature com peso 0 nunca muda a resposta, então nem precisa ser medida. Um vetor de pesos com poucas entradas diferentes de zero se chama **esparso**, e a contagem tem um símbolo, \(\|\mathbf w\|_0\). Para \(\mathbf w = (0, 0.7, 0, -1.2, 0)\), ela vale 2.

Agora dá para escrever o desejo.

::: formula
\[ \part{min}{\min_{\mathbf w \in \mathbb R^d}} \ \part{risk}{L_S(\mathbf w)} \quad \text{sujeito a} \quad \part{count}{\|\mathbf w\|_0} \part{budget}{{} \le k} \]

```python
from itertools import product

X = [(1, 0, 1), (-1, 1, 1), (1, 0, 1), (-1, 1, -1),   # link, old,
     (1, -1, -1), (-1, 0, -1), (1, -1, -1), (-1, 0, 1)]   # bangs
y = [1, 1, 1, 1, -1, -1, -1, -1]
dot = lambda w, x: sum(a * b for a, b in zip(w, x))
risk = lambda w: <<risk|sum((dot(w, x) - t) ** 2
                     for x, t in zip(X, y)) / 8>>
count = lambda w: <<count|sum(1 for a in w if a != 0)>>
grid = product([-2, -1, 0, 1, 2], repeat=3)
best = <<min|min>>((w for w in grid if <<budget|count(w) <= 2>>), key=risk)
print(best, risk(best), count(best))
```

```text
(1, 2, 0) 0.0 2
```

- risk: O risco empírico dos pesos: a perda média na sequência de treino.
  Here: a perda quadrática média nas oito mensagens.
- count: O número de pesos diferentes de zero. O pessoal chama de “norma \(\ell_0\)”, apesar de não ser bem uma norma.
  Here: \((1, 2, 0)\) tem 2.
- budget: Só entram vetores que usam no máximo \(k\) features.
  Here: \(k = 2\).
- min: Entre esses, ache o menor risco, em todo vetor de pesos reais.
  Here: o código só testa uma grade pequena de pesos, e ela já contém um perfeito.
- all: Entre todos os vetores de pesos que usam no máximo \(k\) features, ache um com a menor perda de treino.
  Here: link com peso 1, old com peso 2, sem bangs.
:::

Isso é **seleção de features**. Com três features dá para testar todos os pares, mas com vinte mil palavras há mais de um *trilhão* de conjuntos de três e cerca de \(3 \cdot 10^{36}\) de dez. E não é só falta de imaginação: no caso geral, sabe-se que o problema é computacionalmente difícil (a lição 8 é onde mora esse tipo de dificuldade). Então a gente se contenta com métodos baratos, que costumam funcionar, sem a promessa de achar o melhor conjunto.

::: fold A contagem, e por que “norma ℓ0” é só um apelido
O número de conjuntos de \(k\) features é o coeficiente binomial \(\binom dk\):

```python
from math import comb

for k in (1, 3, 10):
    print(k, f"{comb(20_000, k):.3g}")
```

O programa imprime `1 2e+04`, `3 1.33e+12`, `10 2.82e+36`, e cada conjunto quer dizer um ajuste por mínimos quadrados.

Por extenso, \(\|\mathbf w\|_0 = |\{i \in [d] : w_i \ne 0\}|\): junte as posições de \([d] = \{1, \dots, d\}\) cujo peso não é zero e conte. Uma norma tem que acompanhar a escala, então triplicar um vetor tem que triplicar a norma. Triplicar \(\mathbf w\) não muda a contagem. A **norma \(\ell_1\)**, \(\|\mathbf w\|_1 = \sum_i |w_i|\), acompanha:

```python
def l0(w):
    return len([i for i in range(len(w)) if w[i] != 0])

def l1(w):
    return sum(abs(wi) for wi in w)

w = [0, 0.7, 0, -1.2, 0]
print(l0(w), l0([3 * wi for wi in w]), 3 * l0(w))
print(round(l1(w), 2), round(l1([3 * wi for wi in w]), 2))
```

O programa imprime `2 2 6` e `1.9 5.7`.
:::

## Acrescente a que mais ajuda

O método de filtro julga cada feature isolada, e isso dá errado de um segundo jeito também.

::: guess
Alguém acrescenta uma quarta coluna, **old2**, uma cópia exata do old. O método de filtro guarda as duas melhores notas. Qual é o erro do melhor filtro com o que ele guardou?

- 0,43, como com old e bangs: Para isso o bangs teria que entrar no corte, e agora há duas features com nota maior que a dele.
+ 0,50, como com o old sozinho: Isso. old e old2 empatam em primeiro lugar, e a segunda não traz nada.
- 0, já que duas features boas são melhores que uma: Duas boas, sim. Duas cópias da mesma coisa, não.
---
O método de filtro guarda old e old2, as duas com \(\rho = 0.71\), e gasta metade do orçamento num eco. O melhor filtro nesse par não é melhor que o do old sozinho: erro 0,50.
:::

O conserto para os dois erros é julgar cada candidata *ao lado das features que você já tem*. Isso é a **seleção gulosa para a frente** (*forward greedy selection*). Comece sem nada. A cada rodada, experimente acrescentar cada feature ainda não usada, ajuste o filtro nas escolhidas mais essa candidata, e fique com a candidata cujo ajuste tem o menor erro (na sequência de treino ou, melhor ainda, num conjunto de validação, como na lição 11). Pare quando tiver \(k\), ou quando o filtro estiver bom o bastante.

Nas nossas oito mensagens, a rodada 1 faz exatamente a pergunta do método de filtro, então o old ganha com 0,50. A rodada 2 faz uma nova, “já com o old, quem ajuda?”, e o link leva o erro a 0.

Aqui está uma rodada por escrito, com as features como colunas \(X_1, \dots, X_d\) de uma matriz (uma linha por mensagem), \(X_I\) para só as colunas de um conjunto \(I\), e \(t\) para o número da rodada.

::: formula
\[ \part{pick}{j_t} \in \part{argmin}{\operatorname*{argmin}_{j \notin I_{t-1}}} \ \part{fit}{\min_{\mathbf w \in \mathbb R^{t}}} \part{err}{\big\| \part{cols}{X_{I_{t-1} \cup \{j\}}} \mathbf w - \mathbf y \big\|^2} \]

```python
def dot(a, b):
    return sum(p * q for p, q in zip(a, b))

y     = [1, 1, 1, 1, -1, -1, -1, -1]
link  = [1, -1, 1, -1, 1, -1, 1, -1]
old   = [0, 1, 0, 1, -1, 0, -1, 0]
bangs = [1, 1, 1, -1, -1, -1, -1, 1]

def best(a, b):        # melhor ajuste em a, b
    aa, ab, bb = dot(a, a), dot(a, b), dot(b, b)
    ay, by = dot(a, y), dot(b, y)
    det = aa * bb - ab * ab
    u = (bb * ay - ab * by) / det
    v = (aa * by - ab * ay) / det
    return <<err|sum((u*p + v*q - t) ** 2
               for p, q, t in zip(a, b, y))>>

cands = {"link": link, "bangs": bangs}
errors = {j: <<fit|best>>(<<cols|old, c>>)
          for j, c in <<argmin|cands.items()>>}
pick = <<pick|min(errors, key=errors.get)>>
print(pick, {j: round(e / 8, 2)
             for j, e in errors.items()})
```

```text
link {'link': 0.0, 'bangs': 0.43}
```

- cols: As colunas escolhidas com uma candidata \(j\) a mais, \(t\) colunas ao todo.
  Here: o old mais uma outra, então \(t = 2\).
- err: A perda quadrática total de um filtro linear com pesos \(\mathbf w\) nessas colunas.
  Here: oito desvios ao quadrado.
- fit: Escolha os pesos que deixam isso o menor possível: um ajuste de mínimos quadrados comum, o serviço da lição 9b.
  Here: resolvido na mão para duas colunas.
- argmin: Faça isso com toda candidata ainda não escolhida.
  Here: link e bangs.
- pick: Fique com uma candidata de menor perda ajustada. (“\(\in\)”, porque pode haver empate.)
  Here: link.
- all: A cada rodada, acrescente a feature que, ajustada junto com as que você já tem, dá a menor perda de treino.
  Here: old, depois link.
:::

Repare no que deixou a cópia inútil: tudo o que ela sabe dizer, o old já diz. **Uma candidata só consegue ajudar pela parte dela que as features escolhidas ainda não sabem construir.** Essa frase vira um algoritmo bem mais rápido, lá embaixo, em “Ainda com fôlego?”.

A busca gulosa não faz mágica. Ela se compromete com cada escolha e nunca volta atrás, então não promete achar o melhor conjunto.

## Um preço que desliga features

A seleção gulosa decide uma feature de cada vez. A terceira família muda a pergunta, de um jeito que um otimizador comum responde já com os zeros no lugar.

A contagem \(\|\mathbf w\|_0\) é chata porque não é convexa: \((1, 0)\) e \((0, 1)\) usam uma feature cada, e o meio do caminho entre eles usa duas. A lição 12a ensinou que é a convexidade que faz o método de descer a ladeira funcionar. Então troque a contagem pelo substituto convexo dela, o peso total em valor absoluto \(\|\mathbf w\|_1 = \sum_i |w_i|\), e cobre por ele: **minimize a perda de treino mais \(\lambda\) vezes o peso total em valor absoluto.** O número \(\lambda\) é o preço por unidade, o parâmetro de regularização da lição 13a, numa outra medida.

No laboratório abaixo, a perda de treino é **metade** da perda quadrática média (um costume que arruma a álgebra). Aqui está a tabela dele, um mundo novo e pequeno, com seis mensagens e três features sem nome:

| mensagem | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| rótulo \(y\) | 1 | 1 | 1 | −1 | −1 | −1 |
| feature 1 | 1 | 1 | 0 | 0 | −1 | 0 |
| feature 2 | 2 | 0 | 1 | −1 | 0 | −2 |
| feature 3 | 0 | 1 | 1 | 0 | 0 | −1 |

[[lab-price]]

Você viu a feature 2 *crescendo* no começo? As três features dividem o serviço, então, quando o preço aperta as features 1 e 3, parte da fatia delas passa para a feature 2, até chegar a vez dela.

::: talk
**ℓ1:** Um peso me custa o mesmo por unidade, seja grande ou minúsculo. Então é bom o minúsculo fazer por merecer, senão vai para zero.

**ℓ2:** Eu cobro o quadrado, então peso grande me apavora, mas peso pequeno sai quase de graça.

**ℓ1:** É com “quase de graça” que você acaba lendo vinte mil palavras.

**ℓ2:** E você joga coisa fora. Duas features que dizem a mesma coisa? Eu divido o peso entre elas e fico tranquila.

**ℓ1:** Eu posso ficar com uma só, que sai mais barato de ler.
:::

::: fold Um preço ou um orçamento? São dois lados da mesma moeda
Há dois jeitos de usar a norma \(\ell_1\): um orçamento duro \(k_1\) para o peso total em valor absoluto, ou um preço \(\lambda > 0\):

::: formula
\[ \part{hard}{\min_{\mathbf w} L_S(\mathbf w) \ \text{ subject to } \ \|\mathbf w\|_1 \le k_1} \qquad\qquad \part{soft}{\min_{\mathbf w} \big( L_S(\mathbf w) + \lambda\|\mathbf w\|_1 \big)} \]

```python
grid = [i / 100 for i in range(-200, 201)]
loss = lambda w: (w - 1) ** 2            # L_S, um peso só
lam = 0.5
priced = <<soft|min(grid, key=lambda w: loss(w) + lam * abs(w))>>
k1 = abs(priced)
budgeted = <<hard|min((w for w in grid if abs(w) <= k1), key=loss)>>
print(priced, budgeted)
```

```text
0.75 0.75
```

- soft: Ajuste pagando \(\lambda\) por cada unidade de peso que gastar.
  Here: o melhor peso é 0,75.
- hard: Ajuste o melhor que der gastando no máximo \(k_1\).
  Here: com \(k_1 = 0.75\), o mesmo 0,75.
- all: Dois jeitos de deixar o peso escasso. Se \(L_S\) é convexa, os dois são problemas convexos.
  Here: eles concordam.
:::

Problemas convexos desse tipo se resolvem com eficiência.

**Afirmação (um preço dá um orçamento).** Se \(\mathbf w_\lambda\) minimiza o problema com preço, então ele também resolve o problema com orçamento, com \(k_1 = \|\mathbf w_\lambda\|_1\).

*Prova.* Pegue um \(\mathbf w\) qualquer com \(\|\mathbf w\|_1 \le k_1\). Como \(\mathbf w_\lambda\) ganha o problema com preço, \(L_S(\mathbf w) + \lambda\|\mathbf w\|_1 \ge L_S(\mathbf w_\lambda) + \lambda k_1\). Rearranjando, \(L_S(\mathbf w) \ge L_S(\mathbf w_\lambda) + \lambda(k_1 - \|\mathbf w\|_1) \ge L_S(\mathbf w_\lambda)\), porque nem \(\lambda\) nem \(k_1 - \|\mathbf w\|_1\) são negativos. E o próprio \(\mathbf w_\lambda\) respeita o orçamento. \(\blacksquare\)

A outra direção, a de que, para perdas convexas, todo orçamento corresponde a algum preço \(\lambda \ge 0\) (0 quando o orçamento é grande demais para importar), também é verdade, mas a prova pede dualidade de Lagrange, que este curso não desenvolve. Então pense em orçamentos e calcule com preços.
:::

### Por que os zeros são exatos

Pegue o menor caso: um peso só. Chame de \(x\) o lugar onde o peso ficaria se não custasse nada. A perda de treino é uma parábola com o fundo ali, e ela puxa \(w\) na direção de \(x\), cada vez mais fraco conforme \(w\) chega perto. O preço empurra \(w\) para 0 com uma força \(\lambda\) que nunca enfraquece. Perto de zero, o puxão é de cerca de \(|x|\). Então, se \(|x| \le \lambda\), o empurrão ganha o caminho todo, e \(w\) para exatamente em 0.

Com o preço quadrático \(\lambda w^2\), o empurrão é \(2\lambda w\). Ele vai sumindo conforme \(w\) encolhe, então nunca ganha o último passo.

[[diagram:soft-threshold]]

E se o puxão for o mais forte? Aí \(w\) anda parte do caminho e para a \(\lambda\) de \(x\). Os dois casos cabem numa frase: **encolha \(x\) em direção a zero em \(\lambda\) e, se isso fosse atravessar o zero, pare no zero.** Isso se chama **limiarização suave** (*soft thresholding*).

::: fold O enunciado exato, lido passo a passo, e a prova em três casos
**Proposição (limiarização suave).** Para \(x \in \mathbb R\) e \(\lambda > 0\), o objetivo \(\tfrac12 w^2 - xw + \lambda |w|\) (a parábola, a menos de uma constante, mais o preço) tem um único minimizador:

::: formula
\[ \operatorname*{argmin}_{w \in \mathbb R} \left( \tfrac12 w^2 - xw + \lambda|w| \right) = \part{sign}{\operatorname{sign}(x)} \,\part{clip}{\big[\, \part{shrink}{|x| - \lambda} \,\big]_+} \]

```python
def soft(x, lam):
    sign = <<sign|(x > 0) - (x < 0)>>
    size = <<clip|max(<<shrink|abs(x) - lam>>, 0.0)>>
    return sign * size + 0.0

for x in (-0.9, -0.2, 0.1, 0.25, 0.6):
    print(x, round(soft(x, 0.25), 3))
```

```text
-0.9 -0.65
-0.2 0.0
0.1 0.0
0.25 0.0
0.6 0.35
```

- shrink: Pegue o tamanho da evidência e subtraia o preço.
  Here: \(0.6 - 0.25 = 0.35\).
- clip: \([a]_+\) quer dizer \(\max\{a, 0\}\): se ficou abaixo de zero, diga zero.
  Here: para 0,1, \(-0.15\) vira 0.
- sign: Devolva o sinal de \(x\): \(+1\), \(-1\) ou 0.
  Here: \(-0.9\) vira \(-0.65\).
- all: Encolha \(x\) em direção a zero em \(\lambda\) e, se isso fosse atravessar o zero, pare no zero. Isso é a **limiarização suave**.
  Here: cinco entradas, três zeros.
:::

*Prova.* Escreva \(f(w) = \tfrac12 w^2 - xw + \lambda|w|\) e note que \(f(0) = 0\).

*Caso \(|x| \le \lambda\).* Para \(w > 0\), \(f(w) = \tfrac12 w^2 + (\lambda - x)w\): o primeiro termo é positivo e o segundo não é negativo. Para \(w < 0\), \(f(w) = \tfrac12 w^2 + (\lambda + x)|w| > 0\) também, já que \(\lambda + x \ge 0\). Então \(w = 0\) é o único minimizador, o que bate com \([|x| - \lambda]_+ = 0\).

*Caso \(x > \lambda\).* Para \(w < 0\), a mesma conta dá \(f(w) > 0 = f(0)\). Para \(w \ge 0\), \(f(w) = \tfrac12 w^2 - (x - \lambda)w = \tfrac12\big(w - (x - \lambda)\big)^2 - \tfrac12(x - \lambda)^2\), mínimo exatamente em \(w = x - \lambda > 0\), onde é negativo. Então o único minimizador é \(x - \lambda = \operatorname{sign}(x)(|x| - \lambda)\).

*Caso \(x < -\lambda\).* Trocar \(w\) por \(-w\) e \(x\) por \(-x\) não muda \(f\), então o caso anterior dá o minimizador \(-(-x - \lambda) = x + \lambda = \operatorname{sign}(x)(|x| - \lambda)\). \(\blacksquare\)

A força bruta numa grade concorda com a fórmula:

```python
def objective(w, x, lam):
    return 0.5 * w * w - x * w + lam * abs(w)

def soft(x, lam):
    sign = (x > 0) - (x < 0)
    return sign * max(abs(x) - lam, 0.0) + 0.0

grid = [i / 1000 for i in range(-2000, 2001)]
for x in (-0.9, -0.2, 0.1, 0.25, 0.6):
    w_grid = min(grid, key=lambda w: objective(w, x, 0.25))
    print(x, round(w_grid, 3), round(soft(x, 0.25), 3))
```

O programa imprime `-0.9 -0.65 -0.65`, `-0.2 0.0 0.0`, `0.1 0.0 0.0`, `0.25 0.0 0.0`, `0.6 0.35 0.35`.
:::

::: pencil
Uma palavra concorda com o rótulo em 11 de 20 mensagens e discorda em 9. Os valores dela são \(\pm1\), então, sem preço, o melhor peso seria \(x = (11 - 9)/20 = 0.1\). O preço é \(\lambda = 0.15\). Que peso o preço \(\ell_1\) dá a essa palavra? E o preço quadrático \(\lambda w^2\), em que a resposta é \(x/(1 + 2\lambda)\)?

:::: answer Confira
\(\ell_1\): \(0.1 < 0.15\), então exatamente **0**, e a palavra sumiu. Preço quadrático: \(0.1/1.3 \approx\) **0,077**. É pequeno, mas continua ali, e continua sendo lido em toda mensagem.
::::
:::

Multiplique isso por milhares de palavras raras, cada uma com uma correlaçãozinha de acaso, como as 2.637 palavras só de spam do começo. O preço quadrático fica com todas, um pouquinho. O preço \(\ell_1\) joga fora as que não se pagam.

A regressão linear com perda quadrática e preço \(\ell_1\) tem nome, o **LASSO**, e foi com ele que você brincou lá em cima. Sob suposições adequadas sobre os dados e sobre \(\lambda\), sabe-se que o LASSO acha o conjunto esparso certo de features (não vamos provar isso aqui).

::: fold O LASSO de uma feature, e o preço quadrático ao lado
Pegue uma feature \(x_1, \dots, x_m\), rótulos \(y_1, \dots, y_m\), metade da perda quadrática, e ponha a feature numa escala em que \(\frac1m\sum_i x_i^2 = 1\). Desenvolvendo, \(\frac1{2m}\sum_i (x_i w - y_i)^2 = \tfrac12 w^2 - \tfrac1m\langle \mathbf x, \mathbf y\rangle w + \tfrac1{2m}\sum_i y_i^2\), e o último termo não depende de \(w\). Então, com o preço \(\ell_1\), isso é limiarização suave com \(\langle \mathbf x, \mathbf y\rangle/m\) no lugar de \(x\): a evidência da feature. Com o preço \(\lambda w^2\), iguale a zero a derivada \(\frac1m\sum_i x_i(x_i w - y_i) + 2\lambda w\):

::: formula
\[ \part{one}{w_{\ell_1}} = \part{sign}{\operatorname{sign}(\langle \mathbf x, \mathbf y \rangle)}\Big[\part{ev}{\tfrac{|\langle \mathbf x, \mathbf y \rangle|}{m}} - \lambda\Big]_+ \qquad \part{two}{w_{\ell_2}} = \frac{\part{ev}{\langle \mathbf x, \mathbf y \rangle/m}}{\part{denom}{\|\mathbf x\|^2/m + 2\lambda}} \]

```python
x = [1, -1] * 10
y = [-t for t in x[:9]] + x[9:]     # concorda em 11, discorda em 9
m, lam = len(x), 0.15
xy = sum(p * q for p, q in zip(x, y))
xx = sum(p * p for p in x)
ev = <<ev|abs(xy) / m>>
sign = <<sign|1 if xy > 0 else -1>>
w_l1 = <<one|sign * max(ev - lam, 0.0)>>
denom = <<denom|xx / m + 2 * lam>>
w_l2 = <<two|(xy / m) / denom>>
print(xx / m, xy / m, w_l1, round(w_l2, 4))
```

```text
1.0 0.1 0.0 0.0769
```

- ev: A média de feature vezes rótulo: a evidência da feature. Com os dados centrados e na mesma escala, é a correlação dela com o rótulo.
  Here: 0,1.
- sign: A direção dessa evidência.
  Here: positiva.
- one: Limiarização suave da evidência em \(\lambda\).
  Here: \(0.1 - 0.15 < 0\), então 0.
- denom: Com o preço quadrático, você divide em vez de subtrair.
  Here: \(1 + 2 \cdot 0.15 = 1.3\).
- two: Um encolhimento por um fator constante, que nunca chega a zero.
  Here: 0,077.
- all: Com o preço \(\ell_1\), uma feature com evidência de no máximo \(\lambda\) recebe exatamente 0. Com o preço quadrático, toda feature com alguma evidência fica com algum peso.
  Here: 0 contra 0,077.
:::
:::

::: fold O LASSO, resolvido uma coordenada de cada vez
::: formula
\[ \operatorname*{argmin}_{\mathbf w \in \mathbb R^d} \Big( \part{fit}{\frac{1}{2m}\|X\mathbf w - \mathbf y\|^2} + \part{price}{\lambda\|\mathbf w\|_1} \Big) \]

```python
y = [1, 1, 1, -1, -1, -1]
X = [[1, 1, 0, 0, -1, 0], [2, 0, 1, -1, 0, -2],
     [0, 1, 1, 0, 0, -1]]

def objective(w, lam):
    pred = [sum(wj * X[j][i] for j, wj in enumerate(w))
            for i in range(6)]
    fit = <<fit|sum((p - t) ** 2 for p, t in zip(pred, y)) / 12>>
    return fit + <<price|lam * sum(abs(wj) for wj in w)>>

print(round(objective([0, 0.24, 0], 0.6), 4),
      round(objective([0.1, 0.24, 0], 0.6), 4))
```

```text
0.452 0.4725
```

- fit: Metade da perda quadrática média das previsões \(X\mathbf w\) nas \(m\) mensagens.
  Here: seis mensagens, então divida por 12.
- price: \(\lambda\) por cada unidade de peso em valor absoluto.
  Here: \(\lambda = 0.6\).
- all: Mínimos quadrados mais um preço no peso, para que as features que não valem o preço fiquem com peso zero.
  Here: trazer um pouco da feature 1 de volta custa mais do que economiza.
:::

A resposta de uma dimensão sugere um algoritmo, o mais simples de vários: a **descida por coordenadas**. Congele todos os pesos menos \(w_j\) e resolva para ele exatamente. Seja \(\mathbf r_j = \mathbf y - \sum_{i \ne j} w_i X_i\) o que as outras features deixam sem explicar. Como função só de \(w_j\), o objetivo é \(\tfrac12 z_j w_j^2 - c_j w_j + \lambda|w_j| + \text{const}\), com \(z_j = \|X_j\|^2/m\) e \(c_j = \langle X_j, \mathbf r_j\rangle/m\). Ponha \(z_j\) em evidência: é o objetivo da limiarização suave com evidência \(c_j/z_j\) e preço \(\lambda/z_j\). Escrevendo \(\operatorname{soft}(x, \lambda)\) para a resposta da limiarização suave, o melhor \(w_j\) é \(\operatorname{soft}(c_j/z_j, \lambda/z_j) = \operatorname{soft}(c_j, \lambda)/z_j\), já que encolher os dois números pelo mesmo fator positivo encolhe a resposta por ele também.

::: formula
\[ \part{new}{w_j} \leftarrow \frac{\part{soft}{\operatorname{soft}\big(\part{corr}{\langle X_j, \mathbf r_j \rangle/m}, \ \lambda\big)}}{\part{size}{\|X_j\|^2/m}} \]

```python
def dot(a, b): return sum(p * q for p, q in zip(a, b))
def soft(x, lam):
    return ((x > 0) - (x < 0)) * max(abs(x) - lam, 0.0)

y = [1, 1, 1, -1, -1, -1]
X = [[1, 1, 0, 0, -1, 0], [2, 0, 1, -1, 0, -2],
     [0, 1, 1, 0, 0, -1]]
m = len(y)
for lam in (0.01, 0.3, 0.6):
    w = [0.0] * len(X)
    for sweep in range(200):
        for j, Xj in enumerate(X):
            r = [yi - sum(w[k] * X[k][i] for k in range(len(X))
                          if k != j) for i, yi in enumerate(y)]
            corr = <<corr|dot(Xj, r) / m>>
            size = <<size|dot(Xj, Xj) / m>>
            w[j] = <<new|<<soft|soft(corr, lam)>> / size>>
    print(lam, [round(wj, 3) + 0.0 for wj in w])
```

```text
0.01 [0.607, 0.342, 0.436]
0.3 [0.138, 0.392, 0.0]
0.6 [0.0, 0.24, 0.0]
```

- corr: Como esta feature se alinha com o que as outras não explicaram.
  Here: recalculado antes de cada atualização.
- soft: Encolha pelo preço, parando no zero.
  Here: com \(\lambda = 0.6\), as features 1 e 3 param no zero.
- size: O tamanho dos valores da feature.
  Here: \(10/6\) na feature 2.
- new: Divida, e esse é o melhor peso desta coordenada.
  Here: 0,24 na feature 2 com \(\lambda = 0.6\).
- all: Faça cada peso igual à correlação da feature dele com o que ainda não foi explicado, encolhida pelo preço e depois reescalada. Passe por todas as features até nada mudar.
  Here: três preços: três, duas e uma feature.
:::

Cada atualização baixa o objetivo convexo ou deixa como está, e as passadas convergem para um minimizador (isso a gente aceita sem demonstrar).

```
LassoCD(X, y, λ, sweeps):
  w ← 0 in R^d; r ← y           (r = y − Xw o tempo todo)
  for s = 1..sweeps:
    for j = 1..d:
      r ← r + w_j X_j                (tira a feature j)
      w_j ← soft(⟨X_j, r⟩/m, λ) / (‖X_j‖²/m)
      r ← r − w_j X_j
  return w
```

Manter o resíduo \(\mathbf r\) em dia faz cada atualização custar \(O(m)\), então uma passada custa tempo \(O(dm)\). O espaço é \(O(dm)\) para os dados e \(O(d + m)\) além disso. (O programa lá de cima recalcula o resíduo do zero, o que é mais lento e mais fácil de ler.)

Um peso total pequeno paga uma segunda vez: ele controla diretamente o erro de estimação, o que uma lição mais adiante deixa exato.
:::

## Boas features, para qual aprendiz?

Até aqui a pergunta foi que features guardar. A terceira reclamação pergunta outra coisa: em que *formato*?

::: guess
Você quer prever um número \(y\) com uma **reta** e pode ficar com uma feature só. A primeira, \(x_1\), é sorteada por igual em \([-1, 1]\), e \(y = x_1^2\) exatamente. A segunda é \(x_2 = y + z\), com um ruído pequeno \(z\) sorteado por igual em \([-0.01, 0.01]\). Qual delas?

- x₁, que contém a resposta exata: Ela contém mesmo. Mas uma reta consegue tirar a resposta de lá?
+ x₂, a cópia com ruído: Isso, com ruído e tudo.
- Tanto faz: Desenhe primeiro \(y\) contra \(x_1\). Que formato sai?
---
Em \(x_1\), \(y\) desenha uma parábola. Ela é simétrica, então a melhor reta por ela é plana, com perda quadrática média de 0,0888. Em \(x_2\), a reta é quase perfeita: 0,000033. Um aprendiz capaz de ajustar parábolas escolheria o contrário, sem erro nenhum.

**O quanto uma feature é boa depende de quem vai usar.**
:::

::: fold Os dois números, em 100.000 sorteios
```python
import random
from statistics import linear_regression, fmean

rng = random.Random(0)
x1 = [rng.uniform(-1, 1) for _ in range(100_000)]
y = [a * a for a in x1]
x2 = [b + rng.uniform(-0.01, 0.01) for b in y]

def best_line_risk(v, y):
    a, b = linear_regression(v, y)
    return fmean((a * vi + b - yi) ** 2 for vi, yi in zip(v, y))

print(round(best_line_risk(x1, y), 4))
print(round(best_line_risk(x2, y), 6))
```

O programa imprime `0.0888` e `3.3e-05`. O primeiro é a variância de \(x_1^2\), \(1/5 - 1/9 = 4/45 \approx 0.0889\), e o segundo é quase exatamente a variância do ruído, \(0.02^2/12 \approx 3.3 \times 10^{-5}\). O No-Free-Lunch da lição 5 tem uma versão aqui: não existe seletor nem construtor de features que seja o melhor para todo problema e todo aprendiz. Cada método funciona por causa de alguma suposição.
:::

Ou seja, escolher as features já é uma aposta sobre o e-mail, feita antes de qualquer aprendizado começar. Os quatro bits da lição 1 já eram uma escolha de features. A lição 16 apostou num embedding \(\psi\), e a lição 20 deixou uma rede aprender o dela.

As unidades também fazem parte da aposta. A regressão ridge gosta de vetores de pesos curtos, e uma feature medida em unidades minúsculas precisa de um peso enorme para fazer diferença, e a ridge não paga. No bloco abaixo, uma feature que *é* o rótulo, escrita em unidades de 0,0001, quase não recebe peso, e a ridge se apoia numa ruidosa: risco verdadeiro de 0,1. Divida cada feature pelo maior valor dela, e o mesmo aprendiz, com o mesmo \(\lambda\), tem risco verdadeiro de cerca de \(10^{-5}\). Pôr as features em escalas comparáveis assim é a **normalização**.

::: fold A ridge e as unidades, calculadas: de 0,1 para 0,00001
Sorteie o rótulo \(y\) como uma moeda honesta \(\pm1\), e outra, independente, \(\alpha\). A feature 1 é \(x_1 = y + 0.5\alpha\): o sinal certo, com ruído. A feature 2 é \(x_2 = 0.0001\,y\): o próprio rótulo em unidades minúsculas. O preditor perfeito é \(\mathbf w^\star = (0, 10{,}000)\), com risco verdadeiro 0 e comprimento ao quadrado \(10^8\).

A regressão ridge como a lição 13a escreveu, com meia perda quadrática:

::: formula
\[ \operatorname*{argmin}_{\mathbf w} \Big( \part{price}{\lambda\|\mathbf w\|^2} + \part{fit}{\frac1m \sum_{i=1}^m \tfrac12\left(\langle \mathbf w, \mathbf x_i \rangle - y_i\right)^2} \Big) \]

```python
from itertools import product

pts = [(y + 0.5 * a, 1e-4 * y, y)
       for y, a in product([-1, 1], [-1, 1])]

def ridge_objective(w1, w2, lam):
    fit = <<fit|sum((w1 * u + w2 * v - y) ** 2 / 2
                    for u, v, y in pts) / len(pts)>>
    return fit + <<price|lam * (w1 ** 2 + w2 ** 2)>>

lam = 1e-3
print(ridge_objective(0, 1e4, lam), ridge_objective(1, 0, lam))
```

```text
100000.0 0.126
```

- fit: A meia perda quadrática média, aqui nas quatro mensagens igualmente prováveis.
  Here: 0 para \((0, 10^4)\), e 0,125 para \((1, 0)\), que sempre erra por \(0.5\).
- price: \(\lambda\) vezes o comprimento ao quadrado dos pesos.
  Here: \(\lambda \cdot 10^8\) contra \(\lambda \cdot 1\).
- all: Escolha os pesos com o menor ajuste mais preço. O minimizador resolve \((2\lambda m I + A)\mathbf w = \mathbf b\), com \(A = \sum_i \mathbf x_i \mathbf x_i^\top\) e \(\mathbf b = \sum_i y_i \mathbf x_i\).
  Here: o preditor perfeito custa 100.000, o desleixado, um oitavo.
:::

Então \((1, 0)\) ganha do preditor perfeito sempre que \(\lambda \cdot 10^8 > 0.125 + \lambda\), ou seja, sempre que \(\lambda > 0.125/(10^8 - 1) \approx 1.25 \times 10^{-9}\). A análise da lição 13b quer \(\lambda\) pelo menos \(2\beta/m\), da ordem de \(1/m\), então isso acontece a não ser que você tenha centenas de milhões de exemplos.

Agora divida cada feature pelo maior valor absoluto que ela assume. A feature 1 vira \((y + 0.5\alpha)/1.5\) e a feature 2 vira \(y\). O preditor perfeito é \((0, 1)\), de comprimento ao quadrado 1. Aqui está a resposta de verdade da ridge antes e depois, na distribuição de quatro pontos (o limite de uma sequência de treino comprida, em que o sistema fica \((A/m + 2\lambda I)\mathbf w = \mathbf b/m\), com \(A/m\) e \(\mathbf b/m\) trocados pelas esperanças deles):

```python
from itertools import product

def ridge_and_risk(scale1, scale2, lam):
    pts = [((y + 0.5 * a) / scale1, 1e-4 * y / scale2, y)
           for y, a in product([-1, 1], [-1, 1])]
    E = lambda f: sum(f(*p) for p in pts) / len(pts)
    c11, c12 = E(lambda u, v, y: u * u), E(lambda u, v, y: u * v)
    c22 = E(lambda u, v, y: v * v)
    b1, b2 = E(lambda u, v, y: u * y), E(lambda u, v, y: v * y)
    a, d = c11 + 2 * lam, c22 + 2 * lam
    w1 = (d * b1 - c12 * b2) / (a * d - c12 * c12)
    w2 = (a * b2 - c12 * b1) / (a * d - c12 * c12)
    risk = E(lambda u, v, y: (w1 * u + w2 * v - y) ** 2 / 2)
    return round(w1, 4), round(w2, 4), f"{risk:.2g}"

print(ridge_and_risk(1, 1, 1e-3))
print(ridge_and_risk(1.5, 1e-4, 1e-3))
```

O programa imprime `(0.7987, 0.0101, '0.1')` e `(0.0117, 0.9902, '9.5e-06')`.

[[diagram:scales]]

Há um ganho do lado das garantias também. As cotas da lição 13b para a minimização da perda regularizada e a contagem de iterações do SGD da lição 14a crescem com \(\|\mathbf w^\star\|^2\) vezes o maior \(\|\mathbf x\|^2\) (a meia perda quadrática é \(\|\mathbf x\|^2\)-suave). Normalizar leva \(\|\mathbf w^\star\|^2\) de \(10^8\) para 1, enquanto o maior \(\|\mathbf x\|\) fica mais ou menos igual (1,5 antes, 1,4 depois). Então as duas garantias encolhem por um fator da ordem de cem milhões.
:::

Dividir pelo maior valor tem um porém, e o seu e-mail tem esse porém. Aqui estão seis tamanhos de mensagem em bytes: 120, 450, 800, 2.300, 5.100 e um de 900.000, com anexo. Veja o que esse último faz com os outros.

[[diagram:transforms]]

Esprema todos entre o menor e o maior, e os cinco tamanhos comuns, que diferem por um fator de quarenta, caem todos perto de 0. Outras transformações mantêm os cinco separados, como o **truncamento** (*clipping*: tudo o que passa de um limiar vira o limiar) e o **logaritmo** (razões iguais viram passos iguais). Num filtro com pesos fixos em ±1, como o lá de baixo, mais rótulos não curariam isso. Não é o erro de estimação da lição 5, e sim o que a classe consegue expressar, o **erro de aproximação**, e mudar o formato de uma feature pode mudar esse erro.

::: fold Truncar: uma linha que leva o risco de 0,96 a 0
Seja \(y\) uma moeda honesta \(\pm1\). Com probabilidade \(1 - 1/a\), a feature é \(x = y\). Com probabilidade \(1/a\), para um \(a\) grande, é \(x = ay\): um valor normal, menos quando aparece um anexo. Um peso \(w\), perda quadrática.

::: formula
\[ \part{risk}{L_{\mathcal D}(w)} = \part{usual}{\left(1 - \tfrac1a\right)(w - 1)^2} + \part{rare}{\tfrac1a (aw - 1)^2} \]

```python
def risk(w, a):
    usual = <<usual|(1 - 1 / a) * (w - 1) ** 2>>
    rare = <<rare|(1 / a) * (a * w - 1) ** 2>>
    return <<risk|usual + rare>>

for a in (2, 10, 100):
    w_star = (2 * a - 1) / (a * a + a - 1)
    grid = min((i / 10000 for i in range(-20000, 20001)),
               key=lambda w: risk(w, a))
    print(a, round(w_star, 4), round(grid, 4),
          round(risk(w_star, a), 4))
clip = lambda x: (1 if x > 0 else -1) * min(1, abs(x))
print(clip(100), clip(-100), clip(1), clip(-1))
```

```text
2 0.6 0.6 0.1
10 0.1743 0.1743 0.6688
100 0.0197 0.0197 0.9608
1 -1 1 -1
```

- usual: O caso comum, em que o desvio é \(wy - y\), e \(y^2 = 1\). Ele quer \(w = 1\).
  Here: quase todo o e-mail.
- rare: O caso raro, em que o desvio é \(awy - y\). Ele quer \(w = 1/a\).
  Here: uma mensagem em cada \(a\).
- risk: O risco verdadeiro, a perda esperada numa mensagem nova.
  Here: os dois casos somados.
- all: Um cabo de guerra entre o caso comum e o raro gigante.
  Here: com \(a = 100\), o melhor peso cru é cerca de 0,02, e o risco dele, 0,96.
:::

Igualando a zero a derivada \(2(1 - \tfrac1a)(w - 1) + 2(aw - 1)\) e multiplicando por \(a/2\), sai \(w(a^2 + a - 1) = 2a - 1\), então \(w^\star = (2a - 1)/(a^2 + a - 1)\). Ele vai para 0 conforme \(a\) cresce, e o risco em \(w^\star\) vai para 1, o risco de responder sempre 0. Agora trunque: \(x \mapsto \operatorname{sign}(x)\min\{1, |x|\}\). Depois de truncar, \(x = y\) nos dois casos, \(w^\star = 1\), e o risco é 0.

Truncar também pode prejudicar. Se os valores enormes carregavam informação de verdade, cortar destrói essa informação. Toda transformação é uma aposta, boa ou ruim só para um aprendiz e um problema em particular.
:::

::: romanesco
Uma transformação cujas constantes você calcula com as mensagens de treino (uma média, um maior valor) olhou os dados, então faz parte do aprendiz. Fixe as constantes antes de olhar, e ela é simplesmente parte da classe. Isso vai importar já, já.
:::

## Uma promessa para quem lê pouco

De volta ao bug. Um filtro que vai bem nos seus 2.000 rótulos não basta, porque o filtro do começo também ia bem. Você precisa de um **certificado**: uma cota para o risco verdadeiro que vale com alta probabilidade.

O quanto 2.000 rótulos conseguem enganar você? A resposta da lição 4 é que depende de quantos filtros você tinha para escolher. Então conte. São 20.002 features (as palavras, o tamanho, o volume do remetente). De quantos jeitos dá para escolher as que um filtro lê?

| features usadas | jeitos de escolher | folga |
|---|---|---|
| 1 | 20.002 | 0,070 |
| 2 | 200 milhões | 0,090 |
| 3 | 1,3 trilhão | 0,105 |
| 4 | 6,7 quatrilhões | 0,118 |
| 5 | 27 quintilhões | 0,129 |
| todas as 20.002 | só 1 | 3,7 |

A **folga**, como na lição 11, é o quanto o erro de treino pode ficar abaixo do risco verdadeiro, a não ser num sorteio azarado de rótulos. Os jeitos de escolher explodem, e a folga mal se mexe, porque **você só paga o logaritmo do número de filtros que podia ter escolhido.**

Por que a última linha, com um só jeito de escolher, é a que mais custa? Porque escolher não é a única decisão. Cada feature que um filtro lê também recebe um de quatro formatos (crua, intervalo unitário, logaritmo, truncada) e um sinal, \(+1\) ou \(-1\), e o filtro recebe um corte: diz spam quando a soma com sinal passa dele. Com \(k\) features, há \(20k + 1\) cortes para testar. Então o número de filtros é jeitos de escolher \(\times\ 4^k \times 2^k \times (20k + 1)\), e, com \(k = 20{,}002\), esses fatores sozinhos já são astronômicos.

Agora com os seus números. Um filtro lê 4 features e erra 6% dos seus 2.000 rótulos. A folga dele é 0,118, então dá para prometer um risco verdadeiro de no máximo \(0.06 + 0.118 = 0.178\). Uma promessa dessas é um **certificado**. Por escrito, com \(N_k\) para o número de filtros de \(k\) features e \(\delta = 0.05\) para a chance de azar que você aceita:

::: formula
\[ \part{true}{L_{\mathcal D}(h)} \ \le \ \part{train}{L_S(h)} + \part{root}{\sqrt{\frac{\part{log}{\log\left(2 \cdot 2^k N_k/\delta\right)}}{\part{two}{2m}}}} \]

```python
from math import comb, log, sqrt

d, m, delta, k = 20_002, 2_000, 0.05, 4
N = comb(d, k) * 4 ** k * 2 ** k * (20 * k + 1)
cost = <<log|log(2 * 2 ** k * N / delta)>>
margin = <<root|sqrt(cost / <<two|(2 * m)>>)>>
train = <<train|0.06>>
print(round(cost, 1), round(margin, 4), round(<<true|train + margin>>, 4))
```

```text
55.6 0.1179 0.1779
```

- log: O preço da escolha e da confiança, num logaritmo só. O \(2^k\) reparte o seu \(\delta\), para você poder testar vários tamanhos \(k\).
  Here: cerca de 55,6 para quatro features.
- two: Duas vezes o número de rótulos.
  Here: 4.000.
- root: A folga: o máximo que o erro de treino pode ficar abaixo do risco verdadeiro, para qualquer filtro da contagem.
  Here: 0,118.
- train: A fração de erros do filtro nos seus \(m\) rótulos.
  Here: digamos 6%.
- true: A chance de ele rotular errado a próxima mensagem. O \(\le\) vale com probabilidade de pelo menos \(1 - \delta\) sobre os \(m\) rótulos, para todo tamanho e todo filtro de uma vez.
  Here: no máximo 0,178.
- all: O risco verdadeiro de um filtro é no máximo o erro de treino dele mais uma folga que cresce com o logaritmo do número de filtros que você podia ter escolhido.
  Here: \(0.06 + 0.118\).
:::

Ou seja, **a folga cobra o preço cheio por cada feature que você usa, e só um logaritmo pelo número das que você tem.** Com todas as 20.002 em jogo, ela é 3,7, mais do que qualquer risco pode ser: aí essa cota não certifica coisa nenhuma. É o bug do começo, medido.

Repare no que a cota não pergunta: *como* você escolheu. Método de filtro, busca gulosa, LASSO ou ficar olhando a tabela até alguma coisa saltar, o certificado continua valendo, porque a sua lista de candidatos, a classe inteira, foi fixada antes de alguém ver uma nota. O que ela pede é exatamente isso: o cardápio de features, transformações e limiares não pode mudar depois de olhar.

::: fold A classe contada, a cota por extenso e todas as folgas
Um filtro da classe \(\mathcal H_k\) escolhe \(k\) das \(d\) features, um formato e um sinal para cada uma, e um limiar \(\theta\) entre \(-k, -k + 0.1, \dots, k\). Então \(|\mathcal H_k| \le \binom dk \cdot 4^k \cdot 2^k \cdot (20k + 1)\), o \(N_k\) lá de cima. Cada feature escolhida recebe uma de quatro transformações com constantes fixadas de antemão: crua; intervalo unitário na faixa fixa \([0, 10^7]\); logaritmo, \(\log_{10}(1 + \min\{f, 10^7\})/7\); ou truncamento, \(\min\{1, f/1000\}\). (Uma palavra 0/1 é usada como está, o que só deixa a contagem generosa.)

Para um filtro fixo, a desigualdade de Hoeffding diz que \(L_{\mathcal D}(h) - L_S(h) > \varepsilon\) tem probabilidade pequena quando \(S \sim \mathcal D^m\), ou seja, quando \(S\) são \(m\) mensagens sorteadas independentemente de \(\mathcal D\). A cota da união em \(\mathcal H_k\), com a fatia \(\delta_k = \delta/2^k\), dá a desigualdade acima para todo o \(\mathcal H_k\) de uma vez, falhando com probabilidade no máximo \(\delta_k\). As fatias somam no máximo \(\delta\), então, com probabilidade de pelo menos \(1 - \delta\), ela vale para todo \(k\) e todo \(h \in \mathcal H_k\) simultaneamente. Aqui \(L\) é a perda 0-1 e \(\log\) o logaritmo natural.

```python
from math import comb, log, sqrt

d, m, delta = 20_002, 2_000, 0.05

def log_H(k):
    subsets, transforms = comb(d, k), 4 ** k
    signs, thresholds = 2 ** k, 20 * k + 1
    return log(subsets * transforms * signs * thresholds)

def gap(k):
    log_two_over_delta_k = log(2 / delta) + k * log(2)
    return sqrt((log_H(k) + log_two_over_delta_k) / (2 * m))

for k in (1, 2, 3, 4, 5, d):
    print(k, round(log_H(k), 1), round(gap(k), 4))
```

O programa imprime `1 15.0 0.0697`, `2 27.0 0.0895`, `3 38.3 0.1049`, `4 49.1 0.1179`, `5 59.7 0.1293` e `20002 41605.9 3.724`.
:::

## Conserte o bug

Agora o e-mail de verdade: 20.000 palavras, o tamanho em bytes, o volume do remetente e 2.000 mensagens rotuladas por semana. Os spammers andam copiando a cara das newsletters honestas, e algumas palavras andam sempre juntas. Toda semana, seis palavras aparecem na sua mesa com as notas do filtro. Escolha até cinco features e um formato para cada número.

**A meta: um certificado de no máximo 0,19, três semanas seguidas.** Você tem três ajustes por semana, e eles não custam folga a mais, porque ela já cobre todo filtro que dá para montar aqui. Um filtro que por acaso vai bem em mensagens novas, mas tem certificado acima de 0,19, não vai para produção.

[[lab-act2]]

## O que você tem agora

::: recap
- Uma feature é uma medida, e escolher como apresentar uma mensagem é conhecimento prévio. O quanto uma feature é boa depende do aprendiz que vai usar.
- Dar nota a uma feature de cada vez (um **método de filtro**, ordenando por \(|\rho|\)) sai barato, e é cego para features que só funcionam juntas ou que se repetem.
- A **seleção gulosa para a frente** julga cada candidata ao lado do que já foi escolhido. Um **preço \(\ell_1\)** desliga os pesos fracos exatamente; um preço quadrático só encolhe.
- Unidades e outliers decidem o que um aprendiz consegue pagar: ponha na mesma escala, trunque ou tire o logaritmo, com constantes fixadas de antemão.
- Com poucas features, a folga da classe finita é pequena, mais ou menos \(\sqrt{k \log d / m}\), então um filtro de \(k\) features dá para certificar com 2.000 rótulos.
:::

O seu filtro agora lê uma palavra de prêmio, “unsubscribe” e um tamanho em escala log. De três a cinco features, em vez de vinte mil.

E olhe quem está lá dentro. “Unsubscribe” quase não pontua sozinha, já que os spammers colam essa palavra tanto quanto as newsletters, e mesmo assim nenhum filtro certifica sem ela. Em cada semana, as duas palavras de prêmio têm exatamente a mesma nota porque andam sempre juntas, então a segunda é peso morto. Por isso as três features de melhor nota falham, mesmo com o tamanho em logaritmo: elas certificam entre 0,30 e 0,33. E não é só a cota sendo rigorosa: em 20.000 mensagens novas, elas erram cerca de uma em cada cinco, e o seu filtro, cerca de uma em cada vinte. A seleção gulosa teria achado o caminho, porque ela pega o tamanho, depois “unsubscribe”, depois uma palavra de prêmio.

Então ordenar pela nota às vezes basta? Pode bastar, quando as features ordenadas não se repetem e nada vital se esconde atrás de uma nota baixa, mas este e-mail quebrou as duas coisas.

## O próximo bug

Uma colega da equipe de pesquisa lê o seu certificado e torce o nariz. “Você contou todo filtro que *podia* ter montado. No e-mail que você tem de verdade, a maioria se comporta igualzinho. A sua cota paga por uma riqueza que os dados nunca mostram.”

Ela tem razão, e o problema é mais velho que esta lição. Toda garantia até aqui mediu a riqueza de uma classe antes de ver qualquer dado (o tamanho dela na lição 2, a dimensão VC na lição 6a, o comprimento de descrição na lição 7b), como um pior caso sobre todo e-mail que possa existir. **Dá para medir a riqueza nos próprios dados que você tem na mão?** É o que vem agora.

## Ainda com fôlego?

::: cauliflower
Tudo daqui para baixo pode esperar, porque o bug está consertado. São a versão mais rápida da busca gulosa, os outros jeitos de procurar, a caixa de ferramentas inteira e as features que os dados montam sozinhos.
:::

### Pontue só o que é novo

A busca gulosa reajusta o filtro uma vez para cada candidata, em toda rodada. Na perda quadrática, não precisa. Lembre que uma candidata só ajuda pela parte nova dela, e acontece que dá para pontuar essa parte direto, sem reajustar nada.

Pegue o mundo de seis mensagens do laboratório do preço. Na rodada 1, cada coluna sozinha é mais bem ajustada pelo peso \(\langle X_j, \mathbf y\rangle/\|X_j\|^2\), e as perdas quadráticas totais são 3,0; 2,4 e 3,0, partindo de \(\|\mathbf y\|^2 = 6\). Então a feature 2 entra primeiro.

```python
def dot(a, b): return sum(p * q for p, q in zip(a, b))

y = [1, 1, 1, -1, -1, -1]
X = {1: [1, 1, 0, 0, -1, 0],
     2: [2, 0, 1, -1, 0, -2],
     3: [0, 1, 1, 0, 0, -1]}
for j, Xj in X.items():
    w = dot(Xj, y) / dot(Xj, Xj)
    r = [w * p - q for p, q in zip(Xj, y)]
    print(j, round(w, 4), round(dot(r, r), 4))
```

O programa imprime `1 1.0 3.0`, `2 0.6 2.4`, `3 1.0 3.0`. Os custos de reajustar se acumulam: a rodada \(t\) resolve até \(d\) problemas de mínimos quadrados com \(t\) colunas, cada um cerca de \(O(mt^2 + t^3)\), então \(k\) rodadas custam cerca de \(O(dk^3m)\) quando \(k \le m\).

Agora a parte nova. Na rodada 2, o pedaço da feature 1 que a feature 2 já consegue construir é a sombra dela sobre a feature 2. O que sobra, em ângulo reto, é novo.

[[diagram:omp-projection]]

::: fold Orthogonal matching pursuit: a proposição, a prova, o pseudocódigo e o custo
Dois vetores são **ortogonais** quando o produto interno deles é 0. Uma lista é **ortonormal** quando cada vetor tem comprimento 1 e todo par é ortogonal; se as colunas de \(V\) são ortonormais, então \(V^\top V = I\). Uma **base ortonormal** das colunas escolhidas de \(X\) é uma lista dessas que consegue construir exatamente o que elas constroem. A **projeção** de \(\mathbf p\) sobre ela é \(VV^\top\mathbf p = \sum_a \langle \mathbf v_a, \mathbf p\rangle \mathbf v_a\), e a sobra \(\mathbf u = \mathbf p - VV^\top\mathbf p\) é ortogonal a toda coluna de \(V\), porque \(V^\top\mathbf u = V^\top\mathbf p - (V^\top V)V^\top\mathbf p = \mathbf 0\). É nessa linha que o \(V^\top V = I\) é usado, e o método inteiro se apoia nele.

No exemplo, \(\mathbf v_1 = X_2/\sqrt{10}\), e a parte nova da feature 1 é \(\mathbf u_1 = X_1 - \langle \mathbf v_1, X_1\rangle\mathbf v_1\).

O **orthogonal matching pursuit (OMP)** guarda uma base dessas, \(V_{t-1}\), das colunas escolhidas, com os melhores coeficientes \(\boldsymbol\theta_{t-1}\) nela, de modo que \(V_{t-1}\boldsymbol\theta_{t-1}\) é a melhor previsão que as features escolhidas conseguem fazer. Ele separa cada candidata em \(X_j = V_{t-1}V_{t-1}^\top X_j + \mathbf u_j\).

**Proposição (o OMP escolhe o que a busca gulosa escolhe).** Para toda candidata \(j\) com \(\mathbf u_j \ne \mathbf 0\),

::: formula
\[ \part{left}{\min_{\mathbf w \in \mathbb R^{t}} \big\| X_{I_{t-1} \cup \{j\}} \mathbf w - \mathbf y \big\|^2} = \part{now}{\big\| V_{t-1}\boldsymbol\theta_{t-1} - \mathbf y \big\|^2} - \frac{\part{align}{\langle \mathbf u_j, \mathbf y \rangle^2}}{\part{len}{\|\mathbf u_j\|^2}}, \]

```python
def dot(a, b): return sum(p * q for p, q in zip(a, b))
def comb(s, a, b): return [s * p + q for p, q in zip(a, b)]

y = [1, 1, 1, -1, -1, -1]
X2 = [2, 0, 1, -1, 0, -2]
X = {1: [1, 1, 0, 0, -1, 0], 3: [0, 1, 1, 0, 0, -1]}
V = [p / dot(X2, X2) ** 0.5 for p in X2]
r = comb(-dot(V, y), V, y)          # o que X2 deixa sobrar
for j, Xj in X.items():
    u = comb(-dot(V, Xj), V, Xj)    # a parte nova de Xj
    a, b, c = dot(X2, X2), dot(X2, Xj), dot(Xj, Xj)
    p, q, det = dot(X2, y), dot(Xj, y), a * c - b * b
    w2, wj = (c * p - b * q) / det, (a * q - b * p) / det
    e = comb(-1, y, comb(wj, Xj, [w2 * t for t in X2]))
    print(j, round(<<left|dot(e, e)>>, 4),
          round(<<now|dot(r, r)>> - <<align|dot(u, y) ** 2>> / <<len|dot(u, u)>>, 4))
```

```text
1 1.1538 1.1538
3 1.7143 1.7143
```

- left: A nota da busca gulosa para a candidata \(j\): a perda depois de reajustar.
  Here: calculada na força bruta, um sistema dois por dois.
- now: A perda do preditor atual. É a mesma para toda candidata.
  Here: 2,4, usando só a feature 2.
- align: O quanto a parte nova se alinha com os rótulos.
  Here: calculado só com \(\mathbf u_j\).
- len: Dividido pelo comprimento da própria parte nova, o mesmo formato da nota do método de filtro.
  Here: a parte mais comprida não conta mais só por ser comprida.
- all: Acrescentar uma feature baixa a perda exatamente no alinhamento ao quadrado da parte nova dela com os rótulos, dividido pelo comprimento ao quadrado dessa parte.
  Here: a feature 1 ganha a rodada 2, de 2,4 para cerca de 1,15.
:::

então a escolha da busca gulosa é \(j_t \in \operatorname{argmax}_j \langle \mathbf u_j, \mathbf y\rangle^2/\|\mathbf u_j\|^2\), entre as candidatas com \(\mathbf u_j \ne \mathbf 0\). Uma candidata com \(\mathbf u_j = \mathbf 0\) já pode ser construída, e acrescentar essa candidata deixa a perda como está (é a cópia de antes).

*Prova.* Fixe \(j\) com \(\mathbf u = \mathbf u_j \ne \mathbf 0\) e escreva \(V = V_{t-1}\). O truque é trocar a candidata pela parte nova dela, e o ajuste se parte em dois problemas separados.

::: steps
As colunas de \(X_{I_{t-1} \cup \{j\}}\) conseguem construir exatamente o que as colunas de \(V\) junto com \(\mathbf u\) constroem. Então o lado esquerdo é \(\min_{\boldsymbol\theta, \alpha}\|V\boldsymbol\theta + \alpha\mathbf u - \mathbf y\|^2\).
Why: as colunas escolhidas são combinações de \(V\); \(X_j = VV^\top X_j + \mathbf u\); e \(\mathbf u = X_j - VV^\top X_j\) é uma combinação de \(X_j\) com as colunas escolhidas.

\(\|V\boldsymbol\theta - \mathbf y + \alpha\mathbf u\|^2 = \|V\boldsymbol\theta - \mathbf y\|^2 + \alpha^2\|\mathbf u\|^2 + 2\alpha\langle \mathbf u, V\boldsymbol\theta - \mathbf y\rangle\).
Why: desenvolva o quadrado de uma soma.

O termo cruzado é \(-2\alpha\langle \mathbf u, \mathbf y\rangle\), sem \(\boldsymbol\theta\) nenhum.
Why: \(\langle \mathbf u, V\boldsymbol\theta\rangle = \langle V^\top\mathbf u, \boldsymbol\theta\rangle = 0\), já que \(\mathbf u\) é ortogonal a toda coluna de \(V\).

Então o mínimo é a soma de dois mínimos separados: \(\|V\boldsymbol\theta - \mathbf y\|^2\), mínimo em \(\boldsymbol\theta_{t-1}\), e \(\alpha^2\|\mathbf u\|^2 - 2\alpha\langle \mathbf u, \mathbf y\rangle\), mínimo em \(\alpha = \langle \mathbf u, \mathbf y\rangle/\|\mathbf u\|^2\), com valor \(-\langle \mathbf u, \mathbf y\rangle^2/\|\mathbf u\|^2\).
Why: uma parte só depende de \(\boldsymbol\theta\), a outra só de \(\alpha\), e a segunda é a parábola do método de filtro de novo.

O primeiro termo é o mesmo para toda candidata, então a menor perda reajustada é a do maior \(\langle \mathbf u_j, \mathbf y\rangle^2/\|\mathbf u_j\|^2\).
Why: quanto mais se subtrai, menos sobra.
:::

\(\blacksquare\)

Depois de escolher \(j_t\), junte à base o vetor unitário \(\mathbf u_{j_t}/\|\mathbf u_{j_t}\|\) e a \(\boldsymbol\theta\) o coeficiente dele, \(\langle \mathbf u_{j_t}, \mathbf y\rangle/\|\mathbf u_{j_t}\|\). Como \(\langle \mathbf u, V\boldsymbol\theta_{t-1}\rangle = 0\), \(\langle \mathbf u_j, \mathbf y\rangle\) é igual a \(\langle \mathbf u_j, \mathbf y - V\boldsymbol\theta_{t-1}\rangle\), o alinhamento com o **resíduo** atual, a parte dos rótulos ainda não explicada. É daí que vem o nome: o OMP *combina* (*matching*) o resíduo com a parte nova de cada feature.

```
OMP(X, y, T):
  I ← vazio; V ← lista vazia de vetores da base
  for t = 1..T:
    for each j not in I:
      u_j ← X_j − Σ_{v in V} ⟨v, X_j⟩ v
    j_t ← argmax, em j ∉ I com u_j ≠ 0, de ⟨u_j, y⟩² / ‖u_j‖²
    junte u_{j_t} / ‖u_{j_t}‖ a V; junte j_t a I
  return I
```

Escrito assim, a rodada \(t\) custa \(O(dmt)\). Guarde cada \(\mathbf u_j\) da rodada anterior e tire só a componente dele ao longo do vetor mais novo da base, e uma rodada custa \(O(dm)\), então \(T\) rodadas custam tempo \(O(Tdm)\), com espaço \(O(dm)\) para as partes novas guardadas. Compare com o \(O(dT^3m)\) da busca gulosa: as mesmas escolhas (tirando empates), muito mais barato. Em muitas rodadas, a subtração passo a passo pode perder precisão em ponto flutuante, então as implementações costumam reconstruir a base de um jeito mais estável, sem mudar as escolhas.
:::

### Mais barato ainda, e um velho amigo

O OMP é coisa da perda quadrática. Para um risco empírico \(R(\mathbf w)\) qualquer, como a perda logística da lição 9b, dá para cortar caminho: deixe os pesos antigos congelados e otimize só o novato (escolha o \(j\) para o qual \(\min_{\eta \in \mathbb R} R(\mathbf w_{t-1} + \eta\mathbf e_j)\) é o menor, em que \(\mathbf e_j\) vale 1 na posição \(j\) e 0 no resto, um problema de uma dimensão por candidata). Ou, mais barato ainda, escolha a coordenada em que a inclinação é a mais forte. Por que isso funcionaria?

::: fold Por que a coordenada mais inclinada é uma boa aposta, pela suavidade
Uma função \(\beta\)-suave (lição 12a: o gradiente não muda mais depressa que \(\beta\) vezes a distância) fica embaixo de uma parábola que encosta nela. Ao longo da coordenada \(j\):

::: formula
\[ \part{new}{R(\mathbf w + \eta \mathbf e_j)} \le \part{old}{R(\mathbf w)} + \part{lin}{\eta \, \frac{\partial R(\mathbf w)}{\partial w_j}} + \part{curve}{\frac{\beta\eta^2}{2}}, \]

```python
beta, slope, R = 10 / 3, -2.0, 1.0
eta = -slope / beta
lin = <<lin|eta * slope>>
curve = <<curve|beta * eta ** 2 / 2>>
ceiling = <<old|R>> + lin + curve
print(round(eta, 1), round(<<new|ceiling>>, 1))
```

```text
0.6 0.4
```

- old: O risco onde você está.
  Here: 1,0, dizendo 0 para tudo.
- lin: A mudança de primeira ordem de um passo de tamanho \(\eta\): \(\partial R/\partial w_j\) é a velocidade com que o risco muda quando você mexe só no peso \(j\).
  Here: \(0.6 \cdot (-2) = -1.2\).
- curve: O máximo que a curvatura ainda pode somar.
  Here: \(+0.6\).
- new: O risco depois do passo é no máximo esse.
  Here: no máximo 0,4.
- all: Um risco suave não tem como acabar mais alto do que essa parábola diz.
  Here: \(1 - 1.2 + 0.6 = 0.4\).
:::

A derivada da parábola, \(\partial R/\partial w_j + \beta\eta\), se anula em \(\eta = -\frac1\beta \partial R/\partial w_j\). Ponha isso lá e

\[ R(\mathbf w + \eta\mathbf e_j) \le R(\mathbf w) - \frac{1}{2\beta}\left(\frac{\partial R(\mathbf w)}{\partial w_j}\right)^2. \]
Tip: Com o melhor tamanho de passo, o risco cai pelo menos a inclinação ao longo dessa coordenada, ao quadrado, sobre duas vezes a suavidade.

Então um passo ao longo de \(j\) tem a garantia de baixar o risco em pelo menos o quadrado dessa inclinação dividido por \(2\beta\), e a coordenada mais inclinada tem a melhor garantia. Para \(R(\mathbf w) = \frac1m\|X\mathbf w - \mathbf y\|^2\) em \(\mathbf w = \mathbf 0\), a inclinação ao longo de \(j\) é \(-\frac2m\langle X_j, \mathbf y\rangle\) e a curvatura é \(\frac2m\|X_j\|^2\), então \(\beta = \max_j \frac2m\|X_j\|^2\) serve para todas as coordenadas. Nas seis mensagens:

```python
def dot(a, b): return sum(p * q for p, q in zip(a, b))

y = [1, 1, 1, -1, -1, -1]
X = {1: [1, 1, 0, 0, -1, 0], 2: [2, 0, 1, -1, 0, -2],
     3: [0, 1, 1, 0, 0, -1]}
m = len(y)
R0 = dot(y, y) / m
beta = max(2 * dot(c, c) / m for c in X.values())
for j, Xj in X.items():
    g = -2 * dot(Xj, y) / m
    sure = g ** 2 / (2 * beta)
    best = dot(Xj, y) ** 2 / dot(Xj, Xj) / m
    print(j, round(g, 4), round(sure, 4), round(best, 4))
print(round(R0, 4), round(beta, 4))
```

O programa imprime `1 -1.0 0.15 0.5`, `2 -2.0 0.6 0.6`, `3 -1.0 0.15 0.5` e depois `1.0 3.3333`: a inclinação, a queda garantida e a melhor queda de verdade ao longo de cada coordenada. A mais inclinada é a da feature 2, a mesma escolha da busca gulosa, e nela a garantia é justa. Nas features 1 e 3 ela é folgada, porque o \(\beta\) foi ditado pela curvatura maior da feature 2. A regra custa um gradiente, \(O(dm)\), por rodada.
:::

Se “escolha a melhor coordenada e dê o passo” soou familiar, é isso mesmo. O **AdaBoost** da lição 10a é exatamente isso (quando o aprendiz fraco devolve a melhor hipótese), rodado sobre hipóteses fracas \(h_1, \dots, h_d\) tratadas como features, no risco \(R(\mathbf w) = \log\sum_{i=1}^m \exp\big(-y_i \sum_j w_j h_j(x_i)\big)\). Ele escolhe features enquanto anda: \(y_i\sum_j w_jh_j(x_i)\) é positivo quando o voto ponderado acerta a mensagem \(i\), então o termo com \(\exp\) dela fica abaixo de 1 quando acerta e acima de 1 quando erra, e \(R\) é uma contagem suave dos erros (em \(\mathbf w = \mathbf 0\) todo termo é 1, então \(R = \log m\)). O Problema 2 leva você por esse caminho.

### Rodando ao contrário

A **eliminação para trás** (*backward elimination*) começa com todas as \(d\) features e tira uma por rodada: experimente tirar cada \(i\) do conjunto atual \(I\), ajuste em \(I \setminus \{i\}\) (o conjunto sem \(i\)) e descarte a feature cuja falta dói menos, na sequência de treino ou num conjunto de validação. Pare em \(k\). No mundo de oito mensagens com uma quarta feature de puro ruído, a eliminação para trás com \(k = 2\) descarta o bangs e o ruído e termina em link e old. Em toda rodada, tirar qualquer um desses dois destruiria o ajuste perfeito, enquanto os outros não custam nada. Ela enxerga as interações desde o começo, já que todas as features estão no ajuste.

O preço é salgado. A primeira rodada ajusta \(d\) problemas com \(d - 1\) colunas, cerca de \(O\big(d\,(md^2 + d^3)\big)\), o que é \(O(d^4)\) quando \(m\) é mais ou menos \(d\), e há até \(d\) rodadas: cerca de \(O(d^5)\). Com cinquenta features, tudo bem; com vinte mil, sem chance. Existem muitas variantes, algumas alternando passos para a frente e para trás.

### A caixa de ferramentas inteira

Uma **transformação de feature** é uma função aplicada aos valores de uma feature. Escreva os valores nas \(m\) mensagens de treino como \(f_1, \dots, f_m\), com média \(\bar f\), maior \(f_{\max}\) e menor \(f_{\min}\).

| transformação | novo valor de \(f_i\) |
|---|---|
| centrar | \(f_i - \bar f\) |
| intervalo unitário | \(\dfrac{f_i - f_{\min}}{f_{\max} - f_{\min}}\) |
| padronização | \(\dfrac{f_i - \bar f}{\sqrt{\nu}}\) |
| truncamento | \(\operatorname{sign}(f_i)\min\{b, \lvert f_i \rvert\}\) |
| sigmoide | \(\dfrac{1}{1 + \exp(b f_i)}\) |
| logarítmica | \(\log(b + f_i)\) |

- **Centrar** deixa a média em 0.
- O **intervalo unitário** diz o quanto \(f_i\) avançou, do menor valor (0) ao maior (1). Use \(2 \cdot (\cdot) - 1\) para \([-1, 1]\).
- A **padronização** conta desvios padrão a partir da média, em que \(\nu = \frac1m \sum_i (f_i - \bar f)^2\) (a letra grega “ni”) é a variância empírica. O resultado tem média 0 e variância 1.
- O **truncamento** corta os valores além de \(\pm b\) de volta para \(\pm b\), para um limiar \(b > 0\) que você escolhe.
- A **sigmoide** é um truncamento suave: quase linear perto de 0, plana lá longe. O \(b\) define a inclinação e, com \(b < 0\), a saída cresce com \(f_i\) de 0 a 1.
- O **logaritmo** transforma razões iguais em passos iguais. \(b > 0\), muitas vezes 1, mantém o argumento positivo quando \(f_i = 0\). Ele cai bem em **features de contagem**, como quantas vezes uma palavra aparece: 0 contra 1 importa muito mais que 1.000 contra 1.001, e a base só muda a escala.

::: fold Os seis tamanhos passando por todas as linhas
Na linha centrar, os valores estão em milhares de bytes. O truncamento usa \(b = 5{,}000\), a sigmoide usa \(b = -1/1000\) e o logaritmo é o de base 10, com \(b = 1\).

```python
from math import exp, log10

f = [120, 450, 800, 2300, 5100, 900_000]
m = len(f)
mean = sum(f) / m
nu = sum((fi - mean) ** 2 for fi in f) / m
lo, hi = min(f), max(f)
show = lambda name, g: print(name, [round(g(fi), 2) for fi in f])
show("center", lambda fi: (fi - mean) / 1000)
show("unit", lambda fi: (fi - lo) / (hi - lo))
show("standard", lambda fi: (fi - mean) / nu ** 0.5)
sign = lambda t: 1 if t > 0 else -1
show("clip", lambda fi: sign(fi) * min(5000, abs(fi)))
show("sigmoid", lambda fi: 1 / (1 + exp(-fi / 1000)))
show("log", lambda fi: log10(1 + fi))
```

O programa imprime:

```
center [-151.34, -151.01, -150.66, -149.16, -146.36, 748.54]
unit [0.0, 0.0, 0.0, 0.0, 0.01, 1.0]
standard [-0.45, -0.45, -0.45, -0.45, -0.44, 2.24]
clip [120, 450, 800, 2300, 5000, 5000]
sigmoid [0.53, 0.61, 0.69, 0.91, 0.99, 1.0]
log [2.08, 2.65, 2.9, 3.36, 3.71, 5.95]
```

No intervalo unitário e na padronização, é a mensagem grandona que dita a escala, então as cinco comuns quase coincidem.
:::

Essas transformam cada feature usando só os valores dela. Às vezes as constantes deveriam depender de todas juntas: por exemplo, escalar cada vetor de features para a média de uma norma, digamos \(\frac1m\sum_i\|\mathbf x_i\|\), virar 1.

### Deixe os dados montarem as features

A seleção guarda algumas das features dadas, e a transformação muda o formato delas, uma de cada vez. O **aprendizado de features** vai além: aprende um mapa \(\psi\) inteiro, de mensagens (ou imagens, ou sons) para vetores em \(\mathbb R^k\), para que alguma coisa simples, em geral um preditor linear, funcione em cima. Você já viu mapas montados na mão (as features polinomiais da lição 9b, os embeddings da lição 16), e as redes da lição 20 aprenderam um a partir de rótulos. Os métodos daqui montam \(\psi\) sem rótulos, e o No-Free-Lunch vale de novo: eles só podem dar certo supondo alguma coisa sobre a distribuição.

O seu filtro já usa a representação mais simples, o **bag of words**: um vetor em \(\{0,1\}^k\) com 1 na posição \(i\) exatamente quando a palavra \(i\) de um dicionário de \(k\) palavras aparece. Mas o que é uma “palavra” numa foto de um rosto? Pixels crus servem mal a um preditor linear. Você queria “tem um olho aqui”, e queria que os dados dissessem que palavras visuais existem. Isso é **aprendizado de dicionário**.

Uma primeira ideia é usar clustering (lição 22): mande cada instância para um de \(k\) clusters e faça \(\psi(x)\) ter um único 1, na posição do cluster. O que um preditor linear consegue fazer depois? Uma coisa só por cluster: **toda instância de um cluster ganha o mesmo valor.**

::: fold Por quê, e o auto-encoder com o exemplo do k-means
Para pesos \(\mathbf w\) quaisquer, \(\langle \mathbf w, \psi(x)\rangle = \sum_{i=1}^k w_i \mathbb 1[c(x) = i] = w_{c(x)}\), em que \(c(x)\) é o cluster de \(x\) e \(\mathbb 1[\cdot]\) vale 1 quando é verdade: sobra exatamente um termo. Com o k-means, que manda cada instância para o centro mais próximo, isso é um preditor constante por partes nas regiões mais próximas de cada centro.

Um **auto-encoder** é um par de funções, um **codificador** \(\psi : \mathbb R^d \to \mathbb R^k\), que transforma uma instância num código, e um **decodificador** \(\phi : \mathbb R^k \to \mathbb R^d\), que transforma o código de volta, aprendidos para que a viagem deixe você perto de onde começou:

::: formula
\[ \part{sum}{\sum_{i=1}^m} \part{miss}{\big\| \mathbf x_i - \part{rec}{\phi(\part{code}{\psi(\mathbf x_i)})} \big\|^2} \ \ \text{é pequeno.} \]

```python
xs = [(2.1, 4), (2.4, 5), (2.0, 6), (3.6, 0), (3.9, 1), (3.5, 0)]
mus = [(2.2, 5.0), (3.7, 0.3)]
dist2 = lambda a, b: sum((p - q) ** 2 for p, q in zip(a, b))

def psi(x):
    c = min(range(len(mus)), key=lambda i: dist2(x, mus[i]))
    return [1 if i == c else 0 for i in range(len(mus))]

def phi(v):
    return tuple(sum(v[i] * mus[i][k] for i in range(len(mus)))
                 for k in range(2))

print([psi(x) for x in xs])
total = <<sum|sum>>(<<miss|dist2(x, <<rec|phi(<<code|psi(x)>>)>>)>> for x in xs)
print(round(total, 2))
w = [0.9, -0.8]
print([sum(wi * vi for wi, vi in zip(w, psi(x))) for x in xs])
```

```text
[[1, 0], [1, 0], [1, 0], [0, 1], [0, 1], [0, 1]]
2.85
[0.9, 0.9, 0.9, -0.8, -0.8, -0.8]
```

- code: O código da instância \(i\). Aqui são seis mensagens, cada uma com o logaritmo na base 10 do tamanho e o número de exclamações, com dois centros.
  Here: a mensagem 1 ganha \([1, 0]\).
- rec: A reconstrução: decodifique o código.
  Here: o próprio centro.
- miss: A distância ao quadrado entre uma instância e a reconstrução dela.
  Here: de cada mensagem até o centro dela.
- sum: Some esse **erro de reconstrução** nas instâncias de treino.
  Here: 2,85 ao todo.
- all: Um auto-encoder aprende um código do qual dá para reconstruir as instâncias.
  Here: dois centros reconstroem bem seis mensagens, e a última linha mostra um preditor linear constante em cada cluster.
:::

[[diagram:autoencoder]]

Sem restrições, isso é trivial: tome \(k = d\), os dois mapas iguais à identidade, e o erro é 0 sem nada aprendido. Então o par precisa de restrições. A **PCA** (lição 23a) mantém \(k < d\) (lá se chamava \(n\)) e faz dos dois mapas matrizes: a matriz de compressão \(W\) dela é o codificador e a de recuperação \(U\) é o decodificador, e o melhor par tem as \(k\) componentes principais do topo como colunas de \(U\), com \(W = U^\top\). O **k-means** aceita qualquer \(k\), até \(k > d\): o codificador devolve o indicador do mais próximo de \(k\) centros \(\boldsymbol\mu_1, \dots, \boldsymbol\mu_k\), e o decodificador \(\phi(\mathbf v) = \sum_i v_i\boldsymbol\mu_i\) devolve esse centro. Então o erro de reconstrução, com os centros escolhidos para deixar o erro o menor possível, é exatamente o custo do k-means da lição 22. (Isso põe cada centro na média do grupo. Os centros do programa estão arredondados, e por isso ele diz 2,85 onde o custo é 2,84.)
:::

O que deixa o k-means usar mais centros que dimensões sem virar trivial é que os códigos dele são **esparsos**, com uma única entrada diferente de zero. Permita algumas e você tem a **codificação esparsa** (*sparse coding*): mantenha os centros como um **dicionário** fixo \(\boldsymbol\mu_1, \dots, \boldsymbol\mu_k\), decodifique com \(\phi(\mathbf v) = \sum_i v_i\boldsymbol\mu_i\) e descreva cada instância com no máximo \(s\) vetores do dicionário.

::: fold A codificação esparsa, num exemplo, e o que é difícil nela
::: formula
\[ \psi(\mathbf x) = \part{best}{\operatorname*{argmin}_{\mathbf v \in \mathbb R^k}} \part{miss}{\big\| \mathbf x - \phi(\mathbf v) \big\|^2} \ \ \text{sujeito a} \ \ \part{few}{\|\mathbf v\|_0 \le s} \]

```python
mus = [(1.0, 0.0), (0.0, 1.0), (0.7, 0.7)]
x = (0.9, 0.5)
dot = lambda a, b: sum(p * q for p, q in zip(a, b))

def err(pair, coeffs):
    rec = [sum(c * mus[i][k] for c, i in zip(coeffs, pair))
           for k in range(2)]
    off = [p - q for p, q in zip(x, rec)]
    return <<miss|dot(off, off)>>

options = []
for i in range(3):                      # <<few|one vector>>
    c = dot(x, mus[i]) / dot(mus[i], mus[i])
    options.append((err((i,), (c,)), i + 1, round(c, 4)))
    print("s=1", i + 1, round(c, 4), round(err((i,), (c,)), 4))
print("best", <<best|min(options)>>[1:])
print("s=2", 1, 2, err((0, 1), (0.9, 0.5)))
```

```text
s=1 1 0.9 0.25
s=1 2 0.5 0.81
s=1 3 1.0 0.08
best (3, 1.0)
s=2 1 2 0.0
```

- miss: O quanto a instância descrita \(\phi(\mathbf v)\) está longe de \(\mathbf x\).
  Here: com um vetor, o melhor coeficiente é \(\langle \mathbf x, \boldsymbol\mu_i\rangle/\|\boldsymbol\mu_i\|^2\).
- few: \(\mathbf v\) pode usar no máximo \(s\) vetores do dicionário.
  Here: \(s = 1\).
- best: Entre esses códigos, pegue a descrição mais próxima.
  Here: \(\boldsymbol\mu_3 = (0.7, 0.7)\), com erro 0,08. Com \(s = 2\), os dois primeiros vetores reconstroem \(\mathbf x\) exatamente.
- all: Descreva cada instância o melhor que der com no máximo \(s\) vetores do dicionário.
  Here: com um, sobra pelo menos 0,08; com dois, nada.
:::

Com \(s = 1\) e códigos restritos a indicadores (uma entrada igual a 1), este é o codificador do k-means: o melhor centro sozinho é o mais próximo. Para um \(s\) maior, o codificador encara o mesmo problema difícil da seleção de features, uma vez por instância (ele *é* seleção de features, com os vetores do dicionário como colunas). Então, na prática, a restrição vira o preço \(\ell_1\), \(\psi(\mathbf x) = \operatorname{argmin}_{\mathbf v}\big(\|\mathbf x - \phi(\mathbf v)\|^2 + \lambda\|\mathbf v\|_1\big)\): um LASSO por instância, esparso pelo motivo que a limiarização suave explica.

Aprender o próprio dicionário, escolhendo os \(\boldsymbol\mu_i\) para deixar pequeno o erro total de reconstrução, continua difícil, assim como minimizar o custo do k-means é NP-difícil (lição 22). Na prática, ataca-se o problema com heurísticas que se alternam, como no k-means: fixe o dicionário e ache os códigos, depois fixe os códigos e reajuste o dicionário. Um auto-encoder cujos dois mapas são as redes neurais da lição 20, treinadas com SGD no erro de reconstrução, é onde mora boa parte do trabalho moderno com features aprendidas.
:::

### Mão na massa: os seletores

Usando só a biblioteca padrão, implemente estes cinco. `X` é uma lista de linhas (uma por mensagem), `y` são os rótulos, e `ls_loss(X, y, I)` é a perda quadrática total do ajuste de mínimos quadrados nas colunas de `I`, sem intercepto (ponha uma coluna constante em `X` se quiser um, como a lição 9a fez). Os dados são o mundo das oito mensagens, com uma coluna de ruído a mais.

```python
y     = [1, 1, 1, 1, -1, -1, -1, -1]
link  = [1, -1, 1, -1, 1, -1, 1, -1]
old   = [0, 1, 0, 1, -1, 0, -1, 0]
bangs = [1, 1, 1, -1, -1, -1, -1, 1]
noise = [1, 1, -1, -1, -1, 1, 1, -1]
X = [list(row) for row in zip(link, old, bangs, noise)]

def ls_loss(X, y, I): ...
def pearson_filter(X, y, k): ...
def forward_greedy(X, y, k): ...
def omp(X, y, k): ...
def backward_elimination(X, y, k): ...
def lasso_cd(X, y, lam, sweeps=500): ...

if __name__ == "__main__":
    assert pearson_filter(X, y, 2) == [1, 2]
    assert forward_greedy(X, y, 2) == [1, 0]
    for k in (1, 2, 3):
        assert omp(X, y, k) == forward_greedy(X, y, k)
    assert sorted(backward_elimination(X, y, 2)) == [0, 1]
    assert ls_loss(X, y, [1, 2]) > 3.4
    assert ls_loss(X, y, [0, 1]) < 1e-9
    assert lasso_cd(X, y, 0.5) == [0.0, 0.0, 0.0, 0.0]
    w = lasso_cd(X, y, 0.2)
    assert w[3] == 0.0 and w[1] > w[0] > 0
    print("all asserts pass")
```

1. Implemente `ls_loss` resolvendo as equações normais da lição 9b por eliminação gaussiana. Desempate em todo seletor pelo menor índice, e devolva a escolha do método de filtro ordenada.
2. Faça todos os asserts passarem. Depois explique a linha `lasso_cd(X, y, 0.5)`: por que 0,5 é exatamente o preço em que todo peso morre? (Olhe \(\langle X_j, \mathbf y\rangle/m\) em cada feature.)
3. Meça o tempo de `forward_greedy` e `omp` em dados aleatórios com \(m = 200\) e \(d = 50, 100, 200\), e veja se a razão cresce como os custos preveem.

::: broccoli
Se `omp` e `forward_greedy` discordam, confira se você dividiu cada vetor novo da base pelo comprimento dele antes de guardar. (Quando duas candidatas empatam sem ganho nenhum, eles também podem divergir: o OMP pula uma coluna sem parte nova.)
:::

::: fold Uma solução
```python
def dot(a, b): return sum(p * q for p, q in zip(a, b))
def col(X, j): return [row[j] for row in X]

def solve(A, b):
    n = len(b)
    M = [row + [v] for row, v in zip(A, b)]
    pivots, r = [], 0
    for c in range(n):
        p = max(range(r, n), key=lambda i: abs(M[i][c]),
                default=r)
        if r >= n or abs(M[p][c]) < 1e-10:
            continue
        M[r], M[p] = M[p], M[r]
        for i in range(n):
            if i != r:
                f = M[i][c] / M[r][c]
                M[i] = [a - f * q for a, q in zip(M[i], M[r])]
        pivots.append((r, c))
        r += 1
    w = [0.0] * n
    for r, c in pivots:
        w[c] = M[r][n] / M[r][c]
    return w

def ls_loss(X, y, I):
    cols = [col(X, j) for j in I]
    w = solve([[dot(a, b) for b in cols] for a in cols],
              [dot(a, y) for a in cols])
    return sum((sum(wj * c[i] for wj, c in zip(w, cols)) - t) ** 2
               for i, t in enumerate(y))

def rho(v, y):
    n = len(v)
    a = [p - sum(v) / n for p in v]
    b = [q - sum(y) / n for q in y]
    return dot(a, b) / (dot(a, a) * dot(b, b)) ** 0.5

def pearson_filter(X, y, k):
    order = sorted(range(len(X[0])),
                   key=lambda j: (
                       -round(abs(rho(col(X, j), y)), 9), j))
    return sorted(order[:k])

def forward_greedy(X, y, k):
    I = []
    for _ in range(k):
        rest = [j for j in range(len(X[0])) if j not in I]
        I.append(min(rest, key=lambda j:
                     (round(ls_loss(X, y, I + [j]), 9), j)))
    return I

def omp(X, y, k):
    I, V = [], []
    for _ in range(k):
        best = None
        for j in range(len(X[0])):
            if j in I:
                continue
            u = col(X, j)
            for v in V:
                s = dot(v, u)
                u = [a - s * b for a, b in zip(u, v)]
            n = dot(u, u)
            if n < 1e-10:
                continue
            score = round(dot(u, y) ** 2 / n, 9)
            if best is None or score > best[0]:
                best = (score, j, [a / n ** 0.5 for a in u])
        if best is None:
            break
        I.append(best[1])
        V.append(best[2])
    return I

def backward_elimination(X, y, k):
    I = list(range(len(X[0])))
    while len(I) > k:
        drop = min(I, key=lambda i:
                   (round(ls_loss(
                       X, y, [j for j in I if j != i]), 9), i))
        I.remove(drop)
    return I

def lasso_cd(X, y, lam, sweeps=500):
    m, d = len(y), len(X[0])
    cols = [col(X, j) for j in range(d)]
    w, r = [0.0] * d, y[:]
    for _ in range(sweeps):
        for j, c in enumerate(cols):
            r = [a + w[j] * b for a, b in zip(r, c)]
            corr = dot(c, r) / m
            shrunk = max(abs(corr) - lam, 0.0)
            sign = 1 if corr > 0 else -1
            w[j] = sign * shrunk / (dot(c, c) / m) + 0.0
            r = [a - w[j] * b for a, b in zip(r, c)]
    return w

y     = [1, 1, 1, 1, -1, -1, -1, -1]
link  = [1, -1, 1, -1, 1, -1, 1, -1]
old   = [0, 1, 0, 1, -1, 0, -1, 0]
bangs = [1, 1, 1, -1, -1, -1, -1, 1]
noise = [1, 1, -1, -1, -1, 1, 1, -1]
X = [list(row) for row in zip(link, old, bangs, noise)]

same = [omp(X, y, k) == forward_greedy(X, y, k)
        for k in (1, 2, 3)]
print(pearson_filter(X, y, 2), forward_greedy(X, y, 2), same)
print(sorted(backward_elimination(X, y, 2)),
      round(ls_loss(X, y, [1, 2]), 4),
      round(ls_loss(X, y, [0, 1]), 4))
w = lasso_cd(X, y, 0.2)
print(lasso_cd(X, y, 0.5), [round(v, 3) for v in w])
```

O programa imprime `[1, 2] [1, 0] [True, True, True]`, `[0, 1] 3.4286 0.0` e `[0.0, 0.0, 0.0, 0.0] [0.133, 0.667, 0.133, 0.0]`.

O preço 0,5 é o maior \(|\langle X_j, \mathbf y\rangle|/m\), alcançado por old e bangs (\(4/8\)). A pergunta 1 do “Teste o que ficou” prova por que é nesse ponto que tudo morre.
:::

### Onde o pessoal escorrega

**“Uma feature com correlação zero é inútil.”** Não: isso só diz que a melhor reta naquela feature *sozinha* é plana. O link tem correlação exatamente 0 e, com o old, prevê todos os rótulos.

**“O preço quadrático também seleciona features, só que com mais delicadeza.”** Não: ele encolhe os pesos e não zera. Com evidência 0,1 e \(\lambda = 0.15\), ele fica com 0,077, onde o preço \(\ell_1\) dá exatamente 0.

**“Normalização é cosmética, porque a informação é a mesma.”** Não: para um aprendiz com um gosto fixo (a ridge por vetores de pesos curtos, uma classe de filtros com sinais e limiares fixos), as unidades decidem o que ele consegue pagar. A ridge foi de um risco verdadeiro de 0,1 para cerca de \(10^{-5}\), e truncar levou um preditor linear de 0,96 a 0.

**“O intervalo unitário é o padrão seguro.”** Não: um outlier define o intervalo e espreme todo o resto perto de 0. Com caudas pesadas, trunque ou tire o logaritmo antes.

**“99% de acerto no treino com todas as 20.000 palavras, então está bom.”** Não: com todas as features em jogo, a folga é 3,7, e esse acerto não certifica nada. Quatro features bem escolhidas, com um erro de treino pior, podem carregar uma promessa de verdade.

### Teste o que ficou

Escreva as respostas, com o raciocínio, antes de abrir.

1. No desafio de mão na massa, `lasso_cd(X, y, 0.5)` devolve tudo zero, e 0,5 é o maior \(|\langle X_j, \mathbf y\rangle|/m\). Prove que, para \(F(\mathbf w) = g(\mathbf w) + \lambda\|\mathbf w\|_1\), com \(g(\mathbf w) = \frac1{2m}\|X\mathbf w - \mathbf y\|^2\), o vetor \(\mathbf 0\) é um minimizador sempre que \(\lambda \ge \max_j |\langle X_j, \mathbf y\rangle|/m\). (Dica: use a desigualdade da tangente da lição 12a para a função convexa \(g\) e calcule \(\nabla g(\mathbf 0)\).) O que acontece um pouco abaixo desse preço?

::: fold Confira a resposta da pergunta 1
\(\nabla g(\mathbf 0) = -\frac1m X^\top\mathbf y\), então a \(j\)-ésima derivada parcial é \(-\langle X_j, \mathbf y\rangle/m\). A desigualdade da tangente dá \(g(\mathbf w) \ge g(\mathbf 0) + \langle \nabla g(\mathbf 0), \mathbf w\rangle\). Então

\(F(\mathbf w) \ge g(\mathbf 0) + \sum_j \Big(\lambda|w_j| - \tfrac{\langle X_j, \mathbf y\rangle}{m}w_j\Big) \ge g(\mathbf 0) + \sum_j \Big(\lambda - \tfrac{|\langle X_j, \mathbf y\rangle|}{m}\Big)|w_j| \ge g(\mathbf 0) = F(\mathbf 0).\)

A cota tem que valer em todas as coordenadas ao mesmo tempo. Um pouco abaixo do maior valor (0,5 aqui, alcançado por old e bangs), tirar essas coordenadas do 0 baixa \(F\): ao longo de \(+\mathbf e_j\), a derivada lateral é \(\lambda - 0.5 < 0\), então \(\mathbf 0\) deixa de ser um minimizador.
:::

2. Na prova de que o OMP escolhe o que a busca gulosa escolhe, ache o passo exato que usa \(V^\top V = I\). Imagine que uma implementação com bug guarda as próprias colunas escolhidas como \(V\), sem torná-las ortonormais, e calcula \(\mathbf u_j = X_j - VV^\top X_j\). Que passo quebra, e por que o termo cruzado não pode ser descartado?

::: fold Confira a resposta da pergunta 2
É o passo em que o termo cruzado perde o \(\boldsymbol\theta\): \(\langle \mathbf u, V\boldsymbol\theta\rangle = \langle V^\top\mathbf u, \boldsymbol\theta\rangle\), e \(V^\top\mathbf u = V^\top X_j - (V^\top V)V^\top X_j = \mathbf 0\) só se \(V^\top V = I\). Com \(V = X_2\) e \(\|X_2\|^2 = 10\), \(VV^\top X_j\) é dez vezes a projeção, então \(\mathbf u\) não é ortogonal à coluna escolhida. O termo \(2\alpha\langle \mathbf u, V\boldsymbol\theta\rangle\) amarra \(\alpha\) a \(\boldsymbol\theta\), o mínimo não se separa, a nota deixa de ser igual à queda na perda, e o programa pode escolher uma feature diferente da busca gulosa. (O primeiro passo, o de que os dois conjuntos de colunas constroem as mesmas coisas, continua valendo.)
:::

3. Pegue o exemplo do truncamento com \(a = 4\). Calcule \(w^\star\) e \(L_{\mathcal D}(w^\star)\) na feature crua, em frações, e o risco depois de truncar. Depois descreva uma distribuição do mesmo formato em que truncar em 1 deixa o melhor preditor linear *pior*. Em que o truncamento estava apostando?

::: fold Confira a resposta da pergunta 3
\(w^\star = 7/19 \approx 0.368\) e \(L_{\mathcal D}(w^\star) = 27/76 \approx 0.355\) (perda quadrática, sem o meio). Depois de truncar, 0. Para atrapalhar, deixe o tamanho carregar a resposta: \(y = x\), com \(x = 1\) com probabilidade \(3/4\) e \(x = 4\) com probabilidade \(1/4\). O peso cru \(w = 1\) tem risco 0. Depois de truncar, \(x\) é sempre 1, o melhor \(w\) é \(\mathbb E[y] = 7/4\), e o risco é a variância de \(y\), \(27/16\). O truncamento aposta que os valores além do limiar não dizem nada a mais que o próprio limiar.
:::

### Problemas

Tente cada um por um tempo antes de abrir uma dica.

1. **Centrar sai de graça.** Prove que, para quaisquer \(\mathbf v, \mathbf y \in \mathbb R^m\),

\(\min_{a, b \in \mathbb R} \frac1m\|a\mathbf v + b - \mathbf y\|^2 = \min_{a, b \in \mathbb R} \frac1m\|a(\mathbf v - \bar v) + b - (\mathbf y - \bar y)\|^2.\)

::: fold Dica do problema 1
Mostre que cada lado é no máximo o outro: a partir de um minimizador de um, monte um par \((a, b)\) para o outro com o mesmo valor. Mantenha a inclinação e deixe o intercepto absorver os deslocamentos.
:::

::: fold Solução do problema 1
Sejam \((a^*, b^*)\) os que minimizam o lado esquerdo, e tome \(a = a^*\), \(b = b^* + a^*\bar v - \bar y\) no direito. Coordenada por coordenada, \(a^*(v_i - \bar v) + b - (y_i - \bar y) = a^* v_i + b^* - y_i\), então o mínimo do lado direito é no máximo o do esquerdo. Na outra direção, a partir de um minimizador \((a', b')\) do direito, tome \(b = b' - a'\bar v + \bar y\). Os dois lados são quadráticas convexas limitadas por baixo, então os mínimos são alcançados (ou argumente com ínfimos).
:::

2. **O AdaBoost é uma seleção gulosa.** Sejam \(h_1, \dots, h_d\) hipóteses com valores em \(\{\pm1\}\), e sejam \(f_{\mathbf w} = \sum_j w_jh_j\) e \(R(\mathbf w) = \log\sum_{i=1}^m\exp(-y_if_{\mathbf w}(x_i))\).
   - Primeiro mostre por que uma lista finita basta: se \(\mathcal H\) tem dimensão VC finita, então, para \(x_1, \dots, x_m\) fixos, existem \(d\) hipóteses \(h_1, \dots, h_d \in \mathcal H\) tais que todo \(h \in \mathcal H\) concorda nos \(m\) pontos com uma delas.
   - Com \(D_i = \exp(-y_if_{\mathbf w}(x_i))/Z\), em que \(Z\) faz \(D\) somar 1, mostre que \(\partial R/\partial w_j = -\sum_iD_iy_ih_j(x_i)\), e que isso é \(2\varepsilon_j - 1\), com \(\varepsilon_j = \sum_iD_i\mathbb 1[h_j(x_i) \ne y_i]\) o erro ponderado de \(h_j\). Conclua que, se \(\varepsilon_j \le \tfrac12 - \gamma\), a inclinação ao longo de \(j\) tem valor absoluto pelo menos \(2\gamma\), então a regra da coordenada mais inclinada escolhe uma hipótese com erro ponderado pequeno, ou uma cuja negação tem, que é o que o AdaBoost pede do aprendiz fraco.
   - Mostre que uma rodada do AdaBoost, como na lição 10a, baixa \(R\) em pelo menos \(-\log\sqrt{1 - 4\gamma^2}\).

::: fold Dica do problema 2
Na primeira parte, conte os jeitos com que \(\mathcal H\) consegue rotular \(x_1, \dots, x_m\) (lição 6b). Com valores \(\pm1\), \(y_ih_j(x_i) = 1 - 2\,\mathbb 1[h_j(x_i) \ne y_i]\). Na última parte, ache o fator pelo qual uma rodada multiplica a soma que está dentro do logaritmo.
:::

::: fold Solução do problema 2
**Lista finita.** Pelo lema de Sauer (lição 6b), o número de rotulagens diferentes de \(x_1, \dots, x_m\) por \(\mathcal H\) é finito (no máximo \((em/\mathrm{VC})^{\mathrm{VC}}\) quando \(m\) passa da dimensão VC, e nunca mais que \(2^m\)). Pegue uma hipótese por rotulagem.

**A inclinação.** Escreva \(Z = \sum_i e^{-y_if_{\mathbf w}(x_i)}\), de modo que \(R = \log Z\). Cada termo de \(Z\) faz descer um fator \(-y_ih_j(x_i)\) quando você deriva em \(w_j\), e dividir por \(Z\) transforma os termos nos \(D_i\). Então \(\partial R/\partial w_j = -\sum_iD_iy_ih_j(x_i)\). Usando \(y_ih_j(x_i) = 1 - 2\,\mathbb 1[h_j(x_i) \ne y_i]\) e \(\sum_iD_i = 1\), isso é \(-(1 - 2\varepsilon_j) = 2\varepsilon_j - 1\). Se \(\varepsilon_j \le \tfrac12 - \gamma\), é no máximo \(-2\gamma\), então o tamanho é pelo menos \(2\gamma\).

**Uma rodada.** O AdaBoost soma \(w_t = \frac12\log(1/\varepsilon_t - 1)\) à coordenada escolhida, com \(\varepsilon_t\) o erro ponderado de \(h_t\). Então \(R(\mathbf w^{(t+1)}) - R(\mathbf w^{(t)}) = \log\sum_iD_i^{(t)}e^{-w_ty_ih_t(x_i)} = \log\big(2\sqrt{\varepsilon_t(1 - \varepsilon_t)}\big)\), o passo do normalizador da lição 10a. Para \(\varepsilon_t \le \tfrac12 - \gamma\), \(2\sqrt{\varepsilon_t(1 - \varepsilon_t)} \le \sqrt{1 - 4\gamma^2}\).
:::
