# Complexidade de Rademacher

## A sua classe consegue se ajustar ao ruído?

O pessoal de operações está na sua mesa, e quer uma coisa por escrito.

O filtro cresceu. Ele lê 50.000 palavras, então uma mensagem é uma lista \(\mathbf x\) de 50.000 features de sim ou não, uma por palavra, e o filtro é um **vetor de pesos** \(\mathbf w\) com um peso por palavra. Ele diz spam quando o score \(\langle \mathbf w, \mathbf x \rangle\) é positivo. A equipe nunca deixa o comprimento de \(\mathbf w\) passar de um orçamento fixo \(B\), porque vetores de pesos curtos são estáveis e deixam margens largas ([lição 13b](../../13b-strong-convexity/3-page/3-page.html), [lição 15a](../../15a-hard-svm/3-page/3-page.html)). Num mês de e-mail novo, ele erra cerca de 3 vezes em 100.

O problema é que a equipe não põe no ar um aprendiz só (aprendiz é o programa que recebe os exemplos e devolve um filtro). Tem semana em que param o otimizador mais cedo, tem semana em que ajustam alguns pesos na mão, tem semana em que testam outro solver. Então o certificado da [lição 15b](../../15b-soft-svm/3-page/3-page.html), que cobria um aprendiz só, e só na média, não serve. O pessoal de operações quer uma promessa única, que valha com probabilidade de 95%, calculada com os 50.000 rótulos que dá para arrancar dos usuários:

> Para **todo** vetor de pesos de comprimento no máximo \(B\), o risco verdadeiro é no máximo o risco de treino mais um número que dá para escrever.

Uma promessa para todas as hipóteses de uma vez é a convergência uniforme da [lição 4](../../04-uniform-convergence/3-page/3-page.html), e você já tem três jeitos de pagar por ela. Contar a classe está fora: ela é infinita. A dimensão VC diz que o número a somar é **37,1**. O comprimento de descrição diz **4,0**. Um risco fica entre 0 e 1, então as duas promessas não valem exatamente nada, para um filtro que claramente funciona.

::: fold De onde vêm o 37,1 e o 4,0
Os semiespaços sobre 50.000 palavras têm dimensão VC \(d = 50{,}000\). A cota da [lição 6b](../../06b-growth-function/3-page/3-page.html) diz que, com probabilidade de pelo menos \(1 - \delta\), toda hipótese tem \(|L_{\mathcal D}(h) - L_S(h)| \le (4 + 2\sqrt{d \log(2em/d)})/(\delta\sqrt{2m})\). A da [lição 7b](../../07b-description-length/3-page/3-page.html) soma \(\sqrt{(|h| + \log(2/\delta))/(2m)}\), em que \(|h|\) é o comprimento de descrição em bits, aqui 32 bits para cada um dos 50.000 pesos. Como no curso inteiro, \(\log\) é o logaritmo natural, \(L_{\mathcal D}\) é o risco verdadeiro e \(L_S\) é o risco empírico.

```python
from math import e, log, sqrt

d, m, delta = 50_000, 50_000, 0.05
top = 4 + 2 * sqrt(d * log(2 * e * m / d))
vc = top / (delta * sqrt(2 * m))
bits = 32 * d
mdl = sqrt((bits + log(2 / delta)) / (2 * m))
print(round(vc, 1), round(mdl, 2))
```

O programa imprime `37.1 4.0` (em Python, o ponto faz o papel da vírgula).
:::

Lembra da colega que torceu o nariz para o seu último certificado? “A sua cota paga por uma riqueza que os seus dados nunca mostram.” Veja o que os dois números têm em comum: eles foram calculados antes de chegar uma única mensagem. A dimensão VC pergunta pelas 50.000 *piores* mensagens que a classe poderia encarar. O comprimento de descrição pergunta pelo *pior* vetor de pesos. Nenhum dos dois olhou para o seu e-mail: mensagens curtas, umas duas dúzias de palavras cada.

Então a pergunta é esta. **Dá para medir a riqueza de uma classe nas próprias mensagens que você tem na mão?** Dá, e o instrumento de medida é uma moeda.

## Dê caras e coroas para a classe

Aqui vai uma prova esquisita para uma classe de filtros. Pegue as suas mensagens, jogue os rótulos fora e dê a cada mensagem um rótulo novo tirando cara ou coroa: spam ou ok. Uma moeda não entende nada de e-mail, então tudo o que um filtro acertar agora é sorte.

Depois, roube a favor da classe. Deixe a classe ver todos os sorteios antes e escolher, entre os filtros dela, o que mais concorda com eles. A **concordância** de um filtro é a média, sobre as mensagens, de \(+1\) para cada acordo e \(-1\) para cada desacordo: 1 é perfeito, 0 é acertar metade.

Até onde a melhor concordância chega? Descubra na mão, com três mensagens e duas classes, uma minúscula e uma enorme.

[[lab-coin]]

A média que você acabou de calcular, a melhor concordância sobre todos os sorteios, tem nome: é a **complexidade de Rademacher** da classe nessas mensagens. Você já calculou duas na mão. Os sorteios se chamam **sinais aleatórios**, \(+1\) ou \(-1\) (os estatísticos falam em variáveis de Rademacher), e você já viu esses sinais na [lição 6b](../../06b-growth-function/3-page/3-page.html).

Por que você deveria se importar com o quanto uma classe concorda com lixo? Segure essa pergunta e veja primeiro o que acontece com mais e-mail.

::: guess
Dê às mesmas duas classes 100 mensagens em vez de 3. O que acontece com a complexidade de Rademacher delas?

- As duas ficam onde estavam: A grande fica. Mas, para “tudo spam” concordar com 100 sorteios tão bem quanto com 3, as moedas teriam que continuar saindo todas para um lado.
+ A minúscula cai para cerca de 0,08, a enorme continua em 1: Isso. Um veredito só para tudo consegue aproveitar apenas um sorteio que puxou para um lado, e sorteios compridos se equilibram.
- As duas caem em direção a 0: A minúscula cai. A enorme tem um filtro para cada sorteio possível, por mais sorteios que existam.

---

Para os dois filtros, a melhor concordância num sorteio é o quanto ele puxou para um lado, \(|\text{caras} - \text{coroas}|/m\). Na média, isso dá 0,375 em 4 mensagens, cerca de 0,08 em 100, cerca de 0,025 em 1.000. A classe de todos os filtros tira 1 em qualquer tamanho. **Uma classe que concorda com qualquer ruído também consegue concordar com os acasos do seu e-mail de treino.** Uma classe que para de concordar com ruído está perdendo a capacidade de enganar você.
:::

### A mesma coisa em símbolos

O jogo não depende de as respostas serem \(\pm 1\). Serve qualquer conjunto de listas de números: cada lista é uma coisa que a classe consegue “dizer” sobre as suas \(m\) mensagens. Os certificados são feitos com listas de **perdas**: o que cada filtro paga em cada mensagem. Aqui estão três filtros em seis mensagens, com um 1 onde o filtro erra.

| filtro | vetor de perdas nas mensagens 1 a 6 |
|---|---|
| \(h_1\) | 0 0 1 0 0 0 |
| \(h_2\) | 0 1 1 0 1 0 |
| \(h_3\) | 1 0 0 1 0 0 |

Um aviso antes de comparar números. Os vereditos são \(-1\) ou \(1\), a dois de distância, e estas perdas são 0 ou 1, a só um de distância, então a mesma classe de todos os filtros, que tirava 1 com vereditos, tira exatamente a metade, 0,5, com perdas.

**Definição (complexidade de Rademacher de um conjunto de vetores).** Seja \(A \subset \mathbb R^m\). Sorteie \(\sigma = (\sigma_1, \dots, \sigma_m)\) com entradas independentes, cada uma \(+1\) ou \(-1\) com probabilidade \(1/2\). A **complexidade de Rademacher** de \(A\) é

::: formula
\[ \part{r}{R(A)} = \part{per}{\frac{1}{m}}\, \part{avg}{\mathbb E_{\sigma}}\left[ \part{sup}{\sup_{\mathbf a \in A}} \part{sum}{\sum_{i=1}^{m} \part{one}{\sigma_i a_i}} \right] \]

```python
from itertools import product

A = [(0, 0, 1, 0, 0, 0), (0, 1, 1, 0, 1, 0), (1, 0, 0, 1, 0, 0)]
m = 6
<<avg|flips = list(product((-1, 1), repeat=m))>>
best = [<<sup|max(<<sum|sum(<<one|s * a>> for s, a in zip(sig, v))>>
            for v in A)>>
        for sig in flips]
<<r|R>> = <<avg|sum(best) / len(flips)>> <<per|/ m>>
print(round(R, 4))
```

```text
0.1823
```

- one: Uma entrada da lista, com o sinal da moeda colado nela.
  Here: o conjunto \(A\) tem as três listas da tabela. Um sinal \(-1\) num 1 dá \(-1\).
- sum: Some as entradas com sinal. Fica grande quando a lista é grande onde a moeda diz \(+1\) e pequena onde ela diz \(-1\).
  Here: no máximo 3, quando as três perdas de \(h_2\) pegam todas um \(+1\).
- sup: O **supremo**: o maior valor que a classe alcança ou, se nenhum for o maior, o valor de que ela vai chegando cada vez mais perto. Ele escolhe a melhor lista para *este* sorteio.
  Here: a maior das três somas.
- avg: \(\mathbb E_\sigma\) é a média sobre as moedas. Com \(m\) sinais, há \(2^m\) sorteios igualmente prováveis.
  Here: 64 sorteios.
- per: Divida por \(m\), para ter um número por mensagem.
  Here: \(m = 6\).
- r: A complexidade de Rademacher do conjunto.
  Here: 0,1823.
- all: **O quanto o melhor membro do conjunto se alinha com sinais aleatórios, na média.**
  Here: sorteie, escolha a melhor lista, some, divida por 6 e tire a média nos 64 sorteios.
:::

Um conjunto com uma lista só não tem o que escolher, e cada \(\sigma_i\) tem média 0, então \(R = 0\). Um filtro fixado de antemão não consegue correr atrás de ruído nenhum.

Dê a cada hipótese \(h\) a sua própria função de perda, \(f_h(z) = \ell(h, z)\), o que ela paga num exemplo \(z\), e chame a coleção toda de **classe das perdas**, \(\mathcal F = \ell \circ \mathcal H = \{ z \mapsto \ell(h, z) : h \in \mathcal H \}\) (leia \(\circ\) como “a perda depois da hipótese”). Na sua sequência de treino \(S = (z_1, \dots, z_m)\), cada \(f \in \mathcal F\) deixa um **vetor de perdas**, e juntos eles formam o conjunto

\[ \mathcal F \circ S = \{ (f(z_1), \dots, f(z_m)) : f \in \mathcal F \}. \]
Tip: Todas as listas de perdas que a classe consegue produzir nas suas mensagens: uma lista por função de perda, e listas iguais contam uma vez só.

Então \(R(\mathcal F \circ S)\), a complexidade desse conjunto, é **o quanto as perdas da classe nas suas mensagens conseguem acompanhar caras e coroas.** Para uma função de perda, a gente continua com os nomes de sempre: \(L_{\mathcal D}(f) = \mathbb E_{z \sim \mathcal D}[f(z)]\) é o risco verdadeiro dela e \(L_S(f) = \frac1m \sum_i f(z_i)\) é o risco empírico. Repare do que \(R(\mathcal F \circ S)\) depende: da classe e das mensagens que você tem de fato na mão.

::: fold Seis sorteios contra esses três filtros, na mão
Seis vetores de sinais sorteados ao acaso, a soma com sinal de cada filtro dividida por 6, a melhor das três e, para comparar, a melhor sobre *todos* os vetores de perdas em \(\{0, 1\}^6\), que põe um 1 exatamente onde o sinal é \(+\).

| sinais | \(h_1\) | \(h_2\) | \(h_3\) | melhor das três | melhor de todos os vetores |
|---|---|---|---|---|---|
| − − − + − + | −1/6 | −1/2 | 0 | 0 | 1/3 |
| + − − − + + | −1/6 | −1/6 | 0 | 0 | 1/2 |
| + + + − − + | 1/6 | 1/6 | 0 | 1/6 | 2/3 |
| + + + + − − | 1/6 | 1/6 | 1/3 | 1/3 | 2/3 |
| − − − − + − | −1/6 | −1/6 | −1/3 | −1/6 | 1/6 |
| − + − + + + | −1/6 | 1/6 | 0 | 1/6 | 2/3 |

Na linha 5, até a melhor das três é negativa. Na média dessas seis linhas, os três filtros tiram \(1/12 \approx 0.083\) e todos os vetores tiram \(1/2\). Seis linhas são uma estimativa grosseira. Os 64 sorteios juntos dão 0,1823 para os três e exatamente \(1/2\) para todos os vetores, o máximo que listas de 0 e 1 conseguem tirar, já que, na média, metade dos sinais é \(+\).

[[diagram:fit-noise]]

```python
from itertools import product

def rademacher(A, m):
    signs = list(product((-1, 1), repeat=m))
    best = [max(sum(s * a for s, a in zip(sig, v)) for v in A)
            for sig in signs]
    return sum(best) / (len(signs) * m)

A = [(0, 0, 1, 0, 0, 0), (0, 1, 1, 0, 1, 0), (1, 0, 0, 1, 0, 0)]
everything = list(product((0, 1), repeat=6))
print(round(rademacher(A[:1], 6), 4))
print(round(rademacher(A, 6), 4))
print(round(rademacher(everything, 6), 4))
```

O programa imprime `0.0`, `0.1823` e `0.5`.
:::

::: pencil
Volte aos seus dois filtros, “tudo spam” e “tudo ok”, agora com a perda 0-1: a entrada \(i\) de um vetor de perdas é 1 quando o filtro erra a mensagem \(i\). Os rótulos verdadeiros das suas três mensagens são o que forem. Quanto vale \(R(\mathcal F \circ S)\)?

:::: answer Confira
**0,25**, metade do 0,5 que você achou na mão. Com rótulos \(y_i\) e veredito \(v\), a perda é \((1 - y_i v)/2\). O \(\tfrac12\) somado a todas as listas se cancela na média das moedas. O fator \(-y_i\) na entrada \(i\) só vira algumas moedas honestas de cabeça para baixo, e elas continuam honestas. Sobra o fator \(\tfrac12\). Então tanto faz quais são os rótulos verdadeiros.
::::
:::

::: talk
**Rademacher:** Eu pergunto uma coisa só. Quanto você consegue acompanhar caras e coroas no e-mail que a gente tem?

**Dimensão VC:** E eu pergunto pelo maior conjunto de mensagens que você consegue rotular de todos os jeitos possíveis.

**Rademacher:** Quaisquer mensagens, reais ou não. Então, para semiespaços sobre 50.000 palavras, você responde 50.000, chegue o que chegar.

**Dimensão VC:** Ou seja, eu falo antes de o e-mail chegar, e para toda distribuição. Você tem que ser medido de novo a cada pilha nova.

**Rademacher:** Com prazer. Se a sua classe consegue mesmo rotular a minha pilha de todos os jeitos, eu informo o máximo, e a gente concorda. Se não consegue, eu percebo.
:::

## A sua pilha e a do fantasma

Agora, aquela pergunta que ficou no ar. Moeda é ruído, então o que ela tem a ver com e-mail novo?

O seu filtro vai bem no e-mail com que aprendeu. O medo é que ele vá pior no e-mail que nunca viu. Então imagine uma segunda pilha de \(m\) mensagens, sorteadas da mesma \(\mathcal D\) que as suas, que ninguém nunca vai coletar: a **amostra fantasma** da [lição 6b](../../06b-growth-function/3-page/3-page.html). O risco verdadeiro de um filtro é quanto ele tiraria, na média, em pilhas assim. A quantidade que assusta é o máximo, na classe inteira, de quanto um filtro parece melhor na sua pilha do que ele é de verdade:

\[ \mathrm{Rep}_{\mathcal D}(\mathcal F, S) = \sup_{f \in \mathcal F} \left( L_{\mathcal D}(f) - L_S(f) \right). \]
Tip: O maior valor, entre todas as funções de perda da classe, do risco verdadeiro menos o risco na sua amostra: o máximo de vantagem que alguém ali conta.

Essa é a **representatividade** de \(S\), em bom português **o maior autoelogio da classe**. (A amostra representativa da lição 4 pedia que a diferença fosse pequena para os dois lados. Aqui um lado basta: um filtro que parece *pior* do que é não faz mal nenhum.) Se ela é 0,02, o risco verdadeiro de todo filtro é no máximo o risco de treino dele mais 0,02, que é exatamente a frase que o pessoal de operações quer.

Para aquecer, esqueça o fantasma e divida seis mensagens rotuladas em duas metades. Pegue os três filtros de antes e ponha as mensagens 1, 3 e 4 na primeira metade.

[[diagram:split]]

Agora escreva a divisão como sinais: \(\sigma_i = +1\) põe a mensagem \(i\) na primeira metade, \(\sigma_i = -1\) na segunda. A diferença entre as metades vira uma coisa que você já viu.

::: formula
\[ \part{first}{\frac{1}{m/2} \sum_{i : \sigma_i = +1} a_i} - \part{second}{\frac{1}{m/2} \sum_{i : \sigma_i = -1} a_i} = \part{signed}{\frac{2}{m} \sum_{i=1}^{m} \sigma_i a_i} \]

```python
a = (1, 0, 0, 1, 0, 0)          # perdas de h3
sigma = (1, -1, 1, 1, -1, -1)   # +1 quer dizer primeira metade
m = len(a)
first = <<first|sum(x for x, s in zip(a, sigma) if s == 1) / (m / 2)>>
second = <<second|sum(x for x, s in zip(a, sigma) if s == -1) / (m / 2)>>
signed = <<signed|2 / m * sum(s * x for s, x in zip(sigma, a))>>
print(round(first - second, 4), round(signed, 4))
```

```text
0.6667 0.6667
```

- first: O risco empírico na primeira metade (os dois-pontos se leem “tal que”: some as entradas cujo sinal é \(+1\)).
  Here: \(h_3\) erra duas das mensagens 1, 3, 4, então \(2/3\).
- second: A mesma coisa para a outra metade.
  Here: ele acerta as mensagens 2, 5, 6, então 0.
- signed: Some todas as perdas com o sinal colado e depois multiplique por \(2/m\).
  Here: \(\tfrac26 \cdot (1 + 1) = 2/3\).
- all: **A diferença entre duas metades é uma soma com sinal das perdas, com a divisão escrita como sinais.**
  Here: os dois lados dão \(2/3\).
:::

Ou seja, uma divisão ao acaso é quase um sorteio de moedas, e uma classe com uma diferença grande entre metades ao acaso é uma classe que acompanha bem as moedas. Só falta passar de duas metades do seu e-mail para o seu e-mail e o do fantasma.

::: guess
Forme um par com a mensagem 3 da sua pilha e a mensagem 3 da pilha fantasma, e troque as duas antes que alguém olhe. Pensando em todo o e-mail que poderia chegar, o que acontece com a média da pior diferença entre as duas pilhas?

- Sobe, porque agora as pilhas estão misturadas: Misturadas em comparação com o quê? A mensagem 3 da pilha fantasma foi sorteada exatamente como a sua.
- Desce: Uma diferença em particular pode até descer. A pergunta é sobre a média em tudo o que poderia ter sido sorteado.
+ Não muda nada: Isso. As duas mensagens são sorteios independentes da mesma \(\mathcal D\). Ninguém consegue dizer qual era a “sua”.

---

É o argumento inteiro, e é a troca da [lição 13a](../../13a-stability/3-page/3-page.html) de novo: troque um exemplo por um novo e, na média, ninguém percebe. Trocar o par \(j\) transforma o termo \(f(z'_j) - f(z_j)\) da diferença no seu negativo e deixa a média onde estava. Então dá na mesma deixar uma moeda decidir cada troca.
:::

[[diagram:ghost]]

Agora dá para contar a prova para um amigo:

1. **E-mail novo é uma segunda pilha.** Então o autoelogio é, na média, no máximo a pior diferença entre a sua pilha e uma pilha fantasma. “No máximo”, porque escolher o pior filtro depois de ver as duas pilhas só pode dar mais do que escolher antes de o fantasma chegar.
2. **Ninguém consegue distinguir as pilhas.** Então uma moeda pode decidir, par a par, qual mensagem vai para onde, e a diferença vira uma soma com sinal.
3. **Uma soma com sinal sobre duas pilhas é no máximo dois jogos de concordar com a moeda**, um em cada pilha. Deixar cada pilha escolher o seu melhor filtro só pode aumentar o total, e cada jogo dá, na média, \(R\). É esse o 2 do lema, um por pilha. (O \(2/m\) das metades era outra coisa: cada metade tinha só \(m/2\) mensagens.)

::: /guess

**Lema (simetrização).** Para toda classe de perdas \(\mathcal F\) e toda distribuição \(\mathcal D\),

\[ \mathbb E_{S \sim \mathcal D^m}\left[ \mathrm{Rep}_{\mathcal D}(\mathcal F, S) \right] \le 2\, \mathbb E_{S \sim \mathcal D^m}\left[ R(\mathcal F \circ S) \right]. \]
Tip: Na média sobre as sequências de treino, o maior autoelogio é no máximo o dobro do quanto as perdas acompanham as moedas, na média.

Não precisa acreditar. Aqui está um mundo pequeno o bastante para saber o risco verdadeiro exatamente: uma mensagem é um score de 0 a 19, todos igualmente prováveis, spam quando o score é pelo menos 12, e a classe são os 21 limiares.

::: formula
\[ \part{left}{\mathbb E_{S}\left[ \mathrm{Rep}_{\mathcal D}(\mathcal F, S) \right]} \le \part{two}{2}\, \part{right}{\mathbb E_{S}\left[ R(\mathcal F \circ S) \right]} \]

```python
import random

rng = random.Random(0)
X, T, m, runs = range(20), range(21), 30, 4000
f = lambda x: int(x >= 12)
loss = lambda t, x: int(int(x >= t) != f(x))
L_D = {t: sum(loss(t, x) for x in X) / 20 for t in T}
rep = rad = 0.0
for _ in range(runs):
    S = [rng.randrange(20) for _ in range(m)]
    <<left|rep += max(L_D[t] - sum(loss(t, x) for x in S) / m
               for t in T)>>
    sig = [rng.choice((-1, 1)) for _ in S]
    <<right|rad += max(sum(s * loss(t, x) for s, x in zip(sig, S))
               for t in T) / m>>
print(round(rep / runs, 3), round(<<two|2 *>> rad / runs, 3))
```

```text
0.111 0.242
```

- left: O maior autoelogio, na média sobre sequências de treino de 30 mensagens.
  Here: 4.000 sequências de treino dão 0,111.
- right: A complexidade, na média sobre sequências de treino. Um sorteio de moedas por sequência basta para uma estimativa sem viés.
  Here: cerca de 0,121.
- two: Uma porção para a sua pilha, outra para a do fantasma.
  Here: 0,242.
- all: **Na média, o maior autoelogio é no máximo o dobro da capacidade da classe de acompanhar moedas.**
  Here: \(0.111 \le 0.242\).
:::

::: fold A prova completa do lema, em cinco passos
::: steps
**Uma amostra fantasma ocupa o lugar do risco verdadeiro.** Seja \(S' = (z'_1, \dots, z'_m)\) sorteada i.i.d. de \(\mathcal D\), independente de \(S\). Cada \(f(z'_i)\) tem média \(L_{\mathcal D}(f)\), então \(L_{\mathcal D}(f) = \mathbb E_{S'}[L_{S'}(f)]\), e, para todo \(f\),
\[ L_{\mathcal D}(f) - L_S(f) = \mathbb E_{S'}\left[ L_{S'}(f) - L_S(f) \right] \le \mathbb E_{S'}\left[ \sup_{g \in \mathcal F} \left( L_{S'}(g) - L_S(g) \right) \right]. \]
Tip: O risco verdadeiro é a média do risco na amostra fantasma, e a diferença de uma função é no máximo a pior diferença, na média.
O lado direito não depende mais de \(f\), então ele limita também o supremo do lado esquerdo. Tirando a média em \(S\),
\[ \mathbb E_S\left[ \mathrm{Rep}_{\mathcal D}(\mathcal F, S) \right] \le \mathbb E_{S, S'}\left[ \sup_{f \in \mathcal F} \frac1m \sum_{i=1}^m \left( f(z'_i) - f(z_i) \right) \right]. \]
Tip: O autoelogio médio é no máximo a média da pior diferença entre a pilha fantasma e a sua.

Why: \(L_S(f)\) não depende de \(S'\), então pode entrar na média. Para todo resultado de \(S'\), o termo de \(f\) é no máximo o maior termo, e isso sobrevive à média: o supremo de uma média é no máximo a média do supremo.

**Trocar um par não muda nada.** Trocar \(z_j\) e \(z'_j\) transforma o \(j\)-ésimo termo \(f(z'_j) - f(z_j)\) no seu negativo e não mexe nos outros, e a esperança acima mantém o valor.

Why: \(z_j\) e \(z'_j\) são dois sorteios independentes de \(\mathcal D\), então trocar um pelo outro deixa igual a distribuição conjunta de todos os \(2m\) exemplos.

**Então um sinal aleatório também não muda nada.** Ponha um sinal honesto \(\sigma_j\), independente de todo o resto, na frente do termo \(j\), para \(j = 1, 2, \dots, m\), um de cada vez:
\[ \mathbb E_{S, S'}\left[ \sup_{f} \sum_{i} \left( f(z'_i) - f(z_i) \right) \right] = \mathbb E_{S, S', \sigma}\left[ \sup_{f} \sum_{i} \sigma_i \left( f(z'_i) - f(z_i) \right) \right]. \]
Tip: Um sinal honesto em cada termo não mexe na média, porque trocar um par não mexe.

Why: a média com \(\sigma_j\) é metade do caso “\(+\)” mais metade do caso “\(-\)”, e, pelo passo acima, os dois são iguais.

**Parta o supremo em dois.** O lado direito é no máximo
\[ \mathbb E_{S', \sigma}\left[ \sup_{f} \sum_i \sigma_i f(z'_i) \right] + \mathbb E_{S, \sigma}\left[ \sup_{f} \sum_i (-\sigma_i) f(z_i) \right]. \]
Tip: Um supremo sobre a diferença é no máximo dois supremos, um em cada pilha, cada um livre para escolher a sua função.

Why: \(\sum_i \sigma_i f(z'_i) - \sum_i \sigma_i f(z_i)\) é no máximo \(\sup_g \sum_i \sigma_i g(z'_i) + \sup_g \sum_i (-\sigma_i) g(z_i)\), já que cada pedaço é no máximo o próprio supremo.

**Reconheça a complexidade duas vezes.** Cada uma das duas médias é igual a \(m\, \mathbb E_S[R(\mathcal F \circ S)]\). Dividindo por \(m\),
\[ \mathbb E_S\left[ \mathrm{Rep}_{\mathcal D}(\mathcal F, S) \right] \le 2\, \mathbb E_S\left[ R(\mathcal F \circ S) \right]. \]
Tip: O lema: as duas metades da última linha são iguais, então a cota é o dobro de uma delas.

Why: \(-\sigma\) tem a mesma distribuição que \(\sigma\) (virar todas as moedas honestas dá moedas honestas), e \(S'\) tem a mesma distribuição que \(S\).
:::

\(\blacksquare\)
:::

## Do e-mail médio para o seu e-mail

O lema fala de uma sequência de treino média. Você tem exatamente uma.

Por sorte, o maior autoelogio é uma quantidade calma. Troque uma mensagem de \(S\), e o risco de treino de todo filtro anda no máximo \(2c/m\), quando toda perda fica entre \(-c\) e \(c\). Então a pior diferença também anda no máximo \(2c/m\). Uma quantidade feita de muitos sorteios independentes, em que nenhum consegue empurrar longe, fica perto da própria média: essa é a **desigualdade de McDiarmid**, e ela transforma a média numa promessa sobre a sua pilha. O preço é um **termo de confiança** que encolhe como \(1/\sqrt m\) e só cresce como \(\sqrt{\log(1/\delta)}\).

Junte as duas coisas. **Com probabilidade de pelo menos \(1 - \delta\), todas as hipóteses de uma vez têm: risco verdadeiro no máximo igual ao risco de treino, mais o dobro da capacidade da classe de acompanhar moedas, mais um termo de confiança.** Pode até medir essa capacidade nas próprias mensagens em que você treinou, em troca de um termo de confiança um pouco maior. Isso se chama **cota dependente dos dados**.

::: fold A desigualdade de McDiarmid: por que uma pilha basta, com a prova
**Definição (diferenças limitadas).** Uma função \(f: V^m \to \mathbb R\) de \(m\) variáveis tem **diferenças limitadas** com constante \(c\) se, para todo \(i \in [m]\) e quaisquer \(x_1, \dots, x_m, x'_i \in V\),

\[ \left| f(x_1, \dots, x_m) - f(x_1, \dots, x_{i-1}, x'_i, x_{i+1}, \dots, x_m) \right| \le c. \]
Tip: Troque a entrada número i e mais nada: a saída anda no máximo c.

Em palavras, trocar uma entrada qualquer mexe na saída no máximo \(c\). Aqui \(V\) é o conjunto de onde vem cada entrada e \([m] = \{1, \dots, m\}\). A fração de spam em 50 mensagens tem diferenças limitadas com \(c = 1/50\).

**Teorema (desigualdade de McDiarmid).** Seja \(f\) com diferenças limitadas com constante \(c\), e sejam \(X_1, \dots, X_m\) variáveis aleatórias independentes com valores em \(V\). Então, para todo \(t > 0\),

\[ \mathbb P\left[ f(X_1, \dots, X_m) - \mathbb E[f] \ge t \right] \le e^{-2t^2/(m c^2)}, \]
Tip: A chance de cair pelo menos t acima da média é no máximo um número que cai como a cauda de uma curva de sino conforme t cresce.

o mesmo vale para \(\mathbb E[f] - f\), e, portanto, para todo \(\delta \in (0, 1)\), com probabilidade de pelo menos \(1 - \delta\), \(f\) fica dentro deste raio em volta da própria média:

::: formula
\[ \left| f(X_1, \dots, X_m) - \mathbb E[f] \right| \le \part{c}{c} \sqrt{\frac{\part{m}{m}\, \part{log}{\log(2/\delta)}}{2}} \]

```python
from math import log, sqrt

m, delta = 100, 0.05
<<c|c = 1 / m>>
radius = <<c|c>> * sqrt(<<m|m>> * <<log|log(2 / delta)>> / 2)
print(round(radius, 4))
```

```text
0.1358
```

- c: O quanto uma entrada consegue empurrar \(f\).
  Here: \(1/100\).
- m: Quantas entradas há.
  Here: 100.
- log: O preço da confiança.
  Here: \(\log 40 \approx 3.69\).
- all: **Uma função que nenhuma entrada sozinha consegue mexer mais que \(c\) fica a no máximo essa distância da própria média, e só passa disso com probabilidade \(\delta\).**
  Here: 0,1358.
:::

Para uma média de \(m\) números em \([0, 1]\), \(c = 1/m\) e o raio é \(\sqrt{\log(2/\delta)/(2m)}\): a desigualdade de Hoeffding da lição 4 é um caso particular.

Teste num supremo. Sorteie 100 scores uniformes em \([0, 1]\) e pegue a pior diferença, entre todos os limiares \(t\), da fração de scores abaixo de \(t\) para o valor verdadeiro dela, \(t\).

```python
import math
import random

rng, m, delta, runs = random.Random(1), 100, 0.05, 20_000

def worst_gap(u):
    u = sorted(u)
    return max(max((i + 1) / m - x, x - i / m)
               for i, x in enumerate(u))

vals = [worst_gap([rng.random() for _ in range(m)])
        for _ in range(runs)]
mean = sum(vals) / runs
t = (1 / m) * math.sqrt(math.log(2 / delta) * m / 2)
miss = sum(abs(v - mean) > t for v in vals) / runs
print(round(mean, 4), round(t, 4), miss)
```

O programa imprime `0.0855 0.1358 0.00015`: a pior diferença é, na média, 0,0855, e só 0,015% das execuções vão além do raio, bem abaixo dos 5% permitidos.

[[diagram:bounded-differences]]

*Prova.* A ideia: revele as variáveis uma de cada vez e veja o nosso melhor palpite sobre \(f\) se mexer. Cada movimento tem média zero e fica num intervalo curto, que é o caso de que o lema de Hoeffding da lição 4 dá conta: **se \(Y\) toma valores num intervalo de comprimento \(L\) e \(\mathbb E[Y] = 0\), então \(\mathbb E[e^{\lambda Y}] \le e^{\lambda^2 L^2/8}\) para todo \(\lambda > 0\).**

::: steps
**Palpites depois de \(k\) revelações.** Para \(k = 0, \dots, m\), seja \(g_k(x_1, \dots, x_k) = \mathbb E[ f(x_1, \dots, x_k, X_{k+1}, \dots, X_m) ]\). Então \(g_0 = \mathbb E[f]\) e \(g_m = f\). Com \(D_k = g_k(X_1, \dots, X_k) - g_{k-1}(X_1, \dots, X_{k-1})\),
\[ f(X_1, \dots, X_m) - \mathbb E[f] = g_m - g_0 = \sum_{k=1}^m D_k. \]
Tip: A distância até a média é a soma dos m movimentos do nosso palpite, um por entrada revelada.

Why: a soma é telescópica. Como as variáveis são independentes, \(g_k\) também é a esperança condicional de \(f\) dadas as \(k\) primeiras.

**Cada passo tem média zero.** Com os \(k - 1\) primeiros valores fixos, \(D_k\) tem média 0.

Why: tirar a média de \(g_k(x_1, \dots, x_{k-1}, X_k)\) em \(X_k\) é tirar a média de \(f\) em \(X_k, \dots, X_m\), que é \(g_{k-1}\).

**Cada passo fica num intervalo curto.** Para dois valores possíveis \(x, x'\) da \(k\)-ésima variável,
\[ g_k(\dots, x) - g_k(\dots, x') = \mathbb E\left[ f(\dots, x, X_{k+1}, \dots) - f(\dots, x', X_{k+1}, \dots) \right] \le c. \]
Tip: Dois valores da entrada k mudam o palpite pela mudança média de f, que nunca passa de c.
Então \(D_k\), que é \(g_k\) menos um número fixo, fica num intervalo de comprimento no máximo \(c\).

Why: as duas chamadas diferem só na entrada \(k\), então todo resultado da diferença é no máximo \(c\).

**Multiplique os momentos exponenciais.** Fixe \(\lambda > 0\). Com \(X_1, \dots, X_{m-1}\) fixos,
\[ \mathbb E_{X_m}\left[ e^{\lambda \sum_{k \le m} D_k} \right] = e^{\lambda \sum_{k < m} D_k}\, \mathbb E_{X_m}\left[ e^{\lambda D_m} \right] \le e^{\lambda \sum_{k < m} D_k}\, e^{\lambda^2 c^2/8}. \]
Tip: Na média sobre a última entrada, só o último movimento é aleatório, e o lema de Hoeffding põe um preço nele.
Descasque \(D_{m-1}\), depois \(D_{m-2}\), até chegar a \(D_1\). Então \(\mathbb E[e^{\lambda(f - \mathbb E f)}] \le e^{m \lambda^2 c^2/8}\).

Why: os passos anteriores são números fixos, e o lema de Hoeffding se aplica ao último.

**Markov, e depois o melhor \(\lambda\).**
\[ \mathbb P[f - \mathbb E f \ge t] = \mathbb P\left[ e^{\lambda(f - \mathbb E f)} \ge e^{\lambda t} \right] \le e^{-\lambda t}\, e^{m\lambda^2 c^2/8}. \]
Tip: A desigualdade de Markov na exponencial da diferença, com a cota do momento que acabamos de provar.
O expoente é o menor possível em \(\lambda = 4t/(mc^2)\), onde vale \(-2t^2/(mc^2)\). O mesmo argumento para \(-f\) e a cota da união dão \(\mathbb P[|f - \mathbb E f| \ge t] \le 2e^{-2t^2/(mc^2)}\). Iguale o lado direito a \(\delta\) e resolva: \(t = c\sqrt{m\log(2/\delta)/2}\).

Why: \(e^{\lambda u}\) cresce com \(u\), e \(-f\) tem as mesmas diferenças limitadas que \(f\).
:::

\(\blacksquare\)

Um programa consegue conferir os dois passos do meio por exaustão para um \(f\) pequeno: três variáveis com valores em \(\{0, 1, 2\}\) e \(f\) igual ao número de valores distintos, que tem diferenças limitadas com \(c = 1\).

```python
from itertools import product

V, m = (0, 1, 2), 3
f = lambda x: len(set(x))

def g(prefix):
    rest = list(product(V, repeat=m - len(prefix)))
    return sum(f(prefix + r) for r in rest) / len(rest)

widest = 0.0
for k in range(1, m + 1):
    for p in product(V, repeat=k - 1):
        vals = [g(p + (v,)) for v in V]
        mean_step = sum(vals) / len(V) - g(p)
        widest = max(widest, max(vals) - min(vals))
        assert abs(mean_step) < 1e-12
print(round(g(()), 4), round(widest, 4))
```

O programa imprime `2.1111 1.0`: o palpite inicial é \(19/9\), todo passo tem média 0 e o intervalo mais largo é exatamente \(c = 1\).
:::

::: fold As três cotas gerais por extenso, com as provas e a versão do ERM
Suponha que toda perda é limitada: \(|\ell(h, z)| \le c\) para todo \(h\) e todo \(z\). A complexidade da classe das perdas em \(S\), por extenso, é

\[ R(\mathcal F \circ S) = \frac{1}{m}\, \mathbb E_{\sigma}\left[ \sup_{f \in \mathcal F} \sum_{i=1}^m \sigma_i f(z_i) \right]. \]
Tip: A mesma definição de antes, em que a entrada \(i\) de cada lista é o que uma função de perda paga no seu exemplo \(i\).

**Teorema (cotas de generalização de Rademacher).** Seja \(\delta \in (0, 1)\).

1. Com probabilidade de pelo menos \(1 - \delta\) sobre \(S \sim \mathcal D^m\), todo \(h \in \mathcal H\) satisfaz
\[ L_{\mathcal D}(h) - L_S(h) \le 2\, \mathbb E_{S' \sim \mathcal D^m}\left[ R(\ell \circ \mathcal H \circ S') \right] + c\sqrt{\frac{2\log(2/\delta)}{m}}. \]
Tip: A não ser num sorteio azarado da amostra, o autoelogio de toda hipótese é no máximo o dobro do quanto a classe acompanha as moedas na média, mais um termo de confiança.
2. Com probabilidade de pelo menos \(1 - \delta\), todo \(h \in \mathcal H\) satisfaz
\[ L_{\mathcal D}(h) - L_S(h) \le 2\, R(\ell \circ \mathcal H \circ S) + 3c\sqrt{\frac{2\log(4/\delta)}{m}}. \]
Tip: A não ser num sorteio azarado, o mesmo vale medindo as moedas na sua própria amostra, com um termo de confiança cerca de três vezes maior.
3. Para todo \(h^\star \in \mathcal H\) fixo, com probabilidade de pelo menos \(1 - \delta\),
\[ L_{\mathcal D}(\mathrm{ERM}_{\mathcal H}(S)) - L_{\mathcal D}(h^\star) \le 2\, R(\ell \circ \mathcal H \circ S) + 4c\sqrt{\frac{2\log(8/\delta)}{m}}. \]
Tip: A não ser num sorteio azarado, o ERM fica atrás de uma regra fixada de antemão no máximo o dobro do quanto se mediu das moedas, mais um termo de confiança.

A primeira usa a complexidade na média de sequências novas \(S'\). A segunda usa a complexidade medida no *seu* \(S\), com uma constante maior. Aqui está a primeira, pedaço por pedaço:

::: formula
\[ \part{gap}{L_{\mathcal D}(h) - L_S(h)} \le \part{fit}{2\, \mathbb E_{S'}\left[ R(\ell \circ \mathcal H \circ S') \right]} + \part{conf}{c\sqrt{\frac{2\log(2/\delta)}{m}}} \]

```python
from math import log, sqrt

c, m, delta, R_avg = 1.0, 50_000, 0.05, 0.045
fit = <<fit|2 * R_avg>>
conf = <<conf|c * sqrt(2 * log(2 / delta) / m)>>
print(<<gap|round(fit + conf, 4)>>)
```

```text
0.1021
```

- gap: O tamanho do autoelogio de um filtro em \(S\). A desigualdade vale para todos ao mesmo tempo.
  Here: o que estamos limitando.
- fit: O dobro da capacidade da classe de acompanhar moedas, na média de sequências de \(m\) mensagens.
  Here: digamos que a complexidade é 0,045, então 0,09.
- conf: O preço de ter uma pilha só.
  Here: 0,0121 com \(c = 1\) e 50.000 rótulos.
- all: **O risco verdadeiro é no máximo o risco de treino, mais o dobro da concordância com o ruído, mais um termo de confiança.**
  Here: 0,1021 acima do risco de treino.
:::

*Prova de 1.* Como função dos \(m\) exemplos independentes, \(\mathrm{Rep}_{\mathcal D}(\mathcal F, S)\) tem diferenças limitadas com constante \(2c/m\): trocar um exemplo mexe em cada \(L_S(f)\), e portanto em cada termo \(L_{\mathcal D}(f) - L_S(f)\), no máximo \(2c/m\), e, se todo termo sobe no máximo \(t\), o maior deles sobe no máximo \(t\). McDiarmid dá, com probabilidade de pelo menos \(1 - \delta\), \(\mathrm{Rep} \le \mathbb E[\mathrm{Rep}] + c\sqrt{2\log(2/\delta)/m}\). A simetrização limita \(\mathbb E[\mathrm{Rep}]\) por \(2\,\mathbb E[R]\), e todo \(h\) tem \(L_{\mathcal D}(h) - L_S(h) \le \mathrm{Rep}\). \(\blacksquare\)

*Prova de 2.* \(R(\ell \circ \mathcal H \circ S)\) também tem diferenças limitadas com constante \(2c/m\): trocar \(z_i\) muda só o termo \(\sigma_i f(z_i)\), no máximo \(2c\), para todo \(\sigma\) e todo \(f\), então todo supremo anda no máximo \(2c\), e a média deles também. Agora gaste metade da confiança em cada um de dois eventos. A parte 1 com \(\delta/2\) tem termo de confiança \(c\sqrt{2\log(4/\delta)/m}\). McDiarmid com \(\delta/2\) dá \(\mathbb E_{S'}[R] \le R(\ell \circ \mathcal H \circ S) + c\sqrt{2\log(4/\delta)/m}\). Pela cota da união, os dois valem com probabilidade de pelo menos \(1 - \delta\), e aí a cota é \(2R(\ell \circ \mathcal H \circ S)\) mais \(2 + 1 = 3\) cópias dessa raiz. (Você também vai ver isso escrito com \(4c\), que é mais fraco e, portanto, também verdade.) \(\blacksquare\)

*Prova de 3.* Escreva \(h_S = \mathrm{ERM}_{\mathcal H}(S)\) e some e subtraia riscos empíricos:

\[ L_{\mathcal D}(h_S) - L_{\mathcal D}(h^\star) = \big(L_{\mathcal D}(h_S) - L_S(h_S)\big) + \big(L_S(h_S) - L_S(h^\star)\big) + \big(L_S(h^\star) - L_{\mathcal D}(h^\star)\big). \]
Tip: O excesso de risco partido em três: o autoelogio do ERM, a vantagem dele no treino sobre o concorrente e o azar ou a sorte do concorrente.

O parêntese do meio é no máximo 0, já que o ERM minimiza o risco empírico. A parte 2 com \(\delta/2\) limita o primeiro por \(2R + 3c\sqrt{2\log(8/\delta)/m}\). No último, \(h^\star\) é fixado antes de \(S\) ser sorteada, então \(L_S(h^\star)\) é uma média de \(m\) perdas i.i.d. num intervalo de comprimento \(2c\) com média \(L_{\mathcal D}(h^\star)\), e Hoeffding com \(\delta/2\) dá \(L_S(h^\star) - L_{\mathcal D}(h^\star) \le 2c\sqrt{\log(4/\delta)/(2m)} = c\sqrt{2\log(4/\delta)/m}\), no máximo \(c\sqrt{2\log(8/\delta)/m}\). Uma cota da união termina o serviço. \(\blacksquare\)

A versão medida com 50.000 rótulos, \(c = 1\) e uma complexidade de 0,045:

```python
from math import log, sqrt

m, delta, c, R_hat = 50_000, 0.05, 1.0, 0.045
part1 = 2 * R_hat + c * sqrt(2 * log(2 / delta) / m)
part2 = 2 * R_hat + 3 * c * sqrt(2 * log(4 / delta) / m)
print(round(part1, 4), round(part2, 4))
```

O programa imprime `0.1021 0.1297`.

**Teorema (ERM em esperança).** Para todo \(h^\star \in \mathcal H\),

\[ \mathbb E_{S}\left[ L_{\mathcal D}(\mathrm{ERM}_{\mathcal H}(S)) - L_{\mathcal D}(h^\star) \right] \le 2\, \mathbb E_{S}\left[ R(\ell \circ \mathcal H \circ S) \right], \]
Tip: Na média sobre as sequências de treino, o ERM fica atrás de qualquer regra fixa no máximo o dobro do quanto a classe acompanha as moedas na média.

e, se \(h^\star\) é a melhor hipótese da classe, então, para todo \(\delta \in (0, 1)\), com probabilidade de pelo menos \(1 - \delta\) sobre \(S\), \(L_{\mathcal D}(\mathrm{ERM}_{\mathcal H}(S)) - L_{\mathcal D}(h^\star) \le 2\,\mathbb E_{S'}[R(\ell \circ \mathcal H \circ S')]/\delta\).

*Prova.* Escreva \(h_S = \mathrm{ERM}_{\mathcal H}(S)\) e \(R = R(\ell \circ \mathcal H \circ S)\). Primeiro, \(L_{\mathcal D}(h_S) - L_S(h_S) \le \mathrm{Rep}_{\mathcal D}(\mathcal F, S)\), então, pela simetrização, \(\mathbb E[L_{\mathcal D}(h_S) - L_S(h_S)] \le 2\,\mathbb E[R]\). Segundo, \(h^\star\) é fixado antes de \(S\), então \(\mathbb E[L_S(h^\star)] = L_{\mathcal D}(h^\star)\), e o ERM tem \(L_S(h_S) \le L_S(h^\star)\) para todo \(S\), então \(\mathbb E[L_S(h_S)] \le L_{\mathcal D}(h^\star)\). Some as duas. Para a última afirmação, quando \(h^\star\) é o melhor da classe, \(L_{\mathcal D}(h_S) - L_{\mathcal D}(h^\star)\) nunca é negativo, então a desigualdade de Markov (\(\mathbb P[Z \ge a] \le \mathbb E[Z]/a\) para \(Z \ge 0\)) com \(a = 2\,\mathbb E[R]/\delta\) limita a chance de passar disso por \(\delta\). \(\blacksquare\)

(A lição 4 foi por outro caminho até o ERM: numa sequência \(\varepsilon/2\)-representativa, em que as diferenças são pequenas para os dois lados, o ERM fica a no máximo \(\varepsilon\) do melhor da classe.)

Esse \(1/\delta\) sai caro. No mundo dos limiares, \(2\,\mathbb E[R] \approx 0.242\) na média, mas com \(\delta = 0.05\) a promessa vira \(0.242/0.05 = 4.84\). É por isso que as três cotas acima usam McDiarmid no lugar.
:::

Ou seja, tudo depende de um número: quanto a sua classe consegue acompanhar moedas? No caso dos vetores de pesos curtos, vá lá e descubra.

## Quanto vetores de pesos curtos acompanham as moedas?

A classe agora são todos os vetores de pesos de comprimento no máximo 1, e as listas dela são **scores** \(\langle \mathbf w, \mathbf x_i \rangle\), um por mensagem. Scores, não perdas: daqui a pouco eles viram perdas. Há infinitos vetores de pesos, e o laboratório acha exatamente o melhor para cada sorteio. Score não é veredito: ele pode ser maior que 1, então a concordância também pode passar de 1. Primeiro, chute.

[[lab]]

::: fold O mesmo experimento em forma de programa
400 mensagens de 5 a 25 palavras cada, 300 sorteios, uma vez com um vocabulário de 50 palavras e outra com 50.000. O programa imprime a complexidade medida, uma cota calculada com os comprimentos das mensagens e a cota que usa a mensagem mais comprida.

```python
import math
import random

rng, m, draws = random.Random(5), 400, 300
for d in (50, 50_000):
    S = [rng.sample(range(d), rng.randint(5, 25))
         for _ in range(m)]
    total = 0.0
    for _ in range(draws):
        v = {}
        for x in S:
            s = rng.choice((-1, 1))
            for j in x:
                v[j] = v.get(j, 0) + s
        total += math.sqrt(sum(c * c for c in v.values())) / m
    jensen = math.sqrt(sum(len(x) for x in S)) / m
    worst = max(math.sqrt(len(x)) for x in S) / math.sqrt(m)
    print(d, round(total / draws, 4), round(jensen, 4), worst)
```

O programa imprime `50 0.19 0.1941 0.25` e `50000 0.1958 0.1958 0.25`. Mil vezes o vocabulário, e a complexidade quase não se mexe.
:::

Por que ela cai quando você põe mais e-mail, e por que o vocabulário não importa? Num sorteio, o melhor vetor de pesos aponta na direção da soma das mensagens, cada uma com o seu sinal: \(\mathbf v = \sum_i \sigma_i \mathbf x_i\). Então a pergunta inteira é o comprimento dessa soma.

[[diagram:walk]]

Uma soma de \(m\) setas pode ser tão comprida quanto todas elas em fila, mas só se os sinais combinarem entre si. Com sinais aleatórios, é um passeio aleatório. Eleve o comprimento ao quadrado e saem o comprimento ao quadrado de cada seta mais os termos cruzados \(\sigma_i \sigma_j \langle \mathbf x_i, \mathbf x_j \rangle\), que saem \(+\) tantas vezes quanto \(-\), então se cancelam na média:

\[ \mathbb E_\sigma \Big\| \sum_{i} \sigma_i \mathbf x_i \Big\|^2 = \sum_{i} \|\mathbf x_i\|^2. \]
Tip: Na média das moedas, o comprimento ao quadrado da soma com sinal é só a soma dos comprimentos ao quadrado das mensagens.

O comprimento ao quadrado cresce como \(m\), então o comprimento cresce como \(\sqrt m\). Divida por \(m\), e a concordância cai como \(1/\sqrt m\). A dimensão não entrou em momento nenhum.

(Dá para conferir isso de cabeça: se o vocabulário é uma palavra só, “free”, e toda mensagem diz essa palavra, um peso \(\pm 1\) é só “tudo spam” ou “tudo ok”, e é o seu jogo de moedas de novo.)

**Lema (bola euclidiana).** Seja \(\mathcal H_2 = \{ \mathbf x \mapsto \langle \mathbf w, \mathbf x\rangle : \|\mathbf w\|_2 \le 1 \}\). Para quaisquer vetores \(\mathbf x_1, \dots, \mathbf x_m\), com \(S\) a lista deles,

\[ R(\mathcal H_2 \circ S) \le \frac{\max_i \|\mathbf x_i\|_2}{\sqrt m}. \]
Tip: Vetores de pesos de comprimento no máximo 1 acompanham as moedas no máximo o comprimento da maior mensagem sobre a raiz do número de mensagens.

Em palavras: **pesos de comprimento 1 acompanham as moedas no máximo o comprimento da maior mensagem sobre \(\sqrt m\).** (\(\|\mathbf w\|_2 = \sqrt{\sum_j w_j^2}\) é o comprimento de sempre, e \(\mathcal H_2 \circ S\) é o conjunto dos vetores de scores.) Uma mensagem de 25 palavras tem comprimento 5, então, em 50.000 mensagens assim, a complexidade é no máximo \(5/223.6 = 0.0224\). Compare com a resposta da dimensão VC, que precisava de 50.000 de alguma coisa.

::: fold A prova, em três passos
::: steps
**Ache o melhor vetor de pesos.** Para cada \(\sigma\), \(\sum_i \sigma_i\langle\mathbf w, \mathbf x_i\rangle = \langle \mathbf w, \mathbf v\rangle\), com \(\mathbf v = \sum_i \sigma_i\mathbf x_i\). O supremo sobre \(\|\mathbf w\| \le 1\) é exatamente \(\|\mathbf v\|\), então \(m R(\mathcal H_2 \circ S) = \mathbb E_\sigma\|\mathbf v\|\).

Why: o produto interno é linear e, por Cauchy–Schwarz (lição 9a), \(\langle\mathbf w, \mathbf v\rangle \le \|\mathbf w\|\,\|\mathbf v\| \le \|\mathbf v\|\), valor que \(\mathbf w = \mathbf v/\|\mathbf v\|\) alcança.

**Leve a média para dentro da raiz.** \(\mathbb E\|\mathbf v\| \le \sqrt{\mathbb E\|\mathbf v\|^2}\).

Why: para qualquer \(Y\) aleatório, \((\mathbb E Y)^2 \le \mathbb E[Y^2]\), porque a diferença entre os dois é a variância, que nunca é negativa. Essa é a desigualdade de Jensen.

**Os termos cruzados somem.** \(\|\mathbf v\|^2 = \sum_{i,j}\sigma_i\sigma_j\langle\mathbf x_i, \mathbf x_j\rangle\), então \(\mathbb E\|\mathbf v\|^2 = \sum_i\|\mathbf x_i\|^2 \le m\max_i\|\mathbf x_i\|^2\).

Why: para \(i \ne j\), \(\mathbb E[\sigma_i\sigma_j] = \mathbb E[\sigma_i]\,\mathbb E[\sigma_j] = 0\) por independência, e \(\sigma_i^2 = 1\).
:::

Então \(m R \le \sqrt m \max_i\|\mathbf x_i\|\). Divida por \(m\). \(\blacksquare\)

No caminho, os passos entregam uma coisa mais afiada: \(R(\mathcal H_2 \circ S) \le \sqrt{\sum_i \|\mathbf x_i\|^2}/m\), que usa o comprimento médio das mensagens em vez do maior. É o número do meio que o programa imprimiu.
:::

## Conserte o bug: escreva o certificado

Chegou a hora de escrever o número para o pessoal de operações. Pegue os vetores de pesos de comprimento no máximo \(B = 3\), mensagens de no máximo 25 palavras (portanto de comprimento no máximo \(R = 5\); este \(R\) é um comprimento, e a complexidade das moedas sempre vem com parênteses, \(R(\cdot)\)) e 50.000 rótulos. Você precisa de três coisas.

1. **Quanto a classe acompanha as moedas.** Um orçamento de \(B\) estica o lema em \(B\) vezes: no máximo \(BR/\sqrt m = 15/223.6 = 0.067\).
2. **Quanto transformar scores em erros pode somar a isso.** Nada. A gente mediu scores e precisa de erros, então cobra de cada score a **perda rampa** da [lição 15b](../../15b-soft-svm/3-page/3-page.html): 0 quando acerta com folga, 1 quando erra, uma rampa reta no meio. Ela nunca fica abaixo da perda 0-1 e nunca muda mais depressa que o score, então, pelo **lema da contração**, as perdas não acompanham as moedas mais que os scores: continua no máximo 0,067.
3. **Quanto custa ter um sorteio só de rótulos.** Um termo de confiança, 0,012 aqui, para uma promessa que falha no máximo 5 vezes em 100.

O certificado é o seu risco rampa de treino, mais o dobro do primeiro número, mais o terceiro.

[[diagram:certificate]]

**Teorema (um certificado para vetores de pesos curtos).** Seja \(\mathcal H = \{\mathbf w : \|\mathbf w\|_2 \le B\}\), com a perda rampa, e suponha que \(\|\mathbf x\|_2 \le R\) com probabilidade 1 sob \(\mathcal D\). Então, para todo \(\delta \in (0, 1)\), com probabilidade de pelo menos \(1 - \delta\) sobre \(S \sim \mathcal D^m\), todo \(\mathbf w \in \mathcal H\) satisfaz

::: formula
\[ \part{true}{L_{\mathcal D}(\mathbf w)} \le \part{train}{L_S(\mathbf w)} + \part{cx}{\frac{2 \part{ball}{B R}}{\sqrt m}} + \part{conf}{\sqrt{\frac{2\log(2/\delta)}{m}}} \]

```python
from math import log, sqrt

B, R = 3, 5               # orçamento de peso, comprimento
m, delta = 50_000, 0.05
<<train|train = 0.02>>              # digamos, o seu risco rampa de treino
complexity = <<cx|2 * <<ball|B * R>> / sqrt(m)>>
confidence = <<conf|sqrt(2 * log(2 / delta) / m)>>
print(round(complexity, 4), round(confidence, 4))
print(<<true|round(train + complexity + confidence, 4)>>)
```

```text
0.1342 0.0121
0.1663
```

- train: A perda rampa média nos seus rótulos.
  Here: digamos 0,02.
- ball: O orçamento de peso vezes o comprimento da maior mensagem.
  Here: \(3 \cdot 5 = 15\).
- cx: O **termo de complexidade**: o dobro do que a classe paga por acompanhar moedas.
  Here: \(30/223.6 = 0.1342\).
- conf: O preço da confiança.
  Here: 0,0121.
- true: O risco rampa no e-mail que ninguém viu. Ele é pelo menos a fração de mensagens que o filtro erra.
  Here: no máximo 0,1663.
- all: **Todo vetor de pesos dentro do orçamento: o risco verdadeiro é no máximo o risco de treino, mais \(2BR/\sqrt m\), mais um termo de confiança. O número de features não aparece em lugar nenhum.**
  Here: 50.000 palavras, e elas não importam.
:::

::: fold O teorema geral, para qualquer perda Lipschitz, com a prova
**Teorema (preditores lineares de norma limitada).** Seja \(\mathcal H = \{\mathbf w : \|\mathbf w\|_2 \le B\}\), e seja a perda \(\ell(\mathbf w, (\mathbf x, y)) = \phi(\langle\mathbf w, \mathbf x\rangle, y)\), em que, para todo rótulo \(y\), a função \(a \mapsto \phi(a, y)\) é \(\rho\)-Lipschitz. Suponha que \(\|\mathbf x\|_2 \le R\) com probabilidade 1 sob \(\mathcal D\) e que \(|\phi(a, y)| \le c\) para todo \(a \in [-BR, BR]\). Então, para todo \(\delta \in (0, 1)\), com probabilidade de pelo menos \(1 - \delta\) sobre \(S \sim \mathcal D^m\), todo \(\mathbf w \in \mathcal H\) satisfaz

\[ L_{\mathcal D}(\mathbf w) \le L_S(\mathbf w) + \frac{2\rho BR}{\sqrt m} + c\sqrt{\frac{2\log(2/\delta)}{m}}. \]
Tip: A não ser num sorteio azarado, o risco verdadeiro é no máximo o risco de treino, mais o dobro da inclinação da perda vezes o orçamento vezes o comprimento da mensagem sobre a raiz de \(m\), mais um termo de confiança do tamanho da maior perda. A rampa tem \(\rho = c = 1\).

*Prova.* O vetor de perdas de \(\mathbf w\) em \(S\) é o vetor de scores dele com \(\phi_i(a) = \phi(a, y_i)\) aplicada à entrada \(i\), e cada \(\phi_i\) é \(\rho\)-Lipschitz, então a contração dá \(R(\mathcal F \circ S) \le \rho\, R(\mathcal H \circ S)\). Os vetores de scores da bola de raio \(B\) são \(B\) vezes os da bola unitária, então, pela mudança de escala e pelo lema da bola euclidiana, \(R(\mathcal H\circ S) = B\,R(\mathcal H_2 \circ S) \le BR/\sqrt m\). Isso vale para todo \(S\) que a distribuição consegue produzir, portanto também na média. Todo score tem \(|\langle\mathbf w, \mathbf x\rangle| \le BR\) por Cauchy–Schwarz, então toda perda é no máximo \(c\) em valor absoluto, e a parte 1 do teorema de Rademacher se aplica. \(\blacksquare\)

O lema da contração e a prova dele estão em “Ainda com fôlego?”, junto com as outras três regras para calcular \(R\).
:::

O pessoal de operações assina se o erro certificado for no máximo 0,15, 15 mensagens em 100. A equipe oferece um cardápio de oito classes: quatro orçamentos euclidianos e quatro de um segundo tipo, o **orçamento \(\ell_1\)**, que põe um teto em \(\|\mathbf w\|_1 = \sum_j |w_j|\), a soma dos tamanhos dos pesos, cada um com \(B\) igual a 1, 2, 4 ou 8. Com palavras de sim ou não, o segundo tipo tem o mesmo certificado com outro termo de complexidade: \(2B\sqrt{2\log(2 \cdot 50{,}000)}/\sqrt m\), que é \(2B \cdot 4.8/\sqrt m\).

Um orçamento maior ajusta melhor o e-mail de treino e também acompanha melhor as moedas. E tem uma pegadinha. Você vai escolher **depois** de olhar os oito riscos de treino, então os oito certificados têm que valer ao mesmo tempo: cada um fica com \(\delta/8\), pela cota da união, e o termo de confiança sobe de 0,012 para 0,0152.

[[lab-act2]]

## O que você tem agora

::: recap
- Para descobrir com que facilidade uma classe se engana no seu e-mail, dê a ela caras e coroas no lugar dos rótulos e veja quanto o melhor membro concorda com elas: essa média é a complexidade de Rademacher.
- O autoelogio é, na média, no máximo o dobro da média desse número sobre o e-mail que poderia ter chegado, porque uma segunda pilha de e-mail não se distingue da sua, então uma moeda pode decidir qual mensagem vai para onde.
- Com alta probabilidade, para toda hipótese: risco verdadeiro ≤ risco de treino + 2 × complexidade + um termo de confiança, e a complexidade pode ser medida no seu próprio e-mail.
- Para vetores de pesos curtos, a complexidade é no máximo \(BR/\sqrt m\), seja qual for o número de palavras.
:::

O pessoal de operações ganhou a promessa por escrito, e ela vale para qualquer vetor de pesos que a equipe puser no ar, desde que seja da classe que você certificou.

## O próximo bug

A banca de revisão gostou tanto do seu certificado que agora quer um em todo filtro que vai para o ar. O filtro desta semana dá a cada mensagem um score montado com só duas features de valores reais, \(\psi_1\) e \(\psi_2\): o score é \(w_1\psi_1(x) + w_2\psi_2(x)\), para quaisquer pesos que o mantenham entre \(-1\) e \(1\). Duas features, e **infinitos ajustes**.

Desta vez, ninguém entrega em uma linha o melhor ajuste para cada sorteio, e a única ferramenta que não liga para o formato do conjunto, o lema de Massart das regras abaixo (\(N\) listas acompanham as moedas como \(\sqrt{\log N}\)), quer um conjunto finito. Mas com certeza a maioria desses ajustes diz quase a mesma coisa sobre as suas mensagens. **Um punhado deles consegue representar todos os outros?** E de que tamanho é esse punhado?

## Ainda com fôlego?

Tudo o que vem abaixo é para uma segunda sentada: o orçamento com a outra norma, as quatro regras para calcular \(R\), uma promessa antiga cumprida, o código e umas perguntas para você tentar.

### O outro orçamento: pesos que somam pouco

[[diagram:balls]]

Chame a soma com sinal de \(\mathbf u\). No disco dos vetores de pesos curtos, o melhor aponta na direção de \(\mathbf u\). No losango \(\|\mathbf w\|_1 \le 1\), ele fica num canto: o peso todo numa palavra só.

::: fold O lema ℓ1, a prova e o certificado
**Lema (bola \(\ell_1\)).** Seja \(\mathcal H_1 = \{ \mathbf x \mapsto \langle \mathbf w, \mathbf x\rangle : \|\mathbf w\|_1 \le 1 \}\). Para quaisquer \(\mathbf x_1, \dots, \mathbf x_m \in \mathbb R^d\),

\[ R(\mathcal H_1 \circ S) \le \max_i\|\mathbf x_i\|_\infty\sqrt{\frac{2\log(2d)}{m}}. \]
Tip: Pesos cujos tamanhos somam no máximo 1 acompanham as moedas no máximo o maior valor de feature vezes a raiz de 2 log(2d) sobre m.

*Prova.* Três passos: Hölder, um conjunto finito, Massart.

::: steps
**O melhor vetor de pesos é um canto.** \(\langle\mathbf w, \mathbf v\rangle = \sum_j w_jv_j \le \sum_j|w_j||v_j| \le \|\mathbf w\|_1\|\mathbf v\|_\infty\), e um peso \(\pm 1\) na maior entrada alcança esse valor. Então \(m R(\mathcal H_1 \circ S) = \mathbb E_\sigma\|\sum_i\sigma_i\mathbf x_i\|_\infty\).

Why: é a desigualdade de Hölder, para \(\mathbf v = \sum_i \sigma_i \mathbf x_i\).

**Reescreva como um conjunto finito.** Seja \(\mathbf v_j = (x_{1,j}, \dots, x_{m,j})\) a coluna da palavra \(j\) ao longo das mensagens. A entrada \(j\) de \(\sum_i\sigma_i\mathbf x_i\) é \(\langle\sigma, \mathbf v_j\rangle\), então \(\|\sum_i\sigma_i\mathbf x_i\|_\infty = \max_{\mathbf v \in V}\langle\sigma, \mathbf v\rangle\), com \(V = \{\mathbf v_1, \dots, \mathbf v_d, -\mathbf v_1, \dots, -\mathbf v_d\}\).

Why: o maior valor absoluto é o maior entre os números e os negativos deles. Então \(m R(\mathcal H_1 \circ S) = m R(V)\).

**Aplique o lema de Massart (abaixo) a \(2d\) vetores.** A média de \(V\) é \(\mathbf 0\), e cada coluna tem \(\|\mathbf v_j\|_2 \le \sqrt m\max_i\|\mathbf x_i\|_\infty\). Então \(R(V) \le \sqrt m\max_i\|\mathbf x_i\|_\infty\sqrt{2\log(2d)}/m\).

Why: todo vetor vem acompanhado do negativo, e cada coluna tem \(m\) entradas, nenhuma maior que o maior valor de feature.
:::

\(\blacksquare\)

**Teorema (preditores lineares com \(\ell_1\) limitada).** Seja \(\mathcal H = \{\mathbf w \in \mathbb R^d : \|\mathbf w\|_1 \le B\}\), com a perda como antes. Suponha que \(\|\mathbf x\|_\infty \le R\) com probabilidade 1 e que \(|\phi(a, y)| \le c\) para \(a \in [-BR, BR]\). Então, para todo \(\delta \in (0, 1)\), com probabilidade de pelo menos \(1 - \delta\), todo \(\mathbf w \in \mathcal H\) satisfaz

::: formula
\[ L_{\mathcal D}(\mathbf w) \le L_S(\mathbf w) + \part{cx}{2\rho BR\sqrt{\frac{\part{log}{2\log(2d)}}{m}}} + \part{conf}{c\sqrt{\frac{2\log(2/\delta)}{m}}} \]

```python
from math import log, sqrt

rho, c, B, R = 1, 1, 1, 1
d, m, delta = 50_000, 50_000, 0.05
complexity = <<cx|2 * rho * B * R * sqrt(<<log|2 * log(2 * d)>> / m)>>
confidence = <<conf|c * sqrt(2 * log(2 / delta) / m)>>
print(round(complexity, 4), round(confidence, 4))
```

```text
0.0429 0.0121
```

- log: A dimensão, dentro de um logaritmo.
  Here: \(2 \log 100{,}000 = 23.03\).
- cx: O termo de complexidade para este orçamento.
  Here: 0,0429 para \(B = 1\).
- conf: O mesmo termo de confiança de antes.
  Here: 0,0121.
- all: **O mesmo certificado com o orçamento \(\ell_1\), o maior valor de feature e um \(\sqrt{2\log(2d)}\).**
  Here: 50.000 palavras custam um fator de 4,8.
:::

*Prova.* A prova anterior, palavra por palavra, com o lema \(\ell_1\) no lugar do euclidiano e a desigualdade de Hölder \(|\langle\mathbf w, \mathbf x\rangle| \le \|\mathbf w\|_1\|\mathbf x\|_\infty \le BR\) para a cota da perda. \(\blacksquare\)
:::

Qual orçamento ganha depende do seu e-mail. Um orçamento \(\ell_1\) exige mais dos pesos e menos das mensagens. Pegue um preditor com peso 0,5 em cada uma de \(k\) palavras-chave, de modo que \(\|\mathbf w\|_2 = 0.5\sqrt k\) e \(\|\mathbf w\|_1 = 0.5k\), e compare os dois termos de complexidade com \(d = m = 50{,}000\):

```python
import math

d, m = 50_000, 50_000
for words, k in ((25, 1), (25, 10), (400, 10), (400, 40)):
    w2, w1 = 0.5 * math.sqrt(k), 0.5 * k
    l2 = 2 * w2 * math.sqrt(words) / math.sqrt(m)
    l1 = 2 * w1 * 1 * math.sqrt(2 * math.log(2 * d) / m)
    print(words, k, round(l2, 4), round(l1, 4))
```

O programa imprime `25 1 0.0224 0.0215`, `25 10 0.0707 0.2146`, `400 10 0.2828 0.2146` e `400 40 0.5657 0.8584`. Mensagens curtas e dez palavras-chave: o orçamento euclidiano ganha por um fator de três. Mensagens de 400 palavras e dez palavras-chave: o \(\ell_1\) ganha. Quarenta palavras-chave: euclidiano de novo.

Isso encosta no preço \(\ell_1\) da [lição 25](../../25-feature-selection/3-page/3-page.html), o de minimizar \(L_S(\mathbf w) + \lambda\|\mathbf w\|_1\). Cuidado com o orçamento. O comprimento que você lê no vetor treinado, \(\|\mathbf w_\lambda\|_1\), foi escolhido depois de olhar os rótulos, então o teorema não cobre esse número como orçamento. Mas existe um que você conhece antes de chegar qualquer rótulo. O minimizador não se sai pior que \(\mathbf w = 0\), e, para uma perda que nunca é negativa e custa no máximo 1 no score 0 (a rampa e a hinge são assim), isso dá \(\lambda\|\mathbf w_\lambda\|_1 \le L_S(\mathbf 0) \le 1\). Então \(\|\mathbf w_\lambda\|_1 \le 1/\lambda\), sempre, e o teorema se aplica com \(B = 1/\lambda\), para uma perda que cumpra as condições dele. Para um certificado com o número menor, você teria que pagar por escolher esse número depois, do jeito que o comprimento aprendido é pago mais abaixo.

Medir, em vez de só botar um teto, traz mais uma surpresa. Com o programa abaixo, a classe \(\ell_1\) acompanha as moedas *menos* com 50.000 palavras do que com 50: cada palavra aparece em tão poucas mensagens que nenhuma coluna sozinha consegue se alinhar com o ruído.

::: fold A complexidade ℓ1, medida
```python
import math
import random

rng, m, draws = random.Random(5), 400, 300
for d in (50, 50_000):
    S = [rng.sample(range(d), rng.randint(5, 25))
         for _ in range(m)]
    total = 0.0
    for _ in range(draws):
        v = {}
        for x in S:
            s = rng.choice((-1, 1))
            for j in x:
                v[j] = v.get(j, 0) + s
        total += max(abs(c) for c in v.values()) / m
    bound = math.sqrt(2 * math.log(2 * d) / m)
    print(d, round(total / draws, 4), round(bound, 4))
```

O programa imprime `50 0.0638 0.1517` e `50000 0.0075 0.2399`: a cota cresce um pouco com o vocabulário, e o valor medido cai.
:::

### Quatro regras para calcular R

Tirar a média de um supremo sobre uma classe infinita parece um caso perdido. Na prática, quase nunca se faz isso do zero.

[[diagram:calculus]]

::: fold Regra 1: deslocar não soma nada, esticar multiplica
**Lema (deslocamento e escala).** Para todo \(A \subset \mathbb R^m\), número \(c \in \mathbb R\) e vetor \(\mathbf a_0 \in \mathbb R^m\),

\[ R(\{ c\,\mathbf a + \mathbf a_0 : \mathbf a \in A \}) = |c|\, R(A). \]
Tip: Esticar todas as listas por c multiplica a complexidade pelo tamanho de c, e deslocar todas juntas não muda nada.

*Prova.* Para cada \(\sigma\), \(\sum_i \sigma_i (c a_i + a_{0,i}) = c\sum_i \sigma_i a_i + \sum_i \sigma_i a_{0,i}\). A segunda soma não depende de \(\mathbf a\), então sai do supremo, e a média dela é 0. Se \(c \ge 0\), \(\sup_{\mathbf a} c\sum_i\sigma_i a_i = c\sup_{\mathbf a}\sum_i\sigma_i a_i\). Se \(c < 0\), é \(|c|\sup_{\mathbf a}\sum_i(-\sigma_i)a_i\), e \(-\sigma\) tem a mesma distribuição que \(\sigma\), então a média volta a ser \(|c|\,mR(A)\). \(\blacksquare\)

```python
from itertools import product

def rademacher(A, m):
    signs = list(product((-1, 1), repeat=m))
    best = [max(sum(s * a for s, a in zip(sig, v)) for v in A)
            for sig in signs]
    return sum(best) / (len(signs) * m)

A = [(0, 0, 1, 0, 0, 0), (0, 1, 1, 0, 1, 0), (1, 0, 0, 1, 0, 0)]
c, a0 = -3, (1, 2, 3, 4, 5, 6)
moved = [tuple(c * ai + bi for ai, bi in zip(a, a0)) for a in A]
print(round(rademacher(A, 6), 4), round(rademacher(moved, 6), 4))
```

O programa imprime `0.1823 0.5469`: multiplicar por \(-3\) e deslocar multiplica a complexidade por exatamente 3.
:::

::: fold Regra 2: misturar não soma nada
Uma **combinação convexa** de \(\mathbf a^{(1)}, \dots, \mathbf a^{(N)}\) é \(\sum_j \alpha_j \mathbf a^{(j)}\), com pesos \(\alpha_j \ge 0\) que somam 1. O **fecho convexo** de \(A\) é o conjunto de todas as combinações convexas de uma quantidade finita dos vetores dele. Fazer a média de hipóteses, como o boosting fez na [lição 10a](../../10a-adaboost/3-page/3-page.html), cai ali dentro.

**Lema (fecho convexo).** Seja \(A'\) o fecho convexo de \(A\). Então \(R(A') = R(A)\).

*Prova.* Com \(\sigma\) fixo, uma mistura pontua \(\langle \sigma, \sum_j \alpha_j \mathbf a^{(j)} \rangle = \sum_j \alpha_j \langle \sigma, \mathbf a^{(j)} \rangle\), uma média ponderada das pontuações dos membros. Uma média ponderada nunca passa da maior entrada, e pôr o peso todo no melhor membro alcança essa entrada. Então \(\sup_{\mathbf a' \in A'} \langle \sigma, \mathbf a' \rangle = \sup_{\mathbf a \in A}\langle \sigma, \mathbf a \rangle\) para todo \(\sigma\), e as médias são iguais. \(\blacksquare\)

```python
import random
from itertools import product

def rademacher(A, m):
    signs = list(product((-1, 1), repeat=m))
    best = [max(sum(s * a for s, a in zip(sig, v)) for v in A)
            for sig in signs]
    return sum(best) / (len(signs) * m)

A = [(0, 0, 1, 0, 0, 0), (0, 1, 1, 0, 1, 0), (1, 0, 0, 1, 0, 0)]
rng, hull = random.Random(2), list(A)
for _ in range(200):
    w = [rng.random() for _ in A]
    alpha = [wi / sum(w) for wi in w]
    hull.append(tuple(sum(al * a[i] for al, a in zip(alpha, A))
                      for i in range(6)))
print(round(rademacher(A, 6), 4), round(rademacher(hull, 6), 4))
```

O programa imprime `0.1823 0.1823`: 200 misturas ao acaso não mudam nada.
:::

::: fold Regra 3: o lema de Massart, ou conjuntos finitos só crescem com o logaritmo
A lição 4 cobrava \(\log N\) por \(N\) hipóteses. Dois fatos pequenos deixam isso preciso aqui.

Primeiro, para todo \(a\) real,

\[ \frac{e^{a} + e^{-a}}{2} \le e^{a^2/2}. \]
Tip: A média da exponencial sobre um sinal honesto é no máximo a exponencial de metade do quadrado.

O lado esquerdo é a média de \(e^{\sigma a}\) sobre um sinal honesto. Em \(a = 1\): \(1.543 \le 1.649\). *Prova.* Expanda os dois lados em série de potências. As potências ímpares se cancelam à esquerda, e sobra \(\sum_{n \ge 0} a^{2n}/(2n)!\), enquanto o lado direito é \(\sum_{n \ge 0} a^{2n}/(2^n n!)\). Termo a termo, o da esquerda é menor, já que \((2n)! \ge 2^n n!\): jogando fora os fatores ímpares de \((2n)!\), todos pelo menos 1, sobram os fatores pares, cujo produto é \(2^n n!\). \(\blacksquare\)

Segundo, a **desigualdade de Jensen** para o logaritmo. O logaritmo é **côncavo**: o gráfico dele se curva para baixo, o espelho das funções convexas da lição 12a. Então \(\mathbb E[\log Y] \le \log \mathbb E[Y]\) para um \(Y\) aleatório positivo. Se \(Y\) vale 1 ou 100 com a mesma chance, a média dos logs é 2,303 e o log da média é 3,922.

```python
from math import exp, log

for a in (0.5, 1, 2, 4):
    left = (exp(a) + exp(-a)) / 2
    print(a, round(left, 3), round(exp(a * a / 2), 3))
Y = (1, 100)
avg_log = sum(log(y) for y in Y) / len(Y)
print(round(avg_log, 3), round(log(sum(Y) / len(Y)), 3))
```

O programa imprime `0.5 1.128 1.133`, `1 1.543 1.649`, `2 3.762 7.389`, `4 27.308 2980.958` e depois `2.303 3.922`.

**Lema (Massart).** Seja \(A = \{\mathbf a_1, \dots, \mathbf a_N\}\) com \(N \ge 2\) vetores em \(\mathbb R^m\), de média \(\bar{\mathbf a} = \frac1N \sum_j \mathbf a_j\). Então

::: formula
\[ R(A) \le \part{spread}{\max_{\mathbf a \in A} \|\mathbf a - \bar{\mathbf a}\|} \, \frac{\part{log}{\sqrt{2\log N}}}{\part{m}{m}} \]

```python
from math import dist, log, sqrt

A = [(0, 0, 1, 0, 0, 0), (0, 1, 1, 0, 1, 0), (1, 0, 0, 1, 0, 0)]
N, m = len(A), 6
mean = [sum(a[i] for a in A) / N for i in range(m)]
spread = <<spread|max(dist(a, mean) for a in A)>>
bound = spread * <<log|sqrt(2 * log(N))>> / <<m|m>>
print(round(bound, 4))
```

```text
0.3081
```

- spread: A que distância do meio do conjunto fica o vetor mais afastado.
  Here: os nossos três vetores de perdas em volta da média deles.
- log: O preço de ter \(N\) vetores.
  Here: \(\sqrt{2 \log 3} \approx 1.48\).
- m: Por mensagem.
  Here: 6.
- all: **Um conjunto finito acompanha as moedas no máximo o espalhamento dele vezes \(\sqrt{2\log N}\), sobre \(m\).**
  Here: no máximo 0,3081, e o valor real é 0,1823.
:::

Para vetores de perdas de 0 e 1, o espalhamento é no máximo \(\sqrt m\), então \(R \le \sqrt{2\log N/m}\): mil hipóteses em 50.000 mensagens têm no máximo cerca de 0,017.

*Prova.* Pela regra do deslocamento, mova o conjunto em \(-\bar{\mathbf a}\), ou seja, suponha \(\bar{\mathbf a} = \mathbf 0\), e escreva \(M = \max_{\mathbf a}\|\mathbf a\|\) (se \(M = 0\), o conjunto é \(\{\mathbf 0\}\) e \(R = 0\)). Fixe \(\lambda > 0\) e seja \(A' = \lambda A\).

::: steps
**De um máximo para uma soma de exponenciais.** Para cada \(\sigma\), \(\max_{\mathbf a \in A'} \langle \sigma, \mathbf a\rangle \le \log \sum_{\mathbf a \in A'} e^{\langle \sigma, \mathbf a\rangle}\).

Why: o lado esquerdo é \(\log \max e^{\langle \sigma, \mathbf a\rangle}\), o maior entre números positivos é no máximo a soma deles, e \(\log\) é crescente.

**Tire a média nos sinais.**
\[ m R(A') \le \log \sum_{\mathbf a \in A'} \mathbb E_\sigma\left[ e^{\sum_i \sigma_i a_i} \right] = \log \sum_{\mathbf a \in A'} \prod_{i=1}^m \mathbb E_{\sigma_i}\left[ e^{\sigma_i a_i} \right]. \]
Tip: A média de um log é no máximo o log da média, e sinais independentes transformam essa média num produto.

Why: Jensen, e a esperança de um produto de variáveis independentes é o produto das esperanças.

**Use a desigualdade da exponencial.** Cada fator é no máximo \(e^{a_i^2/2}\), então
\[ m R(A') \le \log \sum_{\mathbf a \in A'} e^{\|\mathbf a\|^2/2} \le \log\left( N e^{\lambda^2 M^2/2} \right) = \log N + \frac{\lambda^2 M^2}{2}. \]
Tip: Cada fator vira a exponencial de meio quadrado, e são N termos, nenhum maior do que o vetor mais comprido permite.

Why: os \(N\) vetores de \(A'\) têm comprimento no máximo \(\lambda M\).

**Desfaça a escala e escolha \(\lambda\).** Pela regra da escala, \(R(A') = \lambda R(A)\), então \(R(A) \le (\log N + \lambda^2 M^2/2)/(\lambda m)\). Tome \(\lambda = \sqrt{2\log N}/M\): a cota vira \(M\sqrt{2\log N}/m\).

Why: essa escolha deixa iguais os dois termos de cima, cada um valendo \(\log N\).
:::

\(\blacksquare\)

```python
import math
import random
from itertools import product

rng, m, N = random.Random(3), 10, 20
A = [tuple(rng.randint(0, 1) for _ in range(m)) for _ in range(N)]
signs = list(product((-1, 1), repeat=m))
exact = sum(max(sum(s * a for s, a in zip(sig, v)) for v in A)
            for sig in signs) / (len(signs) * m)
mean = [sum(v[i] for v in A) / N for i in range(m)]
spread = max(math.dist(v, mean) for v in A)
bound = spread * math.sqrt(2 * math.log(N)) / m
print(round(exact, 4), round(bound, 4))
```

O programa imprime `0.2852 0.4229`: vinte vetores de 0 e 1 ao acaso, de comprimento 10, abaixo da cota.
:::

::: fold Regra 4: o lema da contração, com a prova
Uma função \(\phi: \mathbb R \to \mathbb R\) é **\(\rho\)-Lipschitz** se \(|\phi(\alpha) - \phi(\beta)| \le \rho|\alpha - \beta|\) para quaisquer \(\alpha, \beta\) ([lição 12a](../../12a-convexity/3-page/3-page.html)). A rampa tem inclinação 0 ou \(\pm 1\), então é 1-Lipschitz, e a hinge \(\max\{0, 1 - ya\}\), com \(y = \pm 1\), também.

**Lema (contração).** Para cada \(i \in [m]\), seja \(\phi_i: \mathbb R \to \mathbb R\) \(\rho\)-Lipschitz, e, para \(\mathbf a \in \mathbb R^m\), escreva \(\phi(\mathbf a) = (\phi_1(a_1), \dots, \phi_m(a_m))\). Então

\[ R(\{\phi(\mathbf a) : \mathbf a \in A\}) \le \rho\, R(A). \]
Tip: Passar cada entrada por uma função que estica no máximo ρ multiplica a complexidade por no máximo ρ.

*Prova.* Tome \(\rho = 1\) (para um \(\rho\) qualquer, aplique o resultado a \(\phi_i/\rho\) e depois a regra da escala) e suponha \(A\) limitado, para que todo supremo seja finito. Mude uma coordenada de cada vez: seja \(A_1 = \{(\phi_1(a_1), a_2, \dots, a_m) : \mathbf a \in A\}\). Se \(R(A_1) \le R(A)\), o mesmo argumento serve depois para a coordenada 2 de \(A_1\), e assim por diante, e \(R\) nunca sobe. O truque é tirar a média de uma moeda e juntar os dois casos em pares.

::: steps
**Tire a média do primeiro sinal.** Escreva \(G(\mathbf a) = \sum_{i=2}^m \sigma_i a_i\). Então
\[ m R(A_1) = \frac12\, \mathbb E_{\sigma_2, \dots, \sigma_m}\left[ \sup_{\mathbf a \in A}\big(\phi_1(a_1) + G(\mathbf a)\big) + \sup_{\mathbf a' \in A}\big(-\phi_1(a'_1) + G(\mathbf a')\big) \right]. \]
Tip: A primeira moeda, com a média feita na mão: um supremo para cara e um para coroa.

Why: \(\sigma_1\) é \(+1\) ou \(-1\), cada um com probabilidade \(1/2\).

**Dois supremos viram um supremo sobre pares.**
\[ \sup_{\mathbf a, \mathbf a' \in A}\big(\phi_1(a_1) - \phi_1(a'_1) + G(\mathbf a) + G(\mathbf a')\big). \]
Tip: Duas escolhas independentes são uma escolha de um par.

Why: as duas escolhas não dependem uma da outra.

**Lipschitz.** A expressão é no máximo \(|a_1 - a'_1| + G(\mathbf a) + G(\mathbf a')\).

Why: \(\phi_1(a_1) - \phi_1(a'_1) \le |a_1 - a'_1|\).

**Tire o módulo.** O supremo sobre os pares é o mesmo com \(a_1 - a'_1\) no lugar de \(|a_1 - a'_1|\).

Why: trocar \(\mathbf a\) com \(\mathbf a'\) não mexe em \(G(\mathbf a) + G(\mathbf a')\). Então o valor de cada par com o módulo é alcançado sem ele, no próprio par ou no par trocado, e sem o módulo nunca é maior.

**Refaça os dois primeiros passos de trás para a frente.** O supremo sobre os pares é \(\sup_{\mathbf a}(a_1 + G(\mathbf a)) + \sup_{\mathbf a'}(-a'_1 + G(\mathbf a'))\), e metade da média disso é \(m R(A)\). Então \(m R(A_1) \le m R(A)\).

Why: é o primeiro passo, lido para \(A\) em vez de \(A_1\).
:::

\(\blacksquare\)

O programa passa 30 vetores de scores ao acaso pela rampa com rótulos ao acaso, \(\phi_i(a) = \mathrm{ramp}(y_i a)\).

```python
import random
from itertools import product

rng, m = random.Random(4), 10
y = [rng.choice((-1, 1)) for _ in range(m)]
A = [tuple(rng.uniform(-2, 2) for _ in range(m))
     for _ in range(30)]
ramp = lambda s: min(1.0, max(0.0, 1.0 - s))
phiA = [tuple(ramp(yi * ai) for yi, ai in zip(y, a)) for a in A]

def rademacher(A):
    signs = list(product((-1, 1), repeat=m))
    return sum(max(sum(s * a for s, a in zip(sig, v)) for v in A)
               for sig in signs) / (len(signs) * m)

print(round(rademacher(phiA), 4), round(rademacher(A), 4))
```

O programa imprime `0.2802 0.727`: as perdas rampa acompanham as moedas menos da metade do que os scores crus acompanham.
:::

### Uma promessa da lição 15a, cumprida

A [lição 15a](../../15a-hard-svm/3-page/3-page.html) afirmou que o hard-SVM precisa de um número de rótulos que cresce com o quadrado do raio sobre a margem, e não com a dimensão. Ela não provou, mas agora dá para provar. (A letra dela para o raio era \(\rho\). Aqui \(\rho\) é a constante de Lipschitz, então o raio é \(R\), como na lição 9a.)

::: fold O hard-SVM, provado
**Teorema (hard-SVM).** Suponha que algum \(\mathbf w^\star\) tem \(y\langle\mathbf w^\star, \mathbf x\rangle \ge 1\) com probabilidade 1 sob \(\mathcal D\), e que \(\|\mathbf x\| \le R\) com probabilidade 1. Seja \(\mathbf w_S\) a solução do hard-SVM homogêneo, o \(\mathbf w\) mais curto com \(y_i\langle\mathbf w, \mathbf x_i\rangle \ge 1\) para todo \(i\). Então, com probabilidade de pelo menos \(1 - \delta\),

::: formula
\[ \part{err}{\mathbb P\left[ y \ne \mathrm{sign}(\langle\mathbf w_S, \mathbf x\rangle) \right]} \le \part{cx}{\frac{2R\|\mathbf w^\star\|}{\sqrt m}} + \part{conf}{\sqrt{\frac{2\log(2/\delta)}{m}}} \]

```python
from math import log, sqrt

R_times_norm, m, delta = 10, 10_000, 0.05
complexity = <<cx|2 * R_times_norm / sqrt(m)>>
confidence = <<conf|sqrt(2 * log(2 / delta) / m)>>
print(<<err|round(complexity + confidence, 4)>>)
```

```text
0.2272
```

- err: A chance de o hard-SVM rotular errado uma mensagem nova.
  Here: o que estamos limitando.
- cx: O dobro do raio vezes o comprimento do separador, sobre \(\sqrt m\).
  Here: \(20/100 = 0.2\).
- conf: O preço da confiança.
  Here: 0,027.
- all: **O risco verdadeiro do hard-SVM é no máximo o termo de complexidade mais um termo de confiança.**
  Here: no máximo 0,2272 com 10.000 rótulos.
:::

*Prova.* Use a perda rampa: 1-Lipschitz, com valores em \([0, 1]\), logo \(c = 1\), e pelo menos igual à perda 0-1, então o risco verdadeiro 0-1 é no máximo \(L_{\mathcal D}^{\text{rampa}}(\mathbf w_S)\). Tome \(B = \|\mathbf w^\star\|\). Com probabilidade 1, todo exemplo de treino tem \(y_i\langle\mathbf w^\star, \mathbf x_i\rangle \ge 1\), então \(\mathbf w^\star\) é viável e o vetor viável mais curto tem \(\|\mathbf w_S\| \le B\): ele está na classe. O score com sinal dele é pelo menos 1 em todo exemplo de treino, então \(L_S^{\text{rampa}}(\mathbf w_S) = 0\). O teorema de norma limitada vale para todos os \(\mathbf w\) da classe ao mesmo tempo, portanto também para \(\mathbf w_S\). \(\blacksquare\)

Se o e-mail é separável com margem \(\gamma\) por um vetor unitário \(\mathbf u\), então \(\mathbf w^\star = \mathbf u/\gamma\) tem comprimento \(1/\gamma\), e o primeiro termo é \(\sqrt{4(R/\gamma)^2/m}\): exatamente o enunciado da lição 15a.

```python
import math

def hard_svm_bound(R_times_norm, m, delta):
    complexity = 2 * R_times_norm / math.sqrt(m)
    confidence = math.sqrt(2 * math.log(2 / delta) / m)
    return complexity + confidence

for m in (1_000, 10_000, 100_000):
    print(m, round(hard_svm_bound(10, m, 0.05), 4))
```

O programa imprime `1000 0.7183`, `10000 0.2272` e `100000 0.0718`, os mesmos números que a lição 15a citou para uma razão de 10.
:::

::: fold A mesma cota com o comprimento que você obteve de fato
O comprimento de \(\mathbf w^\star\) é desconhecido. Em troca, dá para usar o comprimento do vetor que você aprendeu, gastando confiança ao longo de vários orçamentos, o truque da [lição 7a](../../07a-nonuniform-learnability/3-page/3-page.html).

**Teorema (uma cota a partir da norma aprendida).** Com as mesmas suposições, com probabilidade de pelo menos \(1 - \delta\), se \(\|\mathbf w_S\| \ge 2\),

::: formula
\[ \mathbb P\left[ y \ne \mathrm{sign}(\langle\mathbf w_S, \mathbf x\rangle) \right] \le \part{cx}{\frac{4R\|\mathbf w_S\|}{\sqrt m}} + \part{conf}{2\sqrt{\frac{\part{level}{\log\left(4\log_2\|\mathbf w_S\|/\delta\right)}}{m}}} \]

```python
from math import log, log2, sqrt

R, w_norm, m, delta = 5, 2, 50_000, 0.05
complexity = <<cx|4 * R * w_norm / sqrt(m)>>
level = <<level|log(4 * log2(w_norm) / delta)>>
confidence = <<conf|2 * sqrt(level / m)>>
print(round(complexity + confidence, 4))
```

```text
0.1976
```

- cx: O dobro do antigo termo de complexidade: o preço de não saber o orçamento de antemão.
  Here: \(40/223.6 = 0.179\).
- level: \(\log_2\) é o logaritmo na base 2, então conta quantas vezes se dobra de 1 até o comprimento aprendido.
  Here: \(\log 80 \approx 4.38\).
- conf: O termo de confiança, que só cresce como o log do log do comprimento.
  Here: 0,019.
- all: **Você paga o dobro da complexidade por escolher o orçamento depois de olhar.**
  Here: 0,1976 para um comprimento aprendido de 2.
:::

*Prova.* Para cada inteiro \(i \ge 1\), sejam \(B_i = 2^i\), \(\mathcal H_i = \{\mathbf w : \|\mathbf w\| \le B_i\}\) e \(\delta_i = \delta/(2i^2)\). O teorema de norma limitada (rampa, \(c = \rho = 1\)) dá, para cada \(i\), com probabilidade de pelo menos \(1 - \delta_i\), \(L_{\mathcal D}(\mathbf w) \le L_S(\mathbf w) + 2B_iR/\sqrt m + \sqrt{2\log(2/\delta_i)/m}\) para todo \(\mathbf w \in \mathcal H_i\). Como \(\sum_{i \ge 1} 1/i^2 = \pi^2/6\), as chances de falha somam \(\delta\pi^2/12 < \delta\), e a cota da união faz todas valerem ao mesmo tempo. Dado \(\|\mathbf w\| \ge 2\), tome \(i = \lceil\log_2\|\mathbf w\|\rceil\) (\(\lceil\cdot\rceil\) arredonda para cima). Então \(\mathbf w \in \mathcal H_i\), \(B_i < 2\|\mathbf w\|\) e \(i < \log_2\|\mathbf w\| + 1 \le 2\log_2\|\mathbf w\|\), logo \(2/\delta_i = (2i)^2/\delta \le (4\log_2\|\mathbf w\|)^2/\delta\). Daí \(2\log(2/\delta_i) \le 4\log(4\log_2\|\mathbf w\|) + 2\log(1/\delta) \le 4\log(4\log_2\|\mathbf w\|/\delta)\), e a raiz disso sobre \(m\) é o segundo termo. Aplique isso a \(\mathbf w_S\), cujo risco rampa de treino é 0. \(\blacksquare\)

```python
import math

def norm_bound(R, w_norm, m, delta):
    complexity = 4 * R * w_norm / math.sqrt(m)
    level = math.log(4 * math.log2(w_norm) / delta)
    return complexity + 2 * math.sqrt(level / m)

for w_norm in (2, 4, 8):
    print(w_norm, round(norm_bound(5, w_norm, 50_000, 0.05), 4))
```

O programa imprime `2 0.1976`, `4 0.3779` e `8 0.7365`: um separador curto ganha uma promessa útil, um comprido não.
:::

Repare que nenhuma dessas cotas menciona a dimensão de \(\mathbf w\). É por isso que a [lição 16](../../16-kernel-methods/3-page/3-page.html) podia rodar o SVM com um bilhão de coordenadas, ou com infinitas (um espaço de Hilbert), e ainda esperar que ele generalizasse.

### Medindo R no código

Em 50.000 mensagens, ninguém enumera \(2^{50{,}000}\) sorteios, mas em médias a amostragem aleatória é boa: sorteie \(T\) vetores de sinais, ache o melhor ajuste para cada um e tire a média.

::: fold Pseudocódigo, custo, quantos sorteios e um desafio mão na massa
```
EstimateRademacher(S, best_fit, T):
  total ← 0
  for t = 1..T:
    sorteie σ_1, ..., σ_m, sinais honestos independentes
    total ← total + best_fit(S, σ)
  return total / (T · m)

best_fit para um conjunto finito A:  max de Σ_i σ_i a_i sobre a em A
best_fit para a bola l2 de raio B:  B · ‖Σ_i σ_i x_i‖_2
best_fit para a bola l1 de raio B:  B · ‖Σ_i σ_i x_i‖_∞
```

**Custo.** Para um conjunto finito de \(N\) vetores de comprimento \(m\), cada sorteio custa \(O(Nm)\), então o tempo é \(O(TNm)\) e o espaço extra é \(O(m)\). Para as duas bolas com mensagens esparsas de no máximo \(s\) palavras, montar \(\sum_i\sigma_i\mathbf x_i\) numa tabela hash custa \(O(ms)\) por sorteio, ou seja, tempo \(O(Tms)\) e espaço \(O(\min(d, ms))\), seja qual for o vocabulário. A enumeração exata custa \(O(2^m Nm)\), tranquila para \(m = 10\) e sem esperança acima de uns 25, mais ou menos.

**Quantos sorteios?** O \(\frac1m\mathrm{best\_fit}\) de cada sorteio fica num intervalo de comprimento conhecido (para a bola \(\ell_2\), \([0, BR]\)), e os sorteios são independentes, então a desigualdade de Hoeffding diz que tamanho \(T\) precisa ter para uma dada precisão, e esse erro tem que ser somado. Uma complexidade medida entra na parte 2 da cota geral (a do \(3c\)), e não na fórmula \(BR/\sqrt m\), e a chance de a própria estimativa errar também sai do \(\delta\). Com a contração, você nunca precisa da classe das perdas em si: estime a classe linear e multiplique por \(\rho\).

```python
import random

A = [(0, 0, 1, 0, 0, 0), (0, 1, 1, 0, 1, 0), (1, 0, 0, 1, 0, 0)]
S = [[0, 1, 2], [1, 3], [2, 4, 5, 6], [0, 6], [7]]

def rademacher_exact(A): ...
def rademacher_mc(A, T, rng): ...
def l2_ball_mc(S, B, T, rng): ...
def massart_bound(A): ...
def certificate(ramp, B, R, m, delta): ...

if __name__ == "__main__":
    assert abs(rademacher_exact(A) - 0.1823) < 1e-4
    est = rademacher_mc(A, 20_000, random.Random(0))
    assert abs(est - 0.1823) < 0.01
    assert rademacher_exact(A) <= massart_bound(A)
    r = l2_ball_mc(S, 2.0, 20_000, random.Random(1))
    assert r <= 2.0 * 2.0 / len(S) ** 0.5
    c = certificate(0.035, 2, 5, 50_000, 0.05 / 8)
    assert abs(c - 0.1396) < 1e-4
```

1. Implemente as cinco funções. `A` é uma lista de tuplas de mesmo comprimento; `S` é uma lista de mensagens, cada uma a lista dos índices das palavras presentes; `certificate` devolve o risco rampa de treino mais \(2BR/\sqrt m\) mais \(\sqrt{2\log(2/\delta)/m}\).
2. Reproduza o 0,1823 dos três vetores de perdas e compare a estimativa aleatória com ele para \(T = 100, 1{,}000, 10{,}000\).
3. Reproduza o experimento da bola euclidiana: 400 mensagens de 5 a 25 palavras, vocabulários de 50 e 50.000.
4. Use a desigualdade de Hoeffding para escolher \(T\) de modo que a estimativa de \(R(\mathcal H_2\circ S)\) fique a no máximo 0,005 do valor real com probabilidade 0,99, quando \(B = 1\) e \(R = 5\).
:::

::: fold Resposta da pergunta 4
Cada sorteio fica em \([0, 5]\). Hoeffding pede \(T \ge (b-a)^2\log(2/\delta)/(2\varepsilon^2) = 25 \log 200/(2 \cdot 0.005^2)\), então \(T = 2{,}649{,}159\) sorteios dão conta. É um número muito cauteloso: os sorteios de um passeio aleatório longo se amontoam muito mais do que o intervalo deles sugere.
:::

### Onde o pessoal escorrega

::: questions
**A complexidade de Rademacher é uma propriedade da classe?** Da classe *numa sequência de treino*, e do que são as listas dela. Lidos como vereditos de sim ou não, os semiespaços sobre 50.000 palavras conseguem acompanhar qualquer sorteio nas 400 mensagens curtas da lição. Ponha um teto no comprimento de \(\mathbf w\) e olhe os scores, e eles só acompanham as moedas de leve.

**Então como uma classe que acompanha qualquer moeda consegue uma promessa útil?** A promessa não é sobre os vereditos pelados. Ela cobre só os vetores de pesos de comprimento até \(B\), e cobra de cada um a perda rampa. Um vetor curto só consegue acertar o sinal de 400 rótulos de moeda com scores perto de 0, e a rampa cobra quase um erro inteiro por eles. Para acompanhar as moedas com scores de 1, ele precisaria de um comprimento de cerca de 6 (se as mensagens não tivessem palavras em comum). O certificado continua cobrindo os vereditos de todo \(\mathbf w\) dentro do orçamento, já que o risco rampa nunca fica abaixo do risco 0-1. Ele só dá uma promessa fraca para os que acertam por um fio.

**Um risco de treino pequeno não dá um bom certificado?** O certificado é uma soma. No cardápio de oito, o \(B = 4\) com o orçamento euclidiano tem um risco rampa de treino de só 0,008, mas o termo de complexidade dele é 0,179 e o certificado, 0,2021.

**Posso escolher a classe depois de olhar e ficar com o \(\delta\) inteiro?** O teorema vale para uma classe fixada de antemão. Escolher entre oito exige as oito cotas ao mesmo tempo, daí o \(\delta/8\).

**A bola \(\ell_1\) é sempre a certa para preditores esparsos?** O termo dela troca \(\|\mathbf x\|_2\) por \(\|\mathbf x\|_\infty\sqrt{2\log(2d)}\). Em mensagens curtas, o orçamento euclidiano pode ganhar até para um preditor bem esparso.
:::

::: fold Os oito certificados do filtro principal, em código (entrega o laboratório)
```python
import math

m, delta, d, R2, Rinf = 50_000, 0.05, 50_000, 5, 1
menu = {("l2", 1): 0.25, ("l2", 2): 0.035, ("l2", 4): 0.008,
        ("l2", 8): 0.004, ("l1", 1): 0.40, ("l1", 2): 0.12,
        ("l1", 4): 0.03, ("l1", 8): 0.01}
conf = math.sqrt(2 * math.log(2 * len(menu) / delta) / m)
for (norm, B), ramp in menu.items():
    if norm == "l2":
        cx = 2 * B * R2 / math.sqrt(m)
    else:
        cx = 2 * B * Rinf * math.sqrt(2 * math.log(2 * d) / m)
    print(norm, B, round(ramp + cx + conf, 4))
```

O programa imprime `l2 1 0.3099`, `l2 2 0.1396`, `l2 4 0.2021`, `l2 8 0.377`, `l1 1 0.4581`, `l1 2 0.221`, `l1 4 0.2169` e `l1 8 0.3685`.
:::

### Teste o que ficou

Escreva as respostas, com o raciocínio, antes de abrir.

1. Duas classes extremas em \(m\) mensagens distintas, com a perda 0-1. (a) Uma única hipótese: quanto vale \(R(\ell\circ\mathcal H\circ S)\), e o que a parte 1 da cota geral dá? Compare com a desigualdade de Hoeffding para uma hipótese, da lição 4. (b) Todas as rotulações das \(m\) mensagens: quanto vale \(R(\ell\circ\mathcal H\circ S)\), e o que a parte 1 dá com \(m = 1{,}000\), \(\delta = 0.05\)? Por que era de esperar?

::: fold Resposta da pergunta 1
(a) \(R = 0\). A parte 1 dá \(L_{\mathcal D}(h) - L_S(h) \le \sqrt{2\log(2/\delta)/m}\), com \(c = 1\). É o dobro do \(\sqrt{\log(2/\delta)/(2m)}\) de Hoeffding: o teorema só supõe \(|\ell| \le c\), um intervalo de largura \(2c\), enquanto a perda 0-1 tem largura 1.

(b) Todo vetor de perdas de 0 e 1 aparece, então \(R = 1/2\), e a parte 1 dá \(1 + \sqrt{2\log 40/1000} \approx 1.086\), o que não diz nada. E é assim que tem que ser: pelo argumento No-Free-Lunch da lição 5, uma classe dessas não pode ser aprendida com \(m\) exemplos.
:::

2. Na prova do lema da contração, o módulo \(|a_1 - a'_1|\) é retirado. Explique por que o supremo não muda e por que o argumento precisa que \(\mathbf a\) e \(\mathbf a'\) percorram o *mesmo* conjunto com os *mesmos* sinais \(\sigma_2, \dots, \sigma_m\).

::: fold Resposta da pergunta 2
Para cada par, \(|a_1 - a'_1| + G(\mathbf a) + G(\mathbf a')\) é igual à expressão sem as barras em \((\mathbf a, \mathbf a')\) ou em \((\mathbf a', \mathbf a)\), e essa expressão nunca é maior. Então os supremos coincidem. O par trocado tem que ser permitido (os dois do mesmo \(A\)), e o resto não pode mudar com a troca (\(G(\mathbf a) + G(\mathbf a')\) usa os mesmos sinais nos dois). Note que em nenhum lugar se supõe que \(\phi_1\) é crescente.
:::

3. Uma classe euclidiana fixada de antemão, sem cardápio: \(R = 5\), \(B = 2\), \(\delta = 0.05\), e suponha que o risco rampa de treino dá 0,035. Qual é o menor número de rótulos com que o teorema de norma limitada certifica um risco verdadeiro 0-1 de no máximo 0,10?

::: fold Resposta da pergunta 3
\(0.035 + 20/\sqrt m + \sqrt{2\log 40/m} \le 0.10\), então \((20 + 2.7162)/\sqrt m \le 0.065\). O menor é \(m = 122{,}137\).
:::

### Problemas

1. **Limiares com Massart.** Para limiares numa reta de scores com a perda 0-1, mostre que em quaisquer \(m\) mensagens há no máximo \(m + 1\) vetores de perdas distintos, e use o lema de Massart para mostrar que \(R(\ell\circ\mathcal H\circ S) \le \sqrt{2\log(m + 1)/m}\). Calcule esse valor em \(m = 1{,}000\).

::: fold Dica do problema 1
Ponha os scores em ordem. O vetor de perdas muda enquanto o limiar anda entre dois vizinhos?
:::

::: fold Solução do problema 1
Entre dois scores vizinhos, todo limiar rotula as mensagens do mesmo jeito, então há no máximo \(m + 1\) vetores de perdas, um por vão, contando as duas pontas. As entradas estão em \([0, 1]\), e as entradas da média deles também, então \(\|\mathbf a - \bar{\mathbf a}\| \le \sqrt m\). Massart com \(N = m + 1\) dá \(\sqrt{2\log(m+1)/m}\), cerca de 0,1175 em \(m = 1{,}000\).
:::

2. **Confiança de um lado só.** A parte 1 da cota geral tem \(\log(2/\delta)\) porque usa a forma bilateral de McDiarmid. Mostre que ela vale com \(\log(1/\delta)\).

::: fold Dica do problema 2
Qual direção do desvio a parte 1 usa de fato?
:::

::: fold Solução do problema 2
Só faz mal \(\mathrm{Rep} - \mathbb E[\mathrm{Rep}]\) ser grande. A desigualdade de um lado só, com constante \(2c/m\), é \(e^{-2t^2/(m (2c/m)^2)} = \delta\), então \(t = c\sqrt{2\log(1/\delta)/m}\).
:::

3. **A cota euclidiana é justa.** Seja \(\mathbf x_i = \mathbf e_i\), o \(i\)-ésimo vetor da base canônica de \(\mathbb R^m\). Calcule \(R(\mathcal H_2\circ S)\) exatamente e compare com o lema.

::: fold Dica do problema 3
Escreva \(\sum_i\sigma_i\mathbf e_i\) por extenso. Que comprimento ele tem, para cada \(\sigma\)?
:::

::: fold Solução do problema 3
O comprimento é \(\sqrt m\) para todo \(\sigma\), então \(R = \sqrt m/m = 1/\sqrt m\), exatamente \(\max_i\|\mathbf x_i\|/\sqrt m\). Em geral, não dá para melhorar o lema.
:::
