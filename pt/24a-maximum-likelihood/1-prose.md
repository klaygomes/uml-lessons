# Modelos generativos e máxima verossimilhança

## Nunca diga nunca

Alguém encaminha uma mensagem para você com uma linha em cima: “Sério?” A mensagem diz “free” e “click” e, lá no fim, fala de uma reunião que não existe. O seu filtro novo olhou para ela e informou a chance de ser spam: **0%**.

Não é 2%. Não é “deve estar tudo bem”. É zero. O filtro tem certeza.

O filtro é novo, e é da Ines. Ela trabalha na equipe de estatística e cansou do seu jeito de fazer as coisas. Você passou o curso inteiro desenhando fronteiras: um semiespaço, uma árvore, uma margem, a mensagem vizinha. “Pare de desenhar fronteiras”, ela diz. “Spam é escrito por gente que quer alguma coisa de você. Mensagem ok é escrita por colegas que querem almoçar. Aprenda como cada tipo é escrito, palavra por palavra. Quando chegar uma mensagem, pergunte qual dos dois autores mais provavelmente a produziu.”

::: talk
**Ines:** As suas regras sabem onde fica a linha. Não sabem dizer nada sobre a cara de um spam.

**Semiespaço:** Nem precisam. Me pedem um rótulo, e eu dou um rótulo.

**Ines:** Me peça um rótulo, que eu também dou. Pergunte de que palavras o spam gosta, e isso eu também respondo.

**Semiespaço:** Você está prometendo descrever todo o e-mail do mundo para responder sim ou não. É o trabalho mais difícil.

**Ines:** É. Para fazer isso eu preciso supor como uma mensagem é.

**Semiespaço:** E se supuser errado?

**Ines:** Aí eu erro de um jeito muito organizado.
:::

Os dois têm razão em alguma coisa, e cada jeito tem nome. Todos os filtros do curso até aqui eram **discriminativos**: procuram uma hipótese que rotule bem e nunca perguntam qual é a chance de uma mensagem chegar. Foi por isso que a lição 3 pôde prometer coisas para toda distribuição \(\mathcal D\), sem premissa nenhuma sobre o formato dela: aquelas promessas **valiam para qualquer distribuição**.

O filtro da Ines é **generativo**. Ele supõe que \(\mathcal D\) tem um formato determinado, fixado por um punhado de números chamados **parâmetros**, e aprende esses números com a sequência de treino. (Nos artigos isso é um **modelo paramétrico**, e estimar os parâmetros é **estimação paramétrica de densidade**.)

[[diagram:generative]]

Por que supor mais do que o necessário? Existe um velho alerta contra isso, em geral atribuído a Vladimir Vapnik: não resolva um problema mais difícil no caminho para um mais fácil. Mesmo assim, uma distribuição aprendida traz vantagens. Acerte a distribuição, e você pode prever com o preditor ótimo de Bayes da lição 3, que dá a cada mensagem o rótulo mais provável e não tem como ser batido no risco verdadeiro. Às vezes, estimar uns poucos parâmetros sai muito mais barato que procurar uma boa fronteira. E você ganha um modelo que dá para ler e para fazer perguntas novas depois.

Então a ideia é boa. Por que o filtro diz que aquela mensagem não tem como ser spam?

## Faça a conta na mão

Vamos encolher a sala de correio até dar para rodar o filtro da Ines com um lápis. O dicionário tem sete palavras, e uma mensagem é só quais delas ela contém. Os seus usuários rotularam oito mensagens, quatro de cada tipo.

| mensagem | palavras | rótulo |
|---|---|---|
| 1 | free, prize, click | spam |
| 2 | free, click | spam |
| 3 | prize, click | spam |
| 4 | free, prize | spam |
| 5 | meeting, lunch | ok |
| 6 | invoice, meeting | ok |
| 7 | lunch, click | ok |
| 8 | free, lunch, meeting | ok |

As sete palavras do dicionário são free, prize, click, invoice, meeting, lunch e winner. Procure “winner” na tabela. Quem manda spam adora essa palavra, e os seus usuários não rotularam uma única mensagem que tenha ela.

A Ines quer um número por palavra e por tipo: com que frequência uma mensagem daquele tipo contém esta palavra?

::: pencil
Conte para as três palavras da reclamação. Em que fração das mensagens de spam aparece “free”? E “click”? E “meeting”? E em que fração das mensagens ok?

:::: answer Confira
Aqui vão essas três, com as outras quatro contadas também.

| palavra | fração no spam | fração nas ok |
|---|---|---|
| free | 3/4 | 1/4 |
| prize | 3/4 | 0 |
| click | 3/4 | 1/4 |
| invoice | 0 | 1/4 |
| meeting | 0 | 3/4 |
| lunch | 0 | 3/4 |
| winner | 0 | 0 |
::::
:::

Agora a receita dela para dar uma nota a uma mensagem. Imagine que quem escreve spam tem uma moeda viciada para cada palavra do dicionário. Deu cara, a palavra entra. Deu coroa, fica de fora. A moeda de “free” dá cara 3 vezes em 4, porque foi isso que a pilha de spam fez. Quem escreve mensagem ok tem as suas próprias sete moedas.

Então a chance de um autor produzir exatamente a sua mensagem são sete fatores multiplicados. Para uma palavra que **está** na mensagem, pegue a fração. Para uma palavra que **não está**, pegue um menos a fração, que é a chance de a moeda ter deixado a palavra de fora.

::: guess
Dê a nota de “free, click, meeting” pelo autor de spam. A mensagem tem duas palavras que o spam adora e uma que o spam nunca usou. Quanto dá o lado do spam?

- Muito, duas palavras boas ganham de uma ruim: É assim que você pesaria indícios. A multiplicação não pesa desse jeito.
- Pouco, mas alguma coisa: É uma coisa sensata de querer. Veja o que a moeda de “meeting” diz de verdade.
+ Exatamente zero: Isso. Uma das moedas não tem cara nenhuma.

---

A moeda de “meeting” do autor de spam nunca dá cara, porque nenhuma das quatro mensagens dele tinha a palavra. Um fator 0, e os outros seis não importam.
:::

[[diagram:scorecard]]

Para transformar os dois produtos num veredito, a Ines precisa também da fração de spam em todo o e-mail, antes de ler qualquer palavra. Os seus usuários rotularam quatro de cada, então ela pega a metade. Aí a chance de spam é o lado do spam dividido pelos dois lados juntos. Aqui, é 0 dividido por uma coisa positiva. Zero, exatamente como foi informado.

::: /guess

::: guess
Mais um relato de bug. “winner, click” nem chegou a ser classificada. O que o filtro fez com ela?

- Classificou como spam, graças a “click”: “click” bem que queria isso, mas a palavra nem chega a opinar.
- Disse meio a meio, já que ninguém conhece “winner”: Seria justo dizer isso. A conta não diz.
+ Quebrou: Isso. Nenhuma das duas moedas de “winner” dá cara, então os dois lados são 0, e 0 dividido por 0 não é número nenhum.

---

“winner” não aparece em nenhuma das pilhas. Lado do spam 0, lado ok 0, e o Python levanta um erro de divisão enquanto a mensagem fica no limbo.
:::

São os dois bugs, reproduzidos com oito mensagens. Repare que a aritmética está certa e as contagens são honestas. O que quebrou foi o passo das contagens para as probabilidades. Quatro mensagens de spam sem “meeting” são um indício fraco de que o spam raramente diz isso. O filtro da Ines transformou as quatro na prova de que o spam **não pode** dizer isso, e num produto o “não pode” passa por cima de todo o resto.

::: /guess

## A receita, por escrito

Você já fez na mão, então os símbolos só escrevem o que você já fez. O rótulo 1 é spam, e 0 é ok. Uma mensagem \(x\) tem uma feature de sim ou não \(x_j\) por palavra, em que \(j\) numera as \(d\) palavras, e \(\theta_{j,y}\) (teta) é o parâmetro: a chance de uma mensagem do tipo \(y\) conter a palavra \(j\). A estimativa que a Ines tira dos dados usa chapéu, \(\hat\theta_{j,y}\).

::: formula
\[ \part{prob}{\mathbb P[x \mid y]} = \part{prod}{\prod_{j=1}^{d}} \part{in}{\theta_{j,y}^{\,x_j}} \, \part{out}{(1 - \theta_{j,y})^{1 - x_j}}. \]

```python
W = ["free", "prize", "click", "invoice",
     "meeting", "lunch", "winner"]
junk = [3/4, 3/4, 3/4, 0, 0, 0, 0]
x = [1 if w in ("free", "click") else 0 for w in W]
<<prob|p>> = 1
<<prod|for th, xj in zip(junk, x):>>
    <<in|p *= th ** xj>>
    <<out|p *= (1 - th) ** (1 - xj)>>
print("free, click, under the junk writer:", p)
```

```text
free, click, under the junk writer: 0.140625
```

- in: Se a palavra está na mensagem, \(x_j = 1\) e este fator é \(\theta_{j,y}\). Se não está, o expoente é 0 e o fator é 1, então ele some da conta.
  Here: “free” e “click” estão, e cada uma dá \(3/4\).
- out: O outro caso. Se a palavra falta, \(1 - x_j = 1\) e o fator é \(1 - \theta_{j,y}\), a chance de a moeda ter deixado a palavra de fora.
  Here: “prize” falta e dá \(1/4\). As quatro palavras com fração 0 também faltam, e cada uma dá 1.
- prod: O pi grande \(\prod\) quer dizer “multiplique estes, para \(j\) de 1 até \(d\)”. A gente pode multiplicar porque as moedas da Ines são jogadas de forma independente.
  Here: sete voltas do loop.
- prob: Leia \(\mathbb P[x \mid y]\) como “a probabilidade de \(x\) dado \(y\)”: a chance de escrever exatamente esta mensagem, se o autor é do tipo \(y\).
  Here: \(\tfrac34 \cdot \tfrac14 \cdot \tfrac34 = 9/64 \approx 0.1406\) para “free, click” como spam.
- all: Um fator por palavra do dicionário, dizendo qual era a chance de ela entrar, ou ficar de fora, como a mensagem diz.
  Here: 0,140625 para “free, click”.
:::

Passar de “qual a chance desta mensagem em cada tipo” para “qual a chance de cada tipo, dada esta mensagem” é o trabalho da **regra de Bayes**.

::: formula
\[ \part{post}{\mathbb P[y = 1 \mid x]} = \frac{\part{top}{\mathbb P[y = 1]\, \mathbb P[x \mid y = 1]}}{\part{total}{\begin{gathered}\mathbb P[y = 1]\, \mathbb P[x \mid y = 1] \\ {} + \mathbb P[y = 0]\, \mathbb P[x \mid y = 0]\end{gathered}}}. \]

```python
def verdict(p_junk, p_keep, junk_share=0.5):
    <<top|top = junk_share * p_junk>>
    <<total|total = top + (1 - junk_share) * p_keep>>
    <<post|return round(top / total, 2)>>

print("free, click:", verdict(9/64, 3/1024))
print("free, click, meeting:", verdict(0, 9/1024))
try:
    print("winner, click:", verdict(0, 0))
except ZeroDivisionError:
    print("winner, click: crash")
```

```text
free, click: 0.98
free, click, meeting: 0.0
winner, click: crash
```

- top: A fração de spam em todo o e-mail vezes a chance de o spam escrever esta mensagem. É a chance de uma mensagem ao acaso ser spam **e** ter o texto de \(x\).
  Here: \(0.5 \cdot 9/64 \approx 0.0703\) para “free, click”.
- total: O mesmo para ok, somado. Juntos, são todos os jeitos de \(x\) ter aparecido.
  Here: \(0.0703 + 0.0015\).
- post: A fatia do caminho do spam entre todos os caminhos.
  Here: \(0.0703 / 0.0718 \approx 0.98\).
- all: A chance de a mensagem ser spam, dado que o texto é exatamente \(x\).
  Here: 0,98 para “free, click”, uma resposta sensata. Depois 0,0 e uma quebra, os dois relatos de bug.
:::

Leia essas três linhas de novo. **Uma palavra a mais, “meeting”, levou a mesma mensagem de 98% de spam para 0%.**

Para que passar por autores e moedas? Você podia tentar aprender \(\mathbb P[y = 1 \mid x]\) direto, um número por mensagem possível. Com \(d\) palavras de sim ou não, existem \(2^d\) delas: 128 para sete palavras e cerca de \(1.6 \times 10^{60}\) para duzentas. A maioria nunca ia aparecer em sequência de treino nenhuma.

As moedas da Ines cortam isso com uma premissa atrevida: **dado o rótulo, as palavras são independentes.** Sabendo que uma mensagem é spam, achar “free” nela não diz nada a mais sobre “click”. Essa é a premissa do **naive Bayes**, ingênuo (*naive*) porque em geral ela é falsa. O que sobra para aprender é um número por palavra e tipo, mais a fração de spam: \(2d + 1\) números, ou 401 para duzentas palavras.

[[diagram:naive-bayes]]

O filtro que usa as frações exatamente como foram contadas, como a Ines fez, é o **classificador naive Bayes** clássico. É esse que acabou de quebrar.

::: fold O classificador em uma linha, como os artigos escrevem
O preditor ótimo de Bayes escolhe o rótulo mais provável dada a mensagem, \(h_{\mathrm{Bayes}}(x) = \operatorname*{argmax}_{y} \mathbb P[Y = y \mid X = x]\), em que \(X\) e \(Y\) são a mensagem e o rótulo aleatórios. Na regra de Bayes, os dois rótulos têm o mesmo denominador, que por isso não muda o vencedor. Jogue o denominador fora e ponha a premissa do naive Bayes.

::: formula
\[ \part{h}{h_{\mathrm{Bayes}}(x)} = \part{pick}{\operatorname*{argmax}_{y \in \{0,1\}}}\, \part{share}{\mathbb P[Y = y]} \part{prod}{\prod_{j=1}^{d}\mathbb P[X_j = x_j \mid Y = y]}. \]

```python
import math
junk = [3/4, 3/4, 3/4, 0, 0, 0, 0]
keep = [1/4, 0, 1/4, 1/4, 3/4, 3/4, 0]
x = [1, 0, 1, 0, 0, 0, 0]          # free, click
def score(th):
    return <<share|0.5>> * <<prod|math.prod(
        t if xj else 1 - t for t, xj in zip(th, x))>>
<<h|label>> = <<pick|max((0, 1), key=lambda y:
    score(junk if y else keep))>>
print(label)
```

```text
1
```

- prod: \(X_j\) é a feature aleatória de sim ou não da palavra \(j\). É exatamente a premissa que permite escrever a probabilidade da mensagem inteira como este produto.
  Here: \(9/64\) para spam, \(3/1024\) para ok.
- share: O quanto o rótulo é comum antes de você ler qualquer palavra.
  Here: metade para cada.
- pick: \(\operatorname*{argmax}\) devolve o rótulo que deixa a expressão maior, e não o maior valor.
  Here: o 0,0703 do spam ganha do 0,0015 do ok.
- h: O rótulo previsto.
  Here: 1, spam.
- all: Escolha o rótulo em que a fração vezes o produto das probabilidades das palavras é maior.
  Here: `1`.
:::
:::

## Duzentas palavras

Oito mensagens é um brinquedo. Com cem mensagens rotuladas de cada tipo, uma palavra que nunca apareceu só pode ser um caso raríssimo, certo?

Esta sala de correio tem 200 palavras. Cada uma tem a sua frequência verdadeira no spam e nas mensagens ok e, como na língua de verdade, muitas são raras.

[[lab]]

No lote do laboratório, com 100 mensagens rotuladas de cada tipo, mais de um quarto das mensagens novas quebra o filtro, e quase metade recebe como resposta exatamente 0 ou exatamente 1. Cada palavra rara é uma armadilha. Mais rótulos ajudam, devagar. Você mexeu no controle? Então apareceu um segundo botão, e fingir um pouquinho acaba com todas as quebras de uma vez. Isso devia deixar você com a pulga atrás da orelha. Por que inventar dados consertaria alguma coisa, e quanto você deve inventar? Primeiro a gente precisa saber o que a Ines estava calculando quando contava. Isso tem nome.

## O mundo em que os seus dados são mais prováveis

Esqueça o filtro e olhe uma palavra numa pilha: “prize” nas quatro mensagens de spam. A mensagem 1 tem, a mensagem 2 não, as mensagens 3 e 4 têm. Escreva isso como 1, 0, 1, 1.

Agora um jogo. Suponha que uma mensagem de spam contenha “prize” com probabilidade \(\theta\). Qual seria a chance de você ver exatamente 1, 0, 1, 1? As mensagens são independentes, então é \(\theta\) para a primeira, vezes \(1 - \theta\) para a segunda, vezes \(\theta\) mais duas vezes.

| \(\theta\) | chance de 1, 0, 1, 1 |
|---|---|
| 0,25 | 0,0117 |
| 0,50 | 0,0625 |
| 0,75 | 0,1055 |
| 0,90 | 0,0729 |

Num mundo em que “prize” aparece num quarto do spam, você quase nunca veria três acertos em quatro. Num mundo em que aparece em três quartos, é onde isso mais acontece. **Escolha o parâmetro com o qual o que você viu era mais provável.** O princípio é só esse, e \(3/4\) é exatamente o que a Ines anotou.

Aqui está o mesmo jogo desenhado para todo \(\theta\) de uma vez. Na vertical vai o logaritmo da chance, que tem o pico no mesmo lugar (já, já o porquê do logaritmo).

[[diagram:likelihood]]

Agora o mesmo jogo em símbolos. Uma observação \(x\) é 0 ou 1, e \(P_\theta[x]\) é a probabilidade dela quando o parâmetro é \(\theta\), um número qualquer de 0 a 1: \(P_\theta[x] = \theta^x (1 - \theta)^{1 - x}\), que é \(\theta\) para um 1 e \(1 - \theta\) para um 0. Essa é a **distribuição de Bernoulli**. A sequência de treino \(S = (x_1, \dots, x_m)\) são \(m\) observações dessas, i.i.d. como na lição 1.

**Definição (verossimilhança).** A **verossimilhança** de \(\theta\) é \(P_\theta[S]\), a probabilidade da sequência de treino inteira, lida como função de \(\theta\) com os dados parados. Os exemplos são independentes, então é um fator por exemplo, \(P_\theta[S] = \prod_{i=1}^{m} P_\theta[x_i]\).

Mil fatores de um meio ainda dão um número que o seu computador consegue guardar. Dois mil deles arredondam para 0. Por isso a gente tira logaritmos (naturais, a lição toda), que transformam o produto numa soma. O logaritmo sempre sobe quando a entrada sobe, então o melhor \(\theta\) não sai do lugar. O logaritmo da verossimilhança é a **log-verossimilhança** \(L(S; \theta)\).

::: formula
\[ \begin{aligned} \part{lik}{P_\theta[S]} &= \part{grouped}{\theta^{k} (1 - \theta)^{m - k}} \\ \part{ll}{L(S; \theta)} &= \part{ones}{k \log \theta} + \part{zeros}{(m - k) \log(1 - \theta)} \end{aligned} \]

```python
import math
S = [1, 0, 1, 1]
th = 0.75
k, m = sum(S), len(S)
<<lik|p>> = <<grouped|th**k * (1 - th)**(m - k)>>
<<ones|a = k * math.log(th)>>
<<zeros|b = (m - k) * math.log(1 - th)>>
print(round(p, 4), <<ll|round(a + b, 3)>>, round(math.log(p), 3))
print(0.5**1000 > 0, 0.5**2000)
```

```text
0.1055 -2.249 -2.249
True 0.0
```

- grouped: \(k\) é o número de 1s. Junte os fatores iguais: \(\theta\) aparece \(k\) vezes e \(1 - \theta\), as outras \(m - k\).
  Here: \(k = 3\), \(m = 4\).
- lik: A verossimilhança de \(\theta\).
  Here: \(0.1055\), a terceira linha da tabela.
- ones: O \(\log\) de \(\theta^k\) é \(k \log \theta\).
  Here: \(3 \log 0.75 = -0.863\).
- zeros: O mesmo para os \(m - k\) zeros.
  Here: \(\log 0.25 = -1.386\).
- ll: \(L(S; \theta)\): os dados antes do ponto e vírgula, o parâmetro depois. Ela não tem índice, ao contrário dos riscos \(L_S\) e \(L_{\mathcal D}\). Probabilidades são no máximo 1, então aqui ela nunca é positiva.
  Here: \(-2.249\), o pico da figura.
- all: \(\theta\) uma vez por 1 e \(1 - \theta\) uma vez por 0, multiplicados, ou os logaritmos somados.
  Here: `0.1055 -2.249 -2.249`.
:::

**Definição (estimador de máxima verossimilhança).** O **estimador de máxima verossimilhança** (MLE) é um parâmetro que maximiza a log-verossimilhança, \(\hat\theta \in \operatorname*{argmax}_{\theta} L(S; \theta)\). O argmax é onde o máximo acontece, e o \(\in\) deixa espaço para empates.

**Proposição (o MLE de Bernoulli é a média).** Com \(k\) 1s entre \(m\) observações, \(\hat\theta = k/m\).

Ou seja, contar **é** máxima verossimilhança. O motivo cabe em duas frases. Subir \(\theta\) agrada os 1s e incomoda os 0s, e os dois puxões se equilibram exatamente em \(\theta = k/m\). Se não há um único um, nada puxa para cima, então \(\theta\) escorrega até 0.

::: fold A prova completa, com os casos de borda
*Prova.* O truque é acompanhar a inclinação de \(L\).

::: steps
**As pontas.** Tome \(0 < k < m\). Então \(L(S; \theta)\) é finita para \(0 < \theta < 1\) e cai para \(-\infty\) nas duas pontas, porque \(\log \theta \to -\infty\) quando \(\theta \to 0\) e \(\log(1 - \theta) \to -\infty\) quando \(\theta \to 1\), cada um multiplicado por uma contagem positiva. Logo o máximo está no miolo, onde a derivada é 0.

Why: uma curva derivável que mergulha nas duas pontas tem o pico no meio.

**A inclinação.** A derivada de \(\log \theta\) é \(1/\theta\), e a de \(\log(1 - \theta)\) é \(-1/(1 - \theta)\), então \(\frac{d}{d\theta} L(S; \theta) = \frac{k}{\theta} - \frac{m - k}{1 - \theta}\). Aqui \(\frac{d}{d\theta}\) quer dizer a taxa com que \(L\) muda quando \(\theta\) cresce. Em \(\theta = 0.5\), com \(k = 3\) e \(m = 4\), ela vale \(6 - 2 = 4\), ainda subindo.

Why: os 1s puxam para cima com força \(k/\theta\), os 0s puxam para baixo com \((m - k)/(1 - \theta)\).

**O equilíbrio.** Igualando a inclinação a 0 e multiplicando por \(\theta(1 - \theta)\), sai \(k(1 - \theta) = (m - k)\theta\), ou seja, \(k - k\theta = m\theta - k\theta\), então \(\theta = k/m\). É o único ponto plano.

Why: álgebra pura.

**É um pico.** A derivada segunda, \(-k/\theta^2 - (m - k)/(1 - \theta)^2\), é negativa em todo lugar, então a inclinação só diminui: positiva antes de \(k/m\), negativa depois.

Why: uma inclinação que passa de mais para menos marca um máximo.

**As bordas.** Se \(k = 0\), então \(L = m \log(1 - \theta)\), que é maior em \(\theta = 0\), onde vale 0 (o termo \(k \log \theta\) não existe, pela convenção \(0 \cdot \log 0 = 0\)). Logo \(\hat\theta = 0 = k/m\). Se \(k = m\), do mesmo jeito, \(\hat\theta = 1 = k/m\).

Why: com um tipo só de observação, nada puxa para o outro lado.
:::

\(\blacksquare\)
:::

Essa última frase é o seu bug. Quando “meeting” nunca aparece na pilha de spam, o mundo mais provável, olhando só para aquela pilha, é um em que o spam nunca diz “meeting”. A máxima verossimilhança não errou conta nenhuma. Ela respondeu à pergunta que fizeram para ela.

### E o pior é que a estimativa é boa

Agora a parte traiçoeira. A fração contada é uma boa estimativa. Ela é **não viesada** (*unbiased*, o que não tem a ver com o viés indutivo): na média sobre todas as sequências de treino que você poderia ter sorteado, ela é igual à verdade. E, pela desigualdade de Hoeffding da lição 4, **com probabilidade de pelo menos \(1 - \delta\), a fração contada fica a até \(\sqrt{\log(2/\delta)/(2m)}\) da verdadeira.** Para 500 mensagens e \(\delta = 0.05\), dá 0,061.

::: fold Não viesada e perto: os dois fatos, com a cota lida passo a passo
Não viesada, porque esperanças se somam: \(\mathbb E_S[\hat\theta] = \frac1m \sum_i \mathbb E[x_i] = \theta\), em que \(\mathbb E\) é o valor esperado e o índice diz que o acaso está em \(S\). Quanto à distância, Hoeffding diz que a média de \(m\) números independentes entre 0 e 1 erra a própria esperança por mais que \(\varepsilon\) com probabilidade no máximo \(2e^{-2m\varepsilon^2}\). Iguale isso a \(\delta\) e isole \(\varepsilon\).

::: formula
\[ \part{miss}{|\hat\theta - \theta|} \le \sqrt{\frac{\part{conf}{\log(2/\delta)}}{\part{data}{2m}}}. \]

```python
import math, random
m, delta, theta = 500, 0.05, 0.3
eps = math.sqrt(<<conf|math.log(2 / delta)>> / <<data|(2 * m)>>)
rng, runs, misses = random.Random(0), 2000, 0
for _ in range(runs):
    k = sum(rng.random() < theta for _ in range(m))
    misses += <<miss|abs(k / m - theta)>> > eps
print(round(eps, 3), misses / runs)
```

```text
0.061 0.0035
```

- conf: \(\delta\) é a chance que você aceita de cair numa sequência de treino azarada. Ela fica dentro de um logaritmo, então pedir mais confiança custa pouco.
  Here: \(\log(2/0.05) = \log 40\).
- data: Mais exemplos, cota menor.
  Here: \(2m = 1{,}000\), então a cota é \(0.061\).
- miss: A distância entre a fração contada e a verdade \(\theta\).
  Here: o programa sorteia 2.000 sequências de treino e conta quantas vezes essa distância passa da cota.
- all: A fração contada fica perto da verdadeira, a não ser com probabilidade no máximo \(\delta\).
  Here: a cota permite erros em 5% das vezes, e a simulação viu 0,35%. Honesta, e um pouco pessimista.
:::
:::

Então a estimativa está perto. Como uma estimativa boa pode dar um filtro imprestável? Para ver isso, a gente precisa dizer quanto uma estimativa **custa**.

## Quanto custa um zero

Como medir o quanto um modelo se saiu mal numa mensagem? Veja o tamanho do susto. Se ele dava probabilidade perto de 1 ao que aconteceu, susto nenhum. Se dava uma probabilidade minúscula, um susto grande.

**Definição (perda log).** A **perda log** do parâmetro \(\theta\) na observação \(x\) é \(\ell(\theta, x) = -\log P_\theta[x]\).

Com \(\theta = 0.75\) para “prize”, uma mensagem que tem a palavra custa \(-\log 0.75 = 0.288\), e uma que não tem custa \(-\log 0.25 = 1.386\). A unidade é o **nat**, o primo em logaritmo natural do bit da lição 18. Uma probabilidade 1 não custa nada.

E uma probabilidade 0, para uma coisa que depois acontece, custa \(-\log 0 = \infty\).

[[diagram:veto]]

Agora trate \(\theta\) como a regra que você está escolhendo e esse susto como a perda dela. O risco empírico é o susto médio em \(S\). É a log-verossimilhança com um sinal de menos, dividida por \(m\), então o menor risco e a maior verossimilhança estão no mesmo \(\theta\).

::: fold A mesma busca escrita dos dois jeitos
::: formula
\[ \part{small}{\operatorname*{argmin}_{\theta}} \sum_{i=1}^{m} \part{loss}{\left(-\log P_\theta[x_i]\right)} = \part{big}{\operatorname*{argmax}_{\theta}} \sum_{i=1}^{m} \part{lik}{\log P_\theta[x_i]}. \]

```python
import math
S = [1, 0, 1, 1]
def lik(th, x):
    return math.log(th if x == 1 else 1 - th)
grid = [i / 1000 for i in range(1, 1000)]
a = <<small|min(grid, key=lambda t:
    sum(<<loss|-lik(t, x)>> for x in S))>>
b = <<big|max(grid, key=lambda t:
    sum(<<lik|lik(t, x)>> for x in S))>>
print(a, b)
```

```text
0.75 0.75
```

- loss: A perda log no exemplo \(i\).
  Here: 0,288 para cada 1 e 1,386 para o 0, com \(\theta = 0.75\).
- small: O parâmetro com a menor perda total, que é \(m\) vezes o risco empírico. Isso é o ERM.
  Here: 0,75, com risco \(2.249/4 = 0.562\).
- lik: O mesmo termo sem o sinal de menos.
  Here: somados, dão a log-verossimilhança.
- big: O parâmetro com a maior log-verossimilhança: a estimativa de máxima verossimilhança.
  Here: 0,75 também.
- all: O menor susto total e a maior verossimilhança são uma busca só.
  Here: `0.75 0.75`.
:::
:::

**Máxima verossimilhança é ERM com a perda log.** Você já passou por aqui: a regressão logística da [lição 9b](../../09b-linear-regression/3-page/3-page.html) era máxima verossimilhança para o rótulo dada a mensagem. E o ERM, como a lição 2 mostrou, só é tão bom quanto o risco **verdadeiro** do que ele devolve.

### A palavra que você nunca viu

Pegue “winner” com uma frequência verdadeira no spam de \(\theta^\star = 0.002\), uma mensagem em 500. (A estrela marca a verdade.) Você tem \(m = 200\) mensagens de spam rotuladas.

::: guess
Qual é a chance de “winner” não aparecer em nenhuma das 200?

- Cerca de 2%: A impressão é que 200 mensagens dão e sobram. Uma em 500 é mais raro do que parece.
- Cerca de 20%: Ainda otimista demais.
+ Cerca de duas em três: Isso. Cada mensagem tem 0,998 de chance de não trazer a palavra, e \(0.998^{200} \approx 0.67\).

---

Então, duas vezes em três, a máxima verossimilhança põe \(\hat\theta = 0\) exato. Pelos padrões de Hoeffding é uma estimativa ótima, com erro de só 0,002. Mas a próxima mensagem de spam contém “winner” com probabilidade \(\theta^\star > 0\), e aí a perda é infinita. Infinita com probabilidade positiva quer dizer que **o risco verdadeiro é infinito**.
:::

Não precisa da potência exata para ver quando isso acontece. Para \(0 \le \theta^\star \le 1/2\),

::: formula
\[ \part{all0}{(1 - \theta^\star)^m} \ge \part{bound}{e^{-2 \part{seen}{\theta^\star m}}}. \]

```python
import math
th, m = 0.002, 200
<<seen|seen = th * m>>
print(round(<<all0|(1 - th)**m>>, 3),
      round(<<bound|math.exp(-2 * seen)>>, 3))
```

```text
0.67 0.449
```

- seen: Em quantas das \(m\) mensagens você esperaria ver a palavra.
  Here: 0,4.
- bound: Mais fácil de manejar que a potência. Ela encolhe exponencialmente quando o número esperado de aparições cresce.
  Here: \(e^{-0.8} \approx 0.449\).
- all0: A chance de as \(m\) observações serem todas 0.
  Here: 0,67, com folga acima da cota.
- all: Uma palavra rara deixa de aparecer pelo menos com essa frequência.
  Here: \(0.67 \ge 0.449\).
:::

A cota vale pelo menos um meio exatamente quando \(m \le \log 2/(2\theta^\star)\). Então: **para \(0 < \theta^\star \le 1/2\), com no máximo \(\log 2/(2\theta^\star)\) exemplos, a máxima verossimilhança tem risco verdadeiro infinito com probabilidade de pelo menos um meio.** Para “winner”, isso é qualquer \(m\) até 173.

[[diagram:never-seen]]

::: fold Por que a cota vale
*Prova.* Escreva \(\theta\) no lugar de \(\theta^\star\) e tire logaritmos. A gente precisa de \(m\log(1 - \theta) \ge -2\theta m\), então basta que \(g(\theta) = \log(1 - \theta) + 2\theta \ge 0\). Em 0, \(g(0) = 0\). A derivada, \(-1/(1 - \theta) + 2\), não é negativa enquanto \(1 - \theta \ge 1/2\), então \(g\) nunca desce em \([0, 1/2]\). \(\blacksquare\)
:::

Esse é o bug da Ines em forma de teorema. Um dicionário tem milhares de palavras raras, e cada uma tem uma boa chance de levar um 0 capaz de apagar um autor inteiro. O filtro deixa os dados de treino o mais prováveis que consegue, e em e-mail novo ele pode ser o pior possível. Isso é overfitting, igualzinho à lição 2.

::: /guess

### Quanto susto é justo?

Nem um modelo perfeito paga zero, porque e-mail é aleatório. Digamos que uma palavra apareça de verdade com probabilidade 0,3. Um modelo que usa \(\theta = 0.5\) paga na média 0,693 nats. O \(\theta = 0.3\) verdadeiro paga 0,611, e nenhum parâmetro consegue pagar menos. Esse piso é a **entropia** dos dados. Os 0,082 a mais são o preço de estar errado.

[[diagram:logloss]]

É esse extra que vai contar no placar. Os artigos chamam de **excesso de risco**, \(\Delta(q)\): o risco verdadeiro do seu parâmetro \(q\) menos o risco verdadeiro da verdade, \(\Delta(q) = \mathbb E_{x \sim \theta^\star}[\ell(q, x)] - \mathbb E_{x \sim \theta^\star}[\ell(\theta^\star, x)]\), em que \(x \sim \theta^\star\) quer dizer uma observação nova que é 1 com probabilidade \(\theta^\star\). O zero da Ines deixa isso infinito. A gente quer que seja pequeno.

::: fold Por que o piso é um piso: entropia mais entropia relativa
Deixe as observações virem de uma distribuição \(P\) qualquer, que não precisa ser uma das \(P_\theta\). O risco verdadeiro de \(\theta\), a perda log esperada num \(x\) novo, se divide em dois.

::: formula
\[ \part{risk}{\mathbb E_{x \sim P}\left[\ell(\theta, x)\right]} = \part{kl}{\sum_x P[x]\log\frac{P[x]}{P_\theta[x]}} + \part{ent}{\sum_x P[x]\log\frac{1}{P[x]}}. \]

```python
import math
P = {1: 0.3, 0: 0.7}
Pt = {1: 0.5, 0: 0.5}
<<risk|risk = sum(-P[x] * math.log(Pt[x]) for x in P)>>
<<kl|D = sum(P[x] * math.log(P[x] / Pt[x]) for x in P)>>
<<ent|H = sum(P[x] * math.log(1 / P[x]) for x in P)>>
print(round(risk, 3), round(D, 3), round(H, 3))
```

```text
0.693 0.082 0.611
```

- risk: Cada \(x\) possível, com o peso da frequência com que de fato acontece, custa o que o modelo cobra por ele.
  Here: 0,693 com \(\theta = 0.5\).
- kl: A **entropia relativa** \(D_{\mathrm{RE}}(P \,\|\, P_\theta)\), também chamada de divergência de Kullback–Leibler: o susto a mais por acreditar em \(P_\theta\) quando a verdade é \(P\). A ordem das duas importa.
  Here: 0,082.
- ent: A entropia \(H(P)\): o quanto a verdade se assusta sozinha. Nenhum \(\theta\) aparece nela.
  Here: 0,611.
- all: Escreva \(-\log P_\theta[x]\) como \(\log\frac{P[x]}{P_\theta[x]} + \log\frac{1}{P[x]}\) e tire a média. Os termos com \(P[x] = 0\) ficam de fora, porque nunca acontecem.
  Here: \(0.693 = 0.082 + 0.611\).
:::

Então o piso se sustenta desde que o extra nunca seja negativo.

**Proposição (a entropia relativa não é negativa).** Para distribuições \(P\) e \(Q\) num conjunto finito, \(D_{\mathrm{RE}}(P\|Q) \ge 0\), com igualdade exatamente quando \(Q = P\).

*Prova.* O motor é uma desigualdade só, \(\log t \le t - 1\).

::: steps
**A desigualdade.** Seja \(g(t) = t - 1 - \log t\) para \(t > 0\). A derivada \(1 - 1/t\) é negativa abaixo de 1 e positiva acima, então \(g\) é mínima em \(t = 1\), onde vale 0, e positiva em todo o resto.

Why: ela desce e depois sobe.

**O caso fácil.** Se \(Q[x] = 0\) para algum \(x\) com \(P[x] > 0\), a divergência é \(+\infty\) e não há o que provar.

Why: \(\log(P[x]/0)\) é infinito.

**A soma.** Se não, tome \(t = Q[x]/P[x]\) e some sobre os \(x\) com \(P[x] > 0\), o que se escreve \(x : P[x] > 0\):
\[ \begin{aligned} -D_{\mathrm{RE}}(P\|Q) &= \sum_{x : P[x] > 0} P[x]\log\frac{Q[x]}{P[x]} \\ &\le \sum_{x : P[x] > 0} P[x]\left(\frac{Q[x]}{P[x]} - 1\right) \\ &= \sum_{x : P[x] > 0} Q[x] - 1 \le 0. \end{aligned} \]
Tip: Troque cada logaritmo pelo número de dentro dele menos 1, que nunca é menor. O que sobra é o total de \(Q\) nesses resultados menos 1, que não tem como passar de zero, então a divergência não tem como ser negativa.
Formal: Usa \(\log t \le t - 1\).

Why: a desigualdade, depois \(P[x]\) se cancela e os \(P[x]\) somam 1, e o total de \(Q\) em alguns resultados é no máximo 1.

**Igualdade.** Precisa que os dois \(\le\) sejam igualdades: \(Q[x]/P[x] = 1\) onde \(P[x] > 0\), e nenhuma massa de \(Q\) em outro lugar. Isso é \(Q = P\).

Why: \(g\) só é zero em 1.
:::

\(\blacksquare\)

Então o risco verdadeiro é o menor quando \(P_\theta = P\). Se os dados têm mesmo o formato suposto, o parâmetro certo leva o risco até a entropia. Se não têm, até o melhor parâmetro paga uma entropia relativa para sempre, por mais dados que você junte. Esse é o viés indutivo de um modelo generativo, no sentido da lição 1: o formato é escolhido antes de qualquer dado, e pode não acertar a verdade.
:::

## Faça de conta que viu

A lição 13a domou um aprendiz nervoso com uma penalidade contra respostas extremas. Aqui, as respostas extremas são 0 e 1, e o segundo botão do laboratório era um remédio desse tipo. Antes de contar, faça de conta que viu \(\alpha\) (alfa) mensagens com a palavra e \(\alpha\) sem ela. São as **pseudo-contagens**.

::: pencil
Tome \(\alpha = 1\). Qual é a estimativa de “invoice” entre as quatro mensagens ok? E de “winner” se a pilha de spam crescesse para dez mensagens, ainda sem nenhuma que tenha a palavra?

:::: answer Confira
“invoice” está em 1 mensagem de verdade em 4. Some uma com a palavra e uma sem, e fica \(2/6\). “winner” está em \(0 + 1\) de \(10 + 2\), então \(1/12\).
::::
:::

**Definição (o estimador add-\(\alpha\)).** Para \(\alpha \ge 0\) e \(k\) 1s entre \(m\) observações,

::: formula
\[ \part{est}{\hat\theta_\alpha} = \frac{\part{top}{k + \alpha}}{\part{bottom}{m + 2\alpha}}. \]

```python
def theta(k, m, a):
    <<top|top = k + a>>
    <<bottom|bottom = m + 2 * a>>
    <<est|return round(top / bottom, 3)>>

print(theta(0, 4, 0), theta(0, 4, 1), theta(3, 4, 1))
```

```text
0.0 0.167 0.667
```

- top: Os 1s, de verdade e de faz de conta.
  Here: \(0 + 1\) para “winner”.
- bottom: As observações, de verdade e de faz de conta. Você fingiu \(\alpha\) de cada, então \(2\alpha\) ao todo.
  Here: \(4 + 2\).
- est: A nova estimativa. Com \(\alpha = 0\), é a máxima verossimilhança de novo. Com \(\alpha = 1\), se chama **suavização add-one** (some um), ou **regra de Laplace**.
  Here: \(1/6 \approx 0.167\).
- all: Conte como se você também tivesse visto \(\alpha\) exemplos de cada tipo. Para \(\alpha > 0\), a resposta nunca é 0 nem 1: ela fica entre \(\alpha/(m + 2\alpha)\) e \((m + \alpha)/(m + 2\alpha)\).
  Here: `0.0 0.167 0.667`.
:::

[[diagram:pseudocounts]]

Agora rode de novo a mensagem que começou tudo. Com add-one, a moeda de “meeting” do autor de spam dá cara 1 vez em 6, em vez de nunca. Multiplique os sete fatores outra vez e pegue a metade: o lado do spam é 0,0071, o lado ok é 0,0057, então a mensagem é spam com probabilidade 0,556. Uma resposta em cima do muro, que é tudo o que oito mensagens merecem. E “winner, click” é classificada, como spam com probabilidade 0,758. Os dois autores desconhecem “winner” do mesmo tanto, então ela se cancela, e as outras palavras (“click” dentro, “meeting” e “lunch” fora) desempatam.

O classificador naive Bayes com estimativas add-\(\alpha\), \(\alpha > 0\), é o que a gente vai chamar de **filtro naive Bayes**.

Inventar dados é trapaça? Não. É a mesma contagem, com uma multa para quem diz 0 ou 1. (Um bayesiano que começa sem preferência chega aos mesmos números de \(\alpha = 1\) por outro caminho, no fim da lição.)

::: fold Pseudo-contagens são máxima verossimilhança regularizada
Some à perda log empírica uma penalidade que cresce perto de cada ponta.

::: formula
\[ \part{real}{\frac1m\sum_{i=1}^{m}\log\frac{1}{P_\theta[x_i]}} + \part{weight}{\frac{\alpha}{m}}\part{penalty}{\left(\log\frac1\theta + \log\frac{1}{1-\theta}\right)}. \]

```python
import math
k, m, alpha = 0, 4, 1
def objective(th):
    <<real|real = -(k * math.log(th)
             + (m - k) * math.log(1 - th)) / m>>
    <<penalty|pen = math.log(1 / th) + math.log(1 / (1 - th))>>
    return real + <<weight|alpha / m>> * pen
grid = [i / 1000 for i in range(1, 1000)]
print(min(grid, key=objective))
```

```text
0.167
```

- real: O risco empírico com a perda log, como antes.
  Here: quatro mensagens sem “winner”.
- penalty: A perda log em duas observações de faz de conta, um 1 e um 0. Enorme perto de 0 e perto de 1.
  Here: em \(\theta = 1/6\), \(\log 6 + \log 1.2\).
- weight: O quanto a penalidade pesa, comparada com o \(1/m\) de um exemplo de verdade.
  Here: \(1/4\).
- all: A média nos exemplos de verdade, mais os de faz de conta, cada um com o mesmo peso.
  Here: a grade cai em 0,167.
:::

Multiplique por \(m\) e você tem \(-(k + \alpha)\log\theta - (m - k + \alpha)\log(1 - \theta)\): a log-verossimilhança negativa de uma sequência com \(k + \alpha\) 1s e \(m - k + \alpha\) 0s. Para \(\alpha > 0\), as duas contagens são positivas, e a prova de Bernoulli lá em cima nunca precisou que fossem números inteiros. Então o único minimizador é \((k + \alpha)/(m + 2\alpha)\). Isso é ERM com um regularizador, o padrão da lição 13a.
:::

### O que dá para prometer

As duas mensagens dos relatos agora têm resposta. E a palavra que ninguém viu? Pegue “winner” outra vez, com 200 mensagens de spam. Com as contagens puras, o custo extra médio dela era infinito. Com \(\alpha = 1\), é no máximo \((200/4 + 1)/(1 \cdot 201)\), cerca de 0,25 nats.

Isso vale para qualquer palavra. **Com pseudo-contagens, o custo extra de qualquer palavra, por mais rara, na média sobre as sequências de treino que você pode sortear, é no máximo este:**

::: formula
\[ \mathbb E_S\left[\Delta(\hat\theta)\right] \le \part{ceiling}{\frac{\part{top}{m/4 + \alpha^2}}{\part{bottom}{\alpha(m + \alpha)}}}. \]

- top: O máximo que as contagens de uma palavra conseguem balançar, \(m/4\), mais o puxão das mensagens de faz de conta, ao quadrado.
  Here: \(50 + 1\) para 200 mensagens e \(\alpha = 1\).
- bottom: É o que o faz de conta compra. Com \(\alpha = 0\), vale 0, e o teto é infinito.
  Here: \(1 \cdot 201\).
- ceiling: Um teto para o custo extra médio de uma palavra, em nats. Não é uma previsão: o custo real pode ser muito menor.
  Here: \(51/201 \approx 0.25\).
- all: \(\mathbb E_S\) é a média sobre as sequências de treino, e \(\Delta(\hat\theta)\), o custo extra da sua estimativa. Com pseudo-contagens, essa média não passa deste número, para palavra nenhuma.
  Here: no máximo 0,25 nats para “winner”, onde a Ines tinha infinito.
:::

Por que isso é verdade? Um erro dói mais quanto mais perto de 0 ou de 1 está a sua estimativa: o custo extra é no máximo o erro ao quadrado, dividido por \(q(1 - q)\), em que \(q\) é a sua estimativa. O faz de conta mantém \(q\) longe das duas pontas, então esse divisor não desaba, e na média o erro é pequeno.

O laboratório desenha uma barra para isso, e outra que você já conhece: o quanto a fração estimada de uma palavra pode ficar longe da verdadeira. É a distância de Hoeffding de antes, mais o puxão das mensagens de faz de conta, no máximo \(\alpha/(m + 2\alpha)\), alargada para que todas as frações valham ao mesmo tempo. Com 200 palavras, 100 mensagens rotuladas de cada tipo e \(\alpha = 1\), nenhuma fração erra por mais de 0,23, a não ser em no máximo 5 sequências de treino em 100. Mais rótulos encolhem essa distância. Mais faz de conta estica, porque mensagens inventadas afogam as de verdade.

A gente vai chamar esses dois tetos de **certificados** do filtro. O teorema completo e a conta da barra das frações estão em “Ainda com fôlego?”.

## Conserte o bug

A Ines está de volta, com as 200 palavras dela e a cauda comprida de palavras raras. A chefe só põe o filtro no ar com os dois certificados por escrito, valendo para todo conjunto possível de frequências verdadeiras, e não só o desta semana. Deixe claro o que eles certificam: o quanto as frações das palavras podem ficar longe da verdade e quanto a fração de uma palavra pode custar na média. Nenhum dos dois diz quanto e-mail é classificado certo. Os usuários vão rotular mensagens para você, e rótulos são a parte cara. Você escolhe quantos, e o quanto fazer de conta.

[[lab-act2]]

## Resumindo, e o próximo bug

::: recap
- Um modelo **generativo** descreve como cada tipo de mensagem é escrito. O **naive Bayes** supõe que as palavras são independentes dado o rótulo, então \(2d + 1\) números ficam no lugar de \(2^d\).
- A **máxima verossimilhança** escolhe o parâmetro que deixa os seus dados mais prováveis. Para uma palavra de sim ou não, é a fração contada, e isso é ERM com a perda log.
- Uma palavra que você nunca viu leva 0, e num produto ou num logaritmo **o 0 é um veto**. Uma palavra rara o bastante para a sua amostra leva um 0 pelo menos metade das vezes, e aí o risco verdadeiro é infinito.
- As **pseudo-contagens** mantêm toda estimativa longe de 0 e de 1. Elas custam um pequeno puxão para um meio e compram um custo extra médio finito para toda palavra.
:::

O filtro da Ines vai para o ar com certificado, e treina contando. Aí você lê a letra miúda. O certificado fala de mensagens rotuladas, centenas de cada tipo, e rótulos custam dinheiro. Enquanto isso, o time de produto tem parado um arquivo de **um milhão de mensagens que ninguém nunca rotulou**, com o palpite de que há dois tipos de mensagem escondidos ali. Eles também acrescentaram dois scores medidos, de maiúsculas e de links, que sobem e descem juntos, então “independentes dado o rótulo” é claramente falso para eles.

Um modelo de como as mensagens são escritas devia conseguir usar esse arquivo, porque escrever uma mensagem não precisa de rótulo. Mas como contar palavras por tipo quando ninguém diz o tipo? Existe um loop que parece óbvio. Ele melhora por uma rodada e depois piora. Essa é a próxima lição.

## Ainda com fôlego?

Tudo daqui para baixo é extra: o teorema por trás das duas barras, valores medidos, o caminho bayesiano, o código e umas perguntas para você se testar.

### A letra miúda da promessa

::: fold A garantia, enunciada com exatidão, e a prova
**Teorema (a garantia da pseudo-contagem).** Sejam \(x_1, \dots, x_m\) i.i.d. Bernoulli com parâmetro \(\theta^\star \in [0, 1]\), e seja \(\hat\theta = \hat\theta_\alpha\).

(a) Para todo \(\alpha \ge 0\) e \(\delta \in (0, 1)\), com probabilidade de pelo menos \(1 - \delta\), \(|\hat\theta - \theta^\star| \le \sqrt{\log(2/\delta)/(2m)} + \alpha/(m + 2\alpha)\).

(b) Para todo \(\alpha > 0\),
\[ \mathbb E_S\left[\Delta(\hat\theta)\right] \le \frac{m\theta^\star(1-\theta^\star) + \alpha^2}{\alpha(m + \alpha)} \le \frac{m/4 + \alpha^2}{\alpha(m + \alpha)}. \]
Tip: Na média sobre as amostras de treino, o custo extra da estimativa com pseudo-contagens fica abaixo do primeiro teto. O segundo é mais folgado, mas dá para usar sem saber o quanto a palavra é rara.
Formal: Para todo \(\alpha > 0\).

(c) Para \(\alpha = 0\) e \(0 < \theta^\star < 1\), \(\mathbb P_S[\Delta(\hat\theta) = \infty] \ge (1 - \theta^\star)^m > 0\), então \(\mathbb E_S[\Delta(\hat\theta)] = \infty\).

Com \(m = 600\), \(\delta = 0.05\) e \(\alpha = 1\), a parte (a) fica \(0.0554 + 0.0017 = 0.0571\). O primeiro teto da parte (b) é mais justo que o do caminho principal, se você sabe o quanto a palavra é rara: para “winner”, uma em 500, com \(m = 200\), dá cerca de 0,007 nats.

*Prova de (a).* Compare \(\hat\theta\) com a média dele mesmo e depois a média com a verdade.

::: steps
**O puxão.** Como \(\mathbb E[k] = m\theta^\star\), \(\mathbb E[\hat\theta] = (m\theta^\star + \alpha)/(m + 2\alpha)\), então \(\mathbb E[\hat\theta] - \theta^\star = \alpha(1 - 2\theta^\star)/(m + 2\alpha)\). Esse é o **viés**, e \(|1 - 2\theta^\star| \le 1\).

Why: as pseudo-contagens arrastam a estimativa média para \(1/2\), em no máximo \(\alpha/(m + 2\alpha)\). Para “winner” com \(m = 200\), \(\alpha = 1\): \(0.996/202 \approx 0.0049\).

**O ruído.** Com \(\bar x = k/m\), \(\hat\theta - \mathbb E[\hat\theta] = \frac{m}{m + 2\alpha}(\bar x - \theta^\star)\). Logo \(|\hat\theta - \mathbb E\hat\theta| \le |\bar x - \theta^\star|\), que é no máximo \(\sqrt{\log(2/\delta)/(2m)}\) com probabilidade de pelo menos \(1 - \delta\).

Why: o fator é no máximo 1, e Hoeffding cuida da média simples.

**Some os dois.** \(\hat\theta - \theta^\star = (\hat\theta - \mathbb E\hat\theta) + (\mathbb E\hat\theta - \theta^\star)\).

Why: a desigualdade triangular, \(|a + b| \le |a| + |b|\).
:::

\(\blacksquare\)

*Prova de (b).* O excesso de risco é uma entropia relativa, que é no máximo um erro ao quadrado sobre \(q(1-q)\), e as pseudo-contagens mantêm \(q(1-q)\) longe de 0.

::: steps
**É uma entropia relativa.** O risco verdadeiro de \(q\) é \(H + D_{\mathrm{RE}}(\theta^\star\|q)\), e o de \(\theta^\star\) é \(H + 0\). Então \(\Delta(q) = D_{\mathrm{RE}}(\theta^\star \| q)\), escrevendo os parâmetros no lugar das duas distribuições de sim ou não.

Why: a divisão em entropia e entropia relativa, dobrada em “Quanto susto é justo?”.

**A curva.** Fixe \(p = \theta^\star\) e seja \(f(q) = -p\log q - (1-p)\log(1-q)\) o risco verdadeiro de \(q\), para \(0 < q < 1\). Então \(f'(q) = -\frac{p}{q} + \frac{1-p}{1-q} = \frac{q - p}{q(1-q)}\), e \(f''(q) = \frac{p}{q^2} + \frac{1-p}{(1-q)^2} \ge 0\).

Why: com o denominador comum, o numerador é \(-p(1-q) + (1-p)q = q - p\). Então o risco desce na direção da verdade e a curva abre para cima: ela é convexa.

**A tangente.** Uma função convexa derivável fica acima das retas tangentes dela (lição 12a): \(f(p) \ge f(q) + f'(q)(p - q)\). Rearrumando, \(\Delta(q) = f(q) - f(p) \le f'(q)(q - p) = \frac{(q - p)^2}{q(1 - q)}\).

Why: se \(p\) é 0 ou 1, \(f\) continua definida ali por continuidade, e vale o mesmo. Para \(p = 0.3\) e \(q = 0.5\): o excesso é 0,082, a cota, \(0.04/0.25 = 0.16\).

**O piso embaixo de \(q\).** Com pseudo-contagens, \(q = \hat\theta\) fica entre \(a = \alpha/(m + 2\alpha)\) e \(1 - a\). Ali \(q(1-q) \ge a(1-a) = \alpha(m + \alpha)/(m + 2\alpha)^2\). Então, para **toda** sequência de treino, \(\Delta(\hat\theta) \le (\hat\theta - \theta^\star)^2 (m + 2\alpha)^2/(\alpha(m + \alpha))\).

Why: \(t(1-t)\) é uma parábola de boca para baixo, com o mínimo numa das pontas de qualquer intervalo.

**Divida o erro ao quadrado.** Escreva \(\hat\theta - \theta^\star = (\hat\theta - \mathbb E\hat\theta) + (\mathbb E\hat\theta - \theta^\star)\) e eleve ao quadrado. O termo cruzado tem média 0. Então \(\mathbb E_S(\hat\theta - \theta^\star)^2\) é a variância mais o viés ao quadrado.

Why: \(\mathbb E[\hat\theta - \mathbb E\hat\theta] = 0\).

**A variância.** \(\operatorname{Var}[\hat\theta] = \operatorname{Var}[k]/(m + 2\alpha)^2 = m\theta^\star(1 - \theta^\star)/(m + 2\alpha)^2\).

Why: variâncias de sorteios independentes se somam (lição 4), e uma moeda tem variância \(\mathbb E[x^2] - (\theta^\star)^2 = \theta^\star - (\theta^\star)^2\), porque \(x^2 = x\) para um 0 ou um 1.

**Juntando.** O viés ao quadrado é \(\alpha^2(1 - 2\theta^\star)^2/(m + 2\alpha)^2 \le \alpha^2/(m + 2\alpha)^2\). Então \(\mathbb E_S(\hat\theta - \theta^\star)^2 \le (m\theta^\star(1-\theta^\star) + \alpha^2)/(m + 2\alpha)^2\). Multiplique por \((m + 2\alpha)^2/(\alpha(m + \alpha))\).

Why: isso dá a primeira cota, e \(\theta^\star(1-\theta^\star) \le 1/4\) dá a segunda. Para “winner”, o erro ao quadrado médio é no máximo \(1.399/202^2 \approx 0.000034\).
:::

\(\blacksquare\)

*Prova de (c).* Com \(\alpha = 0\), \(\hat\theta = 0\) sempre que as \(m\) observações são todas 0, o que tem probabilidade \((1 - \theta^\star)^m\), positiva porque \(\theta^\star < 1\). Aí o risco verdadeiro tem o termo \(\theta^\star \log(1/0)\), infinito porque \(\theta^\star > 0\). Uma esperança que põe probabilidade positiva em \(+\infty\) é \(+\infty\). \(\blacksquare\)
:::

::: fold Todas as frações de palavras de uma vez, e a fórmula por trás da barra
O filtro tem \(2d\) frequências de palavras, e você quer todas perto ao mesmo tempo. A cota da união da lição 2 resolve. Dê a cada uma chance de falha \(\delta/(2d)\) em vez de \(\delta\), e a chance de alguma falhar é no máximo \(\delta\). Com \(m\) mensagens rotuladas de cada tipo, e a fração de spam conhecida pelos logs de tráfego, **com probabilidade de pelo menos \(1 - \delta\), toda frequência fica a no máximo esta distância da verdade:**

::: formula
\[ \part{gap}{|\hat\theta_{j,y} - \theta^\star_{j,y}|} \le \sqrt{\frac{\part{union}{\log(4d/\delta)}}{2m}} + \part{pull}{\frac{\alpha}{m + 2\alpha}}. \]

```python
import math
d, delta, m, a = 200, 0.05, 100, 1
<<union|union = math.log(4 * d / delta)>>
<<pull|pull = a / (m + 2 * a)>>
<<gap|bound = math.sqrt(union / (2 * m)) + pull>>
print(round(union, 2), round(pull, 4), round(bound, 4))
```

```text
9.68 0.0098 0.2298
```

- union: O preço de perguntar sobre todas as palavras. É \(\log(2/\delta')\) com \(\delta' = \delta/(2d)\), então o número de palavras fica dentro de um logaritmo.
  Here: \(\log 16{,}000 = 9.68\), contra \(\log 40 = 3.69\) para uma palavra.
- pull: O máximo que as pseudo-contagens conseguem arrastar uma estimativa.
  Here: \(1/102\).
- gap: A distância de qualquer estimativa até a frequência verdadeira dela, para toda palavra \(j\) e os dois tipos \(y\) juntos.
  Here: no máximo 0,23.
- all: Um teto só para todas as \(2d\) frequências.
  Here: com 100 rótulos de cada tipo, 0,23. É uma promessa folgada, e mais rótulos apertam.
:::

O preço está na distância das frações: o puxão é um viés para um meio. Uma pseudo-contagem é um cochicho perto de centenas de mensagens de verdade. Cem afogariam a frequência real de uma palavra rara. Poucas demais é perigoso pelo outro lado: quando \(\alpha\) encolhe para 0, o teto do custo extra médio de uma palavra cresce como \(1/(4\alpha)\). Você precisa das duas coisas.
:::

::: fold Confira o teto do custo de forma exata, para “winner”
Some sobre toda contagem \(k\) possível, multiplicada pela chance dela.

```python
import math
def D(p, q):
    if q in (0, 1):
        return math.inf
    return (p * math.log(p / q)
            + (1 - p) * math.log((1 - p) / (1 - q)))
def expected_excess(p, m, a):
    w = [math.comb(m, k) * p**k * (1 - p)**(m - k)
         for k in range(m + 1)]
    return sum(w[k] * D(p, (k + a) / (m + 2 * a))
               for k in range(m + 1) if w[k] > 0)
p, m = 0.002, 200
for a in (0, 1):
    top = m * p * (1 - p) + a * a
    bound = top / (a * (m + a)) if a else math.inf
    print(a, round(expected_excess(p, m, a), 4), round(bound, 4))
```

Ele imprime:

```text
0 inf inf
1 0.0026 0.007
```

Sem pseudo-contagens, risco infinito. Uma de cada lado, 0,0026 nats na média, bem abaixo da cota de 0,007.
:::

::: fold O primeiro teto numa linha de código
```python
m, a = 200, 1
print(round((m / 4 + a * a) / (a * (m + a)), 4))
```

Ele imprime:

```text
0.2537
```
:::

### Comprimento não é palavra

A sala de correio também registra números, como o **score de comprimento** de uma mensagem, o logaritmo natural do número de caracteres dela. A máxima verossimilhança funciona neles também, com uma mudança.

::: fold Densidades e a curva do sino: máxima verossimilhança para valores medidos
Um score é igual a 3,1 exato, em todas as casas, com probabilidade 0, então “a probabilidade dos dados” é 0 com qualquer parâmetro. Use então uma **densidade**: uma função não negativa \(p\) cuja área sobre um intervalo é a chance de cair ali. Perto de \(x\), um intervalo minúsculo de largura \(w\) tem probabilidade de cerca de \(p(x) \cdot w\). A log-verossimilhança de uma amostra i.i.d. \(S = (x_1, \dots, x_m)\) vira \(L(S; \theta) = \log \prod_i P_\theta(x_i) = \sum_i \log P_\theta(x_i)\), e o MLE continua sendo um maximizador. A gente escreve \(P_\theta[x]\) tanto para uma probabilidade quanto para uma densidade.

O modelo usual para valores que se juntam em volta de um meio é a distribuição **gaussiana**, ou normal, com \(\theta = (\mu, \sigma)\).

::: formula
\[ \part{dens}{P_\theta(x)} = \part{area}{\frac{1}{\sigma\sqrt{2\pi}}} \exp\left(-\frac{\part{dist}{(x - \mu)^2}}{\part{width}{2\sigma^2}}\right). \]

```python
import math
x, mu, sigma = 3.0, 3.0, 1.0
<<dist|dist = (x - mu)**2>>
<<width|width = 2 * sigma**2>>
<<area|c = 1 / (sigma * math.sqrt(2 * math.pi))>>
<<dens|print(round(c * math.exp(-dist / width), 3))>>
```

```text
0.399
```

- dist: A distância ao quadrado até o centro \(\mu\) (mi).
  Here: 0, a gente está no centro.
- width: \(\sigma\) (sigma) é a largura, o desvio padrão, e \(\sigma^2\), a variância. Dividir mede a distância em larguras.
  Here: 2.
- area: A constante que faz a área embaixo da curva dar 1.
  Here: cerca de 0,399.
- dens: A densidade em \(x\). \(\exp(u)\) é \(e^u\).
  Here: 0,399, o alto do sino.
- all: Um sino centrado em \(\mu\), que cai com a distância ao quadrado.
  Here: o pico para \(\sigma = 1\).
:::

Some os logaritmos na amostra.

::: formula
\[ \part{ll}{L(S; \mu, \sigma)} = \part{fit}{-\frac{1}{2\sigma^2}\sum_{i=1}^{m} (x_i - \mu)^2} \part{wide}{- m\log\left(\sigma\sqrt{2\pi}\right)}. \]

```python
import math
xs = [3.1, 2.4, 4.0, 3.5, 2.0]
mu, sigma = 3, 1
<<fit|fit = -sum((x - mu)**2 for x in xs) / (2 * sigma**2)>>
<<wide|wide = -len(xs) * math.log(sigma * math.sqrt(2 * math.pi))>>
<<ll|print(round(fit + wide, 3))>>
```

```text
-5.905
```

- fit: Uma penalidade para pontos longe do centro.
  Here: \(-1.31\).
- wide: Uma penalidade para um sino largo, uma cópia da constante por ponto.
  Here: \(-4.595\).
- ll: A log-verossimilhança deste sino.
  Here: \(-5.905\).
- all: Um sino explica bem os dados quando os pontos estão perto do centro e ele não é mais largo que o necessário.
  Here: os scores de comprimento de cinco mensagens ok.
:::

**Proposição (o MLE gaussiano).** Se os \(x_i\) não são todos iguais, as estimativas de máxima verossimilhança são a média amostral e a raiz do desvio quadrático médio.

::: formula
\[ \part{mu}{\hat\mu = \frac1m \sum_{i=1}^{m} x_i}, \qquad \part{sigma}{\hat\sigma = \sqrt{\frac1m \sum_{i=1}^{m} (x_i - \hat\mu)^2}}. \]

```python
import math
xs = [3.1, 2.4, 4.0, 3.5, 2.0]
<<mu|mu = sum(xs) / len(xs)>>
<<sigma|s = math.sqrt(sum((x - mu)**2 for x in xs) / len(xs))>>
print(mu, round(s, 3))
def L(a, b):
    return (-sum((x - a)**2 for x in xs) / (2 * b * b)
            - len(xs) * math.log(b * math.sqrt(2 * math.pi)))
best = max((L(mu + i / 100, s + j / 100), i, j)
           for i in range(-20, 21) for j in range(-20, 21))
print(round(best[0], 3), best[1:])
```

```text
3.0 0.724
-5.479 (0, 0)
```

- mu: A média simples.
  Here: \(15/5 = 3\).
- sigma: A distância típica até essa média.
  Here: \(\hat\sigma^2 = 2.62/5 = 0.524\).
- all: Ponha o centro na média e a largura na distância típica.
  Here: cutucar qualquer um dos dois em até 0,2 só abaixa a log-verossimilhança.
:::

*Prova.* Primeiro o centro, para qualquer largura fixa, depois a largura.

::: steps
**Divida a distância.** Escreva \(x_i - \mu = (x_i - \hat\mu) + (\hat\mu - \mu)\) e eleve ao quadrado:
\[ \begin{aligned} \sum_{i} (x_i - \mu)^2 &= \sum_{i} (x_i - \hat\mu)^2 + m(\hat\mu - \mu)^2 \\ &\quad + 2(\hat\mu - \mu)\sum_{i}(x_i - \hat\mu). \end{aligned} \]
Tip: As distâncias ao quadrado até um centro qualquer se dividem nas distâncias ao quadrado até a média, numa parte pela distância do centro até a média e numa parte mista.

Why: só o primeiro termo de \(L\) depende de \(\mu\), então é essa soma que a gente quer encolher.

**O centro.** A última soma é \(\sum_i x_i - m\hat\mu = 0\). Então a distância total ao quadrado até \(\mu\) é a distância até a média mais \(m\) vezes a distância entre os dois centros ao quadrado, mínima exatamente em \(\mu = \hat\mu\).

Why: pela definição de \(\hat\mu\). Com os cinco scores e \(\mu = 3.5\): \(2.62 + 5 \cdot 0.25 = 3.87\).

**A largura.** Ponha \(\mu = \hat\mu\) e seja \(A = \sum_i (x_i - \hat\mu)^2 > 0\). Como função de \(\sigma > 0\), \(L\) é \(g(\sigma) = -A/(2\sigma^2) - m\log\sigma - m\log\sqrt{2\pi}\), e \(g'(\sigma) = A/\sigma^3 - m/\sigma = (A - m\sigma^2)/\sigma^3\).

Why: \(A > 0\) porque os \(x_i\) não são todos iguais.

**O pico.** A inclinação é positiva enquanto \(\sigma^2 < A/m\) e negativa depois, então o máximo está em \(\sigma^2 = A/m = \hat\sigma^2\).

Why: sobe, depois desce.
:::

\(\blacksquare\)

Por que “não todos iguais”? Se todos os \(x_i\) são iguais, \(A = 0\), e \(g\) cresce sem limite quando \(\sigma \to 0\): um sino infinitamente fino em cima de um ponto só, e máximo nenhum. É o primo, para valores medidos, do bug da probabilidade zero.

A estimativa do centro é não viesada. A da largura não é: na média, \(\hat\sigma^2\) sai um pouco pequena. O Problema 1 lá embaixo pede para você provar.
:::

::: fold Como um sino ajustado se sai em e-mail novo?
Aqui a máxima verossimilhança se comporta muito bem. Suponha que os scores de comprimento sejam mesmo gaussianos, com largura 1 e centro desconhecido \(\mu^\star\), e escreva \(\ell(\mu, x) = -\log P_\mu(x)\). Quanto custa usar \(\hat\mu\) num score novo \(x\), sorteado de \(N(\mu^\star, 1)\), a gaussiana com esse centro e essa largura?

::: formula
\[ \part{excess}{\mathbb E_{x}\left[\ell(\hat\mu, x) - \ell(\mu^\star, x)\right]} = \part{half}{\tfrac12(\hat\mu - \mu^\star)^2}. \]

```python
import random
rng, mu_star, mu_hat = random.Random(1), 3.0, 3.2
xs = [rng.gauss(mu_star, 1) for _ in range(200000)]
<<excess|extra = sum(0.5 * (x - mu_hat)**2
            - 0.5 * (x - mu_star)**2 for x in xs) / len(xs)>>
print(round(extra, 2), round(<<half|0.5 * (mu_hat - mu_star)**2>>, 2))
```

```text
0.02 0.02
```

- excess: A perda log a mais da estimativa, na média sobre scores novos. \(\hat\mu\) fica parado: ele veio da sequência de treino, independente de \(x\).
  Here: estimada com 200.000 sorteios.
- half: Metade do erro ao quadrado.
  Here: \(\tfrac12 \cdot 0.2^2 = 0.02\).
- all: Um centro que erra por um tanto custa metade do quadrado desse tanto.
  Here: os dois dão 0,02.
:::

*Prova.* As constantes \(1/\sqrt{2\pi}\) se cancelam, então a diferença é \(-\tfrac12 (x - \mu^\star)^2 + \tfrac12 (x - \hat\mu)^2\). Abra: os termos em \(x^2\) se cancelam e sobra \(x(\mu^\star - \hat\mu) + \tfrac12\hat\mu^2 - \tfrac12(\mu^\star)^2\). Só \(x\) é aleatório e \(\mathbb E[x] = \mu^\star\), o que dá \(\tfrac12\hat\mu^2 - \hat\mu\mu^\star + \tfrac12(\mu^\star)^2 = \tfrac12(\hat\mu - \mu^\star)^2\). \(\blacksquare\)

Agora tire a média sobre as sequências de treino. \(\hat\mu\) é uma média de \(m\) scores independentes de variância 1, então a variância dele é \(1/m\) (lição 4). Ele é não viesado, então essa variância é \(\mathbb E[(\hat\mu - \mu^\star)^2]\), e **o excesso de risco esperado é exatamente \(1/(2m)\).** A desigualdade de Chebyshev diz que uma variável fica a pelo menos \(a\) da própria média com probabilidade no máximo igual à variância sobre \(a^2\). Com \(a^2 = 1/(m\delta)\): \(\mathbb P[(\hat\mu - \mu^\star)^2 \ge 1/(m\delta)] \le \delta\). Então, com probabilidade de pelo menos \(1 - \delta\), o excesso fica abaixo de \(1/(2m\delta)\).

```python
import random
rng, mu_star, m, runs = random.Random(1), 3.0, 10, 20000
total = 0.0
for _ in range(runs):
    mu_hat = sum(rng.gauss(mu_star, 1) for _ in range(m)) / m
    total += 0.5 * (mu_hat - mu_star)**2
print(round(total / runs, 3), 1 / (2 * m))
```

Ele imprime:

```text
0.051 0.05
```

Vinte mil sequências de treino simuladas, de dez mensagens, caem em \(1/(2m)\).
:::

### Outro caminho: o bayesiano

O add-one tem outra justificativa, que vem de uma ideia diferente do que é um parâmetro. Até agora \(\theta\) era um número fixo que a gente não conhece, a visão **frequentista**. Um **bayesiano** diz: se você não tem certeza sobre \(\theta\), descreva essa dúvida com probabilidades também.

::: fold A priori, a posteriori, e por que um bayesiano manda somar um
Antes de qualquer dado, você escolhe uma **distribuição a priori** \(\mathbb P[\theta]\): o quanto cada valor parece plausível para você. A **priori uniforme** diz que todo valor de 0 a 1 é igualmente plausível, com densidade 1. Depois a natureza sorteia \(\theta\) da priori e as observações \(X\) a partir de \(\theta\), com \(\mathbb P[X = x \mid \theta] = \theta^x(1-\theta)^{1-x}\). Antes de qualquer dado, a chance de \(x\) é a chance do modelo, na média sobre a priori.

::: formula
\[ \part{marg}{\mathbb P[X = x]} = \part{avg}{\int_0^1} \part{prior}{\mathbb P[\theta]}\, \part{model}{\mathbb P[X = x \mid \theta]}\,d\theta. \]

```python
n = 1000
grid = [(i + 0.5) / n for i in range(n)]
x = 1
<<prior|prior = lambda th: 1.0>>
<<model|model = lambda th: th**x * (1 - th)**(1 - x)>>
<<marg|p>> = <<avg|sum(prior(t) * model(t) for t in grid) / n>>
print(round(p, 3))
```

```text
0.5
```

- prior: A densidade da priori em \(\theta\). Para um parâmetro com só alguns valores possíveis, ela é uma probabilidade, e a integral vira uma soma.
  Here: 1 em todo lugar.
- model: A chance de \(x\) se o parâmetro for \(\theta\). Vezes a priori, é a chance de “parâmetro \(\theta\) e observação \(x\)”.
  Here: o próprio \(\theta\), para \(x = 1\).
- avg: A integral é a área embaixo da curva. O código soma 1.000 fatias finas.
  Here: a área embaixo de uma diagonal.
- marg: A chance de \(x\) sem saber \(\theta\).
  Here: \(1/2\).
- all: A resposta do modelo, na média sobre o quanto cada parâmetro é plausível.
  Here: 0,5.
:::

Agora vem a virada. Para um frequentista, a sequência de treino e uma observação nova são independentes. Para um bayesiano, não, porque as duas vêm do mesmo \(\theta\) desconhecido: muitos 0s tornam um \(\theta\) pequeno mais plausível, então fica mais provável o próximo ser 0. Elas só são independentes **dado** \(\theta\). Por isso a **probabilidade preditiva** da próxima observação tira a média do modelo sobre a distribuição **a posteriori** \(\mathbb P[\theta \mid S]\), a plausibilidade depois de ver \(S\).

::: formula
\[ \part{pred}{\mathbb P[X = x \mid S]} = \part{avg}{\sum_\theta} \part{model}{\mathbb P[X = x \mid \theta]}\,\part{post}{\mathbb P[\theta \mid S]}. \]

```python
thetas = [0.25, 0.75]          # only two possible worlds
weight = {t: (1 - t)**4 for t in thetas}   # saw four 0s
total = sum(weight.values())
<<post|post = {t: w / total for t, w in weight.items()}>>
<<pred|p>> = <<avg|sum(<<model|t>> * post[t] for t in thetas)>>
print(round(p, 3))
```

```text
0.256
```

- post: O quanto cada mundo é plausível depois dos dados.
  Here: depois de quatro 0s, o mundo com \(\theta = 0.25\) fica com quase tudo.
- model: A chance de um 1 naquele mundo, segundo o modelo. Dado \(\theta\), o passado não acrescenta nada, então \(\mathbb P[X = x \mid \theta, S] = \mathbb P[X = x \mid \theta]\).
  Here: 0,25 ou 0,75.
- avg: Some sobre os parâmetros possíveis (uma integral quando \(\theta\) é contínuo). É a lei da probabilidade total.
  Here: dois termos.
- pred: A chance da próxima observação, sabendo \(S\).
  Here: 0,256.
- all: A previsão do modelo, na média sobre o quanto cada parâmetro é plausível depois dos dados.
  Here: perto de 0,25, já que os dados favoreceram esse mundo.
:::

A posteriori sai da regra de Bayes, a mesma que a Ines usou para os rótulos, agora para parâmetros.

::: formula
\[ \part{post}{\mathbb P[\theta \mid S]} = \frac{1}{\part{total}{\mathbb P[S]}}\,\part{lik}{\prod_{i=1}^{m}\mathbb P[X = x_i \mid \theta]}\;\part{prior}{\mathbb P[\theta]}. \]

```python
import math
S = [0, 0, 0, 0]
def upto(th):
    <<lik|lik = math.prod(th if x else 1 - th for x in S)>>
    <<prior|return lik * 1.0>>
<<total|Z = sum(upto((i + .5) / 1000) for i in range(1000)) / 1000>>
<<post|print(round(upto(0.1) / Z, 2), round(upto(0.5) / Z, 2))>>
```

```text
3.28 0.31
```

- lik: A verossimilhança, um produto porque as observações são independentes dado \(\theta\).
  Here: \((1 - \theta)^4\) para uma palavra que não está em nenhuma de quatro mensagens.
- prior: Vezes o quanto \(\theta\) era plausível antes.
  Here: 1.
- total: \(\mathbb P[S]\), a chance dos dados na média sobre a priori. Ela não tem \(\theta\), só muda a escala da posteriori para o total dar 1.
  Here: \(1/5\).
- post: O quanto \(\theta\) é plausível agora.
  Here: 0,1 é cerca de 10,5 vezes mais plausível que 0,5.
- all: Priori vezes verossimilhança, com a escala acertada.
  Here: `3.28 0.31`.
:::

Agora vem o prêmio.

**Proposição (a regra de Laplace a partir de uma priori uniforme).** Com a priori uniforme e \(k\) 1s entre \(m\), \(\mathbb P[X = 1 \mid S] = \dfrac{k + 1}{m + 2}\).

*Prova.* Junte as duas últimas fórmulas com \(\mathbb P[\theta] = 1\):
\[ \begin{aligned} \mathbb P[X = 1 \mid S] &= \frac{\int_0^1 \theta \cdot \theta^k(1-\theta)^{m-k}\,d\theta}{\int_0^1 \theta^k(1-\theta)^{m-k}\,d\theta} \\ &= \frac{I(k + 1, m - k)}{I(k, m - k)}, \end{aligned} \]
Tip: A chance de o próximo ser um 1 é a média de todos os valores que o viés da moeda poderia ter, em que os valores que explicam melhor os dados contam mais.
Formal: Priori uniforme, \(k\) 1s entre \(m\).
em que \(I(a, b) = \int_0^1 \theta^a(1 - \theta)^b\,d\theta\), e o denominador é \(\mathbb P[S]\). A previsão é a média de \(\theta\), ponderada pela verossimilhança. Então a gente precisa de \(I\).

::: steps
**A afirmação.** \(I(a, b) = \dfrac{a!\,b!}{(a + b + 1)!}\), em que \(n! = 1 \cdot 2 \cdots n\) e \(0! = 1\).

Why: confira os casos pequenos. \(I(0, 0) = 1\), o quadrado de lado 1, e \(I(1, 1) = 1/6 = 1 \cdot 1/3!\).

**Por partes.** \(\int_0^1 u\,dv = [uv]_0^1 - \int_0^1 v\,du\), em que \([uv]_0^1\) é \(uv\) em 1 menos em 0. Tome \(u = (1 - \theta)^b\) e \(dv = \theta^a d\theta\), então \(v = \theta^{a+1}/(a + 1)\). Para \(b \ge 1\):
\[ \begin{aligned} I(a, b) &= \left[\frac{\theta^{a+1}}{a+1}(1-\theta)^b\right]_0^1 + \frac{b}{a + 1} I(a + 1, b - 1) \\ &= \frac{b}{a+1}\,I(a + 1, b - 1). \end{aligned} \]
Tip: Integrar por partes troca uma potência de \(1 - \theta\) por mais uma potência de \(\theta\), com um fator na frente. O termo de borda some porque é zero nas duas pontas.
Formal: Para \(b \ge 1\).

Why: é a regra do produto, integrada, e o colchete é 0 nas duas pontas. Cada passo leva uma potência de \(1-\theta\) para \(\theta\).

**Repita \(b\) vezes.** \(I(a, b) = \frac{b}{a+1}\cdot\frac{b-1}{a+2}\cdots\frac{1}{a+b}\,I(a + b, 0)\).

Why: até não sobrar potência de \(1-\theta\).

**Junte.** Os numeradores multiplicados dão \(b!\), os denominadores, \((a+b)!/a!\), e \(I(a+b, 0) = 1/(a+b+1)\). Então a afirmação vale.

Why: a última integral é a de uma potência pura.

**Divida.** \(\dfrac{I(k+1, m-k)}{I(k, m-k)} = \dfrac{(k+1)!\,(m-k)!}{(m+2)!}\cdot\dfrac{(m+1)!}{k!\,(m-k)!} = \dfrac{k+1}{m+2}\).

Why: quase tudo se cancela.
:::

\(\blacksquare\)

Isso é o add-one, exatamente. Uma palavra nunca vista em 200 mensagens de spam leva \(1/202 \approx 0.00495\), e não 0. A priori puxa a previsão para a média dela mesma, \(1/2\), e os dados passam por cima quando \(m\) cresce.

```python
import math
def I(a, b, n=100000):
    h = 1 / n
    return sum(((i + .5) * h)**a * (1 - (i + .5) * h)**b
               for i in range(n)) * h
print(round(I(1, 1), 5), round(1 / math.factorial(3), 5))
k, m = 0, 200
print(round(I(k + 1, m - k) / I(k, m - k), 5),
      round((k + 1) / (m + 2), 5))
```

Ele imprime:

```text
0.16667 0.16667
0.00495 0.00495
```

Uma integral numérica, com 100.000 fatias finas, concorda com a fórmula.
:::

::: fold O atalho: máximo a posteriori
Integrais assim raramente saem tão arrumadas. Um atalho popular fica com um parâmetro só, o de que a posteriori mais gosta: o **máximo a posteriori**, ou MAP.

::: formula
\[ \part{map}{\hat\theta_{\mathrm{MAP}}} \in \part{pick}{\operatorname*{argmax}_\theta} \left(\part{lik}{\log \mathbb P[S \mid \theta]} + \part{prior}{\log \mathbb P[\theta]}\right). \]

```python
import math
def score(th, k, m):
    <<lik|lik = k * math.log(th) + (m - k) * math.log(1 - th)>>
    <<prior|prior = math.log(1.6 if th >= 0.5 else 0.4)>>
    return lik + prior
grid = [i / 1000 for i in range(1, 1000)]
for k, m in ((3, 10), (30, 100)):
    <<map|best>> = <<pick|max(grid, key=lambda t: score(t, k, m))>>
    print(k, m, best)
```

```text
3 10 0.5
30 100 0.3
```

- lik: O quanto \(\theta\) combina com os dados.
  Here: 3 mensagens de spam em 10.
- prior: Um bônus para os valores em que você acreditava. O time de segurança acha que spam é mais da metade de todo o e-mail, então a priori deles para a fração de spam tem densidade 1,6 de 0,5 para cima e 0,4 para baixo (área total 1).
  Here: quatro vezes mais densa na metade de cima.
- pick: Pegue o melhor \(\theta\). \(\mathbb P[S]\) não tem \(\theta\), então a gente joga fora, e os logaritmos não mudam o vencedor.
  Here: uma grade de 999 valores.
- map: A estimativa MAP.
  Here: 0,5 com dez mensagens, embora a máxima verossimilhança diga 0,3. Com cem, os dados ganham.
- all: Máxima verossimilhança mais um bônus da priori: um regularizador outra vez.
  Here: com uma priori uniforme o bônus é constante, e o MAP é a máxima verossimilhança pura.
:::
:::

[[diagram:bayes]]

### Naive Bayes em código

Treinar é só contar. Prever soma logaritmos, para 200 fatores pequenos não arredondarem para 0.

::: fold O algoritmo, o custo dele e um desafio mão na massa
```
NaiveBayesTrain(S, d, α):
  for y in {0, 1}:
    m_y ← número de exemplos em S com rótulo y
    for j = 1..d:
      k ← número de exemplos com rótulo y e x_j = 1
      θ[j, y] ← (k + α) / (m_y + 2α)
  return θ

NaiveBayesPredict(θ, π, x):
  for y in {0, 1}:
    s[y] ← log(π_y)
    for j = 1..d:
      s[y] ← s[y] + log(θ[j, y]) if x_j = 1
                    else log(1 − θ[j, y])
  return 1 if s[1] > s[0] else 0
```

Aqui \(\pi_1 = \mathbb P[Y = 1]\) e \(\pi_0 = 1 - \pi_1\) são as frações dos dois tipos, conhecidas ou contadas. Se você quer a probabilidade de spam em vez do rótulo, pegue \(1/(1 + e^{s[0] - s[1]})\), que é a regra de Bayes com tudo dividido pelo numerador.

**Treinar** lê cada feature de cada exemplo uma vez: tempo \(O(md)\) e espaço \(O(d)\) para as \(2d\) contagens. **Prever** é \(O(d)\) por mensagem. Uma mensagem tem poucas palavras do dicionário, então dá para fazer melhor: calcule \(B_y = \sum_j \log(1 - \theta_{j,y})\) uma vez e depois, para cada palavra presente, some \(\log\theta_{j,y} - \log(1 - \theta_{j,y})\). Aí o tempo é o número de palavras da mensagem. E com \(\alpha > 0\) todo logaritmo é finito, então a quebra é impossível por construção. Não tem gradiente, não tem iteração, não tem nada para convergir: esse é o argumento computacional a favor dos modelos generativos.

Construa com a biblioteca padrão.

```python
import math

W = ["free", "prize", "click", "invoice",
     "meeting", "lunch", "winner"]
S = [({"free", "prize", "click"}, 1), ({"free", "click"}, 1),
     ({"prize", "click"}, 1), ({"free", "prize"}, 1),
     ({"meeting", "lunch"}, 0), ({"invoice", "meeting"}, 0),
     ({"lunch", "click"}, 0), ({"free", "lunch", "meeting"}, 0)]

def train(S, words, alpha): ...
def junk_probability(theta, prior, x, words): ...

if __name__ == "__main__":
    theta = train(S, W, 1)
    assert theta[("winner", 1)] == 1 / 6
    assert theta[("free", 0)] == 2 / 6
    p = junk_probability(theta, 0.5, {"winner", "click"}, W)
    assert round(p, 3) == 0.758
    p = junk_probability(theta, 0.5, {"lunch", "meeting"}, W)
    assert round(p, 3) == 0.008
    theta0 = train(S, W, 0)
    p = junk_probability(theta0, 0.5, {"free", "click"}, W)
    assert round(p, 3) == 0.98
```

1. Escreva `train`, que devolve um dicionário com chave `(word, label)`, e `junk_probability`, que trabalha em logaritmos e devolve \(\mathbb P[Y = 1 \mid x]\).
2. Com `alpha = 0`, o que `junk_probability` deve fazer com “winner, click”? Levantar um erro claro? Devolver `None`? Escreva por que cada escolha é pior que suavizar.
3. Reconstrua o mundo de 200 palavras do laboratório: a palavra \(j\) (a partir de 0), de posto \(r = j + 1\), tem frequência \(0.6\,r^{-0.8}\) no spam e \(0.15\,r^{-0.8}\) nas ok quando \(j\) é par, e o contrário quando é ímpar. Meça com que frequência a máxima verossimilhança quebra para \(m = 10, 30, 100, 300, 1000\) mensagens por tipo.
4. Acrescente o truque da previsão esparsa e confira que ele dá as mesmas probabilidades.

:::

::: fold Uma resposta para o passo 2 do desafio
Um erro trava o e-mail: a mensagem continua sem ser classificada. `None` empurra o problema para quem chamou, que agora precisa de uma regra para isso, em geral pior. E nenhum dos dois faz nada a respeito das respostas com certeza, os 0s e 1s que vêm de uma palavra que não foi vista numa das pilhas. A suavização tira os dois na fonte.
:::

::: fold Os dois certificados do laboratório num programa só
```python
import math
d, delta = 200, 0.05
def shares(m, a):
    return math.sqrt(math.log(4 * d / delta) / (2 * m)) \
        + a / (m + 2 * a)
def excess(m, a):
    return math.inf if a == 0 else (m / 4 + a * a) / (a * (m + a))
for m, a in ((600, 0), (600, 0.5), (600, 1), (400, 1), (600, 20)):
    print(m, a, round(shares(m, a), 4), round(excess(m, a), 4))
```

Ele imprime:

```text
600 0 0.0898 inf
600 0.5 0.0906 0.5004
600 1 0.0915 0.2512
400 1 0.1125 0.2519
600 20 0.1211 0.0444
```

O primeiro número é o quanto a fração de uma palavra pode ficar longe da verdade (meta 0,1), o segundo, o teto do custo extra médio de uma palavra (meta 0,4). Com contagens puras, as frações ficam perto e não há teto para palavras não vistas. Meia pseudo-contagem não basta. Rótulos de menos quebram o primeiro certificado, e pseudo-contagens demais também.
:::

### Onde o pessoal escorrega

::: questions
**Uma probabilidade 0 não é só uma probabilidade muito pequena?** Num produto ela é um veto, e num logaritmo é menos infinito. Para uma palavra rara, quando os dados são poucos o bastante, a máxima verossimilhança produz uma com probabilidade de pelo menos um meio, e aí o risco verdadeiro é infinito.

**A suavização não é uma gambiarra para os números ficarem mais bonitos?** Ela é máxima verossimilhança regularizada, e o add-one é a previsão de um bayesiano com priori uniforme. E vem com um teorema.

**Mais pseudo-contagens não são sempre mais seguras?** Até certo ponto, elas abaixam o teto do custo extra médio de uma palavra. Depois sobem o teto de novo, e sempre puxam toda estimativa para um meio. Com 600 rótulos por tipo, 20 pseudo-contagens quebram o certificado das frações no conserto.

**O naive Bayes supõe que as palavras são independentes?** Só **dado o rótulo**. “free” e “prize” andam juntas no e-mail todo, porque as duas são comuns no spam. A premissa é que, dentro do spam, uma não deixa a outra mais provável. Isso em geral continua sendo falso, e o naive Bayes muitas vezes funciona mesmo assim, porque um classificador só precisa que o lado certo ganhe, e não das probabilidades certas.

**A máxima verossimilhança é um princípio diferente do ERM?** Ela é o ERM com a perda log. Por isso pode fazer overfitting, e um regularizador ajuda.
:::

### Pegou a ideia?

Escreva as suas respostas, com os motivos, antes de abrir.

1. A palavra “unsubscribe” aparece em todas as 300 mensagens de spam que os seus usuários rotularam. Qual é a estimativa de máxima verossimilhança dela no spam, e o que acontece com o filtro da Ines numa mensagem de spam sem ela? Quanto o add-one estima no lugar? Que partes do teorema da pseudo-contagem cobrem essa palavra, e faz diferença a frequência verdadeira dela estar perto de 0 ou perto de 1?

::: fold Confira a resposta da pergunta 1
A estimativa é \(300/300 = 1\), então o fator de um “unsubscribe” que falta é \(1 - 1 = 0\). Uma mensagem de spam sem a palavra recebe probabilidade de spam exatamente 0, ou quebra o filtro se o lado ok também for 0. O add-one dá \(301/302 \approx 0.9967\). As partes (a) e (b) valem para toda frequência verdadeira de 0 a 1, e a parte (c) diz que a contagem pura tem custo médio infinito sempre que ela está estritamente no meio. O teorema não liga para qual ponta está perto: troque 0 por 1 (isto é, \(x\) por \(1 - x\) e \(\theta\) por \(1 - \theta\)) e nada muda. O teto dele se apoia em \(q(1-q)\), que desaba em qualquer das pontas, e as pseudo-contagens protegem as duas.
:::

2. Uma palavra aparece no spam com frequência verdadeira \(\theta^\star = 0.001\). (a) Até que \(m\) o resultado da palavra rara promete que a máxima verossimilhança tem risco verdadeiro infinito com probabilidade de pelo menos um meio? (b) Com \(m = 1{,}000\) e add-one, qual é o teto do excesso de risco esperado? (c) Com \(m = 1{,}000\) e \(\delta = 0.05\), pela parte (a) do teorema, quão longe de \(\theta^\star\) a estimativa add-one pode ficar, e por que isso é tão maior que o viés?

::: fold Confira a resposta da pergunta 2
(a) \(m \le \log 2/0.002 \approx 346.6\), então até 346. (b) \((1000 \cdot 0.001 \cdot 0.999 + 1)/1001 \approx 0.0020\) nats. (c) \(\sqrt{\log 40/2000} + 1/1002 \approx 0.0429 + 0.0010 = 0.0439\). O viés é no máximo 0,001. O resto é Hoeffding, que só sabe que cada observação fica entre 0 e 1, e não que a variância desta palavra é minúscula.
:::

### Problemas

**Problema 1 (uma largura viesada).** Sejam \(x_1, \dots, x_m\) i.i.d. gaussianas de centro \(\mu\) e variância \(\sigma^2\), e \(\hat\sigma^2 = \frac1m\sum_i(x_i - \hat\mu)^2\). Prove que \(\mathbb E[\hat\sigma^2] = \frac{m-1}{m}\sigma^2\), ou seja, que o estimador é viesado, e ache um múltiplo de \(\hat\sigma^2\) que seja não viesado. Tente antes de abrir qualquer coisa.

::: fold Uma dica
Divida cada \(x_i - \mu\) passando por \(\hat\mu\), como na prova do MLE gaussiano, e depois tire as esperanças. Qual é a variância de \(\hat\mu\)?
:::

::: fold Solução do problema 1
A divisão, com o \(\mu\) verdadeiro como centro, diz \(\sum_i (x_i - \hat\mu)^2 = \sum_i (x_i - \mu)^2 - m(\hat\mu - \mu)^2\). Tire as esperanças. Cada \(\mathbb E[(x_i - \mu)^2]\) é \(\sigma^2\), e \(\mathbb E[(\hat\mu - \mu)^2] = \operatorname{Var}[\hat\mu] = \sigma^2/m\) (lição 4). Então a esperança da soma é \(m\sigma^2 - \sigma^2\), e \(\mathbb E[\hat\sigma^2] = \frac{m-1}{m}\sigma^2\). Para \(m \ge 2\), o múltiplo não viesado é \(\frac{m}{m-1}\hat\sigma^2\), que divide por \(m - 1\) em vez de \(m\). \(\blacksquare\)
:::
