# Provando o teorema fundamental

## A auditora marca a data

A pergunta da revisão agora tem data. O filtro de intervalo da [lição 6a](../../06a-vc-dimension/3-page/3-page.html), que chama uma mensagem de spam quando o score de spam dela cai dentro de um intervalo aprendido (dimensão VC \(d = 2\)), passa pela primeira auditoria de fora na sexta. O certificado dele tem duas linhas, e cada uma promete um filtro que erra no máximo \(\varepsilon = 0.1\) a mais que o melhor intervalo, com confiança \(1 - \delta = 0.95\):

- a **linha sem ruído**, para caixas de entrada em que um intervalo separa mesmo o spam do resto: **76 rótulos**;
- a **linha com ruído**, para caixas compartilhadas, em que os usuários discordam: **500 rótulos**.

Alguém do seu time tirou esses números do teorema fundamental da lição 6a, que dá o formato da resposta e esconde duas constantes. Essa pessoa colocou 1 nas duas. A auditora lê o certificado duas vezes e larga a caneta. “Cadê a prova de que 1 funciona? E como vocês sabem que menos rótulos não davam conta?”

Ai. Ela está pedindo as duas metades de uma frase só: **com rótulos suficientes você está seguro, e com menos ninguém consegue estar.** Uma quantidade de rótulos que está provado que basta é um **teto**. Uma quantidade abaixo da qual todo aprendiz (o programa que aprende com os exemplos) está em apuros é um **piso**. Hoje você prova os dois, e começa pela metade que parece impossível. Como dá para provar alguma coisa sobre todos os aprendizes que existem, inclusive os que ninguém escreveu ainda?

::: fold De onde vieram 76 e 500, e as palavras que a gente vai usar
A classe dos intervalos tem **dimensão VC** \(d = 2\): duas mensagens dá para rotular de todos os jeitos possíveis, três nunca. A lição 6a promete que, a menos das constantes, você precisa de \((d + \log(1/\delta))/\varepsilon^2\) rótulos quando eles têm ruído, e de até \((d \log(1/\varepsilon) + \log(1/\delta))/\varepsilon\) quando algum intervalo é perfeito. Na lição inteira, \(\log\) é o logaritmo natural e \(e \approx 2.718\). No Python, os decimais levam ponto no lugar da vírgula.

```python
from math import log

d, eps, delta = 2, 0.1, 0.05
agnostic_shape = (d + log(1 / delta)) / eps ** 2
realizable_shape = (d * log(1 / eps) + log(1 / delta)) / eps
print(round(agnostic_shape), round(realizable_shape))
```

Ele imprime `500 76`.

As outras palavras, de lições anteriores. Uma **classe de hipóteses** \(\mathcal H\) é um conjunto de regras \(h: \mathcal X \to \{0, 1\}\), em que \(\mathcal X\) contém as mensagens e 1 quer dizer spam. Uma classe **fragmenta** um conjunto \(C\) de mensagens quando as regras dela rotulam essas mensagens de todos os \(2^{|C|}\) jeitos, e \(d\) é o tamanho do maior conjunto que ela fragmenta. Uma **sequência de treino** \(S \sim \mathcal D^m\) são \(m\) exemplos \(z_i = (x_i, y_i)\) sorteados i.i.d. de uma distribuição \(\mathcal D\). O **risco verdadeiro** \(L_{\mathcal D}(h)\) é a chance de \(h\) errar o rótulo de um exemplo novo, o **risco empírico** \(L_S(h)\) é a fração de \(S\) que ela erra, e a **ERM** devolve uma regra com o menor risco empírico. Um aprendiz \(A\) devolve a regra \(A(S)\), e o quanto ela fica atrás da melhor da classe é o **erro de estimação** dele:

\[ L_{\mathcal D}(A(S)) - \min_{h \in \mathcal H} L_{\mathcal D}(h) \]
Tip: O quanto a regra do aprendiz é pior que a melhor regra que ele podia ter escolhido, as duas julgadas em mensagens novas.

Se o melhor intervalo erra em 12% das mensagens com ruído e o seu, em 15%, o erro de estimação é 0,03. Uma execução é uma **falha** quando ele passa de \(\varepsilon\). A **complexidade amostral** \(m_{\mathcal H}(\varepsilon, \delta)\) é a menor quantidade de exemplos com a qual algum aprendiz falha com probabilidade no máximo \(\delta\), para toda \(\mathcal D\) (lição 3). Quando alguma regra de \(\mathcal H\) é perfeita (o caso **realizável**), falha quer dizer risco verdadeiro acima de \(\varepsilon\). Um teto é uma cota superior para \(m_{\mathcal H}\), provada para um aprendiz. Um piso é uma cota inferior, e tem que valer para todos eles.
:::

## Um caso para detetive

Aqui está a menor encrenca possível. Uma mensagem (vamos chamar de \(c\)) chega numa caixa compartilhada várias e várias vezes. Os usuários discordam sobre ela. Exatamente uma de duas coisas é verdade:

- o **mundo spam**: cada usuário diz que é spam com chance 55%;
- o **mundo ok**: cada usuário diz que é spam com chance 45%.

É uma moeda levemente torta, e você não sabe para que lado. Você recebe \(m\) jogadas (rótulos) e diz qual é o mundo. Se você errar o mundo, o seu filtro erra 55% das vezes quando dava para errar 45%: um erro de estimação de exatamente \(0.55 - 0.45 = 0.1\).

::: guess
Com 100 rótulos nessa única mensagem, com que frequência o melhor detetive possível ainda erra?

- Quase nunca, menos de 1%: Cem parece um monte. Só que 55 e 45 são muito próximos, e uma leva de 100 balança uns 5 para cima ou para baixo.
+ Cerca de 16%: Isso. Um caso em cada seis, com cem rótulos numa mensagem só.
- Quase metade das vezes: Isso seria dizer que os rótulos não ensinam nada. Eles ensinam, só que devagar.

---

Cerca de 16%. Com 10 rótulos é 38%, e só com 1.000 cai finalmente abaixo de 0,1%. Agora tente você.
:::

[[detective]]

## Por que nenhum detetive se sai melhor

Você provavelmente jogou do jeito óbvio: vá com a maioria e, no empate, jogue uma moeda. Será que uma coisa mais esperta ajudaria? Pesar a ordem dos rótulos, procurar sequências?

Comece com dois rótulos, que é pequeno o bastante para contar. Dois rótulos de spam seguidos, que a gente escreve JJ, aparecem com chance \(0.55^2 = 0.3025\) no mundo spam e \(0.45^2 = 0.2025\) no mundo ok. (Como no laboratório, J é spam, de *junk*, e K é ok, de *keep*.)

| rótulos vistos | JJ | JK | KJ | KK |
|---|---|---|---|---|
| chance no mundo spam | 0,3025 | 0,2475 | 0,2475 | 0,2025 |
| chance no mundo ok | 0,2025 | 0,2475 | 0,2475 | 0,3025 |

Não importa o que a sua regra diga ao ver JJ, ela erra num desses mundos, e nesse mundo JJ acontece com chance de pelo menos 0,2025, o **menor** dos dois números da coluna. Toda coluna cobra esse pedágio de você.

::: pencil
Some o menor número de cada coluna e divida por dois (os dois mundos são igualmente prováveis nos seus jogos). Depois faça o mesmo com um rótulo só. O que o segundo rótulo comprou?

:::: answer Confira a sua resposta
Dois rótulos: \((0.2025 + 0.2475 + 0.2475 + 0.2025)/2 = 0.45\). Um rótulo: \((0.45 + 0.45)/2 = 0.45\). O segundo rótulo não comprou **nada**. Quando ele concorda com o primeiro, você já ia dizer a mesma coisa, e quando discorda, você fica no empate.
::::
:::

A soma dos números menores é a **sobreposição** dos dois mundos. Escreva \(y\) para uma lista inteira de rótulos, \(P_1(y)\) para a chance dela no mundo spam e \(P_0(y)\) para a chance dela no mundo ok. Uma regra \(g\) lê \(y\) e diz um mundo, \(g(y)\). No pior dos dois mundos, essa regra erra pelo menos tanto quanto na média deles, e essa média é pelo menos a metade dos pedágios:

::: formula
\[ \part{worst}{\max_{b \in \{0,1\}} P_b[g(y) \neq b]} \ge \part{half}{\frac12} \part{sum}{\sum_{y}} \part{small}{\min\big(P_1(y), P_0(y)\big)} \]

```python
P1 = [0.3025, 0.2475, 0.2475, 0.2025]    # JJ JK KJ KK
P0 = [0.2025, 0.2475, 0.2475, 0.3025]
g = [1, 1, 0, 0]                # uma regra: confie no primeiro
wrong1 = sum(p for p, say in zip(P1, g) if say != 1)
wrong0 = sum(p for p, say in zip(P0, g) if say != 0)
<<worst|worst = max(wrong1, wrong0)>>
tolls = <<small|[min(p, q) for p, q in zip(P1, P0)]>>
floor = <<half|0.5>> * <<sum|sum(tolls)>>
print(round(worst, 4), round(floor, 4))
```

```text
0.45 0.45
```

- small: Um pedágio: a chance dessa lista no mundo em que ela é mais rara.
  Here: 0,2025 para JJ.
- sum: Um pedágio para cada lista possível de \(m\) rótulos, \(2^m\) delas.
  Here: os quatro pedágios somam 0,9.
- half: Os dois mundos dividem a conta.
  Here: 0,45.
- worst: \(P_b[g(y) \neq b]\) é a chance de a regra dizer o mundo errado quando o mundo \(b\) é o verdadeiro. O \(\max\) pega o pior mundo.
  Here: “confie no primeiro rótulo” erra 45% das vezes nos dois.
- all: **Seja qual for a regra que você escreva, um dos dois mundos faz ela errar pelo menos a metade da sobreposição das vezes.**
  Here: e o voto da maioria paga exatamente isso, nem um centavo a mais.
:::

Essa última linha é o pulo do gato. A maioria escolhe o mundo em que a lista é mais provável, então paga só o pedágio. **Nenhum aprendiz, por mais esperto que seja, ganha dela.** E o pedágio encolhe devagar, porque os dois mundos demoram muito para ficar com caras diferentes:

[[diagram:two-worlds]]

Devagar quanto? Um lema curto sobre a sobreposição, no bloco dobrado abaixo, dá um número. Escreva \(\varepsilon = 0.1\) para a diferença entre 55% e 45%. Toda regra erra, num mundo ou no outro, com probabilidade de pelo menos

\[ \frac12 \left( 1 - \sqrt{1 - e^{-2m\varepsilon^2}} \right) \]
Tip: Nenhuma regra consegue errar menos que isso, e o valor só depende de m vezes épsilon ao quadrado: m rótulos, e épsilon a diferença entre 55% e 45%.
Formal: Vale para \(\varepsilon^2 \le \frac12\).

Fique olhando para o \(m\varepsilon^2\), porque a taxa inteira mora ali. Faça a moeda ser 51 contra 49 no lugar de 55 contra 45: a diferença encolhe cinco vezes, então você precisa de **25 vezes** mais jogadas. Uns 2.500 rótulos para ter a mesma certeza que 100 davam antes. É daí que vem o \(1/\varepsilon^2\) do teorema.

::: fold O lema da sobreposição, e como a exponencial entra
Para duas distribuições num conjunto finito, some as médias geométricas das duas probabilidades: \(B = \sum_y \sqrt{P(y)Q(y)}\). Esse é o **coeficiente de Bhattacharyya**. Ele é 1 quando as distribuições são idênticas e 0 quando elas nunca se sobrepõem.

**O lema da sobreposição.** Para quaisquer duas distribuições de probabilidade \(P, Q\) num conjunto finito,

::: formula
\[ \part{over}{\sum_y \min\big(P(y), Q(y)\big)} \ge 1 - \sqrt{1 - \part{b}{B}^2} \]

```python
from math import sqrt

P = [0.3025, 0.2475, 0.2475, 0.2025]
Q = [0.2025, 0.2475, 0.2475, 0.3025]
<<b|B = sum(sqrt(p * q) for p, q in zip(P, Q))>>
over = <<over|sum(min(p, q) for p, q in zip(P, Q))>>
print(round(over, 4), round(1 - sqrt(1 - B**2), 4))
```

```text
0.9 0.8589
```

- b: O quanto os dois mundos se parecem, de 0 a 1.
  Here: \(B = 0.99\), muito parecidos.
- over: A massa em comum, a soma dos pedágios.
  Here: 0,9 com dois rótulos.
- all: **Duas distribuições que se parecem no sentido da raiz quadrada têm que dividir muita massa.**
  Here: pelo menos 0,8589, e o valor verdadeiro é 0,9.
:::

*Prova.* Três passos curtos. Primeiro, \(\min(p, q) = \frac12(p + q - |p - q|)\), a média menos a metade da diferença. Cada distribuição soma 1, então \(\sum_y \min(P, Q) = 1 - \frac12 \sum_y |P(y) - Q(y)|\).

Segundo, fatore cada diferença, \(|p - q| = |\sqrt p - \sqrt q| \, (\sqrt p + \sqrt q)\), e aplique a **desigualdade de Cauchy–Schwarz**, \(\sum_y u_y v_y \le \sqrt{\sum_y u_y^2} \, \sqrt{\sum_y v_y^2}\):

\[ \sum_y |P(y) - Q(y)| \le \sqrt{\sum_y \big(\sqrt{P(y)} - \sqrt{Q(y)}\big)^2} \, \sqrt{\sum_y \big(\sqrt{P(y)} + \sqrt{Q(y)}\big)^2} \]
Tip: A diferença total entre as duas distribuições é no máximo o produto de duas raízes de somas, uma das diferenças e outra das somas das raízes quadradas.

Terceiro, \((\sqrt p - \sqrt q)^2 = p + q - 2\sqrt{pq}\) soma \(2 - 2B\), e \((\sqrt p + \sqrt q)^2\) soma \(2 + 2B\). Então \(\sum_y |P - Q| \le \sqrt{(2 - 2B)(2 + 2B)} = 2\sqrt{1 - B^2}\). Ponha isso no primeiro passo. \(\blacksquare\)

**Para os nossos dois mundos**, uma soma sobre todas as listas de um produto sobre os rótulos se fatora num produto de somas sobre um rótulo só:

\[ B = \prod_{i=1}^{m} \left( \sqrt{\tfrac{1 + \varepsilon}{2} \cdot \tfrac{1 - \varepsilon}{2}} + \sqrt{\tfrac{1 - \varepsilon}{2} \cdot \tfrac{1 + \varepsilon}{2}} \right) = (1 - \varepsilon^2)^{m/2} \]
Tip: Cada rótulo multiplica a semelhança dos dois mundos pelo mesmo número, um pouco menor que 1.

Então toda regra, num dos mundos, erra com probabilidade de pelo menos

\[ \frac12 \left( 1 - \sqrt{1 - (1 - \varepsilon^2)^m} \right) \]
Tip: A metade da sobreposição, com o lema e o B ao quadrado colocados.

**De uma potência para uma exponencial.** Para \(0 \le x \le \frac12\),

\[ \log(1 - x) \ge -\frac{x}{1 - x} \ge -2x \]
Tip: Para x pequeno, o logaritmo de um menos x não fica abaixo de menos 2x.

O primeiro passo vale porque \(\log \frac{1}{1 - x} = \log\left(1 + \frac{x}{1 - x}\right) \le \frac{x}{1 - x}\), usando \(\log(1 + u) \le u\). O segundo vale porque \(1 - x \ge \frac12\). Então, se \(\varepsilon^2 \le \frac12\), temos \((1 - \varepsilon^2)^m \ge e^{-2m\varepsilon^2}\). A função \(u \mapsto \frac12(1 - \sqrt{1 - u})\) cresce com \(u\), o que dá a cota com a exponencial.

**Confira contra os números exatos**, agrupando as listas por quantos rótulos de spam elas têm:

```python
from math import comb, sqrt

def overlap(m, eps):
    hi, lo = (1 + eps) / 2, (1 - eps) / 2
    sum_min = bc = 0.0
    for k in range(m + 1):
        p1 = hi**k * lo**(m - k)
        p0 = lo**k * hi**(m - k)
        sum_min += comb(m, k) * min(p1, p0)
        bc += comb(m, k) * sqrt(p1 * p0)
    return sum_min, bc
for m in (10, 80):
    sum_min, bc = overlap(m, 0.1)
    print(m, round(sum_min / 2, 4), round(bc, 4),
          round((1 - 0.1**2) ** (m / 2), 4),
          round((1 - sqrt(1 - bc**2)) / 2, 4))
```

Ele imprime `10 0.3786 0.951 0.951 0.3454` e `80 0.1857 0.669 0.669 0.1284`. Depois do \(m\) vem a metade da sobreposição, que é a taxa de erro exata do voto da maioria. Depois o \(B\) por força bruta e pela fórmula, que concordam. Por último o piso do lema, bem abaixo.
:::

::: fold As mesmas taxas de erro por simulação
```python
import random
from math import comb

def vote_loss(k, m):
    return 1 if 2 * k > m else 0.5 if 2 * k == m else 0
def exact_fail(m, eps):
    p = (1 - eps) / 2
    return sum(comb(m, k) * p**k * (1 - p)**(m - k)
               * vote_loss(k, m) for k in range(m + 1))
rng, eps, trials = random.Random(1), 0.1, 20_000
for m in (10, 80, 300):
    wrong = [sum(rng.random() < (1 - eps) / 2 for _ in range(m))
             for _ in range(trials)]
    sim = sum(vote_loss(k, m) for k in wrong) / trials
    print(m, round(sim, 3), round(exact_fail(m, eps), 3))
```

Ele imprime

```
10 0.376 0.379
80 0.185 0.186
300 0.04 0.041
```

Cada linha: rótulos, a taxa de erro em 20.000 jogos simulados e a exata.
:::

Vire do avesso a ideia de que o erro não cai mais depressa que isso, e você tem um piso.

**O piso com rótulos com ruído, parte da confiança.** Suponha que \(\mathcal H\) tenha dimensão VC pelo menos 1, e que \(0 < \varepsilon < 1/\sqrt2\) e \(0 < \delta < 1/4\). Então todo aprendiz precisa, para alguma distribuição, de

::: formula
\[ \part{m}{m_{\mathcal H}(\varepsilon, \delta)} \ge \frac{\part{top}{\log\big(1/(4\delta)\big)}}{\part{bot}{2\varepsilon^2}} \]

```python
from math import log

eps, delta = 0.1, 0.05
top = <<top|log(1 / (4 * delta))>>
bot = <<bot|2 * eps**2>>
m = <<m|top / bot>>
print(round(m, 2))
```

```text
80.47
```

- top: O preço da confiança. Ele só cresce com o logaritmo de \(1/\delta\).
  Here: \(\log 5 \approx 1.61\).
- bot: O preço da acurácia, o quadrado da diferença entre os mundos.
  Here: \(2 \cdot 0.01 = 0.02\).
- m: Com menos rótulos que isso, nenhum aprendiz consegue prometer. Isso não diz que essa quantidade basta.
  Here: 80,47.
- all: **Com menos rótulos que isso, todo aprendiz tem um mundo em que ele falha mais que \(\delta\) das vezes.**
  Here: 80 rótulos não dão conta. Os seus 500 estão acima do piso, o que ainda não faz deles suficientes.
:::

A classe só precisa saber dizer tanto “spam” quanto “ok” sobre uma mensagem. Qualquer classe com uma escolha a fazer sabe.

::: fold A prova completa, com as letras miúdas do “mais que épsilon”
Os dois mundos, formalmente. Escolha uma mensagem \(c\) que alguma \(h^+ \in \mathcal H\) chama de spam e alguma \(h^- \in \mathcal H\) chama de ok. Para \(b \in \{0, 1\}\), o mundo \(\mathcal D_b\) põe toda a probabilidade em dois exemplos:

\[ \mathcal D_b\big((c, b)\big) = \frac{1 + \varepsilon}{2}, \qquad \mathcal D_b\big((c, 1 - b)\big) = \frac{1 - \varepsilon}{2} \]
Tip: No mundo b, a mensagem c leva o rótulo b um pouco mais da metade das vezes.

O risco verdadeiro de \(h\) só depende de \(h(c)\): é \((1 - \varepsilon)/2\) se \(h(c) = b\) e \((1 + \varepsilon)/2\) se não. Como \(h^+\) e \(h^-\) estão as duas em \(\mathcal H\), o melhor da classe é \((1 - \varepsilon)/2\), então

\[ L_{\mathcal D_b}(A(S)) - \min_{h \in \mathcal H} L_{\mathcal D_b}(h) = \varepsilon \cdot \mathbb 1\big[A(S)(c) \neq b\big] \]
Tip: O aprendiz paga épsilon se a regra dele diz o mundo errado em c, e nada se não diz. A indicadora, aquele 1 com traço duplo, vale 1 quando a frase entre colchetes é verdadeira.

Uma sequência de treino são \(m\) cópias de \(c\) com rótulos \(y \in \{0,1\}^m\), então um aprendiz é uma regra de palpite \(g(y) = A(S)(c)\). Um aprendiz que joga as próprias moedas é uma mistura de regras dessas. Para cada regra, a média nos dois mundos é pelo menos a metade da sobreposição, então para a mistura também, e o pior mundo é pelo menos a média. \(P_b(y)\) multiplica \((1+\varepsilon)/2\) para cada rótulo igual a \(b\) e \((1-\varepsilon)/2\) para cada um dos outros. Então

::: steps
\[ \max_{b} P_b[g(y) \neq b] \ge \frac12 \Big( P_1[g(y) = 0] + P_0[g(y) = 1] \Big) \]
Tip: O pior de dois números é pelo menos a média deles.
Why: um máximo nunca fica abaixo da média.

\[ = \frac12 \sum_{y} \Big( P_1(y) \, \mathbb 1[g(y) = 0] + P_0(y) \, \mathbb 1[g(y) = 1] \Big) \ge \frac12 \sum_y \min\big(P_1(y), P_0(y)\big) \]
Tip: Escrito lista por lista: em cada lista exatamente uma indicadora vale 1, e o termo que ela guarda é pelo menos a menor probabilidade.
Why: cada probabilidade é uma soma sobre todas as \(2^m\) listas em que \(g\) erra.
:::

**O “maior que” estrito.** Falha quer dizer erro de estimação *maior que* \(\varepsilon\), e esses mundos cobram exatamente \(\varepsilon\). Então suponha

\[ m < \frac{\log\big(1/(4\delta)\big)}{2\varepsilon^2} \]
Tip: Há menos rótulos do que o piso pede.

O lado direito encolhe de forma contínua quando \(\varepsilon\) cresce e está estritamente acima de \(m\), então existe um \(\varepsilon'\) com \(\varepsilon < \varepsilon' < 1/\sqrt2\) e ainda \(m < \log(1/(4\delta))/(2\varepsilon'^2)\). Construa os dois mundos com \(\varepsilon'\). Um palpite errado agora custa \(\varepsilon' > \varepsilon\), uma falha de verdade. Como \(\varepsilon'^2 < \frac12\), num dos mundos o aprendiz erra com probabilidade de pelo menos \(\frac12(1 - \sqrt{1 - e^{-2m\varepsilon'^2}})\). A condição diz que \(2m\varepsilon'^2 < \log(1/(4\delta))\), então \(e^{-2m\varepsilon'^2} > 4\delta\), e essa probabilidade é estritamente maior que \(\frac12(1 - \sqrt{1 - 4\delta})\). Por fim, \(\frac12(1 - \sqrt{1 - 4\delta}) \ge \delta\): rearrumando, \(\sqrt{1 - 4\delta} \le 1 - 2\delta\), os dois lados não negativos porque \(\delta < 1/4\), e elevar ao quadrado dá \(1 - 4\delta \le 1 - 4\delta + 4\delta^2\), que é verdade. Então o aprendiz falha com probabilidade maior que \(\delta\). \(\blacksquare\)

```python
from math import exp, log, sqrt

xs = [k / 1000 for k in range(0, 501)]
print(all(log(1 - x) >= -2 * x for x in xs))
deltas = [k / 1000 for k in range(1, 250)]
print(all((1 - sqrt(1 - 4 * dl)) / 2 >= dl for dl in deltas))
eps, delta = 0.1, 0.05
print(round(log(1 / (4 * delta)) / (2 * eps**2), 2))
m = 80
floor_bound = (1 - sqrt(1 - exp(-2 * m * eps**2))) / 2
print(round(floor_bound, 4), floor_bound > delta)
```

Ele imprime `True`, `True`, `80.47` e depois `0.0533 True`: as duas desigualdades valem numa grade fina e, com 80 rótulos, a taxa de erro provada, 0,0533, fica logo acima de \(\delta = 0.05\). O melhor aprendiz na verdade erra 0,186 das vezes ali. A prova é bem folgada.
:::

## Dez moedas de uma vez

Uma mensagem só fez você pagar pela confiança, o \(\log(1/\delta)\). Onde entra o \(d\)? O adversário fica ambicioso. Ele pega \(d\) mensagens que a classe fragmenta e esconde uma moeda torta em **cada uma**, com a própria direção secreta e uma inclinação \(\rho\) (a letra grega rô): o rótulo vai para aquele lado com chance \((1 + \rho)/2\). As mensagens chegam ao acaso, então os seus \(m\) rótulos ficam espalhados, uns \(m/d\) por moeda. Cada moeda que você erra custa \(\rho/d\) de risco verdadeiro.

Será que as jogadas de uma moeda ajudam com outra? Não: as direções foram sorteadas de forma independente. Então você tem \(d\) casos de detetive separados, cada um só com a parte dele dos rótulos.

[[lab]]

Então o que conta são os rótulos **por moeda**. Você precisa de uns \(1/\rho^2\) para cada uma das \(d\) moedas, uns \(d/\rho^2\) ao todo, e aí está o \(d\) do teorema.

**O piso com rótulos com ruído, parte da dimensão.** Suponha que \(\mathcal H\) tenha dimensão VC \(d \ge 1\), e que \(0 < \varepsilon \le 1/(8\sqrt2)\) e \(0 < \delta < 1/7\). Se \(m < d/(512\varepsilon^2)\), todo aprendiz falha com probabilidade maior que \(1/7 > \delta\) em alguma distribuição.

A prova em três frases. Se a média sobre todos os \(2^d\) ajustes secretos é ruim, pelo menos um ajuste é ruim. Nessa média, o voto da maioria é o melhor aprendiz, moeda por moeda, e com poucos rótulos ele ainda erra muitas moedas. Como o erro nunca passa de \(\rho\), uma média alta dessas não tem como vir de uns poucos casos enormes, então o erro precisa ser grande muitas vezes.

::: fold A prova completa para d moedas, em quatro passos
Seja \(C = \{c_1, \dots, c_d\}\) fragmentado por \(\mathcal H\), seja \([d] = \{1, \dots, d\}\) e seja \(0 < \rho \le 1/\sqrt2\). Para cada \(b \in \{0, 1\}^d\), o mundo \(\mathcal D_b\) é

\[ \mathcal D_b\big((c_i, b_i)\big) = \frac1d \cdot \frac{1 + \rho}{2}, \qquad \mathcal D_b\big((c_i, 1 - b_i)\big) = \frac1d \cdot \frac{1 - \rho}{2}, \qquad i \in [d] \]
Tip: Sorteie uma das d mensagens ao acaso e depois rotule na direção dela com chance um mais rô, sobre dois.

**A identidade do risco.** Para toda \(f: \mathcal X \to \{0,1\}\),

\[ L_{\mathcal D_b}(f) - \min_{h \in \mathcal H} L_{\mathcal D_b}(h) = \rho \cdot \frac{\left| \{ i \in [d] : f(c_i) \neq b_i \} \right|}{d} \]
Tip: O erro de estimação é rô vezes a fração de mensagens que f entende ao contrário.

*Prova.* Em \(c_i\), \(f\) erra com chance \((1 - \rho)/2\) se \(f(c_i) = b_i\), e \((1 + \rho)/2\) se não. Nenhuma regra faz melhor que \((1-\rho)/2\) em mensagem nenhuma e, como \(C\) é fragmentado, alguma \(h \in \mathcal H\) tem \(h(c_i) = b_i\) para todo \(i\). Então cada mensagem ao contrário soma \(\frac1d\left(\frac{1+\rho}{2} - \frac{1-\rho}{2}\right) = \frac{\rho}{d}\). \(\blacksquare\)

```python
d, rho = 3, 0.2
b, f = (1, 0, 1), (1, 1, 0)

def risk(g):
    total = 0.0
    for i in range(d):
        for y in (0, 1):
            p_y = (1 + rho) / 2 if y == b[i] else (1 - rho) / 2
            total += p_y / d * (g[i] != y)
    return total
mismatches = sum(f_i != b_i for f_i, b_i in zip(f, b))
print(round(risk(b), 4), round(risk(f), 4))
print(round(risk(f) - risk(b), 4), round(rho * mismatches / d, 4))
```

Ele imprime `0.4 0.5333` e `0.1333 0.1333`: a melhor regra erra 40% das vezes, \(f\) tem duas das três ao contrário, e a diferença é \(0.2 \cdot 2/3\).

**Passo 1: tire a média sobre os mundos.** Escolha \(b\) uniformemente ao acaso entre todos os \(2^d\). O pior mundo é pelo menos o mundo médio (o truque da lição 5):

\[ \max_{b} \mathbb E_{S \sim \mathcal D_b^m}\left[ L_{\mathcal D_b}(A(S)) - \min_{h \in \mathcal H} L_{\mathcal D_b}(h) \right] \ge \frac{\rho}{d} \sum_{i=1}^{d} \mathbb E_{b} \, \mathbb E_{S} \, \mathbb 1\big[A(S)(c_i) \neq b_i\big] \]
Tip: O custo esperado no pior mundo é pelo menos rô sobre d vezes a quantidade esperada de mensagens adivinhadas ao contrário num mundo ao acaso.
Formal: A identidade do risco e depois a linearidade da esperança.

Para sortear \(S\), primeiro escolha qual mensagem é cada exemplo, \(j = (j_1, \dots, j_m)\) uniforme em \([d]\), o que não depende de \(b\). Depois sorteie cada rótulo pendendo para \(b_{j_r}\).

**Passo 2: uma mensagem de cada vez.** Fixe \(j\) e uma mensagem \(i\). Suponha que \(n_i\) exemplos caiam em \(c_i\), com rótulos \(y^I\), e chame todos os outros rótulos de \(y^{\neg I}\). Os rótulos \(y^I\) só dependem de \(b_i\), os outros só das outras direções, e as coordenadas de um \(b\) uniforme são moedas honestas independentes. Então \((b_i, y^I)\) é independente de \(y^{\neg I}\): os outros rótulos não dizem nada sobre \(b_i\). Para cada valor deles, o aprendiz enfrenta o jogo dos dois mundos com \(n_i\) rótulos e inclinação \(\rho\), então

\[ \mathbb E_{b} \, \mathbb E_{y} \, \mathbb 1\big[A(S)(c_i) \neq b_i\big] \ge \frac12 \sum_{y^I} \min\big(P(y^I \mid b_i = 1), P(y^I \mid b_i = 0)\big) \ge \frac12\left(1 - \sqrt{1 - e^{-2\rho^2 n_i}}\right) \]
Tip: Na mensagem i, na média sobre as duas direções dela, qualquer aprendiz erra pelo menos a metade da sobreposição das vezes, e o lema da sobreposição põe um piso nisso. A barra dentro do P se lê “dado que”.

Com \(n_i = 0\), os dois lados são \(\frac12\). A primeira desigualdade é uma igualdade para o **voto da maioria**, que em cada mensagem segue a direção para onde aponta a maior parte dos rótulos dela, com uma moeda no empate (também chamada de regra de **máxima verossimilhança**, porque diz a direção que deixa os rótulos mais prováveis). Dá para conferir esse “melhor” por força bruta: três rótulos dão 8 listas e \(2^8 = 256\) regras.

```python
from itertools import product

n, rho = 3, 0.2
ys = list(product([0, 1], repeat=n))
def p(y, b):
    hits = sum(t == b for t in y)
    return ((1 + rho) / 2)**hits * ((1 - rho) / 2)**(n - hits)
def error(g):
    return sum(0.5 * p(y, b) * (g[k] != b)
               for k, y in enumerate(ys) for b in (0, 1))
rules = list(product([0, 1], repeat=len(ys)))
best = min(error(g) for g in rules)
majority = tuple(int(2 * sum(y) > n) for y in ys)
print(len(rules), round(best, 4), round(error(majority), 4))
```

Ele imprime `256 0.352 0.352`: a melhor das 256 regras erra 35,2% das vezes, e o voto da maioria é essa melhor.

**Passo 3: de \(n_i\) para \(m/d\).** Primeiro, \(1 - e^{-a} \le a\) para \(a \ge 0\), então a cota por mensagem é pelo menos \(\frac12(1 - \sqrt{2\rho^2 n_i})\). Segundo, para um \(X\) aleatório não negativo, \(\mathbb E[\sqrt X] \le \sqrt{\mathbb E[X]}\) (**desigualdade de Jensen**; prova: a variância de \(\sqrt X\) nunca é negativa, então \((\mathbb E \sqrt X)^2 \le \mathbb E[X]\)). Cada exemplo cai em \(c_i\) com chance \(\frac1d\), então \(\mathbb E_j[n_i] = m/d\), e

\[ \mathbb E_j \left[ \frac12\left(1 - \sqrt{2\rho^2 n_i}\right) \right] \ge \frac12\left(1 - \sqrt{\frac{2\rho^2 m}{d}}\right) \]
Tip: Na média sobre onde os rótulos caem, a cota só precisa da quantidade média de rótulos por mensagem, m sobre d.

```python
from math import comb, sqrt

d, m = 10, 30
p = 1 / d
mean_root = sum(comb(m, n) * p**n * (1 - p)**(m - n) * sqrt(n)
                for n in range(m + 1))
print(round(mean_root, 4), round(sqrt(m / d), 4))
```

Ele imprime `1.6413 1.7321`: com 30 rótulos em 10 mensagens, a média de \(\sqrt{n_i}\) fica abaixo de \(\sqrt 3\). Somando as \(d\) mensagens do passo 1:

::: formula
\[ \part{err}{\max_{b} \mathbb E_{S}\left[ L_{\mathcal D_b}(A(S)) - \min_{h \in \mathcal H} L_{\mathcal D_b}(h) \right]} \ge \part{half}{\frac{\rho}{2}} \left( 1 - \part{root}{\sqrt{\frac{2\rho^2 m}{d}}} \right) \]

```python
from math import sqrt

rho, m, d = 0.2, 30, 10
half = <<half|rho / 2>>
root = <<root|sqrt(2 * rho**2 * m / d)>>
print(<<err|round(half * (1 - root), 4)>>)
```

```text
0.051
```

- half: O que um aprendiz que não sabe nada paga na média: metade das moedas erradas, \(\rho/d\) cada.
  Here: 0,1.
- root: O quanto os rótulos conseguem comprar de volta. Depende dos rótulos por mensagem vezes a inclinação ao quadrado.
  Here: \(\sqrt{0.24} \approx 0.49\).
- err: O erro de estimação esperado no pior dos \(2^d\) mundos.
  Here: pelo menos 0,051.
- all: **Com poucos rótulos por moeda, todo aprendiz paga uma boa parte do que o chute puro pagaria.**
  Here: pelo menos a metade.
:::

Então, se \(m < d/(8\rho^2)\), a raiz quadrada fica abaixo de \(\frac12\), e o erro de estimação esperado passa de \(\rho/4\).

**Passo 4: de uma média para uma probabilidade.** O erro poderia ser enorme raramente e minúsculo no resto. Só que enorme ele não pode ser: é no máximo \(\rho\).

**Um lema da média limitada.** Se \(Z\) toma valores em \([0, 1]\) e \(0 < a < 1\), então \(\mathbb P[Z > a] \ge (\mathbb E[Z] - a)/(1 - a)\).

*Prova.* Seja \(q = \mathbb P[Z > a]\). Então \(\mathbb E[Z] \le a(1 - q) + q\), que rearrumado é a afirmação. \(\blacksquare\)

Pegue \(Z\) = erro de estimação sobre \(\rho\), no pior mundo, de modo que \(\mathbb E[Z] > \frac14\). Escolha \(\rho = 8\varepsilon\) e \(a = \varepsilon/\rho = \frac18\):

\[ \mathbb P\left[ L_{\mathcal D_b}(A(S)) - \min_{h} L_{\mathcal D_b}(h) > \varepsilon \right] = \mathbb P\left[ Z > \tfrac18 \right] > \frac{\frac14 - \frac18}{1 - \frac18} = \frac17 \]
Tip: No pior mundo, o aprendiz falha mais de uma vez em cada sete.

A condição \(\rho \le 1/\sqrt2\) vira \(\varepsilon \le 1/(8\sqrt2) \approx 0.088\), e \(m < d/(8\rho^2)\) vira \(m < d/(512\varepsilon^2)\). \(\blacksquare\)

O 512 é feio: esta prova desperdiça constante sem dó. O que importa é o formato \(d/\varepsilon^2\).
:::

::: fold As dez moedas por simulação, e a figura
[[diagram:d-coins]]

```python
import random
from math import sqrt

d, rho, trials = 10, 0.2, 4_000
rng = random.Random(2)
def wrong_fraction(m):
    b = [rng.randint(0, 1) for _ in range(d)]
    votes = [0] * d
    for _ in range(m):
        i = rng.randrange(d)
        y = b[i] if rng.random() < (1 + rho) / 2 else 1 - b[i]
        votes[i] += 1 if y == 1 else -1
    guess = [int(v > 0) if v else rng.randint(0, 1)
             for v in votes]
    return sum(g != t for g, t in zip(guess, b)) / d
for m in (10, 30, 100):
    sim = sum(wrong_fraction(m) for _ in range(trials)) / trials
    bound = (1 - sqrt(2 * rho**2 * m / d)) / 2
    print(m, round(sim, 3), round(bound, 3))
```

Ele imprime

```
10 0.433 0.359
30 0.368 0.255
100 0.265 0.053
```

Cada linha: rótulos, a fração de moedas que o voto da maioria erra em 4.000 jogos e o piso provado para essa fração, \(\frac12(1 - \sqrt{2\rho^2 m/d})\). O piso passa de um quarto em \(m = d/(8\rho^2) = 31.25\).
:::

Junte os dois pisos, e você tem a metade de baixo do teorema fundamental.

::: formula
\[ \part{m}{m_{\mathcal H}(\varepsilon, \delta)} \ge \frac{\part{d}{d} + \part{conf}{\log(1/\delta)}}{\part{bot}{1024\,\varepsilon^2}} \]

```python
from math import log

d, eps, delta = 100, 0.05, 0.05
conf = <<conf|log(1 / delta)>>
bot = <<bot|1024 * eps**2>>
m = (<<d|d>> + conf) / bot
print(<<m|round(m, 1)>>)
```

```text
40.2
```

- d: A quantidade de moedas que o adversário consegue esconder.
  Here: 100.
- conf: A parte de uma moeda só, o preço da confiança.
  Here: \(\log 20 \approx 3\).
- bot: Uma constante arrumadinha para as duas partes, e o quadrado da acurácia.
  Here: \(1024 \cdot 0.0025 = 2.56\).
- m: Nenhum aprendiz se vira com menos.
  Here: 40,2. Deixar a fórmula bonitinha tem custo: os dois pisos separados dão 322 e 78.
- all: **Com rótulos com ruído, para \(\varepsilon \le 1/(8\sqrt2)\) e \(\delta \le 1/8\), nenhum aprendiz consegue com menos que \((d + \log(1/\delta))/(1024\varepsilon^2)\) rótulos.**
  Here: essa é a constante de baixo da lição 6a para o aprendizado com ruído: \(1/1024\).
:::

**Com menos, ninguém consegue estar seguro.** É metade da frase, provada.

::: fold Juntando os dois pisos, e o piso para a convergência uniforme
Para \(\delta \le 1/8\) as duas partes valem, então \(m_{\mathcal H}\) é pelo menos o maior piso, e portanto pelo menos a média deles. Além disso, \(\log(1/\delta) \ge 3 \log 2\), então \(\log 4 \le \frac23 \log(1/\delta)\) e \(\log(1/(4\delta)) \ge \frac13 \log(1/\delta)\). Então

\[ m_{\mathcal H}(\varepsilon, \delta) \ge \frac12 \left( \frac{\log(1/\delta)}{6\varepsilon^2} + \frac{d}{512\varepsilon^2} \right) \ge \frac{d + \log(1/\delta)}{1024\,\varepsilon^2} \]
Tip: A média dos dois pisos, e depois os dois pedaços encolhidos para a constante menor.

```python
from math import log, sqrt

def floor_log(eps, delta):
    return log(1 / (4 * delta)) / (2 * eps**2)
def floor_d(eps, d):
    return d / (512 * eps**2)
markov = (1 / 4 - 1 / 8) / (1 - 1 / 8)
print(round(markov, 4), round(1 / (8 * sqrt(2)), 4))
eps, delta, d = 0.05, 0.05, 100
print(round(floor_log(eps, delta)), round(floor_d(eps, d)),
      round((d + log(1 / delta)) / (1024 * eps**2)))
```

Ele imprime `0.1429 0.0884` (o \(1/7\) e o maior \(\varepsilon\) permitido) e depois `322 78 40`. No \(\varepsilon = 0.1\) do certificado, a parte da dimensão não vale, mas a da confiança vale.

A lição 6a enuncia o piso também para a convergência uniforme, e ele sai daqui. A ERM aprende com \(m^{\mathrm{UC}}(\varepsilon/2, \delta)\) exemplos (lição 4), então \(m^{\mathrm{UC}}(\varepsilon, \delta) \ge m_{\mathcal H}(2\varepsilon, \delta)\), que é pelo menos \((d + \log(1/\delta))/(4096\,\varepsilon^2)\) quando \(2\varepsilon \le 1/(8\sqrt2)\) e \(\delta \le 1/8\).
:::

## E-mail sem ruído sai mais barato

Agora a outra metade: com rótulos suficientes, você está seguro. Na linha sem ruído, algum intervalo \(c\) é perfeito, então não há o que pesar: um erro no treino, e a regra está **fora**. Uma regra ruim só sobrevive se nenhuma mensagem de treino cair onde ela erra.

Esse lugar é a **região de erro** dela, as mensagens em que \(h\) e \(c\) discordam, escrita \(h \,\triangle\, c\). A probabilidade dela é exatamente o risco verdadeiro de \(h\).

[[diagram:symmetric-difference]]

Então as suas mensagens de treino só precisam **acertar** toda região de erro com probabilidade \(\varepsilon\) ou mais. Pontos que fazem isso são uma **\(\varepsilon\)-rede** (*\(\varepsilon\)-net*): fina o bastante para nenhum peixe grande passar.

**Definição (\(\varepsilon\)-rede).** Seja \(\mathcal R\) uma classe de subconjuntos de \(\mathcal X\) e \(\mathcal D\) uma distribuição sobre \(\mathcal X\). Uma sequência de pontos \(S\) é uma **\(\varepsilon\)-rede** para \(\mathcal R\) com respeito a \(\mathcal D\) quando

\[ \forall r \in \mathcal R: \quad \mathcal D(r) \ge \varepsilon \;\Rightarrow\; r \cap S \neq \emptyset \]
Tip: Todo conjunto da classe que tem probabilidade épsilon ou mais contém pelo menos um dos pontos.

[[diagram:eps-net]]

**O teorema da \(\varepsilon\)-rede.** Suponha que \(\mathcal R\) tenha dimensão VC \(d \ge 1\) (um conjunto conta como a regra que diz 1 nele), e que \(\varepsilon, \delta \in (0, 1)\). Então \(S \sim \mathcal D^m\) é uma \(\varepsilon\)-rede para \(\mathcal R\), com probabilidade de pelo menos \(1 - \delta\), assim que

::: formula
\[ \part{m}{m} \ge \part{front}{\frac{8}{\varepsilon}} \left( \part{rich}{2d \log\left(\frac{16e}{\varepsilon}\right)} + \part{conf}{\log\left(\frac{2}{\delta}\right)} \right) \]

```python
from math import e, log

d, eps, delta = 3, 0.2, 0.05
front = <<front|8 / eps>>
rich = <<rich|2 * d * log(16 * e / eps)>>
conf = <<conf|log(2 / delta)>>
m = front * (rich + conf)
print(<<m|round(m, 1)>>)
```

```text
1439.2
```

- rich: O preço da classe: a dimensão VC dela, vezes um logaritmo.
  Here: \(6 \cdot 5.38 \approx 32.3\).
- conf: O preço da confiança.
  Here: \(\log 40 \approx 3.69\).
- front: Um sobre \(\varepsilon\), **sem** o quadrado. Acertar uma região é um serviço bem menor que pesar uma moeda.
  Here: 40.
- m: A quantidade de rótulos que está provado que basta.
  Here: 1.439,2, ou seja, 1.440.
- all: **Essa quantidade de pontos ao acaso acerta toda região de erro grande, a não ser com probabilidade \(\delta\).**
  Here: uma classe de dimensão VC 3 com \(\varepsilon = 0.2\).
:::

Como um punhado de pontos consegue pegar *infinitas* regiões? O truque da lição 6b: imagine uma **amostra fantasma**, um segundo lote que ninguém coleta. Uma região grande que o seu lote deixou passar seria, muito provavelmente, acertada várias vezes pelo fantasma. Mas embaralhe os \(2m\) pontos, e uma divisão tão torta assim é muito improvável. E, em \(2m\) pontos, uma dimensão VC \(d\) só permite uma quantidade polinomial de capturas diferentes.

[[diagram:ghost-swap]]

Aí o último passo é curto. Chame de \(\mathcal H_c\) a classe de todas as regiões de erro \(h \,\triangle\, c\). Ela tem a mesma dimensão VC de \(\mathcal H\). Se os seus pontos são uma rede para ela, toda regra com risco verdadeiro \(\varepsilon\) ou mais errou neles, então a ERM não tem como escolher essa regra. **O teto sem ruído é o \(m\) do teorema da rede.**

::: fold O teorema da rede, provado: fantasma, troca, contagem
Seja \(B\) o evento ruim “algum \(r \in \mathcal R\) tem \(\mathcal D(r) \ge \varepsilon\) e não contém ponto nenhum de \(S\)”. Sorteie uma amostra fantasma \(T \sim \mathcal D^m\), independente de \(S\), e seja \(B'\) o evento “algum \(r \in \mathcal R\) tem \(\mathcal D(r) \ge \varepsilon\), não contém ponto nenhum de \(S\) e contém mais que \(\varepsilon m/2\) pontos de \(T\)”, contando repetições.

**Afirmação 1.** Se \(\varepsilon m \ge 8\), então \(\mathbb P[B] \le 2\,\mathbb P[B']\).

*Prova.* \(B'\) só acontece quando \(B\) acontece, e \(S\) e \(T\) são independentes, então

\[ \mathbb P[B'] = \mathbb E_{S}\Big[ \mathbb 1[S \in B] \cdot \mathbb P_{T}\big[(S, T) \in B'\big] \Big] \]
Tip: Fixe o primeiro lote primeiro. Só os lotes que já deixaram alguma coisa passar podem levar ao evento ruim dobrado, e aí quem decide é o fantasma.

Fixe \(S\) em \(B\) e uma testemunha \(r_S\), com \(p = \mathcal D(r_S) \ge \varepsilon\). A quantidade \(X\) de pontos de \(T\) em \(r_S\) é uma soma de \(m\) moedas com chance \(p\): média \(pm\), variância \(mp(1-p)\). Como \(pm/2 \ge \varepsilon m/2\), basta que \(X > pm/2\). Pela **desigualdade de Chebyshev** (lição 4),

\[ \mathbb P[X \le pm/2] \le \mathbb P\big[|X - pm| \ge pm/2\big] \le \frac{mp(1-p)}{(pm/2)^2} = \frac{4(1 - p)}{pm} < \frac{4}{\varepsilon m} \le \frac12 \]
Tip: O fantasma pega menos da metade da parte justa dele numa região grande com probabilidade abaixo de um meio.

Então \(\mathbb P_T[(S, T) \in B'] \ge \frac12\) para todo \(S\) em \(B\). \(\blacksquare\)

```python
from math import comb

def lower_tail(m, p):
    return sum(comb(m, k) * p**k * (1 - p)**(m - k)
               for k in range(m + 1) if k <= p * m / 2)
for m, p in ((80, 0.1), (80, 0.3), (200, 0.1)):
    print(m, p, round(lower_tail(m, p), 4),
          round(4 * (1 - p) / (p * m), 4))
```

Ele imprime

```
80 0.1 0.088 0.45
80 0.3 0.0015 0.1167
200 0.1 0.0081 0.18
```

É a chance exata de no máximo a metade da parte justa, ao lado da cota de Chebyshev. Em \(\varepsilon m = 8\), a primeira linha, a cota é 0,45, abaixo de um meio, que é tudo de que a afirmação 1 precisa.

**Afirmação 2 (a troca).** \(\mathbb P[B'] \le \tau_{\mathcal R}(2m) \, e^{-\varepsilon m/4}\), em que \(\tau_{\mathcal R}\) é a função de crescimento (lição 6b): o máximo de capturas diferentes que a classe faz com essa quantidade de pontos.

*Prova.* Escreva a fileira de todos os pontos como \(U = (u_1, \dots, u_{2m})\), com \(S\) primeiro, e seja \(\alpha = \varepsilon m/2\). Em \(B'\), algum \(r\) não pega nenhum ponto da primeira metade e pega mais de \(\alpha\) pontos da fileira. Esqueça a condição \(\mathcal D(r) \ge \varepsilon\), o que só aumenta o evento. O que importa em \(r\) é quais posições da fileira ele pega, o **padrão** dele, e há no máximo \(\tau_{\mathcal R}(2m)\) padrões. Pela cota da união sobre eles,

\[ \mathbb P[B'] \le \mathbb E_{U} \left[ \sum_{\text{padrões } P \text{ de } \mathcal R \text{ em } U} \mathbb 1\big[|P| \ge \alpha\big] \cdot \mathbb 1\big[P \text{ não toca a primeira metade}\big] \right] \]
Tip: Para o evento ruim acontecer, algum padrão grande tem que desviar da primeira metade inteira, então some essa chance padrão por padrão.

**Agora troque.** As entradas de \(U\) são i.i.d., então permutar essas entradas dá uma fileira com a mesma distribuição, e os padrões e os tamanhos deles não ligam para a ordem. Então “a primeira metade” pode ser trocada por um conjunto \(J\) de \(m\) posições sorteado uniformemente. Para uma fileira fixa e um padrão com \(n = |P| \ge \alpha\) posições, a chance de \(J\) desviar de todas elas é

\[ \frac{\binom{2m - n}{m}}{\binom{2m}{m}} = \prod_{k=0}^{m-1} \frac{2m - n - k}{2m - k} \le \left(1 - \frac{n}{2m}\right)^m \le \left(1 - \frac{\varepsilon}{4}\right)^m \le e^{-\varepsilon m/4} \]
Tip: Sorteie m das 2m posições uma de cada vez: cada sorteio desvia das n marcadas com chance no máximo um menos n sobre 2m.

Os últimos passos usam \(n/(2m) \ge \varepsilon/4\) e \(1 - x \le e^{-x}\). \(\blacksquare\)

```python
from math import comb, exp

def miss_all(m, n):
    return comb(2 * m - n, m) / comb(2 * m, m)
m, eps = 100, 0.1
n = round(eps * m / 2)
print(n, f"{miss_all(m, n):.4f}", f"{(1 - n / (2*m))**m:.4f}",
      f"{exp(-eps * m / 4):.4f}")
```

Ele imprime `5 0.0297 0.0795 0.0821`: com 200 pontos e 5 marcados, uma metade ao acaso desvia dos cinco com chance 0,0297, abaixo das duas cotas.

**Fechando.** As afirmações 1 e 2 e o lema de Sauer, \(\tau_{\mathcal R}(2m) \le (2em/d)^d\), dão

::: formula
\[ \part{fail}{\mathbb P[S \text{ não é uma rede}]} \le \part{two}{2} \part{count}{\left(\frac{2em}{d}\right)^d} \part{swap}{e^{-\varepsilon m/4}} \]

```python
from math import e, exp

d, eps, m = 2, 0.1, 1000
count = <<count|(2 * e * m / d)**d>>
swap = <<swap|exp(-eps * m / 4)>>
fail = <<two|2>> * count * swap
print(<<fail|f"{fail:.2g}">>)
```

```text
0.00021
```

- count: Quantos padrões podem existir: um polinômio em \(m\).
  Here: uns 7,4 milhões.
- swap: A chance de um padrão desviar de metade da fileira: exponencial em \(m\).
  Here: cerca de \(10^{-11}\).
- two: O preço do fantasma, da afirmação 1.
  Here: 2.
- fail: A chance de os seus pontos deixarem um conjunto grande intocado.
  Here: 0,00021.
- all: **Exponencial ganha de polinômio: com pontos suficientes, deixar passar uma coisa grande é muito improvável.**
  Here: com 500 pontos, a mesma cota diz 14, o que não é informação nenhuma.
:::

A gente precisa que isso seja no máximo \(\delta\), ou seja, \(\varepsilon m/4 \ge d \log(2em/d) + \log(2/\delta)\). O **lema da reta tangente** diz que, para \(x, t > 0\), \(\log x \le \log t + x/t - 1\) (provado na seção com ruído, mais abaixo). Com \(x = 2em/d\) e \(t = 16e/\varepsilon\): \(d\log(2em/d) \le d\log(16/\varepsilon) + \varepsilon m/8\). Então \(m \ge \frac{8}{\varepsilon}(d \log(16/\varepsilon) + \log(2/\delta))\) basta, e o \(m\) do teorema é maior. Ele também dá \(\varepsilon m \ge 8\), como a afirmação 1 pedia. \(\blacksquare\)

```python
from math import e, exp, log

def failure_bound(m, eps, d):
    return 2 * (2 * e * m / d)**d * exp(-eps * m / 4)
def m_net(eps, delta, d):
    return 8 / eps * (2 * d * log(16 * e / eps) + log(2 / delta))
d, eps, delta = 2, 0.1, 0.05
print(round(m_net(eps, delta, d), 1))
for m in (500, 1_000, 2_240):
    print(m, f"{failure_bound(m, eps, d):.2g}")
```

Ele imprime `2239.2` e depois `500 14`, `1000 0.00021` e `2240 3.5e-17`.
:::

::: fold Das redes ao aprendizado: as regiões de erro mantêm a dimensão VC
Num conjunto finito \(C\), um padrão \(P\) de \(\mathcal H\) vira o padrão \(P \,\triangle\, (c \cap C)\) de \(\mathcal H_c\): inverta quem está dentro onde \(c\) diz spam. Inverter duas vezes desfaz, então isso é uma bijeção. As duas classes fazem a mesma quantidade de padrões em todo conjunto, fragmentam os mesmos conjuntos e têm a mesma dimensão VC e a mesma função de crescimento.

```python
m = 6
cuts = [c - 0.5 for c in range(m + 1)]
H_C = {tuple(int(a < x < b) for x in range(m))
       for a in cuts for b in cuts if a <= b}
c = (0, 1, 1, 1, 0, 0)
H_c = {tuple(h_i ^ c_i for h_i, c_i in zip(h, c)) for h in H_C}
print(len(H_C), len(H_c), (1, 0, 0, 0, 0, 0) in H_c)
```

Ele imprime `22 22 True`. O operador `^` é o ou exclusivo. Uma região de erro não precisa ser um intervalo: `(1, 0, 0, 0, 0, 0)` é a região do intervalo que passa de \(c\) em uma mensagem.

**O teto com rótulos sem ruído.** Suponha que \(\mathcal H\) tenha dimensão VC \(d \ge 1\), que \(\mathcal D\) seja uma distribuição sobre \(\mathcal X\), que os rótulos venham de alguma \(c \in \mathcal H\) e que \(\varepsilon, \delta \in (0,1)\). Com \(m\) como no teorema da rede, com probabilidade de pelo menos \(1 - \delta\), toda regra da ERM tem \(L_{\mathcal D}(h) < \varepsilon\). Logo,

\[ m_{\mathcal H}(\varepsilon, \delta) \le \frac{8}{\varepsilon}\left( 2d \log\left(\frac{16e}{\varepsilon}\right) + \log\left(\frac{2}{\delta}\right) \right) \]
Tip: Com rótulos sem ruído, essa quantidade de exemplos basta para a ERM.

*Prova.* Com probabilidade de pelo menos \(1 - \delta\), \(S\) é uma \(\varepsilon\)-rede para \(\mathcal H_c\). Aí qualquer \(h\) com \(\mathcal D(h \,\triangle\, c) \ge \varepsilon\) tem uma mensagem de treino em \(h \,\triangle\, c\), então \(L_S(h) > 0\). Só que \(c\) tem \(L_S(c) = 0\), então a regra da ERM tem risco empírico 0 e não é uma \(h\) dessas. \(\blacksquare\)

Para \(\varepsilon \le 1/2\), a constante \(\log(16e)\) é absorvida por \(\log(1/\varepsilon)\), e o formato é \((d\log(1/\varepsilon) + \log(1/\delta))/\varepsilon\), o teto sem ruído da lição 6a.
:::

::: fold Veja uma rede ao acaso se formar
```python
import random

def is_eps_net(points, eps):
    xs = [0.0] + sorted(points) + [1.0]
    return max(b - a for a, b in zip(xs, xs[1:])) < eps
rng, eps, trials = random.Random(3), 0.1, 10_000
for m in (20, 50, 100):
    hits = sum(is_eps_net([rng.random() for _ in range(m)], eps)
               for _ in range(trials))
    print(m, round(hits / trials, 3))
```

Ele imprime `20 0.007`, `50 0.755` e `100 0.997`: com 100 scores uniformes, não sobra vão de comprimento 0,1 ou mais em 99,7% das tentativas.
:::

## E-mail com ruído: sorteios e uma cobertura

Esta é a subida mais longa. Aqui está a história com números. Os blocos dobrados têm a sequência exata.

Agora um erro sozinho não joga regra nenhuma fora. A ERM está segura se o risco no treino de **toda** regra estiver a no máximo \(\varepsilon/2 = 0.05\) do risco verdadeiro ([lição 4](../../04-uniform-convergence/3-page/3-page.html)). O perigo: entre infinitos intervalos, um dá sorte.

**Na verdade não são infinitos.** Nas suas mensagens, dois intervalos com os mesmos erros são um só. 8 mensagens permitem 37 listas de erros, e não \(2^8 = 256\). 1.000 mensagens permitem 500.501, cerca de \(m^d\) ([lição 6b](../../06b-growth-function/3-page/3-page.html)). *Com isso você ganha poucas chances de dar sorte.*

**Poucas chances não dão muita sorte.** A [lição 26](../../26-rademacher-complexity/3-page/3-page.html) troca os rótulos por sorteios de cara ou coroa, em que todo acerto é pura sorte, e pergunta até que ponto a melhor lista acompanha os sorteios. Um punhado de listas acompanha mal os sorteios, e cada vez pior conforme \(m\) cresce. *Com isso você ganha um teto para a sorte.*

**Só a sorte separa os dois riscos.** Então, para todos os intervalos de uma vez, a não ser em 5% das vezes, a diferença é no máximo duas vezes essa sorte (a sua amostra pode dar sorte, e as mensagens novas também), mais um pouquinho pela confiança: no máximo 0,44 com 1.000 rótulos, o que não serve para nada, 0,053 com 100.000, e 0,05 com 112.648. *É isso que dá o número.*

Uma fórmula só para todo \(d\), \(\varepsilon\) e \(\delta\) obriga a arredondar para cima sem dó, então o teorema pede mais.

**O teto com rótulos com ruído.** Suponha que \(\mathcal H\) tenha dimensão VC \(d \ge 1\) e que \(\varepsilon, \delta \in (0,1)\). Então a ERM aprende \(\mathcal H\) agnosticamente, e

::: formula
\[ \part{m}{m_{\mathcal H}(\varepsilon, \delta)} \le \frac{\part{rich}{256 \, d \log(256/\varepsilon^2)} + \part{conf}{64 \log(4/\delta)}}{\part{bot}{\varepsilon^2}} \]

```python
from math import log

d, eps, delta = 3, 0.2, 0.05
rich = <<rich|256 * d * log(256 / eps**2)>>
conf = <<conf|64 * log(4 / delta)>>
bot = <<bot|eps**2>>
print(<<m|round((rich + conf) / bot)>>)
```

```text
175281
```

- rich: O preço da classe: \(d\), um logaritmo e uma constante grande.
  Here: \(768 \cdot 8.76 \approx 6{,}731\).
- conf: O preço da confiança.
  Here: \(64 \cdot 4.38 \approx 280\).
- bot: Pesar custa um sobre \(\varepsilon\) ao quadrado.
  Here: 0,04.
- m: Rótulos que está provado que bastam para a ERM.
  Here: 175.281.
- all: **Com essa quantidade de rótulos, a ERM fica a no máximo \(\varepsilon\) da melhor regra, com probabilidade de pelo menos \(1 - \delta\), seja qual for a distribuição das mensagens.**
  Here: enorme, e provado.
:::

Vou confessar uma coisa para a auditora. A lição 6a promete \(d + \log(1/\delta)\) em cima, e o nosso teto tem um \(\log(1/\varepsilon)\) a mais ao lado do \(d\). Ele vem de medir todas as listas numa escala só: isso custa \(\log m\), e resolver para \(m\) transforma \(\log m\) em \(\log(1/\varepsilon)\). Para tirar esse logaritmo a mais, é preciso o encadeamento da lição 27, mais uma cota para os números de cobertura de classes VC que este curso não prova.

::: fold As três ferramentas da lição 26, enunciadas de novo
Fixe \(S\). O **vetor de perdas** de \(h\) lista a perda dela em cada exemplo: 1 para um erro e 0 caso contrário. Junte todos em \(A \subseteq \mathbb R^m\). Os **sinais aleatórios** \(\sigma_i\) são independentes, \(+1\) ou \(-1\) com chance meio a meio. A **complexidade de Rademacher** de \(A\) é

::: formula
\[ \part{r}{R(A)} = \part{avg}{\frac{1}{m} \, \mathbb E_{\sigma}} \left[ \part{sup}{\sup_{a \in A}} \part{fit}{\sum_{i=1}^{m} \sigma_i a_i} \right] \]

```python
from itertools import product

A, m = [(0,), (1,)], 1          # duas listas, uma mensagem
signs = list(product([-1, 1], repeat=m))
fit = lambda s, a: <<fit|sum(x * y for x, y in zip(s, a))>>
best = [<<sup|max(fit(s, a) for a in A)>> for s in signs]
<<r|R>> = <<avg|sum(best) / len(signs) / m>>
print(R)
```

```text
0.5
```

- fit: Some as entradas da lista, cada uma com o sinal de uma moeda.
  Here: \(\sigma_1 a_1\).
- sup: Pegue a lista que melhor acompanha as moedas.
  Here: 1 quando o sinal é \(+1\), e 0 quando é \(-1\).
- avg: Tire a média sobre todos os vetores de sinais, por mensagem.
  Here: \((1 + 0)/2\).
- r: O quanto a classe consegue se ajustar a ruído puro nessas mensagens.
  Here: \(\frac12\).
:::

**A cota de generalização de Rademacher da lição 26.** Se \(|\ell(h, z)| \le c\) para todo \(h\) e \(z\), então, com probabilidade de pelo menos \(1 - \delta\) sobre \(S\), todo \(h \in \mathcal H\) satisfaz

::: formula
\[ \part{gap}{L_{\mathcal D}(h) - L_S(h)} \le \part{fit}{2 \, \mathbb E_{S' \sim \mathcal D^m} \left[ R(\ell \circ \mathcal H \circ S') \right]} + \part{conf}{c \sqrt{\frac{2 \log(2/\delta)}{m}}} \]

```python
from math import log, sqrt

c, m, delta, R_avg = 1, 10_000, 0.05, 0.045
fit = <<fit|2 * R_avg>>
conf = <<conf|c * sqrt(2 * log(2 / delta) / m)>>
print(<<gap|round(fit + conf, 4)>>)
```

```text
0.1172
```

- gap: O quanto a regra \(h\) parece melhor em \(S\) do que é.
  Here: é o que a gente quer limitar.
- fit: Duas vezes a complexidade dos vetores de perdas \(\ell \circ \mathcal H \circ S'\), na média sobre outras sequências \(S'\). O 2 é a amostra fantasma da lição 26: a diferença compara dois lotes, e qualquer um dos dois pode dar sorte.
  Here: digamos que a complexidade seja 0,045.
- conf: O preço de ter uma sequência só, pela desigualdade de McDiarmid.
  Here: 0,0272.
- all: **Nenhuma regra parece melhor em \(S\) do que é por mais que isso.**
  Here: 0,1172.
:::

O termo de confiança vem da **desigualdade de McDiarmid**: uma função de \(m\) exemplos independentes, em que nenhum deles sozinho muda o valor em mais de \(c'\), fica a no máximo \(c'\sqrt{m \log(2/\delta)/2}\) da média dela, a não ser com probabilidade \(\delta\). Aqui \(c' = 2c/m\):

```python
from math import log, sqrt

m, delta, c = 10_000, 0.05, 1
step = 2 * c / m
radius = step * sqrt(m * log(2 / delta) / 2)
term = c * sqrt(2 * log(2 / delta) / m)
print(round(radius, 4), round(term, 4))
```

Ele imprime `0.0272 0.0272`.

**O lema de Massart**, na versão da lição 27: para um conjunto finito \(A\) de \(N\) vetores,

::: formula
\[ R(A) \le \part{long}{\max_{a \in A} \|a\|} \, \frac{\part{log}{\sqrt{2 \log N}}}{\part{m}{m}} \]

```python
from math import log, sqrt

A = [(0, 0), (1, 0), (0, 1), (1, 1)]
m, N = 2, len(A)
long = <<long|max(sqrt(sum(x * x for x in a)) for a in A)>>
grow = <<log|sqrt(2 * log(N))>>
print(round(long * grow / <<m|m>>, 4))
```

```text
1.1774
```

- long: O comprimento do vetor mais comprido.
  Here: \(\sqrt 2\).
- log: A quantidade de vetores só entra por um logaritmo. Um milhão deles custa uns 5,3.
  Here: \(\sqrt{2 \log 4} \approx 1.67\).
- m: Por mensagem.
  Here: 2.
- all: **Um conjunto pequeno não consegue acompanhar bem as moedas.**
  Here: no máximo 1,18. O valor verdadeiro é 0,5.
:::
:::

::: fold Passos 1 a 3: conte as listas, jogue as moedas, limite os dois lados
**Passo 1: tantas listas de erros quanto rotulagens.** Para um \(S\) fixo, seja

\[ A = \left\{ \left( \mathbb 1[h(x_1) \neq y_1], \dots, \mathbb 1[h(x_m) \neq y_m] \right) : h \in \mathcal H \right\} \]
Tip: Todas as listas de erros diferentes que a classe consegue produzir nessa sequência de treino.

Passar dos rótulos \(h(x_i)\) para os erros inverte a coordenada \(i\) exatamente quando \(y_i = 1\), e inverter duas vezes desfaz. Então é uma bijeção, e \(|A|\) é a quantidade de rotulagens de \(x_1, \dots, x_m\), no máximo a função de crescimento \(\tau_{\mathcal H}(m)\). Pelo lema de Sauer, para \(m \ge d\),

\[ |A| \le \tau_{\mathcal H}(m) \le \left( \frac{em}{d} \right)^d \]
Tip: A quantidade de listas de erros é polinomial, e não 2 elevado a m.

Em oito mensagens, com spam nas posições 2, 3 e 5:

```python
from math import e

m, d = 8, 2
y = (0, 0, 1, 1, 0, 1, 0, 0)
cuts = [c - 0.5 for c in range(m + 1)]
H_C = {tuple(int(a < x < b) for x in range(m))
       for a in cuts for b in cuts if a <= b}
A = {tuple(int(h_i != y_i) for h_i, y_i in zip(h, y))
     for h in H_C}
print(len(H_C), len(A), round((e * m / d) ** d, 1))
```

Ele imprime `37 37 118.2`: 37 rotulagens, 37 listas de erros (contra \(2^8 = 256\)), e a cota de Sauer acima das duas.

**Passo 2: Massart.** As entradas são 0 ou 1, então \(\|a\| \le \sqrt m\), e

\[ R(A) \le \sqrt m \cdot \frac{\sqrt{2 \log |A|}}{m} = \sqrt{\frac{2 \log |A|}{m}} \le \sqrt{\frac{2 d \log(em/d)}{m}} \]
Tip: A classe acompanha as moedas no máximo como a raiz quadrada de 2d log(em/d) sobre m, em toda sequência, então também na média.

Por força bruta em dez mensagens, com todos os 1.024 vetores de sinais:

```python
from itertools import product
from math import e, log, sqrt

m, d = 10, 2
y = (0, 0, 1, 1, 0, 1, 0, 0, 1, 0)
cuts = [c - 0.5 for c in range(m + 1)]
H_C = {tuple(int(a < x < b) for x in range(m))
       for a in cuts for b in cuts if a <= b}
A = {tuple(int(h != t) for h, t in zip(h_c, y)) for h_c in H_C}
signs = list(product([-1, 1], repeat=m))
R = sum(max(sum(s * a for s, a in zip(sig, v)) for v in A)
        for sig in signs) / len(signs) / m
massart = sqrt(2 * log(len(A)) / m)
sauer = sqrt(2 * d * log(e * m / d) / m)
print(len(A), round(R, 3), round(massart, 3), round(sauer, 3))
```

Ele imprime `56 0.308 0.897 1.022`: a complexidade exata, o Massart com o comprimento \(\sqrt m\) e a contagem de Sauer. Cada passo afrouxa a cota, que é o preço de uma prova para toda classe e toda sequência.

**Passo 3: os dois lados.** Use a cota de generalização com \(c = 1\) e confiança \(\delta/2\):

\[ L_{\mathcal D}(h) - L_S(h) \le \sqrt{\frac{8 d \log(em/d)}{m}} + \sqrt{\frac{2 \log(4/\delta)}{m}} \]
Tip: Duas vezes a cota do passo 2, mais o termo de confiança com a metade do delta.

Isso diz que nenhuma regra parece muito melhor do que é. Para “nenhuma parece muito pior”, use a perda \(-\ell\). Ela continua sendo no máximo 1 em tamanho, os riscos dela são \(-L_{\mathcal D}(h)\) e \(-L_S(h)\), e os vetores de perdas dela são \(-A\), com \(R(-A) = R(A)\), porque \(\sigma\) e \(-\sigma\) são igualmente prováveis. Pela cota da união, os dois lados valem juntos com probabilidade de pelo menos \(1 - \delta\):

\[ |L_{\mathcal D}(h) - L_S(h)| \le \sqrt{\frac{8 d \log(em/d)}{m}} + \sqrt{\frac{2 \log(4/\delta)}{m}} \le 2 \sqrt{\frac{8 d \log(em/d) + 2 \log(4/\delta)}{m}} \]
Tip: A diferença entre o risco no treino e o risco verdadeiro, nos dois sentidos, para todas as regras de uma vez.
Formal: Usa \(\sqrt a + \sqrt b \le 2\sqrt{a + b}\), que vale porque cada raiz é no máximo \(\sqrt{a + b}\).

```python
from math import e, log, sqrt

d, delta = 2, 0.05
def gap_bound(m):
    inside = 8 * d * log(e * m / d) + 2 * log(4 / delta)
    return 2 * sqrt(inside / m)
for m in (1_000, 10_000, 119_191, 547_743):
    print(m, round(gap_bound(m), 4))
```

Ele imprime

```
1000 0.7048
10000 0.2538
119191 0.0821
547743 0.0405
```

Com mil rótulos, a cota não serve para nada. Ela só cai abaixo de 0,1 perto de 78.000 rótulos.
:::

::: fold Passo 4: resolver para m com uma reta
[[diagram:ceiling-chain]]

A gente quer a cota da diferença no máximo \(\varepsilon\), ou seja,

\[ \frac{m \varepsilon^2}{4} \ge 8 d \log\left(\frac{em}{d}\right) + 2 \log\left(\frac{4}{\delta}\right) \]
Tip: A mesma cota elevada ao quadrado e rearrumada. O problema é que o m está dos dois lados, e num deles dentro de um logaritmo.

**O lema da reta tangente.** Para todo \(x > 0\) e \(t > 0\), \(\log x \le \log t + x/t - 1\). A curva do log nunca sobe acima de nenhuma reta tangente dela, e uma reta em \(m\) é fácil de resolver.

Em \(x = 20\), \(\log 20 \approx 3.00\), enquanto a reta que encosta na curva em 7 já está lá em cima, em \(\log 7 + 20/7 - 1 \approx 3.80\).

*Prova.* Seja \(g(x) = \log t + x/t - 1 - \log x\). A derivada dela, \(1/t - 1/x\), é negativa para \(x < t\) e positiva para \(x > t\), então \(g\) é mínima em \(x = t\), em que \(g(t) = 0\). \(\blacksquare\)

Aplique com \(x = em/d\) e \(t = 64e/\varepsilon^2\), e multiplique por \(8d\). Como \(\log e = 1\),

\[ 8d \log\left(\frac{em}{d}\right) \le 8d \log\left(\frac{64}{\varepsilon^2}\right) + \frac{m \varepsilon^2}{8} \]
Tip: O logaritmo com o m dentro é trocado por um sem m, mais a metade do lado esquerdo que a gente tem para gastar.

Então basta que \(m\varepsilon^2/8 \ge 8d \log(64/\varepsilon^2) + 2\log(4/\delta)\). Multiplique por \(8/\varepsilon^2\):

**O teto para a convergência uniforme.** Para \(\mathcal H\) de dimensão VC \(d \ge 1\), toda \(\mathcal D\) e todos \(\varepsilon, \delta \in (0,1)\), uma sequência \(S \sim \mathcal D^m\) é \(\varepsilon\)-representativa com probabilidade de pelo menos \(1 - \delta\) quando

\[ m \ge \frac{64 \, d \log(64/\varepsilon^2) + 16 \log(4/\delta)}{\varepsilon^2} \]
Tip: Com essa quantidade de rótulos, o risco no treino de toda regra fica a no máximo épsilon do risco verdadeiro, a não ser com probabilidade delta.
Formal: Um \(m\) desses está muito acima de \(d\), então a forma de Sauer se aplica.

A ERM precisa de representatividade no nível \(\varepsilon/2\) (lição 4): \(L_{\mathcal D}(h_S) \le L_S(h_S) + \varepsilon/2 \le L_S(h^\star) + \varepsilon/2 \le L_{\mathcal D}(h^\star) + \varepsilon\), para a regra \(h_S\) da ERM e a melhor regra \(h^\star\). Pôr \(\varepsilon/2\) no lugar de \(\varepsilon\) dá o teto com rótulos com ruído. \(\blacksquare\)

```python
from math import log

def tangent(x, t):
    return log(t) + x / t - 1
xs = [k / 10 for k in range(1, 10_001)]
print(all(log(x) <= tangent(x, 7.0) + 1e-12 for x in xs))

def m_uc(eps, delta, d):
    return (64 * d * log(64 / eps**2)
            + 16 * log(4 / delta)) / eps**2
def m_agnostic(eps, delta, d):
    return m_uc(eps / 2, delta, d)
print(round(m_uc(0.1, 0.05, 2)), round(m_agnostic(0.1, 0.05, 2)))
```

Ele imprime `True` e depois dois números: os rótulos para a convergência uniforme em \(\varepsilon = 0.1\), e para a ERM em \(\varepsilon = 0.1\), que é a convergência uniforme em 0,05. Esse é o caso da auditora, então, se você gosta de surpresa, só rode depois de carimbar as alegações.
:::

## Onde o piso encontra o teto

Com e-mail com ruído e \(\varepsilon\) e \(\delta\) pequenos (\(\varepsilon\) no máximo 0,088, \(\delta\) no máximo \(1/8\)), nenhum aprendiz se vira abaixo de uns \(d/\varepsilon^2\), e a ERM se vira acima disso vezes um logaritmo. **O mesmo \(d\), o mesmo \(\varepsilon^2\): é por isso que a dimensão VC decide tudo.** Os números ficam muito longe um do outro, mas o formato está resolvido. (O \(d\) desse piso não alcança o \(\varepsilon = 0.1\) da auditora. Ali ainda vale o piso de uma mensagem.)

[[diagram:meet]]

## Conserte o bug: assine o certificado

Os colegas empilharam alegações na mesa da auditora. **Assine** o que um teorema desta página cobre, **recuse** o que um argumento daqui mostra que ninguém consegue fazer e, se não for nenhum dos dois, admita que **não dá para saber**. Assinar é prometer uma coisa sobre o filtro da ERM.

[[lab-act2]]

## O que você leva

::: recap
- **Uma moeda, dois mundos.** Toda regra paga pelo menos a metade da sobreposição num deles, então distinguir as inclinações gasta uns \(1/\varepsilon^2\) rótulos.
- **\(d\) moedas** em \(d\) mensagens fragmentadas fazem disso \(d/\varepsilon^2\).
- **E-mail sem ruído:** acerte toda região de erro grande, uns \(d/\varepsilon\) vezes um logaritmo.
- **E-mail com ruído:** poucos comportamentos, pouca sorte, uns \(d/\varepsilon^2\) vezes um logaritmo.
:::

[[diagram:ceiling-floor]]

Duas notas de rodapé honestas: o teto com ruído tem um \(\log(1/\varepsilon)\) a mais e, para o e-mail sem ruído, só a parte da confiança do piso da lição 6a está provada aqui (problema 1). E um golpe de sorte: os seus 76 rótulos sem ruído já estavam cobertos, pela prova direta da lição 6a para o intervalo mais justo (74 rótulos, quando nenhum score específico tem probabilidade maior que zero).

Mal o certificado é arquivado, o time de produto entra na sala: o filtro vai separar cada mensagem em uma de **300 pastas**. A dimensão VC só conta rotulagens com 0 e 1. O que entra no lugar da fragmentação? E quais desses problemas dá para aprender, afinal?

## Ainda com fôlego?

### Onde o pessoal escorrega

**“O teto é a quantidade de rótulos de que você precisa.”** É a quantidade que esta prova consegue garantir. No jogo dos dois mundos, uma taxa de erro de 5% gasta na verdade uns 269 rótulos, enquanto o teto com ruído para intervalos em \(\varepsilon = 0.1\) passa em muito dos cem mil.

**“O piso só vale para aprendiz ruim.”** Vale para todo aprendiz, porque o mundo é escolhido depois que o aprendiz está fixado. Até o voto da maioria, o melhor que existe nesses mundos, falha mais que \(\delta\) das vezes abaixo do piso.

**“Rótulo sem ruído só deixa a mesma cota menor.”** Não: sem ruído, muda a taxa. Com ruído, você pesa toda regra com erro de no máximo \(\varepsilon\), o que custa \(1/\varepsilon^2\). Sem ruído, você só acerta cada região de erro grande uma vez, o que custa \(1/\varepsilon\).

::: fold A nova auditoria num programa só (ele entrega o laboratório)
```python
from math import ceil, e, log

d, eps, delta = 2, 0.1, 0.05
floor = log(1 / (4 * delta)) / (2 * eps**2)
agnostic = (256 * d * log(256 / eps**2)
            + 64 * log(4 / delta)) / eps**2
realizable = 8 / eps * (2 * d * log(16 * e / eps)
                        + log(2 / delta))
print(ceil(floor), ceil(agnostic), ceil(realizable))
```

Ele imprime `81 547743 2240`: o piso da confiança, o teto com ruído e o teto sem ruído para o caso da auditora. Então 500 rótulos com ruído estão acima do piso, mas nada prova que bastam. Os seus 76 rótulos sem ruído estão salvos, afinal, só que não pelo teorema de hoje: a lição 6a provou que o intervalo mais justo só precisa de 74 (quando nenhum score específico tem probabilidade maior que zero).
:::

### O voto da maioria, em código

::: fold Pseudocódigo, custo e mão na massa
```
MajorityVote(S, d):
  votes ← vetor de d zeros
  for cada exemplo (i, y) em S:
    votes[i] ← votes[i] + (1 if y = 1 else −1)
  for i = 1..d:
    if votes[i] > 0: guess[i] ← 1
    else if votes[i] < 0: guess[i] ← 0
    else: guess[i] ← uma moeda honesta
  return guess

EstimationError(guess, b, ρ):
  wrong ← quantidade de i com guess[i] ≠ b[i]
  return ρ · wrong / d
```

Um exemplo é \((i, y)\): qual mensagem fragmentada e o rótulo dela. O **MajorityVote** guarda um contador por mensagem, com tempo \(O(m + d)\) e memória \(O(d)\). O **EstimationError** é \(O(d)\). A taxa de erro exata do voto numa mensagem com \(n\) rótulos soma sobre as \(n + 1\) quantidades possíveis de rótulos errados.

**Mão na massa.** Usando só a biblioteca padrão:

```python
import random
from math import comb, sqrt

S = [(0, 1), (2, 0), (0, 1), (1, 1), (2, 0),
     (0, 0), (1, 0), (2, 1), (1, 1)]
d, rho = 3, 0.2

def majority_vote(S, d, rng): ...
def estimation_error(guess, b, rho): ...
def exact_point_error(n, rho): ...
def coin_floor(n, rho): ...

if __name__ == "__main__":
    assert majority_vote(S, d, random.Random(0)) == [1, 1, 0]
    err = estimation_error([1, 1, 0], (1, 0, 1), rho)
    assert abs(err - rho * 2 / 3) < 1e-12
    assert exact_point_error(0, rho) == 0.5
    assert round(exact_point_error(3, rho), 4) == 0.352
    assert all(exact_point_error(n, r) >= coin_floor(n, r) - 1e-12
               for n in range(60) for r in (0.1, 0.3, 0.7))
```

1. Implemente `majority_vote` (com os empates decididos por `rng`), `estimation_error` (a identidade do risco), `exact_point_error(n, rho)` (a chance de o voto errar uma mensagem a partir de \(n\) rótulos, com o empate valendo meio) e `coin_floor(n, rho)`, o \(\frac12(1 - \sqrt{1 - (1 - \rho^2)^n})\) do lema.
2. Rode os asserts. O último confere o lema da sobreposição em 180 casos.
3. Reproduza a tabela das dez moedas com as suas funções.
4. Com \(\rho = 0.1\) numa mensagem, ache o menor \(n\) para o qual a taxa de erro do voto é no máximo 0,05 e compare com o piso de 80,47.
:::

::: fold Confira a sua resposta da tarefa 4
\(n = 269\). O piso, 80,47, desperdiça um bom fator no lema e no passo da exponencial.
:::

### Teste o que ficou

Escreva as suas respostas, com os motivos.

1. O piso da confiança pede \(\varepsilon < 1/\sqrt2\) e \(\delta < 1/4\), e a prova dele usa uma diferença \(\varepsilon'\) um pouco maior que \(\varepsilon\). Qual passo quebra sem cada uma dessas coisas?

::: fold Confira a sua resposta da pergunta 1
\(\varepsilon'^2 \le \frac12\) é preciso para \(\log(1 - x) \ge -2x\), o passo até a exponencial (o lema da sobreposição em si continua valendo). Com \(\delta \ge 1/4\), \(\log(1/(4\delta))\) é zero ou negativo, então a condição sobre \(m\) fica vazia. A diferença maior é precisa porque falha quer dizer erro estritamente acima de \(\varepsilon\), e uma diferença de exatamente \(\varepsilon\) não é falha.
:::

2. Na prova das \(d\) moedas, por que os rótulos das outras mensagens não servem para adivinhar \(b_i\)? O argumento sobreviveria se o adversário escolhesse sempre \(b = (1, 1, \dots, 1)\)?

::: fold Confira a sua resposta da pergunta 2
Com \(b\) uniforme, as direções são moedas honestas independentes, e os rótulos em \(c_k\) só dependem de \(b_k\). Então os outros rótulos não mudam o que você acha de \(b_i\). Se \(b\) fosse sempre todo de uns, um aprendiz poderia já vir com isso escrito e não pagar nada: o piso é sobre o pior mundo, e o \(b\) ao acaso é o jeito de descobrir que um mundo desses existe.
:::

3. Para \(d = 2\), \(\varepsilon = 0.05\), \(\delta = 0.01\), calcule os dois pisos com ruído (confiança e dimensão) e os dois tetos (com e sem ruído).

::: fold Confira a sua resposta da pergunta 3
Piso da confiança: \(\log 25/(2 \cdot 0.0025) \approx 643.8\). Piso da dimensão: \(2/(512 \cdot 0.0025) \approx 1.6\) (ele vale aqui). Teto com ruído: cerca de 2.516.086. Teto sem ruído: cerca de 5.180. O da confiança é o piso maior, e o teto com ruído é umas 486 vezes o sem ruído.
:::

### Problemas

1. **Um piso para rótulos sem ruído.** Suponha que \(\mathcal H\) tenha duas regras que concordam numa mensagem \(x_0\) e discordam em \(x_1\). Ponha probabilidade \(1 - 2\varepsilon\) em \(x_0\) e \(2\varepsilon\) em \(x_1\), e deixe qualquer uma das duas regras ser a verdade. Mostre que, para \(\varepsilon \le 1/4\) e \(\delta < 1/2\), todo aprendiz precisa de \(m \ge \log(1/(2\delta))/(4\varepsilon)\) rótulos sem ruído. Por que \(1/\varepsilon\) e não \(1/\varepsilon^2\)?

::: fold Dica do problema 1
Quando nenhuma mensagem de treino é \(x_1\), o que o aprendiz sabe sobre o rótulo de \(x_1\)?
:::

::: fold Solução do problema 1
Com a verdade escolhida por uma moeda honesta, um aprendiz que nunca viu \(x_1\) erra ali com chance \(\frac12\), e aí o risco verdadeiro dele é \(2\varepsilon > \varepsilon\). Ele nunca vê \(x_1\) com chance \((1 - 2\varepsilon)^m\). Então, para uma das duas verdades, ele falha com probabilidade de pelo menos \(\frac12(1 - 2\varepsilon)^m \ge \frac12 e^{-4\varepsilon m}\), que passa de \(\delta\) quando \(m < \log(1/(2\delta))/(4\varepsilon)\). O aprendiz só precisa *ver* \(x_1\) uma vez. Não tem ruído para a média cancelar.
:::

2. **Um teto com ruído mais barato.** O passo 3 usou \(\sqrt a + \sqrt b \le 2\sqrt{a + b}\). Prove a versão mais afiada, \(\sqrt a + \sqrt b \le \sqrt{2(a + b)}\), refaça o passo 4 e recalcule a linha com ruído. Quantos rótulos a auditora economiza?

::: fold Dica do problema 2
Eleve os dois lados ao quadrado. Depois aplique o lema da reta tangente em \(t = 32e/\varepsilon^2\).
:::

::: fold Solução do problema 2
Elevada ao quadrado, a desigualdade é \((\sqrt a - \sqrt b)^2 \ge 0\). A exigência vira \(m\varepsilon^2/2 \ge 8d\log(em/d) + 2\log(4/\delta)\), e o lema dá a convergência uniforme para \(m \ge (32d\log(32/\varepsilon^2) + 8\log(4/\delta))/\varepsilon^2\). A ERM precisa dela em 0,05: com \(d = 2\), \(\delta = 0.05\), são 256.127 rótulos, uma economia de 291.616.
:::

3. **(Mais difícil.) O piso é quase justo nos próprios mundos dele.** Nos mundos de \(d\) moedas, use a desigualdade de Hoeffding em cada mensagem para mostrar que, seja qual for a inclinação \(\rho\), uma quantidade de rótulos da ordem de \(d/\varepsilon^2\) deixa o erro de estimação esperado do voto da maioria em no máximo \(\varepsilon\).

::: fold Dica do problema 3
Com \(n\) rótulos, o voto erra com probabilidade no máximo \(e^{-n\rho^2/2}\). Agora tire a média disso sobre \(n_i\), uma soma de \(m\) moedas com chance \(1/d\).
:::

::: fold Solução do problema 3
Para \(\lambda \le 1\), \(\mathbb E[e^{-\lambda n_i}] = (1 - (1 - e^{-\lambda})/d)^m \le e^{-m\lambda/(2d)}\). Com \(\lambda = \rho^2/2\), o erro de estimação esperado é no máximo \(\rho \, e^{-m\rho^2/(4d)}\). O pior \(\rho\) é \(\sqrt{2d/m}\), que dá \(\sqrt{2d/m} \, e^{-1/2}\), e isso é no máximo \(\varepsilon\) quando \(m \ge 2d/(e\varepsilon^2)\).
:::
