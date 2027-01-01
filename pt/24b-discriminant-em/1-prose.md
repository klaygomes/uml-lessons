# Análise discriminante e EM

## Palpite sem cravar

O filtro da Ines tem o certificado dele, e o certificado tem letra miúda: todas as mensagens usadas para tirar esse certificado tinham rótulo. Os usuários rotularam centenas de mensagens de cada tipo, e os teoremas fizeram o resto, só que usuário não trabalha de graça para sempre.

Enquanto isso, a equipe de produto estava sentada em cima de um arquivo com **um milhão de mensagens que ninguém rotulou**. O palpite da equipe é que tem dois tipos de mensagem escondidos ali, recados pessoais e newsletters, e que os dois costumam ter scores de comprimento diferentes (o logaritmo do número de caracteres da mensagem, deslocado aqui para os números ficarem pequenos). Se um filtro conseguisse aprender só com o arquivo, ninguém precisaria clicar em nada.

A Ines montou o loop óbvio: primeiro ela chuta onde cada tipo fica no score de comprimento e que fatia do arquivo ele ocupa, e depois faz duas coisas, várias e várias vezes:

1. Dá cada mensagem para o tipo que acha essa mensagem mais provável.
2. Move o centro de cada tipo para o score médio das mensagens dele, e faz a fatia dele igual à fração das mensagens que ele recebeu.

O chute inicial dela foi simples: os dois tipos lá embaixo, centros em 0 e 0,5, metade do e-mail para cada um. Na tela, ela acompanha um número só, a **log-verossimilhança** do arquivo, da lição 24a: o quão provável o modelo atual acha todas aquelas mensagens, em logaritmo natural (por isso a unidade é o **nat**). Quanto maior, melhor. Um loop que vive se reajustando aos dados deveria empurrar esse número para cima.

Ela testou num arquivo que ela mesma sorteou, para saber a verdade: 140 recados pessoais em torno do score 1 e 60 newsletters em torno de 4, com os tipos escondidos do loop. A primeira rodada levou o número de \(-711.7\) para \(-422.2\). Uma beleza. Segunda rodada: \(-423.2\). Terceira: \(-424.3\). **Depois daquele primeiro salto, cada rodada nova piorava o ajuste.** Na nona, o número já tinha escorregado até \(-433.7\) e empacado ali, com um dos tipos reivindicando 98% de todo o e-mail.

Um colega trocou uma linha do loop dela, e com o mesmo arquivo e o mesmo começo o número passou a subir em todas as rodadas.

[[diagram:downhill]]

O que tem naquela linha? E como é que se adivinha uma coisa que não dá para ver, sem enganar a si mesmo?

::: fold Quatro palavras da lição 24a, para quem quer refrescar a memória
Um modelo **generativo** descreve como cada tipo de mensagem é escrito, com alguns números chamados **parâmetros**. A **log-verossimilhança** soma, em todas as mensagens, o log da probabilidade que o modelo deu a cada uma (para valores medidos, a **densidade**: a altura de uma curva). A **máxima verossimilhança** escolhe os parâmetros que deixam essa soma a maior possível. E a **regra de Bayes** transforma “quão provável é esta mensagem em cada tipo” em “quão provável é cada tipo, dada esta mensagem”: a fatia do tipo vezes a chance de ele escrever a mensagem, dividida pelo total de todos os tipos. Mais duas da mesma lição: a máxima verossimilhança é o ERM com a perda log, e o **naive Bayes** é o modelo generativo que supõe as palavras independentes dado o rótulo.
:::

## Uma rodada na mão

Encolha o arquivo para cinco mensagens. Cada tipo é uma **gaussiana**, o sino da lição 24a: mais alto no centro, e hoje todo sino tem largura 1, então só os centros e as fatias são desconhecidos. Comece com um chute: o tipo 1 tem centro em 1, o tipo 2 em 3, e cada um tem fatia de um meio.

[[diagram:five]]

Uma mensagem não diz qual sino a escreveu, mas os sinos dão um palpite. No score 1,45, o sino do tipo 1 é três vezes mais alto que o do tipo 2.

::: guess
Uma das cinco mensagens está exatamente em 2, no meio do caminho entre os dois centros, e os dois sinos têm a mesma altura ali. Como o reajuste deveria contar essa mensagem?

- Dê para o tipo 1, alguém tem que ficar com ela: Essa é a regra da Ines, com o empate indo para o primeiro tipo. Guarde quem levou, porque isso importa já, já.
- Deixe de fora, ela não diz nada: Ela não diz nada sobre qual tipo é, mas continua ocupando um lugar na reta dos scores, e algum sino a escreveu.
+ Meia mensagem para cada um: Isso, essa é a linha do colega. Se o voto se divide, a contagem se divide junto.
---
Veja quanto cada mensagem recebe nas duas regras. A Ines dá a cada uma um voto inteiro para o sino mais alto. O colega reparte o voto na proporção das alturas dos sinos, o que, com fatias iguais, é só a regra de Bayes.

| mensagem | score | suave: tipo 1, tipo 2 | duro: tipo 1, tipo 2 |
|---|---|---|---|
| a | 0 | 0,98; 0,02 | 1; 0 |
| b | 1,45 | 0,75; 0,25 | 1; 0 |
| c | 2 | 0,50; 0,50 | 1; 0 |
| d | 2,55 | 0,25; 0,75 | 0; 1 |
| e | 4 | 0,02; 0,98 | 0; 1 |

O par de números da esquerda é uma **atribuição suave**. O da direita é uma **atribuição dura**, ou seja, tudo ou nada.
:::

::: pencil
Agora reajuste, dos dois jeitos. O centro novo de um tipo é a média **ponderada** dos cinco scores: multiplique cada score pelo peso que aquele tipo recebeu, some e divida pelo peso total. A fatia nova é esse peso total dividido por 5.

:::: answer Confira
**Suave.** Os pesos de cada tipo somam 2,5, então as duas fatias continuam 0,5. Tipo 1: \((0.75 \cdot 1.45 + 0.5 \cdot 2 + 0.25 \cdot 2.55 + 0.02 \cdot 4)/2.5 \approx 1.12\). O tipo 2 dá \(2.88\).

**Duro.** O tipo 1 ficou com a, b e c: centro \((0 + 1.45 + 2)/3 = 1.15\), fatia 0,6. O tipo 2 ficou com d e e: centro \(3.275\), fatia 0,4.
::::
:::

O reajuste ajudou? Pergunte ao número da tela da Ines. Este programa faz uma rodada de cada jeito e imprime os centros, as fatias e a log-verossimilhança antes e depois.

```python
import math
xs = [0, 1.45, 2, 2.55, 4]
def bell(x, m):
    return math.exp(-(x - m)**2 / 2) / math.sqrt(2 * math.pi)
def L(c, mu):
    return sum(math.log(c[0] * bell(x, mu[0])
                        + c[1] * bell(x, mu[1])) for x in xs)
for hard in (False, True):
    c, mu = [0.5, 0.5], [1, 3]
    Q = []
    for x in xs:
        a = [c[y] * bell(x, mu[y]) for y in (0, 1)]
        q = [a[0] / sum(a), a[1] / sum(a)]
        if hard:
            q = [1, 0] if q[0] >= q[1] else [0, 1]
        Q.append(q)
    n = [sum(q[y] for q in Q) for y in (0, 1)]
    new_mu = [sum(q[y] * x for q, x in zip(Q, xs)) / n[y]
              for y in (0, 1)]
    new_c = [n[y] / 5 for y in (0, 1)]
    print("hard" if hard else "soft",
          [round(v, 3) for v in new_mu], new_c)
    print("    ", round(L(c, mu), 3), "->",
          round(L(new_c, new_mu), 3))
```

O programa imprime:

```text
soft [1.119, 2.881] [0.5, 0.5]
     -8.459 -> -8.416
hard [1.15, 3.275] [0.6, 0.4]
     -8.459 -> -8.487
```

Aí está, pequeno o bastante para segurar na mão. **Numa rodada, com cinco mensagens, o reajuste suave subiu a log-verossimilhança, e o da Ines baixou.** A regra dela transforma todo palpite em certeza. A mensagem b pendia três para um e contou como certa, e a mensagem c, que não distinguia um sino do outro, contou como certa também.

Agora veja o que mudou de lugar.

[[diagram:moved]]

O tipo 2 dela é a média só de d e e. Os 25% de b e os 50% de c que pendiam para o lado dele nunca chegam lá. Então ele escorrega até 3,275, mais longe de d do que onde começou, e o modelo passa a explicar d pior que antes da rodada (c também, um pouco). Se o tipo 2 tivesse parado em 2,88, com todo o resto como ela deixou, a rodada dela teria subido.

::: talk
**Atribuição dura:** Alguém tem que decidir. Ou a mensagem é uma newsletter ou não é.

**Atribuição suave:** É uma coisa ou outra, a gente só não sabe qual, e eu anoto isso.

**Atribuição dura:** 0,51 contra 0,49, e você chama isso de indeciso?

**Atribuição suave:** Muito indeciso, e você chamaria de certeza.

**Atribuição dura:** Eu funciono como o k-means, e o k-means é famoso por nunca piorar.

**Atribuição suave:** O k-means da lição 22 nunca piora *o custo dele*. E a sua nota é o quê? O número da tela da Ines?

**Atribuição dura:** …Não é.
:::

::: /guess

## O loop tem nome

O que você acabou de fazer (adivinhar os tipos escondidos a partir dos números, tirar números novos dos palpites e repetir) se chama **EM**, de *Expectation-Maximization*, e ganhou esse nome de Dempster, Laird e Rubin em 1977. A parte do palpite é o **passo E**, e o reajuste é o **passo M**.

Isso devia ser familiar, porque o k-means da lição 22 também dá dois passos, várias e várias vezes: cada mensagem vai para o centro mais próximo, e cada centro vai para a média das mensagens dele. **O EM daqui é o k-means com votos suaves**, com um extra: ele também aprende o quão comum é cada tipo. Deixe as fatias iguais e faça todo voto ser tudo ou nada, e você tem o k-means de volta, exatamente.

O tipo de uma mensagem é uma **variável latente**: faz parte da história de como a mensagem foi produzida, mas nunca é observado. Primeiro se escolhe um tipo, com probabilidade igual à **fatia** dele, e depois o sino daquele tipo escreve o score. Empilhe os sinos, cada um multiplicado pela própria fatia, e você tem uma **mistura de gaussianas**, o modelo cuja log-verossimilhança está na tela da Ines.

::: fold A mistura e a log-verossimilhança dela, por extenso
Com \(k\) tipos, fatias \(c_y\) e sinos de largura 1 com centro em \(\mu_y\):

::: formula
\[ \part{p}{\mathbb P[X = x]} = \part{sum}{\sum_{y=1}^{k}} \part{share}{c_y}\, \part{bell}{\frac{1}{\sqrt{2\pi}}\exp\left(-\frac{(x - \mu_y)^2}{2}\right)}. \]

```python
import math
c, mu, x = (0.5, 0.5), (1, 3), 1.45        # mensagem b
def bell(x, m):
    <<bell|return math.exp(-(x - m)**2 / 2) / math.sqrt(2 * math.pi)>>
<<p|p>> = <<sum|sum(<<share|c[y]>> * bell(x, mu[y]) for y in (0, 1))>>
print(round(p, 3))
```

```text
0.24
```

- bell: A altura, em \(x\), do sino com centro em \(\mu_y\).
  Here: na mensagem b, o tipo 1 é três vezes mais alto que o tipo 2.
- share: Quanto de todo o e-mail aquele tipo escreve.
  Here: metade cada um.
- sum: A mensagem veio de algum tipo, então some as chances de todos os tipos. É a lei da probabilidade total.
  Here: dois termos.
- p: A densidade deste score, quem quer que o tenha escrito.
  Here: 0,24.
- all: O sino de cada tipo, multiplicado pela fatia, um empilhado no outro.
  Here: 0,24.
:::

Com \(d\) scores medidos, cada tipo ganha o seu centro \(\mu_y\) e o seu formato \(\Sigma_y\) (uma matriz de covariância, que [a última parte](#two-scores-that-move-together) desenha). Junte todos os números desconhecidos num saco só chamado \(\theta\). A log-verossimilhança de \(\theta\) numa amostra \(S = (x_1, \dots, x_m)\) de mensagens sorteadas independentemente é

::: formula
\[ \part{ll}{L(\theta)} = \part{outer}{\sum_{i=1}^{m}} \part{log}{\log} \part{inner}{\left(\sum_{y=1}^{k}\mathbb P_\theta[X = x_i, Y = y]\right)}. \]

```python
import math
c, mu, xs = (0.5, 0.5), (1, 3), [0, 1.45, 2, 2.55, 4]
def joint(x, y):
    bell = math.exp(-(x - mu[y])**2 / 2) / math.sqrt(2 * math.pi)
    return c[y] * bell
<<ll|L>> = <<outer|sum(<<log|math.log>>(<<inner|joint(x, 0) + joint(x, 1)>>)
        for x in xs)>>
print(round(L, 3))
```

```text
-8.459
```

- inner: \(\mathbb P_\theta[X = x_i, Y = y]\) é a chance de o tipo ser \(y\) **e** a mensagem ser \(x_i\): fatia vezes sino. Somando todos os tipos, dá a chance total da mensagem.
  Here: 0,24 na mensagem b.
- log: Um log por mensagem.
  Here: cinco logs.
- outer: Some em todas as \(m\) mensagens.
  Here: de a até e.
- ll: A log-verossimilhança de \(\theta\).
  Here: \(-8.459\), o número antes da rodada.
- all: Para cada mensagem, o log da chance total dela em todos os tipos que podem ter escrito aquilo, tudo somado.
  Here: \(-8.459\).
:::

A máxima verossimilhança quer o \(\theta\) que deixa isso o maior possível.
:::

O problema é que somar todos os tipos põe uma soma **dentro** do logaritmo. Por isso não existe fórmula para os melhores números, e para muitas misturas achar esses números é computacionalmente difícil. O EM se contenta com uma subida: dê rodadas até o número da tela praticamente parar. Onde você chega depende de onde começou.

### O passo E: repartir os votos

Para cada mensagem, pergunte à regra de Bayes quão provável é cada tipo, agora que você viu o score. Essa probabilidade se chama **posterior** (a probabilidade a posteriori), e é o voto da mensagem: \(Q_{i,y}\) para a mensagem \(i\) e o tipo \(y\). O \((t)\) pequenininho é o número da rodada.

::: formula
\[ \part{q}{Q^{(t+1)}_{i,y}} = \part{div}{\frac{1}{Z_i}}\, \part{share}{c^{(t)}_y} \part{near}{\exp\left(-\frac12\left\|x_i - \mu^{(t)}_y\right\|^2\right)}. \]

```python
import math
c, mu = (0.5, 0.5), (1, 3)
for x in [0, 1.45, 2, 2.55, 4]:              # de a até e
    <<near|near = [math.exp(-(x - m)**2 / 2) for m in mu]>>
    a = [<<share|c[y]>> * near[y] for y in (0, 1)]
    <<q|Q>> = [<<div|v / sum(a)>> for v in a]
    print([round(q, 2) for q in Q])
```

```text
[0.98, 0.02]
[0.75, 0.25]
[0.5, 0.5]
[0.25, 0.75]
[0.02, 0.98]
```

- near: 1 bem no centro do tipo, e cai depressa com a distância ao quadrado. Num score só, \(\|\cdot\|\) é a diferença pura e simples.
  Here: igual nos dois para c.
- share: Um tipo comum sai na frente.
  Here: ainda não tem vantagem.
- div: \(Z_i\) é aquilo por que a linha é dividida para somar 1.
  Here: toda linha soma 1.
- q: O voto da mensagem \(i\) no tipo \(y\), a posterior.
  Here: uma linha com dois números.
- all: Fatia vezes proximidade, ajustado para somar 1.
  Here: a sua coluna suave.
:::

### O passo M: médias ponderadas

Agora reajuste, contando cada voto como uma fração de uma mensagem de verdade.

::: formula
\[ \part{mu}{\mu_y} = \frac{\part{top}{\sum_{i=1}^{m} Q_{i,y}\,x_i}}{\part{count}{\sum_{i=1}^{m} Q_{i,y}}}, \qquad \part{c}{c_y} = \frac{\part{count2}{\sum_{i=1}^{m} Q_{i,y}}}{\part{all-votes}{\sum_{y'=1}^{k}\sum_{i=1}^{m} Q_{i,y'}}}. \]

```python
import math
xs = [0, 1.45, 2, 2.55, 4]
Q = []
for x in xs:
    a = [math.exp(-(x - m)**2 / 2) for m in (1, 3)]
    Q.append([v / sum(a) for v in a])
for y in (0, 1):
    <<count|count = sum(q[y] for q in Q)>>
    <<top|top = sum(q[y] * x for q, x in zip(Q, xs))>>
    <<mu|mu = top / count>>
    <<all-votes|total = sum(sum(q) for q in Q)>>
    <<c|c = <<count2|count>> / total>>
    print(round(mu, 3), round(c, 3))
```

```text
1.119 0.5
2.881 0.5
```

- count: A “contagem suave” de mensagens do tipo.
  Here: 2,5.
- top: Cada score, contado na medida em que votou neste tipo.
  Here: cerca de 2,80 no tipo 1.
- mu: A média ponderada na amostra **inteira**.
  Here: 1,119.
- count2: A contagem suave de novo, a caminho da fatia.
  Here: 2,5.
- all-votes: Todos os votos. Cada linha soma 1, então isto é \(m\).
  Here: 5.
- c: A contagem suave deste tipo dividida por \(m\).
  Here: 0,5.
- all: Médias ponderadas para os centros, contagens suaves sobre \(m\) para as fatias.
  Here: o seu reajuste suave.
:::

Quando todos os sinos são redondos e de largura 1, isso se chama **k-means suave** (*soft k-means*). No primeiro arquivo da Ines inteiro, os votos ficam assim.

[[diagram:soft-kmeans]]

::: fold Por que essas médias são o melhor reajuste
Com os votos \(Q\) congelados, o passo M maximiza, nas fatias e nos centros,

\[ \sum_{i=1}^{m}\sum_{y=1}^{k} Q_{i,y}\left(\log c_y - \frac12\|x_i - \mu_y\|^2\right). \]
Tip: Cada mensagem premia cada tipo na proporção do voto dela: mais quando a fatia é grande e quando o centro está perto da mensagem.

Cada parêntese é \(\log\mathbb P_\theta[X = x_i, Y = y]\) sem a constante \(-\frac d2\log 2\pi\), que não mexe no máximo. As fatias e os centros ficam em termos separados, então dá para otimizar cada um sozinho. Para um centro, a inclinação de \(-\frac12\|x_i - \mu_y\|^2\) em relação a \(\mu_y\) é \(x_i - \mu_y\), então o ponto plano tem \(\sum_i Q_{i,y}(x_i - \mu_y) = 0\), que é a média ponderada. A função é uma quadrática côncava em \(\mu_y\) (uma tigela de cabeça para baixo), então o ponto plano é o máximo. As fatias ainda têm que continuar sendo uma lista de probabilidades, o que pede mais cuidado: é o [Problema 1](#fold-solution-to-problem-1).
:::

::: fold K-means suave: pseudocódigo, custo e um aviso sobre números minúsculos
```
SoftKMeans(x_1..x_m, k, T):
  escolha c e μ_1..μ_k iniciais
  repeat T vezes (ou até L parar de melhorar):
    for i = 1..m:                      ▷ passo E
      for y = 1..k:
        Q[i, y] ← c_y · exp(−½‖x_i − μ_y‖²)
      divida a linha i de Q pela soma dela
    for y = 1..k:                      ▷ passo M
      n_y ← Σ_i Q[i, y]
      μ_y ← (Σ_i Q[i, y] x_i) / n_y
      c_y ← n_y / m
  return c, μ
```

**Custo.** Cada passo E calcula \(mk\) distâncias ao quadrado em \(d\) dimensões, tempo \(O(mkd)\), e cada passo M é mais uma passada ponderada, \(O(mkd)\). Então uma rodada custa \(O(mkd)\), como uma rodada de k-means, e a memória é \(O(mk + kd)\) para o \(Q\) e os centros, sem contar os dados.

::: broccoli
O seu loop imprimiu `nan`? Uma mensagem longe de todos os centros faz todo \(\exp\) virar 0 por underflow, e aí você divide 0 por 0. Trabalhe com os logs dos produtos, subtraia o maior de cada linha antes de chamar o \(\exp\), e o maior termo vira exatamente 1.
:::
:::

::: fold Mão na massa: o k-means suave
Só com a biblioteca padrão, para mensagens em \(\mathbb R^d\):

```python
import math

X = [(0.0, 0.0), (0.5, 0.2), (0.1, 0.6), (4.0, 4.1),
     (3.6, 4.4), (4.3, 3.8), (0.3, 0.1), (4.1, 4.0)]

def soft_kmeans(X, mu, c, iters): ...
def log_likelihood(X, mu, c): ...

if __name__ == "__main__":
    mu0, c0 = [(1.0, 0.0), (2.0, 3.0)], [0.5, 0.5]
    lls = []
    for t in range(1, 21):
        mu, c = soft_kmeans(X, mu0, c0, t)
        lls.append(log_likelihood(X, mu, c))
    assert all(b >= a - 1e-12 for a, b in zip(lls, lls[1:]))
    assert [round(v, 2) for v in sorted(c)] == [0.5, 0.5]
    assert round(lls[-1], 2) == -20.65
```

1. Implemente `soft_kmeans` (rode `iters` rodadas a partir do começo dado, largura 1) e `log_likelihood` (com a constante \((2\pi)^{d/2}\) incluída).
2. Comece os dois centros no mesmo ponto. O que acontece?
3. Deixe as fatias presas em \(1/k\) e dê cada mensagem inteira ao tipo mais provável. Que algoritmo da lição 22 você construiu? A log-verossimilhança continua com a promessa de não cair?
:::

::: fold Confira as respostas das tarefas 2 e 3
**2.** Toda mensagem recebe os mesmos votos, então os dois centros vão para a média de todas as mensagens e ficam juntos para sempre. (No computador, o arredondamento pode acabar quebrando um empate desses.)

**3.** Com fatias iguais e sinos redondos, o tipo mais provável é o do centro mais próximo, então você construiu o k-means. O custo dele nunca sobe, mas nada promete o mesmo para a log-verossimilhança. (Se você deixar as fatias mudarem, a escolha também pende para o tipo maior, e já não é o k-means puro.)
:::

## Rode os dois loops

Agora rode os dois loops nos 200 scores do primeiro arquivo dela, e depois em arquivos novos. Os dois partem do chute dela: centros em 0 e 0,5, metade do e-mail para cada um.

[[lab]]

Em 200 arquivos sorteados como o primeiro, a partir do começo da história (centros 0 e 0,5, fatias de um meio), o loop da Ines caiu pelo menos uma vez em 133, e o loop suave, em nenhum. Com os dois centros começando no mesmo score, os dois tipos nunca se separam com nenhum dos dois loops, contanto que a aritmética seja exata. E, no primeiro arquivo, o loop suave termina em \(-364.0\), com centros 1,18 e 3,98 e fatias 0,72 e 0,28. A verdade era 1 e 4, 0,7 e 0,3, e ninguém rotulou coisa nenhuma.

::: fold O loop suave no primeiro arquivo, como programa
```python
import math, random
rng = random.Random(4)
xs = [rng.gauss(1, 1) for _ in range(140)]
xs += [rng.gauss(4, 1) for _ in range(60)]
c, mu, lls = [0.5, 0.5], [0.0, 0.5], []
def joint(x, y):
    g = math.exp(-(x - mu[y])**2 / 2) / math.sqrt(2 * math.pi)
    return c[y] * g
for t in range(40):
    tot = [joint(x, 0) + joint(x, 1) for x in xs]
    lls.append(sum(math.log(v) for v in tot))
    Q = [[joint(x, y) / v for y in (0, 1)]
         for x, v in zip(xs, tot)]
    n = [sum(q[y] for q in Q) for y in (0, 1)]
    mu = [sum(q[y] * x for q, x in zip(Q, xs)) / n[y]
          for y in (0, 1)]
    c = [n[y] / len(xs) for y in (0, 1)]
print([round(v, 1) for v in lls[:4]], round(lls[-1], 1))
print(all(b >= a - 1e-9 for a, b in zip(lls, lls[1:])))
print([round(v, 2) for v in mu], [round(v, 2) for v in c])
```

O programa imprime:

```text
[-711.7, -414.6, -396.7, -387.4] -364.0
True
[1.18, 3.98] [0.72, 0.28]
```
:::

Só que ganhar em 200 arquivos não é promessa. Será que o loop suave é seguro em **todo** arquivo?

## Por que o suave nunca desce

A log-verossimilhança \(L\) é difícil de escalar, então o EM escala um **piso** que fica embaixo dela.

[[diagram:em]]

O argumento inteiro cabe em três linhas. Existe um número \(G\), montado com os votos e os parâmetros, que **nunca passa** de \(L\). O passo E escolhe os votos que levantam \(G\) até ele **encostar** em \(L\). Depois o passo M **sobe** o \(G\). Como \(L\) não pode ficar abaixo do próprio piso, ele foi empurrado para cima também.

Por que o piso não pode ser mais alto que a verossimilhança? Pegue os números 1 e 3. A média dos logs deles é 0,55, e o log da média deles, que é 2, é 0,69. **O log de uma média é pelo menos a média dos logs**, e os dois só são iguais quando os números são.

Agora pegue uma mensagem. Cada tipo em que você votou oferece um número: a fatia vezes o sino, dividida pelo voto que você deu a ele. Tire a média desses números usando os votos como pesos, e os votos se cancelam. O que sobra é a chance total da mensagem, ou só uma parte dela, se algum tipo levou voto 0. Então o log da média é no máximo a parte da verossimilhança que cabe a esta mensagem, e a média dos logs, a parte dela no piso, não passa disso. Ou seja, fica embaixo. E, se os seus votos são a posterior, todos os tipos oferecem o mesmo número e nenhum fica de fora, então nada se perde: o piso encosta.

Esse piso, escrito, é a média dos logs somada nas mensagens (um voto 0 fica de fora, pela regra \(0 \log 0 = 0\)):

::: formula
\[ \part{gee}{G(Q, \theta)} = \part{msgs}{\sum_{i=1}^{m}} \part{avg}{\sum_{y=1}^{k} Q_{i,y}} \part{ratio}{\log\frac{\mathbb P_\theta[X = x_i, Y = y]}{Q_{i,y}}}. \]

```python
import math
xs = [0, 1.45, 2, 2.55, 4]
def joint(x, y):
    m = (1, 3)[y]
    return 0.5*math.exp(-(x - m)**2 / 2) / math.sqrt(2 * math.pi)
def floor(Q):
    <<gee|return round(<<msgs|sum(>><<avg|q[y]>> * <<ratio|math.log(joint(x, y) / q[y])>>
               <<msgs|for x, q in zip(xs, Q)>>
               <<avg|for y in (0, 1) if q[y] > 0>><<msgs|)>>, 3)>>
soft = [[joint(x, y) / (joint(x, 0) + joint(x, 1))
         for y in (0, 1)] for x in xs]
hers = [[1, 0], [1, 0], [1, 0], [0, 1], [0, 1]]
print(floor(soft), floor(hers))
```

```text
-8.459 -9.763
```

- ratio: A oferta do tipo \(y\): fatia vezes sino, dividida pelo voto dele.
  Here: com a posterior, as duas ofertas são iguais.
- avg: Os logs delas, na média com os votos como pesos.
  Here: os votos dela ficam com uma oferta só.
- msgs: Somado nas mensagens.
  Here: de a até e.
- gee: O piso, para estes votos e estes números.
  Here: \(-8.459\) no suave, que é a verossimilhança, e \(-9.763\) no dela.
- all: Para cada mensagem, uma média de logs ponderada pelos votos.
  Here: o piso dela fica bem lá embaixo.
:::

O certificado vai usar mais um nome. Partindo aquele log em dois, \(G\) vira a soma de duas partes: o \(F = \sum_i\sum_y Q_{i,y}\log\mathbb P_\theta[X = x_i, Y = y]\), a única que o passo M consegue mudar, e a entropia dos votos, \(-\sum_i\sum_y Q_{i,y}\log Q_{i,y}\).

::: fold O F, e uma rodada do EM para um modelo qualquer
\(F\) é a **log-verossimilhança completa esperada**: o que cada mensagem somaria se o tipo dela fosse conhecido, \(\log\mathbb P_\theta[X = x_i, Y = y]\), com o peso do voto naquele tipo.

::: formula
\[ \part{ef}{F(Q, \theta)} = \part{sum}{\sum_{i=1}^{m}\sum_{y=1}^{k}} \part{vote}{Q_{i,y}} \part{if}{\log \mathbb P_\theta[X = x_i, Y = y]}. \]

```python
import math
xs = [0, 1.45, 2, 2.55, 4]
def joint(x, y):
    m = (1, 3)[y]
    return 0.5*math.exp(-(x - m)**2 / 2) / math.sqrt(2 * math.pi)
hers = [[1, 0], [1, 0], [1, 0], [0, 1], [0, 1]]
<<ef|F>> = <<sum|sum(<<vote|q[y]>> * <<if|math.log(joint(x, y))>>
        for x, q in zip(xs, hers) for y in (0, 1))>>
print(round(F, 3))
```

```text
-9.763
```

- if: O que a mensagem \(i\) somaria à log-verossimilhança se a gente soubesse que o tipo dela é \(y\).
  Here: log da fatia vezes o sino.
- vote: O quanto a gente acredita nisso agora.
  Here: os votos dela, todos 1 ou 0.
- sum: Em todas as mensagens e todos os tipos. A soma sobre os tipos agora está **fora** do log.
  Here: cinco mensagens, dois tipos.
- ef: A log-verossimilhança com tipos conhecidos, na média das nossas crenças sobre eles.
  Here: \(-9.763\), igual ao piso dela, porque voto tudo ou nada não tem entropia.
- all: Cada log de “se o tipo fosse \(y\)”, com o peso do voto em \(y\), tudo somado.
  Here: \(-9.763\).
:::

Então uma rodada do EM, para um modelo qualquer, é:

\[ \begin{gathered} \text{E:}\quad Q^{(t+1)}_{i,y} = \mathbb P_{\theta^{(t)}}[Y = y \mid X = x_i], \\ \text{M:}\quad \theta^{(t+1)} \in \operatorname*{argmax}_\theta F(Q^{(t+1)}, \theta). \end{gathered} \]
Tip: E: cada voto é a probabilidade daquele tipo dada a mensagem, com os números atuais. M: escolha números novos que deixem o F, com esses votos, o maior possível.

Vem junto uma premissa: para quaisquer votos fixos, a gente consegue mesmo achar um \(\theta\) que maximiza \(F\). Com sinos de largura 1, são as duas médias ponderadas. (Se as larguras também forem livres, cuidado: um sino pode encolher em cima de uma única mensagem, e aí a verossimilhança não tem teto.)
:::

::: fold Os dois fatos como um lema, com a prova: embaixo do L, e depois encostando
**Lema (o EM é maximização alternada).** Seja \(\mathcal Q\) o conjunto de todas as tabelas de votos: matrizes \(m \times k\) com entradas em \([0, 1]\) cujas linhas somam 1. O passo E é \(Q^{(t+1)} \in \operatorname*{argmax}_{Q \in \mathcal Q} G(Q, \theta^{(t)})\), o passo M é \(\theta^{(t+1)} \in \operatorname*{argmax}_\theta G(Q^{(t+1)}, \theta)\), e \(G(Q^{(t+1)}, \theta^{(t)}) = L(\theta^{(t)})\).

*Prova.* **O passo M** primeiro, porque sai de graça. A parte de entropia de \(G\) não tem \(\theta\), então, com os votos fixos, maximizar \(G\) em \(\theta\) é o mesmo que maximizar \(F\), e isso é o passo M.

**O piso fica embaixo.** Fixe um \(\theta\) qualquer e um \(Q \in \mathcal Q\) qualquer, e olhe uma mensagem \(i\). Escreva \(a_y = \mathbb P_\theta[X = x_i, Y = y]\) e \(A = \sum_y a_y = \mathbb P_\theta[X = x_i]\). A prova da lição 24a sobre entropia relativa usou \(\log t \le t - 1\). Use de novo com \(t = a_y/(Q_{i,y}A)\), nos tipos com \(Q_{i,y} > 0\):

::: formula
\[ \begin{aligned} & \part{lhs}{\sum_{y : Q_{i,y} > 0} Q_{i,y}\log\frac{a_y}{Q_{i,y}A}} \\ \le{} & \part{mid}{\sum_{y : Q_{i,y} > 0} Q_{i,y}\left(\frac{a_y}{Q_{i,y}A} - 1\right)} \\ ={} & \part{end}{\sum_{y : Q_{i,y} > 0}\frac{a_y}{A} - 1 \le 0}. \end{aligned} \]

```python
import math
a, Q = [0.18026, 0.06], [0.5, 0.5]   # mensagem b
A = sum(a)
<<lhs|left = sum(q * math.log(v / (q * A)) for q, v in zip(Q, a))>>
<<mid|middle = sum(q * (v / (q * A) - 1) for q, v in zip(Q, a))>>
<<end|end = sum(v / A for v in a) - 1>>
print(round(left, 3), round(middle, 3) + 0.0, round(end, 3) + 0.0)
```

```text
-0.144 0.0 0.0
```

- lhs: A parte da mensagem \(i\) em \(G\), menos \(\log A\): os votos somam 1, então \(\sum_y Q_{i,y}\log A = \log A\).
  Here: \(-0.144\), o que votos iguais perderiam na mensagem b.
- mid: Cada log trocado por uma coisa pelo menos do mesmo tamanho, porque \(\log t \le t - 1\).
  Here: 0.
- end: Desenvolva. Cada \(Q_{i,y}\) se cancela na fração, e os \(-Q_{i,y}\) que sobram somam \(-1\). Os \(a_y\) de alguns dos tipos somam no máximo \(A\), então isto é no máximo 0.
  Here: todos os tipos entram, então dá exatamente 0.
- all: A parte da mensagem \(i\) em \(G\) é no máximo \(\log A\), a parte dela em \(L\). É a desigualdade de Jensen para o logaritmo, na forma de que a gente precisa.
  Here: \(-0.144 \le 0\).
:::

Somando nas mensagens: \(G(Q, \theta) \le \sum_i \log\mathbb P_\theta[X = x_i] = L(\theta)\).

**Ele encosta.** Agora ponha \(Q_{i,y} = \mathbb P_\theta[Y = y \mid X = x_i]\). Pela definição de probabilidade condicional, \(a_y = Q_{i,y}A\), então a razão \(a_y/Q_{i,y}\) dentro do log de \(G\) é \(A\) em todo tipo, e

::: formula
\[ \begin{aligned} \part{gee}{G(Q, \theta)} &= \part{each}{\sum_{i=1}^{m}\log\mathbb P_\theta[X = x_i]} \\ &\qquad \times \part{one}{\sum_{y=1}^{k}\mathbb P_\theta[Y = y \mid X = x_i]} \\ &= \part{ll}{L(\theta)}. \end{aligned} \]

```python
import math
xs = [0, 1.45, 2, 2.55, 4]
a = [[0.5 * math.exp(-(x - m)**2 / 2) / math.sqrt(2 * math.pi)
      for m in (1, 3)] for x in xs]
<<each|logs = [math.log(sum(r)) for r in a]>>
<<one|ones = [sum(v / sum(r) for v in r) for r in a]>>
<<gee|G = sum(l * o for l, o in zip(logs, ones))>>
<<ll|L = sum(logs)>>
print(round(G, 3), round(L, 3))
```

```text
-8.459 -8.459
```

- each: O log da chance total de cada mensagem. Ele não depende de \(y\), então sai da soma de dentro.
  Here: cinco logs.
- one: As probabilidades condicionais em todos os tipos somam 1.
  Here: cinco uns.
- gee: Então o que sobra de \(G\) é a soma pura dos logs.
  Here: \(-8.459\).
- ll: Que é a log-verossimilhança.
  Here: \(-8.459\).
- all: Com os votos do passo E, o piso fica exatamente em \(L\).
  Here: os dois números batem.
:::

(Nas gaussianas, toda probabilidade conjunta é positiva, então nenhum tipo fica de fora.) Ou seja, os votos da posterior alcançam a cota superior \(L(\theta)\): eles maximizam \(G(\cdot, \theta)\) em \(\mathcal Q\), e \(G(Q^{(t+1)}, \theta^{(t)}) = L(\theta^{(t)})\). \(\blacksquare\)
:::

Agora a promessa.

**Teorema (o EM nunca diminui a verossimilhança).** Para todo modelo cujo passo M a gente consegue resolver, e toda rodada \(t\) do EM, \(L(\theta^{(t+1)}) \ge L(\theta^{(t)})\).

*Prova.* Comece nos parâmetros novos e vá descendo até os antigos.

::: formula
\[ \begin{aligned} \part{new}{L(\theta^{(t+1)})} &\ge \part{under}{G(Q^{(t+1)}, \theta^{(t+1)})} \\ &\ge \part{climb}{G(Q^{(t+1)}, \theta^{(t)})} \\ &= \part{old}{L(\theta^{(t)})}. \end{aligned} \]

```python
import math
xs = [0, 1.45, 2, 2.55, 4]
def joint(x, y, c, mu):
    bell = math.exp(-(x - mu[y])**2 / 2) / math.sqrt(2 * math.pi)
    return c[y] * bell
def L(c, mu):
    return sum(math.log(joint(x, 0, c, mu) + joint(x, 1, c, mu))
               for x in xs)
def G(Q, c, mu):
    return sum(q[y] * math.log(joint(x, y, c, mu) / q[y])
               for x, q in zip(xs, Q) for y in (0, 1))
c, mu, Q = [0.5, 0.5], [1, 3], []
for x in xs:
    a = [joint(x, y, c, mu) for y in (0, 1)]
    Q.append([v / sum(a) for v in a])
n = [sum(q[y] for q in Q) for y in (0, 1)]
new_mu = [sum(q[y] * x for q, x in zip(Q, xs)) / n[y]
          for y in (0, 1)]
new_c = [n[y] / 5 for y in (0, 1)]
print(<<new|round(L(new_c, new_mu), 3)>>,
      <<under|round(G(Q, new_c, new_mu), 3)>>,
      <<climb|round(G(Q, c, mu), 3)>>,
      <<old|round(L(c, mu), 3)>>)
```

```text
-8.416 -8.424 -8.459 -8.459
```

- old: Antes da rodada, depois do passo E, o piso encosta em \(L\).
  Here: \(-8.459\).
- climb: O mesmo número, visto como \(G\).
  Here: \(-8.459\).
- under: O passo M não baixou o piso.
  Here: \(-8.424\).
- new: E \(L\) nunca fica abaixo do piso.
  Here: \(-8.416\).
- all: \(L\) novo, piso novo, piso antigo e \(L\) antigo, cada um maior ou igual ao próximo.
  Here: uma rodada suave.
:::

\(\blacksquare\)

Para contar a um amigo: **o passo E levanta o piso até encostar, o passo M sobe o piso, e a verossimilhança vai montada em cima.** A prova nem precisou do melhor \(\theta\), só de um que não deixe \(F\) menor. Já o passo E é outra história, porque sem o piso encostar a corrente de desigualdades fica com um buraco.

::: fold A corrente com o passo E seguinte, e onde a subida termina
A mesma prova costuma ser escrita passando pelos votos da rodada seguinte, com duas igualdades e duas desigualdades:

\[ \begin{aligned} L(\theta^{(t+1)}) &= G(Q^{(t+2)}, \theta^{(t+1)}) \\ &\ge G(Q^{(t+1)}, \theta^{(t+1)}) \\ &\ge G(Q^{(t+1)}, \theta^{(t)}) = L(\theta^{(t)}). \end{aligned} \]
Tip: O passo E seguinte encosta o piso no L de novo, pelo menos tão alto quanto os votos antigos deixaram. E, com aqueles votos antigos, os parâmetros novos se saíram pelo menos tão bem quanto os antigos.

A primeira igualdade é o lema na rodada \(t+1\). A primeira desigualdade vale porque \(Q^{(t+2)}\) maximiza \(G(\cdot, \theta^{(t+1)})\), a segunda porque \(\theta^{(t+1)}\) maximiza \(G(Q^{(t+1)}, \cdot)\), e a última igualdade é o lema na rodada \(t\).

Com sinos de largura 1, a verossimilhança é limitada por cima, e uma sequência que nunca diminui e é limitada converge. Então os valores \(L(\theta^{(t)})\) se acomodam. O teorema **não** diz que eles se acomodam no melhor valor que existe.
:::

Nunca descer não é o mesmo que chegar no topo: o EM pode parar num morro menor, ou num lugar que nem morro é. Aqui vai uma parada dessas. Comece os dois centros no mesmo score, e os dois sinos viram um sino só, toda mensagem vota exatamente nas fatias, e os centros vão juntos para a média simples e ficam ali.

::: fold Dois sinos no mesmo lugar: o argumento, uma rodada e por que o seu computador pode discordar
Com centros iguais, os dois sinos se cancelam na regra de Bayes, então \(Q_{i,y} = c_y\) em toda mensagem. O passo M leva cada centro a \(\sum_i c_y x_i / \sum_i c_y\), a média simples de todos os scores, e deixa cada fatia como estava. **Se o começo não distingue os tipos, mensagem nenhuma distingue.**

```python
import math, random
rng = random.Random(4)
xs = [rng.gauss(1, 1) for _ in range(140)]
xs += [rng.gauss(4, 1) for _ in range(60)]
c, mu = [0.6, 0.4], [2.0, 2.0]
def joint(x, y):
    g = math.exp(-(x - mu[y])**2 / 2) / math.sqrt(2 * math.pi)
    return c[y] * g
for t in range(3):
    tot = [joint(x, 0) + joint(x, 1) for x in xs]
    print(round(sum(math.log(v) for v in tot), 2),
          [round(v, 2) for v in mu], [round(v, 2) for v in c])
    Q = [[joint(x, y) / v for y in (0, 1)]
         for x, v in zip(xs, tot)]
    n = [sum(q[y] for q in Q) for y in (0, 1)]
    mu = [sum(q[y] * x for q, x in zip(Q, xs)) / n[y]
          for y in (0, 1)]
    c = [n[y] / len(xs) for y in (0, 1)]
```

O programa imprime:

```text
-438.12 [2.0, 2.0] [0.6, 0.4]
-438.05 [1.98, 1.98] [0.6, 0.4]
-438.05 [1.98, 1.98] [0.6, 0.4]
```

O número sobe 0,06 quando os dois centros vão para a média de todos os scores, 1,98, e depois fica parado de vez. Em ponto flutuante, os dois centros podem acabar diferentes no último dígito, e ao longo de muitas rodadas o loop pode ir separando os dois aos pouquinhos. Se isso acontece, e em quais arquivos, depende de como a aritmética arredonda, então o seu Python pode não concordar com o do seu amigo. O laboratório faz esse caso em aritmética exata.
:::

## Onde o loop da Ines caiu

Cada passo dela faz o próprio serviço, só que mirando no número errado. O piso dela, o \(G\) dos votos tudo ou nada, nunca desce, assim como o custo do k-means nunca sobe. O problema é que **o piso dela não encosta.**

De quanto é o vão? Em cada mensagem, é exatamente a surpresa do modelo com o próprio melhor palpite.

::: formula
\[ \begin{aligned} \part{ll}{L(\theta)} &= \part{floor}{G(Q^{\mathrm{hard}}, \theta)} \\ &\quad + \part{tau}{\sum_{i=1}^{m}} \part{surprise}{\log\frac{1}{\max_{y}\,\mathbb P_\theta[Y = y \mid X = x_i]}}. \end{aligned} \]

```python
import math
floor, tax, L = 0, 0, 0
for x in [0, 1.45, 2, 2.55, 4]:
    a = [0.5 * math.exp(-(x - m)**2 / 2) / math.sqrt(2 * math.pi)
         for m in (1, 3)]
    <<floor|floor += math.log(max(a))>>
    <<surprise|surprise = math.log(1 / (max(a) / sum(a)))>>
    <<tau|tax += surprise>>
    <<ll|L += math.log(sum(a))>>
print(round(floor, 3), round(tax, 3), round(L, 3))
```

```text
-9.763 1.304 -8.459
```

- floor: O piso dela. Um único 1 por linha não tem entropia: log da fatia vezes o sino, no tipo escolhido.
  Here: \(-9.763\).
- surprise: O quanto o modelo ficaria surpreso ao ver que o melhor palpite acertou: 0 se tem certeza, \(\log 2\) no meio a meio, e nunca mais que isso com dois tipos.
  Here: só a c custa 0,693.
- tau: O total, \(\tau\) (tau), é o **imposto do arredondamento**, que nunca é negativo.
  Here: 1,304.
- ll: A log-verossimilhança.
  Here: \(-8.459\).
- all: A verossimilhança é o piso dela mais o imposto.
  Here: \(-9.763 + 1.304\).
:::

::: fold Por que o vão é exatamente esse
Numa linha tudo ou nada a entropia é 0, então a parte da mensagem \(i\) em \(G\) é \(\log\mathbb P_\theta[X = x_i, Y = \hat y_i]\), em que \(\hat y_i\) é o tipo que ela recebeu (o mais provável, com empate para o primeiro). Pela definição de probabilidade condicional, isso é igual a \(\log\mathbb P_\theta[X = x_i] + \log\max_y\mathbb P_\theta[Y = y \mid X = x_i]\): a parte da mensagem em \(L\), menos a parte dela no imposto. Uma mensagem em 2,5, com fatias 0,7 e 0,3 e centros 1 e 4, paga \(\log(1/0.7) = 0.357\): \(L = -2.044\) sobre um piso de \(-2.401\).
:::

O passo E suave não paga imposto. Uma rodada dura já começa essa distância toda abaixo de \(L\), e nas cinco mensagens o passo M dela subiu o piso só 0,210, contra um imposto de 1,304. **Uma rodada dura só tem a garantia de não cair quando o ganho cobre o imposto.** No primeiro arquivo dela, antes da segunda rodada, o imposto era 22,37 e o ganho 0,17, uma promessa que não vale nada. Aquela rodada caiu 1,06, e todas as rodadas até a nona perderam terreno.

::: fold A corrente de uma rodada dura, e a segunda rodada calculada
Chame o ganho de \(\gamma \ge 0\) (gama; nunca é negativo, porque ficar com os números antigos era uma opção). E \(G \le L\) vale para quaisquer votos, inclusive os dela. Encadeie:

::: formula
\[ \begin{aligned} \part{new}{L(\theta^{(t+1)})} &\ge \part{under}{G(Q^{\mathrm{hard}}, \theta^{(t+1)})} \\ &= \part{gain}{G(Q^{\mathrm{hard}}, \theta^{(t)}) + \gamma} \\ &= \part{promise}{L(\theta^{(t)}) - \tau(\theta^{(t)}) + \gamma}. \end{aligned} \]

```python
import math
xs = [0, 1.45, 2, 2.55, 4]
def joint(x, y, c, mu):
    bell = math.exp(-(x - mu[y])**2 / 2) / math.sqrt(2 * math.pi)
    return c[y] * bell
def L(c, mu):
    return sum(math.log(joint(x, 0, c, mu) + joint(x, 1, c, mu))
               for x in xs)
def G(hat, c, mu):
    return sum(math.log(joint(x, y, c, mu))
               for x, y in zip(xs, hat))
c, mu = [0.5, 0.5], [1, 3]
hat = [0, 0, 0, 1, 1]                  # os votos dela
new_c, new_mu = [0.6, 0.4], [1.15, 3.275]
tax = L(c, mu) - G(hat, c, mu)
<<gain|gain = G(hat, new_c, new_mu) - G(hat, c, mu)>>
print(<<new|round(L(new_c, new_mu), 3)>>,
      <<under|round(G(hat, new_c, new_mu), 3)>>,
      <<promise|round(L(c, mu) - tax + gain, 3)>>,
      round(tax, 3), <<gain|round(gain, 3)>>)
```

```text
-8.487 -9.553 -9.553 1.304 0.21
```

- under: A log-verossimilhança nova nunca fica abaixo do piso novo.
  Here: \(-8.487\) fica acima de \(-9.553\).
- gain: O piso novo é o piso antigo mais o que o passo M ganhou.
  Here: um ganho de 0,21 em cima de \(-9.763\).
- promise: E o piso antigo era \(L\) menos o imposto.
  Here: \(-8.459 - 1.304 + 0.210 = -9.553\).
- new: A verossimilhança de verdade depois da rodada dela.
  Here: \(-8.487\): abaixo de onde começou, acima do que foi prometido.
- all: Depois de uma rodada dura, \(L\) é pelo menos onde estava, menos o imposto, mais o ganho.
  Here: um imposto de 1,3 contra um ganho de 0,2, e ela perdeu.
:::

A segunda rodada no primeiro arquivo dela:

```python
import math, random
rng = random.Random(4)
xs = [rng.gauss(1, 1) for _ in range(140)]
xs += [rng.gauss(4, 1) for _ in range(60)]
def joint(x, y, c, mu):
    g = math.exp(-(x - mu[y])**2 / 2) / math.sqrt(2 * math.pi)
    return c[y] * g
def hard_round(c, mu):
    hat = [int(joint(x, 1, c, mu) > joint(x, 0, c, mu))
           for x in xs]
    n = [hat.count(0), hat.count(1)]
    mu = [sum(x for x, h in zip(xs, hat) if h == y) / n[y]
          for y in (0, 1)]
    return [n[0] / len(xs), n[1] / len(xs)], mu, hat
def L(c, mu):
    return sum(math.log(joint(x, 0, c, mu) + joint(x, 1, c, mu))
               for x in xs)
def G(hat, c, mu):
    return sum(math.log(joint(x, h, c, mu))
               for x, h in zip(xs, hat))
c1, mu1, _ = hard_round([0.5, 0.5], [0.0, 0.5])
c2, mu2, hat = hard_round(c1, mu1)
tax = L(c1, mu1) - G(hat, c1, mu1)
gain = G(hat, c2, mu2) - G(hat, c1, mu1)
print(round(L(c1, mu1), 2), round(tax, 2), round(gain, 2))
print(round(L(c1, mu1) - tax + gain, 2), round(L(c2, mu2), 2))
```

O programa imprime:

```text
-422.15 22.37 0.17
-444.35 -423.21
```
:::

## Conserte o bug

A Ines quer colocar um loop no arquivo de verdade. A chefe só aceita com um certificado, em três partes:

1. **Nunca pior:** todo passo E dá a cada mensagem a posterior exata dela, e todo passo M deixa \(F\) pelo menos tão alto quanto encontrou. Aí, pelo teorema, a log-verossimilhança nunca cai, em arquivo nenhum.
2. **Acomodado:** em até 40 rodadas, a última rodada sobe a log-verossimilhança em menos de 0,01, em cada um de 40 arquivos de teste.
3. **Um ajuste de verdade:** em cada um desses 40, a log-verossimilhança final fica no máximo 1 abaixo da das fatias e centros verdadeiros. (Os arquivos de teste saem de um gerador, então a verdade é conhecida. Um ajuste honesto costuma ficar um pouco acima dela.)

Os arquivos de teste têm 200 scores cada, sorteados com as sementes de 0 a 39, e toda rodada parte de centros 0 e 0,5, fatias de um meio. Você escolhe o passo E, o passo M e o número de rodadas \(T\). Cada rodada é uma passada inteira por um milhão de mensagens, então use em produção o menor número de rodadas que sustente o certificado.

[[lab-act2]]

## Resumindo, e o próximo bug

::: recap
- Uma **variável latente**, como o tipo de uma mensagem, nunca é observada. Uma **mistura de gaussianas** soma um sino por tipo, o que põe uma soma dentro do log.
- O **EM** reparte o voto de cada mensagem (passo E) e depois reajusta aos votos (passo M). Com sinos redondos, isso é o **k-means suave**.
- \(G\) é um piso embaixo da log-verossimilhança. O passo E faz o piso encostar, o passo M sobe o piso, então a verossimilhança **nunca diminui**. Ela ainda pode parar antes do melhor.
- Votos tudo ou nada deixam um **imposto do arredondamento** entre o piso e a verossimilhança, então uma rodada pode descer.
:::

O loop da Ines foi para o ar com o certificado. Já o filtro de palavras saiu com o dicionário inteiro da empresa, 20.000 palavras, o que dá 40.001 números para estimar. A maioria dessas palavras é ruído, mais ou menos tão comum em spam quanto em ok, e cada uma ainda dá o seu empurrãozinho aleatório em toda decisão. Que features um filtro deveria guardar, e dá para construir features melhores do que as que ele recebeu? É a próxima lição.

Ainda por aí? Abaixo está a prima rotulada disso tudo, a **análise discriminante**, em que duas nuvens inclinadas do mesmo formato entregam um semiespaço para você.

## Ainda com fome?

### O certificado, conferido em código

Esta é a conferência que o laboratório roda, para os ajustes que você talvez tenha tentado.

```python
import math, random
def bell(x, m):
    return math.exp(-(x - m)**2 / 2) / math.sqrt(2 * math.pi)
def archive(seed):
    rng = random.Random(seed)
    xs = [rng.gauss(1, 1) for _ in range(140)]
    return xs + [rng.gauss(4, 1) for _ in range(60)]
def L(xs, c, mu):
    f = lambda x: sum(c[y] * bell(x, mu[y]) for y in (0, 1))
    return sum(math.log(f(x)) for x in xs)
def run(xs, soft, half, share, T):
    c, mu, lls = [0.5, 0.5], [0.0, 0.5], []
    for t in range(T + 1):
        lls.append(L(xs, c, mu))
        Q = [[c[y] * bell(x, mu[y]) for y in (0, 1)] for x in xs]
        Q = [[v / sum(q) for v in q] for q in Q]
        if not soft:
            Q = [[float(q[0] >= q[1]), float(q[0] < q[1])]
                 for q in Q]
        n = [sum(q[y] for q in Q) for y in (0, 1)]
        new_mu = [sum(q[y] * x for q, x in zip(Q, xs)) / n[y]
                  for y in (0, 1)]
        new_c = [v / len(xs) for v in n] if share else c
        w = 0.5 if half else 1.0
        mu = [(1 - w) * a + w * b for a, b in zip(mu, new_mu)]
        c = [(1 - w) * a + w * b for a, b in zip(c, new_c)]
    return lls
def report(name, soft, half, share, T):
    falls, gain, fit = 0, 0.0, 1e9
    for seed in range(40):
        xs = archive(seed)
        lls = run(xs, soft, half, share, T)
        falls += any(b < a - 1e-9 for a, b in zip(lls, lls[1:]))
        gain = max(gain, lls[-1] - lls[-2])
        true = L(xs, [0.7, 0.3], [1, 4])
        fit = min(fit, lls[-1] - true)
    print(name, T, falls, round(gain, 4), round(fit, 2))
report("soft+exact", True, False, True, 18)
report("soft+exact", True, False, True, 19)
report("soft+half", True, True, True, 36)
report("soft+half", True, True, True, 37)
report("soft+centres", True, False, False, 40)
report("hard+exact", False, False, True, 40)
```

Cada linha diz o passo E e o passo M, depois \(T\), em quantos dos 40 arquivos alguma rodada caiu, o pior ganho da última rodada e o pior ajuste contra a verdade:

```text
soft+exact 18 0 0.0129 0.05
soft+exact 19 0 0.0085 0.05
soft+half 36 0 0.0123 0.05
soft+half 37 0 0.0092 0.05
soft+centres 40 0 0.0 -15.5
hard+exact 40 22 0.0 -104.97
```

Os passos exatos precisam de 19 rodadas, e 18 não bastam. O meio passo é seguro, mas precisa de 37. Deixar as fatias congeladas é seguro, se acomoda, e ajusta 15,5 pior que a verdade. E o loop duro dela cai em 22 dos 40 arquivos. Ter se acomodado não ajudou em nada, porque ele se acomodou numa resposta ruim.

::: fold Por que meio passo não consegue baixar o F
Com os votos congelados, \(F\) é uma soma de \(\sum_y (\sum_i Q_{i,y}) \log c_y\), uma função côncava das fatias, com quadráticas côncavas nos centros. Uma função côncava, no ponto médio de dois ajustes, é pelo menos a média dos dois valores dela. O valor no maximizador é pelo menos o antigo, então o valor no ponto médio é pelo menos o antigo também. (O ponto médio de duas listas de fatias continua sendo uma lista de fatias.) Mover só os centros é seguro por um motivo mais simples: entre todos os centros com as fatias antigas, você escolheu os melhores, e os antigos estavam no meio.
:::

### Dois scores que andam juntos

A sala de correio também mede um **score de maiúsculas** \(x_1\) (o quanto o assunto grita) e um **score de links** \(x_2\). Os dois sobem juntos: uma mensagem gritona costuma ter mais links. Desenhe as mensagens ok, e elas formam uma nuvem oval inclinada em torno de \((1, 1)\). O spam forma uma nuvem do mesmo formato em torno de \((3, 2)\).

Uma nuvem dessas é uma gaussiana em \(d\) dimensões. Ela tem um centro \(\mu \in \mathbb R^d\) e uma **matriz de covariância** \(\Sigma\), uma tabela \(d \times d\): a variância (o espalhamento) de cada score na diagonal, e fora dela a **covariância** de cada par, positiva quando os dois sobem juntos. A nossa tem 1 e 1 na diagonal e 0,5 fora dela.

A **análise discriminante linear** (LDA, de *linear discriminant analysis*) faz três suposições: os dois rótulos são igualmente prováveis; dado o rótulo \(y\), a mensagem é gaussiana com centro \(\mu_y\); e \(\Sigma\) é a **mesma** nos dois rótulos. Agora peça o preditor ótimo de Bayes, o que dá a cada mensagem o rótulo mais provável.

::: guess
O centro do spam fica 2 acima em maiúsculas e 1 acima em links. Na melhor regra possível, quanto peso leva o score de links?

- Metade do peso das maiúsculas: Isso é ler as duas diferenças de centro como duas provas separadas, só que os scores não são separados.
+ Nenhum: Isso. Dado o score de maiúsculas, os links a mais do spam são só o que a inclinação da nuvem já previa.
- Um peso negativo: É uma boa suspeita, e com uma inclinação mais forte aconteceria. Com covariância 0,5, dá exatamente zero.
---
**Com as suposições da LDA, a melhor regra é um semiespaço, o tipo de regra da lição 9a:** spam quando \(\langle w, x\rangle + b > 0\), em que \(\langle w, x\rangle = \sum_j w_j x_j\) é uma soma ponderada dos scores. Nas nossas nuvens, \(w = (2, 0)\) e \(b = -4\). Spam exatamente quando o score de maiúsculas passa de 2.
:::

::: /guess

[[diagram:lda]]

A LDA não sai procurando \(w\), como as lições de semiespaços faziam. Ela estima os centros e a covariância a partir das mensagens rotuladas e calcula \(w\) a partir deles.

::: fold A gaussiana em d dimensões, lida passo a passo
::: formula
\[ \begin{aligned} \part{p}{\mathbb P[X = x]} &= \part{norm}{\frac{1}{(2\pi)^{d/2}\,|\Sigma|^{1/2}}} \\ &\quad \times \part{dist}{\exp\left(-\frac12 (x - \mu)^\top \Sigma^{-1}(x - \mu)\right)}. \end{aligned} \]

```python
import math
x, mu = (1, 1), (1, 1)
S = [[1, 0.5], [0.5, 1]]
det = S[0][0] * S[1][1] - S[0][1] * S[1][0]
inv = [[S[1][1] / det, -S[0][1] / det],
       [-S[1][0] / det, S[0][0] / det]]
v = [x[0] - mu[0], x[1] - mu[1]]
<<dist|dist = sum(v[i] * inv[i][j] * v[j]
           for i in (0, 1) for j in (0, 1))>>
<<norm|norm = 1 / (2 * math.pi * math.sqrt(det))>>
<<p|p = norm * math.exp(-dist / 2)>>
print(round(p, 3))
```

```text
0.184
```

- dist: Dentro da exponencial, \(x - \mu\) é o deslocamento em relação ao centro, o \(\top\) escreve isso como linha, e \(\Sigma^{-1}\) é a matriz que desfaz \(\Sigma\). Sai um número, uma distância ao quadrado **esticada**: as direções em que a nuvem é larga contam menos. Com \(\Sigma = I\), é o \(\|x - \mu\|^2\) puro.
  Here: 0, no centro.
- norm: \(|\Sigma|\) é o determinante, uma medida do tamanho da nuvem. Esse fator faz o volume total embaixo da superfície ser 1.
  Here: \(1/(2\pi\sqrt{0.75})\).
- p: A densidade em \(x\).
  Here: 0,184.
- all: Uma nuvem é mais densa no centro e vai rareando com a distância esticada até ele. Com \(d = 1\), é o sino de sempre.
  Here: o topo da nuvem das mensagens ok.
:::
:::

::: fold Por que é um semiespaço: a dedução inteira
*Prova.* A regra diz spam quando \(\mathbb P[Y = 1]\,\mathbb P[X = x \mid Y = 1] > \mathbb P[Y = 0]\,\mathbb P[X = x \mid Y = 0]\), ou seja, quando o log da razão entre os dois lados passa de 0. É a **razão de log-verossimilhança**.

::: formula
\[ \begin{aligned} & \part{llr}{\log\frac{\mathbb P[Y = 1]\,\mathbb P[x \mid Y = 1]}{\mathbb P[Y = 0]\,\mathbb P[x \mid Y = 0]}} \\ ={} & \part{keep}{\tfrac12(x - \mu_0)^\top\Sigma^{-1}(x - \mu_0)} \\ & {} - \part{junk}{\tfrac12(x - \mu_1)^\top\Sigma^{-1}(x - \mu_1)}. \end{aligned} \]

```python
inv = [[4/3, -2/3], [-2/3, 4/3]]
def stretched(x, mu):
    v = (x[0] - mu[0], x[1] - mu[1])
    return sum(v[i] * inv[i][j] * v[j]
               for i in (0, 1) for j in (0, 1))
x = (3, 2)
<<keep|keep = 0.5 * stretched(x, (1, 1))>>
<<junk|junk = 0.5 * stretched(x, (3, 2))>>
<<llr|print(round(keep - junk, 3))>>
```

```text
2.0
```

- keep: Metade da distância esticada ao quadrado até o centro das mensagens ok. As fatias iguais se cancelam, e as constantes da frente também, porque \(\Sigma\) é compartilhada. O que sobra é a diferença dos expoentes.
  Here: a mensagem no centro do spam está a uma distância esticada ao quadrado de 4 do centro das ok, então 2.
- junk: A mesma coisa até o centro do spam.
  Here: 0.
- llr: A evidência a favor de spam.
  Here: 2, então spam é \(e^2 \approx 7.4\) vezes mais provável.
- all: A evidência de spam é o quanto a distância esticada ao quadrado até o centro do spam é menor que até o centro das ok.
  Here: 2.
:::

Desenvolva as duas distâncias. Cada uma é \(x^\top\Sigma^{-1}x - 2\mu_y^\top\Sigma^{-1}x + \mu_y^\top\Sigma^{-1}\mu_y\): os dois termos do meio se juntam porque \(\Sigma\), e portanto \(\Sigma^{-1}\), é simétrica. Os termos \(x^\top\Sigma^{-1}x\) se cancelam entre as duas metades, porque o formato é compartilhado. O que sobra é \(\langle w, x\rangle + b\), com

::: formula
\[ \begin{gathered} \part{w}{w = \Sigma^{-1}(\mu_1 - \mu_0)}, \\ \part{b}{b = \tfrac12\left(\mu_0^\top\Sigma^{-1}\mu_0 - \mu_1^\top\Sigma^{-1}\mu_1\right)}. \end{gathered} \]

```python
mu0, mu1 = (1, 1), (3, 2)
inv = [[1 / .75, -.5 / .75], [-.5 / .75, 1 / .75]]
def form(u, v):
    return sum(u[i] * inv[i][j] * v[j]
               for i in range(2) for j in range(2))
def stretched(x, mu):
    d = [x[i] - mu[i] for i in range(2)]
    return form(d, d)
dm = [mu1[i] - mu0[i] for i in range(2)]
<<w|w = [sum(inv[i][j] * dm[j] for j in range(2))
     for i in range(2)]>>
<<b|b = 0.5 * (form(mu0, mu0) - form(mu1, mu1))>>
pts = [(a / 4, c / 4)
       for a in range(-8, 24) for c in range(-8, 24)]
print([round(v, 6) for v in w], round(b, 6))
print(max(abs(0.5 * stretched(x, mu0) - 0.5 * stretched(x, mu1)
              - (w[0] * x[0] + w[1] * x[1] + b))
          for x in pts) < 1e-9)
```

```text
[2.0, 0.0] -4.0
True
```

- w: A direção do centro das ok para o centro do spam, deformada por \(\Sigma^{-1}\) para dar conta da correlação.
  Here: \((2, 1)\) vira \((2, 0)\).
- b: Uma constante que põe a fronteira no meio do caminho entre as nuvens, na distância esticada.
  Here: \(-4\).
- all: Pesos e limiar de um semiespaço, calculados direto dos dois centros e do formato. O programa confere em 1.024 pontos.
  Here: spam quando \(2x_1 - 4 > 0\).
:::

\(\blacksquare\)
:::

::: fold Treinando com dados, e quanto custa
As estimativas de sempre são as de máxima verossimilhança. Cada centro é a média da classe dele, e a covariância compartilhada é a média, em todos os \(m\) exemplos, do **produto externo** \(vv^\top\) do deslocamento \(v = x_i - \mu_{y_i}\) de cada exemplo em relação ao centro da própria classe (lição 23a: a tabela \(d \times d\) com \(v_j v_k\) na linha \(j\), coluna \(k\)).

```
LDATrain(S):
  for y in {0, 1}:
    μ[y] ← média dos x_i com y_i = y
  Σ ← (1/m) · soma, em i, de (x_i − μ[y_i])(x_i − μ[y_i])ᵀ
  w ← resolva Σ w = μ[1] − μ[0]
  b ← ½ (μ[0]ᵀ Σ⁻¹ μ[0] − μ[1]ᵀ Σ⁻¹ μ[1])
  return (w, b)

LDAPredict(w, b, x):
  return 1 if ⟨w, x⟩ + b > 0 else 0
```

**Custo.** Os centros levam tempo \(O(md)\), a covariância \(O(md^2)\), e resolver o sistema linear leva \(O(d^3)\) por eliminação gaussiana. O espaço é \(O(d^2)\) para \(\Sigma\), e prever custa \(O(d)\), como em qualquer semiespaço. O sistema resolvido também dá \(b = -\tfrac12\langle w, \mu_0 + \mu_1\rangle\), pela simetria de \(\Sigma^{-1}\).
:::

::: fold Mão na massa: a LDA
```python
S = [((2, 2), 0), ((0, 0), 0), ((2, 1), 0), ((0, 1), 0),
     ((4, 3), 1), ((2, 1), 1), ((4, 2), 1), ((2, 2), 1)]

def lda_train(S): ...
def lda_predict(w, b, x): ...

if __name__ == "__main__":
    w, b = lda_train(S)
    assert [round(v, 6) for v in w] == [2.0, 0.0]
    assert round(b, 6) == -4.0
    assert lda_predict(w, b, (3, 2)) == 1
    assert lda_predict(w, b, (1, 1)) == 0
```

1. Implemente `lda_train` (médias das classes, covariância agrupada, inversa 2 por 2) e `lda_predict`.
2. Sorteie 2.000 mensagens das duas nuvens desta seção (use `random.gauss` para \(z_1, z_2\) independentes; aí \(z_1\) e \(0.5 z_1 + \sqrt{0.75}\, z_2\) têm covariância 0,5) e confira que o \(w\) estimado se aproxima de \((2, 0)\).
3. Dê ao spam uma nuvem mais larga, quebrando a suposição do formato compartilhado. Compare o erro da LDA com o do preditor ótimo de Bayes, calculado com as densidades verdadeiras. O que acontece com a melhor regra?
:::

::: fold Confira a resposta da tarefa 3
Os termos \(x^\top\Sigma^{-1}x\) das duas classes já não se cancelam, então a fronteira ótima de Bayes vira uma curva. A LDA continua traçando uma reta, então, com mensagens novas em quantidade, ela erra mais que a regra montada com as densidades verdadeiras. O quanto erra a mais depende de quão diferentes são os dois formatos.
:::

### Onde o pessoal escorrega

::: questions
**Então o EM acha a estimativa de máxima verossimilhança?** O teorema só diz que ele nunca desce. Ele pode parar antes do melhor e, de um começo ruim, como dois centros idênticos, não chega a lugar nenhum que preste.

**Dar cada mensagem ao tipo mais provável não é só uma versão mais barata?** É outro loop, e o teorema não cobre esse. Só os votos suaves fazem o \(G\) encostar na verossimilhança.

**A LDA não dá a cada score um peso conforme a distância entre as médias dele?** Não, os pesos são \(\Sigma^{-1}(\mu_1 - \mu_0)\), e não \(\mu_1 - \mu_0\). O score de links é, na média, uma unidade mais alto no spam e mesmo assim leva peso 0.
:::

### Teste o que ficou

Escreva as respostas, com os motivos, antes de abrir.

1. Imagine que o seu passo M é só aproximado: ele devolve parâmetros com \(F\) pelo menos tão alto quanto antes, mas não o máximo. O teorema continua valendo? E se, em vez disso, o passo E é que for aproximado?

::: fold Confira a resposta da pergunta 1
No passo M, sim. A prova só usou \(G(Q^{(t+1)}, \theta^{(t+1)}) \ge G(Q^{(t+1)}, \theta^{(t)})\), e \(G\) e \(F\) diferem num termo que não tem \(\theta\). (Costumam chamar isso de EM generalizado.) No passo E, não. Com outros votos, \(G(Q^{(t+1)}, \theta^{(t)}) \le L(\theta^{(t)})\) no lugar do \(=\), a corrente quebra, e a verossimilhança pode diminuir. A atribuição dura da Ines é um passo E aproximado desses.
:::

2. Uma colega ignora a correlação entre maiúsculas e links, o que é o mesmo que pôr \(\Sigma = I\) nas fórmulas da LDA. (a) Que \(w\) e \(b\) ela obtém? (b) Uma mensagem tem score de maiúsculas 2,3 e score de links 0,5. O que cada regra diz, e qual delas concorda com o preditor ótimo de Bayes? (c) Qual das regras você acha que erra mais?

::: fold Confira a resposta da pergunta 2
(a) \(w = \mu_1 - \mu_0 = (2, 1)\) e \(b = -\frac12\langle w, \mu_0 + \mu_1\rangle = -5.5\). (b) A dela: \(2 \cdot 2.3 + 0.5 - 5.5 = -0.4\), ok. A LDA: \(2 \cdot 2.3 - 4 = 0.6\), spam. Com essas nuvens, a LDA **é** a regra ótima de Bayes. (c) A dela, porque conta os links a mais como uma prova nova, quando a gritaria já tinha dito isso. As taxas de erro exatas são cerca de 0,1587 na LDA e 0,1724 na dela.
:::

3. Uma rodada do loop da Ines tem um imposto do arredondamento de 2, e o passo M dela ganha 0,5 em \(G\). O que dá para dizer sobre a mudança na log-verossimilhança? E se o imposto fosse 0,3? E por que uma rodada do loop suave nunca paga imposto?

::: fold Confira a resposta da pergunta 3
Depois da rodada, \(L\) é pelo menos \(L - 2 + 0.5 = L - 1.5\): pode cair até 1,5, ou subir. Com imposto 0,3, é pelo menos \(L + 0.2\), então sobe. Os votos suaves são a posterior, o que faz \(G\) ser igual a \(L\), então não há vão para cobrar imposto.
:::

### Problemas

**Problema 1 (para onde vão as fatias?).** Quando o passo M escolhe as fatias, ele encara o seguinte. Cada tipo \(y\) tem uma contagem suave \(\nu_y \ge 0\), não todas zero, e você quer as fatias \(c_y\) (cada uma maior que 0, somando 1) que deixam \(\sum_y \nu_y \log c_y\) o maior possível. (a) Dois tipos com contagens 3 e 1: teste alguns valores de \(c_1\) e chute o vencedor. (b) Confira que a parte das fatias no passo M é mesmo isto, e diga o que é \(\nu_y\). (c) Prove o seu chute para qualquer número de tipos, escrevendo a distância entre o valor do vencedor e o valor de qualquer outra lista como uma entropia relativa. (d) Que contagens deixam o vencedor fora de alcance?

::: fold Uma dica
Chame o seu chute de \(c^\star\). Escreva cada contagem como \(\nu_y = N c^\star_y\), em que \(N\) é o total, e subtraia o valor em \(c\) do valor em \(c^\star\).
:::

::: fold Solução do problema 1
(a) Os valores em \(c_1 = 0.5\), 0,75 e 0,9 são cerca de \(-2.77\), \(-2.25\) e \(-2.62\): o vencedor parece ser \(3/4\), a fração das contagens. Então chute \(c^\star_y = \nu_y / N\), com \(N = \sum_y \nu_y\). (b) Os termos do objetivo do passo M que contêm \(c\) são \(\sum_i\sum_y Q_{i,y}\log c_y = \sum_y \big(\sum_i Q_{i,y}\big)\log c_y\), então \(\nu_y = \sum_i Q_{i,y}\). (c) \(c^\star\) é não negativo e soma 1, e

\[ \sum_y \nu_y\log c^\star_y - \sum_y \nu_y\log c_y = N\sum_y c^\star_y\log\frac{c^\star_y}{c_y} = N\, D_{\mathrm{RE}}(c^\star\|c). \]
Tip: O que qualquer outra lista de fatias perde para a vencedora é a contagem total vezes a entropia relativa da vencedora para essa lista.

A lição 24a mostrou que a entropia relativa é pelo menos 0, e é 0 exatamente quando as duas listas são iguais. Então nenhuma lista ganha de \(c^\star\), e só \(c^\star\) empata com ela (os termos com \(\nu_y = 0\) contam como 0). (d) Se algum \(\nu_y = 0\), então \(c^\star_y = 0\), o que não é permitido: o melhor valor é aproximado e nunca alcançado. No k-means suave com gaussianas, todo voto é positivo, então isso não acontece (em aritmética exata). \(\blacksquare\)
:::
