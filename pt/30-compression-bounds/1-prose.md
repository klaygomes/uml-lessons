# Cotas de compressão

## Quatro mensagens bastam para reconstruir

“Só precisei de quatro”, diz a auditora.

Na mesa dela está o seu filtro de caixa mais justa, o da [lição 8](../../08-runtime-of-learning/3-page/3-page.html). Ele lê dois scores de uma mensagem, a proporção de maiúsculas no assunto e a proporção do corpo ocupada por links, e diz que é spam quando os dois caem dentro de uma caixa. Neste trimestre ele aprendeu com 10.000 mensagens rotuladas.

Ela foi apagando mensagens e treinando de novo, para ver quais fazem diferença. Quase nenhuma faz. Sobraram quatro: entre as de spam, a de menos maiúsculas, a de mais maiúsculas, a de menos links e a de mais links. Treine de novo só com essas quatro e sai exatamente a mesma caixa.

“Então as outras 9.996 nunca deram forma a ela”, diz a auditora. “Isso faz delas um exame que o filtro não viu. Ele passou. Isso é um certificado?”

O que ela está pedindo é um teto para o risco verdadeiro, a chance de o filtro errar a próxima mensagem. A [lição 6a](../../06a-vc-dimension/3-page/3-page.html) consegue dar um, contando o que todas as caixas conseguem fazer, mas aquele certificado nunca pergunta como a sua caixa foi construída. As quatro mensagens dela dão direito a um certificado próprio? Dão. Tem também uma pegadinha, e das boas.

## Reconstrua com as próprias mãos

Dez mil é demais para acompanhar, então aqui estão as oito mensagens da lição 8. Spam é 1, ok é 0.

| mensagem | maiúsculas | links | rótulo |
|---|---|---|---|
| 1 | 0,35 | 0,25 | spam |
| 2 | 0,60 | 0,50 | spam |
| 3 | 0,50 | 0,30 | spam |
| 4 | 0,75 | 0,40 | spam |
| 5 | 0,10 | 0,30 | ok |
| 6 | 0,90 | 0,50 | ok |
| 7 | 0,50 | 0,80 | ok |
| 8 | 0,40 | 0,10 | ok |

Agora jogue o jogo dela. Você pode ficar com **no máximo quatro** das oito. O filtro é reconstruído só com essas: ele desenha a menor caixa em volta do spam que você guardou. Tudo o que você jogou fora volta como exame.

[[lab]]

Olhe o que você acabou de fazer, porque foram duas coisas diferentes. Primeiro você **escolheu** uma lista curta de posições no e-mail de treino, e só conseguiu escolher bem depois de olhar tudo. Depois uma coisa bem mais burra **reconstruiu** o filtro a partir dos exemplos dessas posições, sem nunca ver o resto.

Escrito para a caixa, o seletor faz quatro perguntas e anota quem ganha cada uma:

| vaga na lista | pergunta, feita ao spam | vencedora |
|---|---|---|
| 1 | menos maiúsculas? | mensagem 1 |
| 2 | mais maiúsculas? | mensagem 4 |
| 3 | menos links? | mensagem 1 |
| 4 | mais links? | mensagem 2 |

A lista é \((1, 4, 1, 2)\). São quatro vagas e três mensagens diferentes, porque a mensagem 1 ganha duas vezes. Um seletor e um reconstrutor que devolvem uma regra sem erro nenhum em todo o e-mail de treino, toda vez que alguma regra da classe conseguiria, formam um **esquema de compressão**, e o comprimento da lista é o **tamanho** dele. Aqui o tamanho é 4, com repetições ou sem.

::: pencil
A mensagem 1 faz dois serviços. Apague a 1 da tabela. Quem ocupa as quatro vagas agora, o tamanho muda e a caixa nova passa nas outras mensagens?

:::: answer Confira
Entre o spam que sobrou (2, 3 e 4), a mensagem 3 tem ao mesmo tempo menos maiúsculas (0,50) e menos links (0,30), então herda as duas vagas da mensagem 1: mensagens 3, 4, 3, 2. O tamanho continua 4, com três mensagens diferentes. A caixa encolhe para maiúsculas de 0,50 a 0,75 e links de 0,30 a 0,50, e não erra nenhuma das sete mensagens que restam.
::::
:::

A caixa não é a única regra assim. A rua mais larga da [lição 15a](../../15a-hard-svm/3-page/3-page.html) se apoiava em três das oito mensagens, as que estavam nos meios-fios. Entregue só essas três para o construtor de ruas e ele pavimenta a mesma rua, e as cinco que você segurou ficam todas do lado certo. A [lição 15b](../../15b-soft-svm/3-page/3-page.html) provou isso e chamou essas três de vetores de suporte.

## Quem escolheu as quatro?

Então as mensagens que sobraram passaram no exame. Antes de assinar qualquer coisa, você e a auditora têm um assunto para resolver.

::: talk
**Auditora:** As sobras são um conjunto de teste. A caixa nunca usou nenhuma.

**Você:** Quem escolheu as quatro?

**Auditora:** O seu código.

**Você:** Depois de ler todo o e-mail. Uma mensagem sobra *porque* não entrou na lista.

**Auditora:** Mesmo assim, ela não foi usada para desenhar a caixa.

**Você:** Foi usada para decidir quais mensagens iam desenhar a caixa.
:::

E isso faz diferença? Vamos montar um mundo em que a resposta não tem onde se esconder.

::: guess
Neste mundo os rótulos são cara ou coroa, então **toda** regra erra em metade do e-mail novo. Você tem 20 mensagens com um score cada. Um aprendiz guarda uma mensagem, e a regra dele é “spam quando o score é pelo menos o score dessa mensagem”. Ele testa as 20 escolhas, dá nota a cada uma nas outras 19 e põe no ar a melhor. Que parcela do exame a vencedora costuma errar?

- Cerca de metade, como no e-mail novo: Cada regra sozinha erra isso, em média. Só que você não pôs no ar uma regra sozinha. Pôs a melhor de vinte.
+ Cerca de um terço: Isso. O comum é errar 7 em 19, cerca de 37%, numa regra que erra metade das vezes.
- Nada: Vinte tentativas nem chegam perto de bastar para ter tanta sorte em 19 jogadas de moeda.

---

As sobras bajularam a vencedora: o comum é 37% de erro no exame, contra 50% no e-mail novo. É a linha sortuda da [lição 4](../../04-uniform-convergence/3-page/3-page.html) de novo. Cada nota sozinha é honesta. O que estraga é escolher *pela* nota.
:::

::: fold Rode você o mundo do cara ou coroa
```python
import random
rng, m = random.Random(30), 20
best, first = [], []
for _ in range(10_000):
    S = [(rng.random(), rng.random() < 0.5) for _ in range(m)]
    grade = []
    for i, (t, _) in enumerate(S):
        rest = S[:i] + S[i + 1:]
        wrong = sum((x >= t) != y for x, y in rest)
        grade.append(wrong / (m - 1))
    best.append(min(grade))
    first.append(grade[0])
print(round(sum(first) / len(first), 3),
      round(sorted(best)[len(best) // 2], 3))
```

Ele imprime `0.501 0.368`. A regra montada com a mensagem 1, fixada antes de olhar, erra em metade do exame dela, como deve ser. A melhor de vinte costuma errar 7 em 19.
:::

O seu aprendiz de caixa não saiu atrás de nota. Ele guardou os extremos. Mas um teorema que vale para “reconstruído a partir de quatro dos seus exemplos” não pode espiar dentro do código para ver por que aquelas quatro foram escolhidas. Ele tem que cobrar pelo pior caso: um seletor qualquer que aproveitasse tudo o que podia.

::: /guess

## Quanto custa escolher

Comece pelo caso fácil: alguém diz quais são as posições **antes** de chegar qualquer mensagem, digamos 1, 2, 3 e 4. A regra montada com elas está decidida antes de encontrar a mensagem 5, então as mensagens de 5 a 10.000 são um exame perfeitamente honesto. Digamos que o risco verdadeiro dela é pior que algum limite, \(\varepsilon\). Ela passa numa mensagem nova com chance menor que \(1 - \varepsilon\), e em todas as 9.996 com chance no máximo \((1-\varepsilon)^{9996}\). É a conta que você fez na [lição 2](../../02-a-gentle-start/3-page/3-page.html), e o número que sai dela vai a quase zero depressa.

Agora deixe o seletor olhar primeiro. Ele pode escolher qualquer lista de quatro posições, e cada entrada pode ser qualquer uma das \(m\) mensagens, então há \(m^4\) listas. Para 10.000 mensagens são \(10^{16}\) listas, cada uma com a sua regra (algumas iguais) e as suas sobras. O truque é este: **cada uma dessas listas poderia ter sido dita de antemão.** Então cada uma tem a mesma chancezinha de enganar a gente. A lista que o seletor acabar escolhendo é uma delas, e a chance de *alguma* ser ruim e mesmo assim passar é no máximo a soma de todas essas chancezinhas. Essa soma é a cota da união.

[[diagram:union-over-indices]]

Com listas de comprimento \(k\), a chance de ser enganado é então no máximo \(m^k (1-\varepsilon)^{m-k}\): o número de listas vezes a chance de uma regra ruim, cujo exame tem pelo menos \(m - k\) mensagens. A gente quer que esse total seja no máximo \(\delta\), a parcela de treinos azarados que topa aceitar. Como \(1-\varepsilon \le e^{-\varepsilon}\), três linhas resolvem:

\[ \begin{aligned} m^k e^{-\varepsilon (m-k)} &\le \delta \\ k \log m - \varepsilon (m-k) &\le \log \delta \\ \varepsilon &\ge \frac{k \log m + \log(1/\delta)}{m-k} \end{aligned} \]
Tip: Pedimos que a chance total seja no máximo δ, tiramos o logaritmo dos dois lados e passamos ε para um lado. Qualquer ε desse tamanho serve.

**Afirmação (quando todas as sobras passam).** Fixe, antes de qualquer mensagem, um reconstrutor \(B\) que transforma \(k\) exemplos numa regra. Sorteie \(m > k\) exemplos de treino, de forma independente, de \(\mathcal D\), a distribuição de onde vem o e-mail, e chame esses exemplos de \(S\). Deixe o aprendiz \(A\) escolher uma lista \(I\) de \(k\) posições, como \((1, 4, 1, 2)\), e devolver \(A(S) = B(S_I)\), em que \(S_I\) são os exemplos que estão nessas posições. Então, com probabilidade pelo menos \(1 - \delta\) sobre o sorteio de \(S\): se essa regra acerta todo exemplo cuja posição não está em \(I\),

::: formula
\[ \part{risk}{L_{\mathcal D}(A(S))} \le \frac{\part{note}{k \log m} + \part{luck}{\log(1/\delta)}}{\part{exam}{m - k}} . \]

```python
from math import log
m, k, delta = 10_000, 4, 0.05
<<note|note = k * log(m)>>
<<luck|luck = log(1 / delta)>>
<<exam|exam = m - k>>
<<risk|ceiling>> = (<<note|note>> + <<luck|luck>>) / <<exam|exam>>
print(round(note, 1), round(luck, 1), exam, round(ceiling, 4))
```

```text
36.8 3.0 9996 0.004
```

- note: O preço de escolher. \(\log m^k = k \log m\), em que \(\log\) é o logaritmo natural.
  Here: \(4 \log 10{,}000 \approx 36.8\).
- luck: O preço da confiança, o mesmo que você paga desde a lição 2.
  Here: \(\log 20 \approx 3.0\).
- exam: Quantas mensagens sobram para testar a regra. Repetições na lista só deixam sobrar mais, então este é o mínimo.
  Here: \(10{,}000 - 4 = 9{,}996\).
- risk: O risco verdadeiro da regra que o aprendiz devolveu.
  Here: no máximo 0,004, quatro erros em mil.
- all: O risco verdadeiro é no máximo o que você pagou, dividido pelas mensagens que examinaram você.
  Here: \(39.8 / 9{,}996 \approx 0.004\).
:::

Essa é a resposta para a auditora, e é um sim. O certificado dela diz: **se a caixa rotula certo todas as sobras, o risco verdadeiro dela é no máximo 0,004.** A dela rotula. A promessa é de 95%: em no máximo 5% dos sorteios de treino uma caixa pior poderia passar batida.

Pense no filtro como um bilhete para um colega: “guarde as posições 1003, 4750, 3348 e 5037”. Quem tiver o e-mail e o reconstrutor recria o filtro a partir dessa linha, e você paga pelo comprimento da linha. É a conta da [lição 7b](../../07b-description-length/3-page/3-page.html), em que uma regra pagava pela própria descrição, e da [lição 25](../../25-feature-selection/3-page/3-page.html), em que escolher algumas features custava o logaritmo do número de jeitos de escolher.

::: fold De onde vêm essas quatro posições: rode o experimento da auditora
Sorteie 10.000 mensagens, chame de spam as que estão dentro de uma caixa verdadeira (maiúsculas de 0,3 a 0,8, links de 0,2 a 0,6), guarde as quatro posições extremas do spam, reconstrua e conte os erros em tudo.

```python
import random
rng = random.Random(30)
a, b = (0.3, 0.2), (0.8, 0.6)
def inside(x, lo, hi):
    return all(l <= v <= u for v, l, u in zip(x, lo, hi))
xs = [(rng.random(), rng.random()) for _ in range(10_000)]
S = [(x, int(inside(x, a, b))) for x in xs]
P = [i for i, (x, y) in enumerate(S, 1) if y == 1]
I = [f(P, key=lambda i: S[i - 1][0][j]) for j in (0, 1)
     for f in (min, max)]
kept = [S[i - 1][0] for i in I]
lo = [min(x[j] for x in kept) for j in (0, 1)]
hi = [max(x[j] for x in kept) for j in (0, 1)]
errs = sum(int(inside(x, lo, hi)) != y for x, y in S)
print(len(S), len(P), I, errs)
```

Ele imprime `10000 2010 [1003, 4750, 3348, 5037] 0`: dez mil mensagens, 2.010 delas spam, as quatro posições guardadas e uma caixa reconstruída sem erro em nenhuma das dez mil.
:::

::: think
A prova curta não usou nada sobre caixas. Onde ela quebraria se a lista pudesse ser do tamanho do e-mail de treino?
:::

::: fold Uma resposta
Com \(k = m\), não precisa sobrar nada para examinar: \((1-\varepsilon)^0 = 1\), então uma regra ruim sobrevive com certeza, e a fórmula fica com \(m - k = 0\) embaixo. Um aprendiz que pode guardar tudo pode simplesmente decorar.
:::

## Quando uma sobra vem errada

A cota curta tem um ponto fraco: basta uma sobra errada e ela não diz mais nada. E-mail de verdade tem erro. Suponha que um filtro como o dela, treinado em e-mail mais bagunçado, erre 1 sobra em 100. O certificado dele com 10.000 mensagens é **0,063**, e se lê:

**risco verdadeiro ≤ nota do exame (0,010) + oscilação (0,014) + taxa (0,039).**

A nota, escrita \(L_V\), é a parcela das sobras \(V\) que a regra erra. A oscilação é a folga a mais de que uma nota diferente de zero precisa, e some quando a nota é zero. A taxa é o que você paga pela lista. Essa é a **cota de compressão**, e desta vez o certificado diz quantas sobras vieram erradas.

Por que ela é tão mais cara que 0,004? Quando não se permite erro nenhum, uma regra ruim é fácil de pegar: errou uma, está fora. Uma regra que tem direito a alguns erros pode se esconder no meio deles, então é preciso mais mensagem para descartá-la. A prova tem o mesmo esqueleto (uma lista fixa, depois soma todas as listas), com uma ferramenta que lida com erros, a desigualdade de Bernstein: um erro raro não mexe muito numa média. As constantes dela também são arredondadas para cima, então mesmo com um exame limpo ela diz 0,039. Use a cota curta quando der.

::: cauliflower
Os blocos dobrados abaixo são o trecho mais puxado da lição: o teorema por inteiro e a prova. Você pode usar os dois tetos sem eles.
:::

::: fold O teorema por inteiro, lido passo a passo
Ele precisa de uns velhos conhecidos: \(\mathcal Z\) é o conjunto de todos os exemplos possíveis, \(\mathcal H\) é uma classe de regras, e a perda é o quanto custa um erro (aqui 1, e 0 para um acerto).

**Teorema (a cota de compressão).** Seja \(k\) um inteiro positivo e \(B: \mathcal Z^k \to \mathcal H\) uma função que transforma \(k\) exemplos quaisquer numa hipótese. Seja \(m \ge 2k\), tenha a perda valores em \([0, 1]\), e seja \(A\) um aprendiz que, em toda sequência de treino \(S\) de \(m\) exemplos, devolve \(A(S) = B(S_I)\) para alguma lista de posições \(I = (i_1, \dots, i_k)\), cada uma de 1 a \(m\). Seja \(V\) o conjunto dos exemplos de \(S\) cujas posições não estão em \(I\). Então, para todo \(\delta \in (0,1)\), com probabilidade pelo menos \(1 - \delta\) sobre \(S \sim \mathcal D^m\),

::: formula
\[ \begin{aligned} & \part{risk}{L_{\mathcal D}(A(S))} \le \part{grade}{L_V(A(S))} \\ &\quad + \part{wobble}{\sqrt{L_V(A(S)) \, \frac{4 \part{price}{k \log(m/\delta)}}{m}}} \\ &\quad + \part{fee}{\frac{8 \part{price}{k \log(m/\delta)}}{m}} . \end{aligned} \]

```python
from math import log, sqrt
def <<risk|ceiling>>(L_V, k=4, m=10_000, delta=0.05):
    price = <<price|k * log(m / delta)>> / m
    <<wobble|wobble = sqrt(L_V * 4 * price)>>
    <<fee|fee = 8 * price>>
    return <<grade|L_V>> + <<wobble|wobble>> + <<fee|fee>>
print(round(ceiling(0.0), 4), round(ceiling(0.01), 4))
```

```text
0.0391 0.063
```

- risk: O risco verdadeiro da regra que o aprendiz devolveu, o que ninguém consegue medir. A função calcula o teto dele.
  Here: aquilo para o qual a auditora quer um número.
- price: O bilhete e a sorte do argumento curto, juntados num termo só.
  Here: \(4 \log(10{,}000 / 0.05) \approx 48.8\), depois dividido por \(m\).
- grade: O que a auditora mediu: a parcela das sobras que a regra erra.
  Here: 0 para a caixa dela. Suponha 0,01 para um filtro em e-mail mais bagunçado.
- wobble: A folga a mais de que uma nota diferente de zero precisa. A nota está debaixo da raiz, então um exame limpo faz o termo sumir.
  Here: 0 com exame limpo, cerca de 0,014 com 1% de erro.
- fee: O que você paga mesmo com nota perfeita. Cai quase como \(1/m\).
  Here: \(8 \times 48.8 / 10{,}000 \approx 0.039\).
- all: O risco verdadeiro é no máximo a nota do exame, mais uma oscilação que encolhe com a nota, mais uma taxa por ter escolhido.
  Here: 0,039 com exame limpo, 0,063 com 1% de erro.
:::

Quando todas as sobras estão certas, só resta a taxa.

**Corolário (todas as sobras certas).** Nas condições do teorema, se além disso \(L_V(A(S)) = 0\), então, com probabilidade pelo menos \(1 - \delta\) sobre \(S \sim \mathcal D^m\),

\[ L_{\mathcal D}(A(S)) \le \frac{8 k \log(m/\delta)}{m}. \]
Tip: Uma regra reconstruída com \(k\) exemplos que passa em todos os outros tem risco verdadeiro no máximo isto, a não ser num sorteio azarado de e-mail de treino (chance no máximo δ). Para a caixa da auditora, é 0,039.

:::

::: fold Por que médias de eventos raros variam pouco, e a desigualdade de Bernstein
A [desigualdade de Hoeffding](../../04-uniform-convergence/3-page/3-page.html) diz que a média de \(n\) números independentes em \([0, 1]\) fica a no máximo \(\sqrt{\log(2/\delta)/(2n)}\) da esperança, com probabilidade pelo menos \(1 - \delta\). Com \(n = 1{,}000\) e \(\delta = 0.05\), essa folga é de cerca de 0,043, mais que o dobro de um risco verdadeiro de 0,02. Ela tem que cobrir o pior caso, um número que é 0 metade das vezes e 1 na outra metade. Um erro que acontece 2% das vezes é quase sempre 0.

A **variância** mede o quanto um número balança de verdade. Para um número aleatório \(Z\) de média 0, ela é \(\mathbb E[Z^2]\), a distância quadrada média até a média (\(\mathbb E\) é a média ponderada pela probabilidade). Seja \(Z\) “1 se o filtro erra nesta mensagem, senão 0”, menos a taxa de erro 0,02, de modo que a média dele é 0:

\[ \begin{aligned} \mathbb E[Z^2] &= 0.02 \cdot 0.98^2 + 0.98 \cdot 0.02^2 \\ &= 0.02 \cdot 0.98 = 0.0196. \end{aligned} \]
Tip: Z vale 0,98 quando o filtro erra (2% das vezes) e −0,02 nas outras. Eleve cada um ao quadrado, pese pela frequência e some.

Em 1.000 mensagens independentes as variâncias somam 19,6, então a contagem de erros, 20 em média, costuma variar \(\sqrt{19.6} \approx 4.4\). Compare com 1.000 moedas honestas, os números de 0 ou 1 mais barulhentos que existem e o caso que a largura de Hoeffding permite: variância \(1/4\) cada, 250 ao todo, então a contagem delas varia cerca de 16 em torno da média 500.

[[diagram:variance]]

**Desigualdade de Bernstein.** Sejam \(Z_1, \dots, Z_m\) números aleatórios independentes e identicamente distribuídos (i.i.d.), de média zero, e suponha \(|Z_i| < M\) com probabilidade 1 para todo \(i\). Então, para todo \(t > 0\),

::: formula
\[ \part{event}{\mathbb P\left[ \sum_{i=1}^m Z_i > t \right]} \le \part{shape}{\exp}\left( - \frac{\part{reach}{t^2 / 2}}{\part{var}{\sum_{j=1}^m \mathbb E[Z_j^2]} + \part{jump}{M t / 3}} \right). \]

```python
from math import comb, exp
m, L_D, t, M = 1000, 0.02, 15, 1
<<var|var_sum = m * L_D * (1 - L_D)>>
bound = <<shape|exp>>(-(<<reach|t ** 2 / 2>>) / (<<var|var_sum>> + <<jump|M * t / 3>>))
<<event|exact = sum(comb(m, j) * L_D ** j * (1 - L_D) ** (m - j)
            for j in range(m + 1) if j - m * L_D > t)>>
print(round(var_sum, 1), round(bound, 4), round(exact, 4))
print(round(exp(-2 * t ** 2 / m), 4))
```

```text
19.6 0.0103 0.0007
0.6376
```

- event: A chance de a soma ficar mais de \(t\) acima da média dela, que é 0.
  Here: mais de 15 erros acima dos 20 de sempre. A chance binomial exata é 0,0007.
- shape: \(\exp(u)\) é \(e^u\). Com um sinal de menos dentro, uma fração grande quer dizer uma chance minúscula.
  Here: \(e^{-4.57}\).
- reach: Até onde tememos que a soma chegue, ao quadrado e pela metade.
  Here: \(15^2/2 = 112.5\).
- var: A variância total dos \(m\) números.
  Here: 19,6.
- jump: Uma correção para um salto grande e raro. \(M\) é o maior tamanho que um número pode ter.
  Here: \(1 \times 15/3 = 5\).
- all: Passar do ponto por \(t\) fica exponencialmente improvável, e mais depressa quando os números variam pouco.
  Here: \(e^{-112.5/24.6} \approx 0.0103\). A última linha do programa é Hoeffding na mesma pergunta: 0,64, quase inútil.
:::

Leia em palavras: enquanto \(t\) é pequeno perto da variância total dividida por \(M\), a chance de passar do ponto cai como \(e^{-t^2/(2 \cdot \text{variância})}\). Muito além disso, cai como \(e^{-3t/(2M)}\).

Usamos a desigualdade de Bernstein sem provar. A prova segue o caminho de Hoeffding (limitar \(\mathbb E[e^{\lambda Z}]\) e depois aplicar a desigualdade de Markov), sem perder de vista a variância.
:::

::: fold Uma regra fixada de antemão, medida por Bernstein
Fixe uma hipótese \(h\) antes de ver os dados. Uma perda \(\ell(h, z)\) dá nota a \(h\) num exemplo \(z\) do conjunto \(\mathcal Z\) de todos os exemplos; na perda 0-1, é 1 num erro e 0 caso contrário. Então \(L_S(h) = \frac1m \sum_i \ell(h, z_i)\) e \(L_{\mathcal D}(h) = \mathbb E_{z \sim \mathcal D}[\ell(h, z)]\).

**Lema (uma hipótese fixa).** Seja \(\ell: \mathcal H \times \mathcal Z \to [0, 1]\) uma perda, \(\mathcal D\) uma distribuição qualquer sobre exemplos e \(h\) uma hipótese fixa. Então, para todo \(\delta \in (0, 1)\),

\[ \begin{aligned} \text{(1)} \quad & \mathbb P_{S \sim \mathcal D^m}\Big[ L_S(h) \ge L_{\mathcal D}(h) \\ &\quad + \sqrt{\frac{2 L_{\mathcal D}(h) \log(1/\delta)}{m}} \\ &\quad + \frac{2 \log(1/\delta)}{3m} \Big] \le \delta, \end{aligned} \]
Tip: O erro de treino raramente fica muito acima do risco verdadeiro, por uma folga que é pequena quando o risco verdadeiro é pequeno.

::: formula
\[ \begin{aligned} \part{fail}{\text{(2)}} \quad & \part{fail}{\mathbb P_{S \sim \mathcal D^m}}\Big[ \part{truth}{L_{\mathcal D}(h)} \ge \part{seen}{L_S(h)} \\ &\quad + \part{root}{\sqrt{\frac{2 L_S(h) \log(1/\delta)}{m}}} \\ &\quad + \part{tail}{\frac{4 \log(1/\delta)}{m}} \Big] \le \part{fail}{\delta}. \end{aligned} \]

```python
import random
from math import log, sqrt
rng, m, delta, <<truth|L_D>> = random.Random(1), 1000, 0.05, 0.02
L = log(1 / delta)
bad = 0
for _ in range(20_000):
    <<seen|L_S = sum(rng.random() < L_D for _ in range(m)) / m>>
    <<root|root = sqrt(2 * L_S * L / m)>>
    <<tail|tail = 4 * L / m>>
    bad += L_D >= <<seen|L_S>> + <<root|root>> + <<tail|tail>>
<<fail|print(bad / 20_000 <= delta)>>
```

```text
True
```

- truth: O risco verdadeiro da regra fixa. A simulação conhece, e você normalmente não.
  Here: 0,02.
- seen: O erro que dá para contar, nos seus \(m\) exemplos.
  Here: perto de 0,02 em cada semana simulada.
- root: A folga que depende do quanto o erro balança. Sem erro de treino, sem raiz.
  Here: cerca de 0,011 quando \(L_S = 0.02\).
- tail: O preço dos saltos grandes e raros. Encolhe como \(1/m\).
  Here: \(4 \times 3.0/1000 \approx 0.012\).
- fail: Com que frequência deixamos a afirmação estar errada, sobre o sorteio do e-mail de treino.
  Here: no máximo em 5% das semanas. A simulação não acha nenhuma.
- all: A não ser numa parcela \(\delta\) das semanas, o risco verdadeiro fica abaixo do erro de treino mais as duas folgas.
  Here: uma folga de 0,023, onde Hoeffding precisa de 0,043.
:::

*Prova de (1).* Seja \(\alpha_i = \ell(h, z_i) - L_{\mathcal D}(h)\) para \(i\) de 1 a \(m\). Cada \(\alpha_i\) depende só de \(z_i\), então os \(\alpha_i\) são i.i.d., e a média deles é \(\mathbb E[\ell(h, z_i)] - L_{\mathcal D}(h) = 0\). Agora, a variância:

\[ \begin{aligned} \mathbb E[\alpha_i^2] &= \mathbb E[\ell(h, z_i)^2] \\ &\quad - 2 L_{\mathcal D}(h)\, \mathbb E[\ell(h, z_i)] + L_{\mathcal D}(h)^2 \\ &= \mathbb E[\ell(h, z_i)^2] - L_{\mathcal D}(h)^2 \\ &\le \mathbb E[\ell(h, z_i)^2] \le L_{\mathcal D}(h). \end{aligned} \]
Tip: Abra o quadrado, use que a perda tem média igual ao risco verdadeiro, jogue fora um quadrado (nunca negativo) e use que um número em [0, 1] é pelo menos o próprio quadrado. Então a variância é no máximo o risco verdadeiro.

Além disso, \(|\alpha_i| \le 1\), porque \(\ell\) e \(L_{\mathcal D}(h)\) estão os dois em \([0, 1]\). Então \(|\alpha_i| < M\) para todo \(M > 1\), e Bernstein se aplica para cada um desses \(M\). A probabilidade do lado esquerdo não depende de \(M\), então deixar \(M\) encolher até 1 dá a cota com \(M = 1\). A variância total é no máximo \(m L_{\mathcal D}(h)\), e um denominador maior só afrouxa a cota:

\[ \mathbb P\left[ \sum_{i=1}^m \alpha_i > t \right] \le \exp\left( - \frac{t^2/2}{m L_{\mathcal D}(h) + t/3} \right). \]
Tip: Bernstein, com M = 1 e a variância total trocada pelo teto dela, m vezes o risco verdadeiro.

Agora escolha \(t\) de modo que o lado direito seja igual a \(\delta\). Tire os logaritmos:

\[ t^2 - \tfrac23 \log(1/\delta)\, t - 2 \log(1/\delta)\, m L_{\mathcal D}(h) = 0. \]
Tip: “Lado direito igual a δ”, rearrumado numa equação de segundo grau em t.

A raiz positiva dela é

\[ \begin{aligned} t &= \tfrac13 \log(1/\delta) \\ &\quad + \sqrt{\tfrac19 \log^2(1/\delta) + 2 \log(1/\delta)\, m L_{\mathcal D}(h)} \\ &\le \tfrac23 \log(1/\delta) + \sqrt{2 \log(1/\delta)\, m L_{\mathcal D}(h)}, \end{aligned} \]
Tip: A fórmula de Bhaskara, e depois: a raiz de uma soma é no máximo a soma das raízes.

e chamamos o lado direito de \(t'\). Como \(\frac1m \sum_i \alpha_i = L_S(h) - L_{\mathcal D}(h)\), o evento “\(\sum_i \alpha_i \ge t'\)” é exatamente o evento ruim de (1). Se \(L_{\mathcal D}(h) = 0\), a perda é 0 com probabilidade 1, então \(L_S(h) = 0\) e o evento ruim não pode acontecer. Caso contrário, \(t' > t\) (a raiz de uma soma de dois números positivos é estritamente menor que a soma das raízes), então \(\{\sum_i \alpha_i \ge t'\}\) está contido em \(\{\sum_i \alpha_i > t\}\), cuja probabilidade é no máximo \(\delta\). Isso prova (1).

Os dois eventos ruins, contados em 20.000 sequências de treino, com as duas folgas do exemplo resolvido:

```python
import random
from math import log, sqrt
rng, m, delta, L_D = random.Random(1), 1000, 0.05, 0.02
L = log(1 / delta)
bad1 = bad2 = 0
for _ in range(20_000):
    L_S = sum(rng.random() < L_D for _ in range(m)) / m
    bad1 += L_S >= L_D + sqrt(2 * L_D * L / m) + 2 * L / (3 * m)
    bad2 += L_D >= L_S + sqrt(2 * L_S * L / m) + 4 * L / m
print(round(bad1 / 20_000, 4), round(bad2 / 20_000, 4))
print(round(sqrt(2 * 0.02 * L / m) + 4 * L / m, 4),
      round(sqrt(log(2 / delta) / (2 * m)), 4))
```

Ele imprime `0.0037 0.0` e `0.0229 0.0429`: cada evento acontece muito menos que 5% das vezes, e a folga de Bernstein é cerca de metade da de Hoeffding.

*Prova de (2).* Aplique Bernstein a \(-\alpha_1, \dots, -\alpha_m\). Eles continuam i.i.d., de média zero, com as mesmas variâncias e tamanho no máximo 1, então, com o mesmo \(t\), com probabilidade pelo menos \(1 - \delta\), \(\sum_i (-\alpha_i) \le t\). Divida por \(m\) e use o teto de \(t\):

\[ \begin{aligned} & L_{\mathcal D}(h) - L_S(h) \le a + \sqrt{b\, L_{\mathcal D}(h)}, \\ & a = \frac{2\log(1/\delta)}{3m}, \quad b = \frac{2 \log(1/\delta)}{m}. \end{aligned} \]
Tip: O risco verdadeiro passa o erro de treino no máximo por um termo pequeno e uma raiz, mas a raiz ainda contém o risco verdadeiro.

Para soltar o risco de lá, escreva \(x = \sqrt{L_{\mathcal D}(h)}\) e \(c = L_S(h) + a\). A desigualdade vira \(x^2 - \sqrt b\, x - c \le 0\). Uma parábola voltada para cima só é no máximo zero entre as raízes dela, então \(x\) é no máximo a maior:

\[ x \le \frac{\sqrt b + \sqrt{b + 4c}}{2}. \]
Tip: A maior raiz da equação é o máximo que x pode ser.

Elevando ao quadrado,

\[ \begin{aligned} L_{\mathcal D}(h) = x^2 &\le \frac{2b + 4c + 2\sqrt{b^2 + 4bc}}{4} \\ &\le \frac{2b + 4c + 2(b + 2\sqrt{bc})}{4} \\ &= b + c + \sqrt{bc}, \end{aligned} \]
Tip: Eleve a raiz ao quadrado e depois use que a raiz de b² + 4bc é no máximo b + 2√(bc), como se vê elevando isso ao quadrado.

Ponha de volta \(c = L_S(h) + a\) e divida a raiz com \(\sqrt{bL_S + ab} \le \sqrt{bL_S} + \sqrt{ab}\):

\[ L_{\mathcal D}(h) \le L_S(h) + \sqrt{b\, L_S(h)} + \left(a + b + \sqrt{ab}\right). \]
Tip: Agora o risco verdadeiro está limitado por coisas que dá para calcular: o erro de treino, uma raiz dele e uma constante sobre m.

Com \(\lambda = \log(1/\delta)/m\), temos \(a = \frac23\lambda\), \(b = 2\lambda\) e \(\sqrt{ab} = \frac{2}{\sqrt3}\lambda\), então \(a + b + \sqrt{ab} = \left(\frac23 + 2 + \frac{2}{\sqrt 3}\right)\lambda \approx 3.82\,\lambda < 4\lambda\). E \(\sqrt{b L_S(h)} = \sqrt{2 L_S(h)\log(1/\delta)/m}\). Então, com probabilidade pelo menos \(1 - \delta\), o risco verdadeiro fica estritamente abaixo do lado direito que está dentro de (2), e é isso que (2) diz. \(\blacksquare\)

É fácil conferir a constante na máquina: calcule \((a + b + \sqrt{ab})/\lambda\), depois jogue 100.000 pares aleatórios na desigualdade de partida e anote até onde \(L_{\mathcal D}\) chega a passar de \(L_S + \sqrt{bL_S}\).

```python
import random
from math import log, sqrt
m, L = 1000, log(1 / 0.05)
a, b = 2 * L / (3 * m), 2 * L / m
print(round((a + b + sqrt(a * b)) / (L / m), 3))
rng, worst = random.Random(5), 0.0
for _ in range(100_000):
    L_S, L_D = rng.random(), rng.random()
    if L_D - L_S <= a + sqrt(b * L_D):
        gap = L_D - L_S - sqrt(b * L_S)
        worst = max(worst, gap / (L / m))
print(round(worst, 3))
```

Ele imprime `3.821` e `2.074`: o pior par encontrado fica abaixo do 3,82 que a prova permite.
:::

::: fold O lema do hold-out: uma regra avaliada em e-mail que ela nunca viu
Monte \(h_T\) com uma sequência \(T\) de \(k\) exemplos e depois dê nota a ela numa sequência nova \(V\). Agora \(h_T\) é aleatória, mas está fixada *antes* de \(V\) ser sorteada, e é só disso que precisamos.

**Lema (hold-out).** Tenha a perda valores em \([0, 1]\). Seja \(T\) uma sequência de \(k\) exemplos, \(h_T\) uma hipótese qualquer calculada a partir de \(T\), e \(V\) uma sequência de exemplos sorteados i.i.d. de \(\mathcal D\), independentemente de \(T\). Então

::: formula
\[ \begin{aligned} \part{fail}{\mathbb P}\Big[ & \part{gap}{L_{\mathcal D}(h_T) - L_V(h_T)} \ge \\ & \part{root}{\sqrt{\frac{2 L_V(h_T) \log(1/\delta)}{|V|}}} \\ & + \part{tail}{\frac{4 \log(1/\delta)}{|V|}} \Big] \le \part{fail}{\delta}. \end{aligned} \]

```python
import random
from math import log, sqrt
rng, k, n, delta = random.Random(15), 4, 2000, 0.05
a, b = (0.3, 0.2), (0.8, 0.6)
def inside(x, lo, hi):
    return all(lo[j] <= x[j] <= hi[j] for j in (0, 1))
draw = lambda: (rng.random(), rng.random())
bad = 0
for _ in range(2000):
    P = [x for x in (draw() for _ in range(k)) if inside(x, a, b)]
    lo = [min((x[j] for x in P), default=1) for j in (0, 1)]
    hi = [max((x[j] for x in P), default=0) for j in (0, 1)]
    L_D = 0.2 - max(0, hi[0] - lo[0]) * max(0, hi[1] - lo[1])
    V = [draw() for _ in range(n)]
    L_V = sum(inside(x, a, b) != inside(x, lo, hi) for x in V) / n
    c = log(1 / delta) / n
    <<root|root = sqrt(2 * L_V * c)>>
    <<tail|tail = 4 * c>>
    bad += <<gap|L_D - L_V>> >= <<root|root>> + <<tail|tail>>
<<fail|print(bad / 2000)>>
```

```text
0.0005
```

- gap: O quanto a regra é de fato pior que a nota dela. No programa, a caixa verdadeira tem área 0,2 e toda caixa construída fica dentro dela, então o risco verdadeiro é a diferença das áreas.
  Here: sorteie \(k = 4\) mensagens, feche o spam delas numa caixa, dê nota em mais 2.000.
- root: A folga, no tamanho dado pela nota \(L_V\) e por quantos exemplos foram avaliados, \(|V|\).
  Here: \(|V| = 2{,}000\).
- tail: A parte que você paga mesmo com nota perfeita.
  Here: \(4 \times 3.0/2000 = 0.006\).
- fail: Sobre os dois sorteios, \(T\) e \(V\).
  Here: uma rodada ruim em duas mil, bem menos que 5%.
- all: Uma nota em e-mail não visto, mais a folga de Bernstein, é um teto para o risco verdadeiro.
  Here: a linha `bad +=` conta as rodadas em que isso falha.
:::

*Prova.* Condicione em \(T\). Conhecido \(T\), \(h_T\) é uma hipótese fixa. Como \(V\) é independente de \(T\), continua sendo \(|V|\) sorteios i.i.d. de \(\mathcal D\). Então a parte (2) do lema anterior se aplica, com \(V\) no papel de \(S\), e a chance do evento ruim dado \(T\) é no máximo \(\delta\). Isso vale para todo valor de \(T\). A chance total é a média dessas sobre \(T\), e uma média de números que são cada um no máximo \(\delta\) é no máximo \(\delta\). \(\blacksquare\)

Se a auditora tivesse dito as quatro posições antes de o e-mail chegar, isto sozinho certificaria a caixa dela: com 9.996 avaliadas, nenhum erro e \(\delta = 0.05\), a folga é \(4 \cdot 3.0 / 9{,}996 \approx 0.0012\).
:::

::: fold A prova da cota de compressão, em cinco passos
*Prova.* Para cada lista \(I\) de \(k\) posições (o conjunto de todas essas listas se escreve \([m]^k\)), seja \(h_I = B(S_I)\) a hipótese reconstruída com os exemplos dessas posições, e seja \(V_I\) o conjunto dos exemplos das outras posições. Seja \(n = m - k\).

::: steps
**Uma lista fixa.** \(h_I\) depende só dos exemplos das posições de \(I\), e \(V_I\) tem os exemplos das outras posições. Os \(m\) exemplos são independentes, então os dois grupos também são, e o lema do hold-out se aplica com \(T = S_I\) e \(V = V_I\). Uma lista com repetições deixa mais que \(n\) sobras, nunca menos: \(|V_I| \ge n\). Os dois termos de folga encolhem conforme \(|V|\) cresce, então calcular a folga com \(n\) dá um corte pelo menos tão grande, e o evento
\[ \begin{aligned} E_I = \Big\{ & L_{\mathcal D}(h_I) - L_{V_I}(h_I) \ge \\ & \sqrt{\frac{2 L_{V_I}(h_I) \log(1/\delta)}{n}} \\ & + \frac{4 \log(1/\delta)}{n} \Big\} \end{aligned} \]
Tip: O evento “a lista I nos engana”: a regra dela é muito pior do que a nota do exame diz.
tem \(\mathbb P[E_I] \le \delta\).
Why: ele está contido no evento ruim do lema do hold-out.

**Todas as listas de uma vez.**
\[ \mathbb P\left[ \exists I \in [m]^k : E_I \right] \le \sum_{I \in [m]^k} \mathbb P[E_I] \le m^k \delta. \]
Tip: A chance de pelo menos uma lista nos enganar (∃ se lê “existe”) é no máximo o número de listas vezes a chance de uma.
Why: a cota da união, sobre as \(m^k\) listas.

**A lista do aprendiz é uma delas.** Seja qual for \(S\), \(A(S) = h_I\) para a lista \(I\) que ele escolheu, e aí \(V = V_I\). Então, com probabilidade pelo menos \(1 - m^k \delta\),
\[ \begin{aligned} & L_{\mathcal D}(A(S)) \le L_V(A(S)) \\ &\quad + \sqrt{\frac{2 L_V(A(S)) \log(1/\delta)}{n}} \\ &\quad + \frac{4 \log(1/\delta)}{n}. \end{aligned} \]
Tip: Se nenhuma lista nos engana, a do aprendiz também não.
Why: uma escolha que depende de \(S\), do jeito que for, não escapa de um evento que cobre todas as escolhas.

**Troque o nome da confiança.** Seja \(\delta' = m^k \delta\), a chance de falha que acabamos tendo de verdade, e tome \(\delta' < 1\). Então
\[ \begin{aligned} \log(1/\delta) &= k \log m + \log(1/\delta') \\ &\le k \log m + k \log(1/\delta') \\ &= k \log(m/\delta'). \end{aligned} \]
Tip: O logaritmo do δ minúsculo de cada lista é o preço das listas mais o preço da confiança final, que arredondamos para cima por um fator k.
Why: \(k \ge 1\) e \(\log(1/\delta') > 0\).

**De \(n\) para \(m\).** Como \(m \ge 2k\), \(n = m - k \ge m/2\), então \(1/n \le 2/m\). Escrevendo \(L_V\) para \(L_V(A(S))\),
\[ \begin{aligned} \sqrt{\frac{2 L_V \log(1/\delta)}{n}} &\le \sqrt{L_V \cdot \frac{4 k \log(m/\delta')}{m}}, \\ \frac{4 \log(1/\delta)}{n} &\le \frac{8 k \log(m/\delta')}{m}. \end{aligned} \]
Tip: Ponha os dois últimos fatos nos dois termos de folga. É daqui que saem as constantes 4 e 8.
Why: ponha o passo 4 e \(1/n \le 2/m\) no passo 3.
:::

Então, com probabilidade pelo menos \(1 - \delta'\), a desigualdade do teorema vale com \(\delta'\) no lugar de \(\delta\). Como \(\delta'\) era um número qualquer em \((0, 1)\), chamá-lo de \(\delta\) prova o teorema. O corolário é o caso \(L_V(A(S)) = 0\), em que os dois primeiros termos somem. \(\blacksquare\)
:::

::: fold Quão frouxa ela é, em caixas de verdade?
Treine a caixa mais justa em 1.000 sequências de treino aleatórias de 2.000 mensagens cada, calcule o risco verdadeiro exato de cada caixa e compare o pior deles com os dois tetos.

```python
import random
from math import log
rng, m, k, delta = random.Random(7), 2000, 4, 0.05
a, b = (0.3, 0.2), (0.8, 0.6)
area = lambda lo, hi: (hi[0] - lo[0]) * (hi[1] - lo[1])
risks = []
for _ in range(1000):
    xs = [(rng.random(), rng.random()) for _ in range(m)]
    P = [x for x in xs
         if all(a[j] <= x[j] <= b[j] for j in (0, 1))]
    lo = [min(x[j] for x in P) for j in (0, 1)]
    hi = [max(x[j] for x in P) for j in (0, 1)]
    risks.append(area(a, b) - area(lo, hi))
eps = 8 * k * log(m / delta) / m
short = (k * log(m) + log(1 / delta)) / (m - k)
print(round(eps, 4), round(short, 4), round(max(risks), 4))
print(sum(r > eps for r in risks) / len(risks))
```

Ele imprime `0.1695 0.0167 0.0062` e `0.0`. A pior de mil caixas teve risco verdadeiro 0,0062: abaixo da cota curta e quase trinta vezes abaixo do corolário. A cota não sabe nada sobre caixas além do número 4. Ela deixa de ser apertada para valer para tudo.
:::

## Que classes dá para reconstruir?

O teorema precisa de um aprendiz cuja saída é reconstruída com \(k\) exemplos. Um esquema de compressão promete que esse aprendiz existe para uma classe inteira de regras, chegue o e-mail que chegar. O seletor ganha a letra \(\kappa\) (o capa grego) e o reconstrutor fica com a letra \(B\). Lembre que uma sequência de treino é **realizável** pela classe \(\mathcal H\) quando alguma regra dela rotula certo todos os exemplos.

**Uma classe tem um esquema de compressão de tamanho \(k\) quando toda sequência de treino realizável, de qualquer comprimento, pode ser reduzida a \(k\) dos seus exemplos, com os quais se reconstrói uma regra sem erro na sequência inteira.** Uma regra assim passa em todas as sobras, então a cota curta se aplica na hora: uma classe com esquema de compressão é aprendível sempre que alguma regra dela rotula o e-mail perfeitamente. Nem sinal de dimensão VC.

Com dois rótulos, e-mail com ruído também não pede esquema novo: jogue fora o e-mail que a melhor regra erra e comprima o resto.

::: fold A definição em símbolos
**Definição (esquema de compressão).** Seja \(\mathcal H\) uma classe de funções das mensagens \(\mathcal X\) nos rótulos \(\mathcal Y\), e \(k\) um inteiro positivo. \(\mathcal H\) tem um esquema de compressão de tamanho \(k\) se para todo \(m\) existem funções \(\kappa: \mathcal Z^m \to [m]^k\) e \(B: \mathcal Z^k \to \mathcal H\) tais que, para todo \(h \in \mathcal H\) e toda sequência de treino da forma \(S = ((x_1, h(x_1)), \dots, (x_m, h(x_m)))\), a hipótese \(h' = B(S_I)\), com \(I = \kappa(S)\), tem \(L_S(h') = 0\).

\(\kappa\) lê \(m\) exemplos e escreve uma lista de \(k\) posições, com repetições permitidas. Nas oito mensagens ele escreveu \((1, 4, 1, 2)\). Como \(L_V(h') = 0\) também, o caso limpo do teorema também se aplica: risco verdadeiro no máximo \(8k\log(m/\delta)/m\) quando \(m \ge 2k\).
:::

::: fold E quando nenhuma regra é perfeita?
Os usuários erram o rótulo, e aí não há caixa que acerte tudo. Nesse cenário agnóstico, um esquema não pode prometer zero erro. Ele promete se sair pelo menos tão bem quanto a melhor regra da classe.

**Definição (esquema de compressão para sequências não realizáveis).** \(\mathcal H\) tem um esquema de compressão de tamanho \(k\) para sequências não realizáveis se para todo \(m\) existem \(\kappa: \mathcal Z^m \to [m]^k\) e \(B: \mathcal Z^k \to \mathcal H\) tais que, para toda sequência de treino \(S = ((x_1, y_1), \dots, (x_m, y_m))\), com rótulos quaisquer, a hipótese \(h' = B(S_{\kappa(S)})\) satisfaz \(L_S(h') \le L_S(h)\) para todo \(h \in \mathcal H\).

Ou seja, \(h'\) é uma hipótese ERM, de menor erro de treino na classe. Com dois rótulos, isso sai de graça.

**Lema (e-mail com ruído sai de graça).** Com dois rótulos, suponha que \(k\) exemplos guardados sempre bastem para as sequências de \(\mathcal H\) rotuladas perfeitamente. Então \(k\) também bastam para uma sequência qualquer, inclusive as com ruído.

*Prova.* Dada uma \(S\) qualquer, primeiro ache uma hipótese ERM \(h \in \mathcal H\). Segundo, descarte todo exemplo que \(h\) erra, e chame o que sobra de \(S'\). Todo exemplo de \(S'\) leva o rótulo que \(h\) dá a ele, então \(S'\) é realizável. Terceiro, complete \(S'\) de volta até o comprimento \(m\) repetindo alguns dos exemplos, rode nela o \(\kappa\) do caso realizável e traduza as \(k\) posições em posições de \(S\). O \(B\) do caso realizável para o comprimento \(m\) é usado sem mudança.

O \(h'\) reconstruído é consistente com \(S'\), então só pode errar nos exemplos descartados, e eles são exatamente \(m L_S(h)\). Logo \(L_S(h') \le L_S(h) \le L_S(g)\) para todo \(g \in \mathcal H\). Se \(h\) erra em todos os \(m\) exemplos, \(L_S(h) = 1\) e qualquer lista serve. \(\blacksquare\)

A cota de compressão não precisa mudar nada para este caso, porque já permite \(L_V > 0\).

Aqui vai essa extensão aplicada aos limiares, “spam quando a proporção de maiúsculas é pelo menos \(\theta\)” (o teta grego). O esquema realizável deles tem tamanho 1: guarde o exemplo de spam de menor score e reconstrua \(\theta\) como esse score. Sem spam nenhum, guarde a mensagem de maior score \(x\) e faça \(\theta = x + 1\). O programa sorteia 200 mensagens com limiar verdadeiro 0,6, troca cerca de 10% dos rótulos, acha um limiar ERM, descarta os erros dele, guarda um exemplo e reconstrói.

```python
import random
rng, m = random.Random(8), 200
xs = [rng.random() for _ in range(m)]
S = [(x, int(x >= 0.6) ^ (rng.random() < 0.1)) for x in xs]
errors = lambda th: sum(int(x >= th) != y for x, y in S)
erm = min(sorted(xs) + [2.0], key=errors)
clean = [i for i, (x, y) in enumerate(S, 1)
         if int(x >= erm) == y]
junk = [i for i in clean if S[i - 1][1] == 1]
i1 = min(junk, key=lambda i: S[i - 1][0])
th = S[i1 - 1][0]
print(errors(erm), len(clean), i1, errors(th))
```

Ele imprime `13 187 186 13`: o limiar ERM comete 13 erros, 187 exemplos sobrevivem, o esquema guarda o exemplo 186, e o limiar reconstruído só com esse exemplo também comete 13.

[[diagram:agnostic-upgrade]]
:::

## Conserte o bug: três scores

A auditora tem um pedido. No próximo trimestre o filtro ganha um terceiro score, a proporção de palavras com erro de grafia no assunto, então as caixas passam a viver em três scores. O *compliance* quer risco verdadeiro no máximo 5%, com probabilidade pelo menos 95% (\(\delta = 0.05\)), e o orçamento é de 12.000 rótulos.

Primeiro decida quais mensagens de spam o seletor guarda. A sua lista tem que reconstruir uma caixa perfeita para **toda** sequência de treino limpa, e não só para as típicas. Depois veja o que acontece quando o e-mail não é limpo.

[[lab-act2]]

## O que você tem na mão

Você disse sim à auditora, com prova na mão.

::: recap
- Se uma regra pode ser reconstruída com \(k\) dos seus \(m\) exemplos de treino, os outros exemplos podem testar a regra. Um **esquema de compressão** é um seletor \(\kappa\) e um reconstrutor \(B\) desse tipo, e o comprimento \(k\) da lista é o tamanho dele.
- O seletor olhou tudo, então você paga por toda lista que ele poderia ter pego: \(\log m^k = k \log m\). Depois, você soma uma chancezinha de falha para cada lista.
- Todas as sobras certas: **risco verdadeiro ≤ \((k\log m + \log(1/\delta))/(m-k)\)**.
- Algumas sobras erradas: nota do exame, mais oscilação, mais taxa. Informe a nota.
- Com dois rótulos, e-mail com ruído não pede esquema novo: fique com a melhor regra, descarte os erros dela e comprima o resto.
- Caixas, semiespaços, regras polinomiais e dados com margem se comprimem, cada um nas condições da sua prova.
:::

Dois certificados assinados. Aí o seu time aparece com um pedido. Eles têm limiares de score de spam em que já confiavam muito antes de o e-mail desta semana chegar, em uns bem mais que em outros, e não querem escolher um só. Para cada mensagem, querem sortear um limiar, os mais confiáveis com mais frequência, e deixar que ele decida.

“Certifique *isso*”, dizem. Toda cota que você tem fala de uma regra só. O que dá para prometer sobre uma mistura ponderada, e o que a confiança que você tinha antes de ver qualquer e-mail tem a ver com isso? É a próxima lição.

## Ainda com fôlego?

Cada classe abaixo cumpre a mesma promessa: mostrar quais exemplos guardar, como reconstruir e por que a regra reconstruída não comete erro.

::: fold Caixas: dois exemplos por score
A classe dos **retângulos alinhados aos eixos em \(\mathbb R^d\)** tem um intervalo por score e é infinita não enumerável. Ela conta a caixa vazia, que diz ok em toda parte. Ela tem um esquema de compressão de tamanho \(2d\).

- \(\kappa\): para cada score, guarde a posição de um exemplo de spam com o menor valor e a de um com o maior. Sem spam nenhum, guarde \(2d\) posições quaisquer.
- \(B\): desenhe a caixa mais justa em volta do spam que está entre os exemplos guardados. Se nenhum deles for spam, devolva a caixa vazia.

*Prova.* Se \(S\) tem spam, o spam guardado inclui os dois extremos de todo score, então a caixa reconstruída tem as mesmas \(2d\) pontas da caixa mais justa em volta de todo o spam. A [lição 8](../../08-runtime-of-learning/3-page/3-page.html) provou que a caixa mais justa é consistente com toda sequência realizável. Se \(S\) não tem spam, a caixa vazia é consistente. De um jeito ou de outro, \(L_S(B(S_{\kappa(S)})) = 0\). \(\blacksquare\)

[[diagram:compress-rebuild]]

Um teste com e-mail aleatório é mais fraco que essa prova. O programa roda o esquema em três scores, em 300 caixas verdadeiras aleatórias com 500 mensagens cada, e depois de novo sem a última vaga (a de mais erros de grafia).

```python
import random
rng, d, fails, short = random.Random(16), 3, 0, 0
def inside(x, lo, hi):
    return all(a <= v <= b for v, a, b in zip(x, lo, hi))
for _ in range(300):
    lo = [rng.uniform(0, 0.5) for _ in range(d)]
    hi = [l + rng.uniform(0, 0.5) for l in lo]
    xs = [[rng.random() for _ in range(d)] for _ in range(500)]
    S = [(x, inside(x, lo, hi)) for x in xs]
    P = [i for i, (x, y) in enumerate(S) if y] or [0]
    I = [f(P, key=lambda i: S[i][0][j]) for j in range(d)
         for f in (min, max)]
    def wrong(kept):
        T = [S[i][0] for i in kept if S[i][1]]
        a = [min((x[j] for x in T), default=1) for j in range(d)]
        b = [max((x[j] for x in T), default=0) for j in range(d)]
        return any(inside(x, a, b) != y for x, y in S)
    fails += wrong(I)
    short += wrong(I[:-1])
print(fails, short)
```

Ele imprime `0 89`. O esquema completo não falhou nenhuma vez. O quebrado falhou em 89 rodadas e *passou em 211*, e é por isso que o laboratório não testou o seu esquema em e-mail aleatório: ele montou a sequência de treino que o quebra.
:::

::: fold Semiespaços: o ponto do fecho mais próximo da origem
Aqui os rótulos são \(y = +1\) para spam e \(-1\) para ok, como na [lição 9a](../../09a-halfspaces-perceptron/3-page/3-page.html). Uma mensagem é um vetor \(\mathbf x \in \mathbb R^d\), e um **semiespaço homogêneo** é \(\mathbf x \mapsto \operatorname{sign}(\langle \mathbf w, \mathbf x \rangle)\), com \(\langle \mathbf w, \mathbf x \rangle = \sum_j w_j x_j\) e \(\operatorname{sign}\) dando \(+1\) para um número positivo e \(-1\) caso contrário. Pegamos sequências que algum \(\mathbf w^\star\) separa sem nenhuma mensagem na fronteira: \(y_i \langle \mathbf w^\star, \mathbf x_i \rangle > 0\) para todo \(i\). Existe um esquema de compressão de tamanho \(d\): em duas dimensões, dois exemplos reconstroem um semiespaço consistente, não importa quantos existam.

**Enfie o rótulo dentro do ponto.** Como \(y_i \langle \mathbf w, \mathbf x_i \rangle = \langle \mathbf w, y_i \mathbf x_i \rangle\), o exemplo \(i\) está certo exatamente quando \(\langle \mathbf w, \mathbf u_i \rangle > 0\), em que \(\mathbf u_i = y_i \mathbf x_i\). Então podemos fingir que todo rótulo é \(+1\).

Uma **combinação convexa** de pontos é uma média ponderada: \(\sum_i \lambda_i \mathbf u_i\), com pesos \(\lambda_i \ge 0\) somando 1. Todas elas juntas formam o **fecho convexo**, o formato que um elástico faz em volta dos pontos.

**O esquema.** \(\kappa\) acha o ponto \(\mathbf w\) do fecho com o menor comprimento \(\|\mathbf w\| = \sqrt{\langle \mathbf w, \mathbf w\rangle}\), escreve esse ponto como combinação convexa de no máximo \(d\) dos \(\mathbf u_i\) e guarda as posições deles. \(B\) forma os \(\mathbf u\) dos exemplos guardados e devolve o ponto mais curto do fecho *deles*.

Primeiro um caso pequeno:

| mensagem \(\mathbf x\) | rótulo | \(\mathbf u = y\mathbf x\) |
|---|---|---|
| (1, 2) | +1 | (1, 2) |
| (3, 1) | +1 | (3, 1) |
| (2, 2) | +1 | (2, 2) |
| (−1; −0,5) | −1 | (1; 0,5) |
| (−2, 1) | −1 | (2, −1) |
| (0,5; −2) | −1 | (−0,5; 2) |

O ponto \((1, 0.5)\) está a 1,12 da origem, mas a aresta de \((2, -1)\) a \((-0.5, 2)\) passa mais perto. O ponto mais próximo está nessa aresta: \(\mathbf w = (42/61, 35/61)\), a uma distância de 0,90. Para calcular pontos mais próximos usamos o método de Gilbert: comece num ponto do fecho, ache o ponto dos dados com o menor \(\langle \mathbf w, \mathbf u \rangle\), vá para o ponto mais próximo do segmento na direção dele e repita.

```python
def dot(u, v): return sum(a * b for a, b in zip(u, v))
def min_norm(U, steps=20_000):
    w = list(U[0])
    for _ in range(steps):
        p = min(U, key=lambda u: dot(w, u))
        d = [wi - pi for wi, pi in zip(w, p)]
        if dot(d, d) == 0: break
        a = min(1.0, max(0.0, dot(w, d) / dot(d, d)))
        w = [wi - a * di for wi, di in zip(w, d)]
    return w
S = [((1, 2), 1), ((3, 1), 1), ((2, 2), 1),
     ((-1, -0.5), -1), ((-2, 1), -1), ((0.5, -2), -1)]
U = [tuple(y * xi for xi in x) for x, y in S]
w = min_norm(U)
face = [u for u in U if dot(w, u) - dot(w, w) < 1e-6]
print([round(c, 3) for c in w], face)
w2 = min_norm(face)
print([round(c, 3) for c in w2], min(dot(w2, u) for u in U) > 0)
```

Ele imprime `[0.689, 0.574] [(2, -1), (-0.5, 2)]` e depois `[0.689, 0.574] True`: o ponto mais próximo, os dois pontos em que ele se apoia, o mesmo ponto reconstruído a partir desses dois e um produto positivo com todos os seis \(\mathbf u_i\).

[[diagram:min-norm]]

Agora, a prova de que isso sempre funciona.

*Prova. Passo 1: a origem não está no fecho.* Para qualquer combinação convexa, \(\langle \mathbf w^\star, \sum_i \lambda_i \mathbf u_i \rangle = \sum_i \lambda_i \langle \mathbf w^\star, \mathbf u_i \rangle > 0\): os pesos não são negativos, pelo menos um é positivo e todo produto é positivo. A origem dá 0.

*Passo 2: o ponto mais próximo existe e é único.* O fecho de uma quantidade finita de pontos é fechado e limitado, e o comprimento é contínuo, então há um ponto mais curto \(\mathbf w\), e, pelo passo 1, \(\mathbf w \ne \mathbf 0\). Se \(\mathbf v \ne \mathbf w\) fosse outro com o mesmo comprimento \(r\), o ponto médio dos dois estaria no fecho, e \(\left\|\frac{\mathbf v + \mathbf w}{2}\right\|^2 = \frac{\|\mathbf v\|^2 + \|\mathbf w\|^2}{2} - \frac{\|\mathbf v - \mathbf w\|^2}{4} < r^2\) (abra os dois lados para conferir), mais curto que o mais curto. (\(\mathbf w\) aponta na direção do separador de margem mais larga da [lição 15a](../../15a-hard-svm/3-page/3-page.html), mas não precisamos disso.)

*Passo 3: \(\mathbf w\) separa os dados.* Suponha \(\langle \mathbf w, \mathbf u_i \rangle \le 0\) para algum \(i\). Ande um pouco de \(\mathbf w\) na direção de \(\mathbf u_i\): seja \(\mathbf w' = (1 - \alpha)\mathbf w + \alpha \mathbf u_i\), com

\[ \alpha = \frac{\|\mathbf w\|^2}{\|\mathbf u_i\|^2 + \|\mathbf w\|^2} \in (0, 1). \]
Tip: Quanto andar na direção do ponto problemático: uma parcela definida pelos dois comprimentos ao quadrado.

(\(\mathbf u_i \ne \mathbf 0\), porque está no fecho.) \(\mathbf w'\) está entre dois pontos do fecho, então está no fecho, e

\[ \begin{aligned} \|\mathbf w'\|^2 &= (1-\alpha)^2 \|\mathbf w\|^2 + \alpha^2 \|\mathbf u_i\|^2 \\ &\quad + 2\alpha(1-\alpha)\langle \mathbf w, \mathbf u_i \rangle \\ &\le (1-\alpha)^2 \|\mathbf w\|^2 + \alpha^2 \|\mathbf u_i\|^2. \end{aligned} \]
Tip: Abra o comprimento ao quadrado. O termo cruzado é zero ou negativo, então tirá-lo só pode aumentar o lado direito.

Substitua \(\alpha\) e \(1 - \alpha = \|\mathbf u_i\|^2 / (\|\mathbf u_i\|^2 + \|\mathbf w\|^2)\):

\[ \begin{aligned} & (1-\alpha)^2 \|\mathbf w\|^2 + \alpha^2 \|\mathbf u_i\|^2 \\ &= \frac{\|\mathbf u_i\|^4 \|\mathbf w\|^2 + \|\mathbf w\|^4 \|\mathbf u_i\|^2}{(\|\mathbf w\|^2 + \|\mathbf u_i\|^2)^2} \\ &= \frac{\|\mathbf u_i\|^2 \|\mathbf w\|^2}{\|\mathbf w\|^2 + \|\mathbf u_i\|^2} \\ &= \frac{\|\mathbf w\|^2}{\|\mathbf w\|^2/\|\mathbf u_i\|^2 + 1} < \|\mathbf w\|^2. \end{aligned} \]
Tip: Ponha os dois comprimentos ao quadrado em evidência, cancele uma vez, e o que sobra é o comprimento ao quadrado antigo vezes um número menor que 1.

Então \(\mathbf w'\) é mais curto que o mais curto, o que não pode ser. Logo \(\langle \mathbf w, \mathbf u_i \rangle > 0\) para todo \(i\): **o ponto mais próximo do fecho é um semiespaço consistente.**

*Passo 4: \(\mathbf w\) se apoia em no máximo \(d\) pontos.* O mesmo passeio na direção de qualquer ponto \(\mathbf p\) do fecho mostra que \(\langle \mathbf w, \mathbf p \rangle \ge \|\mathbf w\|^2\). Para \(\alpha \in (0, 1]\), o ponto \(\mathbf w + \alpha(\mathbf p - \mathbf w)\) está no fecho, então

\[ \|\mathbf w\|^2 + 2\alpha \langle \mathbf w, \mathbf p - \mathbf w \rangle + \alpha^2 \|\mathbf p - \mathbf w\|^2 \ge \|\mathbf w\|^2. \]
Tip: Nenhum passo de w na direção de outro ponto do fecho consegue deixá-lo mais curto.

Cancele \(\|\mathbf w\|^2\), divida por \(\alpha\) e deixe \(\alpha\) encolher até 0: \(\langle \mathbf w, \mathbf p - \mathbf w \rangle \ge 0\). Então todo ponto do fecho está sobre o plano que passa por \(\mathbf w\) em ângulo reto com \(\mathbf w\), ou além dele. No exemplo, \(\langle \mathbf w, \mathbf u_i\rangle - \|\mathbf w\|^2\) é 1,033; 1,836; 1,721; 0,172; 0 e 0: nunca negativo, e zero nos dois pontos guardados.

```python
from fractions import Fraction as Fr
U = [(1, 2), (3, 1), (2, 2), (1, 0.5), (2, -1), (-0.5, 2)]
w = (Fr(42, 61), Fr(35, 61))
ww = w[0] ** 2 + w[1] ** 2
gaps = [w[0] * Fr(a) + w[1] * Fr(b) - ww for a, b in U]
print([round(float(g), 3) for g in gaps])
lam = Fr(29, 61)
mix = [lam * Fr(p) + (1 - lam) * Fr(q)
       for p, q in zip(U[4], U[5])]
print(mix == list(w))
```

Ele imprime `[1.033, 1.836, 1.721, 0.172, 0.0, 0.0]` e `True`: em frações exatas, \(\mathbf w = \frac{29}{61}(2, -1) + \frac{32}{61}(-0.5, 2)\).

Escreva \(\mathbf w = \sum_i \lambda_i \mathbf u_i\). Então \(\|\mathbf w\|^2 = \sum_i \lambda_i \langle \mathbf w, \mathbf u_i \rangle\). Cada produto é pelo menos \(\|\mathbf w\|^2\), e os pesos somam 1, então os dois lados só podem ser iguais se \(\langle \mathbf w, \mathbf u_i \rangle = \|\mathbf w\|^2\) sempre que \(\lambda_i > 0\). Logo \(\mathbf w\) é uma combinação convexa de pontos do plano \(F = \{\mathbf p : \langle \mathbf w, \mathbf p \rangle = \|\mathbf w\|^2\}\), que tem dimensão \(d - 1\). É esse o sentido preciso de “\(\mathbf w\) está numa face do fecho”. Um fato clássico termina o serviço.

**Teorema de Carathéodory.** Se um ponto é combinação convexa de uma quantidade finita de pontos de um plano de dimensão \(D\), ele é combinação convexa de no máximo \(D + 1\) deles.

O centro de um quadrado é a média dos quatro cantos, mas também o ponto médio de uma diagonal: dois pontos bastam. A prova acha atalhos assim.

*Prova.* Seja \(\mathbf w = \sum_{j=1}^q \lambda_j \mathbf p_j\), com todos os \(\lambda_j > 0\), \(\sum_j \lambda_j = 1\) e \(q \ge D + 2\). As \(q - 1 \ge D + 1\) diferenças \(\mathbf p_j - \mathbf p_1\) vivem nas \(D\) direções do plano, então são linearmente dependentes: \(\sum_{j \ge 2} c_j (\mathbf p_j - \mathbf p_1) = \mathbf 0\), com os \(c_j\) não todos zero. Faça \(\mu_j = c_j\) para \(j \ge 2\) e \(\mu_1 = -\sum_{j \ge 2} c_j\). Então \(\sum_j \mu_j \mathbf p_j = \mathbf 0\) e \(\sum_j \mu_j = 0\), logo algum \(\mu_j > 0\). Seja \(\tau = \min\{\lambda_j / \mu_j : \mu_j > 0\}\) e \(\lambda'_j = \lambda_j - \tau \mu_j\). Todo \(\lambda'_j \ge 0\), eles continuam somando 1, continuam dando \(\mathbf w\), e pelo menos um é 0. Tire esse e repita até sobrarem no máximo \(D + 1\) pontos. \(\blacksquare\)

No quadrado, \(\mu = (1, -1, -1, 1)\) e \(\tau = \frac14\):

```python
from fractions import Fraction as Fr
P = [(0, 0), (2, 0), (0, 2), (2, 2)]
lam = [Fr(1, 4)] * 4
mu = [1, -1, -1, 1]
print([sum(m * p[i] for m, p in zip(mu, P)) for i in (0, 1)],
      sum(mu))
t = min(l / m for l, m in zip(lam, mu) if m > 0)
lam2 = [l - t * m for l, m in zip(lam, mu)]
w = [sum(l * p[i] for l, p in zip(lam2, P)) for i in (0, 1)]
print([str(l) for l in lam2], [str(c) for c in w])
```

Ele imprime `[0, 0] 0` e depois `['0', '1/2', '1/2', '0'] ['1', '1']`: o mesmo ponto, com dois cantos.

[[diagram:caratheodory]]

No plano \(F\), com \(D = d - 1\), isso dá no máximo \(d\) pontos, e são essas as posições que \(\kappa\) guarda. (Com menos de \(d\), repita uma.) No espaço inteiro teria dado \(d + 1\): a face economiza um.

*Passo 5: \(B\) reconstrói exatamente \(\mathbf w\).* O fecho dos pontos guardados fica dentro do fecho grande, então o ponto mais curto dele não é mais curto que \(\mathbf w\). E \(\mathbf w\) está nele, pelo passo 4. Então \(\mathbf w\) é um ponto mais curto do fecho pequeno e, pelo passo 2, o único. Pelo passo 3, é consistente com todo o \(S\). \(\blacksquare\)

Então os semiespaços homogêneos em \(\mathbb R^d\) se comprimem em \(d\) exemplos, em toda sequência que um deles separa sem mensagem na fronteira.
:::

::: fold Regras polinomiais: semiespaços disfarçados
Suponha que um pouco de grito seja spam, mas um assunto todo em maiúsculas seja um alerta automático que as pessoas querem. Nenhum limiar diz “spam numa faixa do meio”. Um polinômio diz: \(p(x) = c_0 + c_1 x + c_2 x^2\), com \(c_2 < 0\) e duas raízes reais, é positivo exatamente entre elas.

Escreva \(\psi(x) = (1, x, x^2)\) (o psi grego). Então \(p(x) = \langle \mathbf c, \psi(x) \rangle\), um semiespaço homogêneo em três números levantados, o mesmo levantamento da [lição 16](../../16-kernel-methods/3-page/3-page.html). Para \(\mathbf x \in \mathbb R^d\) e grau \(r\), faça \(\psi(\mathbf x)\) listar todo **monômio** de grau no máximo \(r\): o 1 e todo produto de no máximo \(r\) coordenadas, como \(x_1 x_3^2\). Toda regra polinomial \(\operatorname{sign}(p(\mathbf x))\) de grau \(r\) é então um semiespaço homogêneo em \(\mathbb R^{d'}\), em que

\[ d' = \binom{d + r}{r} = O(d^r) \text{ para um dado } r. \]
Tip: O número de monômios, “d mais r escolhe r”. Para um grau fixo, cresce como d elevado a r.

Para 30 scores e grau 2, são 496. Então o esquema é o dos semiespaços em \(\mathbf u_i = y_i \psi(\mathbf x_i)\), de tamanho \(d'\), para sequências que um polinômio de grau \(r\) separa sem nenhuma mensagem exatamente na fronteira. Oito mensagens, com spam no meio de um score de maiúsculas centrado:

```python
def dot(u, v): return sum(a * b for a, b in zip(u, v))
def min_norm(U):
    w = list(U[0])
    for _ in range(100_000):
        p = min(U, key=lambda u: dot(w, u))
        d = [a - b for a, b in zip(w, p)]
        if dot(d, d) < 1e-24: break
        s = min(1.0, max(0.0, dot(w, d) / dot(d, d)))
        w = [a - s * b for a, b in zip(w, d)]
    return w
S = [(-0.93, -1), (-0.68, -1), (-0.31, 1), (0.02, 1),
     (0.13, 1), (0.22, 1), (0.57, -1), (0.97, -1)]
U = [(y, y * x, y * x * x) for x, y in S]
w = min_norm(U)
I = sorted(range(8), key=lambda i: dot(w, U[i]))[:3]
w2 = min_norm([U[i] for i in I])
print([S[i][0] for i in I], [round(c, 3) for c in w2])
print(min(dot(w2, u) for u in U) > 0)
```

Ele imprime `[0.22, -0.68, 0.57] [0.034, -0.016, -0.148]` e `True`. Três mensagens são guardadas, uma spam e duas ok, e \(p(x) = 0.034 - 0.016x - 0.148x^2\), reconstruído com elas, rotula certo todas as oito. “Pegue os três menores produtos” é um atalho que funciona aqui porque há exatamente três pontos na face. Com mais, \(\kappa\) tem que rodar a redução de Carathéodory para escolher.

[[diagram:lift]]
:::

::: fold Margem: guarde aquilo em que o Perceptron tropeçou
Suponha que toda mensagem tenha \(\|\mathbf x_i\| \le 1\) e que um vetor unitário \(\mathbf w^\star\) separe os dados com **margem** \(\gamma > 0\) (gama): \(y_i \langle \mathbf w^\star, \mathbf x_i \rangle \ge \gamma\) para todo \(i\). A [lição 9a](../../09a-halfspaces-perceptron/3-page/3-page.html) provou que o Perceptron faz então no máximo \(1/\gamma^2\) atualizações. Ele começa em \(\mathbf 0\), e cada atualização soma \(y_i \mathbf x_i\) de uma mensagem que ele errou, então a resposta dele é

\[ \mathbf w = \sum_{t=1}^{T} y_{i_t} \mathbf x_{i_t}, \]
Tip: Os pesos finais são a soma dos exemplos em que o Perceptron tropeçou, cada um apontado conforme o rótulo; i_t é a posição usada na atualização t.

Isso é um esquema de compressão. \(\kappa\) roda o Perceptron e anota as posições das atualizações, com as repetições. \(B\) soma \(y\mathbf x\) sobre essa lista e chega ao mesmo \(\mathbf w\), que acerta todo o \(S\), porque o Perceptron só para quando não há mais erro. Aqui as repetições na lista têm serventia.

```python
import math, random
rng, gamma, u = random.Random(2), 0.1, (math.cos(1), math.sin(1))
dot = lambda w, x: w[0] * x[0] + w[1] * x[1]
S = []
while len(S) < 200:
    x = (rng.uniform(-1, 1), rng.uniform(-1, 1))
    if math.hypot(*x) <= 1 and gamma <= abs(dot(u, x)) <= 0.2:
        S.append((x, 1 if dot(u, x) > 0 else -1))
w, I = [0.0, 0.0], []
while (i := next((i for i, (x, y) in enumerate(S, 1)
                  if y * dot(w, x) <= 0), None)):
    (x, y) = S[i - 1]
    w, I = [w[0] + y * x[0], w[1] + y * x[1]], I + [i]
v = [sum(S[i - 1][1] * S[i - 1][0][j] for i in I) for j in (0, 1)]
print(len(I), round(1 / gamma ** 2), len(set(I)))
print(sum(y * dot(v, x) <= 0 for x, y in S))
```

Ele imprime `21 100 5` e `0`: 200 mensagens logo fora da margem 0,1, 21 atualizações (no máximo 100 permitidas) em 5 mensagens diferentes e um vetor refeito sem erro nenhum.

Um detalhe: a lista tem *no máximo* \(k = 1/\gamma^2\) entradas (arredondado para baixo), e completar a lista mudaria a soma. Então faça a união da prova percorrer todas as listas de todos os comprimentos de 1 a \(k\), e entregue o comprimento a \(B\). São \(\sum_{j=1}^k m^j \le 2m^k\) listas quando \(m \ge 2\), cada uma deixando pelo menos \(m - k\) sobras, e a mesma prova dá a cota com \(\log(2m/\delta)\) no lugar de \(\log(m/\delta)\).

[[diagram:replay]]
:::

::: fold Os algoritmos, o custo deles e um desafio de mão na massa
```
CompressBox(S):
  P ← posições i com y_i = 1
  if P está vazio: return (1, 1, ..., 1)     (2d entradas)
  I ← lista vazia
  for j = 1..d:
    acrescente a I uma posição de P com o menor x_{i,j}
    acrescente a I uma posição de P com o maior x_{i,j}
  return I

RebuildBox(T):                                 (T = k exemplos)
  Q ← mensagens x de T com rótulo 1
  if Q está vazio: return a hipótese que diz ok para tudo
  for j = 1..d:
    a_j ← mínimo de x_j em Q;  b_j ← máximo de x_j em Q
  return h(x) = 1 se a_j ≤ x_j ≤ b_j para todo j, senão 0

CompressPerceptron(S):
  w ← 0;  I ← lista vazia
  while algum i tem y_i ⟨w, x_i⟩ ≤ 0:
    w ← w + y_i x_i;  acrescente i a I
  return I

Replay(T):
  return o semiespaço de w = soma de y x sobre os (x, y) de T
```

Com \(m\) exemplos de \(d\) scores, o **CompressBox** leva tempo \(O(md)\) e \(O(d)\) de espaço extra, e o **RebuildBox** leva \(O(d^2)\). O **CompressPerceptron** leva tempo \(O(md/\gamma^2)\) em dados com margem \(\gamma\) e raio 1, e \(O(d + 1/\gamma^2)\) de espaço; o **Replay** leva \(O(d/\gamma^2)\). O esquema dos semiespaços custa mais: achar o ponto mais próximo de um fecho é um programa quadrático convexo (cada passo de Gilbert custa \(O(md)\)), e a redução de Carathéodory tira um ponto por rodada, no máximo \(m\) rodadas de eliminação gaussiana a \(O(d^3)\) cada, \(O(md^3)\) ao todo.

**Mão na massa**, só com a biblioteca padrão:

```python
from math import log

S = [((0.35, 0.25), 1), ((0.6, 0.5), 1), ((0.5, 0.3), 1),
     ((0.75, 0.4), 1), ((0.1, 0.3), 0), ((0.9, 0.5), 0),
     ((0.5, 0.8), 0), ((0.4, 0.1), 0)]
S3 = [((0.4, 0.5, 0.2), 1), ((0.7, 0.3, 0.6), 1),
      ((0.5, 0.45, 0.4), 1), ((0.2, 0.4, 0.3), 0),
      ((0.6, 0.9, 0.5), 0), ((0.55, 0.4, 0.95), 0)]

def compress_box(S, d): ...
def reconstruct_box(T): ...
def predict(box, x): ...
def certified_risk(k, m, delta): ...
def min_labels(k, eps, delta): ...

if __name__ == "__main__":
    I = compress_box(S, 2)
    assert I == [1, 4, 1, 2]
    box = reconstruct_box([S[i - 1] for i in I])
    assert box == [(0.35, 0.75), (0.25, 0.5)]
    assert all(predict(box, x) == y for x, y in S)
    I3 = compress_box(S3, 3)
    box3 = reconstruct_box([S3[i - 1] for i in I3])
    assert len(I3) == 6
    assert all(predict(box3, x) == y for x, y in S3)
    assert compress_box([((0.1, 0.1), 0)], 2) == [1, 1, 1, 1]
    empty = reconstruct_box([((0.1, 0.1), 0)] * 4)
    assert predict(empty, (0.1, 0.1)) == 0
    assert round(certified_risk(4, 10_000, 0.05), 4) == 0.004
    assert min_labels(4, 0.05, 0.05) == 572
    assert min_labels(6, 0.05, 0.05) == 880
```

1. Implemente as cinco funções. As posições contam a partir de 1. `compress_box` devolve \(2d\) delas, a menor e depois a maior de cada score, com empates para a primeira posição. `reconstruct_box` devolve uma lista de \(d\) intervalos, ou `None` para a caixa vazia. `certified_risk` é a cota curta, e `min_labels` é o menor \(m > k\) cujo risco certificado é no máximo \(\varepsilon\).
2. Acrescente `compress_perceptron(S)` e `replay(T)` para rótulos \(\pm 1\) e confira, em dados aleatórios com margem 0,1, que a lista tem no máximo 100 entradas e que o vetor refeito não comete erro.
3. Pegue as 10.000 mensagens do experimento da auditora. Apague uma mensagem não guardada e comprima de novo, depois uma guardada. Qual das duas remoções pode mudar a caixa?
:::

::: fold Qual remoção pode mudar a caixa?
Só a de uma guardada. Apagar uma mensagem que não está na lista deixa todos os extremos onde estavam. Apagar uma mensagem spam guardada encolhe a caixa, a não ser que outra mensagem spam empate com ela naquele extremo.
:::

::: fold Onde o pessoal escorrega, e onde isto se encaixa
::: questions
**As sobras não são um conjunto de teste novo?** Não. Os exemplos guardados foram escolhidos depois de olhar todos. A união sobre todas as \(m^k\) listas é o que faz o exame valer, e é por isso que a cota tem \(k\log m + \log(1/\delta)\) onde uma lista fixa teria \(\log(1/\delta)\).

**O tamanho é o número de exemplos diferentes guardados?** Não, é o comprimento \(k\) da lista, fixado de antemão. Nas oito mensagens, três foram guardadas e \(k = 4\), porque a união conta listas.

**Um risco certificado pequeno quer dizer que a cota está perto da verdade?** Não. É um teto que só conhece \(k\), \(m\) e \(\delta\).

**Toda classe que pode ser aprendida se comprime assim?** Uma classe de dois rótulos com esquema de compressão é aprendível, então, pelo teorema da [lição 6a](../../06a-vc-dimension/3-page/3-page.html), a dimensão VC dela é finita. A recíproca é bem mais difícil. Moran e Yehudayoff mostraram que toda classe de dimensão VC \(d\) tem um esquema cujo tamanho depende só de \(d\), embora possa ser exponencial em \(d\) (o reconstrutor deles ainda recebe uns bits a mais). Se um tamanho da ordem de \(d\) sempre basta, uma pergunta de Manfred Warmuth, continua em aberto.
:::

Este é o terceiro motivo que você conhece para um aprendiz generalizar: todos os erros de treino acompanham os erros verdadeiros ao mesmo tempo (lição 4), o aprendiz quase não se mexe quando um exemplo muda ([lição 13a](../../13a-stability/3-page/3-page.html)) e, agora, a saída pode ser escrita como um punhado dos exemplos.
:::

### Pegou a ideia?

Responda por escrito, com os motivos, antes de olhar.

**Pergunta 1.** Nas oito mensagens, o esquema das caixas devolveu \((1, 4, 1, 2)\). Quantas sobras há, e por que a cota pode dividir por \(m - k\) em vez disso? O que a cota curta e o corolário dão para \(m = 8\), \(k = 4\), \(\delta = 0.05\)?

::: fold Resposta da pergunta 1
As posições 3, 5, 6, 7 e 8, ou seja, cinco sobras. Toda lista de quatro deixa pelo menos \(m - k = 4\), e um exame mais curto só aumenta o teto, então usar 4 é seguro para todas as listas de uma vez. A cota curta dá \((4\log 8 + \log 20)/4 \approx 2.8\), e o corolário, \(8 \cdot 4 \cdot \log(160)/8 \approx 20.3\): tetos acima de 1 para uma probabilidade, que não dizem nada. Você precisa de um \(m\) bem maior que \(k\log m\).
:::

**Pergunta 2.** Por que você não pode tratar as sobras deixadas pelo aprendiz como um conjunto de teste novo, e por que pagar por \(m^k\) listas custa só cerca de \(k\log m\)?

::: fold Resposta da pergunta 2
O aprendiz escolheu a lista depois de ver todo o \(S\), então, dados os exemplos guardados, as sobras não são uma amostra independente. (Nas caixas, toda mensagem spam que sobra está dentro da caixa por construção, seja qual for o risco verdadeiro.) Já cada lista fixada de antemão tem um exame honesto, e uma falha na lista do aprendiz é uma falha numa dessas, então uma cota da união dá conta. O número de listas só entra pelo logaritmo.
:::

**Pergunta 3.** Caixas em \(d = 5\) scores, e-mail limpo. Qual é o menor \(m\) que certifica risco verdadeiro no máximo 0,1 com confiança 0,99? Que \(k\), e por que não menor com este esquema?

::: fold Resposta da pergunta 3
\(k = 2d = 10\), e o menor \(m\) com \((10\log m + \log 100)/(m - 10) \le 0.1\) é 713. (O corolário pediria 11.139.) Com este esquema, cada uma das dez pontas pode ser definida por uma mensagem spam diferente, então tirar qualquer vaga pode deixar essa mensagem fora da caixa reconstruída. Esse argumento não descarta um esquema mais esperto, de outro tipo.
:::

### Problemas

**Problema 1: na reta.** Dê esquemas de compressão de tamanho 1 para limiares (\(h_\theta(x) = 1\) quando \(x \ge \theta\)) e de tamanho 2 para intervalos (\(h_{a,b}(x) = 1\) quando \(a \le x \le b\)), com provas. Quantos rótulos os dois tetos pedem com \(\varepsilon = \delta = 0.05\)? A lição 6a mostrou que, quando a verdade é um intervalo e nenhum score sozinho tem probabilidade positiva, o intervalo mais justo precisa só de \(2\log(2/\delta)/\varepsilon\) rótulos. Onde a cota de compressão perde?

::: fold Uma dica: o caso vazio
Numa sequência realizável, um exemplo de spam decide o limiar mais justo. Sem spam nenhum, o reconstrutor só vê o que foi guardado, então pense em qual exemplo ok guardar.
:::

::: fold Uma solução completa
Limiares: \(\kappa\) guarda o exemplo de spam de menor score, e \(B\) põe \(\theta\) nesse score. Todo spam está nele ou acima, e toda mensagem ok está abaixo do limiar verdadeiro, que é no máximo \(\theta\). Sem spam, \(\kappa\) guarda o exemplo de maior score \(x\), e \(B\), vendo uma mensagem ok, põe \(\theta = x + 1\). Intervalos: guarde os exemplos de spam de menor e de maior score e reconstrua o intervalo entre eles, que fica dentro do verdadeiro. Sem spam, guarde o maior score \(x\) duas vezes e devolva \([x + 1, x + 2]\). A cota curta pede 163 rótulos com \(k = 1\) e 289 com \(k = 2\) (o corolário, 1.667 e 3.577). A cota da lição 6a para intervalos é 148. A cota de compressão paga por \(\log m\), porque usa só \(k\); a análise dos intervalos usa o formato da região onde a regra pode errar.
:::

**Problema 2: e-mail com ruído.** Mostre que, com \(m \ge 2k\), \(L_V(h) \le \frac{m}{m-k} L_S(h) \le 2L_S(h)\). O que a cota de compressão certifica então, com \(\delta = 0.05\), para os limiares com ruído que cometeram 13 erros em 200 mensagens?

::: fold Uma dica: conte os erros
Todo erro numa sobra é um erro em \(S\). E quão pequeno \(|V|\) pode ser?
:::

::: fold Uma solução completa
\(|V| L_V \le m L_S\), porque as sobras fazem parte de \(S\), e \(|V| \ge m - k \ge m/2\). O lado direito do teorema cresce com \(L_V\), então dá para pôr \(\frac{m}{m-k}L_S\) no lugar dele. Aqui, \(L_S = 0.065\), \(L_V \le 13/199 \approx 0.0653\), e o teto fica em cerca de 0,50: verdadeiro e fraco. 200 mensagens são poucas.
:::

**Problema 3: conjunções.** O aprendiz da [lição 8](../../08-runtime-of-learning/3-page/3-page.html) para conjunções sobre \(d\) features de sim ou não começa com todos os \(2d\) literais e apaga todo literal que algum exemplo de spam viola. Ache um esquema de compressão de tamanho \(d + 1\).

::: fold Uma dica: quem apaga o quê
Os exemplos ok nunca apagam nada. Quantos literais o primeiro exemplo de spam apaga?
:::

::: fold Uma solução completa
O primeiro exemplo de spam viola exatamente \(d\) literais, um por feature, então só \(d\) literais sobrevivem a ele. \(\kappa\) guarda esse exemplo e, para cada um dos sobreviventes que o aprendiz completo apaga depois, um exemplo de spam que o viola: no máximo \(d + 1\) ao todo, completados com repetições. \(B\) roda as mesmas remoções no spam guardado e termina com a mesma conjunção, que é consistente no caso realizável. Sem spam, guarde qualquer coisa: \(B\) devolve todos os \(2d\) literais juntos, que nunca é verdadeiro, então diz ok em toda parte.
:::
