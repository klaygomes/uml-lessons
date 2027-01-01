# PAC-Bayes

## Confie, depois confira

“Certifique *isso*”, diz o seu time, todo satisfeito.

O filtro dá a cada mensagem um **score de spam** entre 0 e 1: quanto maior, mais cara de spam. O último passo dele escolhe um **limiar** \(t\) e diz spam quando o score chega lá. Os limiares são escritos com nove casas decimais, então há um bilhão para escolher.

O time já tinha os seus favoritos muito antes do e-mail desta semana. O limiar do ano passado era 0,60 e, em todos os anos de registro, o limiar certo nunca se afastou mais de 0,05 num ano. Então eles anotaram, antes de um único rótulo novo, que 99% da confiança deles está espalhada por igual de 0,55 a 0,65, e o último 1%, por igual no controle inteiro.

[[diagram:dial]]

Depois chegaram 650 mensagens rotuladas. O time olhou, e agora não quer escolher um limiar só. Para cada mensagem, eles sorteiam um ao acaso na janela de 0,60 a 0,64 e deixam que ele decida. Chamam isso de **o comitê**. Um spammer que fique cutucando o filtro não aprende nada preciso, e cada resposta continua vindo de uma regra que dá para ler.

O revisor da [lição 7a](../../07a-nonuniform-learnability/3-page/3-page.html) oferece o trato de sempre. O filtro só vai para o ar com um **certificado**: um teto para o **risco verdadeiro**, a chance de a próxima mensagem sair com o rótulo errado, que vale a não ser num sorteio azarado de rótulos, no máximo 5 sorteios em 100. O teto tem que ser 0,13 ou menos.

Os dois certificados mais à mão dizem que não. O certificado que conta a classe cobra por todo o bilhão de limiares e chega a 0,166. O certificado da [lição 7b](../../07b-description-length/3-page/3-page.html) até lê a confiança, mas um limiar de cada vez, e cada limiar fica com menos que um centésimo de milionésimo dela: 0,147 no melhor caso.

::: fold A aritmética por trás desses dois números
O certificado da [lição 4](../../04-uniform-convergence/3-page/3-page.html) para uma classe finita soma a mesma margem a toda hipótese, \(\sqrt{\log(2|\mathcal H|/\delta)/(2m)}\). Aqui, \(|\mathcal H|\) é um bilhão, \(m = 650\) exemplos rotulados, \(\delta = 0.05\), e \(\log\) é o logaritmo natural. A margem é a mesma para todo limiar, então também cobre qualquer média deles, o comitê inclusive. Só que ela ignora completamente a confiança do time.

O da lição 7b dá a uma hipótese \(h\), com confiança \(w(h)\), a margem \(\sqrt{(\log(1/w(h)) + \log(2/\delta))/(2m)}\), pequena quando a confiança é grande. Ele certifica uma hipótese de cada vez, e cada limiar da faixa fica com só \(0.99/10^8 + 0.01/10^9 \approx 9.9 \times 10^{-9}\).

Nos rótulos desta semana, o comitê erra 2,94% dos exemplos, e o melhor limiar sozinho, 1,69%.

```python
from math import log, sqrt
m, delta, N = 650, 0.05, 10**9
uc = sqrt(log(2 * N / delta) / (2 * m))
w = 0.99 / 10**8 + 0.01 / N
occam = sqrt((log(1 / w) + log(2 / delta)) / (2 * m))
print(round(uc, 3), round(0.0294 + uc, 3))
print(round(log(1 / w), 1), round(occam, 3))
print(round(0.0169 + occam, 3), round(0.0294 + occam, 3))
```

Ele imprime `0.137 0.166`, depois `18.4 0.13`, depois `0.147 0.16`. A margem da lição 4 é 0,137, então o comitê ganha um certificado de 0,166. A confiança num limiar só custa \(\log(1/w) = 18.4\) na fórmula da lição 7b, a margem dele é 0,130, e o melhor limiar sozinho fica com 0,147; a média dos certificados da lição 7b sobre o comitê dá 0,160. Todo número passa de 0,13.
:::

O último quebra-cabeça do curso: **como é que a confiança que você anotou antes do e-mail vira uma promessa sobre uma mistura que você escolheu depois dele?** Tente você a jogada.

## Dez fichas antes do e-mail

Encolha o bilhão para cinco limiares redondos: 0,50; 0,55; 0,60; 0,65 e 0,70. A sua confiança são **dez fichas**: coloque as fichas sem nenhum e-mail à vista e depois mude as fichas de lugar quando ele chegar.

Mudar não é de graça. Cada ficha olha para a pilha em que está agora e pergunta quantas vezes essa pilha cresceu. De 2 fichas para 6 são 3 vezes, então cada uma dessas 6 fichas paga \(\log 3 = 1.10\), o logaritmo natural. Uma ficha numa pilha que encolheu recebe um pouco de volta. **O preço da sua mudança é a média das dez fichas.**

E com que frequência uma distribuição de fichas erra? Cada mensagem pega uma ficha ao acaso e consulta o filtro dela. Então a parcela de erros da mistura é a média das parcelas dos filtros, ficha por ficha.

[[lab-chips]]

Três coisas saíram das suas próprias mãos. Uma mistura que sorteia um filtro por mensagem é só uma média, então nunca comete menos erros que o melhor filtro dela. (Uma votação, como no boosting, é outro bicho, e a promessa desta lição não é sobre ela.) Manter vários filtros em jogo pode sair muito mais barato que jogar tudo num só. E um filtro que começou sem ficha nenhuma não se compra por preço nenhum.

## O mesmo jogo, com nomes

::: guess
Duas pessoas querem um preço mais baixo. A primeira vê o e-mail e depois muda as fichas dela. A segunda vê o e-mail e depois “corrige” onde as fichas dela estavam antes de o e-mail chegar. O certificado de quem ainda merece confiança?

- Os dois, o preço se calcula do mesmo jeito: A conta é a mesma. O significado não: as pilhas de partida da segunda agora sabem as respostas.
+ Só o da primeira: Isso. Mudar depois de olhar é permitido, e você paga por isso. As pilhas de partida têm que ser inocentes quanto ao e-mail.
- Nenhum, os dois espiaram: Espiar e depois mudar é exatamente o que é aprender. Só um dos dois escondeu a mudança.

---

Você já viu isso duas vezes. Na [lição 1](../../01-learning-needs-a-bias/3-page/3-page.html), uma classe escolhida depois de ver os rótulos sempre podia ser feita para caber neles. Na [lição 7a](../../07a-nonuniform-learnability/3-page/3-page.html), pesos escritos antes dos rótulos eram um compromisso, e pesos ajustados a eles, só torcida. O teorema vai se apoiar nisso num movimento preciso.
:::

As suas fichas de partida são uma **priori** \(P\): uma distribuição de probabilidade sobre a classe \(\mathcal H\), um número \(P(h) \ge 0\) para cada hipótese, somando 1, **fixada antes de as mensagens rotuladas serem sorteadas**. O número \(P(h)\) é a **nota a priori** de \(h\). Os pesos da lição 7b já são quase prioris: somam no máximo 1, e dividir cada um pelo total só os deixa maiores.

As suas fichas depois do e-mail são uma **posterior** \(Q\): qualquer distribuição sobre \(\mathcal H\), escolhida como você quiser, olhando ou não. O nome vem da estatística bayesiana, mas aqui não se usa regra de Bayes nenhuma.

::: /guess

O filtro que sorteia um \(h\) novo de \(Q\) para cada mensagem e responde \(h(x)\) é o **preditor de Gibbs** de \(Q\). O comitê do time é um deles. O **comitê pequeno** também: as fichas do time, 1, 2, 4, 2, 1, mudadas para 6 em 0,60 e 4 em 0,65.

O risco de um preditor de Gibbs é a média que você conheceu com as fichas. Aqui, \(L_S(h)\) é o **risco empírico** de \(h\), a parcela das \(m\) mensagens rotuladas \(S\) que ele erra, e \(L_{\mathcal D}(h)\) é o risco verdadeiro em e-mail da distribuição \(\mathcal D\).

\[ \begin{aligned} L_S(Q) &= \mathbb E_{h \sim Q}\big[L_S(h)\big], \\ L_{\mathcal D}(Q) &= \mathbb E_{h \sim Q}\big[L_{\mathcal D}(h)\big]. \end{aligned} \]
Tip: O risco de um filtro aleatorizado, nos rótulos ou em e-mail novo, é a média dos riscos dos membros, cada um pesado pela chance de ser sorteado.
Formal: \(\mathbb E_{h \sim Q}\) é a média sobre uma hipótese \(h\) sorteada de \(Q\).

::: fold De onde vêm as médias, conferidas jogando o dado
Para dar nota a uma previsão qualquer, pegue a **perda** da [lição 3](../../03-a-formal-learning-model/3-page/3-page.html): \(\ell(h, z)\), um número em \([0, 1]\) que diz o quanto \(h\) se saiu mal no exemplo \(z = (x, y)\), uma mensagem e o rótulo dela. Aqui é a perda 0-1, 1 num erro. A perda de \(Q\) em \(z\) tira a média sobre o sorteio:

\[ \ell(Q, z) = \mathbb E_{h \sim Q}\big[\ell(h, z)\big] = \sum_{h \in \mathcal H} Q(h)\, \ell(h, z). \]
Tip: A chance de a hipótese que o filtro calhar de sortear errar este exemplo.

Digamos que o limiar \(h_t\) responda spam (1) quando o score \(s\) é pelo menos \(t\): \(h_t(s) = \mathbb 1[s \ge t]\), em que \(\mathbb 1[\cdot]\) vale 1 quando a afirmação lá dentro é verdadeira e 0 quando é falsa. Uma mensagem de score 0,63 rotulada ok é julgada errado por \(h_{0.60}\) e certo por \(h_{0.65}\), então, para o comitê pequeno, \(\ell(Q, z) = 0.6 \times 1 + 0.4 \times 0 = 0.6\).

Tire a média de \(\ell(Q, z)\) sobre um exemplo novo e você tem \(L_{\mathcal D}(Q)\); tire a média sobre \(S = (z_1, \dots, z_m)\) e tem \(L_S(Q)\). As duas médias podem ser tiradas em qualquer ordem (todos os termos são não negativos, e \(Q\) não depende do exemplo novo), e daí sai a linha de cima.

Dá para conferir num mundo em que a gente sabe a verdade. Os scores se espalham por igual em \([0, 1]\). Uma mensagem é spam exatamente quando o score é pelo menos 0,62, só que 2% dos rótulos vêm trocados. O aprendiz não sabe nada disso. Um limiar \(t\) discorda do corte verdadeiro num trecho de comprimento \(|t - 0.62|\), onde erra com chance 0,98, e no resto erra com chance 0,02:

\[ L_{\mathcal D}(h_t) = 0.02 + 0.96\,|t - 0.62|. \]
Tip: Todo limiar paga os 2% de rótulos trocados, mais 96 pontos de erro por unidade de distância do corte verdadeiro.

| limiar \(t\) | 0,50 | 0,55 | 0,60 | 0,65 | 0,70 |
|---|---|---|---|---|---|
| risco verdadeiro \(L_{\mathcal D}(h_t)\) | 0,1352 | 0,0872 | 0,0392 | 0,0488 | 0,0968 |
| fichas do time | 1 | 2 | 4 | 2 | 1 |
| risco empírico \(L_S(h_t)\), nesta semana | 0,1446 | 0,0846 | 0,0415 | 0,0431 | 0,0985 |

Então o risco verdadeiro do comitê pequeno é \(0.6 \times 0.0392 + 0.4 \times 0.0488 = 0.0430\), e o risco empírico, \(0.6 \times 0.0415 + 0.4 \times 0.0431 = 0.0422\). O primeiro programa roda o filtro que joga o dado em 200.000 mensagens novas.

```python
import random
rng = random.Random(1)
rules = [0.50, 0.55, 0.60, 0.65, 0.70]
Q = [0, 0, 0.6, 0.4, 0]
L_D = [0.02 + 0.96 * abs(t - 0.62) for t in rules]
mistakes, n = 0, 200_000
for _ in range(n):
    s = rng.random()
    y = int(s >= 0.62) ^ (rng.random() < 0.02)
    t = rng.choices(rules, Q)[0]
    mistakes += int(s >= t) != y
L_D_Q = sum(q * l for q, l in zip(Q, L_D))
print(round(mistakes / n, 4), round(L_D_Q, 4))
```

Ele imprime `0.0426 0.043`: o filtro que joga um dado por mensagem erra na taxa que a média ponderada prevê, a menos do ruído da simulação. (O `^` troca o rótulo do corte verdadeiro quando a moeda dos 2% sai.) O segundo trecho sorteia os 650 rótulos desta semana e calcula os riscos empíricos da tabela e do comitê.

```python
import random
rng = random.Random(2026)
S = []
for _ in range(650):
    s = rng.random()
    y = int(s >= 0.62) ^ (rng.random() < 0.02)
    S.append((s, y))
rules = [0.50, 0.55, 0.60, 0.65, 0.70]
Q = [0, 0, 0.6, 0.4, 0]
L_S = [sum((s >= t) != y for s, y in S) / len(S)
       for t in rules]
L_S_Q = sum(q * l for q, l in zip(Q, L_S))
print([round(l, 4) for l in L_S], round(L_S_Q, 4))
```

Ele imprime `[0.1446, 0.0846, 0.0415, 0.0431, 0.0985] 0.0422`, a última linha da tabela e o risco empírico do comitê pequeno.

[[diagram:gibbs]]

O risco verdadeiro do comitê está acima dos 0,0392 de \(h_{0.60}\): uma média nunca fica abaixo do menor termo. Misturar não baixa o erro. O que a mistura pode baixar é o preço.
:::

Esse pedágio médio, o preço da sua mudança, também tem nome.

**Definição (entropia relativa).** Para distribuições \(Q\) e \(P\) sobre uma classe enumerável \(\mathcal H\) (finita, ou que dá para listar como \(h_1, h_2, \dots\)), a **entropia relativa** de \(Q\) para \(P\) é

::: formula
\[ \part{all}{D(Q \| P)} = \part{sum}{\sum_{h \,:\, \part{support}{Q(h) > 0}}} \part{q}{Q(h)} \, \part{log}{\log \part{ratio}{\frac{Q(h)}{P(h)}}} \]

```python
from math import log
P = [0.1, 0.2, 0.4, 0.2, 0.1]
Q = [0, 0, 0.6, 0.4, 0]
D = <<sum|sum(
    <<q|q>> * <<log|log(<<ratio|q / p>>)>>
    for q, p in zip(Q, P)
    <<support|if q > 0>>)>>
print(round(D, 4))
```

```text
0.5205
```

- ratio: Quantas vezes a pilha cresceu: a sua crença em \(h\) depois, dividida pela de antes.
  Here: 0,6 sobre 0,4 é 1,5 no limiar 0,60, e 0,4 sobre 0,2 é 2 no 0,65.
- log: O logaritmo natural transforma “vezes” em pedágio. Crescer dá um número positivo, encolher dá um negativo, sem mudança dá zero.
  Here: \(\log 1.5 = 0.405\) e \(\log 2 = 0.693\).
- q: Pese cada pedágio pela parcela de fichas que está naquela pilha.
  Here: \(0.6 \times 0.405\) e \(0.4 \times 0.693\).
- support: Os dois-pontos se leem “tais que”: conte só as hipóteses que a posterior usa.
  Here: as outras três saem.
- sum: Some tudo: é o pedágio médio.
  Here: \(0.243 + 0.277\).
- all: A barra dupla separa as duas distribuições, e a ordem importa: a média é tirada sob a primeira.
  Here: o comitê pequeno paga 0,5205.
:::

e \(D(Q \| P) = +\infty\) se algum \(h\) tem \(Q(h) > 0\) mas \(P(h) = 0\): um limiar em que você não pôs ficha e agora quer, e não há preço que pague isso.

Em palavras simples, **a entropia relativa é o quanto a sua crença se afastou da sua confiança.** Você a conheceu na [lição 24a](../../24a-maximum-likelihood/3-page/3-page.html), escrita \(D_{\mathrm{RE}}\), como uma surpresa a mais. Ela também se chama divergência de Kullback–Leibler.

::: fold O preço nunca é negativo, e dá para estimar sorteando
**Ele é pelo menos 0, e é 0 exatamente quando \(Q = P\).** A lição 24a provou isso para conjuntos finitos, e a prova passa palavra por palavra para os enumeráveis. O motor dela é \(\log u \le u - 1\) para todo \(u > 0\), com igualdade só em \(u = 1\): aplique a \(u = P(h)/Q(h)\) dentro de \(-D(Q\|P)\).

Por ser uma média sob \(Q\), o preço também pode ser estimado como qualquer média: sorteie muitas hipóteses de \(Q\), tome \(\log(Q(h)/P(h))\) de cada uma e tire a média.

```python
import random
from math import log
P = [0.1, 0.2, 0.4, 0.2, 0.1]
Q = [0, 0, 0.6, 0.4, 0]
D = sum(q * log(q / p) for q, p in zip(Q, P) if q > 0)
rng, n = random.Random(2), 100_000
draws = rng.choices(range(5), Q, k=n)
estimate = sum(log(Q[i] / P[i]) for i in draws) / n
print(round(D, 4), round(estimate, 4))
```

Ele imprime `0.5205 0.5209`: a soma exata e a média sobre 100.000 sorteios simulados do comitê.
:::

::: talk
**Priori:** Eu fui escrita antes de qualquer e-mail. Não sei nada sobre esta semana.

**Posterior:** E eu li os 650 rótulos. Posso sentar onde eu quiser.

**Priori:** Pode. Mas cada passo para longe de mim vai para a conta.

**Posterior:** Então, se eu não sair do lugar, não pago nada.

**Priori:** Nada pela mudança. Mas aí os meus erros continuam sendo os seus.
:::

## Por que espalhar sai mais barato

Aqui vai o fato que faz o comitê caber no bolso. Suponha que você fique só com algumas hipóteses, um conjunto \(A\), nas mesmas proporções que elas tinham antes, e largue o resto.

**Lema (a priori restrita).** Seja \(A \subseteq \mathcal H\) (leia “\(A\) é um subconjunto de \(\mathcal H\)”), com confiança a priori \(P(A) = \sum_{h \in A} P(h) > 0\), e seja \(Q_A(h) = P(h)/P(A)\) em \(A\) e 0 fora. Então

\[ D(Q_A \| P) = \log \frac{1}{P(A)}. \]
Tip: Mantenha um conjunto nas proporções antigas, e o preço inteiro é o log de um sobre a confiança que o conjunto tinha.

*Prova.* Todo \(h\) de \(A\) cresceu pelo mesmo fator, \(1/P(A)\). Então todo pedágio é \(\log(1/P(A))\), e as parcelas de fichas somam 1. \(\blacksquare\)

**Mantenha as proporções antigas, e o que você paga depende de quão pouco da confiança antiga ainda está usando.** Fique com uma hipótese sozinha, e o preço é \(\log(1/P(h))\), que é exatamente o que a lição 7b cobrava dela. Fique com várias, e a confiança delas se soma primeiro.

Agora, o bilhão. A confiança do time é plana dentro da faixa, então “todo limiar da janela com a mesma frequência” é a priori restrita à janela. A janela guarda \(0.99 \times 0.04/0.1 + 0.01 \times 0.04 = 0.3964\) da confiança: preço \(\log(1/0.3964) = 0.93\). Um limiar da faixa guarda cerca de um centésimo de milionésimo: preço 18,4.

[[diagram:relative-entropy]]

::: fold O lema nos cinco limiares redondos, em código
Fique com \(\{h_{0.60}, h_{0.65}\}\), que tinha confiança \(0.4 + 0.2 = 0.6\): a posterior é \((2/3, 1/3)\) nos dois, e o preço é \(\log(1/0.6) = 0.5108\). Fique só com \(h_{0.65}\), de priori 0,2, e é \(\log 5 = 1.6094\).

```python
from math import log
P = [0.1, 0.2, 0.4, 0.2, 0.1]
A = [2, 3]
P_A = sum(P[i] for i in A)
Q = [P[i] / P_A if i in A else 0 for i in range(5)]
D = sum(q * log(q / p) for q, p in zip(Q, P) if q > 0)
print([round(q, 4) for q in Q])
print(round(D, 4), round(log(1 / P_A), 4))
print(round(log(1 / P[3]), 4))
```

Ele imprime `[0, 0, 0.6667, 0.3333, 0]`, depois `0.5108 0.5108`, depois `1.6094`.
:::

### Estique a janela

A janela é a sua posterior, sobre o bilhão inteiro de limiares. Dê o seu palpite primeiro e depois arraste a janela.

[[lab]]

Nos rótulos desta semana, a faixa inteira tem risco empírico 0,0471 e entropia relativa 0,009. A janela de largura 0,04 tem 0,0294 e 0,925, a janela de largura 0,01 tem 0,0201 e 2,31, e um limiar sozinho, 0,0169 e 18,4. Um número cai conforme você aperta, o outro sobe. Um certificado tem que pesar os dois.

## A promessa

Aqui está ela. **A não ser num sorteio azarado de rótulos, de chance no máximo \(\delta\), e para todas as posteriores de uma vez, o risco verdadeiro é no máximo o risco empírico mais uma margem que cresce com o preço.**

O programa debaixo da fórmula experimenta primeiro no comitê pequeno, 6 fichas em 0,60 e 4 em 0,65. Esse comitê erra 4,22% dos rótulos, e o preço dele é 0,5205. E este e-mail fomos nós que montamos, com scores espalhados por igual, spam de 0,62 para cima e 2% dos rótulos trocados, então podemos espiar os riscos verdadeiros.

**Teorema (PAC-Bayes).** Seja \(\mathcal D\) uma distribuição qualquer sobre exemplos \(z\) de um conjunto \(Z\), \(\mathcal H\) uma classe de hipóteses enumerável, \(\ell: \mathcal H \times Z \to [0, 1]\) uma perda (entram uma hipótese e um exemplo, sai um número de 0 a 1), \(P\) uma priori sobre \(\mathcal H\) fixada antes dos dados, \(\delta \in (0, 1)\) e \(m \ge 2\). Então, com probabilidade pelo menos \(1 - \delta\) sobre uma sequência de treino i.i.d. \(S \sim \mathcal D^m\) (\(m\) sorteios independentes de \(\mathcal D\)), toda posterior \(Q\) sobre \(\mathcal H\), inclusive as que dependem de \(S\), satisfaz

::: formula
\[ \part{true}{L_{\mathcal D}(Q)} \le \part{emp}{L_S(Q)} + \part{root}{\sqrt{\part{over}{\frac{\part{price}{D(Q \| P)} + \part{conf}{\log(m/\delta)}}{2(m - 1)}}}} \]

```python
from math import log, sqrt
m, delta = 650, 0.05
L_S_Q, D = 0.0422, 0.5205
total = <<price|D>> + <<conf|log(m / delta)>>
margin = <<root|sqrt(
    <<over|total / (2 * (m - 1))>>)>>
print(round(<<emp|L_S_Q>> + margin, 4))
```

```text
0.1299
```

- price: O preço da sua mudança, o número das fichas.
  Here: 0,5205 para o comitê pequeno.
- conf: Um segundo preço, pela certeza. Peça um \(\delta\) menor, a chance de um sorteio azarado, e ele cresce.
  Here: \(\log(650/0.05) = 9.47\).
- over: Divida o total pelos rótulos. Mais rótulos, menos por rótulo.
  Here: \(9.99 / 1298\).
- root: Tire a raiz quadrada: esta é a margem. Ela encolhe mais ou menos como um sobre a raiz de \(m\).
  Here: 0,0877.
- emp: Some ao que você viu, a parcela de erros da mistura nos rótulos.
  Here: \(0.0422 + 0.0877\).
- true (no code): A soma é um teto para o risco verdadeiro da mistura. O programa não consegue calcular o lado esquerdo: fora do nosso mundo de brinquedo, ninguém conhece \(\mathcal D\).
  Here: o risco verdadeiro do comitê pequeno é no máximo 0,1299, a não ser que esses 650 rótulos tenham sido um sorteio azarado.
- all: Os erros vistos, mais uma margem feita de dois preços, o da mudança e o da confiança.
  Here: um tiquinho abaixo dos 0,13 do revisor.
:::

Leia “toda posterior” duas vezes: você pode encarar os rótulos e escolher a sua favorita.

Agora o comitê de verdade. O risco empírico dele é 0,0294, e o preço, 0,9253, então o certificado é **0,119**. O revisor pode assinar. (No nosso mundo de brinquedo, onde dá para espiar, o risco verdadeiro dele é 0,0296.)

::: fold O certificado do comitê, calculado
O trecho aproxima o risco empírico da janela, uma média sobre os limiares dela, numa grade de 4.001 deles, e tira o preço do lema. A distância média de um limiar da janela até 0,62 é 0,01, então o risco verdadeiro é \(0.02 + 0.96 \times 0.01 = 0.0296\).

```python
import random
from math import log, sqrt
rng, S = random.Random(2026), []
for _ in range(650):
    s = rng.random()
    S.append((s, int(s >= 0.62) ^ (rng.random() < 0.02)))
def L_S(t):
    return sum((s >= t) != y for s, y in S) / len(S)
window = [0.60 + k / 100_000 for k in range(4001)]
L_S_Q = sum(map(L_S, window)) / len(window)
P_window = 0.99 * 0.04 / 0.1 + 0.01 * 0.04
D = log(1 / P_window)
gap = sqrt((D + log(650 / 0.05)) / (2 * 649))
print(round(L_S_Q, 4), round(D, 4), round(L_S_Q + gap, 4))
```

Ele imprime `0.0294 0.9253 0.1189`.
:::

::: fold Veja a promessa se cumprir por 2.000 semanas
Cada semana simulada abaixo sorteia 100 rótulos (um orçamento menor, então as margens são mais largas) e só então escolhe uma posterior a partir dos dados: ela inclina a priori para os limiares de risco empírico baixo, \(Q(h) \propto P(h)e^{-50 L_S(h)}\), em que \(\propto\) se lê “proporcional a” (reescale os pesos para somarem 1). A semana falha se o risco verdadeiro passar do certificado.

```python
import random
from math import exp, log, sqrt
rules = [0.50, 0.55, 0.60, 0.65, 0.70]
P = [0.1, 0.2, 0.4, 0.2, 0.1]
L_D = [0.02 + 0.96 * abs(t - 0.62) for t in rules]
m, rng, worst, fails = 100, random.Random(3), 0.0, 0
for week in range(2000):
    xs = [rng.random() for _ in range(m)]
    S = [(s, int(s >= 0.62) ^ (rng.random() < 0.02)) for s in xs]
    L_S = [sum((s >= t) != y for s, y in S) / m for t in rules]
    w = [p * exp(-50 * l) for p, l in zip(P, L_S)]
    Q = [x / sum(w) for x in w]
    D = sum(q * log(q / p) for q, p in zip(Q, P))
    gap = sqrt((D + log(m / 0.05)) / (2 * (m - 1)))
    excess = sum(q * (a - b) for q, a, b in zip(Q, L_D, L_S))
    fails += excess > gap
    worst = max(worst, excess / gap)
print(fails / 2000, round(worst, 2))
```

Ele imprime `0.0 0.26`. Em 2.000 semanas o certificado não falhou nenhuma vez, e na pior semana o risco verdadeiro usou só cerca de um quarto da margem. O teorema permite falhar em 5% das semanas, e este falha muito menos que isso. O certificado tem que valer para toda distribuição, e numa amigável como esta ele é cauteloso.
:::

Os certificados da classe finita e do comprimento de descrição estão dentro deste: ponha todas as fichas numa hipótese só e o formato deles volta, um pouco mais frouxo.

::: fold Os certificados antigos, recuperados
Com a posterior toda numa hipótese, o preço é \(\log(1/P(h))\).

[[diagram:special-cases]]

**Uma classe finita sem preferência.** Seja \(\mathcal H\) finita, a priori uniforme, \(P(h) = 1/|\mathcal H|\), e a posterior toda na hipótese \(h_S\) devolvida por um aprendiz qualquer, digamos o ERM, a minimização do risco empírico da [lição 2](../../02-a-gentle-start/3-page/3-page.html). Então \(D = \log|\mathcal H|\), o preditor de Gibbs é o próprio \(h_S\), e, com probabilidade pelo menos \(1 - \delta\),

\[ L_{\mathcal D}(h_S) \le L_S(h_S) + \sqrt{\frac{\log|\mathcal H| + \log(m/\delta)}{2(m-1)}}. \]
Tip: Sem favoritos, comprometer-se com uma hipótese custa o log do tamanho da classe, como nas lições 2 e 4.

Este é o formato da lição 4, \(\sqrt{\log(2|\mathcal H|/\delta)/(2m)}\), com \(\log(m/\delta)\) no lugar de \(\log(2/\delta)\) e \(m - 1\) no lugar de \(m\). Para o bilhão de limiares com 650 rótulos, as margens são 0,1525 e 0,137. O PAC-Bayes paga um pouco mais, o \(\log m\) que custa um lema generoso da prova.

**Comprimento de descrição.** Seja \(d\) uma linguagem de descrição livre de prefixo para \(\mathcal H\), como na lição 7b, com \(|h|\) o comprimento da descrição de \(h\) em bits. Pela desigualdade de Kraft, \(K = \sum_h 2^{-|h|} \le 1\), então \(P(h) = 2^{-|h|}/K\) é uma priori, e \(P(h) \ge 2^{-|h|}\). Ponha a posterior num \(h\) sozinho qualquer: o preço dele é \(\log(1/P(h)) \le |h| \log 2\), e o teorema dá, para todo \(h \in \mathcal H\) ao mesmo tempo,

\[ L_{\mathcal D}(h) \le L_S(h) + \sqrt{\frac{|h|\log 2 + \log(m/\delta)}{2(m-1)}}. \]
Tip: Uma hipótese que gasta mais bits para ser escrita paga mais para ser escolhida: é a navalha de Occam da lição 7b.

A cota da lição 7b arredondava \(|h|\log 2\) para cima até \(|h|\), então cobrava 7 pela lista de decisão de 7 bits, e não 4,85. Aquela lista, com risco empírico 0,17 em 100 rótulos, ficava em 0,401 lá; aqui fica em 0,421.

```python
from math import log, sqrt
def pac_bayes_gap(D, m, delta=0.05):
    return sqrt((D + log(m / delta)) / (2 * (m - 1)))
m, N = 650, 10**9
finite = sqrt(log(2 * N / 0.05) / (2 * m))
print(round(pac_bayes_gap(log(N), m), 4), round(finite, 4))
occam = sqrt((7 + log(2 / 0.05)) / (2 * 100))
print(round(0.17 + pac_bayes_gap(7 * log(2), 100), 3),
      round(0.17 + occam, 3))
```

Ele imprime `0.1525 0.137` e depois `0.421 0.401`.
:::

## Por que é verdade

Você não pode rodar a [desigualdade de Hoeffding](../../04-uniform-convergence/3-page/3-page.html) na sua posterior: ela precisa de uma hipótese escolhida antes dos dados, e a sua posterior não foi. Então **teste a priori, e deixe toda posterior pegar o resultado emprestado.** São três movimentos.

**Movimento 1: dê nota ao sorteio de rótulos.** A *bajulação* de um limiar é o risco verdadeiro dele menos o risco nos rótulos. Conte só a bajulação: onde os rótulos foram duros com ele, escreva zero. (É a **parte positiva** da diferença.) A nota dele é \(2(m-1)\) vezes a bajulação ao quadrado. Agora eleve \(e\) a cada nota e tire a média com as parcelas da priori, antes de alguém escolher qualquer coisa.

**Movimento 2: essa média raramente é grande.** A priori foi fixada antes, então as parcelas dela são simples constantes, e Hoeffding segura cada \(e^{\text{nota}}\) em no máximo \(m\), na média de todos os sorteios de rótulos. Então a média da priori fica abaixo de \(m/\delta\), a não ser numa parcela \(\delta\) de sorteios azarados. (No sorteio desta semana, com as fichas do time, é cerca de 1,01. O limite é 13.000.)

**Movimento 3: qualquer posterior pode pegar emprestado.** Neste não tem sorte envolvida, então experimente com fichas. Dê aos cinco limiares as notas que quiser, digamos 1,0; 0,3; 2,0; 1,5; 0,2. Mude as fichas do time para 6 em 0,60 e 4 em 0,65. Agora as suas fichas têm média \(0.6 \times 2.0 + 0.4 \times 1.5 = 1.80\), e a mudança custou 0,52, o que deixa 1,28. Só com as fichas antigas, tire o log da média de \(e^{\text{nota}}\): dá 1,51. E 1,28 fica abaixo de 1,51. Nenhuma mudança de fichas passa disso (a melhor de todas, a fileira de baixo da figura, com fichas cortadas em frações, só chega a encostar):

\[ \mathbb E_{h \sim Q}\big[g(h)\big] - D(Q\|P) \le \log \mathbb E_{h \sim P}\big[e^{g(h)}\big]. \]
Tip: A nota média g das suas fichas novas, menos o preço da mudança, é no máximo o log da média, nas fichas antigas, de e elevado à nota.

O motivo cabe em três linhas. A nota de uma ficha menos o pedágio dela é um logaritmo só, \(\log(e^{g} \times \text{antes}/\text{depois})\). Uma média de logs é no máximo o log da média. Dentro dessa média o “depois” se cancela, e o que resta é no máximo a média de \(e^{g}\) nas fichas antigas.

[[diagram:change-of-measure]]

**Agora ponha a nota do movimento 1 no lugar de \(g\).** Num sorteio de sorte, o lado direito fica abaixo de \(\log(m/\delta)\). Então a nota média de toda posterior fica abaixo do preço dela mais \(\log(m/\delta)\). Divida por \(2(m-1)\): isso limita a média da bajulação *ao quadrado*. Tire a raiz (o quadrado de uma média é no máximo a média dos quadrados), e a bajulação média fica abaixo de

\[ \sqrt{\frac{D(Q\|P) + \log(m/\delta)}{2(m-1)}}. \]
Tip: A margem do teorema: o movimento 3 trouxe o preço, e o movimento 2, o log de m sobre delta.

O risco verdadeiro menos o risco nos rótulos é no máximo a bajulação média, e esse é o teorema.

Os blocos dobrados justificam cada linha. São o trecho mais puxado e podem esperar.

::: fold Quatro ferramentas: Markov, Jensen duas vezes, Hoeffding e a área debaixo de uma cauda
A prova usa quatro fatos sobre médias. Dois você conheceu na lição 4; os outros dois são novos.

**Desigualdade de Markov** (lição 4). Para uma variável aleatória \(Z \ge 0\) e qualquer \(a > 0\),

\[ \mathbb P[Z \ge a] \le \frac{\mathbb E[Z]}{a}. \]
Tip: A chance de ser pelo menos tão grande quanto um certo nível é no máximo a média dividida por esse nível.

\(\mathbb P[\cdot]\) é a probabilidade do evento entre colchetes e \(\mathbb E[Z]\), a média de \(Z\). Em palavras simples: **uma quantidade não negativa raramente é muitas vezes a própria média.** Se a média de \(Z\) é 2, ela chega a 40 no máximo um vigésimo das vezes. (A prova: \(Z \ge a \cdot \mathbb 1[Z \ge a]\) em todo resultado; tire as médias.)

**Desigualdade de Jensen, duas formas.** A [lição 14a](../../14a-gradient-descent/3-page/3-page.html) apresentou a desigualdade de Jensen para funções convexas de médias finitas. Precisamos de dois casos dela, para qualquer variável aleatória que tire média sobre um conjunto enumerável, e os dois têm prova de uma linha.

\[ \mathbb E[\log Y] \le \log \mathbb E[Y] \quad (Y > 0), \qquad \big(\mathbb E[X]\big)^2 \le \mathbb E[X^2]. \]
Tip: A média dos logs é no máximo o log da média, e o quadrado de uma média é no máximo a média dos quadrados.

À esquerda, \(Y\) é uma variável aleatória positiva: a média dos logaritmos dela é no máximo o logaritmo da média. À direita, \(X\) é uma variável aleatória qualquer com quadrado de média finita: o quadrado da média é no máximo a média dos quadrados. Em palavras simples: **tirar o log depois da média dá mais que a média dos logs, e elevar ao quadrado depois da média dá menos que a média dos quadrados.** Com \(Y\) igual a 3 com probabilidade 0,6 e 0,5 com probabilidade 0,4, a média dos logs é \(0.6\log 3 + 0.4 \log 0.5 = 0.3819\), e o log da média é \(\log 2 = 0.6931\).

*Prova.* Para o logaritmo, seja \(c = \mathbb E[Y]\), supondo finito (se for infinito, não há nada a provar). Para todo \(y > 0\), a desigualdade \(\log u \le u - 1\) da lição 24a, com \(u = y/c\), dá \(\log y \le \log c + (y - c)/c\): o logaritmo fica abaixo da reta tangente dele em \(c\). Ponha \(y = Y\) e tire a média dos dois lados: \(\mathbb E[\log Y] \le \log c + (\mathbb E[Y] - c)/c = \log c\). Para o quadrado, a média de um quadrado nunca é negativa, então \(0 \le \mathbb E[(X - \mathbb E[X])^2] = \mathbb E[X^2] - 2\mathbb E[X]\,\mathbb E[X] + (\mathbb E[X])^2 = \mathbb E[X^2] - (\mathbb E[X])^2\). \(\blacksquare\)

```python
from math import log
Q = [0.6, 0.4]
Y = [3.0, 0.5]
avg_log = sum(q * log(y) for q, y in zip(Q, Y))
log_avg = log(sum(q * y for q, y in zip(Q, Y)))
X = [0.03, 0.01]
sq_avg = sum(q * x for q, x in zip(Q, X)) ** 2
avg_sq = sum(q * x * x for q, x in zip(Q, X))
print(round(avg_log, 4), round(log_avg, 4))
print(round(sq_avg, 6), round(avg_sq, 6))
```

Ele imprime `0.3819 0.6931` e depois `0.000484 0.00058`: as duas desigualdades, numa distribuição de dois pontos.

**Desigualdade de Hoeffding, um lado** (lição 4). Fixe uma hipótese \(h\) antes de ver qualquer dado. As perdas dela nos \(m\) exemplos, \(\ell(h, z_1), \dots, \ell(h, z_m)\), são números i.i.d. em \([0, 1]\) com média \(L_{\mathcal D}(h)\), e \(L_S(h)\) é a média amostral deles. A lição 4 provou cada cauda da desigualdade de Hoeffding separadamente antes de somar; a de baixo diz que, para todo \(\varepsilon > 0\),

\[ \mathbb P_{S \sim \mathcal D^m}\big[L_{\mathcal D}(h) - L_S(h) \ge \varepsilon\big] \le e^{-2m\varepsilon^2}. \]
Tip: Para uma hipótese fixada de antemão, a chance de os rótulos a bajularem em épsilon ou mais cai exponencialmente no número de rótulos.

Aqui, \(\varepsilon\) (épsilon) é o quanto o risco empírico fica abaixo do risco verdadeiro, e o índice em \(\mathbb P\) diz que o acaso é o sorteio de \(S\). Em palavras simples: **a chance de uma hipótese fixa parecer melhor nos exemplos do que é de fato, por pelo menos \(\varepsilon\), encolhe exponencialmente em \(m \varepsilon^2\).** Para \(h_{0.60}\), com \(m = 650\) e \(\varepsilon = 0.02\), a cota é \(e^{-0.52} = 0.595\); a chance binomial exata é muito menor.

```python
from math import comb, exp
m, p = 650, 0.0392
def tail(eps):
    return sum(comb(m, k) * p**k * (1 - p)**(m - k)
               for k in range(m + 1) if p - k / m >= eps)
for eps in (0.01, 0.02, 0.03):
    print(eps, f"{tail(eps):.2e}", f"{exp(-2 * m * eps**2):.2e}")
```

Ele imprime `0.01 7.38e-02 8.78e-01`, `0.02 2.07e-03 5.95e-01` e `0.03 6.77e-07 3.10e-01`: a cauda exata, de contar \(k\) erros em 650, sempre abaixo da cota de Hoeffding.

**A fórmula do bolo de andares.** Para uma variável aleatória \(Y \ge 0\),

\[ \mathbb E[Y] = \int_0^\infty \mathbb P[Y > t]\, dt. \]
Tip: A média de um número que nunca é negativo é a área debaixo da cauda dele.

A integral \(\int_0^\infty \dots\, dt\) é a área debaixo da curva \(t \mapsto \mathbb P[Y > t]\), de \(t = 0\) ao infinito. Em palavras simples: **a média de uma quantidade não negativa é a área debaixo da cauda dela.** Pense numa escada: \(Y\) é 1, 2 ou 5 com probabilidades 0,5, 0,3 e 0,2. A média é \(0.5 + 0.6 + 1 = 2.1\). A cauda é 1 para \(t < 1\), depois 0,5 até 2, depois 0,2 até 5, depois 0, e a área é \(1 + 0.5 + 0.2 \times 3 = 2.1\). É a mesma área, fatiada no outro sentido. (No geral: em todo resultado, \(Y = \int_0^\infty \mathbb 1[Y > t]\, dt\), porque a indicadora é 1 exatamente para \(t\) entre 0 e \(Y\); tirar a média dos dois lados e trocar a média com a integral, o que é permitido porque o integrando é não negativo, dá a fórmula.)

```python
values, probs = [1.0, 2.0, 5.0], [0.5, 0.3, 0.2]
mean = sum(v * p for v, p in zip(values, probs))
dt, area = 0.001, 0.0
for k in range(6000):
    t = (k + 0.5) * dt
    area += dt * sum(p for v, p in zip(values, probs) if v > t)
print(round(mean, 3), round(area, 3))
```

Ele imprime `2.1 2.1`.
:::

::: fold O movimento 2 por inteiro: de uma cauda a uma nota raramente grande
[[diagram:proof-map]]

Daqui em diante, escreva a **diferença** de uma hipótese como \(\Delta(h) = L_{\mathcal D}(h) - L_S(h)\), o quanto ela parece melhor nos exemplos do que é de fato, e a **parte positiva** como \(\Delta^+(h) = \max\{\Delta(h), 0\}\), a diferença quando é positiva e 0 caso contrário. Para \(h_{0.65}\), nos rótulos desta semana, \(\Delta = 0.0488 - 0.0431 = 0.0057\), então \(\Delta^+ = 0.0057\); para \(h_{0.50}\), \(\Delta = 0.1352 - 0.1446 < 0\), então \(\Delta^+ = 0\). Só precisamos do lado de cima, porque o teorema só limita o risco verdadeiro por cima.

**2a. A diferença positiva de uma hipótese fixa tem cauda de Hoeffding.** Fixe \(h\). Para \(\varepsilon > 0\), o evento \(\Delta^+(h) \ge \varepsilon\) é o mesmo que \(\Delta(h) \ge \varepsilon\), porque uma parte positiva chega a um nível positivo exatamente quando a própria diferença chega. Então a desigualdade de Hoeffding de um lado dá \(\mathbb P_S[\Delta^+(h) \ge \varepsilon] \le e^{-2m\varepsilon^2}\) para todo \(\varepsilon > 0\).

**2b. Uma cota para um momento.** O próximo passo transforma essa cauda numa cota para uma média.

**Lema (de caudas a um momento exponencial).** Seja \(X \ge 0\) uma variável aleatória com \(\mathbb P[X \ge \varepsilon] \le e^{-2m\varepsilon^2}\) para todo \(\varepsilon > 0\), em que \(m \ge 2\). Então

\[ \mathbb E\big[e^{2(m-1)X^2}\big] \le m. \]
Tip: Eleve a quantidade ao quadrado, escale, ponha no expoente: na média, o resultado ainda é no máximo o número de rótulos.

Leia de dentro para fora: \(X^2\) é o quadrado de \(X\), multiplicado por \(2(m - 1)\) e posto como expoente de \(e\), de modo que valores grandes de \(X\) são inflados enormemente; a afirmação é que a média dessa quantidade inflada ainda é no máximo \(m\). Em palavras simples: **uma quantidade cuja cauda cai como \(e^{-2m\varepsilon^2}\) pode ser elevada ao quadrado, escalada por quase \(2m\) e posta no expoente, e a média ainda é no máximo \(m\).** O expoente \(2(m-1)\) fica um tiquinho abaixo do \(2m\) da cauda, e é essa diferencinha que mantém a média finita. Para \(m = 650\), \(\Delta^+(h_{0.60})\) se qualifica por 2a, e o lema promete uma média de no máximo 650.

*Prova.* Seja \(Y = e^{2(m-1)X^2}\). Como \(X^2 \ge 0\), \(Y \ge 1\), então \(\mathbb P[Y > t] = 1\) para todo \(t < 1\), e a fórmula do bolo de andares dá

\[ \mathbb E[Y] = 1 + \int_1^\infty \mathbb P[Y > t]\, dt. \]
Tip: A primeira unidade de área está sempre lá, e o resto é a cauda acima de 1.

O 1 é a área da primeira unidade da faixa, em que a cauda é 1. Agora troque a variável de integração. Todo \(t \ge 1\) pode ser escrito como \(t = e^{2(m-1)\varepsilon^2}\) para exatamente um \(\varepsilon \ge 0\), e, quando \(\varepsilon\) vai de 0 a \(\infty\), \(t\) vai de 1 a \(\infty\), crescendo. A derivada de \(t\) em relação a \(\varepsilon\) é \(4(m-1)\varepsilon\, e^{2(m-1)\varepsilon^2}\) (regra da cadeia), então \(dt = 4(m-1)\varepsilon\, e^{2(m-1)\varepsilon^2} d\varepsilon\).

Agora, o evento. Como \(X \ge 0\), e elevar ao quadrado e exponenciar são crescentes em números não negativos, \(Y > t\) vale exatamente quando \(X > \varepsilon\). E \(\mathbb P[X > \varepsilon] \le \mathbb P[X \ge \varepsilon] \le e^{-2m\varepsilon^2}\) para \(\varepsilon > 0\), pela hipótese do lema. (O ponto isolado \(\varepsilon = 0\) não tem largura e não afeta a integral.) Juntando os dois,

\[ \mathbb E[Y] \le 1 + \int_0^\infty 4(m-1)\varepsilon\, e^{2(m-1)\varepsilon^2} e^{-2m\varepsilon^2}\, d\varepsilon = 1 + (m-1) \int_0^\infty 4\varepsilon\, e^{-2\varepsilon^2}\, d\varepsilon. \]
Tip: Trocar a variável para épsilon deixa a cota da cauda entrar: as duas exponenciais se juntam numa só, que encolhe, e a integral dá 1.

Os expoentes se combinam como \(2(m-1)\varepsilon^2 - 2m\varepsilon^2 = -2\varepsilon^2\): é aqui que se gasta a diferença entre \(2(m-1)\) e \(2m\). Por fim, \(4\varepsilon e^{-2\varepsilon^2}\) é a derivada de \(-e^{-2\varepsilon^2}\), então a integral dele de 0 a \(\infty\) é \(0 - (-1) = 1\). Logo \(\mathbb E[Y] \le 1 + (m - 1) = m\). \(\blacksquare\)

Dois trechos conferem o lema. O primeiro calcula numericamente \(1 + \int_0^\infty 4(m-1)\varepsilon e^{-2\varepsilon^2} d\varepsilon\) para \(m = 650\); o segundo calcula \(\mathbb E[e^{2(m-1)\Delta^+(h)^2}]\) exatamente, somando sobre os possíveis números de erros, para hipóteses de risco verdadeiro 0,0392 (como \(h_{0.60}\)), 0,2 e 0,5, com \(m = 50\) e \(m = 650\).

```python
from math import exp
m, de = 650, 0.0001
total = sum(4 * (m - 1) * e * exp(-2 * e * e) * de
            for e in ((k + 0.5) * de for k in range(60_000)))
print(round(1 + total, 3))
```

Ele imprime `650.0`.

```python
from math import comb, exp
def moment(m, p):
    total = 0.0
    for k in range(m + 1):
        gap = max(p - k / m, 0)
        p_k = comb(m, k) * p**k * (1 - p)**(m - k)
        total += p_k * exp(2 * (m - 1) * gap**2)
    return total
for p in (0.0392, 0.2, 0.5):
    print(p, round(moment(50, p), 3), round(moment(650, p), 3))
```

Ele imprime `0.0392 1.032 1.04`, `0.2 1.242 1.304` e `0.5 2.212 3.853`. Hipóteses de verdade ficam bem abaixo de \(m\). O lema tem que valer para toda variável com cauda de Hoeffding, inclusive a pior que se possa imaginar, então ele é generoso; a gente vai pagar por essa generosidade com o \(\log m\) do teorema.

**2c. A nota do movimento 1, na média sobre a priori e depois sobre os sorteios.** Defina, para cada sequência de treino \(S\), o número

\[ \Phi(S) = \mathbb E_{h \sim P}\Big[e^{2(m-1)\Delta^+(h)^2}\Big] = \sum_{h \in \mathcal H} P(h)\, e^{2(m-1)\Delta^+(h)^2}. \]
Tip: Um número por sorteio de rótulos: o quanto os rótulos bajulam as hipóteses, inflado, e depois se tira a média com as parcelas da priori.

\(\Phi\) (fi maiúsculo) é a média, com os pesos da priori, sobre todas as hipóteses, da diferença inflada de 2b; ele depende de \(S\) através dos riscos empíricos dentro de \(\Delta^+\). Em palavras simples: **\(\Phi(S)\) mede o quanto a sequência de treino bajula as hipóteses em que a priori acredita.** A média dele sobre as sequências de treino é

\[ \mathbb E_S[\Phi(S)] = \sum_{h \in \mathcal H} P(h)\, \mathbb E_S\Big[e^{2(m-1)\Delta^+(h)^2}\Big] \le \sum_{h \in \mathcal H} P(h)\, m = m. \]
Tip: Na média de todos os sorteios de rótulos, a nota é no máximo m: troque as duas médias, o que a priori fixa permite, e depois use o lema em cada hipótese.

A igualdade leva a média sobre \(S\) para dentro da soma. Este é o único lugar da prova em que a priori precisa estar fixada antes dos dados: cada \(P(h)\) é uma constante, e não uma quantidade aleatória, então sai da média sobre \(S\) sem ser tocado, e a média de uma soma de termos não negativos é a soma das médias (vale para soma enumerável também, porque os termos são não negativos). A desigualdade aplica 2b a cada \(h\) fixo, e o último passo usa \(\sum_h P(h) = 1\). Se os pesos dependessem de \(S\), não daria para tirá-los da média, e a cota não diria nada. Nos cinco limiares, a função `moment` de cima dá as cinco médias \(\mathbb E_S[e^{2(m-1)\Delta^+(h)^2}]\) como 1,172; 1,099; 1,04; 1,05 e 1,112 com \(m = 650\), então \(\mathbb E_S[\Phi(S)] = 1.074\), muito abaixo de 650.

**2d. Markov.** \(\Phi(S)\) é não negativo, então a desigualdade de Markov com \(a = m/\delta\) dá

\[ \mathbb P_S\Big[\Phi(S) \ge \frac{m}{\delta}\Big] \le \frac{\mathbb E_S[\Phi(S)]}{m/\delta} \le \frac{m}{m/\delta} = \delta. \]
Tip: Por Markov, a nota chega a m sobre delta no máximo numa parcela delta dos sorteios.

Então o **evento bom** \(G = \{S : \Phi(S) < m/\delta\}\), o conjunto das sequências de treino em que \(\Phi\) fica abaixo de \(m/\delta\), tem probabilidade pelo menos \(1 - \delta\). Com \(m = 650\) e \(\delta = 0.05\), o nível é 13.000. Repare que nenhuma posterior apareceu ainda. O evento bom está fixado antes de qualquer pessoa escolher \(Q\).
:::

::: fold O movimento 3 por inteiro: a mudança de medida, todas as posteriores, de volta aos riscos
**3a. A mudança de medida.** Agora, a passagem da priori para toda posterior. É um fato sobre distribuições, sem acaso nenhum. A ideia: uma posterior só consegue subir a média de uma nota \(g\) movendo crença para hipóteses em que \(g\) é grande, e mover crença custa entropia relativa, então o ganho menos o custo tem um teto que só depende da priori.

**Lema (mudança de medida).** Sejam \(P\) e \(Q\) distribuições sobre uma \(\mathcal H\) enumerável, e \(g: \mathcal H \to \mathbb R\) uma função limitada. Então

\[ \mathbb E_{h \sim Q}\big[g(h)\big] - D(Q \| P) \le \log \mathbb E_{h \sim P}\big[e^{g(h)}\big]. \]
Tip: O que uma posterior tira de média em qualquer nota, menos o preço dela, é no máximo o log da média exponencial dessa nota na priori.

Leia de dentro para fora. \(g\) dá um número \(g(h)\) a cada hipótese (\(\mathbb R\) é o conjunto dos números reais). À esquerda, \(\mathbb E_{h \sim Q}[g(h)]\) é a média de \(g\) sob a posterior, e dela subtraímos o preço da posterior. À direita, tira-se a média de \(e^{g(h)}\) sob a priori, e o logaritmo traz o resultado de volta à escala de \(g\). Em palavras simples: **qualquer que seja a média que uma posterior tira na nota, menos o que ela pagou em entropia relativa, isso é no máximo o log da média exponencial da priori.** O lado direito nem menciona \(Q\), então uma cota para ele vale para todas as posteriores de uma vez. Pegue \(g = (1.0, 0.3, 2.0, 1.5, 0.2)\) nos cinco limiares e o comitê: o lado esquerdo é \(0.6 \times 2.0 + 0.4 \times 1.5 - 0.5205 = 1.2795\), e o direito é \(\log(0.1e^{1} + 0.2e^{0.3} + 0.4e^{2} + 0.2e^{1.5} + 0.1e^{0.2}) = 1.5076\).

*Prova.* Se \(D(Q\|P) = +\infty\), o lado esquerdo é \(-\infty\) e não há nada a provar. Caso contrário, todo \(h\) com \(Q(h) > 0\) tem \(P(h) > 0\). Escreva \(A = \{h : Q(h) > 0\}\). Junte os dois termos da esquerda numa só soma sobre \(A\) e use \(g(h) = \log e^{g(h)}\) e \(\log a - \log b = \log(a/b)\):

\[ \mathbb E_{Q}[g] - D(Q\|P) = \sum_{h \in A} Q(h)\Big[g(h) - \log\frac{Q(h)}{P(h)}\Big] = \sum_{h \in A} Q(h) \log\frac{e^{g(h)} P(h)}{Q(h)}. \]
Tip: A nota e o preço cabem num logaritmo só para cada hipótese que a posterior usa.

O lado direito é \(\mathbb E_{h \sim Q}[\log Y(h)]\), para a quantidade positiva \(Y(h) = e^{g(h)}P(h)/Q(h)\). Pela desigualdade de Jensen para o logaritmo, ele é no máximo \(\log \mathbb E_{h \sim Q}[Y(h)]\), e nessa média o \(Q(h)\) se cancela:

\[ \sum_{h \in A} Q(h) \log Y(h) \le \log \sum_{h \in A} Q(h)\, \frac{e^{g(h)}P(h)}{Q(h)} = \log \sum_{h \in A} P(h)\, e^{g(h)} \le \log \sum_{h \in \mathcal H} P(h)\, e^{g(h)}. \]
Tip: Jensen leva o logaritmo para fora da média, as parcelas da posterior se cancelam, e devolver as hipóteses não usadas só pode aumentar a soma.

O último passo devolve as hipóteses de fora de \(A\), cujos termos são não negativos, e usa que o \(\log\) é crescente. A soma final é \(\mathbb E_{h \sim P}[e^{g(h)}]\), finita porque \(g\) é limitada. \(\blacksquare\)

A desigualdade não pode ser melhorada: a posterior \(Q^\star(h) = P(h)e^{g(h)}/\mathbb E_P[e^g]\), que inclina a priori para as hipóteses em que \(g\) é grande, torna \(Y\) constante, então o passo de Jensen vira igualdade, e \(A\) é o suporte inteiro de \(P\), então o último passo também.

```python
from math import exp, log
P = [0.1, 0.2, 0.4, 0.2, 0.1]
g = [1.0, 0.3, 2.0, 1.5, 0.2]
def lhs(Q):
    D = sum(q * log(q / p) for q, p in zip(Q, P) if q > 0)
    return sum(q * x for q, x in zip(Q, g)) - D
rhs = log(sum(p * exp(x) for p, x in zip(P, g)))
Z = sum(p * exp(x) for p, x in zip(P, g))
tilted = [p * exp(x) / Z for p, x in zip(P, g)]
print(round(lhs([0, 0, 0.6, 0.4, 0]), 4), round(rhs, 4))
print(round(lhs(tilted), 4), [round(q, 3) for q in tilted])
```

Ele imprime `1.2795 1.5076` e depois `1.5076 [0.06, 0.06, 0.654, 0.198, 0.027]`: o comitê fica abaixo da cota, e a posterior inclinada chega exatamente nela.

**3b. Todas as posteriores de uma vez.** Fixe um \(S\) qualquer no evento bom \(G\) e aplique a mudança de medida com \(g(h) = 2(m-1)\Delta^+(h)^2\), que é limitada (entre 0 e \(2(m-1)\), já que uma diferença entre riscos em \([0, 1]\) é no máximo 1). O lado direito é exatamente \(\log \Phi(S)\), que em \(G\) fica abaixo de \(\log(m/\delta)\). Então, para toda posterior \(Q\),

\[ 2(m-1)\, \mathbb E_{h \sim Q}\big[\Delta^+(h)^2\big] - D(Q\|P) \le \log \Phi(S) < \log\frac{m}{\delta}. \]
Tip: Num sorteio de sorte, a diferença ao quadrado escalada de cada posterior passa o preço dela por menos que o log de m sobre delta.

Em palavras simples: **numa sequência de treino boa, a média, na posterior, da diferença ao quadrado escalada passa o preço da posterior por menos que \(\log(m/\delta)\).** É aqui que se conquista o “toda posterior, mesmo escolhida depois de ver \(S\)”. O evento \(G\) foi fixado em 2d, antes de qualquer \(Q\). 3a vale para todo \(Q\) e todo \(S\), sem probabilidade nenhuma. Então, seja qual for a posterior que você escolher depois de olhar \(S\), mesmo escolhida por um adversário que vê tudo, ela satisfaz a desigualdade sempre que \(S \in G\). Para o comitê pequeno nos rótulos desta semana, \(h_{0.60}\) tem diferença negativa (\(0.0392 - 0.0415\)), então \(\Delta^+ = 0\), e \(h_{0.65}\) tem \(\Delta^+ = 0.0488 - 0.0431 = 0.0057\); o lado esquerdo é \(1298 \times 0.4 \times 0.0057^2 - 0.5205 \approx -0.50\), bem abaixo de \(\log 13{,}000 = 9.47\). (Se \(D(Q\|P) = \infty\), o lado direito do teorema é infinito e não há nada a provar; daqui em diante, suponha que é finito.)

**3c. De volta aos riscos.** Divida por \(2(m-1)\) e passe o preço para a direita: \(\mathbb E_Q[\Delta^+(h)^2] < (D(Q\|P) + \log(m/\delta))/(2(m-1))\). A desigualdade de Jensen para o quadrado dá \((\mathbb E_Q[\Delta^+(h)])^2 \le \mathbb E_Q[\Delta^+(h)^2]\), e tirar a raiz de dois números não negativos mantém a ordem, então

\[ \mathbb E_{h \sim Q}\big[\Delta^+(h)\big] < \sqrt{\frac{D(Q\|P) + \log(m/\delta)}{2(m-1)}}. \]
Tip: A bajulação média da posterior está abaixo da margem do teorema.

Por fim, uma diferença é no máximo a parte positiva dela, \(\Delta(h) \le \Delta^+(h)\), e, pelas fórmulas dos riscos do preditor de Gibbs, \(L_{\mathcal D}(Q) - L_S(Q) = \mathbb E_Q[L_{\mathcal D}(h) - L_S(h)] = \mathbb E_Q[\Delta(h)] \le \mathbb E_Q[\Delta^+(h)]\). Para o comitê, \(\mathbb E_Q[\Delta^+(h)] = 0.4 \times 0.0057 = 0.0023\), contra uma margem de 0,0877. Juntando as duas linhas, sai o teorema em \(G\), e \(G\) tem probabilidade pelo menos \(1 - \delta\). \(\blacksquare\)
:::

## O certificado pode escolher por você

Se a promessa cobre toda posterior, por que não pedir a de menor certificado? Isso é um aprendiz: **mantenha os erros baixos e não se afaste muito da sua priori.** Você já o conhece. É a regularização da [lição 13a](../../13a-stability/3-page/3-page.html), erro mais uma multa, só que agora a multa mede a distância até a priori em vez do tamanho dos pesos. E a resposta que ele devolve mantém o certificado, mesmo tendo sido escolhida olhando.

::: fold A regra PAC-Bayes, a posterior de Gibbs, pseudocódigo, custo e mão na massa
O teorema vale para todas as posteriores ao mesmo tempo, então ele sugere um aprendiz: escolha a posterior de menor certificado.

**A regra PAC-Bayes.** Dada uma priori \(P\) fixada de antemão e uma sequência de treino \(S\), devolva

\[ Q_S \in \operatorname*{argmin}_{Q} \bigg[ L_S(Q) + \sqrt{\frac{D(Q\|P) + \log(m/\delta)}{2(m-1)}} \bigg], \]
Tip: Devolva uma posterior cujo certificado seja tão baixo quanto o de qualquer outra.

e preveja com o preditor de Gibbs dela. Aqui, \(\operatorname{argmin}_Q\) é o conjunto das posteriores em que o colchete é menor, e \(\in\) diz que devolvemos uma delas. Em palavras simples: **pegue o filtro aleatorizado de certificado mais baixo, trocando risco empírico pelo preço de se afastar da priori.** É a minimização da perda regularizada da lição 13a com outra roupa: risco empírico mais uma multa, em que a multa mede a distância até a priori em vez do tamanho de um vetor de pesos. E o certificado da posterior devolvida vale, mesmo que ela tenha sido escolhida olhando \(S\), porque o teorema cobriu todas as posteriores de antemão.

Buscar em todas as distribuições é muita coisa, então na prática você busca numa família. Uma natural inclina a priori para as hipóteses de risco empírico baixo. Para um número \(\lambda \ge 0\) (lambda, o **botão de nitidez**), a **posterior de Gibbs** é

\[ Q_\lambda(h) = \frac{P(h)\, e^{-\lambda L_S(h)}}{Z_\lambda}, \qquad Z_\lambda = \sum_{h \in \mathcal H} P(h)\, e^{-\lambda L_S(h)}. \]
Tip: Cada parcela da priori encolhe tanto mais quanto mais erros a hipótese dela cometeu, e o total é reescalado para 1.

- \(e^{-\lambda L_S(h)}\) encolhe a nota a priori de \(h\) por um fator que é menor quanto mais erros \(h\) comete em \(S\).
- \(Z_\lambda\) é o total depois de encolher, e dividir por ele faz a posterior somar 1.
- \(\lambda = 0\) devolve a priori; conforme \(\lambda\) cresce, a posterior se concentra nas hipóteses de menor risco empírico.

Em palavras simples: **a posterior de Gibbs é a priori repesada por uma multa exponencial no risco empírico.** Com \(\lambda = 30\) e os riscos desta semana, a nota \(0.4\) de \(h_{0.60}\) vira \(0.4 e^{-30 \times 0.0415} = 0.115\) antes de reescalar, e a \(0.1\) de \(h_{0.50}\) vira \(0.1e^{-30 \times 0.1446} = 0.0013\).

Por que essa família? Porque cada membro dela é o melhor possível na própria taxa de câmbio entre erro e preço.

**Proposição (a posterior de Gibbs é ótima).** Para todo \(\lambda \ge 0\) e toda posterior \(Q\),

\[ \lambda L_S(Q) + D(Q\|P) = D(Q\|Q_\lambda) - \log Z_\lambda \ge -\log Z_\lambda, \]
Tip: Erro vezes lambda, mais preço, é igual à distância até a posterior de Gibbs mais um número que não depende da posterior.

com igualdade exatamente quando \(Q = Q_\lambda\).

À esquerda, \(\lambda L_S(Q)\) é o risco empírico da posterior, convertido para as unidades do preço pela taxa de câmbio \(\lambda\), mais o preço dela. No meio, \(D(Q\|Q_\lambda)\) é a distância de \(Q\) até a posterior de Gibbs, e \(\log Z_\lambda\) não depende de \(Q\). Em palavras simples: **entre todas as posteriores, \(Q_\lambda\) minimiza o risco empírico vezes \(\lambda\) mais a entropia relativa, e qualquer outra posterior paga a mais exatamente a distância dela até \(Q_\lambda\).** Então nenhuma posterior tem ao mesmo tempo risco empírico menor e preço menor que uma posterior de Gibbs: se tivesse, o lado esquerdo dela seria menor, o que a proposição proíbe.

*Prova.* Suponha \(D(Q\|P) < \infty\) (senão os dois lados são infinitos). Abra \(D(Q\|Q_\lambda)\) usando \(\log(Q_\lambda(h)) = \log P(h) - \lambda L_S(h) - \log Z_\lambda\):

\[ D(Q\|Q_\lambda) = \sum_{h \,:\, Q(h) > 0} Q(h)\Big[\log\frac{Q(h)}{P(h)} + \lambda L_S(h) + \log Z_\lambda\Big] = D(Q\|P) + \lambda L_S(Q) + \log Z_\lambda, \]
Tip: Escrever a posterior de Gibbs dentro do logaritmo separa a distância em preço, erro escalado e o log do total.

porque os pesos \(Q(h)\) somam 1 e \(\sum_h Q(h)L_S(h) = L_S(Q)\). Rearrumando, sai a igualdade. A entropia relativa nunca é negativa e é 0 exatamente quando \(Q = Q_\lambda\). \(\blacksquare\)

É a mudança de medida de novo, com \(g = -\lambda L_S\): a posterior inclinada que fazia dela uma igualdade é a posterior de Gibbs.

```python
from math import exp, log
P = [0.1, 0.2, 0.4, 0.2, 0.1]
L_S = [0.1446, 0.0846, 0.0415, 0.0431, 0.0985]
lam = 30
def kl(A, B):
    return sum(a * log(a / b) for a, b in zip(A, B) if a > 0)
Z = sum(p * exp(-lam * l) for p, l in zip(P, L_S))
Q_lam = [p * exp(-lam * l) / Z for p, l in zip(P, L_S)]
def objective(Q):
    return lam * sum(q * l for q, l in zip(Q, L_S)) + kl(Q, P)
Q = [0, 0, 0.6, 0.4, 0]
print(round(objective(Q), 4), round(kl(Q, Q_lam) - log(Z), 4))
print(round(objective(Q_lam), 4), round(-log(Z), 4))
```

Ele imprime `1.7847 1.7847` e depois `1.6483 1.6483`: a identidade para o comitê e o mínimo alcançado por \(Q_{30}\).

Aqui está o aprendiz, varrendo o botão \(\lambda\) numa grade e ficando com a posterior de menor certificado, seguido do preditor de Gibbs.

```
PACBayesRule(S, H, P, δ, Λ):
  m ← |S|
  para cada h em H:
    L_S[h] ← (1/m) · Σ_i ℓ(h, z_i)
  best ← nenhum
  para cada λ em Λ:
    w[h] ← P(h) · exp(−λ · L_S[h])   para cada h em H
    Q[h] ← w[h] / Σ_h' w[h']          para cada h em H
    D ← Σ_{h : Q[h] > 0} Q[h] · log(Q[h] / P(h))
    c ← Σ_h Q[h] · L_S[h] + sqrt((D + log(m/δ)) / (2(m−1)))
    if best é nenhum or c < best.c: best ← (λ, Q, c)
  return best

GibbsPredict(Q, x):
  sorteie h de H com probabilidade Q[h]
  return h(x)
```

**Custo.** Os riscos empíricos pedem \(O(m|\mathcal H|)\) avaliações de perda, o custo dominante quando a classe é pequena. Depois, cada valor de \(\lambda\) custa \(O(|\mathcal H|)\) de aritmética, então uma grade de \(G\) valores custa \(O(G|\mathcal H|)\), e a regra inteira, tempo \(O(m|\mathcal H| + G|\mathcal H|)\). O espaço é \(O(|\mathcal H|)\) para os riscos e uma posterior, mais a própria sequência. Uma previsão de Gibbs sorteia de \(Q\) em tempo \(O(|\mathcal H|)\), andando pelas somas acumuladas; se você calcular essas somas uma vez, em \(O(|\mathcal H|)\), cada sorteio vira uma busca binária, \(O(\log|\mathcal H|)\), e depois uma avaliação de hipótese. Escolher \(\lambda\) olhando os certificados é permitido: todo \(Q_\lambda\) é uma posterior, e o teorema cobre todas de uma vez.

Para um bilhão de limiares, somar sobre a classe está fora de questão, mas o controle tem estrutura. Com janelas como posteriores, o risco empírico \(L_S(h_t)\) só muda quando \(t\) atravessa um dos \(m\) scores, então, depois de ordenar os scores em tempo \(O(m\log m)\), a média sobre uma janela qualquer é uma soma sobre no máximo \(m + 1\) pedaços planos, \(O(m)\) por janela, e o preço da janela é um logaritmo só. Uma previsão de Gibbs sorteia um número uniformemente na janela, \(O(1)\). É isso que o laboratório calcula.

Nos cinco limiares, a varredura sobre \(\lambda = 0, 10, \dots, 3000\) dá:

```python
from math import exp, log, sqrt
P = [0.1, 0.2, 0.4, 0.2, 0.1]
L_S = [0.1446, 0.0846, 0.0415, 0.0431, 0.0985]
m = 650
def certificate(lam):
    w = [p * exp(-lam * l) for p, l in zip(P, L_S)]
    Q = [x / sum(w) for x in w]
    D = sum(q * log(q / p) for q, p in zip(Q, P) if q > 0)
    L = sum(q * l for q, l in zip(Q, L_S))
    return L + sqrt((D + log(m / 0.05)) / (2 * (m - 1))), Q
lams = range(0, 3001, 10)
best = min(lams, key=lambda lam: certificate(lam)[0])
c, Q = certificate(best)
print(best, round(c, 4), [round(q, 3) for q in Q])
print(round(certificate(0)[0], 4), round(certificate(3000)[0], 4))
```

Ele imprime `230 0.1297 [0.0, 0.0, 0.743, 0.257, 0.0]` e depois `0.1519 0.1309`. A melhor posterior põe cerca de três quartos em \(h_{0.60}\) e um quarto em \(h_{0.65}\), com certificado 0,1297. A própria priori (\(\lambda = 0\)) certifica só 0,1519; quase toda a crença em \(h_{0.60}\) (\(\lambda = 3000\)) certifica 0,1309. O meio ganha, por pouco, mesmo com só cinco regras.

**Mão na massa.** Só com a biblioteca padrão do Python:

```python
import random
from math import exp, log, sqrt

rng, S = random.Random(2026), []
for _ in range(650):
    s = rng.random()
    S.append((s, int(s >= 0.62) ^ (rng.random() < 0.02)))
rules = [0.50, 0.55, 0.60, 0.65, 0.70]
P = [0.1, 0.2, 0.4, 0.2, 0.1]

def empirical_risks(S, rules): ...
def kl(Q, P): ...
def gibbs_posterior(P, L_S, lam): ...
def certificate(Q, P, L_S, m, delta): ...
def pac_bayes_rule(P, L_S, m, delta, lams): ...
def gibbs_predict(Q, rules, s, rng): ...

if __name__ == "__main__":
    L_S = empirical_risks(S, rules)
    assert [round(l, 4) for l in L_S] == [
        0.1446, 0.0846, 0.0415, 0.0431, 0.0985]
    assert round(kl([0, 0, 0.6, 0.4, 0], P), 4) == 0.5205
    blind = [0, 0.5, 0.5, 0, 0]
    assert kl([0.5, 0.5, 0, 0, 0], blind) == float("inf")
    c = certificate([0, 0, 0.6, 0.4, 0], P, L_S, 650, 0.05)
    assert round(c, 4) == 0.1299
    lam, Q, c = pac_bayes_rule(P, L_S, 650, 0.05,
                               range(0, 3001, 10))
    assert lam == 230 and round(c, 4) == 0.1297
    r = random.Random(0)
    wrong = sum(gibbs_predict(Q, rules, s, r) != y for s, y in S)
    assert abs(wrong / len(S) - sum(
        q * l for q, l in zip(Q, L_S))) < 0.01
```

1. Implemente as seis funções. `kl` devolve `float("inf")` quando \(Q\) usa uma hipótese que \(P\) descarta; `pac_bayes_rule` devolve `(lam, Q, c)` para o primeiro \(\lambda\) de `lams` com o menor certificado; `gibbs_predict` sorteia um limiar com as probabilidades `Q` e rotula o score `s`.
2. Rode os asserts. O último confere que a taxa de erro do seu preditor de Gibbs nos rótulos fica perto de \(L_S(Q)\).
3. Acrescente o controle: uma função que recebe uma janela \([a, b]\) e a priori da faixa e devolve o risco empírico da janela (ordenando os scores) e o preço dela, \(\log(1/P([a, b]))\). Confira com os 0,0294 e 0,9253 do comitê.
4. Dê o palpite antes de rodar: se você dobrar o orçamento para 1.300 rótulos e mantiver a mesma posterior, a margem encolhe mais ou menos por que fator?
:::

::: fold Confira a resposta do passo 4 do mão na massa
Cerca de 0,73 para o comitê pequeno. O dobro de rótulos daria \(1/\sqrt2 \approx 0.707\), mas o \(\log(m/\delta)\) também cresce um pouco.
:::

## Conserte o bug: escreva a priori primeiro

Agora o serviço inteiro é seu, em três levas de e-mail seguidas. Uma priori e uma largura de janela passam quando certificam no máximo 0,13 em 19 de 20 semanas novas, e em 95% de outras 1.000 rodadas escondidas.

[[lab-act2]]

::: recap
- Uma **priori** antes de qualquer rótulo, uma **posterior** depois, de onde se sorteia uma vez por mensagem.
- A **entropia relativa** é o preço: sai barato se boa parte da sua confiança continua em jogo nas proporções antigas.
- Com probabilidade pelo menos \(1-\delta\), para todas as posteriores de uma vez: **risco verdadeiro ≤ risco empírico + \(\sqrt{(D(Q\|P) + \log(m/\delta))/(2(m-1))}\)** (priori fixada antes dos rótulos i.i.d., perdas em \([0,1]\)).
- A prova testa a priori, e depois toda posterior pega o resultado emprestado.
:::

## A sala de correio hoje à noite

O comitê vai para o ar com certificado. Pergunte por que uma mensagem foi para o spam e há um limiar para ler. Na semana que vem a posterior muda de lugar, e a priori fica onde você a escreveu.

Lembra do primeiro dia? Um filtro que tirava 100% em toda mensagem que já tinha visto e, no resto, dava na mesma que jogar uma moeda.

Hoje você consegue:

- dizer o que o seu aprendiz supõe antes de ver um rótulo, e por que um que não supõe nada não aprende nada;
- pôr um teto na diferença entre a nota nas mensagens que você já tem e o risco em e-mail novo;
- escolher entre modelos sem enganar a si mesmo;
- continuar trabalhando quando os remetentes mudam o e-mail deles, ou quando ninguém rotula;
- ler uma promessa e perguntar o que foi fixado antes, o que é aleatório e se ela vale na média ou com alta probabilidade.

[[diagram:journey]]

A mesma ideia voltou o tempo todo por esse caminho: comprometa-se com alguma coisa antes dos dados, e depois pague por ela. [Nenhum aprendiz consegue pular a primeira parte](../../05-no-free-lunch/3-page/3-page.html).

Os dois que começaram tudo vieram se despedir de você.

**Pombo:** “Botei todas as minhas fichas em virar a cabeça. Anotei isso assim que a comida apareceu.”

**Rato:** “Depois.”

O curso termina aqui. No começo, ver 100% no painel era motivo de festa. Hoje você ia perguntar antes: 100% em que e-mail? E o filtro foi escolhido quando?

## Ainda com fôlego?

Três perguntas para você se testar, três armadilhas e três problemas.

### Teste o que ficou

**Pergunta 1.** Depois de ver os rótulos da semana, uma colega de time acrescenta à classe um limiar novo, 0,30. Ele não estava na priori, então a confiança a priori nele é 0. Ela põe 10% do comitê nele. O que o certificado diz? Aí ela propõe reescrever a priori para que o 0,30 fique com 1% da confiança. Que movimento da prova isso quebra?

::: fold Confira a resposta da pergunta 1
\(Q(h_{0.30}) = 0.1\) e \(P(h_{0.30}) = 0\), então \(D(Q\|P) = +\infty\) e o certificado não diz nada. Uma priori reescrita depois de ver \(S\) depende de \(S\), então no movimento 2 os pesos dela já não podem ser tirados da média sobre \(S\). Aí nada garante \(\mathbb E_S[\Phi(S)] \le m\). Consertos honestos: dar a toda hipótese alguma confiança de antemão, como faz o 1% do time espalhado no controle inteiro, ou escrever a priori nova e sortear rótulos novos.
:::

**Pergunta 2.** Por que a desigualdade de Markov é aplicada a uma média sobre a priori, e não sobre a posterior? E por que a prova usa a parte positiva da diferença, e não a própria diferença?

::: fold Confira a resposta da pergunta 2
Hoeffding, e a troca das duas médias no movimento 2, precisam de pesos e hipóteses fixados antes de \(S\). Os pesos de uma posterior podem depender de \(S\). A passagem para todo \(Q\) vem depois, no movimento 3, por uma desigualdade sem acaso nenhum. Quanto à parte positiva: o lema do momento precisa de uma variável que nunca seja negativa e cuja cauda de cima a gente controle. \(\Delta(h)^2\) também é grande quando \(\Delta(h)\) é muito negativo, e sobre isso a cota de Hoeffding de um lado não diz nada. Como \(\Delta \le \Delta^+\), o teto sobrevive.
:::

**Pergunta 3.** Nos cinco limiares redondos, use uma priori plana, \(1/5\) cada, e ponha metade da posterior em 0,60 e metade em 0,65. Com os 650 rótulos desta semana (\(L_S\) é 0,0415 e 0,0431) e \(\delta = 0.05\), calcule \(D(Q\|P)\), \(L_S(Q)\) e o certificado. Depois faça a mesma posterior com a priori do time, 1, 2, 4, 2, 1 fichas em 10.

::: fold Confira a resposta da pergunta 3
Plana: \(D = \log(0.5/0.2) = 0.9163\), \(L_S(Q) = 0.0423\), margem \(\sqrt{(0.9163 + 9.4727)/1298} = 0.0895\), certificado 0,1318. Time: \(D = 0.5\log(0.5/0.4) + 0.5\log(0.5/0.2) = 0.5697\), certificado 0,1303. O time já tinha dado a esses dois limiares 0,6 da confiança, contra 0,4, então foi preciso mover menos crença.
:::

### Onde o pessoal escorrega

**“A posterior tem que ser a posterior de Bayes.”** Não tem. O teorema vale para toda distribuição sobre a classe, e a regra de Bayes não aparece em lugar nenhum da prova. A garantia é PAC puro.

**“Uma mistura que sorteia uma regra por mensagem erra menos que o melhor membro.”** Não: o risco verdadeiro dela é uma média dos riscos deles, então nunca erra menos. Os 0,0296 do comitê estão acima de 0,02, o risco do limiar perfeito. O que uma mistura dessas pode baixar é o certificado.

**“Se os dados mostram que a priori estava errada, conserte a priori.”** Não: aí ela já não é uma priori, e o movimento 2 quebra. Fique com ela, mova a posterior e pague.

Mais duas, que você já viu nos blocos dobrados: o PAC-Bayes nem sempre ganha das cotas antigas (contra a cota de uma hipótese só com a mesma confiança, ele é um pouco mais frouxo), e uma hipótese com confiança a priori zero não é cara, é inutilizável.

::: fold A troca numa figura: preciso contra barato
Apertar a janela baixa o risco empírico e sobe a margem, então a soma deles, o certificado, é menor em algum lugar no meio. A priori como a própria posterior não paga nada e certifica 0,1348; o melhor limiar sozinho paga 18,4 e certifica 0,1635; a janela com priori plana paga \(\log 25 = 3.22\) e certifica 0,1283.

[[diagram:tradeoff]]

```python
from math import log, sqrt
def certificate(L, D, m=650, delta=0.05):
    return L + sqrt((D + log(m / delta)) / (2 * (m - 1)))
w = 0.99 / 10**8 + 0.01 / 10**9
print(round(certificate(0.0294, log(1 / 0.3964)), 4))
print(round(certificate(0.0294, log(1 / 0.04)), 4))
print(round(certificate(0.0169, log(1 / w)), 4))
print(round(certificate(0.0494, 0), 4))
```

Ele imprime `0.1189`, `0.1283`, `0.1635` e `0.1348`.

[[diagram:prior-posterior]]
:::

### Os últimos problemas do curso

Lápis e Python. Tente cada um antes de abrir.

**Problema 1: um certificado de dois lados.** A prova só limitou o risco verdadeiro por cima. Seja \(X\) uma variável aleatória, de qualquer sinal, com \(\mathbb P[|X| \ge \varepsilon] \le 2e^{-2m\varepsilon^2}\) para todo \(\varepsilon > 0\), com \(m \ge 2\). Mostre que \(\mathbb E[e^{2(m-1)X^2}] \le 2m - 1\). Use isso para provar que, com probabilidade pelo menos \(1 - \delta\), toda posterior satisfaz

\[ \big|L_{\mathcal D}(Q) - L_S(Q)\big| \le \sqrt{\frac{D(Q\|P) + \log\frac{2m-1}{\delta}}{2(m-1)}}. \]
Tip: O risco verdadeiro e o risco nos rótulos estão a menos desta margem um do outro, nos dois sentidos.

::: fold Confira a resposta do problema 1
Copie o lema do momento com \(Y = e^{2(m-1)X^2}\): agora \(Y > t\) exatamente quando \(|X| > \varepsilon\), a cauda ganha um 2 a mais, e a integral dá \(1 + 2(m-1) = 2m - 1\). Hoeffding de dois lados dá essa cauda a cada diferença \(\Delta(h)\). Então, com \(\Phi = \mathbb E_{h\sim P}[e^{2(m-1)\Delta(h)^2}]\), temos \(\mathbb E_S \Phi \le 2m - 1\), e, por Markov, \(\Phi < (2m-1)/\delta\) com probabilidade pelo menos \(1 - \delta\). A mudança de medida com \(g = 2(m-1)\Delta^2\) (limitada, porque \(|\Delta| \le 1\)) cobre todo \(Q\). Se \(D(Q\|P)\) é infinito, não há nada a provar. Caso contrário, termine com \(|\mathbb E_Q \Delta| \le \mathbb E_Q |\Delta|\) e Jensen para o quadrado, \((\mathbb E_Q|\Delta|)^2 \le \mathbb E_Q[\Delta^2]\).
:::

**Problema 2: uma hipótese sozinha, na comparação.** Pegue uma classe finita, a priori uniforme e a posterior toda na hipótese \(h_S\) que um aprendiz devolve. Compare o certificado do teorema com o da lição 4, \(L_S(h_S) + \sqrt{\log(2|\mathcal H|/\delta)/(2m)}\). Prove que, para todo \(m \ge 2\), a margem do PAC-Bayes é pelo menos tão grande, e descubra quando as duas ficam próximas.

::: fold Confira a resposta do problema 2
As margens ao quadrado são \((\log|\mathcal H| + \log(m/\delta))/(2(m-1))\) e \((\log|\mathcal H| + \log(2/\delta))/(2m)\). Para \(m \ge 2\), a primeira tem o numerador maior e o denominador menor. As duas ficam próximas quando \(\log(m/2)\) é pequeno perto de \(\log|\mathcal H| + \log(2/\delta)\). A razão das margens, para um bilhão de hipóteses, é 1,11 com \(m = 650\) e 1,24 com um milhão; para 5 hipóteses é 1,45 com 650. Para uma classe fixa, ela nunca tende a 1.
:::

**Problema 3: Occam para um comitê.** Pegue uma linguagem de descrição livre de prefixo e a priori \(P(h) = 2^{-|h|}/K\) dos certificados antigos. Seja \(A\) um conjunto não vazio qualquer de hipóteses, escolhido depois de ver os rótulos, e \(Q_A\) a priori restrita a \(A\). Prove um certificado para \(Q_A\) cujo preço é no máximo \(\log 2\) vezes os bits do membro *mais curto* de \(A\). O que acontece quando você acrescenta hipóteses longas a um comitê que já tem uma curta?

::: fold Confira a resposta do problema 3
Por Kraft, \(K \le 1\), então \(P(h) \ge 2^{-|h|}\). O lema dá \(D(Q_A\|P) = \log(1/P(A))\), e \(P(A) \ge P(h)\) para todo \(h\) de \(A\). Então o preço é no máximo \(\min_{h \in A} |h| \log 2\), e o certificado vale para todo \(A\) desses ao mesmo tempo. Acrescentar hipóteses longas nunca aumenta o preço, porque \(P(A)\) só cresce. Quase não mexe em \(Q_A\) quando o peso a priori delas é minúsculo perto de \(P(A)\), e se isso ajuda ou não depende do risco empírico delas.
:::
