# AdaBoost: regras fracas, voto forte

## A melhor regra mal chega a ser uma regra

A sala de correio aposentou as features de sim ou não. Agora o time conta palavras: quantas vezes a mensagem diz “free” (grátis), “click” (clique), “prize” (prêmio), “lunch” (almoço) e mais seis, com cada contagem parando em 5. Você tem vinte mil mensagens rotuladas e um prazo.

E a lição [8](../../08-runtime-of-learning/3-page/3-page.html) já contou o que os prazos fazem. Para muitas classes ricas, ninguém conhece um jeito rápido de achar a melhor hipótese, e há bons motivos para achar que ninguém nunca vai descobrir. Então o time treinou o tipo de regra que dá para treinar num segundo: olhe **uma** contagem, compare com um número, decida. “Spam se ‘prize’ aparecer mais de três vezes.” Quem escolhe essa regra é o aprendiz (*learner*), o programa que aprende com os exemplos.

A melhor dessas regras de uma pergunta só acerta 63% das suas mensagens rotuladas. Nas mensagens novas dá a mesma coisa, cinco em cada oito, e a segunda e a terceira colocadas são mais ou menos iguais. Só que a caixa de entrada está lotada de spam, e as pessoas começaram a encaminhar tudo para você, com comentários.

Então a pergunta, que cheira um pouco a alquimia, é esta: você tem uma máquina que fabrica, sob encomenda, uma regra um pouco melhor que uma moeda. Será que dá para empilhar essas regras até virar uma que quase sempre acerta?

## Dez mensagens e um corte reto

Vinte mil mensagens não cabem na cabeça, então vamos encolher. Só duas contagens, “free” e “click”, e dez mensagens. Neste mundinho, uma mensagem é spam exatamente quando as duas contagens somam pelo menos 4. O aprendiz não sabe disso.

Desenhe cada mensagem como um ponto, “free” na horizontal e “click” na vertical. Aqui estão elas, numeradas de 1 a 10.

[[diagram:messages]]

 Uma regra de uma pergunta é então um corte reto atravessando um dos eixos: tudo de um lado é spam, tudo do outro é ok. O nome de verdade dela é **decision stump** (um “toco” de decisão): uma árvore de decisão cortada logo depois da primeira pergunta. No dia a dia, a gente diz stump.

Daqui em diante, a gente escreve **spam como \(+1\) e ok como \(-1\)**. Uma regra acerta uma mensagem exatamente quando a resposta dela vezes o rótulo dá \(+1\), e você vai usar esse produto em todas as rodadas.

::: guess
O spam deste mundinho fica para lá de uma diagonal, e um stump só corta em pé ou deitado. Qual é o menor número das dez mensagens que o melhor stump consegue errar?

- Nenhuma: Um corte na vertical ou na horizontal não acompanha uma diagonal. Tente na figura de cima: alguém sempre fica do lado errado.
- Uma: Mais perto, mas todo corte, sem exceção, deixa pelo menos duas do lado errado.
+ Duas: Isso. Oito em dez é o teto para uma pergunta só.
- Cinco: Isso é uma moeda. Um corte decente faz bem melhor aqui.

---

Pegue “spam se free \(> 0.5\)”. Essa regra chama de spam as mensagens de 4 a 10, então erra a 4 e a 5, que são ok. São dois erros, e nenhum outro stump faz melhor. (O bloco dobrado mais abaixo testa todos.) É o bug inteiro em miniatura.

[[diagram:stump]]
:::

::: /guess

Agora o stump em fórmula. Ele precisa de uma função sinal que nunca responda 0: \(\operatorname{sign}(u)\) é \(+1\) quando \(u > 0\), e \(-1\) nos outros casos, zero incluído. Aí um stump é esse sinal, com o limiar subtraído antes.

::: formula
\[ \part{stump}{h_{j,\theta,b}(x)} = \part{dir}{b} \cdot \part{sign}{\operatorname{sign}}\big(\part{diff}{\part{count}{x_j} - \part{theta}{\theta}}\big) \]

```python
def sign(u):
    return 1 if u > 0 else -1

x = (1, 4)
j, theta, b = 1, 3.5, 1
h = <<dir|b>> * <<sign|sign>>(<<diff|<<count|x[j]>> - <<theta|theta>>>>)
print(<<stump|h>>)
```

```text
1
```

- count: \(x_j\) é a contagem da palavra número \(j\) na mensagem \(x\). O Python conta as palavras a partir do 0, então \(j = 1\) é a segunda palavra, “click”.
  Here: a mensagem tem quatro “click”.
- theta: \(\theta\) (teta) é o limiar, o ponto do corte.
  Here: 3,5. (No Python, os decimais levam ponto no lugar da vírgula.)
- diff: Subtraia. O resultado é positivo exatamente quando a contagem passa do limiar.
  Here: \(4 - 3.5 = 0.5\).
- sign: Guarde só o lado: \(+1\) para acima, \(-1\) se ficar no limiar ou abaixo.
  Here: \(+1\).
- dir: \(b\) é \(+1\) ou \(-1\), a direção. Com \(-1\), toda resposta se inverte.
  Here: \(b = 1\), então nada se inverte.
- stump: Os índices só dizem de qual stump a gente está falando: que palavra, que limiar, que direção.
  Here: “spam se click \(> 3.5\)” diz que a mensagem é spam.
- all: Olhe uma contagem, diga \(b\) se ela passa de \(\theta\) e diga \(-b\) se não passa.
  Here: \(+1\), spam.
:::

**Definição (decision stumps).** As mensagens são listas de \(d\) números reais, \(\mathcal X = \mathbb R^d\), e os rótulos são \(\mathcal Y = \{-1, +1\}\). A classe dos decision stumps é \(\mathcal H_{DS} = \{h_{j,\theta,b} : j \in [d],\ \theta \in \mathbb R,\ b \in \{\pm 1\}\}\), em que \([d] = \{1, \dots, d\}\).

::: fold Teste todos os stumps nas dez mensagens
Aqui vão os stumps com \(b = +1\), uma linha por limiar: primeiro o de “free”, depois o de “click”, cada um com a fração das dez mensagens que erra.

```python
X = [(0, 0), (0, 1), (0, 3), (1, 1), (2, 0),
     (1, 4), (2, 4), (3, 4), (4, 0), (4, 1)]
y = [-1, -1, -1, -1, -1, 1, 1, 1, 1, 1]
D = [0.1] * 10

def stump(j, theta, b):
    return lambda x: b if x[j] > theta else -b

def weighted_risk(h):
    return sum(D[i] for i in range(10) if h(X[i]) != y[i])

for theta in (0.5, 1.5, 2.5, 3.5):
    risks = [weighted_risk(stump(j, theta, 1)) for j in (0, 1)]
    print(theta, [round(r, 1) for r in risks])
```

Ele imprime

```
0.5 [0.2, 0.4]
1.5 [0.2, 0.3]
2.5 [0.2, 0.3]
3.5 [0.3, 0.2]
```

Quatro stumps empatam em 0,2 e nenhum faz melhor. Os de direção \(b = -1\) são os mesmos stumps de ponta-cabeça, e nenhum deles faz melhor também.
:::

## Cobre caro pelos erros

O seu programa achou um melhor stump. Você quer um segundo, para ajudar. Então roda o programa de novo, nas mesmas dez mensagens.

::: guess
O que volta na segunda vez?

+ Exatamente o mesmo stump: Claro. Mesma pergunta, mesmos dados, mesma resposta.
- O segundo melhor stump: Quem dera. O programa não lembra que já respondeu.
- Um stump que conserta a 4 e a 5: É o que você quer! Só que nada do que você fez até agora pede isso.

---

Isso não serve para nada, a não ser que você mude a pergunta. E se as mensagens 4 e 5, as que o primeiro stump errou, **pesassem mais** na segunda vez?
:::

Então pense em 1 de importância para repartir entre as mensagens, e a fatia de cada uma é o **peso** dela. No começo os dez pesos são iguais, 0,1 cada. Agora dê nota a um stump não pelo número de mensagens que ele erra, mas por quanto peso está em cima dos erros dele. Essa nota é o **risco ponderado**.

::: formula
\[ \part{risk}{L_D(h)} = \part{sum}{\sum_{i=1}^m} \part{weight}{D_i}\, \part{ind}{\mathbb 1[\part{wrong}{h(x_i) \neq y_i}]} \]

```python
X = [(0, 0), (0, 1), (0, 3), (1, 1), (2, 0),
     (1, 4), (2, 4), (3, 4), (4, 0), (4, 1)]
y = [-1] * 5 + [1] * 5
D = [0.1] * 10
h = [1 if x[0] > 0.5 else -1 for x in X]
<<risk|L_D>> = <<sum|sum(<<weight|D[i]>> * <<ind|(<<wrong|h[i] != y[i]>>)>>
          for i in range(10))>>
print(round(L_D, 4))
```

```text
0.2
```

- wrong: O stump erra a mensagem \(i\)? Aqui \(x_i\) é a mensagem e \(y_i\), o rótulo dela.
  Here: sim nas mensagens 4 e 5, não nas outras oito.
- ind: \(\mathbb 1[\dots]\) transforma sim em 1 e não em 0. O Python faz isso sozinho quando você multiplica por `True`.
  Here: dois uns e oito zeros.
- weight: \(D_i\) é o peso da mensagem \(i\).
  Here: 0,1 cada, por enquanto.
- sum: Some nas \(m\) mensagens. Só os erros entram na conta.
  Here: \(0.1 + 0.1\).
- risk: A letra \(D\) é a lista inteira de pesos: nenhum negativo, e a soma é 1.
  Here: 0,2.
- all: O peso total das mensagens que \(h\) erra. Com pesos iguais, é só \(L_S(h)\), a fração de erros da lição 1.
  Here: \(L_D(h) = 0.2\).
:::

(Os pesos ficam nos seus \(m\) exemplos, e não em todas as mensagens do mundo. A letra \(D\) cai bem assim mesmo: \(L_D(h)\) é o risco verdadeiro num mundo que manda o exemplo \(i\) com probabilidade \(D_i\).)

E o programa que você roda a cada rodada é este: ache o stump com o **menor risco ponderado**. Mude os pesos, e outro stump pode ganhar.

## Três rodadas à mão

Chame o primeiro stump de \(h_1\). O índice é o número da rodada, e o mesmo vale para o risco ponderado dele, \(\varepsilon_1 = 0.2\) (épsilon).

Esse stump vai votar na decisão final, mas quanto vale o voto dele? Ele acerta 0,8 do peso e erra 0,2, ou seja, acerta quatro vezes mais do que erra. O AdaBoost (de *adaptive boosting*, algo como reforço adaptativo) dá ao stump um **voto** igual à metade do logaritmo desse quatro.

::: formula
\[ \part{vote}{w_t} = \part{half}{\frac12} \part{log}{\log}\Big(\part{odds}{\frac{1}{\part{eps}{\varepsilon_t}} - 1}\Big) \]

```python
import math

eps = 0.2
odds = <<odds|1 / <<eps|eps>> - 1>>
w = <<half|0.5 *>> <<log|math.log>>(odds)
print(odds, round(<<vote|w>>, 3))
```

```text
4.0 0.693
```

- eps: O risco ponderado do stump desta rodada.
  Here: 0,2.
- odds: É o mesmo que \((1 - \varepsilon_t)/\varepsilon_t\): o peso que ele acerta dividido pelo peso que ele erra.
  Here: \(0.8 / 0.2 = 4\).
- log: O logaritmo natural (como todo \(\log\) deste curso). O log leva 1 a 0, então uma moeda não ganha voto.
  Here: \(\log 4 \approx 1.386\).
- half: Uma escala. A prova vai mostrar por que é exatamente meio.
  Here: 0,693, que por acaso é \(\log 2\).
- vote: Quanto melhor o stump, maior o voto dele.
  Here: \(w_1 \approx 0.693\).
- all: Metade do log de quantas vezes mais o stump acerta do que erra, contando por peso.
  Here: 0,693.
:::

Cuidado com a letra: nas lições [9a](../../09a-halfspaces-perceptron/3-page/3-page.html) e [9b](../../09b-linear-regression/3-page/3-page.html), \(\mathbf w\) era uma lista de pesos de palavras. Aqui, \(w_t\) é o *voto* do stump \(t\), e *peso* é coisa de mensagem.

O mesmo número também diz como repesar. Aqui, \(e^{w_1} = e^{\log 2} = 2\). Então **dobre** o peso de toda mensagem que o stump errou, **corte pela metade** o peso de toda mensagem que ele acertou e reajuste para o total voltar a ser 1.

::: pencil
Faça a conta. Oito mensagens têm 0,1 e foram acertadas, duas têm 0,1 e foram erradas. Quais são os pesos novos? Depois, dê nota ao mesmo stump, \(h_1\), com eles.

:::: answer Confira
As certas: \(0.05\) cada, são oito, dá \(0.4\). As erradas: \(0.2\) cada, são duas, dá \(0.4\). O total é 0,8, então divida por 0,8: **\(1/16\) para as oito, \(1/4\) para as mensagens 4 e 5.**

E o risco ponderado de \(h_1\) agora é \(1/4 + 1/4 = 1/2\).
::::
:::

No caso geral, os erros são multiplicados por \(e^{w_t}\) e o resto por \(e^{-w_t}\), e uma linha só escreve os dois, porque \(y_i h_t(x_i)\) é \(+1\) quando acerta e \(-1\) quando erra.

::: formula
\[ \part{new}{D_i^{(t+1)}} = \frac{\part{old}{D_i^{(t)}}\, \part{factor}{e^{-w_t y_i h_t(x_i)}}}{\part{total}{\sum_{j=1}^m D_j^{(t)} e^{-w_t y_j h_t(x_j)}}} \]

```python
import math

y = [-1] * 5 + [1] * 5
h = [-1, -1, -1, 1, 1, 1, 1, 1, 1, 1]
D, w = [0.1] * 10, math.log(2)
u = [<<old|D[i]>> * <<factor|math.exp(-w * y[i] * h[i])>> for i in range(10)]
D = [<<new|ui>> / <<total|sum(u)>> for ui in u]
print(round(D[0], 4), round(D[3], 4))
```

```text
0.0625 0.25
```

- old: O peso da mensagem \(i\) nesta rodada. O \((t)\) lá em cima é o número da rodada, não é expoente.
  Here: 0,1.
- factor: \(y_i h_t(x_i)\) é \(+1\) ou \(-1\), então isso encolhe a mensagem certa por \(e^{-w_t}\) e aumenta a errada por \(e^{w_t}\). (\(e \approx 2.718\), o número de Euler.)
  Here: \(1/2\) para a mensagem 1, \(2\) para a mensagem 4.
- total: O mesmo produto somado em todas as mensagens (com a letra \(j\), já que \(i\) está ocupada).
  Here: \(8 \cdot 0.05 + 2 \cdot 0.2 = 0.8\).
- new: Dividir pelo total faz os pesos voltarem a somar 1.
  Here: \(1/16\) e \(1/4\).
- all: Abaixe o que você acertou, aumente o que você errou, reajuste.
  Here: a mensagem 4 vai de 0,1 para 0,25.
:::

Agora dê nota a \(h_1\) com os pesos novos: \(1/4 + 1/4 = 1/2\). O campeão de um minuto atrás virou exatamente uma moeda, e não é por acaso: essa atualização sempre faz isso com o stump mais recente. Então a rodada 2 precisa trazer alguém novo.

**Rodada 2.** Com a 4 e a 5 pesadas, o melhor stump agora é “spam se free \(> 2.5\)”. Esse stump acerta as duas. O preço são as mensagens 6 e 7, spam com poucos “free”, com \(1/16\) cada: \(\varepsilon_2 = 1/8\). Como acerta sete vezes mais do que erra, o voto desse stump é \(w_2 = \tfrac12 \log 7 \approx 0.973\).

**Rodada 3.** Repese de novo. Agora a 6 e a 7 levam \(1/4\) cada, a 4 e a 5 levam \(1/7\), e as outras seis, \(1/28\). Ganha “spam se click \(> 3.5\)”, que só erra a 9 e a 10, dois pesos-pena: \(\varepsilon_3 = 1/14\), voto \(w_3 = \tfrac12 \log 13 \approx 1.282\).

[[diagram:reweight]]

Três stumps, cada um errando duas mensagens. Agora eles votam: cada um diz \(+1\) ou \(-1\), você multiplica pelo voto dele, soma tudo e pega o sinal.

::: formula
\[ \part{out}{h_s(x)} = \part{sign}{\operatorname{sign}}\Big(\part{sum}{\sum_{t=1}^{T}} \part{vote}{w_t}\, \part{ans}{h_t(x)}\Big) \]

```python
import math

x = (1, 4)
w = [math.log(2), math.log(7) / 2, math.log(13) / 2]
h = [1 if x[0] > 0.5 else -1,
     1 if x[0] > 2.5 else -1,
     1 if x[1] > 3.5 else -1]
s = <<sum|sum(<<vote|w[t]>> * <<ans|h[t]>> for t in range(3))>>
print(h, round(s, 3), <<out|<<sign|1 if s > 0 else -1>>>>)
```

```text
[1, -1, 1] 1.003 1
```

- ans: O que o stump número \(t\) diz sobre a mensagem.
  Here: a mensagem 6, um “free” e quatro “click”: spam, ok, spam.
- vote: Com que força o stump diz isso.
  Here: 0,693, 0,973, 1,282.
- sum: Some os votos com sinal das \(T\) rodadas. Sai um score.
  Here: \(0.693 - 0.973 + 1.282 = 1.003\).
- sign: Ganha o lado com mais voto no total.
  Here: positivo, então spam.
- out: \(h_s\) é a hipótese que o AdaBoost devolve depois de \(T\) rodadas.
  Here: ela diz spam, e a mensagem 6 é spam.
- all: Cada stump vota spam ou ok com a força que tem, e o lado mais pesado ganha.
  Here: o segundo stump perde a votação para os outros dois. A mensagem 4, um “free” e um “click”, recebe spam, ok, ok e score \(-1.562\): ok.
:::

Confira as dez e dá **dez em dez**. Nenhum stump sozinho passava de oito. A votação desenha uma escada, e uma escada consegue seguir uma diagonal. Com três regras fracas você montou uma forte, e fez isso a lápis.

::: fold As três rodadas num programa só
Cada linha da saída é uma rodada: o risco ponderado do stump, o voto dele, o risco empírico da votação até ali e o peso da mensagem 4 depois da atualização.

```python
import math

X = [(0, 0), (0, 1), (0, 3), (1, 1), (2, 0),
     (1, 4), (2, 4), (3, 4), (4, 0), (4, 1)]
y = [1 if a + b >= 4 else -1 for a, b in X]
D, f = [0.1] * 10, [0.0] * 10
for j, theta in [(0, 0.5), (0, 2.5), (1, 3.5)]:
    h = [1 if x[j] > theta else -1 for x in X]
    eps = sum(d for d, hi, yi in zip(D, h, y) if hi != yi)
    w = 0.5 * math.log(1 / eps - 1)
    f = [fi + w * hi for fi, hi in zip(f, h)]
    u = [d * math.exp(-w * yi * hi) for d, yi, hi in zip(D, y, h)]
    D = [ui / sum(u) for ui in u]
    L_S = sum((1 if fi > 0 else -1) != yi for fi, yi in zip(f, y))
    print(round(eps, 3), round(w, 3), L_S / 10, round(D[3], 4))
```

Ele imprime

```
0.2 0.693 0.2 0.25
0.125 0.973 0.2 0.1429
0.071 1.282 0.0 0.0769
```

Olhe a terceira coluna. Depois de duas rodadas, a votação ainda errava duas mensagens em dez: agora acertava a 4 e a 5 e errava a 6 e a 7. **O risco empírico não precisa cair a cada rodada.** Uma outra coisa precisa, e ela é a heroína da prova mais abaixo.

Os pesos da rodada 2 para as dez: \(1/28\) nas mensagens 1, 2, 3, 8, 9 e 10, \(1/7\) na 4 e na 5, \(1/4\) na 6 e na 7.
:::

::: fold E se o AdaBoost não parar no três?
Ele não sabe que já acabou. A rodada 3 deixa pesados os erros dela, a 9 e a 10 (\(1/4\) cada), e a rodada 4 devolve de novo o stump da rodada 1, “spam se free \(> 0.5\)”, com \(\varepsilon_4 = 2/13 \approx 0.154\) e voto \(\tfrac12 \log(11/2) \approx 0.852\). Daí em diante os três stumps se revezam. A votação continua perfeita até a rodada 12, enquanto a quantidade \(Z_t\) da prova não para de cair: 0,197 depois da rodada 4, 0,025 depois da rodada 12. Um stump pode votar mais de uma vez.
:::

## Agora com as mensagens de verdade

Essa receita é o AdaBoost inteiro: comece com pesos iguais e depois repita. Ache o stump com o menor risco ponderado, dê o voto a ele, repese. Depois de \(T\) rodadas, todos votam.

São dez contagens de palavras, vinte mil mensagens, um stump por rodada. Cada stump novo mal ganha de uma moeda nos pesos que recebe.

[[lab]]

## Fraco e Forte têm a palavra

O que você montou agora tem cargo, e já tem gente disputando. Conheça dois aprendizes, **Fraco** e **Forte**. Cada um faz uma promessa sobre as mensagens novas.

::: talk
**Forte:** Você diz o erro que topa aceitar. 1%, 0,01%, o que for. Com mensagens suficientes, eu fico abaixo dele.

**Fraco:** Isso eu não sei fazer. Prometo ganhar de uma moeda, e só.

**Forte:** Ganhar por quanto? Promessa precisa de número.

**Fraco:** Por \(\gamma\), gama. É a minha vantagem. Pode ser pequena, mas está fixada antes de eu ver as suas mensagens.

**Forte:** E quanto tempo você leva para treinar?

**Fraco:** Com stumps, um segundo. Pode me chamar cem vezes.
:::

O Forte você já conhece: é o aprendizado PAC da lição [3](../../03-a-formal-learning-model/3-page/3-page.html). Você escolhe a acurácia \(\varepsilon\) e a confiança \(\delta\), e ele entrega risco verdadeiro no máximo \(\varepsilon\) com probabilidade de pelo menos \(1 - \delta\).

A promessa do Fraco vem com uma condição. Pegue uma classe de regras \(\mathcal H\) e uma tarefa em que alguma regra de \(\mathcal H\) nunca erra. Então o Fraco devolve uma regra com risco verdadeiro no máximo \(\tfrac12 - \gamma\), com probabilidade de pelo menos \(1 - \delta\). A regra que ele devolve pode ser bem mais simples que qualquer uma de \(\mathcal H\), um stump, por exemplo. A única coisa de que você abriu mão foi escolher a acurácia.

Nas mensagens do jeito que chegam, o melhor stump tem risco verdadeiro 0,375: ganha de uma moeda por 0,125. Mas isso com os pesos iguais, sem mexer em nada. Um aprendiz fraco tem que prometer uma margem para *qualquer* distribuição de pesos, e nas mensagens repesadas do laboratório o melhor stump às vezes ganha de uma moeda por só 0,046.

[[diagram:weak]]

::: fold A definição exata de um aprendiz γ-fraco
**Definição (aprendizado \(\gamma\)-fraco).** Seja \(\gamma > 0\).

- Um algoritmo de aprendizado \(A\) é um **aprendiz \(\gamma\)-fraco** para uma classe \(\mathcal H\) se alguma função \(m_{\mathcal H}: (0, 1) \to \mathbb N\) dá conta do seguinte. Escolha qualquer \(\delta \in (0, 1)\), qualquer distribuição \(\mathcal D\) sobre \(\mathcal X\) e qualquer rotulagem \(f: \mathcal X \to \{\pm 1\}\) para a qual valha a realizabilidade em relação a \(\mathcal H, \mathcal D, f\). Dê a \(A\) pelo menos \(m_{\mathcal H}(\delta)\) exemplos i.i.d. de \(\mathcal D\), rotulados por \(f\). Então, com probabilidade de pelo menos \(1 - \delta\), a hipótese \(h\) que ele devolve tem \(L_{(\mathcal D, f)}(h) \le \tfrac12 - \gamma\).
- Uma classe \(\mathcal H\) é **\(\gamma\)-fracamente aprendível** se existe um aprendiz \(\gamma\)-fraco para ela.

Realizabilidade quer dizer que alguma hipótese de \(\mathcal H\) tem risco verdadeiro 0, e \(\mathbb N\) é \(1, 2, 3, \dots\) O número \(\gamma\) é a **vantagem** do aprendiz (em inglês, *edge*). Comparando com o aprendizado PAC, só uma coisa mudou: a acurácia não é você que escolhe.
:::

Uma promessa modesta não salva uma classe perdida (com dimensão VC infinita também não existe aprendiz fraco), mas pode economizar **tempo**, justamente o que a lição [8](../../08-runtime-of-learning/3-page/3-page.html) disse que ia faltar. (O porquê está nos extras, em [aprender fraco é mais fácil?](#fold-the-lower-bound-and-the-recipe-for-a-fast-weak-learner))

## Por que os erros somem

Os dez em dez podiam ter sido sorte, mas não foram: se toda rodada ganha de uma moeda por pelo menos \(\gamma\), existe um teto para a fração das mensagens rotuladas que a votação erra, e **cada rodada empurra esse teto para baixo por um fator fixo.**

::: formula
\[ \part{risk}{L_S(h_s)} \le \part{ceil}{e^{-2 \part{edge}{\gamma}^2 \part{rounds}{T}}} \]

```python
import math

gamma = <<edge|0.3>>
L_S = <<risk|0 / 10>>
for T in <<rounds|(3, 13, 40)>>:
    ceiling = <<ceil|math.exp(-2 * gamma ** 2 * T)>>
    print(T, round(ceiling, 3), int(10 * ceiling), L_S)
```

```text
3 0.583 5 0.0
13 0.096 0 0.0
40 0.001 0 0.0
```

- edge: A vantagem sobre uma moeda que, por suposição, **toda** rodada tem: \(\varepsilon_t \le \tfrac12 - \gamma\).
  Here: a pior das nossas três rodadas tinha \(\varepsilon = 0.2\), então \(\gamma = 0.3\).
- rounds: O número de rodadas. As rodadas 13 e 40 são um “e se”: supõem que a vantagem se mantém.
  Here: 3, 13 e 40.
- ceil: Multiplique \(e^{-2\gamma^2}\), um número menor que 1, por ele mesmo \(T\) vezes.
  Here: \(0.835^3 \approx 0.583\).
- risk: \(L_S(h_s)\) é o risco empírico da votação: a fração das mensagens de treino que ela erra.
  Here: 0 em 10, bem abaixo do teto.
- all: Com uma vantagem de \(\gamma\) em toda rodada, depois de \(T\) rodadas a votação erra no máximo essa fração das mensagens rotuladas.
  Here: o teto deixa espaço para 5 erros em 10 depois de três rodadas, e para nenhum na rodada 13.
:::

**Teorema (o AdaBoost derruba o risco empírico exponencialmente).** Seja \(S\) uma sequência de treino, e suponha que em toda rodada do AdaBoost o aprendiz fraco devolva uma hipótese com \(\varepsilon_t \le \tfrac12 - \gamma\). Então a hipótese \(h_s\) que o AdaBoost devolve depois de \(T\) rodadas satisfaz \(L_S(h_s) \le e^{-2\gamma^2 T}\).

O teto só desce, e a fração de erros é um número inteiro de mensagens dividido por \(m\). Então, quando o teto cai abaixo de \(1/m\), o número de erros só pode ser **zero**. Você vai precisar disso já, já.

Nas mensagens, a vantagem não é fixa: o primeiro stump ganha de uma moeda por 13 pontos, o centésimo por cerca de 5. Um teto calculado rodada por rodada continua caindo a cada vez, mas fica muito acima do que acontece de verdade: 29% depois de 40 rodadas, contra os 3% que você viu. O raciocínio está certo, só que o número é folgado.

O truque da prova: não conte erros, que ficam pulando. Pegue a mensagem 4 depois da rodada 1. A votação diz spam com força 0,69, e a verdade é ok. A verdade vezes o total dos votos é o **score com sinal**, aqui \(-0.69\), e a mensagem paga como multa \(e\) elevado a esse score com o sinal trocado: \(e^{0.69} = 2\). Uma mensagem certa paga 0,5. A média nas dez é \((2 \cdot 2 + 8 \cdot 0.5)/10 = 0.8\). Chame essa média de \(Z_t\), depois de \(t\) rodadas.

\(Z_t\) nunca fica abaixo da fração de erros, e a rodada \(t\) multiplica \(Z_t\) por exatamente \(2\sqrt{\varepsilon_t(1 - \varepsilon_t)}\), que é menor que 1 sempre que o stump ganha de uma moeda.

::: cauliflower
A prova completa está no próximo bloco dobrado, em cinco passos. Na primeira leitura dá para passar direto por ela, e ir direto para o caso do suporte.
:::

::: fold A prova completa, em cinco passos
Se alguma rodada tem \(\varepsilon_t = 0\), o voto \(w_t\) seria infinito, mas aí esse stump não erra nada, e o AdaBoost para e devolve esse stump. Então suponha \(0 < \varepsilon_t \le \tfrac12 - \gamma\): todo voto é finito e positivo.

Escreva \(f_t = \sum_{p \le t} w_p h_p\) para o score acumulado depois de \(t\) rodadas, com \(f_0 \equiv 0\) (a função nula). O AdaBoost devolve \(h_s = \operatorname{sign}(f_T)\). A quantidade que a gente acompanha é

::: formula
\[ \part{z}{Z_t} = \part{avg}{\frac1m \sum_{i=1}^m} \part{pen}{e^{-\part{signed}{y_i f_t(x_i)}}} \]

```python
import math

y = [-1] * 5 + [1] * 5
h1 = [-1, -1, -1, 1, 1, 1, 1, 1, 1, 1]
f = [math.log(2) * h for h in h1]
Z = <<avg|sum(<<pen|math.exp(-<<signed|y[i] * f[i]>>)>> for i in range(10)) / 10>>
print(round(<<z|Z>>, 3))
```

```text
0.8
```

- signed: Positivo quando o score aponta para o lado certo, negativo quando aponta para o errado.
  Here: depois da rodada 1, \(+0.693\) em oito mensagens e \(-0.693\) na 4 e na 5.
- pen: A multa: pequena para uma resposta certa e confiante, maior que 1 para uma errada.
  Here: 0,5 para as oito, 2 para as duas.
- avg: A média nas mensagens.
  Here: \((8 \cdot 0.5 + 2 \cdot 2)/10\).
- z: \(Z_t\) depois de \(t\) rodadas. \(Z_0 = 1\), já que toda multa é \(e^0\).
  Here: \(Z_1 = 0.8\).
- all: A multa média do score acumulado.
  Here: 0,8.
:::

[[diagram:telescope]]

**Passo 1: o risco empírico é no máximo \(Z_T\).**

::: steps
Se \(h_s\) erra o exemplo \(i\), então \(y_i f_T(x_i) \le 0\), logo \(e^{-y_i f_T(x_i)} \ge 1\).
Why: com \(y_i = +1\), um erro quer dizer \(f_T(x_i) \le 0\), e com \(y_i = -1\) quer dizer \(f_T(x_i) > 0\).

Então \(\mathbb 1[h_s(x_i) \neq y_i] \le e^{-y_i f_T(x_i)}\) para todo \(i\).
Why: se \(h_s\) acerta, o lado esquerdo é 0, e uma exponencial é positiva.

Tirando a média em \(i\), sai \(L_S(h_s) \le Z_T\).
Why: isso vale seja qual for o rótulo dado a um score empatado, \(f_T = 0\), já que aí o termo é 1.
:::

**Passo 2: um produto telescópico.** Basta achar um teto para a razão de cada rodada, porque
\[ Z_T = \frac{Z_T}{Z_0} = \frac{Z_T}{Z_{T-1}} \cdot \frac{Z_{T-1}}{Z_{T-2}} \cdots \frac{Z_1}{Z_0}. \]
Tip: O total final é o primeiro total, que é 1, multiplicado pela mudança de cada rodada, porque todos os totais do meio se cancelam.
Formal: Produto telescópico, usando \(Z_0 = 1\) e \(Z_t > 0\).
Tudo o que está no meio se cancela, e \(Z_0 = 1\). Então a gente quer \(Z_{t+1}/Z_t \le e^{-2\gamma^2}\) para todo \(t\).

**Passo 3: os pesos são as multas, em outra escala.** A afirmação é que, para todo \(t \ge 0\) e todo \(i\),

::: formula
\[ \part{d}{D_i^{(t+1)}} = \frac{\part{mine}{e^{-y_i f_t(x_i)}}}{\part{all2}{\sum_{j=1}^m e^{-y_j f_t(x_j)}}} \]

```python
import math

y = [-1] * 5 + [1] * 5
f = [math.log(2) * h for h in
     [-1, -1, -1, 1, 1, 1, 1, 1, 1, 1]]
e = [math.exp(-y[i] * f[i]) for i in range(10)]
D = [<<mine|ei>> / <<all2|sum(e)>> for ei in e]
print(round(<<d|D[3]>>, 4), round(D[0], 4))
```

```text
0.25 0.0625
```

- mine: A multa da mensagem \(i\).
  Here: 2 para a mensagem 4.
- all2: As multas de todas as mensagens, somadas.
  Here: \(8 \cdot 0.5 + 2 \cdot 2 = 8\).
- d: O peso da mensagem \(i\) na próxima rodada.
  Here: \(2/8\), o mesmo \(1/4\) que você achou dobrando e cortando pela metade.
- all: O próximo peso de uma mensagem é a fatia dela na multa total.
  Here: 0,25 para a mensagem 4, 0,0625 para a mensagem 1.
:::

::: steps
Para \(t = 0\), toda multa é 1, então o lado direito é \(1/m = D_i^{(1)}\).
Why: \(f_0 \equiv 0\).

Suponha que \(D_i^{(t)} = e^{-y_i f_{t-1}(x_i)}/N\), em que \(N\) é a soma do denominador para \(t-1\). Então \(D_i^{(t)} e^{-w_t y_i h_t(x_i)} = e^{-y_i f_t(x_i)}/N\).
Why: \(f_t = f_{t-1} + w_t h_t\), e os expoentes se somam.

Reajustar para o total 1 cancela o \(N\) e dá a afirmação para \(t\).
Why: \(N\) é o mesmo para todo \(i\).
:::

**Passo 4: calcule uma razão exatamente.** Por \(f_{t+1} = f_t + w_{t+1}h_{t+1}\) e pelo Passo 3,
\[ \frac{Z_{t+1}}{Z_t} = \frac{\sum_i e^{-y_i f_t(x_i)}\, e^{-y_i w_{t+1} h_{t+1}(x_i)}}{\sum_j e^{-y_j f_t(x_j)}} = \sum_{i=1}^m D_i^{(t+1)} e^{-y_i w_{t+1} h_{t+1}(x_i)}. \]
Tip: O quanto o total encolhe numa rodada é a média, com os pesos daquela rodada, do fator pelo qual a multa de cada mensagem é multiplicada.
Os exemplos errados pesam \(\varepsilon_{t+1}\) no total e os certos, \(1 - \varepsilon_{t+1}\). E \(e^{w} = \sqrt{(1-\varepsilon)/\varepsilon}\) pela definição do voto. Escrevendo \(\varepsilon\) para \(\varepsilon_{t+1}\) e \(w\) para \(w_{t+1}\):

::: formula
\[ \part{ratio}{\frac{Z_{t+1}}{Z_t}} = \part{right}{e^{-w}(1 - \varepsilon)} + \part{wrong}{e^{w}\varepsilon} = \part{root}{2\sqrt{\varepsilon(1 - \varepsilon)}} \]

```python
import math

eps = 0.2
w = 0.5 * math.log(1 / eps - 1)
right = <<right|math.exp(-w) * (1 - eps)>>
wrong = <<wrong|math.exp(w) * eps>>
root = <<root|2 * math.sqrt(eps * (1 - eps))>>
print(round(<<ratio|right + wrong>>, 4), round(root, 4))
```

```text
0.8 0.8
```

- right: O peso dos exemplos certos, encolhido.
  Here: \(0.5 \cdot 0.8 = 0.4\).
- wrong: O peso dos exemplos errados, aumentado.
  Here: \(2 \cdot 0.2 = 0.4\). Igual! É o “exatamente uma moeda” que você achou na mão.
- ratio: O fator pelo qual esta rodada multiplica \(Z_t\).
  Here: \(Z_1/Z_0 = 0.8\).
- root: As duas metades valem \(\sqrt{\varepsilon(1-\varepsilon)}\) cada, então a soma é o dobro disso.
  Here: \(2\sqrt{0.16} = 0.8\).
- all: Com o voto do AdaBoost, uma rodada com risco ponderado \(\varepsilon\) encolhe \(Z_t\) por exatamente \(2\sqrt{\varepsilon(1-\varepsilon)}\).
  Here: 0,8.
:::

**Passo 5: ache o teto da razão.**

::: steps
\(2\sqrt{\varepsilon_{t+1}(1-\varepsilon_{t+1})} \le 2\sqrt{(\tfrac12 - \gamma)(\tfrac12 + \gamma)} = \sqrt{1 - 4\gamma^2}\).
Why: \(a(1-a)\) cresce em \([0, \tfrac12]\) (a derivada é \(1 - 2a \ge 0\)), e \(\varepsilon_{t+1} \le \tfrac12 - \gamma\).

\(\sqrt{1 - 4\gamma^2} \le \sqrt{e^{-4\gamma^2}} = e^{-2\gamma^2}\).
Why: \(1 - a \le e^{-a}\) para todo real \(a\), já que \(e^{-a} - 1 + a\) tem o mínimo, 0, em \(a = 0\).

Portanto, \(L_S(h_s) \le Z_T \le e^{-2\gamma^2 T}\). \(\blacksquare\)
Why: Passos 1 e 2.
:::
:::

::: fold E “exponencialmente” é rápido até que ponto?
Para algumas vantagens, aqui estão o fator exato por rodada, \(\sqrt{1 - 4\gamma^2}\), o mais amigável \(e^{-2\gamma^2}\), que entrou no lugar dele, e o número de rodadas que leva o teto a 1%.

```python
import math

for gamma in (0.05, 0.1, 0.2, 0.3, 0.45):
    per_round = math.sqrt(1 - 4 * gamma ** 2)
    bound = math.exp(-2 * gamma ** 2)
    assert per_round <= bound
    T = math.ceil(math.log(100) / (2 * gamma ** 2))
    print(gamma, round(per_round, 4), round(bound, 4), T)
```

Ele imprime

```
0.05 0.995 0.995 922
0.1 0.9798 0.9802 231
0.2 0.9165 0.9231 58
0.3 0.8 0.8353 26
0.45 0.4359 0.667 12
```

Um stump que acerta 60% das vezes em qualquer distribuição de pesos (\(\gamma = 0.1\)) leva o risco empírico a 1% em no máximo 231 rodadas.

No caso do suporte, em que \(\gamma = 1/6\), o fator exato é \(\sqrt{8/9} \approx 0.943\) e o amigável é \(e^{-1/18} \approx 0.946\). O teto amigável não deixa espaço nem para um erro em 300, a partir da rodada 103. Uma conta mais fina, com o fator exato, já faz isso na rodada 97.
:::

::: fold Uma cota mais justa, e por que o voto é a metade de um log
O Passo 4 é uma igualdade, então, sem supor nenhuma vantagem comum, a prova mostra

::: formula
\[ \part{risk}{L_S(h_s)} \le \part{prod}{\prod_{t=1}^{T}} \part{factor}{2\sqrt{\varepsilon_t(1 - \varepsilon_t)}} \]

```python
import math

eps = [0.2, 0.125, 1 / 14]
Z = <<prod|math.prod(<<factor|2 * math.sqrt(e * (1 - e))>> for e in eps)>>
print(<<risk|0 / 10>>, round(Z, 3))
```

```text
0.0 0.273
```

- factor: O fator exato de encolhimento da rodada \(t\).
  Here: 0,8, 0,6614, 0,5151.
- prod: \(\prod\) está para a multiplicação como \(\sum\) está para a soma.
  Here: o produto deles, \(Z_3 = 0.273\).
- risk: Continua sendo a fração das mensagens de treino que a votação erra.
  Here: 0.
- all: O risco empírico é no máximo o produto do fator de encolhimento de cada rodada.
  Here: no máximo 0,273 depois de três rodadas, muito melhor que 0,583.
:::

Com \(\gamma_t = \tfrac12 - \varepsilon_t\), o Passo 5 aplicado rodada por rodada dá \(Z_T \le e^{-2\sum_t \gamma_t^2}\): cada rodada entra com a própria vantagem.

```python
import math

eps = [0.2, 0.125, 1 / 14]
Z = math.prod(2 * math.sqrt(e * (1 - e)) for e in eps)
g = [0.5 - e for e in eps]
print(round(Z, 3), round(math.exp(-2 * sum(v * v for v in g)), 3))
```

Ele imprime `0.273 0.437`.

Quanto ao voto: a razão, antes de substituir o valor, é \(e^{-w}(1-\varepsilon) + e^{w}\varepsilon\). A derivada em \(w\), \(-e^{-w}(1-\varepsilon) + e^{w}\varepsilon\), é zero exatamente quando \(e^{2w} = (1-\varepsilon)/\varepsilon\), e a segunda derivada é positiva. Então o \(w_t = \tfrac12\log(1/\varepsilon_t - 1)\) do AdaBoost é o voto que mais encolhe \(Z_t\) nesta rodada. É daí que vem o meio. Uma busca em grade concorda:

```python
import math

eps = 0.2
def ratio(w):
    return math.exp(-w) * (1 - eps) + math.exp(w) * eps

grid = [k / 1000 for k in range(3000)]
best_w = min(grid, key=ratio)
print(best_w, round(0.5 * math.log(1 / eps - 1), 3))
print(round(ratio(best_w), 4), 2 * math.sqrt(eps * (1 - eps)))
```

Ele imprime `0.693 0.693` e `0.8 0.8`.
:::

::: fold Veja os Passos 3 e 4 acontecerem nas dez mensagens
Este programa não usa a regra de dobrar e cortar pela metade: os pesos saem direto da fórmula do Passo 3. Cada linha mostra \(\varepsilon_t\), a razão \(Z_t/Z_{t-1}\) e \(2\sqrt{\varepsilon_t(1-\varepsilon_t)}\).

```python
import math

X = [(0, 0), (0, 1), (0, 3), (1, 1), (2, 0),
     (1, 4), (2, 4), (3, 4), (4, 0), (4, 1)]
y = [1 if a + b >= 4 else -1 for a, b in X]
D, f, Z = [0.1] * 10, [0.0] * 10, 1.0
for j, theta in [(0, 0.5), (0, 2.5), (1, 3.5)]:
    h = [1 if x[j] > theta else -1 for x in X]
    eps = sum(d for d, hi, yi in zip(D, h, y) if hi != yi)
    w = 0.5 * math.log(1 / eps - 1)
    f = [fi + w * hi for fi, hi in zip(f, h)]
    e = [math.exp(-yi * fi) for yi, fi in zip(y, f)]
    D = [ei / sum(e) for ei in e]
    root = 2 * math.sqrt(eps * (1 - eps))
    Z, ratio = sum(e) / 10, sum(e) / 10 / Z
    print(round(eps, 3), round(ratio, 4), round(root, 4))
```

Ele imprime

```
0.2 0.8 0.8
0.125 0.6614 0.6614
0.071 0.5151 0.5151
```
:::

## Conserte o bug

Os seus usuários ficaram encantados por quase uma semana, mas aí o suporte escreveu dizendo que o spam que ainda passava chegava **fora de hora**.

As mensagens legítimas do suporte chegam dentro de uma janela do expediente. O que chega antes de a janela abrir, ou depois de ela fechar, é spam. O problema é que a janela muda de semana para semana: abre em algum ponto entre 5 e 10 horas e fecha em algum ponto entre 16 e 22, e ninguém avisa o filtro.

Então o time acrescentou um número a cada mensagem: a hora em que ela foi enviada, de 0 a 24. A verdade sobre esse número tem dois cortes e três pedaços (spam, ok, spam), mas um stump tem um corte só, e não consegue dizer isso, ponha o corte onde puser.

O plano é uma tarefa agendada. Toda noite, o AdaBoost treina stumps na hora de envio, nas 300 mensagens rotuladas daquele dia, e ninguém fica olhando. Você escreve o número de rodadas \(T\) no agendamento **uma vez**. A chefe quer uma promessa sobre esse número: *toda noite, seja qual for a janela, a votação acerta as 300.*

Para prometer isso, o teorema precisa de um número: a vantagem.

::: guess
Numa noite qualquer, depois de uma repesagem qualquer, quão ruim pode ser o **melhor** stump?

- Ruim como uma moeda, 1/2: Aí não haveria vantagem nenhuma. Procure três stumps em especial.
+ Não passa de 1/3: Isso. Três stumps dividem entre si toda a culpa.
- Sempre abaixo de 0,2: Em algumas noites, sim. Uma promessa tem que cobrir a pior.

---

Corte as horas nas duas pontas da janela. Para cada um dos três pedaços, existe um stump que erra **naquele pedaço e em mais nenhum lugar**:

[[diagram:desk]]

Os três pedaços dividem um peso total de 1, por mais que o AdaBoost tenha embaralhado esse peso. Então não tem como os três passarem de \(1/3\) cada um. O stump do pedaço mais leve tem risco ponderado no máximo \(1/3\), e o aprendiz escolhe o melhor stump que existe, e o stump escolhido vai ser pelo menos tão bom quanto esse.
:::

Isso é uma vantagem de \(\gamma = \tfrac12 - \tfrac13 = \tfrac16\), em toda rodada de toda noite, sem depender de sorte nenhuma. (E, se algum stump acertar tudo, o AdaBoost para ali com uma resposta perfeita.) Ponha isso no teorema, e \(2\gamma^2 T\) vira \(T/18\):

\[ L_S(h_s) \le e^{-T/18}. \]
Tip: A fração das mensagens que a votação final erra tem um teto que cai pelo mesmo fator a cada rodada.
Formal: Vale para o exemplo das horas, em que toda rodada tem vantagem de pelo menos \(1/6\).

Em qualquer noite, depois de \(T\) rodadas, no máximo essa fração das 300 mensagens está errada. Onde esse teto não deixa espaço nem para um erro, não há nenhum. Descubra a partir de que \(T\) isso acontece.

::: /guess

[[lab-act2]]

## O que você tem agora

::: recap
- Um **decision stump** faz uma pergunta só. Sozinho, ele é fraco.
- O **AdaBoost** deixa pesados os erros do último stump, treina o próximo e põe todos para votar com \(w_t = \tfrac12\log(1/\varepsilon_t - 1)\).
- Uma vantagem de \(\gamma\) em **qualquer** distribuição de pesos dá \(L_S(h_s) \le e^{-2\gamma^2 T}\): com rodadas suficientes, nenhuma mensagem de treino fica errada.
- O risco empírico pode subir e descer. A multa \(Z_t\), que fica acima do risco empírico, só cai.
:::

## O próximo bug

A tarefa da noite foi para o ar com a promessa, e o filtro de palavras foi junto, uma votação de 100 stumps que errava 0,9% das suas vinte mil mensagens rotuladas. A nota de versão anunciava o número, toda orgulhosa.

Uma semana depois, o jurídico de um cliente quis esses 0,9% no contrato, e o advogado leu a linha duas vezes e perguntou: “0,9% de **quais** mensagens?”

A resposta é: das mensagens em que o filtro foi treinado. Toda garantia que o AdaBoost deu a você aqui é sobre essas mensagens, e o memorizador da lição 1 também era perfeito nas mensagens que tinha decorado. Pior: uma votação de 100 stumps mora numa classe muito maior que a de um stump só. Maior quanto? E quantas rodadas dá para rodar antes que o músculo a mais custe, nas mensagens novas, mais do que rende? Alguém vai ter que pôr um número nisso antes de assinarem qualquer coisa.

## Ainda com fôlego?

A tarefa da noite está agendada, então daqui em diante é tudo para quem ficou curioso: algumas perguntas para se testar, o jeito rápido de achar stumps, mais dois argumentos, o código e um problema.

### Teste o que ficou

Escreva a resposta e o motivo antes de abrir o bloco dobrado.

**1.** Um aprendiz fraco entrega ao AdaBoost um stump com \(\varepsilon_t = 0.7\). Que voto esse stump recebe? \(Z_t\) ainda encolhe? E o que acontece com \(\varepsilon_t = 0.5\), ou \(0\)?

::: fold Confira a resposta da pergunta 1
Com 0,7, o voto é \(\tfrac12\log(3/7) \approx -0.424\). Voto negativo quer dizer que a votação final escuta o stump ao contrário, e ao contrário o stump tem risco 0,3. \(Z_t\) encolhe por \(2\sqrt{0.7 \cdot 0.3} \approx 0.917\): o Passo 4 nunca usou \(\varepsilon \le \tfrac12\). Com 0,5, o voto é 0, os pesos não se mexem, \(Z_t\) não encolhe e o mesmo stump volta para sempre. Com 0, o voto seria infinito: pare e devolva esse stump, que não erra nada.
:::

**2.** Suponha que o AdaBoost desse a todo stump o voto \(w_t = 1\). Numa rodada com \(\varepsilon_t = 0.25\), por quanto essa rodada multiplicaria \(Z_t\), e quanto dá o voto do próprio AdaBoost?

::: fold Confira a resposta da pergunta 2
Com \(w = 1\): \(e^{-1}(0.75) + e(0.25) \approx 0.956\). Com o voto do AdaBoost: \(2\sqrt{0.25 \cdot 0.75} \approx 0.866\). A expressão \(e^{-w}(1-\varepsilon) + e^{w}\varepsilon\) tem um mínimo só, no voto do AdaBoost, então em qualquer rodada isolada nenhum outro voto encolhe mais o \(Z_t\). (Isso vale para uma rodada, e não para o melhor conjunto possível de \(T\) votos.)
:::

**3.** O suporte cresce para um milhão de mensagens rotuladas por noite. Quantas rodadas o mesmo teto pede? Que parte do argumento fez com que o teto não dependesse da janela?

::: fold Confira a resposta da pergunta 3
É preciso ter \(e^{-T/18} < 10^{-6}\), então \(T > 18\log(10^6) \approx 248.7\): **249 rodadas**, para mais de três mil vezes o volume de mensagens. (Isso é o que este teto certifica, e não o menor número que funcionaria: o fator exato \(\sqrt{8/9}\) resolve com 235.) A independência vem dos três stumps: para quaisquer dois cortes e quaisquer pesos, um deles tem risco ponderado no máximo \(1/3\). O teorema não pergunta mais nada sobre a noite. (A verdade precisa, sim, ter três pedaços. Um suporte com duas janelas exigiria um argumento próprio.)
:::

### O caçador de stumps, e por que ele é rápido

O plano todo depende de achar depressa o melhor stump. Para uma feature \(j\) e a direção \(b = +1\), um stump erra de dois jeitos: deixa passar spam, ou marca como spam uma mensagem ok.

::: formula
\[ \part{f}{F_j(\theta)} = \part{miss}{\sum_{i : y_i = +1} D_i\, \mathbb 1[x_{i,j} \le \theta]} + \part{alarm}{\sum_{i : y_i = -1} D_i\, \mathbb 1[x_{i,j} > \theta]} \]

```python
X = [(0, 0), (0, 1), (0, 3), (1, 1), (2, 0),
     (1, 4), (2, 4), (3, 4), (4, 0), (4, 1)]
y = [-1] * 5 + [1] * 5
D = [1 / 16] * 3 + [1 / 4] * 2 + [1 / 16] * 5

def F(j, th):
    miss = <<miss|sum(d for x, l, d in zip(X, y, D)
               if l == 1 and x[j] <= th)>>
    alarm = <<alarm|sum(d for x, l, d in zip(X, y, D)
                if l == -1 and x[j] > th)>>
    return miss + alarm

print(<<f|F(0, 2.5)>>)
```

```text
0.125
```

- miss: As mensagens de spam no limiar ou abaixo dele, que o stump chama de ok. \(x_{i,j}\) é a contagem \(j\) da mensagem \(i\).
  Here: as mensagens 6 e 7, \(1/16\) cada.
- alarm: As mensagens ok acima dele, que o stump chama de spam. É o alarme falso.
  Here: nenhuma tem mais de dois “free”.
- f: O risco ponderado de “spam se a contagem \(j\) passa de \(\theta\)”.
  Here: 0,125.
- all: O peso do spam que passou mais o peso das boas mensagens marcadas.
  Here: 0,125, o stump da rodada 2.
:::

O stump com \(b = -1\) diz o contrário em todo lugar, então o risco ponderado dele é \(1 - F_j(\theta)\). Uma função só cobre os dois, e a gente quer \(\min_{j} \min_{\theta} \min\{F_j(\theta), 1 - F_j(\theta)\}\): a melhor direção, depois o melhor limiar, depois a melhor palavra.

```python
X = [(0, 0), (0, 1), (0, 3), (1, 1), (2, 0),
     (1, 4), (2, 4), (3, 4), (4, 0), (4, 1)]
y = [-1] * 5 + [1] * 5
D = [1 / 16] * 3 + [1 / 4] * 2 + [1 / 16] * 5

def F(j, th):
    let = sum(d for x, l, d in zip(X, y, D)
              if l == 1 and x[j] <= th)
    flag = sum(d for x, l, d in zip(X, y, D)
               if l == -1 and x[j] > th)
    return let + flag

print(F(0, 2.5), 1 - F(0, 2.5), F(0, 0.5), F(0, 1.5))
```

Ele imprime `0.125 0.875 0.5 0.3125`.

**Só vale a pena testar \(m + 1\) limiares.** Ordene os exemplos pela contagem \(j\), de modo que \(x_{1,j} \le \dots \le x_{m,j}\). Dois limiares com as mesmas mensagens abaixo deles fazem as mesmas previsões, então basta um por intervalo:

::: formula
\[ \part{all2}{\Theta_j} = \part{low}{\{x_{1,j} - 1\}} \cup \part{mids}{\Big\{ \tfrac{x_{i,j} + x_{i+1,j}}{2} : i \in [m-1] \Big\}} \cup \part{high}{\{x_{m,j} + 1\}} \]

```python
v = sorted([0, 0, 0, 1, 2, 1, 2, 3, 4, 4])
low = <<low|{v[0] - 1}>>
mids = <<mids|{(a + b) / 2 for a, b in zip(v, v[1:])}>>
high = <<high|{v[-1] + 1}>>
print(<<all2|sorted(low | mids | high)>>)
```

```text
[-1, 0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.5, 4.0, 5]
```

- low: Um limiar abaixo de todas as contagens.
  Here: \(-1\).
- mids: O ponto médio de cada par de vizinhos na lista ordenada. Vizinhos iguais só repetem um conjunto de mensagens que já estava coberto.
  Here: 0, 0,5, 1 e assim por diante.
- high: Um acima de todas as contagens.
  Here: 5.
- all2: O \(\cup\) junta os três conjuntos, e um conjunto guarda cada valor uma vez só.
  Here: dez limiares para as dez contagens de “free”.
:::

Testar todos do zero custa \(O(dm^2)\), na notação O grande da lição 2. Mas, quando o limiar passa pelo exemplo \(i\), e nenhum outro exemplo tem a mesma contagem, só esse exemplo muda de lado:

\[ F_j(\theta') = F_j(\theta) + y_i D_i. \]
Tip: Quando o limiar passa por um exemplo, o risco ponderado muda pelo peso desse exemplo: sobe se ele é spam, desce se é ok.
Formal: Aqui, \(\theta < x_{i,j} \le \theta'\), e nenhum outro exemplo fica entre os dois limiares.

O peso desse exemplo é somado se ele for spam e subtraído se for ok. Comece abaixo de tudo, onde \(F\) é o peso total das mensagens ok, e vá subindo.

[[diagram:sweep]]

::: fold A varredura contra a força bruta, em código
A linha `F += ...` é a atualização, aplicada a um grupo inteiro de contagens iguais de uma vez, já que os empates atravessam o limiar juntos.

```python
import itertools, random

def risk(th, X, y, D):
    return sum(d for x, l, d in zip(X, y, D)
               if (1 if x > th else -1) != l)

rng = random.Random(1)
X = [rng.randint(0, 9) for _ in range(200)]
y = [rng.choice((-1, 1)) for _ in X]
D = [1 / 200] * 200
brute = min(risk(th, X, y, D) for th in range(-1, 10))
F = best = risk(-1, X, y, D)
rows = sorted(zip(X, y, D))
for x, group in itertools.groupby(rows, key=lambda r: r[0]):
    F += sum(l * d for _, l, d in group)
    best = min(best, F)
print(round(brute, 3), round(best, 3))
```

Ele imprime `0.44 0.44`. Os rótulos são aleatórios, então o melhor stump com \(b = +1\) mal ganha de uma moeda, e os dois métodos acham o mesmo risco.
:::

::: fold Pseudocódigo, custo e mão na massa
```
ERM-Stumps(S, D):
  entrada: sequência de treino S = (x_1, y_1), ..., (x_m, y_m)
           vetor de distribuição D
  meta:    j*, θ*, b* que minimizam o risco ponderado
  F* ← ∞
  for j = 1, ..., d:
    ordene S pela coordenada j, com x_{1,j} ≤ ... ≤ x_{m,j},
      e faça x_{m+1,j} ← x_{m,j} + 1
    F ← Σ_{i : y_i = −1} D_i
    if min(F, 1 − F) < F*:
      F* ← min(F, 1 − F), θ* ← x_{1,j} − 1, j* ← j
      b* ← +1 if F ≤ 1 − F else −1
    for i = 1, ..., m:
      F ← F + y_i D_i
      if min(F, 1 − F) < F* and x_{i,j} ≠ x_{i+1,j}:
        F* ← min(F, 1 − F)
        θ* ← (x_{i,j} + x_{i+1,j}) / 2, j* ← j
        b* ← +1 if F ≤ 1 − F else −1
  return j*, θ*, b*
```

Ordenar custa \(O(m \log m)\) por feature, então uma chamada custa \(O(dm \log m)\). Mas a ordem não depende de \(D\), então o boosting ordena uma vez, guarda as \(d\) listas de índices (espaço \(O(dm)\)), e cada chamada seguinte custa \(O(dm)\).

**Mão na massa (parte 1).**

```python
X = [(0, 0), (0, 1), (0, 3), (1, 1), (2, 0),
     (1, 4), (2, 4), (3, 4), (4, 0), (4, 1)]
y = [1 if a + b >= 4 else -1 for a, b in X]

def erm_stump(X, y, D): ...

if __name__ == "__main__":
    eps, stump = erm_stump(X, y, [0.1] * 10)
    assert abs(eps - 0.2) < 1e-9 and stump == (0, 0.5, 1)
    D1 = [1 / 16] * 3 + [1 / 4] * 2 + [1 / 16] * 5
    eps, stump = erm_stump(X, y, D1)
    assert abs(eps - 0.125) < 1e-9 and stump == (0, 2.5, 1)
```

1. Implemente `erm_stump`, devolvendo o risco ponderado e `(j, theta, b)`. No empate, fique com o primeiro candidato encontrado, na ordem do pseudocódigo.
2. Escreva uma versão de força bruta que testa todo \(j\), todo \(\theta \in \Theta_j\) e as duas direções, e confira com `assert` que as duas concordam em 300 exemplos aleatórios com três features e contagens de 0 a 9.
3. Meça o tempo das duas em features que são números reais aleatórios (contagens de 0 a 9 dão só cerca de uma dúzia de limiares), com \(m\) = 1.000, 2.000 e 4.000. Arrisque as razões antes de rodar.
:::

### Stumps como aprendiz fraco de uma classe mais rica

O caso do suporte usou um fato sobre amostras finitas. Aqui está o irmão mais velho dele, sobre o risco verdadeiro na reta inteira. Seja \(\mathcal H\) o conjunto das **hipóteses de três pedaços**: dois cortes \(\theta_1 < \theta_2\),

\[ h_{\theta_1, \theta_2, b}(x) = \begin{cases} +b & \text{se } x < \theta_1 \text{ ou } x > \theta_2, \\ -b & \text{se } \theta_1 \le x \le \theta_2. \end{cases} \]
Tip: A regra dá um rótulo a tudo o que está fora dos dois cortes e o rótulo oposto a tudo o que está entre eles, cortes incluídos.

Um rótulo fora, o outro dentro, com os cortes incluídos. Seja a **classe base** \(B\) o conjunto dos stumps na reta, as funções \(x \mapsto b \cdot \operatorname{sign}(x - \theta)\), e seja \(\mathrm{ERM}_B\) o que devolve o stump com o menor risco empírico. Nenhum stump consegue expressar uma regra de três pedaços. E no entanto:

**Afirmação.** \(\mathrm{ERM}_B\) é um aprendiz \(\gamma\)-fraco para \(\mathcal H\) com \(\gamma = 1/12\).

::: fold A prova: um pedaço mais leve, uma lasquinha e o ERM
[[diagram:three-piece]]

*Prova.* Fixe \(\mathcal D\) e \(f\) com realizabilidade. Algum \(h^\star = h_{\theta_1, \theta_2, b}\) tem risco verdadeiro 0, então \(f = h^\star\) a não ser num conjunto de probabilidade zero, e, para qualquer stump \(g\), \(L_{(\mathcal D, f)}(g) = \mathcal D(\{x : g(x) \neq h^\star(x)\})\): o peso da região em que os dois discordam.

**Passo 1: algum stump fica a \(1/3\) da perfeição.** Os pedaços \(R_1 = (-\infty, \theta_1)\), \(R_2 = [\theta_1, \theta_2]\) e \(R_3 = (\theta_2, \infty)\) são disjuntos e cobrem a reta, então o mais leve tem \(\mathcal D(R_k) \le 1/3\). Vamos mostrar que, para cada \(k\) e cada \(\eta > 0\), algum stump discorda de \(h^\star\) num conjunto de probabilidade no máximo \(\mathcal D(R_k) + \eta\).

- \(R_1\): o stump \(b \cdot \operatorname{sign}(x - \theta_2)\) só discorda em \(R_1\).
- \(R_3\): pegue \(-b \cdot \operatorname{sign}(x - \theta)\) com \(\theta < \theta_1\). Ele discorda em \(R_3\) e na lasquinha \((\theta, \theta_1)\). Conforme \(\theta\) sobe até \(\theta_1\), as lasquinhas encolhem até sumir, e, pela continuidade da probabilidade, o peso delas tende a 0.
- \(R_2\): pegue \(b \cdot \operatorname{sign}(x - \theta)\) com \(\theta\) lá na esquerda. Ele discorda em \(R_2\) e numa parte de \((-\infty, \theta]\), cujo peso tende a 0 quando \(\theta \to -\infty\).

Então, para todo \(\eta > 0\), existe um stump com risco verdadeiro no máximo \(\tfrac13 + \eta\). (Na reta inteira, um stump nunca é constante, por isso o \(\eta\). Numa amostra finita, um limiar abaixo de todos os pontos é constante, e o \(\eta\) some: foi isso que o suporte usou.)

**Passo 2: o ERM nos stumps acha um quase tão bom.** \(B\) tem dimensão VC 2. Pelo teorema fundamental da lição 6a, ela é PAC aprendível agnosticamente pelo ERM (agnóstico: os rótulos não precisam vir de \(B\), e aqui não vêm). Então existe \(m_B(\varepsilon, \delta)\) tal que, com \(m \ge m_B(\varepsilon, \delta)\) exemplos, com probabilidade de pelo menos \(1 - \delta\),
\[ L_{(\mathcal D, f)}(\mathrm{ERM}_B(S)) \le \min_{g \in B} L_{(\mathcal D, f)}(g) + \varepsilon. \]
Tip: O stump que se sai melhor nos exemplos é, em pontos novos, no máximo \(\varepsilon\) pior que o melhor stump que existe.
Formal: Vale com probabilidade de pelo menos \(1 - \delta\) quando \(m \ge m_B(\varepsilon, \delta)\).
O stump que o ERM acha é no máximo \(\varepsilon\) pior, em pontos novos, que o melhor stump. Tome \(\varepsilon = \eta = 1/24\):
\[ L_{(\mathcal D, f)}(\mathrm{ERM}_B(S)) \le \tfrac13 + \tfrac1{24} + \tfrac1{24} = \tfrac5{12} = \tfrac12 - \tfrac1{12}. \]
Tip: O melhor stump erra, no pior caso, pouco mais de um terço das vezes, aprender com exemplos soma um pouquinho a isso, e o total ainda é claramente melhor que cara ou coroa.
Formal: Usa \(\eta = \varepsilon = 1/24\), com probabilidade de pelo menos \(1 - \delta\).
Isso é um aprendiz \(\tfrac1{12}\)-fraco, com \(m_{\mathcal H}(\delta) = m_B(1/24, \delta)\). \(\blacksquare\)

A regra e os cortes dela em código, com a aritmética da última linha:

```python
from fractions import Fraction as Fr

def three_piece(t1, t2, b):
    return lambda x: -b if t1 <= x <= t2 else b

h = three_piece(2, 5, 1)
print([h(x) for x in (1, 2, 3.5, 5, 6)])
print(Fr(1, 3) + Fr(1, 24) + Fr(1, 24), Fr(1, 2) - Fr(1, 12))
```

Ele imprime `[1, -1, -1, -1, 1]`, com os cortes pertencendo ao pedaço do meio, e `5/12 5/12`.
:::

::: fold Veja 2.000 mundos aleatórios tentarem furar o um terço
Cada tentativa põe 30 pontos aleatórios numa reta, com pesos aleatórios, rotula os pontos por uma regra aleatória de três pedaços e acha o melhor stump na força bruta.

```python
import random

rng, worst = random.Random(0), 0.0
for _ in range(2000):
    xs = sorted(rng.uniform(0, 10) for _ in range(30))
    D = [rng.random() for _ in xs]
    D = [d / sum(D) for d in D]
    t1, t2 = sorted(rng.uniform(0, 10) for _ in range(2))
    y = [-1 if t1 <= x <= t2 else 1 for x in xs]
    stumps = [(th, b) for th in [-1] + xs for b in (1, -1)]
    best = min(sum(d for x, d, l in zip(xs, D, y)
                   if (b if x > th else -b) != l)
               for th, b in stumps)
    worst = max(worst, best)
print(round(worst, 4))
```

Ele imprime `0.3242`. O pior dos melhores stumps em dois mil mundos ainda tem risco ponderado abaixo de um terço.
:::

### Aprender fraco é mais fácil?

Se a conta é de exemplos rotulados, quase não muda nada, mas, se é de tempo de máquina, pode mudar.

::: fold A cota inferior, e a receita de um aprendiz fraco rápido
O teorema fundamental da lição 6a diz que, para \(\varepsilon\) e \(\delta\) pequenos, o aprendizado PAC de uma classe de dimensão VC \(d\) pede pelo menos esta quantidade de exemplos, para alguma constante fixa \(C_1\) (aqui \(d\) não é o número de palavras):

::: formula
\[ \part{m}{m_{\mathcal H}(\varepsilon, \delta)} \ge \part{c}{C_1}\, \frac{\part{vc}{d} + \part{conf}{\log(1/\delta)}}{\part{eps}{\varepsilon}} \]

```python
import math

C1, d, delta = 1, 3, 0.05
for eps in (0.1, 0.01):
    m = <<c|C1>> * (<<vc|d>> + <<conf|math.log(1 / delta)>>) / <<eps|eps>>
    print(eps, round(<<m|m>>, 1))
```

```text
0.1 60.0
0.01 599.6
```

- vc: A dimensão VC da classe.
  Here: 3.
- conf: Cresce devagar conforme você pede mais confiança.
  Here: \(\log 20 \approx 3\).
- eps: A acurácia. Quanto mais fina, mais exemplos.
  Here: 0,1 contra 0,01.
- c: Uma constante que não depende de mais nada. A gente pôs 1 para sair número.
  Here: 1.
- m: Uma cota inferior para o tamanho da amostra.
  Here: cerca de 60 contra 600.
- all: Você precisa de pelo menos cerca de \((d + \log(1/\delta))/\varepsilon\) exemplos.
  Here: isso são pisos, então não dizem quanto um alvo mais fraco economizaria de verdade.
:::

O aprendiz fraco se contenta com bem menos, então essa fórmula não vale para ele, mas, quando \(d = \infty\), um argumento direto resolve. Pegue muito mais pontos fragmentados (*shattered*) do que você tem de exemplos, todos igualmente prováveis, com rótulos tirados no cara ou coroa. Nos pontos que nunca viu, qualquer aprendiz está chutando, então o risco esperado dele fica perto de \(\tfrac12\), e nenhuma vantagem \(\gamma\) sobrevive. Ou seja, deixando a computação de lado, o aprendizado fraco é caracterizado pela dimensão VC, exatamente como o forte.

A esperança está na computação. Escolha uma classe base \(B\) simples e use \(\mathrm{ERM}_B\) como aprendiz fraco de uma \(\mathcal H\) mais rica. Isso funciona se \(\mathrm{ERM}_B\) é rápido e se, sempre que os rótulos vêm de \(\mathcal H\), qualquer stump que ele escolha ainda ganha de uma moeda por \(\gamma\) naqueles exemplos. (Com pesos, \(\mathrm{ERM}_B\) minimiza o risco ponderado.) O aprendiz fraco devolve stumps, e os rótulos vêm de algo mais rico. A pergunta também anda ao contrário: se o aprendizado forte de uma classe é computacionalmente difícil, o fraco também é, já que um aprendiz fraco poderia ser turbinado com boosting. Boosting também serve para provar que um problema é difícil.
:::

### Quando o aprendiz fraco falha

Um aprendiz \(\gamma\)-fraco só promete sucesso com probabilidade de pelo menos \(1 - \delta\), e o AdaBoost o chama \(T\) vezes. Pela cota da união, o aprendiz falha pelo menos uma vez com probabilidade no máximo \(\delta T\), então a conclusão do teorema vale com probabilidade de pelo menos \(1 - \delta T\): com \(\delta = 0.001\) e \(T = 100\), pelo menos 0,9. O conserto sai barato, já que sempre dá para fazer a complexidade amostral crescer só como \(\log(1/\delta)\): rode o aprendiz em vários pedaços independentes e fique com a hipótese que se sair melhor num pedaço final. Custa um pouco de acurácia, então a vantagem encolhe um tiquinho. E o ERM nos stumps, direto nos pesos, não falha nunca.

O aprendiz fraco não tem como prometer uma vantagem que não existe.

Aliás, por que entregar ao aprendiz fraco uma distribuição sobre \(S\) em vez de mensagens novas? Porque uma distribuição sobre os exemplos é uma \(\mathcal D\) perfeitamente válida: o aprendiz poderia sortear exemplos i.i.d. dessa distribuição, se quisesse, e a garantia dele cobre qualquer distribuição. Nas vinte mil mensagens, os \(\varepsilon_t\) vão subindo de 0,37 em direção a 0,5 (0,45 na rodada 100), então ali uma cota com um \(\gamma\) comum é pessimista, e a forma em produto é a honesta.

### AdaBoost em pseudocódigo e código

::: fold O algoritmo, o custo e mão na massa
```
AdaBoost(S, WL, T):
  entrada: sequência de treino S = (x_1, y_1), ..., (x_m, y_m)
           aprendiz fraco WL
           número de rodadas T
  inicialize D^(1) = (1/m, ..., 1/m)
  for t = 1, ..., T:
    h_t ← WL(D^(t), S)
    ε_t ← Σ_i D_i^(t) · 1[y_i ≠ h_t(x_i)]
    if ε_t = 0: return h_t
    w_t ← (1/2) log(1/ε_t − 1)
    for i = 1, ..., m:
      D_i^(t+1) ← D_i^(t) exp(−w_t y_i h_t(x_i))
                  / Σ_j D_j^(t) exp(−w_t y_j h_t(x_j))
  return h_s(x) = sign(Σ_{t=1}^T w_t h_t(x))
```

Cada rodada custa \(O(m)\) mais uma chamada ao aprendiz fraco, então \(T\) rodadas custam \(O(T(m + c_{WL}))\), em que \(c_{WL}\) é o custo de uma chamada. Com stumps pré-ordenados, são \(O(dm \log m + Tdm)\) de tempo no total, \(O(dm + m + T)\) de espaço e \(O(T)\) para rotular uma mensagem nova. Ou seja, um aprendiz fraco rápido dá um jeito rápido de derrubar o risco empírico, com só um fator de \(T\) a mais. (O que acontece nas mensagens novas é pergunta para mais adiante.)

**Mão na massa (parte 2).**

```python
import math

X = [(0, 0), (0, 1), (0, 3), (1, 1), (2, 0),
     (1, 4), (2, 4), (3, 4), (4, 0), (4, 1)]
y = [1 if a + b >= 4 else -1 for a, b in X]

def erm_stump(X, y, D): ...
def adaboost(X, y, T): ...
def predict(hypotheses, x): ...

if __name__ == "__main__":
    hs = adaboost(X, y, 3)
    votes = [round(w, 3) for w, _ in hs]
    assert votes == [0.693, 0.973, 1.282]
    assert all(predict(hs, x) == t for x, t in zip(X, y))
```

1. Cole o seu `erm_stump` da parte 1 e implemente `adaboost`, devolvendo uma lista de pares `(voto, stump)`. Pare antes se aparecer um stump perfeito.
2. Nas dez mensagens, imprima \(Z_t\) depois de cada rodada e confira que essa multa média nunca fica abaixo do risco empírico da votação.
3. Monte as mensagens do laboratório: dez contagens, cada uma uniforme de 0 a 5, e spam exatamente quando as oito primeiras somam pelo menos 21. Treine com 20.000 mensagens e depois meça o erro em 50.000 novas. Antes de olhar, arrisque quão perto os dois vão ficar.
:::

### Onde o pessoal escorrega

**“O risco empírico do AdaBoost cai a cada rodada.”** Não precisa cair. O risco empírico empacou em 0,2 nas dez mensagens, e na primeira noite do suporte era 0 depois da rodada 3 e voltou para 48 erros em 300 depois da rodada 4. O que cai é \(Z_t\).

**“Um aprendiz fraco é só um aprendiz ruim.”** É um aprendiz ruim com uma promessa forte: uma vantagem em **qualquer** distribuição de pesos sobre os exemplos, não só na de pesos iguais. Um stump que acerta 63% das vezes nas mensagens originais, mas não consegue ganhar de uma moeda quando os pesos mudam, não dá ao AdaBoost nada com que trabalhar.

**“Hoje ficou perfeito com três rodadas, então três bastam.”** Em 2.000 noites simuladas, toda votação estava perfeita depois da rodada 3, cerca de quatro em cada dez recaíram na rodada 4, e todas voltaram a ficar perfeitas da rodada 5 em diante. Ainda assim não é promessa: essas noites são o nosso palpite sobre o suporte. A cota em produto da própria noite, \(Z_T\), cai mesmo abaixo de \(1/300\), entre as rodadas 21 e 25 nessas simulações, e isso certifica a noite de hoje, depois que ela já rodou. Só o teto é conhecido antes de qualquer noite.

### De onde veio o boosting

Começou como uma pergunta de pura teoria. Kearns e Valiant perguntaram, no fim dos anos 1980, se um aprendiz fraco que roda depressa sempre pode virar um forte que roda depressa. Robert Schapire, ainda estudante no MIT, mostrou que pode, com uma construção desajeitada demais para ter muito uso. O AdaBoost, de Freund e Schapire, veio em 1995, curto o bastante para caber em meia tela, e foi trabalhar em tudo quanto é lugar.

### Um problema para levar para casa

**O AdaBoost esquece a última hipótese.** Mostre que, em toda rodada \(t\), o stump \(h_t\) tem risco ponderado exatamente \(\tfrac12\) com os pesos da rodada seguinte: \(\sum_{i=1}^m D_i^{(t+1)}\, \mathbb 1[y_i \neq h_t(x_i)] = \tfrac12\). Você já viu isso acontecer uma vez, na mão.

::: fold Dica 1
Antes do reajuste, o que a atualização faz com o peso total dos exemplos que \(h_t\) acerta, e com o total dos que ele erra? Escreva os dois com \(\varepsilon_t\) e \(w_t\).
:::

::: fold Dica 2
Os dois totais são \((1-\varepsilon_t)e^{-w_t}\) e \(\varepsilon_t e^{w_t}\). Substitua \(e^{w_t} = \sqrt{(1-\varepsilon_t)/\varepsilon_t}\).
:::

::: fold Confira a sua prova
Os dois totais viram \(\sqrt{\varepsilon_t(1-\varepsilon_t)}\). O reajuste divide cada um pela soma deles, então cada lado fica com exatamente a metade.
:::
