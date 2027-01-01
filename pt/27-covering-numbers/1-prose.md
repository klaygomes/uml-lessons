# Números de cobertura

## Um punhado dá conta de todos?

O conselho de revisão gostou tanto do seu certificado de Rademacher que agora quer um em todo filtro que vai para o ar.

O filtro desta semana dá a cada mensagem um **score** montado com duas features que são números reais, \(\psi_1\) e \(\psi_2\):

\[ s(x) = w_1 \psi_1(x) + w_2 \psi_2(x). \]
Tip: O score de uma mensagem é um peso vezes a primeira feature dela mais outro peso vezes a segunda.

Vale qualquer par de pesos, desde que todo score fique entre \(-1\) e \(1\). Spam deve ter score alto, e mensagem ok, score baixo. Os seus usuários rotularam \(m\) mensagens, e o conselho faz a pergunta que você conhece da lição 26: até que ponto essa classe consegue acompanhar sorteios de cara ou coroa nessas mensagens?

Dois pesos parecem pouco, mas são **infinitos ajustes** (cada escolha dos dois pesos é um ajuste). A ferramenta da lição 26 para listas finitas, o lema de Massart, cobra pelo log do comprimento da lista. Lista infinita, preço infinito.

Mas veja o que um ajuste faz de verdade. Gire um peso um tiquinho, e todo score se mexe um tiquinho. Então a maioria dos ajustes são quase cópias uns dos outros.

**Será que um punhado deles dá conta de todos os outros? E de que tamanho é esse punhado?**

## Primeiro cubra uma reta

Comece com uma mensagem. Um ajuste dá a ela um score só, em algum lugar entre \(-1\) e \(1\). Você quer escolher alguns scores substitutos de modo que *todo* score possível fique a uma distância de no máximo \(r\) de um deles. Cada substituto cuida de um trecho de comprimento \(2r\), como uma loja com área de entrega.

::: pencil
Quantos substitutos, no mínimo, cobrem a reta de \(-1\) a \(1\) quando \(r = 0.5\)? E quando \(r = 0.25\)? E quando \(r = 0.1\)?

:::: answer Confira a sua resposta
A reta tem comprimento 2, e cada substituto cuida de no máximo \(2r\). Então você precisa de **2**, **4** e **10**. Para \(r = 0.5\), coloque os dois em \(-0.5\) e \(0.5\). Corte o alcance pela metade, e você precisa do dobro.
::::
:::

## Agora cubra um quadrado

Com duas mensagens fica mais interessante. Um ajuste agora dá um par de scores, que é um ponto num quadrado. Um substituto cuida de um círculo inteiro de raio \(r\) em volta dele. Cubra o quadrado.

[[lab]]

Você acabou de fazer a ideia inteira com as próprias mãos: um mapa com infinitos lugares, coberto por uns poucos círculos. Círculo grande sai barato e é grosseiro. Círculo pequeno é preciso e sai caro.

## Dê um nome a isso

Com \(m\) mensagens, um ajuste dá \(m\) scores: uma lista, que a gente chama de **vetor de scores** dele, um ponto de \(\mathbb R^m\). Dois ajustes que dão a mesma lista são um ponto só. O conjunto de todos os pontos que a classe consegue produzir é o **conjunto de scores** \(A\). É tudo o que as suas mensagens enxergam da classe.

“A uma distância de no máximo \(r\)” precisa de uma distância: a régua da [lição 19](../../19-nearest-neighbor/3-page/3-page.html), Pitágoras em \(m\) dimensões, que se escreve \(\|a - a'\|\).


**Definição (cobertura e número de cobertura).** Sejam \(A \subset \mathbb R^m\) e \(r > 0\). Um conjunto \(A' \subset \mathbb R^m\) é uma **\(r\)-cobertura** de \(A\) se, para todo \(a \in A\), existe um \(a' \in A'\) com \(\|a - a'\| \le r\). O **número de cobertura** \(N(r, A)\) é a quantidade de elementos da menor \(r\)-cobertura, e é \(+\infty\) se não existe nenhuma finita.

Os membros de \(A'\) são os substitutos, e daqui para a frente a gente chama cada um de **representante**. Veja uma classe pequena, de só seis regras, em duas mensagens. Os seis vetores de scores dela vêm em três montinhos.

[[diagram:cover]]

Três representantes resolvem com \(r = 0.5\). Será que dois resolveriam? Pegue um vetor de cada montinho: \((0.9, 0.8)\), \((-0.9, -0.9)\) e \((-0.2, 0.1)\). Quaisquer dois deles estão a mais de 1 de distância, então nenhum círculo de raio 0,5 pega dois deles. Logo, \(N(0.5, A) = 3\).


::: fold A distância e o número de cobertura, lidos com calma
::: formula
\[ \part{dist}{\|a - a'\|} = \part{root}{\sqrt{\part{sum}{\sum_{i=1}^{m}} \part{square}{(\part{gap}{a_i - a'_i})^2}}} \]

```python
import math

a, b = (0.9, 0.8), (0.8, 0.85)
total = <<sum|sum(<<square|(<<gap|x - y>>) ** 2>> for x, y in zip(a, b))>>
<<dist|distance>> = <<root|math.sqrt(total)>>
print(round(distance, 3))
```

```text
0.112
```

- gap: O quanto os dois vetores discordam na mensagem \(i\).
  Here: \(0.1\) na primeira mensagem e \(-0.05\) na segunda.
- square: Toda discordância conta como positiva.
  Here: \(0.01\) e \(0.0025\).
- sum: Some em todas as \(m\) mensagens.
  Here: \(0.0125\).
- root: Tire a raiz quadrada, para voltar às unidades de score.
  Here: \(0.112\).
- dist: A **norma euclidiana** da diferença, o comprimento dela em linha reta.
  Here: as duas listas estão a \(0.112\) uma da outra.
- all: **A distância entre dois vetores de scores é o comprimento de uma régua esticada entre eles.**
  Here: `0.112`.
:::

::: formula
\[ \part{n}{N(r, A)} = \part{min}{\min}\left\{ \part{size}{|A'|} : \part{cover}{A' \text{ é uma } r\text{-cobertura de } A} \right\} \]

- cover: A condição: todo vetor de scores está a no máximo \(r\) de algum representante.
  Here: os três meios dos montinhos passam com \(r = 0.5\).
- size: \(|A'|\) conta os representantes. As chaves juntam o tamanho de todas as coberturas, e os dois-pontos se leem “tal que”.
  Here: tamanhos 3, 4, 5 e maiores funcionam.
- min: Fique com o menor.
  Here: 3.
- n: O número de cobertura no raio \(r\).
  Here: \(N(0.5, A) = 3\).
- all: **O número de cobertura é a menor quantidade de representantes que deixa todo vetor de scores a no máximo \(r\) de um deles.**
  Here: \(N(0.5, A) = 3\).
:::
:::

Dois fatos saem de graça. Um raio menor nunca precisa de menos representantes. E, se todo vetor de scores está a no máximo \(c\) de um mesmo ponto, esse ponto sozinho é uma cobertura de raio \(c\): \(N(c, A) = 1\). Guarde bem esse segundo fato.

E os seus círculos no laboratório mostraram que \(N\) é *no máximo* a quantidade de círculos que você usou.

## Um conjunto achatado cabe numa grade

De volta aos dois pesos e a todas as \(m\) mensagens, digamos dez mil. A gente tem que cobrir um espaço com dez mil direções?

Não. Um vetor de scores é \(w_1\) vezes a lista dos valores de \(\psi_1\) mais \(w_2\) vezes a lista dos valores de \(\psi_2\). São só dois pesos. Então todos os vetores de scores ficam numa folha plana dentro de \(\mathbb R^m\), como uma folha de papel flutuando numa sala. Um pedaço plano desses, que passa pela origem, é um **subespaço**, e a quantidade de direções nele é a **dimensão** \(d\) dele. Quando um conjunto cabe num pedaço desses, com poucas direções, a gente diz que ele é achatado. Aqui \(d\) é 2 (ou menos, se por acaso as duas features disserem a mesma coisa).

Na folha, as distâncias são as distâncias comuns no papel. Todo score está entre \(-1\) e \(1\), então todo vetor de scores tem comprimento no máximo \(c = \sqrt m\). O conjunto de scores inteiro cabe num disco de raio \(c\).

Um disco você sabe cobrir: é só pôr uma grade por cima.

[[diagram:grid]]

**Proposição (cobrir um conjunto achatado).** Suponha que \(A \subset \mathbb R^m\) esteja num subespaço de dimensão \(d\), com \(\|a\| \le c\) para todo \(a \in A\). Então, para todo \(r > 0\), \(N(r, A) \le \lceil c \sqrt d / r \rceil^{d}\) e, quando \(r \le c\sqrt d\), isso é no máximo \((2 c \sqrt d / r)^{d}\).

::: formula
\[ \part{n}{N(r, A)} \le \part{tight}{\left\lceil \frac{\part{size}{c \sqrt d}}{r} \right\rceil^{d}} \le \part{round}{\left( \frac{2 c \sqrt d}{r} \right)^{d}} \]

```python
import math

c, d, r = math.sqrt(2), 2, 0.6
size = <<size|c * math.sqrt(d)>>
grid = <<tight|math.ceil(size / r) ** d>>
rounder = <<round|(2 * size / r) ** d>>
print(<<n|grid>>, round(rounder))
```

```text
16 44
```

- size: O tamanho do conjunto, \(c\), vezes \(\sqrt d\), porque os erros de arredondamento das \(d\) coordenadas se somam.
  Here: \(\sqrt 2 \cdot \sqrt 2 = 2\).
- tight: Pontos da grade por eixo, arredondados para cima até um número inteiro (é isso que o \(\lceil\cdot\rceil\) faz), elevados a \(d\): uma escolha por eixo.
  Here: \(\lceil 2 / 0.6 \rceil = 4\), então \(4^2 = 16\), a grade da figura.
- round: Uma cota mais frouxa, sem o arredondamento para cima, mais fácil de usar.
  Here: \((4 / 0.6)^2 \approx 44\).
- n: O número de cobertura: a menor cobertura só pode ser menor que a que a gente construiu.
  Here: no máximo 16.
- all: **Um conjunto achatado de dimensão \(d\) precisa de no máximo cerca de \((c/r)^d\) representantes, tirando um fator que só depende de \(d\).**
  Here: `16 44`.
:::

Procure o \(m\) nessa cota. Ele só aparece dentro do \(c\). Meça o raio em unidades de \(c\), como em “\(r = c/8\)”, e dez mensagens ou dez milhões precisam da mesma grade.

::: fold A prova: arredonde cada coordenada
Cada coordenada de um vetor de scores é no máximo o comprimento dele, então ela está em \([-c, c]\). Corte esse intervalo em \(n\) células iguais e arredonde para o meio de uma célula: o erro é no máximo meia célula, \(c/n\).

*Prova.* Seja \(v_1, \dots, v_d\) uma **base ortonormal** do subespaço (vetores de comprimento 1, em ângulo reto entre si), e escreva cada \(a \in A\) como \(a = \sum_{i=1}^d \alpha_i v_i\). Como os \(v_i\) são ortonormais, \(\|a\|^2 = \sum_i \alpha_i^2\), então cada \(|\alpha_i| \le \|a\| \le c\).

Seja \(n = \lceil c\sqrt d / r \rceil\), e seja \(G\) o conjunto dos \(n\) pontos médios das células de largura \(2c/n\) em \([-c, c]\). Seja \(A'\) o conjunto de todos os vetores \(\sum_i \alpha'_i v_i\) com todo \(\alpha'_i \in G\). Ele tem \(n^d\) elementos. Dado \(a \in A\), escolha para cada \(i\) o ponto médio \(\alpha'_i\) da célula que contém \(\alpha_i\), de modo que \(|\alpha_i - \alpha'_i| \le c/n\). Aí, com \(a' = \sum_i \alpha'_i v_i\),

\[ \|a - a'\|^2 = \sum_{i=1}^d (\alpha_i - \alpha'_i)^2 \le d \, \frac{c^2}{n^2} \le r^2. \]
Tip: A distância ao quadrado é a soma dos erros de arredondamento ao quadrado, que são d, cada um no máximo (c/n)², e o n foi escolhido grande o bastante para o total caber em r².

Então \(A'\) é uma \(r\)-cobertura com \(n^d\) elementos. Para a segunda cota, quando \(t = c\sqrt d / r \ge 1\), temos \(\lceil t \rceil < t + 1 \le 2t\). \(\blacksquare\)

A condição \(r \le c\sqrt d\) faz diferença: com um raio enorme, a fórmula arredondada cai abaixo de 1, e nenhum conjunto não vazio se cobre com menos de um representante.

Um programa que confere isso em pontos ao acaso do disco:

```python
import math, random

def grid_cover(c, d, r):
    n = math.ceil(c * math.sqrt(d) / r)
    width = 2 * c / n
    axis = [-c + width / 2 + j * width for j in range(n)]
    pts = [()]
    for _ in range(d):
        pts = [p + (t,) for p in pts for t in axis]
    return pts

c, d, r = math.sqrt(2), 2, 0.6
B = grid_cover(c, d, r)
rng = random.Random(0)
box = [(rng.uniform(-c, c), rng.uniform(-c, c))
       for _ in range(9000)]
A = [a for a in box if math.hypot(*a) <= c]
worst = max(min(math.dist(a, b) for b in B) for a in A)
print(len(B), round(worst, 3))
```

Ele imprime `16 0.498`: o mais distante de cerca de 7.000 pontos ao acaso está a 0,498 do ponto da grade dele, dentro de \(r = 0.6\).
:::

As coberturas também continuam valendo quando você desloca ou estica tudo. Dobre todo score dos seis vetores dos montinhos, e os mesmos três círculos, dobrados para raio 1, continuam cobrindo. Deslize todo score pela mesma quantidade, e os círculos deslizam junto. E, se você transformar scores em perdas com uma função que nunca estica uma diferença mais que \(\rho\) vezes (o \(\rho\)-Lipschitz da [lição 12a](../../12a-convexity/3-page/3-page.html)), os mesmos círculos cobrem as perdas com raio \(\rho r\).

::: fold Os dois lemas por trás disso, com as provas
**Lema (deslocar e esticar).** Para todo \(A \subset \mathbb R^m\), todo \(s > 0\) e todo \(a_0 \in \mathbb R^m\),

\[ N\big(s r, \{ s a + a_0 : a \in A \}\big) \le N(r, A) \quad \text{para todo } r > 0. \]
Tip: Estique todo vetor de scores por s e desloque, e não é preciso mais nenhum representante, com s vezes o raio.

*Prova.* Seja \(A'\) uma menor \(r\)-cobertura de \(A\) e \(B' = \{ s a' + a_0 : a' \in A' \}\), que tem no máximo \(|A'|\) elementos. Um membro do conjunto novo é \(s a + a_0\). Escolha \(a' \in A'\) com \(\|a - a'\| \le r\). Então \(\|(s a + a_0) - (s a' + a_0)\| = s\|a - a'\| \le s r\). \(\blacksquare\)

Então deslocar nunca muda um número de cobertura (aplique o lema com \(a_0\) e depois com \(-a_0\)) e, escrevendo \(sA = \{sa : a \in A\}\), \(N(r, sA) \le N(r/s, A)\).

Uma função \(\varphi\) em números é **\(\rho\)-Lipschitz** ([lição 12a](../../12a-convexity/3-page/3-page.html)) quando \(|\varphi(t) - \varphi(t')| \le \rho\, |t - t'|\) para todos \(t, t'\). Dê a cada mensagem a própria função desse tipo, \(\varphi_i\), escreva \(\varphi(a) = (\varphi_1(a_1), \dots, \varphi_m(a_m))\) e \(\varphi \circ A\) para o conjunto de todos os \(\varphi(a)\).

**Lema (perdas Lipschitz preservam coberturas).** Se toda \(\varphi_i\) é \(\rho\)-Lipschitz, então

\[ N(\rho r, \varphi \circ A) \le N(r, A) \quad \text{para todo } r > 0. \]
Tip: Depois de uma perda que estica no máximo ρ vezes, a mesma quantidade de representantes cobre os vetores de perdas com ρ vezes o raio.

*Prova.* Seja \(A'\) uma menor \(r\)-cobertura de \(A\) e \(B' = \varphi \circ A'\). Para \(a \in A\), escolha \(a' \in A'\) com \(\|a - a'\| \le r\). Então

\[ \|\varphi(a) - \varphi(a')\|^2 = \sum_{i=1}^m \big(\varphi_i(a_i) - \varphi_i(a'_i)\big)^2 \le \rho^2 \sum_{i=1}^m (a_i - a'_i)^2 \le (\rho r)^2. \]
Tip: Cada entrada se mexe no máximo ρ vezes o que se mexia antes, então a distância inteira também.

Então \(B'\) é uma \(\rho r\)-cobertura de \(\varphi \circ A\) com no máximo \(|A'|\) elementos. \(\blacksquare\)

Os dois lemas nos seis vetores dos montinhos. A perda é a rampa da lição 15b, que é 1-Lipschitz, com os rótulos spam (\(+1\)) na mensagem 1 e ok (\(-1\)) na mensagem 2.

```python
import math

A = [(0.9, 0.8), (0.7, 0.9), (-0.8, -0.6),
     (-0.9, -0.9), (0.1, -0.2), (-0.2, 0.1)]
B = [(0.8, 0.85), (-0.85, -0.75), (0.0, 0.0)]
def worst(A, B):
    return max(min(math.dist(a, b) for b in B) for a in A)

s, a0 = 0.5, (0.3, -0.1)
move = lambda v: tuple(s * x + o for x, o in zip(v, a0))
ramp = lambda t: min(1.0, max(0.0, 1 - t))
loss = lambda v: (ramp(v[0]), ramp(-v[1]))
for f in (lambda v: v, move, loss):
    print(round(worst([f(a) for a in A], [f(b) for b in B]), 3))
```

Ele imprime `0.224`, `0.112` e `0.224`: a pior distância cai pela metade junto com o esticamento, e as perdas não ficam mais longe umas das outras que os scores.
:::

## Uma cobertura, uma cota

Hora de colher o resultado. A complexidade de Rademacher de um conjunto de scores, da lição 26, é a média, sobre todos os sorteios de cara ou coroa \(\sigma\), da melhor soma com sinais, por mensagem:

::: formula
\[ \part{r}{R(A)} = \part{per}{\frac1m}\, \part{avg}{\mathbb E_{\sigma}}\left[ \part{sup}{\sup_{a \in A}} \part{sum}{\sum_{i=1}^m \sigma_i a_i} \right] \]

- sum: A soma com sinais, que também se escreve \(\langle \sigma, a \rangle\): ela é grande quando os scores são altos onde a moeda diz \(+1\).
  Here: um número por vetor e por sorteio.
- sup: O melhor do conjunto inteiro (num conjunto infinito, o supremo).
  Here: 1,7, 1,8, 0,3 e 0,3 nos quatro sorteios.
- avg: \(\mathbb E_\sigma\) tira a média sobre os sorteios.
  Here: \(1.025\).
- per: Por mensagem.
  Here: divida por 2.
- r: O quanto a classe consegue acompanhar sorteios.
  Here: 0,513.
- all: **Pegue o melhor seguidor de cada sorteio, tire a média e divida pelo número de mensagens.**
  Here: 0,513.
:::

Num conjunto finito, o lema de Massart dá uma cota. Na lição 26, cada vetor era medido a partir da média do conjunto. A gente quer medir a partir do zero, e a mesma prova permite: se \(A\) tem \(N\) vetores,

\[ R(A) \le \max_{a \in A} \|a\| \; \frac{\sqrt{2 \log N}}{m}. \]
Tip: Um conjunto finito não acompanha as moedas melhor que o vetor mais comprido dele vezes a raiz quadrada de duas vezes o log do tamanho, por mensagem.

::: fold Por que essa versão do lema de Massart está certa
*Prova.* Escreva \(L = \max_a \|a\|\). Se \(N = 1\) ou \(L = 0\), há um vetor só, a soma com sinais dele tem média 0, e os dois lados valem. Senão, para todo \(\lambda > 0\),

\[ m R(A) \le \frac{1}{\lambda} \log \sum_{a \in A} \mathbb E\, e^{\lambda \langle \sigma, a \rangle} = \frac{1}{\lambda} \log \sum_{a \in A} \prod_{i=1}^m \frac{e^{\lambda a_i} + e^{-\lambda a_i}}{2}. \]
Tip: O máximo é no máximo a soma das exponenciais, a média pode entrar no log, e moedas independentes transformam uma média num produto.

O máximo de \(\lambda\langle\sigma, a\rangle\) é no máximo \(\log \sum_a e^{\lambda \langle \sigma, a\rangle}\), e a desigualdade de Jensen leva a média para dentro do logaritmo, o que só pode aumentar o valor. Agora, \((e^t + e^{-t})/2 \le e^{t^2/2}\), então cada produto é no máximo \(e^{\lambda^2 \|a\|^2 / 2} \le e^{\lambda^2 L^2/2}\), e

\[ m R(A) \le \frac{\log N}{\lambda} + \frac{\lambda L^2}{2}. \]
Tip: Um termo encolhe quando λ cresce, e o outro cresce junto com ele.

Escolha \(\lambda = \sqrt{2 \log N} / L\). Os dois termos viram \(L\sqrt{\log N / 2}\), então \(mR(A) \le L\sqrt{2\log N}\). \(\blacksquare\)

Nos seis vetores dos montinhos, o mais comprido é \((-0.9, -0.9)\), de comprimento 1,27, e a cota é 1,205, com folga acima do valor verdadeiro, 0,513.

```python
import math

A = [(0.9, 0.8), (0.7, 0.9), (-0.8, -0.6),
     (-0.9, -0.9), (0.1, -0.2), (-0.2, 0.1)]
longest = max(math.hypot(*a) for a in A)
print(round(longest * math.sqrt(2 * math.log(len(A))) / 2, 3))
```

Ele imprime `1.205`.
:::

Agora o conjunto infinito. Pegue uma cobertura. Seja qual for o sorteio, o melhor vetor de scores \(a\) tem um representante \(a'\) a no máximo \(r\), e a soma com sinais dele se divide em duas:

\[ \langle \sigma, a \rangle = \langle \sigma, a' \rangle + \langle \sigma, a - a' \rangle. \]
Tip: A soma com sinais do melhor vetor é a do representante dele mais a da pequena sobra.

O Massart cuida do primeiro pedaço. O segundo vem de uma sobra de comprimento no máximo \(r\). Um vetor de sinais tem comprimento \(\sqrt m\) e, por Cauchy–Schwarz, uma soma com sinais é no máximo o produto dos dois comprimentos: no máximo \(\sqrt m\, r\). Divida por \(m\), e você tem uma cota.

**Proposição (cota de uma cobertura).** Suponha que todo \(a \in A\) tenha \(\|a\| \le c\). Então, para todo \(r > 0\),

::: formula
\[ \part{fit}{R(A)} \le \part{rounding}{\frac{r}{\sqrt m}} + \part{choose}{\part{long}{(c + r)} \, \frac{\part{log}{\sqrt{2 \log N(r, A)}}}{m}} \]

```python
import math

m = 10_000
c = math.sqrt(m)
r, N = c / 8, 144
rounding = <<rounding|r / math.sqrt(m)>>
long = <<long|c + r>>
choose = <<choose|long * <<log|math.sqrt(2 * math.log(N))>> / m>>
print(round(rounding, 4), round(choose, 4),
      <<fit|round(rounding + choose, 4)>>)
```

```text
0.125 0.0355 0.1605
```

- rounding: O preço de trocar um vetor pelo representante dele.
  Here: \(12.5 / 100 = 0.125\).
- long: O maior comprimento que um representante pode ter: ele está a no máximo \(r\) de um vetor que não passa de \(c\).
  Here: \(100 + 12.5\).
- log: O preço do Massart para escolher entre \(N(r, A)\) representantes.
  Here: \(\sqrt{2 \log 144} \approx 3.15\).
- choose: Comprimento vezes preço, por mensagem.
  Here: 0,0355.
- fit: O quanto o conjunto infinito inteiro consegue acompanhar as moedas.
  Here: no máximo 0,1605.
- all: **A classe não acompanha as moedas melhor que os representantes dela, mais um erro de arredondamento que encolhe com o raio.**
  Here: `0.125 0.0355 0.1605`.
:::

::: fold A prova por inteiro
*Prova.* Pegue uma menor \(r\)-cobertura e jogue fora todo representante que esteja a mais de \(r\) de todos os \(a \in A\). Ela continua sendo uma cobertura, com no máximo \(N(r, A)\) elementos, cada um de comprimento no máximo \(c + r\), pela desigualdade triangular. Chame essa cobertura de \(A'\) e, para cada \(a \in A\), seja \(\pi(a) \in A'\) um representante a no máximo \(r\) dele. Para um \(\sigma\) fixo e todo \(a\),

\[ \langle \sigma, a \rangle = \langle \sigma, \pi(a) \rangle + \langle \sigma, a - \pi(a) \rangle \le \max_{a' \in A'} \langle \sigma, a' \rangle + \sqrt m \, r. \]
Tip: A parte do representante é no máximo a do melhor representante, e a sobra é no máximo os dois comprimentos multiplicados.

O lado direito não depende de \(a\), então ele também limita o supremo. Tire a média sobre \(\sigma\), divida por \(m\) e aplique o lema de Massart a \(A'\). (Se \(N(r, A)\) é infinito, não há o que provar.) \(\blacksquare\)
:::

Experimente com \(m = 10{,}000\) rótulos e a contagem da grade no lugar de \(N(r, A)\). Pode fazer essa troca, porque uma contagem maior só deixa a cota maior.

| raio | reps. | arred. | escolha | total |
|---|---|---|---|---|
| \(c/2\) | 9 | 0,500 | 0,031 | 0,531 |
| \(c/8\) | 144 | 0,125 | 0,036 | 0,161 |
| \(c/64\) | 8.281 | 0,016 | 0,043 | 0,059 |
| \(c/1024\) | 2.099.601 | 0,001 | 0,054 | 0,055 |

Círculos grandes são grosseiros: o arredondamento domina. Círculos pequenos são precisos, mas o preço de escolher vai subindo.

::: fold O quanto isso é frouxo? Um mundo que dá para calcular exatamente
Pegue \(m = 10\) mensagens, uma feature que está “ligada” nas cinco primeiras e outra nas cinco últimas, e como conjunto de scores o disco inteiro de raio \(c = \sqrt{10}\) nessa folha. Ele contém todo vetor de scores de um filtro desses, então uma cota para o disco é uma cota para o filtro. As duas direções unitárias perpendiculares dele são \(v_1 = (1,1,1,1,1,0,0,0,0,0)/\sqrt 5\) e o espelho dela, \(v_2\). Para \(a\) na folha, \(\langle\sigma, a\rangle = \langle u, a\rangle\), em que \(u = \langle\sigma, v_1\rangle v_1 + \langle\sigma, v_2\rangle v_2\) é a sombra de \(\sigma\) na folha. Então a melhor soma com sinais é \(c\,\|u\|\), alcançada pelo vetor de comprimento \(c\) na direção de \(u\).

```python
import itertools, math

m, d = 10, 2
c = math.sqrt(m)
def shadow(s):
    return math.hypot(sum(s[:5]), sum(s[5:])) / math.sqrt(5)

flips = itertools.product([-1, 1], repeat=m)
R = c * sum(shadow(s) for s in flips) / 2 ** m / m
N = lambda r: math.ceil(c * math.sqrt(d) / r) ** d
one = lambda r: (r / math.sqrt(m)
                 + (c + r) * math.sqrt(2 * math.log(N(r))) / m)
best = min((one(i / 100), i / 100) for i in range(1, 400))
print(round(R, 3), round(best[0], 3), best[1])
```

Ele imprime `0.404 1.233 0.32`: o valor verdadeiro é 0,404, e a melhor cota de uma cobertura com as contagens da grade, no raio 0,32, é 1,233. É frouxa, mas está provada, e ninguém precisou visitar cada ajuste.
:::

## O primeiro filtro sai assinado

O teorema da lição 26, com uma perda entre 0 e 1, diz que, com probabilidade de pelo menos \(1 - \delta\) sobre os rótulos, *todo* ajuste tem risco verdadeiro no máximo igual ao risco de treino mais

\[ 2\,\mathbb E_{S'}\big[R(\text{perdas em } S')\big] + \sqrt{\frac{2\log(2/\delta)}{m}}. \]
Tip: Duas vezes o quanto as perdas acompanham as moedas, na média sobre lotes novos S′ de m mensagens, mais um termo de confiança por você ter um lote só.

A perda é a rampa da lição 15b (0 quando acerta com folga, 1 quando erra, uma reta inclinada no meio). Ela nunca estica uma diferença, então o lema da contração da lição 26 deixa os scores no lugar das perdas. E \(c = \sqrt m\) em *quaisquer* \(m\) mensagens, então uma cota que vale para todo lote vale para a média. Logo, o número que se soma ao risco de treino, a **diferença**, é no máximo isto, com uma cobertura de raio \(c/2^k\) e tamanho \(N_k\):

::: formula
\[ \begin{aligned} \part{gap}{\text{diferença}} \le{} & \part{two}{2} \Big( \part{round}{2^{-k}} + \part{list}{(1 + 2^{-k}) \sqrt{\tfrac{2 \log N_k}{m}}} \Big) \\ & + \part{conf}{\sqrt{\tfrac{2 \log(2/\delta)}{m}}} \end{aligned} \]

```python
import math

m, delta, k = 12_000, 0.05, 6
N = math.ceil(2 ** k * math.sqrt(2)) ** 2
rounding = <<round|2 ** -k>>
price = <<list|(1 + 2 ** -k) * math.sqrt(2 * math.log(N) / m)>>
conf = <<conf|math.sqrt(2 * math.log(2 / delta) / m)>>
print(<<gap|round(<<two|2 *>> (rounding + price) + conf, 4)>>)
```

```text
0.1348
```

- round: O termo de arredondamento \(r/\sqrt m\) da cota de uma cobertura, com \(r = c/2^k\).
  Here: \(1/64 \approx 0.0156\).
- list: O preço do Massart pela lista.
  Here: \(N_6 = 8{,}281\), o que dá 0,0394.
- two: Uma porção pelas suas mensagens, uma pelas novas.
  Here: \(2 \cdot 0.0550\).
- conf: O preço de ter um lote só de rótulos.
  Here: 0,0248.
- gap: O que o certificado soma ao risco de treino.
  Here: 0,1348.
- all: **A não ser num sorteio azarado de rótulos, o risco verdadeiro menos o risco de treino é no máximo duas vezes a cota de uma cobertura mais um termo de confiança.**
  Here: `0.1348`.
:::

O conselho assina uma diferença de 0,25 com \(\delta = 0.05\). Você tem 0,135 com 12.000 rótulos. **Uma cobertura, um raio, pronto.** Vá pegar um café.

## Aí chega a curva

O time volta com um filtro mais ousado: o score é **uma curva qualquer** sobre o score de pagamento da lição 19, um número de 0 a 1. A curva fica entre \(-1\) e \(1\) e não pode dar salto: um décimo a mais no score de pagamento mexe no score do filtro em no máximo 0,2.

Agora não tem os dois pesos, nem a folha plana. Ainda dá para contar uma cobertura? Desenhe a curva com degraus.

[[diagram:stair]]

Corte o eixo do pagamento em pedaços e guarde uma altura por pedaço, arredondada para uns poucos valores permitidos. Como a curva não pode saltar, cada degrau **desce um, fica ou sobe um**. Para ficar a no máximo \(1/2\) da curva em todo lugar, bastam quatro pedaços e cinco alturas: \(5 \cdot 3 \cdot 3 \cdot 3 = 135\) escadinhas. A no máximo \(1/4\): \(9 \cdot 3^7 = 19{,}683\). A no máximo \(1/8\): \(17 \cdot 3^{15}\), mais de 243 milhões.

No filtro achatado, cortar o raio pela metade multiplicava a lista por uns 4. Aqui o tamanho da lista é mais ou menos **elevado ao quadrado**. E o Massart multiplica o \(\sqrt{\log N}\) dessa lista pelo comprimento inteiro, \(c\). Círculos finos acabaram de ficar caros.

::: fold A contagem das escadinhas, provada
Suponha que \(f\) tome valores em \([-1, 1]\) com \(|f(x) - f(x')| \le 2|x - x'|\), e seja \(h = 2^{-k}\). Corte \([0, 1]\) em \(2^{k+1}\) pedaços de largura \(h/2\). Em cada pedaço, arredonde a altura da curva no meio para o múltiplo de \(h\) mais próximo (no empate, para baixo).

*Prova.* Todo ponto de um pedaço está a no máximo \(h/4\) do meio dele, então dali a curva se mexe no máximo \(h/2\), e o arredondamento soma no máximo \(h/2\). Logo, a escadinha fica a no máximo \(h\) da curva em todo lugar, e o vetor de scores dela em \(m\) mensagens está a no máximo \(\sqrt m\, h = c\,h\) do vetor da curva. Meios vizinhos estão a \(h/2\) um do outro, então as alturas da curva ali diferem no máximo em \(h\), e os valores arredondados diferem no máximo em um degrau. Há \(2^{k+1} + 1\) alturas para começar e 3 escolhas para cada pedaço seguinte, então

\[ N(c 2^{-k}, A) \le (2^{k+1} + 1) \cdot 3^{2^{k+1} - 1}. \]
Tip: Uma escolha livre da altura inicial e depois descer, ficar ou subir em cada pedaço seguinte.

\(\blacksquare\)
:::

## Pegue a estrada

Como se acha uma casa entre milhões? Não é numa lista gigante. Você vai até a cidade grande, depois até o bairro, depois até a rua, depois até a porta. Listas curtas, e trechos cada vez mais curtos.

Veja como fica numa reta, com \(c = 1\). O que você procura é o vetor que melhor acompanha este sorteio. Vamos chamar esse vetor de \(a^*\). Digamos que aqui ele vale 0,7. Existem coberturas de raio \(1/2\), \(1/4\), \(1/8\) e \(1/16\), e você pula para o representante mais próximo de cada uma, uma de cada vez.

[[diagram:trip]]

Então \(0.7 = 0.5 + 0.25 - 0.125 + 0.0625 + 0.0125\). Primeiro um valor grosseiro, depois correções cada vez menores, como uma foto que chega borrada e vai ganhando nitidez. Isso é **encadeamento** (*chaining*). Cada pulo \(b^{(k)} - b^{(k-1)}\) é um **elo**, e \(M\) é a **profundidade**, o número de níveis.

Com coberturas de raios \(c/2, c/4, \dots, c/2^M\), uma largada em \(b^{(0)} = 0\) e \(b^{(k)}\) o representante mais próximo de \(a^*\) no nível \(k\), a viagem vira uma conta exata:

::: formula
\[ \part{a}{a^*} = \part{last}{\big(a^* - b^{(M)}\big)} + \part{sum}{\sum_{k=1}^{M}} \part{link}{\big(b^{(k)} - b^{(k-1)}\big)} + \part{start}{b^{(0)}} \]

- link: Um trecho: da parada do nível \(k-1\) até a parada do nível \(k\).
  Here: \(0.5\), \(0.25\), \(-0.125\), \(0.0625\).
- sum: Todos os \(M\) trechos em sequência. As paradas do meio se cancelam aos pares, e por isso se chama **soma telescópica**.
  Here: \(0.6875\).
- last: O que sobra da parada mais fina até a porta.
  Here: \(0.0125\).
- start: Onde a viagem começa. Um ponto só, o zero, cobre tudo com raio \(c\).
  Here: 0.
- a: O vetor que você queria.
  Here: 0,7.
- all: **Todo vetor de scores é o último errinho dele mais os trechos que levaram até lá.**
  Here: 0,7.
:::

Por que isso ajudaria com a curva? Olhe um elo.

**Ele é curto.** As duas pontas estão perto de \(a^*\): a no máximo \(c/2^k\) e a no máximo \(c/2^{k-1}\). Então o comprimento dele é no máximo \(3c/2^k\).

**Ele vem de uma lista pequena.** Um elo liga um representante do nível \(k\) a um do nível \(k-1\), então há no máximo \(N_k^2\) elos possíveis, em que \(N_k = N(c/2^k, A)\).

::: guess
Você sorteia as moedas de novo. O melhor vetor \(a^*\) muda. O que mais muda?

- As coberturas: As coberturas são construídas só com o conjunto de scores, antes de qualquer moeda ser jogada.
- A lista de elos possíveis: Essa lista é formada por todos os pares de representantes de dois níveis vizinhos que estão perto o bastante. Não tem moeda ali.
+ Só os elos que você percorre: Isso. O mapa das estradas é impresso antes do sorteio. O sorteio só escolhe a sua rota.

---

Esse é o pulo do gato. O lema de Massart precisa de uma lista finita **fixada antes de as moedas serem jogadas**. Em cada nível, os elos possíveis são uma lista dessas.
:::

Então faça cada nível pagar o Massart: comprimento no máximo \(3c/2^k\), vezes \(\sqrt{2 \log (N_k^2)}\), sobre \(m\). Como \(\log(N^2) = 2 \log N\), isso dá \(6c\, 2^{-k} \sqrt{\log N_k} / m\). As listas enormes, dos níveis finos, só são multiplicadas por comprimentos minúsculos. Na curva, \(\log N_k\) mais ou menos dobra a cada nível, então a raiz dele cresce umas 1,4 vezes enquanto o comprimento cai pela metade: cada nível sai mais barato que o anterior.

O último erro, de \(b^{(M)}\) até \(a^*\), é tratado como antes: \(c\,2^{-M}/\sqrt m\).

A viagem pode começar de qualquer ponto central, que a gente chama de \(\bar a\). A nossa começa no 0.

**Proposição (cota do encadeamento).** Sejam \(A \subset \mathbb R^m\), \(c > 0\) e \(\bar a \in \mathbb R^m\) tais que \(\|a - \bar a\| \le c\) para todo \(a \in A\). Então, para todo inteiro \(M \ge 1\),

::: formula
\[ \part{fit}{R(A)} \le \part{last}{\frac{c \, 2^{-M}}{\sqrt m}} + \part{front}{\frac{6c}{m}} \part{sum}{\sum_{k=1}^{M}} \part{level}{\part{short}{2^{-k}} \sqrt{\log \part{n}{N\big(c 2^{-k}, A\big)}}} \]

```python
import math

m, d, M = 10_000, 2, 8
c = math.sqrt(m)
N = lambda r: <<n|math.ceil(c * math.sqrt(d) / r) ** d>>
levels = [<<level|<<short|2 ** -k>> * math.sqrt(math.log(N(c * 2 ** -k)))>>
          for k in range(1, M + 1)]
last = <<last|c * 2 ** -M / math.sqrt(m)>>
total = <<front|6 * c / m>> * <<sum|sum(levels)>>
print(<<fit|round(last + total, 4)>>)
```

```text
0.1132
```

- n: Quantos representantes o nível \(k\) precisa. O programa pode usar a contagem da grade: ela só deixa a cota maior.
  Here: 9, 36, 144, …, 131.769.
- short: Os elos caem pela metade a cada nível.
  Here: \(1/2, 1/4, \dots, 1/256\).
- level: Comprimento do elo vezes a raiz quadrada do log da lista.
  Here: 0,74 no nível 1, menos de 0,014 no nível 8.
- sum: Some os níveis.
  Here: \(1.82\).
- front: As constantes: 3 do comprimento do elo, 2 por os elos serem pares.
  Here: \(6 \cdot 100 / 10{,}000 = 0.06\).
- last: O arredondamento final, do representante mais fino até \(a^*\).
  Here: \(100 / 256 / 100 = 0.0039\).
- fit: A cota de quanto o conjunto consegue acompanhar as moedas.
  Here: 0,1132.
- all: **Uma classe não acompanha as moedas melhor que o último erro de arredondamento dela mais, nível a nível, um elo curto vezes um preço pequeno.**
  Here: `0.1132`.
:::

No seu filtro de dois pesos, isso dá 0,113, cerca do dobro do que deu um raio bem escolhido (0,055). **No filtro pequeno, a viagem perde.**

::: talk
**Cobertura Única:** O meu número é menor. Por que alguém iria de cidade em cidade?

**Encadeamento:** Então fique em casa. Agora ache uma escadinha para a curva numa lista só.

**Cobertura Única:** É só a lista ser fina o bastante.

**Encadeamento:** E essa lista é cobrada em cima do comprimento inteiro do seu vetor. Eu pago as listas finas só em pulos minúsculos.
:::

::: fold A prova por inteiro, em nove passos
O truque: fixe as coberturas primeiro, escreva o melhor vetor como uma corrente de elos e limite cada nível por um conjunto de elos que moeda nenhuma consegue mudar.

*Prova.*

::: steps
**Centre o conjunto.** Deslocar \(A\) por \(-\bar a\) não muda nenhum número de cobertura (lema do deslocamento) nem a complexidade de Rademacher (lição 26). Então suponha \(\bar a = 0\): todo \(a \in A\) tem \(\|a\| \le c\).

Why: um deslocamento fixo soma \(\langle\sigma, -\bar a\rangle\) a toda soma com sinais, e isso tem média zero.

**Construa as coberturas.** Seja \(B_0 = \{0\}\), uma \(c\)-cobertura de \(A\). Para \(k = 1, \dots, M\), seja \(B_k\) uma menor \(c 2^{-k}\)-cobertura, de modo que \(|B_k| = N(c2^{-k}, A)\).

Why: se um desses números é infinito, a cota é \(+\infty\), e não há o que provar.

**Escolha o melhor vetor.** Fixe \(\eta > 0\). Para cada \(\sigma\), escolha \(a^* \in A\) com \(\langle \sigma, a^* \rangle \ge \sup_{a\in A} \langle \sigma, a\rangle - \eta\) e, para cada \(k\), seja \(b^{(k)}\) um membro de \(B_k\) mais próximo de \(a^*\). Então \(\|a^* - b^{(k)}\| \le c 2^{-k}\) e \(b^{(0)} = 0\).

Why: um supremo pode não ser atingido, mas dá para chegar a \(\eta\) dele. O \(a^*\) e todos os \(b^{(k)}\) dependem de \(\sigma\).

**Os elos são curtos.**

\[ \|b^{(k)} - b^{(k-1)}\| \le \|b^{(k)} - a^*\| + \|a^* - b^{(k-1)}\| \le c2^{-k} + c 2^{-(k-1)} = 3c\,2^{-k}. \]
Tip: As duas pontas de um elo estão perto de a*, então o elo é no máximo as duas distâncias somadas.

Why: a desigualdade triangular.

**Os elos vêm de um conjunto fixo.** Seja \(\hat B_k = \{ b - b' : b \in B_k,\ b' \in B_{k-1},\ \|b - b'\| \le 3c 2^{-k} \}\). Então \(b^{(k)} - b^{(k-1)} \in \hat B_k\), seja qual for \(\sigma\), e \(|\hat B_k| \le |B_k| \cdot |B_{k-1}| \le N(c2^{-k}, A)^2\).

Why: no máximo um elemento por par, e um raio maior nunca precisa de mais representantes.

**Abra a soma telescópica.** \(a^* = (a^* - b^{(M)}) + \sum_{k=1}^M (b^{(k)} - b^{(k-1)})\), então

\[ m R(A) \le \mathbb E \langle \sigma, a^* - b^{(M)} \rangle + \sum_{k=1}^M \mathbb E \langle \sigma, b^{(k)} - b^{(k-1)} \rangle + \eta. \]
Tip: A média da melhor soma com sinais é no máximo a do último arredondamento, mais um termo por elo, mais a folga η.

Why: a escolha de \(a^*\) e depois a linearidade da soma com sinais e da média.

**O último arredondamento.** \(\langle \sigma, a^* - b^{(M)}\rangle \le \|\sigma\|\,\|a^* - b^{(M)}\| \le \sqrt m \, c 2^{-M}\).

Why: Cauchy–Schwarz, e \(\|\sigma\| = \sqrt m\).

**Cada nível, pelo Massart.** \(\langle \sigma, b^{(k)} - b^{(k-1)}\rangle \le \max_{u \in \hat B_k} \langle \sigma, u \rangle\), então

\[ \mathbb E \langle \sigma, b^{(k)} - b^{(k-1)}\rangle \le 3c 2^{-k} \sqrt{2 \log\big(N(c2^{-k}, A)^2\big)} = 6c 2^{-k} \sqrt{\log N(c2^{-k}, A)}. \]
Tip: Massart no conjunto fixo de elos: o comprimento deles vezes o preço de no máximo N² deles.

Why: \(\hat B_k\) foi fixado antes de \(\sigma\), \(\log(N^2) = 2\log N\) e \(\sqrt{2 \cdot 2} = 2\).

**Some tudo.**

\[ R(A) \le \frac{c\,2^{-M}}{\sqrt m} + \frac{6c}{m}\sum_{k=1}^M 2^{-k}\sqrt{\log N(c2^{-k}, A)} + \frac{\eta}{m}. \]
Tip: Os pedaços juntos, divididos por m.

Why: isso vale para todo \(\eta > 0\), então vale com \(\eta = 0\).
:::

\(\blacksquare\)

O menor \(c\) que dá para usar é \(\min_{\bar a} \max_{a \in A} \|a - \bar a\|\), mas qualquer \(c\) e qualquer centro que funcionem servem. E a prova só usou as coberturas através dos tamanhos delas, dentro do lema de Massart, cuja cota cresce com o tamanho. Então você pode pôr o tamanho de qualquer cobertura que tenha construído de verdade, como uma grade.
:::

::: fold Uma corrente no disco, desenhada e calculada
O mundo de dez mensagens de novo: um sorteio fixo, o melhor vetor dele, \(a^*\), e grades de raio \(c/2\), \(c/4\), \(c/8\).

[[diagram:chain]]

```python
import math

m, c = 10, math.sqrt(10)
sigma = (1, 1, -1, 1, 1, -1, -1, 1, -1, -1)
u = (sum(sigma[:5]) / 5 ** 0.5, sum(sigma[5:]) / 5 ** 0.5)
a_star = tuple(c * t / math.hypot(*u) for t in u)
def b(k):
    n = math.ceil(c * math.sqrt(2) / (c * 2 ** -k))
    width = 2 * c / n
    j = lambda t: min(n - 1, int((t + c) // width))
    return tuple(-c + width / 2 + width * j(t) for t in a_star)

chain = [(0.0, 0.0)] + [b(k) for k in range(1, 6)]
links = [math.dist(chain[k], chain[k - 1]) for k in range(1, 6)]
print([round(t, 2) for t in links])
print([round(3 * c * 2 ** -k, 2) for k in range(1, 6)])
```

Ele imprime os comprimentos dos elos `[2.98, 0.75, 0.37, 0.24, 0.1]` e os limites deles `[4.74, 2.37, 1.19, 0.59, 0.3]`: todo elo está dentro do limite. (Os vetores estão escritos nas duas coordenadas da folha, que mantêm todas as distâncias.)
:::

## Qual ferramenta, e quantos pulos?

Dois certificados estão esperando. O filtro de dois pesos voltou, só com 3.000 rótulos, e tem que mostrar uma diferença de no máximo 0,25. O filtro da curva aprende com os 5.000.000 de cliques do botão de spam ([lição 6b](../../06b-growth-function/3-page/3-page.html)), então o conselho pede mais dele: no máximo 0,03. A promessa desse filtro é sobre o que os usuários clicam, já que foi nisso que ele foi medido.

Para cada um, escolha a ferramenta e até onde ir com ela.

[[lab-act2]]

## O que você leva

::: recap
- Uma classe com infinitos ajustes pode ser coberta por uns poucos representantes, porque ajustes vizinhos dão quase os mesmos scores. \(N(r, A)\) é o mínimo que você precisa no raio \(r\).
- Uma classe achatada é coberta por uma grade pequena. Aí uma cobertura dá uma cota, arredondamento mais o preço do Massart, e isso bastou para assinar.
- Numa classe rica, como a das curvas livres, as listas finas explodem. O encadeamento pula do grosso para o fino e paga cada lista só num elo curto, fixado antes de as moedas serem jogadas.
:::

Os dois certificados estão assinados. O conselho faz mais um pedido: a empresa não para de comprar rótulos, então ele quer uma promessa da forma \(C/\sqrt m\), com um \(C\) que ninguém precise revisar. A corrente sem fim dá isso, até para as curvas: \(C \approx 22.4\). A cota de uma cobertura não consegue, porque o \(C\) dela continua crescendo com \(m\).

## O próximo bug

Na revisão, uma pessoa do time de pesquisa se recosta na cadeira. “Belo certificado. Lembra da promessa da lição 6a?”

Você lembra. Uma classe pode ser aprendida exatamente quando a dimensão VC dela é finita, com tamanhos de amostra de uma ordem precisa. Você aceitou a direção difícil sem ver a prova, e disseram que a prova viria mais para a frente.

“E a auditora vem aí. Ela vai querer as duas pontas: um piso, uma quantidade de rótulos tão pequena que nenhum aprendiz dá conta com menos, e um teto, uma quantidade que basta.” Você agora tem convergência uniforme, complexidade de Rademacher, o lema de Massart e coberturas. **Você consegue provar o teorema fundamental, nas duas direções, com as taxas exatas?**

## Ainda com fôlego?

Tudo daqui para baixo é para quando você voltar com calma: onde cada ferramenta ganha, até onde ir e umas coisas para experimentar.

### Quem ganha onde

Multiplique as duas cotas por \(\sqrt m\), de modo que uma constante queira dizer “cai como \(1/\sqrt m\)”. Para o filtro de dois pesos:

| rótulos | melhor cobertura única | corrente, qualquer profundidade |
|---|---|---|
| \(10^2\) | 4,33 | 11,02 |
| \(10^4\) | 5,26 | 11,02 |
| \(10^6\) | 6,12 | 11,02 |
| \(10^{12}\) | 8,14 | 11,02 |

As duas usam as contagens da grade. Para a diferença de 0,25, uma cobertura precisa de uns 2.600 rótulos, e a corrente, de uns 9.800. A cobertura única ganha em qualquer orçamento que você vá ver na vida. O número da cobertura única até vai subindo, como \(\sqrt{\log m}\), mas devagar.

::: fold O programa por trás da tabela
```python
import math

d = 2
def one_cover(m):
    c = math.sqrt(m)
    N = lambda r: math.ceil(c * math.sqrt(d) / r) ** d
    f = lambda r: r + (1 + r / c) * math.sqrt(2 * math.log(N(r)))
    return min(f(i / 100) for i in range(1, 400))

N_k = lambda k: math.ceil(2 ** k * math.sqrt(d)) ** d
chain = 6 * sum(2 ** -k * math.sqrt(math.log(N_k(k)))
                for k in range(1, 200))
for m in (10 ** 2, 10 ** 4, 10 ** 6, 10 ** 12):
    print(m, round(one_cover(m), 2), round(chain, 2))
```

Ele imprime `100 4.33 11.02`, `10000 5.26 11.02`, `1000000 6.12 11.02` e `1000000000000 8.14 11.02`.
:::

Com as curvas a história é outra:

```python
import math

def logN(k):
    return (math.log(2 ** (k + 1) + 1)
            + (2 ** (k + 1) - 1) * math.log(3))

chain = 6 * sum(2 ** -k * math.sqrt(logN(k))
                for k in range(1, 60))
for m in (10 ** 4, 10 ** 5, 10 ** 6, 10 ** 8):
    one = min(math.sqrt(m) * 2 ** -k
              + (1 + 2 ** -k) * math.sqrt(2 * logN(k))
              for k in range(40))
    print(m, round(one, 1), round(chain, 1))
```

Ele imprime `10000 15.5 22.4`, `100000 22.2 22.4`, `1000000 31.9 22.4` e `100000000 67.2 22.4`. A corrente passa à frente logo depois de 100.000 rótulos e não olha mais para trás. O número da cobertura única cresce como \(m^{1/6}\): a cota dela cai como \(m^{-1/3}\), e a da corrente, como \(m^{-1/2}\).

Às vezes classes especiais têm atalhos especiais que se saem melhor ainda. Numa classe achatada, o argumento do passeio aleatório da lição 26 dá \(c\sqrt d/m\). Nessas curvas, escrever cada uma como a largada dela mais uma soma de rampinhas traz de volta o Massart numa lista curta. A corrente não precisa dessa sorte, só das contagens.

### Até onde você deve ir?

Cada nível corta o último arredondamento pela metade e soma um pedágio. Escreva \(f(M)\) para o lado direito da cota do encadeamento e \(N_M = N(c2^{-M}, A)\). Então passar da profundidade \(M - 1\) para \(M\) muda o valor em

::: formula
\[ \part{change}{f(M) - f(M-1)} = \part{save}{\frac{c\,2^{-M}}{\sqrt m}} \Big( \part{toll}{\frac{6\sqrt{\log N_M}}{\sqrt m}} - \part{one}{1} \Big) \]

```python
import math

m, M = 100, 2
c = math.sqrt(m)
N_M = math.ceil(2 ** M * math.sqrt(2)) ** 2
save = <<save|c * 2 ** -M / math.sqrt(m)>>
toll = <<toll|6 * math.sqrt(math.log(N_M)) / math.sqrt(m)>>
print(<<change|round(save * (toll - <<one|1>>), 4)>>)
```

```text
0.034
```

- save: O que o último arredondamento economiza: ele era o dobro disso, e agora é isso.
  Here: \(0.25\).
- toll: A cobrança do nível novo, medida em unidades dessa economia.
  Here: \(6\sqrt{\log 36}/10 \approx 1.136\).
- one: A marca do empate.
  Here: o pedágio passa dela.
- change: Negativo quer dizer que o nível ajudou.
  Here: \(+0.034\), então o nível 2 atrapalhou.
- all: **Um nível ajuda exatamente quando \(6\sqrt{\log N_M} \le \sqrt m\).**
  Here: `0.034`.
:::

Então continue afinando enquanto o log da próxima lista for no máximo \(m/36\). As listas só crescem, então, quando um nível reprova no teste, todos os mais fundos reprovam também.

```python
import math

N_k = lambda k: math.ceil(2 ** k * math.sqrt(2)) ** 2
def best_depth(m):
    k = 0
    while 6 * math.sqrt(math.log(N_k(k + 1))) <= math.sqrt(m):
        k += 1
    return k

for m in (100, 400, 1_000, 10_000):
    print(m, best_depth(m))
```

Ele imprime `100 1`, `400 7`, `1000 19` e `10000 199`. Com 100 rótulos, a teoria paga um nível. Com dez mil, paga mais níveis do que os que fazem alguma diferença visível.

### Deixe a corrente seguir para sempre

Se o preço por nível cresce num ritmo constante, você pode deixar \(M\) ir até o infinito e sair com uma fórmula limpa.

::: fold A corrente infinita, e a fórmula para classes achatadas
**Corolário (corrente infinita).** Mantenha as premissas da cota do encadeamento e suponha que existam números \(\alpha, \beta > 0\) com \(\sqrt{\log N(c2^{-k}, A)} \le \alpha + \beta k\) para todo \(k \ge 1\). Então \(R(A) \le \frac{6c}{m}(\alpha + 2\beta)\).

::: formula
\[ \part{fit}{R(A)} \le \part{front}{\frac{6c}{m}}\,(\part{alpha}{\alpha} + \part{beta}{2\beta}) \]

```python
import math

c, m = 100.0, 10_000
alpha = math.sqrt(2 * math.log(2 * math.sqrt(2)))
beta = math.sqrt(2)
start = <<alpha|alpha>>
step = <<beta|2 * beta>>
print(<<fit|round(<<front|6 * c / m>> * (start + step), 4)>>)
```

```text
0.2562
```

- alpha: O preço inicial.
  Here: \(\alpha = 1.442\).
- beta: O preço a mais a cada corte pela metade, contado duas vezes.
  Here: \(2 \cdot 1.414\).
- front: As constantes da cota do encadeamento.
  Here: \(0.06\).
- fit: A cota da corrente sem fim.
  Here: \(0.2562\).
- all: **Se cada corte pela metade custa no máximo uma quantia fixa a mais, a corrente inteira, sem fim, custa \(6c/m\) vezes o começo mais duas vezes o passo.**
  Here: `0.2562`.
:::

*Prova.* Ponha \(\alpha + \beta k\) no lugar de cada raiz: \(R(A) \le c 2^{-M}/\sqrt m + (6c/m)\sum_{k=1}^M 2^{-k}(\alpha + \beta k)\) para todo \(M\). Quando \(M \to \infty\), o primeiro termo vai para 0. A primeira série, \(1/2 + 1/4 + \dots\), vale 1. Chame a segunda de \(T = \sum_k k 2^{-k}\). Então

\[ T - \frac T2 = \sum_{k \ge 1} k 2^{-k} - \sum_{k \ge 1} k 2^{-(k+1)} = \sum_{k\ge1} 2^{-k} = 1, \]
Tip: Alinhe a série com a metade dela mesma, e cada termo deixa para trás uma potência simples de um meio.

então \(T = 2\). \(\blacksquare\)

**Exemplo (uma classe achatada).** Suponha que \(A\) esteja num subespaço de dimensão \(d\) com \(\|a\| \le c\). No nível \(k\), o raio é no máximo \(c/2 \le c\sqrt d\), então \(N(c2^{-k}, A) \le (2^{k+1}\sqrt d)^d\). Aí, usando \(\sqrt{x + y} \le \sqrt x + \sqrt y\), \(\log 2 < 1\) e \(\sqrt k \le k\),

\[ \sqrt{\log N(c2^{-k}, A)} \le \sqrt{d \log(2\sqrt d)} + \sqrt d \, k. \]
Tip: A raiz do log se divide num preço inicial fixo e num preço a cada corte pela metade.

Então o corolário se aplica com \(\alpha = \sqrt{d \log(2 \sqrt d)}\) e \(\beta = \sqrt d\):

\[ R(A) \le \frac{6c}{m}\Big(\sqrt{d \log (2\sqrt d)} + 2 \sqrt d\Big). \]
Tip: Uma classe achatada não acompanha as moedas melhor que um número que só depende de d, vezes c sobre m.

No seu filtro, \(d = 2\) e \(c = \sqrt m\): \(R(A) \le 25.62/\sqrt m\).

```python
import math

d = 2
alpha = math.sqrt(d * math.log(2 * math.sqrt(d)))
beta = math.sqrt(d)
N_k = lambda k: (2 ** (k + 1) * math.sqrt(d)) ** d
ok = all(math.sqrt(math.log(N_k(k))) <= alpha + beta * k
         for k in range(1, 60))
const = 6 * (alpha + 2 * beta)
print(round(alpha, 3), round(beta, 3), ok, round(const, 2))
```

Ele imprime `1.442 1.414 True 25.62`.
:::

O preço de uma fórmula arrumadinha: com \(m = 10{,}000\), ela limita \(R(A)\) em 0,2562, mais que o dobro do 0,1102 que você consegue encadeando as contagens de verdade da grade. Para certificar com a fórmula a diferença de 0,25 do filtro de dois pesos, você precisaria de 46.600 rótulos. Quando precisar de um número, use as coberturas que você construiu.

### Em código

::: fold Pseudocódigo, custo e um desafio para montar
```
GridCover(c, d, r):
  n ← ceil(c · sqrt(d) / r)
  w ← 2c / n
  axis ← [−c + w/2 + j·w for j = 0..n−1]
  return toda d-upla de valores de axis

CoveringRadius(A, B):
  worst ← 0
  for a in A:
    worst ← max(worst, min sobre b em B de ‖a − b‖)
  return worst

ChainingBound(m, c, sizes):
  M ← len(sizes)
  s ← soma sobre k = 1..M de 2^(−k) · sqrt(log sizes[k])
  return c · 2^(−M) / sqrt(m) + (6c / m) · s

BestDepth(m, sizes):
  k ← 0
  while k < len(sizes) and 6 · sqrt(log sizes[k+1]) ≤ sqrt(m):
    k ← k + 1
  return k
```

**Custo.** O GridCover constrói \(n^d\) pontos de \(d\) coordenadas, então gasta \(O(d\,n^d)\) de tempo e de memória. A corrente raramente precisa dos pontos: a quantidade deles é uma continha, e o ponto da grade mais próximo de um vetor dado é um arredondamento de cada coordenada, \(O(d)\) sem guardar nada. É por isso que uma grade no nível 199 não custa nada, mesmo tendo uma quantidade astronômica de pontos. O CoveringRadius gasta \(O(|A|\,|B|\,d)\) de tempo e \(O(1)\) de memória extra, e só testa uma amostra: a prova da grade é a proposição. O ChainingBound e o BestDepth gastam \(O(M)\) de tempo, dados os tamanhos.

**Mão na massa.** Só a biblioteca padrão. Aqui `sizes[0]` é o tamanho da cobertura do nível 1.

```python
import math

A = [(0.9, 0.8), (0.7, 0.9), (-0.8, -0.6),
     (-0.9, -0.9), (0.1, -0.2), (-0.2, 0.1)]
B = [(0.8, 0.85), (-0.85, -0.75), (0.0, 0.0)]

def grid_cover(c, d, r): ...
def covering_radius(A, B): ...
def chaining_bound(m, c, sizes): ...
def best_depth(m, sizes): ...

if __name__ == "__main__":
    assert len(grid_cover(math.sqrt(2), 2, 0.6)) == 16
    assert round(covering_radius(A, B), 3) == 0.224
    m = 10_000
    c = math.sqrt(m)
    sizes = [len(grid_cover(c, 2, c * 2 ** -k))
             for k in range(1, 9)]
    assert sizes[:3] == [9, 36, 144]
    assert round(chaining_bound(m, c, sizes), 4) == 0.1132
    assert best_depth(1_000, sizes) == 8
    assert best_depth(100, sizes) == 1
```

1. Implemente as quatro funções. `best_depth` nunca vai mais fundo que os tamanhos que você dá a ela, e por isso devolve 8, e não 19, para \(m = 1{,}000\).
2. Reproduza a tabela de profundidades de “Até onde você deve ir?”.
3. Troque `len(grid_cover(...))` pela fórmula \(\lceil 2^k\sqrt d\rceil^d\), leve a profundidade até 200 e veja a cota se assentar em cerca de \(11.02/\sqrt m\).
4. Repita com \(d = 3\). Preveja primeiro a constante pela fórmula das classes achatadas e depois compare com o que as contagens da grade dão.
5. Uma grade com só \(2^k\) pontos por eixo serviria no raio \(c/2^k\), com \(d = 2\)?
:::

::: fold Resposta da pergunta 4
A fórmula das classes achatadas prevê \(C \approx 32.37\). Encadeando as contagens da grade, \(\lceil 2^k \sqrt 3\rceil^3\), a constante se assenta em cerca de 14,4.
:::

::: fold Resposta da pergunta 5
Não. Meia célula é \(c/2^k\) em *cada* coordenada, então um canto da célula está a \(\sqrt 2\, c/2^k\) do meio dela, mais longe que o raio. É preciso \(\lceil 2^k \sqrt 2 \rceil\) por eixo.
:::

### Onde o pessoal escorrega

::: questions
**Os representantes têm que ser ajustes da classe?** Não. A definição aceita quaisquer vetores de \(\mathbb R^m\). O representante do meio dos montinhos, \((0, 0)\), não é nenhum dos seis, e os pontos da grade fora do disco nem são vetores de scores. Se você fizer questão de membros do conjunto, pode precisar de mais representantes.

**Os números de cobertura crescem com o número de mensagens?** Num conjunto achatado, só através do \(c\). No raio \(c/8\), um disco numa folha precisa da mesma grade com dez mensagens ou com dez milhões.

**O encadeamento é sempre menor que uma cobertura só?** Não. No seu filtro achatado, uma cobertura dá o número menor. O encadeamento ganha no jeito como a cota se comporta quando \(m\) cresce, e nas classes ricas.

**Posso só sortear umas moedas e informar a média?** Imagine o mundo de dez mensagens crescido para 9.900 mensagens, cada feature ligada em metade delas. O valor verdadeiro para o disco dele é cerca de 0,0126, e uma amostra de sorteios provavelmente cairia perto. Ainda não é prova: uma estimativa ao acaso pode sair baixa, e o formulário pede um teto.
:::

### Teste o que ficou

Escreva as suas respostas, com o raciocínio, antes de abrir.

1. Seja \(A\) um conjunto finito de \(N\) vetores a no máximo \(c\) da origem. Quanto é \(N(r, A)\) para \(r\) muito pequeno? O que a cota do encadeamento dá quando \(M \to \infty\), e como isso se compara com o lema de Massart aplicado direto a \(A\)?

::: fold Resposta da pergunta 1
\(A\) cobre a si mesmo em qualquer raio, então \(N(r, A) \le N\), com igualdade quando \(r\) fica abaixo da metade da menor distância entre membros. Então a cota do encadeamento é no máximo \(\frac{6c}{m}\sqrt{\log N}\sum_k 2^{-k} = 6c\sqrt{\log N}/m\). O Massart dá \(c\sqrt{2\log N}/m\), que é \(6/\sqrt2 \approx 4.2\) vezes menor que esse teto. Não há contradição: os dois são tetos, e quando muitos membros ficam juntinhos a corrente pode sair bem abaixo do próprio teto, até abaixo do Massart. O encadeamento paga constantes para dar conta de conjuntos em que o Massart nem pode ser aplicado.
:::

2. Por que a prova precisa que o elo esteja num conjunto fixado de antemão? Não basta saber que ele é curto? E de onde vem o 6?

::: fold Resposta da pergunta 2
O elo depende de \(\sigma\). Sabendo só o comprimento dele, sobra o Cauchy–Schwarz, que cobra \(\sqrt m\) vezes o comprimento em todo nível e joga o ganho fora. Com todos os elos possíveis em \(\hat B_k\), fixados antes do sorteio, o Massart limita a média do melhor deles. O 6 é 3, do comprimento do elo \(c2^{-k} + c2^{-(k-1)}\), vezes 2, de \(\sqrt{2 \log N^2} = 2\sqrt{\log N}\).
:::

3. Um filtro com três features tem scores em \([-1, 1]\), então \(c = \sqrt m\). Pela fórmula das classes achatadas, qual constante \(C\) dá \(R(A) \le C/\sqrt m\), e quantos rótulos deixam isso em no máximo 0,1?

::: fold Resposta da pergunta 3
\(\alpha = \sqrt{3 \log(2\sqrt 3)} \approx 1.931\), \(\beta = \sqrt 3 \approx 1.732\), então \(C = 6(\alpha + 2\beta) \approx 32.37\), e \(32.37/\sqrt m \le 0.1\) pede \(m \ge 104{,}772\).
:::

### Problemas

1. **As coberturas não têm como ser muito menores que a grade.** Seja \(A\) o disco inteiro de raio \(c\) num subespaço de dimensão \(d\). Prove que \(N(r, A) \ge (c/r)^d\). A que distância isso fica da contagem da grade quando \(d = 2\)?

::: fold Primeira dica do problema 1
Tudo o que está a no máximo \(r\) de algum representante tem que conter, junto, o disco. Primeiro projete os representantes no subespaço: isso nunca aumenta uma distância.
:::

::: fold Segunda dica do problema 1
Compare volumes em \(d\) dimensões.
:::

::: fold Solução do problema 1
Os representantes projetados continuam cobrindo. As \(N\) regiões redondas de raio \(r\) têm volume total de no máximo \(N r^d V_d\), com \(V_d\) o volume no raio 1, e isso tem que ser pelo menos \(c^d V_d\). Então \(N \ge (c/r)^d\). Com \(d = 2\), a grade usa \(\lceil c\sqrt2/r\rceil^2\), cerca do dobro: em \(r = c/8\), 144 contra um piso de 64.
:::

2. **Cubra as perdas direto.** Use o lema de Lipschitz e a proposição do conjunto achatado nos vetores de perdas rampa do filtro de duas features, encadeie os vetores (com o centro no vetor que é todo \(1/2\)) e compare a diferença em \(m = 12{,}000\) com a de encadear os scores, que dá 0,226.

::: fold Primeira dica do problema 2
Os vetores de perdas ficam em \([0, 1]^m\), a no máximo \(\sqrt m/2\) do centro. Então a corrente começa em \(c' = \sqrt m/2\).
:::

::: fold Segunda dica do problema 2
A rampa é 1-Lipschitz, então \(N(c'2^{-k}, \text{perdas}) \le N(c'2^{-k}, A) \le \lceil 2^{k+1}\sqrt 2\rceil^2\).
:::

::: fold Solução do problema 2
A corrente sem fim dá \(R \le \frac{3}{\sqrt m}\sum_k 2^{-k}\sqrt{\log \lceil 2^{k+1}\sqrt2\rceil^2} \approx 6.572/\sqrt m\). A diferença em 12.000 é cerca de 0,145, contra 0,226 de encadear os scores: o conjunto de perdas tem só metade da largura.
:::

3. **Uma feature.** Para \(d = 1\), ache a constante das classes achatadas e os rótulos que ela precisa para uma diferença de 0,25 com \(\delta = 0.05\). Depois use os números de cobertura verdadeiros de um segmento de comprimento \(2c\) e faça de novo.

::: fold Primeira dica do problema 3
\(\alpha = \sqrt{\log 2}\) e \(\beta = 1\).
:::

::: fold Segunda dica do problema 3
Um segmento de comprimento \(2c\) precisa de \(N(r, A) = \lceil c/r\rceil\) pontos, como na sua reta.
:::

::: fold Solução do problema 3
A constante é \(6(\alpha + 2\beta) \approx 17.00\), e \((2 \cdot 17.00 + \sqrt{2\log 40})/\sqrt m \le 0.25\) pede \(m \ge 21{,}559\). Com as contagens verdadeiras, \(N(c2^{-k}, A) = 2^k\), a constante encadeada é \(6\sum_k 2^{-k}\sqrt{k \log 2} \approx 6.73\), e cerca de 4.187 rótulos bastam.
:::
